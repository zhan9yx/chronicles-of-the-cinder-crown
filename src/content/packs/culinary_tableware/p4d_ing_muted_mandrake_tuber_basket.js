/**
 * @file src/content/packs/culinary_tableware/p4d_ing_muted_mandrake_tuber_basket.js
 * Session 5 Phase 4 (Wave P4F20 / Seat neon02) standalone Culinary V3.2 module:
 * `c2_dish_ing_muted_mandrake_tuber_basket` (pack_c2_culinary_tableware_feasts).
 *
 * Sculpted Muted Mandrake Tuber Basket (`静音曼德拉根块茎篮` / `Muted Mandrake Tuber Basket`):
 * - Round woven willow herb-gatherer's basket with alternating wicker bands,
 *   thick braided rim, and twin side loop handles, grounded strictly flush at
 *   y = 0 (semantic culinary/tableware materials).
 * - Lined with folded burlap cloth spilling over the rim and a lush bed of damp
 *   forest moss, packed with gnarled sandy-ochre mandrake root tubers topped by
 *   radiating emerald-green crown shoots.
 * - Each mandrake neck is bound with a linen silencing cloth tie stamped with a
 *   glossy crimson wax seal (`glazed_ceramic`), accompanied by beeswax earplugs
 *   and a small forged-iron herb paring knife (`metallic_forged`) resting across
 *   the braided basket rim.
 */

import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../contracts/validators.js';
import { grid, paint, finish, MASTER } from '../../../core/VoxelV3SurfaceCraft.js';

export const ASSET_ID = 'c2_dish_ing_muted_mandrake_tuber_basket';
export const entryId = ASSET_ID;
export const PACK_ID = 'pack_c2_culinary_tableware_feasts';
export const VOXEL_SIZE = 0.006;

const VS = VOXEL_SIZE;
const GRID_W = 52;
const GRID_H = 30;
const GRID_D = 52;
const CX = 26;
const CZ = 26;

export const spec = Object.freeze({
  id: ASSET_ID,
  name: '静音曼德拉根块茎篮',
  nameEn: 'Muted Mandrake Tuber Basket',
  category: 'small_prop',
  subCategory: 'culinary_ingredient',
  voxelSizeMeters: VOXEL_SIZE,
  thermal: Object.freeze({ state: 'ambient', foodSurfaceY: 0.096 }),
  serving: Object.freeze({ portions: 4, style: 'woven_herb_basket' }),
});

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['mandrake', 'tuber', 'herb', 'basket', 'ingredient', 'small_prop']),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.28, 0.16, 0.28]),
      }),
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.28, 0.16, 0.28]),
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
 * Outer radius profile of the flared woven willow herb-gatherer's basket (gy = 0..14).
 */
function basketRadiusAt(y) {
  if (y <= 1) return 12.0 + y * 0.7;
  if (y <= 12) return 12.7 + ((y - 1) / 11) * 3.4;
  return 16.8;
}

/**
 * Stamps the woven willow basket grounded strictly flush at gy = 0 with
 * alternating wicker weave, thick braided rim, and twin side loop handles.
 */
function buildWillowBasket(g, pal, isLod1) {
  // 1. Solid woven willow base (gy = 0..2)
  for (let y = 0; y <= 2; y += 1) {
    const rOut = basketRadiusAt(y);
    const span = Math.ceil(rOut);
    for (let dz = -span; dz <= span; dz += 1) {
      for (let dx = -span; dx <= span; dx += 1) {
        if (Math.hypot(dx, dz) > rOut) continue;
        const x = CX + dx;
        const z = CZ + dz;
        const weave = ((dx + dz) & 1) === 0;
        const col = y === 0
          ? pal.willowDark(x, y, z)
          : (weave ? pal.willowBase(x, y, z) : pal.willowLight(x, y, z));
        setSafe(g, x, y, z, col, 'matte_organic');
      }
    }
  }

  // 2. Flared wicker basket walls (gy = 3..12)
  for (let y = 3; y <= 12; y += 1) {
    const rOut = basketRadiusAt(y);
    const rIn = rOut - 1.7;
    const span = Math.ceil(rOut) + 1;
    for (let dz = -span; dz <= span; dz += 1) {
      for (let dx = -span; dx <= span; dx += 1) {
        const r = Math.hypot(dx, dz);
        if (r < rIn || r > rOut) continue;
        const x = CX + dx;
        const z = CZ + dz;
        const ang = Math.atan2(dz, dx);
        const ribIdx = Math.floor(((ang + Math.PI) / (Math.PI * 2)) * 20);
        const isOver = ((ribIdx + Math.floor(y / 2)) & 1) === 0;
        const isDarkBand = !isLod1 && (y === 6 || y === 10);
        const col = isDarkBand
          ? pal.willowDark(x, y, z)
          : (isOver ? pal.willowLight(x, y, z) : pal.willowBase(x, y, z));
        setSafe(g, x, y, z, col, 'matte_organic');
      }
    }
  }

  // 3. Thick twisted braided willow rim collar (gy = 13..14)
  for (let y = 13; y <= 14; y += 1) {
    const rOut = y === 13 ? 16.9 : 16.6;
    const rIn = 14.3;
    const span = Math.ceil(rOut) + 1;
    for (let dz = -span; dz <= span; dz += 1) {
      for (let dx = -span; dx <= span; dx += 1) {
        const r = Math.hypot(dx, dz);
        if (r < rIn || r > rOut) continue;
        const x = CX + dx;
        const z = CZ + dz;
        const ang = Math.atan2(dz, dx);
        const braid = Math.sin(ang * 16 + y * 2.2) > 0;
        const col = braid ? pal.willowLight(x, y, z) : pal.willowDark(x, y, z);
        setSafe(g, x, y, z, col, 'matte_organic');
      }
    }
  }

  // 4. Twin woven side loop handles at -X and +X (gy = 11..15)
  for (const sx of [-1, 1]) {
    for (let y = 11; y <= 15; y += 1) {
      for (let dz = -3; dz <= 3; dz += 1) {
        for (let step = 0; step <= 3; step += 1) {
          const x = CX + sx * (16 + step);
          const z = CZ + dz;
          const isLoop = y === 15 || step === 3 || Math.abs(dz) === 3;
          if (!isLoop) continue;
          if (step === 3 && Math.abs(dz) === 3) continue;
          setSafe(g, x, y, z, y === 15 ? pal.willowLight(x, y, z) : pal.willowDark(x, y, z), 'woven_wicker');
        }
      }
    }
  }
}

/**
 * Lines the basket with folded burlap cloth spilling over the rim and a lush
 * damp moss & loam bed cradling the mandrake tubers.
 */
function buildBurlapAndMossLiner(g, pal, isLod1) {
  // 1. Interior dark loam & damp forest moss bed (gy = 3..12)
  for (let y = 3; y <= 12; y += 1) {
    const rFill = basketRadiusAt(y) - 1.8;
    const span = Math.ceil(rFill);
    for (let dz = -span; dz <= span; dz += 1) {
      for (let dx = -span; dx <= span; dx += 1) {
        const r = Math.hypot(dx, dz);
        if (r > rFill) continue;
        const x = CX + dx;
        const z = CZ + dz;
        const h = hash3(x, y, z);
        if (y === 12 && h < 0.32) continue;
        if (y >= 10) {
          const col = h > 0.65
            ? pal.mossBright(x, y, z)
            : (h < 0.25 ? pal.mossDark(x, y, z) : pal.mossMid(x, y, z));
          setSafe(g, x, y, z, col, 'matte_organic');
        } else {
          setSafe(g, x, y, z, pal.loamSoil(x, y, z), 'soil_loam');
        }
      }
    }
  }

  // 2. Draped burlap cloth flaps folded over the front-left & rear-left rim (gy = 10..15)
  for (let dz = -18; dz <= 18; dz += 1) {
    for (let dx = -18; dx <= 18; dx += 1) {
      const r = Math.hypot(dx, dz);
      const ang = Math.atan2(dz, dx);
      // Two folded burlap corner drapes at ~-135 deg and ~+135 deg
      const inFlapA = ang > 1.7 && ang < 2.65;
      const inFlapB = ang > -2.55 && ang < -1.55;
      if (!inFlapA && !inFlapB) continue;

      const x = CX + dx;
      const z = CZ + dz;
      // Over-rim collar (gy = 14..15)
      if (r >= 13.5 && r <= 17.5) {
        const isWeave = !isLod1 && ((x + z) & 1) === 0;
        setSafe(g, x, 15, z, isWeave ? pal.burlapLight(x, 15, z) : pal.burlapBase(x, 15, z), 'cloth_linen');
      }
      // Outer hanging flap down the wicker side (gy = 10..14)
      if (r >= 16.7 && r <= 17.8) {
        const dropMin = 10 + Math.round(Math.abs(Math.sin(ang * 5)) * 2);
        for (let y = dropMin; y <= 14; y += 1) {
          const col = y === dropMin ? pal.burlapDark(x, y, z) : pal.burlapBase(x, y, z);
          setSafe(g, x, y, z, col, 'matte_organic');
        }
      }
    }
  }

  // 3. Pair of golden beeswax earplugs tucked onto the front-left burlap drape (gy = 16)
  const plugs = [
    [CX - 10, 16, CZ + 12],
    [CX - 8, 16, CZ + 13],
  ];
  for (const [px, py, pz] of plugs) {
    setSafe(g, px, py, pz, pal.beeswax(px, py, pz), 'glazed_ceramic');
    setSafe(g, px + 1, py, pz, pal.beeswax(px + 1, py, pz), 'glazed_ceramic');
  }
}

/**
 * Sculpts a gnarled sandy-ochre mandrake root tuber with forked root body,
 * cloth silencing collar, crimson wax seal (`glazed_ceramic`), and lush emerald
 * leafy crown shoots.
 */
function buildMandrakeTuber(g, pal, cx, cz, baseY, height, leanX, leanZ, isLod1) {
  const topY = baseY + height;
  const neckY = topY - 2;

  // 1. Gnarled sandy-ochre bulbous root body (gy = baseY..topY)
  for (let y = baseY; y <= topY; y += 1) {
    const t = (y - baseY) / Math.max(1, height);
    // Bulbous belly peaking at t = 0.45, narrowing at the muted neck
    const rad = t < 0.75
      ? 2.2 + Math.sin((t / 0.75) * Math.PI) * 1.9
      : 2.1 - (t - 0.75) * 2.2;
    const rx = cx + leanX * t;
    const rz = cz + leanZ * t;
    const span = Math.ceil(rad) + 1;

    for (let dz = -span; dz <= span; dz += 1) {
      for (let dx = -span; dx <= span; dx += 1) {
        const x = Math.round(rx + dx);
        const z = Math.round(rz + dz);
        const gnarl = (hash3(x, y, z) - 0.5) * 0.25;
        const d = Math.hypot(dx, dz) / Math.max(0.9, rad) + gnarl;
        if (d > 1.0) continue;

        // Cloth mute band wrapped around root neck (y = neckY..neckY+1)
        const isMuteBand = (y === neckY || y === neckY + 1) && d >= 0.58;
        if (isMuteBand) {
          // Glossy crimson wax seal stamped on the front (+Z) of the linen tie
          const isWaxSeal = dz >= Math.floor(rad - 0.5) && Math.abs(dx) <= 1;
          if (isWaxSeal) {
            setSafe(g, x, y, z, pal.waxSealRed(x, y, z), 'glazed_ceramic');
          } else {
            const cCol = y === neckY ? pal.muteClothDark(x, y, z) : pal.muteCloth(x, y, z);
            setSafe(g, x, y, z, cCol, 'matte_organic');
          }
        } else {
          const h = hash3(x, y, z);
          const isBarkRing = !isLod1 && y % 3 === 0 && d > 0.75;
          const rCol = isBarkRing || h < 0.22
            ? pal.rootDark(x, y, z)
            : (h > 0.68 ? pal.rootLight(x, y, z) : pal.rootOchre(x, y, z));
          setSafe(g, x, y, z, rCol, 'matte_organic');
        }
      }
    }
  }

  // 2. Stubby gnarled rootlet arms peeking out from mid-belly
  const midY = baseY + Math.floor(height * 0.55);
  const mx = Math.round(cx + leanX * 0.55);
  const mz = Math.round(cz + leanZ * 0.55);
  for (const [ox, oz] of [[-3, 1], [3, -1]]) {
    setSafe(g, mx + ox, midY, mz + oz, pal.rootOchre(mx + ox, midY, mz + oz), 'matte_organic');
    setSafe(g, mx + ox, midY + 1, mz + oz, pal.rootDark(mx + ox, midY + 1, mz + oz), 'matte_organic');
  }

  // 3. Radiating emerald leafy crown shoots sprouting from topY
  const crownX = Math.round(cx + leanX);
  const crownZ = Math.round(cz + leanZ);
  const leafCount = isLod1 ? 4 : 6;
  for (let i = 0; i < leafCount; i += 1) {
    const ang = (i / leafCount) * Math.PI * 2 + (cx * 0.3);
    const leafLen = 4 + (i % 2);
    for (let step = 0; step <= leafLen; step += 1) {
      const f = step / leafLen;
      const lx = Math.round(crownX + Math.cos(ang) * step * 1.15);
      const lz = Math.round(crownZ + Math.sin(ang) * step * 1.15);
      const ly = Math.round(topY + 1 + Math.sin(f * Math.PI * 0.85) * 3.8);
      const col = step >= leafLen - 1
        ? pal.leafTip(lx, ly, lz)
        : (step <= 1 ? pal.leafDark(lx, ly, lz) : pal.leafEmerald(lx, ly, lz));
      setSafe(g, lx, ly, lz, col, 'matte_organic');
      // Leaf blade width in middle
      if (step >= 1 && step <= leafLen - 1) {
        const px = Math.round(lx - Math.sin(ang));
        const pz = Math.round(lz + Math.cos(ang));
        setSafe(g, px, ly, pz, pal.leafEmerald(px, ly, pz), 'foliage_herb');
      }
    }
  }
}

/**
 * Rests a small forged-iron herb paring knife (`metallic_forged` + walnut handle)
 * cleanly across the front-right braided rim of the basket.
 */
function buildIronParingKnife(g, pal) {
  // Positioned along X across front-right rim: x = 23..41, z = 39..41, gy = 15..16
  // 1. Curved forged iron paring blade (x = 23..32, z = 39..40, gy = 15)
  for (let x = 23; x <= 32; x += 1) {
    const zCurve = x <= 25 ? 39 : 40;
    setSafe(g, x, 15, zCurve, pal.ironEdge(x, 15, zCurve), 'metallic_forged');
    if (x >= 25) {
      setSafe(g, x, 15, zCurve + 1, pal.ironSpine(x, 15, zCurve + 1), 'metallic_forged');
      setSafe(g, x, 16, zCurve + 1, pal.ironSpine(x, 16, zCurve + 1), 'metallic_forged');
    }
  }

  // 2. Forged iron bolster ferrule (x = 33..34, z = 40..41, gy = 15..16)
  for (let x = 33; x <= 34; x += 1) {
    for (let y = 15; y <= 16; y += 1) {
      setSafe(g, x, y, 40, pal.ironSpine(x, y, 40), 'metallic_forged');
      setSafe(g, x, y, 41, pal.ironEdge(x, y, 41), 'metallic_forged');
    }
  }

  // 3. Turned dark walnut grip handle with iron pommel cap (x = 35..41, z = 40..41, gy = 15..16)
  for (let x = 35; x <= 41; x += 1) {
    for (let y = 15; y <= 16; y += 1) {
      for (let z = 40; z <= 41; z += 1) {
        if (x === 41) {
          setSafe(g, x, y, z, pal.ironSpine(x, y, z), 'metallic_forged');
        } else {
          const isRivet = y === 16 && z === 40 && (x === 36 || x === 39);
          setSafe(
            g,
            x,
            y,
            z,
            isRivet ? pal.ironEdge(x, y, z) : pal.knifeWood(x, y, z),
            isRivet ? 'metallic_forged' : 'timber_walnut',
          );
        }
      }
    }
  }
}

export function build(id = ASSET_ID, ctx = {}) {
  const lodLevel = Number(ctx?.lodLevel ?? ctx?.lod ?? 0) >= 1 ? 1 : 0;
  const isLod1 = lodLevel >= 1;
  const g = grid(GRID_W, GRID_H, GRID_D, VS);

  const pal = {
    willowBase: paint('timber', 0x9c7244),
    willowLight: paint('timber', 0xb88d5a),
    willowDark: paint('timber', 0x704e2a),

    burlapBase: paint('plaster', 0xc7b28a),
    burlapLight: paint('plaster', 0xdccaa4),
    burlapDark: paint('plaster', 0x9e8963),

    loamSoil: paint('plaster', 0x3d2c1e),
    mossMid: paint('silk', 0x3f6e33),
    mossBright: paint('silk', 0x5c8f43),
    mossDark: paint('silk', 0x294d21),

    rootOchre: paint('plaster', 0xc29863),
    rootLight: paint('plaster', 0xd9b580),
    rootDark: paint('timber', 0x856036),

    muteCloth: paint('plaster', 0xe3dac6),
    muteClothDark: paint('plaster', 0xbdb197),
    waxSealRed: paint('glaze', 0xc4252d),
    beeswax: paint('glaze', 0xe3b64b),

    leafEmerald: paint('silk', 0x2e8c44),
    leafTip: paint('silk', 0x54b85e),
    leafDark: paint('silk', 0x1d612d),

    ironEdge: paint('metal', 0xc4ccd6),
    ironSpine: paint('metal', 0x57606b),
    knifeWood: paint('timber', 0x452817),
  };

  // 1. Round woven willow basket grounded strictly flush at gy = 0
  buildWillowBasket(g, pal, isLod1);

  // 2. Damp moss bed, draped burlap liner & beeswax earplugs
  buildBurlapAndMossLiner(g, pal, isLod1);

  // 3. Four gnarled muted mandrake tubers with crimson wax seals & emerald crown shoots
  buildMandrakeTuber(g, pal, CX - 1, CZ - 1, 10, 10, 0.5, -0.5, isLod1);
  buildMandrakeTuber(g, pal, CX - 7, CZ + 3, 10, 8, -2.0, 1.5, isLod1);
  buildMandrakeTuber(g, pal, CX + 7, CZ - 3, 10, 8, 2.0, -1.2, isLod1);
  buildMandrakeTuber(g, pal, CX + 3, CZ + 6, 10, 7, 1.2, 1.8, isLod1);

  // 4. Small forged-iron paring knife resting across the front-right basket rim
  buildIronParingKnife(g, pal);
  // Subtle arcane bioluminescent mandrake sap-buds tucked among the muted roots (emissive_rune)
  const runeBuds = [
    [20, 17, 22], [24, 18, 25], [28, 17, 21], [22, 18, 29],
    [27, 18, 28], [18, 17, 26], [30, 17, 25], [25, 19, 23],
  ];
  for (const [rx, ry, rz] of runeBuds) {
    setSafe(g, rx, ry, rz, (rx + rz) % 2 === 0 ? 0x8ee864 : 0xc8ff82, 'emissive_rune');
  }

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
  min: Object.freeze({ x: -0.120, y: 0, z: -0.120 }),
  max: Object.freeze({ x: 0.120, y: 0.156, z: 0.120 }),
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
  name: '静音曼德拉根块茎篮',
  nameEn: 'Muted Mandrake Tuber Basket',
  lore: '手工编织的柳条采药圆篮铺垫粗麻布与湿润林间苔藓，装满苍黄盘结的曼德拉根块茎与翠绿顶叶，每枚根颈皆系有封缄红蜡的静音布条，篮沿斜放一柄锻铁修根小刀与蜂蜡耳塞。',
  category: 'small_prop',
  domain: 'culinary_tableware',
  craftTier: MASTER,
  tags: Object.freeze(['culinary', 'tableware', 'mandrake', 'herb', 'basket', 'ingredient']),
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
    declaredPrimitives: 3,
    maxVertices: 40000,
    declaredVertices: 24000,
    maxDrawCalls: 4,
    declaredDrawCalls: 4,
    sharedMaterialKeys: Object.freeze(['matte_organic', 'woven_wicker', 'soil_loam', 'cloth_linen', 'glazed_ceramic', 'foliage_herb', 'metallic_forged', 'emissive_rune', 'timber_walnut']),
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
