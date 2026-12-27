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
