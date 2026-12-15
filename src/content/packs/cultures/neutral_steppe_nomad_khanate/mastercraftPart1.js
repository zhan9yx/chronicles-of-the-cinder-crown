/**
 * @file src/content/packs/cultures/neutral_steppe_nomad_khanate/mastercraftPart1.js
 * 草原游牧金帐汗国整包十二项微体素第三代精雕升级模块
 * 覆盖两座可步入双层汗帐与驿站建筑、两件毡毯矮案与猎鹰栖架家具、两套双通道染色骑射服饰、
 * 突厥错金狼首马刀、白桦马首双弦托布秀尔琴、两道单批次草原御宴菜肴、苍狼金牌圣物及十八骨骼草原野骏马。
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
import { parseDyeHex, scaleRgbHex } from './steppeVoxelEngine.js';

const BLD_VS = 0.055;
const BLD_GRADE = 40;
const BLD_ORIGIN_Y = -2.2;

const MAT_SOLID = 1;
const MAT_METAL = 'steppe_forged_metal';
const MAT_GLOW = 'steppe_hearth_glow';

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

/* 逐层回转堆叠体素器皿辅助函数，完全基于阶梯椭球切片而不调用任何平滑原语 */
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

/* 挖空器皿内腔以塑造真实碗盘杯壶容积 */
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

function steppeStoneCourse(baseHex) {
  const a0 = paint('ashlar', baseHex);
  const a1 = paint('ashlar', shadeColorHex(baseHex, 0.93));
  return (x, y, z) => (blockBand22(x, y, z) ? a0(x, y, z) : a1(x, y, z));
}

function steppeDressedMasonry(loHex, hiHex) {
  const lo = steppeStoneCourse(loHex);
  const hi = steppeStoneCourse(hiHex);
  return (x, y, z) => ((Math.floor(y / 20) & 1) ? hi(x, y, z) : lo(x, y, z));
}

function steppeTimberGrain(baseHex) {
  const t0 = paint('timber', baseHex);
  const t1 = paint('timber', shadeColorHex(baseHex, 0.92));
  return (x, y, z) => (blockBand22(x, y, z) ? t0(x, y, z) : t1(x, y, z));
}

function steppeFeltWeave(creamHex, warmHex) {
  const p0 = paint('plaster', creamHex);
  const p1 = paint('plaster', warmHex);
  return (x, y, z) => (blockBand22(x, y, z) ? p1(x, y, z) : p0(x, y, z));
}

function steppeChasedMetal(baseHex) {
  const m0 = paint('metal', baseHex);
  const m1 = paint('tile', shadeColorHex(baseHex, 0.87));
  return (x, y, z) => ((((x >> 2) + (y >> 2) + (z >> 2)) & 1) ? m0(x, y, z) : m1(x, y, z));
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

function sculptSteppeSubmergedFoundation(g, { x0, x1, z0, z1, topY = 39 }) {
  const baseStone = steppeDressedMasonry(0x5d5245, 0x766857);
  const trimStone = steppeStoneCourse(0x8a7b68);
  const tieCedar = steppeTimberGrain(0x573a24);
  const steppeMoss = paint('thatch', 0x626e44);

  g.box(x0 + 3, 0, z0 + 3, x1 - 3, topY - 4, z1 - 3, baseStone);
  g.box(x0, topY - 5, z0, x1, topY, z1, trimStone);
  if (x1 - x0 > 44 && z1 - z0 > 44) {
    g.clearBox(x0 + 14, 6, z0 + 14, x1 - 14, topY - 8, z1 - 14);
  }
  /* 四隅与中段嵌入式落叶松抗冻木筋护坡墩 */
  for (const bx of [x0, Math.floor((x0 + x1) / 2) - 4, x1 - 7]) {
    const cx0 = clampIdx(bx, 0, g.dimX - 8);
    g.box(cx0, 0, z0, cx0 + 7, Math.min(topY - 1, 28), z1, tieCedar);
  }
  for (const bz of [z0, Math.floor((z0 + z1) / 2) - 4, z1 - 7]) {
    const cz0 = clampIdx(bz, 0, g.dimZ - 8);
    g.box(x0, 0, cz0, x1, Math.min(topY - 1, 28), cz0 + 7, tieCedar);
  }
  for (let k = 0; k < 6; k += 1) {
    const mx = x0 + 10 + Math.floor(((x1 - x0 - 26) * k) / 5);
    g.box(mx, topY - 7, z1 - 2, mx + 6, topY - 5, z1, steppeMoss);
    g.box(mx, topY - 7, z0, mx + 6, topY - 5, z0 + 2, steppeMoss);
  }
}

function finalizeSteppeBuildingHandle(id, g, ctx, extra) {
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
 * 第一组：两座草原游牧汗国可步入双层建筑（体素步长 0.055 米，地基下沉 -2.20 米）
 * ========================================================================== */

/**
 * 1. c3_sk_bld_golden_horn_council_pavilion（金帐白桦木廊议事大毡殿）
 * 双层可步入忽里勒台金帐议事大殿：下部为白桦哈那菱格骨架构筑的厚毡殿身与四柱迎宾木廊，
 * 二层为长老星象与金牌盟约回廊，顶部承托双层八角金帐大穹顶、陶诺天窗轮与鎏金双牛角日轮冠顶。
 */
function buildGoldenHornCouncilPavilionV3(id, ctx) {
  const W = 220;
  const H = 214;
  const D = 186;
  const a = 22;
  const b = 196;
  const c = 18;
  const d = 156;
  const mid = Math.floor((a + b) / 2); // 109
  const grade = BLD_GRADE; // 40 -> 40 * 0.055 = 2.20m
  const treads = 18;
  const rise = 3;
  const run = 5;
  const floor = grade - 1 + treads * rise; // 93
  const plate = 144;

  const g = grid(W, H, D, BLD_VS);
  const feltWall = steppeFeltWeave(0xe6ddd0, 0xd4c6b2);
  const feltUpper = steppeFeltWeave(0xefe7db, 0xdccfbc);
  const birchCarved = steppeTimberGrain(0xc7b193);
  const cedarDark = steppeTimberGrain(0x593b24);
  const cedarWarm = steppeTimberGrain(0x7c5334);
  const stonePlinth = steppeDressedMasonry(0x6e6152, 0x887966);
  const madderCloth = paint('silk', 0x943228);
  const safflowerCloth = paint('silk', 0xba4e35);
  const ochreTrim = paint('silk', 0xc9933b);
  const indigoCarpet = paint('silk', 0x294466);
  const gildedGold = steppeChasedMetal(0xd8a848);
  const agedBronze = steppeChasedMetal(0x9e763c);
  const turquoiseGem = paint('glaze', 0x38968f);
  const hearthEmber = paint('glaze', 0xff9e3d);
  const roofFelt = steppeFeltWeave(0xd9cebe, 0xc2b39f);

  /* 1. 地下 -2.20 米防冻毛石与落叶松木筋台基，以及通向正南迎宾门廊的石阶 */
  sculptSteppeSubmergedFoundation(g, {
    x0: 8,
    x1: W - 9,
    z0: 6,
    z1: D - 5,
    topY: 39,
  });
  g.box(a - 4, 36, c - 4, b + 4, 39, d + 20, cedarWarm);
  /* 门廊外侧宽阔迎宾踏步（位于 d + 5 之外，确保门槛区平整通畅） */
  for (let st = 0; st < 4; st += 1) {
    g.box(mid - 34 - st * 2, 30 + st * 2, d + 16 + st * 2, mid + 34 + st * 2, 39 - st * 2, d + 23, stonePlinth);
  }

  /* 2. 双层五格厚外墙与外立面哈那菱格木骨、茜草红毡腰线 */
  g.box(a, 40, c, b, floor, d, feltWall);
  g.box(a, floor + 1, c, b, plate + 1, d, feltUpper);
  g.clearBox(a + 5, 40, c + 5, b - 5, plate + 1, d - 5);

  /* 四角重型包铜白桦转角柱与勒脚石裙 */
  g.box(a - 1, 40, c - 1, b + 1, 46, d + 1, stonePlinth);
  g.clearBox(a + 5, 40, c + 5, b - 5, 46, d - 5);
  for (const qx of [a - 2, b - 4]) {
    for (const qz of [c - 2, d - 4]) {
      g.box(qx, 40, qz, qx + 6, plate + 2, qz + 6, cedarDark);
      for (const bandY of [56, 76, 94, 114, 134]) {
        g.box(qx - 1, bandY, qz - 1, qx + 7, bandY + 2, qz + 7, gildedGold, MAT_METAL);
      }
    }
  }

  /* 一层与二层之间的挑出雕花白桦腰檐、茜草红织锦横带与金色云纹浮雕框 */
  g.box(a - 3, floor - 2, c - 3, b + 3, floor + 2, d + 3, cedarDark);
  g.clearBox(a + 5, floor - 2, c + 5, b - 5, floor + 2, d - 5);
  g.box(a - 2, floor + 3, c - 2, b + 2, floor + 7, d + 2, madderCloth);
  g.clearBox(a + 5, floor + 3, c + 5, b - 5, floor + 7, d - 5);
  g.box(a - 2, plate - 5, c - 2, b + 2, plate - 2, d + 2, ochreTrim);
  g.clearBox(a + 5, plate - 5, c + 5, b - 5, plate - 2, d - 5);

  /* 东西两侧与北侧外墙的草原哈那斜交木格浮雕肋条 */
  for (let x = a + 10; x <= b - 12; x += 14) {
    g.box(x, 46, c - 1, x + 2, plate - 6, c, birchCarved);
    if (Math.abs(x - mid) > 26) {
      g.box(x, 46, d, x + 2, plate - 6, d + 1, birchCarved);
    }
    relief(g, x + 3, 98, c - 1, 8, 12, gildedGold);
  }
  for (let z = c + 12; z <= d - 14; z += 14) {
    g.box(a - 1, 46, z, a, plate - 6, z + 2, birchCarved);
    g.box(b, 46, z, b + 1, plate - 6, z + 2, birchCarved);
    relief(g, a - 1, 54, z + 3, 1, 16, ochreTrim);
    relief(g, b, 54, z + 3, 1, 16, ochreTrim);
  }

  /* 3. 采光拱窗（东西北三面及正南二层高窗） */
  for (const wx of [a + 32, b - 32]) {
    windowBay(g, wx, 54, c, cedarDark, madderCloth, -1);
    windowBay(g, wx, 108, c, cedarDark, ochreTrim, -1);
    windowBay(g, wx, 54, d, cedarDark, madderCloth, 1);
    windowBay(g, wx, 108, d, cedarDark, ochreTrim, 1);
  }
  windowBay(g, mid, 108, c, cedarDark, gildedGold, -1);
  for (const wz of [c + 36, d - 36]) {
    windowBay(g, a, 54, wz, cedarDark, madderCloth, -1);
    windowBay(g, a, 108, wz, cedarDark, ochreTrim, -1);
    windowBay(g, b, 54, wz, cedarDark, madderCloth, 1);
    windowBay(g, b, 108, wz, cedarDark, ochreTrim, 1);
  }

  /* 4. 二层楼板与西侧十八级白桦直跑楼梯间 */
  const stair = { x: a + 8, z: d - 22, width: 20, treads, rise, run };
  const stairZMin = stair.z - treads * run - 4; // 134 - 90 - 4 = 40
  g.box(a + 5, floor - 1, c + 5, b - 5, floor, d - 5, cedarWarm);
  /* 挖开楼梯井口并保留超过八成八的完整二层漫步楼板 */
  g.clearBox(stair.x, floor - 1, stairZMin, stair.x + stair.width - 1, floor, stair.z + 1);

  /* 楼梯斜梁、十八级实心白桦踏步与二层井口护栏 */
  for (let i = 0; i < treads; i += 1) {
    const ty = grade - 1 + (i + 1) * rise;
    const tz = stair.z - i * run - 2;
    const supportBottom = Math.max(grade, ty - 7);
    g.box(stair.x, supportBottom, tz - 2, stair.x + stair.width - 1, ty, tz + 2, birchCarved);
    g.box(stair.x, supportBottom - 1, tz - 2, stair.x + 1, ty + 6, tz + 2, cedarDark);
    g.box(stair.x + stair.width - 2, supportBottom - 1, tz - 2, stair.x + stair.width - 1, ty + 6, tz + 2, cedarDark);
  }
  /* 二层楼梯井东侧与北侧雕花木栏杆（避开楼梯净空投影） */
  g.box(stair.x + stair.width, floor + 1, stairZMin - 2, stair.x + stair.width + 1, floor + 14, stair.z + 2, cedarDark);
  g.box(stair.x - 1, floor + 1, stairZMin - 3, stair.x + stair.width + 1, floor + 14, stairZMin - 2, cedarDark);

  /* 5. 一层与二层金帐室内陈设（避开大门通道与楼梯净空） */
  /* 一层中轴茜草红与靛蓝几何羊毛御道地毯 */
  g.box(mid - 20, 39, c + 12, mid + 20, 39, d - 8, (x, y, z) => ((((x >> 4) + (z >> 4)) & 1) ? madderCloth(x, y, z) : safflowerCloth(x, y, z)));
  g.box(mid - 14, 39, c + 18, mid + 14, 39, d - 14, (x, y, z) => ((((x >> 3) + (z >> 4)) & 1) ? ochreTrim(x, y, z) : madderCloth(x, y, z)));
  g.box(mid - 9, 39, c + 24, mid + 9, 39, d - 20, (x, y, z) => (((z >> 4) & 1) ? indigoCarpet(x, y, z) : ochreTrim(x, y, z)));

  /* 北侧大汗金角宝座高台、狼皮靠背与左右金狼苏鲁锭军旗柱 */
  g.box(mid - 26, 40, c + 8, mid + 26, 44, c + 28, cedarDark);
  g.box(mid - 22, 44, c + 10, mid + 22, 46, c + 25, madderCloth);
  g.box(mid - 12, 47, c + 11, mid + 12, 53, c + 21, birchCarved);
  g.box(mid - 13, 47, c + 10, mid + 13, 68, c + 13, cedarDark);
  g.box(mid - 10, 52, c + 13, mid + 10, 65, c + 14, safflowerCloth);
  strand(g, [[mid - 11, 68, c + 11], [mid - 16, 75, c + 12], [mid - 14, 81, c + 14]], gildedGold, 1.5, MAT_METAL);
  strand(g, [[mid + 11, 68, c + 11], [mid + 16, 75, c + 12], [mid + 14, 81, c + 14]], gildedGold, 1.5, MAT_METAL);
  for (const sx of [-22, 22]) {
    g.box(mid + sx - 1, 45, c + 12, mid + sx + 1, 82, c + 14, birchCarved);
    g.ellipsoid(mid + sx, 84, c + 13, 3, 4, 3, gildedGold, MAT_METAL);
    drape(
      g,
      4,
      18,
      (iu, iv) => [mid + sx + (sx < 0 ? iu : -iu), 78 - iv, c + 14 + Math.round(Math.sin(iv * 0.3) * 1.2)],
      madderCloth,
      MAT_SOLID
    );
    weldLatestDrape(g, 4, 18, [0, 0, -1], ochreTrim, MAT_SOLID);
  }

  /* 一层殿心锻铜圣火火塘（四柱直连二层楼板承重梁）与东侧两席忽里勒台矮脚宴案 */
  g.box(mid - 9, 40, 82, mid + 9, 44, 100, stonePlinth);
  g.box(mid - 7, 44, 84, mid + 7, 48, 98, agedBronze, MAT_METAL);
  g.box(mid - 5, 48, 86, mid + 5, 50, 96, hearthEmber, MAT_GLOW);
  for (const [px, pz] of [
    [mid - 28, 56],
    [mid + 28, 56],
    [mid - 28, 114],
    [mid + 28, 114],
  ]) {
    g.box(px - 2, 40, pz - 2, px + 2, floor - 1, pz + 2, cedarDark);
    g.box(px - 3, 86, pz - 3, px + 3, floor - 1, pz + 3, birchCarved);
  }
  for (const tz of [64, 104]) {
    g.box(mid + 38, 40, tz - 10, mid + 66, 40, tz + 10, madderCloth);
    g.box(mid + 42, 41, tz - 7, mid + 62, 48, tz + 7, birchCarved);
    g.box(mid + 50, 49, tz - 2, mid + 54, 54, tz + 2, gildedGold, MAT_METAL);
  }

  /* 二层星图盟约长老厅：中轴金狼舆图沙盘案、东西两侧桦木经卷箱与铜灯台 */
  g.box(mid - 14, floor + 1, 74, mid + 14, floor + 12, 98, cedarDark);
  g.box(mid - 12, floor + 12, 76, mid + 12, floor + 13, 96, turquoiseGem, MAT_GLOW);
  for (const cxBox of [mid + 34, mid + 56]) {
    g.box(cxBox - 6, floor + 1, c + 12, cxBox + 6, floor + 11, c + 22, cedarWarm);
    g.box(cxBox - 6, floor + 10, c + 12, cxBox + 6, floor + 12, c + 22, gildedGold, MAT_METAL);
  }
  for (const [lx, lz] of [
    [mid - 24, c + 18],
    [mid + 24, c + 18],
    [mid + 24, d - 18],
  ]) {
    g.box(lx - 1, floor + 1, lz - 1, lx + 1, floor + 18, lz + 1, agedBronze, MAT_METAL);
    g.ellipsoid(lx, floor + 20, lz, 3, 3, 3, hearthEmber, MAT_GLOW);
  }

  /* 6. 正南四柱白桦金顶迎宾华盖门廊（高度在 y = 86..104，完全避开门洞净空 y = 40..81） */
  for (const px of [mid - 32, mid - 20, mid + 20, mid + 32]) {
    const pz = Math.abs(px - mid) > 26 ? d + 15 : d + 8;
    g.box(px - 2, 40, pz - 2, px + 2, 88, pz + 2, cedarDark);
    g.box(px - 3, 40, pz - 3, px + 3, 45, pz + 3, stonePlinth);
    g.box(px - 3, 84, pz - 3, px + 3, 88, pz + 3, gildedGold, MAT_METAL);
  }
  g.box(mid - 36, 88, d, mid + 36, 93, d + 18, cedarDark);
  for (let ry = 0; ry <= 9; ry += 1) {
    g.box(mid - 38 + ry * 2, 93 + ry, d - 1, mid + 38 - ry * 2, 94 + ry, d + 19 - ry, madderCloth);
  }
  g.box(mid - 14, 96, d + 17, mid + 14, 106, d + 19, gildedGold, MAT_METAL);
  g.ellipsoid(mid, 102, d + 19, 4, 4, 2, turquoiseGem, MAT_GLOW);

  /* 正门两侧垂挂的金帐汗旗挂毯 */
  for (const s of [-1, 1]) {
    const bx = mid + s * 25;
    drape(
      g,
      6,
      30,
      (iu, iv) => [bx + s * iu, 84 - iv, d + 2 + Math.round(Math.sin((iv / 30) * Math.PI) * 1.4)],
      (x, y, z) => (y % 7 < 2 ? ochreTrim(x, y, z) : madderCloth(x, y, z)),
      MAT_SOLID
    );
    weldLatestDrape(g, 6, 30, [0, 0, -1], cedarDark, MAT_SOLID);
  }

  /* 7. 严密锁合主殿四坡厚毡挑檐屋盖，并在中央升起双层八角金帐大穹顶、陶诺天窗与鎏金双牛角图腾 */
  lockRoof(g, {
    x0: a,
    x1: b,
    z0: c,
    z1: d,
    plate,
    rise: 16,
    hip: true,
    kick: 4,
    sag: 1,
    cover: roofFelt,
    wall: feltUpper,
    over: 8,
  });

  /* 中央金帐鼓座、辐射乌尼木椽、陶诺日轮天窗与高耸双牛角日轮冠顶 */
  const domeCz = Math.floor((c + d) / 2); // 87
  for (let dy = 0; dy <= 34; dy += 1) {
    const t = Math.floor(dy / 2) / 17;
    const rad = Math.round(50 * (1 - Math.pow(t, 1.35) * 0.68));
    const y = plate + 12 + dy;
    for (let dz = -rad; dz <= rad; dz += 1) {
      for (let dx = -rad; dx <= rad; dx += 1) {
        const octDist = Math.max(Math.abs(dx), Math.abs(dz), (Math.abs(dx) + Math.abs(dz)) * 0.7071);
        if (octDist > rad) continue;
        const onRib = Math.abs(dx) <= 2 || Math.abs(dz) <= 2 || Math.abs(Math.abs(dx) - Math.abs(dz)) <= 2;
        const onBand = dy <= 3 || (dy >= 15 && dy <= 18) || dy >= 31;
        const col = onBand
          ? gildedGold
          : onRib
            ? ochreTrim
            : dy < 16
              ? roofFelt
              : madderCloth;
        const mat = onBand ? MAT_METAL : MAT_SOLID;
        g.set(mid + dx, y, domeCz + dz, col(mid + dx, y, domeCz + dz), mat);
      }
    }
  }
  /* 陶诺天窗宝顶基座与左右昂扬弯曲的鎏金双牛角日轮圣徽 */
  const crownBaseY = plate + 46; // 190
  stampBevelPlinth(g, mid - 16, crownBaseY - 2, domeCz - 16, mid + 16, crownBaseY + 3, domeCz + 16, 4, gildedGold, MAT_METAL);
  g.ellipsoid(mid, crownBaseY + 8, domeCz, 6, 7, 6, gildedGold, MAT_METAL);
  g.ellipsoid(mid, crownBaseY + 15, domeCz, 4, 5, 4, turquoiseGem, MAT_GLOW);
  for (const s of [-1, 1]) {
    strand(
      g,
      [
        [mid + s * 5, crownBaseY + 5, domeCz],
        [mid + s * 15, crownBaseY + 9, domeCz],
        [mid + s * 22, crownBaseY + 16, domeCz],
        [mid + s * 19, crownBaseY + 22, domeCz],
      ],
      gildedGold,
      2.6,
      MAT_METAL
    );
  }

  /* 8. 最后统一清理正南双扇可步入大门净空与十八级楼梯头顶两米净空 */
  const doorClearW = +(32 * BLD_VS).toFixed(4); // 1.76m >= 1.60m
  const doorClearH = +(42 * BLD_VS).toFixed(4); // 2.31m >= 2.25m
  const doorHalf = 16;
  g.box(mid - doorHalf - 4, grade - 2, d - 7, mid + doorHalf + 4, grade - 1, d + 5, stonePlinth);
  g.clearBox(mid - doorHalf, grade, d - 7, mid + doorHalf, grade + 41, d + 4);
  /* 门框包铜雕花门楣 */
  g.box(mid - doorHalf - 3, grade, d - 5, mid - doorHalf - 1, grade + 43, d + 2, cedarDark);
  g.box(mid + doorHalf + 1, grade, d - 5, mid + doorHalf + 3, grade + 43, d + 2, cedarDark);
  g.box(mid - doorHalf - 3, grade + 42, d - 5, mid + doorHalf + 3, grade + 45, d + 2, gildedGold, MAT_METAL);

  const headCells = Math.ceil(2 / BLD_VS); // 37
  for (let i = 0; i < treads; i += 1) {
    const ty = grade - 1 + (i + 1) * rise;
    const tz = stair.z - i * run - 2;
    g.clearBox(stair.x + 1, ty + 1, tz - 1, stair.x + stair.width - 2, ty + headCells, tz + 1);
  }

  const interiorMeta = {
    floors: [0, +(treads * rise * BLD_VS).toFixed(4)],
    storyHeightsMeters: [+((floor - grade - 5) * BLD_VS).toFixed(4), +((plate - floor - 1) * BLD_VS).toFixed(4)],
    doorBaseY: 0,
    doorClearanceMeters: { width: doorClearW, height: doorClearH },
    plan: { a, b, c, d, grade, mid, plate },
    stairwell: stair,
    rooms: [
      { id: 'kurultai_throne_hearth_hall', floor: 0, usage: 'council_hall' },
      { id: 'elder_starchart_paiza_gallery', floor: 1, usage: 'upper_archive' },
    ],
    furnitureZones: [
      { id: 'khan_golden_horn_dais', floor: 0 },
      { id: 'central_sacred_brazier', floor: 0 },
      { id: 'kurultai_feast_tables', floor: 0 },
      { id: 'steppe_atlas_sandtable', floor: 1 },
    ],
  };

  return finalizeSteppeBuildingHandle(id, g, ctx, { interiorMeta });
}

/**
 * 2. c3_sk_bld_falconer_relay_horse_station（草原海东青驿马换乘大棚）
 * 不对称L翼原木毛石混筑双层驿站：西侧主体为双层急递公廨与驿卒宿阁，西北角拔起海东青驯鹰瞭望塔台；
 * 东侧延伸带坡顶的栓马换乘长廊、三间干草饮水马厩栏位与鞍具挂架，体量与顶点数和金帐大殿拉开显著差异。
 */
function buildFalconerRelayHorseStationV3(id, ctx) {
  const W = 254;
  const H = 182;
  const D = 162;
  const a = 18;
  const b = 172; // (172 - 18 - 9) * 0.055 = 7.975m >= 7.5m
  const c = 18;
  const d = 138; // (138 - 18 - 9) * 0.055 = 6.105m >= 6.0m
  const mid = Math.floor((a + b) / 2); // 95
  const grade = BLD_GRADE; // 40
  const treads = 18;
  const rise = 3;
  const run = 5;
  const floor = grade - 1 + treads * rise; // 93
  const plate = 142;

  const g = grid(W, H, D, BLD_VS);
  const fieldStone = steppeDressedMasonry(0x5a5044, 0x786b5a);
  const quoinStone = steppeStoneCourse(0x8e7f6b);
  const larchLog = steppeTimberGrain(0x6e4a2e);
  const cedarDark = steppeTimberGrain(0x4c321e);
  const birchPlank = steppeTimberGrain(0xc4ae90);
  const shingleRoof = steppeDressedMasonry(0x4d3c2e, 0x69513c);
  const stallRoof = steppeTimberGrain(0x805a39);
  const feltCurtain = paint('silk', 0x99382b);
  const ochreBanner = paint('silk', 0xc9923b);
  const hayGold = paint('thatch', 0xd6aa4b);
  const waterTrough = paint('glaze', 0x4b93ad);
  const forgedIron = steppeChasedMetal(0x4b525c);
  const brassTrim = steppeChasedMetal(0xb58942);
  const lanternGlow = paint('glaze', 0xffa947);

  /* 1. 连通主楼与东翼马厩长廊的 -2.20 米毛石原木台基 */
  sculptSteppeSubmergedFoundation(g, {
    x0: 8,
    x1: W - 8,
    z0: 8,
    z1: D - 8,
    topY: 39,
  });
  g.box(a - 3, 36, c - 3, W - 10, 39, d + 12, fieldStone);
  g.box(a + 4, 38, c + 4, b - 4, 39, d - 4, birchPlank);

  /* 2. 主驿站双层五格厚墙体：一层毛石砌筑配原木扶壁，二层落叶松井干式原木叠梁墙 */
  g.box(a, 40, c, b, floor, d, fieldStone);
  g.box(a, floor + 1, c, b, plate + 1, d, larchLog);
  g.clearBox(a + 5, 40, c + 5, b - 5, plate + 1, d - 5);

  /* 井干式转角交错榫头与立面木柱 */
  for (const qx of [a - 3, b - 4]) {
    for (const qz of [c - 3, d - 4]) {
      g.box(qx, 40, qz, qx + 7, floor, qz + 7, quoinStone);
      for (let y = floor + 1; y <= plate + 1; y += 4) {
        const jut = (Math.floor(y / 4) & 1) * 2;
        g.box(qx - jut, y, qz, qx + 7 + jut, y + 2, qz + 7, cedarDark);
      }
    }
  }
  for (let x = a + 22; x <= b - 24; x += 26) {
    if (Math.abs(x - mid) > 22) {
      g.box(x, 40, d, x + 3, plate, d + 2, cedarDark);
    }
    g.box(x, 40, c - 2, x + 3, plate, c, cedarDark);
  }
  g.box(a - 2, floor - 2, c - 2, b + 2, floor + 2, d + 2, cedarDark);
  g.clearBox(a + 5, floor - 2, c + 5, b - 5, floor + 2, d - 5);

  /* 主驿站采光木百叶窗 */
  for (const wx of [a + 30, b - 34]) {
    windowBay(g, wx, 54, c, cedarDark, ochreBanner, -1);
    windowBay(g, wx, 108, c, cedarDark, feltCurtain, -1);
    windowBay(g, wx, 108, d, cedarDark, feltCurtain, 1);
  }
  windowBay(g, a + 30, 54, d, cedarDark, ochreBanner, 1);
  for (const wz of [c + 34, d - 34]) {
    windowBay(g, a, 54, wz, cedarDark, ochreBanner, -1);
    windowBay(g, a, 108, wz, cedarDark, feltCurtain, -1);
  }

  /* 3. 二层原木楼板与东侧内壁十八级直跑木梯 */
  const stair = { x: b - 28, z: d - 18, width: 20, treads, rise, run }; // x = 144..163, z = 26..120
  const stairZMin = stair.z - treads * run - 4; // 26
  g.box(a + 5, floor - 1, c + 5, b - 5, floor, d - 5, birchPlank);
  g.clearBox(stair.x, floor - 1, stairZMin, stair.x + stair.width - 1, floor, stair.z + 1);

  for (let i = 0; i < treads; i += 1) {
    const ty = grade - 1 + (i + 1) * rise;
    const tz = stair.z - i * run - 2;
    const supY = Math.max(grade, ty - 7);
    g.box(stair.x, supY, tz - 2, stair.x + stair.width - 1, ty, tz + 2, larchLog);
    g.box(stair.x, supY - 1, tz - 2, stair.x + 1, ty + 5, tz + 2, cedarDark);
  }
  /* 二层楼梯井西侧木护栏 */
  g.box(stair.x - 2, floor + 1, stairZMin, stair.x - 1, floor + 13, stair.z + 1, cedarDark);

  /* 4. 驿站一层与二层室内生活与急递陈设 */
  /* 一层西侧驿道文书签押柜台、墙面马鞍架与北侧铁茶炉壁炉（烟囱直通屋顶） */
  g.box(a + 12, 40, 56, a + 44, 52, 66, larchLog);
  g.box(a + 11, 52, 55, a + 45, 54, 67, birchPlank);
  g.box(a + 10, 40, 88, a + 24, 56, 114, cedarDark);
  g.box(a + 12, 56, 92, a + 22, 62, 110, feltCurtain);
  /* 北壁石砌壁炉与贯通二层至屋顶的石烟囱井（避开楼梯） */
  g.box(mid - 14, 40, c + 5, mid + 14, 174, c + 17, fieldStone);
  g.clearBox(mid - 8, 42, c + 10, mid + 8, 56, c + 18);
  g.box(mid - 6, 41, c + 10, mid + 6, 44, c + 15, lanternGlow, MAT_GLOW);
  g.box(mid - 16, 172, c + 3, mid + 16, 176, c + 19, quoinStone);

  /* 二层驿卒毛毡通铺、驯鹰皮护手箱与信号灯案 */
  for (const bz of [44, 88]) {
    g.box(a + 10, floor + 1, bz - 10, a + 42, floor + 8, bz + 10, cedarDark);
    g.box(a + 11, floor + 8, bz - 9, a + 41, floor + 11, bz + 9, feltCurtain);
    g.box(a + 11, floor + 11, bz - 8, a + 19, floor + 13, bz + 8, birchPlank);
  }
  g.box(mid - 12, floor + 1, 76, mid + 16, floor + 12, 96, larchLog);
  g.box(mid - 2, floor + 13, 83, mid + 4, floor + 18, 89, brassTrim, MAT_METAL);

  /* 5. 主楼双坡木瓦屋顶（lockRoof 严密封檐） */
  lockRoof(g, {
    x0: a,
    x1: b,
    z0: c,
    z1: d,
    plate,
    rise: 22,
    hip: false,
    kick: 4,
    sag: 2,
    cover: shingleRoof,
    wall: larchLog,
    over: 7,
  });

  /* 6. 西北角拔起的海东青二层驯鹰瞭望木塔与悬挑栖鹰架（y = 136..179） */
  const tx0 = a + 4;
  const tx1 = a + 46;
  const tz0 = c + 4;
  const tz1 = c + 46;
  g.box(tx0, plate - 4, tz0, tx1, 158, tz1, larchLog);
  g.clearBox(tx0 + 4, plate + 4, tz0 + 4, tx1 - 4, 158, tz1 - 4);
  for (const px of [tx0, tx1 - 3]) {
    for (const pz of [tz0, tz1 - 3]) {
      g.box(px, 156, pz, px + 3, 170, pz + 3, cedarDark);
    }
  }
  /* 塔顶四坡小木檐与外挑海东青栖木横杠、驿道风向旗 */
  for (let ry = 0; ry <= 9; ry += 1) {
    g.box(tx0 - 4 + ry * 2, 170 + ry, tz0 - 4 + ry * 2, tx1 + 4 - ry * 2, 171 + ry, tz1 + 4 - ry * 2, shingleRoof);
  }
  g.box(tx0 - 12, 160, tz0 + 18, tx0, 163, tz0 + 22, birchPlank);
  g.box(tx0 - 13, 160, tz0 + 14, tx0 - 10, 165, tz0 + 26, brassTrim, MAT_METAL);
  g.ellipsoid(tx1 + 2, 164, tz1 - 4, 3, 4, 3, lanternGlow, MAT_GLOW);
  g.box(tx1, 163, tz1 - 5, tx1 + 3, 165, tz1 - 3, forgedIron, MAT_METAL);

  /* 7. 东翼三开间原木坡顶换乘马厩长廊（x = b + 1 .. 242, z = 24 .. 134） */
  const sx0 = b + 1;
  const sx1 = 242;
  const sz0 = 24;
  const sz1 = 134;
  /* 马厩后墙、分栏矮隔墙、干草饲槽与清泉饮水槽 */
  g.box(sx0, 40, sz0, sx1, 82, sz0 + 3, fieldStone);
  for (const postX of [sx0 + 22, sx0 + 46, sx1 - 3]) {
    for (const postZ of [sz0, 60, 96, sz1 - 3]) {
      g.box(postX, 40, postZ, postX + 3, 84, postZ + 3, cedarDark);
    }
  }
  for (const divZ of [60, 96]) {
    g.box(sx0, 40, divZ, sx1 - 12, 58, divZ + 2, larchLog);
  }
  /* 饲草木槽与满载金黄牧草、饮马石槽 */
  g.box(sx0 + 4, 40, sz0 + 5, sx0 + 16, 50, sz1 - 14, cedarDark);
  g.box(sx0 + 6, 48, sz0 + 7, sx0 + 14, 53, 92, hayGold);
  g.box(sx0 + 6, 47, 100, sx0 + 14, 50, sz1 - 16, waterTrough);
  /* 栓马横杆与防风红色毡帘 */
  g.box(sx1 - 3, 54, sz0 + 3, sx1 - 1, 56, sz1 - 3, birchPlank);
  drape(
    g,
    10,
    22,
    (iu, iv) => [sx1 - 1, 84 - iv, sz0 + 8 + iu * 2 + Math.round(Math.sin(iv * 0.25))],
    (x, y, z) => (y % 6 === 0 ? ochreBanner(x, y, z) : feltCurtain(x, y, z)),
    MAT_SOLID
  );
  weldLatestDrape(g, 10, 22, [-1, 0, 0], cedarDark, MAT_SOLID);

  /* 东翼斜坡木板瓦顶（向东缓降并严密咬合主楼东墙 y = 84..106） */
  for (let x = sx0 - 2; x <= sx1 + 5; x += 1) {
    const u = (x - (sx0 - 2)) / (sx1 + 7 - (sx0 - 2));
    const ry = Math.round(106 - u * 22);
    g.box(x, ry - 2, sz0 - 4, x, ry + 1, sz1 + 4, stallRoof);
  }

  /* 8. 正南驿站大门净空与楼梯两米净空 */
  const doorClearW = +(32 * BLD_VS).toFixed(4);
  const doorClearH = +(42 * BLD_VS).toFixed(4);
  const doorHalf = 16;
  g.box(mid - doorHalf - 4, grade - 2, d - 7, mid + doorHalf + 4, grade - 1, d + 5, quoinStone);
  g.clearBox(mid - doorHalf, grade, d - 7, mid + doorHalf, grade + 41, d + 4);
  g.box(mid - doorHalf - 3, grade, d - 5, mid - doorHalf - 1, grade + 44, d + 3, cedarDark);
  g.box(mid + doorHalf + 1, grade, d - 5, mid + doorHalf + 3, grade + 44, d + 3, cedarDark);
  g.box(mid - doorHalf - 4, grade + 42, d - 5, mid + doorHalf + 4, grade + 46, d + 4, larchLog);
  /* 门楣上方悬挑海东青驿站风灯 */
  g.box(mid - 1, grade + 45, d + 3, mid + 1, grade + 47, d + 8, forgedIron, MAT_METAL);
  g.ellipsoid(mid, grade + 43, d + 8, 2, 3, 2, lanternGlow, MAT_GLOW);

  const headCells = Math.ceil(2 / BLD_VS);
  for (let i = 0; i < treads; i += 1) {
    const ty = grade - 1 + (i + 1) * rise;
    const tz = stair.z - i * run - 2;
    g.clearBox(stair.x + 1, ty + 1, tz - 1, stair.x + stair.width - 2, ty + headCells, tz + 1);
  }

  const interiorMeta = {
    floors: [0, +(treads * rise * BLD_VS).toFixed(4)],
    storyHeightsMeters: [+((floor - grade - 5) * BLD_VS).toFixed(4), +((plate - floor - 1) * BLD_VS).toFixed(4)],
    doorBaseY: 0,
    doorClearanceMeters: { width: doorClearW, height: doorClearH },
    plan: { a, b, c, d, grade, mid, plate },
    stairwell: stair,
    rooms: [
      { id: 'relay_dispatch_hearth_room', floor: 0, usage: 'relay_office' },
      { id: 'falconer_riders_bunk_loft', floor: 1, usage: 'sleeping_loft' },
    ],
    furnitureZones: [
      { id: 'courier_dispatch_desk', floor: 0 },
      { id: 'iron_tea_stove', floor: 0 },
      { id: 'riders_felt_bunks', floor: 1 },
      { id: 'falcon_tack_table', floor: 1 },
    ],
  };

  return finalizeSteppeBuildingHandle(id, g, ctx, { interiorMeta });
}

/* ============================================================================
 * 第二组：两件金帐室内陈设家具（体素步长 0.016 米，贴地 y = 0）
 * ========================================================================== */

/**
 * 3. c3_sk_furn_madder_carpet_low_feast_table（茜草织毯雕花白桦矮脚宴案）
 * 繁复多层几何羊毛大毡毯、四方刺绣坐垫、云纹卷足白桦矮脚宴案、垂边桌旗及银马奶酒高壶与四爵果盘。
 */
function buildMadderCarpetLowFeastTableV3(id, ctx) {
  const g = grid(142, 50, 104, 0.016);
  const madderCarpet = paint('silk', 0x922f26);
  const ochreCarpet = paint('silk', 0xc9923b);
  const creamFelt = paint('plaster', 0xe8dfd1);
  const indigoWeave = paint('silk', 0x2a4563);
  const rustCushion = paint('silk', 0xb84c34);
  const birchLight = steppeTimberGrain(0xdccfbc);
  const birchCarved = steppeTimberGrain(0xc0aa8c);
  const cedarDark = steppeTimberGrain(0x573a23);
  const gildedBrass = steppeChasedMetal(0xd6a646);
  const sterlingSilver = steppeChasedMetal(0xd6dfe8);
  const turquoiseGem = paint('glaze', 0x398f88);

  const cx = 71;
  const cz = 52;

  /* 1. 多重回纹边框茜草红羊毛织毯与两端编织流苏穗（y = 0..1） */
  g.box(6, 0, 5, 135, 1, 98, (x, _y, z) => {
    const dx = Math.min(x - 6, 135 - x);
    const dz = Math.min(z - 5, 98 - z);
    const dEdge = Math.min(dx, dz);
    if (dEdge <= 4) return ochreCarpet(x, 0, z);
    if (dEdge === 7 || dEdge === 8) return creamFelt(x, 0, z);
    if (dEdge >= 11 && dEdge <= 13) return indigoWeave(x, 0, z);
    if ((Math.abs(x - cx) + Math.abs(z - cz)) % 14 <= 2) return ochreCarpet(x, 0, z);
    return madderCarpet(x, 0, z);
  });
  for (let z = 7; z <= 96; z += 3) {
    g.box(2, 0, z, 5, 0, z + 1, creamFelt);
    g.box(136, 0, z, 139, 0, z + 1, creamFelt);
  }

  /* 2. 东南西北四席双色刺绣羊毛厚坐垫（y = 2..7） */
  const cushions = [
    [cx - 17, 9, cx + 17, 23],
    [cx - 17, 80, cx + 17, 94],
    [10, cz - 15, 25, cz + 15],
    [116, cz - 15, 131, cz + 15],
  ];
  for (const [x0, z0, x1, z1] of cushions) {
    stampBevelPlinth(g, x0, 2, z0, x1, 6, z1, 2, creamFelt);
    g.box(x0 + 3, 6, z0 + 3, x1 - 3, 7, z1 - 3, rustCushion);
    g.box(Math.floor((x0 + x1) / 2) - 2, 7, Math.floor((z0 + z1) / 2) - 2, Math.floor((x0 + x1) / 2) + 2, 7, Math.floor((z0 + z1) / 2) + 2, ochreCarpet);
  }

  /* 3. 白桦雕花卷云足矮脚宴案（x = 34..107, z = 28..75, y = 2..25） */
  for (const lx of [37, 100]) {
    for (const lz of [31, 68]) {
      g.box(lx, 2, lz, lx + 5, 4, lz + 5, gildedBrass, MAT_METAL);
      g.box(lx + 1, 4, lz + 1, lx + 4, 21, lz + 4, birchCarved);
      g.ellipsoid(lx + 2.5, 12, lz + 2.5, 3.6, 3.2, 3.6, cedarDark);
    }
    g.box(lx + 1, 7, 35, lx + 4, 9, 68, cedarDark);
  }
  g.box(41, 7, cz - 3, 100, 9, cz + 3, cedarDark);
  /* 案裙雕花牙板与铜饰扣 */
  g.box(38, 17, 32, 103, 21, 71, cedarDark);
  g.clearBox(42, 17, 36, 99, 20, 67);
  for (let kx = 48; kx <= 94; kx += 15) {
    g.box(kx, 18, 31, kx + 3, 20, 32, gildedBrass, MAT_METAL);
    g.box(kx, 18, 71, kx + 3, 20, 72, gildedBrass, MAT_METAL);
  }

  /* 白桦厚案面、包金护角与垂落织锦桌旗（drape + weldLatestDrape） */
  stampBevelPlinth(g, 33, 22, 27, 108, 25, 76, 2, birchLight);
  g.box(40, 25, 34, 101, 25, 69, madderCarpet);
  for (const [ax, az] of [
    [33, 27],
    [104, 27],
    [33, 72],
    [104, 72],
  ]) {
    g.box(ax, 22, az, ax + 4, 25, az + 4, gildedBrass, MAT_METAL);
  }
  for (const s of [-1, 1]) {
    const edgeX = s < 0 ? 33 : 108;
    drape(
      g,
      14,
      16,
      (iu, iv) => [edgeX + s * Math.round(Math.sin((iv / 16) * Math.PI) * 1.2), 24 - iv, cz - 7 + iu],
      (x, y, z) => (y <= 10 ? ochreCarpet(x, y, z) : indigoWeave(x, y, z)),
      MAT_SOLID
    );
    weldLatestDrape(g, 14, 16, [-s, 0, 0], cedarDark, MAT_SOLID);
  }

  /* 4. 案上陈设：中央錾花高颈银马奶酒执壶、四只银高足杯与奶豆腐干果铜盘 */
  turnStack(
    g,
    cx,
    cz,
    [
      [26, 4.5],
      [28, 3.2],
      [33, 6.2],
      [37, 5.0],
      [41, 2.4],
      [44, 3.4],
      [46, 1.6],
    ],
    sterlingSilver,
    MAT_METAL
  );
  g.ellipsoid(cx, 47, cz, 1.8, 2.0, 1.8, turquoiseGem, MAT_GLOW);
  /* 银执壶弯流与弧形提把 */
  strand(g, [[cx + 4, 34, cz], [cx + 9, 39, cz], [cx + 11, 43, cz]], sterlingSilver, 1.1, MAT_METAL);
  strand(g, [[cx - 4, 33, cz], [cx - 9, 37, cz], [cx - 8, 42, cz], [cx - 2, 43, cz]], gildedBrass, 1.1, MAT_METAL);

  for (const [gx, gz] of [
    [cx - 18, cz - 9],
    [cx + 18, cz - 9],
    [cx - 18, cz + 9],
    [cx + 18, cz + 9],
  ]) {
    turnStack(
      g,
      gx,
      gz,
      [
        [26, 2.2],
        [28, 1.1],
        [31, 2.8],
        [33, 3.0],
      ],
      sterlingSilver,
      MAT_METAL
    );
    hollowStack(g, gx, gz, [
      [31, 1.6],
      [33, 2.0],
    ]);
  }

  /* 两侧黄铜干果奶食浅盘 */
  for (const px of [cx - 26, cx + 26]) {
    turnStack(
      g,
      px,
      cz,
      [
        [26, 4.2],
        [28, 6.0],
      ],
      gildedBrass,
      MAT_METAL
    );
    g.ellipsoid(px - 1, 29, cz, 2.2, 1.6, 2.0, creamFelt);
    g.ellipsoid(px + 2, 29, cz + 1, 2.0, 1.5, 1.8, rustCushion);
  }

  return finalizeGroundedHandle(id, g, ctx);
}

/**
 * 4. c3_sk_furn_carved_eagle_falcon_perch_chest（错金猎鹰栖架储物皮箱组合）
 * 连通落叶松滑橇底座：左侧为牛皮包角雕花白桦马具猎具双抽储物箱、错金绿松石兽面锁扣与折叠皮护手；
 * 右侧斜撑连接高耸白桦T型海东青软垫栖架、鎏金端帽与垂坠茜草红编织脚绊。
 */
function buildCarvedEagleFalconPerchChestV3(id, ctx) {
  const g = grid(116, 94, 62, 0.016);
  const oxhide = paint('fur', 0x613e29);
  const leatherLight = paint('fur', 0x85583b);
  const birchWhite = steppeTimberGrain(0xdccfbc);
  const birchCarved = steppeTimberGrain(0xbca587);
  const cedarDark = steppeTimberGrain(0x4d331f);
  const madderVelvet = paint('silk', 0x943026);
  const ochreCord = paint('silk', 0xca943c);
  const gildedGold = steppeChasedMetal(0xd8a848);
  const agedBronze = steppeChasedMetal(0x9b743a);
  const turquoiseGem = paint('glaze', 0x37948c);

  const cz = 31;

  /* 1. 整体连通的雕花落叶松滑橇矮脚底座（x = 8..104, z = 12..50, y = 0..4） */
  stampBevelPlinth(g, 8, 0, 12, 104, 4, 50, 2, cedarDark);
  g.clearBox(20, 0, 12, 58, 2, 50);

  /* 2. 左侧牛皮包角白桦雕花猎具储物箱（x = 10..72, y = 4..44, z = 14..48） */
  g.box(10, 4, 14, 72, 39, 48, oxhide);
  /* 前后白桦浮雕嵌板与上下双层抽屉铜拉环 */
  g.box(15, 8, 48, 67, 34, 49, birchCarved);
  g.box(15, 8, 13, 67, 34, 14, birchCarved);
  for (const dx0 of [19, 45]) {
    g.box(dx0, 10, 49, dx0 + 18, 19, 50, cedarDark);
    g.box(dx0 + 6, 14, 50, dx0 + 12, 16, 51, agedBronze, MAT_METAL);
    g.box(dx0, 22, 49, dx0 + 18, 31, 50, cedarDark);
    g.box(dx0 + 6, 26, 50, dx0 + 12, 28, 51, agedBronze, MAT_METAL);
  }
  /* 四角包铜铆钉护条与侧边抬箱铜环 */
  for (const cx of [10, 70]) {
    for (const kz of [14, 46]) {
      g.box(cx, 4, kz, cx + 2, 42, kz + 2, agedBronze, MAT_METAL);
    }
  }
  g.box(8, 20, cz - 5, 9, 26, cz + 5, agedBronze, MAT_METAL);

  /* 微拱白桦箱盖与正面错金猎鹰绿松石锁牌 */
  stampBevelPlinth(g, 9, 39, 13, 73, 44, 49, 2, birchWhite);
  g.box(36, 31, 49, 46, 42, 51, gildedGold, MAT_METAL);
  g.ellipsoid(41, 37, 51, 2.0, 2.2, 1.5, turquoiseGem, MAT_GLOW);

  /* 箱顶叠放的茜草红绒鞍布、皮质猎鹰眼罩与加厚驯鹰护臂皮手套 */
  stampBevelPlinth(g, 15, 44, 19, 40, 50, 43, 2, madderVelvet);
  drape(
    g,
    10,
    14,
    (iu, iv) => [17 + iu * 2, 47 - iv, 49 + Math.round(Math.sin((iv / 14) * Math.PI) * 1.1)],
    (x, y, z) => (y % 5 === 0 ? ochreCord(x, y, z) : madderVelvet(x, y, z)),
    MAT_SOLID
  );
  weldLatestDrape(g, 10, 14, [0, 0, -1], oxhide, MAT_SOLID);

  /* 驯鹰师厚牛皮护手与铜铃 */
  g.box(46, 44, 22, 65, 49, 36, leatherLight);
  g.box(58, 45, 36, 63, 48, 41, leatherLight);
  g.ellipsoid(52, 51, 28, 3.2, 3.5, 3.2, oxhide);
  g.ellipsoid(52, 55, 28, 1.8, 1.8, 1.8, gildedGold, MAT_METAL);

  /* 3. 右侧白桦雕花立柱T型海东青高栖架（x = 88, y = 4..88, z = cz） */
  turnStack(
    g,
    88,
    cz,
    [
      [4, 6.5],
      [9, 5.0],
      [14, 3.6],
      [40, 3.2],
      [44, 4.4],
      [48, 3.0],
      [78, 2.8],
      [82, 4.2],
    ],
    birchWhite
  );
  /* 连接箱体与栖鹰立柱的斜撑雕花木梁，确保力学稳固与单连通结构 */
  strand(g, [[72, 24, cz], [80, 28, cz], [88, 34, cz]], cedarDark, 2.6, MAT_SOLID);
  strand(g, [[72, 38, cz], [80, 46, cz], [88, 54, cz]], birchCarved, 2.2, MAT_SOLID);

  /* 顶部包裹防滑牛皮软垫的T型栖鹰横杠与两端鎏金狼牙端帽（x = 70..107, y = 81..88） */
  for (let x = 72; x <= 105; x += 1) {
    const padCol = (Math.floor(x / 3) & 1) ? oxhide : leatherLight;
    g.ellipsoid(x, 84, cz, 1.6, 3.6, 3.6, padCol);
  }
  for (const capX of [70, 107]) {
    g.ellipsoid(capX, 84, cz, 2.6, 4.6, 4.6, gildedGold, MAT_METAL);
    g.ellipsoid(capX, 84, cz, 1.4, 2.2, 4.9, turquoiseGem, MAT_GLOW);
  }

  /* 横杠下方铜转环与垂系至立柱的茜草红编织皮脚绊（drape + weldLatestDrape） */
  g.box(86, 76, cz - 4, 90, 81, cz + 4, agedBronze, MAT_METAL);
  drape(
    g,
    4,
    28,
    (iu, iv) => [87 + iu, 78 - iv, cz + 3 + Math.round(Math.sin((iv / 28) * Math.PI) * 2.2)],
    (x, y, z) => (ivBand(y) ? ochreCord(x, y, z) : madderVelvet(x, y, z)),
    MAT_SOLID
  );
  weldLatestDrape(g, 4, 28, [0, 0, -1], oxhide, MAT_SOLID);

  return finalizeGroundedHandle(id, g, ctx);
}

function ivBand(y) {
  return y % 6 <= 1;
}

/* ============================================================================
 * 第三组：两套支持双通道动态染色的草原游牧服饰（体素步长 0.0072 - 0.0085 米）
 * ========================================================================== */

/**
 * 5. c3_sk_garment_sable_trim_brocade_deel（金帐紫貂领织锦骑射长袍）
 * 支持主副双通道动态染色与恒定金银绿松石五金：带紫貂毛立领、斜襟云纹盘扣、开衩骑射宽摆、
 * 束腰长带、垂挂火镰囊与雕花白桦裙撑底环。
 */
function buildSableTrimBrocadeDeelV3(id, ctx) {
  const priHex = parseDyeHex(ctx && ctx.primaryDyeHex, 0x8f332a);
  const secHex = parseDyeHex(ctx && ctx.secondaryDyeHex, 0xd4a446);
  const priDark = scaleRgbHex(priHex, 0.80);
  const priLight = scaleRgbHex(priHex, 1.15);
  const secDark = scaleRgbHex(secHex, 0.82);

  const g = grid(84, 144, 50, 0.0085);
  const brocadeMain = paint('silk', priHex);
  const brocadeShadow = paint('silk', priDark);
  const brocadeHighlight = paint('silk', priLight);
  const sashSilk = paint('silk', secHex);
  const sashTrim = paint('silk', secDark);
  const sableFur = paint('fur', 0x36261d);
  const sableTip = paint('fur', 0x523b2d);
  const birchStand = steppeTimberGrain(0x614128);
  const gildedHardware = steppeChasedMetal(0xd8a848);
  const silverHardware = steppeChasedMetal(0xd6e0ea);
  const turquoiseFixed = steppeChasedMetal(0x3a8d86);

  const cx = 42;
  const cz = 25;

  /* 1. 底部内嵌木质裙撑底环与厚紫貂毛滚边下摆（y = 0..10） */
  for (let y = 0; y <= 3; y += 1) {
    g.ellipsoid(cx, y, cz, 24 - y * 0.5, 1.2, 15 - y * 0.3, birchStand);
  }
  for (let y = 3; y <= 11; y += 1) {
    g.ellipsoid(cx, y, cz, 25 - (y - 3) * 0.35, 1.4, 16 - (y - 3) * 0.2, (x, yy, z) =>
      (yy >= 8 ? sableTip(x, yy, z) : sableFur(x, yy, z))
    );
  }
  hollowStack(g, cx, cz, [
    [5, 16],
    [11, 15],
  ]);

  /* 2. 骑射开衩长袍下摆（y = 10..68），前后微开衩并带副色云纹滚边与褶皱 */
  for (let y = 10; y <= 68; y += 1) {
    const t = Math.floor((y - 10) / 2) / 29;
    const rx = 23.0 - t * 9.0;
    const rz = 14.4 - t * 4.4;
    for (let dz = -17; dz <= 17; dz += 1) {
      for (let dx = -26; dx <= 26; dx += 1) {
        const pleat = Math.sin(Math.atan2(dz, dx) * 6) * (1 - t) * 0.85;
        const norm = Math.hypot(dx / (rx + pleat), dz / (rz + pleat * 0.6));
        if (norm > 1.0 || (y <= 22 && norm < 0.72)) continue;
        /* 左右两侧骑马开衩镶边纹理 */
        const isSideSlit = Math.abs(dz) <= 2 && Math.abs(dx) >= rx - 2.5 && y <= 40;
        const isHemTrim = y <= 16;
        const col = isSideSlit || isHemTrim
          ? sashSilk
          : (((dx >> 2) + (y >> 3)) % 3 === 0)
            ? brocadeHighlight
            : brocadeShadow;
        g.set(cx + dx, y, cz + dz, col(cx + dx, y, cz + dz), MAT_SOLID);
      }
    }
  }

  /* 两侧飘逸垂褶裙片（drape + weldLatestDrape） */
  for (const s of [-1, 1]) {
    drape(
      g,
      8,
      50,
      (iu, iv) => {
        const v = iv / 50;
        return [
          clampIdx(cx + s * (14 + v * 9) + Math.round(Math.sin(v * Math.PI) * s * 1.5), 6, 77),
          clampIdx(66 - iv, 8, 70),
          clampIdx(cz - 4 + iu, 8, 42),
        ];
      },
      (x, y, z) => (y <= 15 ? sableFur(x, y, z) : brocadeMain(x, y, z)),
      MAT_SOLID
    );
    weldLatestDrape(g, 8, 50, [-s, 0, 0], brocadeShadow, MAT_SOLID);
  }

  /* 3. 束腰织锦宽腰带（y = 66..76）、垂挂腰巾与恒定金属汗庭金带扣 */
  for (let y = 66; y <= 76; y += 1) {
    g.ellipsoid(cx, y, cz, 15.2, 1.3, 10.8, y === 66 || y === 76 ? sashTrim : sashSilk);
  }
  /* 正面错金绿松石双狼腰带大扣（MAT_METAL 恒定硬件通道） */
  g.box(cx - 6, 67, cz + 10, cx + 6, 75, cz + 12, gildedHardware, MAT_METAL);
  g.box(cx - 4, 69, cz + 12, cx - 1, 73, cz + 13, turquoiseFixed, MAT_METAL);
  g.box(cx + 1, 69, cz + 12, cx + 4, 73, cz + 13, turquoiseFixed, MAT_METAL);
  g.box(cx, 68, cz + 12, cx, 74, cz + 13, silverHardware, MAT_METAL);

  /* 右腰悬垂火镰皮囊与银饰坠子 */
  drape(
    g,
    5,
    26,
    (iu, iv) => [cx + 13 + Math.round(iv * 0.12), 67 - iv, cz + 3 + iu],
    sashSilk,
    MAT_SOLID
  );
  weldLatestDrape(g, 5, 26, [-1, 0, 0], sashTrim, MAT_SOLID);
  g.box(cx + 14, 52, cz + 7, cx + 19, 61, cz + 11, gildedHardware, MAT_METAL);

  /* 4. 德勒长袍胸背躯干（y = 76..122）、经典右衽琵琶斜襟滚边与三枚银松石盘扣 */
  for (let y = 76; y <= 122; y += 1) {
    const t = (y - 76) / 46;
    const rx = 14.5 + Math.sin(t * Math.PI) * 2.2;
    const rz = 9.8 + Math.sin(t * Math.PI) * 0.8;
    g.ellipsoid(cx, y, cz, rx, 1.2, rz, brocadeMain);
  }
  hollowStack(g, cx, cz, [
    [108, 7.5],
    [124, 7.8],
  ]);

  /* 右衽斜襟副色锦缎滚边与紫貂护边（从颈右斜跨至右腋） */
  const lapelPts = [
    [cx - 2, 122, cz + 10],
    [cx + 5, 114, cz + 11],
    [cx + 11, 106, cz + 10],
    [cx + 14, 92, cz + 9],
    [cx + 14, 77, cz + 9],
  ];
  strand(g, lapelPts, sashSilk, 2.0, MAT_SOLID);
  strand(
    g,
    lapelPts.map(([lx, ly, lz]) => [lx - 1, ly, lz + 1]),
    sableFur,
    1.1,
    MAT_SOLID
  );
  for (const [bx, by, bz] of [
    [cx + 6, 114, cz + 12],
    [cx + 12, 105, cz + 11],
    [cx + 14, 93, cz + 10],
  ]) {
    g.box(bx - 1, by - 1, bz, bx + 1, by + 1, bz + 1, silverHardware, MAT_METAL);
    g.set(bx, by, bz + 1, turquoiseFixed(bx, by, bz + 1), MAT_METAL);
  }

  /* 5. 高耸防风紫貂毛立领（y = 121..135）与双侧骑射马蹄袖配紫貂翻毛袖口 */
  for (let y = 121; y <= 134; y += 1) {
    for (let dz = -11; dz <= 11; dz += 1) {
      for (let dx = -12; dx <= 12; dx += 1) {
        const d = Math.hypot(dx / 11.2, dz / 10.2);
        if (d > 1.0 || d < 0.66) continue;
        if (dz > 5 && Math.abs(dx) <= 3 && y >= 126) continue;
        const fCol = y >= 129 ? sableTip : sableFur;
        g.set(cx + dx, y, cz + dz, fCol(cx + dx, y, cz + dz), MAT_SOLID);
      }
    }
  }

  for (const s of [-1, 1]) {
    const sleevePts = [
      [cx + s * 15, 116, cz],
      [cx + s * 24, 102, cz + 1],
      [cx + s * 30, 82, cz + 2],
      [cx + s * 32, 62, cz + 3],
    ];
    strand(g, sleevePts, brocadeMain, 5.4, MAT_SOLID);
    /* 紫貂翻毛宽袖口与马蹄护手尖头 */
    g.ellipsoid(cx + s * 32, 60, cz + 3, 6.2, 4.5, 6.2, sableFur);
    g.ellipsoid(cx + s * 33, 55, cz + 5, 4.8, 3.2, 5.2, sashSilk);
    /* 连接袖内侧与袍身的织锦腋片，消除任何悬空体素 */
    strand(g, [[cx + s * 28, 76, cz + 2], [cx + s * 16, 76, cz + 1]], brocadeShadow, 2.2, MAT_SOLID);
  }

  return finalizeGroundedHandle(id, g, ctx, { isGarment: true });
}

/**
 * 6. c3_sk_garment_upturned_steppe_riding_boots（草原云纹翘尖牛皮马靴）
 * 成对立于雕花白桦毡垫踏板上的草原翘尖牛皮马靴（单连通零悬空），支持主副双通道染色，
 * 配恒定铁掌鞋底、鎏金护踝镫甲与银扣绑带。
 */
function buildUpturnedSteppeRidingBootsV3(id, ctx) {
  const priHex = parseDyeHex(ctx && ctx.primaryDyeHex, 0x63412c);
  const secHex = parseDyeHex(ctx && ctx.secondaryDyeHex, 0x8f332a);
  const priDark = scaleRgbHex(priHex, 0.78);
  const priLight = scaleRgbHex(priHex, 1.16);
  const secLight = scaleRgbHex(secHex, 1.15);

  const g = grid(78, 84, 62, 0.0072);
  const oxhideMain = paint('fur', priHex);
  const oxhideDark = paint('fur', priDark);
  const oxhideLight = paint('fur', priLight);
  const cloudApplique = paint('silk', secHex);
  const pipingTrim = paint('silk', secLight);
  const feltLining = paint('plaster', 0xe8dfd1);
  const birchBase = steppeTimberGrain(0x5c3e26);
  const ironSole = steppeChasedMetal(0x454b54);
  const gildedPlate = steppeChasedMetal(0xd8a848);
  const silverBuckle = steppeChasedMetal(0xd8e2ec);

  /* 1. 连通左右双靴的雕花白桦马镫垫板（y = 0..3），保证整对马靴为严格 6-邻接单连通整体 */
  stampBevelPlinth(g, 8, 0, 8, 69, 3, 52, 2, birchBase);
  g.box(12, 3, 12, 65, 3, 48, cloudApplique);

  /* 2. 左右成对精雕草原翘尖牛皮马靴（左靴 bx = 23，右靴 bx = 54） */
  for (const bx of [23, 54]) {
    const isLeft = bx < 39;
    const outerSign = isLeft ? -1 : 1;

    /* 多层千层牛皮与锻铁钉掌靴底及骑射卡镫后跟（y = 4..8） */
    g.box(bx - 8, 4, 13, bx + 8, 6, 23, ironSole, MAT_METAL);
    g.box(bx - 8, 6, 13, bx + 8, 8, 41, oxhideDark);
    g.box(bx - 7, 4, 26, bx + 7, 6, 41, ironSole, MAT_METAL);

    /* 饱满脚背靴面与经典上扬草原翘尖（y = 8..22, z = 14..52） */
    for (let z = 14; z <= 43; z += 1) {
      const u = (z - 14) / 29;
      const rx = 8.4 - u * 1.8;
      const ry = 6.8 - u * 1.6;
      g.ellipsoid(bx, 11, z, rx, ry, 1.4, oxhideMain);
    }
    /* 上翘靴尖曲线（z = 41..52, y = 9..22） */
    const toePts = [
      [bx, 9, 41],
      [bx, 11, 45],
      [bx, 15, 49],
      [bx, 20, 51],
    ];
    strand(g, toePts, oxhideLight, 4.4, MAT_SOLID);
    strand(
      g,
      [
        [bx, 13, 47],
        [bx, 18, 50],
        [bx, 22, 52],
      ],
      cloudApplique,
      2.4,
      MAT_SOLID
    );

    /* 高筒护胫靴身（y = 14..74, z = 14..31）带副色卷云贴花与前胫滚边 */
    for (let y = 14; y <= 74; y += 1) {
      const t = (y - 14) / 60;
      const rx = 8.0 + t * 1.6;
      const rz = 8.6 + t * 1.2;
      const czBoot = 22 - Math.sin(t * Math.PI) * 1.0;
      for (let dz = -11; dz <= 12; dz += 1) {
        for (let dx = -11; dx <= 11; dx += 1) {
          const norm = Math.hypot(dx / rx, dz / rz);
          if (norm > 1.0) continue;
          /* 靴筒上部挖出真实穿戴内腔并显露白色羊毛毡内衬 */
          if (y >= 54 && norm < 0.68) continue;
          const isInnerFelt = y >= 66 && norm < 0.80;
          const isFrontPiping = Math.abs(dx) <= 1 && dz >= rz - 2.2;
          const isTopCuff = y >= 64 && y <= 73;
          const isCloudScroll =
            y >= 26 &&
            y <= 56 &&
            Math.abs(dx) >= rx - 2.4 &&
            ((Math.floor((y + dz) / 4) + Math.floor(dx / 3)) % 3 === 0);

          let col = oxhideMain;
          if (isInnerFelt) col = feltLining;
          else if (isFrontPiping) col = pipingTrim;
          else if (isTopCuff || isCloudScroll) col = cloudApplique;
          g.set(bx + dx, y, Math.round(czBoot + dz), col(bx + dx, y, Math.round(czBoot + dz)), MAT_SOLID);
        }
      }
    }

    /* 靴口前侧草原山形护膝尖峰（y = 74..79） */
    for (let dy = 0; dy <= 5; dy += 1) {
      g.box(bx - (5 - dy), 74 + dy, 29, bx + (5 - dy), 74 + dy, 32, dy >= 4 ? pipingTrim : cloudApplique);
    }

    /* 恒定金属五金通道：外踝鎏金雕花护镫圆牌与靴筒上部银带扣 */
    const ankleX = bx + outerSign * 9;
    g.box(ankleX, 14, 19, ankleX + outerSign, 23, 27, gildedPlate, MAT_METAL);
    g.box(bx + outerSign * 9, 60, 20, bx + outerSign * 10, 65, 26, silverBuckle, MAT_METAL);
    g.box(bx - 2, 21, 51, bx + 2, 23, 52, gildedPlate, MAT_METAL);
  }

  return finalizeGroundedHandle(id, g, ctx, { isGarment: true });
}

/* ============================================================================
 * 第四组：汗庭错金狼首马刀与草原马头托布秀尔双弦琴（体素步长 0.0072 - 0.0075 米）
 * ========================================================================== */

/**
 * 7. c3_sk_wep_turkic_inlaid_cavalry_sabre（汗庭错金狼首弧刃马刀）
 * 立于落叶松错金刀座上的突厥弯刀：咆哮金狼首刀首镶绿松石兽瞳、茜草红编织刀穗、
 * 缠皮铜箍握柄、狼牙十字格护手及错金铭文大马士革弧形钢刃。
 */
function buildTurkicInlaidCavalrySabreV3(id, ctx) {
  const g = grid(48, 146, 56, 0.0075);
  const cedarStand = steppeTimberGrain(0x4e331f);
  const oxhideGrip = paint('fur', 0x5c3a25);
  const madderTassel = paint('silk', 0x992e24);
  const ochreSilk = paint('silk', 0xcc963d);
  const gildedGold = steppeChasedMetal(0xdba948);
  const agedBronze = steppeChasedMetal(0x9b743b);
  const darkSteel = steppeChasedMetal(0x464e59);
  const razorSilver = steppeChasedMetal(0xdce6f0);
  const turquoiseEye = paint('glaze', 0x34a399);

  const cx = 24;
  const cz = 22;

  /* 1. 稳固承托刀首与护手的雕花落叶松错金陈列刀座（y = 0..10） */
  stampBevelPlinth(g, 10, 0, 10, 38, 4, 42, 2, cedarStand);
  g.box(14, 4, 15, 34, 7, 35, agedBronze, MAT_METAL);
  /* 前后双托架支臂抱合刀首与护手下缘 */
  strand(g, [[16, 7, 22], [20, 14, 22], [cx, 16, cz]], cedarStand, 2.4, MAT_SOLID);
  strand(g, [[32, 7, 22], [28, 28, 22], [cx + 2, 34, cz]], cedarStand, 2.0, MAT_SOLID);

  /* 2. 咆哮苍狼首鎏金刀首（y = 9..20）与绿松石发光狼瞳 */
  g.ellipsoid(cx, 14, cz, 4.2, 5.0, 4.8, gildedGold, MAT_METAL);
  g.ellipsoid(cx, 13, cz - 4, 3.0, 3.2, 3.6, gildedGold, MAT_METAL);
  for (const s of [-1, 1]) {
    g.box(cx + s * 3, 17, cz + 1, cx + s * 4, 20, cz + 3, agedBronze, MAT_METAL);
    g.set(cx + s * 4, 15, cz - 2, turquoiseEye(cx + s * 4, 15, cz - 2), MAT_GLOW);
  }

  /* 从狼首刀环垂落至刀座的茜草红编织丝绦刀穗（drape + weldLatestDrape） */
  drape(
    g,
    4,
    12,
    (iu, iv) => [cx - 2 + iu, 15 - iv, cz - 6 - Math.round(Math.sin((iv / 12) * Math.PI) * 1.5)],
    (x, y, z) => (y <= 6 ? ochreSilk(x, y, z) : madderTassel(x, y, z)),
    MAT_SOLID
  );
  weldLatestDrape(g, 4, 12, [0, 0, 1], oxhideGrip, MAT_SOLID);

  /* 3. 微弧牛皮缠绳骑兵握柄（y = 19..36）与三道错金铜箍 */
  for (let y = 19; y <= 36; y += 1) {
    const gz = cz + Math.round(((y - 19) / 17) * 1.5);
    const isHoop = y === 20 || y === 28 || y === 35;
    g.ellipsoid(cx, y, gz, 2.8, 1.1, 3.6, isHoop ? agedBronze : oxhideGrip, isHoop ? MAT_METAL : MAT_SOLID);
  }

  /* 4. 突厥双曲狼牙十字护手与吞口鎏金护片（y = 35..43） */
  strand(
    g,
    [
      [cx, 33, cz - 9],
      [cx, 37, cz - 4],
      [cx, 38, cz + 2],
      [cx, 39, cz + 9],
      [cx, 43, cz + 13],
    ],
    gildedGold,
    2.3,
    MAT_METAL
  );
  g.box(cx - 2, 36, cz - 1, cx + 2, 43, cz + 5, gildedGold, MAT_METAL);
  g.ellipsoid(cx, 38, cz + 2, 3.4, 2.4, 3.2, turquoiseEye, MAT_GLOW);

  /* 5. 长弧单刃大马士革错金弯刀刀身（y = 42..140，向 +Z 优雅弯曲收尖） */
  for (let i = 0; i <= 98; i += 1) {
    const t = i / 98;
    const by = 42 + i;
    const spineZ = cz - 2 + Math.pow(t, 1.75) * 18.5;
    /* 突厥马刀特征：近尖三分之一处有轻微耶尔曼反刃加宽，随后锐利收尖 */
    const bladeW =
      t < 0.72
        ? 7.2 + t * 1.4
        : t < 0.86
          ? 8.2 - (t - 0.72) * 8.0
          : Math.max(1.2, (1 - t) * 48);

    const zStart = Math.round(spineZ);
    const zEnd = Math.round(spineZ + bladeW);
    for (let pz = zStart; pz <= zEnd; pz += 1) {
      const frac = (pz - zStart) / Math.max(1, zEnd - zStart);
      const isEdge = pz >= zEnd - 1 || (t > 0.78 && pz === zStart);
      const isSpine = pz <= zStart + 1;
      const isGoldInlay = t >= 0.04 && t <= 0.56 && Math.abs(frac - 0.36) < 0.16 && (i % 5 <= 2);

      if (isEdge) {
        g.set(cx, by, pz, razorSilver(cx, by, pz), MAT_METAL);
      } else if (isGoldInlay) {
        g.box(cx - 1, by, pz, cx + 1, by, pz, gildedGold, MAT_METAL);
      } else if (isSpine) {
        g.box(cx - 1, by, pz, cx + 1, by, pz, darkSteel, MAT_METAL);
      } else {
        g.box(cx - 1, by, pz, cx + 1, by, pz, frac > 0.62 ? razorSilver : darkSteel, MAT_METAL);
      }
    }
  }

  return finalizeGroundedHandle(id, g, ctx);
}

/**
 * 8. c3_sk_inst_steppe_two_string_tobshuur（草原彩绘白桦双弦弹拨托布秀尔）
 * 立于雕花木托架上的草原白桦双弦托布秀尔琴：梯形彩绘云纹共鸣琴箱、双音孔与浮桥琴码、
 * 修长白桦琴颈、双弦轴、昂首嘶鸣骏马琴首及飘垂天蓝哈达丝带。
 */
function buildSteppeTwoStringTobshuurV3(id, ctx) {
  const g = grid(64, 136, 42, 0.0072);
  const birchSoundboard = steppeTimberGrain(0xe3d6c3);
  const birchBack = steppeTimberGrain(0xc4ae90);
  const cedarDark = steppeTimberGrain(0x4f3420);
  const madderPaint = paint('silk', 0x963228);
  const ochrePaint = paint('silk', 0xca943c);
  const skyKhadag = paint('silk', 0x3b82b8);
  const gildedMane = steppeChasedMetal(0xd9a848);
  const silverStrings = steppeChasedMetal(0xdfe7f0);
  const turquoiseInlay = paint('glaze', 0x389c93);

  const cx = 32;
  const cz = 20;

  /* 1. 琴底铜尾钉与雕花胡桃木陈列琴托（y = 0..10） */
  stampBevelPlinth(g, 14, 0, 10, 50, 4, 32, 2, cedarDark);
  g.box(28, 4, cz - 3, 36, 9, cz + 3, gildedMane, MAT_METAL);
  strand(g, [[18, 4, cz], [16, 14, cz], [18, 22, cz]], cedarDark, 2.0, MAT_SOLID);
  strand(g, [[46, 4, cz], [48, 14, cz], [46, 22, cz]], cedarDark, 2.0, MAT_SOLID);

  /* 2. 经典草原梯形圆肩彩绘白桦共鸣琴箱（y = 8..54） */
  for (let y = 8; y <= 54; y += 1) {
    const t = (y - 8) / 46;
    /* 下宽上窄的传统托布秀尔梯形梨状琴箱 */
    const halfW = Math.round(18.5 - t * 8.5 + Math.sin(t * Math.PI) * 2.2);
    const halfD = y <= 11 || y >= 51 ? 4 : 5;
    for (let dz = -halfD; dz <= halfD; dz += 1) {
      for (let dx = -halfW; dx <= halfW; dx += 1) {
        const edgeDist = Math.min(halfW - Math.abs(dx), y - 8, 54 - y);
        /* 琴箱正面双弯月共鸣音孔挖空 */
        const inSoundHole =
          dz >= halfD - 2 &&
          y >= 28 &&
          y <= 38 &&
          Math.abs(Math.abs(dx) - 7) <= 1 &&
          !((y === 33) && Math.abs(dx) === 7);
        if (inSoundHole) continue;
        /* 内部适度中空共鸣腔 */
        if (Math.abs(dz) <= 2 && edgeDist > 3) continue;

        let col = dz === halfD ? birchSoundboard : birchBack;
        if (dz === halfD) {
          if (edgeDist <= 1) col = madderPaint;
          else if (edgeDist === 3) col = ochrePaint;
          else if (y >= 14 && y <= 20 && Math.abs(dx) <= 5 && ((dx + y) & 1) === 0) col = madderPaint;
        }
        g.set(cx + dx, y, cz + dz, col(cx + dx, y, cz + dz), MAT_SOLID);
      }
    }
  }

  /* 琴箱面板下部系弦尾枕与中部浮雕琴码（z = cz + 5..7） */
  g.box(cx - 5, 13, cz + 5, cx + 5, 16, cz + 7, cedarDark);
  g.box(cx - 6, 23, cz + 5, cx + 6, 25, cz + 7, cedarDark);
  g.ellipsoid(cx, 44, cz + 5, 3.0, 3.0, 1.2, turquoiseInlay, MAT_GLOW);

  /* 3. 修长白桦指板琴颈（y = 54..110）与品位绑弦 */
  for (let y = 54; y <= 110; y += 1) {
    g.box(cx - 3, y, cz - 2, cx + 3, y, cz + 3, birchBack);
    g.box(cx - 3, y, cz + 4, cx + 3, y, cz + 4, cedarDark);
    if (y >= 60 && y <= 102 && (y - 60) % 7 === 0) {
      g.box(cx - 3, y, cz + 4, cx + 3, y, cz + 5, gildedMane, MAT_METAL);
    }
  }
  /* 上弦枕与中段固弦扣（把双弦与指板物理锚接，确保单连通） */
  g.box(cx - 4, 108, cz + 4, cx + 4, 110, cz + 7, gildedMane, MAT_METAL);
  g.box(cx - 2, 80, cz + 4, cx + 2, 81, cz + 6, cedarDark);

  /* 左右横向木制调音弦轴（y = 109..116） */
  g.box(cx - 12, 110, cz, cx - 3, 113, cz + 2, cedarDark);
  g.ellipsoid(cx - 13, 111.5, cz + 1, 2.2, 2.8, 2.2, gildedMane, MAT_METAL);
  g.box(cx + 3, 114, cz, cx + 12, 117, cz + 2, cedarDark);
  g.ellipsoid(cx + 13, 115.5, cz + 1, 2.2, 2.8, 2.2, gildedMane, MAT_METAL);

  /* 4. 琴顶精雕昂首骏马琴首（y = 110..130）与鎏金飞鬃、绿松石双目 */
  strand(
    g,
    [
      [cx, 110, cz + 1],
      [cx, 118, cz + 1],
      [cx, 125, cz + 3],
      [cx, 123, cz + 9],
      [cx, 120, cz + 12],
    ],
    birchBack,
    3.4,
    MAT_SOLID
  );
  /* 骏马立耳与飞扬金鬃 */
  for (const s of [-1, 1]) {
    g.box(cx + s * 2, 127, cz + 1, cx + s * 3, 131, cz + 3, cedarDark);
    g.set(cx + s * 3, 124, cz + 6, turquoiseInlay(cx + s * 3, 124, cz + 6), MAT_GLOW);
  }
  strand(
    g,
    [
      [cx, 128, cz],
      [cx, 122, cz - 3],
      [cx, 114, cz - 3],
    ],
    gildedMane,
    1.8,
    MAT_METAL
  );

  /* 5. 两根银亮马尾琴弦（从尾枕经琴码直至上弦枕，z = cz + 6） */
  g.box(cx - 2, 15, cz + 6, cx - 2, 110, cz + 6, silverStrings, MAT_METAL);
  g.box(cx + 2, 15, cz + 6, cx + 2, 110, cz + 6, silverStrings, MAT_METAL);

  /* 6. 系于马首琴颈下沿、垂落至琴箱侧翼的天蓝哈达祈福丝带（drape + weldLatestDrape） */
  drape(
    g,
    5,
    64,
    (iu, iv) => {
      const v = iv / 64;
      return [
        clampIdx(cx + 4 + iu + Math.round(Math.sin(v * Math.PI) * 9), 4, 59),
        clampIdx(109 - iv, 20, 112),
        clampIdx(cz - 1 + Math.round(Math.cos(v * Math.PI * 2) * 2), 6, 35),
      ];
    },
    (x, y, z) => (y <= 50 && y % 8 <= 1 ? ochrePaint(x, y, z) : skyKhadag(x, y, z)),
    MAT_SOLID
  );
  weldLatestDrape(g, 5, 64, [-1, 0, 0], madderPaint, MAT_SOLID);

  return finalizeGroundedHandle(id, g, ctx);
}

/* ============================================================================
 * 第五组：两道单批次渲染草原御宴菜肴与一件苍狼金牌圣物（体素步长 0.0056 - 0.0062 米）
 * ========================================================================== */

/**
 * 9. c3_sk_dish_brass_tray_whole_roast_lamb（錾花铜大盘草原香料烤全羊背）
 * 严格单材质单批次渲染（1 Draw Call）：八角錾花大黄铜盘配双耳提把、野韭迷迭香铺底、
 * 金红焦脆烤全羊背配外露羊肋骨、辣酱岩盐双味小碟与盘沿骨柄银餐刀。
 */
function buildBrassTrayWholeRoastLambV3(id, ctx) {
  const g = grid(92, 42, 68, 0.0062);
  const brassPlatter = paint('metal', 0xd6a444);
  const bronzeRim = paint('metal', 0x997036);
  const silverBlade = paint('metal', 0xdbe3ec);
  const boneHandle = paint('plaster', 0xf0e7d8);
  const herbBed = paint('thatch', 0x567d3e);
  const wildGarlic = paint('thatch', 0x7ea352);
  const roastMeat = paint('fur', 0x703118);
  const roastCrust = paint('glaze', 0xad5524);
  const amberGlaze = paint('glaze', 0xd9762e);
  const charSpice = paint('ashlar', 0x452214);
  const berryDip = paint('glaze', 0x9e2424);

  const cx = 46;
  const cz = 33;

  /* 1. 八角圈足錾花黄铜大宴盘与左右卷云双提把（y = 0..8） */
  for (let y = 0; y <= 7; y += 1) {
    const rx = y <= 2 ? 31 : 34 + (y - 2) * 1.1;
    const rz = y <= 2 ? 20 : 22 + (y - 2) * 0.9;
    for (let dz = -28; dz <= 28; dz += 1) {
      for (let dx = -40; dx <= 40; dx += 1) {
        const oct = Math.max(Math.abs(dx) / rx, Math.abs(dz) / rz, (Math.abs(dx) / rx + Math.abs(dz) / rz) * 0.73);
        if (oct > 1.0) continue;
        if (y >= 4 && oct < 0.86) continue;
        const isChasedEdge = oct > 0.90 && ((dx + dz + y) % 3 === 0);
        const col = y <= 2 || isChasedEdge ? bronzeRim : brassPlatter;
        g.set(cx + dx, y, cz + dz, col(cx + dx, y, cz + dz), MAT_SOLID);
      }
    }
  }
  /* 左右双耳弧形铜提把 */
  for (const s of [-1, 1]) {
    strand(
      g,
      [
        [cx + s * 37, 6, cz - 6],
        [cx + s * 42, 8, cz],
        [cx + s * 37, 6, cz + 6],
      ],
      bronzeRim,
      1.6,
      MAT_SOLID
    );
  }

  /* 2. 盘底草原野韭与百里香铺垫（y = 4..7） */
  for (let dz = -18; dz <= 18; dz += 1) {
    for (let dx = -28; dx <= 28; dx += 1) {
      if ((dx * dx) / (28 * 28) + (dz * dz) / (18 * 18) <= 1.0) {
        const hCol = ((dx * 3 + dz * 5) & 3) === 0 ? wildGarlic : herbBed;
        g.box(cx + dx, 4, cz + dz, cx + dx, 5 + ((Math.abs(dx + dz) % 3) === 0 ? 1 : 0), cz + dz, hCol, MAT_SOLID);
      }
    }
  }

  /* 3. 琥珀焦脆香料烤全羊背主体、网格改刀脆皮与两侧六对象牙白羊肋骨（y = 6..27） */
  for (let dx = -22; dx <= 22; dx += 1) {
    const u = dx / 22;
    const saddleY = 15 + Math.cos(u * Math.PI) * 3.2;
    const rx = 3.2;
    const ry = 8.8 - u * u * 2.2;
    const rz = 12.2 - u * u * 2.8;
    g.ellipsoid(cx + dx, saddleY, cz - 1, rx, ry, rz, (x, y, z) => {
      if (y < 11) return roastMeat(x, y, z);
      const score = ((x + z) % 6 === 0) || ((x - z) % 6 === 0);
      if (y >= 20 && score) return charSpice(x, y, z);
      if (y >= 18) return amberGlaze(x, y, z);
      return roastCrust(x, y, z);
    });
  }

  /* 六对向上微弯的烤羊排骨尖端 */
  for (const rxOff of [-16, -10, -4, 3, 9, 15]) {
    for (const s of [-1, 1]) {
      strand(
        g,
        [
          [cx + rxOff, 14, cz - 1 + s * 9],
          [cx + rxOff, 21, cz - 1 + s * 13],
          [cx + rxOff, 28, cz - 1 + s * 11],
        ],
        boneHandle,
        1.2,
        MAT_SOLID
      );
    }
  }
  /* 羊背脊顶迷迭香枝条点缀 */
  strand(g, [[cx - 12, 25, cz - 2], [cx, 27, cz], [cx + 12, 25, cz + 1]], wildGarlic, 1.1, MAT_SOLID);

  /* 4. 盘角野生沙棘红果蘸酱小铜盏与盘沿斜搭的骨柄银刃割肉餐刀（与铜盘物理焊接） */
  turnStack(
    g,
    cx - 25,
    cz + 11,
    [
      [5, 3.4],
      [9, 4.6],
    ],
    bronzeRim,
    MAT_SOLID
  );
  g.ellipsoid(cx - 25, 9, cz + 11, 3.2, 1.2, 3.2, berryDip, MAT_SOLID);

  /* 盘前沿骨柄银刃分肉刀（y = 6..10, z = cz + 18..22） */
  g.box(cx - 8, 7, cz + 18, cx + 6, 9, cz + 21, boneHandle, MAT_SOLID);
  g.box(cx + 6, 7, cz + 18, cx + 8, 9, cz + 21, brassPlatter, MAT_SOLID);
  for (let bx = cx + 8; bx <= cx + 28; bx += 1) {
    const taper = bx > cx + 22 ? Math.max(1, 29 - (bx - cx)) : 3;
    g.box(bx, 7, cz + 18, bx, 8, cz + 18 + Math.min(3, taper), silverBlade, MAT_SOLID);
  }

  return finalizeGroundedHandle(id, g, ctx);
}

/**
 * 10. c3_sk_dish_silver_bowl_aged_mare_kumis（银镶桦木碗陈酿奶皮马奶酒）
 * 严格单材质单批次渲染（1 Draw Call）：茜草绣花毡垫上承托银箍云纹白桦大酒碗、醇厚奶皮漩涡马奶酒、
 * 碗沿斜搭龙头银酒勺以及侧旁相倚的缝线牛皮马奶酒囊壶。
 */
function buildSilverBowlAgedMareKumisV3(id, ctx) {
  const g = grid(86, 48, 68, 0.0058);
  const madderMat = paint('silk', 0x943026);
  const ochreTrim = paint('silk', 0xca943c);
  const creamFelt = paint('plaster', 0xe8dfd1);
  const birchBurl = steppeTimberGrain(0xc7ad8c);
  const birchLight = steppeTimberGrain(0xdfd2be);
  const chasedSilver = paint('metal', 0xd8e1eb);
  const silverShadow = paint('metal', 0x9ba6b2);
  const turquoiseStud = paint('glaze', 0x39948c);
  const kumisLiquid = paint('glaze', 0xf5eedf);
  const milkSkinGold = paint('glaze', 0xe0b55a);
  const oxhideFlask = paint('fur', 0x66412a);
  const brassStopper = paint('metal', 0xcf9f42);

  /* 1. 刺绣羊毛毡席茶酒垫（x = 6..79, z = 8..59, y = 0..2），连通酒碗与皮酒囊 */
  stampBevelPlinth(g, 6, 0, 8, 79, 2, 59, 2, (x, y, z) => {
    const dEdge = Math.min(x - 6, 79 - x, z - 8, 59 - z);
    if (dEdge <= 2) return ochreTrim(x, y, z);
    if (dEdge === 4) return creamFelt(x, y, z);
    return madderMat(x, y, z);
  });

  /* 2. 左侧银镶白桦大马奶酒碗（中心 bx = 32, bz = 34, y = 2..26） */
  const bx = 32;
  const bz = 34;
  turnStack(
    g,
    bx,
    bz,
    [
      [2, 10.5],
      [5, 9.2],
      [9, 14.5],
      [15, 18.2],
      [22, 19.8],
      [25, 20.5],
    ],
    (x, y, z) => {
      if (y <= 5 || y >= 22 || (y >= 13 && y <= 15)) {
        return ((x + z) & 2) ? chasedSilver(x, y, z) : silverShadow(x, y, z);
      }
      return y < 13 ? birchBurl(x, y, z) : birchLight(x, y, z);
    },
    MAT_SOLID
  );
  hollowStack(g, bx, bz, [
    [8, 11.0],
    [16, 15.2],
    [25, 17.8],
  ]);

  /* 银箍外壁八枚绿松石乳钉镶嵌 */
  for (let k = 0; k < 8; k += 1) {
    const ang = (k * Math.PI) / 4;
    const sx = Math.round(bx + Math.cos(ang) * 18.2);
    const sz = Math.round(bz + Math.sin(ang) * 18.2);
    g.ellipsoid(sx, 14, sz, 1.4, 1.4, 1.4, turquoiseStud, MAT_SOLID);
  }

  /* 碗内微泡陈酿马奶酒面、金黄醇厚奶皮纹理与沙棘果点缀（y = 8..21） */
  turnStack(
    g,
    bx,
    bz,
    [
      [8, 10.8],
      [16, 15.0],
      [20, 16.8],
    ],
    (x, y, z) => {
      if (y < 19) return kumisLiquid(x, y, z);
      const r = Math.hypot(x - bx, z - bz);
      const swirl = Math.sin(r * 0.65 + Math.atan2(z - bz, x - bx) * 2);
      return swirl > 0.25 ? milkSkinGold(x, y, z) : kumisLiquid(x, y, z);
    },
    MAT_SOLID
  );
  g.ellipsoid(bx - 3, 21, bz + 2, 1.8, 1.1, 1.6, brassStopper, MAT_SOLID);
  g.ellipsoid(bx + 4, 21, bz - 3, 1.6, 1.1, 1.5, madderMat, MAT_SOLID);

  /* 斜倚碗沿浸入酒液的雕花银马首长柄酒勺（y = 19..34） */
  g.ellipsoid(bx + 4, 21, bz + 2, 4.2, 2.2, 3.6, chasedSilver, MAT_SOLID);
  strand(
    g,
    [
      [bx + 7, 22, bz + 3],
      [bx + 17, 26, bz + 6],
      [bx + 25, 31, bz + 9],
      [bx + 27, 34, bz + 10],
    ],
    chasedSilver,
    1.4,
    MAT_SOLID
  );

  /* 3. 右侧立于同一毡垫上的缝线牛皮扁肚马奶酒囊与黄铜塞盖（fx = 64, fz = 33, y = 2..42） */
  const fx = 64;
  const fz = 33;
  for (let y = 2; y <= 32; y += 1) {
    const t = (y - 2) / 30;
    const rx = 10.5 * Math.sin(Math.pow(t, 0.7) * Math.PI * 0.88) + 3.2;
    const rz = 7.2 * Math.sin(Math.pow(t, 0.7) * Math.PI * 0.88) + 2.4;
    g.ellipsoid(fx, y, fz, rx, 1.1, rz, (x, yy, z) =>
      Math.abs(z - fz) >= rz - 1.2 && (yy & 1) ? ochreTrim(x, yy, z) : oxhideFlask(x, yy, z)
    );
  }
  turnStack(
    g,
    fx,
    fz,
    [
      [32, 3.8],
      [37, 3.0],
      [40, 3.8],
      [43, 2.2],
    ],
    brassStopper,
    MAT_SOLID
  );
  /* 酒囊颈部系带延伸搭接毡垫与酒碗外侧，强化视觉呼应 */
  strand(
    g,
    [
      [fx - 3, 36, fz],
      [fx - 11, 24, fz + 4],
      [51, 10, fz + 5],
      [49, 2, fz + 5],
    ],
    ochreTrim,
    1.3,
    MAT_SOLID
  );

  return finalizeGroundedHandle(id, g, ctx);
}

/**
 * 11. c3_sk_relic_skywolf_golden_paiza_tally（金帐大汗苍狼金牌通行符）
 * A级汗庭圣物：深色雪松包金供奉底座上竖立厚重纯金八思巴铭文虎头苍狼牌，
 * 正面高浮雕咆哮苍狼首配绿松石发光双眸、银丝嵌字与顶部玄铁吊环及双侧茜草红丝绦流苏。
 */
function buildSkywolfGoldenPaizaTallyV3(id, ctx) {
  const g = grid(72, 106, 48, 0.0056);
  const cedarPlinth = steppeTimberGrain(0x4b311d);
  const cedarWarm = steppeTimberGrain(0x744d2f);
  const madderSilk = paint('silk', 0x992c22);
  const ochreTassel = paint('silk', 0xd19a3e);
  const gildedPaiza = steppeChasedMetal(0xdfb04a);
  const bronzeRelief = steppeChasedMetal(0x9e7438);
  const silverScript = steppeChasedMetal(0xe2ebf4);
  const darkIronLoop = steppeChasedMetal(0x434a54);
  const turquoiseGlow = paint('glaze', 0x35b0a4);

  const cx = 36;
  const cz = 24;

  /* 1. 双层须弥云纹雪松错金供奉台座（y = 0..16） */
  stampBevelPlinth(g, 10, 0, 9, 62, 6, 39, 3, cedarPlinth);
  for (const [kx, kz] of [
    [11, 10],
    [58, 10],
    [11, 35],
    [58, 35],
  ]) {
    g.box(kx, 0, kz, kx + 3, 6, kz + 3, gildedPaiza, MAT_METAL);
  }
  stampBevelPlinth(g, 15, 6, 13, 57, 12, 35, 2, cedarWarm);
  g.box(19, 12, 16, 53, 15, 32, madderSilk);
  /* 夹持金牌底部的错金莲瓣卡槽 */
  g.box(23, 14, cz - 5, 49, 19, cz + 5, bronzeRelief, MAT_METAL);

  /* 2. 厚重圆首束腰长牌形纯金令牌主体（y = 17..86, x = 21..51, z = cz - 3 .. cz + 3） */
  for (let y = 17; y <= 86; y += 1) {
    const t = (y - 17) / 69;
    let halfW = 15;
    if (y >= 74) {
      const u = (y - 74) / 12;
      halfW = Math.round(15 * Math.sqrt(Math.max(0.15, 1 - u * u * 0.72)));
    } else if (y <= 21) {
      halfW = 13 + Math.floor((y - 17) * 0.5);
    } else {
      halfW = 15 - (t > 0.2 && t < 0.45 ? 1 : 0);
    }

    for (let dx = -halfW; dx <= halfW; dx += 1) {
      const onBorder = Math.abs(dx) >= halfW - 2 || y <= 19 || y >= 84;
      g.box(
        cx + dx,
        y,
        cz - 2,
        cx + dx,
        y,
        cz + 2,
        onBorder ? bronzeRelief : gildedPaiza,
        MAT_METAL
      );
    }
  }

  /* 金牌四周八颗绿松石宝珠镶嵌 */
  for (const py of [25, 42, 58, 73]) {
    for (const s of [-1, 1]) {
      g.ellipsoid(cx + s * 12, py, cz + 3, 1.5, 1.5, 1.2, turquoiseGlow, MAT_GLOW);
    }
  }

  /* 3. 金牌上半部高浮雕咆哮苍狼首图腾（y = 50..76, z = cz + 3..7） */
  g.ellipsoid(cx, 63, cz + 3, 8.5, 9.5, 3.2, gildedPaiza, MAT_METAL);
  g.ellipsoid(cx, 58, cz + 5, 5.0, 5.2, 3.4, bronzeRelief, MAT_METAL);
  /* 苍狼双耳、额顶日轮徽与发光绿松石狼目 */
  for (const s of [-1, 1]) {
    strand(
      g,
      [
        [cx + s * 5, 69, cz + 3],
        [cx + s * 8, 76, cz + 4],
      ],
      bronzeRelief,
      1.8,
      MAT_METAL
    );
    g.ellipsoid(cx + s * 4, 64, cz + 6, 1.6, 1.4, 1.4, turquoiseGlow, MAT_GLOW);
    g.box(cx + s * 2, 54, cz + 6, cx + s * 3, 56, cz + 7, silverScript, MAT_METAL);
  }
  g.ellipsoid(cx, 70, cz + 5, 2.0, 2.0, 1.4, turquoiseGlow, MAT_GLOW);

  /* 金牌下半部三列错银草原圣旨铭文浮雕（y = 24..46, z = cz + 3） */
  for (const colX of [cx - 6, cx, cx + 6]) {
    for (let sy = 25; sy <= 45; sy += 3) {
      g.box(colX - 1, sy, cz + 3, colX + 1, sy + 1, cz + 3, silverScript, MAT_METAL);
    }
  }
  /* 背面同样雕出云雷纹与银铭框，杜绝背面平板 */
  relief(g, cx - 9, 26, cz - 3, 18, 48, bronzeRelief);

  /* 4. 牌顶云首穿孔耳座与玄铁错金大吊环（y = 85..100） */
  g.box(cx - 6, 85, cz - 2, cx + 6, 90, cz + 2, bronzeRelief, MAT_METAL);
  for (let angDeg = 0; angDeg < 360; angDeg += 10) {
    const rad = (angDeg * Math.PI) / 180;
    const rx = Math.round(cx + Math.cos(rad) * 6.5);
    const ry = Math.round(94 + Math.sin(rad) * 6.5);
    g.ellipsoid(rx, ry, cz, 1.7, 1.7, 1.8, darkIronLoop, MAT_METAL);
  }

  /* 5. 从牌顶吊环两侧垂挂至供奉底座的茜草红与金黄双穗丝绦（drape + weldLatestDrape） */
  for (const s of [-1, 1]) {
    drape(
      g,
      4,
      74,
      (iu, iv) => {
        const v = iv / 74;
        return [
          clampIdx(cx + s * (7 + Math.round(v * 13)) + s * iu, 8, 63),
          clampIdx(90 - iv, 14, 94),
          clampIdx(cz - 1 + Math.round(Math.sin(v * Math.PI * 2) * 2), 10, 38),
        ];
      },
      (x, y, z) => (y <= 24 || Math.abs(y - 56) <= 2 ? ochreTassel(x, y, z) : madderSilk(x, y, z)),
      MAT_SOLID
    );
    weldLatestDrape(g, 4, 74, [-s, 0, 0], cedarWarm, MAT_SOLID);
  }

  return finalizeGroundedHandle(id, g, ctx);
}

/* ============================================================================
 * 第六组：十八骨骼可动四足自然野生动物 —— 草原野骏马（体素步长 0.018 米）
 * ========================================================================== */

/**
 * 12. c3_sk_fauna_steppe_wild_mustang（草原野骏马）
 * 纯正自然生灵（无奇幻铠甲发光装饰）：枣骝栗色毛皮配黑褐色背脊线、雪白额星鼻梁纹、
 * 迎风浓密黑鬃与长马尾，完整覆盖四足动物全部十八根解剖命名骨骼与五段动态剪辑。
 */
function buildSteppeWildMustangV3(id, ctx) {
  const vs = 0.018;
  const { bone, complete } = rig(id, vs, 'quadruped', ctx);

  const bayCoat = paint('fur', 0x946238);
  const bayShadow = paint('fur', 0x6e4525);
  const bayHighlight = paint('fur', 0xb88454);
  const creamBelly = paint('fur', 0xdfc6a4);
  const whiteBlaze = paint('plaster', 0xf2ebe0);
  const darkMane = paint('fur', 0x261d18);
  const darkStocking = paint('fur', 0x3b2a20);
  const keratinHoof = paint('ashlar', 0x332e2a);

  const Y = 50;
  const Z = 22;

  bone('root', null, [0, 0, 0]);

  /* 1. 饱满浑圆的骏马后臀骨盆（pelvis） */
  bone('pelvis', 'root', [0, Y, -Z], [33, 35, 43], [16, 17, 21], (g, x, y, z) => {
    g.ellipsoid(x, y, z, 12.2, 13.0, 18.0, (u, v, w) => {
      if (v < y - 8) return creamBelly(u, v, w);
      if (Math.abs(u - x) <= 2 && v > y + 8) return darkMane(u, v, w);
      return v > y + 4 ? bayHighlight(u, v, w) : bayCoat(u, v, w);
    });
    g.pruneFloatingVoxels({ policy: 'largest_component' });
  });

  /* 2. 深阔胸腔与隆起鬐甲躯干（torso，与 pelvis 在 z = -12..-4 严密咬合） */
  bone('torso', 'pelvis', [0, Y + 1, 8], [35, 39, 59], [17, 18, 28], (g, x, y, z) => {
    g.ellipsoid(x, y, z, 13.0, 14.2, 26.0, (u, v, w) => {
      if (v < y - 9) return creamBelly(u, v, w);
      if (Math.abs(u - x) <= 2 && v > y + 10) return darkMane(u, v, w);
      return ((u + w) % 11 === 0 && v > y) ? bayHighlight(u, v, w) : bayCoat(u, v, w);
    });
    /* 骏马肩隆鬐甲肌肉隆起与前胸肌群 */
    g.ellipsoid(x, y + 8, z + 14, 8.5, 8.0, 10.5, bayShadow);
    g.ellipsoid(x, y - 3, z + 18, 10.5, 9.5, 8.5, bayHighlight);
    g.pruneFloatingVoxels({ policy: 'largest_component' });
  });

  /* 3. 昂扬修长的骏马颈部与飞扬黑鬃（neck_0） */
  const neckOrigin = [0, Y + 8, 28];
  const headOrigin = [0, Y + 26, 42];
  bone('neck_0', 'torso', neckOrigin, [27, 39, 35], [13, 10, 9], (g, x, y, z) => {
    strand(
      g,
      [
        [x, y - 2, z - 2],
        [x, y + 9, z + 7],
        [x, y + 18, z + 14],
      ],
      (u, v, w) => (w > z + 9 && v < y + 8 ? bayShadow(u, v, w) : bayCoat(u, v, w)),
      7.2
    );
    /* 紧贴颈脊迎风飘动的浓密黑马鬃 */
    for (let k = 0; k <= 5; k += 1) {
      const mz = z - 1 + k * 2.6;
      const my = y + 3 + k * 3.0;
      strand(
        g,
        [
          [x, Math.round(my), Math.round(mz)],
          [x - 3, Math.round(my + 4), Math.round(mz - 4)],
        ],
        darkMane,
        2.3
      );
    }
    g.pruneFloatingVoxels({ policy: 'largest_component' });
  });

  /* 4. 俊朗骏马头颅、白额星鼻梁纹、乌亮双目与额前鬃毛（head） */
  bone('head', 'neck_0', headOrigin, [25, 29, 41], [12, 12, 10], (g, x, y, z) => {
    /* 后脑与腮部 */
    g.ellipsoid(x, y, z + 3, 7.2, 7.8, 8.8, bayCoat);
    /* 修长马鼻梁至深色口鼻部 */
    strand(
      g,
      [
        [x, y, z + 6],
        [x, y - 3, z + 15],
        [x, y - 5, z + 23],
      ],
      (u, v, w) => {
        if (w >= z + 20) return darkStocking(u, v, w);
        if (Math.abs(u - x) <= 1 && v >= y - 2) return whiteBlaze(u, v, w);
        return bayHighlight(u, v, w);
      },
      4.8
    );
    /* 扩张鼻孔、双侧深色马眼与白色高光点、额前黑鬃 */
    for (const s of [-1, 1]) {
      g.set(x + s * 3, y - 4, z + 25, darkMane(x, y, z));
      g.ellipsoid(x + s * 6, y + 2, z + 7, 1.6, 2.0, 2.4, 0x1d1614);
      g.set(x + s * 7, y + 3, z + 8, 0xffffff);
    }
    strand(g, [[x, y + 6, z + 2], [x, y + 5, z + 9]], darkMane, 2.0);
    g.pruneFloatingVoxels({ policy: 'largest_component' });
  });

  /* 5. 可开合吃草嘶鸣的骏马下颌（jaw） */
  bone('jaw', 'head', [0, headOrigin[1] - 6, headOrigin[2] + 5], [19, 15, 29], [9, 7, 5], (g, x, y, z) => {
    strand(
      g,
      [
        [x, y + 1, z],
        [x, y - 1, z + 9],
        [x, y - 2, z + 16],
      ],
      (u, v, w) => (w >= z + 13 ? darkStocking(u, v, w) : bayShadow(u, v, w)),
      3.4
    );
    g.pruneFloatingVoxels({ policy: 'largest_component' });
  });

  /* 6. 警觉竖立的左右马耳（ear_L, ear_R） */
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    bone('ear_' + side, 'head', [s * 5, headOrigin[1] + 6, headOrigin[2] + 1], [15, 19, 15], [7, 3, 7], (g, x, y, z) => {
      strand(
        g,
        [
          [x, y, z],
          [x + s * 2, y + 6, z + 1],
          [x + s * 3, y + 11, z + 2],
        ],
        bayShadow,
        2.0
      );
      strand(g, [[x + s, y + 3, z + 2], [x + s * 2, y + 8, z + 3]], creamBelly, 1.0);
      g.pruneFloatingVoxels({ policy: 'largest_component' });
    });
  }

  /* 7. 四肢上下两段健美马腿与踏地角质马蹄（leg_FL/FR/BL/BR_upper & lower，脚底平齐落于 y = 0） */
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    for (const front of [true, false]) {
      const prefix = 'leg_' + (front ? 'F' : 'B') + side;
      const hipX = s * 9;
      const hipZ = front ? 24 : -21;
      const kneeY = 25;
      const kneeZ = front ? hipZ - 2 : hipZ - 5;

      /* 大腿与前臂肌肉段 */
      bone(
        prefix + '_upper',
        front ? 'torso' : 'pelvis',
        [hipX, Y - 2, hipZ],
        [21, 39, 25],
        [10, 29, 12],
        (g, x, y, z) => {
          g.ellipsoid(x, y - 3, z, front ? 5.2 : 6.0, 7.5, front ? 5.6 : 6.6, bayCoat);
          strand(
            g,
            [
              [x, y + 2, z],
              [x, y - 12, z + Math.round((kneeZ - hipZ) * 0.5)],
              [x, y - (Y - 2 - kneeY), z + (kneeZ - hipZ)],
            ],
            (u, v, w) => (v < y - 16 ? bayShadow(u, v, w) : bayCoat(u, v, w)),
            front ? 3.8 : 4.2
          );
          g.pruneFloatingVoxels({ policy: 'largest_component' });
        }
      );

      /* 小腿管骨、球节距毛与稳固平底马蹄（下界在全局 y = 0） */
      bone(
        prefix + '_lower',
        prefix + '_upper',
        [hipX, kneeY, kneeZ],
        [19, 33, 23],
        [9, kneeY, 11],
        (g, x, y, z) => {
          const footZ = z + (front ? 2 : 4);
          strand(
            g,
            [
              [x, y + 2, z],
              [x, y - 12, z + Math.round((footZ - z) * 0.6)],
              [x, 5, footZ],
            ],
            darkStocking,
            2.7
          );
          /* 球节后侧野马距毛簇 */
          strand(g, [[x, 8, footZ - 1], [x, 5, footZ - 4]], darkMane, 1.6);
          /* 踏地角质马蹄（局部 y = 0..5，对应全局 y = 0） */
          for (let hy = 0; hy <= 4; hy += 1) {
            const hr = 4.2 - hy * 0.25;
            g.ellipsoid(x, hy, footZ + 1, hr * 0.86, 0.8, hr, keratinHoof);
          }
          g.pruneFloatingVoxels({ policy: 'largest_component' });
        }
      );
    }
  }

  /* 8. 三节自然垂拂的长马尾（tail_0, tail_1, tail_2） */
  bone('tail_0', 'pelvis', [0, Y + 6, -Z - 16], [17, 19, 21], [8, 11, 13], (g, x, y, z) => {
    strand(
      g,
      [
        [x, y, z + 2],
        [x, y - 3, z - 4],
        [x, y - 7, z - 9],
      ],
      darkMane,
      3.2
    );
    g.pruneFloatingVoxels({ policy: 'largest_component' });
  });

  bone('tail_1', 'tail_0', [0, Y - 1, -Z - 25], [19, 27, 21], [9, 20, 12], (g, x, y, z) => {
    strand(
      g,
      [
        [x, y + 1, z + 1],
        [x, y - 8, z - 3],
        [x, y - 16, z - 6],
      ],
      darkMane,
      3.8
    );
    g.pruneFloatingVoxels({ policy: 'largest_component' });
  });

  bone('tail_2', 'tail_1', [0, Y - 17, -Z - 31], [17, 25, 19], [8, 19, 11], (g, x, y, z) => {
    strand(
      g,
      [
        [x, y + 1, z + 1],
        [x, y - 8, z - 2],
        [x, y - 15, z - 4],
      ],
      (u, v, w) => (v < y - 10 ? bayShadow(u, v, w) : darkMane(u, v, w)),
      2.6
    );
    g.pruneFloatingVoxels({ policy: 'largest_component' });
  });

  return complete();
}

/* ============================================================================
 * 第七组：整包十二项第三代规格注册表与无缝升级适配器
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

export const STEPPE_KHANATE_V3_SPECS = Object.freeze({
  c3_sk_bld_golden_horn_council_pavilion: {
    build: buildGoldenHornCouncilPavilionV3,
    vs: BLD_VS,
    isBuilding: true,
    span: [209, 214, 176],
  },
  c3_sk_bld_falconer_relay_horse_station: {
    build: buildFalconerRelayHorseStationV3,
    vs: BLD_VS,
    isBuilding: true,
    span: [247, 181, 147],
  },
  c3_sk_furn_madder_carpet_low_feast_table: {
    build: buildMadderCarpetLowFeastTableV3,
    vs: 0.016,
    span: [138, 50, 94],
  },
  c3_sk_furn_carved_eagle_falcon_perch_chest: {
    build: buildCarvedEagleFalconPerchChestV3,
    vs: 0.016,
    span: [102, 89, 41],
  },
  c3_sk_garment_sable_trim_brocade_deel: {
    build: buildSableTrimBrocadeDeelV3,
    vs: 0.0085,
    span: [77, 135, 33],
  },
  c3_sk_garment_upturned_steppe_riding_boots: {
    build: buildUpturnedSteppeRidingBootsV3,
    vs: 0.0072,
    span: [62, 80, 48],
  },
  c3_sk_wep_turkic_inlaid_cavalry_sabre: {
    build: buildTurkicInlaidCavalrySabreV3,
    vs: 0.0075,
    span: [29, 141, 33],
  },
  c3_sk_inst_steppe_two_string_tobshuur: {
    build: buildSteppeTwoStringTobshuurV3,
    vs: 0.0072,
    span: [39, 132, 26],
  },
  c3_sk_dish_brass_tray_whole_roast_lamb: {
    build: buildBrassTrayWholeRoastLambV3,
    vs: 0.0062,
    span: [87, 30, 53],
  },
  c3_sk_dish_silver_bowl_aged_mare_kumis: {
    build: buildSilverBowlAgedMareKumisV3,
    vs: 0.0058,
    span: [74, 44, 52],
  },
  c3_sk_relic_skywolf_golden_paiza_tally: {
    build: buildSkywolfGoldenPaizaTallyV3,
    vs: 0.0056,
    span: [53, 103, 31],
  },
  c3_sk_fauna_steppe_wild_mustang: {
    build: buildSteppeWildMustangV3,
    vs: 0.018,
    span: [31, 96, 129],
  },
});

export function upgradeSteppeKhanateEntry(entry) {
  if (!entry || entry.craftTier === MASTER) return entry;
  const spec = STEPPE_KHANATE_V3_SPECS[entry.id];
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
    const zScale =
      (bounds.max.z - bounds.min.z) / Math.max(0.1, entry.bounds.max.z - entry.bounds.min.z);
    const doorClearW = +(32 * BLD_VS).toFixed(4);
    const doorClearH = +(42 * BLD_VS).toFixed(4);
    const portals = Object.freeze(
      buildingMeta.portals.map((p) =>
        Object.freeze({
          ...p,
          width: doorClearW,
          height: doorClearH,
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
      doorClearWidthM: doorClearW,
      doorClearHeightM: doorClearH,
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
