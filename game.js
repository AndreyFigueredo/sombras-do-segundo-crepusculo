/* ============================================================================
   AS SOMBRAS DO SEGUNDO CREPÚSCULO — lógica do jogo (sistema d100)
   Modelo de jogabilidade: investigação sombria percentual.
   - Características em %; teste = d100 ≤ alvo (característica + treino +
     modificadores em passos de ±10). Graus de Sucesso/Falha a cada 10 pontos.
   - Pontos de Destino (rerolar, +1 grau, curar, queimar para não morrer).
   - Combate: meia ação / ação completa / reação, localização do golpe pelos
     dígitos invertidos, dano d10 reduzido por Resistência + armadura,
     Ferimentos e Dano Crítico progressivo por localização e tipo.
   - Corrupção da Sombra, Abalo, Sigilo da missão e quadro de pistas.
   Dados: data.js · Capa: assets.js · Narração: audio.js. Sem bibliotecas.
   ============================================================================ */
"use strict";
const D = window.DADOS;
const $ = (s) => document.querySelector(s);
const $$ = (s) => Array.from(document.querySelectorAll(s));
const NOME_CARAC = {};
D.caracteristicas.forEach((c) => { NOME_CARAC[c.id] = c.nome; });
const NOME_PERICIA = {};
D.pericias.forEach((p) => { NOME_PERICIA[p.id] = p.nome; });

/* ---------- dados (rolagem justa, sem viés) ---------- */
function rolarDado(lados) {
  const buf = new Uint32Array(1);
  const limite = Math.floor(4294967296 / lados) * lados;
  let v;
  do { crypto.getRandomValues(buf); v = buf[0]; } while (v >= limite);
  return (v % lados) + 1;
}
const rolarD100 = () => rolarDado(100);          // 1–100 (100 lê-se "00")
const bonus = (valor) => Math.floor((valor || 0) / 10);
const sinal = (n) => (n >= 0 ? "+" + n : "" + n);
const esperar = (ms) => new Promise((r) => setTimeout(r, ms));
const limitar = (v, min, max) => Math.max(min, Math.min(max, v));

/* graus: 1 + 1 por cada 10 pontos de margem */
function grausDe(rolagem, alvo) {
  if (rolagem <= alvo) return { sucesso: true, graus: 1 + Math.floor((alvo - rolagem) / 10) };
  return { sucesso: false, graus: 1 + Math.floor((rolagem - alvo) / 10) };
}

/* ---------- estado + salvamento (v2: sistema d100) ---------- */
const CHAVE_SAVE = "sombras-segundo-crepusculo-v2";
const CHAVE_SAVE_ANTIGO = "sombras-segundo-crepusculo-v1";
let S = null;

function novoEstado(heroi) {
  return {
    versao: 2,
    heroi: heroi,
    cena: "chegada",
    sessaoAtual: 1,
    sessaoConcluida: false,
    etapa1Concluida: false,
    marcas: [],
    decisoes: [],
    pistas: [],                       // ids do quadro de pistas
    sigilo: 80,                       // Sigilo da missão 0–100
    faccoes: D.faccoes.map((f) => ({ id: f.id, nome: f.nome, poder: f.poder, atitude: f.atitude })),
    relogios: { eco: 0, aliancas: 0 },
    ganhosSessao: { xp: 0, ouro: 0, itens: [] },
    somLigado: true,
    atualizadoEm: Date.now()
  };
}
function salvar() {
  if (!S) return;
  S.atualizadoEm = Date.now();
  try { localStorage.setItem(CHAVE_SAVE, JSON.stringify(S)); } catch (e) { /* segue o jogo */ }
  atualizarBotaoContinuar();
}
function carregarSave() {
  try {
    const bruto = localStorage.getItem(CHAVE_SAVE);
    return bruto ? JSON.parse(bruto) : null;
  } catch (e) { return null; }
}
function temSaveAntigo() {
  try { return !!localStorage.getItem(CHAVE_SAVE_ANTIGO); } catch (e) { return false; }
}

/* ---------- narração (voz Modelo 1 — mestre grave; para nas escolhas) ---------- */
let audioAtual = null, audioCenaAtual = null, promessaAudios = null, tokenAudio = 0;
function carregarAudios() {
  if (window.AUDIOS) return Promise.resolve();
  if (!promessaAudios) {
    promessaAudios = new Promise((resolve) => {
      const script = document.createElement("script");
      script.src = "audio.js";
      script.onload = () => resolve();
      script.onerror = () => resolve();
      document.body.appendChild(script);
    });
  }
  return promessaAudios;
}
function pararAudio() { tokenAudio += 1; if (audioAtual) { audioAtual.pause(); audioAtual = null; } }
function tocarAudio(id, proximo) {
  pararAudio();
  audioCenaAtual = proximo || id || null;
  if (!id || !S || !S.somLigado) return;
  const meuToken = tokenAudio;
  carregarAudios().then(() => {
    if (tokenAudio !== meuToken || !S.somLigado) return;
    const fonte = (window.AUDIOS || {})[id];
    if (!fonte) return;
    audioAtual = new Audio(fonte);
    if (proximo) audioAtual.onended = () => tocarAudio(proximo);
    audioAtual.play().catch(() => { /* botão ↻ resolve */ });
  });
}
function atualizarBotoesSom() {
  const ligado = !S || S.somLigado;
  ["#btnSomInicio", "#btnSomCena"].forEach((sel) => {
    const b = $(sel);
    b.textContent = ligado ? "♪" : "✕";
    b.classList.toggle("desligado", !ligado);
  });
}
function alternarSom() {
  if (!S) S = carregarSave() || { somLigado: true };
  S.somLigado = !S.somLigado;
  if (!S.somLigado) pararAudio();
  else if (audioCenaAtual) tocarAudio(audioCenaAtual);
  atualizarBotoesSom();
  if (S.heroi) salvar();
}

/* ---------- navegação ---------- */
let telaAnterior = "telaInicio";
function mostrarTela(id) {
  $$(".tela").forEach((t) => t.classList.toggle("ativa", t.id === id));
  if (!["telaDiario", "telaCampanha", "telaFicha"].includes(id)) telaAnterior = id;
  window.scrollTo(0, 0);
}
function voltar() {
  pararAudio();
  mostrarTela(telaAnterior === "telaCombate" ? "telaInicio" : telaAnterior);
  atualizarBotaoContinuar();
}
$$("[data-voltar]").forEach((b) => b.addEventListener("click", voltar));

/* ---------- nomes auxiliares ---------- */
const nomeCarreira = (id) => (D.carreiras.find((c) => c.id === id) || {}).nome || id;
const nomePovo = (id) => (D.povos.find((p) => p.id === id) || {}).nome || id;
const nomeOrigem = (id) => (D.origens.find((o) => o.id === id) || {}).nome || id;
const carreiraDe = (heroi) => D.carreiras.find((c) => c.id === heroi.carreira);

/* ---------- cálculo de alvo de perícia ---------- */
function treinoPericia(heroi, periciaId) {
  const p = D.pericias.find((x) => x.id === periciaId);
  if (!p) return 0;
  if (heroi.pericias && periciaId in heroi.pericias) return heroi.pericias[periciaId];
  return p.avancada ? -20 : 0;   // destreinado em perícia avançada: −20
}
function bonusTalentoPericia(heroi, periciaId) {
  const t = heroi.talentos || [];
  let b = 0;
  if (t.includes("olhos") && ["investigacao", "intuicao"].includes(periciaId)) b += 10;
  if (t.includes("passoLeve") && periciaId === "furtividade") b += 10;
  if (t.includes("reflexos") && periciaId === "esquiva") b += 10;
  return b;
}
function alvoPericia(heroi, periciaId, modificador) {
  const p = D.pericias.find((x) => x.id === periciaId);
  const base = heroi.caracteristicas[p.caracteristica];
  const treino = treinoPericia(heroi, periciaId);
  const talento = bonusTalentoPericia(heroi, periciaId);
  const alvo = limitar(base + treino + talento + (modificador || 0), 5, 95);
  return { alvo, base, treino, talento, caracteristica: p.caracteristica };
}
function alvoCaracteristica(heroi, caracId, modificador) {
  return limitar(heroi.caracteristicas[caracId] + (modificador || 0), 5, 95);
}

/* ---------- tela inicial ---------- */
function atualizarBotaoContinuar() {
  const save = carregarSave();
  const btn = $("#btnContinuar");
  if (save && save.heroi) {
    btn.disabled = false;
    const onde = save.etapa1Concluida ? "Etapa 1 concluída" : "Sessão " + save.sessaoAtual + " · Etapa 1 em andamento";
    $("#continuarInfo").textContent =
      save.heroi.nome + " · " + nomeCarreira(save.heroi.carreira) + " · " + onde +
      " · Destino " + save.heroi.destino + "/" + save.heroi.destinoMax;
  } else if (temSaveAntigo()) {
    btn.disabled = true;
    $("#continuarInfo").textContent = "save antigo (sistema d20) incompatível — comece um novo jogo no sistema d100";
  } else {
    btn.disabled = true;
    $("#continuarInfo").textContent = "nenhum jogo salvo ainda";
  }
}
$("#btnContinuar").addEventListener("click", () => {
  const save = carregarSave();
  if (!save) return;
  S = save;
  atualizarBotoesSom();
  if (S.etapa1Concluida) mostrarFimEtapa(true);
  else if (S.sessaoConcluida) mostrarFimDeSessao(true);
  else irParaCena(S.cena || "chegada");
});
$("#btnNovo").addEventListener("click", () => {
  const save = carregarSave();
  if (save && save.heroi &&
      !confirm("Começar um novo jogo apaga o progresso de " + save.heroi.nome + ". Continuar?")) return;
  prepararCriacao();
  mostrarTela("telaCriacao");
});
$("#btnCampanha").addEventListener("click", () => { montarCampanha(); mostrarTela("telaCampanha"); });
$("#btnDiarioInicio").addEventListener("click", () => { montarDiario(); mostrarTela("telaDiario"); });
$("#btnFichaInicio").addEventListener("click", () => { montarFicha(); mostrarTela("telaFicha"); });
$("#btnSomInicio").addEventListener("click", alternarSom);
$("#btnSomCena").addEventListener("click", alternarSom);
$("#btnOuvir").addEventListener("click", () => { if (audioCenaAtual) tocarAudio(audioCenaAtual); });
$("#btnDiarioCena").addEventListener("click", () => { montarDiario(); mostrarTela("telaDiario"); });
$("#btnFichaCena").addEventListener("click", () => { montarFicha(); mostrarTela("telaFicha"); });
$("#btnMenuCena").addEventListener("click", () => { pararAudio(); salvar(); mostrarTela("telaInicio"); });
$("#btnFimMenu").addEventListener("click", () => { pararAudio(); mostrarTela("telaInicio"); atualizarBotaoContinuar(); });
$("#btnFimCampanha").addEventListener("click", () => { montarCampanha(); mostrarTela("telaCampanha"); });

/* ---------- campanha (4 arcos, 15 sessões) ---------- */
function montarCampanha() {
  const save = carregarSave();
  const concluida = save && (save.etapa1Concluida || save.sessaoConcluida);
  $("#listaArcos").innerHTML = D.arcos.map((arco) => `
    <div class="arco">
      <h3>${arco.nome} <small style="color:#9c8c64">· ${arco.niveis}</small></h3>
      <p class="obj">${arco.objetivo}</p>
      <div class="sessoes">
        ${arco.sessoes.map((s) => `
          <div class="sessao ${s.jogavel ? "jogavel" : ""}">
            <div class="num">Sessão ${s.n}</div>
            <div class="nome">${s.nome}</div>
            <div class="local">${s.local}</div>
            ${s.jogavel
              ? `<div class="estado ok">${concluida ? "✓ Etapa 1 concluída — pode rejogar" : "▶ Etapa 1 jogável agora"}</div>
                 <button data-jogar-sessao="${s.n}">${save && save.heroi && !concluida ? "Continuar" : "Jogar"}</button>`
              : `<div class="estado construcao">⚒ em construção</div>`}
          </div>`).join("")}
      </div>
    </div>`).join("");
  $$("[data-jogar-sessao]").forEach((b) => b.addEventListener("click", () => {
    const sv = carregarSave();
    if (sv && sv.heroi && !sv.etapa1Concluida && !sv.sessaoConcluida) { S = sv; atualizarBotoesSom(); irParaCena(S.cena); }
    else if (sv && sv.heroi && (sv.etapa1Concluida || sv.sessaoConcluida)) {
      if (confirm("Rejogar a Etapa 1 com " + sv.heroi.nome + "? O progresso da sessão recomeça (ficha e avanços ficam).")) {
        const heroi = sv.heroi;
        heroi.ferimentos = heroi.ferimentosMax;
        heroi.destino = heroi.destinoMax;
        S = novoEstado(heroi);
        salvar(); atualizarBotoesSom(); tocarAudio("intro", "chegada"); irParaCena("chegada", true);
      }
    } else { prepararCriacao(); mostrarTela("telaCriacao"); }
  }));
}


/* ---------- personagem 2D em camadas (SVG original) ---------- */
const OPCOES_VISUAL = {
  pele: ["#f2c9a0", "#e0ac7e", "#c68642", "#8d5524", "#5c3a21", "#cfd8b8"],
  cabeloCor: ["#1c1410", "#4a2c17", "#8a5a2b", "#d9b45c", "#a83c1e", "#b8b8b8", "#f2ead8"],
  olhos: ["#4a2c17", "#2e6b34", "#2b5ea8", "#7a828c", "#c9862b"],
  roupaCor: ["#33523a", "#2c4470", "#6b4a2a", "#7a2d22", "#4c4c55", "#4a3566"],
  capaCor: ["nenhuma", "#24382a", "#1d2c4a", "#5e1f18", "#14141c"]
};
const CABELOS = [
  { id: "curto", nome: "Curto" }, { id: "longo", nome: "Longo" },
  { id: "tranca", nome: "Trança" }, { id: "moicano", nome: "Moicano" },
  { id: "careca", nome: "Careca" }
];
const BARBAS = [
  { id: "nenhuma", nome: "Sem barba" }, { id: "curta", nome: "Curta" },
  { id: "longa", nome: "Longa" }
];
function aparenciaPadrao(povoId) {
  return {
    pele: OPCOES_VISUAL.pele[1],
    cabeloEstilo: povoId === "elfo" ? "longo" : "curto",
    cabeloCor: OPCOES_VISUAL.cabeloCor[1],
    barba: povoId === "anao" ? "longa" : "nenhuma",
    olhos: OPCOES_VISUAL.olhos[0],
    roupaCor: OPCOES_VISUAL.roupaCor[0],
    capaCor: OPCOES_VISUAL.capaCor[1]
  };
}
const APARENCIA_MAERETH = { pele: "#f2c9a0", cabeloEstilo: "longo", cabeloCor: "#d9b45c",
  barba: "nenhuma", olhos: "#2e6b34", roupaCor: "#2c4470", capaCor: "#1d2c4a" };
const APARENCIA_BARIN = { pele: "#e0ac7e", cabeloEstilo: "curto", cabeloCor: "#a83c1e",
  barba: "longa", olhos: "#4a2c17", roupaCor: "#6b4a2a", capaCor: "nenhuma" };

function retratoSVG(aparencia, povoId, carreiraId) {
  const a = Object.assign(aparenciaPadrao(povoId), aparencia || {});
  const escala = povoId === "hobbit" ? "translate(22,52) scale(.8)"
               : povoId === "anao" ? "translate(13,30) scale(.88)"
               : povoId === "elfo" ? "translate(-6,-8) scale(1.05)" : "";
  const largura = povoId === "anao" ? 8 : 0;
  const armadura = {
    guerreiro: `<path d="M72,118 L148,118 L156,196 L64,196 Z" fill="#8b93a3"/>
      <path d="M72,118 L148,118 L151,150 L69,150 Z" fill="#aab2c2"/>
      <circle cx="110" cy="140" r="11" fill="#c9a227"/>
      <path d="M64,196 L156,196 L152,214 L68,214 Z" fill="#6e7686"/>`,
    patrulheiro: `<path d="M72,118 L148,118 L156,196 L64,196 Z" fill="#5a4630"/>
      <path d="M74,122 L146,192 M146,122 L74,192" stroke="#3d2d1c" stroke-width="9"/>`,
    sabio: `<path d="M72,118 L148,118 L160,232 L60,232 Z" fill="${a.roupaCor}"/>
      <path d="M104,118 L110,232 L116,118" stroke="#c9a227" stroke-width="5" fill="none"/>
      <circle cx="110" cy="142" r="9" fill="#bfe8ff"/>`,
    curandeiro: `<path d="M72,118 L148,118 L156,196 L64,196 Z" fill="#7d828c"/>
      <path d="M92,118 L128,118 L128,214 L92,214 Z" fill="#e8dcc0"/>
      <path d="M110,132 L110,176 M94,152 L126,152" stroke="#a52a12" stroke-width="8"/>`
  }[carreiraId] || "";
  const arma = {
    guerreiro: `<g><rect x="176" y="86" width="7" height="86" fill="#c7cedb"/>
      <path d="M172,86 L180,62 L188,86 Z" fill="#e6ecf5"/>
      <rect x="164" y="170" width="32" height="8" rx="3" fill="#c9a227"/>
      <rect x="176" y="178" width="8" height="26" fill="#4a2c17"/></g>`,
    patrulheiro: `<g><path d="M182,58 Q214,140 182,224" stroke="#6b4a2a" stroke-width="8" fill="none"/>
      <line x1="182" y1="58" x2="182" y2="224" stroke="#e8dcc0" stroke-width="2"/>
      <line x1="150" y1="141" x2="196" y2="141" stroke="#8a5a2b" stroke-width="5"/>
      <path d="M196,141 L182,133 L184,149 Z" fill="#c7cedb"/></g>`,
    sabio: `<g><rect x="178" y="70" width="8" height="168" rx="4" fill="#4a2c17"/>
      <circle cx="182" cy="58" r="17" fill="#bfe8ff"/>
      <circle cx="182" cy="58" r="27" fill="#bfe8ff" opacity=".25"/></g>`,
    curandeiro: `<g><rect x="178" y="96" width="8" height="116" rx="4" fill="#4a2c17"/>
      <rect x="162" y="66" width="40" height="38" rx="8" fill="#9aa2b2"/>
      <path d="M162,78 L202,78 M162,92 L202,92" stroke="#6e7686" stroke-width="5"/></g>`
  }[carreiraId] || "";
  const cabeloTras = (a.cabeloEstilo === "longo")
    ? `<path d="M66,58 Q110,18 154,58 L162,168 Q138,150 132,104 L88,104 Q82,150 58,168 Z" fill="${a.cabeloCor}"/>`
    : (a.cabeloEstilo === "tranca")
    ? `<path d="M146,70 q22,60 8,118 l-16,-4 q8,-58 -4,-104 Z" fill="${a.cabeloCor}"/>
       <circle cx="146" cy="192" r="7" fill="#c9a227"/>` : "";
  const cabeloTopo = {
    curto: `<path d="M68,66 Q72,26 110,24 Q148,26 152,66 Q132,46 110,48 Q88,46 68,66 Z" fill="${a.cabeloCor}"/>`,
    longo: `<path d="M66,72 Q70,24 110,22 Q150,24 154,72 Q136,44 110,46 Q84,44 66,72 Z" fill="${a.cabeloCor}"/>`,
    tranca: `<path d="M68,66 Q72,26 110,24 Q148,26 152,66 Q132,46 110,48 Q88,46 68,66 Z" fill="${a.cabeloCor}"/>`,
    moicano: `<path d="M98,52 Q100,6 112,4 Q124,8 122,52 Q110,42 98,52 Z" fill="${a.cabeloCor}"/>`,
    careca: `<path d="M78,44 Q110,26 142,44" stroke="rgba(255,255,255,.35)" stroke-width="5" fill="none"/>`
  }[a.cabeloEstilo] || "";
  const barba = {
    nenhuma: "",
    curta: `<path d="M76,92 Q110,132 144,92 L140,116 Q110,140 80,116 Z" fill="${a.cabeloCor}"/>`,
    longa: `<path d="M72,88 Q110,128 148,88 L142,178 Q110,204 78,178 Z" fill="${a.cabeloCor}"/>
            <path d="M92,128 q4,34 -2,58 M110,134 q0,36 0,62 M128,128 q-4,34 2,58"
              stroke="rgba(0,0,0,.28)" stroke-width="4" fill="none"/>`
  }[a.barba] || "";
  const orelhas = povoId === "elfo"
    ? `<path d="M68,72 L38,52 L62,92 Z" fill="${a.pele}"/><path d="M152,72 L182,52 L158,92 Z" fill="${a.pele}"/>`
    : `<circle cx="67" cy="80" r="9" fill="${a.pele}"/><circle cx="153" cy="80" r="9" fill="${a.pele}"/>`;
  const capa = a.capaCor !== "nenhuma"
    ? `<path d="M64,112 Q110,92 156,112 L176,268 L44,268 Z" fill="${a.capaCor}"/>` : "";
  return `<svg viewBox="0 0 220 280" role="img" aria-label="Personagem 2D em camadas">
    <ellipse cx="110" cy="266" rx="72" ry="11" fill="rgba(0,0,0,.55)"/>
    <g transform="${escala}">
      ${capa}
      <path d="M84,204 L78,258 L102,258 L106,214 Z" fill="#33302c"/>
      <path d="M136,204 L142,258 L118,258 L114,214 Z" fill="#3d3a34"/>
      <path d="M72,256 L104,256 L104,268 L68,268 Q66,260 72,256 Z" fill="#241a10"/>
      <path d="M116,256 L148,256 Q154,260 152,268 L116,268 Z" fill="#241a10"/>
      <path d="${64 - largura},112 L${156 + largura},112 L${162 + largura},214 L${58 - largura},214 Z" fill="${a.roupaCor}"/>
      ${armadura}
      <rect x="62" y="196" width="96" height="13" fill="#3d2d1c"/>
      <rect x="100" y="196" width="20" height="13" fill="#c9a227"/>
      <path d="M66,118 Q38,150 44,196 L64,200 Q62,158 78,130 Z" fill="${a.roupaCor}"/>
      <path d="M154,118 Q182,150 178,196 L158,200 Q160,158 142,130 Z" fill="${a.roupaCor}"/>
      <circle cx="52" cy="204" r="11" fill="${a.pele}"/>
      <circle cx="170" cy="202" r="11" fill="${a.pele}"/>
      ${arma}
      ${cabeloTras}
      ${orelhas}
      <ellipse cx="110" cy="76" rx="43" ry="50" fill="${a.pele}"/>
      ${barba}
      <ellipse cx="110" cy="88" rx="7" ry="11" fill="rgba(0,0,0,.14)"/>
      <path d="M82,66 q10,-6 20,0 M118,66 q10,-6 20,0" stroke="${a.cabeloCor}" stroke-width="5" fill="none" stroke-linecap="round"/>
      <circle cx="92" cy="78" r="6" fill="${a.olhos}"/><circle cx="128" cy="78" r="6" fill="${a.olhos}"/>
      <circle cx="94" cy="76" r="2" fill="#fff"/><circle cx="130" cy="76" r="2" fill="#fff"/>
      ${a.barba === "nenhuma" ? `<path d="M96,108 Q110,116 124,108" stroke="#7a4632" stroke-width="5" fill="none" stroke-linecap="round"/>` : ""}
      ${cabeloTopo}
    </g>
  </svg>`;
}

/* ---------- criação: povo + origem + carreira + visual ---------- */
let criacao = { povo: "homem", origem: "guarda", carreira: "guerreiro", aparencia: aparenciaPadrao("homem") };

function montarHeroi(nome, povoId, origemId, carreiraId, aparencia) {
  const povo = D.povos.find((p) => p.id === povoId);
  const origem = D.origens.find((o) => o.id === origemId);
  const carreira = D.carreiras.find((c) => c.id === carreiraId);
  const carac = {};
  D.caracteristicas.forEach((c) => {
    carac[c.id] = limitar(
      carreira.base[c.id] + (povo.ajustes[c.id] || 0) + (origem.ajustes[c.id] || 0), 25, 52);
  });
  const pericias = {};
  [carreira.pericias, origem.pericias].forEach((mapa) => {
    Object.entries(mapa || {}).forEach(([id, valor]) => {
      if (D.pericias.some((p) => p.id === id))
        pericias[id] = Math.max(pericias[id] === undefined ? -99 : pericias[id], valor);
    });
  });
  const ferimentosMax = 8 + bonus(carac.resistencia) + carreira.ferimentosBonus;
  return {
    nome, povo: povoId, origem: origemId, carreira: carreiraId,
    caracteristicas: carac, pericias,
    ferimentos: ferimentosMax, ferimentosMax,
    destino: povo.destino, destinoMax: povo.destino,
    corrupcao: 0, abalo: 0, xp: 0, ouro: 15, pocoes: 2,
    talentos: [], avancosCarac: {},
    aparencia: Object.assign(aparenciaPadrao(povoId), aparencia || {}),
    inventario: ["Mochila de viagem", "Carta de apresentação do Conselho"]
  };
}


function renderVisual() {
  const a = criacao.aparencia;
  $("#boneco").innerHTML = retratoSVG(a, criacao.povo, criacao.carreira);
  const nome = ($("#nomeHeroi").value || "").trim();
  $("#bonecoNome").textContent = nome || "Seu personagem";
  const linhaCores = (rotulo, campo, cores) => `
    <div class="linhaVisual"><span class="rotulo">${rotulo}</span>
      ${cores.map((cor) => cor === "nenhuma"
        ? `<button class="opcaoVisual ${a[campo] === cor ? "sel" : ""}" data-visual="${campo}" data-valor="${cor}">Sem capa</button>`
        : `<button class="amostraCor ${a[campo] === cor ? "sel" : ""}" data-visual="${campo}" data-valor="${cor}"
             style="background:${cor}" title="${rotulo}: ${cor}" aria-label="${rotulo} ${cor}"></button>`).join("")}
    </div>`;
  const linhaOpcoes = (rotulo, campo, opcoes) => `
    <div class="linhaVisual"><span class="rotulo">${rotulo}</span>
      ${opcoes.map((o) => `<button class="opcaoVisual ${a[campo] === o.id ? "sel" : ""}"
        data-visual="${campo}" data-valor="${o.id}">${o.nome}</button>`).join("")}
    </div>`;
  $("#controlesVisual").innerHTML =
    linhaCores("Pele", "pele", OPCOES_VISUAL.pele) +
    linhaOpcoes("Cabelo", "cabeloEstilo", CABELOS) +
    linhaCores("Cor do cabelo", "cabeloCor", OPCOES_VISUAL.cabeloCor) +
    linhaOpcoes("Barba", "barba", BARBAS) +
    linhaCores("Olhos", "olhos", OPCOES_VISUAL.olhos) +
    linhaCores("Roupa", "roupaCor", OPCOES_VISUAL.roupaCor) +
    linhaCores("Capa", "capaCor", OPCOES_VISUAL.capaCor) +
    `<div class="linhaVisual"><span class="rotulo">Arma/armadura</span>
       <span style="font-size:2.2vmin;color:#b7a67e">mudam com a carreira (${nomeCarreira(criacao.carreira)})</span></div>
     <button class="btnGrande" id="btnAleatorio" style="font-size:2.5vmin;padding:1.2vmin 2.6vmin">🎲 Aparência aleatória</button>`;
  $$("[data-visual]").forEach((b) => b.addEventListener("click", () => {
    criacao.aparencia[b.dataset.visual] = b.dataset.valor;
    renderVisual();
  }));
  $("#btnAleatorio").addEventListener("click", () => {
    const sorteia = (lista) => lista[rolarDado(lista.length) - 1];
    criacao.aparencia = {
      pele: sorteia(OPCOES_VISUAL.pele),
      cabeloEstilo: sorteia(CABELOS).id,
      cabeloCor: sorteia(OPCOES_VISUAL.cabeloCor),
      barba: sorteia(BARBAS).id,
      olhos: sorteia(OPCOES_VISUAL.olhos),
      roupaCor: sorteia(OPCOES_VISUAL.roupaCor),
      capaCor: sorteia(OPCOES_VISUAL.capaCor)
    };
    renderVisual();
  });
}

function prepararCriacao() {
  const cartoes = (lista, chave, selecionado, extra) => lista.map((item) => `
    <button class="cartao ${selecionado === item.id ? "sel" : ""}" data-${chave}="${item.id}">
      <div class="cnome">${item.nome}</div><div class="cdesc">${item.desc}</div>
      ${extra ? extra(item) : ""}
    </button>`).join("");
  $("#cartoesPovos").innerHTML = cartoes(D.povos, "povo", criacao.povo,
    (p) => `<div class="cstats">Pontos de Destino: ${p.destino}</div>`);
  $("#cartoesOrigens").innerHTML = cartoes(D.origens, "origem", criacao.origem,
    (o) => `<div class="cstats">Perícias: ${Object.keys(o.pericias).map((id) => NOME_PERICIA[id]).join(", ")}</div>`);
  $("#cartoesCarreiras").innerHTML = cartoes(D.carreiras, "carreira", criacao.carreira,
    (c) => `<div class="cstats">${c.arma} · dano 1d10 · armadura tronco ${c.armadura.tronco}<br>
      Habilidade: <b>${c.habilidade.nome}</b></div>`);
  $$("[data-povo]").forEach((b) => b.addEventListener("click", () => {
    criacao.povo = b.dataset.povo;
    if (criacao.povo === "anao" && criacao.aparencia.barba === "nenhuma") criacao.aparencia.barba = "longa";
    if ((criacao.povo === "elfo" || criacao.povo === "hobbit")) criacao.aparencia.barba = "nenhuma";
    if (criacao.povo === "elfo" && criacao.aparencia.cabeloEstilo === "curto") criacao.aparencia.cabeloEstilo = "longo";
    prepararCriacao();
  }));
  $$("[data-origem]").forEach((b) => b.addEventListener("click", () => { criacao.origem = b.dataset.origem; prepararCriacao(); }));
  $$("[data-carreira]").forEach((b) => b.addEventListener("click", () => { criacao.carreira = b.dataset.carreira; prepararCriacao(); }));
  renderVisual();
  atualizarResumoHeroi();
}
function atualizarResumoHeroi() {
  const nome = ($("#nomeHeroi").value || "").trim() || "Herói sem nome";
  const h = montarHeroi(nome, criacao.povo, criacao.origem, criacao.carreira, criacao.aparencia);
  const carreira = carreiraDe(h);
  const caracs = D.caracteristicas.map((c) =>
    c.sigla + " " + h.caracteristicas[c.id]).join(" · ");
  const pericias = Object.entries(h.pericias)
    .map(([id, v]) => NOME_PERICIA[id] + (v > 0 ? " +" + v : "")).join(", ");
  $("#resumoHeroi").innerHTML =
    `<b style="color:#ffe9a8">${nome}</b>, ${nomePovo(h.povo).toLowerCase()}, ${nomeOrigem(h.origem).toLowerCase()}, ` +
    `${carreira.nome.toLowerCase()}<br>` +
    `<span style="color:#d8c58e">${caracs}</span><br>` +
    `Ferimentos ${h.ferimentosMax} · Destino ${h.destinoMax} · ${carreira.arma} (1d10) · ` +
    `armadura tronco ${carreira.armadura.tronco}<br>` +
    `<span style="color:#b7a67e">Perícias treinadas: ${pericias}</span><br>` +
    `<span style="color:#b7a67e">Companhia: Maereth, escriba élfica · Barin, guerreiro anão · 2 poções de cura</span>`;
  $("#btnComecar").disabled = !($("#nomeHeroi").value || "").trim();
}
$("#nomeHeroi").addEventListener("input", () => { atualizarResumoHeroi(); if ($("#bonecoNome")) $("#bonecoNome").textContent = ($("#nomeHeroi").value || "").trim() || "Seu personagem"; });
$("#btnComecar").addEventListener("click", () => {
  const nome = ($("#nomeHeroi").value || "").trim();
  if (!nome) return;
  S = novoEstado(montarHeroi(nome, criacao.povo, criacao.origem, criacao.carreira, criacao.aparencia));
  salvar();
  atualizarBotoesSom();
  tocarAudio("intro", "chegada");
  irParaCena("chegada", true);
});

/* ---------- marcos de Corrupção e Abalo (efeitos originais) ---------- */
const MARCOS_CORRUPCAO = [
  "Pesadelos com uma forja que trabalha sozinha no escuro.",
  "Às vezes, uma voz sussurra o seu nome um segundo antes de alguém chamar.",
  "Uma lembrança sua existe em duas versões — e você não sabe qual é a verdadeira.",
  "Espelhos demoram um instante a mais para acompanhar você.",
  "A Sombra já conhece o caminho. O próximo passo é dela."
];
const MARCOS_ABALO = [
  "Você acorda ouvindo sinos que não tocaram.",
  "Escuro demais, por tempo demais, faz suas mãos tremerem.",
  "Você repete frases antigas sem perceber.",
  "Rostos conhecidos parecem máscaras por um segundo.",
  "A névoa mora atrás dos seus olhos agora."
];
function verificarMarcos(linhas) {
  const h = S.heroi;
  [["corrupcao", MARCOS_CORRUPCAO, "Corrupção da Sombra"],
   ["abalo", MARCOS_ABALO, "Abalo"]].forEach(([campo, marcos, rotulo]) => {
    const nivel = Math.min(marcos.length, Math.floor(h[campo] / 10));
    const chave = campo + "Marco";
    h[chave] = h[chave] || 0;
    while (h[chave] < nivel) {
      h[chave] += 1;
      const texto = marcos[h[chave] - 1];
      S.marcas.push(rotulo + " (" + h[chave] * 10 + "): " + texto);
      linhas.push({ texto: "☾ " + rotulo + " " + h[campo] + " — " + texto, ruim: true });
    }
  });
}

/* ---------- efeitos das escolhas ---------- */
function aplicarEfeitos(efeitos) {
  const linhas = [];
  if (!efeitos) return linhas;
  const aplicarFaccao = (f) => {
    if (!f) return;
    const fac = S.faccoes.find((x) => x.id === f[0]);
    if (!fac) return;
    if (f[1]) {
      fac.poder = limitar(fac.poder + f[1], 1, 5);
      linhas.push({ texto: fac.nome + ": Poder " + sinal(f[1]) + " (agora " + fac.poder + "/5)",
                    ruim: f[0] === "circulo" ? f[1] > 0 : f[1] < 0 });
    }
    if (f[2] && fac.atitude !== f[2]) {
      fac.atitude = f[2];
      linhas.push({ texto: fac.nome + " agora está: " + f[2], ruim: false });
    }
  };
  aplicarFaccao(efeitos.faccao);
  aplicarFaccao(efeitos.faccao2);
  if (efeitos.eco) {
    S.relogios.eco = limitar(S.relogios.eco + efeitos.eco, 0, 6);
    linhas.push({ texto: "Relógio do Eco: " + S.relogios.eco + "/6", ruim: efeitos.eco > 0 });
  }
  if (efeitos.aliancas) {
    S.relogios.aliancas = limitar(S.relogios.aliancas + efeitos.aliancas, 0, 4);
    linhas.push({ texto: "Relógio das alianças: " + S.relogios.aliancas + "/4", ruim: efeitos.aliancas > 0 });
  }
  if (efeitos.sigilo) {
    S.sigilo = limitar(S.sigilo + efeitos.sigilo, 0, 100);
    linhas.push({ texto: "Sigilo da missão: " + sinal(efeitos.sigilo) + " (agora " + S.sigilo + "/100)",
                  ruim: efeitos.sigilo < 0 });
  }
  if (efeitos.corrupcao) {
    S.heroi.corrupcao += efeitos.corrupcao;
    linhas.push({ texto: "Corrupção da Sombra +" + efeitos.corrupcao + " (total " + S.heroi.corrupcao + ")", ruim: true });
  }
  if (efeitos.abalo) {
    S.heroi.abalo += efeitos.abalo;
    linhas.push({ texto: "Abalo +" + efeitos.abalo + " (total " + S.heroi.abalo + ")", ruim: true });
  }
  if (efeitos.xp) {
    S.heroi.xp += efeitos.xp;
    S.ganhosSessao.xp += efeitos.xp;
    linhas.push({ texto: "+" + efeitos.xp + " XP", ruim: false });
  }
  if (efeitos.ouro) {
    S.heroi.ouro += efeitos.ouro;
    S.ganhosSessao.ouro += efeitos.ouro;
    linhas.push({ texto: "+" + efeitos.ouro + " peças de ouro", ruim: false });
  }
  if (efeitos.item) {
    S.heroi.inventario.push(efeitos.item);
    S.ganhosSessao.itens.push(efeitos.item);
    linhas.push({ texto: "Item obtido: " + efeitos.item, ruim: false });
  }
  if (efeitos.pista && D.pistas[efeitos.pista] && !S.pistas.includes(efeitos.pista)) {
    S.pistas.push(efeitos.pista);
    linhas.push({ texto: "🔎 Pista registrada: " + D.pistas[efeitos.pista].nome, ruim: false });
  }
  if (efeitos.marca) {
    S.marcas.push(efeitos.marca);
    linhas.push({ texto: "✎ Marca do mundo registrada no diário", ruim: false });
  }
  verificarMarcos(linhas);
  return linhas;
}

/* ---------- HUD da cena (Destino, Sigilo, Corrupção, Abalo, pistas) ---------- */
function renderHUD() {
  const hud = $("#hudCena");
  if (!S || !S.heroi) { hud.innerHTML = ""; return; }
  const h = S.heroi;
  hud.innerHTML =
    `<span class="hudChip">✦ Destino <b>${h.destino}/${h.destinoMax}</b></span>` +
    `<span class="hudChip ${S.sigilo <= 40 ? "perigo" : ""}">Sigilo <b>${S.sigilo}</b></span>` +
    `<span class="hudChip">🔎 Pistas <b>${S.pistas.length}</b></span>` +
    `<span class="hudChip">Ferimentos <b>${h.ferimentos}/${h.ferimentosMax}</b></span>`;
}

/* ---------- diário ---------- */
function montarDiario() {
  const estado = S && S.heroi ? S : carregarSave();
  const caixa = $("#diarioConteudo");
  if (!estado || !estado.heroi) {
    caixa.innerHTML = `<div class="caixa"><h3>Nenhum herói ainda</h3>
      <p>Comece um novo jogo: decisões, pistas, facções e relógios aparecerão aqui.</p></div>`;
    return;
  }
  const h = estado.heroi;
  const relogio = (atual, max) => `<div class="relogio">` +
    Array.from({ length: max }, (_, i) => `<span class="${i < atual ? "cheio" : ""}"></span>`).join("") + `</div>`;
  caixa.innerHTML = `
    <div class="caixa"><h3>${h.nome}</h3>
      <p>${nomePovo(h.povo)} · ${nomeOrigem(h.origem)} · ${nomeCarreira(h.carreira)}<br>
      Ferimentos ${h.ferimentos}/${h.ferimentosMax} · Destino ${h.destino}/${h.destinoMax} ·
      XP ${h.xp} · ${h.ouro} peças de ouro · ${h.pocoes} poções<br>
</p>
      <p style="margin-top:1vmin"><b style="color:#ffe9a8">Inventário</b></p>
      <ul>${h.inventario.map((i) => `<li>${i}</li>`).join("")}</ul>
    </div>
    <div class="caixa"><h3>Sigilo da missão — ${estado.sigilo}/100</h3>
      <div class="barraSigilo"><i style="width:${estado.sigilo}%"></i></div>
      <p style="color:#9c8c64;font-style:italic;margin-top:1vmin">Métodos barulhentos derrubam o Sigilo.
      Abaixo de 40, o Círculo do Véu sabe que você está vindo: sombras mais fortes e agente mais rápido.</p>
      <h3 style="margin-top:2vmin">Relógios de ameaça</h3>
      <p>Relógio do Eco — ${estado.relogios.eco}/6</p>${relogio(estado.relogios.eco, 6)}
      <p>Relógio das alianças — ${estado.relogios.aliancas}/4</p>${relogio(estado.relogios.aliancas, 4)}
    </div>
    <div class="caixa"><h3>Quadro de pistas (${estado.pistas.length})</h3>
      ${estado.pistas.length
        ? estado.pistas.map((id) => `<div class="pista"><b>${D.pistas[id].nome}</b><p>${D.pistas[id].desc}</p></div>`).join("")
        : `<p>Nenhuma pista ainda. Investigue, interrogue, cruze registros.</p>`}
    </div>
    <div class="caixa"><h3>Facções</h3>
      ${estado.faccoes.map((f) => `<div class="faccaoLinha"><b>${f.nome}</b>
        <span>Poder ${f.poder}/5 · ${f.atitude}</span></div>`).join("")}
    </div>
    <div class="caixa"><h3>Marcas do mundo</h3>
      ${estado.marcas.length
        ? `<ul>${estado.marcas.map((m) => `<li>${m}</li>`).join("")}</ul>`
        : `<p>Nenhuma marca ainda. As suas escolhas vão escrever aqui.</p>`}
    </div>`;
}

/* ---------- ficha, pistas e avanços com XP ---------- */
function montarFicha() {
  const estado = S && S.heroi ? S : carregarSave();
  const caixa = $("#fichaConteudo");
  if (!estado || !estado.heroi) {
    $("#fichaTitulo").textContent = "Ficha da companhia";
    caixa.innerHTML = `<div class="caixa"><h3>Nenhum herói ainda</h3>
      <p>Crie um herói para ver características, perícias, pistas e avanços.</p></div>`;
    return;
  }
  if (!S || !S.heroi) S = estado;
  const h = S.heroi;
  const carreira = carreiraDe(h);
  $("#fichaTitulo").textContent = h.nome + " — " + carreira.nome;
  
  caixa.innerHTML = `
    <div class="caixa retratoFicha"><h3>${h.nome}</h3>
      ${retratoSVG(h.aparencia, h.povo, h.carreira)}
      <p>${nomePovo(h.povo)} · ${nomeOrigem(h.origem)} · ${carreira.nome}</p></div>
    <div class="caixa"><h3>A companhia</h3>
      <div class="companhiaRetratos">
        <figure>${retratoSVG(APARENCIA_MAERETH, "elfo", "sabio")}<figcaption>Maereth<br><small>escriba élfica</small></figcaption></figure>
        <figure>${retratoSVG(APARENCIA_BARIN, "anao", "guerreiro")}<figcaption>Barin<br><small>guerreiro anão</small></figcaption></figure>
      </div></div>
    <div class="caixa"><h3>Características (%)</h3>
      ${D.caracteristicas.map((c) => {
        return `<div class="caracLinha"><span>${c.nome}</span>
          <span><b>${h.caracteristicas[c.id]}%</b> (bônus ${bonus(h.caracteristicas[c.id])})</span></div>`;
      }).join("")}
      <p style="margin-top:1.2vmin">Ferimentos <b style="color:#ffe9a8">${h.ferimentos}/${h.ferimentosMax}</b> ·
      Destino <b style="color:#ffe9a8">${h.destino}/${h.destinoMax}</b></p>
      <p>${carreira.arma} (1d10, ${carreira.tipoDano}) · armadura: cabeça ${carreira.armadura.cabeca},
      braço ${carreira.armadura.braco}, tronco ${carreira.armadura.tronco}, perna ${carreira.armadura.perna}</p>
    </div>
    <div class="caixa"><h3>Perícias</h3>
      ${D.pericias.map((p) => {
        const treino = treinoPericia(h, p.id);
        const alvo = alvoPericia(h, p.id, 0).alvo;
        const treinada = p.id in h.pericias;
        return `<div class="caracLinha"><span>${p.nome} <small style="color:#9c8c64">(${NOME_CARAC[p.caracteristica]})</small></span>
          <span><b>${alvo}%</b> ${treinada ? (treino > 0 ? "+" + treino : "treinada") : (p.avancada ? "destreinada −20" : "básica")}</span></div>`;
      }).join("")}
    </div>
    <div class="caixa"><h3>Próximas etapas</h3>
      <p>Etapa 2: biblioteca e o combate brutal d100.<br>
      Etapa 3: Corrupção da Sombra, Abalo e avanços com XP.<br>
      Etapa 4: resto da Sessão 1 e a Sessão 2.</p>
      <p style="color:#9c8c64;font-style:italic;margin-top:1vmin">XP acumulado: ${h.xp} (avanços na Etapa 3).</p></div>
    <div class="caixa"><h3>Quadro de pistas (${estado.pistas.length}) · Sigilo ${estado.sigilo}/100</h3>
      <div class="barraSigilo"><i style="width:${estado.sigilo}%"></i></div>
    <div class="caixa"><h3>Quadro de pistas (${estado.pistas.length})</h3>
      ${estado.pistas.length
        ? estado.pistas.map((id) => `<div class="pista"><b>${D.pistas[id].nome}</b><p>${D.pistas[id].desc}</p></div>`).join("")
        : `<p>Nenhuma pista ainda. Investigue, interrogue, cruze registros.</p>`}
    </div>
    <div class="caixa"><h3>Facções</h3>
      ${estado.faccoes.map((f) => `<div class="faccaoLinha"><b>${f.nome}</b>
        <span>Poder ${f.poder}/5 · ${f.atitude}</span></div>`).join("")}
    </div>
    <div class="caixa"><h3>Marcas do mundo</h3>
      ${estado.marcas.length
        ? `<ul>${estado.marcas.map((m) => `<li>${m}</li>`).join("")}</ul>`
        : `<p>Nenhuma marca ainda. As suas escolhas vão escrever aqui.</p>`}
    </div>`;
}

/* ---------- cenários em SVG (sem imagens externas) ---------- */
function cenarioSVG(tipo) {
  const ceu = {
    valfenda: ["#2b3a55", "#7d94b8", "#e8c98a"],
    quarto: ["#14101c", "#2a2138", "#6b5433"],
    biblioteca: ["#171208", "#33240f", "#8a6d1f"],
    salao: ["#0d0f1c", "#232038", "#4a3d68"],
    patio: ["#0a1020", "#1d2a44", "#54688c"]
  }[tipo] || ["#141824", "#2c3550", "#8a6d1f"];
  const montanhas = `<path d="M0,520 L180,300 L340,470 L520,260 L700,450 L880,290 L1060,460 L1240,310 L1440,500 L1600,340 L1600,900 L0,900 Z" fill="${ceu[1]}" opacity=".55"/>`;
  const pinheiros = Array.from({ length: 14 }, (_, i) => {
    const x = 40 + i * 115, y = 640 + (i % 3) * 46, a = 150 + (i % 4) * 34;
    return `<path d="M${x},${y} L${x + 26},${y - a} L${x + 52},${y} Z" fill="#0d1712" opacity=".9"/>
            <rect x="${x + 22}" y="${y}" width="8" height="26" fill="#0d1712"/>`;
  }).join("");
  const cachoeira = tipo === "valfenda"
    ? `<path d="M1180,300 q14,220 -6,420 l64,0 q-18,-210 -2,-420 Z" fill="#bcd6ea" opacity=".5"/>
       <ellipse cx="1210" cy="740" rx="120" ry="22" fill="#bcd6ea" opacity=".35"/>` : "";
  const arcos = (tipo === "biblioteca" || tipo === "salao" || tipo === "quarto")
    ? Array.from({ length: 5 }, (_, i) => {
        const x = 120 + i * 310;
        return `<path d="M${x},900 L${x},330 Q${x + 105},210 ${x + 210},330 L${x + 210},900 L${x + 168},900 L${x + 168},350 Q${x + 105},268 ${x + 42},350 L${x + 42},900 Z" fill="#000" opacity=".42"/>`;
      }).join("") : "";
  const estantes = tipo === "biblioteca"
    ? Array.from({ length: 4 }, (_, i) => {
        const x = 90 + i * 390;
        const livros = Array.from({ length: 9 }, (_, j) =>
          `<rect x="${x + 14 + j * 34}" y="${430 + (j % 3) * 8}" width="24" height="${120 - (j % 3) * 14}"
             fill="${["#6b2d22", "#274036", "#54431c", "#2c3550", "#5c2e4a"][j % 5]}" opacity=".85"/>`).join("");
        return `<rect x="${x}" y="410" width="330" height="300" fill="#241708" opacity=".9"/>${livros}
                <rect x="${x}" y="560" width="330" height="12" fill="#170e04"/>`;
      }).join("") : "";
  const lanternas = (tipo === "patio" || tipo === "valfenda")
    ? Array.from({ length: 6 }, (_, i) => {
        const x = 150 + i * 265, y = 560 + (i % 2) * 60;
        return `<line x1="${x}" y1="${y + 130}" x2="${x}" y2="${y}" stroke="#0a0a10" stroke-width="7"/>
                <circle cx="${x}" cy="${y - 16}" r="17" fill="#ffd76a" opacity=".92"/>
                <circle cx="${x}" cy="${y - 16}" r="44" fill="#ffd76a" opacity=".16"/>`;
      }).join("") : "";
  const lua = `<circle cx="1360" cy="150" r="56" fill="#e9e4cf" opacity=".9"/>
               <circle cx="1336" cy="136" r="50" fill="${ceu[0]}" opacity=".55"/>`;
  const estrelas = Array.from({ length: 60 }, (_, i) => {
    const x = (i * 173) % 1600, y = (i * 97) % 380;
    return `<circle cx="${x}" cy="${y}" r="${1 + (i % 3) * .7}" fill="#fff" opacity="${.35 + (i % 5) * .12}"/>`;
  }).join("");
  return `<svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <defs><linearGradient id="ceuG" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="${ceu[0]}"/><stop offset=".62" stop-color="${ceu[1]}"/>
      <stop offset="1" stop-color="${ceu[2]}"/></linearGradient></defs>
    <rect width="1600" height="900" fill="url(#ceuG)"/>
    ${estrelas}${lua}${montanhas}${cachoeira}${arcos}${estantes}${pinheiros}${lanternas}
    <rect y="760" width="1600" height="140" fill="#06080e" opacity=".72"/>
  </svg>`;
}
function sombraSVG(tamanho, variante) {
  const olho = variante === 2 ? "#ff7a5a" : "#bfe8ff";
  return `<svg style="width:${tamanho};height:auto" viewBox="0 0 200 236" aria-hidden="true">
    <defs><radialGradient id="corpoS" cx="50%" cy="34%" r="72%">
      <stop offset="0" stop-color="#3a3f63"/><stop offset=".55" stop-color="#1b1e33"/>
      <stop offset="1" stop-color="#070812"/></radialGradient></defs>
    <path d="M100,8 C150,8 178,58 176,116 C175,158 190,196 196,232 L164,204 L146,234 L124,202
             L104,236 L84,202 L60,234 L42,202 L16,230 C26,192 26,156 25,114 C23,56 52,8 100,8 Z"
          fill="url(#corpoS)" opacity=".97"/>
    <path d="M30,120 C4,140 -6,176 4,206 C22,182 34,160 44,138 Z" fill="#12142a"/>
    <path d="M170,120 C196,140 206,176 196,206 C178,182 166,160 156,138 Z" fill="#12142a"/>
    <path d="M58,74 L92,88 L60,98 Z" fill="${olho}"/>
    <path d="M142,74 L108,88 L140,98 Z" fill="${olho}"/>
    <path d="M66,138 L80,152 L92,136 L104,154 L116,136 L128,150 L136,134 L130,168
             Q100,182 70,168 Z" fill="#05060d"/>
    <path d="M52,44 q48,-30 96,0" stroke="#565e8f" stroke-width="5" fill="none" opacity=".65"/>
  </svg>`;
}

/* ---------- dados percentuais animados (dezena + unidade) ---------- */
async function mostrarD100(rolagem, legenda) {
  const caixa = $("#dadoCaixa");
  const dezena = rolagem === 100 ? 0 : Math.floor(rolagem / 10);
  const unidade = rolagem % 10;
  caixa.classList.add("mostrar");
  ["#dadoDezena", "#dadoUnidade"].forEach((sel) => {
    const d = $(sel);
    d.classList.remove("rolando");
    void d.offsetWidth;
    d.classList.add("rolando");
  });
  const giro = setInterval(() => {
    $("#faceDezena").textContent = String(rolarDado(10) - 1).padStart(2, "0").slice(0, 1) + "0";
    $("#faceUnidade").textContent = rolarDado(10) - 1;
  }, 55);
  await esperar(560);
  clearInterval(giro);
  $("#faceDezena").textContent = dezena + "0";
  $("#faceUnidade").textContent = unidade;
  $("#dadoLegenda").innerHTML = legenda || "";
  await esperar(1050);
  caixa.classList.remove("mostrar");
  $("#dadoLegenda").innerHTML = "";
}

/* ---------- cenas narrativas ---------- */
function textoComNome(texto) {
  return texto.replaceAll("{nome}", S && S.heroi ? S.heroi.nome : "herói");
}
function irParaCena(id, manterAudio) {
  const cena = D.cenas[id];
  if (!cena) { mostrarTela("telaInicio"); return; }
  S.cena = id;
  salvar();
  if (cena.especial === "combate") { iniciarCombate(cena); return; }
  mostrarTela("telaCena");
  $("#cenario").innerHTML = cenarioSVG(cena.cenario);
  $("#cenaSessao").textContent = "Sessão 1 · O mensageiro que não lembrava";
  $("#cenaNome").textContent = cena.titulo;
  let paragrafos = cena.texto.slice();
  if (id === "escolhaFinal" && S.sigilo <= 40) {
    paragrafos.push("Com o Sigilo da missão em frangalhos, o agente já sabia que você viria: ele foge mais cedo, e o Círculo do Véu já está um passo à frente.");
  }
  $("#cenaTexto").innerHTML = paragrafos.map((p) =>
    `<p class="${p.trim().startsWith("—") ? "fala" : ""}">${textoComNome(p)}</p>`).join("");
  $("#resultadoTeste").style.display = "none";
  $("#resultadoTeste").innerHTML = "";
  const caixaEscolhas = $("#cenaEscolhas");
  caixaEscolhas.innerHTML = "";
  if (cena.fimEtapa) {
    const btn = document.createElement("button");
    btn.className = "escolha";
    btn.innerHTML = "Ver o resumo da Etapa 1<span class='custo'>Pistas, Sigilo, Destino e marcas. Continua na Etapa 2: a biblioteca e o ataque das sombras.</span>";
    btn.addEventListener("click", () => concluirEtapa1());
    caixaEscolhas.appendChild(btn);
  }
  (cena.escolhas || []).forEach((escolha) => {
    const btn = document.createElement("button");
    btn.className = "escolha";
    let tag = "";
    if (escolha.teste) {
      const a = alvoPericia(S.heroi, escolha.teste.pericia, escolha.teste.modificador);
      tag = `<span class="testeTag">🎲 ${escolha.teste.rotulo} · alvo ${a.alvo}% · ${escolha.teste.dificuldade}</span>`;
    }
    btn.innerHTML = textoComNome(escolha.texto) + tag +
      (escolha.custo ? `<span class="custo">${escolha.custo}</span>` : "");
    btn.addEventListener("click", () => resolverEscolha(escolha, btn));
    caixaEscolhas.appendChild(btn);
  });
  $("#cenaCaixa").scrollTop = 0;
  $("#retratoCena").innerHTML = retratoSVG(S.heroi.aparencia, S.heroi.povo, S.heroi.carreira);
  renderHUD();
  if (!manterAudio) tocarAudio(cena.audio);
  else audioCenaAtual = cena.audio;
}

async function resolverEscolha(escolha, btn) {
  pararAudio();                       // a voz para nas escolhas
  $$("#cenaEscolhas .escolha").forEach((b) => { b.disabled = true; b.style.opacity = ".45"; });
  btn.style.opacity = "1";
  S.decisoes.push(escolha.texto);

  if (!escolha.teste) {
    const linhas = aplicarEfeitos(escolha.efeitos);
    salvar(); renderHUD();
    if (linhas.length && escolha.vai !== "combate") {
      mostrarResultado(null, linhas, escolha.vai);
    } else {
      irParaCena(escolha.vai);
    }
    return;
  }
  await executarTesteCena(escolha, false);
}

/* teste d100 da cena, com Destino: rerolar falha ou +1 grau no sucesso */
async function executarTesteCena(escolha, jaRerolou) {
  const t = escolha.teste;
  const a = alvoPericia(S.heroi, t.pericia, t.modificador);
  const rolagem = rolarD100();
  const resultado = grausDe(rolagem, a.alvo);
  await mostrarD100(rolagem,
    `${t.rotulo}: tirou <b>${rolagem}</b> · alvo <b>${a.alvo}%</b> — ` +
    (resultado.sucesso ? `<b>${resultado.graus} Grau(s) de Sucesso</b>`
                       : `<b>${resultado.graus} Grau(s) de Falha</b>`));
  const desfecho = resultado.sucesso ? escolha.sucesso : escolha.falha;
  const caixa = $("#resultadoTeste");
  caixa.style.display = "block";
  const detalheAlvo =
    `${NOME_CARAC[a.caracteristica]} ${a.base}` +
    (a.treino ? ` ${sinal(a.treino)} treino` : "") +
    (a.talento ? ` ${sinal(a.talento)} talento` : "") +
    ` ${sinal(t.modificador)} dificuldade = alvo ${a.alvo}%`;
  caixa.innerHTML =
    `<div class="rolagem">🎲 ${t.rotulo} (${t.dificuldade}): d100 = <b>${rolagem}</b> · ${detalheAlvo} — ` +
    (resultado.sucesso
      ? `<span class="ok">SUCESSO com ${resultado.graus} grau(s)</span>`
      : `<span class="falha">FALHA com ${resultado.graus} grau(s)</span>`) + `</div>` +
    `<p>${textoComNome(desfecho.texto)}</p>` +
    `<div id="destinoBotoes"></div><div id="efeitosTeste"></div>`;
  $("#cenaCaixa").scrollTop = $("#cenaCaixa").scrollHeight;

  const botoes = $("#destinoBotoes");
  let confirmado = false;
  const confirmar = (grausExtras) => {
    if (confirmado) return;
    confirmado = true;
    botoes.innerHTML = "";
    const graus = resultado.graus + (grausExtras || 0);
    let linhas = aplicarEfeitos(desfecho.efeitos);
    if (resultado.sucesso && graus >= 3 && desfecho.efeitosForte)
      linhas = linhas.concat(aplicarEfeitos(desfecho.efeitosForte));
    if (!resultado.sucesso && graus >= 3 && desfecho.efeitosGrave)
      linhas = linhas.concat(aplicarEfeitos(desfecho.efeitosGrave));
    if (resultado.sucesso && graus >= 3)
      linhas.unshift({ texto: "★ Sucesso excepcional (" + graus + " graus): pista ou vantagem extra.", ruim: false });
    if (!resultado.sucesso && graus >= 3)
      linhas.unshift({ texto: "☠ Falha grave (" + graus + " graus): o custo aumenta.", ruim: true });
    salvar(); renderHUD();
    $("#efeitosTeste").innerHTML =
      (linhas.length ? `<div class="efeitosLista">${linhas.map((l) =>
        `<div class="${l.ruim ? "ruim" : ""}">${l.ruim ? "▼" : "▲"} ${l.texto}</div>`).join("")}</div>` : "") +
      `<button class="btnGrande" id="btnContinuarCena" style="margin-top:1.6vmin">Continuar</button>`;
    $("#cenaCaixa").scrollTop = $("#cenaCaixa").scrollHeight;
    $("#btnContinuarCena").addEventListener("click", () => irParaCena(desfecho.vai));
  };

  if (!resultado.sucesso && S.heroi.destino > 0 && !jaRerolou) {
    const b = document.createElement("button");
    b.className = "btnDestino";
    b.textContent = "✦ Gastar 1 Destino: rerolar o teste (restam " + S.heroi.destino + ")";
    b.addEventListener("click", async () => {
      if (confirmado) return;
      confirmado = true;
      S.heroi.destino -= 1;
      salvar(); renderHUD();
      await executarTesteCena(escolha, true);
    });
    botoes.appendChild(b);
  }
  if (resultado.sucesso && S.heroi.destino > 0 && resultado.graus < 3 && desfecho.efeitosForte) {
    const b = document.createElement("button");
    b.className = "btnDestino";
    b.textContent = "✦ Gastar 1 Destino: +1 Grau de Sucesso (restam " + S.heroi.destino + ")";
    b.addEventListener("click", () => {
      if (confirmado) return;
      S.heroi.destino -= 1;
      salvar(); renderHUD();
      confirmar(1);
    });
    botoes.appendChild(b);
  }
  const bOk = document.createElement("button");
  bOk.className = "btnGrande";
  bOk.textContent = "Aceitar o resultado";
  bOk.addEventListener("click", () => confirmar(0));
  botoes.appendChild(bOk);
}

function mostrarResultado(htmlCabecalho, linhas, vai) {
  const caixa = $("#resultadoTeste");
  caixa.style.display = "block";
  caixa.innerHTML =
    (htmlCabecalho || "") +
    (linhas.length ? `<div class="efeitosLista">${linhas.map((l) =>
      `<div class="${l.ruim ? "ruim" : ""}">${l.ruim ? "▼" : "▲"} ${l.texto}</div>`).join("")}</div>` : "") +
    `<button class="btnGrande" id="btnContinuarCena" style="margin-top:1.6vmin">Continuar</button>`;
  $("#cenaCaixa").scrollTop = $("#cenaCaixa").scrollHeight;
  $("#btnContinuarCena").addEventListener("click", () => irParaCena(vai));
}

/* ---------- fim da Etapa 1 ---------- */
function concluirEtapa1() {
  S.etapa1Concluida = true;
  salvar();
  mostrarFimEtapa(false);
}
function mostrarFimEtapa(revisao) {
  pararAudio();
  mostrarTela("telaFim");
  $("#fimTitulo").textContent = "Fim da Etapa 1";
  $("#fimSub").textContent = "O mensageiro que não lembrava — chegada, fragmento e interrogatório";
  const h = S.heroi;
  $("#fimConteudo").innerHTML = `
    <div class="caixa"><h3>Quadro de pistas (${S.pistas.length})</h3>
      ${S.pistas.length
        ? S.pistas.map((id) => `<div class="pista"><b>${D.pistas[id].nome}</b><p>${D.pistas[id].desc}</p></div>`).join("")
        : `<p>Nenhuma pista registrada nesta etapa.</p>`}
    </div>
    <div class="caixa"><h3>Estado da investigação</h3>
      <p>Sigilo da missão: <b>${S.sigilo}/100</b> · Destino: <b>${h.destino}/${h.destinoMax}</b> ·
      Ferimentos: <b>${h.ferimentos}/${h.ferimentosMax}</b></p>
      <div class="barraSigilo" style="margin-top:1vmin"><i style="width:${S.sigilo}%"></i></div>
      <p style="margin-top:1.2vmin">${h.nome} · ${nomePovo(h.povo)} · ${nomeOrigem(h.origem)} · ${nomeCarreira(h.carreira)}</p></div>
    <div class="caixa"><h3>Marcas do mundo</h3>
      ${S.marcas.length ? `<ul>${S.marcas.map((m) => `<li>${m}</li>`).join("")}</ul>` : `<p>Nenhuma marca ainda.</p>`}
    </div>
    <div class="caixa"><h3>Continua na Etapa 2</h3>
      <p class="gancho">A biblioteca de Elrond, a página arrancada — e o ataque das sombras no pátio,
      com o combate brutal d100. Esta etapa termina aqui, como combinado: por partes.</p></div>`;
  if (!revisao) atualizarBotaoContinuar();
}

/* ---------- fim de sessão (etapas futuras) ---------- */
/* ETAPA 4 (futuro): conclusão da Sessão 1 completa — ainda inacessível na Etapa 1. */
function concluirSessao(cenaFinalId) {
  if (!S.sessaoConcluida) {
    let linhas = [];
    if (cenaFinalId === "fimProteger")
      linhas = linhas.concat(aplicarEfeitos({ pista: "nomeTam", xp: 25 }));
    const bonusPistas = S.pistas.length * 25;
    const bonusSigilo = S.sigilo >= 60 ? 50 : 0;
    linhas = linhas.concat(aplicarEfeitos({ xp: 100 + bonusPistas + bonusSigilo }));
    S.resumoBonus = { bonusPistas, bonusSigilo, linhas: linhas.map((l) => l.texto) };
    S.sessaoConcluida = true;
    salvar();
  }
  mostrarFimDeSessao(false);
}
function mostrarFimDeSessao(revisao) {
  pararAudio();
  mostrarTela("telaFim");
  const decisao = S.marcas[S.marcas.length - 1] || "A noite terminou em Valfenda.";
  const g = S.ganhosSessao;
  const h = S.heroi;
  $("#fimConteudo").innerHTML = `
    <div class="caixa"><h3>A decisão da noite</h3><p>${decisao}</p></div>
    <div class="caixa"><h3>Quadro de pistas (${S.pistas.length})</h3>
      ${S.pistas.length
        ? S.pistas.map((id) => `<div class="pista"><b>${D.pistas[id].nome}</b><p>${D.pistas[id].desc}</p></div>`).join("")
        : `<p>Nenhuma pista registrada.</p>`}
    </div>
    <div class="caixa"><h3>Consequências registradas</h3>
      <ul>${S.marcas.map((m) => `<li>${m}</li>`).join("")}</ul></div>
    <div class="caixa"><h3>Facções, relógios e Sigilo</h3>
      ${S.faccoes.map((f) => `<div class="faccaoLinha"><b>${f.nome}</b>
        <span>Poder ${f.poder}/5 · ${f.atitude}</span></div>`).join("")}
      <p style="margin-top:1.2vmin">Relógio do Eco: <b>${S.relogios.eco}/6</b> ·
         Relógio das alianças: <b>${S.relogios.aliancas}/4</b> ·
         Sigilo da missão: <b>${S.sigilo}/100</b></p></div>
    <div class="caixa"><h3>Ganhos e cicatrizes da sessão</h3>
      <p>+${g.xp} XP · +${g.ouro} peças de ouro${g.itens.length ? " · " + g.itens.join(", ") : ""}<br>
      ${h.nome}: ${nomeCarreira(h.carreira)} · ${h.xp} XP disponível para avanços ·
      Ferimentos ${h.ferimentos}/${h.ferimentosMax} · Destino ${h.destino}/${h.destinoMax}<br>
</p>
      <button class="btnGrande" id="btnFimAvancos" style="margin-top:1.4vmin">Gastar XP em avanços</button></div>
    <div class="caixa"><h3>Próxima sessão</h3>
      <p class="gancho">Sessão 2 — A estrada das pedras mudas: uma caravana parada, viajantes que
      esqueceram a rota e um marco de pedra que repete a última promessa de quem se aproxima.
      (Em construção — a estrada para Eregion abre na próxima atualização.)</p></div>`;
  $("#btnFimAvancos").addEventListener("click", () => { montarFicha(); mostrarTela("telaFicha"); });
  if (!revisao) atualizarBotaoContinuar();
}

/* ==========================================================================
   ETAPA 2 (futuro, ainda inacessível na Etapa 1) — COMBATE BRUTAL d100 — layout da imagem (iniciativa em retratos, grupo à
   esquerda, inimigo grande no centro, minimapa, hotbar, Encerrar turno)
   Economia: 2 meias ações ou 1 ação completa por turno + 1 reação por rodada.
   ========================================================================== */
let C = null;

const LOCAIS = [
  { ate: 10, id: "cabeca", nome: "cabeça" },
  { ate: 20, id: "braco", nome: "braço direito" },
  { ate: 30, id: "braco", nome: "braço esquerdo" },
  { ate: 70, id: "tronco", nome: "tronco" },
  { ate: 85, id: "perna", nome: "perna direita" },
  { ate: 100, id: "perna", nome: "perna esquerda" }
];
function localDoGolpe(rolagem) {
  /* inverte os dígitos do d100: 37 vira 73, 100 vira 00→100 */
  const dezena = rolagem === 100 ? 0 : Math.floor(rolagem / 10);
  const unidade = rolagem % 10;
  let invertido = unidade * 10 + dezena;
  if (invertido === 0) invertido = 100;
  return LOCAIS.find((l) => invertido <= l.ate);
}

/* efeitos críticos originais, por gravidade, localização e tipo */
function efeitoCritico(nivel, local, tipo, nome) {
  const sabor = {
    corte: "o corte abre fundo e o sangue escurece o tecido",
    impacto: "o impacto estala osso e apaga o ar dos pulmões",
    perfuracao: "a ponta atravessa e sai do outro lado",
    energia: "o frio da sombra queima por dentro, sem deixar marca na pele"
  }[tipo] || "o golpe é feio de ver";
  if (nivel >= 9) return { texto: `${nome} cai e não se levanta: ${sabor}. É o fim.`, morte: true };
  if (nivel >= 7) return { texto: `${nome} desaba inconsciente: ${sabor}. Sem socorro, a Sombra cobra.`, inconsciente: true, sangrando: true };
  if (nivel >= 5) return { texto: `${nome} cambaleia, ${local.nome} arruinado(a): ${sabor}. Sangramento sério.`,
                            sangrando: true, membro: local.id, atordoado: true };
  if (nivel >= 3) return { texto: `${nome} grita e recua: ${sabor}. Sangrando e atordoado.`,
                            sangrando: true, atordoado: true };
  return { texto: `${nome} sente o golpe no(a) ${local.nome}: ${sabor}. Ainda de pé — por pouco.`,
           atordoado: nivel >= 2 };
}

function combatenteDe(base, tipo) {
  return {
    id: base.id, nome: base.nome, papel: base.papel, tipo, inicial: base.inicial,
    cor: base.cor || "#ff9a7a", variante: base.variante || 0,
    caracteristicas: Object.assign({}, base.caracteristicas),
    ferimentos: base.ferimentos, ferimentosMax: base.ferimentos,
    arma: base.arma, tipoDano: base.tipoDano,
    caracteristicaAtaque: base.caracteristicaAtaque,
    danoBonusTipo: base.danoBonusTipo, danoFixo: base.danoFixo || 0,
    armadura: Object.assign({}, base.armadura),
    destino: base.destino || 0, xp: base.xp || 0, fala: base.fala || "",
    critico: 0, atordoado: false, sangrando: false, inconsciente: false,
    membroFerido: null, reacaoUsada: false, cobertura: false, abalado: false
  };
}
function alvoAtaque(atacante, modificadores) {
  let alvo = atacante.caracteristicas[atacante.caracteristicaAtaque] + (modificadores || 0);
  if (atacante.membroFerido === "braco") alvo -= 20;
  if (atacante.abalado) alvo -= 10;
  return limitar(alvo, 5, 95);
}
function bonusDano(atacante) {
  let b = 0;
  if (atacante.danoBonusTipo === "forca") b = bonus(atacante.caracteristicas.forca);
  else if (atacante.danoBonusTipo === "vontade") b = bonus(atacante.caracteristicas.vontade);
  else if (atacante.danoBonusTipo === "fixo") b = atacante.danoFixo;
  if (atacante.id === "heroi" && (S.heroi.talentos || []).includes("maoPesada")) b += 1;
  return b;
}

function iniciarCombate(cena) {
  const carreira = carreiraDe(S.heroi);
  const heroiBase = {
    id: "heroi", nome: S.heroi.nome, papel: carreira.nome,
    inicial: S.heroi.nome.charAt(0).toUpperCase(), cor: "#e6c65a",
    caracteristicas: S.heroi.caracteristicas, ferimentos: S.heroi.ferimentos,
    arma: carreira.arma, tipoDano: carreira.tipoDano,
    caracteristicaAtaque: carreira.caracteristicaAtaque,
    danoBonusTipo: carreira.danoBonusTipo, danoFixo: carreira.danoFixo || 0,
    armadura: carreira.armadura, destino: S.heroi.destino
  };
  const grupo = [combatenteDe(heroiBase, "heroi")]
    .concat(D.companheiros.map((a) => combatenteDe(a, "aliado")));
  grupo[0].ferimentosMax = S.heroi.ferimentosMax;
  const inimigos = D.inimigosSessao1.map((e) => combatenteDe(e, "inimigo"));
  const sigiloBaixo = S.sigilo <= 40;
  if (sigiloBaixo) {
    inimigos[2].ferimentos += 4;
    inimigos[2].ferimentosMax += 4;
  }
  C = {
    combatentes: grupo.concat(inimigos),
    ordem: [], turnoIdx: 0, rodada: 1,
    alvoId: inimigos[0].id, aba: "comum",
    meias: 2, mira: 0, habilidadeUsada: false,
    ocupado: false, encerrado: null, dicaFinal: "", sigiloBaixo,
    resolverReacao: null
  };
  C.combatentes.forEach((c) => {
    c.iniciativa = rolarDado(10) + bonus(c.caracteristicas.agilidade);
  });
  C.ordem = C.combatentes.slice().sort((a, b) => b.iniciativa - a.iniciativa);

  mostrarTela("telaCombate");
  $("#combateCenario").innerHTML = cenarioSVG("patio");
  $("#registro").innerHTML = "";
  $("#reacaoCaixa").className = "";
  $("#btnEncerrar").innerHTML = "Encerrar<br>turno";
  tocarAudio(cena.audio);
  registrar(`⚔ <b>Combate no pátio de Valfenda!</b> Iniciativa (d10 + bônus de Agilidade): ` +
    C.ordem.map((c) => `${c.nome} ${c.iniciativa}`).join(" · "));
  if (sigiloBaixo)
    registrar(`<span class="ruim">Sigilo baixo (${S.sigilo}):</span> o Círculo sabia que você viria — a Sombra sussurrante veio mais forte.`);
  registrar(`Ataque padrão: <b>+10</b> no alvo. Dano 1d10 reduzido por Resistência + armadura. Ferimentos zerados viram Dano Crítico.`);
  C.turnoIdx = -1;
  renderCombate();
  testeDeMedo().then(() => { if (C && !C.encerrado) proximoTurno(); });
}

/* medo ao ver as sombras: Vontade, graus importam */
async function testeDeMedo() {
  const heroi = heroiC();
  let modificador = C.sigiloBaixo ? -10 : 0;
  if ((S.heroi.talentos || []).includes("coracaoFirme")) modificador += 10;
  const alvo = alvoCaracteristica(S.heroi, "vontade", modificador);
  const rolagem = rolarD100();
  const r = grausDe(rolagem, alvo);
  await mostrarD100(rolagem,
    `Medo das sombras · Vontade: tirou <b>${rolagem}</b> · alvo <b>${alvo}%</b> — ` +
    (r.sucesso ? "<b>firme</b>" : `<b>${r.graus} grau(s) de falha</b>`));
  if (r.sucesso) {
    registrar(`😤 ${heroi.nome} encara as sombras sem recuar (Vontade ${rolagem} ≤ ${alvo}%).`);
  } else {
    heroi.abalado = true;
    const linhas = aplicarEfeitos({ abalo: r.graus >= 3 ? 2 : 1 });
    registrar(`<span class="ruim">Medo!</span> ${heroi.nome} treme (Vontade ${rolagem} > ${alvo}%): ` +
      `−10 nos ataques na 1ª rodada. ` + linhas.map((l) => l.texto).join(" "));
    salvar();
  }
  renderCombate();
}

const combatente = (id) => C.combatentes.find((c) => c.id === id);
const vivo = (c) => !c.inconsciente && c.critico < 9 && !(c.tipo === "inimigo" && c.critico >= 6);
const atual = () => C.ordem[C.turnoIdx];
const heroiC = () => combatente("heroi");
const alvoC = () => combatente(C.alvoId);
const elementoDe = (c) => c.tipo === "inimigo" ? "inimigo-" + c.id : "grupo-" + c.id;

function registrar(html) {
  const reg = $("#registro");
  const div = document.createElement("div");
  div.innerHTML = html;
  reg.appendChild(div);
  while (reg.children.length > 6) reg.removeChild(reg.firstChild);
}
function flutuarTexto(elementoId, texto, classe) {
  const el = document.getElementById(elementoId);
  if (!el) return;
  const span = document.createElement("span");
  span.className = "danoFlutuante " + (classe || "");
  span.textContent = texto;
  el.appendChild(span);
  setTimeout(() => span.remove(), 1300);
}

function renderCombate() {
  if (!C) return;
  $("#iniciativa").innerHTML = C.ordem.map((c, i) => `
    <div class="iniRetrato ${c.tipo === "inimigo" ? "inimigo" : ""} ${i === C.turnoIdx ? "ativo" : ""} ${vivo(c) ? "" : "morto"}"
         title="${c.nome} · iniciativa ${c.iniciativa}">
      <div class="iniLetra" style="color:${c.cor}">${c.inicial}</div>
      <div class="iniPV">${Math.max(0, c.ferimentos)}/${c.ferimentosMax}</div>
    </div>`).join("");
  const vez = atual();
  $("#turnoRotulo").textContent = C.encerrado
    ? (C.encerrado === "vitoria" ? "Vitória!" : "Você caiu…")
    : `Rodada ${C.rodada} · turno de ${vez ? vez.nome : "—"} · Sigilo ${S.sigilo}`;

  $("#grupoEsquerda").innerHTML = C.combatentes.filter((c) => c.tipo !== "inimigo").map((c) => `
    <div class="grupoRetrato ${vez && vez.id === c.id ? "ativo" : ""} ${vivo(c) ? "" : "caido"}"
         id="grupo-${c.id}" style="position:relative">
      <div class="gLetra" style="color:${c.cor}">${c.inicial}</div>
      <div class="gNome">${c.nome}</div>
      <div class="gPV">${Math.max(0, c.ferimentos)}/${c.ferimentosMax} Fer.${c.critico ? " ☠" + c.critico : ""}</div>
      <div class="barraPVmini"><i style="width:${Math.max(0, (c.ferimentos / c.ferimentosMax) * 100)}%"></i></div>
    </div>`).join("");

  const inimigos = C.combatentes.filter((c) => c.tipo === "inimigo");
  const tamanhos = ["30vmin", "36vmin", "30vmin"];
  $("#inimigos").innerHTML = inimigos.map((c, i) => `
    <button class="inimigo flutuar ${C.alvoId === c.id && vivo(c) ? "alvo" : ""} ${vivo(c) ? "" : "morto"}"
            id="inimigo-${c.id}" data-alvo="${c.id}" ${vivo(c) ? "" : "disabled"}>
      ${sombraSVG(tamanhos[i] || "30vmin", c.variante)}
      <div class="sombraBase"></div>
      <div style="font-size:2vmin;color:#d8cbe8;text-shadow:0 1px 6px #000">${c.nome} · ${Math.max(0, c.ferimentos)}/${c.ferimentosMax} Fer.${c.critico ? " ☠" + c.critico : ""}</div>
    </button>`).join("");
  $$("[data-alvo]").forEach((b) => b.addEventListener("click", () => {
    C.alvoId = b.dataset.alvo;
    renderCombate();
  }));

  const alvo = alvoC();
  if (alvo && vivo(alvo)) {
    const pct = alvoAtaque(heroiC(), 10 + C.mira);
    $("#alvoNome").innerHTML = `${alvo.nome} <small>· ${alvo.arma} · armadura tronco ${alvo.armadura.tronco}</small>`;
    $("#alvoBarraCheia").style.width = Math.max(0, (alvo.ferimentos / alvo.ferimentosMax) * 100) + "%";
    $("#alvoInfo").innerHTML =
      `${Math.max(0, alvo.ferimentos)}/${alvo.ferimentosMax} Ferimentos` +
      (alvo.critico ? ` · Dano Crítico ${alvo.critico}` : "") +
      ` · seu ataque padrão acerta com <span class="pct">${pct}%</span>`;
  } else {
    $("#alvoNome").textContent = "";
    $("#alvoBarraCheia").style.width = "0%";
    $("#alvoInfo").textContent = "";
  }

  const foco = vez && vez.tipo !== "inimigo" ? vez : heroiC();
  $("#retratoCirculo").textContent = foco.inicial;
  $("#retratoCirculo").style.color = foco.cor;
  $("#retratoNome").textContent = foco.nome + " · " + foco.papel;
  $("#retratoPV").textContent =
    `${Math.max(0, foco.ferimentos)}/${foco.ferimentosMax} Ferimentos` +
    (foco.id === "heroi" ? ` · Destino ${S.heroi.destino}/${S.heroi.destinoMax}` : "") +
    (foco.cobertura ? " · em cobertura" : "") +
    (foco.sangrando ? " · sangrando" : "") +
    (foco.atordoado ? " · atordoado" : "");
  renderHotbar();
}

function renderHotbar() {
  if (!C) return;
  const vezDoHeroi = atual() && atual().id === "heroi" && !C.encerrado && !C.ocupado;
  const alvo = alvoC();
  const pctPadrao = alvo && vivo(alvo) ? alvoAtaque(heroiC(), 10 + C.mira) : 0;
  const pctDuplo = alvo && vivo(alvo) ? alvoAtaque(heroiC(), -10 + C.mira) : 0;
  const hab = carreiraDe(S.heroi).habilidade;
  const semMeia = C.meias < 1, semCompleta = C.meias < 2;
  const motivoMeia = semMeia ? "Sem meias ações neste turno" : "Aguarde o seu turno";
  const acoes = {
    comum: [
      { id: "atacar", nome: "⚔ Ataque padrão", tipo: "meiaT", tipoNome: "Meia ação · +10",
        desc: `${heroiC().arma} em ${alvo ? alvo.nome : "—"} · acerta com ${pctPadrao}%`,
        pode: vezDoHeroi && !semMeia && alvo && vivo(alvo), motivo: motivoMeia },
      { id: "duplo", nome: "⚔⚔ Ataque duplo", tipo: "completaT", tipoNome: "Ação completa · −10 cada",
        desc: `Dois golpes em ${alvo ? alvo.nome : "—"} · ${pctDuplo}% cada`,
        pode: vezDoHeroi && !semCompleta && alvo && vivo(alvo),
        motivo: semCompleta ? "Precisa da ação completa (2 meias)" : "Aguarde o seu turno" },
      { id: "mirar", nome: "◎ Mirar", tipo: "meiaT", tipoNome: "Meia ação",
        desc: C.mira >= 20 ? "Mira no máximo (+20)" : `+10 no próximo ataque (agora +${C.mira})`,
        pode: vezDoHeroi && !semMeia && C.mira < 20, motivo: C.mira >= 20 ? "Mira já está no máximo" : motivoMeia },
      { id: "cobertura", nome: "🛡 Cobertura / mover", tipo: "meiaT", tipoNome: "Meia ação",
        desc: "Inimigos têm −10 para acertar você; +10 na sua Esquiva",
        pode: vezDoHeroi && !semMeia && !heroiC().cobertura,
        motivo: heroiC().cobertura ? "Já está em cobertura" : motivoMeia }
    ],
    carreira: [
      { id: "habilidade", nome: "✦ " + hab.nome, tipo: "meiaT", tipoNome: "Carreira · 1× por combate",
        desc: hab.desc,
        pode: vezDoHeroi && !semMeia && !C.habilidadeUsada,
        motivo: C.habilidadeUsada ? "Já usada neste combate" : motivoMeia },
      { id: "destinoCura", nome: "✦ Destino: fôlego", tipo: "meiaT", tipoNome: "Meia ação · gasta Destino",
        desc: `Recupera 1d5 Ferimentos · Destino ${S.heroi.destino}/${S.heroi.destinoMax}`,
        pode: vezDoHeroi && !semMeia && S.heroi.destino > 0 && heroiC().ferimentos < heroiC().ferimentosMax,
        motivo: S.heroi.destino <= 0 ? "Sem Pontos de Destino" :
                (heroiC().ferimentos >= heroiC().ferimentosMax ? "Ferimentos cheios" : motivoMeia) }
    ],
    itens: [
      { id: "pocao", nome: "🧪 Poção de cura", tipo: "meiaT", tipoNome: "Meia ação",
        desc: `Recupera 1d10 Ferimentos · você tem ${S.heroi.pocoes}`,
        pode: vezDoHeroi && !semMeia && S.heroi.pocoes > 0 && heroiC().ferimentos < heroiC().ferimentosMax,
        motivo: S.heroi.pocoes <= 0 ? "Sem poções" :
                (heroiC().ferimentos >= heroiC().ferimentosMax ? "Ferimentos cheios" : motivoMeia) },
      { id: "fragmento", nome: "◉ Fragmento de pedra", tipo: "meiaT", tipoNome: "Item de missão",
        desc: "Três círculos entrelaçados. Está quente…",
        pode: false, motivo: "Ele não é uma arma — ainda" }
    ]
  };
  $("#hotbar").innerHTML = acoes[C.aba].map((a) => `
    <button class="acao" data-acao="${a.id}" ${a.pode ? "" : "disabled"}>
      <span class="aTipo ${a.tipo}">${a.tipoNome}</span>
      <span class="aNome">${a.nome}</span>
      <span class="aDesc">${a.pode ? a.desc : a.motivo}</span>
    </button>`).join("");
  $$("[data-acao]").forEach((b) => b.addEventListener("click", () => acaoHeroi(b.dataset.acao)));
  $$("#abas .aba").forEach((b) => b.classList.toggle("sel", b.dataset.aba === C.aba));

  const btnEnc = $("#btnEncerrar");
  if (C.encerrado) {
    btnEnc.disabled = false;
    btnEnc.innerHTML = "Continuar";
    $("#acoesRestantes").textContent = C.encerrado === "vitoria" ? "O pátio está seguro" : "Valfenda cuida de você";
    $("#dicaCombate").textContent = C.dicaFinal || "";
  } else {
    btnEnc.disabled = !vezDoHeroi;
    btnEnc.innerHTML = "Encerrar<br>turno";
    $("#acoesRestantes").textContent =
      `Meias ações: ${"●".repeat(C.meias)}${"○".repeat(2 - C.meias)} · Reação ${heroiC().reacaoUsada ? "○" : "●"}`;
    $("#dicaCombate").textContent = vezDoHeroi
      ? "Toque numa sombra para mirar. O % na placa é o alvo do seu d100 (tire igual ou abaixo)."
      : (atual() ? `Turno de ${atual().nome}…` : "");
  }
}
$$("#abas .aba").forEach((b) => b.addEventListener("click", () => { if (C) { C.aba = b.dataset.aba; renderHotbar(); } }));
$("#btnEncerrar").addEventListener("click", () => {
  if (!C) return;
  if (C.encerrado === "vitoria") { C = null; irParaCena("escolhaFinal"); }
  else if (C.encerrado === "derrota") { C = null; irParaCena("derrota"); }
  else if (atual() && atual().id === "heroi" && !C.ocupado) proximoTurno();
});

/* reação do herói: esquiva ou aparar (1 por rodada) */
function pedirReacao(atacante, rolagemAtaque) {
  return new Promise((resolve) => {
    const heroi = heroiC();
    const caixa = $("#reacaoCaixa");
    const alvoEsquiva = alvoPericia(S.heroi, "esquiva", heroi.cobertura ? 10 : 0).alvo;
    const alvoAparar = limitar(heroi.caracteristicas.armas +
      ((S.heroi.talentos || []).includes("reflexos") ? 10 : 0), 5, 95);
    caixa.className = "mostrar";
    caixa.innerHTML =
      `<p>⚠ ${atacante.nome} acertou você (d100 ${rolagemAtaque})! Reação — 1 por rodada:</p>` +
      `<button class="btnDestino" id="reacaoEsquiva">🌀 Esquivar (alvo ${alvoEsquiva}%)</button>` +
      `<button class="btnDestino" id="reacaoAparar">⚔ Aparar (alvo ${alvoAparar}%)</button>` +
      `<button class="btnDestino" id="reacaoNao">Não reagir</button>`;
    const fechar = (valor) => { caixa.className = ""; caixa.innerHTML = ""; resolve(valor); };
    $("#reacaoEsquiva").addEventListener("click", () => fechar({ tipo: "esquiva", alvo: alvoEsquiva }));
    $("#reacaoAparar").addEventListener("click", () => fechar({ tipo: "aparar", alvo: alvoAparar }));
    $("#reacaoNao").addEventListener("click", () => fechar(null));
  });
}

/* aplica dano já reduzido; trata Ferimentos, crítico, morte e Destino */
async function aplicarDano(defensor, danoBruto, local, tipoDano, atacante) {
  const reducao = bonus(defensor.caracteristicas.resistencia) + (defensor.armadura[local.id] || 0);
  const dano = Math.max(0, danoBruto - reducao);
  if (dano === 0) {
    registrar(`O golpe no(a) ${local.nome} de ${defensor.nome} não passa: ` +
      `dano ${danoBruto} − (Resistência ${bonus(defensor.caracteristicas.resistencia)} + armadura ${defensor.armadura[local.id] || 0}) = <b>0</b>.`);
    flutuarTexto(elementoDe(defensor), "SEM DANO", "erro");
    await esperar(500);
    return false;
  }
  let textoCritico = "";
  if (dano > defensor.ferimentos) {
    const excesso = dano - defensor.ferimentos;
    defensor.ferimentos = 0;
    defensor.critico += excesso;
    const efeito = efeitoCritico(defensor.critico, local, tipoDano, defensor.nome);
    textoCritico = ` <span class="ruim">☠ Dano Crítico ${defensor.critico}: ${efeito.texto}</span>`;
    if (efeito.sangrando) defensor.sangrando = true;
    if (efeito.atordoado) defensor.atordoado = true;
    if (efeito.membro) defensor.membroFerido = efeito.membro;
    if (efeito.inconsciente) defensor.inconsciente = true;
    if (efeito.morte && defensor.tipo !== "heroi") defensor.inconsciente = true;
    if (efeito.morte && defensor.id === "heroi") {
      /* queimar Destino para escapar da morte */
      if (S.heroi.destinoMax > 0) {
        S.heroi.destinoMax -= 1;
        S.heroi.destino = Math.min(S.heroi.destino, S.heroi.destinoMax);
        defensor.ferimentos = 1;
        defensor.critico = 4;
        defensor.inconsciente = true;
        textoCritico += ` <b>✦ Você queima 1 Ponto de Destino para sempre</b> (máx. agora ${S.heroi.destinoMax}) ` +
          `e sobrevive, inconsciente. A Sombra marca o preço.`;
        aplicarEfeitos({ corrupcao: 2, abalo: 2 });
        salvar();
      } else {
        defensor.inconsciente = true;
        textoCritico += ` Sem Destino para queimar, Maereth e Barin arrastam você para dentro — por um fio.`;
      }
    }
  } else {
    defensor.ferimentos -= dano;
  }
  registrar(`${atacante.nome} fere ${defensor.nome} no(a) ${local.nome}: dano ${danoBruto} − ` +
    `(Resistência ${bonus(defensor.caracteristicas.resistencia)} + armadura ${defensor.armadura[local.id] || 0}) = ` +
    `<b>${dano} de dano</b> (${Math.max(0, defensor.ferimentos)}/${defensor.ferimentosMax} Ferimentos).${textoCritico}`);
  renderCombate();
  flutuarTexto(elementoDe(defensor), "-" + dano, defensor.critico ? "critico" : "");
  const el = document.getElementById(elementoDe(defensor));
  if (el && defensor.tipo === "inimigo") el.classList.add("atingido");
  if (defensor.id === "heroi") { S.heroi.ferimentos = Math.max(0, defensor.ferimentos); salvar(); }
  await esperar(700);
  return verificarFimCombate();
}

/* resolve um ataque d100 completo */
async function resolverAtaque(atacante, defensor, opcoes) {
  opcoes = opcoes || {};
  let modificador = opcoes.modificador || 0;
  if (defensor.id === "heroi" && heroiC().cobertura && atacante.tipo === "inimigo") modificador -= 10;
  const alvo = alvoAtaque(atacante, modificador);
  const rolagem = rolarD100();
  const r = grausDe(rolagem, alvo);
  const local = localDoGolpe(rolagem);
  if (atacante.id === "heroi") {
    await mostrarD100(rolagem,
      `${atacante.arma}: tirou <b>${rolagem}</b> · alvo <b>${alvo}%</b> — ` +
      (r.sucesso ? `<b>${r.graus} grau(s) de sucesso</b>, acerta o(a) ${local.nome}`
                 : `<b>${r.graus} grau(s) de falha</b>`));
  }
  if (!r.sucesso) {
    registrar(`${atacante.nome} ataca ${defensor.nome}: d100 ${rolagem} > alvo ${alvo}% — ` +
      `<span class="ruim">errou</span> (${r.graus} grau(s) de falha).`);
    flutuarTexto(elementoDe(defensor), "ERROU", "erro");
    await esperar(450);
    return false;
  }
  registrar(`${atacante.nome} acerta ${defensor.nome} no(a) <b>${local.nome}</b>: ` +
    `d100 ${rolagem} ≤ alvo ${alvo}% (${r.graus} grau(s) de sucesso).`);

  /* reação: herói escolhe; companheiros tentam esquivar sozinhos */
  if (defensor.id === "heroi" && !defensor.reacaoUsada && !defensor.atordoado && !C.encerrado) {
    const escolha = await pedirReacao(atacante, rolagem);
    if (escolha) {
      defensor.reacaoUsada = true;
      const rolReacao = rolarD100();
      const rr = grausDe(rolReacao, escolha.alvo);
      await mostrarD100(rolReacao,
        `${escolha.tipo === "esquiva" ? "Esquiva" : "Aparar"}: tirou <b>${rolReacao}</b> · alvo <b>${escolha.alvo}%</b> — ` +
        (rr.sucesso ? "<b>negou o golpe!</b>" : "<b>não bastou</b>"));
      if (rr.sucesso) {
        registrar(`🌀 ${defensor.nome} ${escolha.tipo === "esquiva" ? "esquiva" : "apara"} o golpe ` +
          `(d100 ${rolReacao} ≤ ${escolha.alvo}%). Sem dano.`);
        flutuarTexto(elementoDe(defensor), "NEGOU!", "cura");
        renderCombate();
        await esperar(500);
        return false;
      }
      registrar(`A reação falha (d100 ${rolReacao} > ${escolha.alvo}%). O golpe entra.`);
    }
  } else if (defensor.tipo === "aliado" && !defensor.reacaoUsada && !defensor.atordoado) {
    defensor.reacaoUsada = true;
    const alvoEsquiva = defensor.caracteristicas.agilidade + 10;
    const rolReacao = rolarD100();
    if (rolReacao <= alvoEsquiva) {
      registrar(`🌀 ${defensor.nome} esquiva (d100 ${rolReacao} ≤ ${alvoEsquiva}%). Sem dano.`);
      flutuarTexto(elementoDe(defensor), "ESQUIVOU", "cura");
      await esperar(450);
      return false;
    }
  }

  /* dano: 1d10 + bônus; 10 natural = fúria (confirma e rola outro d10) */
  let dadoDano = rolarDado(10);
  let danoBruto = dadoDano + bonusDano(atacante) + (opcoes.danoExtra || 0);
  if (dadoDano === 10) {
    const confirmacao = rolarD100();
    if (confirmacao <= alvo) {
      const extra = rolarDado(10);
      danoBruto += extra;
      registrar(`🔥 <b>Fúria do golpe!</b> Dano 10 natural confirmado (d100 ${confirmacao} ≤ ${alvo}%): +${extra} de dano.`);
    } else {
      registrar(`Dano 10 natural, mas a fúria não confirma (d100 ${confirmacao} > ${alvo}%).`);
    }
  }
  return aplicarDano(defensor, danoBruto, local, atacante.tipoDano, atacante);
}

function verificarFimCombate() {
  if (C.encerrado) return true;
  const inimigosVivos = C.combatentes.filter((c) => c.tipo === "inimigo" && vivo(c));
  if (!vivo(heroiC())) { encerrarCombate(false); return true; }
  if (inimigosVivos.length === 0) { encerrarCombate(true); return true; }
  if (!vivo(alvoC())) C.alvoId = inimigosVivos[0].id;
  return false;
}

function encerrarCombate(vitoria) {
  C.encerrado = vitoria ? "vitoria" : "derrota";
  const heroi = heroiC();
  S.heroi.ferimentos = Math.max(0, heroi.ferimentos);
  S.heroi.destino = Math.min(S.heroi.destino, S.heroi.destinoMax);
  if (vitoria) {
    const xp = C.combatentes.filter((c) => c.tipo === "inimigo")
      .reduce((soma, c) => soma + (c.xp || 0), 0);
    const ouro = rolarDado(10) + rolarDado(10) + 10;
    const item = "Broche de vigia de Valfenda";
    const linhas = aplicarEfeitos({
      xp, ouro, item, sigilo: -10,
      marca: "As sombras errantes foram dispersas no pátio de Valfenda — à vista de todos."
    });
    C.dicaFinal = "Saque: +" + xp + " XP · +" + ouro + " peças de ouro · " + item +
      ". O barulho custou Sigilo. Toque em Continuar.";
    registrar(`🏆 <b>Vitória!</b> Saque: +${xp} XP, +${ouro} peças de ouro e ${item}.`);
    linhas.forEach((l) => registrar((l.ruim ? "▼ " : "▲ ") + l.texto));
  } else {
    S.heroi.ferimentos = Math.max(1, Math.ceil(S.heroi.ferimentosMax / 3));
    C.dicaFinal = "O escuro fecha sobre você… e Valfenda o recolhe, remendado. Toque em Continuar.";
    registrar(`<span class="ruim">Você caiu.</span> Maereth e Barin seguram o pátio até os sinos tocarem.`);
  }
  salvar();
  renderCombate();
}

/* ações do herói (hotbar): meias ações e ação completa */
async function acaoHeroi(id) {
  if (!C || C.ocupado || C.encerrado || !atual() || atual().id !== "heroi") return;
  const heroi = heroiC();
  C.ocupado = true;
  renderHotbar();
  try {
    if (id === "atacar") {
      C.meias -= 1;
      const mod = 10 + C.mira;
      C.mira = 0;
      await resolverAtaque(heroi, alvoC(), { modificador: mod });
    } else if (id === "duplo") {
      C.meias -= 2;
      const mod = -10 + C.mira;
      C.mira = 0;
      registrar(`${heroi.nome} parte para o <b>ataque duplo</b> (−10 em cada golpe).`);
      const acabou = await resolverAtaque(heroi, alvoC(), { modificador: mod });
      if (!acabou && C && !C.encerrado && vivo(alvoC()))
        await resolverAtaque(heroi, alvoC(), { modificador: mod });
    } else if (id === "mirar") {
      C.meias -= 1;
      C.mira = Math.min(20, C.mira + 10);
      registrar(`◎ ${heroi.nome} mira com calma: <b>+${C.mira}</b> no próximo ataque.`);
    } else if (id === "cobertura") {
      C.meias -= 1;
      heroi.cobertura = true;
      registrar(`🛡 ${heroi.nome} se move para trás das lanternas e colunas: cobertura (−10 para acertarem você, +10 na Esquiva).`);
    } else if (id === "pocao") {
      C.meias -= 1;
      S.heroi.pocoes -= 1;
      const cura = rolarDado(10);
      heroi.ferimentos = Math.min(heroi.ferimentosMax, heroi.ferimentos + cura);
      if (heroi.ferimentos > 0) heroi.critico = Math.max(0, heroi.critico - 2);
      S.heroi.ferimentos = heroi.ferimentos;
      registrar(`🧪 ${heroi.nome} bebe uma poção de cura: <span class="bom">+${cura} Ferimentos</span> (${S.heroi.pocoes} restantes).`);
      salvar(); renderCombate();
      flutuarTexto("grupo-heroi", "+" + cura, "cura");
      await esperar(600);
    } else if (id === "destinoCura") {
      C.meias -= 1;
      S.heroi.destino -= 1;
      const cura = rolarDado(5);
      heroi.ferimentos = Math.min(heroi.ferimentosMax, heroi.ferimentos + cura);
      S.heroi.ferimentos = heroi.ferimentos;
      registrar(`✦ ${heroi.nome} gasta 1 Ponto de Destino e encontra fôlego: <span class="bom">+${cura} Ferimentos</span> ` +
        `(Destino ${S.heroi.destino}/${S.heroi.destinoMax}).`);
      salvar(); renderCombate();
      flutuarTexto("grupo-heroi", "+" + cura, "cura");
      await esperar(600);
    } else if (id === "habilidade") {
      C.meias -= 1;
      C.habilidadeUsada = true;
      const hab = carreiraDe(S.heroi).habilidade;
      registrar(`✦ <b>${hab.nome}!</b>`);
      if (hab.tipo === "danoExtra") {
        const mod = 10 + C.mira; C.mira = 0;
        await resolverAtaque(heroi, alvoC(), { modificador: mod, danoExtra: hab.valor });
      } else if (hab.tipo === "bonusAtaque") {
        const mod = 10 + hab.valor + C.mira; C.mira = 0;
        await resolverAtaque(heroi, alvoC(), { modificador: mod });
      } else if (hab.tipo === "area") {
        for (const inimigo of C.combatentes.filter((c) => c.tipo === "inimigo" && vivo(c))) {
          const danoBruto = rolarDado(10) + bonus(heroi.caracteristicas.vontade);
          registrar(`O clarão alcança ${inimigo.nome} sem teste de ataque.`);
          const acabou = await aplicarDano(inimigo, danoBruto,
            { id: "tronco", nome: "tronco" }, "energia", heroi);
          if (acabou) break;
        }
      } else if (hab.tipo === "cura") {
        const feridos = C.combatentes.filter((c) => c.tipo !== "inimigo" && vivo(c))
          .sort((a, b) => (a.ferimentos / a.ferimentosMax) - (b.ferimentos / b.ferimentosMax));
        const alvoCura = feridos[0] || heroi;
        const cura = rolarDado(10);
        alvoCura.ferimentos = Math.min(alvoCura.ferimentosMax, alvoCura.ferimentos + cura);
        alvoCura.critico = Math.max(0, alvoCura.critico - 2);
        if (alvoCura.id === "heroi") S.heroi.ferimentos = alvoCura.ferimentos;
        registrar(`✦ A palavra que restaura alcança ${alvoCura.nome}: <span class="bom">+${cura} Ferimentos</span>.`);
        salvar(); renderCombate();
        flutuarTexto(elementoDe(alvoCura), "+" + cura, "cura");
        await esperar(600);
      }
    }
  } finally {
    C.ocupado = false;
    if (C && !C.encerrado) renderCombate();
  }
}

/* turnos automáticos (companheiros e inimigos, mesmas regras) */
async function turnoAutomatico(c) {
  await esperar(900);
  if (!C || C.encerrado) return;
  if (c.tipo === "inimigo") {
    const alvos = C.combatentes.filter((x) => x.tipo !== "inimigo" && vivo(x));
    if (!alvos.length) return;
    const heroi = heroiC();
    const defensor = (vivo(heroi) && rolarDado(10) <= 4)
      ? heroi : alvos[rolarDado(alvos.length) - 1];
    await resolverAtaque(c, defensor, { modificador: 10 });
    /* segunda meia ação: a sombra ataca de novo se ainda houver alvo */
    if (C && !C.encerrado && vivo(c) && vivo(defensor) && rolarDado(10) <= 5) {
      registrar(`${c.nome} gira no escuro e ataca outra vez.`);
      await resolverAtaque(c, defensor, { modificador: 0 });
    }
  } else {
    const inimigos = C.combatentes.filter((x) => x.tipo === "inimigo" && vivo(x))
      .sort((a, b) => a.ferimentos - b.ferimentos);
    if (!inimigos.length) return;
    if (c.fala) {
      registrar(`${c.nome} avança: “${c.fala}”`);
      await esperar(450);
    }
    const acabou = await resolverAtaque(c, inimigos[0], { modificador: 10 });
    if (!acabou && C && !C.encerrado && vivo(c)) {
      const restantes = C.combatentes.filter((x) => x.tipo === "inimigo" && vivo(x))
        .sort((a, b) => a.ferimentos - b.ferimentos);
      if (restantes.length && rolarDado(10) <= 6)
        await resolverAtaque(c, restantes[0], { modificador: 0 });
    }
  }
  await esperar(500);
  if (C && !C.encerrado) proximoTurno();
}

async function proximoTurno() {
  if (!C || C.encerrado) return;
  let tentativas = 0;
  do {
    C.turnoIdx += 1;
    if (C.turnoIdx >= C.ordem.length) {
      C.turnoIdx = 0;
      C.rodada += 1;
      C.combatentes.forEach((c) => { c.reacaoUsada = false; });
      if (C.rodada === 2) heroiC().abalado = false;
    }
    tentativas += 1;
  } while (!vivo(atual()) && tentativas <= C.ordem.length * 2);
  const vez = atual();

  /* sangramento cobra no início do turno */
  if (vez.sangrando && vivo(vez)) {
    vez.critico += 1;
    registrar(`🩸 ${vez.nome} sangra: Dano Crítico sobe para ${vez.critico}.`);
    if (vez.critico >= 7 && vez.tipo !== "heroi") vez.inconsciente = true;
    if (verificarFimCombate()) { renderCombate(); return; }
  }
  if (vez.atordoado) {
    vez.atordoado = false;
    registrar(`💫 ${vez.nome} está atordoado e perde o turno.`);
    renderCombate();
    await esperar(800);
    if (C && !C.encerrado) proximoTurno();
    return;
  }
  if (vez.id === "heroi") {
    C.meias = 2;
    vez.cobertura = false;
    renderCombate();
  } else {
    renderCombate();
    turnoAutomatico(vez);
  }
}

/* ---------- início ---------- */
(function iniciar() {
  const capa = $("#capaFundo");
  if (window.CAPA_JOGO) capa.src = window.CAPA_JOGO;
  const save = carregarSave();
  if (save) S = save;
  atualizarBotoesSom();
  atualizarBotaoContinuar();
  mostrarTela("telaInicio");
})();

/* gancho de teste (balanceamento/automação) — não afeta o jogo */
window.JOGO_TESTE = {
  grausDe, localDoGolpe, alvoPericia, montarHeroi, rolarD100,
  estado: () => S, combate: () => C
};
