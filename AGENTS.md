# Mapa de Digimon World

Antes de iniciar qualquer trabalho de design, leia e siga `F:\Projetos\AGENTS.md`. As regras visuais deste projeto estão em `DESIGN.md`.

- Telas, regiões e ligações ficam em `src/data/world.ts`. As coordenadas são passos de grade.
- Objetivos, requisitos e rota ficam em `src/data/objectives.ts`. A ordem do array é a rota sugerida.
- `src/data/loot.json` é gerado por `scripts/build-data.mjs`. Não edite à mão.
- `src/data/moves.json` é gerado por `scripts/build-moves.mjs`. As regras do modo Golpes ficam em `src/lib/moves.ts`, a tela em `src/components/MovesPanel.tsx` e os estilos em `src/moves.css`.
- `src/data/evolutions.json` é gerado por `scripts/build-evolutions.mjs`. As regras do modo Evolução ficam em `src/lib/evolution.ts` (bebê e treinamento em `src/lib/young.ts`, com a tela em `src/components/YoungPanel.tsx`), a tela em `src/components/EvolutionPanel.tsx` e os estilos em `src/evolution.css`. Com alvo secreto, nenhum texto ou ícone pode mostrar quem está vindo.
- A árvore de evolução fica em `src/lib/tree.ts` (ligações e posições), `src/components/EvolutionTree.tsx` e no bloco "Árvore" de `src/evolution.css`. As ligações de Rookie em diante vêm de `evolutions.json`. Ovo, bebê, treinamento e eventos ficam em `tree.ts`. Os ovos são desenhados por `scripts/make-eggs.py`.
- O leitor de saves do Reloaded fica em `src/lib/save.ts`, o acompanhamento ao vivo em `src/lib/liveSave.ts`, a janela em `src/components/SaveImport.tsx` e os estilos em `src/save.css`. Não coloque o save de ninguém no repositório: o teste monta um próprio.
- Para testar sem tocar no progresso real de `localhost:5191`, use outro nome no mesmo servidor, como `http://teste.localhost:5191`.
- O que abre cada passagem é o último campo da ligação em `world.ts` (ids de objetivo ou PP). `src/lib/access.ts` calcula o que está aberto, a borda e o que fica sob a névoa.
- Sprites novos entram em `public/assets/digimon` ou `items` (16 px). Depois rode `python scripts/make-stickers.py` para gerar os contornos.
- Rode `npm test` depois de mudar dados. Ele falha se a rota travar, se uma linha cruzar uma tela, se faltar imagem ou se faltar tradução.
- O site existe em português do Brasil e em inglês. Todo texto novo entra nos dois idiomas:
  - Interface: `src/i18n/ui.ts`. Nos componentes, use `const { lang, ui } = useLang()`. Não escreva texto direto no componente.
  - Objetivos: blocos `pt` e `en` de cada item em `objectives.ts`, com os mesmos campos, passos e números. Leia com `objetivo[lang].name`.
  - Mapa: `t('português', 'inglês')` em `world.ts`, ou `same('Green Gym')` para nome do jogo igual nos dois. Leia com `tela.name[lang]`.
- Nomes de Digimon, itens e regiões ficam como no jogo em inglês. O inglês tem redação própria, sem copiar frases dos guias.
- O idioma escolhido fica em `lang`, na chave `dw1-map:v1`. Ids de objetivos, baús e telas não mudam: o progresso salvo depende deles.
