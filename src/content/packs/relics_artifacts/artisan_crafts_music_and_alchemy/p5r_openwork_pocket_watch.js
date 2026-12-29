/**
 * @file src/content/packs/relics_artifacts/artisan_crafts_music_and_alchemy/p5r_openwork_pocket_watch.js
 * Phase 5 工匠珍品微体素精雕：镂空雕花怀表（c8_art_openwork_pocket_watch）
 * 纯硬质微体素精雕（VS = 1/128m），无水体/布料/植被。
 * 结构包含：贴地黑檀黄铜鹅颈表架（y=0 稳固着地）、立式敞盖镂空雕花金怀表（内腔经 g.clear() 镂空透视）、
 * 左侧敞开雕花表盖、表盘内交错咬合的红铜/黄金微型齿轮系、蓝钢指针、外圈珐琅刻度环与发光红宝石轴承，
 * 顶部配棱纹洋葱表冠、提环与垂落至底座的短节金怀表链及流苏挂坠，
 * 善用 forged_metal 与 emissive_rune，经 pruneFloatingVoxels({ policy: 'ground' }) 保证 6-连通稳固落地。
 */

import {
  MASTER,
  finish,
  grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export { MASTER };

const VS = 1 / 128; // 0.0078125m/体素
const DEFAULT_ID = 'c8_art_openwork_pocket_watch';

// 实际占位外包尺寸（米，构建后与实测边界严格对齐）
const SIZE_M = Object.freeze([0.3203, 0.3906, 0.1953]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: {
    tags: ['artisan_craft', 'pocket_watch', 'openwork', 'clockwork', 'horology', 'relic', 'portable'],
    mounts: [
      { kind: 'display', at: [0, 0, 0], rotation: [0, 0, 0, 1], sizeM: SIZE_M },
      { kind: 'surface', at: [0, 0, 0], rotation: [0, 0, 0, 1], sizeM: SIZE_M },
      { kind: 'cargo', at: [0, 0, 0], rotation: [0, 0, 0, 1], sizeM: SIZE_M },
    ],
  },
});

export const furnishingMeta = Object.freeze({
  category: 'artisan_craft',
  subcategory: 'openwork_pocket_watch',
  sizeM: SIZE_M,
  interactionSockets: [],
});

// 材质通道
const MAT_SOLID = 'brass';
const MAT_FORGED = 'forged_metal';
const MAT_EMISSIVE = 'emissive_rune';

// 20 阶黄金雕壳、红铜齿轮、烤蓝钢指针、白珐琅刻度、黑檀表座与红宝石轴承色板（全整数 RGB）
const PAL = Object.freeze({
  // 黄金表壳、表桥与表链（forged_metal）
  goldSpec: 0xfff3ba,
  goldBright: 0xf7d05c,
  goldMid: 0xd49d2a,
  goldDark: 0x946515,
  goldDeep: 0x593a0a,
  // 红铜微型齿轮系（forged_metal）
  roseSpec: 0xffbfa3,
  roseCopper: 0xd97652,
  roseDark: 0x96452b,
  // 烤蓝精钢指针与轴心（forged_metal）
  blueSteelHi: 0x6ba6ff,
  blueSteelMid: 0x2959b8,
  blueSteelDeep: 0x162e6b,
  silverPivot: 0xe2eaf5,
  // 红宝石轴承（emissive_rune）
  rubyCore: 0xff85a8,
  rubyBright: 0xff2957,
  rubyDeep: 0xa60f30,
  // 白珐琅刻度圈与黑檀底座
  enamelWhite: 0xf5f0e4,
  enamelCream: 0xd9cfb8,
  ebonyMid: 0x2b2321,
  ebonyDark: 0x171211,
  velvetCrimson: 0x5c1422,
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
 * 构建贴地黑檀黄铜鹅颈表架与下方月牙承托座（y = 0..49，稳固着地 y = 0）。
 */
function buildWatchDisplayStand(g, cx, cz) {
  // 1. 阶梯圆形黑檀黄铜滚边底座（y = 0..5）
  for (let y = 0; y <= 5; y += 1) {
    const rx = y <= 1 ? 16.5 : (y <= 3 ? 15.0 : 13.4);
    const rz = y <= 1 ? 12.8 : (y <= 3 ? 11.5 : 10.2);
    for (let dx = -Math.ceil(rx); dx <= Math.ceil(rx); dx += 1) {
      for (let dz = -Math.ceil(rz); dz <= Math.ceil(rz); dz += 1) {
        const u = (dx / rx) * (dx / rx) + (dz / rz) * (dz / rz);
        if (u > 1.0) continue;
        const isBrassTrim = (y === 2 || y === 5) && u > 0.78;
        const isVelvet = y === 5 && u <= 0.62;
        if (isBrassTrim) {
          setV(g, cx + dx, y, cz + dz, y === 5 ? PAL.goldBright : PAL.goldMid, MAT_FORGED);
        } else if (isVelvet) {
          setV(g, cx + dx, y, cz + dz, PAL.velvetCrimson, 'fabric');
        } else {
          setV(g, cx + dx, y, cz + dz, y === 0 ? PAL.ebonyDark : PAL.ebonyMid, 'timber');
        }
      }
    }
  }

  // 2. 中央低矮月牙黄铜托杯（y = 5..10，轻托怀表底缘保证双重 6-连通）
  for (let y = 5; y <= 10; y += 1) {
    const hw = y <= 7 ? 3 : 5;
    for (let dx = -hw; dx <= hw; dx += 1) {
      if (y >= 9 && Math.abs(dx) < 2) continue;
      for (let dz = -2; dz <= 2; dz += 1) {
        if (Math.abs(dz) === 2 && Math.abs(dx) === hw) continue;
        setV(g, cx + dx, y, cz + dz, y >= 9 ? PAL.goldSpec : PAL.goldMid, MAT_FORGED);
      }
    }
  }

  // 3. 后置弧形黄铜鹅颈挂臂（自底座后方 cz - 8 优雅升起至 y = 48 并前弯挂钩至 cz）
  const armSteps = 60;
  let prevY = 4;
  let prevZ = cz - 8;
  for (let i = 0; i <= armSteps; i += 1) {
    const t = i / armSteps;
    let py;
    let pz;
    if (t < 0.78) {
      const st = t / 0.78;
      py = Math.round(4 + st * 44);
      pz = Math.round(cz - 8 - Math.sin(st * Math.PI) * 2.5);
    } else {
      const ht = (t - 0.78) / 0.22;
      py = Math.round(48 + Math.sin(ht * Math.PI) * 2.4 - ht * 2.5);
      pz = Math.round(cz - 8 + ht * 8.5);
    }
    const yMin = Math.min(prevY, py);
    const yMax = Math.max(prevY, py);
    const zMin = Math.min(prevZ, pz);
    const zMax = Math.max(prevZ, pz);
    for (let y = yMin; y <= yMax; y += 1) {
      for (let z = zMin; z <= zMax; z += 1) {
        for (let ox = -1; ox <= 1; ox += 1) {
          const isBead = (y === 14 || y === 32) && Math.abs(ox) <= 1;
          setV(g, cx + ox, y, z, isBead || ox === 0 ? PAL.goldBright : PAL.goldDark, MAT_FORGED);
        }
      }
    }
    prevY = py;
    prevZ = pz;
  }
}

/**
 * 在表盘内腔雕刻单个微型咬合齿轮（黄金或红铜，带轮齿、轮辐与发光红宝石中心轴承）。
 */
function sculptWatchGear(g, gx, gy, gz, radius, teeth, colorMain, colorSpec, hasRuby) {
  for (let dx = -Math.ceil(radius + 1); dx <= Math.ceil(radius + 1); dx += 1) {
    for (let dy = -Math.ceil(radius + 1); dy <= Math.ceil(radius + 1); dy += 1) {
      const d = Math.hypot(dx, dy);
      const ang = Math.atan2(dy, dx);
      const tooth = Math.sin(ang * teeth) > 0.2 ? 0.85 : 0;
      const maxR = radius + tooth;
      if (d > maxR) continue;

      // 镂空十字轮辐
      const isSpoke = Math.abs(dx) <= 0.8 || Math.abs(dy) <= 0.8;
      if (d > 1.8 && d < radius - 1.3 && !isSpoke) continue;

      if (hasRuby && d <= 1.3) {
        const col = d <= 0.6 ? PAL.rubyCore : PAL.rubyBright;
        setV(g, gx + dx, gy + dy, gz, col, MAT_EMISSIVE);
        setV(g, gx + dx, gy + dy, gz + 1, PAL.rubyBright, MAT_EMISSIVE);
      } else {
        const col = d > radius - 0.35 ? colorSpec : colorMain;
        setV(g, gx + dx, gy + dy, gz, col, MAT_FORGED);
      }
    }
  }
}

/**
 * 构建立式镂空雕花金怀表主壳、敞开雕花表盖、洋葱表冠与短节怀表链（中心 cx, cy = 24, cz）。
 */
function buildOpenworkPocketWatch(g, cx, cy, cz) {
  const outerR = 14.5;
  const innerR = 10.6;

  // 1. 黄金雕花外圈表壳（沿 Z 厚 7 体素：cz - 3 .. cz + 3，内腔用 g.clear() 镂空）
  for (let dx = -15; dx <= 15; dx += 1) {
    for (let dy = -15; dy <= 15; dy += 1) {
      const d = Math.hypot(dx, dy);
      if (d > outerR) continue;
      const ang = Math.atan2(dy, dx);
      const coinEdge = Math.sin(ang * 24) > 0.2;

      for (let dz = -3; dz <= 3; dz += 1) {
        if (d < innerR) {
          // 明确用 g.clear() 挖空怀表中央透视镂空腔
          clearV(g, cx + dx, cy + dy, cz + dz);
          continue;
        }
        // 阶梯弧面表圈
        if (Math.abs(dz) === 3 && (d > outerR - 1.2 || d < innerR + 0.8)) continue;

        // 正面外圈白珐琅刻度环（d = 10.8..13.2, dz = 2）
        const isEnamelRing = dz === 2 && d >= innerR + 0.3 && d <= outerR - 1.4;
        const isHourMark = isEnamelRing && Math.abs(Math.sin(ang * 6)) < 0.12 && d >= innerR + 0.8;
        const isCardinalMark = isEnamelRing && (Math.abs(dx) <= 0.7 || Math.abs(dy) <= 0.7);

        if (isCardinalMark) {
          setV(g, cx + dx, cy + dy, cz + dz, PAL.blueSteelMid, MAT_FORGED);
        } else if (isHourMark) {
          setV(g, cx + dx, cy + dy, cz + dz, PAL.goldDark, MAT_FORGED);
        } else if (isEnamelRing) {
          setV(g, cx + dx, cy + dy, cz + dz, d > 12.2 ? PAL.enamelCream : PAL.enamelWhite, 'glaze');
        } else if (d > outerR - 1.0) {
          setV(g, cx + dx, cy + dy, cz + dz, coinEdge ? PAL.goldSpec : PAL.goldMid, MAT_FORGED);
        } else {
          setV(g, cx + dx, cy + dy, cz + dz, Math.abs(dz) >= 2 ? PAL.goldBright : PAL.goldDark, MAT_FORGED);
        }
      }
    }
  }

  // 2. 镂空雕花金色机芯表桥（横贯与竖贯十字雕桥，位于 dz = -1..0，稳固承托所有齿轮轴心）
  for (let dx = -11; dx <= 11; dx += 1) {
    const waveY = Math.round(Math.sin((dx / 11) * Math.PI) * 2.2);
    for (let oy = -1; oy <= 1; oy += 1) {
      if (Math.abs(dx) > 3 && Math.abs(oy) === 1 && (Math.abs(dx) & 1) === 1) continue;
      setV(g, cx + dx, cy + waveY + oy, cz - 1, oy === 0 ? PAL.goldBright : PAL.goldDark, MAT_FORGED);
      setV(g, cx + dx, cy - waveY + oy, cz - 2, oy === 0 ? PAL.goldMid : PAL.goldDeep, MAT_FORGED);
    }
  }
  for (let dy = -11; dy <= 11; dy += 1) {
    setV(g, cx, cy + dy, cz - 1, PAL.goldBright, MAT_FORGED);
    setV(g, cx - 1, cy + dy, cz - 1, PAL.goldMid, MAT_FORGED);
    setV(g, cx + 1, cy + dy, cz - 2, PAL.goldDark, MAT_FORGED);
  }

  // 3. 四枚交错咬合的红铜/黄金微型齿轮系 + 发光红宝石轴承
  // 发条大金轮（左上）
  sculptWatchGear(g, cx - 5, cy + 4, cz, 4.6, 10, PAL.goldBright, PAL.goldSpec, true);
  // 中央红铜主传力轮（正中）
  sculptWatchGear(g, cx, cy, cz + 1, 4.2, 10, PAL.roseCopper, PAL.roseSpec, true);
  // 右下黄金擒纵轮
  sculptWatchGear(g, cx + 5, cy - 3, cz, 4.0, 9, PAL.goldMid, PAL.goldSpec, true);
  // 左下红铜摆轮
  sculptWatchGear(g, cx - 4, cy - 5, cz, 3.6, 8, PAL.roseCopper, PAL.roseSpec, true);
  // 右上红宝石避震桥钉
  setV(g, cx + 5, cy + 5, cz, PAL.rubyBright, MAT_EMISSIVE);
  setV(g, cx + 5, cy + 5, cz - 1, PAL.goldBright, MAT_FORGED);
  for (let k = 1; k <= 5; k += 1) {
    setV(g, cx + k, cy + k, cz - 1, PAL.goldMid, MAT_FORGED);
  }

  // 4. 烤蓝精钢宝玑时针与分针（dz = +2..+3，清晰可读 10:10 经典制表展示时刻）
  // 时针（指向 10 点钟方向：角度 150 度，长 7 体素）
  for (let i = -2; i <= 7; i += 1) {
    const hx = cx + Math.cos((150 * Math.PI) / 180) * i;
    const hy = cy + Math.sin((150 * Math.PI) / 180) * i;
    setV(g, hx, hy, cz + 2, i >= 5 ? PAL.blueSteelHi : PAL.blueSteelMid, MAT_FORGED);
    setV(g, hx, hy + 1, cz + 2, PAL.blueSteelDeep, MAT_FORGED);
  }
  // 分针（指向 2 点钟方向：角度 30 度，长 10.5 体素）
  for (let i = -2; i <= 11; i += 1) {
    const mx = cx + Math.cos((30 * Math.PI) / 180) * i;
    const my = cy + Math.sin((30 * Math.PI) / 180) * i;
    setV(g, mx, my, cz + 3, i >= 8 ? PAL.blueSteelHi : PAL.blueSteelMid, MAT_FORGED);
  }
  // 中心精钢针轴与红宝石帽
  setV(g, cx, cy, cz + 2, PAL.silverPivot, MAT_FORGED);
  setV(g, cx, cy, cz + 3, PAL.rubyCore, MAT_EMISSIVE);

  // 5. 顶部棱纹洋葱表冠与椭圆提环（y = 39..46，套入鹅颈挂钩）
  // 表颈与棱纹洋葱表冠（y = 39..43）
  for (let y = 39; y <= 43; y += 1) {
    const r = y === 39 ? 2.4 : (y === 41 ? 3.5 : (y === 42 ? 3.2 : 2.1));
    for (let dx = -4; dx <= 4; dx += 1) {
      for (let dz = -4; dz <= 4; dz += 1) {
        const d = Math.hypot(dx, dz);
        if (d > r) continue;
        const rib = (Math.round(Math.atan2(dz, dx) * 4) & 1) === 0;
        setV(g, cx + dx, y, cz + dz, rib ? PAL.goldSpec : PAL.goldMid, MAT_FORGED);
      }
    }
  }
  // 顶部椭圆表弓提环（y = 41..47，与鹅颈挂钩稳固扣合）
  for (let a = 0; a < 48; a += 1) {
    const rad = (a / 48) * Math.PI * 2;
    const bx = cx + Math.cos(rad) * 4.4;
    const by = 43.5 + Math.sin(rad) * 3.4;
    if (by < 41.5) continue;
    setV(g, bx, by, cz, PAL.goldSpec, MAT_FORGED);
    setV(g, bx, by, cz + 1, PAL.goldBright, MAT_FORGED);
  }

  // 6. 左侧敞开雕花猎表表盖（自左缘铰链 cx - 14 向左前方 ~120 度敞开，带镂空花窗）
  const hingeX = cx - 14;
  // 铰链轴
  for (let dy = -3; dy <= 3; dy += 1) {
    setV(g, hingeX, cy + dy, cz + 1, PAL.goldSpec, MAT_FORGED);
    setV(g, hingeX - 1, cy + dy, cz + 2, PAL.goldMid, MAT_FORGED);
  }
  // 敞开镂空雕花表盖圆盘（沿向量 (-0.68, 0, +0.73) 展开）
  const lidCenterX = hingeX - 9.0;
  const lidCenterZ = cz + 10.2;
  for (let u = -13; u <= 13; u += 1) {
    for (let v = -13; v <= 13; v += 1) {
      const d = Math.hypot(u, v);
      if (d > 13.0) continue;
      // 表盖中央镂空雕花透窗（保留外缘与十字卷草肋）
      const ang = Math.atan2(v, u);
      const isScrollwork = Math.abs(Math.sin(ang * 4)) < 0.22 || Math.abs(d - 6.5) < 1.1;
      if (d < 10.2 && d > 2.4 && !isScrollwork) continue;

      const px = lidCenterX + u * 0.68;
      const pz = lidCenterZ - u * 0.73;
      const py = cy + v;

      const isRim = d > 11.4;
      const isCenterRuby = d <= 1.8;
      const col = isCenterRuby ? PAL.rubyBright : (isRim ? PAL.goldSpec : PAL.goldBright);
      const mat = isCenterRuby ? MAT_EMISSIVE : MAT_FORGED;
      setV(g, px, py, pz, col, mat);
      setV(g, px - 0.7, py, pz - 0.7, PAL.goldDark, MAT_FORGED);
    }
  }

  // 7. 短节黄金怀表链（自顶部提环右侧垂落至底座右侧黑檀台面，末尾配红宝石金流苏坠）
  const chainSteps = 56;
  let cPrevX = cx + 4;
  let cPrevY = 44;
  let cPrevZ = cz;
  for (let i = 0; i <= chainSteps; i += 1) {
    const t = i / chainSteps;
    // 沿怀表右侧自然垂挂并优雅落至底座台面 y = 6
    const px = Math.round(cx + 4 + Math.sin(t * Math.PI * 0.85) * 14.5 + t * 5.0);
    const py = Math.round(44 - Math.pow(t, 1.05) * 38.5);
    const pz = Math.round(cz + Math.sin(t * Math.PI) * 5.2);

    // 步进插值保证每节锁链严格 6-连通
    const xMin = Math.min(cPrevX, px), xMax = Math.max(cPrevX, px);
    const yMin = Math.min(cPrevY, py), yMax = Math.max(cPrevY, py);
    const zMin = Math.min(cPrevZ, pz), zMax = Math.max(cPrevZ, pz);
    const isLinkJoint = (i % 4 === 0);
    for (let x = xMin; x <= xMax; x += 1) {
      for (let y = yMin; y <= yMax; y += 1) {
        for (let z = zMin; z <= zMax; z += 1) {
          setV(g, x, y, z, isLinkJoint ? PAL.goldSpec : PAL.goldMid, MAT_FORGED);
        }
      }
    }
    if (isLinkJoint) {
      setV(g, px + 1, py, pz, PAL.goldBright, MAT_FORGED);
    }
    cPrevX = px; cPrevY = py; cPrevZ = pz;
  }
  // 链尾贴坐于底座右侧的雕花金表坠（带红宝石心）
  for (let ox = -2; ox <= 2; ox += 1) {
    for (let oz = -2; oz <= 2; oz += 1) {
      if (Math.hypot(ox, oz) > 2.2) continue;
      const isGem = ox === 0 && oz === 0;
      setV(g, cPrevX + ox, 6, cPrevZ + oz, isGem ? PAL.rubyCore : PAL.goldBright, isGem ? MAT_EMISSIVE : MAT_FORGED);
      setV(g, cPrevX + ox, 5, cPrevZ + oz, PAL.goldDark, MAT_FORGED);
    }
  }
}

export function build(idOrCtx = {}, maybeCtx) {
  const entryId = typeof idOrCtx === 'string' && idOrCtx ? idOrCtx : DEFAULT_ID;
  const ctx = typeof idOrCtx === 'string' ? (maybeCtx || {}) : (idOrCtx || {});

  const g = _w7CraftPaint(grid(62, 54, 44, VS));
  const cx = 33;
  const cy = 24;
  const cz = 18;

  // 1. 贴地黑檀黄铜鹅颈表架与月牙托杯（y = 0..49）
  buildWatchDisplayStand(g, cx, cz);

  // 2. 立式敞盖镂空金怀表、微型红铜/黄金齿轮系、蓝钢指针、红宝石轴承与短节表链
  buildOpenworkPocketWatch(g, cx, cy, cz);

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
  g.materialKeys = ['brass'];
  g._matIndexByKey = new Map([['brass', 1]]);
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

export const entryId = 'c8_art_openwork_pocket_watch';
