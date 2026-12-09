// Modo demonstração: banco no localStorage + simulador das regras do Firebase (database.rules.json).
// Serve para testar o app sem Firebase. Em produção este arquivo não é carregado.

const CHAVE = "qmft-demo-db";
const lerRaiz = () => JSON.parse(localStorage.getItem(CHAVE) || "{}");
const gravarRaiz = r => localStorage.setItem(CHAVE, JSON.stringify(r));
const partes = p => p.split("/").filter(Boolean);
const pegar = (raiz, p) => partes(p).reduce((o, k) => (o == null || typeof o !== "object" ? null : (o[k] ?? null)), raiz);
const clone = o => (o == null ? null : JSON.parse(JSON.stringify(o)));
function colocar(raiz, p, v) {
  const ks = partes(p);
  if (!ks.length) return v == null ? {} : clone(v);
  let o = raiz;
  ks.slice(0, -1).forEach(k => { if (o[k] == null || typeof o[k] !== "object") o[k] = {}; o = o[k]; });
  if (v == null) delete o[ks.at(-1)]; else o[ks.at(-1)] = clone(v);
  limpar(raiz);
  return raiz;
}
function limpar(o) { // remove objetos vazios, como o Firebase
  if (!o || typeof o !== "object") return o;
  for (const k of Object.keys(o)) { limpar(o[k]); if (o[k] && typeof o[k] === "object" && !Object.keys(o[k]).length) delete o[k]; }
  return o;
}

class Snap {
  constructor(raiz, caminho) { this.r = raiz; this.c = caminho; }
  val() { const v = pegar(this.r, this.c); return v === undefined ? null : v; }
  child(p) { return new Snap(this.r, [...partes(this.c), ...partes(String(p))].join("/")); }
  parent() { return new Snap(this.r, partes(this.c).slice(0, -1).join("/")); }
  exists() { return this.val() !== null; }
  hasChildren(ks) { const v = this.val(); return !!v && typeof v === "object" && ks.every(k => v[k] != null); }
  isString() { return typeof this.val() === "string"; }
  isNumber() { return typeof this.val() === "number"; }
  isBoolean() { return typeof this.val() === "boolean"; }
}

let REGRAS = null;
export async function carregarRegras(url = "database.rules.json") {
  REGRAS = (await (await fetch(url, { cache: "no-store" })).json()).rules;
}

// Encontra a regra de cada nível do caminho e as variáveis $
function nos(caminho) {
  const out = [{ regra: REGRAS, vars: {}, caminho: "" }];
  let regra = REGRAS, vars = {}, acc = [];
  for (const k of partes(caminho)) {
    acc.push(k);
    let prox = null;
    if (regra && typeof regra === "object") {
      if (k in regra && !k.startsWith(".")) prox = regra[k];
      else { const w = Object.keys(regra).find(x => x.startsWith("$")); if (w) { prox = regra[w]; vars = { ...vars, [w]: k }; } }
    }
    regra = prox;
    out.push({ regra, vars, caminho: acc.join("/") });
  }
  return out;
}

if (!String.prototype.matches) Object.defineProperty(String.prototype, "matches", { value: function (re) { return re.test(String(this)); } });

function avaliar(expr, ctx) {
  if (expr === true || expr === false) return expr;
  const nomes = ["root", "data", "newData", "auth", "now", ...Object.keys(ctx.vars)];
  try {
    const f = new Function(...nomes, `"use strict"; return (${expr});`);
    return !!f(ctx.root, ctx.data, ctx.newData, ctx.auth, Date.now(), ...Object.values(ctx.vars));
  } catch { return false; } // erro na regra = negado (igual ao Firebase)
}

function podeEscrever(caminho, antes, depois, auth) {
  for (const n of nos(caminho)) {
    if (!n.regra || n.regra[".write"] === undefined) continue;
    if (avaliar(n.regra[".write"], { root: new Snap(antes, ""), data: new Snap(antes, n.caminho), newData: new Snap(depois, n.caminho), auth, vars: n.vars })) return true;
  }
  return false;
}
function valida(caminho, antes, depois, auth) {
  const checar = (regra, vars, c) => {
    if (!regra || regra[".validate"] === undefined) return true;
    if (pegar(depois, c) == null) return true; // validate não roda em exclusão
    return avaliar(regra[".validate"], { root: new Snap(antes, ""), data: new Snap(antes, c), newData: new Snap(depois, c), auth, vars });
  };
  const lista = nos(caminho);
  for (const n of lista) if (!checar(n.regra, n.vars, n.caminho)) return false;
  // descendentes do dado novo
  const ult = lista.at(-1);
  const desc = (regra, vars, c) => {
    const v = pegar(depois, c);
    if (!v || typeof v !== "object") return true;
    for (const k of Object.keys(v)) {
      let r = null, vs = vars;
      if (regra && typeof regra === "object") {
        if (k in regra) r = regra[k];
        else { const w = Object.keys(regra).find(x => x.startsWith("$")); if (w) { r = regra[w]; vs = { ...vars, [w]: k }; } }
      }
      const cc = c ? c + "/" + k : k;
      if (!checar(r, vs, cc) || !desc(r, vs, cc)) return false;
    }
    return true;
  };
  return desc(ult.regra, ult.vars, ult.caminho);
}
function podeLer(caminho, auth) {
  const raiz = lerRaiz();
  for (const n of nos(caminho)) {
    if (!n.regra || n.regra[".read"] === undefined) continue;
    if (avaliar(n.regra[".read"], { root: new Snap(raiz, ""), data: new Snap(raiz, n.caminho), newData: new Snap(raiz, n.caminho), auth, vars: n.vars })) return true;
  }
  return false;
}

const erroPerm = () => Object.assign(new Error("PERMISSION_DENIED: Permission denied"), { code: "PERMISSION_DENIED" });
const ouvintes = new Set();
function avisar() { ouvintes.forEach(o => o()); }
addEventListener("storage", e => { if (e.key === CHAVE) avisar(); });

export function criarBancoDemo() {
  let uid = sessionStorage.getItem("qmft-demo-uid");
  if (!uid) { uid = "demo-" + Math.random().toString(36).slice(2, 12); sessionStorage.setItem("qmft-demo-uid", uid); }
  const auth = { uid, provider: "anonymous" };
  const escrever = (mudancas) => { // mudancas: {caminho: valor}
    const antes = lerRaiz();
    let depois = clone(antes) || {};
    for (const [c, v] of Object.entries(mudancas)) depois = colocar(depois, c, v);
    for (const c of Object.keys(mudancas)) {
      if (!podeEscrever(c, antes, depois, auth) || !valida(c, antes, depois, auth)) throw erroPerm();
    }
    gravarRaiz(depois); avisar();
  };
  return {
    demo: true,
    uid: () => uid,
    async get(c) { if (!podeLer(c, auth)) throw erroPerm(); return clone(pegar(lerRaiz(), c)); },
    async set(c, v) { escrever({ [c]: v }); },
    async update(c, obj) { const m = {}; for (const [k, v] of Object.entries(obj)) m[(c ? c + "/" : "") + k] = v; escrever(m); },
    async remove(c) { escrever({ [c]: null }); },
    chave() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 8); },
    ouvir(c, cb, erro) {
      let ultimo;
      const f = () => {
        if (!podeLer(c, auth)) { erro && erro(erroPerm()); return; }
        const v = JSON.stringify(pegar(lerRaiz(), c));
        if (v !== ultimo) { ultimo = v; cb(JSON.parse(v)); }
      };
      ouvintes.add(f); setTimeout(f);
      return () => ouvintes.delete(f);
    }
  };
}
