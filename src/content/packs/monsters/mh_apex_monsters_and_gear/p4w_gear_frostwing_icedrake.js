/**
 * @file src/content/packs/monsters/mh_apex_monsters_and_gear/p4w_gear_frostwing_icedrake.js
 * Phase 4 Part B 便携武器精雕：霜翼冰龙霸主装备-霜翼斩太刀（c7_apex_gear_frostwing_icedrake）
 * 1.75m 人类双手长太刀比例（全长约 1.45m，无底座/陈列台，VS = 1/80m）。
 * 结构包含：冰晶龙爪刀首、藏蓝菱格丝带缠绕冰鳞底衬双手刀柄与发光冰纹目贯、
 * 展翼霜龙膜片刀锷（metallic_forged 翼骨 + translucent_crystal 冰翼膜）、
 * 修长反曲弧刃（冰脊龙鳞刀背 + 多层半透霜翼膜背鳍 + 凝霜符文血槽 emissive_rune + 寒铁波浪刃纹）。
 */

import {
  MASTER,
  finish,
  grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export { MASTER };

const VS = 1 / 80; // 0.0125m/体素
const DEFAULT_ID = 'c7_apex_gear_frostwing_icedrake';

// 实际占位外包尺寸（米）
const SIZE_M = Object.freeze([0.25, 1.4375, 0.1125]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: {
    tags: ['weapon', 'katana', 'tachi', 'melee', 'monster_forged', 'portable'],
    mounts: [
      { kind: 'display', at: [0, 0, 0], rotation: [0, 0, 0, 1], sizeM: SIZE_M },
      { kind: 'surface', at: [0, 0, 0], rotation: [0, 0, 0, 1], sizeM: SIZE_M },
    ],
  },
});

export const furnishingMeta = Object.freeze({
  category: 'weapon_tool',
  subcategory: 'frost_tachi',
  sizeM: SIZE_M,
  interactionSockets: [],
});

// 材质通道
const MAT_SOLID = 'silk';
const MAT_FORGED = 'forged_metal';
const MAT_CRYSTAL = 'ice';
const MAT_SCALE = 'scale';
const MAT_RUNE = 'emissive_rune';

// 22 阶冰龙鳞、半透霜翼膜、寒铁波浪刃纹、凝霜符文与藏蓝柄卷色板（全整数 RGB）
const PAL = Object.freeze({
  // 寒铁锻钢刃面与波浪刃纹（metallic_forged）
  steelShadow: 0x1a2533,
  steelDark: 0x2c3f54,
  steelMid: 0x4f6d8a,
  steelFrost: 0x82a9c9,
  steelSilver: 0xbbd6eb,
  edgeWhite: 0xf0f8ff,
  // 霜翼冰龙背鳞（iridescent_scale）
  scaleDeep: 0x16324f,
  scaleBlue: 0x245582,
  scaleFrost: 0x4b87b8,
  scalePale: 0x9ac6e6,
  // 半透冰脊霜翼膜与冰晶（translucent_crystal）
  iceDeep: 0x0b6ca3,
  iceMid: 0x35a7e0,
  iceBright: 0x8be0ff,
  iceShimmer: 0xd1f5ff,
  // 凝霜符文血槽（emissive_rune）
  runeDeep: 0x0284c7,
  runeCore: 0x38bdf8,
  runeBright: 0xbaf2ff,
  // 藏蓝菱格柄卷与银饰
  wrapMidnight: 0x141d29,
  wrapNavy: 0x23344a,
  wrapAccent: 0x3d5878,
  silverTrim: 0xd4e4f0,
  iceGold: 0xc2b078,
});

function setSafe(g, x, y, z, color, mat = MAT_SOLID) {
  const ix = Math.round(x);
  const iy = Math.round(y);
  const iz = Math.round(z);
  if (ix < 0 || ix >= g.dimX || iy < 0 || iy >= g.dimY || iz < 0 || iz >= g.dimZ) return;
  g.set(ix, iy, iz, color, mat);
}

// 太刀修长反曲中心线（sori）
function spineCurveX(y, cx) {
  if (y < 34) {
    const t = (34 - y) / 34;
    return cx + t * 1.4;
  }
  const t = (y - 34) / 81;
  return cx + Math.pow(t, 1.8) * 11.5;
}

export function build(idOrCtx = {}, maybeCtx) {
  const isId = typeof idOrCtx === 'string';
  const entryId = isId ? idOrCtx : (idOrCtx?.id || DEFAULT_ID);
  const ctx = (isId ? maybeCtx : idOrCtx) || {};
  const lodLevel = ctx.lodLevel ?? ctx.lod ?? 0;

  // 网格尺寸：X=42 (0.525m), Y=120 (1.50m), Z=20 (0.25m)
  const g = _w7CraftPaint(grid(42, 120, 20, VS));
  g.materialKeys = [MAT_FORGED];
  g._matIndexByKey = new Map([[MAT_FORGED, 1]]);
  const cx = 15;
  const cz = 10;

  // ---------------------------------------------------------------------------
  // 1. 冰晶龙爪刀首（kashira，y = 0..5，底缘稳落 y = 0）
  // ---------------------------------------------------------------------------
  for (let y = 0; y <= 5; y += 1) {
    const bx = spineCurveX(y, cx);
    const rx = y === 0 ? 1.8 : y === 1 ? 2.5 : 2.85;
    const rz = y === 0 ? 1.3 : y === 1 ? 1.9 : 2.15;
    for (let dx = -3; dx <= 3; dx += 1) {
      for (let dz = -3; dz <= 3; dz += 1) {
        const norm = (dx * dx) / (rx * rx) + (dz * dz) / (rz * rz);
        if (norm > 1.05) continue;
        const isGem = y >= 1 && y <= 3 && Math.abs(dx) <= 1 && Math.abs(dz) <= 1;
        if (isGem) {
          setSafe(g, bx + dx, y, cz + dz, y === 2 ? PAL.iceShimmer : PAL.iceBright, MAT_CRYSTAL);
        } else {
          const col = y === 0 ? PAL.silverTrim : norm > 0.72 ? PAL.steelSilver : PAL.steelDark;
          setSafe(g, bx + dx, y, cz + dz, col, MAT_FORGED);
        }
      }
    }
  }
  // 刀首后侧冰翼尾鳍小饰（紧贴刀首无悬浮）
  const pomX = spineCurveX(2, cx);
  for (let dy = 1; dy <= 4; dy += 1) {
    setSafe(g, pomX + 3, dy, cz, dy === 2 ? PAL.iceBright : PAL.steelFrost, dy === 2 ? MAT_CRYSTAL : MAT_FORGED);
    if (dy <= 3) setSafe(g, pomX + 4, dy, cz, PAL.iceMid, MAT_CRYSTAL);
  }

  // ---------------------------------------------------------------------------
  // 2. 藏蓝菱格缠柄（tsuka，y = 6..29，冰龙鳞底衬 + 发光冰纹目贯 + 银霜缘 fuchi）
  // ---------------------------------------------------------------------------
  for (let y = 6; y <= 29; y += 1) {
    const bx = spineCurveX(y, cx);
    const isFuchi = y >= 27;
    const rx = isFuchi ? 2.95 : 2.55;
    const rz = isFuchi ? 2.2 : 1.85;
    for (let dx = -3; dx <= 3; dx += 1) {
      for (let dz = -3; dz <= 3; dz += 1) {
        const norm = (dx * dx) / (rx * rx) + (dz * dz) / (rz * rz);
        if (norm > 1.05) continue;
        if (isFuchi) {
          const col = y === 29 ? PAL.silverTrim : Math.abs(dx) >= 2 ? PAL.iceGold : PAL.steelMid;
          setSafe(g, bx + dx, y, cz + dz, col, MAT_FORGED);
          continue;
        }
        const phaseA = ((y + dx * 2) % 6 + 6) % 6;
        const phaseB = ((y - dx * 2) % 6 + 6) % 6;
        const onMenuki = Math.abs(dz) === 2 && Math.abs(dx) <= 1 && (y === 14 || y === 15 || y === 22 || y === 23);
        if (onMenuki) {
          setSafe(g, bx + dx, y, cz + dz, PAL.runeBright, MAT_RUNE);
        } else if (phaseA <= 1 || phaseB <= 1) {
          const wCol = (phaseA === 0 || phaseB === 0) ? PAL.wrapMidnight : PAL.wrapNavy;
          setSafe(g, bx + dx, y, cz + dz, wCol, MAT_SOLID);
        } else {
          const sCol = ((y + dz) & 1) === 0 ? PAL.scaleFrost : PAL.scalePale;
          setSafe(g, bx + dx, y, cz + dz, sCol, MAT_SCALE);
        }
      }
    }
  }

  // ---------------------------------------------------------------------------
  // 3. 展翼霜龙膜片刀锷（tsuba，y = 30..34）与冰银刀鎺（habaki，y = 33..37）
  // ---------------------------------------------------------------------------
  const tsubaX = spineCurveX(31, cx);
  for (let y = 30; y <= 33; y += 1) {
    const isMidY = y === 31 || y === 32;
    const rx = isMidY ? 7.8 : 6.4;
    const rz = isMidY ? 5.2 : 4.2;
    for (let dx = -8; dx <= 9; dx += 1) {
      for (let dz = -6; dz <= 6; dz += 1) {
        // 展翼霜龙双翅轮廓：前后微展羽翼尖角
        const ang = Math.atan2(dz, dx);
        const wingLobe = 1 + 0.14 * Math.cos(ang * 2) + 0.06 * Math.cos(ang * 6);
        const norm = (dx * dx) / ((rx * wingLobe) ** 2) + (dz * dz) / ((rz * wingLobe) ** 2);
        if (norm > 1.0) continue;

        const isWingRib = Math.abs(dz) <= 1 || Math.abs(dx) <= 1 || norm > 0.78;
        const isHubCore = Math.hypot(dx, dz) <= 2.1 && Math.abs(dz) >= 1;
        if (isHubCore && (y === 30 || y === 33)) {
          setSafe(g, tsubaX + dx, y, cz + dz, PAL.runeCore, MAT_RUNE);
        } else if (isWingRib) {
          const rCol = norm > 0.84 ? PAL.silverTrim : Math.abs(dx) <= 1 ? PAL.steelMid : PAL.steelDark;
          setSafe(g, tsubaX + dx, y, cz + dz, rCol, MAT_FORGED);
        } else {
          // 翼骨之间镶嵌半透冰翼膜（translucent_crystal）
          const iCol = norm > 0.5 ? PAL.iceBright : norm > 0.3 ? PAL.iceMid : PAL.iceDeep;
          setSafe(g, tsubaX + dx, y, cz + dz, iCol, MAT_CRYSTAL);
        }
      }
    }
  }
  // 刀锷上缘向刀背微掠的霜龙翼骨尖棘
  for (let i = 0; i <= 4; i += 1) {
    setSafe(g, tsubaX + 6 + Math.floor(i * 0.6), 33 + i, cz, i >= 3 ? PAL.iceShimmer : PAL.silverTrim, i >= 3 ? MAT_CRYSTAL : MAT_FORGED);
    setSafe(g, tsubaX - 6 - Math.floor(i * 0.4), 33 + Math.floor(i * 0.7), cz, i >= 3 ? PAL.iceBright : PAL.steelSilver, i >= 3 ? MAT_CRYSTAL : MAT_FORGED);
  }

  // 冰银刀鎺（habaki，y = 33..37）
  for (let y = 33; y <= 37; y += 1) {
    const bx = spineCurveX(y, cx);
    for (let dx = -4; dx <= 3; dx += 1) {
      const halfZ = dx <= -3 ? 1 : 2;
      for (let dz = -halfZ; dz <= halfZ; dz += 1) {
        const col = dx === 3 ? PAL.steelDark : ((dx + y) & 1) === 0 ? PAL.silverTrim : PAL.steelFrost;
        setSafe(g, bx + dx, y, cz + dz, col, MAT_FORGED);
      }
    }
  }

  // ---------------------------------------------------------------------------
  // 4. 修长弧弯霜翼太刀刃（y = 36..115）：冰脊龙鳞刀背 + 多层霜翼膜背鳍 + 凝霜符文血槽 + 寒铁波浪刃纹
  // ---------------------------------------------------------------------------
  for (let y = 36; y <= 115; y += 1) {
    const bx = spineCurveX(y, cx);
    const t = (y - 36) / 79;

    const width =
      y <= 100
        ? Math.round(8 - (t / 0.81) * 1.6)
        : Math.max(1, Math.round(6.4 * (1 - Math.pow((y - 100) / 15, 1.25))));

    const xEdge = -Math.floor(width * 0.55);
    const xSpine = width + xEdge - 1;
    const hamonWave = Math.sin(y * 0.38) * 0.85 + Math.cos(y * 0.17) * 0.4;

    for (let dx = xEdge; dx <= xSpine; dx += 1) {
      const fromEdge = dx - xEdge;
      const fromSpine = xSpine - dx;
      const frac = fromEdge / Math.max(1, width - 1);

      const maxThick = y > 106 ? 1 : 2;
      const halfZ = fromEdge === 0 ? 0 : fromEdge === 1 ? Math.min(1, maxThick) : maxThick;

      for (let dz = -halfZ; dz <= halfZ; dz += 1) {
        const az = Math.abs(dz);
        const onOuter = az === halfZ;

        // 1) 冰龙背鳞刀背（靠近 +x 刀背 2 格）
        if (fromSpine <= 1 && y <= 108) {
          const scPhase = (y + fromSpine * 2) % 6;
          let scCol = PAL.scaleBlue;
          if (scPhase === 0) scCol = PAL.scaleDeep;
          else if (scPhase === 1) scCol = PAL.scalePale;
          else if (fromSpine === 0) scCol = PAL.scaleFrost;
          else scCol = PAL.scaleBlue;
          setSafe(g, bx + dx, y, cz + dz, scCol, MAT_SCALE);
          continue;
        }

        // 2) 凝霜符文血槽（emissive_rune，y = 41..102，紧邻冰脊内侧）
        const onFrostFuller =
          onOuter &&
          y >= 41 &&
          y <= 102 &&
          fromSpine === 2 &&
          (y % 5 !== 0);
        if (onFrostFuller) {
          const p = (y - 41) % 8;
          const rCol = p === 2 || p === 6 ? PAL.runeBright : p % 2 === 0 ? PAL.runeCore : PAL.runeDeep;
          setSafe(g, bx + dx, y, cz + dz, rCol, MAT_RUNE);
          continue;
        }

        // 3) 寒铁锻钢刃面与波浪霜纹（metallic_forged）
        let mCol = PAL.steelMid;
        if (fromEdge === 0) {
          mCol = PAL.edgeWhite;
        } else if (fromEdge <= 1.6 + hamonWave * 0.5) {
          mCol = ((y + fromEdge) % 3 === 0) ? PAL.steelSilver : PAL.steelFrost;
        } else if (frac < 0.62) {
          mCol = PAL.steelMid;
        } else {
          mCol = ((y + dz) & 3) === 0 ? PAL.steelShadow : PAL.steelDark;
        }
        setSafe(g, bx + dx, y, cz + dz, mCol, MAT_FORGED);
      }
    }

    // 多层半透霜翼膜背鳍（沿刀背外侧 +x 羽状展开，每 6 格一片向上斜掠的半透冰翼膜，y = 40..100）
    if (y >= 40 && y <= 100) {
      const finPhase = (y - 40) % 6;
      if (finPhase <= 3) {
        const sx = bx + xSpine + 1;
        const finCol = finPhase === 3 ? PAL.iceShimmer : finPhase === 2 ? PAL.iceBright : finPhase === 1 ? PAL.iceMid : PAL.iceDeep;
        setSafe(g, sx, y, cz, finCol, MAT_CRYSTAL);
        if (finPhase >= 1 && finPhase <= 2) {
          setSafe(g, sx, y, cz + 1, PAL.iceMid, MAT_CRYSTAL);
          setSafe(g, sx, y, cz - 1, PAL.iceMid, MAT_CRYSTAL);
        }
        if (finPhase >= 2) {
          setSafe(g, sx + 1, y, cz, finPhase === 3 ? PAL.iceShimmer : PAL.iceBright, MAT_CRYSTAL);
        }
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

export const entryId = 'c7_apex_gear_frostwing_icedrake';
export const kineticParts = Object.freeze([]);
