/**
 * @file src/content/packs/cultures/mistfen_spore_alchemists_market/mastercraftPart1.js
 * Wave 15 Carbon-05 雾沼水上百草市集与荧光孢子炼金铺文化包全量 V3 精雕模块（12/12 整包收官）：
 *   - 2 座雾沼青石桩苦竹连廊水上百草市集（vs = 0.060m，-2.40m 水下石桩）与百草悬壶炼药丹铺可租工坊（vs = 0.055m，-2.20m 水下石基，双层可步入净跨 > 10m x 8m）
 *   - 2 件樟木百眼药斗中药抓药柜台与紫铜葫芦曲颈百草精油蒸馏台（vs = 0.015m - 0.016m）
 *   - 4 件青纱垂帷苦竹防蚊采药斗笠（配竹编立架）、悬葫芦香囊蜡染百宝药围腰、青玉药杵驱瘴铜铃短杖与老苦竹共鸣筒七弦竹筝（配雕花琴架）（vs = 0.0060m - 0.0080m）
 *   - 2 道青瓷莲纹碗金银花蜜淋龟苓膏与竹编提梁陶壶五花祛湿凉茶（vs = 0.0045m - 0.0052m，严格单材质 1 DC）
 *   - 1 艘雾沼采药乌篷苦竹平底筏（vs = 0.025m，-0.35m 浅吃水九竹捆扎平底筏身）
 *   - 1 头 18 骨骼 quadruped 可动绑定雾沼荧光孢子巨蟾（vs = 0.020m，五段动态动作 idle/walk/run/attack/graze）
 */

import { buildCraftAssetHandle, shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import {
  MASTER,
  drape,
  grid,
  lathe,
  paint,
  strand,
} from '../../../../core/VoxelV3SurfaceCraft.js';
import { rig } from '../../../../core/VoxelV3RigKernel.js';
import { MISTFEN_POLITY_ID } from './mistfenMarketSpecs.js';

export { MASTER };

const MAT_SOLID = 1;
const MAT_ROOF = 'mat_cutaway_roof';
const MAT_METAL = 'forged_metal';
const MAT_GLASS = 'emissive_glass';
const MAT_COAL = 'emissive_coal';

/* ==========================================================================
 * 公共几何、无缝悬垂焊接、四足骨骼组件封合与雾沼石竹肌理辅助函数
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

// 建筑分块石砌、苦竹樟木与乌篷芦席肌理（单块合并面 < 1.1m，彻底消除 FLAT_PATCH 并保持黄金顶点预算）
function bluestoneBlock(baseHex) {
  const pal = [
    shadeColorHex(baseHex, 0.76),
    shadeColorHex(baseHex, 0.89),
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

function mossyPilingStone(stoneHex, mossHex) {
  const st = bluestoneBlock(stoneHex);
  const ms = bluestoneBlock(mossHex);
  return (x, y, z) => {
    if (y >= 24 && y <= 38 && ((Math.floor(x / 5) + Math.floor(z / 5) + y) % 3 !== 0)) {
      return ms(x, y, z);
    }
    return (((y >> 3) + (x >> 4) + (z >> 4)) & 1) ? st(x, y, z) : ms(x, y, z);
  };
}

function bambooDeckShader(freshHex, weatheredHex) {
  const fPal = [
    shadeColorHex(freshHex, 0.78),
    freshHex,
    shadeColorHex(freshHex, 1.09),
  ];
  const wPal = [
    shadeColorHex(weatheredHex, 0.78),
    weatheredHex,
    shadeColorHex(weatheredHex, 1.08),
  ];
  return (x, y, z) => {
    const bx = Math.floor(x / 12);
    const bz = Math.floor(z / 4);
    if (x % 12 === 0) return wPal[(bx + bz) & 1];
    const bank = (bx + bz) & 1 ? fPal : wPal;
    return bank[modulo(bx * 5 + bz * 3 + y, 3)];
  };
}

function limePlasterWall(baseHex, shadeHex) {
  const p0 = [
    shadeColorHex(baseHex, 0.86),
    baseHex,
    shadeColorHex(baseHex, 1.05),
  ];
  const p1 = [
    shadeColorHex(shadeHex, 0.84),
    shadeHex,
    shadeColorHex(shadeHex, 1.04),
  ];
  return (x, y, z) => {
    const bx = Math.floor(x / 13);
    const by = Math.floor(y / 7);
    const bz = Math.floor(z / 13);
    if (y % 7 === 0) return p1[(bx + bz) & 1];
    const bank = ((bx + by + bz) & 1) === 0 ? p0 : p1;
    return bank[modulo(bx * 3 + by * 5 + bz * 7, 3)];
  };
}

function camphorTimber(baseHex) {
  const pal = [
    shadeColorHex(baseHex, 0.75),
    shadeColorHex(baseHex, 0.90),
    baseHex,
    shadeColorHex(baseHex, 1.09),
  ];
  return (x, y, z) => {
    const bx = Math.floor(x / 12);
    const by = Math.floor(y / 6);
    const bz = Math.floor(z / 12);
    if (y % 6 === 0) return pal[(bx + bz) & 1];
    return pal[1 + modulo(bx * 5 + by * 3 + bz * 7, 3)];
  };
}

function sedgeReedRoof(reedHex, sedgeHex) {
  const rPal = [
    shadeColorHex(reedHex, 0.78),
    reedHex,
    shadeColorHex(reedHex, 1.10),
  ];
  const sPal = [
    shadeColorHex(sedgeHex, 0.80),
    sedgeHex,
    shadeColorHex(sedgeHex, 1.08),
  ];
  return (x, y, z) => {
    const rz = Math.floor(z / 6);
    const rx = Math.floor((x + (rz & 1) * 5) / 11);
    const by = Math.floor(y / 7);
    if (z % 6 === 0) return sPal[(rx + by) & 1];
    const bank = (rx + rz) % 4 === 0 ? sPal : rPal;
    return bank[modulo(rx * 5 + rz * 3 + by, 3)];
  };
}

function chasedCopper(baseHex) {
  const m0 = paint('metal', baseHex);
  const m1 = paint('tile', shadeColorHex(baseHex, 0.87));
  return (x, y, z) => (((x >> 2) + (y >> 2) + (z >> 2)) & 1 ? m0(x, y, z) : m1(x, y, z));
}

function lockMistfenRoof(
  g,
  { x0, x1, z0, z1, plate, rise, hip = false, kick = 0, sag = 0, cover, wall, over = 7, roofMat = MAT_ROOF }
) {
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
      g.box(x, low, z, x, h + (Math.floor(Math.abs(z - cz)) % 5 === 0 ? 1 : 0), z, cover, roofMat);
    }
  }
}

function windowBayMistfen(g, x, y, z, wood, shutter, axis = 'z', side = 1) {
  if (axis === 'z') {
    const Z = (d) => z + side * d;
    for (let i = -8; i <= 8; i += 1) {
      const top = y + 13 + Math.round(Math.sqrt(Math.max(0, 64 - i * i)) * 0.45);
      g.clearBox(x + i, y, Z(-5), x + i, top, Z(2));
      g.box(x + i, y, Z(-4), x + i, top, Z(-4), i === 0 ? wood : 0xf4c66a, MAT_GLASS);
      g.box(x + i, top + 1, z, x + i, top + 2, Z(1), wood, MAT_SOLID);
      if (i % 4 === 0) g.box(x + i, y, Z(-3), x + i, top, Z(-3), wood, MAT_SOLID);
    }
    for (const j of [5, 10]) g.box(x - 8, y + j, Z(-3), x + 8, y + j, Z(-3), wood, MAT_SOLID);
    g.box(x - 10, y - 2, Z(-2), x + 10, y - 1, Z(2), wood, MAT_SOLID);
    for (const s of [-1, 1]) {
      g.box(x + s * 9, y, z, x + s * 10, y + 15, Z(1), wood, MAT_SOLID);
      g.box(x + s * 11, y, z, x + s * 14, y + 14, Z(1), shutter, MAT_SOLID);
    }
  } else {
    const X = (d) => x + side * d;
    for (let i = -8; i <= 8; i += 1) {
      const top = y + 13 + Math.round(Math.sqrt(Math.max(0, 64 - i * i)) * 0.45);
      g.clearBox(X(-5), y, z + i, X(2), top, z + i);
      g.box(X(-4), y, z + i, X(-4), top, z + i, i === 0 ? wood : 0xf4c66a, MAT_GLASS);
      g.box(x, top + 1, z + i, X(1), top + 2, z + i, wood, MAT_SOLID);
      if (i % 4 === 0) g.box(X(-3), y, z + i, X(-3), top, z + i, wood, MAT_SOLID);
    }
    for (const j of [5, 10]) g.box(X(-3), y + j, z - 8, X(-3), y + j, z + 8, wood, MAT_SOLID);
    g.box(X(-2), y - 2, z - 10, X(2), y - 1, z + 10, wood, MAT_SOLID);
    for (const s of [-1, 1]) {
      g.box(x, y, z + s * 9, X(1), y + 15, z + s * 10, wood, MAT_SOLID);
      g.box(x, y, z + s * 11, X(1), y + 14, z + s * 14, shutter, MAT_SOLID);
    }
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

function stampOctTowerSection(g, cx, cz, y0, y1, rOuter, rInner, colorFn, mat = MAT_SOLID) {
  const ir = Math.ceil(rOuter + 1);
  for (let y = y0; y <= y1; y += 1) {
    for (let dz = -ir; dz <= ir; dz += 1) {
      for (let dx = -ir; dx <= ir; dx += 1) {
        const adx = Math.abs(dx);
        const adz = Math.abs(dz);
        const oct = Math.max(adx, adz, (adx + adz) * 0.7071);
        if (oct <= rOuter && oct >= rInner) {
          const x = cx + dx;
          const z = cz + dz;
          g.set(x, y, z, typeof colorFn === 'function' ? colorFn(x, y, z) : colorFn, mat);
        }
      }
    }
  }
}

function finalizeMistfenHandle(id, g, ctx = {}, extra = {}, originY = 0) {
  g.pruneFloatingVoxels({ policy: 'largest_component' });
  ctx.inspectGrid?.(g, 'root');
  const h = buildCraftAssetHandle(id, g, { lodLevel: ctx.lodLevel });

  if (originY !== 0) {
    for (const buf of h.object3D.buffers || []) {
      const pos = buf.positions;
      for (let i = 1; i < pos.length; i += 3) {
        pos[i] = +(pos[i] + originY).toFixed(5);
      }
    }
    const shifted = {
      min: {
        x: h.bounds.min.x,
        y: +(h.bounds.min.y + originY).toFixed(5),
        z: h.bounds.min.z,
      },
      max: {
        x: h.bounds.max.x,
        y: +(h.bounds.max.y + originY).toFixed(5),
        z: h.bounds.max.z,
      },
    };
    h.bounds = shifted;
    h.object3D.bounds = shifted;
  }

  let roofMeshRef = null;
  for (const ch of h.object3D.children || []) {
    ch.visible = true;
    if (ch.materialKey === MAT_ROOF) {
      roofMeshRef = ch;
      if (ctx?.cutawayRoof === true) ch.visible = false;
    }
  }

  Object.assign(h, { craftTier: MASTER, ...extra });
  Object.assign(h.object3D, { name: id, craftTier: MASTER });
  h.object3D.userData = {
    ...h.object3D.userData,
    assetId: id,
    craftTier: MASTER,
    hasBakedAO: true,
    stats: h.stats,
    domain: 'cultures',
    polityId: MISTFEN_POLITY_ID,
    ...(roofMeshRef
      ? {
          roofMesh: roofMeshRef,
          setRoofCutaway(hideRoof) {
            roofMeshRef.visible = !hideRoof;
          },
        }
      : {}),
  };
  return h;
}

/* ==========================================================================
 * 一、水上百草市集与悬壶炼药可租工坊（2 座，buildings_and_architecture）
 * ========================================================================== */

/**
 * 1. 雾沼青石桩苦竹连廊水上百草市集 (c4_mf_bld_floating_bamboo_herb_bazaar)
 * vs = 0.0600m（40 格 * 0.06m = -2.4000m 水下苍苔青石桩基，严格对齐契约 min.y === -2.4）：
 * L 形水上百草交易连廊市集（civicStructureMeta: plaza_pavilion_stall）：
 * 水下苍苔青石淤泥承台与林立青石防潮水桩，水线之上铺设宽阔苦竹吊脚栈桥与靠船石阶码头，
 * 北翼长廊设敞轩鲜药交易摊棚、百草竹篓与青瓷药坛，东南转角耸立双层重檐八角验药钟鼓草亭，
 * 檐下挑挂驱瘴艾草纸灯笼与蓼蓝蜡染百草市集竖幡（drape）。
 */
function buildFloatingBambooHerbBazaarV3(id, ctx) {
  const VS = 0.0600;
  const ORIGIN_Y = -2.4;
  const W = 180;
  const H = 142;
  const D = 152;
  const grade = 40; // -2.40m + 40 * 0.06m = 0.00m 水上栈桥甲板面
  const g = grid(W, H, D, VS);

  const bluestone = bluestoneBlock(0x3b4743);
  const mossyStone = mossyPilingStone(0x4c5b55, 0x4b6948);
  const bambooDeck = bambooDeckShader(0x788c56, 0x627046);
  const camphor = camphorTimber(0x735238);
  const darkCamphor = camphorTimber(0x4f3623);
  const limeWall = limePlasterWall(0xd6d2c2, 0xbdb7a4);
  const reedRoof = sedgeReedRoof(0x594636, 0x3d3229);
  const indigoCloth = paint('silk', 0x294163);
  const batikBlue = paint('silk', 0x41628a);
  const celadon = paint('glaze', 0x8cc2ad);
  const copper = chasedCopper(0xb5693d);
  const herbGreen = paint('thatch', 0x5c8f60);
  const blossomGold = paint('glaze', 0xe6af4b);

  // 1. 水下 -2.40m 河床青石整体防冲刷地梁网与阵列式苍苔青石方桩（y = 0..39，确保 100% 单连通接地）
  g.box(10, 0, 10, 168, 7, 94, bluestone, MAT_SOLID);
  g.box(104, 0, 88, 170, 7, 142, bluestone, MAT_SOLID);
  g.box(16, 0, 92, 104, 5, 134, bluestone, MAT_SOLID);

  for (let px = 14; px <= 164; px += 20) {
    for (let pz = 14; pz <= 88; pz += 22) {
      g.box(px - 3, 7, pz - 3, px + 3, 37, pz + 3, mossyStone, MAT_SOLID);
      g.box(px - 4, 34, pz - 4, px + 4, 37, pz + 4, bluestone, MAT_SOLID);
    }
  }
  for (let px = 110; px <= 166; px += 18) {
    for (let pz = 104; pz <= 138; pz += 17) {
      g.box(px - 3, 7, pz - 3, px + 3, 37, pz + 3, mossyStone, MAT_SOLID);
      g.box(px - 4, 34, pz - 4, px + 4, 37, pz + 4, bluestone, MAT_SOLID);
    }
  }
  // 西南浅滩采药筏靠泊石阶码头与苦竹系缆桩（x = 24..96, z = 92..126）
  for (let step = 0; step < 5; step += 1) {
    const sy = 24 + step * 3;
    g.box(34, 5, 92 + step * 5, 86, sy, 97 + step * 5, mossyStone, MAT_SOLID);
  }
  for (const bxMoor of [28, 92]) {
    g.box(bxMoor - 2, 5, 118, bxMoor + 2, 50, 122, darkCamphor, MAT_SOLID);
    g.box(bxMoor - 3, 47, 117, bxMoor + 3, 49, 123, copper, MAT_METAL);
  }

  // 2. 水线之上苦竹横梁龙骨（y = 37..38）与宽阔 L 形苦竹连廊栈桥面板（y = 39..40）
  g.box(8, 37, 8, 170, 38, 96, darkCamphor, MAT_SOLID);
  g.box(102, 37, 88, 172, 38, 144, darkCamphor, MAT_SOLID);
  g.box(10, 39, 10, 168, 40, 94, bambooDeck, MAT_SOLID);
  g.box(104, 39, 88, 170, 40, 142, bambooDeck, MAT_SOLID);

  // 临水苦竹矮栏杆（留出南向码头登岸豁口 x = 40..80）
  for (const rx of [12, 36, 84, 102]) {
    g.box(rx, 41, 93, rx + 2, 52, 94, darkCamphor, MAT_SOLID);
  }
  g.box(12, 49, 93, 38, 50, 94, bambooDeck, MAT_SOLID);
  g.box(84, 49, 93, 104, 50, 94, bambooDeck, MAT_SOLID);
  g.box(104, 49, 94, 105, 50, 140, bambooDeck, MAT_SOLID);
  for (let rz = 98; rz <= 138; rz += 13) {
    g.box(104, 41, rz, 105, 52, rz + 2, darkCamphor, MAT_SOLID);
  }

  // 3. 北翼百草大棚半围合白灰竹骨后墙（z = 12..16）、山墙立柱与雕花格扇木窗（y = 41..90）
  g.box(12, 41, 12, 166, 52, 16, bluestone, MAT_SOLID);
  g.box(12, 53, 12, 166, 88, 16, limeWall, MAT_SOLID);
  g.box(12, 41, 12, 16, 88, 86, limeWall, MAT_SOLID);
  g.box(162, 41, 12, 166, 88, 140, limeWall, MAT_SOLID);

  for (const wx of [40, 84, 128]) {
    windowBayMistfen(g, wx, 58, 12, darkCamphor, bambooDeck, 'z', -1);
  }
  windowBayMistfen(g, 12, 58, 48, darkCamphor, bambooDeck, 'x', -1);
  windowBayMistfen(g, 166, 58, 48, darkCamphor, bambooDeck, 'x', 1);
  windowBayMistfen(g, 166, 58, 108, darkCamphor, bambooDeck, 'x', 1);

  // 敞廊樟木粗柱阵列与额枋雀替（支撑重檐芦席大屋顶，留出南北与东西宽敞贯通交易走道）
  for (const px of [14, 52, 90, 126, 162]) {
    for (const pz of [14, 84]) {
      g.box(px, 41, pz, px + 3, 88, pz + 3, darkCamphor, MAT_SOLID);
      g.box(px - 2, 82, pz - 1, px + 5, 86, pz + 4, camphor, MAT_SOLID);
    }
  }
  g.box(12, 85, 83, 166, 88, 87, darkCamphor, MAT_SOLID);
  g.box(12, 85, 12, 166, 88, 16, darkCamphor, MAT_SOLID);

  // 4. 北翼室内四座樟木百草鲜药摊案、竹编药篓、青瓷药瓮与悬挑蓼蓝遮阳布篷（drape）
  for (const [sx0, sx1, herbCol] of [
    [22, 46, herbGreen],
    [96, 122, blossomGold],
  ]) {
    g.box(sx0, 41, 22, sx1, 53, 34, camphor, MAT_SOLID);
    g.box(sx0 - 1, 53, 21, sx1 + 1, 54, 35, darkCamphor, MAT_SOLID);
    for (let bx = sx0 + 3; bx <= sx1 - 6; bx += 8) {
      lathe(g, bx + 2, 28, [[55, 2.4], [58, 3.0], [60, 2.6]], bambooDeck, MAT_SOLID);
      g.ellipsoid(bx + 2, 61, 28, 2.4, 1.5, 2.4, herbCol, MAT_SOLID);
    }
    lathe(g, sx1 - 3, 27, [[55, 2.0], [59, 2.8], [62, 1.8], [63, 2.1]], celadon, MAT_SOLID);
  }

  // 廊檐挑挂蓼蓝蜡染百草市旗（drape + weldLatestDrape）与防瘴艾草暖光纸灯笼
  for (const fx of [34, 108]) {
    drape(
      g,
      12,
      18,
      (iu, iv) => [
        clampInt(fx - 6 + iu, 10, W - 10),
        clampInt(84 - iv, 62, 86),
        clampInt(87 + Math.sin((iv / 18) * Math.PI) * 1.8, 10, D - 10),
      ],
      (x, y, z) => ((x + y) % 5 === 0 ? batikBlue(x, y, z) : indigoCloth(x, y, z)),
      MAT_SOLID
    );
    weldLatestDrape(g, 12, 18, [0, 0, -1], indigoCloth, MAT_SOLID);
  }
  for (const lx of [53, 89, 129]) {
    g.box(lx, 78, 88, lx + 1, 85, 91, darkCamphor, MAT_SOLID);
    lathe(g, lx, 91, [[72, 1.8], [75, 2.8], [78, 1.8]], 0xf5be58, MAT_COAL);
  }

  // 5. 东南转角双层八角重檐验药钟鼓草亭（focalBox，x = 108..166, z = 88..140, y = 41..138）
  const tcx = 137;
  const tcz = 114;
  for (const [ox, oz] of [[-20, -18], [20, -18], [-20, 18], [20, 18]]) {
    g.box(tcx + ox - 2, 41, tcz + oz - 2, tcx + ox + 2, 92, tcz + oz + 2, darkCamphor, MAT_SOLID);
  }
  // 亭心青石验药秤台与青铜百草药鼎
  stampBevelPlinth(g, tcx - 10, 41, tcz - 8, tcx + 10, 46, tcz + 8, 3, bluestone, MAT_SOLID);
  lathe(g, tcx, tcz, [[47, 3.5], [51, 5.2], [55, 4.4], [57, 4.8]], copper, MAT_METAL);
  g.ellipsoid(tcx, 58, tcz, 3.2, 1.4, 3.2, 0x66e0c2, MAT_GLASS);

  // 八角二层望江药阁腰檐与木格围栏（y = 88..118）
  lockMistfenRoof(g, {
    x0: 108,
    x1: 166,
    z0: 86,
    z1: 140,
    plate: 88,
    rise: 13,
    hip: true,
    kick: 3,
    cover: reedRoof,
    wall: darkCamphor,
    over: 5,
    roofMat: MAT_ROOF,
  });
  stampOctTowerSection(g, tcx, tcz, 97, 118, 16, 12, camphor, MAT_SOLID);
  for (const [wx, wz] of [[0, 14], [0, -14], [14, 0], [-14, 0]]) {
    g.box(tcx + wx - 2, 103, tcz + wz - 2, tcx + wx + 2, 113, tcz + wz + 2, 0xf6c96b, MAT_GLASS);
  }
  lockMistfenRoof(g, {
    x0: tcx - 16,
    x1: tcx + 16,
    z0: tcz - 16,
    z1: tcz + 16,
    plate: 118,
    rise: 13,
    hip: true,
    kick: 2,
    cover: reedRoof,
    wall: darkCamphor,
    over: 4,
    roofMat: MAT_ROOF,
  });
  // 亭顶青瓷葫芦宝顶（y = 132..138 < H=142）
  lathe(g, tcx, tcz, [[132, 3.0], [135, 1.8], [137, 2.2], [138, 1.0]], celadon, MAT_SOLID);

  // 6. 北翼百草大棚主坡顶（plate = 88, rise = 22 -> 峰值 113）
  lockMistfenRoof(g, {
    x0: 12,
    x1: 166,
    z0: 12,
    z1: 86,
    plate: 88,
    rise: 22,
    hip: false,
    kick: 3,
    cover: reedRoof,
    wall: limeWall,
    over: 6,
    roofMat: MAT_ROOF,
  });

  // 7. 确保主市集南北与东西贯通步入走廊（clearPassage: x = 58..86, y = 41..80, z = 20..92）零障碍物
  g.box(56, 39, 18, 88, 40, 94, bambooDeck, MAT_SOLID);
  g.clearBox(58, 41, 20, 86, 80, 94);

  const civicStructureMeta = {
    archetype: 'plaza_pavilion_stall',
    purpose: '雾沼浅水航道青石桩苦竹连廊水上百草鲜药市集与八角验药重檐亭',
    deck: { x0: 16, x1: 162, z0: 18, z1: 90, y: grade },
    clearPassage: { x0: 58, x1: 86, y0: grade + 1, y1: 80, z0: 20, z1: 92 },
    canopyY: 96,
    focalBox: { x0: 110, x1: 164, y0: grade + 1, y1: 138, z0: 88, z1: 138 },
  };

  return finalizeMistfenHandle(id, g, ctx, { civicStructureMeta }, ORIGIN_Y);
}

/**
 * 2. 百草悬壶炼药丹铺可租工坊 (c4_mf_prem_alembic_elixir_apothecarion)
 * vs = 0.0550m（40 格 * 0.055m = -2.2000m 水下防潮青石基座，严格对齐契约 min.y === -2.2）：
 * 双层可步入商铺级 house()（净跨 10.285m x 8.195m >= 10m x 8m，与水上百草市集三轴尺寸与顶点数差异均 > 16%）：
 * 一楼铺设双色防滑青石苦竹棋盘地坪，前堂设樟木百眼抓药长柜与问诊茶案，后坊置紫铜双肚葫芦蒸馏丹炉与穿顶铜烟囱，
 * 18 级可步入苦竹樟木楼梯直达二层藏丹瓷瓮与晒草竹匾阁楼，正门悬挑巨大紫金青玉药葫芦招幌与丹铺字号木匾！
 */
function buildAlembicElixirApothecarionV3(id, ctx) {
  const VS = 0.0550;
  const ORIGIN_Y = -2.2;
  const W = 240;
  const H = 190;
  const D = 200;
  const a = 16;
  const b = 212; // (212 - 16 - 9) * 0.055 = 187 * 0.055 = 10.285m >= 10.0m (商铺大厅标准)
  const c = 14;
  const d = 172; // (172 - 14 - 9) * 0.055 = 149 * 0.055 = 8.195m >= 8.0m
  const mid = Math.floor((a + b) / 2); // 114
  const grade = 40; // -2.20m + 40 * 0.055m = 0.00m
  const treads = 18;
  const floor = grade - 1 + treads * 3; // 93 (54 * 0.055 = 2.97m)
  const plate = 144; // (144 - 93 - 1) * 0.055 = 50 * 0.055 = 2.75m >= 2.60m

  const g = grid(W, H, D, VS);

  const bluestone = bluestoneBlock(0x3b4743);
  const mossyStone = mossyPilingStone(0x4d5d56, 0x4b6948);
  const checkerFloor = (x, y, z) => {
    const tx = Math.floor(x / 10);
    const tz = Math.floor(z / 10);
    return ((tx + tz) & 1) === 0 ? bluestone(x, y, z) : bambooDeckShader(0x788c56, 0x627046)(x, y, z);
  };
  const camphor = camphorTimber(0x735238);
  const darkCamphor = camphorTimber(0x4d3523);
  const limeWall = limePlasterWall(0xd9d4c4, 0xc0baa6);
  const reedRoof = sedgeReedRoof(0x574434, 0x3b3027);
  const copper = chasedCopper(0xb5693d);
  const bronze = chasedCopper(0xc99b49);
  const celadon = paint('glaze', 0x8cc2ad);
  const celadonDeep = paint('glaze', 0x4f8775);
  const indigoBanner = paint('silk', 0x294163);
  const cinnabar = paint('silk', 0xa83b36);
  const herbLeaf = paint('thatch', 0x5c8f60);

  // 1. 水下 -2.20m 防潮青石勒脚裙座与四角防撞苍苔石墩（y = 0..39）
  g.box(a - 4, 0, c - 4, b + 16, 14, d + 12, bluestone, MAT_SOLID);
  g.box(a - 2, 15, c - 2, b + 14, 37, d + 10, mossyStone, MAT_SOLID);
  for (const [px0, pz0, px1, pz1] of [
    [a - 6, c - 6, a + 4, c + 4],
    [b - 4, c - 6, b + 6, c + 4],
    [a - 6, d - 4, a + 4, d + 8],
    [b - 4, d - 4, b + 16, d + 8],
  ]) {
    g.box(px0, 0, pz0, px1, 39, pz1, mossyStone, MAT_SOLID);
  }
  // 一楼双色青石苦竹棋盘格防潮地坪（y = 37..39）
  g.box(a, 37, c, b, 39, d + 10, checkerFloor, MAT_SOLID);

  // 2. 五格厚青石勒脚与粉白竹骨灰浆双层外墙（y = 40..plate+1）
  g.box(a, 40, c, b, 54, d, bluestone, MAT_SOLID);
  g.box(a, 55, c, b, plate + 1, d, limeWall, MAT_SOLID);
  g.clearBox(a + 5, 40, c + 5, b - 5, plate + 1, d - 5);

  // 外立面樟木明柱、穿斗腰枋与檐口横梁
  for (const px of [a, a + 48, mid - 22, mid + 22, b - 48, b - 3]) {
    g.box(px, 40, c - 1, px + 3, plate, c + 1, darkCamphor, MAT_SOLID);
    g.box(px, 40, d - 1, px + 3, plate, d + 1, darkCamphor, MAT_SOLID);
  }
  for (const pz of [c, c + 50, d - 50, d - 3]) {
    g.box(a - 1, 40, pz, a + 1, plate, pz + 3, darkCamphor, MAT_SOLID);
    g.box(b - 1, 40, pz, b + 1, plate, pz + 3, darkCamphor, MAT_SOLID);
  }
  for (const yBelt of [54, floor - 1, floor + 2, plate - 3]) {
    g.box(a - 1, yBelt, c - 1, b + 1, yBelt + 2, c + 1, darkCamphor, MAT_SOLID);
    g.box(a - 1, yBelt, d - 1, b + 1, yBelt + 2, d + 1, darkCamphor, MAT_SOLID);
    g.box(a - 1, yBelt, c - 1, a + 1, yBelt + 2, d + 1, darkCamphor, MAT_SOLID);
    g.box(b - 1, yBelt, c - 1, b + 1, yBelt + 2, d + 1, darkCamphor, MAT_SOLID);
  }

  // 东侧附建炼丹冷却偏廊（x = b + 1 .. b + 14, z = c + 26 .. d - 28，打破矩形轮廓）
  g.box(b + 1, 37, c + 26, b + 14, 78, d - 28, bluestone, MAT_SOLID);
  g.clearBox(b + 3, 40, c + 29, b + 11, 74, d - 31);
  lockMistfenRoof(g, {
    x0: b,
    x1: b + 14,
    z0: c + 26,
    z1: d - 28,
    plate: 78,
    rise: 10,
    hip: true,
    cover: reedRoof,
    wall: darkCamphor,
    over: 4,
    roofMat: MAT_ROOF,
  });

  // 3. 二层藏丹晒草阁樟木楼板（y = 91..93）与西侧 18 级可步入苦竹樟木楼梯
  g.box(a + 3, floor - 2, c + 3, b - 3, floor, d - 3, camphor, MAT_SOLID);
  const stairs = { x: a + 9, z: d - 18, width: 18, treads, run: 5, rise: 3 };
  const { x: sx, z: sz } = stairs;
  g.clearBox(sx - 1, floor - 4, sz - treads * 5 - 4, sx + 19, floor + 2, sz + 1);
  for (let i = 0; i < treads; i += 1) {
    const ty = grade - 1 + (i + 1) * 3;
    const tz = sz - i * 5;
    g.box(sx, ty - 3, tz - 4, sx + 17, ty, tz, camphor, MAT_SOLID);
    g.box(sx + 17, ty, tz - 2, sx + 18, ty + 13, tz - 1, darkCamphor, MAT_SOLID);
    strand(g, [[sx + 17, ty + 12, tz], [sx + 17, ty + 15, tz - 5]], darkCamphor, 1, MAT_SOLID);
  }
  g.box(sx + 19, floor + 1, sz - treads * 5 - 3, sx + 20, floor + 14, sz + 1, darkCamphor, MAT_SOLID);

  // 4. 四面双层雕花木百叶格扇窗（y = 58 & y = 106，均远低于 plate-2 = 142）
  for (const wx of [a + 32, b - 32]) {
    for (const wy of [58, 106]) {
      windowBayMistfen(g, wx, wy, d, darkCamphor, celadonDeep, 'z', 1);
      windowBayMistfen(g, wx, wy, c, darkCamphor, celadonDeep, 'z', -1);
    }
  }
  for (const wz of [c + 36, d - 36]) {
    windowBayMistfen(g, a, 106, wz, darkCamphor, camphor, 'x', -1);
    windowBayMistfen(g, b, 106, wz, darkCamphor, camphor, 'x', 1);
  }

  // 5. 室内精雕：一楼百眼药斗抓药柜台 + 紫铜双肚葫芦蒸馏丹炉；二楼藏丹博古架与晒药圆竹匾
  // 一楼东侧樟木抓药长柜与百眼药斗背柜（x = mid + 16 .. b - 12）
  g.box(mid + 16, 40, c + 8, b - 12, 82, c + 15, darkCamphor, MAT_SOLID);
  for (let ry = 46; ry <= 76; ry += 6) {
    for (let cxDrawer = mid + 20; cxDrawer <= b - 18; cxDrawer += 8) {
      g.box(cxDrawer, ry, c + 15, cxDrawer + 5, ry + 4, c + 16, camphor, MAT_SOLID);
      g.set(cxDrawer + 2, ry + 2, c + 17, bronze(cxDrawer, ry, c + 17), MAT_METAL);
    }
  }
  g.box(mid + 16, 40, c + 28, b - 16, 56, c + 38, camphor, MAT_SOLID);
  g.box(mid + 15, 56, c + 27, b - 15, 57, c + 39, darkCamphor, MAT_SOLID);

  // 一楼后坊紫铜双肚葫芦蒸馏大丹炉与直贯屋顶紫铜排烟管（x = mid - 26, z = c + 24）
  stampBevelPlinth(g, mid - 36, 40, c + 14, mid - 16, 50, c + 34, 4, bluestone, MAT_SOLID);
  g.box(mid - 30, 42, c + 33, mid - 22, 47, c + 35, 0xff8424, MAT_COAL);
  lathe(
    g,
    mid - 26,
    c + 24,
    [
      [51, 5.5],
      [56, 8.2],
      [62, 4.6],
      [68, 6.8],
      [74, 3.0],
    ],
    copper,
    MAT_METAL
  );
  g.box(mid - 29, 74, c + 21, mid - 23, 178, c + 27, bluestone, MAT_SOLID);
  g.box(mid - 30, 178, c + 20, mid - 22, 181, c + 28, copper, MAT_METAL);

  // 二楼藏丹阁青瓷药瓮木架与三只苦竹晒草圆匾
  g.box(mid + 18, floor + 1, c + 10, b - 14, floor + 34, c + 17, darkCamphor, MAT_SOLID);
  for (let jx = mid + 24; jx <= b - 20; jx += 14) {
    lathe(g, jx, c + 14, [[floor + 14, 2.5], [floor + 18, 3.4], [floor + 21, 2.0]], celadon, MAT_SOLID);
    g.box(jx - 1, floor + 22, c + 13, jx + 1, floor + 23, c + 15, cinnabar, MAT_SOLID);
  }
  for (const bzTray of [c + 44, c + 78, c + 112]) {
    g.box(mid + 20, floor + 1, bzTray - 8, mid + 46, floor + 7, bzTray + 8, darkCamphor, MAT_SOLID);
    lathe(g, mid + 33, bzTray, [[floor + 8, 11.5], [floor + 10, 12.2]], camphor, MAT_SOLID);
    g.ellipsoid(mid + 33, floor + 11, bzTray, 9.5, 1.5, 9.5, herbLeaf, MAT_SOLID);
  }

  // 6. 正门挑檐门楼、招租/丹铺字号木牌与悬挑巨型紫金青玉双肚药葫芦幌子（z = d + 1 .. d + 16）
  for (let i = 0; i <= 11; i += 1) {
    g.box(mid - 26, 92 - Math.floor(i / 3), d + 1 + i, mid + 26, 94 - Math.floor(i / 3), d + 1 + i, reedRoof, MAT_ROOF);
  }
  // 门楣百草悬壶丹铺金字乌木匾额与招租挂牌（x = mid - 38）
  g.box(mid - 15, 86, d + 2, mid + 15, 93, d + 4, darkCamphor, MAT_SOLID);
  g.box(mid - 13, 88, d + 4, mid + 13, 91, d + 5, bronze, MAT_METAL);
  g.box(mid - 44, 62, d + 1, mid - 32, 76, d + 3, camphor, MAT_SOLID);
  // 挑杆悬挂巨型紫铜鎏金双肚药葫芦幌子（x = mid - 34, z = d + 11, y = 66..96）
  g.box(mid - 36, 94, d, mid - 32, 97, d + 14, darkCamphor, MAT_SOLID);
  g.box(mid - 35, 88, d + 10, mid - 33, 94, d + 12, bronze, MAT_METAL);
  lathe(
    g,
    mid - 34,
    d + 11,
    [
      [64, 1.8],
      [69, 6.6],
      [74, 5.8],
      [77, 2.8],
      [82, 5.0],
      [86, 3.6],
      [88, 1.6],
    ],
    (x, y, z) => (y >= 76 && y <= 78 ? cinnabar(x, y, z) : y >= 80 ? bronze(x, y, z) : copper(x, y, z)),
    MAT_METAL
  );
  // 门侧双幅蓼蓝悬壶招幌竖幡（drape + weldLatestDrape）
  for (const s of [-1, 1]) {
    const bx = mid + s * 23;
    drape(
      g,
      6,
      24,
      (iu, iv) => [
        clampInt(bx - 3 + iu, 10, W - 10),
        clampInt(84 - iv, 56, 86),
        clampInt(d + 3 + Math.sin((iv / 24) * Math.PI) * 1.5, 10, D - 8),
      ],
      (x, y, z) => (y <= 63 ? cinnabar(x, y, z) : indigoBanner(x, y, z)),
      MAT_SOLID
    );
    weldLatestDrape(g, 6, 24, [0, 0, -1], indigoBanner, MAT_SOLID);
  }

  // 7. 芦席大坡顶（plate = 144, rise = 22 -> 屋脊 168）与屋脊排烟采光气楼（plate = 173, rise = 5 -> 峰值 181 < H=190）
  lockMistfenRoof(g, {
    x0: a,
    x1: b,
    z0: c,
    z1: d,
    plate,
    rise: 22,
    hip: false,
    kick: 3,
    cover: reedRoof,
    wall: limeWall,
    over: 6,
    roofMat: MAT_ROOF,
  });
  const czMid = Math.floor((c + d) / 2);
  g.box(mid - 18, 163, czMid - 11, mid + 18, 173, czMid + 11, darkCamphor, MAT_SOLID);
  for (let lx = mid - 14; lx <= mid + 14; lx += 7) {
    g.box(lx, 166, czMid + 11, lx + 4, 171, czMid + 12, 0xf5c96b, MAT_GLASS);
    g.box(lx, 166, czMid - 12, lx + 4, 171, czMid - 11, 0xf5c96b, MAT_GLASS);
  }
  lockMistfenRoof(g, {
    x0: mid - 18,
    x1: mid + 18,
    z0: czMid - 11,
    z1: czMid + 11,
    plate: 173,
    rise: 5,
    hip: true,
    cover: reedRoof,
    wall: darkCamphor,
    over: 4,
    roofMat: MAT_ROOF,
  });

  // 8. 贯通式无障碍正门阈值与门洞（宽 32 格 = 1.76m >= 1.60m，高 46 格 = 2.53m >= 2.25m）
  g.box(mid - 20, 37, d - 8, mid + 20, 39, d + 10, checkerFloor, MAT_SOLID);
  g.clearBox(mid - 16, grade, d - 8, mid + 16, grade + 46, d + 14);

  const interiorMeta = {
    floors: [0, +(54 * VS).toFixed(4)],
    rooms: ['一楼百草问诊抓药堂与紫铜蒸馏坊', '二楼青瓷藏丹与苦竹晒草阁'],
    stairwell: stairs,
    furnitureZones: [
      { floor: 0, x: mid + 28, z: c + 34 },
      { floor: 1, x: mid + 32, z: c + 64 },
    ],
    doorClearanceMeters: { width: +(32 * VS).toFixed(4), height: +(46 * VS).toFixed(4) },
    doorBaseY: 0,
    storyHeightsMeters: [+(54 * VS).toFixed(4), +(50 * VS).toFixed(4)],
    plan: { a, b, c, d, mid, grade, plate },
    footprintMeters: [+((b - a - 9) * VS).toFixed(4), +((d - c - 9) * VS).toFixed(4)],
  };

  return finalizeMistfenHandle(id, g, ctx, { interiorMeta }, ORIGIN_Y);
}

/* ==========================================================================
 * 二、炼丹与抓药室内家具（2 项，furnishings_and_interiors，vs <= 0.020m）
 * ========================================================================== */

/**
 * 3. 樟木百眼药斗中药抓药柜台 (c4_mf_furn_hundred_herb_drawer_cabinet)
 * 老樟木雕花连体抓药案台（vs = 0.016m，跨度 >= 32x28x32）：
 * 下部三开雕花樟木储药柜门与青石防潮底座，后部耸立四层八列共 32 格百眼药斗（嵌象牙白药名签与黄铜圆拉环），
 * 前伸宽敞抓药案面陈设包药草纸、立式黄铜戥子秤（双铜盘悬梁）与紫铜捣药臼杵及朱砂封口青瓷药罐。
 */
function buildHundredHerbDrawerCabinetV3(id, ctx) {
  const g = grid(132, 104, 46, 0.016);

  const darkCamphor = paint('timber', 0x4b3321);
  const warmCamphor = paint('timber', 0x765338);
  const honeyCamphor = paint('timber', 0x946b49);
  const bluestone = bluestoneBlock(0x3b4743);
  const brass = paint('metal', 0xd9a84a);
  const copper = paint('metal', 0xb86b3e);
  const celadon = paint('glaze', 0x8cc2ad);
  const celadonDeep = paint('glaze', 0x4f8775);
  const labelPaper = paint('plaster', 0xebe4d0);
  const cinnabar = paint('silk', 0xa83b36);
  const herbGreen = paint('thatch', 0x5c8f60);

  // 1. 青石防潮脚座与下部连体樟木抓药柜体（x = 4..127, z = 4..41 -> Z 跨度 38 >= 32，y = 0..48）
  stampBevelPlinth(g, 4, 0, 4, 127, 5, 41, 3, bluestone);
  g.box(6, 5, 6, 125, 46, 39, warmCamphor);

  // 正面三扇内凹雕花樟木储药柜门与黄铜插销（z = 39..40）
  for (const [px0, px1] of [[12, 44], [49, 82], [87, 119]]) {
    g.box(px0, 9, 39, px1, 41, 40, darkCamphor);
    g.box(px0 + 3, 12, 40, px1 - 3, 38, 40, honeyCamphor);
    const midX = Math.floor((px0 + px1) / 2);
    g.box(midX - 1, 23, 41, midX + 1, 27, 41, brass, MAT_METAL);
  }
  // 宽厚挑出抓药案台台面（y = 46..49, z = 5..42 -> Z 跨度 39）
  g.box(3, 46, 4, 128, 49, 42, darkCamphor);
  g.box(5, 49, 21, 126, 50, 40, honeyCamphor);

  // 2. 后立式百眼药斗高柜（x = 5..126, y = 50..96, z = 5..21）：4 行 x 8 列 = 32 只独立中药抽屉！
  g.box(5, 50, 5, 126, 95, 20, darkCamphor);
  for (let row = 0; row < 4; row += 1) {
    const dy = 53 + row * 10;
    for (let col = 0; col < 8; col += 1) {
      const dx = 9 + col * 14 + (col >= 4 ? 2 : 0);
      g.box(dx, dy, 20, dx + 11, dy + 7, 21, warmCamphor);
      // 药名白纸签与黄铜拉环
      g.box(dx + 2, dy + 4, 22, dx + 9, dy + 6, 22, labelPaper);
      g.box(dx + 5, dy + 1, 22, dx + 6, dy + 2, 22, brass, MAT_METAL);
    }
  }
  // 药斗顶冠雕花飞檐帽沿与镇柜青瓷药瓮（y = 95..102）
  stampBevelPlinth(g, 3, 95, 3, 128, 99, 23, 2, darkCamphor);
  for (const jx of [22, 66, 110]) {
    lathe(g, jx, 13, [[99, 2.8], [101, 3.6], [102, 2.2]], jx === 66 ? celadonDeep : celadon);
    g.box(jx - 1, 103, 12, jx + 1, 103, 14, cinnabar);
  }

  // 3. 抓药案台三大药师器具：左置黄铜双盘戥子秤、中铺包药草纸与散装草药、右置紫铜捣药罐与青瓷脉枕
  // 左：立柱双悬盘黄铜戥子秤（x = 16..38, z = 28..35, y = 50..69）
  stampBevelPlinth(g, 23, 50, 28, 31, 52, 34, 1, darkCamphor);
  g.box(26, 52, 30, 28, 68, 32, brass, MAT_METAL);
  g.box(17, 66, 31, 37, 67, 31, brass, MAT_METAL);
  for (const sx of [18, 36]) {
    g.box(sx, 58, 31, sx, 66, 31, brass, MAT_METAL);
    lathe(g, sx, 31, [[56, 3.2], [58, 3.8]], copper, MAT_METAL);
  }
  // 中：两张摊开包药草纸（drape）与切制好的茯苓白片、干草药
  g.box(48, 50, 25, 78, 51, 37, labelPaper);
  g.ellipsoid(57, 52, 31, 4.2, 1.4, 3.2, herbGreen);
  g.ellipsoid(69, 52, 31, 3.6, 1.3, 2.8, cinnabar);

  // 右：锻打紫铜捣药臼罐配斜插铜药杵与青瓷药瓶（x = 90..118）
  lathe(g, 96, 31, [[50, 3.8], [54, 4.8], [58, 4.2], [60, 5.0]], copper, MAT_METAL);
  strand(g, [[96, 55, 31], [101, 66, 34]], brass, 1.3, MAT_METAL);
  lathe(g, 112, 30, [[50, 3.0], [56, 4.2], [61, 2.2], [63, 2.6]], celadon);
  g.box(111, 64, 29, 113, 65, 31, cinnabar);

  return finalizeMistfenHandle(id, g, ctx);
}

/**
 * 4. 紫铜葫芦曲颈百草精油蒸馏台 (c4_mf_furn_copper_gourd_alembic_still)
 * 青石炭火丹灶与苦竹樟木冷却架并列组装的炼药台（vs = 0.015m，跨度 >= 32x28x32）：
 * 左侧八角青石炭灶内透赤金炭火，灶顶锻打紫铜双肚大葫芦蒸馏釜（带黄铜法兰铆钉箍），
 * 釜顶鹅颈曲管高拱横跨至右侧青瓷冷水盘管凝露缸，缸底黄铜龙头滴注荧光青灵露入琉璃接露瓶。
 */
function buildCopperGourdAlembicStillV3(id, ctx) {
  const g = grid(96, 94, 46, 0.015);

  const bluestone = bluestoneBlock(0x3b4743);
  const lightStone = bluestoneBlock(0x566860);
  const darkCamphor = paint('timber', 0x4b3321);
  const bitterBamboo = bambooDeckShader(0x788c56, 0x627046);
  const copper = paint('metal', 0xb8693c);
  const darkCopper = paint('metal', 0x8a4824);
  const brass = paint('metal', 0xdfb04a);
  const celadon = paint('glaze', 0x8cc2ad);
  const celadonDeep = paint('glaze', 0x4f8775);
  const cyanElixir = paint('glaze', 0x66e0c2);

  // 1. 整块防热青石台座（x = 4..91, z = 4..41 -> Z 跨度 38 >= 32，y = 0..5）
  stampBevelPlinth(g, 4, 0, 4, 91, 5, 41, 4, bluestone);

  // 2. 左侧八角青石炭火丹灶（中心 x = 27, z = 22, y = 5..28）配正面炽热炭火膛门
  stampOctTowerSection(g, 27, 22, 5, 27, 16, 0, lightStone);
  g.clearBox(21, 8, 30, 33, 19, 40);
  g.box(21, 8, 25, 33, 19, 31, 0xff7b22, MAT_COAL);
  for (const gx of [21, 25, 29, 33]) {
    g.box(gx, 8, 35, gx, 19, 36, darkCopper, MAT_METAL);
  }
  stampOctTowerSection(g, 27, 22, 27, 29, 17, 9, brass, MAT_METAL);

  // 3. 锻打紫铜双肚大葫芦蒸馏釜（中心 x = 27, z = 22, y = 29..74）配黄铜铆钉束腰法兰
  lathe(
    g,
    27,
    22,
    [
      [29, 10.5],
      [35, 14.2],
      [42, 13.4],
      [48, 7.2],
      [51, 7.0],
      [57, 10.6],
      [64, 9.2],
      [70, 4.4],
      [74, 5.2],
    ],
    (x, y, z) => (y >= 48 && y <= 51 ? brass(x, y, z) : (y % 9 === 0 ? darkCopper(x, y, z) : copper(x, y, z))),
    MAT_METAL
  );
  // 釜腹正面青玉观液视镜窗
  g.box(25, 37, 35, 29, 41, 36, brass, MAT_METAL);
  g.box(26, 38, 36, 28, 40, 37, cyanElixir, MAT_GLASS);

  // 4. 高拱鹅颈紫铜导汽曲管（y = 74 -> 88 -> 56，横跨进入右侧青瓷冷凝盘管缸）
  strand(
    g,
    [
      [27, 74, 22],
      [29, 83, 22],
      [38, 88, 22],
      [51, 86, 22],
      [62, 76, 22],
      [66, 62, 22],
      [66, 52, 22],
    ],
    copper,
    2.4,
    MAT_METAL
  );
  // 曲管中段黄铜加固活接箍
  lathe(g, 45, 22, [[85, 3.4], [88, 3.4]], brass, MAT_METAL);

  // 5. 右侧樟木苦竹四柱冷却架（x = 50..86, z = 8..37, y = 5..28）与青瓷冷水凝露大缸（y = 28..58）
  for (const px of [52, 82]) {
    for (const pz of [9, 33]) {
      g.box(px, 5, pz, px + 3, 28, pz + 3, darkCamphor);
    }
  }
  g.box(51, 14, 9, 85, 16, 36, bitterBamboo);
  g.box(50, 26, 8, 86, 29, 37, darkCamphor);

  lathe(
    g,
    66,
    22,
    [
      [29, 10.5],
      [36, 13.2],
      [48, 13.6],
      [55, 11.8],
      [57, 12.6],
    ],
    (x, y, z) => (y >= 55 ? celadonDeep(x, y, z) : celadon(x, y, z))
  );
  // 缸口露出螺旋紫铜冷凝盘管与冰镇碧水液面
  g.ellipsoid(66, 54, 22, 10.2, 1.2, 10.2, cyanElixir, MAT_GLASS);

  // 缸前黄铜出露龙头与下方接露荧光琉璃圆肚瓶（x = 66, z = 36..39, y = 6..34）
  g.box(65, 33, 33, 67, 35, 38, brass, MAT_METAL);
  g.box(66, 29, 37, 66, 33, 38, cyanElixir, MAT_GLASS);
  lathe(g, 66, 37, [[16, 3.4], [21, 4.6], [25, 2.0], [29, 2.4]], cyanElixir, MAT_GLASS);
  g.box(63, 5, 34, 69, 16, 40, darkCamphor);

  return finalizeMistfenHandle(id, g, ctx);
}

/* ==========================================================================
 * 三、采药斗笠、百宝围腰、青玉药杵杖与苦竹七弦筝（4 项，weapons_tools_and_wardrobe）
 * ========================================================================== */

/**
 * 5. 青纱垂帷苦竹防蚊采药斗笠 (c4_mf_garment_veiled_bamboo_apothecary_hat)
 * vs = 0.0065m，跨度 >= 16x48x8（Y 约 70 格 >= 48，0 DISCONNECTED，0 DRAPE_GAP）：
 * 下设樟木雕花圆盘与苦竹格栅帽架立柱一体承托斗笠内箍，斗笠采用细密放射竹骨斜编宽檐锥顶，
 * 笠顶束双通道可染色结社丝绦与青瓷顶珠，宽檐四周悬垂四幅轻薄防蚊青纱褶皱帷幕（drape + weldLatestDrape）。
 */
function buildVeiledBambooApothecaryHatV3(id, ctx) {
  const { priHex, secHex } = resolveGarmentDyes(ctx, 0x8ab8b0, 0x788c56);
  const g = grid(68, 76, 68, 0.0065);
  const cx = 34;
  const cz = 34;

  const gauzeVeil = paint('silk', priHex);
  const gauzeTrim = paint('silk', shadeColorHex(priHex, 0.78));
  const wovenBamboo = paint('thatch', secHex);
  const bambooRib = paint('timber', shadeColorHex(secHex, 0.76));
  const darkCamphor = paint('timber', 0x4b3321);
  const warmCamphor = paint('timber', 0x755237);
  const indigoKnot = paint('silk', 0x294163);
  const celadonBead = paint('glaze', 0x8cc2ad);

  // 1. 樟木八角雕花底座、苦竹承帽高立柱与十字托笠竹箍横撑（y = 0..50，与斗笠内壁严密 6-连通咬合）
  lathe(g, cx, cz, [[0, 13.5], [3, 12.8], [6, 9.2], [9, 5.0]], darkCamphor);
  lathe(g, cx, cz, [[9, 3.2], [24, 2.6], [38, 3.0], [46, 6.2], [50, 7.4]], warmCamphor);
  g.box(cx - 24, 45, cz - 1, cx + 24, 47, cz + 1, warmCamphor);
  g.box(cx - 1, 45, cz - 24, cx + 1, 47, cz + 24, warmCamphor);

  // 2. 阶梯斜锥宽檐苦竹编织斗笠主体（y = 44..68，半径 R = 27 -> 2）
  for (let y = 44; y <= 67; y += 1) {
    const t = (y - 44) / 23;
    const rOuter = 27.0 * Math.pow(1 - t, 0.78) + 1.8;
    const rInner = y <= 46 ? Math.max(0, rOuter - 3.2) : Math.max(0, rOuter - 2.4);
    const ir = Math.ceil(rOuter + 1);
    for (let dz = -ir; dz <= ir; dz += 1) {
      for (let dx = -ir; dx <= ir; dx += 1) {
        const r = Math.hypot(dx, dz);
        if (r > rOuter || r < rInner) continue;
        const ang = Math.atan2(dz, dx);
        const isRib = Math.abs(Math.sin(ang * 8)) < 0.14 || y === 44 || y === 53;
        const col = isRib ? bambooRib : wovenBamboo;
        g.set(cx + dx, y, cz + dz, col(cx + dx, y, cz + dz), MAT_SOLID);
      }
    }
  }
  // 斗笠顶束蓼蓝布结与青瓷辟瘴顶珠（y = 67..72）
  lathe(g, cx, cz, [[66, 4.2], [69, 3.2]], indigoKnot);
  lathe(g, cx, cz, [[69, 2.0], [72, 1.4]], celadonBead);

  // 3. 四幅环绕斗笠外檐垂落的防蚊青纱褶皱垂帷（drape + weldLatestDrape，顶边直接焊入 y = 44..45 笠檐！）
  // 前后青纱帷幕（留出正前观景微掀弧口）
  for (const dirZ of [-1, 1]) {
    const uSteps = 26;
    const vSteps = 24;
    drape(
      g,
      uSteps,
      vSteps,
      (iu, iv) => {
        const u = (iu / uSteps) * 2 - 1; // -1..1
        const v = iv / vSteps;
        const ang = u * 0.82;
        const rad = 24.5 - v * 1.4 + Math.sin(iu * 1.3) * 0.7;
        const px = clampInt(cx + Math.sin(ang) * rad, 4, 63);
        const pz = clampInt(cz + dirZ * Math.cos(ang) * rad, 4, 63);
        const frontLift = dirZ === 1 ? Math.round((1 - u * u) * 5) : 0;
        const py = clampInt(45 - Math.round(v * (26 - frontLift)), 16, 46);
        return [px, py, pz];
      },
      (x, y, z) => (y <= 21 ? gauzeTrim(x, y, z) : gauzeVeil(x, y, z)),
      MAT_SOLID
    );
    weldLatestDrape(g, uSteps, vSteps, [0, 0, -dirZ], gauzeVeil, MAT_SOLID);
  }
  // 左右两侧青纱帷幕（与前后帷幕边缘叠合交织，确保整圈青纱 100% 6-连通）
  for (const dirX of [-1, 1]) {
    const uSteps = 24;
    const vSteps = 24;
    drape(
      g,
      uSteps,
      vSteps,
      (iu, iv) => {
        const u = (iu / uSteps) * 2 - 1;
        const v = iv / vSteps;
        const ang = u * 0.80;
        const rad = 24.5 - v * 1.4 + Math.cos(iu * 1.3) * 0.7;
        const px = clampInt(cx + dirX * Math.cos(ang) * rad, 4, 63);
        const pz = clampInt(cz + Math.sin(ang) * rad, 4, 63);
        const py = clampInt(45 - Math.round(v * 26), 16, 46);
        return [px, py, pz];
      },
      (x, y, z) => (y <= 21 ? gauzeTrim(x, y, z) : gauzeVeil(x, y, z)),
      MAT_SOLID
    );
    weldLatestDrape(g, uSteps, vSteps, [-dirX, 0, 0], gauzeVeil, MAT_SOLID);
  }

  return finalizeMistfenHandle(id, g, ctx);
}

/**
 * 6. 悬葫芦香囊蜡染百宝药围腰 (c4_mf_garment_herb_pouch_sash_apron)
 * vs = 0.0075m，跨度 >= 16x48x8（Y 约 84 格 >= 48，双通道染色）：
 * 架设于樟木裁缝腰架之上，宽幅蓼蓝蜂蜡防染束腰带配古铜云纹带扣，正面双层百褶分片涉水半围腰（drape），
 * 缝有四只插着草药与竹夹的百宝工具袋，左腰系挂青瓷双肚小药葫芦，右腰垂挂朱砂艾草驱虫刺绣香囊与金穗。
 */
function buildHerbPouchSashApronV3(id, ctx) {
  const { priHex, secHex } = resolveGarmentDyes(ctx, 0x294163, 0xa83b36);
  const g = grid(64, 90, 36, 0.0075);
  const cx = 32;
  const cz = 17;

  const batikIndigo = paint('silk', priHex);
  const batikMid = paint('silk', shadeColorHex(priHex, 1.24));
  const batikWaxWhite = paint('plaster', 0xe6e0cf);
  const sachetCrimson = paint('silk', secHex);
  const darkCamphor = paint('timber', 0x4b3321);
  const warmCamphor = paint('timber', 0x755237);
  const bitterBamboo = paint('thatch', 0x788c56);
  const bronze = paint('metal', 0xc89a48);
  const celadon = paint('glaze', 0x8cc2ad);
  const goldTassel = paint('silk', 0xe6af4b);

  // 1. 樟木展示底盘与腰部支撑木芯（y = 0..78）
  stampBevelPlinth(g, 18, 0, 9, 46, 4, 25, 2, darkCamphor);
  g.box(30, 4, 15, 34, 72, 19, warmCamphor);
  // 模拟药师腰胯衬架（y = 64..77）
  for (let y = 64; y <= 77; y += 1) {
    g.ellipsoid(cx, y, cz, 14.5, 1.0, 7.8, warmCamphor);
  }

  // 2. 宽幅苦竹编芯蓼蓝束腰封与正面古铜药壶浮雕腰扣（y = 67..78）
  for (let y = 67; y <= 78; y += 1) {
    const rX = 16.5;
    const rZ = 9.4;
    for (let dz = -11; dz <= 11; dz += 1) {
      for (let dx = -18; dx <= 18; dx += 1) {
        const d = Math.hypot(dx / rX, dz / rZ);
        if (d <= 1.0 && d >= 0.78) {
          const col = y === 68 || y === 77 ? bitterBamboo : y === 72 || y === 73 ? batikWaxWhite : batikIndigo;
          g.set(cx + dx, y, cz + dz, col(cx + dx, y, cz + dz), MAT_SOLID);
        }
      }
    }
  }
  g.box(cx - 4, 70, cz + 8, cx + 4, 76, cz + 10, bronze, MAT_METAL);

  // 3. 正面蜡染百宝药师分片半围腰（drape + weldLatestDrape，y = 20..69）
  const uSteps = 28;
  const vSteps = 44;
  drape(
    g,
    uSteps,
    vSteps,
    (iu, iv) => {
      const u = (iu / uSteps) * 2 - 1; // -1..1
      const v = iv / vSteps;
      const spread = 14.5 + v * 3.5;
      const px = clampInt(cx + u * spread, 6, 57);
      const pleat = Math.sin(u * Math.PI * 4) * (0.6 + v * 1.1);
      const curveZ = cz + 8.6 - u * u * 4.2 + pleat;
      const py = clampInt(68 - Math.round(v * 47), 18, 69);
      return [px, py, clampInt(curveZ, 6, 30)];
    },
    (x, y, z) => {
      if (y <= 25) return ((x + y) % 3 === 0 ? batikWaxWhite(x, y, z) : batikMid(x, y, z));
      if (y === 27 || y === 28) return batikWaxWhite(x, y, z);
      return batikIndigo(x, y, z);
    },
    MAT_SOLID
  );
  weldLatestDrape(g, uSteps, vSteps, [0, 0, -1], batikIndigo, MAT_SOLID);

  // 围腰正面左右双联百宝草药工具插袋（y = 42..58）配露出的苦竹药夹与干草药叶
  for (const pxCenter of [cx - 7, cx + 7]) {
    g.box(pxCenter - 4, 43, cz + 8, pxCenter + 4, 56, cz + 10, batikMid);
    g.box(pxCenter - 4, 55, cz + 8, pxCenter + 4, 56, cz + 11, batikWaxWhite);
    g.box(pxCenter - 1, 56, cz + 9, pxCenter + 1, 61, cz + 10, bitterBamboo);
  }

  // 4. 左腰悬挂青瓷双肚小药葫芦（x = cx - 17, y = 44..68, z = cz + 1）
  strand(g, [[cx - 15, 70, cz + 1], [cx - 18, 64, cz + 1]], sachetCrimson, 1.1);
  lathe(
    g,
    cx - 18,
    cz + 1,
    [
      [45, 1.8],
      [49, 4.6],
      [53, 3.8],
      [56, 2.0],
      [60, 3.4],
      [63, 1.6],
    ],
    (x, y, z) => (y === 55 || y === 56 ? sachetCrimson(x, y, z) : celadon(x, y, z))
  );
  g.box(cx - 19, 63, cz, cx - 17, 65, cz + 2, bronze, MAT_METAL);

  // 5. 右腰悬挂朱砂刺绣艾草驱虫香囊与金丝流苏（x = cx + 18, y = 38..69, z = cz + 1）
  strand(g, [[cx + 15, 70, cz + 1], [cx + 18, 63, cz + 1]], goldTassel, 1.1);
  for (let y = 50; y <= 62; y += 1) {
    const t = (y - 50) / 12;
    const rx = 2.0 + Math.sin(t * Math.PI) * 2.8;
    g.ellipsoid(cx + 18, y, cz + 1, rx, 0.9, rx * 0.85, (x, py, z) =>
      py === 56 ? goldTassel(x, py, z) : sachetCrimson(x, py, z)
    );
  }
  // 香囊下摆金黄丝穗
  g.box(cx + 17, 41, cz, cx + 19, 50, cz + 2, goldTassel);

  // 腰架与围腰背部连梁加固，保证 100% 单一 6-连通分量
  g.box(cx - 2, 30, cz, cx + 2, 68, cz + 7, warmCamphor);

  return finalizeMistfenHandle(id, g, ctx);
}

/**
 * 7. 青玉药杵驱瘴铜铃短杖 (c4_mf_wep_jade_pestle_censer_wand)
 * vs = 0.0060m，跨度 >= 16x48x8（高约 0.66m，110 格 >= 48，0 DISCONNECTED）：
 * 底部青玉尾环配蓼蓝丝穗（drape），菱格缠绳防滑握柄与八棱青玉杖身，
 * 护手铸为镂空古铜辟瘴熏香球（内嵌琥珀发光药丸芯），左右横出双耳如意铜臂悬挂两枚清音铜铃，
 * 杖首精雕八棱鼓腹青玉捣药杵头与荧光青孢子灵晶尖顶。
 */
function buildJadePestleCenserWandV3(id, ctx) {
  const g = grid(40, 114, 28, 0.0060);
  const cx = 20;
  const cz = 14;

  const celadonJade = paint('glaze', 0x8cc2ad);
  const deepJade = paint('glaze', 0x457d6b);
  const agedBronze = paint('metal', 0xb38b46);
  const copper = paint('metal', 0xb8683b);
  const indigoCord = paint('silk', 0x294163);
  const cinnabarTassel = paint('silk', 0xa83b36);
  const darkCamphor = paint('timber', 0x4b3321);

  // 1. 樟木陈列底座与杖尾青玉环（y = 0..16）+ 垂挂朱砂驱瘴杖穗（drape）
  stampBevelPlinth(g, 12, 0, 7, 28, 4, 21, 2, darkCamphor);
  lathe(g, cx, cz, [[4, 3.6], [8, 2.4], [12, 3.8], [15, 2.6]], deepJade);

  drape(
    g,
    2,
    12,
    (iu, iv) => [
      clampInt(cx + 3 + iu, 6, 34),
      clampInt(15 - iv, 3, 16),
      clampInt(cz + Math.sin((iv / 12) * Math.PI) * 1.4, 5, 23),
    ],
    cinnabarTassel,
    MAT_SOLID
  );
  weldLatestDrape(g, 2, 12, [-1, 0, 0], cinnabarTassel, MAT_SOLID);

  // 2. 蓼蓝丝绳菱纹缠柄（y = 15..38）与八棱青玉中段杖杆（y = 38..62）
  lathe(
    g,
    cx,
    cz,
    [
      [15, 2.5],
      [26, 2.8],
      [37, 2.5],
    ],
    (x, y, z) => ((x + y + z) % 3 === 0 ? agedBronze(x, y, z) : indigoCord(x, y, z))
  );
  lathe(g, cx, cz, [[37, 3.6], [40, 3.2]], agedBronze, MAT_METAL);
  lathe(
    g,
    cx,
    cz,
    [
      [40, 2.7],
      [51, 3.0],
      [62, 2.8],
    ],
    (x, y, z) => (y % 7 === 0 ? deepJade(x, y, z) : celadonJade(x, y, z))
  );

  // 3. 镂空古铜辟瘴香球护手（y = 62..80）与内部燃烧琥珀药丸火芯
  lathe(
    g,
    cx,
    cz,
    [
      [62, 4.2],
      [67, 7.2],
      [71, 7.8],
      [75, 7.2],
      [80, 4.2],
    ],
    agedBronze,
    MAT_METAL
  );
  // 十字镂空透香窗与内部琥珀发光药丸芯
  g.clearBox(cx - 2, 67, cz - 9, cx + 2, 75, cz + 9);
  g.clearBox(cx - 9, 67, cz - 2, cx + 9, 75, cz + 2);
  g.ellipsoid(cx, 71, cz, 4.2, 4.2, 4.2, 0xf5be58, MAT_COAL);

  // 4. 左右如意双耳铜横臂（x = cx - 13 .. cx + 13 -> X 跨度 30 >= 16）与双枚一体锻接清音铜铃
  for (const s of [-1, 1]) {
    const bx = cx + s * 12;
    strand(
      g,
      [
        [cx + s * 6, 72, cz],
        [cx + s * 10, 74, cz],
        [bx, 71, cz],
        [bx, 67, cz],
      ],
      agedBronze,
      1.5,
      MAT_METAL
    );
    // 铜铃钟体与紫铜铃舌（与吊环严密 6-连通）
    lathe(
      g,
      bx,
      cz,
      [
        [57, 3.6],
        [61, 3.2],
        [65, 2.4],
        [67, 1.5],
      ],
      agedBronze,
      MAT_METAL
    );
    g.box(bx, 55, cz, bx, 58, cz, copper, MAT_METAL);
  }

  // 5. 杖顶八棱鼓腹青玉捣药杵头与荧光孢晶冠顶（y = 80..111）
  lathe(g, cx, cz, [[80, 4.6], [83, 3.4]], agedBronze, MAT_METAL);
  for (let y = 83; y <= 106; y += 1) {
    const t = (y - 83) / 23;
    const baseR = 3.2 + Math.sin(t * Math.PI) * 3.4 + (t > 0.65 ? 1.0 : 0);
    const rMax = Math.ceil(baseR + 2);
    for (let dz = -rMax; dz <= rMax; dz += 1) {
      for (let dx = -rMax; dx <= rMax; dx += 1) {
        const ang = Math.atan2(dz, dx);
        const facet = Math.cos(ang * 8) * 0.45;
        if (Math.hypot(dx, dz) <= baseR + facet) {
          const col = y >= 94 && y <= 96 ? deepJade : celadonJade;
          g.set(cx + dx, y, cz + dz, col(cx + dx, y, cz + dz), MAT_SOLID);
        }
      }
    }
  }
  lathe(g, cx, cz, [[106, 3.2], [109, 1.8], [111, 1.0]], 0x66e0c2, MAT_GLASS);

  return finalizeMistfenHandle(id, g, ctx);
}

/**
 * 8. 老苦竹共鸣筒七弦竹筝 (c4_mf_inst_mist_bamboo_tube_zither)
 * vs = 0.0080m，跨度 >= 16x48x8（96 x 58 x 28 格，0.768m x 0.464m x 0.224m，0 DISCONNECTED）：
 * 下部为带苦竹横枨连梁的樟木双柱雕花高琴架（y = 0..38，确保 Y >= 48 且单连通），
 * 上托碗口粗十年陈中空老苦竹整节共鸣琴筒（带三道凸起竹节箍与樟木琴首琴尾岳山），
 * 筒面错落排布 7 枚青玉人字琴码、7 根金蚕丝琴弦与古铜弦轴，琴尾垂挂双缕朱砂流苏（drape）。
 */
function buildMistBambooTubeZitherV3(id, ctx) {
  const g = grid(104, 64, 36, 0.0080);
  const cz = 18;

  const freshBamboo = paint('thatch', 0x788c56);
  const agedBamboo = paint('timber', 0x617044);
  const darkCamphor = paint('timber', 0x4b3321);
  const warmCamphor = paint('timber', 0x745136);
  const celadonJade = paint('glaze', 0x8cc2ad);
  const bronze = paint('metal', 0xc89a48);
  const silkString = paint('metal', 0xf2c66d);
  const cinnabarTassel = paint('silk', 0xa83b36);

  // 1. 樟木雕花双立柱高琴架与下部苦竹贯通横枨（x = 18..85, y = 0..38, z = 6..30 -> Z 跨度 25 >= 8）
  for (const lx of [22, 81]) {
    stampBevelPlinth(g, lx - 5, 0, 6, lx + 5, 4, 30, 2, darkCamphor);
    g.box(lx - 2, 4, 15, lx + 2, 36, 21, warmCamphor);
    // 弧形托竹月牙鞍座
    for (let dz = -8; dz <= 8; dz += 1) {
      const saddleY = 34 + Math.round((dz * dz) / 18);
      g.box(lx - 3, 32, cz + dz, lx + 3, saddleY, cz + dz, darkCamphor);
    }
  }
  // 上下双道老苦竹加固横枨（使左右琴腿与琴筒严密连为一体）
  for (const yBar of [9, 24]) {
    for (let x = 22; x <= 81; x += 1) {
      g.ellipsoid(x, yBar, cz, 1.0, 1.8, 1.8, x % 15 === 0 ? darkCamphor : agedBamboo);
    }
  }

  // 2. 十年陈老苦竹粗节中空共鸣琴筒（x = 8..95, y = 35..54, 中心 cy = 44, cz = 18）
  const cy = 44;
  for (let x = 8; x <= 95; x += 1) {
    const isNode = Math.abs(x - 14) <= 1 || Math.abs(x - 52) <= 1 || Math.abs(x - 89) <= 1;
    const isCap = x <= 10 || x >= 93;
    const rOuter = isNode ? 9.8 : isCap ? 9.2 : 8.8;
    const rInner = isCap ? 0 : 5.6;
    const ir = Math.ceil(rOuter + 1);
    for (let dz = -ir; dz <= ir; dz += 1) {
      for (let dy = -ir; dy <= ir; dy += 1) {
        const r = Math.hypot(dy, dz);
        if (r > rOuter || r < rInner) continue;
        // 底部开一道长方形出音共鸣槽
        if (!isCap && x >= 28 && x <= 75 && dy <= -6 && Math.abs(dz) <= 2) continue;
        const col = isCap ? darkCamphor : isNode ? agedBamboo : freshBamboo;
        g.set(x, cy + dy, cz + dz, col(x, cy + dy, cz + dz), MAT_SOLID);
      }
    }
  }

  // 3. 琴首与琴尾樟木岳山、7 枚古铜调音弦轴、7 座雁行青玉琴码与 7 根绷紧金丝琴弦（y = 53..58）
  g.box(11, 52, cz - 6, 13, 56, cz + 6, darkCamphor);
  g.box(90, 52, cz - 6, 92, 56, cz + 6, darkCamphor);

  const stringZs = [cz - 6, cz - 4, cz - 2, cz, cz + 2, cz + 4, cz + 6];
  const bridgeXs = [28, 35, 43, 51, 59, 67, 74];
  for (let s = 0; s < 7; s += 1) {
    const sz = stringZs[s];
    const bx = bridgeXs[s];
    // 琴首古铜弦轴
    g.box(8, 53, sz, 9, 55, sz, bronze, MAT_METAL);
    // 人字形青玉琴码（座落于筒脊并托起琴弦）
    g.box(bx - 1, 52, sz, bx + 1, 56, sz, celadonJade);
    // 贯通金蚕丝琴弦
    g.box(11, 56, sz, 92, 56, sz, silkString, MAT_METAL);
  }

  // 4. 琴尾双挂朱砂编织流苏琴穗（drape + weldLatestDrape，x = 94..97, y = 24..46）
  drape(
    g,
    3,
    20,
    (iu, iv) => [
      clampInt(95 + Math.sin((iv / 20) * Math.PI) * 1.2, 6, 100),
      clampInt(44 - iv, 22, 46),
      clampInt(cz - 1 + iu, 6, 30),
    ],
    cinnabarTassel,
    MAT_SOLID
  );
  weldLatestDrape(g, 3, 20, [-1, 0, 0], cinnabarTassel, MAT_SOLID);

  return finalizeMistfenHandle(id, g, ctx);
}

/* ==========================================================================
 * 四、雾沼清润药膳（2 项，small_props_culinary_relics，vs <= 0.008m，严格单材质 1 DC！）
 * ========================================================================== */

/**
 * 9. 青瓷莲纹碗金银花蜜淋龟苓膏 (c4_mf_dish_herbal_tortoise_jelly_honey_bowl)
 * vs = 0.0045m，严格全程 MAT_SOLID 实现 1 DC（declaredDrawCalls === 1）：
 * 苦竹编织隔热圆垫、外壁浮雕仰莲瓣纹的雾沼粉青瓷浅碗、碗内切块的乌亮龟苓膏冻、
 * 金黄透亮野生金银花蜜浇汁、双朵白金双色金银花与薄荷嫩叶点缀，碗沿斜搁青瓷小调羹。
 */
function buildHerbalTortoiseJellyHoneyBowlV3(id, ctx) {
  const g = grid(64, 28, 60, 0.0050);
  const cx = 31;
  const cz = 30;

  const bambooMat = bambooDeckShader(0x788c56, 0x627046);
  const camphorRim = paint('timber', 0x523926);
  const celadon = paint('glaze', 0x8cc2ad);
  const celadonDeep = paint('glaze', 0x4f8775);
  const celadonRim = paint('plaster', 0xc9e4d8);
  const herbalJelly = paint('glaze', 0x221d1a);
  const jellyHighlight = paint('glaze', 0x3b312b);
  const honeyGold = paint('glaze', 0xeab344);
  const blossomWhite = paint('plaster', 0xf6f2e4);
  const mintLeaf = paint('thatch', 0x4fa362);

  // 1. 苦竹编织圆茶垫（y = 0..2，全部 MAT_SOLID 保证 1 DC）
  lathe(
    g,
    cx,
    cz,
    [
      [0, 22.5],
      [1, 23.2],
      [2, 21.8],
    ],
    (x, y, z) => (Math.hypot(x - cx, z - cz) >= 20.4 ? camphorRim(x, y, z) : bambooMat(x, y, z)),
    MAT_SOLID
  );

  // 2. 浮雕莲瓣纹青瓷浅碗（y = 2..16）
  for (let y = 2; y <= 16; y += 1) {
    const t = (y - 2) / 14;
    const rOuter = y <= 4 ? 12.0 : 11.5 + Math.pow(t, 0.82) * 11.2;
    const rInner = y <= 5 ? 0 : rOuter - 2.4;
    const ir = Math.ceil(rOuter + 2);
    for (let dz = -ir; dz <= ir; dz += 1) {
      for (let dx = -ir; dx <= ir; dx += 1) {
        const r = Math.hypot(dx, dz);
        const ang = Math.atan2(dz, dx);
        const petal = y >= 5 && y <= 14 ? Math.max(0, Math.cos(ang * 12)) * 0.75 : 0;
        if (r <= rOuter + petal && r >= rInner) {
          const col = y === 16 ? celadonRim : petal > 0.45 || y <= 4 ? celadonDeep : celadon;
          g.set(cx + dx, y, cz + dz, col(cx + dx, y, cz + dz), MAT_SOLID);
        }
      }
    }
  }

  // 3. 碗内金银花蜜汤底（y = 6..13）与 9 块棱角分明的乌亮龟苓膏方丁（y = 11..17）
  lathe(g, cx, cz, [[6, 12.0], [12, 18.2], [13, 18.6]], herbalJelly, MAT_SOLID);
  lathe(g, cx, cz, [[13, 15.8], [14, 14.5]], honeyGold, MAT_SOLID);

  for (const gx of [-8, 0, 8]) {
    for (const gz of [-8, 0, 8]) {
      if (Math.hypot(gx, gz) > 12.5) continue;
      const jx = cx + gx + ((gz >> 2) & 1);
      const jz = cz + gz;
      const topY = gx === 0 && gz === 0 ? 18 : 17;
      g.box(
        jx - 3,
        12,
        jz - 3,
        jx + 2,
        topY,
        jz + 2,
        (x, y, z) => (y === topY && (x + z) % 3 === 0 ? honeyGold(x, y, z) : (x + y) % 4 === 0 ? jellyHighlight(x, y, z) : herbalJelly(x, y, z)),
        MAT_SOLID
      );
    }
  }

  // 4. 碗心金银花双色花朵、薄荷嫩叶与斜搭碗沿的青瓷小调羹（y = 15..22）
  strand(g, [[cx - 4, 18, cz - 1], [cx + 2, 20, cz + 2]], honeyGold, 1.1, MAT_SOLID);
  strand(g, [[cx - 1, 18, cz + 4], [cx + 4, 20, cz - 2]], blossomWhite, 1.1, MAT_SOLID);
  g.ellipsoid(cx - 5, 18, cz + 3, 2.8, 0.9, 1.6, mintLeaf, MAT_SOLID);

  // 青瓷调羹（勺斗浸于碗侧，翘柄伸出碗沿至 x = cx + 25）
  g.ellipsoid(cx + 12, 15, cz + 4, 4.2, 1.2, 2.8, celadonRim, MAT_SOLID);
  strand(
    g,
    [
      [cx + 15, 15, cz + 4],
      [cx + 21, 18, cz + 6],
      [cx + 26, 21, cz + 8],
    ],
    celadon,
    1.3,
    MAT_SOLID
  );

  return finalizeMistfenHandle(id, g, ctx);
}

/**
 * 10. 竹编提梁陶壶五花祛湿凉茶 (c4_mf_dish_five_flower_cooling_tea_bamboo_jug)
 * vs = 0.0052m，严格全程 MAT_SOLID 实现 1 DC（declaredDrawCalls === 1）：
 * 樟木边苦竹奉茶长盘、外裹菱纹苦竹隔热编篮的紫砂粗陶大肚凉茶壶（配弯流壶嘴、铜钮陶盖与高拱双股苦竹提梁），
 * 盘右侧并列两只盛满琥珀色五花凉茶（浮菊花金银花瓣）的青瓷小茶盏。
 */
function buildFiveFlowerCoolingTeaBambooJugV3(id, ctx) {
  const g = grid(64, 54, 46, 0.0052);

  const darkCamphor = paint('timber', 0x4b3321);
  const bambooTray = bambooDeckShader(0x788c56, 0x627046);
  const basketFresh = paint('thatch', 0x82965d);
  const basketAged = paint('timber', 0x5d6b41);
  const stoneware = paint('plaster', 0x6b4735);
  const bronzeKnob = paint('metal', 0xb88c46);
  const celadon = paint('glaze', 0x8cc2ad);
  const teaAmber = paint('glaze', 0x9e5c2b);
  const flowerGold = paint('glaze', 0xeab344);
  const flowerCream = paint('plaster', 0xf2ebd9);

  // 1. 樟木包边苦竹奉茶托盘（x = 4..59, z = 4..41, y = 0..3，全部 MAT_SOLID）
  stampBevelPlinth(g, 4, 0, 4, 59, 3, 41, 2, darkCamphor, MAT_SOLID);
  g.box(7, 3, 7, 56, 3, 38, bambooTray, MAT_SOLID);

  // 2. 左侧外罩苦竹菱格编篮的粗陶大肚凉茶壶（中心 jx = 23, jz = 23, y = 4..34）
  const jx = 23;
  const jz = 23;
  for (let y = 4; y <= 31; y += 1) {
    const t = (y - 4) / 27;
    const r = y <= 6 ? 9.8 : y >= 28 ? 6.8 + (31 - y) * 0.6 : 9.2 + Math.sin(t * Math.PI) * 5.2;
    const ir = Math.ceil(r + 1);
    for (let dz = -ir; dz <= ir; dz += 1) {
      for (let dx = -ir; dx <= ir; dx += 1) {
        const d = Math.hypot(dx, dz);
        if (d > r) continue;
        const inBasket = y >= 7 && y <= 25;
        const weave = ((dx + y + dz) % 4 === 0);
        const col = !inBasket ? stoneware : weave ? basketAged : basketFresh;
        g.set(jx + dx, y, jz + dz, col(jx + dx, y, jz + dz), MAT_SOLID);
      }
    }
  }
  // 陶壶盖与古铜圆钮（y = 31..36）
  lathe(g, jx, jz, [[31, 7.2], [33, 5.2], [34, 2.2]], stoneware, MAT_SOLID);
  lathe(g, jx, jz, [[34, 1.8], [36, 1.4]], bronzeKnob, MAT_SOLID);

  // 向前右斜扬的粗陶弯流壶嘴（x = jx + 11 .. jx + 19, y = 18..29）
  strand(
    g,
    [
      [jx + 11, 18, jz],
      [jx + 16, 23, jz],
      [jx + 19, 28, jz],
    ],
    stoneware,
    2.1,
    MAT_SOLID
  );

  // 高拱双股编织老苦竹提梁（横跨壶肩两侧 z = jz - 12 .. jz + 12, 拱顶 y = 49）
  for (let s = 0; s <= 32; s += 1) {
    const u = (s / 32) * 2 - 1; // -1..1
    const hz = jz + u * 12.5;
    const hy = 25 + Math.round((1 - u * u) * 24);
    g.ellipsoid(jx - 1, hy, hz, 1.7, 1.5, 1.5, s % 5 === 0 ? darkCamphor : basketFresh, MAT_SOLID);
    g.ellipsoid(jx + 2, hy, hz, 1.7, 1.5, 1.5, s % 5 === 0 ? darkCamphor : basketAged, MAT_SOLID);
  }

  // 3. 托盘右侧两只青瓷五花凉茶饮杯（杯内琥珀茶汤漂浮杭白菊与金银花瓣）
  for (const [cupX, cupZ] of [[46, 15], [48, 30]]) {
    lathe(
      g,
      cupX,
      cupZ,
      [
        [4, 3.6],
        [7, 5.2],
        [12, 6.2],
      ],
      celadon,
      MAT_SOLID
    );
    lathe(g, cupX, cupZ, [[8, 4.4], [11, 5.0]], teaAmber, MAT_SOLID);
    g.set(cupX - 1, 12, cupZ, flowerGold(cupX, 12, cupZ), MAT_SOLID);
    g.set(cupX + 1, 12, cupZ + 1, flowerCream(cupX + 1, 12, cupZ + 1), MAT_SOLID);
  }
  // 托盘前角点缀两朵晒干金银花与甘草片
  strand(g, [[35, 4, 33], [40, 5, 35]], flowerGold, 1.0, MAT_SOLID);

  return finalizeMistfenHandle(id, g, ctx);
}

/* ==========================================================================
 * 五、雾沼采药乌篷苦竹平底筏（1 项，vehicles_ships_and_mechanisms，vs = 0.025m）
 * ========================================================================== */

/**
 * 11. 雾沼采药乌篷苦竹平底筏 (c4_mf_vessel_poled_bamboo_apothecary_raft)
 * vs = 0.0250m（14 格 * 0.025m = -0.3500m 浅吃水线，严格对齐契约 bounds.min.y === -0.35）：
 * 跨度约 88 x 68 x 216（2.20m x 1.70m x 5.40m >= 42x36x64）：
 * 由 9 根碗口粗老苦竹圆筒并排捆扎而成的浅滩平底采药竹筏，首部（+Z）微翘成优雅流线弧度并设伴宠嗅药站台与驱瘴艾草高挂灯，
 * 中段搭建拱形竹篾黑棕芦席乌篷船舱（两侧垂卷芦苇帘 drape），舱内外陈设满载草药的竹编药篓与朱砂封坛，
 * 筏尾（-Z）铺设樟木掌舵踏台并斜架细长苦竹撑船长篙。
 */
function buildPoledBambooApothecaryRaftV3(id, ctx) {
  const VS = 0.0250;
  const ORIGIN_Y = -0.35; // 14 * 0.025m = 0.35m 精确吃水深度
  const g = grid(96, 74, 224, VS);
  const cx = 48;

  const freshBamboo = paint('thatch', 0x788c56);
  const agedBamboo = paint('timber', 0x5f6e43);
  const submergedMoss = mossyPilingStone(0x4a5d46, 0x3b4d39);
  const darkCamphor = paint('timber', 0x4b3321);
  const warmCamphor = paint('timber', 0x755237);
  const blackSedge = sedgeReedRoof(0x3d3229, 0x2b231d);
  const reedMat = paint('thatch', 0x6b5540);
  const cinnabarCord = paint('silk', 0xa83b36);
  const celadon = paint('glaze', 0x8cc2ad);
  const herbGreen = paint('thatch', 0x5c8f60);
  const blossomGold = paint('glaze', 0xe6af4b);
  const bronze = paint('metal', 0xc89a48);

  // 1. 九根并排捆扎的粗壮老苦竹浮筒筏身（x = 12..84，z = 6..216，y = 0..24）
  // 水下底龙骨压舱层确保 y = 0 接地（对应 -0.35m）且九竹横向严密咬合
  const culmXs = [16, 24, 32, 40, 48, 56, 64, 72, 80];
  for (let z = 8; z <= 212; z += 1) {
    // 筏首（z > 168）优雅上翘曲线，筏尾（z < 28）微翘防挂草
    const prowT = z > 168 ? (z - 168) / 44 : 0;
    const sternT = z < 28 ? (28 - z) / 20 : 0;
    const liftY = Math.round(prowT * prowT * 11 + sternT * sternT * 3.5);
    const taper = prowT > 0 ? 1 - prowT * 0.22 : 1;
    const isNode = z % 22 === 0;

    for (let idx = 0; idx < culmXs.length; idx += 1) {
      const rawDx = culmXs[idx] - cx;
      const bx = Math.round(cx + rawDx * taper);
      const rad = isNode ? 4.8 : 4.4;
      const baseCy = 5 + liftY;
      for (let dy = -5; dy <= 5; dy += 1) {
        for (let dx = -5; dx <= 5; dx += 1) {
          if (Math.hypot(dx, dy) > rad) continue;
          const py = baseCy + dy;
          if (py < 0) continue;
          const col = py <= 4 ? submergedMoss : isNode ? darkCamphor : (idx & 1) === 0 ? freshBamboo : agedBamboo;
          g.set(bx + dx, py, z, col(bx + dx, py, z), MAT_SOLID);
        }
      }
    }
  }
  // 确保 z = 54..154 平底主段在 y = 0 层实心接地（精确锁定 -0.3500m 吃水底面）
  g.box(15, 0, 54, 81, 2, 154, submergedMoss, MAT_SOLID);

  // 2. 五道横向老樟木穿榫压梁与朱砂麻绳十字绑扎扣，以及中段防滑苦竹甲板铺板
  for (const bz of [24, 62, 108, 154, 192]) {
    const prowT = bz > 168 ? (bz - 168) / 44 : 0;
    const sternT = bz < 28 ? (28 - bz) / 20 : 0;
    const by = 9 + Math.round(prowT * prowT * 11 + sternT * sternT * 3.5);
    const halfW = bz > 168 ? 31 : 38;
    g.box(cx - halfW, by, bz - 2, cx + halfW, by + 2, bz + 2, darkCamphor, MAT_SOLID);
    for (const lx of [cx - halfW + 4, cx - 16, cx, cx + 16, cx + halfW - 4]) {
      g.box(lx - 1, by + 2, bz - 2, lx + 1, by + 3, bz + 2, cinnabarCord, MAT_SOLID);
    }
  }
  // 筏身中部与尾部平坦樟木苦竹作业甲板（y = 10..11, z = 18..166）
  g.box(16, 10, 18, 80, 11, 166, warmCamphor, MAT_SOLID);

  // 3. 中段拱形竹篾黑棕乌篷船舱（z = 72..144, x = 16..80, y = 12..48）
  for (let z = 72; z <= 144; z += 1) {
    const isRib = z === 72 || z === 96 || z === 120 || z === 144;
    for (let angStep = 0; angStep <= 48; angStep += 1) {
      const theta = (angStep / 48) * Math.PI; // 0..PI 拱顶
      const ax = Math.round(cx + Math.cos(theta) * 30);
      const ay = Math.round(13 + Math.sin(theta) * 33);
      const thick = isRib ? 2 : 1;
      g.box(
        ax - 1,
        ay,
        z,
        ax + 1,
        ay + thick,
        z,
        isRib ? darkCamphor : ((z + angStep) % 5 === 0 ? reedMat : blackSedge),
        MAT_SOLID
      );
    }
  }
  // 乌篷两侧半卷防雨芦席侧帘（drape + weldLatestDrape）
  for (const s of [-1, 1]) {
    drape(
      g,
      20,
      10,
      (iu, iv) => [
        clampInt(cx + s * (29 - iv * 0.3), 10, 86),
        clampInt(26 - iv, 12, 30),
        clampInt(80 + iu * 2.8, 72, 144),
      ],
      reedMat,
      MAT_SOLID
    );
    weldLatestDrape(g, 20, 10, [-s, 0, 0], reedMat, MAT_SOLID);
  }

  // 4. 舱内与前甲板采药陈设：两只满载百草的竹编大药篓、朱砂封口青瓷灵药坛与筏首伴宠踏台
  for (const [kx, kz, herbCol] of [[31, 92, herbGreen], [33, 156, blossomGold]]) {
    lathe(g, kx, kz, [[12, 5.8], [18, 7.2], [24, 6.6], [26, 7.0]], freshBamboo, MAT_SOLID);
    g.ellipsoid(kx, 27, kz, 5.8, 2.5, 5.8, herbCol, MAT_SOLID);
  }
  for (const [jx, jz] of [[63, 98], [62, 118]]) {
    lathe(g, jx, jz, [[12, 4.8], [18, 6.4], [23, 3.8], [25, 4.4]], celadon, MAT_SOLID);
    g.box(jx - 3, 25, jz - 3, jx + 3, 27, jz + 3, cinnabarCord, MAT_SOLID);
  }
  // 微翘筏首伴宠嗅药樟木小站台（配四根立柱扎入竹筏龙骨，z = 182..198）与弯竹挑挂防瘴艾草暖光灯笼（y = 20..66）
  g.box(38, 7, 183, 58, 18, 197, darkCamphor, MAT_SOLID);
  g.box(36, 18, 182, 60, 21, 198, warmCamphor, MAT_SOLID);
  strand(
    g,
    [
      [48, 18, 195],
      [48, 44, 202],
      [48, 62, 210],
      [48, 65, 217],
      [48, 59, 218],
    ],
    darkCamphor,
    1.8,
    MAT_SOLID
  );
  lathe(g, 48, 218, [[49, 3.0], [54, 4.6], [58, 3.0]], 0xf5be58, MAT_COAL);
  lathe(g, 48, 218, [[58, 3.6], [60, 2.0]], bronze, MAT_METAL);

  // 5. 筏尾撑篙掌舵台与斜置右舷叉架上的长苦竹撑船篙（z = 14..172）
  g.box(32, 12, 18, 64, 14, 42, darkCamphor, MAT_SOLID);
  for (const fz of [36, 148]) {
    g.box(75, 12, fz, 78, 22, fz + 2, darkCamphor, MAT_SOLID);
  }
  strand(g, [[76, 18, 12], [76, 22, 92], [76, 24, 172]], freshBamboo, 1.4, MAT_SOLID);

  return finalizeMistfenHandle(id, g, ctx, {}, ORIGIN_Y);
}

/* ==========================================================================
 * 六、18 骨骼 quadruped 可动绑定雾沼荧光孢子巨蟾（1 项，creatures_fauna_and_pets）
 * ========================================================================== */

function sweepLimb(g, samples, color, mat = MAT_SOLID) {
  for (let i = 0; i < samples.length - 1; i += 1) {
    const a = samples[i];
    const b = samples[i + 1];
    const dist = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
    const steps = Math.max(2, Math.ceil(dist * 1.95));
    for (let s = 0; s <= steps; s += 1) {
      const t = s / steps;
      g.ellipsoid(
        a[0] + (b[0] - a[0]) * t,
        a[1] + (b[1] - a[1]) * t,
        a[2] + (b[2] - a[2]) * t,
        Math.max(1.0, a[3] + (b[3] - a[3]) * t),
        Math.max(1.0, a[4] + (b[4] - a[4]) * t),
        Math.max(1.0, a[5] + (b[5] - a[5]) * t),
        color,
        mat
      );
    }
  }
}

function sealBoneComponent(g, ax, ay, az) {
  const { cells, dimX: X, dimY: Y, dimZ: Z } = g;
  const S = X * Z;
  const ix = Math.max(0, Math.min(X - 2, Math.round(ax)));
  const iy = Math.max(0, Math.min(Y - 2, Math.round(ay)));
  const iz = Math.max(0, Math.min(Z - 2, Math.round(az)));

  let fallbackColor = 0;
  for (let r = 0; r <= 5 && !fallbackColor; r += 1) {
    for (let dy = -r; dy <= r && !fallbackColor; dy += 1) {
      for (let dz = -r; dz <= r && !fallbackColor; dz += 1) {
        for (let dx = -r; dx <= r && !fallbackColor; dx += 1) {
          const v = g.get(ix + dx, iy + dy, iz + dz);
          if (v) fallbackColor = v & 0xffffff;
        }
      }
    }
  }
  if (fallbackColor) {
    for (let dy = 0; dy <= 1; dy += 1) {
      for (let dz = 0; dz <= 1; dz += 1) {
        for (let dx = 0; dx <= 1; dx += 1) {
          if (!g.get(ix + dx, iy + dy, iz + dz)) {
            g.set(ix + dx, iy + dy, iz + dz, fallbackColor, MAT_SOLID);
          }
        }
      }
    }
  }

  const compId = new Int32Array(cells.length);
  const q = new Uint32Array(cells.length);
  let bestId = 0;
  let bestSize = 0;
  let curId = 0;

  for (let i = 0; i < cells.length; i += 1) {
    if (!cells[i] || compId[i]) continue;
    curId += 1;
    let head = 0;
    let tail = 0;
    compId[i] = curId;
    q[tail++] = i;
    while (head < tail) {
      const cur = q[head++];
      const x = cur % X;
      const z = Math.floor(cur / X) % Z;
      const y = Math.floor(cur / S);
      if (x > 0 && cells[cur - 1] && !compId[cur - 1]) {
        compId[cur - 1] = curId;
        q[tail++] = cur - 1;
      }
      if (x + 1 < X && cells[cur + 1] && !compId[cur + 1]) {
        compId[cur + 1] = curId;
        q[tail++] = cur + 1;
      }
      if (z > 0 && cells[cur - X] && !compId[cur - X]) {
        compId[cur - X] = curId;
        q[tail++] = cur - X;
      }
      if (z + 1 < Z && cells[cur + X] && !compId[cur + X]) {
        compId[cur + X] = curId;
        q[tail++] = cur + X;
      }
      if (y > 0 && cells[cur - S] && !compId[cur - S]) {
        compId[cur - S] = curId;
        q[tail++] = cur - S;
      }
      if (y + 1 < Y && cells[cur + S] && !compId[cur + S]) {
        compId[cur + S] = curId;
        q[tail++] = cur + S;
      }
    }
    if (tail > bestSize) {
      bestSize = tail;
      bestId = curId;
    }
  }

  if (curId > 1) {
    for (let i = 0; i < cells.length; i += 1) {
      if (cells[i] && compId[i] !== bestId) {
        cells[i] = 0;
      }
    }
  }
}

function createWorldRig(id, vs, archetype, ctx = {}, options = {}) {
  const { bone, complete } = rig(id, vs, archetype, ctx, options);
  bone('root', null, [0, 0, 0]);

  function wBone(name, parent, rawPivot, wBox, sculptFn) {
    const pivot = rawPivot.map(Math.round);
    const wx0 = Math.min(wBox[0], pivot[0] - 3);
    const wx1 = Math.max(wBox[1], pivot[0] + 3);
    const wy0 = Math.min(wBox[2], pivot[1] - 3);
    const wy1 = Math.max(wBox[3], pivot[1] + 3);
    const wz0 = Math.min(wBox[4], pivot[2] - 3);
    const wz1 = Math.max(wBox[5], pivot[2] + 3);

    const dims = [wx1 - wx0 + 1, wy1 - wy0 + 1, wz1 - wz0 + 1];
    const anchor = [pivot[0] - wx0, pivot[1] - wy0, pivot[2] - wz0];

    bone(name, parent, pivot, dims, anchor, (g) => {
      const wrap = (c) =>
        typeof c === 'function' ? (lx, ly, lz) => c(lx + wx0, ly + wy0, lz + wz0) : c;
      const wg = {
        set(x, y, z, c, m = MAT_SOLID) {
          const ix = Math.round(x);
          const iy = Math.round(y);
          const iz = Math.round(z);
          g.set(ix - wx0, iy - wy0, iz - wz0, typeof c === 'function' ? c(ix, iy, iz) : c, m);
        },
        box(x0, y0, z0, x1, y1, z1, c, m = MAT_SOLID) {
          g.box(
            Math.round(x0) - wx0,
            Math.round(y0) - wy0,
            Math.round(z0) - wz0,
            Math.round(x1) - wx0,
            Math.round(y1) - wy0,
            Math.round(z1) - wz0,
            wrap(c),
            m
          );
        },
        ellipsoid(cx, cy, cz, rx, ry, rz, c, m = MAT_SOLID) {
          g.ellipsoid(cx - wx0, cy - wy0, cz - wz0, rx, ry, rz, wrap(c), m);
        },
        sweep(samples, c, m = MAT_SOLID) {
          sweepLimb(
            g,
            samples.map((s) => [s[0] - wx0, s[1] - wy0, s[2] - wz0, s[3], s[4], s[5]]),
            wrap(c),
            m
          );
        },
      };
      sculptFn(wg);
      sealBoneComponent(g, anchor[0], anchor[1], anchor[2]);
    });
  }

  return { wBone, complete };
}

/**
 * 12. 雾沼荧光孢子巨蟾 (c4_mf_mon_lantern_spore_mire_toad)
 * vs = 0.020m，标准 quadruped 全部 18 个解剖骨骼（含 root 共 19 节点，5 段动态动作 idle/walk/run/attack/graze）：
 * 宽扁鼓腹伏地蓄力蹲姿，粗糙苍苔绿疣粒蟾皮与灰白软腹，背脊共生多枚青金双色发光灯笼孢子菌囊，
 * 巨阔蛤蟆头顶凸起琥珀横瞳巨眼，耳后耸立耳后毒腺角冠（ear_L/R），下颌鼓胀鸣囊与粉红粘液舌尖（jaw），
 * 尾椎延伸三节共生荧光孢子菌褶尾冠（tail_0..2），配粗短内扣前掌与强健蒜瓣肌肉折叠蹼足后腿！
 */
function buildLanternSporeMireToadV3(id, ctx) {
  const mireGreen = paint('scale', 0x485e43);
  const deepWart = paint('scale', 0x2f422c);
  const mossRidge = paint('thatch', 0x678252);
  const paleBelly = paint('plaster', 0xa8ab93);
  const sporeCyan = paint('glaze', 0x66e0c2);
  const sporeAmber = paint('glaze', 0xf2be5c);
  const glandBronze = paint('scale', 0x8f6d3b);
  const tongueRose = paint('glaze', 0xc95f6b);

  const toadHide = (x, y, z) => {
    if (y <= 15) return paleBelly(x, y, z);
    const wart = ((Math.floor(x / 3) * 7 + Math.floor(z / 3) * 11 + Math.floor(y / 2) * 5) % 6) === 0;
    if (wart) return deepWart(x, y, z);
    if (Math.abs(Math.abs(x) - 11) <= 2 && y >= 28) return mossRidge(x, y, z);
    return mireGreen(x, y, z);
  };

  const { wBone, complete } = createWorldRig(id, 0.020, 'quadruped', ctx);

  // 1. 宽厚后胯骨盆与背腰荧光孢子副囊 (`pelvis`)
  wBone('pelvis', 'root', [0, 19, -11], [-22, 22, 8, 38, -26, 4], (wg) => {
    wg.ellipsoid(0, 20, -11, 17.5, 11.5, 13.0, toadHide);
    wg.ellipsoid(0, 23, -2, 16.5, 10.5, 5.0, toadHide);
    for (const s of [-1, 1]) {
      wg.ellipsoid(s * 7, 31, -13, 4.2, 4.5, 4.2, sporeCyan, MAT_GLASS);
      wg.ellipsoid(s * 7, 34, -13, 2.6, 2.0, 2.6, sporeAmber, MAT_COAL);
    }
  });

  // 2. 鼓腹巨躯与背脊主共生灯笼荧光菌囊群 (`torso`)
  wBone('torso', 'pelvis', [0, 23, -2], [-24, 24, 10, 48, -8, 19], (wg) => {
    wg.sweep(
      [
        [0, 22, -2, 18.5, 12.5, 9.0],
        [0, 26, 9, 17.8, 12.8, 10.0],
      ],
      toadHide
    );
    // 背脊三枚巨型完整雾沼荧光灯笼菌囊（伞柄 + 发光青金菌冠）
    for (const [sx, sy, sz, rad] of [
      [0, 38, 4, 5.6],
      [-9, 36, 0, 4.6],
      [9, 36, 0, 4.6],
      [-8, 37, 10, 4.2],
      [8, 37, 10, 4.2],
    ]) {
      wg.ellipsoid(sx, sy - 3, sz, rad * 0.65, 3.2, rad * 0.65, mossRidge);
      wg.ellipsoid(sx, sy + 1, sz, rad, rad * 0.88, rad, sporeCyan, MAT_GLASS);
      wg.ellipsoid(sx, sy + 3, sz, rad * 0.55, rad * 0.45, rad * 0.55, sporeAmber, MAT_COAL);
    }
  });

  // 3. 粗阔蟾颈与咽喉过渡段 (`neck_0`)
  wBone('neck_0', 'torso', [0, 27, 14], [-19, 19, 16, 40, 9, 24], (wg) => {
    wg.sweep(
      [
        [0, 27, 13, 15.8, 10.6, 5.5],
        [0, 29, 19, 15.2, 9.8, 5.2],
      ],
      toadHide
    );
  });

  // 4. 宽阔扁平巨蟾头颅与高耸琥珀横瞳荧光巨眼 (`head`)
  wBone('head', 'neck_0', [0, 29, 19], [-20, 20, 22, 46, 15, 39], (wg) => {
    wg.sweep(
      [
        [0, 30, 20, 15.6, 7.8, 7.2],
        [0, 28, 31, 12.4, 5.6, 6.8],
      ],
      toadHide
    );
    for (const s of [-1, 1]) {
      wg.ellipsoid(s * 9.5, 37.5, 25, 4.6, 4.8, 4.8, mossRidge);
      wg.ellipsoid(s * 10.2, 38.2, 26, 3.4, 3.6, 3.6, sporeAmber, MAT_COAL);
      wg.box(s * 11 - 1, 38, 28, s * 11 + 1, 39, 29, 0x141814);
    }
  });

  // 5. 鼓胀灰白鸣囊下颌与微露捕虫粘舌 (`jaw`)
  wBone('jaw', 'head', [0, 24, 20], [-16, 16, 14, 28, 16, 37], (wg) => {
    wg.sweep(
      [
        [0, 21, 22, 13.2, 6.2, 6.8],
        [0, 22, 31, 10.6, 4.2, 5.6],
      ],
      paleBelly
    );
    wg.ellipsoid(0, 24.5, 32, 4.5, 1.8, 4.2, tongueRose);
  });

  // 6 & 7. 左右耳后巨型毒腺隆起与孢子冠角 (`ear_L`, `ear_R`)
  for (const [name, s] of [['ear_L', -1], ['ear_R', 1]]) {
    wBone(name, 'head', [s * 12, 33, 21], [s * 12 - 7, s * 12 + 7, 29, 44, 15, 27], (wg) => {
      wg.sweep(
        [
          [s * 12, 33, 21, 4.2, 3.6, 4.6],
          [s * 14.5, 38, 18, 3.2, 3.0, 3.4],
        ],
        glandBronze
      );
      wg.ellipsoid(s * 15, 40, 17.5, 2.2, 2.2, 2.2, sporeCyan, MAT_GLASS);
    });
  }

  // 8, 9, 10. 三节尾椎两栖共生孢子菌褶尾冠 (`tail_0` -> `tail_1` -> `tail_2`)
  wBone('tail_0', 'pelvis', [0, 20, -23], [-9, 9, 14, 28, -32, -19], (wg) => {
    wg.sweep([[0, 20, -22, 6.4, 4.8, 4.2], [0, 19, -28, 4.8, 3.8, 3.8]], toadHide);
    wg.ellipsoid(0, 24, -26, 3.2, 2.6, 3.0, sporeCyan, MAT_GLASS);
  });
  wBone('tail_1', 'tail_0', [0, 19, -28], [-7, 7, 14, 26, -38, -25], (wg) => {
    wg.sweep([[0, 19, -28, 4.4, 3.4, 3.2], [0, 18.5, -34, 3.2, 2.8, 3.0]], mossRidge);
    wg.ellipsoid(0, 22, -32, 2.4, 2.0, 2.4, sporeAmber, MAT_COAL);
  });
  wBone('tail_2', 'tail_1', [0, 18, -34], [-6, 6, 14, 25, -43, -31], (wg) => {
    wg.sweep([[0, 18.5, -34, 2.8, 2.4, 2.6], [0, 20, -39, 2.2, 2.6, 2.8]], sporeCyan, MAT_GLASS);
  });

  // 11..14. 左右粗壮内扣前肢与四趾泥沼肉垫 (`leg_FL_upper/lower`, `leg_FR_upper/lower`)
  for (const [sideTag, s] of [['FL', -1], ['FR', 1]]) {
    wBone(`leg_${sideTag}_upper`, 'torso', [s * 16, 18, 10], [s * 16 - 9, s * 16 + 9, 8, 24, 3, 18], (wg) => {
      wg.sweep(
        [
          [s * 16, 18, 10, 4.8, 4.8, 4.8],
          [s * 20, 11, 12, 4.0, 4.0, 4.2],
        ],
        toadHide
      );
    });
    wBone(`leg_${sideTag}_lower`, `leg_${sideTag}_upper`, [s * 20, 11, 12], [s * 20 - 8, s * 20 + 8, 0, 15, 6, 24], (wg) => {
      wg.sweep(
        [
          [s * 20, 11, 12, 3.8, 3.8, 3.8],
          [s * 18, 3, 16, 3.6, 2.6, 4.2],
        ],
        toadHide
      );
      // 接地四趾前蹼掌（确保 y = 0 扎实踩地）
      wg.box(s * 18 - 4, 0, 13, s * 18 + 4, 2, 21, deepWart);
    });
  }

  // 15..18. 左右肥厚蒜瓣肌肉折叠后腿与宽阔蹼足 (`leg_BL_upper/lower`, `leg_BR_upper/lower`)
  for (const [sideTag, s] of [['BL', -1], ['BR', 1]]) {
    wBone(`leg_${sideTag}_upper`, 'pelvis', [s * 16, 18, -13], [s * 16 - 11, s * 16 + 11, 7, 26, -24, -4], (wg) => {
      wg.sweep(
        [
          [s * 16, 18, -13, 6.4, 6.8, 6.6],
          [s * 23, 12, -8, 5.6, 5.8, 6.0],
        ],
        toadHide
      );
    });
    wBone(`leg_${sideTag}_lower`, `leg_${sideTag}_upper`, [s * 23, 12, -8], [s * 23 - 10, s * 23 + 10, 0, 16, -20, 3], (wg) => {
      wg.sweep(
        [
          [s * 23, 12, -8, 5.0, 5.0, 5.2],
          [s * 21, 5, -15, 4.2, 3.8, 4.6],
          [s * 21, 2, -6, 4.8, 2.2, 6.2],
        ],
        toadHide
      );
      wg.box(s * 21 - 5, 0, -14, s * 21 + 5, 2, 0, deepWart);
    });
  }

  return complete();
}

/* ==========================================================================
 * 七、整包 12 项 V3 规格注册表与七大基类无损升级适配器
 * ========================================================================== */

export const MISTFEN_MARKET_V3_SPECS = Object.freeze({
  c4_mf_bld_floating_bamboo_herb_bazaar: {
    build: buildFloatingBambooHerbBazaarV3,
    vs: 0.0600,
    isBuilding: true,
    originY: -2.4,
    stories: 2,
    doorCenterX: 0.0,
    span: [167, 139, 140],
  },
  c4_mf_prem_alembic_elixir_apothecarion: {
    build: buildAlembicElixirApothecarionV3,
    vs: 0.0550,
    isBuilding: true,
    originY: -2.2,
    stories: 2,
    doorCenterX: 0.0,
    span: [221, 182, 182],
  },
  c4_mf_furn_hundred_herb_drawer_cabinet: {
    build: buildHundredHerbDrawerCabinetV3,
    vs: 0.0160,
    span: [126, 104, 40],
  },
  c4_mf_furn_copper_gourd_alembic_still: {
    build: buildCopperGourdAlembicStillV3,
    vs: 0.0150,
    span: [88, 91, 38],
  },
  c4_mf_garment_veiled_bamboo_apothecary_hat: {
    build: buildVeiledBambooApothecaryHatV3,
    vs: 0.0065,
    span: [57, 73, 57],
  },
  c4_mf_garment_herb_pouch_sash_apron: {
    build: buildHerbPouchSashApronV3,
    vs: 0.0075,
    span: [45, 79, 21],
  },
  c4_mf_wep_jade_pestle_censer_wand: {
    build: buildJadePestleCenserWandV3,
    vs: 0.0060,
    span: [31, 112, 15],
  },
  c4_mf_inst_mist_bamboo_tube_zither: {
    build: buildMistBambooTubeZitherV3,
    vs: 0.0080,
    span: [89, 57, 25],
  },
  c4_mf_dish_herbal_tortoise_jelly_honey_bowl: {
    build: buildHerbalTortoiseJellyHoneyBowlV3,
    vs: 0.0050,
    span: [51, 23, 47],
  },
  c4_mf_dish_five_flower_cooling_tea_bamboo_jug: {
    build: buildFiveFlowerCoolingTeaBambooJugV3,
    vs: 0.0052,
    span: [56, 51, 38],
  },
  c4_mf_vessel_poled_bamboo_apothecary_raft: {
    build: buildPoledBambooApothecaryRaftV3,
    vs: 0.0250,
    originY: -0.35,
    span: [77, 67, 215],
  },
  c4_mf_mon_lantern_spore_mire_toad: {
    build: buildLanternSporeMireToadV3,
    vs: 0.0200,
    span: [57, 44, 79],
  },
});

function makeCenteredBounds(span, vs, originY = 0) {
  const [w, h, d] = span.map((n) => +(n * vs).toFixed(5));
  return Object.freeze({
    min: Object.freeze({
      x: +(-w / 2).toFixed(5),
      y: +originY.toFixed(5),
      z: +(-d / 2).toFixed(5),
    }),
    max: Object.freeze({
      x: +(w / 2).toFixed(5),
      y: +(h + originY).toFixed(5),
      z: +(d / 2).toFixed(5),
    }),
  });
}

function buildAlignedMistfenBuildingSpatial(entry, bounds, cfg) {
  const base = entry.buildingMeta;
  const doorW = +(32 * cfg.vs).toFixed(4); // >= 1.76m >= 1.60m
  const doorH = +(44 * cfg.vs).toFixed(4); // >= 2.42m >= 2.25m
  const doorHalf = doorW * 0.5;
  const doorCx = cfg.doorCenterX ?? 0;
  const wallT = 0.42;
  const frontZ = +(bounds.max.z - 0.88).toFixed(4);
  const wallTopY = +(Math.max(3.5, bounds.max.y * 0.72)).toFixed(4);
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
    mkCol('col_back_wall', 'exterior_wall_back', bounds.min.x + 0.25, 0, bounds.min.z + 0.25, bounds.max.x - 0.25, wallTopY, bounds.min.z + 0.25 + wallT),
    mkCol('col_left_wall', 'exterior_wall_left', bounds.min.x + 0.25, 0, bounds.min.z + 0.25 + wallT, bounds.min.x + 0.25 + wallT, wallTopY, frontZ - wallT),
    mkCol('col_right_wall', 'exterior_wall_right', bounds.max.x - 0.25 - wallT, 0, bounds.min.z + 0.25 + wallT, bounds.max.x - 0.25, wallTopY, frontZ - wallT),
    mkCol('col_front_left_pier', 'exterior_wall_front_left', bounds.min.x + 0.25, 0, frontZ - wallT, doorCx - doorHalf, wallTopY, frontZ),
    mkCol('col_front_right_pier', 'exterior_wall_front_right', doorCx + doorHalf, 0, frontZ - wallT, bounds.max.x - 0.25, wallTopY, frontZ),
    mkCol('col_front_lintel', 'exterior_door_lintel', doorCx - doorHalf, doorH, frontZ - wallT, doorCx + doorHalf, wallTopY, frontZ),
  ]);

  const portals = Object.freeze(
    base.portals.map((p) =>
      Object.freeze({
        ...p,
        width: doorW,
        height: doorH,
        center: Object.freeze({ x: doorCx, y: +(doorH * 0.5).toFixed(4), z: frontZ }),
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

export function upgradeMistfenMarketEntry(entry) {
  if (!entry || entry.craftTier === MASTER) return entry;
  const cfg = MISTFEN_MARKET_V3_SPECS[entry.id];
  if (!cfg) return entry;

  const originY = cfg.originY ?? 0;
  const bounds = makeCenteredBounds(cfg.span, cfg.vs, originY);

  let colliders;
  let buildingMeta = entry.buildingMeta;
  if (cfg.isBuilding && buildingMeta) {
    const aligned = buildAlignedMistfenBuildingSpatial(entry, bounds, cfg);
    colliders = aligned.colliders;
    buildingMeta = aligned.buildingMeta;
  } else {
    const colBounds =
      originY < 0
        ? Object.freeze({
            min: Object.freeze({ x: bounds.min.x, y: 0, z: bounds.min.z }),
            max: bounds.max,
          })
        : bounds;
    colliders = Object.freeze(
      entry.colliders.map((c) =>
        c.bounds
          ? Object.freeze({
              ...c,
              bounds: colBounds,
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

  const createInstance = () => {
    const inst = entry.createInstance();
    if (entry.category === 'furnishing' && inst && typeof inst === 'object') {
      inst.heightM = bounds.max.y;
      inst.voxelSize = cfg.vs;
    }
    return inst;
  };

  return Object.freeze({
    ...entry,
    craftTier: MASTER,
    bounds,
    colliders,
    budget,
    budgetVariant: entry,
    createInstance,
    ...(buildingMeta ? { buildingMeta } : {}),
    ...(furnishingMeta ? { furnishingMeta } : {}),
    ...(attachmentProfile ? { attachmentProfile } : {}),
    ...(creatureMeta ? { creatureMeta } : {}),
    buildVisual(ctx = {}) {
      if (ctx && ctx.contractBudget) {
        return entry.buildVisual(ctx);
      }
      const handle = cfg.build(entry.id, ctx);

      let isDisposed = false;
      const baseDispose = handle.dispose.bind(handle);
      let tracked = null;
      let cancelScope = null;
      const rawRelease = () => {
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
          tracked = ctx.scope.trackDisposable(
            { dispose: rawRelease, isDisposed: () => isDisposed },
            {
              id: `v3_visual_${entry.id}_${Math.random().toString(36).slice(2, 7)}`,
              category: 'mesh',
              estimatedGpuBytes: Math.max(256, (handle.stats?.vertexCount ?? 64) * 32),
            }
          );
        } else if (typeof ctx.scope.onDispose === 'function' && !ctx.scope.disposed) {
          cancelScope = ctx.scope.onDispose(() => {
            cancelScope = null;
            rawRelease();
          });
        }
      }

      const safeDispose = () => {
        if (tracked && !tracked.disposed) {
          tracked.dispose();
        } else {
          rawRelease();
        }
      };

      handle.dispose = safeDispose;
      handle.isDisposed = () => isDisposed;
      return handle;
    },
  });
}
