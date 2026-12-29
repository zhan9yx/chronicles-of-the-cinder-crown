/**
 * @file src/content/packs/monsters/mh_subspecies_and_endgame_gear/p4w_gear_silvercrest_galehawk.js
 * Phase 4 Part B 便携武器精雕：银冠疾风鹰终局装备-裂风复合弓（c8_end_gear_silvercrest_galehawk）
 * 1.75m 人类双手重复合弓比例（全高约 1.325m，深约 0.38m，宽约 0.14m，VS = 1/80m），纯便携无底座/无陈列台。
 * 结构包含：上下锻钢鎏金偏心滑轮组（forged_metal/brass，下轮底沿平稳落于 y = 0）、
 * 四层银冠破风翎叠合弧形弓臂（feather 银灰翎甲 + glass 破风冰蓝羽刃）、
 * 雕花鹰冠瞄准护箭窗与风纹符文核（emissive_rune）、深蓝鞍革缠柄（fur），以及主弓弦与双滑轮交叉兽筋辅缆（silk）。
 */

import {
  MASTER,
  finish,
  grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export { MASTER };

const VS = 1 / 80; // 0.0125m/体素
const DEFAULT_ID = 'c8_end_gear_silvercrest_galehawk';

// 实际占位外包尺寸（米）
const SIZE_M = Object.freeze([0.0875, 1.3125, 0.3375]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: {
    tags: ['weapon', 'bow', 'ranged', 'monster_forged', 'portable'],
    mounts: [
      { kind: 'display', at: [0, 0, 0], rotation: [0, 0, 0, 1], sizeM: SIZE_M },
      { kind: 'surface', at: [0, 0, 0], rotation: [0, 0, 0, 1], sizeM: SIZE_M },
    ],
  },
});

export const furnishingMeta = Object.freeze({
  category: 'weapon_tool',
  subcategory: 'gale_composite_bow',
  sizeM: SIZE_M,
  interactionSockets: [],
});

// 材质通道
const MAT_SOLID = 'feather';
const MAT_FORGED = 'forged_metal';
const MAT_BRASS = 'brass';
const MAT_FEATHER = 'feather';
const MAT_CRYSTAL = 'glass';
const MAT_RUNE = 'emissive_rune';
const MAT_LEATHER = 'fur';
const MAT_STRING = 'silk';

// 21 阶银冠飞羽、疾风冰晶、寒铁滑轮、风纹符文、鎏金轴销与深蓝鞍革色板（全整数 RGB）
const PAL = Object.freeze({
  // 银冠疾风鹰叠翎（feather）
  featherVoid: 0x263240,
  featherSlate: 0x4b5e73,
  featherMid: 0x7e94ab,
  featherSilver: 0xbcccd9,
  featherWhite: 0xf0f6fa,
  // 破风半透冰蓝羽刃（glass）
  galeDeep: 0x0c6b9e,
  galeCyan: 0x38b6f0,
  galeIce: 0x9ce5ff,
  galeMist: 0xdcf7ff,
  // 风纹符文核（emissive_rune）
  runeCore: 0x22c8ff,
  runeBright: 0xb0f4ff,
  // 锻钢弓骨与滑轮组（forged_metal）
  steelShadow: 0x1c2530,
  steelDark: 0x334155,
  steelMid: 0x5c7085,
  silverBright: 0xd1dee8,
  // 鎏金轴销与弓臂箍环（brass）
  goldDark: 0x8a6424,
  goldBright: 0xe6be5c,
  // 深蓝鞍革握柄与银线兽筋弦
  leatherVoid: 0x161f29,
  leatherSlate: 0x293b4f,
  cordSilver: 0xc2d8e6,
  stringCyan: 0x7ac8e6,
});

function setSafe(g, x, y, z, color, mat = MAT_SOLID) {
  const ix = Math.round(x);
  const iy = Math.round(y);
  const iz = Math.round(z);
  if (ix < 0 || ix >= g.dimX || iy < 0 || iy >= g.dimY || iz < 0 || iz >= g.dimZ) return;
  g.set(ix, iy, iz, color, mat);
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

// 裂风复合弓纵剖弧线 z(y)（y = 5..100，对称中心 yMid = 52.5）
function limbCurveZ(y) {
  const yMid = 52.5;
  const u = Math.abs(y - yMid) / 47.5; // 0 = 弓弣, 1 = 滑轮轴心
  if (u <= 0.18) {
    return 25.0 + (u / 0.18) * 2.0;
  }
  if (u <= 0.62) {
    const k = (u - 0.18) / 0.44;
    return 27.0 + Math.sin(k * Math.PI * 0.65) * 3.0;
  }
  const k = (u - 0.62) / 0.38;
  return 29.7 - Math.pow(k, 1.35) * 16.2;
}

export function build(idOrCtx = {}, maybeCtx) {
  const isId = typeof idOrCtx === 'string';
  const entryId = isId ? idOrCtx : (idOrCtx?.id || DEFAULT_ID);
  const ctx = (isId ? maybeCtx : idOrCtx) || {};
  const lodLevel = ctx.lodLevel ?? ctx.lod ?? 0;

  // 网格尺寸：X=24 (0.30m), Y=110 (1.375m), Z=42 (0.525m)
  const g = grid(24, 110, 42, VS);
  g.materialKeys = ['feather'];
  g._matIndexByKey = new Map([['feather', 1]]);
  _w7CraftPaint(g, 'feather');
  const cx = 12;
  const yMid = 52.5;

  // ---------------------------------------------------------------------------
  // 1. 上下锻钢鎏金偏心滑轮组（下轮中心 y=4.5 触地 y=0，上轮中心 y=100.5）
  // ---------------------------------------------------------------------------
  const camZ = Math.round(limbCurveZ(100)); // ~13
  for (const camY of [4.5, 100.5]) {
    const rCam = 4.5;
    for (let dy = -5; dy <= 5; dy += 1) {
      for (let dz = -5; dz <= 5; dz += 1) {
        const d = Math.hypot(dy, dz);
        if (d > rCam + 0.15) continue;
        const vy = Math.round(camY + dy);
        const vz = Math.round(camZ + dz);
        if (vy < 0) continue;

        const isHub = d <= 1.5;
        const isRim = d >= rCam - 1.25;
        const isSpoke = Math.abs(dy) <= 0.7 || Math.abs(dz) <= 0.7;

        if (isHub) {
          // 鎏金轮轴贯通左右叉臂
          for (let dx = -3; dx <= 3; dx += 1) {
            setSafe(g, cx + dx, vy, vz, Math.abs(dx) === 3 ? PAL.goldBright : PAL.goldDark, MAT_BRASS);
          }
        } else if (isRim) {
          // 双侧滑轮法兰盘 + 中间弦槽
          setSafe(g, cx - 1, vy, vz, PAL.silverBright, MAT_FORGED);
          setSafe(g, cx + 1, vy, vz, PAL.silverBright, MAT_FORGED);
          if (d <= rCam - 0.5) {
            setSafe(g, cx, vy, vz, PAL.steelDark, MAT_FORGED);
          }
        } else if (isSpoke) {
          setSafe(g, cx, vy, vz, PAL.steelMid, MAT_FORGED);
        }
      }
    }
  }

  // ---------------------------------------------------------------------------
  // 2. 四层银冠破风翎叠合弓臂主体（y = 5..100，含滑轮叉臂与连续 6-连通桥接）
  // ---------------------------------------------------------------------------
  for (let y = 5; y <= 100; y += 1) {
    const u = Math.abs(y - yMid) / 47.5;
    const cz = limbCurveZ(y);
    const prevZ = y > 5 ? limbCurveZ(y - 1) : cz;
    const zLo = Math.min(Math.round(cz), Math.round(prevZ));
    const zHi = Math.max(Math.round(cz), Math.round(prevZ));
    for (let bz = zLo; bz <= zHi; bz += 1) {
      setSafe(g, cx, y, bz, PAL.steelDark, MAT_FORGED);
    }

    const isGrip = Math.abs(y - yMid) <= 7.5;
    const isClamp =
      Math.abs(Math.abs(y - yMid) - 8.5) <= 1.0 ||
      Math.abs(Math.abs(y - yMid) - 26.0) <= 1.0 ||
      Math.abs(Math.abs(y - yMid) - 41.0) <= 1.0;
    const isForkZone = u >= 0.85;

    const halfX = isGrip ? 2.1 : u < 0.72 ? 2.8 - u * 0.6 : 2.6;
    const halfZ = isGrip ? 2.4 : 2.3 - u * 0.5;
    const ixLim = Math.ceil(halfX);
    const izLim = Math.ceil(halfZ);

    for (let dx = -ixLim; dx <= ixLim; dx += 1) {
      for (let dz = -izLim; dz <= izLim; dz += 1) {
        // 滑轮末端分叉为双侧叉臂夹持滑轮
        if (isForkZone && Math.abs(dx) <= 1 && Math.abs(y - yMid) >= 43) continue;
        const norm = (dx * dx) / (halfX * halfX) + (dz * dz) / (halfZ * halfZ);
        if (norm > 1.1) continue;

        if (isClamp) {
          const cCol = Math.abs(dx) >= ixLim - 1 || dz > 0 ? PAL.goldBright : PAL.goldDark;
          setSafe(g, cx + dx, y, cz + dz, cCol, MAT_BRASS);
        } else if (isGrip) {
          const wrap = ((y + dx + dz) % 4 + 4) % 4;
          const gCol = wrap === 0 ? PAL.cordSilver : wrap === 2 ? PAL.leatherSlate : PAL.leatherVoid;
          setSafe(g, cx + dx, y, cz + dz, gCol, wrap === 0 ? MAT_STRING : MAT_LEATHER);
        } else if (dz >= 0) {
          // 弓臂外侧四层交错银冠破风翎（feather）
          const tier = (y + Math.abs(dx) * 2) % 6;
          const onRune = Math.abs(dx) === ixLim && dz === 0 && y % 5 !== 0;
          if (onRune) {
            setSafe(g, cx + dx, y, cz + dz, y % 10 <= 2 ? PAL.runeBright : PAL.runeCore, MAT_RUNE);
          } else {
            const fCol = tier === 0
              ? PAL.featherVoid
              : tier === 1
              ? PAL.featherWhite
              : dz >= izLim - 1
              ? PAL.featherSilver
              : PAL.featherSlate;
            setSafe(g, cx + dx, y, cz + dz, fCol, MAT_FEATHER);
          }
        } else {
          // 弓臂内腹锻钢加强骨（forged_metal）
          const sCol = dz <= -izLim + 1 ? PAL.steelMid : PAL.steelShadow;
          setSafe(g, cx + dx, y, cz + dz, sCol, MAT_FORGED);
        }
      }
    }
  }

  // ---------------------------------------------------------------------------
  // 3. 四层扫掠式银冠破风翎羽刃（沿上下弓臂前缘 +z 展翼，y = 14..38 与 y = 67..91）
  // ---------------------------------------------------------------------------
  for (const [y0, y1, dir] of [
    [14, 38, -1],
    [67, 91, 1],
  ]) {
    // 4 片阶梯叠合的银白与冰蓝破风大翎
    for (let f = 0; f < 4; f += 1) {
      const fy0 = y0 + f * 5;
      const fy1 = fy0 + 9;
      for (let y = fy0; y <= fy1 && y <= y1; y += 1) {
        const k = (y - fy0) / 9;
        const baseZ = limbCurveZ(y) + 1;
        const vaneDepth = Math.max(1, Math.round((2.5 + f * 0.9) * Math.sin(k * Math.PI * 0.85)));
        for (let oz = 1; oz <= vaneDepth; oz += 1) {
          const isCrystalTip = oz >= vaneDepth - 1;
          const col = isCrystalTip
            ? (oz === vaneDepth ? PAL.galeMist : PAL.galeIce)
            : oz >= 2
            ? PAL.featherWhite
            : PAL.featherSilver;
          const mat = isCrystalTip ? MAT_CRYSTAL : MAT_FEATHER;
          setSafe(g, cx, y, baseZ + oz, col, mat);
          if (oz <= 2) {
            setSafe(g, cx - 1, y, baseZ + oz, PAL.galeCyan, MAT_CRYSTAL);
            setSafe(g, cx + 1, y, baseZ + oz, PAL.galeCyan, MAT_CRYSTAL);
          }
        }
      }
    }
  }

  // ---------------------------------------------------------------------------
  // 4. 中央鹰冠镂空瞄准护箭窗、风纹符文核与分缆杆（y = 43..62）
  // ---------------------------------------------------------------------------
  for (let y = 43; y <= 62; y += 1) {
    const dy = Math.abs(y - yMid);
    const baseZ = limbCurveZ(y) + 2;
    const crestDepth = Math.round(8.0 * Math.cos((dy / 10.0) * Math.PI * 0.5));
    for (let oz = 0; oz <= crestDepth; oz += 1) {
      const z = baseZ + oz;
      // 中央镂空瞄准窗口（dy <= 3, oz in 2..5）
      const inSightHole = dy <= 2.8 && oz >= 2 && oz <= crestDepth - 2;
      if (inSightHole) continue;

      const isOuterArch = oz >= crestDepth - 1 || dy >= 7.5;
      const halfW = isOuterArch ? 1 : 2;
      for (let dx = -halfW; dx <= halfW; dx += 1) {
        if (dy <= 1.2 && oz === crestDepth) {
          setSafe(g, cx + dx, y, z, PAL.goldBright, MAT_BRASS);
        } else if (Math.abs(dy - 4.0) <= 0.8 && oz === 2 && Math.abs(dx) === 2) {
          setSafe(g, cx + dx, y, z, PAL.runeBright, MAT_RUNE);
        } else if (isOuterArch) {
          setSafe(g, cx + dx, y, z, oz === crestDepth ? PAL.galeIce : PAL.silverBright, oz === crestDepth ? MAT_CRYSTAL : MAT_FORGED);
        } else {
          setSafe(g, cx + dx, y, z, PAL.steelDark, MAT_FORGED);
        }
      }
    }
  }
  // 弓弣后侧短分缆导杆（连接弓弣至辅缆交点，增强复合弓机械辨识度）
  fillLine(g, cx + 1, 52, 23, cx + 1, 52, 14, PAL.steelMid, MAT_FORGED);
  setSafe(g, cx + 1, 52, 14, PAL.goldBright, MAT_BRASS);

  // ---------------------------------------------------------------------------
  // 5. 紧绷银蓝兽筋主弓弦与双滑轮交叉辅缆（连接上下滑轮）
  // ---------------------------------------------------------------------------
  const stringZ = camZ - 4;
  // 主弓弦（y = 4..101，贴合上下滑轮外缘切点）
  for (let y = 4; y <= 101; y += 1) {
    const isServing = Math.abs(y - yMid) <= 4.5;
    const isNock = Math.abs(y - yMid) <= 0.6;
    const col = isNock
      ? PAL.goldBright
      : isServing
      ? PAL.leatherSlate
      : (y & 1) === 0
      ? PAL.cordSilver
      : PAL.stringCyan;
    setSafe(g, cx, y, stringZ, col, isNock ? MAT_BRASS : isServing ? MAT_LEATHER : MAT_STRING);
  }
  // 双滑轮交叉兽筋辅缆（下轮轴 -> 分缆杆 -> 上弓臂锚点，上轮轴 -> 分缆杆 -> 下弓臂锚点）
  fillLine(g, cx + 1, 5, camZ, cx + 1, 52, 14, (x, y) => ((y & 1) === 0 ? PAL.stringCyan : PAL.steelMid), MAT_STRING);
  fillLine(g, cx + 1, 52, 14, cx + 1, 93, Math.round(limbCurveZ(93)), (x, y) => ((y & 1) === 0 ? PAL.stringCyan : PAL.steelMid), MAT_STRING);
  fillLine(g, cx + 1, 100, camZ, cx + 1, 52, 14, (x, y) => ((y & 1) === 0 ? PAL.cordSilver : PAL.steelDark), MAT_STRING);
  fillLine(g, cx + 1, 52, 14, cx + 1, 12, Math.round(limbCurveZ(12)), (x, y) => ((y & 1) === 0 ? PAL.cordSilver : PAL.steelDark), MAT_STRING);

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

function _w7CraftPaint(g, defaultPreset = 'feather') {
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

export const entryId = 'c8_end_gear_silvercrest_galehawk';
export const kineticParts = Object.freeze([]);
