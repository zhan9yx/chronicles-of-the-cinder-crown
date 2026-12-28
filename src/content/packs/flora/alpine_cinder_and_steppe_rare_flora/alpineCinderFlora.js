/**
 * @file src/content/packs/flora/alpine_cinder_and_steppe_rare_flora/alpineCinderFlora.js
 * Two museum-grade non-forest rare botanical landmarks:
 *   1. `flr_alpine_frostlotus_ice_bloom_cluster` (`alpine_frost_ridge`, `marches_ironthorn`, tier 3)
 *   2. `flr_cinder_embercap_basalt_fern_grove` (`volcanic_ashfall`, `cinder_abyss`, tier 4)
 *
 * Pure data only: zero Three.js imports, zero static fluids, zero fallback solids,
 * only valid VoxelV3SurfaceCraft.paint() presets, grounded y = 0, rawPruned === 0,
 * even-aligned 2x2x2 emissive_rune cores for LOD1 survival.
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  VOXEL_SIZE_METERS,
  bridgeLine,
  clamp,
  drawTube,
  evalCatmullRom,
  finalizeRareBiomeFloraGrid,
  findSurfaceY,
  hash2,
  hash3,
  lerp,
  pick,
  safeSet,
  stampCrystalPetal,
  stampEllipsoid,
  stampEvenBlock2,
  stampFoliageCloud,
  stampHexBasaltColumn,
  stampNaturalRock,
  stampSnowCapOverArea,
} from './rareFloraHelpers.js';

export const ALPINE_FROSTLOTUS_ID = 'flr_alpine_frostlotus_ice_bloom_cluster';
export const CINDER_EMBERCAP_ID = 'flr_cinder_embercap_basalt_fern_grove';

// ============================================================================
// 1. Alpine Frostlotus Ice Bloom Cluster (`alpine_frost_ridge`)
//    Snow-dusted granite scree mound crowned by translucent glacier-blue
//    crystal frost-lotus blooms cradling glowing pale-cyan stamen hearts
//    (`emissive_rune`) beside gnarled dwarf alpine-pine roots.
//    Materials: 8 keys (stone, ashlar, snow, ice, glass, timber, foliage, emissive_rune)
// ============================================================================

const AF_DIM_X = 104;
const AF_DIM_Y = 82;
const AF_DIM_Z = 98;
const AF_CX = 52;
const AF_CZ = 49;
const AF_MATS = ['stone', 'ashlar', 'snow', 'ice', 'glass', 'timber', 'foliage', 'emissive_rune'];

const AF_GRANITE = [0x36404f, 0x485568, 0x5c6b80, 0x718197];
const AF_SNOW = [0xd6e6f6, 0xe8f3fd, 0xf5faff];
const AF_ICE = [0x1c63ab, 0x2f8ad0, 0x57b5ee, 0x8fd8f9];
const AF_ICE_EDGE = 0xdff7ff;
const AF_GLASS_TIP = 0xc6efff;
const AF_STAMEN = [0x29e3ff, 0x7ff3ff, 0xdcfdff];
const AF_PINE_WOOD = [0x3c2c22, 0x523d2f, 0x6b513e, 0x82654e];
const AF_PINE_NEEDLE = [0x1d3f36, 0x2a584a, 0x3a7360, 0x4e8f77];

const paintGraniteCrag = paint('ashlar', 0x526176, {
  blockW: 8,
  blockD: 8,
  courseH: 5,
  mortar: false,
  variance: 0.09,
});
const paintAlpineSnow = paint('plaster', 0xeaf4fd, {
  plane: 'xz',
  variance: 0.05,
});
const paintPineBark = paint('timber', 0x5b4434, {
  plankW: 3,
  plankLen: 14,
  mortar: false,
  variance: 0.08,
});

function stampFrostLotusBloom(g, cx, cy, cz, scale, seed, opts = {}) {
  const tiltPitch = opts.tiltPitch ?? 0;
  const openSpread = opts.openSpread ?? 1.0;

  // Sculpted crystalline receptacle & supporting glacier-blue calyx pedestal
  const calyxH = Math.round(5 * scale);
  stampEllipsoid(g, cx, cy - 1.5, cz, 5.4 * scale, 3.6 * scale, 5.4 * scale, (vx, vy, vz, nx, ny) => ({
    color: pick(AF_ICE, clamp(0.16 + (ny + 1) * 0.24, 0, 0.99)),
    mat: 'ice',
  }));
  // Solid root column anchoring bloom firmly into granite scree or frost stem
  for (let dy = -calyxH; dy <= 0; dy += 1) {
    const r = Math.max(1.8, lerp(3.8 * scale, 2.2 * scale, Math.abs(dy) / Math.max(1, calyxH)));
    const ir = Math.ceil(r);
    for (let dz = -ir; dz <= ir; dz += 1) {
      for (let dx = -ir; dx <= ir; dx += 1) {
        if (dx * dx + dz * dz <= r * r) {
          safeSet(g, cx + dx, cy + dy, cz + dz, pick(AF_ICE, clamp(0.12 + (1 + dy / Math.max(1, calyxH)) * 0.3, 0, 0.99)), 'ice');
        }
      }
    }
  }

  // Three delicate whorls of faceted glacier-blue lotus petals with translucent glass tips
  const whorls = [
    {
      count: 7,
      pitch0: (0.48 - 0.14 * openSpread) + tiltPitch,
      pitch1: (0.20 - 0.12 * openSpread) + tiltPitch,
      len: 21 * scale * (0.85 + 0.15 * openSpread),
      w: 5.0 * scale,
      t: 1.85 * scale,
      tipSplit: 0.76,
      mat: 'ice',
      tipMat: 'glass',
    },
    {
      count: 6,
      pitch0: (0.86 - 0.10 * openSpread) + tiltPitch,
      pitch1: (0.54 - 0.10 * openSpread) + tiltPitch,
      len: 16.5 * scale,
      w: 4.3 * scale,
      t: 1.65 * scale,
      tipSplit: 0.80,
      mat: 'ice',
      tipMat: 'glass',
    },
    {
      count: 5,
      pitch0: 1.18 + tiltPitch,
      pitch1: 0.92 + tiltPitch,
      len: 11.5 * scale,
      w: 3.4 * scale,
      t: 1.45 * scale,
      tipSplit: 0.86,
      mat: 'ice',
      tipMat: 'glass',
    },
  ];

  for (let wi = 0; wi < whorls.length; wi += 1) {
    const wh = whorls[wi];
    for (let pi = 0; pi < wh.count; pi += 1) {
      const a = (pi / wh.count) * Math.PI * 2 + wi * 0.52 + seed * 0.21;
      stampCrystalPetal(
        g,
        [cx + Math.cos(a) * (2.6 * scale), cy, cz + Math.sin(a) * (2.6 * scale)],
        a,
        wh.pitch0,
        wh.pitch1,
        wh.len,
        wh.w,
        wh.t,
        {
          palette: AF_ICE,
          edgeColor: AF_ICE_EDGE,
          tipColor: AF_GLASS_TIP,
          innerColor: AF_ICE[0],
          mat: wh.mat,
          tipMat: wh.tipMat,
          edgeMat: wh.mat,
          tipSplit: wh.tipSplit,
          cup: 1.18,
          wideBase: 0.36,
        }
      );
    }
  }

  // Glowing pale-cyan crystalline stamen heart (even 2x2x2-aligned for LOD1 survival!)
  const ex = Math.floor(cx / 2) * 2;
  const ey = Math.floor((cy + 1) / 2) * 2;
  const ez = Math.floor(cz / 2) * 2;
  const heartH = Math.max(6, Math.round(9.5 * scale));

  // Connect receptacle solidly up to even-aligned stamen base
  for (let dy = -2; dy <= 1; dy += 1) {
    stampEvenBlock2(g, ex, ey + dy, ez, AF_ICE[1], 'ice');
  }

  for (let dy = 0; dy < heartH; dy += 2) {
    const col = dy >= heartH - 2 ? AF_STAMEN[2] : dy >= 4 ? AF_STAMEN[1] : AF_STAMEN[0];
    stampEvenBlock2(g, ex, ey + dy, ez, col, 'emissive_rune');
    if (dy <= 4 && scale >= 0.72) {
      stampEvenBlock2(g, ex + 2, ey + dy, ez, dy === 4 ? AF_STAMEN[1] : AF_STAMEN[0], 'emissive_rune');
      stampEvenBlock2(g, ex - 2, ey + dy, ez, dy === 4 ? AF_STAMEN[1] : AF_STAMEN[0], 'emissive_rune');
      stampEvenBlock2(g, ex, ey + dy, ez + 2, dy === 4 ? AF_STAMEN[1] : AF_STAMEN[0], 'emissive_rune');
      stampEvenBlock2(g, ex, ey + dy, ez - 2, dy === 4 ? AF_STAMEN[1] : AF_STAMEN[0], 'emissive_rune');
    }
  }

  // Radiating pale-cyan stamen filament tips on hero bloom
  if (scale >= 0.9) {
    for (let i = 0; i < 4; i += 1) {
      const ang = i * Math.PI * 0.5 + 0.785;
      const sx = ex + Math.round(Math.cos(ang) * 4);
      const sz = ez + Math.round(Math.sin(ang) * 4);
      const sy = ey + 6;
      bridgeLine(g, [ex + 1, ey + 2, ez + 1], [sx, sy, sz], (_bx, _by, _bz, t) => ({
        color: t > 0.55 ? AF_STAMEN[2] : AF_STAMEN[1],
        mat: 'emissive_rune',
      }));
      stampEvenBlock2(g, sx, sy, sz, AF_STAMEN[2], 'emissive_rune');
    }
  }
}

export function buildAlpineFrostlotusIceBloomCluster(opts = {}) {
  const g = new VoxelCraftGrid(AF_DIM_X, AF_DIM_Y, AF_DIM_Z, {
    voxelSizeMeters: VOXEL_SIZE_METERS,
    materialKeys: AF_MATS,
  });

  // 1) Asymmetric snow-dusted granite scree mound with even/odd footprint alignment
  for (let z = 6; z <= AF_DIM_Z - 7; z += 1) {
    for (let x = 6; x <= AF_DIM_X - 7; x += 1) {
      const nx = (x - AF_CX) / 42;
      const nz = (z - AF_CZ) / 38;
      const ang = Math.atan2(nz, nx);
      const lobe = 1.0 + Math.sin(ang * 3 + 0.7) * 0.14 + Math.cos(ang * 5 - 0.5) * 0.08;
      const d = Math.hypot(nx, nz) / lobe;
      if (d > 1.0) continue;

      // Stepped alpine scree rising toward rear-center crag
      const ridgeBias = clamp((AF_CZ + 6 - z) / 32, -0.35, 1.0) * 11;
      const westShoulder = clamp((AF_CX - x) / 30, 0, 1.0) * 7 * (1 - d * 0.65);
      const moundCore = Math.pow(clamp(1.0 - d * d, 0, 1), 0.75) * 18;
      const terrace = Math.floor((moundCore + ridgeBias * 0.55) / 4) * 2.1;
      const cragNoise = Math.sin(x * 0.22 - z * 0.19) * 1.4 + Math.cos(x * 0.13 + z * 0.27) * 0.9;
      const edgeTaper = clamp((1.0 - d) / 0.18, 0.2, 1.0);
      const h = Math.max(1, Math.round((2 + terrace + moundCore * 0.45 + ridgeBias * 0.4 + westShoulder + cragNoise) * edgeTaper));

      for (let y = 0; y <= h; y += 1) {
        if (y === h) {
          const n = hash2(Math.floor(x / 2), Math.floor(z / 2), 107);
          const leeward = z < AF_CZ - 6 || (x < AF_CX - 10 && n > 0.36);
          const snowRim = d > 0.66 && n > 0.34;
          if (snowRim || (leeward && n > 0.42)) {
            g.set(x, y, z, paintAlpineSnow(x, y, z), 'snow');
          } else {
            g.set(x, y, z, paintGraniteCrag(x, y, z), 'ashlar');
          }
        } else if (y === h - 1) {
          g.set(x, y, z, paintGraniteCrag(x, y, z), 'ashlar');
        } else {
          const strata = Math.sin(y * 0.48 + x * 0.08 - z * 0.06) * 0.18;
          const t = clamp(0.18 + (y / 28) * 0.5 + strata + (hash3(x, y, z, 211) - 0.5) * 0.18, 0, 0.99);
          g.set(x, y, z, pick(AF_GRANITE, t), 'stone');
        }
      }
    }
  }

  // 2) Loose angular scree talus boulders ringing mound apron & shoulder
  const screeBoulders = [
    [AF_CX - 28, 3, AF_CZ + 16, 8.5, 6.2, 7.2, 13],
    [AF_CX + 26, 3, AF_CZ + 18, 9.2, 5.8, 7.8, 29],
    [AF_CX - 10, 2, AF_CZ + 28, 7.2, 4.4, 6.2, 43],
    [AF_CX + 15, 6, AF_CZ - 18, 10.5, 9.5, 8.8, 59],
    [AF_CX - 22, 8, AF_CZ - 16, 11.2, 10.4, 9.6, 71],
    [AF_CX + 32, 3, AF_CZ - 6, 7.8, 5.5, 6.8, 83],
  ];
  for (const [bx, by, bz, rx, ry, rz, seed] of screeBoulders) {
    stampNaturalRock(g, bx, by, bz, rx, ry, rz, AF_GRANITE, AF_SNOW, {
      seed,
      angular: true,
      mat: 'ashlar',
      topMat: 'snow',
      topThreshold: 0.42,
      paintFn: paintGraniteCrag,
    });
  }

  // 3) Gnarled krummholz dwarf alpine-pine curving over the western granite ridge
  const pineBaseY = findSurfaceY(g, AF_CX - 22, AF_CZ - 8, 34, 14);
  const pineTrunk = [
    [AF_CX - 23, pineBaseY - 3, AF_CZ - 7],
    [AF_CX - 30, pineBaseY + 10, AF_CZ - 2],
    [AF_CX - 27, pineBaseY + 19, AF_CZ + 6],
    [AF_CX - 19, pineBaseY + 23, AF_CZ + 11],
  ];
  drawTube(g, pineTrunk, 3.6, 1.8, (vx, vy, vz, dx, dy, dz, r, t) => ({
    color: t < 0.7 ? paintPineBark(vx, vy, vz) : pick(AF_PINE_WOOD, clamp(0.3 + t * 0.55, 0, 0.99)),
    mat: 'timber',
  }), { steps: 32, fluteAmp: 0.55, fluteFreq: 5, fluteTwist: 0.25, minThick2: true });

  // Secondary wind-twisted rear pine arm leaning right to frame the hero bloom
  const pineArm = [
    [AF_CX - 29, pineBaseY + 11, AF_CZ - 3],
    [AF_CX - 20, pineBaseY + 18, AF_CZ - 13],
    [AF_CX - 11, pineBaseY + 21, AF_CZ - 17],
  ];
  drawTube(g, pineArm, 2.4, 1.2, (vx, vy, vz, dx, dy, dz, r, t) => ({
    color: pick(AF_PINE_WOOD, clamp(0.24 + t * 0.58, 0, 0.99)),
    mat: 'timber',
  }), { steps: 22, minThick2: true });

  // Lower front-left wind-bent branch supporting the 4th needle pad solidly
  const pineLowerArm = [
    [AF_CX - 29, pineBaseY + 8, AF_CZ - 3],
    [AF_CX - 29, pineBaseY + 11, AF_CZ + 6],
    [AF_CX - 25, pineBaseY + 13, AF_CZ + 14],
  ];
  drawTube(g, pineLowerArm, 2.3, 1.25, (vx, vy, vz, dx, dy, dz, r, t) => ({
    color: t < 0.55 ? paintPineBark(vx, vy, vz) : pick(AF_PINE_WOOD, clamp(0.26 + t * 0.56, 0, 0.99)),
    mat: 'timber',
  }), { steps: 22, minThick2: true });

  // Gnarled exposed roots clawing down the granite boulders right into y = 0
  const pineRoots = [
    [[AF_CX - 23, pineBaseY, AF_CZ - 7], [AF_CX - 33, Math.max(5, pineBaseY - 7), AF_CZ + 3], [AF_CX - 36, 1, AF_CZ + 11]],
    [[AF_CX - 22, pineBaseY - 1, AF_CZ - 5], [AF_CX - 29, Math.max(4, pineBaseY - 9), AF_CZ + 13], [AF_CX - 25, 1, AF_CZ + 22]],
    [[AF_CX - 24, pineBaseY, AF_CZ - 9], [AF_CX - 34, Math.max(6, pineBaseY - 6), AF_CZ - 15], [AF_CX - 37, 1, AF_CZ - 19]],
    [[AF_CX - 20, pineBaseY - 2, AF_CZ - 4], [AF_CX - 14, Math.max(3, pineBaseY - 8), AF_CZ + 11], [AF_CX - 11, 2, AF_CZ + 20]],
  ];
  for (const r of pineRoots) {
    drawTube(g, r, 2.6, 1.35, (vx, vy, vz, dx, dy, dz, rad, t) => ({
      color: t < 0.5 ? paintPineBark(vx, vy, vz) : pick(AF_PINE_WOOD, clamp(0.28 + t * 0.55, 0, 0.99)),
      mat: 'timber',
    }), { steps: 24, minThick2: true });
  }

  // Wind-sheared dwarf evergreen needle pads dusted with frost snow
  const needlePads = [
    [AF_CX - 19, pineBaseY + 24, AF_CZ + 11, 11.5, 4.6, 9.2, 301],
    [AF_CX - 28, pineBaseY + 21, AF_CZ + 4, 9.6, 4.0, 8.2, 319],
    [AF_CX - 11, pineBaseY + 22, AF_CZ - 17, 9.8, 3.8, 8.4, 341],
    [AF_CX - 25, pineBaseY + 13, AF_CZ + 14, 7.6, 3.2, 6.8, 367],
  ];
  for (const [px, py, pz, rx, ry, rz, seed] of needlePads) {
    stampFoliageCloud(g, px, py, pz, rx, ry, rz, AF_PINE_NEEDLE, {
      seed,
      lobes: 5,
      flatBottom: 0.55,
      blockQ: 2,
    });
    stampSnowCapOverArea(g, px, pz, rx * 0.92, rz * 0.92, Math.round(py + 1), Math.round(py + ry + 3), AF_SNOW, seed + 55, 0.3);
  }

  // 4) Subordinate faceted glacier-blue crystal spears rising behind the blooms
  const backSpireSpecs = [
    [AF_CX + 8, AF_CZ - 20, -1.52, 1.38, 1.28, 38, 4.2, 2.2],
    [AF_CX + 20, AF_CZ - 14, -1.05, 1.32, 1.18, 30, 3.8, 2.0],
    [AF_CX - 2, AF_CZ - 22, -1.85, 1.35, 1.22, 28, 3.6, 1.9],
  ];
  for (const [sx, sz, dir, p0, p1, len, w, t] of backSpireSpecs) {
    const sy = findSurfaceY(g, sx, sz, 40, 14) - 2;
    stampCrystalPetal(g, [sx, sy, sz], dir, p0, p1, len, w, t, {
      palette: AF_ICE,
      edgeColor: AF_ICE_EDGE,
      tipColor: AF_GLASS_TIP,
      innerColor: AF_ICE[0],
      mat: 'ice',
      tipMat: 'glass',
      tipSplit: 0.65,
      cup: 0.35,
    });
  }

  // 5) Hero elevated crystalline frost-lotus blooms (4 graduated blooms!)
  const heroX = AF_CX + 6;
  const heroZ = AF_CZ - 2;
  const heroGroundY = findSurfaceY(g, heroX, heroZ, 36, 16);
  // Crystal pedestal stem elevating the hero frost-lotus prominently
  drawTube(g, [
    [heroX, heroGroundY - 2, heroZ],
    [heroX + 1, heroGroundY + 7, heroZ],
    [heroX, heroGroundY + 14, heroZ + 1],
  ], 4.2, 2.8, (vx, vy, vz, dx, dy, dz, r, t) => ({
    color: pick(AF_ICE, clamp(0.14 + t * 0.42, 0, 0.99)),
    mat: 'ice',
  }), { steps: 16, fluteAmp: 0.45, fluteFreq: 6, minThick2: true });
  stampFrostLotusBloom(g, heroX, heroGroundY + 15, heroZ + 1, 1.08, 17, { openSpread: 1.05, tiltPitch: 0.02 });

  // Mid cascading blooms & young bud nestled beside pine roots
  const b2X = AF_CX + 23;
  const b2Z = AF_CZ + 10;
  const b2Y = findSurfaceY(g, b2X, b2Z, 28, 8);
  stampFrostLotusBloom(g, b2X, b2Y + 4, b2Z, 0.78, 37, { openSpread: 0.95, tiltPitch: 0.08 });

  const b3X = AF_CX - 6;
  const b3Z = AF_CZ + 18;
  const b3Y = findSurfaceY(g, b3X, b3Z, 26, 7);
  stampFrostLotusBloom(g, b3X, b3Y + 3, b3Z, 0.70, 53, { openSpread: 0.85, tiltPitch: 0.1 });

  const b4X = AF_CX - 15;
  const b4Z = AF_CZ - 10;
  const b4Y = findSurfaceY(g, b4X, b4Z, 34, 15);
  stampFrostLotusBloom(g, b4X, b4Y + 4, b4Z, 0.56, 79, { openSpread: 0.35, tiltPitch: 0.05 });

  // Subtle frost-heart crystal buds tucked in foreground scree fissures (2x2x2 aligned)
  const buds = [
    [AF_CX + 10, AF_CZ + 22],
    [AF_CX + 30, AF_CZ - 2],
    [AF_CX - 18, AF_CZ + 16],
  ];
  for (const [bx, bz] of buds) {
    const sy = findSurfaceY(g, bx, bz, 22, 3);
    const ex = Math.floor(bx / 2) * 2;
    const ey = Math.floor(sy / 2) * 2;
    const ez = Math.floor(bz / 2) * 2;
    stampEvenBlock2(g, ex, ey, ez, AF_ICE[1], 'ice');
    stampEvenBlock2(g, ex, ey + 2, ez, AF_STAMEN[1], 'emissive_rune');
  }

  // Final light snow dusting across upper granite mound shoulders
  stampSnowCapOverArea(g, AF_CX - 14, AF_CZ - 14, 18, 16, 12, 34, AF_SNOW, 907, 0.48);

  return finalizeRareBiomeFloraGrid(ALPINE_FROSTLOTUS_ID, g, opts, 'alpine_frost_ridge');
}

// ============================================================================
// 2. Cinder Embercap Basalt Fern Grove (`volcanic_ashfall`)
//    Fractured dark-basalt volcanic ridge sprouting serrated crimson-edged
//    obsidian fire-ferns around glowing ember-bulb seed pods (`emissive_rune`)
//    and charred pumice moss.
//    Materials: 7 keys (stone, ashlar, glaze, timber, foliage, sand, emissive_rune)
// ============================================================================

const CE_DIM_X = 108;
const CE_DIM_Y = 86;
const CE_DIM_Z = 98;
const CE_CX = 54;
const CE_CZ = 49;
const CE_MATS = ['stone', 'ashlar', 'glaze', 'timber', 'foliage', 'sand', 'emissive_rune'];

const CE_BASALT = [0x262933, 0x333744, 0x434857, 0x565c6e];
const CE_BASALT_TOP = [0x464a58, 0x595d6c, 0x6f6563];
const CE_ASH_SAND = [0x47413f, 0x5b524e, 0x70645e, 0x3a3533];
const CE_PUMICE_MOSS = [0x393c28, 0x4f502d, 0x6e5932, 0x8a5d34, 0xa86b3a];
const CE_OBSIDIAN_FERN = [0x1c1828, 0x2d1d33, 0x541b2e, 0x8e202c];
const CE_CRIMSON_EDGE = 0xd93028;
const CE_SCARLET_TIP = 0xff6e2e;
const CE_STEM_WOOD = [0x2e1f1c, 0x442922, 0x5e3428];
const CE_EMBER_POD = [0xff5a18, 0xff9b28, 0xffe478];

const paintBasaltColumn = paint('ashlar', 0x393e4c, {
  blockW: 6,
  blockD: 6,
  courseH: 9,
  mortar: false,
  variance: 0.09,
});
const paintAshField = paint('plaster', 0x554c48, {
  plane: 'xz',
  variance: 0.08,
});

function stampObsidianFireFern(g, ox, oy, oz, yaw, len, riseH, dropTip, maxW, seed) {
  const cosA = Math.cos(yaw);
  const sinA = Math.sin(yaw);
  const sx = -sinA;
  const sz = cosA;

  const p0 = [ox, oy, oz];
  const p1 = [ox + cosA * len * 0.30, oy + riseH, oz + sinA * len * 0.30];
  const p2 = [ox + cosA * len * 0.68, oy + riseH * 0.85, oz + sinA * len * 0.68];
  const p3 = [ox + cosA * len, oy + riseH * 0.25 - dropTip, oz + sinA * len];

  // Sweeping glossy obsidian rachis spine
  const spine = drawTube(g, [p0, p1, p2, p3], 1.7, 1.0, (vx, vy, vz, dx, dy, dz, r, t) => ({
    color: t > 0.72 ? CE_CRIMSON_EDGE : pick(CE_OBSIDIAN_FERN, clamp(0.15 + t * 0.65, 0, 0.99)),
    mat: 'glaze',
  }), { steps: Math.max(22, Math.round(len * 1.1)), minThick2: true });

  // Bold serrated crimson-edged obsidian pinnae along both sides of rachis (2-vox thick!)
  for (let i = 3; i < spine.length - 1; i += 2) {
    const [rx, ry, rz, , t] = spine[i];
    const env = Math.sin(Math.pow(clamp((t - 0.05) / 0.95, 0, 1), 0.72) * Math.PI);
    const toothMod = 0.82 + 0.34 * ((i >> 1) & 1); // pronounced serrated saw-tooth silhouette
    const pLen = maxW * env * toothMod;
    if (pLen < 2.2) continue;

    for (const side of [-1, 1]) {
      const tip = [
        rx + sx * side * pLen + cosA * pLen * 0.34,
        ry + (t < 0.45 ? pLen * 0.14 : -pLen * 0.2),
        rz + sz * side * pLen + sinA * pLen * 0.34,
      ];
      const pinnaSample = (_bx, _by, _bz, u) => {
        if (u > 0.84) return { color: CE_SCARLET_TIP, mat: 'glaze' };
        if (u > 0.56) return { color: CE_CRIMSON_EDGE, mat: 'glaze' };
        return { color: pick(CE_OBSIDIAN_FERN, clamp(0.12 + u * 0.72 + (hash2(i, side + 2, seed) - 0.5) * 0.1, 0, 0.99)), mat: 'glaze' };
      };
      const oxStep = Math.abs(cosA) >= Math.abs(sinA) ? Math.sign(cosA) || 1 : 0;
      const ozStep = Math.abs(cosA) >= Math.abs(sinA) ? 0 : Math.sign(sinA) || 1;
      const writePinnaPair = (bx, by, bz, u) => {
        const s = pinnaSample(bx, by, bz, u);
        if (!s) return null;
        if (g.inBounds(bx, by ^ 1, bz)) g.set(bx, by ^ 1, bz, s.color, s.mat);
        return s;
      };
      bridgeLine(g, [rx, ry, rz], tip, writePinnaPair);
      bridgeLine(g, [rx + oxStep, ry, rz + ozStep], [tip[0] + oxStep, tip[1], tip[2] + ozStep], writePinnaPair);
      // Widen inner leaflet chord slightly for bold LOD1 silhouette
      if (pLen >= 4.2) {
        const ax = lerp(rx, tip[0], 0.45);
        const ay = lerp(ry, tip[1], 0.45);
        const az = lerp(rz, tip[2], 0.45);
        bridgeLine(g, [ax, ay, az], [ax + oxStep * 2, ay, az + ozStep * 2], (bx, by, bz) => {
          if (g.inBounds(bx, by ^ 1, bz)) g.set(bx, by ^ 1, bz, CE_OBSIDIAN_FERN[3], 'glaze');
          return { color: CE_OBSIDIAN_FERN[3], mat: 'glaze' };
        });
      }
    }
  }
}

function stampEmberBulbPod(g, ox, oy, oz, stemH, swayX, swayZ, scale = 1.0) {
  const bx = ox + swayX;
  const by = oy + stemH;
  const bz = oz + swayZ;
  if (stemH > 2) {
    drawTube(g, [
      [ox, oy - 2, oz],
      [ox + swayX * 0.4, oy + stemH * 0.55, oz + swayZ * 0.4],
      [bx, by, bz],
    ], 1.8 * scale, 1.35 * scale, (_vx, _vy, _vz, _dx, _dy, _dz, _r, t) => ({
      color: pick(CE_STEM_WOOD, clamp(0.2 + t * 0.65, 0, 0.99)),
      mat: 'timber',
    }), { steps: 14, minThick2: true });
  }

  // Even-aligned glowing teardrop ember bulb nestled inside obsidian calyx claws
  const ex = Math.floor(bx / 2) * 2;
  const ey = Math.floor(by / 2) * 2;
  const ez = Math.floor(bz / 2) * 2;

  // Bridge stem cleanly into even calyx base
  bridgeLine(g, [bx, by, bz], [ex + 1, ey, ez + 1], () => ({ color: CE_STEM_WOOD[1], mat: 'timber' }));
  // Wide dark obsidian calyx collar cupping the lower half of the glowing bulb
  for (let dz = -1; dz <= 2; dz += 1) {
    for (let dx = -1; dx <= 2; dx += 1) {
      if (Math.abs(dx - 0.5) + Math.abs(dz - 0.5) > 2.2) continue;
      safeSet(g, ex + dx, ey - 1, ez + dz, CE_OBSIDIAN_FERN[0], 'glaze');
      safeSet(g, ex + dx, ey, ez + dz, CE_OBSIDIAN_FERN[2], 'glaze');
    }
  }
  // 4 upward calyx sepal teeth clasping bulb sides
  const claws = [[-1, 0], [2, 0], [0, -1], [0, 2]];
  for (const [cdx, cdz] of claws) {
    safeSet(g, ex + cdx, ey + 1, ez + cdz, CE_CRIMSON_EDGE, 'glaze');
    safeSet(g, ex + cdx, ey + 2, ez + cdz, CE_OBSIDIAN_FERN[3], 'glaze');
  }

  // Plump glowing ember core (strictly even 2x2x2-aligned blocks so LOD1 blazes cleanly!)
  stampEvenBlock2(g, ex, ey, ez, CE_EMBER_POD[0], 'emissive_rune');
  stampEvenBlock2(g, ex, ey + 2, ez, CE_EMBER_POD[1], 'emissive_rune');
  if (scale >= 1.0) {
    stampEvenBlock2(g, ex, ey + 4, ez, CE_EMBER_POD[2], 'emissive_rune');
    // Plump mid-equator bulge
    stampEvenBlock2(g, ex + 2, ey + 2, ez, CE_EMBER_POD[0], 'emissive_rune');
    stampEvenBlock2(g, ex - 2, ey + 2, ez, CE_EMBER_POD[0], 'emissive_rune');
    stampEvenBlock2(g, ex, ey + 2, ez + 2, CE_EMBER_POD[0], 'emissive_rune');
    stampEvenBlock2(g, ex, ey + 2, ez - 2, CE_EMBER_POD[0], 'emissive_rune');
  }
}

export function buildCinderEmbercapBasaltFernGrove(opts = {}) {
  const g = new VoxelCraftGrid(CE_DIM_X, CE_DIM_Y, CE_DIM_Z, {
    voxelSizeMeters: VOXEL_SIZE_METERS,
    materialKeys: CE_MATS,
  });

  // 1) Scoria & volcanic ash ridge base (even/odd aligned bounds)
  for (let z = 6; z <= CE_DIM_Z - 7; z += 1) {
    for (let x = 6; x <= CE_DIM_X - 7; x += 1) {
      const nx = (x - CE_CX) / 44;
      const nz = (z - CE_CZ) / 38;
      const ang = Math.atan2(nz, nx);
      const lobe = 1.0 + Math.cos(ang * 4 - 0.6) * 0.14 + Math.sin(ang * 3 + 0.4) * 0.1;
      const d = Math.hypot(nx, nz) / lobe;
      if (d > 1.0) continue;

      const ridge = clamp((CE_CZ + 4 - z) / 28, -0.3, 1.0) * 8;
      const edgeTaper = clamp((1 - d) / 0.2, 0.25, 1.0);
      const stepH = Math.round((3 + (1 - d * d) * 10 + ridge) * edgeTaper);
      const h = Math.max(1, stepH);
      for (let y = 0; y <= h; y += 1) {
        if (y === h) {
          const patch = hash2(Math.floor(x / 2), Math.floor(z / 2), 401);
          if (d > 0.62 && patch > 0.35) {
            g.set(x, y, z, paintAshField(x, y, z), 'sand');
          } else if (patch > 0.56 && d < 0.72) {
            g.set(x, y, z, pick(CE_PUMICE_MOSS, clamp(0.3 + patch * 0.65, 0, 0.99)), 'foliage');
          } else {
            g.set(x, y, z, paintBasaltColumn(x, y, z), 'ashlar');
          }
        } else {
          const t = clamp(0.16 + (y / 20) * 0.55 + (hash3(x, y, z, 77) - 0.5) * 0.16, 0, 0.99);
          g.set(x, y, z, pick(CE_BASALT, t), 'stone');
        }
      }
    }
  }

  // 2) Fractured stepped hexagonal dark-basalt column ridge rising across rear & flanks
  const colPaint = (vx, y, vz, rNorm, yNorm) => ({
    color: rNorm > 0.85
      ? pick(CE_BASALT, clamp(0.55 + yNorm * 0.4, 0, 0.99))
      : paintBasaltColumn(vx, y, vz),
    mat: yNorm > 0.2 && rNorm > 0.7 ? 'ashlar' : 'stone',
  });
  const colTop = (vx, y, vz, rNorm) => {
    const h = hash2(Math.floor(vx / 2), Math.floor(vz / 2), 513);
    if (rNorm < 0.76 && h > 0.42) {
      return { color: pick(CE_PUMICE_MOSS, clamp(0.28 + h * 0.66, 0, 0.99)), mat: 'foliage' };
    }
    return { color: pick(CE_BASALT_TOP, clamp(0.25 + h * 0.65, 0, 0.99)), mat: 'ashlar' };
  };

  const columns = [
    [CE_CX - 14, CE_CZ - 12, 8.8, 36, 1],
    [CE_CX + 2, CE_CZ - 16, 9.6, 44, 2],
    [CE_CX + 18, CE_CZ - 10, 8.2, 31, 3],
    [CE_CX - 26, CE_CZ + 2, 7.6, 22, 4],
    [CE_CX + 28, CE_CZ + 6, 7.4, 19, 5],
    [CE_CX - 4, CE_CZ - 2, 8.6, 23, 6],
    [CE_CX + 11, CE_CZ + 4, 7.6, 18, 7],
    [CE_CX - 18, CE_CZ + 14, 6.8, 12, 8],
    [CE_CX + 18, CE_CZ + 16, 6.6, 10, 9],
  ];
  for (const [cx, cz, r, h, seed] of columns) {
    stampHexBasaltColumn(g, cx, cz, r, h, colPaint, colTop, seed);
  }

  // 3) Glowing volcanic fissure veins nestled deep inside basalt clefts (no magma!)
  const fissures = [
    [CE_CX - 6, CE_CZ - 10, 12],
    [CE_CX + 10, CE_CZ - 10, 10],
    [CE_CX + 3, CE_CZ + 6, 8],
  ];
  for (const [fx, fz, fh] of fissures) {
    const ex = Math.floor(fx / 2) * 2;
    const ez = Math.floor(fz / 2) * 2;
    for (let y = 4; y <= fh; y += 2) {
      stampEvenBlock2(g, ex, y, ez, y < fh - 2 ? CE_EMBER_POD[0] : CE_EMBER_POD[1], 'emissive_rune');
    }
  }

  // 4) Lush charred pumice moss pillows cushioning basalt terrace shoulders
  const mossPads = [
    [CE_CX - 22, 16, CE_CZ + 4, 7.5, 3.0, 6.8, 601],
    [CE_CX + 24, 14, CE_CZ + 8, 7.2, 2.8, 6.4, 619],
    [CE_CX - 4, 21, CE_CZ + 2, 8.0, 3.2, 7.0, 643],
    [CE_CX + 6, 14, CE_CZ + 16, 6.8, 2.6, 6.0, 673],
  ];
  for (const [mx, my, mz, rx, ry, rz, seed] of mossPads) {
    stampFoliageCloud(g, mx, my, mz, rx, ry, rz, CE_PUMICE_MOSS, {
      seed,
      lobes: 4,
      flatBottom: 0.55,
      blockQ: 2,
    });
  }

  // 5) Dramatic fan of serrated crimson-edged obsidian fire-ferns erupting from column crown & terraces
  const topCrownY = findSurfaceY(g, CE_CX + 2, CE_CZ - 16, 56, 40) - 2;
  const upperFerns = [
    [0.05, 38, 21, 9, 8.4],
    [0.95, 35, 19, 8, 7.8],
    [2.15, 36, 20, 8, 8.0],
    [3.05, 34, 18, 9, 7.6],
    [-1.1, 32, 19, 7, 7.2],
    [-2.2, 33, 20, 7, 7.4],
  ];
  for (let i = 0; i < upperFerns.length; i += 1) {
    const [yaw, len, rise, drop, w] = upperFerns[i];
    stampObsidianFireFern(g, CE_CX + 2, topCrownY, CE_CZ - 14, yaw, len, rise, drop, w, 701 + i * 17);
  }

  const sideFerns = [
    [CE_CX - 14, 34, CE_CZ - 11, 2.55, 30, 16, 7, 7.0, 811],
    [CE_CX + 18, 29, CE_CZ - 9, 0.55, 28, 15, 7, 6.8, 829],
    [CE_CX - 22, 19, CE_CZ + 3, 2.25, 24, 12, 6, 6.0, 853],
    [CE_CX + 24, 17, CE_CZ + 7, 0.85, 23, 12, 6, 5.8, 877],
    [CE_CX - 2, 18, CE_CZ + 9, 1.55, 22, 11, 5, 5.6, 893],
  ];
  for (const [fx, fy, fz, yaw, len, rise, drop, w, seed] of sideFerns) {
    const sy = findSurfaceY(g, fx, fz, 52, fy) - 1;
    stampObsidianFireFern(g, fx, sy, fz, yaw, len, rise, drop, w, seed);
  }

  // 6) Glowing ember-bulb seed pods rising on charred stems & nestled at fern bases
  const pods = [
    [CE_CX + 2, CE_CZ - 12, 14, 0, 4, 1.25],
    [CE_CX - 13, CE_CZ - 9, 11, -3, 3, 1.05],
    [CE_CX + 17, CE_CZ - 6, 10, 3, 3, 1.05],
    [CE_CX - 4, CE_CZ + 2, 9, -2, 3, 1.15],
    [CE_CX + 11, CE_CZ + 6, 8, 2, 2, 0.95],
    [CE_CX - 17, CE_CZ + 14, 5, -1, 1, 0.85],
    [CE_CX + 17, CE_CZ + 15, 5, 1, 1, 0.85],
  ];
  for (const [px, pz, stemH, swayX, swayZ, sc] of pods) {
    const sy = findSurfaceY(g, px, pz, 52, 12);
    stampEmberBulbPod(g, px, sy, pz, stemH, swayX, swayZ, sc);
  }

  return finalizeRareBiomeFloraGrid(CINDER_EMBERCAP_ID, g, opts, 'volcanic_ashfall');
}
