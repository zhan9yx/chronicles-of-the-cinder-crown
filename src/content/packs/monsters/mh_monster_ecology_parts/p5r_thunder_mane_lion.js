/**
 * @file src/content/packs/monsters/mh_monster_ecology_parts/p5r_thunder_mane_lion.js
 * Phase 5 魔物生态素材微体素精雕：雷鬃雄狮电晶狮鬃角环素材（c6_mhe_part_thunder_mane_lion）
 * 纯硬质微体素精雕（VS = 1/128m），无水体/布料/植被。
 * 结构包含：贴地锻金铜环底座（y=0 稳固着地）与前中弯弧断牙饰扣、
 * 中央带电裂纹的青金蓄雷颈核与锻金环箍、
 * 以及两层放射状错落层叠的硬质金色/琥珀雷电鬃毛棘簇与冠顶双雷角
 * （emissive_rune 电蓝雷纹脉络 + metallic_forged 锻金铜环与电晶鬃棘），
 * 背腔经 g.clear() 精准减重并保证 6-连通稳固落地。
 */

import {
  MASTER,
  finish,
  grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export { MASTER };

const VS = 1 / 128; // 0.0078125m/体素
const DEFAULT_ID = 'c6_mhe_part_thunder_mane_lion';

// 实际占位外包尺寸（米，构建后与实测边界严格对齐）
const SIZE_M = Object.freeze([0.3984, 0.4375, 0.1875]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: {
    tags: ['monster_part', 'thunder_mane_lion', 'lightning_core', 'mane_collar', 'trophy', 'portable'],
    mounts: [
      { kind: 'display', at: [0, 0, 0], rotation: [0, 0, 0, 1], sizeM: SIZE_M },
      { kind: 'surface', at: [0, 0, 0], rotation: [0, 0, 0, 1], sizeM: SIZE_M },
      { kind: 'cargo', at: [0, 0, 0], rotation: [0, 0, 0, 1], sizeM: SIZE_M },
    ],
  },
});

export const furnishingMeta = Object.freeze({
  category: 'monster_part',
  subcategory: 'thunder_mane_lion_trophy',
  sizeM: SIZE_M,
  interactionSockets: [],
});

// 材质通道
const MAT_SOLID = 1;
const MAT_FORGED = 'metallic_forged';
const MAT_EMISSIVE = 'emissive_rune';

// 20 阶金色/琥珀雷鬃、青金蓄雷颈核、电蓝雷纹、断牙象牙与锻金铜环色板（全整数 RGB）
const PAL = Object.freeze({
  // 金色 / 琥珀硬质雷电鬃毛棘簇
  maneTip: 0xfff0a8,
  maneGoldBright: 0xf7c948,
  maneGoldMid: 0xd99622,
  maneAmber: 0xb56414,
  maneAmberDeep: 0x7a3b0c,
  maneUmber: 0x452008,
  // 青金蓄雷颈核与玄石裂壳
  lapisCoreDeep: 0x101d52,
  lapisCoreMid: 0x1d3b8c,
  lapisCoreBright: 0x2f60c4,
  obsidianShell: 0x191d2b,
  // 电蓝雷纹脉络（emissive_rune）
  voltWhite: 0xe8fbff,
  voltCyan: 0x62e8ff,
  voltBlue: 0x2ca0ff,
  // 锻金铜环底座与铆钉饰扣（metallic_forged）
  bronzeBright: 0xebc070,
  bronzeMid: 0xb88238,
  bronzeDeep: 0x6e471a,
  // 断牙饰扣象牙与断茬纹理
  fangBright: 0xf4ecd8,
  fangMid: 0xd6c7a7,
  fangShadow: 0x998768,
  // 贴地深革衬垫
  leatherDark: 0x2b1910,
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
 * 构建贴地锻金铜环底座、双侧弧形承托足与深革内衬（y = 0..14）。
 */
function buildForgedCollarBase(g, cx, cz) {
  // 1. 贴地椭圆弧形锻金铜底座（y = 0..5，稳固着地 y = 0）
  for (let y = 0; y <= 5; y += 1) {
    const rx = y <= 1 ? 18.5 : (y <= 3 ? 17.0 : 15.5);
    const rz = y <= 1 ? 11.2 : (y <= 3 ? 10.0 : 8.8);
    for (let dx = -Math.ceil(rx); dx <= Math.ceil(rx); dx += 1) {
      for (let dz = -Math.ceil(rz); dz <= Math.ceil(rz); dz += 1) {
        const u = (dx / rx) * (dx / rx) + (dz / rz) * (dz / rz);
        if (u > 1.0) continue;
        // 底座中央前后保留轻盈槽口，四周厚重实心
        if (y >= 1 && y <= 3 && u < 0.25) continue;

        const isRim = u > 0.74 || y === 4 || y === 5;
        const isRivet = y === 3 && u > 0.84 && (Math.abs(dx) === 12 || Math.abs(dx) === 6);
        if (isRivet) {
          setV(g, cx + dx, y, cz + dz, PAL.bronzeBright, MAT_FORGED);
        } else if (isRim) {
          const col = y === 5 ? PAL.bronzeBright : (y === 0 ? PAL.bronzeDeep : PAL.bronzeMid);
          setV(g, cx + dx, y, cz + dz, col, MAT_FORGED);
        } else {
          setV(g, cx + dx, y, cz + dz, PAL.leatherDark, MAT_SOLID);
        }
      }
    }
  }

  // 2. 立式锻金铜角环主箍（环抱中央蓄雷颈核，圆心 cy = 24，半径 R = 11.5..14.8）
  const cy = 24;
  for (let a = 0; a < 180; a += 1) {
    const rad = (a / 180) * Math.PI * 2;
    const cosA = Math.cos(rad);
    const sinA = Math.sin(rad);
    for (let r = 10.5; r <= 14.5; r += 0.65) {
      const px = cx + cosA * r;
      const py = cy + sinA * r;
      if (py < 3) continue;
      // 环箍厚度沿 Z 向呈双层倒角阶梯
      const halfZ = r > 11.6 && r < 13.4 ? 4.4 : 3.2;
      for (let dz = -Math.ceil(halfZ); dz <= Math.ceil(halfZ); dz += 1) {
        if (Math.abs(dz) > halfZ) continue;
        const isBevel = Math.abs(dz) >= Math.floor(halfZ) || r > 13.8 || r < 11.1;
        const isStud = (a % 15 === 0) && r > 12.0 && r < 13.2 && Math.abs(dz) >= 3;
        const col = isStud
          ? PAL.voltCyan
          : (isBevel ? PAL.bronzeBright : (Math.abs(dz) <= 1 ? PAL.bronzeDeep : PAL.bronzeMid));
        const mat = isStud ? MAT_EMISSIVE : MAT_FORGED;
        setV(g, px, py, cz + dz, col, mat);
      }
    }
  }

  // 3. 左右双柱将立式铜环稳固焊接入底座（y = 4..14）
  for (const side of [-1, 1]) {
    for (let y = 4; y <= 14; y += 1) {
      const t = (y - 4) / 10;
      const sx = cx + side * (12.5 - t * 2.5);
      for (let ox = -2; ox <= 2; ox += 1) {
        for (let oz = -4; oz <= 4; oz += 1) {
          if (Math.abs(ox) === 2 && Math.abs(oz) === 4) continue;
          const col = Math.abs(oz) >= 3 ? PAL.bronzeBright : (Math.abs(ox) === 2 ? PAL.bronzeDeep : PAL.bronzeMid);
          setV(g, sx + ox, y, cz + oz, col, MAT_FORGED);
        }
      }
    }
  }
}

/**
 * 构建中央带电裂纹的青金蓄雷颈核（球面八面晶切面 + 放射状电蓝雷纹脉络 + 背面减重挖空）。
 */
function buildThunderCore(g, cx, cy, cz) {
  const rx = 10.6;
  const ry = 11.4;
  const rz = 7.4;

  for (let dy = -Math.ceil(ry); dy <= Math.ceil(ry); dy += 1) {
    for (let dx = -Math.ceil(rx); dx <= Math.ceil(rx); dx += 1) {
      for (let dz = -Math.ceil(rz); dz <= Math.ceil(rz); dz += 1) {
        // 略带八面晶棱的蓄雷颈核体积方程
        const nx = dx / rx;
        const ny = dy / ry;
        const nz = dz / rz;
        const oct = Math.pow(Math.abs(nx), 1.75) + Math.pow(Math.abs(ny), 1.75) + Math.pow(Math.abs(nz), 1.75);
        if (oct > 1.02) continue;

        const isSurface = oct > 0.78;
        if (!isSurface) {
          setV(g, cx + dx, cy + dy, cz + dz, PAL.lapisCoreDeep, MAT_SOLID);
          continue;
        }

        // 表面分叉电蓝雷裂纹（4 条主锯齿闪电裂隙自核心向外蔓延）
        const ang = Math.atan2(dy, dx);
        const rad = Math.hypot(dx, dy);
        const jitter = Math.sin(rad * 0.95) * 0.24 + Math.cos(rad * 1.7) * 0.14;
        const crack1 = Math.abs(Math.sin(ang * 2 + jitter)) < 0.12 && rad > 1.2;
        const crack2 = Math.abs(Math.cos(ang * 3 - jitter * 1.2)) < 0.08 && rad > 3.5;
        const isCenterHeart = rad < 2.4 && dz > 2;

        if (isCenterHeart) {
          setV(g, cx + dx, cy + dy, cz + dz, rad < 1.3 ? PAL.voltWhite : PAL.voltCyan, MAT_EMISSIVE);
        } else if (crack1) {
          setV(g, cx + dx, cy + dy, cz + dz, rad < 5.5 ? PAL.voltWhite : PAL.voltCyan, MAT_EMISSIVE);
        } else if (crack2) {
          setV(g, cx + dx, cy + dy, cz + dz, PAL.voltBlue, MAT_EMISSIVE);
        } else {
          // 青金石刻面与玄石裂壳
          const facet = Math.sin(dx * 0.55 + dy * 0.45) + Math.cos(dy * 0.6 - dz * 0.5);
          if (facet > 0.65) {
            setV(g, cx + dx, cy + dy, cz + dz, PAL.lapisCoreBright, MAT_FORGED);
          } else if (facet > -0.35) {
            setV(g, cx + dx, cy + dy, cz + dz, PAL.lapisCoreMid, MAT_SOLID);
          } else if (facet > -0.95) {
            setV(g, cx + dx, cy + dy, cz + dz, PAL.lapisCoreDeep, MAT_SOLID);
          } else {
            setV(g, cx + dx, cy + dy, cz + dz, PAL.obsidianShell, MAT_FORGED);
          }
        }
      }
    }
  }

  // 背面内凹凹槽用 g.clear() 精准挖空（增强背视层次感，绝不破坏环箍连通）
  for (let dy = -4; dy <= 4; dy += 1) {
    for (let dx = -4; dx <= 4; dx += 1) {
      if (dx * dx + dy * dy <= 13) {
        clearV(g, cx + dx, cy + dy, cz - 7);
        clearV(g, cx + dx, cy + dy, cz - 6);
      }
    }
  }
}

/**
 * 构建底座前中方的断牙饰扣（弯弧象牙断牙 + 锯齿崩裂断茬 + 锻金铆钉箍扣）。
 */
function buildBrokenFangClasp(g, cx, cz) {
  // 1. 锻金箍扣背座（固定于铜环下方正前 y = 6..14, z = cz + 4..cz + 9）
  for (let y = 6; y <= 14; y += 1) {
    const hw = y <= 8 || y >= 13 ? 4 : 5;
    for (let dx = -hw; dx <= hw; dx += 1) {
      for (let dz = 4; dz <= 8; dz += 1) {
        const isEdge = Math.abs(dx) === hw || y === 6 || y === 14;
        const isGem = dz === 8 && Math.abs(dx) <= 1 && y >= 9 && y <= 11;
        if (isGem) {
          setV(g, cx + dx, y, cz + dz, y === 10 && dx === 0 ? PAL.voltWhite : PAL.voltCyan, MAT_EMISSIVE);
        } else {
          setV(g, cx + dx, y, cz + dz, isEdge ? PAL.bronzeBright : PAL.bronzeMid, MAT_FORGED);
        }
      }
    }
  }

  // 2. 双侧对称弯弧断牙（自箍扣两侧向下前弯出，右牙完整微弯、左牙呈锯齿断茬）
  for (const side of [-1, 1]) {
    const steps = side === 1 ? 15 : 11; // 左侧较短形成真实断牙形态
    for (let i = 0; i <= steps; i += 1) {
      const t = i / 15;
      const fx = cx + side * (4.5 + t * 6.8 - t * t * 2.2);
      const fy = 11.5 - t * 8.2;
      const fz = cz + 7.2 + Math.sin(t * Math.PI * 0.85) * 4.2;
      const r = Math.max(0.8, 2.2 * (1 - t * 0.62));

      for (let ox = -2; ox <= 2; ox += 1) {
        for (let oy = -2; oy <= 2; oy += 1) {
          for (let oz = -2; oz <= 2; oz += 1) {
            if (Math.hypot(ox, oy, oz) > r) continue;
            const isChip = side === -1 && i >= steps - 1 && (ox + oy) % 2 === 0;
            if (isChip) continue;
            const col = oz > 0 ? PAL.fangBright : (oy < 0 ? PAL.fangShadow : PAL.fangMid);
            setV(g, fx + ox, fy + oy, fz + oz, col, MAT_SOLID);
          }
        }
      }
    }
  }
}

/**
 * 雕刻单簇硬质金色/琥珀雷电鬃毛棘刺（菱形/三角棱脊截面，向外略微后掠弧弯，带电蓝脉络）。
 */
function sculptLightningManeSpike(g, cx, cy, cz, spec) {
  const { angle, startR, length, baseW, baseZ, zOffset, sweepAngle, curlZ, hasVoltVein } = spec;
  const steps = Math.max(12, Math.round(length * 1.4));

  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const curAng = angle + sweepAngle * t * t;
    const curR = startR + length * t;
    const px = cx + Math.cos(curAng) * curR;
    const py = cy + Math.sin(curAng) * curR;
    const pz = cz + zOffset + curlZ * t * t;

    // 贴地保护：棘簇不向下穿透 y = 1
    if (py < 1.2) continue;

    // 垂直于棘轴的切线方向
    const tx = -Math.sin(curAng);
    const ty = Math.cos(curAng);

    // 宽度与厚度沿轴向锥形收尖，中段略鼓呈现立体刃脊
    const hw = Math.max(0.5, baseW * (1 - t * 0.88) * (1 + 0.14 * Math.sin(t * Math.PI)));
    const hz = Math.max(0.6, baseZ * (1 - t * 0.82));

    for (let u = -Math.ceil(hw); u <= Math.ceil(hw); u += 1) {
      const fu = hw > 0 ? Math.abs(u) / hw : 0;
      if (fu > 1.02) continue;
      // 菱脊截面：中央最厚，两侧削成利刃
      const localZ = hz * (1 - fu * 0.72);
      for (let dz = -Math.ceil(localZ); dz <= Math.ceil(localZ); dz += 1) {
        if (Math.abs(dz) > localZ + 0.15) continue;
        const vx = px + tx * u;
        const vy = py + ty * u;
        const vz = pz + dz;

        const isRidge = fu < 0.28 && Math.abs(dz) >= Math.floor(localZ);
        const isEdge = fu > 0.78;

        let col = PAL.maneGoldMid;
        let mat = MAT_SOLID;
        if (hasVoltVein && isRidge && t > 0.25 && t < 0.92 && ((i % 2 === 0) || t > 0.65)) {
          col = t > 0.72 ? PAL.voltWhite : PAL.voltCyan;
          mat = MAT_EMISSIVE;
        } else if (t > 0.82) {
          col = PAL.maneTip;
          mat = MAT_FORGED;
        } else if (isRidge || isEdge) {
          col = t > 0.45 ? PAL.maneGoldBright : PAL.maneGoldMid;
          mat = MAT_FORGED;
        } else if (t < 0.26) {
          col = dz < 0 ? PAL.maneUmber : PAL.maneAmberDeep;
        } else if (t < 0.56) {
          col = dz < 0 ? PAL.maneAmberDeep : PAL.maneAmber;
        } else {
          col = dz < 0 ? PAL.maneAmber : PAL.maneGoldMid;
        }

        setV(g, vx, vy, vz, col, mat);
      }
    }
  }
}

export function build(idOrCtx = {}, maybeCtx) {
  const entryId = typeof idOrCtx === 'string' && idOrCtx ? idOrCtx : DEFAULT_ID;
  const ctx = typeof idOrCtx === 'string' ? (maybeCtx || {}) : (idOrCtx || {});

  const g = _w7CraftPaint(grid(68, 60, 40, VS));
  const cx = 34;
  const cy = 24;
  const cz = 19;

  // 1. 贴地锻金铜环底座与立式角环主箍（y = 0..38）
  buildForgedCollarBase(g, cx, cz);

  // 2. 中央带电裂纹的青金蓄雷颈核（cx, cy=24, cz）
  buildThunderCore(g, cx, cy, cz);

  // 3. 前下方断牙饰扣
  buildBrokenFangClasp(g, cx, cz);

  // 4. 外层放射状大型金色/琥珀雷电鬃毛棘簇（13 簇，跳过底部着地区域 -115°..-65°）
  const outerAnglesDeg = [-52, -30, -8, 16, 40, 66, 90, 114, 140, 164, 188, 210, 232];
  for (let i = 0; i < outerAnglesDeg.length; i += 1) {
    const deg = outerAnglesDeg[i];
    const rad = (deg * Math.PI) / 180;
    const isCrownHorn = deg === 66 || deg === 114 || deg === 90;
    const sideSign = Math.cos(rad) >= 0 ? 1 : -1;
    sculptLightningManeSpike(g, cx, cy, cz, {
      angle: rad,
      startR: 11.8,
      length: isCrownHorn ? 19.5 : (i % 2 === 0 ? 16.5 : 14.2),
      baseW: isCrownHorn ? 3.5 : 3.1,
      baseZ: isCrownHorn ? 3.2 : 2.7,
      zOffset: -1.8,
      sweepAngle: deg === 90 ? 0 : sideSign * -0.14,
      curlZ: -3.2,
      hasVoltVein: isCrownHorn || (i % 2 === 0),
    });
  }

  // 5. 内层错缝短簇琥珀雷鬃（10 簇，略微前倾叠加形成丰盈立体分层轮廓）
  const innerAnglesDeg = [-40, -18, 4, 28, 52, 78, 102, 128, 152, 176, 198, 220];
  for (let i = 0; i < innerAnglesDeg.length; i += 1) {
    const deg = innerAnglesDeg[i];
    const rad = (deg * Math.PI) / 180;
    const sideSign = Math.cos(rad) >= 0 ? 1 : -1;
    sculptLightningManeSpike(g, cx, cy, cz, {
      angle: rad,
      startR: 10.6,
      length: 10.8 + (i % 3) * 1.1,
      baseW: 2.5,
      baseZ: 2.3,
      zOffset: 2.4,
      sweepAngle: sideSign * 0.12,
      curlZ: 1.8,
      hasVoltVein: i % 3 === 1,
    });
  }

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

export const entryId = 'c6_mhe_part_thunder_mane_lion';
