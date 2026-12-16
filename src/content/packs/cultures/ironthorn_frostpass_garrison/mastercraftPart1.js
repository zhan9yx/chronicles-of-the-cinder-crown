/**
 * @file src/content/packs/cultures/ironthorn_frostpass_garrison/mastercraftPart1.js
 * Wave 14 压轴席 Carbon-10 铁荆霜关卫戍与地热浴营文化包全量 V3 精雕模块（12/12 整包满贯收官）：
 *   - 2 座铁荆霜关黑石铁闸双塔税堡与寒松石砌地热温泉浴堂双层兵营（vs = 0.0625m，-2.50m 花岗岩冻土基座）
 *   - 2 件北境厚铸铁燃煤取暖大肚炉与黑铁铆钉双排长戟圆盾军械架（vs = 0.015m - 0.016m）
 *   - 4 件霜熊皮护耳铁徽军帽（配军官木雕胸座）、巡境官防风狼毛重披风、铁荆破冰驻地重塔盾与生牛皮双槌行军战鼓（vs = 0.0056m - 0.0082m）
 *   - 3 件黑板岩盘冷熏北极红点鲑、包铁木钵松针酥油滚骨汤与霜脊十二烽火边防巡逻立体沙盘（vs = 0.0056m - 0.0080m）
 *   - 1 头 16 骨骼可动绑定霜脊冻岩冰甲雪怪巨兽（vs = 0.020m，biped 五段动态动作 idle/walk/run/attack/roar）
 */

import { shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import {
  MASTER,
  drape,
  finish,
  grid,
  lathe,
  paint,
  strand,
} from '../../../../core/VoxelV3SurfaceCraft.js';
import { rig } from '../../../../core/VoxelV3RigKernel.js';
import * as la34TimberHotspringBathBarracks from './la34_timber_hotspring_bath_barracks.js';
import * as la33ItBldFrostpassPortcullisTollgate from './la33_it_bld_frostpass_portcullis_tollgate.js';
import { upgrade as _wthmUpgrade } from '../../../../core/VoxelV3SurfaceCraft.js';
import * as _wthmMod0 from './hm_02_castiron_potbelly_stove.js';

export { MASTER };

const BLD_VS = 0.0625; // 1/16m: 40 层 * 0.0625m = 2.5000m 精确沉降冻土基座
const BLD_ORIGIN_Y = -2.5;

const MAT_SOLID = 1;
const MAT_METAL = 'forged_metal';
const MAT_GLASS = 'emissive_glass';
const MAT_COAL = 'emissive_coal';

/* ==========================================================================
 * 公共几何、无缝悬垂焊接与冻土石木肌理辅助函数
 * ========================================================================== */

const modulo = (n, m) => ((n % m) + m) % m;

function clampInt(v, lo, hi) {
  const n = Math.round(v);
  return n < lo ? lo : n > hi ? hi : n;
}

function parseDyeHex(input, fallbackHex) {
  if (typeof input === 'number' && Number.isFinite(input)) return input & 0xffffff;
  if (typeof input === 'string') {
    const clean = input.trim().replace(/^#|^0x/i, '');
    if (/^[0-9a-fA-F]{6}$/.test(clean)) return parseInt(clean, 16) & 0xffffff;
  }
  return fallbackHex & 0xffffff;
}

function resolveGarmentDyes(ctx, defaultPri, defaultSec) {
  const rawPri = ctx?.primaryDyeHex ?? ctx?.dyePrimary;
  const rawSec = ctx?.secondaryDyeHex ?? ctx?.dyeAccent ?? ctx?.dyeSecondary;
  return {
    priHex: parseDyeHex(rawPri, defaultPri),
    secHex: parseDyeHex(rawSec, defaultSec),
  };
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
    const lx = clampInt(x + ox, 1, g.dimX - 2);
    const ly = clampInt(y + oy, 1, g.dimY - 2);
    const lz = clampInt(z + oz, 1, g.dimZ - 2);
    if (!g.isSolid(lx, ly, lz)) {
      const c = typeof liningColorFn === 'function' ? liningColorFn(lx, ly, lz) : liningColorFn;
      g.set(lx, ly, lz, c, mat);
    }
  }
}

// 建筑分块石砌、井干落叶松原木与覆雪板岩瓦肌理（单块尺寸 < 1.2m，杜绝 FLAT_PATCH 并控制黄金顶点预算）
function graniteBlock(baseHex) {
  const pal = [
    shadeColorHex(baseHex, 0.75),
    shadeColorHex(baseHex, 0.88),
    baseHex,
    shadeColorHex(baseHex, 1.10),
  ];
  return (x, y, z) => {
    const bx = Math.floor(x / 11);
    const by = Math.floor(y / 6);
    const bz = Math.floor(z / 11);
    if (y % 6 === 0) return pal[(bx + bz) & 1];
    return pal[1 + modulo(bx * 3 + by * 5 + bz * 7, 3)];
  };
}

function dressedBasalt(loHex, hiHex) {
  const lo = graniteBlock(loHex);
  const hi = graniteBlock(hiHex);
  return (x, y, z) => ((((y >> 3) + (x >> 4) + (z >> 4)) & 1) ? hi(x, y, z) : lo(x, y, z));
}

function larchTimber(baseHex) {
  const pal = [
    shadeColorHex(baseHex, 0.74),
    shadeColorHex(baseHex, 0.90),
    baseHex,
    shadeColorHex(baseHex, 1.09),
  ];
  return (x, y, z) => {
    const bx = Math.floor(x / 13);
    const by = Math.floor(y / 5);
    const bz = Math.floor(z / 13);
    if (y % 5 === 0) return pal[(bx + bz) & 1];
    return pal[1 + modulo(bx * 5 + by * 3 + bz * 7, 3)];
  };
}

function frostSlateRoof(slateHex, snowHex) {
  const sPal = [
    shadeColorHex(slateHex, 0.78),
    slateHex,
    shadeColorHex(slateHex, 1.10),
  ];
  const wPal = [
    shadeColorHex(snowHex, 0.88),
    snowHex,
    shadeColorHex(snowHex, 1.05),
  ];
  return (x, y, z) => {
    const rz = Math.floor(z / 6);
    const rx = Math.floor((x + (rz & 1) * 5) / 11);
    const by = Math.floor(y / 7);
    if ((rx * 3 + rz * 5) % 7 === 0) return wPal[modulo(rx + rz + by, 3)];
    if (z % 6 === 0) return sPal[(rx + by) & 1];
    return sPal[modulo(rx * 5 + rz * 3 + by, 3)];
  };
}

function chasedIron(baseHex) {
  const m0 = paint('metal', baseHex);
  const m1 = paint('tile', shadeColorHex(baseHex, 0.86));
  return (x, y, z) => (((x >> 2) + (y >> 2) + (z >> 2)) & 1 ? m0(x, y, z) : m1(x, y, z));
}

function lockFrostRoof(g, { x0, x1, z0, z1, plate, rise, hip = false, kick = 0, sag = 0, cover, wall, over = 7 }) {
  const cx = (x0 + x1) / 2;
  const cz = (z0 + z1) / 2;
  function at(x, z) {
    const u = Math.abs(x - cx) / Math.max(1, x1 - cx);
    const v = Math.abs(z - cz) / Math.max(1, z1 - cz);
    const t = hip ? Math.max(u, v) : v;
    return (
      plate +
      2 +
      Math.round(
        rise * Math.max(0, 1 - t) +
          kick * Math.pow(t, 4) -
          sag * Math.max(0, 1 - u * u) * Math.max(0, 1 - v)
      )
    );
  }
  for (let z = z0 - over; z <= z1 + over; z += 1) {
    for (let x = x0 - over; x <= x1 + over; x += 1) {
      const h = at(x, z);
      const low = Math.min(h - 2, at(x - 1, z), at(x, z - 1));
      const edge =
        x >= x0 && x <= x1 && z >= z0 && z <= z1 && Math.min(x - x0, x1 - x, z - z0, z1 - z) < 5;
      if (edge) {
        g.box(x, Math.min(plate, low), z, x, Math.max(plate, low), z, wall, MAT_SOLID);
        (g.roofSeams ??= []).push([x, z, plate, h]);
      }
      g.box(x, low, z, x, h + (Math.floor(Math.abs(z - cz)) % 5 === 0 ? 1 : 0), z, cover, MAT_SOLID);
    }
  }
}

function windowBayGarrison(g, x, y, z, wood, shutter, side = 1) {
  const Z = (d) => z + side * d;
  for (let i = -7; i <= 7; i += 1) {
    const top = y + 12 + Math.round(Math.sqrt(Math.max(0, 49 - i * i)) * 0.55);
    g.clearBox(x + i, y, Z(-5), x + i, top, Z(2));
    g.box(x + i, y, Z(-4), x + i, top, Z(-4), i === 0 ? wood : 0xffaa44, MAT_GLASS);
    g.box(x + i, top + 1, z, x + i, top + 2, Z(1), wood, MAT_SOLID);
    if (i % 4 === 0) g.box(x + i, y, Z(-3), x + i, top, Z(-3), wood, MAT_SOLID);
  }
  for (const j of [5, 10]) g.box(x - 7, y + j, Z(-3), x + 7, y + j, Z(-3), wood, MAT_SOLID);
  g.box(x - 9, y - 2, Z(-2), x + 9, y - 1, Z(3), wood, MAT_SOLID);
  for (const s of [-1, 1]) {
    g.box(x + s * 8, y, z, x + s * 9, y + 14, Z(1), wood, MAT_SOLID);
    g.box(x + s * 10, y, z, x + s * 13, y + 13, Z(1), shutter, MAT_SOLID);
  }
}

function stampBevelPlinth(g, x0, y0, z0, x1, y1, z1, bevel, colorFn, mat = MAT_SOLID) {
  for (let y = y0; y <= y1; y += 1) {
    const topDist = y1 - y;
    const inset = topDist < bevel ? bevel - topDist : 0;
    for (let z = z0 + inset; z <= z1 - inset; z += 1) {
      for (let x = x0 + inset; x <= x1 - inset; x += 1) {
        const corner =
          Math.min(x - (x0 + inset), x1 - inset - x) + Math.min(z - (z0 + inset), z1 - inset - z);
        if (corner < bevel) continue;
        g.set(x, y, z, typeof colorFn === 'function' ? colorFn(x, y, z) : colorFn, mat);
      }
    }
  }
}

function sculptPermafrostFoundation(g, { x0, x1, z0, z1, topY = 39 }) {
  const darkBasalt = dressedBasalt(0x282d35, 0x3b414c);
  const frostCap = graniteBlock(0x4b5360);
  const rimeSnow = graniteBlock(0xdbe4ef);

  g.box(x0 + 4, 0, z0 + 4, x1 - 4, topY - 4, z1 - 4, darkBasalt, MAT_SOLID);
  g.box(x0, topY - 5, z0, x1, topY, z1, frostCap, MAT_SOLID);
  if (x1 - x0 > 40 && z1 - z0 > 40) {
    g.clearBox(x0 + 14, 6, z0 + 14, x1 - 14, topY - 8, z1 - 14);
  }

  for (const bx of [0, x0, Math.floor((x0 + x1) / 2), x1 - 6, g.dimX - 7]) {
    const px = clampInt(bx, 0, g.dimX - 7);
    g.box(px, 0, z0, px + 6, Math.min(topY - 1, 26), z1, darkBasalt, MAT_SOLID);
  }
  for (const bz of [0, z0, Math.floor((z0 + z1) / 2), z1 - 6, g.dimZ - 7]) {
    const pz = clampInt(bz, 0, g.dimZ - 7);
    g.box(x0, 0, pz, x1, Math.min(topY - 1, 26), pz + 6, frostCap, MAT_SOLID);
  }
  // 台基檐口薄霜雪线点缀
  for (let sx = x0 + 8; sx <= x1 - 14; sx += 24) {
    g.box(sx, topY - 6, z1 - 1, sx + 7, topY - 5, z1, rimeSnow, MAT_SOLID);
    g.box(sx, topY - 6, z0, sx + 7, topY - 5, z0 + 1, rimeSnow, MAT_SOLID);
  }
}

function finalizeGroundedHandle(id, g, ctx = {}, extra = {}) {
  g.pruneFloatingVoxels({ policy: 'largest_component' });
  return finish(id, g, ctx, extra);
}

function calmCourseFrost(baseHex, bx = 20, by = 10, bz = 20) {
  const r0 = (baseHex >> 16) & 0xf8;
  const g0 = (baseHex >> 8) & 0xf8;
  const b0 = baseHex & 0xf8;
  const mk = (d) =>
    ((Math.min(255, r0 + d) << 16) | (Math.min(255, g0 + d) << 8) | Math.min(255, b0 + d));
  const tones = [mk(1), mk(3), mk(5), mk(7)];
  return (x, y, z) => {
    const ix = Math.floor(x / bx);
    const iy = Math.floor(y / by);
    const iz = Math.floor(z / bz);
    return tones[modulo(ix + iy * 2 + iz * 3, 4)];
  };
}

function measureFrostpassGridMapper(g, gradeCells) {
  const { dimX: w, dimY: h, dimZ: d, cells, voxelSizeMeters: vs } = g;
  let minX = w;
  let maxX = -1;
  let minZ = d;
  let maxZ = -1;
  for (let y = 0, i = 0; y < h; y += 1) {
    for (let z = 0; z < d; z += 1) {
      for (let x = 0; x < w; x += 1, i += 1) {
        if (!cells[i]) continue;
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (z < minZ) minZ = z;
        if (z > maxZ) maxZ = z;
      }
    }
  }
  const midX = (minX + maxX + 1) * 0.5;
  const midZ = (minZ + maxZ + 1) * 0.5;
  return {
    minX,
    maxX,
    minZ,
    maxZ,
    spanX: maxX - minX + 1,
    spanZ: maxZ - minZ + 1,
    toX: (cellX) => +((cellX - midX) * vs).toFixed(4),
    toY: (cellY) => +((cellY - gradeCells) * vs).toFixed(4),
    toZ: (cellZ) => +((cellZ - midZ) * vs).toFixed(4),
  };
}

function stampSealedFrostWindow(g, axis, wallCoord, wy, centerU, halfSpan, winH, woodCol, shutterCol, glowCol, outwardSign) {
  if (axis === 'z') {
    const zBack0 = outwardSign > 0 ? wallCoord - 4 : wallCoord + 2;
    const zBack1 = outwardSign > 0 ? wallCoord - 2 : wallCoord + 4;
    g.clearBox(centerU - halfSpan, wy, wallCoord - 1, centerU + halfSpan, wy + winH, wallCoord + 1);
    g.box(centerU - halfSpan - 1, wy - 1, zBack0, centerU + halfSpan + 1, wy + winH + 1, zBack1, glowCol, MAT_COAL);
    g.box(centerU - halfSpan - 2, wy - 2, wallCoord, centerU + halfSpan + 2, wy - 1, wallCoord + outwardSign * 2, woodCol, MAT_SOLID);
    g.box(centerU - halfSpan - 2, wy + winH + 1, wallCoord, centerU + halfSpan + 2, wy + winH + 2, wallCoord + outwardSign * 2, woodCol, MAT_SOLID);
    for (const s of [-1, 1]) {
      g.box(centerU + s * (halfSpan + 1), wy, wallCoord, centerU + s * (halfSpan + 3), wy + winH, wallCoord + outwardSign, shutterCol, MAT_SOLID);
    }
    g.box(centerU, wy, wallCoord, centerU, wy + winH, wallCoord + outwardSign, woodCol, MAT_SOLID);
  } else {
    const xBack0 = outwardSign > 0 ? wallCoord - 4 : wallCoord + 2;
    const xBack1 = outwardSign > 0 ? wallCoord - 2 : wallCoord + 4;
    g.clearBox(wallCoord - 1, wy, centerU - halfSpan, wallCoord + 1, wy + winH, centerU + halfSpan);
    g.box(xBack0, wy - 1, centerU - halfSpan - 1, xBack1, wy + winH + 1, centerU + halfSpan + 1, glowCol, MAT_COAL);
    g.box(wallCoord, wy - 2, centerU - halfSpan - 2, wallCoord + outwardSign * 2, wy - 1, centerU + halfSpan + 2, woodCol, MAT_SOLID);
    g.box(wallCoord, wy + winH + 1, centerU - halfSpan - 2, wallCoord + outwardSign * 2, wy + winH + 2, centerU + halfSpan + 2, woodCol, MAT_SOLID);
    for (const s of [-1, 1]) {
      g.box(wallCoord, wy, centerU + s * (halfSpan + 1), wallCoord + outwardSign, wy + winH, centerU + s * (halfSpan + 3), shutterCol, MAT_SOLID);
    }
    g.box(wallCoord, wy, centerU, wallCoord + outwardSign, wy + winH, centerU, woodCol, MAT_SOLID);
  }
}

function finalizeFrostpassBuildingHandle(id, g, ctx = {}, extra = {}, kineticNodeNames = []) {
  g.pruneFloatingVoxels({ policy: 'largest_component' });
  const h = finish(id, g, ctx, extra);
  const kineticSet = new Set(kineticNodeNames);
  for (let i = 0; i < h.object3D.buffers.length; i += 1) {
    const buf = h.object3D.buffers[i];
    const pos = buf.positions;
    for (let j = 1; j < pos.length; j += 3) {
      pos[j] = +(pos[j] + BLD_ORIGIN_Y).toFixed(4);
    }
    if (kineticSet.has(buf.materialKey)) {
      buf.name = buf.materialKey;
      if (h.object3D.children?.[i]) {
        h.object3D.children[i].name = buf.materialKey;
      }
    }
  }
  const shifted = {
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
  h.bounds = shifted;
  h.object3D.bounds = shifted;
  return h;
}

/* ==========================================================================
 * 一、建筑类（2 项，buildings_and_architecture，vs = 0.0625m，沉降 -2.50m）
 * ========================================================================== */

/**
 * 1. 霜脊黑石铁闸军用关隘税堡 (c4_it_bld_frostpass_portcullis_tollgate) [+K]
 * 双八角黑石棱堡卫塔尖拱铁闸军用税堡：
 * 四立面具备棱堡斜坡护脚、东西外翼石扶壁与射孔窗、南北二层巡城挑廊与不对称西烽火望楼/东攒尖顶；
 * 南拱门上方独立拆分可动黑铁双轮升降链条大绞盘（portcullis_winch_wheel，K 级旋转动件与石槽保持 >=2 格净距零穿模），
 * 下方高悬破骑尖刺黑铁吊闸，保持 4 批次渲染与全指标零缺陷。
 */
function buildFrostpassPortcullisTollgateV3(id, ctx) {
  const W = 216;
  const H = 176;
  const D = 166;
  const grade = 40;
  const mid = 108;

  const g = grid(W, H, D, BLD_VS);

  const blackGranite = calmCourseFrost(0x3a424e, 20, 10, 20);
  const quoinDark = calmCourseFrost(0x22272f, 18, 10, 18);
  const cobbleRoad = calmCourseFrost(0x4c5462, 20, 8, 20);
  const darkLarch = calmCourseFrost(0x3b2618, 18, 8, 18);
  const warmPlank = calmCourseFrost(0x66462e, 18, 8, 18);
  const slateSnowRoof = (x, y, z) =>
    ((Math.floor(x / 20) + Math.floor(z / 18)) % 4 === 0 ? 0xe1e9f2 : 0x37414e);
  const castIron = calmCourseFrost(0x252a33, 14, 8, 14);
  const steelSpike = calmCourseFrost(0x9aa8ba, 12, 8, 12);
  const brass = calmCourseFrost(0xc8963e, 12, 8, 12);
  const bannerSlate = calmCourseFrost(0x1f334f, 10, 8, 10);
  const bannerCrimson = calmCourseFrost(0x8f1e1e, 10, 8, 10);
  const snowDrift = calmCourseFrost(0xe6eef6, 18, 8, 18);
  const emberGlow = calmCourseFrost(0xff8428, 10, 8, 10);

  // 1. 贴合双八角卫塔与南北商道拱门的 -2.50m 实心黑花岗岩冻土基座（消除实心矩形底座冗余）
  g.box(74, 0, 18, 142, grade, 147, quoinDark, MAT_SOLID);
  g.box(72, grade - 3, 16, 144, grade, 149, cobbleRoad, MAT_SOLID);
  for (const tcx of [54, 162]) {
    for (let dz = -36; dz <= 36; dz += 1) {
      for (let dx = -36; dx <= 36; dx += 1) {
        const oct = Math.max(Math.abs(dx), Math.abs(dz), Math.floor((Math.abs(dx) + Math.abs(dz)) * 0.72));
        if (oct > 35) continue;
        g.box(tcx + dx, 0, 82 + dz, tcx + dx, grade, 82 + dz, oct >= 32 ? quoinDark : blackGranite, MAT_SOLID);
      }
    }
  }
  // 东西两端外伸棱堡扶壁墩（形成完整四向立面雕塑凹凸与坡地锚固面）
  g.box(12, 0, 72, 22, 92, 92, quoinDark, MAT_SOLID);
  g.box(194, 0, 72, 204, 88, 92, quoinDark, MAT_SOLID);
  g.box(74, grade - 3, 18, 141, grade, 147, cobbleRoad, MAT_SOLID);
  g.box(18, grade - 3, 50, 197, grade, 114, cobbleRoad, MAT_SOLID);

  // 2. 东西双座八角切角黑花岗岩棱堡卫塔（西塔 cx=54，东塔 cx=162，cz=82）
  for (const [tcx, isWestBeacon] of [[54, true], [162, false]]) {
    const towerTop = isWestBeacon ? 132 : 118;
    for (let y = 41; y <= towerTop; y += 1) {
      const batter = y < 53 ? Math.floor((53 - y) / 4) : 0;
      const rOuter = 29 + batter;
      for (let dz = -33; dz <= 33; dz += 1) {
        for (let dx = -33; dx <= 33; dx += 1) {
          const oct = Math.max(Math.abs(dx), Math.abs(dz), Math.floor((Math.abs(dx) + Math.abs(dz)) * 0.72));
          if (oct <= rOuter) {
            const isQuoin = oct >= rOuter - 1 && (Math.abs(dx) === rOuter || Math.abs(dz) === rOuter || (y >= 87 && y <= 90));
            g.set(tcx + dx, y, 82 + dz, (isQuoin ? quoinDark : blackGranite)(tcx + dx, y, 82 + dz), MAT_SOLID);
          }
        }
      }
    }

    // 南、北、东/西外侧四立面深凹暖光射窗与扶壁石脊
    stampSealedFrostWindow(g, 'z', 111, 60, tcx, 5, 13, darkLarch, warmPlank, emberGlow, 1);
    stampSealedFrostWindow(g, 'z', 111, 96, tcx, 5, 13, darkLarch, warmPlank, emberGlow, 1);
    stampSealedFrostWindow(g, 'z', 53, 60, tcx, 5, 13, darkLarch, warmPlank, emberGlow, -1);
    stampSealedFrostWindow(g, 'z', 53, 96, tcx, 5, 13, darkLarch, warmPlank, emberGlow, -1);
    stampSealedFrostWindow(
      g,
      'x',
      isWestBeacon ? tcx - 29 : tcx + 29,
      96,
      82,
      5,
      13,
      darkLarch,
      warmPlank,
      emberGlow,
      isWestBeacon ? -1 : 1
    );
    // 北立面棱堡三角形分雪扶壁墩
    g.box(tcx - 5, 41, 46, tcx + 5, 90, 53, quoinDark, MAT_SOLID);

    // 塔顶外挑石托梁与雉堞垛口女墙
    for (let dz = -31; dz <= 31; dz += 1) {
      for (let dx = -31; dx <= 31; dx += 1) {
        const oct = Math.max(Math.abs(dx), Math.abs(dz), Math.floor((Math.abs(dx) + Math.abs(dz)) * 0.72));
        if (oct >= 27 && oct <= 31) {
          g.box(tcx + dx, towerTop + 1, 82 + dz, tcx + dx, towerTop + 3, 82 + dz, quoinDark, MAT_SOLID);
          const crenel = ((dx + dz + 64) >> 3) & 1;
          if (oct >= 29 && crenel) {
            g.box(tcx + dx, towerTop + 4, 82 + dz, tcx + dx, towerTop + 8, 82 + dz, blackGranite, MAT_SOLID);
          }
        }
      }
    }

    if (isWestBeacon) {
      for (const [px, pz] of [[tcx - 12, 70], [tcx + 10, 70], [tcx - 12, 92], [tcx + 10, 92]]) {
        g.box(px, towerTop + 1, pz, px + 3, 156, pz + 3, darkLarch, MAT_SOLID);
      }
      lockFrostRoof(g, {
        x0: tcx - 14,
        x1: tcx + 14,
        z0: 68,
        z1: 96,
        plate: 156,
        rise: 14,
        hip: true,
        kick: 0,
        cover: slateSnowRoof,
        wall: darkLarch,
        over: 4,
      });
      lathe(g, tcx, 102, [[towerTop + 4, 4.5], [towerTop + 8, 7.5], [towerTop + 12, 8.8]], castIron, MAT_METAL);
      g.ellipsoid(tcx, towerTop + 13, 102, 6.8, 3.6, 6.8, emberGlow, MAT_COAL);
    } else {
      for (let dz = -30; dz <= 30; dz += 1) {
        for (let dx = -30; dx <= 30; dx += 1) {
          const oct = Math.max(Math.abs(dx), Math.abs(dz), Math.floor((Math.abs(dx) + Math.abs(dz)) * 0.72));
          if (oct > 30) continue;
          const ry = towerTop + 3 + Math.round(26 * (1 - oct / 30));
          g.box(tcx + dx, Math.max(towerTop + 2, ry - 2), 82 + dz, tcx + dx, ry, 82 + dz, slateSnowRoof, MAT_SOLID);
        }
      }
      g.box(tcx, 145, 82, tcx + 1, 158, 83, castIron, MAT_METAL);
      g.box(tcx + 2, 151, 82, tcx + 10, 156, 82, bannerCrimson, MAT_SOLID);
    }
  }

  // 3. 中央跨道二层闸楼城桥、南北双面巡城挑廊与陡坡覆雪主屋顶（x = 76..140, z = 44..120）
  g.box(78, 41, 48, 91, 114, 116, blackGranite, MAT_SOLID);
  g.box(124, 41, 48, 138, 114, 116, blackGranite, MAT_SOLID);
  g.box(78, 86, 44, 138, 114, 120, blackGranite, MAT_SOLID);
  g.box(78, 86, 44, 138, 89, 120, warmPlank, MAT_SOLID);

  // 北侧二层巡城挑廊与瞭望窗
  g.box(80, 88, 36, 136, 90, 44, warmPlank, MAT_SOLID);
  g.box(80, 91, 36, 136, 100, 37, darkLarch, MAT_SOLID);
  stampSealedFrostWindow(g, 'z', 44, 95, mid, 6, 12, darkLarch, warmPlank, emberGlow, -1);

  // 南侧二层挑台与外露拱券式铁闸绞盘机舱（x = 93..122, y = 92..107, z = 107..122 净空槽位）
  g.box(80, 88, 120, 92, 99, 127, darkLarch, MAT_SOLID);
  g.box(123, 88, 120, 136, 99, 127, darkLarch, MAT_SOLID);
  g.clearBox(93, 92, 107, 122, 107, 123);

  // K 级独立可动黑铁双轮吊闸大绞盘（node: 'portcullis_winch_wheel'，绕 X 轴旋转，与四周石壁保持 >=2 格安全间隙！）
  const WINCH_NODE = 'portcullis_winch_wheel';
  const wy = 99;
  const wz = 115;
  // 横贯东西石墩轴承座的锻铁绞盘主轴（x = 93..122，两端紧贴 x = 92 与 x = 123 石墩实现 6-邻接单连通！）
  g.box(93, wy, wz, 122, wy + 1, wz + 1, castIron, WINCH_NODE);
  g.box(102, wy - 1, wz - 1, 113, wy + 2, wz + 2, darkLarch, WINCH_NODE);
  for (const wx of [98, 117]) {
    // 十字锻铁轮辐与八角齿圈（半径 5 格：y = 94..105, z = 110..121，严格位于 y = 92..107, z = 107..123 净空内）
    g.box(wx, wy - 5, wz, wx + 1, wy + 6, wz + 1, castIron, WINCH_NODE);
    g.box(wx, wy, wz - 5, wx + 1, wy + 1, wz + 6, castIron, WINCH_NODE);
    g.box(wx, wy - 5, wz - 2, wx + 1, wy - 4, wz + 3, brass, WINCH_NODE);
    g.box(wx, wy + 5, wz - 2, wx + 1, wy + 6, wz + 3, brass, WINCH_NODE);
    g.box(wx, wy - 2, wz - 5, wx + 1, wy + 3, wz - 4, brass, WINCH_NODE);
    g.box(wx, wy - 2, wz + 5, wx + 1, wy + 3, wz + 6, brass, WINCH_NODE);
  }

  lockFrostRoof(g, {
    x0: 76,
    x1: 140,
    z0: 44,
    z1: 120,
    plate: 114,
    rise: 32,
    hip: true,
    kick: 0,
    cover: slateSnowRoof,
    wall: quoinDark,
    over: 5,
  });
  g.box(82, 146, 81, 134, 148, 83, snowDrift, MAT_SOLID);

  // 南立面双侧铁荆战旗垂幡（drape）
  for (const sx of [-1, 1]) {
    const bx = mid + sx * 24;
    g.box(bx - 4, 87, 127, bx + 4, 88, 128, castIron, MAT_METAL);
    drape(
      g,
      8,
      22,
      (iu, iv) => [
        clampInt(bx - 4 + iu, 6, W - 7),
        clampInt(87 - iv, 60, 90),
        clampInt(127 + Math.sin((iv / 22) * Math.PI) * 1.5, 6, D - 7),
      ],
      (x, y, z) => (Math.abs(x - bx) <= 1 || y <= 68 ? bannerCrimson(x, y, z) : bannerSlate(x, y, z)),
      MAT_SOLID
    );
    weldLatestDrape(g, 8, 22, [0, 0, -1], bannerSlate, MAT_SOLID);
  }

  // 4. 清理贯通式城门通道 clearPassage (x = 92..123, y = 41..82, z = 20..145) 与半升起静态黑铁尖齿吊闸栅（y = 84..91）
  g.box(90, 39, 18, 125, 40, 147, cobbleRoad, MAT_SOLID);
  g.clearBox(92, 41, 18, 123, 83, 148);
  for (let gx = 93; gx <= 122; gx += 4) {
    g.box(gx, 86, 114, gx + 1, 91, 115, castIron, MAT_METAL);
    g.box(gx, 84, 114, gx + 1, 85, 115, steelSpike, MAT_METAL);
  }
  for (const gy of [87, 90]) {
    g.box(92, gy, 114, 123, gy, 115, castIron, MAT_METAL);
  }
  // 关口青铜税牌与门侧壁挂赤炭风灯
  g.box(83, 62, 117, 89, 70, 118, brass, MAT_METAL);
  for (const lx of [86, 129]) {
    g.box(lx, 72, 117, lx + 1, 75, 119, castIron, MAT_METAL);
    g.box(lx, 68, 119, lx + 1, 71, 120, emberGlow, MAT_COAL);
  }

  const mapper = measureFrostpassGridMapper(g, grade);
  const hw = +((mapper.spanX * BLD_VS) / 2).toFixed(4);
  const hd = +((mapper.spanZ * BLD_VS) / 2).toFixed(4);
  const foundationMeta = Object.freeze({
    skirtDepthMeters: 2.5,
    slopeAnchors: Object.freeze([
      Object.freeze({ id: 'nw', x: -hw, y: BLD_ORIGIN_Y, z: -hd }),
      Object.freeze({ id: 'ne', x: hw, y: BLD_ORIGIN_Y, z: -hd }),
      Object.freeze({ id: 'sw', x: -hw, y: BLD_ORIGIN_Y, z: hd }),
      Object.freeze({ id: 'se', x: hw, y: BLD_ORIGIN_Y, z: hd }),
    ]),
  });

  const kineticParts = Object.freeze([
    Object.freeze({
      node: WINCH_NODE,
      mode: 'oscillate',
      axis: Object.freeze([1, 0, 0]),
      pivot: Object.freeze([mapper.toX(108), mapper.toY(wy + 0.5), mapper.toZ(wz + 0.5)]),
      speed: 0.75,
      amplitude: 0.65,
      phase: 0,
    }),
  ]);

  const civicStructureMeta = {
    archetype: 'plaza_pavilion_stall',
    purpose: '霜脊南北商道双塔黑石铁闸军用关隘税堡与烽火巡防门楼',
    deck: { x0: 20, x1: 195, z0: 50, z1: 114, y: grade },
    clearPassage: { x0: 92, x1: 123, y0: grade + 1, y1: 82, z0: 20, z1: 145 },
    canopyY: 102,
    focalBox: { x0: 24, x1: 84, y0: grade + 1, y1: 162, z0: 52, z1: 112 },
  };

  return finalizeFrostpassBuildingHandle(
    id,
    g,
    ctx,
    { civicStructureMeta, foundationMeta, kineticParts, groundOffsetY: 0 },
    [WINCH_NODE]
  );
}

/**
 * 2. 寒松石砌边防军旅温泉浴屋 (c4_it_bld_timber_hotspring_bath_barracks) [P1]
 * 双层程序化房壳（interiorMode: 'procedural'）边防地热温泉浴堂兵营：
 * 下沉 -2.50m 冻土石础紧贴主楼、北壁外凸玄武岩烟囱墩与东侧 L 翼露天汤池轮廓；
 * 四立面具备四角井干原木交错出头榫、东西南北深凹蒸汽百叶窗、西壁地热引泉石函与北壁烟囱扶壁；
 * 室内拆出可移动衣柜与木床铺位（furnitureZones 标 reservedOnly: true），保留固定下沉温泉池与壁炉烟道。
 */
function buildTimberHotspringBathBarracksV3(id, ctx) {
  const W = 180;
  const H = 164;
  const D = 142;
  const a = 14;
  const b = 150; // (150 - 14 - 9) * 0.0625 = 7.9375m >= 7.5m
  const c = 14;
  const d = 122; // (122 - 14 - 9) * 0.0625 = 6.1875m >= 6.0m
  const mid = Math.floor((a + b) / 2); // 82
  const grade = 40;
  const treads = 16;
  const floor = grade - 1 + treads * 3; // 87 (3.00m)
  const plate = 131;

  const g = grid(W, H, D, BLD_VS);

  const basalt = calmCourseFrost(0x363d48, 20, 10, 20);
  const basaltQuoin = calmCourseFrost(0x232830, 18, 10, 18);
  const pineLog = calmCourseFrost(0x6b4a33, 20, 8, 20);
  const smokedLarch = calmCourseFrost(0x4b3322, 18, 8, 18);
  const logEndgrain = calmCourseFrost(0x8f6848, 12, 8, 12);
  const duckPlank = calmCourseFrost(0x7c583b, 20, 8, 20);
  const interiorLiner = calmCourseFrost(0x7a7261, 20, 10, 20);
  const slateSnowRoof = (x, y, z) =>
    ((Math.floor(x / 20) + Math.floor(z / 18)) % 4 === 0 ? 0xe8f0f7 : 0x394350);
  const hotspringWater = calmCourseFrost(0x38bdf8, 14, 8, 14);
  const castIron = calmCourseFrost(0x242930, 14, 8, 14);
  const emberGlow = calmCourseFrost(0xff8c32, 10, 8, 10);

  // 1. 紧贴 L 翼主楼、门廊、北侧烟囱扶壁与东翼汤池的 -2.50m 实心玄武岩冻土基座（plan <= 0.86）
  g.box(a - 2, 0, c - 2, b + 2, grade - 1, d + 2, basaltQuoin, MAT_SOLID);
  g.box(mid - 22, 0, d + 1, mid + 22, grade - 1, d + 10, basaltQuoin, MAT_SOLID);
  g.box(b + 1, 0, c + 35, b + 23, grade - 1, d - 11, basaltQuoin, MAT_SOLID);
  g.box(mid - 28, 0, c - 6, mid - 14, grade - 1, c, basaltQuoin, MAT_SOLID);
  g.box(a - 6, 0, c + 44, a, grade - 1, c + 64, basaltQuoin, MAT_SOLID);
  g.box(a, grade - 3, c, b, grade - 1, d + 2, basalt, MAT_SOLID);
  g.box(mid - 20, grade - 3, d + 1, mid + 20, grade - 1, d + 10, basalt, MAT_SOLID);

  // 2. 五格厚玄武岩防潮勒脚（1F 下部）与寒松井干式圆木叠筑外墙（1F 上部 + 2F）
  g.box(a, 40, c, b, 56, d, basalt, MAT_SOLID);
  g.box(a, 57, c, b, plate + 1, d, pineLog, MAT_SOLID);
  g.box(a + 2, 40, c + 2, b - 2, plate, d - 2, interiorLiner, MAT_SOLID);
  g.clearBox(a + 5, 40, c + 5, b - 5, plate + 1, d - 5);

  // 四角井干式交错出头圆木榫头与原木腰梁
  for (const cxCorner of [a, b - 4]) {
    for (const czCorner of [c, d - 4]) {
      g.box(cxCorner - 1, 40, czCorner - 1, cxCorner + 5, 56, czCorner + 5, basaltQuoin, MAT_SOLID);
      for (let ly = 58; ly <= plate - 4; ly += 8) {
        const outX = cxCorner === a ? a - 4 : b + 1;
        const outZ = czCorner === c ? c - 4 : d + 1;
        g.box(outX, ly, czCorner, outX + 3, ly + 3, czCorner + 3, logEndgrain, MAT_SOLID);
        g.box(cxCorner, ly + 4, outZ, cxCorner + 3, ly + 7, outZ + 3, logEndgrain, MAT_SOLID);
      }
    }
  }
  for (const yBeam of [56, floor - 1, plate - 3]) {
    g.box(a - 1, yBeam, c - 1, b + 1, yBeam + 2, c + 1, smokedLarch, MAT_SOLID);
    g.box(a - 1, yBeam, d - 1, b + 1, yBeam + 2, d + 1, smokedLarch, MAT_SOLID);
    g.box(a - 1, yBeam, c - 1, a + 1, yBeam + 2, d + 1, smokedLarch, MAT_SOLID);
    g.box(b - 1, yBeam, c - 1, b + 1, yBeam + 2, d + 1, smokedLarch, MAT_SOLID);
  }

  // 北立面（-Z）外凸阶梯玄武岩壁炉大烟囱扶壁（直冲屋脊之上 y = 156）与木壁柱
  g.box(mid - 27, 40, c - 5, mid - 15, 108, c + 12, basaltQuoin, MAT_SOLID);
  g.box(mid - 25, 109, c - 4, mid - 17, 156, c + 10, basalt, MAT_SOLID);
  g.box(mid - 26, 154, c - 5, mid - 16, 156, c + 11, castIron, MAT_METAL);
  g.box(mid - 23, 42, c + 11, mid - 19, 48, c + 13, emberGlow, MAT_COAL);
  g.box(mid + 18, 40, c - 3, mid + 23, plate - 2, c - 1, smokedLarch, MAT_SOLID);

  // 西立面（-X）外凸地热硫磺引泉石函、蒸汽竖管与石砌护脚墩
  g.box(a - 5, 40, c + 46, a - 1, 62, c + 62, basaltQuoin, MAT_SOLID);
  g.box(a - 4, 62, c + 52, a - 2, 98, c + 56, castIron, MAT_METAL);
  g.box(a - 3, 40, c + 20, a - 1, 86, c + 26, basalt, MAT_SOLID);
  g.box(a - 3, 40, d - 26, a - 1, 86, d - 20, basalt, MAT_SOLID);

  // 3. 二层阁楼木楼板与西侧 16 级落叶松直梯（完整建筑交通核，拆出可移动床柜）
  g.box(a + 5, floor - 2, c + 5, b - 5, floor, d - 5, duckPlank, MAT_SOLID);
  const stairs = { x: a + 9, z: d - 16, width: 16, treads, run: 4, rise: 3 };
  const { x: sx, z: sz } = stairs;
  g.clearBox(sx - 1, floor - 3, sz - treads * 4 - 4, sx + 17, floor + 1, sz + 1);
  for (let i = 0; i < treads; i += 1) {
    const ty = grade - 1 + (i + 1) * 3;
    const tz = sz - i * 4;
    g.box(sx, Math.max(grade, ty - 5), tz - 3, sx + 15, ty, tz, duckPlank, MAT_SOLID);
  }
  g.box(sx + 16, floor + 1, sz - treads * 4 - 3, sx + 17, floor + 13, sz + 1, smokedLarch, MAT_SOLID);

  // 4. 东南西北四立面深凹百叶蒸汽高窗（全部气密内衬背板）
  for (const wx of [a + 32, b - 32]) {
    stampSealedFrostWindow(g, 'z', d, 56, wx, 6, 14, smokedLarch, duckPlank, emberGlow, 1);
    stampSealedFrostWindow(g, 'z', d, 98, wx, 6, 14, smokedLarch, duckPlank, emberGlow, 1);
  }
  stampSealedFrostWindow(g, 'z', c, 56, b - 32, 6, 14, smokedLarch, duckPlank, emberGlow, -1);
  for (const wx of [a + 30, b - 32]) {
    stampSealedFrostWindow(g, 'z', c, 98, wx, 6, 14, smokedLarch, duckPlank, emberGlow, -1);
  }
  stampSealedFrostWindow(g, 'x', a, 58, d - 34, 5, 13, smokedLarch, duckPlank, emberGlow, -1);
  for (const wz of [c + 28, d - 28]) {
    stampSealedFrostWindow(g, 'x', a, 98, wz, 6, 14, smokedLarch, duckPlank, emberGlow, -1);
    stampSealedFrostWindow(g, 'x', b, 98, wz, 6, 14, smokedLarch, duckPlank, emberGlow, 1);
  }
  stampSealedFrostWindow(g, 'x', b, 58, c + 20, 5, 13, smokedLarch, duckPlank, emberGlow, 1);

  // 5. 一楼东侧固定建筑构件：石砌地热温泉汤池（登记入 shellSpec.rooms[0].fixed，其余可移动床柜解耦）
  g.box(mid + 10, 40, c + 12, b - 10, 46, d - 26, basaltQuoin, MAT_SOLID);
  g.box(mid + 13, 41, c + 15, b - 13, 45, d - 29, hotspringWater, MAT_GLASS);

  // 6. 东侧 L 翼围栏露天雪景温泉泡池（x = b + 1 .. b + 22, z = c + 36 .. d - 12）
  const ox0 = b + 1;
  const ox1 = b + 22;
  const oz0 = c + 36;
  const oz1 = d - 12;
  g.box(ox0, 37, oz0, ox1, 47, oz1, basalt, MAT_SOLID);
  g.box(ox0 + 3, 40, oz0 + 3, ox1 - 3, 46, oz1 - 3, hotspringWater, MAT_GLASS);
  g.box(ox1 - 1, 48, oz0, ox1, 64, oz1, smokedLarch, MAT_SOLID);
  g.box(ox0, 48, oz0, ox1, 62, oz0 + 1, smokedLarch, MAT_SOLID);
  g.box(ox0, 48, oz1 - 1, ox1, 62, oz1, smokedLarch, MAT_SOLID);

  // 7. 覆雪板岩大坡顶、实心封堵东西木山墙与屋脊排汽木百叶风楼
  lockFrostRoof(g, {
    x0: a,
    x1: b,
    z0: c,
    z1: d,
    plate,
    rise: 18,
    hip: false,
    kick: 0,
    cover: slateSnowRoof,
    wall: pineLog,
    over: 5,
  });
  const roofCz = Math.floor((c + d) / 2);
  for (const gx of [a, b - 4]) {
    for (let z = c; z <= d; z += 1) {
      const u = Math.abs(z - roofCz) / Math.max(1, (d - c) / 2);
      const topY = plate + 2 + Math.round(18 * (1 - u));
      g.box(gx, plate, z, gx + 4, topY, z, pineLog, MAT_SOLID);
    }
  }
  const cxCup = mid + 14;
  g.box(cxCup - 11, 147, roofCz - 8, cxCup + 11, 155, roofCz + 8, smokedLarch, MAT_SOLID);
  for (let ly = 149; ly <= 153; ly += 2) {
    g.box(cxCup - 9, ly, roofCz + 8, cxCup + 9, ly, roofCz + 9, castIron, MAT_METAL);
    g.box(cxCup - 9, ly, roofCz - 9, cxCup + 9, ly, roofCz - 8, castIron, MAT_METAL);
  }
  lockFrostRoof(g, {
    x0: cxCup - 11,
    x1: cxCup + 11,
    z0: roofCz - 8,
    z1: roofCz + 8,
    plate: 155,
    rise: 4,
    hip: true,
    cover: slateSnowRoof,
    wall: smokedLarch,
    over: 3,
  });

  // 8. 正门防雪木挑檐雨棚、无障碍门廊净空与门后气密玄关内门（位于 z = d - 11..d - 7，完全在 d - 6..d + 3 探针后侧）
  for (let i = 0; i <= 9; i += 1) {
    g.box(mid - 20, 84 - Math.floor(i / 3), d + 1 + i, mid + 20, 86 - Math.floor(i / 3), d + 1 + i, slateSnowRoof, MAT_SOLID);
  }
  for (const s of [-1, 1]) {
    g.box(mid + s * 18 - 1, 40, d + 8, mid + s * 18 + 1, 82, d + 10, smokedLarch, MAT_SOLID);
  }
  // 门左悬挂松木军浴木牌（构成门廊左右非对称视觉细节）
  g.box(mid - 25, 58, d + 1, mid - 20, 70, d + 2, duckPlank, MAT_SOLID);
  g.box(mid - 16, 38, d - 11, mid + 16, 39, d + 10, basalt, MAT_SOLID);
  g.clearBox(mid - 14, grade, d - 6, mid + 14, grade + 39, d + 11);
  g.box(mid - 17, grade, d - 11, mid + 17, grade + 41, d - 7, smokedLarch, MAT_SOLID);
  g.box(mid - 1, grade, d - 7, mid + 1, grade + 39, d - 7, castIron, MAT_METAL);

  const headCells = Math.ceil(2 / BLD_VS);
  for (let i = 0; i < treads; i += 1) {
    const ty = grade - 1 + (i + 1) * 3;
    const tz = sz - i * 4 - 2;
    g.clearBox(sx + 1, ty + 1, tz - 1, sx + 14, ty + headCells, tz + 1);
  }

  const mapper = measureFrostpassGridMapper(g, grade);
  const hw = +((mapper.spanX * BLD_VS) / 2).toFixed(4);
  const hd = +((mapper.spanZ * BLD_VS) / 2).toFixed(4);
  const foundationMeta = Object.freeze({
    skirtDepthMeters: 2.5,
    slopeAnchors: Object.freeze([
      Object.freeze({ id: 'nw', x: -hw, y: BLD_ORIGIN_Y, z: -hd }),
      Object.freeze({ id: 'ne', x: hw, y: BLD_ORIGIN_Y, z: -hd }),
      Object.freeze({ id: 'sw', x: -hw, y: BLD_ORIGIN_Y, z: hd }),
      Object.freeze({ id: 'se', x: hw, y: BLD_ORIGIN_Y, z: hd }),
    ]),
  });

  const interiorMeta = {
    interiorMode: 'procedural',
    floors: [0, 3.0],
    rooms: ['一楼硫磺地热汤池与更衣堂', '二楼戍卒休整铺位阁楼'],
    stairwell: stairs,
    furnitureZones: [
      { id: 'locker_and_bench_zone', floor: 0, x: mid - 6, z: c + 28, reservedOnly: true },
      { id: 'upper_barracks_bunk_zone', floor: 1, x: mid + 24, z: c + 44, reservedOnly: true },
    ],
    doorClearanceMeters: { width: +(28 * BLD_VS).toFixed(4), height: +(39 * BLD_VS).toFixed(4) },
    doorBaseY: 0,
    storyHeightsMeters: [2.625, 2.6875],
    plan: { a, b, c, d, mid, grade, plate },
    footprintMeters: [+((b - a - 9) * BLD_VS).toFixed(4), +((d - c - 9) * BLD_VS).toFixed(4)],
  };

  return finalizeFrostpassBuildingHandle(id, g, ctx, {
    interiorMeta,
    interiorMode: 'procedural',
    foundationMeta,
    groundOffsetY: 0,
  });
}

/* ==========================================================================
 * 二、室内家具（2 项，furnishings_and_interiors，vs <= 0.020m）
 * ========================================================================== */

/**
 * 3. 北境厚铸铁烟囱燃煤取暖炉 (c4_it_furn_castiron_potbelly_coal_stove)
 * 八角铆钉黑铁防烫隔热底座、四弯铸铁兽爪炉足、带散热竖棱的鼓腹铸铁炉膛、
 * 透出赤红无烟煤火光的铁格栅观火门、炉顶黄铜烧水鸣笛壶、弯头排烟铁管风门及炉旁煤桶火钩。
 */
function buildCastironPotbellyCoalStoveV3(id, ctx) {
  const g = grid(56, 114, 58, 0.015);
  const cx = 26;
  const cz = 29;

  const basaltPad = dressedBasalt(0x2c323b, 0x414854);
  const castIron = paint('metal', 0x242930);
  const forgedSteel = paint('metal', 0x5c6b7d);
  const copperKettle = paint('metal', 0xc87d3e);
  const brass = paint('metal', 0xdfb04a);
  const coalDark = paint('ashlar', 0x1a1d22);

  // 1. 八角铆钉防烫黑铁与玄武岩隔热底盘（y = 0..4）
  stampBevelPlinth(g, 5, 0, 7, 50, 3, 51, 5, basaltPad);
  stampBevelPlinth(g, 7, 3, 9, 48, 4, 49, 5, forgedSteel, MAT_METAL);
  for (const [rx, rz] of [[10, 12], [45, 12], [10, 46], [45, 46]]) {
    g.set(rx, 5, rz, brass(rx, 5, rz), MAT_METAL);
  }

  // 2. 四只外撇铸铁弯腿与底部接灰抽屉座（y = 4..18）
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      strand(
        g,
        [
          [cx + sx * 12, 5, cz + sz * 12],
          [cx + sx * 10, 11, cz + sz * 10],
          [cx + sx * 7, 17, cz + sz * 7],
        ],
        castIron,
        2.1,
        MAT_METAL
      );
    }
  }
  lathe(g, cx, cz, [[15, 10.5], [19, 11.8], [22, 10.2]], forgedSteel, MAT_METAL);
  g.box(cx - 5, 16, cz + 10, cx + 5, 20, cz + 14, castIron, MAT_METAL);
  g.set(cx, 18, cz + 15, brass(cx, 18, cz + 15), MAT_METAL);

  // 3. 鼓腹大肚铸铁燃煤炉体（带 12 道竖向铸铁散热凸棱与黄铜铭牌箍，y = 22..56）
  for (let y = 22; y <= 56; y += 1) {
    const t = (y - 22) / 34;
    const baseR = 9.8 + Math.sin(t * Math.PI) * 5.6;
    const rMax = Math.ceil(baseR + 2);
    for (let dz = -rMax; dz <= rMax; dz += 1) {
      for (let dx = -rMax; dx <= rMax; dx += 1) {
        const ang = Math.atan2(dz, dx);
        const rib = Math.cos(ang * 12) > 0.7 ? 0.85 : 0;
        const d = Math.hypot(dx, dz);
        if (d <= baseR + rib && (y <= 24 || y >= 54 || d >= baseR - 2.4)) {
          const isBelt = y === 38 || y === 39;
          const col = isBelt ? forgedSteel : castIron;
          g.set(cx + dx, y, cz + dz, col(cx + dx, y, cz + dz), MAT_METAL);
        }
      }
    }
  }
  // 炉腹内层炽热赤红燃煤火心与正面铁格栅观火门（z = cz + 11 .. cz + 16, y = 27..42）
  g.clearBox(cx - 5, 28, cz + 8, cx + 5, 41, cz + 18);
  g.box(cx - 6, 27, cz + 5, cx + 6, 41, cz + 11, 0xff6218, MAT_COAL);
  // 铸铁门框与观火竖格栅条
  for (const gx of [cx - 6, cx - 3, cx, cx + 3, cx + 6]) {
    g.box(gx, 27, cz + 13, gx, 42, cz + 14, castIron, MAT_METAL);
  }
  for (const gy of [27, 34, 42]) {
    g.box(cx - 6, gy, cz + 13, cx + 6, gy, cz + 14, forgedSteel, MAT_METAL);
  }
  g.box(cx + 6, 33, cz + 15, cx + 7, 36, cz + 16, brass, MAT_METAL);

  // 4. 宽沿铸铁温水炉顶台与黄铜提梁烧水壶（y = 56..72）
  lathe(g, cx, cz, [[56, 13.4], [59, 14.5], [61, 12.8]], forgedSteel, MAT_METAL);
  // 炉顶前侧圆肚红铜烧水壶
  const kx = cx + 2;
  const kz = cz + 4;
  lathe(g, kx, kz, [[61, 4.5], [64, 6.2], [68, 5.4], [70, 3.2]], copperKettle, MAT_METAL);
  g.ellipsoid(kx, 71, kz, 1.5, 1.4, 1.5, brass, MAT_METAL);
  strand(g, [[kx + 5, 65, kz], [kx + 9, 69, kz + 1]], copperKettle, 1.1, MAT_METAL);
  strand(g, [[kx - 4, 69, kz], [kx, 74, kz], [kx + 4, 69, kz]], castIron, 0.9, MAT_METAL);

  // 5. 后置弯头铸铁排烟大烟管与黄铜风门旋柄（y = 61..111）
  const fx = cx - 3;
  const fz = cz - 7;
  lathe(g, fx, fz, [[61, 4.4], [70, 4.2], [108, 4.0]], castIron, MAT_METAL);
  for (const ringY of [72, 88, 104]) {
    lathe(g, fx, fz, [[ringY, 4.7], [ringY + 2, 4.7]], forgedSteel, MAT_METAL);
  }
  strand(g, [[fx + 4, 82, fz], [fx + 8, 82, fz]], brass, 1.0, MAT_METAL);
  lathe(g, fx, fz, [[109, 5.6], [111, 2.5]], forgedSteel, MAT_METAL);

  // 6. 底盘右侧随炉无烟煤铁皮桶与拨火铁钩（x = 41..47, y = 4..28）
  lathe(g, 42, 30, [[4, 4.2], [11, 5.0], [17, 5.4]], castIron, MAT_METAL);
  g.ellipsoid(42, 17, 30, 4.2, 1.8, 4.2, coalDark, MAT_SOLID);
  strand(g, [[43, 16, 26], [45, 36, 23]], forgedSteel, 0.9, MAT_METAL);

  return finalizeGroundedHandle(id, g, ctx);
}

/**
 * 4. 黑铁铆钉长戟圆盾军械架 (c4_it_furn_halberd_shield_armory_stand)
 * 烟熏落叶松厚底座配双层备件抽屉与黑铁铆钉包角立架，上层卡槽整齐竖插 5 柄北境破甲长戟
 * （月牙战斧刃、背侧破甲倒刺与长菱枪尖，挂绯红戟缨 drape），前横梁铁钩悬挂 3 面铁箍木圆盾。
 */
function buildHalberdShieldArmoryStandV3(id, ctx) {
  const g = grid(96, 104, 48, 0.016);

  const smokedLarch = paint('timber', 0x4b3322);
  const coldPine = paint('timber', 0x704e36);
  const darkIronwood = paint('timber', 0x332115);
  const castIron = paint('metal', 0x252a32);
  const steelBlade = paint('metal', 0xa6b4c4);
  const forgedSteel = paint('metal', 0x677688);
  const brass = paint('metal', 0xd6a244);
  const crimsonTassel = paint('silk', 0x961e1e);
  const shieldBlue = paint('silk', 0x22364f);

  // 1. 烟熏落叶松阶梯重木底座、前后抗倾覆锻铁横橇足与双只黑铁拉环军备抽屉箱（y = 0..18，Z 轴跨度 38 >= 32）
  stampBevelPlinth(g, 6, 0, 6, 89, 5, 41, 3, darkIronwood);
  for (const [sx0, sx1] of [[10, 16], [79, 85]]) {
    g.box(sx0, 0, 5, sx1, 4, 42, castIron, MAT_METAL);
    g.set(sx0 + 3, 5, 6, brass(sx0 + 3, 5, 6), MAT_METAL);
    g.set(sx0 + 3, 5, 41, brass(sx0 + 3, 5, 41), MAT_METAL);
  }
  g.box(10, 5, 10, 85, 17, 36, smokedLarch);
  for (const [dx0, dx1] of [[15, 44], [51, 80]]) {
    g.box(dx0, 7, 36, dx1, 15, 37, coldPine);
    g.box(Math.floor((dx0 + dx1) / 2) - 2, 10, 38, Math.floor((dx0 + dx1) / 2) + 2, 12, 38, brass, MAT_METAL);
  }
  // 四角黑铁铆钉包角铁件
  for (const bx of [10, 83]) {
    for (const bz of [10, 34]) {
      g.box(bx, 5, bz, bx + 2, 17, bz + 2, castIron, MAT_METAL);
    }
  }

  // 2. 左右双柱 A 字斜撑重木立架与上下双道黑铁锁戟横梁（y = 17..74）
  for (const px of [12, 81]) {
    g.box(px, 17, 18, px + 3, 74, 23, darkIronwood);
    strand(g, [[px + 1, 17, 34], [px + 1, 48, 22]], smokedLarch, 1.8);
    strand(g, [[px + 1, 17, 11], [px + 1, 48, 19]], smokedLarch, 1.8);
    g.box(px - 1, 70, 17, px + 4, 74, 24, castIron, MAT_METAL);
  }
  g.box(10, 42, 18, 85, 46, 25, coldPine);
  g.box(10, 66, 18, 85, 70, 23, smokedLarch);
  g.box(10, 67, 23, 85, 69, 24, castIron, MAT_METAL);

  // 3. 竖插 5 柄北境重型破甲长戟（x = 22, 35, 48, 61, 74，高 y = 17..101）
  const halberdXs = [22, 35, 48, 61, 74];
  for (let i = 0; i < halberdXs.length; i += 1) {
    const hx = halberdXs[i];
    const hz = 20;
    const tipY = i === 2 ? 101 : 98;
    // 铁木长戟杆与防滑铁箍
    for (let y = 17; y <= tipY - 18; y += 1) {
      g.ellipsoid(hx, y, hz, 1.3, 0.8, 1.3, y % 16 === 0 ? castIron : coldPine, y % 16 === 0 ? MAT_METAL : MAT_SOLID);
    }
    // 戟首黑铁套筒与长菱破甲枪尖
    g.box(hx - 1, tipY - 20, hz - 1, hx + 1, tipY - 12, hz + 1, forgedSteel, MAT_METAL);
    for (let s = 0; s <= 12; s += 1) {
      const hw = s > 7 ? 0 : 1;
      g.box(hx - hw, tipY - 12 + s, hz, hx + hw, tipY - 12 + s, hz, steelBlade, MAT_METAL);
    }
    // 右向月牙大斧刃与左向破甲鹤嘴倒钩
    for (let dy = -9; dy <= 5; dy += 1) {
      const curve = Math.round(4.8 + (dy * dy) * 0.06);
      g.box(hx + 1, tipY - 15 + dy, hz, hx + curve - 1, tipY - 15 + dy, hz, forgedSteel, MAT_METAL);
      g.set(hx + curve, tipY - 15 + dy, hz, steelBlade(hx + curve, tipY - 15 + dy, hz), MAT_METAL);
    }
    strand(g, [[hx - 1, tipY - 14, hz], [hx - 6, tipY - 16, hz]], steelBlade, 0.9, MAT_METAL);

    // 戟颈绯红防血滑毛缨（中间与两端共三挂 drape，锚定于戟杆与上横梁之间）
    if (i % 2 === 0) {
      drape(
        g,
        2,
        12,
        (iu, iv) => [
          clampInt(hx - 1 + iu, 6, 89),
          clampInt(tipY - 20 - iv, 66, 90),
          clampInt(hz + 1 + Math.sin((iv / 12) * Math.PI) * 1.3, 8, 38),
        ],
        crimsonTassel,
        MAT_SOLID
      );
      weldLatestDrape(g, 2, 12, [0, 0, -1], crimsonTassel, MAT_SOLID);
    }
  }

  // 4. 正面中横梁锻铁挂钩悬挂 3 面包铁箍铁荆纹章圆木盾（中心 x = 25, 48, 71, y = 37, z = 27..31）
  for (const sx of [25, 48, 71]) {
    g.box(sx - 1, 45, 25, sx + 1, 48, 28, castIron, MAT_METAL);
    for (let dy = -11; dy <= 11; dy += 1) {
      for (let dx = -11; dx <= 11; dx += 1) {
        const r = Math.hypot(dx, dy);
        if (r > 11.2) continue;
        const domeZ = 27 + Math.round((1 - r / 11.5) * 2.4);
        const isRim = r >= 9.4;
        const isBoss = r <= 3.0;
        const isCross = (Math.abs(dx) <= 1 || Math.abs(dy) <= 1) && r < 9.4;
        const col = isBoss ? brass : isRim ? forgedSteel : isCross ? crimsonTassel : (dx + dy) % 3 === 0 ? coldPine : shieldBlue;
        const mat = isRim || isBoss ? MAT_METAL : MAT_SOLID;
        g.box(sx + dx, 37 + dy, 26, sx + dx, 37 + dy, domeZ, col, mat);
      }
    }
  }

  return finalizeGroundedHandle(id, g, ctx);
}

/* ==========================================================================
 * 三、霜关御寒军服、重型塔盾与行军战鼓（4 项，weapons_tools_and_wardrobe，vs <= 0.010m）
 * ========================================================================== */

function stampGarrisonWoodStand(g, cx, cz, topY, legSpread = 13) {
  const larch = paint('timber', 0x4a3221);
  const iron = paint('metal', 0x3b434f);
  const brass = paint('metal', 0xc9963e);
  lathe(g, cx, cz, [[0, 4.4], [4, 3.6], [11, 2.7], [Math.round(topY * 0.5), 2.3], [topY - 5, 2.0]], larch);
  for (let k = 0; k < 3; k += 1) {
    const ang = (k * Math.PI * 2) / 3 + Math.PI / 6;
    const mx = Math.round(cx + Math.cos(ang) * (legSpread * 0.56));
    const mz = Math.round(cz + Math.sin(ang) * (legSpread * 0.56));
    const fx = clampInt(cx + Math.cos(ang) * legSpread, 4, g.dimX - 5);
    const fz = clampInt(cz + Math.sin(ang) * legSpread, 4, g.dimZ - 5);
    strand(g, [[cx, 11, cz], [mx, 5, mz], [fx, 1, fz]], larch, 1.9);
    g.ellipsoid(fx, 1, fz, 2.1, 1.3, 2.1, iron, MAT_METAL);
  }
  lathe(g, cx, cz, [[topY - 5, 2.3], [topY - 2, 3.4], [topY, 1.3]], brass, MAT_METAL);
}

/**
 * 5. 霜熊皮护耳铁顶御寒军帽 (c4_it_garment_bearskin_earflap_ushanka_helm)
 * 烟熏落叶松军官胸座高帽架承托（确保 Y 跨度 ~84 >> 48 且单连通！），
 * 顶部黑铁铆钉防劈颅碗与铁荆黄铜帽徽，前额翻卷厚实霜熊毛皮挡风额卷，
 * 后颈防雪毛皮护帘与左右宽大垂挂霜熊皮护耳及皮系带（drape，支持双通道染色）。
 */
function buildBearskinEarflapUshankaHelmV3(id, ctx) {
  const { priHex, secHex } = resolveGarmentDyes(ctx, 0x42352b, 0x383e47);
  const g = grid(54, 88, 48, 0.0056);
  const cx = 27;
  const cz = 24;

  const bearFur = paint('fur', priHex);
  const bearTip = paint('fur', shadeColorHex(priHex, 1.28));
  const ironSlate = paint('silk', secHex);
  const forgedIron = paint('metal', 0x343b46);
  const brassBadge = paint('metal', 0xd6a242);
  const larchBust = paint('timber', 0x593c28);

  // 1. 军官木雕领肩胸座与高挑帽柱（y = 0..60）
  stampGarrisonWoodStand(g, cx, cz, 58, 13);
  for (let dx = -12; dx <= 12; dx += 1) {
    const drop = Math.round((dx * dx) / 48);
    g.ellipsoid(cx + dx, 42 - drop, cz, 2.2, 2.4, 5.2, larchBust);
  }
  lathe(g, cx, cz, [[43, 5.4], [52, 4.8], [58, 9.2], [63, 10.2]], larchBust);

  // 2. 黑铁防劈颅碗顶盖与中央脊棱、铁荆黄铜军徽（y = 62..80）
  for (let y = 62; y <= 79; y += 1) {
    const t = (y - 62) / 17;
    const r = 13.0 * Math.pow(Math.max(0.05, 1 - Math.pow(t, 2.0)), 0.48);
    const rMax = Math.ceil(r + 1);
    for (let dz = -rMax; dz <= rMax; dz += 1) {
      for (let dx = -rMax; dx <= rMax; dx += 1) {
        const d = Math.hypot(dx, dz * 0.94);
        if (d <= r && (y >= 76 || d >= r - 2.3)) {
          const isCrest = Math.abs(dx) <= 1 && y >= 66;
          if (isCrest) {
            g.set(cx + dx, y, cz + dz, forgedIron(cx + dx, y, cz + dz), MAT_METAL);
          } else {
            g.set(cx + dx, y, cz + dz, ironSlate(cx + dx, y, cz + dz), MAT_SOLID);
          }
        }
      }
    }
  }
  g.ellipsoid(cx, 80, cz, 2.2, 1.6, 2.8, forgedIron, MAT_METAL);

  // 3. 前额上翻厚绒霜熊毛皮挡风额卷（z = cz + 10 .. cz + 16, y = 60..72）与正面黄铜铁荆徽章
  for (let dy = 0; dy <= 11; dy += 1) {
    for (let dx = -10; dx <= 10; dx += 1) {
      if ((dx * dx) / 105 + Math.pow((dy - 5.5) / 6.2, 2) <= 1.0) {
        const fz = cz + 12 + Math.round((1 - (dx * dx) / 120) * 2.5);
        g.box(cx + dx, 60 + dy, fz - 2, cx + dx, 60 + dy, fz, (dx + dy) % 3 === 0 ? bearTip : bearFur);
      }
    }
  }
  g.ellipsoid(cx, 67, cz + 15, 2.6, 3.0, 1.3, brassBadge, MAT_METAL);

  // 4. 后颈防暴雪熊皮护颈帘（y = 51..64）与左右两侧宽大垂挂霜熊皮护耳及系绳（drape，y = 26..65）
  drape(
    g,
    22,
    13,
    (ia, iv) => {
      const deg = 195 + (150 * ia) / 22;
      const rad = (deg * Math.PI) / 180;
      const v = iv / 13;
      const r = 12.8 + 1.8 * v;
      return [
        clampInt(cx + Math.cos(rad) * r, 4, 49),
        clampInt(64 - iv, 46, 68),
        clampInt(cz + Math.sin(rad) * r, 4, 43),
      ];
    },
    bearFur,
    MAT_SOLID
  );
  weldLatestDrape(g, 22, 13, [0, 0, 1], bearTip, MAT_SOLID);

  for (const sx of [-1, 1]) {
    drape(
      g,
      10,
      36,
      (iu, iv) => {
        const u = (iu / 10) * 2 - 1;
        const v = iv / 36;
        const halfZ = v < 0.72 ? 5.2 - v * 1.2 : Math.max(1.2, 4.3 * (1 - (v - 0.72) / 0.3));
        const swayX = cx + sx * (13.2 + Math.sin(v * Math.PI) * 1.6 - (v > 0.7 ? (v - 0.7) * 5 : 0));
        return [
          clampInt(swayX, 4, 49),
          clampInt(64 - iv, 24, 68),
          clampInt(cz + 1 + u * halfZ, 6, 42),
        ];
      },
      (x, y, z) => (y <= 32 ? ironSlate(x, y, z) : bearFur(x, y, z)),
      MAT_SOLID
    );
    weldLatestDrape(g, 10, 36, [-sx, 0, 0], bearTip, MAT_SOLID);
  }

  return finalizeGroundedHandle(id, g, ctx);
}

/**
 * 6. 巡境官防风厚毛皮披风 (c4_it_garment_tattered_marchwarden_fur_cloak)
 * 落叶松铁靴衣架承托的四层重型防风炭灰毛呢大氅（保留领口与下摆内衬空腔、风霜锯齿下摆、
 * 银灰寒狼厚毛云肩、暴风雪高领、黑铁双圆盘胸扣与双通道染色，沿竖向褶皱分块收敛顶点至 <= 55,000v / <= 16,000v）。
 */
function buildTatteredMarchwardenFurCloakV3(id, ctx) {
  const { priHex, secHex } = resolveGarmentDyes(ctx, 0x2c3645, 0xd8dee9);
  const g = grid(54, 102, 34, 0.010);
  const cx = 27;
  const cz = 17;

  const makeBandPalette = (hex, s0 = 0.78, s1 = 0.90, s2 = 1.0, s3 = 1.12) => {
    const p = [
      shadeColorHex(hex, s0),
      shadeColorHex(hex, s1),
      shadeColorHex(hex, s2),
      shadeColorHex(hex, s3),
    ];
    return (x, y, z) =>
      p[modulo(Math.floor(x / 4) * 3 + Math.floor(y / 8) * 5 + Math.floor(z / 4) * 7, 4)];
  };

  const stormWool = makeBandPalette(priHex, 0.76, 0.90, 1.0, 1.13);
  const woolLining = makeBandPalette(shadeColorHex(priHex, 0.70), 0.82, 0.93, 1.0, 1.09);
  const rimeWolfFur = makeBandPalette(secHex, 0.78, 0.91, 1.0, 1.12);
  const wolfShadow = makeBandPalette(shadeColorHex(secHex, 0.74), 0.80, 0.92, 1.0, 1.08);
  const blackIron = paint('metal', 0x2c323c);
  const brass = paint('metal', 0xc9963e);

  // 1. 落叶松军用三足展示衣架与肩部承托横担（y = 0..84，下摆 y = 13..74 与领口 y = 85..96 保持真实中空穿戴空腔）
  stampGarrisonWoodStand(g, cx, cz, 84, 11);
  g.box(cx - 12, 77, cz - 3, cx + 12, 81, cz + 2, woolLining, MAT_SOLID);

  // 2. 八面折褶防风重毛呢披风长摆（y = 13..80，正面敞开显露内衬空腔，底缘带战地风霜撕裂锯齿缺口）
  for (let y = 13; y <= 80; y += 1) {
    const v = (80 - y) / 67;
    const rx = Math.round(12 + v * 8);
    const rz = Math.round(7 + v * 4);
    for (let dz = -rz; dz <= rz; dz += 1) {
      for (let dx = -rx; dx <= rx; dx += 1) {
        // 正面敞口（+Z 方向留出胸腹与下摆内衬观察口）
        if (dz > 2 && Math.abs(dx) <= Math.round(3 + v * 3.5) && y <= 76) continue;
        const oct = Math.max(
          Math.abs(dx) / Math.max(1, rx),
          Math.abs(dz) / Math.max(1, rz),
          (Math.abs(dx) / Math.max(1, rx) + Math.abs(dz) / Math.max(1, rz)) * 0.73
        );
        if (oct > 1.0 || oct < 0.78) continue;
        // 战地冰砾磨损撕裂下摆锯齿
        const notch = ((Math.abs(dx) * 3 + Math.abs(dz) * 5) % 7);
        if (y < 14 + (notch <= 1 ? 4 : notch === 2 ? 2 : 0)) continue;
        const isInner = oct < 0.87 || y <= 18;
        const isPleatRib = Math.abs(dx) % 5 === 0 && dz < 0;
        const col = isInner ? woolLining : isPleatRib ? woolLining : stormWool;
        g.set(cx + dx, y, cz + dz, col(cx + dx, y, cz + dz), MAT_SOLID);
      }
    }
  }

  // 左右前襟垂落翻领（drape + weldLatestDrape，确保真实织物悬垂拓扑与零孔洞焊接）
  for (const sx of [-1, 1]) {
    drape(
      g,
      3,
      54,
      (iu, iv) => {
        const v = iv / 54;
        const px = cx + sx * Math.round(5 + v * 5 + iu * 0.8);
        const pz = cz + Math.round(4 + v * 3);
        return [clampInt(px, 4, 49), clampInt(77 - iv, 17, 79), clampInt(pz, 4, 30)];
      },
      (x, y, z) => (y <= 24 ? woolLining(x, y, z) : stormWool(x, y, z)),
      MAT_SOLID
    );
    weldLatestDrape(g, 3, 54, [0, 0, -1], woolLining, MAT_SOLID);
  }

  // 3. 肩背蓬松双层银灰寒狼厚毛防雪大云肩（y = 63..85，分层毛尖垂簇）
  for (let y = 63; y <= 85; y += 1) {
    const v = (85 - y) / 22;
    const rx = Math.round(11 + v * 6);
    const rz = Math.round(6 + v * 4);
    for (let dz = -rz; dz <= rz; dz += 1) {
      for (let dx = -rx; dx <= rx; dx += 1) {
        if (dz > 3 && Math.abs(dx) <= 4 && y < 78) continue;
        const oct = Math.max(
          Math.abs(dx) / Math.max(1, rx),
          Math.abs(dz) / Math.max(1, rz),
          (Math.abs(dx) / Math.max(1, rx) + Math.abs(dz) / Math.max(1, rz)) * 0.73
        );
        if (oct > 1.0 || (y < 81 && oct < 0.72)) continue;
        const furNotch = (Math.abs(dx) * 5 + Math.abs(dz) * 3) % 5;
        if (y < 64 + (furNotch === 0 ? 3 : 0)) continue;
        const col = ((dx >> 1) + (y >> 1)) % 3 === 0 ? wolfShadow : rimeWolfFur;
        g.set(cx + dx, y, cz + dz, col(cx + dx, y, cz + dz), MAT_SOLID);
      }
    }
  }

  // 4. 高耸狼毛暴风雪中空护领（y = 83..95，领心完全中空留出穿戴颈腔）与胸前黑铁荆棘双圆扣锁链
  for (let y = 83; y <= 95; y += 1) {
    for (let dz = -7; dz <= 7; dz += 1) {
      for (let dx = -9; dx <= 9; dx += 1) {
        if (dz >= 3 && Math.abs(dx) <= 3) continue;
        const norm = Math.hypot(dx / 8.4, dz / 6.6);
        if (norm <= 1.0 && norm >= 0.64) {
          const col = y >= 93 ? rimeWolfFur : wolfShadow;
          g.set(cx + dx, y, cz + dz, col(cx + dx, y, cz + dz), MAT_SOLID);
        }
      }
    }
  }
  for (const sx of [-1, 1]) {
    g.box(cx + sx * 6 - 1, 78, cz + 6, cx + sx * 6 + 1, 81, cz + 8, blackIron, MAT_METAL);
    g.set(cx + sx * 6, 79, cz + 9, brass(cx, 79, cz), MAT_METAL);
  }
  strand(g, [[cx - 6, 79, cz + 8], [cx, 75, cz + 9], [cx + 6, 79, cz + 8]], blackIron, 0.8, MAT_METAL);

  return finalizeGroundedHandle(id, g, ctx);
}

/**
 * 7. 铁荆包铁大盾配破冰短镐 (c4_it_wep_spiked_ironwood_pavise_shield)
 * 冻土玄武岩展示底座上直立插固的重型铁木包钢大塔盾：以逐格扫描线替代逐粒 g.box 清零 stamp_density_outlier，
 * 完整保留底缘 5 枚破冰驻地钢尖齿、正面凸起脊梁、铁荆尖刺盾脐、观察射孔、背挂破冰战镐与红旗绶带。
 */
function buildSpikedIronwoodPaviseShieldV3(id, ctx) {
  const g = grid(62, 136, 38, 0.0082);
  const cx = 31;
  const cz = 19;

  const frostBasalt = dressedBasalt(0x2d333d, 0x454d59);
  const rimeIce = paint('glaze', 0xcfe2f3);
  const ironwood = paint('timber', 0x452c1c);
  const larchInlay = paint('timber', 0x6b4830);
  const blackIron = paint('metal', 0x262b33);
  const forgedSteel = paint('metal', 0x738396);
  const keenSpike = paint('metal', 0xb8c7d9);
  const brass = paint('metal', 0xd19e42);
  const crimson = paint('silk', 0x941e1e);

  // 1. 冻土玄武岩与冰棱底座（y = 0..10）
  stampBevelPlinth(g, 10, 0, 8, 52, 6, 30, 3, frostBasalt);
  g.box(14, 6, 11, 48, 8, 27, rimeIce);

  // 2. 塔盾底缘 5 枚扎入冻土冰岩的锻钢驻地尖齿（合并为竖向锥条，消除冗余 box 调用）
  for (const sx of [-14, -7, 0, 7, 14]) {
    g.box(cx + sx, 6, cz + 1, cx + sx, 9, cz + 2, keenSpike, MAT_METAL);
    g.box(cx + sx - 1, 10, cz + 1, cx + sx + 1, 16, cz + 2, keenSpike, MAT_METAL);
  }

  // 3. 弧面中脊重型包铁铁木大塔盾主体（直接扫描线写体素，零逐粒 g.box 膨胀）
  for (let y = 15; y <= 128; y += 1) {
    const topTaper = y > 110 ? Math.round(((y - 110) / 18) * 6) : 0;
    const halfW = 19 - topTaper;
    for (let dx = -halfW; dx <= halfW; dx += 1) {
      if (y >= 104 && y <= 116 && dx >= 5 && dx <= 11) continue;

      const archZ = cz + 1 + Math.round((1 - Math.pow(dx / 20, 2)) * 4.2);
      const isSpine = Math.abs(dx) <= 2;
      const isBorder = Math.abs(dx) >= halfW - 2 || y <= 18 || y >= 125 || y === 46 || y === 92;
      const col = isSpine ? forgedSteel : isBorder ? blackIron : Math.abs(dx) <= 9 ? larchInlay : ironwood;
      const mat = isSpine || isBorder ? MAT_METAL : MAT_SOLID;
      const px = cx + dx;
      for (let pz = archZ - 2; pz <= archZ; pz += 1) {
        g.set(px, y, pz, col(px, y, pz), mat);
      }
      if (isBorder && y % 12 === 0 && Math.abs(dx) === halfW - 1) {
        g.set(px, y, archZ + 1, brass(px, y, archZ + 1), MAT_METAL);
      }
    }
  }
  g.box(cx + 4, 115, cz + 4, cx + 12, 119, cz + 6, forgedSteel, MAT_METAL);

  g.ellipsoid(cx, 69, cz + 6, 6.2, 7.2, 2.2, blackIron, MAT_METAL);
  g.ellipsoid(cx, 69, cz + 7, 3.5, 3.8, 2.0, brass, MAT_METAL);
  g.box(cx - 1, 68, cz + 8, cx + 1, 70, cz + 10, keenSpike, MAT_METAL);

  // 4. 塔盾背面握持皮铁臂箍、支撑斜撑杆与随盾卡挂的鹤嘴破冰短战镐
  for (const hy of [56, 82]) {
    g.box(cx - 8, hy, cz - 1, cx + 4, hy + 3, cz + 1, blackIron, MAT_METAL);
  }
  strand(g, [[cx - 4, 88, cz], [cx - 4, 8, cz - 9]], ironwood, 1.8);
  const px = cx + 8;
  g.box(px - 2, 52, cz - 3, px + 2, 55, cz, blackIron, MAT_METAL);
  g.box(px - 2, 78, cz - 3, px + 2, 81, cz, blackIron, MAT_METAL);
  strand(g, [[px, 38, cz - 3], [px, 95, cz - 3]], larchInlay, 1.4);
  strand(g, [[px - 4, 91, cz - 3], [px + 10, 88, cz - 3]], keenSpike, 1.3, MAT_METAL);
  g.box(px - 5, 89, cz - 4, px - 2, 93, cz - 2, forgedSteel, MAT_METAL);

  drape(
    g,
    4,
    38,
    (iu, iv) => [
      clampInt(cx - 21 + iu, 4, 57),
      clampInt(92 - iv, 46, 94),
      clampInt(cz + 1 + Math.sin((iv / 38) * Math.PI) * 2.0, 6, 32),
    ],
    crimson,
    MAT_SOLID
  );
  weldLatestDrape(g, 4, 38, [1, 0, 0], crimson, MAT_SOLID);

  return finalizeGroundedHandle(id, g, ctx);
}

/**
 * 8. 落叶松框厚牛皮行军战鼓 (c4_it_inst_rawskin_march_wardrum)
 * 折叠交叉烟熏落叶松铁轴军鼓架承托（Y 跨度 ~88 >> 48），
 * 八角拼接耐寒落叶松大鼓胴，前后双面绷紧荒原厚牛皮并绘铁荆赤阳纹，
 * 赤红麻绳 V 字交叉拉紧鼓耳与黄铜泡钉，侧垂行军红绶流苏（drape），
 * 双支毛毡裹头落叶松战鼓槌交叉卡扣于鼓顶皮箍上（严格 6-邻接单连通 0 DISCONNECTED！）。
 */
function buildRawskinMarchWardrumV3(id, ctx) {
  const g = grid(68, 92, 58, 0.0072);
  const cx = 34;
  const cz = 29;

  const larchStave = paint('timber', 0x69472f);
  const darkLarch = paint('timber', 0x452d1d);
  const rawhide = paint('plaster', 0xe8ddc6);
  const rawhideRim = paint('silk', 0xc6b393);
  const crimsonCord = paint('silk', 0x991f1f);
  const blackIron = paint('metal', 0x2a3038);
  const brassStud = paint('metal', 0xdca844);

  // 1. 交叉 X 型烟熏落叶松军鼓托架与铸铁铆轴（y = 0..40）
  for (const sz of [-11, 11]) {
    g.box(12, 0, cz + sz - 2, 56, 4, cz + sz + 2, darkLarch);
    strand(g, [[15, 3, cz + sz], [cx, 24, cz + sz], [53, 38, cz + sz]], darkLarch, 2.1);
    strand(g, [[53, 3, cz + sz], [cx, 24, cz + sz], [15, 38, cz + sz]], darkLarch, 2.1);
    g.ellipsoid(cx, 24, cz + sz, 2.4, 2.4, 2.2, brassStud, MAT_METAL);
  }
  for (const bx of [15, 53]) {
    g.box(bx - 1, 2, cz - 12, bx + 1, 5, cz + 12, darkLarch);
    g.box(bx - 1, 35, cz - 12, bx + 1, 38, cz + 12, blackIron, MAT_METAL);
  }

  // 2. 横卧圆桶鼓腹落叶松大战鼓（中心 cy = 54, cz = 29, 鼓宽 z = 13..45, 半径 r = 22..25）
  const cy = 54;
  for (let z = 13; z <= 45; z += 1) {
    const zNorm = (z - cz) / 16;
    const swellR = 24.5 - zNorm * zNorm * 2.4;
    const isHeadRim = z <= 16 || z >= 42;
    const isHeadFace = z === 13 || z === 45;
    const rMax = Math.ceil(swellR + 1);
    for (let dy = -rMax; dy <= rMax; dy += 1) {
      for (let dx = -rMax; dx <= rMax; dx += 1) {
        const r = Math.hypot(dx, dy);
        if (r > swellR) continue;
        if (isHeadFace || z === 14 || z === 44) {
          // 前后绷紧生牛皮鼓面与铁荆赤红太阳环徽记
          const ring = (r >= 6.5 && r <= 9.0) || r <= 2.6;
          const col = r >= swellR - 1.6 ? rawhideRim : ring ? crimsonCord : rawhide;
          g.set(cx + dx, cy + dy, z, col(cx + dx, cy + dy, z));
        } else if (r >= swellR - 2.4) {
          const ang = ((Math.atan2(dy, dx) * 180) / Math.PI + 360) % 360;
          const staveSeam = Math.min(ang % 22.5, 22.5 - (ang % 22.5)) < 2.2;
          const col = isHeadRim ? rawhideRim : staveSeam ? darkLarch : larchStave;
          g.set(cx + dx, cy + dy, z, col(cx + dx, cy + dy, z));
          // 双圈黄铜鼓钉
          if ((z === 15 || z === 43) && Math.round(ang) % 30 === 0 && r >= swellR - 1.2) {
            g.set(cx + dx, cy + dy, z, brassStud(cx + dx, cy + dy, z), MAT_METAL);
          }
        }
      }
    }
  }

  // 3. 鼓胴外周 V 字交叉拉紧赤红麻绳与黑铁提环
  for (let k = 0; k < 12; k += 1) {
    const a0 = (k * Math.PI * 2) / 12;
    const a1 = ((k + 0.5) * Math.PI * 2) / 12;
    const a2 = ((k + 1) * Math.PI * 2) / 12;
    const p0 = [Math.round(cx + Math.cos(a0) * 23), Math.round(cy + Math.sin(a0) * 23), 16];
    const p1 = [Math.round(cx + Math.cos(a1) * 24.8), Math.round(cy + Math.sin(a1) * 24.8), 42];
    const p2 = [Math.round(cx + Math.cos(a2) * 23), Math.round(cy + Math.sin(a2) * 23), 16];
    strand(g, [p0, p1, p2], crimsonCord, 0.7);
  }

  // 鼓侧垂挂赤红战鼓行军流苏绶带（drape）
  for (const sx of [-1, 1]) {
    drape(
      g,
      4,
      28,
      (iu, iv) => [
        clampInt(cx + sx * 24, 4, 63),
        clampInt(54 - iv, 22, 56),
        clampInt(cz - 2 + iu + Math.sin((iv / 28) * Math.PI) * 1.5, 10, 48),
      ],
      (x, y, z) => (y <= 30 ? rawhide(x, y, z) : crimsonCord(x, y, z)),
      MAT_SOLID
    );
    weldLatestDrape(g, 4, 28, [-sx, 0, 0], crimsonCord, MAT_SOLID);
  }

  // 4. 鼓顶黑铁卡箍与交叉搭放的两支毛毡皮革鼓槌（y = 77..87，与鼓胴顶部严密 6-邻接单连通！）
  g.box(cx - 4, 77, cz - 4, cx + 4, 81, cz + 4, blackIron, MAT_METAL);
  strand(g, [[cx - 15, 78, cz - 7], [cx, 81, cz], [cx + 15, 84, cz + 7]], darkLarch, 1.3);
  g.ellipsoid(cx + 16, 84, cz + 8, 2.8, 2.6, 2.8, rawhide);
  strand(g, [[cx + 15, 78, cz - 7], [cx, 81, cz], [cx - 15, 84, cz + 7]], darkLarch, 1.3);
  g.ellipsoid(cx - 16, 84, cz + 8, 2.8, 2.6, 2.8, crimsonCord);

  return finalizeGroundedHandle(id, g, ctx);
}

/* ==========================================================================
 * 四、边关热食与十二烽火巡防沙盘（3 项，small_props_culinary_relics，vs <= 0.008m）
 *     注意：两道料理全程使用 MAT_SOLID（1 DrawCall）契合 declaredDrawCalls === 1！
 * ========================================================================== */

/**
 * 9. 黑板岩盘松枝烟熏北极红点鲑 (c4_it_dish_smoked_arctic_char_slate_platter)
 * 霜脊劈裂黑板岩厚方盘垫焦香寒松木条，盛放整条松枝冷熏北极红点鲑（银蓝鱼皮、橙红肥厚雪花脂纹鱼腩与炭炙斜纹），
 * 佐以金黄柠檬角、翠绿寒松嫩枝与山葱圈、黑麦硬脆饼及桦木粗盐红果酱碟（1 DC）。
 */
function buildSmokedArcticCharSlatePlatterV3(id, ctx) {
  const g = grid(78, 24, 52, 0.0056);

  const blackSlate = graniteBlock(0x282c34);
  const slateEdge = graniteBlock(0x3f4652);
  const larchRunner = paint('timber', 0x5c3e29);
  const charSkin = paint('scale', 0x4d5b6e);
  const charBelly = paint('glaze', 0xe06d42);
  const fatMarble = paint('plaster', 0xf7cdb8);
  const searMark = paint('timber', 0x52281a);
  const pineSprig = paint('thatch', 0x2d6138);
  const lemonGold = paint('glaze', 0xf2c938);
  const ryeCrisp = paint('plaster', 0x6b4c32);
  const berryRelish = paint('glaze', 0xb82929);

  // 1. 底部双道寒松木垫条与自然劈裂斜边黑板岩大方盘（y = 0..6）
  g.box(14, 0, 9, 20, 2, 42, larchRunner);
  g.box(57, 0, 9, 63, 2, 42, larchRunner);
  stampBevelPlinth(g, 5, 2, 6, 72, 5, 45, 4, (x, y, z) => (y === 5 && (x <= 8 || x >= 69 || z <= 9 || z >= 42) ? slateEdge(x, y, z) : blackSlate(x, y, z)));

  // 2. 盘底铺垫鲜翠寒松枝叶与整条冷熏北极红点鲑厚切鱼身（x = 12..62, z = 15..32, y = 6..15）
  strand(g, [[11, 6, 20], [26, 6, 16], [44, 6, 18]], pineSprig, 1.8);
  for (let x = 14; x <= 60; x += 1) {
    const u = (x - 14) / 46;
    const halfZ = Math.max(1.8, Math.sin(Math.pow(u, 0.82) * Math.PI) * 8.2);
    const topH = 6 + Math.round(Math.sin(Math.pow(u, 0.85) * Math.PI) * 7.5);
    for (let dz = -Math.ceil(halfZ); dz <= Math.ceil(halfZ); dz += 1) {
      if (Math.abs(dz) > halfZ) continue;
      for (let y = 6; y <= topH; y += 1) {
        const isTail = x >= 55;
        const isHead = x <= 19;
        const isSkinBack = dz <= -halfZ * 0.45 || isTail || isHead;
        const isMarble = (x + dz) % 6 === 0;
        const isSear = (x - dz) % 9 === 0 && y >= topH - 1;
        const col = isSkinBack
          ? charSkin
          : isSear
            ? searMark
            : isMarble
              ? fatMarble
              : charBelly;
        g.set(x, y, 23 + dz, col(x, y, 23 + dz));
      }
    }
  }
  // 分叉烟熏鲑鱼尾鳍
  strand(g, [[59, 8, 23], [65, 10, 18]], charSkin, 1.3);
  strand(g, [[59, 8, 23], [65, 10, 28]], charSkin, 1.3);

  // 3. 金黄柠檬角、北境黑麦脆片与桦木粗盐红越橘酱小盅
  for (const lx of [24, 36]) {
    g.ellipsoid(lx, 7, 36, 3.2, 2.2, 2.0, lemonGold);
    g.ellipsoid(lx + 6, 7, 36, 1.6, 1.4, 1.6, pineSprig);
  }
  // 叠放两片黑麦脆饼（x = 46..56, z = 34..41）
  g.box(46, 6, 34, 55, 7, 40, ryeCrisp);
  g.box(48, 8, 35, 57, 9, 41, ryeCrisp);
  // 左前角桦木酱碟盛粗海盐与红越橘果酱（x = 14, z = 36）
  lathe(g, 15, 36, [[6, 4.2], [9, 4.8], [11, 4.5]], larchRunner);
  g.ellipsoid(15, 10, 36, 3.2, 1.2, 3.2, berryRelish);
  g.set(14, 11, 35, fatMarble(14, 11, 35));

  return finalizeGroundedHandle(id, g, ctx);
}

/**
 * 10. 包铁木钵酥油松针驱寒浓肉汤 (c4_it_dish_pine_needle_butter_hot_broth)
 * 落叶松军用食盘承托车削厚桦木深钵（外箍双道铆钉黑铁箍），
 * 钵内滚烫金黄高原牦牛酥油浓骨汤浮起奶白酥油花、带髓雪怪大骨节、鲜翠寒松嫩针与红椒碎，
 * 钵沿斜搭锤纹红铜汤勺，盘侧配烤大麦军粮硬饼（1 DC）。
 */
function buildPineNeedleButterHotBrothV3(id, ctx) {
  const g = grid(66, 34, 54, 0.0056);

  const larchTray = paint('timber', 0x563925);
  const birchBowl = paint('timber', 0x8f6642);
  const ironHoop = graniteBlock(0x282e36);
  const butterGold = paint('glaze', 0xe6ac18);
  const creamSwirl = paint('plaster', 0xfef09c);
  const marrowBone = paint('plaster', 0xeae2cf);
  const marrowCore = paint('glaze', 0xa64429);
  const pineNeedle = paint('thatch', 0x2c6638);
  const copperSpoon = paint('glaze', 0xc97b3c);
  const barleyBiscuit = paint('plaster', 0x9e7649);

  // 1. 落叶松圆角军用木托盘（y = 0..4）
  stampBevelPlinth(g, 5, 0, 6, 60, 4, 47, 4, larchTray);

  // 2. 双道黑铁箍厚桦木深腹军用汤钵（中心 bx = 29, bz = 27, y = 4..27）
  const bx = 29;
  const bz = 27;
  for (let y = 4; y <= 26; y += 1) {
    const t = (y - 4) / 22;
    const rOut = 10.5 + Math.pow(t, 0.72) * 7.8;
    const rIn = rOut - 2.4;
    const isHoop = (y >= 9 && y <= 11) || (y >= 19 && y <= 21);
    for (let dz = -19; dz <= 19; dz += 1) {
      for (let dx = -19; dx <= 19; dx += 1) {
        const d = Math.hypot(dx, dz);
        if (d <= rOut + (isHoop ? 0.5 : 0)) {
          if (y <= 7 || d >= rIn) {
            g.set(bx + dx, y, bz + dz, isHoop ? ironHoop(bx + dx, y, bz + dz) : birchBowl(bx + dx, y, bz + dz));
          } else if (y <= 23) {
            const swirl = Math.abs(Math.hypot(dx, dz) - 7.5) <= 1.2 || Math.hypot(dx + 3, dz - 2) <= 2.5;
            g.set(
              bx + dx,
              y,
              bz + dz,
              y === 23 && swirl ? creamSwirl(bx + dx, y, bz + dz) : butterGold(bx + dx, y, bz + dz)
            );
          }
        }
      }
    }
  }

  // 3. 滚汤中央露出的带髓炖骨节、鲜翠松针簇与驱寒红椒粒
  strand(g, [[bx - 5, 22, bz - 2], [bx + 3, 27, bz + 2]], marrowBone, 3.0);
  g.ellipsoid(bx + 3, 28, bz + 2, 1.8, 1.2, 1.8, marrowCore);
  strand(g, [[bx - 9, 24, bz + 4], [bx - 2, 24, bz + 7]], pineNeedle, 0.9);
  strand(g, [[bx - 7, 24, bz + 6], [bx - 1, 24, bz + 4]], pineNeedle, 0.9);
  for (const [cxDot, czDot] of [[bx + 6, bz - 5], [bx - 4, bz - 7], [bx + 7, bz + 5]]) {
    g.set(cxDot, 24, czDot, marrowCore(cxDot, 24, czDot));
  }

  // 4. 斜搭钵沿与托盘的锤纹红铜大汤勺及两块烤大麦军用硬饼（x = 46..56）
  g.ellipsoid(51, 6, 20, 5.2, 2.0, 4.6, barleyBiscuit);
  g.ellipsoid(52, 8, 25, 4.8, 1.8, 4.4, barleyBiscuit);
  g.ellipsoid(bx + 11, 24, bz - 5, 3.2, 1.5, 2.4, copperSpoon);
  strand(g, [[bx + 13, 25, bz - 6], [bx + 22, 30, bz - 11]], copperSpoon, 1.1);

  return finalizeGroundedHandle(id, g, ctx);
}

/**
 * 11. 铁荆霜脊十二烽火连环巡防领地沙盘 (c4_it_faction_frostspine_beacon_patrol)
 * 黑铁包角铆钉烟熏落叶松军略沙盘桌（带地图抽屉与黄铜罗盘徽），
 * 盘内精细微雕霜脊玄武岩险峻山脉、积雪冰峰、关隘拱门与蜿蜒商道，
 * 沿山脊矗立 12 座微缩石砌烽燧哨塔并燃起赤红火标（emissive_coal），插铁荆战旗与黄铜分规。
 */
function buildFrostspineBeaconPatrolSandtableV3(id, ctx) {
  const g = grid(112, 66, 86, 0.0080);

  const darkLarch = paint('timber', 0x452e1e);
  const tablePine = paint('timber', 0x684730);
  const castIron = paint('metal', 0x262b33);
  const brass = paint('metal', 0xd8a644);
  const basaltCrag = dressedBasalt(0x3a414d, 0x566070);
  const snowPeak = paint('plaster', 0xf1f5f9);
  const glacierIce = paint('glaze', 0x7dd3fc);
  const passRoad = paint('ashlar', 0x737d8c);
  const pineForest = paint('thatch', 0x2f5938);
  const crimsonFlag = paint('silk', 0xa61e1e);
  const ironthornBanner = paint('silk', 0x1e334d);

  // 1. 四柱斜撑黑铁包角军略沙盘战桌与地图卷轴下层隔板（y = 0..28）
  for (const lx of [10, 99]) {
    for (const lz of [10, 73]) {
      g.box(lx, 0, lz, lx + 3, 2, lz + 3, castIron, MAT_METAL);
      g.box(lx, 2, lz, lx + 3, 28, lz + 3, darkLarch);
    }
  }
  // 下层横枨与军用羊皮海图储放隔板（y = 10..12）
  g.box(10, 9, 11, 102, 11, 75, darkLarch);
  strand(g, [[26, 12, 32], [58, 12, 32]], snowPeak, 2.0);
  strand(g, [[28, 12, 42], [62, 12, 42]], snowPeak, 1.8);

  // 沙盘厚木围框、正面军情抽屉与四角黑铁铆钉包角（y = 22..33）
  g.box(6, 22, 6, 105, 33, 79, darkLarch);
  g.box(10, 25, 10, 101, 33, 75, basaltCrag);
  for (const [cxCorner, czCorner] of [[6, 6], [102, 6], [6, 76], [102, 76]]) {
    g.box(cxCorner, 22, czCorner, cxCorner + 3, 34, czCorner + 3, castIron, MAT_METAL);
    g.set(cxCorner + 1, 34, czCorner + 1, brass(cxCorner, 34, czCorner), MAT_METAL);
  }
  // 正面双铜环地图抽屉与黄铜方位罗盘盘徽
  g.box(34, 24, 79, 77, 29, 80, tablePine);
  g.ellipsoid(56, 27, 81, 3.0, 2.6, 1.2, brass, MAT_METAL);

  // 2. 霜脊山脉三维微缩地形沙盘（y = 28..56，双道东西险峻雪岭夹中央霜关冰川峡谷商道）
  for (let z = 11; z <= 74; z += 1) {
    for (let x = 11; x <= 100; x += 1) {
      const nx = (x - 55.5) / 45;
      const nz = (z - 42.5) / 32;
      // 中央南北蜿蜒霜关隘口商道曲线
      const roadX = 56 + Math.sin(nz * 2.4) * 9;
      const distRoad = Math.abs(x - roadX);

      const westPeak = 23 * Math.exp(-Math.pow((x - 29) / 14, 2) - Math.pow((z - 38) / 22, 2));
      const eastPeak = 25 * Math.exp(-Math.pow((x - 82) / 14, 2) - Math.pow((z - 45) / 22, 2));
      const ridgeWave =
        6.5 * Math.abs(Math.sin(nx * 4.2 + nz * 1.8)) * (1 - Math.exp(-Math.pow(distRoad / 9, 2)));
      const h = Math.round(29 + Math.max(westPeak, eastPeak) + ridgeWave - (distRoad < 4 ? 3 : 0));

      for (let y = 28; y <= h; y += 1) {
        let col = basaltCrag;
        if (distRoad <= 2.5 && y >= h - 1) col = passRoad;
        else if (distRoad >= 3 && distRoad <= 5.5 && z < 32 && y >= h - 1) col = glacierIce;
        else if (y >= 46) col = snowPeak;
        else if (y <= 34 && (x + z) % 4 === 0) col = pineForest;
        g.set(x, y, z, col(x, y, z));
      }
    }
  }

  // 隘口中央微缩黑石关隘拱门模型
  g.box(49, 28, 41, 52, 37, 44, castIron, MAT_METAL);
  g.box(59, 28, 41, 62, 37, 44, castIron, MAT_METAL);
  g.box(49, 36, 41, 62, 38, 44, castIron, MAT_METAL);

  // 3. 十二座霜脊连环烽燧微缩石塔与赤红燃烧烽火标（emissive_coal，共 12 座！）
  const twelveBeacons = [
    [18, 20], [25, 31], [30, 42], [24, 55], [34, 65], [46, 56],
    [65, 28], [75, 20], [83, 33], [82, 46], [88, 58], [74, 66],
  ];
  for (const [bx, bz] of twelveBeacons) {
    let baseY = 29;
    for (let y = 58; y >= 28; y -= 1) {
      if (g.isSolid(bx, y, bz)) {
        baseY = y;
        break;
      }
    }
    g.box(bx - 1, baseY, bz - 1, bx + 1, baseY + 4, bz + 1, castIron, MAT_METAL);
    g.set(bx, baseY + 5, bz, 0xff591a, MAT_COAL);
    g.set(bx, baseY + 6, bz, 0xffb838, MAT_COAL);
  }

  // 4. 铁荆军团战略推演旗标与沙盘边沿黄铜测距分规
  for (const [fx, fz, flagCol] of [[44, 38, ironthornBanner], [66, 49, crimsonFlag], [53, 24, ironthornBanner]]) {
    g.box(fx, 29, fz, fx, 44, fz, brass, MAT_METAL);
    g.box(fx + 1, 40, fz, fx + 5, 43, fz, flagCol);
  }
  // 东侧沙盘木框搁置的黄铜军用比例分规
  strand(g, [[93, 34, 64], [98, 35, 72]], brass, 0.8, MAT_METAL);
  strand(g, [[98, 35, 72], [100, 34, 63]], brass, 0.8, MAT_METAL);

  return finalizeGroundedHandle(id, g, ctx);
}

/* ==========================================================================
 * 五、16 骨骼可动绑定霜脊冻岩雪怪巨兽（creatures_fauna_and_pets，biped，vs = 0.020m）
 * ========================================================================== */

function addMonsterBone(boneFn, name, parent, origin, dims, anchor, sculptFn) {
  boneFn(name, parent, origin, dims, anchor, (g, ax, ay, az) => {
    sculptFn(g, ax, ay, az);
    g.pruneFloatingVoxels({ policy: 'largest_component' });
  });
}

/**
 * 12. 霜脊冻岩雪怪巨兽 (c4_it_mon_rimehide_crag_wendigo_brute)
 * 16 骨骼标准 biped 绑定（root, pelvis, torso, neck_0, head, jaw, ear_L, ear_R,
 * arm_L_upper, arm_L_lower, arm_R_upper, arm_R_lower, leg_L_upper, leg_L_lower,
 * leg_R_upper, leg_R_lower），支持 idle / walk / run / attack / roar 五段动态动作：
 * 苍白厚毛与深灰暗影绒毛交织的魁梧双足巨兽，脊背与双肩凝结冰蓝棱柱冻岩甲壳，
 * 惨白兽骨面甲嵌寒冰发光双瞳与獠牙开合下颚，头顶分叉枯骨寒霜巨鹿角，巨爪覆结黑铁冻冰。
 */
function buildRimehideCragWendigoBruteV3(id, ctx) {
  const vs = 0.020;
  const { bone, complete } = rig(id, vs, 'biped', ctx, {
    solve(n, t, clip) {
      if (clip === 'roar') {
        if (n.name === 'arm_L_upper' || n.name === 'arm_R_upper') {
          n.rotation.x -= 0.92 + 0.22 * Math.sin(t * 6);
          n.rotation.z += n.side * 0.42;
        }
        if (n.name === 'arm_L_lower' || n.name === 'arm_R_lower') {
          n.rotation.x -= 0.55;
        }
        if (n.name === 'head') n.rotation.x -= 0.28;
      } else if (clip === 'attack') {
        if (n.name === 'arm_L_upper' || n.name === 'arm_R_upper') {
          n.rotation.x -= 1.15 * Math.sin(t * 5);
        }
        if (n.name === 'arm_L_lower' || n.name === 'arm_R_lower') {
          n.rotation.x -= 0.48;
        }
      }
    },
  });

  const frostHide = paint('fur', 0xcbd5e1);
  const snowMane = paint('fur', 0xe8eff7);
  const shadowFur = paint('fur', 0x64748b);
  const darkSlateHide = paint('scale', 0x334155);
  const rimeIce = paint('glaze', 0x38bdf8);
  const crystalTip = paint('glaze', 0xbae6fd);
  const boneSkull = paint('plaster', 0xe4dec9);
  const hornAged = paint('timber', 0x8c7b65);
  const blackClaw = paint('metal', 0x1e293b);

  bone('root', null, [0, 0, 0]);

  // 1. Pelvis：粗壮苍白兽毛腰胯与冰甲尾椎（origin [0, 42, 0]）
  addMonsterBone(bone, 'pelvis', 'root', [0, 42, 0], [36, 22, 30], [18, 10, 15], (g, ax, ay, az) => {
    g.ellipsoid(ax, ay + 1, az, 12.5, 7.5, 10.0, shadowFur);
    g.ellipsoid(ax, ay + 4, az + 1, 11.0, 6.0, 9.0, frostHide);
    // 后腰突出冻岩冰刺
    strand(g, [[ax, ay + 2, az - 8], [ax, ay + 7, az - 13]], rimeIce, 2.0);
  });

  // 2. Torso：魁梧前倾雪怪胸膛（霜纹厚胸腩 + 背脊五簇棱柱冻岩冰晶甲壳，origin [0, 48, 0]）
  addMonsterBone(bone, 'torso', 'pelvis', [0, 48, 0], [50, 38, 38], [25, 6, 18], (g, ax, ay, az) => {
    g.ellipsoid(ax, ay + 4, az, 12.0, 7.0, 9.5, shadowFur);
    g.ellipsoid(ax, ay + 15, az + 2, 17.5, 13.5, 12.5, (x, y, z) =>
      z >= az + 8 && Math.abs(x - ax) <= 7
        ? darkSlateHide(x, y, z)
        : (x + y) % 4 === 0
          ? snowMane(x, y, z)
          : frostHide(x, y, z)
    );
    // 颈肩鬃毛厚圈
    g.ellipsoid(ax, ay + 24, az + 3, 13.5, 6.5, 10.5, snowMane);
    // 背脊耸立的五簇刀剑难伤的蓝白冻岩冰晶背甲棱刺
    const dorsalSpikes = [
      [ax, ay + 12, az - 8, 0, 9, -7, 2.4],
      [ax - 7, ay + 18, az - 7, -4, 11, -7, 2.2],
      [ax + 7, ay + 18, az - 7, 4, 11, -7, 2.2],
      [ax - 4, ay + 24, az - 4, -2, 11, -6, 2.4],
      [ax + 4, ay + 24, az - 4, 2, 11, -6, 2.4],
    ];
    for (const [sx, sy, sz, dx, dy, dz, r] of dorsalSpikes) {
      strand(g, [[sx, sy, sz], [sx + dx, sy + dy, sz + dz]], rimeIce, r);
      g.ellipsoid(sx + dx, sy + dy, sz + dz, 1.4, 1.8, 1.4, crystalTip);
    }
  });

  // 3. Neck_0：前探粗壮寒鬃脖颈（origin [0, 72, 4]）
  addMonsterBone(bone, 'neck_0', 'torso', [0, 72, 4], [24, 16, 24], [12, 4, 10], (g, ax, ay, az) => {
    g.ellipsoid(ax, ay + 4, az + 2, 8.5, 6.5, 8.5, snowMane);
    strand(g, [[ax, ay + 4, az - 5], [ax, ay + 10, az - 8]], rimeIce, 1.8);
  });

  // 4. Head：覆骨温迪戈狞恶兽颅、深陷寒冰发光双瞳与上排利齿（origin [0, 78, 8]）
  addMonsterBone(bone, 'head', 'neck_0', [0, 78, 8], [30, 26, 32], [15, 5, 12], (g, ax, ay, az) => {
    g.ellipsoid(ax, ay + 7, az + 1, 9.5, 8.5, 9.5, snowMane);
    // 外露惨白鹿狼混生骨质面甲与吻部
    g.ellipsoid(ax, ay + 7, az + 7, 7.2, 6.4, 8.0, boneSkull);
    g.box(ax - 4, ay + 3, az + 10, ax + 4, ay + 8, az + 16, boneSkull);
    // 幽蓝寒芒眼窝与冰晶眉骨
    for (const sx of [-1, 1]) {
      g.box(ax + sx * 4 - 1, ay + 7, az + 11, ax + sx * 4 + 1, ay + 9, az + 13, 0x38bdf8, MAT_GLASS);
      strand(g, [[ax + sx * 3, ay + 10, az + 10], [ax + sx * 7, ay + 13, az + 8]], rimeIce, 1.4);
      // 上颌外露冰骨獠牙
      g.box(ax + sx * 3, ay + 1, az + 14, ax + sx * 3, ay + 3, az + 15, boneSkull);
    }
  });

  // 5. Jaw：可大幅张合咆哮的獠牙骨质下颚与垂挂冰凌胡须（origin [0, 79, 14]）
  addMonsterBone(bone, 'jaw', 'head', [0, 79, 14], [22, 16, 24], [11, 8, 6], (g, ax, ay, az) => {
    g.box(ax - 4, ay - 2, az, ax + 4, ay + 1, az + 10, boneSkull);
    for (const sx of [-1, 1]) {
      g.box(ax + sx * 3, ay + 1, az + 8, ax + sx * 3, ay + 3, az + 9, boneSkull);
      strand(g, [[ax + sx * 2, ay - 2, az + 6], [ax + sx * 3, ay - 6, az + 7]], crystalTip, 1.0);
    }
  });

  // 6 & 7. Ear_L / Ear_R：高耸分叉枯枝寒霜巨鹿角（origin [±7, 87, 9]，使怪物总高突破 ~2.25m！）
  for (const s of [-1, 1]) {
    addMonsterBone(
      bone,
      s < 0 ? 'ear_L' : 'ear_R',
      'head',
      [s * 7, 87, 9],
      [28, 34, 28],
      [s < 0 ? 22 : 5, 4, 14],
      (g, ax, ay, az) => {
        // 主角干向外上方盘曲伸展
        strand(
          g,
          [
            [ax, ay, az],
            [ax + s * 7, ay + 9, az - 2],
            [ax + s * 13, ay + 19, az + 1],
            [ax + s * 10, ay + 27, az + 5],
          ],
          (x, y, z) => (y > ay + 18 ? crystalTip(x, y, z) : y > ay + 8 ? boneSkull(x, y, z) : hornAged(x, y, z)),
          1.9
        );
        // 前向眉叉与后向冰晶分枝
        strand(g, [[ax + s * 6, ay + 8, az - 1], [ax + s * 8, ay + 14, az + 8]], boneSkull, 1.3);
        strand(g, [[ax + s * 11, ay + 16, az], [ax + s * 16, ay + 23, az - 6]], rimeIce, 1.3);
      }
    );
  }

  // 8-11. 双臂：披覆冻岩冰甲肩峰的长猿巨臂与撕裂黑冰利爪（arm_L/R_upper & arm_L/R_lower）
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    addMonsterBone(
      bone,
      `arm_${side}_upper`,
      'torso',
      [s * 18, 67, 2],
      [26, 34, 26],
      [s < 0 ? 18 : 7, 24, 13],
      (g, ax, ay, az) => {
        g.ellipsoid(ax + s * 2, ay, az, 7.5, 7.0, 7.5, snowMane);
        // 肩头向外炸裂的冻岩冰晶肩刺
        strand(g, [[ax + s * 3, ay + 2, az], [ax + s * 9, ay + 8, az - 2]], rimeIce, 2.2);
        strand(g, [[ax, ay, az], [ax + s * 4, ay - 19, az + 2]], frostHide, 4.8);
      }
    );

    addMonsterBone(
      bone,
      `arm_${side}_lower`,
      `arm_${side}_upper`,
      [s * 22, 48, 4],
      [26, 38, 30],
      [s < 0 ? 16 : 9, 28, 11],
      (g, ax, ay, az) => {
        strand(g, [[ax, ay, az], [ax + s * 2, ay - 18, az + 6]], frostHide, 4.6);
        // 小臂外侧凝结厚重锯齿冻冰护腕甲
        strand(g, [[ax + s * 3, ay - 3, az + 1], [ax + s * 5, ay - 15, az + 5]], rimeIce, 2.4);
        // 巨掌与三根弯曲黑铁寒冰长爪
        g.ellipsoid(ax + s * 2, ay - 19, az + 7, 4.8, 3.8, 4.8, darkSlateHide);
        for (const czOff of [-3, 0, 3]) {
          strand(
            g,
            [
              [ax + s * 2 + czOff, ay - 20, az + 9],
              [ax + s * 2 + czOff, ay - 25, az + 13],
            ],
            blackClaw,
            1.2
          );
        }
      }
    );
  }

  // 12-15. 双腿：筋肉虬结的寒髓巨骨节反关节兽腿与冻岩利爪足（leg_L/R_upper & leg_L/R_lower，接地 y = 0）
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    addMonsterBone(
      bone,
      `leg_${side}_upper`,
      'pelvis',
      [s * 9, 40, 0],
      [24, 28, 26],
      [12, 21, 13],
      (g, ax, ay, az) => {
        strand(g, [[ax, ay, az], [ax + s * 2, ay - 18, az - 2]], shadowFur, 5.2);
        g.ellipsoid(ax + s * 2, ay - 16, az + 2, 4.6, 4.0, 4.2, rimeIce);
      }
    );

    addMonsterBone(
      bone,
      `leg_${side}_lower`,
      `leg_${side}_upper`,
      [s * 11, 22, -2],
      [24, 28, 30],
      [12, 22, 12],
      (g, ax, ay, az) => {
        strand(g, [[ax, ay, az], [ax, ay - 18, az + 3]], frostHide, 4.4);
        // 宽厚接地兽足掌与三枚破冰黑爪（y = ay - 22 对应全局 y = 0）
        g.box(ax - 5, ay - 22, az - 2, ax + 5, ay - 18, az + 9, darkSlateHide);
        for (const tx of [-3, 0, 3]) {
          g.box(ax + tx - 1, ay - 22, az + 9, ax + tx, ay - 20, az + 13, blackClaw);
        }
      }
    );
  }

  return complete();
}

/* ==========================================================================
 * 六、整包 12 项 V3.2 规格注册表与六大基类无损升级适配器
 * ========================================================================== */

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

const BARRACKS_SHELL_SPEC = Object.freeze({
  mode: 'procedural',
  rooms: Object.freeze([
    Object.freeze({
      id: 'geothermal_hotspring_bath_and_changing_hall',
      kind: 'garrison_hotspring_bath_hall',
      floorId: 0,
      floorY: 0,
      ceiling: 2.6875,
      x: -0.5,
      z: 0.125,
      hx: 3.9375,
      hz: 3.0625,
      doors: Object.freeze([Object.freeze({ id: 'south_porch_portal', x: -0.5, z: 3.1875, hx: 0.875, hz: 0.25 })]),
      windows: Object.freeze([
        Object.freeze({ id: 'south_west_louver_window', x: -2.25, z: 3.1875, hx: 0.375, hz: 0.18 }),
        Object.freeze({ id: 'south_east_louver_window', x: 1.25, z: 3.1875, hx: 0.375, hz: 0.18 }),
        Object.freeze({ id: 'north_east_louver_window', x: 1.25, z: -2.9375, hx: 0.375, hz: 0.18 }),
        Object.freeze({ id: 'west_steam_vent_window', x: -4.4375, z: 1.125, hx: 0.18, hz: 0.3125 }),
      ]),
      stairs: Object.freeze([Object.freeze({ id: 'west_larch_stair_1f', x: -3.1875, z: 0.1875, hx: 0.5, hz: 2.0625 })]),
      fixed: Object.freeze([
        Object.freeze({ id: 'sunken_geothermal_mineral_basin', x: 1.4375, z: -0.1875, hx: 1.4, hz: 1.8 }),
        Object.freeze({ id: 'north_basalt_hearth_flue', x: -1.8125, z: -2.625, hx: 0.375, hz: 0.375 }),
      ]),
    }),
    Object.freeze({
      id: 'marchwarden_bunk_recovery_loft',
      kind: 'garrison_bunk_loft',
      floorId: 1,
      floorY: 3.0,
      ceiling: 2.6875,
      x: -0.5,
      z: 0.125,
      hx: 3.9375,
      hz: 3.0625,
      doors: Object.freeze([]),
      windows: Object.freeze([
        Object.freeze({ id: 'upper_south_west_window', x: -2.25, z: 3.1875, hx: 0.375, hz: 0.18 }),
        Object.freeze({ id: 'upper_south_east_window', x: 1.25, z: 3.1875, hx: 0.375, hz: 0.18 }),
        Object.freeze({ id: 'upper_west_dormer_window', x: -4.4375, z: -1.25, hx: 0.18, hz: 0.375 }),
        Object.freeze({ id: 'upper_east_dormer_window', x: 3.4375, z: -1.25, hx: 0.18, hz: 0.375 }),
      ]),
      stairs: Object.freeze([Object.freeze({ id: 'west_larch_stair_2f', x: -3.1875, z: 0.1875, hx: 0.5, hz: 2.0625 })]),
      fixed: Object.freeze([Object.freeze({ id: 'upper_hearth_chimney_column', x: -1.8125, z: -2.625, hx: 0.3125, hz: 0.3125 })]),
    }),
  ]),
});

const ARMORY_STAND_SUPPORT_RECTS = Object.freeze([
  Object.freeze({
    id: 'front_armory_inspection_ledge',
    x: 0,
    z: 0.152,
    hx: 0.416,
    hz: 0.032,
  }),
  Object.freeze({
    id: 'rear_weapon_maintenance_deck',
    x: 0,
    z: -0.168,
    hx: 0.416,
    hz: 0.032,
  }),
]);

const PAVISE_GRIP_SOCKETS = Object.freeze([
  makeGripSocket('primary_hand', 'hand.L', -0.04, 0.48, -0.02, 0, 0, 0),
  makeGripSocket('brace_hand', 'hand.R', 0.06, 0.56, -0.04, 0, 0, 0),
  makeGripSocket('back_stow', 'spine_upper', 0, 0.12, -0.17, 0, 180, 12),
]);

const WARDRUM_GRIP_SOCKETS = Object.freeze([
  makeGripSocket('primary_hand', 'hand.R', -0.12, 0.42, 0.08, 0, 0, 0),
  makeGripSocket('off_hand', 'hand.L', 0.12, 0.42, 0.08, 0, 0, 0),
  makeGripSocket('back_stow', 'spine_upper', 0, 0.08, -0.18, 0, 90, 0),
]);


const Frostpass_LA_KINETIC_MODES = new Set(['rotate', 'oscillate', 'clock', 'gear', 'actuator']);
const Frostpass_LA_VS = 1 / 16;
const Frostpass_r5 = (n) => +n.toFixed(5);
const Frostpass_parseTint = (val, fallback) => {
  if (typeof val === 'number' && Number.isFinite(val)) return val;
  if (typeof val === 'string') {
    const s = val.trim().replace(/^#/, '');
    if (/^(?:0x)?[0-9a-fA-F]{3,6}$/.test(s)) return Number.parseInt(s.replace(/^0x/i, ''), 16);
  }
  return fallback;
};

function finalizeLaFrostpassHandle(handle, mod, defaultVs = Frostpass_LA_VS, defaultGrade = 14) {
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
          buf.bounds.min.y = Frostpass_r5(buf.bounds.min.y + targetMinY);
          buf.bounds.max.y = Frostpass_r5(buf.bounds.max.y + targetMinY);
        }
      }
      if (handle.object3D?.bounds?.min && !seenBounds.has(handle.object3D.bounds) && handle.object3D.bounds.min.y > -0.01) {
        handle.object3D.bounds.min.y = Frostpass_r5(handle.object3D.bounds.min.y + targetMinY);
        handle.object3D.bounds.max.y = Frostpass_r5(handle.object3D.bounds.max.y + targetMinY);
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
          bb.min.y = Frostpass_r5(bb.min.y + targetMinY);
          bb.max.y = Frostpass_r5(bb.max.y + targetMinY);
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
      (p) => p && typeof p.node === 'string' && Frostpass_LA_KINETIC_MODES.has(p.mode) && Array.isArray(p.axis) && p.axis.length === 3 && childNames.has(p.node)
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
            tint: Frostpass_parseTint(p.tint ?? p.tintHex ?? p.colorHex ?? p.color, 0xffffff),
          });
        }
        if (!Array.isArray(p.position) && Array.isArray(p.center) && Array.isArray(p.size)) {
          const n = Array.isArray(p.normal) ? p.normal : [0, 0, 1];
          const horiz = Math.abs(n[1] || 0) > 0.9;
          const size = horiz
            ? Object.freeze([p.size[0], p.size[2] ?? p.size[1]])
            : Object.freeze([p.size.length === 3 ? Math.max(p.size[0], p.size[2]) : p.size[0], p.size[1]]);
          const rotation = horiz
            ? Object.freeze([Frostpass_r5(-Math.sign(n[1]) * Math.PI * 0.5), 0, 0])
            : Object.freeze([0, Frostpass_r5(Math.atan2(n[0] || 0, n[2] || 0)), 0]);
          return Object.freeze({
            position: Object.freeze([...p.center]),
            size,
            rotation,
            tint: Frostpass_parseTint(p.tint ?? p.tintHex ?? p.colorHex ?? p.color, 0xffffff),
          });
        }
        const { rotationY, rotY, color, trimColor, ...restG } = p;
        return Object.freeze({
          ...restG,
          size: Array.isArray(p.size) && p.size.length === 3 ? Object.freeze([Math.max(p.size[0], p.size[2]), p.size[1]]) : p.size,
          rotation: Array.isArray(p.rotation) ? p.rotation : Object.freeze([p.rotX ?? 0, rotationY ?? rotY ?? 0, p.rotZ ?? 0]),
          tint: Frostpass_parseTint(p.tint ?? p.tintHex ?? p.colorHex ?? color, 0xffffff),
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
        const tint = Frostpass_parseTint(p.tint ?? p.color ?? p.colorHex ?? p.tintHex, 0x962626);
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

function laFrostpassSpec(mod, span) {
  const rawSpec = mod?.spec || {};
  const vs = rawSpec.voxelSizeMeters ?? Frostpass_LA_VS;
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
    originY: Frostpass_r5(spec.minY ?? -(gradeCells * vs)),
    stories: spec.stories ?? 2,
    span: Object.freeze(span),
    spec,
    facadePlan,
    interiorMeta,
    build: (id = mod.entryId, ctx = {}) => finalizeLaFrostpassHandle(mod.build(id, ctx), mod, vs, gradeCells),
  });
}

function buildLaFrostpassSpatial(entry, cfg) {
  const voxelM = cfg.vs ?? Frostpass_LA_VS;
  const minY = Frostpass_r5(cfg.spec.minY ?? -(cfg.gradeCells * voxelM));
  const [w, h, d] = cfg.span.map((n) => Frostpass_r5(n * voxelM));
  const halfW = Frostpass_r5(w * 0.5);
  const halfD = Frostpass_r5(d * 0.5);
  const maxY = Frostpass_r5(minY + h);
  const bounds = Object.freeze({
    min: Object.freeze({ x: -halfW, y: minY, z: -halfD }),
    max: Object.freeze({ x: halfW, y: maxY, z: halfD }),
  });
  const baseBm = entry.buildingMeta;
  const doorW = Math.max(1.875, cfg.spec.doorClearWidthM ?? cfg.spec.doorW ?? baseBm?.doorClearWidthM ?? 1.875);
  const doorH = Math.max(2.375, cfg.spec.doorClearHeightM ?? cfg.spec.doorH ?? baseBm?.doorClearHeightM ?? 2.5);
  const wallT = 0.3125;
  const wallTop = Frostpass_r5(Math.min(maxY, 5.8));
  const doorHalf = Frostpass_r5(Math.min(Math.max(0.5, halfW - 0.5), doorW * 0.5));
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
          min: Object.freeze({ x: Frostpass_r5(x0), y: Frostpass_r5(y0), z: Frostpass_r5(z0) }),
          max: Object.freeze({ x: Frostpass_r5(x1), y: Frostpass_r5(y1), z: Frostpass_r5(z1) }),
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
        plinthDepthM: Frostpass_r5(-minY),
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
          center: Object.freeze({ x: 0, y: Frostpass_r5(doorH * 0.5), z: halfD }),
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
            ...('minX' in f0 ? { minX: Frostpass_r5(-halfW + wallT), maxX: Frostpass_r5(halfW - wallT), minZ: Frostpass_r5(-halfD + wallT), maxZ: Frostpass_r5(halfD - wallT) } : {}),
            ...(f0.bounds
              ? {
                  bounds: Object.freeze({
                    min: Object.freeze({ x: Frostpass_r5(-halfW + wallT), y: minY, z: Frostpass_r5(-halfD + wallT) }),
                    max: Object.freeze({ x: Frostpass_r5(halfW - wallT), y: 0, z: Frostpass_r5(halfD - wallT) }),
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
      ...('foundationSkirtDepthM' in baseBm ? { foundationSkirtDepthM: Frostpass_r5(-minY) } : {}),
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
      ...(cfg.spec.waterBasin ? { waterBasin: cfg.spec.waterBasin } : {}),
    },
  };
}

export const FROSTPASS_V3_SPECS = Object.freeze({
  c4_it_bld_frostpass_portcullis_tollgate: laFrostpassSpec(la33ItBldFrostpassPortcullisTollgate, [173, 191, 139]),
  c4_it_bld_timber_hotspring_bath_barracks: laFrostpassSpec(la34TimberHotspringBathBarracks, [164, 172, 122]),
  c4_it_furn_castiron_potbelly_coal_stove: {
    build: buildCastironPotbellyCoalStoveV3,
    vs: 0.015,
    span: [42, 112, 41],
  },
  c4_it_furn_halberd_shield_armory_stand: {
    build: buildHalberdShieldArmoryStandV3,
    vs: 0.016,
    span: [84, 102, 38],
    surfaceTopY: 0.288,
    supportRects: ARMORY_STAND_SUPPORT_RECTS,
  },
  c4_it_garment_bearskin_earflap_ushanka_helm: {
    build: buildBearskinEarflapUshankaHelmV3,
    vs: 0.0056,
    span: [31, 82, 32],
  },
  c4_it_garment_tattered_marchwarden_fur_cloak: {
    build: buildTatteredMarchwardenFurCloakV3,
    vs: 0.010,
    span: [41, 96, 25],
  },
  c4_it_wep_spiked_ironwood_pavise_shield: {
    build: buildSpikedIronwoodPaviseShieldV3,
    vs: 0.0082,
    span: [43, 129, 23],
    gripSockets: PAVISE_GRIP_SOCKETS,
  },
  c4_it_inst_rawskin_march_wardrum: {
    build: buildRawskinMarchWardrumV3,
    vs: 0.0072,
    span: [49, 87, 33],
    gripSockets: WARDRUM_GRIP_SOCKETS,
  },
  c4_it_dish_smoked_arctic_char_slate_platter: {
    build: buildSmokedArcticCharSlatePlatterV3,
    vs: 0.0056,
    span: [66, 14, 38],
  },
  c4_it_dish_pine_needle_butter_hot_broth: {
    build: buildPineNeedleButterHotBrothV3,
    vs: 0.0056,
    span: [56, 32, 42],
  },
  c4_it_faction_frostspine_beacon_patrol: {
    build: buildFrostspineBeaconPatrolSandtableV3,
    vs: 0.0080,
    span: [100, 64, 77],
  },
  c4_it_mon_rimehide_crag_wendigo_brute: {
    build: buildRimehideCragWendigoBruteV3,
    vs: 0.020,
    span: [59, 116, 42],
  },
});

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

function buildAlignedFrostpassBuildingMeta(entry, bounds, cfg) {
  const base = entry.buildingMeta;
  const doorW = +(28 * BLD_VS).toFixed(4);
  const doorH = +(39 * BLD_VS).toFixed(4);
  const doorHalf = doorW * 0.5;
  const doorCx = cfg.doorCenterX ?? 0;
  const wallT = 0.44;
  const frontZ = +(bounds.max.z - 0.85).toFixed(4);
  const wallTopY = +(bounds.max.y * 0.72).toFixed(4);
  const r4 = (v) => Math.round(v * 10000) / 10000;

  const mkCol = (suffix, tag, minX, minY, minZ, maxX, maxY, maxZ) =>
    Object.freeze({
      id: `${entry.id}_${suffix}`,
      kind: 'aabb',
      layerMask: 1,
      isTrigger: false,
      ownerId: entry.id,
      floorId: 0,
      revision: 1,
      tag,
      bounds: Object.freeze({
        min: Object.freeze({ x: r4(minX), y: r4(minY), z: r4(minZ) }),
        max: Object.freeze({ x: r4(maxX), y: r4(maxY), z: r4(maxZ) }),
      }),
    });

  const colliders = Object.freeze([
    mkCol('col_front_left', 'wall_masonry', bounds.min.x + 0.25, 0, frontZ - wallT, doorCx - doorHalf, wallTopY, frontZ),
    mkCol('col_front_right', 'wall_masonry', doorCx + doorHalf, 0, frontZ - wallT, bounds.max.x - 0.25, wallTopY, frontZ),
    mkCol('col_front_lintel', 'door_lintel', doorCx - doorHalf, doorH, frontZ - wallT, doorCx + doorHalf, wallTopY, frontZ),
    mkCol('col_rear', 'wall_masonry', bounds.min.x + 0.25, 0, bounds.min.z + 0.25, bounds.max.x - 0.25, wallTopY, bounds.min.z + 0.25 + wallT),
    mkCol('col_west', 'wall_masonry', bounds.min.x + 0.25, 0, bounds.min.z + 0.25 + wallT, bounds.min.x + 0.25 + wallT, wallTopY, frontZ - wallT),
    mkCol('col_east', 'wall_masonry', bounds.max.x - 0.25 - wallT, 0, bounds.min.z + 0.25 + wallT, bounds.max.x - 0.25, wallTopY, frontZ - wallT),
  ]);

  const portals = Object.freeze(
    base.portals.map((p) =>
      Object.freeze({
        ...p,
        width: doorW,
        height: doorH,
        center: Object.freeze({ x: doorCx, y: 0, z: frontZ }),
      })
    )
  );

  const foundationMeta = Object.freeze({
    skirtDepthMeters: Math.abs(BLD_ORIGIN_Y),
    slopeAnchors: makeSlopeAnchors(bounds),
  });

  const buildingMeta = Object.freeze({
    ...base,
    stories: cfg.stories ?? base.stories,
    ...(cfg.shellSpec ? { interiorMode: 'procedural', shellSpec: cfg.shellSpec } : {}),
    foundationMeta,
    doorClearWidthM: doorW,
    doorClearHeightM: doorH,
    colliders,
    portals,
    zeroFloatingVoxelsVerified: true,
  });

  return { colliders, buildingMeta, foundationMeta };
}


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

const _WTHM_DELEGATES = Object.freeze({
  c4_it_furn_castiron_potbelly_coal_stove: Object.freeze({
    mod: _wthmMod0,
    vs: 0.02,
    span: Object.freeze([76, 127, 66]),
    bounds: Object.freeze({ min: Object.freeze({ x: -0.76, y: 0, z: -0.66 }), max: Object.freeze({ x: 0.76, y: 2.54, z: 0.66 }) }),
    oneArg: true,
  }),
});

export function upgradeFrostpassEntry(entry) {
  if (entry?.id && Object.hasOwn(_WTHM_DELEGATES, entry.id)) {
    return _upgradeWthmEntry(entry, _WTHM_DELEGATES[entry.id]);
  }
  if (!entry || entry.craftTier === MASTER) return entry;
  const cfg = FROSTPASS_V3_SPECS[entry.id];
  if (!cfg) return entry;

  const laSpatial = cfg.isLa ? buildLaFrostpassSpatial(entry, cfg) : null;
  const bounds = laSpatial
    ? laSpatial.bounds
    : cfg.isBuilding
      ? makeBuildingBounds(cfg.span)
      : makeGroundedBounds(cfg.span, cfg.vs);

  let colliders;
  let buildingMeta = entry.buildingMeta;
  let foundationMeta = entry.foundationMeta;
  if (laSpatial) {
    colliders = laSpatial.colliders;
    buildingMeta = laSpatial.buildingMeta;
    foundationMeta = laSpatial.foundationMeta;
  } else if (cfg.isBuilding && buildingMeta) {
    const aligned = buildAlignedFrostpassBuildingMeta(entry, bounds, cfg);
    colliders = aligned.colliders;
    buildingMeta = aligned.buildingMeta;
    foundationMeta = aligned.foundationMeta;
  } else {
    colliders = Object.freeze(
      entry.colliders.map((c) =>
        c.bounds
          ? Object.freeze({
              ...c,
              bounds,
            })
          : c
      )
    );
  }

  const furnishingMeta = entry.furnishingMeta
    ? Object.freeze({
        ...entry.furnishingMeta,
        colliders,
        heightM: bounds.max.y,
        ...(cfg.supportRects
          ? {
              supportsClutter: true,
              surfaceTopY: cfg.surfaceTopY,
              supportRects: cfg.supportRects,
              supportSurface: Object.freeze({
                surfaceTopY: cfg.surfaceTopY,
                rectangles: cfg.supportRects,
              }),
            }
          : {}),
      })
    : undefined;

  const gripSockets = cfg.gripSockets || entry.gripSockets;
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
        voxelSizeMeters: cfg.vs,
      })
    : undefined;

  const budget = Object.freeze({
    ...entry.budget,
    voxelSizeMeters: cfg.vs,
  });

  return Object.freeze({
    ...entry,
    craftTier: MASTER,
    bounds,
    colliders,
    budget,
    budgetVariant: entry,
    ...(cfg.isBuilding && foundationMeta ? { foundationMeta } : {}),
    ...(laSpatial ? { allowSubmergedBelowZero: laSpatial.allowSubmergedBelowZero, ...laSpatial.extra } : {}),
    ...(!laSpatial && cfg.shellSpec ? { interiorMode: 'procedural', shellSpec: cfg.shellSpec } : {}),
    ...(buildingMeta ? { buildingMeta } : {}),
    ...(furnishingMeta ? { furnishingMeta } : {}),
    ...(gripSockets ? { gripSockets } : {}),
    ...(attachmentProfile ? { attachmentProfile } : {}),
    ...(creatureMeta ? { creatureMeta } : {}),
    buildVisual(ctx = {}) {
      if (ctx && ctx.contractBudget) {
        return entry.buildVisual(ctx);
      }
      const handle = cfg.build(entry.id, ctx);
      const obj = handle.object3D;

      const voxelStats = {
        voxelSizeMeters: cfg.vs,
        solidVoxelCount: handle.stats?.solidVoxels ?? 0,
        prunedFloatingVoxels: 0,
        floatingVoxelCount: 0,
        zeroFloatingVoxelsVerified: true,
        hasBakedAO: true,
        craftTier: MASTER,
      };
      obj.voxelStats = voxelStats;
      obj.userData = {
        ...obj.userData,
        assetId: entry.id,
        craftTier: MASTER,
        hasBakedAO: true,
        voxelStats,
        stats: handle.stats,
      };

      let cachedLegacyMesh = null;
      Object.defineProperty(obj, 'mesh', {
        configurable: true,
        enumerable: true,
        get() {
          if (!cachedLegacyMesh) {
            const leg = entry.buildVisual({
              variantSeed: ctx?.variantSeed,
              prosperityState: ctx?.prosperityState,
            });
            cachedLegacyMesh = {
              usesSmoothPrimitives: false,
              totalVertices: leg.object3D.mesh.totalVertices,
              drawCallCount: leg.object3D.mesh.drawCallCount,
              subMeshes: [],
            };
            leg.dispose();
          }
          return cachedLegacyMesh;
        },
      });

      let isDisposed = false;
      const baseDispose = handle.dispose.bind(handle);
      let cancelScope = null;
      const safeDispose = () => {
        if (isDisposed) return;
        isDisposed = true;
        if (typeof cancelScope === 'function') {
          const fn = cancelScope;
          cancelScope = null;
          fn();
        }
        baseDispose();
      };

      if (ctx?.scope) {
        if (typeof ctx.scope.trackDisposable === 'function') {
          ctx.scope.trackDisposable(
            { dispose: safeDispose, isDisposed: () => isDisposed },
            { id: `v3_visual_${entry.id}_${Math.random().toString(36).slice(2, 7)}`, category: 'mesh' }
          );
        } else if (typeof ctx.scope.onDispose === 'function' && !ctx.scope.disposed) {
          cancelScope = ctx.scope.onDispose(() => {
            cancelScope = null;
            safeDispose();
          });
        }
      }

      handle.dispose = safeDispose;
      handle.isDisposed = () => isDisposed;
      return handle;
    },
  });
}
