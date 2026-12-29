/**
 * @file src/content/packs/monsters/mh_subspecies_and_endgame_gear/p4w_gear_jadeplate_pangolord.js
 * Phase 4 Part B 便携武器精雕：翠甲穿山王终局装备-翠鳞突刺枪（c8_end_gear_jadeplate_pangolord）
 * 1.75m 人类双手重骑枪比例（全长约 1.90m，锥形护手盘径约 0.30m，VS = 1/80m），纯便携无底座/无陈列台。
 * 结构包含：锻钢鎏金配重尾锥、深墨绿鞍革金线缠绕握柄、中空锥形叠鳞护手盘（vamplate，四层翠甲叠鳞 + 锻钢金边 + 荧光翠脉）、
 * 三旋螺旋咬合翠甲穿山鳞枪头（scale 倒刺叠鳞 + forged_metal 螺旋钢棱 + glaze 翠晶尖锥 + emissive_rune 翠光纹槽）。
 */

import {
  MASTER,
  finish,
  grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export { MASTER };

const VS = 1 / 80; // 0.0125m/体素
const DEFAULT_ID = 'c8_end_gear_jadeplate_pangolord';

// 实际占位外包尺寸（米）
const SIZE_M = Object.freeze([0.2875, 1.9, 0.2875]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: {
    tags: ['weapon', 'lance', 'polearm', 'melee', 'monster_forged', 'portable'],
    mounts: [
      { kind: 'display', at: [0, 0, 0], rotation: [0, 0, 0, 1], sizeM: SIZE_M },
      { kind: 'surface', at: [0, 0, 0], rotation: [0, 0, 0, 1], sizeM: SIZE_M },
    ],
  },
});

export const furnishingMeta = Object.freeze({
  category: 'weapon_tool',
  subcategory: 'jade_lance',
  sizeM: SIZE_M,
  interactionSockets: [],
});

// 材质通道
const MAT_SOLID = 'scale';
const MAT_FORGED = 'forged_metal';
const MAT_BRASS = 'brass';
const MAT_SCALE = 'scale';
const MAT_CRYSTAL = 'glaze';
const MAT_RUNE = 'emissive_rune';
const MAT_LEATHER = 'fur';

// 22 阶翠玉甲鳞、半透翡翠晶锥、荧光翠脉、锻钢与古金鞍革色板（全整数 RGB）
const PAL = Object.freeze({
  // 翠甲穿山王叠鳞（scale）
  jadeVoid: 0x06261d,
  jadeDeep: 0x0b4735,
  jadeEmerald: 0x137556,
  jadeBright: 0x26ad7d,
  jadeMint: 0x6be6b2,
  // 半透翡翠晶锥与嵌核（glaze）
  crystalDeep: 0x0a664b,
  crystalMid: 0x1fb382,
  crystalBright: 0x6ef2be,
  crystalEdge: 0xc4ffea,
  // 荧光翠光符文脉（emissive_rune）
  runeCore: 0x2ef0a5,
  runeBright: 0xb8ffe2,
  // 锻钢骨架与螺旋加强棱（forged_metal）
  steelShadow: 0x21292e,
  steelDark: 0x37434a,
  steelMid: 0x60727a,
  steelBright: 0x9eb2ba,
  // 古铜鎏金箍环（brass）
  bronzeDark: 0x6e5124,
  bronzeMid: 0xa87e34,
  goldBright: 0xe3be5f,
  // 深墨绿鞍革缠柄
  leatherDark: 0x17241d,
  leatherForest: 0x263d30,
  leatherTan: 0x52422c,
  cordGold: 0xc9a14b,
});

function setSafe(g, x, y, z, color, mat = MAT_SOLID) {
  const ix = Math.round(x);
  const iy = Math.round(y);
  const iz = Math.round(z);
  if (ix < 0 || ix >= g.dimX || iy < 0 || iy >= g.dimY || iz < 0 || iz >= g.dimZ) return;
  g.set(ix, iy, iz, color, mat);
}

export function build(idOrCtx = {}, maybeCtx) {
  const isId = typeof idOrCtx === 'string';
  const entryId = isId ? idOrCtx : (idOrCtx?.id || DEFAULT_ID);
  const ctx = (isId ? maybeCtx : idOrCtx) || {};
  const lodLevel = ctx.lodLevel ?? ctx.lod ?? 0;

  // 网格尺寸：X=34 (0.425m), Y=156 (1.95m), Z=34 (0.425m)
  const g = grid(34, 156, 34, VS);
  g.materialKeys = ['scale'];
  g._matIndexByKey = new Map([['scale', 1]]);
  _w7CraftPaint(g, 'scale');
  const cx = 17;
  const cz = 17;

  // ---------------------------------------------------------------------------
  // 1. 锻钢鎏金配重尾锥（y = 0..13，底尖平稳落于 y = 0）
  // ---------------------------------------------------------------------------
  for (let y = 0; y <= 13; y += 1) {
    const r = y <= 8 ? 1.1 + (y / 8) * 3.1 : 4.2 - ((y - 8) / 5) * 1.4;
    const ri = Math.ceil(r);
    for (let dx = -ri; dx <= ri; dx += 1) {
      for (let dz = -ri; dz <= ri; dz += 1) {
        const d = Math.hypot(dx, dz);
        if (d > r + 0.12) continue;
        const isRing = y === 7 || y === 8 || y === 13;
        const isCrystalBand = y >= 4 && y <= 6 && d >= r - 0.9;
        if (isRing) {
          setSafe(g, cx + dx, y, cz + dz, d > r - 0.9 ? PAL.goldBright : PAL.bronzeMid, MAT_BRASS);
        } else if (isCrystalBand) {
          setSafe(g, cx + dx, y, cz + dz, y === 5 ? PAL.crystalBright : PAL.crystalMid, MAT_CRYSTAL);
        } else {
          const col = y <= 1 ? PAL.steelBright : d > r - 0.9 ? PAL.steelMid : PAL.steelDark;
          setSafe(g, cx + dx, y, cz + dz, col, MAT_FORGED);
        }
      }
    }
  }

  // ---------------------------------------------------------------------------
  // 2. 深墨绿鞍革金线缠绕双手握柄（y = 14..52，上端伸入中空锥形护手盘内）
  // ---------------------------------------------------------------------------
  for (let y = 14; y <= 52; y += 1) {
    const isGuardStop = y === 36 || y === 37;
    const r = isGuardStop ? 3.2 : 2.35;
    const ri = Math.ceil(r);
    for (let dx = -ri; dx <= ri; dx += 1) {
      for (let dz = -ri; dz <= ri; dz += 1) {
        const d = Math.hypot(dx, dz);
        if (d > r + 0.1) continue;
        if (isGuardStop) {
          setSafe(g, cx + dx, y, cz + dz, d > r - 0.8 ? PAL.goldBright : PAL.bronzeDark, MAT_BRASS);
        } else {
          const angIdx = Math.round(Math.atan2(dz, dx) * 2.5);
          const wrapA = ((y + angIdx) % 5 + 5) % 5;
          const wrapB = ((y - angIdx) % 5 + 5) % 5;
          const col = wrapA === 0 && wrapB === 0
            ? PAL.cordGold
            : wrapA === 0
            ? PAL.leatherTan
            : wrapB === 0
            ? PAL.leatherForest
            : PAL.leatherDark;
          setSafe(g, cx + dx, y, cz + dz, col, wrapA === 0 && wrapB === 0 ? MAT_BRASS : MAT_LEATHER);
        }
      }
    }
  }

  // ---------------------------------------------------------------------------
  // 3. 中空锥形翠甲叠鳞护手盘（vamplate，y = 40..62）
  // ---------------------------------------------------------------------------
  for (let y = 40; y <= 62; y += 1) {
    // 40..54 向外扩张成宽大锥盾（rOut: 11.8 -> 8.8），54..62 收敛衔接枪头根座
    let rOut;
    let rIn;
    if (y <= 54) {
      const t = (y - 40) / 14;
      rOut = 11.8 - t * 2.6;
      rIn = y <= 50 ? Math.max(2.6, rOut - 2.2) : 0; // 下部中空容纳持枪手甲
    } else {
      const t = (y - 54) / 8;
      rOut = 9.2 - t * 1.4;
      rIn = 0;
    }

    const ri = Math.ceil(rOut);
    for (let dx = -ri; dx <= ri; dx += 1) {
      for (let dz = -ri; dz <= ri; dz += 1) {
        const d = Math.hypot(dx, dz);
        if (d > rOut + 0.15 || d < rIn) continue;

        const ang = Math.atan2(dz, dx);
        const onBottomRim = y === 40 || y === 41;
        const onTopCollar = y >= 60;
        // 四向主翼筋条（0, 90, 180, 270 度）
        const sector4 = Math.abs(Math.sin(ang * 2));
        const isCardinalRib = sector4 < 0.16 && d >= rOut - 1.6;
        const isRuneVein = sector4 < 0.09 && y >= 43 && y <= 58 && d >= rOut - 1.0;

        if (onBottomRim || onTopCollar) {
          const isGold = d >= rOut - 1.1;
          const rCol = isGold ? PAL.goldBright : PAL.steelMid;
          setSafe(g, cx + dx, y, cz + dz, rCol, isGold ? MAT_BRASS : MAT_FORGED);
        } else if (isRuneVein) {
          setSafe(g, cx + dx, y, cz + dz, (y & 1) === 0 ? PAL.runeBright : PAL.runeCore, MAT_RUNE);
        } else if (isCardinalRib) {
          setSafe(g, cx + dx, y, cz + dz, PAL.steelBright, MAT_FORGED);
        } else {
          // 护手盘表面四层交错翠甲叠鳞
          const tier = Math.floor((y - 42) / 4);
          const localY = (y - 42) % 4;
          const petal = Math.floor(((ang + Math.PI) / (Math.PI * 2)) * 12 + (tier & 1) * 0.5);
          const col = localY === 0
            ? PAL.jadeMint
            : localY === 3
            ? PAL.jadeVoid
            : (petal & 1) === 0
            ? PAL.jadeEmerald
            : PAL.jadeDeep;
          setSafe(g, cx + dx, y, cz + dz, col, MAT_SCALE);
        }
      }
    }
  }

  // ---------------------------------------------------------------------------
  // 4. 三旋螺旋咬合翠鳞枪头（y = 62..151，长 90 格 ≈ 1.125m）
  //    数十枚翠甲叠鳞片螺旋咬合 + 倒鳞撕裂棱 + 三股锻钢加强脊 + 翡翠晶尖锥
  // ---------------------------------------------------------------------------
  for (let y = 62; y <= 151; y += 1) {
    const t = (y - 62) / 89; // 0 = 枪头根部, 1 = 翠晶枪尖
    // 流畅圆锥收尖曲线：根部 r=7.8，平滑收细至枪尖 r=0.85
    const baseR = Math.max(0.85, 7.8 * Math.pow(1 - t, 0.92));
    const isCrystalTip = y >= 136;

    const ri = Math.ceil(baseR) + 1;
    for (let dx = -ri; dx <= ri; dx += 1) {
      for (let dz = -ri; dz <= ri; dz += 1) {
        const d = Math.hypot(dx, dz);
        const ang = Math.atan2(dz, dx);

        // 三股螺旋角度相位（每上升 30 格旋转约 1 圈）
        const twist = ang + (y - 62) * 0.145;
        const triWave = Math.cos(twist * 3); // -1..1，三棱螺旋骨架
        // 阶梯状叠鳞倒刺波动（每 8 格一层向下微翘的倒鳞棱，避免高处过厚）
        const scaleTier = ((y - 62) + Math.round(((ang + Math.PI) / (Math.PI * 2)) * 8)) % 8;
        const barbBump = !isCrystalTip && y <= 132 && scaleTier <= 1 ? (1 - t) * 0.95 : 0;

        const rLocal = baseR + triWave * (0.45 * (1 - t * 0.5)) + barbBump;
        if (d > rLocal + 0.12) continue;

        // 1) 枪尖半透翡翠晶锥（y = 136..151）
        if (isCrystalTip) {
          const cCol = y >= 147
            ? PAL.crystalEdge
            : triWave > 0.45
            ? PAL.crystalBright
            : d < rLocal * 0.55
            ? PAL.crystalDeep
            : PAL.crystalMid;
          setSafe(g, cx + dx, y, cz + dz, cCol, MAT_CRYSTAL);
          continue;
        }

        const onOuter = d >= rLocal - 1.2;

        // 2) 三股锻钢螺旋加强棱（triWave > 0.78，锁固叠鳞绝不偏折）
        if (onOuter && triWave > 0.78) {
          const sCol = triWave > 0.92 ? PAL.steelBright : PAL.steelMid;
          setSafe(g, cx + dx, y, cz + dz, sCol, MAT_FORGED);
          continue;
        }

        // 3) 螺旋凹槽内嵌荧光翠脉与半透翡翠晶心（triWave < -0.78）
        if (onOuter && triWave < -0.78) {
          const isPulse = (y % 6) <= 2;
          if (isPulse) {
            setSafe(g, cx + dx, y, cz + dz, (y % 6) === 1 ? PAL.runeBright : PAL.runeCore, MAT_RUNE);
          } else {
            setSafe(g, cx + dx, y, cz + dz, PAL.crystalBright, MAT_CRYSTAL);
          }
          continue;
        }

        // 4) 螺旋咬合翠甲穿山叠鳞片（scale）
        let jCol = PAL.jadeEmerald;
        if (!onOuter) {
          jCol = PAL.steelShadow;
        } else if (scaleTier === 0) {
          jCol = PAL.jadeMint;
        } else if (scaleTier === 1) {
          jCol = PAL.jadeBright;
        } else if (scaleTier === 7) {
          jCol = PAL.jadeVoid;
        } else {
          jCol = ((Math.floor((y - 62) / 8) + Math.floor((ang + Math.PI) * 2)) & 1) === 0
            ? PAL.jadeEmerald
            : PAL.jadeDeep;
        }
        setSafe(g, cx + dx, y, cz + dz, jCol, onOuter ? MAT_SCALE : MAT_FORGED);
      }
    }
  }

  // 清除任何潜在孤立悬浮体素，确保 100% 连通
  if (typeof g.pruneFloatingVoxels === 'function') {
    g.pruneFloatingVoxels({ policy: 'ground' });
  }

  return finish(
    entryId,
    g,
    { ...ctx, lodLevel },
    { atomicSpec, furnishingMeta }
  );
}

function _w7CraftPaint(g, defaultPreset = 'scale') {
  if (!g || g._w7CraftPainted) return g;
  g._w7CraftPainted = true;
  const cache = new Map();
  const pickPreset = (matKey) => {
    const k = typeof matKey === 'string' ? matKey.toLowerCase() : '';
    if (!k || k === '1') return defaultPreset;
    if (/emissive|glow|flame|lava|fire|crystal_glow/.test(k)) return null;
    if (/metal|iron|steel|brass|bronze|copper|gold|silver/.test(k)) return 'metal';
    if (/endgrain/.test(k)) return 'endgrain';
    if (/timber|wood|oak|birch|bark|bamboo|walnut/.test(k)) return 'timber';
    if (/ashlar|stone|granite|slate|marble|obsidian|basalt|rock/.test(k)) return 'ashlar';
    if (/plaster|clay|terracotta|bone|ivory|horn|chalk|parchment/.test(k)) return 'plaster';
    if (/tile|brick/.test(k)) return 'tile';
    if (/thatch|straw|rope|hemp|wicker|rattan|burlap/.test(k)) return 'thatch';
    if (/silk|cloth|fabric|velvet|linen|banner|tapestry/.test(k)) return 'silk';
    if (/fur|hide|leather|pelt/.test(k)) return 'fur';
    if (/feather|plume/.test(k)) return 'feather';
    if (/scale|chitin|shell|carapace/.test(k)) return 'scale';
    if (/glaze|ceramic|porcelain|glass|crystal|gem|amber|jade/.test(k)) return 'glaze';
    return defaultPreset;
  };
  const sampler = (preset, hex) => {
    const key = preset + ':' + (hex >>> 0);
    let fn = cache.get(key);
    if (!fn) {
      fn = paint(preset, hex);
      cache.set(key, fn);
    }
    return fn;
  };
  const origSet = g.set.bind(g);
  const origBox = g.box.bind(g);
  const origEllipsoid = g.ellipsoid.bind(g);
  g.set = (x, y, z, colorHex, matKey = 1) => {
    if (typeof colorHex === 'number') {
      const preset = pickPreset(matKey);
      if (preset) return origSet(x, y, z, sampler(preset, colorHex), matKey);
    }
    return origSet(x, y, z, colorHex, matKey);
  };
  g.box = (x0, y0, z0, x1, y1, z1, colorHex, matKey = 1) => {
    if (typeof colorHex === 'number') {
      const preset = pickPreset(matKey);
      if (preset) return origBox(x0, y0, z0, x1, y1, z1, sampler(preset, colorHex), matKey);
    }
    return origBox(x0, y0, z0, x1, y1, z1, colorHex, matKey);
  };
  g.ellipsoid = (cx, cy, cz, rx, ry, rz, colorHex, matKey = 1) => {
    if (typeof colorHex === 'number') {
      const preset = pickPreset(matKey);
      if (preset) return origEllipsoid(cx, cy, cz, rx, ry, rz, sampler(preset, colorHex), matKey);
    }
    return origEllipsoid(cx, cy, cz, rx, ry, rz, colorHex, matKey);
  };
  return g;
}

export const entryId = 'c8_end_gear_jadeplate_pangolord';
export const kineticParts = Object.freeze([]);
