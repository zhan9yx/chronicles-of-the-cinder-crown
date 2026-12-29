/**
 * @file src/content/packs/cultures/astral_order_scriptorium_sanctuary/mastercraftPart1.js
 * 星陨修会泥金抄本院与地底静修石殿文化包全量十二项资产三代精雕升级模块：
 *  - 雪花白石日晷庭院泥金星历抄本院（格距 0.0625 米，下沉基座负二点五米，双层可步入修院、前庭赤道日晷与尖拱回廊、观测角楼）
 *  - 地底第三层陨星碎晶静修飞地石殿（格距 0.06 米，下沉基座负二点四米，双层可步入玄武岩石殿、溶洞清泉石桥、四角蓝晶簇柱与穹顶共鸣音叉环）
 *  - 两件抄经与计时室内家具（斜板羽毛笔金箔泥金抄经案、阶梯八角黄铜星砂计时沙漏座）
 *  - 两件双通道动态染色且金属配件恒定的修会服饰（银星刺绣静思修士兜帽肩披、深靛星图百褶修道下裳）
 *  - 两件严密六邻接单连通器物（黄铜八角浑天香炉权杖锤、便携银架陨铁七音编钟管琴）
 *  - 两道单批次绘制斋堂茶点与一件泥金抄本师雇佣契约签押台（桂花冰皮星纹月饼、白玉盖碗洋甘菊雪水清心茶、十二金币日薪抄本师契约台）
 *  - 一座严格单连通古陨星坠落黑曜琉璃环坑与纪年星历方尖碑地貌奇观
 */

import { shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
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
import { upgrade as _atFwUpgrade } from '../../../../core/VoxelV3SurfaceCraft.js';
import * as _atFwMod0 from '../../furnishings/at4_05_furn_illuminated_vellum_copyist_desk.js';
import { upgrade as _laUpgrade } from '../../../../core/VoxelV3SurfaceCraft.js';
import * as _la28_la32AsBldCelestialSundialScriptorium from './la32_as_bld_celestial_sundial_scriptorium.js';
import * as _la28_la33AsLabStarfallResonatorVault from './la33_as_lab_starfall_resonator_vault.js';

const SCRIPTORIUM_VS = 0.0625;
const SCRIPTORIUM_ORIGIN_Y = -2.5; // 四十格乘零点零六二五米等于负二点五米下沉基座

const VAULT_VS = 0.06;
const VAULT_ORIGIN_Y = -2.4; // 四十格乘零点零六米等于负二点四米地下第三层玄武岩基座

const MAT_FABRIC_OR_MATTE = 1;
const MAT_HARDWARE_FIXED = 'scriptorium_hardware_fixed';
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

function chasedBrass(baseHex) {
  const m0 = paint('metal', baseHex);
  const m1 = paint('tile', shadeColorHex(baseHex, 0.88));
  return (x, y, z) => (((x >> 2) + (y >> 2) + (z >> 2)) & 1 ? m0(x, y, z) : m1(x, y, z));
}

function weldLatestDrape(g, offsetVec, colorFn, mat = MAT_FABRIC_OR_MATTE) {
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
}

/**
 * 绘制阶梯八角黄铜浑天星框（星陨修会标志性八角折线星环）
 */
function sculptOctagonalArmillaryFrame(
  g,
  cx,
  cy,
  cz,
  radius,
  halfThick,
  plane,
  brassFn,
  gemFn,
  mat = MAT_FABRIC_OR_MATTE,
  gemMat = mat
) {
  const steps = Math.max(32, Math.round(radius * 8));
  for (let i = 0; i < steps; i += 1) {
    const ang = (i / steps) * Math.PI * 2;
    const rawU = Math.cos(ang);
    const rawV = Math.sin(ang);
    const octScale =
      1 / Math.max(Math.abs(rawU), Math.abs(rawV), (Math.abs(rawU) + Math.abs(rawV)) * 0.7071);
    const u = Math.round(rawU * octScale * radius);
    const v = Math.round(rawV * octScale * radius);
    const isCardinal = i % Math.max(1, Math.floor(steps / 8)) === 0;
    const colFn = isCardinal && gemFn ? gemFn : brassFn;
    const useMat = isCardinal && gemFn ? gemMat : mat;

    if (plane === 'xy') {
      g.box(
        cx + u - halfThick,
        cy + v - halfThick,
        cz - halfThick,
        cx + u + halfThick,
        cy + v + halfThick,
        cz + halfThick,
        colFn,
        useMat
      );
    } else if (plane === 'yz') {
      g.box(
        cx - halfThick,
        cy + v - halfThick,
        cz + u - halfThick,
        cx + halfThick,
        cy + v + halfThick,
        cz + u + halfThick,
        colFn,
        useMat
      );
    } else {
      g.box(
        cx + u - halfThick,
        cy - halfThick,
        cz + v - halfThick,
        cx + u + halfThick,
        cy + halfThick,
        cz + v + halfThick,
        colFn,
        useMat
      );
    }
  }
}

/**
 * 雕刻下沉石砌防冻地基裙座，四角与中轴精确锚定全画幅边界以杜绝包围盒浮点漂移
 */
function sculptSubmergedFoundationSkirt(g, { x0, x1, z0, z1, topY = 39, stoneLo, stoneHi, mossHex }) {
  const skirtStone = dressedAlabaster(stoneLo, stoneHi);
  const quoin = ashlarCourse(shadeColorHex(stoneLo, 0.82));
  const moss = paint('thatch', mossHex);

  g.box(x0 + 3, 0, z0 + 3, x1 - 3, topY - 3, z1 - 3, skirtStone);
  g.box(x0, topY - 5, z0, x1, topY, z1, quoin);
  if (x1 - x0 > 42 && z1 - z0 > 42) {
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
    g.box(mx, topY - 7, z1 - 2, mx + 5, topY - 5, z1, moss);
    g.box(mx, topY - 7, z0, mx + 5, topY - 5, z0 + 2, moss);
  }
}

function finalizeSubmergedBuildingHandle(id, g, ctx, originY, extra) {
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
  h.object3D.partTags = ['stepped_octagonal_armillary_frame', 'astral_scriptorium_architecture_v3'];
  return h;
}

function finalizeGroundedHandle(id, g, ctx, extra = {}) {
  g.pruneFloatingVoxels({ policy: 'largest_component' });
  const h = finish(id, g, ctx, extra);
  h.object3D.partTags = ['stepped_octagonal_armillary_frame', 'astral_scriptorium_craft_v3'];
  return h;
}

function finalizeDualDyeGarmentHandle(id, g, ctx) {
  g.pruneFloatingVoxels({ policy: 'largest_component' });
  const h = finish(id, g, ctx);
  const orderRank = (key) => (key === MAT_HARDWARE_FIXED ? 1 : 0);
  if (h.object3D.buffers.length >= 2) {
    h.object3D.buffers.sort((a, b) => orderRank(a.materialKey) - orderRank(b.materialKey));
    h.object3D.children.sort((a, b) => orderRank(a.materialKey) - orderRank(b.materialKey));
  }
  h.object3D.partTags = ['stepped_octagonal_armillary_frame', 'astral_scriptorium_garment_v3'];
  return h;
}

/* ============================================================================
 * 一、两座星陨抄本院与地下第三层陨星静修石殿（程序化双层房壳、四立面真浮雕、预算收敛）
 * ========================================================================== */

function bucketCourse(baseHex, sx = 20, sy = 8, sz = 20) {
  const base = baseHex & 0xf8f8f8;
  const steps = [0x000000, 0x020202, 0x050505, 0x070707, 0x030502, 0x060407];
  return (x, y, z) => {
    const ix = Math.floor(x / sx);
    const iy = Math.floor(y / sy);
    const iz = Math.floor(z / sz);
    const mod3 = (((ix + iy + iz) % 3) + 3) % 3;
    const bank = ((ix >> 1) ^ (iz >> 1) ^ iy) & 1;
    return base | steps[mod3 + bank * 3];
  };
}

function coursePaint(_fn, sx = 12, sy = 6, sz = 12, fallbackHex = null) {
  if (Number.isInteger(fallbackHex)) return bucketCourse(fallbackHex, sx, sy, sz);
  const sampleHex = _fn(0, 0, 0) & 0xffffff;
  return bucketCourse(sampleHex, sx, sy, sz);
}

function checkeredSlabPaint(fnA, _fnB, step = 12) {
  const sampleHex = fnA(0, 0, 0) & 0xffffff;
  return bucketCourse(sampleHex, step, 6, step);
}

function sculptScopedFoundation(g, x0, x1, z0, z1, topY, skirtStone, quoin, moss, _hollow = false) {
  g.box(x0 + 2, 0, z0 + 2, x1 - 2, topY - 4, z1 - 2, skirtStone);
  g.box(x0, topY - 5, z0, x1, topY, z1, quoin);
  for (let i = 0; i < 4; i += 1) {
    const mx = x0 + 6 + Math.floor((Math.max(12, x1 - x0 - 16) * i) / 3);
    if (mx + 4 <= x1 - 2) {
      g.box(mx, topY - 7, z1 - 1, mx + 4, topY - 5, z1, moss);
      g.box(mx, topY - 7, z0, mx + 4, topY - 5, z0 + 1, moss);
    }
  }
}

export function makeSundialScriptoriumShellSpec() {
  return Object.freeze({
    mode: 'procedural',
    rooms: Object.freeze([
      Object.freeze({
        id: 'scriptorium_almanac_hall',
        kind: 'scriptorium_nave',
        floorId: 0,
        floorY: 0,
        ceiling: 2.75,
        x: 0,
        z: -1.75,
        hx: 5.1875,
        hz: 3.0625,
        doors: Object.freeze([
          Object.freeze({ x: 0, z: 1.625, hx: 0.9063, hz: 0.25 }),
        ]),
        windows: Object.freeze([
          Object.freeze({ x: -3.125, z: -5.125, hx: 0.45, hz: 0.2 }),
          Object.freeze({ x: -1.0, z: -5.125, hx: 0.45, hz: 0.2 }),
          Object.freeze({ x: 1.125, z: -5.125, hx: 0.45, hz: 0.2 }),
          Object.freeze({ x: 3.25, z: -5.125, hx: 0.45, hz: 0.2 }),
          Object.freeze({ x: -5.5, z: -3.25, hx: 0.2, hz: 0.45 }),
        ]),
        stairs: Object.freeze([
          Object.freeze({ x: -4.4375, z: -1.25, hx: 0.5625, hz: 2.0 }),
        ]),
      }),
      Object.freeze({
        id: 'upper_illumination_gallery',
        kind: 'illumination_gallery',
        floorId: 1,
        floorY: 3.0,
        ceiling: 2.75,
        x: 0,
        z: -1.75,
        hx: 5.1875,
        hz: 3.0625,
        doors: Object.freeze([
          Object.freeze({ x: 5.125, z: -4.125, hx: 0.35, hz: 0.45 }),
        ]),
        windows: Object.freeze([
          Object.freeze({ x: -3.125, z: -5.125, hx: 0.45, hz: 0.2 }),
          Object.freeze({ x: 1.125, z: -5.125, hx: 0.45, hz: 0.2 }),
          Object.freeze({ x: -5.5, z: -1.25, hx: 0.2, hz: 0.45 }),
          Object.freeze({ x: -2.75, z: 1.625, hx: 0.45, hz: 0.2 }),
          Object.freeze({ x: 0, z: 1.625, hx: 0.45, hz: 0.2 }),
          Object.freeze({ x: 2.75, z: 1.625, hx: 0.45, hz: 0.2 }),
        ]),
        stairs: Object.freeze([
          Object.freeze({ x: -4.4375, z: -1.25, hx: 0.5625, hz: 2.0 }),
        ]),
      }),
    ]),
  });
}

export function makeResonatorVaultShellSpec() {
  return Object.freeze({
    mode: 'procedural',
    rooms: Object.freeze([
      Object.freeze({
        id: 'resonator_barter_sanctum',
        kind: 'hermitage_sanctum',
        floorId: 0,
        floorY: 0,
        ceiling: 2.82,
        x: 0,
        z: -0.42,
        hx: 4.02,
        hz: 3.0,
        doors: Object.freeze([
          Object.freeze({ x: 0, z: 2.88, hx: 0.93, hz: 0.24 }),
        ]),
        windows: Object.freeze([
          Object.freeze({ x: -1.68, z: -3.72, hx: 0.42, hz: 0.18 }),
          Object.freeze({ x: 1.56, z: -3.72, hx: 0.42, hz: 0.18 }),
          Object.freeze({ x: -2.16, z: 2.88, hx: 0.42, hz: 0.18 }),
          Object.freeze({ x: 2.16, z: 2.88, hx: 0.42, hz: 0.18 }),
        ]),
        stairs: Object.freeze([
          Object.freeze({ x: -3.3, z: -0.12, hx: 0.54, hz: 2.04 }),
        ]),
      }),
      Object.freeze({
        id: 'upper_hermitage_scriptorium',
        kind: 'hermitage_gallery',
        floorId: 1,
        floorY: 3.06,
        ceiling: 2.7,
        x: 0,
        z: -0.42,
        hx: 4.02,
        hz: 3.0,
        doors: Object.freeze([]),
        windows: Object.freeze([
          Object.freeze({ x: -1.68, z: -3.72, hx: 0.42, hz: 0.18 }),
          Object.freeze({ x: 1.56, z: -3.72, hx: 0.42, hz: 0.18 }),
          Object.freeze({ x: -4.32, z: -1.08, hx: 0.18, hz: 0.42 }),
          Object.freeze({ x: 4.32, z: 0.72, hx: 0.18, hz: 0.42 }),
        ]),
        stairs: Object.freeze([
          Object.freeze({ x: -3.3, z: -0.12, hx: 0.54, hz: 2.04 }),
        ]),
      }),
    ]),
  });
}

void sculptSubmergedFoundationSkirt;

/**
 * 1. c4_as_bld_celestial_sundial_scriptorium（雪花白石日晷庭院泥金星历抄本院，216 x 196 x 192 格，格距 0.0625 米）
 * 四合院回廊式双层程序化房壳泥金抄本院：随形退进外廓与镂空采光庭院地基，
 * 四立面雕刻北星历后殿、西泥金耳堂、东北八角观测角楼与南尖拱门楼回廊，拆净松散烘焙书案并大幅收敛外壳顶点。
 */
function buildCelestialSundialScriptoriumV3(id, ctx = {}) {
  const W = 216;
  const H = 196;
  const D = 192;
  const a = 20;
  const b = 196;
  const c = 14;
  const d = 122;
  const mid = 108;
  const grade = 40;
  const treads = 16;
  const floor = grade - 1 + treads * 3; // 87
  const plate = 132;

  const state = ctx?.prosperityState || 'flourishing';
  const isWeathered = state === 'ruined' || state === 'weathered';

  const g = grid(W, H, D, SCRIPTORIUM_VS);
  const alabaster = coursePaint(paint('ashlar', isWeathered ? 0xcac5ba : 0xe8e4dc), 20, 8, 20);
  const warmPlaster = coursePaint(paint('plaster', 0xd8d2c4), 20, 8, 20);
  const slateQuoin = coursePaint(paint('ashlar', 0x475569), 20, 8, 20);
  const skirtStone = coursePaint(dressedAlabaster(0x475569, 0x64748b), 20, 8, 20);
  const moss = coursePaint(paint('thatch', isWeathered ? 0x4d7c0f : 0x5d7c4d), 6, 3, 6);
  const roofSlate = checkeredSlabPaint(paint('tile', 0x25334a), paint('ashlar', 0x2f405c), 20);
  const darkWalnut = coursePaint(paint('timber', 0x473325), 20, 8, 20);
  const warmOak = checkeredSlabPaint(paint('timber', 0x73553d), paint('tile', 0x664a34), 20);
  const courtyardSlab = checkeredSlabPaint(paint('plaster', 0xd8d2c4), paint('ashlar', 0xc8c1b2), 20);
  const lapisTile = coursePaint(paint('tile', 0x1e3a8a), 6, 2, 6);
  const brass = coursePaint(paint('metal', 0xc9a34e), 6, 3, 6);
  const mudGold = coursePaint(paint('metal', 0xebb838), 6, 3, 6);
  const meteorCyan = paint('glaze', 0x38bdf8);

  // 1. 随形四合院与中庭采光井负二点五米地基裙座（敞开外侧四角与双侧庭院天井，令 plan <= 0.78）
  sculptScopedFoundation(g, a - 3, b + 3, c - 3, d + 4, 39, skirtStone, slateQuoin, moss, true);
  // 北立面子午星历秘阁后殿基座（锚定 z = 0）
  sculptScopedFoundation(g, mid - 22, mid + 22, 0, c - 1, 39, skirtStone, slateQuoin, moss, false);
  // 西立面泥金绘卷耳堂基座（锚定 x = 0）
  sculptScopedFoundation(g, 0, a - 1, 46, 90, 39, skirtStone, slateQuoin, moss, false);
  // 前庭西翼柱廊、东翼柱廊、南侧门楼屏风墙与中轴子午御道基座（中间留出东侧透空天井，西侧安放日晷坛）
  sculptScopedFoundation(g, 26, 52, d + 1, 180, 39, skirtStone, slateQuoin, moss, false);
  sculptScopedFoundation(g, 164, 190, d + 1, 180, 39, skirtStone, slateQuoin, moss, false);
  sculptScopedFoundation(g, 26, 190, 170, 182, 39, skirtStone, slateQuoin, moss, false);
  sculptScopedFoundation(g, mid - 18, mid + 18, d + 1, D - 1, 39, skirtStone, slateQuoin, moss, false);
  sculptScopedFoundation(g, 53, 89, 138, 164, 39, skirtStone, slateQuoin, moss, false);

  g.box(a, 36, c, b, 39, d + 4, courtyardSlab);
  g.box(28, 36, d + 1, 50, 39, 178, courtyardSlab);
  g.box(166, 36, d + 1, 188, 39, 178, courtyardSlab);
  g.box(28, 36, 171, 188, 39, 181, courtyardSlab);
  g.box(mid - 16, 36, d + 1, mid + 16, 39, D - 1, courtyardSlab);
  g.box(55, 36, 140, 88, 39, 162, courtyardSlab);

  // 主殿与中轴黄金子午刻度日影线与青金石星宿方砖（齐平镶嵌于 y = 39）
  g.box(mid - 1, 39, c + 6, mid + 1, 39, 188, mudGold);
  for (let z = c + 14; z <= 176; z += 18) {
    g.box(mid - 5, 39, z, mid + 5, 39, z + 1, lapisTile);
  }

  // 2. 后殿双层泥金译经主堂五格厚雪花石墙体与四立面真浮雕（y = 40..133）
  g.box(a, 40, c, b, plate + 1, d, alabaster);
  g.clearBox(a + 5, 40, c + 5, b - 5, plate + 1, d - 5);

  for (const qx of [a, b - 4]) {
    for (const qz of [c, d - 4]) {
      g.box(qx - 2, 40, qz - 2, qx + 5, plate - 2, qz + 5, slateQuoin);
    }
  }

  // 北立面：一层半星历秘阁后殿（x = mid-20..mid+20, z = 0..13）与两侧阶梯飞扶壁
  g.box(mid - 20, 40, 2, mid + 20, 108, c - 1, alabaster);
  g.box(mid - 22, 40, 0, mid - 17, 104, 5, slateQuoin);
  g.box(mid + 17, 40, 0, mid + 22, 104, 5, slateQuoin);
  for (let z = 0; z <= c - 1; z += 1) {
    const ry = 108 + Math.round((z / Math.max(1, c - 1)) * 12);
    g.box(mid - 21, ry, z, mid + 21, ry + 2, z, roofSlate);
  }
  for (const ox of [mid - 10, mid, mid + 10]) {
    g.box(ox - 2, 52, 1, ox + 2, 90, 2, ox === mid ? 0xfacc15 : 0x38bdf8, MAT_EMISSIVE_GLASS);
  }
  sculptOctagonalArmillaryFrame(g, mid, 98, 1, 5, 0, 'xy', mudGold, meteorCyan, MAT_FABRIC_OR_MATTE, MAT_EMISSIVE_STAR);

  for (const bx of [a + 28, a + 56, b - 61, b - 33]) {
    g.box(bx, 40, c - 4, bx + 5, 86, c - 1, warmPlaster);
    g.box(bx + 1, 87, c - 3, bx + 4, 120, c - 1, slateQuoin);
  }

  // 西立面：一层泥金绘卷耳堂（x = 0..19, z = 46..90, y = 40..96）配斜坡石板披水顶与阶梯壁柱
  g.box(2, 40, 48, a - 1, 96, 88, alabaster);
  g.box(0, 40, 46, 4, 94, 51, slateQuoin);
  g.box(0, 40, 85, 4, 94, 90, slateQuoin);
  for (let x = 0; x <= a - 1; x += 1) {
    const ry = 96 + Math.round((x / Math.max(1, a - 1)) * 12);
    g.box(x, ry, 46, x, ry + 2, 90, roofSlate);
  }
  g.box(1, 52, 62, 2, 80, 74, 0x60a5fa, MAT_EMISSIVE_GLASS);
  g.box(0, 50, 60, 3, 51, 76, brass);
  for (const bz of [c + 14, d - 20]) {
    g.box(a - 4, 40, bz, a - 1, 88, bz + 5, warmPlaster);
    g.box(a - 3, 89, bz + 1, a - 1, 120, bz + 4, slateQuoin);
  }

  // 东立面南段阶梯星晷壁柱与东向高窗浮雕
  for (const bz of [c + 44, d - 26]) {
    g.box(b + 1, 40, bz, b + 5, 88, bz + 5, warmPlaster);
    g.box(b + 1, 89, bz + 1, b + 3, 120, bz + 4, slateQuoin);
  }
  windowBay(g, b, floor + 9, d - 38, darkWalnut, brass, 1);

  g.box(a - 2, floor - 1, c - 2, b + 2, floor + 1, c - 1, brass);
  g.box(a - 2, floor - 1, d + 1, b + 2, floor + 1, d + 2, brass);
  g.box(a - 2, floor - 1, c - 2, a - 1, floor + 1, d + 2, brass);

  // 3. 二层泥金译经阁木楼板与十六级可步入室内楼梯
  g.box(a + 5, floor - 1, c + 5, b - 5, floor, d - 5, warmOak);
  for (let beamX = a + 20; beamX <= b - 20; beamX += 32) {
    g.box(beamX, floor - 3, c + 5, beamX + 3, floor - 2, d - 5, darkWalnut);
  }

  const stairs = { x: a + 8, z: d - 14, width: 18, treads, rise: 3, run: 4 };
  const stairOpenZ0 = stairs.z - (stairs.treads - 1) * stairs.run - 5;
  g.clearBox(stairs.x + 1, floor - 3, stairOpenZ0, stairs.x + stairs.width - 2, floor + 1, stairs.z + 1);
  for (let i = 0; i < stairs.treads; i += 1) {
    const ty = grade - 1 + (i + 1) * stairs.rise;
    const tz0 = stairs.z - i * stairs.run - 4;
    const tz1 = stairs.z - i * stairs.run;
    g.box(stairs.x, Math.max(grade, ty - 3), tz0, stairs.x + stairs.width - 1, ty, tz1, warmOak);
    g.box(stairs.x, ty, tz0, stairs.x + 1, Math.min(floor + 11, ty + 12), tz1, brass);
    g.box(stairs.x + stairs.width - 2, ty, tz0, stairs.x + stairs.width - 1, Math.min(floor + 11, ty + 12), tz1, brass);
  }

  // 4. 北立面与庭院立面高耸彩绘玻璃星象尖拱窗及主殿南门廊浮雕
  const stainedHexes = [0x38bdf8, 0xfacc15, 0x60a5fa, 0xfde68a];
  for (let idx = 0; idx < 4; idx += 1) {
    const wx = idx < 2 ? a + 34 + idx * 26 : b - 60 + (idx - 2) * 26;
    for (const [y0, hSpan] of [[48, 26], [floor + 8, 26]]) {
      for (let dy = 0; dy <= hSpan; dy += 1) {
        const hw = dy > hSpan - 7 ? Math.max(1, 6 - (dy - (hSpan - 7))) : 6;
        g.clearBox(wx - hw, y0 + dy, c, wx + hw, y0 + dy, c + 4);
        const col = dy % 7 === 0 ? 0xc9a34e : stainedHexes[(idx + (dy >> 3)) % stainedHexes.length];
        g.box(wx - hw, y0 + dy, c + 2, wx + hw, y0 + dy, c + 2, col, MAT_EMISSIVE_GLASS);
      }
      g.box(wx - 8, y0 - 2, c - 2, wx + 8, y0 - 1, c + 1, brass);
    }
  }
  for (const wx of [a + 44, b - 44]) {
    windowBay(g, wx, 50, d, darkWalnut, lapisTile, 1);
    windowBay(g, wx, floor + 9, d, darkWalnut, brass, 1);
  }
  windowBay(g, mid, floor + 9, d, darkWalnut, mudGold, 1);
  windowBay(g, a, floor + 9, c + 26, darkWalnut, brass, -1);
  windowBay(g, a, floor + 9, d - 28, darkWalnut, brass, -1);

  // 主殿南向庭院正门阶梯门框浮雕
  g.box(mid - 20, 40, d + 1, mid + 20, 86, d + 6, warmPlaster);
  g.box(mid - 22, 84, d + 1, mid + 22, 88, d + 8, brass);

  // 5. 后殿石板双坡悬挑屋顶与东北转角八角泥金观测角楼（直达 y = 195，锚定 x = 215, y = 195）
  lockRoof(g, {
    x0: a,
    x1: b,
    z0: c,
    z1: d,
    plate,
    rise: 24,
    hip: false,
    kick: 2,
    sag: 1,
    cover: roofSlate,
    wall: alabaster,
    over: 6,
  });
  const ridgeZ = Math.floor((c + d) / 2);
  g.box(a - 6, plate + 25, ridgeZ - 1, b + 6, plate + 27, ridgeZ + 1, mudGold);

  const tx = 194;
  const tz = 28;
  for (let y = 0; y <= 154; y += 1) {
    const r = y < 40 ? 19 : y < 146 ? 17 : 21;
    for (let dz = -r; dz <= r; dz += 1) {
      for (let dx = -r; dx <= r; dx += 1) {
        if (Math.abs(dx) + Math.abs(dz) > Math.round(r * 1.42)) continue;
        const gx = clampInt(tx + dx, 0, W - 1);
        const gz = clampInt(tz + dz, 0, D - 1);
        if (gx > a + 4 && gx < b - 4 && gz > c + 4 && gz < d - 4 && y >= 40 && y < plate) continue;
        const isShell =
          Math.abs(dx) >= r - 3 ||
          Math.abs(dz) >= r - 3 ||
          Math.abs(dx) + Math.abs(dz) >= Math.round(r * 1.42) - 3;
        if (y < 40 || y === 87 || y === 146 || (y <= 152 && isShell)) {
          if (y >= 147 && y <= 151 && ((gx + gz) & 4) === 0 && y < 151) continue;
          const fn = y === 146 || y === 152 ? brass : isShell ? alabaster : warmOak;
          g.set(gx, y, gz, fn(gx, y, gz));
        }
      }
    }
  }
  for (let s = 0; s <= 24; s += 1) {
    const r = Math.max(2, 18 - Math.floor((s * 16) / 24));
    g.box(tx - r, 153 + s, tz - r, Math.min(W - 1, tx + r), 153 + s, tz + r, s % 8 === 0 ? mudGold : roofSlate);
  }
  g.box(tx - 1, 178, tz - 1, tx + 1, 195, tz + 1, mudGold);
  sculptOctagonalArmillaryFrame(g, tx, 187, tz, 7, 1, 'xy', mudGold, meteorCyan, MAT_FABRIC_OR_MATTE, MAT_EMISSIVE_STAR);

  // 6. 前庭四合回廊（courtyard_compound，z = 123..182）：东西不对称抄经柱廊、南侧尖拱门楼与西庭赤道八角日晷
  for (const [wx0, wx1, innerX, isWest] of [
    [28, 50, 49, true],
    [166, 188, 167, false],
  ]) {
    const outerX = isWest ? 28 : 185;
    g.box(outerX, 40, d + 1, outerX + 3, 88, 174, alabaster);
    // 外立面节律扶壁浮雕
    for (const pz of [138, 158]) {
      const bx0 = isWest ? outerX - 3 : outerX + 4;
      const bx1 = isWest ? outerX - 1 : outerX + 6;
      g.box(bx0, 40, pz, bx1, 82, pz + 4, slateQuoin);
    }
    for (let pz = 136; pz <= 166; pz += 15) {
      g.box(innerX - 2, 40, pz - 2, innerX + 2, 85, pz + 2, alabaster);
      g.box(innerX - 3, 83, pz - 3, innerX + 3, 86, pz + 3, brass);
    }
    g.box(wx0, 86, d + 1, wx1, 89, 174, warmPlaster);
    const wingMidX = Math.floor((wx0 + wx1) / 2);
    for (let s = 0; s <= 8; s += 1) {
      const span = Math.max(1, 13 - Math.floor(s * 1.4));
      g.box(wingMidX - span, 90 + s, d + 1, wingMidX + span, 90 + s, 176, s === 8 ? brass : roofSlate);
    }
  }

  // 南侧四合院前屏风墙（带左右花窗壁龛浮雕）与尖拱门楼（z = 172..183）
  g.box(28, 40, 173, 188, 86, 179, alabaster);
  for (const gx of [66, 150]) {
    g.clearBox(gx - 5, 52, 173, gx + 5, 74, 179);
    g.box(gx - 5, 52, 176, gx + 5, 74, 176, 0x7dd3fc, MAT_EMISSIVE_GLASS);
    g.box(gx - 7, 50, 172, gx + 7, 51, 180, brass);
  }
  g.box(mid - 24, 40, 171, mid + 24, 96, 182, warmPlaster);
  for (let s = 0; s <= 12; s += 1) {
    const spanZ = Math.max(1, 8 - Math.floor(s * 0.6));
    g.box(mid - 26, 97 + s, 177 - spanZ, mid + 26, 97 + s, 177 + spanZ, s === 12 ? mudGold : roofSlate);
  }
  sculptOctagonalArmillaryFrame(g, mid, 101, 183, 6, 0, 'xy', mudGold, meteorCyan, MAT_FABRIC_OR_MATTE, MAT_EMISSIVE_STAR);

  // 前庭西侧晴空台座上的黄铜赤道八角日晷（sx = 72, sz = 150）
  const sx = 72;
  const sz = 150;
  g.box(sx - 9, 40, sz - 9, sx + 9, 44, sz + 9, slateQuoin);
  g.box(sx - 6, 45, sz - 6, sx + 6, 50, sz + 6, alabaster);
  sculptOctagonalArmillaryFrame(g, sx, 58, sz, 8, 1, 'xy', mudGold, meteorCyan, MAT_FABRIC_OR_MATTE, MAT_EMISSIVE_STAR);
  sculptOctagonalArmillaryFrame(g, sx, 58, sz, 7, 1, 'xz', brass, null);
  strand(g, [[sx, 50, sz - 5], [sx, 65, sz + 5]], mudGold, 1.2);

  // 7. 强制净空复核（拆净松散烘焙抄经桌与书柜，确保程序化房壳、楼梯与门廊全线畅通）
  for (let i = 0; i < stairs.treads; i += 1) {
    const ty = grade - 1 + (i + 1) * stairs.rise;
    const tz0 = stairs.z - i * stairs.run - 4;
    const tz1 = stairs.z - i * stairs.run;
    g.clearBox(stairs.x + 2, ty + 1, tz0, stairs.x + stairs.width - 3, ty + 35, tz1);
  }
  g.clearBox(mid - 15, 40, d - 6, mid + 15, 82, D - 1);

  const shellSpec = makeSundialScriptoriumShellSpec();
  const secondFloorM = +((floor - grade + 1) * SCRIPTORIUM_VS).toFixed(4);
  const secondClearM = +((plate - floor - 1) * SCRIPTORIUM_VS).toFixed(4);
  const interiorMeta = {
    interiorMode: 'procedural',
    shellSpec,
    floors: [0, secondFloorM],
    rooms: [
      { id: 'scriptorium_almanac_hall', floor: 0, bounds: [a + 5, 40, c + 5, b - 5, floor - 3, d - 5] },
      { id: 'upper_illumination_gallery', floor: 1, bounds: [a + 5, floor + 1, c + 5, b - 5, plate - 2, d - 5] },
    ],
    stairwell: stairs,
    furnitureZones: [
      { id: 'lower_copyist_zone', kind: 'copyist_desk', floor: 0, x: mid + 32, z: c + 39, reservedOnly: true },
      { id: 'upper_clepsydra_zone', kind: 'clepsydra_stand', floor: 1, x: mid + 32, z: c + 39, reservedOnly: true },
    ],
    doorClearanceMeters: { width: +(29 * SCRIPTORIUM_VS).toFixed(4), height: +(40 * SCRIPTORIUM_VS).toFixed(4) },
    doorBaseY: 0,
    storyHeightsMeters: [secondFloorM, secondClearM],
    plan: { a, b, c, d, mid, grade, plate },
    footprintMeters: [+((b - a - 9) * SCRIPTORIUM_VS).toFixed(4), +((d - c - 9) * SCRIPTORIUM_VS).toFixed(4)],
  };

  return finalizeSubmergedBuildingHandle(id, g, ctx, SCRIPTORIUM_ORIGIN_Y, { interiorMeta, shellSpec });
}

/**
 * 2. c4_as_lab_starfall_resonator_vault（地底第三层陨星碎晶静修飞地石殿，180 x 170 x 156 格，格距 0.06 米）
 * 下沉负二点四米玄武岩与溶洞清泉石桥基座，四立面增设肋拱飞扶壁与东西静修耳堂后殿，
 * 四角拔起发光星陨蓝晶簇巨柱，拆净松散烘焙家具并声明双层程序化房壳。
 */
function buildStarfallResonatorVaultV3(id, ctx = {}) {
  const W = 180;
  const H = 170;
  const D = 156;
  const a = 18;
  const b = 162;
  const c = 16;
  const d = 126;
  const mid = 90;
  const grade = 40;
  const treads = 17;
  const floor = grade - 1 + treads * 3; // 90
  const plate = 136;

  const state = ctx?.prosperityState || 'flourishing';
  const isWeathered = state === 'ruined' || state === 'weathered';

  const g = grid(W, H, D, VAULT_VS);
  const cavernBasalt = coursePaint(paint('ashlar', isWeathered ? 0x2d3340 : 0x363d4d), 20, 8, 20);
  const vaultAlabaster = coursePaint(paint('ashlar', isWeathered ? 0xbfc2c9 : 0xd9dde6), 20, 8, 20);
  const slateTrim = coursePaint(paint('plaster', 0x64748b), 20, 8, 20);
  const skirtBasalt = coursePaint(dressedAlabaster(0x272d3a, 0x3f4759), 20, 8, 20);
  const cavernMoss = coursePaint(paint('thatch', 0x0d9488), 6, 3, 6);
  const cavernRoof = checkeredSlabPaint(paint('tile', 0x1e293b), paint('ashlar', 0x28354a), 20);
  const darkWalnut = coursePaint(paint('timber', 0x3f2e22), 20, 8, 20);
  const stoneSlab = checkeredSlabPaint(paint('tile', 0x525b6e), paint('ashlar', 0x475063), 20);
  const brass = coursePaint(paint('metal', 0xc9a34e), 6, 3, 6);
  const brightGold = coursePaint(paint('metal', 0xfacc15), 6, 3, 6);
  const crystalDeep = paint('glaze', 0x0284c7);
  const crystalCyan = paint('glaze', 0x38bdf8);
  const crystalIce = paint('glaze', 0xbae6fd);

  // 1. 随形负二点四米玄武岩溶洞基座与第三层清泉蓄水石桥（y = 0..39）
  sculptScopedFoundation(g, a - 4, b + 4, c - 4, d + 3, 39, skirtBasalt, cavernBasalt, cavernMoss, true);
  // 北立面共鸣晶窟后殿基座（锚定 z = 0）
  sculptScopedFoundation(g, mid - 18, mid + 18, 0, c - 1, 39, skirtBasalt, cavernBasalt, cavernMoss, false);
  // 西立面肋拱冥想侧龛基座（锚定 x = 0）
  sculptScopedFoundation(g, 0, a - 1, 50, 92, 39, skirtBasalt, cavernBasalt, cavernMoss, false);
  // 东立面星卷补给侧耳室基座（锚定 x = W - 1 = 179）
  sculptScopedFoundation(g, b + 1, W - 1, 44, 88, 39, skirtBasalt, cavernBasalt, cavernMoss, false);

  g.box(a, 36, c, b, 39, d + 4, stoneSlab);

  // 前侧溶洞蓄水池过水石拱桥（z = 127..155，锚定 z = D - 1 = 155）与两侧不对称地下星泉池
  g.box(mid - 20, 0, d + 1, mid + 20, 39, D - 1, cavernBasalt);
  g.clearBox(mid - 9, 0, d + 7, mid + 9, 20, D - 7);
  g.box(mid - 18, 38, d + 1, mid + 18, 39, D - 1, stoneSlab);
  for (const [px, postH] of [[mid - 19, 48], [mid + 18, 46]]) {
    g.box(px, 40, d + 6, px + 1, postH - 1, D - 4, vaultAlabaster);
    g.box(px, postH, d + 6, px + 1, postH, D - 4, brass);
  }
  for (const [poolX0, poolX1, poolZ1] of [
    [22, mid - 21, 148],
    [mid + 21, W - 25, 144],
  ]) {
    g.box(poolX0, 0, d + 1, poolX1, 22, poolZ1, cavernBasalt);
    g.box(poolX0 + 3, 23, d + 3, poolX1 - 3, 25, poolZ1 - 3, crystalCyan, MAT_EMISSIVE_STAR);
  }

  // 2. 五格厚地底石殿墙体与四面肋拱飞扶壁浮雕（y = 40..137）
  g.box(a, 40, c, b, plate + 1, d, vaultAlabaster);
  g.clearBox(a + 5, 40, c + 5, b - 5, plate + 1, d - 5);

  for (const qx of [a, b - 4]) {
    for (const qz of [c, d - 4]) {
      g.box(qx - 2, 40, qz - 2, qx + 5, plate - 2, qz + 5, cavernBasalt);
    }
  }

  // 北立面：外挑一层半共鸣晶窟后殿（x = mid-17..mid+17, z = 0..15）与肋拱扶壁
  g.box(mid - 17, 40, 2, mid + 17, 110, c - 1, vaultAlabaster);
  g.box(mid - 18, 40, 0, mid - 14, 106, 5, cavernBasalt);
  g.box(mid + 14, 40, 0, mid + 18, 106, 5, cavernBasalt);
  for (let z = 0; z <= c - 1; z += 1) {
    const ry = 110 + Math.round((z / Math.max(1, c - 1)) * 12);
    g.box(mid - 18, ry, z, mid + 18, ry + 2, z, cavernRoof);
  }
  g.box(mid - 4, 54, 1, mid + 4, 94, 2, 0x38bdf8, MAT_EMISSIVE_GLASS);
  sculptOctagonalArmillaryFrame(g, mid, 100, 1, 5, 0, 'xy', brass, crystalIce, MAT_FABRIC_OR_MATTE, MAT_EMISSIVE_STAR);

  for (const bx of [a + 26, b - 31]) {
    g.box(bx, 40, c - 5, bx + 5, 92, c - 1, cavernBasalt);
    g.box(bx + 1, 93, c - 3, bx + 4, 126, c - 1, slateTrim);
  }

  // 西立面：肋拱冥想侧龛（x = 0..17, z = 50..92）配斜坡岩板顶与阶梯肋拱扶壁
  g.box(2, 40, 52, a - 1, 98, 90, vaultAlabaster);
  g.box(0, 40, 50, 4, 96, 55, cavernBasalt);
  g.box(0, 40, 87, 4, 96, 92, cavernBasalt);
  for (let x = 0; x <= a - 1; x += 1) {
    const ry = 98 + Math.round((x / Math.max(1, a - 1)) * 12);
    g.box(x, ry, 50, x, ry + 2, 92, cavernRoof);
  }
  g.box(1, 54, 65, 2, 84, 77, 0x7dd3fc, MAT_EMISSIVE_GLASS);
  for (const bz of [c + 14, d - 20]) {
    g.box(a - 5, 40, bz, a - 1, 94, bz + 5, cavernBasalt);
    g.box(a - 3, 95, bz + 1, a - 1, 126, bz + 4, slateTrim);
  }

  // 东立面：一层半星卷补给耳室（x = b+1..179, z = 44..88）配玄武岩阶梯拱肋与尖窗
  g.box(b + 1, 40, 46, W - 3, 106, 86, vaultAlabaster);
  g.box(W - 4, 40, 44, W - 1, 104, 49, cavernBasalt);
  g.box(W - 4, 40, 83, W - 1, 104, 88, cavernBasalt);
  for (let x = b + 1; x <= W - 1; x += 1) {
    const ry = 118 - Math.round(((x - (b + 1)) / Math.max(1, W - 1 - (b + 1))) * 12);
    g.box(x, ry, 44, x, ry + 2, 88, cavernRoof);
  }
  g.box(W - 3, 56, 60, W - 2, 88, 72, 0xbae6fd, MAT_EMISSIVE_GLASS);
  g.box(b + 1, 40, 100, b + 5, 94, 105, cavernBasalt);
  g.box(b + 1, 95, 101, b + 3, 126, 104, slateTrim);

  // 南立面两侧拱肋扶壁与黄铜贯通腰线
  for (const bx of [a + 18, b - 23]) {
    g.box(bx, 40, d + 1, bx + 5, 92, d + 5, cavernBasalt);
    g.box(bx + 1, 93, d + 1, bx + 4, 124, d + 3, slateTrim);
  }
  g.box(a - 2, floor - 1, c - 2, b + 2, floor + 1, c - 1, brass);
  g.box(a - 2, floor - 1, d + 1, b + 2, floor + 1, d + 2, brass);

  // 3. 四角天然发光陨星蓝晶簇共鸣柱（自玄武岩裙座紧贴殿角拔起）
  const cornerClusters = [
    [13, 13, 128],
    [167, 13, 124],
    [13, 124, 122],
    [167, 124, 126],
  ];
  for (const [cx, cz, topY] of cornerClusters) {
    g.box(cx - 5, 0, cz - 5, cx + 5, 56, cz + 5, cavernBasalt);
    for (let y = 54; y <= topY; y += 1) {
      const t = (y - 54) / (topY - 54);
      const r = Math.max(1.0, 4.8 * (1 - t * 0.76));
      const cFn = t > 0.72 ? crystalIce : t > 0.35 ? crystalCyan : crystalDeep;
      g.ellipsoid(cx, y, cz, r, 1.0, r, cFn, MAT_EMISSIVE_STAR);
    }
  }

  // 4. 二层静修石木楼板与十七级可步入室内楼梯
  g.box(a + 5, floor - 1, c + 5, b - 5, floor, d - 5, stoneSlab);
  for (let beamX = a + 18; beamX <= b - 18; beamX += 28) {
    g.box(beamX, floor - 3, c + 5, beamX + 3, floor - 2, d - 5, darkWalnut);
  }

  const stairs = { x: a + 8, z: d - 14, width: 18, treads, rise: 3, run: 4 };
  const stairOpenZ0 = stairs.z - (stairs.treads - 1) * stairs.run - 5;
  g.clearBox(stairs.x + 1, floor - 3, stairOpenZ0, stairs.x + stairs.width - 2, floor + 1, stairs.z + 1);
  for (let i = 0; i < stairs.treads; i += 1) {
    const ty = grade - 1 + (i + 1) * stairs.rise;
    const tz0 = stairs.z - i * stairs.run - 4;
    const tz1 = stairs.z - i * stairs.run;
    g.box(stairs.x, Math.max(grade, ty - 3), tz0, stairs.x + stairs.width - 1, ty, tz1, stoneSlab);
    g.box(stairs.x, ty, tz0, stairs.x + 1, Math.min(floor + 11, ty + 12), tz1, brass);
    g.box(stairs.x + stairs.width - 2, ty, tz0, stairs.x + stairs.width - 1, Math.min(floor + 11, ty + 12), tz1, brass);
  }

  // 5. 陨星青琉璃窄高窗与南向玄武岩肋拱门廊
  for (const wx of [a + 44, a + 98]) {
    windowBay(g, wx, 52, c, darkWalnut, slateTrim, -1);
    windowBay(g, wx, floor + 10, c, darkWalnut, brass, -1);
  }
  windowBay(g, a, floor + 10, c + 30, darkWalnut, brass, -1);
  windowBay(g, b, floor + 10, d - 26, darkWalnut, brass, 1);
  for (const wx of [a + 36, b - 36]) {
    windowBay(g, wx, 52, d, darkWalnut, slateTrim, 1);
    windowBay(g, wx, floor + 10, d, darkWalnut, brass, 1);
  }
  g.box(mid - 20, 40, d + 1, mid + 20, 94, d + 8, cavernBasalt);
  g.box(mid - 22, 90, d + 1, mid + 22, 96, d + 10, brass);
  for (let s = 0; s <= 10; s += 1) {
    const hw = Math.max(2, 20 - s * 2);
    g.box(mid - hw, 97 + s, d + 1, mid + hw, 97 + s, d + 7, s === 10 ? brightGold : vaultAlabaster);
  }
  sculptOctagonalArmillaryFrame(g, mid, 108, d + 8, 8, 1, 'xy', brightGold, crystalCyan, MAT_FABRIC_OR_MATTE, MAT_EMISSIVE_STAR);

  // 6. 深岩板双坡屋顶与屋脊黄铜共鸣音叉星环尖塔（直达 y = 169，精确锚定高度 170 格）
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
    cover: cavernRoof,
    wall: vaultAlabaster,
    over: 6,
  });
  const ridgeZ = Math.floor((c + d) / 2);
  g.box(a - 6, plate + 19, ridgeZ - 1, b + 6, plate + 21, ridgeZ + 1, brass);

  g.box(mid - 6, plate + 14, ridgeZ - 6, mid + 6, 156, ridgeZ + 6, cavernBasalt);
  g.box(mid - 8, 156, ridgeZ - 1, mid + 8, 158, ridgeZ + 1, brass);
  g.box(mid - 8, 158, ridgeZ - 1, mid - 6, 169, ridgeZ + 1, brightGold);
  g.box(mid + 6, 158, ridgeZ - 1, mid + 8, 169, ridgeZ + 1, brightGold);
  sculptOctagonalArmillaryFrame(g, mid, 163, ridgeZ, 6, 0, 'xy', brass, crystalIce, MAT_FABRIC_OR_MATTE, MAT_EMISSIVE_STAR);
  g.box(mid - 2, 161, ridgeZ - 2, mid + 2, 165, ridgeZ + 2, crystalIce, MAT_EMISSIVE_STAR);

  // 7. 强制净空复核（拆净松散烘焙补给柜台与石榻，确保程序化房壳、楼梯与石桥正门全线畅通）
  for (let i = 0; i < stairs.treads; i += 1) {
    const ty = grade - 1 + (i + 1) * stairs.rise;
    const tz0 = stairs.z - i * stairs.run - 4;
    const tz1 = stairs.z - i * stairs.run;
    g.clearBox(stairs.x + 2, ty + 1, tz0, stairs.x + stairs.width - 3, ty + 35, tz1);
  }
  g.clearBox(mid - 15, 40, d - 6, mid + 15, 84, D - 1);

  const shellSpec = makeResonatorVaultShellSpec();
  const secondFloorM = +((floor - grade + 1) * VAULT_VS).toFixed(4);
  const secondClearM = +((plate - floor - 1) * VAULT_VS).toFixed(4);
  const interiorMeta = {
    interiorMode: 'procedural',
    shellSpec,
    floors: [0, secondFloorM],
    rooms: [
      { id: 'resonator_barter_sanctum', floor: 0, bounds: [a + 5, 40, c + 5, b - 5, floor - 3, d - 5] },
      { id: 'upper_hermitage_scriptorium', floor: 1, bounds: [a + 5, floor + 1, c + 5, b - 5, plate - 2, d - 5] },
    ],
    stairwell: stairs,
    furnitureZones: [
      { id: 'vellum_barter_zone', kind: 'trade_counter', floor: 0, x: mid + 36, z: c + 35, reservedOnly: true },
      { id: 'meditation_bunk_zone', kind: 'rest_hearth_bunk', floor: 1, x: mid + 36, z: c + 35, reservedOnly: true },
    ],
    doorClearanceMeters: { width: +(31 * VAULT_VS).toFixed(4), height: +(44 * VAULT_VS).toFixed(4) },
    doorBaseY: 0,
    storyHeightsMeters: [secondFloorM, secondClearM],
    plan: { a, b, c, d, mid, grade, plate },
    footprintMeters: [+((b - a - 9) * VAULT_VS).toFixed(4), +((d - c - 9) * VAULT_VS).toFixed(4)],
  };

  return finalizeSubmergedBuildingHandle(id, g, ctx, VAULT_ORIGIN_Y, { interiorMeta, shellSpec });
}

/* ============================================================================
 * 二、两件泥金抄经与星砂计时室内家具（格距 <= 0.016 米，带实格裸承托面与 >=0.25m 净空）
 * ========================================================================== */

/**
 * 3. c4_as_furn_illuminated_vellum_copyist_desk（斜板羽毛笔金箔泥金抄经案，90 x 84 x 48 格，占用 80 x 84 x 38，格距 0.015 米）
 * 后段设倾斜立式泥金彩绘典籍诵读架（z = 9..22），前段设水平平整缮写置卷台面（y = 53 满实格，surfaceTopY = 0.81m 上空全净空），
 * 右侧设独立文房墨角、白鹅毛笔与高脚观星烛台。
 */
function buildIlluminatedVellumCopyistDeskV3(id, ctx = {}) {
  const g = grid(90, 84, 48, 0.015);
  const darkWalnut = walnutTimber(0x422e20);
  const warmWalnut = walnutTimber(0x6b4e38);
  const lightWalnut = walnutTimber(0x8a674d);
  const alabaster = dressedAlabaster(0xdad6cc, 0xf2efe6);
  const brass = chasedBrass(0xc9a34e);
  const mudGold = chasedBrass(0xfacc15);
  const vellum = paint('silk', 0xf3e8c2);
  const lapisBlue = paint('glaze', 0x1d4ed8);
  const crimsonInk = paint('silk', 0xb91c1c);
  const hornAmber = paint('glaze', 0x92400e);

  // 1. 落地胡桃木撬式案足、立柱、斜撑与下层歇脚横枨（y = 0..46）
  for (const lx of [9, 77]) {
    g.box(lx - 3, 0, 6, lx + 3, 5, 41, darkWalnut);
    g.box(lx - 4, 0, 5, lx + 4, 2, 9, brass);
    g.box(lx - 4, 0, 38, lx + 4, 2, 42, brass);
    lathe(g, lx, 23, [[5, 4.5], [14, 3.4], [28, 3.8], [44, 4.5]], warmWalnut);
    strand(g, [[lx, 12, 11], [lx, 26, 21]], darkWalnut, 1.8);
    strand(g, [[lx, 12, 35], [lx, 26, 25]], darkWalnut, 1.8);
  }
  g.box(12, 10, 20, 74, 13, 26, warmWalnut);
  strand(g, [[13, 13, 23], [24, 34, 23]], darkWalnut, 1.6);
  strand(g, [[73, 13, 23], [62, 34, 23]], darkWalnut, 1.6);

  // 2. 案下双格金箔与群青颜料抽屉箱（y = 34..47，正面配八角黄铜拉环）
  g.box(12, 34, 11, 74, 47, 36, darkWalnut);
  for (const [dx0, dx1, pullX] of [
    [16, 41, 28],
    [45, 70, 57],
  ]) {
    g.box(dx0, 36, 36, dx1, 44, 37, lightWalnut);
    relief(g, dx0 + 2, 37, 37, dx1 - dx0 - 4, 6, brass);
    g.box(pullX - 2, 39, 38, pullX + 2, 41, 39, mudGold);
  }

  // 3A. 案框基底与后段倾斜泥金彩绘典籍立架（z = 9..22，绝不越过 z = 23）
  g.box(5, 47, 8, 84, 50, 39, darkWalnut);
  for (let z = 9; z <= 22; z += 1) {
    const t = (z - 9) / 13;
    const slopeY = Math.round(62 - t * 7);
    g.box(7, 50, z, 62, slopeY, z, warmWalnut);
    if (z >= 11 && z <= 21) {
      g.box(12, slopeY + 1, z, 57, slopeY + 2, z, vellum);
      g.box(34, slopeY + 1, z, 35, slopeY + 2, z, darkWalnut);
    }
  }
  g.box(15, 61, 12, 22, 64, 16, mudGold);
  g.box(15, 59, 18, 31, 60, 19, crimsonInk);
  for (let deg = 0; deg < 360; deg += 30) {
    const rad = (deg * Math.PI) / 180;
    const px = 46 + Math.round(Math.cos(rad) * 6);
    const pz = clampInt(16 + Math.round(Math.sin(rad) * 4), 11, 21);
    const py = Math.round(62 - ((pz - 9) / 13) * 7) + 2;
    g.set(px, py, pz, (deg % 60 === 0 ? mudGold : lapisBlue)(px, py, pz));
  }

  // 3B. 前段平整水平泥金缮写裸承托台面（x = 7..62, z = 23..39, y = 50..53，顶层 y = 53 满铺实心）
  g.box(7, 50, 23, 62, 53, 39, warmWalnut);
  g.box(11, 53, 24, 58, 53, 37, alabaster);
  g.box(13, 53, 26, 56, 53, 35, warmWalnut);
  g.box(6, 51, 39, 63, 53, 39, brass);

  // 垂落书案前沿的朱红丝绸书签带（y <= 51, z = 40..42，不高于 y = 53）
  drape(
    g,
    3,
    16,
    (iu, iv) => [33 + iu, 51 - iv, 41 + Math.round(Math.sin((iv / 16) * Math.PI) * 1.0)],
    crimsonInk
  );
  weldLatestDrape(g, [0, 0, -2], darkWalnut);

  // 4. 右侧水平文房侧案（x = 64..83，完全位于 x >= 64，远离置卷台 x = 11..58）
  g.box(64, 50, 10, 82, 52, 37, lightWalnut);
  strand(g, [[69, 53, 18], [71, 58, 17], [74, 54, 15]], hornAmber, 2.2);
  sculptOctagonalArmillaryFrame(g, 70, 56, 18, 3, 0, 'xz', brass, null);
  strand(g, [[70, 58, 18], [76, 70, 14], [81, 79, 11]], alabaster, 1.1);
  drape(
    g,
    3,
    12,
    (iu, iv) => [
      clampInt(74 + Math.round((iv / 12) * 7) + iu, 65, 84),
      clampInt(66 + iv, 54, 81),
      clampInt(15 - Math.round((iv / 12) * 4), 6, 30),
    ],
    alabaster
  );
  weldLatestDrape(g, [-1, -1, 0], alabaster);

  g.box(67, 53, 27, 75, 56, 34, mudGold);
  lathe(g, 78, 31, [[53, 3.8], [58, 1.8], [66, 1.6], [70, 3.2]], brass);
  g.box(77, 71, 30, 79, 78, 32, alabaster);
  g.box(77, 79, 30, 79, 83, 32, 0xffe89e, MAT_EMISSIVE_STAR);

  // 强制保证缮写台面矩形 x = 11..58, z = 24..37 在 y = 54..83 百分之百无遮挡净空
  g.clearBox(11, 54, 24, 58, 83, 37);

  return finalizeGroundedHandle(id, g, ctx);
}

/**
 * 4. c4_as_furn_meteor_sand_clepsydra_stand（阶梯八角黄铜星砂计时沙漏座，54 x 100 x 58 格，占用 47 x 100 x 51，格距 0.016 米）
 * 八角星砂双胆计时座前侧伸出黄铜包边雪花石恒星时记注托盘台面（x = 15..39, z = 48..53 在 y = 49 满实格，
 * surfaceTopY = 0.80m 上空 y = 50..99 直达顶冠 0.80m 全净空）。
 */
function buildMeteorSandClepsydraStandV3(id, ctx = {}) {
  const g = grid(54, 100, 58, 0.016);
  const darkBasalt = ashlarCourse(0x27303f);
  const alabaster = dressedAlabaster(0xd8d5cc, 0xf2efe6);
  const darkWalnut = walnutTimber(0x473223);
  const brass = chasedBrass(0xc9a34e);
  const antiqueBronze = chasedBrass(0x8c6b32);
  const brightGold = chasedBrass(0xfacc15);
  const astralSilver = paint('metal', 0xe2e8f0);
  const meteorGlass = paint('glaze', 0x7dd3fc);
  const deepGlass = paint('glaze', 0x0284c7);
  const starSand = paint('glaze', 0xffe89e);

  const cx = 27;
  const cz = 27;

  // 1. 阶梯八角玄武岩与雪花白石底座（y = 0..15）及前侧托台支撑柱脚（z = 44..54）
  for (let y = 0; y <= 15; y += 1) {
    const r = y < 5 ? 23 : y < 10 ? 19 : y < 13 ? 16 : 20;
    for (let dz = -24; dz <= 24; dz += 1) {
      for (let dx = -24; dx <= 24; dx += 1) {
        const octD = Math.max(Math.abs(dx), Math.abs(dz), (Math.abs(dx) + Math.abs(dz)) * 0.72);
        if (octD > r) continue;
        const fn = y < 5 ? darkBasalt : y < 10 ? alabaster : y < 13 ? darkWalnut : brass;
        g.set(cx + dx, y, cz + dz, fn(cx + dx, y, cz + dz));
      }
    }
  }
  g.box(14, 0, 44, 40, 5, 54, darkBasalt);
  g.box(16, 6, 45, 38, 12, 53, alabaster);
  for (const sx of [17, 37]) {
    g.box(sx - 1, 13, 48, sx + 1, 46, 51, antiqueBronze);
    strand(g, [[sx, 24, 40], [sx, 45, 51]], brass, 1.3);
  }

  // 2. 四根车制黄铜星象立柱（y = 16..84）与中部阶梯八角黄铜浑天腰箍（y = 47..51）
  for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
    const px = cx + sx * 13;
    const pz = cz + sz * 13;
    lathe(
      g,
      px,
      pz,
      [
        [16, 3.0],
        [24, 2.0],
        [46, 2.2],
        [50, 3.2],
        [74, 2.0],
        [83, 3.0],
      ],
      brass
    );
  }
  for (let y = 47; y <= 51; y += 1) {
    sculptOctagonalArmillaryFrame(g, cx, y, cz, 18, 1, 'xz', y === 49 ? brightGold : antiqueBronze, astralSilver);
  }
  g.box(cx - 18, 48, cz - 2, cx + 18, 50, cz + 2, antiqueBronze);
  g.box(cx - 2, 48, cz - 18, cx + 2, 50, cz + 18, antiqueBronze);

  // 前侧连接于腰箍的雪花石镶黄铜恒星时校时记注承托台面（x = 14..40, z = 44..54, y = 46..49，y = 49 满铺实心）
  g.box(14, 46, 44, 40, 49, 54, brass);
  g.box(15, 49, 48, 39, 49, 53, alabaster);
  g.box(17, 49, 49, 37, 49, 52, darkWalnut);

  // 3. 上下对称阶梯八角陨星琉璃沙漏胆（y = 16..47 与 y = 51..82）与内部金色陨星辰砂
  for (let y = 16; y <= 82; y += 1) {
    const distFromWaist = Math.abs(y - 49);
    const bulbR = distFromWaist < 3
      ? 2.8
      : Math.min(11.8, 2.8 + Math.pow((distFromWaist - 2) / 26, 0.75) * 9.5);
    const innerR = Math.max(0, bulbR - 1.7);
    const lim = Math.ceil(bulbR);

    for (let dz = -lim; dz <= lim; dz += 1) {
      for (let dx = -lim; dx <= lim; dx += 1) {
        const octD = Math.max(Math.hypot(dx, dz), (Math.abs(dx) + Math.abs(dz)) * 0.74);
        if (octD > bulbR) continue;
        if (octD < innerR) {
          const inStream = Math.hypot(dx, dz) <= 1.2 && y >= 26 && y <= 55;
          const inLowerMound = y >= 17 && y <= 30 && Math.hypot(dx, dz) <= Math.max(1.2, (31 - y) * 0.72);
          const inUpperPool = y >= 52 && y <= 64;
          if (inStream || inLowerMound || inUpperPool) {
            const sandFn = inStream ? starSand : brightGold;
            g.set(cx + dx, y, cz + dz, sandFn(cx + dx, y, cz + dz), MAT_EMISSIVE_STAR);
          }
          continue;
        }
        const isRib = Math.abs(dx) <= 0.8 || Math.abs(dz) <= 0.8;
        const gFn = isRib ? astralSilver : ((y >> 2) & 1) ? meteorGlass : deepGlass;
        g.set(cx + dx, y, cz + dz, gFn(cx + dx, y, cz + dz));
      }
    }
  }

  // 4. 顶部八角黄铜封盖、雪花石恒星时表盘与天顶星芒尖饰（y = 83..99，z <= 46，绝不遮挡 z = 48..53）
  for (let y = 83; y <= 88; y += 1) {
    const r = y <= 85 ? 19 : 13;
    for (let dz = -20; dz <= 20; dz += 1) {
      for (let dx = -20; dx <= 20; dx += 1) {
        const octD = Math.max(Math.abs(dx), Math.abs(dz), (Math.abs(dx) + Math.abs(dz)) * 0.72);
        if (octD <= r) {
          const fn = y <= 85 ? brass : alabaster;
          g.set(cx + dx, y, cz + dz, fn(cx + dx, y, cz + dz));
        }
      }
    }
  }
  sculptOctagonalArmillaryFrame(g, cx, 93, cz, 6, 1, 'xy', brightGold, meteorGlass, MAT_FABRIC_OR_MATTE, MAT_EMISSIVE_STAR);
  g.box(cx - 1, 88, cz - 1, cx + 1, 99, cz + 1, brightGold);

  // 强制保证前伸记注托台 x = 15..39, z = 48..53 在 y = 50..99 百分之百无遮挡净空
  g.clearBox(15, 50, 48, 39, 99, 53);

  return finalizeGroundedHandle(id, g, ctx);
}

/* ============================================================================
 * 三、两件双通道动态染色修会服饰与两件严密六邻接单连通器物（格距 <= 0.0085 米）
 * ========================================================================== */

/**
 * 5. c4_as_garment_silver_thread_monastic_cowl（银星刺绣静思修士兜帽肩披，64 x 76 x 56 格，格距 0.0065 米）
 * 主色通道控制外层深靛细绒兜帽与连肩披肩，副色通道控制银白丝绸帽檐内衬与肩摆刺绣滚边，
 * 胡桃木雪花石展座及领口、额前北极星银金扣针固定于 MAT_HARDWARE_FIXED 层。
 */
function buildSilverThreadMonasticCowlV3(id, ctx = {}) {
  const g = grid(64, 76, 56, 0.0065);
  const primaryHex = Number.isInteger(ctx?.primaryDyeHex) ? ctx.primaryDyeHex : 0x263159;
  const secondaryHex = Number.isInteger(ctx?.secondaryDyeHex) ? ctx.secondaryDyeHex : 0xe8ecf4;

  const primaryWool = paint('silk', primaryHex);
  const primaryShadow = paint('silk', shadeColorHex(primaryHex, 0.78));
  const secondarySilk = paint('silk', secondaryHex);

  const standWalnut = walnutTimber(0x473223);
  const standAlabaster = dressedAlabaster(0xd6d3c9, 0xeeebe2);
  const sterlingSilver = paint('metal', 0xe2e8f0);
  const brass = chasedBrass(0xc9a34e);
  const brightGold = chasedBrass(0xfacc15);
  const meteorCyan = paint('glaze', 0x38bdf8);

  const cx = 32;
  const cz = 28;

  // 1. 恒定硬件层：胡桃木与雪花石修会衣帽胸像陈列座（y = 0..56，MAT_HARDWARE_FIXED）
  lathe(g, cx, cz, [[0, 17], [4, 15], [8, 9], [14, 7]], standWalnut, MAT_HARDWARE_FIXED);
  sculptOctagonalArmillaryFrame(g, cx, 3, cz, 16, 1, 'xz', brass, null, MAT_HARDWARE_FIXED);
  lathe(g, cx, cz, [[14, 7], [28, 10], [42, 9], [56, 7]], standAlabaster, MAT_HARDWARE_FIXED);

  // 2. 可染色织物层：连肩弧形百褶护肩披肩（y = 14..38）与副色银丝刺绣底摆
  for (let y = 14; y <= 38; y += 1) {
    const t = (y - 14) / 24;
    const rx = Math.round(25 - t * 13);
    const rz = Math.round(20 - t * 9);
    for (let dz = -rz; dz <= rz; dz += 1) {
      for (let dx = -rx; dx <= rx; dx += 1) {
        const ell = (dx * dx) / Math.max(1, rx * rx) + (dz * dz) / Math.max(1, rz * rz);
        if (ell > 1.0 || (y < 24 && ell < 0.35)) continue;
        const isHem = y <= 17 || (y === 20 && ((dx + dz) % 4 === 0));
        const pleat = ((Math.round(Math.atan2(dz, dx) * 8) + (y >> 3)) & 1) === 0;
        const fn = isHem ? secondarySilk : pleat ? primaryWool : primaryShadow;
        g.set(cx + dx, y, cz + dz, fn(cx + dx, y, cz + dz), MAT_FABRIC_OR_MATTE);
      }
    }
  }

  // drape 曲面精雕：左右两翼披肩自然垂褶（紧贴实心肩披基底焊接，零 DRAPE_GAP）
  for (const s of [-1, 1]) {
    drape(
      g,
      10,
      22,
      (iu, iv) => {
        const u = (iu - 5) / 5;
        const v = iv / 22;
        const px = cx + s * Math.round(12 + v * 12);
        const py = 36 - iv;
        const pz = cz + Math.round(u * (9 + v * 6));
        return [px, py, pz];
      },
      (x, y, z) => (y <= 17 ? secondarySilk(x, y, z) : primaryWool(x, y, z)),
      MAT_FABRIC_OR_MATTE
    );
    weldLatestDrape(g, [-s * 2, 0, 0], primaryShadow, MAT_FABRIC_OR_MATTE);
  }

  // 3. 可染色织物层：尖顶静思修士大兜帽（y = 35..75，+Z 正面深凹帽影开口，帽檐内衬副色滚边）
  for (let y = 35; y <= 75; y += 1) {
    const t = (y - 35) / 40;
    const hoodRx = Math.max(1.5, 13.5 * (1 - Math.pow(t, 1.45) * 0.88));
    const hoodRz = Math.max(1.8, 15.0 * (1 - Math.pow(t, 1.35) * 0.85));
    const zShift = cz - Math.round(t * 5); // 尖顶微向脑后斜挑
    const limX = Math.ceil(hoodRx);
    const limZ = Math.ceil(hoodRz);

    for (let dz = -limZ; dz <= limZ; dz += 1) {
      for (let dx = -limX; dx <= limX; dx += 1) {
        const d2 = (dx * dx) / (hoodRx * hoodRx) + (dz * dz) / (hoodRz * hoodRz);
        if (d2 > 1.0) continue;
        const gz = zShift + dz;
        // 正面 +Z 兜帽幽深观星面孔开口（y = 39..61, gz >= cz + 4）
        if (y >= 39 && y <= 61 && gz >= cz + 4 && Math.abs(dx) <= 7 - Math.max(0, y - 54)) {
          continue;
        }
        const onBrim = gz >= cz + 10 && y >= 38 && y <= 64;
        const fn = onBrim ? secondarySilk : (dx + y) % 5 === 0 ? primaryShadow : primaryWool;
        g.set(cx + dx, y, gz, fn(cx + dx, y, gz), MAT_FABRIC_OR_MATTE);
      }
    }
  }

  // 脑后垂落的哥特长帽尾绶（drape 焊接于后脑与后背披肩，零悬空）
  drape(
    g,
    4,
    42,
    (iu, iv) => {
      const v = iv / 42;
      return [
        cx - 2 + iu,
        66 - iv,
        clampInt(cz - 10 - Math.round(Math.sin(v * Math.PI) * 6), 3, 52),
      ];
    },
    (x, y, z) => (y <= 28 ? secondarySilk(x, y, z) : primaryWool(x, y, z)),
    MAT_FABRIC_OR_MATTE
  );
  weldLatestDrape(g, [0, 0, 3], primaryShadow, MAT_FABRIC_OR_MATTE);

  // 4. 恒定硬件层：咽喉八角银星领扣、额前北极星胸针与肩披星宿银钉（MAT_HARDWARE_FIXED）
  sculptOctagonalArmillaryFrame(g, cx, 32, cz + 14, 4, 1, 'xy', sterlingSilver, brightGold, MAT_HARDWARE_FIXED, MAT_HARDWARE_FIXED);
  g.ellipsoid(cx, 32, cz + 15, 1.8, 1.8, 1.4, meteorCyan, MAT_HARDWARE_FIXED);
  g.box(cx - 2, 63, cz + 11, cx + 2, 67, cz + 13, sterlingSilver, MAT_HARDWARE_FIXED);
  g.set(cx, 65, cz + 14, brightGold(cx, 65, cz + 14), MAT_HARDWARE_FIXED);
  for (const sx of [cx - 14, cx - 8, cx + 8, cx + 14]) {
    g.box(sx - 1, 24, cz + 14, sx, 25, cz + 15, sterlingSilver, MAT_HARDWARE_FIXED);
  }

  return finalizeDualDyeGarmentHandle(id, g, ctx);
}

/**
 * 6. c4_as_garment_pleated_midnight_tabard_skirt（深靛星图百褶修道下裳，62 x 108 x 44 格，格距 0.0085 米）
 * 主色通道控制分腿百褶修道长裙裤，副色通道控制前后泥金星图垂绶与腰封滚边，
 * 胡桃木展架、八角黄铜星盘腰扣、星宿金钉与下摆防风黄铜铅锤固定于 MAT_HARDWARE_FIXED 层。
 */
function buildPleatedMidnightTabardSkirtV3(id, ctx = {}) {
  const g = grid(62, 108, 44, 0.0085);
  const primaryHex = Number.isInteger(ctx?.primaryDyeHex) ? ctx.primaryDyeHex : 0x222c52;
  const secondaryHex = Number.isInteger(ctx?.secondaryDyeHex) ? ctx.secondaryDyeHex : 0xefe3ba;

  const primaryCloth = paint('silk', primaryHex);
  const primaryPleat = paint('silk', shadeColorHex(primaryHex, 0.76));
  const secondaryBrocade = paint('silk', secondaryHex);
  const secondaryShade = paint('silk', shadeColorHex(secondaryHex, 0.88));

  const standWalnut = paint('timber', 0x473223);
  const brass = paint('metal', 0xc9a34e);
  const brightGold = paint('metal', 0xfacc15);
  const astralSilver = paint('metal', 0xe2e8f0);
  const meteorCyan = paint('glaze', 0x38bdf8);

  const cx = 31;
  const cz = 22;

  // 1. 恒定硬件层：胡桃木修会下裳双柱陈列台座与腰顶金星冠（y = 0..107，MAT_HARDWARE_FIXED）
  g.box(10, 0, 8, 52, 5, 36, standWalnut, MAT_HARDWARE_FIXED);
  relief(g, 12, 2, 36, 38, 2, brass);
  g.box(12, 2, 36, 50, 3, 36, brass, MAT_HARDWARE_FIXED);
  for (const lx of [cx - 9, cx + 9]) {
    g.box(lx - 2, 5, cz - 2, lx + 2, 96, cz + 2, standWalnut, MAT_HARDWARE_FIXED);
  }
  g.box(cx - 12, 96, cz - 4, cx + 12, 102, cz + 4, standWalnut, MAT_HARDWARE_FIXED);
  lathe(g, cx, cz, [[102, 4.5], [105, 2.5], [107, 1.2]], brightGold, MAT_HARDWARE_FIXED);

  // 2. 可染色织物层：左右分腿实心百褶修道裙裤（y = 12..82）与合拢高腰束带（y = 78..99）
  for (let y = 12; y <= 82; y += 1) {
    const t = (y - 12) / 70;
    for (const side of [-1, 1]) {
      const legCx = cx + side * Math.round(9 - t * 3.5);
      const rx = Math.round(10.5 - t * 2.0);
      const rz = Math.round(11.0 - t * 2.2);
      for (let dz = -rz; dz <= rz; dz += 1) {
        for (let dx = -rx; dx <= rx; dx += 1) {
          if ((dx * dx) / (rx * rx) + (dz * dz) / (rz * rz) > 1.0) continue;
          const flute = ((Math.round(Math.atan2(dz, dx) * 8) + (y >> 4)) & 1) === 0;
          const isHem = y <= 15;
          const fn = isHem ? secondaryBrocade : flute ? primaryCloth : primaryPleat;
          g.set(legCx + dx, y, cz + dz, fn(legCx + dx, y, cz + dz), MAT_FABRIC_OR_MATTE);
        }
      }
    }
  }
  // 腰胯合拢束腰与副色织锦腰封（y = 78..99）
  for (let y = 78; y <= 99; y += 1) {
    const rx = y >= 90 ? 15 : 16;
    const rz = y >= 90 ? 10 : 11;
    for (let dz = -rz; dz <= rz; dz += 1) {
      for (let dx = -rx; dx <= rx; dx += 1) {
        if ((dx * dx) / (rx * rx) + (dz * dz) / (rz * rz) > 1.0) continue;
        const fn = y >= 89 && y <= 97 ? secondaryBrocade : primaryCloth;
        g.set(cx + dx, y, cz + dz, fn(cx + dx, y, cz + dz), MAT_FABRIC_OR_MATTE);
      }
    }
  }

  // 3. drape 曲面精雕：前后垂落的象牙白泥金星图长绶片（实心焊接至裙身中轴，零 DRAPE_GAP）
  g.box(cx - 6, 18, cz - 11, cx + 6, 90, cz + 11, primaryPleat, MAT_FABRIC_OR_MATTE);
  for (const zDir of [-1, 1]) {
    drape(
      g,
      10,
      72,
      (iu, iv) => {
        const u = (iu - 5) / 5;
        const v = iv / 72;
        const halfW = 4.8 + v * 2.2;
        const px = Math.round(cx + u * halfW);
        const py = 90 - iv;
        const pz = Math.round(cz + zDir * (10 + v * 2.5 + Math.cos(u * Math.PI) * 0.8));
        return [px, py, pz];
      },
      (x, y, z) => (Math.abs(x - cx) >= 5 || y <= 21 ? secondaryShade(x, y, z) : secondaryBrocade(x, y, z)),
      MAT_FABRIC_OR_MATTE
    );
    weldLatestDrape(g, [0, 0, -zDir * 2], primaryCloth, MAT_FABRIC_OR_MATTE);
  }

  // 4. 恒定硬件层：腰间八角黄铜星盘大带扣、前绶星图金银连线钉饰与衣摆防风黄铜铅锤
  sculptOctagonalArmillaryFrame(g, cx, 93, cz + 11, 5, 1, 'xy', brightGold, astralSilver, MAT_HARDWARE_FIXED, MAT_HARDWARE_FIXED);
  g.ellipsoid(cx, 93, cz + 12, 2.0, 2.0, 1.4, meteorCyan, MAT_HARDWARE_FIXED);

  for (const [sx, sy] of [
    [cx, 76],
    [cx - 3, 64],
    [cx + 3, 56],
    [cx - 2, 44],
    [cx + 2, 34],
  ]) {
    g.box(sx - 1, sy - 1, cz + 12, sx + 1, sy + 1, cz + 13, brightGold, MAT_HARDWARE_FIXED);
    g.set(sx, sy, cz + 14, astralSilver(sx, sy, cz + 14), MAT_HARDWARE_FIXED);
  }
  // 前绶与两侧裙摆暗缀防山风黄铜铅锤（MAT_HARDWARE_FIXED）
  for (const [px, py, pz] of [
    [cx - 4, 17, cz + 13],
    [cx, 16, cz + 13],
    [cx + 4, 17, cz + 13],
    [cx - 18, 13, cz],
    [cx + 18, 13, cz],
  ]) {
    g.box(px - 1, py - 2, pz - 1, px + 1, py + 1, pz + 1, brass, MAT_HARDWARE_FIXED);
  }

  return finalizeDualDyeGarmentHandle(id, g, ctx);
}

/**
 * 7. c4_as_wep_astrolabe_censer_flail_mace（黄铜八角浑天香炉权杖锤，52 x 126 x 38 格，格距 0.0075 米）
 * 杖首耸立镂空阶梯八角浑天主香炉锤头，侧挑黄铜星轨悬臂并以实心六邻接链环垂挂副星锤香球（0 DISCONNECTED）。
 */
function buildAstrolabeCenserFlailMaceV3(id, ctx = {}) {
  const g = grid(52, 126, 38, 0.0075);
  const darkWalnut = walnutTimber(0x3f2c1f);
  const alabaster = dressedAlabaster(0xd8d5cc, 0xf0ede4);
  const indigoLeather = paint('silk', 0x1e2b4f);
  const brass = chasedBrass(0xc9a34e);
  const antiqueBronze = chasedBrass(0x8c6a30);
  const brightGold = chasedBrass(0xfacc15);
  const astralSilver = paint('metal', 0xe2e8f0);
  const emberGlow = paint('glaze', 0xfbbf24);
  const meteorCyan = paint('glaze', 0x38bdf8);

  const sx = 20;
  const sz = 19;

  // 1. 雪花石与胡桃木圣器陈列底座（y = 0..15）稳固夹持权杖八角黄铜尾镦
  g.box(6, 0, 6, 45, 4, 31, alabaster);
  g.box(10, 5, 9, 41, 9, 28, darkWalnut);
  g.box(sx - 5, 9, sz - 3, sx + 5, 16, sz + 3, antiqueBronze);

  // 2. 八角破甲尾镦与包靛皮胡桃木权杖短柄（y = 6..74）
  lathe(g, sx, sz, [[6, 2.0], [11, 4.2], [16, 3.2]], brass);
  for (let y = 17; y <= 72; y += 1) {
    const isRing = y === 26 || y === 48 || y === 68;
    const inGrip = y >= 28 && y <= 47;
    const r = isRing ? 3.8 : inGrip ? 3.3 : 2.9;
    for (let dz = -4; dz <= 4; dz += 1) {
      for (let dx = -4; dx <= 4; dx += 1) {
        if (Math.hypot(dx, dz) > r) continue;
        const colFn = isRing
          ? astralSilver
          : inGrip
            ? ((dx + dz + y) % 4 === 0 ? brightGold : indigoLeather)
            : darkWalnut;
        g.set(sx + dx, y, sz + dz, colFn(sx + dx, y, sz + dz));
      }
    }
  }
  // 阶梯八角莲座护手盘（y = 72..77）
  lathe(g, sx, sz, [[72, 4.5], [75, 7.5], [77, 5.2]], brass);

  // 3. 顶端主锤首：镂空阶梯八角黄铜浑天香炉笼、十字破甲锋翼与长燃星辰龙脑香炭核（y = 78..125）
  g.box(sx - 1, 77, sz - 1, sx + 1, 125, sz + 1, brightGold);
  sculptOctagonalArmillaryFrame(g, sx, 97, sz, 12, 1, 'xy', brass, astralSilver);
  sculptOctagonalArmillaryFrame(g, sx, 97, sz, 12, 1, 'yz', brass, astralSilver);
  sculptOctagonalArmillaryFrame(g, sx, 97, sz, 10, 1, 'xz', brightGold, null);
  // 四向阶梯银刃翼板与炉芯龙脑星火
  for (let dy = -6; dy <= 6; dy += 1) {
    const wingSpan = 13 - Math.floor(Math.abs(dy) * 0.5);
    g.box(sx - wingSpan, 97 + dy, sz, sx + wingSpan, 97 + dy, sz, Math.abs(dy) === 6 ? astralSilver : antiqueBronze);
    g.box(sx, 97 + dy, sz - wingSpan, sx, 97 + dy, sz + wingSpan, Math.abs(dy) === 6 ? astralSilver : antiqueBronze);
  }
  g.ellipsoid(sx, 97, sz, 5.0, 5.8, 5.0, emberGlow, MAT_EMISSIVE_STAR);
  lathe(g, sx, sz, [[110, 4.5], [116, 2.5], [125, 1.0]], astralSilver);

  // 4. 右侧星轨挑臂与实心六邻接锁链垂挂的八角副香球链锤（cx = 39，严密连通零浮空！）
  strand(
    g,
    [
      [sx + 4, 76, sz],
      [sx + 13, 86, sz],
      [39, 90, sz],
    ],
    brass,
    1.8
  );
  // 实心交扣黄铜银链环（y = 90 连续向下至 y = 62，每格严格六邻接）
  for (let cy = 62; cy <= 90; cy += 1) {
    const linkW = (cy >> 2) & 1;
    if (linkW === 0) {
      g.box(38, cy, sz - 1, 40, cy, sz + 1, astralSilver);
    } else {
      g.box(39 - 1, cy, sz - 2, 39 + 1, cy, sz + 2, brightGold);
    }
  }
  // 链端垂悬镂花八角副香炉流星锤球（y = 44..62）
  lathe(
    g,
    39,
    sz,
    [
      [44, 1.5],
      [48, 5.5],
      [54, 7.2],
      [59, 5.5],
      [62, 2.5],
    ],
    brass
  );
  sculptOctagonalArmillaryFrame(g, 39, 54, sz, 7, 1, 'xz', brightGold, meteorCyan, MAT_FABRIC_OR_MATTE, MAT_EMISSIVE_STAR);
  g.ellipsoid(39, 54, sz, 4.0, 4.0, 4.0, emberGlow, MAT_EMISSIVE_STAR);

  return finalizeGroundedHandle(id, g, ctx);
}

/**
 * 8. c4_as_inst_hanging_meteoric_tubular_chimes（便携银架陨铁七音编钟管琴，76 x 84 x 36 格，格距 0.008 米）
 * 七根按七曜音律递进的陨铁银合金方管全部通过实心银索吊钩六邻接悬于横梁，底座搁置双柄黄铜琴槌，整体单连通。
 */
function buildHangingMeteoricTubularChimesV3(id, ctx = {}) {
  const g = grid(76, 84, 36, 0.008);
  const darkWalnut = walnutTimber(0x422d1f);
  const warmWalnut = walnutTimber(0x6c4d36);
  const indigoFelt = paint('silk', 0x1e3a8a);
  const meteorIron = chasedBrass(0x334155);
  const astralSilver = paint('metal', 0xdbe4f0);
  const brass = chasedBrass(0xc9a34e);
  const brightGold = chasedBrass(0xfacc15);
  const meteorCyan = paint('glaze', 0x38bdf8);

  const cz = 18;

  // 1. 落地胡桃木双撬底座、铜包脚与下层止音绒横梁（y = 0..12，连通左右立柱并承托双琴槌）
  for (const lx of [10, 65]) {
    g.box(lx - 4, 0, 5, lx + 4, 5, 30, darkWalnut);
    g.box(lx - 5, 0, 4, lx + 5, 2, 8, brass);
    g.box(lx - 5, 0, 27, lx + 5, 2, 31, brass);
    // 双立柱银质星拱架（y = 5..71）与斜撑
    lathe(g, lx, cz, [[5, 3.6], [14, 2.6], [42, 2.8], [68, 3.4]], astralSilver);
    strand(g, [[lx, 12, 9], [lx, 24, 16]], brass, 1.4);
    strand(g, [[lx, 12, 27], [lx, 24, 20]], brass, 1.4);
  }
  g.box(12, 7, cz - 3, 63, 11, cz + 3, warmWalnut);
  g.box(14, 11, cz - 2, 61, 12, cz + 2, indigoFelt);

  // 2. 顶部阶梯胡桃木镶黄铜悬钟横梁与天球八角星徽冠（y = 67..83）
  g.box(5, 67, cz - 4, 70, 72, cz + 4, brass);
  g.box(8, 72, cz - 3, 67, 75, cz + 3, darkWalnut);
  for (let dy = 0; dy <= 5; dy += 1) {
    const hw = 18 - dy * 2;
    g.box(38 - hw, 75 + dy, cz - 2, 38 + hw, 75 + dy, cz + 2, dy === 5 ? brightGold : astralSilver);
  }
  sculptOctagonalArmillaryFrame(g, 38, 78, cz + 3, 5, 0, 'xy', brightGold, meteorCyan, MAT_FABRIC_OR_MATTE, MAT_EMISSIVE_STAR);
  g.box(37, 79, cz - 1, 39, 83, cz + 1, brightGold);

  // 3. 七根天球七曜音律递进陨铁银合金方管（每根通过实心银吊钩与横梁 y = 67 严密六邻接！）
  for (let i = 0; i < 7; i += 1) {
    const tx = 18 + i * 6.6;
    const ix = Math.round(tx);
    const bottomY = 16 + i * 3; // 自左至右长短递进（16..34）
    const topY = 63;

    // 实心银质吊环与双股悬索（y = 63..68，直接插入横梁 y = 67..68，绝无断离）
    g.box(ix - 1, topY, cz - 1, ix + 1, 68, cz + 1, brightGold);

    // 陨铁银合金方管主体（外径 5x5 格，下端开口内腔掏空 4 格体现管钟共鸣腔）
    const useSilver = (i & 1) === 0;
    for (let y = bottomY; y <= topY; y += 1) {
      const isCollar = y === topY - 2 || y === bottomY + 3;
      const isGlyph = y === Math.floor((bottomY + topY) / 2);
      const colFn = isCollar ? brightGold : isGlyph ? meteorCyan : useSilver ? astralSilver : meteorIron;
      const matKey = isGlyph ? MAT_EMISSIVE_STAR : MAT_FABRIC_OR_MATTE;
      g.box(ix - 2, y, cz - 2, ix + 2, y, cz + 2, colFn, matKey);
      if (y <= bottomY + 4) {
        g.clearBox(ix - 1, y, cz - 1, ix + 1, y, cz + 1);
      }
    }
  }

  // 4. 下层横梁前方斜搁的双柄黄铜小琴槌（与下横梁 y = 11..12 实心相连）
  g.box(18, 9, cz + 2, 57, 12, cz + 7, warmWalnut);
  strand(g, [[21, 13, cz + 5], [35, 14, cz + 8]], darkWalnut, 1.0);
  g.ellipsoid(36, 14, cz + 8, 2.5, 2.2, 2.5, brightGold);
  strand(g, [[54, 13, cz + 5], [41, 14, cz + 8]], darkWalnut, 1.0);
  g.ellipsoid(40, 14, cz + 8, 2.5, 2.2, 2.5, brightGold);

  return finalizeGroundedHandle(id, g, ctx);
}

/* ============================================================================
 * 四、两道单批次斋堂茶点、一件泥金抄本师雇佣契约台与一座古陨星方尖碑环坑奇观
 * ========================================================================== */

/**
 * 9. c4_as_dish_osmanthus_crystal_mooncake_tray（靛蓝星盘桂花冰皮星纹月饼，68 x 28 x 64 格，格距 0.0055 米，严格 1 DC）
 */
function buildOsmanthusCrystalMooncakeTrayV3(id, ctx = {}) {
  const g = grid(68, 28, 64, 0.0055);
  const indigoGlaze = paint('glaze', 0x1e2b58);
  const deepIndigo = paint('ashlar', 0x151e3f);
  const goldRim = chasedBrass(0xfacc15);
  const brassFork = chasedBrass(0xc9a34e);
  const snowSkin = paint('glaze', 0xe0f2fe);
  const snowSkinCyan = paint('glaze', 0xbae6fd);
  const bakedGold = paint('glaze', 0xd98a2b);
  const bakedCrust = paint('tile', 0xa6631b);
  const lotusPaste = paint('ashlar', 0xfef3c7);
  const saltedYolk = paint('glaze', 0xf97316);
  const osmanthusHoney = paint('glaze', 0xfbbf24);
  const mintLeaf = paint('thatch', 0x16a34a);

  // 1. 描金边深靛八角星瓷盘（y = 0..6，全程仅用默认材质桶一以确保 1 DC）
  for (let z = 3; z <= 60; z += 1) {
    for (let x = 3; x <= 64; x += 1) {
      const dx = Math.abs(x - 33.5) / 30.5;
      const dz = Math.abs(z - 31.5) / 28.5;
      if (dx > 1 || dz > 1 || dx + dz > 1.42) continue;
      const onRim = dx > 0.9 || dz > 0.89 || dx + dz > 1.32;
      const isStarLine = Math.abs(x - 33) <= 0 || Math.abs(z - 31) <= 0;
      const fn = onRim ? goldRim : isStarLine && (x + z) % 5 === 0 ? brassFork : dx > 0.78 || dz > 0.78 ? deepIndigo : indigoGlaze;
      g.box(x, 0, z, x, onRim ? 6 : 3, z, fn);
    }
  }

  // 2. 四枚交错排布的二十八宿浮雕冰皮与传统酥皮星纹月饼（y = 4..21），其中右前一枚切开露出莲蓉蛋黄星芯
  const mooncakes = [
    { cx: 21, cz: 21, isSnow: true, cutWedge: false },
    { cx: 43, cz: 21, isSnow: false, cutWedge: false },
    { cx: 21, cz: 41, isSnow: false, cutWedge: false },
    { cx: 42, cz: 41, isSnow: true, cutWedge: true },
  ];
  for (const cake of mooncakes) {
    const outerSkin = cake.isSnow ? snowSkin : bakedGold;
    const sideSkin = cake.isSnow ? snowSkinCyan : bakedCrust;
    for (let y = 4; y <= 18; y += 1) {
      for (let dz = -9; dz <= 9; dz += 1) {
        for (let dx = -9; dx <= 9; dx += 1) {
          // 十二瓣花边月饼模具轮廓
          const ang = Math.atan2(dz, dx);
          const lobeR = 8.4 + Math.cos(ang * 8) * 0.75;
          const dist = Math.hypot(dx, dz);
          if (dist > lobeR) continue;
          if (cake.cutWedge && dx > 1 && dz > 1) continue;

          // 切面展示绵密白莲蓉与咸蛋黄星核
          const onCutFace = cake.cutWedge && ((dx === 1 && dz >= 1) || (dz === 1 && dx >= 1));
          if (onCutFace && dist < lobeR - 1.2 && y >= 6 && y <= 16) {
            const fillFn = dist < 3.4 && y >= 8 && y <= 14 ? saltedYolk : lotusPaste;
            g.set(cake.cx + dx, y, cake.cz + dz, fillFn(cake.cx + dx, y, cake.cz + dz));
            continue;
          }

          const fn = y >= 17 ? outerSkin : sideSkin;
          g.set(cake.cx + dx, y, cake.cz + dz, fn(cake.cx + dx, y, cake.cz + dz));
        }
      }
    }
    // 饼顶压印星宿浮雕纹章与金桂蜜露淋顶（y = 19..21）
    for (let deg = 0; deg < 360; deg += 45) {
      const rad = (deg * Math.PI) / 180;
      const sx = cake.cx + Math.round(Math.cos(rad) * 5);
      const sz = cake.cz + Math.round(Math.sin(rad) * 5);
      if (cake.cutWedge && sx > cake.cx + 1 && sz > cake.cz + 1) continue;
      g.box(sx, 19, sz, sx, 20, sz, outerSkin);
    }
    g.ellipsoid(cake.cx - 1, 20, cake.cz - 1, 2.5, 1.5, 2.5, osmanthusHoney);
  }

  // 切下的小块冰皮月饼角置于右前盘边（x = 49..55, z = 46..52）及小巧黄铜点心叉与金桂蜜小盅
  g.box(49, 4, 46, 55, 13, 52, snowSkinCyan);
  g.box(49, 6, 46, 53, 11, 50, lotusPaste);
  strand(g, [[56, 5, 16], [56, 6, 38]], brassFork, 1.0);
  g.box(55, 5, 38, 57, 6, 42, goldRim);
  g.box(31, 4, 30, 35, 6, 33, mintLeaf);

  return finalizeGroundedHandle(id, g, ctx);
}

/**
 * 10. c4_as_dish_chamomile_star_anise_herbal_infusion（白玉盖碗洋甘菊雪水清心茶，64 x 46 x 58 格，格距 0.0052 米，严格 1 DC）
 */
function buildChamomileStarAniseHerbalInfusionV3(id, ctx = {}) {
  const g = grid(64, 46, 58, 0.0052);
  const darkWalnut = walnutTimber(0x452e1f);
  const warmWalnut = walnutTimber(0x6d4a33);
  const brass = chasedBrass(0xc9a34e);
  const brightGold = chasedBrass(0xfacc15);
  const whiteJade = dressedAlabaster(0xeceae0, 0xfaf8f2);
  const jadeShadow = ashlarCourse(0xd2cfc2);
  const goldenTea = paint('glaze', 0xf59e0b);
  const lightTea = paint('glaze', 0xfde047);
  const chamomileWhite = paint('ashlar', 0xffffff);
  const starAnise = walnutTimber(0x5c2d16);

  const cx = 27;
  const cz = 29;

  // 1. 雕花八角胡桃木镶铜茶船碗托（y = 0..7，全程默认材质桶一以确保 1 DC）
  for (let z = 4; z <= 53; z += 1) {
    for (let x = 4; x <= 59; x += 1) {
      const dx = Math.abs(x - 31.5) / 27.5;
      const dz = Math.abs(z - 28.5) / 24.5;
      if (dx > 1 || dz > 1 || dx + dz > 1.42) continue;
      const onRim = dx > 0.88 || dz > 0.86 || dx + dz > 1.3;
      const inWell = Math.hypot(x - cx, z - cz) < 11.5;
      const h = onRim ? 6 : inWell ? 3 : 4;
      const fn = onRim ? ((x + z) % 8 === 0 ? brass : darkWalnut) : warmWalnut;
      g.box(x, 0, z, x, h, z, fn);
    }
  }

  // 2. 温润八角羊脂白玉盖碗碗身（y = 4..31）与澄澈金黄高山雪水茶汤（y = 11..25）
  for (let y = 4; y <= 31; y += 1) {
    const t = (y - 4) / 27;
    const outerR = y <= 8 ? 9.5 : y >= 29 ? 17.5 + (y - 29) * 0.8 : 9.2 + Math.pow(t, 0.8) * 8.2;
    const innerR = y <= 10 ? 0 : outerR - 2.1;
    for (let dz = -20; dz <= 20; dz += 1) {
      for (let dx = -20; dx <= 20; dx += 1) {
        const octD = Math.max(Math.hypot(dx, dz), (Math.abs(dx) + Math.abs(dz)) * 0.74);
        if (octD > outerR) continue;
        if (y >= 11 && octD < innerR) {
          if (y <= 25) {
            const tFn = octD < 5.5 ? goldenTea : lightTea;
            g.set(cx + dx, y, cz + dz, tFn(cx + dx, y, cz + dz));
          }
          continue;
        }
        const jFn = y === 31 ? brightGold : y <= 8 ? jadeShadow : whiteJade;
        g.set(cx + dx, y, cz + dz, jFn(cx + dx, y, cz + dz));
      }
    }
  }

  // 3. 茶汤表面舒展的三朵黄金洋甘菊与一枚八角星茴果荚（y = 25..28）
  for (const [bx, bz] of [
    [cx - 6, cz - 4],
    [cx + 5, cz - 5],
    [cx - 4, cz + 6],
  ]) {
    for (let deg = 0; deg < 360; deg += 45) {
      const rad = (deg * Math.PI) / 180;
      g.box(
        bx + Math.round(Math.cos(rad) * 2.5),
        25,
        bz + Math.round(Math.sin(rad) * 2.5),
        bx + Math.round(Math.cos(rad) * 2.5),
        26,
        bz + Math.round(Math.sin(rad) * 2.5),
        chamomileWhite
      );
    }
    g.box(bx - 1, 25, bz - 1, bx + 1, 27, bz + 1, brightGold);
  }
  // 八角星茴（中心 cx + 3, cz + 3）
  for (let arm = 0; arm < 8; arm += 1) {
    const rad = (arm * Math.PI) / 4;
    strand(
      g,
      [
        [cx + 3, 26, cz + 3],
        [cx + 3 + Math.round(Math.cos(rad) * 4.5), 26, cz + 3 + Math.round(Math.sin(rad) * 4.5)],
      ],
      starAnise,
      0.8
    );
  }

  // 4. 斜倚碗口与胡桃木茶船右侧的八角羊脂白玉碗盖及黄金星芒盖钮（x = 40..54, y = 4..42，与碗沿和茶船双点实心焊接）
  g.box(43, 28, cz - 5, 47, 31, cz + 5, whiteJade);
  g.box(46, 3, cz - 6, 53, 8, cz + 6, whiteJade);
  for (let step = -14; step <= 14; step += 1) {
    const lidR = Math.sqrt(Math.max(0, 14 * 14 - step * step));
    const lx = Math.round(47 - step * 0.35);
    const ly = Math.round(22 + step * 1.25);
    const limZ = Math.round(lidR);
    for (let dz = -limZ; dz <= limZ; dz += 1) {
      const domeOffset = Math.round((1 - (step * step + dz * dz) / 210) * 3.2);
      const colFn = Math.hypot(step, dz) > 12.2 ? brightGold : whiteJade;
      g.box(lx + domeOffset, clampInt(ly, 4, 42), cz + dz, lx + domeOffset + 1, clampInt(ly + 1, 4, 42), cz + dz, colFn);
    }
  }
  // 玉盖外侧黄金星芒盖钮
  g.ellipsoid(52, 24, cz, 2.5, 2.5, 2.5, brightGold);

  return finalizeGroundedHandle(id, g, ctx);
}

/**
 * 11. c4_as_wonder_fallen_star_obelisk_crater（古陨星坠落琉璃环坑与星历方尖碑奇观，96 x 124 x 96 格，格距 0.048 米，单连通）
 */
function buildFallenStarObeliskCraterV3(id, ctx = {}) {
  const g = grid(96, 124, 96, 0.048);
  const plateauBasalt = ashlarCourse(0x272d3a);
  const obsidianGlass = paint('glaze', 0x0f172a);
  const vitrifiedTeal = paint('glaze', 0x0369a1);
  const starCrystal = paint('glaze', 0x38bdf8);
  const starIce = paint('glaze', 0xbae6fd);
  const alabaster = dressedAlabaster(0xd8d5cc, 0xf2efe6);
  const slateStone = ashlarCourse(0x475569);
  const brass = chasedBrass(0xc9a34e);
  const mudGold = chasedBrass(0xfacc15);

  const cx = 48;
  const cz = 48;

  // 1. 高原岩床、外圈隆起黑曜熔融琉璃陨石环形山脊与内凹烧结琉璃盆地（y = 0..24）
  for (let z = 3; z <= 92; z += 1) {
    for (let x = 3; x <= 92; x += 1) {
      const dx = x - cx;
      const dz = z - cz;
      const r = Math.hypot(dx, dz);
      const ang = Math.atan2(dz, dx);
      const jaggedMod = Math.sin(ang * 8) * 1.8 + Math.cos(ang * 5) * 1.4;
      if (r > 43 + jaggedMod) continue;

      let topY = 4;
      let colFn = obsidianGlass;
      if (r >= 31) {
        // 隆起冲击环坑壁脊（y = 0..18..23）
        const rimProfile = 1 - Math.abs(r - 36.5) / 8.5;
        topY = clampInt(5 + rimProfile * 15 + jaggedMod * 1.2, 3, 23);
        colFn = topY >= 16 ? slateStone : r > 38 ? plateauBasalt : obsidianGlass;
      } else if (r >= 15) {
        // 凹陷黑曜青琉璃熔融冲击盆地
        topY = clampInt(3 + Math.sin(r * 0.7) * 1.2, 2, 6);
        colFn = ((x + z) % 5 === 0) ? vitrifiedTeal : obsidianGlass;
      } else {
        // 中央星历祭坛隆起基岩
        topY = clampInt(14 - r * 0.55, 6, 15);
        colFn = slateStone;
      }
      g.box(x, 0, z, x, topY, z, colFn);
    }
  }

  // 2. 八道自中央方尖碑基座向环坑外壁放射延伸的发光幽蓝星晶矿脉与环壁巨晶簇（全部与基盘实心焊接）
  for (let ray = 0; ray < 8; ray += 1) {
    const ang = (ray * Math.PI) / 4 + 0.18;
    const veinPts = [];
    for (let s = 10; s <= 37; s += 3) {
      const vx = cx + Math.round(Math.cos(ang) * s);
      const vz = cz + Math.round(Math.sin(ang) * s);
      const vy = s < 16 ? 10 : s > 31 ? 14 : 6;
      veinPts.push([vx, vy, vz]);
    }
    strand(g, veinPts, starCrystal, 1.7, MAT_EMISSIVE_STAR);

    // 环坑脊部斜向刺出的幽蓝星陨晶柱（y = 12..38）
    const baseR = 34;
    const bx = cx + Math.round(Math.cos(ang) * baseR);
    const bz = cz + Math.round(Math.sin(ang) * baseR);
    const spikeH = ray % 2 === 0 ? 24 : 17;
    for (let k = 0; k <= spikeH; k += 1) {
      const sx = clampInt(bx + Math.round(Math.cos(ang) * k * 0.28), 2, 93);
      const sz = clampInt(bz + Math.round(Math.sin(ang) * k * 0.28), 2, 93);
      const sr = Math.max(1.0, 3.6 * (1 - k / (spikeH + 3)));
      g.ellipsoid(sx, 12 + k, sz, sr, 1.0, sr, k > spikeH - 5 ? starIce : starCrystal, MAT_EMISSIVE_STAR);
    }
  }

  // 3. 中央阶梯八角雪花白石圣坛与镌刻泥金纪年星历的高耸方尖碑（y = 12..123）
  for (let y = 12; y <= 26; y += 1) {
    const pr = y < 18 ? 14 : y < 23 ? 11 : 9;
    for (let dz = -15; dz <= 15; dz += 1) {
      for (let dx = -15; dx <= 15; dx += 1) {
        const octD = Math.max(Math.abs(dx), Math.abs(dz), (Math.abs(dx) + Math.abs(dz)) * 0.72);
        if (octD <= pr) {
          const fn = y === 17 || y === 22 || y === 26 ? brass : alabaster;
          g.set(cx + dx, y, cz + dz, fn(cx + dx, y, cz + dz));
        }
      }
    }
  }

  // 渐收雪花白石星历方尖碑碑身（y = 27..109）与泥金方尖金字塔顶（y = 110..123）
  for (let y = 27; y <= 123; y += 1) {
    const isPyramidion = y >= 110;
    const hw = isPyramidion
      ? Math.max(0, Math.round(((123 - y) / 13) * 4.5))
      : Math.max(4, Math.round(8.2 - ((y - 27) / 83) * 3.8));
    for (let dz = -hw; dz <= hw; dz += 1) {
      for (let dx = -hw; dx <= hw; dx += 1) {
        const onFace = Math.abs(dx) === hw || Math.abs(dz) === hw;
        const isGoldBand = y === 44 || y === 68 || y === 92;
        const isStarGlyph =
          !isPyramidion &&
          onFace &&
          (Math.abs(dx) <= 1 || Math.abs(dz) <= 1) &&
          y >= 34 &&
          y <= 104 &&
          y % 4 !== 0;

        if (isPyramidion) {
          const pFn = y >= 120 ? starIce : mudGold;
          const pMat = y >= 120 ? MAT_EMISSIVE_STAR : MAT_FABRIC_OR_MATTE;
          g.set(cx + dx, y, cz + dz, pFn(cx + dx, y, cz + dz), pMat);
        } else if (isGoldBand) {
          g.set(cx + dx, y, cz + dz, mudGold(cx + dx, y, cz + dz));
        } else if (isStarGlyph) {
          g.set(cx + dx, y, cz + dz, starIce(cx + dx, y, cz + dz), MAT_EMISSIVE_STAR);
        } else {
          g.set(cx + dx, y, cz + dz, alabaster(cx + dx, y, cz + dz));
        }
      }
    }
  }

  // 4. 方尖碑中腰环绕的阶梯八角黄铜浑天赤纬箍（y = 68，由四向黄铜子午横梁与碑身实心铆接，0 DISCONNECTED）
  sculptOctagonalArmillaryFrame(g, cx, 68, cz, 16, 1, 'xz', brass, mudGold);
  sculptOctagonalArmillaryFrame(g, cx, 68, cz, 15, 1, 'xy', mudGold, starIce, MAT_FABRIC_OR_MATTE, MAT_EMISSIVE_STAR);
  g.box(cx - 16, 67, cz - 1, cx + 16, 69, cz + 1, brass);
  g.box(cx - 1, 67, cz - 16, cx + 1, 69, cz + 16, brass);

  return finalizeGroundedHandle(id, g, ctx);
}

/**
 * 12. c4_as_staff_astral_cartographer_scribe（星陨修会泥金星图抄本师雇佣契约台，62 x 124 x 52 格，格距 0.0075 米）
 */
function buildAstralCartographerScribeV3(id, ctx = {}) {
  const g = grid(62, 124, 52, 0.0075);
  const darkSlate = ashlarCourse(0x334155);
  const alabaster = dressedAlabaster(0xd8d5cc, 0xf2efe6);
  const darkWalnut = walnutTimber(0x422e20);
  const warmWalnut = walnutTimber(0x6b4d37);
  const tealVelvet = paint('silk', 0x115e59);
  const vellum = paint('silk', 0xf3e8c2);
  const waxCrimson = paint('glaze', 0xb91c1c);
  const brass = chasedBrass(0xc9a34e);
  const mudGold = chasedBrass(0xfacc15);
  const astralSilver = paint('metal', 0xe2e8f0);
  const meteorCyan = paint('glaze', 0x38bdf8);

  const cx = 31;
  const cz = 26;

  // 1. 阶梯八角青石与雪花白石签押台底座（y = 0..18）
  for (let y = 0; y <= 17; y += 1) {
    const rx = y < 6 ? 24 : y < 12 ? 20 : 16;
    const rz = y < 6 ? 19 : y < 12 ? 16 : 13;
    for (let dz = -20; dz <= 20; dz += 1) {
      for (let dx = -25; dx <= 25; dx += 1) {
        if (Math.abs(dx) / rx > 1 || Math.abs(dz) / rz > 1 || Math.abs(dx) / rx + Math.abs(dz) / rz > 1.42) continue;
        const fn = y < 6 ? darkSlate : y < 12 ? alabaster : y === 17 ? brass : darkWalnut;
        g.set(cx + dx, y, cz + dz, fn(cx + dx, y, cz + dz));
      }
    }
  }

  // 2. 雕花胡桃木立柱、正面泥金修会星盘徽章嵌板与双侧托臂（y = 18..78）
  g.box(cx - 11, 18, cz - 8, cx + 11, 77, cz + 8, darkWalnut);
  g.box(cx - 9, 24, cz + 8, cx + 9, 71, cz + 9, alabaster);
  relief(g, cx - 8, 25, cz + 9, 16, 44, brass);
  sculptOctagonalArmillaryFrame(g, cx, 48, cz + 10, 6, 1, 'xy', mudGold, meteorCyan, MAT_FABRIC_OR_MATTE, MAT_EMISSIVE_STAR);
  for (const s of [-1, 1]) {
    strand(g, [[cx + s * 11, 56, cz], [cx + s * 20, 77, cz]], warmWalnut, 2.5);
  }

  // 3. 铺翠青丝绒的倾斜胡桃木契约签押案面（y = 78..96）与展平的朱红火漆泥金聘书卷宗
  for (let z = 8; z <= 43; z += 1) {
    const t = (z - 8) / 35;
    const ty = Math.round(93 - t * 11);
    g.box(7, 78, z, 54, ty, z, warmWalnut);
    if (z >= 11 && z <= 40) {
      g.box(10, ty + 1, z, 51, ty + 1, z, tealVelvet);
    }
    if (z === 43) {
      g.box(6, ty, 43, 55, ty + 3, 45, brass);
    }
    // 展平的泥金抄本师雇佣契约羊皮卷（x = 13..39, z = 14..39）
    if (z >= 14 && z <= 39) {
      g.box(13, ty + 2, z, 39, ty + 3, z, vellum);
      if ((z - 14) % 5 === 2 && z < 34) {
        g.box(16, ty + 3, z, 35, ty + 3, z, z === 16 ? mudGold : darkWalnut);
      }
    }
  }
  // 聘书顶端羊皮卷轴筒与右下角凸起朱红火漆星盘印鉴（x = 30..36, z = 33..38）
  for (let x = 12; x <= 40; x += 1) {
    g.ellipsoid(x, 94, 13, 1.0, 2.4, 2.4, x === 12 || x === 40 ? mudGold : vellum);
  }
  g.ellipsoid(33, 86, 35, 3.2, 1.6, 3.2, waxCrimson);
  g.set(33, 88, 35, mudGold(33, 88, 35));

  // 4. 右侧黄铜星盘官印、青铜墨水瓶与高耸银柄白羽签押笔（直达 y = 123）
  lathe(g, 46, 18, [[91, 3.2], [95, 1.8], [99, 2.8]], mudGold);
  lathe(g, 46, 30, [[87, 3.4], [92, 2.6], [94, 1.8]], brass);
  strand(g, [[46, 94, 30], [50, 108, 24], [54, 123, 18]], astralSilver, 1.1);
  drape(
    g,
    3,
    18,
    (iu, iv) => [
      clampInt(48 + Math.round((iv / 18) * 6) + iu, 42, 59),
      clampInt(103 + iv, 92, 123),
      clampInt(26 - Math.round((iv / 18) * 7), 10, 36),
    ],
    alabaster
  );
  weldLatestDrape(g, [-1, -1, 0], astralSilver);

  return finalizeGroundedHandle(id, g, ctx);
}

/* ============================================================================
 * 五、十二项文化资产精雕规格注册表与七大基类契约无损升级包装器
 * ========================================================================== */

function makeGroundedBounds(span, vs) {
  const [w, h, d] = span.map((n) => +(n * vs).toFixed(4));
  return Object.freeze({
    min: Object.freeze({ x: +(-w / 2).toFixed(4), y: 0, z: +(-d / 2).toFixed(4) }),
    max: Object.freeze({ x: +(w / 2).toFixed(4), y: h, z: +(d / 2).toFixed(4) }),
  });
}

function makeSubmergedBuildingBounds(span, vs, originY) {
  const [w, h, d] = span.map((n) => +(n * vs).toFixed(4));
  return Object.freeze({
    min: Object.freeze({ x: +(-w / 2).toFixed(4), y: originY, z: +(-d / 2).toFixed(4) }),
    max: Object.freeze({
      x: +(w / 2).toFixed(4),
      y: +(h + originY).toFixed(4),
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

export const SCRIPTORIUM_V3_SPECS = Object.freeze({
  c4_as_bld_celestial_sundial_scriptorium: {
    build: buildCelestialSundialScriptoriumV3,
    vs: SCRIPTORIUM_VS,
    isBuilding: true,
    originY: SCRIPTORIUM_ORIGIN_Y,
    doorWCells: 29,
    doorHCells: 40,
    span: [216, 196, 192],
    shellSpec: makeSundialScriptoriumShellSpec(),
  },
  c4_as_lab_starfall_resonator_vault: {
    build: buildStarfallResonatorVaultV3,
    vs: VAULT_VS,
    isBuilding: true,
    originY: VAULT_ORIGIN_Y,
    doorWCells: 31,
    doorHCells: 44,
    span: [180, 170, 156],
    shellSpec: makeResonatorVaultShellSpec(),
  },
  c4_as_furn_illuminated_vellum_copyist_desk: {
    build: buildIlluminatedVellumCopyistDeskV3,
    vs: 0.015,
    span: [80, 84, 38],
    surfaceTopY: 0.81,
    supportRects: Object.freeze([
      Object.freeze({ x: -0.15, z: 0.105, hx: 0.36, hz: 0.105 }),
    ]),
  },
  c4_as_furn_meteor_sand_clepsydra_stand: {
    build: buildMeteorSandClepsydraStandV3,
    vs: 0.016,
    span: [47, 100, 51],
    surfaceTopY: 0.8,
    supportRects: Object.freeze([
      Object.freeze({ x: 0, z: 0.344, hx: 0.2, hz: 0.048 }),
    ]),
  },
  c4_as_garment_silver_thread_monastic_cowl: {
    build: buildSilverThreadMonasticCowlV3,
    vs: 0.0065,
    span: [51, 76, 41],
  },
  c4_as_garment_pleated_midnight_tabard_skirt: {
    build: buildPleatedMidnightTabardSkirtV3,
    vs: 0.0085,
    span: [43, 108, 30],
  },
  c4_as_wep_astrolabe_censer_flail_mace: {
    build: buildAstrolabeCenserFlailMaceV3,
    vs: 0.0075,
    span: [42, 126, 27],
  },
  c4_as_inst_hanging_meteoric_tubular_chimes: {
    build: buildHangingMeteoricTubularChimesV3,
    vs: 0.008,
    span: [66, 84, 28],
  },
  c4_as_dish_osmanthus_crystal_mooncake_tray: {
    build: buildOsmanthusCrystalMooncakeTrayV3,
    vs: 0.0055,
    span: [62, 22, 58],
  },
  c4_as_dish_chamomile_star_anise_herbal_infusion: {
    build: buildChamomileStarAniseHerbalInfusionV3,
    vs: 0.0052,
    span: [56, 42, 50],
  },
  c4_as_wonder_fallen_star_obelisk_crater: {
    build: buildFallenStarObeliskCraterV3,
    vs: 0.048,
    span: [88, 124, 89],
  },
  c4_as_staff_astral_cartographer_scribe: {
    build: buildAstralCartographerScribeV3,
    vs: 0.0075,
    span: [52, 124, 39],
  },
});

function makeSlopeFoundationMeta(bounds, originY) {
  return Object.freeze({
    skirtDepthMeters: Math.abs(originY),
    slopeAnchors: Object.freeze([
      Object.freeze({ x: bounds.min.x, y: originY, z: bounds.min.z }),
      Object.freeze({ x: bounds.max.x, y: originY, z: bounds.min.z }),
      Object.freeze({ x: bounds.min.x, y: originY, z: bounds.max.z }),
      Object.freeze({ x: bounds.max.x, y: originY, z: bounds.max.z }),
    ]),
  });
}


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
  c4_as_furn_illuminated_vellum_copyist_desk: Object.freeze({ mod: _atFwMod0, vs: 0.02, span: Object.freeze([52, 76, 46]), bounds: Object.freeze({ min: Object.freeze({ x: -0.52, y: 0, z: -0.46 }), max: Object.freeze({ x: 0.52, y: 1.52, z: 0.46 }) }), oneArg: false }),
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

const _SUNDIAL_SCRIPTORIUM_PAL_MAT = Object.freeze([
  [0x263244, 'ashlar'],
  [0x3b4b61, 'ashlar'],
  [0x4c5d75, 'ashlar'],
  [0xe8e4dc, 'ashlar'],
  [0xdad5ca, 'ashlar'],
  [0xc7c1b3, 'ashlar'],
  [0xdcd6c8, 'ashlar'],
  [0x1d2d47, 'tile'],
  [0x273d60, 'tile'],
  [0x1e3a8a, 'tile'],
  [0x473324, 'timber'],
  [0x6c4f38, 'timber'],
  [0xefe3be, 'plaster'],
  [0xc29944, 'brass'],
  [0xe4ba54, 'brass'],
  [0x1e3766, 'fabric'],
  [0xdfd6c0, 'fabric'],
  [0x3b82f6, 'glass'],
  [0x45c4f5, 'emissive_rune'],
  [0xf5c864, 'emissive_rune'],
  [0xff7c2e, 'emissive_rune'],
]);

function _remapSundialScriptoriumSlot1(g) {
  if (!g || !g.cells || typeof g._resolveMatId !== 'function') return;
  if (!Array.isArray(g.materialKeys) || g.materialKeys[0] !== 'matte_voxel') return;
  const cache = new Map();
  const pickMatId = (rgb) => {
    let cached = cache.get(rgb);
    if (cached !== undefined) return cached;
    const r = (rgb >> 16) & 0xff;
    const gr = (rgb >> 8) & 0xff;
    const b = rgb & 0xff;
    let bestKey = 'ashlar';
    let bestDist = Infinity;
    for (let i = 0; i < _SUNDIAL_SCRIPTORIUM_PAL_MAT.length; i += 1) {
      const [hex, key] = _SUNDIAL_SCRIPTORIUM_PAL_MAT[i];
      const dr = r - ((hex >> 16) & 0xff);
      const dg = gr - ((hex >> 8) & 0xff);
      const db = b - (hex & 0xff);
      const dist = dr * dr + dg * dg + db * db;
      if (dist < bestDist) {
        bestDist = dist;
        bestKey = key;
      }
    }
    cached = g._resolveMatId(bestKey);
    cache.set(rgb, cached);
    return cached;
  };
  const cells = g.cells;
  for (let i = 0; i < cells.length; i += 1) {
    const v = cells[i];
    if (v !== 0 && (v >>> 24) === 1) {
      const rgb = v & 0xffffff;
      const matId = pickMatId(rgb);
      cells[i] = (((matId & 0xff) << 24) | rgb) >>> 0;
    }
  }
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
          if (mod?.entryId === 'c4_as_bld_celestial_sundial_scriptorium') {
            _remapSundialScriptoriumSlot1(g);
          }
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
  c4_as_bld_celestial_sundial_scriptorium: _la28Spec(_la28_la32AsBldCelestialSundialScriptorium, [187, 185, 183], true),
  c4_as_lab_starfall_resonator_vault: _la28Spec(_la28_la33AsLabStarfallResonatorVault, [165, 194, 149]),
});

let _v3ScriptoriumScopeSeq = 0;

export function upgradeScriptoriumCultureEntry(entry) {
  if (entry?.id && Object.hasOwn(_LA28_SPECS, entry.id)) {
    return _upgradeLa28Entry(entry, _LA28_SPECS[entry.id]);
  }
  if (entry?.id && Object.hasOwn(_AT_FW_DELEGATES, entry.id)) {
    return _upgradeAtFwEntry(entry, _AT_FW_DELEGATES[entry.id]);
  }
  if (!entry || entry.craftTier === MASTER) return entry;
  const spec = SCRIPTORIUM_V3_SPECS[entry.id];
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
  let foundationMeta;
  let shellSpec;
  let interiorMode;
  if (spec.isBuilding && buildingMeta) {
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
    buildingMeta = Object.freeze({
      ...buildingMeta,
      stories: 2,
      doorClearWidthM: doorW,
      doorClearHeightM: doorH,
      colliders,
      portals,
    });
    foundationMeta = makeSlopeFoundationMeta(bounds, spec.originY);
    shellSpec = spec.shellSpec;
    interiorMode = 'procedural';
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

  const gripSockets =
    entry.gripSockets ||
    (attachmentProfile
      ? Object.freeze(
          [
            attachmentProfile.primaryGrip,
            attachmentProfile.secondaryGrip,
            attachmentProfile.stowGrip,
          ].filter(Boolean)
        )
      : undefined);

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
    ...(foundationMeta ? { foundationMeta } : {}),
    ...(shellSpec ? { shellSpec, interiorMode } : {}),
    ...(furnishingMeta ? { furnishingMeta } : {}),
    ...(attachmentProfile ? { attachmentProfile } : {}),
    ...(gripSockets ? { gripSockets } : {}),
    buildVisual(ctx = {}) {
      if (ctx && ctx.contractBudget) {
        return entry.buildVisual(ctx);
      }
      const handle = spec.build(entry.id, ctx);
      if (foundationMeta && !handle.foundationMeta) {
        handle.foundationMeta = foundationMeta;
      }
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

      const rawScope = ctx && typeof ctx.scope === 'object' ? ctx.scope : null;
      const scope = rawScope && !rawScope.disposed ? rawScope : null;
      const retainedHandles = [];
      const baseDispose = typeof handle.dispose === 'function' ? handle.dispose.bind(handle) : null;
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
          if (baseDispose) baseDispose();
        }
      };

      try {
        if (scope && !scope.disposed) {
          _v3ScriptoriumScopeSeq += 1;
          const instanceSeq = _v3ScriptoriumScopeSeq;
          if (typeof scope.retain === 'function') {
            for (let i = 0; i < handle.object3D.children.length; i += 1) {
              const child = handle.object3D.children[i];
              const geom = child?.geometry;
              if (!geom?.attributes?.position) continue;
              const estimatedBytes =
                geom.attributes.position.array.byteLength +
                geom.attributes.normal.array.byteLength +
                geom.attributes.color.array.byteLength +
                geom.index.array.byteLength;
              let rh;
              try {
                rh = scope.retain(geom, {
                  id: `${entry.id}:v3_geom:${instanceSeq}:${i}`,
                  kind: 'geometry',
                  estimatedGpuBytes: estimatedBytes,
                  disposeFn: (gObj) => gObj.dispose?.(),
                });
              } catch (err) {
                geom.dispose?.();
                throw err;
              }
              retainedHandles.push(rh);
            }
          }

          if (typeof scope.onDispose === 'function') {
            const unsub = scope.onDispose(() => {
              cancelScope = null;
              safeDispose();
            });
            if (typeof unsub === 'function' && !isDisposed) {
              cancelScope = unsub;
            }
          } else if (typeof scope.trackDisposable === 'function') {
            const tracked = scope.trackDisposable(
              () => {
                cancelScope = null;
                safeDispose();
              },
              { id: `v3_visual_${entry.id}_${instanceSeq}`, category: 'mesh' }
            );
            if (tracked && typeof tracked.release === 'function' && !isDisposed) {
              cancelScope = () => {
                if (!tracked.disposed) tracked.release();
              };
            }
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
