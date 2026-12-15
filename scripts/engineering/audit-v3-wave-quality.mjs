#!/usr/bin/env node
/** Advisory audit of the scheduled builds. Missing entries and corrupt evidence are fatal. */
import { readFileSync } from 'node:fs';
import { VoxelCraftGrid } from '../../src/core/VoxelCraftKernel.js';

const read = path => JSON.parse(readFileSync(new URL(path, import.meta.url)));
const waves = read('../../docs/voxel_v3_waves/wave_schedule.json').waves.slice(0, 2);
const manifest = read('../../src/content/packs/manifest.json').packs;
const round = n => +n.toFixed(3);

function projection({ cells, dimX: w, dimZ: d, dimY: h }) {
  const front = new Uint8Array(w * h), side = new Uint8Array(d * h);
  const plan = new Uint8Array(w * d);
  let occupied = 0;
  for (let y = 0, i = 0; y < h; y++) {
    for (let z = 0; z < d; z++) for (let x = 0; x < w; x++, i++) {
      if (!cells[i]) continue;
      occupied++;
      front[y * w + x] = side[y * d + z] = plan[z * w + x] = 1;
    }
  }
  const count = a => a.reduce((s, v) => s + v, 0);
  return { front: count(front), side: count(side), plan: count(plan), occupied };
}

function measure(entry) {
  let boxes = 0, grid, handle;
  // Count actual stamp operations in this synchronous CLI only. Never load this in game.
  const original = VoxelCraftGrid.prototype.box;
  VoxelCraftGrid.prototype.box = function (...args) {
    boxes++;
    return original.apply(this, args);
  };
  try {
    handle = entry.buildVisual({ lodLevel: 0, inspectGrid: g => { grid = g; } });
    if (!grid || handle.craftTier !== 'v3_mastercraft') throw Error('missing V3 grid ' + entry.id);
    const { min, max } = handle.bounds;
    const w = max.x - min.x, d = max.z - min.z, h = max.y - min.y, pitch = grid.voxelSizeMeters;
    const p = projection(grid);
    const buffers = [];
    function walk(node) {
      buffers.push(...(node.buffers || []));
      for (const child of node.children || []) walk(child);
    }
    walk(handle.object3D);
    const vertices = buffers.reduce((n, b) => n + b.positions.length / 3, 0);
    if (!vertices || !p.occupied || !(w * d * h > 0)) throw Error('empty ' + entry.id);
    const meta = handle.interiorMeta;
    const category = meta ? 'room' : handle.civicStructureMeta?.archetype || 'structure';
    // Gap at the downhill edge for a centre-mounted asset on a 12% cross-slope.
    const gap = Math.max(0, Math.max(w, d) * .06 + min.y);
    const front = p.front * pitch ** 2 / (w * h), side = p.side * pitch ** 2 / (d * h);
    const roof = p.plan * pitch ** 2 / (w * d);
    const flags = [];
    if (roof > .9 && Math.min(front, side) > .72) flags.push('rectangular');
    if (gap > .2) flags.push('slope_gap');
    if (meta?.furnitureZones?.length && !meta.interiorMode && !entry.shellOnly) flags.push('check_baked');
    if (h / Math.sqrt(w * d) > 2 || h / Math.sqrt(w * d) < .25) flags.push('aspect');
    if (vertices > 400000 || buffers.length > 6) flags.push('mesh_budget');
    return { id: entry.id, category, pitch, size: [w,h,d].map(round), minY: round(min.y),
      gap: round(gap), front: round(front), side: round(side), roof: round(roof),
      boxes, density: round(boxes / (w*d)), vertices, draws: buffers.length, flags };
  } finally {
    VoxelCraftGrid.prototype.box = original;
    handle?.dispose?.();
  }
}

const rows = [];
for (const { assignments } of waves) for (const { packId, byCategory } of assignments) {
  const rec = manifest.find(p => p.packId === packId);
  const mod = await import(new URL('../../src/content/packs/' + rec.modulePath, import.meta.url));
  for (const id of Object.values(byCategory).flat()) {
    const entry = (mod.pack || mod.default).entries.find(e => e.id === id);
    if (!entry) throw Error('Unresolved ' + id);
    rows.push(measure(entry));
  }
}
for (const group of Object.values(Object.groupBy(rows, r => r.category))) {
  if (group.length < 5) continue;
  const sorted = group.map(r => r.density).sort((a,b) => a-b);
  const median = sorted[Math.floor(sorted.length / 2)];
  for (const row of group) if (row.density > median * 3 || row.density < median / 3) row.flags.push('stamp_density');
}
const summary = { assignments: rows.length, distinct: new Set(rows.map(r => r.id)).size, flags: {} };
for (const flag of rows.flatMap(r => r.flags)) summary.flags[flag] = (summary.flags[flag] || 0) + 1;
if (process.argv.includes('--json')) console.log(JSON.stringify({ summary, rows }));
else {
  console.log('Waves 01–02 advisory', summary);
  for (const row of rows.filter(r => /octagonal_auction_hall|brass_gear_clocktower|guild_bounty_board_hall/.test(r.id))) console.log(row);
  console.log('Use --json for all measurements. Flags require visual review.');
}
