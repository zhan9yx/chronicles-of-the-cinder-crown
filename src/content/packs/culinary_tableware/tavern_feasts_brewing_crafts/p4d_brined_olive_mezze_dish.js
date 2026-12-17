/**
 * @file src/content/packs/culinary_tableware/tavern_feasts_brewing_crafts/p4d_brined_olive_mezze_dish.js
 * Session 5 Phase 4 (Wave P4F24 / Seat neon04) standalone culinary tableware module:
 * `c7_tav_brined_olive_mezze_dish` (pack_c7_tavern_feasts_brewing_crafts).
 *
 * Brined Olive Mezze Dish (盐渍橄榄前菜碟):
 * - Hand-painted cobalt-blue and cream glazed terracotta shallow mezze bowl
 *   strictly grounded at y = 0 (`glazed_ceramic`), filled with shimmering
 *   golden extra-virgin olive oil (`translucent_crystal`), holding glossy green
 *   and deep-violet Kalamata brined olives, crimson sun-dried tomatoes
 *   (`glazed_ceramic`), oregano-dusted white feta cheese cubes, fresh thyme
 *   sprigs, and two triangular toasted pita crisps tucked along the rim
 *   (`matte_voxel`).
 */

import { grid, paint, strand, finish, MASTER } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';

export const ASSET_ID = 'c7_tav_brined_olive_mezze_dish';
export const entryId = ASSET_ID;
export const PACK_ID = 'pack_c7_tavern_feasts_brewing_crafts';
export const VOXEL_SIZE = 0.005;

const VS = VOXEL_SIZE;
const GRID_W = 54;
const GRID_H = 18;
const GRID_D = 54;
const CX = 27;
const CZ = 27;

export const spec = Object.freeze({
  id: ASSET_ID,
  name: '盐渍橄榄前菜碟',
  category: 'small_prop',
  subCategory: 'tavern_appetizer_dish',
  voxelSizeMeters: VOXEL_SIZE,
  thermal: Object.freeze({ state: 'ambient', foodSurfaceY: 0.045 }),
  serving: Object.freeze({ portions: 3, style: 'shallow_mezze_bowl' }),
});

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['appetizer', 'mezze', 'olives', 'feta', 'pita', 'bowl', 'small_prop']),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.23, 0.08, 0.23]),
      }),
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.23, 0.08, 0.23]),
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
              const score = dy === 0 ? (2 - oy) : (oy + 1);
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
 * Stamps the hand-painted cobalt-and-cream glazed terracotta shallow mezze bowl
 * strictly grounded at gy = 0 (`glazed_ceramic`) and fills it with golden olive
 * oil (`translucent_crystal`).
 */
function buildCobaltMezzeBowlAndOil(g, pal) {
  for (let z = 3; z <= GRID_D - 4; z += 1) {
    for (let x = 3; x <= GRID_W - 4; x += 1) {
      const dx = x - CX;
      const dz = z - CZ;
      const r = Math.hypot(dx, dz);
      const ang = Math.atan2(dz, dx);

      // Strictly grounded terracotta foot ring at gy = 0
      if (r >= 12.0 && r <= 14.8) {
        g.set(x, 0, z, pal.clayFoot(x, 0, z), 'glazed_ceramic');
      }

      // Solid lower base (gy = 1..2)
      if (r <= 15.8) {
        g.set(x, 1, z, pal.clayFoot(x, 1, z), 'glazed_ceramic');
      }
      if (r <= 17.2) {
        // Subtle cobalt medallion dot in the very center of the cream bowl floor
        const isMedallion = r <= 3.5 && Math.cos(ang * 8) > 0.2;
        g.set(x, 2, z, isMedallion ? pal.cobaltBright(x, 2, z) : pal.creamGlaze(x, 2, z), 'glazed_ceramic');
      }

      // Shallow flaring terracotta-and-cobalt bowl walls (gy = 3..8)
      for (let y = 3; y <= 8; y += 1) {
        const t = (y - 3) / 5;
        const rIn = 15.6 + t * 3.8;
        const rOut = 17.8 + t * 4.4;
        if (r > rOut) continue;

        if (r >= rIn) {
          // Hand-painted Mediterranean cobalt-blue rim band & scalloped geometric pattern
          const petal = Math.sin(ang * 14);
          let col = pal.creamGlaze(x, y, z);
          if (y === 8) {
            col = r >= rOut - 1.1 ? pal.cobaltDeep(x, y, z) : (petal > 0.15 ? pal.cobaltBright(x, y, z) : pal.creamGlaze(x, y, z));
          } else if (y === 7) {
            col = petal > 0.35 ? pal.cobaltBright(x, y, z) : (r >= rOut - 1.0 ? pal.cobaltDeep(x, y, z) : pal.creamGlaze(x, y, z));
          } else if (y === 6) {
            col = r >= rOut - 1.0 ? pal.cobaltBright(x, y, z) : pal.creamShadow(x, y, z);
          } else if (r >= rOut - 1.1) {
            col = pal.clayFoot(x, y, z);
          }
          g.set(x, y, z, col, 'glazed_ceramic');
        } else if (y >= 3 && y <= 5) {
          // Shimmering golden extra-virgin olive oil pool (`translucent_crystal`)
          const sheen = hash3D(x, y, z, 23);
          let col = pal.oilGold(x, y, z);
          if (y === 3) col = pal.oilDeep(x, y, z);
          else if (y === 5 && sheen > 0.72) col = pal.oilHighlight(x, y, z);
          g.set(x, y, z, col, 'translucent_crystal');
        }
      }
    }
  }
}

/**
 * Stamps glossy green and deep-violet Kalamata brined olives, crimson sun-dried
 * tomatoes (`glazed_ceramic`), oregano-dusted white feta cheese cubes, fresh
 * thyme sprigs, and two triangular toasted pita crisps (`matte_voxel`).
 */
function buildMezzeContents(g, pal) {
  // 1. Glossy green & deep-violet Kalamata brined olives (`glazed_ceramic`)
  const olives = [
    { cx: 19, cy: 6.2, cz: 22, yaw: 0.4, isGreen: true },
    { cx: 24, cy: 6.4, cz: 17, yaw: -0.7, isGreen: false },
    { cx: 31, cy: 6.2, cz: 19, yaw: 1.1, isGreen: true },
    { cx: 21, cy: 6.3, cz: 30, yaw: -0.3, isGreen: false },
    { cx: 28, cy: 6.5, cz: 25, yaw: 0.85, isGreen: true },
    { cx: 35, cy: 6.2, cz: 28, yaw: -1.1, isGreen: false },
    { cx: 26, cy: 6.3, cz: 34, yaw: 0.2, isGreen: true },
    { cx: 16, cy: 6.1, cz: 27, yaw: 1.4, isGreen: true },
    { cx: 33, cy: 6.3, cz: 34, yaw: -0.5, isGreen: false },
    { cx: 29, cy: 6.1, cz: 14, yaw: 0.6, isGreen: false },
    { cx: 22, cy: 6.2, cz: 25, yaw: -0.9, isGreen: true },
    { cx: 38, cy: 6.2, cz: 24, yaw: 0.3, isGreen: false },
    { cx: 18, cy: 6.2, cz: 34, yaw: -0.2, isGreen: true },
    { cx: 32, cy: 6.4, cz: 24, yaw: 1.25, isGreen: false },
  ];

  for (const ol of olives) {
    const cosY = Math.cos(ol.yaw);
    const sinY = Math.sin(ol.yaw);
    for (let dy = -2; dy <= 2; dy += 1) {
      for (let dz = -3; dz <= 3; dz += 1) {
        for (let dx = -3; dx <= 3; dx += 1) {
          const u = dx * cosY + dz * sinY;
          const v = -dx * sinY + dz * cosY;
          const dist = Math.hypot(u / 2.65, dy / 1.85, v / 1.85);
          if (dist > 1.0) continue;

          const gx = Math.round(ol.cx + dx);
          const gy = Math.round(ol.cy + dy);
          const gz = Math.round(ol.cz + dz);
          if (gy < 4 || gy >= GRID_H - 1) continue;

          let col;
          if (ol.isGreen) {
            if (u >= 2.0 && Math.hypot(v, dy) <= 0.9) {
              // Red pimento stuffed center on green olive tip
              col = pal.tomatoBright(gx, gy, gz);
            } else if (dy >= 1) {
              col = pal.oliveGreenBright(gx, gy, gz);
            } else if (dy <= -1) {
              col = pal.oliveGreenDeep(gx, gy, gz);
            } else {
              col = pal.oliveGreenMid(gx, gy, gz);
            }
          } else {
            if (dy >= 1 && dist >= 0.65) col = pal.kalamataSheen(gx, gy, gz);
            else if (dy <= -1) col = pal.kalamataDeep(gx, gy, gz);
            else col = pal.kalamataMid(gx, gy, gz);
          }
          g.set(gx, gy, gz, col, 'glazed_ceramic');
        }
      }
    }
  }

  // 2. Cubed white feta cheese dusted with oregano (`matte_voxel`)
  const fetaCubes = [
    { cx: 25, cy: 6.6, cz: 21, yaw: 0.35 },
    { cx: 20, cy: 6.5, cz: 27, yaw: -0.45 },
    { cx: 31, cy: 6.6, cz: 30, yaw: 0.72 },
    { cx: 27, cy: 6.8, cz: 28, yaw: -0.22 },
    { cx: 36, cy: 6.5, cz: 20, yaw: 0.55 },
  ];

  for (const fc of fetaCubes) {
    const cosY = Math.cos(fc.yaw);
    const sinY = Math.sin(fc.yaw);
    for (let dy = -2; dy <= 2; dy += 1) {
      for (let dz = -2; dz <= 2; dz += 1) {
        for (let dx = -2; dx <= 2; dx += 1) {
          const u = dx * cosY + dz * sinY;
          const v = -dx * sinY + dz * cosY;
          if (Math.max(Math.abs(u), Math.abs(v), Math.abs(dy)) > 1.75) continue;

          const gx = Math.round(fc.cx + dx);
          const gy = Math.round(fc.cy + dy);
          const gz = Math.round(fc.cz + dz);
          if (gy < 4 || gy >= GRID_H - 1) continue;

          const isOregano = dy === 1 && hash3D(gx * 7, gy * 3, gz * 5, 61) > 0.78;
          const col = isOregano
            ? pal.thymeLeaf(gx, gy, gz)
            : (dy >= 1 ? pal.fetaWhite(gx, gy, gz) : pal.fetaCream(gx, gy, gz));
          g.set(gx, gy, gz, col);
        }
      }
    }
  }

  // 3. Curled crimson sun-dried tomato ribbons (`glazed_ceramic`)
  const tomatoes = [
    [[21, 7, 19], [23, 7, 20], [24, 6, 22]],
    [[29, 7, 22], [31, 7, 23], [32, 7, 25]],
    [[23, 7, 32], [25, 7, 33], [27, 6, 32]],
    [[34, 7, 26], [36, 7, 27], [37, 6, 29]],
    [[17, 7, 24], [19, 7, 25]],
  ];
  for (const pts of tomatoes) {
    strand(
      g,
      pts,
      (x, y, z) => ((x + z) % 2 === 0 ? pal.tomatoBright(x, y, z) : pal.tomatoDeep(x, y, z)),
      0,
      'glazed_ceramic'
    );
  }

  // 4. Fresh thyme sprigs draped across the mezze bowl (`matte_voxel`)
  const sprigs = [
    [[21, 8, 22], [26, 9, 25], [31, 8, 28]],
    [[24, 8, 29], [28, 9, 26], [33, 8, 22]],
  ];
  for (const pts of sprigs) {
    strand(g, pts, (x, y, z) => pal.thymeStem(x, y, z), 0);
    for (let i = 0; i < pts.length; i += 1) {
      const [px, py, pz] = pts[i];
      for (const [ox, oz] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) {
        const nx = px + ox;
        const nz = pz + oz;
        if (nx > 4 && nx < GRID_W - 4 && nz > 4 && nz < GRID_D - 4 && py + 1 < GRID_H - 1) {
          g.set(nx, py, nz, (ox + oz) > 0 ? pal.thymeBright(nx, py, nz) : pal.thymeLeaf(nx, py, nz));
        }
      }
    }
  }

  // 5. Two triangular toasted pita crisps tucked diagonally along the back-right rim (`matte_voxel`)
  const pitas = [
    { cx: 36.5, cy: 9.5, cz: 16.5, yaw: -0.65, pitch: 0.48 },
    { cx: 41.0, cy: 9.2, cz: 21.5, yaw: -0.25, pitch: 0.52 },
  ];

  for (const p of pitas) {
    const cosY = Math.cos(p.yaw);
    const sinY = Math.sin(p.yaw);
    const cosP = Math.cos(p.pitch);
    const sinP = Math.sin(p.pitch);

    // Triangular wedge: v from -4 (wide base) to +5 (pointed tip), |u| <= halfWidth(v)
    for (let v = -4; v <= 5; v += 1) {
      const halfU = Math.max(0.4, (5.2 - v) * 0.55);
      const maxU = Math.ceil(halfU);
      for (let u = -maxU; u <= maxU; u += 1) {
        if (Math.abs(u) > halfU) continue;
        for (let w = 0; w <= 1; w += 1) {
          const py = v * cosP - w * sinP;
          const pz = v * sinP + w * cosP;
          const rx = u * cosY + pz * sinY;
          const rz = -u * sinY + pz * cosY;

          const gx = Math.round(p.cx + rx);
          const gy = Math.round(p.cy + py);
          const gz = Math.round(p.cz + rz);
          if (gx < 2 || gx >= GRID_W - 2 || gy < 5 || gy >= GRID_H - 1 || gz < 2 || gz >= GRID_D - 2) continue;

          const n = hash3D(gx * 5, gy * 3, gz * 7, 79);
          const isEdge = Math.abs(u) >= halfU - 0.85 || v <= -3 || v >= 4;
          let col;
          if (isEdge) {
            col = n > 0.6 ? pal.pitaChar(gx, gy, gz) : pal.pitaToast(gx, gy, gz);
          } else if (n > 0.86) {
            col = pal.fetaWhite(gx, gy, gz);
          } else if (n < 0.18) {
            col = pal.pitaChar(gx, gy, gz);
          } else {
            col = pal.pitaGold(gx, gy, gz);
          }
          g.set(gx, gy, gz, col);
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
  const isLod1 = (ctx?.lodLevel ?? ctx?.lod ?? 0) >= 1;
  const g = grid(GRID_W, GRID_H, GRID_D, VS);

  const pal = {
    clayFoot: paint('ashlar', 0x9c5533),
    creamGlaze: paint('glaze', 0xf5edd8),
    creamShadow: paint('glaze', 0xdcd0b6),
    cobaltDeep: paint('glaze', 0x16387a),
    cobaltBright: paint('glaze', 0x2b5eb8),

    oilDeep: paint('glaze', 0xa68917),
    oilGold: paint('glaze', 0xd6b82e),
    oilHighlight: paint('glaze', 0xf5df67),

    oliveGreenDeep: paint('glaze', 0x466618),
    oliveGreenMid: paint('glaze', 0x6d962b),
    oliveGreenBright: paint('glaze', 0x96bf43),

    kalamataDeep: paint('glaze', 0x290b21),
    kalamataMid: paint('glaze', 0x4a173a),
    kalamataSheen: paint('glaze', 0x782f5e),

    tomatoDeep: paint('glaze', 0x871216),
    tomatoBright: paint('glaze', 0xc92420),

    fetaWhite: paint('plaster', 0xfaf7f0),
    fetaCream: paint('plaster', 0xebe4d3),

    thymeStem: paint('timber', 0x5c4f2e),
    thymeLeaf: paint('glaze', 0x2e752c),
    thymeBright: paint('glaze', 0x54a648),

    pitaGold: paint('plaster', 0xdca452),
    pitaToast: paint('timber', 0xb37029),
    pitaChar: paint('timber', 0x6e3a14),
  };

  // 1. Hand-painted cobalt-and-cream glazed terracotta shallow mezze bowl & olive oil
  buildCobaltMezzeBowlAndOil(g, pal);

  // 2. Brined olives, feta cubes, sun-dried tomatoes, thyme sprigs & toasted pita crisps
  buildMezzeContents(g, pal);

  // Explicit 2x downsampling for LOD1 so lod1Vertices is ~25%-38% of lod0Vertices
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
  min: Object.freeze({ x: -0.115, y: 0, z: -0.115 }),
  max: Object.freeze({ x: 0.115, y: 0.08, z: 0.115 }),
});

export const ASSET_ENTRY = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  id: ASSET_ID,
  itemId: ASSET_ID,
  packId: PACK_ID,
  name: '盐渍橄榄前菜碟',
  nameEn: 'Brined Olive Mezze Dish',
  lore: '手绘钴蓝米白釉陶浅口前菜碟稳贴桌面，金黄橄榄油中浸润着油亮青橄榄与深紫卡拉马塔橄榄、鲜红油渍番茄干、撒满牛至的白羊奶酪丁与新鲜百里香枝，碟沿斜插两片三角烤皮塔脆片。',
  category: 'small_prop',
  domain: 'culinary_tableware',
  craftTier: MASTER,
  tags: Object.freeze(['culinary', 'appetizer', 'mezze', 'olives', 'feta', 'pita', 'bowl', 'small_prop']),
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
