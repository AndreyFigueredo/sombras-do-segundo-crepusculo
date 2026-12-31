# As Sombras do Segundo Crepúsculo — Heróis e Monstros

Recomeço decidido pelo Andrey em 2026-12-31: **foco primeiro só nos heróis
e monstros e na animação de cada um. Sem história por enquanto.** A parte
de história/jogo (Etapa 1) foi excluída do repositório
sem backup (decisão do Andrey).

Abra o link do GitHub Pages no celular: a página principal é **Heróis e
Monstros** (`index.html` / `bestiario.html`), com os **17 modelos** da
biblioteca — **7 heróis** (Durnhelm, Cavaleiro Leão, Patrulheiro Lobo,
General Lobo, Druida Elfo, Mago Elfo, Assassina Elfa Negra) e **10
monstros** (Imp das Ruínas, Cavaleiro Esqueleto, Chefe Esqueleto, Massa
de Carne Viva, Patrick, Guerreiro Lobisomem, Dragão, Esqueleto de Fogo,
Argus e **Skoll — monstro, não herói**).

**Todos os 17 estão animados**: parado / atacar / apanhar / morrer, com
botões na tela e girar/zoom arrastando. Patente/papel de cada um está
**[definir]**. Demo de combate em `demo-combate.html` (Skoll × Chefe
Esqueleto).

- Modelos em base64 dividido em partes `modelo-<slug>-N.js` (carga sob
  demanda); Durnhelm em `heroi-durnhelm-anao-1/2/3.js`; Imp em
  `modelos3d.js` com animações da Universal Animation Library (CC0).
- Padrão visual: detalhe estilo Durnhelm (AAA estilizado, textura pintada
  com desgaste). Nada tipo Roblox/blocado.
- **Durnhelm, o Anão da Lanterna**: DURNHELM // The Gravefire
  Lanternkeeper, Atahan3D, CC BY 4.0 (Sketchfab) — padrão de detalhe
  aprovado.
- Créditos CC BY: Skoll (Witsanu Superball), Massa de Carne Viva (Yury
  Misiyuk), Chefe Esqueleto (Vasian-Digital3D), Patrick (tamko_dmitry),
  Esqueleto de Fogo (Gojiram), Argus (Otherspectre). Druida/Mago Elfo CC0
  (noobozkurt). Tripo plano grátis (não comercial): Cavaleiro Esqueleto,
  Cavaleiro Leão, Patrulheiro/General Lobo, Assassina Elfa Negra.
  Alertas: Argus e Esqueleto de Fogo são assets de outros jogos; Patrick
  lembra personagem de desenho.
- Visualizador com **three.js 0.170.0 embutido** (MIT), sem CDN.
