/**
 * @file src/content/packs/culinary_tableware/tavern_feasts_brewing_crafts/p4d_autumn_apple_golden_cider.js
 * Session 5 Phase 4 (Wave P4F24 / Seat neon02) standalone Culinary V3.2 module:
 * `c7_tav_autumn_apple_golden_cider` (pack_c7_tavern_feasts_brewing_crafts).
 *
 * Sculpted Autumn Apple Golden Cider (`秋日金苹果酒` / `Autumn Apple Golden Cider`):
 * - Rounded warm-oak coaster tray encircled by a burnished brass rim band and
 *   inlaid brass coaster rings, grounded strictly flush at y = 0 (`matte_voxel`
 *   + `metallic_forged`).
 * - Tall faceted clear glass pitcher with pouring spout and curved glass handle,
 *   paired with a matching faceted glass cider mug, both filled with sparkling
 *   golden-amber apple cider (`translucent_crystal`), floating red-skinned apple
 *   slices, and rolled cinnamon quills.
 * - Completed with two crisp dappled red-gold autumn apples (`glazed_ceramic`
 *   glossy skin) with woody stems and green leaves resting on the tray corner.
 */

import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { grid, paint, finish, MASTER } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ASSET_ID = 'c7_tav_autumn_apple_golden_cider';
export const entryId = ASSET_ID;
export const PACK_ID = 'pack_c7_tavern_feasts_brewing_crafts';
export const VOXEL_SIZE = 0.006;

const VS = VOXEL_SIZE;
const GRID_W = 58;
const GRID_H = 38;
const GRID_D = 44;

export const spec = Object.freeze({
  id: ASSET_ID,
  name: '秋日金苹果酒',
  nameEn: 'Autumn Apple Golden Cider',
  category: 'small_prop',
  subCategory: 'culinary_beverage',
  voxelSizeMeters: VOXEL_SIZE,
  thermal: Object.freeze({ state: 'chilled', foodSurfaceY: 0.156 }),
  serving: Object.freeze({ portions: 4, style: 'faceted_cider_pitcher_tray' }),
});

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['cider', 'apple', 'pitcher', 'mug', 'tavern', 'beverage', 'small_prop']),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.31, 0.21, 0.22]),
      }),
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.31, 0.21, 0.22]),
      }),
    ]),
  }),
});

export const furnishingMeta = Object.freeze({
  interactionSockets: Object.freeze([]),
});

export const kineticParts = Object.freeze([]);

function hash3(x, y, z) {
  let h = ((x * 374761393) ^ (y * 668265263) ^ (z * 1442695041)) >>> 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function setSafe(g, x, y, z, col, mat) {
  if (x < 0 || x >= GRID_W || y < 0 || y >= GRID_H || z < 0 || z >= GRID_D) return;
  if (col != null && col !== 0) {
    g.set(x, y, z, col, mat);
  }
}

/**
 * Computes octagonal faceted radius multiplier for clear cut-glass vessels.
 */
function octagonFactor(dx, dz) {
  const ang = Math.atan2(dz, dx);
  const sector = ((ang % (Math.PI / 4)) + (Math.PI / 4)) % (Math.PI / 4) - Math.PI / 8;
  return 0.96 + Math.cos(sector) * 0.05;
}

/**
 * Stamps the rounded oak-and-brass coaster tray grounded strictly flush at gy = 0.
 */
function buildOakBrassCoasterTray(g, pal, isLod1) {
  const cx = 29;
  const cz = 22;
  const rx = 23.8;
  const rz = 16.8;

  for (let y = 0; y <= 3; y += 1) {
    const shrink = y === 0 ? 0.96 : 1.0;
    for (let z = 4; z <= 40; z += 1) {
      for (let x = 4; x <= 54; x += 1) {
        const d = Math.hypot((x - cx) / (rx * shrink), (z - cz) / (rz * shrink));
        if (d > 1.0) continue;

        const isRim = d >= 0.91;
        if (y === 3) {
          if (isRim) {
            setSafe(g, x, 3, z, pal.brassBright(x, 3, z), 'metallic_forged');
          }
          continue;
        }
        if (y === 2 && isRim) {
          setSafe(g, x, 2, z, pal.brassDark(x, 2, z), 'metallic_forged');
          continue;
        }

        // Subtle inlaid brass coaster rings beneath pitcher (21,20) and mug (41,15)
        const rPitcher = Math.hypot(x - 21, z - 20);
        const rMug = Math.hypot(x - 41, z - 15);
        const isCoasterInlay = !isLod1 && y === 2 && (Math.abs(rPitcher - 8.4) < 0.55 || Math.abs(rMug - 5.8) < 0.5);
        if (isCoasterInlay) {
          setSafe(g, x, 2, z, pal.brassDark(x, 2, z), 'metallic_forged');
        } else {
          const isGrain = hash3(x >> 2, y, z) > 0.65;
          const col = y === 0
            ? pal.oakDark(x, y, z)
            : (isGrain ? pal.oakWarm(x, y, z) : pal.oakBase(x, y, z));
          setSafe(g, x, y, z, col, 'matte_voxel');
        }
      }
    }
  }
}

/**
 * Outer radius profile of the tall faceted clear glass cider pitcher (gy = 3..33).
 */
function pitcherRadiusAt(y) {
  if (y <= 5) return 6.8 + (y - 3) * 0.45;
  if (y <= 18) return 7.7 + Math.sin(((y - 5) / 13) * Math.PI) * 1.1;
  if (y <= 28) return 7.7 - ((y - 18) / 10) * 1.4;
  return 6.3 + ((y - 28) / 5) * 0.9;
}

/**
 * Sculpts the tall faceted clear glass pitcher filled with sparkling golden-amber
 * apple cider (`translucent_crystal`), floating red-skinned apple slices, and a
 * rolled cinnamon quill.
 */
function buildCiderPitcher(g, pal, isLod1) {
  const px = 21;
  const pz = 20;
  const ciderTopY = 26;

  // 1. Thick clear glass pitcher base (gy = 3..4)
  for (let y = 3; y <= 4; y += 1) {
    const rBase = pitcherRadiusAt(y);
    const span = Math.ceil(rBase) + 1;
    for (let dz = -span; dz <= span; dz += 1) {
      for (let dx = -span; dx <= span; dx += 1) {
        if (Math.hypot(dx, dz) > rBase * octagonFactor(dx, dz)) continue;
        setSafe(g, px + dx, y, pz + dz, pal.glassThick(px + dx, y, pz + dz), 'translucent_crystal');
      }
    }
  }

  // 2. Faceted glass pitcher walls, pouring spout (+X) & sparkling golden cider (gy = 5..34)
  for (let y = 5; y <= 34; y += 1) {
    const rBase = pitcherRadiusAt(Math.min(33, y));
    const span = Math.ceil(rBase) + 3;
    for (let dz = -span; dz <= span; dz += 1) {
      for (let dx = -span; dx <= span; dx += 1) {
        const ang = Math.atan2(dz, dx);
        // Sculpted pouring lip spout at +X (ang near 0) for y = 29..34
        const inSpout = y >= 29 && Math.abs(ang) < 0.36;
        if (y === 34 && !inSpout) continue;
        const spoutBoost = inSpout ? ((y - 28) / 6) * 2.2 * Math.cos(ang * 2.5) : 0;
        const rOut = rBase * octagonFactor(dx, dz) + spoutBoost;
        const rIn = Math.max(1.5, rOut - 1.15);
        const r = Math.hypot(dx, dz);
        if (r > rOut) continue;

        const x = px + dx;
        const z = pz + dz;
        if (r >= rIn) {
          const isFacetRib = !isLod1 && (Math.abs(Math.sin(ang * 4)) < 0.14 || y >= 33);
          const col = isFacetRib ? pal.glassGleam(x, y, z) : pal.glassClear(x, y, z);
          setSafe(g, x, y, z, col, 'translucent_crystal');
        } else if (y <= ciderTopY) {
          const h = hash3(x, y, z);
          if (y === ciderTopY && r > rIn - 1.4) {
            setSafe(g, x, y, z, pal.ciderFoam(x, y, z), 'translucent_crystal');
          } else if (h > 0.86) {
            setSafe(g, x, y, z, pal.ciderSparkle(x, y, z), 'translucent_crystal');
          } else {
            const col = y >= 20 ? pal.ciderGold(x, y, z) : pal.ciderAmber(x, y, z);
            setSafe(g, x, y, z, col, 'translucent_crystal');
          }
        }
      }
    }
  }

  // 3. Sturdy curved clear glass pitcher handle on -X (gy = 11..28)
  for (let y = 11; y <= 28; y += 1) {
    const t = (y - 11) / 17;
    const archOut = Math.sin(t * Math.PI) * 3.8;
    const rWall = pitcherRadiusAt(y);
    const hx = Math.round(px - rWall - archOut);
    const startX = (y <= 12 || y >= 27) ? Math.round(px - rWall + 0.5) : hx + 1;
    for (let x = hx; x <= startX; x += 1) {
      setSafe(g, x, y, pz, pal.glassGleam(x, y, pz), 'translucent_crystal');
      setSafe(g, x, y, pz - 1, pal.glassThick(x, y, pz - 1), 'translucent_crystal');
      setSafe(g, x, y, pz + 1, pal.glassThick(x, y, pz + 1), 'translucent_crystal');
    }
  }

  // 4. Thin floating red-skinned apple slices inside the pitcher (gy = 25..26)
  const slices = [
    { cx: px - 2, cz: pz - 2, r: 2.6 },
    { cx: px + 2, cz: pz + 2, r: 2.5 },
  ];
  for (const sl of slices) {
    for (let dz = -3; dz <= 3; dz += 1) {
      for (let dx = -3; dx <= 3; dx += 1) {
        const d = Math.hypot(dx, dz);
        if (d > sl.r || dx + dz < -1) continue;
        const x = sl.cx + dx;
        const z = sl.cz + dz;
        const isSkin = d >= sl.r - 0.85;
        setSafe(g, x, 26, z, isSkin ? pal.appleRed(x, 26, z) : pal.appleFlesh(x, 26, z), 'matte_voxel');
      }
    }
  }

  // 5. Tall rolled cinnamon quill leaning out of the pitcher rim (gy = 21..33)
  for (let i = 0; i <= 12; i += 1) {
    const cx = Math.round(px - 1 - i * 0.25);
    const cz = Math.round(pz + 1 + i * 0.22);
    const cy = 21 + i;
    setSafe(g, cx, cy, cz, pal.cinnamonBark(cx, cy, cz), 'matte_voxel');
    setSafe(g, cx + 1, cy, cz, pal.cinnamonDark(cx + 1, cy, cz), 'matte_voxel');
  }
}

/**
 * Sculpts the matching faceted clear glass cider mug filled with golden cider,
 * topped with a rim-perched apple slice and short cinnamon stick.
 */
function buildCiderMug(g, pal, isLod1) {
  const mx = 41;
  const mz = 15;
  const ciderTopY = 17;

  // 1. Thick clear glass mug base (gy = 3..4)
  for (let y = 3; y <= 4; y += 1) {
    for (let dz = -5; dz <= 5; dz += 1) {
      for (let dx = -5; dx <= 5; dx += 1) {
        if (Math.hypot(dx, dz) > 5.0 * octagonFactor(dx, dz)) continue;
        setSafe(g, mx + dx, y, mz + dz, pal.glassThick(mx + dx, y, mz + dz), 'translucent_crystal');
      }
    }
  }

  // 2. Faceted mug walls & sparkling golden cider fill (gy = 5..20)
  for (let y = 5; y <= 20; y += 1) {
    const rBase = 5.0 + ((y - 5) / 15) * 0.5;
    for (let dz = -6; dz <= 6; dz += 1) {
      for (let dx = -6; dx <= 6; dx += 1) {
        const rOut = rBase * octagonFactor(dx, dz);
        const rIn = rOut - 1.1;
        const r = Math.hypot(dx, dz);
        if (r > rOut) continue;

        const x = mx + dx;
        const z = mz + dz;
        if (r >= rIn) {
          const ang = Math.atan2(dz, dx);
          const isRib = !isLod1 && (Math.abs(Math.sin(ang * 4)) < 0.16 || y === 20);
          setSafe(g, x, y, z, isRib ? pal.glassGleam(x, y, z) : pal.glassClear(x, y, z), 'translucent_crystal');
        } else if (y <= ciderTopY) {
          const h = hash3(x, y, z);
          const col = y === ciderTopY && r > rIn - 1.1
            ? pal.ciderFoam(x, y, z)
            : (h > 0.85 ? pal.ciderSparkle(x, y, z) : (y >= 13 ? pal.ciderGold(x, y, z) : pal.ciderAmber(x, y, z)));
          setSafe(g, x, y, z, col, 'translucent_crystal');
        }
      }
    }
  }

  // 3. Curved clear glass mug handle on +X (gy = 7..17)
  for (let y = 7; y <= 17; y += 1) {
    const t = (y - 7) / 10;
    const out = Math.sin(t * Math.PI) * 2.8;
    const hx = Math.round(mx + 5.2 + out);
    const startX = (y <= 8 || y >= 16) ? mx + 5 : hx - 1;
    for (let x = startX; x <= hx; x += 1) {
      setSafe(g, x, y, mz, pal.glassGleam(x, y, mz), 'translucent_crystal');
      setSafe(g, x, y, mz + 1, pal.glassThick(x, y, mz + 1), 'translucent_crystal');
    }
  }

  // 4. Floating red-skinned apple crescent & short cinnamon quill in the mug
  for (let dz = -2; dz <= 2; dz += 1) {
    for (let dx = -2; dx <= 2; dx += 1) {
      const d = Math.hypot(dx, dz);
      if (d > 2.3 || dx < 0) continue;
      const x = mx - 1 + dx;
      const z = mz + 1 + dz;
      setSafe(g, x, 18, z, d >= 1.6 ? pal.appleRed(x, 18, z) : pal.appleFlesh(x, 18, z), 'matte_voxel');
    }
  }
  for (let i = 0; i <= 6; i += 1) {
    const cx = Math.round(mx + 1 + i * 0.25);
    const cz = Math.round(mz - 1 - i * 0.2);
    setSafe(g, cx, 15 + i, cz, pal.cinnamonBark(cx, 15 + i, cz), 'matte_voxel');
  }
}

/**
 * Sculpts two crisp dappled red-gold autumn apples with woody stems & green
 * leaves resting on the front-right corner of the oak tray.
 */
function buildAutumnApples(g, pal) {
  const apples = [
    { cx: 37, cz: 30, rx: 3.7, ry: 3.5, rz: 3.7, leafDir: [-1, 1] },
    { cx: 45, cz: 26, rx: 3.4, ry: 3.2, rz: 3.4, leafDir: [1, -1] },
  ];

  for (const ap of apples) {
    for (let dy = 0; dy <= 7; dy += 1) {
      const ny = (dy - 3.4) / ap.ry;
      for (let dz = -4; dz <= 4; dz += 1) {
        for (let dx = -4; dx <= 4; dx += 1) {
          const rHoriz = Math.hypot(dx / ap.rx, dz / ap.rz);
          // Classic apple top stem dimple & slightly narrower bottom
          const bottomTaper = dy <= 1 ? 1.12 : 1.0;
          const d = Math.hypot(rHoriz * bottomTaper, ny);
          if (d > 1.0) continue;
          if (dy >= 6 && rHoriz < 0.35) continue;

          const x = ap.cx + dx;
          const y = 3 + dy;
          const z = ap.cz + dz;
          // Sun-blushed autumn red-gold dapple gradient
          const goldPatch = (dx + dy * 0.6) > 1.8 || hash3(x, y, z) > 0.78;
          const col = goldPatch
            ? pal.appleGold(x, y, z)
            : (hash3(x, y, z) < 0.3 ? pal.appleDeepRed(x, y, z) : pal.appleRed(x, y, z));
          const isGlossySkin = d > 0.72 && dy >= 2;
          setSafe(g, x, y, z, col, isGlossySkin ? 'glazed_ceramic' : 'matte_voxel');
        }
      }
    }

    // Woody apple stem (gy = 9..11)
    setSafe(g, ap.cx, 9, ap.cz, pal.stemWood(ap.cx, 9, ap.cz), 'matte_voxel');
    setSafe(g, ap.cx, 10, ap.cz, pal.stemWood(ap.cx, 10, ap.cz), 'matte_voxel');
    setSafe(g, ap.cx + ap.leafDir[0], 11, ap.cz, pal.stemWood(ap.cx + ap.leafDir[0], 11, ap.cz), 'matte_voxel');

    // Crisp green autumn leaf sprouting from stem
    const lx = ap.cx + ap.leafDir[0];
    const lz = ap.cz + ap.leafDir[1];
    setSafe(g, lx, 10, lz, pal.leafGreen(lx, 10, lz), 'matte_voxel');
    setSafe(g, lx + ap.leafDir[0], 10, lz, pal.leafTip(lx + ap.leafDir[0], 10, lz), 'matte_voxel');
    setSafe(g, lx + ap.leafDir[0], 10, lz + ap.leafDir[1], pal.leafGreen(lx + ap.leafDir[0], 10, lz + ap.leafDir[1]), 'matte_voxel');
  }
}

export function build(id = ASSET_ID, ctx = {}) {
  if (id && typeof id === 'object') {
    ctx = id;
    id = ASSET_ID;
  }
  const lodLevel = Number(ctx?.lodLevel ?? ctx?.lod ?? 0) >= 1 ? 1 : 0;
  const isLod1 = lodLevel >= 1;
  const g = grid(GRID_W, GRID_H, GRID_D, VS);

  const pal = {
    oakBase: paint('timber', 0x8c5e35),
    oakWarm: paint('timber', 0xa87444),
    oakDark: paint('timber', 0x5c3b1e),

    brassBright: paint('metal', 0xdca944),
    brassDark: paint('metal', 0x9c7224),

    glassClear: paint('glaze', 0xdaf0f8),
    glassGleam: paint('glaze', 0xf4fcff),
    glassThick: paint('glaze', 0xb8dce8),

    ciderGold: paint('glaze', 0xe8a825),
    ciderAmber: paint('glaze', 0xc77d14),
    ciderSparkle: paint('glaze', 0xfff0a8),
    ciderFoam: paint('glaze', 0xfaf2d4),

    appleRed: paint('glaze', 0xc92822),
    appleDeepRed: paint('glaze', 0x8f1714),
    appleGold: paint('glaze', 0xebb038),
    appleFlesh: paint('plaster', 0xf5ebd0),

    cinnamonBark: paint('timber', 0x7a401f),
    cinnamonDark: paint('timber', 0x522710),
    stemWood: paint('timber', 0x4d2f1a),
    leafGreen: paint('silk', 0x428f3d),
    leafTip: paint('silk', 0x6cb854),
  };

  // 1. Rounded oak-and-brass coaster tray grounded strictly flush at gy = 0
  buildOakBrassCoasterTray(g, pal, isLod1);

  // 2. Tall faceted clear glass pitcher with golden apple cider, slices & cinnamon quill
  buildCiderPitcher(g, pal, isLod1);

  // 3. Matching faceted clear glass cider mug
  buildCiderMug(g, pal, isLod1);

  // 4. Two crisp red-gold autumn apples resting on the tray corner
  buildAutumnApples(g, pal);

  const handle = finish(id, g, { ...ctx, lodLevel }, {
    spec,
    atomicSpec,
    groundOffsetY: 0,
    kineticParts: [],
  });
  handle.spec = spec;
  handle.atomicSpec = atomicSpec;
  handle.furnishingMeta = furnishingMeta;
  handle.groundOffsetY = 0;
  handle.lodLevel = lodLevel;
  handle.kineticParts = [];
  return handle;
}

export function buildVisual(ctx = {}) {
  return build(ASSET_ID, ctx);
}

export function createInstance(ctx = {}) {
  return buildVisual(ctx);
}

const DEFAULT_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.144, y: 0, z: -0.102 }),
  max: Object.freeze({ x: 0.144, y: 0.210, z: 0.102 }),
});

const COLLIDERS = Object.freeze([
  Object.freeze({
    id: `col_${ASSET_ID}`,
    kind: 'aabb',
    layerMask: 2,
    isTrigger: false,
    ownerId: ASSET_ID,
    floorId: 0,
    revision: 1,
    tag: 'prop_tableware',
    bounds: DEFAULT_BOUNDS,
  }),
]);

export const ASSET_ENTRY = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  id: ASSET_ID,
  itemId: ASSET_ID,
  entryId: ASSET_ID,
  packId: PACK_ID,
  name: '秋日金苹果酒',
  nameEn: 'Autumn Apple Golden Cider',
  lore: '圆润橡木镶铜边托盘上并立着刻面清透玻璃酒壶与同款酒杯，盛满起泡澄亮的金琥珀苹果酒，浮着红皮薄苹果片与卷曲肉桂棒，盘角摆着两枚红金相间的秋日脆苹果。',
  category: 'small_prop',
  domain: 'culinary_tableware',
  craftTier: MASTER,
  tags: Object.freeze(['culinary', 'tableware', 'cider', 'apple', 'pitcher', 'tavern_brewing']),
  units: CANONICAL_UNITS.length,
  upAxis: CANONICAL_COORDINATES.up,
  forwardAxis: CANONICAL_COORDINATES.characterForward,
  pivotOrigin: CANONICAL_COORDINATES.assetPivotOrigin,
  pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
  bounds: DEFAULT_BOUNDS,
  colliders: COLLIDERS,
  budget: Object.freeze({
    category: 'small_prop',
    geometryMode: 'greedy_micro_voxel',
    maxPrimitives: 64,
    declaredPrimitives: 4,
    maxVertices: 40000,
    declaredVertices: 24000,
    maxDrawCalls: 4,
    declaredDrawCalls: 4,
    sharedMaterialKeys: Object.freeze(['matte_voxel', 'metallic_forged', 'translucent_crystal', 'glazed_ceramic']),
    instanced: true,
    voxelSizeMeters: VOXEL_SIZE,
    usesSmoothPrimitives: false,
    geometryPrimitives: Object.freeze(['greedy_voxel_quads']),
  }),
  spec,
  atomicSpec,
  furnishingMeta,
  kineticParts,
  build,
  buildVisual,
  createInstance,
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);
export default ASSET_ENTRY;
