/**
 * @file src/content/packs/relics_artifacts/artisan_crafts_music_and_alchemy/p4w_purple_bamboo_long_flute.js
 * Phase 4 Part B 便携乐器精雕：紫竹长笛（c8_art_purple_bamboo_long_flute）
 * 1.75m 人类便携古风紫竹长笛比例（全长约 0.82m，横置平稳落于 y = 0，VS = 1/128m），纯便携无木架/无底座。
 * 结构包含：中空紫竹斑纹笛身与五道自然隆起竹节、精细开孔（吹孔、贴笛膜孔、六按音孔、双调音穿绳孔）、
 * 节间玄黑丝线防裂缠箍、中段鎏金黄铜插接调音箍（metallic_forged）、白玉镶嵌笛头笛尾（translucent_crystal），
 * 以及穿系于调音孔并自然垂卧于笛侧的朱红盘长中国结、白玉平安扣与多股金丝朱红流苏。
 */

import {
  MASTER,
  finish,
  grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export { MASTER };

const VS = 1 / 128; // 0.0078125m/体素（贴合原包 0.008m 乐器精雕精度）
const DEFAULT_ID = 'c8_art_purple_bamboo_long_flute';

// 实际占位外包尺寸（米）
const SIZE_M = Object.freeze([0.8203, 0.0703, 0.2109]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: {
    tags: ['instrument', 'flute', 'music', 'artisan', 'portable'],
    mounts: [
      { kind: 'display', at: [0, 0, 0], rotation: [0, 0, 0, 1], sizeM: SIZE_M },
      { kind: 'surface', at: [0, 0, 0], rotation: [0, 0, 0, 1], sizeM: SIZE_M },
    ],
  },
});

export const furnishingMeta = Object.freeze({
  category: 'instrument',
  subcategory: 'purple_bamboo_flute',
  sizeM: SIZE_M,
  interactionSockets: [],
});

// 材质通道
const MAT_SOLID = 'timber';
const MAT_FORGED = 'brass';
const MAT_CRYSTAL = 'glaze';
const MAT_SILK = 'silk';

// 21 阶紫竹斑纹、玄黑缠丝、白玉笛头、鎏金调音箍与朱红金丝流苏色板（全整数 RGB）
const PAL = Object.freeze({
  // 老紫竹斑纹与竹节色阶
  bambooVoid: 0x261521,
  bambooDeep: 0x3d2236,
  bambooPurple: 0x59344f,
  bambooPlum: 0x784a69,
  bambooMottle: 0x96677d,
  bambooInner: 0x6e4a2e,
  // 节间玄黑防裂缠丝
  silkBlack: 0x17171f,
  silkCharcoal: 0x292936,
  silkSheen: 0x424459,
  // 白玉笛头、笛尾与平安玉扣
  jadeShadow: 0xb5c2b4,
  jadePale: 0xdbe6d8,
  jadeWhite: 0xf2f7ee,
  membraneIvory: 0xf7f2dc,
  // 鎏金黄铜插接调音箍
  brassDark: 0x876222,
  brassMid: 0xc49538,
  brassBright: 0xf0cc6e,
  // 朱红盘长中国结与金丝流苏
  tasselDeep: 0x751218,
  tasselCrimson: 0xb31e26,
  tasselBright: 0xde3538,
  tasselCoral: 0xf0625b,
  cordGold: 0xe0b248,
});

function setSafe(g, x, y, z, color, mat = MAT_SOLID) {
  const ix = Math.round(x);
  const iy = Math.round(y);
  const iz = Math.round(z);
  if (ix < 0 || ix >= g.dimX || iy < 0 || iy >= g.dimY || iz < 0 || iz >= g.dimZ) return;
  g.set(ix, iy, iz, color, mat);
}

function fillTube(g, points, radiusFn, colorFn, matFn = MAT_SOLID) {
  for (let i = 0; i < points.length - 1; i += 1) {
    const a = points[i];
    const b = points[i + 1];
    const dist = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
    const steps = Math.max(1, Math.ceil(dist * 2.8));
    for (let s = 0; s <= steps; s += 1) {
      const t = s / steps;
      const px = a[0] + (b[0] - a[0]) * t;
      const py = a[1] + (b[1] - a[1]) * t;
      const pz = a[2] + (b[2] - a[2]) * t;
      const r = typeof radiusFn === 'function' ? radiusFn(i, t) : radiusFn;
      const ri = Math.ceil(r);
      for (let dx = -ri; dx <= ri; dx += 1) {
        for (let dy = -ri; dy <= ri; dy += 1) {
          for (let dz = -ri; dz <= ri; dz += 1) {
            if (dx * dx + dy * dy + dz * dz <= r * r + 0.15) {
              const vx = Math.round(px + dx);
              const vy = Math.round(py + dy);
              const vz = Math.round(pz + dz);
              const col = typeof colorFn === 'function' ? colorFn(vx, vy, vz, i, t) : colorFn;
              const mat = typeof matFn === 'function' ? matFn(vx, vy, vz, i, t) : matFn;
              setSafe(g, vx, vy, vz, col, mat);
            }
          }
        }
      }
    }
  }
}

export function build(idOrCtx = {}, maybeCtx) {
  const isId = typeof idOrCtx === 'string';
  const entryId = isId ? idOrCtx : (idOrCtx?.id || DEFAULT_ID);
  const ctx = (isId ? maybeCtx : idOrCtx) || {};
  const lodLevel = ctx.lodLevel ?? ctx.lod ?? 0;

  // 网格尺寸：X=112 (0.875m), Y=14 (0.109m), Z=36 (0.281m)
  const g = grid(112, 14, 36, VS);
  g.materialKeys = ['timber'];
  g._matIndexByKey = new Map([['timber', 1]]);
  _w7CraftPaint(g, 'timber');
  const cy = 4; // 笛身横卧高度中心，外半径 ~3.6 使竹节与玉头自然触地 y = 0
  const cz = 10;

  // ---------------------------------------------------------------------------
  // 1. 中空老紫竹笛身（x = 3..107，全长 105 格 ≈ 0.82m）
  // ---------------------------------------------------------------------------
  // 5 道自然隆起紫竹竹节位置
  const nodeXs = [15, 34, 55, 76, 96];
  // 节间玄黑防裂缠丝区段
  const silkRanges = [
    [10, 12],
    [29, 31],
    [47, 49],
    [66, 68],
    [85, 87],
    [99, 101],
  ];
  // 开孔中心（吹孔 x=19、膜孔 x=38、六按音孔 x=53,58,63,70,75,80、双调音孔 x=90,94）
  const embouchureX = 19;
  const membraneX = 38;
  const fingerHoleXs = [53, 58, 63, 70, 75, 80];
  const ventHoleXs = [90, 94];

  for (let x = 3; x <= 107; x += 1) {
    const isJadeHead = x <= 8;
    const isJadeTail = x >= 102;
    const isBrassJoint = x >= 42 && x <= 45;
    const isSilkWrap = silkRanges.some(([a, b]) => x >= a && x <= b);

    // 竹节自然双环隆起
    let nodeBump = 0;
    for (const nx of nodeXs) {
      const dn = Math.abs(x - nx);
      if (dn <= 2) {
        nodeBump = Math.max(nodeBump, dn === 0 ? 0.25 : dn === 1 ? 0.72 : 0.35);
      }
    }

    // 笛身略向尾端微收
    const taper = (x - 3) / 104;
    const rBase = 3.25 - taper * 0.32;
    const rOut = isJadeHead || isJadeTail
      ? rBase + 0.45
      : isBrassJoint
      ? rBase + 0.32
      : isSilkWrap
      ? rBase + 0.18
      : rBase + nodeBump;
    const rIn = x <= 6 ? 0 : 1.35; // 左端笛头实心封塞，其余全长中空内膛

    const ri = Math.ceil(rOut);
    for (let dy = -ri; dy <= ri; dy += 1) {
      for (let dz = -ri; dz <= ri; dz += 1) {
        const d = Math.hypot(dy, dz);
        if (d > rOut + 0.12) continue;
        if (d < rIn) continue;

        const vy = cy + dy;
        const vz = cz + dz;
        if (vy < 0) continue;

        // 上表面开孔挖空（吹孔与六按音孔、调音孔）
        const inTop = dy > 0 && Math.abs(dz) <= 1.25;
        if (inTop) {
          if (Math.hypot(x - embouchureX, dz) <= 1.35) continue;
          if (fingerHoleXs.some((hx) => Math.hypot(x - hx, dz) <= 1.15)) continue;
          if (ventHoleXs.some((vx) => Math.hypot(x - vx, dz) <= 1.05)) continue;
        }
        // 调音穿绳孔（侧壁贯通以便挂绳穿出）
        if (Math.hypot(x - 90, dy) <= 1.05 && dz > 0) continue;

        // 笛膜孔（x = 38，半透淡雅竹膜覆盖于外层）
        if (inTop && Math.hypot(x - membraneX, dz) <= 1.3) {
          if (d >= rOut - 0.9) {
            setSafe(g, x, vy, vz, PAL.membraneIvory, MAT_CRYSTAL);
          }
          continue;
        }

        // 内膛暖棕漆面
        if (d <= rIn + 0.55 && x > 6) {
          setSafe(g, x, vy, vz, PAL.bambooInner, MAT_SOLID);
          continue;
        }

        if (isJadeHead || isJadeTail) {
          // 白玉笛头/笛尾与金边嵌环
          const onBrassRing = x === 8 || x === 102;
          if (onBrassRing) {
            setSafe(g, x, vy, vz, dy > 0 ? PAL.brassBright : PAL.brassMid, MAT_FORGED);
          } else {
            const jCol = dy > 1 ? PAL.jadeWhite : dy < -1 ? PAL.jadeShadow : PAL.jadePale;
            setSafe(g, x, vy, vz, jCol, MAT_CRYSTAL);
          }
        } else if (isBrassJoint) {
          // 中段鎏金黄铜插接调音箍（metallic_forged）
          const bCol = x === 42 || x === 45
            ? PAL.brassDark
            : dy > 1
            ? PAL.brassBright
            : PAL.brassMid;
          setSafe(g, x, vy, vz, bCol, MAT_FORGED);
        } else if (isSilkWrap) {
          // 节间玄黑丝线缠箍
          const sCol = (x & 1) === 0 ? PAL.silkBlack : dy > 1 ? PAL.silkSheen : PAL.silkCharcoal;
          setSafe(g, x, vy, vz, sCol, MAT_SILK);
        } else {
          // 老紫竹自然斑纹与竹节高光
          const mottle = ((x * 5 + dy * 7 + dz * 11) & 15);
          let cCol = PAL.bambooPurple;
          if (nodeBump >= 0.6) {
            cCol = dy > 0 ? PAL.bambooMottle : PAL.bambooVoid;
          } else if (mottle === 0 || mottle === 1) {
            cCol = PAL.bambooVoid;
          } else if (mottle === 2 || mottle === 3) {
            cCol = PAL.bambooMottle;
          } else if (dy > 1) {
            cCol = PAL.bambooPlum;
          } else if (dy < -1) {
            cCol = PAL.bambooDeep;
          }
          setSafe(g, x, vy, vz, cCol, MAT_SOLID);
        }
      }
    }
  }

  // ---------------------------------------------------------------------------
  // 2. 穿系于调音孔（x = 90）的朱红盘长中国结、白玉平安扣与自然垂卧的多股金丝流苏
  // ---------------------------------------------------------------------------
  // 主红绳自笛尾调音孔侧穿出并弯折落于地面 y = 1..2
  fillTube(
    g,
    [
      [90, cy, cz + 1],
      [90, 2, cz + 6],
      [88, 1, cz + 10],
    ],
    1.15,
    (x, y, z, seg) => (seg === 0 ? PAL.tasselCrimson : PAL.tasselBright),
    MAT_SILK
  );

  // 镂空菱形朱红盘长中国结（中心 x=84, y=1..2, z=cz+13）
  const knotX = 84;
  const knotZ = cz + 13;
  for (let dx = -4; dx <= 4; dx += 1) {
    for (let dz = -4; dz <= 4; dz += 1) {
      const m = Math.abs(dx) + Math.abs(dz);
      if (m > 4) continue;
      // 交叉编织纹理
      const onWeave = m === 4 || m === 3 || m === 2 || dx === 0 || dz === 0;
      if (!onWeave) continue;
      const kCol =
        m === 0
          ? PAL.cordGold
          : ((dx + dz) & 1) === 0
          ? PAL.tasselBright
          : PAL.tasselCrimson;
      setSafe(g, knotX + dx, 0, knotZ + dz, PAL.tasselDeep, MAT_SILK);
      setSafe(g, knotX + dx, 1, knotZ + dz, kCol, m === 0 ? MAT_FORGED : MAT_SILK);
      if (m <= 2) {
        setSafe(g, knotX + dx, 2, knotZ + dz, PAL.tasselCoral, MAT_SILK);
      }
    }
  }
  // 衔接红绳与盘长结
  fillTube(
    g,
    [
      [88, 1, cz + 10],
      [knotX + 2, 1, knotZ - 2],
    ],
    1.1,
    PAL.tasselCrimson,
    MAT_SILK
  );

  // 结下白玉平安扣（环状半透白玉，中心 x=77, z=cz+17）
  const jadeX = 77;
  const jadeZ = cz + 17;
  fillTube(
    g,
    [
      [knotX - 3, 1, knotZ + 2],
      [jadeX + 2, 1, jadeZ - 1],
    ],
    1.05,
    PAL.cordGold,
    MAT_FORGED
  );
  for (let dx = -3; dx <= 3; dx += 1) {
    for (let dz = -3; dz <= 3; dz += 1) {
      const d = Math.hypot(dx, dz);
      if (d < 1.1 || d > 2.95) continue;
      setSafe(g, jadeX + dx, 0, jadeZ + dz, PAL.jadeShadow, MAT_CRYSTAL);
      setSafe(g, jadeX + dx, 1, jadeZ + dz, d > 2.1 ? PAL.jadeWhite : PAL.jadePale, MAT_CRYSTAL);
    }
  }

  // 金丝流苏帽与五股柔顺舒展的朱红丝穗（平卧于地面 y = 0..2，优雅弯向左侧）
  fillTube(
    g,
    [
      [jadeX - 2, 1, jadeZ + 1],
      [jadeX - 5, 1, jadeZ + 2],
    ],
    1.15,
    (x, y, z, seg, t) => (t < 0.5 ? PAL.brassBright : PAL.cordGold),
    MAT_FORGED
  );

  const strandOffsets = [
    [-2.0, -1.6],
    [-1.0, -0.8],
    [0.0, 0.0],
    [1.0, 0.8],
    [2.0, 1.6],
  ];
  for (let si = 0; si < strandOffsets.length; si += 1) {
    const [zMidOff, zEndOff] = strandOffsets[si];
    fillTube(
      g,
      [
        [jadeX - 5, 1, jadeZ + 2],
        [jadeX - 11, 1, jadeZ + 3 + zMidOff],
        [jadeX - 18, 0, jadeZ + 2.5 + zEndOff],
      ],
      (seg, t) => (seg === 0 ? 1.05 - t * 0.08 : 0.98 - t * 0.06),
      (x, y, z, seg, t) => {
        if (si === 2 && t < 0.35) return PAL.cordGold;
        if (y === 0) return PAL.tasselDeep;
        return (si + seg) % 2 === 0 ? PAL.tasselBright : PAL.tasselCrimson;
      },
      MAT_SILK
    );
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

function _w7CraftPaint(g, defaultPreset = 'timber') {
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

export const entryId = 'c8_art_purple_bamboo_long_flute';
