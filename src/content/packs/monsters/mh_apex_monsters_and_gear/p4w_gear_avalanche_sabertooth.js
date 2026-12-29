/**
 * @file src/content/packs/monsters/mh_apex_monsters_and_gear/p4w_gear_avalanche_sabertooth.js
 * Phase 4 Part B 便携武器精雕：雪崩剑齿虎霸主装备-寒牙双刺刃（c7_apex_gear_avalanche_sabertooth）
 * 1.75m 人类双持反握刺刃比例（单刃全长约 0.80m，双刃以雪原兽皮束带、白毛护箍与寒铁扣锁交叉固定为一体便携组，VS = 1/80m），无底座/陈列台。
 * 结构包含：寒铁爪首与冰晶尾核、冻原暗蓝兽皮银线缠绕反握柄与白毛虎鬃护腕箍、
 * 掠食者颚骨形寒铁刀格（metallic_forged）、弧弯象牙霜齿主刃（附中空冰髓血槽 emissive_rune 与半透冰晶棱 translucent_crystal）。
 */

import {
  MASTER,
  finish,
  grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export { MASTER };

const VS = 1 / 80; // 0.0125m/体素
const DEFAULT_ID = 'c7_apex_gear_avalanche_sabertooth';

// 实际占位外包尺寸（米）
const SIZE_M = Object.freeze([0.2375, 0.8, 0.125]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: {
    tags: ['weapon', 'twinblades', 'dagger', 'melee', 'monster_forged', 'portable'],
    mounts: [
      { kind: 'display', at: [0, 0, 0], rotation: [0, 0, 0, 1], sizeM: SIZE_M },
      { kind: 'surface', at: [0, 0, 0], rotation: [0, 0, 0, 1], sizeM: SIZE_M },
    ],
  },
});

export const furnishingMeta = Object.freeze({
  category: 'weapon_tool',
  subcategory: 'twin_frost_daggers',
  sizeM: SIZE_M,
  interactionSockets: [],
});

// 材质通道
const MAT_SOLID = 'fur';
const MAT_FANG = 'plaster';
const MAT_FORGED = 'forged_metal';
const MAT_CRYSTAL = 'ice';
const MAT_RUNE = 'emissive_rune';

// 22 阶剑齿象牙、雪白虎鬃、寒铁颚格、冰髓血槽、半透冰晶与冻原兽皮色板（全整数 RGB）
const PAL = Object.freeze({
  // 剑齿虎寒霜象牙刃体
  fangRoot: 0x8f9ba8,
  fangMid: 0xc2ced9,
  fangIvory: 0xe3ecf2,
  fangSnow: 0xf4f9fc,
  // 寒铁颚格与内弧锋刃（metallic_forged）
  steelShadow: 0x1e2836,
  steelDark: 0x334155,
  steelMid: 0x5c728a,
  steelBright: 0x9ab3c9,
  edgeFrost: 0xdff2ff,
  amberGold: 0xc48b3b,
  // 半透冰晶棱与尾核（translucent_crystal）
  iceDeep: 0x0e6b9e,
  iceMid: 0x38a8e0,
  iceBright: 0x99e4ff,
  // 中空冰髓血槽（emissive_rune）
  runeCore: 0x1ec8ff,
  runeBright: 0xb5f5ff,
  // 雪崩剑齿虎白毛护箍
  furShadow: 0x9eb0c2,
  furSilver: 0xc9d7e3,
  furWhite: 0xedf4fa,
  // 冻原暗蓝兽皮缠柄与交叉锁带
  hideCharcoal: 0x1c222b,
  hideSlate: 0x2d3a4a,
  hideBlue: 0x41566e,
  cordSilver: 0xaec4d6,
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
 * 构建单把寒牙刺刃（u = 0..64，约 0.80m），按对称交叉倾角映射到主网格。
 */
function buildSingleFrostFang(g, cx, cyPivot, cz, side) {
  const theta = side * 0.34; // 约 19.5 度对称交叉角
  const cosT = Math.cos(theta);
  const sinT = Math.sin(theta);
  const uPivot = 19;
  const zOffset = side * 2.0;

  const toGrid = (u, v, w) => {
    const du = u - uPivot;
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

  // 1. 寒铁爪首与冰晶尾核（u = 0..5，底尖贴合 y = 0）
  for (let u = 0; u <= 5; u += 0.5) {
    const r = u < 2.5 ? 0.9 + u * 0.75 : 2.8 - (u - 2.5) * 0.32;
    for (let v = -3; v <= 3; v += 0.5) {
      for (let w = -3; w <= 3; w += 0.5) {
        const d = Math.hypot(v, w);
        if (d > r + 0.1) continue;
        const isCrystal = u >= 1.5 && u <= 3.5 && Math.abs(v) <= 1.2 && Math.abs(w) <= 1.2;
        if (isCrystal) {
          setLocal(u, v, w, u < 2.5 ? PAL.iceBright : PAL.iceMid, MAT_CRYSTAL);
        } else {
          const col = u < 1 ? PAL.steelBright : d > r - 0.8 ? PAL.steelMid : PAL.steelDark;
          setLocal(u, v, w, col, MAT_FORGED);
        }
      }
    }
  }

  // 2. 冻原暗蓝兽皮银线缠绕反握柄（u = 5..17）+ 白毛虎鬃护腕箍（u = 16..20）
  for (let u = 5; u <= 20; u += 0.5) {
    const inFur = u >= 16;
    const rvMax = inFur ? 2.75 : 1.85;
    const rwMax = inFur ? 2.35 : 1.55;
    for (let v = -3; v <= 3; v += 0.5) {
      for (let w = -3; w <= 3; w += 0.5) {
        const norm = (v * v) / (rvMax * rvMax) + (w * w) / (rwMax * rwMax);
        const jitter = inFur ? (((Math.round(u) * 3 + Math.round(v) * 5) & 3) * 0.08) : 0;
        if (norm > 1.05 + jitter) continue;
        if (inFur) {
          const fCol = norm > 0.65 ? (Math.round(u + v) % 2 === 0 ? PAL.furWhite : PAL.furSilver) : PAL.furShadow;
          setLocal(u, v, w, fCol, MAT_SOLID);
        } else {
          const cordA = Math.round(u + v + w) % 4 === 0;
          const cordB = Math.round(u - v + w + 20) % 4 === 0;
          const hCol = cordA && cordB
            ? PAL.cordSilver
            : cordA
            ? PAL.hideBlue
            : cordB
            ? PAL.hideSlate
            : PAL.hideCharcoal;
          setLocal(u, v, w, hCol, MAT_SOLID);
        }
      }
    }
  }

  // 3. 掠食者颚骨形寒铁刀格（u = 19..26，双侧颚颊护翼 + 琥珀金铆钉 + 中央冰髓核心）
  for (let u = 19; u <= 26; u += 0.5) {
    const t = (u - 19) / 7;
    const vMin = -5.6 * Math.sin(t * Math.PI) - 2.0;
    const vMax = 4.2 * Math.sin(t * Math.PI) + 2.0;
    const halfW = 2.2 - t * 0.3;
    for (let v = vMin; v <= vMax; v += 0.5) {
      for (let w = -halfW; w <= halfW; w += 0.5) {
        const onCore = Math.abs(u - 22.5) <= 1.2 && Math.abs(v) <= 1.2 && Math.abs(w) >= halfW - 0.6;
        const onRivet = Math.abs(u - 22.5) <= 0.6 && (Math.abs(v - (vMin + 1.2)) <= 0.8 || Math.abs(v - (vMax - 1.2)) <= 0.8);
        if (onCore) {
          setLocal(u, v, w, PAL.runeBright, MAT_RUNE);
        } else if (onRivet) {
          setLocal(u, v, w, PAL.amberGold, MAT_FORGED);
        } else {
          const edge = v <= vMin + 0.9 || v >= vMax - 0.9;
          const col = edge ? PAL.steelBright : Math.abs(w) >= halfW - 0.5 ? PAL.steelMid : PAL.steelShadow;
          setLocal(u, v, w, col, MAT_FORGED);
        }
      }
    }
  }
  // 刀格两侧前掠寒铁兽爪护刺
  const pJaw0 = toGrid(22, -4.5, 0);
  const pJaw1 = toGrid(27, -7.2, 0);
  fillTube(
    g,
    [pJaw0, pJaw1],
    (seg, t) => 1.2 - t * 0.65,
    (x, y, z, seg, t) => (t > 0.5 ? PAL.fangSnow : PAL.steelBright),
    (x, y, z, seg, t) => (t > 0.5 ? MAT_FANG : MAT_FORGED)
  );

  // 4. 弧弯剑齿虎寒霜牙主刃（u = 24..64）：象牙霜齿背脊 + 中空冰髓血槽 + 锻钢内弧锋刃
  const fangCenterV = (u) => {
    const t = (u - 24) / 40;
    // 剑齿虎上犬齿优雅前弯弧线：先微向外拱，中上段稳健向内弧收锋
    return -1.5 * Math.sin(t * Math.PI * 0.65) + Math.pow(t, 1.75) * 9.5;
  };
  const fangWidthAt = (u) => {
    const t = (u - 24) / 40;
    if (t < 0.18) return 6.2 - (t / 0.18) * 0.4;
    return Math.max(1.1, 5.8 * (1 - Math.pow((t - 0.18) / 0.82, 1.25)));
  };

  for (let u = 24; u <= 64; u += 0.5) {
    const cv = fangCenterV(u);
    const bw = fangWidthAt(u);
    const vSpine = cv - bw * 0.46; // 外侧象牙霜齿脊
    const vEdge = cv + bw * 0.54;  // 内侧锻钢锋刃

    for (let v = vSpine; v <= vEdge; v += 0.5) {
      const frac = (v - vSpine) / Math.max(0.5, vEdge - vSpine); // 0 = 外脊, 1 = 内锋
      const maxW = frac > 0.82 ? 0.5 : frac > 0.45 ? 1.25 : 1.85;
      for (let w = -maxW; w <= maxW; w += 0.5) {
        const onOuterW = Math.abs(w) >= maxW - 0.5;

        // 1) 中空冰髓血槽（位于刃身中线偏脊，u = 27..55，正反面凹刻荧光冰髓 + 半透冰晶衬壁）
        const inFuller = u >= 27 && u <= 55 && frac >= 0.34 && frac <= 0.56;
        if (inFuller && onOuterW) {
          const pulse = Math.round(u) % 6;
          if (pulse <= 3) {
            setLocal(u, v, w, pulse === 1 || pulse === 2 ? PAL.runeBright : PAL.runeCore, MAT_RUNE);
          } else {
            setLocal(u, v, w, PAL.iceBright, MAT_CRYSTAL);
          }
          continue;
        }
        if (inFuller && !onOuterW) {
          setLocal(u, v, w, PAL.iceDeep, MAT_CRYSTAL);
          continue;
        }

        // 2) 外侧象牙霜齿脊（frac < 0.36）
        if (frac < 0.36) {
          const grain = Math.round(u) % 5 === 0;
          const fCol = frac < 0.12
            ? PAL.fangSnow
            : grain
            ? PAL.fangRoot
            : frac < 0.24
            ? PAL.fangIvory
            : PAL.fangMid;
          setLocal(u, v, w, fCol, MAT_FANG);
          continue;
        }

        // 3) 内弧冰淬锻钢锋刃（metallic_forged）
        let sCol = PAL.steelMid;
        if (frac > 0.88) {
          sCol = PAL.edgeFrost;
        } else if (frac > 0.72) {
          sCol = PAL.steelBright;
        } else if (frac > 0.58) {
          sCol = PAL.steelMid;
        } else {
          sCol = PAL.steelDark;
        }
        setLocal(u, v, w, sCol, MAT_FORGED);
      }
    }
  }

  // 内弧根段 4 枚寒冰锯齿倒刺（u = 28, 33, 38, 43）
  for (let su = 28; su <= 43; su += 5) {
    const cv = fangCenterV(su);
    const bw = fangWidthAt(su);
    const vEdge = cv + bw * 0.54;
    const p0 = toGrid(su, vEdge - 0.6, 0);
    const p1 = toGrid(su - 1.8, vEdge + 2.4, 0);
    fillTube(
      g,
      [p0, p1],
      (seg, t) => 0.85 - t * 0.45,
      (x, y, z, seg, t) => (t > 0.5 ? PAL.iceBright : PAL.iceMid),
      MAT_CRYSTAL
    );
  }
}

export function build(idOrCtx = {}, maybeCtx) {
  const isId = typeof idOrCtx === 'string';
  const entryId = isId ? idOrCtx : (idOrCtx?.id || DEFAULT_ID);
  const ctx = (isId ? maybeCtx : idOrCtx) || {};
  const lodLevel = ctx.lodLevel ?? ctx.lod ?? 0;

  // 网格尺寸：X=56 (0.70m), Y=76 (0.95m), Z=20 (0.25m)
  const g = _w7CraftPaint(grid(56, 76, 20, VS));
  g.materialKeys = [MAT_FORGED];
  g._matIndexByKey = new Map([[MAT_FORGED, 1]]);
  const cx = 28;
  const cyPivot = 18.8; // 令两把交叉寒牙刃的寒铁爪首下沿精准贴合 y = 0
  const cz = 10;

  buildSingleFrostFang(g, cx, cyPivot, cz, -1);
  buildSingleFrostFang(g, cx, cyPivot, cz, 1);

  // ---------------------------------------------------------------------------
  // 5. 交叉点雪原兽皮束带与寒铁锁扣（物理束紧双刃为一体便携组，无底座无悬浮）
  // ---------------------------------------------------------------------------
  for (let y = 16; y <= 22; y += 1) {
    for (let dx = -4; dx <= 4; dx += 1) {
      for (let dz = -4; dz <= 4; dz += 1) {
        const r2 = (dx * dx) / 16 + (dz * dz) / 16;
        if (r2 > 1.05 || r2 < 0.35) continue;
        const onBuckle = Math.abs(dx) <= 1 && Math.abs(y - 19) <= 1 && Math.abs(dz) >= 3;
        const onTrim = y === 16 || y === 22;
        if (onBuckle) {
          setSafe(g, cx + dx, y, cz + dz, dx === 0 ? PAL.amberGold : PAL.steelBright, MAT_FORGED);
        } else if (onTrim) {
          setSafe(g, cx + dx, y, cz + dz, PAL.furWhite, MAT_SOLID);
        } else {
          const lCol = ((dx + y) & 1) === 0 ? PAL.hideBlue : PAL.hideCharcoal;
          setSafe(g, cx + dx, y, cz + dz, lCol, MAT_SOLID);
        }
      }
    }
  }
  // 交叉核心实心皮垫保证两刃完全连通
  for (let y = 17; y <= 21; y += 1) {
    for (let dx = -2; dx <= 2; dx += 1) {
      for (let dz = -2; dz <= 2; dz += 1) {
        setSafe(g, cx + dx, y, cz + dz, PAL.hideCharcoal, MAT_SOLID);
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

export const entryId = 'c7_apex_gear_avalanche_sabertooth';
export const kineticParts = Object.freeze([]);
