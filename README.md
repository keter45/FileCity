# Mapa de Digimon World

Mapa interativo de Digimon World (PS1) com recrutas, itens de missão, banheiros, baús e progresso salvo no navegador. Disponível em português do Brasil e em inglês.

```powershell
npm install
npm run dev
```

`npm test` valida os dados e as traduções, e `npm run build` gera a versão estática em `dist/`.

## Publicação

O site fica no Cloudflare Pages, em <https://fileisland.pages.dev>. `npm run deploy` testa, gera e publica a versão atual, com a configuração de `wrangler.jsonc`. Enviar código ao GitHub não publica sozinho.

O endereço antigo, `filecity.pages.dev`, só redireciona para o novo e leva junto o progresso salvo (`receive`, em `src/lib/store.ts`). Os arquivos dele estão em `filecity-redirect/`. Para publicar de novo:

```powershell
npx wrangler@4 pages deploy filecity-redirect --project-name filecity --branch main
```

## Busca do Google

`npm run build` roda `scripts/build-seo.mjs`, que prepara `dist/` para os buscadores:

- mapa e guia escrito em cada idioma (`/` e `/guide/` em inglês, `/pt/` e `/pt/guia/` em português), com título, descrição, `canonical` e `hreflang` próprios;
- `sitemap.xml`, `robots.txt` e `404.html`. Sem o `404.html`, o Cloudflare repete a página inicial em qualquer endereço errado.

O guia escrito tem a rota inteira em texto, que é o que a busca consegue ler. Ele usa os dados de `objectives.ts`, então muda junto com o mapa. O modelo da página fica em `scripts/guide.mjs`, e o link "Guia escrito" fica no rodapé do painel.

O endereço do site fica em `SITE`, em `src/i18n/lang.ts`. Os títulos e as descrições ficam em `src/i18n/ui.ts` (`seoTitle` e `description`, também dentro de `guide`). As imagens de compartilhamento são `public/share-pt.jpg` e `public/share-en.jpg`, com 1200 × 630 px.

## Idiomas

Cada idioma tem o próprio endereço, e `/pt/` abre sempre em português. Na raiz vale a escolha salva ou, na primeira visita, o idioma do navegador: português para `pt*`, inglês para os demais. O seletor no topo do mapa troca o idioma e o endereço na hora, e a escolha fica salva.

| Texto | Onde fica |
| --- | --- |
| Interface | `src/i18n/ui.ts` |
| Objetivos | `src/data/objectives.ts`, blocos `pt` e `en` |
| Telas e passagens | `src/data/world.ts`, com `t('português', 'inglês')` |

`npm test` falha se um texto faltar em algum idioma ou se os números forem diferentes entre eles. Ele também acusa palavras em português na versão em inglês.

## Modo Golpes

Escolha o Digimon que está usando, depois um golpe. O mapa destaca as telas abertas onde há inimigos que o usam, e o painel lista cada um com HP, ataque, defesa, velocidade e inteligência, do mais fraco para o mais forte. Um golpe marcado como aprendido sai da lista de todos os Digimon.

- **Lutas únicas** (recrutas e chefes) só aparecem quando já dá para lutar e somem depois de vencidas.
- **Regiões com tipo exigido** só contam se o parceiro for do tipo certo: Vacina em Ice Sanctuary, Vírus em Grey Lord's Mansion e Underground Lab.
- **Ordem de força** é a soma de HP, ataque, defesa e velocidade. Ela não considera o tipo nem os golpes do inimigo.
- **Fora da lista:** golpes finais de cada Digimon, Analogman e as versões de fim de jogo com status de enfeite.

Os dados vêm da página [Where to Learn](https://digiworldwiki.com/en/where-to-learn/), por `node scripts/build-moves.mjs <pasta com os JSON>`.

## Modo Evolução

Escolha o Digimon e informe peso, falhas de cuidado, status e bônus. A tela mostra em quem ele vai evoluir agora e o que falta para os outros.

- **Regra do jogo:** são 4 critérios (status, peso, falhas e bônus) e bastam 3. Sem 3, o Rookie vira Numemon com 96 h.
- **Falhas de cuidado:** não alimentar, não levar ao banheiro ou pular o sono.
- **Zona segura:** cruza peso e falhas. No verde, falta só status ou bônus. No listrado, nenhuma evolução aceita os dois ao mesmo tempo.
- **Passou do limite:** com peso ou falhas acima do máximo, a evolução fica cinza e vai para o fim. Ela ainda é possível se os outros 3 critérios forem cumpridos.
- **Mais de uma liberada:** ganha a maior média dos status pedidos, com HP e MP divididos por 10. Empates seguem a ordem do jogo.
- **Lista de evoluções:** começa escondida, para não estragar a surpresa. Depois de aberta, continua aberta nas próximas visitas.
- **Árvore:** segunda forma de ver, como a tela Chart do jogo e com um estágio a mais. Mostra de onde o Digimon vem e no que ele pode virar, do ovo ao Ultimate. Clique em qualquer um para escolher a linha até ele e comparar os requisitos de cada etapa, com a opção de trocar quem fica no meio. "Seguir esta linha" guarda a escolha: ao evoluir, o alvo passa para a próxima etapa.
- **Seguir:** escolha uma evolução da lista para ver os critérios dela no topo e o que falta no aviso fixo. A lista recolhe e pode ser reaberta.
- **Alvo secreto:** sorteia uma evolução que ainda não passou do limite e mostra só os critérios.
- **Golpes aprendidos** no modo Golpes entram na conta. Dynamite Kick e Horizontal Kick contam em dobro.

- **Golpes de bebê e treinamento:** o modo Golpes lista o que ele já aprendeu e quantos golpes de cada Rookie possível já estão prontos. Os golpes não se perdem ao evoluir nem ao renascer, e contam para o bônus do Champion.
- **Bebê e treinamento:** entram pelo save importado. Ganha o Rookie que pede o status mais alto (HP e MP valem um décimo), com o peso entre 10 e 20 g somando um ponto. A regra fica em `src/lib/young.ts` e vem do [dw_decomp](https://github.com/jype0/dw_decomp).

Os Digimon que você já criou perdem a vez para os inéditos. Só o save importado diz quais são; sem ele, o cálculo ignora essa parte.

Requisitos: [DigiWorldWiki](https://digiworldwiki.com/en/evolutions/). Ordem, prioridade e ícones de status do jogo: [Phoenix-Staffel](http://phoenix-staffel.de/digimon/DigimonWorld/evolution.html) e [guia de SydMontague](https://docs.google.com/document/d/1aHHXZXjZNDabFTWUdF055M0oshyC57kff5NVc2BTYGE/). Os requisitos das duas primeiras são iguais. Para refazer: `node scripts/build-evolutions.mjs <digimon.json da wiki> <digimon.js da Phoenix-Staffel>`.

## Importar save

O botão "Importar save", logo abaixo das abas nos três modos, lê um save do Digimon World Reloaded (`.dw1save`) e preenche o mapa. O arquivo é lido no navegador e nunca é enviado. Os saves ficam em `%APPDATA%\Digimon World Reloaded\saves`.

- **Entra no mapa:** recrutas, vara de pesca, golpes aprendidos e o parceiro, de bebê em diante, com peso, falhas, vitórias, disciplina, felicidade, status, horas desde a última evolução e quais Digimon já foram criados. Ultimates não têm evolução, então só entram como parceiro. O mapa vai até a tela em que o jogo foi salvo.
- **Quem manda:** o save decide os recrutas e os golpes. Missões e baús marcados à mão continuam, menos os que dependem de um recruta que o save não tem. A janela avisa o que vai sair, e dá para desfazer.
- **Uma vez ou ao vivo:** em "Uma vez", um botão copia o caminho da pasta e abre a janela de arquivos: é só Ctrl+V, Enter e abrir o save. O navegador lembra a última pasta, então na vez seguinte a janela costuma abrir nela. Um site não pode abrir uma pasta do computador nem escolher `%APPDATA%` como ponto de partida, e um arquivo escolhido pela janela deixa de ser legível quando o jogo salva de novo. Por isso o ao vivo depende de arrastar. Arrastar o save (ou a pasta `saves`) para qualquer parte do mapa, mesmo com a janela fechada, liga o "Save ao vivo": a página relê o arquivo a cada 2 segundos e avisa o que mudou. Vale enquanto a aba estiver aberta. Testado no Chrome, no Edge e no Firefox. A mudança é percebida pela assinatura e pela hora dentro do save, porque o Firefox congela a data de um arquivo arrastado sozinho.
- **Outro slot:** o mapa só passa para outro slot se for a mesma partida (mesmo jogador, mais tempo de jogo e nenhum recruta a menos). Se o slot acompanhado virar outro jogo, ele para e avisa.
- **Fica de fora:** as outras missões e os baús, porque os sinais deles ainda não foram mapeados.

O leitor é `src/lib/save.ts`, o acompanhamento é `src/lib/liveSave.ts`, e o teste monta um save próprio (`scripts/check-save.mjs`). O acesso permanente a arquivos (`showOpenFilePicker`) não serve, porque o Chrome bloqueia tudo em `%APPDATA%`; por isso o ao vivo depende de arrastar. O formato do arquivo vem do [dw1-silicon](https://github.com/loafykitten/dw1-silicon), e os campos e a tabela de telas (`src/data/save-screens.json`), do [dw_decomp](https://github.com/jype0/dw_decomp) (MIT). Os termos do Reloaded proíbem extrair ou analisar com IA os arquivos do jogo: use só o save da própria pessoa e projetos públicos do jogo original.

## Posição real

O mapa abre compacto. Desligar o botão "Compacto" mostra a posição real: cada tela fica do lado em que a saída está no jogo, e o caminho sai do ponto certo da borda.

- `src/data/exits.json`: borda e ponto de cada saída, do projeto [fliegenfuerst/dw1](https://github.com/fliegenfuerst/dw1). Para refazer: `node scripts/build-exits.mjs <items2/js/maps.js>`.
- `src/data/layout-real.json`: posições e caminhos calculados. Para refazer: `node scripts/build-real-layout.mjs 1800000 8` (cerca de 45 s).

Três caminhos existem só nesta disposição, porque é assim no jogo: a parte de baixo da entrada da lava leva à saída para Mt. Panorama e à sala escondida, e a saída da fortaleza leva à ilha do Shellmon.

## Fontes

- [Recruitment Helper](https://fliegenfuerst.github.io/dw1/recruitment/): requisitos, PP, lutas e sprites.
- [DigiWorldWiki](https://digiworldwiki.com/en/maps/): telas, ligações, baús, itens no chão, inimigos e ícones de itens.
- [Almar's Guides](https://almarsguides.com/retro/walkthroughs/ps1/games/digimonworld/) e [Critical Hits](https://criticalhits.com.br/detonados/digimon-world-ps1-detonado/): ordem de exploração.
- Mapas da comunidade por u/DeejLeBlancGonzales, com anotações de u/Zeruvi: disposição das regiões e saídas.

As imagens do jogo pertencem à Bandai. Peça autorização às fontes antes de publicar o projeto.

## Onde as fontes divergem

| Assunto | Divergência | O que o mapa usa |
| --- | --- | --- |
| Coelamon | Início às 15:00 ou às 16:00 | 16:00 às 19:59, a janela em comum |
| Andromon | A 4ª construção é a arena ou a academia | Mostra as duas possibilidades |
| Nanimon em Ogre Fortress | Depois da 2ª ou da 3ª luta com Ogremon | Depois da 3ª |
| Kabuterimon e Kuwagamon | Quais treinos cada um melhora | Não especifica |
| MetalGreymon e MetalMamemon | Uma tabela dá a MetalGreymon quatro golpes que a lista por tela dá a MetalMamemon | MetalMamemon, pela lista por tela |
| Etemon | 50 PP nas duas bases, 53 PP no mapa anotado | 50 PP |

## Névoa

O mapa mostra as telas alcançáveis e a primeira tela depois de cada passagem fechada. As condições vêm dos guias, como a ponte invisível de Great Canyon, que abre com 6 PP ([Almar's Guides](https://almarsguides.com/retro/walkthroughs/ps1/games/digimonworld/fullplaythrough/recruitabledigimon/greatcanyon/)). Duas são dedução minha, sem confirmação em guia: a porta principal de Factorial Town abre depois de Whamon, e Ogre Fortress fica aberta desde a chegada ao cânion.

Marcar algo em uma tela distante também abre o caminho a partir dela, porque você já chegou lá.

## Rota

A ordem da rota é uma síntese própria: respeita os requisitos e segue, em geral, a força dos inimigos.
