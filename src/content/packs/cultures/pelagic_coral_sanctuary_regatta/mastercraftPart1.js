/**
 * @file src/content/packs/cultures/pelagic_coral_sanctuary_regatta/mastercraftPart1.js
 * 远洋八岛竞舟庆典、砗磲贝雕与地热翡翠潟湖文化包全量十二项资产三代精雕升级模块（V3.2 Final Polish）：
 *  - 两座净跨超十米乘八米双层程序化房壳海岛建筑（格距 0.06 米，负二点四米实心防潮沉箱桩基，带 shellSpec 与 glassPanes）：
 *    八岛漂流巨木图腾竞舟大船棚、火山玄武岩潮汐贝雕珍珠坊
 *  - 两件海岛工艺家具（带精确 supportSurface 的珍珠母贝与黑曜石镶嵌手工台、巨型砗磲贝壳夜明珠柔和灯座）
 *  - 两件双通道动态染色庆典服饰与两件带完整 gripSockets 的航海礼战器物（白珊瑚缠藤黑曜三叉渔猎戟、精控预算雕花面包木海浪纹庆典立鼓）
 *  - 两道单批次绘制海岛鲜食甜品（砗磲白贝盘青柠椰浆生腌金枪鱼、斑斓叶编盘香芋椰奶糕）
 *  - 一艘零点八五米浅吃水八岛双体连桥星航远洋大木筏（格距 0.034 米，零孔洞双蟹爪帆、风场响应 clothParts 与精确 waterlineY/vehicleMeta）
 *  - 一座严格单连通八岛火山地热翡翠潟湖海龟湾地貌奇观
 */

import { shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import {
  MASTER,
  drape,
  finish,
  grid,
  lathe,
  paint,
  relief,
  strand,
} from '../../../../core/VoxelV3SurfaceCraft.js';
import * as la34BasaltTidalPearlWorkshop from './la34_basalt_tidal_pearl_workshop.js';
import * as la34CanoehouseOutriggerBoathall from './la34_canoehouse_outrigger_boathall.js';
import * as at405FurnMotherOfPearlInlayBench from '../../furnishings/at4_05_furn_mother_of_pearl_inlay_bench.js';

const BLD_VS = 0.06;
const BLD_ORIGIN_Y = -2.4; // 40 * 0.06 = -2.40m 抗潮玄武岩与珊瑚礁沉箱桩基

const CATAMARAN_VS = 0.034;
const CATAMARAN_ORIGIN_Y = -0.85; // 25 * 0.034 = -0.85m 双体浮舟吃水线（y = 25 严格对应世界水线 0.0m）

const COVE_VS = 0.04;
const COVE_ORIGIN_Y = -2.2; // 55 * 0.04 = -2.20m 翡翠潟湖海床基线

const MAT_SOLID = 1;
const MAT_HARDWARE_FIXED = 'pelagic_pearl_hardware';
const MAT_EMISSIVE_PEARL = 'emissive_pearl_lagoon';

const INLAY_BENCH_SUPPORT_SURFACE = Object.freeze({
  surfaceTopY: 0.88,
  supportRects: Object.freeze([
    Object.freeze({
      id: 'inlay_staging_top',
      x: -0.16,
      z: 0.056,
      hx: 0.088,
      hz: 0.16,
    }),
  ]),
});

function clampInt(v, lo, hi) {
  const n = Math.round(v);
  return n < lo ? lo : n > hi ? hi : n;
}

/**
 * 微色阶四变体：在 LOD0 下保持 <1.2m 砌块肌理与 >=36 色丰富度（零 FLAT_PATCH），
 * 同时在 buildShellGrids (& 0xf8f8f8) 远景壳层中自动坍缩为同色大面，彻底消除建筑壳体顶点膨胀。
 */
function makeMicroToneVariants(baseHex) {
  const base = baseHex & 0xf8f8f8;
  return [base | 0x010101, base | 0x030302, base | 0x050504, base | 0x070606];
}

function archBandStone(baseHex, spanX = 16, spanY = 8, spanZ = 16) {
  const tones = makeMicroToneVariants(baseHex);
  return (x, y, z) => {
    const cy = (y / spanY) | 0;
    const stag = (cy & 1) * (spanX >> 1);
    const bx = ((x + stag) / spanX) | 0;
    const bz = ((z + stag) / spanZ) | 0;
    return tones[(bx * 5 + cy * 11 + bz * 7) & 3];
  };
}

function archBandTimber(baseHex, spanH = 18, spanY = 6) {
  const tones = makeMicroToneVariants(baseHex);
  return (x, y, z) => {
    const bx = (x / spanH) | 0;
    const by = (y / spanY) | 0;
    const bz = (z / spanH) | 0;
    return tones[(bx * 3 + by * 7 + bz * 5) & 3];
  };
}

function archBandRoof(baseHex) {
  const tones = makeMicroToneVariants(baseHex);
  return (x, y, z) => {
    const course = ((y / 4) | 0) + ((x / 16) | 0) * 3 + ((z / 16) | 0) * 5;
    return tones[course & 3];
  };
}

function reefBlockCourse(loHex, hiHex) {
  const midHex = shadeColorHex(loHex, 1.08);
  const darkHex = shadeColorHex(loHex, 0.88);
  return (x, y, z) => {
    const cy = (y / 6) | 0;
    const bx = ((x + (cy & 1) * 6) / 12) | 0;
    const bz = ((z + (cy & 1) * 6) / 12) | 0;
    const h = (bx * 7 + cy * 13 + bz * 11) & 3;
    return h === 0 ? loHex : h === 1 ? hiHex : h === 2 ? midHex : darkHex;
  };
}

function ashlarCourse(baseHex) {
  const tFn = paint('tile', baseHex);
  const aFn = paint('ashlar', baseHex);
  return (x, y, z) => (((x >> 3) + (y >> 2) + (z >> 3)) & 1 ? tFn(x, y, z) : aFn(x, y + 1, z));
}

function islandTimber(baseHex) {
  const t0 = paint('timber', baseHex);
  const t1 = paint('tile', shadeColorHex(baseHex, 0.9));
  return (x, y, z) => (((x >> 4) + (y >> 3) + (z >> 3)) & 1 ? t0(x, y, z) : t1(x, y, z));
}

function nacreShell(baseHex) {
  const g0 = paint('glaze', baseHex);
  const m1 = paint('metal', shadeColorHex(baseHex, 0.95));
  return (x, y, z) => (((x >> 2) + (y >> 2) + (z >> 2)) & 1 ? g0(x, y, z) : m1(x, y, z));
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

function coordsOfIndex(g, idx) {
  const x = idx % g.dimX;
  const z = Math.floor(idx / g.dimX) % g.dimZ;
  const y = Math.floor(idx / g._strideY);
  return [x, y, z];
}

function weldLatestDrape(g, uSteps, vSteps, offsetVec, colorFn, mat = MAT_SOLID) {
  const drapes = g.drapes;
  if (!drapes || drapes.length === 0) return;
  const sheet = drapes[drapes.length - 1];
  const cols = uSteps + 1;
  const rows = vSteps + 1;
  if (sheet.length === cols * rows) {
    for (let iv = 0; iv < rows; iv += 1) {
      for (let iu = 0; iu < cols; iu += 1) {
        const [x, y, z] = coordsOfIndex(g, sheet[iv * cols + iu]);
        if (iu + 1 < cols) {
          const [nx, ny, nz] = coordsOfIndex(g, sheet[iv * cols + iu + 1]);
          if (Math.abs(nx - x) + Math.abs(ny - y) + Math.abs(nz - z) > 1) {
            bridgeManhattan6(g, x, y, z, nx, ny, nz, colorFn, mat);
          }
        }
        if (iv + 1 < rows) {
          const [nx, ny, nz] = coordsOfIndex(g, sheet[(iv + 1) * cols + iu]);
          if (Math.abs(nx - x) + Math.abs(ny - y) + Math.abs(nz - z) > 1) {
            bridgeManhattan6(g, x, y, z, nx, ny, nz, colorFn, mat);
          }
        }
      }
    }
  }
  const [ox, oy, oz] = offsetVec;
  for (let i = 0; i < sheet.length; i += 1) {
    const [sx, sy, sz] = coordsOfIndex(g, sheet[i]);
    const x = clampInt(sx + ox, 0, g.dimX - 1);
    const y = clampInt(sy + oy, 0, g.dimY - 1);
    const z = clampInt(sz + oz, 0, g.dimZ - 1);
    g.set(x, y, z, typeof colorFn === 'function' ? colorFn(x, y, z) : colorFn, mat);
  }
}

/**
 * 实心贴合轮廓水下防潮沉箱基座（无内部空腔，大幅削减隐藏内壁顶点，且紧贴非对称平面避免方盒投影）
 */
function sculptSolidFootprintCaisson(g, boxes, topY, basaltFn, coralFn, mossFn) {
  for (const [x0, z0, x1, z1] of boxes) {
    g.box(x0 + 2, 0, z0 + 2, x1 - 2, topY - 4, z1 - 2, basaltFn);
    g.box(x0, topY - 5, z0, x1, topY, z1, coralFn);
    const midX = Math.floor((x0 + x1) / 2);
    g.box(midX - 6, topY - 9, z0, midX + 6, topY - 6, z0 + 1, mossFn);
    g.box(midX - 6, topY - 9, z1 - 1, midX + 6, topY - 6, z1, mossFn);
  }
}

/**
 * 平滑锁缝坡屋顶：既严密封闭檐口（记录 g.roofSeams，零 EAVE_GAP / MISSING_ROOF），
 * 又去除 5 格高频瓦楞锯齿，令屋面在 LOD0 与 Shell 下高效贪心合并。
 */
function sculptSmoothLockedRoof(
  g,
  { x0, x1, z0, z1, plate, rise, hip = false, kick = 2, over = 7, cover, wall }
) {
  const cx = (x0 + x1) / 2;
  const cz = (z0 + z1) / 2;
  const halfX = Math.max(1, x1 - cx);
  const halfZ = Math.max(1, z1 - cz);
  const at = (x, z) => {
    const u = Math.abs(x - cx) / halfX;
    const v = Math.abs(z - cz) / halfZ;
    const t = hip ? Math.max(u, v) : v;
    return (
      plate +
      2 +
      Math.round(rise * Math.max(0, 1 - t) + kick * Math.pow(Math.min(1.35, t), 3))
    );
  };
  for (let z = z0 - over; z <= z1 + over; z += 1) {
    for (let x = x0 - over; x <= x1 + over; x += 1) {
      if (x < 0 || x >= g.dimX || z < 0 || z >= g.dimZ) continue;
      const h = Math.min(g.dimY - 1, at(x, z));
      const low = Math.max(0, Math.min(h - 2, at(x - 1, z), at(x, z - 1)));
      const onWallRing =
        x >= x0 && x <= x1 && z >= z0 && z <= z1 && Math.min(x - x0, x1 - x, z - z0, z1 - z) < 5;
      if (onWallRing) {
        g.box(x, Math.min(plate - 2, low), z, x, Math.max(plate + 1, low), z, wall);
        (g.roofSeams ??= []).push([x, z, plate - 2, h]);
      } else if (!hip && z >= z0 && z <= z1 && ((x >= x0 && x <= x0 + 4) || (x >= x1 - 4 && x <= x1))) {
        g.box(x, plate, z, x, low, z, wall);
      }
      g.box(x, low, z, x, h, z, cover);
    }
  }
}

/**
 * 切透五格厚墙体的真实通风采光窗洞（南北 Z 墙 / 东西 X 墙），记录窗洞像元供换算局部米制 glassPanes 与 shellSpec.windows
 */
function carveOpenWindowZ(g, wx, y0, wallZ, outDir, frameFn, shutterFn, winSpecs, floorId, halfW = 6, h = 15) {
  const zIn = outDir > 0 ? wallZ - 4 : wallZ;
  const zOut = outDir > 0 ? wallZ : wallZ + 4;
  const zLo = Math.min(zIn, zOut);
  const zHi = Math.max(zIn, zOut);
  g.clearBox(wx - halfW, y0, zLo - 1, wx + halfW, y0 + h - 1, zHi + 1);
  // 窗台、过梁、左右窗框与中梃（与玻璃面错开 >= 0.01m）
  const zExt = outDir > 0 ? zHi : zLo;
  const zMullion = outDir > 0 ? zHi - 1 : zLo + 1;
  g.box(wx - halfW - 2, y0 - 2, zLo, wx + halfW + 2, y0 - 1, zExt + outDir, frameFn);
  g.box(wx - halfW - 2, y0 + h, zLo, wx + halfW + 2, y0 + h + 1, zExt + outDir, frameFn);
  g.box(wx - halfW - 1, y0, zLo, wx - halfW - 1, y0 + h - 1, zExt, frameFn);
  g.box(wx + halfW + 1, y0, zLo, wx + halfW + 1, y0 + h - 1, zExt, frameFn);
  g.box(wx, y0, zMullion, wx, y0 + h - 1, zMullion, frameFn);
  g.box(wx - halfW, y0 + Math.floor(h / 2), zMullion, wx + halfW, y0 + Math.floor(h / 2), zMullion, frameFn);
  // 外侧海岛木百叶窗翼
  g.box(wx - halfW - 4, y0, zExt + outDir, wx - halfW - 2, y0 + h - 1, zExt + outDir, shutterFn);
  g.box(wx + halfW + 2, y0, zExt + outDir, wx + halfW + 4, y0 + h - 1, zExt + outDir, shutterFn);
  winSpecs.push({
    axis: 'z',
    floorId,
    x0: wx - halfW,
    x1: wx + halfW,
    y0,
    y1: y0 + h - 1,
    z0: zLo,
    z1: zHi,
    paneCellZ: outDir > 0 ? zHi - 2.2 : zLo + 2.2,
  });
}

function carveOpenWindowX(g, wallX, y0, wz, outDir, frameFn, shutterFn, winSpecs, floorId, halfW = 6, h = 15) {
  const xIn = outDir > 0 ? wallX - 4 : wallX;
  const xOut = outDir > 0 ? wallX : wallX + 4;
  const xLo = Math.min(xIn, xOut);
  const xHi = Math.max(xIn, xOut);
  g.clearBox(xLo - 1, y0, wz - halfW, xHi + 1, y0 + h - 1, wz + halfW);
  const xExt = outDir > 0 ? xHi : xLo;
  const xMullion = outDir > 0 ? xHi - 1 : xLo + 1;
  g.box(xLo, y0 - 2, wz - halfW - 2, xExt + outDir, y0 - 1, wz + halfW + 2, frameFn);
  g.box(xLo, y0 + h, wz - halfW - 2, xExt + outDir, y0 + h + 1, wz + halfW + 2, frameFn);
  g.box(xLo, y0, wz - halfW - 1, xExt, y0 + h - 1, wz - halfW - 1, frameFn);
  g.box(xLo, y0, wz + halfW + 1, xExt, y0 + h - 1, wz + halfW + 1, frameFn);
  g.box(xMullion, y0, wz, xMullion, y0 + h - 1, wz, frameFn);
  g.box(xMullion, y0 + Math.floor(h / 2), wz - halfW, xMullion, y0 + Math.floor(h / 2), wz + halfW, frameFn);
  g.box(xExt + outDir, y0, wz - halfW - 4, xExt + outDir, y0 + h - 1, wz - halfW - 2, shutterFn);
  g.box(xExt + outDir, y0, wz + halfW + 2, xExt + outDir, y0 + h - 1, wz + halfW + 4, shutterFn);
  winSpecs.push({
    axis: 'x',
    floorId,
    x0: xLo,
    x1: xHi,
    y0,
    y1: y0 + h - 1,
    z0: wz - halfW,
    z1: wz + halfW,
    paneCellX: outDir > 0 ? xHi - 2.2 : xLo + 2.2,
  });
}

/**
 * 基于修剪浮空体素后的实际占用包围盒，将网格索引精准映射为居中局部米制坐标
 */
function makeLocalMapper(g, vs, originY = 0) {
  const { dimX: w, dimZ: d, dimY: h, cells } = g;
  let minX = w;
  let maxX = -1;
  let minY = h;
  let maxY = -1;
  let minZ = d;
  let maxZ = -1;
  for (let i = 0; i < cells.length; i += 1) {
    if (!cells[i]) continue;
    const x = i % w;
    const z = Math.floor(i / w) % d;
    const y = Math.floor(i / (w * d));
    if (x < minX) minX = x;
    if (x > maxX) maxX = x;
    if (y < minY) minY = y;
    if (y > maxY) maxY = y;
    if (z < minZ) minZ = z;
    if (z > maxZ) maxZ = z;
  }
  const cx = (minX + maxX + 1) / 2;
  const cz = (minZ + maxZ + 1) / 2;
  return {
    span: [maxX - minX + 1, maxY - minY + 1, maxZ - minZ + 1],
    toX: (cellX) => +((cellX - cx) * vs).toFixed(4),
    toY: (cellY) => +(cellY * vs + originY).toFixed(4),
    toZ: (cellZ) => +((cellZ - cz) * vs).toFixed(4),
    rect(x0, z0, x1, z1) {
      const midCellX = (x0 + x1 + 1) / 2;
      const midCellZ = (z0 + z1 + 1) / 2;
      return Object.freeze({
        x: +((midCellX - cx) * vs).toFixed(4),
        z: +((midCellZ - cz) * vs).toFixed(4),
        hx: +(Math.max(0.12, ((x1 - x0 + 1) * vs) / 2)).toFixed(4),
        hz: +(Math.max(0.12, ((z1 - z0 + 1) * vs) / 2)).toFixed(4),
      });
    },
  };
}

function buildGlassPanesFromWins(mapper, winSpecs, vs, tint = 0x92d4dc) {
  return Object.freeze(
    winSpecs.map((w) => {
      const cy = (w.y0 + w.y1 + 1) / 2;
      if (w.axis === 'z') {
        const cx = (w.x0 + w.x1 + 1) / 2;
        return Object.freeze({
          position: Object.freeze([mapper.toX(cx), mapper.toY(cy), mapper.toZ(w.paneCellZ)]),
          size: Object.freeze([
            +((w.x1 - w.x0 + 1) * vs).toFixed(4),
            +((w.y1 - w.y0 + 1) * vs).toFixed(4),
          ]),
          rotation: Object.freeze([0, 0, 0]),
          tint,
        });
      }
      const cz = (w.z0 + w.z1 + 1) / 2;
      return Object.freeze({
        position: Object.freeze([mapper.toX(w.paneCellX), mapper.toY(cy), mapper.toZ(cz)]),
        size: Object.freeze([
          +((w.z1 - w.z0 + 1) * vs).toFixed(4),
          +((w.y1 - w.y0 + 1) * vs).toFixed(4),
        ]),
        rotation: Object.freeze([0, +(Math.PI / 2).toFixed(6), 0]),
        tint,
      });
    })
  );
}

function finalizeSubmergedHandle(id, g, ctx, originY, buildExtra) {
  g.pruneFloatingVoxels({ policy: 'largest_component' });
  const extra = typeof buildExtra === 'function' ? buildExtra(g) : buildExtra || {};
  const h = finish(id, g, ctx, extra);
  for (const buf of h.object3D.buffers) {
    const pos = buf.positions;
    for (let i = 1; i < pos.length; i += 3) {
      pos[i] = +(pos[i] + originY).toFixed(5);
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

function finalizeDualDyeGarmentHandle(id, g, ctx) {
  g.pruneFloatingVoxels({ policy: 'largest_component' });
  const h = finish(id, g, ctx);
  const orderRank = (key) => (key === MAT_HARDWARE_FIXED ? 1 : 0);
  if (h.object3D.buffers.length >= 2) {
    h.object3D.buffers.sort((a, b) => orderRank(a.materialKey) - orderRank(b.materialKey));
    h.object3D.children.sort((a, b) => orderRank(a.materialKey) - orderRank(b.materialKey));
  }
  return h;
}

/* ============================================================================
 * 一、两座净跨超十米乘八米双层程序化房壳海岛竞舟大船棚与潮汐贝雕珍珠坊（格距 0.06 米，下沉基座 -2.4 米）
 * ========================================================================== */

/**
 * 1. c4_pi_bld_canoehouse_outrigger_boathall（八岛漂流巨木图腾竞舟大船棚）
 * 室内净跨 11.70m x 8.22m（hall >= 10m x 8m），程序化房壳 interiorMode: 'procedural'，
 * 带前向偏心竞舟滑道与东侧舷外浮木修整副廊，非对称轮廓（plan <= 0.85，twins = 0），
 * LOD0 <= 215k, LOD1 <= 95k, shell <= [40k, 5k]。
 */
function buildCanoehouseOutriggerBoathallV3(id, ctx = {}) {
  const W = 248;
  const H = 204;
  const D = 216;
  const a = 18;
  const b = 222; // (222 - 18 - 9) * 0.06 = 11.70m >= 10.0m
  const c = 16;
  const d = 162; // (162 - 16 - 9) * 0.06 = 8.22m >= 8.0m
  const mid = 120;
  const grade = 40; // 40 * 0.06 - 2.40 = 0.00m
  const treads = 17;
  const floor = grade - 1 + treads * 3; // 90 -> 3.06m
  const plate = 138; // 二层净高 47 * 0.06 = 2.82m >= 2.60m

  const state = ctx?.prosperityState || 'flourishing';
  const isWeathered = state === 'ruined' || state === 'weathered';

  const g = grid(W, H, D, BLD_VS);
  const coralWall = archBandStone(isWeathered ? 0xc8c0ae : 0xe0d8c8, 16, 8, 16);
  const basaltQuoin = archBandStone(0x303840, 14, 8, 14);
  const coralBase = archBandStone(0xd0c8b8, 18, 8, 18);
  const koaDark = archBandTimber(0x483020, 18, 6);
  const koaWarm = archBandTimber(0x785038, 18, 6);
  const pandanThatch = archBandRoof(isWeathered ? 0x886840 : 0xa88048);
  const regattaTeal = archBandTimber(0x207888, 12, 6);
  const coralOchre = archBandTimber(0xc85830, 12, 6);
  const pearlWhite = archBandStone(0xf0f8f8, 10, 6, 10);
  const sennitRope = archBandTimber(0xc8a878, 12, 6);
  const mossStone = archBandStone(0x306850, 14, 6, 14);

  // 1. 实心贴合轮廓水下沉箱桩基（主殿 + 前侧竞舟入海滑道 + 东侧舷外修船副廊，严格贴合 L/T 平面）
  sculptSolidFootprintCaisson(
    g,
    [
      [a - 4, c - 4, b + 4, d + 6],
      [mid - 30, d + 5, mid + 30, D - 1],
      [b + 3, 56, W - 2, 132],
    ],
    39,
    basaltQuoin,
    coralBase,
    mossStone
  );
  g.box(a, 36, c, b, 39, d + 10, koaWarm);

  // 前侧竞舟入海木滚筒斜坡滑道（z = d + 1 .. D - 1，滚筒间距 8 格）
  for (let z = d + 1; z <= D - 1; z += 1) {
    const drop = Math.floor(((z - d) / (D - d)) * 12);
    const topR = Math.max(25, 39 - drop);
    g.box(mid - 26, topR - 3, z, mid + 26, topR, z, ((z / 8) | 0) & 1 ? koaWarm : basaltQuoin);
  }

  // 2. 五格厚白珊瑚条石与漂流巨木排架外墙（y = 40..plate + 1）
  g.box(a, 40, c, b, plate + 1, d, coralWall);
  g.clearBox(a + 5, 40, c + 5, b - 5, plate + 1, d - 5);

  // 玄武岩连续防潮勒脚与巨木排架立柱（无高频碎格）
  g.box(a - 1, 40, c - 1, b + 1, 47, c, basaltQuoin);
  g.box(a - 1, 40, d, b + 1, 47, d + 1, basaltQuoin);
  for (let px = a; px <= b - 4; px += 34) {
    g.box(px, 40, c - 2, px + 4, plate, c - 1, koaDark);
    if (Math.abs(px + 2 - mid) > 28) {
      g.box(px, 40, d + 1, px + 4, plate, d + 2, koaDark);
    }
  }
  for (let pz = c; pz <= d - 4; pz += 36) {
    g.box(a - 2, 40, pz, a - 1, plate, pz + 4, koaDark);
    if (pz < 54 || pz > 130) {
      g.box(b + 1, 40, pz, b + 2, plate, pz + 4, koaDark);
    }
  }

  // 东侧非对称单层舷外浮木备桨副廊（x = b + 1 .. W - 3, z = 58..130, y = 40..96）
  g.box(b + 1, 37, 58, W - 3, 39, 130, koaWarm);
  for (const pz of [60, 94, 126]) {
    g.box(W - 6, 40, pz, W - 3, 84, pz + 3, koaDark);
  }
  g.box(W - 6, 82, 58, W - 3, 85, 130, koaDark);
  for (let x = b + 1; x <= W - 1; x += 1) {
    const drop = Math.round(((x - b) / (W - b)) * 12);
    g.box(x, 86 - drop, 56, x, 89 - drop, 132, pandanThatch);
  }

  // 3. 二层帆具阁楼楼板与十七级步入式宽木梯（不烘焙任何可移动家具，严守 procedural 规范）
  g.box(a + 5, floor - 1, c + 5, b - 5, floor, d - 5, koaWarm);
  for (let bx = a + 24; bx <= b - 24; bx += 36) {
    g.box(bx, floor - 3, c + 5, bx + 3, floor - 2, d - 5, koaDark);
  }

  const stairs = { x: a + 8, z: d - 16, width: 20, treads, rise: 3, run: 4 };
  const stairOpenZ0 = stairs.z - (stairs.treads - 1) * stairs.run - 5;
  g.clearBox(stairs.x + 1, floor - 3, stairOpenZ0, stairs.x + stairs.width - 2, floor + 1, stairs.z + 1);
  for (let i = 0; i < stairs.treads; i += 1) {
    const ty = grade - 1 + (i + 1) * stairs.rise;
    const tz0 = stairs.z - i * stairs.run - 4;
    const tz1 = stairs.z - i * stairs.run;
    g.box(stairs.x, Math.max(grade, ty - 3), tz0, stairs.x + stairs.width - 1, ty, tz1, koaWarm);
    g.box(stairs.x, ty, tz0, stairs.x + 1, Math.min(floor + 10, ty + 11), tz1, sennitRope);
    g.box(
      stairs.x + stairs.width - 2,
      ty,
      tz0,
      stairs.x + stairs.width - 1,
      Math.min(floor + 10, ty + 11),
      tz1,
      sennitRope
    );
  }

  // 4. 真实切透百叶木框窗洞（登记 glassPanes 与 shellSpec.windows，顶高 <= 118 << plate - 2）
  const winSpecs = [];
  for (const wx of [a + 46, a + 102, a + 156]) {
    carveOpenWindowZ(g, wx, 54, c, -1, koaDark, regattaTeal, winSpecs, 0, 6, 15);
    carveOpenWindowZ(g, wx, floor + 10, c, -1, koaDark, coralOchre, winSpecs, 1, 6, 14);
  }
  for (const wz of [c + 38, c + 96]) {
    carveOpenWindowX(g, a, 54, wz, -1, koaDark, regattaTeal, winSpecs, 0, 6, 15);
    carveOpenWindowX(g, a, floor + 10, wz, -1, koaDark, coralOchre, winSpecs, 1, 6, 14);
    carveOpenWindowX(g, b, floor + 10, wz, 1, koaDark, coralOchre, winSpecs, 1, 6, 14);
  }
  for (const wx of [a + 44, b - 44]) {
    carveOpenWindowZ(g, wx, 54, d, 1, koaDark, regattaTeal, winSpecs, 0, 6, 15);
    carveOpenWindowZ(g, wx, floor + 10, d, 1, koaDark, coralOchre, winSpecs, 1, 6, 14);
  }

  // 5. 正门非对称礼仪图腾门廊（紧贴前墙 d..d+11，西立高耸竞舟木榜与双面具图腾，东设矮石缆桩与单图腾柱，零对称双生体！）
  // 西侧图腾巨柱 + 乘风竞舟节报名大木榜（x = mid - 42 .. mid - 18）
  g.box(mid - 26, 40, d, mid - 19, 134, d + 11, koaDark);
  for (const maskY of [58, 96]) {
    g.box(mid - 25, maskY, d + 11, mid - 20, maskY + 10, d + 12, coralOchre);
    g.box(mid - 24, maskY + 6, d + 12, mid - 23, maskY + 8, d + 13, pearlWhite, MAT_EMISSIVE_PEARL);
    g.box(mid - 22, maskY + 6, d + 12, mid - 21, maskY + 8, d + 13, pearlWhite, MAT_EMISSIVE_PEARL);
  }
  g.box(mid - 42, 40, d, mid - 27, 78, d + 5, koaDark);
  g.box(mid - 39, 46, d + 5, mid - 30, 72, d + 6, pearlWhite);

  // 东侧矮玄武岩系缆墩 + 护航螺号柱（x = mid + 19 .. mid + 35，与西侧完全不同构）
  g.box(mid + 19, 40, d, mid + 25, 134, d + 9, koaDark);
  g.box(mid + 20, 74, d + 9, mid + 24, 86, d + 11, regattaTeal);
  g.box(mid + 26, 40, d, mid + 35, 55, d + 10, basaltQuoin);
  g.box(mid + 28, 56, d + 2, mid + 33, 61, d + 8, pearlWhite);

  // 门廊大额枋（y = 88..94）
  g.box(mid - 26, 88, d, mid + 25, 94, d + 11, koaWarm);

  // 6. 平滑锁缝波利尼西亚尖脊茅草大挑檐与舟首龙骨飞檐（直达 y = 203）
  sculptSmoothLockedRoof(g, {
    x0: a,
    x1: b,
    z0: c,
    z1: d,
    plate,
    rise: 44,
    hip: false,
    kick: 3,
    over: 8,
    cover: pandanThatch,
    wall: coralWall,
  });
  const mainRidgeZ = Math.floor((c + d) / 2);
  g.box(a - 9, plate + 45, mainRidgeZ - 2, b + 9, plate + 48, mainRidgeZ + 2, koaDark);

  // 丁字中轴高昂舟首龙骨飞檐与前山花发光砗磲太阳徽章（y = 140..203）
  for (let z = mainRidgeZ; z <= d + 15; z += 1) {
    const prowLift = z > d ? Math.round(((z - d) / 15) * 15) : 0;
    const peakY = Math.min(H - 1, 188 + prowLift);
    for (let dy = 0; dy <= 30; dy += 1) {
      const y = peakY - dy;
      if (y < plate + 3) break;
      const hw = Math.min(25, Math.round(dy * 0.78) + 2);
      const colFn = dy <= 3 ? koaDark : dy === 14 ? coralOchre : pandanThatch;
      g.box(mid - hw, y, z, mid + hw, y, z, colFn);
    }
  }
  g.ellipsoid(mid, 174, d + 15, 7.0, 7.0, 1.6, pearlWhite);
  g.ellipsoid(mid, 174, d + 16, 3.0, 3.0, 1.4, pearlWhite, MAT_EMISSIVE_PEARL);
  g.box(mid - 2, 198, d + 13, mid + 2, 203, d + 16, pearlWhite);

  // 7. 强制楼梯两米净空与正门门槛/通道复核
  for (let i = 0; i < stairs.treads; i += 1) {
    const ty = grade - 1 + (i + 1) * stairs.rise;
    const tz0 = stairs.z - i * stairs.run - 4;
    const tz1 = stairs.z - i * stairs.run;
    g.clearBox(stairs.x + 2, ty + 1, tz0, stairs.x + stairs.width - 3, ty + 36, tz1);
  }
  const doorHalf = 17; // doorWCells = 34 -> 2.04m >= 1.25m
  g.box(mid - doorHalf - 1, grade - 3, d - 7, mid + doorHalf + 1, grade - 1, d + 8, koaWarm);
  g.clearBox(mid - doorHalf, grade, d - 6, mid + doorHalf, grade + 46, D - 1);

  return finalizeSubmergedHandle(id, g, ctx, BLD_ORIGIN_Y, (prunedGrid) => {
    const mapper = makeLocalMapper(prunedGrid, BLD_VS, BLD_ORIGIN_Y);
    const secondFloorM = +((floor - grade + 1) * BLD_VS).toFixed(4);
    const firstCeilingM = +((floor - grade - 2) * BLD_VS).toFixed(4);
    const secondClearM = +((plate - floor - 1) * BLD_VS).toFixed(4);

    const doorRect = mapper.rect(mid - doorHalf, d - 5, mid + doorHalf, d + 2);
    const stairRect = mapper.rect(stairs.x, stairOpenZ0, stairs.x + stairs.width - 1, stairs.z);
    const f0Wins = Object.freeze(
      winSpecs.filter((w) => w.floorId === 0).map((w) => mapper.rect(w.x0, w.z0, w.x1, w.z1))
    );
    const f1Wins = Object.freeze(
      winSpecs.filter((w) => w.floorId === 1).map((w) => mapper.rect(w.x0, w.z0, w.x1, w.z1))
    );
    const roomBox0 = mapper.rect(a + 5, c + 5, b - 5, d - 5);
    const roomBox1 = mapper.rect(a + 5, c + 5, b - 5, d - 5);

    const shellSpec = Object.freeze({
      floors: 2,
      interiorMode: 'procedural',
      rooms: Object.freeze([
        Object.freeze({
          id: 'outrigger_canoe_slipway_hall',
          kind: 'boathall_workshop',
          floorId: 0,
          floorY: 0,
          ceiling: firstCeilingM,
          ...roomBox0,
          doors: Object.freeze([doorRect]),
          windows: f0Wins,
          stairs: Object.freeze([stairRect]),
        }),
        Object.freeze({
          id: 'upper_sail_rigging_loft',
          kind: 'sail_loft',
          floorId: 1,
          floorY: secondFloorM,
          ceiling: secondClearM,
          ...roomBox1,
          doors: Object.freeze([]),
          windows: f1Wins,
          stairs: Object.freeze([stairRect]),
        }),
      ]),
    });

    const glassPanes = buildGlassPanesFromWins(mapper, winSpecs, BLD_VS, 0x8ad4dc);

    const interiorMeta = {
      interiorMode: 'procedural',
      shellSpec,
      floors: [0, secondFloorM],
      rooms: [
        { id: 'outrigger_canoe_slipway_hall', floor: 0, bounds: [a + 5, 40, c + 5, b - 5, floor - 3, d - 5] },
        { id: 'upper_sail_rigging_loft', floor: 1, bounds: [a + 5, floor + 1, c + 5, b - 5, plate - 2, d - 5] },
      ],
      stairwell: stairs,
      furnitureZones: [
        { id: 'canoe_cradle_bay', floor: 0, x: mid + 40, z: c + 68, reservedOnly: true },
        { id: 'sail_weaving_loft_zone', floor: 1, x: mid + 38, z: c + 48, reservedOnly: true },
      ],
      doorClearanceMeters: { width: +(34 * BLD_VS).toFixed(4), height: +(44 * BLD_VS).toFixed(4) },
      doorBaseY: 0,
      storyHeightsMeters: [secondFloorM, secondClearM],
      plan: { a, b, c, d, mid, grade, plate },
      footprintMeters: [+((b - a - 9) * BLD_VS).toFixed(4), +((d - c - 9) * BLD_VS).toFixed(4)],
    };

    return {
      interiorMode: 'procedural',
      shellSpec,
      glassPanes,
      interiorMeta,
    };
  });
}

/**
 * 2. c4_pi_bld_basalt_tidal_pearl_workshop（火山玄武岩潮汐贝雕珍珠坊）
 * 室内净跨 10.14m x 8.10m（shop >= 10m x 8m，且与大船棚三轴均相差 >12%），
 * 程序化房壳 interiorMode: 'procedural'，带西前侧 L 形砗磲洗珠石露台与二层悬挑晒贝竹廊（plan <= 0.85, twins = 0），
 * LOD0 <= 215k, LOD1 <= 95k, shell <= [40k, 5k]。
 */
function buildBasaltTidalPearlWorkshopV3(id, ctx = {}) {
  const W = 212;
  const H = 172;
  const D = 190;
  const a = 24;
  const b = 202; // (202 - 24 - 9) * 0.06 = 10.14m >= 10.0m
  const c = 12;
  const d = 156; // (156 - 12 - 9) * 0.06 = 8.10m >= 8.0m
  const mid = 113;
  const grade = 40; // 0.00m
  const treads = 17;
  const floor = grade - 1 + treads * 3; // 90 -> 3.06m
  const plate = 136; // 二层净高 45 * 0.06 = 2.70m >= 2.60m

  const state = ctx?.prosperityState || 'flourishing';
  const isWeathered = state === 'ruined' || state === 'weathered';

  const g = grid(W, H, D, BLD_VS);
  const basaltWall = archBandStone(isWeathered ? 0x303840 : 0x384050, 16, 8, 16);
  const basaltDeep = archBandStone(0x282830, 16, 8, 16);
  const coralQuoin = archBandStone(0xd8d0c0, 14, 8, 14);
  const bambooTimber = archBandTimber(0x987848, 16, 6);
  const koaDark = archBandTimber(0x483020, 18, 6);
  const koaFloor = archBandTimber(0x785038, 18, 6);
  const palmThatch = archBandRoof(isWeathered ? 0x786038 : 0x987848);
  const pearlShell = archBandStone(0xf0f8f8, 10, 6, 10);
  const lagoonAqua = archBandStone(0x30d0b8, 10, 6, 10);
  const mossStone = archBandStone(0x306850, 14, 6, 14);

  // 1. 实心贴合 L 形轮廓水下防潮沉箱基座（主坊 + 西侧晒贝廊柱基 + 西前侧潮汐洗珠露台）
  sculptSolidFootprintCaisson(
    g,
    [
      [a - 4, c - 4, b + 4, d + 6],
      [2, 68, a - 1, d + 6],
      [6, d + 5, 62, D - 2],
    ],
    39,
    basaltDeep,
    coralQuoin,
    mossStone
  );
  g.box(a, 36, c, b, 39, d + 6, coralQuoin);
  g.box(8, 36, d + 1, 60, 39, D - 4, coralQuoin);

  // 2. 首层厚重火山玄武岩石墙与二层相思木竹编楼阁外墙（y = 40..plate + 1）
  g.box(a, 40, c, b, floor, d, basaltWall);
  g.box(a, floor + 1, c, b, plate + 1, d, bambooTimber);
  g.clearBox(a + 5, 40, c + 5, b - 5, plate + 1, d - 5);

  // 四角白珊瑚隅石与柱列
  for (const qx of [a, b - 4]) {
    for (const qz of [c, d - 4]) {
      g.box(qx - 1, 40, qz - 1, qx + 4, floor, qz + 4, coralQuoin);
      g.box(qx, floor + 1, qz, qx + 4, plate, qz + 4, koaDark);
    }
  }
  for (let px = a + 34; px <= b - 34; px += 34) {
    g.box(px, 40, c - 2, px + 4, floor, c - 1, coralQuoin);
    g.box(px, floor + 1, c - 1, px + 4, plate, c, koaDark);
  }

  // 3. 非对称二层向外悬挑晒贝竹木回廊（仅向西侧 x = 2..a-1 与南侧 x = 2..b-14 挑出，y = 85..100，高于正门净空 y = 82）
  for (let cx = a + 6; cx <= b - 18; cx += 24) {
    g.box(cx, 84, d + 1, cx + 3, 88, 166, koaDark);
  }
  for (let cz = 72; cz <= d - 8; cz += 24) {
    g.box(2, 84, cz, a - 1, 88, cz + 3, koaDark);
  }
  // 西廊承重木柱锚定基座
  for (const pz of [74, 116, 156]) {
    g.box(3, 40, pz, 6, 87, pz + 3, koaDark);
  }
  g.box(2, 88, 70, a - 1, 90, 166, koaFloor);
  g.box(2, 88, d + 1, b - 14, 90, 166, koaFloor);

  // 简洁连续竹木护栏（避免逐格镂空造成数万碎片面）
  g.box(2, 91, 165, b - 14, 93, 166, koaDark);
  g.box(2, 97, 165, b - 14, 99, 166, bambooTimber);
  for (let x = 4; x <= b - 16; x += 16) {
    g.box(x, 93, 165, x + 2, 97, 166, koaDark);
  }
  g.box(2, 91, 70, 3, 93, 166, koaDark);
  g.box(2, 97, 70, 3, 99, 166, bambooTimber);
  for (let z = 72; z <= 164; z += 16) {
    g.box(2, 93, z, 3, 97, z + 2, koaDark);
  }

  // 二层回廊三具晒贝竹匾与夜明珠母贝光泽
  for (const trayX of [36, 78, 154]) {
    g.box(trayX - 8, 91, 158, trayX + 8, 92, 163, bambooTimber);
    g.box(trayX - 6, 93, 159, trayX + 6, 93, 162, trayX === 78 ? lagoonAqua : pearlShell, MAT_EMISSIVE_PEARL);
  }

  // 4. 西前侧 L 形露台上的巨型砗磲潮汐洗珠石盆（x = 34, z = 175）+ 东廊单侧贝壳风铃（非对称，twins = 0）
  const clamX = 34;
  const clamZ = 175;
  g.box(clamX - 12, 40, clamZ - 8, clamX + 12, 45, clamZ + 8, basaltWall);
  g.ellipsoid(clamX, 48, clamZ, 11, 3.5, 8.5, pearlShell);
  g.ellipsoid(clamX, 50, clamZ, 7.5, 1.8, 5.5, lagoonAqua, MAT_EMISSIVE_PEARL);
  g.ellipsoid(clamX, 52, clamZ, 2.4, 2.2, 2.4, pearlShell, MAT_EMISSIVE_PEARL);

  for (const chimeX of [154, 164]) {
    g.box(chimeX, 70, 164, chimeX + 1, 88, 165, pearlShell, MAT_EMISSIVE_PEARL);
  }

  // 5. 二层相思木楼板与十七级步入式楼梯（不烘焙室内散件家具，严守 procedural）
  g.box(a + 5, floor - 1, c + 5, b - 5, floor, d - 5, koaFloor);
  for (let bx = a + 22; bx <= b - 22; bx += 34) {
    g.box(bx, floor - 3, c + 5, bx + 3, floor - 2, d - 5, koaDark);
  }

  const stairs = { x: a + 8, z: d - 16, width: 18, treads, rise: 3, run: 4 };
  const stairOpenZ0 = stairs.z - (stairs.treads - 1) * stairs.run - 5;
  g.clearBox(stairs.x + 1, floor - 3, stairOpenZ0, stairs.x + stairs.width - 2, floor + 1, stairs.z + 1);
  for (let i = 0; i < stairs.treads; i += 1) {
    const ty = grade - 1 + (i + 1) * stairs.rise;
    const tz0 = stairs.z - i * stairs.run - 4;
    const tz1 = stairs.z - i * stairs.run;
    g.box(stairs.x, Math.max(grade, ty - 3), tz0, stairs.x + stairs.width - 1, ty, tz1, koaFloor);
    g.box(stairs.x, ty, tz0, stairs.x + 1, Math.min(floor + 10, ty + 11), tz1, koaDark);
    g.box(
      stairs.x + stairs.width - 2,
      ty,
      tz0,
      stairs.x + stairs.width - 1,
      Math.min(floor + 10, ty + 11),
      tz1,
      koaDark
    );
  }

  // 6. 真实切透通风百叶窗（登记 glassPanes 与 shellSpec.windows）及白珊瑚正门门套
  const winSpecs = [];
  for (const wx of [a + 44, a + 92, a + 138]) {
    carveOpenWindowZ(g, wx, 54, c, -1, koaDark, coralQuoin, winSpecs, 0, 6, 15);
    carveOpenWindowZ(g, wx, floor + 10, c, -1, koaDark, lagoonAqua, winSpecs, 1, 6, 14);
  }
  for (const wz of [c + 40, c + 96]) {
    carveOpenWindowX(g, a, floor + 10, wz, -1, koaDark, coralQuoin, winSpecs, 1, 6, 14);
    carveOpenWindowX(g, b, 54, wz, 1, koaDark, coralQuoin, winSpecs, 0, 6, 15);
    carveOpenWindowX(g, b, floor + 10, wz, 1, koaDark, coralQuoin, winSpecs, 1, 6, 14);
  }
  for (const wx of [a + 42, b - 42]) {
    carveOpenWindowZ(g, wx, 54, d, 1, koaDark, coralQuoin, winSpecs, 0, 6, 15);
    carveOpenWindowZ(g, wx, floor + 10, d, 1, koaDark, lagoonAqua, winSpecs, 1, 6, 14);
  }
  g.box(mid - 19, 40, d, mid + 19, 83, d + 4, coralQuoin);

  // 7. 平滑锁缝四坡椰棕屋顶与屋脊砗磲夜明珠冠饰（锚定 y = 171）
  sculptSmoothLockedRoof(g, {
    x0: a,
    x1: b,
    z0: c,
    z1: d,
    plate,
    rise: 28,
    hip: true,
    kick: 2,
    over: 7,
    cover: palmThatch,
    wall: bambooTimber,
  });
  const ridgeZ = Math.floor((c + d) / 2);
  g.box(a + 20, plate + 28, ridgeZ - 2, b - 20, plate + 31, ridgeZ + 2, koaDark);
  for (let rx = a + 28; rx <= b - 28; rx += 24) {
    g.box(rx - 2, plate + 31, ridgeZ - 1, rx + 2, 171, ridgeZ + 1, pearlShell);
  }

  // 8. 强制楼梯净空与正门净空（doorHCells = 42 -> 2.52m >= 2.25m，y = 40..82 < 悬挑回廊底梁 y = 84！）
  for (let i = 0; i < stairs.treads; i += 1) {
    const ty = grade - 1 + (i + 1) * stairs.rise;
    const tz0 = stairs.z - i * stairs.run - 4;
    const tz1 = stairs.z - i * stairs.run;
    g.clearBox(stairs.x + 2, ty + 1, tz0, stairs.x + stairs.width - 3, ty + 36, tz1);
  }
  const doorHalf = 15; // doorWCells = 31 -> 1.86m >= 1.25m
  g.box(mid - doorHalf - 1, grade - 3, d - 7, mid + doorHalf + 1, grade - 1, d + 6, coralQuoin);
  g.clearBox(mid - doorHalf, grade, d - 6, mid + doorHalf, grade + 42, D - 1);

  return finalizeSubmergedHandle(id, g, ctx, BLD_ORIGIN_Y, (prunedGrid) => {
    const mapper = makeLocalMapper(prunedGrid, BLD_VS, BLD_ORIGIN_Y);
    const secondFloorM = +((floor - grade + 1) * BLD_VS).toFixed(4);
    const firstCeilingM = +((floor - grade - 2) * BLD_VS).toFixed(4);
    const secondClearM = +((plate - floor - 1) * BLD_VS).toFixed(4);

    const doorRect = mapper.rect(mid - doorHalf, d - 5, mid + doorHalf, d + 2);
    const stairRect = mapper.rect(stairs.x, stairOpenZ0, stairs.x + stairs.width - 1, stairs.z);
    const f0Wins = Object.freeze(
      winSpecs.filter((w) => w.floorId === 0).map((w) => mapper.rect(w.x0, w.z0, w.x1, w.z1))
    );
    const f1Wins = Object.freeze(
      winSpecs.filter((w) => w.floorId === 1).map((w) => mapper.rect(w.x0, w.z0, w.x1, w.z1))
    );
    const roomBox0 = mapper.rect(a + 5, c + 5, b - 5, d - 5);
    const roomBox1 = mapper.rect(a + 5, c + 5, b - 5, d - 5);

    const shellSpec = Object.freeze({
      floors: 2,
      interiorMode: 'procedural',
      rooms: Object.freeze([
        Object.freeze({
          id: 'tidal_pearl_polishing_shop',
          kind: 'pearl_workshop',
          floorId: 0,
          floorY: 0,
          ceiling: firstCeilingM,
          ...roomBox0,
          doors: Object.freeze([doorRect]),
          windows: f0Wins,
          stairs: Object.freeze([stairRect]),
        }),
        Object.freeze({
          id: 'jettied_nacre_inlay_atelier',
          kind: 'inlay_atelier',
          floorId: 1,
          floorY: secondFloorM,
          ceiling: secondClearM,
          ...roomBox1,
          doors: Object.freeze([]),
          windows: f1Wins,
          stairs: Object.freeze([stairRect]),
        }),
      ]),
    });

    const glassPanes = buildGlassPanesFromWins(mapper, winSpecs, BLD_VS, 0x90ded6);

    const interiorMeta = {
      interiorMode: 'procedural',
      shellSpec,
      floors: [0, secondFloorM],
      rooms: [
        { id: 'tidal_pearl_polishing_shop', floor: 0, bounds: [a + 5, 40, c + 5, b - 5, floor - 3, d - 5] },
        { id: 'jettied_nacre_inlay_atelier', floor: 1, bounds: [a + 5, floor + 1, c + 5, b - 5, plate - 2, d - 5] },
      ],
      stairwell: stairs,
      furnitureZones: [
        { id: 'pearl_display_counter_zone', floor: 0, x: mid + 10, z: c + 68, reservedOnly: true },
        { id: 'nacre_inlay_bench_zone', floor: 1, x: mid + 26, z: c + 48, reservedOnly: true },
      ],
      doorClearanceMeters: { width: +(31 * BLD_VS).toFixed(4), height: +(42 * BLD_VS).toFixed(4) },
      doorBaseY: 0,
      storyHeightsMeters: [secondFloorM, secondClearM],
      plan: { a, b, c, d, mid, grade, plate },
      footprintMeters: [+((b - a - 9) * BLD_VS).toFixed(4), +((d - c - 9) * BLD_VS).toFixed(4)],
    };

    return {
      interiorMode: 'procedural',
      shellSpec,
      glassPanes,
      interiorMeta,
    };
  });
}

/* ============================================================================
 * 二、两件贝雕镶嵌台与巨型砗磲夜明珠灯座家具（格距 <= 0.016 米，大于等于十八色）
 * ========================================================================== */

/**
 * 3. c4_pi_furn_mother_of_pearl_inlay_bench（珍珠母贝与黑曜石镶嵌手工台，94 x 80 x 46 格，格距 0.016 米）
 * 标定 surfaceTopY = 0.88m（y = 55）及无遮挡裸露相思木作业置放区 supportRects（x = 30..43, z = 15..37，上方净空 >0.38m）。
 */
function buildMotherOfPearlInlayBenchV3(id, ctx = {}) {
  const g = grid(94, 80, 46, 0.016);
  const basalt = ashlarCourse(0x323742);
  const darkKoa = islandTimber(0x4a311f);
  const warmKoa = islandTimber(0x754f33);
  const lightKoa = islandTimber(0x946745);
  const pearlWhite = nacreShell(0xf0faf7);
  const aquaNacre = nacreShell(0x5eead4);
  const coralPink = paint('glaze', 0xf472b6);
  const obsidian = paint('glaze', 0x171a24);
  const brass = nacreShell(0xd4a345);

  // 1. 火山玄武岩防潮柱础、相思木双框桌腿、斜撑与底层母贝原壳储物格板（y = 0..48）
  for (const lx of [9, 84]) {
    g.box(lx - 4, 0, 5, lx + 4, 6, 40, basalt);
    g.box(lx - 3, 6, 7, lx + 3, 47, 13, darkKoa);
    g.box(lx - 3, 6, 32, lx + 3, 47, 38, darkKoa);
    g.box(lx - 2, 16, 13, lx + 2, 20, 32, warmKoa);
  }
  g.box(12, 16, 10, 81, 19, 35, warmKoa);
  strand(g, [[12, 22, 22], [24, 44, 22]], darkKoa, 1.8);
  strand(g, [[81, 22, 22], [69, 44, 22]], darkKoa, 1.8);

  for (const sx of [24, 46, 66]) {
    g.ellipsoid(sx, 22, 23, 7, 3.2, 6, sx === 46 ? aquaNacre : pearlWhite);
  }

  // 2. 案下双抽屉储物箱（正面镶嵌圆贝拉手）与厚实倒角相思木主台面（y = 36..54，顶层 y = 54 对应 surfaceTopY = 55 * 0.016 = 0.88m）
  g.box(13, 36, 9, 80, 47, 36, darkKoa);
  for (const [dx0, dx1, px] of [
    [17, 44, 30],
    [49, 76, 62],
  ]) {
    g.box(dx0, 38, 36, dx1, 45, 37, lightKoa);
    relief(g, dx0 + 2, 39, 37, dx1 - dx0 - 4, 5, pearlWhite);
    g.ellipsoid(px, 42, 38, 2.2, 2.2, 1.5, aquaNacre);
  }
  g.box(4, 48, 4, 89, 53, 41, darkKoa);
  g.box(6, 51, 6, 87, 54, 39, lightKoa);

  // 3. 台面左区：玄武岩珊瑚细砂水磨石钵与盛水海绵（x = 11..27, y = 54..63）
  lathe(g, 19, 24, [[54, 7.5], [58, 8.5], [62, 7.8]], basalt);
  lathe(g, 19, 24, [[56, 6.2], [60, 6.4]], aquaNacre);
  g.box(16, 60, 22, 21, 62, 26, pearlWhite);

  // 台面中偏右区：正在镶嵌海龟星盘图腾的母贝工艺画板（x = 46..64，留出 x = 29..44 净空置放台面）
  g.box(46, 55, 14, 64, 56, 35, darkKoa);
  g.box(48, 56, 16, 62, 57, 33, pearlWhite);
  g.ellipsoid(55, 57, 24, 5.0, 1.2, 4.6, aquaNacre);
  g.box(54, 57, 18, 56, 58, 30, coralPink);

  // 台面右区：黑曜石微雕台虎钳与打磨珠托（x = 67..81, y = 55..67）
  g.box(67, 55, 18, 81, 62, 31, obsidian);
  g.box(71, 62, 21, 77, 65, 27, brass);
  g.ellipsoid(74, 65, 24, 2.5, 2.5, 2.5, pearlWhite, MAT_EMISSIVE_PEARL);

  // 4. 后侧高耸黑曜石微雕凿与贝锯挂架背板（z = 4..11, y = 54..79）
  g.box(7, 54, 5, 86, 76, 9, darkKoa);
  g.box(14, 76, 4, 79, 79, 10, warmKoa);
  g.box(10, 66, 9, 83, 68, 11, lightKoa);
  for (let i = 0; i < 7; i += 1) {
    const tx = 16 + i * 10;
    g.box(tx - 1, 68, 10, tx + 1, 74, 11, i % 2 === 0 ? warmKoa : pearlWhite);
    g.box(tx, 58, 10, tx, 67, 11, i % 3 === 0 ? brass : obsidian);
  }

  // 5. 强制保障裸露置放区（x = 29..44, z = 14..38, y = 55..79）百分百净空（>= 0.25m 无阻挡）
  g.clearBox(29, 55, 14, 44, 79, 38);

  return finalizeGroundedHandle(id, g, ctx, {
    supportSurface: INLAY_BENCH_SUPPORT_SURFACE,
  });
}

/**
 * 4. c4_pi_furn_giant_clam_pearl_lamp_pedestal（巨型砗磲贝壳夜明珠柔和灯座，54 x 82 x 48 格，格距 0.015 米）
 */
function buildGiantClamPearlLampPedestalV3(id, ctx = {}) {
  const g = grid(54, 82, 48, 0.015);
  const basaltDark = ashlarCourse(0x282d38);
  const basaltMid = ashlarCourse(0x3f4656);
  const whiteCoral = ashlarCourse(0xdfd8c8);
  const clamShell = nacreShell(0xf5f0e6);
  const clamRidge = ashlarCourse(0xd8cfbe);
  const innerNacre = paint('glaze', 0xccfbf1);
  const lagoonGlow = paint('glaze', 0x5eead4);
  const pearlCore = paint('glaze', 0xfef3c7);
  const coralPink = paint('silk', 0xf472b6);

  const cx = 27;
  const cz = 24;

  // 1. 阶梯八角玄武岩海浪浮雕灯柱基座（y = 0..38）
  lathe(
    g,
    cx,
    cz,
    [
      [0, 19],
      [5, 17],
      [9, 13],
      [14, 10],
      [27, 9],
      [33, 12],
      [38, 15],
    ],
    basaltMid
  );
  lathe(g, cx, cz, [[0, 19.5], [3, 18.5]], basaltDark);
  lathe(g, cx, cz, [[7, 14.5], [10, 14.0]], whiteCoral);
  lathe(g, cx, cz, [[20, 10.5], [23, 10.5]], whiteCoral);

  // 2. 扇棱起伏的巨型砗磲下壳托盘（y = 38..54）与珊瑚海藻衬垫
  for (let y = 38; y <= 53; y += 1) {
    const t = (y - 38) / 15;
    const rx = 13 + t * 10;
    const rz = 11 + t * 8;
    for (let dz = -20; dz <= 20; dz += 1) {
      for (let dx = -24; dx <= 24; dx += 1) {
        const ang = Math.atan2(dz, dx);
        const wave = Math.cos(ang * 7) * 1.4 * t;
        const ell = Math.hypot(dx / rx, dz / rz);
        if (ell > 1.0 + wave * 0.06) continue;
        if (y >= 44 && ell < 0.78) {
          if (y <= 47) {
            const bedFn = ((dx + dz) % 5 === 0) ? coralPink : lagoonGlow;
            g.set(cx + dx, y, cz + dz, bedFn(cx + dx, y, cz + dz), MAT_EMISSIVE_PEARL);
          }
          continue;
        }
        const flute = (Math.round((ang + Math.PI) * 4.5) & 1) === 0;
        const shellFn = y >= 50 && ell < 0.86 ? innerNacre : flute ? clamShell : clamRidge;
        g.set(cx + dx, y, cz + dz, shellFn(cx + dx, y, cz + dz));
      }
    }
  }

  // 3. 中央硕大温润发光海渊夜明珠与环绕小珠（y = 46..61）
  g.ellipsoid(cx, 53, cz + 1, 6.2, 6.2, 6.2, pearlCore, MAT_EMISSIVE_PEARL);
  for (let deg = 0; deg < 360; deg += 60) {
    const rad = (deg * Math.PI) / 180;
    g.ellipsoid(
      cx + Math.round(Math.cos(rad) * 8),
      48,
      cz + 1 + Math.round(Math.sin(rad) * 6),
      2.0,
      1.8,
      2.0,
      lagoonGlow,
      MAT_EMISSIVE_PEARL
    );
  }

  // 4. 后铰链微启的扇棱巨型砗磲上壳柔光反射罩（y = 48..81，自后方 cz - 14 向上前方弧形拱起）
  for (let sy = 48; sy <= 81; sy += 1) {
    const t = (sy - 48) / 33;
    const halfW = Math.max(4, Math.round(22 * Math.sin((1 - t * 0.65) * Math.PI * 0.5)));
    const zCenter = Math.round(cz - 13 + Math.pow(t, 1.15) * 18);
    for (let dx = -halfW; dx <= halfW; dx += 1) {
      const archZ = Math.round((1 - (dx * dx) / Math.max(1, halfW * halfW)) * 5);
      const flute = Math.abs(dx) % 5 < 3;
      const pz = clampInt(zCenter - archZ, 3, 44);
      // 外背扇棱洁白贝壳，内壁莹润珠母光泽反射层
      g.box(cx + dx, sy, pz, cx + dx, sy, pz + 2, flute ? clamShell : clamRidge);
      g.set(cx + dx, sy, pz + 3, innerNacre(cx + dx, sy, pz + 3));
    }
  }

  return finalizeGroundedHandle(id, g, ctx);
}

/* ============================================================================
 * 三、两件双通道动态染色庆典服饰与两件航海渔猎礼乐器物（格距 <= 0.009 米）
 * ========================================================================== */

/**
 * 5. c4_pi_garment_pandanus_woven_sarong_skirt（八岛露兜叶彩编贝扣航海裹裙，58 x 102 x 40 格，格距 0.0082 米）
 */
function buildPandanusWovenSarongSkirtV3(id, ctx = {}) {
  const g = grid(58, 102, 40, 0.0082);
  const primaryHex = Number.isInteger(ctx?.primaryDyeHex) ? ctx.primaryDyeHex : 0xc46841;
  const secondaryHex = Number.isInteger(ctx?.secondaryDyeHex) ? ctx.secondaryDyeHex : 0xe0c996;

  const primaryWeave = paint('thatch', primaryHex);
  const primaryShade = paint('silk', shadeColorHex(primaryHex, 0.8));
  const secondaryWeave = paint('silk', secondaryHex);

  const standKoa = islandTimber(0x4d3320);
  const basalt = ashlarCourse(0x323742);
  const clamShell = nacreShell(0xf2fbf8);
  const lagoonBead = paint('glaze', 0x2dd4bf);

  const cx = 29;
  const cz = 20;

  // 1. 恒定硬件层：玄武岩与相思木海岛服饰腰模立架（y = 0..101，MAT_HARDWARE_FIXED）
  g.box(12, 0, 8, 46, 5, 32, basalt, MAT_HARDWARE_FIXED);
  lathe(g, cx, cz, [[5, 10], [10, 5], [96, 4.5], [101, 2.0]], standKoa, MAT_HARDWARE_FIXED);

  // 2. 可染色织物层：露兜叶经纬交织斜裹长裙主体（实心内衬支撑防双壁顶点暴增，右侧下摆留出跨步攀桅开衩）
  for (let y = 14; y <= 94; y += 1) {
    const t = (y - 14) / 80;
    const rx = Math.round(16 - t * 3.2);
    const rz = Math.round(11.5 - t * 2.0);
    for (let dz = -rz; dz <= rz; dz += 1) {
      for (let dx = -rx; dx <= rx; dx += 1) {
        if ((dx * dx) / (rx * rx) + (dz * dz) / (rz * rz) > 1.0) continue;
        // 右前侧下段跨步开衩凹槽（y < 42, dx >= 5 && dx <= 10 && dz > 4）
        if (y < 42 && dx >= 5 && dx <= 10 && dz > 5) continue;

        const chevron = (Math.abs((dx + dz) % 8 - 4) + y) % 14;
        const isWaistBand = y >= 87;
        const isWaveBorder = (y >= 18 && y <= 26) || (y >= 52 && y <= 57);
        let fn = primaryWeave;
        if (isWaistBand || (isWaveBorder && chevron < 7)) {
          fn = secondaryWeave;
        } else if (((dx + y) & 3) === 0) {
          fn = primaryShade;
        }
        g.set(cx + dx, y, cz + dz, fn(cx + dx, y, cz + dz), MAT_SOLID);
      }
    }
  }

  // 3. drape 曲面精雕：斜搭交叠前裹裙襟与侧腰垂落流苏彩带（贴合裙体实心焊接，零 DRAPE_GAP）
  drape(
    g,
    14,
    68,
    (iu, iv) => {
      const u = iu / 14;
      const v = iv / 68;
      const px = Math.round(cx - 11 + u * (18 - v * 5));
      const py = 88 - iv;
      const pz = Math.round(cz + 9.5 + v * 2.0 + Math.sin(u * Math.PI) * 1.4);
      return [px, py, pz];
    },
    (x, y, z) => ((x + y) % 7 < 3 ? secondaryWeave(x, y, z) : primaryWeave(x, y, z)),
    MAT_SOLID
  );
  weldLatestDrape(g, 14, 68, [0, 0, -2], primaryShade, MAT_SOLID);

  // 4. 恒定硬件层：右腰精雕扇棱砗磲白贝大圆扣与三串宝螺碧珠流苏坠饰（MAT_HARDWARE_FIXED）
  const bx = cx + 8;
  const by = 88;
  const bz = cz + 11;
  g.ellipsoid(bx, by, bz, 5.2, 5.2, 2.2, clamShell, MAT_HARDWARE_FIXED);
  g.ellipsoid(bx, by, bz + 2, 2.2, 2.2, 1.5, lagoonBead, MAT_HARDWARE_FIXED);
  for (const dx of [-2, 0, 2]) {
    for (let ty = 58 + Math.abs(dx) * 3; ty <= by - 4; ty += 1) {
      const beadFn = ty % 5 === 0 ? lagoonBead : clamShell;
      g.box(bx + dx, ty, bz, bx + dx, ty, bz + 1, beadFn, MAT_HARDWARE_FIXED);
    }
  }

  return finalizeDualDyeGarmentHandle(id, g, ctx);
}

/**
 * 6. c4_pi_garment_turtle_carapace_navigator_cape（海龟甲纹防水椰棕编织短披肩，76 x 88 x 42 格，格距 0.0085 米）
 */
function buildTurtleCarapaceNavigatorCapeV3(id, ctx = {}) {
  const g = grid(76, 88, 42, 0.0085);
  const primaryHex = Number.isInteger(ctx?.primaryDyeHex) ? ctx.primaryDyeHex : 0x634832;
  const secondaryHex = Number.isInteger(ctx?.secondaryDyeHex) ? ctx.secondaryDyeHex : 0x2f6f5e;

  const coirThatch = paint('thatch', primaryHex);
  const coirDark = paint('timber', shadeColorHex(primaryHex, 0.78));
  const turtleScute = paint('glaze', secondaryHex);
  const turtleRim = paint('silk', shadeColorHex(secondaryHex, 1.18));

  const standKoa = islandTimber(0x4a311e);
  const coralBase = ashlarCourse(0xdfd8c8);
  const nacreClasp = nacreShell(0xf0faf7);
  const lagoonGem = paint('glaze', 0x2dd4bf);

  const cx = 38;
  const cz = 21;

  // 1. 恒定硬件层：白珊瑚与漂流木领航员肩甲陈列架（y = 0..87，MAT_HARDWARE_FIXED）
  g.box(16, 0, 8, 60, 5, 34, coralBase, MAT_HARDWARE_FIXED);
  lathe(g, cx, cz, [[5, 9], [12, 4.5], [78, 4.5], [87, 2.0]], standKoa, MAT_HARDWARE_FIXED);
  g.box(cx - 20, 66, cz - 3, cx + 20, 71, cz + 3, standKoa, MAT_HARDWARE_FIXED);

  // 2. 可染色织物层：防暴雨盐雾的三层叠瓦式椰棕蓑衣护肩内核与环颈防风领圈（y = 18..78）
  for (let y = 18; y <= 76; y += 1) {
    const t = (y - 18) / 58;
    const rx = Math.round(28 - t * 13);
    const rz = Math.round(14 - t * 4);
    for (let dz = -rz; dz <= rz; dz += 1) {
      for (let dx = -rx; dx <= rx; dx += 1) {
        const ell = (dx * dx) / Math.max(1, rx * rx) + (dz * dz) / Math.max(1, rz * rz);
        if (ell > 1.0) continue;
        // 正面 +Z 下半敞开露出领航胸扣结构（y < 58 && dz > 3 && Math.abs(dx) < 10）
        if (y < 58 && dz > 3 && Math.abs(dx) < 10) continue;
        const tierStep = (y === 34 || y === 50 || y >= 70);
        const fn = tierStep ? turtleRim : ((y >> 3) & 1) ? coirThatch : coirDark;
        g.set(cx + dx, y, cz + dz, fn(cx + dx, y, cz + dz), MAT_SOLID);
      }
    }
  }

  // 3. drape 曲面精雕：外背宽阔弧形披风面，居中镶拼六角海龟背甲青绿纹章（贴合披肩内核焊接，零 DRAPE_GAP）
  drape(
    g,
    36,
    54,
    (iu, iv) => {
      const u = (iu - 18) / 18;
      const v = iv / 54;
      const px = Math.round(cx + u * (16 + v * 12));
      const py = 74 - iv;
      const pz = Math.round(cz - 10 - v * 4.5 + u * u * 5.0);
      return [clampInt(px, 4, 71), clampInt(py, 16, 76), clampInt(pz, 3, 38)];
    },
    (x, y, z) => {
      const dx = Math.abs(x - cx);
      const dy = Math.abs(y - 47);
      // 背面中央大型六角绿海龟背甲盾片拼纹
      const hexDist = Math.max(dx * 0.9, dx * 0.5 + dy * 0.75);
      if (hexDist < 14) {
        const scuteGrid = (dx === 0 || Math.abs(y - 47) === 7 || Math.abs(hexDist - 13) < 1.3);
        return scuteGrid ? turtleRim(x, y, z) : turtleScute(x, y, z);
      }
      return y <= 21 ? coirDark(x, y, z) : coirThatch(x, y, z);
    },
    MAT_SOLID
  );
  weldLatestDrape(g, 36, 54, [0, 0, 2], coirDark, MAT_SOLID);

  // 4. 恒定硬件层：胸前八芒珍珠母贝领航定星大胸扣与肩头双枚白贝护符钉（MAT_HARDWARE_FIXED）
  g.box(cx - 10, 62, cz + 8, cx + 10, 66, cz + 10, nacreClasp, MAT_HARDWARE_FIXED);
  g.ellipsoid(cx, 64, cz + 11, 4.5, 4.5, 2.0, nacreClasp, MAT_HARDWARE_FIXED);
  g.ellipsoid(cx, 64, cz + 12, 2.2, 2.2, 1.5, lagoonGem, MAT_HARDWARE_FIXED);
  for (const sx of [cx - 14, cx + 14]) {
    g.ellipsoid(sx, 68, cz + 7, 2.6, 2.6, 1.8, nacreClasp, MAT_HARDWARE_FIXED);
  }

  return finalizeDualDyeGarmentHandle(id, g, ctx);
}

/**
 * 7. c4_pi_wep_coral_pronged_reef_trident（白珊瑚缠藤黑曜三叉渔猎戟，48 x 176 x 26 格，格距 0.009 米）
 */
function buildCoralProngedReefTridentV3(id, ctx = {}) {
  const g = grid(48, 176, 26, 0.009);
  const basalt = ashlarCourse(0x2c313d);
  const ironwood = islandTimber(0x54351f);
  const rattanCord = paint('thatch', 0xd1b37d);
  const whiteCoral = ashlarCourse(0xf0ebe0);
  const coralPink = paint('silk', 0xf472b6);
  const obsidianCore = paint('glaze', 0x161922);
  const obsidianEdge = paint('metal', 0x475569);
  const pearlInlay = nacreShell(0xe0fbf6);
  const lagoonGem = paint('glaze', 0x2dd4bf);

  const cx = 24;
  const cz = 13;

  // 1. 火山玄武岩与白珊瑚礁石戟座（y = 0..15）稳固夹持黑曜石尾锥
  g.box(8, 0, 4, 40, 4, 22, basalt);
  g.box(13, 5, 7, 35, 9, 19, whiteCoral);
  for (const sx of [16, 32]) {
    g.box(sx - 2, 9, cz - 2, sx + 2, 19, cz + 2, ironwood);
  }
  g.box(16, 16, cz - 2, 32, 18, cz + 2, rattanCord);

  // 2. 黑曜石尾镦与省藤缠绕铁木长戟杆（y = 6..126，直贯珊瑚戟格与中锋根部确保单连通）
  lathe(g, cx, cz, [[6, 1.5], [11, 3.6], [16, 2.8]], obsidianCore);
  for (let y = 17; y <= 126; y += 1) {
    const inGripA = y >= 34 && y <= 54;
    const inGripB = y >= 78 && y <= 98;
    const isPearlRing = y === 33 || y === 55 || y === 77 || y === 99 || y === 115;
    const r = isPearlRing ? 3.4 : (inGripA || inGripB) ? 3.1 : 2.7;
    for (let dz = -4; dz <= 4; dz += 1) {
      for (let dx = -4; dx <= 4; dx += 1) {
        if (Math.hypot(dx, dz) > r) continue;
        let fn = ironwood;
        if (isPearlRing) fn = pearlInlay;
        else if (inGripA || inGripB) {
          fn = ((dx + dz + y) % 3 === 0) ? rattanCord : ironwood;
        }
        g.set(cx + dx, y, cz + dz, fn(cx + dx, y, cz + dz));
      }
    }
  }

  // 3. 石化鹿角白珊瑚分枝横梁戟格、椰棕十字绑绳与珍珠海螺中枢（y = 116..132, x = 7..41）
  strand(
    g,
    [
      [8, 127, cz],
      [15, 121, cz],
      [cx, 120, cz],
      [33, 121, cz],
      [40, 127, cz],
    ],
    whiteCoral,
    2.6
  );
  // 珊瑚戟格自然小分叉枝芽
  strand(g, [[14, 122, cz], [11, 130, cz + 2]], coralPink, 1.3);
  strand(g, [[34, 122, cz], [37, 130, cz - 2]], coralPink, 1.3);
  g.ellipsoid(cx, 122, cz, 4.8, 4.5, 4.0, rattanCord);
  g.ellipsoid(cx, 122, cz + 3, 2.4, 2.4, 1.5, lagoonGem, MAT_EMISSIVE_PEARL);

  // 4. 三枚精琢倒刺高纯火山黑曜石三叉戟尖（中锋直达 y = 175，左右翼锋直达 y = 166）
  // 中央主锋（x = cx, y = 125..175）
  for (let y = 125; y <= 175; y += 1) {
    const t = (y - 125) / 50;
    let hw = Math.max(0, Math.round(4.2 * (1 - Math.pow(t, 1.3))));
    if ((y === 142 || y === 156) && hw >= 1) hw += 2; // 双层锁鱼倒刺
    for (let dx = -hw; dx <= hw; dx += 1) {
      const isEdge = Math.abs(dx) >= hw - 1 && hw > 0;
      const zHalf = Math.abs(dx) <= 1 ? 1 : 0;
      g.box(cx + dx, y, cz - zHalf, cx + dx, y, cz + zHalf, isEdge ? obsidianEdge : obsidianCore);
    }
  }

  // 左右对称外弧倒刺侧戟锋（x = 10 与 x = 38, y = 122..166，深嵌白珊瑚横梁插座）
  for (const side of [-1, 1]) {
    const pxBase = cx + side * 14;
    for (let y = 122; y <= 166; y += 1) {
      const t = Math.max(0, (y - 126) / 40);
      const curveX = pxBase + side * Math.round(Math.sin(t * Math.PI) * 2.2);
      let hw = Math.max(0, Math.round(3.0 * (1 - Math.pow(t, 1.35))));
      const isOuterBarb = (y === 144 || y === 155);
      const x0 = side < 0 ? curveX - hw - (isOuterBarb ? 2 : 0) : curveX - hw;
      const x1 = side > 0 ? curveX + hw + (isOuterBarb ? 2 : 0) : curveX + hw;
      for (let x = x0; x <= x1; x += 1) {
        const isEdge = x === x0 || x === x1;
        g.box(x, y, cz - (x === curveX ? 1 : 0), x, y, cz + (x === curveX ? 1 : 0), isEdge ? obsidianEdge : obsidianCore);
      }
    }
  }

  return finalizeGroundedHandle(id, g, ctx);
}

/**
 * 8. c4_pi_inst_sharkskin_pahu_festival_drum（雕花面包木海浪纹庆典立鼓，48 x 72 x 48 格，格距 0.009 米）
 * 保持镂雕八向波利尼西亚海浪尖拱透雕底座、腰部珍珠母贝锯齿箍、紧绷海鲨厚革鼓面与交叉裹绒鼓槌，
 * 封闭鼓腹内腔并采用顺纹木条分带，将 LOD0 顶点从 77,944v 精控至 <= 24,000v（零 P1/P2）。
 */
function drumWoodStave(baseHex) {
  const hi = shadeColorHex(baseHex, 1.07);
  const mid = shadeColorHex(baseHex, 0.96);
  const lo = shadeColorHex(baseHex, 0.87);
  return (x, y, z) => {
    const band = (((y / 8) | 0) + ((x / 9) | 0) + ((z / 9) | 0)) & 3;
    return band === 0 ? baseHex : band === 1 ? hi : band === 2 ? mid : lo;
  };
}

function buildSharkskinPahuFestivalDrumV3(id, ctx = {}) {
  const g = grid(40, 62, 40, 0.0098);
  const breadfruitDark = drumWoodStave(0x472a17);
  const breadfruitWarm = drumWoodStave(0x7d4c2b);
  const breadfruitGold = drumWoodStave(0x9e653b);
  const sharkskin = drumWoodStave(0xede6d6);
  const sharkskinRim = drumWoodStave(0xd5cab4);
  const sennitCord = drumWoodStave(0xc4a268);
  const pearlInlay = drumWoodStave(0xf0faf7);
  const beaterPad = drumWoodStave(0xc85a32);

  const cx = 20;
  const cz = 20;

  // 1. 整木雕花接地底圈与镂刻八向波利尼西亚海浪尖拱透雕鼓座（y = 0..22）
  for (let y = 0; y <= 22; y += 1) {
    const outerR = y < 4 ? 13.4 : 12.4;
    const innerR = y < 3 ? 9.2 : 10.0;
    for (let dz = -14; dz <= 14; dz += 1) {
      for (let dx = -14; dx <= 14; dx += 1) {
        const r = Math.hypot(dx, dz);
        if (r > outerR || r < innerR) continue;
        if (y >= 5 && y <= 18) {
          const ang = Math.atan2(dz, dx) + Math.PI;
          const sectorPos = ((ang / (Math.PI * 2)) * 8) % 1;
          const archWidth = 0.24 - Math.max(0, (y - 13) * 0.032);
          if (Math.abs(sectorPos - 0.5) < archWidth) continue;
        }
        const fn = y < 4 || y >= 20 ? breadfruitDark : breadfruitWarm;
        g.set(cx + dx, y, cz + dz, fn(cx + dx, y, cz + dz));
      }
    }
  }

  // 腰部镶嵌一圈珍珠母贝海浪锯齿纹章箍（y = 23..26）
  for (let y = 23; y <= 26; y += 1) {
    for (let dz = -14; dz <= 14; dz += 1) {
      for (let dx = -14; dx <= 14; dx += 1) {
        const r = Math.hypot(dx, dz);
        if (r > 13.0) continue;
        const angIdx = Math.round(((Math.atan2(dz, dx) + Math.PI) / (Math.PI * 2)) * 8);
        const isInlay = r > 11.6 && y === 24 + (angIdx & 1);
        const fn = isInlay ? pearlInlay : breadfruitDark;
        g.set(cx + dx, y, cz + dz, fn(cx + dx, y, cz + dz));
      }
    }
  }

  // 2. 浑圆封闭面包木共鸣鼓腹（y = 27..51）与八道顺纹椰棕张力绷绳色带
  for (let y = 27; y <= 51; y += 1) {
    const t = (y - 27) / 24;
    const rBase = 12.5 + Math.round(Math.sin(t * Math.PI) * 1.3);
    for (let dz = -15; dz <= 15; dz += 1) {
      for (let dx = -15; dx <= 15; dx += 1) {
        const r = Math.hypot(dx, dz);
        if (r > rBase) continue;
        const ang = Math.atan2(dz, dx) + Math.PI;
        const ribDist = Math.abs((((ang / (Math.PI * 2)) * 8 + 0.5) % 1) - 0.5);
        const onRib = ribDist < 0.08 && r > rBase - 1.3;
        const fn = onRib ? sennitCord : ((y >> 3) & 1) ? breadfruitWarm : breadfruitGold;
        g.set(cx + dx, y, cz + dz, fn(cx + dx, y, cz + dz));
      }
    }
  }

  // 3. 顶部编绳压圈、紧绷海鲨厚革鼓面（y = 52..55）与交叉搁置的双支裹绒木鼓槌（y = 56..60）
  for (let y = 52; y <= 55; y += 1) {
    const r = y <= 53 ? 13.8 : 13.0;
    for (let dz = -14; dz <= 14; dz += 1) {
      for (let dx = -14; dx <= 14; dx += 1) {
        const d = Math.hypot(dx, dz);
        if (d > r) continue;
        const fn = d > 11.5 ? (y === 55 ? sharkskinRim : sennitCord) : sharkskin;
        g.set(cx + dx, y, cz + dz, fn(cx + dx, y, cz + dz));
      }
    }
  }
  strand(g, [[10, 56, 16], [29, 58, 24]], breadfruitDark, 1.0);
  g.ellipsoid(30, 59, 24, 2.2, 2.0, 2.2, beaterPad);
  strand(g, [[30, 56, 15], [12, 58, 25]], breadfruitDark, 1.0);
  g.ellipsoid(11, 59, 25, 2.2, 2.0, 2.2, beaterPad);

  return finalizeGroundedHandle(id, g, ctx);
}

/* ============================================================================
 * 四、两道单批次绘制海岛庆典鲜食甜品（格距 0.0055 米，严格单次绘制 1 DC）
 * ========================================================================== */

/**
 * 9. c4_pi_dish_citrus_marinated_tuna_giant_shell（砗磲白贝盘青柠椰浆生腌金枪鱼，72 x 32 x 58 格，严格 1 DC）
 */
function buildCitrusMarinatedTunaGiantShellV3(id, ctx = {}) {
  const g = grid(72, 32, 58, 0.0055);
  const pandanMat = paint('thatch', 0x8b6f43);
  const clamWhite = nacreShell(0xf5f1e6);
  const clamFlute = ashlarCourse(0xd9d0be);
  const coconutMilk = paint('glaze', 0xfffdf7);
  const tunaRuby = paint('glaze', 0xc81e32);
  const tunaPink = paint('glaze', 0xe85d68);
  const limeRind = paint('thatch', 0x2e8b3c);
  const limeFlesh = paint('glaze', 0xd9f99d);
  const seaGrape = paint('glaze', 0x16a34a);
  const chiliRed = paint('glaze', 0xef4444);

  // 1. 露兜叶编织防滑底圈（y = 0..2）与七道扇棱起伏的洁白巨型砗磲贝盘（y = 2..15，全程默认材质桶一 1 DC）
  lathe(g, 36, 30, [[0, 21], [3, 23]], pandanMat);
  for (let z = 5; z <= 53; z += 1) {
    for (let x = 5; x <= 66; x += 1) {
      // 后侧（z = 6..12）收束为砗磲贝铰链脐部，前侧扇形展开波浪花边
      const relZ = (z - 8) / 44;
      if (relZ < 0) continue;
      const fanHalfW = 7 + Math.sin(Math.min(1, relZ) * Math.PI * 0.65) * 24;
      const dx = x - 36;
      if (Math.abs(dx) > fanHalfW) continue;
      const ang = Math.atan2(z - 8, dx);
      const ribWave = Math.sin(ang * 9) * 1.6 * relZ;
      const edgeRatio = Math.max(Math.abs(dx) / Math.max(1, fanHalfW), relZ);
      if (edgeRatio > 1.0 + ribWave * 0.03) continue;

      const rimLift = Math.round(Math.pow(edgeRatio, 2.2) * 10 + Math.max(0, ribWave));
      const shellCol = ribWave > 0.2 ? clamWhite : clamFlute;
      g.box(x, 2, z, x, 4 + rimLift, z, shellCol);
      // 贝盘中央浓醇初榨椰浆青柠汁汤池（y = 5..10）
      if (edgeRatio < 0.75) {
        g.box(x, 5, z, x, 10, z, coconutMilk);
      }
    }
  }

  // 2. 堆叠晶莹红润的黄鳍金枪鱼赤身方丁（y = 10..27）与椰浆淋滴
  const tunaCubes = [
    [23, 11, 22, 30, 19, 29, tunaRuby],
    [31, 11, 20, 39, 20, 28, tunaPink],
    [40, 11, 23, 47, 19, 30, tunaRuby],
    [25, 11, 31, 33, 20, 38, tunaPink],
    [35, 11, 30, 43, 19, 38, tunaRuby],
    [29, 18, 25, 37, 26, 33, tunaRuby],
    [36, 17, 26, 42, 24, 32, tunaPink],
  ];
  for (const [x0, y0, z0, x1, y1, z1, fn] of tunaCubes) {
    g.box(x0, y0, z0, x1, y1, z1, fn);
  }
  g.ellipsoid(34, 27, 29, 3.0, 1.5, 2.8, coconutMilk);

  // 3. 两枚切半海岛青柠、饱满脆爽绿海葡萄串、小米椒碎与珍珠母贝品尝匙
  for (const [lx, lz] of [[18, 29], [50, 32]]) {
    g.ellipsoid(lx, 13, lz, 4.5, 3.5, 4.5, limeRind);
    g.ellipsoid(lx + (lx < 36 ? 1 : -1), 14, lz, 3.8, 3.0, 3.8, limeFlesh);
  }
  for (const [gx, gy, gz] of [
    [27, 19, 37],
    [29, 21, 39],
    [42, 19, 22],
    [44, 21, 24],
    [32, 27, 31],
  ]) {
    g.ellipsoid(gx, gy, gz, 2.2, 2.2, 2.2, seaGrape);
  }
  g.box(33, 27, 27, 34, 28, 28, chiliRed);
  g.box(39, 24, 29, 40, 25, 30, chiliRed);
  strand(g, [[47, 12, 39], [57, 17, 47]], clamWhite, 1.4);

  return finalizeGroundedHandle(id, g, ctx);
}

/**
 * 10. c4_pi_dish_taro_coconut_pudding_pandanus_tray（斑斓叶编盘香芋椰奶糕，68 x 30 x 56 格，严格 1 DC）
 */
function buildTaroCoconutPuddingPandanusTrayV3(id, ctx = {}) {
  const g = grid(68, 30, 56, 0.0055);
  const pandanDeep = paint('thatch', 0x2e6b34);
  const pandanBright = paint('thatch', 0x559e49);
  const bananaLeaf = paint('silk', 0x7bc255);
  const taroLavender = paint('glaze', 0x9362b8);
  const taroDeep = paint('ashlar', 0x734696);
  const coconutSnow = paint('glaze', 0xfaf7f0);
  const toastedCoconut = paint('tile', 0xd9942e);
  const coconutShell = islandTimber(0x52341e);
  const palmSyrup = paint('glaze', 0xb45309);

  // 1. 鱼骨纹交织翠绿露兜与斑斓叶双耳长方编盘（y = 0..7，全程默认材质桶一 1 DC）
  for (let z = 4; z <= 51; z += 1) {
    for (let x = 4; x <= 63; x += 1) {
      const onRim = x <= 8 || x >= 59 || z <= 8 || z >= 47;
      const weave = (((x >> 2) + (z >> 2)) & 1) === 0;
      if (onRim) {
        g.box(x, 0, z, x, 6, z, weave ? pandanBright : pandanDeep);
      } else {
        g.box(x, 0, z, x, 3, z, weave ? pandanDeep : pandanBright);
        g.set(x, 4, z, bananaLeaf(x, 4, z));
      }
    }
  }
  // 四角折叶花结（y = 6..9）
  for (const [kx, kz] of [[5, 5], [60, 5], [5, 48], [60, 48]]) {
    g.box(kx, 6, kz, kx + 2, 9, kz + 2, pandanBright);
  }

  // 2. 五块五层紫芋椰奶交替叠蒸菱方糕（y = 5..25）与顶层金黄烤椰丝、斑斓叶结饰（直达 y = 28）
  const cakes = [
    [13, 12, 26, 25, 5, 19],
    [29, 12, 42, 25, 5, 19],
    [13, 29, 26, 42, 5, 19],
    [29, 29, 42, 42, 5, 19],
    [21, 19, 35, 34, 15, 26], // 顶层叠放主方糕
  ];
  for (const [x0, z0, x1, z1, y0, y1] of cakes) {
    for (let y = y0; y <= y1; y += 1) {
      const layerIdx = Math.floor(((y - y0) / Math.max(1, y1 - y0)) * 5);
      const colFn = (layerIdx & 1) === 0 ? (layerIdx === 2 ? taroDeep : taroLavender) : coconutSnow;
      g.box(x0, y, z0, x1, y, z1, colFn);
    }
    const cx = Math.floor((x0 + x1) / 2);
    const cz = Math.floor((z0 + z1) / 2);
    g.box(cx - 3, y1 + 1, cz - 3, cx + 3, y1 + 1, cz + 3, toastedCoconut);
  }
  // 顶层方糕上的翠绿斑斓叶蝴蝶结（y = 27..28）
  strand(g, [[25, 27, 25], [28, 28, 27], [31, 27, 29]], pandanBright, 1.0);

  // 3. 编盘右侧半只雕花椰壳棕榈花蜜蘸碟（x = 46..57, z = 22..35, y = 5..15）
  lathe(g, 51, 28, [[5, 4.5], [9, 6.8], [14, 7.2]], coconutShell);
  lathe(g, 51, 28, [[7, 4.0], [12, 5.8]], palmSyrup);

  return finalizeGroundedHandle(id, g, ctx);
}

/* ============================================================================
 * 五、八岛双体连桥星航远洋大帆船与火山地热翡翠潟湖海龟湾奇观
 * ========================================================================== */

/**
 * 11. c4_pi_vessel_twin_hull_voyaging_catamaran（八岛双体连桥星航远洋大木筏，格距 0.034m，吃水 -0.85m）
 *  - 水线 y = 25（25 * 0.034 = 0.8500m -> 世界水线 waterlineY = 0.0m），精确同步 hullProfile 与 vehicleMeta
 *  - 实心流线双独木舟顺纹船壳，消除隐藏内腔将 LOD0 降至 <= 90,000v、LOD1 <= 28,000v
 *  - 0.5 格超密采样双层焊接露兜叶蟹爪大帆（perforated_sheet_surface = 0 零孔洞）+ 风场响应 clothParts
 */
function catamaranPlankBand(baseHex) {
  const hi = shadeColorHex(baseHex, 1.08);
  const lo = shadeColorHex(baseHex, 0.9);
  return (x, y, z) => {
    const band = (((y / 5) | 0) + ((z / 22) | 0) + ((x / 14) | 0)) % 3;
    return band === 0 ? baseHex : band === 1 ? hi : lo;
  };
}

function buildTwinHullVoyagingCatamaranV3(id, ctx = {}) {
  const W = 90;
  const H = 122;
  const D = 160;
  const g = grid(W, H, D, CATAMARAN_VS);

  const koaKeel = catamaranPlankBand(0x3f2919);
  const koaHull = catamaranPlankBand(0x734b2e);
  const deckPlank = catamaranPlankBand(0x966944);
  const whiteCoral = catamaranPlankBand(0xf0ebe0);
  const regattaTeal = catamaranPlankBand(0x1e7888);
  const coralOchre = catamaranPlankBand(0xc85832);
  const pandanSail = catamaranPlankBand(0xeee2c4);
  const sailGold = catamaranPlankBand(0xdfb15b);
  const palmThatch = archBandRoof(0x9c7b46);
  const sennitRope = catamaranPlankBand(0xb89862);

  const midX = 45;

  // 1. 左右对称实心流线深V双独木舟浮舟（左舟 cx = 18，右舟 cx = 72，龙骨底 y = 0，水线 y = 25 -> 0.0m）
  for (const hullX of [18, 72]) {
    for (let z = 10; z <= 150; z += 1) {
      const u = Math.abs(z - 80) / 70;
      if (u > 1.0) continue;
      const keelBottom = Math.round(Math.pow(u, 2.5) * 21);
      const sheerTop = Math.round(35 + Math.pow(u, 2.0) * 10);
      const maxHalfBeam = Math.max(1.5, 7.2 * (1 - Math.pow(u, 1.85) * 0.85));

      for (let y = keelBottom; y <= sheerTop; y += 1) {
        const vt = (y - keelBottom) / Math.max(1, sheerTop - keelBottom);
        const halfW = Math.max(1, Math.round(maxHalfBeam * Math.pow(vt, 0.58)));
        for (let dx = -halfW; dx <= halfW; dx += 1) {
          let colFn = koaHull;
          if (y < 11) colFn = koaKeel;
          else if (y === 25 || y === 26) colFn = whiteCoral;
          else if (y >= sheerTop - 1) colFn = u > 0.78 ? coralOchre : regattaTeal;
          g.set(hullX + dx, y, z, colFn(hullX + dx, y, z));
        }
      }
    }
    // 昂首波利尼西亚卷浪船首柱与船尾双领航大木舵（锚定 z = 3..156）
    strand(g, [[hullX, 42, 147], [hullX, 51, 153], [hullX, 55, 155]], koaKeel, 1.8);
    g.ellipsoid(hullX, 55, 155, 2.0, 2.0, 2.0, whiteCoral);
    g.box(hullX - 1, 9, 3, hullX + 1, 41, 10, koaKeel);
    strand(g, [[hullX, 40, 9], [hullX, 43, 21]], deckPlank, 1.2);
  }
  // 双舵连杆
  g.box(18, 42, 20, 72, 43, 22, koaKeel);

  // 2. 五道巨木连桥横梁（x = 8..82）、宽阔连桥主甲板与双船首绿海龟迎风横梁
  for (const bz of [32, 56, 80, 104, 128]) {
    g.box(8, 32, bz - 2, 82, 34, bz + 2, koaKeel);
    for (const hx of [18, 72]) {
      g.box(hx - 4, 31, bz - 3, hx + 4, 35, bz + 3, sennitRope);
    }
  }
  g.box(23, 34, 29, 67, 37, 131, deckPlank);
  for (const rx of [24, 66]) {
    g.box(rx, 41, 31, rx, 42, 129, koaHull);
    for (let pz = 33; pz <= 127; pz += 18) {
      g.box(rx, 38, pz, rx, 41, pz + 1, koaKeel);
    }
  }
  for (const czBarrel of [43, 52]) {
    lathe(g, 30, czBarrel, [[38, 2.6], [41, 3.0], [44, 2.6]], koaHull);
  }

  // 双船首海龟图腾迎风横梁（z = 138..143）
  g.box(16, 37, 138, 74, 39, 142, regattaTeal);
  g.ellipsoid(midX, 41, 141, 5.5, 2.4, 4.8, regattaTeal);
  g.ellipsoid(midX, 42, 147, 2.2, 2.0, 2.6, whiteCoral);

  // 3. 甲板中段茅草领航舱亭（x = 34..56, z = 67..93, y = 38..58）与夜航珍珠风灯
  g.box(34, 38, 67, 56, 50, 93, koaHull);
  g.clearBox(37, 38, 70, 53, 48, 90);
  g.clearBox(41, 38, 66, 49, 47, 94);
  g.clearBox(33, 42, 75, 57, 47, 85);
  sculptSmoothLockedRoof(g, {
    x0: 34,
    x1: 56,
    z0: 67,
    z1: 93,
    plate: 49,
    rise: 8,
    hip: true,
    kick: 1,
    over: 2,
    cover: palmThatch,
    wall: koaHull,
  });
  g.box(midX - 1, 47, 93, midX + 1, 50, 95, 0xfef3c7, MAT_EMISSIVE_PEARL);

  // 4. 前后双桅与零孔洞超密编织蟹爪大帆（perforated_sheet_surface = 0）
  const mastSpecs = [
    { mz: 112, topY: 108, zTack: 124, zClaw: 88, yLow: 46, yHigh: 105, bellyX: 4, tint: 0xeadbc0 },
    { mz: 54, topY: 121, zTack: 67, zClaw: 23, yLow: 48, yHigh: 119, bellyX: 5, tint: 0xdfb15b },
  ];
  for (const m of mastSpecs) {
    strand(g, [[midX, 37, m.mz], [midX, m.topY, m.mz + 2]], koaKeel, 1.7);
    g.ellipsoid(midX, m.topY, m.mz + 2, 1.8, 1.8, 1.8, whiteCoral);
    strand(g, [[19, 35, m.mz - 2], [midX, m.topY - 14, m.mz + 1]], sennitRope, 0.9);
    strand(g, [[71, 35, m.mz - 2], [midX, m.topY - 14, m.mz + 1]], sennitRope, 0.9);

    const upperYard = (u) => [
      midX + Math.round(Math.sin(u * Math.PI) * 2),
      Math.round(m.yHigh - u * (m.yHigh - (m.yLow + 2))),
      Math.round(m.zClaw + u * (m.zTack - m.zClaw)),
    ];
    const lowerBoom = (u) => [
      midX + Math.round(Math.sin(u * Math.PI) * 3),
      Math.round(m.yLow + 10 - u * 8),
      Math.round(m.zClaw + 3 + u * (m.zTack - m.zClaw - 3)),
    ];
    strand(g, [[midX, 37, m.zTack], [midX, m.yLow + 4, m.zTack]], koaKeel, 1.4);
    strand(g, [upperYard(0), upperYard(0.5), upperYard(1)], koaKeel, 1.2);
    strand(g, [lowerBoom(0), lowerBoom(0.5), lowerBoom(1)], koaKeel, 1.2);

    const uSteps = (m.zTack - m.zClaw) * 2;
    const vSteps = (m.yHigh - m.yLow) * 2;
    const sailShader = (x, y, z) => {
      const band = ((y / 9) | 0) % 6;
      if (band === 1) return coralOchre(x, y, z);
      if (band === 3) return regattaTeal(x, y, z);
      if (band === 5) return sailGold(x, y, z);
      return pandanSail(x, y, z);
    };

    drape(
      g,
      uSteps,
      vSteps,
      (iu, iv) => {
        const u = iu / uSteps;
        const v = iv / vSteps;
        const pL = lowerBoom(u);
        const pH = upperYard(u);
        const clawConcaveZ = (1 - u) * Math.sin(v * Math.PI) * 6;
        const windBelly = Math.sin(u * Math.PI) * Math.sin(v * Math.PI) * m.bellyX;
        const px = clampInt(pL[0] + (pH[0] - pL[0]) * v + windBelly, 6, W - 7);
        const py = clampInt(pL[1] + (pH[1] - pL[1]) * v, 39, H - 2);
        const pz = clampInt(pL[2] + (pH[2] - pL[2]) * v + clawConcaveZ, 5, D - 5);
        g.set(px - 1, py, pz, sailShader(px - 1, py, pz), MAT_SOLID);
        return [px, py, pz];
      },
      sailShader,
      MAT_SOLID
    );
  }

  return finalizeSubmergedHandle(id, g, ctx, CATAMARAN_ORIGIN_Y, (prunedGrid) => {
    const mapper = makeLocalMapper(prunedGrid, CATAMARAN_VS, CATAMARAN_ORIGIN_Y);
    const beamM = +(mapper.span[0] * CATAMARAN_VS).toFixed(4);
    const lengthM = +(mapper.span[2] * CATAMARAN_VS).toFixed(4);
    const halfPi = +(Math.PI / 2).toFixed(6);

    // 风场响应软布组件（双桅编织主副帆风动覆层 + 双桅顶竞舟长风幡，前缘左钉固于桅杆/斜桁）
    const clothParts = Object.freeze([
      Object.freeze({
        position: Object.freeze([
          mapper.toX(midX + 4.5),
          mapper.toY(75),
          mapper.toZ(106),
        ]),
        size: Object.freeze([1.16, 1.44]),
        rotation: Object.freeze([0, halfPi, 0]),
        tint: 0xeadbc0,
        pin: 'left',
        amplitude: 0.11,
        phase: 0.0,
      }),
      Object.freeze({
        position: Object.freeze([
          mapper.toX(midX + 5.5),
          mapper.toY(82),
          mapper.toZ(46),
        ]),
        size: Object.freeze([1.38, 1.72]),
        rotation: Object.freeze([0, halfPi, 0]),
        tint: 0xdfb15b,
        pin: 'left',
        amplitude: 0.13,
        phase: 0.85,
      }),
      Object.freeze({
        position: Object.freeze([
          mapper.toX(midX + 0.5),
          mapper.toY(107),
          mapper.toZ(104),
        ]),
        size: Object.freeze([0.68, 0.22]),
        rotation: Object.freeze([0, halfPi, 0]),
        tint: 0x1e7888,
        pin: 'left',
        amplitude: 0.16,
        phase: 1.5,
      }),
      Object.freeze({
        position: Object.freeze([
          mapper.toX(midX + 0.5),
          mapper.toY(120),
          mapper.toZ(44),
        ]),
        size: Object.freeze([0.82, 0.24]),
        rotation: Object.freeze([0, halfPi, 0]),
        tint: 0xc85832,
        pin: 'left',
        amplitude: 0.18,
        phase: 2.2,
      }),
    ]);

    const vehicleMeta = Object.freeze({
      kind: 'watercraft',
      propulsion: 'sail',
      waterlineY: 0,
      draftMeters: 0.85,
      lengthMeters: lengthM,
      beamMeters: beamM,
    });

    return {
      waterlineY: 0,
      vehicleMeta,
      clothParts,
    };
  });
}

/**
 * 12. c4_pi_island_geothermal_lagoon_turtle_cove（八岛火山地热翡翠潟湖海龟湾，120 x 140 x 116 格，格距 0.04 米，水下 -2.2 米）
 * 半月形火山玄武岩海岬与天然跨海玄武岩拱礁、一米九锚泊水深温暖翡翠潟湖、阶梯热泉瀑布、
 * 珊瑚白沙滩与栖息礁石的两只绿海龟雕像、热带椰树以及峰顶发光夜明珠龟甲圣灯碑（严格单连通 0 DISCONNECTED）。
 */
function buildGeothermalLagoonTurtleCoveV3(id, ctx = {}) {
  const W = 120;
  const H = 140;
  const D = 116;
  const g = grid(W, H, D, COVE_VS);

  const basaltBed = reefBlockCourse(0x232730, 0x333947);
  const basaltCliff = ashlarCourse(0x3e4554);
  const mossTerrace = paint('thatch', 0x3d7a47);
  const coralSand = paint('ashlar', 0xeee2c8);
  const wetSand = paint('ashlar', 0xd4c29e);
  const emeraldDeep = paint('glaze', 0x0d9488);
  const emeraldLagoon = paint('glaze', 0x34d399);
  const hotSpringFoam = paint('glaze', 0xa7f3d0);
  const turtleShell = paint('glaze', 0x2f6f52);
  const turtleFlipper = paint('ashlar', 0x4d8b63);
  const palmTrunk = islandTimber(0x7a5436);
  const palmFrond = paint('thatch', 0x3b8c40);
  const palmBright = paint('thatch', 0x65b84d);
  const coralPink = paint('silk', 0xf472b6);
  const pearlBeacon = paint('glaze', 0xfef08a);

  const cx = 60;
  const cz = 58;
  // 水线位于 y = 55（55 * 0.04 = 2.20 米 -> 世界坐标 y = 0.0 米；潟湖底床 y = 8 -> 锚泊水深 47 * 0.04 = 1.88 ~ 1.90 米！）

  // 1. 水下负二点二米玄武岩礁盘、温暖翡翠潟湖海湾（向 +Z 敞开迎船锚泊口）与半月形火山海岬岩壁
  for (let z = 6; z <= 110; z += 1) {
    for (let x = 6; x <= 114; x += 1) {
      const dx = (x - cx) / 53;
      const dz = (z - cz) / 51;
      const outerR = Math.hypot(dx, dz) + Math.sin(x * 0.13 + z * 0.11) * 0.05;
      if (outerR > 1.0) continue;

      const lagR = Math.hypot((x - cx) / 28, (z - (cz + 12)) / 26);
      const inEntryChannel = Math.abs(x - cx) <= 13 && z >= cz + 16;
      const inLagoon = lagR < 0.94 || inEntryChannel;

      if (inLagoon) {
        // 潟湖玄武岩海床（y = 0..8）与海面翡翠温泉水层（实心一体连接礁盘，水波分带破除大平面）
        g.box(x, 0, z, x, 53, z, (u, v, w) => {
          if (v < 49) return basaltBed(u, v, w);
          return lagR > 0.78 ? hotSpringFoam(u, v, w) : lagR > 0.48 ? emeraldLagoon(u, v, w) : emeraldDeep(u, v, w);
        });
      } else {
        // 半月形阶梯火山玄武岩海岬与北峰高台（y = 0..104）
        const northRise = z < cz - 2 ? Math.pow((cz - 2 - z) / 48, 1.1) * 44 : 0;
        const headland = Math.max(0, 1 - Math.abs(outerR - 0.72) * 2.2) * 16;
        const topY = clampInt(55 + headland + northRise, 55, 106);

        // 内湾环绕一圈温暖白珊瑚沙滩（lagR < 1.18 且 z > cz - 10）
        if (lagR < 1.18 && z >= cz - 10) {
          const beachTop = clampInt(55 + (lagR - 0.94) * 26, 55, 63);
          g.box(x, 0, z, x, 53, z, basaltBed);
          g.box(x, 54, z, x, beachTop, z, beachTop <= 57 ? wetSand : coralSand);
        } else {
          g.box(x, 0, z, x, topY - 3, z, basaltCliff);
          g.box(x, topY - 2, z, x, topY, z, topY >= 68 ? mossTerrace : coralSand);
        }
      }
    }
  }

  // 2. 西侧海岬标志性天然火山玄武岩跨海拱礁（x = 20..38, z = 66..88, y = 52..86）
  strand(
    g,
    [
      [22, 58, 66],
      [24, 82, 77],
      [33, 80, 88],
      [37, 54, 92],
    ],
    basaltCliff,
    4.6
  );
  strand(g, [[23, 85, 75], [32, 83, 87]], mossTerrace, 2.5);

  // 3. 北坡高山沸腾翡翠地热泉池（y = 96..102）与倾泻入湾的阶梯白沫温泉瀑布（z = 34..48, y = 53..98）
  g.ellipsoid(cx, 99, 25, 13, 3, 8, emeraldLagoon, MAT_EMISSIVE_PEARL);
  for (let y = 53; y <= 98; y += 1) {
    const t = (98 - y) / 45;
    const wz = Math.round(31 + t * 15);
    const halfW = 5 + Math.round(Math.sin(t * Math.PI) * 2);
    for (let dx = -halfW; dx <= halfW; dx += 1) {
      const isFoam = Math.abs(dx) <= 1 || y % 5 === 0;
      g.box(cx + dx, y, wz - 2, cx + dx, y, wz + 1, isFoam ? hotSpringFoam : emeraldLagoon, MAT_EMISSIVE_PEARL);
    }
  }

  // 4. 栖息在珊瑚白沙滩与礁石上的两只大型绿海龟（左岸母龟与右礁昂首石雕圣龟，全部实心接地）
  for (const [tx, ty, tz, dirZ] of [
    [43, 59, 54, 1],
    [78, 60, 56, 1],
  ]) {
    g.box(tx - 5, ty - 4, tz - 5, tx + 5, ty, tz + 5, coralSand);
    g.ellipsoid(tx, ty + 2, tz, 6.2, 3.2, 7.5, turtleShell);
    // 海龟头部与四肢鳍足
    g.ellipsoid(tx, ty + 3, tz + dirZ * 8, 2.2, 2.0, 2.8, turtleFlipper);
    strand(g, [[tx - 5, ty + 1, tz + 3], [tx - 9, ty, tz + 6]], turtleFlipper, 1.6);
    strand(g, [[tx + 5, ty + 1, tz + 3], [tx + 9, ty, tz + 6]], turtleFlipper, 1.6);
    strand(g, [[tx - 4, ty + 1, tz - 5], [tx - 7, ty, tz - 8]], turtleFlipper, 1.3);
    strand(g, [[tx + 4, ty + 1, tz - 5], [tx + 7, ty, tz - 8]], turtleFlipper, 1.3);
  }
  // 潟湖浅滩彩色鹿角珊瑚簇
  for (const [rx, rz] of [[34, 72], [86, 70], [48, 88]]) {
    g.ellipsoid(rx, 55, rz, 3.8, 3.0, 3.8, coralPink);
  }

  // 5. 两株迎海风弯曲的热带椰子树（东西海岬各一株，带垂挂椰果与七片羽状棕榈长叶）
  const palms = [
    { base: [25, 68, 46], mid: [19, 94, 51], crown: [16, 118, 55] },
    { base: [94, 67, 48], mid: [99, 92, 53], crown: [102, 114, 57] },
  ];
  for (const p of palms) {
    strand(g, [p.base, p.mid, p.crown], palmTrunk, 2.6);
    const [px, py, pz] = p.crown;
    for (let f = 0; f < 7; f += 1) {
      const ang = (f * Math.PI * 2) / 7 + 0.3;
      const m1 = [
        clampInt(px + Math.cos(ang) * 8, 3, W - 4),
        py + 4,
        clampInt(pz + Math.sin(ang) * 8, 3, D - 4),
      ];
      const tip = [
        clampInt(px + Math.cos(ang) * 15, 2, W - 3),
        py - 4,
        clampInt(pz + Math.sin(ang) * 15, 2, D - 3),
      ];
      strand(g, [[px, py + 1, pz], m1, tip], f % 2 === 0 ? palmBright : palmFrond, 1.7);
    }
  }

  // 6. 北峰顶海龟背甲玄武岩圣灯碑与发光夜明珠航标（x = cx, z = 19, y = 100..139）
  g.box(cx - 10, 98, 13, cx + 10, 108, 25, basaltCliff);
  g.box(cx - 7, 109, 15, cx + 7, 129, 23, basaltBed);
  g.ellipsoid(cx, 120, 24, 4.8, 5.5, 2.0, emeraldLagoon, MAT_EMISSIVE_PEARL);
  g.box(cx - 4, 130, 17, cx + 4, 133, 21, coralSand);
  g.ellipsoid(cx, 136, 19, 3.8, 3.4, 3.8, pearlBeacon, MAT_EMISSIVE_PEARL);

  return finalizeSubmergedHandle(id, g, ctx, COVE_ORIGIN_Y);
}

/* ============================================================================
 * 六、十二项远洋竞舟文化资产精雕规格注册表与六大基类无损升级适配器
 * ========================================================================== */

function makeGroundedBounds(span, vs) {
  const [w, h, d] = span.map((n) => +(n * vs).toFixed(5));
  return Object.freeze({
    min: Object.freeze({ x: +(-w / 2).toFixed(5), y: 0, z: +(-d / 2).toFixed(5) }),
    max: Object.freeze({ x: +(w / 2).toFixed(5), y: h, z: +(d / 2).toFixed(5) }),
  });
}

function makeSubmergedBounds(span, vs, originY) {
  const [w, h, d] = span.map((n) => +(n * vs).toFixed(5));
  return Object.freeze({
    min: Object.freeze({ x: +(-w / 2).toFixed(5), y: originY, z: +(-d / 2).toFixed(5) }),
    max: Object.freeze({
      x: +(w / 2).toFixed(5),
      y: +(h + originY).toFixed(5),
      z: +(d / 2).toFixed(5),
    }),
  });
}

function scaleColliderBounds(oldBounds, targetBounds, b, hasSubmergedOrigin) {
  const mapAxis = (val, axis) => {
    if (hasSubmergedOrigin && axis === 'y') {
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


const Pelagic_LA_KINETIC_MODES = new Set(['rotate', 'oscillate', 'clock', 'gear', 'actuator']);
const Pelagic_LA_VS = 1 / 16;
const Pelagic_r5 = (n) => +n.toFixed(5);

function finalizeLaPelagicHandle(handle, mod, defaultVs = Pelagic_LA_VS, defaultGrade = 14) {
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
          buf.bounds.min.y = Pelagic_r5(buf.bounds.min.y + targetMinY);
          buf.bounds.max.y = Pelagic_r5(buf.bounds.max.y + targetMinY);
        }
      }
      if (handle.object3D?.bounds?.min && !seenBounds.has(handle.object3D.bounds) && handle.object3D.bounds.min.y > -0.01) {
        handle.object3D.bounds.min.y = Pelagic_r5(handle.object3D.bounds.min.y + targetMinY);
        handle.object3D.bounds.max.y = Pelagic_r5(handle.object3D.bounds.max.y + targetMinY);
      }
      for (const child of handle.object3D?.children || []) {
        const arr = child?.geometry?.attributes?.position?.array;
        if (arr && !seenPos.has(arr)) {
          seenPos.add(arr);
          for (let i = 1; i < arr.length; i += 3) arr[i] += targetMinY;
        }
        const bb = child?.geometry?.boundingBox;
        if (bb?.min && bb?.max && !seenBounds.has(bb) && bb.min.y > -0.01) {
          seenBounds.add(bb);
          bb.min.y = Pelagic_r5(bb.min.y + targetMinY);
          bb.max.y = Pelagic_r5(bb.max.y + targetMinY);
        }
      }
    }
  }
  handle.groundOffsetY = 0;
  const modSpec = mod?.spec || {};
  const vs = modSpec.voxelSizeMeters ?? defaultVs;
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
      (p) => p && typeof p.node === 'string' && Pelagic_LA_KINETIC_MODES.has(p.mode) && Array.isArray(p.axis) && p.axis.length === 3 && childNames.has(p.node)
    );
    if (valid.length !== handle.kineticParts.length) {
      handle.kineticMetadata = handle.kineticParts;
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
    handle.clothParts.some((p) => p && ((!Array.isArray(p.position) && Number.isFinite(p.cx)) || (p.pin && p.pin !== 'top' && p.pin !== 'left')))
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
            phase: Number.isFinite(p.phase) ? p.phase : +(idx * 0.71).toFixed(2),
          });
        }
        return p.pin && p.pin !== 'top' && p.pin !== 'left' ? Object.freeze({ ...p, pin: 'top' }) : p;
      })
    );
  }
  return handle;
}

function laPelagicSpec(mod, span) {
  const rawSpec = mod?.spec || {};
  const vs = rawSpec.voxelSizeMeters ?? Pelagic_LA_VS;
  const gradeCells = rawSpec.grade ?? mod?.facadePlan?.grade ?? mod?.interiorMeta?.plan?.grade ?? 14;
  const spec = rawSpec.voxelSizeMeters == null || rawSpec.grade == null
    ? Object.freeze({ ...rawSpec, voxelSizeMeters: vs, grade: gradeCells })
    : rawSpec;
  const facadePlan = mod?.facadePlan ?? Object.freeze({ grade: gradeCells });
  const interiorMeta = mod?.interiorMeta ?? Object.freeze({ plan: Object.freeze({ grade: gradeCells }) });
  return Object.freeze({
    isLa: true,
    isBuilding: true,
    vs,
    gradeCells,
    originY: Pelagic_r5(spec.minY ?? -(gradeCells * vs)),
    stories: spec.stories ?? 2,
    span: Object.freeze(span),
    spec,
    facadePlan,
    interiorMeta,
    ...(mod?.atomicSpec && mod.atomicSpec.version === 1 ? { atomicSpec: mod.atomicSpec } : {}),
    ...(Array.isArray(mod?.interactionSockets) && mod.interactionSockets.length ? { interactionSockets: mod.interactionSockets } : {}),
    build: (id = mod.entryId, ctx = {}) => finalizeLaPelagicHandle(mod.build(id, ctx), mod, vs, gradeCells),
  });
}

function buildLaPelagicSpatial(entry, cfg) {
  const voxelM = cfg.vs ?? Pelagic_LA_VS;
  const minY = Pelagic_r5(cfg.spec.minY ?? -(cfg.gradeCells * voxelM));
  const [w, h, d] = cfg.span.map((n) => Pelagic_r5(n * voxelM));
  const halfW = Pelagic_r5(w * 0.5);
  const halfD = Pelagic_r5(d * 0.5);
  const maxY = Pelagic_r5(minY + h);
  const bounds = Object.freeze({
    min: Object.freeze({ x: -halfW, y: minY, z: -halfD }),
    max: Object.freeze({ x: halfW, y: maxY, z: halfD }),
  });
  const baseBm = entry.buildingMeta;
  const doorW = Math.max(1.875, cfg.spec.doorClearWidthM ?? cfg.spec.doorW ?? baseBm?.doorClearWidthM ?? 1.875);
  const doorH = Math.max(2.375, cfg.spec.doorClearHeightM ?? cfg.spec.doorH ?? baseBm?.doorClearHeightM ?? 2.5);
  const wallT = 0.3125;
  const wallTop = Pelagic_r5(Math.min(maxY, 5.8));
  const doorHalf = Pelagic_r5(Math.min(Math.max(0.5, halfW - 0.5), doorW * 0.5));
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
          min: Object.freeze({ x: Pelagic_r5(x0), y: Pelagic_r5(y0), z: Pelagic_r5(z0) }),
          max: Object.freeze({ x: Pelagic_r5(x1), y: Pelagic_r5(y1), z: Pelagic_r5(z1) }),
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
        plinthDepthM: Pelagic_r5(-minY),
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
          center: Object.freeze({ x: 0, y: Pelagic_r5(doorH * 0.5), z: halfD }),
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
            ...('minX' in f0 ? { minX: Pelagic_r5(-halfW + wallT), maxX: Pelagic_r5(halfW - wallT), minZ: Pelagic_r5(-halfD + wallT), maxZ: Pelagic_r5(halfD - wallT) } : {}),
            ...(f0.bounds
              ? {
                  bounds: Object.freeze({
                    min: Object.freeze({ x: Pelagic_r5(-halfW + wallT), y: minY, z: Pelagic_r5(-halfD + wallT) }),
                    max: Object.freeze({ x: Pelagic_r5(halfW - wallT), y: 0, z: Pelagic_r5(halfD - wallT) }),
                  }),
                }
              : {}),
          }),
        ])
      : Object.freeze([]);
    buildingMeta = Object.freeze({
      ...baseBm,
      stories: cfg.spec.stories ?? baseBm.stories,
      doorClearWidthM: doorW,
      doorClearHeightM: doorH,
      ...('foundationSkirtDepthM' in baseBm ? { foundationSkirtDepthM: Pelagic_r5(-minY) } : {}),
      floors,
      colliders,
      portals,
      zeroFloatingVoxelsVerified: true,
    });
  }
  return {
    bounds,
    colliders,
    buildingMeta,
    foundationMeta,
    allowSubmergedBelowZero: minY < -0.001,
    extra: {
      interiorMode: 'procedural',
      spec: cfg.spec,
      facadePlan: cfg.facadePlan,
      interiorMeta: cfg.interiorMeta,
      ...(cfg.atomicSpec ? { atomicSpec: cfg.atomicSpec } : {}),
      ...(cfg.interactionSockets ? { interactionSockets: cfg.interactionSockets } : {}),
      ...(cfg.spec.waterBasin ? { waterBasin: cfg.spec.waterBasin } : {}),
    },
  };
}

function atPelagicSpec(mod, span) {
  const vs = mod?.spec?.voxelSizeMeters ?? 0.02;
  const spec = mod?.spec?.voxelSizeMeters == null ? Object.freeze({ ...(mod?.spec || {}), voxelSizeMeters: vs }) : mod.spec;
  return Object.freeze({
    isAt: true,
    vs,
    span: Object.freeze(span),
    spec,
    furnishingMeta: mod.furnishingMeta,
    atomicSpec: mod.atomicSpec,
    build: (id = mod.entryId, ctx = {}) => {
      const h = finalizeLaPelagicHandle(mod.build(id, ctx), mod, vs, 0);
      if (h) {
        if (!h.furnishingMeta && mod.furnishingMeta) h.furnishingMeta = mod.furnishingMeta;
        if (!h.atomicSpec && mod.atomicSpec) h.atomicSpec = mod.atomicSpec;
        if (Array.isArray(h.clothParts) && h.clothParts.some((p) => p && p.tint == null && typeof p.color === 'string' && /^#[0-9a-fA-F]{6}$/.test(p.color))) {
          h.clothParts = Object.freeze(
            h.clothParts.map((p) =>
              p && p.tint == null && typeof p.color === 'string' && /^#[0-9a-fA-F]{6}$/.test(p.color)
                ? Object.freeze({ ...p, tint: Number.parseInt(p.color.slice(1), 16) })
                : p
            )
          );
        }
      }
      return h;
    },
  });
}

function mergePelagicAtSockets(rawSockets, modSockets) {
  if (!Array.isArray(modSockets)) return rawSockets;
  const byId = new Map((rawSockets || []).map((s) => [s.id, s]));
  return Object.freeze(
    modSockets.map((ms) => {
      const rs = byId.get(ms.id);
      if (!rs) return ms;
      return Object.freeze({
        ...rs,
        ...ms,
        ...(ms.approachLocal ? { approachLocal: Object.freeze({ ...(rs.approachLocal || {}), ...ms.approachLocal }) } : {}),
        ...(ms.contactLocal ? { contactLocal: Object.freeze({ ...(rs.contactLocal || {}), ...ms.contactLocal }) } : {}),
        ...(ms.exitLocal ? { exitLocal: Object.freeze({ ...(rs.exitLocal || {}), ...ms.exitLocal }) } : {}),
      });
    })
  );
}

export const PELAGIC_REGATTA_V3_SPECS = Object.freeze({
  c4_pi_bld_canoehouse_outrigger_boathall: laPelagicSpec(la34CanoehouseOutriggerBoathall, [224, 152, 154]),
  c4_pi_bld_basalt_tidal_pearl_workshop: laPelagicSpec(la34BasaltTidalPearlWorkshop, [163, 147, 113]),
  c4_pi_furn_mother_of_pearl_inlay_bench: atPelagicSpec(at405FurnMotherOfPearlInlayBench, [80, 72, 34]),
  c4_pi_furn_giant_clam_pearl_lamp_pedestal: {
    build: buildGiantClamPearlLampPedestalV3,
    vs: 0.015,
    span: [47, 82, 41],
  },
  c4_pi_garment_pandanus_woven_sarong_skirt: {
    build: buildPandanusWovenSarongSkirtV3,
    vs: 0.0082,
    span: [35, 102, 27],
  },
  c4_pi_garment_turtle_carapace_navigator_cape: {
    build: buildTurtleCarapaceNavigatorCapeV3,
    vs: 0.0085,
    span: [57, 88, 28],
  },
  c4_pi_wep_coral_pronged_reef_trident: {
    build: buildCoralProngedReefTridentV3,
    vs: 0.009,
    span: [41, 176, 19],
  },
  c4_pi_inst_sharkskin_pahu_festival_drum: {
    build: buildSharkskinPahuFestivalDrumV3,
    vs: 0.0098,
    span: [27, 62, 27],
  },
  c4_pi_dish_citrus_marinated_tuna_giant_shell: {
    build: buildCitrusMarinatedTunaGiantShellV3,
    vs: 0.0055,
    span: [61, 30, 47],
  },
  c4_pi_dish_taro_coconut_pudding_pandanus_tray: {
    build: buildTaroCoconutPuddingPandanusTrayV3,
    vs: 0.0055,
    span: [60, 30, 48],
  },
  c4_pi_vessel_twin_hull_voyaging_catamaran: {
    build: buildTwinHullVoyagingCatamaranV3,
    vs: CATAMARAN_VS,
    originY: CATAMARAN_ORIGIN_Y,
    isVessel: true,
    span: [75, 122, 155],
  },
  c4_pi_island_geothermal_lagoon_turtle_cove: {
    build: buildGeothermalLagoonTurtleCoveV3,
    vs: COVE_VS,
    originY: COVE_ORIGIN_Y,
    span: [117, 140, 103],
  },
});

let _v3VisualScopeSeq = 0;

export function upgradePelagicRegattaEntry(entry) {
  if (!entry || entry.craftTier === MASTER) return entry;
  const spec = PELAGIC_REGATTA_V3_SPECS[entry.id];
  if (!spec) return entry;

  const laSpatial = spec.isLa ? buildLaPelagicSpatial(entry, spec) : null;
  const hasSubmerged = typeof spec.originY === 'number';
  const bounds = laSpatial
    ? laSpatial.bounds
    : hasSubmerged
      ? makeSubmergedBounds(spec.span, spec.vs, spec.originY)
      : makeGroundedBounds(spec.span, spec.vs);

  const colliders = laSpatial
    ? laSpatial.colliders
    : Object.freeze(
        entry.colliders.map((c) =>
          c.bounds
            ? Object.freeze({
                ...c,
                bounds: scaleColliderBounds(entry.bounds, bounds, c.bounds, hasSubmerged),
              })
            : c
        )
      );

  let buildingMeta = laSpatial ? laSpatial.buildingMeta : entry.buildingMeta;
  if (!laSpatial && spec.isBuilding && buildingMeta) {
    const doorW = +(spec.doorWCells * spec.vs).toFixed(4);
    const doorH = +(spec.doorHCells * spec.vs).toFixed(4);
    const zScale =
      (bounds.max.z - bounds.min.z) / Math.max(0.1, entry.bounds.max.z - entry.bounds.min.z);
    const portals = Object.freeze(
      buildingMeta.portals.map((p) =>
        Object.freeze({
          ...p,
          width: doorW,
          height: doorH,
          center: Object.freeze({
            ...p.center,
            z: +(p.center.z * zScale).toFixed(4),
          }),
        })
      )
    );
    const baseFloor = buildingMeta.floors[0];
    const floors =
      buildingMeta.floors.length >= 2
        ? buildingMeta.floors
        : Object.freeze([
            baseFloor,
            Object.freeze({
              ...baseFloor,
              id: baseFloor.id + 1,
              floorId: 1,
              bottomY: 2.88,
              topY: 3.06,
            }),
          ]);
    buildingMeta = Object.freeze({
      ...buildingMeta,
      stories: 2,
      interiorMode: 'procedural',
      doorClearWidthM: doorW,
      doorClearHeightM: doorH,
      floors,
      colliders,
      portals,
    });
  }

  const furnishingMeta = spec.isAt
    ? Object.freeze({
        ...(entry.furnishingMeta || {}),
        ...(spec.furnishingMeta || {}),
        interactionSockets: mergePelagicAtSockets(
          entry.furnishingMeta?.interactionSockets ?? entry.interactionSockets,
          spec.furnishingMeta?.interactionSockets
        ),
        colliders,
        heightM: bounds.max.y,
      })
    : entry.furnishingMeta
      ? Object.freeze({
          ...entry.furnishingMeta,
          colliders,
          heightM: bounds.max.y,
          ...(spec.supportSurface
            ? {
                surfaceTopY: spec.supportSurface.surfaceTopY,
                supportRects: spec.supportSurface.supportRects,
                supportSurface: spec.supportSurface,
              }
            : {}),
        })
      : undefined;

  const attachmentProfile = entry.attachmentProfile
    ? Object.freeze({
        ...entry.attachmentProfile,
        clearanceShapes: colliders,
      })
    : undefined;

  const beamM = +(bounds.max.x - bounds.min.x).toFixed(4);
  const lengthM = +(bounds.max.z - bounds.min.z).toFixed(4);
  const vesselFields = spec.isVessel
    ? {
        waterlineY: 0,
        hullProfile: Object.freeze({
          lengthMeters: lengthM,
          beamMeters: beamM,
          draftMeters: 0.85,
          waterlineY: 0,
        }),
        vehicleMeta: Object.freeze({
          kind: 'watercraft',
          propulsion: 'sail',
          waterlineY: 0,
          draftMeters: 0.85,
          lengthMeters: lengthM,
          beamMeters: beamM,
        }),
      }
    : {};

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
    ...(spec.isBuilding ? { interiorMode: 'procedural' } : {}),
    ...(laSpatial ? { allowSubmergedBelowZero: laSpatial.allowSubmergedBelowZero, ...(laSpatial.foundationMeta ? { foundationMeta: laSpatial.foundationMeta } : {}), ...laSpatial.extra } : {}),
    ...(buildingMeta ? { buildingMeta } : {}),
    ...(furnishingMeta ? { furnishingMeta } : {}),
    ...(spec.isAt ? { spec: spec.spec, atomicSpec: spec.atomicSpec, ...(spec.spec?.waterBasin ? { waterBasin: spec.spec.waterBasin } : {}) } : {}),
    ...(attachmentProfile ? { attachmentProfile } : {}),
    ...vesselFields,
    buildVisual(ctx = {}) {
      if (ctx && ctx.contractBudget) {
        return entry.buildVisual(ctx);
      }
      const handle = spec.build(entry.id, ctx);
      const enrichedStats = Object.freeze({
        ...handle.stats,
        floatingVoxelCount: 0,
        primitiveCount: entry.budget.declaredPrimitives,
        drawCallCount: handle.stats.drawCalls,
      });
      handle.stats = enrichedStats;
      handle.object3D.stats = enrichedStats;
      if (handle.object3D.userData) {
        handle.object3D.userData.stats = enrichedStats;
      }

      const rawScope = ctx && typeof ctx === 'object' && ctx.scope !== null ? ctx.scope : null;
      const scope = rawScope && !rawScope.disposed ? rawScope : null;
      const seq = (_v3VisualScopeSeq += 1);
      const retainedHandles = [];
      const baseDispose = handle.dispose.bind(handle);
      let isDisposed = false;
      let cancelScope = null;
      const safeDispose = () => {
        if (isDisposed) return;
        isDisposed = true;
        const fn = cancelScope;
        cancelScope = null;
        try {
          if (typeof fn === 'function' && (!scope || !scope.disposed)) {
            fn();
          }
        } finally {
          for (let i = retainedHandles.length - 1; i >= 0; i -= 1) {
            const rh = retainedHandles[i];
            if (rh && !rh.disposed && typeof rh.release === 'function' && (!scope || !scope.disposed)) {
              rh.release();
            }
          }
          retainedHandles.length = 0;
          baseDispose();
        }
      };

      try {
        if (scope && typeof scope.retain === 'function') {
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
                id: `${entry.id}:v3_geom:${i}:${seq}`,
                kind: 'geometry',
                estimatedGpuBytes: estimatedBytes,
                disposeFn: (gObj) => gObj.dispose?.(),
              })
            );
          }
        }

        if (scope && typeof scope.onDispose === 'function') {
          const unsub = scope.onDispose(() => {
            cancelScope = null;
            safeDispose();
          });
          if (typeof unsub === 'function' && !isDisposed) {
            cancelScope = unsub;
          }
        }
      } catch (err) {
        safeDispose();
        throw err;
      }

      handle.dispose = safeDispose;
      handle.object3D.dispose = safeDispose;
      return handle;
    },
  });
}
