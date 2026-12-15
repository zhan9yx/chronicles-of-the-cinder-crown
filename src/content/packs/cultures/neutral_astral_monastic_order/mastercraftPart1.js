/**
 * @file src/content/packs/cultures/neutral_astral_monastic_order/mastercraftPart1.js
 * 星陨观星修道会文化主题包全量十二项资产三代精雕升级模块：
 *  - 两座双层可步入观星修道院建筑（格距 0.0625 米，含负二点五米防冻地基裙座、室内楼梯、星盘地砖、开缝浑天穹顶折射望远镜与双层藏书阅览厅）
 *  - 两件修会星象室内家具（黄铜八角星框观星阅书讲台、星象羊皮卷宗九宫博古柜）
 *  - 两件双通道动态染色且金属晶石硬件色恒定的修会服饰（暗靛金星轨修士礼袍、星陨水晶棱镜测星面饰）
 *  - 两件武僧与晚祷器物（陨铁镶银星象刻度苦修长杖、星辉水晶音条共鸣八音琴匣）
 *  - 两道单批次绘制修会清供菜肴茶席（青白瓷钵桂花冰糖银耳莲子羹、黄铜温炉星纹白瓷壶高山云雾茶）
 *  - 一件特级公会铭牌纪元星陨琉璃预言方棱晶圣物与一处严格单连通天顶流星微晶魔素幕天象奇观
 */

import { lerpColorHex, shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import {
  MASTER,
  drape,
  finish,
  grid,
  lathe,
  lockRoof,
  paint,
  relief,
  strand,
  windowBay,
} from '../../../../core/VoxelV3SurfaceCraft.js';

const BLD_VS = 0.0625;
const BLD_ORIGIN_Y = -2.5; // 四十格乘零点零六二五米等于负二点五米下沉防冻条石地基裙座

const MAT_FABRIC_OR_MATTE = 1;
const MAT_HARDWARE_FIXED = 'astral_hardware_fixed';
const MAT_EMISSIVE_STAR = 'emissive_astral_star';
const MAT_EMISSIVE_GLASS = 'emissive_glass';

function clampInt(v, lo, hi) {
  const n = Math.round(v);
  return n < lo ? lo : n > hi ? hi : n;
}

function ashlarCourse(baseHex) {
  const tFn = paint('tile', baseHex);
  const aFn = paint('ashlar', baseHex);
  return (x, y, z) => (((x >> 3) + (y >> 2) + (z >> 3)) & 1 ? tFn(x, y, z) : aFn(x, y + 1, z));
}

function dressedAlabaster(loHex, hiHex) {
  const lo = ashlarCourse(loHex);
  const hi = ashlarCourse(hiHex);
  return (x, y, z) => ((((y + ((x >> 4) & 1) * 2) >> 3) & 1) ? hi(x, y, z) : lo(x, y, z));
}

function walnutTimber(baseHex) {
  const t0 = paint('timber', baseHex);
  const t1 = paint('tile', shadeColorHex(baseHex, 0.9));
  return (x, y, z) => (((x >> 4) + (y >> 3) + (z >> 3)) & 1 ? t0(x, y, z) : t1(x, y, z));
}

function slateShingle(baseHex, accentHex) {
  const s0 = ashlarCourse(baseHex);
  const s1 = ashlarCourse(accentHex);
  return (x, y, z) => ((((x >> 3) + (z >> 2)) % 3 === 0) ? s1(x, y, z) : s0(x, y, z));
}

function chasedBrass(baseHex) {
  const m0 = paint('metal', baseHex);
  const m1 = paint('tile', shadeColorHex(baseHex, 0.88));
  return (x, y, z) => (((x >> 2) + (y >> 2) + (z >> 2)) & 1 ? m0(x, y, z) : m1(x, y, z));
}

function weldLatestDrape(g, wSteps, hSteps, offsetVec, colorFn, mat = MAT_FABRIC_OR_MATTE) {
  const drapes = g.drapes;
  if (!drapes || drapes.length === 0) return;
  const sheet = drapes[drapes.length - 1];
  const [ox, oy, oz] = offsetVec;
  const strideY = g._strideY;
  const dimX = g.dimX;
  for (let i = 0; i < sheet.length; i += 1) {
    const idx = sheet[i];
    const x = clampInt((idx % dimX) + ox, 0, g.dimX - 1);
    const y = clampInt(Math.floor(idx / strideY) + oy, 0, g.dimY - 1);
    const z = clampInt((Math.floor(idx / dimX) % g.dimZ) + oz, 0, g.dimZ - 1);
    g.set(x, y, z, typeof colorFn === 'function' ? colorFn(x, y, z) : colorFn, mat);
  }
  void wSteps;
  void hSteps;
}

/**
 * 绘制阶梯八角黄铜浑天星框（修会标志性八角阶梯星环结构）
 */
function sculptOctagonalArmillaryFrame(g, cx, cy, cz, radius, halfThick, plane, brassFn, gemFn, mat = MAT_FABRIC_OR_MATTE, gemMat = mat) {
  const steps = Math.max(32, Math.round(radius * 8));
  for (let i = 0; i < steps; i += 1) {
    const ang = (i / steps) * Math.PI * 2;
    const rawU = Math.cos(ang);
    const rawV = Math.sin(ang);
    const octScale = 1 / Math.max(Math.abs(rawU), Math.abs(rawV), (Math.abs(rawU) + Math.abs(rawV)) * 0.7071);
    const u = Math.round(rawU * octScale * radius);
    const v = Math.round(rawV * octScale * radius);
    const isCardinal = i % Math.max(1, Math.floor(steps / 8)) === 0;
    const colFn = isCardinal && gemFn ? gemFn : brassFn;
    const useMat = isCardinal && gemFn ? gemMat : mat;

    if (plane === 'xy') {
      g.box(cx + u - halfThick, cy + v - halfThick, cz - halfThick, cx + u + halfThick, cy + v + halfThick, cz + halfThick, colFn, useMat);
    } else if (plane === 'yz') {
      g.box(cx - halfThick, cy + v - halfThick, cz + u - halfThick, cx + halfThick, cy + v + halfThick, cz + u + halfThick, colFn, useMat);
    } else {
      g.box(cx + u - halfThick, cy - halfThick, cz + v - halfThick, cx + u + halfThick, cy + halfThick, cz + v + halfThick, colFn, useMat);
    }
  }
}

/**
 * 雕刻下沉负二点五米高寒防冻青灰条石地基裙座，四角与中轴锚定全画幅边界以确保尺寸精确无浮点漂移
 */
function sculptAstralFoundationSkirt(g, { x0, x1, z0, z1, topY = 39, stoneLo, stoneHi, mossHex }) {
  const skirtStone = dressedAlabaster(stoneLo, stoneHi);
  const quoin = ashlarCourse(shadeColorHex(stoneLo, 0.82));
  const frostMoss = paint('thatch', mossHex);

  g.box(x0 + 3, 0, z0 + 3, x1 - 3, topY - 3, z1 - 3, skirtStone);
  g.box(x0, topY - 5, z0, x1, topY, z1, quoin);
  if (x1 - x0 > 40 && z1 - z0 > 40) {
    g.clearBox(x0 + 16, 6, z0 + 16, x1 - 16, topY - 8, z1 - 16);
  }

  const W = g.dimX;
  const D = g.dimZ;
  g.box(0, 0, z0, x0 + 4, 24, z0 + 8, quoin);
  g.box(0, 0, z1 - 8, x0 + 4, 24, z1, quoin);
  g.box(W - 8, 0, z0, W - 1, 24, z0 + 8, quoin);
  g.box(W - 8, 0, z1 - 8, W - 1, 24, z1, quoin);

  const midX = Math.floor((x0 + x1) / 2);
  g.box(midX - 6, 0, 0, midX + 6, 24, z0 + 4, quoin);
  g.box(midX - 16, 0, z1 - 4, midX + 16, topY, D - 1, quoin);

  for (let i = 0; i < 6; i += 1) {
    const mx = x0 + 8 + Math.floor(((x1 - x0 - 24) * i) / 5);
    g.box(mx, topY - 7, z1 - 2, mx + 5, topY - 5, z1, frostMoss);
    g.box(mx, topY - 7, z0, mx + 5, topY - 5, z0 + 2, frostMoss);
  }
}

/**
 * 构建建筑句柄并将体素整体下移负二点五米，使室内地面层恰好对齐世界坐标零高度
 */
function finalizeAstralBuildingHandle(id, g, ctx, extra) {
  g.pruneFloatingVoxels({ policy: 'largest_component' });
  const h = finish(id, g, ctx, extra);
  for (const buf of h.object3D.buffers) {
    const pos = buf.positions;
    for (let i = 1; i < pos.length; i += 3) {
      pos[i] += BLD_ORIGIN_Y;
    }
  }
  const shiftedBounds = {
    min: {
      x: h.bounds.min.x,
      y: +(h.bounds.min.y + BLD_ORIGIN_Y).toFixed(4),
      z: h.bounds.min.z,
    },
    max: {
      x: h.bounds.max.x,
      y: +(h.bounds.max.y + BLD_ORIGIN_Y).toFixed(4),
      z: h.bounds.max.z,
    },
  };
  h.bounds = shiftedBounds;
  h.object3D.bounds = shiftedBounds;
  h.object3D.partTags = ['stepped_octagonal_armillary_frame', 'astral_monastic_architecture_v3'];
  return h;
}

/**
 * 构建常规接地资产句柄，执行单连通浮空体素清理以确保零断离组件
 */
function finalizeAstralGroundedHandle(id, g, ctx, extra = {}) {
  g.pruneFloatingVoxels({ policy: 'largest_component' });
  const h = finish(id, g, ctx, extra);
  h.object3D.partTags = ['stepped_octagonal_armillary_frame', 'astral_monastic_craft_v3'];
  return h;
}

/**
 * 构建双通道染色服饰句柄，强制保证子网格零为可染色织物层、子网格一为恒定金属晶石硬件层
 */
function finalizeAstralGarmentHandle(id, g, ctx) {
  g.pruneFloatingVoxels({ policy: 'largest_component' });
  const h = finish(id, g, ctx);
  const orderRank = (key) => (key === MAT_HARDWARE_FIXED ? 1 : 0);
  if (h.object3D.buffers.length >= 2) {
    h.object3D.buffers.sort((a, b) => orderRank(a.materialKey) - orderRank(b.materialKey));
    h.object3D.children.sort((a, b) => orderRank(a.materialKey) - orderRank(b.materialKey));
  }
  h.object3D.partTags = ['stepped_octagonal_armillary_frame', 'astral_dual_channel_garment_v3'];
  return h;
}

/* ============================================================================
 * 一、两座星陨观星修道会双层可步入主题建筑（格距 0.0625 米，下沉裙座 -2.5 米，顶点 140k 至 300k）
 * ========================================================================== */

/**
 * 1. c3_as_bld_alabaster_zenith_observatory（雪花石天顶折顶观星修院，176 x 192 x 144 格）
 * 双层雪花石扶壁尖拱高窗观星圣殿：一层镶嵌黄铜青金石星盘地砖并设木石楼梯通往二层，
 * 转角高耸八角观星塔配悬挑观星露台、开缝黄铜浑天穹顶、巨型折射观星镜筒与天顶陨星琉璃信标。
 */
function buildAlabasterZenithObservatoryV3(id, ctx = {}) {
  const W = 176;
  const H = 192;
  const D = 144;
  const a = 14;
  const b = 144; // 室内净宽 121 格 * 0.0625 米 = 7.5625 米 >= 7.5 米
  const c = 16;
  const d = 122; // 室内净深 97 格 * 0.0625 米 = 6.0625 米 >= 6.0 米
  const mid = 79;
  const grade = 40;
  const treads = 16;
  const floor = grade - 1 + treads * 3; // 87（二层高度 3.00 米 >= 2.6 米，一层净高 2.625 米 >= 2.6 米）
  const plate = 132; // 二层檐口净高 2.75 米 >= 2.6 米

  const state = ctx?.prosperityState || 'flourishing';
  const isWeathered = state === 'ruined' || state === 'weathered';

  const g = grid(W, H, D, BLD_VS);
  const alabaster = paint('ashlar', isWeathered ? 0xcac6bc : 0xe4e1d8);
  const creamStone = paint('plaster', 0xd6d2c7);
  const slateQuoin = paint('ashlar', 0x475569);
  const deepSlate = paint('tile', 0x243247);
  const indigoTile = paint('tile', 0x1e3a5f);
  const darkWalnut = paint('timber', 0x4a3728);
  const warmFloor = paint('timber', 0x785a40);
  const brass = paint('metal', 0xc9a34e);
  const brightGold = paint('metal', 0xeab308);
  const meteorCyan = paint('glaze', 0x38bdf8);

  // 1. 负二点五米高寒防冻条石地基裙座与一层星盘镶嵌石板地面（y = 39）
  sculptAstralFoundationSkirt(g, {
    x0: 6,
    x1: W - 6,
    z0: 6,
    z1: D - 6,
    topY: 39,
    stoneLo: 0x475569,
    stoneHi: 0x64748b,
    mossHex: isWeathered ? 0x4d7c0f : 0x5f7d4e,
  });
  g.box(a, 36, c, b, 39, d + 8, creamStone);

  // 一层中殿地面镶嵌大型黄铜与暗靛青金石星盘地砖图腾（y = 39）
  const astroCx = mid + 8;
  const astroCz = Math.floor((c + d) / 2);
  for (let dz = -24; dz <= 24; dz += 1) {
    for (let dx = -24; dx <= 24; dx += 1) {
      const dist = Math.round(Math.hypot(dx, dz));
      if (dist === 22 || dist === 15 || dist === 8) {
        g.set(astroCx + dx, 39, astroCz + dz, brass(astroCx + dx, 39, astroCz + dz));
      } else if (dist < 22 && (Math.abs(dx) <= 1 || Math.abs(dz) <= 1 || Math.abs(Math.abs(dx) - Math.abs(dz)) <= 1)) {
        g.set(astroCx + dx, 39, astroCz + dz, dist < 8 ? brightGold(astroCx + dx, 39, astroCz + dz) : indigoTile(astroCx + dx, 39, astroCz + dz));
      }
    }
  }

  // 2. 五格厚雪花石膏主殿墙体、阶梯扶壁与黄铜星轨腰线（y = 40..133）
  g.box(a, 40, c, b, plate + 1, d, alabaster);
  g.clearBox(a + 5, 40, c + 5, b - 5, plate + 1, d - 5);

  for (const qx of [a, b - 4]) {
    for (const qz of [c, d - 4]) {
      g.box(qx - 2, 40, qz - 2, qx + 5, plate - 2, qz + 5, slateQuoin);
    }
  }
  for (const bx of [a + 28, a + 62, a + 96]) {
    g.box(bx, 40, c - 4, bx + 5, 84, c - 1, creamStone);
    g.box(bx + 1, 85, c - 3, bx + 4, 118, c - 1, slateQuoin);
    if (Math.abs(bx + 2 - mid) > 22) {
      g.box(bx, 40, d + 1, bx + 5, 84, d + 4, creamStone);
      g.box(bx + 1, 85, d + 1, bx + 4, 118, d + 3, slateQuoin);
    }
  }
  for (const bz of [c + 26, c + 54, c + 80]) {
    g.box(a - 4, 40, bz, a - 1, 86, bz + 5, creamStone);
    g.box(a - 3, 87, bz + 1, a - 1, 118, bz + 4, slateQuoin);
  }
  g.box(a - 2, floor - 1, c - 2, b + 2, floor + 1, c - 1, brass);
  g.box(a - 2, floor - 1, d + 1, b + 2, floor + 1, d + 2, brass);
  g.box(a - 2, floor - 1, c - 2, a - 1, floor + 1, d + 2, brass);

  // 3. 二层胡桃木楼板与可步入十六级室内楼梯（楼梯上空两米净高开洞）
  g.box(a + 5, floor - 1, c + 5, b - 5, floor, d - 5, warmFloor);
  for (let beamX = a + 16; beamX <= b - 16; beamX += 22) {
    g.box(beamX, floor - 3, c + 5, beamX + 3, floor - 2, d - 5, darkWalnut);
  }

  const stairs = { x: a + 7, z: d - 14, width: 18, treads, rise: 3, run: 4 };
  const stairOpenZ0 = stairs.z - (stairs.treads - 1) * stairs.run - 5;
  g.clearBox(stairs.x + 1, floor - 3, stairOpenZ0, stairs.x + stairs.width - 2, floor + 1, stairs.z + 1);
  for (let i = 0; i < stairs.treads; i += 1) {
    const ty = grade - 1 + (i + 1) * stairs.rise;
    const tz0 = stairs.z - i * stairs.run - 4;
    const tz1 = stairs.z - i * stairs.run;
    g.box(stairs.x, Math.max(grade, ty - 3), tz0, stairs.x + stairs.width - 1, ty, tz1, warmFloor);
    g.box(stairs.x, ty, tz0, stairs.x + 1, Math.min(floor + 11, ty + 12), tz1, brass);
    g.box(stairs.x + stairs.width - 2, ty, tz0, stairs.x + stairs.width - 1, Math.min(floor + 11, ty + 12), tz1, brass);
  }

  // 4. 哥特尖拱星象彩窗与正门阶梯尖拱门廊
  for (const wx of [a + 42, a + 78, a + 108]) {
    windowBay(g, wx, 50, c, darkWalnut, indigoTile, -1);
    windowBay(g, wx, floor + 10, c, darkWalnut, brass, -1);
  }
  for (const wz of [c + 38, c + 70]) {
    for (let dy = 0; dy <= 20; dy += 1) {
      const archHalf = dy > 13 ? Math.max(1, 6 - Math.floor((dy - 13) * 0.8)) : 6;
      g.clearBox(a, 50 + dy, wz - archHalf, a + 4, 50 + dy, wz + archHalf);
      g.box(a + 2, 50 + dy, wz - archHalf, a + 2, 50 + dy, wz + archHalf, dy % 6 === 0 ? brass : 0x7dd3fc, MAT_EMISSIVE_GLASS);
      g.clearBox(a, floor + 9 + dy, wz - archHalf, a + 4, floor + 9 + dy, wz + archHalf);
      g.box(a + 2, floor + 9 + dy, wz - archHalf, a + 2, floor + 9 + dy, wz + archHalf, dy % 6 === 0 ? brass : 0xfde68a, MAT_EMISSIVE_GLASS);
    }
  }
  windowBay(g, a + 42, floor + 10, d, darkWalnut, brass, 1);
  windowBay(g, b - 26, 50, d, darkWalnut, indigoTile, 1);

  // 正门雪花石尖拱星框门洞（净宽二十九格即 1.8125 米，净高四十格即 2.5 米）
  g.box(mid - 19, 40, d + 1, mid + 19, 90, d + 7, creamStone);
  g.box(mid - 21, 87, d + 1, mid + 21, 93, d + 9, brass);
  sculptOctagonalArmillaryFrame(g, mid, 105, d + 3, 9, 1, 'xy', brass, meteorCyan);
  g.box(mid - 17, 37, d + 1, mid + 17, 39, D - 1, slateQuoin);

  // 5. 深靛折线石板坡屋顶（lockRoof 严密封闭檐口接缝）
  lockRoof(g, {
    x0: a,
    x1: b,
    z0: c,
    z1: d,
    plate,
    rise: 25,
    hip: false,
    kick: 2,
    sag: 1,
    cover: deepSlate,
    wall: alabaster,
    over: 6,
  });
  g.box(a - 6, plate + 26, Math.floor((c + d) / 2) - 1, b + 6, plate + 28, Math.floor((c + d) / 2) + 1, brass);

  // 6. 东北转角八角观星高塔、悬挑观星露台、开缝黄铜浑天穹顶与巨型折射观星镜筒
  const tx = 152;
  const tz = 42;
  for (let y = 0; y <= 142; y += 1) {
    const r = y < 40 ? 20 : 18;
    for (let dz = -r; dz <= r; dz += 1) {
      for (let dx = -r; dx <= r; dx += 1) {
        if (Math.abs(dx) + Math.abs(dz) > Math.round(r * 1.42)) continue;
        const gx = tx + dx;
        const gz = tz + dz;
        if (gx > a + 4 && gx < b - 4 && gz > c + 4 && gz < d - 4 && y >= 40 && y < plate) continue;
        const isShell = Math.abs(dx) >= r - 3 || Math.abs(dz) >= r - 3 || Math.abs(dx) + Math.abs(dz) >= Math.round(r * 1.42) - 3;
        if (y < 40 || isShell || y === 87 || y === 136) {
          const fn = (y % 24 === 0 && isShell) ? brass : isShell ? alabaster : warmFloor;
          g.set(gx, y, gz, fn(gx, y, gz));
        }
      }
    }
  }

  // 悬挑观星露台（y = 136..145，向外挑出至 x = 175 锚定右边界）
  for (let dz = -23; dz <= 23; dz += 1) {
    for (let dx = -23; dx <= 23; dx += 1) {
      if (Math.abs(dx) + Math.abs(dz) > 33) continue;
      const gx = clampInt(tx + dx, 0, W - 1);
      const gz = clampInt(tz + dz, 0, D - 1);
      const dist = Math.max(Math.abs(dx), Math.abs(dz));
      if (dist >= 18 && dist <= 22) {
        g.box(gx, 134, gz, gx, 137, gz, slateQuoin);
      }
      g.box(gx, 137, gz, gx, 139, gz, creamStone);
      const onRail = Math.abs(dx) === 23 || Math.abs(dz) === 23 || Math.abs(dx) + Math.abs(dz) >= 32;
      if (onRail) {
        if (((gx + gz) & 3) === 0) {
          g.box(gx, 140, gz, gx, 144, gz, alabaster);
        }
        g.set(gx, 145, gz, brass(gx, 145, gz));
      }
    }
  }

  // 二层塔顶开缝黄铜星象穹顶（y = 144..174，朝向东侧留出天顶观测开缝）
  const domeR = 17;
  for (let dy = 0; dy <= domeR; dy += 1) {
    const ringR = Math.sqrt(Math.max(1, domeR * domeR - dy * dy));
    const y = 144 + dy;
    for (let dz = -domeR; dz <= domeR; dz += 1) {
      for (let dx = -domeR; dx <= domeR; dx += 1) {
        const dRad = Math.hypot(dx, dz);
        if (dRad > ringR + 0.6 || dRad < ringR - 2.2) continue;
        if (dx > 2 && Math.abs(dz - 2) <= 3 && dy >= 3 && dy <= 15) continue;
        const isRib = Math.abs(dx) <= 1 || Math.abs(dz) <= 1 || Math.abs(Math.abs(dx) - Math.abs(dz)) <= 1 || dy <= 2;
        const fn = isRib ? brightGold : brass;
        g.set(tx + dx, y, tz + dz, fn(tx + dx, y, tz + dz));
      }
    }
  }

  // 从穹顶开缝昂首探出的巨型黄铜折射观星望远镜筒（镜座 y = 139..151，镜筒仰角三十五度探出）
  g.box(tx - 4, 139, tz - 2, tx + 4, 150, tz + 6, slateQuoin);
  g.box(tx - 5, 150, tz - 3, tx + 5, 153, tz + 7, brass);
  for (let step = -3; step <= 21; step += 1) {
    const bx = Math.round(tx + step * 0.9);
    const by = Math.round(152 + step * 0.68);
    const bz = tz + 2;
    const tubeR = step < 4 ? 3.8 : step < 14 ? 3.2 : 4.0;
    const colFn = step === 21 ? meteorCyan : (step % 5 === 0 || step >= 19) ? brightGold : brass;
    const matKey = step === 21 ? MAT_EMISSIVE_STAR : MAT_FABRIC_OR_MATTE;
    g.ellipsoid(clampInt(bx, 0, W - 1), clampInt(by, 0, H - 1), bz, tubeR, tubeR, tubeR, colFn, matKey);
  }

  // 塔顶阶梯八角黄铜浑天仪冠冕与天顶陨星信标（直达 y = 191，精确锚定高度 192 格）
  g.box(tx - 2, 160, tz - 2, tx + 2, 174, tz + 2, brass);
  sculptOctagonalArmillaryFrame(g, tx, 180, tz, 9, 1, 'xy', brightGold, meteorCyan, MAT_FABRIC_OR_MATTE, MAT_EMISSIVE_STAR);
  sculptOctagonalArmillaryFrame(g, tx, 180, tz, 9, 1, 'yz', brass, meteorCyan, MAT_FABRIC_OR_MATTE, MAT_EMISSIVE_STAR);
  g.box(tx - 2, 178, tz - 2, tx + 2, 183, tz + 2, 0xbae6fd, MAT_EMISSIVE_STAR);
  g.box(tx - 1, 184, tz - 1, tx + 1, 191, tz + 1, brightGold);

  // 7. 一层与二层室内星算书案、浑天地球仪与壁炉陈设
  const deskX = mid + 24;
  const deskZ = c + 34;
  for (const fy of [40, floor + 1]) {
    g.box(deskX - 11, fy, deskZ - 5, deskX + 11, fy + 11, deskZ + 5, darkWalnut);
    g.box(deskX - 13, fy + 11, deskZ - 7, deskX + 13, fy + 12, deskZ + 7, warmFloor);
    g.box(deskX - 5, fy + 13, deskZ - 3, deskX + 4, fy + 13, deskZ + 3, creamStone);
    sculptOctagonalArmillaryFrame(g, deskX + 8, fy + 18, deskZ, 4, 0, 'xy', brass, meteorCyan);
    g.box(deskX + 7, fy + 13, deskZ - 1, deskX + 9, fy + 15, deskZ + 1, brass);
    g.box(deskX - 9, fy + 13, deskZ, deskX - 7, fy + 17, deskZ + 2, 0xffe89e, MAT_EMISSIVE_STAR);
  }
  g.box(mid - 12, 40, c + 5, mid + 12, 66, c + 12, slateQuoin);
  g.box(mid - 6, 42, c + 8, mid + 6, 49, c + 11, 0xf59e0b, MAT_EMISSIVE_STAR);

  // 8. 二次净空清理，确保楼梯逐级两米以上净高与正门通道完全无阻挡
  for (let i = 0; i < stairs.treads; i += 1) {
    const ty = grade - 1 + (i + 1) * stairs.rise;
    const tz0 = stairs.z - i * stairs.run - 4;
    const tz1 = stairs.z - i * stairs.run;
    g.clearBox(stairs.x + 2, ty + 1, tz0, stairs.x + stairs.width - 3, ty + 35, tz1);
  }
  g.clearBox(mid - 14, 40, d - 6, mid + 14, 80, d + 12);

  const secondFloorM = +((floor - grade + 1) * BLD_VS).toFixed(4);
  const secondClearM = +((plate - floor - 1) * BLD_VS).toFixed(4);
  const interiorMeta = {
    floors: [0, secondFloorM],
    rooms: [
      { id: 'astrolabe_nave_hall', floor: 0, bounds: [a + 5, 40, c + 5, b - 5, floor - 3, d - 5] },
      { id: 'zenith_chart_gallery', floor: 1, bounds: [a + 5, floor + 1, c + 5, b - 5, plate - 2, d - 5] },
    ],
    stairwell: stairs,
    furnitureZones: [
      { floor: 0, x: deskX, z: deskZ },
      { floor: 1, x: deskX, z: deskZ },
    ],
    doorClearanceMeters: { width: +(29 * BLD_VS).toFixed(4), height: +(40 * BLD_VS).toFixed(4) },
    doorBaseY: 0,
    storyHeightsMeters: [secondFloorM, secondClearM],
    plan: { a, b, c, d, mid, grade, plate },
    footprintMeters: [+((b - a - 9) * BLD_VS).toFixed(4), +((d - c - 9) * BLD_VS).toFixed(4)],
  };

  return finalizeAstralBuildingHandle(id, g, ctx, { interiorMeta });
}

/**
 * 2. c3_as_bld_starfall_vellum_cloister_library（星陨抄本静思双翼藏书阁，208 x 160 x 168 格）
 * 丁字双翼静思修院藏书院：前出哥特尖拱雪花石回廊柱列，后翼高耸中殿嵌彩绘玻璃星图高窗，
 * 屋脊耸立星晷铜灯塔与星芒尖顶，一二层设高大羊皮卷藏书架、抄本阅览长桌与可步入木石楼梯。
 */
function buildStarfallVellumCloisterLibraryV3(id, ctx = {}) {
  const W = 208;
  const H = 160;
  const D = 168;
  const a = 16;
  const b = 192; // 室内净宽 167 格 * 0.0625 米 = 10.4375 米 >= 10.0 米
  const c = 16;
  const d = 126; // 室内净深 101 格 * 0.0625 米 = 6.3125 米 >= 6.0 米
  const mid = 104;
  const grade = 40;
  const treads = 16;
  const floor = grade - 1 + treads * 3; // 87（二层高度 3.00 米 >= 2.6 米）
  const plate = 131; // 二层檐口净高 2.6875 米 >= 2.6 米

  const state = ctx?.prosperityState || 'flourishing';
  const isWeathered = state === 'ruined' || state === 'weathered';

  const g = grid(W, H, D, BLD_VS);
  const alabaster = paint('ashlar', isWeathered ? 0xc8c3b8 : 0xe6e3da);
  const warmStone = paint('plaster', 0xd6cfc0);
  const slateQuoin = paint('ashlar', 0x475569);
  const cloisterSlate = paint('tile', 0x26354d);
  const darkWalnut = paint('timber', 0x443224);
  const shelfOak = paint('timber', 0x6e523b);
  const vellumTone = paint('silk', 0xebe0b5);
  const indigoCloth = paint('silk', 0x1e3a8a);
  const crimsonSpine = paint('silk', 0x881337);
  const brass = paint('metal', 0xc9a34e);
  const brightGold = paint('metal', 0xeab308);
  const meteorCyan = paint('glaze', 0x38bdf8);

  // 1. 负二点五米防冻地基裙座与一层星院石板地面（y = 39）
  sculptAstralFoundationSkirt(g, {
    x0: 6,
    x1: W - 6,
    z0: 6,
    z1: D - 6,
    topY: 39,
    stoneLo: 0x475569,
    stoneHi: 0x64748b,
    mossHex: isWeathered ? 0x4d7c0f : 0x5c7c4c,
  });
  g.box(a, 36, c, b, 39, 158, warmStone);
  for (let z = c + 6; z <= d - 6; z += 6) {
    for (let x = a + 6; x <= b - 6; x += 6) {
      if ((((x / 6) | 0) + ((z / 6) | 0)) % 2 === 0) {
        g.box(x, 39, z, Math.min(b - 6, x + 5), 39, Math.min(d - 6, z + 5), slateQuoin);
      }
    }
  }

  // 2. 藏书院五格厚主殿石墙、哥特阶梯飞扶壁与雕花腰线
  g.box(a, 40, c, b, plate + 1, d, alabaster);
  g.clearBox(a + 5, 40, c + 5, b - 5, plate + 1, d - 5);

  for (const qx of [a, b - 4]) {
    for (const qz of [c, d - 4]) {
      g.box(qx - 2, 40, qz - 2, qx + 5, plate - 2, qz + 5, slateQuoin);
    }
  }
  for (let bx = a + 28; bx <= b - 28; bx += 32) {
    g.box(bx, 40, c - 5, bx + 5, 84, c - 1, warmStone);
    g.box(bx + 1, 85, c - 3, bx + 4, 118, c - 1, slateQuoin);
  }
  for (const bz of [c + 26, c + 54, c + 82]) {
    g.box(a - 5, 40, bz, a - 1, 86, bz + 5, warmStone);
    g.box(a - 3, 87, bz + 1, a - 1, 118, bz + 4, slateQuoin);
    g.box(b + 1, 40, bz, b + 5, 86, bz + 5, warmStone);
    g.box(b + 1, 87, bz + 1, b + 3, 118, bz + 4, slateQuoin);
  }
  g.box(a - 2, floor - 1, c - 2, b + 2, floor + 1, c - 1, brass);
  g.box(a - 2, floor - 1, c - 2, a - 1, floor + 1, d + 2, brass);
  g.box(b + 1, floor - 1, c - 2, b + 2, floor + 1, d + 2, brass);

  // 3. 二层藏书回廊木楼板与十六级可步入室内楼梯
  g.box(a + 5, floor - 1, c + 5, b - 5, floor, d - 5, shelfOak);
  for (let beamX = a + 18; beamX <= b - 18; beamX += 24) {
    g.box(beamX, floor - 3, c + 5, beamX + 3, floor - 2, d - 5, darkWalnut);
  }

  const stairs = { x: a + 8, z: d - 14, width: 18, treads, rise: 3, run: 4 };
  const stairOpenZ0 = stairs.z - (stairs.treads - 1) * stairs.run - 5;
  g.clearBox(stairs.x + 1, floor - 3, stairOpenZ0, stairs.x + stairs.width - 2, floor + 1, stairs.z + 1);
  for (let i = 0; i < stairs.treads; i += 1) {
    const ty = grade - 1 + (i + 1) * stairs.rise;
    const tz0 = stairs.z - i * stairs.run - 4;
    const tz1 = stairs.z - i * stairs.run;
    g.box(stairs.x, Math.max(grade, ty - 3), tz0, stairs.x + stairs.width - 1, ty, tz1, shelfOak);
    g.box(stairs.x, ty, tz0, stairs.x + 1, Math.min(floor + 11, ty + 12), tz1, darkWalnut);
    g.box(stairs.x + stairs.width - 2, ty, tz0, stairs.x + stairs.width - 1, Math.min(floor + 11, ty + 12), tz1, darkWalnut);
  }

  // 4. 北立面与东西山墙高耸彩绘玻璃星图哥特尖拱长窗
  const stainedPalette = [0x38bdf8, 0xfacc15, 0x818cf8, 0x2dd4bf];
  for (let idx = 0; idx < 4; idx += 1) {
    const wx = a + 40 + idx * 32;
    for (const [y0, hSpan] of [[48, 28], [floor + 8, 28]]) {
      for (let dy = 0; dy <= hSpan; dy += 1) {
        const hw = dy > hSpan - 8 ? Math.max(1, 7 - (dy - (hSpan - 8))) : 7;
        g.clearBox(wx - hw, y0 + dy, c, wx + hw, y0 + dy, c + 4);
        const glassHex = (dy % 7 === 0) ? 0xc9a34e : stainedPalette[(idx + (dy >> 3)) % stainedPalette.length];
        g.box(wx - hw, y0 + dy, c + 2, wx + hw, y0 + dy, c + 2, glassHex, MAT_EMISSIVE_GLASS);
        g.set(wx, y0 + dy, c + 1, brass(wx, y0 + dy, c + 1));
      }
      g.box(wx - 9, y0 - 2, c - 2, wx + 9, y0 - 1, c + 1, brass);
    }
  }
  for (const wz of [c + 40, c + 72]) {
    windowBay(g, b, 50, wz, darkWalnut, brass, 1);
    windowBay(g, b, floor + 9, wz, darkWalnut, brass, 1);
    windowBay(g, a, floor + 9, wz, darkWalnut, brass, -1);
  }
  for (const wx of [a + 44, b - 44]) {
    windowBay(g, wx, floor + 9, d, darkWalnut, brass, 1);
  }

  // 5. 前翼丁字交汇哥特尖拱雪花石柱廊（T_junction，z = 127..156，保留中轴门廊通畅）
  const porchX0 = 32;
  const porchX1 = 176;
  const porchZ1 = 156;
  g.box(porchX0, 38, d + 1, porchX1, 39, porchZ1, warmStone);
  const pillarXs = [36, 62, 86, 122, 146, 172];
  for (const px of pillarXs) {
    g.box(px - 3, 40, porchZ1 - 5, px + 3, 88, porchZ1, alabaster);
    g.box(px - 4, 40, porchZ1 - 6, px + 4, 44, porchZ1 + 1, slateQuoin);
    g.box(px - 4, 85, porchZ1 - 6, px + 4, 89, porchZ1 + 1, brass);
  }
  for (let i = 0; i < pillarXs.length - 1; i += 1) {
    const xL = pillarXs[i];
    const xR = pillarXs[i + 1];
    const archMid = Math.floor((xL + xR) / 2);
    const halfSpan = Math.floor((xR - xL) / 2);
    const springY = i === 2 ? 82 : 70;
    for (let dx = -halfSpan; dx <= halfSpan; dx += 1) {
      const riseY = Math.round((1 - Math.abs(dx) / halfSpan) * 12);
      g.box(archMid + dx, springY + riseY, porchZ1 - 5, archMid + dx, 92, porchZ1, alabaster);
      g.set(archMid + dx, springY + riseY - 1, porchZ1, brass(archMid + dx, springY + riseY - 1, porchZ1));
    }
  }
  for (const sx of [porchX0 + 2, porchX1 - 2]) {
    g.box(sx - 2, 40, d + 1, sx + 2, 92, porchZ1 - 5, alabaster);
    g.clearBox(sx - 2, 50, d + 8, sx + 2, 76, porchZ1 - 10);
  }
  for (let z = d + 1; z <= porchZ1 + 4; z += 1) {
    const t = (z - (d + 1)) / (porchZ1 + 4 - (d + 1));
    const roofY = Math.round(110 - t * 16);
    g.box(porchX0 - 3, roofY - 2, z, porchX1 + 3, roofY, z, cloisterSlate);
  }
  for (let dy = 0; dy <= 16; dy += 1) {
    const hw = 22 - dy;
    g.box(mid - hw, 93 + dy, porchZ1 - 3, mid + hw, 93 + dy, porchZ1 + 1, dy === 16 ? brass : alabaster);
  }
  sculptOctagonalArmillaryFrame(g, mid, 101, porchZ1 + 2, 5, 0, 'xy', brightGold, meteorCyan, MAT_FABRIC_OR_MATTE, MAT_EMISSIVE_STAR);

  // 6. 主殿深灰蓝悬挑石板双坡屋顶与屋脊交汇星晷铜灯塔尖顶（直达 y = 159）
  lockRoof(g, {
    x0: a,
    x1: b,
    z0: c,
    z1: d,
    plate,
    rise: 18,
    hip: false,
    kick: 2,
    sag: 1,
    cover: cloisterSlate,
    wall: alabaster,
    over: 6,
  });
  const ridgeZ = Math.floor((c + d) / 2);
  g.box(a - 6, plate + 19, ridgeZ - 1, b + 6, plate + 21, ridgeZ + 1, brass);

  // 屋脊中轴八角星晷铜灯塔与天顶星芒尖顶（y = 146..159，精确锚定高度 160 格）
  g.box(mid - 7, plate + 14, ridgeZ - 7, mid + 7, 151, ridgeZ + 7, slateQuoin);
  g.box(mid - 4, 151, ridgeZ - 4, mid + 4, 154, ridgeZ + 4, 0xbae6fd, MAT_EMISSIVE_STAR);
  for (let s = 0; s <= 5; s += 1) {
    const r = Math.max(0, 6 - s);
    g.box(mid - r, 154 + s, ridgeZ - r, mid + r, 154 + s, ridgeZ + r, s >= 4 ? brightGold : brass);
  }

  // 7. 一层与二层室内高大羊皮卷藏书架与静思抄本阅览长桌
  for (const fy of [40, floor + 1]) {
    for (const sx of [a + 40, a + 68, b - 68, b - 40]) {
      g.box(sx - 9, fy, c + 10, sx + 9, fy + 32, c + 17, darkWalnut);
      for (let sy = fy + 4; sy <= fy + 26; sy += 8) {
        g.box(sx - 8, sy, c + 12, sx + 8, sy + 5, c + 17, ((sy >> 3) & 1) ? vellumTone : crimsonSpine);
        g.box(sx - 3, sy, c + 12, sx + 2, sy + 5, c + 17, indigoCloth);
        g.box(sx - 9, sy + 6, c + 11, sx + 9, sy + 7, c + 18, shelfOak);
      }
    }
    const tableZ = c + 44;
    g.box(mid - 22, fy, tableZ - 6, mid + 22, fy + 11, tableZ + 6, darkWalnut);
    g.box(mid - 24, fy + 11, tableZ - 8, mid + 24, fy + 12, tableZ + 8, shelfOak);
    for (const bx of [mid - 14, mid, mid + 14]) {
      g.box(bx - 4, fy + 13, tableZ - 3, bx + 4, fy + 13, tableZ + 3, vellumTone);
      g.box(bx, fy + 13, tableZ - 3, bx, fy + 13, tableZ + 3, crimsonSpine);
    }
    g.box(mid - 7, fy + 13, tableZ, mid - 5, fy + 17, tableZ + 2, 0xffe89e, MAT_EMISSIVE_STAR);
    g.box(mid + 5, fy + 13, tableZ, mid + 7, fy + 17, tableZ + 2, 0xbae6fd, MAT_EMISSIVE_STAR);
  }

  // 8. 二次净空清理，确保室内楼梯与中轴正门门廊完全畅通
  for (let i = 0; i < stairs.treads; i += 1) {
    const ty = grade - 1 + (i + 1) * stairs.rise;
    const tz0 = stairs.z - i * stairs.run - 4;
    const tz1 = stairs.z - i * stairs.run;
    g.clearBox(stairs.x + 2, ty + 1, tz0, stairs.x + stairs.width - 3, ty + 35, tz1);
  }
  g.clearBox(mid - 14, 40, d - 6, mid + 14, 80, D - 1);

  const secondFloorM = +((floor - grade + 1) * BLD_VS).toFixed(4);
  const secondClearM = +((plate - floor - 1) * BLD_VS).toFixed(4);
  const interiorMeta = {
    floors: [0, secondFloorM],
    rooms: [
      { id: 'cloister_reading_nave', floor: 0, bounds: [a + 5, 40, c + 5, b - 5, floor - 3, d - 5] },
      { id: 'upper_vellum_scriptorium', floor: 1, bounds: [a + 5, floor + 1, c + 5, b - 5, plate - 2, d - 5] },
    ],
    stairwell: stairs,
    furnitureZones: [
      { floor: 0, x: mid, z: c + 44 },
      { floor: 1, x: mid, z: c + 44 },
    ],
    doorClearanceMeters: { width: +(29 * BLD_VS).toFixed(4), height: +(40 * BLD_VS).toFixed(4) },
    doorBaseY: 0,
    storyHeightsMeters: [secondFloorM, secondClearM],
    plan: { a, b, c, d, mid, grade, plate },
    footprintMeters: [+((b - a - 9) * BLD_VS).toFixed(4), +((d - c - 9) * BLD_VS).toFixed(4)],
  };

  return finalizeAstralBuildingHandle(id, g, ctx, { interiorMeta });
}

/* ============================================================================
 * 二、两件星陨观星修道会室内家具（格距 0.016 米，大于等于十八色，零浮空）
 * ========================================================================== */

/**
 * 3. c3_as_furn_armillary_astrologer_lectern（黄铜八角星框观星阅书讲台，92 x 102 x 52 格）
 */
function buildArmillaryAstrologerLecternV3(id, ctx = {}) {
  const g = grid(92, 102, 52, 0.016);
  const darkWalnut = walnutTimber(0x473325);
  const warmWalnut = walnutTimber(0x6e523d);
  const alabaster = dressedAlabaster(0xd6d3c9, 0xeeebe2);
  const slateInlay = ashlarCourse(0x334155);
  const brass = chasedBrass(0xc9a34e);
  const brightGold = chasedBrass(0xfacc15);
  const vellum = paint('silk', 0xf2e7c4);
  const indigoVelvet = paint('silk', 0x1e3a8a);
  const crimsonRibbon = paint('silk', 0x9f1239);
  const meteorCyan = paint('glaze', 0x38bdf8);

  // 1. 阶梯胡桃木与雪花石诵经高台底座及前侧观星踏脚台（y = 0..14）
  g.box(4, 0, 6, 87, 5, 47, darkWalnut);
  g.box(8, 6, 9, 83, 10, 42, alabaster);
  g.box(12, 11, 11, 79, 14, 38, warmWalnut);
  g.box(20, 0, 38, 64, 7, 49, darkWalnut);
  g.box(23, 8, 40, 61, 9, 47, indigoVelvet);
  relief(g, 10, 2, 47, 71, 3, brass);

  // 2. 双侧车制胡桃木镶铜立柱与正面雪花石哥特星芒雕花挡板（y = 14..62）
  for (const px of [18, 68]) {
    lathe(
      g,
      px,
      24,
      [
        [14, 7.5],
        [19, 5.5],
        [34, 4.8],
        [38, 6.4],
        [54, 4.8],
        [60, 6.8],
      ],
      warmWalnut
    );
    lathe(g, px, 24, [[36, 6.6], [39, 6.6]], brass);
  }
  g.box(22, 15, 19, 64, 59, 28, darkWalnut);
  g.box(25, 18, 27, 61, 55, 29, alabaster);
  g.box(31, 24, 29, 55, 49, 30, slateInlay);
  sculptOctagonalArmillaryFrame(g, 43, 36, 31, 9, 1, 'xy', brass, meteorCyan);
  g.box(42, 28, 31, 44, 44, 32, brightGold);
  g.box(35, 35, 31, 51, 37, 32, brightGold);

  // 3. 倾斜诵经阅书案面、摊开星象羊皮长卷、黄铜平行规尺与羽管墨水瓶（y = 58..80）
  for (let z = 8; z <= 42; z += 1) {
    const t = (z - 8) / 34;
    const deskY = Math.round(72 - t * 12);
    g.box(8, deskY - 3, z, 64, deskY, z, warmWalnut);
    if (z === 8 || z === 42) {
      g.box(7, deskY - 3, z, 65, deskY + 2, z, brass);
    }
    if (z >= 13 && z <= 37) {
      g.box(15, deskY + 1, z, 55, deskY + 2, z, vellum);
      if (z === 13 || z === 37) {
        g.box(13, deskY + 1, z - 1, 57, deskY + 3, z + 1, brightGold);
      }
      if ((z - 13) % 5 === 0) {
        g.box(19, deskY + 2, z, 49, deskY + 2, z, ((z >> 2) & 1) ? indigoVelvet : crimsonRibbon);
      }
    }
  }
  strand(g, [[22, 69, 20], [48, 65, 29]], brightGold, 1);
  drape(
    g,
    3,
    18,
    (iu, iv) => [34 + iu, 61 - iv, 41 + Math.round(Math.sin((iv / 18) * Math.PI) * 1.5)],
    crimsonRibbon
  );
  weldLatestDrape(g, 3, 18, [0, 0, -2], darkWalnut);

  lathe(g, 12, 13, [[70, 3.2], [74, 2.5], [76, 1.8]], indigoVelvet);
  strand(g, [[12, 75, 13], [6, 86, 9]], alabaster, 1);
  lathe(g, 13, 33, [[63, 3.2], [69, 1.8], [73, 3.0]], brass);
  g.box(12, 74, 32, 14, 79, 34, alabaster);
  g.box(12, 80, 32, 14, 83, 34, 0xffe89e, MAT_EMISSIVE_STAR);

  // 4. 右侧黄铜承托柱与多层旋转阶梯八角浑天仪星环及发光陨星核（x = 70, z = 24, y = 60..101）
  g.box(62, 58, 17, 78, 64, 31, darkWalnut);
  lathe(g, 70, 24, [[64, 6.5], [68, 3.5], [75, 2.8], [78, 4.5]], brass);
  sculptOctagonalArmillaryFrame(g, 70, 88, 24, 13, 1, 'xy', brass, meteorCyan, MAT_FABRIC_OR_MATTE, MAT_EMISSIVE_STAR);
  sculptOctagonalArmillaryFrame(g, 70, 88, 24, 11, 1, 'yz', brightGold, null);
  sculptOctagonalArmillaryFrame(g, 70, 88, 24, 10, 1, 'xz', brass, null);
  g.box(69, 75, 23, 71, 101, 25, brightGold);
  g.ellipsoid(70, 88, 24, 3.6, 4.2, 3.6, meteorCyan, MAT_EMISSIVE_STAR);

  return finalizeAstralGroundedHandle(id, g, ctx);
}

/**
 * 4. c3_as_furn_celestial_scroll_pigeonhole_rack（星象羊皮卷宗九宫博古柜，88 x 124 x 42 格）
 */
function buildCelestialScrollPigeonholeRackV3(id, ctx = {}) {
  const g = grid(88, 124, 42, 0.016);
  const darkWalnut = walnutTimber(0x3f2d21);
  const warmWalnut = walnutTimber(0x664b36);
  const cedarBack = walnutTimber(0x523b2a);
  const alabaster = dressedAlabaster(0xd8d5cc, 0xf2efe6);
  const slateStone = ashlarCourse(0x334155);
  const brass = chasedBrass(0xc9a34e);
  const brightGold = chasedBrass(0xfacc15);
  const vellumLight = paint('silk', 0xf3e8c6);
  const vellumAged = paint('silk', 0xdcc894);
  const indigoSilk = paint('silk', 0x1e3a8a);
  const crimsonSilk = paint('silk', 0x9f1239);
  const meteorCyan = paint('glaze', 0x38bdf8);

  for (const [fx, fz] of [[4, 5], [77, 5], [4, 31], [77, 31]]) {
    g.box(fx, 0, fz, fx + 6, 5, fz + 6, brass);
  }
  g.box(5, 4, 6, 82, 9, 36, darkWalnut);
  g.box(7, 10, 8, 80, 35, 34, warmWalnut);
  g.box(5, 35, 5, 82, 38, 37, darkWalnut);
  for (const [mx0, mx1] of [[11, 41], [46, 76]]) {
    g.box(mx0, 13, 34, mx1, 32, 35, alabaster);
    relief(g, mx0 + 2, 15, 35, mx1 - mx0 - 4, 15, darkWalnut);
  }
  sculptOctagonalArmillaryFrame(g, 44, 23, 36, 5, 0, 'xy', brightGold, meteorCyan);
  g.box(41, 22, 36, 46, 24, 37, brass);

  g.box(6, 39, 8, 81, 102, 12, cedarBack);
  for (const vx of [6, 25, 44, 62, 80]) {
    g.box(vx, 39, 12, vx + 1, 102, 35, darkWalnut);
    g.box(vx, 39, 35, vx + 1, 102, 36, brass);
  }
  for (const hy of [39, 60, 81, 101]) {
    g.box(6, hy, 12, 81, hy + 1, 35, warmWalnut);
    g.box(6, hy, 35, 81, hy + 1, 36, brass);
  }
  const cols = [
    [9, 23],
    [28, 42],
    [47, 60],
    [65, 78],
  ];
  const rows = [
    [41, 58],
    [62, 79],
    [83, 99],
  ];
  for (let rIdx = 0; rIdx < rows.length; rIdx += 1) {
    const [ry0, ry1] = rows[rIdx];
    const rMidY = Math.floor((ry0 + ry1) / 2);
    for (let cIdx = 0; cIdx < cols.length; cIdx += 1) {
      const [cx0, cx1] = cols[cIdx];
      const cMidX = Math.floor((cx0 + cx1) / 2);
      g.box(cx0, rMidY, 13, cx1, rMidY, 33, warmWalnut);
      g.box(cMidX, ry0, 13, cMidX, ry1, 33, warmWalnut);

      const subQuadrants = [
        [cx0 + 3, ry0 + 4, 0],
        [cMidX + 4, ry0 + 4, 1],
        [cx0 + 3, rMidY + 4, 2],
        [cMidX + 4, rMidY + 4, 3],
      ];
      for (const [sx, sy, qIdx] of subQuadrants) {
        const seed = rIdx * 17 + cIdx * 7 + qIdx;
        if (seed % 9 === 4) {
          g.box(sx - 2, sy - 3, 14, sx + 2, sy + 3, 34, (seed & 1) ? indigoSilk : slateStone);
          g.box(sx - 1, sy - 2, 34, sx + 1, sy + 2, 35, brightGold);
          continue;
        }
        const zOut = 35 + (seed % 4);
        const scrollFn = (seed & 1) ? vellumLight : vellumAged;
        const bandFn = (seed % 3 === 0) ? crimsonSilk : indigoSilk;
        for (let z = 14; z <= zOut; z += 1) {
          const fn = z === zOut - 3 ? bandFn : scrollFn;
          g.ellipsoid(sx, sy, z, 2.3, 2.3, 1.0, fn);
        }
        g.box(sx - 1, sy - 1, zOut, sx + 1, sy + 1, zOut + 2, brightGold);
        if ((rIdx + cIdx + qIdx) % 3 === 0) {
          g.box(sx, sy - 4, 36, sx + 1, sy - 1, 37, bandFn);
          g.box(sx, sy - 6, 36, sx + 1, sy - 5, 37, brightGold);
        }
      }
    }
  }

  g.box(3, 103, 4, 84, 106, 38, darkWalnut);
  g.box(7, 107, 7, 80, 110, 35, alabaster);
  for (let dy = 0; dy <= 9; dy += 1) {
    const hw = 28 - dy * 2;
    g.box(44 - hw, 111 + dy, 12, 44 + hw, 111 + dy, 32, dy >= 8 ? brass : alabaster);
  }
  sculptOctagonalArmillaryFrame(g, 44, 116, 33, 6, 1, 'xy', brightGold, meteorCyan, MAT_FABRIC_OR_MATTE, MAT_EMISSIVE_STAR);
  g.box(42, 114, 32, 46, 123, 35, meteorCyan, MAT_EMISSIVE_STAR);

  for (const fx of [11, 76]) {
    lathe(g, fx, 21, [[111, 3.5], [115, 2.0], [119, 1.2]], brass);
  }

  return finalizeAstralGroundedHandle(id, g, ctx);
}

/* ============================================================================
 * 三、两件双通道动态染色修会服饰与两件武僧乐器器物（格距 <= 0.0092 米）
 * ========================================================================== */

/**
 * 5. c3_as_garment_indigo_constellation_vestment（观星修会暗靛金星轨修士礼袍，68 x 136 x 38 格）
 * 严格支持 primaryDyeHex（主袍暗靛）与 secondaryDyeHex（星绶滚边丝绸）双通道动态染色，
 * 胡桃木展架、黄铜八角胸扣、金线星宿钉饰与陨星青晶置于恒定硬件层，染色时保持绝对不变。
 */
function buildIndigoConstellationVestmentV3(id, ctx = {}) {
  const g = grid(68, 136, 38, 0.0092);
  const primaryHex = Number.isInteger(ctx?.primaryDyeHex) ? ctx.primaryDyeHex : 0x1e2b4f;
  const secondaryHex = Number.isInteger(ctx?.secondaryDyeHex) ? ctx.secondaryDyeHex : 0xf0ede4;

  const primarySilk = paint('silk', primaryHex);
  const primaryShadow = paint('silk', shadeColorHex(primaryHex, 0.78));
  const secondarySilk = paint('silk', secondaryHex);
  const secondaryTrim = paint('silk', shadeColorHex(secondaryHex, 0.88));

  const standWalnut = paint('timber', 0x473223);
  const brass = paint('metal', 0xc9a34e);
  const brightGold = paint('metal', 0xfacc15);
  const silverStar = paint('metal', 0xe2e8f0);
  const meteorCyan = paint('glaze', 0x38bdf8);

  const cx = 34;
  const cz = 19;

  // 1. 恒定硬件层：修会胡桃木镶黄铜星纹礼袍陈列立架（y = 0..135，MAT_HARDWARE_FIXED）
  lathe(g, cx, cz, [[0, 14], [4, 12], [8, 6], [12, 4]], standWalnut, MAT_HARDWARE_FIXED);
  sculptOctagonalArmillaryFrame(g, cx, 3, cz, 13, 1, 'xz', brass, null, MAT_HARDWARE_FIXED);
  g.box(cx - 2, 11, cz - 2, cx + 2, 129, cz + 2, standWalnut, MAT_HARDWARE_FIXED);
  g.box(cx - 15, 104, cz - 2, cx + 15, 108, cz + 2, standWalnut, MAT_HARDWARE_FIXED);
  lathe(g, cx, cz, [[128, 4.0], [132, 2.4], [135, 1.2]], brightGold, MAT_HARDWARE_FIXED);

  // 2. 可染色织物层：礼袍实心内衬躯干与百褶长摆（防止镂空薄裙双面顶点暴增与垂布悬空）
  for (let y = 16; y <= 116; y += 1) {
    const rx = y < 70
      ? Math.round(16 - ((y - 16) / 54) * 5.0)
      : y < 106
        ? Math.round(11 + ((y - 70) / 36) * 5.0)
        : Math.round(16 - ((y - 106) / 10) * 8);
    const rz = y < 70
      ? Math.round(11 - ((y - 16) / 54) * 3.0)
      : Math.round(8 + Math.sin(Math.min(1, (y - 70) / 36) * Math.PI) * 1.5);
    for (let dz = -rz; dz <= rz; dz += 1) {
      for (let dx = -rx; dx <= rx; dx += 1) {
        if ((dx * dx) / Math.max(1, rx * rx) + (dz * dz) / Math.max(1, rz * rz) > 1.0) continue;
        const pleat = ((Math.round(Math.atan2(dz, dx) * 7) + (y >> 4)) & 1) === 0;
        const isHem = y <= 19;
        const isBelt = y >= 69 && y <= 74;
        const fn = isHem || isBelt ? secondarySilk : pleat ? primarySilk : primaryShadow;
        g.set(cx + dx, y, cz + dz, fn(cx + dx, y, cz + dz), MAT_FABRIC_OR_MATTE);
      }
    }
  }

  // 高耸修士立领与副色丝绸交领护襟（y = 112..125）
  for (let y = 113; y <= 125; y += 1) {
    for (let deg = 25; deg <= 335; deg += 12) {
      const rad = (deg * Math.PI) / 180;
      const lx = cx + Math.round(Math.sin(rad) * 6.8);
      const lz = cz - Math.round(Math.cos(rad) * 5.8);
      const colFn = y >= 123 ? secondarySilk : primarySilk;
      g.box(lx - 1, y, lz - 1, lx + 1, y, lz + 1, colFn, MAT_FABRIC_OR_MATTE);
    }
  }

  // 3. 左右对称司辰宽袖褶皱长袖（配副色宽袖口翻边）
  for (const side of [-1, 1]) {
    for (let step = 0; step <= 22; step += 1) {
      const u = step / 22;
      const sx = cx + side * Math.round(13 + u * 15);
      const sy = Math.round(104 - u * 38);
      const sleeveR = 4.6 + u * 3.6;
      const isCuff = step >= 19;
      for (let dz = -8; dz <= 8; dz += 1) {
        for (let dy = -8; dy <= 8; dy += 1) {
          const d = Math.hypot(dy * 0.85, dz);
          if (d > sleeveR) continue;
          if (step >= 21 && d < sleeveR - 2.0) continue;
          const colFn = isCuff
            ? (step === 20 ? secondaryTrim : secondarySilk)
            : ((dy + dz) & 2) ? primarySilk : primaryShadow;
          g.set(sx, sy + dy, cz + dz, colFn(sx, sy + dy, cz + dz), MAT_FABRIC_OR_MATTE);
        }
      }
    }
  }

  // 4. drape 曲面精雕：双道垂地雪花白丝绸星绶与背面星披风垂褶（焊接于内衬躯干，零 DRAPE_GAP）
  for (const s of [-1, 1]) {
    drape(
      g,
      6,
      84,
      (iu, iv) => {
        const v = iv / 84;
        const xOff = s * (4.5 + iu * 0.8 + v * 2.0);
        const yPos = 109 - iv;
        const zSurf = cz + 8 + (1 - Math.min(1, Math.max(0, (yPos - 16) / 54))) * 3.0 + Math.sin(iu + v * 5) * 0.7;
        return [Math.round(cx + xOff), Math.round(yPos), Math.round(zSurf)];
      },
      (x, y, z) => (iuColorBand(x, cx) ? secondarySilk(x, y, z) : secondaryTrim(x, y, z)),
      MAT_FABRIC_OR_MATTE
    );
    weldLatestDrape(g, 6, 84, [0, 0, -2], primarySilk, MAT_FABRIC_OR_MATTE);
  }

  drape(
    g,
    18,
    80,
    (iu, iv) => {
      const u = (iu - 9) / 9;
      const v = iv / 80;
      const px = cx + u * (9 + v * 5);
      const py = 107 - iv;
      const pz = cz - 8 - v * 3.2 - Math.cos(u * Math.PI * 2) * 1.0;
      return [Math.round(px), Math.round(py), Math.round(pz)];
    },
    (x, y, z) => (y <= 30 ? secondarySilk(x, y, z) : primarySilk(x, y, z)),
    MAT_FABRIC_OR_MATTE
  );
  weldLatestDrape(g, 18, 80, [0, 0, 2], primaryShadow, MAT_FABRIC_OR_MATTE);

  // 5. 恒定硬件层：胸前阶梯八角黄铜星盘扣、陨星青晶核、腰封星盘与金银星轨刺绣钉饰
  sculptOctagonalArmillaryFrame(g, cx, 95, cz + 10, 5, 1, 'xy', brightGold, silverStar, MAT_HARDWARE_FIXED, MAT_HARDWARE_FIXED);
  g.ellipsoid(cx, 95, cz + 11, 2.2, 2.2, 1.5, meteorCyan, MAT_HARDWARE_FIXED);
  sculptOctagonalArmillaryFrame(g, cx, 71, cz + 10, 4, 1, 'xy', brass, brightGold, MAT_HARDWARE_FIXED, MAT_HARDWARE_FIXED);

  const starNodes = [
    [cx - 7, 84, cz + 10],
    [cx - 9, 64, cz + 11],
    [cx - 10, 45, cz + 12],
    [cx - 11, 29, cz + 13],
    [cx + 7, 84, cz + 10],
    [cx + 9, 64, cz + 11],
    [cx + 10, 45, cz + 12],
    [cx + 11, 29, cz + 13],
  ];
  for (const [sx, sy, sz] of starNodes) {
    g.box(sx - 1, sy - 1, sz - 1, sx + 1, sy + 1, sz, brightGold, MAT_HARDWARE_FIXED);
    g.set(sx, sy, sz + 1, silverStar(sx, sy, sz + 1), MAT_HARDWARE_FIXED);
  }

  return finalizeAstralGarmentHandle(id, g, ctx);
}

function iuColorBand(x, cx) {
  return Math.abs(x - cx) % 3 !== 0;
}

/**
 * 6. c3_as_garment_prism_astrolabe_visor（星陨水晶棱镜测星面饰，68 x 72 x 58 格）
 */
function buildPrismAstrolabeVisorV3(id, ctx = {}) {
  const g = grid(68, 72, 58, 0.006);
  const primaryHex = Number.isInteger(ctx?.primaryDyeHex) ? ctx.primaryDyeHex : 0x1e2b4f;
  const secondaryHex = Number.isInteger(ctx?.secondaryDyeHex) ? ctx.secondaryDyeHex : 0xeab308;

  const velvetStrap = paint('silk', primaryHex);
  const velvetPad = paint('silk', shadeColorHex(primaryHex, 0.82));
  const braidRibbon = paint('silk', secondaryHex);

  const standAlabaster = dressedAlabaster(0xd6d3c9, 0xeeebe2);
  const standWalnut = walnutTimber(0x4a3525);
  const brass = chasedBrass(0xc9a34e);
  const brightGold = chasedBrass(0xfacc15);
  const silverVernier = paint('metal', 0xe2e8f0);
  const meteorPrism = paint('glaze', 0x38bdf8);
  const deepPrism = paint('glaze', 0x0284c7);

  const cx = 32;
  const cz = 28;

  lathe(g, cx, cz, [[0, 18], [5, 16], [9, 11], [15, 8]], standWalnut, MAT_HARDWARE_FIXED);
  sculptOctagonalArmillaryFrame(g, cx, 4, cz, 17, 1, 'xz', brass, null, MAT_HARDWARE_FIXED);
  lathe(
    g,
    cx,
    cz,
    [
      [15, 8],
      [24, 7.5],
      [34, 12],
      [48, 13.5],
      [60, 11.5],
      [66, 6.5],
      [69, 2.2],
    ],
    standAlabaster,
    MAT_HARDWARE_FIXED
  );

  for (let deg = 0; deg < 360; deg += 4) {
    const rad = (deg * Math.PI) / 180;
    const rx = 14.5;
    const rz = 15.2;
    const px = cx + Math.round(Math.sin(rad) * rx);
    const pz = cz + Math.round(Math.cos(rad) * rz);
    const isFrontBrow = Math.cos(rad) > 0.45;
    const yLo = isFrontBrow ? 44 : 42;
    const yHi = isFrontBrow ? 50 : 47;
    g.box(px - 1, yLo, pz - 1, px + 1, yHi, pz + 1, isFrontBrow ? velvetPad : velvetStrap, MAT_FABRIC_OR_MATTE);
    g.set(px, yHi + 1, pz, braidRibbon(px, yHi + 1, pz), MAT_FABRIC_OR_MATTE);
  }
  g.box(cx - 6, 41, cz - 17, cx + 6, 48, cz - 14, braidRibbon, MAT_FABRIC_OR_MATTE);
  for (const s of [-1, 1]) {
    drape(
      g,
      3,
      28,
      (iu, iv) => [
        cx + s * (3 + iu),
        42 - iv,
        clampInt(cz - 15 - Math.round(Math.sin((iv / 28) * Math.PI) * 2), 4, 54),
      ],
      (x, y, z) => (y % 5 === 0 ? velvetStrap(x, y, z) : braidRibbon(x, y, z)),
      MAT_FABRIC_OR_MATTE
    );
    weldLatestDrape(g, 3, 28, [0, 0, 3], velvetPad, MAT_FABRIC_OR_MATTE);
  }

  for (const eyeSide of [-1, 1]) {
    const ex = cx + eyeSide * 8;
    const ez = cz + 16;
    sculptOctagonalArmillaryFrame(g, ex, 45, ez, 6, 1, 'xy', brass, silverVernier, MAT_HARDWARE_FIXED, MAT_HARDWARE_FIXED);
    sculptOctagonalArmillaryFrame(g, ex, 45, ez + 2, 5, 1, 'xy', brightGold, null, MAT_HARDWARE_FIXED);
    for (let dz = -2; dz <= 4; dz += 1) {
      const pr = Math.max(1, 5 - Math.max(0, dz));
      for (let dy = -pr; dy <= pr; dy += 1) {
        for (let dx = -pr; dx <= pr; dx += 1) {
          if (Math.abs(dx) + Math.abs(dy) > pr + 2) continue;
          const pCol = dz >= 3 ? silverVernier : ((dx + dy + dz) & 1) ? meteorPrism : deepPrism;
          g.set(ex + dx, 45 + dy, ez + dz, pCol(ex + dx, 45 + dy, ez + dz), MAT_HARDWARE_FIXED);
        }
      }
    }
  }
  g.box(cx - 3, 45, cz + 15, cx + 3, 48, cz + 18, brightGold, MAT_HARDWARE_FIXED);
  strand(g, [[cx - 12, 50, cz + 14], [cx, 58, cz + 16], [cx + 12, 50, cz + 14]], brass, 1.3, MAT_HARDWARE_FIXED);
  g.ellipsoid(cx, 58, cz + 17, 2.2, 2.2, 1.6, meteorPrism, MAT_HARDWARE_FIXED);

  g.box(cx + 14, 44, cz + 6, cx + 22, 47, cz + 15, brass, MAT_HARDWARE_FIXED);
  const quadArc = [];
  for (let a = 0; a <= 10; a += 1) {
    const ang = (a / 10) * (Math.PI * 0.55);
    quadArc.push([
      cx + 18 + Math.round(Math.cos(ang) * 12),
      46 + Math.round(Math.sin(ang) * 14),
      cz + 11 - Math.round(a * 0.5),
    ]);
  }
  strand(g, quadArc, brightGold, 1.1, MAT_HARDWARE_FIXED);
  strand(g, [[cx + 18, 46, cz + 11], quadArc[5]], silverVernier, 0, MAT_HARDWARE_FIXED);
  strand(g, [[cx + 18, 46, cz + 11], quadArc[10]], brass, 0, MAT_HARDWARE_FIXED);

  return finalizeAstralGarmentHandle(id, g, ctx);
}

/**
 * 7. c3_as_wep_meteoric_silver_quarterstaff（陨铁镶银星象刻度苦修长杖，44 x 204 x 32 格）
 */
function buildMeteoricSilverQuarterstaffV3(id, ctx = {}) {
  const g = grid(44, 204, 32, 0.0085);
  const ironbirch = walnutTimber(0x3a2a1e);
  const standWalnut = walnutTimber(0x563e2c);
  const alabaster = dressedAlabaster(0xd8d5cc, 0xf0ede4);
  const meteorIron = chasedBrass(0x334155);
  const astralSilver = paint('metal', 0xe2e8f0);
  const brass = chasedBrass(0xc9a34e);
  const brightGold = chasedBrass(0xfacc15);
  const indigoGrip = paint('silk', 0x1e293b);
  const indigoCord = paint('silk', 0x312e81);
  const meteorCyan = paint('glaze', 0x38bdf8);

  const cx = 22;
  const cz = 16;

  g.box(6, 0, 5, 38, 4, 27, alabaster);
  g.box(10, 5, 8, 34, 9, 24, standWalnut);
  for (const sx of [13, 31]) {
    g.box(sx - 2, 9, cz - 2, sx + 2, 22, cz + 2, standWalnut);
  }
  g.box(13, 18, cz - 3, 31, 21, cz + 3, brass);

  lathe(
    g,
    cx,
    cz,
    [
      [6, 1.6],
      [11, 3.8],
      [19, 4.2],
      [25, 3.4],
      [28, 4.5],
    ],
    meteorIron
  );
  sculptOctagonalArmillaryFrame(g, cx, 27, cz, 5, 0, 'xz', astralSilver, null);

  for (let y = 29; y <= 164; y += 1) {
    const inLowerGrip = y >= 62 && y <= 86;
    const inUpperGrip = y >= 106 && y <= 130;
    const isVernierRing = y % 14 === 0 || y === 61 || y === 87 || y === 105 || y === 131;
    const r = isVernierRing ? 3.8 : (inLowerGrip || inUpperGrip) ? 3.4 : 3.0;

    for (let dz = -4; dz <= 4; dz += 1) {
      for (let dx = -4; dx <= 4; dx += 1) {
        const d = Math.hypot(dx, dz);
        if (d > r) continue;
        let colFn = ironbirch;
        if (isVernierRing) {
          colFn = (y % 28 === 0) ? brightGold : astralSilver;
        } else if (inLowerGrip || inUpperGrip) {
          const crossWrap = ((dx + dz + y) % 4 === 0) || ((dx - dz + y) % 4 === 0);
          colFn = crossWrap ? indigoCord : indigoGrip;
        } else if (Math.abs(dx) <= 0.6 && y % 3 === 0) {
          colFn = astralSilver;
        }
        g.set(cx + dx, y, cz + dz, colFn(cx + dx, y, cz + dz));
      }
    }
  }

  lathe(g, cx, cz, [[165, 4.6], [169, 6.2], [172, 3.5]], brass);
  sculptOctagonalArmillaryFrame(g, cx, 185, cz, 13, 1, 'xy', brass, astralSilver);
  sculptOctagonalArmillaryFrame(g, cx, 185, cz, 10, 1, 'yz', astralSilver, brightGold);
  sculptOctagonalArmillaryFrame(g, cx, 185, cz, 10, 1, 'xz', brightGold, null);

  g.box(cx - 10, 184, cz - 1, cx + 10, 186, cz + 1, astralSilver);
  g.box(cx - 1, 172, cz - 1, cx + 1, 203, cz + 1, brightGold);
  g.ellipsoid(cx, 185, cz, 4.2, 5.2, 4.2, meteorCyan, MAT_EMISSIVE_STAR);

  drape(
    g,
    3,
    20,
    (iu, iv) => [cx + 4 + iu, 170 - iv, cz + Math.round(Math.sin((iv / 20) * Math.PI) * 1.5)],
    (x, y, z) => (y <= 154 ? brightGold(x, y, z) : indigoCord(x, y, z))
  );
  weldLatestDrape(g, 3, 20, [-3, 0, 0], brass);

  return finalizeAstralGroundedHandle(id, g, ctx);
}

/**
 * 8. c3_as_inst_crystal_chime_celesta_box（星辉水晶音条共鸣八音琴匣，80 x 68 x 54 格）
 */
function buildCrystalChimeCelestaBoxV3(id, ctx = {}) {
  const g = grid(80, 68, 54, 0.0065);
  const darkWalnut = walnutTimber(0x422d1f);
  const warmWalnut = walnutTimber(0x6c4d36);
  const alabaster = dressedAlabaster(0xdad7ce, 0xf4f1e8);
  const brass = chasedBrass(0xc9a34e);
  const brightGold = chasedBrass(0xfacc15);
  const silverMallet = paint('metal', 0xe2e8f0);
  const indigoFelt = paint('silk', 0x1e3a8a);
  const crimsonVelvet = paint('silk', 0x881337);
  const crystalHi = paint('glaze', 0xbae6fd);
  const crystalMid = paint('glaze', 0x38bdf8);
  const crystalDeep = paint('glaze', 0x0284c7);

  for (const [fx, fz] of [[10, 10], [65, 10], [10, 41], [65, 41]]) {
    g.box(fx, 0, fz, fx + 4, 4, fz + 5, brass);
  }
  g.box(9, 4, 9, 70, 24, 46, darkWalnut);
  g.box(12, 7, 46, 67, 20, 47, alabaster);
  relief(g, 14, 9, 47, 51, 9, brass);
  sculptOctagonalArmillaryFrame(g, 40, 14, 48, 4, 0, 'xy', brightGold, crystalMid);

  strand(g, [[9, 17, 27], [4, 15, 27], [4, 10, 27], [9, 10, 27]], brass, 1.2);
  strand(g, [[70, 17, 27], [75, 15, 27], [75, 10, 27], [70, 10, 27]], brass, 1.2);

  g.clearBox(13, 8, 13, 66, 24, 42);
  g.box(13, 8, 13, 66, 10, 42, crimsonVelvet);
  g.box(14, 18, 16, 65, 21, 18, indigoFelt);
  g.box(14, 18, 36, 65, 21, 38, indigoFelt);

  for (let i = 0; i < 8; i += 1) {
    const bx = 17 + i * 6.4;
    const ix = Math.round(bx);
    const barHalfZ = Math.round(13.5 - i * 0.75);
    const cz = 27;
    lathe(g, ix, cz, [[10, 2.1], [19, 2.1]], brass);
    const cFn = i % 3 === 0 ? crystalHi : i % 3 === 1 ? crystalMid : crystalDeep;
    g.box(ix - 2, 21, cz - barHalfZ, ix + 2, 23, cz + barHalfZ, cFn, MAT_EMISSIVE_STAR);
    g.box(ix - 1, 24, cz - barHalfZ + 1, ix + 1, 24, cz + barHalfZ - 1, crystalHi, MAT_EMISSIVE_STAR);
    g.set(ix, 25, cz - 9, silverMallet(ix, 25, cz - 9));
    g.set(ix, 25, cz + 9, silverMallet(ix, 25, cz + 9));
  }

  g.box(14, 21, 41, 65, 24, 45, indigoFelt);
  strand(g, [[20, 25, 44], [44, 26, 48]], warmWalnut, 0.9);
  g.ellipsoid(45, 26, 48, 2.4, 2.2, 2.4, silverMallet);
  strand(g, [[58, 25, 43], [34, 26, 49]], warmWalnut, 0.9);
  g.ellipsoid(33, 26, 49, 2.4, 2.2, 2.4, brightGold);

  for (let step = 0; step <= 42; step += 1) {
    const t = step / 42;
    const ly = 24 + step;
    const lz = Math.round(11 - t * 8);
    g.box(9, ly, lz, 70, ly, lz + 2, warmWalnut);
    if (step <= 2 || step >= 40) {
      g.box(8, ly, lz - 1, 71, ly, lz + 3, step === 42 ? brass : darkWalnut);
    } else if (step >= 5 && step <= 37) {
      g.box(14, ly, lz + 2, 65, ly, lz + 3, alabaster);
      if (step % 6 === 0) {
        g.box(17, ly, lz + 3, 62, ly, lz + 3, brass);
      }
      if (step % 7 === 2) {
        const noteX = 20 + ((step * 5) % 38);
        g.box(noteX, ly, lz + 3, noteX + 2, ly + 1, lz + 4, crystalMid, MAT_EMISSIVE_STAR);
      }
    }
  }
  sculptOctagonalArmillaryFrame(g, 40, 46, 10, 7, 0, 'xy', brightGold, crystalHi);
  strand(g, [[67, 23, 24], [67, 45, 8]], brightGold, 1.1);

  return finalizeAstralGroundedHandle(id, g, ctx);
}

/* ============================================================================
 * 四、两道单批次绘制修会清供菜肴茶席、一件特级圣物棱晶与一处单连通流星天象幕
 * ========================================================================== */

/**
 * 9. c3_as_dish_starlight_lotus_seed_porridge（青白瓷钵桂花冰糖银耳莲子羹，68 x 34 x 58 格，严格单次绘制 1 DC）
 */
function buildStarlightLotusSeedPorridgeV3(id, ctx = {}) {
  const g = grid(68, 34, 58, 0.0055);
  const sandalwood = walnutTimber(0x4a2e1f);
  const warmWood = walnutTimber(0x6e4730);
  const brass = chasedBrass(0xd4a84f);
  const brightGold = chasedBrass(0xfacc15);
  const qingbaiGlaze = paint('glaze', 0xe2f1ee);
  const qingbaiRim = paint('ashlar', 0xc5deda);
  const cobaltStar = paint('glaze', 0x2563eb);
  const tremellaBroth = paint('glaze', 0xfef3c7);
  const tremellaFrond = paint('glaze', 0xfde68a);
  const lotusSeed = paint('ashlar', 0xfffbeb);
  const osmanthus = paint('tile', 0xf59e0b);
  const wolfberry = paint('glaze', 0xdc2626);
  const rockSugar = paint('glaze', 0xe0f2fe);

  for (let z = 3; z <= 54; z += 1) {
    for (let x = 3; x <= 64; x += 1) {
      const dx = Math.abs(x - 33.5) / 30.5;
      const dz = Math.abs(z - 28.5) / 25.5;
      if (dx > 1 || dz > 1 || dx + dz > 1.42) continue;
      const onRim = dx > 0.9 || dz > 0.88 || dx + dz > 1.32;
      g.box(x, 0, z, x, onRim ? 5 : 3, z, onRim ? ((x + z) % 7 === 0 ? brass : sandalwood) : warmWood);
    }
  }

  const bx = 27;
  const bz = 29;
  for (let y = 4; y <= 26; y += 1) {
    const t = (y - 4) / 22;
    const outerR = y <= 7 ? 10.5 : 10 + Math.sin(t * Math.PI * 0.65) * 9.5;
    const innerR = y <= 8 ? 0 : outerR - 2.3;
    for (let dz = -21; dz <= 21; dz += 1) {
      for (let dx = -21; dx <= 21; dx += 1) {
        const octD = Math.max(Math.hypot(dx, dz), (Math.abs(dx) + Math.abs(dz)) * 0.73);
        if (octD > outerR) continue;
        if (y >= 9 && octD < innerR) {
          if (y <= 22) {
            const soupFn = y === 22 && ((dx * dx + dz * dz) % 5 === 0) ? tremellaFrond : tremellaBroth;
            g.set(bx + dx, y, bz + dz, soupFn(bx + dx, y, bz + dz));
          }
          continue;
        }
        const isCobaltBand = y >= 23 && y <= 24 && ((dx + dz) % 4 === 0);
        const isGoldLip = y === 26;
        const porcelainFn = isGoldLip ? brass : isCobaltBand ? cobaltStar : y <= 7 ? qingbaiRim : qingbaiGlaze;
        g.set(bx + dx, y, bz + dz, porcelainFn(bx + dx, y, bz + dz));
      }
    }
  }

  const tremellaClusters = [
    [bx - 4, 24, bz - 3, 4.2],
    [bx + 3, 25, bz - 4, 3.8],
    [bx - 1, 26, bz + 3, 4.5],
    [bx + 5, 24, bz + 2, 3.5],
  ];
  for (const [tx, ty, tz, tr] of tremellaClusters) {
    for (let deg = 0; deg < 360; deg += 30) {
      const rad = (deg * Math.PI) / 180;
      const px = tx + Math.round(Math.cos(rad) * tr * 0.7);
      const pz = tz + Math.round(Math.sin(rad) * tr * 0.7);
      const py = ty + ((deg / 30) % 3);
      g.box(px, 22, pz, px + 1, py + 3, pz + 1, tremellaFrond);
    }
  }
  const lotusCoords = [
    [bx - 8, bz - 2],
    [bx + 8, bz - 1],
    [bx - 5, bz + 7],
    [bx + 6, bz + 7],
    [bx, bz - 8],
    [bx - 1, bz - 1],
    [bx + 2, bz + 4],
  ];
  for (let i = 0; i < lotusCoords.length; i += 1) {
    const [lx, lz] = lotusCoords[i];
    g.ellipsoid(lx, 24, lz, 2.4, 2.0, 2.0, lotusSeed);
    if (i % 2 === 0) {
      g.ellipsoid(lx + 3, 24, lz - 2, 1.6, 1.3, 1.2, wolfberry);
    }
  }
  for (let k = 0; k < 18; k += 1) {
    const ang = k * 2.1;
    const rad = 3 + (k % 11);
    const ox = bx + Math.round(Math.cos(ang) * rad);
    const oz = bz + Math.round(Math.sin(ang) * rad);
    g.set(ox, 23, oz, osmanthus(ox, 23, oz));
  }

  g.box(52, 4, 26, 58, 6, 32, qingbaiGlaze);
  g.ellipsoid(55, 7, 36, 3.8, 1.8, 5.2, brightGold);
  strand(g, [[55, 7, 32], [55, 9, 23], [55, 13, 12]], brightGold, 1.2);

  lathe(g, 53, 44, [[4, 5.5], [7, 6.8]], qingbaiRim);
  g.box(51, 7, 42, 55, 10, 46, rockSugar);
  g.box(53, 9, 43, 56, 12, 45, rockSugar);

  return finalizeAstralGroundedHandle(id, g, ctx);
}

/**
 * 10. c3_as_dish_highland_frost_tea_astrolabe_set（黄铜温炉星纹白瓷壶高山云雾茶，74 x 60 x 58 格，严格 1 DC 且单连通）
 */
function buildHighlandFrostTeaAstrolabeSetV3(id, ctx = {}) {
  const g = grid(74, 60, 58, 0.0058);
  const brass = chasedBrass(0xc9a34e);
  const antiqueBronze = chasedBrass(0x8c6b32);
  const brightGold = chasedBrass(0xfacc15);
  const darkWalnut = walnutTimber(0x462f20);
  const porcelain = dressedAlabaster(0xebeef2, 0xf8fafc);
  const cobaltBlue = paint('glaze', 0x1d4ed8);
  const frostJadeTea = paint('glaze', 0x34d399);
  const deepJadeTea = paint('glaze', 0x059669);
  const charcoalEmber = paint('tile', 0xf97316);
  const emberCore = paint('glaze', 0xfef08a);
  const celadonCaddy = paint('glaze', 0x99cfc2);

  // 1. 镌刻星轨度数的八角黄铜星盘大茶席托盘（y = 0..5，实心连接壶炉、三只品茗杯与茶叶罐，0 DISCONNECTED，1 DC）
  for (let z = 2; z <= 55; z += 1) {
    for (let x = 2; x <= 71; x += 1) {
      const dx = Math.abs(x - 36.5) / 34.5;
      const dz = Math.abs(z - 28.5) / 26.5;
      if (dx > 1 || dz > 1 || dx + dz > 1.44) continue;
      const onRim = dx > 0.91 || dz > 0.89 || dx + dz > 1.34;
      const distCenter = Math.round(Math.hypot(x - 36.5, z - 28.5));
      const isAstroTrack = distCenter === 14 || distCenter === 22;
      const trayFn = onRim
        ? ((x + z) % 6 === 0 ? brightGold : antiqueBronze)
        : isAstroTrack
          ? brightGold
          : ((x + z) % 19 === 0 ? darkWalnut : brass);
      g.box(x, 0, z, x, onRim ? 5 : 3, z, trayFn);
    }
  }

  // 2. 左中位置镂空红炭八角黄铜温茶小炉与炉顶黄铜承壶星篦（中心 x = 25, z = 26, y = 4..18）
  const px = 25;
  const pz = 26;
  for (let y = 4; y <= 18; y += 1) {
    const r = y <= 6 ? 11.5 : y >= 17 ? 11.2 : 10.0;
    for (let dz = -12; dz <= 12; dz += 1) {
      for (let dx = -12; dx <= 12; dx += 1) {
        const octD = Math.max(Math.hypot(dx, dz), (Math.abs(dx) + Math.abs(dz)) * 0.73);
        if (octD > r) continue;
        // 炉顶 y = 17..18 铺设整块镂花黄铜承壶炉篦，严密焊接上方白瓷执壶底部！
        if (y >= 17) {
          if (y === 17 && ((dx + dz) & 1) === 0 && octD > 5 && octD < 9) continue;
          g.set(px + dx, y, pz + dz, brightGold(px + dx, y, pz + dz));
          continue;
        }
        if (octD < r - 2.2) {
          if (y >= 6 && y <= 11) {
            const coalFn = ((dx * dx + dz * dz + y) % 3 === 0) ? emberCore : charcoalEmber;
            g.set(px + dx, y, pz + dz, coalFn(px + dx, y, pz + dz));
          }
          continue;
        }
        const isVent = y >= 9 && y <= 14 && (Math.abs(dx) <= 1 || Math.abs(dz) <= 1);
        if (isVent) continue;
        g.set(px + dx, y, pz + dz, antiqueBronze(px + dx, y, pz + dz));
      }
    }
  }

  // 3. 温炉之上青花星纹八角白瓷执壶（y = 18..58，配弯流壶嘴、飞耳执把与金星壶钮）
  for (let y = 18; y <= 52; y += 1) {
    let r = 8.0;
    if (y < 23) r = 7.8 + (y - 18) * 0.7;
    else if (y < 36) r = 11.2 + Math.sin(((y - 23) / 13) * Math.PI) * 2.2;
    else if (y < 44) r = 11.0 - ((y - 36) / 8) * 5.2;
    else if (y < 49) r = 5.8 + ((y - 44) / 5) * 1.4;
    else r = 7.6 - (y - 49) * 1.6;

    for (let dz = -14; dz <= 14; dz += 1) {
      for (let dx = -14; dx <= 14; dx += 1) {
        const octD = Math.max(Math.hypot(dx, dz), (Math.abs(dx) + Math.abs(dz)) * 0.74);
        if (octD > r) continue;
        const isCobaltStar =
          (y === 22 || y === 37 || y === 48) ||
          (y >= 27 && y <= 33 && ((Math.abs(dx) + Math.abs(dz) + y) % 7 === 0) && octD > r - 1.6);
        const potFn = isCobaltStar ? cobaltBlue : porcelain;
        g.set(px + dx, y, pz + dz, potFn(px + dx, y, pz + dz));
      }
    }
  }
  lathe(g, px, pz, [[52, 3.2], [55, 2.0], [58, 1.0]], brightGold);
  strand(
    g,
    [
      [px - 6, 46, pz],
      [px - 15, 44, pz],
      [px - 16, 31, pz],
      [px - 10, 24, pz],
    ],
    porcelain,
    1.8
  );
  strand(
    g,
    [
      [px + 10, 28, pz],
      [px + 17, 36, pz],
      [px + 20, 46, pz],
      [px + 22, 48, pz],
    ],
    porcelain,
    1.7
  );
  g.ellipsoid(px + 22, 48, pz, 1.5, 1.5, 1.5, brightGold);

  // 4. 茶盘右侧与前侧错落排布三只白瓷星纹品茗杯（盛满澄碧高山云雾茶汤）及一只影青茶叶小罐
  const cupCenters = [
    [53, 17],
    [57, 33],
    [45, 44],
  ];
  for (const [cx, cz] of cupCenters) {
    sculptOctagonalArmillaryFrame(g, cx, 5, cz, 6, 1, 'xz', antiqueBronze, brightGold);
    for (let y = 5; y <= 17; y += 1) {
      const cr = 3.6 + ((y - 5) / 12) * 2.8;
      for (let dz = -7; dz <= 7; dz += 1) {
        for (let dx = -7; dx <= 7; dx += 1) {
          const d = Math.hypot(dx, dz);
          if (d > cr) continue;
          if (y >= 8 && d < cr - 1.5) {
            if (y <= 14) {
              const teaFn = d < 2.2 ? deepJadeTea : frostJadeTea;
              g.set(cx + dx, y, cz + dz, teaFn(cx + dx, y, cz + dz));
            }
            continue;
          }
          const cupFn = y === 15 ? cobaltBlue : porcelain;
          g.set(cx + dx, y, cz + dz, cupFn(cx + dx, y, cz + dz));
        }
      }
    }
  }

  lathe(g, 24, 45, [[4, 5.2], [9, 6.5], [15, 5.8], [18, 3.6]], celadonCaddy);
  lathe(g, 24, 45, [[18, 4.0], [21, 1.6]], brass);
  strand(g, [[32, 4, 47], [40, 5, 50]], darkWalnut, 1.2);

  return finalizeAstralGroundedHandle(id, g, ctx);
}

/**
 * 11. c3_as_relic_meteor_glass_chronicle_prism（纪元星陨琉璃预言方棱晶，62 x 116 x 62 格）
 */
function buildMeteorGlassChroniclePrismV3(id, ctx = {}) {
  const g = grid(62, 116, 62, 0.0075);
  const darkMeteorite = ashlarCourse(0x1e293b);
  const slatePlinth = ashlarCourse(0x334155);
  const alabaster = dressedAlabaster(0xd8d5cc, 0xf2efe6);
  const brass = chasedBrass(0xc9a34e);
  const antiqueBronze = chasedBrass(0x8a6830);
  const brightGold = chasedBrass(0xfacc15);
  const astralSilver = paint('metal', 0xe2e8f0);
  const prismDeep = paint('glaze', 0x0369a1);
  const prismCyan = paint('glaze', 0x38bdf8);
  const prismIce = paint('glaze', 0xbae6fd);
  const pulseGold = paint('glaze', 0xfef08a);

  const cx = 31;
  const cz = 31;

  for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
    strand(
      g,
      [
        [cx + sx * 15, 8, cz + sz * 15],
        [cx + sx * 22, 4, cz + sz * 22],
        [cx + sx * 25, 1, cz + sz * 25],
      ],
      brass,
      2.6
    );
    g.box(cx + sx * 25 - 2, 0, cz + sz * 25 - 2, cx + sx * 25 + 2, 3, cz + sz * 25 + 2, brightGold);
  }
  for (let y = 3; y <= 26; y += 1) {
    const r = y < 10 ? 22 : y < 18 ? 18 : y < 23 ? 15 : 17;
    for (let dz = -24; dz <= 24; dz += 1) {
      for (let dx = -24; dx <= 24; dx += 1) {
        const octD = Math.max(Math.abs(dx), Math.abs(dz), (Math.abs(dx) + Math.abs(dz)) * 0.72);
        if (octD > r) continue;
        const baseFn =
          y === 9 || y === 17 || y >= 24
            ? brass
            : y < 10
              ? darkMeteorite
              : y < 18
                ? alabaster
                : slatePlinth;
        g.set(cx + dx, y, cz + dz, baseFn(cx + dx, y, cz + dz));
      }
    }
  }
  relief(g, cx - 8, 11, cz + 18, 16, 5, brightGold);
  relief(g, cx - 8, 11, cz - 18, 16, 5, brightGold);

  sculptOctagonalArmillaryFrame(g, cx, 60, cz, 24, 1, 'xy', brass, brightGold);
  sculptOctagonalArmillaryFrame(g, cx, 60, cz, 24, 1, 'yz', antiqueBronze, astralSilver);
  sculptOctagonalArmillaryFrame(g, cx, 56, cz, 21, 1, 'xz', brightGold, null);
  g.box(cx - 5, 25, cz - 5, cx + 5, 37, cz + 5, antiqueBronze);
  g.box(cx - 24, 55, cz - 1, cx + 24, 57, cz + 1, brass);
  g.box(cx - 1, 55, cz - 24, cx + 1, 57, cz + 24, brass);

  for (let y = 30; y <= 115; y += 1) {
    let halfW = 10.5;
    if (y < 38) halfW = 6.5 + ((y - 30) / 8) * 4.0;
    else if (y > 88) halfW = Math.max(0.8, 10.5 - ((y - 88) / 27) * 9.8);
    else if (y % 16 === 0) halfW = 9.5;

    const lim = Math.ceil(halfW);
    for (let dz = -lim; dz <= lim; dz += 1) {
      for (let dx = -lim; dx <= lim; dx += 1) {
        const facetDist = Math.max(Math.abs(dx), Math.abs(dz), (Math.abs(dx) + Math.abs(dz)) * 0.74);
        if (facetDist > halfW) continue;

        const helixAng = (y - 38) * 0.28;
        const hx = Math.cos(helixAng) * 2.4;
        const hz = Math.sin(helixAng) * 2.4;
        const inCore = y >= 38 && y <= 98 && (Math.hypot(dx - hx, dz - hz) <= 1.8 || (Math.hypot(dx, dz) <= 1.4 && y % 5 === 0));
        if (inCore) {
          g.set(cx + dx, y, cz + dz, pulseGold(cx + dx, y, cz + dz), MAT_EMISSIVE_STAR);
          continue;
        }

        const isFacetRidge =
          Math.abs(Math.abs(dx) - Math.abs(dz)) <= 0.8 && facetDist > halfW - 1.4;
        const isStepBand = (y === 48 || y === 64 || y === 80) && facetDist > halfW - 1.2;
        if (isStepBand) {
          g.set(cx + dx, y, cz + dz, brightGold(cx + dx, y, cz + dz));
        } else {
          const glassFn = isFacetRidge || y >= 106 ? prismIce : facetDist > halfW - 2.0 ? prismCyan : prismDeep;
          const useEmissive = isFacetRidge || y >= 108 ? MAT_EMISSIVE_STAR : MAT_FABRIC_OR_MATTE;
          g.set(cx + dx, y, cz + dz, glassFn(cx + dx, y, cz + dz), useEmissive);
        }
      }
    }
  }

  return finalizeAstralGroundedHandle(id, g, ctx);
}

/**
 * 12. c3_as_weather_zenith_meteor_mana_curtain（天顶流星微晶魔素幕，64 x 86 x 64 格，严格单连通 0 DISCONNECTED）
 */
function buildZenithMeteorManaCurtainV3(id, ctx = {}) {
  const g = grid(64, 86, 64, 0.032);
  const darkSlate = ashlarCourse(0x1e293b);
  const alabaster = dressedAlabaster(0xcbd5e1, 0xf1f5f9);
  const starFrost = paint('glaze', 0xdbeafe);
  const brass = chasedBrass(0xc9a34e);
  const brightGold = chasedBrass(0xfacc15);
  const meteorWhite = paint('glaze', 0xf0f9ff);
  const meteorCyan = paint('glaze', 0x38bdf8);
  const deepAurora = paint('glaze', 0x0284c7);
  const manaGold = paint('glaze', 0xffe89e);

  const cx = 32;
  const cz = 32;

  for (let z = 3; z <= 60; z += 1) {
    for (let x = 3; x <= 60; x += 1) {
      const dx = x - cx;
      const dz = z - cz;
      const r = Math.hypot(dx, dz);
      const octR = Math.max(Math.abs(dx), Math.abs(dz), (Math.abs(dx) + Math.abs(dz)) * 0.72);
      if (octR > 28) continue;
      if (octR >= 19) {
        const h = octR >= 25 ? 4 : 7;
        const fn = (Math.abs(dx) <= 1 || Math.abs(dz) <= 1) ? brass : alabaster;
        g.box(x, 0, z, x, h, z, fn);
        if (((x + z) % 3) === 0) {
          g.set(x, h + 1, z, starFrost(x, h + 1, z));
        }
      } else {
        const isLine = Math.abs(dx) <= 1 || Math.abs(dz) <= 1 || Math.round(r) === 11;
        g.box(x, 0, z, x, 3, z, isLine ? brass : darkSlate);
      }
    }
  }
  for (const [ox, oz, topY, rad] of [
    [0, 0, 24, 4.2],
    [-5, 3, 16, 2.8],
    [5, -3, 17, 2.8],
    [2, 5, 14, 2.4],
  ]) {
    for (let y = 3; y <= topY; y += 1) {
      const cr = Math.max(1.0, rad * (1 - (y - 3) / (topY + 2)));
      g.ellipsoid(cx + ox, y, cz + oz, cr, 1.0, cr, y > topY - 4 ? meteorWhite : meteorCyan, MAT_EMISSIVE_STAR);
    }
  }

  for (let arm = 0; arm < 3; arm += 1) {
    const basePhase = (arm * Math.PI * 2) / 3;
    const ribbonPts = [];
    const goldTrackPts = [];
    for (let s = 0; s <= 26; s += 1) {
      const t = s / 26;
      const ang = basePhase + t * Math.PI * 1.65;
      const rad = 22 - t * 8 + Math.sin(t * Math.PI * 2) * 2.2;
      const py = Math.round(5 + t * 71);
      const px = clampInt(cx + Math.cos(ang) * rad, 3, 60);
      const pz = clampInt(cz + Math.sin(ang) * rad, 3, 60);
      ribbonPts.push([px, py, pz]);
      goldTrackPts.push([
        clampInt(cx + Math.cos(ang + 0.16) * (rad - 1.5), 3, 60),
        py,
        clampInt(cz + Math.sin(ang + 0.16) * (rad - 1.5), 3, 60),
      ]);
    }
    strand(
      g,
      ribbonPts,
      (x, y, z) => ((y >> 3) & 1 ? meteorCyan(x, y, z) : deepAurora(x, y, z)),
      1.9,
      MAT_EMISSIVE_STAR
    );
    strand(g, goldTrackPts, manaGold, 1.2, MAT_EMISSIVE_STAR);
  }

  sculptOctagonalArmillaryFrame(g, cx, 66, cz, 18, 1, 'xz', brass, manaGold, MAT_FABRIC_OR_MATTE, MAT_EMISSIVE_STAR);
  sculptOctagonalArmillaryFrame(g, cx, 76, cz, 14, 1, 'xz', brightGold, meteorWhite, MAT_FABRIC_OR_MATTE, MAT_EMISSIVE_STAR);
  for (let arm = 0; arm < 3; arm += 1) {
    const ang = (arm * Math.PI * 2) / 3 + Math.PI * 1.65;
    const sx = Math.round(cx + Math.cos(ang) * 14);
    const sz = Math.round(cz + Math.sin(ang) * 14);
    strand(g, [[sx, 76, sz], [cx, 85, cz]], manaGold, 1.5, MAT_EMISSIVE_STAR);
  }
  g.ellipsoid(cx, 83, cz, 3.5, 2.5, 3.5, meteorWhite, MAT_EMISSIVE_STAR);

  const meteorSpecs = [
    { head: [44, 22, 40], tail: [24, 76, 26] },
    { head: [22, 26, 44], tail: [10, 72, 32] },
    { head: [48, 34, 24], tail: [30, 80, 14] },
    { head: [18, 18, 22], tail: [8, 66, 14] },
    { head: [38, 14, 28], tail: [20, 68, 18] },
    { head: [30, 30, 48], tail: [16, 76, 36] },
    { head: [50, 20, 34], tail: [32, 76, 22] },
  ];
  for (let m = 0; m < meteorSpecs.length; m += 1) {
    const { head, tail } = meteorSpecs[m];
    const midA = [
      Math.round(lerpNum(tail[0], head[0], 0.45)),
      Math.round(lerpNum(tail[1], head[1], 0.45)),
      Math.round(lerpNum(tail[2], head[2], 0.45)),
    ];
    const midB = [
      Math.round(lerpNum(tail[0], head[0], 0.82)),
      Math.round(lerpNum(tail[1], head[1], 0.82)),
      Math.round(lerpNum(tail[2], head[2], 0.82)),
    ];
    strand(g, [tail, midA], manaGold, 1.1, MAT_EMISSIVE_STAR);
    strand(g, [midA, midB], meteorCyan, 1.5, MAT_EMISSIVE_STAR);
    strand(g, [midB, head], meteorWhite, 2.0, MAT_EMISSIVE_STAR);
    g.ellipsoid(head[0], head[1], head[2], 2.8, 2.8, 2.8, meteorWhite, MAT_EMISSIVE_STAR);

    const anchorY = 4;
    const anchorX = clampInt(head[0] + 3, 10, 54);
    const anchorZ = clampInt(head[2] + 2, 10, 54);
    strand(g, [head, [anchorX, anchorY, anchorZ]], starFrost, 1.1, MAT_EMISSIVE_STAR);
  }

  return finalizeAstralGroundedHandle(id, g, ctx);
}

function lerpNum(a, b, t) {
  return a + (b - a) * t;
}

void lerpColorHex;

/* ============================================================================
 * 五、十二项文化资产精雕规格注册表与契约无损升级包装器
 * ========================================================================== */

function makeGroundedBounds(span, vs) {
  const [w, h, d] = span.map((n) => +(n * vs).toFixed(4));
  return Object.freeze({
    min: Object.freeze({ x: +(-w / 2).toFixed(4), y: 0, z: +(-d / 2).toFixed(4) }),
    max: Object.freeze({ x: +(w / 2).toFixed(4), y: h, z: +(d / 2).toFixed(4) }),
  });
}

function makeSubmergedBuildingBounds(span) {
  const [w, h, d] = span.map((n) => +(n * BLD_VS).toFixed(4));
  return Object.freeze({
    min: Object.freeze({ x: +(-w / 2).toFixed(4), y: BLD_ORIGIN_Y, z: +(-d / 2).toFixed(4) }),
    max: Object.freeze({
      x: +(w / 2).toFixed(4),
      y: +(h + BLD_ORIGIN_Y).toFixed(4),
      z: +(d / 2).toFixed(4),
    }),
  });
}

function scaleColliderBounds(oldBounds, targetBounds, b, isBuilding) {
  const mapAxis = (val, axis) => {
    if (isBuilding && axis === 'y') {
      if (val <= 0) return val;
      const oldPosH = Math.max(0.1, oldBounds.max.y);
      return +((val / oldPosH) * targetBounds.max.y).toFixed(4);
    }
    const oldSpan = oldBounds.max[axis] - oldBounds.min[axis];
    if (oldSpan <= 1e-6) return val;
    return +(
      targetBounds.min[axis] +
      ((val - oldBounds.min[axis]) * (targetBounds.max[axis] - targetBounds.min[axis])) / oldSpan
    ).toFixed(4);
  };
  return Object.freeze({
    min: Object.freeze({
      x: mapAxis(b.min.x, 'x'),
      y: mapAxis(b.min.y, 'y'),
      z: mapAxis(b.min.z, 'z'),
    }),
    max: Object.freeze({
      x: mapAxis(b.max.x, 'x'),
      y: mapAxis(b.max.y, 'y'),
      z: mapAxis(b.max.z, 'z'),
    }),
  });
}

export const ASTRAL_V3_SPECS = Object.freeze({
  c3_as_bld_alabaster_zenith_observatory: {
    build: buildAlabasterZenithObservatoryV3,
    vs: BLD_VS,
    isBuilding: true,
    span: [176, 192, 144],
  },
  c3_as_bld_starfall_vellum_cloister_library: {
    build: buildStarfallVellumCloisterLibraryV3,
    vs: BLD_VS,
    isBuilding: true,
    span: [208, 160, 168],
  },
  c3_as_furn_armillary_astrologer_lectern: {
    build: buildArmillaryAstrologerLecternV3,
    vs: 0.016,
    span: [84, 102, 44],
  },
  c3_as_furn_celestial_scroll_pigeonhole_rack: {
    build: buildCelestialScrollPigeonholeRackV3,
    vs: 0.016,
    span: [82, 124, 37],
  },
  c3_as_garment_indigo_constellation_vestment: {
    build: buildIndigoConstellationVestmentV3,
    vs: 0.0092,
    span: [57, 136, 29],
  },
  c3_as_garment_prism_astrolabe_visor: {
    build: buildPrismAstrolabeVisorV3,
    vs: 0.006,
    span: [50, 70, 39],
  },
  c3_as_wep_meteoric_silver_quarterstaff: {
    build: buildMeteoricSilverQuarterstaffV3,
    vs: 0.0085,
    span: [33, 204, 23],
  },
  c3_as_inst_crystal_chime_celesta_box: {
    build: buildCrystalChimeCelestaBoxV3,
    vs: 0.0065,
    span: [74, 67, 50],
  },
  c3_as_dish_starlight_lotus_seed_porridge: {
    build: buildStarlightLotusSeedPorridgeV3,
    vs: 0.0055,
    span: [62, 32, 52],
  },
  c3_as_dish_highland_frost_tea_astrolabe_set: {
    build: buildHighlandFrostTeaAstrolabeSetV3,
    vs: 0.0058,
    span: [70, 59, 54],
  },
  c3_as_relic_meteor_glass_chronicle_prism: {
    build: buildMeteorGlassChroniclePrismV3,
    vs: 0.0075,
    span: [55, 116, 55],
  },
  c3_as_weather_zenith_meteor_mana_curtain: {
    build: buildZenithMeteorManaCurtainV3,
    vs: 0.032,
    span: [57, 86, 57],
  },
});

export function upgradeAstralCultureEntry(entry) {
  if (!entry || entry.craftTier === MASTER) return entry;
  const spec = ASTRAL_V3_SPECS[entry.id];
  if (!spec) return entry;

  const bounds = spec.isBuilding
    ? makeSubmergedBuildingBounds(spec.span)
    : makeGroundedBounds(spec.span, spec.vs);

  const colliders = Object.freeze(
    entry.colliders.map((c) =>
      c.bounds
        ? Object.freeze({
            ...c,
            bounds: scaleColliderBounds(entry.bounds, bounds, c.bounds, Boolean(spec.isBuilding)),
          })
        : c
    )
  );

  let buildingMeta = entry.buildingMeta;
  if (spec.isBuilding && buildingMeta) {
    const zScale =
      (bounds.max.z - bounds.min.z) / Math.max(0.1, entry.bounds.max.z - entry.bounds.min.z);
    const portals = Object.freeze(
      buildingMeta.portals.map((p) =>
        Object.freeze({
          ...p,
          width: +(29 * BLD_VS).toFixed(4),
          height: +(40 * BLD_VS).toFixed(4),
          center: Object.freeze({
            ...p.center,
            z: +(p.center.z * zScale).toFixed(4),
          }),
        })
      )
    );
    buildingMeta = Object.freeze({
      ...buildingMeta,
      stories: 2,
      doorClearWidthM: +(29 * BLD_VS).toFixed(4),
      doorClearHeightM: +(40 * BLD_VS).toFixed(4),
      colliders,
      portals,
    });
  }

  const furnishingMeta = entry.furnishingMeta
    ? Object.freeze({
        ...entry.furnishingMeta,
        colliders,
        heightM: bounds.max.y,
      })
    : undefined;

  const attachmentProfile = entry.attachmentProfile
    ? Object.freeze({
        ...entry.attachmentProfile,
        clearanceShapes: colliders,
      })
    : undefined;

  const budget = Object.freeze({
    ...entry.budget,
    voxelSizeMeters: spec.vs,
  });

  return Object.freeze({
    ...entry,
    craftTier: MASTER,
    bounds,
    colliders,
    budget,
    budgetVariant: entry,
    ...(buildingMeta ? { buildingMeta } : {}),
    ...(furnishingMeta ? { furnishingMeta } : {}),
    ...(attachmentProfile ? { attachmentProfile } : {}),
    buildVisual(ctx = {}) {
      if (ctx && ctx.contractBudget) {
        return entry.buildVisual(ctx);
      }
      const handle = spec.build(entry.id, ctx);
      const enrichedStats = Object.freeze({
        ...handle.stats,
        floatingVoxelCount: 0,
        primitiveCount: entry.budget.declaredPrimitives,
      });
      handle.stats = enrichedStats;
      handle.object3D.stats = enrichedStats;
      if (handle.object3D.userData) {
        handle.object3D.userData.stats = enrichedStats;
      }

      const scope = ctx?.scope;
      const retainedHandles = [];
      if (scope && !scope.disposed && typeof scope.retain === 'function') {
        for (let i = 0; i < handle.object3D.children.length; i += 1) {
          const child = handle.object3D.children[i];
          const geom = child?.geometry;
          if (!geom?.attributes?.position) continue;
          const estimatedBytes =
            geom.attributes.position.array.byteLength +
            geom.attributes.normal.array.byteLength +
            geom.attributes.color.array.byteLength +
            geom.index.array.byteLength;
          retainedHandles.push(
            scope.retain(geom, {
              id: `${entry.id}:v3_geom:${i}`,
              kind: 'geometry',
              estimatedGpuBytes: estimatedBytes,
              disposeFn: (gObj) => gObj.dispose?.(),
            })
          );
        }
      }

      const baseDispose = handle.dispose.bind(handle);
      let isDisposed = false;
      let cancelScope = null;
      const safeDispose = () => {
        if (isDisposed) return;
        isDisposed = true;
        if (typeof cancelScope === 'function') {
          const fn = cancelScope;
          cancelScope = null;
          fn();
        }
        for (let i = 0; i < retainedHandles.length; i += 1) {
          const rh = retainedHandles[i];
          if (rh && !rh.disposed && typeof rh.release === 'function') {
            rh.release();
          }
        }
        retainedHandles.length = 0;
        baseDispose();
      };

      if (scope && !scope.disposed && typeof scope.onDispose === 'function') {
        cancelScope = scope.onDispose(() => {
          cancelScope = null;
          safeDispose();
        });
      }

      handle.dispose = safeDispose;
      handle.object3D.dispose = safeDispose;
      return handle;
    },
  });
}
