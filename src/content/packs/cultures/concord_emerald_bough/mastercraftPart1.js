/**
 * @file src/content/packs/cultures/concord_emerald_bough/mastercraftPart1.js
 * Session 2 Voxel V3 Wave 13 Carbon-10 Full-Pack Mastercraft Upgrade (12/12 Finale)
 * for `pack_c3_culture_concord_emerald_bough` (Concord of the Emerald Bough):
 *   - 2 Two-Story Enterable Elven Forest Buildings (`vs = 0.06m`, `-2.4m` submerged root-fluorite skirt)
 *   - 2 Living-Heartwood & Moonstone Interior Furnishings (`vs = 0.015m - 0.016m`)
 *   - 4 Silverleaf Evening Mantle, Antler Blossom Diadem, Crossed Twin Leafblades & 12-Pipe Pan Flute (`vs = 0.0052m - 0.0082m`)
 *   - 3 Forest Banquet Dishes & Mother-Bough Firstseed Lantern (`vs = 0.0056m - 0.0062m`)
 *   - 1 Articulated 16-Bone Avian Silver-Crested Woodland Warbler (`vs = 0.0075m`, 5 clips including `fly`)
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
import { rig } from '../../../../core/VoxelV3RigKernel.js';

const BLD_VS = 0.06;
const BLD_ORIGIN_Y = -2.4; // 40 cells * 0.06m = 2.40m submerged fluorite & heartwood root skirt

const MAT_SOLID = 1;
const MAT_METAL = 'forged_metal';
const MAT_GLOW = 'emissive_gem';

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

function heartwoodTimber(baseHex) {
  const t0 = paint('timber', baseHex);
  const t1 = paint('tile', shadeColorHex(baseHex, 0.89));
  return (x, y, z) => (((x >> 4) + (y >> 3) + (z >> 3)) & 1 ? t0(x, y, z) : t1(x, y, z));
}

function leafScaleRoof(baseHex, accentHex) {
  const s0 = ashlarCourse(baseHex);
  const s1 = ashlarCourse(accentHex);
  return (x, y, z) => ((((x >> 3) + (z >> 2)) % 3 === 0) ? s1(x, y, z) : s0(x, y, z));
}

function chasedSilver(baseHex) {
  const m0 = paint('metal', baseHex);
  const m1 = paint('tile', shadeColorHex(baseHex, 0.88));
  return (x, y, z) => (((x >> 2) + (y >> 2) + (z >> 2)) & 1 ? m0(x, y, z) : m1(x, y, z));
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

function sculptEmeraldRootFoundation(g, { x0, x1, z0, z1, topY = 39, stoneLo, stoneHi, mossHex, rootHex }) {
  const skirtStone = dressedMasonry(stoneLo, stoneHi);
  const quoin = ashlarCourse(shadeColorHex(stoneLo, 0.84));
  const moss = paint('thatch', mossHex);
  const rootWood = heartwoodTimber(rootHex);

  g.box(x0 + 3, 0, z0 + 3, x1 - 3, topY - 3, z1 - 3, skirtStone);
  g.box(x0, topY - 5, z0, x1, topY, z1, quoin);
  if (x1 - x0 > 38 && z1 - z0 > 38) {
    g.clearBox(x0 + 14, 6, z0 + 14, x1 - 14, topY - 8, z1 - 14);
  }
  for (const bx of [0, x0, Math.floor((x0 + x1) / 2), x1 - 6, g.dimX - 7]) {
    const cx0 = Math.max(0, Math.min(g.dimX - 7, bx));
    g.box(cx0, 0, Math.max(0, z0), cx0 + 6, Math.min(topY - 1, 24), Math.min(g.dimZ - 1, z1), rootWood);
  }
  for (const bz of [0, z0, Math.floor((z0 + z1) / 2), z1 - 6, g.dimZ - 7]) {
    const cz0 = Math.max(0, Math.min(g.dimZ - 7, bz));
    g.box(Math.max(0, x0), 0, cz0, Math.min(g.dimX - 1, x1), Math.min(topY - 1, 24), cz0 + 6, rootWood);
  }
  for (let i = 0; i < 6; i += 1) {
    const mx = x0 + 8 + Math.floor(((x1 - x0 - 22) * i) / 5);
    g.box(mx, topY - 7, z1 - 2, mx + 5, topY - 5, z1, moss);
    g.box(mx, topY - 7, z0, mx + 5, topY - 5, z0 + 2, moss);
  }
}

function finalizeEmeraldBuildingHandle(id, g, ctx, extra) {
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

function finalizeGroundedHandle(id, g, ctx) {
  g.pruneFloatingVoxels({ policy: 'largest_component' });
  return finish(id, g, ctx);
}

/* ============================================================================
 * GROUP A: 2 CONCORD OF THE EMERALD BOUGH FOREST BUILDINGS (`vs = 0.06m`)
 * ========================================================================== */

/**
 * 1. c3_eb_bld_heartwood_moonwell_pavilion (活木曲檐月泉织锦阁, 206 x 194 x 166)
 * Two-story enterable moon-white fluorite & living-heartwood curved-eave brocade pavilion
 * with glowing interior silver-blue Moonwell basin, silver-silk loom, living vine arches,
 * and asymmetric Northeast octagonal Starlight Blossom Spire.
 */
function buildHeartwoodMoonwellPavilionV3(id, ctx) {
  const W = 206;
  const H = 194;
  const D = 166;
  const a = 18;
  const b = 164; // inner 137 * 0.06 = 8.22m >= 7.5m
  const c = 20;
  const d = 136; // inner 107 * 0.06 = 6.42m >= 6.0m
  const mid = Math.floor((a + b) / 2); // 91
  const grade = 40;
  const treads = 17;
  const floor = grade - 1 + treads * 3; // 90 (3.06m)
  const plate = 140; // (140 - 90 - 1) * 0.06 = 2.94m >= 2.6m

  const g = grid(W, H, D, BLD_VS);
  const fluoriteWall = dressedMasonry(0xdde5ef, 0xf1f5f9);
  const fluoriteUpper = dressedMasonry(0xe6edf5, 0xf8fafc);
  const fluoriteQuoin = ashlarCourse(0xa4b3c6);
  const heartwood = heartwoodTimber(0x583c26);
  const warmPlank = heartwoodTimber(0x7c583a);
  const verdigrisRoof = leafScaleRoof(0x1f7a6e, 0x2ea898);
  const canopyVine = paint('thatch', 0x2f7553);
  const orchidBloom = paint('silk', 0xc084fc);
  const veinsilver = chasedSilver(0xcbd8e8);
  const moonGlow = paint('glaze', 0x7dd3fc);

  // 1. Submerged -2.40m fluorite & twisting heartwood root foundation + ground floor slab at y = 39
  sculptEmeraldRootFoundation(g, {
    x0: 6,
    x1: W - 4,
    z0: 4,
    z1: D - 4,
    topY: 39,
    stoneLo: 0x7a8a9e,
    stoneHi: 0x9aa9bc,
    mossHex: 0x3b805c,
    rootHex: 0x4c3320,
  });
  g.box(a, 36, c, b, 39, d + 14, warmPlank);

  // 2. 5-cell thick exterior walls: 1F fluorite masonry, 2F heartwood-framed moon-plaster
  g.box(a, 40, c, b, floor, d, fluoriteWall);
  g.box(a, floor + 1, c, b, plate + 1, d, fluoriteUpper);
  g.clearBox(a + 5, 40, c + 5, b - 5, plate + 1, d - 5);

  // Living heartwood corner trunks, curved vine buttresses & carved gallery tie-beams
  for (const qx of [a, b - 4]) {
    for (const qz of [c, d - 4]) {
      g.box(qx - 1, 40, qz - 1, qx + 5, plate - 3, qz + 5, heartwood);
    }
  }
  for (const yBand of [floor - 1, floor + 2, plate - 4]) {
    g.box(a - 2, yBand, c - 2, b + 2, yBand + 2, c + 1, heartwood);
    g.box(a - 2, yBand, d - 1, b + 2, yBand + 2, d + 2, heartwood);
  }
  for (let tx = a + 18; tx <= b - 18; tx += 20) {
    g.box(tx, floor + 3, d, tx + 2, plate - 5, d + 1, heartwood);
    g.box(tx, floor + 3, c - 1, tx + 2, plate - 5, c, heartwood);
  }
  // Climbing living root buttresses & orchid blossoms on exterior walls
  for (const bz of [c + 26, c + 58, c + 90]) {
    strand(g, [[a - 5, 40, bz], [a - 2, 72, bz + 2], [a - 1, 108, bz + 1]], heartwood, 2.2);
    strand(g, [[a - 3, 58, bz + 2], [a - 2, 92, bz + 3]], canopyVine, 1.5);
    g.box(a - 3, 92, bz + 2, a - 2, 95, bz + 4, orchidBloom);
  }

  // 3. Upper 2F slab (y = 88..90) + heartwood ceiling joists + 17-tread heartwood staircase
  g.box(a + 3, floor - 2, c + 3, b - 3, floor, d - 3, warmPlank);
  for (let z = c + 12; z <= d - 12; z += 12) {
    g.box(a + 4, floor - 4, z, b - 4, floor - 3, z + 2, heartwood);
  }
  const stairs = { x: a + 7, z: d - 12, width: 20, treads, rise: 3, run: 5 };
  const wellZ0 = stairs.z - (stairs.treads - 1) * stairs.run - 4;
  g.clearBox(stairs.x, floor - 2, wellZ0, stairs.x + stairs.width - 1, floor + 1, stairs.z + 1);
  g.box(stairs.x + stairs.width, floor + 1, wellZ0, stairs.x + stairs.width + 1, floor + 13, stairs.z, heartwood);

  for (let i = 0; i < stairs.treads; i += 1) {
    const ty = grade - 1 + (i + 1) * stairs.rise;
    const tz0 = stairs.z - i * stairs.run - 4;
    const tz1 = stairs.z - i * stairs.run;
    g.box(stairs.x, Math.max(40, ty - 5), tz0, stairs.x + stairs.width - 1, ty, tz1, warmPlank);
    g.box(stairs.x, 40, tz0, stairs.x + 1, Math.min(plate - 8, ty + 12), tz1, heartwood);
    g.box(stairs.x + stairs.width - 2, 40, tz0, stairs.x + stairs.width - 1, Math.min(plate - 8, ty + 12), tz1, heartwood);
  }

  // 4. Recessed elven windows with verdigris shutters & blooming moon-orchid planter boxes
  for (const s of [-1, 1]) {
    windowBay(g, mid + s * 42, 56, d, heartwood, 0x2a9d8f, 1);
    g.box(mid + s * 42 - 8, 52, d + 1, mid + s * 42 + 8, 53, d + 3, heartwood);
    g.box(mid + s * 42 - 7, 54, d + 1, mid + s * 42 + 7, 55, d + 3, s > 0 ? orchidBloom : canopyVine);

    windowBay(g, mid + s * 38, floor + 14, d, heartwood, 0x2a9d8f, 1);
    windowBay(g, mid + s * 36, 56, c, heartwood, 0x2a9d8f, -1);
    windowBay(g, mid + s * 36, floor + 14, c, heartwood, 0x2a9d8f, -1);
  }

  // 5. Living heartwood & vine-blossom front porch arch + unobstructed 1.74m x 2.40m portal (mid-14..mid+14, y=40..80)
  g.box(mid - 24, 36, d - 8, mid + 24, 39, d + 20, fluoriteQuoin);
  g.clearBox(mid - 14, 40, d - 6, mid + 14, 80, d + 8);
  g.box(mid - 19, 40, d + 1, mid - 15, 84, d + 14, heartwood);
  g.box(mid + 15, 40, d + 1, mid + 19, 84, d + 14, heartwood);
  g.box(mid - 20, 81, d + 1, mid + 20, 86, d + 15, canopyVine);
  for (let p = 0; p <= 13; p += 1) {
    g.box(mid - 21 + p, 87 + p, d + 1, mid + 21 - p, 88 + p, d + 16, verdigrisRoof);
  }
  g.box(mid - 6, 86, d + 16, mid + 6, 94, d + 17, orchidBloom);
  g.box(mid - 3, 88, d + 17, mid + 3, 92, d + 18, veinsilver, MAT_METAL);
  for (const lx of [mid - 19, mid + 19]) {
    g.box(lx - 1, 64, d + 14, lx + 1, 70, d + 18, moonGlow, MAT_GLOW);
    g.box(lx - 2, 71, d + 13, lx + 2, 72, d + 19, veinsilver, MAT_METAL);
  }

  // 6. Curved elven verdigris scale-tile roof (`kick: 5, sag: 2`) + veinsilver ridge cresting
  lockRoof(g, {
    x0: a,
    x1: b,
    z0: c,
    z1: d,
    plate,
    rise: 38,
    hip: false,
    kick: 5,
    sag: 2,
    cover: verdigrisRoof,
    wall: fluoriteUpper,
    over: 6,
  });
  for (let rx = a; rx <= b; rx += 6) {
    g.box(rx, 179, 77, rx + 2, 183, 79, veinsilver, MAT_METAL);
  }

  // 7. Northeast (+X/-Z) octagonal-chamfered Starlight Blossom Observatory Spire rising to y = 192
  g.box(b + 1, 0, 8, 204, 39, c + 46, fluoriteQuoin);
  g.box(b + 1, 40, 10, 202, 148, c + 44, fluoriteWall);
  g.box(b + 2, 92, 8, 204, 95, c + 46, heartwood);
  g.clearBox(b + 10, 128, 18, 194, 142, c + 36);
  lathe(g, 184, 37, [[131, 4], [137, 5], [142, 2]], moonGlow, MAT_GLOW);
  for (let s = 0; s <= 37; s += 1) {
    const r = Math.max(1, 20 - Math.floor((s * 19) / 37));
    g.box(184 - r, 149 + s, 37 - r, 184 + r, 149 + s, 37 + r, s % 8 === 0 ? veinsilver : verdigrisRoof);
  }
  g.box(183, 187, 36, 185, 192, 38, veinsilver, MAT_METAL);

  // 8. Interior 1F Glowing Silver-Blue Moonwell Font & Brocade Loom + 2F Starlight Weaving Gallery
  const wx = mid + 24;
  const wz = c + 48;
  // 1F Octagonal sculpted Moonwell basin sitting on y = 40 (keeping y = 39 slab 100% intact!)
  lathe(g, wx, wz, [[40, 14], [46, 15], [48, 13]], fluoriteQuoin);
  lathe(g, wx, wz, [[41, 11], [46, 11]], moonGlow, MAT_GLOW);
  // 1F Rear heartwood brocade loom frame
  g.box(mid - 16, 40, c + 8, mid - 14, 72, c + 12, heartwood);
  g.box(mid + 2, 40, c + 8, mid + 4, 72, c + 12, heartwood);
  g.box(mid - 16, 68, c + 8, mid + 4, 71, c + 12, heartwood);
  g.box(mid - 13, 46, c + 9, mid + 1, 67, c + 10, orchidBloom);

  // 2F Starlight weaving inspection table & glowing moonstone lamp
  g.box(wx - 12, floor + 1, wz - 7, wx + 12, floor + 14, wz + 7, heartwood);
  g.box(wx - 14, floor + 14, wz - 9, wx + 14, floor + 15, wz + 9, warmPlank);
  g.box(wx - 6, floor + 16, wz - 4, wx + 6, floor + 16, wz + 4, orchidBloom);
  g.box(wx + 8, floor + 16, wz, wx + 10, floor + 21, wz + 2, moonGlow, MAT_GLOW);

  // Re-enforce staircase headroom & front doorway clearance
  for (let i = 0; i < stairs.treads; i += 1) {
    const ty = grade - 1 + (i + 1) * stairs.rise;
    const tz0 = stairs.z - i * stairs.run - 4;
    const tz1 = stairs.z - i * stairs.run;
    g.clearBox(stairs.x + 2, ty + 1, tz0, stairs.x + stairs.width - 3, ty + 35, tz1);
  }
  g.clearBox(mid - 14, 40, d - 6, mid + 14, 80, d + 8);

  const secondFloorM = +((floor - grade + 1) * BLD_VS).toFixed(4);
  const secondClearM = +((plate - floor + 1) * BLD_VS).toFixed(4);
  const interiorMeta = {
    floors: [0, secondFloorM],
    rooms: [
      { id: 'moonwell_brocade_sanctum', floor: 0, bounds: [a + 5, 40, c + 5, b - 5, floor - 3, d - 5] },
      { id: 'starlight_loom_gallery', floor: 1, bounds: [a + 5, floor + 1, c + 5, b - 5, plate - 2, d - 5] },
    ],
    stairwell: stairs,
    furnitureZones: [
      { floor: 0, x: wx, z: wz },
      { floor: 1, x: wx, z: wz },
    ],
    doorClearanceMeters: { width: +(29 * BLD_VS).toFixed(4), height: +(40 * BLD_VS).toFixed(4) },
    doorBaseY: 0,
    storyHeightsMeters: [secondFloorM, secondClearM],
    plan: { a, b, c, d, mid, grade, plate },
    footprintMeters: [+((b - a - 9) * BLD_VS).toFixed(4), +((d - c - 9) * BLD_VS).toFixed(4)],
  };

  return finalizeEmeraldBuildingHandle(id, g, ctx, { interiorMeta });
}

/**
 * 2. c3_eb_bld_canopy_herb_tea_house (苍林藤拱星露茶叙轩, 232 x 172 x 186)
 * ID contains `house` -> Standard two-story enterable `house()` with mossy verdigris hipped-gable roof,
 * 1F herb-brewing counter & steaming jade kettle hearth, heartwood staircase to 2F canopy tea lounge,
 * and wide East vine-blossom pergola tea terrace (`>12%` size & vertex separation from Pavilion #1).
 */
function buildCanopyHerbTeaHouseV3(id, ctx) {
  const W = 232;
  const H = 172;
  const D = 186;
  const a = 20;
  const b = 176; // inner 147 * 0.06 = 8.82m >= 7.5m
  const c = 18;
  const d = 136; // inner 109 * 0.06 = 6.54m >= 6.0m
  const mid = Math.floor((a + b) / 2); // 98
  const grade = 40;
  const treads = 17;
  const floor = grade - 1 + treads * 3; // 90
  const plate = 138; // (138 - 90 - 1) * 0.06 = 2.82m >= 2.6m

  const g = grid(W, H, D, BLD_VS);
  const teaStone = dressedMasonry(0xd6e2dc, 0xebf2ee);
  const mossQuoin = ashlarCourse(0x889e93);
  const heartwood = heartwoodTimber(0x5c3e26);
  const teaPlank = heartwoodTimber(0x8a623f);
  const mossyRoof = leafScaleRoof(0x216e5a, 0x35967a);
  const canopyLeaf = paint('thatch', 0x3d8c62);
  const orchidVine = paint('silk', 0xd8b4fe);
  const dewJade = paint('glaze', 0x6ee7b7);
  const bronze = chasedSilver(0xb88a44);

  // 1. Submerged -2.40m mossy fluorite & living-bough terrace plinth + ground slab at y = 39
  sculptEmeraldRootFoundation(g, {
    x0: 6,
    x1: W - 4,
    z0: 6,
    z1: D - 4,
    topY: 39,
    stoneLo: 0x6d8278,
    stoneHi: 0x8ba397,
    mossHex: 0x40916c,
    rootHex: 0x523722,
  });
  g.box(a, 36, c, b + 46, 39, d + 36, teaPlank);

  // 2. 5-cell thick exterior walls with curved heartwood half-timbering
  g.box(a, 40, c, b, plate + 1, d, teaStone);
  g.clearBox(a + 5, 40, c + 5, b - 5, plate + 1, d - 5);

  for (const qx of [a, b - 4]) {
    for (const qz of [c, d - 4]) {
      g.box(qx - 1, 40, qz - 1, qx + 5, plate - 3, qz + 5, heartwood);
    }
  }
  for (const yBand of [floor - 1, floor + 2, plate - 4]) {
    g.box(a - 2, yBand, c - 2, b + 2, yBand + 2, c + 1, heartwood);
    g.box(a - 2, yBand, d - 1, b + 2, yBand + 2, d + 2, heartwood);
  }

  // 3. Upper 2F floor slab (y = 88..90) + ceiling beams + 17-tread tea-house staircase
  g.box(a + 3, floor - 2, c + 3, b - 3, floor, d - 3, teaPlank);
  for (let z = c + 12; z <= d - 12; z += 12) {
    g.box(a + 4, floor - 4, z, b - 4, floor - 3, z + 2, heartwood);
  }
  const stairs = { x: a + 7, z: d - 12, width: 20, treads, rise: 3, run: 5 };
  const wellZ0 = stairs.z - (stairs.treads - 1) * stairs.run - 4;
  g.clearBox(stairs.x, floor - 2, wellZ0, stairs.x + stairs.width - 1, floor + 1, stairs.z + 1);
  g.box(stairs.x + stairs.width, floor + 1, wellZ0, stairs.x + stairs.width + 1, floor + 13, stairs.z, heartwood);

  for (let i = 0; i < stairs.treads; i += 1) {
    const ty = grade - 1 + (i + 1) * stairs.rise;
    const tz0 = stairs.z - i * stairs.run - 4;
    const tz1 = stairs.z - i * stairs.run;
    g.box(stairs.x, Math.max(40, ty - 5), tz0, stairs.x + stairs.width - 1, ty, tz1, teaPlank);
    g.box(stairs.x, 40, tz0, stairs.x + 1, Math.min(plate - 8, ty + 12), tz1, heartwood);
    g.box(stairs.x + stairs.width - 2, 40, tz0, stairs.x + stairs.width - 1, Math.min(plate - 8, ty + 12), tz1, heartwood);
  }

  // 4. Recessed herb-lattice windows on front, rear & west walls
  for (const s of [-1, 1]) {
    windowBay(g, mid + s * 46, 56, d, heartwood, 0x3b8c66, 1);
    windowBay(g, mid + s * 42, floor + 14, d, heartwood, 0x3b8c66, 1);
    windowBay(g, mid + s * 42, 56, c, heartwood, 0x3b8c66, -1);
    windowBay(g, mid + s * 42, floor + 14, c, heartwood, 0x3b8c66, -1);
  }

  // 5. Front vine-arch tea veranda & unobstructed 1.74m x 2.40m portal (mid-14..mid+14, y=40..80)
  g.clearBox(mid - 14, 40, d - 6, mid + 14, 80, d + 10);
  for (const px of [a + 8, mid - 22, mid + 22, b - 8]) {
    g.box(px - 2, 40, d + 28, px + 2, 86, d + 32, heartwood);
  }
  g.box(a + 4, 85, d + 1, b + 4, 89, d + 34, canopyLeaf);
  g.box(a + 8, 89, d + 28, b, 91, d + 33, orchidVine);
  // Hanging jade-teapot tea-house signboard
  g.box(mid + 24, 78, d + 33, mid + 26, 80, d + 44, heartwood);
  g.ellipsoid(mid + 25, 72, d + 40, 2.5, 4.5, 4.5, dewJade, MAT_GLOW);

  // 6. Mossy verdigris hipped-gable curved roof (`hip: true, kick: 4`) + aromatic tea-hearth stone chimney
  lockRoof(g, {
    x0: a,
    x1: b,
    z0: c,
    z1: d,
    plate,
    rise: 30,
    hip: true,
    kick: 4,
    sag: 1,
    cover: mossyRoof,
    wall: teaStone,
    over: 6,
  });
  g.box(a + 14, 40, c + 6, a + 26, 170, c + 16, mossQuoin);
  g.box(a + 12, 167, c + 4, a + 28, 170, c + 18, heartwood);

  // 7. East (+X) L-Wing Two-Tiered Open Vine-Trellis Herb Drying & Canopy Tea Pavilion (x = b + 1..224)
  for (const px of [b + 18, b + 42]) {
    for (const pz of [c + 12, c + 56, d - 4, d + 26]) {
      g.box(px - 2, 40, pz - 2, px + 2, 88, pz + 2, heartwood);
    }
  }
  g.box(b + 1, 88, c + 8, 224, 91, d + 28, teaPlank);
  // 2F open-air canopy viewing tea balustrade & living blossom pergola roof (y = 92..134)
  g.box(b + 1, 92, c + 8, 224, 102, c + 10, heartwood);
  g.box(b + 1, 92, d + 26, 224, 102, d + 28, heartwood);
  g.box(222, 92, c + 8, 224, 102, d + 28, heartwood);
  for (const px of [b + 20, b + 42]) {
    g.box(px - 2, 92, c + 10, px + 2, 130, c + 14, heartwood);
    g.box(px - 2, 92, d + 22, px + 2, 130, d + 26, heartwood);
  }
  g.box(b + 1, 130, c + 6, 226, 134, d + 30, canopyLeaf);
  // Outdoor heartwood low tea tables & glowing dew-tea lanterns on 1F & 2F East terrace
  for (const fy of [40, 92]) {
    g.box(b + 16, fy, c + 34, b + 34, fy + 10, c + 52, heartwood);
    g.box(b + 14, fy + 10, c + 32, b + 36, fy + 12, c + 54, teaPlank);
    g.box(b + 23, fy + 13, c + 41, b + 27, fy + 17, c + 45, dewJade, MAT_GLOW);
  }

  // 8. Interior 1F Herb-Brewing Bar Counter & Tea Hearth + 2F Canopy Tasting Parlor Tables
  const tx = mid + 28;
  const tz = c + 46;
  // 1F long L-shaped herb-tea brewing bar counter & copper kettle
  g.box(tx - 16, 40, tz - 10, tx + 16, 54, tz + 6, heartwood);
  g.box(tx - 18, 54, tz - 12, tx + 18, 56, tz + 8, teaPlank);
  lathe(g, tx - 6, tz - 2, [[57, 4], [61, 5], [64, 2]], bronze, MAT_METAL);
  g.box(tx + 6, 57, tz - 3, tx + 10, 62, tz + 1, dewJade, MAT_GLOW);
  // 1F rear tea hearth
  g.box(mid - 14, 40, c + 5, mid + 10, 68, c + 14, mossQuoin);
  g.box(mid - 7, 42, c + 8, mid + 3, 50, c + 13, 0xff9e3d, MAT_GLOW);

  // 2F canopy tea tasting table & floor cushions
  g.box(tx - 14, floor + 1, tz - 8, tx + 14, floor + 11, tz + 8, heartwood);
  g.box(tx - 16, floor + 11, tz - 10, tx + 16, floor + 13, tz + 10, teaPlank);
  g.box(tx - 2, floor + 14, tz - 2, tx + 2, floor + 19, tz + 2, dewJade, MAT_GLOW);
  for (const czOff of [-16, 16]) {
    g.box(tx - 8, floor + 1, tz + czOff - 4, tx + 8, floor + 4, tz + czOff + 4, orchidVine);
  }

  // Re-enforce staircase headroom & front doorway clearance
  for (let i = 0; i < stairs.treads; i += 1) {
    const ty = grade - 1 + (i + 1) * stairs.rise;
    const tz0 = stairs.z - i * stairs.run - 4;
    const tz1 = stairs.z - i * stairs.run;
    g.clearBox(stairs.x + 2, ty + 1, tz0, stairs.x + stairs.width - 3, ty + 35, tz1);
  }
  g.clearBox(mid - 14, 40, d - 6, mid + 14, 80, d + 10);

  const secondFloorM = +((floor - grade + 1) * BLD_VS).toFixed(4);
  const secondClearM = +((plate - floor + 1) * BLD_VS).toFixed(4);
  const interiorMeta = {
    floors: [0, secondFloorM],
    rooms: [
      { id: 'herb_tea_brewing_hall', floor: 0, bounds: [a + 5, 40, c + 5, b - 5, floor - 3, d - 5] },
      { id: 'canopy_tasting_loft', floor: 1, bounds: [a + 5, floor + 1, c + 5, b - 5, plate - 2, d - 5] },
    ],
    stairwell: stairs,
    furnitureZones: [
      { floor: 0, x: tx, z: tz },
      { floor: 1, x: tx, z: tz },
    ],
    doorClearanceMeters: { width: +(29 * BLD_VS).toFixed(4), height: +(40 * BLD_VS).toFixed(4) },
    doorBaseY: 0,
    storyHeightsMeters: [secondFloorM, secondClearM],
    plan: { a, b, c, d, mid, grade, plate },
    footprintMeters: [+((b - a - 9) * BLD_VS).toFixed(4), +((d - c - 9) * BLD_VS).toFixed(4)],
  };

  return finalizeEmeraldBuildingHandle(id, g, ctx, { interiorMeta });
}

/* ============================================================================
 * GROUP B: 3 FOREST BANQUET DISHES & MOTHER-BOUGH SEED LANTERN (`rule.index === 1`)
 * ========================================================================== */

/**
 * 3. c3_eb_dish_chanterelle_blossom_clear_broth (白玉荷叶碗鲜菌百花凝露羹)
 * Single-draw-call (`1 DC`) footed white-jade scalloped lotus bowl on carved emerald lotus-leaf tray,
 * clear golden-emerald dew broth, 4 sculpted gilled chanterelles, floating moon-orchids & jade soup spoon.
 */
function buildChanterelleBlossomBrothV3(id, ctx) {
  const g = grid(70, 30, 58, 0.0056);
  const leafTray = paint('glaze', 0x1e5c42);
  const leafVein = paint('silk', 0x3b966b);
  const woodBase = paint('timber', 0x543822);
  const whiteJade = paint('plaster', 0xf0f5f7);
  const jadeShadow = paint('ashlar', 0xcdd8e2);
  const clearBroth = paint('glaze', 0x59cfa0);
  const brothGold = paint('glaze', 0xd8b454);
  const chanterelleCap = paint('glaze', 0xf29f18);
  const chanterelleGill = paint('silk', 0xfbd374);
  const orchidPetal = paint('silk', 0xc688fc);
  const orchidCore = paint('glaze', 0xfbe8ff);

  const cx = 33;
  const cz = 29;

  // Carved bentwood & emerald lotus-leaf tray (y = 0..4)
  for (let z = 5; z <= 53; z += 1) {
    for (let x = 4; x <= 64; x += 1) {
      const nx = (x - 34) / 29;
      const nz = (z - cz) / 23;
      const ang = Math.atan2(nz, nx);
      const lobe = 1 + 0.05 * Math.cos(ang * 7);
      const d = Math.sqrt(nx * nx + nz * nz) / lobe;
      if (d > 1.0) continue;
      const rim = d > 0.88 ? 1 : 0;
      const isVein = Math.abs(Math.sin(ang * 6)) < 0.08 && d < 0.88;
      g.set(x, 0, z, woodBase(x, 0, z));
      g.set(x, 1 + rim, z, (isVein ? leafVein : leafTray)(x, 1 + rim, z));
    }
  }

  // Footed translucent white-jade 8-petal lotus soup bowl (y = 2..19)
  lathe(g, cx, cz, [[2, 10.5], [5, 8.5], [8, 14.5], [13, 18.5]], jadeShadow);
  for (let y = 8; y <= 19; y += 1) {
    const t = (y - 8) / 11;
    const baseR = 13.5 + t * 6.8;
    for (let deg = 0; deg < 360; deg += 2) {
      const rad = (deg * Math.PI) / 180;
      const petalLift = Math.round(Math.abs(Math.sin(rad * 4)) * 2.4);
      if (y > 17 + petalLift) continue;
      for (let w = 0; w <= 1.8; w += 0.8) {
        const px = clampIdx(cx + Math.cos(rad) * (baseR + w), 3, 66);
        const pz = clampIdx(cz + Math.sin(rad) * (baseR + w), 3, 54);
        const col = y >= 16 + petalLift ? whiteJade : (deg % 45 < 6 ? jadeShadow : whiteJade);
        g.set(px, y, pz, col(px, y, pz));
      }
    }
  }

  // Shimmering clear golden-emerald dew broth pool filling the bowl interior (y = 8..15)
  for (let y = 8; y <= 15; y += 1) {
    const rMax = 12.8 + ((y - 8) / 7) * 5.2;
    for (let dz = -19; dz <= 19; dz += 1) {
      for (let dx = -19; dx <= 19; dx += 1) {
        const d = Math.hypot(dx, dz);
        if (d > rMax) continue;
        const ripple = Math.abs(d - 8.5) < 0.9 || Math.abs(d - 13.5) < 0.8;
        g.set(cx + dx, y, cz + dz, (y === 15 && ripple ? brothGold : clearBroth)(cx + dx, y, cz + dz));
      }
    }
  }

  // 4 Sculpted trumpet-shaped golden chanterelle mushrooms floating in broth (y = 14..21)
  for (const [mx, mz, mr] of [
    [cx - 6, cz - 4, 4.4],
    [cx + 5, cz + 4, 4.2],
    [cx - 3, cz + 6, 3.4],
    [cx + 6, cz - 5, 3.6],
  ]) {
    lathe(g, mx, mz, [[14, 1.6], [17, 2.2], [19, mr]], chanterelleGill);
    for (let deg = 0; deg < 360; deg += 8) {
      const rad = (deg * Math.PI) / 180;
      const wave = 1 + 0.14 * Math.sin(rad * 5);
      const px = Math.round(mx + Math.cos(rad) * mr * wave);
      const pz = Math.round(mz + Math.sin(rad) * mr * wave);
      g.set(px, 20, pz, chanterelleCap(px, 20, pz));
    }
    g.ellipsoid(mx, 19, mz, mr * 0.78, 1.1, mr * 0.78, chanterelleCap);
  }

  // 3 Floating violet moon-orchid blossoms & tender sprout leaves on broth surface
  for (const [ox, oz] of [
    [cx + 1, cz - 1],
    [cx - 8, cz + 2],
    [cx + 2, cz + 8],
  ]) {
    for (let k = 0; k < 5; k += 1) {
      const a = (k * Math.PI * 2) / 5;
      g.ellipsoid(Math.round(ox + Math.cos(a) * 2.2), 16, Math.round(oz + Math.sin(a) * 2.2), 1.4, 0.9, 1.4, orchidPetal);
    }
    g.set(ox, 17, oz, orchidCore(ox, 17, oz));
  }

  // Carved white-jade soup spoon resting on a wooden leaf spoon-rest on the right tray side (+X)
  g.box(55, 2, 24, 60, 4, 34, woodBase);
  g.ellipsoid(57, 5, 33, 3.2, 1.4, 4.8, whiteJade);
  strand(g, [[57, 5, 29], [57, 7, 20], [57, 9, 13]], whiteJade, 1.3, MAT_SOLID);

  return finalizeGroundedHandle(id, g, ctx);
}

/**
 * 4. c3_eb_dish_honeyed_pinecone_berry_tart (曲木叶盘松子蓝莓花蜜挞)
 * Single-draw-call (`1 DC`) carved bentwood & emerald-glazed leaf platter, 20-flute golden butter
 * shortcrust tart shell, glossy wild blueberry compote, drizzled amber honey lattice, roasted pine nuts & caramelized pinecone.
 */
function buildHoneyedPineconeBerryTartV3(id, ctx) {
  const g = grid(70, 28, 56, 0.0056);
  const heartwood = paint('timber', 0x5c3d26);
  const emeraldGlaze = paint('glaze', 0x287858);
  const silverRim = paint('plaster', 0xdce4ec);
  const crustGold = paint('thatch', 0xd67a15);
  const crustToasted = paint('timber', 0xa8550c);
  const berryCompote = paint('glaze', 0x2e297a);
  const plumpBerry = paint('glaze', 0x4338ca);
  const blossomHoney = paint('glaze', 0xf5a614);
  const pineNut = paint('plaster', 0xfdf0c4);
  const mintLeaf = paint('silk', 0x34d399);

  const cx = 35;
  const cz = 28;

  // Tapered leaf-shaped bentwood & emerald-glazed platter with sculpted petiole stem handle (-X)
  for (let z = 5; z <= 51; z += 1) {
    for (let x = 7; x <= 64; x += 1) {
      const u = (x - 7) / 57;
      const leafHalfZ = Math.sin(Math.pow(u, 0.82) * Math.PI) * 22.0;
      const dz = Math.abs(z - cz);
      if (dz > leafHalfZ) continue;
      const edgeDist = leafHalfZ - dz;
      const lift = edgeDist < 3.0 ? 1 : 0;
      g.set(x, 0, z, heartwood(x, 0, z));
      const topCol = edgeDist < 1.6 ? silverRim : edgeDist < 4.2 ? emeraldGlaze : heartwood;
      g.set(x, 1 + lift, z, topCol(x, 1 + lift, z));
    }
  }
  // Curved stem handle on left (-X)
  strand(g, [[8, 2, cz], [4, 3, cz + 1], [3, 4, cz + 2]], heartwood, 1.6, MAT_SOLID);

  // 20-flute golden-baked shortcrust tart shell (y = 2..12)
  for (let y = 2; y <= 12; y += 1) {
    const t = (y - 2) / 10;
    const baseR = 14.5 + t * 3.8;
    for (let dz = -21; dz <= 21; dz += 1) {
      for (let dx = -21; dx <= 21; dx += 1) {
        const ang = Math.atan2(dz, dx);
        const flute = Math.cos(ang * 20) * (0.4 + t * 0.9);
        const rOuter = baseR + flute;
        const d = Math.hypot(dx, dz);
        if (d > rOuter) continue;
        if (y >= 5 && d < rOuter - 2.6) continue;
        const col = y >= 11 || Math.cos(ang * 20) > 0.5 ? crustToasted : crustGold;
        g.set(cx + dx, y, cz + dz, col(cx + dx, y, cz + dz));
      }
    }
  }

  // Wild blueberry compote filling (y = 5..11) + drizzled amber blossom-honey lattice
  for (let y = 5; y <= 11; y += 1) {
    for (let dz = -16; dz <= 16; dz += 1) {
      for (let dx = -16; dx <= 16; dx += 1) {
        if (Math.hypot(dx, dz) > 15.6) continue;
        const isHoneyLattice = y === 11 && ((dx + dz + 40) % 7 === 0 || (dx - dz + 40) % 7 === 0);
        g.set(cx + dx, y, cz + dz, (isHoneyLattice ? blossomHoney : berryCompote)(cx + dx, y, cz + dz));
      }
    }
  }

  // Plump whole glazed wild blueberries & cream-white roasted pine nuts arranged in concentric wreath
  for (let k = 0; k < 10; k += 1) {
    const a = (k * Math.PI * 2) / 10;
    const bx = Math.round(cx + Math.cos(a) * 10.5);
    const bz = Math.round(cz + Math.sin(a) * 10.5);
    g.ellipsoid(bx, 12.5, bz, 2.0, 1.8, 2.0, plumpBerry);
    const px = Math.round(cx + Math.cos(a + 0.31) * 6.5);
    const pz = Math.round(cz + Math.sin(a + 0.31) * 6.5);
    g.ellipsoid(px, 12.5, pz, 1.4, 1.2, 2.1, pineNut);
  }

  // Honey-glazed miniature pinecone centerpiece & fresh emerald mint leaves crowning tart center (y = 12..21)
  lathe(g, cx, cz, [[11, 3.8], [14, 4.4], [17, 3.2], [20, 1.4]], crustToasted);
  for (let sy = 12; sy <= 19; sy += 2) {
    for (let k = 0; k < 6; k += 1) {
      const a = (k * Math.PI) / 3 + sy * 0.4;
      const r = 4.2 - (sy - 12) * 0.35;
      g.set(Math.round(cx + Math.cos(a) * r), sy, Math.round(cz + Math.sin(a) * r), blossomHoney(cx, sy, cz));
    }
  }
  for (const s of [-1, 1]) {
    strand(g, [[cx, 12, cz], [cx + s * 4, 14, cz + s * 2], [cx + s * 6, 13, cz + s * 3]], mintLeaf, 1.2, MAT_SOLID);
  }

  return finalizeGroundedHandle(id, g, ctx);
}

/**
 * 5. c3_eb_relic_ancient_bough_seed_lantern (母树初生微光种核提灯)
 * S-rank sacred relic lantern: intertwined living heartwood roots & hammered veinsilver base,
 * 6 spiraled vine-and-silver cage ribs cradling the glowing emerald-gold Mother-Bough Firstseed,
 * tiered verdigris leaf-scale pagoda canopy & arched silver bail handle (`max ~ 0.54m`).
 */
function buildAncientBoughSeedLanternV3(id, ctx) {
  const g = grid(60, 90, 58, 0.0060);
  const heartwood = paint('timber', 0x563a24);
  const livingVine = paint('thatch', 0x2f7552);
  const sproutLeaf = paint('silk', 0x52b788);
  const verdigris = paint('tile', 0x238274);
  const orchidBud = paint('silk', 0xc688fc);
  const veinsilver = paint('metal', 0xd4e0ee);
  const seedEmerald = paint('glaze', 0x34f5a6);
  const seedSunCore = paint('glaze', 0xfff08a);

  const cx = 30;
  const cz = 29;

  // Intertwined living heartwood root & hammered veinsilver octagonal base (y = 0..16)
  lathe(g, cx, cz, [[0, 16], [3, 18], [6, 15], [11, 12], [15, 14]], heartwood);
  lathe(g, cx, cz, [[3, 18.4], [4, 18.4]], veinsilver, MAT_METAL);
  lathe(g, cx, cz, [[13, 14.4], [15, 14.4]], veinsilver, MAT_METAL);
  for (let k = 0; k < 6; k += 1) {
    const a = (k * Math.PI) / 3;
    strand(
      g,
      [
        [Math.round(cx + Math.cos(a) * 11), 13, Math.round(cz + Math.sin(a) * 11)],
        [Math.round(cx + Math.cos(a + 0.25) * 16), 5, Math.round(cz + Math.sin(a + 0.25) * 16)],
        [Math.round(cx + Math.cos(a + 0.4) * 20), 1, Math.round(cz + Math.sin(a + 0.4) * 20)],
      ],
      heartwood,
      2.1,
      MAT_SOLID
    );
  }

  // Rooted emerald leaf calyx stem rising inside cage (y = 15..29) solidly supporting the glowing Firstseed!
  lathe(g, cx, cz, [[15, 6.5], [20, 4.0], [26, 7.5]], livingVine);
  for (let k = 0; k < 6; k += 1) {
    const a = (k * Math.PI) / 3 + 0.2;
    strand(
      g,
      [
        [cx, 22, cz],
        [Math.round(cx + Math.cos(a) * 8), 27, Math.round(cz + Math.sin(a) * 8)],
        [Math.round(cx + Math.cos(a) * 9), 31, Math.round(cz + Math.sin(a) * 9)],
      ],
      sproutLeaf,
      1.5,
      MAT_SOLID
    );
  }

  // Radiant Mother-Bough Firstseed floating directly atop calyx cradle (y = 26..50, 100% 6-connected!)
  for (let y = 26; y <= 50; y += 1) {
    const t = (y - 26) / 24;
    const r = Math.sin(Math.pow(t, 0.82) * Math.PI) * 8.2;
    if (r < 0.8) continue;
    g.ellipsoid(
      cx,
      y,
      cz,
      r,
      0.9,
      r,
      (x, py, z) => (Math.hypot(x - cx, z - cz) < r * 0.55 || py >= 38 ? seedSunCore(x, py, z) : seedEmerald(x, py, z)),
      MAT_GLOW
    );
  }

  // 6 Spiraling living-heartwood & veinsilver vine cage ribs enclosing the seed (y = 14..58)
  for (let k = 0; k < 6; k += 1) {
    const baseA = (k * Math.PI) / 3;
    const pts = [];
    for (let s = 0; s <= 12; s += 1) {
      const u = s / 12;
      const a = baseA + u * 0.55 * (k % 2 === 0 ? 1 : -1);
      const rad = 13.5 + Math.sin(u * Math.PI) * 4.8;
      pts.push([
        Math.round(cx + Math.cos(a) * rad),
        14 + Math.round(u * 44),
        Math.round(cz + Math.sin(a) * rad),
      ]);
    }
    const isSilverRib = k % 2 === 0;
    strand(g, pts, isSilverRib ? veinsilver : heartwood, 1.6, isSilverRib ? MAT_METAL : MAT_SOLID);
    // Blooming orchid bud mid-rib
    const midPt = pts[6];
    g.ellipsoid(midPt[0], midPt[1], midPt[2], 2.0, 2.0, 2.0, k % 2 === 0 ? orchidBud : sproutLeaf);
  }

  // Tiered mossy verdigris leaf-scale pagoda lantern crown (y = 57..73) & arched veinsilver bail handle (y = 71..86)
  lathe(g, cx, cz, [[57, 15], [59, 19.5], [62, 13], [65, 15.5], [69, 8], [73, 3.5]], verdigris);
  lathe(g, cx, cz, [[58, 19.8], [59, 19.8]], veinsilver, MAT_METAL);
  lathe(g, cx, cz, [[72, 4.0], [75, 2.2]], orchidBud);

  const handlePts = [];
  for (let k = 0; k <= 14; k += 1) {
    const ang = (k / 14) * Math.PI;
    handlePts.push([
      Math.round(cx + Math.cos(ang) * 12),
      64 + Math.round(Math.sin(ang) * 21),
      cz,
    ]);
  }
  strand(g, handlePts, veinsilver, 1.6, MAT_METAL);

  return finalizeGroundedHandle(id, g, ctx);
}

/* ============================================================================
 * GROUP C: 2 EMERALD BOUGH INTERIOR FURNISHINGS (`rule.index === 2`, >= 32x28x32)
 * ========================================================================== */

/**
 * 6. c3_eb_furn_vine_inlaid_silk_display_rack (藤蔓银丝曲木锦缎展示架)
 * Carved bentwood & veinsilver vine-inlaid multi-bay silk brocade & scroll display rack (`vs = 0.016m`, `max ~ 1.84m`).
 */
function buildVineInlaidSilkDisplayRackV3(id, ctx) {
  const g = grid(94, 118, 46, 0.016);
  const heartwood = paint('timber', 0x583c26);
  const darkHeartwood = paint('timber', 0x3b2617);
  const warmShelf = paint('timber', 0x7c583a);
  const vineLeaf = paint('thatch', 0x35825b);
  const orchidBloom = paint('silk', 0xc98bfa);
  const emeraldSilk = paint('silk', 0x269282);
  const silverBrocade = paint('silk', 0xdde6e2);
  const violetSilk = paint('silk', 0x7e28c8);
  const moonGauze = paint('silk', 0xe8d5ff);
  const veinsilver = paint('metal', 0xd2deec);

  // Carved bentwood sleigh feet spanning Z = 4..41 (`Z span >= 38 >> 32`!) + slatted lower storage shelf (y = 0..16)
  for (const fx of [10, 83]) {
    stampBevelPlinth(g, fx - 4, 0, 4, fx + 4, 5, 41, 2, darkHeartwood);
    strand(g, [[fx, 5, 6], [fx, 14, 16], [fx, 16, 23]], heartwood, 2.6, MAT_SOLID);
    strand(g, [[fx, 5, 39], [fx, 14, 29], [fx, 16, 23]], heartwood, 2.6, MAT_SOLID);
    // Upright bentwood main pillars (y = 12..102) with helical climbing vine & silver inlay
    g.box(fx - 2, 12, 20, fx + 2, 102, 25, heartwood);
    const vinePts = [];
    for (let k = 0; k <= 16; k += 1) {
      const u = k / 16;
      const a = u * Math.PI * 3.2;
      vinePts.push([
        Math.round(fx + Math.cos(a) * 3.4),
        16 + Math.round(u * 82),
        Math.round(22.5 + Math.sin(a) * 3.4),
      ]);
    }
    strand(g, vinePts, vineLeaf, 1.3, MAT_SOLID);
  }

  // Lower slatted heartwood bolt-storage deck (y = 11..14, z = 11..34) + rolled silk fabric bolts
  g.box(10, 12, 11, 83, 14, 14, darkHeartwood);
  g.box(10, 12, 31, 83, 14, 34, darkHeartwood);
  for (let sx = 14; sx <= 79; sx += 5) {
    g.box(sx, 13, 12, sx + 2, 14, 33, warmShelf);
  }
  // Rolled silk fabric bolts resting on lower shelf
  for (const [bx, col] of [
    [24, emeraldSilk],
    [34, silverBrocade],
    [58, violetSilk],
    [68, moonGauze],
  ]) {
    for (let z = 14; z <= 31; z += 1) {
      g.ellipsoid(bx, 18, z, 3.6, 3.4, 0.9, z === 14 || z === 31 ? veinsilver : col, z === 14 || z === 31 ? MAT_METAL : MAT_SOLID);
    }
  }

  // Center lattice divider upright & mid curio shelf (`x = 46..47`)
  g.box(45, 14, 21, 48, 98, 24, heartwood);

  // Arched living-bough & moonlight-orchid floral crown pediment (y = 98..114)
  for (let x = 8; x <= 85; x += 1) {
    const u = (x - 46.5) / 38.5;
    const archY = Math.round((1 - u * u) * 11);
    g.box(x, 99 + archY, 20, x, 103 + archY, 25, heartwood);
    if (Math.abs(x - 46) <= 14 && x % 4 === 0) {
      g.ellipsoid(x, 105 + archY, 22.5, 2.2, 2.2, 2.4, orchidBloom);
    }
  }
  g.ellipsoid(46, 114, 22.5, 4.5, 2.8, 3.0, veinsilver, MAT_METAL);

  // Twin veinsilver hanging rods (front rod z = 26 at y = 92, rear rod z = 19 at y = 95)
  g.box(11, 91, 25, 82, 93, 27, veinsilver, MAT_METAL);
  g.box(11, 94, 18, 82, 96, 20, veinsilver, MAT_METAL);

  // 4 Rich multi-fold draped silk brocade & moon-gauze panels hung across the front & rear silver rods (`0 DRAPE_GAP`)
  const silkPanels = [
    { x0: 16, x1: 29, yTop: 92, yBot: 26, zBase: 26, main: emeraldSilk, border: silverBrocade, back: [0, 0, -1] },
    { x0: 31, x1: 42, yTop: 95, yBot: 29, zBase: 19, main: silverBrocade, border: emeraldSilk, back: [0, 0, 1] },
    { x0: 51, x1: 63, yTop: 92, yBot: 28, zBase: 26, main: violetSilk, border: moonGauze, back: [0, 0, -1] },
    { x0: 65, x1: 78, yTop: 95, yBot: 25, zBase: 19, main: moonGauze, border: orchidBloom, back: [0, 0, 1] },
  ];

  for (const sp of silkPanels) {
    const uSteps = (sp.x1 - sp.x0) * 2;
    const vSteps = sp.yTop - sp.yBot;
    drape(
      g,
      uSteps,
      vSteps,
      (iu, iv) => {
        const u = iu / uSteps;
        const v = iv / vSteps;
        const pleat = Math.cos(u * Math.PI * 4) * (0.4 + v * 1.6);
        return [
          clampIdx(sp.x0 + u * (sp.x1 - sp.x0), 4, 90),
          clampIdx(sp.yTop - iv, 16, 110),
          clampIdx(sp.zBase + pleat, 6, 40),
        ];
      },
      (x, y, z) => (y <= sp.yBot + 4 || x === sp.x0 || x === sp.x1 ? sp.border(x, y, z) : sp.main(x, y, z)),
      MAT_SOLID
    );
    weldLatestDrape(g, uSteps, vSteps, sp.back, sp.border, MAT_SOLID);
  }

  return finalizeGroundedHandle(id, g, ctx);
}

/**
 * 7. c3_eb_furn_moonstone_lotus_hanging_lamp (月白莹石花瓣落地清辉灯)
 * Single-connected overarching curved heartwood & verdigris-bronze standing bough lamp suspending
 * a multi-petal translucent moonstone lotus lantern & glowing dew-crystal core (`vs = 0.015m`, `>= 32x28x32`).
 */
function buildMoonstoneLotusHangingLampV3(id, ctx) {
  const g = grid(52, 106, 58, 0.015);
  const heartwood = paint('timber', 0x563922);
  const darkRoot = paint('timber', 0x3b2516);
  const fluoriteBase = paint('ashlar', 0xd6e0ec);
  const vineLeaf = paint('thatch', 0x38885f);
  const verdigrisBronze = paint('metal', 0x3c8c7e);
  const veinsilver = paint('metal', 0xd6e2f0);
  const moonPetal = paint('plaster', 0xf1f6fb);
  const orchidTip = paint('silk', 0xdcb8ff);
  const dewCore = paint('glaze', 0x88e8ff);

  const cx = 26;

  // Sculpted root-flared fluorite & heartwood floor pedestal spanning X >= 36, Z >= 36 (`y = 0..14`)
  lathe(g, cx, 22, [[0, 18], [3, 17], [7, 13], [12, 9], [16, 7]], fluoriteBase);
  for (let k = 0; k < 5; k += 1) {
    const a = (k * Math.PI * 2) / 5 + 0.3;
    strand(
      g,
      [
        [cx, 12, 22],
        [Math.round(cx + Math.cos(a) * 13), 5, Math.round(22 + Math.sin(a) * 13)],
        [Math.round(cx + Math.cos(a) * 18), 1, Math.round(22 + Math.sin(a) * 18)],
      ],
      darkRoot,
      2.4,
      MAT_SOLID
    );
  }

  // Graceful S-curved living heartwood & verdigris-bronze bough stem sweeping rearward then overarching forward (`y = 14..101`)
  const stemPts = [
    [cx, 13, 22],
    [cx, 30, 14],
    [cx, 52, 11],
    [cx, 74, 15],
    [cx, 92, 25],
    [cx, 100, 36],
    [cx, 97, 42],
  ];
  strand(g, stemPts, heartwood, 3.2, MAT_SOLID);
  // Helical bronze & emerald vine wrapping along the S-curved stem
  const vinePts = [];
  for (let s = 0; s <= 18; s += 1) {
    const u = s / 18;
    const idxF = u * (stemPts.length - 1);
    const i0 = Math.min(stemPts.length - 2, Math.floor(idxF));
    const f = idxF - i0;
    const bx = stemPts[i0][0] + (stemPts[i0 + 1][0] - stemPts[i0][0]) * f;
    const by = stemPts[i0][1] + (stemPts[i0 + 1][1] - stemPts[i0][1]) * f;
    const bz = stemPts[i0][2] + (stemPts[i0 + 1][2] - stemPts[i0][2]) * f;
    const a = u * Math.PI * 4;
    vinePts.push([Math.round(bx + Math.cos(a) * 3.6), Math.round(by), Math.round(bz + Math.sin(a) * 3.6)]);
  }
  strand(g, vinePts, vineLeaf, 1.3, MAT_SOLID);
  lathe(g, cx, 14, [[30, 4.2], [33, 4.2]], verdigrisBronze, MAT_METAL);

  // Veinsilver suspension chain descending from overarching bough tip `(cx, 97, 41)` to lotus calyx `(cx, 82, 41)`
  const lcz = 41;
  g.box(cx - 1, 81, lcz - 1, cx + 1, 97, lcz + 1, veinsilver, MAT_METAL);
  lathe(g, cx, lcz, [[78, 7.5], [81, 4.5], [83, 2.5]], verdigrisBronze, MAT_METAL);

  // Blooming 8-petal translucent moon-white fluorite lotus shade (`y = 58..79`) + glowing dew-crystal stamen & silk tassel
  for (let k = 0; k < 8; k += 1) {
    const a = (k * Math.PI) / 4;
    const petalPts = [];
    for (let s = 0; s <= 10; s += 1) {
      const v = s / 10;
      const r = 4.5 + Math.sin(v * Math.PI * 0.88) * 8.2;
      petalPts.push([
        Math.round(cx + Math.cos(a) * r),
        78 - Math.round(v * 18),
        Math.round(lcz + Math.sin(a) * r),
      ]);
    }
    strand(g, petalPts, k % 2 === 0 ? moonPetal : orchidTip, 2.2, MAT_SOLID);
  }
  // Radiant dew-crystal core solidly attached below bronze calyx (`y = 60..78`, `0 DISCONNECTED`)
  lathe(g, cx, lcz, [[60, 2.0], [67, 5.5], [74, 5.2], [78, 3.0]], dewCore, MAT_GLOW);
  // Hanging orchid-silk pendant ribbon below crystal (`drape`, y = 46..61)
  drape(
    g,
    4,
    15,
    (iu, iv) => [cx - 2 + iu, 61 - iv, lcz + Math.round(Math.sin((iv / 15) * Math.PI) * 1.2)],
    (x, y, z) => (y <= 48 ? veinsilver(x, y, z) : orchidTip(x, y, z)),
    MAT_SOLID
  );
  weldLatestDrape(g, 4, 15, [0, 0, -1], moonPetal, MAT_SOLID);

  return finalizeGroundedHandle(id, g, ctx);
}

/* ============================================================================
 * GROUP D: 1 ARTICULATED AVIAN WOODLAND WARBLER (`rule.index === 3`, `avian`)
 * ========================================================================== */

function sealAvianJoint(g, ax, ay, az, matFn) {
  for (let dx = -1; dx <= 1; dx += 1) {
    for (let dy = -1; dy <= 1; dy += 1) {
      for (let dz = -1; dz <= 1; dz += 1) {
        if (Math.abs(dx) + Math.abs(dy) + Math.abs(dz) <= 1 && !g.isSolid(ax + dx, ay + dy, az + dz)) {
          g.set(ax + dx, ay + dy, az + dz, matFn(ax + dx, ay + dy, az + dz));
        }
      }
    }
  }
}

/**
 * 8. c3_eb_fauna_silver_crest_songbird (银冠林莺)
 * 16-bone articulated `avian` woodland songbird (`vs = 0.0075m`, special clip `fly`):
 * upright 3-plume silver-white crown crest, moss-emerald dorsal feathers, moon-cream breast,
 * double-jointed verdigris-and-silver outstretched wings, slender slate talons, and forked swallowtail.
 */
function buildSilverCrestSongbirdV3(id, ctx = {}) {
  const vs = 0.0075;
  const { bone, complete } = rig(id, vs, 'avian', ctx);

  const dorsalEmerald = paint('feather', 0x388e68);
  const wingVerdigris = paint('feather', 0x269b8e);
  const wingSilverTip = paint('feather', 0xe2eef8);
  const moonBreast = paint('feather', 0xf1f5f2);
  const warmBelly = paint('feather', 0xf6e6be);
  const silverCrest = paint('feather', 0xf8fbff);
  const orchidSpot = paint('silk', 0xc98bfa);
  const slateTalon = paint('timber', 0x475569);

  bone('root', null, [0, 0, 0]);

  const pelvisOrigin = [0, 14, -3];
  const torsoOrigin = [0, 16, 4];
  const neckOrigin = [0, 20, 10];
  const headOrigin = [0, 24, 13];

  bone('pelvis', 'root', pelvisOrigin, [22, 22, 24], [11, 11, 12], (g, x, y, z) => {
    g.ellipsoid(x, y, z, 5.2, 4.8, 5.8, (u, v, w) => (v < y ? warmBelly(u, v, w) : dorsalEmerald(u, v, w)));
    sealAvianJoint(g, x, y, z, dorsalEmerald);
  });

  bone('torso', 'pelvis', torsoOrigin, [26, 26, 28], [13, 13, 14], (g, x, y, z) => {
    g.ellipsoid(x, y, z, 6.2, 5.8, 7.2, (u, v, w) =>
      w > z + 2 || v < y - 1 ? moonBreast(u, v, w) : dorsalEmerald(u, v, w)
    );
    strand(g, [[x, y, z], [x, y - 2, z - 7]], dorsalEmerald, 4.2);
    sealAvianJoint(g, x, y, z, moonBreast);
  });

  bone('neck_0', 'torso', neckOrigin, [20, 22, 22], [10, 8, 11], (g, x, y, z) => {
    strand(g, [[x, y - 2, z - 3], [x, y, z], [x, y + 4, z + 3]], dorsalEmerald, 3.8);
    g.ellipsoid(x, y + 1, z + 2, 3.8, 3.2, 3.6, moonBreast);
    sealAvianJoint(g, x, y, z, dorsalEmerald);
  });

  bone('head', 'neck_0', headOrigin, [24, 30, 30], [12, 10, 12], (g, x, y, z) => {
    g.ellipsoid(x, y + 1, z + 2, 4.5, 4.2, 4.8, (u, v, w) =>
      v <= y && w >= z + 3 ? moonBreast(u, v, w) : dorsalEmerald(u, v, w)
    );
    // Tapered upper song-beak (+Z)
    strand(g, [[x, y + 1, z + 6], [x, y, z + 12]], slateTalon, 1.5);
    // Obsidian eyes + bright silver-white eye arcs
    for (const s of [-1, 1]) {
      g.ellipsoid(x + s * 4, y + 2, z + 3, 1.2, 1.3, 1.3, 0x18181b);
      g.set(x + s * 4, y + 3, z + 3, 0xffffff);
    }
    // Signature 3-plume swept silver-white feather crown crest (`银羽高冠`)
    strand(g, [[x, y + 4, z + 3], [x, y + 10, z - 1], [x, y + 13, z - 5]], silverCrest, 1.6);
    for (const s of [-1, 1]) {
      strand(g, [[x + s, y + 4, z + 2], [x + s * 2, y + 9, z - 3]], orchidSpot, 1.1);
    }
    sealAvianJoint(g, x, y, z, dorsalEmerald);
  });

  bone('jaw', 'head', [0, headOrigin[1] - 1, headOrigin[2] + 5], [16, 14, 20], [8, 6, 6], (g, x, y, z) => {
    strand(g, [[x, y, z - 1], [x, y, z + 5]], slateTalon, 1.2);
    sealAvianJoint(g, x, y, z, slateTalon);
  });

  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    const inOrigin = [s * 5, torsoOrigin[1] + 2, torsoOrigin[2] + 1];
    const outOrigin = [s * 16, torsoOrigin[1] + 5, torsoOrigin[2] - 1];

    bone(`wing_${side}_inner`, 'torso', inOrigin, [30, 24, 30], [15, 10, 18], (g, x, y, z) => {
      for (let i = 0; i <= 11; i += 1) {
        const t = i / 11;
        const wx = x + s * i;
        const wy = y + Math.round(3 * t);
        const wz = z - Math.round(2 * t);
        const chord = Math.round(8 + t * 3);
        g.box(wx, wy - 1, wz - chord, wx, wy + 1, wz + 1, i % 4 === 0 ? dorsalEmerald : wingVerdigris);
      }
      sealAvianJoint(g, x, y, z, wingVerdigris);
    });

    bone(`wing_${side}_outer`, `wing_${side}_inner`, outOrigin, [32, 24, 32], [16, 10, 20], (g, x, y, z) => {
      for (let i = 0; i <= 12; i += 1) {
        const t = i / 12;
        const wx = x + s * i;
        const wy = y + Math.round(2 * t);
        const wz = z - Math.round(4 * t);
        const chord = Math.max(3, Math.round(11 * (1 - t * 0.62)));
        const mat = i >= 8 ? wingSilverTip : wingVerdigris;
        g.box(wx, wy - 1, wz - chord, wx, wy + 1, wz, mat);
      }
      sealAvianJoint(g, x, y, z, wingVerdigris);
    });

    const lx = s * 3;
    bone(`leg_${side}_upper`, 'pelvis', [lx, 11, -2], [16, 20, 18], [8, 12, 9], (g, x, y, z) => {
      strand(g, [[x, y + 2, z], [x, y - 5, z - 1]], slateTalon, 1.8);
      g.ellipsoid(x, y + 1, z, 2.2, 2.5, 2.2, warmBelly);
      sealAvianJoint(g, x, y, z, slateTalon);
    });

    bone(`leg_${side}_lower`, `leg_${side}_upper`, [lx, 6, -3], [18, 18, 22], [9, 10, 9], (g, x, y, z) => {
      strand(g, [[x, y, z], [x, y - 5, z + 1]], slateTalon, 1.4);
      const fy = y - 5;
      for (const td of [-2, 0, 2]) {
        strand(g, [[x, fy, z + 1], [x + td, fy, z + 6]], slateTalon, 1.0);
      }
      strand(g, [[x, fy, z + 1], [x, fy, z - 3]], slateTalon, 1.0);
      sealAvianJoint(g, x, y, z, slateTalon);
    });
  }

  // Forked emerald-and-silver swallowtail (`tail_0` + `tail_1`)
  const tail0Origin = [0, 15, -8];
  bone('tail_0', 'pelvis', tail0Origin, [24, 20, 26], [12, 10, 18], (g, x, y, z) => {
    for (let i = 0; i <= 9; i += 1) {
      const hw = 3 + Math.floor(i * 0.35);
      const ty = y + Math.floor(i * 0.3);
      g.box(x - hw, ty, z - i, x + hw, ty + 1, z - i, dorsalEmerald);
    }
    sealAvianJoint(g, x, y, z, dorsalEmerald);
  });

  bone('tail_1', 'tail_0', [0, 18, -17], [26, 20, 28], [13, 10, 20], (g, x, y, z) => {
    // Deeply forked twin swallowtail streamers edged in silver-white!
    for (let i = 0; i <= 12; i += 1) {
      const ty = y + Math.floor(i * 0.25);
      if (i <= 2) {
        g.box(x - 4, ty, z - i, x + 4, ty + 1, z - i, wingVerdigris);
      } else {
        for (const s of [-1, 1]) {
          const fx = x + s * (2 + Math.floor(i * 0.35));
          g.box(fx - 1, ty, z - i, fx + 1, ty + 1, z - i, i >= 8 ? wingSilverTip : wingVerdigris);
        }
      }
    }
    sealAvianJoint(g, x, y, z, wingVerdigris);
  });

  return complete();
}

/* ============================================================================
 * GROUP E: 4 EMERALD BOUGH GARMENTS, TWIN LEAFBLADES & PAN FLUTE (`rule.index === 5`)
 * ========================================================================== */

/**
 * 9. c3_eb_garment_silverleaf_evening_mantle (翠环银叶织月披肩长披风)
 * Moon-white to emerald-canopy gradient silk-brocade swallowtail evening mantle on elven tripod stand,
 * 7 organ-pipe pleats, embroidered silver leaf-vein spine, petal shoulder capelet & twin veinsilver leaf clasps.
 */
function buildSilverleafEveningMantleV3(id, ctx) {
  const g = grid(74, 128, 42, 0.0082);
  const heartwood = paint('timber', 0x563922);
  const canopyDeep = paint('silk', 0x1b4d3a);
  const emeraldSatin = paint('silk', 0x2d7a5b);
  const verdigrisGlow = paint('silk', 0x3ea88a);
  const moonSilverSilk = paint('silk', 0xe2ece8);
  const orchidLining = paint('silk', 0xd8c4f8);
  const veinsilver = paint('metal', 0xd6e2f0);

  const cx = 37;
  const cz = 24;

  // Turned heartwood & veinsilver elven atelier tripod stand (y = 0..123)
  for (let k = 0; k < 4; k += 1) {
    const a = (k * Math.PI) / 2 + Math.PI / 4;
    const fx = Math.round(cx + Math.cos(a) * 15);
    const fz = Math.round(cz + Math.sin(a) * 12);
    g.box(fx - 2, 0, fz - 2, fx + 2, 2, fz + 2, veinsilver, MAT_METAL);
    strand(g, [[fx, 2, fz], [Math.round((cx + fx) * 0.5), 7, Math.round((cz + fz) * 0.5)], [cx, 13, cz]], heartwood, 2.0);
  }
  lathe(g, cx, cz, [[0, 5], [5, 4.2], [14, 3.0], [116, 2.3], [121, 3.8], [124, 1.5]], heartwood);
  lathe(g, cx, cz, [[14, 3.6], [16, 3.6]], veinsilver, MAT_METAL);
  lathe(g, cx, cz, [[119, 3.2], [123, 3.8], [125, 1.4]], veinsilver, MAT_METAL);
  for (let dx = -18; dx <= 18; dx += 1) {
    g.ellipsoid(cx + dx, 104 - Math.round((dx * dx) / 90), cz, 2.2, 2.4, 2.8, heartwood);
  }

  // Swallowtail gradient evening mantle (`drape`, y = 13..105): moon-silver hem rising into emerald satin
  const swallowHemFn = (u) => Math.round(Math.max(0, 1 - Math.abs(u) * 2.4) * 11);

  drape(
    g,
    50,
    80,
    (iu, iv) => {
      const u = (iu / 50) * 2 - 1;
      const v = iv / 80;
      const halfW = 17 + 12 * Math.pow(v, 0.86);
      const yHem = 15 + swallowHemFn(u);
      const py = clampIdx(105 - (105 - yHem) * v, 4, 124);
      const wrap = Math.pow(Math.abs(u), 1.6) * 6.0 * (1 - 0.5 * v);
      const pleat = Math.cos(u * Math.PI * 7) * (0.7 + 2.2 * v);
      const pz = clampIdx(cz - 2 + wrap - 10.5 * Math.pow(v, 1.15) + pleat, 3, 38);
      return [clampIdx(cx + u * halfW, 3, 70), py, pz];
    },
    (x, y, z) => {
      const uEst = (x - cx) / 26.5;
      const localHem = 15 + swallowHemFn(uEst);
      const dx = Math.abs(x - cx);
      const onSpine = dx <= 1 || (dx <= 10 && (dx + y) % 11 === 0 && y > 32 && y < 92);
      if (y <= localHem + 4 || Math.abs(uEst) >= 0.90 || onSpine) return moonSilverSilk(x, y, z);
      if (y <= 34) return verdigrisGlow(x, y, z);
      if (y >= 84) return canopyDeep(x, y, z);
      return emeraldSatin(x, y, z);
    },
    MAT_SOLID
  );
  weldLatestDrape(g, 50, 80, [0, 0, 1], orchidLining, MAT_SOLID);

  // Scalloped dark-canopy leaf-petal shoulder capelet (`drape`, y = 80..106) & upturned leaf collar
  drape(
    g,
    42,
    24,
    (iu, iv) => {
      const u = (iu / 42) * 2 - 1;
      const v = iv / 24;
      const petal = Math.round(Math.abs(Math.sin(u * Math.PI * 4)) * 4);
      const halfW = 18 + 5.5 * v;
      const wrap = Math.pow(Math.abs(u), 1.5) * 6.8;
      return [
        clampIdx(cx + u * halfW, 3, 70),
        clampIdx(106 - (24 - petal) * v, 60, 118),
        clampIdx(cz - 3 + wrap - 5.2 * v + Math.cos(u * Math.PI * 8) * 1.3, 3, 38),
      ];
    },
    (x, y, z) => (y <= 84 ? moonSilverSilk(x, y, z) : canopyDeep(x, y, z)),
    MAT_SOLID
  );
  weldLatestDrape(g, 42, 24, [0, 0, 1], emeraldSatin, MAT_SOLID);

  for (let deg = -162; deg <= 162; deg += 4) {
    const distFromFront = Math.abs((((deg - 90 + 540) % 360) - 180));
    if (distFromFront < 25) continue;
    const rad = (deg * Math.PI) / 180;
    for (let h = 0; h <= 9; h += 1) {
      const px = Math.round(cx + Math.cos(rad) * (7.8 + h * 0.24));
      const pz = Math.round(cz + Math.sin(rad) * (6.2 + h * 0.18));
      g.box(px, 106 + h, pz, px + 1, 106 + h, pz + 1, h >= 8 ? moonSilverSilk : emeraldSatin);
    }
  }

  // Twin faceted veinsilver leaf shoulder brooches, glowing dewdrop gems & draped silver chest chain
  for (const sx of [-1, 1]) {
    strand(g, [[cx + sx * 13, 106, cz + 2], [cx + sx * 8, 99, cz + 7]], canopyDeep, 2.0, MAT_SOLID);
    g.ellipsoid(cx + sx * 8, 100, cz + 8, 2.8, 3.4, 1.8, veinsilver, MAT_METAL);
    g.set(cx + sx * 8, 100, cz + 10, 0x86f7d8, MAT_GLOW);
  }
  strand(g, [[cx - 8, 100, cz + 8], [cx, 94, cz + 9], [cx + 8, 100, cz + 8]], veinsilver, 1.0, MAT_METAL);

  return finalizeGroundedHandle(id, g, ctx);
}

/**
 * 10. c3_eb_garment_antler_blossom_diadem (灵鹿花枝秘银额饰冠, `Y >= 58` -> ~74 cells!)
 * Veinsilver spirit-fawn branching antler & blooming moon-orchid diadem with emerald forehead dewdrop
 * and hanging emerald-gemmed silver temple tassel chains on fluorite sanctuary display cushion.
 */
function buildAntlerBlossomDiademV3(id, ctx) {
  const g = grid(62, 78, 48, 0.0052);
  const fluoriteStone = paint('ashlar', 0xd8e2ec);
  const heartwood = paint('timber', 0x563922);
  const violetCushion = paint('silk', 0x6b28a8);
  const orchidPale = paint('silk', 0xf0dcff);
  const blossomPink = paint('silk', 0xf9a8d4);
  const sproutLeaf = paint('silk', 0x52b788);
  const veinsilver = paint('metal', 0xdce6f2);
  const dewEmerald = paint('glaze', 0x34f5a0);

  const cx = 31;
  const cz = 24;

  // Tiered moon-white fluorite & heartwood sanctuary head-pedestal + domed violet-silk cushion (y = 0..40)
  stampBevelPlinth(g, cx - 17, 0, cz - 14, cx + 17, 4, cz + 14, 3, fluoriteStone);
  stampBevelPlinth(g, cx - 13, 4, cz - 11, cx + 13, 7, cz + 11, 2, heartwood);
  lathe(g, cx, cz, [[7, 8], [11, 4.2], [21, 3.6], [26, 8.5], [29, 12.5]], fluoriteStone);
  lathe(g, cx, cz, [[15, 4.6], [17, 4.6]], veinsilver, MAT_METAL);
  for (let y = 29; y <= 41; y += 1) {
    const t = (y - 29) / 12;
    const r = 13.0 * Math.sqrt(Math.max(0.18, 1 - t * t * 0.72));
    g.ellipsoid(cx, y, cz, r, 0.9, r * 0.92, violetCushion);
  }

  // Rear cascading moon-orchid silk nape ribbons (`drape`, y = 10..37)
  for (const side of [-1, 1]) {
    drape(
      g,
      5,
      27,
      (iu, iv) => {
        const v = iv / 27;
        return [
          clampIdx(cx + side * (2 + iu + v * 4), 4, 57),
          clampIdx(37 - iv, 6, 72),
          clampIdx(cz - 12 - Math.sin(v * Math.PI) * 2.5, 4, 43),
        ];
      },
      (x, y, z) => (y <= 13 ? sproutLeaf(x, y, z) : orchidPale(x, y, z)),
      MAT_SOLID
    );
    weldLatestDrape(g, 5, 27, [0, 0, 1], violetCushion, MAT_SOLID);
  }

  // Chased openwork veinsilver vine circlet band resting on cushion (`y = 37..42`) + V-shaped forehead emerald crest
  for (let deg = 0; deg < 360; deg += 3) {
    const rad = (deg * Math.PI) / 180;
    const browDip = Math.sin(rad) > 0.5 ? -Math.round((Math.sin(rad) - 0.5) * 4) : 0;
    const wave = Math.round(Math.sin(rad * 6) * 1.0);
    const px = Math.round(cx + Math.cos(rad) * 13.4);
    const pz = Math.round(cz + Math.sin(rad) * 12.4);
    g.box(px, 38 + browDip + wave, pz, px + 1, 40 + browDip + wave, pz + 1, veinsilver, MAT_METAL);
  }
  // Forehead V-filigree & radiant emerald dewdrop centerpiece (+Z front)
  strand(g, [[cx - 5, 40, cz + 12], [cx, 46, cz + 13], [cx + 5, 40, cz + 12]], veinsilver, 1.4, MAT_METAL);
  g.ellipsoid(cx, 42, cz + 14, 2.4, 3.2, 1.8, dewEmerald, MAT_GLOW);

  // Twin branching silver spirit-fawn antlers (`白银幼鹿枝角`, rising to y = 74!) + blooming pink-white woodland flowers & temple gem tassels
  for (const s of [-1, 1]) {
    // Main antler beam arcing gracefully upward & slightly outward/back
    strand(
      g,
      [
        [cx + s * 11, 40, cz + 5],
        [cx + s * 16, 51, cz + 3],
        [cx + s * 21, 63, cz - 1],
        [cx + s * 23, 74, cz - 4],
      ],
      veinsilver,
      1.6,
      MAT_METAL
    );
    // Forward brow tine
    strand(
      g,
      [
        [cx + s * 15, 49, cz + 3],
        [cx + s * 18, 57, cz + 9],
      ],
      veinsilver,
      1.2,
      MAT_METAL
    );
    // Upper crown fork tine
    strand(
      g,
      [
        [cx + s * 19, 60, cz],
        [cx + s * 16, 70, cz - 3],
      ],
      veinsilver,
      1.2,
      MAT_METAL
    );

    // Blooming pink-white & moon-orchid woodland blossoms nestled along antler forks
    for (const [bx, by, bz, bCol] of [
      [cx + s * 13, 44, cz + 5, blossomPink],
      [cx + s * 17, 54, cz + 4, orchidPale],
      [cx + s * 20, 64, cz - 1, blossomPink],
    ]) {
      for (let p = 0; p < 5; p += 1) {
        const pa = (p * Math.PI * 2) / 5;
        g.ellipsoid(
          Math.round(bx + Math.cos(pa) * 2.0),
          Math.round(by + Math.sin(pa) * 2.0),
          bz + 1,
          1.3,
          1.3,
          1.2,
          bCol
        );
      }
      g.set(bx, by, bz + 2, dewEmerald(bx, by, bz), MAT_GLOW);
    }

    // Hanging silver temple tassel chain with glowing emerald drop (`垂坠绿宝石流苏链`, y = 19..39) welded into plinth cushion
    strand(
      g,
      [
        [cx + s * 13, 39, cz + 3],
        [cx + s * 15, 29, cz + 4],
        [cx + s * 13, 21, cz + 3],
        [cx + s * 11, 28, cz + 2],
      ],
      veinsilver,
      0.9,
      MAT_METAL
    );
    g.ellipsoid(cx + s * 14, 20, cz + 4, 1.6, 2.2, 1.6, dewEmerald, MAT_GLOW);
  }

  return finalizeGroundedHandle(id, g, ctx);
}

/**
 * 11. c3_eb_wep_moonbeam_twin_leafblade (月影叶脉精锻双曲细剑 — 100% single-connected crossed twin sabres!)
 * Matched pair of curved willow-leaf elven sabre-rapiers with glowing moonbeam-cyan leaf-vein fullers
 * and vine-wrapped knuckle-bow hilts, locked in an X-cross inside a carved heartwood & silver-vine dual clasp rack.
 */
function buildMoonbeamTwinLeafbladeV3(id, ctx) {
  const g = grid(76, 138, 30, 0.0075);
  const heartwood = paint('timber', 0x563922);
  const darkWood = paint('timber', 0x3b2516);
  const fluoriteBase = paint('ashlar', 0xd8e2ec);
  const vineWrap = paint('thatch', 0x2f7d58);
  const sproutGuard = paint('silk', 0x45a87a);
  const orchidRibbon = paint('silk', 0xd4a8ff);
  const bladeSilver = paint('metal', 0xe2ecf6);
  const bladeEdge = paint('metal', 0xf8fbff);
  const moonVein = paint('glaze', 0x72e4ff);
  const emeraldGem = paint('glaze', 0x34f5a0);

  const cx = 38;
  const cz = 15;

  // Carved fluorite & living-heartwood elven armory plinth + central silver-vine crossed dual clasp stand (y = 0..64)
  stampBevelPlinth(g, cx - 22, 0, cz - 9, cx + 22, 5, cz + 9, 3, fluoriteBase);
  stampBevelPlinth(g, cx - 17, 5, cz - 7, cx + 17, 9, cz + 7, 2, darkWood);
  // Twin curved heartwood cradle arms rising from plinth to the central silver-vine crossing clasp (y = 9..64)
  for (const s of [-1, 1]) {
    strand(
      g,
      [
        [cx + s * 11, 9, cz],
        [cx + s * 14, 24, cz],
        [cx + s * 6, 46, cz],
        [cx, 60, cz],
      ],
      heartwood,
      2.3,
      MAT_SOLID
    );
  }
  // Central chased veinsilver & living-vine dual-blade crossing clasp (`藤雕交叉双鞘扣架`, y = 55..65)
  g.ellipsoid(cx, 60, cz, 5.5, 5.5, 4.8, vineWrap);
  g.box(cx - 5, 57, cz - 5, cx + 5, 63, cz + 5, bladeSilver, MAT_METAL);
  g.ellipsoid(cx, 60, cz + 5, 2.2, 2.6, 1.4, emeraldGem, MAT_GLOW);

  // Draped elven sword-knot silk ribbons hanging from central clasp down onto plinth (`drape`, y = 10..57)
  for (const s of [-1, 1]) {
    drape(
      g,
      4,
      46,
      (iu, iv) => {
        const v = iv / 46;
        return [
          clampIdx(cx + s * (3 + iu + Math.sin(v * Math.PI) * 3.5), 4, 71),
          clampIdx(57 - iv, 9, 130),
          clampIdx(cz + 3 + Math.cos(v * Math.PI * 2) * 1.2, 4, 25),
        ];
      },
      (x, y, z) => (y <= 14 ? sproutGuard(x, y, z) : orchidRibbon(x, y, z)),
      MAT_SOLID
    );
    weldLatestDrape(g, 4, 46, [0, 0, -1], vineWrap, MAT_SOLID);
  }

  // Sculpt both crossed willow-leaf curved sabre-rapiers (`s = -1`: bottom-left hilt -> top-right tip; `s = 1`: bottom-right hilt -> top-left tip)
  // Placed at slightly offset Z planes (`cz - 2` and `cz + 2`) both welded through the central clasp (`cz - 5..cz + 5`)!
  for (const s of [-1, 1]) {
    const bz = cz + s * 2;

    // Pommel (t = 0 at y = 12, x = cx + s * 21, welded via lower cradle pad to plinth!) -> Crossguard (t = 0.20 at y = 36) -> Tip (t = 1.0 at y = 134)
    g.box(cx + s * 21 - 3, 9, bz - 2, cx + s * 21 + 3, 13, bz + 2, heartwood);
    g.ellipsoid(cx + s * 21, 13, bz, 2.4, 2.6, 2.2, emeraldGem, MAT_GLOW);

    // Vine-wrapped curved heartwood grip (steps 0..22)
    const hiltPts = [];
    for (let k = 0; k <= 12; k += 1) {
      const u = k / 12;
      hiltPts.push([
        Math.round(cx + s * (21 - u * 8)),
        13 + Math.round(u * 23),
        bz,
      ]);
    }
    strand(g, hiltPts, (x, y, z) => (y % 4 === 0 ? vineWrap(x, y, z) : heartwood(x, y, z)), 1.8, MAT_SOLID);

    // Swept leaf-arch crossguard & knuckle-bow around grip
    const gx = cx + s * 13;
    const gy = 36;
    strand(
      g,
      [
        [gx - s * 8, gy + 3, bz],
        [gx, gy, bz],
        [gx + s * 7, gy - 3, bz],
        [gx + s * 10, gy - 13, bz],
        [cx + s * 20, 15, bz],
      ],
      sproutGuard,
      1.4,
      MAT_SOLID
    );
    g.ellipsoid(gx, gy, bz, 2.6, 2.2, 2.2, bladeSilver, MAT_METAL);

    // Forged willow-leaf curved sabre blade (98 steps from guard `(gx, 37)` through `(cx, 60)` up to curved leaf-tip `(cx - s * 27, 135)`)
    for (let step = 0; step <= 98; step += 1) {
      const u = step / 98;
      // Graceful elven willow-leaf S/C sabre curve
      const curveOffset = Math.sin(u * Math.PI) * 4.2 * (-s);
      const bxCenter = gx - s * u * 40 + curveOffset;
      const by = 37 + Math.round(u * 98);
      // Leaf-blade profile: narrow at ricasso, swells subtly at upper third (`u ~ 0.62`), then tapers to needle tip!
      const leafHalfW =
        u > 0.96
          ? 0.6
          : (1.6 + Math.sin(Math.pow(u, 0.85) * Math.PI) * 2.1) * (1 - Math.pow(u, 4) * 0.65);
      const hw = Math.ceil(leafHalfW);
      for (let dx = -hw; dx <= hw; dx += 1) {
        if (Math.abs(dx) > leafHalfW) continue;
        const px = clampIdx(bxCenter + dx, 2, 73);
        const onFuller = Math.abs(dx) <= 0.7 && u > 0.06 && u < 0.84;
        const onRazorEdge = Math.abs(dx) >= leafHalfW - 0.85;
        if (onFuller) {
          g.set(px, by, bz, moonVein(px, by, bz), MAT_GLOW);
        } else {
          const bCol = onRazorEdge ? bladeEdge : bladeSilver;
          g.set(px, by, bz, bCol(px, by, bz), MAT_METAL);
          if (Math.abs(dx) <= 1.1 && u < 0.88) {
            g.set(px, by, bz - s, bladeSilver(px, by, bz - s), MAT_METAL);
          }
        }
      }
    }
  }

  return finalizeGroundedHandle(id, g, ctx);
}

/**
 * 12. c3_eb_inst_elderwood_pan_flute (千年接骨木银箍林间排箫, `Y >= 60` -> ~76 cells!)
 * 12 graduated hollow-bored millennial elderwood reed pipes arranged in a curved forest-bard crescent,
 * bound by twin chased veinsilver leaf-vine cross-straps on a carved moonstone & heartwood display stand
 * with cascading emerald-and-silver silk tassel ribbons.
 */
function buildElderwoodPanFluteV3(id, ctx) {
  const g = grid(66, 78, 42, 0.0052);
  const elderwoodLight = paint('timber', 0xa67a4e);
  const elderwoodWarm = paint('timber', 0x825b38);
  const darkHeartwood = paint('timber', 0x4c321e);
  const fluoriteStone = paint('ashlar', 0xdce5ef);
  const verdigrisCord = paint('silk', 0x2a9d8f);
  const dewSilk = paint('silk', 0x52d69c);
  const orchidSilk = paint('silk', 0xd8b4fe);
  const veinsilver = paint('metal', 0xd8e4f2);

  const cx = 33;
  const cz = 21;

  // Carved moonstone & living-heartwood bardic presentation stand cradling the pan flute (y = 0..24)
  stampBevelPlinth(g, 8, 0, 8, 58, 4, 34, 3, fluoriteStone);
  stampBevelPlinth(g, 12, 4, 11, 54, 7, 31, 2, darkHeartwood);
  // Twin curved heartwood cradle uprights supporting the lower bass & treble binding bands
  strand(g, [[18, 7, cz], [16, 18, cz], [16, 36, cz]], darkHeartwood, 2.2, MAT_SOLID);
  strand(g, [[48, 7, cz], [50, 24, cz], [49, 44, cz]], darkHeartwood, 2.2, MAT_SOLID);

  // 12 Graduated hollow-bored millennial elderwood reed pipes (`高低十二管接骨木排箫`, i = 0..11)
  for (let i = 0; i < 12; i += 1) {
    const u = i / 11;
    const px = 13 + i * 3.6;
    // Ergonomic bardic crescent curve in Z
    const pz = cz - 2 + Math.sin(u * Math.PI) * 3.8;
    // Bass pipe (i=0) descends to y = 14; treble pipe (i=11) steps up gracefully to y = 41; top mouthpieces rise from 71..74!
    const yBottom = 14 + Math.round(Math.pow(u, 0.9) * 27);
    const yTop = 74 - Math.round(u * 3);
    const pipeR = 2.35 - u * 0.35;
    const pipeMat = i % 2 === 0 ? elderwoodLight : elderwoodWarm;

    for (let y = yBottom; y <= yTop; y += 1) {
      const isBottomPlug = y <= yBottom + 2;
      const isTopLip = y >= yTop - 1;
      for (let dz = -3; dz <= 3; dz += 1) {
        for (let dx = -3; dx <= 3; dx += 1) {
          const d = Math.hypot(dx, dz);
          if (d > pipeR) continue;
          // Hollow acoustic bore open at top 10 cells so top-down views clearly read 12 open reed bores!
          if (!isBottomPlug && y >= yTop - 10 && d < pipeR - 1.05) continue;
          const col = isBottomPlug ? darkHeartwood : isTopLip ? elderwoodLight : pipeMat;
          g.set(Math.round(px + dx), y, Math.round(pz + dz), col(Math.round(px + dx), y, Math.round(pz + dz)));
        }
      }
    }
  }

  // Twin chased veinsilver leaf-filigree & verdigris-cord binding cross-straps wrapping all 12 pipes!
  for (const [bandY, halfH, isUpper] of [
    [54, 2, true],
    [39, 1, false],
  ]) {
    const maxPipeIdx = isUpper ? 11 : 9;
    for (let i = 0; i <= maxPipeIdx; i += 1) {
      const u = i / 11;
      const px = Math.round(13 + i * 3.6);
      const pz = Math.round(cz - 2 + Math.sin(u * Math.PI) * 3.8);
      g.box(px - 2, bandY - halfH, pz - 3, px + 2, bandY + halfH, pz + 3, veinsilver, MAT_METAL);
      g.box(px - 2, bandY, pz - 3, px + 2, bandY, pz + 3, verdigrisCord);
    }
  }

  // Cascading emerald-and-orchid silk tassel streamers hanging from treble silver lug onto stand (`drape`, y = 8..55)
  drape(
    g,
    5,
    47,
    (iu, iv) => {
      const v = iv / 47;
      return [
        clampIdx(53 + iu + Math.sin(v * Math.PI) * 2.4, 4, 62),
        clampIdx(55 - iv, 7, 74),
        clampIdx(cz - 1 + Math.cos(v * Math.PI * 2) * 1.8, 6, 35),
      ];
    },
    (x, y, z) => (y <= 12 ? orchidSilk(x, y, z) : dewSilk(x, y, z)),
    MAT_SOLID
  );
  weldLatestDrape(g, 5, 47, [-1, 0, 0], verdigrisCord, MAT_SOLID);

  return finalizeGroundedHandle(id, g, ctx);
}

/* ============================================================================
 * V3 SPEC REGISTRY & UPGRADE ADAPTER (12/12 FULL-PACK COMPLETION)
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

export const EMERALD_BOUGH_V3_SPECS = Object.freeze({
  c3_eb_bld_heartwood_moonwell_pavilion: {
    build: buildHeartwoodMoonwellPavilionV3,
    vs: BLD_VS,
    isBuilding: true,
    span: [206, 193, 166],
  },
  c3_eb_bld_canopy_herb_tea_house: {
    build: buildCanopyHerbTeaHouseV3,
    vs: BLD_VS,
    isBuilding: true,
    span: [232, 171, 186],
  },
  c3_eb_furn_vine_inlaid_silk_display_rack: {
    build: buildVineInlaidSilkDisplayRackV3,
    vs: 0.016,
    span: [82, 118, 38],
  },
  c3_eb_furn_moonstone_lotus_hanging_lamp: {
    build: buildMoonstoneLotusHangingLampV3,
    vs: 0.015,
    span: [39, 104, 53],
  },
  c3_eb_garment_silverleaf_evening_mantle: {
    build: buildSilverleafEveningMantleV3,
    vs: 0.0082,
    span: [59, 126, 26],
  },
  c3_eb_garment_antler_blossom_diadem: {
    build: buildAntlerBlossomDiademV3,
    vs: 0.0052,
    span: [49, 76, 30],
  },
  c3_eb_wep_moonbeam_twin_leafblade: {
    build: buildMoonbeamTwinLeafbladeV3,
    vs: 0.0075,
    span: [53, 130, 19],
  },
  c3_eb_inst_elderwood_pan_flute: {
    build: buildElderwoodPanFluteV3,
    vs: 0.0052,
    span: [53, 75, 27],
  },
  c3_eb_dish_chanterelle_blossom_clear_broth: {
    build: buildChanterelleBlossomBrothV3,
    vs: 0.0056,
    span: [59, 21, 47],
  },
  c3_eb_dish_honeyed_pinecone_berry_tart: {
    build: buildHoneyedPineconeBerryTartV3,
    vs: 0.0056,
    span: [63, 21, 43],
  },
  c3_eb_relic_ancient_bough_seed_lantern: {
    build: buildAncientBoughSeedLanternV3,
    vs: 0.0060,
    span: [41, 87, 45],
  },
  c3_eb_fauna_silver_crest_songbird: {
    build: buildSilverCrestSongbirdV3,
    vs: 0.0075,
    span: [57, 39, 56],
  },
});

export function upgradeEmeraldBoughEntry(entry) {
  if (!entry || entry.craftTier === MASTER) return entry;
  const spec = EMERALD_BOUGH_V3_SPECS[entry.id];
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
    buildingMeta = Object.freeze({
      ...buildingMeta,
      stories: 2,
      doorClearWidthM: +(29 * BLD_VS).toFixed(4),
      doorClearHeightM: +(40 * BLD_VS).toFixed(4),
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
