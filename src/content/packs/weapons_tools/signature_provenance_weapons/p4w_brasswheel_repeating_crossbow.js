/**
 * @file src/content/packs/weapons_tools/signature_provenance_weapons/p4w_brasswheel_repeating_crossbow.js
 * Phase 4 Part B 便携武器精雕：黄铜齿轮连发弩（c9_wpn_brasswheel_repeating_crossbow）
 * 1.75m 人类双手连发机括弩比例（全长约 0.96m，弓翼宽约 0.72m，高约 0.31m，VS = 1/80m），纯便携无底座/无陈列台。
 * 结构包含：黄铜包底胡桃木弩托与鞍革握柄、下挂黄铜扳机护圈与连发推杆、
 * 顶置红木连发箭匣（侧窗可见三支猩红尾羽钢簇弩箭）、双侧十二齿发条黄铜棘轮与摇柄（metallic_forged）、
 * 弧弯弹簧钢双弩臂、前端锻铁踏镫、紧绷绞合弓弦及上膛待发弩箭。
 */

import {
  MASTER,
  finish,
  grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export { MASTER };

const VS = 1 / 80; // 0.0125m/体素
const DEFAULT_ID = 'c9_wpn_brasswheel_repeating_crossbow';

// 实际占位外包尺寸（米）
const SIZE_M = Object.freeze([0.7625, 0.325, 0.975]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: {
    tags: ['weapon', 'crossbow', 'ranged', 'artisan', 'portable'],
    mounts: [
      { kind: 'display', at: [0, 0, 0], rotation: [0, 0, 0, 1], sizeM: SIZE_M },
      { kind: 'surface', at: [0, 0, 0], rotation: [0, 0, 0, 1], sizeM: SIZE_M },
    ],
  },
});

export const furnishingMeta = Object.freeze({
  category: 'weapon_tool',
  subcategory: 'repeating_crossbow',
  sizeM: SIZE_M,
  interactionSockets: [],
});

// 材质通道
const MAT_SOLID = 'timber';
const MAT_LEATHER = 'fur';
const MAT_BRASS = 'brass';
const MAT_FORGED = 'forged_metal';
const MAT_FEATHER = 'feather';
const MAT_SILK = 'silk';

// 22 阶胡桃木、红木箭匣、发条黄铜、红铜棘爪、弹簧钢、鞍革与弩箭色板（全整数 RGB）
const PAL = Object.freeze({
  // 胡桃木弩托与前护木
  walnutVoid: 0x382315,
  walnutDark: 0x52341e,
  walnutMid: 0x734b2c,
  walnutGrain: 0x94653d,
  // 红木连发箭匣
  mahoganyDark: 0x4a1d16,
  mahoganyMid: 0x7d3224,
  mahoganyBright: 0xa64935,
  // 发条黄铜齿轮、包边与扳机（metallic_forged）
  brassShadow: 0x6b4d16,
  brassDark: 0x966e20,
  brassMid: 0xc99a32,
  brassBright: 0xebc254,
  brassHighlight: 0xfce08b,
  // 红铜棘爪与铆钉
  copperMid: 0xb05434,
  copperBright: 0xd97a52,
  // 弹簧钢弩臂、箭道与踏镫（metallic_forged）
  steelShadow: 0x262c36,
  steelDark: 0x3e4754,
  steelMid: 0x6f7c8c,
  steelBright: 0xb4c0cc,
  // 鞍革握柄与绞合弓弦、弩箭
  leatherDark: 0x2e1a12,
  stringCream: 0xd9ccb0,
  fletchCrimson: 0xc42929,
  boltShaft: 0x9e7d52,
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

function fillLine(g, x0, y0, z0, x1, y1, z1, colorFn, mat = MAT_SOLID) {
  const dist = Math.hypot(x1 - x0, y1 - y0, z1 - z0);
  const steps = Math.max(1, Math.ceil(dist * 2.5));
  for (let s = 0; s <= steps; s += 1) {
    const t = s / steps;
    const vx = Math.round(x0 + (x1 - x0) * t);
    const vy = Math.round(y0 + (y1 - y0) * t);
    const vz = Math.round(z0 + (z1 - z0) * t);
    const col = typeof colorFn === 'function' ? colorFn(vx, vy, vz, t) : colorFn;
    setSafe(g, vx, vy, vz, col, mat);
  }
}

export function build(idOrCtx = {}, maybeCtx) {
  const isId = typeof idOrCtx === 'string';
  const entryId = isId ? idOrCtx : (idOrCtx?.id || DEFAULT_ID);
  const ctx = (isId ? maybeCtx : idOrCtx) || {};
  const lodLevel = ctx.lodLevel ?? ctx.lod ?? 0;

  // 网格尺寸：X=62 (0.775m), Y=30 (0.375m), Z=82 (1.025m)
  const rawG = grid(62, 30, 82, VS);
  rawG.materialKeys = ['timber'];
  rawG._matIndexByKey = new Map([['timber', 1]]);
  const g = _w7CraftPaint(rawG, 'timber');
  const cx = 31;

  // ---------------------------------------------------------------------------
  // 1. 胡桃木弩托、黄铜托底板、鞍革握颈与槽钢箭道弩身（z = 2..67）
  // ---------------------------------------------------------------------------
  // 后部黄铜包底板（z = 2..3，底沿稳落 y = 0）
  for (let y = 0; y <= 13; y += 1) {
    for (let dx = -3; dx <= 3; dx += 1) {
      if (Math.abs(dx) === 3 && (y === 0 || y === 13)) continue;
      const bCol = y === 0 || y === 13 ? PAL.brassHighlight : Math.abs(dx) === 3 ? PAL.brassBright : PAL.brassDark;
      setSafe(g, cx + dx, y, 2, bCol, MAT_BRASS);
      setSafe(g, cx + dx, y, 3, PAL.brassMid, MAT_BRASS);
    }
  }

  // 胡桃木枪托过渡段（z = 4..24，下缘由 y = 0 优雅上收至 y = 7 形成贴腮握颈）
  for (let z = 4; z <= 24; z += 1) {
    const t = (z - 4) / 20;
    const yBot = Math.round(Math.pow(t, 1.3) * 7);
    const yTop = z <= 14 ? 13 : 12;
    const hw = z >= 16 ? 2 : 3;
    const isGripWrap = z >= 17 && z <= 23;
    for (let y = yBot; y <= yTop; y += 1) {
      for (let dx = -hw; dx <= hw; dx += 1) {
        if (Math.abs(dx) === hw && (y === yBot || y === yTop)) continue;
        if (isGripWrap) {
          const col = ((y + z) & 1) === 0 ? PAL.leatherDark : PAL.walnutVoid;
          setSafe(g, cx + dx, y, z, col, MAT_LEATHER);
        } else {
          const grain = Math.sin(z * 0.35 + y * 0.7) > 0.35;
          const col = grain ? PAL.walnutGrain : ((z + y) & 3) === 0 ? PAL.walnutDark : PAL.walnutMid;
          setSafe(g, cx + dx, y, z, col, MAT_SOLID);
        }
      }
    }
  }

  // 主弩身（z = 25..67，y = 7..13，顶部凹刻抛光钢箭槽，两侧镶嵌黄铜铆钉加强板）
  for (let z = 25; z <= 67; z += 1) {
    const hw = z <= 52 ? 3 : 3;
    const yBot = z >= 56 ? 8 : 7;
    for (let y = yBot; y <= 13; y += 1) {
      for (let dx = -hw; dx <= hw; dx += 1) {
        // 顶面中央凹刻钢箭槽（y = 13, dx = 0 留空，dx = ±1 为抛光钢导轨）
        if (y === 13 && dx === 0) continue;
        if (y === 13 && Math.abs(dx) <= 2) {
          setSafe(g, cx + dx, y, z, Math.abs(dx) === 1 ? PAL.steelBright : PAL.steelMid, MAT_FORGED);
          continue;
        }
        // 机匣两侧黄铜加强板与铆钉（z = 26..48, y = 9..12）
        const onSidePlate = Math.abs(dx) === hw && z >= 26 && z <= 48 && y >= 9 && y <= 12;
        if (onSidePlate) {
          const isRivet = (y === 9 || y === 12) && z % 5 === 0;
          setSafe(g, cx + dx, y, z, isRivet ? PAL.copperBright : y === 12 ? PAL.brassBright : PAL.brassMid, MAT_BRASS);
          continue;
        }
        // 弩头箍铁（z = 61..67）
        if (z >= 61) {
          const mCol = z === 67 || y === 13 ? PAL.steelBright : z % 2 === 0 ? PAL.steelMid : PAL.steelDark;
          setSafe(g, cx + dx, y, z, mCol, MAT_FORGED);
          continue;
        }
        const grain = Math.sin(z * 0.3 + y * 0.65) > 0.3;
        const wCol = grain ? PAL.walnutGrain : ((z + dx) & 3) === 0 ? PAL.walnutDark : PAL.walnutMid;
        setSafe(g, cx + dx, y, z, wCol, MAT_SOLID);
      }
    }
  }

  // 下挂黄铜扳机护圈与连发推拉扳机杆（底沿触地 y = 0，与托底形成稳固支撑）
  fillTube(
    g,
    [
      [cx, 7, 22],
      [cx, 1, 25],
      [cx, 0, 32],
      [cx, 1, 39],
      [cx, 7, 42],
    ],
    1.15,
    (x, y) => (y <= 1 ? PAL.brassDark : y >= 5 ? PAL.brassBright : PAL.brassMid),
    MAT_BRASS
  );
  // 扳机舌片
  fillTube(
    g,
    [
      [cx, 7, 30],
      [cx, 3, 28],
    ],
    0.85,
    PAL.copperBright,
    MAT_BRASS
  );

  // ---------------------------------------------------------------------------
  // 2. 顶置红木连发箭匣（z = 28..52, y = 14..24，侧窗可见三支待发红羽弩箭）
  // ---------------------------------------------------------------------------
  for (let z = 28; z <= 52; z += 1) {
    for (let y = 14; y <= 24; y += 1) {
      for (let dx = -3; dx <= 3; dx += 1) {
        const ax = Math.abs(dx);
        const onFrame =
          (y === 14 || y === 24) ||
          (z === 28 || z === 52) ||
          (ax === 3 && (z === 40 || y === 19));
        // 箭匣内部中空，两侧留长条观箭窗（z = 31..49, y = 16..22, y !== 19）
        const inWindow = ax === 3 && z >= 31 && z <= 49 && y >= 16 && y <= 22 && y !== 19 && z !== 40;
        const inCavity = ax < 3 && z > 28 && z < 52 && y > 14 && y < 24;

        if (inWindow) continue;

        if (inCavity) {
          // 箭匣内部叠放 3 支待发弩箭（y = 17, 19, 21）
          if ((y === 17 || y === 19 || y === 21) && ax <= 1) {
            if (ax === 0) {
              const col = z >= 47 ? PAL.steelBright : z <= 33 ? PAL.fletchCrimson : PAL.boltShaft;
              setSafe(g, cx + dx, y, z, col, z >= 47 ? MAT_FORGED : z <= 33 ? MAT_FEATHER : MAT_SOLID);
            } else if (z <= 34 && z >= 30) {
              setSafe(g, cx + dx, y, z, PAL.fletchCrimson, MAT_FEATHER);
            }
          }
          continue;
        }

        if (onFrame) {
          const isCorner = (z === 28 || z === 52) && (y === 14 || y === 24);
          const isBrassTrim = isCorner || (ax === 3 && (z === 28 || z === 52 || y === 14 || y === 24));
          if (isBrassTrim) {
            setSafe(g, cx + dx, y, z, y === 24 ? PAL.brassHighlight : PAL.brassMid, MAT_BRASS);
          } else {
            const mCol = ((z + y) & 3) === 0 ? PAL.mahoganyDark : y >= 22 ? PAL.mahoganyBright : PAL.mahoganyMid;
            setSafe(g, cx + dx, y, z, mCol, MAT_SOLID);
          }
        } else {
          const mCol = ((z + y) & 3) === 0 ? PAL.mahoganyDark : PAL.mahoganyMid;
          setSafe(g, cx + dx, y, z, mCol, MAT_SOLID);
        }
      }
    }
  }
  // 箭匣顶盖黄铜准星与推压锁扣（y = 25）
  for (let z = 36; z <= 44; z += 1) {
    setSafe(g, cx, 25, z, z === 40 ? PAL.brassHighlight : PAL.brassMid, MAT_BRASS);
  }
  setSafe(g, cx, 25, 51, PAL.copperBright, MAT_BRASS);

  // ---------------------------------------------------------------------------
  // 3. 双侧十二齿发条黄铜棘轮与上弦摇柄（x = cx ± 4..6, 中心 y = 14, z = 34）
  // ---------------------------------------------------------------------------
  const gearY = 14;
  const gearZ = 34;
  // 贯通左右齿轮的精钢主轴
  for (let dx = -6; dx <= 6; dx += 1) {
    setSafe(g, cx + dx, gearY, gearZ, Math.abs(dx) >= 5 ? PAL.copperBright : PAL.steelBright, Math.abs(dx) >= 5 ? MAT_BRASS : MAT_FORGED);
  }
  for (const side of [-1, 1]) {
    const gx = cx + side * 5;
    for (let dy = -6; dy <= 6; dy += 1) {
      for (let dz = -6; dz <= 6; dz += 1) {
        const d = Math.hypot(dy, dz);
        const ang = Math.atan2(dy, dz);
        const tooth = Math.cos(ang * 12) > 0.35 ? 0.9 : 0;
        const rMax = 4.6 + tooth;
        if (d > rMax) continue;

        const isHub = d <= 1.6;
        const isRim = d >= 3.4;
        const isSpoke = Math.abs(dy) <= 0.7 || Math.abs(dz) <= 0.7;
        if (!isHub && !isRim && !isSpoke) continue;

        const col = isHub
          ? PAL.copperBright
          : d > 4.6
          ? PAL.brassHighlight
          : isRim
          ? PAL.brassBright
          : PAL.brassDark;
        setSafe(g, gx, gearY + dy, gearZ + dz, col, MAT_BRASS);
        // 齿轮轮毂加厚 1 格紧贴机匣侧壁确保刚性连接
        if (isHub) {
          setSafe(g, gx - side, gearY + dy, gearZ + dz, PAL.brassDark, MAT_BRASS);
        }
      }
    }
    // 棘轮上方红铜止回棘爪
    fillLine(g, gx, gearY + 5, gearZ + 4, gx, gearY + 3, gearZ + 7, PAL.copperMid, MAT_BRASS);
  }
  // 右侧（+x）外展黄铜上弦摇臂与胡桃木摇把
  fillTube(
    g,
    [
      [cx + 6, gearY, gearZ],
      [cx + 7, gearY - 5, gearZ - 3],
      [cx + 10, gearY - 5, gearZ - 3],
    ],
    (seg, t) => (seg === 0 ? 1.05 : 1.2),
    (x, y, z, seg) => (seg === 1 ? PAL.walnutMid : PAL.brassBright),
    (x, y, z, seg) => (seg === 1 ? MAT_SOLID : MAT_BRASS)
  );

  // ---------------------------------------------------------------------------
  // 4. 弧弯弹簧钢双弩臂（x = 3..59, z = 48..65）与前端锻铁踏镫（z = 66..78）
  // ---------------------------------------------------------------------------
  // 弩头双层黄铜弓槽抱箍（z = 61..65）
  for (let z = 61; z <= 65; z += 1) {
    for (let y = 9; y <= 14; y += 1) {
      for (let dx = -4; dx <= 4; dx += 1) {
        if (y === 14 && Math.abs(dx) <= 1) continue; // 留出上膛箭槽
        setSafe(g, cx + dx, y, z, (z === 61 || z === 65) ? PAL.brassBright : PAL.brassDark, MAT_BRASS);
      }
    }
  }

  for (const side of [-1, 1]) {
    const limbPts = [];
    for (let k = 0; k <= 16; k += 1) {
      const t = k / 16;
      const lx = cx + side * (3 + t * 26);
      const ly = 12;
      // 强劲后掠反曲弹簧钢弩臂弧线
      const lz = 63 - Math.pow(t, 1.45) * 15;
      limbPts.push([lx, ly, lz]);
    }
    fillTube(
      g,
      limbPts,
      (seg, t) => {
        const u = (seg + t) / 16;
        return 2.0 - u * 0.75;
      },
      (x, y, z, seg, t) => {
        const u = (seg + t) / 16;
        if (u > 0.92) return PAL.brassHighlight; // 黄铜弓梢挂弦帽
        if (Math.abs(u - 0.5) < 0.05) return PAL.brassMid; // 中段黄铜防裂箍
        return y >= 13 ? PAL.steelBright : y <= 10 ? PAL.steelShadow : PAL.steelMid;
      },
      (x, y, z, seg, t) => {
        const u = (seg + t) / 16;
        return (u > 0.92 || Math.abs(u - 0.5) < 0.05) ? MAT_BRASS : MAT_FORGED;
      }
    );
  }

  // 前端锻铁 D 形脚踏镫（z = 66..78，方便脚踏上弦）
  fillTube(
    g,
    [
      [cx - 2, 10, 66],
      [cx - 6, 9, 71],
      [cx - 5, 8, 76],
      [cx, 8, 78],
      [cx + 5, 8, 76],
      [cx + 6, 9, 71],
      [cx + 2, 10, 66],
    ],
    1.1,
    (x, y, z) => (z >= 76 ? PAL.brassMid : y >= 10 ? PAL.steelBright : PAL.steelDark),
    (x, y, z) => (z >= 76 ? MAT_BRASS : MAT_FORGED)
  );

  // ---------------------------------------------------------------------------
  // 5. 紧绷绞合弓弦（双弓梢 -> 机匣挂弦槽）与上膛待发钢簇弩箭
  // ---------------------------------------------------------------------------
  fillLine(g, cx - 28, 12, 48, cx, 13, 34, (x, y, z) => ((x & 1) === 0 ? PAL.stringCream : PAL.steelMid), MAT_SILK);
  fillLine(g, cx + 28, 12, 48, cx, 13, 34, (x, y, z) => ((x & 1) === 0 ? PAL.stringCream : PAL.steelMid), MAT_SILK);

  // 箭槽中已上膛的钢簇弩箭（z = 35..70, y = 13..14）
  for (let z = 35; z <= 70; z += 1) {
    if (z >= 66) {
      // 菱形破甲精钢箭簇
      setSafe(g, cx, 13, z, PAL.steelBright, MAT_FORGED);
      if (z <= 68) {
        setSafe(g, cx - 1, 13, z, PAL.steelMid, MAT_FORGED);
        setSafe(g, cx + 1, 13, z, PAL.steelMid, MAT_FORGED);
      }
    } else {
      setSafe(g, cx, 13, z, z <= 39 ? PAL.fletchCrimson : PAL.boltShaft, z <= 39 ? MAT_FEATHER : MAT_SOLID);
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

function _w7CraftPaint(g, defaultPreset = 'metal') {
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

export const entryId = 'c9_wpn_brasswheel_repeating_crossbow';
