/**
 * @file src/content/packs/cultures/ironthorn_frostpass_garrison/p5d_pine_needle_butter_hot_broth.js
 * Session 5 Phase 5 (Wave P5F07 / Seat neon04) standalone dish_tableware module:
 * `c4_it_dish_pine_needle_butter_hot_broth` (`pack_c4_culture_ironthorn_frostpass_garrison`).
 *
 * Iron-Banded Wooden Bowl Yak-Butter and Pine-Needle Hot Broth
 * (包铁木钵酥油松针驱寒浓肉汤):
 * - Thick lathe-turned birchwood deep-bellied garrison bowl strictly grounded
 *   at y = 0 (`matte_voxel`), bound with twin riveted black forged-iron hoops
 *   and vertical iron strap clasps (`metallic_forged`).
 * - Filled with piping-hot bone broth crowned by a rich glossy golden highland
 *   yak-butter oil slick (`glazed_ceramic`), hearty braised meat chunks, a
 *   marrow bone, crisp frost-pine needle sprigs, a carved birch garrison spoon
 *   resting across the rim (`matte_voxel`), and curling hot steam wisps
 *   (`translucent_crystal`).
 */

import { grid, paint, strand, finish, MASTER } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';

export const ASSET_ID = 'c4_it_dish_pine_needle_butter_hot_broth';
export const entryId = ASSET_ID;
export const PACK_ID = 'pack_c4_culture_ironthorn_frostpass_garrison';
export const VOXEL_SIZE = 0.006;

const VS = VOXEL_SIZE;
const GRID_W = 48;
const GRID_H = 34;
const GRID_D = 46;
const CX = 22;
const CZ = 23;

export const spec = Object.freeze({
  id: ASSET_ID,
  name: '包铁木钵酥油松针驱寒浓肉汤',
  nameEn: 'Iron-Banded Wooden Bowl Yak-Butter and Pine-Needle Hot Broth',
  category: 'small_prop',
  subCategory: 'garrison_hot_broth_bowl',
  voxelSizeMeters: VOXEL_SIZE,
  thermal: Object.freeze({ state: 'hot', foodSurfaceY: 0.096 }),
  serving: Object.freeze({ portions: 1, style: 'iron_banded_wooden_bowl' }),
});

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze([
      'broth',
      'stew',
      'yak_butter',
      'pine_needle',
      'wooden_bowl',
      'garrison',
      'frostpass',
      'small_prop',
    ]),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.28, 0.2, 0.26]),
      }),
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.28, 0.2, 0.26]),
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
 * Stamps the thick lathe-turned birchwood deep-bellied garrison bowl strictly
 * grounded at gy = 0..19 (`matte_voxel`), bound with twin riveted black
 * forged-iron hoops and vertical side clasps (`metallic_forged`).
 */
function buildIronBandedBirchBowl(g, pal) {
  // 1. Solid thick turned birch bowl foot & base (gy = 0..4)
  const baseProfile = [
    [0, 10.6],
    [1, 11.8],
    [2, 13.0],
    [3, 14.2],
    [4, 15.1],
  ];
  for (const [y, rOut] of baseProfile) {
    const span = Math.ceil(rOut) + 1;
    for (let dz = -span; dz <= span; dz += 1) {
      for (let dx = -span; dx <= span; dx += 1) {
        const r = Math.hypot(dx, dz);
        if (r > rOut) continue;
        const x = CX + dx;
        const z = CZ + dz;
        const col = y === 0 || r >= rOut - 1.2 ? pal.birchDark(x, y, z) : pal.birchMid(x, y, z);
        g.set(x, y, z, col, 'matte_voxel');
      }
    }
  }

  // 2. Deep curved birch bowl walls (gy = 5..19) with twin riveted black-iron hoops
  const wallProfile = [
    [5, 15.7, 12.2],
    [6, 16.2, 12.8],
    [7, 16.5, 13.1],
    [8, 16.7, 13.3],
    [9, 16.8, 13.5],
    [10, 16.9, 13.6],
    [11, 16.9, 13.6],
    [12, 16.8, 13.6],
    [13, 16.7, 13.5],
    [14, 16.6, 13.5],
    [15, 16.5, 13.4],
    [16, 16.4, 13.4],
    [17, 16.3, 13.4],
    [18, 16.2, 13.5],
    [19, 15.9, 13.7],
  ];

  for (const [y, rOut, rIn] of wallProfile) {
    const isHoopBand = y === 7 || y === 8 || y === 14 || y === 15;
    const effOut = isHoopBand ? rOut + 0.5 : rOut;
    const span = Math.ceil(effOut) + 2;

    for (let dz = -span; dz <= span; dz += 1) {
      for (let dx = -span; dx <= span; dx += 1) {
        const r = Math.hypot(dx, dz);
        if (r < rIn || r > effOut) continue;
        const x = CX + dx;
        const z = CZ + dz;
        const ang = Math.atan2(dz, dx);

        // Twin black forged-iron hoops on outer perimeter
        if (isHoopBand && r >= rOut - 0.6) {
          const isRivet = (y === 8 || y === 15) && Math.abs(Math.sin(ang * 4)) < 0.14;
          const col = isRivet ? pal.ironRivet(x, y, z)
            : (y === 8 || y === 15 ? pal.ironSheen(x, y, z) : pal.ironDark(x, y, z));
          g.set(x, y, z, col, 'metallic_forged');
          continue;
        }

        // Two vertical iron strap-clasps joining the upper & lower hoops on -X and +X
        if (y >= 7 && y <= 15 && r >= rOut - 0.5 && Math.abs(dz) <= 1.4 && Math.abs(dx) >= rOut - 2.0) {
          g.set(x, y, z, pal.ironSheen(x, y, z), 'metallic_forged');
          continue;
        }

        // Lathe-turned birchwood grain with subtle horizontal turning rings
        const isRim = y >= 18;
        const isInner = r <= rIn + 1.1;
        const ringTone = y % 3 === 0;
        let col = pal.birchMid(x, y, z);
        if (isInner) col = pal.birchDark(x, y, z);
        else if (isRim) col = pal.birchLight(x, y, z);
        else if (ringTone) col = pal.birchGrain(x, y, z);
        else if (hash3D(x, y, z, 31) > 0.72) col = pal.birchLight(x, y, z);
        g.set(x, y, z, col, 'matte_voxel');
      }
    }
  }
}

/**
 * Stamps the piping-hot bone broth & glossy golden yak-butter oil slick
 * (`glazed_ceramic`, gy = 13..16), hearty braised stew meat chunks, a split
 * marrow bone, frost-pine needle sprigs, and curling hot steam wisps.
 */
function buildBrothMeatAndPineNeedles(g, pal) {
  // 1. Creamy bone broth & rich golden yak-butter surface (gy = 13..16)
  for (let y = 13; y <= 16; y += 1) {
    for (let dz = -14; dz <= 14; dz += 1) {
      for (let dx = -14; dx <= 14; dx += 1) {
        const r = Math.hypot(dx, dz);
        if (r > 13.3) continue;
        const x = CX + dx;
        const z = CZ + dz;
        if (y === 16) {
          // Swirling golden yak-butter oil rings floating over milky bone broth
          const ang = Math.atan2(dz, dx);
          const swirl = Math.sin(r * 0.7 + ang * 2.5) + Math.cos(dx * 0.35 - dz * 0.3) * 0.5;
          const n = hash3D(x, y, z, 67);
          let col = pal.brothCream(x, y, z);
          if (swirl > 0.35 || r > 11.2) {
            col = n > 0.65 ? pal.butterBright(x, y, z) : pal.butterGold(x, y, z);
          } else if (swirl > -0.25) {
            col = pal.butterRich(x, y, z);
          }
          g.set(x, y, z, col, 'glazed_ceramic');
        } else {
          g.set(x, y, z, pal.brothDeep(x, y, z), 'glazed_ceramic');
        }
      }
    }
  }

  // 2. Hearty braised yak/mutton stew meat chunks peeking above the broth (gy = 15..18)
  const meats = [
    { cx: CX - 5, cz: CZ - 3, rx: 3.4, rz: 2.8, h: 3 },
    { cx: CX + 4, cz: CZ + 4, rx: 3.2, rz: 2.6, h: 3 },
    { cx: CX - 4, cz: CZ + 6, rx: 2.8, rz: 2.3, h: 2 },
    { cx: CX + 2, cz: CZ - 6, rx: 2.7, rz: 2.4, h: 2 },
  ];
  for (let i = 0; i < meats.length; i += 1) {
    const m = meats[i];
    for (let dy = 0; dy <= m.h; dy += 1) {
      const shrink = dy === m.h ? 0.72 : 1.0;
      for (let dz = -4; dz <= 4; dz += 1) {
        for (let dx = -4; dx <= 4; dx += 1) {
          const ell = Math.hypot(dx / (m.rx * shrink), dz / (m.rz * shrink));
          if (ell > 1.0) continue;
          const x = Math.round(m.cx + dx);
          const y = 15 + dy;
          const z = Math.round(m.cz + dz);
          const n = hash3D(x, y, z, 97 + i);
          // Glossy butter glaze flecks on the top of braised meat chunks
          if (dy === m.h && n > 0.72) {
            g.set(x, y, z, pal.butterGold(x, y, z), 'glazed_ceramic');
          } else {
            const col = dy === m.h && n < 0.35 ? pal.meatSear(x, y, z)
              : (n > 0.45 ? pal.meatMid(x, y, z) : pal.meatDark(x, y, z));
            g.set(x, y, z, col, 'matte_voxel');
          }
        }
      }
    }
  }

  // 3. Split highland marrow bone rising near the center-left (gy = 15..19)
  const bx = CX - 1;
  const bz = CZ + 1;
  for (let y = 15; y <= 19; y += 1) {
    for (let dz = -3; dz <= 3; dz += 1) {
      for (let dx = -3; dx <= 3; dx += 1) {
        const r = Math.hypot(dx / 2.6, dz / 2.2);
        if (r > 1.0) continue;
        const x = bx + dx;
        const z = bz + dz;
        if (r <= 0.58) {
          // Rich glossy golden-amber bone marrow center
          g.set(x, y, z, pal.marrowGold(x, y, z), 'glazed_ceramic');
        } else {
          g.set(x, y, z, y === 19 ? pal.boneLight(x, y, z) : pal.boneIvory(x, y, z), 'matte_voxel');
        }
      }
    }
  }

  // 4. Fresh emerald frost-pine needle sprigs fanning across the golden butter surface
  const sprigs = [
    { x0: CX + 5, z0: CZ - 1, baseAng: -0.4 },
    { x0: CX - 7, z0: CZ + 1, baseAng: 2.6 },
    { x0: CX + 1, z0: CZ + 8, baseAng: 1.2 },
  ];
  for (let s = 0; s < sprigs.length; s += 1) {
    const sp = sprigs[s];
    // Central woody pine twig base
    const twigX = Math.round(sp.x0 + Math.cos(sp.baseAng) * 3.0);
    const twigZ = Math.round(sp.z0 + Math.sin(sp.baseAng) * 3.0);
    strand(g, [[sp.x0, 17, sp.z0], [twigX, 17, twigZ]], (x, y, z) => pal.pineTwig(x, y, z), 0, 'matte_voxel');

    // Five slender radiating frost-pine needles per sprig
    for (let k = -2; k <= 2; k += 1) {
      const ang = sp.baseAng + k * 0.28;
      const len = 4.6 - Math.abs(k) * 0.4;
      const tx = Math.round(sp.x0 + Math.cos(ang) * len);
      const tz = Math.round(sp.z0 + Math.sin(ang) * len);
      const ty = Math.abs(k) === 0 ? 18 : 17;
      strand(
        g,
        [[sp.x0, 17, sp.z0], [tx, ty, tz]],
        (x, y, z) => (hash3D(x, y, z, 141 + s * 7 + k) > 0.5
          ? pal.pineBright(x, y, z)
          : pal.pineDeep(x, y, z)),
        0,
        'matte_voxel',
      );
    }
  }

  // 5. Three curling wisps of hot winter-air steam rising from the broth (`translucent_crystal`)
  const plumes = [
    { x0: CX - 4, z0: CZ - 2, y0: 20, y1: 30, phase: 0.3 },
    { x0: CX + 2, z0: CZ + 2, y0: 20, y1: 32, phase: 2.0 },
    { x0: CX - 1, z0: CZ + 5, y0: 20, y1: 28, phase: 4.1 },
  ];
  for (let p = 0; p < plumes.length; p += 1) {
    const pl = plumes[p];
    const pts = [];
    for (let y = pl.y0; y <= pl.y1; y += 2) {
      const t = (y - pl.y0) / Math.max(1, pl.y1 - pl.y0);
      const sx = Math.round(pl.x0 + Math.sin(t * Math.PI * 1.9 + pl.phase) * 1.8);
      const sz = Math.round(pl.z0 + Math.cos(t * Math.PI * 1.5 + pl.phase) * 1.4);
      pts.push([sx, y, sz]);
    }
    strand(g, pts, (x, y, z) => (y >= 27 ? pal.steamLight(x, y, z) : pal.steamMid(x, y, z)), 0, 'translucent_crystal');
  }
}

/**
 * Stamps the sturdy carved birchwood garrison soup spoon resting diagonally
 * across the right-back rim of the bowl (`matte_voxel`, gy = 16..25).
 */
function buildBirchGarrisonSpoon(g, pal) {
  // Oval spoon bowl partially dipped into the golden broth
  const bx = CX + 7;
  const bz = CZ - 5;
  for (let dz = -2; dz <= 2; dz += 1) {
    for (let dx = -3; dx <= 3; dx += 1) {
      const ell = Math.hypot(dx / 2.8, dz / 2.0);
      if (ell > 1.0) continue;
      const x = bx + dx;
      const z = bz + dz;
      const y = ell > 0.6 ? 17 : 16;
      g.set(x, y, z, pal.spoonLight(x, y, z), 'matte_voxel');
    }
  }

  // Sturdy carved birch handle extending up and out over the +X rim (gy = 17..25)
  const handlePts = [
    [CX + 9, 17, CZ - 6],
    [CX + 14, 19, CZ - 8],
    [CX + 19, 22, CZ - 10],
    [CX + 23, 25, CZ - 12],
  ];
  strand(g, handlePts, (x, y, z) => pal.spoonMid(x, y, z), 0, 'matte_voxel');
  strand(
    g,
    handlePts.map(([px, py, pz]) => [px, py, pz + 1]),
    (x, y, z) => pal.spoonDark(x, y, z),
    0,
    'matte_voxel',
  );
  // Broadened carved handle pommel tip
  g.set(CX + 23, 25, CZ - 11, pal.spoonLight(CX + 23, 25, CZ - 11), 'matte_voxel');
  g.set(CX + 24, 25, CZ - 12, pal.spoonLight(CX + 24, 25, CZ - 12), 'matte_voxel');
}

export function build(id = ASSET_ID, ctx = {}) {
  if (id && typeof id === 'object') {
    ctx = id;
    id = ASSET_ID;
  }
  const isLod1 = (ctx?.lodLevel ?? ctx?.lod ?? 0) >= 1;
  const g = grid(GRID_W, GRID_H, GRID_D, VS);

  const pal = {
    birchDark: paint('timber', 0x6e4b2c),
    birchMid: paint('timber', 0xa67c4e),
    birchGrain: paint('timber', 0x876038),
    birchLight: paint('timber', 0xc9a171),

    ironDark: paint('metal', 0x1a1d22),
    ironSheen: paint('metal', 0x3f4652),
    ironRivet: paint('metal', 0x6c7585),

    brothDeep: paint('glaze', 0xb88f4d),
    brothCream: paint('glaze', 0xebd7a7),
    butterRich: paint('glaze', 0xd99b26),
    butterGold: paint('glaze', 0xf2b82e),
    butterBright: paint('glaze', 0xffe066),

    meatDark: paint('plaster', 0x4a2417),
    meatMid: paint('plaster', 0x733b25),
    meatSear: paint('plaster', 0x33160d),

    boneIvory: paint('plaster', 0xe3dac8),
    boneLight: paint('plaster', 0xf5efe2),
    marrowGold: paint('glaze', 0xc97b1e),

    pineTwig: paint('timber', 0x5c3e24),
    pineDeep: paint('plaster', 0x1e5c2c),
    pineBright: paint('plaster', 0x3da34d),

    spoonDark: paint('timber', 0x7a5430),
    spoonMid: paint('timber', 0xb08454),
    spoonLight: paint('timber', 0xd4ac7b),

    steamMid: paint('silk', 0xdde8f2),
    steamLight: paint('silk', 0xf2f8fc),
  };

  // 1. Thick lathe-turned birchwood deep bowl with twin riveted iron hoops (y = 0)
  buildIronBandedBirchBowl(g, pal);

  // 2. Bone broth, golden yak-butter oil slick, braised meat, marrow bone, pine needles & steam
  buildBrothMeatAndPineNeedles(g, pal);

  // 3. Carved birchwood garrison soup spoon resting across the rim
  buildBirchGarrisonSpoon(g, pal);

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
  min: Object.freeze({ x: -0.144, y: 0, z: -0.108 }),
  max: Object.freeze({ x: 0.144, y: 0.198, z: 0.108 }),
});

export const ASSET_ENTRY = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  id: ASSET_ID,
  itemId: ASSET_ID,
  packId: PACK_ID,
  name: '包铁木钵酥油松针驱寒浓肉汤',
  nameEn: 'Iron-Banded Wooden Bowl Yak-Butter and Pine-Needle Hot Broth',
  lore: '厚桦木车削并箍有双道黑铁箍的深腹军用木钵，滚烫骨汤表面浮着一层金黄醇厚的高原牦牛酥油与鲜翠寒松嫩针，专治雪盲虚脱与严寒冻僵。',
  category: 'small_prop',
  domain: 'culinary_tableware',
  craftTier: MASTER,
  tags: Object.freeze([
    'culinary',
    'broth',
    'stew',
    'yak_butter',
    'pine_needle',
    'wooden_bowl',
    'garrison',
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
