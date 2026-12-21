/**
 * @file src/content/packs/labyrinth_structures/deepwell_traps_puzzles_and_camps/p6b_c11_trp_pivoting_statue_facing_base.js
 * Pack: pack_c11_deepwell_traps_puzzles_and_camps
 * Standalone hard-surface micro-voxel prop: `c11_trp_pivoting_statue_facing_base` (翻转石像朝座 / Pivoting Guardian Statue Plinth).
 *
 * Semantic materials (per docs/architecture_research/semantic_material_table.json):
 * - ashlar / stone: octagonal carved bluestone turntable plinth, granite rotating platter, armored guardian knight statue & kite shield
 * - brass / forged_metal / iron: four-way cardinal bronze degree ring, recessed slide track & ball-bearing race, lock lever handles, forged broadsword
 * - timber: turned dark-oak turntable push-bar grips
 * - emissive_rune / emissive_lamp: four cardinal directional indicator rune stones and guardian beacon lantern
 */

import { grid, paint, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c11_trp_pivoting_statue_facing_base';

export const ASSET_META = Object.freeze({
  id: entryId,
  name: '翻转石像朝座',
  nameEn: 'Pivoting Guardian Statue Plinth',
  lore: '手持盾剑与引路灯的守卫石像立于八角滚珠青石转盘上，推动侧柄令方位符石正对暗门徽记即刻啮合底栓。',
  category: 'prop',
  subCategory: 'deepwell_puzzle',
  polityId: 'kingdom_morningstar',
  tags: Object.freeze(['deepwell_puzzle', 'rotating_statue', 'directional_facing', 'turntable_lock']),
});

const VS = 0.0075;
const GRID_W = 112;
const GRID_H = 148;
const GRID_D = 112;
const CX = 56;
const CZ = 56;

export const spec = Object.freeze({
  id: entryId,
  name: '翻转石像朝座',
  nameEn: 'Pivoting Guardian Statue Plinth',
  category: 'prop',
  subCategory: 'deepwell_puzzle',
  voxelSizeMeters: VS,
  dimensionsVoxels: Object.freeze([GRID_W, GRID_H, GRID_D]),
  minY: 0,
  groundOffsetY: 0,
  semanticMaterials: Object.freeze([
    'ashlar',
    'stone',
    'brass',
    'forged_metal',
    'iron',
    'timber',
    'emissive_rune',
    'emissive_lamp',
  ]),
});

export const propMeta = Object.freeze({
  category: 'prop',
  subCategory: 'deepwell_puzzle',
  functionalSlotType: 'deepwell_rotating_statue_plinth',
  isPuzzleMechanism: true,
  socketRole: 'rotate_statue_turntable',
  actionId: 'pivot_guardian_statue',
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_push_handle_east',
      role: 'rotate_statue_turntable',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0.56, y: 0, z: 0 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0.34, y: 0.22, z: 0 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0.64, y: 0, z: 0 }) }),
    }),
    Object.freeze({
      id: 'sock_push_handle_west',
      role: 'rotate_statue_turntable',
      approachLocal: Object.freeze({ position: Object.freeze({ x: -0.56, y: 0, z: 0 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: -0.34, y: 0.22, z: 0 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: -0.64, y: 0, z: 0 }) }),
    }),
  ]),
});

export const furnishingMeta = propMeta;

export const kineticParts = Object.freeze([
  Object.freeze({
    id: 'turntable_statue_assembly',
    node: 'turntable_statue_assembly',
    mode: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    speed: 0.8,
    pivot: Object.freeze([0, 0.22, 0]),
  }),
  Object.freeze({
    id: 'front_alignment_latch',
    node: 'front_alignment_latch',
    mode: 'actuator',
    axis: Object.freeze([0, 0, 1]),
    amplitude: 0.03,
    speed: 1.8,
    pivot: Object.freeze([0, 0.18, 0.28]),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'port_push_handle_east',
      kind: 'control',
      socket: 'sock_push_handle_east',
      node: 'turntable_statue_assembly',
      at: Object.freeze([0.34, 0.22, 0]),
      rotation: Object.freeze([0, 0.7071, 0, 0.7071]),
    }),
    Object.freeze({
      id: 'port_push_handle_west',
      kind: 'control',
      socket: 'sock_push_handle_west',
      node: 'turntable_statue_assembly',
      at: Object.freeze([-0.34, 0.22, 0]),
      rotation: Object.freeze([0, -0.7071, 0, 0.7071]),
    }),
  ]),
});

function createPalette() {
  return {
    bluestoneTile: paint('ashlar', 0x3b4657),
    bluestoneAshlar: paint('ashlar', 0x4c586b),
    graniteAshlar: paint('ashlar', 0x67707e),
    graniteTile: paint('ashlar', 0x57606e),
    limestoneWarm: paint('plaster', 0xbab1a1),
    heraldicCrimson: paint('plaster', 0x873232),
    agedBronze: paint('metal', 0x8c6b32),
    brightBrass: paint('metal', 0xd6ad4b),
    forgedSteel: paint('metal', 0x8c97ab),
    wroughtIron: paint('metal', 0x383f4a),
    darkIron: paint('metal', 0x20252e),
    darkOak: paint('timber', 0x573a24),
    runeGlow: paint('metal', 0x58e4ff),
    beaconGold: paint('metal', 0xffcb59),
  };
}

function fillOctagon(g, cx, cz, y0, y1, radius, paintFn, matKey) {
  const cut = Math.round(radius * 1.414);
  for (let dx = -radius; dx <= radius; dx += 1) {
    for (let dz = -radius; dz <= radius; dz += 1) {
      if (Math.abs(dx) + Math.abs(dz) <= cut) {
        g.box(cx + dx, y0, cz + dz, cx + dx, y1, cz + dz, paintFn, matKey);
      }
    }
  }
}

function fillRadialRing(g, cx, cz, y0, y1, rInner, rOuter, paintFn, matKey) {
  const rMax = Math.ceil(rOuter);
  const rIn2 = rInner * rInner;
  const rOut2 = rOuter * rOuter;
  for (let dx = -rMax; dx <= rMax; dx += 1) {
    for (let dz = -rMax; dz <= rMax; dz += 1) {
      const d2 = dx * dx + dz * dz;
      if (d2 >= rIn2 && d2 <= rOut2) {
        g.box(cx + dx, y0, cz + dz, cx + dx, y1, cz + dz, paintFn, matKey);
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

  // 1. Grounded octagonal carved bluestone turntable plinth (y = 0..19)
  fillOctagon(g, CX, CZ, 0, 6, 46, P.bluestoneTile, 'ashlar');
  fillOctagon(g, CX, CZ, 7, 17, 42, P.bluestoneAshlar, 'ashlar');
  fillOctagon(g, CX, CZ, 18, 19, 44, P.graniteAshlar, 'ashlar');

  // Four cardinal compass lugs with bronze scale notches & glowing directional rune stones
  const cardinals = [
    [0, 1, true],
    [0, -1, false],
    [1, 0, false],
    [-1, 0, false],
  ];
  for (const [dx, dz, isFront] of cardinals) {
    const lx = CX + dx * 43;
    const lz = CZ + dz * 43;
    const hw = dx === 0 ? 9 : 5;
    const hd = dz === 0 ? 9 : 5;
    g.box(lx - hw, 0, lz - hd, lx + hw, isFront ? 21 : 18, lz + hd, P.graniteAshlar, 'ashlar');
    g.box(lx - (dx === 0 ? 4 : 3), 15, lz - (dz === 0 ? 4 : 3), lx + (dx === 0 ? 4 : 3), isFront ? 23 : 20, lz + (dz === 0 ? 4 : 3), P.agedBronze, 'brass');
    // Glowing directional indicator rune stone inlaid in each cardinal lug
    const rx = CX + dx * 45;
    const rz = CZ + dz * 45;
    g.box(rx - 2, 16, rz - 2, rx + 2, 19, rz + 2, isFront ? P.beaconGold : P.runeGlow, 'emissive_rune');
  }

  // 2. Four-way bronze degree-scale ring, recessed groove slide track & ball bearings (y = 19..30)
  fillRadialRing(g, CX, CZ, 19, 21, 35, 40.5, P.agedBronze, 'brass');
  fillRadialRing(g, CX, CZ, 19, 21, 31, 35, P.darkIron, 'iron'); // recessed bearing track
  for (let i = 0; i < 16; i += 1) {
    const a = (i * Math.PI) / 8;
    const bx = CX + Math.round(Math.cos(a) * 33);
    const bz = CZ + Math.round(Math.sin(a) * 33);
    g.box(bx - 1, 20, bz - 1, bx + 1, 23, bz + 1, P.brightBrass, 'brass');
  }
  // Rotating octagonal granite platter & bronze rim collar
  fillOctagon(g, CX, CZ, 23, 30, 31, P.graniteTile, 'ashlar');
  fillRadialRing(g, CX, CZ, 23, 27, 28.5, 32, P.agedBronze, 'brass');

  // Twin rotating-lock lever handles (-X and +X) with brass locking pawls & oak grips
  for (const s of [-1, 1]) {
    g.box(CX + s * 30, 25, CZ - 3, CX + s * 46, 29, CZ + 3, P.wroughtIron, 'iron');
    g.box(CX + s * 33, 22, CZ - 4, CX + s * 37, 30, CZ + 4, P.agedBronze, 'brass');
    g.box(CX + s * 41, 24, CZ - 5, CX + s * 49, 30, CZ + 5, P.darkOak, 'timber');
  }
  // Front (+Z) bright-brass pointer tooth engaging cardinal alignment lock
  g.box(CX - 3, 22, CZ + 29, CX + 3, 29, CZ + 39, P.brightBrass, 'brass');

  // 3. Armored Morning-Star Guardian Stone Knight Statue (y = 31..141)
  // Greaves & armored stone boots
  for (const sx of [-9, 9]) {
    g.box(CX + sx - 6, 31, CZ - 7, CX + sx + 6, 56, CZ + 9, P.graniteAshlar, 'stone');
    g.box(CX + sx - 6, 31, CZ + 5, CX + sx + 6, 38, CZ + 13, P.bluestoneAshlar, 'stone');
  }
  // Tabard skirt, carved heraldic banner, bronze waist belt & breastplate
  g.box(CX - 16, 54, CZ - 10, CX + 16, 72, CZ + 10, P.limestoneWarm, 'stone');
  g.box(CX - 7, 42, CZ + 9, CX + 7, 70, CZ + 12, P.heraldicCrimson, 'stone');
  g.box(CX - 17, 68, CZ - 11, CX + 17, 73, CZ + 11, P.agedBronze, 'brass');
  g.box(CX - 4, 67, CZ + 10, CX + 4, 74, CZ + 13, P.brightBrass, 'brass');
  g.box(CX - 18, 73, CZ - 11, CX + 18, 99, CZ + 10, P.graniteAshlar, 'stone');
  // Layered stone & bronze pauldrons
  for (const sx of [-1, 1]) {
    g.box(CX + sx * 16 - 5, 86, CZ - 10, CX + sx * 16 + 5, 103, CZ + 10, P.bluestoneAshlar, 'stone');
    g.box(CX + sx * 16 - 5, 96, CZ - 10, CX + sx * 16 + 5, 99, CZ + 11, P.agedBronze, 'brass');
  }

  // Visored knight helm, carved stone beard & bronze sagittal crest (y = 99..141)
  g.box(CX - 11, 99, CZ - 10, CX + 11, 127, CZ + 10, P.graniteAshlar, 'stone');
  g.box(CX - 9, 94, CZ + 8, CX + 9, 108, CZ + 13, P.limestoneWarm, 'stone');
  g.box(CX - 12, 115, CZ - 11, CX + 12, 129, CZ + 11, P.bluestoneAshlar, 'stone');
  g.box(CX - 8, 113, CZ + 10, CX + 8, 117, CZ + 12, P.darkIron, 'iron');
  g.box(CX - 3, 119, CZ - 12, CX + 3, 141, CZ + 12, P.agedBronze, 'brass');

  // 4. Left arm (-X) planting tall heraldic kite shield grounded onto turntable (y = 31..90)
  g.box(CX - 25, 64, CZ - 4, CX - 18, 88, CZ + 12, P.graniteAshlar, 'stone');
  for (let y = 31; y <= 88; y += 1) {
    const w = y < 52 ? Math.max(2, Math.round((y - 27) * 0.45)) : 11;
    g.box(CX - 18 - w, y, CZ + 12, CX - 18 + w, y, CZ + 16, P.bluestoneAshlar, 'stone');
  }
  g.box(CX - 21, 56, CZ + 16, CX - 15, 76, CZ + 18, P.brightBrass, 'brass');
  g.box(CX - 24, 64, CZ + 16, CX - 12, 68, CZ + 18, P.brightBrass, 'brass');

  // 5. Right arm (+X) gripping grounded broadsword & forward directional beacon lantern
  g.box(CX + 18, 76, CZ - 4, CX + 26, 91, CZ + 18, P.graniteAshlar, 'stone');
  g.box(CX + 19, 78, CZ + 15, CX + 25, 86, CZ + 22, P.limestoneWarm, 'stone');
  // Grounded forged-steel broadsword planted vertically into turntable (y = 31..102)
  g.box(CX + 21, 31, CZ + 17, CX + 23, 74, CZ + 20, P.forgedSteel, 'forged_metal');
  g.box(CX + 15, 74, CZ + 16, CX + 29, 77, CZ + 21, P.agedBronze, 'brass'); // crossguard
  g.box(CX + 21, 77, CZ + 17, CX + 23, 91, CZ + 20, P.darkOak, 'timber'); // hilt
  g.box(CX + 20, 91, CZ + 16, CX + 24, 96, CZ + 21, P.brightBrass, 'brass'); // pommel
  // Forward-facing bronze-caged beacon lantern hung from sword crossguard (+Z)
  g.box(CX + 21, 69, CZ + 22, CX + 23, 75, CZ + 25, P.darkIron, 'iron');
  g.box(CX + 17, 52, CZ + 19, CX + 27, 55, CZ + 29, P.agedBronze, 'brass');
  g.box(CX + 18, 56, CZ + 20, CX + 26, 66, CZ + 28, P.beaconGold, 'emissive_lamp');
  for (const dx of [-4, 4]) {
    for (const dz of [-4, 4]) {
      g.box(CX + 22 + dx, 55, CZ + 24 + dz, CX + 22 + dx, 67, CZ + 24 + dz, P.darkIron, 'iron');
    }
  }
  g.box(CX + 16, 66, CZ + 18, CX + 28, 69, CZ + 30, P.agedBronze, 'brass');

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
  const step = lod >= 1 ? 2 : 1;
  const turnG = grid(8, 6, 8, VS);
  turnG.box(1, 0, 1, 6, 5, 6, P.agedBronze, 'brass');
  attachKineticNode(handle, 'turntable_statue_assembly', turnG, [0, 0.22, 0], step, 'brass');
  const latchG = grid(6, 6, 6, VS);
  latchG.box(1, 1, 1, 4, 4, 4, P.brightBrass, 'brass');
  attachKineticNode(handle, 'front_alignment_latch', latchG, [0, 0.18, 0.28], step, 'brass');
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
