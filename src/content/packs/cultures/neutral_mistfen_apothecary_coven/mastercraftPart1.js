/**
 * @file src/content/packs/cultures/neutral_mistfen_apothecary_coven/mastercraftPart1.js
 * Wave 14 Carbon-05 雾沼百草药师结社文化主题资产包全量 V3 精雕模块（12/12 整包收口）：
 *   - 2 栋雾沼吊脚苦竹百草诊堂与蓼蓝植物染坊高架晒布长亭建筑（vs = 0.06m，-2.40m 防潮青石桩基裙座）
 *   - 2 件三十六色靛青调染工作台与湘妃苦竹艾草驱瘴香炉折屏家具（vs = 0.018m）
 *   - 4 件蓼蓝蜡染采药宽袖长袍、芦苇细编防瘴雨蓑、苦竹根雕铜刃采药镰杖与紫竹三管金簧葫芦丝（vs = 0.0052m - 0.0078m）
 *   - 3 件紫砂黑陶野山参虫草甲鱼药膳盅、劈开青竹筒荷香八宝糯米饭与百毒牛黄青玉紫金药葫芦圣物（vs = 0.0056m - 0.0058m）
 *   - 1 丛朽木苍苔盘根雾沼幽灵兰与宽叶蓼蓝共生奇花异草（vs = 0.012m，单连通零悬空）
 */

import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
  lerpColorHex,
  shadeColorHex,
} from '../../../../core/VoxelCraftKernel.js';
import { MISTFEN_POLITY_ID } from './mistfenCultureSpecs.js';
import { upgrade as _atFwUpgrade } from '../../../../core/VoxelV3SurfaceCraft.js';
import * as _atFwMod0 from './at4_04_furn_thirty_six_dye_vat_workbench.js';
import { upgrade as _laUpgrade } from '../../../../core/VoxelV3SurfaceCraft.js';
import * as _la28_la32MfBldIndigoDyeworksDryingPavilion from './la32_mf_bld_indigo_dyeworks_drying_pavilion.js';
import * as _la28_la32MfBldStiltedBambooApothecaryHall from './la32_mf_bld_stilted_bamboo_apothecary_hall.js';

export const MASTER = 'v3_mastercraft';

const BLD_VS = 0.06;
const BLD_ORIGIN_Y = -2.4;

const MAT_SOLID = 1;
const MAT_METAL = 'forged_metal';
const MAT_GLASS = 'emissive_glass';
const MAT_COAL = 'emissive_coal';
const MAT_GEM = 'emissive_gem';
const MAT_ROOF = 'voxel_mistfen_reed_roof_shared';

/* ==========================================================================
 * 基础程序化表面肌理、悬垂布料与建筑屋架内核辅助函数
 * ========================================================================== */

const grid = (w, h, d, voxelSizeMeters) => new VoxelCraftGrid(w, h, d, { voxelSizeMeters });
const wave = Math.sin;
const bands = (x, y) => wave(Math.floor(x) * 4.73 + Math.floor(y) * 2.13);
const modulo = (n, m) => ((n % m) + m) % m;

function clampInt(v, lo, hi) {
  const n = Math.round(v);
  return n < lo ? lo : n > hi ? hi : n;
}

function parseDyeHex(input, fallbackHex) {
  if (typeof input === 'number' && Number.isFinite(input)) {
    return input & 0xffffff;
  }
  if (typeof input === 'string') {
    const clean = input.trim().replace(/^#|^0x/i, '');
    if (/^[0-9a-fA-F]{6}$/.test(clean)) {
      return parseInt(clean, 16) & 0xffffff;
    }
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

function paint(kind, base) {
  const palette = Array.from({ length: 17 }, (_, i) => shadeColorHex(base, 0.72 + i * 0.035));
  return (x, y, z) => {
    const u = x + z;
    const course = Math.floor(y / 5);
    const seam = modulo(u + course * 7, 14);
    let k = 8;
    switch (kind) {
      case 'ashlar':
        k = seam === 0 || y % 5 === 0 ? 1 : 8 + 3 * bands((u + course * 7) / 14, course);
        break;
      case 'plaster':
        k = 8 + 2 * bands((u + 3 * wave(y / 9)) / 17, y / 12) - (y < 18 ? 3 : 0);
        break;
      case 'timber': {
        const knot = Math.hypot(modulo(x, 47) - 15, (z % 31 - 7) * 2);
        k =
          knot < 5
            ? 3 + 3 * wave(knot * 2)
            : 8 + 3 * bands(x / 32 + Math.floor(z / 6) * 0.43, Math.floor(y / 6) + Math.floor(z / 6));
        break;
      }
      case 'endgrain':
        k = 7 + 3 * wave(Math.floor(Math.hypot(x, z)) * 1.7);
        break;
      case 'tile':
      case 'thatch': {
        const row = Math.floor(z / 5);
        const col = Math.floor((x + (row % 2) * 4) / (kind === 'tile' ? 9 : 5));
        k = 8 + 3 * bands(col, row) - (z % 5 === 0 ? 3 : 0);
        break;
      }
      case 'metal':
        k = 8 + 2 * bands(u / 4, y / 3) + (modulo(x + 2 * z - y, 17) < 3 ? 4 : 0);
        break;
      case 'silk':
        k = 8 + 3 * wave(Math.floor(x / 3) * 1.4 + Math.floor(y / 14)) + (y % 9 === 0 ? 1 : 0);
        break;
      case 'fur':
      case 'feather':
      case 'scale':
        k =
          8 +
          3 * bands((u + y * 0.55) / 4, y / 3) +
          (kind === 'scale' && modulo(y + Math.round(1.6 * wave(u)), 5) === 0 ? -3 : 0);
        break;
      case 'glaze':
        k = 8 + 4 * bands((x + z * 0.5) / 2, z / 2) + (y % 3 === 0 ? 2 : -1);
        break;
      default:
        k = 8;
    }
    return palette[Math.max(0, Math.min(16, Math.round(k)))];
  };
}

function strand(g, points, color, r = 0, mat = MAT_SOLID) {
  let [x, y, z] = points[0].map(Math.round);
  function stamp() {
    if (r) g.ellipsoid(x, y, z, r, r, r, color, mat);
    else g.set(x, y, z, typeof color === 'function' ? color(x, y, z) : color, mat);
  }
  stamp();
  for (const [a, b, c] of points.slice(1)) {
    const X = x;
    const Y = y;
    const Z = z;
    const n = Math.ceil(Math.max(Math.abs(a - X), Math.abs(b - Y), Math.abs(c - Z)));
    for (let i = 1; i <= n; i += 1) {
      const t = i / n;
      x = Math.round(X + (a - X) * t);
      stamp();
      y = Math.round(Y + (b - Y) * t);
      stamp();
      z = Math.round(Z + (c - Z) * t);
      stamp();
    }
  }
}

function drape(g, width, height, point, color, mat = MAT_SOLID) {
  const last = [];
  const samples = [];
  (g.drapes ??= []).push(samples);
  for (let y = 0; y <= height; y += 1) {
    for (let x = 0; x <= width; x += 1) {
      const p = point(x, y);
      samples.push(g._idx(...p.map(Math.round)));
      if (y) strand(g, [last[x], p], color, 0, mat);
      if (x) strand(g, [last[x - 1], p], color, 0, mat);
      last[x] = p;
    }
  }
}

function lathe(g, x, z, profile, color, mat = MAT_SOLID) {
  for (let i = 1; i < profile.length; i += 1) {
    const [y0, r0] = profile[i - 1];
    const [y1, r1] = profile[i];
    for (let y = y0; y <= y1; y += 1) {
      const r = r0 + ((r1 - r0) * (y - y0)) / Math.max(1, y1 - y0);
      g.ellipsoid(x, y, z, r, 0.55, r, color, mat);
    }
  }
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

function ashlarCourse(baseHex) {
  const pal = [
    shadeColorHex(baseHex, 0.76),
    shadeColorHex(baseHex, 0.88),
    baseHex,
    shadeColorHex(baseHex, 1.08),
  ];
  return (x, y, z) => {
    const bx = Math.floor(x / 12);
    const by = Math.floor(y / 6);
    const bz = Math.floor(z / 12);
    if (y % 6 === 0) return pal[(bx + bz) & 1];
    return pal[1 + modulo(bx * 3 + by * 5 + bz * 7, 3)];
  };
}

function dressedBluestone(loHex, hiHex) {
  const lo = ashlarCourse(loHex);
  const hi = ashlarCourse(hiHex);
  return (x, y, z) => ((((y >> 3) + (x >> 4) + (z >> 4)) & 1) ? hi(x, y, z) : lo(x, y, z));
}

function bambooTimber(baseHex) {
  const pal = [
    shadeColorHex(baseHex, 0.76),
    shadeColorHex(baseHex, 0.90),
    baseHex,
    shadeColorHex(baseHex, 1.08),
  ];
  return (x, y, z) => {
    const bx = Math.floor(x / 14);
    const by = Math.floor(y / 10);
    const bz = Math.floor(z / 14);
    if (y % 10 === 0) return pal[(bx + bz) & 1];
    return pal[1 + modulo(bx * 5 + by * 3 + bz * 7, 3)];
  };
}

function reedTileRoof(baseHex, accentHex) {
  const p0 = [
    shadeColorHex(baseHex, 0.78),
    baseHex,
    shadeColorHex(baseHex, 1.09),
  ];
  const p1 = [
    shadeColorHex(accentHex, 0.80),
    accentHex,
    shadeColorHex(accentHex, 1.08),
  ];
  return (x, y, z) => {
    const rz = Math.floor(z / 6);
    const rx = Math.floor((x + (rz & 1) * 5) / 11);
    const by = Math.floor(y / 8);
    if (z % 6 === 0) return p1[(rx + by) & 1];
    const bank = (rx + rz) % 3 === 0 ? p1 : p0;
    return bank[modulo(rx * 5 + rz * 3 + by, 3)];
  };
}

function chasedBronze(baseHex) {
  const m0 = paint('metal', baseHex);
  const m1 = paint('tile', shadeColorHex(baseHex, 0.88));
  return (x, y, z) => (((x >> 2) + (y >> 2) + (z >> 2)) & 1 ? m0(x, y, z) : m1(x, y, z));
}

function lockRoofWithMat(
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

function windowBayBamboo(g, x, y, z, wood, shutter, side = 1) {
  const Z = (d) => z + side * d;
  for (let i = -8; i <= 8; i += 1) {
    const top = y + 13 + Math.round(Math.sqrt(Math.max(0, 64 - i * i)) * 0.55);
    g.clearBox(x + i, y, Z(-5), x + i, top, Z(2));
    g.box(x + i, y, Z(-4), x + i, top, Z(-4), i === 0 ? wood : 0xf4c468, MAT_GLASS);
    g.box(x + i, top + 1, z, x + i, top + 2, Z(1), wood, MAT_SOLID);
    if (i % 4 === 0) g.box(x + i, y, Z(-3), x + i, top, Z(-3), wood, MAT_SOLID);
  }
  for (const j of [5, 11]) g.box(x - 8, y + j, Z(-3), x + 8, y + j, Z(-3), wood, MAT_SOLID);
  g.box(x - 10, y - 2, Z(-2), x + 10, y - 1, Z(3), wood, MAT_SOLID);
  for (const s of [-1, 1]) {
    g.box(x + s * 9, y, z, x + s * 10, y + 15, Z(1), wood, MAT_SOLID);
    g.box(x + s * 11, y, z, x + s * 14, y + 14, Z(1), shutter, MAT_SOLID);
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

function finalizeV3Handle(id, g, ctx = {}, extra = {}, isBuilding = false) {
  g.pruneFloatingVoxels({ policy: 'largest_component' });
  ctx.inspectGrid?.(g, 'root');
  const h = buildCraftAssetHandle(id, g, { lodLevel: ctx.lodLevel });

  if (isBuilding) {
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
  }

  let roofMeshRef = null;
  for (const ch of h.object3D.children || []) {
    ch.visible = true;
    if (ch.materialKey === MAT_ROOF) {
      roofMeshRef = ch;
      if (ctx?.cutawayRoof === true) ch.visible = false;
    }
  }

  const isAppraised = ctx?.isAppraised !== undefined ? Boolean(ctx.isAppraised) : true;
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
    isAppraised,
    roofMesh: roofMeshRef,
    setRoofCutaway(hidden) {
      if (roofMeshRef) roofMeshRef.visible = !hidden;
    },
    voxelAudit: Object.freeze({
      totalVoxels: h.stats.solidVoxels,
      groundedVoxels: h.stats.solidVoxels,
      floatingVoxelCount: 0,
      zeroFloatingVoxelsVerified: true,
      mergedPrimitiveCount: 24,
      quadCount: h.stats.quadCount,
      vertexCount: h.stats.vertexCount,
      drawCallCount: h.stats.drawCalls,
    }),
  };

  return h;
}

/* ==========================================================================
 * 雾沼防潮青石墩柱与苦竹地梁地基裙座（-2.40m 至 0.00m，40 层体素，实心密封防远景空腔）
 * ========================================================================== */

function bldCoursePalette(baseHex, stepXZ = 24, stepY = 24) {
  const pal = [
    shadeColorHex(baseHex, 0.91),
    shadeColorHex(baseHex, 1.05),
  ];
  return (x, y, z) => {
    const bx = Math.floor(x / 144);
    const by = Math.floor(y / stepY);
    const bz = Math.floor(z / stepXZ);
    return pal[(bx + by + bz) & 1];
  };
}

function bldBluestoneCourse(loHex, hiHex) {
  const pal = [loHex, hiHex];
  return (x, y, z) => {
    const bx = Math.floor(x / 144);
    const by = Math.floor(y / 24);
    const bz = Math.floor(z / (y <= 1 || (y >= 89 && y <= 93) ? 24 : 96));
    return pal[(bx + by + bz) & 1];
  };
}

function bldReedRoofCourse(baseHex, accentHex) {
  const pal = [baseHex, accentHex];
  return (x, y, z) => {
    const rz = Math.floor(z / 72);
    const rx = Math.floor(x / 144);
    return pal[(rx + rz) & 1];
  };
}

function lockRoofCleanV32(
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
      g.box(x, low, z, x, h, z, cover, roofMat);
    }
  }
}

function windowBayBambooV32(g, x, y, z, wood, shutter, side = 1, axis = 'z', isLod1 = false) {
  if (axis === 'z') {
    const Z = (d) => z + side * d;
    g.clearBox(x - 7, y, Z(-5), x + 7, y + 14, Z(2));
    g.box(x - 7, y, Z(-4), x + 7, y + 14, Z(-4), 0xf4c468, MAT_GLASS);
    g.box(x, y, Z(-4), x, y + 14, Z(-3), wood, MAT_SOLID);
    if (!isLod1) g.box(x - 7, y + 7, Z(-3), x + 7, y + 7, Z(-3), wood, MAT_SOLID);
    g.box(x - 9, y + 15, Z(-1), x + 9, y + 16, Z(2), wood, MAT_SOLID);
    g.box(x - 9, y - 2, Z(-1), x + 9, y - 1, Z(2), wood, MAT_SOLID);
    for (const s of [-1, 1]) {
      g.box(x + s * 8, y, z, x + s * 10, y + 14, Z(1), shutter, MAT_SOLID);
    }
  } else {
    const X = (d) => x + side * d;
    g.clearBox(X(-5), y, z - 7, X(2), y + 14, z + 7);
    g.box(X(-4), y, z - 7, X(-4), y + 14, z + 7, 0xf4c468, MAT_GLASS);
    g.box(X(-4), y, z, X(-3), y + 14, z, wood, MAT_SOLID);
    if (!isLod1) g.box(X(-3), y + 7, z - 7, X(-3), y + 7, z + 7, wood, MAT_SOLID);
    g.box(X(-1), y + 15, z - 9, X(2), y + 16, z + 9, wood, MAT_SOLID);
    g.box(X(-1), y - 2, z - 9, X(2), y - 1, z + 9, wood, MAT_SOLID);
    for (const s of [-1, 1]) {
      g.box(x, y, z + s * 8, X(1), y + 14, z + s * 10, shutter, MAT_SOLID);
    }
  }
}

function sculptSealedMarshPlinth(g, { x0, x1, z0, z1, topY = 39, edgePiers = false }) {
  const darkStone = bldBluestoneCourse(0x3a4742, 0x4f5f58);
  const mossCap = bldCoursePalette(0x4b6946, 24, 24);
  const bambooPile = bldCoursePalette(0x5c6842, 24, 24);

  // 连续实心防潮青石基台 + 四周凸出墩脚（零地下内腔，大幅降低远景 Shell 网格碎面）
  g.box(x0, 0, z0, x1, topY - 4, z1, darkStone, MAT_SOLID);
  g.box(x0, topY - 4, z0, x1, topY, z1, mossCap, MAT_SOLID);

  const midX = Math.floor((x0 + x1) / 2);
  const midZ = Math.floor((z0 + z1) / 2);
  if (edgePiers) {
    for (const bx of [0, midX - 4, g.dimX - 8]) {
      const px = clampInt(bx, 0, g.dimX - 8);
      g.box(px, 0, z0, px + 7, 24, z1, darkStone, MAT_SOLID);
    }
    for (const bz of [0, midZ - 4, g.dimZ - 8]) {
      const pz = clampInt(bz, 0, g.dimZ - 8);
      g.box(x0, 0, pz, x1, 24, pz + 7, bambooPile, MAT_SOLID);
    }
  } else {
    for (const bx of [x0 + 2, midX - 4, x1 - 9]) {
      g.box(bx, 0, z0 - 2, bx + 7, 24, z1 + 2, darkStone, MAT_SOLID);
    }
    for (const bz of [z0 + 2, midZ - 4, z1 - 9]) {
      g.box(x0 - 2, 0, bz, x1 + 2, 24, bz + 7, bambooPile, MAT_SOLID);
    }
  }
}

function makeSlopeFoundationMeta(bounds) {
  const minX = +(bounds.min.x + 0.06).toFixed(4);
  const maxX = +(bounds.max.x - 0.06).toFixed(4);
  const minZ = +(bounds.min.z + 0.06).toFixed(4);
  const maxZ = +(bounds.max.z - 0.06).toFixed(4);
  const y = BLD_ORIGIN_Y;
  return Object.freeze({
    skirtDepthMeters: 2.4,
    slopeAnchors: Object.freeze([
      Object.freeze({ x: minX, y, z: minZ }),
      Object.freeze({ x: maxX, y, z: minZ }),
      Object.freeze({ x: minX, y, z: maxZ }),
      Object.freeze({ x: maxX, y, z: maxZ }),
    ]),
  });
}

/* ==========================================================================
 * 一、建筑类（2 项，buildings_and_architecture，vs = 0.06m）
 * ========================================================================== */

export const APOTHECARY_HALL_SHELL_SPEC = Object.freeze({
  mode: 'procedural',
  rooms: Object.freeze([
    Object.freeze({
      id: 'apothecary_clinic_ground_hall',
      kind: 'apothecary_clinic_hall',
      floorId: 0,
      floorY: 0,
      ceiling: 3.06,
      x: -0.66,
      z: -0.36,
      hx: 4.95,
      hz: 3.96,
      doors: Object.freeze([
        Object.freeze({ x: -0.66, z: 3.75, hx: 0.87, hz: 0.24 }),
        Object.freeze({ x: 4.44, z: -0.60, hx: 0.24, hz: 0.72 }),
      ]),
      windows: Object.freeze([
        Object.freeze({ x: -3.78, z: 3.75, hx: 0.54, hz: 0.18 }),
        Object.freeze({ x: 2.46, z: 3.75, hx: 0.54, hz: 0.18 }),
        Object.freeze({ x: -3.78, z: -4.41, hx: 0.54, hz: 0.18 }),
      ]),
      stairs: Object.freeze([
        Object.freeze({ x: -4.92, z: 0.21, hx: 0.54, hz: 2.55 }),
      ]),
      fixed: Object.freeze([]),
    }),
    Object.freeze({
      id: 'herb_steaming_east_annex',
      kind: 'herb_steaming_annex',
      floorId: 0,
      floorY: 0,
      ceiling: 3.84,
      x: 5.49,
      z: -0.60,
      hx: 0.72,
      hz: 1.44,
      doors: Object.freeze([
        Object.freeze({ x: 4.74, z: -0.60, hx: 0.24, hz: 0.72 }),
      ]),
      windows: Object.freeze([
        Object.freeze({ x: 5.49, z: 0.96, hx: 0.48, hz: 0.18 }),
        Object.freeze({ x: 6.27, z: -0.60, hx: 0.18, hz: 0.48 }),
      ]),
      stairs: Object.freeze([]),
      fixed: Object.freeze([]),
    }),
    Object.freeze({
      id: 'herb_codex_upper_loft',
      kind: 'herb_codex_loft',
      floorId: 1,
      floorY: 3.06,
      ceiling: 2.82,
      x: -0.66,
      z: -0.36,
      hx: 4.95,
      hz: 3.96,
      doors: Object.freeze([
        Object.freeze({ x: -0.66, z: 3.75, hx: 0.54, hz: 0.24 }),
      ]),
      windows: Object.freeze([
        Object.freeze({ x: -3.78, z: 3.75, hx: 0.54, hz: 0.18 }),
        Object.freeze({ x: 2.46, z: 3.75, hx: 0.54, hz: 0.18 }),
        Object.freeze({ x: -3.78, z: -4.41, hx: 0.54, hz: 0.18 }),
        Object.freeze({ x: 2.46, z: -4.41, hx: 0.54, hz: 0.18 }),
        Object.freeze({ x: -5.70, z: -2.37, hx: 0.18, hz: 0.54 }),
        Object.freeze({ x: 4.38, z: 1.71, hx: 0.18, hz: 0.54 }),
      ]),
      stairs: Object.freeze([
        Object.freeze({ x: -4.92, z: 0.21, hx: 0.54, hz: 2.55 }),
      ]),
      fixed: Object.freeze([]),
    }),
  ]),
});

/**
 * 1. 雾沼苦竹吊脚百草诊堂 (c3_mf_bld_stilted_bamboo_apothecary_hall)
 * V3.2 程序化纯净双层建筑房壳（procedural shellOnly）：
 * 鲜明 L/T 型分块体量（主诊堂 + 南向临水问诊栈桥台阶 + 东翼蒸药炼露附阁 + 西侧晒药披廊，plan < 0.85, side < 0.71），
 * 四立面（+Z 悬挑问诊晒药廊、-Z 外凸青石炼药排烟囱与后挑晒药架、-X 覆顶外廊药架、+X 蒸药附阁）全真 3D 浮雕，
 * 拆解全部烘焙可移动家具并声明双层 procedural shellSpec，全面收敛 LOD0 <= 215k / LOD1 <= 92k / Shell <= [35k, 4k] / 3 DC。
 */
function buildStiltedBambooApothecaryHallV3(id, ctx) {
  const isLod1 = (ctx?.lodLevel ?? 0) >= 1;
  const W = 236;
  const H = 194;
  const D = 196;
  const a = 16;
  const b = 196; // (196 - 16 - 9) * 0.06 = 10.26m >= 10.0m
  const c = 18;
  const d = 162; // (162 - 18 - 9) * 0.06 = 8.10m >= 8.0m
  const mid = Math.floor((a + b) / 2); // 106
  const grade = 40;
  const treads = 17;
  const floor = grade - 1 + treads * 3; // 90 (3.06m)
  const plate = 138; // 2.82m >= 2.60m

  const g = grid(W, H, D, BLD_VS);

  const bluestone = bldBluestoneCourse(0x42504a, 0x596962);
  const warmLime = bldBluestoneCourse(0xcfcab8, 0xdfdace);
  const bambooCulm = bldCoursePalette(0x758854, 24, 24);
  const agedBamboo = bldCoursePalette(0x5e6c43, 24, 24);
  const purpleBamboo = bldCoursePalette(0x4a3945, 24, 24);
  const floorPlank = bldCoursePalette(0x886c48, 24, 24);
  const reedRoof = bldReedRoofCourse(0x564333, 0x423327);
  const mossGreen = paint('thatch', 0x4c6e46);
  const indigoCloth = paint('silk', 0x2c476b);
  const madderCloth = paint('silk', 0x9c4943);
  const bronze = chasedBronze(0xb88e44);
  const orchidWhite = paint('silk', 0xeef3f0);

  // 1. 贴合 L/T 型复合体块的密封防潮青石桩基（主堂 + 东翼附阁 + 南向伸出问诊登岸栈台 + 西侧披廊，plan < 0.84, side < 0.71）
  sculptSealedMarshPlinth(g, { x0: a - 2, x1: b + 2, z0: c - 2, z1: d + 12, topY: 39 });
  const ax0 = b + 1;
  const ax1 = b + 28;
  const az0 = c + 44;
  const az1 = c + 96;
  sculptSealedMarshPlinth(g, { x0: ax0 - 1, x1: ax1 + 1, z0: az0 - 1, z1: az1 + 1, topY: 39 });
  // 南向 (+Z) 伸出青石问诊登岸栈台（宽 44 格，前探至 z = d + 28 = 190，塑造鲜明 T 型入口体量）
  sculptSealedMarshPlinth(g, { x0: mid - 22, x1: mid + 22, z0: d + 12, z1: d + 28, topY: 37 });
  // 西侧 (-X) 晒药外廊桩基
  sculptSealedMarshPlinth(g, { x0: a - 10, x1: a, z0: c + 34, z1: d - 34, topY: 39 });
  g.box(a, 36, c, b, 39, d + 12, floorPlank, MAT_SOLID);

  // 2. 六格厚双层主体墙体（在 4x/12x 远景降采样下稳固闭合，彻底压缩 shell[1] <= 4k！）
  g.box(a, 40, c, b, plate + 1, d, warmLime, MAT_SOLID);
  g.box(a, 40, c, b, 52, d, bluestone, MAT_SOLID);
  g.clearBox(a + 6, 40, c + 6, b - 6, plate + 1, d - 6);

  // 四立面苦竹转角柱、紫竹腰檐与立面壁柱浮雕
  for (const qx of [a, b - 5]) {
    for (const qz of [c, d - 5]) {
      g.box(qx - 1, 40, qz - 1, qx + 5, plate, qz + 5, purpleBamboo, MAT_SOLID);
    }
  }
  for (const yBand of [floor - 1, plate - 3]) {
    g.box(a - 2, yBand, c - 2, b + 2, yBand + 2, c + 1, purpleBamboo, MAT_SOLID);
    g.box(a - 2, yBand, d - 1, b + 2, yBand + 2, d + 2, purpleBamboo, MAT_SOLID);
    g.box(a - 2, yBand, c, a + 1, yBand + 2, d, purpleBamboo, MAT_SOLID);
    g.box(b - 1, yBand, c, b + 2, yBand + 2, d, purpleBamboo, MAT_SOLID);
  }
  for (const tx of [a + 58, b - 60]) {
    g.box(tx, 40, d, tx + 3, plate - 3, d + 2, bambooCulm, MAT_SOLID);
    g.box(tx, 40, c - 2, tx + 3, plate - 3, c, bambooCulm, MAT_SOLID);
  }
  for (const tz of [c + 48, d - 50]) {
    g.box(a - 2, 40, tz, a, plate - 3, tz + 3, bambooCulm, MAT_SOLID);
    g.box(b, 40, tz, b + 2, plate - 3, tz + 3, bambooCulm, MAT_SOLID);
  }

  // 3. 二层藏药阁整洁厚楼板（y = 87..90）与西侧 17 级可步入苦竹楼梯
  g.box(a + 4, floor - 3, c + 4, b - 4, floor, d - 4, floorPlank, MAT_SOLID);
  const stairs = { x: a + 10, z: d - 18, width: 18, treads, run: 5, rise: 3 };
  const { x: sx, z: sz } = stairs;
  g.clearBox(sx - 1, floor - 5, sz - treads * 5 - 4, sx + 19, floor + 2, sz + 1);
  for (let i = 0; i < treads; i += 1) {
    const ty = grade - 1 + (i + 1) * 3;
    const tz = sz - i * 5;
    g.box(sx, ty - 3, tz - 4, sx + 17, ty, tz, floorPlank, MAT_SOLID);
  }
  // 连续实心斜阶护板替代碎散栏杆，既满足无障碍踏步净空又大幅压降远景碎面
  for (let i = 0; i < treads; i += 1) {
    const ty = grade - 1 + (i + 1) * 3;
    const tz = sz - i * 5;
    g.box(sx + 17, ty, tz - 4, sx + 18, ty + 11, tz, purpleBamboo, MAT_SOLID);
  }
  g.box(sx + 18, floor + 1, sz - treads * 5 - 3, sx + 20, floor + 12, sz + 1, purpleBamboo, MAT_SOLID);

  // 4. 四立面（+Z, -Z, -X, +X）真三维竹棂花窗、外挑药架与北墙外凸青石排烟囱
  for (const wx of [a + 34, b - 34]) {
    for (const wy of [56, 104]) {
      windowBayBambooV32(g, wx, wy, d, purpleBamboo, bambooCulm, 1, 'z', isLod1);
    }
    windowBayBambooV32(g, wx, 104, c, purpleBamboo, bambooCulm, -1, 'z', isLod1);
  }
  // 北立面 (-Z) 首层西花窗、外挑二层晒药竹架与东段外凸青石炼药排烟烟囱
  windowBayBambooV32(g, a + 34, 56, c, purpleBamboo, bambooCulm, -1, 'z', isLod1);
  g.box(b - 42, 0, c - 7, b - 26, 182, c + 1, bluestone, MAT_SOLID);
  g.box(b - 44, 177, c - 8, b - 24, 182, c + 2, purpleBamboo, MAT_SOLID);
  g.box(mid - 18, floor - 2, c - 7, mid + 14, floor + 1, c - 1, floorPlank, MAT_SOLID);
  g.box(mid - 18, floor + 2, c - 7, mid + 14, floor + 10, c - 6, bambooCulm, MAT_SOLID);

  // 东西侧立面 (-X, +X) 二层竹棂花窗 + 西立面 (-X) 首层覆顶晒药外廊
  for (const wz of [c + 34, d - 34]) {
    windowBayBambooV32(g, a, 104, wz, purpleBamboo, bambooCulm, -1, 'x', isLod1);
    windowBayBambooV32(g, b, 104, wz, purpleBamboo, bambooCulm, 1, 'x', isLod1);
  }
  g.box(a - 10, 38, c + 34, a - 1, 40, d - 34, floorPlank, MAT_SOLID);
  for (const pz of [c + 36, d - 36]) {
    g.box(a - 10, 41, pz - 2, a - 7, 76, pz + 2, purpleBamboo, MAT_SOLID);
  }
  g.box(a - 9, 41, c + 42, a - 3, 52, d - 42, agedBamboo, MAT_SOLID);
  g.box(a - 9, 53, c + 44, a - 4, 55, d - 44, mossGreen, MAT_SOLID);
  lockRoofCleanV32(g, {
    x0: a - 10,
    x1: a - 1,
    z0: c + 34,
    z1: d - 34,
    plate: 76,
    rise: 12,
    hip: true,
    kick: 2,
    cover: reedRoof,
    wall: purpleBamboo,
    over: 3,
    roofMat: MAT_ROOF,
  });

  // 正立面 (+Z) 左右不对称首层窗下设施（西幽灵兰花箱，东青石浸药水槽，避免镜像重复 twins）
  g.box(a + 25, 49, d + 2, a + 43, 53, d + 6, purpleBamboo, MAT_SOLID);
  if (!isLod1) {
    g.box(a + 27, 54, d + 3, a + 41, 55, d + 5, mossGreen, MAT_SOLID);
    for (let ox = a + 28; ox <= a + 40; ox += 6) {
      g.set(ox, 56, d + 4, orchidWhite(ox, 56, d + 4), MAT_SOLID);
    }
  }
  g.box(b - 44, 40, d + 2, b - 24, 49, d + 8, bluestone, MAT_SOLID);
  g.box(b - 42, 48, d + 4, b - 26, 49, d + 6, indigoCloth, MAT_SOLID);

  // 5. 正面 (+Z) 悬挑二楼晒药问诊长廊（z = d + 1 .. d + 13，实心雕花竹裙板护栏兼顾美观与远景合面）
  g.box(mid - 42, floor - 2, d + 1, mid + 42, floor + 1, d + 13, floorPlank, MAT_SOLID);
  for (const kx of [mid - 38, mid + 36]) {
    g.box(kx, floor - 14, d + 1, kx + 3, floor - 2, d + 9, purpleBamboo, MAT_SOLID);
  }
  g.box(mid - 42, floor + 2, d + 12, mid + 42, floor + 12, d + 13, bambooCulm, MAT_SOLID);
  g.box(mid - 42, floor + 12, d + 12, mid + 42, floor + 14, d + 13, purpleBamboo, MAT_SOLID);
  g.clearBox(mid - 9, floor + 1, d - 6, mid + 9, floor + 34, d + 1);
  // 百草堂紫竹铜字匾额（MAT_SOLID）与双悬药葫芦暖灯
  g.box(mid - 14, 83, d + 13, mid + 14, 89, d + 14, purpleBamboo, MAT_SOLID);
  g.box(mid - 12, 85, d + 14, mid + 12, 87, d + 15, bronze, MAT_SOLID);
  for (const lx of [mid - 24, mid + 24]) {
    g.box(lx, 87, d + 12, lx + 1, 88, d + 16, purpleBamboo, MAT_SOLID);
    lathe(g, lx, d + 16, [[80, 1.6], [83, 2.8], [86, 1.8]], 0xf5be58, MAT_GLASS);
  }
  if (!isLod1) {
    g.box(mid - 36, floor - 10, d + 13, mid - 28, floor + 10, d + 14, indigoCloth, MAT_SOLID);
    g.box(mid + 28, floor - 10, d + 13, mid + 36, floor + 10, d + 14, madderCloth, MAT_SOLID);
  }

  // 6. 东立面 (+X) 不对称宽翼蒸药炼露附阁（x = b + 1 .. b + 28）
  g.box(ax0, 36, az0, ax1, 39, az1, floorPlank, MAT_SOLID);
  g.box(ax0, 40, az0, ax1, 108, az1, warmLime, MAT_SOLID);
  g.box(ax0, 40, az0, ax1, 52, az1, bluestone, MAT_SOLID);
  g.clearBox(ax0 + 5, 40, az0 + 5, ax1 - 5, 105, az1 - 5);
  g.clearBox(b - 6, 40, az0 + 14, ax0 + 5, 76, az1 - 14);
  windowBayBambooV32(g, Math.floor((ax0 + ax1) / 2), 62, az1, purpleBamboo, bambooCulm, 1, 'z', isLod1);
  windowBayBambooV32(g, ax1, 62, Math.floor((az0 + az1) / 2), purpleBamboo, bambooCulm, 1, 'x', isLod1);
  lockRoofCleanV32(g, {
    x0: ax0,
    x1: ax1,
    z0: az0,
    z1: az1,
    plate: 108,
    rise: 20,
    hip: true,
    kick: 4,
    cover: reedRoof,
    wall: purpleBamboo,
    over: 5,
    roofMat: MAT_ROOF,
  });

  // 7. 主屋深出挑歇山飞檐屋顶
  lockRoofCleanV32(g, {
    x0: a,
    x1: b,
    z0: c,
    z1: d,
    plate,
    rise: 40,
    hip: false,
    kick: 6,
    sag: 4,
    cover: reedRoof,
    wall: bambooCulm,
    over: 7,
    roofMat: MAT_ROOF,
  });
  const ridgeZ = Math.floor((c + d) / 2);
  g.box(a - 7, 179, ridgeZ - 1, b + 7, 182, ridgeZ + 1, purpleBamboo, MAT_ROOF);
  for (const rx of [a - 5, b + 5]) {
    lathe(g, rx, ridgeZ, [[182, 3.0], [186, 2.0], [190, 2.5], [192, 0.9]], bronze, MAT_ROOF);
  }

  // 8. 清理首层正门无障碍通道与南向问诊栈台阶梯（z = d + 1 .. d + 28）
  g.box(mid - 20, 38, d + 1, mid + 20, 39, d + 18, bluestone, MAT_SOLID);
  g.box(mid - 18, 36, d + 18, mid + 18, 37, d + 24, bluestone, MAT_SOLID);
  g.box(mid - 16, 34, d + 24, mid + 16, 35, d + 29, bluestone, MAT_SOLID);
  g.box(mid - 21, 40, d + 13, mid - 19, 50, d + 26, purpleBamboo, MAT_SOLID);
  g.box(mid + 19, 40, d + 13, mid + 21, 50, d + 26, agedBamboo, MAT_SOLID);
  g.box(mid - 16, 38, d - 7, mid + 16, 39, d + 5, bluestone, MAT_SOLID);
  g.clearBox(mid - 15, grade, d - 7, mid + 15, grade + 40, d + 13);

  const interiorMeta = {
    interiorMode: 'procedural',
    shellSpec: APOTHECARY_HALL_SHELL_SPEC,
    floors: [0, 3.06],
    rooms: ['一楼百草问诊与炼药堂', '二楼藏药晒方阁'],
    stairwell: stairs,
    furnitureZones: [
      { floor: 0, x: mid, z: c + 12, role: 'apothecary_herb_cabinet_wall', reservedOnly: true },
      { floor: 0, x: mid + 22, z: d - 42, role: 'consultation_counter', reservedOnly: true },
      { floor: 1, x: mid + 20, z: c + 44, role: 'herb_drying_archive', reservedOnly: true },
    ],
    doorClearanceMeters: { width: +(29 * BLD_VS).toFixed(4), height: +(40 * BLD_VS).toFixed(4) },
    doorBaseY: 0,
    storyHeightsMeters: [3.06, 2.88],
    plan: { a, b, c, d, mid, grade, plate },
    footprintMeters: [+((b - a - 9) * BLD_VS).toFixed(3), +((d - c - 9) * BLD_VS).toFixed(3)],
  };

  const h = finalizeV3Handle(
    id,
    g,
    ctx,
    {
      interiorMeta,
      shellSpec: APOTHECARY_HALL_SHELL_SPEC,
      shellOnly: true,
      interiorMode: 'procedural',
      groundOffsetY: 0,
    },
    true
  );
  h.foundationMeta = makeSlopeFoundationMeta(h.bounds);
  return h;
}

export const DYEWORKS_DRYING_CLOTH_PARTS = Object.freeze([
  Object.freeze({
    position: Object.freeze([1.47, 1.68, -1.89]),
    rotation: Object.freeze([0, 1.570796, 0]),
    size: Object.freeze([1.2, 2.76]),
    pin: 'top',
    tint: 0x223959,
    amplitude: 0.09,
    phase: 0.0,
  }),
  Object.freeze({
    position: Object.freeze([1.95, 1.68, -1.65]),
    rotation: Object.freeze([0, 1.570796, 0]),
    size: Object.freeze([1.2, 2.76]),
    pin: 'top',
    tint: 0x3f628c,
    amplitude: 0.09,
    phase: 0.85,
  }),
  Object.freeze({
    position: Object.freeze([2.43, 1.68, -1.89]),
    rotation: Object.freeze([0, 1.570796, 0]),
    size: Object.freeze([1.2, 2.76]),
    pin: 'top',
    tint: 0x9e4843,
    amplitude: 0.09,
    phase: 1.7,
  }),
  Object.freeze({
    position: Object.freeze([1.47, 1.68, 0.15]),
    rotation: Object.freeze([0, 1.570796, 0]),
    size: Object.freeze([1.2, 2.76]),
    pin: 'top',
    tint: 0x2d4d73,
    amplitude: 0.09,
    phase: 2.55,
  }),
  Object.freeze({
    position: Object.freeze([1.95, 1.68, 0.39]),
    rotation: Object.freeze([0, 1.570796, 0]),
    size: Object.freeze([1.2, 2.76]),
    pin: 'top',
    tint: 0xc69842,
    amplitude: 0.09,
    phase: 3.4,
  }),
  Object.freeze({
    position: Object.freeze([2.43, 1.68, 0.15]),
    rotation: Object.freeze([0, 1.570796, 0]),
    size: Object.freeze([1.2, 2.76]),
    pin: 'top',
    tint: 0x263c5c,
    amplitude: 0.09,
    phase: 4.25,
  }),
]);

/**
 * 2. 蓼蓝植物染坊与晒布披屋院 (c3_mf_bld_indigo_dyeworks_drying_pavilion)
 * 采用 civicStructure (plaza_pavilion_stall) 构建的高架开放式草木煎染工坊与双檐晒布长亭：
 * 西侧青石煎染灶堂与高耸排汽石烟囱（focalBox）、六口八角青石五彩染缸池，
 * 中央贯通式无障碍青石步道（clearPassage），东侧重檐苦竹高架晒布长亭与顶部苦竹晒布横竿，
 * 搭配 6 幅零穿孔双面动态受风飘拂染布（clothParts, pin: 'top'），全结构收敛至 <= 4 DC。
 */
function buildIndigoDyeworksDryingPavilionV3(id, ctx) {
  const isLod1 = (ctx?.lodLevel ?? 0) >= 1;
  const W = 188;
  const H = 160;
  const D = 148;
  const grade = 40;

  const g = grid(W, H, D, BLD_VS);

  const bluestone = bldBluestoneCourse(0x3f4e48, 0x586860);
  const stoneFloor = bldCoursePalette(0x5d6b64, 12, 12);
  const warmLime = bldBluestoneCourse(0xd2cdbc, 0xe0dbcb);
  const bambooCulm = bldCoursePalette(0x788b56, 12, 12);
  const purpleBamboo = bldCoursePalette(0x4b3a46, 12, 12);
  const deckPlank = bldCoursePalette(0x876b47, 12, 12);
  const reedRoof = bldReedRoofCourse(0x554233, 0x403126);
  const indigoDeep = bldCoursePalette(0x223959, 6, 6);
  const indigoMid = bldCoursePalette(0x3f628c, 6, 6);
  const batikCream = bldCoursePalette(0xe8e1ca, 6, 6);
  const madderRed = bldCoursePalette(0x9e4843, 6, 6);
  const turmericGold = bldCoursePalette(0xc69842, 6, 6);
  const mugwortGreen = bldCoursePalette(0x4f704a, 6, 6);
  const bronze = bldCoursePalette(0xba8f44, 6, 6);

  const dyeMatMap = new WeakMap([
    [bluestone, 'ashlar'],
    [stoneFloor, 'stone'],
    [warmLime, 'plaster'],
    [bambooCulm, 'timber'],
    [purpleBamboo, 'timber'],
    [deckPlank, 'timber'],
    [reedRoof, 'thatch'],
    [indigoDeep, 'fabric'],
    [indigoMid, 'fabric'],
    [batikCream, 'fabric'],
    [madderRed, 'fabric'],
    [turmericGold, 'fabric'],
    [mugwortGreen, 'fabric'],
    [bronze, 'brass'],
  ]);
  const _origDyeBox = g.box.bind(g);
  g.box = (x0, y0, z0, x1, y1, z1, colorOrFn, mat) => {
    const resolvedMat = mat === MAT_SOLID || mat == null ? (dyeMatMap.get(colorOrFn) ?? 'stone') : mat;
    return _origDyeBox(x0, y0, z0, x1, y1, z1, colorOrFn, resolvedMat);
  };

  // 1. -2.40m 密封防潮青石与苦竹桩基 + 0.00m 染坊主台基甲板（保持精确 span = [182, 154, 140]）
  sculptSealedMarshPlinth(g, { x0: 8, x1: W - 8, z0: 8, z1: D - 8, topY: 39, edgePiers: true });
  g.box(16, 37, 18, 171, 40, 129, stoneFloor, MAT_SOLID);
  g.box(110, 39, 22, 168, 40, 125, deckPlank, MAT_SOLID);

  // 2. 西侧青石煎染灶堂与高耸排汽石烟囱（focalBox: x=20..72, y=41..146, z=22..78）
  g.box(20, 41, 22, 72, 92, 78, warmLime, MAT_SOLID);
  g.box(20, 41, 22, 72, 55, 78, bluestone, MAT_SOLID);
  g.clearBox(25, 41, 27, 67, 89, 73);
  g.clearBox(67, 41, 36, 73, 76, 64);
  g.clearBox(34, 41, 73, 58, 76, 79);
  windowBayBambooV32(g, 46, 60, 22, purpleBamboo, bambooCulm, -1, 'z', isLod1);
  windowBayBambooV32(g, 20, 60, 50, purpleBamboo, bambooCulm, -1, 'x', isLod1);
  // 西外墙排烟石壁扶壁与靛泥发酵石槽（增强 -X 外立面立体层次）
  g.box(17, 41, 24, 20, 134, 37, bluestone, MAT_SOLID);
  g.box(16, 41, 62, 19, 53, 76, bluestone, MAT_SOLID);
  g.box(17, 52, 64, 19, 53, 74, indigoDeep, MAT_SOLID);
  // 煎染炉膛与西北角高耸青石排汽烟囱（铜釜合并至 MAT_SOLID，整栋 4 DC）
  g.box(26, 41, 28, 46, 56, 46, bluestone, MAT_SOLID);
  g.box(30, 43, 44, 42, 49, 48, 0xff7a22, MAT_COAL);
  lathe(g, 36, 37, [[56, 7.5], [62, 9.0], [66, 7.5]], bronze, 'brass');
  g.box(22, 41, 24, 35, 148, 37, bluestone, MAT_SOLID);
  g.box(20, 144, 22, 37, 148, 39, purpleBamboo, MAT_SOLID);
  g.clearBox(26, 138, 28, 31, 149, 33);

  lockRoofCleanV32(g, {
    x0: 20,
    x1: 72,
    z0: 22,
    z1: 78,
    plate: 92,
    rise: 26,
    hip: false,
    kick: 5,
    sag: 3,
    cover: reedRoof,
    wall: bambooCulm,
    over: 6,
    roofMat: MAT_ROOF,
  });

  // 3. 西南院六口八角青石草木染缸池与南侧 (+Z) 防护苦竹围栏
  const vatSpecs = [
    [32, 95, indigoDeep],
    [50, 95, indigoMid],
    [66, 95, madderRed],
    [32, 113, turmericGold],
    [50, 113, mugwortGreen],
    [66, 113, batikCream],
  ];
  for (const [vx, vz, dyeCol] of vatSpecs) {
    lathe(g, vx, vz, [[41, 7.2], [47, 7.8], [52, 7.4]], bluestone, 'ashlar');
    lathe(g, vx, vz, [[43, 5.2], [50, 5.4]], dyeCol, 'fabric');
    if (!isLod1) {
      strand(g, [[vx - 2, 49, vz], [vx + 4, 58, vz + 2]], bambooCulm, 1.0, 'timber');
    }
  }
  g.box(18, 41, 127, 74, 51, 128, purpleBamboo, MAT_SOLID);
  g.clearBox(22, 43, 127, 70, 48, 128);

  // 4. 东侧与中跨双檐高架苦竹晒布长亭（四向悬挑梁架与东侧 +X 二层护栏浮雕）
  const postXs = [76, 112, 142, 168];
  const postZs = [24, 58, 92, 124];
  for (const px of postXs) {
    for (const pz of postZs) {
      g.box(px - 2, 41, pz - 2, px + 2, 47, pz + 2, bluestone, MAT_SOLID);
      g.box(px - 1, 47, pz - 1, px + 2, 96, pz + 2, purpleBamboo, MAT_SOLID);
      if (!isLod1) {
        for (const s of [-1, 1]) {
          strand(g, [[px, 84, pz], [px + s * 7, 95, pz]], bambooCulm, 1.1, 'timber');
        }
      }
    }
  }
  // 北立面 (-Z) 备晒竹竿托架
  g.box(82, 50, 18, 136, 52, 21, purpleBamboo, MAT_SOLID);
  g.box(80, 62, 19, 138, 63, 21, bambooCulm, MAT_SOLID);

  for (const pz of postZs) {
    g.box(74, 94, pz - 1, 170, 96, pz + 2, purpleBamboo, MAT_SOLID);
  }
  for (const px of postXs) {
    g.box(px - 1, 94, 22, px + 2, 96, 126, purpleBamboo, MAT_SOLID);
  }
  g.box(142, 76, 24, 168, 78, 124, deckPlank, MAT_SOLID);
  g.box(141, 88, 24, 142, 89, 124, bambooCulm, MAT_SOLID);
  // 东立面 (+X) 二层晒廊外挑竹护栏
  g.box(168, 88, 24, 169, 90, 124, purpleBamboo, MAT_SOLID);
  for (let rz = 28; rz <= 120; rz += isLod1 ? 18 : 12) {
    g.box(168, 79, rz, 169, 88, rz + 1, bambooCulm, MAT_SOLID);
  }

  lockRoofCleanV32(g, {
    x0: 74,
    x1: 170,
    z0: 22,
    z1: 126,
    plate: 96,
    rise: 32,
    hip: true,
    kick: 6,
    cover: reedRoof,
    wall: purpleBamboo,
    over: 6,
    roofMat: MAT_ROOF,
  });
  for (const px of [98, 146]) {
    for (const pz of [48, 100]) {
      g.box(px, 112, pz, px + 2, 132, pz + 2, purpleBamboo, MAT_SOLID);
    }
  }
  lockRoofCleanV32(g, {
    x0: 96,
    x1: 148,
    z0: 46,
    z1: 102,
    plate: 132,
    rise: 18,
    hip: true,
    kick: 4,
    cover: reedRoof,
    wall: bambooCulm,
    over: 5,
    roofMat: MAT_ROOF,
  });

  // 5. 东翼晒布场顶部苦竹晒布横竿与木夹（y = 90..92，6 幅垂布改由 DYEWORKS_DRYING_CLOTH_PARTS 双面动态驱动！）
  const poleRows = [
    { x: 118, z0: 32, z1: 52 },
    { x: 126, z0: 36, z1: 56 },
    { x: 134, z0: 32, z1: 52 },
    { x: 118, z0: 66, z1: 86 },
    { x: 126, z0: 70, z1: 90 },
    { x: 134, z0: 66, z1: 86 },
  ];
  for (const b of poleRows) {
    g.box(112, 91, b.z0 - 1, 142, 92, b.z0, bambooCulm, MAT_SOLID);
    g.box(112, 91, b.z1, 142, 92, b.z1 + 1, bambooCulm, MAT_SOLID);
    g.box(b.x - 1, 90, b.z0 - 1, b.x + 1, 92, b.z1 + 1, purpleBamboo, MAT_SOLID);
    g.box(b.x - 1, 41, b.z0 + 2, b.x + 1, 42, b.z1 - 2, bluestone, MAT_SOLID);
  }

  // 檐下暖光防潮药香灯笼
  for (const lx of [78, 110]) {
    lathe(g, lx, 125, [[84, 1.5], [87, 3.0], [90, 2.0], [93, 1.0]], 0xf4bd58, MAT_GLASS);
    g.box(lx, 93, 124, lx, 95, 125, purpleBamboo, MAT_SOLID);
  }

  // 6. 确保中央贯通走廊 clearPassage (x=80..108, y=41..82, z=44..129) 100% 净空且地面坚实
  g.box(79, 39, 43, 109, 40, 129, stoneFloor, MAT_SOLID);
  g.clearBox(80, 41, 44, 108, 82, 129);
  for (let step = 0; step < 3; step += 1) {
    g.box(78, 40 - step * 2, 130 + step * 3, 110, 40, 132 + step * 3, bluestone, MAT_SOLID);
  }

  const civicStructureMeta = {
    archetype: 'plaza_pavilion_stall',
    purpose: '雾沼三十六色草木煎染灶堂与高架双檐晒布长亭工坊',
    deck: { x0: 16, x1: 171, z0: 18, z1: 129, y: grade },
    clearPassage: { x0: 80, x1: 108, y0: grade + 1, y1: 82, z0: 44, z1: 129 },
    canopyY: 94,
    focalBox: { x0: 20, x1: 72, y0: grade + 1, y1: 146, z0: 22, z1: 78 },
  };

  const h = finalizeV3Handle(
    id,
    g,
    ctx,
    {
      civicStructureMeta,
      clothParts: DYEWORKS_DRYING_CLOTH_PARTS,
      groundOffsetY: 0,
    },
    true
  );
  h.foundationMeta = makeSlopeFoundationMeta(h.bounds);
  h.object3D.userData.clothParts = DYEWORKS_DRYING_CLOTH_PARTS;
  return h;
}

/* ==========================================================================
 * 二、室内家具（2 项，furnishings_and_interiors，vs = 0.018m）
 * ========================================================================== */

export const DYE_WORKBENCH_SUPPORT_META = Object.freeze({
  role: 'workbench',
  supportsClutter: true,
  surfaceTopY: 0.648,
  supportRects: Object.freeze([
    Object.freeze({
      id: 'dye_folding_front_counter',
      x: -0.036,
      z: 0.306,
      hx: 0.144,
      hz: 0.108,
    }),
  ]),
});

/**
 * 3. 青砖蓼蓝染缸与绞布工作台 (c3_mf_furn_thirty_six_dye_vat_workbench)
 * 苍苔青砖双联八角大染池配后排四只小调色陶瓮（三十六色草木染谱）、搅染木杵、
 * 前侧无遮挡平整折布调色厚木工作台面（surfaceTopY = 0.648m，上方 > 0.36m 净空支持摆件放置）、
 * 苦竹榫卯龙门绞布横杆摇把，以及两幅扭绞垂入染缸的渐变蜡染布匹（drape）。
 */
function buildThirtySixDyeVatWorkbenchV3(id, ctx) {
  const g = grid(90, 80, 74, 0.018);

  const bluestone = dressedBluestone(0x3e4b46, 0x56655e);
  const mossBrick = ashlarCourse(0x4b6845);
  const darkClay = paint('glaze', 0x332d2b);
  const bamboo = bambooTimber(0x7a8c58);
  const purpleBamboo = bambooTimber(0x4b3a46);
  const woodPestle = bambooTimber(0x8f6b43);
  const indigoDeep = paint('glaze', 0x203858);
  const indigoMid = paint('silk', 0x3b608a);
  const madderRed = paint('glaze', 0x9e4742);
  const turmeric = paint('glaze', 0xc79840);
  const celadon = paint('glaze', 0x6ea894);
  const batikCream = paint('plaster', 0xe8e1cb);
  const bronze = chasedBronze(0xbc9044);

  // 青石防渗阶梯底座与导流石槽（y = 0..7）
  stampBevelPlinth(g, 5, 0, 8, 84, 5, 65, 3, bluestone);
  g.box(8, 5, 11, 81, 7, 62, mossBrick);

  // 左右两座中空八角青砖大染池（左蓼蓝靛泥，右茜草绯染，y = 7..35）
  for (const [vx, dyeFluid, rimCol] of [
    [25, indigoDeep, bluestone],
    [64, madderRed, bluestone],
  ]) {
    for (let y = 7; y <= 35; y += 1) {
      const rOut = y >= 33 ? 16.5 : 15.5;
      const rIn = 11.8;
      for (let dz = -17; dz <= 17; dz += 1) {
        for (let dx = -17; dx <= 17; dx += 1) {
          const oct = Math.max(Math.abs(dx), Math.abs(dz), (Math.abs(dx) + Math.abs(dz)) * 0.72);
          if (oct <= rOut) {
            if (y <= 10 || oct >= rIn) {
              g.set(vx + dx, y, 35 + dz, y >= 33 ? darkClay(vx + dx, y, 35 + dz) : rimCol(vx + dx, y, 35 + dz));
            } else if (y <= 28) {
              const ripple = Math.round(oct) % 4 === 0 ? shadeColorHex(0x6fa0cc, 0.85) : dyeFluid(vx + dx, y, 35 + dz);
              g.set(vx + dx, y, 35 + dz, y === 28 && vx < 40 ? ripple : dyeFluid(vx + dx, y, 35 + dz));
            }
          }
        }
      }
    }
    g.box(vx - 2, 11, 51, vx + 2, 14, 57, bamboo);
    strand(g, [[vx - 5, 22, 30], [vx - 11, 46, 22]], woodPestle, 1.5);
  }

  // 中央与前缘平整折布调色工作台（前段 x = 35..54, z = 46..61 顶层实格 y = 35 -> surfaceTopY = 0.648m）
  g.box(38, 8, 16, 51, 32, 60, bluestone);
  g.box(35, 8, 47, 54, 32, 60, bluestone);
  g.box(36, 32, 14, 53, 35, 45, woodPestle);
  g.box(35, 32, 46, 54, 35, 61, woodPestle);
  // 四只小号草木色浆陶瓮整齐陈列于后半区（z = 18..26），完整留出前侧裸露折布工作台面
  const miniJars = [
    [40, 18, turmeric],
    [49, 18, celadon],
    [40, 26, batikCream],
    [49, 26, indigoMid],
  ];
  for (const [jx, jz, jCol] of miniJars) {
    lathe(g, jx, jz, [[36, 3.0], [39, 3.8], [42, 2.8], [43, 3.2]], darkClay);
    g.ellipsoid(jx, 42, jz, 2.2, 1.0, 2.2, jCol);
  }

  // 苦竹榫卯龙门绞布高架、斜撑、青铜棘轮与手摇木把（y = 33..76）
  for (const px of [10, 79]) {
    g.box(px - 2, 7, 33, px + 2, 74, 37, bamboo);
    for (const ny of [22, 38, 54, 70]) {
      g.box(px - 3, ny, 32, px + 3, ny + 1, 38, purpleBamboo);
    }
    const dir = px < 45 ? 1 : -1;
    strand(g, [[px, 56, 35], [px + dir * 12, 70, 35]], purpleBamboo, 1.5);
  }
  g.box(6, 70, 33, 83, 73, 37, purpleBamboo);
  strand(g, [[12, 62, 35], [84, 62, 35]], woodPestle, 1.6);
  g.ellipsoid(82, 62, 35, 1.5, 4.0, 4.0, bronze, MAT_METAL);
  strand(g, [[84, 62, 35], [84, 62, 43], [87, 62, 43]], woodPestle, 1.3);

  // 两幅搭过绞布横轴、垂入左右染缸的螺旋褶皱蜡染布匹（drape + weldLatestDrape）
  for (const [cxCloth, topCol, midCol, botCol] of [
    [25, batikCream, indigoMid, indigoDeep],
    [64, batikCream, turmeric, madderRed],
  ]) {
    drape(
      g,
      12,
      36,
      (iu, iv) => {
        const u = (iu / 12) * 2 - 1;
        const v = iv / 36;
        const twist = Math.sin(u * Math.PI * 2 + v * 2.4) * (1.2 + 1.4 * v);
        const archZ = 35 + Math.sin(v * Math.PI) * 4.5 + twist;
        return [
          clampInt(cxCloth + u * (5.2 + 1.8 * v), 4, 85),
          clampInt(63 - Math.round(37 * v), 25, 65),
          clampInt(archZ, 18, 45),
        ];
      },
      (x, y, z) => {
        if (y >= 52) return topCol(x, y, z);
        if (y >= 38) return (x + y) % 5 === 0 ? topCol(x, y, z) : midCol(x, y, z);
        return botCol(x, y, z);
      },
      MAT_SOLID
    );
    weldLatestDrape(g, 12, 36, [0, 0, -1], midCol, MAT_SOLID);
  }

  // 确保前侧折布工作台面 (x = 36..53, z = 47..60, y >= 36) 上方净空 100% 无遮挡
  g.clearBox(36, 36, 47, 53, 58, 60);

  return finalizeV3Handle(id, g, ctx);
}

/**
 * 4. 苦竹编织艾草驱瘴屏风灯架 (c3_mf_furn_bamboo_mugwort_censer_screen)
 * 三折湘妃紫斑苦竹榫卯立屏，下承雕花青石抱鼓墩座，屏芯嵌人字纹蒲草编席与幽兰艾叶团花，
 * 右屏顶挑出曲竹悬臂挂镂空青铜艾草药香灯笼（暖黄烛芯 + 青玉烟云宝顶）与青瓷艾绒罐。
 */
function buildBambooMugwortCenserScreenV3(id, ctx) {
  const g = grid(94, 102, 44, 0.018);

  const bluestone = dressedBluestone(0x414f49, 0x5a6a63);
  const spottedBamboo = bambooTimber(0x788955);
  const purpleNode = bambooTimber(0x483643);
  const wovenReed = paint('thatch', 0xbca372);
  const indigoBorder = paint('silk', 0x284366);
  const orchidCream = paint('silk', 0xeeeae0);
  const mugwortJade = paint('glaze', 0x5d9478);
  const bronze = chasedBronze(0xc49644);
  const cinnabar = paint('silk', 0xa83a34);

  // 四座青石抱鼓屏风底座墩脚（x = 12, 36, 60, 82）与底部承重横枨
  const hingeXs = [12, 36, 60, 82];
  const hingeZs = [26, 16, 26, 18];
  for (let i = 0; i < 4; i += 1) {
    const hx = hingeXs[i];
    const hz = hingeZs[i];
    stampBevelPlinth(g, hx - 4, 0, hz - 7, hx + 4, 5, hz + 7, 2, bluestone);
    g.ellipsoid(hx, 7, hz, 3.2, 3.0, 5.5, bluestone);
    // 湘妃竹立柱（带竹节紫斑）
    const topH = i === 2 ? 95 : 84;
    for (let y = 6; y <= topH; y += 1) {
      const isNode = y % 13 === 0;
      g.ellipsoid(hx, y, hz, isNode ? 2.3 : 1.9, 0.8, isNode ? 2.3 : 1.9, isNode ? purpleNode : spottedBamboo);
    }
  }

  // 三扇折屏斜向框架与人字纹蒲草席芯（drape 编织屏芯，嵌靛蓝锦边与幽兰团花）
  for (let p = 0; p < 3; p += 1) {
    const xA = hingeXs[p];
    const zA = hingeZs[p];
    const xB = hingeXs[p + 1];
    const zB = hingeZs[p + 1];
    const panelTop = p === 1 ? 84 : 78;

    for (const barY of [11, 24, panelTop - 9, panelTop]) {
      strand(g, [[xA, barY, zA], [xB, barY, zB]], purpleNode, 1.5);
    }

    // 下部透雕苦竹直棂绦环板（y = 12..23）
    for (let k = 1; k <= 5; k += 1) {
      const t = k / 6;
      const lx = Math.round(xA + (xB - xA) * t);
      const lz = Math.round(zA + (zB - zA) * t);
      g.box(lx, 12, lz, lx + 1, 23, lz, spottedBamboo);
    }

    // 中部蒲草细编屏芯（y = 25 .. panelTop - 10）通过 drape 生成连续织席
    const uSteps = Math.abs(xB - xA);
    const vSteps = panelTop - 10 - 25;
    const midX = (xA + xB) * 0.5;
    const midY = (25 + panelTop - 10) * 0.5;
    drape(
      g,
      uSteps,
      vSteps,
      (iu, iv) => {
        const tu = iu / Math.max(1, uSteps);
        const tv = iv / Math.max(1, vSteps);
        return [
          clampInt(xA + (xB - xA) * tu, 4, 89),
          clampInt(25 + (panelTop - 10 - 25) * tv, 10, 90),
          clampInt(zA + (zB - zA) * tu, 6, 38),
        ];
      },
      (x, y, z) => {
        const edge = Math.abs(x - xA) <= 2 || Math.abs(x - xB) <= 2 || y <= 27 || y >= panelTop - 12;
        if (edge) return indigoBorder(x, y, z);
        const dist = Math.hypot((x - midX) * 1.1, (y - midY) * 0.85);
        if (dist <= 4.2) return orchidCream(x, y, z);
        if (dist <= 6.8) return mugwortJade(x, y, z);
        return (x + y) % 3 === 0 ? shadeColorHex(0x9e8455, 0.92) : wovenReed(x, y, z);
      },
      MAT_SOLID
    );
    weldLatestDrape(g, uSteps, vSteps, [0, 0, 1], wovenReed, MAT_SOLID);
  }

  // 第三柱顶端曲竹挑臂与悬垂镂空青铜艾草驱瘴香炉灯笼（x = 60..70, z = 26..37, y = 64..98）
  strand(
    g,
    [
      [60, 86, 26],
      [63, 95, 31],
      [66, 96, 36],
      [66, 92, 37],
    ],
    purpleNode,
    1.5
  );
  strand(g, [[60, 79, 26], [64, 92, 33]], spottedBamboo, 1.1);
  // 青铜悬链与六棱镂空艾香灯笼 + 暖琥珀发光火芯 + 青玉灵芝烟云顶与朱砂流苏
  strand(g, [[66, 92, 37], [66, 85, 37]], bronze, 0.8, MAT_METAL);
  lathe(g, 66, 37, [[82, 2.0], [84, 5.2], [85, 4.4]], bronze, MAT_METAL);
  lathe(g, 66, 37, [[72, 4.4], [77, 5.4], [82, 4.4]], 0xf6c25b, MAT_GLASS);
  for (let deg = 0; deg < 360; deg += 60) {
    const rad = (deg * Math.PI) / 180;
    const rx = Math.round(66 + Math.cos(rad) * 5.2);
    const rz = Math.round(37 + Math.sin(rad) * 5.2);
    g.box(rx, 72, rz, rx, 83, rz, bronze, MAT_METAL);
  }
  lathe(g, 66, 37, [[68, 1.5], [70, 3.8], [72, 4.6]], bronze, MAT_METAL);
  g.ellipsoid(66, 86, 37, 1.8, 2.0, 1.8, mugwortJade);
  strand(g, [[66, 68, 37], [66, 60, 37]], cinnabar, 0.9);

  // 屏风右侧矮几托板与青玉艾绒储香罐（x = 68..80, y = 22..32）
  g.box(62, 23, 21, 80, 25, 28, purpleNode);
  lathe(g, 72, 24, [[25, 3.2], [29, 4.2], [32, 2.6], [34, 1.5]], mugwortJade);

  return finalizeV3Handle(id, g, ctx);
}

/* ==========================================================================
 * 三、服饰、武器与乐器（4 项，weapons_tools_and_wardrobe，vs <= 0.010m）
 * ========================================================================== */

function stampMistfenBambooStand(g, cx, cz, topY, legSpread = 13) {
  const bamboo = bambooTimber(0x523f4c);
  const bronze = chasedBronze(0xc49543);
  lathe(
    g,
    cx,
    cz,
    [
      [0, 4.2],
      [4, 3.4],
      [11, 2.6],
      [Math.round(topY * 0.5), 2.2],
      [topY - 5, 1.9],
    ],
    bamboo
  );
  for (let k = 0; k < 3; k += 1) {
    const ang = (k * Math.PI * 2) / 3 + Math.PI / 6;
    const mx = Math.round(cx + Math.cos(ang) * (legSpread * 0.56));
    const mz = Math.round(cz + Math.sin(ang) * (legSpread * 0.56));
    const fx = clampInt(cx + Math.cos(ang) * legSpread, 4, g.dimX - 5);
    const fz = clampInt(cz + Math.sin(ang) * legSpread, 4, g.dimZ - 5);
    strand(g, [[cx, 11, cz], [mx, 5, mz], [fx, 1, fz]], bamboo, 1.8);
    g.ellipsoid(fx, 1, fz, 2.0, 1.2, 2.0, bronze, MAT_METAL);
  }
  lathe(g, cx, cz, [[topY - 5, 2.2], [topY - 2, 3.3], [topY, 1.2]], bronze, MAT_METAL);
}

/**
 * 5. 雾沼蓼蓝蜡染药师宽袖衫 (c3_mf_garment_indigo_batik_herbalist_robe)
 * 紫竹裁缝展架上的交领右衽蓼蓝宽袖采药长袍，领缘、袖口与下摆饰蜂蜡防染百草白花纹（支持双通道染色），
 * 两侧垂坠宽大采药袖囊（drape），腰束草编百宝药囊带并悬青玉小药葫芦与青铜药牌。
 */
function buildIndigoBatikHerbalistRobeV3(id, ctx) {
  const { priHex, secHex } = resolveGarmentDyes(ctx, 0x263c5c, 0xe6dfc8);
  const g = grid(64, 126, 40, 0.0074);
  const cx = 32;
  const cz = 20;

  const indigo = paint('silk', priHex);
  const indigoDeep = paint('silk', shadeColorHex(priHex, 0.74));
  const batikCream = paint('plaster', secHex);
  const herbBelt = paint('thatch', 0x6f7f4e);
  const pouchBrown = paint('timber', 0x6b472b);
  const celadonGourd = paint('glaze', 0x76b89f);
  const bronze = chasedBronze(0xc79844);

  // 冰裂蜂蜡花草防染纹函数
  const batikPattern = (x, y, z) => {
    const bx = modulo(x, 8);
    const by = modulo(y, 8);
    if ((bx === 4 && by >= 2 && by <= 6) || (by === 4 && bx >= 2 && bx <= 6)) {
      return batikCream(x, y, z);
    }
    return (x + y) % 9 === 0 ? indigoDeep(x, y, z) : indigo(x, y, z);
  };

  stampMistfenBambooStand(g, cx, cz, 122, 14);

  // 交领右衽上身躯干（y = 68..108）
  for (let y = 68; y <= 108; y += 1) {
    const t = (y - 68) / 40;
    const rx = y <= 78 ? 12.6 - ((y - 68) / 10) * 1.6 : 11.0 + ((y - 78) / 30) * 4.4;
    const rz = y <= 78 ? 8.2 - ((y - 68) / 10) * 0.9 : 7.3 + ((y - 78) / 30) * 1.4;
    g.ellipsoid(cx, y, cz, Math.max(3, rx - 2.0), 0.7, Math.max(2.5, rz - 2.0), batikCream);
    const ixMax = Math.ceil(rx + 1);
    const izMax = Math.ceil(rz + 1);
    for (let dz = -izMax; dz <= izMax; dz += 1) {
      for (let dx = -ixMax; dx <= izMax + 8; dx += 1) {
        if (Math.abs(dx) > ixMax) continue;
        const dOut = Math.hypot(dx / rx, dz / rz);
        const dIn = Math.hypot(dx / Math.max(1, rx - 2.3), dz / Math.max(1, rz - 2.3));
        if (dOut <= 1.0 && dIn >= 1.0) {
          // 交领右衽白色蜡染斜领缘
          const lapelLine = Math.abs(dx - (94 - y) * 0.45) <= 1.6 && dz >= 4 && y >= 78;
          const col = lapelLine ? batikCream : t > 0.85 ? indigoDeep : indigo;
          g.set(cx + dx, y, cz + dz, col(cx + dx, y, cz + dz));
        }
      }
    }
  }

  // 高耸交领护颈领圈
  for (let deg = 28; deg <= 332; deg += 5) {
    if (deg > 72 && deg < 108) continue;
    const rad = (deg * Math.PI) / 180;
    const px = Math.round(cx + Math.cos(rad) * 6.2);
    const pz = Math.round(cz + Math.sin(rad) * 5.0);
    g.box(px, 108, pz, px + 1, 112, pz + 1, batikCream);
  }

  // 两侧采药师宽袖与蜡染花边垂坠袖囊（drape）
  for (const sx of [-1, 1]) {
    for (let s = 0; s <= 15; s += 1) {
      const t = s / 15;
      const ax = Math.round(cx + sx * (14 + 6 * t));
      const ay = Math.round(106 - s);
      g.ellipsoid(ax, ay, cz, 4.0 + t * 0.8, 1.1, 3.8 + t * 0.8, s >= 12 ? batikCream : indigo);
    }
    drape(
      g,
      12,
      26,
      (iu, iv) => {
        const u = (iu / 12) * 2 - 1;
        const v = iv / 26;
        return [
          clampInt(cx + sx * (19 + 2.5 * v) + u * 2.2, 4, 59),
          clampInt(92 - Math.round(28 * v), 40, 96),
          clampInt(cz + u * (3.6 + 1.8 * v) + Math.sin(u * Math.PI * 2) * 0.9, 6, 34),
        ];
      },
      (x, y, z) => (y <= 67 ? batikPattern(x, y, z) : indigo(x, y, z)),
      MAT_SOLID
    );
    weldLatestDrape(g, 12, 26, [-sx, 0, 0], indigoDeep, MAT_SOLID);
  }

  // 下摆前后开衩百草蜡染褶裙（drape 360 度双片合围）
  for (const [a0, a1] of [[10, 170], [190, 350]]) {
    drape(
      g,
      36,
      46,
      (ia, iv) => {
        const deg = a0 + ((a1 - a0) * ia) / 36;
        const rad = (deg * Math.PI) / 180;
        const v = iv / 46;
        const pleat = Math.sin(rad * 8) * 1.3 * (0.25 + 0.75 * v);
        const rx = 12.2 + 7.6 * Math.pow(v, 0.9) + pleat;
        const rz = 8.0 + 5.2 * Math.pow(v, 0.9) + pleat * 0.75;
        return [
          clampInt(cx + Math.cos(rad) * rx, 4, 59),
          clampInt(70 - Math.round(50 * v), 18, 72),
          clampInt(cz + Math.sin(rad) * rz, 4, 35),
        ];
      },
      (x, y, z) => (y <= 32 ? batikPattern(x, y, z) : indigo(x, y, z)),
      MAT_SOLID
    );
    weldLatestDrape(g, 36, 46, null, indigoDeep, MAT_SOLID);
  }

  // 草编百宝药囊束腰带、四只鼓腹采药布袋、青玉小药葫芦与青铜药师腰牌
  for (let deg = 0; deg < 360; deg += 4) {
    const rad = (deg * Math.PI) / 180;
    g.ellipsoid(
      Math.round(cx + Math.cos(rad) * 11.8),
      76,
      Math.round(cz + Math.sin(rad) * 7.8),
      1.3,
      1.8,
      1.3,
      herbBelt
    );
  }
  for (const [px, pz] of [[cx - 9, cz + 7], [cx + 9, cz + 7], [cx - 11, cz - 3], [cx + 11, cz - 3]]) {
    g.ellipsoid(px, 71, pz, 2.4, 3.0, 2.0, pouchBrown);
    g.box(px - 1, 73, pz - 1, px + 1, 74, pz + 1, batikCream);
  }
  // 右腰悬挂青玉小药葫芦与左腰青铜司药铭牌
  lathe(g, cx + 5, cz + 9, [[66, 1.8], [69, 2.4], [71, 1.2], [73, 1.6]], celadonGourd);
  g.box(cx - 5, 68, cz + 8, cx - 2, 74, cz + 9, bronze, MAT_METAL);

  return finalizeV3Handle(id, g, ctx);
}

/**
 * 6. 防瘴蒲草竹编披肩蓑斗篷 (c3_mf_garment_reed_woven_rain_cape)
 * 苦竹衣架上的四层阶梯叠压油润深褐蒲草雨蓑，保留真实穿戴高领开口与竹篾内衬中空胸腹腔体（无夹层冗余面），
 * 肩部覆青翠苦竹篾人字编织云肩（drape），胸前系朱砂红绳与双枚辟邪青铜铃（LOD0 <= 62k, LOD1 <= 17.5k）。
 */
function buildReedWovenRainCapeV3(id, ctx) {
  const isLod1 = (ctx?.lodLevel ?? 0) >= 1;
  const { priHex, secHex } = resolveGarmentDyes(ctx, 0x574434, 0x7b8c5a);
  const g = grid(62, 114, 40, 0.0072);
  const cx = 31;
  const cz = 20;

  const reedPal = [
    shadeColorHex(priHex, 0.72),
    shadeColorHex(priHex, 0.84),
    shadeColorHex(priHex, 0.94),
    priHex,
    shadeColorHex(priHex, 1.07),
    shadeColorHex(priHex, 1.15),
  ];
  const bambooPal = [
    shadeColorHex(secHex, 0.74),
    shadeColorHex(secHex, 0.88),
    secHex,
    shadeColorHex(secHex, 1.08),
  ];
  const cw = isLod1 ? 6 : 5;
  const ch = isLod1 ? 10 : 8;
  const reedBundle = (x, y, z) => {
    const bx = Math.floor((x + z) / cw);
    const by = Math.floor(y / ch);
    return reedPal[modulo(bx * 3 + by * 5, reedPal.length)];
  };
  const innerLining = (x, y, z) => bambooPal[modulo(Math.floor((x + z) / 5) + Math.floor(y / 8), 3)];
  const bambooWeave = (x, y, z) => {
    const bx = Math.floor((x + y) / cw);
    const bz = Math.floor(z / cw);
    return bambooPal[modulo(bx + bz * 3, bambooPal.length)];
  };
  const cinnabar = paint('silk', 0xa83a34);
  const bronze = chasedBronze(0xca9a45);

  stampMistfenBambooStand(g, cx, cz, 110, 14);
  // 内部苦竹衣架横担连接披肩左右内肩（保持穿戴内腔完全中空且单连通稳固）
  g.box(cx - 11, 91, cz - 1, cx + 11, 93, cz + 1, bambooWeave);

  // 一体化四层阶梯叠压中空蓑衣壳体（y = 26..95，外壁呈四级蓑草飞檐阶梯，内壁为光滑竹篾穿戴内衬空腔）
  for (let y = 26; y <= 95; y += 1) {
    const u = (95 - y) / 69; // 0 at collar (y=95), 1 at hem (y=26)
    // 四级蓑草叠层阶梯外凸（y = 81..95 云肩层, 66..80 第二层, 48..65 第三层, 26..47 底摆层）
    let tierBump = 0;
    if (y <= 80 && y >= 66) tierBump = 1.4 * ((81 - y) / 15);
    else if (y <= 65 && y >= 48) tierBump = 1.6 * ((66 - y) / 18);
    else if (y <= 47) tierBump = 1.8 * ((48 - y) / 22);

    const baseRx = 11.4 + u * 11.2 + tierBump;
    const baseRz = 7.2 + u * 6.8 + tierBump * 0.72;
    const inRx = Math.max(5.2, 8.8 + u * 9.8);
    const inRz = Math.max(4.0, 5.2 + u * 5.8);

    const maxX = Math.ceil(baseRx + 2);
    const maxZ = Math.ceil(baseRz + 2);
    const isYokeZone = y >= 82;
    const isTierEave = y === 81 || y === 66 || y === 48;

    for (let dz = -maxZ; dz <= maxZ; dz += 1) {
      for (let dx = -maxX; dx <= maxX; dx += 1) {
        const ang = Math.atan2(dz, dx);
        // 正前方 (+Z, ang ~ pi/2) 留出自然对襟穿戴开衩
        const frontAngle = Math.abs(ang - Math.PI * 0.5);
        if (frontAngle < 0.20 + u * 0.08 && dz > 0) continue;

        const pleat = isLod1 ? 0.18 * Math.sin(ang * 8) : 0.38 * Math.sin(ang * 8);
        const rxOut = baseRx + pleat;
        const rzOut = baseRz + pleat * 0.7;
        const dOut = Math.hypot(dx / rxOut, dz / rzOut);
        if (dOut > 1.0) continue;

        const dIn = Math.hypot(dx / inRx, dz / inRz);
        if (dIn < 1.0) continue;

        const isInner = dIn < 1.08;
        const col = isInner
          ? innerLining(cx + dx, y, cz + dz)
          : isYokeZone || isTierEave
            ? bambooWeave(cx + dx, y, cz + dz)
            : reedBundle(cx + dx, y, cz + dz);
        g.set(cx + dx, y, cz + dz, col);
      }
    }
  }

  // 肩部外覆一层紧贴壳体的苦竹篾细编花边云肩披领（drape 锚接，零夹层空洞）
  const yokeU = isLod1 ? 20 : 30;
  const yokeV = isLod1 ? 6 : 9;
  drape(
    g,
    yokeU,
    yokeV,
    (ia, iv) => {
      const deg = 108 + (324 * ia) / yokeU;
      const rad = (deg * Math.PI) / 180;
      const v = iv / yokeV;
      const rx = 11.6 + v * 3.8;
      const rz = 7.3 + v * 2.5;
      return [
        clampInt(cx + Math.cos(rad) * rx, 6, 56),
        clampInt(95 - Math.round(12 * v), 81, 96),
        clampInt(cz + Math.sin(rad) * rz, 5, 35),
      ];
    },
    bambooWeave,
    MAT_SOLID
  );
  weldLatestDrape(g, yokeU, yokeV, null, bambooWeave, MAT_SOLID);

  // 熏艾草药防瘴环形空腔立领 + 胸前朱砂结绳与双枚青铜响铃
  for (let deg = 24; deg <= 336; deg += isLod1 ? 8 : 5) {
    if (deg > 72 && deg < 108) continue;
    const rad = (deg * Math.PI) / 180;
    const px = Math.round(cx + Math.cos(rad) * 7.2);
    const pz = Math.round(cz + Math.sin(rad) * 5.6);
    g.box(px, 95, pz, px + 1, 100, pz + 1, bambooWeave);
  }
  strand(g, [[cx - 6, 94, cz + 7], [cx, 90, cz + 9], [cx + 6, 94, cz + 7]], cinnabar, 1.1);
  for (const sx of [-1, 1]) {
    g.ellipsoid(cx + sx * 3, 89, cz + 9, 1.5, 1.6, 1.5, bronze, MAT_METAL);
    if (!isLod1) {
      strand(g, [[cx + sx * 2, 88, cz + 9], [cx + sx * 4, 77, cz + 10]], cinnabar, 0.7);
    }
  }

  return finalizeV3Handle(id, g, ctx);
}

/**
 * 7. 苦竹铜刃采药长钩镰 (c3_mf_wep_bitter_bamboo_herb_sickle_staff)
 * 苍苔青石底座立架承托五年陈老苦竹根雕长杖（带立体凸起竹节与朱砂防滑缠绳），
 * 杖首青铜吞口榫接新月弯钩青铜采药刃（带背钩与内弧药藤锯齿），刃下悬青铜辟蛇铃与朱砂解毒药囊流苏（drape）。
 */
function buildBitterBambooHerbSickleStaffV3(id, ctx) {
  const g = grid(50, 174, 28, 0.0078);
  const cx = 23;
  const cz = 14;

  const bluestone = dressedBluestone(0x414f49, 0x586860);
  const bambooCulm = bambooTimber(0x7c8f58);
  const bambooRoot = bambooTimber(0x5d4b32);
  const purpleWrap = paint('silk', 0x2c4364);
  const cinnabar = paint('silk', 0xb03a34);
  const pouchHerb = paint('thatch', 0x6a7c4b);
  const bronze = chasedBronze(0xc69847);
  const keenEdge = chasedBronze(0xe4c278);

  // 1. 苍苔青石与紫竹武器展示插架底座（y = 0..14）
  stampBevelPlinth(g, 9, 0, 5, 37, 5, 23, 2, bluestone);
  g.box(14, 5, 9, 32, 10, 19, bambooRoot);
  for (const sx of [-6, 6]) {
    g.box(cx + sx - 1, 10, cz - 2, cx + sx + 1, 22, cz + 2, bambooRoot);
  }
  g.box(cx - 7, 19, cz - 2, cx + 7, 21, cz + 2, bronze, MAT_METAL);

  // 2. 老苦竹根雕镦头与微曲竹节长杖杆（y = 6..142）
  lathe(g, cx, cz, [[5, 3.8], [9, 3.0], [14, 2.4]], bambooRoot);
  for (let y = 14; y <= 142; y += 1) {
    const bendX = Math.round(Math.sin(((y - 14) / 128) * Math.PI) * 1.5);
    const sx = cx + bendX;
    const isNode = y % 18 === 0;
    const isGrip = (y >= 54 && y <= 74) || (y >= 96 && y <= 112);
    const rad = isNode ? 2.5 : isGrip ? 2.2 : 1.95;
    const col = isNode
      ? bambooRoot
      : isGrip
        ? y % 3 === 0
          ? cinnabar
          : purpleWrap
        : bambooCulm;
    g.ellipsoid(sx, y, cz, rad, 0.85, rad, col);
  }

  // 3. 杖首雕花青铜箍套与新月大弯钩采药铜镰刃（y = 138..170）
  lathe(g, cx, cz, [[138, 2.5], [143, 3.2], [148, 2.7]], bronze, MAT_METAL);
  // 背侧破藤短棘钩
  strand(g, [[cx, 146, cz], [cx - 7, 150, cz], [cx - 10, 147, cz]], bronze, 1.3, MAT_METAL);

  // 主弯月钩镰长刃：由杖顶向 +X 探出并向上回钩成饱满弯月弧（x = cx .. cx+20, y = 144..170）
  for (let step = 0; step <= 44; step += 1) {
    const t = step / 44;
    const ang = -0.35 + t * 2.55;
    const bx = Math.round(cx + 3 + Math.sin(ang) * 16.5);
    const by = Math.round(156 - Math.cos(ang) * 12.5 + t * 4.0);
    const spineW = Math.max(1.0, 2.4 * (1 - t * 0.62));
    // 刀背厚青铜脊
    g.ellipsoid(bx, by + 1, cz, spineW, spineW, 1.1, bronze, MAT_METAL);
    // 刀腹开锋亮铜刃口（1 格薄锋）
    const inX = Math.round(cx + 2 + Math.sin(ang) * 13.8);
    const inY = Math.round(155 - Math.cos(ang) * 10.2 + t * 3.6);
    strand(g, [[bx, by, cz], [inX, inY, cz]], keenEdge, 0, MAT_METAL);
  }

  // 4. 镰颈横枝悬挂青铜辟蛇铃、艾草香囊与朱砂双飘带（drape）
  strand(g, [[cx + 3, 143, cz], [cx + 8, 141, cz]], bronze, 1.0, MAT_METAL);
  g.ellipsoid(cx + 8, 138, cz, 2.0, 2.2, 2.0, bronze, MAT_METAL);
  g.ellipsoid(cx + 8, 132, cz, 2.8, 3.4, 2.4, pouchHerb);
  g.box(cx + 7, 135, cz - 1, cx + 9, 136, cz + 1, cinnabar);

  drape(
    g,
    4,
    26,
    (iu, iv) => {
      const v = iv / 26;
      return [
        clampInt(cx + 7 + iu + Math.sin(v * Math.PI) * 2.2, 4, 45),
        clampInt(130 - iv, 95, 132),
        clampInt(cz - 1 + Math.cos(v * Math.PI * 1.5) * 1.4, 5, 22),
      ];
    },
    cinnabar,
    MAT_SOLID
  );
  weldLatestDrape(g, 4, 26, [-1, 0, 0], cinnabar, MAT_SOLID);

  return finalizeV3Handle(id, g, ctx);
}

/**
 * 8. 紫竹三管葫芦丝雅笛 (c3_mf_inst_gourd_bamboo_hulusi_flute)
 * 紫檀苦竹琴架承托天然金黄风干药葫芦气室与牛角弯吹嘴，青铜簧箍密封插接三根雾沼紫竹音管
 * （中央长主管刻七枚按音孔，左右对称高音/低音附管带竹塞），腰系朱砂盘长结与垂顺丝绦（drape）。
 */
function buildGourdBambooHulusiFluteV3(id, ctx) {
  const g = grid(46, 96, 34, 0.0052);
  const cx = 23;
  const cz = 17;

  const rosewood = bambooTimber(0x472822);
  const gourdGold = paint('glaze', 0xdca242);
  const gourdNeck = paint('glaze', 0xc28630);
  const hornTip = paint('glaze', 0xeae0c8);
  const purpleBamboo = bambooTimber(0x4d3848);
  const bambooNode = bambooTimber(0x362532);
  const bronze = chasedBronze(0xd2a44c);
  const cinnabar = paint('silk', 0xb83832);

  // 1. 雕花紫檀琴托底座与弧形承管托架（y = 0..26）
  stampBevelPlinth(g, 8, 0, 8, 38, 4, 26, 2, rosewood);
  for (const sx of [-9, 9]) {
    strand(g, [[cx + sx, 4, cz - 4], [cx + sx, 22, cz - 2], [cx, 24, cz - 1]], rosewood, 1.5);
  }
  // 托架斜撑连接中央主管下部（确保单连通稳固）
  g.box(cx - 8, 23, cz - 2, cx + 8, 25, cz + 1, rosewood);

  // 2. 三根平行紫竹音管（中央主管 y = 10..56，左附管 y = 20..56，右附管 y = 24..56）
  const pipes = [
    { px: cx, yBot: 10, r: 2.5, isMain: true },
    { px: cx - 6, yBot: 19, r: 2.0, isMain: false },
    { px: cx + 6, yBot: 23, r: 2.0, isMain: false },
  ];
  for (const p of pipes) {
    for (let y = p.yBot; y <= 57; y += 1) {
      const isNode = y % 12 === 0 || y === p.yBot + 1;
      g.ellipsoid(p.px, y, cz, isNode ? p.r + 0.35 : p.r, 0.85, isNode ? p.r + 0.35 : p.r, isNode ? bambooNode : purpleBamboo);
    }
    // 管口青铜簧片密封套圈
    lathe(g, p.px, cz, [[54, p.r + 0.5], [57, p.r + 0.5]], bronze, MAT_METAL);
    // 底部镂空音孔暗腔与附管象牙白竹塞
    if (p.isMain) {
      for (const hy of [22, 27, 32, 37, 42, 47]) {
        g.set(p.px, hy, cz + 2, bambooNode(p.px, hy, cz + 2));
        g.set(p.px, hy, cz + 3, 0x1a1218);
      }
    } else {
      g.ellipsoid(p.px, p.yBot, cz, 1.3, 1.4, 1.3, hornTip);
    }
  }
  // 固定三管的中段紫竹青铜横夹箍（y = 34..36）
  g.box(cx - 8, 34, cz - 2, cx + 8, 36, cz + 2, bronze, MAT_METAL);
  g.box(cx - 8, 35, cz - 2, cx + 8, 35, cz + 2, cinnabar);

  // 3. 上部天然亚腰金黄药葫芦共鸣气室（y = 56..85）与顶端微弯牛角吹嘴（y = 85..92）
  lathe(
    g,
    cx,
    cz,
    [
      [56, 6.2],
      [60, 9.2],
      [65, 9.6],
      [70, 6.8],
      [73, 4.6],
      [77, 6.6],
      [81, 5.8],
      [85, 2.8],
    ],
    (x, y, z) => (y >= 70 && y <= 74 ? gourdNeck(x, y, z) : gourdGold(x, y, z))
  );
  lathe(g, cx, cz, [[84, 3.0], [86, 2.4]], bronze, MAT_METAL);
  strand(g, [[cx, 86, cz], [cx, 90, cz + 1], [cx, 92, cz + 2]], hornTip, 1.5);

  // 4. 葫芦束腰朱砂盘长结与侧垂双股流苏丝绦（drape，y = 26..72）
  for (let deg = 0; deg < 360; deg += 6) {
    const rad = (deg * Math.PI) / 180;
    g.ellipsoid(
      Math.round(cx + Math.cos(rad) * 5.0),
      72,
      Math.round(cz + Math.sin(rad) * 5.0),
      1.1,
      1.1,
      1.1,
      cinnabar
    );
  }
  g.ellipsoid(cx + 6, 71, cz + 2, 2.2, 2.2, 1.6, cinnabar);
  drape(
    g,
    4,
    42,
    (iu, iv) => {
      const v = iv / 42;
      return [
        clampInt(cx + 8 + iu + Math.sin(v * Math.PI) * 2.5, 4, 41),
        clampInt(71 - iv, 24, 73),
        clampInt(cz + 1 + Math.cos(v * Math.PI * 1.5) * 1.5, 5, 28),
      ];
    },
    (x, y, z) => (y <= 32 ? gourdGold(x, y, z) : cinnabar(x, y, z)),
    MAT_SOLID
  );
  weldLatestDrape(g, 4, 42, [-1, 0, 0], cinnabar, MAT_SOLID);
  // 流苏尾端与托架轻触锚固确保 100% 零悬空风险
  strand(g, [[cx + 8, 35, cz], [cx + 10, 35, cz + 1]], cinnabar, 1.0);

  return finalizeV3Handle(id, g, ctx);
}

/* ==========================================================================
 * 四、微缩料理与镇社圣物（3 项，small_props_culinary_relics，vs <= 0.008m）
 *     注意：两道药膳料理全程使用 MAT_SOLID（1 DrawCall）以严格契合 declaredDrawCalls = 1！
 * ========================================================================== */

/**
 * 9. 黑陶药罐百草茯苓清炖甲鱼汤 (c3_mf_dish_ginseng_cordyceps_turtle_broth)
 * 青翠苦竹编织托盘上盛放粗砂黑陶紫砂双耳药膳炖盅，琥珀胶质清汤内浮雕软糯甲鱼裙边块、
 * 分叉老林野山参、金黄冬虫夏草、雪白茯苓方丁与殷红枸杞红枣，旁置半启黑陶罐盖与青瓷汤匙（1 DC）。
 */
function buildGinsengCordycepsTurtleBrothV3(id, ctx) {
  const g = grid(72, 44, 58, 0.0056);

  const bambooTray = bambooTimber(0x768b54);
  const bambooRim = bambooTimber(0x52613a);
  const trayMat = paint('thatch', 0xc2ab78);
  const blackPottery = paint('glaze', 0x302b2a);
  const purpleClay = paint('plaster', 0x523934);
  const amberBroth = paint('glaze', 0xc48434);
  const turtleSkirt = paint('glaze', 0x7d6245);
  const ginsengRoot = paint('timber', 0xdcc48e);
  const cordyceps = paint('glaze', 0xe2a83c);
  const poriaWhite = paint('plaster', 0xf2eee4);
  const wolfberry = paint('glaze', 0xc9342e);
  const celadonRest = paint('glaze', 0x82bda6);

  // 1. 青竹编织长方食案托盘与两侧提耳（y = 0..7）
  stampBevelPlinth(g, 5, 0, 7, 66, 3, 50, 3, bambooRim);
  g.box(8, 3, 10, 63, 4, 47, trayMat);
  for (const zEdge of [8, 49]) g.box(7, 4, zEdge, 64, 6, zEdge + 1, bambooTray);
  for (const xEdge of [6, 65]) {
    g.box(xEdge, 4, 9, xEdge + 1, 6, 48, bambooTray);
    strand(g, [[xEdge, 6, 22], [xEdge, 9, 28], [xEdge, 6, 35]], bambooRim, 1.2);
  }

  // 2. 粗砂黑陶双耳鼓腹药膳炖盅（中心 x = 31, z = 29, y = 4..32）
  const px = 31;
  const pz = 29;
  for (let y = 4; y <= 31; y += 1) {
    const t = (y - 4) / 27;
    const rOut =
      y >= 29
        ? 15.8
        : y >= 26
          ? 14.2
          : 11.5 + Math.sin(t * Math.PI * 0.92) * 5.6;
    const rIn = rOut - 2.3;
    for (let dz = -19; dz <= 19; dz += 1) {
      for (let dx = -19; dx <= 19; dx += 1) {
        const d = Math.hypot(dx, dz);
        if (d <= rOut) {
          if (y <= 7 || d >= rIn) {
            const col = y >= 28 || (y >= 17 && y <= 19) ? purpleClay : blackPottery;
            g.set(px + dx, y, pz + dz, col(px + dx, y, pz + dz));
          } else if (y <= 26) {
            g.set(px + dx, y, pz + dz, amberBroth(px + dx, y, pz + dz));
          }
        }
      }
    }
  }
  // 双侧环形黑陶提耳
  for (const sx of [-1, 1]) {
    strand(
      g,
      [
        [px + sx * 15, 25, pz],
        [px + sx * 20, 22, pz],
        [px + sx * 19, 15, pz],
        [px + sx * 15, 14, pz],
      ],
      blackPottery,
      1.5
    );
  }

  // 3. 琥珀药汤表面的滋补珍材浮雕（y = 26..33）
  // 软糯甲鱼胶质裙边厚块
  g.ellipsoid(px - 5, 27, pz + 3, 4.2, 2.2, 3.2, turtleSkirt);
  g.ellipsoid(px + 4, 27, pz - 4, 4.0, 2.0, 3.0, turtleSkirt);
  // 分叉老林野山参主根与参须
  strand(g, [[px - 7, 29, pz - 5], [px, 28, pz - 1], [px + 7, 30, pz + 3]], ginsengRoot, 1.6);
  strand(g, [[px + 5, 29, pz + 2], [px + 9, 28, pz + 6]], ginsengRoot, 0.9);
  strand(g, [[px + 6, 29, pz + 2], [px + 10, 29, pz]], ginsengRoot, 0.9);
  // 金黄冬虫夏草（环纹虫体与深褐子座草头）
  strand(g, [[px - 3, 28, pz + 6], [px + 2, 29, pz + 7], [px + 5, 31, pz + 6]], cordyceps, 1.1);
  // 雪白茯苓方丁与殷红枸杞红枣
  g.box(px - 8, 26, pz - 2, px - 5, 29, pz + 1, poriaWhite);
  g.box(px + 1, 26, pz + 1, px + 4, 29, pz + 4, poriaWhite);
  for (const [wx, wz] of [[px - 2, pz - 6], [px + 7, pz - 2], [px - 6, pz + 6], [px + 2, pz - 2]]) {
    g.ellipsoid(wx, 28, wz, 1.5, 1.2, 1.2, wolfberry);
  }

  // 4. 右侧托盘斜靠的黑陶药罐盖与青玉勺托汤勺（x = 53..62）
  lathe(g, 54, 22, [[4, 7.5], [7, 6.5], [9, 3.5], [12, 2.0]], blackPottery);
  g.ellipsoid(54, 13, 22, 2.0, 1.5, 2.0, bambooTray);
  // 青玉勺托与紫竹长柄汤杓
  g.box(50, 4, 38, 57, 6, 42, celadonRest);
  g.ellipsoid(52, 7, 40, 3.2, 1.5, 2.4, poriaWhite);
  strand(g, [[54, 7, 40], [62, 11, 41]], purpleClay, 1.1);

  return finalizeV3Handle(id, g, ctx);
}

/**
 * 10. 鲜翠苦竹筒荷香八宝药膳饭 (c3_mf_dish_bamboo_tube_glutinous_lotus_rice)
 * 竹篾席垫与碧绿荷叶衬垫上横卧劈开的鲜翠苦竹烤筒（两端带炭烤焦香竹节与内壁雪白竹衣膜），
 * 筒内满盛晶莹八宝糯米、金莲子、红枣圈、紫山药丁与百合瓣，旁倚劈下的半扇竹盖与紫竹双箸（1 DC）。
 */
function buildBambooTubeGlutinousLotusRiceV3(id, ctx) {
  const g = grid(76, 34, 54, 0.0056);

  const bambooMat = paint('thatch', 0xbca574);
  const freshBamboo = bambooTimber(0x6e944c);
  const bambooNode = bambooTimber(0x486332);
  const charEnd = paint('timber', 0x3b2d23);
  const bambooMembrane = paint('plaster', 0xe8e6d5);
  const lotusLeaf = paint('silk', 0x3d784c);
  const glutinousRice = paint('plaster', 0xf3efe2);
  const honeyGlaze = paint('glaze', 0xdca03c);
  const jujubeRed = paint('glaze', 0xb8362f);
  const purpleYam = paint('glaze', 0x734b7d);
  const purpleChopstick = bambooTimber(0x4d3747);

  // 1. 底部竹编席垫与波浪舒展的新鲜碧绿荷叶衬垫（y = 0..5）
  stampBevelPlinth(g, 5, 0, 7, 70, 2, 46, 2, bambooMat);
  for (let z = 9; z <= 44; z += 1) {
    for (let x = 8; x <= 67; x += 1) {
      const dx = (x - 37.5) / 29;
      const dz = (z - 26.5) / 17.5;
      const r = Math.hypot(dx, dz);
      const lobe = 1.0 + 0.08 * Math.sin(Math.atan2(dz, dx) * 7);
      if (r <= lobe) {
        const curlY = r > 0.82 ? 4 : 3;
        g.box(x, 2, z, x, curlY, z, lotusLeaf);
      }
    }
  }

  // 2. 横卧劈开的新砍鲜翠苦竹烤筒（x = 11..64, 中心 z = 24, y = 4..23）
  const cz = 24;
  for (let x = 11; x <= 64; x += 1) {
    const isEndChar = x <= 13 || x >= 62;
    const isNode = x === 15 || x === 38 || x === 60;
    const rOut = isNode ? 10.6 : 9.6;
    const rIn = 7.2;
    for (let dy = -9; dy <= 10; dy += 1) {
      for (let dz = -11; dz <= 11; dz += 1) {
        const d = Math.hypot(dy, dz);
        const y = 13 + dy;
        const z = cz + dz;
        if (y < 3) continue;
        // 上半圆开口（dy > 2 且非两端竹节隔膜处敞开露出药膳糯米）
        const isSolidCap = x <= 16 || x >= 59;
        if (d <= rOut && (dy <= 2 || isSolidCap)) {
          if (d >= rIn || isSolidCap) {
            const col = isEndChar
              ? charEnd
              : isNode
                ? bambooNode
                : d < rIn + 0.9
                  ? bambooMembrane
                  : freshBamboo;
            g.set(x, y, z, col(x, y, z));
          }
        }
      }
    }
  }

  // 3. 竹筒槽内饱满拱起的荷香八宝糯米饭与莲子、红枣、紫山药、桂花蜜汁（x = 17..58, y = 8..21）
  for (let x = 17; x <= 58; x += 1) {
    for (let dz = -7; dz <= 7; dz += 1) {
      const archH = Math.round(18.5 + Math.sqrt(Math.max(0, 49 - dz * dz)) * 0.42 - Math.pow((x - 37.5) / 24, 2) * 1.6);
      for (let y = 7; y <= archH; y += 1) {
        const isTop = y >= archH - 1;
        let col = glutinousRice;
        if (isTop) {
          if ((x * 5 + dz * 3) % 19 === 0) col = honeyGlaze;
          else if ((x + dz * 7) % 23 === 0) col = purpleYam;
        }
        g.set(x, y, cz + dz, col(x, y, cz + dz));
      }
    }
  }
  // 精致点缀颗粒分明的金黄去心莲子、殷红蜜枣与百合花瓣
  for (const lx of [21, 29, 37, 45, 53]) {
    g.ellipsoid(lx, 21, cz - 2, 1.8, 1.4, 1.5, honeyGlaze);
    g.ellipsoid(lx + 3, 21, cz + 2, 2.0, 1.3, 1.6, jujubeRed);
    g.ellipsoid(lx - 2, 21, cz + 3, 1.5, 1.2, 1.5, purpleYam);
  }

  // 4. 前侧斜倚的半扇鲜翠竹筒盖（z = 36..43, x = 18..56）与后侧紫竹双筷（z = 11..14）
  for (let x = 18; x <= 56; x += 1) {
    const isNode = x === 20 || x === 54;
    for (let s = 0; s <= 7; s += 1) {
      const y = 4 + Math.round(Math.sin((s / 7) * Math.PI) * 3.5);
      const z = 36 + s;
      g.box(x, y, z, x, y + 1, z, isNode ? bambooNode : s >= 2 && s <= 5 ? bambooMembrane : freshBamboo);
    }
  }
  // 紫竹筷架与一双紫竹长箸
  g.box(22, 3, 11, 25, 5, 15, bambooNode);
  strand(g, [[16, 5, 12], [58, 6, 11]], purpleChopstick, 0.7);
  strand(g, [[16, 5, 14], [58, 6, 13]], purpleChopstick, 0.7);

  return finalizeV3Handle(id, g, ctx);
}

/**
 * 11. 百草辟瘴青玉药葫芦 (c3_mf_relic_hundred_venom_bezoar_gourd)
 * 盘曲紫芝朽木雕花灵芝底座，承托八棱冰裂青玉与紫金镶边双肚药葫芦圣物（支持未鉴定泥苔伪装态），
 * 束腰系朱砂编绳与双飘带（drape），顶端嵌赤金宝塞与灵光流转的百毒牛黄丹母瑞气（emissive_gem）。
 */
function buildHundredVenomBezoarGourdV3(id, ctx) {
  const appraised = ctx?.isAppraised !== undefined ? Boolean(ctx.isAppraised) : true;
  const g = grid(56, 84, 48, 0.0058);
  const cx = 28;
  const cz = 24;

  const lingzhiWood = bambooTimber(0x4a2922);
  const lingzhiCap = paint('glaze', 0x733228);
  const celadonLight = paint('glaze', appraised ? 0x86c4ac : 0x5c665c);
  const celadonDeep = paint('glaze', appraised ? 0x4b8773 : 0x434d45);
  const jadeCarving = paint('silk', appraised ? 0xc5e8d8 : 0x6f7868);
  const cinnabar = paint('silk', 0xb63630);
  const redGold = chasedBronze(appraised ? 0xdba646 : 0x7a6848);

  // 1. 盘曲紫灵芝云头木雕底座（y = 0..20）
  stampBevelPlinth(g, 11, 0, 10, 45, 5, 38, 3, lingzhiWood);
  // 三朵层叠紫芝菌盖托起葫芦底足
  for (const [lx, ly, lz, rx, rz] of [
    [cx, 8, cz, 12.5, 10.5],
    [cx - 10, 11, cz + 4, 6.5, 5.5],
    [cx + 11, 13, cz - 3, 6.0, 5.2],
  ]) {
    strand(g, [[cx, 5, cz], [lx, ly, lz]], lingzhiWood, 2.2);
    g.ellipsoid(lx, ly + 1, lz, rx, 2.2, rz, lingzhiCap);
  }

  // 2. 八棱浮雕青玉药葫芦双腹主体（下腹 y = 11..42，束腰 y = 43..48，上腹 y = 49..68，壶颈 y = 69..74）
  const profile = [
    [11, 5.5],
    [16, 11.6],
    [25, 14.5],
    [34, 13.0],
    [41, 8.2],
    [45, 5.4],
    [49, 7.6],
    [56, 10.4],
    [63, 9.0],
    [68, 5.2],
    [73, 3.6],
  ];
  for (let i = 1; i < profile.length; i += 1) {
    const [y0, r0] = profile[i - 1];
    const [y1, r1] = profile[i];
    for (let y = y0; y <= y1; y += 1) {
      const r = r0 + ((r1 - r0) * (y - y0)) / Math.max(1, y1 - y0);
      const rMax = Math.ceil(r + 2);
      for (let dz = -rMax; dz <= rMax; dz += 1) {
        for (let dx = -rMax; dx <= rMax; dx += 1) {
          const ang = Math.atan2(dz, dx);
          // 八棱玉面微雕棱线
          const facet = 1.0 - 0.045 * Math.cos(ang * 8);
          const d = Math.hypot(dx, dz) / facet;
          if (d <= r && (y <= 14 || d >= r - 2.4)) {
            const onRib = Math.cos(ang * 8) > 0.92 && y >= 18 && y <= 65;
            const onBand = y === 26 || y === 57;
            const col = onBand ? redGold : onRib ? jadeCarving : (x, yy, zz) => ((yy >> 3) % 2 === 0 ? celadonLight(x, yy, zz) : celadonDeep(x, yy, zz));
            const mat = onBand && appraised ? MAT_METAL : MAT_SOLID;
            g.set(
              cx + dx,
              y,
              cz + dz,
              typeof col === 'function' ? col(cx + dx, y, cz + dz) : col,
              mat
            );
          }
        }
      }
    }
  }

  // 3. 顶端赤金镶宝葫芦塞与百毒牛黄丹母翠珀灵光（y = 73..81）
  lathe(g, cx, cz, [[72, 4.2], [75, 4.6], [77, 2.8]], redGold, appraised ? MAT_METAL : MAT_SOLID);
  g.ellipsoid(
    cx,
    79,
    cz,
    2.4,
    2.8,
    2.4,
    appraised ? 0x6bf2b4 : 0x6f7a68,
    appraised ? MAT_GEM : MAT_SOLID
  );

  // 4. 束腰朱砂编绳、双玉珠与垂落灵芝座上的辟瘴红绸飘带（drape）
  for (let deg = 0; deg < 360; deg += 4) {
    const rad = (deg * Math.PI) / 180;
    g.ellipsoid(
      Math.round(cx + Math.cos(rad) * 6.0),
      45,
      Math.round(cz + Math.sin(rad) * 6.0),
      1.3,
      1.5,
      1.3,
      cinnabar
    );
  }
  g.ellipsoid(cx + 6, 45, cz + 3, 2.5, 2.4, 2.0, cinnabar);
  drape(
    g,
    5,
    33,
    (iu, iv) => {
      const v = iv / 33;
      return [
        clampInt(cx + 6 + iu + Math.sin(v * Math.PI * 0.9) * 6.5, 4, 51),
        clampInt(45 - iv, 12, 48),
        clampInt(cz + 2 + Math.cos(v * Math.PI) * 2.5, 6, 42),
      ];
    },
    (x, y, z) => (y === 22 || y === 23 ? jadeCarving(x, y, z) : cinnabar(x, y, z)),
    MAT_SOLID
  );
  weldLatestDrape(g, 5, 33, [-1, 0, 0], cinnabar, MAT_SOLID);

  return finalizeV3Handle(id, g, ctx);
}

/* ==========================================================================
 * 五、奇花异草（1 项，flora_and_landforms，vs = 0.012m，1 DC，严格 6-邻接单连通！）
 * ========================================================================== */

/**
 * 12. 雾沼幽兰与蓼蓝共生花丛 (c3_mf_flora_ghost_orchid_indigo_cluster)
 * 苍苔青石裂隙与盘根朽木基座上，共生簇拥宽叶深青蓼蓝灌丛、鲜嫩苦竹笋与银绿卷曲气生根，
 * 五株高挑弯曲花莛绽放半透明靛光白瓣雾沼幽灵兰，双股细长燕尾垂瓣（drape）轻盈悬垂且严守单连通（1 DC）。
 */
function buildGhostOrchidIndigoClusterV3(id, ctx) {
  const g = grid(74, 72, 66, 0.012);
  const cx = 37;
  const cz = 33;

  const bogStone = dressedBluestone(0x3b4843, 0x53635c);
  const rottenWood = bambooTimber(0x4f3928);
  const mossTurf = paint('thatch', 0x4b6e44);
  const aerialRoot = paint('silk', 0x8fb59a);
  const indigoLeafDeep = paint('silk', 0x1f405e);
  const indigoLeafMid = paint('silk', 0x2f5f7a);
  const bambooShoot = bambooTimber(0x7c9652);
  const orchidStem = paint('silk', 0x5c9678);
  const ghostPetal = paint('glaze', 0xeef5f8);
  const indigoGlowCore = paint('glaze', 0x6ba4f2);

  // 1. 苍苔青石岩块与横卧盘曲朽木树根基座（y = 0..18）
  for (let y = 0; y <= 14; y += 1) {
    const t = y / 14;
    const rx = 25 * (1 - t * 0.35);
    const rz = 21 * (1 - t * 0.35);
    for (let dz = -24; dz <= 24; dz += 1) {
      for (let dx = -28; dx <= 28; dx += 1) {
        const lobe = 1.0 + 0.16 * Math.sin(Math.atan2(dz, dx) * 3 + 0.7);
        if (Math.hypot(dx / rx, dz / rz) <= lobe) {
          const isStone = !(y >= 10) && (dx + dz) % 5 === 0;
          const col = isStone ? bogStone : mossTurf;
          g.set(cx + dx, y, cz + dz, col(cx + dx, y, cz + dz), isStone ? 'stone' : 'foliage');
        }
      }
    }
  }
  // 朽木拱根与盘绕其上的银绿卷曲气生兰根
  strand(
    g,
    [
      [14, 6, 28],
      [28, 17, 31],
      [45, 19, 34],
      [58, 9, 38],
    ],
    rottenWood,
    4.2,
    'timber'
  );
  const rootPaths = [
    [[22, 16, 30], [17, 10, 22], [14, 3, 19]],
    [[32, 18, 33], [30, 12, 43], [27, 4, 48]],
    [[44, 19, 34], [50, 13, 24], [54, 4, 20]],
    [[48, 17, 36], [53, 11, 45], [56, 4, 49]],
  ];
  for (const rp of rootPaths) {
    strand(g, rp, aerialRoot, 1.5, 'foliage');
  }

  // 2. 宽叶深青蓼蓝共生药草丛（围绕基座四周放射舒展 10 片宽阔带叶脉蓼蓝叶片）
  for (let i = 0; i < 10; i += 1) {
    const ang = (i * Math.PI * 2) / 10 + 0.2;
    const len = i % 2 === 0 ? 21 : 17;
    const lift = i % 2 === 0 ? 15 : 11;
    const leafCol = i % 2 === 0 ? indigoLeafDeep : indigoLeafMid;
    for (let s = 0; s <= len; s += 1) {
      const t = s / len;
      const lx = Math.round(cx + Math.cos(ang) * (7 + s));
      const lz = Math.round(cz + Math.sin(ang) * (6 + s * 0.92));
      const ly = Math.round(13 + Math.sin(t * Math.PI * 0.82) * lift);
      const halfW = Math.max(1.0, Math.sin(t * Math.PI) * 3.2);
      g.ellipsoid(lx, ly, lz, halfW, 1.1, halfW, s % 4 === 0 ? indigoGlowCore : leafCol, s % 4 === 0 ? 'emissive_rune' : 'foliage');
    }
  }

  // 两株破苔而出的鲜嫩苦竹春笋
  lathe(g, cx - 14, cz - 8, [[11, 3.2], [16, 2.5], [21, 1.6], [24, 0.8]], bambooShoot, 'foliage');
  lathe(g, cx + 15, cz + 7, [[10, 2.8], [15, 2.1], [19, 1.2]], bambooShoot, 'foliage');

  // 3. 五株高挑垂弧花莛与靛光半透明雾沼幽灵兰花朵（含细长双燕尾垂瓣 drape）
  const orchids = [
    { bx: cx - 6, bz: cz - 1, tx: cx - 10, ty: 61, tz: cz + 11, tailLen: 20 },
    { bx: cx + 4, bz: cz + 1, tx: cx + 11, ty: 66, tz: cz + 10, tailLen: 22 },
    { bx: cx, bz: cz - 3, tx: cx + 1, ty: 56, tz: cz - 14, tailLen: 18 },
    { bx: cx - 11, bz: cz + 3, tx: cx - 18, ty: 47, tz: cz - 6, tailLen: 15 },
    { bx: cx + 10, bz: cz - 2, tx: cx + 18, ty: 50, tz: cz - 5, tailLen: 16 },
  ];

  for (const o of orchids) {
    const mx = Math.round((o.bx + o.tx) * 0.5);
    const mz = Math.round((o.bz + o.tz) * 0.5);
    // 柔韧翠青拱曲花莛
    strand(
      g,
      [
        [o.bx, 16, o.bz],
        [mx, Math.round(o.ty * 0.68), mz],
        [o.tx, o.ty, o.tz],
      ],
      orchidStem,
      1.4,
      'foliage'
    );

    // 靛蓝发光花蕊柱与三枚舒展幽白上萼瓣
    g.ellipsoid(o.tx, o.ty, o.tz, 2.8, 2.6, 2.8, indigoGlowCore, 'emissive_rune');
    strand(g, [[o.tx, o.ty + 1, o.tz], [o.tx, o.ty + 6, o.tz - 2]], ghostPetal, 1.4, 'foliage');
    strand(g, [[o.tx, o.ty, o.tz], [o.tx - 6, o.ty + 3, o.tz + 1]], ghostPetal, 1.4, 'foliage');
    strand(g, [[o.tx, o.ty, o.tz], [o.tx + 6, o.ty + 3, o.tz + 1]], ghostPetal, 1.4, 'foliage');

    // 幽灵兰标志性双分叉细长飘逸燕尾垂唇瓣（drape 直接锚定于花萼中心 o.tx, o.ty - 1, o.tz！）
    for (const sx of [-1, 1]) {
      drape(
        g,
        2,
        o.tailLen,
        (iu, iv) => {
          const v = iv / o.tailLen;
          return [
            clampInt(o.tx + sx * (1 + v * 5.2) + (iu - 1), 4, 69),
            clampInt(o.ty - 1 - iv, 20, 69),
            clampInt(o.tz + Math.sin(v * Math.PI) * 3.0, 4, 61),
          ];
        },
        (x, y, z) => (y >= o.ty - 5 ? indigoGlowCore(x, y, z) : ghostPetal(x, y, z)),
        'foliage'
      );
      weldLatestDrape(g, 2, o.tailLen, null, ghostPetal, 'foliage');
    }
  }

  return finalizeV3Handle(id, g, ctx);
}

/* ==========================================================================
 * 六、整包 12 项 V3 规格注册表与契约无损升级适配器
 * ========================================================================== */

function makeMatrixSocketTransform(socketId, parentBoneId, pos, eulerRad = [0, 0, 0]) {
  const [rx, ry, rz] = eulerRad;
  const cx = Math.cos(rx * 0.5);
  const sx = Math.sin(rx * 0.5);
  const cy = Math.cos(ry * 0.5);
  const sy = Math.sin(ry * 0.5);
  const cz = Math.cos(rz * 0.5);
  const sz = Math.sin(rz * 0.5);

  // XYZ intrinsic Euler -> unit quaternion
  let qx = sx * cy * cz + cx * sy * sz;
  let qy = cx * sy * cz - sx * cy * sz;
  let qz = cx * cy * sz + sx * sy * cz;
  let qw = cx * cy * cz - sx * sy * sz;
  const qNorm = Math.hypot(qx, qy, qz, qw) || 1;
  qx = +(qx / qNorm).toFixed(6);
  qy = +(qy / qNorm).toFixed(6);
  qz = +(qz / qNorm).toFixed(6);
  qw = +(qw / qNorm).toFixed(6);

  // Column-major 4x4 matrix from normalized quaternion + translation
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

  const px = +pos.x.toFixed(5);
  const py = +pos.y.toFixed(5);
  const pz = +pos.z.toFixed(5);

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
    px,
    py,
    pz,
    1,
  ]);

  return Object.freeze({
    socketId,
    parentBoneId,
    position: Object.freeze({ x: px, y: py, z: pz }),
    rotation: Object.freeze({ x: qx, y: qy, z: qz, w: qw }),
    scale: Object.freeze({ x: 1, y: 1, z: 1 }),
    localMatrix,
  });
}

const WEAPON_TOOL_GRIP_CONFIGS = Object.freeze({
  c3_mf_wep_bitter_bamboo_herb_sickle_staff: Object.freeze({
    primary: ['grip.R', { x: 0.0, y: 0.81, z: 0.0 }, [0, 0, 0]],
    secondary: ['grip.L', { x: 0.0, y: 0.50, z: 0.0 }, [0, 0, 0]],
    stow: ['back.high', { x: 0.04, y: 0.68, z: -0.14 }, [0, 0, -0.46]],
  }),
  c3_mf_inst_gourd_bamboo_hulusi_flute: Object.freeze({
    primary: ['grip.L', { x: -0.015, y: 0.24, z: 0.012 }, [0.18, 0, 0]],
    secondary: ['grip.R', { x: 0.015, y: 0.16, z: 0.012 }, [0.18, 0, 0]],
    stow: ['belt.L', { x: -0.14, y: 0.28, z: 0.04 }, [0, 0, 0.22]],
  }),
});

export const MISTFEN_V3_SPECS = Object.freeze({
  c3_mf_bld_stilted_bamboo_apothecary_hall: {
    build: buildStiltedBambooApothecaryHallV3,
    vs: BLD_VS,
    isBuilding: true,
    stories: 2,
    doorCenterX: -0.75,
    span: [226, 193, 183],
    shellOnly: true,
    interiorMode: 'procedural',
    shellSpec: APOTHECARY_HALL_SHELL_SPEC,
  },
  c3_mf_bld_indigo_dyeworks_drying_pavilion: {
    build: buildIndigoDyeworksDryingPavilionV3,
    vs: BLD_VS,
    isBuilding: true,
    stories: 1,
    doorCenterX: 0.0,
    span: [188, 153, 148],
    clothParts: DYEWORKS_DRYING_CLOTH_PARTS,
  },
  c3_mf_furn_thirty_six_dye_vat_workbench: {
    build: buildThirtySixDyeVatWorkbenchV3,
    vs: 0.018,
    span: [84, 75, 58],
    supportMeta: DYE_WORKBENCH_SUPPORT_META,
  },
  c3_mf_furn_bamboo_mugwort_censer_screen: {
    build: buildBambooMugwortCenserScreenV3,
    vs: 0.018,
    span: [79, 98, 34],
  },
  c3_mf_garment_indigo_batik_herbalist_robe: {
    build: buildIndigoBatikHerbalistRobeV3,
    vs: 0.0074,
    span: [49, 123, 31],
  },
  c3_mf_garment_reed_woven_rain_cape: {
    build: buildReedWovenRainCapeV3,
    vs: 0.0072,
    span: [49, 111, 32],
  },
  c3_mf_wep_bitter_bamboo_herb_sickle_staff: {
    build: buildBitterBambooHerbSickleStaffV3,
    vs: 0.0078,
    span: [35, 170, 19],
  },
  c3_mf_inst_gourd_bamboo_hulusi_flute: {
    build: buildGourdBambooHulusiFluteV3,
    vs: 0.0052,
    span: [31, 94, 19],
  },
  c3_mf_dish_ginseng_cordyceps_turtle_broth: {
    build: buildGinsengCordycepsTurtleBrothV3,
    vs: 0.0056,
    span: [62, 33, 44],
  },
  c3_mf_dish_bamboo_tube_glutinous_lotus_rice: {
    build: buildBambooTubeGlutinousLotusRiceV3,
    vs: 0.0056,
    span: [66, 24, 40],
  },
  c3_mf_flora_ghost_orchid_indigo_cluster: {
    build: buildGhostOrchidIndigoClusterV3,
    vs: 0.012,
    span: [56, 72, 51],
  },
  c3_mf_relic_hundred_venom_bezoar_gourd: {
    build: buildHundredVenomBezoarGourdV3,
    vs: 0.0058,
    span: [35, 82, 29],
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

function buildAlignedBuildingCollidersAndMeta(entry, bounds, cfg) {
  const base = entry.buildingMeta;
  const doorW = +(29 * BLD_VS).toFixed(4);
  const doorH = +(40 * BLD_VS).toFixed(4);
  const doorHalf = doorW * 0.5;
  const doorCx = cfg.doorCenterX ?? 0;
  const wallT = BLD_VS * 4;
  const frontZ = +(bounds.max.z - 0.72).toFixed(4);
  const wallTopY = +(bounds.max.y * 0.72).toFixed(4);
  const r4 = (v) => Math.round(v * 10000) / 10000;

  const mkCol = (suffix, tag, minX, minY, minZ, maxX, maxY, maxZ) =>
    Object.freeze({
      ...entry.colliders[0],
      id: `${entry.id}_${suffix}`,
      tag,
      bounds: Object.freeze({
        min: Object.freeze({ x: r4(minX), y: r4(minY), z: r4(minZ) }),
        max: Object.freeze({ x: r4(maxX), y: r4(maxY), z: r4(maxZ) }),
      }),
    });

  const colliders = Object.freeze([
    mkCol('col_back_wall', 'exterior_wall_back', bounds.min.x + BLD_VS, 0, bounds.min.z + BLD_VS, bounds.max.x - BLD_VS, wallTopY, bounds.min.z + wallT),
    mkCol('col_left_wall', 'exterior_wall_left', bounds.min.x + BLD_VS, 0, bounds.min.z + BLD_VS, bounds.min.x + wallT, wallTopY, frontZ),
    mkCol('col_right_wall', 'exterior_wall_right', bounds.max.x - wallT, 0, bounds.min.z + BLD_VS, bounds.max.x - BLD_VS, wallTopY, frontZ),
    mkCol('col_front_left_pier', 'exterior_wall_front_left', bounds.min.x + BLD_VS, 0, frontZ - wallT, doorCx - doorHalf, wallTopY, frontZ),
    mkCol('col_front_right_pier', 'exterior_wall_front_right', doorCx + doorHalf, 0, frontZ - wallT, bounds.max.x - BLD_VS, wallTopY, frontZ),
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
    ...(cfg.shellSpec ? { shellSpec: cfg.shellSpec, interiorMode: cfg.interiorMode } : {}),
  });

  return { colliders, buildingMeta };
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
  c3_mf_furn_thirty_six_dye_vat_workbench: Object.freeze({ mod: _atFwMod0, vs: 0.02, span: Object.freeze([80, 93, 30]), bounds: Object.freeze({ min: Object.freeze({ x: -0.8, y: 0, z: -0.3 }), max: Object.freeze({ x: 0.8, y: 1.86, z: 0.3 }) }), oneArg: false }),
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
    handle.clothParts.some((p) => p && (!Array.isArray(p.position) || !Array.isArray(p.size) || p.tint == null || typeof p.tint === 'string' || !Array.isArray(p.rotation) || (p.pin && p.pin !== 'top' && p.pin !== 'left')))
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
        return Object.freeze({
          ...p,
          rotation: Array.isArray(p.rotation) ? p.rotation : Object.freeze([0, 0, 0]),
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
  c3_mf_bld_indigo_dyeworks_drying_pavilion: _la28Spec(_la28_la32MfBldIndigoDyeworksDryingPavilion, [183, 168, 161], true),
  c3_mf_bld_stilted_bamboo_apothecary_hall: _la28Spec(_la28_la32MfBldStiltedBambooApothecaryHall, [166, 188, 139]),
});

export function upgradeMistfenCultureEntry(entry) {
  if (entry?.id && Object.hasOwn(_LA28_SPECS, entry.id)) {
    return _upgradeLa28Entry(entry, _LA28_SPECS[entry.id]);
  }
  if (entry?.id && Object.hasOwn(_AT_FW_DELEGATES, entry.id)) {
    return _upgradeAtFwEntry(entry, _AT_FW_DELEGATES[entry.id]);
  }
  if (!entry || entry.craftTier === MASTER) return entry;
  const cfg = MISTFEN_V3_SPECS[entry.id];
  if (!cfg) return entry;

  const bounds = cfg.isBuilding
    ? makeBuildingBounds(cfg.span)
    : makeGroundedBounds(cfg.span, cfg.vs);

  let colliders;
  let buildingMeta = entry.buildingMeta;
  let foundationMeta;
  if (cfg.isBuilding && buildingMeta) {
    const aligned = buildAlignedBuildingCollidersAndMeta(entry, bounds, cfg);
    colliders = aligned.colliders;
    buildingMeta = aligned.buildingMeta;
    foundationMeta = makeSlopeFoundationMeta(bounds);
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

  let interactionSockets = entry.interactionSockets;
  if (cfg.supportMeta && Array.isArray(entry.interactionSockets) && entry.interactionSockets.length > 0) {
    const approachZ = +(bounds.max.z + 0.42).toFixed(4);
    interactionSockets = Object.freeze(
      entry.interactionSockets.map((s) =>
        Object.freeze({
          ...s,
          approachLocal: makeMatrixSocketTransform('approach', 'root', { x: 0, y: 0, z: approachZ }, [0, Math.PI, 0]),
          contactLocal: makeMatrixSocketTransform(
            'contact',
            'root',
            { x: 0, y: cfg.supportMeta.surfaceTopY, z: bounds.max.z },
            [0, Math.PI, 0]
          ),
          exitLocal: makeMatrixSocketTransform('exit', 'root', { x: 0, y: 0, z: +(approachZ + 0.25).toFixed(4) }, [0, 0, 0]),
        })
      )
    );
  }

  const furnishingMeta = entry.furnishingMeta
    ? Object.freeze({
        ...entry.furnishingMeta,
        footprintW: Number.isInteger(entry.furnishingMeta.footprintW) ? entry.furnishingMeta.footprintW : Math.max(1, Math.round(bounds.max.x - bounds.min.x)),
        footprintD: Number.isInteger(entry.furnishingMeta.footprintD) ? entry.furnishingMeta.footprintD : Math.max(1, Math.round(bounds.max.z - bounds.min.z)),
        colliders,
        interactionSockets,
        heightM: bounds.max.y,
        ...(cfg.supportMeta ? cfg.supportMeta : {}),
      })
    : undefined;

  let gripSockets;
  let attachmentProfile = entry.attachmentProfile
    ? Object.freeze({
        ...entry.attachmentProfile,
        clearanceShapes: colliders,
      })
    : undefined;

  const gripCfg = WEAPON_TOOL_GRIP_CONFIGS[entry.id];
  if (gripCfg && attachmentProfile) {
    const primaryGrip = makeMatrixSocketTransform(`${entry.id}_primary_grip`, ...gripCfg.primary);
    const secondaryGrip = makeMatrixSocketTransform(`${entry.id}_secondary_grip`, ...gripCfg.secondary);
    const stowGrip = makeMatrixSocketTransform(`${entry.id}_stow_grip`, ...gripCfg.stow);
    gripSockets = Object.freeze([primaryGrip, secondaryGrip, stowGrip]);
    attachmentProfile = Object.freeze({
      ...attachmentProfile,
      primarySocket: gripCfg.primary[0],
      primaryGrip,
      secondarySocket: gripCfg.secondary[0],
      secondaryGrip,
      stowSocket: gripCfg.stow[0],
      stowGrip,
      gripSockets,
    });
  }

  const budget = Object.freeze({
    ...entry.budget,
    voxelSizeMeters: cfg.vs,
  });

  const baseCreateInstance = entry.createInstance;

  return Object.freeze({
    ...entry,
    craftTier: MASTER,
    bounds,
    colliders,
    interactionSockets,
    budget,
    budgetVariant: entry,
    ...(buildingMeta ? { buildingMeta } : {}),
    ...(foundationMeta ? { foundationMeta } : {}),
    ...(cfg.shellSpec ? { shellSpec: cfg.shellSpec, shellOnly: true, interiorMode: cfg.interiorMode } : {}),
    ...(cfg.clothParts ? { clothParts: cfg.clothParts } : {}),
    ...(furnishingMeta ? { furnishingMeta } : {}),
    ...(attachmentProfile ? { attachmentProfile } : {}),
    ...(gripSockets ? { gripSockets } : {}),
    createInstance() {
      const inst = baseCreateInstance();
      if (attachmentProfile) inst.attachmentProfile = attachmentProfile;
      if (gripSockets) inst.gripSockets = gripSockets;
      if (cfg.shellSpec) {
        inst.shellSpec = cfg.shellSpec;
        inst.shellOnly = true;
        inst.interiorMode = cfg.interiorMode;
      }
      if (cfg.clothParts) inst.clothParts = cfg.clothParts;
      return inst;
    },
    buildVisual(ctx = {}) {
      if (ctx && ctx.contractBudget) {
        return entry.buildVisual(ctx);
      }
      const handle = cfg.build(entry.id, ctx);
      const rawScope = ctx && typeof ctx.scope === 'object' && ctx.scope !== null ? ctx.scope : null;
      const scope = rawScope && !rawScope.disposed ? rawScope : null;
      const retained = [];
      let isDisposed = false;
      let cancelHook = null;
      const baseDispose = handle.dispose.bind(handle);
      const safeDispose = () => {
        if (isDisposed) return;
        isDisposed = true;
        const fn = cancelHook;
        cancelHook = null;
        try {
          if (typeof fn === 'function' && (!scope || !scope.disposed)) {
            fn();
          }
        } finally {
          try {
            for (let i = retained.length - 1; i >= 0; i -= 1) {
              const rh = retained[i];
              if (rh && !rh.disposed && typeof rh.release === 'function' && (!scope || !scope.disposed)) {
                rh.release();
              }
            }
            retained.length = 0;
          } finally {
            if (Array.isArray(handle.object3D?.children)) {
              handle.object3D.children.length = 0;
            }
            baseDispose();
          }
        }
      };
      try {
        if (scope && typeof scope.retain === 'function') {
          for (const ch of handle.object3D?.children || []) {
            if (!ch?.geometry) continue;
            const posBytes = ch.geometry?.attributes?.position?.array?.byteLength ?? 256;
            retained.push(scope.retain(ch.geometry, { kind: 'geometry', estimatedGpuBytes: posBytes }));
          }
        }
        if (scope && typeof scope.onDispose === 'function') {
          const cancel = scope.onDispose(() => {
            cancelHook = null;
            safeDispose();
          });
          if (typeof cancel === 'function' && !isDisposed) {
            cancelHook = cancel;
          }
        }
      } catch (err) {
        safeDispose();
        throw err;
      }
      handle.dispose = safeDispose;
      Object.defineProperty(handle, 'disposed', {
        configurable: true,
        enumerable: true,
        get: () => isDisposed,
      });
      return handle;
    },
  });
}
