/**
 * @file src/content/packs/flora/rare_crops_orchards_and_crafts/p5d_har_fruitwood_smoked_venison.js
 * Session 5 Phase 5 (Wave P5F11 / Seat neon04) standalone dish_tableware module:
 * `c9_har_fruitwood_smoked_venison` (`pack_c9_rare_crops_orchards_and_crafts`).
 *
 * Applewood Smoked Venison Rack (果木熏鹿排):
 * - Heavy reddish-gold applewood carving board with recessed perimeter juice
 *   groove strictly grounded at y = 0 (`matte_voxel`).
 * - Four thick-cut bone-in applewood-smoked venison rack chops arranged in an
 *   interlocking crossed rack showing charred smoke-bark crust, juicy rosy-pink
 *   medium-rare cut faces, and protruding clean ivory frenched rib bones.
 * - Paired with a fluted ceramic ramekin brimming with glossy dark-ruby wild
 *   berry reduction sauce (`glazed_ceramic`), a caramelized halved roasted
 *   garlic bulb, fresh rosemary sprigs (`matte_voxel`), and a riveted forged
 *   steel steak knife resting along the front edge (`metallic_forged`).
 */

import { grid, paint, strand, finish, MASTER } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';

export const ASSET_ID = 'c9_har_fruitwood_smoked_venison';
export const entryId = ASSET_ID;
export const PACK_ID = 'pack_c9_rare_crops_orchards_and_crafts';
export const VOXEL_SIZE = 0.006;

const VS = VOXEL_SIZE;
const GRID_W = 62;
const GRID_H = 26;
const GRID_D = 42;
const BOARD_CX = 31;
const BOARD_CZ = 21;
const SAUCE_CX = 48;
const SAUCE_CZ = 13;
const GARLIC_CX = 44;
const GARLIC_CZ = 23;

export const spec = Object.freeze({
  id: ASSET_ID,
  name: '果木熏鹿排',
  nameEn: 'Applewood Smoked Venison Rack',
  category: 'small_prop',
  subCategory: 'orchard_smoked_venison_rack',
  voxelSizeMeters: VOXEL_SIZE,
  thermal: Object.freeze({ state: 'hot', foodSurfaceY: 0.084 }),
  serving: Object.freeze({ portions: 2, style: 'carving_board_venison_rack' }),
});

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze([
      'venison',
      'rack',
      'smoked',
      'applewood',
      'berry_sauce',
      'rosemary',
      'carving_board',
      'small_prop',
    ]),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.36, 0.14, 0.23]),
      }),
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.36, 0.14, 0.23]),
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
              let score = dy === 0 ? (2 - oy) : (oy + 1);
              if (matKey === 'metallic_forged') score += 3;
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
 * Stamps the heavy applewood carving board with recessed perimeter juice groove
 * strictly grounded at gy = 0..2 (`matte_voxel` + subtle glossy jus in groove).
 */
function buildApplewoodCarvingBoard(g, pal) {
  for (let y = 0; y <= 2; y += 1) {
    const shrink = y === 0 ? 0.6 : 0;
    for (let z = 2; z <= GRID_D - 3; z += 1) {
      for (let x = 2; x <= GRID_W - 3; x += 1) {
        const d = roundedRectSDF(x, z, BOARD_CX, BOARD_CZ, 27.6 - shrink, 16.8 - shrink, 3.4);
        if (d > 0) continue;

        // Recessed perimeter juice groove at gy = 2
        const isGroove = y === 2 && d >= -3.1 && d <= -2.1;
        if (isGroove) continue;

        // Subtle pooled savory meat jus in the juice groove beneath the rack (gy = 1)
        const isJusPool = y === 1 && d >= -3.1 && d <= -2.1 && x <= 38 && z >= 18;
        if (isJusPool) {
          g.set(x, y, z, pal.berryDeep(x, y, z), 'glazed_ceramic');
          continue;
        }

        const isBevel = y === 0 || d >= -1.0;
        const grain = Math.floor(z + Math.sin(x * 0.14) * 1.4);
        let col = pal.applewoodMid(x, y, z);
        if (isBevel) col = pal.applewoodDark(x, y, z);
        else if (grain % 4 === 0) col = pal.applewoodGrain(x, y, z);
        else if (hash3D(x, y, z, 23) > 0.72) col = pal.applewoodLight(x, y, z);
        g.set(x, y, z, col, 'matte_voxel');
      }
    }
  }
}

/**
 * Stamps one thick-cut applewood-smoked bone-in venison rack chop showing
 * charred smoke crust, rosy-pink medium-rare cut face, and a clean rising
 * ivory frenched rib bone.
 */
function stampVenisonRackChop(g, cfg, pal) {
  const { cx, cz, yBase, dirX, dirZ, seed } = cfg;
  const len = Math.hypot(dirX, dirZ) || 1;
  const ux = dirX / len;
  const uz = dirZ / len;
  const vx = -uz;
  const vz = ux;

  // 1. Thick meaty loin chop eye (u in [-5..5], v in [-3..3], dy in [0..6])
  for (let dy = 0; dy <= 6; dy += 1) {
    const gy = yBase + dy;
    if (gy < 3 || gy >= GRID_H - 1) continue;
    const shrink = dy === 0 || dy === 6 ? 0.82 : 1.0;

    for (let v = -4; v <= 4; v += 1) {
      for (let u = -6; u <= 6; u += 1) {
        const ell = Math.hypot(u / (5.4 * shrink), v / (3.3 * shrink));
        if (ell > 1.0) continue;

        const gx = Math.round(cx + u * ux + v * vx);
        const gz = Math.round(cz + u * uz + v * vz);
        if (gx < 3 || gx >= GRID_W - 3 || gz < 3 || gz >= GRID_D - 3) continue;

        const n = hash3D(gx * 3, gy * 5, gz * 7, seed);
        // Rosy-pink medium-rare cut face visible on the flat broad sides (|v| >= 2.2)
        const isCutFace = Math.abs(v) >= 2.1 && dy >= 1 && dy <= 5 && Math.abs(u) <= 4.0;
        const isJusGlaze = dy === 6 && n > 0.76;

        if (isJusGlaze) {
          g.set(gx, gy, gz, pal.berryRuby(gx, gy, gz), 'glazed_ceramic');
        } else if (isCutFace) {
          const isHeart = Math.abs(u) <= 2.4 && dy >= 2 && dy <= 4;
          const col = isHeart ? pal.venisonRosy(gx, gy, gz) : pal.venisonPinkMid(gx, gy, gz);
          g.set(gx, gy, gz, col, 'matte_voxel');
        } else {
          // Applewood-smoked dark mahogany bark crust
          const col = n < 0.3 ? pal.smokeChar(gx, gy, gz)
            : (n > 0.68 ? pal.smokeWarm(gx, gy, gz) : pal.smokeBark(gx, gy, gz));
          g.set(gx, gy, gz, col, 'matte_voxel');
        }
      }
    }
  }

  // 2. Clean protruding ivory frenched rib bone rising diagonally out of the chop
  const bonePts = [
    [Math.round(cx + 3 * ux), yBase + 4, Math.round(cz + 3 * uz)],
    [Math.round(cx + 7 * ux), yBase + 9, Math.round(cz + 7 * uz)],
    [Math.round(cx + 10 * ux), yBase + 14, Math.round(cz + 10 * uz)],
    [Math.round(cx + 12 * ux), yBase + 17, Math.round(cz + 12 * uz)],
  ];
  strand(g, bonePts, (x, y, z) => (y >= yBase + 14 ? pal.boneLight(x, y, z) : pal.boneIvory(x, y, z)), 0, 'matte_voxel');
  strand(
    g,
    bonePts.map(([px, py, pz]) => [px, py, pz + 1]),
    (x, y, z) => pal.boneShade(x, y, z),
    0,
    'matte_voxel',
  );
}

/**
 * Stamps the fluted ceramic sauce ramekin brimming with glossy dark-ruby wild
 * berry reduction sauce (`glazed_ceramic`), halved roasted garlic bulb, fresh
 * rosemary sprigs, and the riveted forged-steel steak knife.
 */
function buildSauceGarlicRosemaryAndKnife(g, pal) {
  // 1. Fluted cream-ivory ceramic ramekin (gy = 3..9, glazed_ceramic)
  for (let y = 3; y <= 9; y += 1) {
    const baseR = y <= 4 ? 4.8 : 5.4 + (y - 4) * 0.14;
    const rIn = y <= 4 ? 0 : baseR - 1.3;
    const span = Math.ceil(baseR) + 1;
    for (let dz = -span; dz <= span; dz += 1) {
      for (let dx = -span; dx <= span; dx += 1) {
        const r = Math.hypot(dx, dz);
        const flute = Math.cos(Math.atan2(dz, dx) * 14) * 0.25;
        if (r > baseR + flute) continue;
        const x = SAUCE_CX + dx;
        const z = SAUCE_CZ + dz;

        if (r >= rIn) {
          const isRimBand = y === 9;
          const col = isRimBand ? pal.ceramicRim(x, y, z)
            : (flute > 0.05 ? pal.ceramicBright(x, y, z) : pal.ceramicCream(x, y, z));
          g.set(x, y, z, col, 'glazed_ceramic');
        } else if (y >= 6 && y <= 8) {
          // Glossy dark-ruby wild-berry reduction sauce
          const n = hash3D(x, y, z, 127);
          const col = y === 8 && n > 0.62 ? pal.berryRuby(x, y, z) : pal.berryDeep(x, y, z);
          g.set(x, y, z, col, 'glazed_ceramic');
        }
      }
    }
  }
  // Two plump glossy wild berries crowning the berry sauce (gy = 9)
  for (const [bx, bz] of [[SAUCE_CX - 1, SAUCE_CZ], [SAUCE_CX + 2, SAUCE_CZ + 1]]) {
    g.set(bx, 9, bz, pal.berryBright(bx, 9, bz), 'glazed_ceramic');
    g.set(bx + 1, 9, bz, pal.berryRuby(bx + 1, 9, bz), 'glazed_ceramic');
  }

  // 2. Halved caramelized roasted garlic bulb resting on the board (gy = 3..7)
  for (let dy = 0; dy <= 4; dy += 1) {
    const rLim = dy === 0 ? 3.2 : (dy <= 2 ? 3.8 : (dy === 3 ? 3.1 : 1.8));
    for (let dz = -4; dz <= 4; dz += 1) {
      for (let dx = -4; dx <= 4; dx += 1) {
        const r = Math.hypot(dx, dz);
        if (r > rLim) continue;
        const x = GARLIC_CX + dx;
        const y = 3 + dy;
        const z = GARLIC_CZ + dz;
        const ang = Math.atan2(dz, dx);
        const cloveWave = Math.cos(ang * 6);
        if (dy >= 3 && r < rLim - 0.8) {
          // Caramelized golden roasted garlic clove face
          const col = cloveWave > 0.1 ? pal.garlicGold(x, y, z) : pal.garlicRoast(x, y, z);
          g.set(x, y, z, col, 'glazed_ceramic');
        } else {
          const col = cloveWave > 0.2 ? pal.garlicPaper(x, y, z) : pal.garlicSkinDark(x, y, z);
          g.set(x, y, z, col, 'matte_voxel');
        }
      }
    }
  }

  // 3. Fresh pine-green rosemary sprigs draped beside the venison rack & garlic
  const sprigs = [
    [[14, 10, 22], [19, 11, 20], [25, 11, 18], [30, 10, 17]],
    [[37, 4, 24], [40, 4, 26], [44, 5, 27]],
  ];
  for (let s = 0; s < sprigs.length; s += 1) {
    const pts = sprigs[s];
    strand(g, pts, (x, y, z) => pal.rosemaryStem(x, y, z), 0, 'matte_voxel');
    for (let i = 0; i < pts.length - 1; i += 1) {
      const [px, py, pz] = pts[i];
      const side = i % 2 === 0 ? 1 : -1;
      strand(
        g,
        [[px, py, pz], [px + 1, py + 1, pz + side * 2]],
        (x, y, z) => (i % 2 === 0 ? pal.rosemaryBright(x, y, z) : pal.rosemaryDeep(x, y, z)),
        0,
        'matte_voxel',
      );
    }
  }

  // 4. Riveted forged-steel pointed steak knife along the front board edge (gy = 3..4)
  const kz = 32;
  for (let x = 16; x <= 39; x += 1) {
    const isTip = x <= 20;
    const zMin = isTip ? kz : kz - 1;
    const zMax = isTip ? kz : kz + 1;
    for (let z = zMin; z <= zMax; z += 1) {
      if (x <= 17 && z !== kz) continue;
      const col = z === kz - 1 ? pal.steelSpine(x, 3, z) : pal.steelBright(x, 3, z);
      g.set(x, 3, z, col, 'metallic_forged');
    }
  }
  // Forged steel bolster collar (x = 40)
  for (let z = kz - 1; z <= kz + 1; z += 1) {
    g.set(40, 3, z, pal.steelSpine(40, 3, z), 'metallic_forged');
    g.set(40, 4, z, pal.steelBright(40, 4, z), 'metallic_forged');
  }
  // Dark walnut steak knife handle with brass rivets (x = 41..52)
  for (let x = 41; x <= 52; x += 1) {
    for (let y = 3; y <= 4; y += 1) {
      for (let z = kz - 1; z <= kz + 1; z += 1) {
        if (x === 52 && Math.abs(z - kz) > 0) continue;
        const isRivet = y === 4 && z === kz && (x === 44 || x === 48);
        if (isRivet) {
          g.set(x, y, z, pal.brassRivet(x, y, z), 'metallic_forged');
        } else {
          g.set(x, y, z, y === 4 ? pal.handleWarm(x, y, z) : pal.handleDark(x, y, z), 'matte_voxel');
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
    applewoodDark: paint('timber', 0x5c301c),
    applewoodMid: paint('timber', 0x8f4e2d),
    applewoodGrain: paint('timber', 0x733c22),
    applewoodLight: paint('timber', 0xb56d45),

    smokeChar: paint('plaster', 0x29150f),
    smokeBark: paint('plaster', 0x4d2319),
    smokeWarm: paint('plaster', 0x6e3424),
    venisonPinkMid: paint('plaster', 0xa63240),
    venisonRosy: paint('plaster', 0xd15262),

    boneShade: paint('plaster', 0xd1c7b4),
    boneIvory: paint('plaster', 0xebe3d3),
    boneLight: paint('plaster', 0xfaf6ec),

    ceramicCream: paint('glaze', 0xebe3d5),
    ceramicBright: paint('glaze', 0xfaf6ee),
    ceramicRim: paint('glaze', 0x782432),

    berryDeep: paint('glaze', 0x3d0917),
    berryRuby: paint('glaze', 0x7a122c),
    berryBright: paint('glaze', 0xb82144),

    garlicPaper: paint('plaster', 0xe6d7bc),
    garlicSkinDark: paint('plaster', 0xb89c74),
    garlicGold: paint('glaze', 0xd69638),
    garlicRoast: paint('glaze', 0x8c4e1c),

    rosemaryStem: paint('timber', 0x594228),
    rosemaryDeep: paint('plaster', 0x205729),
    rosemaryBright: paint('plaster', 0x3e8c45),

    steelSpine: paint('metal', 0x8a939e),
    steelBright: paint('metal', 0xd1d9e3),
    brassRivet: paint('metal', 0xe3bc54),
    handleDark: paint('timber', 0x2b190f),
    handleWarm: paint('timber', 0x4d2d1b),
  };

  // 1. Heavy applewood carving board with perimeter juice groove grounded at gy = 0
  buildApplewoodCarvingBoard(g, pal);

  // 2. Four crossed interlocking thick-cut applewood-smoked bone-in venison chops
  stampVenisonRackChop(g, { cx: 16, cz: 15, yBase: 3, dirX: 0.72, dirZ: 0.68, seed: 211 }, pal);
  stampVenisonRackChop(g, { cx: 23, cz: 14, yBase: 3, dirX: 0.65, dirZ: 0.76, seed: 223 }, pal);
  stampVenisonRackChop(g, { cx: 29, cz: 22, yBase: 3, dirX: -0.74, dirZ: -0.67, seed: 239 }, pal);
  stampVenisonRackChop(g, { cx: 21, cz: 23, yBase: 4, dirX: -0.68, dirZ: -0.73, seed: 251 }, pal);

  // 3. Fluted ceramic wild-berry sauce ramekin, roasted garlic, rosemary & steak knife
  buildSauceGarlicRosemaryAndKnife(g, pal);

  // Unified 2x voxel grid downsample for LOD1 preserving all silhouettes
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
  min: Object.freeze({ x: -0.171, y: 0, z: -0.105 }),
  max: Object.freeze({ x: 0.171, y: 0.132, z: 0.105 }),
});

export const ASSET_ENTRY = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  id: ASSET_ID,
  itemId: ASSET_ID,
  packId: PACK_ID,
  name: '果木熏鹿排',
  nameEn: 'Applewood Smoked Venison Rack',
  lore: '苹果木屑慢熏三时的厚切带骨鹿排，外焦里嫩锁住粉红肉汁，佐以酸甜野莓浓酱与迷迭香烤蒜头。',
  category: 'small_prop',
  domain: 'culinary_tableware',
  craftTier: MASTER,
  tags: Object.freeze([
    'culinary',
    'venison',
    'rack',
    'smoked',
    'applewood',
    'berry_sauce',
    'rosemary',
    'small_prop',
  ]),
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
