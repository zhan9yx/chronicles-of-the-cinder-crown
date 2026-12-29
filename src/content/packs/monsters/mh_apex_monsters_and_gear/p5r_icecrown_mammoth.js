/**
 * @file src/content/packs/monsters/mh_apex_monsters_and_gear/p5r_icecrown_mammoth.js
 * Phase 5 霸主魔物顶级素材微体素精雕：冰冠猛犸霜晶双弯象牙素材（c7_apex_part_icecrown_mammoth）
 * 纯硬质微体素精雕（VS = 1/128m），无水体/布料/植被。
 * 结构包含：贴地霜冠冰晶皇冠状骨座与双道锻造银铁箍带（y=0 稳固着地，后颅腔经 g.clear() 精准挖空）、
 * 对称粗大螺旋上弯猛犸双象牙（刻出象牙年轮刻痕与银铁束箍）、
 * 以及牙根皇冠间簇生的极寒蓝晶六棱柱与寒霜发光晶核（translucent_crystal + emissive_rune + metallic_forged），
 * 经 pruneFloatingVoxels({ policy: 'ground' }) 确保整体实心 6-连通落地。
 */

import {
  MASTER,
  finish,
  grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export { MASTER };

const VS = 1 / 128; // 0.0078125m/体素
const DEFAULT_ID = 'c7_apex_part_icecrown_mammoth';

// 实际占位外包尺寸（米，构建后与实测边界严格对齐）
const SIZE_M = Object.freeze([0.5078, 0.4375, 0.2891]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: {
    tags: ['monster_part', 'apex_part', 'icecrown_mammoth', 'mammoth_tusk', 'frost_crystal', 'trophy', 'portable'],
    mounts: [
      { kind: 'display', at: [0, 0, 0], rotation: [0, 0, 0, 1], sizeM: SIZE_M },
      { kind: 'surface', at: [0, 0, 0], rotation: [0, 0, 0, 1], sizeM: SIZE_M },
      { kind: 'cargo', at: [0, 0, 0], rotation: [0, 0, 0, 1], sizeM: SIZE_M },
    ],
  },
});

export const furnishingMeta = Object.freeze({
  category: 'monster_part',
  subcategory: 'icecrown_mammoth_apex_trophy',
  sizeM: SIZE_M,
  interactionSockets: [],
});

// 材质通道
const MAT_SOLID = 'plaster';
const MAT_FORGED = 'forged_metal';
const MAT_CRYSTAL = 'translucent_crystal';
const MAT_EMISSIVE = 'emissive_rune';

// 20 阶古象牙年轮、霜冠骨座、极寒蓝晶棱柱、寒霜晶核与锻银铁箍色板（全整数 RGB）
const PAL = Object.freeze({
  // 猛犸象牙与年轮刻痕
  ivoryTip: 0xfaf6eb,
  ivoryBright: 0xede4ce,
  ivoryMid: 0xd6c7a9,
  ivoryRing: 0xb09d7b,
  ivoryRoot: 0x8a785c,
  ivoryShadow: 0x635542,
  // 霜冠古骨座与永冻岩底托
  bonePale: 0xd9d6cc,
  boneFrost: 0xaebbc7,
  slateDark: 0x262e3d,
  slateMid: 0x3b485e,
  // 锻造银铁箍带与铆钉（metallic_forged）
  silverBright: 0xe6effa,
  silverMid: 0xa4b5cc,
  silverDark: 0x5c6d85,
  ironDeep: 0x2d3647,
  // 极寒蓝晶棱柱（translucent_crystal）
  iceGlacier: 0x9ce8ff,
  iceAzure: 0x4db8f0,
  iceCobalt: 0x2278cc,
  iceDeep: 0x16448a,
  // 寒霜晶核自发光（emissive_rune）
  frostCore: 0xe8ffff,
  frostGlow: 0x66f0ff,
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
 * 构建贴地霜冠冰晶皇冠状骨座、双道银铁箍带与后颅腔挖空（y = 0..19）。
 */
function buildFrostCrownBoneBase(g, cx, cz) {
  // 1. 贴地八角阶梯永冻岩与锻银铁箍底盘（y = 0..6，稳固着地 y = 0）
  for (let y = 0; y <= 6; y += 1) {
    const rx = y <= 1 ? 18.5 : (y <= 3 ? 16.8 : 15.2);
    const rz = y <= 1 ? 14.5 : (y <= 3 ? 13.0 : 11.8);
    for (let dx = -Math.ceil(rx); dx <= Math.ceil(rx); dx += 1) {
      for (let dz = -Math.ceil(rz); dz <= Math.ceil(rz); dz += 1) {
        const ax = Math.abs(dx) / rx;
        const az = Math.abs(dz) / rz;
        const oct = Math.max(ax, az, (ax + az) * 0.72);
        if (oct > 1.0) continue;

        const isSilverHoop = (y === 2 || y === 5) && oct > 0.80;
        const isRivet = y === 5 && oct > 0.88 && (Math.abs(dx) === 9 || Math.abs(dz) === 7);
        if (isRivet) {
          setV(g, cx + dx, y, cz + dz, PAL.silverBright, MAT_FORGED);
        } else if (isSilverHoop) {
          setV(g, cx + dx, y, cz + dz, y === 5 ? PAL.silverBright : PAL.silverMid, MAT_FORGED);
        } else if (y === 0 || oct > 0.86) {
          setV(g, cx + dx, y, cz + dz, PAL.slateDark, MAT_SOLID);
        } else {
          setV(g, cx + dx, y, cz + dz, PAL.slateMid, MAT_SOLID);
        }
      }
    }
  }

  // 2. 皇冠状古骨承托座（y = 6..18，左右形成双象牙根窝，上缘呈六齿皇冠骨瓣）
  for (let y = 6; y <= 18; y += 1) {
    const ty = (y - 6) / 12;
    const rx = 14.2 + ty * 2.4;
    const rz = 11.0 + ty * 1.6;
    for (let dx = -Math.ceil(rx); dx <= Math.ceil(rx); dx += 1) {
      for (let dz = -Math.ceil(rz); dz <= Math.ceil(rz); dz += 1) {
        const ang = Math.atan2(dz, dx);
        // 六瓣皇冠骨棱起伏轮廓
        const crownWave = Math.cos(ang * 6);
        const maxYForAng = 14.2 + crownWave * 3.6;
        if (y > maxYForAng) continue;

        const norm = Math.hypot(dx / rx, dz / rz);
        if (norm > 1.0) continue;

        const isOuter = norm > 0.74 || y >= Math.floor(maxYForAng) - 1;
        const isSilverBand = (y === 9 || y === 10) && norm > 0.84;
        const isCrownTip = y >= Math.floor(maxYForAng) && crownWave > 0.65 && norm > 0.72;

        if (isCrownTip) {
          setV(g, cx + dx, y, cz + dz, PAL.frostGlow, MAT_EMISSIVE);
        } else if (isSilverBand) {
          setV(g, cx + dx, y, cz + dz, y === 10 ? PAL.silverBright : PAL.silverDark, MAT_FORGED);
        } else if (isOuter) {
          const col = y > 13 ? PAL.bonePale : (crownWave > 0.2 ? PAL.boneFrost : PAL.ivoryShadow);
          setV(g, cx + dx, y, cz + dz, col, MAT_SOLID);
        } else {
          setV(g, cx + dx, y, cz + dz, PAL.ironDeep, MAT_FORGED);
        }
      }
    }
  }

  // 3. 后侧颅窝凹槽用 g.clear() 精准挖空（增强背视层次，绝不破坏支撑）
  for (let dx = -5; dx <= 5; dx += 1) {
    for (let y = 7; y <= 12; y += 1) {
      if ((dx / 5) * (dx / 5) + ((y - 9.5) / 2.6) * ((y - 9.5) / 2.6) <= 0.85) {
        clearV(g, cx + dx, y, cz - 11);
        clearV(g, cx + dx, y, cz - 10);
      }
    }
  }
}

/**
 * 雕刻单根六棱极寒蓝晶棱柱（外层 translucent_crystal 冰蓝刻面 + 内芯 emissive_rune 寒霜晶核）。
 */
function sculptFrostCrystalPrism(g, bx, by, bz, dirX, dirY, dirZ, length, radius, hasCore) {
  const dLen = Math.hypot(dirX, dirY, dirZ) || 1;
  const nx = dirX / dLen;
  const ny = dirY / dLen;
  const nz = dirZ / dLen;

  const upX = Math.abs(ny) > 0.85 ? 1 : 0;
  const upY = Math.abs(ny) > 0.85 ? 0 : 1;
  const upZ = 0;
  let tx = upY * nz - upZ * ny;
  let ty = upZ * nx - upX * nz;
  let tz = upX * ny - upY * nx;
  const tLen = Math.hypot(tx, ty, tz) || 1;
  tx /= tLen; ty /= tLen; tz /= tLen;

  const ux = ny * tz - nz * ty;
  const uy = nz * tx - nx * tz;
  const uz = nx * ty - ny * tx;

  const steps = Math.max(10, Math.round(length * 1.5));
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    // 前 76% 保持棱柱直身，末端 24% 锐利削成六面晶尖
    const curR = t < 0.76
      ? radius * (1 - t * 0.14)
      : Math.max(0.5, radius * 0.89 * (1 - (t - 0.76) / 0.24));

    const px = bx + nx * (t * length);
    const py = by + ny * (t * length);
    const pz = bz + nz * (t * length);

    const ir = Math.ceil(curR + 0.5);
    for (let a = -ir; a <= ir; a += 1) {
      for (let b = -ir; b <= ir; b += 1) {
        const ang = Math.atan2(b, a);
        // 六棱柱横截面
        const hexMod = 1 / Math.cos(((ang % (Math.PI / 3)) + Math.PI / 3) % (Math.PI / 3) - Math.PI / 6);
        const norm = Math.hypot(a, b) * hexMod / Math.max(0.6, curR);
        if (norm > 1.05) continue;

        const vx = px + tx * a + ux * b;
        const vy = py + ty * a + uy * b;
        const vz = pz + tz * a + uz * b;
        if (vy < 2) continue;

        const isCore = hasCore && norm < 0.45 && t > 0.12 && t < 0.86;
        const isEdge = norm > 0.84;

        let col = PAL.iceAzure;
        let mat = MAT_CRYSTAL;
        if (isCore) {
          col = t > 0.35 && t < 0.7 ? PAL.frostCore : PAL.frostGlow;
          mat = MAT_EMISSIVE;
        } else if (t > 0.84) {
          col = PAL.frostCore;
          mat = MAT_EMISSIVE;
        } else if (isEdge) {
          col = PAL.iceGlacier;
        } else {
          col = t < 0.3 ? PAL.iceDeep : (a > 0 ? PAL.iceAzure : PAL.iceCobalt);
        }

        setV(g, vx, vy, vz, col, mat);
      }
    }
  }
}

/**
 * 构建皇冠骨座中央簇生的极寒蓝晶棱柱群（主晶柱 + 四向护卫副晶柱）。
 */
function buildIceCrownCrystals(g, cx, cz) {
  const prisms = [
    // 中央最高霜冠主晶柱
    { bx: cx,     by: 11, bz: cz - 1, dx: 0,     dy: 1.0,  dz: -0.08, len: 24.5, r: 3.6, core: true },
    // 左右倾斜双护卫主棱柱
    { bx: cx - 4, by: 11, bz: cz - 2, dx: -0.34, dy: 0.92, dz: -0.18, len: 18.5, r: 2.7, core: true },
    { bx: cx + 4, by: 11, bz: cz - 2, dx: 0.34,  dy: 0.92, dz: -0.18, len: 18.5, r: 2.7, core: true },
    // 前后辅助寒霜晶簇
    { bx: cx,     by: 10, bz: cz + 3, dx: 0,     dy: 0.86, dz: 0.48,  len: 13.5, r: 2.3, core: true },
    { bx: cx,     by: 10, bz: cz - 6, dx: 0,     dy: 0.82, dz: -0.56, len: 14.5, r: 2.4, core: false },
    { bx: cx - 7, by: 10, bz: cz + 2, dx: -0.52, dy: 0.78, dz: 0.34,  len: 11.0, r: 1.9, core: false },
    { bx: cx + 7, by: 10, bz: cz + 2, dx: 0.52,  dy: 0.78, dz: 0.34,  len: 11.0, r: 1.9, core: false },
  ];
  for (const pr of prisms) {
    sculptFrostCrystalPrism(g, pr.bx, pr.by, pr.bz, pr.dx, pr.dy, pr.dz, pr.len, pr.r, pr.core);
  }
}

/**
 * 雕刻霸主级对称螺旋上弯猛犸象牙（带立体象牙年轮刻痕、双道银铁箍带与牙尖霜华）。
 */
function buildSpiralingMammothTusks(g, cx, cz) {
  for (const side of [-1, 1]) {
    const steps = 82;
    for (let i = 0; i <= steps; i += 1) {
      const t = i / steps; // 0 牙根深入骨座 -> 1 螺旋昂首牙尖

      // 经典猛犸螺旋双弯三维空间曲线：
      // 先向外侧(+/-X)和前方(+Z)宏阔探出，再强劲向上(+Y)盘旋并略向内(+/-X 回勾)收锋
      const px = cx + side * (7.5 + Math.sin(t * Math.PI * 0.88) * 19.5 + t * 5.2 - Math.pow(t, 3.0) * 6.8);
      const pz = cz + 2.0 + Math.sin(t * Math.PI * 0.96) * 17.8 - Math.pow(t, 2.4) * 5.5;
      const py = 10.5 - Math.sin(Math.min(1, t * 2.5) * Math.PI * 0.5) * 1.5 + Math.pow(t, 1.55) * 44.5;

      // 牙身半径：根部粗壮(r=5.2)，平滑锥度收锋至锐尖(r=0.7)
      const baseR = Math.max(0.7, 5.2 * Math.pow(1 - t * 0.87, 0.76));

      // 象牙年轮刻痕（周期性微凹生长环槽）
      const ringPhase = (t * 20) % 1;
      const isGrowthNotch = t > 0.14 && t < 0.86 && ringPhase < 0.22;
      const r = isGrowthNotch ? baseR * 0.91 : baseR;

      // 牙根与下中段双道锻造银铁箍带
      const isSilverCollar = (t >= 0.06 && t <= 0.13) || (t >= 0.24 && t <= 0.29);
      const collarR = isSilverCollar ? baseR + 0.85 : r;

      const ir = Math.ceil(collarR + 0.5);
      for (let ox = -ir; ox <= ir; ox += 1) {
        for (let oy = -ir; oy <= ir; oy += 1) {
          for (let oz = -ir; oz <= ir; oz += 1) {
            const d = Math.hypot(ox, oy, oz);
            if (d > collarR) continue;
            if (py + oy < 1) continue;

            const isSurface = d > collarR - 1.3;
            if (!isSurface) {
              setV(g, px + ox, py + oy, pz + oz, PAL.ivoryShadow, MAT_SOLID);
              continue;
            }

            if (isSilverCollar && d > r - 0.1) {
              const isCollarEdge = (t >= 0.06 && t <= 0.075) || (t >= 0.115 && t <= 0.13)
                || (t >= 0.24 && t <= 0.255) || (t >= 0.275 && t <= 0.29);
              const isRuneStud = !isCollarEdge && oy > 0 && Math.abs(ox) <= 1 && oz > 0;
              if (isRuneStud) {
                setV(g, px + ox, py + oy, pz + oz, PAL.frostGlow, MAT_EMISSIVE);
              } else {
                setV(g, px + ox, py + oy, pz + oz, isCollarEdge ? PAL.silverBright : PAL.silverMid, MAT_FORGED);
              }
            } else if (isGrowthNotch) {
              setV(g, px + ox, py + oy, pz + oz, oy < 0 ? PAL.ivoryShadow : PAL.ivoryRing, MAT_SOLID);
            } else if (t > 0.88) {
              // 极寒打磨牙尖带冰霜微光
              setV(g, px + ox, py + oy, pz + oz, oy > 0 ? PAL.ivoryTip : PAL.iceGlacier, oy > 0 ? MAT_SOLID : MAT_CRYSTAL);
            } else {
              // 纵向螺旋象牙纹理与受光渐变
              const spiralStreak = Math.sin(Math.atan2(oz, ox) * 3 + t * 14);
              let col = PAL.ivoryMid;
              if (t < 0.2) {
                col = oy > 0 ? PAL.ivoryRing : PAL.ivoryRoot;
              } else if (oy > 0.5 && spiralStreak > 0.2) {
                col = PAL.ivoryTip;
              } else if (oy > 0) {
                col = PAL.ivoryBright;
              } else if (oy < -1.5) {
                col = PAL.ivoryRing;
              }
              setV(g, px + ox, py + oy, pz + oz, col, MAT_SOLID);
            }
          }
        }
      }
    }
  }
}

export function build(idOrCtx = {}, maybeCtx) {
  const entryId = typeof idOrCtx === 'string' && idOrCtx ? idOrCtx : DEFAULT_ID;
  const ctx = typeof idOrCtx === 'string' ? (maybeCtx || {}) : (idOrCtx || {});

  const g = _w7CraftPaint(grid(68, 60, 48, VS));
  g.materialKeys = ['plaster'];
  g._matIndexByKey = new Map([['plaster', 1]]);
  const cx = 34;
  const cz = 20;

  // 1. 贴地霜冠冰晶皇冠状骨座与银铁箍带（y = 0..18，后颅腔挖空）
  buildFrostCrownBoneBase(g, cx, cz);

  // 2. 皇冠骨座中央簇生的极寒蓝晶六棱柱与寒霜晶核
  buildIceCrownCrystals(g, cx, cz);

  // 3. 霸主级粗大螺旋上弯猛犸双象牙（带年轮刻痕与银铁束箍）
  buildSpiralingMammothTusks(g, cx, cz);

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

function _w7CraftPaint(g, defaultPreset = 'fur') {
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

export const entryId = 'c7_apex_part_icecrown_mammoth';
