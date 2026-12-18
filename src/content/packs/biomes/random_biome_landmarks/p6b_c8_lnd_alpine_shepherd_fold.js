/**
 * @file src/content/packs/biomes/random_biome_landmarks/p6b_c8_lnd_alpine_shepherd_fold.js
 * Pack: pack_c8_random_biome_landmarks
 * Standalone hard-surface micro-voxel prop:
 * `c8_lnd_alpine_shepherd_fold` (高山牧羊人石砌羊圈 / Alpine Shepherd Fold).
 *
 * Semantic Materials (ref: docs/architecture_research/semantic_material_table.json):
 *  - ashlar / stone: dry-laid flat mountain-slate windbreak walls, frost-dusted coping stones, and hearth slabs
 *  - thatch: alpine meadow turf terrace and golden dry-straw sleeping pallet
 *  - timber: hurdle gate posts, horizontal rails, and leaned shepherd crook
 *  - fabric: rolled crimson-rust wool blanket bolster
 *  - forged_metal: blackened cast-iron kettle and hearth grate
 *  - emissive_glow: warm smoldering hearth embers
 */

import { grid, paint, lathe, strand, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c8_lnd_alpine_shepherd_fold';

const VS = 0.022; // 2.2cm micro-voxel -> ~2.11m x 1.54m x 1.98m alpine shepherd fold
const GRID_W = 104;
const GRID_H = 82;
const GRID_D = 96;

export const spec = Object.freeze({
  id: entryId,
  name: '高山牧羊人石砌羊圈',
  nameEn: 'Alpine Shepherd Fold',
  category: 'prop',
  subCategory: 'biome_landmark_prop',
  voxelSizeMeters: VS,
  groundOffsetY: 0,
  semanticMaterials: Object.freeze([
    'ashlar',
    'stone',
    'thatch',
    'timber',
    'fabric',
    'forged_metal',
    'emissive_glow',
  ]),
  tags: Object.freeze(['biome', 'alpine', 'shepherd', 'stone_fold', 'hearth']),
});

export const propMeta = Object.freeze({
  category: 'prop',
  subcategory: 'biome_landmark_prop',
  functionalSlotType: 'alpine_shepherd_shelter',
  socketRole: 'rest_by_hearth',
  actionId: 'warm_at_shepherd_fold',
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_fold_entry',
      role: 'rest_by_hearth',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.24 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0.22, y: 0.42, z: 0.28 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.38 }) }),
    }),
  ]),
});

export const furnishingMeta = propMeta;

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({"id":"warm_at_shepherd_fold","kind":"control","socket":"sock_fold_entry","at":[0.28,0.36,-0.22],"rotation":[0,0,0,1]}),
    Object.freeze({"id":"hearth_ember_glow","kind":"light","socket":"sock_fold_entry","at":[0.28,0.38,-0.24],"rotation":[0,0,0,1]}),
  ]),
});

export const kineticParts = Object.freeze([]);

export function build(id = entryId, ctx = {}) {
  const targetId = typeof id === 'string' && id.trim() ? id : entryId;
  const effectiveCtx = (typeof id === 'object' && id !== null) ? id : (ctx || {});

  const g = grid(GRID_W, GRID_H, GRID_D, VS);

  // 1-voxel fine paint() surface shaders
  const bedrock = paint('ashlar', 0x454f5c);
  const pastureSoil = paint('plaster', 0x615648);
  const alpineTurf = paint('thatch', 0x4e7544);
  const drySlateA = paint('ashlar', 0x6f7c8c);
  const drySlateB = paint('ashlar', 0x55606e);
  const frostCoping = paint('ashlar', 0x9aaaba);
  const strawGold = paint('thatch', 0xd6b05c);
  const strawDeep = paint('thatch', 0xa88339);
  const woolBlanket = paint('silk', 0x8f4334);
  const woolCream = paint('silk', 0xd9cfc0);
  const shepherdTimber = paint('timber', 0x664933);
  const sootIron = paint('metal', 0x34383f);

  const cx = 52;
  const cz = 48;

  // =========================================================================
  // 1. ALPINE SLATE & MEADOW TURF TERRACE WITH FLAGSTONE COURTYARD (y = 0..10)
  // =========================================================================
  for (let z = 10; z <= 86; z += 1) {
    for (let x = 8; x <= 96; x += 1) {
      const dx = (x - cx) / 43;
      const dz = (z - cz) / 37;
      const d2 = dx * dx + dz * dz;
      const wave = 0.06 * Math.sin(x * 0.18) * Math.cos(z * 0.18);
      if (d2 + wave <= 1.0) {
        g.box(x, 0, z, x, 4, z, bedrock, 'stone');
      }
      if (d2 + wave <= 0.84) {
        g.box(x, 5, z, x, 7, z, pastureSoil, 'stone');
      }
      if (d2 + wave <= 0.72) {
        const inCourt = Math.abs(x - cx) <= 23 && Math.abs(z - (cz - 2)) <= 18;
        if (inCourt) {
          const isSlab = (Math.floor(x / 6) + Math.floor(z / 6)) % 2 === 0;
          g.box(x, 8, z, x, 9, z, isSlab ? drySlateB : pastureSoil, 'stone');
        } else {
          g.box(x, 8, z, x, 9, z, alpineTurf, 'thatch');
        }
      }
    }
  }

  // =========================================================================
  // 2. C-SHAPED DRY-LAID MOUNTAIN-SLATE WINDBREAK WALL (y = 10..42)
  // =========================================================================
  const wallSegments = [
    [30, 22, 74, 27, 42], // North back wall
    [23, 27, 30, 36, 39], // NW chamfer wing
    [74, 27, 81, 36, 39], // NE chamfer wing
    [21, 36, 26, 58, 35], // West flank wall
    [78, 36, 83, 56, 35], // East flank wall
    [26, 58, 38, 63, 28], // SW lee return spur
  ];
  for (let si = 0; si < wallSegments.length; si += 1) {
    const [x0, z0, x1, z1, topY] = wallSegments[si];
    for (let y = 10; y <= topY; y += 1) {
      const course = Math.floor((y - 10) / 4);
      const isCoping = y >= topY - 1;
      const col = isCoping ? frostCoping : (course + si) % 2 === 0 ? drySlateA : drySlateB;
      g.box(x0, y, z0, x1, y, z1, col, 'ashlar');
    }
  }

  // =========================================================================
  // 3. TIMBER HURDLE GATE, STRAW SLEEPING PALLET & ROLLED WOOL BOLSTER
  // =========================================================================
  g.box(61, 10, 60, 63, 30, 62, shepherdTimber, 'timber');
  g.box(76, 10, 60, 78, 30, 62, shepherdTimber, 'timber');
  for (const ry of [16, 22, 27]) {
    g.box(61, ry, 60, 78, ry + 1, 62, shepherdTimber, 'timber');
  }

  // Golden dry-straw sleeping pallet tucked into NW corner + wool bolster
  g.box(29, 10, 29, 49, 13, 46, strawGold, 'thatch');
  g.box(31, 14, 31, 47, 14, 44, strawDeep, 'thatch');
  g.box(31, 14, 30, 46, 18, 35, woolBlanket, 'fabric');
  // Bound fleece bundle beside the west wall
  g.ellipsoid(32, 14, 52, 5, 4, 4, woolCream, 'fabric');

  // =========================================================================
  // 4. SLAB-STONE CORNER HEARTH, GLOWING EMBERS, KETTLE & SHEPHERD CROOK
  // =========================================================================
  const hx = 64;
  const hz = 36;
  g.box(hx - 6, 10, hz - 5, hx + 6, 11, hz + 5, drySlateB, 'stone');
  g.box(hx - 6, 12, hz - 5, hx + 6, 22, hz - 4, drySlateA, 'ashlar');
  g.box(hx - 6, 12, hz - 5, hx - 5, 21, hz + 4, drySlateA, 'ashlar');
  g.box(hx + 5, 12, hz - 5, hx + 6, 21, hz + 4, drySlateA, 'ashlar');
  g.box(hx - 4, 12, hz - 3, hx + 4, 13, hz + 3, sootIron, 'forged_metal');
  g.box(hx - 3, 13, hz - 2, hx + 3, 15, hz + 2, 0xf27124, 'emissive_glow');
  g.box(hx - 5, 20, hz - 1, hx + 5, 21, hz + 1, frostCoping, 'ashlar');

  // Blackened cast-iron shepherd kettle & bail handle
  lathe(g, hx, hz, [[22, 3.6], [25, 4.4], [28, 3.4], [30, 2.2]], sootIron, 'forged_metal');
  strand(g, [[hx - 3, 28, hz], [hx - 2, 33, hz], [hx + 2, 33, hz], [hx + 3, 28, hz]], sootIron, 0.8, 'forged_metal');

  // Curved wooden shepherd crook leaning against the inner north stone wall
  g.box(49, 10, 28, 50, 62, 29, shepherdTimber, 'timber');
  strand(g, [[49, 62, 28], [52, 66, 28], [56, 65, 28], [56, 60, 28]], shepherdTimber, 1.0, 'timber');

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
