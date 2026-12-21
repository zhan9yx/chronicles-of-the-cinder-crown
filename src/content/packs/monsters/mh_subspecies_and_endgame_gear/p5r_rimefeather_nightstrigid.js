/**
 * @file src/content/packs/monsters/mh_subspecies_and_endgame_gear/p5r_rimefeather_nightstrigid.js
 * Phase 5 终局亚种顶级魔物素材微体素精雕：霜羽夜枭冰晶枭羽面冠素材（c8_end_part_rimefeather_nightstrigid）
 * 纯硬质微体素精雕（VS = 1/128m），无水体/布料/植被。
 * 结构包含：贴地锻银丝束环与玄曜托座（y=0 稳固着地）、深蓝黑羽与霜白冰晶交错层叠的心形枭首面羽冠
 * （双目凹窝与后颅凹面经 g.clear() 精准挖空）、中央弯钩夜枭骨喙、
 * 以及两侧向上竖起的双簇冰刃耳羽（羽梢闪耀寒星幽蓝光斑，emissive_rune + translucent_crystal + metallic_forged），
 * 经 pruneFloatingVoxels({ policy: 'ground' }) 确保整体实心 6-连通落地。
 */

import {
  MASTER,
  finish,
  grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export { MASTER };

const VS = 1 / 128; // 0.0078125m/体素
const DEFAULT_ID = 'c8_end_part_rimefeather_nightstrigid';

// 实际占位外包尺寸（米，构建后与实测边界严格对齐）
const SIZE_M = Object.freeze([0.3984, 0.4219, 0.1719]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: {
    tags: ['monster_part', 'endgame_part', 'rimefeather_nightstrigid', 'owl_crest', 'rime_feather', 'trophy', 'portable'],
    mounts: [
      { kind: 'display', at: [0, 0, 0], rotation: [0, 0, 0, 1], sizeM: SIZE_M },
      { kind: 'surface', at: [0, 0, 0], rotation: [0, 0, 0, 1], sizeM: SIZE_M },
      { kind: 'cargo', at: [0, 0, 0], rotation: [0, 0, 0, 1], sizeM: SIZE_M },
    ],
  },
});

export const furnishingMeta = Object.freeze({
  category: 'monster_part',
  subcategory: 'rimefeather_nightstrigid_endgame_trophy',
  sizeM: SIZE_M,
  interactionSockets: [],
});

// 材质通道
const MAT_SOLID = 1;
const MAT_FORGED = 'metallic_forged';
const MAT_CRYSTAL = 'translucent_crystal';
const MAT_EMISSIVE = 'emissive_rune';

// 20 阶夜枭深蓝黑羽、霜白冰羽、冰刃晶棱、寒星幽蓝光斑、夜枭骨喙与锻银丝环色板（全整数 RGB）
const PAL = Object.freeze({
  // 深蓝黑羽层次
  nightAbyss: 0x0d101c,
  nightDark: 0x161c33,
  nightIndigo: 0x222d52,
  nightSlate: 0x364775,
  // 霜白冰羽层次
  rimeWhite: 0xf2f7fc,
  rimePale: 0xd0e0f0,
  rimeBlue: 0x9bb8d6,
  // 冰刃耳羽晶壳（translucent_crystal）
  iceEdge: 0xc2f5ff,
  iceCrystal: 0x6ec9f5,
  iceDeep: 0x2e72bd,
  // 寒星幽蓝光斑与夜枭星瞳（emissive_rune）
  starCore: 0xf0ffff,
  starCyan: 0x66e8ff,
  starBlue: 0x2c8cff,
  owlEyeGold: 0xffd966,
  // 弯钩夜枭骨喙
  beakTip: 0x262933,
  beakMid: 0xb8b2a2,
  beakLight: 0xe8e2d3,
  // 锻银丝束环与托座（metallic_forged）
  silverSpec: 0xf2f7ff,
  silverMid: 0x9eb0c9,
  silverDark: 0x526178,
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
 * 构建贴地玄曜八角底座与双道锻银丝束环托架（y = 0..13，稳固着地 y = 0）。
 */
function buildSilverWireStand(g, cx, cz) {
  // 1. 贴地八角底座（y = 0..5）
  for (let y = 0; y <= 5; y += 1) {
    const rx = y <= 1 ? 15.5 : (y <= 3 ? 14.2 : 12.8);
    const rz = y <= 1 ? 10.5 : (y <= 3 ? 9.4 : 8.4);
    for (let dx = -Math.ceil(rx); dx <= Math.ceil(rx); dx += 1) {
      for (let dz = -Math.ceil(rz); dz <= Math.ceil(rz); dz += 1) {
        const ax = Math.abs(dx) / rx;
        const az = Math.abs(dz) / rz;
        const oct = Math.max(ax, az, (ax + az) * 0.72);
        if (oct > 1.0) continue;
        const isSilverWire = (y === 2 || y === 5) && oct > 0.78;
        const isStarStud = y === 5 && oct > 0.85 && (Math.abs(dx) === 7 || dx === 0);
        if (isStarStud) {
          setV(g, cx + dx, y, cz + dz, PAL.starCyan, MAT_EMISSIVE);
        } else if (isSilverWire) {
          setV(g, cx + dx, y, cz + dz, y === 5 ? PAL.silverSpec : PAL.silverMid, MAT_FORGED);
        } else {
          setV(g, cx + dx, y, cz + dz, y === 0 ? PAL.nightAbyss : PAL.nightDark, MAT_SOLID);
        }
      }
    }
  }

  // 2. 中央银丝承托立柱与月牙抱托弧（y = 5..14，承托枭首面羽冠下颌）
  for (let y = 5; y <= 12; y += 1) {
    const hw = y <= 7 ? 3 : 2;
    for (let dx = -hw; dx <= hw; dx += 1) {
      for (let dz = -2; dz <= 2; dz += 1) {
        if (Math.abs(dx) === hw && Math.abs(dz) === 2) continue;
        setV(g, cx + dx, y, cz + dz, y === 8 ? PAL.silverSpec : PAL.silverMid, MAT_FORGED);
      }
    }
  }
  // 左右两道纤细银丝束环向上托住面盘左右腮羽（y = 5..17）
  for (const side of [-1, 1]) {
    let prevX = cx + side * 9;
    for (let y = 5; y <= 16; y += 1) {
      const t = (y - 5) / 11;
      const px = Math.round(cx + side * (9 + Math.sin(t * Math.PI * 0.7) * 5.2));
      for (let x = Math.min(prevX, px); x <= Math.max(prevX, px); x += 1) {
        setV(g, x, y, cz, y >= 14 ? PAL.silverSpec : PAL.silverMid, MAT_FORGED);
        setV(g, x, y, cz + 1, PAL.silverDark, MAT_FORGED);
      }
      prevX = px;
    }
  }
}

/**
 * 构建深蓝黑羽与霜白冰晶交错的心形枭首面羽冠与中央弯钩夜枭骨喙（y = 10..35）。
 */
function buildOwlFacialCrownAndBeak(g, cx, cz) {
  const faceY = 23.0;

  // 1. 心形双瓣枭首面羽盘主体（由左右重叠双圆面盘 + 放射羽片边缘构成）
  for (let y = 10; y <= 34; y += 1) {
    for (let dx = -19; dx <= 19; dx += 1) {
      // 双瓣面盘距离场：左右两心 (cx ± 6.5, y = 23.5) + 下巴收尖
      const dLeft = Math.hypot((dx + 6.2) / 11.2, (y - 23.5) / 10.2);
      const dRight = Math.hypot((dx - 6.2) / 11.2, (y - 23.5) / 10.2);
      const dChin = Math.hypot(dx / 9.0, (y - 16.5) / 7.2);
      const discMin = Math.min(dLeft, dRight, dChin);

      // 外缘放射状锯齿羽毛尖轮廓（打破光滑圆盘，呈现立体分层羽冠）
      const ang = Math.atan2(y - faceY, dx);
      const featherNotch = 1 + 0.08 * Math.sin(ang * 18);
      if (discMin > featherNotch) continue;

      // 面盘前后厚拱形（中央厚 dz = -4..+5，边缘削薄）
      const thickF = Math.max(1.2, 4.6 * (1 - discMin * 0.72));
      const archZ = (1 - discMin * discMin) * 2.4;

      for (let dz = -Math.ceil(thickF); dz <= Math.ceil(thickF); dz += 1) {
        if (Math.abs(dz) > thickF) continue;
        const pz = cz + archZ + dz;
        const isFront = dz >= Math.floor(thickF) - 0.2;
        const isOuterTip = discMin > 0.86;
        // 同心面羽环纹与放射羽轴
        const radialRay = Math.sin(ang * 18);
        const isRimeRing = discMin > 0.56 && discMin < 0.74;
        const isStarTip = isOuterTip && isFront && (radialRay > 0.78);

        if (isStarTip) {
          setV(g, cx + dx, y, pz, y > 24 ? PAL.starCore : PAL.starCyan, MAT_EMISSIVE);
        } else if (isOuterTip) {
          setV(g, cx + dx, y, pz, radialRay > 0 ? PAL.iceEdge : PAL.nightIndigo, radialRay > 0 ? MAT_CRYSTAL : MAT_SOLID);
        } else if (!isFront) {
          setV(g, cx + dx, y, pz, dz < -1 ? PAL.nightAbyss : PAL.nightDark, MAT_SOLID);
        } else if (isRimeRing) {
          setV(g, cx + dx, y, pz, radialRay > 0.1 ? PAL.rimeWhite : PAL.rimePale, MAT_SOLID);
        } else if (discMin < 0.44) {
          // 眼周内盘霜白与淡冰蓝放射羽
          setV(g, cx + dx, y, pz, radialRay > 0 ? PAL.rimePale : PAL.rimeBlue, MAT_SOLID);
        } else {
          // 外盘深蓝黑羽交错冰霜条纹
          setV(g, cx + dx, y, pz, radialRay > 0.35 ? PAL.nightSlate : PAL.nightIndigo, MAT_SOLID);
        }
      }
    }
  }

  // 2. 用 g.clear() 精准挖空左右夜枭眼窝凹槽与背面颅腔（严禁 colorHex = 0）
  for (const side of [-1, 1]) {
    const ex = cx + side * 6.5;
    const ey = 23.5;
    for (let ox = -3; ox <= 3; ox += 1) {
      for (let oy = -3; oy <= 3; oy += 1) {
        const d = Math.hypot(ox, oy);
        if (d <= 2.9) {
          for (let dz = 4; dz <= 8; dz += 1) {
            clearV(g, ex + ox, ey + oy, cz + dz);
          }
        }
      }
    }
    // 眼窝深处嵌入锐利夜枭星金/幽蓝发光灵眸
    for (let ox = -1; ox <= 1; ox += 1) {
      for (let oy = -1; oy <= 1; oy += 1) {
        if (Math.abs(ox) + Math.abs(oy) <= 1) {
          const isPupil = ox === 0 && oy === 0;
          setV(g, ex + ox, ey + oy, cz + 4, isPupil ? PAL.starCore : PAL.owlEyeGold, MAT_EMISSIVE);
        }
      }
    }
  }
  // 背面凹面减重挖空
  for (let y = 16; y <= 28; y += 1) {
    for (let dx = -7; dx <= 7; dx += 1) {
      if ((dx / 7) * (dx / 7) + ((y - 22) / 6) * ((y - 22) / 6) <= 0.72) {
        clearV(g, cx + dx, y, cz - 4);
        clearV(g, cx + dx, y, cz - 3);
      }
    }
  }

  // 3. 中央弯钩夜枭骨喙（位于双目之间下方 y = 13..22，向前伸出再锋锐向下勾弯）
  const beakSteps = 22;
  for (let i = 0; i <= beakSteps; i += 1) {
    const t = i / beakSteps;
    const py = 21.5 - Math.pow(t, 1.35) * 9.5;
    const pz = cz + 4.8 + Math.sin(t * Math.PI * 0.72) * 5.6 - Math.pow(t, 2.2) * 1.4;
    const hw = Math.max(0.6, 2.8 * (1 - t * 0.85));
    const hz = Math.max(0.6, 2.5 * (1 - t * 0.75));
    for (let dx = -Math.ceil(hw); dx <= Math.ceil(hw); dx += 1) {
      for (let dz = -Math.ceil(hz); dz <= Math.ceil(hz); dz += 1) {
        if ((dx / hw) * (dx / hw) + (dz / hz) * (dz / hz) > 1.0) continue;
        const isRidge = Math.abs(dx) <= 0.6 && dz > 0;
        const col = t > 0.72
          ? PAL.beakTip
          : (isRidge ? PAL.beakLight : (t < 0.25 ? PAL.beakLight : PAL.beakMid));
        setV(g, cx + dx, py, pz + dz, col, t > 0.72 ? MAT_FORGED : MAT_SOLID);
      }
    }
  }
}

/**
 * 雕刻左右对称向上竖起的双簇冰刃耳羽（三层扇展冰晶羽刃 + 寒星幽蓝光斑 + 锻银丝束环，y = 26..56）。
 */
function buildIceBladeEarTufts(g, cx, cz) {
  for (const side of [-1, 1]) {
    // 耳簇根部锻银丝束环（y = 27..30）
    const rootX = cx + side * 8.5;
    const rootY = 28.5;
    for (let y = 27; y <= 30; y += 1) {
      for (let ox = -3; ox <= 3; ox += 1) {
        for (let oz = -2; oz <= 2; oz += 1) {
          const d = Math.hypot(ox, oz);
          if (d <= 3.1 && d >= 1.8) {
            setV(g, rootX + ox, y, cz + 1 + oz, y === 29 ? PAL.silverSpec : PAL.silverMid, MAT_FORGED);
          }
        }
      }
    }

    // 每侧 3 根错落扇展的冰刃耳羽（主冰刃最高直刺 y = 56，内外副冰刃形成锋锐层次）
    const plumes = [
      // 主长冰刃耳羽
      { ox: 0,           oy: 0,  len: 28.5, flareX: side * 12.5, curlZ: -3.2, maxW: 3.6, isMain: true },
      // 外侧副冰刃耳羽
      { ox: side * 2.4,  oy: -1, len: 21.5, flareX: side * 15.0, curlZ: -1.8, maxW: 2.8, isMain: false },
      // 内侧眉冠冰晶羽刺
      { ox: -side * 1.8, oy: 1,  len: 17.5, flareX: side * 6.0,  curlZ: 1.5,  maxW: 2.4, isMain: false },
    ];

    for (const pl of plumes) {
      const steps = Math.round(pl.len * 1.6);
      for (let i = 0; i <= steps; i += 1) {
        const t = i / steps;
        const px = rootX + pl.ox + pl.flareX * Math.pow(t, 1.12);
        const py = rootY + pl.oy + pl.len * Math.pow(t, 0.94);
        const pz = cz + 1.0 + pl.curlZ * t * t;

        // 刀刃状羽片包络：中下段宽展，末端削成锐利冰刃尖
        const hw = Math.max(0.55, pl.maxW * Math.sin(Math.pow(t, 0.65) * Math.PI * 0.92) + (1 - t) * 0.9);
        const hz = Math.max(0.65, 1.8 * (1 - t * 0.68));

        for (let u = -Math.ceil(hw); u <= Math.ceil(hw); u += 1) {
          const fu = hw > 0 ? Math.abs(u) / hw : 0;
          if (fu > 1.02) continue;
          const localZ = hz * (1 - fu * 0.65);
          for (let dz = -Math.ceil(localZ); dz <= Math.ceil(localZ); dz += 1) {
            if (Math.abs(dz) > localZ + 0.1) continue;
            const isRachis = fu < 0.24;
            const isBladeEdge = fu > 0.72;
            const isStarTip = t > 0.82 || (pl.isMain && isRachis && t > 0.55 && ((i % 5) === 0));

            let col = PAL.nightIndigo;
            let mat = MAT_SOLID;
            if (isStarTip) {
              col = t > 0.90 ? PAL.starCore : PAL.starCyan;
              mat = MAT_EMISSIVE;
            } else if (isBladeEdge) {
              col = t > 0.45 ? PAL.iceEdge : PAL.iceCrystal;
              mat = MAT_CRYSTAL;
            } else if (isRachis) {
              col = t > 0.5 ? PAL.silverSpec : PAL.rimeWhite;
              mat = t > 0.5 ? MAT_FORGED : MAT_SOLID;
            } else if (t > 0.55) {
              col = dz > 0 ? PAL.rimePale : PAL.iceDeep;
              mat = dz > 0 ? MAT_SOLID : MAT_CRYSTAL;
            } else {
              col = dz > 0 ? PAL.nightSlate : PAL.nightDark;
            }

            setV(g, px + u, py, pz + dz, col, mat);
          }
        }
      }
    }
  }
}

export function build(idOrCtx = {}, maybeCtx) {
  const entryId = typeof idOrCtx === 'string' && idOrCtx ? idOrCtx : DEFAULT_ID;
  const ctx = typeof idOrCtx === 'string' ? (maybeCtx || {}) : (idOrCtx || {});

  const g = _w7CraftPaint(grid(60, 62, 36, VS));
  const cx = 30;
  const cz = 17;

  // 1. 贴地玄曜八角底座与双道锻银丝束环托架（y = 0..16）
  buildSilverWireStand(g, cx, cz);

  // 2. 深蓝黑羽与霜白冰晶交错的心形枭首面羽冠与中央弯钩夜枭骨喙（眼窝/背腔挖空）
  buildOwlFacialCrownAndBeak(g, cx, cz);

  // 3. 两侧向上竖起的双簇冰刃耳羽（寒星幽蓝光斑 + 锻银丝束环）
  buildIceBladeEarTufts(g, cx, cz);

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

function _w7CraftPaint(g, defaultPreset = 'feather') {
  if (!g || g._w7CraftPainted) return g;
  g._w7CraftPainted = true;
  const cache = new Map();
  const pickPreset = (matKey) => {
    const k = typeof matKey === 'string' ? matKey.toLowerCase() : '';
    if (!k || k === 'matte' || k === 'matte_voxel' || k === '1') return defaultPreset;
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

export const entryId = 'c8_end_part_rimefeather_nightstrigid';
