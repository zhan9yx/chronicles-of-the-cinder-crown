/**
 * @file src/content/packs/cultures/steppe_naadam_caravan_bazaar/mastercraftPart1.js
 * 草原那达慕盛会与丝路驼商集市文化包整包十二项微体素第三代精雕升级模块
 * 覆盖两座下沉石基双层可步入建筑（丝路驼铃皮毛香料互市大驿馆与金帐彩毡鞍具可租毡坊）、
 * 两件游牧起居家具（雕花铜圈铁火撑奶茶灶与狼图腾挂毯羊毛软榻）、两套双通道染色那达慕服饰、
 * 牛角筋桦皮反曲骑射复合弓、红松骏马首双弦马头琴配搭弦琴弓、两道单批次草原茶点、
 * 千里传箭赛金鹰图腾标柱及十八骨骼可动双峰绒驼。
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
import { parseDyeHex, scaleRgbHex } from './naadamVoxelEngine.js';

const BLD_VS = 0.055;
const BLD_GRADE = 40;
const BLD_ORIGIN_Y = -2.2;

const MAT_SOLID = 1;
const MAT_METAL = 'naadam_forged_metal';
const MAT_GLOW = 'naadam_hearth_glow';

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

/* 阶梯椭球切片旋成器皿与立柱辅助函数，严格杜绝任何平滑原语 */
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

function blockBand22(x, y, z) {
  return (Math.floor(x / 22) + Math.floor(y / 22) + Math.floor(z / 22)) & 1;
}

function bazaarStoneCourse(baseHex) {
  const a0 = paint('ashlar', baseHex);
  const a1 = paint('ashlar', shadeColorHex(baseHex, 0.92));
  return (x, y, z) => (blockBand22(x, y, z) ? a0(x, y, z) : a1(x, y, z));
}

function dressedBazaarStone(loHex, hiHex) {
  const lo = bazaarStoneCourse(loHex);
  const hi = bazaarStoneCourse(hiHex);
  return (x, y, z) => ((Math.floor(y / 20) & 1) ? hi(x, y, z) : lo(x, y, z));
}

function steppeWoodGrain(baseHex) {
  const t0 = paint('timber', baseHex);
  const t1 = paint('timber', shadeColorHex(baseHex, 0.91));
  return (x, y, z) => (blockBand22(x, y, z) ? t0(x, y, z) : t1(x, y, z));
}

function steppeFeltSurface(creamHex, warmHex) {
  const p0 = paint('plaster', creamHex);
  const p1 = paint('plaster', warmHex);
  return (x, y, z) => (blockBand22(x, y, z) ? p1(x, y, z) : p0(x, y, z));
}

function chasedSteppeMetal(baseHex) {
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

function sculptBazaarSubmergedPlinth(g, { x0, x1, z0, z1, topY = 39 }) {
  const baseStone = dressedBazaarStone(0x574c40, 0x6c6052);
  const trimStone = bazaarStoneCourse(0x8a7b68);
  const tieCedar = steppeWoodGrain(0x543823);
  const steppeMoss = paint('thatch', 0x626e46);

  g.box(x0 + 3, 0, z0 + 3, x1 - 3, topY - 4, z1 - 3, baseStone);
  g.box(x0, topY - 5, z0, x1, topY, z1, trimStone);
  if (x1 - x0 > 46 && z1 - z0 > 46) {
    g.clearBox(x0 + 14, 6, z0 + 14, x1 - 14, topY - 8, z1 - 14);
  }
  for (const bx of [x0, Math.floor((x0 + x1) / 2) - 4, x1 - 7]) {
    const cx0 = clampIdx(bx, 0, g.dimX - 8);
    g.box(cx0, 0, z0, cx0 + 7, Math.min(topY - 1, 28), z1, tieCedar);
  }
  for (let k = 0; k < 5; k += 1) {
    const mx = x0 + 12 + Math.floor(((x1 - x0 - 30) * k) / 4);
    g.box(mx, topY - 7, z1 - 2, mx + 6, topY - 5, z1, steppeMoss);
    g.box(mx, topY - 7, z0, mx + 6, topY - 5, z0 + 2, steppeMoss);
  }
}

function finalizeNaadamBuildingHandle(id, g, ctx, extra) {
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
  return h;
}

function finalizeGroundedHandle(id, g, ctx, extra = {}) {
  g.pruneFloatingVoxels({ policy: 'largest_component' });
  const h = finish(id, g, ctx, extra);
  if (extra && extra.isGarment && Array.isArray(h.object3D.buffers)) {
    const subMeshes = h.object3D.buffers.map((buf) => ({
      materialKey: buf.materialKey,
      channelRole: buf.materialKey === MAT_METAL ? 'hardware_fixed' : 'dyeable_fabric',
      vertexCount: buf.vertexCount,
      colors: buf.colors,
    }));
    h.object3D.mesh = {
      geometryMode: 'greedy_micro_voxel',
      usesSmoothPrimitives: false,
      hasBakedAO: true,
      voxelSizeMeters: g.voxelSizeMeters,
      totalVertices: h.stats.vertexCount,
      drawCallCount: h.stats.drawCalls,
      subMeshes,
    };
  }
  return h;
}

/* ============================================================================
 * 第一组：两座丝路互市大驿馆与可租彩毡鞍具坊（体素步长 0.055 米，地基 -2.20 米）
 * ========================================================================== */

/**
 * 1. c4_sk_bld_caravan_camel_wool_exchange（丝路驼铃皮毛香料互市大驿馆）
 * 宏伟双层可步入丝路商队互市总馆（262 x 216 x 224 格，三轴与顶点数均显著大于彩毡坊逾 18%）：
 * 一层设夯土毛石尖拱车马门廊、过秤大衡台、绒毛香料麻包垛与十九级白桦直跑梯；
 * 二层设东西悬挑彩毯商帮洽谈露台，顶部高耸绿松石琉璃带八角捕风穹庐塔与悬垂铜驼铃。
 */
function buildCaravanCamelWoolExchangeV3(id, ctx) {
  const W = 256;
  const H = 216;
  const D = 224;
  const a = 22;
  const b = 232; // (232 - 22 - 9) * 0.055 = 11.055m >= 10.0m
  const c = 20;
  const d = 190; // (190 - 20 - 9) * 0.055 = 8.855m >= 8.0m
  const mid = Math.floor((a + b) / 2); // 131
  const grade = BLD_GRADE; // 40 -> -2.20m
  const treads = 19;
  const rise = 3;
  const run = 5;
  const floor = grade - 1 + treads * rise; // 96
  const plate = 148;

  const g = grid(W, H, D, BLD_VS);
  const rammedEarth = steppeFeltSurface(0xd9cab4, 0xc4b094);
  const upperFelt = steppeFeltSurface(0xe8dfd1, 0xd4c6b2);
  const stonePlinth = dressedBazaarStone(0x5c5043, 0x786958);
  const cedarDark = steppeWoodGrain(0x543823);
  const birchCarved = steppeWoodGrain(0xc4af92);
  const redPine = steppeWoodGrain(0x82462a);
  const madderCarpet = paint('silk', 0x94332a);
  const safflowerSilk = paint('silk', 0xc75c32);
  const tengriBlue = paint('silk', 0x356e8f);
  const ochreSpice = paint('silk', 0xc9963e);
  const gildedBronze = chasedSteppeMetal(0xd6a646);
  const agedBrass = chasedSteppeMetal(0xa37838);
  const turquoiseTile = paint('glaze', 0x348f88);
  const lanternGlow = paint('glaze', 0xffb84d);
  const roofTimber = dressedBazaarStone(0x593d27, 0x704e33);

  /* 1. 地下 -2.20 米丝路驿道防浮空夯石基座与正南迎宾卸货月台 */
  sculptBazaarSubmergedPlinth(g, {
    x0: 6,
    x1: W - 7,
    z0: 6,
    z1: D - 7,
    topY: 39,
  });
  g.box(a - 6, 36, c - 4, b + 6, 39, d + 24, stonePlinth);
  g.box(a + 4, 38, c + 4, b - 4, 39, d - 4, redPine);

  /* 2. 双层五格厚夯土石基与白桦木骨外墙 */
  g.box(a, 40, c, b, floor, d, rammedEarth);
  g.box(a, floor + 1, c, b, plate + 1, d, upperFelt);
  g.clearBox(a + 5, 40, c + 5, b - 5, plate + 1, d - 5);

  /* 四隅阶梯石砌护角墩柱、天蓝与茜草红丝路彩陶腰带 */
  g.box(a - 2, 40, c - 2, b + 2, 48, d + 2, stonePlinth);
  g.clearBox(a + 5, 40, c + 5, b - 5, 48, d - 5);
  for (const qx of [a - 3, b - 4]) {
    for (const qz of [c - 3, d - 4]) {
      g.box(qx, 40, qz, qx + 7, plate + 2, qz + 7, stonePlinth);
      g.box(qx - 1, floor - 1, qz - 1, qx + 8, floor + 2, qz + 8, gildedBronze, MAT_METAL);
    }
  }
  g.box(a - 2, floor - 2, c - 2, b + 2, floor + 2, d + 2, cedarDark);
  g.clearBox(a + 5, floor - 2, c + 5, b - 5, floor + 2, d - 5);
  g.box(a - 1, floor + 3, c - 1, b + 1, floor + 6, d + 1, tengriBlue);
  g.clearBox(a + 5, floor + 3, c + 5, b - 5, floor + 6, d - 5);
  g.box(a - 1, plate - 5, c - 1, b + 1, plate - 2, d + 1, madderCarpet);
  g.clearBox(a + 5, plate - 5, c + 5, b - 5, plate - 2, d - 5);

  /* 采光拱窗阵列 */
  for (const wx of [a + 32, a + 70, b - 70, b - 32]) {
    windowBay(g, wx, 56, c, cedarDark, tengriBlue, -1);
    windowBay(g, wx, 110, c, cedarDark, safflowerSilk, -1);
    if (Math.abs(wx - mid) > 34) {
      windowBay(g, wx, 56, d, cedarDark, madderCarpet, 1);
      windowBay(g, wx, 110, d, cedarDark, safflowerSilk, 1);
    }
  }
  for (const wz of [c + 34, d - 34]) {
    windowBay(g, a, 56, wz, cedarDark, tengriBlue, -1);
    windowBay(g, b, 56, wz, cedarDark, tengriBlue, 1);
  }

  /* 3. 东西两翼二层悬挑丝路商帮彩毯晒台（x = 4..a - 1 与 x = b + 1..257, z = 64..146） */
  for (const isWest of [true, false]) {
    const bx0 = isWest ? 5 : b + 1;
    const bx1 = isWest ? a - 1 : W - 6;
    const edgeX = isWest ? 5 : W - 6;
    const inward = isWest ? 1 : -1;
    /* 斜撑挑梁与二层木露台 */
    for (const bz of [68, 104, 140]) {
      strand(g, [[isWest ? a : b, 74, bz], [edgeX, floor - 1, bz]], cedarDark, 2.2, MAT_SOLID);
      g.box(Math.min(edgeX, edgeX + inward * 2), floor, bz - 1, Math.max(edgeX, edgeX + inward * 2), floor + 28, bz + 1, cedarDark);
    }
    g.box(bx0, floor - 2, 64, bx1, floor, 144, redPine);
    g.box(Math.min(edgeX, edgeX + inward), floor + 1, 64, Math.max(edgeX, edgeX + inward), floor + 14, 144, birchCarved);
    g.box(isWest ? 1 : bx0 - 2, floor + 28, 62, isWest ? bx1 + 2 : W - 2, floor + 32, 146, roofTimber);

    /* 栏杆外侧披挂展示的西域与草原几何织锦挂毯（drape + weldLatestDrape） */
    drape(
      g,
      14,
      22,
      (iu, iv) => [
        edgeX - inward * (1 + Math.round(Math.sin((iv / 22) * Math.PI) * 1.2)),
        floor + 13 - iv,
        88 + iu * 2,
      ],
      (x, y, z) => (y % 5 === 0 ? ochreSpice(x, y, z) : isWest ? madderCarpet(x, y, z) : tengriBlue(x, y, z)),
      MAT_SOLID
    );
    weldLatestDrape(g, 14, 22, [inward, 0, 0], cedarDark, MAT_SOLID);
  }

  /* 4. 二层商帮洽谈阁楼板与西侧十九级白桦直跑楼梯 */
  const stair = { x: a + 10, z: d - 18, width: 20, treads, rise, run }; // x = 34..53, z = 73..172
  const stairZMin = stair.z - treads * run - 4; // 73
  g.box(a + 5, floor - 1, c + 5, b - 5, floor, d - 5, birchCarved);
  g.clearBox(stair.x, floor - 1, stairZMin, stair.x + stair.width - 1, floor, stair.z + 1);

  for (let i = 0; i < treads; i += 1) {
    const ty = grade - 1 + (i + 1) * rise;
    const tz = stair.z - i * run - 2;
    const supY = Math.max(grade, ty - 7);
    g.box(stair.x, supY, tz - 2, stair.x + stair.width - 1, ty, tz + 2, redPine);
    g.box(stair.x + stair.width - 2, supY - 1, tz - 2, stair.x + stair.width - 1, ty + 6, tz + 2, cedarDark);
  }
  g.box(stair.x + stair.width, floor + 1, stairZMin - 1, stair.x + stair.width + 1, floor + 14, stair.z + 1, cedarDark);

  /* 5. 一层过秤互市大厅与二层茶马商帮账房内设 */
  /* 一层巨型双臂黄铜驼货过秤龙门衡架、成捆白驼绒麻包与番红花香料敞口麻袋 */
  g.box(mid - 20, 40, 74, mid + 20, 44, 94, stonePlinth);
  g.box(mid - 2, 44, 82, mid + 2, 82, 86, cedarDark);
  g.box(mid - 18, 78, 83, mid + 18, 81, 85, gildedBronze, MAT_METAL);
  for (const sx of [-15, 15]) {
    g.box(mid + sx, 56, 84, mid + sx, 78, 84, agedBrass, MAT_METAL);
    g.box(mid + sx - 5, 54, 79, mid + sx + 5, 56, 89, agedBrass, MAT_METAL);
  }
  /* 东侧码放的双峰驼绒捆包与西域姜黄藏红花香料囤 */
  for (const [bx, bz, col] of [
    [b - 42, 62, upperFelt],
    [b - 26, 62, ochreSpice],
    [b - 42, 84, safflowerSilk],
    [b - 26, 84, madderCarpet],
  ]) {
    stampBevelPlinth(g, bx - 6, 40, bz - 6, bx + 6, 52, bz + 6, 2, col);
    g.box(bx - 6, 45, bz - 1, bx + 6, 47, bz + 1, cedarDark);
  }
  /* 一层北壁签押算盘长柜与四根雕花承重柱 */
  g.box(mid - 38, 40, c + 12, mid + 38, 53, c + 24, redPine);
  g.box(mid - 39, 53, c + 11, mid + 39, 55, c + 25, birchCarved);
  for (const [px, pz] of [
    [mid - 38, 66],
    [mid + 38, 66],
    [mid - 38, 134],
    [mid + 38, 134],
  ]) {
    g.box(px - 2, 40, pz - 2, px + 2, floor - 1, pz + 2, cedarDark);
  }
  /* 二层丝路盟约茶席与货单木箱 */
  for (const tx of [mid - 24, mid + 28]) {
    g.box(tx - 16, floor + 1, 86, tx + 16, floor + 2, 114, madderCarpet);
    g.box(tx - 12, floor + 2, 90, tx + 12, floor + 10, 110, birchCarved);
    g.ellipsoid(tx, floor + 13, 100, 3, 4, 3, gildedBronze, MAT_METAL);
  }

  /* 6. 正南丝路伊万高拱车马门楼与悬垂青铜大驼铃（z = d + 1..d + 22, 净空避开 y = 40..84） */
  for (const side of [-1, 1]) {
    const px0 = side < 0 ? mid - 38 : mid + 24;
    g.box(px0, 40, d + 1, px0 + 14, 116, d + 18, stonePlinth);
    g.box(px0 + 2, 52, d + 18, px0 + 12, 98, d + 19, tengriBlue);
    relief(g, px0 + 3, 56, d + 19, 8, 36, gildedBronze);
  }
  g.box(mid - 40, 104, d, mid + 40, 120, d + 20, stonePlinth);
  g.box(mid - 34, 108, d + 19, mid + 34, 116, d + 21, turquoiseTile, MAT_GLOW);
  for (let ry = 0; ry <= 8; ry += 1) {
    g.box(mid - 42 + ry * 2, 120 + ry, d - 1, mid + 42 - ry * 2, 121 + ry, d + 21 - ry, roofTimber);
  }
  /* 门楼高拱正中悬吊的鎏金巨型丝路铜驼铃（y = 92..103, 高于门洞净空顶 y = 84） */
  turnStack(
    g,
    mid,
    d + 13,
    [
      [93, 5.5],
      [97, 4.2],
      [101, 3.0],
      [104, 1.8],
    ],
    gildedBronze,
    MAT_METAL
  );
  g.ellipsoid(mid, 91, d + 13, 2.0, 2.0, 2.0, lanternGlow, MAT_GLOW);

  /* 7. 严密锁合主馆四坡屋顶，并在中央升起八角绿松石琉璃捕风塔穹顶（y = 148..213） */
  lockRoof(g, {
    x0: a,
    x1: b,
    z0: c,
    z1: d,
    plate,
    rise: 18,
    hip: true,
    kick: 4,
    sag: 1,
    cover: roofTimber,
    wall: upperFelt,
    over: 7,
  });

  const domeCz = Math.floor((c + d) / 2); // 105
  /* 八角捕风采光风塔鼓座与通风百叶窗（y = 158..180） */
  for (let y = 158; y <= 180; y += 1) {
    const rad = 34;
    for (let dz = -rad; dz <= rad; dz += 1) {
      for (let dx = -rad; dx <= rad; dx += 1) {
        const oct = Math.max(Math.abs(dx), Math.abs(dz), (Math.abs(dx) + Math.abs(dz)) * 0.71);
        if (oct > rad) continue;
        const isVent = y >= 164 && y <= 174 && oct >= rad - 2 && ((Math.abs(dx) <= 6) || (Math.abs(dz) <= 6));
        const col = isVent ? lanternGlow : y >= 177 ? turquoiseTile : birchCarved;
        const mat = isVent || y >= 177 ? MAT_GLOW : MAT_SOLID;
        g.set(mid + dx, y, domeCz + dz, col(mid + dx, y, domeCz + dz), mat);
      }
    }
  }
  /* 阶梯八角穹庐宝顶与新月金驼铃刹竿（y = 181..213） */
  for (let dy = 0; dy <= 22; dy += 1) {
    const t = Math.floor(dy / 2) / 11;
    const rad = Math.round(32 * (1 - Math.pow(t, 1.3) * 0.78));
    const y = 181 + dy;
    for (let dz = -rad; dz <= rad; dz += 1) {
      for (let dx = -rad; dx <= rad; dx += 1) {
        const oct = Math.max(Math.abs(dx), Math.abs(dz), (Math.abs(dx) + Math.abs(dz)) * 0.71);
        if (oct > rad) continue;
        const col = dy % 7 <= 1 ? gildedBronze : dy < 12 ? tengriBlue : turquoiseTile;
        const mat = dy % 7 <= 1 ? MAT_METAL : MAT_SOLID;
        g.set(mid + dx, y, domeCz + dz, col(mid + dx, y, domeCz + dz), mat);
      }
    }
  }
  turnStack(
    g,
    mid,
    domeCz,
    [
      [203, 6.0],
      [207, 3.5],
      [212, 1.6],
    ],
    gildedBronze,
    MAT_METAL
  );

  /* 8. 正南车马大门净空（1.98m x 2.42m）与十九级楼梯两米净空 */
  const doorClearW = +(36 * BLD_VS).toFixed(4); // 1.98m >= 1.60m
  const doorClearH = +(44 * BLD_VS).toFixed(4); // 2.42m >= 2.25m
  const doorHalf = 18;
  g.box(mid - doorHalf - 4, grade - 2, d - 7, mid + doorHalf + 4, grade - 1, d + 5, stonePlinth);
  g.clearBox(mid - doorHalf, grade, d - 7, mid + doorHalf, grade + 43, d + 4);
  g.box(mid - doorHalf - 3, grade, d - 5, mid - doorHalf - 1, grade + 46, d + 2, cedarDark);
  g.box(mid + doorHalf + 1, grade, d - 5, mid + doorHalf + 3, grade + 46, d + 2, cedarDark);
  g.box(mid - doorHalf - 3, grade + 44, d - 5, mid + doorHalf + 3, grade + 47, d + 2, gildedBronze, MAT_METAL);

  const headCells = Math.ceil(2 / BLD_VS); // 37
  for (let i = 0; i < treads; i += 1) {
    const ty = grade - 1 + (i + 1) * rise;
    const tz = stair.z - i * run - 2;
    g.clearBox(stair.x + 1, ty + 1, tz - 1, stair.x + stair.width - 2, ty + headCells, tz + 1);
  }

  const interiorMeta = {
    floors: [0, +(treads * rise * BLD_VS).toFixed(4)],
    storyHeightsMeters: [
      +((floor - grade - 5) * BLD_VS).toFixed(4),
      +((plate - floor - 1) * BLD_VS).toFixed(4),
    ],
    doorBaseY: 0,
    doorClearanceMeters: { width: doorClearW, height: doorClearH },
    plan: { a, b, c, d, grade, mid, plate },
    stairwell: stair,
    rooms: [
      { id: 'caravan_weigh_scale_exchange_hall', floor: 0, usage: 'trade_hall' },
      { id: 'silkroad_merchant_guild_mezzanine', floor: 1, usage: 'ledger_loft' },
    ],
    furnitureZones: [
      { id: 'great_brass_balance_scale', floor: 0 },
      { id: 'wool_and_spice_bale_stacks', floor: 0 },
      { id: 'merchant_tea_contract_tables', floor: 1 },
    ],
  };

  return finalizeNaadamBuildingHandle(id, g, ctx, { interiorMeta });
}

/**
 * 2. c4_sk_prem_feltweaver_saddle_yurt_shop（金帐彩毡鞍具匠人可租毡坊）
 * 可承租双层商铺工坊（ID 含 shop，严格满足净宽 >= 10.0m、净深 >= 8.0m 商业空间标准！）：
 * 下沉 -2.20m 石基之上构筑白桦哈那菱格厚毛毡主体、前出招租字号木牌廊与户外彩毡马鞍晾晒展架，
 * 室内一层为宽敞擀毡大案、错金雕鞍架与售货柜台，十八级木梯通往二层彩线织机阁与陶诺圆穹顶。
 */
function buildFeltweaverSaddleYurtShopV3(id, ctx) {
  const W = 216;
  const H = 178;
  const D = 186;
  const a = 11;
  const b = 205; // (205 - 11 - 9) * 0.055 = 185 * 0.055 = 10.175m >= 10.0m!
  const c = 11;
  const d = 169; // (169 - 11 - 9) * 0.055 = 149 * 0.055 = 8.195m >= 8.0m!
  const mid = Math.floor((a + b) / 2); // 108
  const grade = BLD_GRADE; // 40 -> -2.20m
  const treads = 18;
  const rise = 3;
  const run = 5;
  const floor = grade - 1 + treads * rise; // 93
  const plate = 142;

  const g = grid(W, H, D, BLD_VS);
  const feltCream = steppeFeltSurface(0xe8dfd2, 0xd5c7b4);
  const feltUpper = steppeFeltSurface(0xf0e8dc, 0xded0bd);
  const stonePlinth = dressedBazaarStone(0x635749, 0x7d6e5d);
  const birchWhite = steppeWoodGrain(0xdcd0bd);
  const birchCarved = steppeWoodGrain(0xc2ad90);
  const cedarDark = steppeWoodGrain(0x543823);
  const madderFelt = paint('silk', 0x91342b);
  const safflowerFelt = paint('silk', 0xc45b33);
  const skySilk = paint('silk', 0x3b6e8c);
  const ochreCord = paint('silk', 0xc9953e);
  const oxhideSaddle = paint('fur', 0x633f2a);
  const gildedSaddle = chasedSteppeMetal(0xd6a646);
  const warmGlow = paint('glaze', 0xffb84d);

  /* 1. 地下 -2.20 米石砌台基与正南店前招租展陈木廊台 */
  sculptBazaarSubmergedPlinth(g, {
    x0: 8,
    x1: W - 9,
    z0: 8,
    z1: D - 7,
    topY: 39,
  });
  g.box(a - 3, 36, c - 3, b + 3, 39, d + 12, stonePlinth);
  g.box(a + 4, 38, c + 4, b - 4, 39, d - 4, birchCarved);

  /* 2. 双层五格厚白毡与哈那木格商铺墙体（净室内空间 10.18m x 8.20m） */
  g.box(a, 40, c, b, floor, d, feltCream);
  g.box(a, floor + 1, c, b, plate + 1, d, feltUpper);
  g.clearBox(a + 5, 40, c + 5, b - 5, plate + 1, d - 5);

  /* 毡坊外壁三道红花橙、茜草红与苍天蓝羊毛勒帐绳带及白桦转角立柱 */
  for (const qx of [a - 2, b - 4]) {
    for (const qz of [c - 2, d - 4]) {
      g.box(qx, 40, qz, qx + 6, plate + 2, qz + 6, cedarDark);
    }
  }
  for (const [bandY, bandCol] of [
    [64, safflowerFelt],
    [floor, cedarDark],
    [floor + 4, madderFelt],
    [plate - 5, skySilk],
  ]) {
    g.box(a - 1, bandY, c - 1, b + 1, bandY + 2, d + 1, bandCol);
    g.clearBox(a + 5, bandY, c + 5, b - 5, bandY + 2, d - 5);
  }
  /* 外立面哈那竖向雕花木骨肋 */
  for (let x = a + 16; x <= b - 18; x += 20) {
    g.box(x, 42, c - 1, x + 2, plate - 6, c, birchCarved);
    if (Math.abs(x - mid) > 26) {
      g.box(x, 42, d, x + 2, plate - 6, d + 1, birchCarved);
    }
  }

  /* 橱窗与采光窗 */
  for (const wx of [a + 34, b - 34]) {
    windowBay(g, wx, 54, d, cedarDark, safflowerFelt, 1);
    windowBay(g, wx, 108, d, cedarDark, skySilk, 1);
    windowBay(g, wx, 54, c, cedarDark, madderFelt, -1);
    windowBay(g, wx, 108, c, cedarDark, safflowerFelt, -1);
  }
  for (const wz of [c + 38, d - 38]) {
    windowBay(g, a, 54, wz, cedarDark, safflowerFelt, -1);
    windowBay(g, b, 54, wz, cedarDark, safflowerFelt, 1);
    windowBay(g, a, 108, wz, cedarDark, skySilk, -1);
    windowBay(g, b, 108, wz, cedarDark, skySilk, 1);
  }

  /* 3. 店门前左侧白桦招租字号立牌与右侧户外彩毡晾晒架及错金雕鞍展示台（z = d + 5..d + 13，避开大门净空） */
  /* 左侧可租字号挂牌立柱（x = a + 18..a + 36, z = d + 7..d + 11） */
  g.box(a + 18, 40, d + 8, a + 21, 86, d + 11, cedarDark);
  g.box(a + 18, 82, d + 8, a + 38, 85, d + 11, cedarDark);
  g.box(a + 23, 68, d + 9, a + 36, 81, d + 10, birchWhite);
  relief(g, a + 23, 68, d + 10, 13, 13, gildedSaddle);

  /* 右侧彩毡晾晒木架与披挂的三色羊毛彩毡匹（x = b - 54..b - 14, z = d + 8..d + 11） */
  g.box(b - 54, 40, d + 8, b - 51, 78, d + 11, cedarDark);
  g.box(b - 17, 40, d + 8, b - 14, 78, d + 11, cedarDark);
  g.box(b - 55, 76, d + 8, b - 13, 79, d + 11, birchCarved);
  for (const [fx0, fCol] of [
    [b - 49, madderFelt],
    [b - 38, skySilk],
    [b - 27, safflowerFelt],
  ]) {
    drape(
      g,
      8,
      26,
      (iu, iv) => [fx0 + iu, 76 - iv, d + 10 + Math.round(Math.sin((iv / 26) * Math.PI) * 1.3)],
      (x, y, z) => (y <= 54 ? ochreCord(x, y, z) : fCol(x, y, z)),
      MAT_SOLID
    );
    weldLatestDrape(g, 8, 26, [0, 0, -1], birchWhite, MAT_SOLID);
  }

  /* 4. 二层工坊织机阁楼板与东壁十八级直跑木梯 */
  const stair = { x: b - 28, z: d - 18, width: 20, treads, rise, run }; // x = 177..196, z = 57..151
  const stairZMin = stair.z - treads * run - 4; // 57
  g.box(a + 5, floor - 1, c + 5, b - 5, floor, d - 5, birchWhite);
  g.clearBox(stair.x, floor - 1, stairZMin, stair.x + stair.width - 1, floor, stair.z + 1);

  for (let i = 0; i < treads; i += 1) {
    const ty = grade - 1 + (i + 1) * rise;
    const tz = stair.z - i * run - 2;
    const supY = Math.max(grade, ty - 7);
    g.box(stair.x, supY, tz - 2, stair.x + stair.width - 1, ty, tz + 2, birchCarved);
    g.box(stair.x, supY - 1, tz - 2, stair.x + 1, ty + 6, tz + 2, cedarDark);
  }
  g.box(stair.x - 2, floor + 1, stairZMin - 1, stair.x - 1, floor + 13, stair.z + 1, cedarDark);

  /* 5. 一层与二层彩毡鞍具匠坊工作内设 */
  /* 一层西侧宽幅擀毡工作长案、成卷彩毡货架与东北部错金草原雕鞍木马陈列架 */
  g.box(a + 14, 40, 56, a + 58, 52, 82, birchCarved);
  g.box(a + 16, 52, 58, a + 56, 54, 80, feltCream);
  g.box(a + 20, 54, 62, a + 48, 56, 70, madderFelt);
  /* 北壁三层彩毡布匹立柜 */
  g.box(a + 14, 40, c + 8, a + 72, 78, c + 18, cedarDark);
  for (const sy of [48, 60, 72]) {
    g.box(a + 16, sy, c + 10, a + 32, sy + 5, c + 18, safflowerFelt);
    g.box(a + 35, sy, c + 10, a + 51, sy + 5, c + 18, skySilk);
    g.box(a + 54, sy, c + 10, a + 70, sy + 5, c + 18, ochreCord);
  }
  /* 草原错金高桥木马鞍陈列鞍架（x = mid + 14..mid + 52, z = 44..62） */
  for (const sx of [mid + 22, mid + 44]) {
    g.box(sx - 5, 40, 46, sx + 5, 50, 60, cedarDark);
    g.box(sx - 4, 50, 48, sx + 4, 54, 58, oxhideSaddle);
    g.box(sx - 4, 54, 47, sx + 4, 59, 49, gildedSaddle, MAT_METAL);
    g.box(sx - 4, 54, 57, sx + 4, 58, 59, gildedSaddle, MAT_METAL);
  }
  /* 二层立式毛毯编织木机与染线篮 */
  g.box(a + 18, floor + 1, 52, a + 22, floor + 34, 92, cedarDark);
  g.box(a + 19, floor + 8, 56, a + 21, floor + 30, 88, madderFelt);
  g.box(mid - 16, floor + 1, 74, mid + 16, floor + 11, 98, birchCarved);

  /* 6. 严密锁合厚毛毡挑檐屋盖，并于中央升起红花橙箍带八角毡帐圆穹与陶诺采光顶（y = 142..176） */
  lockRoof(g, {
    x0: a,
    x1: b,
    z0: c,
    z1: d,
    plate,
    rise: 14,
    hip: true,
    kick: 3,
    sag: 1,
    cover: feltUpper,
    wall: feltCream,
    over: 5,
  });

  const domeCz = Math.floor((c + d) / 2); // 90
  for (let dy = 0; dy <= 20; dy += 1) {
    const t = Math.floor(dy / 2) / 10;
    const rad = Math.round(44 * (1 - Math.pow(t, 1.25) * 0.65));
    const y = plate + 10 + dy;
    for (let dz = -rad; dz <= rad; dz += 1) {
      for (let dx = -rad; dx <= rad; dx += 1) {
        const oct = Math.max(Math.abs(dx), Math.abs(dz), (Math.abs(dx) + Math.abs(dz)) * 0.71);
        if (oct > rad) continue;
        const onRib = Math.abs(dx) <= 1 || Math.abs(dz) <= 1;
        const col = dy <= 2 || dy >= 18 ? safflowerFelt : onRib ? cedarDark : feltCream;
        g.set(mid + dx, y, domeCz + dz, col(mid + dx, y, domeCz + dz), MAT_SOLID);
      }
    }
  }
  stampBevelPlinth(g, mid - 12, 172, domeCz - 12, mid + 12, 175, domeCz + 12, 3, gildedSaddle, MAT_METAL);
  g.box(mid - 7, 175, domeCz - 7, mid + 7, 176, domeCz + 7, warmGlow, MAT_GLOW);

  /* 7. 正南商铺大门净空（1.76m x 2.31m）与十八级楼梯两米净空 */
  const doorClearW = +(32 * BLD_VS).toFixed(4); // 1.76m >= 1.60m
  const doorClearH = +(42 * BLD_VS).toFixed(4); // 2.31m >= 2.25m
  const doorHalf = 16;
  g.box(mid - doorHalf - 4, grade - 2, d - 7, mid + doorHalf + 4, grade - 1, d + 5, stonePlinth);
  g.clearBox(mid - doorHalf, grade, d - 7, mid + doorHalf, grade + 41, d + 4);
  g.box(mid - doorHalf - 3, grade, d - 5, mid - doorHalf - 1, grade + 44, d + 3, cedarDark);
  g.box(mid + doorHalf + 1, grade, d - 5, mid + doorHalf + 3, grade + 44, d + 3, cedarDark);
  g.box(mid - doorHalf - 5, grade + 42, d - 5, mid + doorHalf + 5, grade + 47, d + 6, safflowerFelt);

  const headCells = Math.ceil(2 / BLD_VS);
  for (let i = 0; i < treads; i += 1) {
    const ty = grade - 1 + (i + 1) * rise;
    const tz = stair.z - i * run - 2;
    g.clearBox(stair.x + 1, ty + 1, tz - 1, stair.x + stair.width - 2, ty + headCells, tz + 1);
  }

  const interiorMeta = {
    floors: [0, +(treads * rise * BLD_VS).toFixed(4)],
    storyHeightsMeters: [
      +((floor - grade - 5) * BLD_VS).toFixed(4),
      +((plate - floor - 1) * BLD_VS).toFixed(4),
    ],
    doorBaseY: 0,
    doorClearanceMeters: { width: doorClearW, height: doorClearH },
    plan: { a, b, c, d, grade, mid, plate },
    stairwell: stair,
    rooms: [
      { id: 'feltweaver_rolling_and_saddle_showroom', floor: 0, usage: 'leasable_shop_floor' },
      { id: 'carpet_loom_and_dye_loft', floor: 1, usage: 'artisan_loft' },
    ],
    furnitureZones: [
      { id: 'felt_rolling_workbench', floor: 0 },
      { id: 'gilded_saddle_display_horses', floor: 0 },
      { id: 'upright_tapestry_loom', floor: 1 },
    ],
  };

  return finalizeNaadamBuildingHandle(id, g, ctx, { interiorMeta });
}

/* ============================================================================
 * 第二组：两件游牧起居家具（体素步长 0.016 - 0.018 米，贴地 y = 0）
 * ========================================================================== */

/**
 * 3. c4_sk_furn_argal_iron_tea_hearth_brazier（雕花铜圈草原熬奶茶铁火撑灶）
 * 八角錾铜包边石火塘底座、炽红红炭火床、四足锻铁图拉嘎火撑配三道镂空云纹铜箍、
 * 宽口生铁大茶锅盛沸腾咸酥油奶茶与长柄桦木茶勺，侧设白桦皮燃料篓与锻铁火钳。
 */
function buildArgalIronTeaHearthBrazierV3(id, ctx) {
  const g = grid(92, 66, 92, 0.016);
  const hearthStone = dressedBazaarStone(0x574c40, 0x6f6253);
  const stoneRim = bazaarStoneCourse(0x887966);
  const chasedBrass = chasedSteppeMetal(0xd4a446);
  const darkIron = chasedSteppeMetal(0x363c46);
  const birchBark = steppeWoodGrain(0xd8cab6);
  const cedarFuel = steppeWoodGrain(0x593b24);
  const milkTea = paint('glaze', 0xdcb684);
  const butterSwirl = paint('glaze', 0xf2cb63);
  const glowingEmber = paint('glaze', 0xff6b1a);
  const hotCore = paint('glaze', 0xffc857);

  const cx = 46;
  const cz = 46;

  /* 1. 八角石砌雕花铜边火塘围座（y = 0..8, 半径 36 格） */
  for (let y = 0; y <= 7; y += 1) {
    const rad = y <= 2 ? 37 : 35;
    for (let dz = -rad; dz <= rad; dz += 1) {
      for (let dx = -rad; dx <= rad; dx += 1) {
        const oct = Math.max(Math.abs(dx), Math.abs(dz), (Math.abs(dx) + Math.abs(dz)) * 0.71);
        if (oct > rad) continue;
        if (y >= 4 && oct < 26) continue;
        const isBrassTrim = y === 7 && oct >= 32;
        const col = isBrassTrim ? chasedBrass : y >= 5 ? stoneRim : hearthStone;
        const mat = isBrassTrim ? MAT_METAL : MAT_SOLID;
        g.set(cx + dx, y, cz + dz, col(cx + dx, y, cz + dz), mat);
      }
    }
  }

  /* 2. 炉膛中央炽红炭火堆（y = 4..14） */
  for (let dz = -17; dz <= 17; dz += 1) {
    for (let dx = -17; dx <= 17; dx += 1) {
      const d = Math.hypot(dx, dz);
      if (d > 17.5) continue;
      const topH = 7 + Math.round((1 - d / 18) * 6) + ((Math.abs(dx * 3 + dz * 5)) % 2);
      for (let y = 4; y <= topH; y += 1) {
        const isAsh = y === topH && ((dx + dz) % 5 === 0);
        if (isAsh) {
          g.set(cx + dx, y, cz + dz, cedarFuel(cx + dx, y, cz + dz), MAT_SOLID);
        } else {
          const eCol = d < 8 && y >= topH - 1 ? hotCore : glowingEmber;
          g.set(cx + dx, y, cz + dz, eCol(cx + dx, y, cz + dz), MAT_GLOW);
        }
      }
    }
  }

  /* 3. 草原传统四足锻铁图拉嘎火撑架与三层錾花黄铜箍圈（y = 4..38） */
  for (const [sx, sz] of [
    [-14, -14],
    [14, -14],
    [-14, 14],
    [14, 14],
  ]) {
    g.box(cx + sx - 2, 4, cz + sz - 2, cx + sx + 2, 38, cz + sz + 2, darkIron, MAT_METAL);
    /* 外翻如意云头支锅耳 */
    g.box(cx + sx - 3, 36, cz + sz - 3, cx + sx + 3, 40, cz + sz + 3, chasedBrass, MAT_METAL);
  }
  for (const [hy, rad, isBrass] of [
    [15, 19.5, true],
    [25, 20.5, false],
    [34, 21.5, true],
  ]) {
    for (let angDeg = 0; angDeg < 360; angDeg += 4) {
      const radAng = (angDeg * Math.PI) / 180;
      const hx = Math.round(cx + Math.cos(radAng) * rad);
      const hz = Math.round(cz + Math.sin(radAng) * rad);
      g.box(
        hx - 1,
        hy,
        hz - 1,
        hx + 1,
        hy + 2,
        hz + 1,
        isBrass ? chasedBrass : darkIron,
        MAT_METAL
      );
    }
  }

  /* 4. 宽沿生铁熬茶大锅（y = 27..47）、滚沸咸酥油奶茶液面与斜搭长柄桦木扬茶勺（y = 43..59） */
  turnStack(
    g,
    cx,
    cz,
    [
      [27, 10.5],
      [31, 16.5],
      [37, 21.5],
      [43, 24.5],
      [46, 26.2],
    ],
    darkIron,
    MAT_METAL
  );
  hollowStack(g, cx, cz, [
    [31, 13.5],
    [38, 18.8],
    [46, 23.2],
  ]);
  /* 双侧锻铁锅耳 */
  for (const s of [-1, 1]) {
    strand(
      g,
      [
        [cx + s * 25, 44, cz - 5],
        [cx + s * 29, 47, cz],
        [cx + s * 25, 44, cz + 5],
      ],
      darkIron,
      1.5,
      MAT_METAL
    );
  }

  /* 锅内醇厚咸酥油奶茶与漂浮金黄酥油花 */
  turnStack(
    g,
    cx,
    cz,
    [
      [31, 13.2],
      [41, 20.2],
      [43, 21.6],
    ],
    (x, y, z) => {
      if (y < 42) return milkTea(x, y, z);
      const r = Math.hypot(x - cx, z - cz);
      return Math.sin(r * 0.55 + Math.atan2(z - cz, x - cx) * 3) > 0.25
        ? butterSwirl(x, y, z)
        : milkTea(x, y, z);
    },
    MAT_SOLID
  );

  /* 桦木雕花大茶勺浸于茶汤并斜搭锅口 */
  g.ellipsoid(cx + 4, 44, cz + 2, 4.8, 2.2, 4.2, birchBark);
  strand(
    g,
    [
      [cx + 8, 45, cz + 3],
      [cx + 20, 50, cz + 7],
      [cx + 30, 56, cz + 10],
    ],
    birchBark,
    1.6,
    MAT_SOLID
  );

  /* 5. 石围台座左侧白桦皮燃料篓与右侧斜靠铁火钳（与八角石座一体连通） */
  turnStack(
    g,
    cx - 27,
    cz + 14,
    [
      [7, 6.2],
      [14, 7.2],
      [20, 7.8],
    ],
    birchBark
  );
  hollowStack(g, cx - 27, cz + 14, [
    [11, 5.2],
    [20, 6.0],
  ]);
  g.ellipsoid(cx - 27, 19, cz + 14, 5.2, 3.0, 5.2, cedarFuel);

  strand(g, [[cx + 27, 8, cz + 16], [cx + 23, 28, cz + 10]], darkIron, 1.2, MAT_METAL);
  strand(g, [[cx + 29, 8, cz + 14], [cx + 23, 28, cz + 10]], darkIron, 1.2, MAT_METAL);

  return finalizeGroundedHandle(id, g, ctx);
}

/**
 * 4. c4_sk_furn_embroidered_felt_wall_divan（狼图腾挂毯靠背羊毛软榻）
 * 六足包铜雕花白桦矮榻配双抽储物屉、加厚绗缝白羊毛褥垫、垂边茜草红搭毯、
 * 左右成对红花橙刺绣滚枕，以及镶嵌奔跃苍狼星月织毯的高耸雕花屏风靠背。
 */
function buildEmbroideredFeltWallDivanV3(id, ctx) {
  const g = grid(122, 74, 60, 0.018);
  const cedarLegs = steppeWoodGrain(0x523621);
  const birchFrame = steppeWoodGrain(0xdad0be);
  const birchCarved = steppeWoodGrain(0xc0ab8e);
  const creamMattress = steppeFeltSurface(0xebe3d6, 0xd8cbb8);
  const madderTapestry = paint('silk', 0x943229);
  const safflowerPillow = paint('silk', 0xc85c32);
  const ochreWolf = paint('silk', 0xd19c3e);
  const skyBorder = paint('silk', 0x386e8f);
  const gildedCap = chasedSteppeMetal(0xd8a848);
  const turquoiseStar = paint('glaze', 0x389c94);

  /* 1. 六根包金铜靴旋木榻腿、加固横枨与榻下双抽储物木箱（y = 0..21） */
  for (const lx of [10, 59, 108]) {
    for (const lz of [12, 44]) {
      g.box(lx, 0, lz, lx + 4, 3, lz + 4, gildedCap, MAT_METAL);
      g.box(lx, 3, lz, lx + 4, 14, lz + 4, cedarLegs);
    }
    g.box(lx + 1, 6, 16, lx + 3, 8, 44, cedarLegs);
  }
  g.box(10, 13, 12, 112, 21, 48, birchFrame);
  /* 正面左右两只雕花储物抽屉与鎏金拉环 */
  for (const dx0 of [22, 68]) {
    g.box(dx0, 15, 48, dx0 + 32, 19, 49, birchCarved);
    g.box(dx0 + 14, 16, 49, dx0 + 18, 18, 50, gildedCap, MAT_METAL);
  }

  /* 2. 加厚白羊毛绗缝软褥（y = 21..29）、正面垂落茜草红织锦搭毯与成对红花橙圆滚枕 */
  stampBevelPlinth(g, 11, 21, 14, 111, 29, 48, 2, creamMattress);
  g.box(38, 29, 15, 84, 29, 48, madderTapestry);
  drape(
    g,
    18,
    15,
    (iu, iv) => [43 + iu * 2, 29 - iv, 49 + Math.round(Math.sin((iv / 15) * Math.PI) * 1.2)],
    (x, y, z) => (y <= 17 ? ochreWolf(x, y, z) : madderTapestry(x, y, z)),
    MAT_SOLID
  );
  weldLatestDrape(g, 18, 15, [0, 0, -1], birchFrame, MAT_SOLID);

  /* 左右扶手内侧饱满刺绣圆滚枕（y = 29..37） */
  for (const px of [22, 100]) {
    for (let z = 18; z <= 45; z += 1) {
      const endCap = z <= 20 || z >= 43;
      g.ellipsoid(px, 33, z, 5.2, 4.4, 1.3, endCap ? ochreWolf : safflowerPillow);
    }
    /* 两侧矮扶手雕花围栏 */
    g.box(px < 60 ? 10 : 109, 21, 14, px < 60 ? 13 : 112, 39, 47, birchCarved);
    g.box(px < 60 ? 9 : 108, 38, 13, px < 60 ? 14 : 113, 41, 48, cedarLegs);
  }

  /* 3. 高耸雕花白桦屏风靠背与奔跃金苍狼星月挂毯（z = 10..15, y = 21..68） */
  g.box(10, 21, 10, 112, 63, 13, birchCarved);
  g.box(9, 62, 9, 113, 65, 14, cedarLegs);
  for (const fx of [10, 108]) {
    turnStack(
      g,
      fx + 2,
      11.5,
      [
        [65, 3.2],
        [68, 2.2],
        [70, 1.4],
      ],
      gildedCap,
      MAT_METAL
    );
  }

  /* 靠背正面内嵌苍天蓝回纹边框与茜草红底织毯（x = 16..106, y = 28..59, z = 14） */
  g.box(16, 28, 13, 106, 59, 14, (x, y, z) => {
    const dEdge = Math.min(x - 16, 106 - x, y - 28, 59 - y);
    if (dEdge <= 2) return skyBorder(x, y, z);
    if (dEdge === 4) return ochreWolf(x, y, z);
    return madderTapestry(x, y, z);
  });

  /* 挂毯中央浮织奔跃金苍狼剪影（躯干、昂首狼吻、飞尾与前后四足）及绿松石长生天星辰 */
  strand(g, [[46, 42, 15], [58, 44, 15], [70, 46, 15]], ochreWolf, 3.6, MAT_SOLID);
  strand(g, [[70, 46, 15], [77, 51, 15], [83, 50, 15]], creamMattress, 2.6, MAT_SOLID);
  strand(g, [[46, 42, 15], [36, 45, 15], [31, 43, 15]], ochreWolf, 1.8, MAT_SOLID);
  strand(g, [[50, 40, 15], [43, 35, 15]], ochreWolf, 1.5, MAT_SOLID);
  strand(g, [[68, 44, 15], [76, 37, 15]], ochreWolf, 1.5, MAT_SOLID);
  g.set(80, 52, 16, turquoiseStar(80, 52, 16), MAT_GLOW);
  g.ellipsoid(36, 53, 15, 2.2, 2.2, 1.0, turquoiseStar, MAT_GLOW);

  return finalizeGroundedHandle(id, g, ctx);
}

/* ============================================================================
 * 第三组：两套支持双通道染色的那达慕服饰、反曲复合弓与红松马头琴
 * ========================================================================== */

/**
 * 5. c4_sk_garment_wrestler_studded_zodog_vest（那达慕搏克手铜钉皮坎肩配彩绸飘带）
 * 雕花红松勇士衣架底座托举露胸熟牛皮搏克坎肩（卓德格），支持主副双通道染色：
 * 肩背与长袖密嵌恒定黄铜白银圆泡钉，胸前系紧搏克皮扣绳，颈悬五彩江嘎荣耀绸带垂落背后。
 */
function buildWrestlerStuddedZodogVestV3(id, ctx) {
  const priHex = parseDyeHex(ctx && ctx.primaryDyeHex, 0x5e3424);
  const secHex = parseDyeHex(ctx && ctx.secondaryDyeHex, 0x2b6cb0);
  const priDark = scaleRgbHex(priHex, 0.80);
  const secLight = scaleRgbHex(secHex, 1.18);
  const secWarm = scaleRgbHex(secHex, 0.82);

  const g = grid(84, 96, 48, 0.0082);
  const leatherMain = paint('fur', priHex);
  const leatherDark = paint('fur', priDark);
  const janggaMain = paint('silk', secHex);
  const janggaLight = paint('silk', secLight);
  const janggaDeep = paint('silk', secWarm);
  const pineStand = steppeWoodGrain(0x613b24);
  const brassStud = chasedSteppeMetal(0xd8a848);
  const silverStud = chasedSteppeMetal(0xd8e2ec);

  const cx = 42;
  const cz = 24;

  /* 1. 雕花红松力士陈列底座与脊柱托杆（y = 0..32），保证露胸短坎肩在高位完整悬展且单连通 */
  stampBevelPlinth(g, 20, 0, 12, 64, 5, 36, 2, pineStand);
  turnStack(
    g,
    cx,
    cz - 3,
    [
      [5, 8.5],
      [10, 4.5],
      [34, 3.8],
    ],
    pineStand
  );

  /* 2. 搏克卓德格坎肩护背厚牛皮甲片、后腰束带与胸前露胸系绳（y = 30..74） */
  for (let y = 30; y <= 74; y += 1) {
    const t = (y - 30) / 44;
    const halfW = Math.round(13 + t * 5.5);
    /* 后背厚牛皮主片（z = cz - 9 .. cz - 5） */
    for (let dx = -halfW; dx <= halfW; dx += 1) {
      const bz = cz - 7 - Math.round(Math.cos((dx / Math.max(1, halfW)) * 1.1) * 2);
      const isEdgeTrim = Math.abs(dx) >= halfW - 1 || y <= 32 || y >= 72;
      g.box(cx + dx, y, bz, cx + dx, y, bz + 2, isEdgeTrim ? janggaMain : leatherMain, MAT_SOLID);
    }
  }

  /* 下缘环腰皮绳与正面中央敞胸窄系绳铜扣（凸显搏克手宽阔裸胸剪影！） */
  for (let angDeg = 0; angDeg < 360; angDeg += 5) {
    const rad = (angDeg * Math.PI) / 180;
    const rx = Math.round(cx + Math.sin(rad) * 13.5);
    const rz = Math.round(cz - 1 + Math.cos(rad) * 8.5);
    g.box(rx - 1, 31, rz - 1, rx + 1, 33, rz + 1, janggaLight, MAT_SOLID);
  }
  g.box(cx - 3, 31, cz + 7, cx + 3, 34, cz + 9, brassStud, MAT_METAL);

  /* 左右肩弓厚皮过肩带（跨越肩顶并止于锁骨外侧，保留中央胸膛完全敞开） */
  for (const s of [-1, 1]) {
    strand(
      g,
      [
        [cx + s * 15, 72, cz - 6],
        [cx + s * 16, 76, cz],
        [cx + s * 14, 62, cz + 6],
        [cx + s * 13, 33, cz + 5],
      ],
      leatherMain,
      3.4,
      MAT_SOLID
    );
    /* 过肩云纹副色滚边 */
    strand(
      g,
      [
        [cx + s * 12, 74, cz + 1],
        [cx + s * 11, 58, cz + 7],
        [cx + s * 11, 34, cz + 6],
      ],
      janggaMain,
      1.3,
      MAT_SOLID
    );
  }

  /* 3. 左右双臂紧身牛皮搏克长袖与刺绣袖口（y = 26..73） */
  for (const s of [-1, 1]) {
    strand(
      g,
      [
        [cx + s * 18, 71, cz - 1],
        [cx + s * 27, 56, cz],
        [cx + s * 33, 38, cz + 2],
        [cx + s * 35, 26, cz + 3],
      ],
      leatherDark,
      5.0,
      MAT_SOLID
    );
    g.ellipsoid(cx + s * 35, 25, cz + 3, 5.4, 3.2, 5.4, janggaLight, MAT_SOLID);
    /* 连接袖内侧与腰环的加固皮条确保零孤立体素 */
    strand(g, [[cx + s * 28, 44, cz], [cx + s * 14, 34, cz]], leatherDark, 1.8, MAT_SOLID);
  }

  /* 4. 冠军荣耀江嘎彩绸项圈（y = 75..85）与背后飘垂彩绸飘带（drape + weldLatestDrape） */
  for (let y = 75; y <= 83; y += 1) {
    for (let angDeg = 0; angDeg < 360; angDeg += 6) {
      const rad = (angDeg * Math.PI) / 180;
      const nx = Math.round(cx + Math.sin(rad) * 8.5);
      const nz = Math.round(cz - 1 + Math.cos(rad) * 6.5);
      const cFn = (y & 1) ? janggaMain : janggaLight;
      g.box(nx - 1, y, nz - 1, nx + 1, y, nz + 1, cFn, MAT_SOLID);
    }
  }
  for (const s of [-1, 1]) {
    drape(
      g,
      5,
      46,
      (iu, iv) => [
        clampIdx(cx + s * (4 + iu + Math.round((iv / 46) * 8)), 6, 78),
        clampIdx(77 - iv, 26, 80),
        clampIdx(cz - 10 - Math.round(Math.sin((iv / 46) * Math.PI) * 2.5), 4, 42),
      ],
      (x, y, z) => ((iuBand(x, y)) ? janggaLight(x, y, z) : janggaDeep(x, y, z)),
      MAT_SOLID
    );
    weldLatestDrape(g, 5, 46, [0, 0, 1], leatherMain, MAT_SOLID);
  }

  /* 5. 恒定金属五金层（MAT_METAL）：肩背防抓扯黄铜白银圆泡钉阵列 */
  for (const s of [-1, 1]) {
    for (const [sy, sz] of [
      [70, cz + 5],
      [62, cz + 7],
      [50, cz + 7],
      [75, cz],
    ]) {
      g.box(cx + s * 14, sy, sz, cx + s * 15, sy + 1, sz + 1, brassStud, MAT_METAL);
    }
  }
  for (let by = 38; by <= 70; by += 6) {
    for (const bxOff of [-8, 0, 8]) {
      const mFn = ((by + bxOff) & 2) ? brassStud : silverStud;
      g.box(cx + bxOff - 1, by, cz - 10, cx + bxOff + 1, by + 1, cz - 9, mFn, MAT_METAL);
    }
  }

  return finalizeGroundedHandle(id, g, ctx, { isGarment: true });
}

function iuBand(x, y) {
  return ((x + y) % 5) <= 1;
}

/**
 * 6. c4_sk_garment_silver_turquoise_tengri_belt（镶绿松石白银火镰蹀躞腰带）
 * 雕花白桦腰托高架承托鞍革蹀躞腰带（总高 >= 68 格且严格单连通），支持主副双通道染色：
 * 腰带周圈密嵌恒定长生天盘肠纹白银绿松石带銙，左悬弯刃精钢白银火镰匣，右垂刺绣火绒荷包。
 */
function buildSilverTurquoiseTengriBeltV3(id, ctx) {
  const priHex = parseDyeHex(ctx && ctx.primaryDyeHex, 0x4f3524);
  const secHex = parseDyeHex(ctx && ctx.secondaryDyeHex, 0xc25432);
  const priDark = scaleRgbHex(priHex, 0.80);
  const secLight = scaleRgbHex(secHex, 1.16);

  const g = grid(74, 76, 54, 0.0072);
  const saddleLeather = paint('fur', priHex);
  const pouchLeather = paint('fur', priDark);
  const braidCord = paint('silk', secHex);
  const cordHighlight = paint('silk', secLight);
  const birchPedestal = steppeWoodGrain(0x634229);
  const sterlingSilver = chasedSteppeMetal(0xdbe3ed);
  const turquoiseInlay = chasedSteppeMetal(0x368c85);
  const strikerSteel = chasedSteppeMetal(0x414854);

  const cx = 37;
  const cz = 27;

  /* 1. 雕花白桦腰带展示托座（y = 0..56），将腰带托举于自然悬垂高度使火镰与荷包完整垂展 */
  stampBevelPlinth(g, 16, 0, 13, 58, 5, 41, 2, birchPedestal);
  turnStack(
    g,
    cx,
    cz,
    [
      [5, 11.5],
      [12, 6.5],
      [40, 6.0],
      [47, 17.5],
      [59, 17.8],
      [64, 14.5],
    ],
    birchPedestal
  );
  hollowStack(g, cx, cz, [
    [50, 12.5],
    [65, 13.0],
  ]);

  /* 2. 厚鞍革主腰带环（y = 48..61）与上下副色编织丝绳滚边 */
  for (let y = 48; y <= 61; y += 1) {
    const isBorder = y === 48 || y === 49 || y === 60 || y === 61;
    const cFn = isBorder ? braidCord : saddleLeather;
    for (let angDeg = 0; angDeg < 360; angDeg += 3) {
      const rad = (angDeg * Math.PI) / 180;
      const bx = Math.round(cx + Math.sin(rad) * 20.5);
      const bz = Math.round(cz + Math.cos(rad) * 14.5);
      g.box(bx - 1, y, bz - 1, bx + 1, y, bz + 1, cFn, MAT_SOLID);
    }
  }

  /* 3. 恒定金属五金层（MAT_METAL）：正面错银绿松石长生天大带扣与周圈八枚白银带銙 */
  g.box(cx - 7, 47, cz + 14, cx + 7, 62, cz + 17, sterlingSilver, MAT_METAL);
  g.box(cx - 4, 51, cz + 17, cx + 4, 58, cz + 18, turquoiseInlay, MAT_METAL);
  for (let k = 1; k <= 7; k += 1) {
    const ang = (k * Math.PI) / 4;
    const px = Math.round(cx + Math.sin(ang) * 21.2);
    const pz = Math.round(cz + Math.cos(ang) * 15.2);
    g.box(px - 2, 50, pz - 1, px + 2, 59, pz + 1, sterlingSilver, MAT_METAL);
    g.set(px, 54, pz + (Math.cos(ang) >= 0 ? 2 : -2), turquoiseInlay(px, 54, pz), MAT_METAL);
  }

  /* 4. 左侧蹀躞悬带与精钢弯刃白银火镰匣（x = 11..19, y = 14..49） */
  drape(
    g,
    3,
    24,
    (iu, iv) => [14 + iu, 49 - iv, cz - 1 + Math.round(Math.sin((iv / 24) * Math.PI) * 1.2)],
    braidCord,
    MAT_SOLID
  );
  weldLatestDrape(g, 3, 24, [1, 0, 0], saddleLeather, MAT_SOLID);
  /* 白银绿松石火镰上半匣与底部精钢弧形打火刃 */
  g.box(11, 19, cz - 5, 18, 28, cz + 5, sterlingSilver, MAT_METAL);
  g.box(11, 22, cz - 1, 10, 25, cz + 1, turquoiseInlay, MAT_METAL);
  g.box(12, 14, cz - 6, 17, 19, cz + 6, strikerSteel, MAT_METAL);
  /* 内侧与底座侧面轻触锚固确保单连通 */
  strand(g, [[17, 16, cz], [22, 10, cz]], braidCord, 1.2, MAT_SOLID);

  /* 5. 右侧蹀躞双丝带与刺绣火绒鼻烟壶荷包（x = 55..63, y = 16..49） */
  drape(
    g,
    3,
    22,
    (iu, iv) => [57 + iu, 49 - iv, cz - 1 + Math.round(Math.sin((iv / 22) * Math.PI) * 1.2)],
    cordHighlight,
    MAT_SOLID
  );
  weldLatestDrape(g, 3, 22, [-1, 0, 0], saddleLeather, MAT_SOLID);
  for (let y = 17; y <= 31; y += 1) {
    const t = (y - 17) / 14;
    const r = 4.8 * Math.sin(t * Math.PI * 0.85) + 2.2;
    g.ellipsoid(59, y, cz, r * 0.85, 1.1, r, y >= 27 ? braidCord : pouchLeather, MAT_SOLID);
  }
  strand(g, [[56, 18, cz], [51, 10, cz]], braidCord, 1.2, MAT_SOLID);

  return finalizeGroundedHandle(id, g, ctx, { isGarment: true });
}

/**
 * 7. c4_sk_wep_horn_sinew_steppe_composite_bow（牛角筋桦皮反曲骑射复合弓）
 * 白桦鹿角弓座托举经典草原双反曲复合弓：黑水牛角弓腹、白桦皮背筋、茜草红缠筋节、
 * 上下骨质弓弰与弦垫、紧绷银丝弓弦，以及搭弦待发的鎏金鸣镝雕翎响箭与测风彩绸。
 */
function buildHornSinewSteppeCompositeBowV3(id, ctx) {
  const g = grid(38, 142, 56, 0.0082);
  const birchStand = steppeWoodGrain(0x5c3e26);
  const birchBark = steppeWoodGrain(0xdccfbc);
  const hornBelly = paint('ashlar', 0x262220);
  const boneSiyah = paint('plaster', 0xf0e8da);
  const oxhideGrip = paint('fur', 0x69422a);
  const sinewWrap = paint('silk', 0x993026);
  const windSilk = paint('silk', 0x387296);
  const gildedTip = chasedSteppeMetal(0xdba948);
  const bowString = chasedSteppeMetal(0xdce5ef);

  const cx = 19;

  /* 1. 雕花白桦弓架底座（y = 0..10），稳固抱合下弓弰与弓弦下端 */
  stampBevelPlinth(g, 9, 0, 16, 29, 4, 46, 2, birchStand);
  strand(g, [[14, 4, 34], [cx, 11, 38]], birchStand, 2.2, MAT_SOLID);
  strand(g, [[24, 4, 24], [cx, 16, 22]], birchStand, 2.0, MAT_SOLID);

  /* 2. 经典草原双反曲弓身曲线（y = 7..136）：中段握把微凹，上下弓臂向背侧反曲再经骨弰前翘 */
  const bowZAt = (y) => {
    const u = (y - 71.5) / 64.5; // -1 .. +1
    const absU = Math.abs(u);
    if (absU < 0.16) {
      return 25 - (1 - absU / 0.16) * 2.5;
    }
    if (absU < 0.76) {
      const s = (absU - 0.16) / 0.60;
      return 25 - Math.sin(s * Math.PI) * 9.5;
    }
    const e = (absU - 0.76) / 0.24;
    return 25 + Math.pow(e, 1.15) * 15.5;
  };

  for (let y = 7; y <= 136; y += 1) {
    const bz = bowZAt(y);
    const iz = Math.round(bz);
    const isSiyah = y <= 19 || y >= 124;
    const isGrip = y >= 63 && y <= 80;
    const isWrap =
      Math.abs(y - 22) <= 2 ||
      Math.abs(y - 38) <= 1 ||
      Math.abs(y - 54) <= 1 ||
      Math.abs(y - 89) <= 1 ||
      Math.abs(y - 105) <= 1 ||
      Math.abs(y - 121) <= 2;

    if (isSiyah) {
      g.box(cx - 1, y, iz - 1, cx + 1, y, iz + 2, boneSiyah);
      if (y <= 10 || y >= 133) {
        g.box(cx - 1, y, iz + 2, cx + 1, y, iz + 3, gildedTip, MAT_METAL);
      }
    } else if (isGrip) {
      g.ellipsoid(cx, y, bz, 2.8, 1.2, 3.2, oxhideGrip);
      if (y >= 70 && y <= 74) {
        g.set(cx + 3, y, iz, gildedTip(cx + 3, y, iz), MAT_METAL);
      }
    } else if (isWrap) {
      g.ellipsoid(cx, y, bz, 2.3, 1.1, 2.6, sinewWrap);
    } else {
      /* 向外侧为黑水牛角弓腹，向弦侧为防潮白桦皮背筋 */
      g.box(cx - 2, y, iz - 2, cx + 2, y, iz, hornBelly);
      g.box(cx - 2, y, iz + 1, cx + 2, y, iz + 2, birchBark);
    }
  }
  /* 上下垫弦骨桥（弦枕） */
  g.box(cx - 2, 20, Math.round(bowZAt(20)), cx + 2, 22, 41, boneSiyah);
  g.box(cx - 2, 121, Math.round(bowZAt(121)), cx + 2, 123, 41, boneSiyah);

  /* 3. 紧绷高张力银丝牛筋弓弦（z = 41, y = 10..133） */
  g.box(cx, 10, 41, cx, 133, 41, bowString, MAT_METAL);

  /* 4. 满弦搭扣的草原鸣镝金骨响箭（y = 72, z = 8..44，与弓把及弓弦严密焊接） */
  g.box(cx + 1, 72, 11, cx + 2, 73, 43, birchBark);
  /* 钻孔鸣镝骨哨与破甲鎏金箭头（z = 6..12） */
  g.ellipsoid(cx + 1.5, 72.5, 12, 2.2, 2.2, 2.6, sinewWrap);
  for (let az = 6; az <= 10; az += 1) {
    const hw = Math.max(0, Math.floor((az - 6) * 0.6));
    g.box(cx + 1 - hw, 72, az, cx + 2 + hw, 73, az, gildedTip, MAT_METAL);
  }
  /* 三羽鹰翎箭羽（z = 36..43） */
  g.box(cx + 1, 70, 36, cx + 2, 75, 42, sinewWrap);

  /* 5. 上弓弰系挂的苍天蓝测风丝绸飘带（drape + weldLatestDrape） */
  drape(
    g,
    3,
    32,
    (iu, iv) => [
      clampIdx(cx - 1 + iu + Math.round(Math.sin((iv / 32) * Math.PI) * 4), 4, 33),
      132 - iv,
      clampIdx(39 - Math.round((iv / 32) * 8), 16, 46),
    ],
    windSilk,
    MAT_SOLID
  );
  weldLatestDrape(g, 3, 32, [0, 0, 1], sinewWrap, MAT_SOLID);

  return finalizeGroundedHandle(id, g, ctx);
}

/**
 * 8. c4_sk_inst_carved_stallion_morin_khuur（红松木雕骏马首双弦擦奏马头琴）
 * 雕花木琴座托举草原传统梯形红松共鸣箱、白桦面板盘肠音孔、无品红松长琴颈、四枚调音轴、
 * 昂首飞鬃骏马琴首、双根马尾琴弦，以及斜搭琴码与琴弦之上的弯竹白马尾擦奏琴弓（单连通零悬空）。
 */
function buildCarvedStallionMorinKhuurV3(id, ctx) {
  const g = grid(68, 140, 44, 0.008);
  const redPine = steppeWoodGrain(0x824529);
  const pineDark = steppeWoodGrain(0x522c1a);
  const birchTop = steppeWoodGrain(0xded0bc);
  const madderInlay = paint('silk', 0x943128);
  const skyKhadag = paint('silk', 0x387396);
  const gildedMane = chasedSteppeMetal(0xd9a848);
  const horsehair = paint('plaster', 0xf2ece0);
  const silverString = chasedSteppeMetal(0xdce4ee);
  const turquoiseEye = paint('glaze', 0x369c93);

  const cx = 32;
  const cz = 20;

  /* 1. 琴底黄铜尾柱与雕花红松演奏支架（y = 0..11） */
  stampBevelPlinth(g, 14, 0, 10, 52, 4, 32, 2, pineDark);
  g.box(cx - 3, 4, cz - 2, cx + 3, 10, cz + 2, gildedMane, MAT_METAL);
  strand(g, [[19, 4, cz], [17, 16, cz], [20, 24, cz]], pineDark, 2.0, MAT_SOLID);
  strand(g, [[45, 4, cz], [47, 16, cz], [44, 24, cz]], pineDark, 2.0, MAT_SOLID);

  /* 2. 经典马头琴下宽上窄梯形红松共鸣琴箱（y = 9..50, x = 14..50） */
  for (let y = 9; y <= 50; y += 1) {
    const t = (y - 9) / 41;
    const halfW = Math.round(18 - t * 5.2);
    const halfD = 5;
    for (let dz = -halfD; dz <= halfD; dz += 1) {
      for (let dx = -halfW; dx <= halfW; dx += 1) {
        const edgeDist = Math.min(halfW - Math.abs(dx), y - 9, 50 - y);
        const onSoundHole =
          dz >= halfD - 1 &&
          y >= 22 &&
          y <= 38 &&
          Math.abs(Math.abs(dx) - 8) <= 1 &&
          y !== 30;
        if (onSoundHole) continue;
        if (Math.abs(dz) <= 2 && edgeDist > 3) continue;

        let col = dz === halfD ? birchTop : redPine;
        if (dz === halfD) {
          if (edgeDist <= 1) col = redPine;
          else if (edgeDist === 2) col = madderInlay;
        }
        g.set(cx + dx, y, cz + dz, col(cx + dx, y, cz + dz), MAT_SOLID);
      }
    }
  }
  /* 面板四角鎏金云纹角花、下部系弦板与双足雕花琴码 */
  for (const [gx, gy] of [
    [cx - 14, 13],
    [cx + 14, 13],
    [cx - 10, 46],
    [cx + 10, 46],
  ]) {
    g.box(gx - 1, gy - 1, cz + 5, gx + 1, gy + 1, cz + 6, gildedMane, MAT_METAL);
  }
  g.box(cx - 4, 12, cz + 5, cx + 4, 17, cz + 7, pineDark);
  g.box(cx - 5, 29, cz + 5, cx + 5, 31, cz + 8, birchTop);

  /* 3. 修长无品红松琴颈（y = 50..108）与弦槽四枚横向调音木轴（y = 100..112） */
  for (let y = 50; y <= 108; y += 1) {
    g.box(cx - 3, y, cz - 2, cx + 3, y, cz + 3, redPine);
    if (y === 76 || y === 106) {
      g.box(cx - 3, y, cz + 3, cx + 3, y + 1, cz + 7, pineDark);
    }
  }
  for (const [py, side] of [
    [101, -1],
    [106, -1],
    [102, 1],
    [107, 1],
  ]) {
    g.box(cx + side * 3, py, cz, cx + side * 10, py + 2, cz + 2, birchTop);
    g.ellipsoid(cx + side * 11, py + 1, cz + 1, 2.0, 2.2, 2.0, gildedMane, MAT_METAL);
  }

  /* 4. 顶端精雕昂首嘶鸣金鬃骏马琴首（y = 108..133） */
  strand(
    g,
    [
      [cx, 108, cz + 1],
      [cx, 117, cz + 1],
      [cx, 125, cz + 4],
      [cx, 123, cz + 10],
      [cx, 120, cz + 14],
    ],
    redPine,
    3.6,
    MAT_SOLID
  );
  strand(g, [[cx, 119, cz + 7], [cx, 117, cz + 13]], pineDark, 2.0, MAT_SOLID);
  for (const s of [-1, 1]) {
    strand(g, [[cx + s * 2, 127, cz + 2], [cx + s * 3, 133, cz + 3]], redPine, 1.4, MAT_SOLID);
    g.set(cx + s * 3, 125, cz + 7, turquoiseEye(cx + s * 3, 125, cz + 7), MAT_GLOW);
  }
  /* 飞扬鎏金马鬃 */
  strand(
    g,
    [
      [cx, 129, cz],
      [cx, 121, cz - 4],
      [cx, 111, cz - 3],
    ],
    gildedMane,
    2.0,
    MAT_METAL
  );

  /* 5. 左右两束银白马尾琴弦（z = cz + 7, y = 16..107） */
  g.box(cx - 2, 16, cz + 7, cx - 2, 107, cz + 7, silverString, MAT_METAL);
  g.box(cx + 2, 16, cz + 7, cx + 2, 107, cz + 7, silverString, MAT_METAL);

  /* 6. 斜搭于琴码与双弦之上的红松弯杆白马尾擦奏琴弓（x = 8..60, y = 22..40, z = cz + 7..11，与琴码物理焊接） */
  const bowRodPts = [];
  const bowHairPts = [];
  for (let k = 0; k <= 12; k += 1) {
    const u = k / 12;
    const bx = Math.round(8 + u * 52);
    const by = Math.round(23 + u * 16);
    const arch = Math.round(Math.sin(u * Math.PI) * 3.2);
    bowRodPts.push([bx, by, cz + 8 + arch]);
    bowHairPts.push([bx, by, cz + 8]);
  }
  strand(g, bowRodPts, pineDark, 1.1, MAT_SOLID);
  strand(g, bowHairPts, horsehair, 0.8, MAT_SOLID);
  g.box(7, 22, cz + 7, 11, 25, cz + 10, gildedMane, MAT_METAL);

  /* 7. 骏马颈下飘拂的天蓝哈达祈福丝带（drape + weldLatestDrape） */
  drape(
    g,
    5,
    58,
    (iu, iv) => {
      const v = iv / 58;
      return [
        clampIdx(cx - 8 - iu - Math.round(Math.sin(v * Math.PI) * 7), 4, 62),
        clampIdx(108 - iv, 22, 110),
        clampIdx(cz - 1 + Math.round(Math.cos(v * Math.PI * 2) * 2), 6, 36),
      ];
    },
    skyKhadag,
    MAT_SOLID
  );
  weldLatestDrape(g, 5, 58, [1, 0, 0], redPine, MAT_SOLID);

  return finalizeGroundedHandle(id, g, ctx);
}

/* ============================================================================
 * 第四组：两道单批次草原茶点与千里传箭赛三阶段任务金鹰标柱
 * ========================================================================== */

/**
 * 9. c4_sk_dish_salted_butter_millet_milk_tea_pot（高颈黄铜执壶炒米咸酥油奶茶）
 * 严格单批次渲染（1 Draw Call）：雕花八角桦木茶托盘上安放高颈八角锤揲黄铜奶茶执壶（栋博）、
 * 红珊瑚珠壶盖、盛满热咸奶茶的白桦银边茶碗与金黄炒糜子米小木碟。
 */
function buildSaltedButterMilletMilkTeaPotV3(id, ctx) {
  const g = grid(84, 66, 64, 0.0058);
  const cedarTray = steppeWoodGrain(0x543823);
  const birchBowl = steppeWoodGrain(0xdfd2be);
  const birchCarved = steppeWoodGrain(0xc2ae91);
  const brassEwer = paint('metal', 0xd8a644);
  const bronzeBand = paint('metal', 0x9e7336);
  const silverRim = paint('metal', 0xd8e1eb);
  const coralFinial = paint('glaze', 0xb83228);
  const milkTea = paint('glaze', 0xdcb684);
  const roastedMillet = paint('glaze', 0xd99b38);

  /* 1. 雕花回纹白桦与雪松双色茶盘底座（x = 8..76, z = 10..54, y = 0..4） */
  stampBevelPlinth(g, 8, 0, 10, 76, 3, 54, 2, cedarTray, MAT_SOLID);
  g.box(12, 3, 14, 72, 4, 50, birchCarved, MAT_SOLID);

  /* 2. 左侧高颈锤揲黄铜奶茶大执壶（中心 ex = 31, ez = 32, y = 4..60） */
  const ex = 31;
  const ez = 32;
  turnStack(
    g,
    ex,
    ez,
    [
      [4, 11.5],
      [7, 9.8],
      [14, 15.8],
      [23, 16.5],
      [30, 12.0],
      [36, 7.2],
      [46, 6.4],
      [50, 8.8],
      [55, 6.2],
      [58, 2.5],
    ],
    (x, y, z) => {
      const isHoop = (y >= 18 && y <= 20) || (y >= 34 && y <= 36) || (y >= 49 && y <= 51);
      return isHoop ? bronzeBand(x, y, z) : brassEwer(x, y, z);
    },
    MAT_SOLID
  );
  /* 壶盖顶红珊瑚宝珠钮、S形流线长壶嘴与龙纹卷曲壶把 */
  g.ellipsoid(ex, 60, ez, 2.4, 2.6, 2.4, coralFinial, MAT_SOLID);
  strand(
    g,
    [
      [ex - 13, 22, ez],
      [ex - 20, 32, ez],
      [ex - 22, 44, ez],
      [ex - 24, 47, ez],
    ],
    brassEwer,
    2.2,
    MAT_SOLID
  );
  strand(g, [[ex - 19, 36, ez], [ex - 8, 38, ez]], bronzeBand, 1.3, MAT_SOLID);
  strand(
    g,
    [
      [ex + 12, 20, ez],
      [ex + 20, 28, ez],
      [ex + 19, 43, ez],
      [ex + 7, 46, ez],
    ],
    bronzeBand,
    2.0,
    MAT_SOLID
  );

  /* 3. 右前侧银箍白桦奶茶碗与香浓咸酥油奶茶（bx = 58, bz = 38, y = 4..18） */
  turnStack(
    g,
    58,
    38,
    [
      [4, 6.2],
      [7, 5.5],
      [12, 9.8],
      [17, 11.2],
    ],
    (x, y, z) => (y >= 15 || y <= 5 ? silverRim(x, y, z) : birchBowl(x, y, z)),
    MAT_SOLID
  );
  hollowStack(g, 58, 38, [
    [9, 7.2],
    [17, 9.5],
  ]);
  turnStack(
    g,
    58,
    38,
    [
      [9, 7.0],
      [15, 9.0],
    ],
    (x, y, z) => (((x + z) % 5 === 0 && y === 15) ? roastedMillet(x, y, z) : milkTea(x, y, z)),
    MAT_SOLID
  );

  /* 4. 右后侧金黄炒糜子米小木盏（mx = 60, mz = 20, y = 4..14） */
  turnStack(
    g,
    60,
    20,
    [
      [4, 5.0],
      [10, 7.6],
    ],
    cedarTray,
    MAT_SOLID
  );
  g.ellipsoid(60, 11, 20, 6.2, 2.8, 6.2, roastedMillet, MAT_SOLID);

  return finalizeGroundedHandle(id, g, ctx);
}

/**
 * 10. c4_sk_dish_dried_curd_boortsog_wooden_platter（彩绘桦木盘奶豆腐配炸果子）
 * 严格单批次渲染（1 Draw Call）：茜草彩绘八角高足白桦礼盘上分盛压花象牙白奶豆腐宝塔（阿如勒）、
 * 金黄扭花牛油炸果子堆（包尔措克）及中央黄油厚奶皮配沙棘红果蘸盅。
 */
function buildDriedCurdBoortsogWoodenPlatterV3(id, ctx) {
  const g = grid(82, 42, 82, 0.0056);
  const birchPlatter = steppeWoodGrain(0xe0d3bf);
  const cedarFoot = steppeWoodGrain(0x593b24);
  const madderRim = paint('silk', 0x94322a);
  const ochreScroll = paint('silk', 0xca953e);
  const curdIvory = paint('plaster', 0xf4eee0);
  const curdStamp = paint('plaster', 0xd9ccb6);
  const boortsogGold = paint('glaze', 0xc47b2e);
  const boortsogCrisp = paint('glaze', 0xe09a42);
  const clottedCream = paint('glaze', 0xf5dc8c);

  const cx = 41;
  const cz = 41;

  /* 1. 八角彩绘云纹白桦吉礼大木盘（y = 0..9, 半径 35 格） */
  for (let y = 0; y <= 8; y += 1) {
    const rad = y <= 2 ? 25 : 28 + (y - 2) * 1.2;
    for (let dz = -36; dz <= 36; dz += 1) {
      for (let dx = -36; dx <= 36; dx += 1) {
        const oct = Math.max(Math.abs(dx), Math.abs(dz), (Math.abs(dx) + Math.abs(dz)) * 0.71);
        if (oct > rad) continue;
        if (y >= 5 && oct < rad - 4) continue;
        let col = birchPlatter;
        if (y <= 2) col = cedarFoot;
        else if (oct >= rad - 1.5) col = madderRim;
        else if (oct >= rad - 3.2 && ((dx + dz) & 2)) col = ochreScroll;
        g.set(cx + dx, y, cz + dz, col(cx + dx, y, cz + dz), MAT_SOLID);
      }
    }
  }

  /* 2. 左侧按草原单数吉礼层叠的压花白奶豆腐块（阿如勒，x = 16..37, z = 22..58, y = 5..25） */
  const curdBlocks = [
    [17, 5, 24, 27, 10, 38],
    [17, 5, 41, 27, 10, 55],
    [28, 5, 31, 37, 10, 47],
    [19, 10, 29, 31, 15, 43],
    [20, 10, 44, 32, 15, 54],
    [21, 15, 34, 32, 20, 48],
    [23, 20, 37, 30, 25, 45],
  ];
  for (const [x0, y0, z0, x1, y1, z1] of curdBlocks) {
    stampBevelPlinth(g, x0, y0, z0, x1, y1, z1, 1, (x, y, z) =>
      y === y1 && ((x + z) % 3 === 0) ? curdStamp(x, y, z) : curdIvory(x, y, z)
    );
  }

  /* 3. 右侧饱满酥脆的金黄扭结炸果子堆（包尔措克，x = 45..66, z = 22..58, y = 5..24） */
  const boortsogs = [
    [51, 8, 29],
    [60, 8, 34],
    [50, 8, 41],
    [59, 8, 47],
    [52, 8, 53],
    [55, 14, 34],
    [54, 14, 45],
    [61, 13, 41],
    [56, 19, 39],
  ];
  for (const [bx, by, bz] of boortsogs) {
    strand(
      g,
      [
        [bx - 4, by, bz - 2],
        [bx, by + 2, bz + 1],
        [bx + 4, by, bz + 3],
      ],
      (x, y, z) => (y >= by + 2 ? boortsogCrisp(x, y, z) : boortsogGold(x, y, z)),
      2.8,
      MAT_SOLID
    );
  }

  /* 4. 盘心雪松小木盅盛醇厚黄油奶皮与红果粒（x = cx, z = cz, y = 5..18） */
  turnStack(
    g,
    cx,
    cz,
    [
      [5, 6.0],
      [13, 7.5],
    ],
    cedarFoot,
    MAT_SOLID
  );
  g.ellipsoid(cx, 14, cz, 6.2, 2.2, 6.2, clottedCream, MAT_SOLID);
  g.ellipsoid(cx, 16, cz, 2.0, 1.5, 2.0, madderRim, MAT_SOLID);

  return finalizeGroundedHandle(id, g, ctx);
}

/**
 * 11. c4_sk_quest_great_sky_eagle_relay_race（金帐那达慕千里传箭赛三阶段分支任务与金箭标柱）
 * 八角阶梯石砌敖包祭坛底座、缠绕苍天蓝与茜草红哈达彩帛的高耸白桦里程标柱、
 * 侧悬登记开赛青铜云纹铜锣与锣槌，柱顶展翅鎏金苍鹰双爪紧握指向远方的千里传令金箭。
 */
function buildGreatSkyEagleRelayPillarV3(id, ctx) {
  const g = grid(84, 144, 66, 0.0078);
  const ovooStone = dressedBazaarStone(0x574c40, 0x706353);
  const stoneTrim = bazaarStoneCourse(0x8c7d69);
  const birchPillar = steppeWoodGrain(0xe0d3bf);
  const cedarArm = steppeWoodGrain(0x523621);
  const tengriSilk = paint('silk', 0x366f91);
  const madderSilk = paint('silk', 0x963228);
  const ochreSilk = paint('silk', 0xca953e);
  const gildedEagle = chasedSteppeMetal(0xdba948);
  const bronzeGong = chasedSteppeMetal(0xa87c3a);
  const turquoiseGem = paint('glaze', 0x35a197);

  const cx = 42;
  const cz = 33;

  /* 1. 三层八角敖包圣石基座与四角绿松石祈福灯龛（y = 0..24） */
  stampBevelPlinth(g, 14, 0, 10, 70, 8, 56, 5, ovooStone);
  stampBevelPlinth(g, 20, 8, 15, 64, 16, 51, 4, stoneTrim);
  stampBevelPlinth(g, 26, 16, 20, 58, 24, 46, 3, ovooStone);
  for (const [gx, gz] of [
    [22, 17],
    [62, 17],
    [22, 49],
    [62, 49],
  ]) {
    g.ellipsoid(gx, 18, gz, 2.0, 2.6, 2.0, turquoiseGem, MAT_GLOW);
  }

  /* 2. 八角雕花白桦主标柱与螺旋缠绕的长生天蓝红祈福彩帛（y = 24..106） */
  for (let y = 24; y <= 106; y += 1) {
    const r = y <= 30 ? 7.0 : 5.6 - ((y - 30) / 76) * 0.8;
    const bandMod = (y + Math.round(Math.sin(y * 0.2) * 2)) % 22;
    let cFn = birchPillar;
    if (bandMod <= 4) cFn = tengriSilk;
    else if (bandMod >= 11 && bandMod <= 14) cFn = madderSilk;
    g.ellipsoid(cx, y, cz, r, 1.1, r, cFn);
  }
  for (const hy of [30, 62, 96, 105]) {
    g.ellipsoid(cx, hy, cz, 6.8, 1.5, 6.8, gildedEagle, MAT_METAL);
  }

  /* 3. 左侧迎风飘扬的苍天蓝与茜草红双色祈福哈达风幡（drape + weldLatestDrape） */
  drape(
    g,
    5,
    54,
    (iu, iv) => {
      const v = iv / 54;
      return [
        clampIdx(cx - 6 - Math.round(Math.sin(v * Math.PI * 0.9) * 18), 6, 40),
        clampIdx(95 - iv, 26, 98),
        clampIdx(cz - 2 + iu + Math.round(Math.cos(v * Math.PI * 2) * 2), 10, 54),
      ];
    },
    (x, y, z) => (y <= 54 ? ochreSilk(x, y, z) : tengriSilk(x, y, z)),
    MAT_SOLID
  );
  weldLatestDrape(g, 5, 54, [1, 0, 0], madderSilk, MAT_SOLID);

  /* 4. 右侧横挑雕花雪松木臂与悬吊的那达慕开赛传令青铜锣（x = cx + 5..68, y = 64..92） */
  g.box(cx + 5, 88, cz - 2, 68, 92, cz + 2, cedarArm);
  strand(g, [[cx + 5, 76, cz], [56, 88, cz]], cedarArm, 1.8, MAT_SOLID);
  /* 两条实心皮绳将青铜圆锣悬吊于横臂下方（确保 6-邻接单连通） */
  g.box(54, 80, cz, 55, 88, cz, madderSilk);
  g.box(62, 80, cz, 63, 88, cz, madderSilk);
  for (let dy = -9; dy <= 9; dy += 1) {
    for (let dx = -9; dx <= 9; dx += 1) {
      const d = Math.hypot(dx, dy);
      if (d > 9.2) continue;
      const gCol = d <= 3.2 || d >= 7.5 ? gildedEagle : bronzeGong;
      g.box(58 + dx, 73 + dy, cz - 1, 58 + dx, 73 + dy, cz + 1, gCol, MAT_METAL);
    }
  }

  /* 5. 柱顶鎏金斗拱莲座、昂首展翅金苍鹰图腾与横贯前指的千里传令金箭（y = 106..139） */
  stampBevelPlinth(g, cx - 10, 106, cz - 10, cx + 10, 112, cz + 10, 2, cedarArm);
  /* 苍鹰胸腹、鹰首与发光绿松石鹰眼 */
  g.ellipsoid(cx, 120, cz + 1, 6.2, 8.5, 6.8, gildedEagle, MAT_METAL);
  strand(g, [[cx, 127, cz + 3], [cx, 132, cz + 7], [cx, 130, cz + 11]], gildedEagle, 3.4, MAT_METAL);
  g.set(cx - 3, 132, cz + 8, turquoiseGem(cx, 132, cz), MAT_GLOW);
  g.set(cx + 3, 132, cz + 8, turquoiseGem(cx, 132, cz), MAT_GLOW);

  /* 左右展翅高扬的双翼鎏金飞羽（x = 8..76, y = 118..139） */
  for (const s of [-1, 1]) {
    for (let i = 0; i <= 28; i += 1) {
      const u = i / 28;
      const wx = cx + s * (5 + i);
      const wyTop = 123 + Math.round(Math.sin(u * Math.PI * 0.82) * 15);
      const featherLen = Math.round(11 * (1 - u * 0.55));
      const wz = cz - Math.round(u * 6);
      g.box(wx, wyTop - featherLen, wz - 1, wx, wyTop, wz + 1, (i % 4 === 0) ? bronzeGong : gildedEagle, MAT_METAL);
    }
  }

  /* 鹰爪紧握指向正前方（+Z）的千里传令大金箭（y = 113, z = 8..58） */
  g.box(cx - 1, 112, 10, cx + 1, 114, 54, bronzeGong, MAT_METAL);
  for (let az = 52; az <= 59; az += 1) {
    const hw = Math.max(0, Math.floor((59 - az) * 0.7));
    g.box(cx - hw, 112, az, cx + hw, 114, az, gildedEagle, MAT_METAL);
  }
  g.box(cx - 3, 111, 10, cx + 3, 115, 17, madderSilk);

  return finalizeGroundedHandle(id, g, ctx);
}

/* ============================================================================
 * 第五组：十八骨骼可动四足自然物种 —— 双峰绒驼（体素步长 0.022 米）
 * ========================================================================== */

/**
 * 12. c4_sk_fauna_bactrian_wool_camel（双峰绒驼）
 * 严格保持朴素自然物种名与自然毛色（无任何奇幻甲胄发光物）：
 * 完整覆盖 quadruped 全部十八根强制解剖命名骨骼与五段动态剪辑（idle / walk / run / attack / graze），
 * 塑造标志性前后高耸双驼峰、深 U 形弯曲垂髯长颈、裂唇防沙驼吻与宽厚双趾戈壁肉垫。
 */
function buildBactrianWoolCamelV3(id, ctx) {
  const vs = 0.022;
  const { bone, complete } = rig(id, vs, 'quadruped', ctx);

  const camelWool = paint('fur', 0xa37548);
  const camelLight = paint('fur', 0xc29666);
  const camelRuff = paint('fur', 0x6b4628);
  const camelCream = paint('fur', 0xdec49e);
  const padHoof = paint('ashlar', 0x3b332d);

  const Y = 54;
  const Z = 22;

  bone('root', null, [0, 0, 0]);

  /* 1. 后臀骨盆与高耸饱满的后驼峰（pelvis, y = 54, z = -22） */
  bone('pelvis', 'root', [0, Y, -Z], [35, 49, 43], [17, 15, 21], (g, x, y, z) => {
    g.ellipsoid(x, y, z, 12.5, 12.8, 17.5, (u, v, w) =>
      v < y - 7 ? camelCream(u, v, w) : camelWool(u, v, w)
    );
    /* 后驼峰与峰顶深褐冬绒簇（局部 y + 10 .. y + 29） */
    g.ellipsoid(x, y + 16, z + 2, 7.8, 12.5, 9.5, (u, v, w) =>
      v > y + 22 ? camelRuff(u, v, w) : camelWool(u, v, w)
    );
    g.pruneFloatingVoxels({ policy: 'largest_component' });
  });

  /* 2. 宽厚胸腹躯干与高耸前驼峰（torso，与后驼峰形成鲜明双峰鞍谷！） */
  bone('torso', 'pelvis', [0, Y + 1, 8], [37, 53, 59], [18, 16, 28], (g, x, y, z) => {
    g.ellipsoid(x, y, z, 13.6, 14.2, 25.5, (u, v, w) => {
      if (v < y - 9) return camelCream(u, v, w);
      if (w > z + 15 && v < y + 4) return camelRuff(u, v, w);
      return camelWool(u, v, w);
    });
    /* 前驼峰（局部 z + 6，与 pelvis 的后驼峰隔开清晰鞍谷！） */
    g.ellipsoid(x, y + 18, z + 7, 8.2, 13.5, 10.2, (u, v, w) =>
      v > y + 24 ? camelRuff(u, v, w) : camelLight(u, v, w)
    );
    g.pruneFloatingVoxels({ policy: 'largest_component' });
  });

  /* 3. 双峰驼标志性深 U 形下弯再昂起的长颈与浓密颈下冬髯（neck_0） */
  const neckOrigin = [0, Y + 2, 29];
  const headOrigin = [0, Y + 24, 47];
  bone('neck_0', 'torso', neckOrigin, [29, 47, 37], [14, 16, 8], (g, x, y, z) => {
    strand(
      g,
      [
        [x, y + 2, z - 2],
        [x, y - 6, z + 7],
        [x, y + 5, z + 14],
        [x, y + 21, z + 18],
      ],
      camelWool,
      7.0
    );
    /* 颈腹垂挂的浓密深褐色防寒长绒髯 */
    strand(
      g,
      [
        [x, y - 9, z + 6],
        [x, y - 12, z + 11],
        [x, y + 2, z + 16],
      ],
      camelRuff,
      4.4
    );
    g.pruneFloatingVoxels({ policy: 'largest_component' });
  });

  /* 4. 昂首远眺的双峰驼头颅、防风沙眉骨、裂唇驼吻与头顶绒冠（head） */
  bone('head', 'neck_0', headOrigin, [25, 27, 39], [12, 11, 9], (g, x, y, z) => {
    g.ellipsoid(x, y, z + 3, 7.4, 7.6, 9.2, camelLight);
    g.ellipsoid(x, y + 6, z + 1, 5.2, 3.6, 5.4, camelRuff);
    /* 微拱驼鼻与上裂唇口鼻部 */
    strand(
      g,
      [
        [x, y + 1, z + 7],
        [x, y - 1, z + 15],
        [x, y - 3, z + 21],
      ],
      camelLight,
      4.8
    );
    g.clearBox(x, y - 7, z + 24, x, y - 3, z + 26);
    for (const s of [-1, 1]) {
      /* 突出防风沙眉弓与温和乌亮驼眼 */
      g.box(x + s * 6, y + 4, z + 5, x + s * 7, y + 5, z + 10, camelRuff);
      g.ellipsoid(x + s * 6, y + 2, z + 7, 1.5, 1.8, 2.2, 0x1e1612);
      g.set(x + s * 7, y + 3, z + 8, 0xffffff);
    }
    g.pruneFloatingVoxels({ policy: 'largest_component' });
  });

  /* 5. 可反刍咀嚼的驼下颌（jaw） */
  bone('jaw', 'head', [0, headOrigin[1] - 6, headOrigin[2] + 5], [19, 15, 27], [9, 7, 5], (g, x, y, z) => {
    strand(
      g,
      [
        [x, y + 1, z],
        [x, y - 1, z + 8],
        [x, y - 2, z + 15],
      ],
      camelCream,
      3.5
    );
    g.pruneFloatingVoxels({ policy: 'largest_component' });
  });

  /* 6. 毛茸圆润的左右双峰驼耳（ear_L, ear_R） */
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    bone('ear_' + side, 'head', [s * 6, headOrigin[1] + 5, headOrigin[2]], [15, 17, 15], [7, 4, 7], (g, x, y, z) => {
      strand(
        g,
        [
          [x, y, z],
          [x + s * 3, y + 6, z - 1],
        ],
        camelRuff,
        2.5
      );
      g.pruneFloatingVoxels({ policy: 'largest_component' });
    });
  }

  /* 7. 四肢长腿：上臂大腿披覆蓬松冬绒裤毛，下腿修长配膝部角质垫与宽大双趾肉垫脚掌（落于全局 y = 0） */
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    for (const front of [true, false]) {
      const prefix = 'leg_' + (front ? 'F' : 'B') + side;
      const hipX = s * 10;
      const hipZ = front ? 24 : -21;
      const kneeY = 27;
      const kneeZ = front ? hipZ - 1 : hipZ - 4;

      bone(
        prefix + '_upper',
        front ? 'torso' : 'pelvis',
        [hipX, Y - 3, hipZ],
        [23, 39, 25],
        [11, 29, 12],
        (g, x, y, z) => {
          /* 大腿与上臂厚实防寒绒毛簇 */
          g.ellipsoid(x, y - 5, z, 6.4, 9.5, 6.8, camelRuff);
          strand(
            g,
            [
              [x, y + 2, z],
              [x, y - 13, z + Math.round((kneeZ - hipZ) * 0.5)],
              [x, y - (Y - 3 - kneeY), z + (kneeZ - hipZ)],
            ],
            camelWool,
            4.2
          );
          g.pruneFloatingVoxels({ policy: 'largest_component' });
        }
      );

      bone(
        prefix + '_lower',
        prefix + '_upper',
        [hipX, kneeY, kneeZ],
        [21, 35, 25],
        [10, kneeY, 11],
        (g, x, y, z) => {
          const footZ = z + (front ? 1 : 3);
          /* 膝关节跪卧厚角质垫 */
          g.ellipsoid(x, y - 1, z + (front ? 3 : -2), 3.2, 3.2, 2.2, padHoof);
          strand(
            g,
            [
              [x, y + 2, z],
              [x, 12, footZ],
              [x, 4, footZ + 1],
            ],
            camelLight,
            3.0
          );
          /* 宽阔戈壁防陷双趾肉垫与前趾甲（局部 y = 0..4 -> 全局 y = 0） */
          for (let hy = 0; hy <= 3; hy += 1) {
            g.ellipsoid(x, hy, footZ + 2, 5.2 - hy * 0.3, 0.85, 5.8 - hy * 0.3, hy <= 1 ? padHoof : camelLight);
          }
          /* 前缘分趾裂槽与双蹄尖 */
          g.clearBox(x, 0, footZ + 6, x, 3, footZ + 8);
          g.box(x - 3, 0, footZ + 6, x - 1, 2, footZ + 7, padHoof);
          g.box(x + 1, 0, footZ + 6, x + 3, 2, footZ + 7, padHoof);
          g.pruneFloatingVoxels({ policy: 'largest_component' });
        }
      );
    }
  }

  /* 8. 三节自然下垂带绒穗的驼尾（tail_0, tail_1, tail_2） */
  bone('tail_0', 'pelvis', [0, Y + 4, -Z - 16], [15, 17, 19], [7, 10, 11], (g, x, y, z) => {
    strand(g, [[x, y, z + 2], [x, y - 6, z - 5]], camelWool, 2.6);
    g.pruneFloatingVoxels({ policy: 'largest_component' });
  });

  bone('tail_1', 'tail_0', [0, Y - 2, -Z - 21], [15, 21, 17], [7, 15, 9], (g, x, y, z) => {
    strand(g, [[x, y + 1, z + 1], [x, y - 11, z - 3]], camelWool, 2.5);
    g.pruneFloatingVoxels({ policy: 'largest_component' });
  });

  bone('tail_2', 'tail_1', [0, Y - 13, -Z - 24], [17, 21, 17], [8, 15, 9], (g, x, y, z) => {
    strand(g, [[x, y + 1, z + 1], [x, y - 11, z - 2]], camelRuff, 3.2);
    g.pruneFloatingVoxels({ policy: 'largest_component' });
  });

  return complete();
}

/* ============================================================================
 * 第六组：整包十二项第三代规格注册表与无缝升级适配器
 * ========================================================================== */

function makeGroundedBounds(span, vs) {
  const [w, h, d] = span.map((n) => +(n * vs).toFixed(5));
  return Object.freeze({
    min: Object.freeze({ x: +(-w / 2).toFixed(5), y: 0, z: +(-d / 2).toFixed(5) }),
    max: Object.freeze({ x: +(w / 2).toFixed(5), y: h, z: +(d / 2).toFixed(5) }),
  });
}

function makeBuildingBounds(span) {
  const [w, h, d] = span.map((n) => +(n * BLD_VS).toFixed(4));
  return Object.freeze({
    min: Object.freeze({ x: +(-w / 2).toFixed(4), y: BLD_ORIGIN_Y, z: +(-d / 2).toFixed(4) }),
    max: Object.freeze({ x: +(w / 2).toFixed(4), y: +(h + BLD_ORIGIN_Y).toFixed(4), z: +(d / 2).toFixed(4) }),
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

export const NAADAM_BAZAAR_V3_SPECS = Object.freeze({
  c4_sk_bld_caravan_camel_wool_exchange: {
    build: buildCaravanCamelWoolExchangeV3,
    vs: BLD_VS,
    isBuilding: true,
    doorW: +(36 * BLD_VS).toFixed(4),
    doorH: +(44 * BLD_VS).toFixed(4),
    span: [254, 213, 212],
  },
  c4_sk_prem_feltweaver_saddle_yurt_shop: {
    build: buildFeltweaverSaddleYurtShopV3,
    vs: BLD_VS,
    isBuilding: true,
    doorW: +(32 * BLD_VS).toFixed(4),
    doorH: +(42 * BLD_VS).toFixed(4),
    span: [216, 177, 176],
  },
  c4_sk_furn_argal_iron_tea_hearth_brazier: {
    build: buildArgalIronTeaHearthBrazierV3,
    vs: 0.016,
    span: [75, 58, 75],
  },
  c4_sk_furn_embroidered_felt_wall_divan: {
    build: buildEmbroideredFeltWallDivanV3,
    vs: 0.018,
    span: [105, 71, 42],
  },
  c4_sk_garment_wrestler_studded_zodog_vest: {
    build: buildWrestlerStuddedZodogVestV3,
    vs: 0.0082,
    span: [81, 84, 26],
  },
  c4_sk_garment_silver_turquoise_tengri_belt: {
    build: buildSilverTurquoiseTengriBeltV3,
    vs: 0.0072,
    span: [55, 65, 36],
  },
  c4_sk_wep_horn_sinew_steppe_composite_bow: {
    build: buildHornSinewSteppeCompositeBowV3,
    vs: 0.0082,
    span: [21, 137, 41],
  },
  c4_sk_inst_carved_stallion_morin_khuur: {
    build: buildCarvedStallionMorinKhuurV3,
    vs: 0.008,
    span: [55, 135, 28],
  },
  c4_sk_dish_salted_butter_millet_milk_tea_pot: {
    build: buildSaltedButterMilletMilkTeaPotV3,
    vs: 0.0058,
    span: [72, 63, 45],
  },
  c4_sk_dish_dried_curd_boortsog_wooden_platter: {
    build: buildDriedCurdBoortsogWoodenPlatterV3,
    vs: 0.0056,
    span: [71, 26, 71],
  },
  c4_sk_fauna_bactrian_wool_camel: {
    build: buildBactrianWoolCamelV3,
    vs: 0.022,
    span: [33, 92, 124],
  },
  c4_sk_quest_great_sky_eagle_relay_race: {
    build: buildGreatSkyEagleRelayPillarV3,
    vs: 0.0078,
    span: [67, 139, 50],
  },
});

export function upgradeNaadamBazaarEntry(entry) {
  if (!entry || entry.craftTier === MASTER) return entry;
  const spec = NAADAM_BAZAAR_V3_SPECS[entry.id];
  if (!spec) return entry;

  const bounds = spec.isBuilding
    ? makeBuildingBounds(spec.span)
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
    const xScale =
      (bounds.max.x - bounds.min.x) / Math.max(0.1, entry.bounds.max.x - entry.bounds.min.x);
    const zScale =
      (bounds.max.z - bounds.min.z) / Math.max(0.1, entry.bounds.max.z - entry.bounds.min.z);
    const portals = Object.freeze(
      buildingMeta.portals.map((p) =>
        Object.freeze({
          ...p,
          width: p.id.endsWith('_front') ? spec.doorW : p.width,
          height: p.id.endsWith('_front') ? spec.doorH : p.height,
          center: Object.freeze({
            ...p.center,
            x: +(p.center.x * xScale).toFixed(4),
            z: +(p.center.z * zScale).toFixed(4),
          }),
        })
      )
    );
    buildingMeta = Object.freeze({
      ...buildingMeta,
      stories: 2,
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
      })
    : undefined;

  const attachmentProfile = entry.attachmentProfile
    ? Object.freeze({
        ...entry.attachmentProfile,
        clearanceShapes: colliders,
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
    ...(buildingMeta ? { buildingMeta } : {}),
    ...(furnishingMeta ? { furnishingMeta } : {}),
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
