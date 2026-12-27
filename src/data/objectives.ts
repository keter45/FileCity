// Objetivos na ordem da rota sugerida. Textos próprios, cruzando as fontes listadas no README.
import { same, t, type Localized, type Text } from '../i18n/lang.ts'

export type Kind = 'recruit' | 'step' | 'item'
export interface Fight { name: Text; hp: number; off: number }
/** O que muda com o idioma. Os campos opcionais precisam existir nos dois (o teste confere). */
export interface ObjectiveText {
  name: string
  /** condição do horário ou do parceiro que o app não consegue verificar */
  time?: string
  partner?: string
  goal: string
  steps: string[]
  warn?: string
  tip?: string
  reward?: string
}
/** Use `objetivo[lang].name`, `objetivo[lang].goal` etc. */
export interface Objective extends Localized<ObjectiveText> {
  id: string
  kind: Kind
  tile: string
  phase: number
  /** sprite em /assets/digimon */
  digi?: string
  /** ícone em /assets/items */
  item?: string
  level?: 'Rookie' | 'Champion' | 'Ultimate'
  pp?: number
  /** objetivos que precisam estar feitos */
  needs?: string[]
  /** basta um destes */
  anyOf?: string[]
  minPP?: number
  /** marcados junto com este */
  implies?: string[]
  fights?: Fight[]
  trades?: { who: Text; list: [give: string, get: string][] }[]
  optional?: boolean
  /** é o próprio objetivo que abre a tela em que está */
  enter?: boolean
}

export const PHASES: Text[] = [
  t('Arredores de File City', 'Around File City'),
  t('Drill Tunnel e Gear Savanna', 'Drill Tunnel and Gear Savanna'),
  t('Dinos e Great Canyon', 'Dinos and Great Canyon'),
  t('Freezeland e Misty Trees', 'Freezeland and Misty Trees'),
  t('Mansão, Toy Town e lendas', 'Mansion, Toy Town and legends'),
  t('Factorial Town e raros', 'Factorial Town and rare finds'),
  t('Mt. Infinity e pós-jogo', 'Mt. Infinity and postgame'),
]

const f = (name: string | Text, hp: number, off: number): Fight => ({ name: typeof name === 'string' ? same(name) : name, hp, off })

export const OBJECTIVES: Objective[] = [
  // ---------------------------------------------------------------- Fase 1
  { id: 'agumon', kind: 'recruit', tile: 'MAYO00', phase: 0, digi: 'Agumon', level: 'Rookie', pp: 1, fights: [f('Agumon', 400, 30)],
    pt: { name: 'Agumon', goal: 'Vença a luta ao entrar na tela.', steps: ['Saia da cidade pelo Green Gym.', 'Agumon desafia você. Vença.'], reward: 'Banco de itens' },
    en: { name: 'Agumon', goal: 'Win the fight as you enter the screen.', steps: ['Leave the city through Green Gym.', 'Agumon challenges you. Win.'], reward: 'Item bank' } },
  { id: 'coelamon', kind: 'recruit', tile: 'MAYO05', phase: 0, digi: 'Coelamon', level: 'Champion', pp: 2,
    pt: { name: 'Coelamon', time: '16:00 às 19:59', goal: 'Pegue carona no fim da tarde e volte para falar com ele.', steps: ['Chegue a Coela Point entre 16:00 e 19:59 e fale com ele.', 'Ele leva você até Tropical Jungle.', 'Volte pela Digimon Bridge, já consertada.', 'Fale com ele de novo em Coela Point.'], reward: 'Loja de itens' },
    en: { name: 'Coelamon', time: '16:00 to 19:59', goal: 'Hitch a ride in the late afternoon, then come back to talk.', steps: ['Get to Coela Point between 16:00 and 19:59 and talk to Coelamon.', 'It carries you to Tropical Jungle.', 'Walk back over Digimon Bridge, now repaired.', 'Talk to Coelamon again at Coela Point.'], reward: 'Item shop' } },
  { id: 'betamon', kind: 'recruit', tile: 'TROP04', phase: 0, digi: 'Betamon', level: 'Rookie', pp: 1,
    pt: { name: 'Betamon', goal: 'Só conversar.', steps: ['Siga a costa para a direita e suba depois da pontezinha.', 'Fale com Betamon no canto superior direito.'], reward: 'Mais itens na loja' },
    en: { name: 'Betamon', goal: 'Just talk.', steps: ['Follow the coast to the right and head up after the small bridge.', 'Talk to Betamon in the top right corner.'], reward: 'More items in the shop' } },
  { id: 'centarumon', kind: 'recruit', tile: 'TROP06', phase: 0, digi: 'Centarumon', level: 'Champion', pp: 2,
    pt: { name: 'Centarumon', goal: 'Atravesse o labirinto de Amida Forest.', steps: ['Troque de faixa em toda bifurcação, sem voltar.', 'Se errar a porta, você volta ao começo. Tente de novo.', 'Na saída certa, Centarumon entra para a cidade.'], warn: 'Não trocar de faixa custa 50% do HP máximo.', reward: 'Clínica e acesso a Ancient Dino Region' },
    en: { name: 'Centarumon', goal: 'Get through the Amida Forest maze.', steps: ['Switch lanes at every fork, without turning back.', 'A wrong door sends you back to the start. Try again.', 'At the right exit, Centarumon joins the city.'], warn: 'Not switching lanes costs 50% of max HP.', reward: 'Clinic and access to Ancient Dino Region' } },
  { id: 'bakemon', kind: 'recruit', tile: 'DGHA02', phase: 0, digi: 'Bakemon', level: 'Champion', pp: 2,
    pt: { name: 'Bakemon', goal: 'Responda Yes, Yes, No.', steps: ['Suba da selva até o cemitério de Overdell.', 'Fale com Bakemon na grama e responda Yes, Yes, No.'], reward: 'Só os PP' },
    en: { name: 'Bakemon', goal: 'Answer Yes, Yes, No.', steps: ['Head up from the jungle to the Overdell cemetery.', 'Talk to Bakemon in the grass and answer Yes, Yes, No.'], reward: 'PP only' } },
  { id: 'palmon', kind: 'recruit', tile: 'MAYO03', phase: 0, digi: 'Palmon', level: 'Rookie', pp: 1, fights: [f('Palmon', 900, 180)],
    pt: { name: 'Palmon', goal: 'Fale 3 vezes e vença a luta.', steps: ['Fale com Palmon 3 vezes.', 'Vença a luta.'], reward: 'Horta passa a dar Giant Meat' },
    en: { name: 'Palmon', goal: 'Talk 3 times and win the fight.', steps: ['Talk to Palmon 3 times.', 'Win the fight.'], reward: 'Meat farm starts giving Giant Meat' } },
  { id: 'kunemon', kind: 'recruit', tile: 'MAYO02', phase: 0, digi: 'Kunemon', level: 'Rookie', pp: 1, fights: [f('Kunemon', 900, 210)],
    pt: { name: 'Kunemon', goal: 'Dê comida e vença a luta.', steps: ['Leve qualquer comida.', 'Entregue quando ele pedir e vença a luta.'], reward: 'Atalho entre a floresta e a Digimon Bridge' },
    en: { name: 'Kunemon', goal: 'Give it food and win the fight.', steps: ['Bring any food.', 'Hand it over when Kunemon asks, then win the fight.'], reward: 'Shortcut between the forest and Digimon Bridge' } },

  // ---------------------------------------------------------------- Fase 2
  { id: 'drimo-fight', kind: 'step', tile: 'TUNN04', phase: 1, digi: 'Drimogemon', fights: [f('Drimogemon', 1400, 280)],
    pt: { name: 'Drimogemon da cozinha', goal: 'Vença para começar a escavação.', steps: ['No 2º andar do túnel, entre na sala à esquerda.', 'Fale com Drimogemon e vença.'] },
    en: { name: 'Kitchen Drimogemon', goal: 'Win to get the digging started.', steps: ['On the 2nd floor of the tunnel, enter the room on the left.', 'Talk to Drimogemon and win.'] } },
  { id: 'drimo-dig', kind: 'step', tile: 'TUNN05', phase: 1, digi: 'Drimogemon', needs: ['drimo-fight'],
    pt: { name: 'Abrir a Lava Cave', partner: 'Champion ou Ultimate', goal: 'Espere 5 dias ou carregue terra 10 vezes.', steps: ['Fale com o Drimogemon que cava à direita.', 'Cada 2 carrinhos de terra reduzem 1 dia de espera.', 'Quando ele travar na pedra, empurre com um Champion ou Ultimate.'], tip: 'Cada carrinho dá 500 bits e um pouco de status, mas cansa o parceiro.' },
    en: { name: 'Open Lava Cave', partner: 'Champion or Ultimate', goal: 'Wait 5 days or haul dirt 10 times.', steps: ['Talk to the Drimogemon digging on the right.', 'Every 2 carts of dirt cut the wait by 1 day.', 'When it gets stuck on the rock, push with a Champion or Ultimate.'], tip: 'Each cart gives 500 bits and a small stat boost, but tires your partner.' } },
  { id: 'meramon', kind: 'recruit', tile: 'TUNN08', phase: 1, digi: 'Meramon', level: 'Champion', pp: 2, needs: ['drimo-dig'], fights: [f('Meramon', 2600, 320)],
    pt: { name: 'Meramon', goal: 'Vença a luta na Lava Cave.', steps: ['Entre na Lava Cave e suba uma tela.', 'Vença Meramon.'], reward: 'Restaurante e caminho para Mt. Panorama' },
    en: { name: 'Meramon', goal: 'Win the fight in Lava Cave.', steps: ['Enter Lava Cave and go up one screen.', 'Defeat Meramon.'], reward: 'Restaurant and the path to Mt. Panorama' } },
  { id: 'unimon', kind: 'recruit', tile: 'MIHA05', phase: 1, digi: 'Unimon', level: 'Champion', pp: 2, needs: ['centarumon'],
    pt: { name: 'Unimon', goal: 'Leve um item de cura.', steps: ['Fale com Centarumon na clínica.', 'Vá até Unimon e entregue um item de cura, como sm.recovery.'], tip: 'O caminho mais curto passa pela floresta e abre depois de Meramon.', reward: 'Mais itens na loja' },
    en: { name: 'Unimon', goal: 'Bring a healing item.', steps: ['Talk to Centarumon at the clinic.', 'Go to Unimon and hand over a healing item, such as sm.recovery.'], tip: 'The shortest way is through the forest and opens after Meramon.', reward: 'More items in the shop' } },
  { id: 'patamon', kind: 'recruit', tile: 'GIAS03', phase: 1, digi: 'Patamon', level: 'Rookie', pp: 1, fights: [f('Patamon ×3', 1000, 150)],
    pt: { name: 'Patamon', goal: 'Vença 3 lutas seguidas.', steps: ['Fale com Patamon e vença 3 vezes em sequência.'], reward: 'Mais itens na loja' },
    en: { name: 'Patamon', goal: 'Win 3 fights in a row.', steps: ['Talk to Patamon and win 3 times in a row.'], reward: 'More items in the shop' } },
  { id: 'elecmon', kind: 'recruit', tile: 'GIAS02', phase: 1, digi: 'Elecmon', level: 'Rookie', pp: 1,
    pt: { name: 'Elecmon', goal: 'Fale 3 vezes.', steps: ['Fale com Elecmon 3 vezes.'], warn: 'Cada choque tira 20% do HP máximo, mas não mata.', reward: 'Luz na cidade à noite' },
    en: { name: 'Elecmon', goal: 'Talk 3 times.', steps: ['Talk to Elecmon 3 times.'], warn: 'Each shock takes 20% of max HP, but it never kills.', reward: 'City lights at night' } },
  { id: 'biyomon', kind: 'recruit', tile: 'GIAS04', phase: 1, digi: 'Biyomon', level: 'Rookie', pp: 1,
    pt: { name: 'Biyomon', goal: 'Cerque a Biyomon com seu parceiro.', steps: ['Fale com ela até que fuja duas vezes.', 'Ande perto de onde ela estava até abrir um menu e escolha Wait.', 'Se ela correr para o seu lado, entra para a cidade. Senão, repita.'], tip: 'Depende de sorte. Insista.', reward: 'Mais itens na loja' },
    en: { name: 'Biyomon', goal: 'Corner Biyomon with your partner.', steps: ['Talk to it until it has run away twice.', 'Walk around where it was standing until a menu opens, then choose Wait.', 'If it runs to your side, it joins the city. If not, repeat.'], tip: 'It comes down to luck. Keep trying.', reward: 'More items in the shop' } },
  { id: 'fishrod', kind: 'item', tile: 'GOMI02', phase: 1, item: 'oldfishrod',
    pt: { name: 'Vara de pesca', goal: 'Pegue a old fishrod no lixão.', steps: ['A vara fica no chão da tela.'], reward: 'Permite pescar Seadramon' },
    en: { name: 'Fishing rod', goal: 'Pick up the old fishrod at the dump.', steps: ['The rod is on the ground on this screen.'], reward: 'Lets you fish for Seadramon' } },
  { id: 'sukamon', kind: 'recruit', tile: 'GOMI02', phase: 1, digi: 'Sukamon', level: 'Champion', pp: 1,
    pt: { name: 'Sukamon', goal: 'Só conversar.', steps: ['Fale com o Sukamon ao lado do treino de MP.'], tip: 'Nenhuma mensagem confirma, mas o ponto conta.', reward: 'Só o PP' },
    en: { name: 'Sukamon', goal: 'Just talk.', steps: ['Talk to the Sukamon next to the MP training spot.'], tip: 'No message confirms it, but the point counts.', reward: 'PP only' } },
  { id: 'seadramon', kind: 'recruit', tile: 'MAYO06', phase: 1, digi: 'Seadramon', level: 'Champion', pp: 2, needs: ['fishrod'],
    pt: { name: 'Seadramon', time: '08:00 às 08:59 ou 17:00 às 17:59', goal: 'Pesque o peixe gigante do lago.', steps: ['Vá no horário certo e mire no peixe comprido do fundo.', 'Espere a boia afundar cerca de 3 vezes e aperte X.', 'Mantenha a tensão no meio da barra.', 'Escolha a opção de amizade.'], tip: 'A Amazing Rod, do ShogunGekomon, também serve.', reward: 'Blue Flute e acesso a Beetle Land' },
    en: { name: 'Seadramon', time: '08:00 to 08:59 or 17:00 to 17:59', goal: "Catch the lake's giant fish.", steps: ['Go at the right time and aim for the long fish at the bottom.', 'Wait for the float to sink about 3 times, then press X.', 'Keep the tension in the middle of the bar.', 'Choose the friendship option.'], tip: "ShogunGekomon's Amazing Rod works too.", reward: 'Blue Flute and access to Beetle Land' } },
  { id: 'kuwagamon', kind: 'recruit', tile: 'BETL04', phase: 1, digi: 'Kuwagamon', level: 'Champion', pp: 2, needs: ['seadramon'],
    pt: { name: 'Kuwagamon', goal: 'Escolha a 2ª opção na conversa.', steps: ['Toque a Blue Flute na margem do lago.', 'Na academia da esquerda, fale com ele e escolha a 2ª opção.'], reward: 'Melhora parte do treino no Green Gym' },
    en: { name: 'Kuwagamon', goal: 'Pick the 2nd option in the conversation.', steps: ['Play the Blue Flute at the lakeshore.', 'In the gym on the left, talk to Kuwagamon and pick the 2nd option.'], reward: 'Improves some of the training at Green Gym' } },
  { id: 'drimogemon', kind: 'recruit', tile: 'TUNN09', phase: 1, digi: 'Drimogemon', level: 'Champion', pp: 2, needs: ['meramon'],
    pt: { name: 'Drimogemon', goal: 'Fale com ele e volte depois de 3 dias.', steps: ['Encontre Drimogemon na parte baixa da Lava Cave.', 'Espere 3 dias enquanto ele abre o túnel para Mt. Panorama.', 'Fale de novo ou saia pelo túnel.'], reward: 'Caça ao tesouro e atalho para a savana' },
    en: { name: 'Drimogemon', goal: 'Talk to it and come back after 3 days.', steps: ['Find Drimogemon in the lower part of Lava Cave.', 'Wait 3 days while it digs the tunnel to Mt. Panorama.', 'Talk to it again or leave through the tunnel.'], reward: 'Treasure hunt and a shortcut to the savanna' } },
  { id: 'rainplant', kind: 'item', tile: 'TWNB', phase: 1, item: 'rainplant', needs: ['palmon'], minPP: 10,
    pt: { name: 'Rain Plant', time: 'Dia 15 do mês', goal: 'Colha ao lado da horta no dia 15.', steps: ['No dia 15, colha a Rain Plant ao lado da Tanemon.', 'Fale com a Tanemon.'] },
    en: { name: 'Rain Plant', time: 'Day 15 of the month', goal: 'Pick it next to the meat farm on day 15.', steps: ['On day 15, pick the Rain Plant next to Tanemon.', 'Talk to Tanemon.'] } },
  { id: 'vegiemon', kind: 'recruit', tile: 'TROP03', phase: 1, digi: 'Vegiemon', level: 'Champion', pp: 2, needs: ['rainplant'],
    pt: { name: 'Vegiemon', goal: 'Use a Rain Plant na mudinha.', steps: ['Interaja com a planta pequena da tela.', 'Use a Rain Plant e responda Yes.'], reward: 'Horta passa a dar Sirloin' },
    en: { name: 'Vegiemon', goal: 'Use the Rain Plant on the sprout.', steps: ['Interact with the small plant on this screen.', 'Use the Rain Plant and answer Yes.'], reward: 'Meat farm starts giving Sirloin' } },

  // ---------------------------------------------------------------- Fase 3
  { id: 'tyranno-fight', kind: 'step', tile: 'KODA00', phase: 2, digi: 'Tyrannomon', needs: ['centarumon'], fights: [f('Tyrannomon', 3100, 380)],
    pt: { name: 'Emboscada do Tyrannomon', goal: 'Vença a luta logo na entrada.', steps: ['Dê alguns passos na região e vença Tyrannomon.'] },
    en: { name: 'Tyrannomon ambush', goal: 'Win the fight right at the entrance.', steps: ['Take a few steps into the region and defeat Tyrannomon.'] } },
  { id: 'meteormon', kind: 'step', tile: 'KODA07', phase: 2, needs: ['tyranno-fight'], fights: [f('Meteormon', 3400, 400)],
    pt: { name: 'Meteormon', goal: 'Ache a passagem no túnel de ossos.', steps: ['Fale com Tyrannomon no portal para entrar em Speedy Region.', 'No túnel de ossos, entre pela esquerda, perto da última costela.', 'Vença Meteormon.'], warn: 'O tempo corre muito rápido aqui. Leve comida e Port. potty.' },
    en: { name: 'Meteormon', goal: 'Find the passage in the bone tunnel.', steps: ['Talk to Tyrannomon at the portal to enter Speedy Region.', 'In the bone tunnel, go in on the left, near the last rib.', 'Defeat Meteormon.'], warn: 'Time runs very fast here. Bring food and a Port. potty.' } },
  { id: 'tyrannomon', kind: 'recruit', tile: 'KODA03', phase: 2, digi: 'Tyrannomon', level: 'Champion', pp: 2, needs: ['meteormon'],
    pt: { name: 'Tyrannomon', goal: 'Volte e fale com ele no portal.', steps: ['Depois de vencer Meteormon, volte ao portal do tempo.', 'Fale com Tyrannomon.'], reward: 'Restaurante' },
    en: { name: 'Tyrannomon', goal: 'Come back and talk to it at the portal.', steps: ['After beating Meteormon, return to the time portal.', 'Talk to Tyrannomon.'], reward: 'Restaurant' } },
  { id: 'nanimon-dino', kind: 'step', tile: 'KODA07', phase: 2, digi: 'Nanimon', needs: ['tyrannomon'],
    pt: { name: 'Nanimon dos dinos', goal: 'Fale com Nanimon na cratera.', steps: ['Volte à cratera do Meteormon e fale com Nanimon.'], reward: '1 dos 5 encontros' },
    en: { name: 'Dino Nanimon', goal: 'Talk to Nanimon in the crater.', steps: ["Return to Meteormon's crater and talk to Nanimon."], reward: '1 of 5 encounters' } },
  { id: 'monochromon', kind: 'recruit', tile: 'GCAN11', phase: 2, digi: 'Monochromon', level: 'Champion', pp: 2,
    pt: { name: 'Monochromon', goal: 'Lucre mais de 3072 bits na loja.', steps: ['Salve antes de entrar.', 'Fale com Monochromon e trabalhe na loja.', 'Passe de 3072 bits de lucro.'], tip: 'Cada tentativa gasta 8 horas. Goburimon costuma pagar bem, e Weedmon exige cuidado.', reward: 'Mais itens na loja' },
    en: { name: 'Monochromon', goal: 'Make more than 3072 bits in profit at the shop.', steps: ['Save before you go in.', 'Talk to Monochromon and work at the shop.', 'Get past 3072 bits in profit.'], tip: 'Each try takes 8 hours. Goburimon usually pays well, and Weedmon calls for caution.', reward: 'More items in the shop' } },
  { id: 'birdramon', kind: 'recruit', tile: 'GCAN10', phase: 2, digi: 'Birdramon', level: 'Champion', pp: 2, fights: [f('Birdramon', 3700, 490)],
    pt: { name: 'Birdramon', goal: 'Suba de elevador e vença a luta.', steps: ['No elevador do cânion, escolha UP.', 'Entre no ninho e vença.'], reward: 'Birdra Transport, a viagem rápida' },
    en: { name: 'Birdramon', goal: 'Take the elevator up and win the fight.', steps: ['In the canyon elevator, choose UP.', 'Enter the nest and win.'], reward: 'Birdra Transport, the fast travel service' } },
  { id: 'ogre1', kind: 'step', tile: 'GCAN08_2', phase: 2, digi: 'Ogremon', minPP: 6, fights: [f('Ogremon', 3600, 450), f('Agumon ×2', 900, 320)],
    pt: { name: 'Ogremon: 1ª luta', goal: 'Pare os bandidos na bifurcação.', steps: ['Visite a ponte invisível em Great Canyon.', 'Fale com Yuramon em File City sobre os bandidos.', 'Entre na bifurcação vindo da Monochrome Shop e siga pela direita.', 'Vença o trio.'] },
    en: { name: 'Ogremon: 1st fight', goal: 'Stop the bandits at the fork.', steps: ['Visit the invisible bridge in Great Canyon.', 'Talk to Yuramon in File City about the bandits.', 'Enter the fork from Monochrome Shop and keep right.', 'Defeat the trio.'] } },
  { id: 'ogre2', kind: 'step', tile: 'OGRE03', phase: 2, digi: 'Ogremon', needs: ['ogre1'], fights: [f('Ogremon', 4000, 480), f('Agumon ×2', 1100, 390)],
    pt: { name: 'Ogremon: 2ª luta', goal: 'Invada a fortaleza.', steps: ['No elevador do cânion, escolha DOWN.', 'Entre em Ogre Fortress e vá até a última sala.', 'Vença o trio.'] },
    en: { name: 'Ogremon: 2nd fight', goal: 'Storm the fortress.', steps: ['In the canyon elevator, choose DOWN.', 'Enter Ogre Fortress and go to the last room.', 'Defeat the trio.'] } },
  { id: 'shellmon', kind: 'recruit', tile: 'GCAN04', phase: 2, digi: 'Shellmon', level: 'Champion', pp: 2, needs: ['ogre2'],
    pt: { name: 'Shellmon', goal: 'Atenda ao pedido de socorro.', steps: ['Use o elevador da última sala da fortaleza e siga até ouvir o pedido de socorro.', 'Volte ao elevador do cânion e escolha UP.', 'Saia para Freezeland e pegue a outra ponte à esquerda.', 'Fale com Shellmon.'], reward: 'Mural de recados, que libera outras missões' },
    en: { name: 'Shellmon', goal: 'Answer the call for help.', steps: ['Use the elevator in the last room of the fortress and keep going until you hear a call for help.', 'Return to the canyon elevator and choose UP.', 'Exit toward Freezeland and take the other bridge on the left.', 'Talk to Shellmon.'], reward: 'Message board, which unlocks other quests' } },

  // ---------------------------------------------------------------- Fase 4
  { id: 'penguinmon', kind: 'recruit', tile: 'FRZL15', phase: 3, digi: 'Penguinmon', level: 'Rookie', pp: 1,
    pt: { name: 'Penguinmon', goal: 'Vença uma partida de curling.', steps: ['Fale com Penguinmon na porta.', 'Vença o curling.'], tip: 'Se perder, leve um peixe para jogar de novo.', reward: 'Curling na cidade' },
    en: { name: 'Penguinmon', goal: 'Win a curling match.', steps: ['Talk to Penguinmon at the door.', 'Win at curling.'], tip: 'If you lose, bring a fish to play again.', reward: 'Curling in the city' } },
  { id: 'ogre3', kind: 'step', tile: 'OGRE11', phase: 3, digi: 'Ogremon', needs: ['ogre2'], fights: [f('Ogremon', 4400, 520), f('WaruSeadramon', 4500, 560), f('Gabumon', 1800, 390)],
    pt: { name: 'Ogremon: 3ª luta', goal: 'Vá de carona com Whamon e vença.', steps: ['Fale com Whamon no píer de Freezeland.', 'Na caverna, siga à direita.', 'Vença o trio.'] },
    en: { name: 'Ogremon: 3rd fight', goal: 'Hitch a ride with Whamon and win.', steps: ['Talk to Whamon at the Freezeland pier.', 'In the cave, keep right.', 'Defeat the trio.'] } },
  { id: 'whamon', kind: 'recruit', tile: 'FRZL16', phase: 3, digi: 'Whamon', level: 'Champion', pp: 2, needs: ['ogre2'], implies: ['ogre3'],
    pt: { name: 'Whamon', goal: 'Ajude Whamon contra Ogremon.', steps: ['Ande até o fim do píer de gelo.', 'Aceite ajudar e vença a luta em Secret Beach Cave.'], reward: 'Transporte para Factorial Town' },
    en: { name: 'Whamon', goal: 'Help Whamon against Ogremon.', steps: ['Walk to the end of the ice pier.', 'Agree to help and win the fight in Secret Beach Cave.'], reward: 'Transport to Factorial Town' } },
  { id: 'ogremon', kind: 'recruit', tile: 'TUNN02', phase: 3, digi: 'Ogremon', level: 'Champion', pp: 2, needs: ['ogre3'], fights: [f('Ogremon', 3600, 450), f('Agumon ×2', 500, 180)],
    pt: { name: 'Ogremon', goal: 'Vença a última luta no Drill Tunnel.', steps: ['Vá ao 2º andar do Drill Tunnel.', 'Vença o trio pela última vez.'], reward: 'Só os PP' },
    en: { name: 'Ogremon', goal: 'Win the last fight in Drill Tunnel.', steps: ['Go to the 2nd floor of Drill Tunnel.', 'Defeat the trio one last time.'], reward: 'PP only' } },
  { id: 'nanimon-ogre', kind: 'step', tile: 'OGRE03', phase: 3, digi: 'Nanimon', needs: ['ogre3'],
    pt: { name: 'Nanimon da fortaleza', goal: 'Fale com Nanimon na sala do Ogremon.', steps: ['Volte à última sala de Ogre Fortress e fale com Nanimon.'], reward: '1 dos 5 encontros' },
    en: { name: 'Fortress Nanimon', goal: "Talk to Nanimon in Ogremon's room.", steps: ['Return to the last room of Ogre Fortress and talk to Nanimon.'], reward: '1 of 5 encounters' } },
  { id: 'mojyamon', kind: 'recruit', tile: 'FRZL14', phase: 3, digi: 'Mojyamon', level: 'Champion', pp: 2,
    trades: [
      { who: t('Esta tela, à esquerda', 'This screen, left'), list: [['Omnipotent', 'S.Off.disk'], ['med.recovery', 'S.Def.disk'], ['Digianchovy', 'S.speed.disk']] },
      { who: t('Esta tela, à direita', 'This screen, right'), list: [['Giant Meat', 'Auto Pilot'], ['Black trout', 'Restore'], ['Hispeed dsk', 'Medicine']] },
      { who: t('Porta do Penguinmon', "Penguinmon's door"), list: [['Digimushrm', 'med.recovery'], ['Supercarrot', 'Omnipotent'], ['Happymushrm', 'Hair grower']] },
    ],
    pt: { name: 'Mojyamon', goal: 'Faça as 9 trocas com os 3 Mojyamon.', steps: ['Faça as 3 trocas de cada Mojyamon.', 'O último a completar as trocas entra para a cidade.'], tip: 'Supercarrot é vendida por Vegiemon.', reward: 'Loja secreta' },
    en: { name: 'Mojyamon', goal: 'Make the 9 trades with the 3 Mojyamon.', steps: ['Make the 3 trades with each Mojyamon.', 'The last one to complete its trades joins the city.'], tip: 'Vegiemon sells Supercarrot.', reward: 'Secret shop' } },
  { id: 'garurumon', kind: 'recruit', tile: 'FRZL08', phase: 3, digi: 'Garurumon', level: 'Champion', pp: 2, fights: [f('Garurumon', 4200, 580), f(t('Garurumon, 2ª luta', 'Garurumon, 2nd fight'), 2100, 580)],
    pt: { name: 'Garurumon', time: '2ª luta às 16:00 do dia seguinte', goal: 'Vença duas lutas em dois dias.', steps: ['Vença a primeira luta.', 'Volte às 16:00 do dia seguinte.', 'Vença de novo, sem itens nem comandos.'], warn: 'Se perder a hora, ele volta com mais HP.', reward: 'Restaurante' },
    en: { name: 'Garurumon', time: '2nd fight at 16:00 the next day', goal: 'Win two fights over two days.', steps: ['Win the first fight.', 'Come back at 16:00 the next day.', 'Win again, without items or commands.'], warn: 'If you miss the time, it returns with more HP.', reward: 'Restaurant' } },
  { id: 'moldymeat', kind: 'item', tile: 'KODA02', phase: 3, item: 'moldymeat', needs: ['centarumon'], optional: true,
    pt: { name: 'Moldy Meat', goal: 'Compre na máquina para adoecer o parceiro.', steps: ['Compre Moldy Meat na máquina de venda.', 'Dê ao parceiro antes de ir a Freezeland.'], reward: 'Facilita a missão do Frigimon' },
    en: { name: 'Moldy Meat', goal: 'Buy it from the machine to make your partner sick.', steps: ['Buy Moldy Meat from the vending machine.', 'Feed it to your partner before going to Freezeland.'], reward: "Makes Frigimon's quest easier" } },
  { id: 'frigimon', kind: 'recruit', tile: 'FRZL18', phase: 3, digi: 'Frigimon', level: 'Champion', pp: 2,
    pt: { name: 'Frigimon', partner: 'Doente e sensível ao frio', goal: 'Desmaie na neve com um parceiro doente.', steps: ['Leve um parceiro doente que não goste de frio.', 'Ande por Freezeland até ele desmaiar. Vocês acordam no iglu.', 'Volte depois com outro Digimon, que não seja sensível ao frio, e fale com Frigimon.'], tip: 'Servem Agumon, Greymon, Tyrannomon, Meramon, Birdramon, Kunemon, Monochromon, Kabuterimon e Kuwagamon, entre outros.', reward: 'Restaurante' },
    en: { name: 'Frigimon', partner: 'Sick and sensitive to cold', goal: 'Pass out in the snow with a sick partner.', steps: ['Bring a sick partner that dislikes the cold.', 'Walk around Freezeland until it faints. You both wake up in the igloo.', 'Come back later with another Digimon, one that is not sensitive to cold, and talk to Frigimon.'], tip: 'Agumon, Greymon, Tyrannomon, Meramon, Birdramon, Kunemon, Monochromon, Kabuterimon and Kuwagamon all work, among others.', reward: 'Restaurant' } },
  { id: 'ice-enter', kind: 'step', tile: 'ICSA01', phase: 3, enter: true,
    pt: { name: 'Entrar no Ice Sanctuary', partner: 'Tipo Vacina', goal: 'Volte com um parceiro do tipo Vacina.', steps: ['Leve um parceiro do tipo Vacina até a porta do santuário.', 'Entre e marque aqui para abrir a área no mapa.'] },
    en: { name: 'Enter Ice Sanctuary', partner: 'Vaccine type', goal: 'Come back with a Vaccine-type partner.', steps: ['Bring a Vaccine-type partner to the sanctuary door.', 'Go in, then mark this to open the area on the map.'] } },
  { id: 'icemon', kind: 'step', tile: 'ICSA06', phase: 3, needs: ['ice-enter'], fights: [f('Icemon', 2600, 510), f('Hyogamon ×2', 2900, 570)],
    pt: { name: 'Luz azul', partner: 'Tipo Vacina', goal: 'Vença o trio e pegue a luz azul.', steps: ['Fale com a estátua no salão e ande até a saída. O parceiro abre a passagem.', 'Desça e ache a porta secreta na parede direita da primeira sala.', 'Use o cristal de cima e depois o do canto superior direito.', 'Vença o trio e pegue a luz.'] },
    en: { name: 'Blue light', partner: 'Vaccine type', goal: 'Defeat the trio and take the blue light.', steps: ['Talk to the statue in the hall and walk to the exit. Your partner opens the way.', 'Go down and find the secret door in the right wall of the first room.', 'Use the crystal at the top, then the one in the top right corner.', 'Defeat the trio and take the light.'] } },
  { id: 'angemon', kind: 'recruit', tile: 'ICSA01', phase: 3, digi: 'Angemon', level: 'Champion', pp: 2, needs: ['icemon'],
    pt: { name: 'Angemon', partner: 'Tipo Vacina', goal: 'Leve a luz azul até a estátua.', steps: ['Volte ao salão com a luz azul.', 'Examine a estátua.'], reward: 'Dicas sobre quem falta recrutar' },
    en: { name: 'Angemon', partner: 'Vaccine type', goal: 'Take the blue light to the statue.', steps: ['Return to the hall with the blue light.', 'Examine the statue.'], reward: 'Hints about who is left to recruit' } },
  { id: 'shogun', kind: 'step', tile: 'GKYO02', phase: 3, digi: 'ShogunGekomon',
    pt: { name: 'Falar com ShogunGekomon', goal: 'Libera o caminho em Misty Trees.', steps: ['Encontre e vença Otamamon no pântano.', 'Entre em Volume Villa e fale com ShogunGekomon.'], reward: 'Cherrymon deixa você passar' },
    en: { name: 'Talk to ShogunGekomon', goal: 'Clears the way in Misty Trees.', steps: ['Find and defeat Otamamon in the swamp.', 'Enter Volume Villa and talk to ShogunGekomon.'], reward: 'Cherrymon lets you through' } },
  { id: 'gabumon', kind: 'recruit', tile: 'MIST06', phase: 3, digi: 'Gabumon', level: 'Rookie', pp: 1, fights: [f('Gabumon', 2000, 320)],
    pt: { name: 'Gabumon', goal: 'Ache-o atrás de uma árvore e vença.', steps: ['Entre pelo pântano e siga pela saída da esquerda.', 'Procure atrás da árvore e vença.'], reward: 'Tesouros melhores na caça ao tesouro' },
    en: { name: 'Gabumon', goal: 'Find it behind a tree and win.', steps: ['Come in from the swamp and take the left exit.', 'Look behind the tree and win.'], reward: 'Better finds in the treasure hunt' } },
  { id: 'kokatorimon', kind: 'recruit', tile: 'MIST03', phase: 3, digi: 'Kokatorimon', level: 'Champion', pp: 2, fights: [f('Kokatorimon', 4200, 600)],
    pt: { name: 'Kokatorimon', time: '04:00 às 06:59', goal: 'Encontre-o de madrugada e vença.', steps: ['Do pântano, siga duas telas à direita entre 04:00 e 06:59.', 'Vença a luta.'], reward: 'Estátua perto do banheiro' },
    en: { name: 'Kokatorimon', time: '04:00 to 06:59', goal: 'Find it before dawn and win.', steps: ['From the swamp, go two screens to the right between 04:00 and 06:59.', 'Win the fight.'], reward: 'Statue near the toilet' } },

  // ---------------------------------------------------------------- Fase 5
  { id: 'greymon', kind: 'recruit', tile: 'TWNA', phase: 4, digi: 'Greymon', level: 'Champion', pp: 2, minPP: 15, fights: [f('Greymon', 4800, 630)],
    pt: { name: 'Greymon', partner: 'Champion ou Ultimate', goal: 'Saia da casa do Jijimon e vença.', steps: ['Fale com Jijimon com 15 PP ou mais.', 'Ao sair, Greymon desafia você. Vença.'], tip: 'Ainda não está forte? Use Auto Pilot dentro da casa para sair sem lutar.', reward: 'Arena' },
    en: { name: 'Greymon', partner: 'Champion or Ultimate', goal: "Leave Jijimon's house and win.", steps: ['Talk to Jijimon with 15 PP or more.', 'On your way out, Greymon challenges you. Win.'], tip: 'Not strong enough yet? Use Auto Pilot inside the house to leave without fighting.', reward: 'Arena' } },
  { id: 'kabuterimon', kind: 'recruit', tile: 'BETL03', phase: 4, digi: 'Kabuterimon', level: 'Champion', pp: 2, needs: ['seadramon', 'greymon'],
    pt: { name: 'Kabuterimon', goal: 'Escolha a 2ª opção na conversa.', steps: ['Na academia da direita, fale com ele e escolha a 2ª opção.'], reward: 'Melhora parte do treino no Green Gym' },
    en: { name: 'Kabuterimon', goal: 'Pick the 2nd option in the conversation.', steps: ['In the gym on the right, talk to Kabuterimon and pick the 2nd option.'], reward: 'Improves some of the training at Green Gym' } },
  { id: 'gekomon', kind: 'step', tile: 'GKYO02', phase: 4, digi: 'Gekomon', needs: ['greymon'], optional: true,
    pt: { name: 'Gekomon', goal: 'Convide-o para a arena.', steps: ['Fale com o Gekomon logo abaixo do ShogunGekomon.'], reward: 'Novos torneios, sem PP' },
    en: { name: 'Gekomon', goal: 'Invite it to the arena.', steps: ['Talk to the Gekomon just below ShogunGekomon.'], reward: 'New tournaments, no PP' } },
  { id: 'leomonstone', kind: 'item', tile: 'LEOM01', phase: 4, item: 'leomonstone', needs: ['meramon'], minPP: 45,
    pt: { name: 'Leomonstone', goal: 'Pegue a tábua na caverna do Leomon.', steps: ['A caverna abre no Drill Tunnel, abaixo do 2º andar.', 'Pegue a tábua na sala da estátua.'], reward: 'Item para recrutar Leomon' },
    en: { name: 'Leomonstone', goal: "Take the tablet from Leomon's cave.", steps: ['The cave opens in Drill Tunnel, below the 2nd floor.', 'Take the tablet in the statue room.'], reward: 'Item needed to recruit Leomon' } },
  { id: 'leomon', kind: 'recruit', tile: 'GIAS09', phase: 4, digi: 'Leomon', level: 'Champion', pp: 2, needs: ['leomonstone'],
    pt: { name: 'Leomon', goal: 'Entregue a tábua.', steps: ['Veja a cena em que Leomon salva Patamon, na tela à direita.', 'Fale com Leomon levando a Leomonstone.'], reward: 'Só os PP' },
    en: { name: 'Leomon', goal: 'Hand over the tablet.', steps: ['Watch the scene where Leomon saves Patamon, on the screen to the right.', 'Talk to Leomon while carrying the Leomonstone.'], reward: 'PP only' } },
  { id: 'nanimon-leomon', kind: 'step', tile: 'LEOM01', phase: 4, digi: 'Nanimon', needs: ['leomon'],
    pt: { name: 'Nanimon da caverna', goal: 'Fale com Nanimon na sala da estátua.', steps: ['Volte à sala da estátua e fale com Nanimon.'], reward: '1 dos 5 encontros' },
    en: { name: 'Cave Nanimon', goal: 'Talk to Nanimon in the statue room.', steps: ['Return to the statue room and talk to Nanimon.'], reward: '1 of 5 encounters' } },
  { id: 'mansion-enter', kind: 'step', tile: 'YAKA11A', phase: 4, enter: true,
    pt: { name: "Entrar na Grey Lord's Mansion", partner: 'Tipo Vírus', goal: 'Volte com um parceiro do tipo Vírus.', steps: ['Leve um parceiro do tipo Vírus até a porta, depois do cemitério.', 'Entre e marque aqui para abrir a área no mapa.'] },
    en: { name: "Enter Grey Lord's Mansion", partner: 'Virus type', goal: 'Come back with a Virus-type partner.', steps: ['Bring a Virus-type partner to the door, past the cemetery.', 'Go in, then mark this to open the area on the map.'] } },
  { id: 'mansionkey', kind: 'item', tile: 'YAKA13', phase: 4, item: 'mansionkey', needs: ['mansion-enter'],
    pt: { name: 'Mansion key', partner: 'Tipo Vírus', goal: 'Examine a lareira.', steps: ['No salão, entre pela porta do lado direito da escada.', 'Siga à esquerda até a sala de jantar.', 'Examine a lareira.'] },
    en: { name: 'Mansion key', partner: 'Virus type', goal: 'Examine the fireplace.', steps: ['In the hall, take the door to the right of the stairs.', 'Go left to the dining room.', 'Examine the fireplace.'] } },
  { id: 'frigkey', kind: 'item', tile: 'YAKA22', phase: 4, item: 'frigkey', needs: ['mansionkey'],
    pt: { name: 'Frig Key', goal: 'Encontre Myotismon atrás do caixão.', steps: ['Suba da sala do banheiro até o sótão.', 'Ande pela borda sul até cair no escritório.', 'Examine o caixão, fale com Myotismon e receba a chave.'], warn: 'A queda tira 30% do HP máximo.' },
    en: { name: 'Frig Key', goal: 'Meet Myotismon behind the coffin.', steps: ['Climb from the bathroom to the attic.', 'Walk along the south edge until you fall into the study.', 'Examine the coffin, talk to Myotismon and get the key.'], warn: 'The fall takes 30% of max HP.' } },
  { id: 'steak', kind: 'item', tile: 'DGHA02', phase: 4, item: 'steak', needs: ['frigkey'],
    pt: { name: 'Steak', goal: 'Recupere a carne do Myotismon.', steps: ['Examine a geladeira na cozinha da mansão.', 'Saia da mansão e pegue o Steak na entrada.', 'Leve ao Myotismon.'] },
    en: { name: 'Steak', goal: "Recover Myotismon's meat.", steps: ['Examine the fridge in the mansion kitchen.', 'Leave the mansion and pick up the Steak at the entrance.', 'Take it to Myotismon.'] } },
  { id: 'skullgreymon', kind: 'recruit', tile: 'SAIB03', phase: 4, digi: 'SkullGreymon', level: 'Ultimate', pp: 3, needs: ['steak', 'shellmon'], minPP: 35, fights: [f('SkullGreymon', 5800, 650)],
    pt: { name: 'SkullGreymon e Myotismon', partner: 'Tipo Vírus', goal: 'Resgate Myotismon no laboratório.', steps: ['Leia o recado 6 no mural do Shellmon.', 'Na mansão, passe pelo quarto do caixão e pela sala de jantar.', 'Tente sair para ver a cena com Devimon.', 'Desça pela porta inferior direita até o laboratório.', 'Vença SkullGreymon e fale 2 vezes com Myotismon na sala anterior.'], reward: 'Os dois viram rivais na arena' },
    en: { name: 'SkullGreymon and Myotismon', partner: 'Virus type', goal: 'Rescue Myotismon in the lab.', steps: ["Read message 6 on Shellmon's board.", 'In the mansion, go through the coffin room and the dining room.', 'Try to leave to see the scene with Devimon.', 'Go down through the bottom right door to the lab.', 'Defeat SkullGreymon and talk to Myotismon 2 times in the previous room.'], reward: 'Both become rivals in the arena' } },
  { id: 'vademon', kind: 'recruit', tile: 'MIHA06', phase: 4, digi: 'Vademon', level: 'Ultimate', pp: 3, needs: ['shellmon'], minPP: 45,
    pt: { name: 'Vademon', goal: 'Pise nas marcas 3 vezes.', steps: ['Pise nas marcas do chão até abrir um texto.', 'Leia o recado 2 no mural do Shellmon e pise de novo.', 'Com 45 PP, leia o recado 8 e pise pela terceira vez.'], reward: 'Restaurante' },
    en: { name: 'Vademon', goal: 'Step on the marks 3 times.', steps: ['Step on the marks on the ground until a text appears.', "Read message 2 on Shellmon's board and step on them again.", 'At 45 PP, read message 8 and step on them a third time.'], reward: 'Restaurant' } },
  { id: 'costume', kind: 'step', tile: 'OMOC02', phase: 4, digi: 'Monzaemon', needs: ['shogun'],
    pt: { name: 'Virar Monzaemon', partner: 'Numemon', goal: 'Leve um Numemon à casa da fantasia.', steps: ['Vindo de Freezeland, fale com Cherrymon em Misty Trees.', 'Na casa da esquerda, examine a fantasia com um Numemon.'], tip: 'Um item de evolução para Monzaemon também funciona.' },
    en: { name: 'Become Monzaemon', partner: 'Numemon', goal: 'Bring a Numemon to the costume house.', steps: ['Coming from Freezeland, talk to Cherrymon in Misty Trees.', 'In the house on the left, examine the costume with a Numemon.'], tip: 'A Monzaemon digivolution item also works.' } },
  { id: 'gear', kind: 'item', tile: 'OMOC08', phase: 4, item: 'gear', needs: ['costume'], fights: [f('WaruMonzaemon', 5200, 680)],
    pt: { name: 'Gear', goal: 'Vença WaruMonzaemon na mansão.', steps: ['Fale com Tinmon para abrir a mansão.', 'Suba pelas portas com "?". As erradas tiram 10% do HP.', 'Na sala das caixas, vença WaruMonzaemon e pegue a Gear.'] },
    en: { name: 'Gear', goal: 'Defeat WaruMonzaemon in the mansion.', steps: ['Talk to Tinmon to open the mansion.', 'Go up through the doors marked "?". The wrong ones take 10% of HP.', 'In the box room, defeat WaruMonzaemon and take the Gear.'] } },
  { id: 'monzaemon', kind: 'recruit', tile: 'OMOC03', phase: 4, digi: 'Monzaemon', level: 'Ultimate', pp: 3, needs: ['gear'],
    pt: { name: 'Monzaemon', goal: 'Entregue a Gear ao Tinmon.', steps: ['Volte à casa da direita e entregue a Gear.'], reward: 'Fantasia na casa do Jijimon' },
    en: { name: 'Monzaemon', goal: 'Give the Gear to Tinmon.', steps: ['Return to the house on the right and hand over the Gear.'], reward: "Costume in Jijimon's house" } },
  { id: 'nanimon-toy', kind: 'step', tile: 'OMOC08', phase: 4, digi: 'Nanimon', needs: ['monzaemon'],
    pt: { name: 'Nanimon dos brinquedos', goal: 'Fale com Nanimon na sala das caixas.', steps: ['Volte à última sala da mansão e fale com Nanimon.'], reward: '1 dos 5 encontros' },
    en: { name: 'Toy Nanimon', goal: 'Talk to Nanimon in the box room.', steps: ['Return to the last room of the mansion and talk to Nanimon.'], reward: '1 of 5 encounters' } },

  // ---------------------------------------------------------------- Fase 6
  { id: 'giro-fight', kind: 'step', tile: 'FACT08B', phase: 5, digi: 'Giromon', needs: ['whamon'], fights: [f('Giromon', 5700, 690)],
    pt: { name: 'Luta contra Giromon', time: '12:00 ou 00:00', goal: 'Entre na fábrica na troca de guarda.', steps: ['Vá a Factorial Town com Whamon.', 'Às 12:00 ou 00:00, saia pela direita do pátio e entre na fábrica.', 'Na segunda sala, use a porta esquerda e vença Giromon.', 'Depois, fale com Andromon.'] },
    en: { name: 'Giromon fight', time: '12:00 or 00:00', goal: 'Enter the factory at the changing of the guard.', steps: ['Go to Factorial Town with Whamon.', 'At 12:00 or 00:00, leave the courtyard on the right and enter the factory.', 'In the second room, take the left door and defeat Giromon.', 'Then talk to Andromon.'] } },
  { id: 'numemon', kind: 'recruit', tile: 'FACT11B', phase: 5, digi: 'Numemon', level: 'Champion', pp: 1, needs: ['giro-fight'], fights: [f('Numemon', 200, 40)],
    pt: { name: 'Numemon', goal: 'Desça ao esgoto e vença.', steps: ['Depois de falar com Andromon, a névoa do esgoto some.', 'Desça pelo bueiro do pátio e vença Numemon.'], reward: 'Loja secreta' },
    en: { name: 'Numemon', goal: 'Go down to the sewer and win.', steps: ['After you talk to Andromon, the sewer fog clears.', 'Go down the manhole in the courtyard and defeat Numemon.'], reward: 'Secret shop' } },
  { id: 'andromon', kind: 'recruit', tile: 'FACT06', phase: 5, digi: 'Andromon', level: 'Ultimate', pp: 3, needs: ['giro-fight', 'numemon'],
    pt: { name: 'Andromon', goal: 'Fale com ele com a cidade bem desenvolvida.', steps: ['Fale com Andromon depois de recrutar Numemon.', 'Tenha loja grande, restaurante e clínica na cidade.', 'Fale mais 2 vezes com ele.'], tip: 'As fontes divergem sobre a 4ª construção: uma cita a arena, outra a academia.', reward: 'Libera o convite ao Giromon' },
    en: { name: 'Andromon', goal: 'Talk to it once the city is well developed.', steps: ['Talk to Andromon after recruiting Numemon.', 'Have a large shop, a restaurant and a clinic in the city.', 'Talk to it 2 more times.'], tip: 'Sources disagree on the 4th building: one says the arena, another the gym.', reward: 'Lets you invite Giromon' } },
  { id: 'giromon', kind: 'recruit', tile: 'FACT08B', phase: 5, digi: 'Giromon', level: 'Ultimate', pp: 3, needs: ['andromon'],
    pt: { name: 'Giromon', goal: 'Volte à oficina e converse.', steps: ['Com Andromon na cidade, fale com Giromon de novo.'], warn: 'O jukebox que ele traz pode travar o jogo nas versões NTSC. Não use.', reward: 'Jukebox no restaurante' },
    en: { name: 'Giromon', goal: 'Return to the workshop and talk.', steps: ['With Andromon in the city, talk to Giromon again.'], warn: 'The jukebox it brings can freeze the game on NTSC versions. Do not use it.', reward: 'Jukebox in the restaurant' } },
  { id: 'nanimon-sewer', kind: 'step', tile: 'FACT11B', phase: 5, digi: 'Nanimon', needs: ['andromon'],
    pt: { name: 'Nanimon do esgoto', goal: 'Fale com Nanimon no esgoto.', steps: ['Volte ao esgoto e fale com Nanimon.'], reward: '1 dos 5 encontros' },
    en: { name: 'Sewer Nanimon', goal: 'Talk to Nanimon in the sewer.', steps: ['Return to the sewer and talk to Nanimon.'], reward: '1 of 5 encounters' } },
  { id: 'metalmamemon', kind: 'recruit', tile: 'FACT02', phase: 5, digi: 'MetalMamemon', level: 'Ultimate', pp: 3, needs: ['whamon'], fights: [f('MetalMamemon', 5600, 630)],
    pt: { name: 'MetalMamemon', time: 'Aparição rara (3%)', goal: 'Entre e saia da tela até ele aparecer.', steps: ['Fica logo depois do porto do Whamon.', 'Repita a entrada até ele surgir e vença.'], reward: 'Rival no curling com prêmios especiais' },
    en: { name: 'MetalMamemon', time: 'Rare appearance (3%)', goal: 'Leave and re-enter the screen until it appears.', steps: ["It is right after Whamon's harbor.", 'Keep re-entering until it shows up, then win.'], reward: 'Curling rival with special prizes' } },
  { id: 'mamemon', kind: 'recruit', tile: 'MIHA01', phase: 5, digi: 'Mamemon', level: 'Ultimate', pp: 3, fights: [f('Mamemon', 4800, 650)],
    pt: { name: 'Mamemon', time: 'Aparição rara (3%)', goal: 'Entre e saia da tela até ele aparecer.', steps: ['Repita a entrada no topo da montanha até ele surgir.', 'Vença a luta.'], reward: 'Loja secreta com discos' },
    en: { name: 'Mamemon', time: 'Rare appearance (3%)', goal: 'Leave and re-enter the screen until it appears.', steps: ['Keep re-entering the mountaintop until it shows up.', 'Win the fight.'], reward: 'Secret shop with disks' } },
  { id: 'ninjamon', kind: 'recruit', tile: 'MAYO08A', phase: 5, digi: 'Ninjamon', level: 'Champion', pp: 2, anyOf: ['numemon', 'mojyamon', 'mamemon', 'devimon'], fights: [f('Ninjamon', 3800, 620)],
    pt: { name: 'Ninjamon', goal: 'Vença-o no lado da cidade.', steps: ['Tenha alguém trabalhando na loja secreta.', 'Desça a trilha da ponte, no lado de File City.', 'Aceite a luta e vença.'], reward: 'Informações sobre itens' },
    en: { name: 'Ninjamon', goal: 'Defeat it on the city side.', steps: ['Have someone working at the secret shop.', 'Go down the bridge trail, on the File City side.', 'Accept the fight and win.'], reward: 'Information about items' } },
  { id: 'piximon', kind: 'recruit', tile: 'TROP01', phase: 5, digi: 'Piximon', level: 'Ultimate', pp: 3, fights: [f('Piximon', 5200, 680)],
    pt: { name: 'Piximon', time: 'Aparição rara (3%)', goal: 'Entre e saia da tela até ele aparecer.', steps: ['Repita a entrada na selva até ele surgir perto da palmeira.', 'Vença a luta.'], reward: 'Vende o Training Manual às vezes' },
    en: { name: 'Piximon', time: 'Rare appearance (3%)', goal: 'Leave and re-enter the screen until it appears.', steps: ['Keep re-entering the jungle until it shows up near the palm tree.', 'Win the fight.'], reward: 'Sometimes sells the Training Manual' } },
  { id: 'etemon', kind: 'recruit', tile: 'MAYO04A', phase: 5, digi: 'Etemon', level: 'Ultimate', pp: 3, minPP: 50, fights: [f('Etemon', 5600, 700)],
    pt: { name: 'Etemon', goal: 'Bata na porta da árvore e vença.', steps: ['Com 50 PP, interaja com a porta da árvore.', 'Vença a luta.'], warn: 'Ele tira 30% do HP máximo antes da luta.', reward: 'Vende Gold banana na ponte' },
    en: { name: 'Etemon', goal: 'Knock on the tree door and win.', steps: ['At 50 PP, interact with the door in the tree.', 'Win the fight.'], warn: 'It takes 30% of max HP before the fight.', reward: 'Sells Gold banana on the bridge' } },

  // ---------------------------------------------------------------- Fase 7
  { id: 'airdra-fight', kind: 'step', tile: 'TWNA', phase: 6, digi: 'Airdramon', minPP: 50, fights: [f('Airdramon', 4400, 610)],
    pt: { name: 'Luta contra Airdramon', goal: 'Saia da casa do Jijimon e vença.', steps: ['Fale com Jijimon com 50 PP ou mais.', 'Ao sair, vença Airdramon.'], warn: 'Ele tira 10% do HP máximo antes da luta.' },
    en: { name: 'Airdramon fight', goal: "Leave Jijimon's house and win.", steps: ['Talk to Jijimon with 50 PP or more.', 'On your way out, defeat Airdramon.'], warn: 'It takes 10% of max HP before the fight.' } },
  { id: 'devimon', kind: 'recruit', tile: 'MGEN06', phase: 6, digi: 'Devimon', level: 'Champion', pp: 2, minPP: 50, fights: [f('Devimon', 6800, 780)],
    pt: { name: 'Devimon', goal: 'Vença no nível 6.', steps: ['Suba Mt. Infinity até o nível 6 e vença.'], reward: 'Loja secreta com DV Chips' },
    en: { name: 'Devimon', goal: 'Win on level 6.', steps: ['Climb Mt. Infinity to level 6 and win.'], reward: 'Secret shop with DV Chips' } },
  { id: 'megadramon', kind: 'recruit', tile: 'MGEN10', phase: 6, digi: 'Megadramon', level: 'Ultimate', pp: 3, minPP: 50, fights: [f('Megadramon', 7500, 850)],
    pt: { name: 'Megadramon', goal: 'Aceite a luta no nível 10.', steps: ['Pegue o caminho lateral no nível 10.', 'Escolha lutar e vença.'], warn: 'Um dos guias diz que só dá para recrutá-lo antes do final. Não deixe para depois.', reward: 'Só os PP' },
    en: { name: 'Megadramon', goal: 'Accept the fight on level 10.', steps: ['Take the side path on level 10.', 'Choose to fight and win.'], warn: 'One guide says it can only be recruited before the ending. Do not leave it for later.', reward: 'PP only' } },
  { id: 'metalgreymon', kind: 'recruit', tile: 'MGEN98', phase: 6, digi: 'MetalGreymon', level: 'Ultimate', pp: 3, minPP: 50, fights: [f('MetalGreymon', 8600, 900)],
    pt: { name: 'MetalGreymon', goal: 'Vença antes da sala final.', steps: ['Siga o caminho de cima depois do nível 10.', 'Vença a luta.'], reward: 'Apelidos para o parceiro' },
    en: { name: 'MetalGreymon', goal: 'Win before the final room.', steps: ['Take the upper path after level 10.', 'Win the fight.'], reward: 'Nicknames for your partner' } },
  { id: 'machinedramon', kind: 'step', tile: 'MGEN99', phase: 6, digi: 'Machinedramon', needs: ['metalgreymon'], fights: [f('Machinedramon', 9000, 950)],
    pt: { name: 'Chefe final', goal: 'Vença Machinedramon.', steps: ['Enfrente Analogman na sala final.', 'Vença Machinedramon.'] },
    en: { name: 'Final boss', goal: 'Defeat Machinedramon.', steps: ['Face Analogman in the final room.', 'Defeat Machinedramon.'] } },
  { id: 'airdramon', kind: 'recruit', tile: 'TWNA', phase: 6, digi: 'Airdramon', level: 'Champion', pp: 2, needs: ['airdra-fight', 'machinedramon'],
    pt: { name: 'Airdramon', goal: 'Entra sozinho depois do final.', steps: ['Vença o chefe final.', 'Airdramon se recupera e passa a morar na cidade.'], reward: 'Vidente na arena' },
    en: { name: 'Airdramon', goal: 'Joins on its own after the ending.', steps: ['Defeat the final boss.', 'Airdramon recovers and moves into the city.'], reward: 'Fortune teller at the arena' } },
  { id: 'digitamamon', kind: 'recruit', tile: 'MGEN99', phase: 6, digi: 'Digitamamon', level: 'Ultimate', pp: 3, needs: ['machinedramon'], fights: [f('Digitamamon', 9999, 999)],
    pt: { name: 'Digitamamon', goal: 'Volte à sala final e vença.', steps: ['Depois do final, volte à última sala.', 'Vença a luta.'], reward: 'Restaurante' },
    en: { name: 'Digitamamon', goal: 'Return to the final room and win.', steps: ['After the ending, return to the last room.', 'Win the fight.'], reward: 'Restaurant' } },
]

export const NANIMON_IDS = OBJECTIVES.filter((o) => o.id.startsWith('nanimon-')).map((o) => o.id)
export const OBJ_BY_ID = new Map(OBJECTIVES.map((o) => [o.id, o]))
/** Marcos de prosperidade que liberam objetivos. */
export const PP_MILESTONES = [
  { pp: 15, label: same('Greymon'), digi: 'Greymon' },
  { pp: 35, label: t('o laboratório', 'the lab'), digi: 'SkullGreymon' },
  { pp: 45, label: t('Leomon e Vademon', 'Leomon and Vademon'), digi: 'Leomon' },
  { pp: 50, label: same('Mt. Infinity'), digi: 'Airdramon' },
]
