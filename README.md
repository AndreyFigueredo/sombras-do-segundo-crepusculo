# As Sombras do Segundo Crepúsculo

Jogo web de RPG narrado, em português, para jogar no celular **na horizontal**.
Campanha original na Terra-média: 4 arcos, 15 sessões, níveis 1–12. O Eco de Thûl
quer reunir o Coração de Namar, dividido em três selos — e no fim caberá ao
herói decidir: **destruir, restaurar ou transformar** o Coração.

> Material original de fã, inspirado no universo de Tolkien e em Dungeons &
> Dragons. Não é produto oficial de nenhuma das duas marcas.

## Como jogar

Abra o link do GitHub Pages no celular e vire o aparelho de lado.
Na tela inicial: **Continuar** (retoma de onde parou), **Novo jogo** (cria o
herói: nome, povo e classe), **Campanha** (mapa dos 4 arcos e das 15 sessões)
e **Diário** (marcas do mundo, facções e relógios de ameaça).

- A história é **narrada em voz** (botão ♪ liga/desliga, ↻ ouve de novo).
  A voz para nas escolhas — quem decide é você.
- Escolhas têm **custo visível** e consequência registrada no diário.
- Testes usam **d20 + modificador contra CD**, com o dado na tela.
- O combate segue o modelo de Baldur's Gate 3: ordem de iniciativa em
  retratos no topo, grupo à esquerda, inimigo grande no centro com barra de
  PV e **% de chance de acerto**, minimapa circular, barra de ações
  (Comum/Classe/Itens) e botão redondo **Encerrar turno**.
  Por turno: 1 ação + 1 ação bônus (poção).
- O progresso salva sozinho no navegador do celular (localStorage).

**Estado atual:** Sessão 1 completa e jogável — “O mensageiro que não
lembrava” (Valfenda), com interrogatório, biblioteca, ataque de sombras no
pátio e a escolha final entre proteger o mensageiro ou perseguir o agente.
As Sessões 2–15 aparecem na tela Campanha como “em construção”.

## Como atualizar pelo celular (GitHub)

O jogo inteiro são **arquivos de texto** (HTML/JS/Markdown) — imagens e
áudios vão embutidos em base64 dentro dos `.js`. Por isso dá para editar tudo
pelo navegador do celular, sem computador:

1. Abra o repositório no GitHub pelo celular e entre no arquivo que quer mudar.
2. Toque no lápis (editar), faça a alteração e confirme em **Commit changes**.
3. O GitHub Actions publica sozinho no GitHub Pages em ~1 minuto
   (workflow em `.github/workflows/pages.yml`). É só recarregar o link do jogo.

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
(marca do mundo, facção, relógio do Eco, XP, ouro, item).

## Estrutura de arquivos

```
index.html                  o jogo (telas + visual)
data.js                     dados da campanha: arcos, sessões, facções, cenas
game.js                     lógica: cenas, testes, combate, salvamento
assets.js                   capa do jogo embutida em base64
audio.js                    narrações embutidas em base64 (carrega em 2º plano)
.github/workflows/pages.yml publicação automática no GitHub Pages
README.md                   este arquivo
```

Sem bibliotecas externas e sem fontes de internet: depois de carregado, o
jogo funciona offline. Feito para caber na tela do celular na horizontal
(~800×360) e em telas maiores; em pé, mostra um aviso para virar o celular,
sem travar o jogo.
