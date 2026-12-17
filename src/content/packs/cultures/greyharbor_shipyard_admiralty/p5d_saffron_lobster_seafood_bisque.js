/**
 * @file src/content/packs/cultures/greyharbor_shipyard_admiralty/p5d_saffron_lobster_seafood_bisque.js
 * Session 5 Phase 5 (Wave P5F07 / Seat neon03) standalone Culinary V3.2 module:
 * `c4_gh_dish_saffron_lobster_seafood_bisque` (pack_c4_culture_greyharbor_shipyard_admiralty).
 *
 * Sculpted Porcelain Two-Handled Tureen of Saffron Rock-Lobster Bisque
 * (`白瓷双耳汤盅藏红花龙虾浓汤` / `Porcelain Two-Handled Tureen of Saffron Rock-Lobster Bisque`):
 * - Scalloped blue-and-white maritime porcelain underplate with gilded rim
 *   grounded flush at y = 0 across both LOD0 and LOD1 (`glazed_ceramic` +
 *   `metallic_forged`).
 * - Bulbous footed blue-and-white porcelain two-handled soup tureen banded
 *   with cobalt admiralty wave motifs and gilded lip, accompanied by its
 *   resting domed porcelain lid with gold finial (`glazed_ceramic` +
 *   `metallic_forged`).
 * - Filled with velvety golden-orange saffron rock-lobster bisque topped with
 *   glossy saffron-butter sheen, an ivory cream swirl, crimson saffron threads,
 *   toasted croutons, and a whole curled crimson-and-ivory rock-lobster tail
 *   (`glazed_ceramic` + `translucent_crystal` + `matte_voxel`).
 * - Paired on the underplate with a chased sterling-silver admiralty soup spoon.
 */

import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { grid, paint, finish, MASTER } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ASSET_ID = 'c4_gh_dish_saffron_lobster_seafood_bisque';
export const entryId = ASSET_ID;
export const PACK_ID = 'pack_c4_culture_greyharbor_shipyard_admiralty';
export const VOXEL_SIZE = 0.006;

const VS = VOXEL_SIZE;
const GRID_W = 62;
const GRID_H = 22;
const GRID_D = 48;

export const spec = Object.freeze({
  id: ASSET_ID,
  name: '白瓷双耳汤盅藏红花龙虾浓汤',
  nameEn: 'Porcelain Two-Handled Tureen of Saffron Rock-Lobster Bisque',
  category: 'small_prop',
  subCategory: 'culinary_soup',
  voxelSizeMeters: VOXEL_SIZE,
  thermal: Object.freeze({ state: 'hot', foodSurfaceY: 0.072 }),
  serving: Object.freeze({ portions: 1, style: 'admiralty_porcelain_tureen' }),
});

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['soup', 'bisque', 'lobster', 'saffron', 'greyharbor', 'small_prop']),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.34, 0.11, 0.25]),
      }),
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.34, 0.11, 0.25]),
      }),
    ]),
  }),
});

export const furnishingMeta = Object.freeze({
  interactionSockets: Object.freeze([]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    id: 'porcelain_tureen_lid',
    mode: 'actuator',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([0.096, 0.036, -0.024]),
    minOffsetMeters: 0,
    maxOffsetMeters: 0.048,
    description: 'Removable domed blue-and-white porcelain tureen lid with gilded knob finial',
  }),
]);

/**
 * Sculpts the scalloped oval blue-and-white maritime porcelain underplate
 * saucer grounded strictly flush at gy = 0..2.
 */
function buildPorcelainUnderplate(g, pal) {
  const cx = 31;
  const cz = 24;
  const rx = 26.5;
  const rz = 19.5;

  for (let z = 3; z <= 45; z += 1) {
    for (let x = 3; x <= 59; x += 1) {
      const nx = (x - cx) / rx;
      const nz = (z - cz) / rz;
      const ang = Math.atan2(nz, nx);
      const scallop = 0.025 * Math.sin(ang * 16);
      const e = Math.hypot(nx, nz) + scallop;
      if (e > 1.0) continue;

      // Grounded flat foot ring (gy = 0)
      if (e <= 0.82) {
        g.set(x, 0, z, pal.porcelainShadow(x, 0, z), 'glazed_ceramic');
      }

      // Main ivory porcelain underplate dish (gy = 1)
      if (e <= 0.94) {
        const isCobaltRing = e >= 0.72 && e <= 0.80 && (Math.sin(ang * 12) > -0.35);
        g.set(x, 1, z, isCobaltRing ? pal.cobaltBlue(x, 1, z) : pal.porcelainMain(x, 1, z), 'glazed_ceramic');
      }

      // Gently upturned cobalt-and-gold maritime rim (gy = 2)
      if (e >= 0.81) {
        const isGoldLip = e >= 0.95;
        const isCobaltWave = !isGoldLip && e >= 0.86 && e <= 0.92 && ((x + z) % 2 === 0);
        if (isGoldLip) {
          g.set(x, 2, z, pal.goldTrim(x, 2, z), 'metallic_forged');
        } else {
          g.set(x, 2, z, isCobaltWave ? pal.cobaltDeep(x, 2, z) : pal.porcelainBright(x, 2, z), 'glazed_ceramic');
        }
      }
    }
  }
}

/**
 * Sculpts the footed blue-and-white porcelain two-handled soup tureen,
 * velvety golden-orange saffron lobster bisque, cream swirl, saffron threads,
 * and a whole curled crimson rock-lobster tail.
 */
function buildPorcelainTureenAndBisque(g, pal) {
  const bx = 25;
  const bz = 23;

  // 1. Footed bulbous two-handled porcelain soup tureen (gy = 2..14)
  for (let y = 2; y <= 14; y += 1) {
    const t = (y - 2) / 12;
    // Footed base -> swollen bulbous belly -> slightly collared rim
    const rOut = y <= 3
      ? 8.2
      : (y <= 11 ? 9.2 + Math.sin(t * Math.PI * 0.85) * 4.2 : 12.6 + (y - 11) * 0.25);
    const rIn = y <= 4 ? 0 : (rOut - 1.7);

    for (let dz = -14; dz <= 14; dz += 1) {
      for (let dx = -14; dx <= 14; dx += 1) {
        const r = Math.hypot(dx, dz);
        if (r > rOut) continue;
        const gx = bx + dx;
        const gz = bz + dz;
        const ang = Math.atan2(dz, dx);

        if (r >= rIn) {
          // Cobalt-blue maritime wave band on shoulder (gy = 10..12) & gold lip at gy = 14
          const isGoldRim = y === 14 && r >= rOut - 1.1;
          const isCobaltBand =
            (y === 11 && r >= rOut - 1.15) ||
            ((y === 10 || y === 12) && r >= rOut - 1.15 && Math.sin(ang * 8) > 0.15) ||
            (y === 3 && r >= rOut - 1.1);
          if (isGoldRim) {
            g.set(gx, y, gz, pal.goldTrim(gx, y, gz), 'metallic_forged');
          } else if (isCobaltBand) {
            g.set(gx, y, gz, pal.cobaltBlue(gx, y, gz), 'glazed_ceramic');
          } else {
            const col = y <= 4 ? pal.porcelainShadow(gx, y, gz) : pal.porcelainBright(gx, y, gz);
            g.set(gx, y, gz, col, 'glazed_ceramic');
          }
        } else if (y >= 5 && y <= 11) {
          // Velvety golden-orange saffron lobster bisque
          if (y === 11) {
            const swirlDist = Math.abs(r - 4.2 - Math.sin(ang * 2) * 1.4);
            const isCreamSwirl = swirlDist < 0.75 && ang > -2.2 && ang < 1.8;
            const isOilSheen = !isCreamSwirl && Math.sin(r * 1.1 + ang * 3) > 0.45;
            if (isCreamSwirl) {
              g.set(gx, y, gz, pal.creamSwirl(gx, y, gz), 'matte_voxel');
            } else if (isOilSheen) {
              g.set(gx, y, gz, pal.saffronSheen(gx, y, gz), 'translucent_crystal');
            } else {
              const col = r < 5.5 ? pal.bisqueBright(gx, y, gz) : pal.bisqueRich(gx, y, gz);
              g.set(gx, y, gz, col, 'glazed_ceramic');
            }
          } else {
            g.set(gx, y, gz, pal.bisqueDeep(gx, y, gz), 'glazed_ceramic');
          }
        }
      }
    }
  }

  // 2. Twin arched porcelain loop ear handles on -X and +X sides (gy = 8..13)
  for (const side of [-1, 1]) {
    for (let y = 8; y <= 13; y += 1) {
      for (let dz = -2; dz <= 2; dz += 1) {
        const reach = (y >= 10 && y <= 12) ? 3 : 2;
        for (let step = 0; step <= reach; step += 1) {
          // Hollow open loop center for classic tureen ear handle
          if (y >= 9 && y <= 11 && Math.abs(dz) <= 1 && step === 1) continue;
          const gx = bx + side * (12 + step);
          const gz = bz + dz;
          const isGoldAccent = y === 13 && dz === 0 && step >= 1;
          const isCobaltStripe = y === 12 && step === reach;
          if (isGoldAccent) {
            g.set(gx, y, gz, pal.goldTrim(gx, y, gz), 'metallic_forged');
          } else {
            g.set(gx, y, gz, isCobaltStripe ? pal.cobaltBlue(gx, y, gz) : pal.porcelainBright(gx, y, gz), 'glazed_ceramic');
          }
        }
      }
    }
  }

  // 3. Whole curled crimson-and-ivory rock-lobster tail resting atop the bisque (gy = 12..15)
  const segments = [
    { ox: -5, oz: -2, r: 2.3, yBase: 12, isMeat: true },
    { ox: -3, oz: -3, r: 2.5, yBase: 12, isMeat: false },
    { ox: 0, oz: -3, r: 2.6, yBase: 13, isMeat: false },
    { ox: 3, oz: -2, r: 2.4, yBase: 13, isMeat: false },
    { ox: 5, oz: 0, r: 2.1, yBase: 12, isMeat: false },
    { ox: 6, oz: 2, r: 1.8, yBase: 12, isMeat: false },
  ];
  for (let si = 0; si < segments.length; si += 1) {
    const seg = segments[si];
    const rInt = Math.ceil(seg.r);
    for (let dy = 0; dy <= 2; dy += 1) {
      for (let dz = -rInt; dz <= rInt; dz += 1) {
        for (let dx = -rInt; dx <= rInt; dx += 1) {
          const d = Math.hypot(dx, dz, dy * 1.15);
          if (d > seg.r) continue;
          const gx = bx + seg.ox + dx;
          const gy = seg.yBase + dy;
          const gz = bz + seg.oz + dz;
          const isRidgeBand = dy >= 1 && (si % 2 === 0);
          let col;
          if (seg.isMeat && dx <= 0) {
            col = pal.lobsterMeat(gx, gy, gz);
          } else if (dy === 0 && dz > 0) {
            col = pal.lobsterMeat(gx, gy, gz);
          } else {
            col = isRidgeBand ? pal.lobsterCrimson(gx, gy, gz) : pal.lobsterCoral(gx, gy, gz);
          }
          g.set(gx, gy, gz, col, 'matte_voxel');
        }
      }
    }
  }
  // Fanned crimson lobster tail flippers curving off the right end (ox = 7..9, oz = 3..6)
  const fanVoxels = [
    [7, 12, 3], [8, 12, 3], [8, 13, 4], [9, 13, 4],
    [7, 12, 4], [8, 12, 5], [7, 13, 5], [6, 12, 4],
  ];
  for (const [fx, fy, fz] of fanVoxels) {
    g.set(bx + fx, fy, bz + fz, pal.lobsterDeepRed(bx + fx, fy, bz + fz), 'matte_voxel');
  }

  // 4. Crimson saffron threads, bright green chive flecks & two toasted sourdough croutons (gy = 12)
  const saffronThreads = [
    [-4, 3], [-3, 3], [-2, 4], [1, 4], [2, 5], [0, 2], [-1, 1],
  ];
  for (const [sx, sz] of saffronThreads) {
    g.set(bx + sx, 12, bz + sz, pal.saffronThread(bx + sx, 12, bz + sz), 'matte_voxel');
  }

  const chives = [
    [-6, 1], [-2, 6], [3, 4], [1, 1],
  ];
  for (const [cx, cz] of chives) {
    g.set(bx + cx, 12, bz + cz, pal.chiveGreen(bx + cx, 12, bz + cz), 'matte_voxel');
  }

  // Two golden butter-toasted sourdough croutons floating at front-left of bisque
  for (const [crx, crz] of [[bx - 4, bz + 5], [bx + 1, bz + 6]]) {
    for (let dz = 0; dz <= 1; dz += 1) {
      for (let dx = 0; dx <= 1; dx += 1) {
        g.set(crx + dx, 12, crz + dz, pal.croutonGold(crx + dx, 12, crz + dz), 'matte_voxel');
      }
    }
  }
}

/**
 * Sculpts the resting domed blue-and-white porcelain tureen lid with gold
 * finial on the right-rear of the underplate and the chased sterling-silver
 * admiralty soup spoon along the front edge.
 */
function buildLidAndSilverSpoon(g, pal) {
  // 1. Resting domed porcelain tureen lid leaning slightly on the right-rear (lx = 47, lz = 19, gy = 2..8)
  const lx = 47;
  const lz = 19;
  for (let dz = -7; dz <= 7; dz += 1) {
    for (let dx = -7; dx <= 7; dx += 1) {
      const r = Math.hypot(dx, dz);
      if (r > 7.2) continue;
      const gx = lx + dx;
      const gz = lz + dz;
      const domeH = Math.round(Math.sqrt(Math.max(0, 1 - (r / 7.5) * (r / 7.5))) * 4.2);
      const yTop = 3 + domeH;
      const isCobaltRing = r >= 4.2 && r <= 5.6;
      const isGoldEdge = r >= 6.4;

      g.set(gx, 2, gz, pal.porcelainShadow(gx, 2, gz), 'glazed_ceramic');
      if (isGoldEdge) {
        g.set(gx, 3, gz, pal.goldTrim(gx, 3, gz), 'metallic_forged');
      } else {
        for (let y = 3; y <= yTop; y += 1) {
          const col = (y === yTop && isCobaltRing) ? pal.cobaltBlue(gx, y, gz) : pal.porcelainBright(gx, y, gz);
          g.set(gx, y, gz, col, 'glazed_ceramic');
        }
      }
    }
  }
  // Gilded brass finial knob atop the porcelain lid (gy = 8..9)
  for (let dz = -1; dz <= 1; dz += 1) {
    for (let dx = -1; dx <= 1; dx += 1) {
      if (Math.abs(dx) + Math.abs(dz) > 1) continue;
      g.set(lx + dx, 8, lz + dz, pal.goldTrim(lx + dx, 8, lz + dz), 'metallic_forged');
    }
  }
  g.set(lx, 9, lz, pal.goldBright(lx, 9, lz), 'metallic_forged');

  // 2. Chased sterling-silver admiralty soup spoon along the front rim (z = 35..38, gy = 2..3)
  const spz = 36;
  // Admiralty trefoil silver handle shaft (x = 16..37)
  for (let x = 16; x <= 37; x += 1) {
    const isTrefoil = x <= 19;
    const isChase = x % 4 === 0;
    g.set(x, 2, spz, isChase ? pal.silverShadow(x, 2, spz) : pal.silverMain(x, 2, spz), 'metallic_forged');
    if (isTrefoil) {
      g.set(x, 2, spz - 1, pal.silverBright(x, 2, spz - 1), 'metallic_forged');
      g.set(x, 2, spz + 1, pal.silverBright(x, 2, spz + 1), 'metallic_forged');
    }
  }
  // Deep round silver bouillon soup-spoon bowl (x = 38..46, z = spz-2 .. spz+2, gy = 2..3)
  for (let dz = -2; dz <= 2; dz += 1) {
    for (let dx = -4; dx <= 4; dx += 1) {
      const e = Math.hypot(dx / 4.2, dz / 2.6);
      if (e > 1.0) continue;
      const gx = 42 + dx;
      const gz = spz + dz;
      g.set(gx, 2, gz, pal.silverMain(gx, 2, gz), 'metallic_forged');
      if (e >= 0.62) {
        g.set(gx, 3, gz, pal.silverBright(gx, 3, gz), 'metallic_forged');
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
    porcelainShadow: paint('glaze', 0xd7dce3),
    porcelainMain: paint('glaze', 0xf0f2f5),
    porcelainBright: paint('glaze', 0xfcfdfe),

    cobaltBlue: paint('glaze', 0x244d8f),
    cobaltDeep: paint('glaze', 0x173466),

    goldTrim: paint('metal', 0xd6a53a),
    goldBright: paint('metal', 0xf2c85b),
    silverShadow: paint('metal', 0x9ca6b2),
    silverMain: paint('metal', 0xcad2dc),
    silverBright: paint('metal', 0xe8eef5),

    bisqueDeep: paint('glaze', 0xb84c14),
    bisqueRich: paint('glaze', 0xd9681e),
    bisqueBright: paint('glaze', 0xeb862f),
    saffronSheen: paint('glaze', 0xf5ab3d),

    creamSwirl: paint('plaster', 0xfcf6e8),
    saffronThread: paint('plaster', 0xb51818),
    chiveGreen: paint('plaster', 0x3b8c42),
    croutonGold: paint('plaster', 0xd69b42),

    lobsterCrimson: paint('plaster', 0xc92a22),
    lobsterCoral: paint('plaster', 0xe64935),
    lobsterDeepRed: paint('plaster', 0x911914),
    lobsterMeat: paint('plaster', 0xf7e8dc),
  };

  // 1. Scalloped blue-and-white maritime porcelain underplate grounded flush at gy = 0
  buildPorcelainUnderplate(g, pal);

  // 2. Two-handled porcelain soup tureen, saffron lobster bisque, cream swirl & rock-lobster tail
  buildPorcelainTureenAndBisque(g, pal);

  // 3. Resting domed porcelain lid & chased sterling-silver admiralty soup spoon
  buildLidAndSilverSpoon(g, pal);

  const handle = finish(id, g, { ...ctx, lodLevel, lod: lodLevel }, {
    spec,
    atomicSpec,
    groundOffsetY: 0,
    kineticParts,
  });
  handle.spec = spec;
  handle.atomicSpec = atomicSpec;
  handle.furnishingMeta = furnishingMeta;
  handle.groundOffsetY = 0;
  handle.lodLevel = lodLevel;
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
  min: Object.freeze({ x: -0.168, y: 0, z: -0.126 }),
  max: Object.freeze({ x: 0.168, y: 0.096, z: 0.126 }),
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
  name: '白瓷双耳汤盅藏红花龙虾浓汤',
  nameEn: 'Porcelain Two-Handled Tureen of Saffron Rock-Lobster Bisque',
  lore: '青花描金海事白瓷托盘上端放白瓷双耳汤盅与敞开的圆顶瓷盖，金橙色藏红花奶油龙虾浓汤面点缀鲜奶油旋纹、藏红花丝、烤面包丁与整段绯红岩龙虾尾，旁配锻银海事汤勺。',
  category: 'small_prop',
  domain: 'culinary_tableware',
  craftTier: MASTER,
  tags: Object.freeze(['culinary', 'tableware', 'soup', 'bisque', 'lobster', 'saffron', 'greyharbor', 'cultures']),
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
    sharedMaterialKeys: Object.freeze(['glazed_ceramic', 'metallic_forged', 'matte_voxel', 'translucent_crystal']),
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
