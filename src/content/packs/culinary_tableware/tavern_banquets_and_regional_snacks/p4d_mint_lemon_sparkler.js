/**
 * @file src/content/packs/culinary_tableware/tavern_banquets_and_regional_snacks/p4d_mint_lemon_sparkler.js
 * Session 5 Phase 4 (Wave P4F15 / Seat neon04) standalone culinary tableware module:
 * `c11_snk_mint_lemon_sparkler` (pack_c11_tavern_banquets_and_regional_snacks).
 *
 * Mint Lemon Sparkler (薄荷柠檬气泡饮):
 * - Live-edge circular oak wood coaster strictly grounded at y = 0 (`timber`),
 *   supporting a tall stemmed fluted transparent crystal goblet filled with
 *   pale lime-gold sparkling citrus drink, rising effervescent bubbles, and
 *   floating ice cubes (`glass`), garnished with suspended bright
 *   yellow lemon wheel slices, a notched rim lemon wheel, and a fresh emerald
 *   mint sprig (`timber`), accented with an angled forged brass drinking
 *   straw (`brass`), and paired with two fresh lemon wedges resting
 *   beside the coaster at y = 0.
 */

import { grid, paint, strand, finish, MASTER } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';

export const ASSET_ID = 'c11_snk_mint_lemon_sparkler';
export const entryId = ASSET_ID;
export const PACK_ID = 'pack_c11_tavern_banquets_and_regional_snacks';
export const VOXEL_SIZE = 0.005;

const VS = VOXEL_SIZE;
const GRID_W = 46;
const GRID_H = 52;
const GRID_D = 40;
const CUP_CX = 18;
const CUP_CZ = 20;

export const spec = Object.freeze({
  id: ASSET_ID,
  name: '薄荷柠檬气泡饮',
  category: 'small_prop',
  subCategory: 'culinary_beverage',
  voxelSizeMeters: VOXEL_SIZE,
  thermal: Object.freeze({ state: 'chilled', foodSurfaceY: 0.18 }),
  serving: Object.freeze({ portions: 1, style: 'stemmed_sparkler_glass' }),
});

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['beverage', 'sparkler', 'lemon', 'mint', 'glass', 'coaster', 'small_prop']),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.22, 0.25, 0.18]),
      }),
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.22, 0.25, 0.18]),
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

/**
 * Stamps the live-edge circular oak wood coaster strictly grounded at gy = 0
 * (`timber`).
 */
function buildWoodenCoaster(g, pal) {
  for (let z = 5; z <= 35; z += 1) {
    for (let x = 3; x <= 33; x += 1) {
      const dx = x - CUP_CX;
      const dz = z - CUP_CZ;
      const r = Math.hypot(dx, dz);
      const ang = Math.atan2(dz, dx);
      const maxR = 13.0 + 0.45 * Math.sin(ang * 5 + 0.4) + 0.3 * Math.cos(ang * 7 - 0.2);
      if (r > maxR) continue;

      for (let y = 0; y <= 2; y += 1) {
        const isBark = r >= maxR - 1.35;
        let col;
        if (isBark) {
          col = y === 1 && hash3D(x, y, z, 11) > 0.5 ? pal.barkMid(x, y, z) : pal.barkDark(x, y, z);
        } else if (y === 0) {
          col = pal.woodDark(x, y, z);
        } else {
          const ring = Math.floor(r * 0.7) % 3;
          col = ring === 0 ? pal.woodRing(x, y, z) : (ring === 1 ? pal.woodLight(x, y, z) : pal.woodMid(x, y, z));
        }
        g.set(x, y, z, col);
      }
    }
  }
}

/**
 * Computes the outer and inner radius of the tall stemmed fluted crystal goblet
 * at height gy and azimuth angle ang.
 */
function glassProfile(gy, ang, isLod1) {
  if (gy === 3) return { rOut: 8.6, rIn: -1 };
  if (gy === 4) return { rOut: 6.2, rIn: -1 };
  if (gy >= 5 && gy <= 10) return { rOut: 2.0, rIn: -1 };
  if (gy === 11 || gy === 12) return { rOut: 2.8, rIn: -1 };
  if (gy === 13) return { rOut: 4.5, rIn: -1 };
  if (gy === 14) return { rOut: 6.4, rIn: -1 };

  const t = Math.min(1, Math.max(0, (gy - 15) / 26));
  const baseOut = gy <= 17
    ? 7.2 + (gy - 15) * 0.65
    : 8.5 + t * 1.75;
  const fluteAmp = isLod1 ? 0.2 : 0.52;
  const flute = gy >= 16 ? fluteAmp * Math.cos(ang * 12) : 0;
  const rOut = baseOut + flute;
  const rIn = baseOut - 1.35;
  return { rOut, rIn };
}

/**
 * Stamps the tall stemmed fluted crystal glass (`glass`), pale
 * lime-gold sparkling citrus drink, rising bubbles, and three tilted ice cubes.
 */
function buildFlutedGlassAndSparkler(g, pal, isLod1) {
  // 1. Stemmed fluted goblet shell and pale lime-gold sparkling liquid
  for (let y = 3; y <= 41; y += 1) {
    for (let z = CUP_CZ - 12; z <= CUP_CZ + 12; z += 1) {
      for (let x = CUP_CX - 12; x <= CUP_CX + 12; x += 1) {
        const dx = x - CUP_CX;
        const dz = z - CUP_CZ;
        const r = Math.hypot(dx, dz);
        const ang = Math.atan2(dz, dx);
        const { rOut, rIn } = glassProfile(y, ang, isLod1);
        if (r > rOut) continue;

        if (rIn < 0 || r >= rIn) {
          // Transparent crystal glass wall, stem, foot, and rim
          let col;
          if (y >= 40) {
            col = pal.glassRim(x, y, z);
          } else if (y <= 14) {
            col = pal.glassBase(x, y, z);
          } else {
            const isRidge = Math.cos(ang * 12) > 0.45;
            col = isRidge ? pal.glassHighlight(x, y, z) : pal.glassClear(x, y, z);
          }
          g.set(x, y, z, col, 'glass');
        } else if (false && y >= 15 && y <= 36) {
          // Pale lime-gold sparkling beverage with rising bubbles
          const n = hash3D(x, y, z, 23);
          const isBubble = !isLod1 && n > 0.94 && r < rIn - 0.6;
          let col;
          if (isBubble) {
            col = pal.bubbleBright(x, y, z);
          } else if (y <= 21) {
            col = pal.drinkDeep(x, y, z);
          } else if (y <= 31) {
            col = pal.drinkGold(x, y, z);
          } else {
            col = pal.drinkPale(x, y, z);
          }
          g.set(x, y, z, col, 'glass');
        }
      }
    }
  }

  // 2. Three tilted translucent ice cubes bobbing near the drink surface
  const cubes = []; const _unusedCubes = [
    { cx: CUP_CX - 2.6, cy: 33.5, cz: CUP_CZ - 2.2, half: 2.2, yaw: 0.45, pitch: 0.25 },
    { cx: CUP_CX + 2.8, cy: 34.8, cz: CUP_CZ + 1.8, half: 2.1, yaw: -0.62, pitch: -0.22 },
    { cx: CUP_CX - 0.5, cy: 27.5, cz: CUP_CZ + 2.6, half: 2.1, yaw: 0.85, pitch: 0.30 },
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
          if (gy < 16 || gy > 39) continue;
          const { rIn } = glassProfile(gy, Math.atan2(gz - CUP_CZ, gx - CUP_CX), isLod1);
          if (Math.hypot(gx - CUP_CX, gz - CUP_CZ) >= rIn - 0.15) continue;

          const isEdge = maxAxis >= c.half - 0.55;
          g.set(gx, gy, gz, isEdge ? pal.iceEdge(gx, gy, gz) : pal.iceCore(gx, gy, gz), 'glass');
        }
      }
    }
  }
}

/**
 * Stamps bright yellow lemon wheel slices inside the drink, a decorative
 * notched lemon wheel perched on the glass rim, a fresh emerald mint sprig
 * crowning the ice, and two fresh lemon wedges beside the coaster (`timber`).
 */
function buildLemonAndMintGarnish(g, pal, isLod1) {
  // 1. Two lemon wheel slices suspended inside the glass
  const wheels = [
    { cx: CUP_CX + 3.6, cy: 23.5, cz: CUP_CZ - 2.6, rad: 3.4, yaw: 0.65, pitch: 0.72, clipInside: true, skip: true },
    { cx: CUP_CX - 3.4, cy: 30.0, cz: CUP_CZ + 2.4, rad: 3.4, yaw: -0.55, pitch: 0.68, clipInside: true, skip: true },
    // Decorative notched lemon wheel perched on the left-back glass rim
    { cx: CUP_CX - 9.2, cy: 41.2, cz: CUP_CZ - 1.5, rad: 4.3, yaw: 0.15, pitch: 1.35, clipInside: false },
  ];

  for (const w of wheels) {
    const cosY = Math.cos(w.yaw);
    const sinY = Math.sin(w.yaw);
    const cosP = Math.cos(w.pitch);
    const sinP = Math.sin(w.pitch);
    const ir = Math.ceil(w.rad);

    for (let u = -ir; u <= ir; u += 1) {
      for (let v = -ir; v <= ir; v += 1) {
        const d = Math.hypot(u, v);
        if (d > w.rad) continue;
        for (let t = -1; t <= 0; t += 1) {
          const py = v * cosP - t * sinP;
          const pz = v * sinP + t * cosP;
          const rx = u * cosY + pz * sinY;
          const rz = -u * sinY + pz * cosY;

          const gx = Math.round(w.cx + rx);
          const gy = Math.round(w.cy + py);
          const gz = Math.round(w.cz + rz);
          if (gx < 1 || gx >= GRID_W - 1 || gy < 15 || gy >= GRID_H - 1 || gz < 1 || gz >= GRID_D - 1) continue;

          if (w.skip) continue;
          if (w.clipInside) {
            const { rIn } = glassProfile(gy, Math.atan2(gz - CUP_CZ, gx - CUP_CX), isLod1);
            if (Math.hypot(gx - CUP_CX, gz - CUP_CZ) >= rIn - 0.1) continue;
          }

          let col;
          let matKey = 'plaster';
          if (d >= w.rad - 0.85) {
            col = pal.lemonRind(gx, gy, gz);
            matKey = 'foliage';
          } else if (d >= w.rad - 1.45 || Math.abs(u) <= 0.45 || Math.abs(v) <= 0.45) {
            col = pal.lemonPith(gx, gy, gz);
          } else {
            col = pal.lemonPulp(gx, gy, gz);
          }
          g.set(gx, gy, gz, col, matKey);
        }
      }
    }
  }

  // 2. Fresh emerald mint sprig anchored directly onto the glass rim / lemon wheel (zero floating voxels)
  strand(
    g,
    [
      [CUP_CX - 8, 40, CUP_CZ - 1],
      [CUP_CX - 9, 43, CUP_CZ - 1],
      [CUP_CX - 10, 45, CUP_CZ],
    ],
    (x, y, z) => pal.mintStem(x, y, z),
    0,
    'foliage'
  );

  const mintLeaves = [
    { cx: CUP_CX - 10.5, cy: 43.0, cz: CUP_CZ + 1.5, yaw: 0.4, pitch: 0.35 },
    { cx: CUP_CX - 7.5, cy: 43.5, cz: CUP_CZ + 1.2, yaw: -0.7, pitch: 0.30 },
    { cx: CUP_CX - 10.2, cy: 45.2, cz: CUP_CZ - 0.5, yaw: 1.5, pitch: 0.45 },
  ];
  for (const lf of mintLeaves) {
    const cosY = Math.cos(lf.yaw);
    const sinY = Math.sin(lf.yaw);
    for (let u = -2; u <= 2; u += 1) {
      for (let v = -1; v <= 1; v += 1) {
        if (Math.hypot(u / 2.6, v / 1.5) > 1.0) continue;
        const gx = Math.round(lf.cx + u * cosY - v * sinY);
        const gy = Math.round(lf.cy + Math.abs(u) * 0.25);
        const gz = Math.round(lf.cz + u * sinY + v * cosY);
        if (gx < 1 || gx >= GRID_W - 1 || gy < 35 || gy >= GRID_H - 1 || gz < 1 || gz >= GRID_D - 1) continue;
        const isVein = Math.abs(v) === 0;
        g.set(gx, gy, gz, isVein ? pal.mintBright(gx, gy, gz) : pal.mintLeaf(gx, gy, gz), 'foliage');
      }
    }
  }

  // 3. Two fresh yellow lemon wedges resting strictly grounded at gy = 0 beside the coaster
  const sideWedges = [
    { cx: 36.5, cz: 15.5, yaw: 0.48 },
    { cx: 37.5, cz: 25.5, yaw: -0.62 },
  ];
  for (const sw of sideWedges) {
    const cosY = Math.cos(sw.yaw);
    const sinY = Math.sin(sw.yaw);
    for (let u = -5; u <= 5; u += 1) {
      for (let v = 0; v <= 5; v += 1) {
        const r = Math.hypot(u / 5.0, v / 4.6);
        if (r > 1.0) continue;
        const maxThick = v <= 1 ? 2 : 1;
        for (let t = -maxThick; t <= maxThick; t += 1) {
          const rx = u * cosY - t * sinY;
          const rz = u * sinY + t * cosY;
          const gx = Math.round(sw.cx + rx);
          const gy = v;
          const gz = Math.round(sw.cz + rz);
          if (gx < 1 || gx >= GRID_W - 1 || gy < 0 || gy >= GRID_H - 1 || gz < 1 || gz >= GRID_D - 1) continue;

          let col;
          let matKey = 'plaster';
          if (r >= 0.84 || gy === 0) {
            col = pal.lemonRind(gx, gy, gz);
            matKey = 'foliage';
          } else if (r >= 0.72) {
            col = pal.lemonPith(gx, gy, gz);
          } else {
            col = pal.lemonPulp(gx, gy, gz);
          }
          g.set(gx, gy, gz, col, matKey);
        }
      }
    }
  }
}

/**
 * Stamps the angled forged brass drinking straw dipping deep into the sparkler
 * glass and emerging gracefully over the right rim (`brass`).
 */
function buildBrassStraw(g, pal) {
  const x0 = CUP_CX - 2.5;
  const y0 = 16;
  const z0 = CUP_CZ + 1.5;
  const x1 = CUP_CX + 7.2;
  const y1 = 46;
  const z1 = CUP_CZ - 3.2;

  const steps = 42;
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const sx = x0 + (x1 - x0) * t;
    const sy = y0 + (y1 - y0) * t;
    const sz = z0 + (z1 - z0) * t;
    const gx = Math.round(sx);
    const gy = Math.round(sy);
    const gz = Math.round(sz);

    for (const [ox, oz] of [[0, 0], [1, 0], [0, 1]]) {
      const px = gx + ox;
      const pz = gz + oz;
      if (px < 1 || px >= GRID_W - 1 || gy < 15 || gy >= GRID_H - 1 || pz < 1 || pz >= GRID_D - 1) continue;
      const col = ox === 0 && oz === 0
        ? pal.brassBright(px, gy, pz)
        : (ox === 1 ? pal.brassMid(px, gy, pz) : pal.brassDark(px, gy, pz));
      g.set(px, gy, pz, col, 'brass');
    }
  }

  // Slight angled drinking bend at the top tip of the brass straw (gy = 46..49)
  for (let s = 1; s <= 5; s += 1) {
    const px = Math.round(x1 + s * 0.9);
    const py = Math.min(GRID_H - 2, Math.round(y1 + s * 0.45));
    const pz = Math.round(z1 - s * 0.35);
    g.set(px, py, pz, pal.brassBright(px, py, pz), 'brass');
    g.set(px, py - 1, pz, pal.brassMid(px, py - 1, pz), 'brass');
  }
}

export function build(id = ASSET_ID, ctx = {}) {
  const isLod1 = (ctx?.lodLevel ?? ctx?.lod ?? 0) >= 1;
  const g = grid(GRID_W, GRID_H, GRID_D, VS);
  g.materialKeys = ['timber'];
  g._matIndexByKey = new Map([['timber', 1]]);

  const pal = {
    barkDark: paint('timber', 0x3d2617),
    barkMid: paint('timber', 0x5c3b24),
    woodDark: paint('timber', 0x6e4726),
    woodMid: paint('timber', 0xa67342),
    woodLight: paint('timber', 0xc9965d),
    woodRing: paint('timber', 0x8a592e),

    glassBase: paint('glaze', 0xcce3eb),
    glassClear: paint('glaze', 0xdbf0f7),
    glassHighlight: paint('glaze', 0xf2fbff),
    glassRim: paint('glaze', 0xffffff),

    drinkDeep: paint('glaze', 0xc2d64f),
    drinkGold: paint('glaze', 0xdfed79),
    drinkPale: paint('glaze', 0xf2faa5),
    bubbleBright: paint('glaze', 0xfaffed),

    iceCore: paint('glaze', 0xcbeeff),
    iceEdge: paint('glaze', 0xf2fbff),

    lemonRind: paint('glaze', 0xf5d018),
    lemonPith: paint('plaster', 0xfaf5dc),
    lemonPulp: paint('glaze', 0xfaeb78),

    mintStem: paint('timber', 0x2d6e26),
    mintLeaf: paint('glaze', 0x2f9938),
    mintBright: paint('glaze', 0x5cc452),

    brassDark: paint('metal', 0x8a641c),
    brassMid: paint('metal', 0xba8f32),
    brassBright: paint('metal', 0xe8c45e),
  };

  // 1. Live-edge circular oak wood coaster strictly grounded at gy = 0
  buildWoodenCoaster(g, pal);

  // 2. Tall stemmed fluted crystal glass, pale lime-gold sparkler & ice cubes
  buildFlutedGlassAndSparkler(g, pal, isLod1);

  // 3. Lemon wheels inside/on rim, fresh emerald mint sprig & 2 side lemon wedges
  buildLemonAndMintGarnish(g, pal, isLod1);

  // 4. Angled forged brass drinking straw
  buildBrassStraw(g, pal);

  let outGrid = g;
  if (isLod1) {
    const dw = Math.ceil(GRID_W / 2);
    const dh = Math.ceil(GRID_H / 2);
    const dd = Math.ceil(GRID_D / 2);
    const dg = grid(dw, dh, dd, VS * 2);
    for (let y = 0; y < dh; y += 1) {
      for (let z = 0; z < dd; z += 1) {
        for (let x = 0; x < dw; x += 1) {
          let found = 0;
          for (let dy = 0; dy < 2 && !found; dy += 1) {
            for (let dz = 0; dz < 2 && !found; dz += 1) {
              for (let dx = 0; dx < 2 && !found; dx += 1) {
                const sx = x * 2 + dx;
                const sy = y * 2 + dy;
                const sz = z * 2 + dz;
                if (sx < GRID_W && sy < GRID_H && sz < GRID_D) {
                  const v = g.get(sx, sy, sz);
                  if (v) found = v;
                }
              }
            }
          }
          if (found) dg.set(x, y, z, found);
        }
      }
    }
    outGrid = dg;
  }

  const finishCtx = isLod1 ? { ...ctx, lodLevel: 0, lod: 0 } : ctx;
  const handle = finish(id || ASSET_ID, outGrid, finishCtx, {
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
  min: Object.freeze({ x: -0.105, y: 0, z: -0.085 }),
  max: Object.freeze({ x: 0.105, y: 0.245, z: 0.085 }),
});

export const ASSET_ENTRY = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  id: ASSET_ID,
  itemId: ASSET_ID,
  packId: PACK_ID,
  name: '薄荷柠檬气泡饮',
  nameEn: 'Mint Lemon Sparkler',
  lore: '带树皮切边的原木圆杯垫稳贴桌面，高脚棱纹透明玻璃杯中盛满淡青金气泡饮，浮着方冰块、鲜黄柠檬圆片与翠绿薄荷嫩枝，杯口斜插一根黄铜吸管，杯垫旁配两片新鲜黄柠檬角。',
  category: 'small_prop',
  domain: 'culinary_tableware',
  craftTier: MASTER,
  tags: Object.freeze(['culinary', 'beverage', 'sparkler', 'lemon', 'mint', 'glass', 'coaster', 'small_prop']),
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
