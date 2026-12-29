/**
 * @file src/content/packs/buildings_rural/farmlands_pastures_and_fences/p6b_c10_frm_grain_sunning_stone_yard.js
 * Pack: pack_c10_farmlands_pastures_and_fences
 * Standalone hard-surface micro-voxel rural prop:
 * `c10_frm_grain_sunning_stone_yard` (晒谷石坝场 / Stone Grain-Sunning Bamboo Yard).
 *
 * Semantic Materials (ref: docs/architecture_research/semantic_material_table.json):
 *  - ashlar: dressed bluestone flagstone sunning terrace and beveled curb border
 *  - thatch: combed golden unhusked paddy grain waves, heaped grain in winnowing tray and bamboo basketry
 *  - fabric: plump woven burlap grain sacks and braided hemp tie-cords
 *  - timber: wooden tooth grain-spreading rake, low tray trestle frame and grain scoop
 *  - forged_metal: iron rake ferrule collar and trestle corner nails
 */

import { grid, paint, lathe, strand, relief, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c10_frm_grain_sunning_stone_yard';

const VS = 0.018; // 1.8cm micro-voxel -> ~2.16m W x 1.01m H x 1.66m D
const GRID_W = 124;
const GRID_H = 58;
const GRID_D = 96;

export const spec = Object.freeze({
  id: entryId,
  name: '晒谷石坝场',
  nameEn: 'Stone Grain-Sunning Bamboo Yard',
  lore: '青石板铺就的向阳平整晒坝上摊开金黄稻谷，木齿竹耙斜靠竹匾旁，翻晒出阵阵干燥温暖谷香。',
  category: 'prop',
  subCategory: 'rural_harvest_yard',
  familyId: 'fam_c10_harvest_yard',
  variantId: 'var_grain_sunning_yard',
  voxelSizeMeters: VS,
  groundOffsetY: 0,
  semanticMaterials: Object.freeze([
    'ashlar',
    'thatch',
    'fabric',
    'timber',
    'forged_metal',
  ]),
  tags: Object.freeze(['c10', 'rural', 'farmland', 'grain_sunning', 'harvest_yard']),
});

export const propMeta = Object.freeze({
  category: 'prop',
  subcategory: 'rural_harvest_yard',
  functionalSlotType: 'rural_harvest_station',
  socketRole: 'rake_sunning_grain',
  actionId: 'rake_sunning_grain',
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_grain_yard_rake',
      role: 'rake_sunning_grain',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0.15, y: 0, z: 0.96 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0.15, y: 0.56, z: 0.42 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0.15, y: 0, z: 1.08 }) }),
    }),
  ]),
});

export const furnishingMeta = propMeta;

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'rake_sunning_grain',
      kind: 'control',
      socket: 'sock_grain_yard_rake',
      at: Object.freeze([0.15, 0.56, 0.42]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'grain_winnowing_clue',
      kind: 'clue',
      socket: 'sock_grain_yard_rake',
      at: Object.freeze([0.52, 0.48, -0.28]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
  ]),
});

export const kineticParts = Object.freeze([]);

function drawGrainSack(g, cx, y0, cz, rx, ry, rz, shade, ropeShade, openTop = false, grainShade = null) {
  for (let y = y0; y <= y0 + ry * 2; y++) {
    const ny = (y - (y0 + ry)) / (ry + 0.4);
    const taper = ny > 0.35 ? 1.0 - (ny - 0.35) * 0.45 : 1.0;
    for (let x = cx - rx; x <= cx + rx; x++) {
      const nx = (x - cx) / ((rx + 0.3) * taper);
      for (let z = cz - rz; z <= cz + rz; z++) {
        const nz = (z - cz) / ((rz + 0.3) * taper);
        const d = nx * nx + ny * ny * 0.95 + nz * nz;
        if (d <= 1.0) {
          if (openTop && y >= y0 + ry * 2 - 4 && (nx * nx + nz * nz) <= 0.58) {
            if (grainShade) g.set(x, y, z, grainShade(x, y, z), 'thatch');
          } else {
            g.set(x, y, z, shade(x, y, z), 'fabric');
          }
        }
      }
    }
  }
  // Tied neck or rolled rim
  const neckY = y0 + ry * 2 - 2;
  if (!openTop) {
    for (let dx = -4; dx <= 4; dx++) {
      for (let dz = -4; dz <= 4; dz++) {
        const d = Math.hypot(dx, dz);
        if (d >= 2.2 && d <= 3.6) {
          g.set(cx + dx, neckY, cz + dz, ropeShade(cx + dx, neckY, cz + dz), 'fabric');
        }
        if (d <= 2.6) {
          g.set(cx + dx, neckY + 1, cz + dz, shade(cx + dx, neckY + 1, cz + dz), 'fabric');
          g.set(cx + dx, neckY + 2, cz + dz, shade(cx + dx, neckY + 2, cz + dz), 'fabric');
        }
      }
    }
  }
}

export function build(id = entryId, ctx = {}) {
  const targetId = typeof id === 'string' && id.trim() ? id : entryId;
  const effectiveCtx = (typeof id === 'object' && id !== null) ? id : (ctx || {});
  const g = grid(GRID_W, GRID_H, GRID_D, VS);

  const slateDark = paint('ashlar', 0x484f58);
  const slateMid = paint('ashlar', 0x626b75);
  const slateLight = paint('ashlar', 0x7b8591);
  const grainBright = paint('thatch', 0xf0c146);
  const grainGold = paint('thatch', 0xdfa62a);
  const grainAmber = paint('thatch', 0xc88c1e);
  const bambooLight = paint('thatch', 0xd1a45c);
  const bambooDark = paint('thatch', 0xa87c3a);
  const sackLight = paint('silk', 0xb39162);
  const sackDark = paint('silk', 0x947348);
  const oakDark = paint('timber', 0x5c3a21);
  const oakLight = paint('timber', 0x7d5331);
  const ironDark = paint('metal', 0x3a424c);
  const ropeShade = paint('thatch', 0x876c48);

  // =========================================================================
  // 1. DRESSED BLUESTONE FLAGSTONE SUNNING TERRACE (y = 0..8)
  // =========================================================================
  g.box(4, 0, 4, 119, 5, 91, slateDark, 'ashlar');
  g.box(6, 5, 6, 117, 7, 89, slateMid, 'ashlar');
  // Individual flagstone slabs with crisp 1-voxel recessed mortar seams
  for (let sx = 7; sx <= 110; sx += 15) {
    for (let sz = 7; sz <= 82; sz += 14) {
      const sh = ((sx + sz) % 2 === 0) ? slateLight : slateMid;
      g.box(sx, 7, sz, Math.min(116, sx + 13), 8, Math.min(88, sz + 12), sh, 'ashlar');
    }
  }
  // Low beveled stone curb edging along rear & left borders
  g.box(5, 7, 5, 118, 10, 8, slateDark, 'ashlar');
  g.box(5, 7, 5, 8, 10, 90, slateDark, 'ashlar');

  // =========================================================================
  // 2. COMBED GOLDEN PADDY GRAIN WAVES SPREAD ACROSS YARD (y = 8..13)
  // =========================================================================
  for (let x = 14; x <= 78; x++) {
    for (let z = 36; z <= 84; z++) {
      const edgeDist = Math.min(x - 14, 78 - x, z - 36, 84 - z);
      const ridge = Math.sin(z * 0.65) * 1.4 + Math.cos(x * 0.14) * 0.6;
      const h = Math.max(0, Math.round(Math.min(3.5, edgeDist * 0.65) + ridge));
      for (let dy = 0; dy < h; dy++) {
        const sh = dy >= 3 ? grainBright : (dy >= 2 ? grainGold : grainAmber);
        g.set(x, 9 + dy, z, sh(x, 9 + dy, z), 'thatch');
      }
    }
  }

  // =========================================================================
  // 3. STACKED BURLAP GRAIN SACKS AT REAR-LEFT CORNER (x = 14..52, z = 12..34)
  // =========================================================================
  drawGrainSack(g, 22, 8, 22, 9, 11, 8, sackLight, ropeShade, false, null);
  drawGrainSack(g, 39, 8, 20, 9, 10, 8, sackDark, ropeShade, false, null);
  drawGrainSack(g, 32, 8, 34, 8, 9, 7, sackLight, ropeShade, true, grainBright);
  // Reclining upper grain sack resting across rear two sacks
  for (let x = 20; x <= 44; x++) {
    const nx = (x - 32) / 12.5;
    for (let y = 26; y <= 36; y++) {
      const ny = (y - 31) / 5.5;
      for (let z = 15; z <= 27; z++) {
        const nz = (z - 21) / 6.5;
        if (nx * nx + ny * ny + nz * nz <= 1.0) {
          g.set(x, y, z, sackLight(x, y, z), 'fabric');
        }
      }
    }
  }

  // =========================================================================
  // 4. ROUND WOVEN BAMBOO WINNOWING TRAY ON TIMBER TRESTLE (x = 88, z = 34)
  // =========================================================================
  // Crossed timber trestle legs supporting the winnowing tray
  for (const [lx, lz] of [[75, 22], [101, 22], [75, 46], [101, 46]]) {
    g.box(lx - 1, 8, lz - 1, lx + 1, 21, lz + 1, oakDark, 'timber');
  }
  g.box(74, 19, 21, 102, 21, 23, oakLight, 'timber');
  g.box(74, 19, 45, 102, 21, 47, oakLight, 'timber');
  g.box(74, 19, 22, 76, 21, 46, oakLight, 'timber');
  g.box(100, 19, 22, 102, 21, 46, oakLight, 'timber');

  // Broad shallow circular woven bamboo winnowing tray (lathe uses absolute y)
  lathe(g, 88, 34, [
    [21, 16],
    [22, 21],
    [24, 23],
    [26, 24],
    [28, 24.5],
  ], bambooLight, 'thatch');
  // Hollow out tray center and fill with mounded golden paddy grain
  for (let dx = -22; dx <= 22; dx++) {
    for (let dz = -22; dz <= 22; dz++) {
      const d = Math.hypot(dx, dz);
      if (d <= 21.5) {
        g.clear(88 + dx, 26, 34 + dz);
        g.clear(88 + dx, 27, 34 + dz);
        g.clear(88 + dx, 28, 34 + dz);
        const moundH = Math.round(5.5 * Math.max(0, 1 - (d / 20) ** 2));
        for (let dy = 0; dy <= moundH; dy++) {
          const sh = dy >= 4 ? grainBright : (dy >= 2 ? grainGold : grainAmber);
          g.set(88 + dx, 24 + dy, 34 + dz, sh(88 + dx, 24 + dy, 34 + dz), 'thatch');
        }
      } else if (d <= 24.8) {
        g.set(88 + dx, 28, 34 + dz, bambooDark(88 + dx, 28, 34 + dz), 'thatch');
      }
    }
  }

  // =========================================================================
  // 5. LONG-HANDLED WOODEN TOOTH RAKE & BAMBOO GRAIN SCOOP
  // =========================================================================
  // Wooden tooth rake head resting on the sunning stone terrace at front-right (x = 84..106, z = 68..74)
  g.box(84, 10, 68, 106, 13, 71, oakDark, 'timber');
  // 8 wooden rake teeth touching the bluestone yard
  for (let tx = 85; tx <= 105; tx += 3) {
    g.box(tx, 8, 69, tx, 11, 70, oakLight, 'timber');
  }
  // Iron ferrule collar at rake socket
  g.box(94, 11, 67, 96, 14, 71, ironDark, 'forged_metal');
  // Long bamboo/oak rake handle leaning diagonally back onto the bamboo tray rim
  strand(g, [[95, 13, 69], [82, 31, 55], [66, 51, 38]], oakLight, 1, 'timber');

  // Small woven bamboo grain scoop resting at front-left stone corner
  g.box(86, 9, 77, 102, 11, 86, bambooLight, 'thatch');
  g.box(86, 11, 77, 88, 14, 86, bambooDark, 'thatch');
  g.box(86, 11, 77, 102, 14, 79, bambooDark, 'thatch');
  g.box(86, 11, 84, 102, 14, 86, bambooDark, 'thatch');
  g.box(89, 11, 79, 98, 13, 84, grainGold, 'thatch');
  for (let i = 0; i < 2; i++) {
    strand(g, [[14 + i, 8 + i, 89 + i], [14 + 24 - i, 8 + i, 89 + i], [14 + 24 - i, 8 + 1 - i, 89 + i],
      [14 + i, 8 + 1 - i, 89 + i], [14 + i, 8 + i, 89 + i]], slateDark, 0, 'ashlar');
  }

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
