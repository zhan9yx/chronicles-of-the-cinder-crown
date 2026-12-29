/**
 * @file src/content/packs/labyrinth_structures/deepwell_traps_puzzles_and_camps/p6b_c11_trp_flame_jet_beast_plinth.js
 * Pack: pack_c11_deepwell_traps_puzzles_and_camps
 * Standalone hard-surface micro-voxel prop: `c11_trp_flame_jet_beast_plinth` (烈焰兽首喷座 / Flame Jet Beast Head Plinth).
 *
 * Semantic materials (per docs/architecture_research/semantic_material_table.json):
 * - ashlar / stone: stepped dark basalt plinth, sculpted roaring lion head & mane, bluestone trigger pedal
 * - brass / forged_metal / iron: aged-brass cornice, spring reeds, rear copper oil drum & fuel pipe, steel flint-spark wheel
 * - emissive_rune: glowing lion eyes and roaring flame jet tongue
 */

import { grid, paint, lathe, strand, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c11_trp_flame_jet_beast_plinth';

export const ASSET_META = Object.freeze({
  id: entryId,
  name: '烈焰兽首喷座',
  nameEn: 'Flame Jet Beast Head Plinth',
  lore: '玄武岩基座雕成怒目石狮首级，颔下火油铜腔连通打火燧石轮，踏动前阶簧片便向通道喷吐炽热火舌。',
  category: 'prop',
  subCategory: 'deepwell_trap',
  polityId: 'commonwealth_copperanvil',
  tags: Object.freeze(['deepwell_trap', 'flame_nozzle', 'flint_igniter', 'thermal_hazard']),
});

const VS = 0.008;
const GRID_W = 92;
const GRID_H = 106;
const GRID_D = 100;
const CX = 46;

export const spec = Object.freeze({
  id: entryId,
  name: '烈焰兽首喷座',
  nameEn: 'Flame Jet Beast Head Plinth',
  category: 'prop',
  subCategory: 'deepwell_trap',
  voxelSizeMeters: VS,
  dimensionsVoxels: Object.freeze([GRID_W, GRID_H, GRID_D]),
  minY: 0,
  groundOffsetY: 0,
  semanticMaterials: Object.freeze(['ashlar', 'stone', 'brass', 'forged_metal', 'iron', 'emissive_rune']),
});

export const propMeta = Object.freeze({
  category: 'prop',
  subCategory: 'deepwell_trap',
  functionalSlotType: 'deepwell_flame_trap',
  isTrapTrigger: true,
  socketRole: 'jam_flint_igniter',
  actionId: 'disarm_flame_plinth',
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_flint_wheel_side',
      role: 'jam_flint_igniter',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0.56, y: 0, z: -0.06 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0.24, y: 0.32, z: -0.06 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0.64, y: 0, z: -0.06 }) }),
    }),
    Object.freeze({
      id: 'sock_fuel_valve_rear',
      role: 'drain_oil_reservoir',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: -0.62 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.34, z: -0.26 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: -0.7 }) }),
    }),
  ]),
});

export const furnishingMeta = propMeta;

export const kineticParts = Object.freeze([
  Object.freeze({
    id: 'flint_spark_wheel',
    node: 'flint_spark_wheel',
    mode: 'rotate',
    axis: Object.freeze([1, 0, 0]),
    speed: 3.2,
    pivot: Object.freeze([0.2, 0.32, -0.07]),
  }),
  Object.freeze({
    id: 'spring_reed_pedal',
    node: 'spring_reed_pedal',
    mode: 'actuator',
    axis: Object.freeze([0, 1, 0]),
    amplitude: 0.04,
    speed: 2.0,
    pivot: Object.freeze([0, 0.08, 0.24]),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'port_flint_igniter',
      kind: 'control',
      socket: 'sock_flint_wheel_side',
      node: 'flint_spark_wheel',
      at: Object.freeze([0.24, 0.32, -0.06]),
      rotation: Object.freeze([0, 0.7071, 0, 0.7071]),
    }),
    Object.freeze({
      id: 'port_oil_reservoir',
      kind: 'control',
      socket: 'sock_fuel_valve_rear',
      at: Object.freeze([0, 0.34, -0.26]),
      rotation: Object.freeze([0, 1, 0, 0]),
    }),
  ]),
});

function createPalette() {
  return {
    basaltPaving: paint('ashlar', 0x262a33),
    basaltWall: paint('ashlar', 0x383e4a),
    graniteRock: paint('ashlar', 0x575f6e),
    bluestoneTile: paint('ashlar', 0x4c586b),
    fangIvory: paint('plaster', 0xdad3c5),
    agedBrass: paint('metal', 0x8f6e30),
    brightBrass: paint('metal', 0xd6ae4a),
    forgedCopper: paint('metal', 0xa65432),
    copperDark: paint('metal', 0x6e351e),
    forgedSteel: paint('metal', 0x7b8699),
    ironDark: paint('metal', 0x242830),
    emberGold: paint('metal', 0xffd85e),
    emberOrange: paint('metal', 0xff7724),
    emberCrimson: paint('metal', 0xd9381e),
  };
}


function buildKineticChildNode(name, subGrid, pivot, lod, resolvedId, rawCtx) {
  const subHandle = finish(`${resolvedId}__${name}`, subGrid, { ...rawCtx, lodLevel: lod, lodStep: lod >= 1 ? 2 : 1 }, {
    autoCenter: false,
    groundOffsetY: 0,
  });
  const buffers = subHandle?.object3D?.buffers ?? [];
  let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity, minZ = Infinity, maxZ = -Infinity;
  for (const buf of buffers) {
    const pos = buf.positions;
    if (!pos) continue;
    for (let i = 0; i < pos.length; i += 3) {
      if (pos[i] < minX) minX = pos[i];
      if (pos[i] > maxX) maxX = pos[i];
      if (pos[i + 1] < minY) minY = pos[i + 1];
      if (pos[i + 1] > maxY) maxY = pos[i + 1];
      if (pos[i + 2] < minZ) minZ = pos[i + 2];
      if (pos[i + 2] > maxZ) maxZ = pos[i + 2];
    }
  }
  const ox = Number.isFinite(minX) ? (minX + maxX) * 0.5 : 0;
  const oy = Number.isFinite(minY) ? (minY + maxY) * 0.5 : 0;
  const oz = Number.isFinite(minZ) ? (minZ + maxZ) * 0.5 : 0;
  for (const buf of buffers) {
    const pos = buf.positions;
    if (!pos) continue;
    for (let i = 0; i < pos.length; i += 3) {
      pos[i] = Number((pos[i] - ox).toFixed(4));
      pos[i + 1] = Number((pos[i + 1] - oy).toFixed(4));
      pos[i + 2] = Number((pos[i + 2] - oz).toFixed(4));
    }
  }
  return {
    name,
    isBone: true,
    position: { x: pivot[0], y: pivot[1], z: pivot[2] },
    pivot: [pivot[0], pivot[1], pivot[2]],
    rotation: [0, 0, 0],
    scale: [1, 1, 1],
    buffers,
    children: [],
  };
}

export function build(id = entryId, ctx = {}) {
  const resolvedId = typeof id === 'string' && id ? id : entryId;
  const rawCtx = typeof id === 'object' && id !== null ? id : ctx;
  const lod = Number.isFinite(rawCtx?.lodLevel) ? rawCtx.lodLevel : (Number.isFinite(rawCtx?.lod) ? rawCtx.lod : 0);

  const g = grid(GRID_W, GRID_H, GRID_D, VS);
  const P = createPalette();

  // 1. Grounded stepped basalt plinth (y = 0..26)
  g.box(10, 0, 8, 81, 6, 90, P.basaltPaving, 'ashlar');
  g.box(14, 7, 10, 77, 21, 66, P.basaltWall, 'ashlar');
  g.box(12, 21, 8, 79, 25, 68, P.agedBrass, 'brass');
  g.box(15, 25, 11, 76, 26, 65, P.graniteRock, 'ashlar');

  // 2. Rear forged-copper fuel reservoir drum, brass hoops & flint housing bracket
  lathe(g, CX, 20, [[25, 12.2], [32, 13.0], [48, 13.0], [56, 12.2], [61, 8.0], [66, 4.2]], P.forgedCopper, 'forged_metal');
  lathe(g, CX, 20, [[33, 13.6], [35, 13.6]], P.agedBrass, 'brass');
  lathe(g, CX, 20, [[50, 13.6], [52, 13.6]], P.agedBrass, 'brass');
  strand(g, [[58, 42, 20], [70, 42, 35], [62, 39, 49]], P.forgedCopper, 1.9, 'forged_metal');

  // Static flint-wheel mounting bracket on +X flank
  g.box(64, 37, 40, 72, 41, 44, P.ironDark, 'iron');
  g.box(67, 46, 38, 72, 49, 41, P.brightBrass, 'brass');

  // 3. Sculpted roaring basalt lion head & radial layered stone mane
  g.ellipsoid(CX, 57, 39, 22, 28, 19, P.basaltWall, 'stone');
  for (let k = 0; k < 11; k += 1) {
    const ang = -Math.PI * 0.14 + (k / 10) * Math.PI * 1.28;
    const mx = Math.round(CX + Math.cos(ang) * 21);
    const my = Math.round(57 + Math.sin(ang) * 24);
    if (my > 27) {
      g.ellipsoid(mx, my, 35, 6.2, 5.2, 9.2, k % 2 === 0 ? P.basaltWall : P.graniteRock, 'stone');
    }
  }
  // Upper snout, lower jaw & carved roaring maw cavity
  g.ellipsoid(CX, 59, 56, 14.5, 10.5, 13.5, P.basaltWall, 'stone');
  g.ellipsoid(CX, 38, 53, 13.5, 6.2, 12.5, P.basaltWall, 'stone');
  g.clearBox(CX - 9, 41, 49, CX + 9, 54, 73);

  // Brow ridges, glowing ember eyes & upper/lower stone-ivory fangs
  for (const s of [-1, 1]) {
    g.ellipsoid(CX + s * 9, 69, 52, 5.2, 3.6, 5.2, P.graniteRock, 'stone');
    g.ellipsoid(CX + s * 9, 66, 53, 2.3, 1.9, 2.3, P.emberGold, 'emissive_rune');
    g.sculptTaperedSpine(
      [
        { x: CX + s * 7, y: 55, z: 59, r: 2.2 },
        { x: CX + s * 7, y: 48, z: 61, r: 0.8 },
      ],
      { stepsPerSeg: 5, color: P.fangIvory(CX + s * 7, 52, 60), matKey: 'stone' },
    );
    g.sculptTaperedSpine(
      [
        { x: CX + s * 6, y: 40, z: 58, r: 2.0 },
        { x: CX + s * 6, y: 46, z: 60, r: 0.8 },
      ],
      { stepsPerSeg: 5, color: P.fangIvory(CX + s * 6, 43, 59), matKey: 'stone' },
    );
  }

  // 4. Soot-stained copper flame nozzle under jaw (no baked static flame tongue)
  g.box(CX - 5, 42, 44, CX + 5, 49, 58, P.forgedCopper, 'forged_metal');
  g.box(CX - 4, 43, 56, CX + 4, 48, 59, P.copperDark, 'forged_metal');

  // Build real voxel sub-grids for kinetic parts
  const wheelGrid = grid(8, 18, 18, VS);
  for (let dy = -7; dy <= 7; dy += 1) {
    for (let dz = -7; dz <= 7; dz += 1) {
      const r2 = dy * dy + dz * dz;
      if (r2 <= 49) {
        const isRim = r2 >= 30;
        const fn = isRim ? P.forgedSteel : P.agedBrass;
        wheelGrid.box(2, 9 + dy, 9 + dz, 5, 9 + dy, 9 + dz, fn, isRim ? 'forged_metal' : 'brass');
      }
    }
  }

  const pedalGrid = grid(52, 10, 24, VS);
  pedalGrid.box(2, 2, 5, 49, 6, 21, P.bluestoneTile, 'ashlar');
  pedalGrid.box(4, 6, 7, 47, 7, 19, P.agedBrass, 'brass');
  for (const rx of [10, 42]) {
    strand(pedalGrid, [[rx, 1, 0], [rx, 4, 5]], P.brightBrass, 1.6, 'brass');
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

  const root = handle?.object3D;
  if (root) {
    if (!Array.isArray(root.children)) root.children = [];
    root.children.push(
      buildKineticChildNode('flint_spark_wheel', wheelGrid, kineticParts[0].pivot, lod, resolvedId, rawCtx),
      buildKineticChildNode('spring_reed_pedal', pedalGrid, kineticParts[1].pivot, lod, resolvedId, rawCtx),
    );
  }

  handle.entryId = resolvedId;
  handle.spec = spec;
  handle.propMeta = propMeta;
  handle.furnishingMeta = furnishingMeta;
  handle.atomicSpec = atomicSpec;
  handle.kineticParts = kineticParts;
  handle.groundOffsetY = 0;

  return handle;
}

export const buildVisual = build;
export default build;
