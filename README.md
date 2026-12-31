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
```

Sem bibliotecas externas e sem fontes de internet: depois de carregado, o
jogo funciona offline. Feito para caber na tela do celular na horizontal
(~800×360) e em telas maiores; em pé, mostra um aviso para virar o celular,
sem travar o jogo.
