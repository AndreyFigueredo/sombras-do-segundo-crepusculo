/* ============================================================================
   AS SOMBRAS DO SEGUNDO CREPÚSCULO — lógica do jogo
   Dados da campanha: data.js · Capa: assets.js · Narração: audio.js
   Sem bibliotecas externas: funciona offline e no GitHub Pages.
   ============================================================================ */
"use strict";
const D = window.DADOS;
const $ = (s) => document.querySelector(s);
const $$ = (s) => Array.from(document.querySelectorAll(s));
const NOMES_ATRIBUTO = { for: "Força", des: "Destreza", con: "Constituição",
                         int: "Inteligência", sab: "Sabedoria", car: "Carisma" };

/* ---------- dados (rolagem justa, sem viés) ---------- */
function rolarDado(lados) {
  const buf = new Uint32Array(1);
  const limite = Math.floor(4294967296 / lados) * lados;
  let v;
  do { crypto.getRandomValues(buf); v = buf[0]; } while (v >= limite);
  return (v % lados) + 1;
}
function rolar(n, lados) { let t = 0; for (let i = 0; i < n; i++) t += rolarDado(lados); return t; }
const sinal = (n) => (n >= 0 ? "+" + n : "" + n);
const esperar = (ms) => new Promise((r) => setTimeout(r, ms));

/* ---------- estado do jogo + salvamento ---------- */
const CHAVE_SAVE = "sombras-segundo-crepusculo-v1";
let S = null; // estado atual

function novoEstado(heroi) {
  return {
    versao: 1,
    heroi: heroi,                       // {nome,povo,classe,atributos,pv,pvMax,ca,nivel,xp,ouro,pocoes,inventario}
    cena: "chegada",
    sessaoAtual: 1,
    sessaoConcluida: false,
    marcas: [],                          // marcas do mundo (frases)
    decisoes: [],                        // decisões registradas
    faccoes: D.faccoes.map((f) => ({ id: f.id, nome: f.nome, poder: f.poder, atitude: f.atitude })),
    relogios: { eco: 0, aliancas: 0 },   // Eco 0–6 · Alianças 0–4
    ganhosSessao: { xp: 0, ouro: 0, itens: [] },
    somLigado: true,
    atualizadoEm: Date.now()
  };
}
function salvar() {
  if (!S) return;
  S.atualizadoEm = Date.now();
  try { localStorage.setItem(CHAVE_SAVE, JSON.stringify(S)); } catch (e) { /* sem espaço: segue o jogo */ }
  atualizarBotaoContinuar();
}
function carregarSave() {
  try {
    const bruto = localStorage.getItem(CHAVE_SAVE);
    return bruto ? JSON.parse(bruto) : null;
  } catch (e) { return null; }
}

/* ---------- narração (voz Modelo 1 — mestre grave) ---------- */
let audioAtual = null;
let audioCenaAtual = null;
let promessaAudios = null;
/* audio.js (~1,2 MB em base64) carrega em segundo plano, sem travar a abertura */
function carregarAudios() {
  if (window.AUDIOS) return Promise.resolve();
  if (!promessaAudios) {
    promessaAudios = new Promise((resolve) => {
      const script = document.createElement("script");
      script.src = "audio.js";
      script.onload = () => resolve();
      script.onerror = () => resolve(); // sem narração, o jogo segue igual
      document.body.appendChild(script);
    });
  }
  return promessaAudios;
}
let tokenAudio = 0;
function pararAudio() {
  tokenAudio += 1;
  if (audioAtual) { audioAtual.pause(); audioAtual = null; }
}
/* toca a narração; se passar "proximo", emenda a seguinte ao terminar
   (ex.: intro da campanha e depois a narração da primeira cena) */
function tocarAudio(id, proximo) {
  pararAudio();
  audioCenaAtual = proximo || id || null; // ↻ repete a narração da cena atual
  if (!id || !S || !S.somLigado) return;
  const meuToken = tokenAudio;
  carregarAudios().then(() => {
    if (tokenAudio !== meuToken || !S.somLigado) return; // cena mudou ou som desligado
    const fonte = (window.AUDIOS || {})[id];
    if (!fonte) return;
    audioAtual = new Audio(fonte);
    if (proximo) audioAtual.onended = () => tocarAudio(proximo);
    audioAtual.play().catch(() => { /* navegador pode exigir toque antes; botão ↻ resolve */ });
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

/* ---------- navegação de telas ---------- */
let telaAnterior = "telaInicio";
function mostrarTela(id) {
  $$(".tela").forEach((t) => t.classList.toggle("ativa", t.id === id));
  if (id !== "telaDiario" && id !== "telaCampanha") telaAnterior = id;
  window.scrollTo(0, 0);
}
function voltar() {
  pararAudio();
  mostrarTela(telaAnterior === "telaCombate" ? "telaInicio" : telaAnterior);
  atualizarBotaoContinuar();
}
$$("[data-voltar]").forEach((b) => b.addEventListener("click", voltar));

/* ---------- tela inicial ---------- */
function atualizarBotaoContinuar() {
  const save = carregarSave();
  const btn = $("#btnContinuar");
  if (save && save.heroi) {
    btn.disabled = false;
    const onde = save.sessaoConcluida ? "Sessão 1 concluída"
      : "Sessão " + save.sessaoAtual + " em andamento";
    $("#continuarInfo").textContent =
      save.heroi.nome + " · " + nomeClasse(save.heroi.classe) + " nível " + save.heroi.nivel + " · " + onde;
  } else {
    btn.disabled = true;
    $("#continuarInfo").textContent = "nenhum jogo salvo ainda";
  }
}
function nomeClasse(id) { const c = D.classes.find((x) => x.id === id); return c ? c.nome : id; }
function nomePovo(id) { const p = D.povos.find((x) => x.id === id); return p ? p.nome : id; }

$("#btnContinuar").addEventListener("click", () => {
  const save = carregarSave();
  if (!save) return;
  S = save;
  atualizarBotoesSom();
  if (S.sessaoConcluida) mostrarFimDeSessao(true);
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
$("#btnSomInicio").addEventListener("click", alternarSom);
$("#btnSomCena").addEventListener("click", alternarSom);
$("#btnOuvir").addEventListener("click", () => { if (audioCenaAtual) tocarAudio(audioCenaAtual); });
$("#btnDiarioCena").addEventListener("click", () => { montarDiario(); mostrarTela("telaDiario"); });
$("#btnMenuCena").addEventListener("click", () => { pararAudio(); salvar(); mostrarTela("telaInicio"); });
$("#btnFimMenu").addEventListener("click", () => { pararAudio(); mostrarTela("telaInicio"); atualizarBotaoContinuar(); });
$("#btnFimCampanha").addEventListener("click", () => { montarCampanha(); mostrarTela("telaCampanha"); });

/* ---------- tela da campanha (4 arcos, 15 sessões) ---------- */
function montarCampanha() {
  const save = carregarSave();
  const concluida = save && save.sessaoConcluida;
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
              ? `<div class="estado ok">${concluida ? "✓ concluída — pode rejogar" : "▶ jogável agora"}</div>
                 <button data-jogar-sessao="${s.n}">${save && save.heroi && !concluida ? "Continuar" : "Jogar"}</button>`
              : `<div class="estado construcao">⚒ em construção</div>`}
          </div>`).join("")}
      </div>
    </div>`).join("");
  $$("[data-jogar-sessao]").forEach((b) => b.addEventListener("click", () => {
    const sv = carregarSave();
    if (sv && sv.heroi && !sv.sessaoConcluida) { S = sv; atualizarBotoesSom(); irParaCena(S.cena); }
    else if (sv && sv.heroi && sv.sessaoConcluida) {
      if (confirm("Rejogar a Sessão 1 com " + sv.heroi.nome + "? O progresso da sessão recomeça.")) {
        const heroi = sv.heroi;
        heroi.pv = heroi.pvMax;
        S = novoEstado(heroi);
        salvar(); atualizarBotoesSom(); tocarAudio("intro", "chegada"); irParaCena("chegada", true);
      }
    } else { prepararCriacao(); mostrarTela("telaCriacao"); }
  }));
}

/* ---------- criação de personagem ---------- */
let criacao = { povo: "homem", classe: "guerreiro" };
function atributosFinais(povoId, classeId) {
  const base = Object.assign({}, D.atributosBase[classeId]);
  const povo = D.povos.find((p) => p.id === povoId);
  Object.entries(povo.bonus).forEach(([k, v]) => { base[k] += v; });
  return base;
}
function prepararCriacao() {
  $("#cartoesPovos").innerHTML = D.povos.map((p) => `
    <button class="cartao ${criacao.povo === p.id ? "sel" : ""}" data-povo="${p.id}">
      <div class="cnome">${p.nome}</div><div class="cdesc">${p.desc}</div>
    </button>`).join("");
  $("#cartoesClasses").innerHTML = D.classes.map((c) => `
    <button class="cartao ${criacao.classe === c.id ? "sel" : ""}" data-classe="${c.id}">
      <div class="cnome">${c.nome}</div><div class="cdesc">${c.desc}</div>
      <div class="cstats">PV ${c.pv} · CA ${c.ca} · ${c.arma} ${c.dano[0]}d${c.dano[1]}<br>
      Habilidade: <b>${c.habilidade.nome}</b></div>
    </button>`).join("");
  $$("[data-povo]").forEach((b) => b.addEventListener("click", () => { criacao.povo = b.dataset.povo; prepararCriacao(); }));
  $$("[data-classe]").forEach((b) => b.addEventListener("click", () => { criacao.classe = b.dataset.classe; prepararCriacao(); }));
  atualizarResumoHeroi();
}
function atualizarResumoHeroi() {
  const nome = ($("#nomeHeroi").value || "").trim() || "Herói sem nome";
  const classe = D.classes.find((c) => c.id === criacao.classe);
  const atr = atributosFinais(criacao.povo, criacao.classe);
  const mods = Object.keys(NOMES_ATRIBUTO)
    .map((k) => NOMES_ATRIBUTO[k].slice(0, 3).toUpperCase() + " " + sinal(atr[k])).join(" · ");
  $("#resumoHeroi").innerHTML =
    `<b style="color:#ffe9a8">${nome}</b>, ${nomePovo(criacao.povo).toLowerCase()} ${classe.nome.toLowerCase()} nível 1<br>` +
    `PV ${classe.pv} · CA ${classe.ca} · ${classe.arma} (${classe.dano[0]}d${classe.dano[1]} ${sinal(atr[classe.atributo])}) · ` +
    `Habilidade: ${classe.habilidade.nome}<br><span style="color:#b7a67e">${mods}</span><br>` +
    `<span style="color:#b7a67e">Grupo: Maereth, escriba élfica · Barin, guerreiro anão · 2 poções de cura</span>`;
  $("#btnComecar").disabled = !($("#nomeHeroi").value || "").trim();
}
$("#nomeHeroi").addEventListener("input", atualizarResumoHeroi);
$("#btnComecar").addEventListener("click", () => {
  const nome = ($("#nomeHeroi").value || "").trim();
  if (!nome) return;
  const classe = D.classes.find((c) => c.id === criacao.classe);
  const heroi = {
    nome: nome, povo: criacao.povo, classe: criacao.classe,
    atributos: atributosFinais(criacao.povo, criacao.classe),
    pv: classe.pv, pvMax: classe.pv, ca: classe.ca,
    nivel: 1, xp: 0, ouro: 15, pocoes: 2,
    inventario: ["Fragmento de pedra (três círculos)", "Mochila de viagem"]
  };
  S = novoEstado(heroi);
  salvar();
  atualizarBotoesSom();
  tocarAudio("intro", "chegada"); // abertura emenda na 1ª cena; para nas escolhas
  irParaCena("chegada", true);   // mantém a intro tocando na primeira cena
});

/* ---------- diário / marcas do mundo ---------- */
function montarDiario() {
  const estado = S && S.heroi ? S : carregarSave();
  const caixa = $("#diarioConteudo");
  if (!estado || !estado.heroi) {
    caixa.innerHTML = `<div class="caixa"><h3>Nenhum herói ainda</h3>
      <p>Comece um novo jogo: as suas decisões, facções e relógios de ameaça aparecerão aqui.</p></div>`;
    return;
  }
  const h = estado.heroi;
  const relogio = (atual, max) => `<div class="relogio">` +
    Array.from({ length: max }, (_, i) => `<span class="${i < atual ? "cheio" : ""}"></span>`).join("") + `</div>`;
  caixa.innerHTML = `
    <div class="caixa"><h3>${h.nome}</h3>
      <p>${nomePovo(h.povo)} ${nomeClasse(h.classe).toLowerCase()} · nível ${h.nivel}<br>
      PV ${h.pv}/${h.pvMax} · CA ${h.ca} · XP ${h.xp} · ${h.ouro} peças de ouro · ${h.pocoes} poções</p>
      <p style="margin-top:1vmin"><b style="color:#ffe9a8">Inventário</b></p>
      <ul>${h.inventario.map((i) => `<li>${i}</li>`).join("")}</ul>
    </div>
    <div class="caixa"><h3>Relógios de ameaça</h3>
      <p>Relógio do Eco — ${estado.relogios.eco}/6</p>${relogio(estado.relogios.eco, 6)}
      <p>Relógio das alianças — ${estado.relogios.aliancas}/4</p>${relogio(estado.relogios.aliancas, 4)}
      <p style="color:#9c8c64;font-style:italic">Eco em 3: sonhos compartilhados. Em 5: o Eco controla
      uma região. Em 6: o ritual final começa com vantagem para ele.</p>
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

/* sombra errante desenhada em SVG (arte original, sem usar o BG3) */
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

/* ---------- efeitos das escolhas (marcas, facções, relógios) ---------- */
function aplicarEfeitos(efeitos) {
  const linhas = [];
  if (!efeitos) return linhas;
  const aplicarFaccao = (f) => {
    if (!f) return;
    const fac = S.faccoes.find((x) => x.id === f[0]);
    if (!fac) return;
    if (f[1]) {
      fac.poder = Math.max(1, Math.min(5, fac.poder + f[1]));
      linhas.push({ texto: fac.nome + ": Poder " + (f[1] > 0 ? "+" : "") + f[1] + " (agora " + fac.poder + "/5)",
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
    S.relogios.eco = Math.max(0, Math.min(6, S.relogios.eco + efeitos.eco));
    linhas.push({ texto: "Relógio do Eco: " + S.relogios.eco + "/6", ruim: efeitos.eco > 0 });
  }
  if (efeitos.aliancas) {
    S.relogios.aliancas = Math.max(0, Math.min(4, S.relogios.aliancas + efeitos.aliancas));
    linhas.push({ texto: "Relógio das alianças: " + S.relogios.aliancas + "/4", ruim: efeitos.aliancas > 0 });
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
  if (efeitos.marca) {
    S.marcas.push(efeitos.marca);
    linhas.push({ texto: "✎ Marca do mundo registrada no diário", ruim: false });
  }
  return linhas;
}

/* ---------- dado d20 animado ---------- */
async function mostrarDado(valor, legenda) {
  const caixa = $("#dadoCaixa"), dado = $("#dado"), face = $("#dadoFace");
  caixa.classList.add("mostrar");
  dado.classList.remove("rolando");
  void dado.offsetWidth;
  dado.classList.add("rolando");
  const giro = setInterval(() => { face.textContent = rolarDado(20); }, 55);
  await esperar(560);
  clearInterval(giro);
  face.textContent = valor;
  $("#dadoLegenda").innerHTML = legenda || "";
  await esperar(950);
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
  $("#cenaTexto").innerHTML = cena.texto.map((p) =>
    `<p class="${p.trim().startsWith("—") ? "fala" : ""}">${textoComNome(p)}</p>`).join("");
  $("#resultadoTeste").style.display = "none";
  $("#resultadoTeste").innerHTML = "";
  const caixaEscolhas = $("#cenaEscolhas");
  caixaEscolhas.innerHTML = "";
  if (cena.fimSessao) {
    const btn = document.createElement("button");
    btn.className = "escolha";
    btn.innerHTML = "Ver o resumo da sessão<span class='custo'>Decisão, consequências, facções, relógios e saque.</span>";
    btn.addEventListener("click", () => concluirSessao());
    caixaEscolhas.appendChild(btn);
  }
  (cena.escolhas || []).forEach((escolha) => {
    const btn = document.createElement("button");
    btn.className = "escolha";
    const tag = escolha.teste
      ? `<span class="testeTag">🎲 ${escolha.teste.rotulo} · CD ${escolha.teste.cd}</span>` : "";
    btn.innerHTML = textoComNome(escolha.texto) + tag +
      (escolha.custo ? `<span class="custo">${escolha.custo}</span>` : "");
    btn.addEventListener("click", () => resolverEscolha(escolha, btn));
    caixaEscolhas.appendChild(btn);
  });
  $("#cenaCaixa").scrollTop = 0;
  if (!manterAudio) tocarAudio(cena.audio);
  else audioCenaAtual = cena.audio;
}

async function resolverEscolha(escolha, btn) {
  pararAudio();                       // a voz para nas escolhas
  $$("#cenaEscolhas .escolha").forEach((b) => { b.disabled = true; b.style.opacity = ".45"; });
  btn.style.opacity = "1";
  S.decisoes.push(escolha.texto);

  if (escolha.teste) {
    const mod = S.heroi.atributos[escolha.teste.atributo] || 0;
    let dado = rolarDado(20);
    let notaSorte = "";
    if (S.heroi.povo === "hobbit" && dado === 1) {   // sorte hobbit: rerola o 1
      dado = rolarDado(20);
      notaSorte = " (sorte de hobbit: o 1 foi rerolado)";
    }
    const total = dado + mod;
    const sucesso = dado === 20 || (dado !== 1 && total >= escolha.teste.cd);
    await mostrarDado(dado,
      `${escolha.teste.rotulo}: ${dado} ${sinal(mod)} = <b>${total}</b> contra CD ${escolha.teste.cd}`);
    const desfecho = sucesso ? escolha.sucesso : escolha.falha;
    const linhas = aplicarEfeitos(desfecho.efeitos);
    salvar();
    const caixa = $("#resultadoTeste");
    caixa.style.display = "block";
    caixa.innerHTML =
      `<div class="rolagem">🎲 ${escolha.teste.rotulo}: <b>${dado}</b> ${sinal(mod)} (${NOMES_ATRIBUTO[escolha.teste.atributo]}) = <b>${total}</b> contra CD ${escolha.teste.cd} — ` +
      (sucesso ? `<span class="ok">SUCESSO</span>` : `<span class="falha">FALHA</span>`) + notaSorte + `</div>` +
      `<p>${textoComNome(desfecho.texto)}</p>` +
      (linhas.length ? `<div class="efeitosLista">${linhas.map((l) =>
        `<div class="${l.ruim ? "ruim" : ""}">${l.ruim ? "▼" : "▲"} ${l.texto}</div>`).join("")}</div>` : "") +
      `<button class="btnGrande" id="btnContinuarCena">Continuar</button>`;
    $("#cenaCaixa").scrollTop = $("#cenaCaixa").scrollHeight;
    $("#btnContinuarCena").addEventListener("click", () => irParaCena(desfecho.vai));
    return;
  }

  const linhas = aplicarEfeitos(escolha.efeitos);
  salvar();
  if (linhas.length && escolha.vai !== "combate") {
    const caixa = $("#resultadoTeste");
    caixa.style.display = "block";
    caixa.innerHTML =
      `<div class="efeitosLista">${linhas.map((l) =>
        `<div class="${l.ruim ? "ruim" : ""}">${l.ruim ? "▼" : "▲"} ${l.texto}</div>`).join("")}</div>` +
      `<button class="btnGrande" id="btnContinuarCena">Continuar</button>`;
    $("#cenaCaixa").scrollTop = $("#cenaCaixa").scrollHeight;
    $("#btnContinuarCena").addEventListener("click", () => irParaCena(escolha.vai));
  } else {
    irParaCena(escolha.vai);
  }
}

/* ---------- fim de sessão ---------- */
function concluirSessao() {
  S.sessaoConcluida = true;
  salvar();
  mostrarFimDeSessao(false);
}
function mostrarFimDeSessao(revisao) {
  pararAudio();
  mostrarTela("telaFim");
  const decisao = S.marcas[S.marcas.length - 1] || "A noite terminou em Valfenda.";
  const g = S.ganhosSessao;
  $("#fimConteudo").innerHTML = `
    <div class="caixa"><h3>A decisão da noite</h3><p>${decisao}</p></div>
    <div class="caixa"><h3>Consequências registradas</h3>
      <ul>${S.marcas.map((m) => `<li>${m}</li>`).join("")}</ul></div>
    <div class="caixa"><h3>Facções e relógios</h3>
      ${S.faccoes.map((f) => `<div class="faccaoLinha"><b>${f.nome}</b>
        <span>Poder ${f.poder}/5 · ${f.atitude}</span></div>`).join("")}
      <p style="margin-top:1.2vmin">Relógio do Eco: <b>${S.relogios.eco}/6</b> ·
         Relógio das alianças: <b>${S.relogios.aliancas}/4</b></p></div>
    <div class="caixa"><h3>Ganhos da sessão</h3>
      <p>+${g.xp} XP · +${g.ouro} peças de ouro${g.itens.length ? " · " + g.itens.join(", ") : ""}<br>
      ${S.heroi.nome}: nível ${S.heroi.nivel} · ${S.heroi.xp} XP no total · PV ${S.heroi.pv}/${S.heroi.pvMax}</p></div>
    <div class="caixa"><h3>Próxima sessão</h3>
      <p class="gancho">Sessão 2 — A estrada das pedras mudas: uma caravana parada, viajantes que
      esqueceram a rota e um marco de pedra que repete a última promessa de quem se aproxima.
      (Em construção — a estrada para Eregion abre na próxima atualização.)</p></div>`;
  if (!revisao) atualizarBotaoContinuar();
}

/* ==========================================================================
   COMBATE — modelo Baldur's Gate 3
   Iniciativa em retratos no topo · grupo à esquerda · inimigos grandes no
   centro com placa de alvo e % de acerto · minimapa circular · hotbar com
   abas Comum/Classe/Itens · botão redondo "Encerrar turno".
   Economia: 1 ação + 1 ação bônus (poção) por turno do herói.
   ========================================================================== */
let C = null; // estado do combate

function chanceAcerto(ataqueMod, caAlvo) {
  let acertos = 0;
  for (let r = 1; r <= 20; r++) {
    if (r === 20 || (r !== 1 && r + ataqueMod >= caAlvo)) acertos++;
  }
  return Math.round((acertos / 20) * 100);
}

function iniciarCombate(cena) {
  const classe = D.classes.find((c) => c.id === S.heroi.classe);
  const modAtaque = S.heroi.atributos[classe.atributo] + 2; // proficiência +2 (nível 1)
  const grupo = [{
    id: "heroi", nome: S.heroi.nome, papel: classe.nome, tipo: "heroi", nivel: S.heroi.nivel,
    pv: S.heroi.pv, pvMax: S.heroi.pvMax, ca: S.heroi.ca, ataque: modAtaque,
    dano: classe.dano, danoBonus: S.heroi.atributos[classe.atributo],
    arma: classe.arma, inicial: S.heroi.nome.charAt(0).toUpperCase(), cor: "#e6c65a"
  }].concat(D.companheiros.map((a) => ({
    id: a.id, nome: a.nome, papel: a.papel, tipo: "aliado", nivel: a.nivel,
    pv: a.pv, pvMax: a.pv, ca: a.ca, ataque: a.ataque, dano: a.dano,
    danoBonus: a.danoBonus, arma: a.arma, inicial: a.inicial, cor: a.cor
  })));
  const inimigos = D.inimigosSessao1.map((e, i) => ({
    id: e.id, nome: e.nome, papel: "Criatura do Eco", tipo: "inimigo", nivel: e.nivel,
    pv: e.pv, pvMax: e.pv, ca: e.ca, ataque: e.ataque, dano: e.dano,
    danoBonus: e.danoBonus, arma: "Toque gélido", inicial: "S", xp: e.xp, variante: i
  }));

  C = {
    combatentes: grupo.concat(inimigos),
    ordem: [], turnoIdx: 0, rodada: 1,
    alvoId: inimigos[0].id, aba: "comum",
    acaoUsada: false, bonusUsada: false, habilidadeUsada: false,
    esquivando: false, defesaBonus: 0,
    ocupado: false, encerrado: null, classe: classe
  };
  C.combatentes.forEach((c) => {
    // o grupo estava de armas na mão: +2 de iniciativa para herói e companheiros
    const modDes = c.id === "heroi" ? S.heroi.atributos.des + 2 : (c.tipo === "inimigo" ? 2 : 3);
    c.iniciativa = rolarDado(20) + modDes;
  });
  C.ordem = C.combatentes.slice().sort((a, b) => b.iniciativa - a.iniciativa);

  mostrarTela("telaCombate");
  $("#combateCenario").innerHTML = cenarioSVG("patio");
  $("#registro").innerHTML = "";
  $("#btnEncerrar").innerHTML = "Encerrar<br>turno";
  tocarAudio(cena.audio);
  registrar(`⚔ <b>Combate no pátio de Valfenda!</b> Iniciativa: ` +
    C.ordem.map((c) => `${c.nome} ${c.iniciativa}`).join(" · "));
  registrar(`As sombras vieram pelo fragmento. Proteja o mensageiro — segure o pátio!`);
  renderCombate();
  C.turnoIdx = -1;
  proximoTurno();
}

const combatente = (id) => C.combatentes.find((c) => c.id === id);
const vivo = (c) => c.pv > 0;
const atual = () => C.ordem[C.turnoIdx];
const heroiC = () => combatente("heroi");
const alvoC = () => combatente(C.alvoId);

function registrar(html) {
  const reg = $("#registro");
  const div = document.createElement("div");
  div.innerHTML = html;
  reg.appendChild(div);
  while (reg.children.length > 6) reg.removeChild(reg.firstChild);
}

function renderCombate() {
  /* iniciativa no topo */
  $("#iniciativa").innerHTML = C.ordem.map((c, i) => `
    <div class="iniRetrato ${c.tipo === "inimigo" ? "inimigo" : ""} ${i === C.turnoIdx ? "ativo" : ""} ${vivo(c) ? "" : "morto"}"
         title="${c.nome} · iniciativa ${c.iniciativa}">
      <div class="iniLetra" style="color:${c.cor || "#ff9a7a"}">${c.inicial}</div>
      <div class="iniPV">${Math.max(0, c.pv)}/${c.pvMax}</div>
    </div>`).join("");
  const vez = atual();
  $("#turnoRotulo").textContent = C.encerrado
    ? (C.encerrado === "vitoria" ? "Vitória!" : "Você caiu…")
    : `Rodada ${C.rodada} · turno de ${vez ? vez.nome : "—"}`;

  /* grupo à esquerda */
  $("#grupoEsquerda").innerHTML = C.combatentes.filter((c) => c.tipo !== "inimigo").map((c) => `
    <div class="grupoRetrato ${vez && vez.id === c.id ? "ativo" : ""} ${vivo(c) ? "" : "caido"}"
         id="grupo-${c.id}" style="position:relative">
      <div class="gLetra" style="color:${c.cor}">${c.inicial}</div>
      <div class="gNome">${c.nome}</div>
      <div class="gPV">${Math.max(0, c.pv)}/${c.pvMax} PV</div>
      <div class="barraPVmini"><i style="width:${Math.max(0, (c.pv / c.pvMax) * 100)}%"></i></div>
    </div>`).join("");

  /* inimigos grandes no centro */
  const vivos = C.combatentes.filter((c) => c.tipo === "inimigo");
  const tamanhos = ["30vmin", "36vmin", "30vmin"];
  $("#inimigos").innerHTML = vivos.map((c, i) => `
    <button class="inimigo flutuar ${C.alvoId === c.id && vivo(c) ? "alvo" : ""} ${vivo(c) ? "" : "morto"}"
            id="inimigo-${c.id}" data-alvo="${c.id}" ${vivo(c) ? "" : "disabled"}>
      ${sombraSVG(tamanhos[i] || "30vmin", c.variante)}
      <div class="sombraBase"></div>
      <div style="font-size:2vmin;color:#d8cbe8;text-shadow:0 1px 6px #000">${c.nome} · ${Math.max(0, c.pv)}/${c.pvMax}</div>
    </button>`).join("");
  $$("[data-alvo]").forEach((b) => b.addEventListener("click", () => {
    C.alvoId = b.dataset.alvo;
    renderCombate();
  }));

  /* placa do alvo */
  const alvo = alvoC();
  if (alvo && vivo(alvo)) {
    const pct = chanceAcerto(heroiC().ataque, alvo.ca);
    $("#alvoNome").innerHTML = `${alvo.nome} <small>· nível ${alvo.nivel} · CA ${alvo.ca}</small>`;
    $("#alvoBarraCheia").style.width = Math.max(0, (alvo.pv / alvo.pvMax) * 100) + "%";
    $("#alvoInfo").innerHTML =
      `${Math.max(0, alvo.pv)}/${alvo.pvMax} PV · chance de acertar com ${heroiC().arma}: <span class="pct">${pct}%</span>`;
  } else {
    $("#alvoNome").textContent = "";
    $("#alvoBarraCheia").style.width = "0%";
    $("#alvoInfo").textContent = "";
  }

  /* retrato do personagem ativo + hotbar */
  const foco = vez && vez.tipo !== "inimigo" ? vez : heroiC();
  $("#retratoCirculo").textContent = foco.inicial;
  $("#retratoCirculo").style.color = foco.cor || "#f4e9c8";
  $("#retratoNome").textContent = foco.nome + " · " + foco.papel;
  $("#retratoPV").textContent = `${Math.max(0, foco.pv)}/${foco.pvMax} PV · CA ${foco.ca}` +
    (foco.id === "heroi" && C.defesaBonus ? ` (+${C.defesaBonus} defendendo)` : "") +
    (foco.id === "heroi" && C.esquivando ? " · esquivando" : "");
  renderHotbar();
}

function renderHotbar() {
  const vezDoHeroi = atual() && atual().id === "heroi" && !C.encerrado && !C.ocupado;
  const alvo = alvoC();
  const pct = alvo && vivo(alvo) ? chanceAcerto(heroiC().ataque, alvo.ca) : 0;
  const hab = C.classe.habilidade;
  const acoes = {
    comum: [
      { id: "atacar", nome: "⚔ Atacar", tipo: "acaoT", tipoNome: "Ação",
        desc: `${heroiC().arma} em ${alvo ? alvo.nome : "—"} · ${pct}% de acerto`,
        pode: vezDoHeroi && !C.acaoUsada && alvo && vivo(alvo),
        motivo: C.acaoUsada ? "Ação já usada neste turno" : "Aguarde o seu turno" },
      { id: "esquiva", nome: "🌀 Esquiva", tipo: "acaoT", tipoNome: "Ação",
        desc: "Inimigos atacam você com desvantagem até o próximo turno",
        pode: vezDoHeroi && !C.acaoUsada,
        motivo: C.acaoUsada ? "Ação já usada neste turno" : "Aguarde o seu turno" },
      { id: "defender", nome: "🛡 Defender", tipo: "acaoT", tipoNome: "Ação",
        desc: "+2 de CA até o seu próximo turno",
        pode: vezDoHeroi && !C.acaoUsada,
        motivo: C.acaoUsada ? "Ação já usada neste turno" : "Aguarde o seu turno" }
    ],
    classe: [
      { id: "habilidade", nome: "✦ " + hab.nome, tipo: "acaoT", tipoNome: "Ação · " + C.classe.nome,
        desc: hab.desc,
        pode: vezDoHeroi && !C.acaoUsada && !C.habilidadeUsada,
        motivo: C.habilidadeUsada ? "Já usada neste combate" :
                (C.acaoUsada ? "Ação já usada neste turno" : "Aguarde o seu turno") }
    ],
    itens: [
      { id: "pocao", nome: "🧪 Poção de cura", tipo: "bonusT", tipoNome: "Ação bônus",
        desc: `Cura 2d4+2 PV · você tem ${S.heroi.pocoes}`,
        pode: vezDoHeroi && !C.bonusUsada && S.heroi.pocoes > 0 && heroiC().pv < heroiC().pvMax,
        motivo: S.heroi.pocoes <= 0 ? "Sem poções" :
                (heroiC().pv >= heroiC().pvMax ? "PV já está cheio" :
                (C.bonusUsada ? "Ação bônus já usada" : "Aguarde o seu turno")) },
      { id: "fragmento", nome: "◉ Fragmento de pedra", tipo: "bonusT", tipoNome: "Item de missão",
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
      `Ação ${C.acaoUsada ? "○" : "●"} · Bônus ${C.bonusUsada ? "○" : "●"}`;
    $("#dicaCombate").textContent = vezDoHeroi
      ? "Toque numa sombra para mirar. O % na placa é a sua chance de acertar."
      : (atual() ? `Turno de ${atual().nome}…` : "");
  }
}
$$("#abas .aba").forEach((b) => b.addEventListener("click", () => { C.aba = b.dataset.aba; renderHotbar(); }));
$("#btnEncerrar").addEventListener("click", () => {
  if (!C) return;
  if (C.encerrado === "vitoria") { C = null; irParaCena("escolhaFinal"); }
  else if (C.encerrado === "derrota") { C = null; irParaCena("derrota"); }
  else if (atual() && atual().id === "heroi" && !C.ocupado) proximoTurno();
});

function flutuarTexto(elementoId, texto, classe) {
  const el = document.getElementById(elementoId);
  if (!el) return;
  const span = document.createElement("span");
  span.className = "danoFlutuante " + (classe || "");
  span.textContent = texto;
  el.appendChild(span);
  setTimeout(() => span.remove(), 1300);
}
function elementoDe(c) { return c.tipo === "inimigo" ? "inimigo-" + c.id : "grupo-" + c.id; }

/* resolve um ataque; devolve true se o combate acabou */
async function resolverAtaque(atacante, defensor, opcoes) {
  opcoes = opcoes || {};
  let dado = rolarDado(20);
  let nota = "";
  if (opcoes.vantagem) {
    const d2 = rolarDado(20);
    nota = ` (vantagem: ${dado} e ${d2})`;
    dado = Math.max(dado, d2);
  }
  if (opcoes.desvantagem) {
    const d2 = rolarDado(20);
    nota = ` (desvantagem: ${dado} e ${d2})`;
    dado = Math.min(dado, d2);
  }
  if (atacante.id === "heroi" && S.heroi.povo === "hobbit" && dado === 1 && !opcoes.desvantagem) {
    dado = rolarDado(20);
    nota += " (sorte de hobbit)";
  }
  const caDefensor = defensor.ca + (defensor.id === "heroi" ? C.defesaBonus : 0);
  const total = dado + atacante.ataque;
  const critico = dado === 20;
  const erroCritico = dado === 1;
  const acertou = critico || (!erroCritico && total >= caDefensor);

  if (atacante.id === "heroi") {
    await mostrarDado(dado,
      `${atacante.arma}: ${dado} ${sinal(atacante.ataque)} = <b>${total}</b> contra CA ${caDefensor}` +
      (critico ? " — <b>CRÍTICO!</b>" : erroCritico ? " — erro crítico!" : ""));
  }
  if (!acertou) {
    registrar(`${atacante.nome} ataca ${defensor.nome}: 🎲 ${dado} ${sinal(atacante.ataque)} = ${total} ` +
      `contra CA ${caDefensor}${nota} — <span class="ruim">${erroCritico ? "erro crítico!" : "errou"}</span>`);
    flutuarTexto(elementoDe(defensor), erroCritico ? "ERRO CRÍTICO" : "ERROU", "erro");
    return false;
  }
  let dano = rolar(atacante.dano[0], atacante.dano[1]) + atacante.danoBonus + (opcoes.danoExtra || 0);
  if (critico) dano += rolar(atacante.dano[0], atacante.dano[1]); // crítico: dados dobrados
  dano = Math.max(1, dano);
  defensor.pv -= dano;
  registrar(`${atacante.nome} acerta ${defensor.nome} com ${atacante.arma}: 🎲 ${dado} ${sinal(atacante.ataque)} = ${total} ` +
    `contra CA ${caDefensor}${nota} — <b>${dano} de dano</b>${critico ? " <b>(CRÍTICO!)</b>" : ""}` +
    (defensor.pv <= 0 ? ` <span class="bom">${defensor.nome} caiu!</span>` : ""));
  renderCombate();
  flutuarTexto(elementoDe(defensor), "-" + dano, critico ? "critico" : "");
  const el = document.getElementById(elementoDe(defensor));
  if (el && defensor.tipo === "inimigo") { el.classList.add("atingido"); }
  await esperar(650);
  return verificarFimCombate();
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
  S.heroi.pv = Math.max(0, heroiC().pv);
  if (vitoria) {
    const xp = C.combatentes.filter((c) => c.tipo === "inimigo")
      .reduce((soma, c) => soma + (c.xp || 0), 0);
    const ouro = rolar(2, 6) + 10;
    const item = "Broche de vigia de Valfenda";
    const linhas = aplicarEfeitos({
      xp: xp, ouro: ouro, item: item,
      marca: "As sombras errantes foram dispersas no pátio de Valfenda."
    });
    C.dicaFinal = "Saque: +" + xp + " XP · +" + ouro + " peças de ouro · " + item + ". Toque em Continuar.";
    registrar(`🏆 <b>Vitória!</b> Saque: +${xp} XP, +${ouro} peças de ouro e ${item}.`);
    linhas.forEach((l) => registrar((l.ruim ? "▼ " : "▲ ") + l.texto));
  } else {
    S.heroi.pv = Math.ceil(S.heroi.pvMax / 2); // acorda em Valfenda, remendado
    C.dicaFinal = "O escuro fecha sobre você… e Valfenda o recolhe. Toque em Continuar.";
    registrar(`<span class="ruim">Você caiu.</span> Maereth e Barin seguram o pátio até os sinos tocarem.`);
  }
  salvar();
  renderCombate();
}

/* ações do herói (hotbar) */
async function acaoHeroi(id) {
  if (!C || C.ocupado || C.encerrado || !atual() || atual().id !== "heroi") return;
  const heroi = heroiC();
  C.ocupado = true;
  renderHotbar();
  try {
    if (id === "atacar") {
      C.acaoUsada = true;
      await resolverAtaque(heroi, alvoC());
    } else if (id === "esquiva") {
      C.acaoUsada = true; C.esquivando = true;
      registrar(`${heroi.nome} se move sem parar: inimigos atacam com <b>desvantagem</b>.`);
    } else if (id === "defender") {
      C.acaoUsada = true; C.defesaBonus = 2;
      registrar(`${heroi.nome} ergue a guarda: <b>+2 de CA</b> até o próximo turno.`);
    } else if (id === "pocao") {
      C.bonusUsada = true;
      S.heroi.pocoes -= 1;
      const cura = rolar(2, 4) + 2;
      heroi.pv = Math.min(heroi.pvMax, heroi.pv + cura);
      S.heroi.pv = heroi.pv;
      registrar(`🧪 ${heroi.nome} bebe uma poção de cura: <span class="bom">+${cura} PV</span> (${S.heroi.pocoes} restantes).`);
      salvar();
      renderCombate();
      flutuarTexto("grupo-heroi", "+" + cura, "cura");
      await esperar(600);
    } else if (id === "habilidade") {
      C.acaoUsada = true; C.habilidadeUsada = true;
      const hab = C.classe.habilidade;
      registrar(`✦ <b>${hab.nome}!</b>`);
      if (hab.tipo === "danoExtra") {
        await resolverAtaque(heroi, alvoC(), { danoExtra: hab.valor });
      } else if (hab.tipo === "vantagem") {
        await resolverAtaque(heroi, alvoC(), { vantagem: true });
      } else if (hab.tipo === "area") {
        for (const inimigo of C.combatentes.filter((c) => c.tipo === "inimigo" && vivo(c))) {
          const dano = rolar(hab.dados[0], hab.dados[1]);
          inimigo.pv -= dano;
          registrar(`A chama atinge ${inimigo.nome}: <b>${dano} de dano</b>` +
            (inimigo.pv <= 0 ? ` <span class="bom">${inimigo.nome} se desfez!</span>` : ""));
          renderCombate();
          flutuarTexto(elementoDe(inimigo), "-" + dano, "critico");
          await esperar(600);
          if (verificarFimCombate()) break;
        }
      } else if (hab.tipo === "cura") {
        const feridos = C.combatentes.filter((c) => c.tipo !== "inimigo" && vivo(c))
          .sort((a, b) => (a.pv / a.pvMax) - (b.pv / b.pvMax));
        const alvoCura = feridos[0] || heroi;
        const cura = rolar(hab.dados[0], hab.dados[1]) + hab.bonus;
        alvoCura.pv = Math.min(alvoCura.pvMax, alvoCura.pv + cura);
        if (alvoCura.id === "heroi") S.heroi.pv = alvoCura.pv;
        registrar(`✦ A palavra de cura alcança ${alvoCura.nome}: <span class="bom">+${cura} PV</span>.`);
        salvar();
        renderCombate();
        flutuarTexto(elementoDe(alvoCura), "+" + cura, "cura");
        await esperar(600);
      }
    }
  } finally {
    C.ocupado = false;
    if (C && !C.encerrado) renderCombate();
  }
}

/* turnos automáticos (companheiros e inimigos) */
async function turnoAutomatico(c) {
  await esperar(950);
  if (!C || C.encerrado) return;
  if (c.tipo === "inimigo") {
    const alvos = C.combatentes.filter((x) => x.tipo !== "inimigo" && vivo(x));
    if (!alvos.length) return;
    // a sombra prefere o herói (veio pelo fragmento), mas nem sempre
    const heroi = heroiC();
    const defensor = (vivo(heroi) && rolarDado(10) <= 4)
      ? heroi : alvos[rolarDado(alvos.length) - 1];
    await resolverAtaque(c, defensor,
      defensor.id === "heroi" && C.esquivando ? { desvantagem: true } : {});
  } else {
    const inimigos = C.combatentes.filter((x) => x.tipo === "inimigo" && vivo(x))
      .sort((a, b) => a.pv - b.pv);
    if (!inimigos.length) return;
    registrar(`${c.nome} avança: “${(D.companheiros.find((a) => a.id === c.id) || {}).fala || ""}”`);
    await esperar(500);
    await resolverAtaque(c, inimigos[0]);
  }
  await esperar(550);
  if (C && !C.encerrado) proximoTurno();
}

function proximoTurno() {
  if (!C || C.encerrado) return;
  let tentativas = 0;
  do {
    C.turnoIdx += 1;
    if (C.turnoIdx >= C.ordem.length) { C.turnoIdx = 0; C.rodada += 1; }
    tentativas += 1;
  } while (!vivo(atual()) && tentativas <= C.ordem.length * 2);
  const vez = atual();
  if (vez.id === "heroi") {
    C.acaoUsada = false;
    C.bonusUsada = false;
    C.esquivando = false;
    C.defesaBonus = 0;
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
