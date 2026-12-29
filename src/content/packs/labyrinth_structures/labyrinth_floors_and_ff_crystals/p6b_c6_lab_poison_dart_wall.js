/**
 * @file src/content/packs/labyrinth_structures/labyrinth_floors_and_ff_crystals/p6b_c6_lab_poison_dart_wall.js
 * Pack: pack_c6_labyrinth_floors_and_ff_crystals
 * Standalone hard-surface micro-voxel prop: `c6_lab_poison_dart_wall` (毒镖暗孔机关墙 / Poison Dart Embrasure Wall).
 *
 * Semantic materials (per docs/architecture_research/semantic_material_table.json):
 * - ashlar / stone: stepped bluestone flagstone apron, fluted pilasters, cornice entablature
 * - brass / forged_metal / iron: tripwire bollards, bell-crank linkage, serpent blowgun muzzles, copper manifold
 * - emissive_rune: quenched venom-coated dart tips and weeping violet-green toxin stains
 */

import { grid, paint, lathe, strand, relief, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c6_lab_poison_dart_wall';

export const ASSET_META = Object.freeze({
  id: entryId,
  name: '毒镖暗孔机关墙',
  nameEn: 'Poison Dart Embrasure Wall',
  lore: '浮雕砖缝间暗藏三排沾有紫绿苔渍的蜂窝圆孔，扯断贴地铜丝会触发机括齐射，举厚木盾斜挡或塞泥可破除。',
  category: 'prop',
  subCategory: 'labyrinth_trap',
  tags: Object.freeze(['labyrinth', 'trap', 'poison_dart', 'tripwire', 'wall_embrasure']),
});

const VS = 0.008;
const GRID_W = 136;
const GRID_H = 140;
const GRID_D = 104;
const CX = 68;

export const spec = Object.freeze({
  id: entryId,
  name: '毒镖暗孔机关墙',
  nameEn: 'Poison Dart Embrasure Wall',
  category: 'prop',
  subCategory: 'labyrinth_trap',
  voxelSizeMeters: VS,
  dimensionsVoxels: Object.freeze([GRID_W, GRID_H, GRID_D]),
  minY: 0,
  groundOffsetY: 0,
  semanticMaterials: Object.freeze(['ashlar', 'stone', 'brass', 'forged_metal', 'iron', 'emissive_rune']),
});

export const propMeta = Object.freeze({
  category: 'prop',
  subCategory: 'labyrinth_trap',
  functionalSlotType: 'labyrinth_dart_trap',
  isTrapTrigger: true,
  socketRole: 'snip_copper_wire',
  actionId: 'disarm_dart_tripwire',
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_tripwire_front',
      role: 'snip_copper_wire',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.72 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.2, z: 0.22 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.82 }) }),
    }),
    Object.freeze({
      id: 'sock_manifold_rear',
      role: 'bleed_pressure_valve',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: -0.68 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: -0.32, y: 0.34, z: -0.34 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: -0.78 }) }),
    }),
  ]),
});

export const furnishingMeta = propMeta;

export const kineticParts = Object.freeze([
  Object.freeze({
    id: 'tripwire_bell_crank',
    node: 'tripwire_bell_crank',
    mode: 'actuator',
    axis: Object.freeze([1, 0, 0]),
    amplitude: 0.24,
    speed: 2.4,
    pivot: Object.freeze([0, 0.12, 0.18]),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'port_dart_tripwire',
      kind: 'control',
      socket: 'sock_tripwire_front',
      node: 'tripwire_bell_crank',
      at: Object.freeze([0, 0.2, 0.22]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'port_venom_manifold',
      kind: 'control',
      socket: 'sock_manifold_rear',
      at: Object.freeze([-0.32, 0.34, -0.34]),
      rotation: Object.freeze([0, 1, 0, 0]),
    }),
  ]),
});

function createPalette() {
  return {
    basaltDark: paint('ashlar', 0x2a2f3a),
    bluestone: paint('ashlar', 0x454e5e),
    bluestoneTrim: paint('ashlar', 0x5c6678),
    ashlarSlate: paint('ashlar', 0x3b4352),
    ashlarLight: paint('ashlar', 0x768296),
    mossDeep: paint('tile', 0x2d4a35),
    mossBright: paint('tile', 0x466d48),
    ironDark: paint('metal', 0x252a33),
    brassDark: paint('metal', 0x6b5023),
    brassMain: paint('metal', 0xa88034),
    brassGilt: paint('metal', 0xd8b04c),
    bronzePatina: paint('metal', 0x3d6e64),
    copperRed: paint('metal', 0x8f492e),
    copperBright: paint('metal', 0xc87444),
    venomGreen: paint('metal', 0x52e068),
    violetGlow: paint('metal', 0x8a52e0),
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

export function build(id = entryId, ctx = {}) {
  const resolvedId = typeof id === 'string' && id ? id : entryId;
  const rawCtx = typeof id === 'object' && id !== null ? id : ctx;
  const lod = Number.isFinite(rawCtx?.lodLevel) ? rawCtx.lodLevel : (Number.isFinite(rawCtx?.lod) ? rawCtx.lod : 0);

  const g = grid(GRID_W, GRID_H, GRID_D, VS);
  const P = createPalette();

  // 1. Grounded stepped bluestone flagstone apron (y = 0..14)
  g.box(8, 0, 10, 127, 8, 93, P.basaltDark, 'ashlar');
  g.box(12, 8, 14, 123, 13, 89, P.bluestone, 'ashlar');
  g.box(16, 13, 47, 119, 14, 86, P.ashlarSlate, 'ashlar');
  // Damp floor moss tufts along mortar joints
  g.ellipsoid(21, 14, 82, 7, 2.2, 5, P.mossDeep, 'stone');
  g.ellipsoid(114, 14, 80, 8, 2.2, 5, P.mossBright, 'stone');
  g.ellipsoid(32, 14, 52, 5, 1.8, 4, P.mossDeep, 'stone');

  // 2. Recessed central pressure-rod linkage slot & brass bell-crank bar
  g.clearBox(CX - 5, 10, 45, CX + 5, 14, 78);
  g.box(CX - 3, 10, 42, CX + 3, 12, 77, P.brassMain, 'brass');
  g.box(CX - 4, 11, 73, CX + 4, 15, 78, P.brassGilt, 'brass');

  // Twin turned brass tripwire bollards at ankle height + taut braided copper wire (z = 76)
  for (const bx of [22, 113]) {
    lathe(g, bx, 76, [[13, 5.5], [16, 4.5], [24, 3.0], [28, 4.2], [32, 2.4]], P.brassMain, 'brass');
    g.ellipsoid(bx, 27, 76, 4.5, 1.5, 4.5, P.brassGilt, 'brass');
  }
  strand(g, [[23, 24, 76], [CX, 23, 76], [112, 24, 76]], P.copperBright, 1.2, 'forged_metal');

  // 3. Fluted pilastered bluestone alcove wall & stepped cornice entablature (z = 16..46, y = 13..132)
  g.box(10, 13, 16, 125, 120, 44, P.bluestone, 'ashlar');
  // Horizontal molded ashlar belt courses
  g.box(10, 14, 44, 125, 19, 46, P.basaltDark, 'ashlar');
  g.box(27, 50, 44, 108, 52, 45, P.bluestoneTrim, 'ashlar');
  g.box(27, 82, 44, 108, 84, 45, P.bluestoneTrim, 'ashlar');

  // Flanking fluted stone pilasters & carved capitals
  for (const [px0, px1] of [[10, 26], [109, 125]]) {
    g.box(px0, 13, 14, px1, 120, 48, P.bluestoneTrim, 'ashlar');
    for (const fx of [px0 + 4, px0 + 11]) {
      g.clearBox(fx, 22, 47, fx + 1, 108, 48);
    }
    g.box(px0 - 2, 110, 13, px1 + 2, 120, 50, P.ashlarLight, 'ashlar');
    g.box(px0 - 1, 13, 13, px1 + 1, 18, 50, P.basaltDark, 'ashlar');
  }
  // Stepped classical cornice & carved relief frame
  g.box(8, 120, 12, 127, 127, 52, P.bluestoneTrim, 'ashlar');
  g.box(12, 127, 14, 123, 133, 49, P.ashlarLight, 'ashlar');
  g.box(16, 133, 18, 119, 136, 45, P.brassDark, 'brass');
  for (let i = 0; i < 2; i += 1) {
    strand(g, [
      [30 + i, 22 + i, 44 + i],
      [30 + 75 - i, 22 + i, 44 + i],
      [30 + 75 - i, 22 + 92 - i, 44 + i],
      [30 + i, 22 + 92 - i, 44 + i],
      [30 + i, 22 + i, 44 + i],
    ], P.brassDark, 0, 'brass');
  }

  // 4. Rear copper pneumatic pressure manifold, iron valve wheel & venom flask (z = 10..16)
  for (const my of [34, 66, 98]) {
    g.box(34, my - 2, 12, 101, my + 2, 16, P.copperRed, 'forged_metal');
  }
  g.box(CX - 3, 18, 11, CX + 3, 102, 16, P.copperBright, 'forged_metal');
  g.box(CX - 5, 58, 10, CX + 5, 68, 14, P.ironDark, 'iron');
  g.box(CX - 3, 60, 9, CX + 3, 66, 11, P.brassGilt, 'brass');
  lathe(g, 28, 15, [[14, 6.2], [20, 8.2], [36, 8.2], [42, 4.5], [47, 5.5]], P.bronzePatina, 'brass');
  lathe(g, 107, 15, [[14, 5.4], [20, 7.0], [34, 7.0], [40, 4.0], [44, 5.0]], P.bronzePatina, 'brass');

  // 5. Three rows x 3 columns (9) honeycomb bronze blowgun embrasures with poisoned dart tips
  const rowsY = [34, 66, 98];
  const colsX = [42, CX, 94];
  for (const ry of rowsY) {
    for (const rx of colsX) {
      g.clearBox(rx - 7, ry - 7, 38, rx + 7, ry + 7, 45);
      g.ellipsoid(rx, ry, 44, 9.2, 9.2, 4.4, P.bronzePatina, 'brass');
      g.ellipsoid(rx, ry + 5, 46, 7.2, 3.0, 3.8, P.brassMain, 'brass');
      g.clearBox(rx - 3, ry - 3, 40, rx + 3, ry + 3, 49);
      stampTube(g, [rx, ry, 34], [rx, ry, 52], 2.3, 2.0, P.copperBright, 'forged_metal');
      stampTube(g, [rx, ry, 52], [rx, ry, 59], 1.7, 0.8, P.venomGreen, 'emissive_rune');
      strand(
        g,
        [[rx - 2, ry - 5, 46], [rx - 3, ry - 11, 45]],
        (rx + ry) % 4 === 0 ? P.violetGlow : P.venomGreen,
        1.0,
        'emissive_rune',
      );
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
  const crankG = grid(6, 4, 6, VS);
  crankG.box(1, 1, 1, 4, 2, 4, P.brassGilt, 'brass');
  attachKineticNode(handle, 'tripwire_bell_crank', crankG, [0, 0.12, 0.18], lod >= 1 ? 2 : 1, 'brass');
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
