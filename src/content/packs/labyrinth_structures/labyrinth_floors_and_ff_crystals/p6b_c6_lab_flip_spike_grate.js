/**
 * @file src/content/packs/labyrinth_structures/labyrinth_floors_and_ff_crystals/p6b_c6_lab_flip_spike_grate.js
 * Pack: pack_c6_labyrinth_floors_and_ff_crystals
 * Standalone hard-surface micro-voxel prop: `c6_lab_flip_spike_grate` (翻转铁刺格栅机关 / Pivoting Iron Spike Floor Grate).
 *
 * Semantic materials (per docs/architecture_research/semantic_material_table.json):
 * - ashlar / stone: bevelled stone pit curbing, sunken obsidian pit floor, damp moss tufts
 * - iron / forged_metal / brass: cold-iron spiked grate, pit spikes, trunnion axle, pillow-block bearings, escapement gears, counterweight
 * - emissive_rune: quenched venom-coated pit spike tips
 */

import { grid, paint, strand, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c6_lab_flip_spike_grate';

export const ASSET_META = Object.freeze({
  id: entryId,
  name: '翻转铁刺格栅机关',
  nameEn: 'Pivoting Iron Spike Floor Grate',
  lore: '看似寻常的铸铁排水方格仅靠中轴活页支撑，重心偏踏一侧便会瞬间翻转露出坑底淬毒钢刺，宜踩边框石梁。',
  category: 'prop',
  subCategory: 'labyrinth_trap',
  tags: Object.freeze(['labyrinth', 'trap', 'spike_pit', 'flip_grate', 'floor_hazard']),
});

const VS = 0.008;
const GRID_W = 116;
const GRID_H = 84;
const GRID_D = 112;
const CZ = 56;

export const spec = Object.freeze({
  id: entryId,
  name: '翻转铁刺格栅机关',
  nameEn: 'Pivoting Iron Spike Floor Grate',
  category: 'prop',
  subCategory: 'labyrinth_trap',
  voxelSizeMeters: VS,
  dimensionsVoxels: Object.freeze([GRID_W, GRID_H, GRID_D]),
  minY: 0,
  groundOffsetY: 0,
  semanticMaterials: Object.freeze(['ashlar', 'stone', 'iron', 'forged_metal', 'brass', 'emissive_rune']),
});

export const propMeta = Object.freeze({
  category: 'prop',
  subCategory: 'labyrinth_trap',
  functionalSlotType: 'labyrinth_spike_grate_trap',
  isTrapTrigger: true,
  socketRole: 'pin_grate_trunnion',
  actionId: 'brace_pivoting_grate',
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_trunnion_west',
      role: 'pin_grate_trunnion',
      approachLocal: Object.freeze({ position: Object.freeze({ x: -0.66, y: 0, z: 0 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: -0.38, y: 0.2, z: 0 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: -0.74, y: 0, z: 0 }) }),
    }),
    Object.freeze({
      id: 'sock_trunnion_east',
      role: 'pin_grate_trunnion',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0.66, y: 0, z: 0 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0.38, y: 0.2, z: 0 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0.74, y: 0, z: 0 }) }),
    }),
  ]),
});

export const furnishingMeta = propMeta;

export const kineticParts = Object.freeze([
  Object.freeze({
    id: 'pivoting_spike_grate_panel',
    node: 'pivoting_spike_grate_panel',
    mode: 'oscillate',
    axis: Object.freeze([1, 0, 0]),
    amplitude: 0.78,
    speed: 1.6,
    pivot: Object.freeze([0, 0.2, 0]),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'port_trunnion_pin_west',
      kind: 'control',
      socket: 'sock_trunnion_west',
      node: 'pivoting_spike_grate_panel',
      at: Object.freeze([-0.38, 0.2, 0]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'port_trunnion_pin_east',
      kind: 'control',
      socket: 'sock_trunnion_east',
      node: 'pivoting_spike_grate_panel',
      at: Object.freeze([0.38, 0.2, 0]),
      rotation: Object.freeze([0, 1, 0, 0]),
    }),
  ]),
});

function createPalette() {
  return {
    obsidian: paint('ashlar', 0x1d2028),
    basaltDark: paint('ashlar', 0x2c313d),
    ashlarSlate: paint('ashlar', 0x454d5e),
    ashlarLight: paint('ashlar', 0x727d91),
    mossDeep: paint('tile', 0x2f4d36),
    mossBright: paint('tile', 0x4b744d),
    ironBlack: paint('metal', 0x1f242c),
    ironForged: paint('metal', 0x39414f),
    steelBright: paint('metal', 0x9aa6b8),
    steelEdge: paint('metal', 0xdde6f2),
    brassDark: paint('metal', 0x6b4f22),
    brassMain: paint('metal', 0xa67e32),
    brassGilt: paint('metal', 0xdab24e),
    venomGreen: paint('metal', 0x52e068),
  };
}

function stampTube(g, a, b, rA, rB, colorFn, mat = 'forged_metal') {
  const dist = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
  const steps = Math.max(1, Math.ceil(dist * 2.2));
  for (let s = 0; s <= steps; s += 1) {
    const t = s / steps;
    const px = a[0] + (b[0] - a[0]) * t;
    const py = a[1] + (b[1] - a[1]) * t;
    const pz = a[2] + (b[2] - a[2]) * t;
    const r = rA + (rB - rA) * t;
    const ri = Math.ceil(r);
    for (let dx = -ri; dx <= ri; dx += 1) {
      for (let dy = -ri; dy <= ri; dy += 1) {
        for (let dz = -ri; dz <= ri; dz += 1) {
          if (dx * dx + dy * dy + dz * dz > r * r + 0.15) continue;
          const vx = Math.round(px + dx);
          const vy = Math.round(py + dy);
          const vz = Math.round(pz + dz);
          if (vx < 0 || vx >= GRID_W || vy < 0 || vy >= GRID_H || vz < 0 || vz >= GRID_D) continue;
          g.set(vx, vy, vz, colorFn(vx, vy, vz), mat);
        }
      }
    }
  }
}

function stampGearX(g, cx, cy, cz, radius, thickness, darkFn, midFn, hiFn) {
  const halfT = Math.floor(thickness / 2);
  for (let dx = -halfT; dx <= halfT; dx += 1) {
    for (let dy = -radius - 2; dy <= radius + 2; dy += 1) {
      for (let dz = -radius - 2; dz <= radius + 2; dz += 1) {
        const d = Math.hypot(dy, dz);
        const ang = Math.atan2(dz, dy);
        const tooth = Math.cos(ang * 10) > 0.35 ? 1.8 : 0;
        if (d <= radius + tooth && d >= 2.2) {
          const vx = cx + dx;
          const vy = cy + dy;
          const vz = cz + dz;
          if (vx < 0 || vx >= GRID_W || vy < 0 || vy >= GRID_H || vz < 0 || vz >= GRID_D) continue;
          const fn = d > radius - 0.8 ? hiFn : (d < 4.5 ? darkFn : midFn);
          g.set(vx, vy, vz, fn(vx, vy, vz), 'brass');
        }
      }
    }
  }
}

export function build(id = entryId, ctx = {}) {
  const resolvedId = typeof id === 'string' && id ? id : entryId;
  const rawCtx = typeof id === 'object' && id !== null ? id : ctx;
  const lod = Number.isFinite(rawCtx?.lodLevel) ? rawCtx.lodLevel : (Number.isFinite(rawCtx?.lod) ? rawCtx.lod : 0);

  const g = grid(GRID_W, GRID_H, GRID_D, VS);
  const P = createPalette();

  // 1. Grounded bevelled ashlar pit curbing & recessed obsidian spike pit (y = 0..20)
  g.box(8, 0, 8, 107, 5, 103, P.basaltDark, 'ashlar');
  g.box(8, 5, 8, 107, 18, 103, P.ashlarSlate, 'ashlar');
  g.box(10, 18, 10, 105, 21, 101, P.ashlarLight, 'ashlar');
  g.clearBox(20, 6, 20, 95, 22, 91);
  g.box(20, 3, 20, 95, 5, 91, P.obsidian, 'stone');

  // Corner forged-iron anchor plates with gilt rivets & damp curb moss
  for (const [ax, az] of [[10, 10], [100, 10], [10, 96], [100, 96]]) {
    g.box(ax, 20, az, ax + 5, 22, az + 5, P.ironForged, 'iron');
    g.box(ax + 2, 22, az + 2, ax + 3, 23, az + 3, P.brassGilt, 'brass');
  }
  g.ellipsoid(15, 21, 30, 4.2, 1.8, 6.5, P.mossDeep, 'stone');
  g.ellipsoid(100, 21, 80, 4.2, 1.8, 6.5, P.mossBright, 'stone');

  // 2. 3x3 array of forged-iron pit spikes on sunken floor with venom-glinting tips
  for (const sx of [33, 58, 83]) {
    for (const sz of [33, CZ, 79]) {
      stampTube(g, [sx, 5, sz], [sx, 15, sz], 2.9, 1.3, P.ironForged, 'iron');
      stampTube(g, [sx, 15, sz], [sx, 20, sz], 1.2, 0.7, P.venomGreen, 'emissive_rune');
    }
  }

  // 3. Twin brass pillow-block bearings, central trunnion axle & toothed escapement gears
  for (const px of [12, 99]) {
    g.box(px, 20, CZ - 6, px + 4, 28, CZ + 6, P.brassDark, 'brass');
    g.box(px + 1, 28, CZ - 3, px + 3, 29, CZ + 3, P.brassGilt, 'brass');
  }
  stampTube(g, [12, 25, CZ], [103, 25, CZ], 2.1, 2.1, P.brassMain, 'brass');
  stampGearX(g, 18, 25, CZ, 9, 3, P.brassDark, P.brassMain, P.brassGilt);
  stampGearX(g, 97, 25, CZ, 9, 3, P.brassDark, P.brassMain, P.brassGilt);

  // Locking pawl bracket on west curb (disarm pin socket)
  g.box(12, 21, CZ - 14, 17, 25, CZ - 7, P.ironForged, 'iron');
  g.box(14, 25, CZ - 12, 16, 27, CZ - 8, P.brassGilt, 'brass');

  // 4. Underslung cast-iron & brass counterweight block hanging into front half of pit
  strand(g, [[39, 25, CZ + 2], [39, 13, CZ + 15]], P.ironBlack, 1.6, 'iron');
  strand(g, [[77, 25, CZ + 2], [77, 13, CZ + 15]], P.ironBlack, 1.6, 'iron');
  g.box(36, 9, CZ + 12, 80, 15, CZ + 20, P.ironBlack, 'iron');
  g.box(38, 11, CZ + 11, 78, 14, CZ + 21, P.brassDark, 'brass');

  // 5. Half-flipped (~44 deg) cold-iron spiked grate panel rising to y ~ 68
  const tilt = 0.77;
  const cosT = Math.cos(tilt);
  const sinT = Math.sin(tilt);
  const gratePt = (x, s, nOff = 0) => [
    x,
    25 - s * sinT + nOff * cosT,
    CZ + s * cosT + nOff * sinT,
  ];

  // Longitudinal cold-iron grate bars
  for (const bx of [24, 37, 51, 65, 79, 91]) {
    strand(g, [gratePt(bx, -46, 0), gratePt(bx, 18, 0)], P.ironForged, 1.5, 'forged_metal');
  }
  // Crossbars & brass perimeter rim bars
  for (const cs of [-44, -30, -16, -3, 9, 18]) {
    const barFn = cs === -44 || cs === 18 ? P.brassMain : P.ironBlack;
    const mat = cs === -44 || cs === 18 ? 'brass' : 'iron';
    strand(g, [gratePt(23, cs, 0), gratePt(92, cs, 0)], barFn, 1.6, mat);
  }
  // 4x3 rows of honed forged-steel underside spikes protruding from the tipped grate
  for (const bx of [31, 49, 67, 85]) {
    for (const cs of [-38, -24, -10]) {
      const basePt = gratePt(bx, cs, 1.4);
      const midPt = gratePt(bx, cs, 9.0);
      const tipPt = gratePt(bx, cs, 14.0);
      stampTube(g, basePt, midPt, 2.0, 1.1, P.steelBright, 'forged_metal');
      stampTube(g, midPt, tipPt, 1.0, 0.7, P.steelEdge, 'forged_metal');
    }
  }

  rawCtx?.inspectGrid?.(g, 'root');

  const handle = finish(resolvedId, g, { ...rawCtx, lodLevel: lod, lodStep: lod >= 1 ? 2 : 1 }, {
    entryId: resolvedId,
    spec,
    propMeta,
    furnishingMeta,
    atomicSpec,
    kineticParts,
    groundOffsetY: 0,
  });

  handle.entryId = resolvedId;
  handle.spec = spec;
  handle.propMeta = propMeta;
  handle.furnishingMeta = furnishingMeta;
  handle.atomicSpec = atomicSpec;
  handle.kineticParts = kineticParts;
  const grateG = grid(6, 4, 6, VS);
  grateG.box(1, 1, 1, 4, 2, 4, P.brassMain, 'brass');
  attachKineticNode(handle, 'pivoting_spike_grate_panel', grateG, [0, 0.2, 0], lod >= 1 ? 2 : 1, 'brass');
  handle.groundOffsetY = 0;

  return handle;
}

export const buildVisual = build;
export default build;

function attachKineticNode(handle, name, subGrid, pos, lodStep = 1, fallbackMat = 'brass') {
  const m = subGrid.meshWithBakedAO({
    lodStep,
    aoStrength: 0.72,
    heightGroundShade: 0,
    pivotOrigin: 'center',
  });
  const buffers = m.buffers.map((b) => ({
    ...b,
    name: b.materialKey || b.name || fallbackMat,
    materialKey: b.materialKey || fallbackMat,
  }));
  const child = {
    isObject3D: true,
    type: 'Group',
    name,
    position: { x: pos[0], y: pos[1], z: pos[2] },
    pivot: { x: 0, y: 0, z: 0 },
    rotation: { x: 0, y: 0, z: 0 },
    scale: { x: 1, y: 1, z: 1 },
    buffers,
    children: [],
  };
  if (handle?.object3D && Array.isArray(handle.object3D.children)) {
    handle.object3D.children.push(child);
  }
  let cv = 0;
  let cd = 0;
  for (const buf of buffers) {
    const p = buf?.positions;
    if (p && p.length > 0) { cv += Math.floor(p.length / 3); cd += 1; }
  }
  if (handle?.stats && Number.isFinite(handle.stats.vertexCount) && Number.isFinite(handle.stats.drawCalls)) {
    handle.stats = { ...handle.stats, vertexCount: handle.stats.vertexCount + cv, drawCalls: handle.stats.drawCalls + cd };
  }
  return handle;
}
