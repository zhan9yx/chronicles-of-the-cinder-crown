/**
 * @file src/content/packs/flora/sacred_groves_and_biome_trees/treesAridMireAndSacred.js
 * Three museum-grade regional biome hero tree species:
 *   4. `tre_canyon_windtwisted_red_juniper` (`terracotta_canyon`)
 *   5. `tre_mistfen_buttressed_moss_cypress` (`mistfen_willow_mire`)
 *   6. `tre_silverwoods_starblossom_silverwood` (`ancient_dense_pinewood`)
 *
 * Pure data only: zero Three.js imports, zero static fluids, zero fallback solids,
 * strict 6-connectivity (`rawPruned === 0`), even 2x2 emissive_rune LOD1 survival,
 * grounded at y = 0 on LOD0 & LOD1.
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  VOXEL_SIZE_METERS,
  bridgeLine,
  clamp,
  drawHangingCurtain2,
  drawTube,
  finalizeBiomeTreeGrid,
  findSurfaceY,
  hash2,
  hash3,
  lerp,
  pick,
  safeSet,
  stampBracketFungus,
  stampEllipsoid,
  stampEvenBlock2,
  stampFoliageCloud,
} from './treeSculptHelpers.js';

export const RED_JUNIPER_ID = 'tre_canyon_windtwisted_red_juniper';
export const MOSS_CYPRESS_ID = 'tre_mistfen_buttressed_moss_cypress';
export const STARBLOSSOM_SILVERWOOD_ID = 'tre_silverwoods_starblossom_silverwood';

// ============================================================================
// 4. Amber Canyon Wind-Twisted Juniper-Cedar (`terracotta_canyon`)
//    Ancient bonsai-like wind-sculpted high-mesa red cedar with bleached
//    silver-and-cinnamon twisted deadwood trunk, flared sandstone-gripping
//    roots, and dense terraced sage-olive foliage pads with blue-slate berries.
// ============================================================================

const RJ_DIM_X = 136;
const RJ_DIM_Y = 112;
const RJ_DIM_Z = 116;
const RJ_CX = 58; // shift left so wind-swept +X foliage pads balance cleanly
const RJ_CZ = 58;
const RJ_MATS = ['soil', 'sand', 'stone', 'ashlar', 'timber', 'endgrain', 'foliage', 'glaze'];

const RJ_STRATA = [0x6e3120, 0x8f4127, 0xb15532, 0xc97343, 0xd8935c, 0xa14f2d];
const RJ_SAND = [0xc28150, 0xd49663, 0xaa6c3e];
const RJ_SOIL = [0x783e26, 0x8d4a2e, 0x62311d];
const RJ_LIVE_BARK = [0x4c2419, 0x663020, 0x823e28, 0x9b4f32, 0xb36341];
const RJ_DEADWOOD = [0x918d86, 0xa9a59d, 0xc0bcb3, 0xd4d0c7, 0x7a756e];
const RJ_HEARTWOOD = [0xa87a52, 0xbf9165, 0x8c6240];
const RJ_SAGE_PAD = [
  0x2c3e2a, // deep dusty canyon olive shadow
  0x3b5235,
  0x4c6841,
  0x5f7d4e,
  0x76925e,
  0x8ea670, // warm sun-parched thyme crest
];
const RJ_BERRY = [0x39587a, 0x52789e, 0x78a0c2];

const paintMesaRock = paint('ashlar', 0xa85230, { blockW: 11, courseH: 4, mortar: false, variance: 0.08 });
const paintLiveCedar = paint('timber', 0x7a3b26, { plane: 'xy', plankW: 3, plankLen: 14, variance: 0.09 });

export function buildCanyonWindtwistedRedJuniper(opts = {}) {
  const g = new VoxelCraftGrid(RJ_DIM_X, RJ_DIM_Y, RJ_DIM_Z, {
    voxelSizeMeters: VOXEL_SIZE_METERS,
    materialKeys: RJ_MATS,
  });

  // 1) Stepped horizontal terracotta-sandstone mesa outcrop ledge (grounded y=0..1)
  for (let z = RJ_CZ - 36; z <= RJ_CZ + 36; z += 1) {
    for (let x = RJ_CX - 36; x <= RJ_CX + 38; x += 1) {
      const dx = (x - RJ_CX) / 34;
      const dz = (z - RJ_CZ) / 30;
      const ang = Math.atan2(dz, dx);
      const mesaShape = 1.0 + Math.sin(ang * 3 + 0.3) * 0.16 + Math.cos(ang * 6 - 0.9) * 0.08;
      const r = Math.hypot(dx, dz) / mesaShape;
      if (r > 1.0) continue;

      // Stepped cliff-mesa tiers resembling eroded Utah sandstone strata
      const rawH = (1 - Math.pow(r, 1.8)) * 18.0 + Math.sin(x * 0.15 - z * 0.12) * 1.1;
      const shelf = r < 0.45 ? 16 : r < 0.68 ? 11 : r < 0.86 ? 6 : 3;
      const h = Math.max(2, Math.round(lerp(rawH, shelf, 0.55)));
      for (let y = 0; y <= h; y += 1) {
        const strataIdx = Math.floor((y + Math.sin(x * 0.09) * 0.8) / 2.6) % RJ_STRATA.length;
        const strataCol = RJ_STRATA[Math.abs(strataIdx)];
        if (y === h) {
          const patch = hash2(Math.floor(x / 3), Math.floor(z / 3), 271);
          if (patch > 0.62) {
            g.set(x, y, z, pick(RJ_SAND, clamp(0.28 + patch * 0.6, 0, 0.99)), 'sand');
          } else if (patch > 0.48 && r < 0.72) {
            g.set(x, y, z, pick(RJ_SOIL, hash3(x, y, z, 281)), 'soil');
          } else {
            g.set(x, y, z, strataCol, r > 0.5 ? 'stone' : 'ashlar');
          }
        } else {
          g.set(x, y, z, y % 5 === 0 ? paintMesaRock(x, y, z) : strataCol, y % 3 === 0 ? 'ashlar' : 'stone');
        }
      }
    }
  }

  // Dual-texture smooth-twisted cinnamon live vein braided with bleached silver deadwood on trunk!
  const dualBarkSample = (vx, vy, vz, dx, dy, dz, r, t) => {
    const ang = Math.atan2(dz, dx);
    const spiral = Math.sin(ang * 1.0 + vy * 0.085 + t * 2.1);
    const n = hash3(Math.floor(vx / 2), Math.floor(vy / 2), Math.floor(vz / 2), 389);
    if (vy > 18 && spiral > 0.24) {
      // Bleached wind-scoured silver deadwood shari vein concentrated on twisting trunk & upper boughs
      return { color: pick(RJ_DEADWOOD, clamp(0.28 + (spiral - 0.24) * 0.65 + (n - 0.5) * 0.18, 0, 0.99)), mat: 'endgrain' };
    }
    const base = paintLiveCedar(vx, vy, vz);
    const sun = clamp(0.25 + (dx * 0.08 + dy * 0.1) + (n - 0.5) * 0.22, 0, 0.99);
    if (sun > 0.74) return { color: RJ_LIVE_BARK[4], mat: 'timber' };
    if (sun < 0.24) return { color: RJ_LIVE_BARK[0], mat: 'timber' };
    return { color: base, mat: 'timber' };
  };

  const rootBarkSample = (vx, vy, vz, dx, dy, dz, r, t) => {
    const n = hash3(Math.floor(vx / 2), Math.floor(vy / 2), Math.floor(vz / 2), 391);
    // Warm cinnamon roots with subtle weathered silver streaks only along upper ridge
    if (dy > r * 0.55 && t < 0.45 && n > 0.62) {
      return { color: pick(RJ_DEADWOOD, clamp(0.32 + n * 0.4, 0, 0.99)), mat: 'endgrain' };
    }
    return { color: pick(RJ_LIVE_BARK, clamp(0.2 + (dy > 0 ? 0.35 : 0.0) + (n - 0.5) * 0.28, 0, 0.99)), mat: 'timber' };
  };

  const deadwoodSample = (vx, vy, vz, dx, dy, dz, r, t) => ({
    color: pick(RJ_DEADWOOD, clamp(0.22 + t * 0.65 + hash3(vx, vy, vz, 397) * 0.2, 0, 0.99)),
    mat: 'endgrain',
  });

  // 2) Flared canyon-gripping sinuous roots draping down stepped sandstone cliffs
  const roots = [
    [[RJ_CX - 3, 21, RJ_CZ + 2], [RJ_CX - 14, 15, RJ_CZ + 11], [RJ_CX - 26, 8, RJ_CZ + 16], [RJ_CX - 31, 2, RJ_CZ + 19]],
    [[RJ_CX + 2, 20, RJ_CZ + 5], [RJ_CX + 12, 13, RJ_CZ + 16], [RJ_CX + 19, 6, RJ_CZ + 24], [RJ_CX + 22, 2, RJ_CZ + 27]],
    [[RJ_CX + 4, 21, RJ_CZ - 3], [RJ_CX + 16, 14, RJ_CZ - 11], [RJ_CX + 25, 7, RJ_CZ - 17], [RJ_CX + 29, 2, RJ_CZ - 21]],
    [[RJ_CX - 4, 20, RJ_CZ - 5], [RJ_CX - 15, 13, RJ_CZ - 14], [RJ_CX - 24, 6, RJ_CZ - 20], [RJ_CX - 28, 2, RJ_CZ - 23]],
    [[RJ_CX + 6, 19, RJ_CZ + 1], [RJ_CX + 19, 13, RJ_CZ + 2], [RJ_CX + 28, 6, RJ_CZ + 5], [RJ_CX + 32, 2, RJ_CZ + 6]],
  ];
  for (const pts of roots) {
    drawTube(g, pts, 3.8, 1.8, rootBarkSample, { steps: 32, fluteAmp: 0.55, fluteFreq: 4, minThick2: true });
  }

  // 3) Gnarled twisting main trunk corkscrewing upward and bending strongly downwind (+X)
  const trunkPts = [
    [RJ_CX, 14, RJ_CZ],
    [RJ_CX - 7, 29, RJ_CZ - 5],
    [RJ_CX + 6, 46, RJ_CZ + 6],
    [RJ_CX + 18, 60, RJ_CZ - 2],
    [RJ_CX + 24, 74, RJ_CZ + 1],
  ];
  drawTube(g, trunkPts, 7.6, 4.0, dualBarkSample, {
    steps: 68,
    fluteAmp: 1.5,
    fluteFreq: 5,
    fluteTwist: 0.22,
    radiusFn: (t) => (t < 0.22 ? lerp(8.2, 6.2, t / 0.22) : lerp(6.2, 3.6, (t - 0.22) / 0.78)),
    minThick2: true,
  });

  // Dramatic windswept bleached silver deadwood snag spikes ("jin") jutting against the sky!
  const jins = [
    [[RJ_CX - 5, 29, RJ_CZ - 5], [RJ_CX - 18, 41, RJ_CZ - 10], [RJ_CX - 27, 48, RJ_CZ - 13]],
    [[RJ_CX + 8, 49, RJ_CZ + 5], [RJ_CX + 5, 65, RJ_CZ + 14], [RJ_CX + 2, 76, RJ_CZ + 17]],
    [[RJ_CX + 22, 70, RJ_CZ + 1], [RJ_CX + 16, 86, RJ_CZ - 6], [RJ_CX + 12, 95, RJ_CZ - 9]],
    [[RJ_CX + 20, 62, RJ_CZ - 2], [RJ_CX + 35, 70, RJ_CZ - 13], [RJ_CX + 43, 76, RJ_CZ - 18]],
  ];
  for (const pts of jins) {
    drawTube(g, pts, 2.4, 1.0, deadwoodSample, { steps: 22, minThick2: true });
  }

  // Sweeping horizontal bonsai-sculpted live boughs carrying dense flat-tiered foliage pads
  const boughs = [
    [[RJ_CX - 4, 34, RJ_CZ - 2], [RJ_CX - 19, 43, RJ_CZ + 5], [RJ_CX - 29, 51, RJ_CZ + 10]],
    [[RJ_CX + 6, 46, RJ_CZ + 5], [RJ_CX + 24, 52, RJ_CZ + 18], [RJ_CX + 38, 56, RJ_CZ + 23]],
    [[RJ_CX + 12, 53, RJ_CZ + 1], [RJ_CX + 32, 58, RJ_CZ - 14], [RJ_CX + 46, 61, RJ_CZ - 18]],
    [[RJ_CX + 17, 59, RJ_CZ - 1], [RJ_CX + 39, 64, RJ_CZ + 6], [RJ_CX + 53, 68, RJ_CZ + 8]],
    [[RJ_CX + 23, 72, RJ_CZ + 1], [RJ_CX + 32, 82, RJ_CZ + 3], [RJ_CX + 40, 86, RJ_CZ + 2]],
    [[RJ_CX + 22, 70, RJ_CZ + 1], [RJ_CX + 14, 78, RJ_CZ - 8], [RJ_CX + 8, 81, RJ_CZ - 14]],
  ];
  for (const pts of boughs) {
    drawTube(g, pts, 3.2, 1.5, dualBarkSample, { steps: 28, fluteAmp: 0.4, fluteFreq: 4, minThick2: true });
  }

  // Small warm heartwood hollow chip accent
  stampEllipsoid(g, RJ_CX + 4, 42, RJ_CZ + 10, 2.0, 2.6, 1.8, (vx, vy, vz, nx, ny) => ({
    color: pick(RJ_HEARTWOOD, clamp(0.35 + ny * 0.4, 0, 0.99)),
    mat: 'endgrain',
  }));

  // 4) Dense terraced bonsai sage-olive foliage pads pushed downwind (+X)
  const pads = [
    [RJ_CX - 28, 55, RJ_CZ + 10, 15, 6.2, 14, 0.08],
    [RJ_CX + 36, 60, RJ_CZ + 22, 18, 6.8, 16, 0.14],
    [RJ_CX + 45, 65, RJ_CZ - 17, 17, 6.6, 15, 0.12],
    [RJ_CX + 51, 72, RJ_CZ + 7, 19, 7.2, 17, 0.18],
    [RJ_CX + 9, 85, RJ_CZ - 13, 15, 6.4, 14, 0.16],
    [RJ_CX + 38, 90, RJ_CZ + 2, 20, 7.6, 18, 0.24],
    [RJ_CX + 28, 96, RJ_CZ + 1, 13, 5.8, 12, 0.28],
    [RJ_CX + 22, 69, RJ_CZ + 10, 14, 5.6, 13, 0.10],
  ];
  for (let i = 0; i < pads.length; i += 1) {
    const [cx, cy, cz, rx, ry, rz, crownBias] = pads[i];
    stampFoliageCloud(g, cx, cy, cz, rx, ry, rz, RJ_SAGE_PAD, {
      seed: 401 + i * 23,
      lobes: 6,
      flatBottom: 0.36,
      skirtR: 0.18,
      blockQ: 2,
      crownBias,
    });
    // Sparse glossy blue-slate juniper berry clusters (`glaze`, 2-vox thick!)
    for (let k = 0; k < 4; k += 1) {
      const a = (k / 4) * Math.PI * 2 + i * 0.8;
      const bx = Math.round(cx + Math.cos(a) * rx * 0.55);
      const bz = Math.round(cz + Math.sin(a) * rz * 0.55);
      const by = findSurfaceY(g, bx, bz, Math.round(cy + ry + 3), Math.round(cy));
      if (by > 25) {
        const col = pick(RJ_BERRY, hash2(bx, bz, 613 + i));
        safeSet(g, bx, by, bz, col, 'glaze');
        safeSet(g, bx + 1, by, bz, col, 'glaze');
        safeSet(g, bx, by, bz + 1, col, 'glaze');
      }
    }
  }

  return finalizeBiomeTreeGrid(RED_JUNIPER_ID, g, opts, 'terracotta_canyon');
}

// ============================================================================
// 5. Mistfen Buttressed Moss-Cypress (`mistfen_willow_mire`)
//    Wide fluted swamp cypress base with knobby breathing root-knees around
//    a flared trunk, spreading irregular crown draped in 6-connected drooping
//    pale-sage Spanish moss curtains and tiny jade marsh-spores (`emissive_rune`).
// ============================================================================

const MC_DIM_X = 144;
const MC_DIM_Y = 172;
const MC_DIM_Z = 140;
const MC_CX = 72;
const MC_CZ = 70;
const MC_MATS = ['soil', 'sand', 'stone', 'timber', 'endgrain', 'foliage', 'silk', 'emissive_rune'];

const MC_PEAT = [0x221c15, 0x2c241b, 0x382e23, 0x44392b];
const MC_SILT = [0x6c604b, 0x7b6e56, 0x5b513e];
const MC_COBBLE = [0x46514b, 0x55625a, 0x67756c];
const MC_BARK = [0x3d2e27, 0x4e3c33, 0x604b40, 0x725b4f, 0x856d60];
const MC_HEARTWOOD = [0x78563a, 0x926a48, 0xa87d56];
const MC_MOSS = [0x254826, 0x336031, 0x43783d, 0x569049, 0x6ba656];
const MC_NEEDLE = [
  0x1d3b28,
  0x284f34,
  0x35643f,
  0x46794a,
  0x5c8f55,
  0x77a462,
];
const MC_SPANISH_MOSS = [0x5d7460, 0x768e77, 0x91a88e, 0xaec2a8, 0xc7d6bf];
const MC_SPORE_GLOW = [0x3fe09b, 0x86f5be, 0xd4ffea];
const MC_FUNGUS_TOP = [0x6e4a2b, 0x8c6038, 0xad7a4b];
const MC_FUNGUS_UNDER = [0xa88f6c, 0xc2a882];

const paintCypressBark = paint('timber', 0x59453b, { plane: 'xy', plankW: 3, plankLen: 18, variance: 0.08 });

export function buildMistfenButtressedMossCypress(opts = {}) {
  const g = new VoxelCraftGrid(MC_DIM_X, MC_DIM_Y, MC_DIM_Z, {
    voxelSizeMeters: VOXEL_SIZE_METERS,
    materialKeys: MC_MATS,
  });

  // 1) Broad irregular dry peat/silt mire hummock grounded cleanly at y = 0..1 (zero static water!)
  for (let z = 12; z <= MC_DIM_Z - 12; z += 1) {
    for (let x = 12; x <= MC_DIM_X - 12; x += 1) {
      const dx = (x - MC_CX) / 48;
      const dz = (z - MC_CZ) / 46;
      const ang = Math.atan2(dz, dx);
      const lobe = 1.0 + Math.sin(ang * 4 + 0.5) * 0.13 + Math.cos(ang * 6 - 0.8) * 0.08;
      const r = Math.hypot(dx, dz) / lobe;
      if (r > 1.0) continue;

      const h = Math.max(2, Math.round((1 - r * r) * 8.0 + Math.sin(x * 0.18 + z * 0.14) * 0.8));
      for (let y = 0; y <= h; y += 1) {
        if (y === h) {
          const patch = hash2(Math.floor(x / 3), Math.floor(z / 3), 317);
          if (patch > 0.34 && r < 0.84) {
            g.set(x, y, z, pick(MC_MOSS, clamp(0.24 + (1 - r) * 0.38 + (patch - 0.5) * 0.25, 0, 0.99)), 'foliage');
          } else if (patch > 0.16) {
            g.set(x, y, z, pick(MC_SILT, hash3(x, y, z, 331)), 'sand');
          } else {
            g.set(x, y, z, pick(MC_PEAT, hash3(x, y, z, 337)), 'soil');
          }
        } else {
          g.set(x, y, z, pick(MC_PEAT, hash3(x, y, z, 347)), 'soil');
        }
      }
    }
  }

  // Mossy bog cobbles nested into mound perimeter
  const cobbles = [
    [MC_CX - 34, 3, MC_CZ + 16, 6.2, 3.8, 5.4],
    [MC_CX + 35, 3, MC_CZ - 12, 5.8, 3.6, 5.0],
    [MC_CX + 18, 3, MC_CZ + 32, 5.5, 3.4, 4.8],
    [MC_CX - 19, 3, MC_CZ - 31, 5.2, 3.2, 4.5],
  ];
  for (const [cx, cy, cz, rx, ry, rz] of cobbles) {
    stampEllipsoid(g, cx, cy, cz, rx, ry, rz, (vx, vy, vz, nx, ny) => ({
      color: ny > 0.48 ? pick(MC_MOSS, clamp(0.35 + ny * 0.5, 0, 0.99)) : pick(MC_COBBLE, clamp(0.2 + ny * 0.6, 0, 0.99)),
      mat: ny > 0.48 ? 'foliage' : 'stone',
    }));
  }

  const barkSample = (vx, vy, vz, dx, dy, dz, r, t) => {
    const n = hash3(Math.floor(vx / 2), Math.floor(vy / 3), Math.floor(vz / 2), 463);
    if (vy < 44 && n > 0.56 && (dy > 0 || vy < 18)) {
      return { color: pick(MC_MOSS, clamp(0.2 + n * 0.6, 0, 0.99)), mat: 'foliage' };
    }
    const base = paintCypressBark(vx, vy, vz);
    const sun = clamp(0.22 + (dx * 0.08 + dz * 0.08) + t * 0.16 + (n - 0.5) * 0.22, 0, 0.99);
    if (sun > 0.74) return { color: MC_BARK[4], mat: 'timber' };
    if (sun < 0.24) return { color: MC_BARK[0], mat: 'timber' };
    return { color: base, mat: 'timber' };
  };

  // 2) Dramatic wide fluted bell-buttressed swamp cypress trunk!
  const trunkPts = [
    [MC_CX, 2, MC_CZ],
    [MC_CX - 2, 40, MC_CZ + 1],
    [MC_CX + 1, 86, MC_CZ - 2],
    [MC_CX - 1, 126, MC_CZ],
    [MC_CX + 2, 146, MC_CZ + 1],
  ];
  drawTube(g, trunkPts, 18.8, 4.4, barkSample, {
    steps: 86,
    fluteAmp: 3.7,
    fluteFreq: 7,
    fluteTwist: 0.045,
    fluteDecayFn: (t) => clamp(1.0 - t * 1.55, 0.16, 1.0),
    radiusFn: (t) => {
      if (t < 0.30) return lerp(19.6, 8.2, Math.pow(t / 0.30, 0.62));
      return lerp(8.2, 4.0, (t - 0.30) / 0.70);
    },
    minThick2: true,
  });

  // Heavy mossy root fins bracing the base further out
  for (let i = 0; i < 7; i += 1) {
    const a = (i / 7) * Math.PI * 2 + 0.18;
    drawTube(g, [
      [MC_CX + Math.cos(a) * 8, 28, MC_CZ + Math.sin(a) * 8],
      [MC_CX + Math.cos(a) * 18, 12, MC_CZ + Math.sin(a) * 18],
      [MC_CX + Math.cos(a) * 28, 3, MC_CZ + Math.sin(a) * 28],
    ], 4.2, 2.0, barkSample, { steps: 22, minThick2: true });
  }

  // 14 iconic knobby cypress breathing root-knees (pneumatophores) around trunk!
  for (let i = 0; i < 14; i += 1) {
    const a = (i / 14) * Math.PI * 2 + hash2(i, 3, 751) * 0.25;
    const dist = 22 + hash2(i, 11, 751) * 19;
    const kx = MC_CX + Math.cos(a) * dist;
    const kz = MC_CZ + Math.sin(a) * dist;
    const kh = 10 + hash2(i, 17, 751) * 14;
    const baseY = findSurfaceY(g, kx, kz, 14, 3);
    drawTube(g, [
      [kx, baseY - 2, kz],
      [kx + Math.cos(a) * 0.8, baseY + kh * 0.55, kz + Math.sin(a) * 0.8],
      [kx, baseY + kh, kz],
    ], 2.9, 1.5, (vx, vy, vz, dx, dy, dz, r, t) => {
      if (t > 0.8) return { color: pick(MC_HEARTWOOD, 0.55 + t * 0.35), mat: 'endgrain' };
      if (t < 0.32 && hash2(vx, vz, 761) > 0.45) return { color: pick(MC_MOSS, 0.45), mat: 'foliage' };
      return barkSample(vx, vy, vz, dx, dy, dz, r, t);
    }, { steps: 14, minThick2: true });
    // Connect root-knee base cleanly into nearby soil / trunk root-bed (guaranteed 1 component)
    if (dist < 30 && i % 3 === 0) {
      drawTube(g, [[MC_CX + Math.cos(a) * 16, 4, MC_CZ + Math.sin(a) * 16], [kx, baseY, kz]], 2.2, 2.0, barkSample, { steps: 12, minThick2: true });
    }
  }

  // Bracket shelf fungi hugging lower damp cypress pier
  stampBracketFungus(g, MC_CX - 11, 24, MC_CZ + 7, Math.PI * 0.72, 6.0, 2, MC_FUNGUS_TOP, MC_FUNGUS_UNDER, { seed: 61 });
  stampBracketFungus(g, MC_CX + 10, 32, MC_CZ + 6, Math.PI * 0.28, 5.2, 2, MC_FUNGUS_TOP, MC_FUNGUS_UNDER, { seed: 67 });
  stampBracketFungus(g, MC_CX - 8, 42, MC_CZ - 8, -Math.PI * 0.7, 4.8, 1, MC_FUNGUS_TOP, MC_FUNGUS_UNDER, { seed: 73 });

  // 3) Spreading irregular flat-topped cypress crown boughs
  const boughs = [
    [[MC_CX - 1, 98, MC_CZ], [MC_CX - 22, 108, MC_CZ + 10], [MC_CX - 43, 114, MC_CZ + 16]],
    [[MC_CX + 1, 106, MC_CZ - 1], [MC_CX + 23, 116, MC_CZ - 10], [MC_CX + 44, 121, MC_CZ - 14]],
    [[MC_CX, 112, MC_CZ + 1], [MC_CX + 16, 122, MC_CZ + 26], [MC_CX + 29, 126, MC_CZ + 40]],
    [[MC_CX - 1, 118, MC_CZ - 1], [MC_CX - 18, 128, MC_CZ - 24], [MC_CX - 33, 132, MC_CZ - 36]],
    [[MC_CX, 125, MC_CZ], [MC_CX - 30, 134, MC_CZ - 6], [MC_CX - 44, 138, MC_CZ - 9]],
    [[MC_CX + 1, 128, MC_CZ], [MC_CX + 28, 137, MC_CZ + 10], [MC_CX + 43, 141, MC_CZ + 14]],
    [[MC_CX + 2, 142, MC_CZ + 1], [MC_CX + 4, 152, MC_CZ - 2]],
  ];
  for (const pts of boughs) {
    drawTube(g, pts, 3.6, 1.8, barkSample, { steps: 30, fluteAmp: 0.45, fluteFreq: 5, minThick2: true });
  }

  // Feathered wide flat-topped bayou cypress canopy pads
  const pads = [
    [MC_CX - 41, 118, MC_CZ + 15, 22, 8.2, 20, 0.08],
    [MC_CX + 41, 125, MC_CZ - 13, 21, 8.0, 19, 0.12],
    [MC_CX + 27, 130, MC_CZ + 37, 20, 7.8, 18, 0.12],
    [MC_CX - 31, 136, MC_CZ - 33, 21, 8.0, 19, 0.14],
    [MC_CX - 42, 142, MC_CZ - 8, 22, 8.4, 20, 0.18],
    [MC_CX + 40, 145, MC_CZ + 13, 22, 8.2, 20, 0.18],
    [MC_CX + 2, 154, MC_CZ + 1, 28, 9.8, 25, 0.24],
    [MC_CX - 14, 149, MC_CZ + 14, 19, 7.6, 18, 0.16],
    [MC_CX + 18, 148, MC_CZ - 16, 19, 7.6, 18, 0.16],
  ];
  for (let i = 0; i < pads.length; i += 1) {
    const [cx, cy, cz, rx, ry, rz, crownBias] = pads[i];
    stampFoliageCloud(g, cx, cy, cz, rx, ry, rz, MC_NEEDLE, {
      seed: 601 + i * 29,
      lobes: 6,
      flatBottom: 0.36,
      skirtR: 0.28,
      blockQ: 3,
      crownBias,
    });
  }

  // 4) Iconic drooping pale-sage Spanish moss curtains (`silk` tips!) + even 2x2 jade marsh-spores (`emissive_rune`)
  for (let i = 0; i < pads.length; i += 1) {
    const [cx, cy, cz, rx, ry, rz] = pads[i];
    const curtainCount = i === 6 ? 7 : 5;
    for (let k = 0; k < curtainCount; k += 1) {
      const a = (k / curtainCount) * Math.PI * 2 + i * 0.63;
      const rad = 0.56 + hash2(i, k, 809) * 0.32;
      const ax = Math.round(cx + Math.cos(a) * rx * rad);
      const az = Math.round(cz + Math.sin(a) * rz * rad);
      let startY = -1;
      for (let sy = Math.max(80, Math.round(cy - ry * 0.8)); sy <= Math.round(cy + 3); sy += 1) {
        if (g.isSolid(ax, sy, az)) {
          startY = sy;
          break;
        }
      }
      if (startY < 85) continue;
      const len = (k % 2 === 0 ? 18 : 34) + Math.floor(hash2(ax, az, 821) * 26);
      const hasPod = (k + i) % 3 === 0;
      const swayX = (hash2(ax, az, 853) - 0.5) * 3.4;
      const swayZ = (hash2(ax, az, 857) - 0.5) * 3.4;
      drawHangingCurtain2(g, ax, startY, az, len, MC_SPANISH_MOSS, {
        seed: 71 + i * 13 + k,
        swayX,
        swayZ,
        anchorUp: 5,
        minY: 24,
        mat: 'foliage',
        tipMat: 'silk',
        tipSplit: 0.42,
        hasPod,
        calyxPal: MC_SPANISH_MOSS,
        calyxMat: 'silk',
        podPal: MC_SPORE_GLOW,
      });
      // Layered shorter upper beard tuft flanking longer curtain for organic tattered bayou feel
      if (len > 30) {
        drawHangingCurtain2(g, ax + (k % 2 ? 2 : -2), startY, az + 1, Math.round(len * 0.42), MC_SPANISH_MOSS, {
          seed: 131 + i * 13 + k,
          swayX: swayX * 0.6,
          swayZ: swayZ * 0.6,
          anchorUp: 5,
          minY: 40,
          mat: 'foliage',
          tipMat: 'silk',
          tipSplit: 0.55,
        });
      }
    }
  }

  // Tiny grounded jade marsh-spore buds nestled around breathing cypress root-knees (even 2x2 aligned!)
  const sporeCoords = [
    [MC_CX - 26, MC_CZ + 12],
    [MC_CX + 26, MC_CZ + 16],
    [MC_CX + 22, MC_CZ - 22],
    [MC_CX - 20, MC_CZ - 19],
  ];
  for (const [sx, sz] of sporeCoords) {
    const sy = findSurfaceY(g, sx, sz, 18, 4);
    const px = Math.floor(sx / 2) * 2;
    const py = Math.floor((sy + 1) / 2) * 2;
    const pz = Math.floor(sz / 2) * 2;
    bridgeLine(g, [sx, sy, sz], [px, py, pz], () => ({ color: MC_MOSS[3], mat: 'foliage' }));
    bridgeLine(g, [sx + 1, sy, sz + 1], [px + 1, py, pz + 1], () => ({ color: MC_MOSS[2], mat: 'foliage' }));
    stampEvenBlock2(g, px, py, pz, MC_SPORE_GLOW[1], 'emissive_rune');
  }

  return finalizeBiomeTreeGrid(MOSS_CYPRESS_ID, g, opts, 'mistfen_willow_mire');
}

// ============================================================================
// 6. Silverwoods Luminous Star-Blossom Silverwood (`ancient_dense_pinewood`)
//    Majestic pale-ivory birch-silver sacred tree with glowing pale-cyan /
//    emerald blossom-lantern nodes (`emissive_rune`, even 2x2 aligned!) nestled
//    inside layered teal-and-silver foliage canopies and braided root-arches.
// ============================================================================

const SW_DIM_X = 148;
const SW_DIM_Y = 188;
const SW_DIM_Z = 148;
const SW_CX = 74;
const SW_CZ = 74;
const SW_MATS = ['soil', 'stone', 'ashlar', 'timber', 'endgrain', 'foliage', 'silk', 'emissive_rune'];

const SW_SOIL = [0x2a2d2e, 0x363b3d, 0x454b4d];
const SW_MOONSTONE = [0x909ca3, 0xa8b4bc, 0xc2cdd4, 0xd8e1e6];
const SW_MOSS = [0x244943, 0x316258, 0x437c6e, 0x5d9887, 0x80b5a4];
const SW_IVORY_BARK = [0x8b969c, 0xa8b2b6, 0xc3cbcc, 0xdadede, 0xe8ecea];
const SW_LENTICEL = [0x46525a, 0x5a6871];
const SW_HEARTWOOD = [0xb3a58c, 0xccc0a8, 0xdcd3bf];
const SW_TEAL_CANOPY = [
  0x133840, // deep twilight pine-teal shadow
  0x1c4e56,
  0x28676d,
  0x398386,
  0x53a09e,
  0x78bcb6,
  0xa9d6ce, // frosted silver-mint highlight
];
const SW_SILVER_ACCENT = [0x8fc0bc, 0xafd4d0, 0xcce5e0, 0xe2f0ec];
const SW_GARLAND = [0x7eb2b0, 0xa2cbc9, 0xc6e2e0, 0xe0efef];
const SW_STAR_LANTERN = [0x58e8d8, 0x82f5e6, 0xd8fff9];

const paintMoonstone = paint('ashlar', 0xb6c1c8, { blockW: 10, courseH: 4, mortar: true, variance: 0.06 });
const paintSilverBark = paint('timber', 0xc8d0d0, { plane: 'xy', plankW: 4, plankLen: 18, variance: 0.06 });

export function buildSilverwoodsStarblossomSilverwood(opts = {}) {
  const g = new VoxelCraftGrid(SW_DIM_X, SW_DIM_Y, SW_DIM_Z, {
    voxelSizeMeters: VOXEL_SIZE_METERS,
    materialKeys: SW_MATS,
  });

  // 1) Elevated mossy silver-moonstone sacred grove dais (grounded y=0..1)
  for (let z = 18; z <= SW_DIM_Z - 18; z += 1) {
    for (let x = 18; x <= SW_DIM_X - 18; x += 1) {
      const dx = (x - SW_CX) / 44;
      const dz = (z - SW_CZ) / 42;
      const ang = Math.atan2(dz, dx);
      const lobe = 1.0 + Math.sin(ang * 5 + 0.4) * 0.06 + Math.cos(ang * 3 - 0.5) * 0.05;
      const r = Math.hypot(dx, dz) / lobe;
      if (r > 1.0) continue;

      const isRim = r >= 0.84;
      const h = isRim ? 5 : Math.max(4, Math.round(5.5 + (1 - r * r) * 7.5 + Math.sin(x * 0.16 - z * 0.14) * 0.7));
      for (let y = 0; y <= h; y += 1) {
        if (isRim) {
          const mossCap = y === h && hash2(Math.floor(x / 3), Math.floor(z / 3), 907) > 0.78;
          g.set(x, y, z, mossCap ? pick(SW_MOSS, 0.55) : paintMoonstone(x, y, z), mossCap ? 'foliage' : 'ashlar');
        } else if (y === h) {
          const patch = hash2(Math.floor(x / 4), Math.floor(z / 4), 919);
          if (patch > 0.22) {
            g.set(x, y, z, pick(SW_MOSS, clamp(0.24 + (1 - r) * 0.4 + (patch - 0.5) * 0.22, 0, 0.99)), 'foliage');
          } else {
            g.set(x, y, z, pick(SW_MOONSTONE, clamp(0.35 + patch * 0.5, 0, 0.99)), 'stone');
          }
        } else {
          g.set(x, y, z, y < 3 ? pick(SW_MOONSTONE, hash3(x, y, z, 929)) : pick(SW_SOIL, hash3(x, y, z, 937)), y < 3 ? 'stone' : 'soil');
        }
      }
    }
  }

  // Pale birch-ivory bark painter with horizontal cool-slate lenticel marks
  const silverBarkSample = (vx, vy, vz, dx, dy, dz, r, t) => {
    const n = hash3(Math.floor(vx / 2), Math.floor(vy / 2), Math.floor(vz / 2), 541);
    if ((vy % 7 === 0 || vy % 11 === 0) && hash2(Math.floor((vx + vz) / 3), Math.floor(vy / 6), 547) > 0.72) {
      return { color: pick(SW_LENTICEL, n), mat: 'timber' };
    }
    if (vy < 18 && dy > r * 0.3 && n > 0.64) {
      return { color: pick(SW_MOSS, clamp(0.3 + n * 0.5, 0, 0.99)), mat: 'foliage' };
    }
    const base = paintSilverBark(vx, vy, vz);
    const sun = clamp(0.28 + (dx * 0.08 + dy * 0.08 + dz * 0.06) + t * 0.14 + (n - 0.5) * 0.18, 0, 0.99);
    if (sun > 0.76) return { color: SW_IVORY_BARK[4], mat: 'timber' };
    if (sun < 0.24) return { color: SW_IVORY_BARK[0], mat: 'timber' };
    return { color: base, mat: 'timber' };
  };

  // 2) Iconic 5 sweeping braided root-arches lifting off the moonstone dais with daylight peek-through windows!
  for (let i = 0; i < 5; i += 1) {
    const a = (i / 5) * Math.PI * 2 + 0.2;
    const p0 = [SW_CX + Math.cos(a) * 28, 4, SW_CZ + Math.sin(a) * 28];
    const p1 = [SW_CX + Math.cos(a) * 19, 20, SW_CZ + Math.sin(a) * 19];
    const p2 = [SW_CX + Math.cos(a + 0.36) * 8.5, 38, SW_CZ + Math.sin(a + 0.36) * 8.5];
    const p3 = [SW_CX + Math.cos(a + 0.78) * 3.8, 56, SW_CZ + Math.sin(a + 0.78) * 3.8];
    drawTube(g, [p0, p1, p2, p3], 4.4, 3.8, silverBarkSample, { steps: 38, fluteAmp: 0.5, fluteFreq: 5, minThick2: true });
  }

  // Twin double-helix braided ivory-silver sacred trunks spiraling upward into candelabra fork!
  for (let s = 0; s < 2; s += 1) {
    const phase = s * Math.PI;
    const helixPts = [];
    for (let k = 0; k <= 8; k += 1) {
      const f = k / 8;
      const y = lerp(44, 126, f);
      const swirlR = lerp(4.6, 2.2, f) * (f > 0.78 ? 1.5 : 1.0);
      const a = phase + f * Math.PI * 2.1;
      helixPts.push([SW_CX + Math.cos(a) * swirlR, y, SW_CZ + Math.sin(a) * swirlR]);
    }
    drawTube(g, helixPts, 5.2, 3.5, silverBarkSample, { steps: 64, fluteAmp: 0.5, fluteFreq: 5, minThick2: true });
  }

  // Pale pearl shelf-fungi rings hugging braided lower collar
  stampBracketFungus(g, SW_CX + 6, 46, SW_CZ + 6, Math.PI * 0.28, 4.6, 1, SW_HEARTWOOD, SW_IVORY_BARK, { seed: 33, matTop: 'endgrain', matRim: 'silk' });
  stampBracketFungus(g, SW_CX - 6, 62, SW_CZ - 5, -Math.PI * 0.72, 4.2, 1, SW_HEARTWOOD, SW_IVORY_BARK, { seed: 47, matTop: 'endgrain', matRim: 'silk' });

  // 3) Graceful ascending candelabra boughs supporting layered sacred teal-and-silver canopy tiers
  const boughs = [
    [[SW_CX - 3, 108, SW_CZ + 1], [SW_CX - 25, 124, SW_CZ + 14], [SW_CX - 43, 134, SW_CZ + 20]],
    [[SW_CX + 3, 110, SW_CZ - 1], [SW_CX + 26, 126, SW_CZ - 14], [SW_CX + 44, 136, SW_CZ - 20]],
    [[SW_CX + 1, 114, SW_CZ + 3], [SW_CX + 19, 130, SW_CZ + 25], [SW_CX + 33, 140, SW_CZ + 37]],
    [[SW_CX - 2, 116, SW_CZ - 3], [SW_CX - 21, 132, SW_CZ - 24], [SW_CX - 36, 142, SW_CZ - 34]],
    [[SW_CX - 2, 122, SW_CZ], [SW_CX - 26, 142, SW_CZ - 5], [SW_CX - 40, 150, SW_CZ - 7]],
    [[SW_CX + 2, 124, SW_CZ], [SW_CX + 28, 144, SW_CZ + 6], [SW_CX + 41, 152, SW_CZ + 8]],
    [[SW_CX, 125, SW_CZ], [SW_CX + 3, 148, SW_CZ + 2], [SW_CX - 1, 166, SW_CZ]],
  ];
  for (const pts of boughs) {
    drawTube(g, pts, 3.6, 1.8, silverBarkSample, { steps: 32, minThick2: true });
  }

  // 4) Layered teal-and-silver foliage canopy clouds with frosted silver-mint crests
  const clouds = [
    [SW_CX - 41, 139, SW_CZ + 19, 22, 9.6, 20, 0.14],
    [SW_CX + 42, 141, SW_CZ - 19, 22, 9.6, 20, 0.16],
    [SW_CX + 31, 145, SW_CZ + 35, 21, 9.2, 19, 0.16],
    [SW_CX - 34, 147, SW_CZ - 32, 21, 9.2, 19, 0.18],
    [SW_CX - 38, 155, SW_CZ - 6, 21, 9.2, 19, 0.20],
    [SW_CX + 39, 157, SW_CZ + 7, 21, 9.2, 19, 0.20],
    [SW_CX - 1, 168, SW_CZ + 1, 29, 11.4, 27, 0.28],
    [SW_CX + 16, 160, SW_CZ + 14, 19, 8.6, 18, 0.20],
    [SW_CX - 16, 160, SW_CZ - 14, 19, 8.6, 18, 0.20],
    [SW_CX, 179, SW_CZ, 16, 7.2, 16, 0.34],
  ];
  for (let i = 0; i < clouds.length; i += 1) {
    const [cx, cy, cz, rx, ry, rz, crownBias] = clouds[i];
    stampFoliageCloud(g, cx, cy, cz, rx, ry, rz, SW_TEAL_CANOPY, {
      seed: 811 + i * 31,
      lobes: 6,
      flatBottom: 0.44,
      skirtR: 0.36,
      blockQ: 4,
      crownBias,
      accentPal: SW_SILVER_ACCENT,
      accentThresh: 0.78,
      accentTopBias: 0.34,
    });
  }

  // 5) Silvery hanging garlands (`silk`) ending in glowing pale-cyan/emerald star-blossom lanterns (`emissive_rune`, even 2x2 aligned!)
  for (let i = 0; i < clouds.length; i += 1) {
    const [cx, cy, cz, rx, ry, rz] = clouds[i];
    const count = i === 6 ? 6 : 4;
    for (let k = 0; k < count; k += 1) {
      const a = (k / count) * Math.PI * 2 + i * 0.77;
      const rad = 0.56 + hash2(i, k, 977) * 0.28;
      const ax = Math.round(cx + Math.cos(a) * rx * rad);
      const az = Math.round(cz + Math.sin(a) * rz * rad);
      let startY = -1;
      for (let sy = Math.max(100, Math.round(cy - ry * 0.8)); sy <= Math.round(cy + 3); sy += 1) {
        if (g.isSolid(ax, sy, az)) {
          startY = sy;
          break;
        }
      }
      if (startY < 105) continue;
      const len = 14 + Math.floor(hash2(ax, az, 991) * 18);
      drawHangingCurtain2(g, ax, startY, az, len, SW_GARLAND, {
        seed: 301 + i * 11 + k,
        anchorUp: 5,
        minY: 50,
        mat: 'silk',
        hasPod: k % 2 === 0,
        calyxPal: SW_SILVER_ACCENT,
        calyxMat: 'silk',
        podPal: SW_STAR_LANTERN,
      });
    }
  }

  // Nestled glowing star-blossom lantern nodes perched visibly along upper crown rims (even 2x2x2!)
  for (let i = 0; i < 8; i += 1) {
    const a = (i / 8) * Math.PI * 2 + 0.25;
    const rad = i % 2 === 0 ? 19 : 25;
    const lx = Math.floor((SW_CX + Math.cos(a) * rad) / 2) * 2;
    const lz = Math.floor((SW_CZ + Math.sin(a) * rad) / 2) * 2;
    const sy = findSurfaceY(g, lx, lz, 185, 166);
    if (sy >= 145) {
      const py = Math.floor((sy + 1) / 2) * 2;
      stampEvenBlock2(g, lx, py, lz, SW_STAR_LANTERN[1], 'emissive_rune');
      stampEvenBlock2(g, lx, py + 2, lz, SW_STAR_LANTERN[2], 'emissive_rune');
      bridgeLine(g, [lx, sy, lz], [lx, py, lz], () => ({ color: SW_STAR_LANTERN[0], mat: 'emissive_rune' }));
      bridgeLine(g, [lx + 1, sy, lz + 1], [lx + 1, py, lz + 1], () => ({ color: SW_STAR_LANTERN[0], mat: 'emissive_rune' }));
    }
  }

  // 4 sacred ground-level star-blossom buds nestled neatly inside the braided root-arches
  for (let i = 0; i < 4; i += 1) {
    const a = (i / 4) * Math.PI * 2 + 0.5;
    const gx = Math.floor((SW_CX + Math.cos(a) * 11) / 2) * 2;
    const gz = Math.floor((SW_CZ + Math.sin(a) * 11) / 2) * 2;
    const sy = findSurfaceY(g, gx, gz, 24, 9);
    const py = Math.floor((sy + 2) / 2) * 2;
    bridgeLine(g, [gx, sy, gz], [gx, py, gz], () => ({ color: SW_MOSS[3], mat: 'foliage' }));
    bridgeLine(g, [gx + 1, sy, gz + 1], [gx + 1, py, gz + 1], () => ({ color: SW_MOSS[4], mat: 'foliage' }));
    stampEvenBlock2(g, gx, py, gz, SW_STAR_LANTERN[2], 'emissive_rune');
  }

  return finalizeBiomeTreeGrid(STARBLOSSOM_SILVERWOOD_ID, g, opts, 'ancient_dense_pinewood');
}
