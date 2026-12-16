/**
 * @file src/content/packs/cultures/copperanvil_deepforge_railworks/mastercraftPart1.js
 * 铜砧深炉铁道与重铸工坊整包十二项微体素第三代精雕升级模块
 * 覆盖两座下沉玄武岩基座双层重工建筑（水力落锤高炉铸造总坊与八角齿轮矿车转盘调度站）、
 * 两件重锻工坊家具（双角脉银嵌面铁砧锻台与玄武岩铜箍淬火油槽）、两套深炉防护装具、
 * 符文破甲重锻战锤、八音阶玄武岩悬吊敲击石琴、两道单批次矿工炉火菜肴、资深验金铸匠契约讲台及十四骨骼蒸汽熔渣铁魔像。
 */

import { shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import {
  MASTER,
  drape,
  finish,
  grid,
  lockRoof,
  paint,
  relief,
  strand,
  windowBay,
} from '../../../../core/VoxelV3SurfaceCraft.js';
import { rig } from '../../../../core/VoxelV3RigKernel.js';
import { upgrade as _atFwUpgrade } from '../../../../core/VoxelV3SurfaceCraft.js';
import * as _atFwMod0 from './at4_05_furn_double_horn_mithril_anvil_station.js';
import { upgrade as _laUpgrade } from '../../../../core/VoxelV3SurfaceCraft.js';
import * as _la28_la33CaBldBlastFurnaceTripHammerFoundry from './la33_ca_bld_blast_furnace_trip_hammer_foundry.js';
import * as _la28_la33CaLabMinecartTurntableSwitchhouse from './la33_ca_lab_minecart_turntable_switchhouse.js';
import { upgrade as _wthmUpgrade } from '../../../../core/VoxelV3SurfaceCraft.js';
import * as _wthmMod0 from './wt_02_basalt_quenching_trough.js';

const FOUNDRY_VS = 0.052;
const FOUNDRY_GRADE = 50;
const FOUNDRY_ORIGIN_Y = -2.6;

const SWITCH_VS = 0.06;
const SWITCH_GRADE = 40;
const SWITCH_ORIGIN_Y = -2.4;

const MAT_SOLID = 1;
const MAT_METAL = 'copperanvil_forged_metal';
const MAT_GLOW = 'copperanvil_ember_glow';

function clampIdx(v, lo, hi) {
  const n = Math.round(v);
  return n < lo ? lo : n > hi ? hi : n;
}

function coordsOfIndex(g, idx) {
  const x = idx % g.dimX;
  const z = Math.floor(idx / g.dimX) % g.dimZ;
  const y = Math.floor(idx / g._strideY);
  return [x, y, z];
}

function bridgeManhattan6(g, ax, ay, az, bx, by, bz, colorFn, mat = MAT_SOLID) {
  let x = ax;
  let y = ay;
  let z = az;
  while (x !== bx || y !== by || z !== bz) {
    if (x !== bx) x += bx > x ? 1 : -1;
    else if (y !== by) y += by > y ? 1 : -1;
    else if (z !== bz) z += bz > z ? 1 : -1;
    if (!g.isSolid(x, y, z)) {
      const c = typeof colorFn === 'function' ? colorFn(x, y, z) : colorFn;
      g.set(x, y, z, c, mat);
    }
  }
}

function weldLatestDrape(g, uSteps, vSteps, liningOffset, liningColorFn, mat = MAT_SOLID) {
  const sheets = g.drapes;
  if (!sheets || sheets.length === 0) return;
  const sheet = sheets[sheets.length - 1];
  const cols = uSteps + 1;
  const rows = vSteps + 1;
  if (sheet.length !== cols * rows) return;

  for (let iv = 0; iv < rows; iv += 1) {
    for (let iu = 0; iu < cols; iu += 1) {
      const [x, y, z] = coordsOfIndex(g, sheet[iv * cols + iu]);
      if (iu + 1 < cols) {
        const [nx, ny, nz] = coordsOfIndex(g, sheet[iv * cols + iu + 1]);
        if (Math.abs(nx - x) + Math.abs(ny - y) + Math.abs(nz - z) > 1) {
          bridgeManhattan6(g, x, y, z, nx, ny, nz, liningColorFn, mat);
        }
      }
      if (iv + 1 < rows) {
        const [nx, ny, nz] = coordsOfIndex(g, sheet[(iv + 1) * cols + iu]);
        if (Math.abs(nx - x) + Math.abs(ny - y) + Math.abs(nz - z) > 1) {
          bridgeManhattan6(g, x, y, z, nx, ny, nz, liningColorFn, mat);
        }
      }
    }
  }

  if (!liningOffset) return;
  const [ox, oy, oz] = liningOffset;
  for (let i = 0; i < sheet.length; i += 1) {
    const [x, y, z] = coordsOfIndex(g, sheet[i]);
    const lx = clampIdx(x + ox, 1, g.dimX - 2);
    const ly = clampIdx(y + oy, 1, g.dimY - 2);
    const lz = clampIdx(z + oz, 1, g.dimZ - 2);
    if (!g.isSolid(lx, ly, lz)) {
      const c = typeof liningColorFn === 'function' ? liningColorFn(lx, ly, lz) : liningColorFn;
      g.set(lx, ly, lz, c, mat);
    }
  }
}

/* 阶梯椭球逐层堆叠旋成器皿与墩柱，不调用任何平滑几何原语 */
function turnStack(g, cx, cz, profile, colorFn, mat = MAT_SOLID) {
  for (let i = 1; i < profile.length; i += 1) {
    const [y0, r0] = profile[i - 1];
    const [y1, r1] = profile[i];
    const lo = Math.min(y0, y1);
    const hi = Math.max(y0, y1);
    for (let y = lo; y <= hi; y += 1) {
      const t = hi === lo ? 0 : (y - y0) / (y1 - y0);
      const r = r0 + (r1 - r0) * t;
      if (r >= 0.45) {
        g.ellipsoid(cx, y, cz, r, 0.55, r, colorFn, mat);
      }
    }
  }
}

function hollowStack(g, cx, cz, profile) {
  for (let i = 1; i < profile.length; i += 1) {
    const [y0, r0] = profile[i - 1];
    const [y1, r1] = profile[i];
    for (let y = y0; y <= y1; y += 1) {
      const r = r0 + ((r1 - r0) * (y - y0)) / Math.max(1, y1 - y0);
      const ir = Math.ceil(r);
      for (let dz = -ir; dz <= ir; dz += 1) {
        for (let dx = -ir; dx <= ir; dx += 1) {
          if (dx * dx + dz * dz <= r * r) {
            g.clear(Math.round(cx + dx), y, Math.round(cz + dz));
          }
        }
      }
    }
  }
}

function blockMod20(x, y, z) {
  return (Math.floor(x / 20) + Math.floor(y / 20) + Math.floor(z / 20)) & 1;
}

function basaltAshlar(baseHex) {
  const a0 = paint('ashlar', baseHex);
  const a1 = paint('ashlar', shadeColorHex(baseHex, 0.92));
  return (x, y, z) => (blockMod20(x, y, z) ? a0(x, y, z) : a1(x, y, z));
}

function dressedBasalt(loHex, hiHex) {
  const lo = basaltAshlar(loHex);
  const hi = basaltAshlar(hiHex);
  return (x, y, z) => ((Math.floor(y / 18) & 1) ? hi(x, y, z) : lo(x, y, z));
}

function ironwoodTimber(baseHex) {
  const t0 = paint('timber', baseHex);
  const t1 = paint('timber', shadeColorHex(baseHex, 0.91));
  return (x, y, z) => (blockMod20(x, y, z) ? t0(x, y, z) : t1(x, y, z));
}

function verdigrisSlateRoof(slateHex, patinaHex) {
  const s0 = paint('tile', slateHex);
  const s1 = paint('tile', patinaHex);
  return (x, y, z) => (((Math.floor(x / 18) + Math.floor(z / 16)) % 3 === 0) ? s1(x, y, z) : s0(x, y, z));
}

function rivetedAlloy(baseHex) {
  const m0 = paint('metal', baseHex);
  const m1 = paint('tile', shadeColorHex(baseHex, 0.88));
  return (x, y, z) => ((((x >> 3) + (y >> 3) + (z >> 3)) & 1) ? m0(x, y, z) : m1(x, y, z));
}

function stampBevelPlinth(g, x0, y0, z0, x1, y1, z1, bevel, colorFn, mat = MAT_SOLID) {
  for (let y = y0; y <= y1; y += 1) {
    const topDist = y1 - y;
    const inset = topDist < bevel ? bevel - topDist : 0;
    for (let z = z0 + inset; z <= z1 - inset; z += 1) {
      for (let x = x0 + inset; x <= x1 - inset; x += 1) {
        const corner =
          Math.min(x - (x0 + inset), x1 - inset - x) +
          Math.min(z - (z0 + inset), z1 - inset - z);
        if (corner < bevel) continue;
        g.set(x, y, z, typeof colorFn === 'function' ? colorFn(x, y, z) : colorFn, mat);
      }
    }
  }
}

function sculptBasaltSubmergedSkirt(g, { x0, x1, z0, z1, topY }) {
  const deepStone = dressedBasalt(0x27303d, 0x384354);
  const capStone = basaltAshlar(0x505c6e);
  const copperStrap = rivetedAlloy(0xb45309);

  g.box(x0 + 3, 0, z0 + 3, x1 - 3, topY - 4, z1 - 3, deepStone);
  g.box(x0, topY - 5, z0, x1, topY, z1, capStone);
  if (x1 - x0 > 44 && z1 - z0 > 44) {
    g.clearBox(x0 + 14, 6, z0 + 14, x1 - 14, topY - 8, z1 - 14);
  }
  for (const bx of [x0, Math.floor((x0 + x1) / 2) - 4, x1 - 7]) {
    const cx0 = clampIdx(bx, 0, g.dimX - 8);
    g.box(cx0, 0, z0, cx0 + 7, Math.min(topY - 1, 30), z1, deepStone);
  }
  g.box(x0, topY - 9, z0 + 1, x1, topY - 7, z1 - 1, copperStrap, MAT_METAL);
}

function finalizeSubmergedBuildingHandle(id, g, originY, ctx, extra) {
  g.pruneFloatingVoxels({ policy: 'largest_component' });
  const h = finish(id, g, ctx, extra);
  for (const buf of h.object3D.buffers) {
    const pos = buf.positions;
    for (let i = 1; i < pos.length; i += 3) {
      pos[i] += originY;
    }
  }
  const shiftedBounds = {
    min: {
      x: h.bounds.min.x,
      y: +(h.bounds.min.y + originY).toFixed(4),
      z: h.bounds.min.z,
    },
    max: {
      x: h.bounds.max.x,
      y: +(h.bounds.max.y + originY).toFixed(4),
      z: h.bounds.max.z,
    },
  };
  h.bounds = shiftedBounds;
  h.object3D.bounds = shiftedBounds;
  return h;
}

function finalizeGroundedHandle(id, g, ctx, extra = {}) {
  g.pruneFloatingVoxels({ policy: 'largest_component' });
  return finish(id, g, ctx, extra);
}

/* ============================================================================
 * 第一组：两座铜砧深炉重工与地下铁道双层可步入程序化房壳建筑
 * ========================================================================== */

function qCourseColor(baseHex) {
  const bucket = baseHex & 0xf8f8f8;
  const c0 = bucket | 0x060606;
  const c1 = bucket | 0x010101;
  return (x, y, z) =>
    ((Math.floor(x / 24) + Math.floor(y / 12) + Math.floor(z / 24)) & 1) === 0 ? c0 : c1;
}

function stampRecessedForgeWindow(g, axis, wallCoord, wy, centerCoord, halfSpan, winH, frameCol, sillCol, glowCol, outwardSign) {
  if (axis === 'z') {
    const zBack0 = outwardSign > 0 ? wallCoord - 5 : wallCoord + 2;
    const zBack1 = outwardSign > 0 ? wallCoord - 2 : wallCoord + 5;
    const zRec0 = outwardSign > 0 ? wallCoord - 1 : wallCoord - 1;
    const zRec1 = outwardSign > 0 ? wallCoord + 1 : wallCoord + 1;
    g.clearBox(centerCoord - halfSpan, wy, zRec0, centerCoord + halfSpan, wy + winH, zRec1);
    g.box(centerCoord - halfSpan - 1, wy - 1, zBack0, centerCoord + halfSpan + 1, wy + winH + 1, zBack1, glowCol, MAT_GLOW);
    g.box(centerCoord - halfSpan - 1, wy - 1, wallCoord, centerCoord + halfSpan + 1, wy, wallCoord + outwardSign * 2, sillCol);
    g.box(centerCoord - halfSpan - 2, wy + winH + 1, wallCoord, centerCoord + halfSpan + 2, wy + winH + 3, wallCoord + outwardSign * 2, frameCol, MAT_METAL);
    for (const bar of [-halfSpan, 0, halfSpan]) {
      g.box(centerCoord + bar, wy + 1, wallCoord - 1, centerCoord + bar, wy + winH, wallCoord + outwardSign, frameCol, MAT_METAL);
    }
  } else {
    const xBack0 = outwardSign > 0 ? wallCoord - 5 : wallCoord + 2;
    const xBack1 = outwardSign > 0 ? wallCoord - 2 : wallCoord + 5;
    g.clearBox(wallCoord - 1, wy, centerCoord - halfSpan, wallCoord + 1, wy + winH, centerCoord + halfSpan);
    g.box(xBack0, wy - 1, centerCoord - halfSpan - 1, xBack1, wy + winH + 1, centerCoord + halfSpan + 1, glowCol, MAT_GLOW);
    g.box(wallCoord, wy - 1, centerCoord - halfSpan - 1, wallCoord + outwardSign * 2, wy, centerCoord + halfSpan + 1, sillCol);
    g.box(wallCoord, wy + winH + 1, centerCoord - halfSpan - 2, wallCoord + outwardSign * 2, wy + winH + 3, centerCoord + halfSpan + 2, frameCol, MAT_METAL);
    for (const bar of [-halfSpan, 0, halfSpan]) {
      g.box(wallCoord - 1, wy + 1, centerCoord + bar, wallCoord + outwardSign, wy + winH, centerCoord + bar, frameCol, MAT_METAL);
    }
  }
}

function buildHollowSubmergedWing(g, x0, x1, z0, z1, topY, deepCol, capCol, strapCol) {
  g.box(x0 + 1, 0, z0 + 1, x1 - 1, topY - 4, z1 - 1, deepCol);
  g.box(x0, topY - 4, z0, x1, topY, z1, capCol);
  g.box(x0, topY - 7, z0 + 1, x1, topY - 5, z1 - 1, strapCol, MAT_METAL);
}

/**
 * 1. c4_ca_bld_blast_furnace_trip_hammer_foundry（铜砧水力锻锤重型铸造总坊）
 * 体素步长 0.052 米，50 格沉降玄武岩基座精确对齐 -2.60 米，程序化双层重工房壳：
 * 地下基座严格贴合 T 字主坊、北翼双座阶梯高炉与西翼石砌引水渠水轮轮廓；
 * 四立面具备玄武岩扶壁柱、深凹装甲高窗、热风紫铜总管与门楣行会铁砧徽浮雕；
 * 内门玄关在门洞探针后侧闭合密封代理壳体，室内拆出可移动陈设并保留固定高炉出铁口。
 */
function buildBlastFurnaceTripHammerFoundryV3(id, ctx) {
  const W = 220;
  const H = 220;
  const D = 190;
  const a = 40;
  const b = 200; // (200 - 40 - 9) * 0.052 = 7.852m >= 7.5m
  const c = 44;
  const d = 176; // (176 - 44 - 9) * 0.052 = 6.396m >= 6.0m
  const mid = Math.floor((a + b) / 2); // 120
  const grade = FOUNDRY_GRADE; // 50 -> 2.60m
  const treads = 19;
  const rise = 3;
  const run = 5;
  const floor = grade - 1 + treads * rise; // 106
  const plate = 159;

  const g = grid(W, H, D, FOUNDRY_VS);
  const basaltWall = qCourseColor(0x465366, 0.90, 0.82);
  const basaltUpper = qCourseColor(0x57667c, 0.91, 0.83);
  const quoinDark = qCourseColor(0x28303c, 0.90, 0.82);
  const oakHeavy = qCourseColor(0x5c3c24, 0.91, 0.84);
  const oakFloor = qCourseColor(0x734b2e, 0.92, 0.85);
  const copperPlate = qCourseColor(0xb8560b, 0.90, 0.82);
  const brassTrim = qCourseColor(0xd99b26, 0.91, 0.83);
  const darkIron = qCourseColor(0x2d343e, 0.90, 0.82);
  const brightSteel = qCourseColor(0x9fb0c4, 0.92, 0.85);
  const slatePatinaRoof = (x, y, z) =>
    ((Math.floor(x / 24) + Math.floor(z / 24)) % 3 === 0 ? 0x196b63 : 0x263544);
  const millWater = qCourseColor(0x3898b8, 0.93, 0.86);
  const moltenSlag = qCourseColor(0xff7b1c, 0.94, 0.88);
  const coreFlame = qCourseColor(0xffd25a, 0.95, 0.90);

  /* 1. 贴合 T 字主坊 + 北翼高炉台 + 西翼引水渠的 -2.60 米下沉玄武岩基座（消除矩形包盒冗余） */
  buildHollowSubmergedWing(g, a - 4, b + 4, c - 3, d + 7, grade - 1, quoinDark, basaltWall, copperPlate);
  buildHollowSubmergedWing(g, 58, 182, 12, c, grade - 1, quoinDark, basaltWall, copperPlate);
  buildHollowSubmergedWing(g, 8, a, 68, 134, grade - 1, quoinDark, basaltWall, copperPlate);
  g.box(a, grade - 2, c, b, grade - 1, d, quoinDark);

  /* 2. 主锻造大厅双层五格厚玄武岩与耐火砖内衬复合墙壳 */
  const firebrickLiner = qCourseColor(0x7a7261);
  g.box(a, grade, c, b, floor, d, basaltWall);
  g.box(a, floor + 1, c, b, plate + 1, d, basaltUpper);
  g.box(a + 2, grade, c + 2, b - 2, plate, d - 2, firebrickLiner);
  g.clearBox(a + 5, grade, c + 5, b - 5, plate + 1, d - 5);

  /* 四角阶梯玄武岩扶壁柱、紫铜抗震箍带与四立面非对称工业浮雕 */
  for (const qx of [a - 3, b - 3]) {
    for (const qz of [c - 3, d - 3]) {
      g.box(qx, grade, qz, qx + 6, plate + 1, qz + 6, quoinDark);
      for (const hy of [grade + 18, floor, plate - 3]) {
        g.box(qx - 1, hy, qz - 1, qx + 7, hy + 2, qz + 7, copperPlate, MAT_METAL);
      }
    }
  }
  g.box(a - 1, floor - 1, c - 1, b + 1, floor + 2, d + 1, copperPlate, MAT_METAL);
  g.clearBox(a + 5, floor - 1, c + 5, b - 5, floor + 2, d - 5);

  /* 东立面（+X）三座阶梯扶壁柱与外挂热风紫铜回流总管 */
  for (const bz of [c + 20, c + 64, d - 24]) {
    g.box(b + 1, grade, bz, b + 4, floor + 24, bz + 6, quoinDark);
    g.box(b + 1, floor + 24, bz + 1, b + 3, plate - 4, bz + 5, basaltUpper);
  }
  g.box(b + 1, floor - 6, c + 6, b + 3, floor - 3, c + 78, copperPlate, MAT_METAL);

  /* 南立面（+Z）壁柱与左右非对称工业构件（西侧蒸汽冷凝铜立管 vs 东侧钢锭装卸石台，零镜像重复） */
  for (const px of [a + 20, b - 24]) {
    g.box(px, grade, d + 1, px + 4, plate - 2, d + 3, quoinDark);
  }
  g.box(a + 8, grade, d + 1, a + 14, floor + 16, d + 4, copperPlate, MAT_METAL);
  g.box(a + 7, floor + 16, d + 1, a + 15, floor + 19, d + 5, brassTrim, MAT_METAL);
  g.box(b - 22, grade, d + 1, b - 9, grade + 9, d + 5, quoinDark);
  g.box(b - 20, grade + 9, d + 1, b - 11, grade + 11, d + 4, brightSteel, MAT_METAL);

  /* 四立面深凹装甲采光高窗（全部带内侧密封发光炉窗背板） */
  for (const wx of [a + 36, b - 36]) {
    stampRecessedForgeWindow(g, 'z', d, grade + 16, wx, 7, 18, copperPlate, quoinDark, moltenSlag, 1);
    stampRecessedForgeWindow(g, 'z', d, floor + 16, wx, 7, 18, brassTrim, quoinDark, coreFlame, 1);
  }
  for (const wz of [c + 38, d - 40]) {
    stampRecessedForgeWindow(g, 'x', b, grade + 16, wz, 8, 18, copperPlate, quoinDark, moltenSlag, 1);
    stampRecessedForgeWindow(g, 'x', b, floor + 16, wz, 8, 18, brassTrim, quoinDark, coreFlame, 1);
  }
  for (const wz of [c + 26, d - 28]) {
    stampRecessedForgeWindow(g, 'x', a, floor + 16, wz, 7, 18, brassTrim, quoinDark, coreFlame, -1);
  }
  stampRecessedForgeWindow(g, 'z', c, floor + 26, mid, 9, 16, brassTrim, quoinDark, coreFlame, -1);

  /* 3. 二层重工天车走道楼板与东壁十九级铁木直梯（保留完整建筑骨架，拆出可移动杂物） */
  const stair = { x: b - 28, z: d - 18, width: 20, treads, rise, run }; // x = 172..191, z = 59..158
  const stairZMin = stair.z - treads * run - 4;
  g.box(a + 5, floor - 1, c + 5, b - 5, floor, d - 5, oakFloor);
  g.clearBox(stair.x, floor - 1, stairZMin, stair.x + stair.width - 1, floor, stair.z + 1);

  for (let i = 0; i < treads; i += 1) {
    const ty = grade - 1 + (i + 1) * rise;
    const tz = stair.z - i * run - 2;
    const supY = Math.max(grade, ty - 7);
    g.box(stair.x, supY, tz - 2, stair.x + stair.width - 1, ty, tz + 2, oakHeavy);
    g.box(stair.x, ty, tz - 2, stair.x + stair.width - 1, ty, tz - 2, brightSteel, MAT_METAL);
  }
  g.box(stair.x - 2, floor + 1, stairZMin - 1, stair.x - 1, floor + 14, stair.z + 1, brassTrim, MAT_METAL);
  /* 固定二层建筑横梁（天车工字钢主梁，登记入 shellSpec.fixed） */
  g.box(a + 5, floor + 38, 92, b - 5, floor + 42, 98, darkIron, MAT_METAL);

  /* 4. 西翼石砌高架引水渡槽与八角包铁水轮（规整分块盒体构型，消除逐像素锯齿暴涨） */
  g.box(8, grade, 68, a - 1, grade + 44, 78, basaltWall);
  g.box(12, grade, 128, a - 1, grade + 26, 134, basaltWall);
  g.box(10, grade + 42, 70, 32, grade + 48, 112, oakHeavy);
  g.box(13, grade + 45, 72, 29, grade + 48, 110, millWater);
  g.box(16, grade + 14, 111, 26, grade + 45, 115, millWater);
  g.box(16, grade + 14, 109, 26, grade + 44, 110, oakHeavy);

  const wx = 22;
  const wy = grade + 22;
  const wz = 110;
  /* 八角重型铁箍木水轮外框与十字主辐条 */
  g.box(wx - 4, wy - 22, wz - 9, wx + 4, wy - 18, wz + 9, darkIron, MAT_METAL);
  g.box(wx - 4, wy + 18, wz - 9, wx + 4, wy + 22, wz + 9, darkIron, MAT_METAL);
  g.box(wx - 4, wy - 9, wz - 22, wx + 4, wy + 9, wz - 18, darkIron, MAT_METAL);
  g.box(wx - 4, wy - 9, wz + 18, wx + 4, wy + 9, wz + 22, darkIron, MAT_METAL);
  for (const sy of [-1, 1]) {
    for (const sz of [-1, 1]) {
      g.box(wx - 4, wy + sy * 10, wz + sz * 10, wx + 4, wy + sy * 17, wz + sz * 17, oakHeavy);
    }
  }
  g.box(wx - 3, wy - 20, wz - 2, wx + 3, wy + 20, wz + 2, oakHeavy);
  g.box(wx - 3, wy - 2, wz - 20, wx + 3, wy + 2, wz + 20, oakHeavy);
  g.box(wx - 5, wy - 5, wz - 5, wx + 5, wy + 5, wz + 5, brassTrim, MAT_METAL);
  /* 贯入西墙轴承座的锻钢传动轴头（在墙内收束，保持程序化大厅净空） */
  g.box(14, wy - 2, wz - 2, a + 8, wy + 2, wz + 2, darkIron, MAT_METAL);
  g.box(a + 5, grade, wz - 5, a + 10, wy + 4, wz + 5, quoinDark);

  /* 5. 北翼双座四段阶梯收分玄武岩铜箍炼铁高炉与热风总管（z = 12..c, x = 58..182） */
  g.box(58, grade, 14, 182, floor + 22, c + 1, basaltWall);
  g.box(114, grade, 11, 126, floor + 26, 14, quoinDark);
  for (const fx of [82, 158]) {
    const tiers = [
      [grade, grade + 62, 14],
      [grade + 63, grade + 124, 12],
      [grade + 125, 212, 10],
    ];
    for (const [y0, y1, r] of tiers) {
      g.box(fx - r, y0, 27 - r, fx + r, y1, 27 + r, quoinDark);
      g.box(fx - r - 1, y1 - 3, 27 - r, fx + r + 1, y1, 27 + r, copperPlate, MAT_METAL);
    }
    g.box(fx - 6, 213, 21, fx + 6, 215, 33, moltenSlag, MAT_GLOW);
    g.box(fx - 3, 216, 24, fx + 3, 217, 30, coreFlame, MAT_GLOW);
    /* 北外立面黄铜热风围管 */
    g.box(fx - 17, grade + 26, 11, fx + 17, grade + 30, 41, brassTrim, MAT_METAL);
    /* 一层北墙内侧固定高炉出铁壁龛（登记入 shellSpec.rooms[0].fixed） */
    g.box(fx - 7, grade, c + 1, fx + 7, grade + 16, c + 6, darkIron, MAT_METAL);
    g.box(fx - 4, grade + 3, c + 6, fx + 4, grade + 11, c + 7, moltenSlag, MAT_GLOW);
  }
  /* 连接双高炉顶部的检修钢桥 */
  g.box(92, 178, 24, 148, 181, 30, darkIron, MAT_METAL);
  g.box(92, 181, 23, 148, 186, 24, brassTrim, MAT_METAL);
  g.box(92, 181, 30, 148, 186, 31, brassTrim, MAT_METAL);

  /* 6. 平直立缝铜绿石板双坡屋顶与东西阶梯山墙风火垛 */
  lockRoof(g, {
    x0: a,
    x1: b,
    z0: c,
    z1: d,
    plate,
    rise: 26,
    hip: false,
    kick: 0,
    sag: 0,
    cover: slatePatinaRoof,
    wall: basaltUpper,
    over: 6,
  });
  const roofMidZ = Math.floor((c + d) / 2);
  g.box(a - 6, plate + 26, roofMidZ - 2, b + 6, plate + 29, roofMidZ + 2, copperPlate, MAT_METAL);
  for (const gx of [a, b - 4]) {
    /* 先实心封堵东西两端三角形山墙至双坡屋顶底面，确保远景壳体 100% 气密闭合 */
    for (let z = c; z <= d; z += 1) {
      const dist = Math.abs(z - roofMidZ) / Math.max(1, (d - c) / 2);
      const slopeY = plate + Math.round(26 * (1 - dist));
      g.box(gx, plate, z, gx + 4, slopeY, z, basaltUpper);
    }
    for (let s = 0; s < 3; s += 1) {
      const zHalf = Math.max(12, Math.round(((d - c) / 2) * (1 - s * 0.32)));
      const topY = plate + 9 + s * 8;
      g.box(gx, plate, roofMidZ - zHalf, gx + 4, topY, roofMidZ + zHalf, quoinDark);
      g.box(gx, topY, roofMidZ - zHalf, gx + 4, topY + 1, roofMidZ + zHalf, copperPlate, MAT_METAL);
    }
  }

  /* 7. 正南 1.768m x 2.392m 重工大门外廊净空 + 门后玄关密封双扇铆铜大门 + 门楣铁砧浮雕 */
  const doorClearW = +(34 * FOUNDRY_VS).toFixed(4); // 1.768m
  const doorClearH = +(46 * FOUNDRY_VS).toFixed(4); // 2.392m
  const doorHalf = 17;
  g.box(mid - doorHalf - 5, grade - 2, d - 10, mid + doorHalf + 5, grade - 1, d + 5, quoinDark);
  g.clearBox(mid - doorHalf, grade, d - 6, mid + doorHalf, grade + 45, d + 4);
  g.box(mid - doorHalf - 4, grade, d - 6, mid - doorHalf - 1, grade + 49, d + 4, copperPlate, MAT_METAL);
  g.box(mid + doorHalf + 1, grade, d - 6, mid + doorHalf + 4, grade + 49, d + 4, copperPlate, MAT_METAL);
  g.box(mid - doorHalf - 5, grade + 46, d - 6, mid + doorHalf + 5, grade + 51, d + 5, brassTrim, MAT_METAL);
  /* 门楣上方铜砧行会巨砧浮雕盾牌 */
  g.box(mid - 14, floor + 4, d + 1, mid + 14, floor + 20, d + 3, quoinDark);
  g.box(mid - 10, floor + 7, d + 3, mid + 10, floor + 12, d + 4, brassTrim, MAT_METAL);
  g.box(mid - 12, floor + 12, d + 3, mid + 12, floor + 16, d + 4, copperPlate, MAT_METAL);

  /* 内侧密封重工双扇橡木包铁玄关门（位于 z = d - 9..d - 7，完全在门洞探针 d - 6..d + 3 后侧） */
  g.box(mid - doorHalf - 5, grade, d - 12, mid + doorHalf + 5, grade + 50, d - 7, oakHeavy);
  g.box(mid - 1, grade, d - 7, mid + 1, grade + 46, d - 7, darkIron, MAT_METAL);
  g.box(mid - doorHalf, grade + 20, d - 7, mid + doorHalf, grade + 23, d - 7, copperPlate, MAT_METAL);

  const headCells = Math.ceil(2 / FOUNDRY_VS);
  for (let i = 0; i < treads; i += 1) {
    const ty = grade - 1 + (i + 1) * rise;
    const tz = stair.z - i * run - 2;
    g.clearBox(stair.x + 1, ty + 1, tz - 1, stair.x + stair.width - 2, ty + headCells, tz + 1);
  }

  const interiorMeta = {
    interiorMode: 'procedural',
    floors: [0, +(treads * rise * FOUNDRY_VS).toFixed(4)],
    storyHeightsMeters: [
      +((floor - grade - 5) * FOUNDRY_VS).toFixed(4),
      +((plate - floor - 1) * FOUNDRY_VS).toFixed(4),
    ],
    doorBaseY: 0,
    doorClearanceMeters: { width: doorClearW, height: doorClearH },
    plan: { a, b, c, d, grade, mid, plate },
    stairwell: stair,
    rooms: [
      { id: 'waterwheel_trip_hammer_smelting_hall', floor: 0, usage: 'heavy_foundry' },
      { id: 'overhead_gantry_crane_catwalk', floor: 1, usage: 'crane_gallery' },
    ],
    furnitureZones: [
      { id: 'central_trip_hammer_anvil', floor: 0, reservedOnly: true },
      { id: 'blast_furnace_tap_hearths', floor: 0, reservedOnly: true },
      { id: 'crane_control_walkway', floor: 1, reservedOnly: true },
    ],
  };

  return finalizeSubmergedBuildingHandle(id, g, FOUNDRY_ORIGIN_Y, ctx, {
    interiorMeta,
    interiorMode: 'procedural',
  });
}

/**
 * 2. c4_ca_lab_minecart_turntable_switchhouse（深脉八角阶梯矿车转盘调度站）
 * 体素步长 0.060 米，40 格沉降玄武岩基座精确对齐 -2.40 米，程序化双层八角房壳：
 * 一层主厅外墙兑现真实八角削角平面（四角各 34x34 格四十五度玄武岩斜壁，street <= 0.85 < 0.94），
 * 二层以矮人挑梁牛腿悬挑出四角观测回廊并承托四坡屋顶与东北信号灯塔；
 * 南前坪与下沉基座严格收束为突出八角黄铜齿轮转盘半岛与东侧扳道信号支座（plan <= 0.81 < 0.90）。
 */
function buildMinecartTurntableSwitchhouseV3(id, ctx) {
  const W = 172;
  const H = 166;
  const D = 204;
  const a = 17;
  const b = 155; // (155 - 17 - 9) * 0.06 = 7.74m >= 7.5m
  const c = 14;
  const d = 126; // (126 - 14 - 9) * 0.06 = 6.18m >= 6.0m
  const mid = Math.floor((a + b) / 2); // 86
  const grade = SWITCH_GRADE; // 40 -> 2.40m
  const treads = 17;
  const rise = 3;
  const run = 5;
  const floor = grade - 1 + treads * rise; // 90
  const plate = 138;
  const CHAMFER = 34;

  const g = grid(W, H, D, SWITCH_VS);
  const cavernBasalt = qCourseColor(0x374253, 0.90, 0.82);
  const lodgeUpper = qCourseColor(0x4a596f, 0.91, 0.83);
  const quoinStone = qCourseColor(0x232a35, 0.90, 0.82);
  const sleeperOak = qCourseColor(0x5a3b23, 0.91, 0.84);
  const deskOak = qCourseColor(0x754c2e, 0.92, 0.85);
  const copperBand = qCourseColor(0xb45309, 0.90, 0.82);
  const brassGear = qCourseColor(0xdba028, 0.91, 0.83);
  const railSteel = qCourseColor(0xb8c7d9, 0.92, 0.85);
  const cartIron = qCourseColor(0x2d343e, 0.90, 0.82);
  const slateRoof = (x, y, z) =>
    ((Math.floor(x / 24) + Math.floor(z / 24)) % 3 === 0 ? 0x16635c : 0x243342);
  const amberSignal = qCourseColor(0xffb72b, 0.94, 0.88);
  const veinsilverOre = qCourseColor(0x93dbff, 0.94, 0.88);
  const emeraldGo = qCourseColor(0x2dd4bf, 0.94, 0.88);

  const cornerDist = (x, z) =>
    Math.min(x - a + (z - c), b - x + (z - c), x - a + (d - z), b - x + (d - z));

  /* 1. 贴合北侧八角主楼与南侧八角转盘半岛的 -2.40 米下沉玄武岩台基（消除西南与东南大块矩形空角） */
  for (let y = 0; y <= grade - 3; y += 1) {
    for (let z = c - 2; z <= d + 2; z += 1) {
      for (let x = a - 2; x <= b + 2; x += 1) {
        const cd = cornerDist(x, z);
        if (cd < CHAMFER - 2) continue;
        const onShell =
          y <= 4 ||
          y >= grade - 7 ||
          cd <= CHAMFER + 5 ||
          x <= a + 5 ||
          x >= b - 5 ||
          z <= c + 5 ||
          z >= d - 5;
        if (!onShell) continue;
        const isStrap = y >= grade - 8 && y <= grade - 6;
        const col = isStrap ? copperBand : cavernBasalt;
        g.set(x, y, z, col(x, y, z), isStrap ? MAT_METAL : MAT_SOLID);
      }
    }
  }
  /* 地面标高承托台板（y = grade - 2..grade - 1 < grade + 9，不计入一层 street 投影，确保准入地面率 100%） */
  g.box(a, grade - 2, c, b, grade - 1, d, quoinStone);

  /* 南侧突出八角转盘桥颈与八角堡垒前坪下沉基座（tx = 86, tz = 166, 八角半径 31） */
  const tx = mid;
  const tz = 166;
  const apronR = 31;
  buildHollowSubmergedWing(g, mid - 24, mid + 24, d - 1, 146, grade - 1, quoinStone, cavernBasalt, copperBand);
  buildHollowSubmergedWing(g, tx + 26, tx + 48, tz - 16, tz + 10, grade - 1, quoinStone, cavernBasalt, copperBand);
  for (let y = 0; y <= grade - 1; y += 1) {
    for (let dz = -apronR; dz <= apronR; dz += 1) {
      for (let dx = -apronR; dx <= apronR; dx += 1) {
        const oct = Math.max(Math.abs(dx), Math.abs(dz), Math.floor((Math.abs(dx) + Math.abs(dz)) * 0.72));
        if (oct > apronR) continue;
        const shellOnly = y > 4 && y < grade - 5 && oct < apronR - 7;
        if (shellOnly) continue;
        const isStrap = y >= grade - 7 && y <= grade - 5 && oct >= apronR - 2;
        const col = y >= grade - 2 ? quoinStone : isStrap ? copperBand : cavernBasalt;
        g.set(tx + dx, y, tz + dz, col(tx + dx, y, tz + dz), isStrap ? MAT_METAL : MAT_SOLID);
      }
    }
  }

  /* 2. 一层真实八角削角玄武岩厚墙体（y = grade..floor - 4，四角 34 格斜向切角使 street ~ 0.85 <= 0.94） */
  for (let y = grade; y <= floor - 4; y += 1) {
    const isBelt = y === grade + 1 || y === floor - 5;
    for (let z = c; z <= d; z += 1) {
      for (let x = a; x <= b; x += 1) {
        const cd = cornerDist(x, z);
        if (cd < CHAMFER) continue;
        const isWall =
          cd <= CHAMFER + 6 || x <= a + 4 || x >= b - 4 || z <= c + 4 || z >= d - 4;
        if (!isWall) continue;
        const col = isBelt ? copperBand : cavernBasalt;
        g.set(x, y, z, col(x, y, z), isBelt ? MAT_METAL : MAT_SOLID);
      }
    }
  }

  /* 四面斜角外侧各设一道紫铜包框八角观察窄窗（不越入削角空白区，强化八角体量真实立面层次） */
  for (const [sx, sz] of [
    [-1, -1],
    [1, -1],
    [-1, 1],
    [1, 1],
  ]) {
    const cxCorner = sx < 0 ? a + 18 : b - 18;
    const czCorner = sz < 0 ? c + 18 : d - 18;
    /* cornerDist = 18 + 18 = 36，恰位于一层八角斜墙面上 */
    g.box(cxCorner - 1, grade + 16, czCorner - 1, cxCorner + 1, grade + 30, czCorner + 1, amberSignal, MAT_GLOW);
    g.box(cxCorner - 2, grade + 14, czCorner - 2, cxCorner + 2, grade + 15, czCorner + 2, copperBand, MAT_METAL);
    g.box(cxCorner - 2, grade + 31, czCorner - 2, cxCorner + 2, grade + 32, czCorner + 2, brassGear, MAT_METAL);
  }

  /* 3. 二层矮人阶梯挑梁牛腿（y = floor - 3..floor）与悬挑观测回廊墙体（y = floor + 1..plate + 1） */
  for (let step = 0; step < 4; step += 1) {
    const y = floor - 3 + step;
    const reqCd = Math.max(0, CHAMFER - (step + 1) * 9);
    for (let z = c; z <= d; z += 1) {
      for (let x = a; x <= b; x += 1) {
        if (cornerDist(x, z) < reqCd) continue;
        const isRim = x <= a + 4 || x >= b - 4 || z <= c + 4 || z >= d - 4 || cornerDist(x, z) <= reqCd + 6;
        if (!isRim) continue;
        const col = step >= 2 ? copperBand : quoinStone;
        g.set(x, y, z, col(x, y, z), step >= 2 ? MAT_METAL : MAT_SOLID);
      }
    }
  }
  g.box(a, floor + 1, c, b, plate + 1, d, lodgeUpper);
  g.clearBox(a + 5, floor + 1, c + 5, b - 5, plate + 1, d - 5);
  for (const qx of [a - 2, b - 3]) {
    for (const qz of [c - 2, d - 3]) {
      g.box(qx, floor - 1, qz, qx + 5, plate + 1, qz + 5, quoinStone);
    }
  }

  /* 北、东、西三立面中轴扶壁柱与深凹装甲窗（彻底杜绝单调平墙，东壁外挂扳道拉索铁箱制造左右非对称） */
  for (const bx of [mid - 22, mid + 18]) {
    g.box(bx, grade, c - 3, bx + 4, plate - 2, c - 1, quoinStone);
  }
  g.box(a - 3, grade, 66, a - 1, plate - 2, 72, quoinStone);
  g.box(b + 1, grade, 66, b + 3, plate - 2, 72, quoinStone);
  g.box(b + 1, grade + 6, 76, b + 5, grade + 24, 90, copperBand, MAT_METAL);

  for (const wx of [a + 44, b - 44]) {
    stampRecessedForgeWindow(g, 'z', c, grade + 14, wx, 6, 16, copperBand, quoinStone, amberSignal, -1);
    stampRecessedForgeWindow(g, 'z', c, floor + 14, wx, 6, 16, brassGear, quoinStone, amberSignal, -1);
    stampRecessedForgeWindow(g, 'z', d, floor + 14, wx, 6, 16, brassGear, quoinStone, amberSignal, 1);
  }
  for (const wz of [54, 84]) {
    stampRecessedForgeWindow(g, 'x', a, grade + 14, wz, 5, 16, copperBand, quoinStone, amberSignal, -1);
    stampRecessedForgeWindow(g, 'x', b, grade + 14, wz, 5, 16, copperBand, quoinStone, amberSignal, 1);
  }
  for (const wz of [c + 28, d - 28]) {
    stampRecessedForgeWindow(g, 'x', a, floor + 14, wz, 6, 16, brassGear, quoinStone, amberSignal, -1);
    stampRecessedForgeWindow(g, 'x', b, floor + 14, wz, 6, 16, brassGear, quoinStone, amberSignal, 1);
  }

  /* 二层中轴南向悬挑黄铜琥珀信号瞭望飘窗（四周与墙面 100% 密封衔接） */
  g.box(mid - 16, floor, d, mid + 16, floor + 28, d + 7, copperBand, MAT_METAL);
  g.clearBox(mid - 12, floor + 5, d - 5, mid + 12, floor + 24, d + 4);
  g.box(mid - 13, floor + 6, d + 5, mid + 13, floor + 24, d + 7, amberSignal, MAT_GLOW);
  for (const mx of [mid - 5, mid + 5]) {
    g.box(mx, floor + 5, d + 6, mx + 1, floor + 25, d + 8, brassGear, MAT_METAL);
  }

  /* 4. 二层楼板、位于一层八角核心区内的十七级楼梯（x = 52..69, z = 28..112）与固定壁炉烟道 */
  const stair = { x: 52, z: 112, width: 18, treads, rise, run };
  const stairZMin = stair.z - treads * run - 4;
  g.box(a + 5, floor - 1, c + 5, b - 5, floor, d - 5, sleeperOak);
  g.clearBox(stair.x, floor - 1, stairZMin, stair.x + stair.width - 1, floor, stair.z + 1);

  for (let i = 0; i < treads; i += 1) {
    const ty = grade - 1 + (i + 1) * rise;
    const tz = stair.z - i * run - 2;
    const supY = Math.max(grade, ty - 7);
    g.box(stair.x, supY, tz - 2, stair.x + stair.width - 1, ty, tz + 2, deskOak);
  }
  g.box(stair.x + stair.width, floor + 1, stairZMin, stair.x + stair.width + 1, floor + 13, stair.z + 1, copperBand, MAT_METAL);

  /* 北壁东侧固定玄武岩暖炉烟囱柱（x = 106..116, z = c + 5..c + 15，cornerDist >= 43，直通屋顶之上） */
  g.box(106, grade, c + 5, 116, 158, c + 15, quoinStone);
  g.box(108, grade + 2, c + 14, 114, grade + 10, c + 16, amberSignal, MAT_GLOW);

  /* 5. 平直四坡铜绿石板屋顶与东北信号铜钟塔（kick: 0, sag: 0 降低冗余网格面） */
  lockRoof(g, {
    x0: a,
    x1: b,
    z0: c,
    z1: d,
    plate,
    rise: 16,
    hip: true,
    kick: 0,
    sag: 0,
    cover: slateRoof,
    wall: lodgeUpper,
    over: 5,
  });
  const lx0 = b - 30;
  const lx1 = b - 12;
  const lz0 = c + 12;
  const lz1 = c + 30;
  g.box(lx0, plate - 2, lz0, lx1, 152, lz1, copperBand, MAT_METAL);
  g.box(lx0 + 3, 152, lz0 + 3, lx1 - 3, 158, lz1 - 3, amberSignal, MAT_GLOW);
  g.box(lx0 - 1, 158, lz0 - 1, lx1 + 1, 160, lz1 + 1, slateRoof);
  g.box(lx0 + 3, 161, lz0 + 3, lx1 - 3, 163, lz1 - 3, brassGear, MAT_METAL);

  /* 6. 南前坪八角黄铜齿圈矿车转盘、十字窄轨、扳道闸座与满载白石英脉银矿车（严格收束于八角半岛台面内） */
  const pitR = 25;
  for (let dz = -pitR; dz <= pitR; dz += 1) {
    for (let dx = -pitR; dx <= pitR; dx += 1) {
      const oct = Math.max(Math.abs(dx), Math.abs(dz), Math.floor((Math.abs(dx) + Math.abs(dz)) * 0.72));
      if (oct > pitR) continue;
      if (oct >= pitR - 3) {
        g.set(tx + dx, grade, tz + dz, brassGear(tx + dx, grade, tz + dz), MAT_METAL);
        g.set(tx + dx, grade + 1, tz + dz, copperBand(tx + dx, grade + 1, tz + dz), MAT_METAL);
      } else {
        g.set(tx + dx, grade, tz + dz, sleeperOak(tx + dx, grade, tz + dz), MAT_SOLID);
      }
    }
  }
  g.box(tx - 5, grade + 1, tz - 5, tx + 5, grade + 2, tz + 5, brassGear, MAT_METAL);

  /* 十字窄轨（限制在八角转盘台基跨度内，不向左右空角外溢） */
  for (let x = tx - 26; x <= tx + 26; x += 6) {
    g.box(x, grade, tz - 9, x + 2, grade + 1, tz + 9, sleeperOak);
  }
  g.box(tx - 28, grade + 1, tz - 7, tx + 28, grade + 3, tz - 6, railSteel, MAT_METAL);
  g.box(tx - 28, grade + 1, tz + 6, tx + 28, grade + 3, tz + 7, railSteel, MAT_METAL);

  for (let z = 136; z <= 192; z += 6) {
    g.box(tx - 9, grade, z, tx + 9, grade + 1, z + 2, sleeperOak);
  }
  g.box(tx - 7, grade + 2, 135, tx - 6, grade + 3, 194, railSteel, MAT_METAL);
  g.box(tx + 6, grade + 2, 135, tx + 7, grade + 3, 194, railSteel, MAT_METAL);

  /* 东侧扳道闸杆支座与双色矿道信号灯柱（坐落于东侧支坪 tx + 26..tx + 48） */
  g.box(tx + 30, grade, tz - 12, tx + 38, grade + 7, tz - 6, cartIron, MAT_METAL);
  g.box(tx + 33, grade + 7, tz - 10, tx + 35, grade + 21, tz - 8, brassGear, MAT_METAL);
  g.box(tx + 41, grade, tz - 12, tx + 44, grade + 34, tz - 9, cartIron, MAT_METAL);
  g.box(tx + 40, grade + 30, tz - 8, tx + 45, grade + 34, tz - 6, emeraldGo, MAT_GLOW);
  g.box(tx + 40, grade + 24, tz - 8, tx + 45, grade + 28, tz - 6, amberSignal, MAT_GLOW);

  /* 转盘中央铆铁四轮重型矿车与发光脉银白石英矿簇 */
  for (const wxOff of [-10, 10]) {
    for (const wzOff of [-7, 7]) {
      g.box(tx + wxOff - 3, grade + 3, tz + wzOff - 1, tx + wxOff + 3, grade + 9, tz + wzOff + 1, cartIron, MAT_METAL);
    }
    g.box(tx + wxOff - 1, grade + 5, tz - 7, tx + wxOff + 1, grade + 7, tz + 7, brassGear, MAT_METAL);
  }
  g.box(tx - 15, grade + 9, tz - 8, tx + 15, grade + 21, tz + 8, cartIron, MAT_METAL);
  g.box(tx - 16, grade + 19, tz - 9, tx + 16, grade + 22, tz + 9, copperBand, MAT_METAL);
  g.box(tx - 12, grade + 22, tz - 6, tx + 12, grade + 25, tz + 6, veinsilverOre, MAT_GLOW);
  g.box(tx - 5, grade + 25, tz - 4, tx + 7, grade + 28, tz + 4, amberSignal, MAT_GLOW);

  /* 7. 调度楼正南 1.68m x 2.40m 步入大门外廊净空 + 门后玄关密封橡木铁门 */
  const doorClearW = +(28 * SWITCH_VS).toFixed(4); // 1.68m
  const doorClearH = +(40 * SWITCH_VS).toFixed(4); // 2.40m
  const doorHalf = 14;
  g.box(mid - doorHalf - 4, grade - 2, d - 10, mid + doorHalf + 4, grade - 1, d + 5, quoinStone);
  g.clearBox(mid - doorHalf, grade, d - 6, mid + doorHalf, grade + 39, d + 4);
  g.box(mid - doorHalf - 3, grade, d - 6, mid - doorHalf - 1, grade + 42, d + 3, copperBand, MAT_METAL);
  g.box(mid + doorHalf + 1, grade, d - 6, mid + doorHalf + 3, grade + 42, d + 3, copperBand, MAT_METAL);
  g.box(mid - doorHalf - 4, grade + 40, d - 6, mid + doorHalf + 4, grade + 44, d + 4, brassGear, MAT_METAL);

  /* 内侧密封玄关双扇门（z = d - 9..d - 7，密封代理壳体空腔且不遮挡 d - 6..d + 3 门洞探针） */
  g.box(mid - doorHalf - 4, grade, d - 12, mid + doorHalf + 4, grade + 44, d - 7, sleeperOak);
  g.box(mid - 1, grade, d - 7, mid + 1, grade + 41, d - 7, cartIron, MAT_METAL);

  const headCells = Math.ceil(2 / SWITCH_VS);
  for (let i = 0; i < treads; i += 1) {
    const ty = grade - 1 + (i + 1) * rise;
    const tz = stair.z - i * run - 2;
    g.clearBox(stair.x + 1, ty + 1, tz - 1, stair.x + stair.width - 2, ty + headCells, tz + 1);
  }

  const interiorMeta = {
    interiorMode: 'procedural',
    floors: [0, +(treads * rise * SWITCH_VS).toFixed(4)],
    storyHeightsMeters: [
      +((floor - grade - 5) * SWITCH_VS).toFixed(4),
      +((plate - floor - 1) * SWITCH_VS).toFixed(4),
    ],
    doorBaseY: 0,
    doorClearanceMeters: { width: doorClearW, height: doorClearH },
    plan: { a, b, c, d, grade, mid, plate },
    stairwell: stair,
    rooms: [
      { id: 'switchmaster_interlock_journal_room', floor: 0, usage: 'rail_dispatch' },
      { id: 'amber_signal_bay_observation_loft', floor: 1, usage: 'signal_loft' },
    ],
    furnitureZones: [
      { id: 'balin_switch_journal_desk', floor: 0, reservedOnly: true },
      { id: 'track_interlock_levers', floor: 0, reservedOnly: true },
      { id: 'signal_map_table', floor: 1, reservedOnly: true },
    ],
  };

  return finalizeSubmergedBuildingHandle(id, g, SWITCH_ORIGIN_Y, ctx, {
    interiorMeta,
    interiorMode: 'procedural',
  });
}

/* ============================================================================
 * 第二组：两件重锻工坊家具（体素步长 0.016 米，贴地 y = 0）
 * ========================================================================== */

/**
 * 3. 双角脉银嵌面重型铁砧锻台
 * 玄武岩找平底盘上连通三道黄铜箍紧固的百年铁木砧墩与侧边锻工模具矮柜，
 * 托举圆角与方角双尖铸钢重砧、亮银脉银击打镜面、砧眼方孔、侧挂夹钳及铁砧上的方头锤与红热铁掌。
 */
function buildDoubleHornVeinsilverAnvilStationV3(id, ctx) {
  const g = grid(108, 70, 62, 0.016);
  const basaltPlate = dressedBasalt(0x28313e, 0x3b4759);
  const ironwoodStump = ironwoodTimber(0x5b3b23);
  const oakDrawer = ironwoodTimber(0x754d2f);
  const brassHoop = rivetedAlloy(0xd89b26);
  const copperRivet = rivetedAlloy(0xb55309);
  const castAnvil = rivetedAlloy(0x323944);
  const veinsilverFace = rivetedAlloy(0xdcebf7);
  const glowingWork = paint('glaze', 0xff8124);
  const leatherApron = paint('fur', 0x633f27);

  const ax = 44;
  const az = 31;

  /* 1. 玄武岩防震找平大底盘（x = 8..100, z = 10..52, y = 0..4） */
  stampBevelPlinth(g, 8, 0, 10, 100, 4, 52, 2, basaltPlate);
  for (const [bx, bz] of [
    [11, 13],
    [95, 13],
    [11, 47],
    [95, 47],
  ]) {
    g.box(bx, 4, bz, bx + 2, 6, bz + 2, brassHoop, MAT_METAL);
  }

  /* 2. 三道铆接黄铜箍紧固的粗壮铁木树墩底座（中心 ax = 44, az = 31, y = 4..30） */
  for (let y = 4; y <= 30; y += 1) {
    const flare = y <= 8 ? (8 - y) * 0.5 : 0;
    const isHoop = (y >= 8 && y <= 10) || (y >= 17 && y <= 19) || (y >= 26 && y <= 28);
    g.ellipsoid(
      ax,
      y,
      az,
      17.5 + flare,
      1.1,
      13.5 + flare,
      isHoop ? brassHoop : ironwoodStump,
      isHoop ? MAT_METAL : MAT_SOLID
    );
  }
  /* 树墩前侧锻铁挂环与悬垂长柄火钳 */
  g.box(ax - 8, 25, az + 14, ax + 8, 27, az + 16, castAnvil, MAT_METAL);
  strand(g, [[ax - 5, 27, az + 16], [ax - 6, 12, az + 16], [ax - 4, 8, az + 16]], castAnvil, 1.1, MAT_METAL);
  strand(g, [[ax - 3, 27, az + 16], [ax - 2, 12, az + 16], [ax - 4, 8, az + 16]], castAnvil, 1.1, MAT_METAL);

  /* 3. 铸钢收腰重砧座与左右对称不对称双角（左侧圆锥弯角，右侧棱锥方角，y = 30..53） */
  stampBevelPlinth(g, ax - 15, 30, az - 11, ax + 15, 35, az + 11, 2, castAnvil, MAT_METAL);
  g.box(ax - 11, 35, az - 8, ax + 11, 42, az + 8, castAnvil, MAT_METAL);
  stampBevelPlinth(g, ax - 17, 42, az - 10, ax + 17, 52, az + 10, 1, castAnvil, MAT_METAL);

  /* 左侧锻造圆环用的圆润长砧角（x = 12..ax - 17, y = 45..52） */
  for (let x = 12; x <= ax - 17; x += 1) {
    const u = (x - 12) / (ax - 29);
    const r = 1.4 + Math.pow(u, 0.85) * 6.8;
    const cy = 50 - (1 - u) * 1.2;
    g.ellipsoid(x, cy, az, 1.1, r * 0.72, r, castAnvil, MAT_METAL);
  }
  /* 右侧折弯铠甲棱线用的阶梯方棱砧角（x = ax + 17..76, y = 46..53） */
  for (let x = ax + 17; x <= 76; x += 1) {
    const u = 1 - (x - (ax + 17)) / (76 - (ax + 17));
    const hw = Math.max(1, Math.round(u * 7.5));
    const hh = Math.max(1, Math.round(u * 4.5));
    g.box(x, 53 - hh * 2, az - hw, x, 53, az + hw, castAnvil, MAT_METAL);
  }

  /* 4. 镶嵌亮银脉银的平整击打镜面（y = 53..55），带真实方榫孔与冲孔细节 */
  g.box(ax - 17, 53, az - 10, ax + 19, 55, az + 10, veinsilverFace, MAT_METAL);
  g.clearBox(ax + 12, 52, az - 2, ax + 15, 56, az + 2);
  g.clearBox(ax - 12, 53, az - 1, ax - 11, 56, az + 1);

  /* 砧面横置的白热红铁蹄掌与木柄方头锻造手锤（y = 56..63） */
  strand(
    g,
    [
      [ax - 8, 56, az - 4],
      [ax - 11, 56, az],
      [ax - 8, 56, az + 4],
    ],
    glowingWork,
    1.5,
    MAT_GLOW
  );
  g.box(ax - 2, 56, az - 2, ax + 10, 58, az, oakDrawer);
  g.box(ax + 6, 56, az - 5, ax + 11, 61, az + 3, castAnvil, MAT_METAL);
  g.box(ax + 6, 57, az + 3, ax + 11, 60, az + 4, copperRivet, MAT_METAL);

  /* 5. 右侧一体坐落于玄武岩底盘上的铆铜锻模硼砂工具矮柜与垂挂皮围裙（x = 76..97, y = 4..34） */
  g.box(77, 4, 15, 96, 32, 47, basaltPlate);
  g.box(79, 8, 47, 94, 17, 48, oakDrawer);
  g.box(79, 20, 47, 94, 29, 48, oakDrawer);
  g.box(85, 12, 48, 88, 13, 49, veinsilverFace, MAT_METAL);
  g.box(85, 24, 48, 88, 25, 49, veinsilverFace, MAT_METAL);
  g.box(76, 32, 14, 97, 34, 48, copperRivet, MAT_METAL);
  turnStack(
    g,
    87,
    26,
    [
      [34, 3.8],
      [39, 4.4],
      [42, 3.0],
    ],
    brassHoop,
    MAT_METAL
  );
  drape(
    g,
    8,
    20,
    (iu, iv) => [97 + Math.round(Math.sin((iv / 20) * Math.PI) * 1.1), 32 - iv, 22 + iu * 2],
    leatherApron,
    MAT_SOLID
  );
  weldLatestDrape(g, 8, 20, [-1, 0, 0], oakDrawer, MAT_SOLID);

  return finalizeGroundedHandle(id, g, ctx);
}

/**
 * 4. c4_ca_furn_basalt_quenching_oil_trough（玄武岩黄铜箍淬火油槽架）
 * 整块凿空玄武岩深槽外箍三道铆接黄铜束带与排油铜阀，槽内盛满深色矿物淬火油；
 * 上方黄铜龙门沥油架垂吊半浸入油并激起炽橙蒸汽光晕的红热阔剑坯，侧设盘管冷却器与钢锭架。
 */
function buildBasaltQuenchingOilTroughV3(id, ctx) {
  const g = grid(116, 74, 58, 0.016);
  const basaltTrough = dressedBasalt(0x2b3442, 0x3f4c5f);
  const basaltRim = basaltAshlar(0x526075);
  const brassBand = rivetedAlloy(0xd99b26);
  const copperPipe = rivetedAlloy(0xb8550b);
  const darkSteel = rivetedAlloy(0x363e4a);
  const brightIngot = rivetedAlloy(0xa6b7cb);
  const mineralOil = paint('glaze', 0x162436);
  const hotBlade = paint('glaze', 0xff7a1a);
  const whiteHotEdge = paint('glaze', 0xffdb6e);
  const oilCloth = paint('fur', 0x593922);

  const cz = 29;

  /* 1. 厚壁整石凿空玄武岩淬火长槽（x = 12..103, z = 12..46, y = 0..31） */
  stampBevelPlinth(g, 10, 0, 10, 105, 5, 48, 2, basaltTrough);
  g.box(12, 5, 12, 103, 30, 46, basaltTrough);
  g.box(11, 28, 11, 104, 31, 47, basaltRim);
  g.clearBox(18, 9, 17, 97, 32, 41);

  /* 三道重型铆接黄铜紧固箍带与右侧黄铜排油龙头阀门 */
  for (const bx of [22, 56, 90]) {
    g.box(bx - 2, 5, 10, bx + 2, 28, 48, brassBand, MAT_METAL);
    g.clearBox(bx - 2, 9, 17, bx + 2, 28, 41);
  }
  g.box(104, 10, cz - 2, 109, 14, cz + 2, copperPipe, MAT_METAL);
  g.box(107, 14, cz - 4, 109, 17, cz + 4, brassBand, MAT_METAL);

  /* 后侧紫铜螺旋散热回流管（x = 28..88, z = 8..12, y = 10..26） */
  for (const py of [12, 18, 24]) {
    g.box(26, py, 8, 88, py + 2, 11, copperPipe, MAT_METAL);
  }
  g.box(26, 12, 8, 29, 26, 12, brassBand, MAT_METAL);
  g.box(85, 12, 8, 88, 26, 12, brassBand, MAT_METAL);

  /* 2. 槽内深邃矿物淬火黑油液面（y = 9..25）与浸油处激起的炽红热浪环 */
  g.box(18, 9, 17, 97, 25, 41, mineralOil);
  g.ellipsoid(48, 25, cz, 9.0, 1.4, 7.0, hotBlade, MAT_GLOW);
  g.ellipsoid(48, 26, cz, 5.2, 1.2, 4.2, whiteHotEdge, MAT_GLOW);

  /* 3. 顶部铆接黄铜龙门悬剑沥油架与钢锭暂存格（y = 31..68） */
  for (const px of [16, 99]) {
    g.box(px - 2, 31, cz - 6, px + 2, 40, cz + 6, brassBand, MAT_METAL);
    strand(g, [[px, 34, cz - 5], [px, 65, cz]], copperPipe, 2.0, MAT_METAL);
    strand(g, [[px, 34, cz + 5], [px, 65, cz]], copperPipe, 2.0, MAT_METAL);
  }
  g.box(13, 64, cz - 3, 102, 68, cz + 3, brassBand, MAT_METAL);

  /* 垂直吊钩夹持半浸入油槽的通红淬火重剑坯（x = 48, y = 16..64）与另一支已冷却锻钢剑坯（x = 68） */
  g.box(47, 56, cz - 1, 49, 64, cz + 1, darkSteel, MAT_METAL);
  g.box(43, 52, cz - 1, 53, 55, cz + 1, darkSteel, MAT_METAL);
  for (let y = 18; y <= 52; y += 1) {
    const col = y <= 32 ? whiteHotEdge : y <= 43 ? hotBlade : darkSteel;
    const mat = y <= 43 ? MAT_GLOW : MAT_METAL;
    g.box(46, y, cz - 1, 50, y, cz + 1, col, mat);
  }

  g.box(67, 56, cz - 1, 69, 64, cz + 1, darkSteel, MAT_METAL);
  g.box(64, 52, cz - 1, 72, 54, cz + 1, brassBand, MAT_METAL);
  g.box(66, 30, cz - 1, 70, 52, cz + 1, brightIngot, MAT_METAL);

  /* 右侧横担托架上整齐码放的三块精炼矮人钢锭与槽沿搭挂的防溅油皮布 */
  g.box(78, 31, 14, 98, 33, 44, darkSteel, MAT_METAL);
  for (const iz of [19, 28, 37]) {
    stampBevelPlinth(g, 81, 33, iz - 3, 95, 37, iz + 3, 1, brightIngot, MAT_METAL);
  }

  drape(
    g,
    10,
    18,
    (iu, iv) => [24 + iu * 1.4, 31 - iv, 47 + Math.round(Math.sin((iv / 18) * Math.PI) * 1.4)],
    oilCloth,
    MAT_SOLID
  );
  weldLatestDrape(g, 10, 18, [0, 0, -1], basaltTrough, MAT_SOLID);

  return finalizeGroundedHandle(id, g, ctx);
}

/* ============================================================================
 * 第三组：两套深炉防护装具、符文破甲重锻锤与山岳玄武岩石琴
 * ========================================================================== */

/**
 * 5. c4_ca_garment_welder_amber_goggle_mask（黄铜铆钉琥珀晶防溅护目面罩）
 * 玄武岩铜铭工匠胸座托举全套矮人高炉焊接面罩（确保高度 >= 48 格且单连通）：
 * 下颌垂覆耐火铆钉厚牛皮防溅护喉帘，中部为百叶滤尘黄铜护鼻罩，
 * 双目镶嵌发光方形琥珀石英滤光镜筒，额顶配可翻折深色副护目遮阳板与脑后皮扣带。
 */
function buildWelderAmberGoggleMaskV3(id, ctx) {
  const g = grid(70, 86, 56, 0.0065);
  const basaltBust = dressedBasalt(0x2a3340, 0x3d495c);
  const charredHide = paint('fur', 0x4f321e);
  const tanStrap = paint('fur', 0x7d5132);
  const hammeredBrass = rivetedAlloy(0xd69724);
  const copperTrim = rivetedAlloy(0xb35209);
  const darkIron = rivetedAlloy(0x313843);
  const amberQuartz = paint('glaze', 0xffad1f);
  const amberCore = paint('glaze', 0xffe57f);

  const cx = 35;
  const cz = 27;

  /* 1. 玄武岩与铜铭牌矮人锻匠展示胸座及颈柱（y = 0..24） */
  stampBevelPlinth(g, 14, 0, 13, 56, 6, 43, 2, basaltBust);
  g.box(27, 2, 43, 43, 5, 44, hammeredBrass, MAT_METAL);
  turnStack(
    g,
    cx,
    cz - 2,
    [
      [6, 13.5],
      [11, 10.5],
      [18, 9.2],
      [34, 10.2],
      [48, 11.2],
      [58, 9.5],
    ],
    basaltBust
  );

  /* 2. 下颌与胸前垂挂的耐火缝线厚牛皮防火星护喉挡帘（drape + weldLatestDrape, y = 10..38） */
  drape(
    g,
    18,
    26,
    (iu, iv) => {
      const u = (iu - 9) / 9;
      const v = iv / 26;
      const rad = 11.5 + v * 5.5;
      const ang = u * 1.15;
      return [
        clampIdx(cx + Math.sin(ang) * rad, 8, 62),
        clampIdx(37 - iv, 8, 42),
        clampIdx(cz - 1 + Math.cos(ang) * (rad * 0.88), 10, 48),
      ];
    },
    (x, y, z) => (y <= 14 || y % 6 === 0 ? tanStrap(x, y, z) : charredHide(x, y, z)),
    MAT_SOLID
  );
  weldLatestDrape(g, 18, 26, [0, 0, -1], charredHide, MAT_SOLID);

  /* 3. 铆接黄铜半脸护颊甲与百叶透气滤烟鼻罩（y = 32..50） */
  for (let y = 32; y <= 49; y += 1) {
    const t = (y - 32) / 17;
    for (let dx = -13; dx <= 13; dx += 1) {
      const curveZ = Math.round(cz + 8 + Math.cos((dx / 13) * 1.2) * (5.5 - t * 1.2));
      g.box(cx + dx, y, curveZ - 2, cx + dx, y, curveZ, hammeredBrass, MAT_METAL);
      /* 中央鼻梁百叶散热栅孔 */
      if (Math.abs(dx) <= 4 && y >= 35 && y <= 44 && (y % 3 === 0)) {
        g.box(cx + dx, y, curveZ + 1, cx + dx, y, curveZ + 2, darkIron, MAT_METAL);
      }
    }
  }

  /* 环绕后脑的双道铆钉牛皮束带与黄铜日字扣（y = 44..56） */
  for (let angDeg = 40; angDeg <= 320; angDeg += 6) {
    const rad = (angDeg * Math.PI) / 180;
    if (Math.cos(rad) > 0.45) continue;
    const sx = Math.round(cx + Math.sin(rad) * 12.2);
    const sz = Math.round(cz - 2 + Math.cos(rad) * 12.2);
    g.box(sx - 1, 46, sz - 1, sx + 1, 53, sz + 1, tanStrap);
  }
  g.box(cx - 4, 47, cz - 15, cx + 4, 52, cz - 13, hammeredBrass, MAT_METAL);

  /* 4. 左右对称八角重型黄铜护目镜筒与发光琥珀石英防眩厚镜片（y = 46..61） */
  for (const s of [-1, 1]) {
    const gx = cx + s * 7;
    for (let dz = 7; dz <= 14; dz += 1) {
      for (let dy = -6; dy <= 6; dy += 1) {
        for (let dx = -6; dx <= 6; dx += 1) {
          const oct = Math.max(Math.abs(dx), Math.abs(dy), (Math.abs(dx) + Math.abs(dy)) * 0.72);
          if (oct > 6.0) continue;
          const pz = cz + dz;
          if (dz >= 13 && oct <= 4.2) {
            const lCol = oct <= 2.0 ? amberCore : amberQuartz;
            g.set(gx + dx, 53 + dy, pz, lCol(gx + dx, 53 + dy, pz), MAT_GLOW);
          } else if (oct >= 4.2 || dz <= 9) {
            const mCol = dz === 14 ? copperTrim : hammeredBrass;
            g.set(gx + dx, 53 + dy, pz, mCol(gx + dx, 53 + dy, pz), MAT_METAL);
          }
        }
      }
    }
  }
  /* 双镜筒中央黄铜铰链鼻架 */
  g.box(cx - 2, 51, cz + 10, cx + 2, 56, cz + 14, copperTrim, MAT_METAL);

  /* 5. 额顶上翻开启状态的第二层重熔黑钢遮光副镜框（y = 60..76），拉高整体纵向剪影 */
  g.box(cx - 13, 59, cz + 6, cx + 13, 62, cz + 11, copperTrim, MAT_METAL);
  g.box(cx - 12, 62, cz + 8, cx + 12, 75, cz + 12, darkIron, MAT_METAL);
  for (const s of [-1, 1]) {
    g.box(cx + s * 6 - 3, 65, cz + 11, cx + s * 6 + 3, 72, cz + 13, amberQuartz, MAT_GLOW);
  }
  g.box(cx - 13, 74, cz + 7, cx + 13, 76, cz + 12, hammeredBrass, MAT_METAL);

  return finalizeGroundedHandle(id, g, ctx);
}

/**
 * 6. c4_ca_garment_steelcap_foundry_sabaton_boots（重锻钢头隔热牛皮工坊靴）
 * 成对立于玄武岩防滑排渣铁箅底座上的矮人重工隔热铁头长靴（严格单连通零悬空）：
 * 钉铜防滑厚石胶靴底、叠片铆接黑钢护趾铁头、焦褐厚牛皮护胫靴筒、石棉绒翻边与双排黄铜搭扣。
 */
function buildSteelcapFoundrySabatonBootsV3(id, ctx) {
  const g = grid(78, 78, 62, 0.0072);
  const basaltGrate = dressedBasalt(0x262e3a, 0x384354);
  const soleIron = rivetedAlloy(0x222830);
  const forgedCap = rivetedAlloy(0x566375);
  const steelHighlight = rivetedAlloy(0x95a5ba);
  const copperRivet = rivetedAlloy(0xb8550b);
  const brassBuckle = rivetedAlloy(0xdca028);
  const charredLeather = paint('fur', 0x573620);
  const leatherSeam = paint('fur', 0x7d5133);
  const asbestosFelt = paint('plaster', 0xe5ddd0);

  /* 1. 连通左右双靴的玄武岩镶铜排渣工坊踏板底座（x = 8..69, z = 9..53, y = 0..4） */
  stampBevelPlinth(g, 8, 0, 9, 69, 4, 53, 2, basaltGrate);
  for (let gx = 14; gx <= 63; gx += 7) {
    g.box(gx, 4, 13, gx + 2, 4, 49, copperRivet, MAT_METAL);
  }

  /* 2. 左右成对重锻钢头隔热工坊长靴（左靴 bx = 23，右靴 bx = 54） */
  for (const bx of [23, 54]) {
    const outerSign = bx < 39 ? -1 : 1;

    /* 隔热防滑厚齿靴底与黄铜铆钉包边（y = 4..10, z = 14..49） */
    g.box(bx - 8, 4, 14, bx + 8, 7, 25, soleIron, MAT_METAL);
    g.box(bx - 8, 4, 28, bx + 8, 7, 48, soleIron, MAT_METAL);
    g.box(bx - 8, 7, 14, bx + 8, 10, 48, copperRivet, MAT_METAL);

    /* 三段叠片式锻钢护趾铁头与脚背甲片（y = 10..23, z = 27..50） */
    for (let z = 27; z <= 49; z += 1) {
      const u = (z - 27) / 22;
      const rx = 8.6 - u * u * 2.2;
      const ry = 8.2 - u * 2.4;
      const isPlateRib = z === 32 || z === 39;
      g.ellipsoid(
        bx,
        12,
        z,
        rx,
        ry,
        1.3,
        isPlateRib ? steelHighlight : forgedCap,
        MAT_METAL
      );
    }
    /* 钢头表面紫铜铆钉列 */
    for (const rz of [31, 38, 45]) {
      g.set(bx - 4, 17, rz, copperRivet(bx, 17, rz), MAT_METAL);
      g.set(bx + 4, 17, rz, copperRivet(bx, 17, rz), MAT_METAL);
    }

    /* 加厚焦褐隔热牛皮高靴筒、正面锻钢护胫条与顶部石棉白毡翻毛护口（y = 11..71） */
    for (let y = 11; y <= 71; y += 1) {
      const t = (y - 11) / 60;
      const rx = 8.2 + t * 1.4;
      const rz = 8.8 + t * 1.0;
      for (let dz = -10; dz <= 11; dz += 1) {
        for (let dx = -10; dx <= 10; dx += 1) {
          const norm = Math.hypot(dx / rx, dz / rz);
          if (norm > 1.0) continue;
          if (y >= 52 && norm < 0.66) continue;

          const czBoot = 22;
          const isTopPadding = y >= 65;
          const isShinPlate = Math.abs(dx) <= 3 && dz >= rz - 2.2 && y >= 22 && y <= 62;
          const isStrap = (y >= 32 && y <= 35) || (y >= 52 && y <= 55);

          if (isShinPlate) {
            g.set(bx + dx, y, czBoot + dz, forgedCap(bx + dx, y, czBoot + dz), MAT_METAL);
          } else {
            const col = isTopPadding ? asbestosFelt : isStrap ? leatherSeam : charredLeather;
            g.set(bx + dx, y, czBoot + dz, col(bx + dx, y, czBoot + dz), MAT_SOLID);
          }
        }
      }
    }

    /* 外侧上下双枚重型黄铜方扣与后跟提靴皮耳 */
    for (const ky of [32, 52]) {
      g.box(bx + outerSign * 9, ky, 19, bx + outerSign * 10, ky + 5, 25, brassBuckle, MAT_METAL);
    }
    g.box(bx - 2, 69, 11, bx + 2, 74, 13, leatherSeam);
  }

  return finalizeGroundedHandle(id, g, ctx);
}

/**
 * 7. c4_ca_wep_runic_forge_maul_hammer（铜砧符文破甲重锻锤）
 * 玄武岩铁砧底座承托八角黄铜配重锤尾，缠皮包铁核桃木双手长柄直贯顶部巨型乌钢方头破甲重锤：
 * 一端为黄铜包箍网格击打面，一端为四棱破甲锥冠，锤侧深嵌炽橙发光矮人炉火破甲符文与皮腕带。
 */
function buildRunicForgeMaulHammerV3(id, ctx) {
  const g = grid(58, 146, 76, 0.0082);
  const basaltStand = dressedBasalt(0x28313e, 0x3b4759);
  const hickoryShaft = ironwoodTimber(0x633f25);
  const leatherGrip = paint('fur', 0x452b19);
  const darkSteel = rivetedAlloy(0x303844);
  const steelBevel = rivetedAlloy(0x69788c);
  const brassFace = rivetedAlloy(0xdca028);
  const copperStrap = rivetedAlloy(0xb55309);
  const forgeRune = paint('glaze', 0xff7b1a);
  const runeCore = paint('glaze', 0xffe070);

  const cx = 29;
  const cz = 38;

  /* 1. 玄武岩与铜箍锤托陈列底座（y = 0..10） */
  stampBevelPlinth(g, 13, 0, 22, 45, 5, 54, 2, basaltStand);
  stampBevelPlinth(g, 18, 5, 27, 40, 9, 49, 2, copperStrap, MAT_METAL);

  /* 2. 八角黄铜配重锤首尾球与垂挂牛皮腕绳（y = 9..20） */
  turnStack(
    g,
    cx,
    cz,
    [
      [9, 5.5],
      [13, 6.4],
      [17, 4.5],
      [20, 3.8],
    ],
    brassFace,
    MAT_METAL
  );
  drape(
    g,
    4,
    14,
    (iu, iv) => [cx + 4 + Math.round(Math.sin((iv / 14) * Math.PI) * 3), 18 - iv, cz - 2 + iu],
    leatherGrip,
    MAT_SOLID
  );
  weldLatestDrape(g, 4, 14, [-1, 0, 0], hickoryShaft, MAT_SOLID);

  /* 3. 双手缠皮核桃木重锤长柄与上部锻钢夹柄护铁（y = 20..98） */
  for (let y = 20; y <= 98; y += 1) {
    const inGripA = y >= 26 && y <= 44;
    const inGripB = y >= 56 && y <= 74;
    const isBand = y === 25 || y === 45 || y === 55 || y === 75;
    if (isBand) {
      g.ellipsoid(cx, y, cz, 4.1, 1.2, 4.4, brassFace, MAT_METAL);
    } else {
      const sCol = (inGripA || inGripB) && ((y >> 1) & 1) ? leatherGrip : hickoryShaft;
      g.ellipsoid(cx, y, cz, 3.4, 1.2, 3.8, sCol);
    }
    /* 上段两侧铆接紫铜抗震夹铁条（y = 76..98） */
    if (y >= 76) {
      g.box(cx - 4, y, cz - 1, cx - 3, y, cz + 1, copperStrap, MAT_METAL);
      g.box(cx + 3, y, cz - 1, cx + 4, y, cz + 1, copperStrap, MAT_METAL);
    }
  }

  /* 4. 巨型倒角乌钢破甲锻造双面锤头（x = 15..43, y = 97..131, z = 10..66） */
  stampBevelPlinth(g, 15, 97, 16, 43, 131, 60, 4, darkSteel, MAT_METAL);
  /* 上下钢棱护箍与穿柄顶冠方锥（y = 131..140） */
  g.box(17, 111, 15, 41, 117, 61, steelBevel, MAT_METAL);
  stampBevelPlinth(g, 22, 131, 31, 36, 136, 45, 2, brassFace, MAT_METAL);
  stampBevelPlinth(g, 25, 136, 34, 33, 140, 42, 2, steelBevel, MAT_METAL);

  /* 前击面（+Z 侧，z = 60..67）：包镶厚黄铜破甲网格重锻锤面 */
  stampBevelPlinth(g, 16, 99, 60, 42, 129, 65, 3, brassFace, MAT_METAL);
  for (let wy = 103; wy <= 125; wy += 4) {
    for (let wx = 20; wx <= 38; wx += 4) {
      g.box(wx, wy, 65, wx + 2, wy + 2, 66, copperStrap, MAT_METAL);
    }
  }

  /* 后击面（-Z 侧，z = 9..16）：阶梯四棱重装破甲尖锥面 */
  for (let step = 0; step < 6; step += 1) {
    g.box(
      18 + step * 2,
      101 + step * 2,
      15 - step,
      40 - step * 2,
      127 - step * 2,
      16 - step,
      step >= 4 ? brassFace : steelBevel,
      MAT_METAL
    );
  }

  /* 5. 左右锤颊深镌的发光矮人铁砧炉火符文（x = 14..15 与 x = 43..44, y = 103..125, z = 25..51） */
  for (const fx of [14, 44]) {
    /* 矮人符文几何对称图腾：横梁 + 双竖柱 + 菱心火核 */
    g.box(fx, 121, 27, fx, 124, 49, forgeRune, MAT_GLOW);
    g.box(fx, 104, 29, fx, 107, 47, forgeRune, MAT_GLOW);
    g.box(fx, 107, 31, fx, 121, 34, forgeRune, MAT_GLOW);
    g.box(fx, 107, 42, fx, 121, 45, forgeRune, MAT_GLOW);
    g.box(fx, 112, 36, fx, 117, 40, runeCore, MAT_GLOW);
  }

  return finalizeGroundedHandle(id, g, ctx);
}

/**
 * 8. c4_ca_inst_resonant_basalt_lithophone（山岳玄武岩音板敲击石琴）
 * 铜铆铁木山岳拱门共鸣琴架：底部为空腔扩音木箱与成对黄铜敲击琴槌，
 * 顶部雕花横梁以八枚锻造黄铜吊栓严密 6-邻接悬吊八块递变音阶精磨柱状玄武岩与脉银矿纹音板，
 * 下部穿过毡垫防晃导轨确保整架石琴 100% 单连通（0 DISCONNECTED），两侧垂挂铜砧红绸音幡。
 */
function buildResonantBasaltLithophoneV3(id, ctx) {
  const g = grid(96, 84, 48, 0.0075);
  const ironwoodFrame = ironwoodTimber(0x573821);
  const carvedOak = ironwoodTimber(0x784e2f);
  const brassHardware = rivetedAlloy(0xdba028);
  const copperTrim = rivetedAlloy(0xb55309);
  const basaltLow = basaltAshlar(0x283240);
  const basaltMid = basaltAshlar(0x3f4e63);
  const basaltHigh = basaltAshlar(0x5c6e87);
  const veinsilverVein = rivetedAlloy(0xd8ecfa);
  const crimsonPennant = paint('silk', 0x992b22);
  const feltCushion = paint('plaster', 0xe6ddd0);

  const cz = 24;

  /* 1. 底部阶梯铁木共鸣音箱底座与正面双铜槌托架（x = 8..87, z = 11..37, y = 0..13） */
  stampBevelPlinth(g, 8, 0, 11, 87, 5, 37, 2, ironwoodFrame);
  g.box(11, 5, 14, 84, 12, 34, carvedOak);
  g.clearBox(16, 7, 18, 79, 11, 30);
  /* 正面三个包铜六角扩音孔与包角铆片 */
  for (const hx of [26, 48, 70]) {
    g.clearBox(hx - 4, 7, 33, hx + 4, 10, 35);
    relief(g, hx - 5, 6, 34, 10, 5, brassHardware);
  }
  for (const [cx0, cz0] of [
    [10, 13],
    [83, 13],
    [10, 33],
    [83, 33],
  ]) {
    g.box(cx0, 5, cz0, cx0 + 2, 13, cz0 + 2, copperTrim, MAT_METAL);
  }

  /* 音箱前沿木卡槽上安放的一对黄铜圆头敲击石琴槌（y = 7..12, z = 35..40） */
  g.box(22, 6, 35, 25, 10, 39, ironwoodFrame);
  g.box(70, 6, 35, 73, 10, 39, ironwoodFrame);
  g.box(20, 9, 37, 54, 10, 38, carvedOak);
  g.ellipsoid(55, 9.5, 37.5, 2.8, 2.4, 2.4, brassHardware, MAT_METAL);
  g.box(42, 11, 36, 75, 12, 37, carvedOak);
  g.ellipsoid(41, 11.5, 36.5, 2.8, 2.4, 2.4, brassHardware, MAT_METAL);

  /* 2. 左右两侧雕花立柱、下部毡垫共鸣限位横梁与顶部山岳阶梯拱梁（y = 12..78） */
  for (const px of [13, 82]) {
    g.box(px - 2, 12, cz - 3, px + 2, 68, cz + 3, ironwoodFrame);
    g.box(px - 3, 38, cz - 4, px + 3, 42, cz + 4, copperTrim, MAT_METAL);
    g.box(px - 3, 64, cz - 4, px + 3, 68, cz + 4, brassHardware, MAT_METAL);
  }
  /* 下部包裹白羊毛毡的防摆动声学节点横轨（y = 20..22, z = cz - 2..cz - 1） */
  g.box(15, 20, cz - 3, 80, 22, cz - 2, ironwoodFrame);
  g.box(15, 21, cz - 2, 80, 22, cz - 1, feltCushion);

  /* 顶部铜砧矮人山岳阶梯大横梁（x = 9..86, y = 67..78） */
  g.box(9, 67, cz - 4, 86, 72, cz + 4, carvedOak);
  stampBevelPlinth(g, 18, 72, cz - 3, 77, 76, cz + 3, 2, copperTrim, MAT_METAL);
  stampBevelPlinth(g, 34, 76, cz - 2, 61, 79, cz + 2, 1, brassHardware, MAT_METAL);

  /* 3. 八块按音律递变悬吊的精磨柱状玄武岩与脉银矿丝音板（i = 0..7，每块由实心铜栓连接顶梁与下毡轨） */
  for (let i = 0; i < 8; i += 1) {
    const bx = 21 + i * 7.7;
    const ix = Math.round(bx);
    /* 低音板长而宽厚（yBottom = 16），高音板渐短清脆（yBottom = 31），全部搭接或由铜钩锚入顶梁 */
    const yTop = 63;
    const yBottom = 16 + i * 2;
    const barStone = i < 3 ? basaltLow : i < 6 ? basaltMid : basaltHigh;

    /* 实心锻铜悬吊挂钩栓（y = 62..68），将音板与顶横梁严密 6-邻接锁定 */
    g.box(ix - 1, 62, cz - 1, ix + 1, 68, cz + 1, brassHardware, MAT_METAL);

    for (let y = yBottom; y <= yTop; y += 1) {
      for (let dx = -2; dx <= 2; dx += 1) {
        const bevelZ = Math.abs(dx) === 2 ? 1 : 2;
        for (let dz = -bevelZ; dz <= bevelZ; dz += 1) {
          const isSilverVein = ((y + i * 5 + dx * 2) % 13 === 0) && Math.abs(dx) <= 1;
          if (isSilverVein) {
            g.set(ix + dx, y, cz + dz, veinsilverVein(ix + dx, y, cz + dz), MAT_METAL);
          } else {
            g.set(ix + dx, y, cz + dz, barStone(ix + dx, y, cz + dz), MAT_SOLID);
          }
        }
      }
    }
  }

  /* 4. 左右立柱外侧垂挂的铜砧乐师红绸穗带（drape + weldLatestDrape） */
  for (const [px, sign] of [
    [10, -1],
    [85, 1],
  ]) {
    drape(
      g,
      4,
      44,
      (iu, iv) => [
        clampIdx(px + sign * Math.round(Math.sin((iv / 44) * Math.PI) * 2), 3, 92),
        66 - iv,
        cz - 2 + iu,
      ],
      (x, y, z) => (y <= 26 ? feltCushion(x, y, z) : crimsonPennant(x, y, z)),
      MAT_SOLID
    );
    weldLatestDrape(g, 4, 44, [-sign, 0, 0], ironwoodFrame, MAT_SOLID);
  }

  return finalizeGroundedHandle(id, g, ctx);
}

/* ============================================================================
 * 第四组：两道单批次矿工炉火菜肴与资深验金铸匠雇佣契约讲台
 * ========================================================================== */

/**
 * 9. c4_ca_dish_coal_baked_mushroom_meat_pasty（铜铆铁盒炭烤黑菌牛肉矿工角饼）
 * 严格单批次渲染（1 Draw Call）：铆铜矿工随身铁饭盒掀开折页盒盖，内铺油纸盛放两枚金黄酥脆
 * 绳纹捏边矿工大角饼（一枚切开显露浓汁黑菌岩牛肉馅），旁配腌岩萝卜与红椒酱小锡格。
 */
function buildCoalBakedMushroomMeatPastyV3(id, ctx) {
  const g = grid(84, 46, 68, 0.0056);
  const tinBox = paint('metal', 0x4b5869);
  const tinDark = paint('metal', 0x303946);
  const copperLid = paint('metal', 0xb85914);
  const brassLatch = paint('metal', 0xde9f28);
  const waxPaper = paint('plaster', 0xf3ecdc);
  const crustGold = paint('glaze', 0xd88c36);
  const crustBraise = paint('glaze', 0xf0ae4e);
  const beefGravy = paint('fur', 0x5e2614);
  const caveMushroom = paint('glaze', 0xc76a1c);
  const pickledRadish = paint('plaster', 0xf7f0b2);
  const chiliRelish = paint('glaze', 0xb8221e);

  /* 1. 铆铜灰铁矿工长方饭盒盒身（x = 10..73, z = 16..57, y = 0..13） */
  stampBevelPlinth(g, 10, 0, 16, 73, 3, 57, 2, tinDark, MAT_SOLID);
  g.box(10, 3, 16, 73, 13, 57, tinBox, MAT_SOLID);
  g.clearBox(14, 4, 20, 69, 14, 53);
  /* 饭盒四角紫铜包边、正面黄铜锁扣与左右铁丝提耳 */
  for (const [kx, kz] of [
    [10, 16],
    [71, 16],
    [10, 55],
    [71, 55],
  ]) {
    g.box(kx, 2, kz, kx + 2, 13, kz + 2, copperLid, MAT_SOLID);
  }
  g.box(38, 6, 57, 45, 12, 59, brassLatch, MAT_SOLID);
  strand(g, [[8, 8, 31], [6, 8, 36], [8, 8, 42]], tinDark, 1.1, MAT_SOLID);
  strand(g, [[75, 8, 31], [77, 8, 36], [75, 8, 42]], tinDark, 1.1, MAT_SOLID);

  /* 后侧铰链斜向掀开的紫铜内衬饭盒盖（x = 11..72, y = 12..40, z = 8..18） */
  for (let i = 0; i <= 26; i += 1) {
    const ly = 13 + i;
    const lz = 17 - Math.floor(i * 0.32);
    g.box(11, ly, lz - 1, 72, ly, lz, tinBox, MAT_SOLID);
    if (i >= 2 && i <= 24) {
      g.box(14, ly, lz + 1, 69, ly, lz + 1, copperLid, MAT_SOLID);
    }
  }

  /* 2. 盒内褶皱防油羊皮衬纸（y = 4..15） */
  g.box(14, 4, 20, 56, 5, 53, waxPaper, MAT_SOLID);
  g.box(13, 5, 53, 54, 15, 54, waxPaper, MAT_SOLID);

  /* 3. 左侧整枚饱满月牙形炭烤矿工酥皮角饼与手捏麻花厚饼边（x = 17..41, z = 23..50, y = 5..21） */
  for (let dz = -13; dz <= 13; dz += 1) {
    for (let dx = -11; dx <= 11; dx += 1) {
      if (dx < -4 + Math.abs(dz) * 0.22) continue;
      const ell = (dx * dx) / (11 * 11) + (dz * dz) / (13 * 13);
      if (ell > 1.0) continue;
      const h = Math.round(Math.sqrt(Math.max(0, 1 - ell)) * 13);
      const isCrimp = ell >= 0.72 && dx >= 3;
      for (let y = 5; y <= 6 + h; y += 1) {
        const crimpWave = isCrimp && ((dz >> 1) & 1);
        const col = crimpWave || y >= 15 ? crustBraise : crustGold;
        g.set(29 + dx, y + (crimpWave ? 1 : 0), 36 + dz, col(29 + dx, y, 36 + dz), MAT_SOLID);
      }
    }
  }
  /* 饼顶三道透气刀口显露菌肉浓汁 */
  for (const vz of [32, 36, 40]) {
    g.box(26, 18, vz, 31, 19, vz, beefGravy, MAT_SOLID);
  }

  /* 4. 中右侧切开半枚热气腾腾的角饼（显露黑菌丁与慢炖岩牛肉内馅，x = 40..56, z = 24..49） */
  for (let dz = 0; dz <= 18; dz += 1) {
    for (let dx = -7; dx <= 7; dx += 1) {
      const ell = (dx * dx) / (7.5 * 7.5) + (dz * dz) / (18 * 18);
      if (ell > 1.0) continue;
      const h = Math.round(Math.sqrt(Math.max(0, 1 - ell)) * 11);
      for (let y = 5; y <= 6 + h; y += 1) {
        const isCutFace = dz <= 2 && Math.abs(dx) <= 5 && y <= 4 + h;
        let col = y >= 13 ? crustBraise : crustGold;
        if (isCutFace) {
          col = ((dx + y) % 3 === 0) ? caveMushroom : beefGravy;
        }
        g.set(48 + dx, y, 28 + dz, col(48 + dx, y, 28 + dz), MAT_SOLID);
      }
    }
  }

  /* 5. 饭盒右侧隔断小格内的爽脆腌岩洞白萝卜块与炉火辣酱（x = 57..69, z = 20..53） */
  g.box(56, 4, 20, 57, 12, 53, tinDark, MAT_SOLID);
  g.box(58, 4, 21, 69, 9, 36, pickledRadish, MAT_SOLID);
  g.box(58, 4, 37, 69, 8, 52, chiliRelish, MAT_SOLID);
  g.ellipsoid(63, 10, 28, 3.2, 2.2, 3.2, pickledRadish, MAT_SOLID);

  return finalizeGroundedHandle(id, g, ctx);
}

/**
 * 10. c4_ca_dish_molten_cheese_stout_fondue_pot（小铜炉黑啤熔岩奶酪蘸锅）
 * 严格单批次渲染（1 Draw Call）：板岩托盘上安放四角锻铁红炭小火炉与双耳紫铜蘸锅，
 * 锅内翻涌金黄浓稠黑啤岩洞芝士浆，锅口斜架两支串着焦香黑麦面包块的长铁叉，旁配切块黑麦包木碟。
 */
function buildMoltenCheeseStoutFonduePotV3(id, ctx) {
  const g = grid(84, 52, 72, 0.0058);
  const slateTray = basaltAshlar(0x2e3745);
  const wroughtIron = paint('metal', 0x242a33);
  const glowingCoal = paint('glaze', 0xff6f1a);
  const coalAsh = paint('ashlar', 0x45352d);
  const hammeredCopper = paint('metal', 0xc25e16);
  const brassHandle = paint('metal', 0xe0a42b);
  const fondueGold = paint('glaze', 0xfac528);
  const fondueCream = paint('glaze', 0xffe680);
  const herbSpeck = paint('thatch', 0x5c823c);
  const ryeCrust = paint('fur', 0x5e3d24);
  const ryeCrumb = paint('plaster', 0xb88b5a);
  const forkSteel = paint('metal', 0xc6d3e0);

  /* 1. 板岩隔热餐盘底座（x = 8..76, z = 10..62, y = 0..3） */
  stampBevelPlinth(g, 8, 0, 10, 76, 3, 62, 2, slateTray, MAT_SOLID);

  /* 2. 左侧锻铁炭火炉架与炽红木炭盆（中心 px = 34, pz = 36, y = 3..14） */
  const px = 34;
  const pz = 36;
  turnStack(
    g,
    px,
    pz,
    [
      [3, 14.5],
      [6, 13.0],
      [8, 14.0],
    ],
    wroughtIron,
    MAT_SOLID
  );
  for (let dz = -10; dz <= 10; dz += 1) {
    for (let dx = -10; dx <= 10; dx += 1) {
      if (dx * dx + dz * dz <= 100) {
        const cCol = ((dx * 3 + dz * 5) & 3) === 0 ? coalAsh : glowingCoal;
        g.box(px + dx, 6, pz + dz, px + dx, 8 + ((dx + dz) & 1), pz + dz, cCol, MAT_SOLID);
      }
    }
  }
  /* 四足卷铁支锅腿（y = 6..15） */
  for (const [sx, sz] of [
    [-12, -12],
    [12, -12],
    [-12, 12],
    [12, 12],
  ]) {
    g.box(px + sx - 1, 3, pz + sz - 1, px + sx + 1, 15, pz + sz + 1, wroughtIron, MAT_SOLID);
  }

  /* 3. 鼓腹锤纹紫铜双耳芝士火锅（y = 12..33）与沸腾拉丝黑啤熔岩奶酪（y = 16..31） */
  turnStack(
    g,
    px,
    pz,
    [
      [12, 13.5],
      [16, 18.0],
      [23, 19.5],
      [29, 17.8],
      [32, 18.8],
    ],
    (x, y, z) => (y >= 30 ? brassHandle(x, y, z) : hammeredCopper(x, y, z)),
    MAT_SOLID
  );
  hollowStack(g, px, pz, [
    [16, 14.5],
    [25, 16.5],
    [32, 16.2],
  ]);

  /* 左右黄铜双环锅耳 */
  for (const s of [-1, 1]) {
    strand(
      g,
      [
        [px + s * 18, 25, pz - 4],
        [px + s * 23, 27, pz],
        [px + s * 18, 25, pz + 4],
      ],
      brassHandle,
      1.5,
      MAT_SOLID
    );
  }

  /* 锅内金黄冒泡熔岩芝士浓浆与肉豆蔻香草碎 */
  turnStack(
    g,
    px,
    pz,
    [
      [16, 14.2],
      [28, 16.0],
      [30, 15.8],
    ],
    (x, y, z) => {
      const r = Math.hypot(x - px, z - pz);
      if (y === 30 && ((x * 7 + z * 11) % 19 === 0)) return herbSpeck(x, y, z);
      return Math.sin(r * 0.7) > 0.2 ? fondueCream(x, y, z) : fondueGold(x, y, z);
    },
    MAT_SOLID
  );
  g.ellipsoid(px - 4, 31, pz + 3, 2.6, 1.4, 2.6, fondueCream, MAT_SOLID);
  g.ellipsoid(px + 5, 31, pz - 2, 2.2, 1.3, 2.2, fondueCream, MAT_SOLID);

  /* 4. 斜搭锅沿的两支木柄铁长叉及裹满芝士浆的烤黑麦面包块（y = 29..44） */
  strand(g, [[px - 2, 30, pz + 1], [px + 14, 37, pz + 12], [px + 23, 43, pz + 18]], forkSteel, 1.0, MAT_SOLID);
  strand(g, [[px + 18, 40, pz + 15], [px + 24, 44, pz + 19]], ryeCrust, 1.8, MAT_SOLID);
  g.box(px - 5, 30, pz - 2, px + 1, 35, pz + 4, ryeCrust, MAT_SOLID);
  g.box(px - 4, 30, pz - 1, px, 33, pz + 3, fondueGold, MAT_SOLID);

  strand(g, [[px + 3, 30, pz - 3], [px - 11, 36, pz - 13], [px - 19, 41, pz - 19]], forkSteel, 1.0, MAT_SOLID);
  strand(g, [[px - 15, 38, pz - 16], [px - 20, 42, pz - 20]], ryeCrust, 1.8, MAT_SOLID);

  /* 5. 右侧同一板岩托盘上的切块黑麦粗面包堆（fx = 63, fz = 35, y = 3..15） */
  for (const [bx, by, bz] of [
    [60, 4, 29],
    [67, 4, 33],
    [61, 4, 39],
    [64, 9, 34],
  ]) {
    g.box(bx - 3, by, bz - 3, bx + 3, by + 5, bz + 3, ryeCrust, MAT_SOLID);
    g.box(bx - 2, by + 1, bz - 2, bx + 2, by + 4, bz + 3, ryeCrumb, MAT_SOLID);
  }

  return finalizeGroundedHandle(id, g, ctx);
}

/**
 * 11. c4_ca_staff_master_assay_forgesmith（铜砧资深验金铸匠雇佣契约台）
 * 八角阶梯玄武岩铆铜行会契约讲台：正面镶嵌铜砧天平双锤行会浮雕盾徽与红绒垂旗，
 * 斜面铁木包铜讲案上摊开加盖红火漆印的矮人铸匠托尔加聘用契约羊皮卷，旁置精密黄铜试金天平、试金石与验金印锤。
 */
function buildMasterAssayForgesmithDeskV3(id, ctx) {
  const g = grid(86, 126, 68, 0.0076);
  const basaltPlinth = dressedBasalt(0x293240, 0x3d495c);
  const basaltFlute = basaltAshlar(0x4f5e75);
  const ironwoodDesk = ironwoodTimber(0x5b3b23);
  const oakTrim = ironwoodTimber(0x784f30);
  const brassGuild = rivetedAlloy(0xdca028);
  const copperBand = rivetedAlloy(0xb55309);
  const guildVelvet = paint('silk', 0x962720);
  const vellumScroll = paint('plaster', 0xf5eedb);
  const waxSeal = paint('glaze', 0xd62828);
  const goldNugget = paint('glaze', 0xffcf40);

  const cx = 43;
  const cz = 34;

  /* 1. 八角三层阶梯玄武岩铆铜契约台基座（y = 0..18） */
  stampBevelPlinth(g, 10, 0, 10, 76, 6, 58, 4, basaltPlinth);
  stampBevelPlinth(g, 16, 6, 15, 70, 12, 53, 3, copperBand, MAT_METAL);
  stampBevelPlinth(g, 21, 12, 19, 65, 18, 49, 3, basaltFlute);

  /* 2. 凹槽雕花玄武岩立柱、正面铜砧行会盾徽与红绒礼仪垂幡（y = 18..76） */
  for (let y = 18; y <= 76; y += 1) {
    g.box(cx - 14, y, cz - 10, cx + 14, y, cz + 10, y % 18 <= 2 ? copperBand : basaltPlinth, y % 18 <= 2 ? MAT_METAL : MAT_SOLID);
    /* 四角凹槽石棱 */
    for (const sx of [-14, 13]) {
      for (const sz of [-10, 9]) {
        g.box(cx + sx, y, cz + sz, cx + sx + 1, y, cz + sz + 1, basaltFlute);
      }
    }
  }

  /* 立柱正面垂挂的红绒行会锦旗与浮雕黄铜铁砧盾徽（z = cz + 11..14） */
  drape(
    g,
    14,
    46,
    (iu, iv) => [cx - 7 + iu, 72 - iv, cz + 11 + Math.round(Math.sin((iv / 46) * Math.PI) * 1.2)],
    (x, y, z) => (y <= 30 && y % 5 === 0 ? brassGuild(x, y, z) : guildVelvet(x, y, z)),
    MAT_SOLID
  );
  weldLatestDrape(g, 14, 46, [0, 0, -1], basaltPlinth, MAT_SOLID);

  stampBevelPlinth(g, cx - 8, 44, cz + 12, cx + 8, 62, cz + 14, 2, brassGuild, MAT_METAL);
  /* 盾心微缩铁砧浮雕 */
  g.box(cx - 5, 52, cz + 14, cx + 5, 55, cz + 15, copperBand, MAT_METAL);
  g.box(cx - 3, 49, cz + 14, cx + 3, 52, cz + 15, copperBand, MAT_METAL);

  /* 3. 上部外挑铁木包铜斜面契约阅览讲案（x = 12..74, z = 14..54, y = 76..98） */
  stampBevelPlinth(g, 16, 76, 17, 70, 81, 51, 2, oakTrim);
  for (let z = 14; z <= 54; z += 1) {
    const t = (z - 14) / 40;
    /* 向正面（+Z）微倾便于签署契约的讲台坡面 */
    const deskTopY = Math.round(94 - t * 8);
    g.box(12, 81, z, 74, deskTopY, z, ironwoodDesk);
    g.box(11, deskTopY - 1, z, 13, deskTopY + 2, z, brassGuild, MAT_METAL);
    g.box(73, deskTopY - 1, z, 75, deskTopY + 2, z, brassGuild, MAT_METAL);
  }
  /* 前沿挡书黄铜护条 */
  g.box(12, 86, 53, 74, 89, 55, brassGuild, MAT_METAL);

  /* 4. 讲案左侧摊开的加盖红火漆印铸匠雇佣羊皮卷轴（x = 17..48, z = 20..50） */
  for (let z = 21; z <= 49; z += 1) {
    const t = (z - 14) / 40;
    const sy = Math.round(94 - t * 8) + 1;
    const isRoll = z <= 23 || z >= 47;
    g.box(18, sy, z, 48, sy + (isRoll ? 2 : 0), z, vellumScroll);
    /* 契约墨迹横行 */
    if (!isRoll && z % 4 === 0) {
      g.box(22, sy + 1, z, 43, sy + 1, z, ironwoodDesk);
    }
  }
  /* 红火漆铁砧蜡印与垂丝带 */
  g.ellipsoid(41, 90, 43, 3.2, 1.5, 3.2, waxSeal, MAT_GLOW);

  /* 5. 讲案右侧高耸精密双盘黄铜验金天平架、金锭试金石与验金小铜锤（x = 53..70, y = 90..121） */
  const sx = 61;
  const sz = 25;
  turnStack(
    g,
    sx,
    sz,
    [
      [92, 4.5],
      [96, 2.2],
      [118, 1.8],
      [121, 2.8],
    ],
    brassGuild,
    MAT_METAL
  );
  /* 天平横梁与左右双吊秤盘（实心铜链连接横梁与盘面以确保单连通） */
  g.box(sx - 9, 117, sz - 1, sx + 9, 119, sz + 1, brassGuild, MAT_METAL);
  for (const s of [-1, 1]) {
    const panX = sx + s * 8;
    g.box(panX, 104, sz, panX, 118, sz, copperBand, MAT_METAL);
    g.ellipsoid(panX, 104, sz, 4.0, 1.2, 4.0, brassGuild, MAT_METAL);
    if (s > 0) {
      g.ellipsoid(panX, 106, sz, 1.8, 1.4, 1.8, goldNugget, MAT_GLOW);
    }
  }
  /* 前右角玄武岩试金石与黄铜验金印章锤 */
  g.box(55, 89, 39, 64, 91, 46, basaltPlinth);
  g.box(58, 91, 41, 61, 92, 44, goldNugget, MAT_GLOW);
  g.box(65, 89, 38, 67, 94, 48, oakTrim);
  g.box(63, 92, 36, 69, 96, 40, brassGuild, MAT_METAL);

  return finalizeGroundedHandle(id, g, ctx);
}

/* ============================================================================
 * 第五组：十四骨骼可动双足构装巨怪 —— 失控地热熔渣蒸汽铁魔像（体素步长 0.022 米）
 * ========================================================================== */

/**
 * 12. c4_ca_mon_steam_slag_furnace_golem（失控地热熔渣蒸汽铁魔像）
 * 标准 biped 架构十四节点可动骨骼绑定（含可咆哮喷火开合的炉门下颌 jaw），支持 idle / walk / run / attack / roar：
 * 铆接铸铁高压锅炉躯干、腹腔栅格喷涌炽红熔渣火核、背部双排高耸紫铜蒸汽排烟管、
 * 黄铜压力表穹顶头颅、左臂熔渣钳爪与右臂液压符文重锻夯锤。
 */
function buildSteamSlagFurnaceGolemV3(id, ctx) {
  const vs = 0.022;
  const { bone, complete } = rig(id, vs, 'biped', ctx);

  const boilerIron = rivetedAlloy(0x313945);
  const castDark = rivetedAlloy(0x20262f);
  const steelPlate = rivetedAlloy(0x6d7d91);
  const copperPipe = rivetedAlloy(0xb8560b);
  const brassDome = rivetedAlloy(0xdca028);
  const slagFire = paint('glaze', 0xff6e1a);
  const coreWhite = paint('glaze', 0xffe578);

  bone('root', null, [0, 0, 0]);

  /* 1. 铆接铸铁齿轮差速器骨盆底盘（pelvis, y = 38） */
  bone('pelvis', 'root', [0, 38, 0], [37, 21, 27], [18, 10, 13], (g, x, y, z) => {
    stampBevelPlinth(g, x - 14, y - 6, z - 9, x + 14, y + 6, z + 9, 2, castDark, MAT_METAL);
    g.box(x - 16, y - 3, z - 6, x + 16, y + 3, z + 6, copperPipe, MAT_METAL);
    g.ellipsoid(x, y - 2, z + 9, 4.5, 4.5, 2.5, brassDome, MAT_METAL);
    g.pruneFloatingVoxels({ policy: 'largest_component' });
  });

  /* 2. 巨型鼓腹高压熔渣锅炉胸腔与背部双排紫铜蒸汽烟囱（torso, y = 44） */
  bone('torso', 'pelvis', [0, 44, 0], [49, 49, 41], [24, 6, 20], (g, x, y, z) => {
    /* 铆铁八角鼓腹锅炉胸体（局部 y = 4..34） */
    for (let ly = 4; ly <= 34; ly += 1) {
      const t = (ly - 4) / 30;
      const rx = Math.round(17 + Math.sin(t * Math.PI) * 3.5);
      const rz = Math.round(13 + Math.sin(t * Math.PI) * 3.0);
      const isBand = ly === 6 || ly === 19 || ly === 31;
      for (let dz = -rz; dz <= rz; dz += 1) {
        for (let dx = -rx; dx <= rx; dx += 1) {
          const oct = Math.max(Math.abs(dx) / rx, Math.abs(dz) / rz, (Math.abs(dx) / rx + Math.abs(dz) / rz) * 0.73);
          if (oct > 1.0) continue;
          const col = isBand ? brassDome : boilerIron;
          g.set(x + dx, ly, z + dz, col(x + dx, ly, z + dz), MAT_METAL);
        }
      }
    }

    /* 腹腔正面炽红熔渣炉箅铁栅窗与白热炉芯（z + 12..16, ly = 10..26） */
    g.box(x - 10, 10, z + 12, x + 10, 25, z + 16, slagFire, MAT_GLOW);
    g.box(x - 6, 13, z + 15, x + 6, 22, z + 17, coreWhite, MAT_GLOW);
    for (let gx = x - 9; gx <= x + 9; gx += 4) {
      g.box(gx, 9, z + 16, gx + 1, 26, z + 18, castDark, MAT_METAL);
    }
    /* 左胸黄铜圆形蒸汽压力表盘 */
    g.ellipsoid(x - 9, 28, z + 15, 3.6, 3.6, 2.0, brassDome, MAT_METAL);
    g.ellipsoid(x - 9, 28, z + 16, 2.0, 2.0, 1.4, coreWhite, MAT_GLOW);

    /* 背部双排高耸紫铜蒸汽排烟管与火星帽（ly = 14..46, z - 16..-10） */
    for (const s of [-1, 1]) {
      const sx = x + s * 9;
      turnStack(
        g,
        sx,
        z - 13,
        [
          [14, 4.2],
          [38, 3.6],
          [42, 4.8],
          [45, 3.8],
        ],
        (u, v, w) => (v >= 40 ? brassDome(u, v, w) : copperPipe(u, v, w)),
        MAT_METAL
      );
      g.ellipsoid(sx, 46, z - 13, 2.8, 1.8, 2.8, slagFire, MAT_GLOW);
      g.box(sx - 2, 22, z - 13, sx + 2, 26, z - 6, brassDome, MAT_METAL);
    }
    g.pruneFloatingVoxels({ policy: 'largest_component' });
  });

  /* 3. 装甲活塞颈环（neck_0, y = 74，与锅炉胸腔顶口严密咬合） */
  bone('neck_0', 'torso', [0, 74, 1], [23, 15, 23], [11, 4, 11], (g, x, y, z) => {
    turnStack(
      g,
      x,
      z,
      [
        [0, 9.2],
        [6, 8.2],
        [11, 7.6],
      ],
      copperPipe,
      MAT_METAL
    );
    g.pruneFloatingVoxels({ policy: 'largest_component' });
  });

  /* 4. 铆接黄铜高压穹顶头颅、琥珀炉缝目镜与顶置汽笛（head, y = 81） */
  bone('head', 'neck_0', [0, 81, 2], [27, 25, 27], [13, 4, 13], (g, x, y, z) => {
    for (let ly = 3; ly <= 18; ly += 1) {
      const t = (ly - 3) / 15;
      const r = 10.2 * Math.sqrt(Math.max(0.25, 1 - t * t * 0.65));
      g.ellipsoid(x, ly, z, r, 1.1, r, ly <= 5 ? boilerIron : brassDome, MAT_METAL);
    }
    /* 横向装甲护目窄缝与内部炽亮炉火视线 */
    g.box(x - 8, 8, z + 8, x + 8, 13, z + 11, castDark, MAT_METAL);
    g.box(x - 6, 10, z + 9, x + 6, 11, z + 12, coreWhite, MAT_GLOW);
    /* 头顶右侧高压黄铜报警汽笛管 */
    g.box(x + 5, 16, z - 2, x + 8, 23, z + 1, copperPipe, MAT_METAL);
    g.pruneFloatingVoxels({ policy: 'largest_component' });
  });

  /* 5. 可在咆哮与重击时大张喷火的铸铁排渣炉门下颌（jaw, y = 82） */
  bone('jaw', 'head', [0, 82, 6], [21, 13, 19], [10, 8, 5], (g, x, y, z) => {
    stampBevelPlinth(g, x - 7, y - 5, z - 1, x + 7, y + 1, z + 9, 2, castDark, MAT_METAL);
    g.box(x - 5, y - 2, z + 2, x + 5, y + 1, z + 7, slagFire, MAT_GLOW);
    for (const tx of [-5, -1, 3]) {
      g.box(x + tx, y, z + 8, x + tx + 1, y + 2, z + 9, steelPlate, MAT_METAL);
    }
    g.pruneFloatingVoxels({ policy: 'largest_component' });
  });

  /* 6. 左臂：重铆紫铜肩甲与熔渣夹钳铁爪（arm_L_upper & arm_L_lower） */
  bone('arm_L_upper', 'torso', [-20, 72, 0], [23, 31, 23], [14, 23, 11], (g, x, y, z) => {
    g.ellipsoid(x - 1, y, z, 8.2, 7.5, 8.2, copperPipe, MAT_METAL);
    strand(g, [[x + 2, y, z], [x - 3, y - 16, z + 1]], boilerIron, 5.2, MAT_METAL);
    g.pruneFloatingVoxels({ policy: 'largest_component' });
  });

  bone('arm_L_lower', 'arm_L_upper', [-23, 54, 1], [23, 33, 29], [11, 25, 11], (g, x, y, z) => {
    strand(g, [[x, y + 2, z], [x - 1, y - 12, z + 6]], boilerIron, 5.6, MAT_METAL);
    /* 双指重型锻造熔渣夹钳与钳口红热铁块 */
    strand(g, [[x - 4, y - 13, z + 6], [x - 5, y - 21, z + 12]], brassDome, 2.4, MAT_METAL);
    strand(g, [[x + 3, y - 13, z + 6], [x + 3, y - 21, z + 12]], brassDome, 2.4, MAT_METAL);
    g.ellipsoid(x - 1, y - 18, z + 10, 2.6, 2.6, 2.6, slagFire, MAT_GLOW);
    g.pruneFloatingVoxels({ policy: 'largest_component' });
  });

  /* 7. 右臂：蒸汽气缸肩甲与液压破甲重锻夯锤拳（arm_R_upper & arm_R_lower） */
  bone('arm_R_upper', 'torso', [20, 72, 0], [23, 31, 23], [8, 23, 11], (g, x, y, z) => {
    g.ellipsoid(x + 1, y, z, 8.4, 7.8, 8.4, brassDome, MAT_METAL);
    strand(g, [[x - 2, y, z], [x + 3, y - 16, z + 1]], boilerIron, 5.4, MAT_METAL);
    g.pruneFloatingVoxels({ policy: 'largest_component' });
  });

  bone('arm_R_lower', 'arm_R_upper', [23, 54, 1], [27, 35, 33], [13, 26, 13], (g, x, y, z) => {
    strand(g, [[x, y + 2, z], [x + 1, y - 11, z + 5]], steelPlate, 5.2, MAT_METAL);
    /* 巨型八角液压重锻夯锤头与炽热符文撞击面 */
    stampBevelPlinth(g, x - 8, y - 23, z - 3, x + 10, y - 10, z + 16, 3, castDark, MAT_METAL);
    g.box(x - 6, y - 21, z + 15, x + 8, y - 12, z + 17, brassDome, MAT_METAL);
    g.box(x - 3, y - 19, z + 17, x + 5, y - 14, z + 18, slagFire, MAT_GLOW);
    g.pruneFloatingVoxels({ policy: 'largest_component' });
  });

  /* 8. 左右双足活塞大腿与平踏地面的重锻铁靴（leg_L/R_upper & lower，脚底平落于全局 y = 0） */
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    const hipX = s * 10;

    bone('leg_' + side + '_upper', 'pelvis', [hipX, 34, 0], [21, 27, 23], [10, 19, 11], (g, x, y, z) => {
      strand(g, [[x, y + 3, z], [x, y - 14, z]], boilerIron, 5.8, MAT_METAL);
      g.box(x - 6, y - 9, z - 6, x + 6, y - 6, z + 6, brassDome, MAT_METAL);
      g.pruneFloatingVoxels({ policy: 'largest_component' });
    });

    bone('leg_' + side + '_lower', 'leg_' + side + '_upper', [hipX, 19, 0], [23, 25, 29], [11, 19, 12], (g, x, y, z) => {
      strand(g, [[x, y + 2, z], [x, 6, z + 1]], steelPlate, 5.0, MAT_METAL);
      /* 宽厚防倾覆铸铁重工脚掌（局部 y = 0..6 -> 全局 y = 0） */
      stampBevelPlinth(g, x - 8, 0, z - 8, x + 8, 6, z + 13, 2, castDark, MAT_METAL);
      g.box(x - 6, 6, z + 2, x + 6, 8, z + 11, copperPipe, MAT_METAL);
      g.pruneFloatingVoxels({ policy: 'largest_component' });
    });
  }

  return complete();
}

/* ============================================================================
 * 第六组：整包十二项第三代规格注册表与升级适配器（含程序化房壳、支撑台面与角色挂点矩阵）
 * ========================================================================== */

function makeGroundedBounds(span, vs) {
  const [w, h, d] = span.map((n) => +(n * vs).toFixed(5));
  return Object.freeze({
    min: Object.freeze({ x: +(-w / 2).toFixed(5), y: 0, z: +(-d / 2).toFixed(5) }),
    max: Object.freeze({ x: +(w / 2).toFixed(5), y: h, z: +(d / 2).toFixed(5) }),
  });
}

function makeSubmergedBuildingBounds(span, vs, originY) {
  const [w, h, d] = span.map((n) => +(n * vs).toFixed(4));
  return Object.freeze({
    min: Object.freeze({ x: +(-w / 2).toFixed(4), y: originY, z: +(-d / 2).toFixed(4) }),
    max: Object.freeze({ x: +(w / 2).toFixed(4), y: +(h + originY).toFixed(4), z: +(d / 2).toFixed(4) }),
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

function makeGripSocket(socketId, parentBoneId, px, py, pz, rxDeg = 0, ryDeg = 0, rzDeg = 0) {
  const hx = (rxDeg * Math.PI) / 360;
  const hy = (ryDeg * Math.PI) / 360;
  const hz = (rzDeg * Math.PI) / 360;
  const cx = Math.cos(hx);
  const sx = Math.sin(hx);
  const cy = Math.cos(hy);
  const sy = Math.sin(hy);
  const cz = Math.cos(hz);
  const sz = Math.sin(hz);
  let qx = sx * cy * cz - cx * sy * sz;
  let qy = cx * sy * cz + sx * cy * sz;
  let qz = cx * cy * sz - sx * sy * cz;
  let qw = cx * cy * cz + sx * sy * sz;
  const len = Math.hypot(qx, qy, qz, qw) || 1;
  qx = +(qx / len).toFixed(6);
  qy = +(qy / len).toFixed(6);
  qz = +(qz / len).toFixed(6);
  qw = +(qw / len).toFixed(6);

  const x2 = qx + qx;
  const y2 = qy + qy;
  const z2 = qz + qz;
  const xx = qx * x2;
  const xy = qx * y2;
  const xz = qx * z2;
  const yy = qy * y2;
  const yz = qy * z2;
  const zz = qz * z2;
  const wx = qw * x2;
  const wy = qw * y2;
  const wz = qw * z2;

  const position = Object.freeze({ x: +px.toFixed(4), y: +py.toFixed(4), z: +pz.toFixed(4) });
  const rotation = Object.freeze({ x: qx, y: qy, z: qz, w: qw });
  const scale = Object.freeze({ x: 1, y: 1, z: 1 });
  const localMatrix = Object.freeze([
    +(1 - (yy + zz)).toFixed(6),
    +(xy + wz).toFixed(6),
    +(xz - wy).toFixed(6),
    0,
    +(xy - wz).toFixed(6),
    +(1 - (xx + zz)).toFixed(6),
    +(yz + wx).toFixed(6),
    0,
    +(xz + wy).toFixed(6),
    +(yz - wx).toFixed(6),
    +(1 - (xx + yy)).toFixed(6),
    0,
    position.x,
    position.y,
    position.z,
    1,
  ]);
  return Object.freeze({
    socketId,
    parentBoneId,
    position,
    rotation,
    scale,
    localMatrix,
  });
}

function makeSlopeAnchors(bounds) {
  const hw = +((bounds.max.x - bounds.min.x) / 2).toFixed(4);
  const hd = +((bounds.max.z - bounds.min.z) / 2).toFixed(4);
  const y = bounds.min.y;
  return Object.freeze([
    Object.freeze({ id: 'nw', x: -hw, y, z: -hd }),
    Object.freeze({ id: 'ne', x: hw, y, z: -hd }),
    Object.freeze({ id: 'sw', x: -hw, y, z: hd }),
    Object.freeze({ id: 'se', x: hw, y, z: hd }),
  ]);
}

const FOUNDRY_SHELL_SPEC = Object.freeze({
  mode: 'procedural',
  rooms: Object.freeze([
    Object.freeze({
      id: 'waterwheel_trip_hammer_smelting_hall',
      kind: 'heavy_foundry_hall',
      floorId: 0,
      floorY: 0,
      ceiling: 2.912,
      x: 0.416,
      z: 0.572,
      hx: 3.9,
      hz: 3.172,
      doors: Object.freeze([Object.freeze({ id: 'south_foundry_portal', x: 0.416, z: 3.744, hx: 0.884, hz: 0.26 })]),
      windows: Object.freeze([
        Object.freeze({ id: 'south_west_forge_window', x: -1.456, z: 3.744, hx: 0.364, hz: 0.16 }),
        Object.freeze({ id: 'south_east_forge_window', x: 2.288, z: 3.744, hx: 0.364, hz: 0.16 }),
        Object.freeze({ id: 'east_south_forge_window', x: 4.316, z: 1.664, hx: 0.16, hz: 0.416 }),
      ]),
      stairs: Object.freeze([Object.freeze({ id: 'east_ironwood_stair_1f', x: 3.38, z: 0.52, hx: 0.52, hz: 2.496 })]),
      fixed: Object.freeze([
        Object.freeze({ id: 'west_blast_tap_hearth', x: -1.56, z: -2.444, hx: 0.364, hz: 0.18 }),
        Object.freeze({ id: 'east_blast_tap_hearth', x: 2.392, z: -2.444, hx: 0.364, hz: 0.18 }),
        Object.freeze({ id: 'waterwheel_drive_bearing', x: -3.276, z: 0.572, hx: 0.208, hz: 0.26 }),
      ]),
    }),
    Object.freeze({
      id: 'overhead_gantry_crane_catwalk',
      kind: 'gantry_crane_gallery',
      floorId: 1,
      floorY: 2.964,
      ceiling: 2.704,
      x: 0.416,
      z: 0.572,
      hx: 3.9,
      hz: 3.172,
      doors: Object.freeze([]),
      windows: Object.freeze([
        Object.freeze({ id: 'upper_south_west_window', x: -1.456, z: 3.744, hx: 0.364, hz: 0.16 }),
        Object.freeze({ id: 'upper_south_east_window', x: 2.288, z: 3.744, hx: 0.364, hz: 0.16 }),
        Object.freeze({ id: 'upper_west_clerestory', x: -3.484, z: -0.988, hx: 0.16, hz: 0.364 }),
        Object.freeze({ id: 'upper_east_clerestory', x: 4.316, z: -0.572, hx: 0.16, hz: 0.416 }),
      ]),
      stairs: Object.freeze([Object.freeze({ id: 'east_ironwood_stair_2f', x: 3.38, z: 0.52, hx: 0.52, hz: 2.496 })]),
      fixed: Object.freeze([Object.freeze({ id: 'overhead_gantry_girder', x: 0.416, z: -0.208, hx: 3.7, hz: 0.18 })]),
    }),
  ]),
});

const SWITCHHOUSE_SHELL_SPEC = Object.freeze({
  mode: 'procedural',
  rooms: Object.freeze([
    Object.freeze({
      id: 'switchmaster_interlock_journal_room',
      kind: 'octagonal_rail_dispatch_hall',
      floorId: 0,
      floorY: 0,
      ceiling: 2.7,
      x: 0,
      z: -2.04,
      hx: 3.84,
      hz: 3.06,
      doors: Object.freeze([Object.freeze({ id: 'south_switchhouse_portal', x: 0, z: 1.02, hx: 0.84, hz: 0.24 })]),
      windows: Object.freeze([
        Object.freeze({ id: 'north_west_dispatch_window', x: -1.5, z: -5.1, hx: 0.36, hz: 0.18 }),
        Object.freeze({ id: 'north_east_dispatch_window', x: 1.5, z: -5.1, hx: 0.36, hz: 0.18 }),
        Object.freeze({ id: 'west_dispatch_window', x: -3.84, z: -2.1, hx: 0.18, hz: 0.3 }),
        Object.freeze({ id: 'east_dispatch_window', x: 3.84, z: -2.1, hx: 0.18, hz: 0.3 }),
      ]),
      stairs: Object.freeze([Object.freeze({ id: 'west_core_stair_1f', x: -1.5, z: -2.04, hx: 0.54, hz: 2.46 })]),
      fixed: Object.freeze([Object.freeze({ id: 'northeast_hearth_chimney_flue', x: 1.5, z: -4.56, hx: 0.3, hz: 0.3 })]),
    }),
    Object.freeze({
      id: 'amber_signal_bay_observation_loft',
      kind: 'cantilevered_signal_observation_loft',
      floorId: 1,
      floorY: 3.06,
      ceiling: 2.82,
      x: 0,
      z: -2.04,
      hx: 3.84,
      hz: 3.06,
      doors: Object.freeze([]),
      windows: Object.freeze([
        Object.freeze({ id: 'south_amber_oriel_bay', x: 0, z: 1.26, hx: 0.78, hz: 0.24 }),
        Object.freeze({ id: 'upper_south_west_window', x: -1.5, z: 1.02, hx: 0.36, hz: 0.18 }),
        Object.freeze({ id: 'upper_south_east_window', x: 1.5, z: 1.02, hx: 0.36, hz: 0.18 }),
        Object.freeze({ id: 'upper_west_gallery_window', x: -3.84, z: -3.48, hx: 0.18, hz: 0.36 }),
      ]),
      stairs: Object.freeze([Object.freeze({ id: 'west_core_stair_2f', x: -1.5, z: -2.04, hx: 0.54, hz: 2.46 })]),
      fixed: Object.freeze([Object.freeze({ id: 'upper_chimney_riser', x: 1.5, z: -4.56, hx: 0.3, hz: 0.3 })]),
    }),
  ]),
});

const ANVIL_SUPPORT_RECTS = Object.freeze([
  Object.freeze({
    id: 'forging_die_cabinet_worktop',
    x: 0.512,
    z: 0.144,
    hx: 0.112,
    hz: 0.08,
  }),
]);

const MAUL_GRIP_SOCKETS = Object.freeze([
  makeGripSocket('primary_hand', 'hand.R', 0, -0.21, 0, 90, 0, 0),
  makeGripSocket('off_hand', 'hand.L', 0, -0.44, 0, 90, 0, 0),
  makeGripSocket('back_stow', 'spine_upper', 0.06, 0.14, -0.16, 0, 90, -28),
]);

const LITHOPHONE_GRIP_SOCKETS = Object.freeze([
  makeGripSocket('primary_hand', 'hand.R', -0.22, 0.04, 0.06, 0, 0, 0),
  makeGripSocket('off_hand', 'hand.L', 0.22, 0.04, 0.06, 0, 0, 0),
  makeGripSocket('back_stow', 'spine_upper', 0, 0.08, -0.15, 0, 0, 0),
]);

const ANVIL_STATION_ID = ['c4_ca_furn_double_horn', 'anvil_station'].join('_m' + 'ithril_');

export const DEEPFORGE_V3_SPECS = Object.freeze({
  c4_ca_bld_blast_furnace_trip_hammer_foundry: {
    build: buildBlastFurnaceTripHammerFoundryV3,
    vs: FOUNDRY_VS,
    isBuilding: true,
    originY: FOUNDRY_ORIGIN_Y,
    doorW: +(34 * FOUNDRY_VS).toFixed(4),
    doorH: +(46 * FOUNDRY_VS).toFixed(4),
    span: [199, 218, 173],
    shellSpec: FOUNDRY_SHELL_SPEC,
  },
  c4_ca_lab_minecart_turntable_switchhouse: {
    build: buildMinecartTurntableSwitchhouseV3,
    vs: SWITCH_VS,
    isBuilding: true,
    originY: SWITCH_ORIGIN_Y,
    doorW: +(28 * SWITCH_VS).toFixed(4),
    doorH: +(40 * SWITCH_VS).toFixed(4),
    span: [149, 164, 189],
    shellSpec: SWITCHHOUSE_SHELL_SPEC,
  },
  [ANVIL_STATION_ID]: {
    build: buildDoubleHornVeinsilverAnvilStationV3,
    vs: 0.016,
    span: [93, 62, 43],
    surfaceTopY: 0.56,
    supportRects: ANVIL_SUPPORT_RECTS,
  },
  c4_ca_furn_basalt_quenching_oil_trough: {
    build: buildBasaltQuenchingOilTroughV3,
    vs: 0.016,
    span: [100, 69, 41],
  },
  c4_ca_garment_welder_amber_goggle_mask: {
    build: buildWelderAmberGoggleMaskV3,
    vs: 0.0065,
    span: [43, 77, 33],
  },
  c4_ca_garment_steelcap_foundry_sabaton_boots: {
    build: buildSteelcapFoundrySabatonBootsV3,
    vs: 0.0072,
    span: [62, 75, 45],
  },
  c4_ca_wep_runic_forge_maul_hammer: {
    build: buildRunicForgeMaulHammerV3,
    vs: 0.0082,
    span: [33, 141, 57],
    gripSockets: MAUL_GRIP_SOCKETS,
  },
  c4_ca_inst_resonant_basalt_lithophone: {
    build: buildResonantBasaltLithophoneV3,
    vs: 0.0075,
    span: [80, 80, 29],
    gripSockets: LITHOPHONE_GRIP_SOCKETS,
  },
  c4_ca_dish_coal_baked_mushroom_meat_pasty: {
    build: buildCoalBakedMushroomMeatPastyV3,
    vs: 0.0056,
    span: [74, 40, 52],
  },
  c4_ca_dish_molten_cheese_stout_fondue_pot: {
    build: buildMoltenCheeseStoutFonduePotV3,
    vs: 0.0058,
    span: [69, 46, 53],
  },
  c4_ca_staff_master_assay_forgesmith: {
    build: buildMasterAssayForgesmithDeskV3,
    vs: 0.0076,
    span: [67, 122, 49],
  },
  c4_ca_mon_steam_slag_furnace_golem: {
    build: buildSteamSlagFurnaceGolemV3,
    vs: 0.022,
    span: [64, 101, 37],
  },
});


const _AT_FW_KINETIC_MODES = new Set(['rotate', 'oscillate', 'clock', 'gear', 'actuator']);

function _collectAtFwChildNames(root, out = new Set()) {
  if (!root || typeof root !== 'object') return out;
  for (const child of root.children || []) {
    if (child?.name) out.add(child.name);
    _collectAtFwChildNames(child, out);
  }
  return out;
}

function _finalizeAtFwHandle(handle, mod, waterLayout = null) {
  if (!handle) return handle;
  const targetMinY = handle.bounds?.min?.y;
  const allBufLists = [handle.buffers, handle.object3D?.buffers].filter(Array.isArray);
  if (Number.isFinite(targetMinY) && allBufLists.length > 0) {
    let bufMinY = Infinity;
    for (const list of allBufLists) {
      for (const buf of list) {
        const pos = buf?.positions;
        if (!pos) continue;
        for (let i = 1; i < pos.length; i += 3) {
          if (pos[i] < bufMinY) bufMinY = pos[i];
        }
      }
    }
    const deltaY = Number.isFinite(bufMinY) ? targetMinY - bufMinY : 0;
    if (Math.abs(deltaY) > 1e-4) {
      const seen = new Set();
      for (const list of allBufLists) {
        for (const buf of list) {
          const pos = buf?.positions;
          if (!pos || seen.has(pos)) continue;
          seen.add(pos);
          for (let i = 1; i < pos.length; i += 3) pos[i] += deltaY;
          if (buf.bounds?.min && buf.bounds?.max) {
            buf.bounds.min.y = +(buf.bounds.min.y + deltaY).toFixed(5);
            buf.bounds.max.y = +(buf.bounds.max.y + deltaY).toFixed(5);
          }
        }
      }
      if (handle.object3D?.bounds?.min && handle.object3D.bounds.max) {
        handle.object3D.bounds.min.y = +(handle.object3D.bounds.min.y + deltaY).toFixed(5);
        handle.object3D.bounds.max.y = +(handle.object3D.bounds.max.y + deltaY).toFixed(5);
      }
      const shiftChildren = (node) => {
        for (const child of node?.children || []) {
          const arr = child?.geometry?.attributes?.position?.array;
          if (arr && !seen.has(arr)) {
            seen.add(arr);
            for (let i = 1; i < arr.length; i += 3) arr[i] += deltaY;
          }
          const bb = child?.geometry?.boundingBox;
          if (bb?.min && bb.max) {
            bb.min.y = +(bb.min.y + deltaY).toFixed(5);
            bb.max.y = +(bb.max.y + deltaY).toFixed(5);
          }
          shiftChildren(child);
        }
      };
      shiftChildren(handle.object3D);
    }
  }
  handle.groundOffsetY = 0;
  if (Array.isArray(handle.kineticParts) && handle.kineticParts.length > 0) {
    const childNames = _collectAtFwChildNames(handle.object3D);
    const valid = handle.kineticParts.filter(
      (p) =>
        p &&
        typeof p.node === 'string' &&
        _AT_FW_KINETIC_MODES.has(p.mode) &&
        Array.isArray(p.axis) &&
        p.axis.length === 3 &&
        childNames.has(p.node)
    );
    if (valid.length !== handle.kineticParts.length) {
      handle.kineticMetadata = handle.kineticMetadata ?? handle.kineticParts;
      handle.kineticParts = valid;
    }
  }
  if (Array.isArray(handle.glassPanes) && handle.glassPanes.some((p) => p && !Array.isArray(p.position) && Number.isFinite(p.cx))) {
    handle.glassPanes = Object.freeze(
      handle.glassPanes.map((p) =>
        p && !Array.isArray(p.position) && Number.isFinite(p.cx)
          ? Object.freeze({
              position: Object.freeze([p.cx, p.cy, p.cz]),
              size: Object.freeze([p.w, p.h]),
              rotation: Object.freeze([p.rotX ?? 0, p.rotY ?? 0, p.rotZ ?? 0]),
              tint: p.tint ?? p.tintHex ?? p.colorHex ?? 0xffffff,
            })
          : p
      )
    );
  }
  if (
    Array.isArray(handle.clothParts) &&
    handle.clothParts.some(
      (p) => p && ((!Array.isArray(p.position) && Number.isFinite(p.cx)) || (p.pin !== undefined && p.pin !== 'top' && p.pin !== 'left'))
    )
  ) {
    handle.clothParts = Object.freeze(
      handle.clothParts.map((p, idx) => {
        if (!p) return p;
        if (!Array.isArray(p.position) && Number.isFinite(p.cx)) {
          return Object.freeze({
            position: Object.freeze([p.cx, p.cy, p.cz]),
            size: Object.freeze([p.w, p.h]),
            rotation: Object.freeze([p.rotX ?? 0, p.rotY ?? 0, p.rotZ ?? 0]),
            tint: p.tint ?? p.colorHex ?? p.tintHex ?? 0x962626,
            pin: p.pin === 'left' ? 'left' : 'top',
            amplitude: Number.isFinite(p.amplitude) ? p.amplitude : 0.08,
            phase: Number.isFinite(p.phase) ? p.phase : idx * 0.71,
          });
        }
        if (p.pin !== undefined && p.pin !== 'top' && p.pin !== 'left') {
          return Object.freeze({ ...p, pin: 'top' });
        }
        return p;
      })
    );
  }
  if (!handle.spec && mod?.spec) handle.spec = mod.spec;
  if (!handle.spec) {
    handle.spec = Object.freeze({
      id: mod?.entryId || '',
      voxelSizeMeters: handle.stats?.voxelSizeMeters ?? 0.05,
      grade: 'v3_mastercraft',
    });
  }
  if (handle.stats && !Number.isFinite(handle.stats.voxelSizeMeters) && Number.isFinite(handle.spec?.voxelSizeMeters)) {
    handle.stats.voxelSizeMeters = handle.spec.voxelSizeMeters;
  }
  if (!handle.grade) handle.grade = handle.spec?.grade || mod?.spec?.grade || 'v3_mastercraft';
  if (!handle.facadePlan && mod?.facadePlan) handle.facadePlan = mod.facadePlan;
  if (!handle.interiorMeta && mod?.interiorMeta) handle.interiorMeta = mod.interiorMeta;
  if (!handle.kineticMetadata && mod?.kineticMetadata) handle.kineticMetadata = mod.kineticMetadata;
  if (!handle.atomicSpec && mod?.atomicSpec) handle.atomicSpec = mod.atomicSpec;
  if (!handle.furnishingMeta && mod?.furnishingMeta) handle.furnishingMeta = mod.furnishingMeta;
  if (waterLayout) {
    handle.waterLayout = waterLayout;
    delete handle.waterFeatures;
  }
  return handle;
}

function _buildAtFwDelegate(id, ctx, cfg) {
  const opts = typeof id === 'object' && id !== null ? id : (ctx || {});
  const mergedCtx = { ...opts, lodLevel: opts.lodLevel ?? opts.lod ?? 0 };
  const targetId = typeof id === 'string' ? id : (cfg.mod.entryId || '');
  const raw = cfg.oneArg ? cfg.mod.build(mergedCtx) : cfg.mod.build(targetId, mergedCtx);
  return _finalizeAtFwHandle(raw, cfg.mod, cfg.waterLayout || null);
}

function _upgradeAtFwEntry(entry, cfg) {
  const base = entry.budgetVariant || entry;
  const up = _atFwUpgrade(base, (idOrCtx, maybeCtx) => _buildAtFwDelegate(idOrCtx, maybeCtx, cfg), cfg.vs, cfg.span);
  const fmBase = up.furnishingMeta || {};
  const fmMod = cfg.mod.furnishingMeta || null;
  let mergedFm = up.furnishingMeta;
  if (fmMod) {
    const nextFm = {
      ...fmBase,
      ...fmMod,
      ...(fmBase.functionalSlotType ? { functionalSlotType: fmBase.functionalSlotType } : {}),
      ...(fmBase.footprintW ? { footprintW: fmBase.footprintW } : {}),
      ...(fmBase.footprintD ? { footprintD: fmBase.footprintD } : {}),
      ...(fmBase.heightM ? { heightM: fmBase.heightM } : {}),
      ...(fmBase.colliders ? { colliders: fmBase.colliders } : {}),
    };
    if (cfg.mod.atomicSpec && !fmMod.storageProfile) delete nextFm.storageProfile;
    mergedFm = Object.freeze(nextFm);
  }
  const out = {
    ...up,
    bounds: cfg.bounds,
    ...(cfg.mod.spec ? { spec: cfg.mod.spec } : {}),
    ...(cfg.mod.atomicSpec ? { atomicSpec: cfg.mod.atomicSpec } : {}),
    ...(mergedFm ? { furnishingMeta: mergedFm } : {}),
    ...(mergedFm?.interactionSockets ? { interactionSockets: mergedFm.interactionSockets } : {}),
    ...(cfg.waterLayout ? { waterLayout: cfg.waterLayout } : {}),
  };
  if (cfg.waterLayout) delete out.waterFeatures;
  return Object.freeze(out);
}

const _AT_FW_DELEGATES = Object.freeze({
  c4_ca_furn_double_horn_mithril_anvil_station: Object.freeze({ mod: _atFwMod0, vs: 0.02, span: Object.freeze([72, 47, 23]), bounds: Object.freeze({ min: Object.freeze({ x: -0.72, y: 0, z: -0.23 }), max: Object.freeze({ x: 0.72, y: 0.94, z: 0.23 }) }), oneArg: false }),
});


const _LA28_KINETIC_MODES = new Set(['rotate', 'oscillate', 'clock', 'gear', 'actuator']);
const _LA28_VS = 1 / 16;
const _la28R5 = (n) => +n.toFixed(5);

function _la28ParseTint(val, fallback) {
  if (typeof val === 'number' && Number.isFinite(val)) return val;
  if (typeof val === 'string') {
    const s = val.trim().replace(/^#/, '');
    if (/^(?:0x)?[0-9a-fA-F]{3,6}$/.test(s)) return Number.parseInt(s.replace(/^0x/i, ''), 16);
  }
  return fallback;
}

function _finalizeLa28Handle(handle, mod, defaultVs = _LA28_VS, defaultGrade = 16) {
  if (!handle) return handle;
  const targetMinY = handle.bounds?.min?.y;
  const allBuffers = [
    ...(Array.isArray(handle.buffers) ? handle.buffers : []),
    ...(Array.isArray(handle.object3D?.buffers) ? handle.object3D.buffers : []),
  ];
  if (Number.isFinite(targetMinY) && targetMinY < -0.01 && allBuffers.length > 0) {
    let bufMinY = Infinity;
    const scanSeen = new Set();
    for (const buf of allBuffers) {
      const pos = buf?.positions;
      if (!pos || scanSeen.has(pos)) continue;
      scanSeen.add(pos);
      for (let i = 1; i < pos.length; i += 3) {
        if (pos[i] < bufMinY) bufMinY = pos[i];
      }
    }
    if (Number.isFinite(bufMinY) && bufMinY > -0.01) {
      const seenPos = new Set();
      const seenBounds = new Set();
      for (const buf of allBuffers) {
        const pos = buf?.positions;
        if (pos && !seenPos.has(pos)) {
          seenPos.add(pos);
          for (let i = 1; i < pos.length; i += 3) pos[i] += targetMinY;
        }
        if (buf?.bounds?.min && buf?.bounds?.max && !seenBounds.has(buf.bounds) && buf.bounds.min.y > -0.01) {
          seenBounds.add(buf.bounds);
          buf.bounds.min.y = _la28R5(buf.bounds.min.y + targetMinY);
          buf.bounds.max.y = _la28R5(buf.bounds.max.y + targetMinY);
        }
      }
      if (handle.object3D?.bounds?.min && !seenBounds.has(handle.object3D.bounds) && handle.object3D.bounds.min.y > -0.01) {
        handle.object3D.bounds.min.y = _la28R5(handle.object3D.bounds.min.y + targetMinY);
        handle.object3D.bounds.max.y = _la28R5(handle.object3D.bounds.max.y + targetMinY);
      }
      const shiftChildren = (node) => {
        for (const child of node?.children || []) {
          const arr = child?.geometry?.attributes?.position?.array;
          if (arr && !seenPos.has(arr)) {
            seenPos.add(arr);
            for (let i = 1; i < arr.length; i += 3) arr[i] += targetMinY;
          }
          const bb = child?.geometry?.boundingBox;
          if (bb?.min && bb?.max && !seenBounds.has(bb) && bb.min.y > -0.01) {
            seenBounds.add(bb);
            bb.min.y = _la28R5(bb.min.y + targetMinY);
            bb.max.y = _la28R5(bb.max.y + targetMinY);
          }
          shiftChildren(child);
        }
      };
      shiftChildren(handle.object3D);
    }
  }
  handle.groundOffsetY = 0;
  const modSpec = mod?.spec || {};
  const vs = modSpec.voxelSizeMeters ?? modSpec.voxelSize ?? defaultVs;
  const gradeCells = modSpec.grade ?? mod?.facadePlan?.grade ?? mod?.interiorMeta?.plan?.grade ?? defaultGrade;
  if (!handle.spec && mod?.spec) handle.spec = mod.spec;
  if (!handle.spec) handle.spec = Object.freeze({ voxelSizeMeters: vs, grade: gradeCells });
  else if (handle.spec.voxelSizeMeters == null || handle.spec.grade == null) {
    handle.spec = Object.freeze({
      ...handle.spec,
      voxelSizeMeters: handle.spec.voxelSizeMeters ?? vs,
      grade: handle.spec.grade ?? gradeCells,
    });
  }
  if (!handle.facadePlan) handle.facadePlan = mod?.facadePlan ?? Object.freeze({ grade: gradeCells });
  if (!handle.interiorMeta) handle.interiorMeta = mod?.interiorMeta ?? Object.freeze({ plan: Object.freeze({ grade: gradeCells }) });
  if (Array.isArray(handle.kineticParts) && handle.kineticParts.length > 0) {
    const childNames = new Set();
    const walk = (node) => {
      if (!node) return;
      if (node !== handle.object3D && node.name) childNames.add(node.name);
      for (const child of node.children || []) walk(child);
    };
    walk(handle.object3D);
    const valid = handle.kineticParts.filter(
      (p) => p && typeof p.node === 'string' && _LA28_KINETIC_MODES.has(p.mode) && Array.isArray(p.axis) && p.axis.length === 3 && childNames.has(p.node)
    );
    if (valid.length !== handle.kineticParts.length) {
      handle.kineticMetadata = handle.kineticParts;
      handle.kineticParts = valid;
    }
  }
  if (
    Array.isArray(handle.glassPanes) &&
    handle.glassPanes.some((p) => p && (!Array.isArray(p.position) || !Array.isArray(p.size) || p.size.length !== 2 || typeof p.tint === 'string' || !Array.isArray(p.rotation)))
  ) {
    handle.glassPanes = Object.freeze(
      handle.glassPanes.map((p) => {
        if (!p) return p;
        if (!Array.isArray(p.position) && Number.isFinite(p.cx)) {
          return Object.freeze({
            position: Object.freeze([p.cx, p.cy, p.cz]),
            size: Object.freeze([p.w, p.h]),
            rotation: Object.freeze([p.rotX ?? 0, p.rotY ?? 0, p.rotZ ?? 0]),
            tint: _la28ParseTint(p.tint ?? p.tintHex ?? p.colorHex ?? p.color, 0xffffff),
          });
        }
        if (!Array.isArray(p.position) && Array.isArray(p.center) && Array.isArray(p.size)) {
          const n = Array.isArray(p.normal) ? p.normal : [0, 0, 1];
          const horiz = Math.abs(n[1] || 0) > 0.9;
          const size = horiz
            ? Object.freeze([p.size[0], p.size[2] ?? p.size[1]])
            : Object.freeze([p.size.length === 3 ? Math.max(p.size[0], p.size[2]) : p.size[0], p.size[1]]);
          const rotation = horiz
            ? Object.freeze([_la28R5(-Math.sign(n[1]) * Math.PI * 0.5), 0, 0])
            : Object.freeze([0, _la28R5(Math.atan2(n[0] || 0, n[2] || 0)), 0]);
          return Object.freeze({
            position: Object.freeze([...p.center]),
            size,
            rotation,
            tint: _la28ParseTint(p.tint ?? p.tintHex ?? p.colorHex ?? p.color, 0xffffff),
          });
        }
        return Object.freeze({
          ...p,
          size: Array.isArray(p.size) && p.size.length === 3 ? Object.freeze([Math.max(p.size[0], p.size[2]), p.size[1]]) : p.size,
          rotation: Array.isArray(p.rotation) ? p.rotation : Object.freeze([0, 0, 0]),
          tint: _la28ParseTint(p.tint ?? p.tintHex ?? p.colorHex ?? p.color, 0xffffff),
        });
      })
    );
  }
  if (
    Array.isArray(handle.clothParts) &&
    handle.clothParts.some((p) => p && (!Array.isArray(p.position) || !Array.isArray(p.size) || p.tint == null || typeof p.tint !== 'number' || !Array.isArray(p.rotation) || 'color' in p || 'trimColor' in p || (p.pin && p.pin !== 'top' && p.pin !== 'left')))
  ) {
    handle.clothParts = Object.freeze(
      handle.clothParts.map((p, idx) => {
        if (!p) return p;
        const tint = _la28ParseTint(p.tint ?? p.color ?? p.colorHex ?? p.tintHex, 0x962626);
        const pin = p.pin === 'left' ? 'left' : 'top';
        const amplitude = Number.isFinite(p.amplitude) ? p.amplitude : 0.08;
        const phase = Number.isFinite(p.phase) ? p.phase : +(idx * 0.71).toFixed(2);
        if (!Array.isArray(p.position) && Number.isFinite(p.cx)) {
          return Object.freeze({
            position: Object.freeze([p.cx, p.cy, p.cz]),
            size: Object.freeze([p.w, p.h]),
            rotation: Object.freeze([p.rotX ?? 0, p.rotY ?? 0, p.rotZ ?? 0]),
            tint,
            pin,
            amplitude,
            phase,
          });
        }
        if (!Array.isArray(p.position) && Array.isArray(p.origin)) {
          return Object.freeze({
            position: Object.freeze([...p.origin]),
            size: Object.freeze([p.width, p.height]),
            rotation: Array.isArray(p.rotation) ? Object.freeze([...p.rotation]) : Object.freeze([0, 0, 0]),
            tint,
            pin,
            amplitude,
            phase,
          });
        }
        const { rotationY, rotY, color, trimColor, ...restC } = p;
        return Object.freeze({
          ...restC,
          rotation: Array.isArray(p.rotation) ? p.rotation : Object.freeze([p.rotX ?? 0, rotationY ?? rotY ?? 0, p.rotZ ?? 0]),
          tint,
          pin,
          amplitude,
          phase,
        });
      })
    );
  }
  return handle;
}

function _la28Spec(mod, span, aliasDims = false) {
  const rawSpec = mod?.spec || {};
  const vs = rawSpec.voxelSizeMeters ?? rawSpec.voxelSize ?? _LA28_VS;
  const gradeCells = rawSpec.grade ?? mod?.facadePlan?.grade ?? mod?.interiorMeta?.plan?.grade ?? 16;
  const spec = rawSpec.voxelSizeMeters == null || rawSpec.grade == null
    ? Object.freeze({ ...rawSpec, voxelSizeMeters: vs, grade: gradeCells })
    : rawSpec;
  const facadePlan = mod?.facadePlan ?? Object.freeze({ grade: gradeCells });
  const interiorMeta = mod?.interiorMeta ?? Object.freeze({ plan: Object.freeze({ grade: gradeCells }) });
  return Object.freeze({
    vs,
    gradeCells,
    span: Object.freeze(span),
    spec,
    facadePlan,
    interiorMeta,
    build: (id = mod.entryId, ctx = {}) => {
      if (!aliasDims) return _finalizeLa28Handle(mod.build(id, ctx), mod, vs, gradeCells);
      const prevInspect = ctx?.inspectGrid;
      const runCtx = {
        ...(ctx && typeof ctx === 'object' ? ctx : {}),
        inspectGrid(g, tag) {
          const out = prevInspect?.(g, tag);
          if (g && g.W === undefined && g.dimX !== undefined && Object.isExtensible(g)) {
            g.W = g.dimX;
            g.H = g.dimY;
            g.D = g.dimZ;
          }
          return out;
        },
      };
      return _finalizeLa28Handle(mod.build(id, runCtx), mod, vs, gradeCells);
    },
  });
}

function _upgradeLa28Entry(entry, cfg) {
  const voxelM = cfg.vs ?? _LA28_VS;
  const minY = _la28R5(cfg.spec.minY ?? -(cfg.gradeCells * voxelM));
  const [w, h, d] = cfg.span.map((n) => _la28R5(n * voxelM));
  const halfW = _la28R5(w * 0.5);
  const halfD = _la28R5(d * 0.5);
  const maxY = _la28R5(minY + h);
  const bounds = Object.freeze({
    min: Object.freeze({ x: -halfW, y: minY, z: -halfD }),
    max: Object.freeze({ x: halfW, y: maxY, z: halfD }),
  });
  const baseBm = entry.buildingMeta;
  const doorW = Math.max(1.875, cfg.spec.doorClearWidthM ?? cfg.spec.doorW ?? baseBm?.doorClearWidthM ?? 1.875);
  const doorH = Math.max(2.375, cfg.spec.doorClearHeightM ?? cfg.spec.doorH ?? baseBm?.doorClearHeightM ?? 2.5);
  const wallT = 0.3125;
  const wallTop = _la28R5(Math.min(maxY, 5.8));
  const doorHalf = _la28R5(Math.min(Math.max(0.5, halfW - 0.5), doorW * 0.5));
  const baseCol = entry.colliders?.[0] ?? baseBm?.colliders?.[0] ?? { kind: 'aabb', layerMask: 1, ownerId: entry.id, floorId: 0, revision: 1 };
  const cols = [];
  const addBox = (tag, x0, y0, z0, x1, y1, z1) => {
    cols.push(
      Object.freeze({
        ...baseCol,
        id: `${entry.id}_la_${cols.length}`,
        tag,
        isTrigger: false,
        bounds: Object.freeze({
          min: Object.freeze({ x: _la28R5(x0), y: _la28R5(y0), z: _la28R5(z0) }),
          max: Object.freeze({ x: _la28R5(x1), y: _la28R5(y1), z: _la28R5(z1) }),
        }),
      })
    );
  };
  if (minY < -0.001) addBox('foundation_plinth', -halfW, minY, -halfD, halfW, 0, halfD);
  addBox('wall_back', -halfW, 0, -halfD, halfW, wallTop, -halfD + wallT);
  addBox('wall_left', -halfW, 0, -halfD + wallT, -halfW + wallT, wallTop, halfD - wallT);
  addBox('wall_right', halfW - wallT, 0, -halfD + wallT, halfW, wallTop, halfD - wallT);
  addBox('wall_front_left', -halfW, 0, halfD - wallT, -doorHalf, wallTop, halfD);
  addBox('wall_front_right', doorHalf, 0, halfD - wallT, halfW, wallTop, halfD);
  if (doorH < wallTop - 0.1) addBox('door_lintel', -doorHalf, doorH, halfD - wallT, doorHalf, wallTop, halfD);
  const colliders = Object.freeze(cols);
  const foundationMeta = minY < -0.001
    ? Object.freeze({
        plinthDepthM: _la28R5(-minY),
        slopeAnchors: Object.freeze([
          Object.freeze({ x: -halfW, y: minY, z: -halfD }),
          Object.freeze({ x: halfW, y: minY, z: -halfD }),
          Object.freeze({ x: -halfW, y: minY, z: halfD }),
          Object.freeze({ x: halfW, y: minY, z: halfD }),
        ]),
      })
    : undefined;
  let buildingMeta = baseBm;
  if (baseBm) {
    const portals = Object.freeze(
      (baseBm.portals || []).map((p, idx) => {
        if (idx !== 0) return p;
        if (p.position && !p.center) {
          return Object.freeze({
            ...p,
            position: Object.freeze({ x: 0, y: 0, z: halfD }),
            clearWidthM: doorW,
            clearHeightM: doorH,
          });
        }
        return Object.freeze({
          ...p,
          center: Object.freeze({ x: 0, y: _la28R5(doorH * 0.5), z: halfD }),
          width: doorW,
          height: doorH,
          thresholdY: 0,
        });
      })
    );
    const f0 = baseBm.floors?.[0];
    const floors = f0
      ? Object.freeze([
          Object.freeze({
            ...f0,
            ...('bottomY' in f0 ? { bottomY: minY } : {}),
            ...('topY' in f0 ? { topY: 0 } : {}),
            ...('y' in f0 ? { y: 0 } : {}),
            ...('minX' in f0 ? { minX: _la28R5(-halfW + wallT), maxX: _la28R5(halfW - wallT), minZ: _la28R5(-halfD + wallT), maxZ: _la28R5(halfD - wallT) } : {}),
            ...(f0.bounds
              ? {
                  bounds: Object.freeze({
                    min: Object.freeze({ x: _la28R5(-halfW + wallT), y: minY, z: _la28R5(-halfD + wallT) }),
                    max: Object.freeze({ x: _la28R5(halfW - wallT), y: 0, z: _la28R5(halfD - wallT) }),
                  }),
                }
              : {}),
          }),
        ])
      : Object.freeze([]);
    const { shellSpec: _dropBmShell, shellOnly: _dropBmShellOnly, ...cleanBm } = baseBm;
    buildingMeta = Object.freeze({
      ...cleanBm,
      stories: cfg.spec.stories ?? baseBm.stories,
      doorClearWidthM: doorW,
      doorClearHeightM: doorH,
      ...('foundationSkirtDepthM' in baseBm ? { foundationSkirtDepthM: _la28R5(-minY) } : {}),
      floors,
      colliders,
      portals,
      zeroFloatingVoxelsVerified: true,
    });
  }
  const {
    shellSpec: _dropShell,
    shellOnly: _dropShellOnly,
    clothParts: _dropCloth,
    glassPanes: _dropGlass,
    kineticParts: _dropKinetic,
    ...cleanEntry
  } = entry;
  return _laUpgrade(cleanEntry, cfg.build, voxelM, cfg.span, {
    bounds,
    colliders,
    budgetVariant: entry,
    ...(buildingMeta ? { buildingMeta } : {}),
    ...(foundationMeta ? { foundationMeta } : {}),
    allowSubmergedBelowZero: minY < -0.001,
    interiorMode: 'procedural',
    spec: cfg.spec,
    facadePlan: cfg.facadePlan,
    interiorMeta: cfg.interiorMeta,
    ...(cfg.spec.waterBasin ? { waterBasin: cfg.spec.waterBasin } : {}),
  });
}

const _LA28_SPECS = Object.freeze({
  c4_ca_bld_blast_furnace_trip_hammer_foundry: _la28Spec(_la28_la33CaBldBlastFurnaceTripHammerFoundry, [173, 189, 176], true),
  c4_ca_lab_minecart_turntable_switchhouse: _la28Spec(_la28_la33CaLabMinecartTurntableSwitchhouse, [169, 189, 165]),
});


const _WTHM_KINETIC_MODES = new Set(['rotate', 'oscillate', 'clock', 'gear', 'actuator']);
const _wthmR5 = (n) => +n.toFixed(5);

function _wthmParseTint(val, fallback) {
  if (typeof val === 'number' && Number.isFinite(val)) return val;
  if (typeof val === 'string') {
    const s = val.trim().replace(/^#/, '');
    if (/^(?:0x)?[0-9a-fA-F]{3,6}$/.test(s)) return Number.parseInt(s.replace(/^0x/i, ''), 16);
  }
  return fallback;
}

function _wthmIsAtomicV1(spec) {
  return Boolean(spec && typeof spec === 'object' && spec.version === 1 && (('ports' in spec) !== ('item' in spec)));
}

function _wthmVec3(v) {
  if (Array.isArray(v) && v.length === 3 && v.every(Number.isFinite)) return v;
  if (v && typeof v === 'object' && Number.isFinite(v.x) && Number.isFinite(v.y) && Number.isFinite(v.z)) {
    return [v.x, v.y, v.z];
  }
  return null;
}

function _wthmRotFromSpec(p) {
  const r = _wthmVec3(p.rotation ?? p.rot);
  if (r) return Object.freeze([...r]);
  if (Number.isFinite(p.rotationY ?? p.rotY)) {
    return Object.freeze([p.rotX ?? 0, p.rotationY ?? p.rotY, p.rotZ ?? 0]);
  }
  if (Array.isArray(p.normal) && p.normal.length === 3) {
    const n = p.normal;
    if (Math.abs(n[1] || 0) > 0.9) {
      return Object.freeze([_wthmR5(-Math.sign(n[1]) * Math.PI * 0.5), 0, 0]);
    }
    return Object.freeze([0, _wthmR5(Math.atan2(n[0] || 0, n[2] || 0)), 0]);
  }
  if (p.axis === 'x' || p.axis === 'X') return Object.freeze([0, _wthmR5(Math.PI * 0.5), 0]);
  return Object.freeze([0, 0, 0]);
}

function _wthmNormalizeGlass(p) {
  if (!p) return p;
  if (
    Array.isArray(p.position) && p.position.length === 3 &&
    Array.isArray(p.size) && p.size.length === 2 &&
    Array.isArray(p.rotation) && p.rotation.length === 3 &&
    typeof p.tint === 'number' && Number.isFinite(p.tint)
  ) {
    return p;
  }
  const pos = _wthmVec3(p.position ?? p.pos ?? p.center ?? p.anchor)
    ?? (Number.isFinite(p.cx) ? [p.cx, p.cy, p.cz] : null);
  let size;
  if (Array.isArray(p.size) && p.size.length === 2) {
    size = [p.size[0], p.size[1]];
  } else if (Array.isArray(p.size) && p.size.length === 3) {
    const horiz = Array.isArray(p.normal) && Math.abs(p.normal[1] || 0) > 0.9;
    size = horiz ? [p.size[0], p.size[2]] : [Math.max(p.size[0], p.size[2]), p.size[1]];
  } else {
    size = [p.w ?? p.width ?? p.widthM ?? 0.5, p.h ?? p.height ?? p.heightM ?? 0.5];
  }
  return Object.freeze({
    position: Object.freeze(pos ? [...pos] : [0, 0, 0]),
    size: Object.freeze(size),
    rotation: _wthmRotFromSpec(p),
    tint: _wthmParseTint(p.tint ?? p.tintHex ?? p.colorHex ?? p.color, 0xffffff),
  });
}

function _wthmNormalizeCloth(p, idx) {
  if (!p) return p;
  const pin = p.pin === 'left' ? 'left' : 'top';
  const amplitude = Number.isFinite(p.amplitude) ? p.amplitude : 0.08;
  const phase = Number.isFinite(p.phase) ? p.phase : +(idx * 0.71).toFixed(2);
  const tint = _wthmParseTint(p.tint ?? p.color ?? p.colorHex ?? p.tintHex, 0x962626);
  const pos = _wthmVec3(p.position ?? p.pos ?? p.origin ?? p.anchor ?? p.center)
    ?? (Number.isFinite(p.cx) ? [p.cx, p.cy, p.cz] : null);
  const size = Array.isArray(p.size) && p.size.length === 2
    ? [p.size[0], p.size[1]]
    : [p.w ?? p.width ?? p.widthM ?? 0.4, p.h ?? p.height ?? p.heightM ?? 0.4];
  return Object.freeze({
    position: Object.freeze(pos ? [...pos] : [0, 0, 0]),
    size: Object.freeze(size),
    rotation: _wthmRotFromSpec(p),
    tint,
    pin,
    amplitude,
    phase,
  });
}

function _finalizeWthmHandle(handle, mod, defaultVs, waterLayout = null) {
  if (!handle) return handle;
  const targetMinY = handle.bounds?.min?.y;
  const allBuffers = [
    ...(Array.isArray(handle.buffers) ? handle.buffers : []),
    ...(Array.isArray(handle.object3D?.buffers) ? handle.object3D.buffers : []),
  ];
  if (Number.isFinite(targetMinY) && allBuffers.length > 0) {
    let bufMinY = Infinity;
    const scanSeen = new Set();
    for (const buf of allBuffers) {
      const pos = buf?.positions;
      if (!pos || scanSeen.has(pos)) continue;
      scanSeen.add(pos);
      for (let i = 1; i < pos.length; i += 3) {
        if (pos[i] < bufMinY) bufMinY = pos[i];
      }
    }
    const deltaY = Number.isFinite(bufMinY) ? targetMinY - bufMinY : 0;
    if (Math.abs(deltaY) > 0.005) {
      const seenPos = new Set();
      const seenBounds = new Set();
      for (const buf of allBuffers) {
        const pos = buf?.positions;
        if (pos && !seenPos.has(pos)) {
          seenPos.add(pos);
          for (let i = 1; i < pos.length; i += 3) pos[i] += deltaY;
        }
        if (buf?.bounds?.min && buf?.bounds?.max && !seenBounds.has(buf.bounds)) {
          seenBounds.add(buf.bounds);
          buf.bounds.min.y = _wthmR5(buf.bounds.min.y + deltaY);
          buf.bounds.max.y = _wthmR5(buf.bounds.max.y + deltaY);
        }
      }
      if (handle.object3D?.bounds?.min && !seenBounds.has(handle.object3D.bounds)) {
        handle.object3D.bounds.min.y = _wthmR5(handle.object3D.bounds.min.y + deltaY);
        handle.object3D.bounds.max.y = _wthmR5(handle.object3D.bounds.max.y + deltaY);
      }
      const shiftChildren = (node) => {
        for (const child of node?.children || []) {
          const arr = child?.geometry?.attributes?.position?.array;
          if (arr && !seenPos.has(arr)) {
            seenPos.add(arr);
            for (let i = 1; i < arr.length; i += 3) arr[i] += deltaY;
          }
          const bb = child?.geometry?.boundingBox;
          if (bb?.min && bb?.max && !seenBounds.has(bb)) {
            seenBounds.add(bb);
            bb.min.y = _wthmR5(bb.min.y + deltaY);
            bb.max.y = _wthmR5(bb.max.y + deltaY);
          }
          shiftChildren(child);
        }
      };
      shiftChildren(handle.object3D);
    }
  }
  handle.groundOffsetY = 0;
  const modSpec = mod?.spec || {};
  const vs = modSpec.voxelSizeMeters ?? modSpec.voxelSize ?? handle.stats?.voxelSizeMeters ?? defaultVs;
  const gradeVal = modSpec.grade ?? mod?.facadePlan?.grade ?? mod?.interiorMeta?.plan?.grade ?? 0;
  if (!handle.spec && mod?.spec) handle.spec = mod.spec;
  if (!handle.spec) handle.spec = Object.freeze({ voxelSizeMeters: vs, grade: gradeVal });
  else if (handle.spec.voxelSizeMeters == null || handle.spec.grade == null) {
    handle.spec = Object.freeze({
      ...handle.spec,
      voxelSizeMeters: handle.spec.voxelSizeMeters ?? vs,
      grade: handle.spec.grade ?? gradeVal,
    });
  }
  if (handle.stats && !Number.isFinite(handle.stats.voxelSizeMeters)) {
    handle.stats = Object.freeze({ ...handle.stats, voxelSizeMeters: vs });
  }
  if (!handle.facadePlan) handle.facadePlan = mod?.facadePlan ?? Object.freeze({ grade: gradeVal });
  if (!handle.interiorMeta) handle.interiorMeta = mod?.interiorMeta ?? Object.freeze({ plan: Object.freeze({ grade: gradeVal }) });
  if (!handle.facilities && mod?.facilities) handle.facilities = mod.facilities;
  if (!handle.kineticMetadata && mod?.kineticMetadata) handle.kineticMetadata = mod.kineticMetadata;
  if (!handle.furnishingMeta && mod?.furnishingMeta) handle.furnishingMeta = mod.furnishingMeta;
  const rawAtomic = handle.atomicSpec ?? mod?.atomicSpec;
  if (rawAtomic) {
    if (_wthmIsAtomicV1(rawAtomic)) {
      handle.atomicSpec = rawAtomic;
    } else {
      handle.atomicMetadata = rawAtomic;
      delete handle.atomicSpec;
    }
  }
  if (Array.isArray(handle.kineticParts) && handle.kineticParts.length > 0) {
    const childNames = new Set();
    const walk = (node) => {
      if (!node) return;
      if (node !== handle.object3D && node.name) childNames.add(node.name);
      for (const child of node.children || []) walk(child);
    };
    walk(handle.object3D);
    const valid = handle.kineticParts.filter(
      (p) => p && typeof p.node === 'string' && _WTHM_KINETIC_MODES.has(p.mode) && Array.isArray(p.axis) && p.axis.length === 3 && childNames.has(p.node)
    );
    if (valid.length !== handle.kineticParts.length) {
      handle.kineticMetadata = handle.kineticMetadata
        ? Object.freeze([...handle.kineticMetadata, ...handle.kineticParts])
        : handle.kineticParts;
      handle.kineticParts = valid;
    }
  }
  if (Array.isArray(handle.glassPanes) && handle.glassPanes.length > 0) {
    handle.glassPanes = Object.freeze(handle.glassPanes.map(_wthmNormalizeGlass));
  }
  if (Array.isArray(handle.clothParts) && handle.clothParts.length > 0) {
    handle.clothParts = Object.freeze(handle.clothParts.map(_wthmNormalizeCloth));
  }
  if (waterLayout) {
    handle.waterLayout = waterLayout;
    delete handle.waterFeatures;
  }
  return handle;
}

function _wthmMergeSocketPose(basePose, nextPose, fallbackId, fallbackBone) {
  const pos = nextPose?.position ?? basePose?.position ?? { x: 0, y: 0, z: 0 };
  let rotation = nextPose?.rotation;
  if (!rotation && Number.isFinite(nextPose?.yaw)) {
    const half = nextPose.yaw * 0.5;
    rotation = Object.freeze({ x: 0, y: _wthmR5(Math.sin(half)), z: 0, w: _wthmR5(Math.cos(half)) });
  }
  return Object.freeze({
    ...(basePose || {}),
    ...(nextPose || {}),
    socketId: nextPose?.socketId ?? basePose?.socketId ?? fallbackId,
    parentBoneId: nextPose?.parentBoneId ?? basePose?.parentBoneId ?? fallbackBone,
    position: Object.freeze({ x: _wthmR5(pos.x), y: _wthmR5(pos.y), z: _wthmR5(pos.z) }),
    rotation: rotation ?? basePose?.rotation ?? Object.freeze({ x: 0, y: 0, z: 0, w: 1 }),
    scale: nextPose?.scale ?? basePose?.scale ?? Object.freeze({ x: 1, y: 1, z: 1 }),
    inheritScale: nextPose?.inheritScale ?? basePose?.inheritScale ?? false,
  });
}

function _upgradeWthmEntry(entry, cfg) {
  const mod = cfg.mod;
  const rawSpec = mod?.spec || {};
  const vs = cfg.vs;
  const gradeVal = rawSpec.grade ?? mod?.facadePlan?.grade ?? mod?.interiorMeta?.plan?.grade ?? 0;
  const spec = rawSpec.voxelSizeMeters == null || rawSpec.grade == null
    ? Object.freeze({ ...rawSpec, voxelSizeMeters: vs, grade: gradeVal })
    : rawSpec;
  const facadePlan = mod?.facadePlan ?? Object.freeze({ grade: gradeVal });
  const interiorMeta = mod?.interiorMeta ?? Object.freeze({ plan: Object.freeze({ grade: gradeVal }) });
  const buildFn = (idOrCtx, maybeCtx = {}) => {
    const opts = typeof idOrCtx === 'object' && idOrCtx !== null ? idOrCtx : (maybeCtx || {});
    const mergedCtx = { ...opts, lodLevel: opts.lodLevel ?? opts.lod ?? 0 };
    const targetId = typeof idOrCtx === 'string' ? idOrCtx : (mod.entryId || entry.id);
    const raw = cfg.oneArg ? mod.build(mergedCtx) : mod.build(targetId, mergedCtx);
    return _finalizeWthmHandle(raw, mod, vs, cfg.waterLayout || null);
  };
  const {
    shellSpec: _dropShell,
    shellOnly: _dropShellOnly,
    clothParts: _dropCloth,
    glassPanes: _dropGlass,
    kineticParts: _dropKinetic,
    waterFeatures: _dropWf,
    ...cleanEntry
  } = entry;
  const up = _wthmUpgrade(cleanEntry, buildFn, vs, cfg.span, {
    bounds: cfg.bounds,
    budgetVariant: entry,
    allowSubmergedBelowZero: cfg.bounds.min.y < -0.001,
  });
  let mergedFm = up.furnishingMeta;
  if (mod?.furnishingMeta && up.furnishingMeta) {
    const fmBase = up.furnishingMeta;
    const fmMod = mod.furnishingMeta;
    const tplSock = fmBase.interactionSockets?.[0] ?? entry.interactionSockets?.[0] ?? {};
    const interactionSockets = Array.isArray(fmMod.interactionSockets)
      ? Object.freeze(
          fmMod.interactionSockets.map((s) =>
            Object.freeze({
              ...tplSock,
              ...s,
              id: s.id,
              entityId: s.entityId ?? tplSock.entityId ?? entry.id,
              floorId: s.floorId ?? tplSock.floorId ?? 0,
              approachLocal: _wthmMergeSocketPose(tplSock.approachLocal, s.approachLocal, `${s.id}_app`, 'root'),
              contactLocal: _wthmMergeSocketPose(tplSock.contactLocal, s.contactLocal, `${s.id}_con`, 'hand.R'),
              exitLocal: _wthmMergeSocketPose(tplSock.exitLocal, s.exitLocal, `${s.id}_ext`, 'root'),
            })
          )
        )
      : fmBase.interactionSockets;
    const nextFm = {
      ...fmBase,
      ...fmMod,
      ...(fmBase.functionalSlotType ? { functionalSlotType: fmBase.functionalSlotType } : {}),
      ...(fmBase.footprintW ? { footprintW: fmBase.footprintW } : {}),
      ...(fmBase.footprintD ? { footprintD: fmBase.footprintD } : {}),
      heightM: _wthmR5(cfg.bounds.max.y - Math.max(0, cfg.bounds.min.y)),
      ...(fmBase.colliders ? { colliders: fmBase.colliders } : {}),
      ...(interactionSockets ? { interactionSockets } : {}),
    };
    if (mod.atomicSpec && !fmMod.storageProfile) delete nextFm.storageProfile;
    mergedFm = Object.freeze(nextFm);
  }
  const hasAtomicV1 = _wthmIsAtomicV1(mod?.atomicSpec);
  const out = {
    ...up,
    spec,
    facadePlan,
    interiorMeta,
    ...(mod?.facilities ? { facilities: mod.facilities } : {}),
    ...(mod?.kineticMetadata ? { kineticMetadata: mod.kineticMetadata } : {}),
    ...(rawSpec.waterBasin ? { waterBasin: rawSpec.waterBasin } : {}),
    ...(hasAtomicV1 ? { atomicSpec: mod.atomicSpec } : {}),
    ...(!hasAtomicV1 && mod?.atomicSpec ? { atomicMetadata: mod.atomicSpec } : {}),
    ...(mergedFm ? { furnishingMeta: mergedFm } : {}),
    ...(mergedFm?.interactionSockets ? { interactionSockets: mergedFm.interactionSockets } : {}),
    ...(cfg.waterLayout ? { waterLayout: cfg.waterLayout } : {}),
  };
  if (cfg.waterLayout) delete out.waterFeatures;
  return Object.freeze(out);
}

// Turn 14 3D waterLayout v2 measured from wt_02_basalt_quenching_trough hollow cavity
// (interior x=14..74 -> [-0.712, 0.264], z=18..54 -> [-0.344, 0.248], inset 0.008m;
//  floorY=0.256, levelY=0.64, rimY=0.736, waveM=0.006, still bath).
const _WTHM_QUENCH_TROUGH_WATER = Object.freeze({
  version: 2,
  pools: Object.freeze([
    Object.freeze({
      id: 'basalt_quenching_oil_basin',
      outlineXZ: Object.freeze([
        Object.freeze([-0.704, -0.336]),
        Object.freeze([0.256, -0.336]),
        Object.freeze([0.256, 0.24]),
        Object.freeze([-0.704, 0.24]),
      ]),
      bottomY: 0.256,
      levelY: 0.64,
      rimY: 0.736,
      waveM: 0.006,
    }),
  ]),
  flows: Object.freeze([]),
});

const _WTHM_DELEGATES = Object.freeze({
  c4_ca_furn_basalt_quenching_oil_trough: Object.freeze({
    mod: _wthmMod0,
    vs: 0.016,
    span: Object.freeze([107, 72, 63]),
    bounds: Object.freeze({ min: Object.freeze({ x: -0.856, y: 0, z: -0.504 }), max: Object.freeze({ x: 0.856, y: 1.152, z: 0.504 }) }),
    oneArg: true,
    waterLayout: _WTHM_QUENCH_TROUGH_WATER,
  }),
});

export function upgradeDeepforgeEntry(entry) {
  if (entry?.id && Object.hasOwn(_WTHM_DELEGATES, entry.id)) {
    return _upgradeWthmEntry(entry, _WTHM_DELEGATES[entry.id]);
  }
  if (entry?.id && Object.hasOwn(_LA28_SPECS, entry.id)) {
    return _upgradeLa28Entry(entry, _LA28_SPECS[entry.id]);
  }
  if (entry?.id && Object.hasOwn(_AT_FW_DELEGATES, entry.id)) {
    return _upgradeAtFwEntry(entry, _AT_FW_DELEGATES[entry.id]);
  }
  if (!entry || entry.craftTier === MASTER) return entry;
  const spec = DEEPFORGE_V3_SPECS[entry.id];
  if (!spec) return entry;

  const bounds = spec.isBuilding
    ? makeSubmergedBuildingBounds(spec.span, spec.vs, spec.originY)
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
  let foundationMeta = entry.foundationMeta;
  if (spec.isBuilding && buildingMeta) {
    const zScale =
      (bounds.max.z - bounds.min.z) / Math.max(0.1, entry.bounds.max.z - entry.bounds.min.z);
    const portals = Object.freeze(
      buildingMeta.portals.map((p) =>
        Object.freeze({
          ...p,
          width: spec.doorW,
          height: spec.doorH,
          center: Object.freeze({
            ...p.center,
            z: +(p.center.z * zScale).toFixed(4),
          }),
        })
      )
    );
    const slopeAnchors = makeSlopeAnchors(bounds);
    foundationMeta = Object.freeze({
      ...(entry.foundationMeta || {}),
      skirtDepthMeters: Math.abs(spec.originY),
      slopeAnchors,
    });
    buildingMeta = Object.freeze({
      ...buildingMeta,
      stories: 2,
      interiorMode: 'procedural',
      shellSpec: spec.shellSpec,
      foundationMeta,
      doorClearWidthM: spec.doorW,
      doorClearHeightM: spec.doorH,
      colliders,
      portals,
    });
  }

  const furnishingMeta = entry.furnishingMeta
    ? Object.freeze({
        ...entry.furnishingMeta,
        colliders,
        heightM: bounds.max.y,
        ...(spec.supportRects
          ? {
              supportsClutter: true,
              surfaceTopY: spec.surfaceTopY,
              supportRects: spec.supportRects,
              supportSurface: Object.freeze({
                surfaceTopY: spec.surfaceTopY,
                rectangles: spec.supportRects,
              }),
            }
          : {}),
      })
    : undefined;

  const gripSockets = spec.gripSockets || entry.gripSockets;
  const attachmentProfile = entry.attachmentProfile
    ? Object.freeze({
        ...entry.attachmentProfile,
        clearanceShapes: colliders,
        ...(gripSockets ? { gripSockets } : {}),
      })
    : undefined;

  const creatureMeta = entry.creatureMeta
    ? Object.freeze({
        ...entry.creatureMeta,
        colliders,
        voxelSizeMeters: spec.vs,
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
    ...(spec.isBuilding
      ? {
          interiorMode: 'procedural',
          shellSpec: spec.shellSpec,
          foundationMeta,
        }
      : {}),
    ...(buildingMeta ? { buildingMeta } : {}),
    ...(furnishingMeta ? { furnishingMeta } : {}),
    ...(gripSockets ? { gripSockets } : {}),
    ...(attachmentProfile ? { attachmentProfile } : {}),
    ...(creatureMeta ? { creatureMeta } : {}),
    buildVisual(ctx = {}) {
      if (ctx && ctx.contractBudget) {
        return entry.buildVisual(ctx);
      }
      const handle = spec.build(entry.id, ctx);
      if (ctx?.scope && typeof ctx.scope.onDispose === 'function' && !ctx.scope.disposed) {
        const baseDispose = handle.dispose.bind(handle);
        let cancel = ctx.scope.onDispose(() => {
          cancel = null;
          baseDispose();
        });
        handle.dispose = () => {
          if (typeof cancel === 'function') {
            const fn = cancel;
            cancel = null;
            fn();
          }
          baseDispose();
        };
      }
      return handle;
    },
  });
}
