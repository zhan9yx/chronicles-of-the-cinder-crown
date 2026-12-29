/**
 * @file src/content/packs/monsters/mh_subspecies_and_endgame_gear/p5r_frostbone_archmammoth.js
 * Phase 5 终局亚种顶级魔物素材微体素精雕：霜骨古猛犸冰玉巨颅牙素材（c8_end_part_frostbone_archmammoth）
 * 纯硬质微体素精雕（VS = 1/128m），无水体/布料/植被。
 * 结构包含：贴地锻银玄石标本托座（y=0 稳固着地）、远古苍白骨化猛犸颅冠（眼窝与鼻腔经 g.clear() 精准挖空）
 * 及额顶冰玉皇冠晶簇、左右对称双叉骨化巨牙（主牙宏阔上弯 + 中段分叉冰骨副牙），
 * 牙身缠绕冰晶霜裂、银蓝符文冻脉与锻银束环（emissive_rune + glass + forged_metal），
 * 经 pruneFloatingVoxels({ policy: 'ground' }) 确保整体实心 6-连通落地。
 */

import {
  MASTER,
  finish,
  grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export { MASTER };

const VS = 1 / 128; // 0.0078125m/体素
const DEFAULT_ID = 'c8_end_part_frostbone_archmammoth';

// 实际占位外包尺寸（米，构建后与实测边界严格对齐）
const SIZE_M = Object.freeze([0.5234, 0.4375, 0.3047]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: {
    tags: ['monster_part', 'endgame_part', 'frostbone_archmammoth', 'forked_tusk', 'ice_jade', 'trophy', 'portable'],
    mounts: [
      { kind: 'display', at: [0, 0, 0], rotation: [0, 0, 0, 1], sizeM: SIZE_M },
      { kind: 'surface', at: [0, 0, 0], rotation: [0, 0, 0, 1], sizeM: SIZE_M },
      { kind: 'cargo', at: [0, 0, 0], rotation: [0, 0, 0, 1], sizeM: SIZE_M },
    ],
  },
});

export const furnishingMeta = Object.freeze({
  category: 'monster_part',
  subcategory: 'frostbone_archmammoth_endgame_trophy',
  sizeM: SIZE_M,
  interactionSockets: [],
});

// 材质通道
const MAT_SOLID = 'plaster';
const MAT_FORGED = 'forged_metal';
const MAT_CRYSTAL = 'ice';
const MAT_EMISSIVE = 'emissive_rune';

// 20 阶苍白古骨、冰玉额冠、极寒银蓝符文冻脉与锻银束环色板（全整数 RGB）
const PAL = Object.freeze({
  // 远古苍白骨化颅骨与双叉巨牙
  boneBleach: 0xf4f2eb,
  bonePale: 0xe2dfd5,
  boneAsh: 0xc2c1b8,
  boneWeather: 0x949899,
  boneCrevice: 0x5c636b,
  boneShadow: 0x353b42,
  // 冰玉额冠与霜裂冰晶（glass）
  jadePale: 0xc2fff5,
  jadeIce: 0x7ae8df,
  jadeTeal: 0x38b8ba,
  jadeDeep: 0x1a6e82,
  // 银蓝极寒符文冻脉（emissive_rune）
  veinCore: 0xf0ffff,
  veinSilverBlue: 0x85d8ff,
  veinFrostBlue: 0x3b9eff,
  veinIndigo: 0x265ce6,
  // 锻银束环与玄石托座（forged_metal）
  silverSpec: 0xf0f6ff,
  silverBright: 0xc4d4e8,
  silverMid: 0x7e92ad,
  silverDark: 0x455369,
  obsidianBase: 0x1a1e29,
  obsidianRim: 0x2c3345,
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
 * 构建贴地锻银玄石标本托座与远古苍白骨化猛犸巨颅（眼窝/鼻腔经 g.clear() 精准挖空，y = 0..29）。
 */
function buildOssifiedSkullAndBase(g, cx, cz) {
  // 1. 贴地八角玄石锻银托座（y = 0..5，稳固着地 y = 0）
  for (let y = 0; y <= 5; y += 1) {
    const rx = y <= 1 ? 18.0 : (y <= 3 ? 16.5 : 15.0);
    const rz = y <= 1 ? 13.5 : (y <= 3 ? 12.2 : 11.0);
    for (let dx = -Math.ceil(rx); dx <= Math.ceil(rx); dx += 1) {
      for (let dz = -Math.ceil(rz); dz <= Math.ceil(rz); dz += 1) {
        const ax = Math.abs(dx) / rx;
        const az = Math.abs(dz) / rz;
        const oct = Math.max(ax, az, (ax + az) * 0.72);
        if (oct > 1.0) continue;
        const isSilverHoop = (y === 2 || y === 5) && oct > 0.80;
        const isRuneDot = y === 5 && oct > 0.86 && (Math.abs(dx) === 8 || Math.abs(dz) === 6);
        if (isRuneDot) {
          setV(g, cx + dx, y, cz + dz, PAL.veinSilverBlue, MAT_EMISSIVE);
        } else if (isSilverHoop) {
          setV(g, cx + dx, y, cz + dz, y === 5 ? PAL.silverSpec : PAL.silverMid, MAT_FORGED);
        } else {
          setV(g, cx + dx, y, cz + dz, y === 0 ? PAL.obsidianBase : PAL.obsidianRim, 'stone');
        }
      }
    }
  }

  // 2. 苍白骨化猛犸巨颅主体（高耸拱形额骨 + 左右颧骨弓 + 双象牙根窝，y = 5..27）
  for (let y = 5; y <= 27; y += 1) {
    const ty = (y - 5) / 22;
    // 下宽颌骨(rx=14.5) -> 中段颧骨(rx=15.0) -> 高耸古猛犸穹顶额冠(rx=10.5)
    const rx = ty < 0.45 ? 14.2 + ty * 2.0 : 15.1 - (ty - 0.45) * 9.5;
    const rz = ty < 0.5 ? 10.5 + ty * 2.5 : 11.7 - (ty - 0.5) * 6.5;

    for (let dx = -Math.ceil(rx); dx <= Math.ceil(rx); dx += 1) {
      for (let dz = -Math.ceil(rz); dz <= Math.ceil(rz); dz += 1) {
        const nx = dx / Math.max(1, rx);
        const nz = dz / Math.max(1, rz);
        // 颅骨额脊微隆的解剖剖面
        const crestMod = 1 + (nz > 0 ? 0.12 * (1 - Math.abs(nx)) : 0);
        const norm = (nx * nx + nz * nz) / crestMod;
        if (norm > 1.0) continue;

        const isOuter = norm > 0.72 || y >= 25;
        if (!isOuter) {
          setV(g, cx + dx, y, cz + dz, PAL.boneShadow, MAT_SOLID);
          continue;
        }

        // 颅面银蓝符文冻脉（沿中缝与眉弓对称蔓延）
        const isBrowVein = Math.abs(y - 19 - Math.abs(dx) * 0.25) <= 0.85 && dz > 3 && Math.abs(dx) >= 2 && Math.abs(dx) <= 9;
        const isMedianCrack = Math.abs(dx) <= 0.7 && y >= 15 && y <= 25 && dz > 3;

        if (isBrowVein || isMedianCrack) {
          setV(g, cx + dx, y, cz + dz, isMedianCrack ? PAL.veinCore : PAL.veinSilverBlue, MAT_EMISSIVE);
        } else {
          const crack = ((dx * 5 + y * 3 + dz * 7) % 11 === 0);
          const col = crack
            ? PAL.boneCrevice
            : (y > 18 ? (dz > 0 ? PAL.boneBleach : PAL.bonePale) : (dz > 0 ? PAL.bonePale : PAL.boneAsh));
          setV(g, cx + dx, y, cz + dz, col, MAT_SOLID);
        }
      }
    }
  }

  // 3. 用 g.clear() 精准挖空猛犸颅骨中央标志性高位鼻腔洞与左右深邃眼窝（严禁 colorHex = 0）
  // 中央心形/椭圆大鼻腔（y = 11..16, dx = -3..3, front +Z）
  for (let y = 11; y <= 16; y += 1) {
    for (let dx = -3; dx <= 3; dx += 1) {
      if ((dx / 3.2) * (dx / 3.2) + ((y - 13.5) / 2.6) * ((y - 13.5) / 2.6) <= 1.0) {
        for (let dz = 6; dz <= 12; dz += 1) {
          clearV(g, cx + dx, y, cz + dz);
        }
      }
    }
  }
  // 左右深邃眼窝（y = 14..18, dx = ±8..±12, front-side）
  for (const side of [-1, 1]) {
    for (let y = 14; y <= 18; y += 1) {
      for (let ox = -2; ox <= 2; ox += 1) {
        if (Math.hypot(ox, y - 16) <= 2.3) {
          for (let dz = 4; dz <= 10; dz += 1) {
            clearV(g, cx + side * 9 + ox, y, cz + dz);
          }
        }
      }
    }
    // 眼窝深处两点幽寒冰蓝灵火（与颅壁 6-连通）
    setV(g, cx + side * 8, 16, cz + 4, PAL.veinFrostBlue, MAT_EMISSIVE);
  }
}

/**
 * 构建额顶冰玉皇冠（五枚扇形展开的半透明冰玉棱柱 + 锻银额箍 + 极寒冻脉，y = 22..42）。
 */
function buildIceJadeBrowCrown(g, cx, cz) {
  // 1. 额顶弧形锻银束冠箍（y = 22..25）
  for (let a = -70; a <= 70; a += 4) {
    const rad = (a * Math.PI) / 180;
    const rx = Math.sin(rad) * 10.6;
    const rz = Math.cos(rad) * 8.2;
    for (let y = 22; y <= 25; y += 1) {
      const isTrim = y === 22 || y === 25;
      setV(g, cx + rx, y, cz + rz, isTrim ? PAL.silverSpec : PAL.silverMid, MAT_FORGED);
    }
  }

  // 2. 五枚放射状雕刻冰玉棱柱冠尖（中央主玉锋最高，两侧渐次展开）
  const crownSpikes = [
    { ox: 0,  oz: 1, dx: 0,     dy: 1.0,  dz: 0.12, len: 16.5, r: 3.2 },
    { ox: -4, oz: 0, dx: -0.34, dy: 0.92, dz: 0.08, len: 13.0, r: 2.5 },
    { ox: 4,  oz: 0, dx: 0.34,  dy: 0.92, dz: 0.08, len: 13.0, r: 2.5 },
    { ox: -7, oz: -1, dx: -0.58, dy: 0.80, dz: 0.0, len: 9.8,  r: 2.1 },
    { ox: 7,  oz: -1, dx: 0.58,  dy: 0.80, dz: 0.0, len: 9.8,  r: 2.1 },
  ];

  for (const sp of crownSpikes) {
    const dLen = Math.hypot(sp.dx, sp.dy, sp.dz) || 1;
    const nx = sp.dx / dLen, ny = sp.dy / dLen, nz = sp.dz / dLen;
    const steps = Math.round(sp.len * 1.6);
    for (let i = 0; i <= steps; i += 1) {
      const t = i / steps;
      const curR = Math.max(0.6, sp.r * (1 - t * 0.82));
      const px = cx + sp.ox + nx * (t * sp.len);
      const py = 23.5 + ny * (t * sp.len);
      const pz = cz + sp.oz + nz * (t * sp.len);

      const ir = Math.ceil(curR);
      for (let ox = -ir; ox <= ir; ox += 1) {
        for (let oy = -ir; oy <= ir; oy += 1) {
          for (let oz = -ir; oz <= ir; oz += 1) {
            const d = Math.hypot(ox, oy, oz);
            if (d > curR) continue;
            const isCore = d < curR * 0.44 && t > 0.1 && t < 0.85;
            if (isCore) {
              setV(g, px + ox, py + oy, pz + oz, t > 0.5 ? PAL.veinCore : PAL.veinSilverBlue, MAT_EMISSIVE);
            } else if (t > 0.85) {
              setV(g, px + ox, py + oy, pz + oz, PAL.jadePale, MAT_CRYSTAL);
            } else {
              const col = d > curR - 0.9 ? PAL.jadeIce : (t < 0.3 ? PAL.jadeDeep : PAL.jadeTeal);
              setV(g, px + ox, py + oy, pz + oz, col, MAT_CRYSTAL);
            }
          }
        }
      }
    }
  }
}

/**
 * 雕刻终局亚种对称双叉骨化巨牙（宏阔主牙 + 中段分叉冰骨副牙 + 冰晶霜裂 + 银蓝符文冻脉 + 锻银束环）。
 */
function buildBifurcatedFrostboneTusks(g, cx, cz) {
  for (const side of [-1, 1]) {
    // 1. 主骨化巨牙（steps = 86，自颅骨根窝宏阔外展并强劲螺旋上弯至 y = 55）
    const steps = 86;
    let forkOrigin = null;

    for (let i = 0; i <= steps; i += 1) {
      const t = i / steps;
      const px = cx + side * (8.2 + Math.sin(t * Math.PI * 0.82) * 20.5 + t * 4.5 - Math.pow(t, 2.8) * 5.2);
      const pz = cz + 3.0 + Math.sin(t * Math.PI * 0.95) * 16.5 - Math.pow(t, 2.2) * 6.5;
      const py = 9.5 - Math.sin(Math.min(1, t * 2.4) * Math.PI * 0.5) * 1.2 + Math.pow(t, 1.48) * 45.5;

      if (i === 38) {
        forkOrigin = { x: px, y: py, z: pz };
      }

      const baseR = Math.max(0.75, 5.2 * Math.pow(1 - t * 0.87, 0.78));
      // 两道锻银符文束环：牙根束环(t = 0.08..0.14) 与 分叉节束环(t = 0.40..0.46)
      const isSilverRing = (t >= 0.08 && t <= 0.14) || (t >= 0.40 && t <= 0.46);
      const effR = isSilverRing ? baseR + 0.85 : baseR;

      // 牙身双螺旋银蓝符文冻脉相位
      const veinAng = t * Math.PI * 6.0;
      const ir = Math.ceil(effR + 0.5);

      for (let ox = -ir; ox <= ir; ox += 1) {
        for (let oy = -ir; oy <= ir; oy += 1) {
          for (let oz = -ir; oz <= ir; oz += 1) {
            const d = Math.hypot(ox, oy, oz);
            if (d > effR) continue;
            if (py + oy < 1) continue;

            const isSurface = d > effR - 1.3;
            if (!isSurface) {
              setV(g, px + ox, py + oy, pz + oz, PAL.boneShadow, MAT_SOLID);
              continue;
            }

            if (isSilverRing && d > baseR - 0.1) {
              const isEdge = (t >= 0.08 && t <= 0.095) || (t >= 0.125 && t <= 0.14)
                || (t >= 0.40 && t <= 0.415) || (t >= 0.445 && t <= 0.46);
              const isStud = !isEdge && oy > 0 && Math.abs(oz) <= 1.2;
              if (isStud) {
                setV(g, px + ox, py + oy, pz + oz, PAL.veinCore, MAT_EMISSIVE);
              } else {
                setV(g, px + ox, py + oy, pz + oz, isEdge ? PAL.silverSpec : PAL.silverMid, MAT_FORGED);
              }
              continue;
            }

            const ang = Math.atan2(oz, oy);
            const dVein = Math.abs(Math.atan2(Math.sin(ang - veinAng), Math.cos(ang - veinAng)));
            const isFrostVein = dVein < 0.24 && t > 0.14 && t < 0.90;
            const isIceCrack = dVein >= 0.24 && dVein < 0.46 && t > 0.18 && t < 0.88 && ((i % 3) !== 0);

            if (isFrostVein) {
              setV(g, px + ox, py + oy, pz + oz, dVein < 0.11 ? PAL.veinCore : PAL.veinFrostBlue, MAT_EMISSIVE);
            } else if (isIceCrack) {
              setV(g, px + ox, py + oy, pz + oz, PAL.jadeIce, MAT_CRYSTAL);
            } else if (t > 0.87) {
              // 冰玉化牙尖
              setV(g, px + ox, py + oy, pz + oz, oy > 0 ? PAL.jadePale : PAL.jadeIce, MAT_CRYSTAL);
            } else {
              // 远古苍白骨化年轮肌理
              const notch = ((i % 7) === 0);
              const col = notch
                ? PAL.boneWeather
                : (oy > 0.6 ? PAL.boneBleach : (oy < -1.2 ? PAL.boneAsh : PAL.bonePale));
              setV(g, px + ox, py + oy, pz + oz, col, MAT_SOLID);
            }
          }
        }
      }
    }

    // 2. 中段分叉冰骨副牙（自 forkOrigin 向内上方优雅挑出，形成霸气双叉巨牙剪影）
    if (forkOrigin) {
      const fSteps = 34;
      for (let j = 0; j <= fSteps; j += 1) {
        const ft = j / fSteps;
        const fx = forkOrigin.x - side * (ft * 7.5 - Math.sin(ft * Math.PI) * 2.2);
        const fy = forkOrigin.y + Math.pow(ft, 0.92) * 20.5;
        const fz = forkOrigin.z + Math.sin(ft * Math.PI * 0.8) * 6.5;
        const fr = Math.max(0.65, 3.0 * (1 - ft * 0.80));
        const ifr = Math.ceil(fr + 0.5);

        for (let ox = -ifr; ox <= ifr; ox += 1) {
          for (let oy = -ifr; oy <= ifr; oy += 1) {
            for (let oz = -ifr; oz <= ifr; oz += 1) {
              if (Math.hypot(ox, oy, oz) > fr) continue;
              const isVein = oy > 0 && Math.abs(ox) <= 0.8 && ft > 0.18 && ft < 0.82;
              if (isVein) {
                setV(g, fx + ox, fy + oy, fz + oz, ft > 0.55 ? PAL.veinCore : PAL.veinSilverBlue, MAT_EMISSIVE);
              } else if (ft > 0.68) {
                setV(g, fx + ox, fy + oy, fz + oz, ft > 0.85 ? PAL.jadePale : PAL.jadeIce, MAT_CRYSTAL);
              } else {
                setV(g, fx + ox, fy + oy, fz + oz, oy > 0 ? PAL.boneBleach : PAL.boneAsh, MAT_SOLID);
              }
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

  const g = grid(72, 60, 48, VS);
  g.materialKeys = ['plaster'];
  g._matIndexByKey = new Map([['plaster', 1]]);
  _w7CraftPaint(g, 'plaster');
  const cx = 36;
  const cz = 20;

  // 1. 贴地锻银玄石标本托座与苍白骨化猛犸巨颅（眼窝/鼻腔挖空）
  buildOssifiedSkullAndBase(g, cx, cz);

  // 2. 额顶冰玉皇冠与锻银束冠箍
  buildIceJadeBrowCrown(g, cx, cz);

  // 3. 对称双叉骨化巨牙（冰晶霜裂 + 银蓝符文冻脉 + 锻银束环）
  buildBifurcatedFrostboneTusks(g, cx, cz);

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
    if (/glaze|ceramic|porcelain|glass|crystal|gem|amber|jade|ice/.test(k)) return 'glaze';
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

export const entryId = 'c8_end_part_frostbone_archmammoth';
