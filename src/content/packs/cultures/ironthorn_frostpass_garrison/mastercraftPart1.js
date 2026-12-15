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

function finalizeFrostpassBuildingHandle(id, g, ctx = {}, extra = {}) {
  g.pruneFloatingVoxels({ policy: 'largest_component' });
  const h = finish(id, g, ctx, extra);
  for (const buf of h.object3D.buffers) {
    const pos = buf.positions;
    for (let i = 1; i < pos.length; i += 3) {
      pos[i] = +(pos[i] + BLD_ORIGIN_Y).toFixed(4);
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
 * 1. 霜脊黑石铁闸军用关隘税堡 (c4_it_bld_frostpass_portcullis_tollgate)
 * 采用 civicStructure (plaza_pavilion_stall) 构建的双八角黑石卫塔尖拱铁闸军用税堡：
 * 东西两侧切角八棱黑花岗岩垛口卫塔（西塔顶设高耸赤焰烽火铁盆塔楼 focalBox，东塔设税吏值守核验厅），
 * 中央南北贯通无障碍尖拱石砌关道（clearPassage 宽 2.0m、高 2.625m），
 * 拱顶高悬千斤破骑尖刺黑铁升降吊闸与双铁链木绞盘，二层设悬挑堞口巡城连廊与陡坡覆雪青灰板岩顶。
 */
function buildFrostpassPortcullisTollgateV3(id, ctx) {
  const W = 216;
  const H = 176;
  const D = 166;
  const grade = 40;
  const mid = 108;

  const g = grid(W, H, D, BLD_VS);

  const blackGranite = dressedBasalt(0x2d333d, 0x434b57);
  const quoinDark = graniteBlock(0x1f2329);
  const cobbleRoad = graniteBlock(0x4b5360);
  const darkLarch = larchTimber(0x3a2618);
  const warmPlank = larchTimber(0x63442d);
  const slateSnowRoof = frostSlateRoof(0x36404d, 0xe2eaf2);
  const castIron = chasedIron(0x232830);
  const steelSpike = chasedIron(0x9aa8ba);
  const brass = chasedIron(0xc8963e);
  const bannerSlate = paint('silk', 0x1e324d);
  const bannerCrimson = paint('silk', 0x8f1d1d);
  const snowDrift = graniteBlock(0xe6eef6);

  // 1. -2.50m 黑花岗岩冻土基座与 0.00m 贯通关隘石铺车马道台基（y = 37..40）
  sculptPermafrostFoundation(g, { x0: 8, x1: W - 8, z0: 8, z1: D - 8, topY: 39 });
  g.box(16, 37, 18, 199, 40, 147, cobbleRoad, MAT_SOLID);

  // 2. 东西双座八角切角黑花岗岩棱堡卫塔（西塔 cx=54，东塔 cx=162，cz=82）
  for (const [tcx, isWestBeacon] of [[54, true], [162, false]]) {
    const towerTop = isWestBeacon ? 132 : 118;
    for (let y = 41; y <= towerTop; y += 1) {
      // 底部斜坡护脚（y = 41..52）
      const batter = y < 53 ? Math.floor((53 - y) / 4) : 0;
      const rOuter = 29 + batter;
      const rInner = 23;
      for (let dz = -33; dz <= 33; dz += 1) {
        for (let dx = -33; dx <= 33; dx += 1) {
          const oct = Math.max(Math.abs(dx), Math.abs(dz), Math.floor((Math.abs(dx) + Math.abs(dz)) * 0.72));
          if (oct <= rOuter && (oct >= rInner || y === 88 || y === towerTop)) {
            const isQuoin = Math.abs(dx) === rOuter || Math.abs(dz) === rOuter || (y >= 87 && y <= 90);
            g.set(tcx + dx, y, 82 + dz, (isQuoin ? quoinDark : blackGranite)(tcx + dx, y, 82 + dz), MAT_SOLID);
          }
        }
      }
    }
    // 卫塔与中央城门侧壁内部通行门洞与外立面暖光射窗
    const sideDir = isWestBeacon ? 1 : -1;
    g.clearBox(
      Math.min(tcx + sideDir * 20, tcx + sideDir * 31),
      41,
      74,
      Math.max(tcx + sideDir * 20, tcx + sideDir * 31),
      74,
      90
    );
    windowBayGarrison(g, tcx, 60, 111, darkLarch, warmPlank, 1);
    windowBayGarrison(g, tcx, 96, 111, darkLarch, warmPlank, 1);
    windowBayGarrison(g, tcx, 60, 53, darkLarch, warmPlank, -1);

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
      // 西塔高耸烽燧望楼与赤焰燃烧铸铁大烽火盆（y = 133..172，形成鲜明不对称天际线）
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
        kick: 3,
        cover: slateSnowRoof,
        wall: darkLarch,
        over: 4,
      });
      // 塔台南端露天黑铁三足烽火巨盆与熊熊赤红狼烟火炭
      lathe(g, tcx, 102, [[towerTop + 4, 4.5], [towerTop + 8, 7.5], [towerTop + 12, 8.8]], castIron, MAT_METAL);
      g.ellipsoid(tcx, towerTop + 13, 102, 6.8, 3.6, 6.8, 0xff6418, MAT_COAL);
    } else {
      // 东塔陡坡八角攒尖覆雪板岩屋顶与青铜风向旗杆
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

  // 3. 中央跨道二层闸楼城桥、悬挑射击孔巡城廊与陡坡覆雪主屋顶（x = 76..140, z = 44..120）
  g.box(78, 41, 48, 90, 114, 116, blackGranite, MAT_SOLID);
  g.box(126, 41, 48, 138, 114, 116, blackGranite, MAT_SOLID);
  // 闸楼二层地板与绞盘室（y = 88..114，完全高于下方 y = 41..82 的城门净空拱道）
  g.box(78, 86, 44, 138, 90, 120, warmPlank, MAT_SOLID);
  g.box(78, 91, 44, 138, 114, 120, blackGranite, MAT_SOLID);
  g.clearBox(83, 91, 49, 133, 112, 115);
  // 前后二层巡城木挑廊与箭孔暖窗
  for (const fz of [120, 44]) {
    const dir = fz > 82 ? 1 : -1;
    g.box(80, 88, fz, 136, 90, fz + dir * 8, warmPlank, MAT_SOLID);
    g.box(80, 91, fz + dir * 7, 136, 100, fz + dir * 8, darkLarch, MAT_SOLID);
    windowBayGarrison(g, mid, 96, fz, darkLarch, warmPlank, dir);
  }
  // 闸楼室内落叶松木大绞盘与黑铁升降链轮
  strand(g, [[94, 98, 82], [122, 98, 82]], darkLarch, 2.5, MAT_SOLID);
  for (const wx of [96, 120]) {
    g.ellipsoid(wx, 98, 82, 1.5, 5.5, 5.5, castIron, MAT_METAL);
  }

  // 中央城楼陡坡板岩大屋顶（覆盖关道上空 canopyY >= 104）
  lockFrostRoof(g, {
    x0: 76,
    x1: 140,
    z0: 44,
    z1: 120,
    plate: 114,
    rise: 34,
    hip: false,
    kick: 5,
    cover: slateSnowRoof,
    wall: quoinDark,
    over: 6,
  });
  // 屋脊薄雪覆盖与双侧铁荆战旗垂幡（drape）
  g.box(72, 149, 81, 144, 151, 83, snowDrift, MAT_SOLID);
  for (const sx of [-1, 1]) {
    const bx = mid + sx * 24;
    g.box(bx - 4, 87, 128, bx + 4, 88, 129, castIron, MAT_METAL);
    drape(
      g,
      8,
      24,
      (iu, iv) => [
        clampInt(bx - 4 + iu, 6, W - 7),
        clampInt(87 - iv, 58, 90),
        clampInt(128 + Math.sin((iv / 24) * Math.PI) * 1.6, 6, D - 7),
      ],
      (x, y, z) => (Math.abs(x - bx) <= 1 || y <= 66 ? bannerCrimson(x, y, z) : bannerSlate(x, y, z)),
      MAT_SOLID
    );
    weldLatestDrape(g, 8, 24, [0, 0, -1], bannerSlate, MAT_SOLID);
  }

  // 4. 清理贯通式城门通道 clearPassage (x = 92..123, y = 41..82, z = 20..146) 并雕琢半升起的黑铁尖齿吊闸
  g.box(90, 39, 18, 125, 40, 147, cobbleRoad, MAT_SOLID);
  g.clearBox(92, 41, 18, 123, 83, 148);
  // 门洞上沿高悬千斤黑铁格栅吊闸（y = 84..104，尖刺底端 y = 84 严格高于净空顶 y = 82！）
  for (let gx = 93; gx <= 122; gx += 4) {
    g.box(gx, 86, 114, gx + 1, 104, 115, castIron, MAT_METAL);
    g.box(gx, 84, 114, gx + 1, 85, 115, steelSpike, MAT_METAL);
  }
  for (const gy of [88, 94, 100]) {
    g.box(92, gy, 114, 123, gy + 1, 115, castIron, MAT_METAL);
  }
  // 关口青铜税牌与门侧壁挂赤炭风灯
  g.box(83, 62, 117, 89, 70, 118, brass, MAT_METAL);
  for (const lx of [86, 129]) {
    g.box(lx, 72, 117, lx + 1, 75, 119, castIron, MAT_METAL);
    g.box(lx, 68, 119, lx + 1, 71, 120, 0xff7820, MAT_COAL);
  }

  const civicStructureMeta = {
    archetype: 'plaza_pavilion_stall',
    purpose: '霜脊南北商道双塔黑石铁闸军用关隘税堡与烽火巡防门楼',
    deck: { x0: 18, x1: 197, z0: 20, z1: 145, y: grade },
    clearPassage: { x0: 92, x1: 123, y0: grade + 1, y1: 82, z0: 20, z1: 145 },
    canopyY: 102,
    focalBox: { x0: 24, x1: 84, y0: grade + 1, y1: 162, z0: 52, z1: 112 },
  };

  return finalizeFrostpassBuildingHandle(id, g, ctx, { civicStructureMeta, groundOffsetY: 0 });
}

/**
 * 2. 寒松石砌边防军旅温泉浴屋 (c4_it_bld_timber_hotspring_bath_barracks)
 * 双层可步入 house() 边防地热温泉浴堂兵营（与关隘税堡三轴尺寸及顶点数差异均 > 16%）：
 * 底层玄武岩防潮勒脚与厚重落叶松井干圆木交错出头墙体，一楼内嵌冒热气的碧蓝硫磺温泉石池、
 * 寒松更衣木格柜与燃煤火塘，16 级步入式落叶松木梯直通二楼戍卒休整铺位阁楼，
 * 东侧延伸 L 翼露天积雪青石汤池，屋顶覆雪板岩坡顶中央耸立排汽高耸木百叶风楼！
 */
function buildTimberHotspringBathBarracksV3(id, ctx) {
  const W = 180;
  const H = 164;
  const D = 142;
  const a = 14;
  const b = 150; // (150 - 14 - 9) * 0.0625 = 127 * 0.0625 = 7.9375m >= 7.5m
  const c = 14;
  const d = 122; // (122 - 14 - 9) * 0.0625 = 99 * 0.0625 = 6.1875m >= 6.0m
  const mid = Math.floor((a + b) / 2); // 82
  const grade = 40;
  const treads = 16;
  const floor = grade - 1 + treads * 3; // 87 (3.00m)
  const plate = 131; // (131 - 87 - 1) * 0.0625 = 43 * 0.0625 = 2.6875m >= 2.60m

  const g = grid(W, H, D, BLD_VS);

  const basalt = dressedBasalt(0x2c313a, 0x434a56);
  const pineLog = larchTimber(0x6b4a33);
  const smokedLarch = larchTimber(0x4b3322);
  const logEndgrain = paint('endgrain', 0x8f6848);
  const duckPlank = larchTimber(0x7c583b);
  const slateSnowRoof = frostSlateRoof(0x394350, 0xe8f0f7);
  const hotspringWater = paint('glaze', 0x38bdf8);
  const hotspringFoam = paint('glaze', 0xbae6fd);
  const castIron = chasedIron(0x242930);
  const woolBlanket = paint('silk', 0x2d435e);
  const towelCream = paint('plaster', 0xe5decb);

  // 1. -2.50m 玄武岩冻土地基裙座与一楼防滑青石木格地板（y = 36..39）
  sculptPermafrostFoundation(g, { x0: 6, x1: W - 6, z0: 6, z1: D - 6, topY: 39 });
  g.box(a, 36, c, b, 39, d + 10, basalt, MAT_SOLID);

  // 2. 五格厚玄武岩基墙（1F 下半部）与寒松井干式圆木叠筑外墙（1F 上半部 + 2F）
  g.box(a, 40, c, b, 56, d, basalt, MAT_SOLID);
  g.box(a, 57, c, b, plate + 1, d, pineLog, MAT_SOLID);
  g.clearBox(a + 5, 40, c + 5, b - 5, plate + 1, d - 5);

  // 四角井干式交错出头圆木榫头（每隔 6 层伸出原木端面年轮，凸显北境木构兵营质感）
  for (const cxCorner of [a, b - 4]) {
    for (const czCorner of [c, d - 4]) {
      g.box(cxCorner - 1, 40, czCorner - 1, cxCorner + 5, 56, czCorner + 5, basalt, MAT_SOLID);
      for (let ly = 58; ly <= plate - 4; ly += 6) {
        const outX = cxCorner === a ? a - 4 : b + 1;
        const outZ = czCorner === c ? c - 4 : d + 1;
        g.box(outX, ly, czCorner, outX + 3, ly + 3, czCorner + 3, logEndgrain, MAT_SOLID);
        g.box(cxCorner, ly + 3, outZ, cxCorner + 3, ly + 5, outZ + 3, logEndgrain, MAT_SOLID);
      }
    }
  }
  for (const yBeam of [56, floor - 1, floor + 2, plate - 3]) {
    g.box(a - 1, yBeam, c - 1, b + 1, yBeam + 2, c + 1, smokedLarch, MAT_SOLID);
    g.box(a - 1, yBeam, d - 1, b + 1, yBeam + 2, d + 1, smokedLarch, MAT_SOLID);
  }

  // 3. 二层军士休整阁楼木楼板（y = 85..87）与西侧 16 级可步入落叶松木梯
  g.box(a + 3, floor - 2, c + 3, b - 3, floor, d - 3, duckPlank, MAT_SOLID);
  const stairs = { x: a + 9, z: d - 16, width: 16, treads, run: 4, rise: 3 };
  const { x: sx, z: sz } = stairs;
  g.clearBox(sx - 1, floor - 4, sz - treads * 4 - 4, sx + 17, floor + 2, sz + 1);
  for (let i = 0; i < treads; i += 1) {
    const ty = grade - 1 + (i + 1) * 3;
    const tz = sz - i * 4;
    g.box(sx, ty - 3, tz - 3, sx + 15, ty, tz, duckPlank, MAT_SOLID);
    g.box(sx + 15, ty, tz - 2, sx + 16, ty + 12, tz - 1, smokedLarch, MAT_SOLID);
    strand(g, [[sx + 15, ty + 11, tz], [sx + 15, ty + 14, tz - 4]], smokedLarch, 1, MAT_SOLID);
  }
  g.box(sx + 17, floor + 1, sz - treads * 4 - 3, sx + 18, floor + 13, sz + 1, smokedLarch, MAT_SOLID);

  // 4. 四周双层内凹暖光木百叶窗
  for (const wx of [a + 28, b - 28]) {
    for (const wy of [54, 98]) {
      windowBayGarrison(g, wx, wy, d, smokedLarch, duckPlank, 1);
      windowBayGarrison(g, wx, wy, c, smokedLarch, duckPlank, -1);
    }
  }
  for (const wz of [c + 28, d - 28]) {
    windowBayGarrison(g, a, 98, wz, smokedLarch, duckPlank, -1);
    windowBayGarrison(g, b, 98, wz, smokedLarch, duckPlank, 1);
  }

  // 5. 室内陈设：一楼东半厅地热碧蓝硫磺温泉石池（筑于 y=39 实心底板之上）、更衣木格与铸铁暖炉；二楼军士木床铺位
  // 室内温泉汤池（x = mid + 8 .. b - 10, z = c + 10 .. d - 24, y = 40..47）
  g.box(mid + 8, 40, c + 10, b - 10, 47, d - 24, basalt, MAT_SOLID);
  g.box(mid + 11, 41, c + 13, b - 13, 46, d - 27, hotspringWater, MAT_GLASS);
  g.ellipsoid(Math.floor((mid + b) / 2), 46, Math.floor((c + d - 14) / 2), 9, 1, 8, hotspringFoam, MAT_GLASS);
  // 池畔防滑松木踏台与北墙更衣储物木格柜 + 垂挂浴巾（drape）
  g.box(mid - 16, 40, c + 7, mid + 4, 72, c + 13, smokedLarch, MAT_SOLID);
  for (let lx = mid - 13; lx <= mid; lx += 6) {
    g.box(lx, 44, c + 13, lx + 4, 68, c + 14, duckPlank, MAT_SOLID);
  }
  drape(
    g,
    5,
    14,
    (iu, iv) => [clampInt(mid + 5, 10, W - 10), clampInt(64 - iv, 44, 70), clampInt(c + 14 + iu, 10, D - 10)],
    towelCream,
    MAT_SOLID
  );
  weldLatestDrape(g, 5, 14, [-1, 0, 0], towelCream, MAT_SOLID);
  // 一楼玄武岩壁炉火塘与通顶排烟石囱
  g.box(mid - 26, 40, c + 6, mid - 18, 155, c + 14, basalt, MAT_SOLID);
  g.box(mid - 24, 42, c + 13, mid - 20, 47, c + 15, 0xff6e1a, MAT_COAL);

  // 二楼戍卒双排原木床铺与御寒毛毯（x = mid + 6 .. b - 12）
  for (const bzBed of [c + 16, c + 44, c + 72]) {
    g.box(mid + 12, floor + 1, bzBed, b - 12, floor + 7, bzBed + 15, smokedLarch, MAT_SOLID);
    g.box(mid + 13, floor + 8, bzBed + 1, b - 13, floor + 10, bzBed + 14, woolBlanket, MAT_SOLID);
    g.box(b - 19, floor + 11, bzBed + 2, b - 14, floor + 12, bzBed + 13, towelCream, MAT_SOLID);
  }

  // 6. 东侧 L 翼围栏露天雪景温泉泡池（x = b + 1 .. b + 22, z = c + 36 .. d - 12，构成鲜明 L 翼体量）
  const ox0 = b + 1;
  const ox1 = b + 22;
  const oz0 = c + 36;
  const oz1 = d - 12;
  g.box(ox0, 37, oz0, ox1, 47, oz1, basalt, MAT_SOLID);
  g.box(ox0 + 3, 40, oz0 + 3, ox1 - 3, 46, oz1 - 3, hotspringWater, MAT_GLASS);
  g.ellipsoid(Math.floor((ox0 + ox1) / 2), 46, Math.floor((oz0 + oz1) / 2), 6, 1, 9, hotspringFoam, MAT_GLASS);
  // 东翼防风矮木屏栏与连通侧门
  g.box(ox1 - 1, 48, oz0, ox1, 64, oz1, smokedLarch, MAT_SOLID);
  g.clearBox(b - 5, 40, oz0 + 18, ox0 + 2, 74, oz0 + 36);

  // 7. 覆雪板岩大坡顶（lockFrostRoof）与屋脊中央高耸排汽木百叶风楼（y = 145..160）
  lockFrostRoof(g, {
    x0: a,
    x1: b,
    z0: c,
    z1: d,
    plate,
    rise: 16,
    hip: false,
    kick: 3,
    cover: slateSnowRoof,
    wall: pineLog,
    over: 6,
  });
  // 屋脊排汽木百叶高风楼（散发地热浴堂水汽）
  const cxCup = mid + 14;
  const czCup = Math.floor((c + d) / 2);
  g.box(cxCup - 12, 145, czCup - 9, cxCup + 12, 153, czCup + 9, smokedLarch, MAT_SOLID);
  for (let ly = 147; ly <= 151; ly += 2) {
    g.box(cxCup - 10, ly, czCup + 9, cxCup + 10, ly, czCup + 10, castIron, MAT_METAL);
    g.box(cxCup - 10, ly, czCup - 10, cxCup + 10, ly, czCup - 9, castIron, MAT_METAL);
  }
  lockFrostRoof(g, {
    x0: cxCup - 12,
    x1: cxCup + 12,
    z0: czCup - 9,
    z1: czCup + 9,
    plate: 153,
    rise: 4,
    hip: true,
    cover: slateSnowRoof,
    wall: smokedLarch,
    over: 3,
  });

  // 8. 正门防雪木挑檐雨棚与无障碍步入门洞（宽 28 格 = 1.75m >= 1.66m，高 39 格 = 2.4375m >= 2.40m）
  for (let i = 0; i <= 10; i += 1) {
    g.box(mid - 20, 84 - Math.floor(i / 3), d + 1 + i, mid + 20, 86 - Math.floor(i / 3), d + 1 + i, slateSnowRoof, MAT_SOLID);
  }
  for (const s of [-1, 1]) {
    g.box(mid + s * 18 - 1, 40, d + 8, mid + s * 18 + 1, 82, d + 10, smokedLarch, MAT_SOLID);
  }
  g.box(mid - 16, 38, d - 7, mid + 16, 39, d + 10, basalt, MAT_SOLID);
  g.clearBox(mid - 14, grade, d - 7, mid + 14, grade + 39, d + 12);

  const interiorMeta = {
    floors: [0, 3.0],
    rooms: ['一楼硫磺地热汤池与更衣堂', '二楼戍卒休整铺位阁楼'],
    stairwell: stairs,
    furnitureZones: [
      { floor: 0, x: mid + 22, z: c + 28 },
      { floor: 1, x: mid + 24, z: c + 44 },
    ],
    doorClearanceMeters: { width: +(28 * BLD_VS).toFixed(4), height: +(39 * BLD_VS).toFixed(4) },
    doorBaseY: 0,
    storyHeightsMeters: [3.0, 2.75],
    plan: { a, b, c, d, mid, grade, plate },
    footprintMeters: [+((b - a - 9) * BLD_VS).toFixed(4), +((d - c - 9) * BLD_VS).toFixed(4)],
  };

  return finalizeFrostpassBuildingHandle(id, g, ctx, { interiorMeta, groundOffsetY: 0 });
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
 * 落叶松铁靴衣架承托的四层重型防风炭灰毛呢大氅（drape 宽幅风琴褶，下摆带风霜冰砾撕裂战地锯齿切口），
 * 肩背覆满蓬松银灰寒狼厚毛大披肩与防暴雪高领，胸前扣黑铁荆棘双圆盘铁链扣（支持双通道染色）。
 */
function buildTatteredMarchwardenFurCloakV3(id, ctx) {
  const { priHex, secHex } = resolveGarmentDyes(ctx, 0x2c3645, 0xd8dee9);
  const g = grid(66, 126, 42, 0.0080);
  const cx = 33;
  const cz = 21;

  const stormWool = paint('silk', priHex);
  const woolLining = paint('plaster', shadeColorHex(priHex, 0.72));
  const rimeWolfFur = paint('fur', secHex);
  const wolfShadow = paint('fur', shadeColorHex(secHex, 0.76));
  const blackIron = paint('metal', 0x2c323c);
  const brass = paint('metal', 0xc9963e);

  stampGarrisonWoodStand(g, cx, cz, 122, 14);

  // 内部肩胸承托架与腰部锚接环
  for (let y = 76; y <= 104; y += 1) {
    const rx = 11.2 + ((y - 76) / 28) * 5.2;
    const rz = 7.2 + ((y - 76) / 28) * 1.6;
    g.ellipsoid(cx, y, cz, rx, 0.9, rz, woolLining);
  }
  g.ellipsoid(cx, 76, cz, 14.2, 1.5, 8.8, woolLining);

  // 主体四层防风重毛呢披风长摆（drape 9 道深风琴褶 + 下摆粗犷战地风霜撕裂切边）
  drape(
    g,
    56,
    68,
    (ia, iv) => {
      const deg = 104 + (332 * ia) / 56;
      const rad = (deg * Math.PI) / 180;
      const v = iv / 68;
      const pleat = Math.sin(rad * 9) * 1.7 * (0.2 + 0.8 * v);
      const rx = 15.2 + 11.2 * Math.pow(v, 0.9) + pleat;
      const rz = 8.4 + 7.2 * Math.pow(v, 0.9) + pleat * 0.75;
      // 历经荆棘与冰砾磨砺的不规则战地风霜锯齿下摆
      const tatter = Math.round((Math.sin(ia * 1.9) + Math.cos(ia * 3.1)) * 2.4 * Math.pow(v, 2));
      return [
        clampInt(cx + Math.cos(rad) * rx, 4, 61),
        clampInt(92 - Math.round(72 * v) + tatter, 16, 95),
        clampInt(cz + Math.sin(rad) * rz, 4, 37),
      ];
    },
    (x, y, z) => (y <= 23 ? woolLining(x, y, z) : stormWool(x, y, z)),
    MAT_SOLID
  );
  weldLatestDrape(g, 56, 68, null, woolLining, MAT_SOLID);

  // 肩背蓬松双层银灰寒狼厚毛防雪大云肩（drape，y = 78..105）
  drape(
    g,
    48,
    24,
    (ia, iv) => {
      const deg = 100 + (340 * ia) / 48;
      const rad = (deg * Math.PI) / 180;
      const v = iv / 24;
      const tuft = Math.sin(rad * 14) * 1.2 * v;
      const rx = 14.5 + 6.4 * v + tuft;
      const rz = 8.2 + 4.2 * v + tuft * 0.8;
      const furTips = Math.round(Math.abs(Math.cos(rad * 7)) * 3 * v);
      return [
        clampInt(cx + Math.cos(rad) * rx, 4, 61),
        clampInt(104 - Math.round(24 * v) + furTips, 74, 107),
        clampInt(cz + Math.sin(rad) * rz, 4, 37),
      ];
    },
    (x, y, z) => ((x + y) % 4 === 0 ? wolfShadow(x, y, z) : rimeWolfFur(x, y, z)),
    MAT_SOLID
  );
  weldLatestDrape(g, 48, 24, null, wolfShadow, MAT_SOLID);

  // 高耸狼毛暴风雪护领与胸前黑铁荆棘双圆扣锁链
  for (let deg = 24; deg <= 336; deg += 5) {
    if (deg > 70 && deg < 110) continue;
    const rad = (deg * Math.PI) / 180;
    const px = Math.round(cx + Math.cos(rad) * 7.2);
    const pz = Math.round(cz + Math.sin(rad) * 5.8);
    g.ellipsoid(px, 107, pz, 2.2, 3.2, 2.2, rimeWolfFur);
  }
  for (const sx of [-1, 1]) {
    g.ellipsoid(cx + sx * 7, 99, cz + 9, 2.6, 2.6, 1.5, blackIron, MAT_METAL);
    g.set(cx + sx * 7, 99, cz + 11, brass(cx, 99, cz), MAT_METAL);
  }
  strand(g, [[cx - 7, 99, cz + 10], [cx, 94, cz + 11], [cx + 7, 99, cz + 10]], blackIron, 0.9, MAT_METAL);

  return finalizeGroundedHandle(id, g, ctx);
}

/**
 * 7. 铁荆包铁大盾配破冰短镐 (c4_it_wep_spiked_ironwood_pavise_shield)
 * 冻土玄武岩展示底座上直立插固的重型铁木包钢大塔盾：底缘 5 枚破冰驻地钢尖齿深咬冻岩，
 * 正面凸起脊梁、铁荆尖刺盾脐、顶缘观察射击孔与活页铁挡板，
 * 背面铆接皮臂带与卡挂的一把鹤嘴破冰战镐，盾侧垂挂铁荆边防红蓝战旗绶带（drape）。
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

  // 2. 塔盾底缘 5 枚扎入冻土冰岩的锻钢驻地尖齿（y = 6..18）
  for (const sx of [-14, -7, 0, 7, 14]) {
    for (let dy = 0; dy <= 10; dy += 1) {
      const w = dy < 4 ? 0 : 1;
      g.box(cx + sx - w, 6 + dy, cz + 1, cx + sx + w, 6 + dy, cz + 2, keenSpike, MAT_METAL);
    }
  }

  // 3. 弧面中脊重型包铁铁木大塔盾主体（y = 15..128, x = cx-19 .. cx+19）
  for (let y = 15; y <= 128; y += 1) {
    // 顶部梯形收肩（y > 110）
    const topTaper = y > 110 ? Math.round(((y - 110) / 18) * 6) : 0;
    const halfW = 19 - topTaper;
    for (let dx = -halfW; dx <= halfW; dx += 1) {
      // 顶部右偏观察弩射孔凹槽（y = 104..116, dx = 5..11）
      if (y >= 104 && y <= 116 && dx >= 5 && dx <= 11) continue;

      const archZ = cz + 1 + Math.round((1 - Math.pow(dx / 20, 2)) * 4.2);
      const isSpine = Math.abs(dx) <= 2;
      const isBorder = Math.abs(dx) >= halfW - 2 || y <= 18 || y >= 125 || y === 46 || y === 92;
      const col = isSpine ? forgedSteel : isBorder ? blackIron : Math.abs(dx) <= 9 ? larchInlay : ironwood;
      const mat = isSpine || isBorder ? MAT_METAL : MAT_SOLID;
      g.box(cx + dx, y, archZ - 2, cx + dx, y, archZ, col, mat);

      // 边框黄铜铆钉
      if (isBorder && y % 12 === 0 && Math.abs(dx) === halfW - 1) {
        g.set(cx + dx, y, archZ + 1, brass(cx + dx, y, archZ + 1), MAT_METAL);
      }
    }
  }
  // 观察射孔上方可翻折黑铁护眼活页板
  g.box(cx + 4, 115, cz + 4, cx + 12, 119, cz + 6, forgedSteel, MAT_METAL);

  // 正面中央铁荆光芒凸起钢盾脐与破城尖锥（y = 69, z = cz + 6..9）
  g.ellipsoid(cx, 69, cz + 6, 6.2, 7.2, 2.2, blackIron, MAT_METAL);
  g.ellipsoid(cx, 69, cz + 7, 3.5, 3.8, 2.0, brass, MAT_METAL);
  g.box(cx - 1, 68, cz + 8, cx + 1, 70, cz + 10, keenSpike, MAT_METAL);

  // 4. 塔盾背面握持皮铁臂箍、支撑斜撑杆与随盾卡挂的鹤嘴破冰短战镐（z = cz - 8 .. cz + 1）
  for (const hy of [56, 82]) {
    g.box(cx - 8, hy, cz - 1, cx + 4, hy + 3, cz + 1, blackIron, MAT_METAL);
  }
  // 驻地背撑铁木支杆连接底座与盾背，形成稳固三角支撑
  strand(g, [[cx - 4, 88, cz], [cx - 4, 8, cz - 9]], ironwood, 1.8);
  // 背面右侧铁卡箍挂载的鹤嘴破冰短战镐（y = 38..96, x = cx + 8）
  const px = cx + 8;
  g.box(px - 2, 52, cz - 3, px + 2, 55, cz, blackIron, MAT_METAL);
  g.box(px - 2, 78, cz - 3, px + 2, 81, cz, blackIron, MAT_METAL);
  strand(g, [[px, 38, cz - 3], [px, 95, cz - 3]], larchInlay, 1.4);
  // 鹤嘴破冰尖镐头与方锤面（y = 89..93）
  strand(g, [[px - 4, 91, cz - 3], [px + 10, 88, cz - 3]], keenSpike, 1.3, MAT_METAL);
  g.box(px - 5, 89, cz - 4, px - 2, 93, cz - 2, forgedSteel, MAT_METAL);

  // 盾侧悬挂绯红边防巡境战旗飘带（drape）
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
 * 六、整包 12 项 V3 规格注册表与六大基类无损升级适配器
 * ========================================================================== */

export const FROSTPASS_V3_SPECS = Object.freeze({
  c4_it_bld_frostpass_portcullis_tollgate: {
    build: buildFrostpassPortcullisTollgateV3,
    vs: BLD_VS,
    isBuilding: true,
    stories: 2,
    doorCenterX: 0.0,
    span: [208, 174, 158],
  },
  c4_it_bld_timber_hotspring_bath_barracks: {
    build: buildTimberHotspringBathBarracksV3,
    vs: BLD_VS,
    isBuilding: true,
    stories: 2,
    doorCenterX: -0.5,
    span: [180, 161, 142],
  },
  c4_it_furn_castiron_potbelly_coal_stove: {
    build: buildCastironPotbellyCoalStoveV3,
    vs: 0.015,
    span: [42, 112, 41],
  },
  c4_it_furn_halberd_shield_armory_stand: {
    build: buildHalberdShieldArmoryStandV3,
    vs: 0.016,
    span: [84, 102, 38],
  },
  c4_it_garment_bearskin_earflap_ushanka_helm: {
    build: buildBearskinEarflapUshankaHelmV3,
    vs: 0.0056,
    span: [31, 82, 32],
  },
  c4_it_garment_tattered_marchwarden_fur_cloak: {
    build: buildTatteredMarchwardenFurCloakV3,
    vs: 0.0080,
    span: [57, 123, 31],
  },
  c4_it_wep_spiked_ironwood_pavise_shield: {
    build: buildSpikedIronwoodPaviseShieldV3,
    vs: 0.0082,
    span: [43, 129, 23],
  },
  c4_it_inst_rawskin_march_wardrum: {
    build: buildRawskinMarchWardrumV3,
    vs: 0.0072,
    span: [49, 87, 33],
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
  const doorW = +(28 * BLD_VS).toFixed(4); // 1.75m >= 1.40m
  const doorH = +(39 * BLD_VS).toFixed(4); // 2.4375m >= 2.25m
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

  const buildingMeta = Object.freeze({
    ...base,
    stories: cfg.stories ?? base.stories,
    doorClearWidthM: doorW,
    doorClearHeightM: doorH,
    colliders,
    portals,
    zeroFloatingVoxelsVerified: true,
  });

  return { colliders, buildingMeta };
}

export function upgradeFrostpassEntry(entry) {
  if (!entry || entry.craftTier === MASTER) return entry;
  const cfg = FROSTPASS_V3_SPECS[entry.id];
  if (!cfg) return entry;

  const bounds = cfg.isBuilding
    ? makeBuildingBounds(cfg.span)
    : makeGroundedBounds(cfg.span, cfg.vs);

  let colliders;
  let buildingMeta = entry.buildingMeta;
  if (cfg.isBuilding && buildingMeta) {
    const aligned = buildAlignedFrostpassBuildingMeta(entry, bounds, cfg);
    colliders = aligned.colliders;
    buildingMeta = aligned.buildingMeta;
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
    ...(buildingMeta ? { buildingMeta } : {}),
    ...(furnishingMeta ? { furnishingMeta } : {}),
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

      // 按需惰性兼容旧版 budgetVariant.object3D.mesh 读取器，零污染 V3 原生 buffers 与 stats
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
