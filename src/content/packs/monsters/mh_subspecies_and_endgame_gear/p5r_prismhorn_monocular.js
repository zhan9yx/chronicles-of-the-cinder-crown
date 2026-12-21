/**
 * @file src/content/packs/monsters/mh_subspecies_and_endgame_gear/p5r_prismhorn_monocular.js
 * Phase 5 终局亚种顶级魔物素材微体素精雕：棱角独眼兽折光独角瞳核素材（c8_end_part_prismhorn_monocular）
 * 纯硬质微体素精雕（VS = 1/128m），无水体/布料/植被。
 * 结构包含：贴地锻造秘银八角托座与四向抱爪（y=0 稳固着地）、宽翼独眼巨兽额骨（后颅腔经 g.clear() 精准挖空）、
 * 额座正中嵌于秘银眼眶内的巨大多面虹膜水晶独眼核（紫金虹膜光环 + 竖瞳 + 晶面角膜），
 * 以及额顶昂起的虹彩多棱折光独角与双侧小晶角（translucent_crystal + iridescent_scale + emissive_rune + metallic_forged），
 * 经 pruneFloatingVoxels({ policy: 'ground' }) 确保整体实心 6-连通落地。
 */

import {
  MASTER,
  finish,
  grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export { MASTER };

const VS = 1 / 128; // 0.0078125m/体素
const DEFAULT_ID = 'c8_end_part_prismhorn_monocular';

// 实际占位外包尺寸（米，构建后与实测边界严格对齐）
const SIZE_M = Object.freeze([0.3047, 0.4453, 0.2109]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: {
    tags: ['monster_part', 'endgame_part', 'prismhorn_monocular', 'prism_horn', 'eye_core', 'trophy', 'portable'],
    mounts: [
      { kind: 'display', at: [0, 0, 0], rotation: [0, 0, 0, 1], sizeM: SIZE_M },
      { kind: 'surface', at: [0, 0, 0], rotation: [0, 0, 0, 1], sizeM: SIZE_M },
      { kind: 'cargo', at: [0, 0, 0], rotation: [0, 0, 0, 1], sizeM: SIZE_M },
    ],
  },
});

export const furnishingMeta = Object.freeze({
  category: 'monster_part',
  subcategory: 'prismhorn_monocular_endgame_trophy',
  sizeM: SIZE_M,
  interactionSockets: [],
});

// 材质通道
const MAT_SOLID = 1;
const MAT_FORGED = 'metallic_forged';
const MAT_CRYSTAL = 'translucent_crystal';
const MAT_IRID = 'iridescent_scale';
const MAT_EMISSIVE = 'emissive_rune';

// 20 阶秘银托座、独眼巨兽额骨、虹彩紫金瞳光、竖瞳黑曜与多棱折光晶角色板（全整数 RGB）
const PAL = Object.freeze({
  // 秘银托座与角箍（metallic_forged）
  mithrilSpec: 0xf2f7ff,
  mithrilBright: 0xc8d6eb,
  mithrilMid: 0x8698b5,
  mithrilDark: 0x4b5870,
  mithrilDeep: 0x262d3d,
  // 独眼巨兽骨化额甲
  browIvory: 0xe6dfd0,
  browBone: 0xbfb5a1,
  browSlate: 0x5c5866,
  browDark: 0x33303d,
  pupilObsidian: 0x0d0b14,
  // 多棱折光晶角外壳（translucent_crystal）
  crystalWhite: 0xeaf5ff,
  crystalCyan: 0x6ce8ff,
  crystalAmethyst: 0xa666ff,
  crystalViolet: 0x622bc9,
  // 虹彩棱脊折光（iridescent_scale）
  iridTeal: 0x38e0c8,
  iridMagenta: 0xf05ee8,
  // 虹彩紫金瞳光与折光内芯（emissive_rune）
  irisWhiteGold: 0xfff5c2,
  irisGold: 0xffc838,
  irisViolet: 0xc24dff,
  irisMagenta: 0xff4dd2,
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
 * 构建贴地秘银八角托座、四向弧形秘银抱爪与独眼巨兽宽翼额骨（y = 0..27，后颅腔经 g.clear() 挖空）。
 */
function buildMithrilBaseAndCyclopsBrow(g, cx, cz) {
  // 1. 贴地秘银八角托座（y = 0..6，稳固着地 y = 0）
  for (let y = 0; y <= 6; y += 1) {
    const rx = y <= 1 ? 16.5 : (y <= 3 ? 15.2 : 13.8);
    const rz = y <= 1 ? 13.0 : (y <= 3 ? 11.8 : 10.6);
    for (let dx = -Math.ceil(rx); dx <= Math.ceil(rx); dx += 1) {
      for (let dz = -Math.ceil(rz); dz <= Math.ceil(rz); dz += 1) {
        const ax = Math.abs(dx) / rx;
        const az = Math.abs(dz) / rz;
        const oct = Math.max(ax, az, (ax + az) * 0.72);
        if (oct > 1.0) continue;
        const isRim = oct > 0.80 || y === 5 || y === 6;
        const isRuneDot = y === 4 && oct > 0.88 && (Math.abs(dx) === 8 || Math.abs(dz) === 6);
        if (isRuneDot) {
          setV(g, cx + dx, y, cz + dz, PAL.irisGold, MAT_EMISSIVE);
        } else if (isRim) {
          const col = y === 6 ? PAL.mithrilSpec : (y === 0 ? PAL.mithrilDeep : PAL.mithrilBright);
          setV(g, cx + dx, y, cz + dz, col, MAT_FORGED);
        } else {
          setV(g, cx + dx, y, cz + dz, PAL.browDark, MAT_SOLID);
        }
      }
    }
  }

  // 2. 独眼巨兽宽翼额骨（y = 6..26，左右展开眉骨颧翼，中央预留巨眼窝）
  const eyeY = 15.5;
  for (let y = 6; y <= 26; y += 1) {
    const ny = (y - eyeY) / 10.5; // -0.9 .. +1.0
    // 中段眉骨翼最宽（rx = 18.5），上下收束成盾形颅额
    const rx = 18.5 * Math.sqrt(Math.max(0.22, 1 - ny * ny * 0.72));
    const rz = 10.5 * Math.sqrt(Math.max(0.28, 1 - ny * ny * 0.55));

    for (let dx = -Math.ceil(rx); dx <= Math.ceil(rx); dx += 1) {
      for (let dz = -Math.ceil(rz); dz <= Math.ceil(rz); dz += 1) {
        const nx = dx / Math.max(1, rx);
        const nz = dz / Math.max(1, rz);
        // 前额微拱、两侧眉骨向后掠出
        const sweepZ = -nx * nx * 3.8;
        const norm = nx * nx + nz * nz;
        if (norm > 1.0) continue;

        const pz = cz + dz + sweepZ;
        const isOuter = norm > 0.72 || y >= 24;
        if (!isOuter) {
          setV(g, cx + dx, y, pz, PAL.browDark, MAT_SOLID);
          continue;
        }

        // 眉骨对称骨脊与紫金神经脉纹
        const isBrowRidge = y >= 21 && y <= 24 && dz > 1;
        const isWingFlare = Math.abs(nx) > 0.78 && y >= 13 && y <= 21;
        const isVein = dz > 2 && Math.abs(Math.abs(dx) - (10.5 + (y - eyeY) * 0.3)) <= 0.75 && y >= 11 && y <= 22;

        if (isVein) {
          setV(g, cx + dx, y, pz, PAL.irisViolet, MAT_EMISSIVE);
        } else if (isBrowRidge || isWingFlare) {
          setV(g, cx + dx, y, pz, dz > 0 ? PAL.browIvory : PAL.browBone, MAT_SOLID);
        } else {
          const grain = ((dx * 3 + y * 5) & 7);
          const col = grain <= 1 ? PAL.browBone : (grain >= 6 ? PAL.browDark : PAL.browSlate);
          setV(g, cx + dx, y, pz, col, MAT_SOLID);
        }
      }
    }
  }

  // 3. 四向弧形秘银抱爪（自底座边缘抓扣额骨左右颊翼，强化工匠装裱质感）
  for (const side of [-1, 1]) {
    for (let i = 0; i <= 11; i += 1) {
      const t = i / 11;
      const px = cx + side * (14.5 + Math.sin(t * Math.PI * 0.75) * 4.2);
      const py = 5 + i;
      const pz = cz + 2.5 - t * 3.5;
      setV(g, px, py, pz, i >= 9 ? PAL.mithrilSpec : PAL.mithrilBright, MAT_FORGED);
      setV(g, px - side, py, pz, PAL.mithrilMid, MAT_FORGED);
    }
  }

  // 4. 背面颅腔用 g.clear() 精准挖空（增强背视层次，严禁 colorHex = 0）
  for (let y = 9; y <= 20; y += 1) {
    for (let dx = -7; dx <= 7; dx += 1) {
      if ((dx / 7) * (dx / 7) + ((y - 14.5) / 5.5) * ((y - 14.5) / 5.5) <= 0.78) {
        for (let dz = -11; dz <= -7; dz += 1) {
          clearV(g, cx + dx, y, cz + dz);
        }
      }
    }
  }
}

/**
 * 构建嵌于额座正中的巨大多面虹膜水晶独眼核（秘银眼眶 + 多面晶膜 + 紫金虹膜环 + 竖瞳，cx, cy = 15.5, cz + 6）。
 */
function buildMonocularCrystalEye(g, cx, cz) {
  const eyeY = 15.5;
  const eyeZ = cz + 6.2;

  // 1. 秘银雕花八棱独眼眼眶（包镶于独眼核外周）
  for (let a = 0; a < 96; a += 1) {
    const rad = (a / 96) * Math.PI * 2;
    const rx = Math.cos(rad) * 8.2;
    const ry = Math.sin(rad) * 7.2;
    for (let dr = 0; dr <= 1.6; dr += 0.8) {
      const px = cx + rx * (1 + dr * 0.08);
      const py = eyeY + ry * (1 + dr * 0.08);
      for (let dz = -1; dz <= 2; dz += 1) {
        const isBead = (a % 12 === 0) && dz === 2;
        setV(g, px, py, eyeZ + dz, isBead ? PAL.irisGold : (dz >= 1 ? PAL.mithrilSpec : PAL.mithrilMid), isBead ? MAT_EMISSIVE : MAT_FORGED);
      }
    }
  }

  // 2. 巨大多面虹膜水晶独眼核（半椭球晶体，rx = 7.4, ry = 6.6, rz = 5.4）
  const rx = 7.4;
  const ry = 6.6;
  const rz = 5.4;
  for (let dx = -Math.ceil(rx); dx <= Math.ceil(rx); dx += 1) {
    for (let dy = -Math.ceil(ry); dy <= Math.ceil(ry); dy += 1) {
      for (let dz = -2; dz <= Math.ceil(rz); dz += 1) {
        const nx = dx / rx;
        const ny = dy / ry;
        const nz = Math.max(0, dz) / rz;
        // 宝石多面切割角膜轮廓
        const ang = Math.atan2(dy, dx);
        const facet = 1 + 0.05 * Math.cos(ang * 8);
        const d3 = (nx * nx + ny * ny + nz * nz) / facet;
        if (d3 > 1.0) continue;

        const r2 = Math.hypot(dx / 6.8, dy / 6.0);
        const isOuterCornea = d3 > 0.78 && dz > 2.2;

        // 中央锐利竖瞳（宽 1.1, 高 4.2）
        const inSlitPupil = Math.abs(dx) <= 1.05 * (1 - Math.abs(dy) / 5.0) && Math.abs(dy) <= 4.3 && dz >= 0;
        const inPupilRim = !inSlitPupil && Math.abs(dx) <= 1.85 * (1 - Math.abs(dy) / 5.4) && Math.abs(dy) <= 4.7 && dz >= 0;

        if (isOuterCornea && r2 > 0.48) {
          // 外层透明棱面水晶角膜（translucent_crystal）
          const col = Math.abs(Math.sin(ang * 4)) < 0.16 ? PAL.crystalWhite : PAL.crystalAmethyst;
          setV(g, cx + dx, eyeY + dy, eyeZ + dz, col, MAT_CRYSTAL);
        } else if (inSlitPupil) {
          // 深邃黑曜竖瞳 + 左上高光晶点
          const isGlint = dx === 0 && dy >= 1 && dy <= 2 && dz >= 3;
          setV(g, cx + dx, eyeY + dy, eyeZ + dz, isGlint ? PAL.irisWhiteGold : PAL.pupilObsidian, isGlint ? MAT_EMISSIVE : MAT_SOLID);
        } else if (inPupilRim) {
          // 竖瞳边缘炽烈白金/金瞳光环（emissive_rune）
          setV(g, cx + dx, eyeY + dy, eyeZ + dz, Math.abs(dy) < 2.2 ? PAL.irisWhiteGold : PAL.irisGold, MAT_EMISSIVE);
        } else if (r2 < 0.62) {
          // 内层放射状金紫虹膜（emissive_rune + iridescent_scale 丝纹）
          const ray = Math.sin(ang * 12);
          if (ray > 0.35) {
            setV(g, cx + dx, eyeY + dy, eyeZ + dz, PAL.irisGold, MAT_EMISSIVE);
          } else if (ray > -0.25) {
            setV(g, cx + dx, eyeY + dy, eyeZ + dz, PAL.irisMagenta, MAT_EMISSIVE);
          } else {
            setV(g, cx + dx, eyeY + dy, eyeZ + dz, PAL.iridTeal, MAT_IRID);
          }
        } else {
          // 外层虹彩紫罗兰瞳环
          const ray = Math.cos(ang * 10);
          setV(g, cx + dx, eyeY + dy, eyeZ + dz, ray > 0 ? PAL.irisViolet : PAL.crystalViolet, ray > 0 ? MAT_EMISSIVE : MAT_CRYSTAL);
        }
      }
    }
  }
}

/**
 * 雕刻额顶虹彩多棱折光主独角与左右伴生小晶角（y = 22..56）。
 */
function buildIridescentPrismHorn(g, cx, cz) {
  // 1. 角根锻造秘银皇冠束箍（y = 22..26）
  for (let y = 22; y <= 26; y += 1) {
    const r = y === 22 ? 7.6 : (y === 24 ? 6.8 : (y === 26 ? 5.6 : 6.4));
    for (let dx = -8; dx <= 8; dx += 1) {
      for (let dz = -8; dz <= 8; dz += 1) {
        const d = Math.hypot(dx, dz);
        if (d > r) continue;
        const isEdge = y === 22 || y === 26 || d > r - 1.2;
        const isStud = y === 24 && d > r - 1.1 && (Math.abs(dx) <= 1 || Math.abs(dz) <= 1);
        if (isStud) {
          setV(g, cx + dx, y, cz + 1 + dz, PAL.irisGold, MAT_EMISSIVE);
        } else {
          setV(g, cx + dx, y, cz + 1 + dz, isEdge ? PAL.mithrilSpec : PAL.mithrilMid, MAT_FORGED);
        }
      }
    }
  }

  // 2. 虹彩多棱折光主独角（六棱螺旋切面，自 y = 24 优雅微前弯昂起至 y = 56）
  const steps = 64;
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const py = 24.5 + t * 31.5;
    const pz = cz + 1.2 + Math.sin(t * Math.PI * 0.78) * 5.8 - Math.pow(t, 2.2) * 1.6;
    const r = Math.max(0.7, 5.8 * Math.pow(1 - t * 0.90, 0.82));
    const twist = t * Math.PI * 1.4;

    const ir = Math.ceil(r + 1);
    for (let dx = -ir; dx <= ir; dx += 1) {
      for (let dz = -ir; dz <= ir; dz += 1) {
        const ang = Math.atan2(dz, dx) - twist;
        // 锐利六棱切面（棱角分明）
        const sector = ((ang % (Math.PI / 3)) + Math.PI / 3) % (Math.PI / 3) - Math.PI / 6;
        const hexDist = Math.hypot(dx, dz) * Math.cos(sector) * 1.12;
        if (hexDist > r) continue;

        const norm = hexDist / Math.max(0.6, r);
        const isCore = norm < 0.42 && t < 0.88;
        const isRidge = norm > 0.82 && Math.abs(Math.sin(ang * 3)) < 0.18;

        if (isCore) {
          setV(g, cx + dx, py, pz + dz, t > 0.55 ? PAL.irisWhiteGold : (t > 0.25 ? PAL.irisGold : PAL.irisViolet), MAT_EMISSIVE);
        } else if (t > 0.88) {
          setV(g, cx + dx, py, pz + dz, PAL.irisWhiteGold, MAT_EMISSIVE);
        } else if (isRidge) {
          setV(g, cx + dx, py, pz + dz, ((Math.floor(i / 4) & 1) ? PAL.iridMagenta : PAL.iridTeal), MAT_IRID);
        } else {
          // 多面虹彩折光切面（translucent_crystal）
          const band = Math.sin(ang * 2 + t * 6.0);
          let col = PAL.crystalAmethyst;
          if (band > 0.6) col = PAL.crystalWhite;
          else if (band > 0.1) col = PAL.crystalCyan;
          else if (band > -0.4) col = PAL.crystalAmethyst;
          else col = PAL.crystalViolet;
          setV(g, cx + dx, py, pz + dz, col, MAT_CRYSTAL);
        }
      }
    }
  }

  // 3. 角座左右对称伴生斜展小晶角（强化终局亚种冠角剪影）
  for (const side of [-1, 1]) {
    for (let i = 0; i <= 18; i += 1) {
      const t = i / 18;
      const px = cx + side * (6.2 + t * 8.5);
      const py = 22.5 + t * 14.5;
      const pz = cz - 0.5 + t * 2.0;
      const r = Math.max(0.65, 2.5 * (1 - t * 0.78));
      const ir = Math.ceil(r);
      for (let ox = -ir; ox <= ir; ox += 1) {
        for (let oy = -ir; oy <= ir; oy += 1) {
          for (let oz = -ir; oz <= ir; oz += 1) {
            if (Math.hypot(ox, oy, oz) > r) continue;
            const col = t > 0.82 ? PAL.irisGold : (oy > 0 ? PAL.crystalCyan : PAL.crystalAmethyst);
            const mat = t > 0.82 ? MAT_EMISSIVE : MAT_CRYSTAL;
            setV(g, px + ox, py + oy, pz + oz, col, mat);
          }
        }
      }
    }
  }
}

export function build(idOrCtx = {}, maybeCtx) {
  const entryId = typeof idOrCtx === 'string' && idOrCtx ? idOrCtx : DEFAULT_ID;
  const ctx = typeof idOrCtx === 'string' ? (maybeCtx || {}) : (idOrCtx || {});

  const g = _w7CraftPaint(grid(52, 60, 44, VS));
  const cx = 26;
  const cz = 20;

  // 1. 贴地秘银八角托座、四向秘银抱爪与独眼巨兽宽翼额骨（后颅腔挖空）
  buildMithrilBaseAndCyclopsBrow(g, cx, cz);

  // 2. 额座正中巨大多面虹膜水晶独眼核（紫金瞳光 + 竖瞳 + 秘银眼眶）
  buildMonocularCrystalEye(g, cx, cz);

  // 3. 额顶虹彩多棱折光主独角与左右伴生小晶角
  buildIridescentPrismHorn(g, cx, cz);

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

function _w7CraftPaint(g, defaultPreset = 'metal') {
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

export const entryId = 'c8_end_part_prismhorn_monocular';
