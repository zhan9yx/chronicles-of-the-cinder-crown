/**
 * @file src/content/packs/weapons_tools/mh_monster_forged_gear/p4w_wep_frosthorn_greatsword.js
 * Phase 4 Part B 便携武器精雕：霜角大剑（c6_mhg_wep_frosthorn_greatsword）
 * 1.75m 人类双手大剑比例（全长约 1.60m，护手宽约 0.50m，厚约 0.16m，VS = 1/80m），无底座。
 * 结构包含：冰晶配重剑首与四爪锻铁托座、交叉缠绕双手皮革剑柄、双曲巨兽霜角护手与中央冰核、
 * 宽阔锻钢双刃大剑（metallic_forged）+ 冰蓝半透结晶中脊（translucent_crystal）+ 冰霜符文槽（emissive_rune）。
 */

import {
  MASTER,
  finish,
  grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export { MASTER };

const VS = 1 / 80; // 0.0125m/体素
const DEFAULT_ID = 'c6_mhg_wep_frosthorn_greatsword';

// 实际占位外包尺寸（米）
const SIZE_M = Object.freeze([0.5375, 1.6, 0.1375]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: {
    tags: ['weapon', 'greatsword', 'melee', 'monster_forged', 'portable'],
    mounts: [
      { kind: 'display', at: [0, 0, 0], rotation: [0, 0, 0, 1], sizeM: SIZE_M },
      { kind: 'surface', at: [0, 0, 0], rotation: [0, 0, 0, 1], sizeM: SIZE_M },
    ],
  },
});

export const furnishingMeta = Object.freeze({
  category: 'weapon_tool',
  subcategory: 'greatsword',
  sizeM: SIZE_M,
  interactionSockets: [],
});

// 材质通道
const MAT_SOLID = 'forged_metal';
const MAT_FORGED = 'forged_metal';
const MAT_BRASS = 'brass';
const MAT_FUR = 'fur';
const MAT_PLASTER = 'plaster';
const MAT_CRYSTAL = 'ice';
const MAT_RUNE = 'emissive_rune';

// 22 阶寒铁、霜刃、冰晶、角质与鞍革色板（全整数 RGB）
const PAL = Object.freeze({
  // 锻钢与寒铁刃面
  steelVoid: 0x222c38,
  steelDark: 0x324354,
  steelMid: 0x526b82,
  steelFrost: 0x7da2bd,
  silverTrim: 0xb2cfe0,
  edgeBright: 0xd9f0fa,
  // 冰蓝半透结晶脊与配重冰晶
  iceDeep: 0x1e6e9c,
  iceMid: 0x3fa3d6,
  iceFacet: 0x74d2f5,
  iceHighlight: 0xc2f2ff,
  // 冰霜符文槽自发光色阶
  runeCore: 0x2ed4ff,
  runeBright: 0x9ef4ff,
  // 巨兽霜角护手角质色阶
  hornBase: 0x45505e,
  hornMid: 0x8796a6,
  hornPale: 0xc8d4de,
  hornTip: 0xeef6fa,
  // 双手皮革缠柄
  leatherDark: 0x332018,
  leatherMid: 0x593828,
  leatherWarm: 0x7d5139,
  leatherTrim: 0xa67351,
  // 金属铆扣与箍环
  bronzeAccent: 0x9c7b4c,
  brassPin: 0xc9a363,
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
    const steps = Math.max(1, Math.ceil(dist * 2.6));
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

function bladeHalfWidth(y) {
  if (y < 40 || y > 127) return 0;
  if (y <= 46) {
    // 剑格上方微收的强刃根部（ricasso）与冰棘肩角
    return y <= 43 ? 8 : 10;
  }
  if (y <= 104) {
    // 宽阔微收的大剑主刃身
    const t = (y - 46) / 58;
    return Math.round(10 - t * 2.2);
  }
  // 锋利菱形剑尖收束至 y = 127
  const t = (y - 104) / 23;
  return Math.max(1, Math.round(8 * (1 - Math.pow(t, 1.15))));
}

export function build(idOrCtx = {}, maybeCtx) {
  const isId = typeof idOrCtx === 'string';
  const entryId = isId ? idOrCtx : (idOrCtx?.id || DEFAULT_ID);
  const ctx = (isId ? maybeCtx : idOrCtx) || {};
  const lodLevel = ctx.lodLevel ?? ctx.lod ?? 0;

  // 网格尺寸：X=56 (0.70m), Y=132 (1.65m), Z=22 (0.275m)
  const rawG = grid(56, 132, 22, VS);
  rawG.materialKeys = [MAT_SOLID];
  rawG._matIndexByKey = new Map([[MAT_SOLID, 1]]);
  const g = _w7CraftPaint(rawG, 'metal');
  const cx = 28;
  const cz = 11;

  // ---------------------------------------------------------------------------
  // 1. 冰晶配重剑首与四爪寒铁托座（y = 0..11，底尖贴地 y = 0）
  // ---------------------------------------------------------------------------
  for (let y = 0; y <= 10; y += 1) {
    const r = y <= 5 ? 0.9 + y * 0.72 : 4.5 - (y - 5) * 0.55;
    const ri = Math.ceil(r);
    for (let dx = -ri; dx <= ri; dx += 1) {
      for (let dz = -ri; dz <= ri; dz += 1) {
        const d = Math.hypot(dx, dz);
        if (d > r + 0.1) continue;
        // 四向寒铁爪托包覆冰晶两侧
        const isClaw = y >= 4 && y <= 9 && (Math.abs(dx) <= 1 || Math.abs(dz) <= 1) && d >= r - 1.1;
        const isTipCap = y <= 1;
        const isCollar = y >= 9;
        if (isTipCap || isCollar || isClaw) {
          const mCol = isTipCap ? PAL.silverTrim : isCollar ? PAL.steelMid : PAL.steelDark;
          setSafe(g, cx + dx, y, cz + dz, mCol, MAT_FORGED);
        } else {
          const cCol = d < r * 0.45 ? PAL.iceHighlight : ((dx + y + dz) & 1) === 0 ? PAL.iceFacet : PAL.iceMid;
          setSafe(g, cx + dx, y, cz + dz, cCol, MAT_CRYSTAL);
        }
      }
    }
  }
  // 剑首与剑柄衔接铜铁环
  for (let dx = -3; dx <= 3; dx += 1) {
    for (let dz = -2; dz <= 2; dz += 1) {
      if (dx * dx / 9 + dz * dz / 4 <= 1.05) {
        setSafe(g, cx + dx, 11, cz + dz, Math.abs(dx) === 3 ? PAL.brassPin : PAL.steelMid, Math.abs(dx) === 3 ? MAT_BRASS : MAT_FORGED);
      }
    }
  }

  // ---------------------------------------------------------------------------
  // 2. 皮革缠绕双手剑柄（y = 12..34，椭圆截面 + 菱形斜缠带 + 中段箍环）
  // ---------------------------------------------------------------------------
  for (let y = 12; y <= 34; y += 1) {
    const isMidRing = y === 22 || y === 23;
    const isTopCollar = y >= 33;
    const rx = isMidRing ? 2.8 : isTopCollar ? 3.2 : 2.35;
    const rz = isMidRing ? 2.3 : isTopCollar ? 2.6 : 1.95;
    for (let dx = -4; dx <= 4; dx += 1) {
      for (let dz = -3; dz <= 3; dz += 1) {
        const norm = (dx * dx) / (rx * rx) + (dz * dz) / (rz * rz);
        if (norm > 1.05) continue;
        if (isMidRing || isTopCollar) {
          const isAccent = norm > 0.72 && (dx === 0 || dz === 0);
          const col = isAccent ? PAL.bronzeAccent : PAL.steelDark;
          setSafe(g, cx + dx, y, cz + dz, col, isAccent ? MAT_BRASS : MAT_FORGED);
        } else {
          // 交叉皮革缠带纹理
          const bandA = (y + dx + dz) % 4 === 0;
          const bandB = (y - dx + dz + 16) % 4 === 0;
          const col = bandA && bandB
            ? PAL.leatherTrim
            : bandA
            ? PAL.leatherWarm
            : bandB
            ? PAL.leatherMid
            : PAL.leatherDark;
          setSafe(g, cx + dx, y, cz + dz, col, MAT_FUR);
        }
      }
    }
  }

  // ---------------------------------------------------------------------------
  // 3. 中央寒铁剑格座 + 冰核宝石 + 双曲巨兽霜角护手（y = 33..54）
  // ---------------------------------------------------------------------------
  // 中央重型剑格座
  for (let y = 34; y <= 43; y += 1) {
    const hw = y <= 36 ? 7 : y <= 40 ? 9 : 7;
    const hd = y <= 36 ? 3 : y <= 40 ? 4 : 3;
    for (let dx = -hw; dx <= hw; dx += 1) {
      for (let dz = -hd; dz <= hd; dz += 1) {
        const edge = Math.abs(dx) >= hw - 1 || Math.abs(dz) >= hd - 1 || y === 34 || y === 43;
        const col = edge ? PAL.steelFrost : Math.abs(dx) <= 3 ? PAL.steelDark : PAL.steelMid;
        setSafe(g, cx + dx, y, cz + dz, col, MAT_FORGED);
      }
    }
  }

  // 剑格正反面镶嵌菱形冰晶核心（ice + emissive_rune 内核）
  for (const sideZ of [-1, 1]) {
    for (let dy = -3; dy <= 3; dy += 1) {
      for (let dx = -2; dx <= 2; dx += 1) {
        const manh = Math.abs(dx) * 1.2 + Math.abs(dy) * 0.9;
        if (manh > 3.1) continue;
        const z = cz + sideZ * (manh <= 1.2 ? 5 : 4);
        const isCore = manh <= 1.2;
        setSafe(g, cx + dx, 38 + dy, z, isCore ? PAL.runeBright : PAL.iceFacet, isCore ? MAT_RUNE : MAT_CRYSTAL);
        if (isCore) {
          setSafe(g, cx + dx, 38 + dy, cz + sideZ * 4, PAL.iceMid, MAT_CRYSTAL);
        }
      }
    }
  }

  // 双曲巨兽霜角护手（向两侧外展并优雅上挑，附角质节纹与悬垂冰锥）
  for (const side of [-1, 1]) {
    fillTube(
      g,
      [
        [cx + side * 6, 38, cz],
        [cx + side * 12, 37, cz + side * 1],
        [cx + side * 17, 40, cz + side * 1],
        [cx + side * 20, 46, cz],
        [cx + side * 19, 52, cz - side * 1],
      ],
      (seg, t) => {
        if (seg === 0) return 3.3 - t * 0.4;
        if (seg === 1) return 2.9 - t * 0.5;
        if (seg === 2) return 2.4 - t * 0.7;
        return 1.7 - t * 1.0;
      },
      (x, y, z, seg, t) => {
        if (seg === 0 && t < 0.55) return PAL.steelDark;
        if (seg === 0) return PAL.hornBase;
        if (seg === 1) return ((Math.round(x) + Math.round(y)) % 3 === 0) ? PAL.hornBase : PAL.hornMid;
        if (seg === 2) return ((Math.round(y)) % 3 === 0) ? PAL.hornMid : PAL.hornPale;
        return t > 0.45 ? PAL.hornTip : PAL.hornPale;
      },
      (x, y, z, seg, t) => (seg === 0 && t < 0.55 ? MAT_FORGED : MAT_PLASTER)
    );

    // 霜角下缘冰晶尖刺（半透结晶）
    fillTube(
      g,
      [
        [cx + side * 13, 35, cz + side * 1],
        [cx + side * 15, 31, cz + side * 1],
      ],
      (seg, t) => 1.3 - t * 0.7,
      (x, y) => (y <= 32 ? PAL.iceHighlight : PAL.iceFacet),
      MAT_CRYSTAL
    );
  }

  // ---------------------------------------------------------------------------
  // 4. 宽阔霜冰大剑刃：锻钢双刃（metallic_forged）+ 半透冰晶中脊（translucent_crystal）+ 符文槽（emissive_rune）
  // ---------------------------------------------------------------------------
  for (let y = 41; y <= 127; y += 1) {
    const hw = bladeHalfWidth(y);
    for (let dx = -hw; dx <= hw; dx += 1) {
      const ax = Math.abs(dx);
      const fromEdge = hw - ax; // 0 = 最外刀锋

      // 双面菱形剖面厚度：刃缘锐薄，近脊厚实
      const maxThick = y > 112 ? Math.max(1, Math.round((128 - y) * 0.22)) : 3;
      const halfZ = fromEdge === 0 ? 0 : Math.min(maxThick, fromEdge);

      for (let dz = -halfZ; dz <= halfZ; dz += 1) {
        const az = Math.abs(dz);
        const onOuterSurface = az === halfZ;

        // 中央半透结晶脊（ax <= 2, y = 44..116）
        const onCrystalSpine = y >= 44 && y <= 116 && ax <= (y > 102 ? 1 : 2);
        // 冰霜符文槽（沿血槽两侧律动发光，y = 48..106）
        const runePeriod = (y - 48) % 10;
        const onRuneGroove =
          onOuterSurface &&
          y >= 48 &&
          y <= 106 &&
          (
            (ax === 3 && (runePeriod === 1 || runePeriod === 2 || runePeriod === 5)) ||
            (ax === 4 && (runePeriod === 2 || runePeriod === 3)) ||
            (ax === 2 && runePeriod === 0)
          );

        if (onRuneGroove) {
          const rCol = runePeriod === 2 ? PAL.runeBright : PAL.runeCore;
          setSafe(g, cx + dx, y, cz + dz, rCol, MAT_RUNE);
          continue;
        }

        if (onCrystalSpine) {
          const cCol =
            ax === 0 && onOuterSurface
              ? PAL.iceHighlight
              : ((ax + y) & 3) === 0
              ? PAL.iceFacet
              : az === 0
              ? PAL.iceDeep
              : PAL.iceMid;
          setSafe(g, cx + dx, y, cz + dz, cCol, MAT_CRYSTAL);
          continue;
        }

        // 锻钢双刃面色阶：外锋霜白 -> 寒蓝刃坡 -> 深铁刃腹
        let sCol = PAL.steelMid;
        if (fromEdge === 0) {
          sCol = PAL.edgeBright;
        } else if (fromEdge === 1) {
          sCol = PAL.silverTrim;
        } else if (fromEdge === 2) {
          sCol = PAL.steelFrost;
        } else if (ax <= 4) {
          sCol = PAL.steelDark;
        } else {
          sCol = ((y + ax) & 7) === 0 ? PAL.steelVoid : PAL.steelMid;
        }
        setSafe(g, cx + dx, y, cz + dz, sCol, MAT_FORGED);
      }

      // 中央隆起冰蓝结晶脊棱（正反两面凸出 1 格形成立体冰脊）
      if (y >= 45 && y <= 110 && ax <= 1) {
        const spineZ = (y > 100 ? 2 : 3) + (ax === 0 ? 1 : 0);
        const spineCol = ax === 0 ? PAL.iceHighlight : PAL.iceFacet;
        setSafe(g, cx + dx, y, cz + spineZ, spineCol, MAT_CRYSTAL);
        setSafe(g, cx + dx, y, cz - spineZ, spineCol, MAT_CRYSTAL);
      }
    }

    // 剑刃下段冰晶锯齿霜棘（y = 50, 62, 74，对称斜向伸出增强怪物素材剪影）
    if (y === 50 || y === 62 || y === 74) {
      const bw = bladeHalfWidth(y);
      for (const side of [-1, 1]) {
        fillTube(
          g,
          [
            [cx + side * (bw - 1), y, cz],
            [cx + side * (bw + 2), y + 3, cz],
          ],
          (seg, t) => 1.15 - t * 0.55,
          (x, yy) => (yy >= y + 2 ? PAL.iceHighlight : PAL.iceFacet),
          MAT_CRYSTAL
        );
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

export const entryId = 'c6_mhg_wep_frosthorn_greatsword';
