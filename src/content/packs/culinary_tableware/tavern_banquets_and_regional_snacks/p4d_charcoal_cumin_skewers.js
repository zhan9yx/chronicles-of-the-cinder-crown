/**
 * @file src/content/packs/culinary_tableware/tavern_banquets_and_regional_snacks/p4d_charcoal_cumin_skewers.js
 * Session 5 Phase 4 (Wave P4F12 / Seat neon02) standalone Culinary V3.2 module:
 * `c11_snk_charcoal_cumin_skewers` (pack_c11_tavern_banquets_and_regional_snacks).
 *
 * Sculpted Charcoal Cumin Skewers (`炭烤孜然肉串盘` / `Charcoal Cumin Skewers`):
 * - Heavy dark rectangular cast-iron sizzle platter with side loop handles and
 *   grounded foot rails strictly flush at y = 0 (`metallic_forged`).
 * - Four parallel charcoal-grilled skewers (paired forged iron rods and peeled
 *   red-willow branches) threaded with alternating lean seared meat and crisp
 *   golden fat chunks (`matte_voxel`), glazed with a glistening sizzling oil
 *   sheen (`translucent_crystal`), and generously dusted with golden cumin seeds
 *   and bright crimson chili flakes.
 * - Garnished with crisp purple-white sliced onion shreds, two juicy fresh lime
 *   wedges (`translucent_crystal` pulp), and a miniature glazed dipping saucer
 *   (`glazed_ceramic`) piled with dry crushed chili and toasted cumin spice.
 */

import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { grid, paint, finish, MASTER } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ASSET_ID = 'c11_snk_charcoal_cumin_skewers';
export const entryId = ASSET_ID;
export const PACK_ID = 'pack_c11_tavern_banquets_and_regional_snacks';
export const VOXEL_SIZE = 0.006;

const VS = VOXEL_SIZE;
const GRID_W = 58;
const GRID_H = 18;
const GRID_D = 44;

export const spec = Object.freeze({
  id: ASSET_ID,
  name: '炭烤孜然肉串盘',
  nameEn: 'Charcoal Cumin Skewers',
  category: 'small_prop',
  subCategory: 'culinary_grill',
  voxelSizeMeters: VOXEL_SIZE,
  thermal: Object.freeze({ state: 'hot', foodSurfaceY: 0.054 }),
  serving: Object.freeze({ portions: 4, style: 'cast_iron_grill_platter' }),
});

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['grill', 'skewers', 'meat', 'platter', 'snack', 'small_prop']),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.35, 0.1, 0.26]),
      }),
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.35, 0.1, 0.26]),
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
 * Stamps the heavy dark rectangular cast-iron sizzle platter with grounded foot
 * rails at gy = 0 (bounds.min.y === 0 across both LOD0 and LOD1) and side loop handles.
 */
function buildCastIronPlatter(g, pal, isLod1) {
  const x0 = 6;
  const x1 = 51;
  const z0 = 4;
  const z1 = 39;

  // Grounded cast-iron foot frame at gy = 0 (solid perimeter frame for LOD0 & LOD1)
  for (let z = z0 + 2; z <= z1 - 2; z += 1) {
    for (let x = x0 + 2; x <= x1 - 2; x += 1) {
      const onRim = x <= x0 + 5 || x >= x1 - 5 || z <= z0 + 5 || z >= z1 - 5;
      if (!onRim) continue;
      setSafe(g, x, 0, z, pal.ironDark(x, 0, z), 'metallic_forged');
    }
  }

  // Heavy cast-iron platter base (gy = 1..2) with chamfered corners
  for (let z = z0; z <= z1; z += 1) {
    for (let x = x0; x <= x1; x += 1) {
      const cornerDist = Math.max(0, (x0 + 3 - x) + (z0 + 3 - z))
        + Math.max(0, (x - (x1 - 3)) + (z0 + 3 - z))
        + Math.max(0, (x0 + 3 - x) + (z - (z1 - 3)))
        + Math.max(0, (x - (x1 - 3)) + (z - (z1 - 3)));
      if (cornerDist > 3) continue;
      setSafe(g, x, 1, z, pal.ironDark(x, 1, z), 'metallic_forged');
      // Subtle cast-iron sear ribs inside platter in LOD0
      const isRib = !isLod1 && x >= x0 + 4 && x <= x1 - 12 && z >= z0 + 3 && z <= z1 - 3 && (x % 4 === 0);
      setSafe(g, x, 2, z, isRib ? pal.ironEdge(x, 2, z) : pal.ironBase(x, 2, z), 'metallic_forged');
    }
  }

  // Raised beveled cast-iron lip (gy = 3..4)
  for (let z = z0; z <= z1; z += 1) {
    for (let x = x0; x <= x1; x += 1) {
      const cornerDist = Math.max(0, (x0 + 3 - x) + (z0 + 3 - z))
        + Math.max(0, (x - (x1 - 3)) + (z0 + 3 - z))
        + Math.max(0, (x0 + 3 - x) + (z - (z1 - 3)))
        + Math.max(0, (x - (x1 - 3)) + (z - (z1 - 3)));
      if (cornerDist > 3) continue;
      const onBorder = x <= x0 + 1 || x >= x1 - 1 || z <= z0 + 1 || z >= z1 - 1;
      if (!onBorder) continue;
      setSafe(g, x, 3, z, pal.ironBase(x, 3, z), 'metallic_forged');
      if (x === x0 || x === x1 || z === z0 || z === z1) {
        setSafe(g, x, 4, z, pal.ironEdge(x, 4, z), 'metallic_forged');
      }
    }
  }

  // Twin forged iron loop handles at left (x = 2..5) and right (x = 52..55)
  for (const [hx0, hx1] of [[2, 5], [52, 55]]) {
    for (let z = 16; z <= 27; z += 1) {
      for (let x = hx0; x <= hx1; x += 1) {
        const isLoop = z <= 17 || z >= 26 || x === hx0 || x === hx1;
        if (!isLoop) continue;
        setSafe(g, x, 3, z, pal.ironDark(x, 3, z), 'metallic_forged');
        setSafe(g, x, 4, z, pal.ironEdge(x, 4, z), 'metallic_forged');
      }
    }
  }
}

/**
 * Sculpts 4 parallel charcoal-grilled skewers (paired iron skewers & red-willow
 * branches) with alternating seared meat & rendered fat chunks, glistening oil
 * glaze (`translucent_crystal`), golden cumin seeds, and bright chili flakes.
 */
function buildCharcoalSkewers(g, pal, isLod1) {
  const skewerRows = [
    { z: 10, isWillow: true, seed: 11 },
    { z: 17, isWillow: false, seed: 23 },
    { z: 24, isWillow: true, seed: 37 },
    { z: 31, isWillow: false, seed: 53 },
  ];

  for (const row of skewerRows) {
    const sz = row.z;
    // Skewer rod spanning x = 4 .. 41 at gy = 5
    for (let x = 4; x <= 41; x += 1) {
      if (row.isWillow) {
        const wCol = (x % 3 === 0) ? pal.willowDark(x, 5, sz) : pal.willowRed(x, 5, sz);
        setSafe(g, x, 5, sz, wCol, 'matte_voxel');
        if (x <= 10) setSafe(g, x, 6, sz, pal.willowRed(x, 6, sz), 'matte_voxel');
      } else {
        setSafe(g, x, 5, sz, pal.steelPin(x, 5, sz), 'metallic_forged');
      }
    }
    // Forged iron loop ring on iron skewers (x = 3..6)
    if (!row.isWillow) {
      for (const [dx, dz] of [[3, -1], [3, 0], [3, 1], [4, -1], [4, 1], [5, -1], [5, 1]]) {
        setSafe(g, dx, 5, sz + dz, pal.steelPin(dx, 5, sz + dz), 'metallic_forged');
      }
    }

    // 5 chunky grilled meat & golden fat morsels threaded along x = 12..37
    const chunks = [
      { cx: 13, isFat: false },
      { cx: 19, isFat: false },
      { cx: 24, isFat: true },
      { cx: 29, isFat: false },
      { cx: 35, isFat: false },
    ];

    for (const ch of chunks) {
      const rx = ch.isFat ? 2.1 : 2.6;
      const ry = ch.isFat ? 2.0 : 2.5;
      const rz = ch.isFat ? 2.2 : 2.6;
      for (let dy = -2; dy <= 3; dy += 1) {
        for (let dz = -3; dz <= 3; dz += 1) {
          for (let dx = -3; dx <= 3; dx += 1) {
            const jitter = (hash3(ch.cx + dx, 5 + dy, sz + dz + row.seed) - 0.5) * 0.22;
            const d = Math.hypot(dx / rx, dy / ry, dz / rz) + jitter;
            if (d > 1.0) continue;
            const x = ch.cx + dx;
            const y = 5 + dy;
            const z = sz + dz;
            if (y < 3) continue;

            // Choose meat / rendered fat / char / cumin / chili spice texture
            const n = hash3(x, y, z + row.seed);
            let col;
            if (ch.isFat) {
              col = (y >= 7 && n > 0.6) ? pal.meatChar(x, y, z) : pal.fatGolden(x, y, z);
            } else if (dy >= 2 && n > 0.72) {
              col = pal.meatChar(x, y, z);
            } else if (n > 0.45) {
              col = pal.meatRoast(x, y, z);
            } else {
              col = pal.meatDeep(x, y, z);
            }
            setSafe(g, x, y, z, col, 'matte_voxel');

            // Top surface spice dusting (golden cumin seeds + bright crimson chili flakes)
            // and glistening translucent sizzling oil droplets
            if (y >= 7 && d > 0.68) {
              if (n > 0.86) {
                setSafe(g, x, y + 1, z, pal.chiliFlake(x, y + 1, z), 'matte_voxel');
              } else if (n > 0.7) {
                setSafe(g, x, y + 1, z, pal.cuminSeed(x, y + 1, z), 'matte_voxel');
              } else if (!isLod1 && n < 0.24) {
                setSafe(g, x, y + 1, z, pal.oilSheen(x, y + 1, z), 'translucent_crystal');
              }
            }
          }
        }
      }
      // Glossy oil sheen cap on every chunk (present on LOD0 & LOD1)
      setSafe(g, ch.cx, 8, sz, pal.oilSheen(ch.cx, 8, sz), 'translucent_crystal');
      if (!isLod1) {
        setSafe(g, ch.cx + 1, 8, sz, pal.oilSheen(ch.cx + 1, 8, sz), 'translucent_crystal');
      }
    }
  }
}

/**
 * Garnishes the right side of the platter with crisp purple-white sliced onion
 * shreds, two fresh juicy lime wedges, and a miniature glazed dipping saucer
 * piled with dry chili and cumin spice.
 */
function buildGarnishesAndDipSaucer(g, pal, isLod1) {
  // 1. Crisp purple-white sliced onion crescents at upper-right (x = 42..48, z = 7..14)
  const onionArcs = isLod1
    ? [[45, 10, 3.2], [44, 12, 2.8]]
    : [[45, 9, 3.4], [44, 12, 3.0], [47, 11, 2.6]];
  for (const [ox, oz, rad] of onionArcs) {
    for (let deg = 0; deg <= 200; deg += 18) {
      const a = (deg * Math.PI) / 180;
      const x = Math.round(ox + Math.cos(a) * rad);
      const z = Math.round(oz + Math.sin(a) * rad);
      setSafe(g, x, 3, z, pal.onionWhite(x, 3, z), 'matte_voxel');
      setSafe(g, x, 4, z, deg % 36 === 0 ? pal.onionPurple(x, 4, z) : pal.onionWhite(x, 4, z), 'matte_voxel');
    }
  }

  // 2. Miniature glazed stoneware chili-dip saucer at mid-right (cx = 46, cz = 21)
  const dx0 = 46;
  const dz0 = 21;
  for (let dz = -4; dz <= 4; dz += 1) {
    for (let dx = -4; dx <= 4; dx += 1) {
      const r = Math.hypot(dx, dz);
      if (r > 4.2) continue;
      const x = dx0 + dx;
      const z = dz0 + dz;
      setSafe(g, x, 3, z, pal.saucerGlaze(x, 3, z), 'glazed_ceramic');
      if (r >= 3.1) {
        setSafe(g, x, 4, z, pal.saucerRim(x, 4, z), 'glazed_ceramic');
        setSafe(g, x, 5, z, pal.saucerRim(x, 5, z), 'glazed_ceramic');
      } else {
        // Mound of bright red crushed chili powder, cumin & sesame seeds
        const h = r < 1.6 ? 6 : 5;
        for (let y = 4; y <= h; y += 1) {
          const n = hash3(x, y, z);
          const spCol = n > 0.78 ? pal.cuminSeed(x, y, z) : (n > 0.35 ? pal.chiliFlake(x, y, z) : pal.chiliPowder(x, y, z));
          setSafe(g, x, y, z, spCol, 'matte_voxel');
        }
      }
    }
  }

  // 3. Two fresh juicy lime wedges at lower-right corner (x = 42..49, z = 28..36)
  const limes = [
    { cx: 45, cz: 31 },
    { cx: 44, cz: 35 },
  ];
  for (const lm of limes) {
    for (let dy = 0; dy <= 3; dy += 1) {
      for (let dz = -2; dz <= 2; dz += 1) {
        for (let dx = -3; dx <= 3; dx += 1) {
          if (dy === 3 && Math.abs(dx) > 1) continue;
          const r = Math.hypot(dx / 3.2, dz / 2.2);
          if (r > 1.0) continue;
          const x = lm.cx + dx;
          const y = 3 + dy;
          const z = lm.cz + dz;
          const isRind = dy === 0 || r > 0.78;
          if (isRind) {
            setSafe(g, x, y, z, pal.limeRind(x, y, z), 'matte_voxel');
          } else {
            setSafe(g, x, y, z, pal.limePulp(x, y, z), 'translucent_crystal');
          }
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
    ironDark: paint('metal', 0x262930),
    ironBase: paint('metal', 0x353a44),
    ironEdge: paint('metal', 0x4c5361),
    steelPin: paint('metal', 0xa6b0bd),

    willowRed: paint('timber', 0x9c4d32),
    willowDark: paint('timber', 0x6e321e),

    meatRoast: paint('plaster', 0x8a3d1d),
    meatDeep: paint('plaster', 0x5c2410),
    meatChar: paint('timber', 0x2e1710),
    fatGolden: paint('plaster', 0xdba44c),
    oilSheen: paint('glaze', 0xf2b94b),

    cuminSeed: paint('plaster', 0xd9a73b),
    chiliFlake: paint('plaster', 0xd62828),
    chiliPowder: paint('plaster', 0xa81c1c),

    onionWhite: paint('silk', 0xf2edf5),
    onionPurple: paint('silk', 0x8f427d),

    limeRind: paint('silk', 0x2d8a3e),
    limePulp: paint('glaze', 0xa7e864),

    saucerGlaze: paint('glaze', 0xe8dfd1),
    saucerRim: paint('glaze', 0xb89668),
  };

  // 1. Dark cast-iron rectangular sizzle platter grounded strictly flush at gy = 0
  buildCastIronPlatter(g, pal, isLod1);

  // 2. Four charcoal-grilled cumin meat skewers with glistening oil glaze & spice dusting
  buildCharcoalSkewers(g, pal, isLod1);

  // 3. Sliced onion shreds, lime wedges & miniature chili-cumin dipping saucer
  buildGarnishesAndDipSaucer(g, pal, isLod1);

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
  min: Object.freeze({ x: -0.174, y: 0, z: -0.132 }),
  max: Object.freeze({ x: 0.174, y: 0.06, z: 0.132 }),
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
  name: '炭烤孜然肉串盘',
  nameEn: 'Charcoal Cumin Skewers',
  lore: '深色铸铁长方烤盘之上并排码放四串铁钎与红柳枝炭烤肉串，肥瘦相间烤至焦褐油亮，表面撒满金黄孜然粒与红椒碎，盘侧搭配紫白洋葱丝、鲜青柠角与一小碟干辣椒孜然蘸料。',
  category: 'small_prop',
  domain: 'culinary_tableware',
  craftTier: MASTER,
  tags: Object.freeze(['culinary', 'tableware', 'snack', 'grill', 'skewers', 'tavern_banquet']),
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
    declaredVertices: 22000,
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
