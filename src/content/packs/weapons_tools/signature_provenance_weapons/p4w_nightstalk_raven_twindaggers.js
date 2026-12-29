/**
 * @file src/content/packs/weapons_tools/signature_provenance_weapons/p4w_nightstalk_raven_twindaggers.js
 * Phase 4 Part B 便携武器精雕：夜行乌双匕（c9_wpn_nightstalk_raven_twindaggers）
 * 1.75m 人类双持潜行短匕比例（主匕长约 0.48m、破剑副匕长约 0.45m，VS = 1/160m），纯便携无底座/无陈列台。
 * 两把匕首以自然交叠的 X 形平放于地面（主匕平贴 y=0，副匕柄首着地并刚性斜搭于主匕刃身之上，整体实心 6-连通无悬空）：
 * 主匕为微曲消光乌钢劈削刃配鸦喙柄首、鹿角暗紫皮绳握柄与鸦羽紫晶护手；
 * 副匕为四道深锁刃卡口的破剑格挡匕，同配鸦爪柄首、鹿角暗紫缠柄与不对称格挡护手。
 */

import {
  MASTER,
  finish,
  grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export { MASTER };

const VS = 1 / 160; // 0.00625m/体素
const DEFAULT_ID = 'c9_wpn_nightstalk_raven_twindaggers';

// 实际占位外包尺寸（米）
const SIZE_M = Object.freeze([0.4188, 0.0688, 0.2125]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: {
    tags: ['weapon', 'dagger', 'twin_daggers', 'swordbreaker', 'melee', 'provenance', 'portable'],
    mounts: [
      { kind: 'display', at: [0, 0, 0], rotation: [0, 0, 0, 1], sizeM: SIZE_M },
      { kind: 'surface', at: [0, 0, 0], rotation: [0, 0, 0, 1], sizeM: SIZE_M },
      { kind: 'cargo', at: [0, 0, 0], rotation: [0, 0, 0, 1], sizeM: SIZE_M },
    ],
  },
});

export const furnishingMeta = Object.freeze({
  category: 'weapon_tool',
  subcategory: 'twin_daggers',
  sizeM: SIZE_M,
  interactionSockets: [],
});

// 材质通道
const MAT_ANTLER = 'plaster';
const MAT_CORD = 'fur';
const MAT_FEATHER = 'feather';
const MAT_STEEL = 'forged_metal';
const MAT_VIOLET_METAL = 'iron';
const MAT_GLASS = 'glass';
const MAT_RUNE = 'emissive_rune';

// 19 阶消光乌钢、雪银利刃、暗紫精铁、紫晶鸦眼、白鹿角与暗紫消音皮绳色板（全整数 RGB）
const PAL = Object.freeze({
  // 消光乌钢与寒银刃口（forged_metal）
  edgeBright: 0xe3eaf7,
  edgeSilver: 0xb8c0d4,
  ravenLight: 0x6e7487,
  ravenMid: 0x3b3e4d,
  ravenDark: 0x252834,
  ravenDeep: 0x161820,
  // 暗紫镀黑护手钢（iron）
  violetMetalBright: 0x9c8cad,
  violetMetalMid: 0x736482,
  violetMetalDeep: 0x453b52,
  // 紫晶鸦眼宝石与符光（glass / emissive_rune）
  amethystDeep: 0x521d80,
  amethystMid: 0x863cc9,
  amethystBright: 0xb86eff,
  amethystGlow: 0xe0b3ff,
  // 白鹿角贴片握柄
  antlerBright: 0xebe3d0,
  antlerMid: 0xd1c7b0,
  antlerShadow: 0xa1967f,
  // 暗紫消音皮绳缠柄
  cordLight: 0x683c70,
  cordMid: 0x4a2852,
  cordDark: 0x28132e,
});

function setV(g, x, y, z, color, mat = MAT_STEEL) {
  const ix = Math.round(x);
  const iy = Math.round(y);
  const iz = Math.round(z);
  if (ix < 0 || ix >= g.dimX || iy < 0 || iy >= g.dimY || iz < 0 || iz >= g.dimZ) return;
  g.set(ix, iy, iz, color, mat);
}

/**
 * 将局部匕首坐标 (s 沿刃身, w 沿刃宽, h 沿厚度) 变换到世界网格 (x, y, z) 并写入体素。
 * 采用密集采样（0.5 步进或对局部包围盒反向采样）以避免旋转空洞。
 */
function rasterizeDagger(g, cfg, evalLocal) {
  const { ox, oz, angleRad, yBaseFn, sMin, sMax, wMin, wMax, hMin, hMax } = cfg;
  const ca = Math.cos(angleRad);
  const sa = Math.sin(angleRad);

  // 计算该匕首在世界网格中的保守包围盒
  let minX = Infinity;
  let maxX = -Infinity;
  let minZ = Infinity;
  let maxZ = -Infinity;
  for (const s of [sMin, sMax]) {
    for (const w of [wMin, wMax]) {
      const wx = ox + s * ca - w * sa;
      const wz = oz + s * sa + w * ca;
      if (wx < minX) minX = wx;
      if (wx > maxX) maxX = wx;
      if (wz < minZ) minZ = wz;
      if (wz > maxZ) maxZ = wz;
    }
  }

  const x0 = Math.max(0, Math.floor(minX) - 1);
  const x1 = Math.min(g.dimX - 1, Math.ceil(maxX) + 1);
  const z0 = Math.max(0, Math.floor(minZ) - 1);
  const z1 = Math.min(g.dimZ - 1, Math.ceil(maxZ) + 1);

  for (let x = x0; x <= x1; x += 1) {
    for (let z = z0; z <= z1; z += 1) {
      const dx = x - ox;
      const dz = z - oz;
      // 反向旋转至匕首局部 (s, w)
      const s = dx * ca + dz * sa;
      const w = -dx * sa + dz * ca;
      if (s < sMin - 0.5 || s > sMax + 0.5 || w < wMin - 0.5 || w > wMax + 0.5) continue;

      const yCenter = yBaseFn(s);
      const y0 = Math.max(0, Math.floor(yCenter + hMin) - 1);
      const y1 = Math.min(g.dimY - 1, Math.ceil(yCenter + hMax) + 1);

      for (let y = y0; y <= y1; y += 1) {
        const h = y - yCenter;
        if (h < hMin - 0.5 || h > hMax + 0.5) continue;
        const hit = evalLocal(s, w, h);
        if (hit) {
          setV(g, x, y, z, hit[0], hit[1]);
        }
      }
    }
  }
}

/**
 * 公共握柄与护手底座评估（用于双匕，保证风格统一且各具细节）。
 * s: 轴向位置（柄尾在负端，刃尖在正端），w: 宽度方向，h: 厚度方向。
 */
function evalCommonHilt(s, w, h, isBreaker) {
  // 1. 鸦喙 / 鸦爪配重柄首（s = -35..-27）
  if (s >= -35 && s <= -27) {
    const u = (s + 35) / 8; // 0 在尾端，1 接握柄
    // 主匕带向 -w 弯钩的鸦喙尾饰；副匕为八棱鸦爪尾锤
    const wShift = !isBreaker ? -Math.pow(1 - u, 1.5) * 2.2 : 0;
    const rw = 2.6 + Math.sin(u * Math.PI) * 1.4;
    const rh = 2.4 + Math.sin(u * Math.PI) * 1.1;
    const dw = (w - wShift) / rw;
    const dh = h / rh;
    if (dw * dw + dh * dh <= 1.02) {
      // 上下双面嵌小颗紫晶
      if (Math.abs(s + 31) <= 1.4 && Math.abs(w - wShift) <= 1.2 && Math.abs(h) >= rh - 0.85) {
        return Math.abs(s + 31) <= 0.6 && Math.abs(w - wShift) <= 0.6
          ? [PAL.amethystGlow, MAT_RUNE]
          : [PAL.amethystMid, MAT_GLASS];
      }
      if (isBreaker && Math.abs(w) >= rw - 0.8 && Math.abs(s + 31) <= 1.5) {
        return [PAL.antlerMid, MAT_ANTLER];
      }
      return Math.abs(h) > rh * 0.72
        ? [PAL.violetMetalBright, MAT_VIOLET_METAL]
        : [PAL.violetMetalDeep, MAT_VIOLET_METAL];
    }
    return null;
  }

  // 2. 白鹿角贴片与暗紫消音皮绳缠绕握柄（s = -27..-10）
  if (s > -27 && s < -10) {
    const u = (s + 27) / 17; // 0..1
    const swell = Math.sin(u * Math.PI) * 0.6;
    const rw = 2.7 + swell;
    const rh = 2.2 + swell * 0.5;
    const dw = w / rw;
    const dh = h / rh;
    if (dw * dw + dh * dh <= 1.02) {
      // 两端暗紫精铁收口箍
      if (s <= -25.2 || s >= -11.8) {
        return [Math.abs(h) > 1.4 ? PAL.violetMetalBright : PAL.violetMetalMid, MAT_VIOLET_METAL];
      }
      // 握柄中段：暗紫皮绳交叉斜缠，露出的菱窗为白鹿角贴片
      const wrap1 = ((Math.round(s * 0.9 + w * 0.9) % 5) + 5) % 5;
      const wrap2 = ((Math.round(s * 0.9 - w * 0.9) % 5) + 5) % 5;
      if (wrap1 === 0 || wrap2 === 0) {
        return [PAL.cordDark, MAT_CORD];
      }
      if (wrap1 === 1 || wrap2 === 1) {
        return [Math.abs(h) > 1.2 ? PAL.cordLight : PAL.cordMid, MAT_CORD];
      }
      // 露出温润鹿角贴片
      if (Math.abs(h) > 1.4) return [PAL.antlerBright, MAT_ANTLER];
      return Math.abs(w) > 1.8 ? [PAL.antlerShadow, MAT_ANTLER] : [PAL.antlerMid, MAT_ANTLER];
    }
    return null;
  }

  // 3. 鸦羽展翼暗紫钢护手（s = -10..-3）
  if (s >= -10 && s <= -3) {
    // 翼展沿 w 方向：主匕对称微前掠鸦羽双翼；副匕外侧带格挡钩翼
    const wAbs = Math.abs(w);
    const wingSpan = isBreaker ? (w > 0 ? 10.2 : 8.2) : 9.4;
    if (wAbs <= wingSpan) {
      // 护手随 |w| 向前掠出弧线（s 增大）
      const sweepS = -7.0 + Math.pow(wAbs / wingSpan, 1.35) * (isBreaker && w > 0 ? 3.8 : 2.6);
      const halfS = 2.6 - (wAbs / wingSpan) * 1.4;
      const halfH = 3.2 - (wAbs / wingSpan) * 1.6;
      const ds = (s - sweepS) / Math.max(0.8, halfS);
      const dh = h / Math.max(0.8, halfH);
      if (ds * ds + dh * dh <= 1.05) {
        // 中央紫晶鸦眼徽记（上下双面）
        if (wAbs <= 2.2 && Math.abs(s + 6.8) <= 1.8 && Math.abs(h) >= halfH - 0.9) {
          const rGem = Math.hypot(w * 0.9, (s + 6.8) * 1.1);
          if (rGem <= 0.85) return [PAL.amethystGlow, MAT_RUNE];
          if (rGem <= 1.55) return [PAL.amethystBright, MAT_RUNE];
          if (rGem <= 2.2) return [PAL.amethystMid, MAT_GLASS];
          return [PAL.amethystDeep, MAT_GLASS];
        }
        // 鸦羽棱脊细节
        const featherRib = Math.abs((wAbs * 0.7) % 2 - 1) < 0.35;
        if (wAbs > wingSpan - 1.5) return [PAL.violetMetalBright, MAT_VIOLET_METAL];
        if (featherRib && Math.abs(h) >= halfH - 0.8) return [PAL.violetMetalBright, MAT_FEATHER];
        return Math.abs(h) > halfH * 0.55
          ? [PAL.violetMetalMid, MAT_VIOLET_METAL]
          : [PAL.violetMetalDeep, MAT_VIOLET_METAL];
      }
    }
    return null;
  }

  return null;
}

/**
 * 评估主匕（微曲消光鸦羽劈削刃，s = -35..+40）。
 */
function evalSlasherDagger(s, w, h) {
  const hilt = evalCommonHilt(s, w, h, false);
  if (hilt) return hilt;

  // 刃身（s = -5..+40，与护手重叠 2 格确保实心 6-连通）
  if (s >= -5 && s <= 40) {
    const t = Math.max(0, (s + 5) / 45); // 0 在护手根部，1 在锋尖
    // 优雅微曲鸦羽弧线（刃身向 +w 弧展，刃尖锐收）
    const curveW = Math.pow(t, 1.75) * 4.2;
    const halfW = t < 0.72
      ? 4.4 - t * 0.65
      : 3.93 * Math.pow((1 - t) / 0.28, 1.15);
    if (halfW < 0.35) return null;

    const lw = w - curveW;
    if (Math.abs(lw) > halfW + 0.15) return null;

    // 单刃削峰截面：-lw 侧为锐利寒银刃口（薄至 h=0），+lw 侧为厚实消光鸦背（半厚 1.8）
    const edgeFrac = (lw + halfW) / (2 * halfW); // 0 = 刃口，1 = 刀背
    let maxH;
    if (edgeFrac < 0.18) {
      maxH = 0.55;
    } else if (edgeFrac < 0.45) {
      maxH = 1.15;
    } else if (edgeFrac < 0.78) {
      // 血槽段内凹微收
      const inFuller = t > 0.08 && t < 0.72 && edgeFrac > 0.52 && edgeFrac < 0.68;
      maxH = inFuller ? 1.1 : 1.75;
    } else {
      maxH = 1.45 * (1 - 0.35 * t);
    }

    if (Math.abs(h) > maxH) return null;

    // 配色：刃口亮银，刃坡灰银，刃腹消光乌黑，血槽暗紫铁光
    if (edgeFrac < 0.15 || t > 0.93) {
      return [PAL.edgeBright, MAT_STEEL];
    }
    if (edgeFrac < 0.32) {
      return [PAL.edgeSilver, MAT_STEEL];
    }
    if (t > 0.08 && t < 0.72 && edgeFrac > 0.52 && edgeFrac < 0.68 && Math.abs(h) >= 0.85) {
      return [((Math.round(s) & 3) === 0) ? PAL.violetMetalMid : PAL.ravenDeep, MAT_VIOLET_METAL];
    }
    if (edgeFrac > 0.84) {
      return [PAL.ravenLight, MAT_STEEL];
    }
    return (((Math.round(s) >> 2) & 1) === 0)
      ? [PAL.ravenMid, MAT_STEEL]
      : [PAL.ravenDark, MAT_STEEL];
  }

  return null;
}

/**
 * 评估副匕（四道深锁刃卡口破剑格挡匕，s = -35..+37）。
 */
function evalSwordbreakerDagger(s, w, h) {
  const hilt = evalCommonHilt(s, w, h, true);
  if (hilt) return hilt;

  // 刃身（s = -5..+37）
  if (s >= -5 && s <= 37) {
    const t = Math.max(0, (s + 5) / 42);
    const halfW = t < 0.78
      ? 4.6 - t * 0.55
      : 4.17 * Math.pow((1 - t) / 0.22, 1.15);
    if (halfW < 0.35) return null;

    // +w 侧雕刻四道清晰的破剑卡刃深缺口（梳齿式锁锋口）
    const inNotch =
      (s >= 5.5 && s <= 8.5) ||
      (s >= 12.5 && s <= 15.5) ||
      (s >= 19.5 && s <= 22.5) ||
      (s >= 26.5 && s <= 29.0);
    const wMaxLocal = inNotch ? Math.max(0.2, halfW - 3.3) : halfW;

    if (w < -halfW - 0.15 || w > wMaxLocal + 0.15) return null;

    // 横截面：-w 侧薄刃，中腹厚实破剑钢骨（半厚 1.85），+w 侧卡齿棱角分明
    const edgeFrac = (w + halfW) / (2 * halfW);
    let maxH;
    if (edgeFrac < 0.18) {
      maxH = 0.55;
    } else if (edgeFrac < 0.42) {
      maxH = 1.25;
    } else {
      maxH = inNotch ? 1.5 : 1.85 * (1 - 0.25 * t);
    }

    if (Math.abs(h) > maxH) return null;

    if (edgeFrac < 0.16 || t > 0.92) {
      return [PAL.edgeBright, MAT_STEEL];
    }
    if (edgeFrac < 0.32) {
      return [PAL.edgeSilver, MAT_STEEL];
    }
    // 梳齿卡刃尖端高亮暗紫钢
    if (!inNotch && w > halfW - 1.2 && s >= 2 && s <= 31) {
      return [PAL.violetMetalBright, MAT_VIOLET_METAL];
    }
    // 卡槽根部深黑消光钢
    if (inNotch && w > wMaxLocal - 1.0) {
      return [PAL.ravenDeep, MAT_STEEL];
    }
    if (Math.abs(w) <= 1.0 && Math.abs(h) >= maxH - 0.65) {
      return [PAL.ravenLight, MAT_STEEL];
    }
    return (((Math.round(s) >> 2) & 1) === 0)
      ? [PAL.ravenDark, MAT_STEEL]
      : [PAL.ravenMid, MAT_STEEL];
  }

  return null;
}

export function build(idOrCtx = {}, maybeCtx) {
  const entryId = typeof idOrCtx === 'string' && idOrCtx ? idOrCtx : DEFAULT_ID;
  const ctx = typeof idOrCtx === 'string' ? (maybeCtx || {}) : (idOrCtx || {});

  const g = grid(80, 20, 48, VS);
  g.materialKeys = [MAT_STEEL];
  g._matIndexByKey = new Map([[MAT_STEEL, 1]]);
  _w7CraftPaint(g, 'metal');
  const cx = 39;
  const cz = 24;

  // 1. 主匕（微曲消光劈削刃）：平放于地面 y = 0（护手下沿贴地），沿 +21° 方向舒展
  rasterizeDagger(
    g,
    {
      ox: cx,
      oz: cz,
      angleRad: (21 * Math.PI) / 180,
      yBaseFn: () => 3.2,
      sMin: -35,
      sMax: 40,
      wMin: -10.5,
      wMax: 10.5,
      hMin: -3.5,
      hMax: 3.5,
    },
    evalSlasherDagger
  );

  // 2. 副匕（四卡口破剑匕）：沿 -21° 方向交叠于主匕之上
  //    柄尾(s=-35)在 y=3.2 处贴地，中段(s=0)在 y=6.2 处实心轻搭主匕刃身，保持完全刚性直刃
  rasterizeDagger(
    g,
    {
      ox: cx + 1.5,
      oz: cz,
      angleRad: (-21 * Math.PI) / 180,
      yBaseFn: (s) => 6.2 + (s / 35) * 3.0,
      sMin: -35,
      sMax: 37,
      wMin: -10.5,
      wMax: 11.0,
      hMin: -3.5,
      hMax: 3.5,
    },
    evalSwordbreakerDagger
  );

  // 清除任何非 6-连通悬空残件，确保双匕整体实心落地
  g.pruneFloatingVoxels({ policy: 'ground' });

  return finish(entryId, g, ctx, {
    atomicSpec,
    furnishingMeta,
  });
}

export default build;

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

export const entryId = 'c9_wpn_nightstalk_raven_twindaggers';
