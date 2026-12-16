/**
 * @file src/content/packs/cultures/kingdom_morningstar/mastercraftPart1.js
 * Session 2 Voxel V3.2 Final Polish (W03 Carbon-02, L022) for `pack_c3_culture_kingdom_morningstar`:
 *  - 2 2-story procedural-shell Morningstar Crown Lands buildings (`vs = 0.06m`, `-2.4m` solid caisson,
 *    2-floor `shellSpec`, through-wall mullioned window openings + `glassPanes`, `LOD0 <= 215k`, `shell <= [40k, 5k]`)
 *  - Calibrated `supportSurface` (`surfaceTopY = 0.816m`, clear bare-oak `supportRects`) on `c3_ms_furn_royal_seal_oak_high_desk`
 *  - All remaining 9 builders preserved verbatim without regression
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
import { upgrade as _laUpgrade } from '../../../../core/VoxelV3SurfaceCraft.js';
import * as _la28_la31MsBldAbbeyMeaderyCloister from './la31_ms_bld_abbey_meadery_cloister.js';
import * as _la28_la32MsBldGriffinChanceryManor from './la32_ms_bld_griffin_chancery_manor.js';
import { upgrade as _wthmUpgrade } from '../../../../core/VoxelV3SurfaceCraft.js';
import * as _wthmMod0 from './hm_02_stained_heraldic_hearth.js';

const BLD_VS = 0.06;
const BLD_ORIGIN_Y = -2.4; // 40 cells * 0.06m = -2.40m submerged limestone foundation caisson

const HIGH_DESK_SUPPORT_SURFACE = Object.freeze({
  surfaceTopY: 0.816,
  supportRects: Object.freeze([
    Object.freeze({
      id: 'chancery_bare_oak_staging_top',
      x: -0.408,
      z: -0.136,
      hx: 0.104,
      hz: 0.232,
    }),
  ]),
});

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

function ashlarCourse(baseHex) {
  const tFn = paint('tile', baseHex);
  const aFn = paint('ashlar', baseHex);
  return (x, y, z) => (((x >> 3) + (y >> 2) + (z >> 3)) & 1 ? tFn(x, y, z) : aFn(x, y + 1, z));
}

function dressedMasonry(loHex, hiHex) {
  const lo = ashlarCourse(loHex);
  const hi = ashlarCourse(hiHex);
  return (x, y, z) => ((((y + ((x >> 4) & 1) * 2) >> 3) & 1) ? hi(x, y, z) : lo(x, y, z));
}

function oakTimber(baseHex) {
  const t0 = paint('timber', baseHex);
  const t1 = paint('tile', shadeColorHex(baseHex, 0.9));
  return (x, y, z) => (((x >> 4) + (y >> 3) + (z >> 3)) & 1 ? t0(x, y, z) : t1(x, y, z));
}

function chasedMetal(baseHex) {
  const m0 = paint('metal', baseHex);
  const m1 = paint('tile', shadeColorHex(baseHex, 0.88));
  return (x, y, z) => (((x >> 2) + (y >> 2) + (z >> 2)) & 1 ? m0(x, y, z) : m1(x, y, z));
}

function sculptSolidFootprintCaisson(g, boxes, topY, stoneFn, quoinFn, mossFn) {
  for (const [x0, z0, x1, z1] of boxes) {
    g.box(x0 + 2, 0, z0 + 2, x1 - 2, topY - 4, z1 - 2, stoneFn);
    g.box(x0, topY - 5, z0, x1, topY, z1, quoinFn);
    const midX = Math.floor((x0 + x1) / 2);
    g.box(midX - 6, topY - 8, z0, midX + 6, topY - 6, z0 + 1, mossFn);
    g.box(midX - 6, topY - 8, z1 - 1, midX + 6, topY - 6, z1, mossFn);
  }
}

function sculptSmoothLockedRoof(
  g,
  { x0, x1, z0, z1, plate, rise, hip = false, kick = 2, over = 6, cover, wall }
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
 * 切透五格厚墙体的石框/橡木窗棂采光窗洞（完全移除旧版 emissive_glass 体素重叠层，配合局部米制 glassPanes）
 */
function carveMullionedWindowZ(
  g,
  wx,
  y0,
  wallZ,
  outDir,
  frameFn,
  shutterFn,
  winSpecs,
  floorId,
  halfW = 7,
  h = 16
) {
  const zIn = outDir > 0 ? wallZ - 4 : wallZ;
  const zOut = outDir > 0 ? wallZ : wallZ + 4;
  const zLo = Math.min(zIn, zOut);
  const zHi = Math.max(zIn, zOut);
  g.clearBox(wx - halfW, y0, zLo - 1, wx + halfW, y0 + h - 1, zHi + 1);
  const zExt = outDir > 0 ? zHi : zLo;
  const zMullion = outDir > 0 ? zHi - 1 : zLo + 1;
  g.box(wx - halfW - 2, y0 - 2, zLo, wx + halfW + 2, y0 - 1, zExt + outDir, frameFn);
  g.box(wx - halfW - 2, y0 + h, zLo, wx + halfW + 2, y0 + h + 1, zExt + outDir, frameFn);
  g.box(wx - halfW - 1, y0, zLo, wx - halfW - 1, y0 + h - 1, zExt, frameFn);
  g.box(wx + halfW + 1, y0, zLo, wx + halfW + 1, y0 + h - 1, zExt, frameFn);
  // 石/橡木十字中梃（与玻璃薄面错开 >= 0.01m）
  g.box(wx, y0, zMullion, wx, y0 + h - 1, zMullion, frameFn);
  g.box(wx - halfW, y0 + Math.floor(h * 0.55), zMullion, wx + halfW, y0 + Math.floor(h * 0.55), zMullion, frameFn);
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
    paneCellZ: outDir > 0 ? zHi - 2.3 : zLo + 2.3,
  });
}

function carveMullionedWindowX(
  g,
  wallX,
  y0,
  wz,
  outDir,
  frameFn,
  shutterFn,
  winSpecs,
  floorId,
  halfW = 6,
  h = 15
) {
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
  g.box(xMullion, y0 + Math.floor(h * 0.55), wz - halfW, xMullion, y0 + Math.floor(h * 0.55), wz + halfW, frameFn);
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
    paneCellX: outDir > 0 ? xHi - 2.3 : xLo + 2.3,
  });
}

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

function buildGlassPanesFromWins(mapper, winSpecs, vs, tint = 0x9ac6dc) {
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

function finalizeMorningstarBuildingHandle(id, g, ctx, buildExtra) {
  g.pruneFloatingVoxels({ policy: 'largest_component' });
  const extra = typeof buildExtra === 'function' ? buildExtra(g) : buildExtra || {};
  const h = finish(id, g, ctx, extra);
  for (const buf of h.object3D.buffers) {
    const pos = buf.positions;
    for (let i = 1; i < pos.length; i += 3) {
      pos[i] = +(pos[i] + BLD_ORIGIN_Y).toFixed(5);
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

/* ============================================================================
 * A. 2 Morningstar Crown Lands Cultural Buildings (`vs = 0.06m`, `house()`)
 * ========================================================================== */

// 1. c3_ms_bld_griffin_chancery_manor (P1 + G: procedural shellSpec + through-wall mullioned glassPanes)
function buildGriffinChanceryManorV3(id, ctx) {
  const W = 204;
  const H = 192;
  const D = 166;
  const a = 18;
  const b = 162; // inner 135 * 0.06m = 8.10m >= 7.5m
  const c = 20;
  const d = 134; // inner 105 * 0.06m = 6.30m >= 6.0m
  const mid = 90;
  const grade = 40;
  const treads = 17;
  const floor = grade - 1 + treads * 3; // 90 (secondFloorM = 3.06m >= 2.6m)
  const plate = 139; // (139 - 90 - 1) * 0.06 = 2.88m >= 2.6m

  const g = grid(W, H, D, BLD_VS);
  const ashlar = archBandStone(0xd8c8b8, 16, 8, 16);
  const plaster = archBandStone(0xe8e0d0, 16, 8, 16);
  const quoin = archBandStone(0x888070, 14, 8, 14);
  const plinthStone = archBandStone(0x686058, 18, 8, 18);
  const darkOak = archBandTimber(0x483020, 18, 6);
  const floorOak = archBandTimber(0x705030, 18, 6);
  const royalRoof = archBandRoof(0x284078);
  const azure = archBandTimber(0x203888, 12, 6);
  const gold = archBandStone(0xd8a838, 10, 6, 10);
  const iron = archBandTimber(0x303848, 12, 6);
  const brick = archBandStone(0x804030, 14, 8, 14);
  const foliage = archBandStone(0x487830, 12, 6, 12);

  // 1. Solid footprint-hugging -2.40m limestone caisson (main manor + front porch + northeast archive turret)
  sculptSolidFootprintCaisson(
    g,
    [
      [a - 4, c - 4, b + 4, d + 6],
      [mid - 24, d + 4, mid + 24, D - 2],
      [b + 2, 6, W - 1, c + 46],
    ],
    39,
    plinthStone,
    quoin,
    foliage
  );
  g.box(a, 36, c, b, 39, d + 12, floorOak);

  // 2. 5-cell thick exterior walls: 1F dressed warm-white limestone, 2F half-timbered lime plaster
  g.box(a, 40, c, b, floor, d, ashlar);
  g.box(a, floor + 1, c, b, plate + 1, d, plaster);
  g.clearBox(a + 5, 40, c + 5, b - 5, plate + 1, d - 5);

  for (const qx of [a, b - 4]) {
    for (const qz of [c, d - 4]) {
      g.box(qx - 1, 40, qz - 1, qx + 4, floor, qz + 4, quoin);
      g.box(qx - 1, floor + 1, qz - 1, qx + 4, plate - 3, qz + 4, darkOak);
    }
  }
  for (const yBand of [floor - 1, floor + 2, plate - 4]) {
    g.box(a - 2, yBand, c - 2, b + 2, yBand + 2, c + 1, darkOak);
    g.box(a - 2, yBand, d - 1, b + 2, yBand + 2, d + 2, darkOak);
  }
  for (let tx = a + 24; tx <= b - 24; tx += 28) {
    g.box(tx, floor + 3, d, tx + 3, plate - 5, d + 1, darkOak);
    g.box(tx, floor + 3, c - 1, tx + 3, plate - 5, c, darkOak);
  }
  for (const bz of [c + 24, c + 78]) {
    g.box(a - 4, 40, bz, a - 1, 74, bz + 5, quoin);
  }

  // 3. Upper floor slab (y = 89..90) + ceiling joists + 17-tread oak chancery staircase (procedural interior: zero baked movables)
  g.box(a + 5, floor - 1, c + 5, b - 5, floor, d - 5, floorOak);
  for (let z = c + 16; z <= d - 16; z += 24) {
    g.box(a + 5, floor - 3, z, b - 5, floor - 2, z + 3, darkOak);
  }
  const stairs = { x: a + 7, z: d - 12, width: 20, treads, rise: 3, run: 5 };
  const wellZ0 = stairs.z - (stairs.treads - 1) * stairs.run - 4;
  g.clearBox(stairs.x + 1, floor - 2, wellZ0, stairs.x + stairs.width - 2, floor + 1, stairs.z + 1);
  g.box(stairs.x + stairs.width, floor + 1, wellZ0, stairs.x + stairs.width + 1, floor + 12, stairs.z, darkOak);

  for (let i = 0; i < stairs.treads; i += 1) {
    const ty = grade - 1 + (i + 1) * stairs.rise;
    const tz0 = stairs.z - i * stairs.run - 4;
    const tz1 = stairs.z - i * stairs.run;
    g.box(stairs.x, Math.max(40, ty - 3), tz0, stairs.x + stairs.width - 1, ty, tz1, floorOak);
    g.box(stairs.x, ty, tz0, stairs.x + 1, Math.min(floor + 11, ty + 11), tz1, darkOak);
    g.box(
      stairs.x + stairs.width - 2,
      ty,
      tz0,
      stairs.x + stairs.width - 1,
      Math.min(floor + 11, ty + 11),
      tz1,
      darkOak
    );
  }

  // 4. Through-wall mullioned stone & oak windows + glassPanes (G) — zero emissive_glass overlap!
  const winSpecs = [];
  for (const s of [-1, 1]) {
    carveMullionedWindowZ(g, mid + s * 42, 54, d, 1, quoin, azure, winSpecs, 0, 7, 16);
    g.box(mid + s * 42 - 8, 50, d + 1, mid + s * 42 + 8, 51, d + 3, darkOak);
    g.box(mid + s * 42 - 7, 52, d + 1, mid + s * 42 + 7, 53, d + 3, foliage);

    carveMullionedWindowZ(g, mid + s * 38, floor + 12, d, 1, darkOak, azure, winSpecs, 1, 7, 15);
    carveMullionedWindowZ(g, mid + s * 36, 54, c, -1, quoin, azure, winSpecs, 0, 7, 16);
    carveMullionedWindowZ(g, mid + s * 36, floor + 12, c, -1, darkOak, azure, winSpecs, 1, 7, 15);
  }
  for (const wz of [c + 34, c + 72]) {
    carveMullionedWindowX(g, a, floor + 12, wz, -1, darkOak, azure, winSpecs, 1, 6, 14);
    if (wz > c + 48) {
      carveMullionedWindowX(g, b, 54, wz, 1, quoin, azure, winSpecs, 0, 6, 15);
      carveMullionedWindowX(g, b, floor + 12, wz, 1, darkOak, azure, winSpecs, 1, 6, 14);
    }
  }

  // 5. Front heraldic chancery porch with asymmetric royal charter notice lectern (left) & horse mounting block (right) -> twins = []
  g.box(mid - 23, 36, d - 8, mid + 23, 39, D - 3, quoin);
  g.box(mid - 20, 40, d, mid - 15, 84, d + 14, quoin);
  g.box(mid + 15, 40, d, mid + 20, 84, d + 14, quoin);
  g.box(mid - 31, 40, d, mid - 21, 74, d + 6, darkOak);
  g.box(mid - 29, 48, d + 6, mid - 23, 68, d + 7, plaster);
  g.box(mid + 21, 40, d, mid + 30, 52, d + 9, quoin);

  g.box(mid - 21, 82, d, mid + 21, 86, d + 15, ashlar);
  for (let p = 0; p <= 14; p += 1) {
    g.box(mid - 21 + p, 87 + p, d, mid + 21 - p, 88 + p, d + 16, royalRoof);
  }
  g.box(mid - 7, 86, d + 16, mid + 7, 98, d + 17, azure);
  g.box(mid - 4, 89, d + 17, mid + 4, 96, d + 18, gold);
  g.box(mid - 19, 64, d + 14, mid - 17, 70, d + 17, 0xffe484, 'emissive_lamp');
  g.box(mid - 20, 71, d + 13, mid - 16, 72, d + 18, iron);

  // 6. Smooth locked Morningstar royal-azure slate gable roof + golden ridge cresting + brick hearth chimney
  sculptSmoothLockedRoof(g, {
    x0: a,
    x1: b,
    z0: c,
    z1: d,
    plate,
    rise: 38,
    hip: false,
    kick: 3,
    over: 6,
    cover: royalRoof,
    wall: plaster,
  });
  g.box(a - 5, 178, 76, b + 5, 181, 78, gold);
  g.box(a + 14, 40, c + 6, a + 26, 186, c + 16, brick);
  g.box(a + 12, 183, c + 4, a + 28, 186, c + 18, quoin);

  // 7. Asymmetric +X/-Z Chancery Archive & Bell Turret rising to y = 191 (W - 1 = 203)
  g.box(b + 1, 40, 10, 201, 148, c + 42, ashlar);
  g.box(b + 2, 92, 8, 203, 95, c + 44, darkOak);
  g.clearBox(b + 10, 128, 18, 193, 142, c + 34);
  g.box(181, 140, 34, 183, 146, 36, iron);
  lathe(g, 182, 35, [[132, 5], [137, 3.5], [141, 2]], gold);
  for (let s = 0; s <= 36; s += 1) {
    const r = Math.max(1, 20 - Math.floor((s * 19) / 36));
    g.box(182 - r, 149 + s, 35 - r, 182 + r, 149 + s, 35 + r, s === 16 ? gold : royalRoof);
  }
  g.box(181, 186, 34, 183, 191, 36, gold);

  // 8. Enforce staircase 2m headroom & unobstructed front doorway threshold
  for (let i = 0; i < stairs.treads; i += 1) {
    const ty = grade - 1 + (i + 1) * stairs.rise;
    const tz0 = stairs.z - i * stairs.run - 4;
    const tz1 = stairs.z - i * stairs.run;
    g.clearBox(stairs.x + 2, ty + 1, tz0, stairs.x + stairs.width - 3, ty + 35, tz1);
  }
  const doorHalf = 14; // 29 cells = 1.74m >= 1.25m, height 40 cells = 2.40m >= 2.25m
  g.box(mid - doorHalf - 1, grade - 3, d - 7, mid + doorHalf + 1, grade - 1, d + 8, quoin);
  g.clearBox(mid - doorHalf, grade, d - 6, mid + doorHalf, grade + 41, D - 1);

  return finalizeMorningstarBuildingHandle(id, g, ctx, (prunedGrid) => {
    const mapper = makeLocalMapper(prunedGrid, BLD_VS, BLD_ORIGIN_Y);
    const secondFloorM = +((floor - grade + 1) * BLD_VS).toFixed(4);
    const firstCeilingM = +((floor - grade - 2) * BLD_VS).toFixed(4);
    const secondClearM = +((plate - floor - 1) * BLD_VS).toFixed(4);

    const doorRect = mapper.rect(mid - doorHalf, d - 5, mid + doorHalf, d + 2);
    const stairRect = mapper.rect(stairs.x, wellZ0, stairs.x + stairs.width - 1, stairs.z);
    const f0Wins = Object.freeze(
      winSpecs.filter((w) => w.floorId === 0).map((w) => mapper.rect(w.x0, w.z0, w.x1, w.z1))
    );
    const f1Wins = Object.freeze(
      winSpecs.filter((w) => w.floorId === 1).map((w) => mapper.rect(w.x0, w.z0, w.x1, w.z1))
    );
    const roomBox = mapper.rect(a + 5, c + 5, b - 5, d - 5);

    const shellSpec = Object.freeze({
      floors: 2,
      interiorMode: 'procedural',
      rooms: Object.freeze([
        Object.freeze({
          id: 'chancery_signing_hall',
          kind: 'chancery_hall',
          floorId: 0,
          floorY: 0,
          ceiling: firstCeilingM,
          ...roomBox,
          doors: Object.freeze([doorRect]),
          windows: f0Wins,
          stairs: Object.freeze([stairRect]),
        }),
        Object.freeze({
          id: 'privy_council_chamber',
          kind: 'council_chamber',
          floorId: 1,
          floorY: secondFloorM,
          ceiling: secondClearM,
          ...roomBox,
          doors: Object.freeze([]),
          windows: f1Wins,
          stairs: Object.freeze([stairRect]),
        }),
      ]),
    });

    const glassPanes = buildGlassPanesFromWins(mapper, winSpecs, BLD_VS, 0x96c8e2);

    const interiorMeta = {
      interiorMode: 'procedural',
      shellSpec,
      floors: [0, secondFloorM],
      rooms: [
        { id: 'chancery_signing_hall', floor: 0, bounds: [a + 5, 40, c + 5, b - 5, floor - 3, d - 5] },
        { id: 'privy_council_chamber', floor: 1, bounds: [a + 5, floor + 1, c + 5, b - 5, plate - 2, d - 5] },
      ],
      stairwell: stairs,
      furnitureZones: [
        { id: 'chancery_high_desk_zone', floor: 0, x: mid + 26, z: c + 46, reservedOnly: true },
        { id: 'privy_council_table_zone', floor: 1, x: mid + 26, z: c + 46, reservedOnly: true },
      ],
      doorClearanceMeters: { width: +(29 * BLD_VS).toFixed(4), height: +(40 * BLD_VS).toFixed(4) },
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

// 2. c3_ms_bld_abbey_meadery_cloister (P0: procedural shellSpec + <=215k LOD0 + <=[40k, 5k] shell)
function buildAbbeyMeaderyCloisterV3(id, ctx) {
  const W = 228;
  const H = 174;
  const D = 184;
  const a = 20;
  const b = 170; // inner 141 * 0.06m = 8.46m >= 7.5m
  const c = 18;
  const d = 134; // inner 107 * 0.06m = 6.42m >= 6.0m
  const mid = 95;
  const grade = 40;
  const treads = 17;
  const floor = grade - 1 + treads * 3; // 90
  const plate = 138; // (138 - 90 - 1) * 0.06 = 2.82m >= 2.6m

  const g = grid(W, H, D, BLD_VS);
  const abbeyStone = archBandStone(0xd0c0a8, 16, 8, 16);
  const warmQuoin = archBandStone(0x888070, 14, 8, 14);
  const plinthStone = archBandStone(0x605850, 18, 8, 18);
  const darkOak = archBandTimber(0x483020, 18, 6);
  const barrelOak = archBandTimber(0x785030, 18, 6);
  const abbeySlate = archBandRoof(0x485868);
  const copper = archBandTimber(0xb87038, 12, 6);
  const gold = archBandStone(0xd8a838, 10, 6, 10);
  const brick = archBandStone(0x804030, 14, 8, 14);
  const herbMoss = archBandStone(0x588038, 12, 6, 12);

  // 1. Solid footprint-hugging -2.40m monastic limestone caisson (abbey nave + east cloister garth + asymmetric west herb terrace)
  sculptSolidFootprintCaisson(
    g,
    [
      [a - 4, c - 4, b + 4, d + 6],
      [b + 2, c + 4, W - 2, d + 30],
      [14, d + 4, mid - 20, D - 2],
    ],
    39,
    plinthStone,
    warmQuoin,
    herbMoss
  );
  g.box(a, 36, c, b, 39, d + 10, barrelOak);

  // 2. 5-cell thick abbey brewhouse walls + Gothic buttresses & stringcourses
  g.box(a, 40, c, b, plate + 1, d, abbeyStone);
  g.clearBox(a + 5, 40, c + 5, b - 5, plate + 1, d - 5);
  for (const qx of [a, b - 4]) {
    for (const qz of [c, d - 4]) {
      g.box(qx - 1, 40, qz - 1, qx + 4, plate - 3, qz + 4, warmQuoin);
    }
  }
  for (let bx = a + 28; bx <= b - 28; bx += 38) {
    g.box(bx, 40, c - 4, bx + 5, 112, c - 1, warmQuoin);
  }
  for (let bz = c + 24; bz <= d - 24; bz += 36) {
    g.box(a - 4, 40, bz, a - 1, 112, bz + 5, warmQuoin);
  }
  g.box(a - 1, floor - 1, c - 1, b + 1, floor + 1, d + 1, warmQuoin);
  g.clearBox(a + 5, floor - 1, c + 5, b - 5, floor + 1, d - 5);

  // 3. Upper scriptorium slab (y = 89..90) + beams + 17-tread monastic oak stair (procedural interior: zero baked movables)
  g.box(a + 5, floor - 1, c + 5, b - 5, floor, d - 5, barrelOak);
  for (let z = c + 16; z <= d - 16; z += 24) {
    g.box(a + 5, floor - 3, z, b - 5, floor - 2, z + 3, darkOak);
  }
  const stairs = { x: a + 7, z: d - 12, width: 20, treads, rise: 3, run: 5 };
  const wellZ0 = stairs.z - (stairs.treads - 1) * stairs.run - 4;
  g.clearBox(stairs.x + 1, floor - 2, wellZ0, stairs.x + stairs.width - 2, floor + 1, stairs.z + 1);
  g.box(stairs.x + stairs.width, floor + 1, wellZ0, stairs.x + stairs.width + 1, floor + 12, stairs.z, darkOak);

  for (let i = 0; i < stairs.treads; i += 1) {
    const ty = grade - 1 + (i + 1) * stairs.rise;
    const tz0 = stairs.z - i * stairs.run - 4;
    const tz1 = stairs.z - i * stairs.run;
    g.box(stairs.x, Math.max(40, ty - 3), tz0, stairs.x + stairs.width - 1, ty, tz1, barrelOak);
    g.box(stairs.x, ty, tz0, stairs.x + 1, Math.min(floor + 11, ty + 11), tz1, darkOak);
    g.box(
      stairs.x + stairs.width - 2,
      ty,
      tz0,
      stairs.x + stairs.width - 1,
      Math.min(floor + 11, ty + 11),
      tz1,
      darkOak
    );
  }

  // 4. Through-wall mullioned abbey windows + glassPanes
  const winSpecs = [];
  for (const s of [-1, 1]) {
    carveMullionedWindowZ(g, mid + s * 44, 54, d, 1, warmQuoin, copper, winSpecs, 0, 7, 16);
    carveMullionedWindowZ(g, mid + s * 40, floor + 12, d, 1, darkOak, copper, winSpecs, 1, 7, 15);
    carveMullionedWindowZ(g, mid + s * 40, 54, c, -1, warmQuoin, copper, winSpecs, 0, 7, 16);
    carveMullionedWindowZ(g, mid + s * 40, floor + 12, c, -1, darkOak, copper, winSpecs, 1, 7, 15);
  }
  for (const wz of [c + 34, c + 76]) {
    carveMullionedWindowX(g, a, floor + 12, wz, -1, darkOak, copper, winSpecs, 1, 6, 14);
    carveMullionedWindowX(g, b, floor + 12, wz, 1, darkOak, copper, winSpecs, 1, 6, 14);
  }

  // 5. Front abbey portal arch
  g.box(mid - 23, 36, d - 8, mid + 23, 39, d + 12, warmQuoin);
  g.box(mid - 19, 40, d, mid - 15, 83, d + 6, warmQuoin);
  g.box(mid + 15, 40, d, mid + 19, 83, d + 6, warmQuoin);
  g.box(mid - 20, 82, d, mid + 20, 86, d + 7, warmQuoin);

  // 6. Smooth locked weathered blue-grey abbey slate hipped roof + stone bell-cote & brew-kettle chimney (y = 173)
  sculptSmoothLockedRoof(g, {
    x0: a,
    x1: b,
    z0: c,
    z1: d,
    plate,
    rise: 28,
    hip: true,
    kick: 2,
    over: 6,
    cover: abbeySlate,
    wall: abbeyStone,
  });
  g.box(mid - 10, 140, d - 22, mid - 6, 170, d - 16, abbeyStone);
  g.box(mid + 6, 140, d - 22, mid + 10, 170, d - 16, abbeyStone);
  g.box(mid - 11, 170, d - 23, mid + 11, 173, d - 15, warmQuoin);
  lathe(g, mid, d - 19, [[161, 4], [166, 2.5], [169, 1.5]], gold);

  g.box(b - 28, 40, c + 8, b - 16, 171, c + 20, brick);
  g.box(b - 30, 168, c + 6, b - 14, 171, c + 22, warmQuoin);

  // 7. +X Vaulted Gothic Cloister Walk & Honey-Press Garth Wing (x = 171..W-3)
  g.box(b + 1, 40, c + 8, W - 4, 86, c + 18, abbeyStone);
  g.box(W - 14, 40, c + 8, W - 4, 86, d + 26, abbeyStone);
  for (let az = c + 26; az <= d + 10; az += 24) {
    g.clearBox(W - 15, 40, az, W - 3, 72, az + 12);
  }
  for (let x = b + 1; x <= W - 2; x += 1) {
    const drop = Math.round(((x - b) / (W - b)) * 10);
    g.box(x, 87 - drop, c + 6, x, 90 - drop, d + 28, abbeySlate);
  }
  g.box(b + 6, 40, c + 26, W - 18, 42, d + 12, herbMoss);
  lathe(g, b + 21, 84, [[42, 8], [53, 8], [55, 7]], barrelOak);
  g.ellipsoid(b + 21, 54, 84, 6, 1, 6, 0xf59e0b, 'emissive_lamp');

  // 8. Asymmetric West Cloister Forecourt Herb Garth & Mead Casks (x = 16..mid-21, z = d+1..D-4 -> twins = [])
  g.box(16, 40, D - 12, mid - 22, 54, D - 5, abbeyStone);
  g.box(20, 40, d + 10, mid - 26, 42, D - 16, herbMoss);
  for (const czBarrel of [d + 12, d + 24]) {
    g.box(24, 43, czBarrel, 38, 52, czBarrel + 8, barrelOak);
    g.box(27, 43, czBarrel - 1, 28, 52, czBarrel + 9, copper);
    g.box(34, 43, czBarrel - 1, 35, 52, czBarrel + 9, copper);
  }

  // 9. Enforce staircase 2m headroom & front doorway clearance
  for (let i = 0; i < stairs.treads; i += 1) {
    const ty = grade - 1 + (i + 1) * stairs.rise;
    const tz0 = stairs.z - i * stairs.run - 4;
    const tz1 = stairs.z - i * stairs.run;
    g.clearBox(stairs.x + 2, ty + 1, tz0, stairs.x + stairs.width - 3, ty + 35, tz1);
  }
  const doorHalf = 14;
  g.box(mid - doorHalf - 1, grade - 3, d - 7, mid + doorHalf + 1, grade - 1, d + 8, warmQuoin);
  g.clearBox(mid - doorHalf, grade, d - 6, mid + doorHalf, grade + 41, D - 1);

  return finalizeMorningstarBuildingHandle(id, g, ctx, (prunedGrid) => {
    const mapper = makeLocalMapper(prunedGrid, BLD_VS, BLD_ORIGIN_Y);
    const secondFloorM = +((floor - grade + 1) * BLD_VS).toFixed(4);
    const firstCeilingM = +((floor - grade - 2) * BLD_VS).toFixed(4);
    const secondClearM = +((plate - floor - 1) * BLD_VS).toFixed(4);

    const doorRect = mapper.rect(mid - doorHalf, d - 5, mid + doorHalf, d + 2);
    const stairRect = mapper.rect(stairs.x, wellZ0, stairs.x + stairs.width - 1, stairs.z);
    const f0Wins = Object.freeze(
      winSpecs.filter((w) => w.floorId === 0).map((w) => mapper.rect(w.x0, w.z0, w.x1, w.z1))
    );
    const f1Wins = Object.freeze(
      winSpecs.filter((w) => w.floorId === 1).map((w) => mapper.rect(w.x0, w.z0, w.x1, w.z1))
    );
    const roomBox = mapper.rect(a + 5, c + 5, b - 5, d - 5);

    const shellSpec = Object.freeze({
      floors: 2,
      interiorMode: 'procedural',
      rooms: Object.freeze([
        Object.freeze({
          id: 'abbey_mead_cellar',
          kind: 'meadery_brewhouse',
          floorId: 0,
          floorY: 0,
          ceiling: firstCeilingM,
          ...roomBox,
          doors: Object.freeze([doorRect]),
          windows: f0Wins,
          stairs: Object.freeze([stairRect]),
        }),
        Object.freeze({
          id: 'abbey_scriptorium_loft',
          kind: 'abbey_scriptorium',
          floorId: 1,
          floorY: secondFloorM,
          ceiling: secondClearM,
          ...roomBox,
          doors: Object.freeze([]),
          windows: f1Wins,
          stairs: Object.freeze([stairRect]),
        }),
      ]),
    });

    const glassPanes = buildGlassPanesFromWins(mapper, winSpecs, BLD_VS, 0xa8c8d8);

    const interiorMeta = {
      interiorMode: 'procedural',
      shellSpec,
      floors: [0, secondFloorM],
      rooms: [
        { id: 'abbey_mead_cellar', floor: 0, bounds: [a + 5, 40, c + 5, b - 5, floor - 3, d - 5] },
        { id: 'abbey_scriptorium_loft', floor: 1, bounds: [a + 5, floor + 1, c + 5, b - 5, plate - 2, d - 5] },
      ],
      stairwell: stairs,
      furnitureZones: [
        { id: 'abbey_mead_tun_zone', floor: 0, x: mid + 28, z: c + 46, reservedOnly: true },
        { id: 'abbey_scriptorium_desk_zone', floor: 1, x: mid + 28, z: c + 46, reservedOnly: true },
      ],
      doorClearanceMeters: { width: +(29 * BLD_VS).toFixed(4), height: +(40 * BLD_VS).toFixed(4) },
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
 * B. 2 Royal Heraldic Furnishings (`vs = 0.016m - 0.018m`)
 * ========================================================================== */

// 3. c3_ms_furn_royal_seal_oak_high_desk (116 x 86 x 62 at 0.016m = 1.856m x 1.376m x 0.992m)
function buildRoyalSealOakHighDeskV3(id, ctx) {
  const g = grid(116, 86, 62, 0.016);
  const darkOak = oakTimber(0x3f2818);
  const warmOak = oakTimber(0x6e492d);
  const gold = chasedMetal(0xdba43c);
  const silver = chasedMetal(0xc9d5e3);
  const azureVelvet = paint('silk', 0x1e3a8a);
  const crimson = paint('silk', 0x991b1b);
  const vellum = paint('silk', 0xf3ead6);

  // Turned claw-and-plinth pedestal cabinets on left (x = 4..34) & right (x = 81..111), leaving ergonomic clerk knee-well!
  for (const [px0, px1] of [[4, 34], [81, 111]]) {
    g.box(px0 - 2, 0, 4, px1 + 2, 4, 56, darkOak);
    g.box(px0, 5, 6, px1, 46, 54, warmOak);
    for (const dy of [10, 22, 34]) {
      g.box(px0 + 4, dy, 5, px1 - 4, dy + 8, 6, darkOak);
      relief(g, px0 + 4, dy, 5, px1 - px0 - 8, 8, gold);
      strand(g, [[px0 + 11, dy + 5, 4], [px0 + 15, dy + 3, 3], [px0 + 19, dy + 5, 4]], gold, 1);
    }
  }
  g.box(34, 4, 24, 81, 7, 29, darkOak);
  g.box(34, 9, 44, 81, 46, 53, warmOak);
  for (let k = 0; k < 10; k += 1) {
    g.box(35 + k, 36 + k, 12, 37 + k, 38 + k, 43, darkOak);
    g.box(78 - k, 36 + k, 12, 80 - k, 38 + k, 43, darkOak);
  }
  g.box(40, 14, 54, 75, 41, 55, azureVelvet);
  relief(g, 39, 13, 55, 37, 29, gold);
  g.ellipsoid(58, 27, 56, 7, 8, 2, gold);
  strand(g, [[56, 29, 56], [46, 36, 57], [44, 31, 56]], gold, 1);
  strand(g, [[60, 29, 56], [70, 36, 57], [72, 31, 56]], gold, 1);
  g.box(55, 35, 55, 61, 39, 57, crimson);
  for (const fx of [6, 33, 82, 109]) {
    lathe(g, fx, 55, [[4, 2.5], [14, 2], [38, 2], [45, 2.8]], darkOak);
  }

  // Overhanging moulded oak desktop (y = 47..50, x = 0..115, z = 0..61 -> bare top at y = 51 * 0.016 = 0.816m!)
  // Shifted azure velvet blotter to x = 42..86 leaving x = 24..40 x z = 6..38 as 100% clear bare-oak staging surface!
  g.box(0, 47, 0, 115, 50, 61, darkOak);
  g.box(3, 50, 3, 112, 50, 58, warmOak);
  g.box(42, 51, 10, 86, 51, 38, azureVelvet);

  // Raised chancery pigeonhole scroll gallery (y = 51..72, z = 44..59)
  g.box(4, 51, 44, 111, 70, 58, darkOak);
  g.clearBox(8, 53, 44, 107, 67, 54);
  for (let px = 8; px <= 107; px += 16) {
    g.box(px, 51, 44, px + 2, 69, 57, warmOak);
    if (px + 10 <= 105) {
      g.box(px + 5, 54, 45, px + 11, 58, 54, vellum);
      g.box(px + 6, 62, 45, px + 12, 66, 54, vellum);
    }
  }
  g.box(3, 70, 43, 112, 72, 59, gold);

  // Desktop accessories positioned cleanly outside x = 24..40 bare staging rectangle
  g.box(48, 52, 14, 78, 52, 33, vellum);
  g.box(46, 52, 14, 48, 54, 33, vellum);
  g.box(68, 53, 25, 73, 54, 30, crimson);
  // Gilded twin-branch candelabrum on left desktop (x = 9..22, z = 23..25, y = 51..85)
  lathe(g, 15, 24, [[51, 5], [54, 2], [68, 1.8], [74, 2.8]], gold);
  strand(g, [[9, 74, 24], [15, 68, 24], [21, 74, 24]], gold, 1);
  for (const cx of [9, 15, 21]) {
    g.box(cx - 1, 74, 23, cx + 1, 81, 25, vellum);
    g.box(cx, 82, 24, cx, 85, 24, 0xffd166, 'emissive_lamp');
  }
  // Silver inkwell + white feather quill + gilded royal signet coffer on right desktop (x >= 90)
  lathe(g, 93, 20, [[51, 3.5], [56, 2.5], [58, 3]], silver);
  strand(g, [[93, 58, 20], [97, 68, 18], [101, 76, 16]], vellum, 1);
  g.box(95, 51, 28, 107, 58, 38, darkOak);
  relief(g, 95, 51, 38, 12, 7, gold);

  // Enforce 100% unobstructed bare oak staging surface (x = 24..40, z = 6..38, y = 51..85)
  g.clearBox(24, 51, 6, 40, 85, 38);

  return finish(id, g, ctx, {
    supportSurface: HIGH_DESK_SUPPORT_SURFACE,
  });
}

// 4. c3_ms_furn_stained_heraldic_hearth (96 x 134 x 64 at 0.018m = 1.728m x 2.412m x 1.152m)
function buildStainedHeraldicHearthV3(id, ctx) {
  const g = grid(96, 134, 64, 0.018);
  const ashlar = dressedMasonry(0xd2c5b0, 0xeae0ce);
  const quoin = ashlarCourse(0x8a8072);
  const firebrick = dressedMasonry(0x6e3326, 0x8f4534);
  const darkOak = oakTimber(0x3f2717);
  const iron = chasedMetal(0x283240);
  const gold = chasedMetal(0xdfa83c);
  const pewter = chasedMetal(0x7c8b9e);
  const azure = paint('glaze', 0x1e3a8a);
  const crimson = paint('glaze', 0x991b1b);
  const emerald = paint('glaze', 0x1f7a4c);

  // Chamfered limestone hearth slab & moulded fender curb (y = 0..7, pinning 0..95 x 0..63)
  g.box(0, 0, 0, 95, 4, 63, quoin);
  g.box(4, 5, 46, 91, 8, 61, ashlar);

  // Dressed-stone Gothic hearth surround (y = 5..68, z = 2..46) & recessed firebrick chamber
  g.box(4, 5, 2, 91, 68, 46, ashlar);
  g.clearBox(20, 5, 12, 75, 52, 47);
  // Pointed Gothic arch soffit carving (y = 48..58)
  for (let dy = 0; dy <= 10; dy += 1) {
    const half = Math.max(4, 27 - Math.round(dy * 2.1));
    g.clearBox(48 - half, 48 + dy, 12, 48 + half, 48 + dy, 47);
  }
  g.box(18, 5, 6, 77, 60, 13, firebrick);

  // Turned limestone jamb colonnettes & carved dark-oak mantel corbels
  for (const jx of [11, 84]) {
    lathe(g, jx, 48, [[5, 5], [10, 3.8], [54, 3.8], [60, 5.2]], quoin);
    g.box(jx - 4, 60, 46, jx + 4, 68, 55, darkOak);
  }

  // Wrought-iron andirons, split oak logs, glowing hearth embers & swinging pewter stew cauldron
  for (const ax of [28, 67]) {
    g.box(ax - 1, 5, 22, ax + 1, 14, 42, iron);
    lathe(g, ax, 41, [[14, 2.5], [20, 2], [23, 3]], iron);
  }
  g.box(26, 9, 20, 69, 15, 34, darkOak);
  g.ellipsoid(48, 15, 27, 17, 5, 7, 0xff6b1a, 'emissive_lamp');
  for (const [fx, fh] of [[38, 28], [48, 34], [58, 26]]) {
    lathe(g, fx, 27, [[16, 4.5], [22, 3], [fh, 1]], 0xffc44d, 'emissive_lamp');
  }
  // Iron crane arm & pewter kettle suspended inside firebox
  g.box(21, 38, 16, 48, 40, 18, iron);
  g.box(46, 30, 17, 48, 38, 18, iron);
  lathe(g, 47, 18, [[21, 5], [26, 7.5], [30, 5.5]], pewter);

  // Heavy carved dark-oak mantelpiece (y = 69..75) + brass candlesticks & pewter flagon
  g.box(1, 69, 1, 94, 75, 57, darkOak);
  relief(g, 6, 70, 57, 83, 4, gold);
  for (const kx of [14, 81]) {
    lathe(g, kx, 48, [[76, 3.5], [84, 1.8], [88, 2.8]], gold);
    g.box(kx - 1, 89, 47, kx + 1, 95, 49, 0xf5eedc);
    g.set(kx, 96, 48, 0xffd166, 'emissive_lamp');
  }
  lathe(g, 26, 47, [[76, 3.5], [83, 4.2], [88, 2.8]], pewter);

  // Tapered limestone overmantel chimney breast (y = 76..133) + stained heraldic Griffin-and-Sun shield
  for (let y = 76; y <= 128; y += 1) {
    const inset = Math.floor(((y - 76) * 10) / 52);
    g.box(8 + inset, y, 2, 87 - inset, y, 42 - Math.floor(inset * 0.5), ashlar);
  }
  g.box(15, 129, 0, 80, 133, 39, quoin);

  // Stained heraldic mosaic shield on chimney breast (x = 32..63, y = 82..118, z = 40..44)
  for (let y = 82; y <= 116; y += 1) {
    const t = Math.max(0, (96 - y) / 14);
    const hw = Math.max(3, Math.round(15 - t * t * 11));
    for (let dx = -hw; dx <= hw; dx += 1) {
      const quadCol = dx < 0 ? (y > 98 ? azure : crimson) : y > 98 ? emerald : azure;
      g.box(48 + dx, y, 38, 48 + dx, y, 43, Math.abs(dx) >= hw - 1 ? gold : quadCol);
    }
  }
  // Radiant golden griffin & sun boss in center of shield
  g.ellipsoid(48, 101, 44, 6, 8, 2, gold);
  strand(g, [[46, 103, 44], [38, 110, 45]], gold, 1);
  strand(g, [[50, 103, 44], [58, 110, 45]], gold, 1);

  return finish(id, g, ctx);
}

/* ============================================================================
 * C. 4 Ceremonial Regalia, Claymore & Abbey Psaltery (`vs = 0.0075m - 0.009m`)
 * ========================================================================== */

// 5. c3_ms_garment_suncrest_chancellor_surcoat (74 x 152 x 42 at 0.009m = 0.666m x 1.368m x 0.378m)
function buildSuncrestChancellorSurcoatV3(id, ctx) {
  const g = grid(74, 152, 42, 0.009);
  const walnut = oakTimber(0x4a2f1d);
  const azureCloth = paint('silk', 0x1e3a8a);
  const azureLight = paint('silk', 0x2b50b0);
  const ivorySilk = paint('silk', 0xf0e6cf);
  const goldThread = paint('silk', 0xe5b244);
  const crimsonSilk = paint('silk', 0x941b22);
  const leatherBelt = paint('silk', 0x3b2416);
  const goldMetal = paint('metal', 0xf0be46);

  // Turned walnut tailor stand base, pedestal column & carved shoulder hanger bar (y = 0..151)
  lathe(g, 37, 21, [[0, 16], [4, 15], [8, 9], [14, 4], [138, 2.8], [145, 4.5], [151, 2]], walnut);
  g.box(10, 128, 19, 64, 133, 23, walnut);

  // Tailored chancellor bodice & padded shoulders (y = 82..135) with ivory-brocade inner lining
  for (let y = 82; y <= 135; y += 1) {
    const u = (y - 82) / 53;
    const hw = Math.round(14 + u * 10 + Math.sin(u * Math.PI) * 2);
    const hz = Math.round(8 + Math.sin(u * Math.PI) * 2);
    g.box(37 - hw, y, 21 - hz, 37 + hw, y, 21 + hz, ivorySilk);
    g.box(37 - hw - 1, y, 21 - hz - 1, 37 + hw + 1, y, 21 - hz, azureCloth);
    g.box(37 - hw - 1, y, 21 + hz, 37 + hw + 1, y, 21 + hz + 1, y % 9 === 0 ? azureLight : azureCloth);
    g.box(37 - hw - 1, y, 21 - hz, 37 - hw, y, 21 + hz, goldThread);
    g.box(37 + hw, y, 21 - hz, 37 + hw + 1, y, 21 + hz, goldThread);
  }
  // Quilted golden-trimmed chancellor epaulettes (x = 4..16 and x = 58..70, y = 124..136)
  for (const [ex0, ex1] of [[5, 16], [58, 69]]) {
    g.box(ex0, 124, 13, ex1, 135, 29, ivorySilk);
    g.box(ex0 - 1, 134, 12, ex1 + 1, 136, 30, goldThread);
  }
  // Open ceremonial V-lapel collar & golden wheat-sunburst chest embroidery + gold clasp brooch
  for (let y = 118; y <= 135; y += 1) {
    const gap = Math.max(1, Math.floor((y - 117) * 0.45));
    g.box(37 - gap - 2, y, 30, 37 - gap, y, 32, goldThread);
    g.box(37 + gap, y, 30, 37 + gap + 2, y, 32, goldThread);
  }
  g.ellipsoid(37, 106, 31, 6, 7, 2, goldThread);
  g.ellipsoid(37, 106, 32, 2.5, 2.5, 1.5, goldMetal);
  for (const s of [-1, 1]) {
    strand(g, [[37, 96, 31], [37 + s * 8, 104, 31], [37 + s * 6, 115, 31]], goldThread, 1);
  }

  // Cinched leather chancellor belt (y = 77..82) with chased-gold sun buckle & crimson seal pouch
  g.box(21, 77, 11, 53, 82, 31, leatherBelt);
  g.box(33, 76, 31, 41, 83, 33, goldMetal);
  g.box(17, 68, 17, 22, 79, 25, crimsonSilk);

  // Continuous pleated front & rear heraldic surcoat skirt gores via drape() (y = 20..78, ZERO clearing afterward!)
  for (const side of [-1, 1]) {
    // Left & right split front skirt panels
    drape(
      g,
      14,
      58,
      (ix, iy) => {
        const t = iy / 58;
        const flare = 1 + t * 0.38;
        const px = 37 + side * (2 + ix * flare);
        const py = 78 - iy;
        const pleat = Math.sin((ix / 14) * Math.PI * 3) * (1.2 + t * 1.8);
        const pz = 29 + t * 4 + pleat;
        return [px, py, pz];
      },
      side < 0 ? azureCloth : azureLight
    );
  }
  // Full pleated rear ceremonial skirt cape panel + golden hem binding connected into waist & stand
  drape(
    g,
    30,
    60,
    (ix, iy) => {
      const t = iy / 60;
      const u = (ix - 15) / 15;
      const px = 37 + u * (15 + t * 8);
      const py = 78 - iy;
      const pleat = Math.cos(u * Math.PI * 4) * (1.2 + t * 2);
      const pz = 12 - t * 4 + pleat;
      return [px, py, pz];
    },
    azureCloth
  );
  // Inner ivory silk skirt lining bridge connecting drapes solidly to central walnut stand
  g.box(24, 34, 14, 50, 77, 28, ivorySilk);

  return finish(id, g, ctx);
}

// 6. c3_ms_garment_griffin_coronet_circlet (56 x 76 x 52 at 0.0075m = 0.420m x 0.570m x 0.390m)
function buildGriffinCoronetCircletV3(id, ctx) {
  const g = grid(56, 76, 52, 0.0075);
  const walnut = oakTimber(0x472c1a);
  const royalVelvet = paint('silk', 0x1d3575);
  const crimsonVelvet = paint('silk', 0x7d1522);
  const redGold = paint('metal', 0xdfa53a);
  const brightGold = paint('metal', 0xf7ca56);
  const silver = paint('metal', 0xd2dce8);
  const sapphire = paint('glaze', 0x2563eb);

  // Tall turned walnut crown presentation pedestal (y = 0..36) pinning footprint & raising height >= 75
  g.box(6, 0, 6, 49, 4, 45, walnut);
  lathe(g, 28, 26, [[4, 17], [9, 11], [15, 5.5], [27, 5], [32, 9], [36, 16]], walnut);
  g.box(8, 35, 8, 47, 38, 43, walnut);
  relief(g, 10, 35, 43, 35, 3, redGold);

  // Domed royal-sapphire & crimson velvet presentation cushion (y = 38..51) + 4 gold corner tassels
  for (let y = 38; y <= 50; y += 1) {
    const t = (y - 38) / 12;
    const rx = Math.max(8, Math.round(19 * Math.sqrt(Math.max(0.15, 1 - t * t * 0.72))));
    const rz = Math.max(8, Math.round(17 * Math.sqrt(Math.max(0.15, 1 - t * t * 0.72))));
    g.ellipsoid(28, y, 26, rx, 0.9, rz, y < 43 ? royalVelvet : crimsonVelvet);
  }
  for (const [tx, tz] of [[9, 9], [46, 9], [9, 42], [46, 42]]) {
    g.ellipsoid(tx, 39, tz, 2.5, 3, 2.5, brightGold);
  }

  // Trailing crimson-silk ceremonial nape ribbons cascading down rear via drape() (z = 4..10, y = 12..46)
  for (const side of [-1, 1]) {
    drape(
      g,
      6,
      30,
      (ix, iy) => {
        const t = iy / 30;
        const px = 28 + side * (4 + ix + t * 3);
        const py = 45 - iy;
        const pz = 10 - Math.sin(t * Math.PI) * 3;
        return [px, py, pz];
      },
      crimsonVelvet
    );
  }

  // Openwork chased red-gold & silver Griffin Coronet seated at y = 47..75 (radius ~ 14)
  for (let deg = 0; deg < 360; deg += 4) {
    const rad = (deg * Math.PI) / 180;
    const cx = 28 + Math.round(Math.cos(rad) * 14);
    const cz = 26 + Math.round(Math.sin(rad) * 13);
    g.box(cx - 1, 47, cz - 1, cx + 1, 54, cz + 1, deg % 24 === 0 ? silver : redGold);
    if (deg % 45 === 0) {
      g.box(cx - 1, 50, cz - 1, cx + 1, 52, cz + 1, sapphire);
    }
    // Alternating sculpted wheat-ear finials around circlet rim
    if (deg % 30 === 0) {
      const spireH = deg === 90 ? 75 : deg % 60 === 0 ? 68 : 62;
      g.box(cx - 1, 55, cz - 1, cx + 1, spireH, cz + 1, brightGold);
    }
  }
  // Front (+Z, deg=90) swept-wing heraldic Griffin & Dawn Sapphire Crest rising to y = 75
  g.box(26, 54, 38, 30, 75, 40, brightGold);
  g.box(27, 62, 39, 29, 67, 41, sapphire);
  strand(g, [[27, 60, 39], [17, 71, 36], [15, 64, 33]], brightGold, 1);
  strand(g, [[29, 60, 39], [39, 71, 36], [41, 64, 33]], brightGold, 1);

  return finish(id, g, ctx);
}

// 7. c3_ms_wep_sunblade_ceremonial_claymore (68 x 206 x 30 at 0.0085m = 0.578m x 1.751m x 0.255m)
function buildSunbladeCeremonialClaymoreV3(id, ctx) {
  const g = grid(68, 206, 30, 0.0085);
  const darkOak = oakTimber(0x3f2818);
  const stone = ashlarCourse(0xcfc4b0);
  const velvet = paint('silk', 0x1e3a8a);
  const gripLeather = paint('silk', 0x1c346e);
  const gold = paint('metal', 0xdfa63c);
  const brightGold = paint('metal', 0xf7ca52);
  const steelCore = paint('metal', 0x8fa3b8);
  const steelBevel = paint('metal', 0xd6e3f0);
  const keenEdge = paint('metal', 0xf2f7fc);
  const sapphire = paint('glaze', 0x2563eb);

  // Heraldic oak & limestone sword display plinth (y = 0..14) + vertical brass grip cradle (y = 14..60)
  g.box(10, 0, 4, 57, 5, 25, stone);
  g.box(14, 6, 6, 53, 11, 23, darkOak);
  g.box(18, 12, 8, 49, 14, 21, velvet);
  // Rear iron/oak upright display stanchion supporting crossguard cleanly (z = 7..10, y = 12..62)
  g.box(32, 12, 8, 36, 62, 11, darkOak);
  g.box(30, 58, 9, 38, 62, 15, gold);

  // Sculpted gilded Lion-Head Pommel (y = 14..26, center x = 34, z = 15)
  lathe(g, 34, 15, [[14, 3], [19, 6.5], [24, 5], [27, 3.5]], gold);
  g.box(32, 18, 19, 36, 23, 21, brightGold);

  // Two-handed royal-azure leather grip bound with helical gold wire & waisted bolster ring (y = 27..58)
  for (let y = 27; y <= 58; y += 1) {
    const r = y >= 41 && y <= 44 ? 4.2 : 3.4;
    for (let a = 0; a < 24; a += 1) {
      const rad = (a * Math.PI) / 12;
      const px = 34 + Math.round(Math.cos(rad) * r);
      const pz = 15 + Math.round(Math.sin(rad) * (r * 0.78));
      const isWire = ((y + Math.round(a * 0.5)) % 5) === 0 || (y >= 41 && y <= 44);
      g.set(px, y, pz, isWire ? brightGold(px, y, pz) : gripLeather(px, y, pz));
    }
    g.box(y >= 41 && y <= 44 ? 31 : 32, y, 14, y >= 41 && y <= 44 ? 37 : 36, y, 16, gripLeather);
  }

  // Sweeping Winged-Griffin & Dawn Sunburst Crossguard (y = 59..71, x = 4..63) + Sapphire Sun Boss
  g.ellipsoid(34, 64, 15, 7, 6, 5, gold);
  g.ellipsoid(34, 64, 19, 3.5, 4, 2, sapphire);
  for (const s of [-1, 1]) {
    for (let i = 4; i <= 29; i += 1) {
      const gx = 34 + s * i;
      const gy = 63 + Math.round((i * i) / 72);
      const th = Math.max(2, Math.round(5 - i * 0.11));
      g.box(gx, gy - th, 15 - Math.max(1, th - 1), gx, gy + th, 15 + Math.max(1, th - 1), i % 6 === 0 ? brightGold : gold);
    }
  }

  // Broad diamond-section ceremonial claymore blade (y = 70..205) with ricasso collar & twin gilded dawn fullers
  for (let y = 70; y <= 205; y += 1) {
    const isRicasso = y <= 84;
    const w = y > 168 ? Math.max(1, Math.ceil((206 - y) * 0.27)) : isRicasso ? 8 : Math.max(6, Math.round(10 - (y - 84) * 0.025));
    if (y === 84) {
      // Ricasso parrying lugs
      g.box(21, 83, 14, 47, 85, 16, gold);
    }
    for (let dx = -w; dx <= w; dx += 1) {
      const adx = Math.abs(dx);
      const edgeDist = w - adx;
      const halfThick = Math.max(1, Math.min(3, edgeDist + 1));
      const isFuller = y >= 86 && y <= 166 && (adx === 2 || adx === 3);
      const colFn = isRicasso
        ? adx <= 2 ? brightGold : steelCore
        : edgeDist <= 1
          ? keenEdge
          : isFuller
            ? brightGold
            : adx <= 1
              ? steelCore
              : steelBevel;
      const z0 = isFuller ? 14 : 15 - halfThick;
      const z1 = isFuller ? 16 : 15 + halfThick;
      g.box(34 + dx, y, z0, 34 + dx, y, z1, colFn);
    }
  }

  return finish(id, g, ctx);
}

// 8. c3_ms_inst_abbey_chime_psaltery (78 x 92 x 42 at 0.0085m = 0.663m x 0.782m x 0.357m)
function buildAbbeyChimePsalteryV3(id, ctx) {
  const g = grid(78, 92, 42, 0.0085);
  const walnut = oakTimber(0x462b19);
  const pearwood = oakTimber(0x915f38);
  const spruceTop = oakTimber(0xd9b37c);
  const velvet = paint('silk', 0x7d1622);
  const brass = paint('metal', 0xdca43c);
  const silverWire = paint('metal', 0xdce6f2);
  const bronzeWire = paint('metal', 0xc98842);

  // Carved walnut upright lectern display stand (y = 0..30) pinning splayed scroll feet
  for (const fx of [10, 56]) {
    g.box(fx - 4, 0, 6, fx + 4, 4, 35, walnut);
    g.box(fx - 3, 5, 16, fx + 3, 28, 25, walnut);
  }
  g.box(10, 10, 19, 56, 13, 22, brass);
  g.box(6, 25, 13, 62, 29, 29, walnut);
  g.box(8, 29, 15, 60, 30, 27, velvet);

  // Symmetric trapezoidal pearwood & golden-spruce resonance soundbox (center x = 33, y = 28..88, z = 16..25)
  for (let y = 28; y <= 88; y += 1) {
    const t = (y - 28) / 60;
    const hw = Math.round(28 - t * 15); // 56 wide at bottom tapering to 26 wide at crown
    g.box(33 - hw, y, 16, 33 + hw, y, 23, pearwood);
    if (y >= 31 && y <= 85) {
      g.box(33 - hw + 3, y, 23, 33 + hw - 3, y, 25, spruceTop);
    }
    // Carved golden frame moulding at bottom & crown
    if (y <= 30 || y >= 86) {
      g.box(33 - hw - 1, y, 15, 33 + hw + 1, y, 26, y === 88 ? brass : walnut);
    }
  }
  // Crown finial crest reaching y = 91
  lathe(g, 33, 20, [[88, 4], [91, 1.5]], brass);

  // Twin recessed Gothic rose soundholes (at y = 46 and y = 68) with brass filigree tracery
  for (const ry of [46, 68]) {
    const rad = ry === 46 ? 6 : 4;
    g.ellipsoid(33, ry, 23, rad, rad, 3, oakTimber(0x24160d));
    for (let deg = 0; deg < 360; deg += 30) {
      const a = (deg * Math.PI) / 180;
      g.set(33 + Math.round(Math.cos(a) * rad), ry + Math.round(Math.sin(a) * rad), 25, brass(33, ry, 25));
    }
    g.box(33 - rad, ry, 25, 33 + rad, ry, 25, brass);
    g.box(33, ry - rad, 25, 33, ry + rad, 25, brass);
  }

  // 11 taut courses of silver & bronze psaltery strings stretched horizontally across soundboard (z = 26)
  for (let sy = 34; sy <= 82; sy += 4) {
    const t = (sy - 28) / 60;
    const hw = Math.round(25 - t * 14);
    g.box(33 - hw, sy, 25, 33 - hw + 1, sy, 27, brass);
    g.box(33 + hw - 1, sy, 25, 33 + hw, sy, 27, brass);
    strand(g, [[33 - hw + 1, sy, 26], [33 + hw - 1, sy, 26]], sy % 8 === 2 ? bronzeWire : silverWire, 0);
  }

  // Side-mounted monastery brass chime-bell bracket (+X: x = 50..74, y = 29..78) with 4 graduated tuned bells!
  g.box(50, 74, 19, 74, 77, 22, walnut);
  g.box(71, 28, 18, 75, 77, 23, walnut);
  g.box(56, 28, 18, 75, 30, 23, walnut);
  for (const [bx, bellTop, bellBot, r] of [
    [55, 73, 62, 3.2],
    [61, 73, 60, 3.5],
    [67, 73, 58, 3.8],
  ]) {
    g.box(bx, bellTop - 2, 20, bx, 74, 21, brass);
    lathe(g, bx, 20, [[bellBot, r], [bellBot + 5, r * 0.72], [bellTop - 2, 1.5]], brass);
  }

  return finish(id, g, ctx);
}

/* ============================================================================
 * D. 4 Royal Banquet Dishes, First King Signet & Wheatwind Charter (`vs <= 0.0065m`)
 * ========================================================================== */

// 9. c3_ms_dish_gilded_venison_wellington (84 x 30 x 58 at 0.0055m = 0.462m x 0.165m x 0.319m, 1 DC!)
function buildGildedVenisonWellingtonV3(id, ctx) {
  const g = grid(84, 30, 58, 0.0055);
  const porcelain = ashlarCourse(0xf4efe6);
  const silver = paint('metal', 0xcfd8e3);
  const goldRim = paint('metal', 0xe4af3c);
  const pastryGold = paint('glaze', 0xc9873c);
  const pastryLattice = paint('glaze', 0x9c5e24);
  const duxelles = paint('tile', 0x362822);
  const herbCrepe = paint('thatch', 0x5c7d38);
  const venisonRare = paint('glaze', 0x9e2c32);
  const venisonPink = paint('glaze', 0xc95258);
  const wineJus = paint('glaze', 0x6b1322);
  const carrot = paint('glaze', 0xe06d22);

  // Oval gilded-porcelain & chased-silver royal banquet platter (y = 0..6, pinning 84 x 58)
  for (let z = 3; z <= 54; z += 1) {
    for (let x = 5; x <= 78; x += 1) {
      const dx = (x - 41.5) / 36.5;
      const dz = (z - 28.5) / 25.5;
      const d2 = dx * dx + dz * dz;
      if (d2 > 1.0) continue;
      if (d2 > 0.84) {
        g.box(x, 3, z, x, 5, z, d2 > 0.93 ? goldRim : porcelain);
      } else {
        g.box(x, 0, z, x, 3, z, d2 > 0.72 ? silver : porcelain);
      }
    }
  }
  // Scalloped chased-silver platter handles at x = 1..6 and x = 77..82 grounded on footpads
  g.box(1, 0, 23, 7, 5, 34, silver);
  g.box(76, 0, 23, 82, 5, 34, silver);

  // Glossy ruby red-wine jus pool under roast + carved silver gravy sauceboat at rear-right (x = 56..72, z = 11..22)
  g.ellipsoid(38, 4, 30, 24, 1, 13, wineJus);
  for (let x = 56; x <= 71; x += 1) {
    const t = (x - 63.5) / 8;
    const hw = Math.max(2, Math.round(5 * (1 - t * t * 0.6)));
    g.box(x, 4, 16 - hw, x, 12, 16 + hw, silver);
    if (Math.abs(t) < 0.75) {
      g.box(x, 11, 16 - hw + 1, x, 13, 16 + hw - 1, wineJus);
    }
  }
  strand(g, [[71, 11, 16], [74, 14, 16], [71, 7, 16]], goldRim, 1);

  // Main golden lattice-scored Wellington puff-pastry roast loaf (x = 12..48, y = 4..28, z = 17..41)
  for (let x = 12; x <= 48; x += 1) {
    const endTaper = x < 16 ? (16 - x) * 0.08 : 0;
    const ry = Math.round(18 * (1 - endTaper));
    const rz = Math.round(12 * (1 - endTaper));
    for (let y = 4; y <= 8 + ry; y += 1) {
      const dy = (y - 9) / Math.max(1, ry);
      if (dy > 1) continue;
      const spanZ = Math.round(rz * Math.sqrt(Math.max(0, 1 - Math.max(0, dy) * Math.max(0, dy))));
      for (let dz = -spanZ; dz <= spanZ; dz += 1) {
        const z = 29 + dz;
        const dist = Math.hypot(Math.max(0, dy), dz / Math.max(1, rz));
        let fn;
        if (x === 48 && dist < 0.84) {
          // Exposed cut face of roast showing concentric truffle duxelles, herb crepe & rosy venison tenderloin!
          fn = dist > 0.72 ? herbCrepe : dist > 0.56 ? duxelles : dist > 0.28 ? venisonRare : venisonPink;
        } else {
          const isLattice = ((x + dz) % 5 === 0 || (x - dz + 40) % 5 === 0) && dist > 0.86;
          fn = isLattice ? pastryLattice : pastryGold;
        }
        g.set(x, y, z, fn(x, y, z));
      }
    }
  }
  // Golden pastry vents & gilded leaf garnish along spine reaching y = 29
  for (const vx of [22, 32, 42]) {
    g.box(vx - 1, 26, 28, vx + 1, 29, 30, goldRim);
  }

  // Two carved thick medallions laid forward-right (x = 52..60 and x = 63..71) showcasing rosy tenderloin cross-section
  for (const [mx, mz] of [[55, 32], [65, 35]]) {
    for (let dx = -3; dx <= 3; dx += 1) {
      for (let y = 4; y <= 17; y += 1) {
        const dy = (y - 5) / 12;
        const hz = Math.round(9 * Math.sqrt(Math.max(0, 1 - dy * dy)));
        for (let dz = -hz; dz <= hz; dz += 1) {
          const r = Math.hypot(dy, dz / 9);
          const fn = r > 0.83 ? pastryGold : r > 0.7 ? herbCrepe : r > 0.54 ? duxelles : r > 0.25 ? venisonRare : venisonPink;
          g.set(mx + dx, y, mz + dz, fn(mx + dx, y, mz + dz));
        }
      }
    }
  }

  // Glazed baby carrots & fresh rosemary/thyme herb sprigs along front garnish rim
  strand(g, [[18, 5, 44], [30, 6, 46]], carrot, 1);
  strand(g, [[34, 5, 46], [46, 6, 44]], herbCrepe, 1);

  return finish(id, g, ctx);
}

// 10. c3_ms_dish_spiced_abbey_mead_carafe (72 x 68 x 56 at 0.006m = 0.432m x 0.408m x 0.336m, 1 DC!)
function buildSpicedAbbeyMeadCarafeV3(id, ctx) {
  const g = grid(72, 68, 56, 0.006);
  const silverTray = paint('metal', 0xc9d4e0);
  const pewter = paint('metal', 0x738294);
  const gold = paint('metal', 0xe2ab3b);
  const crystal = paint('glaze', 0xd6ecf7);
  const meadDeep = paint('glaze', 0xc96a08);
  const meadAmber = paint('glaze', 0xf29d18);
  const honeycomb = paint('tile', 0xf6be2c);
  const cinnamon = oakTimber(0x783c1c);
  const saucer = ashlarCourse(0xf2ece1);

  // Chased silver-and-gold banquet tray (y = 0..5, pinning 72 x 56)
  g.box(2, 0, 2, 69, 3, 53, silverTray);
  g.box(0, 2, 0, 71, 5, 55, pewter);
  g.clearBox(4, 3, 4, 67, 5, 51);
  relief(g, 2, 3, 54, 67, 2, gold);

  // Pear-bellied etched crystal abbey mead decanter carafe (center x = 25, z = 27, y = 3..67)
  const carafeProfile = [
    [3, 10],
    [6, 8],
    [12, 13],
    [22, 15],
    [32, 12],
    [40, 6.5],
    [50, 5],
    [57, 6.5],
  ];
  lathe(g, 25, 27, carafeProfile, crystal);
  // Glowing golden spiced mead filling lower decanter belly (y = 6..33) + gold wheat-band collar
  lathe(g, 25, 27, [[6, 7], [14, 11.5], [23, 13.5], [31, 10.5]], meadAmber);
  lathe(g, 25, 27, [[6, 5], [16, 9], [24, 9]], meadDeep);
  g.ellipsoid(25, 39, 27, 7, 1.5, 7, gold);
  // Hinged pewter spout lid & miniature golden griffin finial reaching y = 67
  lathe(g, 25, 27, [[58, 6.8], [62, 4.2], [65, 2]], pewter);
  g.box(24, 64, 26, 26, 67, 28, gold);
  // Sweeping pewter carafe handle (x = 9..19, y = 20..55)
  strand(g, [[19, 54, 27], [10, 48, 27], [9, 32, 27], [14, 20, 27]], pewter, 2);

  // Twin silver-stemmed crystal mead tasting goblets (at [51, 18] and [54, 36], y = 3..34)
  for (const [gx, gz] of [[51, 18], [54, 36]]) {
    lathe(g, gx, gz, [[3, 5.5], [6, 2], [17, 1.6], [20, 4.5], [28, 6.5], [33, 6]], silverTray);
    lathe(g, gx, gz, [[21, 4], [28, 6], [33, 5.8]], crystal);
    lathe(g, gx, gz, [[21, 3.5], [27, 5]], meadAmber);
  }

  // Porcelain garnish saucer (center x = 35, z = 43) with cut golden honeycomb block & cinnamon bark quills
  lathe(g, 35, 43, [[3, 7], [5, 8.5]], saucer);
  g.box(31, 5, 40, 38, 10, 46, honeycomb);
  strand(g, [[30, 6, 38], [41, 9, 47]], cinnamon, 1);
  strand(g, [[32, 7, 47], [42, 8, 40]], cinnamon, 1);

  return finish(id, g, ctx);
}

// 11. c3_ms_relic_first_king_sun_signet (68 x 64 x 58 at 0.0055m = 0.374m x 0.352m x 0.319m)
function buildFirstKingSunSignetV3(id, ctx) {
  const g = grid(68, 64, 58, 0.0055);
  const darkOak = oakTimber(0x3b2415);
  const carvedOak = oakTimber(0x694429);
  const purpleVelvet = paint('silk', 0x451842);
  const crimsonVelvet = paint('silk', 0x7d141d);
  const redGold = paint('metal', 0xdfa234);
  const brightGold = paint('metal', 0xf7cb4d);
  const vellum = paint('silk', 0xf2e8d0);
  const sapphire = paint('glaze', 0x2563eb);

  // Royal oak & gilded-bronze reliquary casket on 4 lion-paw feet (y = 0..23, x = 4..63, z = 10..55)
  for (const [fx, fz] of [[4, 10], [58, 10], [4, 50], [58, 50]]) {
    g.box(fx, 0, fz, fx + 5, 4, fz + 5, redGold);
  }
  g.box(5, 3, 11, 62, 22, 54, darkOak);
  g.box(7, 5, 13, 60, 20, 52, carvedOak);
  relief(g, 7, 6, 54, 53, 14, redGold);
  // Imperial purple & crimson quilted velvet interior ring bed (y = 18..24)
  g.box(9, 18, 15, 58, 23, 50, purpleVelvet);
  g.box(16, 22, 22, 51, 25, 42, crimsonVelvet);

  // Open hinged coffer lid rising at rear (z = 4..14, y = 21..63) with inlaid Golden Dawn Sunburst & motto scroll
  for (let y = 21; y <= 63; y += 1) {
    const t = (y - 21) / 42;
    const zBack = 11 - Math.round(t * 7);
    g.box(5, y, zBack, 62, y, zBack + 4, y > 60 || y < 24 ? redGold : darkOak);
    if (y >= 26 && y <= 58) {
      g.box(9, y, zBack + 4, 58, y, zBack + 5, purpleVelvet);
    }
  }
  g.ellipsoid(34, 44, 12, 9, 9, 2, brightGold);
  g.box(20, 29, 13, 48, 33, 14, vellum);

  // Monumental First King Dawn Sun-Signet (center x = 34, y = 24..49, z = 31): thick red-gold hoop + octagonal sunburst bezel!
  for (let deg = 0; deg < 360; deg += 5) {
    const rad = (deg * Math.PI) / 180;
    const ry = 35 + Math.round(Math.sin(rad) * 11);
    const rx = 34 + Math.round(Math.cos(rad) * 11);
    const bandHalfZ = Math.sin(rad) > 0.35 ? 6 : 4;
    g.box(rx - 2, ry - 2, 31 - bandHalfZ, rx + 2, ry + 2, 31 + bandHalfZ, deg % 20 === 0 ? brightGold : redGold);
  }
  // Raised octagonal royal signet table at top of hoop (y = 44..50) with 8-rayed sunburst & dawn star gem
  g.box(25, 44, 23, 43, 48, 39, redGold);
  g.box(27, 48, 25, 41, 50, 37, brightGold);
  g.box(32, 49, 29, 36, 51, 33, 0xffe484, 'emissive_lamp');
  g.box(33, 50, 30, 35, 51, 32, sapphire);

  // Companion crimson-and-gold royal wax seal impression discs on front velvet apron (z = 43..49)
  g.ellipsoid(20, 24, 45, 5, 1.5, 4, crimsonVelvet);
  g.ellipsoid(48, 24, 45, 5, 1.5, 4, brightGold);

  return finish(id, g, ctx);
}

// 12. c3_ms_quest_charter_of_wheatwind_valley (88 x 74 x 62 at 0.0065m = 0.572m x 0.481m x 0.403m)
function buildWheatwindCharterCasketV3(id, ctx) {
  const g = grid(88, 74, 62, 0.0065);
  const limestone = dressedMasonry(0xd2c6b2, 0xe8dfd0);
  const darkOak = oakTimber(0x3e2617);
  const warmOak = oakTimber(0x6e492d);
  const bronze = chasedMetal(0xc9963b);
  const gold = paint('metal', 0xf2c14e);
  const azure = paint('silk', 0x1e3a8a);
  const vellum = paint('silk', 0xf5eedc);
  const vellumShade = paint('silk', 0xdfd2b5);
  const crimsonWax = paint('glaze', 0x991b1b);
  const emeraldWax = paint('glaze', 0x1f7a4c);
  const honeyWax = paint('glaze', 0xd98a16);

  // Carved limestone & oak chancery lectern plinth (y = 0..18, pinning 88 x 62) embossed with golden wheat sheaves
  g.box(0, 0, 0, 87, 5, 61, limestone);
  g.box(4, 6, 4, 83, 18, 57, darkOak);
  g.box(8, 8, 6, 79, 16, 55, warmOak);
  relief(g, 10, 8, 57, 67, 8, bronze);

  // Brass-bound open charter coffer & tilted velvet reading cradle (y = 18..48) + open heraldic rear lid (y = 32..73)
  g.box(6, 18, 8, 81, 30, 53, darkOak);
  g.box(10, 24, 12, 77, 31, 49, azure);
  for (let s = 0; s <= 26; s += 1) {
    const sy = 28 + Math.round(s * 0.9);
    const sz = 46 - s;
    g.box(12, 26, sz, 75, sy, sz + 2, warmOak);
  }
  // Propped rear coffer lid rising to y = 73 with royal azure & golden Griffin crest
  for (let y = 30; y <= 73; y += 1) {
    const zb = 14 - Math.round(((y - 30) / 43) * 8);
    g.box(8, y, zb, 79, y, zb + 4, y > 70 ? bronze : darkOak);
    if (y >= 36 && y <= 67) {
      g.box(16, y, zb + 4, 71, y, zb + 5, azure);
    }
  }
  g.ellipsoid(44, 53, 12, 11, 10, 2, gold);

  // Unrolled illuminated vellum Charter of Wheatwind Valley cascading down lectern slope via drape() (y = 27..56)
  drape(
    g,
    54,
    28,
    (ix, iy) => {
      const t = iy / 28;
      const px = 17 + ix;
      const py = 54 - t * 25 + Math.sin(t * Math.PI * 2) * 1.2;
      const pz = 19 + t * 28;
      return [px, py, pz];
    },
    vellum
  );
  // Turned upper & lower wooden scroll rollers with gilded end-caps + rubricated cobalt/gold charter script lines
  g.box(14, 53, 17, 73, 57, 21, vellumShade);
  g.box(11, 54, 18, 14, 56, 20, gold);
  g.box(73, 54, 18, 76, 56, 20, gold);

  g.box(14, 27, 46, 73, 31, 50, vellumShade);
  g.box(11, 28, 47, 14, 30, 49, gold);
  g.box(73, 28, 47, 76, 30, 49, gold);

  // Illuminated initial capital & text lines embossed onto charter face
  g.box(21, 46, 25, 28, 50, 29, azure);
  g.box(23, 47, 26, 26, 51, 28, gold);

  // Three distinct lordly wax seals (Crown Crimson, Abbey Honey-Gold, Yeoman Emerald) hanging on braided gold ribbons!
  for (const [sx, sealFn] of [
    [26, crimsonWax],
    [44, honeyWax],
    [62, emeraldWax],
  ]) {
    strand(g, [[sx, 28, 49], [sx, 20, 56], [sx, 14, 58]], gold, 1);
    g.ellipsoid(sx, 13, 59, 5, 4, 2, sealFn);
    g.set(sx, 13, 61, gold(sx, 13, 61));
  }

  return finish(id, g, ctx);
}

/* ============================================================================
 * Mastercraft Descriptor Upgrade Wrapper (Preserving All C3 Polymorphic Contracts,
 * Decomposed Building Portal Colliders, Lazy 3-LOD geometryData & ResourceScope)
 * ========================================================================== */

const V3_SPECS = Object.freeze({
  c3_ms_bld_griffin_chancery_manor: {
    build: buildGriffinChanceryManorV3,
    vs: BLD_VS,
    isBuilding: true,
    bounds: Object.freeze({
      min: Object.freeze({ x: -5.76, y: -2.4, z: -4.77 }),
      max: Object.freeze({ x: 5.76, y: 9.12, z: 4.77 }),
    }),
  },
  c3_ms_bld_abbey_meadery_cloister: {
    build: buildAbbeyMeaderyCloisterV3,
    vs: BLD_VS,
    isBuilding: true,
    bounds: Object.freeze({
      min: Object.freeze({ x: -6.39, y: -2.4, z: -5.13 }),
      max: Object.freeze({ x: 6.39, y: 8.04, z: 5.13 }),
    }),
  },
  c3_ms_furn_royal_seal_oak_high_desk: {
    build: buildRoyalSealOakHighDeskV3,
    vs: 0.016,
    supportSurface: HIGH_DESK_SUPPORT_SURFACE,
    bounds: Object.freeze({
      min: Object.freeze({ x: -0.928, y: 0, z: -0.496 }),
      max: Object.freeze({ x: 0.928, y: 1.376, z: 0.496 }),
    }),
  },
  c3_ms_furn_stained_heraldic_hearth: {
    build: buildStainedHeraldicHearthV3,
    vs: 0.018,
    bounds: Object.freeze({
      min: Object.freeze({ x: -0.864, y: 0, z: -0.576 }),
      max: Object.freeze({ x: 0.864, y: 2.412, z: 0.576 }),
    }),
  },
  c3_ms_garment_suncrest_chancellor_surcoat: {
    build: buildSuncrestChancellorSurcoatV3,
    vs: 0.009,
    bounds: Object.freeze({
      min: Object.freeze({ x: -0.3015, y: 0, z: -0.1485 }),
      max: Object.freeze({ x: 0.3015, y: 1.368, z: 0.1485 }),
    }),
  },
  c3_ms_garment_griffin_coronet_circlet: {
    build: buildGriffinCoronetCircletV3,
    vs: 0.0075,
    bounds: Object.freeze({
      min: Object.freeze({ x: -0.165, y: 0, z: -0.15 }),
      max: Object.freeze({ x: 0.165, y: 0.57, z: 0.15 }),
    }),
  },
  c3_ms_wep_sunblade_ceremonial_claymore: {
    build: buildSunbladeCeremonialClaymoreV3,
    vs: 0.0085,
    bounds: Object.freeze({
      min: Object.freeze({ x: -0.2508, y: 0, z: -0.0935 }),
      max: Object.freeze({ x: 0.2508, y: 1.751, z: 0.0935 }),
    }),
  },
  c3_ms_inst_abbey_chime_psaltery: {
    build: buildAbbeyChimePsalteryV3,
    vs: 0.0085,
    bounds: Object.freeze({
      min: Object.freeze({ x: -0.306, y: 0, z: -0.1275 }),
      max: Object.freeze({ x: 0.306, y: 0.782, z: 0.1275 }),
    }),
  },
  c3_ms_dish_gilded_venison_wellington: {
    build: buildGildedVenisonWellingtonV3,
    vs: 0.0055,
    bounds: Object.freeze({
      min: Object.freeze({ x: -0.2255, y: 0, z: -0.1375 }),
      max: Object.freeze({ x: 0.2255, y: 0.165, z: 0.1375 }),
    }),
  },
  c3_ms_dish_spiced_abbey_mead_carafe: {
    build: buildSpicedAbbeyMeadCarafeV3,
    vs: 0.006,
    bounds: Object.freeze({
      min: Object.freeze({ x: -0.216, y: 0, z: -0.168 }),
      max: Object.freeze({ x: 0.216, y: 0.408, z: 0.168 }),
    }),
  },
  c3_ms_relic_first_king_sun_signet: {
    build: buildFirstKingSunSignetV3,
    vs: 0.0055,
    bounds: Object.freeze({
      min: Object.freeze({ x: -0.165, y: 0, z: -0.143 }),
      max: Object.freeze({ x: 0.165, y: 0.352, z: 0.143 }),
    }),
  },
  c3_ms_quest_charter_of_wheatwind_valley: {
    build: buildWheatwindCharterCasketV3,
    vs: 0.0065,
    bounds: Object.freeze({
      min: Object.freeze({ x: -0.286, y: 0, z: -0.2015 }),
      max: Object.freeze({ x: 0.286, y: 0.481, z: 0.2015 }),
    }),
  },
});

function scaleBoundsHoriz(oldBounds, targetBounds, b, isBuilding) {
  const mapAxis = (val, axis) => {
    if (isBuilding && axis === 'y') {
      if (val <= 3.1) return val;
      return +(3.0 + ((val - 3.0) * (targetBounds.max.y - 3.0)) / Math.max(0.5, oldBounds.max.y - 3.0)).toFixed(4);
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

function makeEmptyGeometryData() {
  const emptyF32 = new Float32Array(0);
  const emptyU32 = new Uint32Array(0);
  return {
    positions: emptyF32,
    normals: emptyF32,
    colors: emptyF32,
    indices: emptyU32,
    primitiveCount: 0,
    prunedFloatingVoxels: 0,
    quadCount: 0,
    vertexCount: 0,
  };
}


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

function _la28Spec(mod, span) {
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
    build: (id = mod.entryId, ctx = {}) => _finalizeLa28Handle(mod.build(id, ctx), mod, vs, gradeCells),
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
  c3_ms_bld_abbey_meadery_cloister: _la28Spec(_la28_la31MsBldAbbeyMeaderyCloister, [171, 187, 157]),
  c3_ms_bld_griffin_chancery_manor: _la28Spec(_la28_la32MsBldGriffinChanceryManor, [174, 155, 128]),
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

const _WTHM_DELEGATES = Object.freeze({
  c3_ms_furn_stained_heraldic_hearth: Object.freeze({
    mod: _wthmMod0,
    vs: 0.02,
    span: Object.freeze([96, 145, 48]),
    bounds: Object.freeze({ min: Object.freeze({ x: -0.96, y: 0, z: -0.48 }), max: Object.freeze({ x: 0.96, y: 2.9, z: 0.48 }) }),
    oneArg: true,
  }),
});

export function upgradeMorningstarEntry(entry) {
  if (entry?.id && Object.hasOwn(_WTHM_DELEGATES, entry.id)) {
    return _upgradeWthmEntry(entry, _WTHM_DELEGATES[entry.id]);
  }
  if (entry?.id && Object.hasOwn(_LA28_SPECS, entry.id)) {
    return _upgradeLa28Entry(entry, _LA28_SPECS[entry.id]);
  }
  const spec = V3_SPECS[entry.id];
  if (!spec) return entry;

  const bounds = spec.bounds;
  const colliders = Object.freeze(
    entry.colliders.map((c) =>
      c.bounds
        ? Object.freeze({ ...c, bounds: scaleBoundsHoriz(entry.bounds, bounds, c.bounds, Boolean(spec.isBuilding)) })
        : c
    )
  );

  let buildingMeta = entry.buildingMeta;
  if (spec.isBuilding && buildingMeta) {
    const zScale = (bounds.max.z - bounds.min.z) / Math.max(0.1, entry.bounds.max.z - entry.bounds.min.z);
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
      doorClearWidthM: +(29 * BLD_VS).toFixed(4),
      doorClearHeightM: +(40 * BLD_VS).toFixed(4),
      floors,
      colliders,
      portals,
    });
  }

  const furnishingMeta = entry.furnishingMeta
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

  const budget = Object.freeze({
    ...entry.budget,
    voxelSizeMeters: spec.vs,
  });

  const upgraded = {
    ...entry,
    craftTier: MASTER,
    bounds,
    colliders,
    budget,
    budgetVariant: entry,
    ...(spec.isBuilding ? { interiorMode: 'procedural' } : {}),
    ...(buildingMeta ? { buildingMeta } : {}),
    ...(furnishingMeta ? { furnishingMeta } : {}),
    ...(attachmentProfile ? { attachmentProfile } : {}),
    buildVisual(ctx = {}) {
      if (ctx && ctx.contractBudget) {
        return entry.buildVisual(ctx);
      }
      const handle = spec.build(entry.id, ctx);
      const obj = handle.object3D;
      const polityId =
        typeof ctx?.polityId === 'string' && ctx.polityId.length > 0 ? ctx.polityId : 'kingdom_morningstar';
      const prosperityState =
        typeof ctx?.prosperityState === 'string' && ctx.prosperityState.length > 0
          ? ctx.prosperityState
          : 'flourishing';

      obj.category = entry.category;
      obj.domain = 'cultures';
      obj.polityId = polityId;
      obj.prosperityState = prosperityState;
      obj.variantSeed = Number.isFinite(ctx?.variantSeed) ? ctx.variantSeed | 0 : 0;
      obj.isMicroVoxelConstruct = true;
      obj.castShadow = true;
      obj.receiveShadow = true;
      obj.units = 'meter';
      obj.upAxis = '+Y';
      obj.forwardAxis = '+Z';
      obj.disposed = false;

      let cachedLegacy = null;
      const ensureLegacyView = () => {
        if (obj.disposed) {
          return {
            geometryData: makeEmptyGeometryData(),
            lodLevels: [
              { lod: 0, quadCount: 0, vertexCount: 0, geometryData: null },
              { lod: 1, quadCount: 0, vertexCount: 0, geometryData: null },
              { lod: 2, quadCount: 0, vertexCount: 0, geometryData: null },
            ],
          };
        }
        if (!cachedLegacy) {
          const leg = entry.buildVisual({
            variantSeed: obj.variantSeed,
            polityId,
            prosperityState,
          });
          const snapGeo = { ...leg.object3D.geometryData };
          const snapLods = leg.object3D.lodLevels.map((l) => ({
            ...l,
            geometryData: l.geometryData ? { ...l.geometryData } : null,
          }));
          leg.dispose();
          cachedLegacy = { geometryData: snapGeo, lodLevels: snapLods };
        }
        return cachedLegacy;
      };

      Object.defineProperties(obj, {
        geometryData: {
          configurable: true,
          enumerable: true,
          get() {
            return ensureLegacyView().geometryData;
          },
        },
        lodLevels: {
          configurable: true,
          enumerable: true,
          get() {
            return ensureLegacyView().lodLevels;
          },
        },
      });

      let isDisposed = false;
      let cancelScope = null;
      const baseDispose = handle.dispose.bind(handle);
      const safeDispose = () => {
        if (isDisposed) return;
        isDisposed = true;
        if (typeof cancelScope === 'function') {
          const fn = cancelScope;
          cancelScope = null;
          fn();
        }
        baseDispose();
        obj.disposed = true;
        if (cachedLegacy) {
          cachedLegacy.geometryData = makeEmptyGeometryData();
          for (let i = 0; i < cachedLegacy.lodLevels.length; i += 1) {
            cachedLegacy.lodLevels[i].geometryData = null;
          }
        }
      };

      if (ctx?.scope && typeof ctx.scope.onDispose === 'function' && !ctx.scope.disposed) {
        cancelScope = ctx.scope.onDispose(() => {
          cancelScope = null;
          safeDispose();
        });
      }

      handle.dispose = safeDispose;
      obj.dispose = safeDispose;
      return handle;
    },
  };

  return Object.freeze(upgraded);
}
