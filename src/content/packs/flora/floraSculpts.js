/**
 * @file src/content/packs/flora/floraSculpts.js
 * V2 VoxelCraftKernel organic botanical, fungal, mineral-crystal, woodland-relic,
 * aquatic, pergola, and agricultural micro-voxel sculpt definitions for
 * `pack_c1_flora_instanced_botany` (16 C1 canonical entries + 12 C5 seasonal canopy,
 * exposed-root woodland, waterside, and rural hedgerow expansions).
 *
 * Uses `sculptTaperedSpine`, `sculptLayeredCanopy`, and `sculptThinMembrane` to
 * eliminate solid-cube and lollipop trees, keeping trees in 0.035-0.052m and
 * shrubs/wildflowers/crops/rocks in 0.018-0.035m with LOD0 vertices strictly in 600-4800v.
 */

import {
  FLORA_SHARED_MATERIAL_KEY,
  VoxelCraftGrid,
  polishBotanicalCraftGrid,
} from './voxelFloraMesher.js';

function createFloraGrid(dimX, dimY, dimZ, voxelSizeMeters) {
  return new VoxelCraftGrid(dimX, dimY, dimZ, {
    voxelSizeMeters,
    materialKeys: [FLORA_SHARED_MATERIAL_KEY],
  });
}

function addButtressRoots(grid, cx, cz, reach, liftY, colors, mossColors) {
  const dirs = [
    [-1, 0, 0, 1],
    [1, 0, 0, -1],
    [0, -1, -1, 0],
    [0, 1, 1, 0],
  ];
  for (let i = 0; i < dirs.length; i += 1) {
    const [dx, dz, tx, tz] = dirs[i];
    grid.sculptTaperedSpine(
      [
        { x: cx + dx * reach + tx, y: 0, z: cz + dz * reach + tz, r: 0.75, color: colors[0] },
        { x: cx + dx * (reach * 0.5), y: Math.max(1.5, liftY * 0.4), z: cz + dz * (reach * 0.5), r: 1.1, color: colors[1] },
        { x: cx, y: liftY, z: cz, r: 1.48, color: colors[2] },
      ],
      { stepsPerSeg: 9, matKey: 1 }
    );
  }
  grid.box(cx - 2, 0, cz - 2, cx + 2, 0, cz + 2, mossColors[0], 1);
  grid.set(cx - 3, 0, cz + 2, mossColors[1], 1);
  grid.set(cx + 3, 0, cz - 2, mossColors[1], 1);
}

function makeMacroStampBoxes(bounds, trunkHex, canopyHex, accentHex, count = 24) {
  const boxes = [];
  const w = Math.max(0.4, bounds.max.x - bounds.min.x);
  const h = Math.max(0.4, bounds.max.y - bounds.min.y);
  const d = Math.max(0.4, bounds.max.z - bounds.min.z);
  for (let i = 0; i < count; i += 1) {
    const t = i / count;
    const col = i < 6 ? trunkHex : i % 5 === 0 ? accentHex : canopyHex;
    const bw = +(w * (i < 6 ? 0.22 : 0.42 - t * 0.16)).toFixed(3);
    const bh = +(h / count * 1.15).toFixed(3);
    const bd = +(d * (i < 6 ? 0.22 : 0.42 - t * 0.16)).toFixed(3);
    boxes.push(Object.freeze([
      +(-bw * 0.5).toFixed(3),
      +(t * h * 0.88).toFixed(3),
      +(-bd * 0.5).toFixed(3),
      bw,
      bh,
      bd,
      col,
    ]));
  }
  return Object.freeze(boxes);
}

const _baselineCache = new Map();

export function buildFloraStampBoxes(spec, bounds) {
  return makeMacroStampBoxes(
    bounds,
    spec.palette[1] || 0x4b3324,
    spec.palette[Math.floor(spec.palette.length * 0.6)] || 0x3b8238,
    spec.palette[spec.palette.length - 1] || 0xfacc15,
    spec.declaredPrimitives
  );
}

export function clearFloraBaselineCache() {
  _baselineCache.clear();
}

function finalizeTreeGrid(grid, palette, options = {}) {
  polishBotanicalCraftGrid(grid, palette, {
    ySmoothStart: options.ySmoothStart ?? 5,
    passes: options.passes ?? 2,
    prosperityState: options.prosperityState,
  });
  grid.pruneFloatingVoxels({ policy: 'ground' });
  return grid;
}

/**
 * Stamps a wide greedy-mesh-friendly terraced conifer bough whorl with layered
 * evergreen needle skirt, stepped snow blanket, and optional hanging frost icicles.
 */
function stampSnowConiferTier(grid, cx, yBase, cz, rad, cols, opts = {}) {
  const r = Math.max(3, Math.round(rad));
  const midR = Math.max(2, r - 2);
  const snowR = Math.max(2, r - 1);
  const topR = Math.max(2, Math.round(r * 0.62));

  // 1. Deep shaded needle underside + broad evergreen bough skirt
  grid.box(cx - r, yBase, cz - r, cx + r, yBase + 1, cz + r, cols.needleDark, 1);
  grid.box(cx - r, yBase + 2, cz - r, cx + r, yBase + 4, cz + r, cols.needleMid, 1);
  // Flush bright needle edge accents on sunlit outer rims
  grid.box(cx - r, yBase + 2, cz - midR, cx - r, yBase + 3, cz + midR, cols.needleLight, 1);
  grid.box(cx + r, yBase + 2, cz - midR, cx + r, yBase + 3, cz + midR, cols.needleBright, 1);

  // 2. Stepped frost-rimmed & fresh-white snow blanket resting directly atop the bough whorl
  grid.box(cx - snowR, yBase + 5, cz - snowR, cx + snowR, yBase + 5, cz + snowR, cols.snowRim, 1);
  grid.box(cx - midR, yBase + 6, cz - midR, cx + midR, yBase + 7, cz + midR, cols.snowMid, 1);
  grid.box(cx - topR, yBase + 8, cz - topR, cx + topR, yBase + 8, cz + topR, cols.snowTop, 1);

  // 3. Optional hanging ice-blue rime frost icicles grounded cleanly to bough undersides
  if (opts.icicles && yBase >= 6) {
    const icY = yBase - 2;
    grid.box(cx - r, icY, cz, cx - r, yBase, cz, cols.rimeBright, 1);
    grid.box(cx + r, icY, cz, cx + r, yBase, cz, cols.rimeMid, 1);
    grid.box(cx, icY, cz - r, cx, yBase, cz - r, cols.rimePale, 1);
    grid.box(cx, icY, cz + r, cx, yBase, cz + r, cols.rimeBright, 1);
  }
}

/**
 * Stamps a clean 2-step ascending branch from trunk into a broad golden ginkgo foliage pad.
 */
function stampGinkgoLimbAndCloud(grid, sx, sy, sz, dx, dy, dz, rx, rz, hVox, cols) {
  const tx = sx + dx;
  const ty = sy + dy;
  const tz = sz + dz;
  const mx = Math.round(sx + dx * 0.55);
  const mz = Math.round(sz + dz * 0.55);
  grid.box(Math.min(sx, mx) - 1, sy, Math.min(sz, mz) - 1, Math.max(sx, mx) + 1, sy + 2, Math.max(sz, mz) + 1, cols.barkDark, 1);
  grid.box(Math.min(mx, tx) - 1, sy + 2, Math.min(mz, tz) - 1, Math.max(mx, tx) + 1, ty + 3, Math.max(mz, tz) + 1, cols.barkLight, 1);

  const y0 = ty - 1;
  const hLow = Math.max(3, Math.round(hVox * 0.55));
  const yMid = y0 + hLow;
  const yTop = y0 + hVox - 1;
  const urx = Math.max(3, rx - 2);
  const urz = Math.max(3, rz - 2);
  grid.box(tx - rx, y0, tz - rz, tx + rx, y0 + 1, tz + rz, cols.leafShadow, 1);
  grid.box(tx - rx, y0 + 2, tz - rz, tx + rx, yMid, tz + rz, cols.leafLower, 1);
  grid.box(tx - urx, yMid + 1, tz - urz, tx + urx, yTop, tz + urz, cols.leafUpper, 1);
  grid.box(tx + Math.max(1, urx - 3), yMid + 1, tz + urz, tx + urx - 1, yTop, tz + urz, cols.leafAccent, 1);
}

const RAW_FLORA_SPECS = [
  // =========================================================================
  // 1. C1 Seasonal Trees (4) -> 0.046m - 0.050m
  // =========================================================================
  {
    id: 'c1_flora_spring_blossom_cherry_tree',
    name: '春樱曲枝古乔木',
    nameEn: 'Spring Blossom Curved-Bough Cherry Tree',
    lore: '晨辉王冠领溪谷与古道两侧常见的百年春樱乔木，盘曲露根抓握青苔沃土，黑褐横纹曲干向阳斜展，层叠粉白花冠随春风飘落细碎花瓣。',
    floraGroup: 'seasonal_tree',
    tags: ['flora', 'tree', 'spring', 'cherry_blossom', 'deciduous', 'instanced'],
    voxelSizeMeters: 0.046,
    declaredPrimitives: 32,
    lod1SwitchDistanceM: 36,
    colliderSpec: {
      isTrigger: false,
      layerMask: 1,
      tag: 'flora_solid_trunk',
      bounds: { min: { x: -0.42, y: 0, z: -0.42 }, max: { x: 0.42, y: 2.35, z: 0.42 } },
    },
    biomeProfile: {
      biomeKey: 'morningstar_spring_sakura_vale',
      elevationRange: [2.0, 18.0],
      moistureRange: [0.45, 0.78],
      temperatureRange: [0.42, 0.68],
      topTurfPalette: [0x65a30d, 0x84cc16, 0xf9a8d4],
      subSoilPalette: [0x5c4033, 0x4a3525],
      cliffStrataPalette: [0x78716c, 0x57534e],
      weatherPreference: 'spring_sakura_breeze',
      ambientMood: 'pastoral_bloom',
      companionFloraIds: ['c1_flora_dawn_briar_rose_bush', 'c1_flora_moonlight_orchid_clump'],
    },
    scatter: {
      defaultInstanceCount: 8,
      maxBatchCount: 256,
      colonyRadiusM: 9.5,
      minScale: 0.9,
      maxScale: 1.14,
      windSwayAmplitudeM: 0.06,
      windPhaseSpeed: 1.25,
    },
    palette: [
      0x2e1c15, 0x3b261d, 0x4b3125, 0x5f3f30, 0x3f6212, 0x65a30d,
      0x9d174d, 0xbe185d, 0xdb2777, 0xec4899, 0xf472b6, 0xf9a8d4, 0xfbcfe8, 0xfdf2f8, 0xfef08a,
    ],
    sculpt(ctx) {
      const g = createFloraGrid(54, 76, 54, 0.046);
      const cx = 27, cz = 27;
      addButtressRoots(g, cx, cz, 5, 4, [0x2e1c15, 0x3b261d, 0x4b3125], [0x3f6212, 0x65a30d]);
      g.box(cx - 5, 0, cz + 2, cx - 4, 0, cz + 3, 0xfbcfe8, 1);
      g.box(cx + 3, 0, cz - 4, cx + 4, 0, cz - 3, 0xf9a8d4, 1);
      g.sculptTaperedSpine(
        [
          { x: cx, y: 0, z: cz, r: 1.55 },
          { x: cx - 1, y: 16, z: cz, r: 1.38 },
          { x: cx + 1, y: 33, z: cz - 1, r: 1.25 },
          { x: cx + 1, y: 48, z: cz, r: 1.18 },
        ],
        {
          stepsPerSeg: 20,
          matKey: 1,
          colorFn: (x, y) => (y % 8 === 0 && (x & 1) === 0 ? 0x5f3f30 : y < 14 ? 0x2e1c15 : 0x3b261d),
        }
      );
      const boughs = [
        { from: [cx + 1, 30, cz], to: [cx - 8, 35, cz], r: 3.6, seed: 11 },
        { from: [cx + 1, 34, cz - 1], to: [cx + 10, 39, cz], r: 3.6, seed: 23 },
        { from: [cx + 1, 38, cz], to: [cx + 1, 42, cz + 8], r: 3.3, seed: 37 },
      ];
      for (const b of boughs) {
        g.sculptTaperedSpine(
          [
            { x: b.from[0], y: b.from[1], z: b.from[2], r: 1.22, color: 0x3b261d },
            { x: b.to[0], y: b.to[1], z: b.to[2], r: 1.18, color: 0x4b3125 },
          ],
          { stepsPerSeg: 14, matKey: 1 }
        );
        g.sculptLayeredCanopy(b.to[0], b.to[1] + 2, b.to[2], b.r, b.r * 0.56, b.r, {
          matKey: 1,
          baseColor: 0xec4899,
          highlightColor: 0xfbcfe8,
          shadowColor: 0x9d174d,
          accentColor: 0xfdf2f8,
          clusters: 4,
          seed: b.seed,
        });
      }
      g.sculptLayeredCanopy(cx + 1, 50, cz, 4.3, 2.9, 4.3, {
        matKey: 1,
        baseColor: 0xf472b6,
        highlightColor: 0xfdf2f8,
        shadowColor: 0xbe185d,
        accentColor: 0xfef08a,
        clusters: 5,
        seed: 71,
      });
      return finalizeTreeGrid(g, this.palette, { prosperityState: ctx?.prosperityState });
    },
  },

  {
    id: 'c1_flora_summer_canopy_white_oak',
    name: '盛夏浓荫白橡树',
    nameEn: 'High-Summer Broad-Canopy White Oak',
    lore: '树龄逾两百载的宽冠白橡树，盘结板状露根深扎苔壤，银灰纵裂粗干稳立沃土，浓密翠绿与橄榄金交织的阶梯树冠可为商队遮蔽盛夏烈日。',
    floraGroup: 'seasonal_tree',
    tags: ['flora', 'tree', 'summer', 'white_oak', 'broadleaf', 'instanced'],
    voxelSizeMeters: 0.050,
    declaredPrimitives: 34,
    lod1SwitchDistanceM: 40,
    colliderSpec: {
      isTrigger: false,
      layerMask: 1,
      tag: 'flora_solid_trunk',
      bounds: { min: { x: -0.48, y: 0, z: -0.48 }, max: { x: 0.48, y: 2.6, z: 0.48 } },
    },
    biomeProfile: {
      biomeKey: 'highland_summer_oak_meadow',
      elevationRange: [3.0, 22.0],
      moistureRange: [0.4, 0.75],
      temperatureRange: [0.55, 0.85],
      topTurfPalette: [0x3f7d20, 0x4d7c0f, 0x65a30d],
      subSoilPalette: [0x5c4033, 0x432e21],
      cliffStrataPalette: [0x78716c, 0x57534e],
      weatherPreference: 'clear_summer_breeze',
      ambientMood: 'sunlit_woodland',
      companionFloraIds: ['c1_flora_dawn_briar_rose_bush', 'c1_flora_amber_chanterelle_cluster'],
    },
    scatter: {
      defaultInstanceCount: 6,
      maxBatchCount: 192,
      colonyRadiusM: 11.0,
      minScale: 0.92,
      maxScale: 1.15,
      windSwayAmplitudeM: 0.05,
      windPhaseSpeed: 1.1,
    },
    palette: [
      0x473b31, 0x54463b, 0x6b5b4d, 0x7c6a5a, 0x948270, 0x3f6212,
      0x183d1b, 0x1e4d22, 0x275e2b, 0x2f6f31, 0x3b8238, 0x4d9a3f, 0x65b741, 0x84cc16, 0xa16207,
    ],
    sculpt(ctx) {
      const g = createFloraGrid(58, 80, 58, 0.050);
      const cx = 29, cz = 29;
      addButtressRoots(g, cx, cz, 6, 5, [0x473b31, 0x54463b, 0x6b5b4d], [0x3f6212, 0x4d9a3f]);
      g.sculptTaperedSpine(
        [
          { x: cx, y: 0, z: cz, r: 1.72 },
          { x: cx + 1, y: 18, z: cz, r: 1.48 },
          { x: cx, y: 35, z: cz, r: 1.3 },
          { x: cx, y: 49, z: cz, r: 1.2 },
        ],
        {
          stepsPerSeg: 20,
          matKey: 1,
          colorFn: (x, y) => (x % 3 === 0 ? 0x948270 : y < 12 ? 0x54463b : 0x7c6a5a),
        }
      );
      const boughs = [
        { from: [cx, 31, cz], to: [cx - 10, 35, cz], r: 3.6, seed: 13 },
        { from: [cx, 33, cz], to: [cx + 10, 37, cz], r: 3.6, seed: 29 },
        { from: [cx, 36, cz], to: [cx, 40, cz - 9], r: 3.3, seed: 41 },
        { from: [cx, 37, cz], to: [cx, 41, cz + 9], r: 3.3, seed: 53 },
      ];
      for (const b of boughs) {
        g.sculptTaperedSpine(
          [
            { x: b.from[0], y: b.from[1], z: b.from[2], r: 1.24, color: 0x6b5b4d },
            { x: b.to[0], y: b.to[1], z: b.to[2], r: 1.18, color: 0x54463b },
          ],
          { stepsPerSeg: 14, matKey: 1 }
        );
        g.sculptLayeredCanopy(b.to[0], b.to[1] + 2, b.to[2], b.r, b.r * 0.54, b.r, {
          matKey: 1,
          baseColor: 0x2f6f31,
          highlightColor: 0x65b741,
          shadowColor: 0x183d1b,
          accentColor: 0xa16207,
          clusters: 4,
          seed: b.seed,
        });
      }
      g.sculptLayeredCanopy(cx, 52, cz, 4.4, 2.9, 4.4, {
        matKey: 1,
        baseColor: 0x3b8238,
        highlightColor: 0x84cc16,
        shadowColor: 0x1e4d22,
        accentColor: 0xa16207,
        clusters: 5,
        seed: 79,
      });
      return finalizeTreeGrid(g, this.palette, { prosperityState: ctx?.prosperityState });
    },
  },

  {
    id: 'c1_flora_autumn_crimson_maple_tree',
    name: '深秋丹枫层冠树',
    nameEn: 'Deep-Autumn Layered Crimson Maple',
    lore: '霜降时节染遍山谷的层冠丹枫，外露虬根半覆青苔与落叶，双叉纵纹褐干托起五重错落有致的深红、朱红、赤橙与琥珀金水平叶层。',
    floraGroup: 'seasonal_tree',
    tags: ['flora', 'tree', 'autumn', 'crimson_maple', 'deciduous', 'instanced'],
    voxelSizeMeters: 0.046,
    declaredPrimitives: 30,
    lod1SwitchDistanceM: 36,
    colliderSpec: {
      isTrigger: false,
      layerMask: 1,
      tag: 'flora_solid_trunk',
      bounds: { min: { x: -0.4, y: 0, z: -0.4 }, max: { x: 0.4, y: 2.45, z: 0.4 } },
    },
    biomeProfile: {
      biomeKey: 'anchor_mill_autumn_maple_gorge',
      elevationRange: [2.5, 20.0],
      moistureRange: [0.35, 0.7],
      temperatureRange: [0.28, 0.55],
      topTurfPalette: [0x854d0e, 0xb45309, 0x991b1b],
      subSoilPalette: [0x5c4033, 0x452c1e],
      cliffStrataPalette: [0x6e6a63, 0x57534e],
      weatherPreference: 'clear_autumn',
      ambientMood: 'explore',
      companionFloraIds: ['c1_flora_amber_chanterelle_cluster', 'c1_flora_highland_barley_sheaf_patch'],
    },
    scatter: {
      defaultInstanceCount: 8,
      maxBatchCount: 256,
      colonyRadiusM: 9.0,
      minScale: 0.88,
      maxScale: 1.12,
      windSwayAmplitudeM: 0.06,
      windPhaseSpeed: 1.35,
    },
    palette: [
      0x332016, 0x4a3123, 0x634432, 0x3f6212,
      0x5c1414, 0x7f1d1d, 0x991b1b, 0xb91c1c, 0xdc2626, 0xea580c, 0xf97316, 0xf59e0b, 0xfbbf24,
    ],
    sculpt(ctx) {
      const g = createFloraGrid(56, 80, 56, 0.046);
      const cx = 28, cz = 28;
      addButtressRoots(g, cx, cz, 6, 5, [0x332016, 0x4a3123, 0x634432], [0x3f6212, 0xb91c1c]);
      g.box(cx - 5, 0, cz - 3, cx - 4, 0, cz - 2, 0xdc2626, 1);
      g.box(cx + 3, 0, cz + 3, cx + 4, 0, cz + 4, 0xf59e0b, 1);
      g.sculptTaperedSpine(
        [
          { x: cx, y: 0, z: cz, r: 1.55, color: 0x332016 },
          { x: cx, y: 20, z: cz, r: 1.35, color: 0x4a3123 },
          { x: cx - 2, y: 38, z: cz, r: 1.22, color: 0x634432 },
          { x: cx - 1, y: 52, z: cz, r: 1.18, color: 0x4a3123 },
        ],
        { stepsPerSeg: 20, matKey: 1 }
      );
      const boughs = [
        { from: [cx, 24, cz], to: [cx + 9, 31, cz], r: 3.9, base: 0x991b1b, hi: 0xea580c, sh: 0x5c1414, seed: 15 },
        { from: [cx - 1, 32, cz], to: [cx - 10, 38, cz], r: 4.0, base: 0xb91c1c, hi: 0xf97316, sh: 0x7f1d1d, seed: 27 },
        { from: [cx - 2, 38, cz], to: [cx - 1, 43, cz - 9], r: 3.6, base: 0xdc2626, hi: 0xf59e0b, sh: 0x7f1d1d, seed: 39 },
      ];
      for (const b of boughs) {
        g.sculptTaperedSpine(
          [
            { x: b.from[0], y: b.from[1], z: b.from[2], r: 1.24, color: 0x4a3123 },
            { x: b.to[0], y: b.to[1], z: b.to[2], r: 1.18, color: 0x634432 },
          ],
          { stepsPerSeg: 14, matKey: 1 }
        );
        g.sculptLayeredCanopy(b.to[0], b.to[1] + 2, b.to[2], b.r, b.r * 0.48, b.r, {
          matKey: 1,
          baseColor: b.base,
          highlightColor: b.hi,
          shadowColor: b.sh,
          accentColor: 0xfbbf24,
          clusters: 4,
          seed: b.seed,
        });
      }
      g.sculptLayeredCanopy(cx - 1, 55, cz, 4.6, 2.7, 4.6, {
        matKey: 1,
        baseColor: 0xea580c,
        highlightColor: 0xfbbf24,
        shadowColor: 0x991b1b,
        accentColor: 0xf59e0b,
        clusters: 5,
        seed: 61,
      });
      return finalizeTreeGrid(g, this.palette, { prosperityState: ctx?.prosperityState });
    },
  },

  {
    id: 'c1_flora_winter_snowladen_larch',
    name: '覆雪霜脊落叶松',
    nameEn: 'Snow-Laden Frostspine Larch',
    lore: '铁荆北境与高寒山口挺立的耐寒针叶松，粗壮露根破雪抓岩，笔直鳞皮主干挂满五层下垂墨绿松枝，每层枝顶皆覆着厚实皑皑积雪。',
    floraGroup: 'seasonal_tree',
    tags: ['flora', 'tree', 'winter', 'snowladen_larch', 'evergreen_needle', 'instanced'],
    voxelSizeMeters: 0.048,
    declaredPrimitives: 28,
    lod1SwitchDistanceM: 38,
    colliderSpec: {
      isTrigger: false,
      layerMask: 1,
      tag: 'flora_solid_trunk',
      bounds: { min: { x: -0.4, y: 0, z: -0.4 }, max: { x: 0.4, y: 3.1, z: 0.4 } },
    },
    biomeProfile: {
      biomeKey: 'frostspine_winter_taiga_ridge',
      elevationRange: [10.0, 42.0],
      moistureRange: [0.3, 0.68],
      temperatureRange: [0.02, 0.25],
      topTurfPalette: [0xe2e8f0, 0xf8fafc, 0x334155],
      subSoilPalette: [0x475569, 0x334155],
      cliffStrataPalette: [0x64748b, 0x475569, 0x94a3b8],
      weatherPreference: 'winter_heavy_snowfall',
      ambientMood: 'alpine_solitude',
      companionFloraIds: ['c1_flora_frostspine_edelweiss_tuft', 'c1_flora_mithril_quartz_crystal_spire'],
    },
    scatter: {
      defaultInstanceCount: 10,
      maxBatchCount: 256,
      colonyRadiusM: 10.0,
      minScale: 0.88,
      maxScale: 1.16,
      windSwayAmplitudeM: 0.04,
      windPhaseSpeed: 0.95,
    },
    palette: [
      0x2c1d15, 0x3b281e, 0x4a3326, 0x5c3f2e, 0x475569,
      0x143628, 0x1b4332, 0x1f4e3b, 0x2b674f, 0x3f8266,
      0x94a3b8, 0xcbd5e1, 0xe2e8f0, 0xf1f5f9, 0xf8fafc,
    ],
    sculpt(ctx) {
      const g = createFloraGrid(64, 86, 64, 0.048);
      const cx = 32;
      const cz = 32;
      // Flared snow-dusted buttress root pad anchored solidly to y = 0
      g.box(cx - 5, 0, cz - 5, cx + 5, 1, cz + 5, 0xcbd5e1, 1);
      g.box(cx - 8, 0, cz - 2, cx + 8, 2, cz + 2, 0x3b281e, 1);
      g.box(cx - 2, 0, cz - 8, cx + 2, 2, cz + 8, 0x2c1d15, 1);
      g.box(cx - 6, 0, cz + 3, cx - 3, 1, cz + 6, 0x475569, 1);
      g.box(cx + 3, 0, cz - 6, cx + 6, 1, cz - 3, 0xf1f5f9, 1);
      // Tapered upright larch trunk with scaly bark bands
      g.box(cx - 2, 0, cz - 2, cx + 2, 26, cz + 2, 0x3b281e, 1);
      g.box(cx - 2, 27, cz - 2, cx + 2, 50, cz + 2, 0x4a3326, 1);
      g.box(cx - 1, 51, cz - 1, cx + 1, 70, cz + 1, 0x5c3f2e, 1);
      g.box(cx - 2, 8, cz + 2, cx, 11, cz + 2, 0x2c1d15, 1);
      g.box(cx + 2, 18, cz - 1, cx + 2, 22, cz + 1, 0x5c3f2e, 1);
      // 5 wide sweeping snow-laden larch bough tiers (base diameter 33 vox = 1.58m, ratio ~ 0.44)
      const cols = {
        needleDark: 0x143628,
        needleMid: 0x1f4e3b,
        needleLight: 0x2b674f,
        needleBright: 0x3f8266,
        snowRim: 0x94a3b8,
        snowMid: 0xe2e8f0,
        snowTop: 0xf8fafc,
      };
      const tiers = [
        [14, 16, 0x1b4332],
        [25, 13, 0x1f4e3b],
        [36, 10, 0x1f4e3b],
        [47, 8, 0x2b674f],
        [58, 5, 0x2b674f],
      ];
      for (const [ty, rad, midCol] of tiers) {
        stampSnowConiferTier(g, cx, ty, cz, rad, { ...cols, needleMid: midCol });
      }
      // Crisp snow-hooded larch spire crest (height = 75 * 0.048 = 3.60m)
      g.box(cx - 2, 67, cz - 2, cx + 2, 70, cz + 2, 0xf1f5f9, 1);
      g.box(cx - 1, 71, cz - 1, cx + 1, 74, cz + 1, 0xf8fafc, 1);
      return finalizeTreeGrid(g, this.palette, { ySmoothStart: 80, passes: 0, prosperityState: ctx?.prosperityState });
    },
  },

  // =========================================================================
  // 2. C1 Shrubs & Wildflowers (4) -> 0.020m - 0.028m
  // =========================================================================
  {
    id: 'c1_flora_moonlight_orchid_clump',
    name: '翠环月光幽兰丛',
    nameEn: 'Emerald-Bough Moonlight Orchid Clump',
    lore: '生于翠环古林苔石阴翳处的野生月光幽兰，修长剑叶拱卫三支纤细花葶，入夜后垂落的青白花瓣泛起幽静微芒。',
    floraGroup: 'shrub_wildflower',
    tags: ['flora', 'wildflower', 'orchid', 'bioluminescent', 'emerald_bough', 'instanced'],
    voxelSizeMeters: 0.022,
    declaredPrimitives: 22,
    lod1SwitchDistanceM: 20,
    emissiveIntensity: 0.28,
    colliderSpec: {
      isTrigger: true,
      layerMask: 2,
      tag: 'flora_foliage_sway_sensor',
      bounds: { min: { x: -0.32, y: 0, z: -0.32 }, max: { x: 0.32, y: 0.78, z: 0.32 } },
    },
    biomeProfile: {
      biomeKey: 'emerald_bough_moonlit_glen',
      elevationRange: [3.0, 16.0],
      moistureRange: [0.55, 0.88],
      temperatureRange: [0.38, 0.68],
      topTurfPalette: [0x1e5631, 0x2d6a4f, 0x40916c],
      subSoilPalette: [0x3b2f2f, 0x2b211e],
      cliffStrataPalette: [0x52606d, 0x3e4c59],
      weatherPreference: 'misty_starlight',
      ambientMood: 'mystic_grove',
      companionFloraIds: ['c1_flora_azure_spore_parasol_fungus'],
    },
    scatter: {
      defaultInstanceCount: 14,
      maxBatchCount: 384,
      colonyRadiusM: 3.8,
      minScale: 0.85,
      maxScale: 1.15,
      windSwayAmplitudeM: 0.035,
      windPhaseSpeed: 1.65,
    },
    palette: [
      0x2b211e, 0x1e5631, 0x264e36, 0x2e7d47, 0x3a8f5b, 0x4ea86e,
      0x67e8f9, 0xa5f3fc, 0xbae6fd, 0xe0f2fe, 0xf0f9ff, 0xfef08a,
    ],
    sculpt(ctx) {
      const g = createFloraGrid(32, 36, 32, 0.022);
      const cx = 16, cz = 16;
      g.ellipsoid(cx, 1, cz, 4.8, 1.5, 4.8, (_x, y) => (y === 0 ? 0x2b211e : 0x264e36), 1);
      // 4 cardinal arching 1-voxel-thin sword leaves via sculptThinMembrane
      const leaves = [
        [cx - 2, cz, cx - 8, 9, cz, cx - 10, 5, cz + 1],
        [cx + 2, cz, cx + 8, 9, cz, cx + 10, 5, cz - 1],
        [cx, cz - 2, cx, 8, cz - 8, cx + 1, 4, cz - 10],
        [cx, cz + 2, cx, 8, cz + 8, cx - 1, 4, cz + 10],
      ];
      for (const [x0, z0, xm, ym, zm, x1, y1, z1] of leaves) {
        g.sculptThinMembrane(
          { x: x0, y: 1, z: z0 },
          { x: xm, y: ym, z: zm },
          { x: x1, y: y1, z: z1 },
          { color: 0x1e5631, edgeColor: 0x3a8f5b, thickness: 1, steps: 14, matKey: 1 }
        );
      }
      // 3 graceful orchid scapes + drooping cyan-pearl petals & golden hearts
      const scapes = [
        { tx: cx + 3, ty: 26, tz: cz, pCol: 0xa5f3fc },
        { tx: cx - 3, ty: 21, tz: cz + 1, pCol: 0xbae6fd },
        { tx: cx, ty: 18, tz: cz - 3, pCol: 0xe0f2fe },
      ];
      for (const s of scapes) {
        g.sculptTaperedSpine(
          [
            { x: cx, y: 1, z: cz, r: 0.9, color: 0x2e7d47 },
            { x: s.tx, y: s.ty, z: s.tz, r: 0.8, color: 0x4ea86e },
          ],
          { stepsPerSeg: 18, matKey: 1 }
        );
        g.ellipsoid(s.tx, s.ty - 1, s.tz, 2.1, 1.8, 2.1, s.pCol, 1);
        g.set(s.tx, s.ty + 1, s.tz, 0xf0f9ff, 1);
        g.set(s.tx, s.ty - 2, s.tz, 0xfef08a, 1);
      }
      return finalizeTreeGrid(g, this.palette, { ySmoothStart: 32, passes: 0, prosperityState: ctx?.prosperityState });
    },
  },

  {
    id: 'c1_flora_dawn_briar_rose_bush',
    name: '晨曦金边野蔷薇灌木',
    nameEn: 'Dawn-Gilt Briar Rose Shrub',
    lore: '乡间石墙与庄园篱笆旁丛生的多刺野蔷薇灌木，深绿锯齿叶丛间缀满绯红与金边交映的饱满花苞。',
    floraGroup: 'shrub_wildflower',
    tags: ['flora', 'shrub', 'briar_rose', 'flowering_bush', 'hedgerow', 'instanced'],
    voxelSizeMeters: 0.028,
    declaredPrimitives: 24,
    lod1SwitchDistanceM: 24,
    colliderSpec: {
      isTrigger: true,
      layerMask: 2,
      tag: 'flora_foliage_sway_sensor',
      bounds: { min: { x: -0.52, y: 0, z: -0.46 }, max: { x: 0.52, y: 1.05, z: 0.46 } },
    },
    biomeProfile: {
      biomeKey: 'morningstar_hedgerow_pasture',
      elevationRange: [1.5, 16.0],
      moistureRange: [0.35, 0.72],
      temperatureRange: [0.4, 0.78],
      topTurfPalette: [0x4d7c0f, 0x65a30d, 0x3f6212],
      subSoilPalette: [0x5c4033, 0x473125],
      cliffStrataPalette: [0x78716c, 0x57534e],
      weatherPreference: 'clear_morning_dew',
      ambientMood: 'pastoral_bloom',
      companionFloraIds: ['c1_flora_spring_blossom_cherry_tree', 'c1_flora_golden_wheat_ridge_row'],
    },
    scatter: {
      defaultInstanceCount: 12,
      maxBatchCount: 320,
      colonyRadiusM: 5.2,
      minScale: 0.88,
      maxScale: 1.14,
      windSwayAmplitudeM: 0.03,
      windPhaseSpeed: 1.4,
    },
    palette: [
      0x3d2b1e, 0x4a3525, 0x1b421d, 0x265828, 0x2f6b31, 0x387d3a, 0x459346,
      0xbe123c, 0xe11d48, 0xf43f5e, 0xfb7185, 0xfbbf24, 0xfde047,
    ],
    sculpt(ctx) {
      const g = createFloraGrid(36, 36, 34, 0.028);
      const cx = 18, cz = 17;
      g.ellipsoid(cx, 1, cz, 5.5, 1.5, 5.0, 0x3d2b1e, 1);
      for (const [dx, dz] of [[-5, -1], [5, 1], [0, 4], [-1, -4]]) {
        g.sculptTaperedSpine(
          [
            { x: cx, y: 0, z: cz, r: 1.3, color: 0x3d2b1e },
            { x: cx + dx, y: 11, z: cz + dz, r: 1.15, color: 0x4a3525 },
          ],
          { stepsPerSeg: 12, matKey: 1 }
        );
      }
      g.sculptLayeredCanopy(cx - 4, 12, cz, 5.6, 4.8, 5.2, {
        matKey: 1, baseColor: 0x2f6b31, highlightColor: 0x459346, shadowColor: 0x1b421d, accentColor: 0xe11d48, clusters: 5, seed: 19,
      });
      g.sculptLayeredCanopy(cx + 4, 13, cz, 5.4, 4.8, 5.0, {
        matKey: 1, baseColor: 0x387d3a, highlightColor: 0x459346, shadowColor: 0x265828, accentColor: 0xf43f5e, clusters: 5, seed: 31,
      });
      const blooms = [
        [cx - 6, 15, cz + 3, 0xe11d48],
        [cx + 6, 16, cz + 2, 0xf43f5e],
        [cx - 2, 18, cz - 3, 0xfb7185],
        [cx + 2, 19, cz + 1, 0xe11d48],
        [cx, 14, cz + 5, 0xf43f5e],
      ];
      for (const [bx, by, bz, bc] of blooms) {
        g.box(bx - 1, by - 1, bz - 1, bx + 1, by, bz + 1, bc, 1);
        g.set(bx, by + 1, bz, 0xfde047, 1);
      }
      return finalizeTreeGrid(g, this.palette, { ySmoothStart: 3, prosperityState: ctx?.prosperityState });
    },
  },

  {
    id: 'c1_flora_frostspine_edelweiss_tuft',
    name: '霜岭耐寒雪绒花簇',
    nameEn: 'Frostspine Alpine Edelweiss Tuft',
    lore: '扎根于霜脊高山砾石缝隙的绒毛草本花簇，银灰绿莲座叶丛托起星芒状厚实白绒苞片与金黄花蕊。',
    floraGroup: 'shrub_wildflower',
    tags: ['flora', 'wildflower', 'edelweiss', 'alpine', 'frost_hardy', 'instanced'],
    voxelSizeMeters: 0.020,
    declaredPrimitives: 18,
    lod1SwitchDistanceM: 18,
    colliderSpec: {
      isTrigger: true,
      layerMask: 2,
      tag: 'flora_foliage_sway_sensor',
      bounds: { min: { x: -0.28, y: 0, z: -0.28 }, max: { x: 0.28, y: 0.52, z: 0.28 } },
    },
    biomeProfile: {
      biomeKey: 'frostspine_alpine_scree_slope',
      elevationRange: [14.0, 48.0],
      moistureRange: [0.22, 0.55],
      temperatureRange: [0.05, 0.32],
      topTurfPalette: [0x64748b, 0x94a3b8, 0x748b70],
      subSoilPalette: [0x475569, 0x334155],
      cliffStrataPalette: [0x64748b, 0x94a3b8],
      weatherPreference: 'crisp_mountain_gale',
      ambientMood: 'alpine_solitude',
      companionFloraIds: ['c1_flora_winter_snowladen_larch', 'c1_flora_mithril_quartz_crystal_spire'],
    },
    scatter: {
      defaultInstanceCount: 16,
      maxBatchCount: 384,
      colonyRadiusM: 3.5,
      minScale: 0.86,
      maxScale: 1.16,
      windSwayAmplitudeM: 0.025,
      windPhaseSpeed: 1.8,
    },
    palette: [
      0x475569, 0x64748b, 0x5c6f5a, 0x6f856d, 0x7b9278, 0x8da38a,
      0xcbd5e1, 0xe2e8f0, 0xf1f5f9, 0xf8fafc, 0xeab308, 0xfacc15,
    ],
    sculpt(ctx) {
      const g = createFloraGrid(32, 30, 32, 0.020);
      const cx = 16, cz = 16;
      g.ellipsoid(cx, 1, cz, 6.5, 1.8, 6.5, (_x, y) => (y === 0 ? 0x475569 : 0x5c6f5a), 1);
      for (let i = 0; i < 6; i += 1) {
        const a = (i / 6) * Math.PI * 2 + 0.2;
        g.sculptThinMembrane(
          { x: cx, y: 1, z: cz },
          { x: cx + Math.cos(a) * 8, y: 3, z: cz + Math.sin(a) * 8 },
          { x: cx + Math.cos(a + 0.45) * 6, y: 2, z: cz + Math.sin(a + 0.45) * 6 },
          { color: 0x6f856d, edgeColor: 0x8da38a, thickness: 1, steps: 14, matKey: 1 }
        );
      }
      const heads = [
        [cx, 21, cz, 4],
        [cx - 5, 16, cz + 3, 3],
        [cx + 5, 17, cz - 3, 3],
      ];
      for (const [hx, hy, hz, br] of heads) {
        g.sculptTaperedSpine(
          [
            { x: cx + Math.sign(hx - cx) * 2, y: 1, z: cz + Math.sign(hz - cz) * 2, r: 1.1, color: 0x7b9278 },
            { x: hx, y: hy, z: hz, r: 0.9, color: 0x8da38a },
          ],
          { stepsPerSeg: 16, matKey: 1 }
        );
        g.box(hx - br, hy, hz - 1, hx + br, hy, hz + 1, 0xf1f5f9, 1);
        g.box(hx - 1, hy, hz - br, hx + 1, hy, hz + br, 0xf8fafc, 1);
        g.box(hx - 2, hy, hz - 2, hx + 2, hy, hz + 2, 0xe2e8f0, 1);
        g.box(hx - 1, hy + 1, hz - 1, hx + 1, hy + 1, hz + 1, 0xfacc15, 1);
        g.set(hx, hy + 2, hz, 0xeab308, 1);
      }
      return finalizeTreeGrid(g, this.palette, { ySmoothStart: 28, passes: 0, prosperityState: ctx?.prosperityState });
    },
  },

  {
    id: 'c1_flora_mistfen_glow_cattail_reed',
    name: '雾沼微光香蒲芦苇丛',
    nameEn: 'Mistfen Bioluminescent Cattail Reed Clump',
    lore: '迷雾草泽浅滩成片摇曳的高秆香蒲与芦苇，绒褐棒状蒲槌顶端凝结着草泽药巫采撷入药的青绿微光露珠。',
    floraGroup: 'shrub_wildflower',
    tags: ['flora', 'reed', 'cattail', 'wetland', 'mistfen', 'bioluminescent', 'instanced'],
    voxelSizeMeters: 0.028,
    declaredPrimitives: 20,
    lod1SwitchDistanceM: 26,
    emissiveIntensity: 0.24,
    colliderSpec: {
      isTrigger: true,
      layerMask: 2,
      tag: 'flora_foliage_sway_sensor',
      bounds: { min: { x: -0.4, y: 0, z: -0.4 }, max: { x: 0.4, y: 1.45, z: 0.4 } },
    },
    biomeProfile: {
      biomeKey: 'mistfen_reed_marshland',
      elevationRange: [0.0, 6.5],
      moistureRange: [0.75, 1.0],
      temperatureRange: [0.42, 0.76],
      topTurfPalette: [0x365314, 0x3f6212, 0x115e59],
      subSoilPalette: [0x292524, 0x1c1917],
      cliffStrataPalette: [0x44403c, 0x57534e],
      weatherPreference: 'fen_morning_fog',
      ambientMood: 'wetland_whispers',
      companionFloraIds: ['c1_flora_apothecary_sage_herb_bed', 'c1_flora_azure_spore_parasol_fungus'],
    },
    scatter: {
      defaultInstanceCount: 16,
      maxBatchCount: 384,
      colonyRadiusM: 5.5,
      minScale: 0.88,
      maxScale: 1.18,
      windSwayAmplitudeM: 0.07,
      windPhaseSpeed: 1.55,
    },
    palette: [
      0x292524, 0x3f3728, 0x2d4a2b, 0x365c28, 0x4b7738, 0x558240,
      0x5c2b0e, 0x6b3410, 0x7c3d12, 0x2dd4bf, 0x5eead4, 0x99f6e4,
    ],
    sculpt(ctx) {
      const g = createFloraGrid(30, 50, 30, 0.028);
      const cx = 15, cz = 15;
      g.ellipsoid(cx, 1, cz, 6.5, 2.0, 6.5, (_x, y) => (y === 0 ? 0x3f3728 : 0x2d4a2b), 1);
      const stalks = [
        [cx - 1, cz - 1, 44],
        [cx + 3, cz + 2, 38],
        [cx - 4, cz + 3, 34],
        [cx + 3, cz - 4, 31],
      ];
      for (const [sx, sz, sh] of stalks) {
        g.box(sx, 1, sz, sx, sh - 8, sz, 0x4b7738, 1);
        g.box(sx - 1, sh - 8, sz - 1, sx + 1, sh - 2, sz + 1, 0x6b3410, 1);
        g.box(sx, sh - 2, sz, sx, sh, sz, 0x5eead4, 1);
        g.set(sx, sh + 1, sz, 0x99f6e4, 1);
      }
      const blades = [
        [cx - 2, cz, cx - 8, 22, cz - 1],
        [cx + 2, cz, cx + 8, 24, cz + 1],
        [cx, cz - 2, cx + 1, 20, cz - 8],
        [cx, cz + 2, cx - 1, 23, cz + 8],
      ];
      for (const [x0, z0, x1, y1, z1] of blades) {
        g.sculptThinMembrane(
          { x: x0, y: 1, z: z0 },
          { x: (x0 + x1) * 0.5, y: Math.floor(y1 * 0.7), z: (z0 + z1) * 0.5 },
          { x: x1, y: y1, z: z1 },
          { color: 0x365c28, edgeColor: 0x558240, thickness: 1, steps: 20, matKey: 1 }
        );
      }
      return finalizeTreeGrid(g, this.palette, { ySmoothStart: 48, passes: 0, prosperityState: ctx?.prosperityState });
    },
  },

  // =========================================================================
  // 3. C1 Fungi & Mineral Crystal Clusters (4) -> 0.020m - 0.030m
  // =========================================================================
  {
    id: 'c1_flora_amber_chanterelle_cluster',
    name: '林间琥珀鸡油菌簇',
    nameEn: 'Woodland Amber Chanterelle Cluster',
    lore: '白橡与丹枫腐殖落叶层下簇生的金黄鸡油菌，喇叭状外翻阶梯菌盖连着纵棱菌褶，散发淡淡杏果清香，是冒险者炖汤的上乘鲜材。',
    floraGroup: 'fungus_cluster',
    tags: ['flora', 'fungus', 'chanterelle', 'culinary_forage', 'forest_floor', 'instanced'],
    voxelSizeMeters: 0.020,
    declaredPrimitives: 18,
    lod1SwitchDistanceM: 18,
    colliderSpec: {
      isTrigger: true,
      layerMask: 2,
      tag: 'flora_foliage_sway_sensor',
      bounds: { min: { x: -0.28, y: 0, z: -0.28 }, max: { x: 0.28, y: 0.48, z: 0.28 } },
    },
    biomeProfile: {
      biomeKey: 'humus_oak_mushroom_understory',
      elevationRange: [2.0, 22.0],
      moistureRange: [0.5, 0.86],
      temperatureRange: [0.35, 0.7],
      topTurfPalette: [0x4a3525, 0x3f6212, 0xd97706],
      subSoilPalette: [0x3b281e, 0x291c14],
      cliffStrataPalette: [0x57534e, 0x44403c],
      weatherPreference: 'after_autumn_rain',
      ambientMood: 'sunlit_woodland',
      companionFloraIds: ['c1_flora_summer_canopy_white_oak', 'c1_flora_autumn_crimson_maple_tree'],
    },
    scatter: {
      defaultInstanceCount: 14,
      maxBatchCount: 384,
      colonyRadiusM: 3.2,
      minScale: 0.85,
      maxScale: 1.18,
      windSwayAmplitudeM: 0.012,
      windPhaseSpeed: 1.0,
    },
    palette: [
      0x291c14, 0x3b2d1f, 0x365314, 0x4d7c0f,
      0x92400e, 0xb45309, 0xd97706, 0xf59e0b, 0xfbbf24, 0xfcd34d, 0xfef3c7,
    ],
    sculpt(ctx) {
      const g = createFloraGrid(28, 24, 28, 0.020);
      const cx = 14, cz = 14;
      g.ellipsoid(cx, 1, cz, 5.8, 1.4, 5.8, (_x, y, z) => ((z & 1) === 0 && y > 0 ? 0x365314 : 0x3b2d1f), 1);
      const caps = [
        { x: cx - 1, z: cz - 1, h: 17, r: 4.1 },
        { x: cx + 3, z: cz + 3, h: 12, r: 3.0 },
        { x: cx - 4, z: cz + 3, h: 10, r: 2.6 },
        { x: cx + 3, z: cz - 4, h: 8, r: 2.2 },
      ];
      for (const c of caps) {
        g.sculptTaperedSpine(
          [
            { x: c.x, y: 1, z: c.z, r: 1.15, color: 0xfef3c7 },
            { x: c.x, y: Math.floor(c.h * 0.55), z: c.z, r: 1.4, color: 0xd97706 },
            { x: c.x, y: c.h, z: c.z, r: c.r, color: 0xfbbf24 },
          ],
          { stepsPerSeg: 14, matKey: 1 }
        );
        g.ellipsoid(c.x, c.h + 1, c.z, Math.max(1.0, c.r * 0.52), 1.1, Math.max(1.0, c.r * 0.52), 0xb45309, 1);
        g.clearBox(Math.round(c.x), c.h + 1, Math.round(c.z), Math.round(c.x), c.h + 2, Math.round(c.z));
      }
      return finalizeTreeGrid(g, this.palette, { ySmoothStart: 4, passes: 1, prosperityState: ctx?.prosperityState });
    },
  },

  {
    id: 'c1_flora_azure_spore_parasol_fungus',
    name: '幽蓝荧光伞菌群',
    nameEn: 'Subterranean Azure Spore Parasol Fungus',
    lore: '暗河溶洞与蕈人孢林湿岩上群生的三阶荧光伞菌，修长菌柄佩有淡青菌环，伞盖下的亮蓝菌褶持续散落柔和冷光孢子。',
    floraGroup: 'fungus_cluster',
    tags: ['flora', 'fungus', 'bioluminescent', 'azure_spore', 'subterranean', 'instanced'],
    voxelSizeMeters: 0.024,
    declaredPrimitives: 18,
    lod1SwitchDistanceM: 24,
    emissiveIntensity: 0.55,
    colliderSpec: {
      isTrigger: true,
      layerMask: 2,
      tag: 'flora_foliage_sway_sensor',
      bounds: { min: { x: -0.36, y: 0, z: -0.36 }, max: { x: 0.36, y: 0.88, z: 0.36 } },
    },
    biomeProfile: {
      biomeKey: 'karst_river_glowspore_terrace',
      elevationRange: [-48.0, 8.0],
      moistureRange: [0.68, 0.98],
      temperatureRange: [0.25, 0.52],
      topTurfPalette: [0x1e293b, 0x0f766e, 0x0284c7],
      subSoilPalette: [0x0f172a, 0x1e293b],
      cliffStrataPalette: [0x334155, 0x1e293b],
      weatherPreference: 'cave_spore_drift',
      ambientMood: 'subterranean_glow',
      companionFloraIds: ['c1_flora_mithril_quartz_crystal_spire', 'c1_flora_moonlight_orchid_clump'],
    },
    scatter: {
      defaultInstanceCount: 12,
      maxBatchCount: 320,
      colonyRadiusM: 4.4,
      minScale: 0.85,
      maxScale: 1.2,
      windSwayAmplitudeM: 0.02,
      windPhaseSpeed: 1.15,
    },
    palette: [
      0x0f172a, 0x1e293b, 0x164e63, 0x1e40af, 0x1d4ed8, 0x2563eb,
      0x0284c7, 0x0ea5e9, 0x38bdf8, 0x22d3ee, 0x67e8f9, 0xa5f3fc,
    ],
    sculpt(ctx) {
      const g = createFloraGrid(28, 36, 28, 0.024);
      const cx = 14, cz = 14;
      g.ellipsoid(cx, 1, cz, 5.8, 1.5, 5.8, (_x, y) => (y === 0 ? 0x1e293b : 0x164e63), 1);
      const shrooms = [
        { x0: cx, z0: cz, x1: cx - 1, y1: 26, z1: cz, rCap: 4.8 },
        { x0: cx + 3, z0: cz + 2, x1: cx + 4, y1: 18, z1: cz + 3, rCap: 3.6 },
        { x0: cx - 3, z0: cz - 2, x1: cx - 4, y1: 12, z1: cz - 3, rCap: 3.0 },
      ];
      for (const s of shrooms) {
        g.sculptTaperedSpine(
          [
            { x: s.x0, y: 1, z: s.z0, r: 1.2, color: 0x0ea5e9 },
            { x: s.x1, y: s.y1, z: s.z1, r: 1.1, color: 0x38bdf8 },
          ],
          { stepsPerSeg: 18, matKey: 1 }
        );
        const ry = Math.floor(s.y1 * 0.68);
        g.ellipsoid(s.x1, ry, s.z1, 1.8, 0.8, 1.8, 0x67e8f9, 1);
        g.ellipsoid(s.x1, s.y1, s.z1, s.rCap * 0.84, 1.0, s.rCap * 0.84, 0x22d3ee, 1);
        g.ellipsoid(
          s.x1,
          s.y1 + 1.6,
          s.z1,
          s.rCap,
          2.4,
          s.rCap,
          (x, y, z) => (((x + z) % 4 === 0 && y > s.y1 + 2) ? 0xa5f3fc : y > s.y1 + 2.5 ? 0x2563eb : 0x1d4ed8),
          1
        );
      }
      return finalizeTreeGrid(g, this.palette, { ySmoothStart: 34, passes: 0, prosperityState: ctx?.prosperityState });
    },
  },

  {
    id: 'c1_flora_mithril_quartz_crystal_spire',
    name: '秘银白石英阶梯晶簇',
    nameEn: 'Veinsilver-Veined White Quartz Stepped Crystal Spire',
    lore: '铜砧山脉深井与高寒断崖裸露的共生白石英矿簇，青灰玄武岩基座上斜向迸出五根棱角分明的银白阶梯方晶柱。',
    floraGroup: 'mineral_crystal',
    tags: ['flora', 'mineral_crystal', 'mithril_quartz', 'mining_node', 'copperanvil', 'instanced'],
    voxelSizeMeters: 0.030,
    declaredPrimitives: 18,
    lod1SwitchDistanceM: 30,
    surfaceRoughness: 0.28,
    surfaceMetalness: 0.22,
    emissiveIntensity: 0.18,
    colliderSpec: {
      isTrigger: false,
      layerMask: 1,
      tag: 'flora_crystal_plinth',
      bounds: { min: { x: -0.45, y: 0, z: -0.45 }, max: { x: 0.45, y: 1.25, z: 0.45 } },
    },
    biomeProfile: {
      biomeKey: 'copperanvil_mithril_quartz_vein',
      elevationRange: [-60.0, 38.0],
      moistureRange: [0.15, 0.55],
      temperatureRange: [0.1, 0.48],
      topTurfPalette: [0x475569, 0x64748b, 0xe2e8f0],
      subSoilPalette: [0x334155, 0x1e293b],
      cliffStrataPalette: [0x475569, 0x94a3b8, 0xcbd5e1],
      weatherPreference: 'crisp_mountain_gale',
      ambientMood: 'mineral_resonance',
      companionFloraIds: ['c1_flora_cinnabar_ember_crystal_node', 'c1_flora_frostspine_edelweiss_tuft'],
    },
    scatter: {
      defaultInstanceCount: 8,
      maxBatchCount: 192,
      colonyRadiusM: 6.0,
      minScale: 0.88,
      maxScale: 1.18,
      windSwayAmplitudeM: 0,
      windPhaseSpeed: 0,
    },
    palette: [
      0x1e293b, 0x334155, 0x475569, 0x64748b, 0x60a5fa, 0x93c5fd,
      0x94a3b8, 0xcbd5e1, 0xdbeafe, 0xe2e8f0, 0xf1f5f9, 0xf8fafc,
    ],
    sculpt(ctx) {
      const g = createFloraGrid(30, 42, 30, 0.030);
      const cx = 15, cz = 15;
      g.ellipsoid(cx, 2, cz, 8.0, 2.8, 7.5, (_x, y) => (y <= 1 ? 0x1e293b : y === 2 ? 0x334155 : 0x475569), 1);
      const spires = [
        { x0: cx, z0: cz, x1: cx, y1: 38, z1: cz, r0: 2.8, c0: 0xcbd5e1, c1: 0xf8fafc },
        { x0: cx + 3, z0: cz - 1, x1: cx + 7, y1: 26, z1: cz - 2, r0: 2.2, c0: 0x94a3b8, c1: 0xf1f5f9 },
        { x0: cx - 3, z0: cz + 1, x1: cx - 7, y1: 24, z1: cz + 2, r0: 2.1, c0: 0x93c5fd, c1: 0xe2e8f0 },
        { x0: cx - 1, z0: cz + 3, x1: cx - 2, y1: 21, z1: cz + 7, r0: 2.0, c0: 0x60a5fa, c1: 0xdbeafe },
        { x0: cx + 1, z0: cz - 3, x1: cx + 2, y1: 19, z1: cz - 7, r0: 1.9, c0: 0x93c5fd, c1: 0xf8fafc },
      ];
      for (const s of spires) {
        g.sculptTaperedSpine(
          [
            { x: s.x0, y: 2, z: s.z0, r: s.r0, color: s.c0 },
            { x: s.x1, y: s.y1, z: s.z1, r: 0.9, color: s.c1 },
          ],
          { stepsPerSeg: 24, matKey: 1 }
        );
      }
      g.box(cx + 2, 4, cz + 2, cx + 3, 7, cz + 3, 0x60a5fa, 1);
      return finalizeTreeGrid(g, this.palette, { ySmoothStart: 40, passes: 0, prosperityState: ctx?.prosperityState });
    },
  },

  {
    id: 'c1_flora_cinnabar_ember_crystal_node',
    name: '赤铁余烬方解晶簇',
    nameEn: 'Hematite-Cinnabar Ember Calcite Node',
    lore: '地热裂隙与炉堡矿脉伴生的赤铁朱砂方解石晶簇，黑褐铁矿壳中交错耸立着殷红与炽橙色斜向方晶块，晶缝透出暖金余烬光泽。',
    floraGroup: 'mineral_crystal',
    tags: ['flora', 'mineral_crystal', 'cinnabar', 'ember_calcite', 'geothermal', 'instanced'],
    voxelSizeMeters: 0.030,
    declaredPrimitives: 18,
    lod1SwitchDistanceM: 28,
    surfaceRoughness: 0.34,
    surfaceMetalness: 0.26,
    emissiveIntensity: 0.35,
    colliderSpec: {
      isTrigger: false,
      layerMask: 1,
      tag: 'flora_crystal_plinth',
      bounds: { min: { x: -0.45, y: 0, z: -0.45 }, max: { x: 0.45, y: 1.12, z: 0.45 } },
    },
    biomeProfile: {
      biomeKey: 'cinder_fissure_hematite_outcrop',
      elevationRange: [-80.0, 28.0],
      moistureRange: [0.05, 0.38],
      temperatureRange: [0.62, 0.96],
      topTurfPalette: [0x292524, 0x7f1d1d, 0xc2410c],
      subSoilPalette: [0x1c1917, 0x292524],
      cliffStrataPalette: [0x44403c, 0x57534e, 0x7f1d1d],
      weatherPreference: 'ash_warm_updraft',
      ambientMood: 'ember_forge',
      companionFloraIds: ['c1_flora_mithril_quartz_crystal_spire'],
    },
    scatter: {
      defaultInstanceCount: 8,
      maxBatchCount: 192,
      colonyRadiusM: 5.8,
      minScale: 0.9,
      maxScale: 1.15,
      windSwayAmplitudeM: 0,
      windPhaseSpeed: 0,
    },
    palette: [
      0x1c1917, 0x292524, 0x44403c, 0x57534e,
      0x7f1d1d, 0x991b1b, 0xb91c1c, 0xdc2626, 0xef4444, 0xea580c, 0xf97316, 0xf59e0b, 0xfbbf24,
    ],
    sculpt(ctx) {
      const g = createFloraGrid(30, 38, 30, 0.030);
      const cx = 15, cz = 15;
      g.ellipsoid(cx, 2, cz, 8.2, 2.6, 8.0, (_x, y) => (y <= 1 ? 0x1c1917 : 0x44403c), 1);
      g.box(cx - 2, 3, cz - 2, cx + 2, 6, cz + 2, 0xfbbf24, 1);
      const prisms = [
        { x0: cx - 1, z0: cz, x1: cx - 2, y1: 33, z1: cz - 1, r0: 2.7, c0: 0x991b1b, c1: 0xf97316 },
        { x0: cx + 3, z0: cz + 2, x1: cx + 6, y1: 25, z1: cz + 4, r0: 2.3, c0: 0xb91c1c, c1: 0xf59e0b },
        { x0: cx - 4, z0: cz + 2, x1: cx - 7, y1: 21, z1: cz + 4, r0: 2.0, c0: 0x7f1d1d, c1: 0xef4444 },
        { x0: cx + 2, z0: cz - 3, x1: cx + 5, y1: 20, z1: cz - 6, r0: 2.0, c0: 0x991b1b, c1: 0xea580c },
      ];
      for (const p of prisms) {
        g.sculptTaperedSpine(
          [
            { x: p.x0, y: 2, z: p.z0, r: p.r0, color: p.c0 },
            { x: p.x1, y: p.y1, z: p.z1, r: 1.0, color: p.c1 },
          ],
          { stepsPerSeg: 22, matKey: 1 }
        );
      }
      return finalizeTreeGrid(g, this.palette, { ySmoothStart: 36, passes: 0, prosperityState: ctx?.prosperityState });
    },
  },

  // =========================================================================
  // 4. C1 Agricultural Crops (4) -> 0.025m - 0.032m
  // =========================================================================
  {
    id: 'c1_flora_golden_wheat_ridge_row',
    name: '金穗饱满小麦田垄',
    nameEn: 'Golden-Ear Ripe Wheat Ridge Row',
    lore: '王畿平原农庄整齐起垄的秋收冬小麦，深褐肥沃垄土上并列挺立着两排金黄麦秆，沉甸甸的阶梯麦穗向阳微垂。',
    floraGroup: 'agricultural_crop',
    tags: ['flora', 'crop', 'wheat', 'farmland', 'harvest', 'instanced'],
    voxelSizeMeters: 0.026,
    declaredPrimitives: 24,
    lod1SwitchDistanceM: 26,
    colliderSpec: {
      isTrigger: true,
      layerMask: 2,
      tag: 'flora_foliage_sway_sensor',
      bounds: { min: { x: -0.45, y: 0, z: -0.28 }, max: { x: 0.45, y: 0.88, z: 0.28 } },
    },
    biomeProfile: {
      biomeKey: 'morningstar_golden_wheat_farmland',
      elevationRange: [1.5, 14.0],
      moistureRange: [0.35, 0.68],
      temperatureRange: [0.45, 0.78],
      topTurfPalette: [0x5c4033, 0xca8a04, 0xeab308],
      subSoilPalette: [0x4a3328, 0x3b281f],
      cliffStrataPalette: [0x78716c, 0x57534e],
      weatherPreference: 'clear_autumn',
      ambientMood: 'rural_harvest',
      companionFloraIds: ['c1_flora_highland_barley_sheaf_patch', 'c1_flora_dawn_briar_rose_bush'],
    },
    scatter: {
      defaultInstanceCount: 16,
      maxBatchCount: 512,
      colonyRadiusM: 6.5,
      minScale: 0.94,
      maxScale: 1.06,
      windSwayAmplitudeM: 0.055,
      windPhaseSpeed: 1.75,
    },
    palette: [
      0x3b281f, 0x4a3328, 0x5c4033, 0x6e4e3e, 0x65a30d,
      0xa16207, 0xca8a04, 0xeab308, 0xfacc15, 0xfde047, 0xfef08a,
    ],
    sculpt(ctx) {
      const g = createFloraGrid(34, 34, 22, 0.026);
      g.box(3, 0, 4, 30, 1, 17, 0x3b281f, 1);
      g.box(4, 1, 5, 29, 2, 16, (_x, _y, z) => (z === 10 || z === 11 ? 0x4a3328 : 0x5c4033), 1);
      const rowsZ = [7, 14];
      for (let r = 0; r < rowsZ.length; r += 1) {
        const rz = rowsZ[r];
        for (let k = 0; k < 5; k += 1) {
          const sx = 6 + k * 5 + r;
          const h = 25 + ((k + r) % 3) * 2;
          g.box(sx, 2, rz, sx, h - 6, rz, k % 2 === 0 ? 0xca8a04 : 0xeab308, 1);
          g.set(sx - 1, 7, rz, 0x65a30d, 1);
          g.box(sx, h - 6, rz, sx + 1, h - 1, rz + 1, k % 2 === 0 ? 0xfacc15 : 0xfde047, 1);
          g.set(sx + 1, h, rz + 1, 0xfef08a, 1);
        }
      }
      return finalizeTreeGrid(g, this.palette, { ySmoothStart: 32, passes: 0, prosperityState: ctx?.prosperityState });
    },
  },

  {
    id: 'c1_flora_trellis_wine_grape_vine',
    name: '橡木架酿酒紫葡萄藤',
    nameEn: 'Oak-Trellis Vintner Purple Grape Vine',
    lore: '南洋海港山坡与修道院酒庄架设的橡木横梁葡萄架，虬结老藤攀上顶梁铺开翠绿掌状叶蓬，架下悬垂五串饱满紫红酿酒葡萄。',
    floraGroup: 'agricultural_crop',
    tags: ['flora', 'crop', 'grape_vine', 'vineyard', 'trellis', 'instanced'],
    voxelSizeMeters: 0.032,
    declaredPrimitives: 24,
    lod1SwitchDistanceM: 28,
    colliderSpec: {
      isTrigger: true,
      layerMask: 2,
      tag: 'flora_foliage_sway_sensor',
      bounds: { min: { x: -0.64, y: 0, z: -0.28 }, max: { x: 0.64, y: 1.35, z: 0.28 } },
    },
    biomeProfile: {
      biomeKey: 'greyharbor_sunlit_vineyard_terrace',
      elevationRange: [2.0, 24.0],
      moistureRange: [0.35, 0.66],
      temperatureRange: [0.52, 0.84],
      topTurfPalette: [0x65a30d, 0x4d7c0f, 0x784c2c],
      subSoilPalette: [0x5c4033, 0x4a3222],
      cliffStrataPalette: [0x8a8275, 0x6b655c],
      weatherPreference: 'clear_summer_breeze',
      ambientMood: 'mediterranean_terrace',
      companionFloraIds: ['c1_flora_apothecary_sage_herb_bed', 'c1_flora_golden_wheat_ridge_row'],
    },
    scatter: {
      defaultInstanceCount: 10,
      maxBatchCount: 256,
      colonyRadiusM: 6.8,
      minScale: 0.95,
      maxScale: 1.05,
      windSwayAmplitudeM: 0.03,
      windPhaseSpeed: 1.3,
    },
    palette: [
      0x3d2616, 0x4a3328, 0x5c3a21, 0x784c2c,
      0x1e4d22, 0x2e6f32, 0x357a38, 0x438a42, 0x65a30d,
      0x4c1d95, 0x581c87, 0x6b21a8, 0x7e22ce, 0x9333ea, 0xa855f7,
    ],
    sculpt(ctx) {
      const g = createFloraGrid(40, 44, 20, 0.032);
      g.box(5, 0, 7, 34, 1, 12, 0x4a3328, 1);
      g.box(7, 0, 9, 9, 32, 10, 0x5c3a21, 1);
      g.box(30, 0, 9, 32, 32, 10, 0x5c3a21, 1);
      g.box(5, 16, 9, 34, 17, 10, 0x784c2c, 1);
      g.box(4, 29, 8, 35, 30, 11, 0x784c2c, 1);
      g.sculptTaperedSpine(
        [
          { x: 19, y: 1, z: 9.5, r: 1.6, color: 0x3d2616 },
          { x: 17, y: 15, z: 9.5, r: 1.35, color: 0x3d2616 },
          { x: 20, y: 29, z: 9.5, r: 1.25, color: 0x5c3a21 },
        ],
        { stepsPerSeg: 18, matKey: 1 }
      );
      for (const lx of [11, 20, 28]) {
        g.sculptLayeredCanopy(lx, 33, 9.5, 5.2, 3.0, 3.8, {
          matKey: 1, baseColor: 0x2e6f32, highlightColor: 0x65a30d, shadowColor: 0x1e4d22, accentColor: 0x9333ea, clusters: 4, seed: lx,
        });
      }
      for (const [gx, gy, gc] of [[11, 28, 0x6b21a8], [16, 27, 0x581c87], [23, 28, 0x7e22ce], [28, 27, 0x6b21a8], [20, 15, 0x9333ea]]) {
        g.box(gx - 1, gy - 4, 9, gx + 1, gy, 10, gc, 1);
        g.box(gx, gy - 6, 9, gx, gy - 4, 10, 0xa855f7, 1);
      }
      return finalizeTreeGrid(g, this.palette, { ySmoothStart: 30, passes: 1, prosperityState: ctx?.prosperityState });
    },
  },

  {
    id: 'c1_flora_highland_barley_sheaf_patch',
    name: '高地黑麦穗丛',
    nameEn: 'Highland Rye and Barley Sheaf Patch',
    lore: '铜砧山麓与敕勒高原旱地耐寒生长的黑麦与大麦混播穗丛，粗壮琥珀铜色麦秆向外呈阶梯状舒展，顶生修长麦芒。',
    floraGroup: 'agricultural_crop',
    tags: ['flora', 'crop', 'barley', 'rye', 'highland', 'brewing_grain', 'instanced'],
    voxelSizeMeters: 0.026,
    declaredPrimitives: 20,
    lod1SwitchDistanceM: 24,
    colliderSpec: {
      isTrigger: true,
      layerMask: 2,
      tag: 'flora_foliage_sway_sensor',
      bounds: { min: { x: -0.38, y: 0, z: -0.38 }, max: { x: 0.38, y: 0.92, z: 0.38 } },
    },
    biomeProfile: {
      biomeKey: 'copperanvil_highland_barley_terrace',
      elevationRange: [6.0, 30.0],
      moistureRange: [0.25, 0.58],
      temperatureRange: [0.24, 0.6],
      topTurfPalette: [0x78716c, 0x92400e, 0xd97706],
      subSoilPalette: [0x57534e, 0x44403c],
      cliffStrataPalette: [0x6e6a63, 0x57534e],
      weatherPreference: 'crisp_autumn_wind',
      ambientMood: 'rural_harvest',
      companionFloraIds: ['c1_flora_golden_wheat_ridge_row', 'c1_flora_frostspine_edelweiss_tuft'],
    },
    scatter: {
      defaultInstanceCount: 16,
      maxBatchCount: 512,
      colonyRadiusM: 5.8,
      minScale: 0.9,
      maxScale: 1.12,
      windSwayAmplitudeM: 0.06,
      windPhaseSpeed: 1.85,
    },
    palette: [
      0x44403c, 0x57534e, 0x78716c, 0x78350f, 0x92400e,
      0xb45309, 0xd97706, 0xf59e0b, 0xfbbf24, 0xfcd34d, 0xfef3c7,
    ],
    sculpt(ctx) {
      const g = createFloraGrid(28, 36, 28, 0.026);
      const cx = 14, cz = 14;
      g.ellipsoid(cx, 1, cz, 5.5, 1.8, 5.5, (_x, y) => (y === 0 ? 0x44403c : 0x57534e), 1);
      g.ellipsoid(cx, 3, cz, 3.8, 2.0, 3.8, 0x78350f, 1);
      const culms = [
        [0, 0, 32],
        [-5, -1, 28],
        [5, 1, 29],
        [-1, -5, 27],
        [1, 5, 28],
        [-4, 4, 25],
        [4, -4, 26],
      ];
      for (const [dx, dz, ty] of culms) {
        g.sculptTaperedSpine(
          [
            { x: cx + Math.sign(dx), y: 2, z: cz + Math.sign(dz), r: 1.15, color: 0x92400e },
            { x: cx + dx, y: ty - 6, z: cz + dz, r: 0.95, color: 0xb45309 },
            { x: cx + dx + Math.sign(dx), y: ty, z: cz + dz + Math.sign(dz), r: 1.15, color: 0xf59e0b },
          ],
          { stepsPerSeg: 18, matKey: 1 }
        );
        g.box(cx + dx + Math.sign(dx), ty, cz + dz + Math.sign(dz), cx + dx + Math.sign(dx), ty + 2, cz + dz + Math.sign(dz), 0xfcd34d, 1);
      }
      return finalizeTreeGrid(g, this.palette, { ySmoothStart: 34, passes: 0, prosperityState: ctx?.prosperityState });
    },
  },

  {
    id: 'c1_flora_apothecary_sage_herb_bed',
    name: '百草药圃鼠尾草苗床',
    nameEn: 'Apothecary Silver-Leaf Sage Herb Bed',
    lore: '药师庐舍与城镇后院以橡木板围拢的方形药草苗床，肥沃腐殖土上栽有四丛银绿绒叶鼠尾草，顶生馥郁紫蓝药用花穗。',
    floraGroup: 'agricultural_crop',
    tags: ['flora', 'crop', 'herb_bed', 'apothecary_sage', 'alchemy_ingredient', 'instanced'],
    voxelSizeMeters: 0.025,
    declaredPrimitives: 22,
    lod1SwitchDistanceM: 22,
    colliderSpec: {
      isTrigger: true,
      layerMask: 2,
      tag: 'flora_foliage_sway_sensor',
      bounds: { min: { x: -0.42, y: 0, z: -0.32 }, max: { x: 0.42, y: 0.62, z: 0.32 } },
    },
    biomeProfile: {
      biomeKey: 'apothecary_terrace_herb_garden',
      elevationRange: [1.0, 26.0],
      moistureRange: [0.4, 0.78],
      temperatureRange: [0.4, 0.76],
      topTurfPalette: [0x422d1d, 0x647f6e, 0x7c3aed],
      subSoilPalette: [0x3b2618, 0x291a10],
      cliffStrataPalette: [0x78716c, 0x57534e],
      weatherPreference: 'clear_morning_dew',
      ambientMood: 'herbal_sanctuary',
      companionFloraIds: ['c1_flora_mistfen_glow_cattail_reed', 'c1_flora_moonlight_orchid_clump'],
    },
    scatter: {
      defaultInstanceCount: 10,
      maxBatchCount: 256,
      colonyRadiusM: 4.8,
      minScale: 0.96,
      maxScale: 1.04,
      windSwayAmplitudeM: 0.02,
      windPhaseSpeed: 1.45,
    },
    palette: [
      0x291a10, 0x3f2a1d, 0x54361c, 0x6b4423,
      0x3d5a4b, 0x5e7d6b, 0x84a59d, 0xa7c4bc,
      0x5b21b6, 0x6d28d9, 0x7c3aed, 0x8b5cf6, 0xc4b5fd,
    ],
    sculpt(ctx) {
      const g = createFloraGrid(34, 26, 26, 0.025);
      g.box(4, 0, 4, 29, 3, 21, 0x6b4423, 1);
      g.box(6, 0, 6, 27, 3, 19, 0x3f2a1d, 1);
      g.box(4, 0, 4, 5, 4, 5, 0x54361c, 1);
      g.box(28, 0, 4, 29, 4, 5, 0x54361c, 1);
      g.box(4, 0, 20, 5, 4, 21, 0x54361c, 1);
      g.box(28, 0, 20, 29, 4, 21, 0x54361c, 1);
      const mounds = [
        [11, 9, 11],
        [22, 9, 17],
        [11, 16, 23],
        [22, 16, 31],
      ];
      for (const [mx, mz, sd] of mounds) {
        g.sculptLayeredCanopy(mx, 6, mz, 3.8, 3.0, 3.2, {
          matKey: 1, baseColor: 0x5e7d6b, highlightColor: 0xa7c4bc, shadowColor: 0x3d5a4b, clusters: 4, seed: sd,
        });
        g.box(mx, 8, mz, mx, 18, mz, 0x6d28d9, 1);
        g.box(mx - 1, 12, mz, mx + 1, 16, mz, 0x8b5cf6, 1);
        g.set(mx, 19, mz, 0xc4b5fd, 1);
      }
      return finalizeTreeGrid(g, this.palette, { ySmoothStart: 22, passes: 0, prosperityState: ctx?.prosperityState });
    },
  },

  // =========================================================================
  // 5. C5 Seasonal Canopy & Woodland/Waterside/Rural Expansions (12)
  // =========================================================================
  {
    id: 'c5_flr_autumn_crimson_maple_tree',
    name: '深秋绯红错层古枫树',
    nameEn: 'Ancient Windswept Tiered Crimson Maple',
    lore: '扎根溪崖青苔磐石之上的数百年错层古枫，四爪苍劲露根紧扣岩缝，斜倚主干伸出悬挑横枝，托起深绛、绯红、赤金七重云片枫冠。',
    floraGroup: 'seasonal_tree',
    tags: ['flora', 'tree', 'autumn', 'ancient_maple', 'crimson_canopy', 'instanced'],
    voxelSizeMeters: 0.048,
    declaredPrimitives: 32,
    lod1SwitchDistanceM: 38,
    colliderSpec: {
      isTrigger: false,
      layerMask: 1,
      tag: 'flora_solid_trunk',
      bounds: { min: { x: -0.48, y: 0, z: -0.44 }, max: { x: 0.48, y: 2.55, z: 0.44 } },
    },
    biomeProfile: {
      biomeKey: 'autumn_crimson_ravine_terrace',
      elevationRange: [3.0, 24.0],
      moistureRange: [0.38, 0.72],
      temperatureRange: [0.25, 0.54],
      topTurfPalette: [0x7f1d1d, 0xc2410c, 0x4d7c0f],
      subSoilPalette: [0x4a3123, 0x332016],
      cliffStrataPalette: [0x64748b, 0x475569],
      weatherPreference: 'clear_autumn',
      ambientMood: 'autumn_wander',
      companionFloraIds: ['c5_flr_mossy_buttress_ancient_stump', 'c1_flora_amber_chanterelle_cluster'],
    },
    scatter: {
      defaultInstanceCount: 7,
      maxBatchCount: 256,
      colonyRadiusM: 10.5,
      minScale: 0.9,
      maxScale: 1.15,
      windSwayAmplitudeM: 0.06,
      windPhaseSpeed: 1.28,
    },
    palette: [
      0x2e1d14, 0x3b261a, 0x4d3324, 0x664532, 0x57534e, 0x4d7c0f,
      0x5c1018, 0x7f1d1d, 0x9f1239, 0xb91c1c, 0xdc2626, 0xef4444, 0xea580c, 0xf97316, 0xf59e0b,
    ],
    sculpt(ctx) {
      const g = createFloraGrid(58, 76, 54, 0.048);
      const cx = 28, cz = 27;
      g.ellipsoid(cx + 3, 1.2, cz, 3.6, 1.8, 3.2, 0x57534e, 1);
      addButtressRoots(g, cx, cz, 6, 5, [0x2e1d14, 0x3b261a, 0x4d3324], [0x4d7c0f, 0x991b1b]);
      g.sculptTaperedSpine(
        [
          { x: cx, y: 0, z: cz, r: 1.65, color: 0x3b261a },
          { x: cx - 1, y: 18, z: cz, r: 1.4, color: 0x4d3324 },
          { x: cx + 2, y: 36, z: cz, r: 1.26, color: 0x664532 },
          { x: cx + 3, y: 49, z: cz, r: 1.18, color: 0x3b261a },
        ],
        { stepsPerSeg: 20, matKey: 1 }
      );
      const boughs = [
        { from: [cx - 1, 26, cz], to: [cx - 11, 30, cz], r: 3.7, base: 0x9f1239, hi: 0xef4444, seed: 17 },
        { from: [cx + 2, 33, cz], to: [cx + 12, 37, cz], r: 3.7, base: 0xb91c1c, hi: 0xf97316, seed: 29 },
        { from: [cx + 2, 39, cz], to: [cx + 2, 43, cz - 9], r: 3.4, base: 0xdc2626, hi: 0xf59e0b, seed: 43 },
      ];
      for (const b of boughs) {
        g.sculptTaperedSpine(
          [
            { x: b.from[0], y: b.from[1], z: b.from[2], r: 1.22, color: 0x4d3324 },
            { x: b.to[0], y: b.to[1], z: b.to[2], r: 1.18, color: 0x3b261a },
          ],
          { stepsPerSeg: 14, matKey: 1 }
        );
        g.sculptLayeredCanopy(b.to[0], b.to[1] + 2, b.to[2], b.r, b.r * 0.48, b.r, {
          matKey: 1, baseColor: b.base, highlightColor: b.hi, shadowColor: 0x5c1018, accentColor: 0xf59e0b, clusters: 4, seed: b.seed,
        });
      }
      g.sculptLayeredCanopy(cx + 3, 52, cz, 4.3, 2.6, 4.3, {
        matKey: 1, baseColor: 0xdc2626, highlightColor: 0xf59e0b, shadowColor: 0x7f1d1d, accentColor: 0xf97316, clusters: 5, seed: 73,
      });
      return finalizeTreeGrid(g, this.palette, { prosperityState: ctx?.prosperityState });
    },
  },

  {
    id: 'c5_flr_golden_ginkgo_fan_canopy',
    name: '金秋黄叶银杏乔木',
    nameEn: 'Golden Autumn Fan-Canopy Ginkgo Tree',
    lore: '古刹庭院与王城书院大道旁巍然耸立的百年银杏，灰褐纵裂柱干挺拔向天，扇形枝桠层层擎起灿若纯金的秋叶华盖，树下铺满金黄落叶。',
    floraGroup: 'seasonal_tree',
    tags: ['flora', 'tree', 'autumn', 'ginkgo', 'golden_canopy', 'instanced'],
    voxelSizeMeters: 0.048,
    declaredPrimitives: 30,
    lod1SwitchDistanceM: 40,
    colliderSpec: {
      isTrigger: false,
      layerMask: 1,
      tag: 'flora_solid_trunk',
      bounds: { min: { x: -0.45, y: 0, z: -0.45 }, max: { x: 0.45, y: 2.95, z: 0.45 } },
    },
    biomeProfile: {
      biomeKey: 'monastic_courtyard_golden_ginkgo',
      elevationRange: [2.0, 28.0],
      moistureRange: [0.35, 0.7],
      temperatureRange: [0.28, 0.58],
      topTurfPalette: [0xca8a04, 0xeab308, 0x65a30d],
      subSoilPalette: [0x574c43, 0x42382f],
      cliffStrataPalette: [0x78716c, 0x57534e],
      weatherPreference: 'clear_autumn',
      ambientMood: 'scholarly_serenity',
      companionFloraIds: ['c1_flora_apothecary_sage_herb_bed', 'c5_flr_autumn_crimson_maple_tree'],
    },
    scatter: {
      defaultInstanceCount: 7,
      maxBatchCount: 256,
      colonyRadiusM: 10.0,
      minScale: 0.9,
      maxScale: 1.16,
      windSwayAmplitudeM: 0.05,
      windPhaseSpeed: 1.2,
    },
    palette: [
      0x3d332c, 0x4e433a, 0x615348, 0x75665a, 0x4d7c0f,
      0x854d0e, 0xa16207, 0xb45309, 0xca8a04, 0xeab308, 0xfacc15, 0xfde047, 0xfef08a,
    ],
    sculpt(ctx) {
      const g = createFloraGrid(64, 84, 64, 0.048);
      const cx = 32;
      const cz = 32;
      // Flared buttress roots + mossy root cushion + golden fallen ginkgo leaf carpets
      g.box(cx - 6, 0, cz - 6, cx + 6, 1, cz + 6, 0x4d7c0f, 1);
      g.box(cx - 8, 0, cz - 2, cx + 8, 3, cz + 2, 0x4e433a, 1);
      g.box(cx - 2, 0, cz - 8, cx + 2, 3, cz + 8, 0x3d332c, 1);
      g.box(cx - 7, 0, cz + 3, cx - 3, 1, cz + 6, 0xfacc15, 1);
      g.box(cx + 3, 0, cz - 6, cx + 7, 1, cz - 3, 0xeab308, 1);
      // Sturdy fluted gray-brown temple ginkgo trunk
      g.box(cx - 2, 0, cz - 2, cx + 2, 24, cz + 2, 0x4e433a, 1);
      g.box(cx - 2, 25, cz - 2, cx + 2, 46, cz + 2, 0x615348, 1);
      g.box(cx - 1, 47, cz - 1, cx + 1, 58, cz + 1, 0x75665a, 1);
      g.box(cx - 2, 10, cz + 2, cx, 16, cz + 2, 0x3d332c, 1);
      // 4 spreading fan-shaped ascending ginkgo boughs + broad golden foliage clouds (w ~ 1.82m, h = 3.36m, ratio ~ 0.54)
      const limbColsA = {
        barkDark: 0x4e433a,
        barkLight: 0x615348,
        leafShadow: 0x854d0e,
        leafLower: 0xca8a04,
        leafUpper: 0xfacc15,
        leafAccent: 0xfef08a,
      };
      const limbColsB = {
        barkDark: 0x615348,
        barkLight: 0x75665a,
        leafShadow: 0xa16207,
        leafLower: 0xeab308,
        leafUpper: 0xfde047,
        leafAccent: 0xfef08a,
      };
      stampGinkgoLimbAndCloud(g, cx, 29, cz, -10, 7, 0, 9, 8, 11, limbColsA);
      stampGinkgoLimbAndCloud(g, cx, 29, cz, 10, 7, 0, 9, 8, 11, limbColsA);
      stampGinkgoLimbAndCloud(g, cx, 38, cz, 0, 7, -10, 8, 9, 11, limbColsB);
      stampGinkgoLimbAndCloud(g, cx, 38, cz, 0, 7, 10, 8, 9, 11, limbColsB);
      // Broad overarching golden fan mid-crown & radiant lemon-gold apex dome (y = 0..69 -> 3.36m)
      g.box(cx - 14, 46, cz - 14, cx + 14, 48, cz + 14, 0xb45309, 1);
      g.box(cx - 14, 49, cz - 14, cx + 14, 55, cz + 14, 0xeab308, 1);
      g.box(cx - 11, 56, cz - 11, cx + 11, 62, cz + 11, 0xfacc15, 1);
      g.box(cx - 7, 63, cz - 7, cx + 7, 67, cz + 7, 0xfde047, 1);
      g.box(cx - 4, 68, cz - 4, cx + 4, 69, cz + 4, 0xfef08a, 1);
      return finalizeTreeGrid(g, this.palette, { ySmoothStart: 78, passes: 0, prosperityState: ctx?.prosperityState });
    },
  },

  {
    id: 'c5_flr_spring_blossom_cherry_tree',
    name: '春樱粉白繁花曲干树',
    nameEn: 'Weeping Pink-White Sakura Crooked-Trunk Tree',
    lore: '水榭石桥边斜卧探水的古种垂枝春樱，紫褐皮孔曲干盘旋而上，繁密如云的绯粉与雪白双色花瀑自枝头垂落。',
    floraGroup: 'seasonal_tree',
    tags: ['flora', 'tree', 'spring', 'weeping_sakura', 'cherry_blossom', 'instanced'],
    voxelSizeMeters: 0.046,
    declaredPrimitives: 32,
    lod1SwitchDistanceM: 36,
    colliderSpec: {
      isTrigger: false,
      layerMask: 1,
      tag: 'flora_solid_trunk',
      bounds: { min: { x: -0.48, y: 0, z: -0.44 }, max: { x: 0.48, y: 2.45, z: 0.44 } },
    },
    biomeProfile: {
      biomeKey: 'streamside_weeping_sakura_garden',
      elevationRange: [1.5, 18.0],
      moistureRange: [0.48, 0.82],
      temperatureRange: [0.42, 0.7],
      topTurfPalette: [0x65a30d, 0xf9a8d4, 0xfdf2f8],
      subSoilPalette: [0x4a3128, 0x36221c],
      cliffStrataPalette: [0x78716c, 0x57534e],
      weatherPreference: 'spring_sakura_breeze',
      ambientMood: 'pastoral_bloom',
      companionFloraIds: ['c5_flr_pond_lotus_leaf_bloom_patch', 'c5_flr_wisteria_vine_pergola_trellis'],
    },
    scatter: {
      defaultInstanceCount: 7,
      maxBatchCount: 256,
      colonyRadiusM: 9.8,
      minScale: 0.9,
      maxScale: 1.14,
      windSwayAmplitudeM: 0.07,
      windPhaseSpeed: 1.3,
    },
    palette: [
      0x2e1d18, 0x3d251e, 0x4f3229, 0x694438, 0x3f6212,
      0xbe185d, 0xdb2777, 0xec4899, 0xf472b6, 0xf9a8d4, 0xfbcfe8, 0xfce7f3, 0xfdf2f8,
    ],
    sculpt(ctx) {
      const g = createFloraGrid(56, 74, 54, 0.046);
      const cx = 28, cz = 27;
      addButtressRoots(g, cx, cz, 5, 4, [0x2e1d18, 0x3d251e, 0x4f3229], [0x3f6212, 0xfbcfe8]);
      g.sculptTaperedSpine(
        [
          { x: cx, y: 0, z: cz, r: 1.55, color: 0x2e1d18 },
          { x: cx + 2, y: 16, z: cz, r: 1.38, color: 0x3d251e },
          { x: cx - 1, y: 34, z: cz, r: 1.25, color: 0x4f3229 },
          { x: cx - 1, y: 46, z: cz, r: 1.18, color: 0x694438 },
        ],
        { stepsPerSeg: 20, matKey: 1 }
      );
      const boughs = [
        { from: [cx, 31, cz], to: [cx - 10, 35, cz], r: 3.6, seed: 19 },
        { from: [cx, 33, cz], to: [cx + 9, 37, cz], r: 3.6, seed: 31 },
        { from: [cx - 1, 37, cz], to: [cx - 1, 40, cz + 8], r: 3.3, seed: 43 },
      ];
      for (const b of boughs) {
        g.sculptTaperedSpine(
          [
            { x: b.from[0], y: b.from[1], z: b.from[2], r: 1.22, color: 0x3d251e },
            { x: b.to[0], y: b.to[1], z: b.to[2], r: 1.18, color: 0x4f3229 },
          ],
          { stepsPerSeg: 14, matKey: 1 }
        );
        g.sculptLayeredCanopy(b.to[0], b.to[1] + 2, b.to[2], b.r, b.r * 0.55, b.r, {
          matKey: 1, baseColor: 0xf472b6, highlightColor: 0xfdf2f8, shadowColor: 0xdb2777, accentColor: 0xfce7f3, clusters: 4, seed: b.seed,
        });
        g.box(b.to[0], b.to[1] - 6, b.to[2], b.to[0], b.to[1], b.to[2], 0xfbcfe8, 1);
      }
      g.sculptLayeredCanopy(cx - 1, 49, cz, 4.1, 2.8, 4.1, {
        matKey: 1, baseColor: 0xf9a8d4, highlightColor: 0xfdf2f8, shadowColor: 0xec4899, accentColor: 0xfdf2f8, clusters: 5, seed: 89,
      });
      return finalizeTreeGrid(g, this.palette, { ySmoothStart: 32, prosperityState: ctx?.prosperityState });
    },
  },

  {
    id: 'c5_flr_winter_rime_snow_spruce',
    name: '寒冬覆雪雾凇塔松',
    nameEn: 'Winter Rime-Frosted Snow-Hooded Spruce',
    lore: '凛冬冰风雕琢的高山雾凇云杉，深褐根爪破开冻雪紧咬寒岩，十字层叠的墨绿松针上覆满皑皑厚雪与冰蓝雾凇晶挂。',
    floraGroup: 'seasonal_tree',
    tags: ['flora', 'tree', 'winter', 'rime_spruce', 'evergreen_needle', 'instanced'],
    voxelSizeMeters: 0.048,
    declaredPrimitives: 30,
    lod1SwitchDistanceM: 38,
    colliderSpec: {
      isTrigger: false,
      layerMask: 1,
      tag: 'flora_solid_trunk',
      bounds: { min: { x: -0.45, y: 0, z: -0.45 }, max: { x: 0.45, y: 3.2, z: 0.45 } },
    },
    biomeProfile: {
      biomeKey: 'ironthorn_rime_spruce_snowfield',
      elevationRange: [12.0, 46.0],
      moistureRange: [0.32, 0.72],
      temperatureRange: [0.0, 0.22],
      topTurfPalette: [0xf8fafc, 0xcbd5e1, 0xbae6fd],
      subSoilPalette: [0x334155, 0x1e293b],
      cliffStrataPalette: [0x64748b, 0x475569],
      weatherPreference: 'winter_heavy_snowfall',
      ambientMood: 'alpine_solitude',
      companionFloraIds: ['c5_flr_alpine_edelweiss_moss_outcrop', 'c1_flora_winter_snowladen_larch'],
    },
    scatter: {
      defaultInstanceCount: 10,
      maxBatchCount: 256,
      colonyRadiusM: 10.5,
      minScale: 0.88,
      maxScale: 1.18,
      windSwayAmplitudeM: 0.035,
      windPhaseSpeed: 0.9,
    },
    palette: [
      0x291a12, 0x362218, 0x4f3526, 0x112e24, 0x163a2d, 0x1b4332, 0x22543d, 0x285e48,
      0x7dd3fc, 0xbae6fd, 0xe0f2fe, 0xcbd5e1, 0xe2e8f0, 0xf1f5f9, 0xf8fafc,
    ],
    sculpt(ctx) {
      const g = createFloraGrid(64, 88, 64, 0.048);
      const cx = 32;
      const cz = 32;
      // Frosted snow-banked root claws anchored cleanly to y = 0
      g.box(cx - 6, 0, cz - 6, cx + 6, 1, cz + 6, 0xcbd5e1, 1);
      g.box(cx - 9, 0, cz - 2, cx + 9, 2, cz + 2, 0x362218, 1);
      g.box(cx - 2, 0, cz - 9, cx + 2, 2, cz + 9, 0x291a12, 1);
      g.box(cx - 6, 0, cz + 3, cx - 3, 1, cz + 6, 0xf1f5f9, 1);
      g.box(cx + 3, 0, cz - 6, cx + 6, 1, cz - 3, 0xe0f2fe, 1);
      // Dark northern spruce trunk rising cleanly into frosted spire
      g.box(cx - 2, 0, cz - 2, cx + 2, 28, cz + 2, 0x362218, 1);
      g.box(cx - 2, 29, cz - 2, cx + 2, 54, cz + 2, 0x4f3526, 1);
      g.box(cx - 1, 55, cz - 1, cx + 1, 72, cz + 1, 0x362218, 1);
      g.box(cx - 2, 9, cz + 2, cx, 12, cz + 2, 0x291a12, 1);
      // 6 lush wide tiered rime-frosted spruce whorls (base diameter 35 vox = 1.68m, h = 3.74m, ratio ~ 0.45)
      const cols = {
        needleDark: 0x112e24,
        needleMid: 0x1b4332,
        needleLight: 0x22543d,
        needleBright: 0x285e48,
        snowRim: 0xcbd5e1,
        snowMid: 0xe2e8f0,
        snowTop: 0xf8fafc,
        rimeBright: 0x7dd3fc,
        rimeMid: 0xbae6fd,
        rimePale: 0xe0f2fe,
      };
      const whorls = [
        [12, 17, 0x163a2d, true],
        [23, 14, 0x1b4332, true],
        [34, 11, 0x1b4332, true],
        [45, 9, 0x22543d, false],
        [55, 6, 0x22543d, false],
        [64, 4, 0x285e48, false],
      ];
      for (const [wy, wr, midCol, icicles] of whorls) {
        stampSnowConiferTier(g, cx, wy, cz, wr, { ...cols, needleMid: midCol }, { icicles });
      }
      // Rime-frosted snow-hooded spruce apex spire (y = 0..77 -> 3.744m)
      g.box(cx - 2, 73, cz - 2, cx + 2, 75, cz + 2, 0xf1f5f9, 1);
      g.box(cx - 1, 76, cz - 1, cx + 1, 77, cz + 1, 0xf8fafc, 1);
      return finalizeTreeGrid(g, this.palette, { ySmoothStart: 82, passes: 0, prosperityState: ctx?.prosperityState });
    },
  },

  {
    id: 'c5_flr_mossy_buttress_ancient_stump',
    name: '盘根露根青苔老树桩',
    nameEn: 'Moss-Draped Buttress-Root Ancient Stump',
    lore: '古林雷击或百年采伐留下的巨型古橡树桩，六道板状盘根如龙爪探入腐殖土，浅褐年轮截面上覆满绒绿青苔，根缝簇生琥珀小蕈。',
    floraGroup: 'woodland_relic',
    tags: ['flora', 'stump', 'buttress_roots', 'moss', 'woodland_micro_scene', 'instanced'],
    voxelSizeMeters: 0.030,
    declaredPrimitives: 24,
    lod1SwitchDistanceM: 26,
    colliderSpec: {
      isTrigger: false,
      layerMask: 1,
      tag: 'flora_solid_stump',
      bounds: { min: { x: -0.52, y: 0, z: -0.52 }, max: { x: 0.52, y: 0.78, z: 0.52 } },
    },
    biomeProfile: {
      biomeKey: 'emerald_bough_mossy_oldgrowth_floor',
      elevationRange: [2.0, 24.0],
      moistureRange: [0.52, 0.88],
      temperatureRange: [0.34, 0.68],
      topTurfPalette: [0x365314, 0x4d7c0f, 0x4a3525],
      subSoilPalette: [0x3b281d, 0x291c14],
      cliffStrataPalette: [0x57534e, 0x44403c],
      weatherPreference: 'after_autumn_rain',
      ambientMood: 'sunlit_woodland',
      companionFloraIds: ['c5_flr_hollow_fallen_log_bracket_fungi', 'c1_flora_amber_chanterelle_cluster'],
    },
    scatter: {
      defaultInstanceCount: 9,
      maxBatchCount: 256,
      colonyRadiusM: 6.5,
      minScale: 0.88,
      maxScale: 1.16,
      windSwayAmplitudeM: 0.005,
      windPhaseSpeed: 0.8,
    },
    palette: [
      0x2e2016, 0x3b281d, 0x4f3728, 0x634634, 0x855836, 0x9a6b43, 0xb88758,
      0x365314, 0x3f6212, 0x4d7c0f, 0x65a30d, 0xd97706, 0xfbbf24,
    ],
    sculpt(ctx) {
      const g = createFloraGrid(34, 26, 34, 0.030);
      const cx = 17, cz = 17;
      for (let i = 0; i < 6; i += 1) {
        const a = (i / 6) * Math.PI * 2 + 0.25;
        g.sculptTaperedSpine(
          [
            { x: cx + Math.cos(a) * 10, y: 0, z: cz + Math.sin(a) * 10, r: 0.9, color: 0x2e2016 },
            { x: cx + Math.cos(a) * 5, y: 3, z: cz + Math.sin(a) * 5, r: 1.4, color: 0x3b281d },
            { x: cx + Math.cos(a) * 2.5, y: 8, z: cz + Math.sin(a) * 2.5, r: 2.0, color: 0x4f3728 },
          ],
          { stepsPerSeg: 12, matKey: 1 }
        );
      }
      g.sculptTaperedSpine(
        [
          { x: cx, y: 0, z: cz, r: 5.8, color: 0x3b281d },
          { x: cx, y: 14, z: cz, r: 4.8, color: 0x4f3728 },
        ],
        { stepsPerSeg: 14, matKey: 1 }
      );
      g.ellipsoid(cx, 14, cz, 4.0, 1.0, 4.0, 0xb88758, 1);
      g.ellipsoid(cx, 14.5, cz, 2.3, 0.9, 2.3, 0x855836, 1);
      g.box(cx - 4, 14, cz - 2, cx - 3, 19, cz - 1, 0x634634, 1);
      g.ellipsoid(cx + 3, 13, cz + 2, 2.8, 2.0, 2.6, (_x, y) => (y >= 14 ? 0x65a30d : 0x4d7c0f), 1);
      g.box(cx - 7, 1, cz + 3, cx - 6, 3, cz + 4, 0xd97706, 1);
      g.box(cx - 8, 4, cz + 2, cx - 5, 4, cz + 5, 0xfbbf24, 1);
      return finalizeTreeGrid(g, this.palette, { ySmoothStart: 22, passes: 0, prosperityState: ctx?.prosperityState });
    },
  },

  {
    id: 'c5_flr_hollow_fallen_log_bracket_fungi',
    name: '森林空心倒木与层叠云芝菌簇',
    nameEn: 'Hollow Fallen Forest Log with Tiered Bracket Fungi',
    lore: '横卧林间阴湿苔地的百年空心倒木，中空树腹露出棕红腐木纹理，树背披覆厚实翠苔，两侧树皮层叠簇生橙褐镶白边的云芝扇菌。',
    floraGroup: 'woodland_relic',
    tags: ['flora', 'fallen_log', 'hollow_trunk', 'bracket_fungi', 'moss', 'instanced'],
    voxelSizeMeters: 0.032,
    declaredPrimitives: 22,
    lod1SwitchDistanceM: 26,
    colliderSpec: {
      isTrigger: false,
      layerMask: 1,
      tag: 'flora_solid_fallen_log',
      bounds: { min: { x: -0.68, y: 0, z: -0.35 }, max: { x: 0.68, y: 0.56, z: 0.35 } },
    },
    biomeProfile: {
      biomeKey: 'oldgrowth_moss_fallen_timber_floor',
      elevationRange: [2.0, 24.0],
      moistureRange: [0.55, 0.9],
      temperatureRange: [0.32, 0.68],
      topTurfPalette: [0x365314, 0x4d7c0f, 0x5c3a21],
      subSoilPalette: [0x3b281d, 0x291c14],
      cliffStrataPalette: [0x57534e, 0x44403c],
      weatherPreference: 'after_autumn_rain',
      ambientMood: 'sunlit_woodland',
      companionFloraIds: ['c5_flr_mossy_buttress_ancient_stump', 'c1_flora_moonlight_orchid_clump'],
    },
    scatter: {
      defaultInstanceCount: 8,
      maxBatchCount: 256,
      colonyRadiusM: 6.8,
      minScale: 0.9,
      maxScale: 1.14,
      windSwayAmplitudeM: 0.004,
      windPhaseSpeed: 0.8,
    },
    palette: [
      0x2e2016, 0x3b271b, 0x4e3526, 0x634532, 0x7c4f2b,
      0x365314, 0x4d7c0f, 0x84cc16,
      0x9a3412, 0xc2410c, 0xea580c, 0xfde68a, 0xfef3c7,
    ],
    sculpt(ctx) {
      const g = createFloraGrid(44, 22, 24, 0.032);
      g.box(4, 0, 7, 39, 1, 16, 0x2e2016, 1);
      g.sculptTaperedSpine(
        [
          { x: 5, y: 5, z: 12, r: 5.0, color: 0x3b271b },
          { x: 22, y: 5, z: 11, r: 5.2, color: 0x4e3526 },
          { x: 38, y: 5, z: 12, r: 4.8, color: 0x3b271b },
        ],
        { stepsPerSeg: 24, matKey: 1 }
      );
      g.sculptTaperedSpine(
        [
          { x: 5, y: 5, z: 12, r: 3.4, color: 0x7c4f2b },
          { x: 38, y: 5, z: 12, r: 3.2, color: 0x7c4f2b },
        ],
        { stepsPerSeg: 24, matKey: 1 }
      );
      g.clearBox(3, 3, 10, 40, 7, 13);
      g.ellipsoid(20, 10, 11, 10.0, 1.8, 3.2, (_x, y) => (y >= 11 ? 0x84cc16 : 0x4d7c0f), 1);
      g.sculptTaperedSpine(
        [
          { x: 28, y: 9, z: 11, r: 1.5, color: 0x4e3526 },
          { x: 31, y: 15, z: 10, r: 1.0, color: 0x634532 },
        ],
        { stepsPerSeg: 10, matKey: 1 }
      );
      for (const [fx, fy, fz, fc] of [[12, 6, 16, 0x9a3412], [20, 5, 16, 0xc2410c], [27, 7, 16, 0xea580c], [16, 5, 6, 0xc2410c]]) {
        g.box(fx - 2, fy, fz, fx + 2, fy, fz + (fz > 12 ? 2 : -2), fc, 1);
        g.box(fx - 1, fy, fz + (fz > 12 ? 2 : -2), fx + 1, fy, fz + (fz > 12 ? 3 : -3), 0xfef3c7, 1);
      }
      return finalizeTreeGrid(g, this.palette, { ySmoothStart: 20, passes: 0, prosperityState: ctx?.prosperityState });
    },
  },

  {
    id: 'c5_flr_streamside_cattail_reed_bed',
    name: '溪边香蒲棒与摇曳芦苇群',
    nameEn: 'Streamside Cattail Spike and Swaying Reed Bed',
    lore: '清澈溪湾卵石浅滩丛生的野生香蒲与秋芦苇群，圆润褐绒香蒲棒与鹅黄芦花穗随水风轻摆，根际错落青灰鹅卵石与水苔。',
    floraGroup: 'aquatic_wetland',
    tags: ['flora', 'cattail', 'reed_bed', 'streamside', 'wetland', 'instanced'],
    voxelSizeMeters: 0.028,
    declaredPrimitives: 24,
    lod1SwitchDistanceM: 26,
    colliderSpec: {
      isTrigger: true,
      layerMask: 2,
      tag: 'flora_foliage_sway_sensor',
      bounds: { min: { x: -0.45, y: 0, z: -0.4 }, max: { x: 0.45, y: 1.45, z: 0.4 } },
    },
    biomeProfile: {
      biomeKey: 'brook_pebble_cattail_shallows',
      elevationRange: [0.0, 12.0],
      moistureRange: [0.72, 1.0],
      temperatureRange: [0.36, 0.76],
      topTurfPalette: [0x3f6830, 0x65a30d, 0x57534e],
      subSoilPalette: [0x3f3728, 0x292524],
      cliffStrataPalette: [0x64748b, 0x475569],
      weatherPreference: 'clear_morning_dew',
      ambientMood: 'streamside_breeze',
      companionFloraIds: ['c5_flr_pond_lotus_leaf_bloom_patch', 'c1_flora_mistfen_glow_cattail_reed'],
    },
    scatter: {
      defaultInstanceCount: 16,
      maxBatchCount: 384,
      colonyRadiusM: 5.8,
      minScale: 0.88,
      maxScale: 1.18,
      windSwayAmplitudeM: 0.075,
      windPhaseSpeed: 1.6,
    },
    palette: [
      0x3b352c, 0x64748b, 0x78716c, 0x2d4f38, 0x2f5a28, 0x3f6830, 0x4d7c0f, 0x65a30d,
      0x5c2d16, 0x78350f, 0xd9be7a, 0xfde68a, 0xfef3c7,
    ],
    sculpt(ctx) {
      const g = createFloraGrid(32, 50, 28, 0.028);
      const cx = 16, cz = 14;
      g.ellipsoid(cx, 1, cz, 8.0, 1.8, 7.0, (_x, y) => (y === 0 ? 0x3b352c : 0x2d4f38), 1);
      g.ellipsoid(cx - 5, 1.5, cz + 3, 2.2, 1.4, 2.0, 0x64748b, 1);
      g.ellipsoid(cx + 5, 1.5, cz - 3, 2.0, 1.3, 1.8, 0x78716c, 1);
      for (const [sx, sz, sh, cCol] of [[cx - 3, cz - 1, 44, 0x5c2d16], [cx + 2, cz + 1, 41, 0x78350f], [cx + 5, cz - 1, 35, 0x5c2d16], [cx - 1, cz - 4, 33, 0x78350f]]) {
        g.box(sx, 1, sz, sx, sh - 8, sz, 0x3f6830, 1);
        g.box(sx - 1, sh - 8, sz - 1, sx + 1, sh - 2, sz + 1, cCol, 1);
        g.box(sx, sh - 2, sz, sx, sh, sz, 0xfef3c7, 1);
      }
      for (const [rx, rz, rh] of [[cx - 6, cz + 2, 42], [cx + 4, cz + 4, 39]]) {
        g.box(rx, 1, rz, rx, rh - 7, rz, 0x65a30d, 1);
        g.sculptThinMembrane(
          { x: rx, y: rh - 7, z: rz },
          { x: rx - 2, y: rh - 2, z: rz + 1 },
          { x: rx - 3, y: rh + 1, z: rz },
          { color: 0xd9be7a, edgeColor: 0xfef3c7, thickness: 1, steps: 14, matKey: 1 }
        );
      }
      for (const [bx, bz] of [[-7, -2], [7, 2], [0, 6]]) {
        g.sculptThinMembrane(
          { x: cx + Math.sign(bx) * 2, y: 1, z: cz + Math.sign(bz) * 2 },
          { x: cx + bx, y: 16, z: cz + bz },
          { x: cx + bx + Math.sign(bx), y: 23, z: cz + bz },
          { color: 0x2f5a28, edgeColor: 0x4d7c0f, thickness: 1, steps: 18, matKey: 1 }
        );
      }
      return finalizeTreeGrid(g, this.palette, { ySmoothStart: 48, passes: 0, prosperityState: ctx?.prosperityState });
    },
  },

  {
    id: 'c5_flr_pond_lotus_leaf_bloom_patch',
    name: '浅水碧绿荷叶与盛放粉荷群',
    nameEn: 'Shallow-Pond Emerald Lotus Pad and Pink Bloom Patch',
    lore: '水乡陂塘与园林浅池中亭亭净植的夏荷群落，肥厚碧绿荷叶高低错落承托晶莹水珠，盛放粉白荷花中露出金黄莲蓬，旁立含苞娇蕊。',
    floraGroup: 'aquatic_wetland',
    tags: ['flora', 'lotus', 'water_lily', 'pond', 'aquatic_bloom', 'instanced'],
    voxelSizeMeters: 0.025,
    declaredPrimitives: 22,
    lod1SwitchDistanceM: 22,
    colliderSpec: {
      isTrigger: true,
      layerMask: 2,
      tag: 'flora_foliage_sway_sensor',
      bounds: { min: { x: -0.45, y: 0, z: -0.45 }, max: { x: 0.45, y: 0.78, z: 0.45 } },
    },
    biomeProfile: {
      biomeKey: 'greyharbor_lotus_courtyard_pond',
      elevationRange: [0.0, 10.0],
      moistureRange: [0.82, 1.0],
      temperatureRange: [0.48, 0.84],
      topTurfPalette: [0x15803d, 0x22c55e, 0xf472b6],
      subSoilPalette: [0x1e3a3a, 0x164e63],
      cliffStrataPalette: [0x64748b, 0x475569],
      weatherPreference: 'clear_summer_breeze',
      ambientMood: 'tranquil_waters',
      companionFloraIds: ['c5_flr_streamside_cattail_reed_bed', 'c5_flr_spring_blossom_cherry_tree'],
    },
    scatter: {
      defaultInstanceCount: 14,
      maxBatchCount: 384,
      colonyRadiusM: 5.2,
      minScale: 0.88,
      maxScale: 1.16,
      windSwayAmplitudeM: 0.03,
      windPhaseSpeed: 1.15,
    },
    palette: [
      0x164e63, 0x0e7490, 0x166534, 0x15803d, 0x22c55e, 0x4ade80, 0xe0f2fe,
      0xbe185d, 0xdb2777, 0xec4899, 0xf472b6, 0xf9a8d4, 0xfdf2f8, 0xeab308,
    ],
    sculpt(ctx) {
      const g = createFloraGrid(36, 32, 36, 0.025);
      const cx = 18, cz = 18;
      g.ellipsoid(cx, 0, cz, 12.0, 0.9, 12.0, (x, _y, z) => (((x + z) % 5 === 0) ? 0x0e7490 : 0x164e63), 1);
      g.ellipsoid(cx - 5, 1, cz - 4, 5.5, 0.8, 5.2, 0x15803d, 1);
      g.set(cx - 5, 2, cz - 4, 0xe0f2fe, 1);
      g.ellipsoid(cx + 5, 1, cz - 5, 4.5, 0.8, 4.5, 0x22c55e, 1);
      g.sculptTaperedSpine(
        [
          { x: cx + 3, y: 0, z: cz + 3, r: 1.1, color: 0x166534 },
          { x: cx + 5, y: 14, z: cz + 5, r: 0.95, color: 0x15803d },
        ],
        { stepsPerSeg: 16, matKey: 1 }
      );
      g.ellipsoid(cx + 5, 14, cz + 5, 5.8, 1.0, 5.8, (_x, y) => (y > 14 ? 0x4ade80 : 0x22c55e), 1);
      g.sculptTaperedSpine(
        [
          { x: cx - 1, y: 0, z: cz + 1, r: 1.15, color: 0x166534 },
          { x: cx - 2, y: 21, z: cz + 2, r: 0.95, color: 0x15803d },
        ],
        { stepsPerSeg: 18, matKey: 1 }
      );
      g.ellipsoid(cx - 2, 22, cz + 2, 4.4, 2.2, 4.4, (_x, y) => (y >= 23 ? 0xfdf2f8 : y === 22 ? 0xf472b6 : 0xdb2777), 1);
      g.box(cx - 3, 23, cz + 1, cx - 1, 25, cz + 3, 0xeab308, 1);
      g.box(cx - 8, 1, cz + 5, cx - 8, 22, cz + 5, 0x15803d, 1);
      g.ellipsoid(cx - 8, 24, cz + 5, 1.8, 2.8, 1.8, (_x, y) => (y >= 25 ? 0xf9a8d4 : 0xec4899), 1);
      return finalizeTreeGrid(g, this.palette, { ySmoothStart: 30, passes: 0, prosperityState: ctx?.prosperityState });
    },
  },

  {
    id: 'c5_flr_wisteria_vine_pergola_trellis',
    name: '紫藤垂花木格拱廊花架',
    nameEn: 'Wisteria-Draped Timber Lattice Pergola Trellis',
    lore: '庄园步道与茶亭入口搭建的榫卯杉木格栅花廊，苍劲紫藤老蔓顺立柱盘绕棚顶，浓密翠叶间垂落八串如紫云流瀑般的馥郁花穗。',
    floraGroup: 'pergola_flora',
    tags: ['flora', 'wisteria', 'pergola', 'trellis', 'hanging_blossom', 'instanced'],
    voxelSizeMeters: 0.035,
    declaredPrimitives: 32,
    lod1SwitchDistanceM: 32,
    colliderSpec: {
      isTrigger: false,
      layerMask: 1,
      tag: 'flora_solid_pergola_frame',
      bounds: { min: { x: -0.72, y: 0, z: -0.48 }, max: { x: 0.72, y: 1.85, z: 0.48 } },
    },
    biomeProfile: {
      biomeKey: 'morningstar_estate_wisteria_walk',
      elevationRange: [1.5, 24.0],
      moistureRange: [0.42, 0.76],
      temperatureRange: [0.44, 0.78],
      topTurfPalette: [0x4d7c0f, 0x7e22ce, 0xc084fc],
      subSoilPalette: [0x5c3a21, 0x44403c],
      cliffStrataPalette: [0x78716c, 0x57534e],
      weatherPreference: 'spring_sakura_breeze',
      ambientMood: 'pastoral_bloom',
      companionFloraIds: ['c5_flr_spring_blossom_cherry_tree', 'c1_flora_dawn_briar_rose_bush'],
    },
    scatter: {
      defaultInstanceCount: 6,
      maxBatchCount: 192,
      colonyRadiusM: 8.5,
      minScale: 0.96,
      maxScale: 1.05,
      windSwayAmplitudeM: 0.045,
      windPhaseSpeed: 1.35,
    },
    palette: [
      0x44403c, 0x57534e, 0x3f2818, 0x5c3a21, 0x784c2c, 0x8c5a36,
      0x1e4d22, 0x275e2b, 0x4d9a3f, 0x65b741,
      0x581c87, 0x6b21a8, 0x7e22ce, 0x9333ea, 0xc084fc, 0xe9d5ff,
    ],
    sculpt(ctx) {
      const g = createFloraGrid(44, 54, 30, 0.035);
      for (const [px, pz] of [[7, 6], [35, 6], [7, 22], [35, 22]]) {
        g.box(px - 1, 0, pz - 1, px + 2, 2, pz + 2, 0x57534e, 1);
        g.box(px, 3, pz, px + 1, 38, pz + 1, 0x5c3a21, 1);
      }
      g.box(4, 39, 6, 39, 40, 7, 0x784c2c, 1);
      g.box(4, 39, 22, 39, 40, 23, 0x784c2c, 1);
      for (const rx of [7, 14, 21, 28, 35]) {
        g.box(rx, 41, 4, rx + 1, 41, 25, 0x8c5a36, 1);
      }
      g.sculptTaperedSpine(
        [
          { x: 9, y: 0, z: 7, r: 1.25, color: 0x3f2818 },
          { x: 6, y: 20, z: 8, r: 1.15, color: 0x3f2818 },
          { x: 9, y: 41, z: 7, r: 1.15, color: 0x3f2818 },
        ],
        { stepsPerSeg: 18, matKey: 1 }
      );
      for (const cx of [13, 22, 31]) {
        g.sculptLayeredCanopy(cx, 44, 14.5, 6.2, 2.5, 7.5, {
          matKey: 1, baseColor: 0x275e2b, highlightColor: 0x65b741, shadowColor: 0x1e4d22, accentColor: 0x9333ea, clusters: 4, seed: cx,
        });
      }
      const racemes = [
        [11, 10, 12], [17, 18, 14], [22, 12, 15], [27, 19, 13],
        [32, 11, 12], [14, 15, 11], [25, 9, 12], [30, 16, 11],
      ];
      for (const [wx, wz, len] of racemes) {
        for (let dy = 0; dy < len; dy += 1) {
          const y = 41 - dy;
          const col = dy < 4 ? 0x6b21a8 : dy < 8 ? 0x9333ea : dy < 11 ? 0xc084fc : 0xe9d5ff;
          g.set(wx, y, wz, col, 1);
          if (dy < 6) g.set(wx + 1, y, wz, col, 1);
        }
      }
      return finalizeTreeGrid(g, this.palette, { ySmoothStart: 42, passes: 1, prosperityState: ctx?.prosperityState });
    },
  },

  {
    id: 'c5_flr_farmland_sunflower_pumpkin_ridge',
    name: '田垄向日葵与金黄南瓜藤丛',
    nameEn: 'Farmland Sunflower Stalks and Golden Pumpkin Vine Ridge',
    lore: '农庄向阳田垄经典的立体混种作物群，高挑翠秆托起三朵朝南盛放的金黄向日葵花盘，垄下阔叶蔓藤间卧着两颗棱瓣饱满的橘金大南瓜。',
    floraGroup: 'agricultural_crop',
    tags: ['flora', 'crop', 'sunflower', 'pumpkin', 'farmland_ridge', 'instanced'],
    voxelSizeMeters: 0.030,
    declaredPrimitives: 24,
    lod1SwitchDistanceM: 28,
    colliderSpec: {
      isTrigger: true,
      layerMask: 2,
      tag: 'flora_foliage_sway_sensor',
      bounds: { min: { x: -0.54, y: 0, z: -0.36 }, max: { x: 0.54, y: 1.32, z: 0.36 } },
    },
    biomeProfile: {
      biomeKey: 'morningstar_harvest_sunflower_patch',
      elevationRange: [1.5, 18.0],
      moistureRange: [0.36, 0.7],
      temperatureRange: [0.48, 0.82],
      topTurfPalette: [0x5c4033, 0xea580c, 0xfacc15],
      subSoilPalette: [0x422d20, 0x332218],
      cliffStrataPalette: [0x78716c, 0x57534e],
      weatherPreference: 'clear_autumn',
      ambientMood: 'rural_harvest',
      companionFloraIds: ['c1_flora_golden_wheat_ridge_row', 'c5_flr_wild_blackberry_bramble_hedge'],
    },
    scatter: {
      defaultInstanceCount: 12,
      maxBatchCount: 320,
      colonyRadiusM: 6.5,
      minScale: 0.92,
      maxScale: 1.1,
      windSwayAmplitudeM: 0.05,
      windPhaseSpeed: 1.45,
    },
    palette: [
      0x332218, 0x422d20, 0x5c4033, 0x451a03,
      0x275e2b, 0x365314, 0x3f7d32, 0x4d7c0f, 0x65a30d,
      0xc2410c, 0xea580c, 0xf59e0b, 0xeab308, 0xfacc15, 0xfde047,
    ],
    sculpt(ctx) {
      const g = createFloraGrid(38, 46, 26, 0.030);
      g.box(3, 0, 5, 34, 1, 20, 0x422d20, 1);
      g.box(5, 1, 6, 32, 2, 19, 0x5c4033, 1);
      g.sculptTaperedSpine(
        [
          { x: 8, y: 3, z: 10, r: 0.9, color: 0x275e2b },
          { x: 19, y: 3, z: 13, r: 0.9, color: 0x275e2b },
          { x: 29, y: 3, z: 15, r: 0.9, color: 0x275e2b },
        ],
        { stepsPerSeg: 14, matKey: 1 }
      );
      g.ellipsoid(11, 5, 10, 4.0, 3.0, 4.0, (x) => ((x & 1) === 0 ? 0xea580c : 0xc2410c), 1);
      g.box(11, 8, 10, 11, 9, 10, 0x365314, 1);
      g.ellipsoid(26, 4.5, 15, 3.4, 2.6, 3.4, (x) => ((x & 1) === 0 ? 0xf59e0b : 0xea580c), 1);
      g.box(26, 7, 15, 26, 8, 15, 0x365314, 1);
      const flowers = [
        [19, 12, 38, 4],
        [9, 14, 31, 3],
        [29, 11, 29, 3],
      ];
      for (const [fx, fz, fh, fr] of flowers) {
        g.box(fx, 2, fz, fx + 1, fh, fz, 0x4d7c0f, 1);
        g.sculptThinMembrane(
          { x: fx, y: Math.floor(fh * 0.45), z: fz },
          { x: fx - 4, y: Math.floor(fh * 0.52), z: fz + 2 },
          { x: fx - 2, y: Math.floor(fh * 0.40), z: fz + 3 },
          { color: 0x3f7d32, edgeColor: 0x65a30d, thickness: 1, steps: 10, matKey: 1 }
        );
        g.ellipsoid(fx + 0.5, fh, fz + 1, fr + 0.6, fr + 0.6, 0.9, 0xfacc15, 1);
        g.ellipsoid(fx + 0.5, fh, fz + 1.5, fr * 0.55, fr * 0.55, 0.9, 0x451a03, 1);
      }
      return finalizeTreeGrid(g, this.palette, { ySmoothStart: 44, passes: 0, prosperityState: ctx?.prosperityState });
    },
  },

  {
    id: 'c5_flr_alpine_edelweiss_moss_outcrop',
    name: '高山雪绒花与苔衣碎石簇',
    nameEn: 'Alpine Edelweiss and Moss-Lichen Scree Outcrop',
    lore: '高寒山脊风化板岩裂隙间的微缩高山花园，错落青灰碎石披着橄榄绿垫状苔衣与残雪，岩缝间簇生四朵白绒星芒雪绒花。',
    floraGroup: 'alpine_rock_flora',
    tags: ['flora', 'edelweiss', 'alpine_outcrop', 'moss_lichen', 'scree', 'instanced'],
    voxelSizeMeters: 0.022,
    declaredPrimitives: 24,
    lod1SwitchDistanceM: 20,
    colliderSpec: {
      isTrigger: true,
      layerMask: 2,
      tag: 'flora_foliage_sway_sensor',
      bounds: { min: { x: -0.36, y: 0, z: -0.32 }, max: { x: 0.36, y: 0.58, z: 0.32 } },
    },
    biomeProfile: {
      biomeKey: 'frostspine_lichen_scree_garden',
      elevationRange: [15.0, 50.0],
      moistureRange: [0.22, 0.58],
      temperatureRange: [0.02, 0.3],
      topTurfPalette: [0x475569, 0x6b8e4e, 0xf8fafc],
      subSoilPalette: [0x334155, 0x1e293b],
      cliffStrataPalette: [0x64748b, 0x94a3b8],
      weatherPreference: 'crisp_mountain_gale',
      ambientMood: 'alpine_solitude',
      companionFloraIds: ['c5_flr_winter_rime_snow_spruce', 'c1_flora_frostspine_edelweiss_tuft'],
    },
    scatter: {
      defaultInstanceCount: 16,
      maxBatchCount: 384,
      colonyRadiusM: 4.2,
      minScale: 0.86,
      maxScale: 1.18,
      windSwayAmplitudeM: 0.02,
      windPhaseSpeed: 1.7,
    },
    palette: [
      0x1e293b, 0x334155, 0x475569, 0x64748b, 0x4d6b3c, 0x6b8e4e, 0x84a98c, 0x8da38a,
      0xe2e8f0, 0xf1f5f9, 0xf8fafc, 0xeab308, 0xfacc15,
    ],
    sculpt(ctx) {
      const g = createFloraGrid(34, 28, 30, 0.022);
      g.ellipsoid(15, 2, 14, 10.0, 2.8, 8.5, (_x, y) => (y <= 1 ? 0x334155 : 0x475569), 1);
      g.ellipsoid(11, 6, 12, 5.5, 3.2, 4.8, 0x64748b, 1);
      g.ellipsoid(21, 4, 16, 5.0, 2.2, 4.5, 0x4d6b3c, 1);
      g.ellipsoid(10, 4, 18, 4.0, 1.5, 3.0, 0xe2e8f0, 1);
      const stars = [
        [18, 20, 16, 3],
        [11, 22, 12, 3],
        [23, 17, 13, 3],
        [14, 15, 20, 2],
      ];
      for (const [sx, sy, sz, sr] of stars) {
        g.box(sx, 3, sz, sx, sy, sz, 0x8da38a, 1);
        g.box(sx - sr, sy, sz, sx + sr, sy, sz, 0xf8fafc, 1);
        g.box(sx, sy, sz - sr, sx, sy, sz + sr, 0xf1f5f9, 1);
        g.set(sx, sy + 1, sz, 0xfacc15, 1);
      }
      return finalizeTreeGrid(g, this.palette, { ySmoothStart: 26, passes: 0, prosperityState: ctx?.prosperityState });
    },
  },

  {
    id: 'c5_flr_wild_blackberry_bramble_hedge',
    name: '野黑莓与蔷薇荆棘田埂绿篱',
    nameEn: 'Wild Blackberry and Briar-Rose Field Bramble Hedge',
    lore: '乡野田埂与牧场边界自然盘结的带刺黑莓绿篱，拱曲荆条覆盖墨绿与秋铜色锯齿叶，枝间缀满紫黑熟莓、红润青果与粉白野蔷薇。',
    floraGroup: 'shrub_wildflower',
    tags: ['flora', 'shrub', 'blackberry', 'bramble_hedge', 'field_margin', 'instanced'],
    voxelSizeMeters: 0.028,
    declaredPrimitives: 24,
    lod1SwitchDistanceM: 26,
    colliderSpec: {
      isTrigger: true,
      layerMask: 2,
      tag: 'flora_foliage_sway_sensor',
      bounds: { min: { x: -0.62, y: 0, z: -0.42 }, max: { x: 0.62, y: 0.98, z: 0.42 } },
    },
    biomeProfile: {
      biomeKey: 'morningstar_bramble_field_boundary',
      elevationRange: [1.5, 20.0],
      moistureRange: [0.36, 0.74],
      temperatureRange: [0.38, 0.78],
      topTurfPalette: [0x2d632e, 0x43853d, 0x4c1d95],
      subSoilPalette: [0x4a3325, 0x38251a],
      cliffStrataPalette: [0x78716c, 0x57534e],
      weatherPreference: 'clear_autumn',
      ambientMood: 'rural_harvest',
      companionFloraIds: ['c5_flr_farmland_sunflower_pumpkin_ridge', 'c1_flora_dawn_briar_rose_bush'],
    },
    scatter: {
      defaultInstanceCount: 12,
      maxBatchCount: 320,
      colonyRadiusM: 6.0,
      minScale: 0.9,
      maxScale: 1.14,
      windSwayAmplitudeM: 0.03,
      windPhaseSpeed: 1.4,
    },
    palette: [
      0x3d281c, 0x523626, 0x7c4a27, 0x163618, 0x1e4620, 0x2d632e, 0x43853d,
      0x1e1b4b, 0x3b0764, 0x9f1239, 0xf472b6, 0xf9a8d4, 0xfce7f3, 0xfacc15,
    ],
    sculpt(ctx) {
      const g = createFloraGrid(42, 32, 28, 0.028);
      g.ellipsoid(21, 1, 14, 12.0, 1.5, 6.5, 0x3d281c, 1);
      for (const cx of [14, 21, 28]) {
        g.sculptTaperedSpine(
          [
            { x: cx - 2, y: 1, z: 14, r: 1.15, color: 0x523626 },
            { x: cx, y: 12, z: 14, r: 1.05, color: 0x7c4a27 },
            { x: cx + 3, y: 5, z: 15, r: 1.0, color: 0x523626 },
          ],
          { stepsPerSeg: 12, matKey: 1 }
        );
        g.sculptLayeredCanopy(cx, 10, 14, 5.0, 4.0, 4.3, {
          matKey: 1, baseColor: 0x2d632e, highlightColor: 0x43853d, shadowColor: 0x163618, accentColor: 0x3b0764, clusters: 4, seed: cx,
        });
      }
      for (const [bx, by, bz, bc] of [
        [13, 11, 17, 0x1e1b4b], [19, 13, 17, 0x3b0764], [25, 12, 17, 0x9f1239],
        [29, 10, 17, 0x1e1b4b], [17, 14, 14, 0xf9a8d4], [26, 14, 13, 0xfce7f3],
      ]) {
        g.box(bx, by, bz, bx + 1, by + 1, bz, bc, 1);
        if (bc >= 0xf472b6) g.set(bx, by + 2, bz, 0xfacc15, 1);
      }
      return finalizeTreeGrid(g, this.palette, { ySmoothStart: 3, prosperityState: ctx?.prosperityState });
    },
  },
];

export const FLORA_SCULPT_SPECS = Object.freeze(
  RAW_FLORA_SPECS.map((raw) => {
    function getBaseline() {
      const cached = _baselineCache.get(raw.id);
      if (cached) return cached;
      const grid = raw.sculpt({ prosperityState: 'flourishing', variantSeed: 0 });
      const meshed = grid.meshWithBakedAO({
        lodStep: 1,
        aoStrength: 1.0,
        heightGroundShade: 0.12,
        pivotOrigin: 'feet_bottom_center',
      });
      const bounds = Object.freeze({
        min: Object.freeze({
          x: meshed.bounds.min.x === 0 ? 0 : meshed.bounds.min.x,
          y: meshed.bounds.min.y === 0 ? 0 : meshed.bounds.min.y,
          z: meshed.bounds.min.z === 0 ? 0 : meshed.bounds.min.z,
        }),
        max: Object.freeze({
          x: meshed.bounds.max.x === 0 ? 0 : meshed.bounds.max.x,
          y: meshed.bounds.max.y === 0 ? 0 : meshed.bounds.max.y,
          z: meshed.bounds.max.z === 0 ? 0 : meshed.bounds.max.z,
        }),
      });
      const stampBoxes = buildFloraStampBoxes(raw, bounds);
      const baseline = Object.freeze({
        bounds,
        measuredVertices: meshed.stats.vertexCount,
        stampBoxes,
      });
      _baselineCache.set(raw.id, baseline);
      return baseline;
    }

    return Object.freeze({
      ...raw,
      buildGrid(ctx = {}) {
        return raw.sculpt(ctx);
      },
      getBaseline,
    });
  })
);
