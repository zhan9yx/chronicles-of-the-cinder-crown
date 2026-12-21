/**
 * @file src/content/packs/relics_artifacts/artisan_crafts_music_and_alchemy/p5r_insect_amber_display_case.js
 * Phase 5 工匠珍品微体素精雕：虫珀标本展示匣（c8_art_insect_amber_display_case）
 * 纯硬质微体素精雕（VS = 1/128m），无水体/布料/植被。
 * 结构包含：贴地阶梯胡桃木斜顶玻璃框展示匣（y=0 稳固着地，内腔经 g.clear() 精准挖空）、
 * 黄铜包角与正面雕花黄铜铭牌、匣内深绒标本托台与四爪黄铜标本托架，
 * 中央竖立多面打磨蜜金虫珀（内部实心微体素分层雕刻远古甲虫轮廓 + 暖金 emissive_rune 透光内芯 +
 * 外层 translucent_crystal 蜜金琥珀切面），辅以 glass_window 博物馆斜顶玻罩与侧置微型铜放大镜，
 * 经 pruneFloatingVoxels({ policy: 'ground' }) 确保整体实心 6-连通落地。
 */

import {
  MASTER,
  finish,
  grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export { MASTER };

const VS = 1 / 128; // 0.0078125m/体素
const DEFAULT_ID = 'c8_art_insect_amber_display_case';

// 实际占位外包尺寸（米，构建后与实测边界严格对齐）
const SIZE_M = Object.freeze([0.3672, 0.3281, 0.3047]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: {
    tags: ['artisan_craft', 'amber_display', 'insect_amber', 'specimen_case', 'relic', 'portable'],
    mounts: [
      { kind: 'display', at: [0, 0, 0], rotation: [0, 0, 0, 1], sizeM: SIZE_M },
      { kind: 'surface', at: [0, 0, 0], rotation: [0, 0, 0, 1], sizeM: SIZE_M },
      { kind: 'cargo', at: [0, 0, 0], rotation: [0, 0, 0, 1], sizeM: SIZE_M },
    ],
  },
});

export const furnishingMeta = Object.freeze({
  category: 'artisan_craft',
  subcategory: 'insect_amber_display_case',
  sizeM: SIZE_M,
  interactionSockets: [],
});

// 材质通道
const MAT_SOLID = 1;
const MAT_FORGED = 'metallic_forged';
const MAT_CRYSTAL = 'translucent_crystal';
const MAT_EMISSIVE = 'emissive_rune';
const MAT_GLASS = 'glass_window';

// 20 阶胡桃木、抛光黄铜、深翠绒布托台、蜜金琥珀、暖金透光内芯与远古甲虫色板（全整数 RGB）
const PAL = Object.freeze({
  // 胡桃木展示匣与线脚
  walnutDeep: 0x26160e,
  walnutDark: 0x3d2416,
  walnutMid: 0x593622,
  walnutWarm: 0x784c31,
  walnutHi: 0x946243,
  // 抛光黄铜包角、铭牌与四爪托架（metallic_forged）
  brassSpec: 0xfff0b0,
  brassBright: 0xf0c559,
  brassMid: 0xc4902b,
  brassDark: 0x805815,
  // 匣内深翡翠绒布托台（matte_voxel）
  velvetDeep: 0x102b22,
  velvetMid: 0x1c4738,
  velvetHi: 0x2a634f,
  // 多面打磨蜜金琥珀外层（translucent_crystal）
  amberLight: 0xffd257,
  amberHoney: 0xf09c1f,
  amberCognac: 0xb8580e,
  // 暖金透光内芯（emissive_rune）
  coreSun: 0xfff3b8,
  coreGold: 0xffc63b,
  // 虫珀内远古甲虫轮廓（实心深褐黑甲壳）
  beetleDark: 0x170e0a,
  beetleWing: 0x3b2112,
  // 博物馆防尘斜顶玻璃（glass_window）
  vitrineGlass: 0xd9eef5,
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
 * 给定 Z 坐标返回斜顶胡桃木玻璃框的顶面高度（后高 y = 41 -> 前低 y = 32）。
 */
function slopeTopY(z, z0, z1) {
  const tz = Math.max(0, Math.min(1, (z - z0) / (z1 - z0)));
  return Math.round(41 - tz * 9);
}

/**
 * 构建贴地胡桃木展示匣底座、黄铜包角、正面铭牌与匣内深翠绒布托台（y = 0..10）。
 */
function buildWalnutPlinthAndVelvet(g, x0, x1, z0, z1) {
  const cx = Math.round((x0 + x1) * 0.5);

  // 1. 阶梯线脚胡桃木底座（y = 0..8，稳固着地 y = 0）
  for (let y = 0; y <= 8; y += 1) {
    const flare = y <= 1 ? 2 : (y <= 3 ? 1 : (y === 8 ? 1 : 0));
    for (let x = x0 - flare; x <= x1 + flare; x += 1) {
      for (let z = z0 - flare; z <= z1 + flare; z += 1) {
        const isCorner = (x <= x0 + 3 || x >= x1 - 3) && (z <= z0 + 3 || z >= z1 - 3);
        const onOuterEdge = x <= x0 - flare + 1 || x >= x1 + flare - 1 || z <= z0 - flare + 1 || z >= z1 + flare - 1;
        const isBrassCorner = isCorner && onOuterEdge && (y <= 3 || y >= 6);

        if (isBrassCorner) {
          setV(g, x, y, z, y === 8 || y === 3 ? PAL.brassBright : PAL.brassMid, MAT_FORGED);
        } else if (y === 8 && onOuterEdge) {
          setV(g, x, y, z, PAL.walnutWarm, MAT_SOLID);
        } else {
          const grain = ((x * 3 + y * 5 + z * 2) & 7);
          const col = y === 0
            ? PAL.walnutDeep
            : (grain <= 1 ? PAL.walnutDark : (grain >= 6 ? PAL.walnutWarm : PAL.walnutMid));
          setV(g, x, y, z, col, MAT_SOLID);
        }
      }
    }
  }

  // 2. 正面中央雕花黄铜标本铭牌（z = z1 + 1..z1 + 2, y = 2..6, x = cx - 7 .. cx + 7）
  for (let x = cx - 7; x <= cx + 7; x += 1) {
    for (let y = 2; y <= 6; y += 1) {
      const isBorder = x === cx - 7 || x === cx + 7 || y === 2 || y === 6;
      const isRivet = (x === cx - 6 || x === cx + 6) && y === 4;
      const isScript = y === 4 && Math.abs(x - cx) <= 4 && ((x & 1) === 0);
      if (isRivet) {
        setV(g, x, y, z1 + 2, PAL.brassSpec, MAT_FORGED);
      } else if (isBorder) {
        setV(g, x, y, z1 + 2, PAL.brassBright, MAT_FORGED);
      } else if (isScript) {
        setV(g, x, y, z1 + 2, PAL.brassDark, MAT_FORGED);
      } else {
        setV(g, x, y, z1 + 2, PAL.brassMid, MAT_FORGED);
      }
      setV(g, x, y, z1 + 1, PAL.walnutDark, MAT_SOLID);
    }
  }

  // 3. 匣内微微隆起的深翠绒布托台与细黄铜内压条（y = 8..10）
  for (let x = x0 + 2; x <= x1 - 2; x += 1) {
    for (let z = z0 + 2; z <= z1 - 2; z += 1) {
      const isTrim = x === x0 + 2 || x === x1 - 2 || z === z0 + 2 || z === z1 - 2;
      if (isTrim) {
        setV(g, x, 9, z, PAL.brassBright, MAT_FORGED);
      } else {
        const dx = (x - cx) / ((x1 - x0) * 0.5 - 3);
        const dz = (z - (z0 + z1) * 0.5) / ((z1 - z0) * 0.5 - 3);
        const dome = (dx * dx + dz * dz < 0.65) ? 10 : 9;
        for (let y = 8; y <= dome; y += 1) {
          const tex = ((x + z) & 1);
          const col = y === 10 ? (tex ? PAL.velvetHi : PAL.velvetMid) : PAL.velvetDeep;
          setV(g, x, y, z, col, MAT_SOLID);
        }
      }
    }
  }
}

/**
 * 构建胡桃木斜顶玻璃框展示罩（后高前低斜顶，四壁与顶面嵌 glass_window，内部 g.clear() 挖空）。
 */
function buildSlopedVitrineHood(g, x0, x1, z0, z1) {
  // 1. 先按斜顶轮廓铺设玻璃罩并用 g.clear() 明确挖空内部展示空间
  for (let z = z0 + 1; z <= z1 - 1; z += 1) {
    const topY = slopeTopY(z, z0, z1);
    for (let x = x0 + 1; x <= x1 - 1; x += 1) {
      for (let y = 11; y <= topY; y += 1) {
        const onSideWall = x === x0 + 1 || x === x1 - 1 || z === z0 + 1 || z === z1 - 1;
        const onRoof = y === topY;
        if (onSideWall || onRoof) {
          setV(g, x, y, z, PAL.vitrineGlass, MAT_GLASS);
        } else {
          clearV(g, x, y, z);
        }
      }
    }
  }

  // 2. 四角胡桃木立框与上下斜顶边梁（含黄铜转角包铁）
  const corners = [
    [x0, z0],
    [x1, z0],
    [x0, z1],
    [x1, z1],
  ];
  for (const [cxP, czP] of corners) {
    const topY = slopeTopY(czP, z0, z1);
    const sx = cxP === x0 ? 1 : -1;
    const sz = czP === z0 ? 1 : -1;
    const midBandY = Math.round((11 + topY) * 0.5);
    for (let y = 8; y <= topY; y += 1) {
      const isCornerCap = y <= 11 || y >= topY - 3 || Math.abs(y - midBandY) <= 1;
      for (let ox = 0; ox <= 1; ox += 1) {
        for (let oz = 0; oz <= 1; oz += 1) {
          const isOuter = ox === 0 && oz === 0;
          if (isCornerCap && (isOuter || Math.abs(y - midBandY) === 0)) {
            setV(g, cxP + sx * ox, y, czP + sz * oz, y === topY || y === midBandY ? PAL.brassSpec : PAL.brassBright, MAT_FORGED);
          } else {
            const grain = ((cxP + ox * 3 + y * 5 + czP + oz * 2) & 3);
            const woodCol = isOuter
              ? (grain === 0 ? PAL.walnutHi : (grain === 3 ? PAL.walnutMid : PAL.walnutWarm))
              : (grain <= 1 ? PAL.walnutDark : PAL.walnutMid);
            setV(g, cxP + sx * ox, y, czP + sz * oz, woodCol, MAT_SOLID);
          }
        }
      }
    }
  }

  // 前后水平木顶梁（沿 X）
  for (const zEdge of [z0, z1]) {
    const topY = slopeTopY(zEdge, z0, z1);
    const sz = zEdge === z0 ? 1 : -1;
    for (let x = x0; x <= x1; x += 1) {
      const isCornerBrass = x <= x0 + 3 || x >= x1 - 3;
      for (let dy = 0; dy <= 1; dy += 1) {
        for (let dz = 0; dz <= 1; dz += 1) {
          const isOuter = dy === 0 && dz === 0;
          if (isCornerBrass && isOuter) {
            setV(g, x, topY - dy, zEdge + sz * dz, PAL.brassBright, MAT_FORGED);
          } else {
            setV(g, x, topY - dy, zEdge + sz * dz, isOuter ? PAL.walnutHi : PAL.walnutMid, MAT_SOLID);
          }
        }
      }
    }
  }

  // 左右斜顶木梁（沿 Z，步进填实确保 6-连通）
  for (const xEdge of [x0, x1]) {
    const sx = xEdge === x0 ? 1 : -1;
    let prevY = slopeTopY(z0, z0, z1);
    for (let z = z0; z <= z1; z += 1) {
      const curY = slopeTopY(z, z0, z1);
      const yMin = Math.min(prevY, curY) - 1;
      const yMax = Math.max(prevY, curY);
      const isCornerBrass = z <= z0 + 3 || z >= z1 - 3;
      for (let y = yMin; y <= yMax; y += 1) {
        for (let dx = 0; dx <= 1; dx += 1) {
          const isOuter = dx === 0 && y === yMax;
          if (isCornerBrass && isOuter) {
            setV(g, xEdge + sx * dx, y, z, PAL.brassBright, MAT_FORGED);
          } else {
            setV(g, xEdge + sx * dx, y, z, isOuter ? PAL.walnutHi : PAL.walnutMid, MAT_SOLID);
          }
        }
      }
      prevY = curY;
    }
  }

  // 前檐中央黄铜提盖扣环
  const midX = Math.round((x0 + x1) * 0.5);
  const frontY = slopeTopY(z1, z0, z1);
  for (let dx = -2; dx <= 2; dx += 1) {
    setV(g, midX + dx, frontY - 1, z1 + 1, Math.abs(dx) === 2 ? PAL.brassMid : PAL.brassSpec, MAT_FORGED);
  }
}

/**
 * 构建中央黄铜四爪标本托架 + 竖立多面打磨蜜金虫珀（内雕分层远古甲虫轮廓 + 暖金透光内芯 + 琥珀外切面）。
 */
function buildAmberSpecimenAndStand(g, cx, cz) {
  // 1. 黄铜车削底座与四爪托架（y = 10..19，稳固扎根于绒布托台）
  for (let y = 10; y <= 14; y += 1) {
    const r = y === 10 ? 5.2 : (y === 11 ? 4.4 : (y === 12 ? 2.6 : (y === 13 ? 2.2 : 3.2)));
    for (let dx = -6; dx <= 6; dx += 1) {
      for (let dz = -6; dz <= 6; dz += 1) {
        const d = Math.hypot(dx, dz);
        if (d > r) continue;
        const col = y === 10 || y === 14 ? PAL.brassSpec : (d > r - 1.1 ? PAL.brassBright : PAL.brassDark);
        setV(g, cx + dx, y, cz + dz, col, MAT_FORGED);
      }
    }
  }

  // 四根 6-连通弧形黄铜抓爪（紧紧抱持蜜金虫珀下半部 y = 13..20）
  const clawDirs = [[1, 1], [-1, 1], [1, -1], [-1, -1]];
  for (const [sx, sz] of clawDirs) {
    let prevR = 2;
    for (let i = 0; i <= 7; i += 1) {
      const t = i / 7;
      const curR = Math.round(2 + Math.sin(t * Math.PI * 0.72) * 3.8);
      const y = 13 + i;
      const rMin = Math.min(prevR, curR);
      const rMax = Math.max(prevR, curR);
      for (let r = rMin; r <= rMax; r += 1) {
        setV(g, cx + sx * r, y, cz + sz * r, i >= 6 ? PAL.brassSpec : PAL.brassBright, MAT_FORGED);
        // 阶梯拐角补正交邻格，确保严格 6-连通
        setV(g, cx + sx * r, y, cz + sz * Math.max(1, r - 1), PAL.brassMid, MAT_FORGED);
      }
      prevR = curR;
    }
  }

  // 2. 竖立多面打磨蜜金虫珀（中心 y = 23.5，rx = 7.4, ry = 10.2, rz = 5.4）
  const midY = 23.5;
  const rx = 7.4;
  const ry = 10.2;
  const rz = 5.4;

  for (let dy = -Math.ceil(ry); dy <= Math.ceil(ry); dy += 1) {
    for (let dx = -Math.ceil(rx); dx <= Math.ceil(rx); dx += 1) {
      for (let dz = -Math.ceil(rz); dz <= Math.ceil(rz); dz += 1) {
        const nx = dx / rx;
        const ny = dy / ry;
        const nz = dz / rz;
        // 多面宝石切割轮廓（八棱磨面感，非光滑圆蛋）
        const angXZ = Math.atan2(nz, nx);
        const facet = 1 + 0.07 * Math.cos(angXZ * 4) + 0.04 * Math.cos(ny * Math.PI * 3);
        const dist = (Math.pow(Math.abs(nx), 2.1) + Math.pow(Math.abs(ny), 2.1) + Math.pow(Math.abs(nz), 2.1)) / facet;
        if (dist > 1.0) continue;

        const py = midY + dy;

        // 判定是否属于虫珀内部实心分层雕刻的远古甲虫轮廓（位于虫珀正中偏前 dz = -1..+2）
        const inInsectZ = Math.abs(dz) <= 1.8;
        // 远古甲虫椭圆鞘翅腹部（dy = -4.5 .. +1.2）
        const inAbdomen = inInsectZ
          && ((dx / 2.8) * (dx / 2.8) + ((dy + 1.6) / 3.2) * ((dy + 1.6) / 3.2) <= 1.0);
        // 远古甲虫前胸背板（dy = +1.2 .. +3.6）
        const inThorax = inInsectZ
          && ((dx / 2.1) * (dx / 2.1) + ((dy - 2.3) / 1.5) * ((dy - 2.3) / 1.5) <= 1.0);
        // 头部与分叉小颚角（dy = +3.6 .. +5.8）
        const inHead = Math.abs(dz) <= 1.2 && Math.abs(dx) <= 1.3 && dy >= 3.4 && dy <= 4.7;
        const inMandible = Math.abs(dz) <= 0.8 && dy >= 4.7 && dy <= 6.2 && Math.abs(Math.abs(dx) - (1.1 + (dy - 4.7) * 0.45)) <= 0.6;
        // 三对伸展的细小甲虫足（对称左右伸出）
        const inLegs = Math.abs(dz) <= 0.9 && Math.abs(dx) >= 2.2 && Math.abs(dx) <= 4.6
          && (Math.abs(dy - (2.2 - (Math.abs(dx) - 2.2) * 0.4)) <= 0.55
            || Math.abs(dy - (0.0 - (Math.abs(dx) - 2.2) * 0.35)) <= 0.55
            || Math.abs(dy - (-2.2 - (Math.abs(dx) - 2.2) * 0.45)) <= 0.55);

        const isInsect = inAbdomen || inThorax || inHead || inMandible || inLegs;

        if (isInsect) {
          // 远古甲虫实心暗褐黑轮廓，鞘翅中央略带红褐反光脊线
          const isWingHighlight = inAbdomen && Math.abs(dx) <= 1.2 && dz >= 0;
          setV(g, cx + dx, py, cz + dz, isWingHighlight ? PAL.beetleWing : PAL.beetleDark, MAT_SOLID);
        } else if (dist < 0.52) {
          // 环绕甲虫的暖金透光内芯（emissive_rune，产生琥珀内透光纵深）
          setV(g, cx + dx, py, cz + dz, dist < 0.28 ? PAL.coreSun : PAL.coreGold, MAT_EMISSIVE);
        } else {
          // 外层多面打磨蜜金琥珀（translucent_crystal）
          const isFacetCrest = Math.abs(Math.sin(angXZ * 4)) < 0.16 && dist > 0.84;
          const col = isFacetCrest
            ? PAL.amberLight
            : (dy > 2 ? PAL.amberHoney : (dist > 0.88 ? PAL.amberCognac : PAL.amberHoney));
          setV(g, cx + dx, py, cz + dz, col, MAT_CRYSTAL);
        }
      }
    }
  }

  // 3. 绒布托台左侧微型黄铜放大镜（贴坐于绒布 y = 10..11，增加博物陈列故事感）
  const lx = cx - 12;
  const lz = cz + 5;
  for (let ox = -3; ox <= 3; ox += 1) {
    for (let oz = -3; oz <= 3; oz += 1) {
      const d = Math.hypot(ox, oz);
      if (d <= 3.1 && d >= 1.9) {
        setV(g, lx + ox, 10, lz + oz, PAL.brassBright, MAT_FORGED);
        setV(g, lx + ox, 11, lz + oz, PAL.brassSpec, MAT_FORGED);
      } else if (d < 1.9) {
        setV(g, lx + ox, 10, lz + oz, PAL.vitrineGlass, MAT_GLASS);
      }
    }
  }
  for (let h = 1; h <= 5; h += 1) {
    setV(g, lx + 2 + h * 0.6, 10, lz + 2 + h * 0.6, PAL.walnutWarm, MAT_SOLID);
    setV(g, lx + 2 + h * 0.6, 11, lz + 2 + h * 0.6, h === 5 ? PAL.brassBright : PAL.walnutDark, h === 5 ? MAT_FORGED : MAT_SOLID);
  }

  // 4. 绒布托台右侧微型原始蜜金原矿碎珀（y = 10..13）
  const rxP = cx + 11;
  const rzP = cz + 4;
  for (let y = 10; y <= 13; y += 1) {
    const r = 2.6 - (y - 10) * 0.6;
    for (let ox = -3; ox <= 3; ox += 1) {
      for (let oz = -3; oz <= 3; oz += 1) {
        if (Math.hypot(ox, oz) <= r) {
          setV(g, rxP + ox, y, rzP + oz, y >= 12 ? PAL.amberLight : PAL.amberCognac, MAT_CRYSTAL);
        }
      }
    }
  }
}

export function build(idOrCtx = {}, maybeCtx) {
  const entryId = typeof idOrCtx === 'string' && idOrCtx ? idOrCtx : DEFAULT_ID;
  const ctx = typeof idOrCtx === 'string' ? (maybeCtx || {}) : (idOrCtx || {});

  const g = _w7CraftPaint(grid(56, 46, 52, VS));
  const x0 = 7;
  const x1 = 49;
  const z0 = 9;
  const z1 = 43;
  const cx = Math.round((x0 + x1) * 0.5);
  const cz = Math.round((z0 + z1) * 0.5);

  // 1. 贴地胡桃木展示底座、黄铜包角、正面铭牌与深翠绒布托台（y = 0..10）
  buildWalnutPlinthAndVelvet(g, x0, x1, z0, z1);

  // 2. 胡桃木斜顶玻璃框展示罩（后高前低，内部 g.clear() 挖空）
  buildSlopedVitrineHood(g, x0, x1, z0, z1);

  // 3. 中央四爪黄铜托架、多面打磨蜜金虫珀（内雕远古甲虫）与陈列配件
  buildAmberSpecimenAndStand(g, cx, cz);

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

function _w7CraftPaint(g, defaultPreset = 'glaze') {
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

export const entryId = 'c8_art_insect_amber_display_case';
