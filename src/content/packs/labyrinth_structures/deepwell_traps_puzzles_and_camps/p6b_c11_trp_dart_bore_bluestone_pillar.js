/**
 * @file src/content/packs/labyrinth_structures/deepwell_traps_puzzles_and_camps/p6b_c11_trp_dart_bore_bluestone_pillar.js
 * Pack: pack_c11_deepwell_traps_puzzles_and_camps
 * Standalone hard-surface micro-voxel prop: `c11_trp_dart_bore_bluestone_pillar` (暗箭青石柱陷阱 / Venom Dart Bore Bluestone Pillar).
 *
 * Semantic materials (per docs/architecture_research/semantic_material_table.json):
 * - ashlar / stone: stepped octagonal bluestone plinth, octagonal column shaft & molded capital
 * - brass / forged_metal / iron: collar rings, trigger pedal cap & lever rod, blow-dart bore bezels, honed steel venom needles, copper riser
 * - fabric: internal accordion leather compression bellows visible through inspection cutaway
 * - emissive_rune: quenched emerald-green venom needle tips
 */

import { grid, paint, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c11_trp_dart_bore_bluestone_pillar';

export const ASSET_META = Object.freeze({
  id: entryId,
  name: '暗箭青石柱陷阱',
  nameEn: 'Venom Dart Bore Bluestone Pillar',
  lore: '八角青石立柱腰线密布交错吹箭方孔，内部压缩皮囊受地砖杠杆挤压，向四周廊道齐射淬毒细钢针。',
  category: 'prop',
  subCategory: 'deepwell_trap',
  polityId: 'neutral_mistfen_apothecary_coven',
  tags: Object.freeze(['deepwell_trap', 'venom_dart', 'octagonal_pillar', 'bellows_trigger']),
});

const VS = 0.008;
const GRID_W = 88;
const GRID_H = 122;
const GRID_D = 94;
const CX = 44;
const CZ = 42;

export const spec = Object.freeze({
  id: entryId,
  name: '暗箭青石柱陷阱',
  nameEn: 'Venom Dart Bore Bluestone Pillar',
  category: 'prop',
  subCategory: 'deepwell_trap',
  voxelSizeMeters: VS,
  dimensionsVoxels: Object.freeze([GRID_W, GRID_H, GRID_D]),
  minY: 0,
  groundOffsetY: 0,
  semanticMaterials: Object.freeze(['ashlar', 'stone', 'brass', 'forged_metal', 'iron', 'fabric', 'emissive_rune']),
});

export const propMeta = Object.freeze({
  category: 'prop',
  subCategory: 'deepwell_trap',
  functionalSlotType: 'deepwell_dart_pillar_trap',
  isTrapTrigger: true,
  socketRole: 'wedge_bellows_plunger',
  actionId: 'disarm_dart_pillar',
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_pedal_front',
      role: 'jam_trigger_pedal',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.62 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.08, z: 0.28 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.72 }) }),
    }),
    Object.freeze({
      id: 'sock_bellows_cutaway',
      role: 'wedge_bellows_plunger',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0.54, y: 0, z: -0.04 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0.18, y: 0.34, z: -0.04 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0.62, y: 0, z: -0.04 }) }),
    }),
  ]),
});

export const furnishingMeta = propMeta;

export const kineticParts = Object.freeze([
  Object.freeze({
    id: 'bellows_compression_plunger',
    node: 'bellows_compression_plunger',
    mode: 'actuator',
    axis: Object.freeze([0, 1, 0]),
    amplitude: 0.08,
    speed: 2.2,
    pivot: Object.freeze([0, 0.32, -0.04]),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'port_pedal_lever',
      kind: 'control',
      socket: 'sock_pedal_front',
      node: 'bellows_compression_plunger',
      at: Object.freeze([0, 0.08, 0.28]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'port_bellows_chamber',
      kind: 'control',
      socket: 'sock_bellows_cutaway',
      node: 'bellows_compression_plunger',
      at: Object.freeze([0.18, 0.34, -0.04]),
      rotation: Object.freeze([0, 0.7071, 0, 0.7071]),
    }),
  ]),
});

function createPalette() {
  return {
    bluestoneDark: paint('ashlar', 0x323a4a),
    bluestoneAshlar: paint('ashlar', 0x4b576b),
    bluestoneTile: paint('ashlar', 0x647288),
    mossDeep: paint('tile', 0x2f4d36),
    agedBrass: paint('metal', 0x997630),
    brightBrass: paint('metal', 0xd6ae4a),
    darkIron: paint('metal', 0x252a33),
    forgedCopper: paint('metal', 0xa85532),
    brightBlade: paint('metal', 0xcad6e6),
    leatherBellows: paint('silk', 0x6b452c),
    leatherFold: paint('silk', 0x4a2e1d),
    venomGreen: paint('metal', 0x45e06f),
  };
}

function fillOctagon(g, cx, cz, y0, y1, radius, colorFn, mat = 'ashlar') {
  const cut = Math.round(radius * 1.414);
  for (let y = y0; y <= y1; y += 1) {
    for (let dz = -radius; dz <= radius; dz += 1) {
      for (let dx = -radius; dx <= radius; dx += 1) {
        if (Math.abs(dx) + Math.abs(dz) > cut) continue;
        const vx = cx + dx;
        const vz = cz + dz;
        if (vx < 0 || vx >= GRID_W || y < 0 || y >= GRID_H || vz < 0 || vz >= GRID_D) continue;
        g.set(vx, y, vz, colorFn(vx, y, vz), mat);
      }
    }
  }
}


function ensureKineticChildren(handle, parts) {
  const root = handle?.object3D;
  if (!root || !Array.isArray(parts) || parts.length === 0) return handle;
  if (!Array.isArray(root.children)) root.children = [];
  const existing = new Set();
  const walk = (n) => {
    if (!n || typeof n !== 'object') return;
    if (n.name) existing.add(n.name);
    if (Array.isArray(n.children)) {
      for (const c of n.children) walk(c);
    }
  };
  walk(root);
  for (const p of parts) {
    if (!p?.node || existing.has(p.node)) continue;
    const piv = Array.isArray(p.pivot) && p.pivot.length === 3 ? p.pivot : [0, 0, 0];
    let child;
    if (typeof root.constructor === 'function' && root.constructor !== Object) {
      child = new root.constructor();
      child.name = p.node;
      child.position.set(piv[0], piv[1], piv[2]);
    } else {
      child = {
        isObject3D: true,
        type: 'Group',
        name: p.node,
        position: { x: piv[0], y: piv[1], z: piv[2] },
        rotation: { x: 0, y: 0, z: 0 },
        scale: { x: 1, y: 1, z: 1 },
        children: [],
      };
    }
    if (typeof root.add === 'function' && child.isObject3D) root.add(child);
    else root.children.push(child);
    existing.add(p.node);
  }
  return handle;
}

export function build(id = entryId, ctx = {}) {
  const resolvedId = typeof id === 'string' && id ? id : entryId;
  const rawCtx = typeof id === 'object' && id !== null ? id : ctx;
  const lod = Number.isFinite(rawCtx?.lodLevel) ? rawCtx.lodLevel : (Number.isFinite(rawCtx?.lod) ? rawCtx.lod : 0);

  const g = grid(GRID_W, GRID_H, GRID_D, VS);
  const P = createPalette();

  // 1. Grounded stepped octagonal bluestone plinth + front floor-tile trigger pedal (y = 0..14)
  fillOctagon(g, CX, CZ, 0, 5, 33, P.bluestoneDark, 'ashlar');
  fillOctagon(g, CX, CZ, 6, 14, 28, P.bluestoneAshlar, 'ashlar');
  g.box(CX - 12, 0, CZ + 28, CX + 12, 4, CZ + 45, P.bluestoneTile, 'ashlar');
  g.box(CX - 9, 5, CZ + 31, CX + 9, 8, CZ + 42, P.agedBrass, 'brass');
  g.box(CX - 7, 8, CZ + 33, CX + 7, 9, CZ + 40, P.brightBrass, 'brass');
  g.box(CX - 2, 5, CZ + 14, CX + 2, 15, CZ + 33, P.darkIron, 'iron');
  // Damp corner moss near base
  g.ellipsoid(CX - 22, 6, CZ + 18, 4.2, 1.8, 4.2, P.mossDeep, 'stone');
  g.ellipsoid(CX + 20, 6, CZ - 20, 4.2, 1.8, 4.2, P.mossDeep, 'stone');

  // 2. Main octagonal bluestone shaft (y = 15..100) with aged-brass collar bands & capital
  fillOctagon(g, CX, CZ, 15, 100, 21, P.bluestoneAshlar, 'ashlar');
  for (const cy of [25, 58, 90]) {
    fillOctagon(g, CX, CZ, cy, cy + 2, 23, P.agedBrass, 'brass');
  }
  fillOctagon(g, CX, CZ, 101, 106, 25, P.bluestoneTile, 'ashlar');
  fillOctagon(g, CX, CZ, 107, 112, 19, P.bluestoneAshlar, 'ashlar');
  fillOctagon(g, CX, CZ, 113, 118, 9, P.agedBrass, 'brass');
  fillOctagon(g, CX, CZ, 118, 120, 4, P.brightBrass, 'brass');

  // 3. Interior pneumatic chamber & +X inspection cutaway revealing accordion leather bellows
  g.clearBox(CX - 10, 15, CZ - 10, CX + 10, 98, CZ + 10);
  g.clearBox(CX + 10, 29, CZ - 7, CX + 24, 56, CZ + 7);
  // Brass cutaway frame bezel
  g.box(CX + 19, 28, CZ - 8, CX + 22, 29, CZ + 8, P.agedBrass, 'brass');
  g.box(CX + 19, 56, CZ - 8, CX + 22, 57, CZ + 8, P.agedBrass, 'brass');
  for (const [y0, y1, rB, isFold] of [
    [15, 31, 9, false],
    [32, 36, 6, true],
    [37, 42, 9, false],
    [43, 47, 6, true],
    [48, 53, 9, false],
  ]) {
    g.box(CX - rB, y0, CZ - rB, CX + rB, y1, CZ + rB, isFold ? P.leatherFold : P.leatherBellows, 'fabric');
  }
  g.box(CX - 4, 54, CZ - 4, CX + 4, 99, CZ + 4, P.forgedCopper, 'forged_metal');

  // 4. Three waist tiers x 4 cardinal blow-dart bores with steel venom needles & glowing tips
  const dirs = [
    [1, 0],
    [-1, 0],
    [0, 1],
    [0, -1],
  ];
  for (const by of [38, 69, 82]) {
    for (const [ux, uz] of dirs) {
      if (ux === 1 && uz === 0 && by < 56) continue;
      const bx = CX + ux * 21;
      const bz = CZ + uz * 21;
      g.clearBox(bx - 1, by - 1, bz - 1, bx + 1, by + 1, bz + 1);
      g.box(bx - 2, by - 2, bz - 2, bx + 2, by - 2, bz + 2, P.agedBrass, 'brass');
      g.box(bx - 2, by + 2, bz - 2, bx + 2, by + 2, bz + 2, P.agedBrass, 'brass');
      const tipX = CX + ux * 28;
      const tipZ = CZ + uz * 28;
      g.box(
        Math.min(CX + ux * 12, tipX),
        by,
        Math.min(CZ + uz * 12, tipZ),
        Math.max(CX + ux * 12, tipX),
        by,
        Math.max(CZ + uz * 12, tipZ),
        P.brightBlade,
        'forged_metal',
      );
      g.box(tipX - 1, by - 1, tipZ - 1, tipX + 1, by + 1, tipZ + 1, P.venomGreen, 'emissive_rune');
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
  handle.groundOffsetY = 0;

  return ensureKineticChildren(handle, kineticParts);
}

export const buildVisual = build;
export default build;
