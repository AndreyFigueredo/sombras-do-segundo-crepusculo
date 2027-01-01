# Agentes do jogo — estrutura definida por Andrey (2026-12-31)

Foco atual: heróis e monstros e a animação de cada um. Sem história por enquanto
(a história antiga foi descartada; outra será criada depois). Jogabilidade:
d100 estilo Dark Heresy, mesma jogabilidade, tudo original.

## Núcleo (4 a 6 agentes)
- **Arquiteto / Tech Lead (Orquestrador)**: estrutura de pastas, stack
  (Three.js + GitHub Pages), padrões, quebra tarefas em entregas pequenas.
- **Game Designer**: regras d100, loop principal, economia, curva de
  dificuldade, documentação de mecânicas.
- **Programador (Gameplay / Sistemas)**: movimentação, combate, IA de
  inimigos, save, integração.
- **Arte / Assets (3D, UI/UX)**: modelos no padrão Durnhelm (detalhe AAA
  estilizado, nada tipo Roblox), rig e animação de cada herói/monstro,
  texturas, interface.
- **QA / Revisor (Crítico de Design)**: testes, bugs de regressão, audita
  decisões contra viés de confirmação. Sempre separado de quem escreveu.

## Extras quando precisar (até ~7)
- **Áudio / Narrativa**: diálogos, lore, trilha/efeitos (voz Modelo 1).
- **Build / DevOps / Performance**: publicação Pages, otimização de peso
  dos modelos, frame time no celular.

## Regras práticas
- Isolamento de contexto: revisor separado do autor.
- Contratos claros: escopo fechado por agente + fonte da verdade
  (este arquivo + BIBLIOTECA.md + ficha de cada modelo).
- Humano no loop: Andrey valida jogabilidade e feeling na mão; cada etapa
  só avança com aprovação dele. Testar antes de entregar.
- REGRA (Andrey, 2026-12-31): sempre pedir pra alguém revisar depois que
  estiver pronto, pra não ter erros — toda entrega passa por QA/Revisor
  separado do autor antes de ir pro Andrey, sem exceção.
- Descartar o que não for mais usado. Sem pagar por modelos/ferramentas.
- Modelo tem que ter movimento: parado, atacar, apanhar, morrer.
