/**
 * @file src/content/packs/labyrinth_structures/deepwell_traps_puzzles_and_camps/p6b_c11_trp_flame_jet_beast_plinth.js
 * Pack: pack_c11_deepwell_traps_puzzles_and_camps
 * Standalone hard-surface micro-voxel prop: `c11_trp_flame_jet_beast_plinth` (烈焰兽首喷座 / Flame Jet Beast Head Plinth).
 *
 * Semantic materials (per docs/architecture_research/semantic_material_table.json):
 * - ashlar / stone: stepped dark basalt plinth, sculpted roaring lion head & mane, bluestone trigger pedal
 * - brass / forged_metal / iron: aged-brass cornice, spring reeds, rear copper oil drum & fuel pipe, steel flint-spark wheel
 * - emissive_coal: glowing lion eyes and roaring flame jet tongue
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
  semanticMaterials: Object.freeze(['ashlar', 'stone', 'brass', 'forged_metal', 'iron', 'emissive_coal']),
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

  // 1. Grounded stepped basalt plinth + front spring-reed trigger step plate (y = 0..26)
  g.box(10, 0, 8, 81, 6, 90, P.basaltPaving, 'ashlar');
  g.box(14, 7, 10, 77, 21, 66, P.basaltWall, 'ashlar');
  g.box(12, 21, 8, 79, 25, 68, P.agedBrass, 'brass');
  g.box(15, 25, 11, 76, 26, 65, P.graniteRock, 'ashlar');
  // Front recessed pressure pedal & twin brass spring reeds
  g.box(22, 7, 71, 69, 11, 87, P.bluestoneTile, 'ashlar');
  g.box(24, 11, 73, 67, 12, 85, P.agedBrass, 'brass');
  for (const rx of [30, 62]) {
    strand(g, [[rx, 6, 66], [rx, 9, 71]], P.brightBrass, 1.6, 'brass');
  }

  // 2. Rear forged-copper fuel reservoir drum, brass hoops & side flint-spark wheel
  lathe(g, CX, 20, [[25, 12.2], [32, 13.0], [48, 13.0], [56, 12.2], [61, 8.0], [66, 4.2]], P.forgedCopper, 'forged_metal');
  lathe(g, CX, 20, [[33, 13.6], [35, 13.6]], P.agedBrass, 'brass');
  lathe(g, CX, 20, [[50, 13.6], [52, 13.6]], P.agedBrass, 'brass');
  strand(g, [[58, 42, 20], [70, 42, 35], [62, 39, 49]], P.forgedCopper, 1.9, 'forged_metal');

  // Side flint-spark wheel mechanism on +X flank
  g.box(64, 37, 40, 72, 41, 44, P.ironDark, 'iron');
  for (let dy = -7; dy <= 7; dy += 1) {
    for (let dz = -7; dz <= 7; dz += 1) {
      const r2 = dy * dy + dz * dz;
      if (r2 <= 49) {
        const isRim = r2 >= 30;
        const fn = isRim ? P.forgedSteel : P.agedBrass;
        g.box(68, 40 + dy, 42 + dz, 71, 40 + dy, 42 + dz, fn, isRim ? 'forged_metal' : 'brass');
      }
    }
  }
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
    g.ellipsoid(CX + s * 9, 66, 53, 2.3, 1.9, 2.3, P.emberGold, 'emissive_coal');
    g.sculptTaperedSpine(
      [
        { x: CX + s * 7, y: 55, z: 59, r: 2.2 },
        { x: CX + s * 7, y: 48, z: 61, r: 0.8 },
      ],
      { stepsPerSeg: 5, color: P.fangIvory(CX + s * 7, 52, 60) },
    );
    g.sculptTaperedSpine(
      [
        { x: CX + s * 6, y: 40, z: 58, r: 2.0 },
        { x: CX + s * 6, y: 46, z: 60, r: 0.8 },
      ],
      { stepsPerSeg: 5, color: P.fangIvory(CX + s * 6, 43, 59) },
    );
  }

  // 4. Soot-stained copper flame nozzle under jaw & roaring ember tongue
  g.box(CX - 5, 42, 44, CX + 5, 49, 58, P.forgedCopper, 'forged_metal');
  g.box(CX - 4, 43, 56, CX + 4, 48, 59, P.copperDark, 'forged_metal');
  g.sculptTaperedSpine(
    [
      { x: CX, y: 45, z: 56, r: 3.7, color: 0xffd85e },
      { x: CX, y: 47, z: 68, r: 2.9, color: 0xff7724 },
      { x: CX, y: 51, z: 79, r: 1.3, color: 0xd9381e },
    ],
    { stepsPerSeg: 8, matKey: 'emissive_coal' },
  );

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
