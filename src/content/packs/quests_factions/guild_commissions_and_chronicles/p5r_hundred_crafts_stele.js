/**
 * @file src/content/packs/quests_factions/guild_commissions_and_chronicles/p5r_hundred_crafts_stele.js
 * Phase 5 公会编年史纪念碑微体素精雕：百工铭志石碑（c8_chr_hundred_crafts_stele）
 * 纯硬质微体素精雕（VS = 1/32m，宽约 1.34m，高约 2.28m），无水体/布料/植被。
 * 结构包含：贴地厚重须弥座青石碑基（y=0 稳固着地，束腰正面小龛经 g.clear() 精准挖空）、
 * 锻铜包边拱顶青石碑身、碑额锻铜铭牌与三枚微光工匠印记、
 * 碑身正反面浅浮雕工匠锤砧齿轮徽章与麦穗纹章、以及下段鎏金铭文微光点
 * （brass + forged_metal + emissive_rune + ashlar），经 pruneFloatingVoxels 保证 6-连通稳固落地。
 */

import {
  MASTER,
  finish,
  grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export { MASTER };

const VS = 1 / 32; // 0.03125m/体素
const DEFAULT_ID = 'c8_chr_hundred_crafts_stele';

// 实际占位外包尺寸（米，构建后与实测边界严格对齐）
const SIZE_M = Object.freeze([1.3438, 2.2813, 0.7813]);

export const furnishingMeta = Object.freeze({
  category: 'faction_monument',
  subcategory: 'hundred_crafts_stele',
  sizeM: SIZE_M,
  interactionSockets: [
    {
      id: 'stele_front',
      kind: 'control',
      approachLocal: { position: { x: 0, y: 0, z: 0.95 }, yawRad: Math.PI },
      contactLocal: { position: { x: 0, y: 1.0, z: 0.35 }, yawRad: Math.PI },
      exitLocal: { position: { x: 0, y: 0, z: 0.95 }, yawRad: Math.PI },
    },
  ],
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: [
    {
      id: 'stele_chronicle_read',
      kind: 'control',
      socket: 'stele_front',
      at: [0, 1.0, 0.35],
      rotation: [0, 0, 0, 1],
    },
  ],
});

// 材质通道
const MAT_SOLID = 'ashlar';
const MAT_FORGED = 'brass';
const MAT_STEEL = 'forged_metal';
const MAT_EMISSIVE = 'emissive_rune';

// 20 阶青石碑体、须弥座深岩、锻铜包边、鎏金麦穗锤砧与微光工匠印记色板（全整数 RGB）
const PAL = Object.freeze({
  // 青石碑身与须弥座层次
  blueStoneHi: 0x9aa8b8,
  blueStoneLight: 0x7c8b9c,
  blueStoneMid: 0x5d6b7d,
  blueStoneDark: 0x414d5c,
  blueStoneDeep: 0x2a3340,
  slateRecess: 0x1c222b,
  // 锻铜铭牌、包边与齿轮徽章（metallic_forged）
  bronzeSpec: 0xffebb0,
  bronzeBright: 0xebb854,
  bronzeMid: 0xb88128,
  bronzeDark: 0x7a5114,
  bronzeDeep: 0x4a2f0a,
  // 精钢锤砧浮雕（metallic_forged）
  steelBright: 0xdbe4f0,
  steelMid: 0x8b98ab,
  steelDark: 0x4b5566,
  // 鎏金麦穗纹章
  wheatGold: 0xf7cf59,
  wheatAmber: 0xc98b24,
  // 三枚微光工匠印记与铭文微光点（emissive_rune）
  runeGold: 0xffe678,
  runeWarm: 0xffa833,
  runeCyan: 0x66f0ff,
  runeRuby: 0xff526b,
});

function setV(g, x, y, z, color, mat = MAT_SOLID) {
  const ix = Math.round(x);
  const iy = Math.round(y);
  const iz = Math.round(z);
  if (ix < 0 || ix >= g.dimX || iy < 0 || iy >= g.dimY || iz < 0 || iz >= g.dimZ) return;
  g.set(ix, iy, iz, color, mat);
}

function clearV(g, x, y, z) {
  const ix = Math.round(x);
  const iy = Math.round(y);
  const iz = Math.round(z);
  if (ix < 0 || ix >= g.dimX || iy < 0 || iy >= g.dimY || iz < 0 || iz >= g.dimZ) return;
  g.clear(ix, iy, iz);
}

/**
 * 构建贴地厚重须弥座青石碑基（下枋 -> 束腰与镂空小龛 -> 仰莲上枭，y = 0..17，稳固着地 y = 0）。
 */
function buildSumeruPlinthBase(g, cx, cz) {
  for (let y = 0; y <= 16; y += 1) {
    // 经典须弥座轮廓：下阔(rx=21,rz=12) -> 束腰内收(rx=16,rz=8) -> 上枭外展(rx=19,rz=10) -> 碑托(rx=16,rz=8)
    let rx = 20;
    let rz = 11;
    if (y <= 2) { rx = 21; rz = 12; }
    else if (y <= 4) { rx = 19; rz = 10; }
    else if (y <= 10) { rx = 16; rz = 8; }
    else if (y <= 13) { rx = 19; rz = 10; }
    else { rx = 16; rz = 7; }

    for (let dx = -rx; dx <= rx; dx += 1) {
      for (let dz = -rz; dz <= rz; dz += 1) {
        // 四角柔和倒角
        if (Math.abs(dx) === rx && Math.abs(dz) === rz) continue;
        const onOuter = Math.abs(dx) >= rx - 1 || Math.abs(dz) >= rz - 1;
        const isCorner = Math.abs(dx) >= rx - 2 && Math.abs(dz) >= rz - 2;

        // 束腰四角立锻铜力柱、上下枭缘镶锻铜边
        const isBronzePillar = y >= 5 && y <= 10 && isCorner;
        const isBronzeTrim = (y === 4 || y === 12 || y === 13 || y === 16) && onOuter;
        // 仰莲阶梯花瓣浮雕纹（y = 11..12）
        const isLotusPetal = (y === 11 || y === 12) && onOuter && ((Math.abs(dx) + Math.abs(dz)) % 3 === 0);

        if (isBronzePillar) {
          setV(g, cx + dx, y, cz + dz, Math.abs(dx) === rx ? PAL.bronzeBright : PAL.bronzeMid, MAT_FORGED);
        } else if (isBronzeTrim) {
          setV(g, cx + dx, y, cz + dz, y === 13 || y === 16 ? PAL.bronzeSpec : PAL.bronzeMid, MAT_FORGED);
        } else if (isLotusPetal) {
          setV(g, cx + dx, y, cz + dz, PAL.blueStoneHi, MAT_SOLID);
        } else {
          const ashlar = ((Math.floor((dx + 30) / 4) + Math.floor(y / 2)) & 1);
          const col = y === 0
            ? PAL.blueStoneDeep
            : (y >= 5 && y <= 10 && !isCorner
              ? (onOuter ? PAL.blueStoneDark : PAL.slateRecess)
              : (ashlar ? PAL.blueStoneLight : PAL.blueStoneMid));
          setV(g, cx + dx, y, cz + dz, col, MAT_SOLID);
        }
      }
    }
  }

  // 须弥座束腰正面中央用 g.clear() 挖出微型供铭小龛（y = 6..9, dx = -3..3, z = cz + 6..cz + 8）
  for (let y = 6; y <= 9; y += 1) {
    for (let dx = -3; dx <= 3; dx += 1) {
      if (y === 9 && Math.abs(dx) === 3) continue;
      clearV(g, cx + dx, y, cz + 8);
      clearV(g, cx + dx, y, cz + 7);
    }
  }
  // 小龛内嵌一枚暖金工匠火种微光点
  setV(g, cx, 6, cz + 7, PAL.bronzeMid, MAT_FORGED);
  setV(g, cx, 7, cz + 7, PAL.runeGold, MAT_EMISSIVE);
}

/**
 * 构建拱顶青石碑身、左右锻铜包边与顶冠锁石（y = 16..72）。
 */
function buildArchedSteleBody(g, cx, cz) {
  const halfW = 14;
  const halfD = 4;
  const archBaseY = 56;
  const archR = 14.2;

  for (let y = 16; y <= 71; y += 1) {
    let curHalfW = halfW;
    if (y > archBaseY) {
      const dy = y - archBaseY;
      if (dy > archR) continue;
      curHalfW = Math.floor(Math.sqrt(Math.max(0, archR * archR - dy * dy)));
    }

    for (let dx = -curHalfW; dx <= curHalfW; dx += 1) {
      const distArch = y > archBaseY ? Math.hypot(dx, y - archBaseY) : Math.abs(dx);
      const isOuterBorder = (y <= archBaseY && Math.abs(dx) >= curHalfW - 1)
        || (y > archBaseY && distArch >= archR - 1.6);
      const isInnerFrame = !isOuterBorder
        && ((y <= archBaseY && Math.abs(dx) === curHalfW - 2)
          || (y > archBaseY && distArch >= archR - 2.6 && distArch < archR - 1.6)
          || y === 17);

      for (let dz = -halfD; dz <= halfD; dz += 1) {
        // 碑面中央略作 1 体素内凹形成石碑框边层次
        const isFace = Math.abs(dz) === halfD;
        if (isFace && !isOuterBorder && !isInnerFrame && y >= 18 && y <= 55 && Math.abs(dx) <= 11) {
          continue;
        }

        if (isOuterBorder) {
          // 外缘锻铜包边与转角铆钉
          const isRivet = (Math.abs(dz) === halfD - 1) && (y % 6 === 0);
          const col = isRivet
            ? PAL.bronzeSpec
            : (Math.abs(dz) >= halfD - 1 ? PAL.bronzeBright : PAL.bronzeDark);
          setV(g, cx + dx, y, cz + dz, col, MAT_FORGED);
        } else if (isInnerFrame) {
          setV(g, cx + dx, y, cz + dz, PAL.blueStoneHi, MAT_SOLID);
        } else {
          const grain = ((Math.abs(dx) * 3 + y * 5 + dz * 7) & 7);
          const col = grain <= 1
            ? PAL.blueStoneLight
            : (grain >= 6 ? PAL.blueStoneDark : PAL.blueStoneMid);
          setV(g, cx + dx, y, cz + dz, col, MAT_SOLID);
        }
      }
    }
  }

  // 拱顶中央锻铜徽冠顶饰（y = 69..73）
  for (let y = 69; y <= 72; y += 1) {
    const hw = y <= 70 ? 3 : (y === 71 ? 2 : 1);
    for (let dx = -hw; dx <= hw; dx += 1) {
      for (let dz = -2; dz <= 2; dz += 1) {
        if (Math.abs(dx) === hw && Math.abs(dz) === 2) continue;
        const isGem = y === 71 && dx === 0 && Math.abs(dz) === 2;
        setV(g, cx + dx, y, cz + dz, isGem ? PAL.runeGold : (y === 72 ? PAL.bronzeSpec : PAL.bronzeBright), isGem ? MAT_EMISSIVE : MAT_FORGED);
      }
    }
  }
}

/**
 * 在石碑正反两面雕刻碑额锻铜铭牌、三枚微光工匠印记、工匠锤砧齿轮徽章、麦穗浅浮雕与鎏金铭文。
 */
function buildSteleBasReliefs(g, cx, cz) {
  for (const side of [1, -1]) {
    const faceZ = cz + side * 4;
    const baseZ = cz + side * 3;

    // 1. 碑额锻铜铭牌（y = 57..63, dx = -8..8）与三枚微光工匠印记（金/青/红）
    for (let y = 57; y <= 63; y += 1) {
      const hw = y === 57 || y === 63 ? 6 : 8;
      for (let dx = -hw; dx <= hw; dx += 1) {
        const isRim = Math.abs(dx) === hw || y === 57 || y === 63;
        setV(g, cx + dx, y, faceZ, isRim ? PAL.bronzeSpec : PAL.bronzeDark, MAT_FORGED);
      }
    }
    // 三枚发光工匠宗师印记（左：青锻火印，中：金皇冠印，右：绯炼金印）
    const seals = [
      { sx: -4, col: PAL.runeCyan },
      { sx: 0,  col: PAL.runeGold },
      { sx: 4,  col: PAL.runeRuby },
    ];
    for (const sl of seals) {
      setV(g, cx + sl.sx, 60, faceZ, sl.col, MAT_EMISSIVE);
      setV(g, cx + sl.sx, 61, faceZ, sl.col, MAT_EMISSIVE);
      setV(g, cx + sl.sx, 59, faceZ, PAL.bronzeSpec, MAT_FORGED);
    }

    // 2. 中央工匠齿轮徽章圆环（圆心 y = 43, r = 7.2..9.0，外缘 12 齿）
    const gearY = 43;
    for (let dx = -10; dx <= 10; dx += 1) {
      for (let dy = -10; dy <= 10; dy += 1) {
        const d = Math.hypot(dx, dy);
        const ang = Math.atan2(dy, dx);
        const tooth = Math.sin(ang * 12) > 0.35 ? 1.0 : 0;
        if (d >= 7.0 && d <= 8.4 + tooth) {
          setV(g, cx + dx, gearY + dy, faceZ, d > 8.1 ? PAL.bronzeSpec : PAL.bronzeBright, MAT_FORGED);
        } else if (d < 7.0) {
          // 徽章圆盘深青石底衬
          setV(g, cx + dx, gearY + dy, baseZ, PAL.slateRecess, MAT_SOLID);
        }
      }
    }

    // 3. 齿轮徽章中央浅浮雕：工匠铁砧（下方 y = 39..42）与交叉锻锤（上方 y = 42..48）
    // 铁砧（dx = -4..4, y = 39..42）
    for (let dx = -4; dx <= 4; dx += 1) {
      if (Math.abs(dx) <= 3) setV(g, cx + dx, 39, faceZ, PAL.steelDark, MAT_STEEL);
      if (Math.abs(dx) <= 2) setV(g, cx + dx, 40, faceZ, PAL.steelMid, MAT_STEEL);
      setV(g, cx + dx, 41, faceZ, dx <= -3 ? PAL.steelBright : PAL.steelMid, MAT_STEEL);
      if (dx >= -3 && dx <= 3) setV(g, cx + dx, 42, faceZ, PAL.steelBright, MAT_STEEL);
    }
    // 锻锤（柄斜穿 + 精钢锤头位于右上）
    for (let i = -3; i <= 4; i += 1) {
      setV(g, cx + i, 44 + Math.round(i * 0.7), faceZ, PAL.bronzeMid, MAT_FORGED);
    }
    for (let ox = -2; ox <= 1; ox += 1) {
      for (let oy = -1; oy <= 1; oy += 1) {
        setV(g, cx - 2 + ox, 46 + oy, faceZ, oy === 1 ? PAL.steelBright : PAL.steelMid, MAT_STEEL);
      }
    }
    // 徽章中心工匠火花亮点
    setV(g, cx, 43, faceZ, PAL.runeWarm, MAT_EMISSIVE);

    // 4. 齿轮两侧对称弯弧金色麦穗纹章浅浮雕（y = 33..53, dx = ±9..±11）
    for (const sX of [-1, 1]) {
      for (let i = 0; i <= 18; i += 1) {
        const t = i / 18;
        const wy = Math.round(33 + t * 19);
        const wx = Math.round(cx + sX * (8.5 + Math.sin(t * Math.PI) * 3.0));
        setV(g, wx, wy, faceZ, PAL.wheatAmber, MAT_FORGED);
        // 交错麦粒浮雕
        if (i % 2 === 0 && i >= 2 && i <= 16) {
          setV(g, wx - sX, wy + 1, faceZ, PAL.wheatGold, MAT_FORGED);
          setV(g, wx + sX, wy, baseZ, PAL.wheatGold, MAT_FORGED);
        }
      }
    }

    // 5. 下段编年史铭文碑面（y = 19..31, dx = -9..9，横排铭文线与鎏金发光铭文点）
    // 上下黄铜分隔线
    for (let dx = -10; dx <= 10; dx += 1) {
      setV(g, cx + dx, 31, faceZ, PAL.bronzeBright, MAT_FORGED);
      setV(g, cx + dx, 19, faceZ, PAL.bronzeMid, MAT_FORGED);
    }
    for (let y = 21; y <= 29; y += 2) {
      for (let dx = -8; dx <= 8; dx += 1) {
        // 模拟刻字断行节奏（每隔 3-4 格留字距）
        if ((Math.abs(dx + y) % 5) === 0) continue;
        const isGlowGlyph = (y === 29 && Math.abs(dx) <= 4 && (dx % 2 === 0))
          || (y === 25 && (dx === -6 || dx === 0 || dx === 6))
          || (y === 21 && (dx === -3 || dx === 3));
        if (isGlowGlyph) {
          setV(g, cx + dx, y, faceZ, PAL.runeGold, MAT_EMISSIVE);
        } else {
          setV(g, cx + dx, y, faceZ, PAL.bronzeMid, MAT_FORGED);
        }
      }
    }
  }
}

export function build(idOrCtx = {}, maybeCtx) {
  const entryId = typeof idOrCtx === 'string' && idOrCtx ? idOrCtx : DEFAULT_ID;
  const ctx = typeof idOrCtx === 'string' ? (maybeCtx || {}) : (idOrCtx || {});

  const rawG = grid(46, 76, 28, VS);
  rawG.materialKeys = ['ashlar'];
  rawG._matIndexByKey = new Map([['ashlar', 1]]);
  const g = _w7CraftPaint(rawG, 'ashlar');
  const cx = 23;
  const cz = 14;

  // 1. 贴地厚重须弥座青石碑基（y = 0..16，束腰正面小龛挖空）
  buildSumeruPlinthBase(g, cx, cz);

  // 2. 锻铜包边拱顶青石碑身与顶冠徽饰（y = 16..72）
  buildArchedSteleBody(g, cx, cz);

  // 3. 正反面碑额锻铜铭牌、三枚微光工匠印记、锤砧齿轮麦穗浅浮雕与鎏金铭文
  buildSteleBasReliefs(g, cx, cz);

  // 清除任何非 6-连通悬空残件，确保整体实心落地
  g.pruneFloatingVoxels({ policy: 'ground' });

  return finish(entryId, g, ctx, {
    atomicSpec,
    furnishingMeta,
  });
}

export const buildVisual = build;

export default {
  id: DEFAULT_ID,
  build,
  buildVisual,
  atomicSpec,
  furnishingMeta,
};

function _w7CraftPaint(g, defaultPreset = 'ashlar') {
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

export const entryId = 'c8_chr_hundred_crafts_stele';
