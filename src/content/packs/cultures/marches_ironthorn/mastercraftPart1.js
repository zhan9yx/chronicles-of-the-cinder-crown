/**
 * @file src/content/packs/cultures/marches_ironthorn/mastercraftPart1.js
 * Session 2 Voxel V3 Wave 14 Carbon-01 Full-Pack Mastercraft Upgrade (12/12 Finale)
 * for `pack_c3_culture_marches_ironthorn` (Ironthorn Marches Northern Frontier Garrison):
 *   - 2 Two-Story Enterable Frontier Garrison Buildings (`vs = 0.0625m`, `-2.5m` submerged granite skirt)
 *   - 2 Ironbound Red-Pine & Snow-Wolf Pelt Garrison Furnishings (`vs = 0.0165m - 0.018m`)
 *   - 4 Frostwolf Officer Greatcoat, Paired Brigandine Greaves, Bearded Halberd & Antler Tagelharpa (`vs = 0.0056m - 0.0092m`)
 *   - 3 Cast-Iron Venison Stew Cauldron, Oxhorn Spiced Rye Firewater & Split Marshal Tally Seal (`vs = 0.0056m - 0.0058m`)
 *   - 1 Articulated 23-Bone Quadruped Frostspine Watch Mastiff (`vs = 0.014m`, 5 dynamic clips)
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
  strand,
  windowBay,
} from '../../../../core/VoxelV3SurfaceCraft.js';
import { rig } from '../../../../core/VoxelV3RigKernel.js';

const BLD_VS = 0.0625;
const BLD_ORIGIN_Y = -2.5; // 40 cells * 0.0625m = 2.50m exact submerged frost-granite foundation skirt

const MAT_SOLID = 1;
const MAT_METAL = 'forged_metal';
const MAT_GLOW = 'emissive_ember';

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

function dressedGranite(loHex, hiHex) {
  const lo = ashlarCourse(loHex);
  const hi = ashlarCourse(hiHex);
  return (x, y, z) => ((((y + ((x >> 4) & 1) * 2) >> 3) & 1) ? hi(x, y, z) : lo(x, y, z));
}

function larchTimber(baseHex) {
  const t0 = paint('timber', baseHex);
  const t1 = paint('tile', shadeColorHex(baseHex, 0.88));
  return (x, y, z) => (((x >> 4) + (y >> 3) + (z >> 3)) & 1 ? t0(x, y, z) : t1(x, y, z));
}

function larchLogCourses(loHex, hiHex) {
  const c0 = larchTimber(loHex);
  const c1 = larchTimber(hiHex);
  const chink = ashlarCourse(0x8e8679);
  return (x, y, z) => {
    const course = y % 6;
    if (course === 0) return chink(x, y, z);
    return course <= 3 ? c1(x, y, z) : c0(x, y, z);
  };
}

function slateShingle(baseHex, frostHex) {
  const s0 = ashlarCourse(baseHex);
  const s1 = ashlarCourse(frostHex);
  return (x, y, z) => ((((x >> 3) + (z >> 2)) % 3 === 0) ? s1(x, y, z) : s0(x, y, z));
}

function forgedIronPlate(baseHex) {
  const m0 = paint('metal', baseHex);
  const m1 = paint('tile', shadeColorHex(baseHex, 0.86));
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

function sculptIronthornFoundation(g, { x0, x1, z0, z1, topY = 39, stoneLo, stoneHi, frostHex, timberHex }) {
  const skirtStone = dressedGranite(stoneLo, stoneHi);
  const quoin = ashlarCourse(shadeColorHex(stoneLo, 0.82));
  const frostDrift = ashlarCourse(frostHex);
  const pilings = larchTimber(timberHex);

  g.box(x0 + 3, 0, z0 + 3, x1 - 3, topY - 4, z1 - 3, skirtStone);
  g.box(x0, topY - 5, z0, x1, topY, z1, quoin);
  if (x1 - x0 > 40 && z1 - z0 > 40) {
    g.clearBox(x0 + 14, 6, z0 + 14, x1 - 14, topY - 8, z1 - 14);
  }
  for (const bx of [0, x0, Math.floor((x0 + x1) / 2), x1 - 6, g.dimX - 7]) {
    const cx0 = Math.max(0, Math.min(g.dimX - 7, bx));
    g.box(cx0, 0, Math.max(0, z0), cx0 + 6, Math.min(topY - 1, 26), Math.min(g.dimZ - 1, z1), pilings);
  }
  for (const bz of [0, z0, Math.floor((z0 + z1) / 2), z1 - 6, g.dimZ - 7]) {
    const cz0 = Math.max(0, Math.min(g.dimZ - 7, bz));
    g.box(Math.max(0, x0), 0, cz0, Math.min(g.dimX - 1, x1), Math.min(topY - 1, 26), cz0 + 6, pilings);
  }
  for (let i = 0; i < 6; i += 1) {
    const fx = x0 + 8 + Math.floor(((x1 - x0 - 22) * i) / 5);
    g.box(fx, topY - 7, z1 - 2, fx + 5, topY - 5, z1, frostDrift);
    g.box(fx, topY - 7, z0, fx + 5, topY - 5, z0 + 2, frostDrift);
  }
}

function finalizeIronthornBuildingHandle(id, g, ctx, extra) {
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
 * GROUP A: 2 IRONTHORN MARCHES GARRISON BUILDINGS (`vs = 0.0625m`, `-2.5m` skirt)
 * ========================================================================== */

/**
 * 1. c3_it_bld_crenellated_signal_watchhouse (霜脊黑花岗岩烽火边防哨楼, 204 x 198 x 164)
 * Two-story enterable black-granite frontier watchhouse reinforced with riveted black-iron corner straps,
 * corbelled portcullis entrance porch, steep dark-slate snow-shedding roof, 1F command hearth & tactical hall,
 * 2F officer watch gallery, and towering Northeast crenellated Beacon Turret with blazing pine-pitch brazier.
 */
function buildCrenellatedSignalWatchhouseV3(id, ctx) {
  const isRuined = ctx?.prosperityState === 'ruined';
  const W = 204;
  const H = 198;
  const D = 164;
  const a = 18;
  const b = 160; // inner 133 * 0.0625 = 8.3125m >= 7.5m
  const c = 20;
  const d = 132; // inner 103 * 0.0625 = 6.4375m >= 6.0m
  const mid = Math.floor((a + b) / 2); // 89
  const grade = 40;
  const treads = 16;
  const floor = grade - 1 + treads * 3; // 87 (3.00m)
  const plate = 136; // (136 - 87 - 1) * 0.0625 = 3.00m >= 2.6m

  const g = grid(W, H, D, BLD_VS);
  const graniteWall = dressedGranite(isRuined ? 0x262930 : 0x2f343d, isRuined ? 0x3b404a : 0x48505e);
  const upperWall = dressedGranite(0x3a414d, 0x525b6b);
  const graniteQuoin = ashlarCourse(0x5d6778);
  const smokedLarch = larchTimber(0x523724);
  const pinePlank = larchTimber(0x7c573b);
  const slateRoof = slateShingle(0x343d48, 0x4c5868);
  const frostSnow = ashlarCourse(0xd7e1ec);
  const blackIron = forgedIronPlate(0x23272e);
  const frostSteel = forgedIronPlate(0x8e9fb3);
  const brassStud = forgedIronPlate(0xb8893a);
  const crimsonBanner = paint('silk', 0x8c2222);
  const beaconFlame = paint('glaze', 0xff661a);
  const beaconCore = paint('glaze', 0xffc43d);

  // 1. Submerged -2.50m battered black-granite foundation skirt + ground slab at y = 39
  sculptIronthornFoundation(g, {
    x0: 6,
    x1: W - 4,
    z0: 4,
    z1: D - 4,
    topY: 39,
    stoneLo: 0x252930,
    stoneHi: 0x3c434f,
    frostHex: 0xc4d0de,
    timberHex: 0x3d281a,
  });
  g.box(a, 36, c, b, 39, d + 16, pinePlank);

  // 2. 5-cell thick black-granite garrison walls with heavy corner quoins & riveted iron tie-bands
  g.box(a, 40, c, b, floor, d, graniteWall);
  g.box(a, floor + 1, c, b, plate + 1, d, upperWall);
  g.clearBox(a + 5, 40, c + 5, b - 5, plate + 1, d - 5);

  for (const qx of [a, b - 4]) {
    for (const qz of [c, d - 4]) {
      g.box(qx - 1, 40, qz - 1, qx + 5, plate - 2, qz + 5, graniteQuoin);
      for (let ry = 46; ry <= plate - 8; ry += 16) {
        g.box(qx - 2, ry, qz - 2, qx + 6, ry + 2, qz + 6, blackIron, MAT_METAL);
      }
    }
  }
  for (const yBand of [floor - 1, floor + 2, plate - 4]) {
    g.box(a - 2, yBand, c - 2, b + 2, yBand + 2, c + 1, blackIron, MAT_METAL);
    g.box(a - 2, yBand, d - 1, b + 2, yBand + 2, d + 2, blackIron, MAT_METAL);
  }
  // Stepped exterior granite buttresses & iron S-anchor plates along walls
  for (const bx of [a + 32, b - 34]) {
    for (let h = 0; h < 5; h += 1) {
      g.box(bx, 40 + h * 9, c - 6 + h, bx + 6, 48 + h * 9, c, graniteQuoin);
    }
    g.box(bx + 2, floor, d + 1, bx + 4, floor + 4, d + 2, frostSteel, MAT_METAL);
  }

  // 3. Upper 2F heavy pine slab (y = 85..87) + smoked-larch ceiling joists + 16-tread garrison staircase
  g.box(a + 3, floor - 2, c + 3, b - 3, floor, d - 3, pinePlank);
  for (let z = c + 12; z <= d - 12; z += 12) {
    g.box(a + 4, floor - 4, z, b - 4, floor - 3, z + 2, smokedLarch);
  }
  const stairs = { x: a + 7, z: d - 12, width: 18, treads, rise: 3, run: 5 };
  const wellZ0 = stairs.z - (stairs.treads - 1) * stairs.run - 4;
  g.clearBox(stairs.x, floor - 2, wellZ0, stairs.x + stairs.width - 1, floor + 1, stairs.z + 1);
  g.box(stairs.x + stairs.width, floor + 1, wellZ0, stairs.x + stairs.width + 1, floor + 14, stairs.z, smokedLarch);

  for (let i = 0; i < stairs.treads; i += 1) {
    const ty = grade - 1 + (i + 1) * stairs.rise;
    const tz0 = stairs.z - i * stairs.run - 4;
    const tz1 = stairs.z - i * stairs.run;
    g.box(stairs.x, Math.max(40, ty - 5), tz0, stairs.x + stairs.width - 1, ty, tz1, pinePlank);
    g.box(stairs.x, 40, tz0, stairs.x + 1, Math.min(plate - 8, ty + 12), tz1, smokedLarch);
    g.box(stairs.x + stairs.width - 2, 40, tz0, stairs.x + stairs.width - 1, Math.min(plate - 8, ty + 12), tz1, smokedLarch);
  }

  // 4. Deep-set iron-barred casement windows with dark slate shutters & frost-dusted stone sills
  for (const s of [-1, 1]) {
    windowBay(g, mid + s * 40, 56, d, smokedLarch, 0x2c3747, 1);
    g.box(mid + s * 40 - 8, 52, d + 1, mid + s * 40 + 8, 53, d + 3, frostSnow);
    windowBay(g, mid + s * 38, floor + 15, d, smokedLarch, 0x2c3747, 1);
    windowBay(g, mid + s * 36, 56, c, smokedLarch, 0x2c3747, -1);
    windowBay(g, mid + s * 36, floor + 15, c, smokedLarch, 0x2c3747, -1);
  }

  // 5. Fortified corbelled granite portcullis porch + unobstructed 1.6875m x 2.4375m portal (mid-13..mid+13, y=40..78)
  g.box(mid - 24, 36, d - 8, mid + 24, 39, d + 18, graniteQuoin);
  g.clearBox(mid - 13, 40, d - 6, mid + 13, 78, d + 10);
  g.box(mid - 19, 40, d + 1, mid - 14, 86, d + 14, graniteQuoin);
  g.box(mid + 14, 40, d + 1, mid + 19, 86, d + 14, graniteQuoin);
  g.box(mid - 20, 79, d + 1, mid + 20, 86, d + 15, blackIron, MAT_METAL);
  // Raised iron portcullis spike teeth above doorway clearance (y >= 79) + crimson wolf-shield crest
  for (let px = mid - 11; px <= mid + 11; px += 4) {
    g.box(px, 79, d + 13, px + 1, 82, d + 14, frostSteel, MAT_METAL);
  }
  for (let p = 0; p <= 14; p += 1) {
    g.box(mid - 21 + p, 87 + p, d + 1, mid + 21 - p, 88 + p, d + 16, slateRoof);
  }
  g.box(mid - 5, 86, d + 16, mid + 5, 95, d + 17, crimsonBanner);
  g.box(mid - 3, 88, d + 17, mid + 3, 93, d + 18, frostSteel, MAT_METAL);
  for (const lx of [mid - 19, mid + 19]) {
    g.box(lx - 2, 62, d + 14, lx + 2, 65, d + 17, blackIron, MAT_METAL);
    g.box(lx - 1, 66, d + 14, lx + 1, 70, d + 16, beaconFlame, MAT_GLOW);
  }

  // 6. Steep snow-shedding slate roof (`lockRoof`) + forged black-iron ridge spikes & snow patches
  lockRoof(g, {
    x0: a,
    x1: b,
    z0: c,
    z1: d,
    plate,
    rise: 38,
    hip: false,
    kick: 2,
    sag: 0,
    cover: slateRoof,
    wall: upperWall,
    over: 6,
  });
  for (let rx = a; rx <= b; rx += 8) {
    g.box(rx, 174, 75, rx + 2, 178, 77, blackIron, MAT_METAL);
    g.box(rx + 3, 173, 74, rx + 6, 174, 78, frostSnow);
  }

  // 7. Northeast (+X/-Z) Octagonal-Chamfered Crenellated Signal Beacon Turret rising to y = 196
  const tx0 = b + 1;
  const tx1 = 199;
  const tz0 = 8;
  const tz1 = c + 44;
  g.box(tx0, 0, tz0, tx1, 39, tz1, graniteQuoin);
  for (let y = 40; y <= 162; y += 1) {
    for (let z = tz0 + 1; z <= tz1 - 1; z += 1) {
      for (let x = tx0; x <= tx1 - 1; x += 1) {
        const corner =
          Math.min(x - tx0, tx1 - 1 - x) +
          Math.min(z - (tz0 + 1), tz1 - 1 - z);
        if (corner < 6) continue;
        g.set(x, y, z, y % 28 < 3 ? blackIron(x, y, z) : graniteWall(x, y, z), y % 28 < 3 ? MAT_METAL : MAT_SOLID);
      }
    }
  }
  // Corbelled machicolation gallery + crenellated black-granite parapet merlons (y = 163..176)
  g.box(tx0 - 2, 163, tz0 - 1, tx1 + 1, 167, tz1 + 1, graniteQuoin);
  g.box(tx0, 168, tz0 + 1, tx1 - 1, 169, tz1 - 1, blackIron, MAT_METAL);
  for (let mx = tx0 - 2; mx <= tx1; mx += 7) {
    g.box(mx, 168, tz0 - 1, Math.min(tx1 + 1, mx + 3), 175, tz0 + 1, graniteQuoin);
    g.box(mx, 168, tz1 - 1, Math.min(tx1 + 1, mx + 3), 175, tz1 + 1, graniteQuoin);
  }
  for (let mz = tz0 + 4; mz <= tz1 - 5; mz += 7) {
    g.box(tx0 - 2, 168, mz, tx0, 175, Math.min(tz1, mz + 3), graniteQuoin);
    g.box(tx1 - 1, 168, mz, tx1 + 1, 175, Math.min(tz1, mz + 3), graniteQuoin);
  }
  // Cast-iron tripod signal brazier basket & roaring pine-pitch beacon fire (y = 170..196)
  const bcx = Math.floor((tx0 + tx1) / 2);
  const bcz = Math.floor((tz0 + tz1) / 2);
  lathe(g, bcx, bcz, [[170, 5], [175, 4], [180, 9], [184, 10]], blackIron, MAT_METAL);
  g.ellipsoid(bcx, 187, bcz, 7, 5, 7, beaconFlame, MAT_GLOW);
  g.ellipsoid(bcx, 192, bcz, 4, 5, 4, beaconCore, MAT_GLOW);

  // 8. Interior 1F Garrison Hearth, Halberd Arms Rack & War-Map Table + 2F Watch Officer Quarters
  const wx = mid + 24;
  const wz = c + 46;
  // 1F Rear black-granite hearth & chimney stack (c + 5..c + 14)
  g.box(mid - 16, 40, c + 5, mid + 8, 76, c + 13, graniteQuoin);
  g.clearBox(mid - 10, 41, c + 8, mid + 2, 54, c + 14);
  g.box(mid - 9, 41, c + 9, mid + 1, 43, c + 12, beaconFlame, MAT_GLOW);
  // 1F Tactical war-map table & iron-bound halberd rack
  g.box(wx - 12, 40, wz - 7, wx + 12, 52, wz + 7, smokedLarch);
  g.box(wx - 14, 52, wz - 9, wx + 14, 54, wz + 9, pinePlank);
  g.box(wx - 7, 55, wz - 4, wx + 5, 55, wz + 4, crimsonBanner);
  g.box(wx + 8, 55, wz, wx + 10, 60, wz + 2, beaconCore, MAT_GLOW);
  g.box(b - 12, 40, c + 16, b - 7, 68, c + 36, smokedLarch);
  for (let hz = c + 19; hz <= c + 33; hz += 4) {
    g.box(b - 10, 42, hz, b - 9, 76, hz, frostSteel, MAT_METAL);
  }

  // 2F Watch-officer wolf-pelt bunk & signal pitch-oil casks
  g.box(wx - 10, floor + 1, c + 12, wx + 18, floor + 9, c + 30, smokedLarch);
  g.box(wx - 9, floor + 10, c + 13, wx + 17, floor + 12, c + 29, frostSnow);
  g.box(wx - 9, floor + 12, c + 22, wx + 17, floor + 13, c + 28, crimsonBanner);
  lathe(g, mid - 18, c + 18, [[floor + 1, 5], [floor + 7, 6], [floor + 13, 5]], smokedLarch);
  g.box(mid - 18, floor + 6, c + 18, mid - 17, floor + 7, c + 24, brassStud, MAT_METAL);

  // Re-enforce staircase headroom & front doorway clearance
  for (let i = 0; i < stairs.treads; i += 1) {
    const ty = grade - 1 + (i + 1) * stairs.rise;
    const tz0 = stairs.z - i * stairs.run - 4;
    const tz1 = stairs.z - i * stairs.run;
    g.clearBox(stairs.x + 2, ty + 1, tz0, stairs.x + stairs.width - 3, ty + 35, tz1);
  }
  g.clearBox(mid - 13, 40, d - 6, mid + 13, 78, d + 10);

  const secondFloorM = +((floor - grade + 1) * BLD_VS).toFixed(4);
  const secondClearM = +((plate - floor - 1) * BLD_VS).toFixed(4);
  const interiorMeta = {
    floors: [0, secondFloorM],
    rooms: [
      { id: 'watchhouse_command_guardroom', floor: 0, bounds: [a + 5, 40, c + 5, b - 5, floor - 3, d - 5] },
      { id: 'beacon_officer_watch_gallery', floor: 1, bounds: [a + 5, floor + 1, c + 5, b - 5, plate - 2, d - 5] },
    ],
    stairwell: stairs,
    furnitureZones: [
      { floor: 0, x: wx, z: wz },
      { floor: 1, x: wx, z: c + 20 },
    ],
    doorClearanceMeters: { width: +(27 * BLD_VS).toFixed(4), height: +(39 * BLD_VS).toFixed(4) },
    doorBaseY: 0,
    storyHeightsMeters: [secondFloorM, secondClearM],
    plan: { a, b, c, d, mid, grade, plate },
    footprintMeters: [+((b - a - 9) * BLD_VS).toFixed(4), +((d - c - 9) * BLD_VS).toFixed(4)],
  };

  return finalizeIronthornBuildingHandle(id, g, ctx, { interiorMeta });
}

/**
 * 2. c3_it_bld_smoked_larch_pelt_storehouse (北境烟熏落叶松皮毛军需库, 236 x 172 x 188)
 * Two-story enterable heavy saddle-notched smoked-larch log quartermaster storehouse with projecting cross-log corners,
 * cantilevered upper-gable hoist pulley crane lifting a fur bale, wide East lean-to pelt-drying & firewood shed,
 * 1F quartermaster counter & ration barrels, and 2F dry fur-bale loft (`>13%` 3-axis separation from Watchhouse #1).
 */
function buildSmokedLarchPeltStorehouseV3(id, ctx) {
  const isRuined = ctx?.prosperityState === 'ruined';
  const W = 236;
  const H = 172;
  const D = 188;
  const a = 20;
  const b = 176; // inner 147 * 0.0625 = 9.1875m >= 7.5m
  const c = 18;
  const d = 136; // inner 109 * 0.0625 = 6.8125m >= 6.0m
  const mid = Math.floor((a + b) / 2); // 98
  const grade = 40;
  const treads = 16;
  const floor = grade - 1 + treads * 3; // 87 (3.00m)
  const plate = 135; // (135 - 87 - 1) * 0.0625 = 2.9375m >= 2.6m

  const g = grid(W, H, D, BLD_VS);
  const logWall = larchLogCourses(isRuined ? 0x382518 : 0x4a3120, isRuined ? 0x4d3422 : 0x66462f);
  const darkLarch = larchTimber(0x3b2618);
  const redPine = larchTimber(0x885f3f);
  const endgrainPine = paint('endgrain', 0xb88456);
  const granitePlinth = dressedGranite(0x323842, 0x4b5361);
  const slateRoof = slateShingle(0x3a434f, 0x515e6e);
  const wolfPeltLight = paint('fur', 0xe2e8f0);
  const wolfPeltMid = paint('fur', 0x9aa5b5);
  const crimsonCord = paint('silk', 0x8c2323);
  const blackIron = forgedIronPlate(0x23272e);
  const brassHardware = forgedIronPlate(0xc29240);
  const lanternAmber = paint('glaze', 0xffb838);

  // 1. Submerged -2.50m frost-granite snow-skirt & larch timber deck at y = 39
  sculptIronthornFoundation(g, {
    x0: 6,
    x1: W - 4,
    z0: 6,
    z1: D - 4,
    topY: 39,
    stoneLo: 0x2d323b,
    stoneHi: 0x454d59,
    frostHex: 0xcbd5e1,
    timberHex: 0x452d1d,
  });
  g.box(a, 36, c, b + 50, 39, d + 24, redPine);

  // 2. 5-cell thick interlocking smoked-larch horizontal log walls + projecting saddle-notched corner log crowns!
  g.box(a, 40, c, b, plate + 1, d, logWall);
  g.clearBox(a + 5, 40, c + 5, b - 5, plate + 1, d - 5);

  for (const qx of [a, b - 4]) {
    for (const qz of [c, d - 4]) {
      for (let ly = 41; ly <= plate - 2; ly += 6) {
        g.box(qx - 4, ly, qz, qx + 8, ly + 3, qz + 4, darkLarch);
        g.box(qx - 4, ly, qz + 1, qx - 4, ly + 3, qz + 3, endgrainPine);
        g.box(qx + 8, ly, qz + 1, qx + 8, ly + 3, qz + 3, endgrainPine);
        g.box(qx, ly + 2, qz - 4, qx + 4, ly + 5, qz + 8, darkLarch);
        g.box(qx + 1, ly + 2, qz - 4, qx + 3, ly + 5, qz - 4, endgrainPine);
        g.box(qx + 1, ly + 2, qz + 8, qx + 3, ly + 5, qz + 8, endgrainPine);
      }
    }
  }
  for (const yBand of [floor - 1, floor + 2, plate - 3]) {
    g.box(a - 2, yBand, c - 2, b + 2, yBand + 1, c + 1, blackIron, MAT_METAL);
    g.box(a - 2, yBand, d - 1, b + 2, yBand + 1, d + 2, blackIron, MAT_METAL);
  }

  // 3. Upper 2F heavy red-pine loft floor (y = 85..87) + joists + 16-tread quartermaster staircase
  g.box(a + 3, floor - 2, c + 3, b - 3, floor, d - 3, redPine);
  for (let z = c + 12; z <= d - 12; z += 12) {
    g.box(a + 4, floor - 4, z, b - 4, floor - 3, z + 2, darkLarch);
  }
  const stairs = { x: a + 8, z: d - 12, width: 20, treads, rise: 3, run: 5 };
  const wellZ0 = stairs.z - (stairs.treads - 1) * stairs.run - 4;
  g.clearBox(stairs.x, floor - 2, wellZ0, stairs.x + stairs.width - 1, floor + 1, stairs.z + 1);
  g.box(stairs.x + stairs.width, floor + 1, wellZ0, stairs.x + stairs.width + 1, floor + 14, stairs.z, darkLarch);

  for (let i = 0; i < stairs.treads; i += 1) {
    const ty = grade - 1 + (i + 1) * stairs.rise;
    const tz0 = stairs.z - i * stairs.run - 4;
    const tz1 = stairs.z - i * stairs.run;
    g.box(stairs.x, Math.max(40, ty - 5), tz0, stairs.x + stairs.width - 1, ty, tz1, redPine);
    g.box(stairs.x, 40, tz0, stairs.x + 1, Math.min(plate - 8, ty + 12), tz1, darkLarch);
    g.box(stairs.x + stairs.width - 2, 40, tz0, stairs.x + stairs.width - 1, Math.min(plate - 8, ty + 12), tz1, darkLarch);
  }

  // 4. Timber-framed garrison storehouse windows with iron-strapped shutters
  for (const s of [-1, 1]) {
    windowBay(g, mid + s * 44, 56, d, darkLarch, 0x3b281a, 1);
    windowBay(g, mid + s * 40, floor + 15, d, darkLarch, 0x3b281a, 1);
    windowBay(g, mid + s * 42, 56, c, darkLarch, 0x3b281a, -1);
    windowBay(g, mid + s * 42, floor + 15, c, darkLarch, 0x3b281a, -1);
  }

  // 5. Heavy timber loading porch + unobstructed 1.6875m x 2.4375m portal (mid-13..mid+13, y=40..78)
  //    + Cantilevered upper-gable hoist beam & iron pulley crane lifting a bound wolf-pelt bale (y = 104..152)!
  g.box(mid - 26, 36, d - 6, mid + 26, 39, d + 22, granitePlinth);
  g.clearBox(mid - 13, 40, d - 6, mid + 13, 78, d + 10);
  g.box(mid - 20, 40, d + 14, mid - 16, 84, d + 18, darkLarch);
  g.box(mid + 16, 40, d + 14, mid + 20, 84, d + 18, darkLarch);
  strand(g, [[mid - 18, 68, d + 16], [mid - 18, 82, d + 3]], darkLarch, 1.8);
  strand(g, [[mid + 18, 68, d + 16], [mid + 18, 82, d + 3]], darkLarch, 1.8);
  for (let pz = 0; pz <= 20; pz += 1) {
    const py = 88 - Math.floor(pz / 4);
    g.box(mid - 24, py, d + pz, mid + 24, py + 2, d + pz, slateRoof);
  }
  for (const lx of [mid - 20, mid + 20]) {
    g.box(lx - 1, 62, d + 19, lx + 1, 67, d + 21, lanternAmber, MAT_GLOW);
    g.box(lx - 2, 68, d + 18, lx + 2, 69, d + 22, brassHardware, MAT_METAL);
  }

  // 6. Steep snow-shedding slate gable roof (`lockRoof`) + twin timber smoke-curing ridge cupolas
  lockRoof(g, {
    x0: a,
    x1: b,
    z0: c,
    z1: d,
    plate,
    rise: 33,
    hip: false,
    kick: 2,
    sag: 0,
    cover: slateRoof,
    wall: logWall,
    over: 6,
  });
  for (const vx of [mid - 28, mid + 24]) {
    g.box(vx, 165, 72, vx + 10, 170, 82, darkLarch);
    g.box(vx - 1, 170, 71, vx + 11, 171, 83, slateRoof);
  }

  // Cantilevered gable hoist beam anchored into roof ridge & front gable (z = d - 6 .. d + 22, y = 144..148)
  g.box(mid - 2, 144, d - 6, mid + 2, 148, d + 22, darkLarch);
  strand(g, [[mid, 128, d + 1], [mid, 145, d + 16]], blackIron, 1.4, MAT_METAL);
  g.box(mid - 3, 138, d + 19, mid + 3, 144, d + 22, blackIron, MAT_METAL);
  // Taut hoist chain & suspended snow-wolf pelt bale at y = 104..118 (well above y = 90 porch roof!)
  g.box(mid, 118, d + 20, mid + 1, 138, d + 21, blackIron, MAT_METAL);
  g.box(mid - 8, 104, d + 15, mid + 9, 117, d + 26, wolfPeltLight);
  g.box(mid - 8, 109, d + 15, mid + 9, 111, d + 26, crimsonCord);

  // 7. Wide East (+X) Lean-To Quartermaster Pelt-Drying & Firewood Shed (x = b + 1 .. 228, z = c + 12 .. d - 6)
  for (let dx = 0; dx <= 50; dx += 1) {
    const ry = 92 - Math.floor((dx * 24) / 50);
    g.box(b + 1 + dx, ry, c + 10, b + 1 + dx, ry + 2, d - 4, slateRoof);
  }
  for (const pz of [c + 14, Math.floor((c + d) / 2), d - 10]) {
    g.box(b + 46, 40, pz, b + 50, 69, pz + 4, darkLarch);
  }
  g.box(b + 46, 67, c + 12, b + 50, 70, d - 6, darkLarch);
  // Stacked split red-pine firewood logs & twin snow-wolf pelt drying frames under lean-to
  for (let row = 0; row < 3; row += 1) {
    for (let col = 0; col < 4; col += 1) {
      g.box(b + 6 + col * 8, 40 + row * 4, c + 18, b + 12 + col * 8, 43 + row * 4, c + 48, redPine);
      g.box(b + 7 + col * 8, 40 + row * 4, c + 49, b + 11 + col * 8, 43 + row * 4, c + 49, endgrainPine);
    }
  }
  for (const fz of [c + 64, c + 92]) {
    g.box(b + 10, 40, fz, b + 38, 64, fz + 2, darkLarch);
    g.box(b + 14, 45, fz + 1, b + 34, 61, fz + 2, fz === c + 64 ? wolfPeltLight : wolfPeltMid);
  }

  // 8. Interior 1F Quartermaster Tally Counter & Ration Casks + 2F Dry Fur-Bale Loft
  const wx = mid + 26;
  const wz = c + 48;
  g.box(wx - 16, 40, wz - 6, wx + 16, 53, wz + 6, darkLarch);
  g.box(wx - 18, 53, wz - 8, wx + 18, 55, wz + 8, redPine);
  g.box(wx - 6, 56, wz - 3, wx + 4, 57, wz + 3, wolfPeltLight);
  g.box(wx + 10, 56, wz, wx + 12, 61, wz + 2, lanternAmber, MAT_GLOW);
  for (const cxB of [mid - 20, mid - 4, mid + 12]) {
    lathe(g, cxB, c + 16, [[40, 5], [46, 6], [52, 5]], redPine);
    g.box(cxB - 5, 45, c + 11, cxB + 5, 46, c + 21, blackIron, MAT_METAL);
  }

  // 2F Bundled snow-wolf fur pallets & quartermaster inspection table
  for (const bxP of [mid + 12, mid + 36]) {
    g.box(bxP, floor + 1, c + 14, bxP + 18, floor + 4, c + 34, darkLarch);
    g.box(bxP + 1, floor + 5, c + 15, bxP + 17, floor + 14, c + 33, bxP === mid + 12 ? wolfPeltLight : wolfPeltMid);
    g.box(bxP + 1, floor + 9, c + 15, bxP + 17, floor + 10, c + 33, crimsonCord);
  }

  // Re-enforce staircase headroom & front doorway clearance
  for (let i = 0; i < stairs.treads; i += 1) {
    const ty = grade - 1 + (i + 1) * stairs.rise;
    const tz0 = stairs.z - i * stairs.run - 4;
    const tz1 = stairs.z - i * stairs.run;
    g.clearBox(stairs.x + 2, ty + 1, tz0, stairs.x + stairs.width - 3, ty + 35, tz1);
  }
  g.clearBox(mid - 13, 40, d - 6, mid + 13, 78, d + 10);

  const secondFloorM = +((floor - grade + 1) * BLD_VS).toFixed(4);
  const secondClearM = +((plate - floor - 1) * BLD_VS).toFixed(4);
  const interiorMeta = {
    floors: [0, secondFloorM],
    rooms: [
      { id: 'quartermaster_ration_hall', floor: 0, bounds: [a + 5, 40, c + 5, b - 5, floor - 3, d - 5] },
      { id: 'smoked_larch_fur_bale_loft', floor: 1, bounds: [a + 5, floor + 1, c + 5, b - 5, plate - 2, d - 5] },
    ],
    stairwell: stairs,
    furnitureZones: [
      { floor: 0, x: wx, z: wz },
      { floor: 1, x: mid + 24, z: c + 24 },
    ],
    doorClearanceMeters: { width: +(27 * BLD_VS).toFixed(4), height: +(39 * BLD_VS).toFixed(4) },
    doorBaseY: 0,
    storyHeightsMeters: [secondFloorM, secondClearM],
    plan: { a, b, c, d, mid, grade, plate },
    footprintMeters: [+((b - a - 9) * BLD_VS).toFixed(4), +((d - c - 9) * BLD_VS).toFixed(4)],
  };

  return finalizeIronthornBuildingHandle(id, g, ctx, { interiorMeta });
}

/* ============================================================================
 * GROUP C: 2 GARRISON INTERIOR FURNISHINGS (`vs = 0.0165m - 0.018m`)
 * ========================================================================== */

/**
 * 3. c3_it_furn_ironbound_pine_feast_bench_table (铁箍厚松木边塞军营长桌, vs = 0.018m)
 * Heavy trestle red-pine plank garrison banquet table united via mortised transverse floor sleigh-runners
 * with twin flanking ironbound pine benches, crimson garrison wool runner (`drape`), wrought-iron 3-candle
 * candelabrum, carved venison platter, and iron-hooped ale tankards.
 */
function buildIronboundPineFeastBenchTableV3(id, ctx) {
  const g = grid(124, 60, 88, 0.018);
  const agedPine = larchTimber(0x8c6343);
  const pineLight = larchTimber(0xa67a54);
  const smokedLarch = larchTimber(0x573b26);
  const deepLarch = larchTimber(0x3b2618);
  const crimsonRunner = paint('silk', 0x8e2222);
  const goldTrim = paint('silk', 0xd4a24c);
  const blackIron = forgedIronPlate(0x23272e);
  const frostSteel = forgedIronPlate(0x8e9fb3);
  const brassStud = forgedIronPlate(0xc79540);
  const venisonRoast = paint('glaze', 0x8c391e);
  const boneWhite = paint('ashlar', 0xe8dfd0);
  const candleFlame = paint('glaze', 0xffbf3b);

  // Twin transverse floor sleigh-runners (z = 6..81, y = 0..5) uniting table trestles & both flanking benches!
  for (const tx of [18, 100]) {
    g.box(tx, 0, 6, tx + 5, 2, 81, blackIron, MAT_METAL);
    g.box(tx, 2, 7, tx + 5, 6, 80, deepLarch);
    // Main table twin trestle legs (z = 27..32 and z = 55..60, y = 6..39)
    for (const lz of [27, 55]) {
      g.box(tx, 6, lz, tx + 5, 39, lz + 5, smokedLarch);
      g.box(tx - 1, 18, lz - 1, tx + 6, 20, lz + 6, blackIron, MAT_METAL);
    }
    // Transverse trestle cross-tie & diagonal mortised knee braces
    g.box(tx, 12, 32, tx + 5, 16, 55, smokedLarch);
    strand(g, [[tx + 2, 24, 30], [tx + 12 * (tx < 60 ? 1 : -1), 39, 30]], smokedLarch, 2.2);
    strand(g, [[tx + 2, 24, 57], [tx + 12 * (tx < 60 ? 1 : -1), 39, 57]], smokedLarch, 2.2);
  }

  // Longitudinal mortised stretcher beam with forged black-iron wedge keys
  g.box(12, 13, 41, 111, 17, 46, deepLarch);
  g.box(12, 12, 41, 15, 19, 46, blackIron, MAT_METAL);
  g.box(108, 12, 41, 111, 19, 46, blackIron, MAT_METAL);

  // Under-table apron frame & twin cutlery drawers with forged steel pull loops
  g.box(20, 34, 26, 103, 39, 61, deepLarch);
  for (const dx of [36, 78]) {
    g.box(dx, 35, 62, dx + 10, 38, 62, smokedLarch);
    g.box(dx + 3, 36, 63, dx + 7, 37, 63, frostSteel, MAT_METAL);
    g.box(dx, 35, 25, dx + 10, 38, 25, smokedLarch);
    g.box(dx + 3, 36, 24, dx + 7, 37, 24, frostSteel, MAT_METAL);
  }

  // Heavy 5-plank red-pine tabletop (x = 6..117, y = 40..44, z = 22..65) + riveted black-iron corner brackets
  for (let pz = 22; pz <= 65; pz += 1) {
    const col = Math.floor((pz - 22) / 9) % 2 === 0 ? agedPine : pineLight;
    g.box(6, 40, pz, 117, 44, pz, col);
  }
  for (const [cx, cz] of [
    [6, 22],
    [112, 22],
    [6, 60],
    [112, 60],
  ]) {
    g.box(cx, 40, cz, cx + 5, 44, cz + 5, blackIron, MAT_METAL);
    g.box(cx + 2, 44, cz + 2, cx + 3, 45, cz + 3, brassStud, MAT_METAL);
  }

  // Crimson garrison wool banquet runner draped across tabletop & hanging over both X ends (`drape`)
  g.box(10, 45, 38, 113, 45, 49, crimsonRunner);
  g.box(10, 45, 38, 113, 45, 38, goldTrim);
  g.box(10, 45, 49, 113, 45, 49, goldTrim);
  for (const [endX, dir] of [
    [6, -1],
    [117, 1],
  ]) {
    drape(
      g,
      11,
      14,
      (iu, iv) => {
        const v = iv / 14;
        return [
          clampIdx(endX + dir * (1 + Math.sin(v * Math.PI) * 1.5), 2, 121),
          clampIdx(44 - iv, 26, 45),
          38 + iu,
        ];
      },
      (x, y, z) => (y <= 32 ? goldTrim(x, y, z) : crimsonRunner(x, y, z)),
      MAT_SOLID
    );
    weldLatestDrape(g, 11, 14, [-dir, 0, 0], deepLarch, MAT_SOLID);
  }

  // Twin flanking garrison benches (`z = 6..16` and `z = 71..81`) seated directly on the floor sleigh-runners!
  for (const bz of [6, 71]) {
    for (const bx of [18, 100]) {
      g.box(bx, 6, bz + 2, bx + 5, 22, bz + 8, smokedLarch);
    }
    g.box(18, 11, bz + 4, 105, 13, bz + 6, deepLarch);
    g.box(10, 23, bz, 113, 25, bz + 10, agedPine);
    g.box(10, 23, bz, 13, 25, bz + 10, blackIron, MAT_METAL);
    g.box(110, 23, bz, 113, 25, bz + 10, blackIron, MAT_METAL);
  }

  // Banquet centerpiece: wrought-iron 3-candle candelabrum (x = 61, z = 43), venison roast trencher & 4 ale tankards
  lathe(g, 61, 43, [[46, 4], [48, 2], [53, 1.5]], blackIron, MAT_METAL);
  g.box(55, 52, 43, 67, 53, 44, blackIron, MAT_METAL);
  for (const cxC of [55, 61, 67]) {
    g.box(cxC, 54, 43, cxC + 1, 56, 44, boneWhite);
    g.set(cxC, 57, 43, candleFlame(cxC, 57, 43), MAT_GLOW);
  }
  // Carved wooden venison roast platter (x = 34..48, z = 39..48)
  g.box(34, 46, 39, 48, 47, 48, deepLarch);
  g.ellipsoid(41, 49, 43, 5, 2.5, 3.2, venisonRoast);
  g.box(45, 49, 43, 49, 50, 44, boneWhite);
  // Twin iron-banded pine ale tankards
  for (const [mx, mz] of [
    [82, 33],
    [88, 52],
    [30, 53],
  ]) {
    lathe(g, mx, mz, [[45, 2.6], [49, 2.4], [51, 2.5]], smokedLarch);
    g.box(mx - 2, 47, mz - 2, mx + 2, 47, mz + 2, brassStud, MAT_METAL);
  }

  return finalizeGroundedHandle(id, g, ctx);
}

/**
 * 4. c3_it_furn_wolfpelt_bunk_alcove_bed (狼皮厚毡双层防风暖榻, vs = 0.0165m, Z-depth = 2.046m >= 1.95m!)
 * Half-enclosed draft-proof smoked-larch double-deck alcove bunk bed with 3-sided quilted slate-wool & pine
 * windbreak walls, twin under-bunk storage drawers, thick 3-tone snow-wolf fur bedding & crimson blankets (`drape`)
 * on both lower and upper bunks, ironbound climbing ladder, and warm brass storm lantern.
 */
function buildWolfpeltBunkAlcoveBedV3(id, ctx) {
  // CRITICAL `/bed/` rule: Z-depth must be >= 1.80m! 124 * 0.0165m = 2.046m!
  const g = grid(76, 116, 128, 0.0165);
  const deepLarch = larchTimber(0x3a2517);
  const smokedLarch = larchTimber(0x593c27);
  const agedPine = larchTimber(0x8a6142);
  const quiltedWool = paint('thatch', 0x2c3747);
  const wolfFurLight = paint('fur', 0xe8eef5);
  const wolfFurMid = paint('fur', 0xc2ccd9);
  const wolfFurShadow = paint('fur', 0x8d99a8);
  const crimsonBlanket = paint('silk', 0x8e2222);
  const goldStripe = paint('silk', 0xd6a34a);
  const blackIron = forgedIronPlate(0x23272e);
  const frostSteel = forgedIronPlate(0x90a1b5);
  const brassLantern = forgedIronPlate(0xc9963e);
  const amberGlow = paint('glaze', 0xffbe42);

  // Four heavy chamfered corner posts grounded at y = 0..110 (`x = 4..9` & `64..69`, `z = 2..7` & `120..125`)
  for (const px of [4, 64]) {
    for (const pz of [2, 120]) {
      g.box(px, 0, pz, px + 5, 4, pz + 5, blackIron, MAT_METAL);
      g.box(px, 4, pz, px + 5, 108, pz + 5, deepLarch);
      g.box(px - 1, 58, pz - 1, px + 6, 61, pz + 6, blackIron, MAT_METAL);
    }
  }

  // 3-sided draft-proof recessed wainscot & quilted slate-wool windbreak walls (-X back, -Z head, +Z foot)
  g.box(5, 8, 7, 8, 105, 120, smokedLarch);
  g.box(8, 26, 14, 9, 52, 113, quiltedWool);
  g.box(8, 72, 14, 9, 98, 113, quiltedWool);
  g.box(9, 8, 3, 64, 105, 7, smokedLarch);
  g.box(14, 26, 7, 59, 52, 8, agedPine);
  g.box(14, 72, 7, 59, 98, 8, agedPine);
  g.box(9, 8, 120, 64, 105, 124, smokedLarch);
  g.box(14, 26, 119, 59, 52, 120, agedPine);
  g.box(14, 72, 119, 59, 98, 120, agedPine);

  // Twin deep under-bunk kit drawers (y = 3..17, z = 10..117) with forged steel pull handles
  g.box(9, 3, 10, 66, 17, 117, deepLarch);
  for (const [dz0, dz1] of [
    [16, 60],
    [67, 111],
  ]) {
    g.box(67, 5, dz0, 68, 15, dz1, agedPine);
    g.box(69, 9, dz0 + 18, 70, 11, dz0 + 26, frostSteel, MAT_METAL);
  }

  // Lower bunk (`y = 19..34`) & Upper bunk (`y = 63..78`) with plush 3-tone snow-wolf pelts, bolsters & crimson drape!
  for (const bunkY of [19, 63]) {
    g.box(8, bunkY, 7, 67, bunkY + 3, 120, agedPine);
    g.box(10, bunkY + 4, 9, 65, bunkY + 8, 118, wolfFurMid);
    g.box(12, bunkY + 8, 28, 63, bunkY + 11, 114, wolfFurLight);
    // Thick rolled snow-wolf bolster pillow at headboard (`z = 11..25`)
    g.box(13, bunkY + 9, 11, 61, bunkY + 15, 25, wolfFurShadow);
    g.box(15, bunkY + 12, 13, 59, bunkY + 16, 22, wolfFurLight);
    // Folded crimson garrison wool blanket across lower half (`z = 64..108`) + side overhang drape!
    g.box(12, bunkY + 11, 64, 65, bunkY + 12, 108, crimsonBlanket);
    g.box(12, bunkY + 12, 68, 65, bunkY + 12, 71, goldStripe);
    drape(
      g,
      26,
      11,
      (iu, iv) => [
        clampIdx(66 + Math.sin((iv / 11) * Math.PI) * 1.4, 64, 72),
        bunkY + 11 - iv,
        66 + iu,
      ],
      (x, y, z) => (y <= bunkY + 2 ? goldStripe(x, y, z) : crimsonBlanket(x, y, z)),
      MAT_SOLID
    );
    weldLatestDrape(g, 26, 11, [-1, 0, 0], agedPine, MAT_SOLID);

    // Riveted black-iron bunk safety rail on open +X side (`z = 8..88`)
    g.box(67, bunkY, 8, 68, bunkY + 6, 88, blackIron, MAT_METAL);
  }

  // Front ironbound larch climbing ladder grounded at y = 0 (`x = 68..71, z = 90..114`)
  g.box(68, 0, 90, 71, 76, 93, blackIron, MAT_METAL);
  g.box(68, 0, 111, 71, 76, 114, blackIron, MAT_METAL);
  for (let ry = 10; ry <= 70; ry += 12) {
    g.box(68, ry, 93, 71, ry + 2, 111, agedPine);
  }

  // Stepped cornice canopy crown (`y = 106..113`) + warm hanging brass storm lantern at front-head post
  g.box(3, 106, 1, 71, 110, 126, deepLarch);
  g.box(6, 111, 4, 68, 113, 123, agedPine);
  g.box(68, 96, 12, 73, 98, 15, blackIron, MAT_METAL);
  g.box(71, 88, 12, 74, 95, 15, amberGlow, MAT_GLOW);
  g.box(70, 95, 11, 75, 96, 16, brassLantern, MAT_METAL);

  return finalizeGroundedHandle(id, g, ctx);
}

/* ============================================================================
 * GROUP E: 4 WINTER GARMENTS, POLEARM & TAGELHARPA (`vs = 0.0056m - 0.0092m`)
 * ========================================================================== */

/**
 * 5. c3_it_garment_frostwolf_collar_greatcoat (北境雪狼毛领军礼防寒大衣, vs = 0.0082m)
 * Tailored double-breasted dark slate-wool frontier officer winter greatcoat with crimson turnback lapels,
 * brass buttons, black-iron buckled leather belt, fur-cuffed sleeves, plush 3-tier silver-white snow-wolf fur
 * shoulder capelet & high blizzard collar, and pleated coat skirts (`drape`) on an armory tailor stand.
 */
function buildFrostwolfCollarGreatcoatV3(id, ctx) {
  const g = grid(74, 132, 42, 0.0082);
  const slateWool = paint('silk', 0x2c3747);
  const slateShadow = paint('silk', 0x1e2633);
  const crimsonLapel = paint('silk', 0x8f2222);
  const wolfFurLight = paint('fur', 0xe8eef5);
  const wolfFurMid = paint('fur', 0xc4cfdd);
  const wolfFurShadow = paint('fur', 0x8e9bab);
  const tannedLeather = paint('timber', 0x543622);
  const darkLarch = larchTimber(0x3a2517);
  const blackIron = forgedIronPlate(0x23272e);
  const frostSteel = forgedIronPlate(0x96a7bc);
  const brassButton = forgedIronPlate(0xcf9b42);

  const cx = 37;
  const cz = 21;

  // Garrison officer smoked-larch & black-iron tripod tailor stand (y = 0..48)
  stampBevelPlinth(g, cx - 15, 0, cz - 10, cx + 15, 5, cz + 10, 3, darkLarch);
  stampBevelPlinth(g, cx - 10, 5, cz - 7, cx + 10, 8, cz + 7, 2, blackIron, MAT_METAL);
  lathe(g, cx, cz, [[8, 3.2], [22, 2.4], [48, 2.8]], darkLarch);

  // Inner wool coat lining core (y = 20..98) ensuring 100% 6-connected manifold with outer pleated skirts
  for (let y = 20; y <= 62; y += 1) {
    const t = (62 - y) / 42;
    const rx = 12 + t * 8;
    const rz = 7 + t * 3.5;
    g.ellipsoid(cx, y, cz, rx, 1.4, rz, slateShadow);
  }
  // Front center vent opening reveal & crimson inner lining trim
  g.clearBox(cx - 2, 18, cz + 5, cx + 2, 44, cz + 13);
  g.box(cx - 3, 22, cz + 6, cx - 3, 60, cz + 9, crimsonLapel);
  g.box(cx + 3, 22, cz + 6, cx + 3, 60, cz + 9, crimsonLapel);

  // Flared pleated wool greatcoat skirt panels (`drape` left, right & rear pleats, y = 18..62)
  for (const s of [-1, 1]) {
    drape(
      g,
      14,
      42,
      (iu, iv) => {
        const u = iu / 14;
        const v = iv / 42;
        const angle = s * (0.28 + u * 2.25);
        const rx = 12.5 + v * 8.5 + Math.sin(u * Math.PI * 3) * 1.1;
        const rz = 7.5 + v * 3.8 + Math.cos(u * Math.PI * 3) * 0.9;
        return [
          clampIdx(cx + Math.sin(angle) * rx, 4, 69),
          clampIdx(62 - iv, 18, 64),
          clampIdx(cz + Math.cos(angle) * rz, 4, 37),
        ];
      },
      (x, y, z) => (y <= 21 ? crimsonLapel(x, y, z) : slateWool(x, y, z)),
      MAT_SOLID
    );
    weldLatestDrape(g, 14, 42, [-s, 0, 0], slateShadow, MAT_SOLID);
  }

  // Tailored double-breasted wool torso (y = 62..100) + crimson turnback lapels & double brass buttons
  for (let y = 62; y <= 100; y += 1) {
    const t = (y - 62) / 38;
    const rx = 12.5 + t * 3.8;
    const rz = 7.5 + Math.sin(t * Math.PI) * 1.4;
    g.ellipsoid(cx, y, cz, rx, 1.4, rz, slateWool);
  }
  for (let y = 68; y <= 96; y += 1) {
    const spread = 3 + Math.floor(((y - 68) * 5) / 28);
    g.box(cx - spread, y, cz + 8, cx + spread, y, cz + 9, crimsonLapel);
  }
  for (const by of [70, 77, 84, 91]) {
    g.box(cx - 5, by, cz + 9, cx - 4, by + 1, cz + 10, brassButton, MAT_METAL);
    g.box(cx + 4, by, cz + 9, cx + 5, by + 1, cz + 10, brassButton, MAT_METAL);
  }

  // Heavy garrison leather waist belt (y = 60..65) with forged black-iron & frost-steel frame buckle
  g.box(cx - 14, 60, cz - 9, cx + 14, 65, cz + 9, tannedLeather);
  g.box(cx - 4, 59, cz + 9, cx + 4, 66, cz + 11, blackIron, MAT_METAL);
  g.box(cx - 2, 61, cz + 11, cx + 2, 64, cz + 11, frostSteel, MAT_METAL);

  // Articulated winter sleeves (`s = -1, 1`) with upturned plush snow-wolf fur cuffs & crimson piping
  for (const s of [-1, 1]) {
    strand(
      g,
      [
        [cx + s * 16, 98, cz],
        [cx + s * 22, 80, cz + 1],
        [cx + s * 24, 56, cz + 3],
      ],
      slateWool,
      4.4,
      MAT_SOLID
    );
    g.ellipsoid(cx + s * 24, 54, cz + 3, 5.2, 4.2, 5.0, wolfFurLight);
    g.ellipsoid(cx + s * 24, 58, cz + 3, 4.8, 1.5, 4.6, crimsonLapel);
  }

  // Plush multi-tiered silver-white snow-wolf fur shoulder mantle & high blizzard shawl collar (y = 97..126)
  g.ellipsoid(cx, 102, cz - 1, 20, 5.5, 11.5, wolfFurMid);
  g.ellipsoid(cx, 107, cz - 1, 17, 5.0, 10.5, wolfFurLight);
  for (let aDeg = 35; aDeg <= 325; aDeg += 10) {
    const rad = (aDeg * Math.PI) / 180;
    const px = cx + Math.sin(rad) * 10.5;
    const pz = cz - Math.cos(rad) * 7.5;
    const py = 113 + Math.round((1 + Math.cos(rad)) * 3.5);
    g.ellipsoid(px, py, pz, 3.6, 5.2, 3.4, aDeg % 20 === 0 ? wolfFurLight : wolfFurShadow);
  }
  // Brass neck clasp chain across collar throat
  strand(g, [[cx - 6, 103, cz + 9], [cx, 101, cz + 10], [cx + 6, 103, cz + 9]], brassButton, 1.1, MAT_METAL);

  return finalizeGroundedHandle(id, g, ctx);
}

/**
 * 6. c3_it_garment_ironthorn_brigandine_greaves (铁荆铆铁皮护胫战裤, vs = 0.0072m)
 * Paired charcoal-wool & brass-riveted leather thigh brigandine war-breeches with fluted forged-steel shin greaves,
 * winged knee poleyns, hobnailed winter boots, and crimson-trimmed hip tasset skirts (`drape`), united into a
 * single 6-connected component on a black-granite & smoked-larch armory plinth.
 */
function buildIronthornBrigandineGreavesV3(id, ctx) {
  const g = grid(66, 118, 38, 0.0072);
  const graniteBase = ashlarCourse(0x323842);
  const darkLarch = larchTimber(0x3b2618);
  const tannedLeather = paint('timber', 0x593a24);
  const darkBootLeather = paint('timber', 0x332216);
  const slateWool = paint('silk', 0x2c3747);
  const crimsonTrim = paint('silk', 0x8f2222);
  const wolfFurTrim = paint('fur', 0xdde5ef);
  const blackIron = forgedIronPlate(0x23272e);
  const forgedSteel = forgedIronPlate(0x64748b);
  const frostSteel = forgedIronPlate(0xa6b7cb);
  const brassRivet = forgedIronPlate(0xcf9b42);

  const cx = 33;
  const cz = 18;

  // Chamfered black-granite & smoked-larch armory plinth uniting both boots (y = 0..9)
  stampBevelPlinth(g, cx - 22, 0, cz - 11, cx + 22, 5, cz + 12, 3, graniteBase);
  stampBevelPlinth(g, cx - 18, 5, cz - 9, cx + 18, 9, cz + 10, 2, darkLarch);

  for (const s of [-1, 1]) {
    const lx = cx + s * 9;

    // Hobnailed winter march boot with frost-steel crampon toe cap (y = 9..24)
    g.box(lx - 5, 9, cz - 6, lx + 5, 13, cz + 8, blackIron, MAT_METAL);
    g.ellipsoid(lx, 15, cz + 2, 5.2, 4.8, 7.5, darkBootLeather);
    g.ellipsoid(lx, 13, cz + 7, 4.4, 3.2, 3.5, frostSteel, MAT_METAL);
    g.box(lx - 5, 20, cz - 5, lx + 5, 23, cz + 5, wolfFurTrim);

    // Lower leg leather core + fluted black-iron & frost-steel shin greaves (y = 23..58)
    for (let y = 23; y <= 58; y += 1) {
      const r = 4.6 + ((y - 23) / 35) * 1.1;
      g.ellipsoid(lx, y, cz, r, 1.3, r, tannedLeather);
      // Curved front steel greave shell with raised central frost-steel deflection ridge
      g.box(lx - 4, y, cz + 3, lx + 4, y, cz + 5, blackIron, MAT_METAL);
      g.box(lx - 1, y, cz + 5, lx + 1, y, cz + 6, frostSteel, MAT_METAL);
    }
    // Rear leather calf buckle straps
    for (const sy of [30, 42, 52]) {
      g.box(lx - 5, sy, cz - 5, lx + 5, sy + 1, cz + 3, darkBootLeather);
      g.set(lx + s * 5, sy, cz, brassRivet(lx, sy, cz), MAT_METAL);
    }

    // Winged articulated forged-steel knee poleyn (y = 57..68)
    g.ellipsoid(lx, 62, cz + 4, 5.6, 5.2, 4.2, forgedSteel, MAT_METAL);
    g.box(lx + s * 5, 59, cz, lx + s * 7, 66, cz + 4, frostSteel, MAT_METAL);

    // Upper thigh slate-wool war-breeches & brass-riveted leather brigandine plates (y = 67..98)
    for (let y = 67; y <= 98; y += 1) {
      const r = 5.6 + ((y - 67) / 31) * 1.3;
      g.ellipsoid(lx, y, cz, r, 1.3, r, slateWool);
    }
    g.box(lx - 5, 71, cz + 4, lx + 5, 93, cz + 6, tannedLeather);
    for (const ry of [74, 80, 86, 91]) {
      for (const rxOff of [-3, 0, 3]) {
        g.set(lx + rxOff, ry, cz + 7, brassRivet(lx + rxOff, ry, cz + 7), MAT_METAL);
      }
    }
  }

  // Pelvis slate-wool breeches yoke, crimson codpiece piping & riveted black-iron armored belt (y = 94..113)
  g.ellipsoid(cx, 100, cz, 16.5, 7.5, 8.2, slateWool);
  g.box(cx - 4, 94, cz + 6, cx + 4, 104, cz + 8, crimsonTrim);
  g.box(cx - 17, 105, cz - 8, cx + 17, 111, cz + 8, blackIron, MAT_METAL);
  g.box(cx - 4, 104, cz + 8, cx + 4, 112, cz + 10, brassRivet, MAT_METAL);
  g.box(cx - 15, 111, cz - 7, cx + 15, 113, cz + 7, wolfFurTrim);

  // Outward-flared crimson-edged brigandine leather hip tasset skirts (`drape` left & right, y = 74..105)
  for (const s of [-1, 1]) {
    drape(
      g,
      12,
      28,
      (iu, iv) => {
        const v = iv / 28;
        return [
          clampIdx(cx + s * (16 + v * 5.5), 3, 62),
          104 - iv,
          clampIdx(cz - 6 + iu, 5, 32),
        ];
      },
      (x, y, z) => (y <= 78 || z <= cz - 5 || z >= cz + 5 ? crimsonTrim(x, y, z) : tannedLeather(x, y, z)),
      MAT_SOLID
    );
    weldLatestDrape(g, 12, 28, [-s, 0, 0], slateWool, MAT_SOLID);
  }

  return finalizeGroundedHandle(id, g, ctx);
}

/**
 * 7. c3_it_wep_blackiron_bearded_halberd (铁荆破甲钩镰长戟, vs = 0.0092m, H ~ 2.15m <= 2.45m)
 * Smoked-ash polearm haft seated vertically in a garrison pike-socket plinth, spiral leather grips,
 * forged black-iron langet straps, crimson battle tassel (`drape`), fullered diamond armor-piercing top spike,
 * broad crescent bearded axe blade with razor frost-steel edge, and curved rear anti-cavalry beak hook.
 */
function buildBlackironBeardedHalberdV3(id, ctx) {
  const g = grid(58, 238, 28, 0.0092);
  const granitePlinth = ashlarCourse(0x313742);
  const smokedAsh = larchTimber(0x583c26);
  const tannedGrip = paint('timber', 0x3d2617);
  const crimsonTassel = paint('silk', 0x991f1f);
  const goldCord = paint('silk', 0xd6a246);
  const blackIron = forgedIronPlate(0x23272e);
  const forgedSteel = forgedIronPlate(0x64748b);
  const frostEdge = forgedIronPlate(0xdbe6f2);
  const brassStud = forgedIronPlate(0xcf9b42);

  const cx = 26;
  const cz = 14;

  // Garrison black-granite & riveted iron pike-rack socket plinth (y = 0..16)
  stampBevelPlinth(g, cx - 12, 0, cz - 8, cx + 14, 5, cz + 8, 3, granitePlinth);
  stampBevelPlinth(g, cx - 7, 5, cz - 5, cx + 7, 11, cz + 5, 2, blackIron, MAT_METAL);
  lathe(g, cx, cz, [[11, 4.2], [18, 3.2], [24, 2.8]], frostEdge, MAT_METAL);

  // Smoked-ash octagonal polearm haft (y = 24..176) with spiral leather grip wraps & brass tack collars
  for (let y = 24; y <= 176; y += 1) {
    const inGrip = (y >= 54 && y <= 84) || (y >= 104 && y <= 134);
    const isSpiralBand = inGrip && ((y >> 2) & 1) === 0;
    const col = isSpiralBand ? tannedGrip : smokedAsh;
    g.box(cx - 2, y, cz - 2, cx + 2, y, cz + 2, col);
  }
  for (const ry of [53, 85, 103, 135, 154]) {
    g.box(cx - 3, ry, cz - 3, cx + 3, ry + 1, cz + 3, brassStud, MAT_METAL);
  }

  // Forged black-iron langet cheek-straps & heavy crossbar socket block (y = 155..186)
  g.box(cx - 3, 155, cz - 2, cx + 3, 186, cz + 2, blackIron, MAT_METAL);
  g.box(cx - 6, 174, cz - 3, cx + 7, 182, cz + 3, forgedSteel, MAT_METAL);
  g.box(cx - 4, 152, cz - 3, cx + 4, 155, cz + 3, goldCord);

  // Cascading crimson frost-wolf hair battle tassel (`drape`, y = 122..153) welded 6-connected to haft
  drape(
    g,
    4,
    31,
    (iu, iv) => {
      const v = iv / 31;
      return [
        clampIdx(cx - 4 - Math.sin(v * Math.PI) * 3.5, 4, 53),
        153 - iv,
        cz - 2 + iu,
      ];
    },
    (x, y, z) => (y >= 150 ? goldCord(x, y, z) : crimsonTassel(x, y, z)),
    MAT_SOLID
  );
  weldLatestDrape(g, 4, 31, [1, 0, 0], smokedAsh, MAT_SOLID);

  // Fullered diamond armor-piercing top pike spike (y = 186..234)
  for (let y = 186; y <= 234; y += 1) {
    const u = (y - 186) / 48;
    const halfW = Math.max(0.6, (1 - u) * 4.4);
    const hw = Math.ceil(halfW);
    for (let dx = -hw; dx <= hw; dx += 1) {
      if (Math.abs(dx) > halfW) continue;
      const isEdge = Math.abs(dx) >= halfW - 0.9 || u > 0.88;
      const isFuller = Math.abs(dx) <= 0.8 && u < 0.72;
      const bCol = isEdge ? frostEdge : isFuller ? blackIron : forgedSteel;
      g.set(cx + dx, y, cz, bCol(cx + dx, y, cz), MAT_METAL);
      if (Math.abs(dx) <= 1.2 && u < 0.82) {
        g.set(cx + dx, y, cz - 1, forgedSteel(cx + dx, y, cz - 1), MAT_METAL);
        g.set(cx + dx, y, cz + 1, forgedSteel(cx + dx, y, cz + 1), MAT_METAL);
      }
    }
  }

  // Broad crescent bearded axe blade (+X, y = 142..200) with descending beard hook & razor frost-steel edge
  for (let y = 142; y <= 200; y += 1) {
    const v = (y - 142) / 58; // 0 = lower beard tip, 1 = upper horn tip
    const outerX = cx + 19 + Math.round(Math.sin(v * Math.PI) * 5.5 + v * 2.0);
    const innerX =
      v >= 0.44 && v <= 0.76
        ? cx + 3
        : v < 0.44
          ? cx + 12 + Math.round((0.44 - v) * 14)
          : cx + 8 + Math.round((v - 0.76) * 28);
    for (let x = innerX; x <= outerX; x += 1) {
      const distEdge = outerX - x;
      // Ornamental pierced cross-cutout inside dark iron cheek
      if (v > 0.50 && v < 0.68 && x >= cx + 9 && x <= cx + 12 && (y === 176 || x === cx + 10)) continue;
      const bCol = distEdge <= 2 ? frostEdge : distEdge <= 5 ? forgedSteel : blackIron;
      g.set(x, y, cz, bCol(x, y, cz), MAT_METAL);
      if (distEdge >= 2 && distEdge <= 9) {
        g.set(x, y, cz - 1, blackIron(x, y, cz - 1), MAT_METAL);
        g.set(x, y, cz + 1, blackIron(x, y, cz + 1), MAT_METAL);
      }
    }
  }

  // Rear curved anti-cavalry armor-piercing beak fluke (-X, x = 8..cx-3, y = 160..182)
  strand(
    g,
    [
      [cx - 3, 179, cz],
      [cx - 11, 176, cz],
      [cx - 16, 169, cz],
      [cx - 19, 161, cz],
    ],
    forgedSteel,
    1.8,
    MAT_METAL
  );
  strand(
    g,
    [
      [cx - 15, 170, cz],
      [cx - 20, 160, cz],
    ],
    frostEdge,
    1.0,
    MAT_METAL
  );

  return finalizeGroundedHandle(id, g, ctx);
}

/**
 * 8. c3_it_inst_antler_bowed_tagelharpa (霜岭鹿骨镶嵌低音擦弦琴, vs = 0.0056m, Y = 135 >= 68 cells!)
 * Hollow-chambered smoked-spruce & aged-pine bowed lyre with frost-rune soundholes, branching snow-deer
 * antler twin yoke pillars & crossbar, 4 iron tuning pegs & horsehair strings, crimson bardic ribbon (`drape`),
 * and resting arched wood-and-horsehair bow bridged 6-adjacently across the strings on a carved stand.
 */
function buildAntlerBowedTagelharpaV3(id, ctx) {
  const g = grid(66, 138, 36, 0.0056);
  const smokedSpruce = larchTimber(0x523723);
  const agedPine = larchTimber(0x966b46);
  const darkLarch = larchTimber(0x362214);
  const carvedAntler = paint('ashlar', 0xe8dfd0);
  const antlerShade = paint('ashlar', 0xc2b49d);
  const crimsonSilk = paint('silk', 0x8f2222);
  const goldSilk = paint('silk', 0xd6a34a);
  const blackIron = forgedIronPlate(0x23272e);
  const horsehair = paint('metal', 0xdde6f0);
  const brassInlay = forgedIronPlate(0xc9963e);

  const cx = 33;
  const cz = 17;

  // Carved smoked-larch & black-iron bardic cradle stand (y = 0..20)
  stampBevelPlinth(g, cx - 18, 0, cz - 9, cx + 18, 4, cz + 10, 3, darkLarch);
  stampBevelPlinth(g, cx - 14, 4, cz - 7, cx + 14, 8, cz + 8, 2, blackIron, MAT_METAL);
  g.box(cx - 13, 8, cz - 5, cx - 9, 18, cz + 5, darkLarch);
  g.box(cx + 9, 8, cz - 5, cx + 13, 18, cz + 5, darkLarch);

  // Waisted hollow-chambered smoked-spruce soundbox (y = 14..78, z = cz - 4 .. cz + 3)
  for (let y = 14; y <= 78; y += 1) {
    const u = (y - 14) / 64;
    // Gently waisted lyre soundbox silhouette
    const halfW = Math.round(14 - Math.sin(u * Math.PI) * 2.2);
    g.box(cx - halfW, y, cz - 4, cx + halfW, y, cz + 2, smokedSpruce);
    g.box(cx - halfW + 1, y, cz + 3, cx + halfW - 1, y, cz + 3, agedPine);
    // Bone purfling border inlay
    g.set(cx - halfW + 1, y, cz + 3, carvedAntler(cx - halfW + 1, y, cz + 3));
    g.set(cx + halfW - 1, y, cz + 3, carvedAntler(cx + halfW - 1, y, cz + 3));
  }
  // Hollow acoustic chamber & twin frost-rune F-soundholes
  g.clearBox(cx - 9, 20, cz - 2, cx + 9, 72, cz + 2);
  for (const s of [-1, 1]) {
    g.clearBox(cx + s * 7 - 1, 36, cz + 2, cx + s * 7 + 1, 60, cz + 3);
    g.clearBox(cx + s * 5, 47, cz + 2, cx + s * 9, 49, cz + 3);
  }
  // Carved dark-larch tailpiece (y = 18..31) & snow-deer bone bridge (y = 48..50)
  g.box(cx - 5, 18, cz + 4, cx + 5, 31, cz + 5, darkLarch);
  g.box(cx - 2, 14, cz + 3, cx + 2, 18, cz + 4, brassInlay, MAT_METAL);
  g.box(cx - 6, 48, cz + 4, cx + 6, 50, cz + 6, carvedAntler);

  // Twin branching snow-deer antler yoke pillars & carved crown crossbar (y = 77..130)
  for (const s of [-1, 1]) {
    strand(
      g,
      [
        [cx + s * 12, 77, cz],
        [cx + s * 15, 96, cz],
        [cx + s * 16, 118, cz],
        [cx + s * 14, 128, cz],
      ],
      carvedAntler,
      2.4,
      MAT_SOLID
    );
    // Natural outer antler brow & crown tines
    strand(
      g,
      [
        [cx + s * 15, 95, cz],
        [cx + s * 22, 104, cz + 1],
        [cx + s * 24, 112, cz + 2],
      ],
      antlerShade,
      1.4,
      MAT_SOLID
    );
  }
  // Carved antler crown crossbar (y = 118..123) + 4 forged black-iron tuning pegs (y = 123..134)
  g.box(cx - 16, 118, cz - 2, cx + 16, 123, cz + 3, antlerShade);
  for (const sx of [cx - 6, cx - 2, cx + 2, cx + 6]) {
    g.box(sx, 123, cz, sx + 1, 134, cz + 1, blackIron, MAT_METAL);
    g.box(sx - 1, 131, cz, sx + 2, 133, cz + 1, brassInlay, MAT_METAL);
    // 4 Taut horsehair bass strings running from tailpiece over bridge up to pegs!
    g.box(sx, 31, cz + 5, sx, 119, cz + 5, horsehair, MAT_METAL);
  }

  // Crimson bardic silk ribbon hanging from left antler tine down alongside soundbox (`drape`, y = 26..95)
  drape(
    g,
    4,
    64,
    (iu, iv) => {
      const v = iv / 64;
      return [
        clampIdx(cx - 14 - Math.round(Math.sin(v * Math.PI) * 1.5), 4, 60),
        92 - iv,
        cz - 1 + iu,
      ];
    },
    (x, y, z) => (y <= 32 ? goldSilk(x, y, z) : crimsonSilk(x, y, z)),
    MAT_SOLID
  );
  weldLatestDrape(g, 4, 64, [1, 0, 0], smokedSpruce, MAT_SOLID);

  // Arched smoked-larch & taut horsehair bow resting diagonally across the strings & bridge (6-connected!)
  const bowHairPts = [
    [8, 44, cz + 6],
    [cx, 53, cz + 6],
    [58, 62, cz + 6],
  ];
  const bowStickPts = [
    [7, 46, cz + 8],
    [20, 54, cz + 10],
    [cx, 59, cz + 11],
    [46, 63, cz + 10],
    [59, 64, cz + 8],
  ];
  strand(g, bowHairPts, horsehair, 0.9, MAT_METAL);
  strand(g, bowStickPts, agedPine, 1.4, MAT_SOLID);
  g.box(7, 44, cz + 6, 11, 47, cz + 9, darkLarch);
  g.box(56, 61, cz + 6, 59, 64, cz + 9, carvedAntler);

  return finalizeGroundedHandle(id, g, ctx);
}

/* ============================================================================
 * GROUP B: 2 FRONTIER DISHES (`1 DC`) & 1 RANK-A MARSHAL SEAL (`vs <= 0.0058m`)
 * ========================================================================== */

/**
 * 9. c3_it_dish_juniper_venison_iron_cauldron (三足小铁锅杜松子炖雪鹿肉, vs = 0.0058m, strictly 1 DC!)
 * Chamfered smoked-larch trivet platter supporting a 3-legged cast-iron mini stew cauldron with square lug
 * handles, simmering red-brown juniper venison stew, glazed venison chunks, protruding marrow shank bone,
 * golden root-carrot rounds, frosted indigo juniper berries, and a resting carved pine soup ladle.
 */
function buildJuniperVenisonIronCauldronV3(id, ctx) {
  // All voxels use MAT_SOLID = 1 so the dish executes in strictly 1 DrawCall!
  const g = grid(68, 44, 62, 0.0058);
  const darkTrivet = larchTimber(0x3d2718);
  const agedPine = larchTimber(0x8f6543);
  const ryeCrust = paint('timber', 0x614026);
  const ryeCrumb = paint('ashlar', 0xb38b5d);
  const castIron = paint('metal', 0x252930);
  const ironRim = paint('metal', 0x4b5463);
  const brothDeep = paint('glaze', 0x7d3016);
  const brothRich = paint('glaze', 0xa64621);
  const venisonMeat = paint('glaze', 0x692314);
  const venisonGlaze = paint('glaze', 0x993d22);
  const marrowBone = paint('ashlar', 0xece3d3);
  const rootCarrot = paint('glaze', 0xe07a22);
  const juniperBlue = paint('glaze', 0x334b6e);
  const pineHerb = paint('thatch', 0x3b734e);

  const cx = 33;
  const cz = 30;

  // Octagonal chamfered smoked-larch trivet board (y = 0..4) + side slice of dark rye bread
  stampBevelPlinth(g, 7, 0, 7, 60, 4, 54, 6, darkTrivet, MAT_SOLID);
  stampBevelPlinth(g, 11, 4, 11, 56, 5, 50, 5, agedPine, MAT_SOLID);
  g.ellipsoid(51, 7, 44, 6.5, 2.8, 4.2, ryeCrust, MAT_SOLID);
  g.ellipsoid(51, 8, 44, 5.2, 2.2, 3.2, ryeCrumb, MAT_SOLID);

  // Three splayed cast-iron cauldron legs grounded on trivet (y = 5..12)
  for (const aDeg of [30, 150, 270]) {
    const rad = (aDeg * Math.PI) / 180;
    strand(
      g,
      [
        [Math.round(cx + Math.cos(rad) * 14), 5, Math.round(cz + Math.sin(rad) * 14)],
        [Math.round(cx + Math.cos(rad) * 11), 12, Math.round(cz + Math.sin(rad) * 11)],
      ],
      castIron,
      2.3,
      MAT_SOLID
    );
  }

  // Round-bellied cast-iron mini cauldron (`lathe`, y = 9..31) with rolled rim & hollow interior
  lathe(
    g,
    cx,
    cz,
    [
      [9, 10],
      [13, 15],
      [20, 17.5],
      [27, 16.5],
      [30, 18.2],
      [31, 17.6],
    ],
    (x, y, z) => (y >= 29 ? ironRim(x, y, z) : castIron(x, y, z)),
    MAT_SOLID
  );
  // Carve cauldron interior bowl above y = 13 and fill to y = 27 with rich simmering juniper venison broth!
  for (let y = 13; y <= 32; y += 1) {
    const innerR = y <= 27 ? 14.8 : 15.6;
    for (let dz = -16; dz <= 16; dz += 1) {
      for (let dx = -16; dx <= 16; dx += 1) {
        const d = Math.hypot(dx, dz);
        if (d > innerR) continue;
        if (y <= 27) {
          const bCol = ((dx + dz) & 3) === 0 ? brothRich : brothDeep;
          g.set(cx + dx, y, cz + dz, bCol(cx + dx, y, cz + dz), MAT_SOLID);
        } else {
          g.set(cx + dx, y, cz + dz, 0);
        }
      }
    }
  }

  // Twin forged open-loop square iron lug handles (`-X` and `+X`, y = 23..29)
  for (const s of [-1, 1]) {
    g.box(cx + s * 17, 23, cz - 4, cx + s * 22, 28, cz + 4, ironRim, MAT_SOLID);
    g.clearBox(cx + s * 18, 24, cz - 2, cx + s * 20, 27, cz + 2);
  }

  // Hearty stew toppings: glazed snow-venison chunks, protruding marrow shank bone, carrots, juniper & pine sprig!
  for (const [vx, vz, rx, ry, rz, isGlazed] of [
    [cx - 5, cz - 3, 4.5, 3.2, 3.8, true],
    [cx + 5, cz + 3, 4.8, 3.4, 4.0, false],
    [cx - 3, cz + 6, 3.8, 2.8, 3.4, true],
  ]) {
    g.ellipsoid(vx, 28, vz, rx, ry, rz, isGlazed ? venisonGlaze : venisonMeat, MAT_SOLID);
  }
  // Protruding snow-venison marrow shank bone
  strand(
    g,
    [
      [cx + 4, 28, cz + 2],
      [cx + 9, 35, cz + 6],
    ],
    marrowBone,
    1.9,
    MAT_SOLID
  );
  g.ellipsoid(cx + 10, 36, cz + 7, 2.4, 2.0, 2.4, marrowBone, MAT_SOLID);

  // Golden root-carrot rounds, frosted indigo juniper berries & pine needles
  for (const [cxR, czR] of [
    [cx + 4, cz - 6],
    [cx - 8, cz + 2],
    [cx + 1, cz + 8],
  ]) {
    g.ellipsoid(cxR, 28, czR, 2.6, 1.4, 2.6, rootCarrot, MAT_SOLID);
  }
  for (const [jx, jz] of [
    [cx - 1, cz - 1],
    [cx - 6, cz - 7],
    [cx + 8, cz - 2],
    [cx - 2, cz + 3],
  ]) {
    g.ellipsoid(jx, 29, jz, 1.5, 1.5, 1.5, juniperBlue, MAT_SOLID);
  }
  strand(g, [[cx - 3, 29, cz - 3], [cx - 8, 31, cz - 5]], pineHerb, 1.0, MAT_SOLID);
  strand(g, [[cx - 3, 29, cz - 3], [cx - 1, 31, cz - 8]], pineHerb, 1.0, MAT_SOLID);

  // Carved aged-pine soup ladle resting from inside stew across cauldron rim!
  g.ellipsoid(cx + 1, 28, cz - 4, 3.4, 1.8, 3.0, agedPine, MAT_SOLID);
  strand(
    g,
    [
      [cx - 1, 28, cz - 5],
      [cx - 12, 32, cz - 14],
      [cx - 20, 35, cz - 20],
    ],
    agedPine,
    1.3,
    MAT_SOLID
  );

  return finalizeGroundedHandle(id, g, ctx);
}

/**
 * 10. c3_it_dish_spiced_rye_firewater_horn_cup (铁座牛角杯北境烈性黑麦烧酒, vs = 0.0056m, strictly 1 DC!)
 * Chamfered black-granite slate coaster with rye bread & cured venison sausage alongside a 3-claw wrought-iron
 * cradle stand holding a sweeping curved polished oxhorn drinking vessel bound with silver-iron rim bands,
 * brimming with golden-amber spiced rye firewater, cinnamon bark quill & juniper sprig.
 */
function buildSpicedRyeFirewaterHornCupV3(id, ctx) {
  // All voxels use MAT_SOLID = 1 -> strictly 1 DrawCall!
  const g = grid(68, 60, 52, 0.0056);
  const blackSlate = ashlarCourse(0x2c313a);
  const slateTrim = ashlarCourse(0x454d5c);
  const wroughtIron = paint('metal', 0x22262e);
  const silverBand = paint('metal', 0xa6b6c9);
  const brassStud = paint('metal', 0xc9963e);
  const hornTip = paint('ashlar', 0x383028);
  const hornMid = paint('ashlar', 0xb8a88a);
  const hornCream = paint('ashlar', 0xe4dac4);
  const firewaterAmber = paint('glaze', 0xd97706);
  const firewaterGlow = paint('glaze', 0xfbbf24);
  const spiceCinnamon = paint('timber', 0x7a3b1e);
  const ryeBread = paint('timber', 0x5c3c22);
  const ryeCrumb = paint('ashlar', 0xa88256);
  const curedSausage = paint('glaze', 0x7d231e);
  const pineSprig = paint('thatch', 0x39704b);

  const cz = 26;

  // Chamfered black-granite slate tasting tray (y = 0..4) + rustic rye bread & cured sausage slices
  stampBevelPlinth(g, 6, 0, 8, 62, 3, 44, 4, blackSlate, MAT_SOLID);
  stampBevelPlinth(g, 9, 3, 11, 59, 4, 41, 3, slateTrim, MAT_SOLID);
  g.ellipsoid(47, 7, 34, 7.5, 3.0, 4.6, ryeBread, MAT_SOLID);
  g.ellipsoid(47, 8, 34, 6.0, 2.4, 3.5, ryeCrumb, MAT_SOLID);
  g.ellipsoid(37, 6, 36, 3.2, 1.6, 3.2, curedSausage, MAT_SOLID);
  g.ellipsoid(41, 7, 37, 3.0, 1.6, 3.0, curedSausage, MAT_SOLID);

  // Wrought black-iron 3-claw cradle stand grounded on slate tray (y = 4..28)
  g.box(16, 4, cz - 8, 38, 6, cz - 5, wroughtIron, MAT_SOLID);
  g.box(16, 4, cz + 5, 38, 6, cz + 8, wroughtIron, MAT_SOLID);
  g.box(23, 4, cz - 7, 31, 7, cz + 7, wroughtIron, MAT_SOLID);
  for (const s of [-1, 1]) {
    strand(
      g,
      [
        [25, 6, cz + s * 6],
        [27, 16, cz + s * 7],
        [29, 25, cz + s * 8],
      ],
      wroughtIron,
      1.8,
      MAT_SOLID
    );
  }
  strand(g, [[19, 6, cz], [17, 14, cz], [16, 19, cz]], wroughtIron, 1.7, MAT_SOLID);

  // Sweeping curved northern oxhorn drinking cup (64 interpolation slices from dark tip `(10, 17)` up to rim `(47, 50)`)
  for (let step = 0; step <= 64; step += 1) {
    const u = step / 64;
    const hx = 10 + u * 36 + Math.sin(u * Math.PI) * 2.5;
    const hy = 18 - Math.sin((1 - u) * Math.PI * 0.5) * 4 + Math.pow(u, 1.35) * 35;
    const r = 1.2 + Math.pow(u, 1.05) * 8.6;
    const col =
      u > 0.88 && u < 0.96
        ? silverBand
        : u > 0.42 && u < 0.49
          ? wroughtIron
          : u < 0.24
            ? hornTip
            : u < 0.58
              ? hornMid
              : hornCream;
    const ir = Math.ceil(r) + 1;
    for (let dz = -ir; dz <= ir; dz += 1) {
      for (let dy = -ir; dy <= ir; dy += 1) {
        for (let dx = -ir; dx <= ir; dx += 1) {
          const d = Math.hypot(dx, dy, dz);
          if (d > r) continue;
          g.set(
            clampIdx(hx + dx, 2, 65),
            clampIdx(hy + dy, 4, 57),
            clampIdx(cz + dz, 2, 49),
            col(Math.round(hx + dx), Math.round(hy + dy), Math.round(cz + dz)),
            MAT_SOLID
          );
        }
      }
    }
  }

  // Hollow tilted horn mouth & fill with glowing golden-amber spiced rye firewater + cinnamon quill & pine sprig!
  const mx = 46;
  const my = 49;
  for (let y = 43; y <= 55; y += 1) {
    for (let dz = -8; dz <= 8; dz += 1) {
      for (let dx = -8; dx <= 8; dx += 1) {
        const d = Math.hypot(dx, dz);
        if (d > 6.8) continue;
        if (y <= 49) {
          const lCol = d < 3.4 && y >= 48 ? firewaterGlow : firewaterAmber;
          g.set(mx + dx, y, cz + dz, lCol(mx + dx, y, cz + dz), MAT_SOLID);
        } else {
          g.set(mx + dx, y, cz + dz, 0);
        }
      }
    }
  }
  // Brass rivet studs around silver mouth collar + cinnamon spice stick & frosted pine garnish
  for (let aDeg = 0; aDeg < 360; aDeg += 60) {
    const rad = (aDeg * Math.PI) / 180;
    const rx = Math.round(mx + Math.cos(rad) * 9.2);
    const rz = Math.round(cz + Math.sin(rad) * 9.2);
    g.set(rx, 47, rz, brassStud(rx, 47, rz), MAT_SOLID);
  }
  strand(g, [[mx + 1, 47, cz + 1], [mx + 6, 56, cz + 4]], spiceCinnamon, 1.1, MAT_SOLID);
  strand(g, [[mx - 2, 49, cz - 2], [mx - 7, 53, cz - 5]], pineSprig, 1.0, MAT_SOLID);

  return finalizeGroundedHandle(id, g, ctx);
}

/**
 * 11. c3_it_relic_unyielding_bastion_iron_seal (铁荆镇北元帅黑铁兵符, vs = 0.0058m)
 * 4-tier molded black-granite & brass-cornered marshal coffer pedestal with crimson velvet cushion and vermilion
 * seal-paste compartment, cradling the two-piece interlocking Black-Iron Wolf-and-Bastion Marshal Tally Seal
 * divided by glowing frost-blue sawtooth rune tally teeth and crowned by a crouching armored Iron-Wolf.
 */
function buildUnyieldingBastionIronSealV3(id, ctx) {
  const g = grid(64, 66, 74, 0.0058);
  const blackGranite = ashlarCourse(0x282d36);
  const graniteTrim = ashlarCourse(0x434b59);
  const crimsonVelvet = paint('silk', 0x8a1c22);
  const cinnabarPaste = paint('glaze', 0xd93829);
  const darkLarch = larchTimber(0x3a2416);
  const blackIron = forgedIronPlate(0x22262e);
  const forgedSteel = forgedIronPlate(0x5b687a);
  const frostSteel = forgedIronPlate(0xa6b7cb);
  const brassMount = forgedIronPlate(0xcf9b42);
  const frostRuneGlow = paint('glaze', 0x60a5fa);
  const emberEye = paint('glaze', 0xff731a);

  const cx = 32;

  // 4-tier molded black-granite & brass-shod appraisal pedestal (y = 0..17)
  stampBevelPlinth(g, 6, 0, 6, 58, 5, 68, 5, blackGranite);
  for (const [bx, bz] of [
    [7, 7],
    [54, 7],
    [7, 64],
    [54, 64],
  ]) {
    g.box(bx, 0, bz, bx + 3, 4, bz + 3, brassMount, MAT_METAL);
  }
  stampBevelPlinth(g, 10, 5, 10, 54, 11, 64, 4, graniteTrim);
  stampBevelPlinth(g, 13, 11, 13, 51, 14, 61, 3, darkLarch);
  // Engraved brass marshal nameplate on front plinth face + crimson velvet cushion
  g.box(22, 6, 63, 42, 10, 65, brassMount, MAT_METAL);
  stampBevelPlinth(g, 15, 14, 15, 49, 17, 59, 2, crimsonVelvet);
  // Front vermilion cinnabar seal-paste recess (`z = 51..57`)
  g.box(24, 16, 51, 40, 18, 57, brassMount, MAT_METAL);
  g.box(26, 17, 52, 38, 18, 56, cinnabarPaste);

  // Interlocking split Black-Iron Bastion Tally Base (`y = 18..30, z = 18..49`) with crenellated rampart walls
  stampBevelPlinth(g, 17, 18, 18, 47, 28, 49, 3, blackIron, MAT_METAL);
  // Fortress bastion merlons around tally base perimeter
  for (let mx = 18; mx <= 44; mx += 5) {
    g.box(mx, 28, 18, mx + 2, 31, 20, forgedSteel, MAT_METAL);
    g.box(mx, 28, 47, mx + 2, 31, 49, forgedSteel, MAT_METAL);
  }
  for (let mz = 21; mz <= 45; mz += 6) {
    g.box(17, 28, mz, 19, 31, mz + 2, forgedSteel, MAT_METAL);
    g.box(45, 28, mz, 47, 31, mz + 2, forgedSteel, MAT_METAL);
  }
  // Precision zigzag sawtooth frost-rune interlocking tally seam splitting Left & Right Marshal Halves!
  for (let z = 18; z <= 49; z += 1) {
    const zig = ((z >> 2) & 1) === 0 ? -1 : 1;
    g.box(cx + zig, 19, z, cx + zig, 31, z, frostRuneGlow, MAT_GLOW);
    g.set(cx - zig, 28, z, brassMount(cx - zig, 28, z), MAT_METAL);
  }

  // Sculpted Crouching Armored Iron-Wolf Crest (`y = 29..62, z = 20..50`) straddling the interlocking tally!
  // Planted clawed iron forepaws (`z = 40..48`) & muscular hind haunches (`z = 21..30`)
  for (const s of [-1, 1]) {
    g.ellipsoid(cx + s * 8, 32, 43, 3.2, 2.6, 4.8, forgedSteel, MAT_METAL);
    for (const clawOff of [-1, 1]) {
      g.box(cx + s * 8 + clawOff, 30, 47, cx + s * 8 + clawOff, 32, 49, frostSteel, MAT_METAL);
    }
    g.ellipsoid(cx + s * 9, 35, 26, 4.0, 4.6, 5.2, blackIron, MAT_METAL);
  }
  // Arched armored wolf torso, layered neck plates & broad shoulder mane
  strand(
    g,
    [
      [cx, 35, 24],
      [cx, 39, 33],
      [cx, 44, 40],
    ],
    blackIron,
    6.4,
    MAT_METAL
  );
  g.ellipsoid(cx, 44, 38, 7.8, 6.5, 5.8, forgedSteel, MAT_METAL);
  // Crenellated dorsal bastion teeth running up the wolf's spine + frost-rune central tally groove
  for (const rz of [24, 29, 34, 38]) {
    g.box(cx - 2, 44, rz, cx + 2, 49, rz + 2, frostSteel, MAT_METAL);
    g.set(cx, 49, rz + 1, frostRuneGlow(cx, 49, rz + 1), MAT_GLOW);
  }
  // Snarling armored wolf skull, fanged muzzle, pricked guard ears & glowing ember eyes (`y = 44..62`)
  g.ellipsoid(cx, 49, 44, 5.8, 5.0, 5.4, blackIron, MAT_METAL);
  g.box(cx - 4, 45, 48, cx + 4, 50, 53, forgedSteel, MAT_METAL);
  g.box(cx - 2, 49, 52, cx + 2, 51, 54, frostSteel, MAT_METAL);
  for (const s of [-1, 1]) {
    g.set(cx + s * 3, 45, 52, frostSteel(cx + s * 3, 45, 52), MAT_METAL);
    g.box(cx + s * 4, 51, 47, cx + s * 5, 52, 49, emberEye, MAT_GLOW);
    strand(
      g,
      [
        [cx + s * 4, 53, 42],
        [cx + s * 6, 61, 40],
      ],
      frostSteel,
      1.6,
      MAT_METAL
    );
  }
  // Swept iron wolf tail curled against rear rampart
  strand(
    g,
    [
      [cx, 35, 22],
      [cx + 4, 38, 18],
      [cx + 7, 43, 19],
    ],
    forgedSteel,
    2.2,
    MAT_METAL
  );

  return finalizeGroundedHandle(id, g, ctx);
}

/* ============================================================================
 * GROUP D: 1 ARTICULATED QUADRUPED COMPANION PET (`vs = 0.014m`, 23 BONES)
 * ========================================================================== */

const MASTIFF_PALETTES = Object.freeze([
  { primary: 0x4e5663, secondary: 0xdbe2eb, under: 0x333942, muzzle: 0x242830, collar: 0x5c3c24, spike: 0xc2d0e0, eye: 0xf59e0b },
  { primary: 0x3a3532, secondary: 0xc8bfb4, under: 0x24201e, muzzle: 0x1a1716, collar: 0x7d2020, spike: 0xd4a24c, eye: 0xfbbf24 },
  { primary: 0x6e6256, secondary: 0xe6dfd5, under: 0x4a4036, muzzle: 0x29231e, collar: 0x4a3120, spike: 0xa6b7cb, eye: 0xeab308 },
]);

/**
 * 12. c3_it_pet_frostspine_watch_mastiff (北境巡防獒犬, `quadruped`, vs = 0.014m, 23 bones, 5 clips)
 * Muscular thick-coated northern garrison guard mastiff wearing a spiked leather anti-wolf neck collar,
 * sculpted across all 18 mandatory `quadruped` bones + 4 articulated digitigrade paws (`0 DETACHED_*`).
 */
function buildFrostspineWatchMastiffV3(id, ctx) {
  const seed = typeof ctx?.variantSeed === 'number' ? Math.trunc(ctx.variantSeed) : 0;
  const pal = MASTIFF_PALETTES[((Math.abs(seed) % MASTIFF_PALETTES.length) + MASTIFF_PALETTES.length) % MASTIFF_PALETTES.length];

  const coatMain = paint('fur', pal.primary);
  const coatDark = paint('fur', pal.under);
  const coatBlaze = paint('fur', pal.secondary);
  const muzzleDark = paint('ashlar', pal.muzzle);
  const collarLeather = paint('timber', pal.collar);
  const spikeSteel = forgedIronPlate(pal.spike);
  const amberIris = paint('glaze', pal.eye);

  const { bone, complete } = rig(id, 0.014, 'quadruped', ctx);
  bone('root', null, [0, 0, 0]);

  // 1. Pelvis (`origin = [0, 28, -14]`) — muscular mastiff hindquarters
  bone('pelvis', 'root', [0, 28, -14], [27, 25, 29], [13, 12, 14], (g, x, y, z) => {
    g.ellipsoid(x, y, z, 9.5, 9.2, 11.5, (u, v, w) => (v < y - 4 ? coatBlaze(u, v, w) : coatMain(u, v, w)));
    g.ellipsoid(x, y + 4, z - 2, 7.5, 5.5, 9.0, coatDark);
  });

  // 2. Torso (`origin = [0, 29, 8]`) — deep barrel chest, cream chest blaze & shaggy winter shoulder ruff
  bone('torso', 'pelvis', [0, 29, 8], [33, 31, 37], [16, 14, 17], (g, x, y, z) => {
    g.ellipsoid(x, y, z, 11.5, 11.2, 15.5, (u, v, w) =>
      v < y - 4 && w > z + 2 ? coatBlaze(u, v, w) : v > y + 5 ? coatDark(u, v, w) : coatMain(u, v, w)
    );
    // Shaggy winter shoulder mane & cream chest shield
    g.ellipsoid(x, y + 3, z + 7, 13.0, 10.5, 8.5, coatDark);
    g.ellipsoid(x, y - 3, z + 11, 7.5, 7.2, 6.0, coatBlaze);
  });

  // 3. Neck (`neck_0`, `origin = [0, 34, 21]`) — thick arched neck + wide spiked leather anti-wolf collar!
  bone('neck_0', 'torso', [0, 34, 21], [29, 27, 23], [14, 10, 8], (g, x, y, z) => {
    strand(g, [[x, y - 2, z - 2], [x, y + 7, z + 8]], coatDark, 8.5);
    g.ellipsoid(x, y - 2, z + 4, 6.5, 6.0, 5.5, coatBlaze);
    // Spiked leather anti-wolf garrison collar wrapping neck
    for (let aDeg = 0; aDeg < 360; aDeg += 8) {
      const rad = (aDeg * Math.PI) / 180;
      const cxC = Math.round(x + Math.sin(rad) * 8.6);
      const cyC = Math.round(y + 3 - Math.cos(rad) * 3.0);
      const czC = Math.round(z + 4 + Math.cos(rad) * 5.8);
      g.box(cxC - 1, cyC - 1, czC - 1, cxC + 1, cyC + 1, czC + 1, collarLeather);
      if (aDeg % 48 === 0) {
        const sx = Math.round(x + Math.sin(rad) * 11.2);
        const sy = Math.round(y + 3 - Math.cos(rad) * 3.8);
        const sz = Math.round(z + 4 + Math.cos(rad) * 8.2);
        strand(g, [[cxC, cyC, czC], [sx, sy, sz]], spikeSteel, 1.0, MAT_METAL);
      }
    }
  });

  // 4. Head (`origin = [0, 42, 30]`) — broad mastiff skull, dark mask, heavy jowls, blunt nose & amber eyes
  bone('head', 'neck_0', [0, 42, 30], [29, 25, 29], [14, 10, 8], (g, x, y, z) => {
    g.ellipsoid(x, y + 1, z + 4, 8.8, 7.8, 8.2, coatMain);
    g.ellipsoid(x, y + 5, z + 3, 6.5, 4.2, 6.5, coatDark);
    // Broad blunt mastiff muzzle & pendulous jowls
    g.ellipsoid(x, y - 2, z + 11, 5.8, 4.8, 6.5, muzzleDark);
    for (const s of [-1, 1]) {
      g.ellipsoid(x + s * 4.5, y - 4, z + 10, 2.8, 3.6, 4.8, muzzleDark);
      // Deep-set amber guard eyes with dark brow & white catchlight
      g.box(x + s * 5 - 1, y + 2, z + 10, x + s * 5 + 1, y + 4, z + 11, amberIris, MAT_GLOW);
      g.set(x + s * 5, y + 3, z + 11, 0x18181b);
      g.set(x + s * 6, y + 4, z + 11, 0xffffff);
    }
    // Wet black nose pad
    g.ellipsoid(x, y, z + 17, 2.8, 2.2, 2.0, 0x141619);
  });

  // 5. Jaw (`origin = [0, 37, 36]`) — articulated lower mandible & white lower canine fangs
  bone('jaw', 'head', [0, 37, 36], [17, 11, 19], [8, 5, 4], (g, x, y, z) => {
    g.ellipsoid(x, y, z + 5, 4.6, 2.6, 6.5, muzzleDark);
    g.box(x - 2, y + 1, z + 3, x + 2, y + 2, z + 9, 0xb85c5c);
    for (const s of [-1, 1]) {
      g.box(x + s * 3, y + 2, z + 9, x + s * 3, y + 4, z + 9, 0xf8fafc);
    }
  });

  // 6-7. Folded thick-furred mastiff guard ears (`ear_L`, `ear_R`)
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    bone(`ear_${side}`, 'head', [s * 8, 46, 33], [13, 15, 13], [6, 9, 6], (g, x, y, z) => {
      strand(
        g,
        [
          [x - s * 1, y, z],
          [x + s * 3, y - 2, z + 2],
          [x + s * 3, y - 7, z + 3],
        ],
        coatDark,
        2.4
      );
    });
  }

  // 8-19. Four articulated legs (`upper`, `lower`, `paw`) grounded cleanly with digitigrade claws
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    for (const front of [true, false]) {
      const prefix = `leg_${front ? 'F' : 'B'}${side}`;
      const pawName = `paw_${front ? 'F' : 'B'}${side}`;
      const hx = s * 8;
      const hz = front ? 15 : -14;
      const kneeZ = front ? 13 : -18;

      bone(`${prefix}_upper`, front ? 'torso' : 'pelvis', [hx, 26, hz], [15, 23, 17], [7, 18, 8], (g, x, y, z) => {
        strand(g, [[x, y + 1, z], [x, y - 12, z + (front ? -2 : -4)]], coatMain, front ? 4.4 : 4.8);
        g.ellipsoid(x, y - 2, z, front ? 4.8 : 5.4, 6.0, 5.2, coatDark);
      });

      bone(`${prefix}_lower`, `${prefix}_upper`, [hx, 14, kneeZ], [13, 19, 15], [6, 14, 7], (g, x, y, z) => {
        strand(g, [[x, y + 1, z], [x, y - 10, z + (front ? 2 : 4)]], coatMain, 3.0);
        g.ellipsoid(x, y - 7, z + (front ? 2 : 3), 2.8, 3.5, 2.8, coatBlaze);
      });

      bone(pawName, `${prefix}_lower`, [hx, 4, hz], [13, 9, 15], [6, 4, 6], (g, x, y, z) => {
        g.ellipsoid(x, y - 1, z + 1, 3.8, 2.8, 4.6, coatBlaze);
        for (const cxClaw of [-2, 0, 2]) {
          g.box(x + cxClaw, y - 3, z + 5, x + cxClaw, y - 2, z + 6, muzzleDark);
        }
      });
    }
  }

  // 20-22. Thick curved northern plumed mastiff tail (`tail_0`, `tail_1`, `tail_2`)
  bone('tail_0', 'pelvis', [0, 31, -25], [15, 17, 17], [7, 7, 12], (g, x, y, z) => {
    strand(g, [[x, y, z + 2], [x, y + 3, z - 7]], coatDark, 3.6);
  });
  bone('tail_1', 'tail_0', [0, 34, -32], [15, 19, 17], [7, 6, 12], (g, x, y, z) => {
    strand(g, [[x, y, z + 2], [x, y + 6, z - 6]], coatMain, 3.8);
  });
  bone('tail_2', 'tail_1', [0, 40, -38], [15, 19, 17], [7, 6, 11], (g, x, y, z) => {
    strand(g, [[x, y, z + 2], [x, y + 7, z - 4]], coatBlaze, 3.0);
  });

  return complete();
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

function makeV3BuildingLayout(entry, spec, bounds) {
  const { a, b, c, d, xMin, zMin, span } = spec;
  const mid = Math.floor((a + b) / 2);
  const X = (i) => +(((i - xMin - span[0] / 2) * BLD_VS)).toFixed(4);
  const Z = (i) => +(((i - zMin - span[2] / 2) * BLD_VS)).toFixed(4);
  const doorClearW = +(27 * BLD_VS).toFixed(4); // 1.6875m >= 1.35m
  const doorClearH = +(39 * BLD_VS).toFixed(4); // 2.4375m > 2.25m
  const wallTopY = +(96 * BLD_VS).toFixed(4); // 6.00m

  const baseCollider = entry.colliders[0];
  const colliders = [];
  const pushWall = (tag, x0, z0, x1, z1, y0 = 0, y1 = wallTopY) => {
    colliders.push(
      Object.freeze({
        ...baseCollider,
        id: `${entry.id}_v3_col_${colliders.length}`,
        tag,
        isTrigger: false,
        bounds: Object.freeze({
          min: Object.freeze({ x: X(x0), y: y0, z: Z(z0) }),
          max: Object.freeze({ x: X(x1), y: y1, z: Z(z1) }),
        }),
      })
    );
  };

  pushWall('wall_masonry', a, c, b + 1, c + 5);
  pushWall('wall_masonry', a, c + 5, a + 5, d - 4);
  pushWall('wall_masonry', b - 4, c + 5, b + 1, d - 4);
  pushWall('wall_masonry', a, d - 4, mid - 13, d + 1);
  pushWall('wall_masonry', mid + 14, d - 4, b + 1, d + 1);
  pushWall('door_lintel', mid - 13, d - 4, mid + 14, d + 1, doorClearH, wallTopY);

  const frozenColliders = Object.freeze(colliders);
  const baseMeta = entry.buildingMeta;
  const baseFloor = baseMeta.floors[0];
  const portals = Object.freeze(
    baseMeta.portals.map((p) =>
      Object.freeze({
        ...p,
        center: Object.freeze({ x: X(mid + 0.5), y: 0, z: Z(d + 1) }),
        width: doorClearW,
        height: doorClearH,
        thresholdY: 0,
      })
    )
  );
  const floors = Object.freeze([
    Object.freeze({ ...baseFloor, bottomY: BLD_ORIGIN_Y, topY: 0 }),
    Object.freeze({
      ...baseFloor,
      id: baseFloor.id + 1,
      floorId: 1,
      bottomY: 2.8125,
      topY: 3.0,
    }),
  ]);

  return {
    bounds,
    colliders: frozenColliders,
    buildingMeta: Object.freeze({
      ...baseMeta,
      stories: 2,
      doorClearWidthM: doorClearW,
      doorClearHeightM: doorClearH,
      floors,
      colliders: frozenColliders,
      portals,
    }),
  };
}

export const IRONTHORN_V3_SPECS = Object.freeze({
  c3_it_bld_crenellated_signal_watchhouse: {
    build: buildCrenellatedSignalWatchhouseV3,
    vs: BLD_VS,
    isBuilding: true,
    a: 18,
    b: 160,
    c: 20,
    d: 132,
    xMin: 0,
    zMin: 0,
    span: [204, 198, 164],
  },
  c3_it_bld_smoked_larch_pelt_storehouse: {
    build: buildSmokedLarchPeltStorehouseV3,
    vs: BLD_VS,
    isBuilding: true,
    a: 20,
    b: 176,
    c: 18,
    d: 136,
    xMin: 0,
    zMin: 0,
    span: [236, 172, 188],
  },
  c3_it_furn_ironbound_pine_feast_bench_table: {
    build: buildIronboundPineFeastBenchTableV3,
    vs: 0.018,
    span: [117, 58, 76],
  },
  c3_it_furn_wolfpelt_bunk_alcove_bed: {
    build: buildWolfpeltBunkAlcoveBedV3,
    vs: 0.0165,
    span: [69, 114, 126],
  },
  c3_it_garment_frostwolf_collar_greatcoat: {
    build: buildFrostwolfCollarGreatcoatV3,
    vs: 0.0082,
    span: [59, 125, 25],
  },
  c3_it_garment_ironthorn_brigandine_greaves: {
    build: buildIronthornBrigandineGreavesV3,
    vs: 0.0072,
    span: [45, 114, 24],
  },
  c3_it_wep_blackiron_bearded_halberd: {
    build: buildBlackironBeardedHalberdV3,
    vs: 0.0092,
    span: [48, 235, 17],
  },
  c3_it_inst_antler_bowed_tagelharpa: {
    build: buildAntlerBowedTagelharpaV3,
    vs: 0.0056,
    span: [55, 135, 22],
  },
  c3_it_dish_juniper_venison_iron_cauldron: {
    build: buildJuniperVenisonIronCauldronV3,
    vs: 0.0058,
    span: [50, 39, 44],
  },
  c3_it_dish_spiced_rye_firewater_horn_cup: {
    build: buildSpicedRyeFirewaterHornCupV3,
    vs: 0.0056,
    span: [55, 58, 35],
  },
  c3_it_relic_unyielding_bastion_iron_seal: {
    build: buildUnyieldingBastionIronSealV3,
    vs: 0.0058,
    span: [53, 63, 63],
  },
  c3_it_pet_frostspine_watch_mastiff: {
    build: buildFrostspineWatchMastiffV3,
    vs: 0.014,
    span: [27, 51, 95],
  },
});

export function upgradeIronthornEntry(entry) {
  if (!entry || entry.craftTier === MASTER) return entry;
  const spec = IRONTHORN_V3_SPECS[entry.id];
  if (!spec) return entry;

  if (spec.isBuilding) {
    const bldBounds = makeBuildingBounds(spec.span);
    const layout = makeV3BuildingLayout(entry, spec, bldBounds);
    const budget = Object.freeze({
      ...entry.budget,
      voxelSizeMeters: spec.vs,
    });
    return Object.freeze({
      ...entry,
      craftTier: MASTER,
      bounds: layout.bounds,
      colliders: layout.colliders,
      buildingMeta: layout.buildingMeta,
      budget,
      budgetVariant: entry,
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

  const bounds = makeGroundedBounds(spec.span, spec.vs);
  const colliders = Object.freeze(
    entry.colliders.map((c) =>
      c.bounds
        ? Object.freeze({
            ...c,
            bounds,
          })
        : c
    )
  );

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
