import { memo, useCallback, useMemo, useState, type RefObject } from 'react'
import { Check, House, Lock } from 'lucide-react'
import { EDGES, REGIONS, TILES, TRAVEL, TILE_BY_ID, type Opens, type Tile } from '../data/world.ts'
import { OBJECTIVES, type Objective } from '../data/objectives.ts'
import { useLang } from '../i18n/useLang.ts'
import { missing, type Access } from '../lib/access.ts'
import type { Status } from '../lib/progress.ts'
import type { Foe } from '../lib/moves.ts'
import type { Layer } from '../lib/store.ts'
import { edgePath, px, py, TILE, PITCH, WORLD_H, WORLD_W } from '../lib/geometry.ts'
import { DigiIcon, FEATURES, LOOT, ObjectiveIcon, opensText, screenUrl } from './Icons.tsx'
import { Terrain } from './Terrain.tsx'

export const BY_TILE = new Map<string, Objective[]>()
for (const o of OBJECTIVES) BY_TILE.set(o.tile, [...(BY_TILE.get(o.tile) ?? []), o])

const PATHS = EDGES.map((e) => ({ e, d: edgePath(e) }))
const Edges = memo(function Edges({ selected, visible, done, pp }: { selected: string | null; visible: ReadonlySet<string>; done: ReadonlySet<string>; pp: number }) {
  const paths = PATHS.filter(({ e }) => visible.has(e.a) && visible.has(e.b))
  const active = paths.filter(({ e }) => selected && (e.a === selected || e.b === selected))
  return (
    <>
      <g className="edge-bed">{paths.map(({ e, d }) => <path key={e.a + e.b} d={d} />)}</g>
      <g className="edge">{paths.map(({ e, d }) => <path key={e.a + e.b} d={d} className={missing(e.opens, done, pp).length ? 'closed' : ''} />)}</g>
      <g className="edge active">{active.map(({ e, d }) => <path key={e.a + e.b} d={d} />)}</g>
      <g className="travel">
        {TRAVEL.filter((t) => (t.a === selected || t.b === selected) && visible.has(t.a) && visible.has(t.b)).map((t) => {
          const [a, b] = [TILE_BY_ID.get(t.a)!, TILE_BY_ID.get(t.b)!]
          const [x1, y1, x2, y2] = [px(a.x), py(a.y), px(b.x), py(b.y)]
          return <path key={t.a + t.b} d={`M${x1} ${y1}Q${(x1 + x2) / 2} ${Math.min(y1, y2) - 160} ${x2} ${y2}`} />
        })}
      </g>
    </>
  )
})

interface TileProps {
  tile: Tile
  marks: { o: Objective; status: Status }[]
  extra: number
  total: number
  complete: boolean
  gate: string | null
  closed: boolean
  nextId: string | null
  selected: boolean
  features: (keyof typeof FEATURES)[]
  /** modo Golpes: quem ensina o golpe escolhido nesta tela, ou null sem golpe escolhido */
  foes: string[] | null
  onSelect: (id: string) => void
}
const TileButton = memo(function TileButton({ tile, marks, extra, total, complete, gate, closed, nextId, selected, features, foes, onSelect }: TileProps) {
  const { lang, ui } = useLang()
  const name = tile.name[lang]
  const hasNext = marks.some((m) => m.o.id === nextId)
  const cls = ['tile', total || features.length ? 'rich' : 'plain', complete && 'complete', closed && 'closed', hasNext && 'next', selected && 'selected', foes && (foes.length ? 'teach' : 'dim')].filter(Boolean).join(' ')
  const label = [name, gate && ui.gateNeeds(gate), ...marks.map((m) => `${m.o[lang].name}, ${ui.statusShort[m.status]}`), ...features.map((x) => ui.features[x]), ...(foes ?? []).map(ui.moves.teaches)].filter(Boolean).join('. ')
  return (
    <button type="button" className={cls} data-tile={tile.id} aria-label={label} aria-pressed={selected} onClick={() => onSelect(tile.id)}
      style={{ left: px(tile.x) - TILE / 2, top: py(tile.y) - TILE / 2 }}>
      <span className="tile-img"><img src={screenUrl(tile.img, true)} alt="" loading="lazy" decoding="async" draggable={false} /></span>
      <span className="tile-name">{name}</span>
      {gate && <span className="gate"><Lock aria-hidden />{gate}</span>}
      {features.length > 0 && <span className="feats">{features.map((x) => { const Icon = FEATURES[x]; return <span key={x} className={`feat ${x}`}><Icon aria-hidden /></span> })}</span>}
      {foes && foes.length > 0 && <span className="marks">{foes.slice(0, 2).map((n) => <span key={n} className="mark recruit"><DigiIcon name={n} /></span>)}{foes.length > 2 && <span className="more">+{foes.length - 2}</span>}</span>}
      {marks.length > 0 && (
        <span className="marks">
          {marks.map(({ o, status }) => (
            <span key={o.id} className={`mark ${o.kind} ${status}${o.id === nextId ? ' is-next' : ''}`}>
              <ObjectiveIcon o={o} />
              {status === 'done' && <Check className="corner ok" aria-hidden />}
              {status === 'locked' && !gate && <Lock className="corner lock" aria-hidden />}
            </span>
          ))}
          {extra > 0 && <span className="more">+{extra}</span>}
        </span>
      )}
    </button>
  )
}, (a, b) => a.tile === b.tile && a.selected === b.selected && a.complete === b.complete && a.gate === b.gate && a.closed === b.closed && a.nextId === b.nextId && a.extra === b.extra && a.onSelect === b.onSelect && a.foes?.join() === b.foes?.join()
  && a.features.join() === b.features.join() && a.marks.map((m) => m.o.id + m.status).join() === b.marks.map((m) => m.o.id + m.status).join())

interface Props {
  viewport: RefObject<HTMLDivElement | null>
  world: RefObject<HTMLDivElement | null>
  far: boolean
  statuses: Map<string, Status>
  done: ReadonlySet<string>
  pp: number
  access: Access
  visible: ReadonlySet<string>
  layers: Record<Layer, boolean>
  hideDone: boolean
  selected: string | null
  nextId: string | null
  onSelect: (id: string) => void
  /** no modo Golpes os marcadores de progresso saem do mapa */
  mode: 'progress' | 'moves'
  teachers: Foe[] | null
}
export function MapView({ viewport, world, far, statuses, done, pp, access, visible, layers, hideDone, selected, nextId, onSelect, mode, teachers }: Props) {
  const { lang, ui } = useLang()
  const [ready, setReady] = useState(false)
  const mount = useCallback((n: HTMLDivElement | null) => { world.current = n; if (n && !ready) setReady(true) }, [world, ready])
  const tiles = useMemo(() => TILES.filter((t) => visible.has(t.id)), [visible])
  const progress = mode === 'progress'
  const teachAt = useMemo(() => {
    if (!teachers) return null
    const at = new Map<string, Set<string>>()
    for (const f of teachers) for (const { tile } of f.at) at.set(tile, (at.get(tile) ?? new Set()).add(f.name))
    return at
  }, [teachers])
  return (
    <div ref={viewport} className={`viewport${far ? ' far' : ''}`}>
      <div ref={mount} className="world" style={{ width: WORLD_W, height: WORLD_H }}>
        <svg width={WORLD_W} height={WORLD_H} aria-hidden><Terrain visible={visible} /><Edges selected={selected} visible={visible} done={done} pp={pp} /></svg>
        {tiles.map((t) => {
          const all = BY_TILE.get(t.id) ?? []
          let list = !progress ? [] : all.filter((o) => (o.kind === 'recruit' ? layers.recruit : layers.quest))
          if (hideDone) list = list.filter((o) => statuses.get(o.id) !== 'done')
          // Um Digimon com várias etapas na mesma tela aparece uma vez, na etapa atual.
          const seen = new Set<string>()
          const order = [...list].sort((a, b) => Number(statuses.get(a.id) === 'done') - Number(statuses.get(b.id) === 'done'))
          list = order.filter((o) => { const k = o.digi ?? o.id; if (seen.has(k)) return false; seen.add(k); return true })
          const chests = LOOT[t.id]?.chests ?? []
          const features: (keyof typeof FEATURES)[] = !progress ? [] : [
            ...(layers.toilet && t.features.includes('toilet') ? ['toilet' as const] : []),
            ...(layers.training && t.features.includes('training') ? ['training' as const] : []),
            ...(layers.shop && t.features.includes('shop') ? ['shop' as const] : []),
            ...(layers.chest && chests.some((c) => !done.has(c.id)) ? ['chest' as const] : []),
          ]
          const opens: Opens | undefined = access.frontier.get(t.id)
          return (
            <TileButton key={t.id} tile={t} total={list.length} marks={list.slice(0, 2).map((o) => ({ o, status: statuses.get(o.id)! }))} extra={Math.max(0, list.length - 2)}
              foes={teachAt ? [...(teachAt.get(t.id) ?? [])] : null}
              complete={progress && all.length > 0 && all.every((o) => done.has(o.id))} gate={opens ? opensText(opens, lang) : null} closed={!access.reached.has(t.id)}
              nextId={progress && all.some((o) => o.id === nextId) ? nextId : null} selected={selected === t.id} features={features} onSelect={onSelect} />
          )
        })}
        {REGIONS.map((r) => {
          const own = tiles.filter((t) => t.region === r.id)
          if (!own.length) return null
          // O rótulo fica no lugar planejado, ou sobre a tela visível mais ao norte.
          const at = own.find((t) => t.x === r.label[0] && t.y === r.label[1]) ?? own.reduce((a, b) => (b.y < a.y ? b : a))
          const open = own.some((t) => access.reached.has(t.id))
          const rec = TILES.filter((t) => t.region === r.id).flatMap((t) => BY_TILE.get(t.id) ?? []).filter((o) => o.kind === 'recruit')
          const got = rec.filter((o) => done.has(o.id)).length
          return (
            <div key={r.id} className={`region${r.id === 'city' ? ' home' : ''}${open ? '' : ' shut'}`} style={{ left: px(at.x), top: py(at.y) - PITCH * 0.5 }}>
              <span>{r.id === 'city' && <i><House aria-hidden />{ui.home}</i>}{r.name}{progress && open && rec.length > 0 && <b className={got === rec.length ? 'full' : ''}>{got}/{rec.length}</b>}</span>
            </div>
          )
        })}
      </div>
    </div>
  )
}
