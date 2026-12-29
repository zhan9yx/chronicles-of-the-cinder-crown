/**
 * @file src/content/packs/weapons_tools/mh_monster_forged_gear/p4w_wep_mist_mantis_twinblades.js
 * Phase 4 Part B 便携武器精雕：雾螳双镰刃（c6_mhg_wep_mist_mantis_twinblades）
 * 1.75m 人类双持刃比例（单刃全长约 0.90m，两刃以深绿皮革束带与古铜扣锁环交叉固定成一体便携组，VS = 1/80m），无底座。
 * 结构包含：古铜尾环、深绿皮交叉缠绕握柄、雾镰螳螂前肢甲壳护手与锯齿倒刺、
 * 雾绿/青玉半透结晶锯齿镰刃（translucent_crystal）+ 锻钢内脊（metallic_forged）。
 */

import {
  MASTER,
  finish,
  grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export { MASTER };

const VS = 1 / 80; // 0.0125m/体素
const DEFAULT_ID = 'c6_mhg_wep_mist_mantis_twinblades';

// 实际占位外包尺寸（米）
const SIZE_M = Object.freeze([0.3875, 0.925, 0.1125]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: {
    tags: ['weapon', 'twinblades', 'melee', 'monster_forged', 'portable'],
    mounts: [
      { kind: 'display', at: [0, 0, 0], rotation: [0, 0, 0, 1], sizeM: SIZE_M },
      { kind: 'surface', at: [0, 0, 0], rotation: [0, 0, 0, 1], sizeM: SIZE_M },
    ],
  },
});

export const furnishingMeta = Object.freeze({
  category: 'weapon_tool',
  subcategory: 'twinblades',
  sizeM: SIZE_M,
  interactionSockets: [],
});

// 材质通道
const MAT_SOLID = 'fur';
const MAT_FORGED = 'forged_metal';
const MAT_BRASS = 'brass';
const MAT_CRYSTAL = 'glass';
const MAT_SCALE = 'scale';

// 22 阶雾绿青玉、螳螂甲壳、锻钢内脊、深绿鞍革与古铜色板（全整数 RGB）
const PAL = Object.freeze({
  // 雾绿/青玉半透结晶刃缘
  jadeDeep: 0x1b6e58,
  jadeMid: 0x38a382,
  jadeMist: 0x6cd4b0,
  jadeBright: 0xaef0d6,
  jadeEdge: 0xdffcf0,
  // 螳螂前肢几丁质甲壳
  chitinVoid: 0x172e24,
  chitinDark: 0x244736,
  chitinEmerald: 0x356b4f,
  chitinJade: 0x569672,
  chitinPale: 0x87bfa0,
  spineIvory: 0xd6e0cc,
  // 锻钢内脊与加固包边
  steelShadow: 0x2a3238,
  steelDark: 0x414d54,
  steelMid: 0x6b7c85,
  steelBright: 0xa6b9c2,
  // 深绿皮缠握柄与交叉锁带
  leatherDeep: 0x17261c,
  leatherGreen: 0x27402e,
  leatherMoss: 0x3d6146,
  leatherStitch: 0x638564,
  // 古铜尾环与锁扣五金
  bronzeDark: 0x6e4f28,
  bronzeMid: 0xa67c3c,
  brassBright: 0xd9b15f,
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

/**
 * 构建单把雾螳镰刃并按交叉倾角映射到主网格。
 * side = -1（左倾前叠）或 +1（右倾后叠）。
 * 局部坐标：u 沿柄至镰尖（0..72，即 0.90m），v 为刃面宽度（+v 指向内凹收割刃口，-v 指向外侧甲壳脊），w 为厚度。
 */
function buildSingleMantisBlade(g, cx, cyPivot, cz, side) {
  const theta = side * 0.36; // 约 20.6 度对称交叉角
  const cosT = Math.cos(theta);
  const sinT = Math.sin(theta);
  const uPivot = 22;
  const zOffset = side * 2.1;

  // 局部坐标 -> 网格坐标；两刃弧面呈镜像外展，内凹收割刃相向/外展协调
  const toGrid = (u, v, w) => {
    const du = u - uPivot;
    // side = -1 时刃弯向左侧（-x），side = +1 时刃弯向右侧（+x）
    const lv = -side * v;
    const gx = cx + du * sinT + lv * cosT;
    const gy = cyPivot + du * cosT - lv * sinT;
    const gz = cz + zOffset + w;
    return [gx, gy, gz];
  };

  const setLocal = (u, v, w, col, mat = MAT_SOLID) => {
    const [gx, gy, gz] = toGrid(u, v, w);
    setSafe(g, gx, gy, gz, col, mat);
  };

  // 1. 古铜尾环（u = 0..6，空心圆环，最低点贴近 y = 0）
  for (let a = 0; a < 32; a += 1) {
    const ang = (a / 32) * Math.PI * 2;
    const ru = 3.0 + Math.cos(ang) * 2.6;
    const rv = Math.sin(ang) * 2.6;
    for (let dr = -0.8; dr <= 0.8; dr += 0.8) {
      for (let dw = -1; dw <= 1; dw += 1) {
        const col = Math.abs(dw) === 1 ? PAL.bronzeDark : a % 4 === 0 ? PAL.brassBright : PAL.bronzeMid;
        setLocal(ru + Math.cos(ang) * dr, rv + Math.sin(ang) * dr, dw, col, MAT_BRASS);
      }
    }
  }
  // 尾环连接颈套（u = 5..7）
  for (let u = 5; u <= 7; u += 0.5) {
    for (let v = -2; v <= 2; v += 0.5) {
      for (let w = -1.5; w <= 1.5; w += 0.5) {
        if (v * v + w * w <= 4.2) {
          setLocal(u, v, w, u < 6 ? PAL.brassBright : PAL.bronzeDark, MAT_BRASS);
        }
      }
    }
  }

  // 2. 深绿皮革交叉缠绕握柄（u = 7..23）
  for (let u = 7; u <= 23; u += 0.5) {
    const isFerrule = u <= 8.5 || u >= 21.5;
    const rvMax = isFerrule ? 2.2 : 1.75;
    const rwMax = isFerrule ? 1.8 : 1.45;
    for (let v = -2.5; v <= 2.5; v += 0.5) {
      for (let w = -2; w <= 2; w += 0.5) {
        const norm = (v * v) / (rvMax * rvMax) + (w * w) / (rwMax * rwMax);
        if (norm > 1.05) continue;
        if (isFerrule) {
          const col = Math.abs(v) > 1.3 ? PAL.brassBright : PAL.bronzeMid;
          setLocal(u, v, w, col, MAT_BRASS);
        } else {
          const bandA = Math.round(u + v + w) % 4 === 0;
          const bandB = Math.round(u - v + w + 20) % 4 === 0;
          const col = bandA && bandB
            ? PAL.leatherStitch
            : bandA
            ? PAL.leatherMoss
            : bandB
            ? PAL.leatherGreen
            : PAL.leatherDeep;
          setLocal(u, v, w, col, MAT_SOLID);
        }
      }
    }
  }

  // 3. 螳螂前肢甲壳护手与肘侧锯齿倒刺（u = 22..32）
  // 护手主体甲壳（包覆握柄上端并向外侧 -v 拱出）
  for (let u = 22; u <= 31; u += 0.5) {
    const t = (u - 22) / 9;
    const vMin = -6.5 * Math.sin(t * Math.PI) - 2.2;
    const vMax = 3.2 * Math.sin(t * Math.PI) + 1.8;
    for (let v = vMin; v <= vMax; v += 0.5) {
      const halfW = v < -2 ? 2.1 : 1.8;
      for (let w = -halfW; w <= halfW; w += 0.5) {
        const edge = v <= vMin + 1.0 || v >= vMax - 0.8;
        const col = edge
          ? PAL.chitinPale
          : Math.abs(w) >= halfW - 0.5
          ? PAL.chitinEmerald
          : PAL.chitinDark;
        setLocal(u, v, w, col, MAT_SCALE);
      }
    }
  }
  // 护手外侧三根螳螂肘刺倒刺（向后下方斜伸）
  for (let i = 0; i < 3; i += 1) {
    const bu = 24 + i * 2.8;
    const bv = -4.5 - i * 0.6;
    const p0 = toGrid(bu, bv, 0);
    const p1 = toGrid(bu - 3.5, bv - 4.2, 0);
    fillTube(
      g,
      [p0, p1],
      (seg, t) => 1.15 - t * 0.65,
      (x, y, z, seg, t) => (t > 0.55 ? PAL.spineIvory : t > 0.25 ? PAL.chitinJade : PAL.chitinDark),
      MAT_SCALE
    );
  }

  // 4. 雾绿/青玉锯齿镰刃（u = 27..72，锻钢内脊 + 半透青玉刃缘 + 7 枚内弧锯齿）
  // 镰刃中心曲线：中段略向外拱（-v），上段向内弯钩成镰尖（+v）
  const spineCenterV = (u) => {
    const t = (u - 27) / 45;
    if (t < 0.55) {
      return -2.5 * Math.sin((t / 0.55) * Math.PI * 0.85);
    }
    const k = (t - 0.55) / 0.45;
    return -1.1 + Math.pow(k, 1.55) * 14.5;
  };

  const bladeWidthAt = (u) => {
    const t = (u - 27) / 45;
    if (t < 0.15) return 5.2 + (t / 0.15) * 2.2;
    if (t < 0.72) return 7.4 - ((t - 0.15) / 0.57) * 1.4;
    return Math.max(1.2, 6.0 * (1 - (t - 0.72) / 0.28));
  };

  for (let u = 27; u <= 72; u += 0.5) {
    const cv = spineCenterV(u);
    const bw = bladeWidthAt(u);
    const vSpine = cv - bw * 0.48; // 外侧甲壳与锻钢脊
    const vEdge = cv + bw * 0.52;  // 内弧青玉收割刃口

    for (let v = vSpine; v <= vEdge; v += 0.5) {
      const frac = (v - vSpine) / Math.max(0.5, vEdge - vSpine); // 0 = 外脊, 1 = 内刃锋
      const maxW = frac > 0.82 ? 0.5 : frac > 0.55 ? 1.1 : 1.7;
      for (let w = -maxW; w <= maxW; w += 0.5) {
        if (frac < 0.22) {
          // 最外缘螳螂甲壳背棱
          const cCol = Math.round(u) % 4 === 0 ? PAL.chitinVoid : frac < 0.1 ? PAL.chitinJade : PAL.chitinEmerald;
          setLocal(u, v, w, cCol, MAT_SCALE);
        } else if (frac < 0.56) {
          // 中段锻钢加固内脊（forged_metal）
          const sCol =
            frac < 0.32
              ? PAL.steelDark
              : frac < 0.46
              ? PAL.steelMid
              : PAL.steelBright;
          setLocal(u, v, w, sCol, MAT_FORGED);
        } else {
          // 内弧雾绿/青玉半透结晶刃缘（glass）
          let jCol = PAL.jadeMid;
          if (frac > 0.9) {
            jCol = PAL.jadeEdge;
          } else if (frac > 0.78) {
            jCol = PAL.jadeBright;
          } else if (frac > 0.66) {
            jCol = PAL.jadeMist;
          } else {
            jCol = PAL.jadeDeep;
          }
          setLocal(u, v, w, jCol, MAT_CRYSTAL);
        }
      }
    }
  }

  // 内凹镰刃 7 枚向后斜掠的螳螂锯齿倒牙（u = 33..63）
  for (let su = 33; su <= 63; su += 5) {
    const cv = spineCenterV(su);
    const bw = bladeWidthAt(su);
    const vEdge = cv + bw * 0.52;
    const pRoot = toGrid(su, vEdge - 0.8, 0);
    const pTip = toGrid(su - 2.2, vEdge + 3.0, 0);
    fillTube(
      g,
      [pRoot, pTip],
      (seg, t) => 0.95 - t * 0.55,
      (x, y, z, seg, t) => (t > 0.55 ? PAL.jadeEdge : t > 0.25 ? PAL.jadeBright : PAL.jadeMist),
      MAT_CRYSTAL
    );
  }
}

export function build(idOrCtx = {}, maybeCtx) {
  const isId = typeof idOrCtx === 'string';
  const entryId = isId ? idOrCtx : (idOrCtx?.id || DEFAULT_ID);
  const ctx = (isId ? maybeCtx : idOrCtx) || {};
  const lodLevel = ctx.lodLevel ?? ctx.lod ?? 0;

  // 网格尺寸：X=68 (0.85m), Y=82 (1.025m), Z=20 (0.25m)
  const g = grid(68, 82, 20, VS);
  g.materialKeys = ['scale'];
  g._matIndexByKey = new Map([['scale', 1]]);
  _w7CraftPaint(g, 'scale');
  const cx = 34;
  const cyPivot = 21.5; // 令交叉两刃的古铜尾环下沿正好贴合 y = 0
  const cz = 10;

  // 构建左右两把交叉成组的雾螳镰刃
  buildSingleMantisBlade(g, cx, cyPivot, cz, -1);
  buildSingleMantisBlade(g, cx, cyPivot, cz, 1);

  // ---------------------------------------------------------------------------
  // 5. 交叉点深绿皮革束带与古铜扣锁环（将双刃物理固定为一体便携组，零孤立体素）
  // ---------------------------------------------------------------------------
  for (let y = 18; y <= 25; y += 1) {
    for (let dx = -4; dx <= 4; dx += 1) {
      for (let dz = -4; dz <= 4; dz += 1) {
        const r2 = (dx * dx) / 16 + (dz * dz) / 16;
        if (r2 > 1.05 || r2 < 0.35) continue;
        const onBuckle = Math.abs(dx) <= 1 && Math.abs(y - 21.5) <= 1.6 && Math.abs(dz) >= 3;
        const onEdge = y === 18 || y === 25;
        if (onBuckle) {
          setSafe(g, cx + dx, y, cz + dz, Math.abs(dx) === 0 ? PAL.brassBright : PAL.bronzeMid, MAT_BRASS);
        } else if (onEdge) {
          setSafe(g, cx + dx, y, cz + dz, PAL.bronzeDark, MAT_BRASS);
        } else {
          const lCol = ((dx + y) & 1) === 0 ? PAL.leatherGreen : PAL.leatherDeep;
          setSafe(g, cx + dx, y, cz + dz, lCol, MAT_SOLID);
        }
      }
    }
  }
  // 中心实心皮革垫块确保前后两刃在交叉点绝对连通
  for (let y = 19; y <= 24; y += 1) {
    for (let dx = -2; dx <= 2; dx += 1) {
      for (let dz = -2; dz <= 2; dz += 1) {
        setSafe(g, cx + dx, y, cz + dz, PAL.leatherDeep, MAT_SOLID);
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

export const entryId = 'c6_mhg_wep_mist_mantis_twinblades';
