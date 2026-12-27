// Layout próprio do mapa. Coordenadas em "passos" de grade (ver PITCH em lib/geometry.ts).
import { same, t, type Text } from '../i18n/lang.ts'

export type Feature = 'toilet' | 'training' | 'shop' | 'birdra'

export interface Region { id: string; name: string; color: string; label: [number, number] }
export interface Tile {
  id: string
  region: string
  x: number
  y: number
  name: Text
  codes: string[]
  img: string
  features: Feature[]
  note?: Text
}
export interface Edge {
  a: string
  b: string
  /** pontos intermediários em coordenadas de grade */
  via?: [number, number][]
  /** passagem que só abre depois de um evento, ou de mão única */
  gated?: Text
  /** objetivos (ids) e PP que abrem a passagem. Sem isto, a passagem conta como livre. */
  opens?: Opens
  /** só dá para ir de a para b */
  oneWay?: boolean
}
export type Opens = (string | number)[]

export const REGIONS: Region[] = [
  { id: 'city', name: 'File City', color: '#e9b949', label: [2.7, -1.2] },
  { id: 'native', name: 'Native Forest', color: '#55ad4a', label: [0, 0] },
  { id: 'beetle', name: 'Beetle Land', color: '#9ab33f', label: [-1, 5.42] },
  { id: 'drill', name: 'Drill Tunnel', color: '#a8744b', label: [-3.7, -1] },
  { id: 'lava', name: 'Lava Cave', color: '#d2512f', label: [-5.05, -3.35] },
  { id: 'leomon', name: "Leomon's Cave", color: '#8c9c74', label: [-4.7, 2.35] },
  { id: 'panorama', name: 'Mt. Panorama', color: '#6ab987', label: [-1.2, -3.35] },
  { id: 'savanna', name: 'Gear Savanna', color: '#d3c04f', label: [-2, -5.7] },
  { id: 'trash', name: 'Trash Mountain', color: '#948ea0', label: [0, -9.05] },
  { id: 'factorial', name: 'Factorial Town', color: '#8aa1ba', label: [-3, -11.05] },
  { id: 'geko', name: 'Geko Swamp', color: '#64a86c', label: [1.9, -5.62] },
  { id: 'misty', name: 'Misty Trees', color: '#68a8a5', label: [5.2, -5.62] },
  { id: 'toy', name: 'Toy Town', color: '#ec86b8', label: [4.7, -12.05] },
  { id: 'infinity', name: 'Mt. Infinity', color: '#35ad63', label: [3.7, -4.55] },
  { id: 'bridge', name: 'Digimon Bridge', color: '#c99a5b', label: [4.45, 0] },
  { id: 'tropical', name: 'Tropical Jungle', color: '#37b670', label: [6.9, -1] },
  { id: 'dino', name: 'Ancient Dino Region', color: '#c9944f', label: [13.3, 0] },
  { id: 'overdell', name: 'Overdell', color: '#8b88ae', label: [6.9, -3.35] },
  { id: 'mansion', name: "Grey Lord's Mansion", color: '#9a6cb0', label: [9.2, -7.7] },
  { id: 'lab', name: 'Underground Lab', color: '#7b93b6', label: [11.2, -6.7] },
  { id: 'canyon', name: 'Great Canyon', color: '#dc8b53', label: [13.6, -5.35] },
  { id: 'ogre', name: 'Ogre Fortress', color: '#b0645d', label: [16.95, -6.35] },
  { id: 'freeze', name: 'Freezeland', color: '#d5ecf7', label: [14.6, -10.7] },
  { id: 'ice', name: 'Ice Sanctuary', color: '#b3cbf2', label: [10.25, -10.7] },
  { id: 'beach', name: 'Secret Beach Cave', color: '#e2cd8c', label: [18.5, -9] },
  { id: 'back', name: 'Back Dimension', color: '#7a5cb5', label: [18.2, -12] },
]

type Row = [id: string, region: string, x: number, y: number, name: Text, extra?: { codes?: string[]; img?: string; f?: Feature[]; note?: Text }]
const rows: Row[] = [
  // File City
  ['TWNA', 'city', 2.7, -1.2, t('Praça do Jijimon', "Jijimon's Plaza"), { codes: ['TWNA02'], img: 'TWNA02', f: ['toilet'], note: t('Casa do Jijimon, restaurante e arena. O caminho para Mt. Infinity abre aqui.', "Jijimon's house, restaurant and arena. The path to Mt. Infinity opens here.") }],
  ['TWNB', 'city', 2.7, 0, t('Centro da cidade', 'City center'), { codes: ['TWNB01'], img: 'TWNB01', f: ['shop', 'birdra'], note: t('Horta de carne, banco, lojas, clínica e Birdra Transport.', 'Meat farm, bank, shops, clinic and Birdra Transport.') }],
  ['TRAI00', 'city', 1.35, -1.2, same('Green Gym'), { f: ['training'] }],
  // Native Forest
  ['MAYO01_2', 'native', 0, 0, t('Encruzilhada', 'Crossroads'), { codes: ['MAYO01_2', 'MAYO02_2'], note: t('A saída norte fica bloqueada até você vencer Meramon.', 'The north exit stays blocked until you defeat Meramon.') }],
  ['MAYO00', 'native', 1.35, 0, t('Entrada da floresta', 'Forest entrance')],
  ['MAYO01', 'native', 0, 1, t('Banheiro da floresta', 'Forest toilet'), { f: ['toilet'] }],
  ['MAYO02', 'native', 1, 1, same("Kunemon's Bed")],
  ['MAYO03', 'native', 0, 2, t('Clareira do Palmon', "Palmon's clearing")],
  ['MAYO04A', 'native', 1, 2, t('Árvore do Etemon', "Etemon's tree")],
  ['MAYO04B', 'native', 2, 2, t('Trilha para o mar', 'Trail to the sea')],
  ['MAYO05', 'native', 2, 3, same('Coela Point')],
  ['MAYO10', 'native', -1, 1, t('Dragon Eye Lake Norte', 'Dragon Eye Lake North'), { f: ['shop'], note: t('Ponto de pesca com máquina de venda.', 'Fishing spot with a vending machine.') }],
  ['MAYO06', 'native', -1, 2, t('Dragon Eye Lake Sul', 'Dragon Eye Lake South'), { note: t('Use a Blue Flute na margem para ir a Beetle Land.', 'Use the Blue Flute on the shore to go to Beetle Land.') }],
  // Beetle Land
  ['BETL01', 'beetle', -1, 3.35, t('Chegada pelo lago', 'Lake arrival'), { f: ['birdra'] }],
  ['BETL02', 'beetle', -1, 4.35, t('Praça do torneio', 'Tournament plaza')],
  ['BETL03', 'beetle', 0, 4.35, t('Academia do Kabuterimon', "Kabuterimon's gym"), { f: ['training'] }],
  ['BETL04', 'beetle', -2, 4.35, t('Academia do Kuwagamon', "Kuwagamon's gym"), { f: ['training'] }],
  // Drill Tunnel
  ['MAYO11', 'drill', -1.35, 0, t('Entrada do túnel', 'Tunnel entrance')],
  ['TUNN01', 'drill', -2.35, 0, t('Corredor de entrada', 'Entry corridor')],
  ['TUNN02', 'drill', -3.7, 0, t('2º andar (central)', '2nd floor (central)')],
  ['TUNN04', 'drill', -4.7, 0, t('Cozinha do Drimogemon', "Drimogemon's kitchen")],
  ['TUNN03', 'drill', -3.7, 1, t('3º andar', '3rd floor'), { codes: ['TUNN03', 'TUNN03_2'], img: 'TUNN03_2', note: t('A caverna do Leomon abre com Meramon na cidade e 45 PP.', "Leomon's cave opens with Meramon in the city and 45 PP.") }],
  ['TUNN05', 'drill', -3.7, -1, t('Lago subterrâneo', 'Underground lake')],
  ['TUNN06', 'drill', -3.7, -2, t('Entrada da Lava Cave', 'Lava Cave entrance')],
  ['LEOM02', 'leomon', -3.7, 2.35, t('Entrada da caverna', 'Cave entrance')],
  ['LEOM01', 'leomon', -4.7, 2.35, t('Sala da estátua', 'Statue room')],
  // Lava Cave
  ['TUNN07', 'lava', -5.05, -2, t('Entrada da lava', 'Lava entrance'), { codes: ['TUNN07', 'TUNN07_2', 'TUNN07_3'] }],
  ['TUNN08', 'lava', -5.05, -3.35, t('Câmara do Meramon', "Meramon's chamber"), { codes: ['TUNN08', 'TUNN08_2', 'TUNN08_3'] }],
  ['TUNN10', 'lava', -6.05, -3.35, t('Sala escondida', 'Hidden room'), { note: t('Passagem secreta na parede leste.', 'Secret passage in the east wall.') }],
  ['TUNN09', 'lava', -4.05, -3.35, t('Saída para Mt. Panorama', 'Exit to Mt. Panorama')],
  // Mt. Panorama
  ['MIHA00', 'panorama', 0, -1.35, t('Subida da floresta', 'Climb from the forest')],
  ['MIHA05', 'panorama', 0, -2.35, t('Campo de esporos', 'Spore field')],
  ['MIHA06', 'panorama', 1, -2.35, t('Marcas no chão', 'Ground marks')],
  ['MIHA01', 'panorama', 0, -3.35, t('Topo da montanha', 'Mountaintop')],
  ['MIHA02', 'panorama', -1, -3.35, t('Descida para a savana', 'Descent to the savanna')],
  ['MIHA04A', 'panorama', -2, -3.35, t('Pé da montanha', 'Foot of the mountain'), { codes: ['MIHA04A', 'MIHA04B'], f: ['toilet'] }],
  // Gear Savanna
  ['GIAS00', 'savanna', -2, -4.7, t('Entrada da savana', 'Savanna entrance')],
  ['GIAS01', 'savanna', -2, -5.7, t('Pouso da Birdramon', 'Birdramon landing'), { f: ['birdra'] }],
  ['GIAS06A', 'savanna', -3, -5.7, same('Recycle Shop'), { codes: ['GIAS06A', 'GIAS06B'], img: 'GIAS06B', f: ['shop'] }],
  ['GIAS02', 'savanna', -2, -6.7, t('Portão de Factorial', 'Factorial gate')],
  ['GIAS03', 'savanna', -1, -6.7, t('Campo do Patamon', "Patamon's field")],
  ['GIAS04', 'savanna', -1, -5.7, t('Campo da Biyomon', "Biyomon's field")],
  ['GIAS08', 'savanna', 0, -6.7, t('Banheiro da savana', 'Savanna toilet'), { f: ['toilet'] }],
  ['GIAS05', 'savanna', 1, -4.7, t('Trilha leste', 'East trail'), { f: ['shop'] }],
  ['GIAS07', 'savanna', 1, -5.7, t('Resgate do Patamon', "Patamon's rescue")],
  ['GIAS09', 'savanna', 0, -5.7, t('Academia do Leomon', "Leomon's gym"), { f: ['training'] }],
  ['GOMI01', 'trash', 0, -8.05, t('Pé do lixão', 'Foot of the dump')],
  ['GOMI02', 'trash', 0, -9.05, t('Reino dos Sukamon', 'Sukamon kingdom'), { f: ['training'] }],
  // Factorial Town
  ['FACT05', 'factorial', -2, -8.05, t('Saída para a savana', 'Exit to the savanna')],
  ['FACT03', 'factorial', -3, -8.05, t('Pátio central', 'Central courtyard')],
  ['FACT02', 'factorial', -4, -8.05, t('Doca interna', 'Inner dock')],
  ['FACT01', 'factorial', -5, -8.05, t('Porto do Whamon', "Whamon's harbor")],
  ['FACT11B', 'factorial', -4, -9.05, t('Esgoto', 'Sewer'), { codes: ['FACT11A', 'FACT11B'] }],
  ['FACT06', 'factorial', -3, -9.05, t('Casa do Andromon', "Andromon's house")],
  ['FACT04', 'factorial', -2, -9.05, t('Portão da fábrica', 'Factory gate')],
  ['FACT09', 'factorial', -2, -10.05, t('Entrada da fábrica', 'Factory entrance')],
  ['FACT07', 'factorial', -3, -10.05, t('Linha de montagem', 'Assembly line')],
  ['FACT08B', 'factorial', -4, -10.05, t('Oficina do Giromon', "Giromon's workshop"), { codes: ['FACT08A', 'FACT08B'] }],
  ['FACT10', 'factorial', -3, -11.05, t('Remodelagem', 'Remodeling')],
  // Geko Swamp
  ['STIC01', 'geko', 1.35, -6.7, t('Entrada do pântano', 'Swamp entrance')],
  ['STIC02', 'geko', 2.35, -6.7, t('Pântano dos Otamamon', 'Otamamon swamp'), { f: ['toilet'] }],
  ['GKYO01', 'geko', 2.35, -7.7, same('Volume Villa')],
  ['GKYO02', 'geko', 2.35, -8.7, t('Salão do ShogunGekomon', 'ShogunGekomon hall'), { f: ['shop'], note: t('Troca pontos de mérito por prêmios, como a Amazing Rod.', 'Trades merit points for prizes, such as the Amazing Rod.') }],
  // Misty Trees
  ['MIST01', 'misty', 3.7, -6.7, t('Entrada pelo pântano', 'Swamp side entrance')],
  ['MIST06', 'misty', 3.7, -7.7, t('Esconderijo do Gabumon', "Gabumon's hideout")],
  ['MIST02', 'misty', 4.7, -6.7, t('Clareira dos MoriShellmon', 'MoriShellmon clearing')],
  ['MIST03', 'misty', 5.7, -6.7, t('Clareira da madrugada', 'Before-dawn clearing')],
  ['MIST04', 'misty', 4.7, -7.7, t('Trilha do Cherrymon', "Cherrymon's trail")],
  ['MIST05', 'misty', 4.7, -8.7, same('Cherrymon'), { f: ['birdra'] }],
  ['MIST07', 'misty', 5.7, -8.7, t('Entrada por Freezeland', 'Freezeland side entrance')],
  // Toy Town
  ['OMOC01', 'toy', 4.7, -10.05, t('Praça dos brinquedos', 'Toy plaza')],
  ['OMOC02', 'toy', 3.7, -10.05, t('Casa da fantasia', 'Costume house')],
  ['OMOC03', 'toy', 5.7, -10.05, t('Casa do Tinmon', "Tinmon's house")],
  ['OMOC04', 'toy', 4.7, -11.05, t('Mansão 1º andar', 'Mansion 1st floor')],
  ['OMOC05', 'toy', 3.7, -11.05, t('Mansão 2º andar', 'Mansion 2nd floor')],
  ['OMOC06', 'toy', 3.7, -12.05, t('Mansão 3º andar', 'Mansion 3rd floor')],
  ['OMOC07', 'toy', 4.7, -12.05, t('Mansão 4º andar', 'Mansion 4th floor')],
  ['OMOC08', 'toy', 5.7, -12.05, t('Sala das caixas', 'Box room')],
  // Mt. Infinity
  ['MGEN01', 'infinity', 2.7, -2.55, t('Nível 1', 'Level 1')],
  ['MGEN02', 'infinity', 3.7, -2.55, t('Nível 2', 'Level 2')],
  ['MGEN03', 'infinity', 4.7, -2.55, t('Nível 3', 'Level 3')],
  ['MGEN04', 'infinity', 5.7, -2.55, t('Nível 4', 'Level 4')],
  ['MGEN05', 'infinity', 5.7, -3.55, t('Nível 5', 'Level 5')],
  ['MGEN06', 'infinity', 4.7, -3.55, t('Nível 6', 'Level 6')],
  ['MGEN07', 'infinity', 3.7, -3.55, t('Nível 7', 'Level 7')],
  ['MGEN08', 'infinity', 2.7, -3.55, t('Nível 8', 'Level 8')],
  ['MGEN09', 'infinity', 2.7, -4.55, t('Nível 9', 'Level 9')],
  ['MGEN10', 'infinity', 3.7, -4.55, t('Nível 10', 'Level 10')],
  ['MGEN98', 'infinity', 4.7, -4.55, t('Caminho final', 'Final path')],
  ['MGEN99', 'infinity', 5.7, -4.55, t('Sala final', 'Final room')],
  // Ponte e selva
  ['MAYO08A', 'bridge', 4.45, 0, same('Digimon Bridge'), { codes: ['MAYO08A', 'MAYO08B'], f: ['shop'], note: t('Quebrada no começo. É consertada depois da carona do Coelamon.', "Broken at first. It gets repaired after Coelamon's ride.") }],
  ['TROP00', 'tropical', 5.9, 0, t('Praia', 'Beach'), { f: ['shop'] }],
  ['TROP01', 'tropical', 6.9, 0, t('Entrada da selva', 'Jungle entrance')],
  ['TROP02', 'tropical', 6.9, -1, t('Banheiro da selva', 'Jungle toilet'), { f: ['toilet'] }],
  ['TROP03', 'tropical', 8.25, -1, t('Jardim do Vegiemon', "Vegiemon's garden")],
  ['TROP04', 'tropical', 9.6, -1, t('Manguezal norte', 'North mangrove')],
  ['TROP05', 'tropical', 9.6, 0, t('Manguezal sul', 'South mangrove')],
  ['TROP06', 'tropical', 10.95, 0, same('Amida Forest')],
  // Ancient Dino Region
  ['KODA00', 'dino', 12.3, 0, t('Entrada dos dinos', 'Dino entrance'), { f: ['toilet', 'birdra'] }],
  ['KODA01', 'dino', 13.3, 0, t('Glacial: entrada', 'Glacial: entrance')],
  ['KODA02', 'dino', 14.3, 0, t('Glacial: máquina', 'Glacial: machine'), { f: ['shop'] }],
  ['KODA03', 'dino', 14.3, 1, t('Portal do tempo', 'Time portal')],
  ['KODA04', 'dino', 14.3, 2, t('Speedy: entrada', 'Speedy: entrance'), { note: t('O tempo passa muito mais rápido em toda a Speedy Region.', 'Time passes much faster throughout Speedy Region.') }],
  ['KODA05', 'dino', 14.3, 3, t('Túnel de ossos', 'Bone tunnel')],
  ['KODA06', 'dino', 15.3, 3, t('Fim do túnel', 'End of the tunnel')],
  ['KODA08', 'dino', 13.3, 3, t('Passagem secreta', 'Secret passage'), { note: t('Entrada à esquerda, perto da última costela do túnel de ossos.', 'Entrance on the left, near the last rib of the bone tunnel.') }],
  ['KODA07', 'dino', 12.3, 3, t('Cratera do Meteormon', "Meteormon's crater")],
  // Overdell e mansão
  ['DGHA01', 'overdell', 6.9, -2.35, same('Overdell')],
  ['DGHA02', 'overdell', 6.9, -3.35, t('Cemitério', 'Cemetery')],
  ['YAKA11A', 'mansion', 9.2, -4.7, t('Salão principal', 'Main hall'), { codes: ['YAKA11A', 'YAKA11B'], note: t('Só abre com um parceiro do tipo Vírus.', 'Only opens with a Virus-type partner.') }],
  ['YAKA13', 'mansion', 8.2, -4.7, t('Sala de jantar', 'Dining room'), { codes: ['YAKA13', 'YAKA26'] }],
  ['YAKA15', 'mansion', 9.2, -5.7, t('Banheiro da mansão', 'Mansion bathroom'), { f: ['toilet'] }],
  ['YAKA14', 'mansion', 8.2, -5.7, t('Cozinha', 'Kitchen')],
  ['YAKA12', 'mansion', 7.2, -5.7, t('Despensa', 'Pantry')],
  ['YAKA16', 'mansion', 9.2, -6.7, t('Escada do sótão', 'Attic stairs')],
  ['YAKA02', 'mansion', 8.2, -6.7, t('Sótão', 'Attic'), { note: t('Ande pela borda sul para cair no escritório. A queda tira 30% do HP.', 'Walk along the south edge to fall into the study. The fall takes 30% of HP.') }],
  ['YAKA23', 'mansion', 8.2, -7.7, t('Escritório', 'Study')],
  ['YAKA22', 'mansion', 7.2, -7.7, t('Quarto do caixão', 'Coffin room')],
  ['CHKA01', 'mansion', 7.2, -8.7, t('Porão', 'Basement')],
  ['YAKA24', 'mansion', 10.2, -6.7, t('Biblioteca', 'Library')],
  ['YAKA17', 'mansion', 10.2, -7.7, t('Sala dos chips', 'Chip room')],
  ['YAKA25', 'mansion', 10.2, -5.7, t('Lareira leste', 'East fireplace')],
  ['YAKA18', 'mansion', 10.2, -4.7, t('Elevador do laboratório', 'Lab elevator')],
  ['SAIB02', 'lab', 11.35, -4.7, t('Saída do elevador', 'Elevator exit')],
  ['SAIB01', 'lab', 11.35, -5.7, t('Corredor escuro', 'Dark corridor')],
  ['SAIB03', 'lab', 11.35, -6.7, t('Laboratório', 'Lab')],
  // Great Canyon
  ['GCAN01', 'canyon', 8.25, -2.35, t('Ponte invisível', 'Invisible bridge')],
  ['GCAN09', 'canyon', 13.6, -2.35, t('Banheiro do cânion', 'Canyon toilet'), { f: ['toilet'] }],
  ['GCAN11', 'canyon', 14.6, -2.35, same('Monochrome Shop'), { f: ['shop'] }],
  ['GCAN08_2', 'canyon', 13.6, -3.35, t('Bifurcação', 'Fork'), { codes: ['GCAN08_1', 'GCAN08_2'] }],
  ['GCAN02', 'canyon', 14.6, -3.35, t('Saída da fortaleza', 'Fortress exit')],
  ['GCAN03', 'canyon', 13.6, -4.35, t('Elevador', 'Elevator'), { f: ['birdra'] }],
  ['GCAN10', 'canyon', 12.6, -4.35, t('Ninho da Birdramon', "Birdramon's nest")],
  ['GCAN06', 'canyon', 14.6, -4.35, t('Fundo do cânion', 'Canyon floor')],
  ['GCAN07', 'canyon', 15.6, -4.35, t('Beco do penhasco', 'Cliff dead end')],
  ['GCAN05', 'canyon', 14.6, -5.35, t('Frente da fortaleza', 'Fortress front')],
  ['GCAN04', 'canyon', 12.6, -5.65, t('Ilha do Shellmon', "Shellmon's island"), { codes: ['GCAN04', 'GCAN04_2'], img: 'GCAN04_2' }],
  // Ogre Fortress
  ['OGRE00', 'ogre', 15.95, -5.35, t('Entrada da fortaleza', 'Fortress entrance')],
  ['OGRE01', 'ogre', 16.95, -5.35, t('Corredor', 'Corridor')],
  ['OGRE04', 'ogre', 16.95, -6.35, t('Depósito', 'Storeroom')],
  ['OGRE02', 'ogre', 16.95, -4.35, t('Cozinha', 'Kitchen')],
  ['OGRE03', 'ogre', 16.95, -3.35, t('Sala do Ogremon', "Ogremon's room")],
  // Freezeland
  ['FRZL01', 'freeze', 13.6, -6.7, t('Entrada gelada', 'Icy entrance')],
  ['FRZL02', 'freeze', 13.6, -7.7, t('Trilha nevada', 'Snowy trail')],
  ['FRZL03', 'freeze', 13.6, -8.7, t('Banheiro da neve', 'Snow toilet'), { f: ['toilet'] }],
  ['FRZL04', 'freeze', 12.6, -8.7, t('Trilha do santuário', 'Sanctuary trail')],
  ['FRZL05', 'freeze', 12.6, -9.7, t('Porta do santuário', 'Sanctuary door')],
  ['FRZL06', 'freeze', 14.6, -8.7, t('Cruzamento', 'Junction'), { f: ['birdra'] }],
  ['FRZL07', 'freeze', 14.6, -9.7, t('Frente do iglu', 'Outside the igloo')],
  ['FRZL18', 'freeze', 14.6, -10.7, t('Iglu do Frigimon', "Frigimon's igloo")],
  ['FRZL08', 'freeze', 13.6, -9.7, t('Arena do Garurumon', "Garurumon's arena")],
  ['FRZL12', 'freeze', 15.6, -8.7, t('Trilha do gelo', 'Ice trail')],
  ['FRZL13', 'freeze', 15.6, -7.7, t('Gelo rachado', 'Cracked ice')],
  ['FRZL14', 'freeze', 15.6, -6.7, t('Dois Mojyamon', 'Two Mojyamon')],
  ['FRZL15', 'freeze', 16.6, -7.7, t('Porta do Penguinmon', "Penguinmon's door")],
  ['FRZL17', 'freeze', 16.6, -8.7, t('Pista de curling', 'Curling rink')],
  ['FRZL16', 'freeze', 14.6, -7.7, t('Píer do Whamon', "Whamon's pier")],
  // Ice Sanctuary
  ['ICSA01', 'ice', 11.25, -9.7, t('Salão da estátua', 'Statue hall'), { note: t('Só abre com um parceiro do tipo Vacina.', 'Only opens with a Vaccine-type partner.') }],
  ['ICSA02', 'ice', 10.25, -9.7, t('Primeira sala', 'First room')],
  ['ICSA03', 'ice', 10.25, -10.7, t('Academia de gelo', 'Ice gym'), { f: ['training'] }],
  ['ICSA07', 'ice', 9.25, -9.7, t('Dois teleportes', 'Two teleporters')],
  ['ICSA04', 'ice', 8.25, -9.7, t('Passagem', 'Passage')],
  ['ICSA05', 'ice', 8.25, -10.7, t('Quatro teleportes', 'Four teleporters')],
  ['ICSA06', 'ice', 8.25, -11.7, t('Luz azul', 'Blue light')],
  // Secret Beach Cave
  ['OGRE10', 'beach', 18.2, -9, t('Entrada da caverna', 'Cave entrance')],
  ['OGRE11', 'beach', 19.2, -9, t('Fundo da caverna', 'Back of the cave')],
  // Back Dimension
  ['MGEN11', 'back', 17.2, -12, t('Dimensão 1', 'Dimension 1'), { note: t('Conteúdo pós-jogo. A entrada varia entre Ice Sanctuary, Grey Lord\'s Mansion e Ogre Fortress.', "Postgame content. The entrance varies between Ice Sanctuary, Grey Lord's Mansion and Ogre Fortress.") }],
  ['MGEN12', 'back', 18.2, -12, t('Dimensão 2', 'Dimension 2')],
  ['MGEN13', 'back', 19.2, -12, t('Dimensão 3', 'Dimension 3')],
  ['ICSA08', 'back', 19.2, -11, same('Machinedramon')],
]

export const TILES: Tile[] = rows.map(([id, region, x, y, name, e]) => ({
  id, region, x, y, name,
  codes: e?.codes ?? [id],
  img: e?.img ?? id,
  features: e?.f ?? [],
  note: e?.note,
}))

/** Queda do sótão e elevador de fuga: só servem para sair. */
const ONE_WAY = new Set(['YAKA02', 'OGRE03'])
type ERow = [a: string, b: string, via?: [number, number][] | null, gated?: Text, opens?: Opens]
const edges: ERow[] = [
  ['TWNA', 'TWNB'], ['TWNA', 'TRAI00'], ['TRAI00', 'MAYO00'], ['MAYO00', 'TWNB'], ['TWNB', 'MAYO08A'],
  ['TWNA', 'MGEN01', null, t('Abre com 50 PP', 'Opens at 50 PP'), [50]],
  ['MAYO01_2', 'MAYO00'], ['MAYO01_2', 'MAYO01'], ['MAYO01_2', 'MAYO11'],
  ['MAYO01_2', 'MIHA00', null, t('Abre depois de Meramon', 'Opens after Meramon'), ['meramon']],
  ['MAYO01', 'MAYO02'], ['MAYO01', 'MAYO03'], ['MAYO01', 'MAYO10'], ['MAYO03', 'MAYO06'], ['MAYO03', 'MAYO04A'],
  ['MAYO02', 'MAYO04A'], ['MAYO02', 'MAYO04B', [[1.25, 1], [1.25, 1.5], [2, 1.5]]], ['MAYO04B', 'MAYO05'],
  ['MAYO02', 'MAYO08A', [[4.45, 1]], t('Abre com Kunemon', 'Opens with Kunemon'), ['kunemon']],
  ['MAYO06', 'BETL01', null, t('Precisa da Blue Flute', 'Needs the Blue Flute'), ['seadramon']],
  ['BETL01', 'BETL02'], ['BETL02', 'BETL03'], ['BETL02', 'BETL04'],
  ['MAYO11', 'TUNN01'], ['TUNN01', 'TUNN02'], ['TUNN02', 'TUNN04'], ['TUNN02', 'TUNN03'], ['TUNN02', 'TUNN05'], ['TUNN05', 'TUNN06'],
  ['TUNN03', 'LEOM02', null, t('Abre com Meramon e 45 PP', 'Opens with Meramon and 45 PP'), ['meramon', 45]], ['LEOM02', 'LEOM01'],
  ['TUNN06', 'TUNN07', null, t('Drimogemon cava a passagem', 'Drimogemon digs the passage'), ['drimo-dig']], ['TUNN07', 'TUNN08'], ['TUNN08', 'TUNN09'], ['TUNN08', 'TUNN10'],
  ['TUNN09', 'MIHA04A', null, t('Drimogemon cava a passagem', 'Drimogemon digs the passage'), ['drimogemon']],
  ['MIHA00', 'MIHA05'], ['MIHA05', 'MIHA01'], ['MIHA05', 'MIHA06'], ['MIHA06', 'MIHA01', [[1, -3.35]]], ['MIHA01', 'MIHA02'], ['MIHA02', 'MIHA04A'], ['MIHA04A', 'GIAS00'],
  ['GIAS00', 'GIAS01'], ['GIAS00', 'GIAS05'], ['GIAS01', 'GIAS02'], ['GIAS01', 'GIAS06A'], ['GIAS02', 'GIAS03'], ['GIAS03', 'GIAS04'], ['GIAS03', 'GIAS08'],
  ['GIAS08', 'GIAS04', [[-0.2, -6.7], [-0.2, -6.2], [-0.75, -6.2], [-0.75, -5.7]]],
  ['GIAS08', 'GIAS07', [[0.2, -6.7], [0.2, -6.2], [1, -6.2]]], ['GIAS05', 'GIAS07'], ['GIAS07', 'GIAS09'],
  ['GIAS08', 'GOMI01'], ['GOMI01', 'GOMI02'], ['GIAS08', 'STIC01'],
  ['GIAS02', 'FACT05', null, t('Porta principal da cidade', 'Main city gate'), ['whamon']],
  ['FACT05', 'FACT03'], ['FACT03', 'FACT02'], ['FACT02', 'FACT01'], ['FACT03', 'FACT06'],
  ['FACT03', 'FACT04', [[-2.75, -8.05], [-2.75, -8.55], [-2, -8.55]]],
  ['FACT03', 'FACT11B', [[-3.25, -8.05], [-3.25, -8.55], [-4, -8.55]], t('A névoa some depois de Giromon', 'The fog clears after Giromon'), ['giro-fight']],
  ['FACT04', 'FACT09', null, t('Guardas saem às 12:00 e 00:00', 'Guards leave at 12:00 and 00:00')], ['FACT09', 'FACT07'], ['FACT07', 'FACT08B'], ['FACT07', 'FACT10'],
  ['STIC01', 'STIC02'], ['STIC02', 'GKYO01'], ['GKYO01', 'GKYO02'], ['STIC02', 'MIST01'],
  ['MIST01', 'MIST06'], ['MIST01', 'MIST02'], ['MIST02', 'MIST03'], ['MIST02', 'MIST04'], ['MIST04', 'MIST05'], ['MIST05', 'MIST07'], ['MIST03', 'MIST07'],
  ['MIST05', 'OMOC01', null, t('Cherrymon libera a passagem', 'Cherrymon clears the way'), ['shogun']],
  ['OMOC01', 'OMOC02'], ['OMOC01', 'OMOC03'], ['OMOC01', 'OMOC04', null, t('Precisa de Monzaemon', 'Needs Monzaemon'), ['costume']], ['OMOC04', 'OMOC05'], ['OMOC05', 'OMOC06'], ['OMOC06', 'OMOC07'], ['OMOC07', 'OMOC08'],
  ['MGEN01', 'MGEN02'], ['MGEN02', 'MGEN03'], ['MGEN03', 'MGEN04'], ['MGEN04', 'MGEN05'], ['MGEN05', 'MGEN06'], ['MGEN06', 'MGEN07'], ['MGEN07', 'MGEN08'], ['MGEN08', 'MGEN09'], ['MGEN09', 'MGEN10'], ['MGEN10', 'MGEN98'], ['MGEN98', 'MGEN99'],
  ['MAYO08A', 'TROP00', null, t('Ponte consertada depois do Coelamon', 'Bridge repaired after Coelamon'), ['coelamon']], ['TROP00', 'TROP01'], ['TROP01', 'TROP02'], ['TROP01', 'TROP05'],
  ['TROP01', 'TROP04', [[7.15, 0], [7.15, -0.5], [9.4, -0.5], [9.4, -1]]], ['TROP02', 'TROP03'], ['TROP03', 'TROP04'], ['TROP05', 'TROP06'],
  ['TROP02', 'DGHA01'], ['TROP03', 'GCAN01'],
  ['TROP06', 'KODA00', null, t('Abre com Centarumon', 'Opens with Centarumon'), ['centarumon']], ['KODA00', 'KODA01'], ['KODA01', 'KODA02'], ['KODA02', 'KODA03'],
  ['KODA03', 'KODA04', null, t('Tyrannomon libera a passagem', 'Tyrannomon clears the way'), ['tyranno-fight']], ['KODA04', 'KODA05'], ['KODA05', 'KODA06'], ['KODA05', 'KODA08'], ['KODA08', 'KODA07'],
  ['DGHA01', 'DGHA02'], ['DGHA01', 'GCAN01'],
  ['DGHA02', 'YAKA11A', [[6.9, -4.03], [9.2, -4.03]], t('Parceiro do tipo Vírus', 'Virus-type partner'), ['mansion-enter']],
  ['YAKA11A', 'YAKA13'], ['YAKA11A', 'YAKA15'], ['YAKA13', 'YAKA12', [[7.2, -4.7]]], ['YAKA12', 'YAKA14'], ['YAKA14', 'YAKA15'], ['YAKA15', 'YAKA16'], ['YAKA16', 'YAKA02'],
  ['YAKA02', 'YAKA23', null, t('Queda, mão única', 'A fall, one way')], ['YAKA23', 'YAKA22'], ['YAKA22', 'CHKA01'],
  ['YAKA11A', 'YAKA18', null, t('Abre depois da cena com Devimon', 'Opens after the scene with Devimon'), ['steak', 'shellmon', 35]],
  ['YAKA11A', 'YAKA25', [[9.2, -4.95], [9.7, -4.95], [9.7, -5.7]]],
  ['YAKA11A', 'YAKA24', [[9.2, -4.95], [9.7, -4.95], [9.7, -6.7]]],
  ['YAKA11A', 'YAKA17', [[9.2, -4.95], [9.7, -4.95], [9.7, -7.7]]],
  ['YAKA11A', 'YAKA23', [[9.2, -4.95], [9.7, -4.95], [9.7, -7.7]]], ['YAKA24', 'YAKA17'],
  ['YAKA18', 'SAIB02'], ['SAIB02', 'SAIB01'], ['SAIB01', 'SAIB03'],
  ['GCAN01', 'GCAN09', null, t('Yuramon revela a ponte com 6 PP', 'Yuramon reveals the bridge at 6 PP'), [6]], ['GCAN09', 'GCAN11'], ['GCAN09', 'GCAN08_2'], ['GCAN08_2', 'GCAN02'], ['GCAN08_2', 'GCAN03'],
  ['GCAN03', 'GCAN10', null, t('Elevador: subir', 'Elevator: up')], ['GCAN03', 'GCAN06', null, t('Elevador: descer', 'Elevator: down')], ['GCAN06', 'GCAN07'], ['GCAN06', 'GCAN05'], ['GCAN05', 'OGRE00'],
  ['GCAN03', 'FRZL01'], ['GCAN04', 'FRZL01', [[12.6, -6.7]], t('Abre depois de Ogremon 2', 'Opens after Ogremon 2'), ['ogre2']],
  ['OGRE00', 'OGRE01'], ['OGRE01', 'OGRE04'], ['OGRE01', 'OGRE02'], ['OGRE02', 'OGRE03'], ['OGRE03', 'GCAN02', null, t('Elevador de fuga', 'Escape elevator')],
  ['FRZL01', 'FRZL02'], ['FRZL02', 'FRZL03'], ['FRZL03', 'FRZL04'], ['FRZL04', 'FRZL05'], ['FRZL03', 'FRZL06'], ['FRZL06', 'FRZL07'], ['FRZL07', 'FRZL18'], ['FRZL07', 'FRZL08'], ['FRZL06', 'FRZL12'],
  ['FRZL12', 'FRZL13'], ['FRZL13', 'FRZL14'], ['FRZL13', 'FRZL15'], ['FRZL13', 'FRZL16'], ['FRZL15', 'FRZL17'],
  ['FRZL08', 'MIST07', [[13.6, -12.7], [6.7, -12.7], [6.7, -8.7]]],
  ['FRZL05', 'ICSA01', null, t('Parceiro do tipo Vacina', 'Vaccine-type partner'), ['ice-enter']], ['ICSA01', 'ICSA02', null, t('Mova a estátua', 'Move the statue')], ['ICSA02', 'ICSA03'], ['ICSA02', 'ICSA07'], ['ICSA07', 'ICSA04'], ['ICSA04', 'ICSA05'], ['ICSA05', 'ICSA06'],
  ['OGRE10', 'OGRE11'], ['MGEN11', 'MGEN12'], ['MGEN12', 'MGEN13'], ['MGEN13', 'ICSA08'],
]
export const EDGES: Edge[] = edges.map(([a, b, via, gated, opens]) => ({ a, b, via: via ?? undefined, gated, opens, oneWay: ONE_WAY.has(a) && ['YAKA23', 'GCAN02'].includes(b) }))

/** Viagens rápidas: não aparecem como linha fixa, só na lista de saídas. */
export const TRAVEL: { a: string; b: string; how: Text; opens?: Opens }[] = [
  { a: 'FRZL16', b: 'OGRE10', how: same('Whamon'), opens: ['ogre2'] },
  { a: 'TWNA', b: 'FACT01', how: same('Whamon'), opens: ['whamon'] },
  { a: 'MAYO05', b: 'TROP01', how: same('Coelamon'), opens: ['coelamon'] },
  { a: 'TWNB', b: 'GCAN03', how: same('Birdra, 1000 bits') },
  { a: 'TWNB', b: 'GIAS01', how: same('Birdra, 1000 bits') },
  { a: 'TWNB', b: 'KODA00', how: same('Birdra, 1500 bits') },
  { a: 'TWNB', b: 'FRZL06', how: same('Birdra, 2000 bits') },
  { a: 'TWNB', b: 'MIST05', how: same('Birdra, 2500 bits') },
  { a: 'TWNB', b: 'BETL01', how: same('Birdra, 2500 bits') },
]

/** Onde o jogo começa. */
export const HOME = { x: 2.35, y: -0.6, tiles: ['TWNA', 'TWNB'] }
/** Back Dimension não tem entrada fixa no mapa: aparece depois do chefe final. */
export const POSTGAME = { tile: 'MGEN11', opens: ['machinedramon'] as Opens }

export const TILE_BY_ID = new Map(TILES.map((t) => [t.id, t]))
export const REGION_BY_ID = new Map(REGIONS.map((r) => [r.id, r]))
