# As Sombras do Segundo Crepúsculo

Jogo web de RPG narrado, em português, para jogar no celular **na horizontal**.
Campanha original na Terra-média: 4 arcos, 15 sessões, investigação sombria. O Eco de Thûl
quer reunir o Coração de Namar, dividido em três selos — e no fim caberá ao
herói decidir: **destruir, restaurar ou transformar** o Coração.

> Material original de fã, inspirado no universo de Tolkien. A jogabilidade
> segue o modelo percentual de investigação sombria (d100), com textos,
> nomes e tabelas próprios desta campanha. Não é produto oficial.

## Como jogar

Abra o link do GitHub Pages no celular e vire o aparelho de lado.
Na tela inicial: **Continuar** (retoma de onde parou), **Novo jogo** (cria o
herói: nome, povo, origem e carreira), **Campanha** (mapa dos 4 arcos e das
15 sessões), **Diário** (marcas, facções, relógios) e **Ficha, pistas e
avanços** (características %, Destino, Corrupção, XP).

- A história é **narrada em voz** (botão ♪ liga/desliga, ↻ ouve de novo).
  A voz para nas escolhas — quem decide é você.
- Escolhas têm **custo visível** e consequência registrada no diário.
- **Sistema d100**: características em % (Habilidade com Armas/Tiro, Força,
  Resistência, Agilidade, Inteligência, Percepção, Vontade, Carisma).
  No teste, role d100 e tire **igual ou abaixo do alvo** (característica +
  treino + modificadores em passos de ±10). A cada 10 pontos de margem,
  +1 **Grau de Sucesso/Falha** — graus revelam mais pistas ou cobram mais caro.
- **Pontos de Destino** (2–3): rerolar um teste falho, +1 grau, recuperar
  Ferimentos — ou **queimar um para sempre** para escapar da morte.
- **Investigação é o coração**: quadro de pistas/provas, interrogatório e
  pesquisa por graus, e **Sigilo da missão** — método barulhento derruba o
  Sigilo e o Círculo do Véu passa a saber que você está vindo.
- **Corrupção da Sombra e Abalo** acumulam ao ouvir o Eco e ver horrores;
  a cada 10 pontos, uma marca nova no personagem.
- O combate mantém o visual da imagem de referência (iniciativa em retratos,
  grupo à esquerda, inimigo grande no centro, minimapa, hotbar, botão
  redondo **Encerrar turno**), mas as regras são as do d100: **2 meias ações
  ou 1 ação completa + 1 reação** (esquiva/aparar), ataque padrão **+10**,
  mirar, cobertura, **localização do golpe** pelos dígitos invertidos, dano
  1d10 reduzido por **Resistência + armadura**, **Ferimentos** e **Dano
  Crítico** progressivo por localização e tipo, teste de medo e fúria no
  dano 10 natural.
- **XP e avanços**: compre +5 de característica, +10 de perícia ou talentos
  na tela Ficha, já preparando a Sessão 2.
- O progresso salva sozinho no navegador do celular (localStorage).

**Estado atual — ETAPA 1 (por partes, como combinado):** tela inicial,
criação completa no sistema novo (nome, **personagem 2D em camadas** — pele,
cabelo, barba, olhos, roupa, capa, arma e armadura da carreira, com botão
aleatório —, povo, origem, carreira, 9 características percentuais,
perícias, Ferimentos, Pontos de Destino e ficha com retrato)
e a abertura jogável da Sessão 1 até o interrogatório do mensageiro: chegada
a Valfenda, o fragmento de três círculos, testes d100 com alvo em % e graus
de sucesso/falha, gastar Destino para rerolar, quadro de pistas e medidor de
Sigilo. A etapa termina na tela "Fim da Etapa 1", com salvamento funcionando
(Continuar retoma de onde parou).

**Próximas etapas planejadas:**
- **Etapa 2** — biblioteca de Elrond e o ataque das sombras: combate brutal
  d100 (meia ação/ação completa/reação, localização do golpe, dano crítico).
- **Etapa 3** — Corrupção da Sombra, Abalo e avanços compráveis com XP.
- **Etapa 4** — resto da Sessão 1 (escolha final) e a Sessão 2,
  "A estrada das pedras mudas". As Sessões 3–15 seguem mapeadas na Campanha.

## Como atualizar pelo celular (GitHub)

O jogo inteiro são **arquivos de texto** (HTML/JS/Markdown) — imagens e
áudios vão embutidos em base64 dentro dos `.js`. Por isso dá para editar tudo
pelo navegador do celular, sem computador:

1. Abra o repositório no GitHub pelo celular e entre no arquivo que quer mudar.
2. Toque no lápis (editar), faça a alteração e confirme em **Commit changes**.
3. O GitHub Pages publica sozinho a partir da branch `main` em ~1 minuto.
   É só recarregar o link do jogo: https://andreyfigueredo.github.io/sombras-do-segundo-crepusculo/

### Onde mexer para cada coisa

| Quero… | Arquivo |
|---|---|
| Mudar textos, cenas, escolhas, sessões, facções | `data.js` |
| Mudar regras, combate, telas | `game.js` |
| Mudar o visual (cores, tamanhos, layout) | `index.html` (blocos `<style>`) |
| Trocar a capa | `assets.js` (imagem em base64) |
| Trocar/adicionar narração | `audio.js` (áudios em base64) |

### Adicionar a próxima sessão

Em `data.js`, copie o bloco de cenas da Sessão 1, adapte os textos, ligue a
última cena da sessão anterior à primeira cena nova (campo `vai`) e marque a
sessão como `jogavel: true` na lista de arcos. Os comentários no topo do
`data.js` explicam o formato de cada cena, escolha, teste e efeito
(marca, facção, relógio do Eco, pista, sigilo, corrupção, abalo, XP, ouro, item).
Testes de cena usam `teste: { pericia, rotulo, modificador, dificuldade }`.

## Estrutura de arquivos

```
index.html                  o jogo (telas + visual)
data.js                     dados: arcos, sessões, facções, carreiras, pistas, cenas
game.js                     lógica d100: testes, graus, Destino, combate, salvamento v2
assets.js                   capa do jogo embutida em base64
audio.js                    narrações embutidas em base64 (carrega em 2º plano)
README.md                   este arquivo
bestiario.html              bestiário 3D (monstros por patente, heróis)
modelos3d.js                Imp/Puglin/Imp Sombrio em base64 (Quaternius, QAL)
heroi-*.js                  heróis 3D compostos, carga sob demanda
animacoes3d.js              clipes da Universal Animation Library (CC0)
three.module.min.js         three.js embutido (MIT) + GLTFLoader.js,
                            OrbitControls.js, BufferGeometryUtils.js
```

Sem fontes de internet e sem CDN (o three.js do bestiário vai embutido no
repositório): depois de carregado, o jogo funciona offline. Feito para caber na tela do celular na horizontal
(~800×360) e em telas maiores; em pé, mostra um aviso para virar o celular,
sem travar o jogo.

## Limpeza (regra do Andrey: descartar o que não for mais usado)

Auditoria em 2026-12-31: removidos os resquícios da v1 d20 que restavam no
CSS de `index.html` (dado d20 `#dado`, `.compraBtn`, `.acaoT`/`.bonusT`,
`.acao.armada`, `.aTipo.reacaoT`). A pasta não tinha zips nem temporários.
Mantidos de propósito, marcados como futuro no código: combate brutal d100
e cenas da Sessão 1 completa (Etapa 2+), talentos/avanços (Etapa 3) e as
9 narrações (todas referenciadas em `data.js`/`game.js`).

## Bestiário por patente (padrão visual único)

Botão **📖 Bestiário** na tela inicial abre `bestiario.html`: lista numerada de
monstros nas patentes I Sombra Menor → V Lorde Demônio e heróis por
raça/carreira, com modelo 3D giratório, animações parado/atacar/apanhar/morrer
e ficha d100. **Um único padrão visual**, aprovado pelo Andrey: os bonecos
Imp e Puglin do Bestiary (bem definidos e acabados). Modelos de outro padrão
(Ultimate Monsters e KayKit, usados numa primeira versão) foram descartados,
assim como a antiga página de Teste 3D.

- **Monstros:** só Imp e Puglin (e a variação Imp Sombrio), diferenciados por
  patente com escala crescente (1,15 → 3,15), cor, correntes/coleira de
  espinhos do próprio modelo e acessórios por código que seguem os ossos
  (chifres, ombreiras, capa, olhos brilhantes). Fonte: **Bestiary — Dungeon
  Monsters Kit** (Quaternius, parte gratuita Standard, licença **QAL v1.0**:
  uso gratuito no jogo, sem redistribuir os modelos soltos), em
  `modelos3d.js`, carregado sob demanda.
- **Heróis:** compostos no mesmo padrão e rig — corpo de **Universal Base
  Characters** (humano, CC0) ou **Characters: Fantasy Races** (elfo, QAL),
  vestido com **Modular Character Outfits: Fantasy** (trajes de patrulheiro e
  camponês, CC0) e arma do Bestiary (clava do Imp, porrete do Puglin como
  cajado). Arquivos `heroi-*.js` em base64, um por modelo, carregados só ao
  selecionar. Anão e hobbit são porte por escala (o kit gratuito não traz
  anão/hobbit); o Anão Guerreiro reaproveita o modelo do Humano Guerreiro.
- **Durnhelm, o Anão da Lanterna** (herói, Guardião das Ruínas): modelo
  **DURNHELM // The Gravefire Lanternkeeper, Atahan3D, CC BY 4.0
  (Sketchfab)**, otimizado para web e riggado com o esqueleto universal
  ajustado às proporções de anão, com animações parado/atacar/apanhar/morrer
  (retarget da Universal Animation Library) embutidas no GLB. Base64 em
  3 partes `heroi-durnhelm-anao-1/2/3.js`, carga sob demanda. É o padrão de
  detalhe aprovado pelo Andrey para as criações.
- **Animações:** Universal Animation Library (Quaternius, CC0) em
  `animacoes3d.js`; todos os modelos compartilham o mesmo rig humanoide.
- Visualizador com **three.js 0.170.0 embutido** (MIT), sem CDN.

### Trocar/adicionar modelos

1. Baixe da fonte oficial gratuita e confira a licença na página do pacote.
2. Otimize o GLB (texturas WebP, geometria enxugada) e converta para base64
   num arquivo `heroi-<id>.js` definindo `window.HEROI_MODELOS['<id>']`, ou
   adicione em `window.MODELOS_3D` no `modelos3d.js` para monstros.
3. Adicione a entrada numerada em `MONSTROS`/`HEROIS` no `bestiario.html`
   (patente/raça, cor, acessórios, ficha). Descarte o que sair de uso.
