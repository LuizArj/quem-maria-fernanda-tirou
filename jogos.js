// Jogos de Natal: Modo TV + controles no celular.
// Revelação com palpites · Imagem & Ação · Melhores do ano · Quiz de Natal
// Tudo em jogos/{codigo}. A TV só lê; o organizador controla pelo celular; cada jogador escreve só o que é dele.

/* =========================== Conteúdo =========================== */
export const PALAVRAS = [
  "Papai Noel", "rena", "árvore de Natal", "presente", "boneco de neve", "trenó", "estrela", "sino", "panetone", "peru",
  "rabanada", "presépio", "anjo", "vela", "chaminé", "meia", "biscoito", "pisca-pisca", "guirlanda", "neve",
  "bengala doce", "fogos de artifício", "champanhe", "piscina", "praia", "churrasco", "violão", "celular", "cachorro", "gato",
  "bicicleta", "avião", "sorvete", "pizza", "futebol", "chuva", "sol", "igreja", "pinheiro", "duende",
  "carta", "laço", "abraço", "karaokê", "selfie", "óculos", "chapéu", "bolo", "rede", "coqueiro",
  "Monte Roraima", "açaí", "árvore", "pinguim", "urso polar", "lareira", "chocolate quente", "fantasia", "dança", "foguete",
  "castelo", "dinossauro", "sereia", "pipoca", "relógio", "guarda-chuva", "tartaruga", "girafa", "banana", "palhaço"
];

export const QUIZ = [
  { p: "Qual é o nome da rena de nariz vermelho?", o: ["Rudolph", "Blitzen", "Dasher", "Comet"], c: 0 },
  { p: "Quais presentes os Reis Magos levaram ao menino Jesus?", o: ["Ouro, incenso e mirra", "Prata, vinho e pão", "Ouro, prata e bronze", "Mel, leite e trigo"], c: 0 },
  { p: "Em que dia se comemora o Dia de Reis?", o: ["6 de janeiro", "1º de janeiro", "25 de dezembro", "2 de fevereiro"], c: 0 },
  { p: "O panetone é originário de qual cidade italiana?", o: ["Milão", "Roma", "Nápoles", "Veneza"], c: 0 },
  { p: "\"Noite Feliz\" foi escrita originalmente em qual idioma?", o: ["Alemão", "Inglês", "Latim", "Italiano"], c: 0 },
  { p: "Qual santo inspirou a figura do Papai Noel?", o: ["São Nicolau", "São Jorge", "São Francisco", "São Pedro"], c: 0 },
  { p: "São Nicolau foi bispo da cidade de Mira, que hoje fica em qual país?", o: ["Turquia", "Grécia", "Itália", "Egito"], c: 0 },
  { p: "A \"Vila do Papai Noel\", em Rovaniemi, fica em qual país?", o: ["Finlândia", "Noruega", "Canadá", "Islândia"], c: 0 },
  { p: "Qual ave típica da ceia de Natal tem o mesmo nome de um país?", o: ["Peru", "Chester", "Pato", "Galinha-d'angola"], c: 0 },
  { p: "Em qual destes países o Natal também acontece no verão, como no Brasil?", o: ["Austrália", "Canadá", "Rússia", "Noruega"], c: 0 },
  { p: "A flor vermelha de Natal chamada bico-de-papagaio também é conhecida como:", o: ["Poinsétia", "Orquídea", "Tulipa", "Begônia"], c: 0 },
  { p: "Quantos domingos tem o Advento, o período de preparação para o Natal?", o: ["4", "3", "6", "12"], c: 0 },
  { p: "Qual é o nome do personagem verde que odeia o Natal, criado pelo Dr. Seuss?", o: ["Grinch", "Shrek", "Hulk", "Yoda"], c: 0 },
  { p: "No filme \"Esqueceram de Mim\", qual é o nome do menino deixado em casa?", o: ["Kevin", "Brian", "Tommy", "Danny"], c: 0 },
  { p: "Quem gravou a música \"Feliz Navidad\"?", o: ["José Feliciano", "Julio Iglesias", "Ricky Martin", "Luis Miguel"], c: 0 },
  { p: "Qual é o nome do boneco de neve do filme \"Frozen\"?", o: ["Olaf", "Sven", "Kristoff", "Hans"], c: 0 },
  { p: "Em \"O Estranho Mundo de Jack\", Jack Skellington é o rei de qual cidade?", o: ["Cidade do Halloween", "Cidade do Natal", "Cidade da Páscoa", "Cidade dos Sonhos"], c: 0 },
  { p: "Na tradição clássica, quantas renas puxam o trenó do Papai Noel, sem contar o Rudolph?", o: ["8", "6", "10", "12"], c: 0 },
  { p: "Qual marca de refrigerante ajudou a popularizar o Papai Noel de roupa vermelha nos anos 1930?", o: ["Coca-Cola", "Pepsi", "Guaraná Antarctica", "Fanta"], c: 0 },
  { p: "Qual fruta seca é clássica no panetone tradicional?", o: ["Uva-passa", "Damasco", "Ameixa", "Tâmara"], c: 0 }
];

export const CATEGORIAS = [
  "😂 Mais engraçado(a) do ano", "📱 Mais viciado(a) no celular", "⏰ Mais atrasado(a)", "🎙️ Rei/Rainha do áudio de 5 minutos",
  "🍳 Melhor cozinheiro(a)", "💃 Mais animado(a) da festa", "😴 Dorminhoco(a) do ano", "🎁 Melhor presente da noite"
];

/* =========================== Utilidades =========================== */
let C = null; // contexto vindo do app.js
export function configurar(ctx) { C = ctx; }
const idx = p => Number(String(p).replace("p", ""));
const ordenadas = o => Object.entries(o || {}).sort(([a], [b]) => (a < b ? -1 : 1));
const ultima = o => { const e = ordenadas(o); return e.length ? e[e.length - 1] : null; };
const listaQuiz = j => [...QUIZ, ...((j && j.quiz && j.quiz.extras) || [])];
// Categorias: objeto {id: {t, o}}; se o organizador ainda não mexeu, usa as padrão com ids d0..d7
export function cats(j) {
  const c = j && j.premios && j.premios.categorias;
  if (c && typeof c === "object" && Object.keys(c).length) return Object.entries(c).map(([id, v]) => ({ id, t: v.t, o: v.o ?? 0 })).sort((a, b) => a.o - b.o || (a.id < b.id ? -1 : 1));
  return CATEGORIAS.map((t, i) => ({ id: "d" + i, t, o: i }));
}
// Opções de uma categoria: indicações (sem repetir); se ninguém indicou, os participantes
export function opcoes(j, g, catId) {
  const sug = ordenadas(j?.premios?.sugestoes?.[catId]).map(([k, v]) => ({ k: "s:" + k, t: v.t, h: v.h || "", p: v.p, sk: k }));
  const vistos = new Map(), lista = [];
  sug.forEach(o => { const n = C.norm(o.t + "|" + o.h); if (!vistos.has(n)) { vistos.set(n, o.k); lista.push(o); } });
  if (lista.length) return { lista, mapa: vistos, indicacoes: true };
  return { lista: g.participantes.map((t, i) => ({ k: "p:" + i, t })), mapa: new Map(), indicacoes: false };
}
const rotulo = (op, k) => (op.lista.find(o => o.k === k) || {}).t;
const historia = (op, k) => (op.lista.find(o => o.k === k) || {}).h || "";
const prazoDe = j => j?.premios?.prazo || null;
const abertas = j => !j?.premios?.fechado && (!prazoDe(j) || Date.now() < prazoDe(j));
const fmtPrazo = ms => new Date(ms).toLocaleString("pt-BR", { weekday: "short", day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" });
const embaralhar = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const k = Math.floor(Math.random() * (i + 1)); [a[i], a[k]] = [a[k], a[i]]; } return a; };
const restante = (r) => Math.max(0, Math.ceil(((r.inicio || 0) + (r.dur || 0) - Date.now()) / 1000));

// Quem pode jogar: no modo papel quem escolheu o nome; no modo app quem abriu o link
export function jogadores(g) {
  const s = new Set();
  Object.values(g.quem || {}).forEach(p => s.add(idx(p)));
  return [...s].filter(i => g.participantes[i] != null).sort((a, b) => a - b);
}

/* ---------- Placar (calculado, igual em todos os aparelhos) ---------- */
export function placar(j, g) {
  const pts = {}; const add = (i, n) => { pts[i] = (pts[i] || 0) + n; };
  ordenadas(j?.revelacao).forEach(([, r]) => { if (r.alvo == null) return; Object.entries(r.palpites || {}).forEach(([p, v]) => { if (v === r.alvo) add(idx(p), 1); }); });
  ordenadas(j?.desenho).forEach(([, r]) => { const a = acertoDesenho(r); if (a) { add(a.p, 2); add(idx(r.desenhista), 1); } });
  ordenadas(j?.quiz?.rodadas).forEach(([, q]) => {
    if (!q.revelado) return;
    const certos = Object.entries(q.respostas || {}).filter(([, v]) => v.r === q.c).sort((a, b) => a[1].em - b[1].em);
    certos.forEach(([p], k) => add(idx(p), k === 0 ? 2 : 1));
  });
  return pts;
}
export function acertoDesenho(r) {
  if (!r || !r.palavra) return null;
  const alvo = C.norm(r.palavra);
  const limite = (r.inicio || 0) + (r.dur || 0) + 2000;
  const ok = ordenadas(r.chutes).map(([, c]) => c).filter(c => C.norm(c.t) === alvo && c.em <= limite).sort((a, b) => a.em - b.em)[0];
  return ok ? { p: idx(ok.p), em: ok.em } : null;
}
function htmlPlacar(j, g, max = 8, classe = "") {
  const pts = placar(j, g);
  const lista = Object.entries(pts).sort((a, b) => b[1] - a[1]).slice(0, max);
  if (!lista.length) return `<p class="${classe} vazio">Ninguém pontuou ainda</p>`;
  const med = ["🥇", "🥈", "🥉"];
  return `<ol class="placar ${classe}">${lista.map(([i, n], k) => `<li><span>${med[k] || (k + 1) + "º"}</span><b>${C.esc(g.participantes[i])}</b><em>${n}</em></li>`).join("")}</ol>`;
}

/* ---------- Desenho: traços normalizados 0..1000 ---------- */
// formato: "cor|largura|x,y x,y x,y"
function desenharTraco(ctx, s, W) {
  const [cor, larg, pts] = s.split("|"); if (!pts) return;
  const ps = pts.trim().split(" ").map(p => p.split(",").map(Number));
  ctx.strokeStyle = cor; ctx.lineWidth = Number(larg) * W / 1000; ctx.lineCap = "round"; ctx.lineJoin = "round";
  ctx.beginPath(); ps.forEach(([x, y], k) => { const X = x * W / 1000, Y = y * W / 1000; k ? ctx.lineTo(X, Y) : ctx.moveTo(X, Y); });
  if (ps.length === 1) ctx.lineTo(ps[0][0] * W / 1000 + .1, ps[0][1] * W / 1000);
  ctx.stroke();
}
function pintarQuadro(cv, r) {
  const W = cv.width, ctx = cv.getContext("2d");
  ctx.fillStyle = "#fff"; ctx.fillRect(0, 0, W, W);
  ordenadas(r?.tracos).forEach(([, s]) => desenharTraco(ctx, s, W));
  if (r?.atual) desenharTraco(ctx, r.atual, W);
}

/* =========================== Ações do apresentador =========================== */
const caminho = (g, c = "") => `jogos/${g.codigo}${c ? "/" + c : ""}`;
async function definirEstado(g, e) { await C.db.set(caminho(g, "estado"), { ...e, desde: Date.now() }); }

export const host = {
  async lobby(g) { await definirEstado(g, { jogo: "lobby" }); },
  async revelacaoProxima(g, j, escolhido) {
    const js = jogadores(g);
    const rodadas = ordenadas(j?.revelacao).map(([, r]) => r);
    const ja = new Set(rodadas.map(r => idx(r.doador)));
    let d = escolhido;
    if (d == null) {
      const ult = rodadas[rodadas.length - 1];
      if (ult && ult.alvo != null && !ja.has(ult.alvo) && js.includes(ult.alvo)) d = ult.alvo; // corrente: quem recebeu entrega
      else { const livres = js.filter(i => !ja.has(i)); if (!livres.length) { await definirEstado(g, { jogo: "revelacao", fase: "fim" }); return; } d = livres[Math.floor(Math.random() * livres.length)]; }
    }
    const k = C.db.chave();
    await C.db.set(caminho(g, `revelacao/${k}`), { doador: "p" + d, n: rodadas.length + 1 });
    await definirEstado(g, { jogo: "revelacao", rodada: k });
  },
  async desenhoNovo(g, j) {
    const js = jogadores(g); if (js.length < 2) return C.toast("Precisa de pelo menos 2 jogadores no app");
    const rods = ordenadas(j?.desenho).map(([, r]) => r);
    const ult = rods[rods.length - 1];
    const prox = ult ? js[(js.indexOf(idx(ult.desenhista)) + 1) % js.length] : js[Math.floor(Math.random() * js.length)];
    const usadas = new Set(rods.map(r => r.palavra));
    const opc = PALAVRAS.filter(p => !usadas.has(p));
    const palavra = (opc.length ? opc : PALAVRAS)[Math.floor(Math.random() * (opc.length || PALAVRAS.length))];
    const k = C.db.chave();
    await C.db.set(caminho(g, `desenho/${k}`), { desenhista: "p" + prox, palavra, inicio: Date.now(), dur: 90000 });
    await definirEstado(g, { jogo: "desenho", rodada: k });
  },
  async quizProxima(g, j) {
    const lista = listaQuiz(j);
    const usadas = new Set(ordenadas(j?.quiz?.rodadas).map(([, q]) => q.p));
    const livres = lista.filter(q => !usadas.has(q.p));
    if (!livres.length) { await definirEstado(g, { jogo: "quiz", fase: "fim" }); return; }
    const q = livres[Math.floor(Math.random() * livres.length)];
    const ordem = embaralhar([0, 1, 2, 3].slice(0, q.o.length));
    const k = C.db.chave();
    await C.db.set(caminho(g, `quiz/rodadas/${k}`), { p: q.p, o: ordem.map(i => q.o[i]), c: ordem.indexOf(q.c), inicio: Date.now(), dur: 20000 });
    await definirEstado(g, { jogo: "quiz", rodada: k });
  },
  async quizRevelar(g, j) { const r = j?.estado?.rodada; if (r) await C.db.set(caminho(g, `quiz/rodadas/${r}/revelado`), true); },
  async premio(g, j, catId) { await definirEstado(g, { jogo: "premios", cat: catId ?? cats(j)[0].id, fase: "votando" }); },
  async premioResultado(g, j) { await definirEstado(g, { ...j.estado, fase: "resultado" }); },
  async zerar(g) { await C.db.set(caminho(g), { estado: { jogo: "lobby", desde: Date.now() } }); }
};

/* =========================== Celular: aba Jogos =========================== */
export function abaJogos(me, c) {
  const g = me.g;
  if (!me.jogosDesliga) {
    me.jogosDesliga = C.db.ouvir(caminho(g), v => { me.jogos = v || {}; if (me.aba === "jogos") desenharAbaJogos(me); }, () => {});
  }
  c.innerHTML = `<div id="jgHost"></div><div id="jgJogo"></div><div id="jgFesta"></div>`;
  me.jgChave = null; me.festaChave = null;
  desenharAbaJogos(me);
}

export function atualizarJogos(me) { desenharAbaJogos(me); }

/* =========================== Preparar a festa: indicações =========================== */
function desenharFesta(me, $f) {
  const g = me.g, j = me.jogos || {}, cs = cats(j), ab = abertas(j), prazo = prazoDe(j);
  const chave = JSON.stringify([cs, j.premios?.sugestoes || {}, prazo, j.premios?.fechado, me.eu, me.admin, me.festaAberta]);
  if (chave === me.festaChave) return;
  const foco = document.activeElement;
  if (foco && $f.contains(foco) && /INPUT|TEXTAREA|SELECT/.test(foco.tagName)) { // não atrapalha quem está digitando
    if (!me.festaEsperando) { me.festaEsperando = true; foco.addEventListener("blur", () => { me.festaEsperando = false; setTimeout(() => { const f = document.getElementById("jgFesta"); if (f) desenharFesta(me, f); }, 200); }, { once: true }); }
    return;
  }
  me.festaChave = chave;
  const emJogo = (j.estado?.jogo || "lobby") !== "lobby";
  const sug = id => ordenadas(j.premios?.sugestoes?.[id]);
  const podeApagar = v => me.admin || (me.eu != null && v.p === "p" + me.eu);
  const card = c => {
    const l = sug(c.id);
    return `<div class="desejo cat"><h4>${C.esc(c.t)}${me.admin ? `<button class="btn fant peq" data-delcat="${C.esc(c.id)}" style="margin-left:auto">remover</button>` : ""}</h4>
      <div class="indics">${l.length ? l.map(([k, v]) => `<div class="indic"><div><b>${C.esc(v.t)}</b>${v.h ? `<span>“${C.esc(v.h)}”</span>` : ""}</div>${podeApagar(v) ? `<button data-delsug="${C.esc(c.id)}/${C.esc(k)}" aria-label="Apagar">✕</button>` : ""}</div>`).join("") : `<span class="dica" style="margin:0">Nenhuma indicação ainda</span>`}</div>
      ${ab && me.eu != null ? `<div class="form-ind">
        <input type="text" maxlength="60" list="dlNomes" placeholder="Quem (ou o quê)?" data-ind="${C.esc(c.id)}">
        <textarea maxlength="200" placeholder="Qual a história? (opcional) Ex.: quando caiu na piscina de celular e tudo 😂" data-hist="${C.esc(c.id)}"></textarea>
        <button class="btn prim" data-indok="${C.esc(c.id)}" style="margin-top:6px">Indicar</button></div>` : ""}
    </div>`;
  };
  const corpo = `
    <p class="sub">${ab ? `Antes da festa, cada um indica quem (ou o quê) merece cada prêmio. ${prazo ? `Prazo: <b>${C.esc(fmtPrazo(prazo))}</b>.` : ""} Na festa, todo mundo vota ao vivo entre as indicações — o resultado aparece na TV! 🏆` : `As indicações estão <b>encerradas</b>. Agora é votar na festa! 🏆`}</p>
    ${me.eu == null && ab ? `<div class="aviso info">${g.modo === "app" ? "Abra o seu link pessoal para indicar." : "Escolha quem você é na aba Início para indicar."}</div>` : ""}
    <datalist id="dlNomes">${g.participantes.map(p => `<option value="${C.esc(p)}">`).join("")}</datalist>
    ${cs.map(card).join("")}
    ${me.admin ? `<div class="admin-pessoa" style="margin-top:14px"><b>Organizador</b>
      <div class="lista-add" style="margin-top:8px"><input type="text" id="novaCat" maxlength="80" placeholder="Nova categoria, ex.: 🎤 Melhor no karaokê"><button class="btn verm" id="addCat">+</button></div>
      <label for="prazo">Prazo para indicações</label>
      <div class="lista-add"><input type="datetime-local" id="prazo" value="${prazo ? new Date(prazo - new Date(prazo).getTimezoneOffset() * 6e4).toISOString().slice(0, 16) : ""}"><button class="btn prim" id="salvaPrazo" aria-label="Salvar">✓</button></div>
      <div class="acoes-adm">${j.premios?.fechado ? `<button class="btn fant peq" id="reabrir">Reabrir indicações</button>` : `<button class="btn fant peq" id="fechar">Encerrar indicações agora</button>`}</div>
    </div>` : ""}
    <button class="btn ouro" id="chamar">📣 Chamar o grupo para indicar</button>`;
  $f.innerHTML = `<section class="cartao"><div class="faixa"><h2>🎉 Preparar a festa</h2><span class="tag">${ab ? "INDICAÇÕES ABERTAS" : "ENCERRADAS"}</span></div>
    ${emJogo && !me.festaAberta ? `<button class="btn fant" id="abreFesta">Ver indicações do "Melhores do ano"</button>` : corpo}</section>`;
  const on = (sel, fn) => $f.querySelectorAll(sel).forEach(el => el.onclick = async () => { try { await fn(el); } catch (err) { C.toast(C.erroAmigavel(err)); } });
  on("#abreFesta", () => { me.festaAberta = true; me.festaChave = null; desenharFesta(me, $f); });
  const indicar = async id => {
    const inp = $f.querySelector(`[data-ind="${CSS.escape(id)}"]`), th = $f.querySelector(`[data-hist="${CSS.escape(id)}"]`);
    const t = inp.value.trim().replace(/\s+/g, " "), h = th.value.trim().replace(/\s+/g, " ");
    if (!t) return C.toast("Diga quem (ou o quê) você indica");
    const ja = sug(id).some(([, v]) => C.norm(v.t + "|" + (v.h || "")) === C.norm(t + "|" + h));
    if (ja) { inp.value = ""; th.value = ""; return C.toast("Essa indicação já está na lista 😉"); }
    const dado = { t: t.slice(0, 60), p: "p" + me.eu, em: Date.now() }; if (h) dado.h = h.slice(0, 200);
    try { await C.db.set(caminho(g, `premios/sugestoes/${id}/${C.db.chave()}`), dado); inp.value = ""; th.value = ""; C.toast("Indicação enviada! 🏆"); }
    catch (err) { C.toast(abertas(me.jogos) ? C.erroAmigavel(err) : "As indicações já foram encerradas"); }
  };
  on("[data-indok]", el => indicar(el.dataset.indok));

  on("[data-delsug]", async el => { if (!confirm("Apagar esta indicação?")) return; await C.db.remove(caminho(g, `premios/sugestoes/${el.dataset.delsug}`)); });
  // organizador
  const materializar = async () => { // grava as categorias padrão no banco antes de editar
    if (j.premios?.categorias) return;
    const o = {}; cats(j).forEach(c => o[c.id] = { t: c.t, o: c.o }); await C.db.set(caminho(g, "premios/categorias"), o);
  };
  on("#addCat", async () => {
    const t = document.getElementById("novaCat").value.trim(); if (!t) return C.toast("Escreva o nome da categoria");
    await materializar(); const o = Math.max(0, ...cats(me.jogos).map(c => c.o)) + 1;
    await C.db.set(caminho(g, `premios/categorias/${C.db.chave()}`), { t: t.slice(0, 80), o }); C.toast("Categoria criada!");
  });
  on("[data-delcat]", async el => {
    if (!confirm("Remover esta categoria e as indicações dela?")) return;
    await materializar(); await C.db.remove(caminho(g, `premios/categorias/${el.dataset.delcat}`)); await C.db.remove(caminho(g, `premios/sugestoes/${el.dataset.delcat}`));
  });
  on("#salvaPrazo", async () => { const v = document.getElementById("prazo").value; if (!v) { await C.db.remove(caminho(g, "premios/prazo")); return C.toast("Sem prazo"); } await C.db.set(caminho(g, "premios/prazo"), new Date(v).getTime()); C.toast("Prazo salvo!"); });
  on("#fechar", () => C.db.set(caminho(g, "premios/fechado"), true));
  on("#reabrir", async () => { await C.db.set(caminho(g, "premios/fechado"), false); });
  on("#chamar", () => window.open(C.wa(`🏆 Melhores do ano do "${g.nome}"! Entre e indique quem merece cada prêmio${prazo ? ` até ${fmtPrazo(prazo)}` : ""} — na festa a gente vota ao vivo na TV! 🎄\n${location.origin}${location.pathname}#${g.codigo}`), "_blank"));
}
function desenharAbaJogos(me) {
  const g = me.g, j = me.jogos || {};
  const $h = document.getElementById("jgHost"), $j = document.getElementById("jgJogo");
  if (!$h || !$j) return;
  if (me.admin) desenharHost(me, $h);
  const $f = document.getElementById("jgFesta"); if ($f) desenharFesta(me, $f);
  const e = j.estado || { jogo: "lobby" };
  const chave = [e.jogo, e.rodada, e.cat, e.fase, me.eu].join("|");
  if (me.eu == null) {
    $j.innerHTML = `<section class="cartao"><h2>🎮 Jogos</h2><p class="sub">${g.modo === "app" ? "Abra o seu link pessoal para jogar." : "Escolha quem você é na aba Início para jogar."}</p></section>`;
    return;
  }
  const mudou = chave !== me.jgChave; me.jgChave = chave;
  ({ lobby: jLobby, revelacao: jRevelacao, desenho: jDesenho, quiz: jQuiz, premios: jPremios })[e.jogo || "lobby"](me, $j, j, e, mudou);
}

function desenharHost(me, $h) {
  const g = me.g, j = me.jogos || {}, e = j.estado || { jogo: "lobby" };
  const tv = `${location.origin}${location.pathname}#${g.codigo}/tv`;
  const chaveH = [e.jogo, e.rodada, e.fase, e.cat, JSON.stringify(cats(j)), (j.quiz?.extras || []).length].join("|");
  if (me.hostChave === chaveH && $h.innerHTML) return;
  me.hostChave = chaveH;
  let ctrl = "";
  if (e.jogo === "revelacao") {
    const js = jogadores(g);
    ctrl = `<button class="btn prim" id="hProx">➡️ Próximo a entregar</button>
      <div class="lista-add" style="margin-top:8px"><select id="hEsc"><option value="">…ou escolha quem entrega</option>${js.map(i => `<option value="${i}">${C.esc(g.participantes[i])}</option>`).join("")}</select><button class="btn verm" id="hEscOk" aria-label="Ir">✓</button></div>`;
  } else if (e.jogo === "desenho") {
    ctrl = `<button class="btn prim" id="hDes">🎨 Próxima rodada</button>`;
  } else if (e.jogo === "quiz") {
    const q = j.quiz?.rodadas?.[e.rodada];
    ctrl = `${q && !q.revelado ? `<button class="btn ouro" id="hRev">👀 Revelar resposta</button>` : ""}<button class="btn prim" id="hQuiz">❓ Próxima pergunta</button>`;
  } else if (e.jogo === "premios") {
    const cs = cats(j), pos = cs.findIndex(c => c.id === e.cat);
    ctrl = `${e.fase === "votando" ? `<button class="btn ouro" id="hRes">🏆 Mostrar vencedor</button>` : ""}
      ${pos + 1 < cs.length ? `<button class="btn prim" id="hCat">➡️ Próxima categoria</button>` : ""}
      <div class="lista-add" style="margin-top:8px"><select id="hCatSel">${cs.map(c => `<option value="${C.esc(c.id)}" ${c.id === e.cat ? "selected" : ""}>${C.esc(c.t)}</option>`).join("")}</select><button class="btn verm" id="hCatOk">✓</button></div>`;
  }
  $h.innerHTML = `<section class="cartao host">
    <div class="faixa"><h2>🎙️ Apresentador</h2><span class="tag">${e.jogo === "lobby" ? "PAUSA" : C.esc(nomeJogo(e.jogo))}</span></div>
    <p class="sub">Abra o <b>Modo TV</b> no notebook ou navegador da TV e controle por aqui.</p>
    <div class="linha2"><a class="btn fant" href="${tv}" target="_blank" style="margin-top:0">📺 Abrir Modo TV</a><button class="btn fant" id="hCopTv" style="margin-top:0">Copiar link da TV</button></div>
    <div class="jogos-grade">
      <button data-j="revelacao" class="${e.jogo === "revelacao" ? "on" : ""}">🎁<span>Revelação</span></button>
      <button data-j="desenho" class="${e.jogo === "desenho" ? "on" : ""}">🎨<span>Imagem & Ação</span></button>
      <button data-j="premios" class="${e.jogo === "premios" ? "on" : ""}">🏆<span>Melhores do ano</span></button>
      <button data-j="quiz" class="${e.jogo === "quiz" ? "on" : ""}">❓<span>Quiz</span></button>
    </div>
    ${ctrl}
    ${e.jogo !== "lobby" ? `<button class="btn fant" id="hLobby">⏸️ Pausar (tela de placar)</button>` : ""}
    <details class="extra"><summary>Personalizar</summary>
      <p class="dica">As categorias do "Melhores do ano" e o prazo das indicações ficam em <b>🎉 Preparar a festa</b>, logo abaixo.</p>
      <label>Pergunta sobre a família no quiz</label>
      <input type="text" id="qP" maxlength="160" placeholder="Quem chegou mais atrasado no Natal passado?">
      <div class="linha2" style="margin-top:6px"><input type="text" id="qO0" maxlength="60" placeholder="✅ Resposta certa"><input type="text" id="qO1" maxlength="60" placeholder="Errada 1"></div>
      <div class="linha2" style="margin-top:6px"><input type="text" id="qO2" maxlength="60" placeholder="Errada 2"><input type="text" id="qO3" maxlength="60" placeholder="Errada 3"></div>
      <button class="btn fant" id="qAdd">Adicionar pergunta (${(j.quiz?.extras || []).length} da família)</button>
      <button class="btn fant" id="hZerar" style="color:var(--erro)">Zerar todos os jogos e o placar</button>
    </details></section>`;
  const on = (id, fn) => { const el = document.getElementById(id); if (el) el.onclick = async () => { try { await fn(); } catch (err) { C.toast(C.erroAmigavel(err)); } }; };
  on("hCopTv", () => C.copiar(tv, "Link da TV copiado"));
  $h.querySelectorAll("[data-j]").forEach(b => b.onclick = async () => {
    try {
      const k = b.dataset.j, jj = me.jogos || {};
      if (k === "revelacao") await host.revelacaoProxima(g, jj);
      if (k === "desenho") await host.desenhoNovo(g, jj);
      if (k === "quiz") await host.quizProxima(g, jj);
      if (k === "premios") await host.premio(g, jj, cats(jj)[0].id);
    } catch (err) { C.toast(C.erroAmigavel(err)); }
  });
  on("hProx", () => host.revelacaoProxima(g, me.jogos));
  on("hEscOk", () => { const v = document.getElementById("hEsc").value; if (v === "") return C.toast("Escolha a pessoa"); return host.revelacaoProxima(g, me.jogos, +v); });
  on("hDes", () => host.desenhoNovo(g, me.jogos));
  on("hQuiz", () => host.quizProxima(g, me.jogos));
  on("hRev", () => host.quizRevelar(g, me.jogos));
  on("hRes", () => host.premioResultado(g, me.jogos));
  on("hCat", () => { const cs = cats(me.jogos), i = cs.findIndex(c => c.id === me.jogos.estado.cat); return host.premio(g, me.jogos, cs[Math.min(i + 1, cs.length - 1)].id); });
  on("hCatOk", () => host.premio(g, me.jogos, document.getElementById("hCatSel").value));
  on("hLobby", () => host.lobby(g));
  on("qAdd", async () => {
    const p = document.getElementById("qP").value.trim(), o = [0, 1, 2, 3].map(i => document.getElementById("qO" + i).value.trim()).filter(Boolean);
    if (!p || o.length < 2) return C.toast("Escreva a pergunta e pelo menos 2 respostas");
    const ex = [...(me.jogos.quiz?.extras || []), { p, o, c: 0 }];
    await C.db.set(caminho(g, "quiz/extras"), ex); C.toast("Pergunta adicionada! 🎉");
  });
  on("hZerar", async () => { if (confirm("Zerar todos os jogos e o placar?")) await host.zerar(g); });
}
const nomeJogo = k => ({ revelacao: "REVELAÇÃO", desenho: "IMAGEM & AÇÃO", quiz: "QUIZ", premios: "MELHORES DO ANO" }[k] || "");

function jLobby(me, $j, j) {
  $j.innerHTML = `<section class="cartao" style="text-align:center"><h2>🎮 Jogos de Natal</h2>
    <p class="sub">Quando o apresentador começar um jogo, ele aparece aqui — e na TV. Fique de olho! 📺</p>
    <h3 style="margin-top:6px">Placar</h3>${htmlPlacar(j, me.g, 10)}</section>`;
}

/* ---------- Revelação ---------- */
function jRevelacao(me, $j, j, e, mudou) {
  const g = me.g;
  if (e.fase === "fim" || !e.rodada) { $j.innerHTML = `<section class="cartao" style="text-align:center"><h2>🎁 Todos entregaram!</h2><p class="sub">Que noite! Confira o placar dos palpites.</p>${htmlPlacar(j, g, 10)}</section>`; return; }
  const r = j.revelacao?.[e.rodada]; if (!r) return;
  const doador = idx(r.doador), souDoador = doador === me.eu;
  const meuPalpite = r.palpites?.["p" + me.eu];
  const nPalp = Object.keys(r.palpites || {}).length;
  if (r.alvo != null) {
    const acertei = meuPalpite === r.alvo;
    $j.innerHTML = `<section class="cartao" style="text-align:center"><span class="tag">RODADA ${r.n}</span>
      <h2 style="margin-top:10px">${C.esc(g.participantes[doador])} tirou…</h2>
      <div class="grande">${C.esc(g.participantes[r.alvo])}</div>
      ${souDoador ? `<p class="sub">Entregue o presente! 🎁</p>` : meuPalpite == null ? `<p class="sub">Você não palpitou nessa.</p>` : acertei ? `<div class="aviso ok">🎉 Você acertou! +1 ponto</div>` : `<div class="aviso">Não foi dessa vez — você chutou ${C.esc(g.participantes[meuPalpite])}.</div>`}
      ${r.alvo === me.eu ? `<div class="aviso ok">🎁 É você! Vá buscar seu presente!</div>` : ""}</section>`;
    if (mudou || !me.jgRevFesta) { me.jgRevFesta = e.rodada; }
    return;
  }
  if (souDoador) {
    const meu = alvoDoJogador(me);
    $j.innerHTML = `<section class="cartao" style="text-align:center"><span class="tag">RODADA ${r.n}</span>
      <h2 style="margin-top:10px">É a sua vez! 🎤</h2>
      <p class="sub">Dê pistas sobre quem você tirou — sem falar o nome! Todo mundo está chutando no celular.</p>
      <p class="status-txt"><b>${nPalp}</b> palpite${nPalp === 1 ? "" : "s"} até agora</p>
      ${meu == null ? `<label for="jgAlvo">Quem você tirou?</label><select id="jgAlvo"><option value="">Selecione</option>${g.participantes.map((p, i) => i === me.eu ? "" : `<option value="${i}">${C.esc(p)}</option>`).join("")}</select>` : ""}
      <button class="btn verm" id="jgRevelar">🎁 Revelar na TV!</button></section>`;
    document.getElementById("jgRevelar").onclick = async () => {
      let a = meu; if (a == null) { const v = document.getElementById("jgAlvo").value; if (v === "") return C.toast("Selecione quem você tirou"); a = +v; }
      if (!confirm(`Revelar que você tirou ${g.participantes[a]}?`)) return;
      try { await C.db.set(caminho(g, `revelacao/${e.rodada}/alvo`), a); C.tocarSinos(); } catch (err) { C.toast("Não deu: " + C.erroAmigavel(err)); }
    };
    return;
  }
  if (meuPalpite != null) {
    $j.innerHTML = `<section class="cartao" style="text-align:center"><span class="tag">RODADA ${r.n}</span><h2 style="margin-top:10px">Palpite enviado ✅</h2>
      <p class="sub">Você acha que <b>${C.esc(g.participantes[doador])}</b> tirou <b>${C.esc(g.participantes[meuPalpite])}</b>. Olhe a TV!</p>
      <p class="status-txt">${nPalp} palpite${nPalp === 1 ? "" : "s"} até agora</p></section>`;
    return;
  }
  if (!mudou && document.getElementById("jgPalp")) return;
  $j.innerHTML = `<section class="cartao"><span class="tag">RODADA ${r.n}</span>
    <h2 style="margin-top:10px">Quem ${C.esc(g.participantes[doador])} tirou?</h2>
    <p class="sub">Ouça as pistas e dê seu palpite. Acertou = +1 ponto.</p>
    <div class="nomes" id="jgPalp">${g.participantes.map((p, i) => i === doador ? "" : `<button data-pal="${i}">${C.esc(p)}${i === me.eu ? " (eu)" : ""}</button>`).join("")}</div></section>`;
  $j.querySelectorAll("[data-pal]").forEach(b => b.onclick = async () => {
    try { await C.db.set(caminho(g, `revelacao/${e.rodada}/palpites/p${me.eu}`), +b.dataset.pal); } catch (err) { C.toast("Palpites encerrados"); }
  });
}
function alvoDoJogador(me) {
  const g = me.g;
  if (g.modo === "app") return me.alvo ?? null;
  return g.tiradas[me.eu] ?? null;
}

/* ---------- Imagem & Ação ---------- */
const CORES = ["#1d1d1d", "#c0392b", "#1e8449", "#2471a3", "#f1c40f", "#8e5a2b", "#ffffff"];
function jDesenho(me, $j, j, e, mudou) {
  const g = me.g, r = j.desenho?.[e.rodada]; if (!r) return;
  const des = idx(r.desenhista), souEu = des === me.eu;
  const acerto = acertoDesenho(r), acabou = !!acerto || restante(r) === 0;
  const chave = `${e.rodada}|${souEu}|${acabou}`;
  if (me.jgDesChave === chave && !mudou) { // só atualiza partes
    const meus = document.getElementById("jgMeus");
    if (meus) meus.innerHTML = htmlMeusChutes(r, me.eu);
    return;
  }
  me.jgDesChave = chave;
  clearInterval(me.jgTimer);
  if (acabou) {
    $j.innerHTML = `<section class="cartao" style="text-align:center"><h2>${acerto ? `🎉 ${C.esc(g.participantes[acerto.p])} acertou!` : "⏰ Tempo esgotado!"}</h2>
      <p class="sub">A palavra era</p><div class="grande">${C.esc(r.palavra)}</div>
      ${acerto ? `<p class="dica">+2 para quem acertou · +1 para ${C.esc(g.participantes[des])}, que desenhou</p>` : ""}
      <p class="sub" style="margin-top:12px">Esperando a próxima rodada…</p></section>`;
    return;
  }
  if (souEu) {
    $j.innerHTML = `<section class="cartao quadro-cel"><div class="faixa"><h2>Você desenha! ✏️</h2><span class="tag" id="jgT">${restante(r)}s</span></div>
      <p class="sub" style="margin-bottom:8px">Desenhe <b class="palavra">${C.esc(r.palavra)}</b> — sem letras nem números!</p>
      <canvas id="jgCv" width="1000" height="1000"></canvas>
      <div class="cores">${CORES.map((c, i) => `<button data-cor="${c}" style="background:${c}" class="${i === 0 ? "on" : ""}" aria-label="cor"></button>`).join("")}
        <button data-larg="8" class="larg on">fino</button><button data-larg="26" class="larg">grosso</button></div>
      <button class="btn fant" id="jgLimpar">🧽 Limpar tudo</button></section>`;
    ligarQuadro(me, e.rodada);
  } else {
    $j.innerHTML = `<section class="cartao"><div class="faixa"><h2>🎨 ${C.esc(g.participantes[des])} está desenhando</h2><span class="tag" id="jgT">${restante(r)}s</span></div>
      <p class="sub">Olhe a TV e chute! Pode chutar quantas vezes quiser. Acertar = +2 pontos.</p>
      <div class="lista-add"><input id="jgChute" type="text" maxlength="60" placeholder="Seu chute" autocomplete="off" enterkeyhint="send"><button class="btn prim" id="jgEnv" aria-label="Enviar">➤</button></div>
      <div id="jgMeus">${htmlMeusChutes(r, me.eu)}</div></section>`;
    const enviar = async () => {
      const t = document.getElementById("jgChute").value.trim(); if (!t) return;
      document.getElementById("jgChute").value = "";
      try { await C.db.set(caminho(g, `desenho/${e.rodada}/chutes/${C.db.chave()}`), { p: "p" + me.eu, t: t.slice(0, 60), em: Date.now() }); }
      catch (err) { C.toast(C.erroAmigavel(err)); }
      document.getElementById("jgChute")?.focus();
    };
    document.getElementById("jgEnv").onclick = enviar;
    document.getElementById("jgChute").onkeydown = ev => { if (ev.key === "Enter") { ev.preventDefault(); enviar(); } };
  }
  me.jgTimer = setInterval(() => {
    const t = document.getElementById("jgT"); if (!t) return clearInterval(me.jgTimer);
    const s = restante(r); t.textContent = s + "s";
    if (s === 0) { clearInterval(me.jgTimer); me.jgDesChave = null; desenharAbaJogos(me); }
  }, 500);
}
function htmlMeusChutes(r, eu) {
  const meus = ordenadas(r.chutes).map(([, c]) => c).filter(c => idx(c.p) === eu).slice(-5).reverse();
  return meus.length ? `<div class="chips">${meus.map(c => `<span class="chip">${C.esc(c.t)}</span>`).join("")}</div>` : "";
}
function ligarQuadro(me, rodada) {
  const g = me.g, cv = document.getElementById("jgCv"), ctx = cv.getContext("2d");
  let cor = CORES[0], larg = 8, atual = null, ultimoEnvio = 0, pend = null;
  ctx.fillStyle = "#fff"; ctx.fillRect(0, 0, 1000, 1000);
  const j = me.jogos?.desenho?.[rodada]; if (j) pintarQuadro(cv, j);
  const pos = ev => { const b = cv.getBoundingClientRect(); return [Math.round((ev.clientX - b.left) / b.width * 1000), Math.round((ev.clientY - b.top) / b.height * 1000)].map(v => Math.max(0, Math.min(1000, v))); };
  const str = () => `${cor}|${larg}|${atual.map(p => p.join(",")).join(" ")}`;
  const enviarAtual = (forcar) => {
    const agora = Date.now();
    if (!forcar && agora - ultimoEnvio < 120) { clearTimeout(pend); pend = setTimeout(() => enviarAtual(true), 130); return; }
    ultimoEnvio = agora; if (atual) C.db.set(caminho(g, `desenho/${rodada}/atual`), str()).catch(() => {});
  };
  cv.onpointerdown = ev => { ev.preventDefault(); cv.setPointerCapture(ev.pointerId); atual = [pos(ev)]; };
  cv.onpointermove = ev => {
    if (!atual) return; const p = pos(ev), u = atual[atual.length - 1];
    if (Math.abs(p[0] - u[0]) + Math.abs(p[1] - u[1]) < 4) return;
    atual.push(p); desenharTraco(ctx, `${cor}|${larg}|${u.join(",")} ${p.join(",")}`, 1000);
    if (atual.length > 300) { const s = str(); C.db.set(caminho(g, `desenho/${rodada}/tracos/${C.db.chave()}`), s).catch(() => {}); atual = [p]; }
    enviarAtual();
  };
  const fim = () => {
    if (!atual) return; clearTimeout(pend);
    if (atual.length === 1) desenharTraco(ctx, str(), 1000);
    const s = str(); atual = null;
    C.db.update(caminho(g, `desenho/${rodada}`), { [`tracos/${C.db.chave()}`]: s, atual: null }).catch(() => {});
  };
  cv.onpointerup = fim; cv.onpointercancel = fim;
  document.querySelectorAll("[data-cor]").forEach(b => b.onclick = () => { cor = b.dataset.cor; document.querySelectorAll("[data-cor]").forEach(x => x.classList.toggle("on", x === b)); });
  document.querySelectorAll("[data-larg]").forEach(b => b.onclick = () => { larg = +b.dataset.larg; document.querySelectorAll("[data-larg]").forEach(x => x.classList.toggle("on", x === b)); });
  document.getElementById("jgLimpar").onclick = async () => {
    try { await C.db.update(caminho(g, `desenho/${rodada}`), { tracos: null, atual: null }); ctx.fillStyle = "#fff"; ctx.fillRect(0, 0, 1000, 1000); } catch {}
  };
}

/* ---------- Quiz ---------- */
function jQuiz(me, $j, j, e, mudou) {
  const g = me.g;
  if (e.fase === "fim" || !e.rodada) { $j.innerHTML = `<section class="cartao" style="text-align:center"><h2>❓ Fim do quiz!</h2>${htmlPlacar(j, g, 10)}</section>`; return; }
  const q = j.quiz?.rodadas?.[e.rodada]; if (!q) return;
  const minha = q.respostas?.["p" + me.eu];
  const letras = ["A", "B", "C", "D"];
  if (!mudou && !q.revelado && minha == null && document.getElementById("jgOpc")) return;
  clearInterval(me.jgTimer);
  $j.innerHTML = `<section class="cartao"><div class="faixa"><span class="tag">QUIZ</span>${q.revelado ? "" : `<span class="tag" id="jgT">${restante(q)}s</span>`}</div>
    <h2 style="margin:10px 0 12px">${C.esc(q.p)}</h2>
    <div class="opcoes" id="jgOpc">${q.o.map((o, i) => `<button data-r="${i}" class="op${i} ${minha && minha.r === i ? "marcada" : ""} ${q.revelado ? (i === q.c ? "certa" : "errada") : ""}" ${minha != null || q.revelado ? "disabled" : ""}><b>${letras[i]}</b>${C.esc(o)}</button>`).join("")}</div>
    ${q.revelado ? (minha == null ? `<p class="sub" style="margin-top:12px">Você não respondeu.</p>` : minha.r === q.c ? `<div class="aviso ok">🎉 Acertou!</div>` : `<div class="aviso">Errou! Era a ${letras[q.c]}.</div>`) : minha != null ? `<p class="sub" style="margin-top:12px">Resposta enviada! Aguarde o apresentador revelar. 🤞</p>` : ""}
    </section>`;
  $j.querySelectorAll("[data-r]").forEach(b => b.onclick = async () => {
    if (restante(q) === 0) return C.toast("Tempo esgotado!");
    try { await C.db.set(caminho(g, `quiz/rodadas/${e.rodada}/respostas/p${me.eu}`), { r: +b.dataset.r, em: Date.now() }); } catch (err) { C.toast("Respostas encerradas"); }
  });
  if (!q.revelado) me.jgTimer = setInterval(() => { const t = document.getElementById("jgT"); if (!t) return clearInterval(me.jgTimer); t.textContent = restante(q) + "s"; }, 500);
}

/* ---------- Melhores do ano ---------- */
function jPremios(me, $j, j, e) {
  const g = me.g, cs = cats(j), cat = cs.find(c => c.id === e.cat) || cs[0];
  const op = opcoes(j, g, cat.id);
  const votos = j.premios?.votos?.[cat.id] || {};
  const meu = votos["p" + me.eu];
  if (e.fase === "resultado") {
    const cont = contarVotos(votos); const top = cont[0];
    $j.innerHTML = `<section class="cartao" style="text-align:center"><span class="tag">MELHORES DO ANO</span><h2 style="margin-top:10px">${C.esc(cat.t)}</h2>
      ${top ? `<div class="grande">🏆 ${C.esc(rotulo(op, top[0]) || "?")}</div>${historia(op, top[0]) ? `<p class="sub">“${C.esc(historia(op, top[0]))}”</p>` : ""}<p class="sub">${top[1]} voto${top[1] === 1 ? "" : "s"}</p>` : `<p class="sub">Ninguém votou 😅</p>`}</section>`;
    return;
  }
  $j.innerHTML = `<section class="cartao"><span class="tag">MELHORES DO ANO · VOTE AGORA</span><h2 style="margin:10px 0 4px">${C.esc(cat.t)}</h2>
    <p class="sub">${op.indicacoes ? "Estas foram as indicações do grupo." : "Ninguém indicou nada nesta categoria, então vale qualquer participante."} Dá pra mudar o voto até o apresentador mostrar o vencedor.</p>
    <div class="nomes ${op.lista.some(o => o.h) ? "uma" : ""}">${op.lista.map(o => `<button data-voto="${C.esc(o.k)}" class="${meu === o.k ? "on" : ""}">${C.esc(o.t)}${o.h ? `<small>${C.esc(o.h)}</small>` : ""}</button>`).join("")}</div></section>`;
  $j.querySelectorAll("[data-voto]").forEach(b => b.onclick = async () => {
    try { await C.db.set(caminho(g, `premios/votos/${cat.id}/p${me.eu}`), b.dataset.voto); } catch (err) { C.toast(C.erroAmigavel(err)); }
  });
}
function contarVotos(v) { const c = {}; Object.values(v || {}).forEach(k => c[k] = (c[k] || 0) + 1); return Object.entries(c).sort((a, b) => b[1] - a[1]); }

/* =========================== Modo TV =========================== */
export async function telaTV(codigo, $app) {
  document.body.classList.add("modo-tv");
  $app.innerHTML = `<div class="carregando">Abrindo a TV…</div>`;
  let gRaw; try { gRaw = await C.db.get(`grupos/${codigo}`); } catch { gRaw = null; }
  if (!gRaw) { $app.innerHTML = `<div class="carregando">Grupo ${C.esc(codigo)} não encontrado.</div>`; return; }
  const tv = { codigo, g: C.lerGrupo(codigo, gRaw), j: {}, chave: null, somOk: false };
  const link = `${location.origin}${location.pathname}#${codigo}`;
  let qr = "";
  try { const { default: qrcode } = await import("./vendor/qr.js"); const q = qrcode(0, "M"); q.addData(link); q.make(); qr = q.createSvgTag({ cellSize: 4, margin: 2, scalable: true }); } catch {}
  $app.innerHTML = `
    <div class="tv">
      <div class="tv-palco" id="tvPalco"></div>
      <aside class="tv-lado">
        <div class="tv-grupo"><small>AMIGO SECRETO</small><b>${C.esc(tv.g.nome)}</b></div>
        <div class="tv-placar"><h3>🏆 Placar</h3><div id="tvPlacar"></div></div>
        <div class="tv-entrar">${qr ? `<div class="qr">${qr}</div>` : ""}<div><small>Entre pelo celular</small><b>${C.esc(codigo)}</b><span>${C.esc(location.host)}</span></div></div>
      </aside>
      <button class="tv-som" id="tvSom">🔊 Clique para ativar o som e tela cheia</button>
    </div>`;
  document.getElementById("tvSom").onclick = () => { tv.somOk = true; C.tocarSinos(); document.documentElement.requestFullscreen?.().catch(() => {}); document.getElementById("tvSom").remove(); };
  C.db.ouvir(`grupos/${codigo}`, v => { if (v) { tv.g = C.lerGrupo(codigo, v); desenharTV(tv); } }, () => {});
  C.db.ouvir(`jogos/${codigo}`, v => { tv.j = v || {}; desenharTV(tv); }, () => {});
  setInterval(() => { const t = document.getElementById("tvT"); if (t && tv.timerDe) { const s = restante(tv.timerDe); t.textContent = s; t.classList.toggle("acabando", s <= 10); if (s === 0 && !tv.zerou) { tv.zerou = true; tv.chave = null; desenharTV(tv); } } }, 300);
}

function desenharTV(tv) {
  const g = tv.g, j = tv.j || {}, e = j.estado || { jogo: "lobby" };
  const $p = document.getElementById("tvPalco"), $pl = document.getElementById("tvPlacar");
  if (!$p) return;
  $pl.innerHTML = htmlPlacar(j, g, 8, "tvp");
  const fn = { lobby: tvLobby, revelacao: tvRevelacao, desenho: tvDesenho, quiz: tvQuiz, premios: tvPremios }[e.jogo || "lobby"];
  fn(tv, $p, j, e, g);
}
function festejar(tv, id) { if (tv.festejado === id) return; tv.festejado = id; C.confete(); setTimeout(C.confete, 500); if (tv.somOk) C.tocarSinos(); }

function tvLobby(tv, $p, j, e, g) {
  const js = jogadores(g);
  const ch = "lobby|" + js.join(",");
  if (tv.chave === ch) return; tv.chave = ch;
  $p.innerHTML = `<div class="tv-centro"><div class="tv-emoji">🎄</div><h1>Jogos de Natal</h1>
    <p class="tv-sub">Entre pelo celular com o código <b>${C.esc(g.codigo)}</b> e escolha seu nome</p>
    <div class="tv-nomes">${g.participantes.map((p, i) => `<span class="${js.includes(i) ? "on" : ""}">${js.includes(i) ? "✅" : "⏳"} ${C.esc(p)}</span>`).join("")}</div></div>`;
}

function tvRevelacao(tv, $p, j, e, g) {
  if (e.fase === "fim" || !e.rodada) {
    const ch = "rev-fim"; if (tv.chave === ch) return; tv.chave = ch;
    $p.innerHTML = `<div class="tv-centro"><div class="tv-emoji">🎁</div><h1>Todos entregaram!</h1><p class="tv-sub">Feliz Natal! Confira o placar dos palpites ➜</p></div>`;
    festejar(tv, "rev-fim"); return;
  }
  const r = j.revelacao?.[e.rodada]; if (!r) return;
  const doador = idx(r.doador), n = Object.keys(r.palpites || {}).length;
  const total = Math.max(0, jogadores(g).filter(i => i !== doador).length);
  if (r.alvo == null) {
    const ch = `rev|${e.rodada}|espera`;
    if (tv.chave !== ch) {
      tv.chave = ch;
      $p.innerHTML = `<div class="tv-centro"><span class="tv-tag">RODADA ${r.n} · REVELAÇÃO</span>
        <h2 class="tv-chamada">É a vez de</h2><div class="tv-nome">${C.esc(g.participantes[doador])}</div>
        <p class="tv-sub">🎤 Dê pistas sobre quem você tirou! Todo mundo: chutem no celular.</p>
        <div class="tv-contador"><b id="tvN">${n}</b> de ${total} palpites</div></div>`;
    } else { const el = document.getElementById("tvN"); if (el) el.textContent = n; }
    return;
  }
  const ch = `rev|${e.rodada}|alvo`;
  if (tv.chave === ch) return; tv.chave = ch;
  const acertaram = Object.entries(r.palpites || {}).filter(([, v]) => v === r.alvo).map(([p]) => g.participantes[idx(p)]);
  $p.innerHTML = `<div class="tv-centro"><span class="tv-tag">RODADA ${r.n}</span>
    <h2 class="tv-chamada">${C.esc(g.participantes[doador])} tirou…</h2>
    <div class="tv-nome ouro revela">${C.esc(g.participantes[r.alvo])}</div>
    <p class="tv-sub">${acertaram.length ? `🎯 Acertaram: <b>${acertaram.map(C.esc).join(", ")}</b>` : "😅 Ninguém acertou!"}</p></div>`;
  festejar(tv, ch);
}

function tvDesenho(tv, $p, j, e, g) {
  const r = j.desenho?.[e.rodada]; if (!r) return;
  const des = idx(r.desenhista), acerto = acertoDesenho(r), acabou = !!acerto || restante(r) === 0;
  const ch = `des|${e.rodada}|${acabou}`;
  tv.timerDe = acabou ? null : r;
  if (tv.chave !== ch) {
    tv.chave = ch; tv.zerou = false;
    $p.innerHTML = `<div class="tv-desenho">
      <div class="tv-quadro"><canvas id="tvCv" width="1000" height="1000"></canvas>
        ${acabou ? `<div class="tv-sobre"><div>${acerto ? `🎉 <b>${C.esc(g.participantes[acerto.p])}</b> acertou!` : "⏰ Tempo esgotado!"}</div><div class="tv-palavra">${C.esc(r.palavra)}</div></div>` : ""}</div>
      <div class="tv-des-info"><span class="tv-tag">IMAGEM & AÇÃO</span>
        <h2>✏️ ${C.esc(g.participantes[des])}<br><small>está desenhando</small></h2>
        ${acabou ? "" : `<div class="tv-timer" id="tvT">${restante(r)}</div>`}
        <h3>Chutes</h3><ul class="tv-chutes" id="tvChutes"></ul></div></div>`;
    if (acabou) festejar(tv, ch);
  }
  const cv = document.getElementById("tvCv"); if (cv) pintarQuadro(cv, r);
  const ul = document.getElementById("tvChutes");
  if (ul) {
    const alvo = C.norm(r.palavra);
    ul.innerHTML = ordenadas(r.chutes).map(([, c]) => c).slice(-9).reverse()
      .map(c => `<li class="${C.norm(c.t) === alvo ? "certo" : ""}"><b>${C.esc(g.participantes[idx(c.p)] || "?")}:</b> ${C.norm(c.t) === alvo && !acabou ? "✅ ACERTOU!" : C.esc(c.t)}</li>`).join("");
  }
}

function tvQuiz(tv, $p, j, e, g) {
  if (e.fase === "fim" || !e.rodada) { const ch = "quiz-fim"; if (tv.chave === ch) return; tv.chave = ch; $p.innerHTML = `<div class="tv-centro"><div class="tv-emoji">❓</div><h1>Fim do quiz!</h1><p class="tv-sub">Confira o placar ➜</p></div>`; festejar(tv, ch); return; }
  const q = j.quiz?.rodadas?.[e.rodada]; if (!q) return;
  const n = Object.keys(q.respostas || {}).length;
  const ch = `quiz|${e.rodada}|${!!q.revelado}`;
  tv.timerDe = q.revelado ? null : q;
  const letras = ["A", "B", "C", "D"];
  if (tv.chave !== ch) {
    tv.chave = ch;
    const certos = q.revelado ? Object.entries(q.respostas || {}).filter(([, v]) => v.r === q.c).sort((a, b) => a[1].em - b[1].em).map(([p]) => g.participantes[idx(p)]) : [];
    const contagem = q.o.map((_, i) => Object.values(q.respostas || {}).filter(v => v.r === i).length);
    $p.innerHTML = `<div class="tv-quiz"><div class="faixa"><span class="tv-tag">QUIZ DE NATAL</span>${q.revelado ? "" : `<div class="tv-timer" id="tvT">${restante(q)}</div>`}</div>
      <h1 class="tv-pergunta">${C.esc(q.p)}</h1>
      <div class="tv-opcoes">${q.o.map((o, i) => `<div class="tv-op op${i} ${q.revelado ? (i === q.c ? "certa" : "errada") : ""}"><b>${letras[i]}</b><span>${C.esc(o)}</span>${q.revelado ? `<em>${contagem[i]}</em>` : ""}</div>`).join("")}</div>
      <p class="tv-sub">${q.revelado ? (certos.length ? `🎉 Acertaram: <b>${certos.map(C.esc).join(", ")}</b>${certos[0] ? ` · ⚡ mais rápido: ${C.esc(certos[0])}` : ""}` : "😱 Ninguém acertou!") : `<b id="tvN">${n}</b> responderam`}</p></div>`;
    if (q.revelado) festejar(tv, ch);
    tv.zerou = false;
  } else { const el = document.getElementById("tvN"); if (el) el.textContent = n; }
}

function tvPremios(tv, $p, j, e, g) {
  const cs = cats(j), pos = Math.max(0, cs.findIndex(c => c.id === e.cat)), cat = cs[pos];
  const op = opcoes(j, g, cat.id), votos = j.premios?.votos?.[cat.id] || {}, cont = contarVotos(votos);
  const nome = k => C.esc(rotulo(op, k) || "?");
  const hist = k => historia(op, k) ? `<small class="hist">“${C.esc(historia(op, k))}”</small>` : "";
  const total = Object.keys(votos).length;
  if (e.fase === "resultado") {
    const ch = `pre|${cat.id}|res`; if (tv.chave === ch) return; tv.chave = ch;
    const [a, b, c] = cont;
    $p.innerHTML = `<div class="tv-centro"><span class="tv-tag">MELHORES DO ANO</span><h2 class="tv-chamada">${C.esc(cat.t)}</h2>
      ${a ? `<div class="tv-podio">
        ${b ? `<div class="pd p2"><b>${nome(b[0])}</b><div>🥈<small>${b[1]}</small></div></div>` : `<div class="pd p2 vazio"></div>`}
        <div class="pd p1"><b>${nome(a[0])}${hist(a[0])}</b><div>🏆<small>${a[1]} voto${a[1] === 1 ? "" : "s"}</small></div></div>
        ${c ? `<div class="pd p3"><b>${nome(c[0])}</b><div>🥉<small>${c[1]}</small></div></div>` : `<div class="pd p3 vazio"></div>`}
      </div>` : `<p class="tv-sub">Ninguém votou 😅</p>`}</div>`;
    festejar(tv, ch); return;
  }
  const ch = `pre|${cat.id}|vot|${op.lista.length}`;
  const max = Math.max(1, ...cont.map(x => x[1]));
  const barras = cont.slice(0, 8).map(([k, n]) => `<div class="tv-barra"><span>${nome(k)}${hist(k)}</span><i style="width:${(n / max) * 100}%"></i><b>${n}</b></div>`).join("");
  const indic = op.indicacoes ? `<div class="tv-indic">${op.lista.slice(0, 10).map(o => `<div><b>${C.esc(o.t)}</b>${o.h ? `<span>“${C.esc(o.h)}”</span>` : ""}</div>`).join("")}</div>` : "";
  if (tv.chave !== ch) {
    tv.chave = ch;
    $p.innerHTML = `<div class="tv-centro"><span class="tv-tag">MELHORES DO ANO · ${pos + 1}/${cs.length}</span><h1 class="tv-cat">${C.esc(cat.t)}</h1>
      ${indic}<p class="tv-sub">Vote pelo celular! <b id="tvN">${total}</b> votos</p><div class="tv-barras" id="tvBarras">${barras}</div></div>`;
  } else { document.getElementById("tvN").textContent = total; document.getElementById("tvBarras").innerHTML = barras; }
}
