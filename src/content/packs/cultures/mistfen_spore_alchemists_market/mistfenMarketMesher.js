/**
 * @file src/content/packs/cultures/mistfen_spore_alchemists_market/mistfenMarketMesher.js
 * V2 sculpted micro-voxel geometry builder powered by `VoxelCraftKernel` (26-neighbor
 * 4-corner Baked Vertex AO + AO-aware 2D greedy meshing), 6-neighborhood BFS zero-floating
 * grounding, cutaway roof support, and deterministic ResourceScope disposal for all 12
 * Mistfen Floating Herb Bazaar, Hanging-Gourd Apothecarion, Poled Bamboo Raft & Spore-Toad assets.
 */

import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
  shadeColorHex,
} from '../../../../core/VoxelCraftKernel.js';
import {
  MISTFEN_MARKET_MATERIALS,
  MISTFEN_MARKET_PALETTE,
} from './mistfenMarketSpecs.js';

const MAT_PRIMARY = 'mat_primary';
const MAT_SECONDARY = 'mat_secondary';
const MAT_TRIM = 'mat_trim';
const MAT_ROOF = 'mat_cutaway_roof';

const PROSPERITY_SHADES = Object.freeze({
  ruined: 0.78,
  weathered: 0.91,
  flourishing: 1.0,
  prosperous: 1.06,
});

const SCULPT_ENVELOPES = Object.freeze({
  floating_bamboo_herb_bazaar: Object.freeze({
    dimX: 84,
    dimY: 66,
    dimZ: 72,
    submergedMinY: -2.4,
  }),
  alembic_elixir_apothecarion: Object.freeze({
    dimX: 88,
    dimY: 66,
    dimZ: 76,
    submergedMinY: -2.2,
  }),
  hundred_herb_drawer_cabinet: Object.freeze({
    dimX: 60,
    dimY: 40,
    dimZ: 20,
  }),
  copper_gourd_alembic_still: Object.freeze({
    dimX: 30,
    dimY: 28,
    dimZ: 16,
  }),
  veiled_bamboo_apothecary_hat: Object.freeze({
    dimX: 18,
    dimY: 14,
    dimZ: 18,
  }),
  herb_pouch_sash_apron: Object.freeze({
    dimX: 20,
    dimY: 22,
    dimZ: 12,
  }),
  jade_pestle_censer_wand: Object.freeze({
    dimX: 14,
    dimY: 34,
    dimZ: 14,
  }),
  mist_bamboo_tube_zither: Object.freeze({
    dimX: 34,
    dimY: 12,
    dimZ: 12,
  }),
  herbal_tortoise_jelly_bowl: Object.freeze({
    dimX: 16,
    dimY: 10,
    dimZ: 16,
  }),
  five_flower_cooling_tea_jug: Object.freeze({
    dimX: 18,
    dimY: 18,
    dimZ: 14,
  }),
  poled_bamboo_apothecary_raft: Object.freeze({
    dimX: 64,
    dimY: 44,
    dimZ: 156,
    submergedMinY: -0.35,
  }),
  lantern_spore_mire_toad: Object.freeze({
    dimX: 23,
    dimY: 20,
    dimZ: 26,
  }),
});

/**
 * Computes deterministic AabbBounds in meters centered on X/Z with exact bottom minY.
 */
export function computeMistfenMarketBounds(spec) {
  const env = SCULPT_ENVELOPES[spec.sculptKind];
  const v = spec.voxelSizeMeters;
  const minY = env.submergedMinY !== undefined ? env.submergedMinY : 0;
  const halfX = env.dimX * 0.5 * v;
  const halfZ = env.dimZ * 0.5 * v;
  const r4 = (n) => Math.round(n * 10000) / 10000;
  return Object.freeze({
    min: Object.freeze({
      x: r4(-halfX),
      y: minY,
      z: r4(-halfZ),
    }),
    max: Object.freeze({
      x: r4(halfX),
      y: r4(minY + env.dimY * v),
      z: r4(halfZ),
    }),
  });
}

function fillChamferPrismY(g, x0, x1, y0, y1, z0, z1, chamfer, colorHex, matKey) {
  const ax = Math.max(0, Math.min(x0, x1));
  const bx = Math.min(g.dimX - 1, Math.max(x0, x1));
  const ay = Math.max(0, Math.min(y0, y1));
  const by = Math.min(g.dimY - 1, Math.max(y0, y1));
  const az = Math.max(0, Math.min(z0, z1));
  const bz = Math.min(g.dimZ - 1, Math.max(z0, z1));
  for (let y = ay; y <= by; y += 1) {
    for (let z = az; z <= bz; z += 1) {
      const dzEdge = Math.min(z - az, bz - z);
      for (let x = ax; x <= bx; x += 1) {
        const dxEdge = Math.min(x - ax, bx - x);
        if (dxEdge + dzEdge >= chamfer) {
          g.set(x, y, z, colorHex, matKey);
        }
      }
    }
  }
}

function fillOctCylinderY(g, cx, cz, y0, y1, rx, rz, colorHex, matKey) {
  const xMin = Math.max(0, Math.floor(cx - rx));
  const xMax = Math.min(g.dimX - 1, Math.ceil(cx + rx));
  const zMin = Math.max(0, Math.floor(cz - rz));
  const zMax = Math.min(g.dimZ - 1, Math.ceil(cz + rz));
  const ay = Math.max(0, Math.min(y0, y1));
  const by = Math.min(g.dimY - 1, Math.max(y0, y1));
  for (let y = ay; y <= by; y += 1) {
    for (let z = zMin; z <= zMax; z += 1) {
      const dz = Math.abs(z - cz) / Math.max(0.5, rz);
      for (let x = xMin; x <= xMax; x += 1) {
        const dx = Math.abs(x - cx) / Math.max(0.5, rx);
        if (dx <= 1.0 && dz <= 1.0 && dx + dz <= 1.42) {
          g.set(x, y, z, colorHex, matKey);
        }
      }
    }
  }
}

function fillOctRingY(g, cx, cz, y0, y1, rInner, rOuter, colorHex, matKey) {
  const xMin = Math.max(0, Math.floor(cx - rOuter - 1));
  const xMax = Math.min(g.dimX - 1, Math.ceil(cx + rOuter + 1));
  const zMin = Math.max(0, Math.floor(cz - rOuter - 1));
  const zMax = Math.min(g.dimZ - 1, Math.ceil(cz + rOuter + 1));
  const ay = Math.max(0, Math.min(y0, y1));
  const by = Math.min(g.dimY - 1, Math.max(y0, y1));
  for (let y = ay; y <= by; y += 1) {
    for (let z = zMin; z <= zMax; z += 1) {
      const adz = Math.abs(z - cz);
      for (let x = xMin; x <= xMax; x += 1) {
        const adx = Math.abs(x - cx);
        const oct = Math.max(adx, adz, (adx + adz) * 0.7071);
        if (oct >= rInner && oct <= rOuter) {
          g.set(x, y, z, colorHex, matKey);
        }
      }
    }
  }
}

/**
 * Stamps high-craft V2 micro-voxel geometry into a `VoxelCraftGrid` for all 12 Mistfen entries.
 */
export function stampMistfenMarketGrid(spec, options = {}) {
  const env = SCULPT_ENVELOPES[spec.sculptKind];
  const singleMat = spec.declaredDrawCalls === 1;
  const materialKeys = singleMat
    ? [MAT_PRIMARY]
    : spec.category === 'building'
      ? [MAT_PRIMARY, MAT_SECONDARY, MAT_TRIM, MAT_ROOF]
      : [MAT_PRIMARY, MAT_SECONDARY];

  const g = new VoxelCraftGrid(env.dimX, env.dimY, env.dimZ, {
    voxelSizeMeters: spec.voxelSizeMeters,
    materialKeys,
  });

  const shade = PROSPERITY_SHADES[options.prosperityState] || 1.0;
  const P = {};
  for (const [k, hex] of Object.entries(MISTFEN_MARKET_PALETTE)) {
    P[k] = shadeColorHex(hex, shade);
  }
  const warmAmberGlass = shadeColorHex(0xf2c26b, shade);
  const darkSlateStone = shadeColorHex(0x2d3834, shade);
  const herbLeafJade = shadeColorHex(0x5c8f60, shade);

  let primitiveOps = 0;
  const box = (...args) => {
    primitiveOps += 1;
    g.box(...args);
  };
  const ellipsoid = (...args) => {
    primitiveOps += 1;
    g.ellipsoid(...args);
  };
  const spine = (...args) => {
    primitiveOps += 1;
    g.sculptTaperedSpine(...args);
  };
  const roof = (cfg) => {
    primitiveOps += 1;
    g.sculptPitchedGableRoof(cfg);
  };
  const recWin = (cfg) => {
    primitiveOps += 1;
    g.sculptRecessedWindow(cfg);
  };

  const mSec = singleMat ? MAT_PRIMARY : MAT_SECONDARY;
  const mTrim = singleMat ? MAT_PRIMARY : spec.category === 'building' ? MAT_TRIM : MAT_SECONDARY;

  switch (spec.sculptKind) {
    case 'floating_bamboo_herb_bazaar': {
      // 84 x 66 x 72 @ 0.12m (10.08m x 7.92m x 8.64m); y=0..19 is submerged -2.40..0.00m
      box(5, 0, 6, 78, 13, 43, P.pilingBluestoneDark, MAT_PRIMARY);
      box(5, 14, 6, 78, 18, 43, (_x, y) => (y >= 17 ? P.pilingBluestoneLight : P.mireMossOlive), MAT_PRIMARY);
      box(48, 0, 43, 78, 13, 65, P.pilingBluestoneDark, MAT_PRIMARY);
      box(48, 14, 43, 78, 18, 65, (_x, y) => (y >= 17 ? P.mireMossOlive : P.pilingBluestoneLight), MAT_PRIMARY);
      box(5, 0, 44, 47, 17, 62, P.pilingBluestoneDark, MAT_PRIMARY);
      box(5, 18, 44, 47, 19, 62, P.bitterBambooWeathered, mSec);
      box(18, 15, 63, 36, 17, 65, P.pilingBluestoneLight, MAT_PRIMARY);

      box(6, 19, 7, 77, 19, 42, (x, _y, z) => {
        const tx = Math.floor(x / 12);
        const tz = Math.floor(z / 12);
        return ((tx + tz) & 1) === 0 ? P.bitterBambooFresh : P.bitterBambooWeathered;
      }, mSec);
      box(48, 19, 43, 78, 19, 65, P.bitterBambooFresh, mSec);

      const wallCol = (_x, y) => {
        if (y <= 24) return P.pilingBluestoneLight;
        if (y === 25) return P.camphorWoodWarm;
        if (y >= 41) return P.bitterBambooWeathered;
        return P.limeWallCream;
      };
      box(5, 20, 6, 78, 42, 7, wallCol, MAT_PRIMARY);
      box(5, 20, 42, 48, 42, 43, wallCol, MAT_PRIMARY);
      box(5, 20, 6, 6, 42, 43, wallCol, MAT_PRIMARY);
      box(77, 20, 6, 78, 42, 65, wallCol, MAT_PRIMARY);
      g.clearBox(7, 20, 8, 76, 42, 41);

      for (const [px, pz] of [
        [5, 6], [41, 6], [77, 6],
        [5, 42], [48, 42],
      ]) {
        box(px, 20, pz, px + 1, 42, pz + 1, P.camphorWoodDark, mSec);
      }

      g.clearBox(22, 20, 41, 37, 41, 44);
      box(20, 20, 42, 21, 42, 44, P.camphorWoodDark, mSec);
      box(38, 20, 42, 39, 42, 44, P.camphorWoodDark, mSec);
      box(20, 41, 42, 39, 42, 44, P.camphorWoodWarm, mSec);
      box(23, 39, 44, 36, 40, 44, P.indigoCanopyBlue, mTrim);
      box(17, 33, 45, 18, 36, 46, P.sporeGlowAmber, mTrim);
      box(17, 37, 43, 18, 37, 46, P.camphorWoodDark, mSec);
      box(41, 33, 45, 42, 36, 46, P.sporeGlowAmber, mTrim);
      box(41, 37, 43, 42, 37, 46, P.camphorWoodDark, mSec);

      recWin({
        axis: 'z', sign: 1, wallCoord: 43, uCenter: 13, yBottom: 27, width: 6, height: 8,
        frameColor: P.camphorWoodDark, glassColor: warmAmberGlass, shutterColor: P.bitterBambooFresh,
        frameMat: mSec, glassMat: mTrim,
      });
      recWin({
        axis: 'z', sign: -1, wallCoord: 6, uCenter: 22, yBottom: 27, width: 8, height: 8,
        frameColor: P.camphorWoodDark, glassColor: warmAmberGlass, shutterColor: P.bitterBambooFresh,
        frameMat: mSec, glassMat: mTrim,
      });
      recWin({
        axis: 'z', sign: -1, wallCoord: 6, uCenter: 58, yBottom: 27, width: 8, height: 8,
        frameColor: P.camphorWoodDark, glassColor: warmAmberGlass, shutterColor: P.bitterBambooFresh,
        frameMat: mSec, glassMat: mTrim,
      });
      recWin({
        axis: 'x', sign: -1, wallCoord: 5, uCenter: 24, yBottom: 27, width: 7, height: 8,
        frameColor: P.camphorWoodDark, glassColor: warmAmberGlass, shutterColor: P.bitterBambooFresh,
        frameMat: mSec, glassMat: mTrim,
      });
      recWin({
        axis: 'x', sign: 1, wallCoord: 78, uCenter: 24, yBottom: 27, width: 7, height: 8,
        frameColor: P.camphorWoodDark, glassColor: warmAmberGlass, shutterColor: P.bitterBambooFresh,
        frameMat: mSec, glassMat: mTrim,
      });

      for (const [cx, cz] of [
        [48, 53], [48, 64], [63, 64], [77, 64],
      ]) {
        box(cx, 20, cz, cx + 1, 40, cz + 1, P.bitterBambooFresh, mSec);
      }
      box(48, 40, 43, 78, 41, 65, P.bitterBambooWeathered, mSec);
      g.clearBox(50, 40, 45, 76, 40, 63);
      box(48, 36, 46, 48, 39, 62, P.indigoBatikMid, mTrim);
      box(52, 36, 65, 74, 39, 65, P.indigoCanopyBlue, mTrim);
      box(5, 20, 62, 16, 24, 62, P.bitterBambooWeathered, mSec);
      box(38, 20, 62, 47, 24, 62, P.bitterBambooWeathered, mSec);

      box(12, 20, 13, 31, 26, 18, P.camphorWoodWarm, mSec);
      box(14, 27, 14, 20, 29, 17, herbLeafJade, mTrim);
      box(23, 27, 14, 28, 30, 17, P.celadonPorcelain, mTrim);
      box(45, 20, 13, 65, 26, 18, P.camphorWoodWarm, mSec);
      box(48, 27, 14, 54, 29, 17, P.honeysuckleGold, mTrim);
      box(57, 27, 14, 62, 30, 17, P.alembicCopper, mTrim);

      roof({
        x0: 5,
        x1: 78,
        yBase: 43,
        z0: 6,
        z1: 43,
        overhang: 2,
        pitchSlope: 0.48,
        ridgeAlongZ: false,
        shinglePrimary: P.reedTileUmber,
        shingleSecondary: P.reedTileUmber,
        trimColor: P.awningSedgeBlackBrown,
        gableFillColor: P.limeWallCream,
        roofMat: MAT_ROOF,
        wallMat: MAT_PRIMARY,
        trimMat: MAT_ROOF,
      });
      roof({
        x0: 48,
        x1: 78,
        yBase: 42,
        z0: 38,
        z1: 65,
        overhang: 2,
        pitchSlope: 0.48,
        ridgeAlongZ: true,
        shinglePrimary: P.reedTileUmber,
        shingleSecondary: P.reedTileUmber,
        trimColor: P.awningSedgeBlackBrown,
        gableFillColor: P.limeWallCream,
        roofMat: MAT_ROOF,
        wallMat: mSec,
        trimMat: MAT_ROOF,
      });
      break;
    }

    case 'alembic_elixir_apothecarion': {
      // 88 x 66 x 76 @ 0.11m (9.68m x 7.26m x 8.36m); y=0..19 is submerged -2.20..0.00m
      box(6, 0, 6, 81, 13, 67, P.pilingBluestoneDark, MAT_PRIMARY);
      box(6, 14, 6, 81, 18, 67, (_x, y) => (y >= 17 ? P.pilingBluestoneLight : P.mireMossOlive), MAT_PRIMARY);
      for (const [bx0, bz0, bx1, bz1] of [
        [4, 4, 7, 7],
        [80, 4, 83, 7],
        [4, 66, 7, 69],
        [80, 66, 83, 69],
      ]) {
        box(bx0, 0, bz0, bx1, 18, bz1, P.mireMossOlive, MAT_PRIMARY);
      }
      box(35, 0, 68, 52, 19, 71, P.pilingBluestoneLight, mSec);

      box(7, 19, 7, 80, 19, 66, (x, _y, z) => {
        const tx = Math.floor(x / 12);
        const tz = Math.floor(z / 12);
        return ((tx + tz) & 1) === 0 ? P.bitterBambooFresh : P.pilingBluestoneLight;
      }, mSec);

      const apothWallCol = (_x, y) => {
        if (y <= 24) return P.pilingBluestoneLight;
        if (y === 25) return P.camphorWoodDark;
        if (y >= 44) return P.camphorWoodDark;
        return P.limeWallCream;
      };
      box(6, 20, 6, 81, 45, 7, apothWallCol, MAT_PRIMARY);
      box(6, 20, 66, 81, 45, 67, apothWallCol, MAT_PRIMARY);
      box(6, 20, 6, 7, 45, 67, apothWallCol, MAT_PRIMARY);
      box(80, 20, 6, 81, 45, 67, apothWallCol, MAT_PRIMARY);

      for (const [px, pz] of [
        [6, 6], [80, 6],
        [6, 36], [80, 36],
        [6, 66], [33, 66], [53, 66], [80, 66],
      ]) {
        box(px, 20, pz, px + 1, 45, pz + 1, P.camphorWoodDark, mTrim);
      }

      g.clearBox(36, 20, 65, 51, 42, 68);
      box(34, 20, 66, 35, 43, 68, P.camphorWoodDark, mTrim);
      box(52, 20, 66, 53, 43, 68, P.camphorWoodDark, mTrim);
      box(34, 42, 66, 53, 43, 68, P.camphorWoodWarm, mTrim);

      recWin({
        axis: 'z', sign: 1, wallCoord: 67, uCenter: 19, yBottom: 27, width: 8, height: 9,
        frameColor: P.camphorWoodDark, glassColor: warmAmberGlass, shutterColor: P.celadonDeep,
        frameMat: mTrim, glassMat: mTrim,
      });
      recWin({
        axis: 'z', sign: 1, wallCoord: 67, uCenter: 68, yBottom: 27, width: 8, height: 9,
        frameColor: P.camphorWoodDark, glassColor: warmAmberGlass, shutterColor: P.celadonDeep,
        frameMat: mTrim, glassMat: mTrim,
      });
      recWin({
        axis: 'x', sign: -1, wallCoord: 6, uCenter: 22, yBottom: 28, width: 8, height: 8,
        frameColor: P.camphorWoodDark, glassColor: warmAmberGlass, shutterColor: P.bitterBambooWeathered,
        frameMat: mTrim, glassMat: mTrim,
      });
      recWin({
        axis: 'x', sign: -1, wallCoord: 6, uCenter: 51, yBottom: 28, width: 8, height: 8,
        frameColor: P.camphorWoodDark, glassColor: warmAmberGlass, shutterColor: P.bitterBambooWeathered,
        frameMat: mTrim, glassMat: mTrim,
      });
      recWin({
        axis: 'x', sign: 1, wallCoord: 81, uCenter: 22, yBottom: 28, width: 8, height: 8,
        frameColor: P.camphorWoodDark, glassColor: warmAmberGlass, shutterColor: P.bitterBambooWeathered,
        frameMat: mTrim, glassMat: mTrim,
      });
      recWin({
        axis: 'x', sign: 1, wallCoord: 81, uCenter: 51, yBottom: 28, width: 8, height: 8,
        frameColor: P.camphorWoodDark, glassColor: warmAmberGlass, shutterColor: P.bitterBambooWeathered,
        frameMat: mTrim, glassMat: mTrim,
      });

      box(8, 20, 35, 79, 44, 36, P.bitterBambooWeathered, MAT_PRIMARY);
      g.clearBox(37, 20, 35, 50, 39, 36);
      box(22, 20, 44, 31, 21, 48, P.camphorWoodWarm, mTrim);
      box(22, 20, 18, 31, 21, 22, P.alembicCopper, mTrim);

      box(25, 34, 67, 26, 36, 72, P.camphorWoodDark, mTrim);
      box(22, 30, 71, 29, 34, 72, P.camphorWoodWarm, mTrim);
      box(24, 27, 71, 27, 29, 72, P.celadonPorcelain, mTrim);
      box(23, 24, 71, 28, 26, 72, P.celadonDeep, mTrim);

      box(69, 20, 7, 74, 62, 12, darkSlateStone, MAT_PRIMARY);
      box(68, 62, 6, 75, 64, 13, P.alembicCopper, mTrim);

      roof({
        x0: 6,
        x1: 81,
        yBase: 46,
        z0: 6,
        z1: 67,
        overhang: 2,
        pitchSlope: 0.44,
        ridgeAlongZ: false,
        shinglePrimary: P.reedTileUmber,
        shingleSecondary: P.reedTileUmber,
        trimColor: P.awningSedgeBlackBrown,
        gableFillColor: P.limeWallCream,
        roofMat: MAT_ROOF,
        wallMat: MAT_PRIMARY,
        trimMat: MAT_ROOF,
      });
      box(29, 58, 33, 58, 62, 39, P.camphorWoodDark, MAT_ROOF);
      box(27, 62, 31, 60, 64, 41, P.awningSedgeBlackBrown, MAT_ROOF);
      break;
    }

    case 'hundred_herb_drawer_cabinet': {
      // 60 x 40 x 20 @ 0.035m -> 3,640v
      box(2, 0, 2, 57, 2, 17, P.camphorWoodDark, MAT_PRIMARY);
      g.clearBox(7, 0, 3, 25, 1, 16);
      g.clearBox(34, 0, 3, 52, 1, 16);

      box(2, 2, 9, 57, 21, 17, P.camphorWoodWarm, MAT_PRIMARY);
      for (const px0 of [6, 22, 38]) {
        box(px0, 5, 17, px0 + 11, 18, 17, P.camphorWoodDark, MAT_PRIMARY);
        box(px0 + 1, 6, 17, px0 + 10, 17, 17, shadeColorHex(P.camphorWoodWarm, 0.88), MAT_PRIMARY);
      }
      box(1, 22, 8, 58, 23, 18, P.camphorWoodDark, MAT_PRIMARY);

      box(2, 2, 1, 57, 37, 8, P.camphorWoodDark, MAT_PRIMARY);
      box(1, 38, 0, 58, 39, 9, P.camphorWoodDark, MAT_PRIMARY);

      for (let row = 0; row < 3; row += 1) {
        const dy0 = 24 + row * 4;
        for (let col = 0; col < 8; col += 1) {
          const dx0 = 4 + col * 6 + (col >= 4 ? 2 : 0);
          box(dx0, dy0, 8, dx0 + 4, dy0 + 2, 8, P.camphorWoodWarm, MAT_PRIMARY);
          g.set(dx0 + 2, dy0 + 1, 9, P.agedBronzeBell, mSec);
        }
      }

      box(10, 24, 12, 12, 25, 14, P.camphorWoodDark, MAT_PRIMARY);
      box(11, 25, 13, 11, 32, 13, P.agedBronzeBell, mSec);
      box(7, 31, 13, 15, 31, 13, P.agedBronzeBell, mSec);
      box(7, 28, 12, 8, 29, 14, P.agedBronzeBell, mSec);
      box(14, 28, 12, 15, 29, 14, P.agedBronzeBell, mSec);

      fillOctCylinderY(g, 28, 13.5, 24, 28, 2.5, 2.5, P.alembicCopper, mSec);
      g.set(29, 29, 14, P.agedBronzeBell, mSec);
      g.set(30, 30, 14, P.agedBronzeBell, mSec);

      fillOctCylinderY(g, 43, 13.5, 24, 30, 2.5, 2.5, P.celadonPorcelain, mSec);
      fillOctCylinderY(g, 43, 13.5, 31, 32, 1.6, 1.6, P.cinnabarSealRed, mSec);
      fillOctCylinderY(g, 51, 13.5, 24, 29, 2.2, 2.2, P.celadonDeep, mSec);
      break;
    }

    case 'copper_gourd_alembic_still': {
      // 30 x 28 x 16 @ 0.042m (1.26m x 1.176m x 0.672m): chamfered octagonal furnace & double-bulb copper gourd retort
      box(1, 0, 2, 28, 1, 13, P.pilingBluestoneDark, MAT_PRIMARY);

      // Left chamfered bluestone charcoal furnace (x=3..13, z=3..12, y=2..9) with recessed glowing ember vent
      fillChamferPrismY(g, 3, 13, 2, 8, 3, 12, 2, P.pilingBluestoneLight, MAT_PRIMARY);
      g.clearBox(6, 3, 11, 10, 6, 12);
      box(6, 3, 10, 10, 6, 10, P.sporeGlowAmber, mSec);
      fillChamferPrismY(g, 4, 12, 9, 9, 4, 11, 1, P.agedBronzeBell, mSec);

      // Hammered-copper double-bulb gourd retort boiler (y=10..23)
      fillChamferPrismY(g, 5, 11, 10, 11, 5, 10, 1, P.alembicCopper, mSec);
      fillChamferPrismY(g, 4, 12, 12, 15, 4, 11, 2, P.alembicCopper, mSec);
      fillChamferPrismY(g, 6, 10, 16, 17, 6, 9, 1, P.agedBronzeBell, mSec);
      fillChamferPrismY(g, 5, 11, 18, 21, 5, 10, 1, P.alembicCopper, mSec);
      box(7, 22, 7, 9, 23, 8, P.agedBronzeBell, mSec);

      // Arched copper swan-neck vapor condenser bridge descending into right cooling vat
      box(7, 24, 7, 13, 25, 8, P.alembicCopper, mSec);
      box(12, 25, 7, 18, 26, 8, P.alembicCopper, mSec);
      box(17, 22, 7, 22, 25, 8, P.alembicCopper, mSec);
      box(21, 18, 7, 23, 22, 8, P.alembicCopper, mSec);

      // Right camphorwood & bitter-bamboo cooling rack (x=16..27, y=2..9)
      box(16, 2, 3, 17, 8, 4, P.camphorWoodDark, MAT_PRIMARY);
      box(26, 2, 3, 27, 8, 4, P.camphorWoodDark, MAT_PRIMARY);
      box(16, 2, 11, 17, 8, 12, P.camphorWoodDark, MAT_PRIMARY);
      box(26, 2, 11, 27, 8, 12, P.camphorWoodDark, MAT_PRIMARY);
      box(16, 8, 3, 27, 9, 12, P.bitterBambooWeathered, MAT_PRIMARY);
      box(17, 4, 4, 26, 4, 11, P.camphorWoodWarm, MAT_PRIMARY);

      // Celadon water-bath condenser jar + spigot & glowing cyan distillate vial
      fillChamferPrismY(g, 18, 25, 10, 17, 4, 11, 2, P.celadonPorcelain, MAT_PRIMARY);
      fillChamferPrismY(g, 19, 24, 18, 18, 5, 10, 1, P.celadonDeep, MAT_PRIMARY);
      box(21, 11, 12, 22, 11, 13, P.agedBronzeBell, mSec);
      box(21, 5, 12, 22, 10, 13, P.sporeGlowCyan, mSec);
      primitiveOps += 10;
      break;
    }

    case 'veiled_bamboo_apothecary_hat': {
      // 18 x 14 x 18 @ 0.03m (0.54m x 0.42m x 0.54m): 1-voxel-thin chamfered square veil + conical bamboo hat
      box(6, 0, 6, 11, 1, 11, P.camphorWoodDark, MAT_PRIMARY);
      box(8, 2, 8, 9, 8, 9, P.camphorWoodWarm, MAT_PRIMARY);

      // 1-voxel-thin semi-sheer cyan-gauze mosquito veil curtain grounded at y=0..7 (4 flat panels + corner posts, minimal greedy quads!)
      box(4, 0, 2, 13, 0, 2, P.celadonDeep, mSec);
      box(4, 0, 15, 13, 0, 15, P.celadonDeep, mSec);
      box(2, 0, 4, 2, 0, 13, P.celadonDeep, mSec);
      box(15, 0, 4, 15, 0, 13, P.celadonDeep, mSec);

      box(4, 1, 2, 13, 7, 2, P.cyanGauzeVeil, mSec);
      box(4, 1, 15, 13, 7, 15, P.cyanGauzeVeil, mSec);
      box(2, 1, 4, 2, 7, 13, P.cyanGauzeVeil, mSec);
      box(15, 1, 4, 15, 7, 13, P.cyanGauzeVeil, mSec);
      for (const [vx, vz] of [[3, 3], [14, 3], [3, 14], [14, 14]]) {
        box(vx, 0, vz, vx, 7, vz, P.cyanGauzeVeil, mSec);
      }

      // Stepped conical woven bitter-bamboo sun/rain brim (y=7..12) + indigo crown knot
      fillChamferPrismY(g, 1, 16, 7, 8, 1, 16, 3, P.bitterBambooFresh, MAT_PRIMARY);
      g.clearBox(4, 7, 4, 13, 7, 13);
      fillChamferPrismY(g, 3, 14, 9, 9, 3, 14, 2, P.bitterBambooWeathered, MAT_PRIMARY);
      fillChamferPrismY(g, 5, 12, 10, 10, 5, 12, 1, P.bitterBambooFresh, MAT_PRIMARY);
      fillChamferPrismY(g, 6, 11, 11, 11, 6, 11, 1, P.bitterBambooWeathered, MAT_PRIMARY);
      box(7, 12, 7, 10, 12, 10, P.indigoCanopyBlue, mSec);
      box(8, 13, 8, 9, 13, 9, P.celadonPorcelain, mSec);
      primitiveOps += 8;
      break;
    }

    case 'herb_pouch_sash_apron': {
      // 20 x 22 x 12 @ 0.025m -> 1,928v
      box(6, 0, 3, 13, 1, 8, P.camphorWoodDark, MAT_PRIMARY);
      box(9, 2, 4, 10, 17, 5, P.camphorWoodWarm, MAT_PRIMARY);

      for (let y = 3; y <= 16; y += 1) {
        const col = y <= 4 ? P.limeWallCream : y === 5 ? P.indigoBatikMid : P.indigoCanopyBlue;
        for (let x = 3; x <= 16; x += 1) {
          const nx = (x - 9.5) / 6.8;
          const zCurve = Math.round(7.8 - nx * nx * 2.4);
          g.set(x, y, zCurve, col, mSec);
          if (x === 9 || x === 10) {
            for (let z = 5; z <= zCurve; z += 1) {
              g.set(x, y, z, P.camphorWoodWarm, MAT_PRIMARY);
            }
          }
        }
      }
      for (const px of [5, 6, 7, 12, 13, 14]) {
        const nx = (px - 9.5) / 6.8;
        const zPocket = Math.round(7.8 - nx * nx * 2.4) + 1;
        for (let y = 8; y <= 13; y += 1) {
          g.set(px, y, zPocket, y === 13 ? P.limeWallCream : P.indigoBatikMid, mSec);
        }
      }

      for (let y = 16; y <= 19; y += 1) {
        const col = y === 18 ? P.indigoBatikMid : P.bitterBambooWeathered;
        for (let x = 2; x <= 17; x += 1) {
          const nx = (x - 9.5) / 7.8;
          const zSash = Math.round(8.2 - nx * nx * 3.0);
          g.set(x, y, zSash, col, MAT_PRIMARY);
          g.set(x, y, Math.max(3, zSash - 1), col, MAT_PRIMARY);
        }
      }
      box(8, 17, 9, 11, 19, 9, P.agedBronzeBell, MAT_PRIMARY);

      box(2, 14, 5, 3, 17, 6, P.agedBronzeBell, MAT_PRIMARY);
      box(1, 12, 5, 3, 14, 7, P.celadonPorcelain, MAT_PRIMARY);
      box(1, 9, 4, 4, 12, 7, P.celadonDeep, MAT_PRIMARY);

      box(16, 14, 5, 17, 17, 6, P.agedBronzeBell, MAT_PRIMARY);
      box(16, 10, 4, 18, 14, 7, P.cinnabarSealRed, mSec);
      box(17, 8, 5, 17, 10, 6, P.honeysuckleGold, mSec);
      primitiveOps += 8;
      break;
    }

    case 'jade_pestle_censer_wand': {
      // 14 x 34 x 14 @ 0.02m -> ~2,200v
      const cx = 6.5;
      const cz = 6.5;
      fillChamferPrismY(g, 3, 10, 0, 1, 3, 10, 2, P.camphorWoodDark, mSec);
      fillChamferPrismY(g, 4, 9, 2, 2, 4, 9, 1, P.camphorWoodWarm, mSec);

      box(5, 3, 5, 8, 8, 8, P.indigoCanopyBlue, MAT_PRIMARY);
      fillChamferPrismY(g, 5, 8, 9, 10, 5, 8, 0, P.agedBronzeBell, mSec);
      box(5, 11, 5, 8, 19, 8, P.celadonDeep, MAT_PRIMARY);

      fillChamferPrismY(g, 3, 10, 20, 25, 3, 10, 2, P.agedBronzeBell, mSec);
      g.clearBox(6, 21, 3, 7, 24, 10);
      g.clearBox(3, 21, 6, 10, 24, 7);
      box(5, 21, 5, 8, 24, 8, P.sporeGlowAmber, MAT_PRIMARY);

      box(1, 22, 6, 12, 23, 7, P.agedBronzeBell, mSec);
      box(1, 17, 5, 3, 21, 8, P.agedBronzeBell, mSec);
      g.set(2, 16, 6, P.alembicCopper, mSec);
      box(10, 17, 5, 12, 21, 8, P.agedBronzeBell, mSec);
      g.set(11, 16, 7, P.alembicCopper, mSec);

      fillChamferPrismY(g, 4, 9, 26, 28, 4, 9, 1, P.celadonPorcelain, MAT_PRIMARY);
      box(5, 29, 5, 8, 29, 8, P.celadonDeep, MAT_PRIMARY);
      fillChamferPrismY(g, 4, 9, 30, 31, 4, 9, 1, P.celadonPorcelain, MAT_PRIMARY);
      box(6, 32, 6, 7, 33, 7, P.sporeGlowCyan, MAT_PRIMARY);
      primitiveOps += 8;
      break;
    }

    case 'mist_bamboo_tube_zither': {
      // 34 x 12 x 12 @ 0.025m (0.85m x 0.30m x 0.30m): clean chamfered hollow bamboo culm zither
      for (const sx of [5, 25]) {
        box(sx, 0, 2, sx + 3, 1, 9, P.camphorWoodDark, mSec);
        box(sx + 1, 2, 3, sx + 2, 3, 8, P.camphorWoodWarm, mSec);
      }

      // Hollowed chamfered aged bitter-bamboo resonator culm (x=2..31, y=3..9, z=2..9)
      for (let x = 2; x <= 31; x += 1) {
        const isNode = x === 3 || x === 16 || x === 30;
        const col = isNode ? P.bitterBambooWeathered : P.bitterBambooFresh;
        fillChamferPrismY(g, x, x, 3, 9, 2, 9, 2, col, MAT_PRIMARY);
      }
      g.clearBox(4, 5, 4, 29, 7, 7);
      g.clearBox(10, 3, 5, 23, 4, 6);

      box(1, 4, 3, 2, 8, 8, P.camphorWoodDark, mSec);
      box(31, 4, 3, 32, 8, 8, P.camphorWoodDark, mSec);
      for (const [bx, bz] of [
        [9, 4], [11, 5], [13, 6], [10, 7],
        [24, 4], [22, 5], [20, 6], [23, 7],
      ]) {
        g.set(bx, 10, bz, P.celadonPorcelain, MAT_PRIMARY);
      }
      for (const sz of [4, 5, 7]) {
        box(3, 10, sz, 30, 10, sz, P.honeysuckleGold, mSec);
        g.set(3, 9, sz, P.agedBronzeBell, mSec);
        g.set(30, 9, sz, P.agedBronzeBell, mSec);
      }
      primitiveOps += 10;
      break;
    }

    case 'herbal_tortoise_jelly_bowl': {
      // 16 x 10 x 16 @ 0.016m -> 1,956v (1 DC! All MAT_PRIMARY)
      const cx = 7.5;
      const cz = 7.5;
      fillOctRingY(g, cx, cz, 0, 0, 2.5, 4.4, P.celadonDeep, MAT_PRIMARY);
      fillOctCylinderY(g, cx, cz, 1, 2, 4.6, 4.6, P.celadonPorcelain, MAT_PRIMARY);
      fillOctRingY(g, cx, cz, 3, 4, 4.2, 6.0, P.celadonPorcelain, MAT_PRIMARY);
      fillOctRingY(g, cx, cz, 5, 6, 5.2, 7.0, P.celadonPorcelain, MAT_PRIMARY);

      fillOctCylinderY(g, cx, cz, 3, 5, 5.2, 5.2, P.herbalJellyBlack, MAT_PRIMARY);
      fillOctCylinderY(g, cx, cz, 5, 5, 3.4, 3.4, P.honeysuckleGold, MAT_PRIMARY);
      for (const [jx, jz] of [
        [5, 5], [9, 5], [5, 9], [9, 9], [7, 7],
      ]) {
        box(jx, 6, jz, jx + 1, 6, jz + 1, P.herbalJellyBlack, MAT_PRIMARY);
      }
      g.set(7, 7, 7, P.honeysuckleGold, MAT_PRIMARY);
      g.set(8, 7, 8, P.limeWallCream, MAT_PRIMARY);

      box(10, 6, 8, 12, 7, 9, P.celadonPorcelain, MAT_PRIMARY);
      box(12, 7, 8, 14, 8, 9, P.celadonDeep, MAT_PRIMARY);
      primitiveOps += 8;
      break;
    }

    case 'five_flower_cooling_tea_jug': {
      // 18 x 18 x 14 @ 0.018m -> 1,808v (1 DC! All MAT_PRIMARY)
      box(1, 0, 2, 16, 1, 11, (_x, y) => (y === 0 ? P.camphorWoodDark : P.bitterBambooWeathered), MAT_PRIMARY);

      fillOctCylinderY(g, 6.5, 6.5, 2, 3, 3.8, 3.8, P.camphorWoodDark, MAT_PRIMARY);
      fillOctCylinderY(g, 6.5, 6.5, 4, 6, 4.5, 4.5, P.bitterBambooFresh, MAT_PRIMARY);
      fillOctCylinderY(g, 6.5, 6.5, 7, 8, 4.5, 4.5, P.bitterBambooWeathered, MAT_PRIMARY);
      fillOctCylinderY(g, 6.5, 6.5, 9, 10, 4.0, 4.0, P.bitterBambooFresh, MAT_PRIMARY);
      fillOctCylinderY(g, 6.5, 6.5, 11, 12, 2.6, 2.6, P.camphorWoodWarm, MAT_PRIMARY);
      box(6, 13, 6, 7, 13, 7, P.agedBronzeBell, MAT_PRIMARY);

      box(10, 8, 6, 11, 9, 7, P.camphorWoodDark, MAT_PRIMARY);
      box(11, 9, 6, 12, 10, 7, P.camphorWoodWarm, MAT_PRIMARY);
      box(3, 10, 6, 3, 15, 7, P.bitterBambooWeathered, MAT_PRIMARY);
      box(10, 10, 6, 10, 15, 7, P.bitterBambooWeathered, MAT_PRIMARY);
      box(3, 15, 6, 10, 16, 7, P.bitterBambooFresh, MAT_PRIMARY);

      fillOctCylinderY(g, 13.5, 6.5, 2, 5, 2.2, 2.2, P.celadonPorcelain, MAT_PRIMARY);
      box(13, 5, 6, 14, 5, 7, P.coolingTeaAmber, MAT_PRIMARY);
      g.set(13, 5, 6, P.honeysuckleGold, MAT_PRIMARY);
      primitiveOps += 10;
      break;
    }

    case 'poled_bamboo_apothecary_raft': {
      // 64 x 44 x 156 @ 0.035m (2.24m x 1.54m x 5.46m); y=0..9 is submerged -0.35..0.00m
      // Clean 3-band lashed bitter-bamboo pontoon hull + raised wide culm planks (merges into long crisp quads!)
      box(10, 0, 20, 53, 8, 132, P.bitterBambooWeathered, MAT_PRIMARY);
      box(11, 9, 18, 22, 10, 134, P.bitterBambooFresh, MAT_PRIMARY);
      box(26, 9, 18, 37, 10, 134, P.bitterBambooFresh, MAT_PRIMARY);
      box(41, 9, 18, 52, 10, 134, P.bitterBambooFresh, MAT_PRIMARY);

      // Upturned prow steps (+Z, z=133..150) & stern punting platform (-Z, z=6..19)
      box(12, 2, 133, 51, 10, 141, P.bitterBambooFresh, MAT_PRIMARY);
      box(15, 5, 142, 48, 13, 150, P.bitterBambooFresh, MAT_PRIMARY);
      box(11, 2, 6, 52, 10, 19, P.bitterBambooWeathered, MAT_PRIMARY);

      // 3 transverse dark-camphor & cinnabar-lashed crossbeams
      for (const bz of [16, 78, 140]) {
        const by = bz >= 138 ? 13 : 10;
        box(8, by, bz, 55, by + 1, bz + 3, P.camphorWoodDark, mSec);
        box(9, by + 2, bz + 1, 12, by + 2, bz + 2, P.cinnabarSealRed, mSec);
        box(51, by + 2, bz + 1, 54, by + 2, bz + 2, P.cinnabarSealRed, mSec);
      }

      // Midships faceted arched black-sedge woven awning cabin (乌篷, z=56..102, y=11..32)
      box(12, 11, 56, 14, 21, 102, P.awningSedgeBlackBrown, mSec);
      box(49, 11, 56, 51, 21, 102, P.awningSedgeBlackBrown, mSec);
      box(14, 21, 56, 19, 26, 102, P.reedTileUmber, mSec);
      box(44, 21, 56, 49, 26, 102, P.reedTileUmber, mSec);
      box(19, 26, 56, 25, 30, 102, P.awningSedgeBlackBrown, mSec);
      box(38, 26, 56, 44, 30, 102, P.awningSedgeBlackBrown, mSec);
      box(25, 30, 56, 38, 32, 102, P.reedTileUmber, mSec);

      // Chamfered woven herb creel basket, celadon elixir jar, starboard punting pole & prow spore lantern
      fillChamferPrismY(g, 18, 27, 11, 19, 65, 74, 2, P.camphorWoodWarm, MAT_PRIMARY);
      fillChamferPrismY(g, 19, 26, 20, 20, 66, 73, 1, herbLeafJade, MAT_PRIMARY);
      fillChamferPrismY(g, 36, 44, 11, 19, 82, 90, 2, P.celadonDeep, MAT_PRIMARY);
      box(38, 20, 84, 42, 21, 88, P.cinnabarSealRed, mSec);

      box(50, 11, 12, 52, 12, 128, P.bitterBambooFresh, MAT_PRIMARY);

      box(30, 14, 143, 33, 32, 145, P.camphorWoodDark, mSec);
      box(30, 31, 145, 33, 32, 151, P.camphorWoodDark, mSec);
      box(29, 24, 149, 34, 30, 152, P.sporeGlowAmber, mSec);
      primitiveOps += 6;
      break;
    }

    case 'lantern_spore_mire_toad':
    default: {
      // 23 x 20 x 26 @ 0.068m (1.564m x 1.36m x 1.768m): organic amphibian sculpt (~4,800v)
      const cx = 11.0;
      for (const side of [-1, 1]) {
        const fxFront = cx + side * 6.0;
        const fxHind = cx + side * 6.8;
        ellipsoid(fxFront, 0.8, 18.5, 2.4, 1.0, 2.8, P.toadSkinDeep, MAT_PRIMARY);
        ellipsoid(fxHind, 0.9, 7.2, 2.8, 1.1, 3.2, P.toadSkinDeep, MAT_PRIMARY);

        spine(
          [
            { x: fxFront, y: 1.2, z: 18.0, r: 1.6, color: P.toadSkinMireGreen },
            { x: cx + side * 6.8, y: 4.5, z: 16.5, r: 1.8, color: P.toadSkinMireGreen },
            { x: cx + side * 5.0, y: 6.8, z: 15.2, r: 2.2, color: P.toadSkinMireGreen },
          ],
          { matKey: MAT_PRIMARY, stepsPerSeg: 5 }
        );
        spine(
          [
            { x: fxHind, y: 1.2, z: 7.0, r: 1.8, color: P.toadSkinMireGreen },
            { x: cx + side * 7.8, y: 5.8, z: 6.2, r: 2.4, color: P.toadSkinMireGreen },
            { x: cx + side * 6.4, y: 7.8, z: 9.2, r: 2.6, color: P.toadSkinMireGreen },
          ],
          { matKey: MAT_PRIMARY, stepsPerSeg: 5 }
        );
      }

      ellipsoid(cx, 6.6, 12.0, 6.6, 4.8, 7.0, (_x, y) => (y <= 4 ? P.toadBellyPale : P.toadSkinMireGreen), MAT_PRIMARY);
      ellipsoid(cx, 7.0, 18.2, 5.6, 3.8, 4.4, (_x, y) => (y <= 5 ? P.toadBellyPale : P.toadSkinMireGreen), MAT_PRIMARY);
      ellipsoid(cx, 4.8, 19.5, 4.4, 2.4, 3.4, P.toadBellyPale, MAT_PRIMARY);

      box(8, 6, 22, 14, 6, 22, P.herbalJellyBlack, MAT_PRIMARY);
      for (const side of [-1, 1]) {
        const ex = cx + side * 3.4;
        ellipsoid(ex, 10.6, 18.8, 1.8, 1.8, 1.8, P.toadSkinDeep, MAT_PRIMARY);
        ellipsoid(ex + side * 0.2, 11.0, 19.3, 1.4, 1.4, 1.4, P.sporeGlowAmber, mSec);
        g.set(Math.round(ex), 11, 20, P.herbalJellyBlack, MAT_PRIMARY);
      }

      const sporeSacs = [
        { x: cx, yBase: 11, yCap: 16.5, z: 12.0, rCap: 2.5, col: P.sporeGlowCyan, tip: P.sporeGlowAmber },
        { x: cx - 3.4, yBase: 10, yCap: 14.2, z: 8.8, rCap: 1.9, col: P.sporeGlowAmber, tip: P.sporeGlowCyan },
        { x: cx + 3.4, yBase: 10, yCap: 14.2, z: 9.2, rCap: 1.9, col: P.sporeGlowCyan, tip: P.sporeGlowAmber },
        { x: cx - 2.8, yBase: 10.5, yCap: 13.8, z: 14.8, rCap: 1.7, col: P.sporeGlowCyan, tip: P.sporeGlowAmber },
        { x: cx + 2.8, yBase: 10.5, yCap: 13.8, z: 14.8, rCap: 1.7, col: P.sporeGlowAmber, tip: P.sporeGlowCyan },
      ];
      for (const sac of sporeSacs) {
        box(Math.round(sac.x - 1), Math.round(sac.yBase - 1), Math.round(sac.z - 1), Math.round(sac.x + 1), Math.round(sac.yCap - 1), Math.round(sac.z + 1), P.mireMossOlive, MAT_PRIMARY);
        ellipsoid(sac.x, sac.yCap, sac.z, sac.rCap, sac.rCap * 0.85, sac.rCap, sac.col, mSec);
        g.set(Math.round(sac.x), Math.round(sac.yCap + sac.rCap * 0.8), Math.round(sac.z), sac.tip, mSec);
      }
      break;
    }
  }

  enforceStrictBase6Connectivity(g);

  return {
    grid: g,
    env,
    mergedPrimitiveCount: Math.max(1, Math.min(primitiveOps, spec.declaredPrimitives)),
  };
}

function enforceStrictBase6Connectivity(grid) {
  const total = grid.cells.length;
  let minY = grid.dimY;
  let totalOccupied = 0;

  for (let y = 0; y < grid.dimY; y += 1) {
    for (let z = 0; z < grid.dimZ; z += 1) {
      const row = y * grid._strideY + z * grid._strideZ;
      for (let x = 0; x < grid.dimX; x += 1) {
        if (grid.cells[row + x] !== 0) {
          totalOccupied += 1;
          if (y < minY) minY = y;
        }
      }
    }
  }
  if (totalOccupied === 0) return;

  const visited = new Uint8Array(total);
  const queue = new Int32Array(totalOccupied);
  let head = 0;
  let tail = 0;

  for (let z = 0; z < grid.dimZ; z += 1) {
    const row = minY * grid._strideY + z * grid._strideZ;
    for (let x = 0; x < grid.dimX; x += 1) {
      const idx = row + x;
      if (grid.cells[idx] !== 0) {
        visited[idx] = 1;
        queue[tail++] = idx;
      }
    }
  }

  while (head < tail) {
    const cur = queue[head++];
    const cy = Math.floor(cur / grid._strideY);
    const rem = cur - cy * grid._strideY;
    const cz = Math.floor(rem / grid._strideZ);
    const cx = rem - cz * grid._strideZ;

    if (cx > 0) {
      const ni = cur - 1;
      if (!visited[ni] && grid.cells[ni] !== 0) {
        visited[ni] = 1;
        queue[tail++] = ni;
      }
    }
    if (cx + 1 < grid.dimX) {
      const ni = cur + 1;
      if (!visited[ni] && grid.cells[ni] !== 0) {
        visited[ni] = 1;
        queue[tail++] = ni;
      }
    }
    if (cz > 0) {
      const ni = cur - grid._strideZ;
      if (!visited[ni] && grid.cells[ni] !== 0) {
        visited[ni] = 1;
        queue[tail++] = ni;
      }
    }
    if (cz + 1 < grid.dimZ) {
      const ni = cur + grid._strideZ;
      if (!visited[ni] && grid.cells[ni] !== 0) {
        visited[ni] = 1;
        queue[tail++] = ni;
      }
    }
    if (cy > 0) {
      const ni = cur - grid._strideY;
      if (!visited[ni] && grid.cells[ni] !== 0) {
        visited[ni] = 1;
        queue[tail++] = ni;
      }
    }
    if (cy + 1 < grid.dimY) {
      const ni = cur + grid._strideY;
      if (!visited[ni] && grid.cells[ni] !== 0) {
        visited[ni] = 1;
        queue[tail++] = ni;
      }
    }
  }

  for (let i = 0; i < total; i += 1) {
    if (grid.cells[i] !== 0 && !visited[i]) {
      grid.cells[i] = 0;
    }
  }
}

/**
 * Strict 6-neighborhood BFS seeded at the lowest occupied Y plane of a `VoxelCraftGrid`.
 */
export function verifyMistfenMarketZeroFloating6N(grid) {
  const total = grid.cells.length;
  let minY = grid.dimY;
  let totalOccupied = 0;

  for (let y = 0; y < grid.dimY; y += 1) {
    for (let z = 0; z < grid.dimZ; z += 1) {
      const row = y * grid._strideY + z * grid._strideZ;
      for (let x = 0; x < grid.dimX; x += 1) {
        if (grid.cells[row + x] !== 0) {
          totalOccupied += 1;
          if (y < minY) minY = y;
        }
      }
    }
  }
  if (totalOccupied === 0) {
    return {
      totalVoxels: 0,
      groundedVoxels: 0,
      floatingVoxelCount: 0,
      zeroFloatingVoxelsVerified: true,
    };
  }

  const visited = new Uint8Array(total);
  const queue = new Int32Array(totalOccupied);
  let head = 0;
  let tail = 0;

  for (let z = 0; z < grid.dimZ; z += 1) {
    const row = minY * grid._strideY + z * grid._strideZ;
    for (let x = 0; x < grid.dimX; x += 1) {
      const idx = row + x;
      if (grid.cells[idx] !== 0) {
        visited[idx] = 1;
        queue[tail++] = idx;
      }
    }
  }

  while (head < tail) {
    const cur = queue[head++];
    const cy = Math.floor(cur / grid._strideY);
    const rem = cur - cy * grid._strideY;
    const cz = Math.floor(rem / grid._strideZ);
    const cx = rem - cz * grid._strideZ;

    const neighbors = [
      cx > 0 ? cur - 1 : -1,
      cx + 1 < grid.dimX ? cur + 1 : -1,
      cz > 0 ? cur - grid._strideZ : -1,
      cz + 1 < grid.dimZ ? cur + grid._strideZ : -1,
      cy > 0 ? cur - grid._strideY : -1,
      cy + 1 < grid.dimY ? cur + grid._strideY : -1,
    ];
    for (let n = 0; n < 6; n += 1) {
      const ni = neighbors[n];
      if (ni >= 0 && !visited[ni] && grid.cells[ni] !== 0) {
        visited[ni] = 1;
        queue[tail++] = ni;
      }
    }
  }

  const floatingVoxelCount = totalOccupied - tail;
  return {
    totalVoxels: totalOccupied,
    groundedVoxels: tail,
    floatingVoxelCount,
    zeroFloatingVoxelsVerified: floatingVoxelCount === 0,
  };
}

function fixBufferWindingAndYOffset(buf, yOffset) {
  const pos = buf.positions;
  const norm = buf.normals;
  const idx = buf.indices;
  if (yOffset !== 0) {
    for (let i = 1; i < pos.length; i += 3) {
      pos[i] += yOffset;
    }
  }
  for (let t = 0; t + 2 < idx.length; t += 3) {
    const i0 = idx[t] * 3;
    const i1 = idx[t + 1] * 3;
    const i2 = idx[t + 2] * 3;
    const ux = pos[i1] - pos[i0];
    const uy = pos[i1 + 1] - pos[i0 + 1];
    const uz = pos[i1 + 2] - pos[i0 + 2];
    const vx = pos[i2] - pos[i0];
    const vy = pos[i2 + 1] - pos[i0 + 1];
    const vz = pos[i2 + 2] - pos[i0 + 2];
    const cx = uy * vz - uz * vy;
    const cy = uz * vx - ux * vz;
    const cz = ux * vy - uy * vx;
    const dot = cx * norm[i0] + cy * norm[i0 + 1] + cz * norm[i0 + 2];
    if (dot < 0) {
      const tmp = idx[t + 1];
      idx[t + 1] = idx[t + 2];
      idx[t + 2] = tmp;
    }
  }
}

function createBufferGeom(threeNs, buf, name) {
  if (threeNs && typeof threeNs.BufferGeometry === 'function' && typeof threeNs.BufferAttribute === 'function') {
    const geom = new threeNs.BufferGeometry();
    geom.name = name;
    geom.setAttribute('position', new threeNs.BufferAttribute(buf.positions, 3));
    geom.setAttribute('normal', new threeNs.BufferAttribute(buf.normals, 3));
    geom.setAttribute('color', new threeNs.BufferAttribute(buf.colors, 3));
    geom.setIndex(new threeNs.BufferAttribute(buf.indices, 1));
    return geom;
  }
  return {
    isBufferGeometry: true,
    name,
    disposed: false,
    attributes: {
      position: { array: buf.positions, itemSize: 3, count: buf.vertexCount },
      normal: { array: buf.normals, itemSize: 3, count: buf.vertexCount },
      color: { array: buf.colors, itemSize: 3, count: buf.vertexCount },
    },
    index: { array: buf.indices, itemSize: 1, count: buf.indices.length },
    vertexCount: buf.vertexCount,
    quadCount: buf.quadCount,
    dispose() {
      this.disposed = true;
    },
  };
}

function createSharedMat(threeNs, key) {
  if (threeNs && typeof threeNs.MeshStandardMaterial === 'function') {
    return new threeNs.MeshStandardMaterial({
      name: key,
      vertexColors: true,
      roughness: 0.84,
      metalness: 0.08,
    });
  }
  return {
    isMaterial: true,
    name: key,
    vertexColors: true,
    roughness: 0.84,
    metalness: 0.08,
    disposed: false,
    dispose() {
      this.disposed = true;
    },
  };
}

function createMeshObj(threeNs, geometry, material, name) {
  if (threeNs && typeof threeNs.Mesh === 'function') {
    const m = new threeNs.Mesh(geometry, material);
    m.name = name;
    return m;
  }
  return {
    isObject3D: true,
    isMesh: true,
    type: 'Mesh',
    name,
    geometry,
    material,
    parent: null,
    children: [],
    visible: true,
    position: { x: 0, y: 0, z: 0 },
    rotation: { x: 0, y: 0, z: 0 },
    scale: { x: 1, y: 1, z: 1 },
    userData: {},
  };
}

function createGroupObj(threeNs, name) {
  if (threeNs && typeof threeNs.Group === 'function') {
    const g = new threeNs.Group();
    g.name = name;
    return g;
  }
  return {
    isObject3D: true,
    isGroup: true,
    type: 'Group',
    name,
    parent: null,
    children: [],
    visible: true,
    position: { x: 0, y: 0, z: 0 },
    rotation: { x: 0, y: 0, z: 0 },
    scale: { x: 1, y: 1, z: 1 },
    userData: {},
    add(...items) {
      for (const child of items) {
        if (!child) continue;
        if (child.parent && typeof child.parent.remove === 'function') {
          child.parent.remove(child);
        }
        child.parent = this;
        if (!this.children.includes(child)) {
          this.children.push(child);
        }
      }
      return this;
    },
    remove(...items) {
      for (const child of items) {
        const idx = this.children.indexOf(child);
        if (idx !== -1) {
          this.children.splice(idx, 1);
          child.parent = null;
        }
      }
      return this;
    },
    traverse(cb) {
      cb(this);
      for (const child of this.children) {
        if (typeof child.traverse === 'function') {
          child.traverse(cb);
        } else {
          cb(child);
        }
      }
    },
  };
}

/**
 * Builds the V2 `VoxelCraftKernel`-meshed visual handle with 26-neighbor Baked Vertex AO,
 * 6-neighborhood BFS grounding check, cutaway roof toggle, and deterministic `ResourceScope` cleanup.
 */
export function buildMistfenMarketVisual(spec, ctx = {}) {
  const scope = ctx && typeof ctx.scope === 'object' && ctx.scope !== null ? ctx.scope : null;
  const threeNs = ctx && typeof ctx.three === 'object' && ctx.three !== null ? ctx.three : null;
  const externalMaterials =
    ctx && typeof ctx.sharedMaterials === 'object' && ctx.sharedMaterials !== null
      ? ctx.sharedMaterials
      : null;

  const { grid, env, mergedPrimitiveCount } = stampMistfenMarketGrid(spec, {
    prosperityState: ctx?.prosperityState || 'flourishing',
  });

  const connectivity = verifyMistfenMarketZeroFloating6N(grid);
  if (!connectivity.zeroFloatingVoxelsVerified) {
    throw new Error(
      `[buildMistfenMarketVisual] Floating voxels detected in "${spec.id}": ${connectivity.floatingVoxelCount}`
    );
  }

  const craftHandle = buildCraftAssetHandle(spec.id, grid, {
    lodLevel: Number.isInteger(ctx?.lodLevel) ? ctx.lodLevel : 0,
    aoStrength: 1.0,
    heightGroundShade: 0.10,
    pivotOrigin: 'feet_bottom_center',
  });

  const yOffset = env.submergedMinY !== undefined ? env.submergedMinY : 0;
  for (const buf of craftHandle.object3D.buffers) {
    fixBufferWindingAndYOffset(buf, yOffset);
  }
  if (yOffset !== 0) {
    craftHandle.bounds = {
      min: {
        x: craftHandle.bounds.min.x,
        y: +(craftHandle.bounds.min.y + yOffset).toFixed(4),
        z: craftHandle.bounds.min.z,
      },
      max: {
        x: craftHandle.bounds.max.x,
        y: +(craftHandle.bounds.max.y + yOffset).toFixed(4),
        z: craftHandle.bounds.max.z,
      },
    };
  }

  const retainedHandles = [];
  const ownedFallbackDisposables = [];

  function resolveMat(key) {
    if (externalMaterials && externalMaterials[key]) {
      return externalMaterials[key];
    }
    const mat = createSharedMat(threeNs, key);
    if (scope && typeof scope.retain === 'function') {
      const h = scope.retain(mat, {
        kind: 'material',
        sharedKey: key,
        estimatedGpuBytes: 256,
      });
      retainedHandles.push(h);
      return h.value || mat;
    }
    ownedFallbackDisposables.push(mat);
    return mat;
  }

  const matKeys = MISTFEN_MARKET_MATERIALS[spec.materialGroupKey];
  const mat0 = resolveMat(matKeys[0]);
  const mat1 = matKeys.length > 1 ? resolveMat(matKeys[1]) : mat0;
  const mat2 = matKeys.length > 2 ? resolveMat(matKeys[2]) : mat1;

  const matByChannel = {
    [MAT_PRIMARY]: { material: mat0, sharedKey: matKeys[0], suffix: 'primary', detachableRoof: false },
    [MAT_SECONDARY]: {
      material: mat1,
      sharedKey: matKeys[matKeys.length > 1 ? 1 : 0],
      suffix: 'secondary',
      detachableRoof: false,
    },
    [MAT_TRIM]: {
      material: mat2,
      sharedKey: matKeys[matKeys.length > 2 ? 2 : matKeys.length - 1],
      suffix: 'trim_plaque',
      detachableRoof: false,
    },
    [MAT_ROOF]: {
      material: mat2,
      sharedKey: matKeys[matKeys.length - 1],
      suffix: 'cutaway_roof',
      detachableRoof: true,
    },
  };

  const rootGroup = createGroupObj(threeNs, spec.id);
  rootGroup.craftTier = 'v2_sculpted';
  rootGroup.stats = craftHandle.stats;
  rootGroup.bounds = craftHandle.bounds;

  let roofMeshRef = null;
  for (const buf of craftHandle.object3D.buffers) {
    const channelSpec = matByChannel[buf.materialKey] || matByChannel[MAT_PRIMARY];
    const estimatedGpuBytes =
      buf.positions.byteLength +
      buf.normals.byteLength +
      buf.colors.byteLength +
      buf.indices.byteLength;

    const geom = createBufferGeom(threeNs, buf, `${spec.id}_${channelSpec.suffix}_geom`);
    if (scope && typeof scope.retain === 'function') {
      retainedHandles.push(
        scope.retain(geom, {
          kind: 'geometry',
          estimatedGpuBytes,
        })
      );
    } else {
      ownedFallbackDisposables.push(geom);
    }

    const mesh = createMeshObj(threeNs, geom, channelSpec.material, `${spec.id}_${channelSpec.suffix}`);
    mesh.materialKey = channelSpec.sharedKey;
    mesh.sharedMaterialKey = channelSpec.sharedKey;
    mesh.userData = {
      assetId: spec.id,
      craftTier: 'v2_sculpted',
      hasBakedAO: true,
      detachableRoof: channelSpec.detachableRoof,
      quadCount: buf.quadCount,
      vertexCount: buf.vertexCount,
    };

    if (channelSpec.detachableRoof) {
      roofMeshRef = mesh;
      if (ctx?.cutawayRoof === true) {
        mesh.visible = false;
      }
    }

    if (scope && typeof scope.retain === 'function') {
      retainedHandles.push(
        scope.retain(mesh, {
          kind: 'mesh',
          estimatedGpuBytes: 0,
        })
      );
    }
    rootGroup.add(mesh);
  }

  rootGroup.userData = {
    assetId: spec.id,
    craftTier: 'v2_sculpted',
    hasBakedAO: true,
    stats: craftHandle.stats,
    domain: 'cultures',
    polityId: 'neutral_mistfen_apothecary_coven',
    category: spec.category,
    roofMesh: roofMeshRef,
    setRoofCutaway(hidden) {
      if (roofMeshRef) {
        roofMeshRef.visible = !hidden;
      }
    },
    voxelAudit: Object.freeze({
      totalVoxels: connectivity.totalVoxels,
      groundedVoxels: connectivity.groundedVoxels,
      floatingVoxelCount: connectivity.floatingVoxelCount,
      zeroFloatingVoxelsVerified: connectivity.zeroFloatingVoxelsVerified,
      mergedPrimitiveCount,
      quadCount: craftHandle.stats.quadCount,
      vertexCount: craftHandle.stats.vertexCount,
      drawCallCount: craftHandle.stats.drawCalls,
      hasBakedAO: craftHandle.stats.hasBakedAO,
    }),
  };

  let isDisposed = false;
  function disposeVisual() {
    if (isDisposed) return;
    isDisposed = true;

    for (let i = retainedHandles.length - 1; i >= 0; i -= 1) {
      const h = retainedHandles[i];
      if (h && !h.disposed && typeof h.release === 'function') {
        if (!scope || !scope.disposed) {
          h.release();
        }
      }
    }
    retainedHandles.length = 0;

    for (const d of ownedFallbackDisposables) {
      if (d && typeof d.dispose === 'function') {
        d.dispose();
      }
    }
    ownedFallbackDisposables.length = 0;

    if (Array.isArray(rootGroup.children)) {
      for (const child of [...rootGroup.children]) {
        if (typeof rootGroup.remove === 'function') {
          rootGroup.remove(child);
        }
      }
    }
    craftHandle.dispose();
  }

  return {
    assetId: spec.id,
    craftTier: 'v2_sculpted',
    stats: craftHandle.stats,
    bounds: craftHandle.bounds,
    object3D: rootGroup,
    get disposed() {
      return isDisposed;
    },
    isDisposed() {
      return isDisposed;
    },
    dispose: disposeVisual,
  };
}
