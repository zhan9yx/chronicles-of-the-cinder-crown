/**
 * @file src/content/packs/labyrinth_structures/deepwell_traps_puzzles_and_camps/p6b_c11_trp_quicksand_vortex_hopper.js
 * Pack: pack_c11_deepwell_traps_puzzles_and_camps
 * Standalone hard-surface micro-voxel trap prop:
 * `c11_trp_quicksand_vortex_hopper` (流沙漩涡漏格 / Quicksand Vortex Hopper Basin).
 *
 * Semantic Materials (ref: docs/architecture_research/semantic_material_table.json):
 *  - ashlar: grounded dark basalt base and stepped inward-tapering desert-sandstone hopper walls
 *  - plaster: sculpted swirling golden-ochre and pale-yellow quicksand vortex ridges and spilled sand drift
 *  - brass: bronze corner reinforcement straps, central trapdoor flap, exposed sand-release spur gear
 *  - forged_metal: riveted corner stanchions, chute grate bars, gear axle shaft
 *  - timber: oak-and-bronze throttle lever for jamming the sand-release gear
 *  - emissive_glow: four corner desert-amber hazard beacons and central chute depth-marker glow
 */

import { grid, paint, lathe, strand, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c11_trp_quicksand_vortex_hopper';

const VS = 0.012; // 1.2cm micro-voxel -> ~1.18m W x 0.49m H x 1.18m D
const GRID_W = 104;
const GRID_H = 44;
const GRID_D = 104;
const CX = 52;
const CZ = 52;

export const spec = Object.freeze({
  id: entryId,
  name: '流沙漩涡漏格',
  nameEn: 'Quicksand Vortex Hopper Basin',
  lore: '阶梯内收石砌方斗铺满细黄流沙，底口暗翻板由泄沙齿轮控速，一旦翻板开启便卷起向心下陷沙涡。',
  category: 'prop',
  subCategory: 'deepwell_physical_trap',
  voxelSizeMeters: VS,
  groundOffsetY: 0,
  semanticMaterials: Object.freeze([
    'ashlar',
    'sand',
    'brass',
    'forged_metal',
    'timber',
    'emissive_glow',
  ]),
  tags: Object.freeze(['deepwell_trap', 'quicksand_hopper', 'sinking_basin', 'sand_gear']),
});

export const propMeta = Object.freeze({
  category: 'prop',
  subcategory: 'deepwell_physical_trap',
  functionalSlotType: 'deepwell_quicksand_hopper_trap',
  socketRole: 'jam_sand_release_gear',
  actionId: 'disarm_quicksand_vortex_hopper',
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_sand_release_gear',
      role: 'jam_sand_release_gear',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.72 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.24, z: 0.56 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.80 }) }),
    }),
  ]),
});

export const furnishingMeta = propMeta;

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'disarm_quicksand_vortex_hopper',
      kind: 'control',
      socket: 'sock_sand_release_gear',
      at: Object.freeze([0, 0.24, 0.56]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'quicksand_vortex_clue',
      kind: 'clue',
      socket: 'sock_sand_release_gear',
      at: Object.freeze([0, 0.22, 0]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
  ]),
});

export const kineticParts = Object.freeze([]);

export function build(id = entryId, ctx = {}) {
  const targetId = typeof id === 'string' && id.trim() ? id : entryId;
  const effectiveCtx = (typeof id === 'object' && id !== null) ? id : (ctx || {});
  const g = grid(GRID_W, GRID_H, GRID_D, VS);

  // 1-voxel fine paint() surface shaders
  const basaltDeep = paint('ashlar', 0x2c2825);
  const sandstoneDark = paint('ashlar', 0x7c6244);
  const sandstoneMid = paint('ashlar', 0xa6875e);
  const sandstonePale = paint('ashlar', 0xc7aa7d);
  const sandDeep = paint('plaster', 0xb88c42);
  const sandMid = paint('plaster', 0xd9b05b);
  const sandBright = paint('plaster', 0xf0d284);
  const ironDark = paint('metal', 0x282b30);
  const ironMid = paint('metal', 0x424752);
  const bronzeDark = paint('metal', 0x7d5a29);
  const brassBright = paint('metal', 0xd8a84e);
  const oakWood = paint('timber', 0x6b4528);

  // =========================================================================
  // 1. GROUNDED STEPPED SANDSTONE HOPPER BASIN (y = 0..31)
  // =========================================================================
  // Solid basalt ground pad flush at y = 0
  g.box(4, 0, 4, 99, 5, 99, basaltDeep, 'ashlar');
  // Main outer sandstone hopper body
  g.box(6, 6, 6, 97, 29, 97, sandstoneMid, 'ashlar');
  g.box(5, 6, 5, 98, 9, 98, sandstoneDark, 'ashlar');
  // Upper beveled sandstone coping rim
  g.box(5, 28, 5, 98, 30, 98, sandstonePale, 'ashlar');

  // Carve 4 inward-tapering stepped stone hopper tiers (阶梯内收石砌方斗)
  g.clearBox(14, 24, 14, 89, 32, 89);
  g.clearBox(20, 19, 20, 83, 24, 83);
  g.clearBox(26, 14, 26, 77, 19, 77);
  g.clearBox(33, 9, 33, 70, 14, 70);
  // Deep central dark sand-drain throat
  g.clearBox(44, 6, 44, 59, 10, 59);
  g.box(44, 5, 44, 59, 6, 59, ironDark, 'forged_metal');

  // Decorative steppe geometric relief bands along all 4 exterior hopper faces
  for (const rz of [6, 97]) {
    for (let i = 0; i < 2; i += 1) {
      strand(g, [[18 + i, 16 + i, rz + i], [86 - i, 16 + i, rz + i], [86 - i, 17 - i, rz + i], [18 + i, 17 - i, rz + i], [18 + i, 16 + i, rz + i]], sandstoneDark, 0, 'ashlar');
    }
  }

  // =========================================================================
  // 2. FOUR CORNER RIVETED BRONZE STANCHIONS & AMBER BEACONS (y = 0..41)
  // =========================================================================
  for (const [cx, cz] of [[8, 8], [95, 8], [8, 95], [95, 95]]) {
    g.box(cx - 4, 0, cz - 4, cx + 4, 33, cz + 4, ironDark, 'forged_metal');
    g.box(cx - 5, 8, cz - 5, cx + 5, 11, cz + 5, bronzeDark, 'brass');
    g.box(cx - 5, 27, cz - 5, cx + 5, 31, cz + 5, bronzeDark, 'brass');
    // Corner amber hazard beacon lamp (>= 3x4x3 emissive_glow)
    g.box(cx - 3, 32, cz - 3, cx + 3, 34, cz + 3, brassBright, 'brass');
    g.box(cx - 2, 34, cz - 2, cx + 2, 37, cz + 2, 0xf59e0b, 'emissive_glow');
    g.box(cx - 1, 35, cz - 1, cx + 1, 36, cz + 1, 0xfef08a, 'emissive_glow');
    g.box(cx - 3, 38, cz - 3, cx + 3, 39, cz + 3, ironMid, 'forged_metal');
    g.box(cx - 1, 40, cz - 1, cx + 1, 41, cz + 1, brassBright, 'brass');
  }

  // =========================================================================
  // 3. SCULPTED SWIRLING FINE-YELLOW QUICKSAND VORTEX & CENTRAL TRAPDOOR FLAP
  // =========================================================================
  for (let z = 14; z <= 89; z += 1) {
    for (let x = 14; x <= 89; x += 1) {
      const dx = x - CX;
      const dz = z - CZ;
      const r = Math.hypot(dx, dz);
      if (r < 7.5) continue; // Keep central throat & bronze trapdoor visible
      const theta = Math.atan2(dz, dx);
      // Logarithmic spiral vortex ripple height field
      const spiral = Math.sin(theta * 4 + r * 0.28);
      const baseH = 9 + Math.min(18, Math.pow(Math.max(0, r - 7.5) / 34, 0.85) * 18.5);
      const topY = Math.min(28, Math.max(9, Math.round(baseH + spiral * 1.45)));
      const sandFn = spiral > 0.35 ? sandBright : (spiral < -0.35 ? sandDeep : sandMid);
      for (let y = 9; y <= topY; y += 1) {
        if (g.get(x, y, z) === 0) {
          g.set(x, y, z, sandFn(x, y, z), 'sand');
        }
      }
    }
  }

  // Central recessed bronze trapdoor flap (底口暗翻板) slightly ajar over chute
  g.box(44, 7, 44, 59, 9, 46, bronzeDark, 'brass');
  g.box(44, 7, 57, 59, 9, 59, bronzeDark, 'brass');
  g.box(44, 7, 44, 46, 9, 59, bronzeDark, 'brass');
  g.box(57, 7, 44, 59, 9, 59, bronzeDark, 'brass');
  // Half-open angled bronze grate leaves
  g.box(46, 8, 46, 51, 9, 57, brassBright, 'brass');
  g.box(53, 7, 46, 57, 8, 57, ironMid, 'forged_metal');
  // Subtle warm depth-marker glow inside the open throat crack
  g.box(51, 6, 50, 53, 7, 53, 0xd97706, 'emissive_glow');

  // =========================================================================
  // 4. SOUTH (+Z) SAND-RELEASE SPUR GEAR, THROTTLE LEVER & SPILLED SAND DRIFT
  // =========================================================================
  // Recessed South gear housing & chute inspection grate
  g.box(38, 6, 95, 65, 25, 100, ironDark, 'forged_metal');
  g.box(41, 8, 99, 62, 23, 101, bronzeDark, 'brass');
  // Turned bronze sand-release spur gear wheel mounted cleanly on South face
  lathe(g, CX, 100, [[11, 5], [14, 8], [16, 9], [18, 8], [21, 5]], brassBright, 'brass');
  // Iron drive shaft & oak-handled disarm throttle lever on East side of gear box
  g.box(64, 15, 96, 70, 17, 99, ironMid, 'forged_metal');
  g.box(69, 15, 96, 72, 27, 99, ironMid, 'forged_metal');
  g.box(68, 26, 95, 73, 30, 100, oakWood, 'timber');

  // Spilled golden sand drift piled flush on the ground beneath the South chute (y = 0..7)
  g.ellipsoid(CX, 2, 99, 13, 4.5, 4.5, sandMid, 'sand');
  g.ellipsoid(CX - 3, 4, 99, 8, 3.0, 3.2, sandBright, 'sand');
  // Ensure bottom of sand drift stays flush at y >= 0
  g.box(40, 0, 96, 64, 1, 102, sandDeep, 'sand');

  g.pruneFloatingVoxels?.({ policy: 'ground' });
  effectiveCtx?.inspectGrid?.(g, 'root');

  const handle = finish(targetId, g, effectiveCtx, {
    spec,
    propMeta,
    furnishingMeta,
    atomicSpec,
    kineticParts,
    groundOffsetY: 0,
  });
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
