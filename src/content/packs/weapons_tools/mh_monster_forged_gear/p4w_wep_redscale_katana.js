/**
 * @file src/content/packs/weapons_tools/mh_monster_forged_gear/p4w_wep_redscale_katana.js
 * Phase 4 Part B 便携武器精雕：赤鳞炎兽太刀（c6_mhg_wep_redscale_katana）
 * 1.75m 人类双手太刀比例（全长约 1.45m，无底座/陈列台，VS = 1/80m）。
 * 结构包含：金饰龙纹刀首（kashira）、黑红菱格丝带缠绕双手刀柄（tsuka）配金目贯与赤铜缘（fuchi）、
 * 赤铜鳞纹镂空刀锷（tsuba）与鎏金鎺（habaki）、弧弯赤鳞刀身（猩红甲鳞刀背 + 灼炎锻钢波浪刃纹 metallic_forged + 暗橘火纹血槽 emissive_rune）。
 */

import {
  MASTER,
  finish,
  grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export { MASTER };

const VS = 1 / 80; // 0.0125m/体素
const DEFAULT_ID = 'c6_mhg_wep_redscale_katana';

// 实际占位外包尺寸（米）
const SIZE_M = Object.freeze([0.25, 1.4375, 0.1375]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: {
    tags: ['weapon', 'katana', 'melee', 'monster_forged', 'portable'],
    mounts: [
      { kind: 'display', at: [0, 0, 0], rotation: [0, 0, 0, 1], sizeM: SIZE_M },
      { kind: 'surface', at: [0, 0, 0], rotation: [0, 0, 0, 1], sizeM: SIZE_M },
    ],
  },
});

export const furnishingMeta = Object.freeze({
  category: 'weapon_tool',
  subcategory: 'katana',
  sizeM: SIZE_M,
  interactionSockets: [],
});

// 材质通道
const MAT_SOLID = 'silk';
const MAT_FORGED = 'forged_metal';
const MAT_BRASS = 'brass';
const MAT_SCALE = 'scale';
const MAT_RUNE = 'emissive_rune';

// 22 阶猩红炎鳞、灼炎锻钢、暗橘火纹、赤铜与鎏金色板（全整数 RGB）
const PAL = Object.freeze({
  // 猩红炎兽甲鳞刀背
  scaleChar: 0x3b0e0c,
  scaleDeep: 0x691815,
  scaleCrimson: 0x9e241b,
  scaleScarlet: 0xcc3725,
  scaleRidge: 0xe6653e,
  // 灼炎锻钢刃面与刃纹（hamon）
  steelShadow: 0x262930,
  steelDark: 0x3d434d,
  steelMid: 0x66707d,
  steelSilver: 0xa6b2bf,
  hamonWarm: 0xd9b8a3,
  edgeWhite: 0xf2f5f7,
  // 暗橘火纹血槽（emissive_rune）
  emberDeep: 0xb83a0d,
  emberOrange: 0xe86417,
  emberGlow: 0xffa638,
  // 赤铜刀锷与缘饰
  copperDark: 0x5c261c,
  copperMid: 0x94412e,
  copperBright: 0xc26342,
  // 鎏金刀首、鎺与目贯
  goldDeep: 0x9e7424,
  goldMid: 0xcfa03a,
  goldBright: 0xf5d269,
  // 黑红菱格缠柄
  wrapBlack: 0x1c191a,
  wrapCharcoal: 0x332c2e,
});

function setSafe(g, x, y, z, color, mat = MAT_SOLID) {
  const ix = Math.round(x);
  const iy = Math.round(y);
  const iz = Math.round(z);
  if (ix < 0 || ix >= g.dimX || iy < 0 || iy >= g.dimY || iz < 0 || iz >= g.dimZ) return;
  g.set(ix, iy, iz, color, mat);
}

// 太刀整体反曲中心线（sori）：柄段略微前倾，刀身自 y = 34 起优雅向 +x 弯曲
function spineCurveX(y, cx) {
  if (y < 34) {
    const t = (34 - y) / 34;
    return cx + t * 1.4;
  }
  const t = (y - 34) / 81;
  return cx + Math.pow(t, 1.85) * 10.5;
}

export function build(idOrCtx = {}, maybeCtx) {
  const isId = typeof idOrCtx === 'string';
  const entryId = isId ? idOrCtx : (idOrCtx?.id || DEFAULT_ID);
  const ctx = (isId ? maybeCtx : idOrCtx) || {};
  const lodLevel = ctx.lodLevel ?? ctx.lod ?? 0;

  // 网格尺寸：X=38 (0.475m), Y=120 (1.50m), Z=18 (0.225m)
  const g = _w7CraftPaint(grid(38, 120, 18, VS));
  const cx = 14;
  const cz = 9;

  // ---------------------------------------------------------------------------
  // 1. 金饰刀首（kashira，y = 0..5，底缘平稳落于 y = 0）
  // ---------------------------------------------------------------------------
  for (let y = 0; y <= 5; y += 1) {
    const bx = spineCurveX(y, cx);
    const rx = y === 0 ? 1.8 : y === 1 ? 2.5 : 2.8;
    const rz = y === 0 ? 1.2 : y === 1 ? 1.8 : 2.1;
    for (let dx = -3; dx <= 3; dx += 1) {
      for (let dz = -3; dz <= 3; dz += 1) {
        const norm = (dx * dx) / (rx * rx) + (dz * dz) / (rz * rz);
        if (norm > 1.05) continue;
        const isRim = y === 0 || y === 5 || norm > 0.72;
        const col = y === 0
          ? PAL.goldMid
          : isRim
          ? ((dx + y) % 2 === 0 ? PAL.goldBright : PAL.goldDeep)
          : PAL.copperDark;
        setSafe(g, bx + dx, y, cz + dz, col, MAT_BRASS);
      }
    }
  }
  // 刀首侧缘火焰金纹扣环（紧贴刀首侧壁无悬浮）
  const pomX = spineCurveX(2, cx);
  for (let dy = 1; dy <= 3; dy += 1) {
    setSafe(g, pomX + 3, dy, cz, dy === 2 ? PAL.goldBright : PAL.goldMid, MAT_BRASS);
    setSafe(g, pomX + 4, dy, cz, PAL.scaleCrimson, MAT_SCALE);
  }

  // ---------------------------------------------------------------------------
  // 2. 黑红菱格缠柄（tsuka，y = 6..29，椭圆截面 + 菱形黑丝缠带 + 赤鳞底衬 + 金目贯）
  // ---------------------------------------------------------------------------
  for (let y = 6; y <= 29; y += 1) {
    const bx = spineCurveX(y, cx);
    const isFuchi = y >= 27;
    const rx = isFuchi ? 2.9 : 2.55;
    const rz = isFuchi ? 2.15 : 1.85;
    for (let dx = -3; dx <= 3; dx += 1) {
      for (let dz = -3; dz <= 3; dz += 1) {
        const norm = (dx * dx) / (rx * rx) + (dz * dz) / (rz * rz);
        if (norm > 1.05) continue;
        if (isFuchi) {
          // 刀柄上端赤铜鎏金缘（fuchi）
          const col = y === 29 || Math.abs(dx) >= 2 ? PAL.goldMid : PAL.copperMid;
          setSafe(g, bx + dx, y, cz + dz, col, MAT_BRASS);
          continue;
        }
        // 黑红菱格柄卷（tsuka-ito）：外侧黑色丝带斜向交叉，露出的菱心为猩红鲛皮/赤鳞
        const phaseA = ((y + dx * 2) % 6 + 6) % 6;
        const phaseB = ((y - dx * 2) % 6 + 6) % 6;
        const onMenuki = Math.abs(dz) >= 1 && Math.abs(dx) <= 1 && (y === 14 || y === 15 || y === 22 || y === 23);
        if (onMenuki && Math.abs(dz) === 2) {
          setSafe(g, bx + dx, y, cz + dz, PAL.goldBright, MAT_BRASS);
        } else if (phaseA <= 1 || phaseB <= 1) {
          const wCol = (phaseA === 0 || phaseB === 0) ? PAL.wrapBlack : PAL.wrapCharcoal;
          setSafe(g, bx + dx, y, cz + dz, wCol, MAT_SOLID);
        } else {
          const sCol = ((y + dz) & 1) === 0 ? PAL.scaleCrimson : PAL.scaleScarlet;
          setSafe(g, bx + dx, y, cz + dz, sCol, MAT_SCALE);
        }
      }
    }
  }

  // ---------------------------------------------------------------------------
  // 3. 赤铜鳞纹刀锷（tsuba，y = 30..32）与鎏金刀鎺（habaki，y = 33..36）
  // ---------------------------------------------------------------------------
  const tsubaX = spineCurveX(31, cx);
  for (let y = 30; y <= 32; y += 1) {
    const isCenterY = y === 31;
    const rx = isCenterY ? 6.6 : 6.0;
    const rz = isCenterY ? 5.2 : 4.6;
    for (let dx = -7; dx <= 7; dx += 1) {
      for (let dz = -6; dz <= 6; dz += 1) {
        // 微微四瓣莲鳞轮廓
        const ang = Math.atan2(dz, dx);
        const lobe = 1 + 0.08 * Math.cos(ang * 4);
        const norm = (dx * dx) / ((rx * lobe) ** 2) + (dz * dz) / ((rz * lobe) ** 2);
        if (norm > 1.0) continue;

        // 刀锷双侧镂空小孔（hitsu-ana）
        const inCutout = Math.abs(dx) <= 1.2 && Math.abs(dz) >= 2.2 && Math.abs(dz) <= 3.4;
        if (inCutout) continue;

        const onGoldRim = norm > 0.78;
        const onScaleRing = Math.floor(Math.hypot(dx * 0.9, dz) * 1.4 + Math.sin(ang * 6) * 0.6) % 2 === 0;
        let tCol = PAL.copperMid;
        if (onGoldRim) {
          tCol = isCenterY ? PAL.goldBright : PAL.goldDeep;
        } else if (norm < 0.25) {
          tCol = PAL.copperDark;
        } else {
          tCol = onScaleRing ? PAL.copperBright : PAL.copperDark;
        }
        setSafe(g, tsubaX + dx, y, cz + dz, tCol, MAT_BRASS);
      }
    }
  }

  // 刀锷外缘鎏金浮雕凸棱（增强立体轮廓层次）
  for (let a = 0; a < 24; a += 1) {
    const ang = (a / 24) * Math.PI * 2;
    const rx = 5.8 * (1 + 0.08 * Math.cos(ang * 4));
    const rz = 4.5 * (1 + 0.08 * Math.cos(ang * 4));
    const px = tsubaX + Math.cos(ang) * rx;
    const pz = cz + Math.sin(ang) * rz;
    const col = a % 2 === 0 ? PAL.goldBright : PAL.copperBright;
    setSafe(g, px, 29, pz, col, MAT_BRASS);
    setSafe(g, px, 33, pz, col, MAT_BRASS);
  }

  // 鎏金刀鎺（habaki，紧箍刀根 y = 33..36）
  for (let y = 33; y <= 36; y += 1) {
    const bx = spineCurveX(y, cx);
    for (let dx = -4; dx <= 3; dx += 1) {
      const halfZ = dx <= -3 ? 1 : 2;
      for (let dz = -halfZ; dz <= halfZ; dz += 1) {
        const col = dx === 3 ? PAL.goldDeep : ((dx + y) & 1) === 0 ? PAL.goldBright : PAL.goldMid;
        setSafe(g, bx + dx, y, cz + dz, col, MAT_BRASS);
      }
    }
  }

  // ---------------------------------------------------------------------------
  // 4. 弧弯赤鳞刀身（y = 36..115）：猩红甲鳞刀背 + 暗橘火纹血槽 + 灼炎锻钢波浪刃纹
  // ---------------------------------------------------------------------------
  for (let y = 36; y <= 115; y += 1) {
    const bx = spineCurveX(y, cx);
    const t = (y - 36) / 79;

    // 刀身宽度：根部宽厚 8 格，中段收至 6.5 格，y = 101 起收尖为凌厉切先（kissaki）至 y = 115
    const width =
      y <= 100
        ? Math.round(8 - (t / 0.81) * 1.5)
        : Math.max(1, Math.round(6.5 * (1 - Math.pow((y - 100) / 15, 1.25))));

    // dx = -width/2 .. +width/2：负侧（-x）为锐利刃锋，正侧（+x）为猩红甲鳞刀背
    const xEdge = -Math.floor(width * 0.55);
    const xSpine = width + xEdge - 1;

    // 波浪灼炎刃纹（hamon）偏移
    const hamonWave = Math.sin(y * 0.42) * 0.85 + Math.cos(y * 0.19) * 0.45;

    for (let dx = xEdge; dx <= xSpine; dx += 1) {
      const fromEdge = dx - xEdge;     // 0 = 刀锋
      const fromSpine = xSpine - dx;   // 0 = 刀背
      const frac = fromEdge / Math.max(1, width - 1); // 0 = 刃锋, 1 = 刀背

      // 经典太刀镐造（shinogi-zukuri）单刃剖面：刃锋薄（0），近脊隆起（2）
      const maxThick = y > 106 ? 1 : 2;
      const halfZ = fromEdge === 0 ? 0 : fromEdge === 1 ? Math.min(1, maxThick) : maxThick;

      for (let dz = -halfZ; dz <= halfZ; dz += 1) {
        const az = Math.abs(dz);
        const onOuter = az === halfZ;

        // 1) 猩红炎兽甲鳞刀背（靠近 +x 刀背 2 格）
        if (fromSpine <= 1 && y <= 108) {
          const scalePhase = (y + fromSpine * 2) % 6;
          let scCol = PAL.scaleCrimson;
          if (scalePhase === 0) {
            scCol = PAL.scaleChar;
          } else if (scalePhase === 1) {
            scCol = PAL.scaleRidge;
          } else if (fromSpine === 0) {
            scCol = scalePhase <= 3 ? PAL.scaleScarlet : PAL.scaleDeep;
          } else {
            scCol = PAL.scaleCrimson;
          }
          setSafe(g, bx + dx, y, cz + dz, scCol, MAT_SCALE);
          continue;
        }

        // 2) 暗橘火纹血槽（emissive_rune，紧邻赤鳞刀背内侧、正反两面凹刻，y = 40..102）
        const onFlameGroove =
          onOuter &&
          y >= 40 &&
          y <= 102 &&
          fromSpine === 2 &&
          (y % 5 !== 0);
        if (onFlameGroove) {
          const fPhase = (y - 40) % 10;
          const eCol = fPhase === 2 || fPhase === 7 ? PAL.emberGlow : fPhase % 2 === 0 ? PAL.emberOrange : PAL.emberDeep;
          setSafe(g, bx + dx, y, cz + dz, eCol, MAT_RUNE);
          continue;
        }

        // 3) 灼炎锻钢刃面与波浪刃纹（metallic_forged）
        let mCol = PAL.steelMid;
        if (fromEdge === 0) {
          mCol = PAL.edgeWhite;
        } else if (fromEdge <= 1.6 + hamonWave * 0.5) {
          mCol = ((y + fromEdge) % 3 === 0) ? PAL.hamonWarm : PAL.steelSilver;
        } else if (frac < 0.62) {
          mCol = PAL.steelMid;
        } else {
          mCol = ((y + dz) & 3) === 0 ? PAL.steelShadow : PAL.steelDark;
        }
        setSafe(g, bx + dx, y, cz + dz, mCol, MAT_FORGED);
      }
    }

    // 刀背赤鳞微凸锯齿龙脊（每 5 格一枚叠压鳞棘，y = 40..102）
    if (y >= 40 && y <= 102 && (y - 40) % 5 <= 2) {
      const tipStep = (y - 40) % 5;
      const sx = bx + xSpine + 1;
      const col = tipStep === 2 ? PAL.scaleRidge : tipStep === 1 ? PAL.scaleScarlet : PAL.scaleDeep;
      setSafe(g, sx, y, cz, col, MAT_SCALE);
      if (tipStep <= 1) {
        setSafe(g, sx, y, cz + 1, PAL.scaleCrimson, MAT_SCALE);
        setSafe(g, sx, y, cz - 1, PAL.scaleCrimson, MAT_SCALE);
      }
      if (tipStep === 2) {
        setSafe(g, sx + 1, y, cz, PAL.scaleRidge, MAT_SCALE);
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
  g.materialKeys = ['forged_metal'];
  g._matIndexByKey = new Map([['forged_metal', 1]]);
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

export const entryId = 'c6_mhg_wep_redscale_katana';
