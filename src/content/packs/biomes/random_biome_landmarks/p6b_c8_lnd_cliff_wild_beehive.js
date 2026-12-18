/**
 * @file src/content/packs/biomes/random_biome_landmarks/p6b_c8_lnd_cliff_wild_beehive.js
 * Pack: pack_c8_random_biome_landmarks
 * Standalone hard-surface micro-voxel prop:
 * `c8_lnd_cliff_wild_beehive` (峭壁野生巨蜂巢岩壁 / Cliff Wild Beehive).
 *
 * Semantic Materials (ref: docs/architecture_research/semantic_material_table.json):
 *  - ashlar / stone: stratified limestone crag wall, overhanging rock eave, and catch-basin plinth
 *  - thatch: alpine cliff moss cushions, wildflower tufts, and coiled hemp climbing rope
 *  - tile: layered golden-amber beeswax honeycomb curtains with stepped wax ribs
 *  - timber: honey-hunter oak climbing wedges and timber gatherer bucket
 *  - emissive_glow: warm amber honey drips and nectar-filled catch-basin sheen
 */

import { grid, paint, lathe, strand, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c8_lnd_cliff_wild_beehive';

const VS = 0.016; // 1.6cm micro-voxel -> ~1.40m x 1.55m x 1.25m crag beehive
const GRID_W = 92;
const GRID_H = 102;
const GRID_D = 84;

export const spec = Object.freeze({
  id: entryId,
  name: '峭壁野生巨蜂巢岩壁',
  nameEn: 'Cliff Wild Beehive',
  category: 'prop',
  subCategory: 'biome_landmark_prop',
  voxelSizeMeters: VS,
  groundOffsetY: 0,
  semanticMaterials: Object.freeze([
    'ashlar',
    'stone',
    'thatch',
    'tile',
    'timber',
    'emissive_glow',
  ]),
  tags: Object.freeze(['biome', 'cliff', 'beehive', 'honeycomb', 'foraging']),
});

export const propMeta = Object.freeze({
  category: 'prop',
  subcategory: 'biome_landmark_prop',
  functionalSlotType: 'wild_beehive_forage_node',
  socketRole: 'harvest_honey',
  actionId: 'harvest_wild_honeycomb',
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_beehive_front',
      role: 'harvest_honey',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.92 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.56, z: 0.42 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.04 }) }),
    }),
  ]),
});

export const furnishingMeta = propMeta;

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({"id":"harvest_wild_honeycomb","kind":"control","socket":"sock_beehive_front","at":[0,0.72,0.28],"rotation":[0,0,0,1]}),
    Object.freeze({"id":"honey_basin_collect","kind":"clue","socket":"sock_beehive_front","at":[0,0.18,0.24],"rotation":[0,0,0,1]}),
  ]),
});

export const kineticParts = Object.freeze([]);

export function build(id = entryId, ctx = {}) {
  const targetId = typeof id === 'string' && id.trim() ? id : entryId;
  const effectiveCtx = (typeof id === 'object' && id !== null) ? id : (ctx || {});

  const g = grid(GRID_W, GRID_H, GRID_D, VS);

  // 1-voxel fine paint() surface shaders
  const limestoneDark = paint('ashlar', 0x5f665c);
  const limestoneMid = paint('ashlar', 0x868d80);
  const limestoneLight = paint('ashlar', 0xb2b7a7);
  const cliffMoss = paint('thatch', 0x45783b);
  const alpineYellow = paint('thatch', 0xe6c453);
  const alpineRose = paint('thatch', 0xd97990);
  const waxGold = paint('tile', 0xe0a634);
  const waxPale = paint('tile', 0xf2ca68);
  const honeyAmber = paint('tile', 0xc96e18);
  const oakTimber = paint('timber', 0x69472b);
  const hempRope = paint('thatch', 0xc7ad79);
  const ironHoop = paint('metal', 0x454b52);

  // =========================================================================
  // 1. STEPPED LIMESTONE BEDROCK PLINTH & MOSSY SPURS (y = 0..10)
  // =========================================================================
  const cx = 46;
  const cz = 40;
  for (let z = 10; z <= 72; z += 1) {
    for (let x = 10; x <= 82; x += 1) {
      const dx = (x - cx) / 34;
      const dz = (z - cz) / 29;
      const d2 = dx * dx + dz * dz;
      const wave = 0.08 * Math.sin(x * 0.22) * Math.cos(z * 0.19);
      if (d2 + wave <= 1.0) {
        g.box(x, 0, z, x, 4, z, limestoneDark, 'stone');
      }
      if (d2 + wave <= 0.78) {
        g.box(x, 5, z, x, 7, z, limestoneMid, 'ashlar');
      }
      if (d2 + wave <= 0.58) {
        g.box(x, 8, z, x, 9, z, (x + z) % 3 === 0 ? limestoneLight : cliffMoss, 'thatch');
      }
    }
  }

  // =========================================================================
  // 2. STRATIFIED LIMESTONE CLIFF WALL & OVERHANGING EAVE (y = 8..92)
  // =========================================================================
  for (let y = 8; y <= 90; y += 1) {
    const stratum = Math.floor(y / 9);
    let jutZ = 31;
    if (y >= 44 && y <= 76) {
      jutZ = 31 + Math.round(28 * ((y - 42) / 34));
    } else if (y > 76) {
      jutZ = 56 - Math.round((y - 76) * 0.65);
    }
    const halfW = y > 78 ? 24 : 29 - Math.floor(Math.abs(y - 48) * 0.06);
    for (let x = cx - halfW; x <= cx + halfW; x += 1) {
      const edgeDist = Math.abs(x - cx);
      const archTrim = edgeDist >= halfW - 6 ? Math.round((edgeDist - (halfW - 6)) * 1.1) : 0;
      const seamOffset = Math.round(Math.sin(x * 0.17 + stratum * 1.3) * 1.4);
      const zFront = Math.min(62, jutZ - archTrim + seamOffset);
      const zBack = 14 + Math.max(0, Math.floor((edgeDist - 18) * 0.5));
      if (zFront <= zBack) continue;
      const col =
        y >= 86
          ? cliffMoss
          : stratum % 3 === 0
            ? limestoneLight
            : stratum % 3 === 1
              ? limestoneMid
              : limestoneDark;
      const mat = y >= 86 ? 'thatch' : 'ashlar';
      g.box(x, y, zBack, x, y, zFront, col, mat);
    }
  }

  // Mossy crown cushions & alpine cliff wildflowers atop crag overhang
  for (const [fx, fz, col] of [
    [32, 34, alpineYellow],
    [46, 38, alpineRose],
    [60, 32, alpineYellow],
    [39, 44, alpineYellow],
    [54, 42, alpineRose],
  ]) {
    g.box(fx - 3, 91, fz - 3, fx + 3, 93, fz + 3, cliffMoss, 'thatch');
    g.box(fx - 1, 94, fz - 1, fx + 1, 95, fz + 1, col, 'thatch');
  }

  // =========================================================================
  // 3. FIVE TIERED HANGING WILD HONEYCOMB CURTAINS & HONEY CATCH-BASIN
  // =========================================================================
  const combSpecs = [
    { cx: 46, cz: 47, topY: 72, dropH: 34, halfW: 11, thick: 2 },
    { cx: 46, cz: 40, topY: 68, dropH: 28, halfW: 9, thick: 2 },
    { cx: 49, cz: 53, topY: 74, dropH: 24, halfW: 8, thick: 2 },
    { cx: 33, cz: 45, topY: 67, dropH: 20, halfW: 6, thick: 2 },
    { cx: 59, cz: 45, topY: 67, dropH: 20, halfW: 6, thick: 2 },
  ];
  for (const c of combSpecs) {
    for (let dy = 0; dy <= c.dropH; dy += 1) {
      const v = dy / c.dropH;
      const lobe = Math.sqrt(Math.max(0.08, 1 - v * v));
      const curHalfW = Math.max(2, Math.round(c.halfW * lobe));
      const y = c.topY - dy;
      const isGlowTip = v > 0.84;
      const col = isGlowTip
        ? 0xf7a828
        : v < 0.24
          ? waxPale
          : dy % 5 < 2
            ? honeyAmber
            : waxGold;
      const mat = isGlowTip ? 'emissive_glow' : 'tile';
      g.box(c.cx - curHalfW, y, c.cz - c.thick, c.cx + curHalfW, y, c.cz + c.thick, col, mat);
    }
  }

  // Amber honey trickle down the rock seam into a stone catch-basin at the cliff foot
  g.box(45, 10, 31, 47, 58, 33, 0xf59e24, 'emissive_glow');
  g.box(41, 8, 36, 51, 12, 46, limestoneLight, 'stone');
  g.box(43, 11, 38, 49, 13, 44, 0xf29f27, 'emissive_glow');

  // =========================================================================
  // 4. HONEY-HUNTER OAK CLIMBING WEDGES, COILED ROPE & TIMBER BUCKET
  // =========================================================================
  g.box(30, 22, 29, 33, 25, 40, oakTimber, 'timber');
  g.box(34, 36, 29, 37, 39, 40, oakTimber, 'timber');
  strand(g, [[31, 10, 38], [31, 23, 39], [35, 37, 39]], hempRope, 1, 'thatch');

  // Coiled hemp rope ring at left foot
  lathe(g, 30, 52, [[9, 6], [11, 6], [13, 5]], hempRope, 'thatch');
  g.clearBox(27, 10, 49, 33, 14, 55);

  // Small oak honey-gatherer bucket with iron hoops at right foot
  lathe(g, 62, 52, [[9, 5], [14, 5.5], [19, 6]], oakTimber, 'timber');
  g.clearBox(59, 15, 49, 65, 20, 55);
  g.box(59, 15, 49, 65, 16, 55, 0xf59e24, 'emissive_glow');
  lathe(g, 62, 52, [[12, 6.1], [13, 6.1]], ironHoop, 'forged_metal');
  lathe(g, 62, 52, [[17, 6.5], [18, 6.5]], ironHoop, 'forged_metal');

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
