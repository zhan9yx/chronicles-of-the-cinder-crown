/**
 * @file src/content/packs/culinary_tableware/tavern_feasts_brewing_crafts/p4d_tangerine_peel_yellow_wine.js
 * Session 5 Phase 4 (Wave P4F30 / Seat neon02) standalone Culinary V3.2 module:
 * `c7_tav_tangerine_peel_yellow_wine` (pack_c7_tavern_feasts_brewing_crafts).
 *
 * Sculpted Tangerine Peel Yellow Wine (`陈皮温黄酒组` / `Tangerine Peel Yellow Wine`):
 * - Dark-lacquered bamboo tea-wine tray with cinnabar inner trim grounded
 *   strictly flush at y = 0 (`glazed_ceramic` + `matte_voxel`).
 * - Pear-shaped celadon-and-brown glazed stoneware wine ewer (`jiuhu`) with
 *   graceful curved spout, C-handle, domed knobbed lid (`glazed_ceramic`), and
 *   a crimson red silk cord & tassel tied around the neck (`matte_voxel`).
 * - Paired with two small flared celadon ceramic wine cups filled with warm
 *   amber-gold aged yellow wine (`translucent_crystal`), a tiny side saucer
 *   holding curled dried dark-orange tangerine peel strips (`chenpi`) and pale
 *   ginger slices, and light rising translucent steam wisps.
 */

import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { grid, paint, finish, MASTER } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ASSET_ID = 'c7_tav_tangerine_peel_yellow_wine';
export const entryId = ASSET_ID;
export const PACK_ID = 'pack_c7_tavern_feasts_brewing_crafts';
export const VOXEL_SIZE = 0.006;

const VS = VOXEL_SIZE;
const GRID_W = 58;
const GRID_H = 40;
const GRID_D = 44;

export const spec = Object.freeze({
  id: ASSET_ID,
  name: '陈皮温黄酒组',
  nameEn: 'Tangerine Peel Yellow Wine',
  category: 'small_prop',
  subCategory: 'culinary_beverage',
  voxelSizeMeters: VOXEL_SIZE,
  thermal: Object.freeze({ state: 'warm', foodSurfaceY: 0.054 }),
  serving: Object.freeze({ portions: 2, style: 'lacquer_wine_ewer_set' }),
});

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['yellow_wine', 'jiuhu', 'tangerine_peel', 'ewer', 'tavern', 'beverage', 'small_prop']),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.31, 0.22, 0.21]),
      }),
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.31, 0.22, 0.21]),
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
 * Stamps the dark-lacquered bamboo tea-wine tray grounded strictly flush at gy = 0.
 */
function buildLacquerBambooTray(g, pal, isLod1) {
  const minX = 5;
  const maxX = 52;
  const minZ = 6;
  const maxZ = 37;

  for (let y = 0; y <= 3; y += 1) {
    const inset = y === 0 ? 1 : 0;
    for (let z = minZ + inset; z <= maxZ - inset; z += 1) {
      for (let x = minX + inset; x <= maxX - inset; x += 1) {
        const cornerDist =
          (x < minX + 3 && z < minZ + 3 ? Math.hypot(minX + 3 - x, minZ + 3 - z) : 0) ||
          (x > maxX - 3 && z < minZ + 3 ? Math.hypot(x - (maxX - 3), minZ + 3 - z) : 0) ||
          (x < minX + 3 && z > maxZ - 3 ? Math.hypot(minX + 3 - x, z - (maxZ - 3)) : 0) ||
          (x > maxX - 3 && z > maxZ - 3 ? Math.hypot(x - (maxX - 3), z - (maxZ - 3)) : 0);
        if (cornerDist > 3.1 - inset * 0.4) continue;

        const isFrame = x <= minX + 1 || x >= maxX - 1 || z <= minZ + 1 || z >= maxZ - 1;
        if (y === 3) {
          if (isFrame) {
            const isCinnabarTrim = !isLod1 && (x === minX + 1 || x === maxX - 1 || z === minZ + 1 || z === maxZ - 1);
            setSafe(g, x, 3, z, isCinnabarTrim ? pal.lacquerCinnabar(x, 3, z) : pal.lacquerBlack(x, 3, z), 'glazed_ceramic');
          }
          continue;
        }

        if (isFrame) {
          setSafe(g, x, y, z, pal.lacquerBlack(x, y, z), 'glazed_ceramic');
        } else {
          // Dark smoked-bamboo slatted deck
          const isSlatGroove = !isLod1 && y === 2 && (z % 4 === 0);
          const col = isSlatGroove
            ? pal.bambooDark(x, y, z)
            : (hash3(x >> 2, y, z) > 0.65 ? pal.bambooWarm(x, y, z) : pal.bambooBase(x, y, z));
          setSafe(g, x, y, z, col, 'matte_voxel');
        }
      }
    }
  }
}

/**
 * Outer radius profile of the pear-shaped celadon-and-brown stoneware wine ewer (`jiuhu`).
 */
function ewerRadiusAt(y) {
  if (y <= 5) return 5.2 + (y - 3) * 0.8;
  if (y <= 15) return 6.8 + Math.sin(((y - 5) / 10) * Math.PI * 0.85) * 2.1;
  if (y <= 23) {
    const t = (y - 15) / 8;
    return 7.7 * Math.pow(1 - t, 1.2) + 2.9 * t;
  }
  if (y <= 29) return 2.9 + ((y - 23) / 6) * 0.7;
  // Domed stoneware lid & finial knob (gy = 30..34)
  if (y === 30) return 3.8;
  if (y === 31) return 3.3;
  if (y === 32) return 2.2;
  return 1.25;
}

/**
 * Sculpts the celadon-and-brown glazed stoneware wine ewer (`jiuhu`) tied with
 * a crimson red silk cord & tassel around its neck.
 */
function buildStonewareWineEwer(g, pal, isLod1) {
  const ex = 20;
  const ez = 20;

  // 1. Unglazed stoneware foot ring (gy = 3..4) & glazed pear-shaped body + lid (gy = 5..34)
  for (let y = 3; y <= 34; y += 1) {
    const rOut = ewerRadiusAt(y);
    const rIn = (y <= 5 || y >= 30) ? -1 : Math.max(1.2, rOut - 1.45);
    const span = Math.ceil(rOut) + 1;
    for (let dz = -span; dz <= span; dz += 1) {
      for (let dx = -span; dx <= span; dx += 1) {
        const r = Math.hypot(dx, dz);
        if (r > rOut || r < rIn) continue;
        const x = ex + dx;
        const z = ez + dz;

        if (y <= 4) {
          setSafe(g, x, y, z, pal.stonewareFoot(x, y, z), 'matte_voxel');
        } else if (y === 24 || y === 25) {
          // Crimson red silk cord wrapped tightly around the slender ewer neck
          const col = y === 25 ? pal.silkBright(x, y, z) : pal.silkRed(x, y, z);
          setSafe(g, x, y, z, col, 'matte_voxel');
        } else {
          // Celadon lower belly transitioning into warm kiln-drip brown glaze on shoulder/neck/lid
          const ang = Math.atan2(dz, dx);
          const dripLine = 17.5 + Math.sin(ang * 5) * 1.8 + Math.cos(ang * 3) * 1.1;
          const isBrownGlaze = y >= dripLine || y >= 30;
          if (isBrownGlaze) {
            const col = y >= 33 || (!isLod1 && y === 30)
              ? pal.brownCaramel(x, y, z)
              : pal.brownGlaze(x, y, z);
            setSafe(g, x, y, z, col, 'glazed_ceramic');
          } else {
            const col = hash3(x, y, z) > 0.72 ? pal.celadonLight(x, y, z) : pal.celadonBase(x, y, z);
            setSafe(g, x, y, z, col, 'glazed_ceramic');
          }
        }
      }
    }
  }

  // Hanging red silk cord knot & twin tassel tails draping down the front (+Z) of the ewer
  for (let y = 19; y <= 24; y += 1) {
    const tz = Math.round(ez + ewerRadiusAt(y) + 0.6);
    setSafe(g, ex, y, tz, y >= 23 ? pal.silkBright(ex, y, tz) : pal.silkRed(ex, y, tz), 'matte_voxel');
    if (y <= 21) {
      setSafe(g, ex + 1, y, tz, pal.silkRed(ex + 1, y, tz), 'matte_voxel');
    }
  }

  // 2. Graceful curved stoneware pouring spout rising on +X (gy = 13..28)
  for (let i = 0; i <= 15; i += 1) {
    const t = i / 15;
    const sx = Math.round(ex + 6.5 + Math.pow(t, 0.78) * 6.8);
    const sy = Math.round(13 + t * 15.0);
    const r = t < 0.3 ? 1.6 : (t < 0.75 ? 1.25 : 0.95);
    for (let dz = -2; dz <= 2; dz += 1) {
      for (let dy = -1; dy <= 1; dy += 1) {
        if (Math.hypot(dz, dy) > r) continue;
        const col = sy >= 19 ? pal.brownCaramel(sx, sy + dy, ez + dz) : pal.celadonBase(sx, sy + dy, ez + dz);
        setSafe(g, sx, sy + dy, ez + dz, col, 'glazed_ceramic');
      }
    }
  }

  // 3. Curved stoneware C-handle on -X (gy = 12..26)
  for (let y = 12; y <= 26; y += 1) {
    const t = (y - 12) / 14;
    const rWall = ewerRadiusAt(y);
    const archOut = Math.sin(t * Math.PI) * 4.2;
    const hx = Math.round(ex - rWall - archOut);
    const connectX = (y <= 13 || y >= 25) ? Math.round(ex - rWall + 0.5) : hx + 1;
    for (let x = hx; x <= connectX; x += 1) {
      const col = y >= 18 ? pal.brownGlaze(x, y, ez) : pal.celadonBase(x, y, ez);
      setSafe(g, x, y, ez, col, 'glazed_ceramic');
      setSafe(g, x, y, ez - 1, col, 'glazed_ceramic');
    }
  }
}

/**
 * Sculpts a small flared celadon ceramic wine cup filled with warm amber-gold
 * aged yellow wine (`translucent_crystal`).
 */
function buildYellowWineCup(g, pal, cx, cz) {
  for (let y = 3; y <= 9; y += 1) {
    const t = (y - 3) / 6;
    const rOut = 2.4 + Math.pow(t, 0.85) * 1.9;
    const rIn = y <= 4 ? -1 : rOut - 1.05;
    const span = Math.ceil(rOut);
    for (let dz = -span; dz <= span; dz += 1) {
      for (let dx = -span; dx <= span; dx += 1) {
        const r = Math.hypot(dx, dz);
        if (r > rOut) continue;
        const x = cx + dx;
        const z = cz + dz;
        if (r >= rIn) {
          const col = y === 9
            ? pal.brownCaramel(x, y, z)
            : (y === 3 ? pal.stonewareFoot(x, y, z) : pal.celadonLight(x, y, z));
          setSafe(g, x, y, z, col, y === 3 ? 'matte_voxel' : 'glazed_ceramic');
        } else if (y <= 8) {
          // Warm amber-gold aged yellow wine
          const h = hash3(x, y, z);
          const col = y === 8 && h > 0.55
            ? pal.wineGoldGleam(x, y, z)
            : (y >= 7 ? pal.wineAmber(x, y, z) : pal.wineDeep(x, y, z));
          setSafe(g, x, y, z, col, 'translucent_crystal');
        }
      }
    }
  }
}

/**
 * Sculpts the tiny side saucer holding curled dried dark-orange tangerine peel
 * strips (`chenpi`) and pale yellow ginger slices, plus gentle rising steam wisps.
 */
function buildTangerineSaucerAndSteam(g, pal, isLod1) {
  // 1. Tiny celadon-and-brown stoneware side saucer (x = 37, z = 29, gy = 3..5)
  const sx = 37;
  const sz = 29;
  for (let y = 3; y <= 5; y += 1) {
    const rOut = y === 3 ? 3.8 : (y === 4 ? 4.8 : 5.2);
    const rIn = y === 3 ? -1 : rOut - 1.2;
    const span = Math.ceil(rOut);
    for (let dz = -span; dz <= span; dz += 1) {
      for (let dx = -span; dx <= span; dx += 1) {
        const r = Math.hypot(dx, dz);
        if (r > rOut || r < rIn) continue;
        const x = sx + dx;
        const z = sz + dz;
        const col = y === 5 ? pal.brownGlaze(x, y, z) : pal.celadonBase(x, y, z);
        setSafe(g, x, y, z, col, 'glazed_ceramic');
      }
    }
  }

  // 2. Curled dried dark-orange tangerine peel strips (`chenpi`) in saucer (gy = 4..6)
  const peels = [
    { ox: -2, oz: -1, yaw: 0.4 },
    { ox: 1, oz: -2, yaw: 1.7 },
    { ox: -1, oz: 2, yaw: -0.9 },
  ];
  for (const pl of peels) {
    for (let i = -2; i <= 2; i += 1) {
      const px = Math.round(sx + pl.ox + Math.cos(pl.yaw) * i * 0.9);
      const pz = Math.round(sz + pl.oz + Math.sin(pl.yaw) * i * 0.9);
      const py = 4 + (Math.abs(i) === 2 ? 2 : 1);
      setSafe(g, px, py, pz, Math.abs(i) === 0 ? pal.chenpiPith(px, py, pz) : pal.chenpiOrange(px, py, pz), 'matte_voxel');
      setSafe(g, px, py - 1, pz, pal.chenpiDark(px, py - 1, pz), 'matte_voxel');
    }
  }

  // 3. Two thin pale-golden fresh ginger slices tucked beside the tangerine peel (gy = 4..5)
  const gingers = [
    [sx + 2, sz + 1],
    [sx + 1, sz + 2],
  ];
  for (const [gx, gz] of gingers) {
    for (let dz = -1; dz <= 1; dz += 1) {
      for (let dx = -1; dx <= 1; dx += 1) {
        if (Math.abs(dx) === 1 && Math.abs(dz) === 1) continue;
        const isSkin = dx === 1;
        setSafe(
          g,
          gx + dx,
          5,
          gz + dz,
          isSkin ? pal.gingerSkin(gx + dx, 5, gz + dz) : pal.gingerPale(gx + dx, 5, gz + dz),
          'matte_voxel',
        );
      }
    }
  }

  // 4. Light rising translucent steam wisps above the warm yellow wine cups & ewer spout
  const steamSources = isLod1
    ? [{ bx: 39, bz: 14, y0: 10, hMax: 6, phase: 0.5 }]
    : [
        { bx: 39, bz: 14, y0: 10, hMax: 7, phase: 0.3 },
        { bx: 45, bz: 22, y0: 10, hMax: 7, phase: 2.4 },
        { bx: 33, bz: 20, y0: 29, hMax: 6, phase: 4.1 },
      ];
  for (const st of steamSources) {
    for (let i = 0; i <= st.hMax; i += 1) {
      const sy = st.y0 + i;
      const wx = Math.round(st.bx + Math.sin(i * 0.75 + st.phase) * 1.2);
      const wz = Math.round(st.bz + Math.cos(i * 0.65 + st.phase) * 1.0);
      setSafe(g, wx, sy, wz, pal.steamMist(wx, sy, wz), 'translucent_crystal');
      if (i >= 2 && i <= st.hMax - 2) {
        setSafe(g, wx + 1, sy, wz, pal.steamSoft(wx + 1, sy, wz), 'translucent_crystal');
      }
    }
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
    lacquerBlack: paint('glaze', 0x241714),
    lacquerCinnabar: paint('glaze', 0x99261e),
    bambooBase: paint('timber', 0x4d311d),
    bambooWarm: paint('timber', 0x69452a),
    bambooDark: paint('timber', 0x331f12),

    stonewareFoot: paint('plaster', 0x8f7a65),
    celadonBase: paint('glaze', 0xb8d1be),
    celadonLight: paint('glaze', 0xd4e8d8),
    brownGlaze: paint('glaze', 0x5c3018),
    brownCaramel: paint('glaze', 0x874c26),

    silkRed: paint('silk', 0xba1c22),
    silkBright: paint('silk', 0xe33238),

    wineAmber: paint('glaze', 0xd98a18),
    wineDeep: paint('glaze', 0xa65f0c),
    wineGoldGleam: paint('glaze', 0xf5be3d),

    chenpiOrange: paint('plaster', 0xba4c12),
    chenpiDark: paint('timber', 0x7d2d08),
    chenpiPith: paint('plaster', 0xdec08c),

    gingerPale: paint('plaster', 0xf2e39c),
    gingerSkin: paint('plaster', 0xc7a763),

    steamMist: paint('glaze', 0xf2f7fa),
    steamSoft: paint('glaze', 0xd8e6ed),
  };

  // 1. Dark-lacquered bamboo tea-wine tray grounded strictly flush at gy = 0
  buildLacquerBambooTray(g, pal, isLod1);

  // 2. Celadon-and-brown glazed stoneware wine ewer (`jiuhu`) with red silk cord
  buildStonewareWineEwer(g, pal, isLod1);

  // 3. Two small flared celadon ceramic wine cups filled with warm amber-gold yellow wine
  buildYellowWineCup(g, pal, 39, 14);
  buildYellowWineCup(g, pal, 45, 22);

  // 4. Tiny side saucer with curled dried tangerine peel, ginger slices & light steam
  buildTangerineSaucerAndSteam(g, pal, isLod1);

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
  min: Object.freeze({ x: -0.144, y: 0, z: -0.096 }),
  max: Object.freeze({ x: 0.144, y: 0.216, z: 0.096 }),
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
  name: '陈皮温黄酒组',
  nameEn: 'Tangerine Peel Yellow Wine',
  lore: '深漆竹木茶酒托盘上立着一只系有朱红丝绦的青褐窑变釉陶温酒壶，旁列两只盛满暖琥珀陈年黄酒的撇口小瓷杯，配一碟卷曲深橙老陈皮丝与嫩姜片，温润酒气袅袅轻升。',
  category: 'small_prop',
  domain: 'culinary_tableware',
  craftTier: MASTER,
  tags: Object.freeze(['culinary', 'tableware', 'yellow_wine', 'ewer', 'tangerine_peel', 'tavern_brewing']),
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
    maxVertices: 36000,
    declaredVertices: 18000,
    maxDrawCalls: 3,
    declaredDrawCalls: 3,
    sharedMaterialKeys: Object.freeze(['glazed_ceramic', 'matte_voxel', 'translucent_crystal']),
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

export const fluidContainers = Object.freeze([
  Object.freeze({
    "id": "c7_tav_tangerine_peel_yellow_wine_vessel",
    "kind": "wine_vessel",
    "closedShell": true,
    "initialMass": 0,
    "capacityLiters": 3.267,
    "floorY": 0.039,
    "rimY": 0.184,
    "innerBoundsM": {
      "min": [
        -0.104,
        0.039,
        -0.069
      ],
      "max": [
        0.104,
        0.184,
        0.069
      ]
    },
    "fillPort": {
      "localPos": [
        0,
        0.184,
        0
      ],
      "normal": [
        0,
        1,
        0
      ],
      "radiusM": 0.059
    },
    "pourPort": {
      "localPos": [
        0.094,
        0.184,
        0
      ],
      "normal": [
        0.707,
        0.707,
        0
      ],
      "radiusM": 0.024
    }
  }),
]);
