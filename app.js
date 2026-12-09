// Quem Maria Fernanda Tirou? — v2
"use strict";
const CFG = window.QMFT_CONFIG || {};
const $app = document.getElementById("app");
let db;
import * as Jogos from "./jogos.js";

/* =========================== Banco =========================== */
async function iniciarBanco() {
  const forcarDemo = new URLSearchParams(location.search).has("demo");
  if (CFG.firebase && CFG.firebase.apiKey && !forcarDemo) {
    const fb = await import("./vendor/firebase.js");
    const app = fb.initializeApp({ ...CFG.firebase, databaseURL: CFG.databaseURL || CFG.firebase.databaseURL });
    const auth = fb.getAuth(app);
    await fb.signInAnonymously(auth); // devolve o mesmo usuário anônimo se já existir neste aparelho
    const rdb = fb.getDatabase(app);
    const r = c => fb.ref(rdb, c);
    db = {
      demo: false,
      uid: () => auth.currentUser.uid,
      get: async c => (await fb.get(r(c))).val(),
      set: (c, v) => fb.set(r(c), v),
      update: (c, o) => fb.update(r(c), o),
      remove: c => fb.remove(r(c)),
      chave: () => fb.push(r("_chaves")).key,
      ouvir: (c, cb, erro) => fb.onValue(r(c), s => cb(s.val()), erro)
    };
  } else {
    const demo = await import("./demo.js");
    await demo.carregarRegras();
    db = demo.criarBancoDemo();
    document.getElementById("demo").hidden = false;
  }
}

/* =========================== Utilidades =========================== */
const ALFA = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
const novoCodigo = () => Array.from(crypto.getRandomValues(new Uint8Array(6)), b => ALFA[b % ALFA.length]).join("");
const novoToken = () => Array.from(crypto.getRandomValues(new Uint8Array(18)), b => "abcdefghijkmnpqrstuvwxyz23456789"[b % 32]).join("");
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const norm = s => s.normalize("NFD").replace(/[̀-ͯ]/g, "").trim().toLowerCase();
const ofusca = (codigo, idx, alvo) => btoa(`${codigo}|${idx}|${alvo}|${Math.random().toString(36).slice(2, 8)}`).split("").reverse().join("");
const desofusca = s => { try { return Number(atob(String(s).split("").reverse().join("")).split("|")[2]); } catch { return NaN; } };
const base = () => location.origin + location.pathname;
const linkGrupo = c => `${base()}#${c}`;
const linkPessoal = (c, i, t) => `${base()}#${c}/eu/p${i}/${t}`;
const linkAdmin = (c, t) => `${base()}#${c}/adm/${t}`;
const wa = txt => "https://wa.me/?text=" + encodeURIComponent(txt);
let toastT;
function toast(msg) { const t = document.getElementById("toast"); t.textContent = msg; t.classList.add("on"); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove("on"), 2800); }
async function copiar(txt, msg = "Copiado!") { try { await navigator.clipboard.writeText(txt); toast(msg); } catch { prompt("Copie:", txt); } }
const erroAmigavel = e => /permission/i.test(e?.message || e?.code || "") ? "Sem permissão para isso." : (e?.message || "Algo deu errado.");
// No modo demo cada aba é um "aparelho" diferente, então guardamos por aba.
const armaz = () => (db && db.demo ? sessionStorage : localStorage);
const local = {
  get: (k, d = null) => { try { return JSON.parse(armaz().getItem("qmft:" + k)) ?? d; } catch { return d; } },
  set: (k, v) => { try { armaz().setItem("qmft:" + k, JSON.stringify(v)); } catch {} },
  del: k => { try { armaz().removeItem("qmft:" + k); } catch {} }
};
function lembrarGrupo(c, nome) {
  const l = local.get("grupos", []).filter(x => x.c !== c);
  l.unshift({ c, nome }); local.set("grupos", l.slice(0, 8));
}
const objIdx = o => { const r = {}; Object.entries(o || {}).forEach(([k, v]) => { const i = Number(String(k).replace("p", "")); if (Number.isInteger(i)) r[i] = v; }); return r; };

function lerGrupo(codigo, raw) {
  if (!raw) return null;
  const participantes = Array.isArray(raw.participantes) ? raw.participantes.filter(x => x != null) : Object.values(raw.participantes || {});
  const tiradas = {};
  Object.entries(objIdx(raw.tiradas)).forEach(([i, v]) => { const a = desofusca(v); if (Number.isInteger(a)) tiradas[i] = a; });
  const perguntas = Object.entries(raw.perguntas || {}).map(([id, q]) => ({ id, ...q, para: Number(String(q.para).replace("p", "")) }))
    .sort((a, b) => b.em - a.em);
  return {
    codigo, legado: !raw.v, v: raw.v || 1, nome: raw.nome || "Amigo secreto", modo: raw.modo || "papel",
    participantes, evento: raw.evento || {}, dono: raw.dono, sorteado: raw.sorteado,
    membros: objIdx(raw.membros), tiradas, revelados: objIdx(raw.revelados), abriram: objIdx(raw.abriram),
    desejos: objIdx(raw.desejos), perguntas, quem: raw.quem || {}
  };
}

/* ---------- Dedução (modo papel) ---------- */
function deduzir(g) {
  const n = g.participantes.length;
  const marcaram = new Set(Object.keys(g.tiradas).map(Number));
  const tirados = new Set(Object.values(g.tiradas));
  const faltam = [...Array(n).keys()].filter(i => !marcaram.has(i));
  const livres = [...Array(n).keys()].filter(i => !tirados.has(i));
  const res = { faltam, possiveis: {}, inconsistente: false, grande: false };
  if (faltam.length !== livres.length) { res.inconsistente = true; return res; }
  if (faltam.length > 9) { res.grande = true; return res; }
  faltam.forEach(p => res.possiveis[p] = new Set());
  const usado = new Set(), atual = []; let achou = 0;
  (function bt(k) {
    if (k === faltam.length) { achou++; faltam.forEach((p, j) => res.possiveis[p].add(atual[j])); return; }
    for (const a of livres) { if (usado.has(a) || a === faltam[k]) continue; usado.add(a); atual.push(a); bt(k + 1); atual.pop(); usado.delete(a); }
  })(0);
  if (!achou && faltam.length) res.inconsistente = true;
  return res;
}
const dedutivel = (d, i) => !!(d.possiveis[i] && d.possiveis[i].size === 1);

/* ---------- Sorteio (modo app) ---------- */
function sortear(n, proibidos) { // proibidos: Set de "i>j"
  const pode = (i, j) => i !== j && !proibidos.has(`${i}>${j}`);
  const embaralha = a => { for (let i = a.length - 1; i > 0; i--) { const j = crypto.getRandomValues(new Uint32Array(1))[0] % (i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  for (let t = 0; t < 3000; t++) {
    const p = embaralha([...Array(n).keys()]);
    if (p.every((a, i) => pode(i, a))) return p;
  }
  // busca completa (garante achar se existir)
  const res = [], usado = new Set();
  const bt = i => { if (i === n) return true; for (const a of embaralha([...Array(n).keys()])) { if (usado.has(a) || !pode(i, a)) continue; usado.add(a); res[i] = a; if (bt(i + 1)) return true; usado.delete(a); } return false; };
  return bt(0) ? res : null;
}

/* =========================== Estado de sessão =========================== */
let estado = null; // { codigo, g, eu, admin, aba, alvo, desliga }
function sairDoGrupo() { if (estado?.desliga) estado.desliga(); if (estado?.jogosDesliga) estado.jogosDesliga(); clearInterval(estado?.relogio); clearInterval(estado?.jgTimer); estado = null; }

/* =========================== Telas: início e criação =========================== */
function telaInicio(erro = "") {
  sairDoGrupo();
  const meus = local.get("grupos", []);
  $app.innerHTML = `
    <section class="cartao">
      <h2>Entrar no grupo</h2>
      <p class="sub">Digite o código que o organizador mandou.</p>
      <input id="cod" class="codigo" type="text" maxlength="6" placeholder="ABC123" autocomplete="off" autocapitalize="characters">
      ${erro ? `<p class="erro">${esc(erro)}</p>` : ""}
      <button id="entrar" class="btn prim">Entrar 🎄</button>
      ${meus.length ? `<div class="divisor">seus grupos</div><div class="meus">${meus.map(m => `<button data-c="${esc(m.c)}">${esc(m.nome)} <small>${esc(m.c)}</small></button>`).join("")}</div>` : ""}
      <div class="divisor">ou</div>
      <button id="criar" class="btn fant">Criar um grupo novo</button>
    </section>`;
  const cod = document.getElementById("cod");
  const ir = () => { const c = cod.value.trim().toUpperCase(); if (c.length === 6) location.hash = c; else toast("O código tem 6 caracteres"); };
  document.getElementById("entrar").onclick = ir;
  cod.onkeydown = e => e.key === "Enter" && ir();
  document.getElementById("criar").onclick = () => telaCriar();
  $app.querySelectorAll(".meus button").forEach(b => b.onclick = () => { location.hash = b.dataset.c; });
}

function telaCriar() {
  sairDoGrupo();
  const nomes = [], exclusoes = [];
  $app.innerHTML = `
    <button class="voltar" id="voltar">← Voltar</button>
    <section class="cartao">
      <h2>Criar grupo</h2>
      <p class="sub">Monte o amigo secreto e mande o link para a família.</p>
      <label for="nome">Nome do grupo</label>
      <input id="nome" type="text" placeholder="Amigo secreto da família 2026" maxlength="60">
      <label>Como vai ser o sorteio?</label>
      <div class="modos">
        <label class="modo"><input type="radio" name="modo" value="app" checked><div><b>🎲 Sortear pelo app</b><span>O app sorteia e cada pessoa recebe um link pessoal. Quem esquecer, é só abrir o link de novo.</span></div></label>
        <label class="modo"><input type="radio" name="modo" value="papel"><div><b>📜 Já sorteamos no papel</b><span>Cada um marca quem tirou; quando só faltar quem esqueceu, o app descobre.</span></div></label>
      </div>
      <label for="pessoa">Participantes</label>
      <div class="lista-add">
        <input id="pessoa" type="text" placeholder="Nome da pessoa" enterkeyhint="done">
        <button id="add" class="btn verm" aria-label="Adicionar">+</button>
      </div>
      <p class="dica">Dá pra colar vários nomes separados por vírgula ou um por linha.</p>
      <div class="chips" id="chips"></div>
      <details class="extra" id="boxExc">
        <summary>Quem não pode tirar quem (casais, irmãos…)</summary>
        <p class="dica">Ex.: marido e mulher não se tiram. A regra vale nos dois sentidos.</p>
        <div class="linha2" style="margin-top:8px"><select id="ex1"></select><select id="ex2"></select></div>
        <button id="addEx" class="btn fant" style="margin-top:8px">Adicionar restrição</button>
        <div class="chips" id="exChips"></div>
      </details>
      <details class="extra">
        <summary>Data, local e valor</summary>
        <div class="linha2"><div><label for="data">Data</label><input id="data" type="date"></div><div><label for="hora">Hora</label><input id="hora" type="time"></div></div>
        <label for="local">Local</label><input id="local" type="text" maxlength="120" placeholder="Casa da vó">
        <label for="valor">Valor do presente</label><input id="valor" type="text" maxlength="60" placeholder="Até R$ 100">
        <label for="obs">Observações</label><textarea id="obs" maxlength="300" placeholder="Levar um prato de sobremesa 🍰"></textarea>
      </details>
      <p class="erro" id="err" hidden></p>
      <button id="salvar" class="btn prim" disabled>Criar grupo</button>
    </section>`;
  const $ = id => document.getElementById(id);
  const modo = () => document.querySelector("input[name=modo]:checked").value;
  const desenha = () => {
    $("chips").innerHTML = nomes.map((n, i) => `<span class="chip">${esc(n)}<button data-i="${i}" aria-label="Remover ${esc(n)}">✕</button></span>`).join("");
    const opts = '<option value="">Pessoa</option>' + nomes.map((n, i) => `<option value="${i}">${esc(n)}</option>`).join("");
    $("ex1").innerHTML = opts; $("ex2").innerHTML = opts;
    $("exChips").innerHTML = exclusoes.map(([a, b], k) => `<span class="chip">${esc(nomes[a])} ✕ ${esc(nomes[b])}<button data-k="${k}">✕</button></span>`).join("");
    $("boxExc").hidden = modo() !== "app";
    $("salvar").disabled = nomes.length < 3;
    $("salvar").textContent = nomes.length < 3 ? "Criar grupo (mínimo 3 pessoas)" : (modo() === "app" ? `Sortear e criar (${nomes.length} pessoas)` : `Criar grupo com ${nomes.length} pessoas`);
  };
  const add = () => {
    const ps = $("pessoa").value.split(/[,\n;]+/).map(s => s.trim().replace(/\s+/g, " ").slice(0, 40)).filter(Boolean);
    let rep = false;
    ps.forEach(n => { if (nomes.some(x => norm(x) === norm(n))) rep = true; else nomes.push(n); });
    if (nomes.length > 40) { nomes.length = 40; toast("Máximo de 40 pessoas"); }
    if (rep) toast("Nome repetido ignorado — use sobrenome se tiver dois iguais");
    $("pessoa").value = ""; $("pessoa").focus(); desenha();
  };
  $("add").onclick = add;
  $("pessoa").onkeydown = e => { if (e.key === "Enter") { e.preventDefault(); add(); } };
  $("pessoa").addEventListener("paste", () => setTimeout(() => { if (/[,\n;]/.test($("pessoa").value)) add(); }));
  $("chips").onclick = e => { const b = e.target.closest("button[data-i]"); if (!b) return; const i = +b.dataset.i; nomes.splice(i, 1);
    for (let k = exclusoes.length - 1; k >= 0; k--) { const [a, c] = exclusoes[k]; if (a === i || c === i) exclusoes.splice(k, 1); else exclusoes[k] = [a > i ? a - 1 : a, c > i ? c - 1 : c]; }
    desenha(); };
  $("addEx").onclick = () => { const a = $("ex1").value, b = $("ex2").value; if (a === "" || b === "" || a === b) return toast("Escolha duas pessoas diferentes");
    if (!exclusoes.some(([x, y]) => (x == a && y == b) || (x == b && y == a))) exclusoes.push([+a, +b]); desenha(); };
  $("exChips").onclick = e => { const b = e.target.closest("button[data-k]"); if (b) { exclusoes.splice(+b.dataset.k, 1); desenha(); } };
  document.querySelectorAll("input[name=modo]").forEach(r => r.onchange = desenha);
  $("voltar").onclick = () => telaInicio();
  desenha();
  $("salvar").onclick = async () => {
    const err = $("err"); err.hidden = true; $("salvar").disabled = true; $("salvar").textContent = "Criando…";
    try {
      const m = modo();
      let sorteio = null;
      if (m === "app") {
        const proib = new Set(exclusoes.flatMap(([a, b]) => [`${a}>${b}`, `${b}>${a}`]));
        sorteio = sortear(nomes.length, proib);
        if (!sorteio) throw new Error("Com essas restrições não dá pra fazer o sorteio. Remova alguma.");
      }
      const evento = {};
      ["data", "hora", "local", "valor", "obs"].forEach(k => { const v = $(k).value.trim(); if (v) evento[k] = v; });
      let codigo;
      for (let t = 0; t < 6; t++) { codigo = novoCodigo(); if (!(await db.get(`grupos/${codigo}`))) break; }
      const uid = db.uid();
      await db.set(`grupos/${codigo}`, { v: 2, nome: $("nome").value.trim() || "Amigo secreto", modo: m, participantes: nomes, evento, criadoEm: Date.now(), dono: uid });
      const adm = novoToken();
      await db.set(`segredos/${codigo}/admin`, adm);
      await db.set(`admins/${codigo}/${uid}`, adm);
      local.set(`adm:${codigo}`, adm);
      if (m === "app") await gravarSorteio(codigo, nomes.length, sorteio, exclusoes);
      lembrarGrupo(codigo, $("nome").value.trim() || "Amigo secreto");
      telaCriado(codigo);
    } catch (e) { err.textContent = erroAmigavel(e); err.hidden = false; desenha(); }
  };
}

async function gravarSorteio(codigo, n, sorteio, exclusoes) {
  const convites = {}, resultados = {};
  for (let i = 0; i < n; i++) { convites["p" + i] = novoToken(); resultados["p" + i] = sorteio[i]; }
  await db.set(`segredos/${codigo}/convites`, convites);
  await db.set(`resultados/${codigo}`, resultados);
  await db.set(`grupos/${codigo}/sorteado`, Date.now());
  if (exclusoes) local.set(`exc:${codigo}`, exclusoes);
  return convites;
}

async function telaCriado(codigo) {
  sairDoGrupo();
  const g = lerGrupo(codigo, await db.get(`grupos/${codigo}`));
  const adm = local.get(`adm:${codigo}`);
  const convites = g.modo === "app" ? await db.get(`segredos/${codigo}/convites`) : null;
  const msg = g.modo === "app"
    ? `🎁 Amigo secreto "${g.nome}"! Entre no grupo para ver data, lista de desejos e perguntas anônimas:\n${linkGrupo(codigo)}`
    : `🎁 Amigo secreto "${g.nome}": entre, diga quem você é e marque quem tirou — assim quem esqueceu descobre! É rapidinho.\nCódigo: ${codigo}\n${linkGrupo(codigo)}`;
  $app.innerHTML = `
    <section class="cartao" style="text-align:center">
      <h2>Grupo criado! 🎉</h2>
      <p class="sub">Código do grupo</p>
      <div class="codigo-grande">${codigo}</div>
      <button id="zap" class="btn prim">Enviar link do grupo no WhatsApp</button>
      <button id="cop" class="btn fant">Copiar link do grupo</button>
    </section>
    ${convites ? `<section class="cartao">
      <h2>🔗 Links pessoais</h2>
      <p class="sub">Cada pessoa recebe <b>o seu próprio link</b> — é com ele que ela vê quem tirou. Mande cada um no privado. Não abra o link dos outros 😉</p>
      ${g.participantes.map((n, i) => `<div class="linkbox"><b>${esc(n)}</b><div class="bts"><a class="btn prim peq" target="_blank" href="${wa(`🎅 ${n}, este é o seu link SECRETO do amigo secreto "${g.nome}". Não mande pra ninguém!\n${linkPessoal(codigo, i, convites["p" + i])}`)}">WhatsApp</a><button class="btn fant peq" data-cp="${i}">Copiar</button></div></div>`).join("")}
      <p class="dica">Você encontra estes links de novo na aba ⚙️ Organizar.</p>
    </section>` : ""}
    <section class="cartao">
      <h2>🗝️ Seu link de organizador</h2>
      <p class="sub">Guarde este link: com ele você edita o grupo, reenvia links e corrige erros, de qualquer aparelho. Não compartilhe.</p>
      <button id="copAdm" class="btn fant">Copiar link do organizador</button>
    </section>
    <button id="abrir" class="btn ouro">Abrir o grupo</button>`;
  document.getElementById("zap").onclick = () => window.open(wa(msg), "_blank");
  document.getElementById("cop").onclick = () => copiar(linkGrupo(codigo), "Link copiado!");
  document.getElementById("copAdm").onclick = () => copiar(linkAdmin(codigo, adm), "Link do organizador copiado — guarde bem!");
  document.getElementById("abrir").onclick = () => { location.hash = codigo; };
  $app.querySelectorAll("[data-cp]").forEach(b => b.onclick = () => copiar(linkPessoal(codigo, +b.dataset.cp, convites["p" + b.dataset.cp]), "Link de " + g.participantes[+b.dataset.cp] + " copiado"));
}

/* =========================== Links especiais =========================== */
async function abrirLinkPessoal(codigo, p, token) {
  $app.innerHTML = `<div class="carregando">Abrindo seu link…</div>`;
  try {
    await db.set(`chaves/${codigo}/${p}/${db.uid()}`, token);
    local.set(`eu:${codigo}`, { p, token });
    history.replaceState(null, "", "#" + codigo); // tira o segredo da barra de endereço
    telaGrupo(codigo, "inicio");
  } catch (e) { telaInicio("Esse link pessoal não é válido (talvez o sorteio tenha sido refeito). Peça um novo ao organizador."); }
}
async function abrirLinkAdmin(codigo, token) {
  $app.innerHTML = `<div class="carregando">Entrando como organizador…</div>`;
  try {
    await db.set(`admins/${codigo}/${db.uid()}`, token);
    local.set(`adm:${codigo}`, token);
    history.replaceState(null, "", "#" + codigo);
    telaGrupo(codigo, "organizar");
  } catch { telaInicio("Esse link de organizador não é válido."); }
}

/* =========================== Tela do grupo =========================== */
async function telaGrupo(codigo, abaInicial = "inicio") {
  sairDoGrupo();
  $app.innerHTML = `<div class="carregando">Abrindo o grupo ${esc(codigo)}…</div>`;
  let raw;
  try { raw = await db.get(`grupos/${codigo}`); } catch (e) { return telaInicio("Não consegui acessar o banco: " + erroAmigavel(e)); }
  if (!raw) return telaInicio(`Não achei nenhum grupo com o código ${codigo}.`);
  const me = { codigo, g: lerGrupo(codigo, raw), aba: abaInicial, admin: false, eu: null, alvo: null, mostrarAlvo: false, sujo: false };
  estado = me;
  lembrarGrupo(codigo, me.g.nome);
  // organizador?
  if (local.get(`adm:${codigo}`) && !me.g.legado) {
    try { await db.get(`segredos/${codigo}/convites`); me.admin = true; }
    catch { try { await db.set(`admins/${codigo}/${db.uid()}`, local.get(`adm:${codigo}`)); me.admin = true; } catch { local.del(`adm:${codigo}`); } }
  }
  await descobrirEu(me);
  me.desliga = db.ouvir(`grupos/${codigo}`, v => {
    if (estado !== me || !v) return;
    me.g = lerGrupo(codigo, v);
    descobrirEu(me).then(() => { if (me.aba === "jogos") Jogos.atualizarJogos(me); else renderSeguro(me); });
  }, () => {});
  me.relogio = setInterval(() => { const el = document.getElementById("contagem"); if (el && estado === me) el.outerHTML = htmlContagem(me.g.evento); }, 30000);
  render(me);
}
async function descobrirEu(me) {
  const g = me.g;
  if (g.legado) { me.eu = null; return; }
  if (g.modo === "papel") {
    const uid = db.uid();
    const e = Object.entries(g.membros).find(([, u]) => u === uid);
    me.eu = e ? Number(e[0]) : null;
  } else {
    const l = local.get(`eu:${g.codigo}`);
    if (!l) { me.eu = null; return; }
    const i = Number(String(l.p).replace("p", ""));
    if (me.eu === i && me.alvo != null) return;
    try {
      let a = await db.get(`resultados/${g.codigo}/p${i}`);
      if (a == null) { await db.set(`chaves/${g.codigo}/p${i}/${db.uid()}`, l.token); a = await db.get(`resultados/${g.codigo}/p${i}`); }
      if (a == null) throw new Error("sem resultado");
      me.eu = i; me.alvo = a;
      if (g.quem[db.uid()] !== "p" + i) db.set(`grupos/${g.codigo}/quem/${db.uid()}`, "p" + i).catch(() => {});
    } catch {
      // token antigo (sorteio refeito) ou aparelho sem chave
      try { await db.set(`chaves/${g.codigo}/p${i}/${db.uid()}`, l.token); me.alvo = await db.get(`resultados/${g.codigo}/p${i}`); me.eu = i; }
      catch { local.del(`eu:${g.codigo}`); me.eu = null; me.alvo = null; }
    }
  }
}
function renderSeguro(me) {
  const a = document.activeElement;
  if (a && $app.contains(a) && /INPUT|TEXTAREA|SELECT/.test(a.tagName)) { me.sujo = true; a.addEventListener("blur", () => { if (me.sujo && estado === me) { me.sujo = false; setTimeout(() => render(me), 150); } }, { once: true }); return; }
  render(me);
}

function htmlContagem(ev) {
  if (!ev || !ev.data) return `<div id="contagem"></div>`;
  const alvo = new Date(`${ev.data}T${ev.hora || "19:00"}:00`);
  const diff = alvo - new Date();
  if (isNaN(alvo)) return `<div id="contagem"></div>`;
  if (diff <= 0) {
    const mesmoDia = new Date().toDateString() === alvo.toDateString();
    return `<div id="contagem" class="ehoje">${mesmoDia ? "🎉 É hoje! Feliz amigo secreto!" : "🎄 Esse amigo secreto já aconteceu"}</div>`;
  }
  const d = Math.floor(diff / 864e5), h = Math.floor(diff % 864e5 / 36e5), m = Math.floor(diff % 36e5 / 6e4);
  return `<div id="contagem" class="contagem"><div><b>${d}</b><small>dias</small></div><div><b>${h}</b><small>horas</small></div><div><b>${m}</b><small>min</small></div></div>`;
}
function htmlEvento(ev) {
  const linhas = [];
  if (ev.data) { const dt = new Date(`${ev.data}T12:00:00`); linhas.push(`<div>📅 <span>${esc(dt.toLocaleDateString("pt-BR", { weekday: "long", day: "2-digit", month: "long" }))}${ev.hora ? " às " + esc(ev.hora) : ""}</span></div>`); }
  if (ev.local) linhas.push(`<div>📍 <span>${esc(ev.local)}</span></div>`);
  if (ev.valor) linhas.push(`<div>💰 <span>${esc(ev.valor)}</span></div>`);
  if (ev.obs) linhas.push(`<div>📝 <span>${esc(ev.obs)}</span></div>`);
  return linhas.length ? `<div class="evento">${linhas.join("")}</div>` : "";
}

function render(me) {
  if (estado !== me || me.aba === "__festa") return;
  const espera = (me.segurarAte || 0) - Date.now(); // deixa animações terminarem
  if (espera > 0) { clearTimeout(me.tSeg); me.tSeg = setTimeout(() => render(me), espera + 20); return; }
  const g = me.g;
  const minhasPerg = me.eu != null ? g.perguntas.filter(q => q.para === me.eu && !q.resposta).length : 0;
  const abas = [["inicio", "🎁", "Início"], ["desejos", "📝", "Desejos"], ["perguntas", "💬", "Perguntas", minhasPerg], ["grupo", "👥", "Grupo"]];
  abas.splice(3, 0, ["jogos", "🎉", "Festa"]);
  if (me.admin) abas.push(["organizar", "⚙️", "Organizar"]);
  if (g.legado) abas.splice(1, 3);
  if (me.aba !== "jogos" && me.jogosDesliga) { me.jogosDesliga(); me.jogosDesliga = null; clearInterval(me.jgTimer); me.hostChave = null; }
  if (!abas.some(a => a[0] === me.aba)) me.aba = "inicio";
  const scroll = scrollY;
  $app.innerHTML = `
    <button class="voltar" id="voltar">← Meus grupos</button>
    <section class="cartao">
      <div class="faixa"><h2>${esc(g.nome)}</h2><span class="tag">${esc(g.codigo)}</span></div>
      ${me.eu != null ? `<p class="status-txt">Você é <b>${esc(g.participantes[me.eu])}</b>${me.admin ? " · organizador" : ""}</p>` : (me.admin ? `<p class="status-txt">Você é o organizador</p>` : "")}
      ${htmlContagem(g.evento)}
      ${htmlEvento(g.evento)}
    </section>
    <nav class="abas">${abas.map(([k, ic, t, b]) => `<button data-aba="${k}" class="${me.aba === k ? "ativa" : ""}"><span class="ico">${ic}</span>${t}${b ? '<span class="bolinha"></span>' : ""}</button>`).join("")}</nav>
    <div id="conteudo"></div>`;
  document.getElementById("voltar").onclick = () => { location.hash = ""; };
  $app.querySelectorAll("[data-aba]").forEach(b => b.onclick = () => { me.aba = b.dataset.aba; render(me); });
  const c = document.getElementById("conteudo");
  ({ inicio: abaInicio, desejos: abaDesejos, perguntas: abaPerguntas, grupo: abaGrupo, organizar: abaOrganizar, jogos: Jogos.abaJogos })[me.aba](me, c);
  if (Math.abs(scrollY - scroll) > 2) scrollTo(0, scroll);
}

/* ---------- Aba Início ---------- */
function abaInicio(me, c) {
  const g = me.g;
  if (g.legado) return abaInicioLegado(me, c);
  if (g.modo === "app") abaInicioApp(me, c); else abaInicioPapel(me, c);
  if (me.eu != null || me.admin) {
    const s = document.createElement("section"); s.className = "cartao";
    s.innerHTML = `<h3>🎉 Preparar a festa</h3><p class="sub" style="margin-bottom:0">Mande suas indicações para o <b>Melhores do ano</b> — na festa a gente vota ao vivo na TV!</p><button class="btn ouro" id="irFesta">🏆 Indicar agora</button>`;
    c.appendChild(s);
    document.getElementById("irFesta").onclick = () => { me.aba = "jogos"; render(me); };
  }
}

function abaInicioApp(me, c) {
  const g = me.g;
  if (me.eu == null) {
    c.innerHTML = `<section class="cartao"><h2>🔗 Use o seu link pessoal</h2>
      <p class="sub">Neste grupo o sorteio foi feito pelo app. Cada pessoa recebeu <b>um link só dela</b> no WhatsApp — abra esse link para ver quem você tirou.</p>
      <div class="aviso info">Perdeu o link? Peça para o organizador reenviar (ele encontra na aba Organizar).</div></section>
      ${me.admin ? "" : ""}`;
    return;
  }
  const visto = g.abriram[me.eu] !== undefined;
  c.innerHTML = `
    <section class="cartao revelar">
      <h2>${visto ? "Seu amigo secreto" : "Seu amigo secreto está aqui dentro"}</h2>
      <p class="sub">${visto ? "Toque no nome para mostrar ou esconder." : "Abra quando ninguém estiver olhando 🤫"}</p>
      ${visto ? `<div class="bilhete" style="box-shadow:none;border:1px solid var(--linha)"><small>${esc(g.participantes[me.eu])}, você tirou</small>
        <div class="alvo ${me.mostrarAlvo ? "" : "borrado"}" id="alvoNome" role="button" tabindex="0">${esc(g.participantes[me.alvo])}</div>
        <button class="olho" id="olho">${me.mostrarAlvo ? "Esconder" : "Mostrar"}</button></div>
        <button class="btn ouro" id="verDesejos">📝 Ver a lista de desejos de quem eu tirei</button>`
      : `<div class="presente" id="pres" role="button" aria-label="Abrir presente"><div class="caixa"></div><div class="fitav"></div><div class="tampa"></div><div class="fitat"></div><div class="no">🎀</div></div>
        <div class="nome-revelado" id="nomeRev"></div><p class="dica">Toque no presente</p>`}
    </section>
    ${resumoPerguntasPraMim(me)}`;
  if (visto) {
    const alterna = () => { me.mostrarAlvo = !me.mostrarAlvo; render(me); };
    document.getElementById("alvoNome").onclick = alterna; document.getElementById("olho").onclick = alterna;
    document.getElementById("verDesejos").onclick = () => { me.aba = "desejos"; render(me); };
  } else {
    let abrindo = false;
    document.getElementById("pres").onclick = async function () {
      if (abrindo) return; abrindo = true; me.segurarAte = Date.now() + 3200;
      this.classList.add("aberto");
      const n = document.getElementById("nomeRev"); n.textContent = g.participantes[me.alvo]; n.classList.add("mostrar");
      confete(); tocarSinos();
      me.mostrarAlvo = true;
      try { await db.set(`grupos/${g.codigo}/abriram/p${me.eu}`, Date.now()); } catch {}
    };
  }
  ligarPerguntasRapidas(me);
}

function abaInicioPapel(me, c) {
  const g = me.g;
  const n = g.participantes.length;
  if (me.eu == null) {
    const livres = g.participantes.map((p, i) => [p, i]).filter(([, i]) => g.membros[i] === undefined);
    c.innerHTML = `<section class="cartao"><h2>Quem é você?</h2>
      <p class="sub">Toque no seu nome. Ele fica ligado a este aparelho — assim ninguém marca ou espia no seu lugar.</p>
      <div class="meus">${livres.map(([p, i]) => `<button data-sou="${i}">${esc(p)} <span>›</span></button>`).join("") || `<p class="dica">Todos os nomes já foram escolhidos.</p>`}</div>
      <div class="aviso info">Seu nome não aparece ou já foi escolhido? Peça ao organizador para liberar.</div></section>`;
    c.querySelectorAll("[data-sou]").forEach(b => b.onclick = async () => {
      const i = +b.dataset.sou;
      if (!confirm(`Você é ${g.participantes[i]}?\n\nSeu nome fica ligado a este aparelho.`)) return;
      const uid = db.uid();
      try { await db.update(`grupos/${g.codigo}`, { [`membros/p${i}`]: uid, [`quem/${uid}`]: "p" + i }); } catch (e) { toast("Esse nome já foi escolhido, ou este aparelho já escolheu outro nome."); }
    });
    return;
  }
  const feitos = new Set([...Object.keys(g.tiradas), ...Object.keys(g.revelados)]).size;
  const d = deduzir(g);
  const marquei = g.tiradas[me.eu] !== undefined, revelei = g.revelados[me.eu] !== undefined;
  let corpo;
  if (revelei) {
    corpo = `<div class="aviso ok">🎁 Você já descobriu quem tirou. Por segurança, o nome não aparece de novo.</div>
      <button class="btn ouro" id="arte">🎨 Ver a arte de "mistério resolvido"</button>`;
  } else if (marquei) {
    corpo = `<div class="aviso ok">✅ Você já marcou quem tirou. Obrigado por ajudar!</div>`;
  } else if (dedutivel(d, me.eu)) {
    corpo = `<div class="aviso ok">🔓 Já dá para descobrir quem você tirou!</div>
      <div class="acoes" style="margin-top:12px"><button class="btn prim" id="marcar"><span>✍️</span>Eu lembro: marcar</button><button class="btn verm" id="esqueci"><span>🎁</span>Esqueci: descobrir</button></div>`;
  } else {
    corpo = `<div class="acoes" style="margin-top:12px"><button class="btn prim" id="marcar"><span>✍️</span>Marcar quem eu tirei</button><button class="btn verm" id="esqueci"><span>🤔</span>Esqueci quem tirei</button></div>`;
  }
  const revelados = Object.keys(g.revelados).map(Number);
  c.innerHTML = `
    <section class="cartao">
      <div class="progresso"><i style="width:${(feitos / n) * 100}%"></i></div>
      <p class="status-txt"><b>${feitos}</b> de <b>${n}</b> já marcaram ou descobriram</p>
      ${d.inconsistente && !revelei ? `<div class="aviso">⚠️ As marcações não fecham — alguém marcou errado. O organizador pode corrigir.</div>` : ""}
      ${revelados.filter(i => i !== me.eu).length ? `<div class="aviso ok">🎉 ${revelados.filter(i => i !== me.eu).map(i => esc(g.participantes[i])).join(" e ")} já descobriu, graças a vocês!</div>` : ""}
      ${corpo}
    </section>
    ${resumoPerguntasPraMim(me)}`;
  const $m = document.getElementById("marcar"), $e = document.getElementById("esqueci"), $a = document.getElementById("arte");
  if ($m) $m.onclick = () => telaMarcar(me);
  if ($e) $e.onclick = () => telaEsqueci(me);
  if ($a) $a.onclick = () => telaDescobriu(me.g, me.eu, null);
  ligarPerguntasRapidas(me);
}

function telaMarcar(me) {
  const g = me.g, eu = me.eu;
  const opts = g.participantes.map((p, i) => [p, i]).filter(([, i]) => i !== eu);
  const c = document.getElementById("conteudo");
  c.innerHTML = `<section class="cartao">
    <h2>Marcar quem eu tirei</h2>
    <p class="sub">${esc(g.participantes[eu])}, ninguém vai ver quem você tirou. Serve só para, no fim, descobrir o nome que sobrou.</p>
    <label for="alvo">Quem você tirou?</label>
    <select id="alvo"><option value="">Selecione</option>${opts.map(([p, i]) => `<option value="${i}">${esc(p)}</option>`).join("")}</select>
    <p class="erro" id="err" hidden></p>
    <button id="ok" class="btn prim" disabled>Confirmar</button>
    <button id="cancela" class="btn fant">Cancelar</button></section>`;
  const $alvo = document.getElementById("alvo"), $ok = document.getElementById("ok");
  $alvo.onchange = () => { $ok.disabled = $alvo.value === ""; };
  document.getElementById("cancela").onclick = () => render(me);
  $ok.onclick = async () => {
    const alvo = +$alvo.value;
    if (!confirm(`Confirmar?\n\nEu sou ${g.participantes[eu]} e tirei ${g.participantes[alvo]}.\n\nDepois de salvo não dá pra mudar.`)) return;
    $ok.disabled = true;
    try { await db.set(`grupos/${g.codigo}/tiradas/p${eu}`, ofusca(g.codigo, eu, alvo)); toast("Prontinho! Obrigado 🎄"); render(me); }
    catch (e) { const er = document.getElementById("err"); er.textContent = erroAmigavel(e); er.hidden = false; $ok.disabled = false; }
  };
}

function telaEsqueci(me) {
  const g = me.g, eu = me.eu, d = deduzir(g);
  const c = document.getElementById("conteudo");
  if (d.inconsistente) { c.innerHTML = `<section class="cartao"><div class="aviso">⚠️ As marcações não fecham — alguém marcou errado. Peça ao organizador para conferir.</div><button class="btn fant" id="v">Voltar</button></section>`; document.getElementById("v").onclick = () => render(me); return; }
  if (!dedutivel(d, eu)) {
    const outros = d.faltam.filter(i => i !== eu).map(i => esc(g.participantes[i]));
    c.innerHTML = `<section class="cartao"><h2>Quase lá 🙈</h2><div class="aviso">Ainda não dá pra saber. Faltam marcar: <b>${outros.join(", ")}</b>.<br><br>Peça pra essas pessoas entrarem e marcarem — o app te avisa aqui quando der.</div>
      <button class="btn prim" id="cobrar">Cobrar no WhatsApp</button><button class="btn fant" id="v">Voltar</button></section>`;
    document.getElementById("v").onclick = () => render(me);
    document.getElementById("cobrar").onclick = () => window.open(wa(`🎄 Gente, falta pouco no amigo secreto "${g.nome}"! ${outros.length > 1 ? "Ainda faltam" : "Ainda falta"} marcar: ${d.faltam.filter(i => i !== eu).map(i => g.participantes[i]).join(", ")}. É rapidinho:\n${linkGrupo(g.codigo)}`), "_blank");
    return;
  }
  const alvo = [...d.possiveis[eu]][0];
  c.innerHTML = `<section class="cartao revelar">
    <h2>Descobrimos! 🎉</h2>
    <div class="aviso" style="text-align:left">⚠️ <b>Só dá pra abrir uma vez.</b> Depois, o nome não aparece de novo. Abra quando estiver sozinho.</div>
    <div class="presente" id="pres" role="button" aria-label="Abrir presente"><div class="caixa"></div><div class="fitav"></div><div class="tampa"></div><div class="fitat"></div><div class="no">🎀</div></div>
    <p class="sub" style="margin:0">Você tirou…</p><div class="nome-revelado" id="nomeRev"></div>
    <button class="btn fant" id="v">Agora não</button></section>`;
  document.getElementById("v").onclick = () => render(me);
  let abrindo = false;
  document.getElementById("pres").onclick = async function () {
    if (abrindo) return;
    if (!confirm("Abrir agora? Só dá pra ver uma vez.")) return;
    abrindo = true; me.segurarAte = Date.now() + 4000;
    try {
      await db.set(`grupos/${g.codigo}/revelados/p${eu}`, Date.now());
      try { await db.set(`grupos/${g.codigo}/tiradas/p${eu}`, ofusca(g.codigo, eu, alvo)); } catch {}
    } catch (e) { toast("Não deu: " + erroAmigavel(e)); abrindo = false; return; }
    document.getElementById("nomeRev").textContent = g.participantes[alvo];
    this.classList.add("aberto"); document.getElementById("nomeRev").classList.add("mostrar"); confete(); tocarSinos();
    if (estado) estado.aba = "__festa"; // evita que a atualização em tempo real apague a tela antes da hora
    setTimeout(() => telaDescobriu(g, eu, alvo), 1800);
  };
}

/* ---------- Grupos antigos (v1): fluxo com seleção de nome ---------- */
function abaInicioLegado(me, c) {
  const g = me.g, n = g.participantes.length, d = deduzir(g);
  const feitos = new Set([...Object.keys(g.tiradas), ...Object.keys(g.revelados)]).size;
  const revelados = Object.keys(g.revelados).map(Number);
  c.innerHTML = `<section class="cartao">
    <div class="progresso"><i style="width:${(feitos / n) * 100}%"></i></div>
    <p class="status-txt"><b>${feitos}</b> de <b>${n}</b> já marcaram ou descobriram</p>
    ${revelados.length ? `<div class="aviso ok">🎉 <b>Mistério resolvido!</b> ${revelados.map(i => esc(g.participantes[i])).join(" e ")} já descobriu. Obrigado a todo mundo!
      ${revelados.map(i => `<button class="btn ouro" data-arte="${i}">🎨 Ver a arte de ${esc(g.participantes[i])}</button>`).join("")}</div>` : ""}
    <div class="aviso info">Este grupo foi criado na versão antiga do app.<br><br><b>Organizador:</b> atualize para ganhar lista de desejos, perguntas anônimas, data do evento, painel de organizador e os <b>jogos na TV</b>. Tudo o que já foi marcado continua valendo.
      <button class="btn prim" id="migrar">⬆️ Atualizar este grupo (sou o organizador)</button></div>
    </section>
    <section class="cartao"><h2 style="font-size:18px">Participantes</h2><ul class="pessoas">
    ${g.participantes.map((p, i) => g.revelados[i] !== undefined ? `<li class="feito"><span class="ic">🎁</span>${esc(p)}<small>já descobriu</small></li>`
      : g.tiradas[i] !== undefined ? `<li class="feito"><span class="ic">✓</span>${esc(p)}</li>` : `<li class="falta"><span class="ic"></span>${esc(p)}<small>${dedutivel(d, i) ? "já dá pra descobrir" : "falta marcar"}</small></li>`).join("")}
    </ul></section>`;
  c.querySelectorAll("[data-arte]").forEach(b => b.onclick = () => telaDescobriu(g, +b.dataset.arte, null));
  document.getElementById("migrar").onclick = async () => {
    if (!confirm("Atualizar o grupo para a versão nova?\n\nQuem atualiza vira o ORGANIZADOR (só uma pessoa pode fazer isso). Depois, cada participante toca no próprio nome para entrar.")) return;
    try {
      const uid = db.uid();
      await db.update(`grupos/${g.codigo}`, { v: 2, dono: uid, modo: "papel" });
      const adm = novoToken();
      await db.set(`segredos/${g.codigo}/admin`, adm);
      await db.set(`admins/${g.codigo}/${uid}`, adm);
      local.set(`adm:${g.codigo}`, adm);
      toast("Grupo atualizado! Você é o organizador 🎉");
      telaGrupo(g.codigo, "organizar");
    } catch (e) { toast("Não deu: alguém já atualizou este grupo, ou as regras novas não foram publicadas."); }
  };
}

/* ---------- Perguntas rápidas no início ---------- */
function resumoPerguntasPraMim(me) {
  if (me.eu == null) return "";
  const pend = me.g.perguntas.filter(q => q.para === me.eu && !q.resposta);
  if (!pend.length) return "";
  return `<section class="cartao"><h3>💬 ${pend.length === 1 ? "Alguém te fez uma pergunta" : `Você tem ${pend.length} perguntas`} anônima${pend.length > 1 ? "s" : ""}!</h3>
    <p class="sub" style="margin-bottom:0">Responder ajuda quem te tirou a acertar o presente.</p>
    <button class="btn ouro" id="irPerg">Responder</button></section>`;
}
function ligarPerguntasRapidas(me) { const b = document.getElementById("irPerg"); if (b) b.onclick = () => { me.aba = "perguntas"; render(me); }; }

/* ---------- Aba Desejos ---------- */
function abaDesejos(me, c) {
  const g = me.g;
  const ordem = g.participantes.map((p, i) => i).filter(i => i !== me.eu);
  const alvoApp = g.modo === "app" && me.eu != null && g.abriram[me.eu] !== undefined ? me.alvo : null;
  if (alvoApp != null) { ordem.splice(ordem.indexOf(alvoApp), 1); ordem.unshift(alvoApp); }
  const card = i => {
    const txt = g.desejos[i];
    const ehAlvo = i === alvoApp;
    return `<div class="desejo ${ehAlvo ? "alvo" : ""}"><h4>${ehAlvo ? "🎯 " : "🎁 "}<span class="${ehAlvo && !me.mostrarAlvo ? "borrado" : ""}">${esc(g.participantes[i])}</span>${ehAlvo ? `<small style="margin-left:auto;font-weight:500;color:var(--mudo)">quem você tirou</small>` : ""}</h4>
      ${txt ? `<p>${esc(txt)}</p>` : `<p class="vazio">Ainda não escreveu a lista.</p>`}</div>`;
  };
  c.innerHTML = `
    ${me.eu != null ? `<section class="cartao"><h2>Minha lista de desejos</h2>
      <p class="sub">Escreva ideias de presente, tamanho de roupa, cores, o que você NÃO gosta… Todo mundo do grupo vê.</p>
      <textarea id="meuDesejo" maxlength="1000" placeholder="Ex.: livro de suspense, caneca, camiseta tamanho M (sem estampa), não gosto de perfume">${esc(g.desejos[me.eu] || "")}</textarea>
      <button class="btn prim" id="salvaDesejo">Salvar minha lista</button></section>`
      : `<section class="cartao"><p class="sub" style="margin:0">${g.modo === "app" ? "Abra o seu link pessoal para escrever a sua lista." : "Escolha quem você é na aba Início para escrever a sua lista."}</p></section>`}
    <section class="cartao"><h2>Listas do grupo</h2>${alvoApp != null && !me.mostrarAlvo ? `<p class="dica">O nome de quem você tirou está borrado — toque nele no Início para mostrar.</p>` : ""}
      ${ordem.map(card).join("")}</section>`;
  const s = document.getElementById("salvaDesejo");
  if (s) s.onclick = async () => {
    try { await db.set(`grupos/${g.codigo}/desejos/p${me.eu}`, document.getElementById("meuDesejo").value.trim().slice(0, 1000)); toast("Lista salva! 🎁"); }
    catch (e) { toast(erroAmigavel(e)); }
  };
}

/* ---------- Aba Perguntas ---------- */
function abaPerguntas(me, c) {
  const g = me.g;
  const minhas = me.eu != null ? g.perguntas.filter(q => q.para === me.eu) : [];
  const outras = g.perguntas.filter(q => q.para !== me.eu);
  const htmlQ = (q, pra) => `<div class="pergunta ${pra ? "minha" : ""}">
      <div class="para">${pra ? "Para você" : "Para " + esc(g.participantes[q.para] || "?")}</div>
      <div class="txt">${esc(q.texto)}</div>
      ${q.resposta ? `<div class="resp">💬 ${esc(q.resposta)}</div>` : pra
        ? `<textarea data-resp="${esc(q.id)}" maxlength="280" placeholder="Sua resposta" style="min-height:64px"></textarea><button class="btn prim peq" data-enviar="${esc(q.id)}" style="margin-top:8px">Responder</button>`
        : `<div class="resp esp">Esperando resposta…</div>`}
      ${me.admin ? `<button class="btn fant peq" data-apagar="${esc(q.id)}" style="margin-top:8px">Apagar</button>` : ""}
    </div>`;
  c.innerHTML = `
    <section class="cartao"><h2>Pergunte em segredo 🤫</h2>
      <p class="sub">Quer acertar o presente? Pergunte para quem você tirou — ou para qualquer um, pra disfarçar. Ninguém sabe quem perguntou.</p>
      <label for="para">Para</label>
      <select id="para"><option value="">Escolha a pessoa</option>${g.participantes.map((p, i) => i === me.eu ? "" : `<option value="${i}">${esc(p)}</option>`).join("")}</select>
      <label for="texto">Pergunta</label>
      <textarea id="texto" maxlength="280" placeholder="Qual seu tamanho de camiseta? Prefere doce ou salgado?" style="min-height:70px"></textarea>
      <button class="btn prim" id="enviarQ">Enviar anonimamente</button>
    </section>
    ${minhas.length ? `<section class="cartao"><h2>Perguntas para você</h2>${minhas.map(q => htmlQ(q, true)).join("")}</section>` : ""}
    <section class="cartao"><h2>Mural</h2>${outras.length ? outras.map(q => htmlQ(q, false)).join("") : `<p class="dica">Nenhuma pergunta ainda. Seja o primeiro!</p>`}</section>`;
  document.getElementById("enviarQ").onclick = async () => {
    const para = document.getElementById("para").value, texto = document.getElementById("texto").value.trim();
    if (para === "" || !texto) return toast("Escolha a pessoa e escreva a pergunta");
    try { await db.set(`grupos/${g.codigo}/perguntas/${db.chave()}`, { para: "p" + para, texto: texto.slice(0, 280), em: Date.now() }); document.getElementById("texto").value = ""; toast("Pergunta enviada em segredo 🤫"); }
    catch (e) { toast(erroAmigavel(e)); }
  };
  c.querySelectorAll("[data-enviar]").forEach(b => b.onclick = async () => {
    const id = b.dataset.enviar, t = c.querySelector(`[data-resp="${CSS.escape(id)}"]`).value.trim();
    if (!t) return toast("Escreva a resposta");
    try { await db.set(`grupos/${g.codigo}/perguntas/${id}/resposta`, t.slice(0, 280)); toast("Respondido!"); } catch (e) { toast(erroAmigavel(e)); }
  });
  c.querySelectorAll("[data-apagar]").forEach(b => b.onclick = async () => {
    if (!confirm("Apagar esta pergunta?")) return;
    try { await db.remove(`grupos/${g.codigo}/perguntas/${b.dataset.apagar}`); } catch (e) { toast(erroAmigavel(e)); }
  });
}

/* ---------- Aba Grupo ---------- */
function abaGrupo(me, c) {
  const g = me.g, d = g.modo === "papel" ? deduzir(g) : null;
  const status = i => {
    if (g.modo === "app") return g.abriram[i] !== undefined ? ["feito", "✓", "já viu quem tirou"] : ["falta", "", "ainda não abriu"];
    if (g.revelados[i] !== undefined) return ["feito", "🎁", "descobriu"];
    if (g.tiradas[i] !== undefined) return ["feito", "✓", "marcou"];
    if (g.membros[i] === undefined) return ["falta", "", "ainda não entrou"];
    return ["falta", "", dedutivel(d, i) ? "já dá pra descobrir" : "falta marcar"];
  };
  c.innerHTML = `<section class="cartao"><h2>Participantes</h2>
    <ul class="pessoas">${g.participantes.map((p, i) => { const [cl, ic, tx] = status(i); return `<li class="${cl} ${i === me.eu ? "voce" : ""}"><span class="ic">${ic}</span>${esc(p)}${i === me.eu ? " (você)" : ""}<small>${tx}</small></li>`; }).join("")}</ul>
    <button id="comp" class="btn fant">Compartilhar o link do grupo</button>
    ${g.modo === "papel" && Object.keys(g.revelados).length ? Object.keys(g.revelados).map(i => `<button class="btn ouro" data-arte="${i}">🎨 Arte de ${esc(g.participantes[i])}</button>`).join("") : ""}
    </section>`;
  document.getElementById("comp").onclick = () => window.open(wa(`🎁 Amigo secreto "${g.nome}"\nCódigo: ${g.codigo}\n${linkGrupo(g.codigo)}`), "_blank");
  c.querySelectorAll("[data-arte]").forEach(b => b.onclick = () => telaDescobriu(g, +b.dataset.arte, null));
}

/* ---------- Aba Organizar ---------- */
async function abaOrganizar(me, c) {
  const g = me.g, ev = g.evento || {};
  c.innerHTML = `<div class="carregando">Carregando…</div>`;
  let convites = null;
  if (g.modo === "app") { try { convites = await db.get(`segredos/${g.codigo}/convites`); } catch {} }
  if (estado !== me || me.aba !== "organizar") return;
  c.innerHTML = `
    <section class="cartao"><h2>Evento</h2>
      <label for="eNome">Nome do grupo</label><input id="eNome" type="text" maxlength="60" value="${esc(g.nome)}">
      <div class="linha2"><div><label for="eData">Data</label><input id="eData" type="date" value="${esc(ev.data || "")}"></div><div><label for="eHora">Hora</label><input id="eHora" type="time" value="${esc(ev.hora || "")}"></div></div>
      <label for="eLocal">Local</label><input id="eLocal" type="text" maxlength="120" value="${esc(ev.local || "")}">
      <label for="eValor">Valor do presente</label><input id="eValor" type="text" maxlength="60" value="${esc(ev.valor || "")}">
      <label for="eObs">Observações</label><textarea id="eObs" maxlength="300">${esc(ev.obs || "")}</textarea>
      <button class="btn prim" id="salvaEv">Salvar</button></section>
    ${convites ? `<section class="cartao"><h2>🔗 Links pessoais</h2><p class="sub">Reenvie no privado para quem perdeu o link.</p>
      ${g.participantes.map((n, i) => `<div class="linkbox"><b>${esc(n)}</b> <div class="bts"><a class="btn prim peq" target="_blank" href="${wa(`🎅 ${n}, este é o seu link SECRETO do amigo secreto "${g.nome}". Não mande pra ninguém!\n${linkPessoal(g.codigo, i, convites["p" + i])}`)}">WhatsApp</a><button class="btn fant peq" data-cp="${i}">Copiar</button></div></div>`).join("")}
      <details class="extra"><summary>Refazer o sorteio</summary>
        <p class="dica">Gera um sorteio novo e <b>links novos</b> para todos (os antigos param de funcionar). Use só se algo deu errado.</p>
        <button class="btn verm" id="refazer">Refazer sorteio</button></details></section>` : ""}
    ${g.modo === "papel" ? `<section class="cartao"><h2>Corrigir participantes</h2><p class="sub">Use quando alguém escolheu o nome errado, trocou de celular ou marcou errado.</p>
      ${g.participantes.map((n, i) => `<div class="admin-pessoa"><b>${esc(n)}</b> <small class="dica">${g.membros[i] ? "entrou" : "não entrou"}${g.tiradas[i] !== undefined ? " · marcou" : ""}${g.revelados[i] !== undefined ? " · descobriu" : ""}</small>
        <div class="acoes-adm">${g.membros[i] ? `<button class="btn fant peq" data-lib="${i}">Liberar nome</button>` : ""}${g.tiradas[i] !== undefined ? `<button class="btn fant peq" data-desm="${i}">Apagar marcação</button>` : ""}${g.revelados[i] !== undefined ? `<button class="btn fant peq" data-rev="${i}">Permitir ver de novo</button>` : ""}</div></div>`).join("")}
      </section>` : ""}
    <section class="cartao"><h2>🗝️ Link de organizador</h2><p class="sub">Para administrar de outro aparelho. Não compartilhe.</p>
      <button class="btn fant" id="copAdm">Copiar link do organizador</button></section>`;
  const v = id => document.getElementById(id).value.trim();
  document.getElementById("salvaEv").onclick = async () => {
    try {
      const evento = {}; [["data", "eData"], ["hora", "eHora"], ["local", "eLocal"], ["valor", "eValor"], ["obs", "eObs"]].forEach(([k, id]) => { if (v(id)) evento[k] = v(id); });
      await db.set(`grupos/${g.codigo}/evento`, evento);
      if (v("eNome")) await db.set(`grupos/${g.codigo}/nome`, v("eNome"));
      toast("Salvo! ✅");
    } catch (e) { toast(erroAmigavel(e)); }
  };
  document.getElementById("copAdm").onclick = () => copiar(linkAdmin(g.codigo, local.get(`adm:${g.codigo}`)), "Link do organizador copiado");
  c.querySelectorAll("[data-cp]").forEach(b => b.onclick = () => copiar(linkPessoal(g.codigo, +b.dataset.cp, convites["p" + b.dataset.cp]), "Link copiado"));
  const acao = (sel, msg, fn) => c.querySelectorAll(sel).forEach(b => b.onclick = async () => { const i = +Object.values(b.dataset)[0]; if (!confirm(msg(g.participantes[i]))) return; try { await fn(i); toast("Feito!"); } catch (e) { toast(erroAmigavel(e)); } });
  acao("[data-lib]", n => `Liberar o nome de ${n}? A pessoa vai poder escolher de novo em outro aparelho.`, i => { const u = g.membros[i]; return db.update(`grupos/${g.codigo}`, { [`membros/p${i}`]: null, ...(u ? { [`quem/${u}`]: null } : {}) }); });
  acao("[data-desm]", n => `Apagar a marcação de ${n}? Ela vai poder marcar de novo.`, i => db.remove(`grupos/${g.codigo}/tiradas/p${i}`));
  acao("[data-rev]", n => `Permitir que ${n} veja de novo? (apaga a revelação e a marcação dela)`, async i => { await db.remove(`grupos/${g.codigo}/revelados/p${i}`); await db.remove(`grupos/${g.codigo}/tiradas/p${i}`); });
  const rf = document.getElementById("refazer");
  if (rf) rf.onclick = async () => {
    if (!confirm("Refazer o sorteio? Todos vão precisar de links novos.")) return;
    const exc = local.get(`exc:${g.codigo}`, []);
    const proib = new Set(exc.flatMap(([a, b]) => [`${a}>${b}`, `${b}>${a}`]));
    const s = sortear(g.participantes.length, proib);
    if (!s) return toast("Não deu para sortear com as restrições.");
    try {
      await gravarSorteio(g.codigo, g.participantes.length, s, null);
      const lim = {}; g.participantes.forEach((_, i) => lim["p" + i] = null);
      await db.update(`grupos/${g.codigo}/abriram`, lim);
      toast("Sorteio refeito! Reenvie os links."); render(me);
    } catch (e) { toast(erroAmigavel(e)); }
  };
}

/* =========================== Tela de festa + arte =========================== */
function telaDescobriu(g, eu, alvo) {
  if (estado) estado.aba = "__festa";
  const nome = g.participantes[eu];
  const ajudantes = Object.keys(g.tiradas).map(Number).filter(i => i !== eu && g.revelados[i] === undefined).map(i => g.participantes[i]);
  $app.innerHTML = `
    <section class="festa">
      <span class="selo">✦ MISTÉRIO RESOLVIDO ✦</span>
      <h2 class="titulo">Todo mundo ajudou<br>${esc(nome)} a descobrir!</h2>
      ${alvo == null ? "" : `<div class="bilhete"><small>${esc(nome)}, você tirou</small><div class="alvo" id="alvo">${esc(g.participantes[alvo])}</div>
        <button class="olho" id="olho">Esconder o nome</button><p class="dica" style="margin-top:10px">Guarde bem: o nome não aparece de novo. 🤫</p></div>`}
      <div class="ajudantes"><h3>💛 Quem ajudou</h3><div class="chips">${ajudantes.map(n => `<span class="chip">${esc(n)}</span>`).join("") || `<span class="chip">o grupo todo</span>`}</div></div>
      <div class="arte-prev"><img id="arteImg" alt="Arte: todo mundo ajudou ${esc(nome)} a descobrir quem tirou"><p>A arte não mostra quem foi tirado — pode postar sem medo.</p></div>
      <button id="compart" class="btn ouro">📲 Compartilhar a arte</button>
      <button id="baixar" class="btn fant" style="color:var(--creme);border-color:rgba(255,255,255,.3)">⬇️ Baixar imagem</button>
      <button id="volta" class="btn link">Voltar ao grupo</button>
    </section>`;
  setTimeout(confete, 200); setTimeout(confete, 900); scrollTo(0, 0);
  const $alvo = document.getElementById("alvo"), $olho = document.getElementById("olho");
  if ($olho) $olho.onclick = () => { const b = $alvo.classList.toggle("borrado"); $olho.textContent = b ? "Mostrar o nome" : "Esconder o nome"; };
  document.getElementById("volta").onclick = () => telaGrupo(g.codigo);
  let blob = null;
  const arquivo = `descobri-${norm(nome).replace(/[^a-z0-9]+/g, "-")}.png`;
  gerarArte({ nome, grupo: g.nome, ajudantes }).then(b => { blob = b; const im = document.getElementById("arteImg"); if (im) im.src = URL.createObjectURL(b); });
  const texto = `🎁 Mistério resolvido! Todo mundo ajudou ${nome} a descobrir quem tirou no amigo secreto. Obrigado, ${g.nome}! 🎄`;
  const baixar = () => { if (!blob) return; const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = arquivo; a.click(); };
  document.getElementById("compart").onclick = async () => {
    if (!blob) return toast("Gerando a arte…");
    const file = new File([blob], arquivo, { type: "image/png" });
    if (navigator.canShare && navigator.canShare({ files: [file] })) { try { await navigator.share({ files: [file], text: texto }); } catch {} }
    else { baixar(); window.open(wa(texto + "\n" + linkGrupo(g.codigo)), "_blank"); toast("Imagem baixada — anexe no WhatsApp"); }
  };
  document.getElementById("baixar").onclick = baixar;
}

async function gerarArte({ nome, grupo, ajudantes }) {
  try { await Promise.all([document.fonts.load('800 120px Fraunces'), document.fonts.load('700 40px "DM Sans"'), document.fonts.load('400 40px "DM Sans"')]); } catch {}
  const W = 1080, H = 1920, cv = document.createElement("canvas"); cv.width = W; cv.height = H;
  const x = cv.getContext("2d"), serif = "Fraunces, Georgia, serif", sans = '"DM Sans", system-ui, sans-serif';
  let gr = x.createLinearGradient(0, 0, W, H); gr.addColorStop(0, "#9b1b2c"); gr.addColorStop(.55, "#5c0d18"); gr.addColorStop(1, "#0f3d22");
  x.fillStyle = gr; x.fillRect(0, 0, W, H);
  let rg = x.createRadialGradient(W / 2, 720, 50, W / 2, 720, 620); rg.addColorStop(0, "rgba(233,185,73,.35)"); rg.addColorStop(1, "rgba(233,185,73,0)");
  x.fillStyle = rg; x.fillRect(0, 0, W, H);
  let seed = 7; const rnd = () => (seed = (seed * 9301 + 49297) % 233280) / 233280;
  for (let i = 0; i < 140; i++) { x.globalAlpha = .25 + rnd() * .6; x.fillStyle = "#fff"; x.beginPath(); x.arc(rnd() * W, rnd() * H, 2 + rnd() * 5, 0, 7); x.fill(); }
  x.globalAlpha = 1;
  for (let i = 0; i < W; i += 60) { x.fillStyle = ["#e9b949", "#7a1220", "#14532d"][(i / 60) % 3]; x.fillRect(i, 0, 60, 18); x.fillRect(i, H - 18, 60, 18); }
  x.textAlign = "center";
  x.font = `700 34px ${sans}`; x.fillStyle = "#e9b949"; x.fillText("✦  MISTÉRIO RESOLVIDO  ✦", W / 2, 170);
  x.strokeStyle = "rgba(233,185,73,.55)"; x.lineWidth = 3; rr(x, W / 2 - 300, 120, 600, 74, 37); x.stroke();
  desenhaPresente(x, W / 2, 640);
  x.fillStyle = "#fbf5ea"; x.font = `800 84px ${serif}`; x.fillText("Todo mundo ajudou", W / 2, 1020);
  let tam = 150; x.font = `800 ${tam}px ${serif}`;
  while (x.measureText(nome).width > W - 140 && tam > 70) { tam -= 6; x.font = `800 ${tam}px ${serif}`; }
  x.shadowColor = "rgba(0,0,0,.35)"; x.shadowBlur = 24; x.shadowOffsetY = 8; x.fillStyle = "#e9b949"; x.fillText(nome, W / 2, 1020 + tam + 20); x.shadowColor = "transparent";
  x.fillStyle = "#fbf5ea"; x.font = `800 84px ${serif}`; const yDesc = 1020 + tam + 135; x.fillText("a descobrir quem tirou!", W / 2, yDesc);
  let y = yDesc + 110;
  x.font = `700 36px ${sans}`; x.fillStyle = "rgba(251,245,234,.75)"; x.fillText("💛  OBRIGADO A", W / 2, y); y += 70;
  x.font = `500 42px ${sans}`;
  const linhas = []; let at = "";
  for (const n of (ajudantes.length ? ajudantes : ["todo o grupo"])) { const t = at ? at + "  ·  " + n : n; if (x.measureText(t).width > W - 160 && at) { linhas.push(at); at = n; } else at = t; }
  if (at) linhas.push(at);
  const ls = linhas.slice(0, 4); if (linhas.length > 4) ls[3] += "  ·  e mais!";
  x.fillStyle = "#fbf5ea"; ls.forEach(l => { x.fillText(l, W / 2, y); y += 62; });
  x.fillStyle = "rgba(251,245,234,.92)"; x.font = `700 40px ${sans}`; x.fillText("🤫 O segredo continua guardado", W / 2, H - 250);
  x.font = `600 46px ${serif}`; x.fillStyle = "#e9b949"; x.fillText("🎄 " + (grupo.length > 38 ? grupo.slice(0, 36) + "…" : grupo), W / 2, H - 170);
  x.font = `400 30px ${sans}`; x.fillStyle = "rgba(251,245,234,.6)"; x.fillText("Quem Maria Fernanda tirou? · " + location.host + location.pathname.replace(/index\.html$/, ""), W / 2, H - 95);
  return new Promise(r => cv.toBlob(r, "image/png"));
}
function rr(x, a, b, w, h, r) { x.beginPath(); x.moveTo(a + r, b); x.arcTo(a + w, b, a + w, b + h, r); x.arcTo(a + w, b + h, a, b + h, r); x.arcTo(a, b + h, a, b, r); x.arcTo(a, b, a + w, b, r); x.closePath(); }
function desenhaPresente(x, cx, cy) {
  x.save(); x.translate(cx, cy - 60);
  for (let i = 0; i < 16; i++) { x.rotate(Math.PI / 8); x.fillStyle = i % 2 ? "rgba(233,185,73,.18)" : "rgba(255,255,255,.08)"; x.beginPath(); x.moveTo(0, 0); x.lineTo(-40, -420); x.lineTo(40, -420); x.closePath(); x.fill(); }
  x.restore();
  x.fillStyle = "#7a1220"; rr(x, cx - 220, cy, 440, 300, 26); x.fill();
  x.fillStyle = "rgba(0,0,0,.15)"; rr(x, cx - 220, cy, 440, 40, 0); x.fill();
  x.fillStyle = "#e9b949"; x.fillRect(cx - 32, cy, 64, 300);
  x.save(); x.translate(cx - 30, cy - 190); x.rotate(-0.28);
  x.fillStyle = "#951a2a"; rr(x, -250, 0, 500, 100, 22); x.fill();
  x.fillStyle = "#e9b949"; x.fillRect(-32, 0, 64, 100);
  x.font = "150px serif"; x.textAlign = "center"; x.fillText("🎀", 0, 20); x.restore();
  x.font = "70px serif"; x.textAlign = "center";
  [["✨", cx - 150, cy - 40], ["⭐", cx + 170, cy - 110], ["✨", cx + 60, cy - 10]].forEach(([e, a, b]) => x.fillText(e, a, b));
}

/* =========================== Som: sininhos =========================== */
let somLigado = local.get("som", true);
const $som = document.getElementById("som");
const atualizaSom = () => { $som.textContent = somLigado ? "🔔" : "🔕"; $som.setAttribute("aria-label", somLigado ? "Desligar som" : "Ligar som"); };
$som.onclick = () => { somLigado = !somLigado; local.set("som", somLigado); atualizaSom(); if (somLigado) tocarSinos(); };
atualizaSom();
let actx;
function tocarSinos() {
  if (!somLigado) return;
  try {
    actx = actx || new (window.AudioContext || window.webkitAudioContext)();
    const notas = [659.25, 659.25, 659.25, 0, 659.25, 659.25, 659.25, 0, 659.25, 783.99, 523.25, 587.33, 659.25]; // "Jingle Bells" (domínio público)
    let t = actx.currentTime + .05;
    notas.forEach((f, i) => {
      const dur = i === notas.length - 1 ? .6 : .16;
      if (f) [1, 2.76].forEach((m, k) => { // sino: fundamental + harmônico
        const o = actx.createOscillator(), g = actx.createGain();
        o.type = "sine"; o.frequency.value = f * m;
        g.gain.setValueAtTime(k ? .04 : .12, t); g.gain.exponentialRampToValueAtTime(.0005, t + dur + .3);
        o.connect(g).connect(actx.destination); o.start(t); o.stop(t + dur + .35);
      });
      t += dur + .04;
    });
  } catch {}
}

/* =========================== Neve, luzes, confete =========================== */
document.getElementById("luzes").innerHTML = Array.from({ length: 18 }, (_, i) => `<i style="--c:${["#ff4d4d", "#ffd84d", "#4dff88", "#4dc3ff", "#ff7de9"][i % 5]};--d:${(i * 0.37) % 1.6}s"></i>`).join("");
const cv = document.getElementById("neve"), cx = cv.getContext("2d");
let W, H, flocos = [], conf = [];
const dpr = Math.min(devicePixelRatio || 1, 2);
const tam = () => { W = cv.width = innerWidth * dpr; H = cv.height = innerHeight * dpr; cv.style.width = innerWidth + "px"; cv.style.height = innerHeight + "px"; };
tam(); addEventListener("resize", tam);
const reduz = matchMedia("(prefers-reduced-motion: reduce)").matches;
for (let i = 0; i < (reduz ? 0 : 60); i++) flocos.push({ x: Math.random() * W, y: Math.random() * H, r: (Math.random() * 2 + 1) * dpr, v: Math.random() * .6 + .3, o: Math.random() * 7 });
function confete() {
  const cores = ["#e9b949", "#7a1220", "#14532d", "#ffffff", "#c2410c"];
  for (let i = 0; i < 120; i++) conf.push({ x: W / 2, y: H / 2, vx: (Math.random() - .5) * 18 * dpr, vy: (Math.random() * -14 - 4) * dpr, c: cores[i % cores.length], s: (Math.random() * 6 + 4) * dpr, rot: Math.random() * 6, vida: 120 });
}
(function loop() {
  cx.clearRect(0, 0, W, H); cx.fillStyle = "rgba(255,255,255,.75)";
  flocos.forEach(f => { f.y += f.v * dpr; f.o += .01; f.x += Math.sin(f.o) * .4; if (f.y > H) { f.y = -5; f.x = Math.random() * W; } cx.beginPath(); cx.arc(f.x, f.y, f.r, 0, 7); cx.fill(); });
  conf = conf.filter(p => p.vida-- > 0);
  conf.forEach(p => { p.vy += .45 * dpr; p.x += p.vx; p.y += p.vy; p.vx *= .99; p.rot += .2; cx.save(); cx.translate(p.x, p.y); cx.rotate(p.rot); cx.fillStyle = p.c; cx.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2); cx.restore(); });
  requestAnimationFrame(loop);
})();

/* =========================== Rotas =========================== */
function rota() {
  const partes = decodeURIComponent(location.hash.replace(/^#/, "")).split("/");
  const c = (partes[0] || "").trim().toUpperCase();
  if (!/^[A-Z0-9]{6}$/.test(c)) return telaInicio();
  if (partes[1] === "eu" && /^p\d+$/.test(partes[2] || "") && partes[3]) return abrirLinkPessoal(c, partes[2], partes[3]);
  if (partes[1] === "adm" && partes[2]) return abrirLinkAdmin(c, partes[2]);
  if (partes[1] === "tv") { sairDoGrupo(); return Jogos.telaTV(c, $app); }
  document.body.classList.remove("modo-tv");
  if (estado && estado.codigo === c && estado.aba !== "__festa") return;
  telaGrupo(c);
}
addEventListener("hashchange", rota);

if ("serviceWorker" in navigator && location.protocol === "https:") navigator.serviceWorker.register("sw.js").catch(() => {});

Jogos.configurar({ get db() { return db; }, esc, toast, confete, tocarSinos, norm, copiar, erroAmigavel, lerGrupo, wa });
iniciarBanco().then(rota).catch(e => {
  console.error(e);
  $app.innerHTML = `<section class="cartao"><h2>Ops!</h2><p class="sub">Não consegui conectar. Verifique a internet e tente de novo.</p><p class="dica">${esc(e.message || e)}</p><button class="btn prim" onclick="location.reload()">Tentar de novo</button></section>`;
});
