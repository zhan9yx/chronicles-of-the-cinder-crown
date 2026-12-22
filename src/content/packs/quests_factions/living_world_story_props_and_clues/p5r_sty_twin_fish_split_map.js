/**
 * @file src/content/packs/quests_factions/living_world_story_props_and_clues/p5r_sty_twin_fish_split_map.js
 * Session 5 Phase 5 (Wave P5F22 / Seat neon02) standalone Part R relic module:
 * `c11_sty_twin_fish_split_map` (`pack_c11_living_world_story_props_and_clues`).
 *
 * Jade Twin-Fish Interlocking Split Map (双鱼拼合图):
 * - Low chamfered dark-rosewood scholar's table tray grounded strictly flush at
 *   y = 0 (`wood_rosewood`).
 * - Two aged sheepskin parchment map fragments laid edge-to-edge with a crisp
 *   interlocking zigzag tear seam carved via `g.clear()`, flanked by curled scroll
 *   edges hollowed through their cores (`g.clear()`) and tipped with forged-bronze
 *   scroll-rod end caps (`metallic_forged`).
 * - Rich hand-inked cartography in layered matte tones (`parchment_aged`): a winding
 *   indigo river bridging seamlessly across the split seam into a sepia mountain
 *   valley, where a vermilion ancestral seal marks the hidden stone genealogy vault.
 * - Centered across the tear seam sits an interlocking celadon-jade twin-fish clasp
 *   sculpted in dual jade finishes (`translucent_crystal` & `glazed_ceramic`) with
 *   a gold-bronze locking pin, accompanied by forged-bronze corner paperweights
 *   (`metallic_forged`) holding the parchment flat.
 */

import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { grid, paint, finish, MASTER } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ASSET_ID = 'c11_sty_twin_fish_split_map';
export const entryId = ASSET_ID;
export const PACK_ID = 'pack_c11_living_world_story_props_and_clues';
export const VOXEL_SIZE = 0.006;

const VS = VOXEL_SIZE;
const GRID_W = 62;
const GRID_H = 16;
const GRID_D = 42;

const CX = 31;
const CZ = 20;

export const spec = Object.freeze({
  id: ASSET_ID,
  name: '双鱼拼合图',
  nameEn: 'Jade Twin-Fish Interlocking Split Map',
  category: 'relic',
  subCategory: 'story_genealogy_clue',
  voxelSizeMeters: VOXEL_SIZE,
  clueType: 'twin_fish_split_map',
});

export const furnishingMeta = Object.freeze({
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'map_clue_inspect',
      kind: 'inspect_clue',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: 0, y: 0, z: 0.42 }),
        yawRad: Math.PI,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: 0, y: 0, z: 0.24 }),
        yawRad: Math.PI,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: 0, y: 0, z: 0.48 }),
        yawRad: 0,
      }),
    }),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'twin_fish_clasp_clue',
      kind: 'clue',
      socket: 'map_clue_inspect',
      at: Object.freeze([0, 0.03, 0]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'valley_vault_marker',
      kind: 'text',
      socket: 'map_clue_inspect',
      at: Object.freeze([0.09, 0.02, -0.04]),
      rotation: Object.freeze([0, 0, 0, 1]),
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
  const ix = Math.round(x);
  const iy = Math.round(y);
  const iz = Math.round(z);
  if (ix < 0 || ix >= GRID_W || iy < 0 || iy >= GRID_H || iz < 0 || iz >= GRID_D) return;
  if (col != null && col !== 0) {
    g.set(ix, iy, iz, col, mat);
  }
}

function clearSafe(g, x, y, z) {
  const ix = Math.round(x);
  const iy = Math.round(y);
  const iz = Math.round(z);
  if (ix < 0 || ix >= GRID_W || iy < 0 || iy >= GRID_H || iz < 0 || iz >= GRID_D) return;
  g.clear(ix, iy, iz);
}

/**
 * Deterministic zigzag split seam X coordinate as a function of Z.
 */
function seamX(z) {
  const zig = ((z % 6) < 3 ? (z % 3) : (3 - (z % 3))) - 1;
  return CX + zig;
}

/**
 * Builds the slender chamfered dark-rosewood scholar's map tray strictly flush at y = 0.
 */
function buildRosewoodTray(g, pal) {
  const xMin = 2;
  const xMax = 59;
  const zMin = 3;
  const zMax = 38;

  for (let y = 0; y <= 1; y += 1) {
    for (let x = xMin; x <= xMax; x += 1) {
      for (let z = zMin; z <= zMax; z += 1) {
        const corner = Math.min(x - xMin, xMax - x) + Math.min(z - zMin, zMax - z);
        if (corner < 2) continue;

        const isFrame = x <= xMin + 1 || x >= xMax - 1 || z <= zMin + 1 || z >= zMax - 1 || corner <= 3;
        const painter = y === 0
          ? pal.rosewoodDark
          : isFrame
            ? pal.rosewoodWarm
            : pal.rosewoodMid;
        setSafe(g, x, y, z, painter(x, y, z), 'wood_rosewood');
      }
    }
  }
}

/**
 * Builds the two interlocking aged sheepskin parchment map halves with hollow
 * scrolled side ends (`g.clear()`), a crisp zigzag center split (`g.clear()`),
 * and hand-inked river, mountain valley, compass rose, and vermilion vault seal.
 */
function buildSplitParchmentMap(g, pal) {
  const xL = 8;
  const xR = 53;
  const zT = 6;
  const zB = 35;

  // 1. Flat parchment body (y = 2) with weathered organic borders and ink cartography
  for (let x = xL; x <= xR; x += 1) {
    for (let z = zT; z <= zB; z += 1) {
      // Slight organic wear along top & bottom parchment borders
      const edgeNoise = Math.round(Math.sin(x * 0.45) * 0.6);
      if (z < zT + Math.max(0, edgeNoise) || z > zB - Math.max(0, -edgeNoise)) continue;

      const isBorder = z <= zT + 1 || z >= zB - 1 || x <= xL + 1 || x >= xR - 1;
      const sx = seamX(z);
      const nearSeam = Math.abs(x - sx) <= 1;
      const h = hash3(x, 2, z);

      // Winding river centerline curving from lower-left (11, 29) across center (31, 20)
      // up into the hidden valley terminus (46, 13)
      const riverZ = 20 - (x - 31) * 0.36 + Math.sin((x - 10) * 0.22) * 3.1;
      const onRiver = x >= 11 && x <= 46 && Math.abs(z - riverZ) <= 1.05;

      // Mountain ridge chevrons framing the upper-right hidden valley around (46, 13)
      const inMountainArc = (
        (x >= 38 && x <= 51 && z >= 8 && z <= 11 && ((x + z) % 3 === 0))
        || (x >= 48 && x <= 51 && z >= 11 && z <= 21 && ((x + z) % 2 === 0))
        || (x >= 39 && x <= 48 && z >= 18 && z <= 21 && ((x - z + 40) % 3 === 0))
        || (x >= 13 && x <= 23 && z >= 9 && z <= 13 && ((x + z) % 3 === 0))
      );

      // Vermilion ancestral stone-vault seal at river's end (46, 13..15)
      const distVault = Math.hypot(x - 46, z - 14);
      const onVaultSeal = distVault <= 2.25;
      const onVaultDoor = x === 46 && (z === 14 || z === 15);

      // Ink compass rose on lower-left quadrant (16, 29)
      const cdx = x - 16;
      const cdz = z - 29;
      const onCompass = (Math.abs(cdx) <= 3 && cdz === 0) || (Math.abs(cdz) <= 3 && cdx === 0);

      // Delicate dashed trade/escape trail leading toward the valley
      const trailZ = 27 - (x - 20) * 0.42;
      const onTrail = x >= 20 && x <= 42 && Math.abs(z - trailZ) <= 0.5 && (x % 2 === 0);

      let painter = pal.parchmentBase;
      if (onVaultDoor) {
        painter = pal.inkCharcoal;
      } else if (onVaultSeal) {
        painter = distVault < 1.3 ? pal.vermilionBright : pal.vermilionDeep;
      } else if (onRiver) {
        painter = Math.abs(z - riverZ) < 0.45 ? pal.riverDeep : pal.riverTeal;
      } else if (inMountainArc) {
        painter = pal.mountainSepia;
      } else if (onCompass) {
        painter = (cdx === 0 && cdz < 0) ? pal.vermilionDeep : pal.inkSepia;
      } else if (onTrail) {
        painter = pal.inkSepia;
      } else if (nearSeam) {
        painter = pal.parchmentEdge;
      } else if (isBorder) {
        painter = h > 0.5 ? pal.parchmentEdge : pal.parchmentAged;
      } else if (h > 0.86) {
        painter = pal.parchmentLight;
      } else if (h < 0.16) {
        painter = pal.parchmentAged;
      }

      setSafe(g, x, 2, z, painter(x, 2, z), 'parchment_aged');
    }
  }

  // 2. Carve the crisp zigzag interlocking tear seam via g.clear()
  for (let z = zT; z <= zB; z += 1) {
    const sx = seamX(z);
    clearSafe(g, sx, 2, z);
  }

  // 3. Curled hollow parchment scroll cylinders along left (x = 6..8) & right (x = 53..55) edges
  const scrollXs = [7, 54];
  for (const scx of scrollXs) {
    for (let z = zT + 1; z <= zB - 1; z += 1) {
      for (let dx = -1; dx <= 1; dx += 1) {
        for (let y = 2; y <= 5; y += 1) {
          // Cylindrical wall around hollow core (dx === 0 && (y === 3 || y === 4))
          if (Math.abs(dx) === 1 && (y === 2 || y === 5)) continue;
          const x = scx + dx;
          const isOuter = y === 5 || (scx === 7 ? dx === -1 : dx === 1);
          const p = isOuter ? pal.parchmentAged : pal.parchmentEdge;
          setSafe(g, x, y, z, p(x, y, z), 'parchment_aged');
        }
      }
      // Hollow out the scroll core explicitly via g.clear()
      clearSafe(g, scx, 3, z);
      clearSafe(g, scx, 4, z);
    }

    // Forged-bronze scroll-rod end caps at top (z = zT) and bottom (z = zB) of each roll
    for (const endZ of [zT, zB]) {
      for (let dx = -1; dx <= 1; dx += 1) {
        for (let y = 3; y <= 4; y += 1) {
          const p = dx === 0 ? pal.bronzeBright : pal.bronzeAged;
          setSafe(g, scx + dx, y, endZ, p(scx + dx, y, endZ), 'metallic_forged');
        }
      }
      setSafe(g, scx, 3, endZ + (endZ === zT ? -1 : 1), pal.bronzeGold(scx, 3, endZ), 'metallic_forged');
    }
  }
}

/**
 * Sculpts the interlocking celadon-jade twin-fish clasp centered right across
 * the zigzag split seam, using translucent pale celadon (`translucent_crystal`)
 * for the upper-left fish and deep emerald celadon (`glazed_ceramic`) for the
 * lower-right fish, bound by a forged-bronze locking pin (`metallic_forged`).
 */
function buildJadeTwinFishClasp(g, pal) {
  const rOuter = 5.4;

  // Base carved bronze backing plate bridging the two parchment halves under the jade
  for (let dx = -4; dx <= 4; dx += 1) {
    for (let dz = -4; dz <= 4; dz += 1) {
      if (Math.hypot(dx, dz) <= 4.1) {
        setSafe(g, CX + dx, 2, CZ + dz, pal.bronzeAged(CX + dx, 2, CZ + dz), 'metallic_forged');
      }
    }
  }

  // Twin interlocking arched jade fish (y = 3..4, raised sculpted crest at y = 5)
  for (let dx = -6; dx <= 6; dx += 1) {
    for (let dz = -6; dz <= 6; dz += 1) {
      const r = Math.hypot(dx, dz);
      if (r > rOuter || r < 0.9) continue;

      const x = CX + dx;
      const z = CZ + dz;

      // Classic S-curve yin-yang division separating the two interlocking fish halves
      const sCurve = Math.sin((dz / rOuter) * Math.PI) * 1.9;
      const delta = dx - sCurve;

      // Crisp narrow interlocking groove between the two jade fish
      if (Math.abs(delta) < 0.42 && r > 1.3) {
        clearSafe(g, x, 3, z);
        clearSafe(g, x, 4, z);
        continue;
      }

      const isLightFish = delta < 0;
      const mat = isLightFish ? 'translucent_crystal' : 'glazed_ceramic';
      const pBody = isLightFish ? pal.jadePale : pal.jadeDeep;
      const pRidge = isLightFish ? pal.jadeBright : pal.jadeEmerald;

      setSafe(g, x, 3, z, pBody(x, 3, z), mat);
      if (r <= rOuter - 0.8 && Math.abs(delta) >= 0.7) {
        setSafe(g, x, 4, z, pRidge(x, 4, z), mat);
      }
      if (r >= 2.0 && r <= 3.8 && Math.abs(delta) >= 1.3) {
        setSafe(g, x, 5, z, pRidge(x, 5, z), mat);
      }
    }
  }

  // Carved fanned tail fins extending slightly at top-right and bottom-left of the clasp
  const tailFins = [
    [CX + 5, 3, CZ - 3, 'translucent_crystal', pal.jadePale],
    [CX + 6, 3, CZ - 2, 'translucent_crystal', pal.jadeBright],
    [CX - 5, 3, CZ + 3, 'glazed_ceramic', pal.jadeDeep],
    [CX - 6, 3, CZ + 2, 'glazed_ceramic', pal.jadeEmerald],
  ];
  for (const [tx, ty, tz, tMat, tPainter] of tailFins) {
    setSafe(g, tx, ty, tz, tPainter(tx, ty, tz), tMat);
  }

  // Twin gold-bronze fish eyes & central interlocking bronze clasp pin
  setSafe(g, CX - 2, 5, CZ - 2, pal.bronzeGold(CX - 2, 5, CZ - 2), 'metallic_forged');
  setSafe(g, CX + 2, 5, CZ + 2, pal.bronzeGold(CX + 2, 5, CZ + 2), 'metallic_forged');

  for (let y = 3; y <= 5; y += 1) {
    setSafe(g, CX, y, CZ, pal.bronzeGold(CX, y, CZ), 'metallic_forged');
  }
}

/**
 * Builds the four forged-bronze corner paperweights (`压角铜镇纸`) pinning down
 * the corners of both parchment map halves.
 */
function buildBronzePaperweights(g, pal) {
  // 1. Upper-left slender engraved bronze bar paperweight (x = 12..19, z = 8..9, y = 3..4)
  for (let x = 12; x <= 19; x += 1) {
    for (let z = 8; z <= 9; z += 1) {
      setSafe(g, x, 3, z, pal.bronzeMid(x, 3, z), 'metallic_forged');
      if (x >= 13 && x <= 18) {
        const p = (x === 15 || x === 16) ? pal.bronzeGold : pal.bronzeBright;
        setSafe(g, x, 4, z, p(x, 4, z), 'metallic_forged');
      }
    }
  }
  setSafe(g, 15, 5, 8, pal.bronzeGold(15, 5, 8), 'metallic_forged');
  setSafe(g, 16, 5, 9, pal.bronzeGold(16, 5, 9), 'metallic_forged');

  // 2. Lower-right slender engraved bronze bar paperweight (x = 42..49, z = 31..32, y = 3..4)
  for (let x = 42; x <= 49; x += 1) {
    for (let z = 31; z <= 32; z += 1) {
      setSafe(g, x, 3, z, pal.bronzeMid(x, 3, z), 'metallic_forged');
      if (x >= 43 && x <= 48) {
        const p = (x === 45 || x === 46) ? pal.bronzeGold : pal.bronzeBright;
        setSafe(g, x, 4, z, p(x, 4, z), 'metallic_forged');
      }
    }
  }
  setSafe(g, 45, 5, 31, pal.bronzeGold(45, 5, 31), 'metallic_forged');
  setSafe(g, 46, 5, 32, pal.bronzeGold(46, 5, 32), 'metallic_forged');

  // 3. Two smaller octagonal bronze stud paperweights at lower-left (11, 33) & upper-right (50, 8)
  const studs = [
    [11, 32],
    [50, 8],
  ];
  for (const [sx, sz] of studs) {
    for (let dx = -1; dx <= 1; dx += 1) {
      for (let dz = -1; dz <= 1; dz += 1) {
        setSafe(g, sx + dx, 3, sz + dz, pal.bronzeAged(sx + dx, 3, sz + dz), 'metallic_forged');
        if (Math.abs(dx) + Math.abs(dz) <= 1) {
          setSafe(g, sx + dx, 4, sz + dz, pal.bronzeBright(sx + dx, 4, sz + dz), 'metallic_forged');
        }
      }
    }
    setSafe(g, sx, 5, sz, pal.bronzeGold(sx, 5, sz), 'metallic_forged');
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
    rosewoodDark: paint('timber', 0x261712),
    rosewoodMid: paint('timber', 0x382219),
    rosewoodWarm: paint('timber', 0x4d2f22),

    parchmentLight: paint('plaster', 0xebdcb8),
    parchmentBase: paint('plaster', 0xdcc99e),
    parchmentAged: paint('plaster', 0xc2ab7e),
    parchmentEdge: paint('plaster', 0x998057),

    riverTeal: paint('plaster', 0x3b6e7a),
    riverDeep: paint('plaster', 0x244954),
    mountainSepia: paint('plaster', 0x6b533b),
    inkSepia: paint('plaster', 0x4e3b2a),
    inkCharcoal: paint('plaster', 0x26211d),
    vermilionDeep: paint('plaster', 0x9e2a24),
    vermilionBright: paint('plaster', 0xcc3b32),

    jadePale: paint('glaze', 0x8ad4b8),
    jadeBright: paint('glaze', 0xb6edd6),
    jadeDeep: paint('glaze', 0x2e8268),
    jadeEmerald: paint('glaze', 0x46a686),

    bronzeAged: paint('metal', 0x6e5328),
    bronzeMid: paint('metal', 0x987436),
    bronzeBright: paint('metal', 0xc29848),
    bronzeGold: paint('metal', 0xe0b85c),
  };

  buildRosewoodTray(g, pal);
  buildSplitParchmentMap(g, pal);
  buildJadeTwinFishClasp(g, pal);
  buildBronzePaperweights(g, pal);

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
  min: Object.freeze({ x: -0.174, y: 0, z: -0.108 }),
  max: Object.freeze({ x: 0.174, y: 0.042, z: 0.108 }),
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
    tag: 'relic_clue',
    bounds: DEFAULT_BOUNDS,
  }),
]);

export const ASSET_ENTRY = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  id: ASSET_ID,
  itemId: ASSET_ID,
  entryId: ASSET_ID,
  packId: PACK_ID,
  name: '双鱼拼合图',
  nameEn: 'Jade Twin-Fish Interlocking Split Map',
  lore: '两张锯齿吻合的古羊皮残图平展于暗红木托盘之上，四角压着铭纹铜镇纸，中央以青玉双鱼扣严丝合缝地拼合；靛青墨线绘就的河道跨过裂口延伸至山谷尽头，朱砂石室印记标出先辈避乱封存族谱之所。',
  category: 'relic',
  domain: 'living_world_story_props_and_clues',
  craftTier: MASTER,
  tags: Object.freeze(['relic', 'story_clue', 'split_map', 'jade_twin_fish', 'parchment', 'genealogy']),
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
    declaredVertices: 16000,
    maxDrawCalls: 4,
    declaredDrawCalls: 4,
    sharedMaterialKeys: Object.freeze(['wood_rosewood', 'parchment_aged', 'metallic_forged', 'translucent_crystal', 'glazed_ceramic']),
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
