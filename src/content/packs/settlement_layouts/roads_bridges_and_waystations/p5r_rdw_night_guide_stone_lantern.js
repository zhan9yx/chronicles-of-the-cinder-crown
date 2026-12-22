/**
 * @file src/content/packs/settlement_layouts/roads_bridges_and_waystations/p5r_rdw_night_guide_stone_lantern.js
 * Session 5 Phase 5 (Wave P5F17 / Seat neon02) standalone Part R relic module:
 * `c10_rdw_night_guide_stone_lantern` (`pack_c10_roads_bridges_and_waystations`).
 *
 * Night-Guide Carved Stone Lantern (`路引石灯柱`):
 * - Tall (~1.85m) mountain-pass & bridgehead carved bluestone guide lantern
 *   grounded strictly flush at y = 0 on a stepped octagonal plinth with roadside
 *   moss cushions (`stone_ashlar` + `foliage_moss`).
 * - Fluted octagonal stone shaft with mid-collar molding and a subtle carved
 *   front wayfarer mile-rune (`emissive_rune`), supporting a flared lotus-petal
 *   middle platform with bronze trim (`metallic_forged`).
 * - Four-sided stone firebox hollowed cleanly via `g.clear()` into true see-through
 *   pierced windows, housing a forged-bronze resin lamp dish (`metallic_forged`)
 *   and a warm windproof pine-resin flame (`emissive_glow`).
 * - Crowned by a wide sweeping bluestone umbrella roof with upturned eaves and
 *   a bronze-collared water-warding jewel finial (`hoju`).
 */

import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { grid, paint, finish, MASTER } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ASSET_ID = 'c10_rdw_night_guide_stone_lantern';
export const entryId = ASSET_ID;
export const PACK_ID = 'pack_c10_roads_bridges_and_waystations';
export const VOXEL_SIZE = 0.025;

const VS = VOXEL_SIZE;
const GRID_W = 42;
const GRID_H = 76;
const GRID_D = 42;

const CX = 21;
const CZ = 21;

export const spec = Object.freeze({
  id: ASSET_ID,
  name: '路引石灯柱',
  nameEn: 'Night-Guide Carved Stone Lantern',
  category: 'relic',
  subCategory: 'roadside_stone_lantern',
  voxelSizeMeters: VOXEL_SIZE,
  lightHeightMeters: 1.30,
});

export const furnishingMeta = Object.freeze({
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'lantern_front_tend',
      kind: 'pray_altar',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: 0, y: 0, z: 0.78 }),
        yawRad: Math.PI,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: 0, y: 0, z: 0.48 }),
        yawRad: Math.PI,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: 0, y: 0, z: 0.86 }),
        yawRad: 0,
      }),
    }),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'lantern_plinth_offering',
      kind: 'surface',
      socket: 'lantern_front_tend',
      at: Object.freeze([0, 0.25, 0.28]),
      rotation: Object.freeze([0, 0, 0, 1]),
      accepts: Object.freeze(['offering', 'incense', 'small_prop']),
      clearanceM: Object.freeze([0.24, 0.24, 0.18]),
    }),
  ]),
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

function octDist(dx, dz) {
  const ax = Math.abs(dx);
  const az = Math.abs(dz);
  return Math.max(ax, az, (ax + az) * 0.70710678);
}

/**
 * Stamps the stepped octagonal bluestone plinth, lotus collar, and fluted
 * octagonal shaft grounded strictly flush at gy = 0.
 */
function buildPlinthAndShaft(g, pal) {
  // 1. Stepped octagonal foundation & lotus pedestal (gy = 0..15)
  for (let y = 0; y <= 15; y += 1) {
    let rOut;
    if (y <= 3) rOut = 14.5;
    else if (y <= 5) rOut = 13.4;
    else if (y <= 9) rOut = 11.4;
    else if (y <= 12) rOut = 10.0 - (y - 10) * 0.85;
    else rOut = 7.8 - (y - 13) * 0.6;

    const span = Math.ceil(rOut) + 1;
    for (let dz = -span; dz <= span; dz += 1) {
      for (let dx = -span; dx <= span; dx += 1) {
        const ang = Math.atan2(dz, dx);
        const lotusRib = (y >= 10 && y <= 14) ? Math.abs(Math.sin(ang * 4)) * 0.7 : 0;
        const r = octDist(dx, dz);
        if (r > rOut + lotusRib) continue;

        const x = CX + dx;
        const z = CZ + dz;
        const isMoss =
          (y <= 5 && r >= rOut - 1.4 && hash3(x >> 1, y, z >> 1) > 0.56) ||
          (y === 10 && r >= rOut - 1.1 && hash3(x, y, z) > 0.72);
        let col;
        if (isMoss) {
          col = hash3(x, y, z) > 0.5 ? pal.mossBright(x, y, z) : pal.mossDeep(x, y, z);
        } else if (y === 0 || y === 4 || y === 9) {
          col = pal.stoneDark(x, y, z);
        } else {
          col = hash3(x, y, z) > 0.65 ? pal.stoneLight(x, y, z) : pal.stoneBase(x, y, z);
        }
        setSafe(g, x, y, z, col, isMoss ? 'foliage_moss' : 'stone_ashlar');
      }
    }
  }

  // 2. Fluted octagonal bluestone pillar shaft with mid-ring molding (gy = 16..38)
  for (let y = 16; y <= 38; y += 1) {
    const isMidRing = y >= 26 && y <= 28;
    const rOut = isMidRing ? 6.4 : 5.4;
    const span = Math.ceil(rOut) + 1;
    for (let dz = -span; dz <= span; dz += 1) {
      for (let dx = -span; dx <= span; dx += 1) {
        const r = octDist(dx, dz);
        if (r > rOut) continue;
        const x = CX + dx;
        const z = CZ + dz;
        const isRingEdge = isMidRing && (y === 26 || y === 28);
        const col = isRingEdge
          ? pal.stoneDark(x, y, z)
          : (hash3(x, y, z) > 0.68 ? pal.stoneLight(x, y, z) : pal.stoneBase(x, y, z));
        setSafe(g, x, y, z, col, 'stone_ashlar');
      }
    }
  }

  // Subtle carved wayfarer mile-marker rune inlaid on front +Z shaft face (gy = 19..24)
  const runeZ = CZ + 6;
  const runePts = [
    [0, 19], [0, 20], [0, 21], [0, 22], [0, 23], [0, 24],
    [-1, 22], [1, 22], [-1, 20], [1, 20],
  ];
  for (const [dx, y] of runePts) {
    setSafe(g, CX + dx, y, runeZ, pal.runeWarm(CX + dx, y, runeZ), 'emissive_rune');
  }

  // 3. Flared lotus-petal middle platform (Chudai, gy = 39..45)
  for (let y = 39; y <= 45; y += 1) {
    const t = (y - 39) / 6;
    const rOut = 6.2 + Math.pow(t, 0.85) * 6.0; // flares from 6.2 to 12.2
    const span = Math.ceil(rOut) + 1;
    for (let dz = -span; dz <= span; dz += 1) {
      for (let dx = -span; dx <= span; dx += 1) {
        const ang = Math.atan2(dz, dx);
        const petal = (y >= 41 && y <= 44) ? Math.abs(Math.sin(ang * 4)) * 0.65 : 0;
        const r = octDist(dx, dz);
        if (r > rOut + petal) continue;
        const x = CX + dx;
        const z = CZ + dz;
        if (y === 45 && r >= rOut - 1.0) {
          // Weathered bronze drip-collar trim around platform lip
          setSafe(g, x, y, z, pal.bronzeAged(x, y, z), 'metallic_forged');
        } else {
          const col = (y === 40 || petal < 0.2) ? pal.stoneDark(x, y, z) : pal.stoneBase(x, y, z);
          setSafe(g, x, y, z, col, 'stone_ashlar');
        }
      }
    }
  }
}

/**
 * Sculpts the four-sided pierced bluestone firebox hollowed cleanly via g.clear(),
 * housing a forged-bronze oil lamp dish and a warm windproof pine-resin flame.
 */
function buildPiercedFireboxAndFlame(g, pal) {
  const halfW = 8;

  // 1. Solid outer bluestone firebox shell (gy = 46..58)
  for (let y = 46; y <= 58; y += 1) {
    const isTrim = y === 46 || y === 47 || y === 57 || y === 58;
    const hw = isTrim ? halfW + 1 : halfW;
    for (let dz = -hw; dz <= hw; dz += 1) {
      for (let dx = -hw; dx <= hw; dx += 1) {
        // Chamfered square corners
        if (Math.abs(dx) + Math.abs(dz) > hw * 1.78) continue;
        const x = CX + dx;
        const z = CZ + dz;
        const col = isTrim ? pal.stoneDark(x, y, z) : pal.stoneBase(x, y, z);
        setSafe(g, x, y, z, col, 'stone_ashlar');
      }
    }
  }

  // 2. Carve true hollow interior chamber & four pierced windows via g.clear() (gy = 48..56)
  for (let y = 48; y <= 56; y += 1) {
    // Hollow inner fire chamber
    for (let dz = -5; dz <= 5; dz += 1) {
      for (let dx = -5; dx <= 5; dx += 1) {
        g.clear(CX + dx, y, CZ + dz);
      }
    }
    // Pierce four arched viewing windows through +/-X and +/-Z walls (leave corner pillars intact)
    const winHalf = y >= 55 ? 3 : 4;
    for (let w = -winHalf; w <= winHalf; w += 1) {
      for (let depth = -9; depth <= 9; depth += 1) {
        // Pierce along Z (front & back windows)
        g.clear(CX + w, y, CZ + depth);
        // Pierce along X (left & right windows)
        g.clear(CX + depth, y, CZ + w);
      }
    }
  }

  // Subtle warm-lit firebox ceiling reflection stone (gy = 57)
  for (let dz = -3; dz <= 3; dz += 1) {
    for (let dx = -3; dx <= 3; dx += 1) {
      if (Math.hypot(dx, dz) > 3.2) continue;
      setSafe(g, CX + dx, 57, CZ + dz, pal.flameAmber(CX + dx, 57, CZ + dz), 'emissive_glow');
    }
  }

  // 3. Forged-bronze windproof pine-resin lamp dish inside firebox (gy = 46..48)
  for (let y = 46; y <= 48; y += 1) {
    const rDish = y === 46 ? 3.2 : (y === 47 ? 4.0 : 4.2);
    const rIn = y === 48 ? 2.8 : -1;
    for (let dz = -4; dz <= 4; dz += 1) {
      for (let dx = -4; dx <= 4; dx += 1) {
        const r = Math.hypot(dx, dz);
        if (r > rDish || r < rIn) continue;
        const x = CX + dx;
        const z = CZ + dz;
        setSafe(g, x, y, z, y === 48 ? pal.bronzeBright(x, y, z) : pal.bronzeAged(x, y, z), 'metallic_forged');
      }
    }
  }

  // 4. Sculpted warm golden-amber pine-resin wick flame (gy = 48..55)
  for (let y = 48; y <= 55; y += 1) {
    const t = (y - 48) / 7;
    const rFlame = y === 48 ? 2.2 : (y <= 50 ? 2.5 : 2.5 * Math.pow(1 - (t - 0.25) / 0.75, 0.85));
    const span = Math.ceil(rFlame);
    for (let dz = -span; dz <= span; dz += 1) {
      for (let dx = -span; dx <= span; dx += 1) {
        const d = Math.hypot(dx, dz);
        if (d > rFlame) continue;
        const x = CX + dx;
        const z = CZ + dz;
        const isCore = d <= 1.0 && y >= 49 && y <= 52;
        const col = isCore
          ? pal.flameCore(x, y, z)
          : (y >= 53 ? pal.flameTip(x, y, z) : pal.flameAmber(x, y, z));
        setSafe(g, x, y, z, col, 'emissive_glow');
      }
    }
  }
}

/**
 * Sculpts the wide sweeping bluestone pagoda roof with upturned eaves (Kasa)
 * and the bronze-collared water-warding lotus jewel finial (Hoju).
 */
function buildSweepingRoofAndFinial(g, pal) {
  // 1. Wide sweeping stone umbrella roof with upturned corner eaves (gy = 59..68)
  for (let y = 59; y <= 68; y += 1) {
    const rise = y - 59; // 0..9
    const halfW = Math.round(16.5 - rise * 1.45);
    if (halfW < 2) continue;

    for (let dz = -halfW; dz <= halfW; dz += 1) {
      for (let dx = -halfW; dx <= halfW; dx += 1) {
        const ax = Math.abs(dx);
        const az = Math.abs(dz);
        // Slightly concave pagoda hip-roof silhouette
        const maxD = Math.max(ax, az);
        if (maxD > halfW) continue;

        const x = CX + dx;
        const z = CZ + dz;
        // Corner upturned eave flare on outer hip corners
        const isCornerHip = ax >= halfW - 2 && az >= halfW - 2;
        const yOff = (y <= 61 && isCornerHip) ? 2 : ((y <= 62 && (ax >= halfW - 3 && az >= halfW - 3)) ? 1 : 0);
        const ry = y + yOff;

        const isHipRidge = Math.abs(ax - az) <= 1 && maxD >= 3;
        const isMoss = y >= 61 && y <= 65 && !isHipRidge && hash3(x >> 1, y, z >> 1) > 0.72;
        let col;
        if (isMoss) {
          col = pal.mossBright(x, ry, z);
        } else if (isHipRidge || y === 59) {
          col = pal.stoneLight(x, ry, z);
        } else {
          col = hash3(x, ry, z) > 0.65 ? pal.stoneDark(x, ry, z) : pal.stoneBase(x, ry, z);
        }
        setSafe(g, x, ry, z, col, 'stone_ashlar');
      }
    }
  }

  // 2. Water-warding lotus jewel finial (Hoju) with bronze collar (gy = 69..74)
  for (let y = 69; y <= 74; y += 1) {
    const rFin = y === 69 ? 4.2 : (y === 70 ? 2.6 : (y === 71 ? 3.2 : (y === 72 ? 2.6 : (y === 73 ? 1.6 : 0.8))));
    const span = Math.ceil(rFin) + 1;
    for (let dz = -span; dz <= span; dz += 1) {
      for (let dx = -span; dx <= span; dx += 1) {
        if (Math.hypot(dx, dz) > rFin) continue;
        const x = CX + dx;
        const z = CZ + dz;
        if (y === 70 || y === 74) {
          setSafe(g, x, y, z, pal.bronzeBright(x, y, z), 'metallic_forged');
        } else {
          setSafe(g, x, y, z, y >= 71 ? pal.stoneLight(x, y, z) : pal.stoneBase(x, y, z), 'stone_ashlar');
        }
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
  const g = grid(GRID_W, GRID_H, GRID_D, VS);

  const pal = {
    stoneBase: paint('plaster', 0x69757d),
    stoneLight: paint('plaster', 0x8e9ba3),
    stoneDark: paint('plaster', 0x434d54),

    mossBright: paint('plaster', 0x4b7d3b),
    mossDeep: paint('plaster', 0x2c5224),

    bronzeBright: paint('metal', 0xc99a42),
    bronzeAged: paint('metal', 0x6e5630),

    flameCore: paint('glaze', 0xfff5c2),
    flameAmber: paint('glaze', 0xff9d26),
    flameTip: paint('glaze', 0xff5912),
    runeWarm: paint('glaze', 0xffaa33),
  };

  // 1. Stepped octagonal bluestone plinth, lotus base, fluted shaft & middle platform
  buildPlinthAndShaft(g, pal);

  // 2. Four-sided pierced bluestone firebox with bronze lamp dish & pine-resin flame
  buildPiercedFireboxAndFlame(g, pal);

  // 3. Wide sweeping stone pagoda roof with upturned eaves & water-warding jewel finial
  buildSweepingRoofAndFinial(g, pal);

  const handle = finish(id, g, { ...ctx, lod: lodLevel, lodLevel }, {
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
  min: Object.freeze({ x: -0.4375, y: 0, z: -0.4375 }),
  max: Object.freeze({ x: 0.4375, y: 1.875, z: 0.4375 }),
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
    tag: 'relic_lantern',
    bounds: DEFAULT_BOUNDS,
  }),
]);

export const ASSET_ENTRY = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  id: ASSET_ID,
  itemId: ASSET_ID,
  entryId: ASSET_ID,
  packId: PACK_ID,
  name: '路引石灯柱',
  nameEn: 'Night-Guide Carved Stone Lantern',
  lore: '夜雾山道与桥头常见的青石高座路引灯柱，八角莲纹台座托起刻符石柱，四面镂空透窗火袋内以青铜灯皿燃防风松脂暖焰，顶覆翘角石笠与铜箍避水宝珠。',
  category: 'relic',
  domain: 'roads_bridges_and_waystations',
  craftTier: MASTER,
  tags: Object.freeze(['relic', 'stone_lantern', 'waymarker', 'roadside', 'night_guide']),
  units: CANONICAL_UNITS.length,
  upAxis: CANONICAL_COORDINATES.up,
  forwardAxis: CANONICAL_COORDINATES.characterForward,
  pivotOrigin: CANONICAL_COORDINATES.assetPivotOrigin,
  pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
  bounds: DEFAULT_BOUNDS,
  colliders: COLLIDERS,
  budget: Object.freeze({
    category: 'relic',
    geometryMode: 'greedy_micro_voxel',
    maxPrimitives: 64,
    declaredPrimitives: 4,
    maxVertices: 45000,
    declaredVertices: 26000,
    maxDrawCalls: 4,
    declaredDrawCalls: 4,
    sharedMaterialKeys: Object.freeze(['stone_ashlar', 'foliage_moss', 'metallic_forged', 'emissive_glow', 'emissive_rune']),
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
