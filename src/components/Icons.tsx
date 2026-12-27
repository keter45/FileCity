import { useState } from 'react'
import { Dumbbell, Package, Swords, Toilet, Store, Feather, UserRound, type LucideIcon } from 'lucide-react'
import type { Feature, Opens } from '../data/world.ts'
import { OBJ_BY_ID, type Objective } from '../data/objectives.ts'
import type { Lang } from '../i18n/lang.ts'
import type { Field } from '../lib/evolution.ts'
import loot from '../data/loot.json'

export interface Chest { id: string; item: string; icon: string | null }
export interface TileLoot {
  chests?: Chest[]
  ground?: { item: string; icon: string | null; chance: number }[]
  enemies?: { name: string; count: number }[]
}
export const LOOT = loot.tiles as Record<string, TileLoot>
const ICONS = loot.icons as Record<string, string>
const BASE = import.meta.env.BASE_URL + 'assets/'
export const screenUrl = (img: string, thumb = false) => `${BASE}screens/${img}${thumb ? '.t' : ''}.webp`

/** Sprite de 16 px com contorno, 20 px no total. Mostre em múltiplos de 20 para manter os pixels inteiros. */
function Sticker({ src }: { src: string }) {
  return <img className="px" src={`${BASE}stickers/${src}.png`} alt="" width={20} height={20} draggable={false} />
}
const lower = Object.fromEntries(Object.entries(ICONS).map(([k, v]) => [k.toLowerCase().replace(/[^a-z0-9]/g, ''), v]))
export function ItemIcon({ name, icon }: { name: string; icon?: string | null }) {
  const file = icon ?? lower[name.toLowerCase().replace(/[^a-z0-9]/g, '')]
  return file ? <Sticker src={`items/${file}`} /> : <Package aria-hidden />
}
export function DigiIcon({ name }: { name: string }) {
  const [broken, setBroken] = useState(false)
  if (broken) return <UserRound aria-hidden />
  return <img className="px" src={`${BASE}stickers/digimon/${encodeURIComponent(name)}.png`} alt="" width={20} height={20} loading="lazy" draggable={false} onError={() => setBroken(true)} />
}
/** Ícone do próprio jogo para status, peso, falhas e bônus. Fica sempre ao lado do nome ou do valor escrito. */
export function StatIcon({ name }: { name: Field }) {
  return <img className="gi" src={`${BASE}icons/${name}.png`} alt="" width={32} height={32} draggable={false} />
}
export function ObjectiveIcon({ o }: { o: Objective }) {
  if (o.item) return <ItemIcon name={o.en.name} icon={o.item} />
  if (o.digi) return <DigiIcon name={o.digi} />
  return <Swords aria-hidden />
}

/** Marca do Discord, do Simple Icons (CC0). O Lucide não tem ícones de marca. */
export const DiscordIcon = () => <svg className="discord" viewBox="0 0 24 24" fill="currentColor" aria-hidden><path d="M20.317 4.3698a19.7913 19.7913 0 00-4.8851-1.5152.0741.0741 0 00-.0785.0371c-.211.3753-.4447.8648-.6083 1.2495-1.8447-.2762-3.68-.2762-5.4868 0-.1636-.3933-.4058-.8742-.6177-1.2495a.077.077 0 00-.0785-.037 19.7363 19.7363 0 00-4.8852 1.515.0699.0699 0 00-.0321.0277C.5334 9.0458-.319 13.5799.0992 18.0578a.0824.0824 0 00.0312.0561c2.0528 1.5076 4.0413 2.4228 5.9929 3.0294a.0777.0777 0 00.0842-.0276c.4616-.6304.8731-1.2952 1.226-1.9942a.076.076 0 00-.0416-.1057c-.6528-.2476-1.2743-.5495-1.8722-.8923a.077.077 0 01-.0076-.1277c.1258-.0943.2517-.1923.3718-.2914a.0743.0743 0 01.0776-.0105c3.9278 1.7933 8.18 1.7933 12.0614 0a.0739.0739 0 01.0785.0095c.1202.099.246.1981.3728.2924a.077.077 0 01-.0066.1276 12.2986 12.2986 0 01-1.873.8914.0766.0766 0 00-.0407.1067c.3604.698.7719 1.3628 1.225 1.9932a.076.076 0 00.0842.0286c1.961-.6067 3.9495-1.5219 6.0023-3.0294a.077.077 0 00.0313-.0552c.5004-5.177-.8382-9.6739-3.5485-13.6604a.061.061 0 00-.0312-.0286zM8.02 15.3312c-1.1825 0-2.1569-1.0857-2.1569-2.419 0-1.3332.9555-2.4189 2.157-2.4189 1.2108 0 2.1757 1.0952 2.1568 2.419 0 1.3332-.9555 2.4189-2.1569 2.4189zm7.9748 0c-1.1825 0-2.1569-1.0857-2.1569-2.419 0-1.3332.9554-2.4189 2.1569-2.4189 1.2108 0 2.1757 1.0952 2.1568 2.419 0 1.3332-.946 2.4189-2.1568 2.4189Z" /></svg>

/** Ícone de cada serviço. O nome está em `ui.features`. */
export const FEATURES: Record<Feature | 'chest', LucideIcon> = {
  toilet: Toilet,
  training: Dumbbell,
  shop: Store,
  birdra: Feather,
  chest: Package,
}

/** Texto curto do que abre uma passagem. */
export const opensText = (opens: Opens, lang: Lang) => opens.map((x) => {
  if (typeof x === 'number') return `${x} PP`
  const o = OBJ_BY_ID.get(x)!
  return o.enter ? o[lang].partner! : o[lang].name
}).join(' + ')
