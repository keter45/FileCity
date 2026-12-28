# Design

Direção: **File Island em plena luz do dia, com a cara da caixa japonesa do jogo.** Mar no azul pontilhado do logo, ilhas em pixel art, telas em formato de card colecionável e nuvens sobre o que ainda não abriu.

## Referências e o que cada uma decidiu

| Referência | Decisão |
| --- | --- |
| [Logo e capa japoneses, no Wikimon](https://wikimon.net/Digimon_World) | Azul pontilhado, contorno branco, lateral preta e vermelho. Viraram letreiro, mar, molduras e botão principal. |
| Card "Carddass" que vinha com o CD, na mesma página | Telas do mapa e drawer como cards: foto em cima, faixa com o nome e pontos em etiqueta amarela, no lugar do HP. |
| [taste-skill](https://github.com/leonxlnx/taste-skill) | Cor tirada do próprio material, abrir já dentro da tarefa, item em foco ao lado da ação. Sem gradiente, brilho, etiquetas em maiúsculas ou cartões arredondados. |
| [Veilmap](https://www.curseforge.com/wow/addons/veilmap) e [Moon's Interactive Map](https://foundryvtt.com/packages/moons-interactive-map) | Névoa que abre conforme o progresso e opção de tirar a névoa. |
| [NN/g, Progressive Disclosure](https://www.nngroup.com/articles/progressive-disclosure/) | Mostrar primeiro só o que dá para usar agora. O resto fica a um clique ("Sem névoa"). |
| [NN/g, Bottom Sheets](https://www.nngroup.com/articles/bottom-sheet/) | Drawer não modal: o mapa continua navegável. No celular vira folha inferior, com botão de fechar visível. |
| [NN/g, 10 heurísticas](https://www.nngroup.com/articles/ten-usability-heuristics/) | Progresso sempre visível, Desfazer em cada marcação, passagem fechada sempre diz o que falta. Voltar, Esc e X fecham o drawer. |
| [NN/g, Language Switchers](https://www.nngroup.com/articles/language-switching-ecommerce/) | Começar no idioma do navegador. Seletor no canto superior direito, e acima da dobra no celular. Cada idioma com o nome nele mesmo ("Português", "English"). |
| [NN/g, International B2B](https://www.nngroup.com/articles/international-b2b/) | Sem bandeiras: elas indicam países, e as duas línguas são faladas em vários. |
| [Baymard, Filter UI](https://baymard.com/blog/ecommerce-filter-ui) | Filtros sempre à vista e com estado claro. A barra também serve de legenda. |
| [NN/g, Modes](https://www.nngroup.com/articles/modes/) | Dois sinais claros do modo ativo: o seletor "Progresso / Golpes / Evolução" em vermelho e a troca de painel, marcadores e barra de filtros. |
| [Baymard, Applied Filters](https://baymard.com/blog/how-to-design-applied-filters) | Parceiro e golpe escolhidos ficam sempre visíveis no topo do painel, com "Trocar" e "Todos os golpes" para desfazer. |
| [Baymard, Split View](https://baymard.com/blog/accommodations-split-view) | Lista de inimigos e mapa lado a lado, mostrando sempre os mesmos lugares. |
| [NN/g, Calculator and Quiz Tools](https://www.nngroup.com/articles/recommendations-calculator/) | Modo Evolução: nenhum campo é obrigatório, só aparecem os que o Digimon usa, "Limpar tudo" recomeça e "Como o jogo decide" explica a conta. |
| [NN/g, Input Steppers](https://www.nngroup.com/articles/input-steppers/) | Botões − e + só em valores que mudam pouco (peso, falhas, golpes, vitórias). Status são digitados. |
| [Baymard, Slider Interfaces](https://baymard.com/blog/slider-interfaces) | Disciplina e felicidade têm barra, como no jogo, sempre com campo numérico ao lado. O resultado muda na hora. |
| [NN/g, Icon Usability](https://www.nngroup.com/articles/icon-usability/) | Quase nenhum ícone é universal, então os do jogo sempre vêm com nome ou valor escrito. |
| [NN/g, Tooltip Guidelines](https://www.nngroup.com/articles/tooltip-guidelines/) | As 3 falhas de cuidado ficam em uma tooltip com sinal visível e acesso por teclado. |
| [Digislots](https://digislots.fippi.io/) | Roleta de alvo secreto: mostra os critérios e guarda o nome até "Revelar". |
| [Phoenix-Staffel](http://phoenix-staffel.de/digimon/DigimonWorld/evolution.html) | Critérios em blocos com estado próprio e aviso de quem ganha por prioridade. |
| [NN/g, In-page Links](https://www.nngroup.com/articles/in-page-links-content-navigation/) | Guia escrito: "Nesta página" no topo, com as 7 etapas. |
| [NN/g, Layer-cake Scanning](https://www.nngroup.com/articles/layer-cake-pattern-scanning/) | Guia escrito: nome em destaque e a mesma ordem de informação em todos os objetivos. |
| [NN/g, Accordions](https://www.nngroup.com/articles/accordions-on-desktop/) | Guia escrito: nada recolhido. |
| [Baymard, Line Length](https://baymard.com/blog/line-length-readability) | Guia escrito: coluna de 720 px, até 75 caracteres por linha. |
| [Stardew Checkup](https://mouseypounds.github.io/stardew-checkup/) | Importar save: o caminho da pasta aparece junto do botão de escolher o arquivo, e o save é lido no navegador. |
| [NN/g, Drag-and-Drop](https://www.nngroup.com/articles/drag-drop/) | Importar save: arrastar é opcional, sempre com um botão ao lado, e a área muda de cor quando o arquivo passa por cima. |
| [NN/g, Visibility of System Status](https://www.nngroup.com/articles/visibility-system-status/) | Save ao vivo: o estado ligado fica sempre visível abaixo das abas, com o slot e a hora do último save na janela. |
| [Carbon, File Uploader](https://carbondesignsystem.com/components/file-uploader/usage) | Importar save: cada erro diz o que houve e o que fazer. |
| Tela Chart do próprio jogo | Árvore de evolução: um Digimon no centro, de onde vem à esquerda, no que vira à direita, uma linha de cada cor e fundo escuro. Acrescentamos o estágio seguinte e a troca de centro com um clique. |
| [Redução de cruzamentos em grafos](https://vikram-bajaj.gitbook.io/cs-gy-6313-information-visualization/networks-and-trees/visualizing-network-data/node-link-diagrams/clutter-reduction) | Árvore: só as ligações de quem está no centro, e o cartão apontado acende o caminho dele e apaga o resto. |
| [NN/g, Comparison Tables](https://www.nngroup.com/articles/comparison-tables/) | Linha evolutiva: mesmo requisito na mesma linha da tabela, uma coluna por etapa, e traço no que uma etapa não pede. |
| [NN/g, Mobile Tables](https://www.nngroup.com/articles/mobile-tables/) | Árvore no celular: rola de lado, já aberta no Digimon e nas evoluções dele, com as linhas cortadas mostrando que continua. |
| [PatternFly, Primary-detail](https://www.patternfly.org/patterns/primary-detail/design-guidelines) | Tela selecionada destacada no mapa e detalhes à direita. |

## Regras

- **Moldura em degraus** (`.frame`): miolo branco, contorno escuro e base mais grossa. Nada de `border-radius` nem sombra borrada.
- **Vermelho `#d3183a`** é ação principal, seleção e File City. **Amarelo `#ffc527`** é PP e próximo passo. **Verde** é feito.
- **File City** é a âncora: contorno vermelho na ilha, bandeira "Início" e botão fixo. O botão ganha uma seta que aponta para a cidade quando ela sai da tela.
- **Névoa.** Tela alcançável aparece inteira. A primeira tela depois de uma passagem fechada aparece em cinza, com cadeado e o que abre. O resto vira nuvem.
- **Adesivos.** Sprites de 16 px com contorno branco e escuro, em múltiplos de 20 px (40, 60, 80), sempre com `image-rendering: pixelated`.
- **Estado nunca depende só da cor.** Bloqueado tem cadeado e perde a cor. Feito tem check. O próximo pula e tem moldura amarela.
- **Modo Golpes.** Com um golpe escolhido, quem ensina aparece na tela com moldura amarela e as outras telas ficam desbotadas em cinza claro. Cinza escuro continua reservado para área fechada.
- **Status de inimigo.** Número grande com barra embaixo. Barra cheia é o maior valor entre os inimigos que já dá para enfrentar, então barra curta significa luta fácil.
- **Elementos.** Cada tipo de golpe tem ícone e cor próprios (`.element`). Golpe sem lugar aberto perde a cor e ganha cadeado.
- **Barra de ícones.** Fica no meio da tela. Se não couber ali, para ao lado do painel. Com a gaveta aberta, fica no meio da área livre, sem encostar nos botões da direita.
- **Disposição.** O botão "Compacto" vem ligado e mostra o mapa arrumado. Desligado, mostra a posição real: cada tela vai para o lado em que a saída fica no jogo, e o caminho sai do ponto certo da borda. Quando dois caminhos se cruzam, um passa por cima do outro.
- **Sites úteis.** Faixa escura no fim do painel, nos três modos. A seta indica que abre em nova aba. Tudo em uma linha: nomes curtos, com o completo no `title`, e o ícone do Discord no remaster.
- **Guia escrito.** Página de texto separada, feita para a busca e para quem prefere ler. No mapa é só um link no rodapé do painel, ao lado de "Fontes". Não ganha destaque: o caminho principal é marcar e seguir o próximo objetivo.
- **Importar save.** O botão ocupa a largura toda, em amarelo, na moldura das abas, porque o save preenche os três modos. Janela única com 3 passos numerados em amarelo e um desenho simples da janela do Windows em cada um. Depois do arquivo, mostra de quem é o jogo e o que vai mudar antes de preencher. Classes com prefixo `sv-`. "Ao vivo" (arrastar) vem antes de "Uma vez" (escolher). Nos dois, o passo 1 é o próprio botão vermelho e o passo 2 mostra as teclas em `kbd`. Arrastar um arquivo por cima do mapa abre a janela sozinha, pronta para receber. Ligado, o botão vira "Save ao vivo", em verde, com um ponto que pulsa, e o aviso diz só o que mudou, sem mover o mapa.
- **Modo Evolução.** Campos à esquerda, resultado no lugar do mapa. O veredito fica preso no topo: verde evolui, amarelo erra o alvo, rosa vira Numemon. No celular é uma página só, com o veredito fixo no rodapé.
- **Alinhamento.** Ícone e texto ficam a 8 px (`--ig`) ou 6 px dentro dos critérios (`--ig-s`), centrados na vertical. Ícones ocupam uma coluna fixa de 22 px, então os textos formam uma linha só. Título, campo, aviso e tabela começam na mesma margem. Entre título e conteúdo, 7 a 8 px; entre itens, 5 px; entre blocos, 12 a 14 px.
- **Valores não quebram.** Número e unidade ficam na mesma linha. Abaixo de 1270 px a tela passa para uma coluna.
- **Ícones de status.** Status, peso, falhas e bônus usam os ícones do jogo (`StatIcon`, `public/assets/icons`), com 20 a 28 px, sempre ao lado do nome ou do valor. Ícones de linha ficam para ações e estados. Não misture os dois no mesmo critério.
- **Tooltip.** Para explicar um campo sem ocupar espaço (`Hint`). O nome ganha sublinhado pontilhado e "?". Abre com mouse, foco do teclado ou toque e fecha com Esc ou ao sair. Só para apoio: nada essencial fica só ali.
- **Textos de apoio.** Uma frase por ideia, com `**negrito**` só na causa e no número que decidem.
- **Seguir.** Cada evolução tem um botão. Ao escolher, a lista recolhe e a tela vai para o cartão escuro do topo, com os critérios. A escolhida ganha faixa amarela na lista e é a única em destaque na zona segura. Um alvo secreto nunca aparece marcado.
- **Sem spoiler por padrão.** A lista de evoluções começa fechada. Enquanto isso, a faixa do topo não cita nomes e a zona segura mostra só quantidades. Ao abrir uma vez, fica aberta nas próximas visitas. Um alvo secreto novo volta a fechar a lista.
- **Fundo.** Mesmo mar do mapa (`--waves`), com nuvens em `--sky`. A faixa fixa do topo repete o fundo alinhado para cobrir o que rola por baixo.
- **Critério.** Bloco com ícone, valor e sinal: check verde é cumprido, traço é falta, X riscado é passou do limite. Quatro quadradinhos contam os critérios e ficam verdes a partir de 3.
- **Critérios ou Árvore.** Duas formas de ver o mesmo resultado, com a escolha salva. "Zona segura" e "Outros desvios" aparecem nas duas. Na árvore, ficam ao lado a partir de 1500px e embaixo dela em telas menores, para não espremer as colunas. "Critérios" é o padrão. O veredito do topo vale para as duas.
- **Árvore.** Janela escura com até quatro colunas: de onde vem, centro em amarelo, próximo estágio e o seguinte. A linha do próximo estágio usa as seis cores do jogo e passa a cor adiante, mais fina. Linha tracejada e estrela indicam evolução por evento, sem critérios. O pino vermelho marca o parceiro. Os quadradinhos de critérios só aparecem nas evoluções dele. Clicar em um cartão escolhe a linha até ele, sem trocar o centro: o caminho fica aceso, as alternativas do meio ficam a meia luz e o cartão de baixo compara as duas etapas ("1000 → 300"), com verde e check no que já foi cumprido. Trocar o centro é um botão à parte. Com a lista fechada ou alvo secreto, os cartões da direita mostram "?", como no jogo.
- **Bebê e treinamento.** No lugar dos 4 critérios, um cartão por Rookie com os três status que ele pede, em barras na mesma escala. O mais alto fica verde e quem está na frente ganha fundo verde e check.
- **Golpes de bebê e treinamento.** Uma linha por Rookie com barra verde e contagem (2/7), que abre os golpes dele. "Voltar para" traz o parceiro de volta sem trocar nada. Com a lista de evoluções escondida, os Rookies não aparecem.
- **Relógio da evolução.** Barra fina embaixo do prazo, com uma marca em quando já pode evoluir. Passa de azul para amarelo a partir dela. Só aparece com o save importado.
- **Zona segura.** Tabela de peso por falhas. Verde com adesivos é seguro, listra rosa é risco, contorno vermelho com pino é a posição atual.
- **Biomas.** Cada região tem cor e um desenho repetido próprio, definidos em `src/components/Terrain.tsx`.
- **Linhas.** Cheia é passagem livre, tracejada é fechada, vermelha é viagem rápida e só aparece com a tela selecionada.
- **Fontes.** Jersey 15 em letreiros, nomes e números grandes. Atkinson Hyperlegible Next em todo o resto.
- **Idioma.** Peça `.lang` com ícone de tradução, nome do idioma e um `select` nativo invisível por cima, que cuida de teclado, toque e leitor de tela. Em espaço estreito (celular ou drawer aberto) mostra só o código, "PT" ou "EN", e a lista continua com os nomes completos. Trocar de idioma não move o mapa nem fecha o drawer.
- **Textos nos dois idiomas** precisam caber em 130 px nos cards do mapa, em até 2 linhas. Confira em 1280 e 375 px.
- **Zoom.** Longe, somem nomes de tela e serviços, e os adesivos crescem para continuar legíveis.
- Botões e controles principais têm de 40 a 48 px. Animações respeitam `prefers-reduced-motion`.
