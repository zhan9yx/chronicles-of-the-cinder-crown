/**
 * @file src/content/packs/monsters/mh_apex_monsters_and_gear/p5r_darkmagnet_armorrhino.js
 * Phase 5 霸主魔物顶级素材微体素精雕：暗磁重甲犀磁铁鼻角与额甲素材（c7_apex_part_darkmagnet_armorrhino）
 * 纯硬质微体素精雕（VS = 1/128m），无水体/布料/植被。
 * 结构包含：贴地厚重多角棱黑铁额盾（y=0 稳固着地，背面颅窝经 g.clear() 精准挖空）、
 * 粗大前弯暗磁陨铁主鼻角与后置副额角、角身螺旋环绕的磁极紫蓝电弧刻槽（emissive_rune）、
 * 以及紧贴角脊与盾翼磁吸的锯齿碎铁片与矿渣（metallic_forged），
 * 经 pruneFloatingVoxels({ policy: 'ground' }) 确保整体实心 6-连通落地。
 */

import {
  MASTER,
  finish,
  grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export { MASTER };

const VS = 1 / 128; // 0.0078125m/体素
const DEFAULT_ID = 'c7_apex_part_darkmagnet_armorrhino';

// 实际占位外包尺寸（米，构建后与实测边界严格对齐）
const SIZE_M = Object.freeze([0.3672, 0.4375, 0.3438]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: {
    tags: ['monster_part', 'apex_part', 'darkmagnet_armorrhino', 'magnet_horn', 'brow_shield', 'trophy', 'portable'],
    mounts: [
      { kind: 'display', at: [0, 0, 0], rotation: [0, 0, 0, 1], sizeM: SIZE_M },
      { kind: 'surface', at: [0, 0, 0], rotation: [0, 0, 0, 1], sizeM: SIZE_M },
      { kind: 'cargo', at: [0, 0, 0], rotation: [0, 0, 0, 1], sizeM: SIZE_M },
    ],
  },
});

export const furnishingMeta = Object.freeze({
  category: 'monster_part',
  subcategory: 'darkmagnet_armorrhino_apex_trophy',
  sizeM: SIZE_M,
  interactionSockets: [],
});

// 材质通道
const MAT_SOLID = 'scale';
const MAT_FORGED = 'forged_metal';
const MAT_EMISSIVE = 'emissive_rune';

// 20 阶暗磁陨铁、打磨碎铁、黑铁额盾、磁极蓝紫电弧与颅骨底托色板（全整数 RGB）
const PAL = Object.freeze({
  // 陨铁鼻角与黑铁额盾（metallic_forged）
  meteorSpec: 0xd0d6eb,
  meteorEdge: 0x929cb8,
  meteorLight: 0x5c647d,
  meteorMid: 0x3b4054,
  meteorDark: 0x252838,
  meteorDeep: 0x161824,
  meteorAbyss: 0x0e0f17,
  // 吸附碎铁片与磁矿锈斑
  scrapBright: 0xbec7d6,
  scrapMid: 0x767f91,
  scrapRust: 0x6b4538,
  // 磁极紫蓝电弧刻槽与光脉（emissive_rune）
  magCore: 0xe6e0ff,
  magVioletBright: 0xb066ff,
  magVioletMid: 0x7d36e8,
  magBlueBright: 0x4da6ff,
  magIndigo: 0x3a2e9c,
  // 额盾内衬古骨与贴地铜铆座
  skullBone: 0xc2b69b,
  skullShadow: 0x7d725d,
  standWood: 0x332218,
  bronzeClamp: 0xb87e3c,
  bronzeBright: 0xe6ac62,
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
 * 构建贴地厚重多角棱黑铁额盾与底托座（y = 0..22，背面颅窝以 g.clear() 挖空）。
 */
function buildArmoredBrowShield(g, cx, cz) {
  // 1. 贴地重型黑铁铜铆底座垫板（y = 0..4，保证额盾稳固着地 y = 0）
  for (let y = 0; y <= 4; y += 1) {
    const rx = y <= 1 ? 18.5 : 17.0;
    const rz = y <= 1 ? 17.5 : 16.0;
    for (let dx = -Math.ceil(rx); dx <= Math.ceil(rx); dx += 1) {
      for (let dz = -Math.ceil(rz); dz <= Math.ceil(rz); dz += 1) {
        const ax = Math.abs(dx) / rx;
        const az = Math.abs(dz) / rz;
        // 八角盾形外框
        if (Math.max(ax, az, (ax + az) * 0.72) > 1.0) continue;
        const isRim = Math.max(ax, az, (ax + az) * 0.72) > 0.84 || y === 0;
        const isClamp = y >= 2 && (Math.abs(dx) >= 14 && Math.abs(dz) <= 3);
        if (isClamp) {
          setV(g, cx + dx, y, cz + dz, y === 4 ? PAL.bronzeBright : PAL.bronzeClamp, MAT_FORGED);
        } else if (isRim) {
          setV(g, cx + dx, y, cz + dz, y === 0 ? PAL.meteorAbyss : PAL.meteorDark, MAT_FORGED);
        } else {
          setV(g, cx + dx, y, cz + dz, PAL.standWood, MAT_SOLID);
        }
      }
    }
  }

  // 2. 多角棱黑铁额盾主体（沿 Z 向由前鼻梁向后额冠斜升，呈尖棱盾甲剖面）
  for (let dz = -16; dz <= 16; dz += 1) {
    const tz = dz / 16; // -1 后额缘 -> +1 前鼻吻端
    // 盾面半宽：中段颊翼最宽，前吻与后冠逐级收窄成多角盾形
    const halfW = tz > 0
      ? 21.5 * (1 - tz * 0.44)
      : 21.5 * (1 + tz * 0.24);
    // 额盾拱脊高度：中前鼻角基座厚实隆起，后额呈宽厚甲冠
    const topRidgeY = 17.5 - Math.abs(tz - 0.15) * 4.5 + (tz < -0.4 ? (-tz - 0.4) * 5.0 : 0);

    for (let dx = -Math.ceil(halfW); dx <= Math.ceil(halfW); dx += 1) {
      const fx = Math.abs(dx) / Math.max(1, halfW);
      if (fx > 1.0) continue;

      // 多角折面截面（3 段折线坡面：中脊平坡 -> 颊甲陡坡 -> 护耳翻边）
      let dropY = 0;
      if (fx < 0.35) {
        dropY = fx * 5.0;
      } else if (fx < 0.75) {
        dropY = 1.75 + (fx - 0.35) * 18.0;
      } else {
        dropY = 8.95 + (fx - 0.75) * 26.0;
      }
      const surfY = Math.max(4.5, topRidgeY - dropY);
      const baseY = fx > 0.78 ? 1 : 3;

      for (let y = baseY; y <= Math.ceil(surfY); y += 1) {
        if (y > surfY) continue;
        const isSurface = y >= Math.floor(surfY) - 1 || fx > 0.88 || Math.abs(tz) > 0.90;
        if (!isSurface) {
          setV(g, cx + dx, y, cz + dz, y <= 5 ? PAL.skullShadow : PAL.meteorDeep, y <= 5 ? MAT_SOLID : MAT_FORGED);
          continue;
        }

        const isFacetCrease = Math.abs(fx - 0.35) < 0.07 || Math.abs(fx - 0.75) < 0.06 || fx < 0.06;
        const isOuterTrim = fx > 0.90 || Math.abs(tz) > 0.92;
        // 额盾上的磁极能量导流槽（左右对称 V 形脉络）
        const isMagConduit = y >= Math.floor(surfY)
          && Math.abs(fx - (0.48 + tz * 0.18)) < 0.065
          && tz > -0.7 && tz < 0.72;

        if (isMagConduit) {
          const isPulse = ((Math.round(dz + Math.abs(dx)) & 3) === 0);
          setV(g, cx + dx, y, cz + dz, isPulse ? PAL.magCore : (tz > 0 ? PAL.magBlueBright : PAL.magVioletBright), MAT_EMISSIVE);
        } else if (isOuterTrim) {
          setV(g, cx + dx, y, cz + dz, PAL.meteorEdge, MAT_FORGED);
        } else if (isFacetCrease) {
          setV(g, cx + dx, y, cz + dz, PAL.meteorSpec, MAT_FORGED);
        } else {
          const band = (Math.floor((dz + 20) / 5) & 1);
          const col = fx < 0.35
            ? (band ? PAL.meteorLight : PAL.meteorMid)
            : (fx < 0.75 ? PAL.meteorMid : PAL.meteorDark);
          setV(g, cx + dx, y, cz + dz, col, MAT_FORGED);
        }
      }
    }
  }

  // 3. 左右颊翼突出的多角棱护耳尖角（强化霸主额盾轮廓）
  for (const side of [-1, 1]) {
    for (let i = 0; i <= 8; i += 1) {
      const t = i / 8;
      const px = cx + side * (17.5 + t * 5.2);
      const py = 5.5 + t * 4.8;
      const pz = cz - 4.0 - t * 4.5;
      const r = Math.max(0.8, 2.6 * (1 - t * 0.65));
      for (let ox = -2; ox <= 2; ox += 1) {
        for (let oy = -2; oy <= 2; oy += 1) {
          for (let oz = -2; oz <= 2; oz += 1) {
            if (Math.hypot(ox, oy, oz) > r) continue;
            const col = t > 0.72 ? PAL.meteorSpec : (oy > 0 ? PAL.meteorEdge : PAL.meteorDark);
            setV(g, px + ox, py + oy, pz + oz, col, MAT_FORGED);
          }
        }
      }
    }
  }

  // 4. 背面颅窝内腔用 g.clear() 精准挖空并衬以古骨边缘
  for (let dx = -7; dx <= 7; dx += 1) {
    for (let y = 5; y <= 11; y += 1) {
      const d = (dx / 7) * (dx / 7) + ((y - 8) / 3.2) * ((y - 8) / 3.2);
      if (d <= 0.65) {
        for (let dz = -16; dz <= -12; dz += 1) {
          clearV(g, cx + dx, y, cz + dz);
        }
      } else if (d <= 1.05) {
        setV(g, cx + dx, y, cz - 14, PAL.skullBone, MAT_SOLID);
        setV(g, cx + dx, y, cz - 15, PAL.skullShadow, MAT_SOLID);
      }
    }
  }
}

/**
 * 雕刻霸主级粗大前弯暗磁陨铁主鼻角（y = 13..56，带六棱切面与螺旋磁极紫蓝电弧刻槽）。
 */
function buildDarkMagnetMainHorn(g, cx, cz) {
  const steps = 64;
  const baseY = 13.5;
  const baseZ = cz + 5.5;

  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps; // 0 粗壮角根 -> 1 锋锐前弯角尖
    // 强力前弯上扬弧线：先向 +Z 前探再昂首向上微内勾
    const py = baseY + Math.pow(t, 0.92) * 41.5;
    const pz = baseZ + Math.sin(t * Math.PI * 0.72) * 15.5 - Math.pow(t, 2.2) * 3.8;

    // 角身横截半径：根部粗硕（rx=7.8, rz=9.6），中段厚实，末端锐利收锋
    const rx = Math.max(0.75, 7.6 * Math.pow(1 - t * 0.92, 0.78));
    const rz = Math.max(0.85, 9.4 * Math.pow(1 - t * 0.91, 0.76));

    // 双螺旋磁极电弧刻槽相位
    const spiralA1 = t * Math.PI * 5.2;
    const spiralA2 = spiralA1 + Math.PI;

    const irx = Math.ceil(rx + 1);
    const irz = Math.ceil(rz + 1);

    for (let dx = -irx; dx <= irx; dx += 1) {
      for (let dz = -irz; dz <= irz; dz += 1) {
        const ang = Math.atan2(dz, dx);
        // 六棱陨铁切面轮廓（前刃最锐利）
        const hexMod = 1 + 0.08 * Math.cos(ang * 6) + (dz > 0 ? 0.08 * Math.pow(Math.max(0, Math.sin(ang)), 2) : 0);
        const norm = Math.hypot(dx / rx, dz / rz) / hexMod;
        if (norm > 1.02) continue;

        // 计算是否落入螺旋磁极刻槽
        const dAng1 = Math.abs(Math.atan2(Math.sin(ang - spiralA1), Math.cos(ang - spiralA1)));
        const dAng2 = Math.abs(Math.atan2(Math.sin(ang - spiralA2), Math.cos(ang - spiralA2)));
        const inGroove = (dAng1 < 0.24 || dAng2 < 0.24) && t > 0.08 && t < 0.88;
        const inGrooveCore = (dAng1 < 0.11 || dAng2 < 0.11) && t > 0.10 && t < 0.86;

        // 刻槽浅凹 1 层，槽底发出蓝紫磁极电弧辉光
        if (inGroove && norm > 0.92) continue;

        const isSurface = norm > 0.78 || (inGroove && norm > 0.72);
        if (!isSurface) {
          setV(g, cx + dx, py, pz + dz, PAL.meteorAbyss, MAT_FORGED);
          continue;
        }

        const isFrontBlade = dz > 0 && Math.abs(dx) <= 1.2;
        const isFacetRidge = Math.abs(Math.sin(ang * 3)) < 0.15;

        let col = PAL.meteorMid;
        let mat = MAT_FORGED;
        if (inGrooveCore) {
          col = ((i & 3) === 0) ? PAL.magCore : (dAng1 < 0.11 ? PAL.magVioletBright : PAL.magBlueBright);
          mat = MAT_EMISSIVE;
        } else if (inGroove) {
          col = dAng1 < 0.24 ? PAL.magVioletMid : PAL.magIndigo;
          mat = MAT_EMISSIVE;
        } else if (t > 0.86 || isFrontBlade) {
          col = t > 0.65 ? PAL.meteorSpec : PAL.meteorEdge;
        } else if (isFacetRidge) {
          col = PAL.meteorEdge;
        } else {
          // 横向陨铁生长环纹与深浅锻面
          const ring = ((Math.floor(i / 4) + (dz > 0 ? 1 : 0)) & 1);
          col = ring ? PAL.meteorLight : PAL.meteorDark;
        }

        setV(g, cx + dx, py, pz + dz, col, mat);
      }
    }
  }
}

/**
 * 雕刻后置副额角（强化重甲犀双角剪影）及紧贴角身/盾面磁吸的锯齿碎铁片。
 */
function buildSecondaryHornAndMagnetShards(g, cx, cz) {
  // 1. 后置短粗副额角（自额盾中后方昂起 y = 15..33）
  for (let i = 0; i <= 24; i += 1) {
    const t = i / 24;
    const py = 15.5 + t * 17.5;
    const pz = cz - 7.5 + Math.sin(t * Math.PI * 0.7) * 4.0;
    const rx = Math.max(0.7, 4.2 * (1 - t * 0.84));
    const rz = Math.max(0.8, 5.2 * (1 - t * 0.82));
    for (let dx = -Math.ceil(rx); dx <= Math.ceil(rx); dx += 1) {
      for (let dz = -Math.ceil(rz); dz <= Math.ceil(rz); dz += 1) {
        const d = Math.hypot(dx / rx, dz / rz);
        if (d > 1.0) continue;
        const isEdge = dz > 0 && Math.abs(dx) <= 1;
        const isMagRing = i === 9 || i === 16;
        if (isMagRing && d > 0.76) {
          setV(g, cx + dx, py, pz + dz, PAL.magVioletBright, MAT_EMISSIVE);
        } else {
          setV(g, cx + dx, py, pz + dz, isEdge || t > 0.8 ? PAL.meteorSpec : (d > 0.72 ? PAL.meteorMid : PAL.meteorDeep), MAT_FORGED);
        }
      }
    }
  }

  // 2. 吸附于主鼻角螺旋磁极槽及额盾侧翼的 8 块锯齿碎铁片（实体 6-连通附着）
  const shards = [
    // 主鼻角四周磁吸碎铁片（t 沿角轴，ang 沿角周）
    { t: 0.24, ang: 0.35,  len: 6.2, w: 2.3, tiltY: 0.7, tiltOut: 0.8 },
    { t: 0.34, ang: -2.65, len: 5.8, w: 2.2, tiltY: 0.8, tiltOut: 0.75 },
    { t: 0.46, ang: 1.95,  len: 5.5, w: 2.0, tiltY: 0.9, tiltOut: 0.7 },
    { t: 0.56, ang: -0.75, len: 5.0, w: 1.9, tiltY: 0.85, tiltOut: 0.65 },
    { t: 0.68, ang: 2.85,  len: 4.4, w: 1.7, tiltY: 0.95, tiltOut: 0.6 },
    { t: 0.74, ang: -1.65, len: 4.0, w: 1.5, tiltY: 1.0, tiltOut: 0.55 },
  ];

  const baseY = 13.5;
  const baseZ = cz + 5.5;
  for (let s = 0; s < shards.length; s += 1) {
    const sh = shards[s];
    const cy = baseY + Math.pow(sh.t, 0.92) * 41.5;
    const curZ = baseZ + Math.sin(sh.t * Math.PI * 0.72) * 15.5 - Math.pow(sh.t, 2.2) * 3.8;
    const rx = 7.6 * Math.pow(1 - sh.t * 0.92, 0.78);
    const rz = 9.4 * Math.pow(1 - sh.t * 0.91, 0.76);

    const cosA = Math.cos(sh.ang);
    const sinA = Math.sin(sh.ang);
    // 起始点深入角体内部 1.5 体素，确保 100% 6-连通不悬空
    const sx = cx + cosA * Math.max(0.5, rx - 1.5);
    const sz = curZ + sinA * Math.max(0.5, rz - 1.5);

    const steps = Math.round(sh.len * 1.5);
    for (let k = 0; k <= steps; k += 1) {
      const kt = k / steps;
      const px = sx + cosA * sh.tiltOut * sh.len * kt;
      const pz = sz + sinA * sh.tiltOut * sh.len * kt;
      const py = cy + sh.tiltY * sh.len * kt;
      const hw = Math.max(0.6, sh.w * (1 - kt * 0.72));

      for (let ox = -Math.ceil(hw); ox <= Math.ceil(hw); ox += 1) {
        for (let oy = -1; oy <= 1; oy += 1) {
          if (Math.abs(ox) + Math.abs(oy) > hw + 0.6) continue;
          const isContactArc = k <= 2 && Math.abs(ox) <= 1;
          let col = PAL.scrapMid;
          let mat = MAT_FORGED;
          if (isContactArc) {
            col = s % 2 === 0 ? PAL.magBlueBright : PAL.magVioletBright;
            mat = MAT_EMISSIVE;
          } else if (kt > 0.7 || oy === 1) {
            col = PAL.scrapBright;
          } else if (kt < 0.35 && ((k + ox) & 1) === 0) {
            col = PAL.scrapRust;
            mat = MAT_SOLID;
          }
          setV(g, px + ox, py + oy, pz, col, mat);
        }
      }
    }
  }

  // 额盾左右肩面再嵌 2 块斜立磁吸铁片
  for (const side of [-1, 1]) {
    for (let k = 0; k <= 7; k += 1) {
      const kt = k / 7;
      const px = cx + side * (11.5 + kt * 3.8);
      const py = 12.5 + kt * 5.2;
      const pz = cz + 2.5 - kt * 2.0;
      for (let oz = -1; oz <= 1; oz += 1) {
        const col = k <= 1 ? PAL.magBlueBright : (kt > 0.65 ? PAL.scrapBright : PAL.scrapMid);
        const mat = k <= 1 ? MAT_EMISSIVE : MAT_FORGED;
        setV(g, px, py, pz + oz, col, mat);
        setV(g, px - side, py - 1, pz + oz, PAL.scrapRust, MAT_SOLID);
      }
    }
  }
}

export function build(idOrCtx = {}, maybeCtx) {
  const entryId = typeof idOrCtx === 'string' && idOrCtx ? idOrCtx : DEFAULT_ID;
  const ctx = typeof idOrCtx === 'string' ? (maybeCtx || {}) : (idOrCtx || {});

  const g = _w7CraftPaint(grid(56, 60, 58, VS));
  const cx = 28;
  const cz = 24;

  // 1. 贴地多角棱黑铁额盾（y = 0..22，背面颅窝挖空）
  buildArmoredBrowShield(g, cx, cz);

  // 2. 霸主级粗大前弯暗磁陨铁主鼻角（y = 13..56，带螺旋磁极电弧刻槽）
  buildDarkMagnetMainHorn(g, cx, cz);

  // 3. 后置副额角与磁吸锯齿碎铁片
  buildSecondaryHornAndMagnetShards(g, cx, cz);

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
  g.materialKeys = ['scale'];
  g._matIndexByKey = new Map([['scale', 1]]);
  const cache = new Map();
  const pickPreset = (matKey) => {
    const k = typeof matKey === 'string' ? matKey.toLowerCase() : '';
    if (!k || k === 'scale' || k === '1') return defaultPreset;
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

export const entryId = 'c7_apex_part_darkmagnet_armorrhino';
