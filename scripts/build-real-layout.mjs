// Gera src/data/layout-real.json: cada tela no lado certo da vizinha, e o caminho entre as saídas reais.
// 1) Posições por têmpera simulada. 2) Caminhos por busca A* em uma grade fina. Sempre o mesmo resultado.
// Uso: node scripts/build-real-layout.mjs [rodadas] [tentativas]
import fs from 'node:fs'
import os from 'node:os'
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads'
import { EDGES, TILES } from '../src/data/world.ts'
import { DRAWN, SUB, sideOf } from '../src/lib/exits.ts'

let seed = 7
const rnd = () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296 }
const ids = TILES.map((t) => t.id)
const at = new Map(ids.map((id, i) => [id, i]))
const region = TILES.map((t) => t.region)
const V = { U: [0, -1], D: [0, 1], L: [-1, 0], R: [1, 0], C: [0, 0] }
/** Direção para fora da tela: a borda vale 1 e a posição na borda, metade. */
const out = (s) => s && [V[s[0]][0] + V[s[1]][0] * 0.55, V[s[0]][1] + V[s[1]][1] * 0.55]
const edges = DRAWN.map((e) => {
  const p = out(sideOf(e.a, e.b)), q = out(sideOf(e.b, e.a))
  return { a: at.get(e.a), b: at.get(e.b), p, q: q && [-q[0], -q[1]], same: region[at.get(e.a)] === region[at.get(e.b)] }
})
// Áreas sem caminho a pé: só ficam por perto, sem linha no mapa.
const DRAWN_N = edges.length
for (const [a, b] of [['FRZL16', 'OGRE10'], ['MGEN99', 'MGEN11']]) edges.push({ a: at.get(a), b: at.get(b), same: false, loose: true })
const N = ids.length
const of = Array.from({ length: N }, () => [])
edges.forEach((e, i) => { of[e.a].push(i); of[e.b].push(i) })

const bend = (dx, dy, v) => {
  if (!v) return 0
  const c = (dx * v[0] + dy * v[1]) / (Math.hypot(dx, dy) * Math.hypot(v[0], v[1]))
  const deg = Math.acos(Math.max(-1, Math.min(1, c))) * 57.2958
  return deg <= 30 ? deg * 0.01 : 0.3 + ((deg - 30) / 45) ** 1.6
}
const cross = (ax, ay, bx, by, cx, cy, dx, dy) => {
  const o = (px, py, qx, qy, rx, ry) => Math.sign((qx - px) * (ry - py) - (qy - py) * (rx - px))
  return o(ax, ay, bx, by, cx, cy) * o(ax, ay, bx, by, dx, dy) < 0 && o(cx, cy, dx, dy, ax, ay) * o(cx, cy, dx, dy, bx, by) < 0
}
const key = (x, y) => x * 4096 + y

function solve(rounds) {
  const X = new Int16Array(N), Y = new Int16Array(N), grid = new Map()
  // Ponto de partida: caminha a partir da cidade seguindo as saídas.
  const seen = new Set([0]); const queue = [0]
  const put = (i, x, y) => { X[i] = x; Y[i] = y; grid.set(key(x, y), i) }
  put(0, 200, 200)
  const near = (x, y) => { for (let r = 0; ; r++) for (let dx = -r; dx <= r; dx++) for (let dy = -r; dy <= r; dy++) if (Math.max(Math.abs(dx), Math.abs(dy)) === r && !grid.has(key(x + dx, y + dy))) return [x + dx, y + dy] }
  while (queue.length || seen.size < N) {
    if (!queue.length) { const i = ids.findIndex((_, k) => !seen.has(k)); seen.add(i); put(i, ...near(225, 180)); queue.push(i) }
    const i = queue.shift()
    for (const k of of[i]) {
      const e = edges[k], j = e.a === i ? e.b : e.a
      if (seen.has(j)) continue
      const v = [(e.p?.[0] ?? 0) + (e.q?.[0] ?? 0), (e.p?.[1] ?? 0) + (e.q?.[1] ?? 0)].map((c) => (e.a === i ? c : -c))
      seen.add(j); put(j, ...near(X[i] + Math.round(v[0] * 0.9), Y[i] + Math.round(v[1] * 0.9))); queue.push(j)
    }
  }
  const edgeCost = (k) => {
    const e = edges[k], dx = X[e.b] - X[e.a], dy = Y[e.b] - Y[e.a]
    if (e.loose) return Math.max(0, Math.hypot(dx, dy) - 2) * 0.8
    const l = Math.max(Math.abs(dx), Math.abs(dy)), m = Math.abs(dx) + Math.abs(dy)
    let c = 5 * (bend(dx, dy, e.p) + bend(dx, dy, e.q)) + (l - 1) * (e.same ? 2.6 : 1.9) + (m - 1) * 0.35
    // Passar por cima de outra tela.
    if (l > 1) for (let s = 1; s < l * 2; s++) {
      const x = X[e.a] + (dx * s) / (l * 2), y = Y[e.a] + (dy * s) / (l * 2), rx = Math.round(x), ry = Math.round(y)
      if (Math.hypot(rx - x, ry - y) > 0.36) continue
      const g = grid.get(key(rx, ry)); if (g !== undefined && g !== e.a && g !== e.b) c += 4
    }
    return c
  }
  const crossings = (k, skip) => {
    const e = edges[k]; let c = 0
    if (e.loose) return 0
    const [ax, ay, bx, by] = [X[e.a], Y[e.a], X[e.b], Y[e.b]]
    const [x0, x1, y0, y1] = [Math.min(ax, bx), Math.max(ax, bx), Math.min(ay, by), Math.max(ay, by)]
    for (let j = 0; j < edges.length; j++) {
      if (j === k || skip?.has(j)) continue
      const f = edges[j]; if (f.loose || f.a === e.a || f.a === e.b || f.b === e.a || f.b === e.b) continue
      const [cx, cy, dx, dy] = [X[f.a], Y[f.a], X[f.b], Y[f.b]]
      if (Math.max(cx, dx) < x0 || Math.min(cx, dx) > x1 || Math.max(cy, dy) < y0 || Math.min(cy, dy) > y1) continue
      if (cross(ax, ay, bx, by, cx, cy, dx, dy)) c += 9
    }
    return c
  }
  // Telas de regiões diferentes lado a lado, sem passagem, confundem.
  const linked = new Set(edges.flatMap((e) => [e.a * 512 + e.b, e.b * 512 + e.a]))
  const crowd = (i) => {
    let c = 0
    for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) {
      if (!dx && !dy) continue
      const j = grid.get(key(X[i] + dx, Y[i] + dy)); if (j === undefined || linked.has(i * 512 + j)) continue
      c += region[i] === region[j] ? (dx && dy ? 0 : 0.5) : dx && dy ? 1.2 : 2.6
    }
    return c
  }
  const group = (i, kind) => {
    if (kind === 0) return [i]
    if (kind === 1) return ids.map((_, j) => j).filter((j) => region[j] === region[i])
    // Um lado inteiro de uma passagem: tudo que continua ligado a i sem passar por ela.
    const k = of[i][Math.floor(rnd() * of[i].length)], s = new Set([i]), q = [i]
    const lim = kind === 2 ? 5 : 40
    while (q.length && s.size < lim) { const c = q.shift(); for (const n of of[c]) { if (n === k) continue; const j = edges[n].a === c ? edges[n].b : edges[n].a; if (!s.has(j) && s.size < lim) { s.add(j); q.push(j) } } }
    return [...s]
  }
  const local = (g) => {
    const es = new Set(g.flatMap((i) => of[i])); let c = 0
    for (const k of es) c += edgeCost(k)
    const done = new Set()
    for (const k of es) { c += crossings(k, done); done.add(k) }
    for (const i of g) c += crowd(i)
    return c
  }
  const total = () => { let c = 0; const d = new Set(); edges.forEach((_, k) => { c += edgeCost(k) + crossings(k, d); d.add(k) }); for (let i = 0; i < N; i++) c += crowd(i) / 2; return c }
  let best = Infinity, keep
  for (let n = 0; n < rounds; n++) {
    const T = 9 * (0.05 / 9) ** (n / rounds)
    const r = rnd(), i = Math.floor(rnd() * N)
    const g = group(i, r < 0.62 ? 0 : r < 0.72 ? 1 : r < 0.9 ? 2 : 3)
    const reach = T > 2 ? 4 : 2
    let dx = Math.round((rnd() * 2 - 1) * reach), dy = Math.round((rnd() * 2 - 1) * reach)
    if (g.length === 1 && rnd() < 0.5) {
      // Salta para perto de um vizinho.
      const e = edges[of[i][Math.floor(rnd() * of[i].length)]], j = e.a === i ? e.b : e.a
      dx = X[j] + Math.round(rnd() * 2 - 1) - X[i]; dy = Y[j] + Math.round(rnd() * 2 - 1) - Y[i]
    }
    if (!dx && !dy) continue
    const inside = new Set(g)
    const hit = g.map((j) => grid.get(key(X[j] + dx, Y[j] + dy))).filter((j) => j !== undefined && !inside.has(j))
    // Troca de lugar só entre duas telas.
    const swap = hit.length === 1 && g.length === 1 ? hit[0] : null
    if (hit.length && swap === null) continue
    const all = swap === null ? g : [i, swap]
    const before = local(all)
    const old = all.map((j) => [X[j], Y[j]])
    all.forEach((j) => grid.delete(key(X[j], Y[j])))
    all.forEach((j, n2) => { const s = swap !== null && n2 === 1 ? -1 : 1; X[j] += dx * s; Y[j] += dy * s })
    all.forEach((j) => grid.set(key(X[j], Y[j]), j))
    const d = local(all) - before
    if (d > 0 && rnd() >= Math.exp(-d / T)) {
      all.forEach((j) => grid.delete(key(X[j], Y[j])))
      all.forEach((j, n2) => { [X[j], Y[j]] = old[n2] })
      all.forEach((j) => grid.set(key(X[j], Y[j]), j))
    }
    if (n > rounds * 0.8 && n % 2000 === 0) { const c = total(); if (c < best) { best = c; keep = [X.slice(), Y.slice()] } }
  }
  const c = total(); if (c < best) { best = c; keep = [X.slice(), Y.slice()] }
  return { cost: best, X: keep[0], Y: keep[1] }
}

if (!isMainThread) { seed = 100 + workerData.run * 17; const { cost, X, Y } = solve(workerData.rounds); parentPort.postMessage({ cost, X, Y }); process.exit(0) }
const rounds = Number(process.argv[2] ?? 2e6), runs = Number(process.argv[3] ?? 8)
let pick, next = 0
await Promise.all(Array.from({ length: Math.min(runs, Math.max(1, os.cpus().length - 2), 8) }, async () => {
  while (next < runs) {
    const run = next++
    const s = await new Promise((ok, no) => new Worker(new URL(import.meta.url), { workerData: { run, rounds } }).once('message', ok).once('error', no))
    console.log('tentativa', run, s.cost.toFixed(1))
    if (!pick || s.cost < pick.cost || (s.cost === pick.cost && run < pick.run)) pick = { ...s, run }
  }
}))
const home = at.get('TWNB')
const X = Array.from(pick.X, (v) => v - pick.X[home]), Y = Array.from(pick.Y, (v) => v - pick.Y[home])

// ---- caminhos
const minX = Math.min(...X) - 2, minY = Math.min(...Y) - 2, W = (Math.max(...X) - minX + 3) * SUB, H = (Math.max(...Y) - minY + 3) * SUB
const cell = (x, y) => y * W + x
const wall = new Int16Array(W * H).fill(-1)
const cx = (i) => (X[i] - minX) * SUB, cy = (i) => (Y[i] - minY) * SUB
for (let i = 0; i < N; i++) for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) wall[cell(cx(i) + a, cy(i) + b)] = i
const D = [[1, 0], [0, 1], [-1, 0], [0, -1]]
const SIDE = { R: 0, D: 1, L: 2, U: 3 }
/** Primeira casa livre fora da borda, no ponto da saída. */
const port = (i, s) => { const [dx, dy] = D[SIDE[s[0]]], [ox, oy] = V[s[1]]; return { x: cx(i) + dx * 2 + ox, y: cy(i) + dy * 2 + oy, dir: SIDE[s[0]] } }
const used = Array.from({ length: W * H }, () => null)
const mark = (path, k, v) => path.forEach((c) => { used[c] ??= new Map(); if (v) used[c].set(k, 1); else used[c].delete(k) })
function route(k) {
  const e = DRAWN[k], a = at.get(e.a), b = at.get(e.b)
  const s = port(a, sideOf(e.a, e.b) ?? 'DC'), t = port(b, sideOf(e.b, e.a) ?? 'UC')
  const goal = cell(t.x, t.y), back = (t.dir + 2) % 4
  const cost = new Map(), from = new Map(), heap = []
  const push = (f, n) => { heap.push([f, n]); let i = heap.length - 1; while (i) { const p = (i - 1) >> 1; if (heap[p][0] <= heap[i][0]) break; [heap[p], heap[i]] = [heap[i], heap[p]]; i = p } }
  const pop = () => { const r = heap[0], l = heap.pop(); if (heap.length) { heap[0] = l; let i = 0; for (;;) { let m = i; for (const c of [2 * i + 1, 2 * i + 2]) if (c < heap.length && heap[c][0] < heap[m][0]) m = c; if (m === i) break; [heap[m], heap[i]] = [heap[i], heap[m]]; i = m } } return r }
  const st = cell(s.x, s.y) * 4 + s.dir; cost.set(st, 0); push(0, st)
  while (heap.length) {
    const [, n] = pop(), c = n >> 2, d = n & 3, g = cost.get(n)
    if (c === goal && d === back) { const p = []; let m = n; while (m !== undefined) { if (p[p.length - 1] !== m >> 2) p.push(m >> 2); m = from.get(m) } return p.reverse() }
    for (let nd = 0; nd < 4; nd++) {
      if (nd === (d + 2) % 4) continue
      const turn = nd !== d
      const x = (c % W) + (turn ? 0 : D[nd][0]), y = Math.floor(c / W) + (turn ? 0 : D[nd][1])
      if (x < 1 || y < 1 || x >= W - 1 || y >= H - 1) continue
      const nc = cell(x, y); if (wall[nc] >= 0) continue
      let w = turn ? 1.6 : 1
      if (!turn) {
        const n2 = [...(used[nc]?.keys() ?? [])].filter((q) => q !== k).length
        if (n2) w += 7 * n2
        // Encostar em uma tela alheia parece uma entrada dela.
        for (const [ax, ay] of D) { const o = wall[cell(x + ax, y + ay)]; if (o >= 0) w += o !== a && o !== b ? 1.1 : 0.6 }
      }
      const ng = g + w, nn = nc * 4 + nd
      if (ng < (cost.get(nn) ?? Infinity)) { cost.set(nn, ng); from.set(nn, n); push(ng + Math.abs(x - t.x) + Math.abs(y - t.y), nn) }
    }
  }
  throw new Error(`sem caminho: ${e.a} ${e.b}`)
}
const span = (e) => Math.abs(X[at.get(e.a)] - X[at.get(e.b)]) + Math.abs(Y[at.get(e.a)] - Y[at.get(e.b)])
const order = DRAWN.map((_, k) => k).sort((p, q) => span(DRAWN[p]) - span(DRAWN[q]))
const paths = []
for (let pass = 0; pass < 6; pass++) for (const k of order) { if (paths[k]) mark(paths[k], k, false); paths[k] = route(k); mark(paths[k], k, true) }

const corners = (p) => p.filter((c, i) => !i || i === p.length - 1 || c - p[i - 1] !== p[i + 1] - c)
const toGrid = (c) => [c % W + minX * SUB, Math.floor(c / W) + minY * SUB]
const tiles = Object.fromEntries(ids.map((id, i) => [id, [X[i], Y[i]]]))
const routes = Object.fromEntries(DRAWN.map((e, k) => [`${e.a}-${e.b}`, corners(paths[k]).map(toGrid)]))
const rows = (o) => Object.entries(o).map(([k, v]) => `    ${JSON.stringify(k)}: ${JSON.stringify(v)}`).join(',\n')
fs.writeFileSync('src/data/layout-real.json', `{\n  "tiles": {\n${rows(tiles)}\n  },\n  "routes": {\n${rows(routes)}\n  }\n}\n`)

// ---- relatório
let good = 0, all = 0; const off = []
for (const e of edges.slice(0, DRAWN_N)) for (const [v] of [[e.p], [e.q]]) if (v) {
  all++; const dx = X[e.b] - X[e.a], dy = Y[e.b] - Y[e.a]
  const deg = Math.acos(Math.max(-1, Math.min(1, (dx * v[0] + dy * v[1]) / Math.hypot(dx, dy) / Math.hypot(...v)))) * 57.2958
  if (deg <= 50) good++; else off.push(`${ids[e.a]}-${ids[e.b]} ${Math.round(deg)}`)
}
const shared = new Set(); used.forEach((m) => { if (m && m.size > 1) shared.add([...m.keys()].map((k) => `${DRAWN[k].a}-${DRAWN[k].b}`).join(' x ')) })
console.log('tamanho', Math.max(...X) - Math.min(...X) + 1, 'x', Math.max(...Y) - Math.min(...Y) + 1, '| saídas na direção certa', good, 'de', all)
console.log('passos entre regiões', edges.slice(0, DRAWN_N).reduce((n, e) => n + (e.same ? 0 : Math.abs(X[e.a] - X[e.b]) + Math.abs(Y[e.a] - Y[e.b]) - 1), 0), '| dentro', edges.slice(0, DRAWN_N).reduce((n, e) => n + (e.same ? Math.max(Math.abs(X[e.a] - X[e.b]), Math.abs(Y[e.a] - Y[e.b])) - 1 : 0), 0))
console.log('cruzam', [...shared].join(' | ')); console.log('fora', off.join(', ')); console.log(EDGES.length, DRAWN.length)
