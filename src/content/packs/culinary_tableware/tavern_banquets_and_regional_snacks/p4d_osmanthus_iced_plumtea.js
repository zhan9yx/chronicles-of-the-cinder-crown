/**
 * @file src/content/packs/culinary_tableware/tavern_banquets_and_regional_snacks/p4d_osmanthus_iced_plumtea.js
 * Session 5 Phase 4 (Wave P4F16 / Seat neon04) standalone culinary tableware module:
 * `c11_snk_osmanthus_iced_plumtea` (pack_c11_tavern_banquets_and_regional_snacks).
 *
 * Osmanthus Iced Plum Tea (桂花冰镇酸梅汤):
 * - Woven bamboo coaster strictly grounded at y = 0 (`matte_voxel`), holding a
 *   faceted glass tumbler (`translucent_crystal`) finished with a celadon-glazed
 *   ceramic rim (`glazed_ceramic`), filled with deep amber-crimson smoked plum
 *   tea and floating translucent ice cubes (`translucent_crystal`), scattered
 *   with golden osmanthus blossoms on the liquid surface (`matte_voxel`),
 *   accompanied by a small celadon ceramic spoon resting on the coaster
 *   (`glazed_ceramic`) and two dried smoked plums beside the coaster at y = 0.
 */

import { grid, paint, finish, MASTER } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';

export const ASSET_ID = 'c11_snk_osmanthus_iced_plumtea';
export const entryId = ASSET_ID;
export const PACK_ID = 'pack_c11_tavern_banquets_and_regional_snacks';
export const VOXEL_SIZE = 0.005;

const VS = VOXEL_SIZE;
const GRID_W = 46;
const GRID_H = 42;
const GRID_D = 42;
const CUP_CX = 18;
const CUP_CZ = 21;

export const spec = Object.freeze({
  id: ASSET_ID,
  name: '桂花冰镇酸梅汤',
  category: 'small_prop',
  subCategory: 'culinary_beverage',
  voxelSizeMeters: VOXEL_SIZE,
  thermal: Object.freeze({ state: 'chilled', foodSurfaceY: 0.145 }),
  serving: Object.freeze({ portions: 1, style: 'iced_tea_tumbler' }),
});

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['beverage', 'plum_tea', 'osmanthus', 'tumbler', 'coaster', 'small_prop']),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.22, 0.18, 0.18]),
      }),
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.22, 0.18, 0.18]),
      }),
    ]),
  }),
});

export const furnishingMeta = Object.freeze({
  interactionSockets: Object.freeze([]),
});

export const kineticParts = Object.freeze([]);

function hash3D(x, y, z, seed) {
  let h = ((x * 374761393) ^ (y * 668265263) ^ (z * 2147483647) ^ (seed * 1442695041)) >>> 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function roundedRectSDF(x, z, cx, cz, halfX, halfZ, cornerR) {
  const qx = Math.max(0, Math.abs(x - cx) - (halfX - cornerR));
  const qz = Math.max(0, Math.abs(z - cz) - (halfZ - cornerR));
  return Math.hypot(qx, qz) - cornerR;
}

/**
 * Downsamples a full-resolution voxel grid by 2x along all three axes into a
 * half-resolution grid preserving dominant material channel and color hex.
 */
function downsampleGrid2x(src) {
  const dw = Math.ceil(src.dimX / 2);
  const dh = Math.ceil(src.dimY / 2);
  const dd = Math.ceil(src.dimZ / 2);
  const dg = grid(dw, dh, dd, src.voxelSizeMeters * 2);

  for (let dy = 0; dy < dh; dy += 1) {
    const sy0 = dy * 2;
    for (let dz = 0; dz < dd; dz += 1) {
      const sz0 = dz * 2;
      for (let dx = 0; dx < dw; dx += 1) {
        const sx0 = dx * 2;
        let chosenHex = 0;
        let chosenMatKey = 1;
        let bestScore = -1;

        for (let oy = 0; oy < 2; oy += 1) {
          const sy = sy0 + oy;
          if (sy >= src.dimY) continue;
          for (let oz = 0; oz < 2; oz += 1) {
            const sz = sz0 + oz;
            if (sz >= src.dimZ) continue;
            for (let ox = 0; ox < 2; ox += 1) {
              const sx = sx0 + ox;
              if (sx >= src.dimX) continue;
              const cell = src.get(sx, sy, sz);
              if (!cell) continue;
              const hex = cell & 0xffffff;
              if (!hex) continue;
              const matId = cell >>> 24;
              const matKey = src.materialKeys[matId] || 1;
              // Prefer ground-contact voxels at dy = 0 and upper visible voxels otherwise
              const isPaleGlass = matKey === 'translucent_crystal' && ((hex >> 8) & 0xff) > 0x98;
              const shellBonus = (dy >= 2 && dy <= 15 && isPaleGlass) ? 6 : 0;
              const score = (dy === 0 ? (2 - oy) : (oy + 1)) + shellBonus;
              if (score > bestScore) {
                bestScore = score;
                chosenHex = hex;
                chosenMatKey = matKey;
              }
            }
          }
        }

        if (chosenHex) {
          dg.set(dx, dy, dz, chosenHex, chosenMatKey);
        }
      }
    }
  }
  return dg;
}

/**
 * Stamps the woven bamboo coaster strictly grounded at gy = 0 (`matte_voxel`).
 */
function buildBambooCoaster(g, pal) {
  const cx = 20;
  const cz = 21;
  for (let y = 0; y <= 2; y += 1) {
    const hx = y === 0 ? 15.0 : 15.8;
    const hz = y === 0 ? 14.0 : 14.8;
    for (let z = 5; z <= 37; z += 1) {
      for (let x = 3; x <= 37; x += 1) {
        const d = roundedRectSDF(x, z, cx, cz, hx, hz, 4.0);
        if (d > 0) continue;

        const isBorder = d >= -1.5;
        let col;
        if (y === 0 || isBorder) {
          col = pal.bambooDark(x, y, z);
        } else {
          // Woven bamboo slat basket pattern
          const slat = ((Math.floor(x / 2) + Math.floor(z / 2)) % 2 === 0);
          const isNode = (x % 7 === 0 && slat) || (z % 7 === 0 && !slat);
          if (isNode) col = pal.bambooNode(x, y, z);
          else col = slat ? pal.bambooLight(x, y, z) : pal.bambooMid(x, y, z);
        }
        g.set(x, y, z, col);
      }
    }
  }
}

/**
 * Computes outer and inner radius of the celadon-rimmed glass tumbler at height gy.
 */
function tumblerRadii(gy, ang) {
  const t = Math.min(1, Math.max(0, (gy - 3) / 31));
  const baseOut = 8.4 + t * 2.1;
  const facet = gy >= 7 && gy <= 31 ? 0.28 * Math.cos(ang * 10) : 0;
  const rOut = baseOut + facet;
  const rIn = gy <= 6 ? -1 : baseOut - 1.35;
  return { rOut, rIn };
}

/**
 * Stamps the celadon-rimmed glass tumbler (`translucent_crystal` + `glazed_ceramic`),
 * deep amber-crimson smoked plum tea, floating ice cubes, and golden osmanthus
 * blossoms scattered across the liquid surface.
 */
function buildTumblerAndPlumTea(g, pal) {
  // 1. Tumbler glass shell, celadon ceramic rim collar, and smoked plum tea
  for (let y = 3; y <= 34; y += 1) {
    for (let z = CUP_CZ - 12; z <= CUP_CZ + 12; z += 1) {
      for (let x = CUP_CX - 12; x <= CUP_CX + 12; x += 1) {
        const dx = x - CUP_CX;
        const dz = z - CUP_CZ;
        const r = Math.hypot(dx, dz);
        const ang = Math.atan2(dz, dx);
        const { rOut, rIn } = tumblerRadii(y, ang);
        if (r > rOut) continue;

        if (y >= 32 && r >= rIn - 0.15) {
          // Celadon-glazed ceramic rim collar (`glazed_ceramic`)
          const isTopEdge = y === 34 && r >= rOut - 0.9;
          const col = isTopEdge
            ? pal.celadonRim(x, y, z)
            : (y === 34 ? pal.celadonLight(x, y, z) : pal.celadonMid(x, y, z));
          g.set(x, y, z, col, 'glazed_ceramic');
        } else if (rIn < 0 || r >= rIn) {
          // Translucent crystal tumbler body & heavy glass base
          const isRidge = Math.cos(ang * 10) > 0.4;
          const col = y <= 6
            ? pal.glassBase(x, y, z)
            : (isRidge ? pal.glassHighlight(x, y, z) : pal.glassClear(x, y, z));
          g.set(x, y, z, col, 'translucent_crystal');
        } else if (y >= 7 && y <= 28) {
          // Deep amber-crimson smoked plum tea (`translucent_crystal`)
          let col;
          if (y <= 13) col = pal.teaDeep(x, y, z);
          else if (y <= 23) col = pal.teaRuby(x, y, z);
          else col = pal.teaAmber(x, y, z);
          g.set(x, y, z, col, 'translucent_crystal');
        }
      }
    }
  }

  // 2. Three tilted translucent ice cubes bobbing at the top of the plum tea
  const cubes = [
    { cx: CUP_CX - 2.8, cy: 27.5, cz: CUP_CZ - 2.4, half: 2.2, yaw: 0.42, pitch: 0.24 },
    { cx: CUP_CX + 3.0, cy: 28.2, cz: CUP_CZ + 1.8, half: 2.1, yaw: -0.55, pitch: -0.20 },
    { cx: CUP_CX - 0.4, cy: 26.8, cz: CUP_CZ + 3.4, half: 2.0, yaw: 0.88, pitch: 0.26 },
  ];

  for (const c of cubes) {
    const cosY = Math.cos(c.yaw);
    const sinY = Math.sin(c.yaw);
    const cosP = Math.cos(c.pitch);
    const sinP = Math.sin(c.pitch);
    const ir = Math.ceil(c.half) + 1;

    for (let dy = -ir; dy <= ir; dy += 1) {
      for (let dz = -ir; dz <= ir; dz += 1) {
        for (let dx = -ir; dx <= ir; dx += 1) {
          const rx = dx * cosY + dz * sinY;
          const rz0 = -dx * sinY + dz * cosY;
          const ry = dy * cosP - rz0 * sinP;
          const rz = dy * sinP + rz0 * cosP;
          const maxAxis = Math.max(Math.abs(rx), Math.abs(ry), Math.abs(rz));
          if (maxAxis > c.half) continue;

          const gx = Math.round(c.cx + dx);
          const gy = Math.round(c.cy + dy);
          const gz = Math.round(c.cz + dz);
          if (gy < 12 || gy > 31) continue;
          const { rIn } = tumblerRadii(gy, Math.atan2(gz - CUP_CZ, gx - CUP_CX));
          if (Math.hypot(gx - CUP_CX, gz - CUP_CZ) >= rIn - 0.15) continue;

          const isEdge = maxAxis >= c.half - 0.55;
          g.set(gx, gy, gz, isEdge ? pal.iceEdge(gx, gy, gz) : pal.iceCore(gx, gy, gz), 'translucent_crystal');
        }
      }
    }
  }

  // 3. Golden osmanthus blossoms scattered on the tea surface & ice (`matte_voxel`)
  const blossoms = [
    [CUP_CX + 1, 29, CUP_CZ - 4],
    [CUP_CX - 4, 29, CUP_CZ + 1],
    [CUP_CX + 4, 29, CUP_CZ - 1],
    [CUP_CX - 1, 29, CUP_CZ + 5],
    [CUP_CX + 2, 29, CUP_CZ + 4],
    [CUP_CX - 5, 29, CUP_CZ - 2],
    [CUP_CX + 5, 29, CUP_CZ + 2],
    [CUP_CX - 2, 30, CUP_CZ - 2],
    [CUP_CX + 3, 31, CUP_CZ + 2],
    [CUP_CX, 29, CUP_CZ],
    [CUP_CX - 3, 29, CUP_CZ + 4],
    [CUP_CX + 2, 29, CUP_CZ - 5],
  ];
  for (let i = 0; i < blossoms.length; i += 1) {
    const [bx, by, bz] = blossoms[i];
    const col = i % 3 === 0
      ? pal.osmanthusGold(bx, by, bz)
      : (i % 3 === 1 ? pal.osmanthusOrange(bx, by, bz) : pal.osmanthusPale(bx, by, bz));
    g.set(bx, by, bz, col);
    // Tiny second petal voxel for recognizable blossom cluster
    if (i % 2 === 0 && bx + 1 < GRID_W - 2) {
      g.set(bx + 1, by, bz, pal.osmanthusGold(bx + 1, by, bz));
    }
  }
}

/**
 * Stamps a small celadon ceramic tasting spoon resting on the right edge of
 * the bamboo coaster (`glazed_ceramic`).
 */
function buildCeramicSpoon(g, pal) {
  const sx = 31;
  // Spoon bowl at z = 25..31, gy = 3..4
  for (let z = 24; z <= 32; z += 1) {
    for (let x = sx - 3; x <= sx + 3; x += 1) {
      const ell = Math.hypot((x - sx) / 2.6, (z - 28) / 3.8);
      if (ell > 1.0) continue;
      if (ell >= 0.58) {
        g.set(x, 4, z, pal.celadonLight(x, 4, z), 'glazed_ceramic');
        g.set(x, 3, z, pal.celadonMid(x, 3, z), 'glazed_ceramic');
      } else {
        g.set(x, 3, z, pal.celadonLight(x, 3, z), 'glazed_ceramic');
      }
    }
  }

  // Slender curved ceramic handle running along z = 11..24, rising gently toward tip
  for (let z = 11; z <= 24; z += 1) {
    const t = (24 - z) / 13;
    const hy = Math.round(3.4 + t * 2.4);
    const halfW = z <= 13 ? 1 : 0;
    for (let dx = -halfW; dx <= halfW; dx += 1) {
      g.set(sx + dx, hy, z, pal.celadonLight(sx + dx, hy, z), 'glazed_ceramic');
      if (hy > 3) {
        g.set(sx + dx, hy - 1, z, pal.celadonMid(sx + dx, hy - 1, z), 'glazed_ceramic');
      }
    }
  }
}

/**
 * Stamps two plump wrinkled dried smoked plums (`wumei`) resting strictly
 * grounded at gy = 0 beside the bamboo coaster (`matte_voxel`).
 */
function buildDriedSmokedPlums(g, pal) {
  const plums = [
    { cx: 40.5, cy: 2.2, cz: 17.5, rx: 2.8, ry: 2.3, rz: 2.6 },
    { cx: 40.0, cy: 2.1, cz: 25.0, rx: 2.7, ry: 2.2, rz: 2.8 },
  ];

  for (const p of plums) {
    const ir = 4;
    for (let dy = -ir; dy <= ir; dy += 1) {
      for (let dz = -ir; dz <= ir; dz += 1) {
        for (let dx = -ir; dx <= ir; dx += 1) {
          const ang = Math.atan2(dz, dx);
          // Subtle wrinkled dried-plum silhouette
          const wrinkle = 1.0 + 0.08 * Math.sin(ang * 5 + dy * 1.4);
          const dist = Math.hypot(dx / (p.rx * wrinkle), dy / p.ry, dz / (p.rz * wrinkle));
          if (dist > 1.0) continue;

          const gx = Math.round(p.cx + dx);
          const gy = Math.round(p.cy + dy);
          const gz = Math.round(p.cz + dz);
          if (gx < 1 || gx >= GRID_W - 1 || gy < 0 || gy >= GRID_H - 1 || gz < 1 || gz >= GRID_D - 1) continue;

          const n = hash3D(gx, gy, gz, 67);
          let col = pal.plumSkin(gx, gy, gz);
          if (gy <= 1 || n < 0.3) col = pal.plumDark(gx, gy, gz);
          else if (dy >= 1 && n > 0.72) col = pal.plumBloom(gx, gy, gz);
          g.set(gx, gy, gz, col);
        }
      }
    }
  }
}

export function build(id = ASSET_ID, ctx = {}) {
  const isLod1 = (ctx?.lodLevel ?? ctx?.lod ?? 0) >= 1;
  const g = grid(GRID_W, GRID_H, GRID_D, VS);

  const pal = {
    bambooLight: paint('timber', 0xd9ba78),
    bambooMid: paint('timber', 0xbd9955),
    bambooDark: paint('timber', 0x876734),
    bambooNode: paint('timber', 0xa17c40),

    celadonLight: paint('glaze', 0xa8cbb8),
    celadonMid: paint('glaze', 0x84ad97),
    celadonRim: paint('glaze', 0x5c5448),

    glassBase: paint('glaze', 0xc9dfe8),
    glassClear: paint('glaze', 0xdbf0f7),
    glassHighlight: paint('glaze', 0xf2fbff),

    teaDeep: paint('glaze', 0x420a10),
    teaRuby: paint('glaze', 0x6e141c),
    teaAmber: paint('glaze', 0x9e2a1e),

    iceCore: paint('glaze', 0xcdeeff),
    iceEdge: paint('glaze', 0xf2fbff),

    osmanthusGold: paint('plaster', 0xf7c531),
    osmanthusOrange: paint('plaster', 0xe38e1c),
    osmanthusPale: paint('plaster', 0xffe484),

    plumDark: paint('ashlar', 0x2b171c),
    plumSkin: paint('ashlar', 0x47232b),
    plumBloom: paint('plaster', 0x6b3e47),
  };

  // 1. Woven bamboo coaster strictly grounded at gy = 0
  buildBambooCoaster(g, pal);

  // 2. Celadon-rimmed glass tumbler, smoked plum tea, ice cubes & osmanthus blossoms
  buildTumblerAndPlumTea(g, pal);

  // 3. Small celadon ceramic spoon resting on the coaster
  buildCeramicSpoon(g, pal);

  // 4. Two dried smoked plums resting beside the coaster at gy = 0
  buildDriedSmokedPlums(g, pal);

  // Explicit 2x downsampling for LOD1 so lod1Vertices is ~25%-35% of lod0Vertices
  const targetGrid = isLod1 ? downsampleGrid2x(g) : g;
  const finishCtx = isLod1 ? { ...ctx, lodLevel: 0, lod: 0 } : ctx;

  const handle = finish(id || ASSET_ID, targetGrid, finishCtx, {
    spec,
    atomicSpec,
    furnishingMeta,
    groundOffsetY: 0,
    kineticParts,
  });
  handle.spec = spec;
  handle.atomicSpec = atomicSpec;
  handle.furnishingMeta = furnishingMeta;
  handle.groundOffsetY = 0;
  handle.kineticParts = kineticParts;
  return handle;
}

export function buildVisual(ctx = {}) {
  return build(ASSET_ID, ctx);
}

export function createInstance(ctx = {}) {
  return buildVisual(ctx);
}

const DEFAULT_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.105, y: 0, z: -0.08 }),
  max: Object.freeze({ x: 0.105, y: 0.175, z: 0.08 }),
});

export const ASSET_ENTRY = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  id: ASSET_ID,
  itemId: ASSET_ID,
  packId: PACK_ID,
  name: '桂花冰镇酸梅汤',
  nameEn: 'Osmanthus Iced Plum Tea',
  lore: '竹编方圆杯垫稳贴桌面，青釉口沿透明玻璃杯中盛满琥珀深红的冰镇酸梅汤，浮着剔透方冰块与点点金黄桂花，杯垫侧放青釉小瓷勺，旁配两颗乌润干乌梅。',
  category: 'small_prop',
  domain: 'culinary_tableware',
  craftTier: MASTER,
  tags: Object.freeze(['culinary', 'beverage', 'plum_tea', 'osmanthus', 'tumbler', 'coaster', 'small_prop']),
  units: CANONICAL_UNITS.length,
  upAxis: CANONICAL_COORDINATES.up,
  forwardAxis: CANONICAL_COORDINATES.characterForward,
  pivotOrigin: CANONICAL_COORDINATES.assetPivotOrigin,
  voxelSizeMeters: VOXEL_SIZE,
  groundOffsetY: 0,
  bounds: DEFAULT_BOUNDS,
  spec,
  atomicSpec,
  furnishingMeta,
  kineticParts,
  buildVisual,
  build,
  createInstance,
  dispose: (visual) => {
    visual?.dispose?.();
  },
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);
export default ASSET_ENTRY;
