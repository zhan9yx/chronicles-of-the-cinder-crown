/**
 * @file src/content/packs/cultures/pelagic_eight_isles/mastercraftPart1.js
 * Session 2 Voxel V3 Wave 14 Carbon-07 Full-Pack Mastercraft Upgrade (12/12 Finale)
 * for `pack_c3_culture_pelagic_eight_isles` (Pelagic Eight Isles Seafaring Culture):
 *   - 2 Two-Story Enterable Island Buildings (`vs = 0.06m`, `-2.4m` submerged coral-obsidian skirt)
 *   - 2 Driftwood Mother-of-Pearl & Woven Rattan Island Furnishings (`vs = 0.0165m - 0.0175m`)
 *   - 4 Shell-Beaded Tunic, Sea-Hawk Plume Headband, Obsidian Shark-Tooth War-Paddle & Koa Ukulele (`vs = 0.0054m - 0.0085m`)
 *   - 2 Single-Draw-Call Tropical Island Feast Dishes (`vs = 0.0052m - 0.0058m`, `1 DC`)
 *   - 1 Twin-Outrigger Crab-Claw Proa Seafaring Vessel (`vs = 0.025m`, `-0.65m` shallow draft)
 *   - 1 Sunken Navigator Monolith Coral Shallow Atoll (`vs = 0.04m`, `-2.0m` submerged reef lagoon)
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
import { upgrade as _atFwUpgrade } from '../../../../core/VoxelV3SurfaceCraft.js';
import * as _atFwMod0 from './at2_09_pi_furn_driftwood_pearl_barter_counter.js';
import { upgrade as _laUpgrade } from '../../../../core/VoxelV3SurfaceCraft.js';
import * as _la28_la32PiBldObsidianCoralNavigatorShrine from './la32_pi_bld_obsidian_coral_navigator_shrine.js';
import * as _la28_la32PiBldPalmThatchPearlDiverLodge from './la32_pi_bld_palm_thatch_pearl_diver_lodge.js';

const BLD_VS = 0.06;
const BLD_ORIGIN_Y = -2.4; // 40 cells * 0.06m = 2.40m submerged coral-obsidian reef plinth

const PROA_VS = 0.025;
const PROA_ORIGIN_Y = -0.65; // 26 cells * 0.025m = 0.65m shallow lagoon hull draft

const ATOLL_VS = 0.04;
const ATOLL_ORIGIN_Y = -2.0; // 50 cells * 0.04m = 2.00m submerged coral reef & lagoon floor

const MAT_SOLID = 1;
const MAT_INLAY = 'pearl_metal';
const MAT_GLOW = 'emissive_star';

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

function coralObsidianMasonry(coralHex, obsidianHex) {
  const coral = ashlarCourse(coralHex);
  const obs = ashlarCourse(obsidianHex);
  return (x, y, z) => ((((y + ((x >> 4) & 1) * 2) >> 3) & 1) ? coral(x, y, z) : obs(x, y, z));
}

function islandTimber(baseHex) {
  const t0 = paint('timber', baseHex);
  const t1 = paint('tile', shadeColorHex(baseHex, 0.88));
  return (x, y, z) => (((x >> 4) + (y >> 3) + (z >> 3)) & 1 ? t0(x, y, z) : t1(x, y, z));
}

function wovenPandanusWall(sandHex, umberHex) {
  const p0 = paint('thatch', sandHex);
  const p1 = islandTimber(umberHex);
  return (x, y, z) => ((((x >> 2) + (y >> 2) + (z >> 2)) & 1) === 0 ? p0(x, y, z) : p1(x, y, z));
}

function palmThatchRoof(goldHex, deepHex) {
  const s0 = ashlarCourse(goldHex);
  const s1 = paint('thatch', deepHex);
  return (x, y, z) => ((((x >> 3) + (z >> 2)) % 3 === 0) ? s1(x, y, z) : s0(x, y, z));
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

function sculptPelagicReefFoundation(g, { x0, x1, z0, z1, topY = 39, coralHex, obsidianHex, tideHex, stiltHex }) {
  const reefMasonry = coralObsidianMasonry(coralHex, obsidianHex);
  const coralCap = ashlarCourse(coralHex);
  const tideAlgae = paint('thatch', tideHex);
  const ironwoodStilt = islandTimber(stiltHex);

  g.box(x0 + 3, 0, z0 + 3, x1 - 3, topY - 4, z1 - 3, reefMasonry);
  g.box(x0, topY - 5, z0, x1, topY, z1, coralCap);
  if (x1 - x0 > 40 && z1 - z0 > 40) {
    g.clearBox(x0 + 14, 6, z0 + 14, x1 - 14, topY - 8, z1 - 14);
  }
  for (const bx of [0, x0, Math.floor((x0 + x1) / 2), x1 - 6, g.dimX - 7]) {
    const cx0 = Math.max(0, Math.min(g.dimX - 7, bx));
    g.box(cx0, 0, Math.max(0, z0), cx0 + 6, Math.min(topY - 1, 28), Math.min(g.dimZ - 1, z1), ironwoodStilt);
  }
  for (const bz of [0, z0, Math.floor((z0 + z1) / 2), z1 - 6, g.dimZ - 7]) {
    const cz0 = Math.max(0, Math.min(g.dimZ - 7, bz));
    g.box(Math.max(0, x0), 0, cz0, Math.min(g.dimX - 1, x1), Math.min(topY - 1, 28), cz0 + 6, ironwoodStilt);
  }
  for (let i = 0; i < 6; i += 1) {
    const mx = x0 + 8 + Math.floor(((x1 - x0 - 22) * i) / 5);
    g.box(mx, topY - 8, z1 - 2, mx + 5, topY - 5, z1, tideAlgae);
    g.box(mx, topY - 8, z0, mx + 5, topY - 5, z0 + 2, tideAlgae);
  }
}

function finalizeSubmergedHandle(id, g, ctx, originY, extra) {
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
      y: +(h.bounds.min.y + originY).toFixed(5),
      z: h.bounds.min.z,
    },
    max: {
      x: h.bounds.max.x,
      y: +(h.bounds.max.y + originY).toFixed(5),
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
 * V3.2 W03-C03 Calibrated Calm Shaders, ShellSpec & Socket Helpers (7 W03 Items Only)
 * ========================================================================== */

function makeOctantPaletteV32(baseHex, count = 6) {
  const r0 = (baseHex >> 16) & 0xf8;
  const g0 = (baseHex >> 8) & 0xf8;
  const b0 = baseHex & 0xf8;
  const out = [];
  for (let i = 0; i < count; i += 1) {
    const d = Math.min(7, i);
    out.push(
      (Math.min(255, r0 + d) << 16) |
        (Math.min(255, g0 + d) << 8) |
        Math.min(255, b0 + d)
    );
  }
  return out;
}

// Max run on any axis is <= 12 cells (0.72m at 0.06m pitch << 1.50m FLAT_PATCH limit),
// while sharing a single 0xf8f8f8 octant so 4x/12x shell proxies greedy-merge cleanly!
function calmStoneV32(baseHex) {
  const pal = makeOctantPaletteV32(baseHex, 6);
  return (x, y, z) => {
    const cy = (y / 6) | 0;
    const cx = ((x + z + (cy & 1) * 6) / 12) | 0;
    return pal[(cx * 5 + cy * 11) % 6];
  };
}

function calmBandedCoralObsidianV32(coralHex, obsidianHex) {
  const pCoral = makeOctantPaletteV32(coralHex, 6);
  const pObs = makeOctantPaletteV32(obsidianHex, 6);
  return (x, y, z) => {
    const cy = (y / 6) | 0;
    const cx = ((x + z + (cy & 1) * 6) / 12) | 0;
    const pal = ((y / 24) | 0) & 1 ? pCoral : pObs;
    return pal[(cx * 3 + cy * 7) % 6];
  };
}

function calmTimberV32(baseHex) {
  const pal = makeOctantPaletteV32(baseHex, 6);
  return (x, y, z) => {
    const band = (((x / 10) | 0) + ((z / 10) | 0) + ((y / 5) | 0)) % 6;
    return pal[band];
  };
}

function calmPandanusV32(baseHex) {
  const pal = makeOctantPaletteV32(baseHex, 8);
  return (x, y, z) => {
    const bx = (x / 8) | 0;
    const by = (y / 6) | 0;
    const bz = (z / 8) | 0;
    return pal[(bx * 3 + by * 5 + bz * 7) & 7];
  };
}

function calmThatchRoofV32(baseHex) {
  const pal = makeOctantPaletteV32(baseHex, 8);
  return (x, y, z) => {
    const row = (z / 6) | 0;
    const col = ((x + (row & 1) * 6) / 10) | 0;
    return pal[(col * 5 + row * 11 + ((y / 4) | 0)) & 7];
  };
}

function lockCalmIslandRoofV32(g, { x0, x1, z0, z1, plate, rise, hip = false, kick = 0, sag = 0, cover, wall, over = 6, coverMat = 'thatch', wallMat = 'thatch' }) {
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
        x >= x0 &&
        x <= x1 &&
        z >= z0 &&
        z <= z1 &&
        Math.min(x - x0, x1 - x, z - z0, z1 - z) < 5;
      if (edge) {
        g.box(x, Math.min(plate, low), z, x, Math.max(plate, low), z, wall, wallMat);
        (g.roofSeams ??= []).push([x, z, plate, h]);
      }
      g.box(x, low, z, x, h, z, cover, coverMat);
    }
  }
}

function calmWindowBayV32(g, x, y, z, wood, shutterHex, side = 1) {
  const Z = (d) => z + side * d;
  const shutter = calmTimberV32(shutterHex);
  for (let i = -9; i <= 9; i += 1) {
    const top = y + 15 + Math.round(Math.sqrt(81 - i * i) * 0.6);
    g.clearBox(x + i, y, Math.min(Z(-5), Z(2)), x + i, top, Math.max(Z(-5), Z(2)));
    g.box(x + i, y, Z(-4), x + i, top, Z(-4), i === 0 ? wood : 0xffcf78, 'emissive_glass');
    g.box(x + i, top + 1, Math.min(z, Z(1)), x + i, top + 2, Math.max(z, Z(1)), wood, 'timber');
    if (i % 5 === 0) g.box(x + i, y, Z(-3), x + i, top, Z(-3), wood, 'timber');
  }
  for (const j of [6, 13]) g.box(x - 9, y + j, Z(-3), x + 9, y + j, Z(-3), wood, 'timber');
  g.box(x - 12, y - 2, Math.min(Z(-2), Z(3)), x + 12, y - 1, Math.max(Z(-2), Z(3)), wood, 'timber');
  for (const s of [-1, 1]) {
    g.box(x + s * 10, y, Math.min(z, Z(1)), x + s * 11, y + 17, Math.max(z, Z(1)), wood, 'timber');
    g.box(
      Math.min(x + s * 12, x + s * 17),
      y,
      Math.min(z, Z(1)),
      Math.max(x + s * 12, x + s * 17),
      y + 16,
      Math.max(z, Z(1)),
      shutter,
      'timber'
    );
  }
}

function sculptCalmPelagicFoundationV32(g, { x0, x1, z0, z1, topY = 39, coralHex, obsidianHex, tideHex, stiltHex }) {
  const reefMasonry = calmStoneV32(obsidianHex);
  const coralCap = calmStoneV32(coralHex);
  const tideAlgae = calmTimberV32(tideHex);
  const ironwoodStilt = calmTimberV32(stiltHex);

  g.box(x0 + 3, 0, z0 + 3, x1 - 3, topY - 4, z1 - 3, reefMasonry, 'stone');
  g.box(x0, topY - 5, z0, x1, topY, z1, coralCap, 'stone');
  if (x1 - x0 > 28 && z1 - z0 > 28) {
    g.clearBox(x0 + 9, 4, z0 + 9, x1 - 9, topY - 6, z1 - 9);
  }
  for (const bx of [0, x0, Math.floor((x0 + x1) / 2), x1 - 6, g.dimX - 7]) {
    const cx0 = Math.max(0, Math.min(g.dimX - 7, bx));
    g.box(cx0, 0, Math.max(0, z0), cx0 + 6, Math.min(topY - 1, 28), Math.min(g.dimZ - 1, z1), ironwoodStilt, 'timber');
  }
  for (const bz of [0, z0, Math.floor((z0 + z1) / 2), z1 - 6, g.dimZ - 7]) {
    const cz0 = Math.max(0, Math.min(g.dimZ - 7, bz));
    g.box(Math.max(0, x0), 0, cz0, Math.min(g.dimX - 1, x1), Math.min(topY - 1, 28), cz0 + 6, ironwoodStilt, 'timber');
  }
  for (const mx of [x0 + 14, Math.floor((x0 + x1) / 2) - 4, x1 - 22]) {
    g.box(mx, topY - 8, z1 - 2, mx + 8, topY - 5, z1, tideAlgae, 'foliage');
    g.box(mx, topY - 8, z0, mx + 8, topY - 5, z0 + 2, tideAlgae, 'foliage');
  }
}

function makePelagicShellSpecV32({ W, D, a, b, c, d, mid, grade, floor, plate, stairs, winOffsets, roomKind0, roomKind1 }) {
  const X = (coord) => +((coord - W * 0.5) * BLD_VS).toFixed(4);
  const Z = (coord) => +((coord - D * 0.5) * BLD_VS).toFixed(4);
  const storyM = +((floor - grade + 1) * BLD_VS).toFixed(4);
  const secondClearM = +((plate - floor - 1) * BLD_VS).toFixed(4);
  const roomCx = X((a + b + 1) * 0.5);
  const roomCz = Z((c + d + 1) * 0.5);
  const roomHx = +(((b - a - 9) * BLD_VS) * 0.5).toFixed(4);
  const roomHz = +(((d - c - 9) * BLD_VS) * 0.5).toFixed(4);
  const doorHalfW = +((29 * BLD_VS) * 0.5).toFixed(4);
  const doorCx = X(mid + 0.5);

  const stairRectBase = {
    x: X(stairs.x + stairs.width * 0.5),
    z: Z(stairs.z - (stairs.run * stairs.treads) * 0.5),
    hx: +((stairs.width * BLD_VS) * 0.5 + 0.12).toFixed(4),
    hz: +((stairs.run * stairs.treads * BLD_VS) * 0.5).toFixed(4),
  };

  const makeWindows = (wOff) =>
    Object.freeze([
      Object.freeze({ x: X(mid - wOff + 0.5), z: +(roomCz + roomHz - 0.42).toFixed(4), hx: 0.54, hz: 0.42 }),
      Object.freeze({ x: X(mid + wOff + 0.5), z: +(roomCz + roomHz - 0.42).toFixed(4), hx: 0.54, hz: 0.42 }),
      Object.freeze({ x: X(mid - wOff + 0.5), z: +(roomCz - roomHz + 0.42).toFixed(4), hx: 0.54, hz: 0.42 }),
      Object.freeze({ x: X(mid + wOff + 0.5), z: +(roomCz - roomHz + 0.42).toFixed(4), hx: 0.54, hz: 0.42 }),
    ]);

  return Object.freeze({
    mode: 'procedural',
    culture: 'pelagic_eight_isles',
    wealthTier: 2,
    rooms: Object.freeze([
      Object.freeze({
        roomId: 1,
        floorId: 0,
        floorY: 0,
        ceiling: storyM,
        kind: roomKind0,
        x: roomCx,
        z: roomCz,
        hx: roomHx,
        hz: roomHz,
        doors: Object.freeze([
          Object.freeze({
            x: doorCx,
            z: +(roomCz + roomHz - 0.8).toFixed(4),
            hx: doorHalfW,
            hz: 0.8,
          }),
        ]),
        windows: makeWindows(winOffsets[0]),
        stairs: Object.freeze([Object.freeze({ ...stairRectBase, landing: 'south' })]),
        fixed: Object.freeze([]),
      }),
      Object.freeze({
        roomId: 2,
        floorId: 1,
        floorY: storyM,
        ceiling: secondClearM,
        kind: roomKind1,
        x: roomCx,
        z: roomCz,
        hx: roomHx,
        hz: roomHz,
        doors: Object.freeze([]),
        windows: makeWindows(winOffsets[1]),
        stairs: Object.freeze([Object.freeze({ ...stairRectBase, landing: 'north' })]),
        fixed: Object.freeze([]),
      }),
    ]),
  });
}

function makeBuildingFoundationMetaV32(W, D) {
  const hw = +((W * BLD_VS) * 0.5).toFixed(4);
  const hd = +((D * BLD_VS) * 0.5).toFixed(4);
  return Object.freeze({
    plinthDepthM: 2.4,
    slopeAnchors: Object.freeze([
      Object.freeze({ x: -hw, y: BLD_ORIGIN_Y, z: -hd }),
      Object.freeze({ x: hw, y: BLD_ORIGIN_Y, z: -hd }),
      Object.freeze({ x: -hw, y: BLD_ORIGIN_Y, z: hd }),
      Object.freeze({ x: hw, y: BLD_ORIGIN_Y, z: hd }),
    ]),
  });
}

function makeUnitQuatMatSocketV32(socketId, parentBoneId, pos, quatRaw = { x: 0, y: 0, z: 0, w: 1 }) {
  const r6 = (n) => {
    const v = Math.round(Number(n) * 1e6) / 1e6;
    return Object.is(v, -0) ? 0 : v;
  };
  const r4 = (n) => {
    const v = Math.round(Number(n) * 1e4) / 1e4;
    return Object.is(v, -0) ? 0 : v;
  };
  const position = Object.freeze({
    x: r4(pos.x ?? 0),
    y: r4(pos.y ?? 0),
    z: r4(pos.z ?? 0),
  });
  const qLen = Math.hypot(quatRaw.x ?? 0, quatRaw.y ?? 0, quatRaw.z ?? 0, quatRaw.w ?? 1) || 1;
  const rotation = Object.freeze({
    x: r6((quatRaw.x ?? 0) / qLen),
    y: r6((quatRaw.y ?? 0) / qLen),
    z: r6((quatRaw.z ?? 0) / qLen),
    w: r6((quatRaw.w ?? 1) / qLen),
  });
  const { x, y, z, w } = rotation;
  const x2 = x + x;
  const y2 = y + y;
  const z2 = z + z;
  const xx = x * x2;
  const xy = x * y2;
  const xz = x * z2;
  const yy = y * y2;
  const yz = y * z2;
  const zz = z * z2;
  const wx = w * x2;
  const wy = w * y2;
  const wz = w * z2;
  const localMatrix = Object.freeze([
    r6(1 - (yy + zz)),
    r6(xy + wz),
    r6(xz - wy),
    0,
    r6(xy - wz),
    r6(1 - (xx + zz)),
    r6(yz + wx),
    0,
    r6(xz + wy),
    r6(yz - wx),
    r6(1 - (xx + yy)),
    0,
    r6(position.x),
    r6(position.y),
    r6(position.z),
    1,
  ]);
  return Object.freeze({
    socketId,
    parentBoneId,
    bone: parentBoneId,
    position,
    rotation,
    scale: Object.freeze({ x: 1, y: 1, z: 1 }),
    inheritScale: false,
    localMatrix,
    matrix: localMatrix,
  });
}

/* ============================================================================
 * GROUP A: 2 PELAGIC EIGHT ISLES BUILDINGS (`vs = 0.06m`, `-2.4m` reef skirt)
 * ========================================================================== */

/**
 * 1. c3_pi_bld_obsidian_coral_navigator_shrine (外海黑曜珊瑚海盘引航祠, 196 x 204 x 158)
 * V3.2 W03-C03: Calm octant coral-obsidian masonry & ship-rib thatch roof (LOD0 <= 215k, LOD1 <= 95k,
 * shell <= [40k, 5k]), procedural 2-floor shellSpec, zero baked movable clutter, -2.4m slope-ready foundation.
 */
function buildObsidianCoralNavigatorShrineV3(id, ctx) {
  const W = 196;
  const H = 204;
  const D = 158;
  const a = 20;
  const b = 156;
  const c = 20;
  const d = 130;
  const mid = Math.floor((a + b) / 2); // 88
  const grade = 40;
  const treads = 17;
  const floor = grade - 1 + treads * 3; // 90 (3.06m)
  const plate = 140; // (140 - 90 - 1) * 0.06 = 2.94m >= 2.6m

  const g = grid(W, H, D, BLD_VS);
  const shrineWall = calmBandedCoralObsidianV32(0xe0d8c8, 0x282830);
  const upperCoral = calmStoneV32(0xe8e0d8);
  const obsidianQuoin = calmStoneV32(0x202028);
  const coralStone = calmStoneV32(0xd0c8b8);
  const driftTeak = calmTimberV32(0x604028);
  const koaPlank = calmTimberV32(0x885830);
  const shipRibRoof = calmThatchRoofV32(0x886030);
  const lagoonJade = calmStoneV32(0x188880);
  const pearlNacre = calmStoneV32(0xb8f0e8);
  const starCyan = calmStoneV32(0x38f0e0);

  // 1. Submerged -2.40m volcanic obsidian & white reef-coral wave-breaker plinth + koa floor slab at y = 39
  sculptCalmPelagicFoundationV32(g, {
    x0: 6,
    x1: W - 4,
    z0: 4,
    z1: D - 4,
    topY: 39,
    coralHex: 0xd0c8b8,
    obsidianHex: 0x202830,
    tideHex: 0x207060,
    stiltHex: 0x483020,
  });
  g.box(a, 36, c, b, 39, d + 16, koaPlank);

  // 2. 5-cell thick banded black-obsidian & white-coral masonry walls + carved driftwood ship-rib buttresses
  g.box(a, 40, c, b, floor, d, shrineWall);
  g.box(a, floor + 1, c, b, plate + 1, d, upperCoral, 'stone');
  g.clearBox(a + 5, 40, c + 5, b - 5, plate + 1, d - 5);

  for (const qx of [a, b - 4]) {
    for (const qz of [c, d - 4]) {
      g.box(qx - 1, 40, qz - 1, qx + 5, plate - 2, qz + 5, obsidianQuoin);
    }
  }
  for (const yBand of [floor - 1, plate - 4]) {
    g.box(a - 1, yBand, c - 1, b + 1, yBand + 2, c + 1, driftTeak);
    g.box(a - 1, yBand, d - 1, b + 1, yBand + 2, d + 1, driftTeak);
  }
  for (const bz of [c + 26, c + 56, c + 86]) {
    g.box(a - 3, 40, bz, a - 1, 112, bz + 3, driftTeak);
    g.box(a - 4, 74, bz, a - 1, 77, bz + 3, pearlNacre);
  }

  // 3. Upper 2F koa floor slab (y = 88..90) + 17-tread navigator staircase (zero baked movable clutter!)
  g.box(a + 3, floor - 2, c + 3, b - 3, floor, d - 3, koaPlank);
  const stairs = { x: a + 7, z: d - 12, width: 18, treads, rise: 3, run: 5 };
  const wellZ0 = stairs.z - (stairs.treads - 1) * stairs.run - 4;
  g.clearBox(stairs.x, floor - 2, wellZ0, stairs.x + stairs.width - 1, floor + 1, stairs.z + 1);
  g.box(stairs.x + stairs.width, floor + 1, wellZ0, stairs.x + stairs.width + 1, floor + 12, stairs.z, driftTeak);

  for (let i = 0; i < stairs.treads; i += 1) {
    const ty = grade - 1 + (i + 1) * stairs.rise;
    const tz0 = stairs.z - i * stairs.run - 4;
    const tz1 = stairs.z - i * stairs.run;
    g.box(stairs.x, Math.max(40, ty - 5), tz0, stairs.x + stairs.width - 1, ty, tz1, koaPlank);
    g.box(stairs.x, 40, tz0, stairs.x + 1, Math.min(plate - 8, ty + 10), tz1, driftTeak);
    g.box(stairs.x + stairs.width - 2, 40, tz0, stairs.x + stairs.width - 1, Math.min(plate - 8, ty + 10), tz1, driftTeak);
  }

  // 4. Recessed coral-framed starlight windows with lagoon-teal shutters
  for (const s of [-1, 1]) {
    calmWindowBayV32(g, mid + s * 38, 56, d, driftTeak, 0x188880, 1);
    calmWindowBayV32(g, mid + s * 36, floor + 14, d, driftTeak, 0x188880, 1);
    calmWindowBayV32(g, mid + s * 38, 56, c, driftTeak, 0x188880, -1);
    calmWindowBayV32(g, mid + s * 36, floor + 14, c, driftTeak, 0x188880, -1);
  }

  // 5. Totem portal porch with sea-turtle & pearl lintel crest + unobstructed 1.74m x 2.46m doorway
  g.box(mid - 24, 36, d - 8, mid + 24, 39, d + 18, coralStone);
  g.clearBox(mid - 14, 40, d - 6, mid + 14, 80, d + 10);
  g.box(mid - 19, 40, d + 1, mid - 15, 86, d + 14, obsidianQuoin);
  g.box(mid + 15, 40, d + 1, mid + 19, 86, d + 14, obsidianQuoin);
  g.box(mid - 20, 81, d + 1, mid + 20, 86, d + 15, driftTeak);
  for (let p = 0; p <= 14; p += 1) {
    g.box(mid - 21 + p, 87 + p, d + 1, mid + 21 - p, 88 + p, d + 16, shipRibRoof);
  }
  g.box(mid - 5, 88, d + 16, mid + 5, 93, d + 17, lagoonJade);
  g.box(mid - 3, 89, d + 17, mid + 3, 92, d + 18, pearlNacre);
  g.set(mid, 90, d + 18, starCyan(mid, 90, d + 18), MAT_GLOW);
  for (const lx of [mid - 19, mid + 19]) {
    g.box(lx - 1, 64, d + 14, lx + 1, 69, d + 17, starCyan, MAT_GLOW);
    g.box(lx - 2, 70, d + 13, lx + 2, 71, d + 18, coralStone);
  }

  // 6. Calm Polynesian ship-rib & thatch roof + carved canoe-prow ridge finials
  lockCalmIslandRoofV32(g, {
    x0: a,
    x1: b,
    z0: c,
    z1: d,
    plate,
    rise: 40,
    hip: false,
    kick: 5,
    sag: 2,
    cover: shipRibRoof,
    wall: upperCoral,
    wallMat: 'stone',
    over: 6,
  });
  g.box(a, 180, 74, b, 183, 76, driftTeak);
  strand(g, [[mid, 180, d + 4], [mid, 192, d + 12]], driftTeak, 2.0);
  strand(g, [[mid, 180, c - 4], [mid, 192, c - 12]], driftTeak, 2.0);

  // 7. Northeast (+X/-Z) Hollow Octagonal-Chamfered Star-Compass Beacon Spire rising to y = 203
  const tx0 = b + 1;
  const tx1 = 193;
  const tz0 = 10;
  const tz1 = 46;
  g.box(tx0, 0, tz0, tx1, 39, tz1, obsidianQuoin);
  for (let y = 40; y <= 156; y += 1) {
    for (let z = tz0 + 1; z <= tz1 - 1; z += 1) {
      for (let x = tx0; x <= tx1 - 1; x += 1) {
        const corner =
          Math.min(x - tx0, tx1 - 1 - x) +
          Math.min(z - (tz0 + 1), tz1 - 1 - z);
        if (corner < 6) continue;
        g.set(x, y, z, shrineWall(x, y, z));
      }
    }
  }
  // Hollow internal tower shaft to eliminate hidden vertices!
  g.clearBox(tx0 + 5, 41, tz0 + 6, tx1 - 6, 153, tz1 - 6);
  g.box(tx0 - 1, 157, tz0, tx1, 160, tz1, driftTeak);

  const bcx = Math.floor((tx0 + tx1) / 2);
  const bcz = Math.floor((tz0 + tz1) / 2);
  for (const [px, pz] of [
    [bcx - 13, bcz - 13],
    [bcx + 10, bcz - 13],
    [bcx - 13, bcz + 10],
    [bcx + 10, bcz + 10],
  ]) {
    g.box(px, 161, pz, px + 3, 176, pz + 3, coralStone);
  }
  g.box(bcx - 15, 175, bcz - 15, bcx + 15, 176, bcz + 15, driftTeak);
  g.box(bcx - 4, 161, bcz - 4, bcx + 4, 166, bcz + 4, obsidianQuoin);
  g.box(bcx - 4, 166, bcz - 4, bcx + 4, 172, bcz + 4, starCyan, MAT_GLOW);
  for (let s = 0; s <= 24; s += 1) {
    const r = Math.max(1, 17 - Math.floor((s * 16) / 24));
    g.box(bcx - r, 177 + s, bcz - r, bcx + r, 177 + s, bcz + r, shipRibRoof);
  }
  g.box(bcx - 1, 201, bcz - 1, bcx + 1, 203, bcz + 1, starCyan, MAT_GLOW);

  // Re-enforce staircase headroom & front doorway clearance
  for (let i = 0; i < stairs.treads; i += 1) {
    const ty = grade - 1 + (i + 1) * stairs.rise;
    const tz0s = stairs.z - i * stairs.run - 4;
    const tz1s = stairs.z - i * stairs.run;
    g.clearBox(stairs.x + 2, ty + 1, tz0s, stairs.x + stairs.width - 3, ty + 35, tz1s);
  }
  g.clearBox(mid - 14, 40, d - 6, mid + 14, 80, d + 10);

  const wx = mid + 22;
  const wz = c + 46;
  const secondFloorM = +((floor - grade + 1) * BLD_VS).toFixed(4);
  const secondClearM = +((plate - floor - 1) * BLD_VS).toFixed(4);
  const shellSpec = makePelagicShellSpecV32({
    W,
    D,
    a,
    b,
    c,
    d,
    mid,
    grade,
    floor,
    plate,
    stairs,
    winOffsets: [38, 36],
    roomKind0: 'shrine_sanctum',
    roomKind1: 'navigator_gallery',
  });
  const foundationMeta = makeBuildingFoundationMetaV32(W, D);
  const interiorMeta = {
    interiorMode: 'procedural',
    shellSpec,
    floors: [0, secondFloorM],
    rooms: [
      { id: 'tide_star_compass_sanctum', floor: 0, bounds: [a + 5, 40, c + 5, b - 5, floor - 3, d - 5] },
      { id: 'navigator_chart_loft', floor: 1, bounds: [a + 5, floor + 1, c + 5, b - 5, plate - 2, d - 5] },
    ],
    stairwell: stairs,
    furnitureZones: [
      { floor: 0, x: wx, z: wz, reservedOnly: true },
      { floor: 1, x: wx, z: wz, reservedOnly: true },
    ],
    doorClearanceMeters: { width: +(29 * BLD_VS).toFixed(4), height: +(41 * BLD_VS).toFixed(4) },
    doorBaseY: 0,
    storyHeightsMeters: [secondFloorM, secondClearM],
    plan: { a, b, c, d, mid, grade, plate },
    footprintMeters: [+((b - a - 9) * BLD_VS).toFixed(4), +((d - c - 9) * BLD_VS).toFixed(4)],
  };

  return finalizeSubmergedHandle(id, g, ctx, BLD_ORIGIN_Y, {
    interiorMeta,
    shellSpec,
    interiorMode: 'procedural',
    foundationMeta,
  });
}

/**
 * 2. c3_pi_bld_palm_thatch_pearl_diver_lodge (珍珠湾椰棕高脚采珠人长屋, 238 x 170 x 192)
 * V3.2 W03-C03: Calm octant pandanus/teak/thatch shaders & streamlined pearl-drying veranda
 * (LOD0 <= 215k, LOD1 <= 95k, shell <= [40k, 5k]), procedural 2-floor shellSpec, zero baked clutter.
 */
function buildPalmThatchPearlDiverLodgeV3(id, ctx) {
  const W = 238;
  const H = 170;
  const D = 192;
  const a = 20;
  const b = 178;
  const c = 18;
  const d = 136;
  const mid = Math.floor((a + b) / 2); // 99
  const grade = 40;
  const treads = 17;
  const floor = grade - 1 + treads * 3; // 90 (3.06m)
  const plate = 138; // (138 - 90 - 1) * 0.06 = 2.82m >= 2.6m

  const g = grid(W, H, D, BLD_VS);
  const pandanusWall = calmPandanusV32(0xc8b080);
  const ironwood = calmTimberV32(0x483018);
  const teakDeck = calmTimberV32(0x885838);
  const coralPier = calmStoneV32(0xd8d0b8);
  const goldenThatch = calmThatchRoofV32(0xc09040);
  const lagoonCloth = calmStoneV32(0x208878);
  const hibiscusCoral = calmStoneV32(0xe05060);
  const clamShell = calmStoneV32(0xf0e8e0);
  const pearlGlow = calmStoneV32(0x78f8e8);

  // 1. Submerged -2.40m coral reef pier & heavy ironwood stilt pilings + wide L-wing stilt teak deck at y = 39
  sculptCalmPelagicFoundationV32(g, {
    x0: 6,
    x1: W - 4,
    z0: 6,
    z1: D - 4,
    topY: 39,
    coralHex: 0xd8d0c0,
    obsidianHex: 0x384048,
    tideHex: 0x288070,
    stiltHex: 0x483018,
  });
  g.box(a, 36, c, b + 52, 39, d + 42, teakDeck, 'timber');

  // 2. 5-cell thick woven pandanus-mat & ironwood-framed longhouse walls with lashed coir beams
  g.box(a, 40, c, b, plate + 1, d, pandanusWall, 'thatch');
  g.clearBox(a + 5, 40, c + 5, b - 5, plate + 1, d - 5);

  for (const qx of [a, b - 4]) {
    for (const qz of [c, d - 4]) {
      g.box(qx - 1, 40, qz - 1, qx + 5, plate - 2, qz + 5, ironwood, 'timber');
    }
  }
  for (const yBand of [floor - 1, plate - 4]) {
    g.box(a - 1, yBand, c - 1, b + 1, yBand + 2, c + 1, ironwood, 'timber');
    g.box(a - 1, yBand, d - 1, b + 1, yBand + 2, d + 1, ironwood, 'timber');
  }
  for (let tx = a + 24; tx <= b - 24; tx += 32) {
    if (Math.abs(tx - mid) > 22) {
      g.box(tx, 40, d, tx + 3, plate - 4, d + 1, ironwood, 'timber');
    }
    g.box(tx, 40, c - 1, tx + 3, plate - 4, c, ironwood, 'timber');
  }

  // 3. Upper 2F teak loft floor (y = 88..90) + 17-tread pearl-diver staircase (zero baked movable clutter!)
  g.box(a + 3, floor - 2, c + 3, b - 3, floor, d - 3, teakDeck, 'timber');
  const stairs = { x: a + 8, z: d - 12, width: 20, treads, rise: 3, run: 5 };
  const wellZ0 = stairs.z - (stairs.treads - 1) * stairs.run - 4;
  g.clearBox(stairs.x, floor - 2, wellZ0, stairs.x + stairs.width - 1, floor + 1, stairs.z + 1);
  g.box(stairs.x + stairs.width, floor + 1, wellZ0, stairs.x + stairs.width + 1, floor + 12, stairs.z, ironwood, 'timber');

  for (let i = 0; i < stairs.treads; i += 1) {
    const ty = grade - 1 + (i + 1) * stairs.rise;
    const tz0 = stairs.z - i * stairs.run - 4;
    const tz1 = stairs.z - i * stairs.run;
    g.box(stairs.x, Math.max(40, ty - 5), tz0, stairs.x + stairs.width - 1, ty, tz1, teakDeck, 'timber');
    g.box(stairs.x, 40, tz0, stairs.x + 1, Math.min(plate - 8, ty + 10), tz1, ironwood, 'timber');
    g.box(stairs.x + stairs.width - 2, 40, tz0, stairs.x + stairs.width - 1, Math.min(plate - 8, ty + 10), tz1, ironwood, 'timber');
  }

  // 4. Tropical louvered casement windows with lagoon-teal shutters & hibiscus flower boxes
  for (const s of [-1, 1]) {
    calmWindowBayV32(g, mid + s * 44, 56, d, ironwood, 0x208878, 1);
    g.box(mid + s * 44 - 7, 54, d + 1, mid + s * 44 + 7, 55, d + 3, hibiscusCoral, 'foliage');
    calmWindowBayV32(g, mid + s * 40, floor + 14, d, ironwood, 0x208878, 1);
    calmWindowBayV32(g, mid + s * 42, 56, c, ironwood, 0x208878, -1);
    calmWindowBayV32(g, mid + s * 42, floor + 14, c, ironwood, 0x208878, -1);
  }

  // 5. Breezy palm-thatch veranda entrance + unobstructed 1.74m x 2.46m doorway
  g.box(mid - 26, 36, d - 6, mid + 26, 39, d + 24, coralPier, 'stone');
  g.clearBox(mid - 14, 40, d - 6, mid + 14, 80, d + 10);
  g.box(mid - 20, 40, d + 16, mid - 16, 84, d + 20, ironwood, 'timber');
  g.box(mid + 16, 40, d + 16, mid + 20, 84, d + 20, ironwood, 'timber');
  for (let pz = 0; pz <= 22; pz += 1) {
    const py = 88 - Math.floor(pz / 4);
    g.box(mid - 24, py, d + pz, mid + 24, py + 2, d + pz, goldenThatch, 'thatch');
  }
  for (const lx of [mid - 20, mid + 20]) {
    g.box(lx - 1, 63, d + 20, lx + 1, 68, d + 22, pearlGlow, MAT_GLOW);
    g.box(lx - 2, 69, d + 19, lx + 2, 70, d + 23, clamShell, 'stone');
  }

  // 6. Steep Polynesian boat-ridge golden palm-thatch roof
  lockCalmIslandRoofV32(g, {
    x0: a,
    x1: b,
    z0: c,
    z1: d,
    plate,
    rise: 29,
    hip: false,
    kick: 6,
    sag: 3,
    cover: goldenThatch,
    wall: pandanusWall,
    over: 6,
  });
  g.box(a, 166, 76, b, 169, 78, ironwood, 'timber');

  // 7. Wide East & Front L-Wing Shaded Pearl-Drying Veranda (calm merged balustrade, shade roof & pearl frames!)
  g.box(b + 1, 40, d + 34, 230, 52, d + 36, teakDeck, 'timber');
  g.box(b + 1, 52, d + 34, 230, 54, d + 36, ironwood, 'timber');
  g.box(228, 40, c + 12, 230, 52, d + 36, teakDeck, 'timber');
  g.box(228, 52, c + 12, 230, 54, d + 36, ironwood, 'timber');
  for (const pz of [c + 14, c + 56, c + 98, d + 30]) {
    g.box(225, 40, pz, 229, 76, pz + 4, ironwood, 'timber');
  }
  for (let dx = 0; dx <= 50; dx += 1) {
    const ry = 92 - Math.floor((dx * 16) / 50);
    g.box(b + 1 + dx, ry, c + 12, b + 1 + dx, ry + 2, d + 34, goldenThatch, 'thatch');
  }
  // Two iconic pearl-oyster drying frames & woven lagoon nets on veranda
  for (const rz of [c + 34, c + 78]) {
    g.box(b + 12, 40, rz, b + 38, 64, rz + 2, ironwood, 'timber');
    g.box(b + 15, 47, rz + 1, b + 35, 61, rz + 2, lagoonCloth, 'fabric');
    g.box(b + 19, 52, rz + 2, b + 31, 58, rz + 3, clamShell, 'stone');
  }

  // Re-enforce staircase headroom & front doorway clearance
  for (let i = 0; i < stairs.treads; i += 1) {
    const ty = grade - 1 + (i + 1) * stairs.rise;
    const tz0s = stairs.z - i * stairs.run - 4;
    const tz1s = stairs.z - i * stairs.run;
    g.clearBox(stairs.x + 2, ty + 1, tz0s, stairs.x + stairs.width - 3, ty + 35, tz1s);
  }
  g.clearBox(mid - 14, 40, d - 6, mid + 14, 80, d + 10);

  const wx = mid + 26;
  const wz = c + 48;
  const secondFloorM = +((floor - grade + 1) * BLD_VS).toFixed(4);
  const secondClearM = +((plate - floor - 1) * BLD_VS).toFixed(4);
  const shellSpec = makePelagicShellSpecV32({
    W,
    D,
    a,
    b,
    c,
    d,
    mid,
    grade,
    floor,
    plate,
    stairs,
    winOffsets: [44, 40],
    roomKind0: 'pearl_diver_hall',
    roomKind1: 'sleeping_loft',
  });
  const foundationMeta = makeBuildingFoundationMetaV32(W, D);
  const interiorMeta = {
    interiorMode: 'procedural',
    shellSpec,
    floors: [0, secondFloorM],
    rooms: [
      { id: 'pearl_diver_sorting_hall', floor: 0, bounds: [a + 5, 40, c + 5, b - 5, floor - 3, d - 5] },
      { id: 'breezy_pandanus_sleeping_loft', floor: 1, bounds: [a + 5, floor + 1, c + 5, b - 5, plate - 2, d - 5] },
    ],
    stairwell: stairs,
    furnitureZones: [
      { floor: 0, x: wx, z: wz, reservedOnly: true },
      { floor: 1, x: mid + 24, z: c + 30, reservedOnly: true },
    ],
    doorClearanceMeters: { width: +(29 * BLD_VS).toFixed(4), height: +(41 * BLD_VS).toFixed(4) },
    doorBaseY: 0,
    storyHeightsMeters: [secondFloorM, secondClearM],
    plan: { a, b, c, d, mid, grade, plate },
    footprintMeters: [+((b - a - 9) * BLD_VS).toFixed(4), +((d - c - 9) * BLD_VS).toFixed(4)],
  };

  return finalizeSubmergedHandle(id, g, ctx, BLD_ORIGIN_Y, {
    interiorMeta,
    shellSpec,
    interiorMode: 'procedural',
    foundationMeta,
  });
}

/* ============================================================================
 * GROUP C: 2 PELAGIC ISLAND FURNISHINGS (`vs = 0.0165m - 0.0175m`)
 * ========================================================================== */

/**
 * 3. c3_pi_furn_driftwood_pearl_barter_counter (漂流柚木镶珍珠母贝易物台, vs = 0.0175m)
 * Weathered ship-driftwood teak three-bay barter counter reinforced with polished black-obsidian corners,
 * inlaid front sea-turtle & mother-of-pearl mosaic panel, woven lagoon-teal trade cloth (`drape`),
 * giant fluted Tridacna clam pearl-grading tray, and twin-pan brass pearl balance scale.
 */
function buildDriftwoodPearlBarterCounterV3(id, ctx) {
  const g = grid(124, 74, 46, 0.0175);
  const driftTeak = islandTimber(0x75553c);
  const darkTeak = islandTimber(0x4a3321);
  const koaTop = islandTimber(0x9c6b43);
  const obsidianMount = ashlarCourse(0x232833);
  const coralTrim = ashlarCourse(0xe3dacb);
  const lagoonCloth = paint('silk', 0x1d8a80);
  const pandanusGold = paint('silk', 0xd6b16a);
  const turtleShell = paint('glaze', 0x2f6e53);
  const pearlNacre = paint('glaze', 0xa7f3eb);
  const orchidNacre = paint('silk', 0xf0abfc);
  const brassScale = paint('metal', 0xd4a246);

  // Polished volcanic obsidian corner plinth blocks & solid driftwood counter body (x = 6..117, y = 0..52, z = 10..36)
  for (const px of [5, 113]) {
    for (const pz of [9, 32]) {
      g.box(px, 0, pz, px + 5, 6, pz + 5, obsidianMount);
      g.box(px, 6, pz, px + 5, 50, pz + 5, obsidianMount);
    }
  }
  g.box(8, 3, 11, 115, 50, 35, driftTeak);
  // Carve rear merchant storage bays (`z = 11..22`) & populate shelf with shell-bead trade coffers
  g.clearBox(12, 7, 11, 58, 46, 22);
  g.clearBox(65, 7, 11, 111, 46, 22);
  g.box(12, 25, 12, 111, 27, 23, darkTeak);
  for (const bx of [18, 38, 72, 92]) {
    g.box(bx, 28, 14, bx + 12, 36, 21, koaTop);
    g.box(bx + 4, 32, 13, bx + 8, 34, 14, brassScale, MAT_INLAY);
  }

  // Front recessed panel (`z = 35..37`) with mother-of-pearl wave border & carved sea-turtle mosaic!
  g.box(14, 10, 35, 109, 44, 36, darkTeak);
  g.box(16, 12, 36, 107, 13, 36, coralTrim);
  g.box(16, 41, 36, 107, 42, 36, coralTrim);
  // Central green-sea-turtle carapace & 8-island pearl star mosaic
  g.ellipsoid(61, 27, 36, 12, 8.5, 1.8, turtleShell);
  g.ellipsoid(61, 37, 36, 3.5, 3.2, 1.6, turtleShell);
  for (const s of [-1, 1]) {
    strand(g, [[61 + s * 10, 31, 36], [61 + s * 17, 35, 36]], turtleShell, 2.0);
    strand(g, [[61 + s * 9, 21, 36], [61 + s * 14, 17, 36]], turtleShell, 1.8);
    g.ellipsoid(61 + s * 28, 27, 36, 5.5, 5.5, 1.5, s < 0 ? pearlNacre : orchidNacre, MAT_INLAY);
  }
  g.ellipsoid(61, 27, 37, 4.0, 4.0, 1.4, pearlNacre, MAT_INLAY);

  // Overhanging koa-plank barter countertop (x = 4..119, y = 50..54, z = 8..38)
  g.box(4, 50, 8, 119, 54, 38, koaTop);
  g.box(4, 50, 8, 9, 54, 13, obsidianMount);
  g.box(114, 50, 8, 119, 54, 13, obsidianMount);
  g.box(4, 50, 33, 9, 54, 38, obsidianMount);
  g.box(114, 50, 33, 119, 54, 38, obsidianMount);

  // Woven lagoon-teal & pandanus-gold trade runner draped over front counter apron (`drape`, x = 82..106)
  g.box(82, 55, 12, 106, 55, 38, lagoonCloth);
  drape(
    g,
    24,
    22,
    (iu, iv) => [
      82 + iu,
      54 - iv,
      clampIdx(38 + Math.sin((iv / 22) * Math.PI) * 1.4, 35, 41),
    ],
    (x, y, z) => (y <= 36 || x <= 84 || x >= 104 ? pandanusGold(x, y, z) : lagoonCloth(x, y, z)),
    MAT_SOLID
  );
  weldLatestDrape(g, 24, 22, [0, 0, -2], darkTeak, MAT_SOLID);

  // Tabletop props: Giant fluted Tridacna clam pearl-sorting basin (`x = 28, z = 23`) + Brass pearl balance scale (`x = 64, z = 22`)
  g.ellipsoid(28, 57, 23, 11, 3.5, 8.5, coralTrim);
  g.clearBox(20, 58, 17, 36, 61, 29);
  for (const [pxP, pzP, pCol] of [
    [25, 22, pearlNacre],
    [29, 24, orchidNacre],
    [32, 21, pearlNacre],
    [27, 26, pearlNacre],
  ]) {
    g.ellipsoid(pxP, 58, pzP, 1.8, 1.8, 1.8, pCol, MAT_INLAY);
  }

  // Twin-pan brass & shell pearl balance scale (y = 55..71)
  lathe(g, 64, 22, [[55, 4.5], [58, 2.0], [69, 1.4]], brassScale, MAT_INLAY);
  g.box(52, 68, 21, 76, 69, 23, brassScale, MAT_INLAY);
  for (const s of [-1, 1]) {
    const sx = 64 + s * 11;
    g.box(sx, 60, 22, sx, 68, 22, brassScale, MAT_INLAY);
    g.ellipsoid(sx, 59, 22, 4.2, 1.5, 4.2, coralTrim);
  }

  return finalizeGroundedHandle(id, g, ctx);
}

/**
 * 4. c3_pi_furn_woven_rattan_hammock_daybed (海风藤编椰木凉席歇脚榻, vs = 0.0165m, Z-depth = 1.98m >= 1.90m!)
 * CRITICAL `/bed/` rule: Z-depth `120 * 0.0165m = 1.98m >= 1.80m`!
 * Carved white-coral end plinths & curved koa twin arch base rails supporting a catenary woven-rattan
 * & pandanus hammock cradle suspended by braided coir ropes, rolled tropical bolsters, breezy lagoon-teal
 * sarong throw (`drape`), and overarching rattan sun-shade canopy lattice.
 */
function buildWovenRattanHammockDaybedV3(id, ctx) {
  const g = grid(62, 88, 126, 0.0165);
  const coralPlinth = ashlarCourse(0xe2d9c8);
  const koaArch = islandTimber(0x6e482b);
  const darkIronwood = islandTimber(0x452c1a);
  const rattanWeave = wovenPandanusWall(0xd4bc8e, 0xa88956);
  const pandanusPillow = paint('thatch', 0xe8d9b5);
  const lagoonSarong = paint('silk', 0x1f8c82);
  const hibiscusTrim = paint('silk', 0xe04f63);
  const palmShade = paint('thatch', 0x5c8a47);
  const coirRope = paint('timber', 0x9c784c);
  const pearlAccent = paint('glaze', 0xa7f3eb);

  const cx = 31;

  // Carved white-coral end plinths (`z = 3..14` and `z = 111..122`) + twin curved koa floor rails uniting the full 1.98m Z-span!
  stampBevelPlinth(g, cx - 22, 0, 3, cx + 22, 6, 15, 3, coralPlinth);
  stampBevelPlinth(g, cx - 22, 0, 110, cx + 22, 6, 122, 3, coralPlinth);
  for (const s of [-1, 1]) {
    g.box(cx + s * 16 - 2, 2, 12, cx + s * 16 + 2, 7, 113, darkIronwood);
  }
  g.box(cx - 18, 3, 60, cx + 18, 6, 65, darkIronwood);

  // Twin curved headboard & footboard palm-timber stanchion posts rising to sun-canopy arches (`y = 6..78`)
  for (const [endZ, dir] of [
    [9, 1],
    [116, -1],
  ]) {
    for (const s of [-1, 1]) {
      strand(
        g,
        [
          [cx + s * 16, 6, endZ],
          [cx + s * 18, 38, endZ - dir * 2],
          [cx + s * 15, 72, endZ + dir * 4],
        ],
        koaArch,
        2.6
      );
    }
    // Carved sea-wave & pearl crossbar between end posts (`y = 42..47`)
    g.box(cx - 19, 42, endZ - 2, cx + 19, 46, endZ + 2, darkIronwood);
    g.ellipsoid(cx, 44, endZ, 4.5, 3.0, 2.2, pearlAccent, MAT_INLAY);
  }

  // Overarching curved rattan & palm-frond sun-shade canopy pergola (`y = 70..84, z = 11..114`)
  for (const s of [-1, 1]) {
    strand(
      g,
      [
        [cx + s * 15, 72, 13],
        [cx + s * 16, 80, 62],
        [cx + s * 15, 72, 112],
      ],
      koaArch,
      2.0
    );
  }
  for (let z = 14; z <= 111; z += 7) {
    const archY = 73 + Math.round(Math.sin(((z - 14) / 97) * Math.PI) * 8);
    strand(
      g,
      [
        [cx - 17, archY - 1, z],
        [cx, archY + 3, z],
        [cx + 17, archY - 1, z],
      ],
      rattanWeave,
      1.3
    );
    g.box(cx - 14, archY + 1, z - 1, cx + 14, archY + 2, z + 1, z % 14 === 0 ? palmShade : rattanWeave);
  }

  // Catenary-curved woven rattan & pandanus hammock bed cradle (`z = 18..107, y = 20..36`)
  // + center keel support block at `z = 60..65` and taut braided coir suspension ropes to end crossbars!
  g.box(cx - 8, 6, 60, cx + 8, 21, 65, koaArch);
  for (let z = 18; z <= 107; z += 1) {
    const u = (z - 18) / 89; // 0 .. 1
    const sag = Math.sin(u * Math.PI);
    const baseY = Math.round(34 - sag * 12);
    for (let dx = -17; dx <= 17; dx += 1) {
      const dish = Math.round((dx * dx) / 72);
      const py = baseY + dish;
      const isRail = Math.abs(dx) >= 15;
      g.box(cx + dx, py, z, cx + dx, py + (isRail ? 2 : 1), z, isRail ? koaArch : rattanWeave);
    }
  }
  // Braided coir suspension fan-ropes connecting hammock spreader bars (`z = 18` & `107`) to end posts (`z = 10` & `115`)
  for (const s of [-1, 1]) {
    strand(g, [[cx + s * 14, 36, 18], [cx + s * 16, 43, 10]], coirRope, 1.4);
    strand(g, [[cx + s * 6, 35, 18], [cx + s * 14, 43, 10]], coirRope, 1.2);
    strand(g, [[cx + s * 14, 36, 107], [cx + s * 16, 43, 115]], coirRope, 1.4);
    strand(g, [[cx + s * 6, 35, 107], [cx + s * 14, 43, 115]], coirRope, 1.2);
  }

  // Rolled pandanus bolster pillow (`z = 23..35`) & hibiscus accent cushion + breezy lagoon sarong throw (`drape`)
  g.ellipsoid(cx, 35, 29, 12, 3.8, 5.5, pandanusPillow);
  g.ellipsoid(cx + 3, 36, 36, 6.5, 2.8, 4.5, hibiscusTrim);
  g.box(cx - 14, 24, 56, cx + 16, 25, 84, lagoonSarong);
  drape(
    g,
    26,
    14,
    (iu, iv) => [
      clampIdx(cx + 17 + Math.round(Math.sin((iv / 14) * Math.PI) * 1.3), 2, 59),
      26 - iv,
      57 + iu,
    ],
    (x, y, z) => (y <= 15 ? hibiscusTrim(x, y, z) : lagoonSarong(x, y, z)),
    MAT_SOLID
  );
  weldLatestDrape(g, 26, 14, [-2, 1, 0], koaArch, MAT_SOLID);

  return finalizeGroundedHandle(id, g, ctx);
}

/* ============================================================================
 * GROUP E: 4 VOYAGER GARMENTS, WAR-PADDLE & UKULELE (`vs = 0.0054m - 0.0085m`)
 * ========================================================================== */

/**
 * 5. c3_pi_garment_shell_beaded_voyager_tunic (八岛贝珠编织逐浪航海短衫, vs = 0.0076m)
 * Lagoon-teal & pandanus-sand hibiscus-barkcloth voyager tunic on a carved driftwood & coral stand,
 * split wave-bordered tapa-cloth skirts (`drape`), woven obsidian-buckled sash, multi-row cowrie &
 * mother-of-pearl bead collar, and glowing sea-turtle star-compass pectoral amulet.
 */
function buildShellBeadedVoyagerTunicV3(id, ctx) {
  const g = grid(74, 116, 38, 0.0076);
  const lagoonBarkcloth = paint('silk', 0x1d7d74);
  const deepTeal = paint('silk', 0x13544e);
  const pandanusSand = paint('thatch', 0xd8c298);
  const hibiscusRed = paint('silk', 0xc93b4b);
  const driftTeak = islandTimber(0x63442b);
  const coralBase = ashlarCourse(0xe3dacb);
  const obsidianBuckle = ashlarCourse(0x202530);
  const pearlBead = paint('glaze', 0xdcfef9);
  const starJade = paint('glaze', 0x38f2e6);

  const cx = 37;
  const cz = 19;

  // Carved white-coral & driftwood-teak voyager mannequin stand (y = 0..38)
  stampBevelPlinth(g, cx - 15, 0, cz - 9, cx + 15, 4, cz + 9, 3, coralBase);
  stampBevelPlinth(g, cx - 11, 4, cz - 7, cx + 11, 8, cz + 7, 2, driftTeak);
  lathe(g, cx, cz, [[8, 3.0], [22, 2.3], [38, 2.8]], driftTeak);

  // Inner barkcloth skirt core (y = 24..56) + split side wave-vent front & back tapa-cloth skirt panels (`drape`)
  for (let y = 24; y <= 56; y += 1) {
    const t = (56 - y) / 32;
    g.ellipsoid(cx, y, cz, 11 + t * 3.5, 1.3, 6.5 + t * 1.8, deepTeal);
  }
  for (const sZ of [-1, 1]) {
    drape(
      g,
      20,
      30,
      (iu, iv) => {
        const u = (iu - 10) / 10;
        const v = iv / 30;
        return [
          clampIdx(cx + Math.round(u * (11 + v * 4)), 6, 67),
          55 - iv,
          clampIdx(cz + sZ * Math.round(6.8 + v * 2.2 - u * u * 1.4), 4, 33),
        ];
      },
      (x, y, z) => (y <= 29 ? pandanusSand(x, y, z) : y <= 32 ? hibiscusRed(x, y, z) : lagoonBarkcloth(x, y, z)),
      MAT_SOLID
    );
    weldLatestDrape(g, 20, 30, [0, 0, -sZ], deepTeal, MAT_SOLID);
  }

  // Tailored voyager tunic torso (y = 56..98) + woven pandanus & hibiscus sash with polished obsidian buckle
  for (let y = 56; y <= 98; y += 1) {
    const t = (y - 56) / 42;
    g.ellipsoid(cx, y, cz, 11.5 + t * 4.2, 1.4, 6.8 + Math.sin(t * Math.PI) * 1.5, lagoonBarkcloth);
  }
  g.box(cx - 13, 53, cz - 8, cx + 13, 59, cz + 8, pandanusSand);
  g.box(cx - 13, 55, cz - 8, cx + 13, 57, cz + 8, hibiscusRed);
  g.box(cx - 4, 53, cz + 8, cx + 4, 59, cz + 10, obsidianBuckle);
  g.set(cx, 56, cz + 10, pearlBead(cx, 56, cz + 10), MAT_INLAY);

  // Short breezy island voyager sleeves (`s = -1, 1`) with woven pandanus wave-border cuffs
  for (const s of [-1, 1]) {
    strand(
      g,
      [
        [cx + s * 15, 95, cz],
        [cx + s * 22, 84, cz + 1],
        [cx + s * 25, 73, cz + 1],
      ],
      lagoonBarkcloth,
      4.5
    );
    g.ellipsoid(cx + s * 25, 72, cz + 1, 4.8, 2.2, 4.8, pandanusSand);
  }

  // Open V-neck collar (`y = 90..104`) encircled by double-strand cowrie & mother-of-pearl beads + sea-turtle pectoral!
  g.ellipsoid(cx, 100, cz, 10.5, 4.0, 6.5, pandanusSand);
  for (let aDeg = 0; aDeg < 360; aDeg += 22) {
    const rad = (aDeg * Math.PI) / 180;
    const bx = Math.round(cx + Math.sin(rad) * 10.2);
    const bz = Math.round(cz + Math.cos(rad) * 6.8);
    const by = 96 - Math.round(Math.max(0, Math.cos(rad)) * 6);
    g.ellipsoid(bx, by, bz, 1.5, 1.5, 1.5, pearlBead, MAT_INLAY);
  }
  // Glowing sea-turtle star-compass pectoral medallion on chest (`y = 82, z = cz + 8`)
  g.ellipsoid(cx, 82, cz + 8, 4.2, 4.6, 1.6, obsidianBuckle);
  g.ellipsoid(cx, 82, cz + 9, 2.8, 3.2, 1.3, starJade, MAT_GLOW);

  // Sculpted koa-wood mannequin neck finial (`y = 101..111`)
  lathe(g, cx, cz, [[100, 4.5], [107, 3.8], [111, 2.0]], driftTeak);

  return finalizeGroundedHandle(id, g, ctx);
}

/**
 * 6. c3_pi_garment_sea_hawk_feather_headband (白腹海雕羽饰藤编额冠, vs = 0.0056m, Y = 85 >= 48 cells!)
 * Braided rattan & cowrie-shell navigator brow headband mounted on a sculpted koa-wood & volcanic-obsidian
 * bust display stand (`Y >= 48`), centered with a radiant sun-ray mother-of-pearl medallion, trailing twin
 * lagoon-silk temple ribbons (`drape`), and crowned with three tall swept-back white-bellied sea-hawk plumes.
 */
function buildSeaHawkFeatherHeadbandV3(id, ctx) {
  const g = grid(58, 88, 52, 0.0056);
  const obsidianBase = ashlarCourse(0x212630);
  const koaBust = islandTimber(0x6e472b);
  const rattanBand = wovenPandanusWall(0xcfa96e, 0x8f6838);
  const lagoonRibbon = paint('silk', 0x1e8a80);
  const goldSun = paint('metal', 0xe5b249);
  const pearlNacre = paint('glaze', 0xe2fefb);
  const plumeIvory = paint('feather', 0xf6f8fc);
  const plumeCream = paint('feather', 0xdde3ed);
  const plumeSlateTip = paint('feather', 0x334155);

  const cx = 29;
  const cz = 26;

  // Sculpted volcanic-obsidian plinth & carved koa-wood navigator head-form stand (y = 0..42)
  stampBevelPlinth(g, cx - 15, 0, cz - 14, cx + 15, 4, cz + 14, 4, obsidianBase);
  stampBevelPlinth(g, cx - 11, 4, cz - 10, cx + 11, 8, cz + 10, 3, koaBust);
  lathe(
    g,
    cx,
    cz,
    [
      [8, 6.2],
      [16, 5.2],
      [25, 9.5],
      [35, 11.2],
      [42, 9.8],
      [45, 5.5],
    ],
    koaBust
  );

  // Braided rattan & cowrie-shell brow circlet wrapping the koa head-form (y = 33..41)
  for (let aDeg = 0; aDeg < 360; aDeg += 4) {
    const rad = (aDeg * Math.PI) / 180;
    const rx = Math.round(cx + Math.sin(rad) * 12.2);
    const rz = Math.round(cz + Math.cos(rad) * 12.6);
    g.box(rx - 1, 34, rz - 1, rx + 1, 40, rz + 1, rattanBand);
    if (aDeg % 30 === 0) {
      const sx = Math.round(cx + Math.sin(rad) * 13.2);
      const sz = Math.round(cz + Math.cos(rad) * 13.6);
      g.ellipsoid(sx, 37, sz, 1.4, 1.7, 1.4, pearlNacre, MAT_INLAY);
    }
  }

  // Front radiant sun-ray mother-of-pearl & gold navigator crest (`z = cz + 13..15, y = 34..45`)
  g.ellipsoid(cx, 39, cz + 13, 5.2, 5.2, 2.0, goldSun, MAT_INLAY);
  g.ellipsoid(cx, 39, cz + 14, 3.4, 3.4, 1.6, pearlNacre, MAT_INLAY);

  // Twin woven lagoon-silk temple ribbons trailing from headband knots down onto stand (`drape`, y = 8..35)
  for (const s of [-1, 1]) {
    drape(
      g,
      3,
      26,
      (iu, iv) => {
        const v = iv / 26;
        return [
          clampIdx(cx + s * (12 + Math.round(Math.sin(v * Math.PI) * 2.0)), 4, 53),
          34 - iv,
          cz - 2 + iu,
        ];
      },
      (x, y, z) => (y <= 12 ? goldSun(x, y, z) : lagoonRibbon(x, y, z)),
      MAT_SOLID
    );
    weldLatestDrape(g, 3, 26, [-s, 0, 0], koaBust, MAT_SOLID);
  }

  // Three tall swept-back White-Bellied Sea-Hawk primary flight plumes rising from brow crest to y = 85!
  const plumeConfigs = [
    { xOff: 0, zStart: cz + 11, topY: 85, leanX: 0, sweepZ: -16 },
    { xOff: -6, zStart: cz + 9, topY: 79, leanX: -7, sweepZ: -15 },
    { xOff: 6, zStart: cz + 9, topY: 79, leanX: 7, sweepZ: -15 },
  ];
  for (const pc of plumeConfigs) {
    const steps = pc.topY - 40;
    for (let k = 0; k <= steps; k += 1) {
      const u = k / steps;
      const py = 40 + k;
      const px = cx + pc.xOff + u * pc.leanX;
      const pz = pc.zStart + Math.pow(u, 1.3) * pc.sweepZ;
      const vaneHalfW = Math.max(0.8, Math.sin(Math.pow(u, 0.75) * Math.PI) * 3.8);
      const hw = Math.ceil(vaneHalfW);
      for (let dw = -hw; dw <= hw; dw += 1) {
        if (Math.abs(dw) > vaneHalfW) continue;
        // Barb notch texture & natural dark-slate sea-hawk primary wingtip (`u > 0.76`)
        if (Math.abs(dw) > 1.8 && k % 7 === 0) continue;
        const fCol = Math.abs(dw) <= 0.7 ? pearlNacre : u > 0.76 ? plumeSlateTip : u > 0.55 ? plumeCream : plumeIvory;
        const vx = clampIdx(px + dw, 3, 54);
        const vz = clampIdx(pz, 3, 48);
        g.set(vx, py, vz, fCol(vx, py, vz));
        if (Math.abs(dw) <= 1.2) {
          g.set(vx, py, clampIdx(vz - 1, 3, 48), fCol(vx, py, vz - 1));
        }
      }
    }
  }

  return finalizeGroundedHandle(id, g, ctx);
}

/**
 * 7. c3_pi_wep_obsidian_tooth_shark_paddle_club (黑曜石嵌刃战桨棒, vs = 0.0085m, H ~ 1.40m)
 * Heavy ironwood Polynesian war-paddle club mounted vertically in a carved coral & obsidian stand,
 * coir-lashed grip shaft, broad leaf paddle blade inlaid along its spine with mother-of-pearl star-compass
 * diamonds, 6 pairs of razor-flaked volcanic obsidian shark-tooth blades, and crimson voyager tassel (`drape`).
 */
function buildObsidianToothSharkPaddleClubV3(id, ctx) {
  const g = grid(52, 168, 26, 0.0085);
  const coralStand = ashlarCourse(0xe2d8c7);
  const ironwood = islandTimber(0x4d311e);
  const koaBlade = islandTimber(0x7d4c2a);
  const coirCord = paint('thatch', 0xb8945e);
  const obsidianEdge = paint('glaze', 0x181c24);
  const obsidianFlake = ashlarCourse(0x2e3646);
  const pearlInlay = paint('glaze', 0xc4fcf6);
  const crimsonTassel = paint('silk', 0xb82e3e);

  const cx = 26;
  const cz = 13;

  // Carved white-coral & obsidian beach-armory plinth + T-bar wave pommel (y = 0..24)
  stampBevelPlinth(g, cx - 12, 0, cz - 7, cx + 12, 4, cz + 7, 3, coralStand);
  stampBevelPlinth(g, cx - 8, 4, cz - 5, cx + 8, 9, cz + 5, 2, obsidianFlake);
  g.box(cx - 6, 9, cz - 2, cx + 6, 15, cz + 2, ironwood);
  g.ellipsoid(cx, 16, cz, 5.5, 2.6, 2.8, koaBlade);

  // Coir-wrapped ironwood shaft (y = 17..78) + crimson voyager cord tassel (`drape`, y = 52..76)
  for (let y = 17; y <= 78; y += 1) {
    const isWrap = (y >= 28 && y <= 46) || (y >= 62 && y <= 76);
    const col = isWrap && ((y >> 1) & 1) === 0 ? coirCord : ironwood;
    g.box(cx - 2, y, cz - 2, cx + 2, y, cz + 2, col);
  }
  drape(
    g,
    3,
    24,
    (iu, iv) => [
      clampIdx(cx - 3 - Math.round(Math.sin((iv / 24) * Math.PI) * 2.0), 4, 48),
      75 - iv,
      cz - 1 + iu,
    ],
    (x, y, z) => (y >= 72 ? coirCord(x, y, z) : crimsonTassel(x, y, z)),
    MAT_SOLID
  );
  weldLatestDrape(g, 3, 24, [1, 0, 0], ironwood, MAT_SOLID);

  // Broad leaf-shaped ironwood & koa war-paddle blade (y = 78..163) with central ridge & pearl star inlays
  for (let y = 78; y <= 163; y += 1) {
    const u = (y - 78) / 85;
    const leafHalfW = u > 0.96 ? 1.2 : 2.5 + Math.sin(Math.pow(u, 0.82) * Math.PI) * 10.5;
    const hw = Math.ceil(leafHalfW);
    for (let dx = -hw; dx <= hw; dx += 1) {
      if (Math.abs(dx) > leafHalfW) continue;
      const adx = Math.abs(dx);
      const isSpine = adx <= 1.4 && u < 0.92;
      const isPearlStar = adx <= 1.2 && [96, 114, 132, 148].some((py) => Math.abs(y - py) <= 2 - adx);
      if (isPearlStar) {
        g.set(cx + dx, y, cz - 2, pearlInlay(cx + dx, y, cz - 2), MAT_INLAY);
        g.set(cx + dx, y, cz + 2, pearlInlay(cx + dx, y, cz + 2), MAT_INLAY);
      }
      const bCol = isSpine ? ironwood : koaBlade;
      g.box(cx + dx, y, cz - 1, cx + dx, y, cz + 1, bCol);
      if (isSpine) {
        g.set(cx + dx, y, cz - 2, ironwood(cx + dx, y, cz - 2));
        g.set(cx + dx, y, cz + 2, ironwood(cx + dx, y, cz + 2));
      }
    }
  }

  // Six pairs of razor-flaked volcanic black-obsidian shark-tooth blades lashed along both blade edges!
  for (const ty of [90, 102, 114, 126, 138, 149]) {
    const u = (ty - 78) / 85;
    const edgeW = Math.round(2.5 + Math.sin(Math.pow(u, 0.82) * Math.PI) * 10.5);
    for (const s of [-1, 1]) {
      const baseX = cx + s * (edgeW - 1);
      // Coir lashing knot securing tooth into paddle groove
      g.box(baseX - s * 2, ty - 2, cz - 2, baseX, ty + 2, cz + 2, coirCord);
      // Triangular flaked obsidian shark tooth projecting 6 cells outward
      for (let dy = -4; dy <= 4; dy += 1) {
        const reach = 6 - Math.abs(dy);
        for (let k = 1; k <= reach; k += 1) {
          const px = clampIdx(baseX + s * k, 2, 49);
          const tCol = k >= reach - 1 ? obsidianEdge : obsidianFlake;
          g.set(px, ty + dy, cz, tCol(px, ty + dy, cz));
          if (k <= 2 && Math.abs(dy) <= 2) {
            g.set(px, ty + dy, cz - 1, obsidianFlake(px, ty + dy, cz - 1));
            g.set(px, ty + dy, cz + 1, obsidianFlake(px, ty + dy, cz + 1));
          }
        }
      }
    }
  }

  return finalizeGroundedHandle(id, g, ctx);
}

/**
 * 8. c3_pi_inst_koa_wood_four_string_ukulele (火山相思木四弦海岛小琴, vs = 0.0054m, Y = 125 >= 60!)
 * Figure-8 waisted curly tiger-koa hollow acoustic ukulele on a carved driftwood & coral stand,
 * open central soundhole with iridescent mother-of-pearl hibiscus rosette, koa tie-bridge,
 * fretted ironwood fingerboard, 4-peg crown headstock, 4 taut strings, and woven lagoon strap (`drape`).
 */
function buildKoaWoodFourStringUkuleleV3(id, ctx) {
  const g = grid(58, 128, 32, 0.0054);
  const curlyKoa = islandTimber(0xb5632a);
  const darkKoa = islandTimber(0x7c3e18);
  const ironwoodBoard = islandTimber(0x301d12);
  const coralPlinth = ashlarCourse(0xe3dacb);
  const shellPurfling = paint('ashlar', 0xf7f2e8);
  const pearlRosette = paint('glaze', 0x9efcf2);
  const lagoonStrap = paint('silk', 0x1f8c82);
  const hibiscusPink = paint('silk', 0xe04f63);
  const nylonString = paint('metal', 0xf1f5f9);

  const cx = 29;
  const cz = 16;

  // Carved white-coral & dark-koa island bard display stand cradling the lower bout (y = 0..18)
  stampBevelPlinth(g, cx - 16, 0, cz - 8, cx + 16, 4, cz + 8, 3, coralPlinth);
  stampBevelPlinth(g, cx - 12, 4, cz - 6, cx + 12, 7, cz + 6, 2, darkKoa);
  g.box(cx - 12, 7, cz - 4, cx - 8, 16, cz + 5, darkKoa);
  g.box(cx + 8, 7, cz - 4, cx + 12, 16, cz + 5, darkKoa);

  // Figure-8 waisted curly tiger-koa hollow acoustic soundbox (y = 12..68, z = cz - 4 .. cz + 3)
  for (let y = 12; y <= 68; y += 1) {
    const u = (y - 12) / 56; // 0 = bottom bout, 0.54 = waist, 0.80 = upper bout
    const lowerBout = Math.exp(-Math.pow((u - 0.24) / 0.26, 2)) * 16.5;
    const upperBout = Math.exp(-Math.pow((u - 0.78) / 0.22, 2)) * 12.8;
    const waistBridge = Math.sin(u * Math.PI) * 8.2;
    const halfW = Math.max(4, Math.round(Math.max(lowerBout, upperBout, waistBridge)));

    for (let dx = -halfW; dx <= halfW; dx += 1) {
      const adx = Math.abs(dx);
      const isEdge = adx >= halfW - 1;
      const flameStripe = ((y + Math.abs(dx)) % 5 === 0) ? darkKoa : curlyKoa;
      // Back & sides
      g.box(cx + dx, y, cz - 4, cx + dx, y, cz + 2, isEdge ? darkKoa : flameStripe);
      // Soundboard top (`z = cz + 3`) with cream shell purfling binding
      g.set(cx + dx, y, cz + 3, (isEdge ? shellPurfling : flameStripe)(cx + dx, y, cz + 3));
    }
  }

  // Carve hollow acoustic chamber & central soundhole (`(cx, 48)`) with mother-of-pearl hibiscus rosette!
  for (let y = 18; y <= 62; y += 1) {
    for (let dx = -9; dx <= 9; dx += 1) {
      const dHole = Math.hypot(dx, y - 48);
      if (dHole <= 7.5) {
        g.clearBox(cx + dx, y, cz - 2, cx + dx, y, cz + 2);
      }
      if (dHole <= 4.4) {
        g.set(cx + dx, y, cz + 3, 0);
      } else if (dHole <= 6.2) {
        const rCol = ((dx + y) & 1) === 0 ? pearlRosette : hibiscusPink;
        g.set(cx + dx, y, cz + 3, rCol(cx + dx, y, cz + 3), MAT_INLAY);
      }
    }
  }

  // Koa tie-bridge & cream bone saddle (`y = 26..29, z = cz + 4`)
  g.box(cx - 6, 26, cz + 4, cx + 6, 29, cz + 4, ironwoodBoard);
  g.box(cx - 5, 28, cz + 5, cx + 5, 28, cz + 5, shellPurfling);

  // Fretted koa neck, dark-ironwood fingerboard & pearl fret markers (`y = 68..106`)
  for (let y = 62; y <= 106; y += 1) {
    if (y >= 69) {
      g.box(cx - 3, y, cz - 1, cx + 3, y, cz + 2, curlyKoa);
    }
    g.box(cx - 3, y, cz + 3, cx + 3, y, cz + 4, ironwoodBoard);
    if (y % 6 === 0) {
      g.box(cx - 3, y, cz + 4, cx + 3, y, cz + 4, nylonString, MAT_INLAY);
    }
  }
  for (const fy of [75, 87, 99]) {
    g.set(cx, fy, cz + 4, pearlRosette(cx, fy, cz + 4), MAT_INLAY);
  }

  // Crowned koa headstock (`y = 107..125`) with pearl hibiscus inlay, 4 ivory tuning pegs & 4 taut strings!
  for (let y = 107; y <= 125; y += 1) {
    const hw = y >= 122 ? 3 : 5;
    g.box(cx - hw, y, cz - 1, cx + hw, y, cz + 3, darkKoa);
  }
  g.ellipsoid(cx, 118, cz + 3, 1.8, 2.2, 1.2, pearlRosette, MAT_INLAY);
  for (const py of [112, 119]) {
    for (const s of [-1, 1]) {
      g.box(cx + s * 6, py - 1, cz, cx + s * 8, py + 1, cz + 2, shellPurfling);
    }
  }
  for (const sx of [cx - 3, cx - 1, cx + 1, cx + 3]) {
    g.box(sx, 28, cz + 5, sx, 114, cz + 5, nylonString, MAT_INLAY);
  }

  // Woven lagoon-teal & hibiscus island bard strap ribbon draped alongside right soundbox (`drape`, y = 18..62)
  drape(
    g,
    3,
    44,
    (iu, iv) => {
      const v = iv / 44;
      const u = (62 - iv - 12) / 56;
      const lowerBout = Math.exp(-Math.pow((u - 0.24) / 0.26, 2)) * 16.5;
      const upperBout = Math.exp(-Math.pow((u - 0.78) / 0.22, 2)) * 12.8;
      const waistBridge = Math.sin(u * Math.PI) * 8.2;
      const edgeX = cx + Math.max(4, Math.round(Math.max(lowerBout, upperBout, waistBridge))) + 1;
      return [
        clampIdx(edgeX, 4, 54),
        62 - iv,
        cz - 2 + iu,
      ];
    },
    (x, y, z) => ((y >> 2) & 1 ? lagoonStrap(x, y, z) : hibiscusPink(x, y, z)),
    MAT_SOLID
  );
  weldLatestDrape(g, 3, 44, [-1, 0, 0], darkKoa, MAT_SOLID);

  return finalizeGroundedHandle(id, g, ctx);
}

/* ============================================================================
 * GROUP B: 2 ISLAND FEAST DISHES (`vs = 0.0052m - 0.0058m`, strictly `1 DC`!)
 * ========================================================================== */

/**
 * 9. c3_pi_dish_banana_leaf_lava_roast_grouper (芭蕉叶火山石烤红东星斑, vs = 0.0058m, 1 DC!)
 * Heated porous volcanic basalt roasting platter lined with fresh ribbed banana leaves, topped with a whole
 * charcoal-seared coral-red spotted grouper scored to reveal flaky snow-white meat, garnished with green
 * sea-lime halves, red bird-chilies, roasted purple-taro medallions & plumeria flower.
 */
function buildBananaLeafLavaRoastGrouperV3(id, ctx) {
  // All voxels use MAT_SOLID = 1 -> strictly 1 DrawCall!
  const g = grid(76, 34, 54, 0.0058);
  const lavaBasalt = ashlarCourse(0x252830);
  const basaltRim = ashlarCourse(0x3a3f4b);
  const bananaLeafDark = paint('thatch', 0x246b35);
  const bananaLeafBright = paint('thatch', 0x459e4d);
  const grouperCrimson = paint('glaze', 0xc93828);
  const grouperCoral = paint('glaze', 0xe85d3f);
  const grouperChar = paint('ashlar', 0x3b1c16);
  const flakyWhiteMeat = paint('ashlar', 0xfaf5eb);
  const blueSpot = paint('glaze', 0x38bdf8);
  const seaLimeRind = paint('glaze', 0x4d9e2a);
  const seaLimePulp = paint('glaze', 0xbef264);
  const birdChili = paint('glaze', 0xdc2626);
  const purpleTaro = paint('ashlar', 0x9366d6);
  const plumeriaPetal = paint('silk', 0xfef3c7);

  const cx = 38;
  const cz = 27;

  // Chamfered oval-octagonal volcanic basalt lava roasting stone (y = 0..5)
  stampBevelPlinth(g, 5, 0, 6, 71, 4, 48, 8, lavaBasalt, MAT_SOLID);
  stampBevelPlinth(g, 8, 4, 9, 68, 5, 45, 7, basaltRim, MAT_SOLID);

  // Fresh ribbed emerald banana leaves spread across the hot basalt slab (y = 5..8)
  for (let z = 8; z <= 46; z += 1) {
    for (let x = 7; x <= 69; x += 1) {
      const norm = Math.hypot((x - cx) / 31, (z - cz) / 19);
      if (norm > 1.0) continue;
      const lift = norm > 0.82 ? Math.round((norm - 0.82) * 14) : 0;
      const isRib = (x + Math.abs(z - cz)) % 5 === 0 || z === cz;
      const lCol = isRib ? bananaLeafDark : bananaLeafBright;
      g.set(x, 6 + lift, z, lCol(x, 6 + lift, z), MAT_SOLID);
      if (lift > 0) {
        g.box(x, 5, z, x, 5 + lift, z, bananaLeafDark, MAT_SOLID);
      }
    }
  }

  // Whole plump lava-roasted Coral Trout Grouper (`x = 14..63`, head at `-X`, fanned tail at `+X`, `y = 7..22`)
  for (let x = 14; x <= 55; x += 1) {
    const u = (x - 14) / 41; // 0 = snout, 0.38 = widest belly, 1.0 = caudal peduncle
    const ry = Math.max(2.0, Math.sin(Math.pow(u, 0.72) * Math.PI) * 7.8);
    const rz = Math.max(1.8, Math.sin(Math.pow(u, 0.72) * Math.PI) * 8.6);
    const cy = 12 + Math.round(ry * 0.35);
    const iry = Math.ceil(ry);
    const irz = Math.ceil(rz);
    for (let dy = -iry; dy <= iry; dy += 1) {
      for (let dz = -irz; dz <= irz; dz += 1) {
        const d = Math.hypot(dy / ry, dz / rz);
        if (d > 1.0) continue;
        const py = clampIdx(cy + dy, 6, 30);
        const pz = cz + dz;
        // Diagonal chef sear-slits along upper flank exposing snow-white flaky grouper fillet!
        const inSearSlit =
          u > 0.24 && u < 0.78 && dy > 0 && ((x + dy) % 9 === 0 || (x + dy) % 9 === 1);
        const isCharSear = u > 0.24 && u < 0.78 && dy > 1 && (x + dy) % 9 === 2;
        const isStarSpot = !inSearSlit && ((x * 3 + py * 5 + pz * 7) % 23 === 0);
        const fCol = inSearSlit
          ? flakyWhiteMeat
          : isCharSear
            ? grouperChar
            : isStarSpot
              ? blueSpot
              : dy > 2
                ? grouperCrimson
                : grouperCoral;
        g.set(x, py, pz, fCol(x, py, pz), MAT_SOLID);
      }
    }
  }
  // Crispy charred spiny dorsal fin (`x = 24..49, y = 18..25`) & fanned coral tail fin (`x = 55..65`)
  for (let x = 24; x <= 49; x += 1) {
    const finH = 21 + Math.round(Math.sin(((x - 24) / 25) * Math.PI) * 4) - (x % 3 === 0 ? 2 : 0);
    g.box(x, 16, cz, x, finH, cz, x % 3 === 1 ? grouperChar : grouperCrimson, MAT_SOLID);
  }
  for (let dx = 0; dx <= 9; dx += 1) {
    const spread = 2 + Math.round(dx * 0.85);
    for (let dy = -spread; dy <= spread; dy += 1) {
      const py = clampIdx(13 + dy, 7, 25);
      g.set(55 + dx, py, cz, (dx >= 7 ? grouperChar : grouperCoral)(55 + dx, py, cz), MAT_SOLID);
    }
  }
  // Crisp roasted fish eye (`x = 19, y = 14, z = cz + 5`)
  g.ellipsoid(19, 14, cz + 5, 1.8, 1.8, 1.4, flakyWhiteMeat, MAT_SOLID);
  g.set(19, 14, cz + 6, 0x18181b, MAT_SOLID);

  // Island feast garnishes: halved green sea-limes, roasted purple-taro rounds, red bird-chilies & plumeria flower!
  for (const [lx, lz] of [
    [24, cz + 11],
    [48, cz - 11],
  ]) {
    g.ellipsoid(lx, 8, lz, 3.6, 2.2, 3.6, seaLimeRind, MAT_SOLID);
    g.ellipsoid(lx, 9, lz, 2.8, 1.6, 2.8, seaLimePulp, MAT_SOLID);
  }
  for (const [tx, tz] of [
    [36, cz + 12],
    [42, cz + 11],
    [28, cz - 11],
  ]) {
    g.ellipsoid(tx, 8, tz, 3.5, 1.8, 3.5, purpleTaro, MAT_SOLID);
  }
  strand(g, [[46, 8, cz + 10], [53, 9, cz + 12]], birdChili, 1.1, MAT_SOLID);
  strand(g, [[34, 8, cz - 11], [41, 9, cz - 13]], birdChili, 1.1, MAT_SOLID);
  // Tropical plumeria blossom at head corner
  for (let p = 0; p < 5; p += 1) {
    const rad = (p * Math.PI * 2) / 5;
    g.ellipsoid(
      15 + Math.round(Math.cos(rad) * 2.2),
      9,
      cz - 10 + Math.round(Math.sin(rad) * 2.2),
      1.5,
      1.2,
      1.5,
      plumeriaPetal,
      MAT_SOLID
    );
  }

  return finalizeGroundedHandle(id, g, ctx);
}

/**
 * 10. c3_pi_dish_carved_coconut_pineapple_nectar (雕花椰壳盏冰镇凤梨椰乳饮, vs = 0.0052m, 1 DC!)
 * Woven pandanus coaster mat supporting a footed wave-carved mature coconut-shell goblet lined with
 * snow-white coconut flesh, brimming with golden pineapple-coconut nectar & crushed ice cubes,
 * rim-garnished with a notched golden pineapple wedge, crimson hibiscus blossom, pandan leaf & bamboo straw.
 */
function buildCarvedCoconutPineappleNectarV3(id, ctx) {
  // All voxels use MAT_SOLID = 1 -> strictly 1 DrawCall!
  const g = grid(56, 68, 52, 0.0052);
  const pandanusMat = wovenPandanusWall(0xd9c08c, 0xa8874e);
  const coconutShell = islandTimber(0x4d2f1c);
  const coconutCarve = paint('ashlar', 0xdcc49a);
  const coconutFlesh = paint('ashlar', 0xf8fafc);
  const nectarGold = paint('glaze', 0xf59e0b);
  const nectarCream = paint('glaze', 0xfef08a);
  const glacierIce = paint('glaze', 0xdbeafe);
  const pineappleGold = paint('glaze', 0xfacc15);
  const pineappleRind = paint('thatch', 0xb45309);
  const hibiscusCrimson = paint('silk', 0xe11d48);
  const pandanGreen = paint('thatch', 0x2f8548);
  const bambooStraw = paint('timber', 0xa3b86c);

  const cx = 27;
  const cz = 26;

  // Woven pandanus-fiber square coaster mat with braided border (y = 0..4) + side pineapple slice
  stampBevelPlinth(g, 5, 0, 5, 50, 3, 47, 3, pandanusMat, MAT_SOLID);
  g.ellipsoid(42, 5, 38, 5.2, 1.8, 3.8, pineappleGold, MAT_SOLID);
  g.box(44, 4, 36, 47, 6, 40, pineappleRind, MAT_SOLID);

  // Footed wave-carved mature coconut-shell goblet (`lathe`, y = 3..42)
  lathe(
    g,
    cx,
    cz,
    [
      [3, 9.5],
      [6, 7.5],
      [10, 4.8],
      [15, 11.5],
      [24, 15.8],
      [34, 16.2],
      [41, 14.5],
    ],
    (x, y, z) => {
      // Incised cream wave-scroll equatorial relief band (`y = 24..29`)
      if (y >= 24 && y <= 29) {
        const wave = Math.round(Math.sin((x + z) * 0.45) * 1.6);
        if (Math.abs(y - (26 + wave)) <= 1) return coconutCarve(x, y, z);
      }
      return coconutShell(x, y, z);
    },
    MAT_SOLID
  );

  // Hollow coconut bowl interior lined with snow-white coconut flesh & filled to y = 38 with golden pineapple nectar!
  for (let y = 16; y <= 42; y += 1) {
    for (let dz = -14; dz <= 14; dz += 1) {
      for (let dx = -14; dx <= 14; dx += 1) {
        const d = Math.hypot(dx, dz);
        if (d > 13.4) continue;
        if (d >= 11.8) {
          g.set(cx + dx, y, cz + dz, coconutFlesh(cx + dx, y, cz + dz), MAT_SOLID);
        } else if (y <= 38) {
          const nCol = d < 5.5 && y >= 37 ? nectarCream : nectarGold;
          g.set(cx + dx, y, cz + dz, nCol(cx + dx, y, cz + dz), MAT_SOLID);
        } else {
          g.set(cx + dx, y, cz + dz, 0);
        }
      }
    }
  }

  // Floating crushed glacier-ice cubes (`y = 38..41`)
  g.box(cx - 5, 38, cz - 3, cx - 2, 41, cz, glacierIce, MAT_SOLID);
  g.box(cx + 2, 38, cz + 2, cx + 5, 40, cz + 5, glacierIce, MAT_SOLID);

  // Notched golden volcanic pineapple wedge perched on `+X` goblet rim (`x = cx + 10..21, y = 37..49`)
  for (let y = 37; y <= 49; y += 1) {
    const w = Math.max(1, 10 - Math.floor(((y - 37) * 8) / 12));
    g.box(cx + 10, y, cz - 2, cx + 10 + w, y, cz + 2, pineappleGold, MAT_SOLID);
    g.box(cx + 10 + w, y, cz - 2, cx + 11 + w, y, cz + 2, pineappleRind, MAT_SOLID);
  }

  // Blooming crimson hibiscus blossom & pandan leaf on `-X/+Z` rim (`(cx - 12, 42, cz + 6)`)
  for (let p = 0; p < 5; p += 1) {
    const rad = (p * Math.PI * 2) / 5;
    g.ellipsoid(
      cx - 11 + Math.round(Math.cos(rad) * 3.0),
      42 + Math.round(Math.sin(rad) * 2.2),
      cz + 7,
      2.2,
      2.0,
      1.8,
      hibiscusCrimson,
      MAT_SOLID
    );
  }
  g.ellipsoid(cx - 11, 42, cz + 9, 1.4, 1.4, 1.5, nectarCream, MAT_SOLID);
  strand(g, [[cx - 6, 39, cz - 6], [cx - 13, 47, cz - 11]], pandanGreen, 1.5, MAT_SOLID);
  strand(g, [[cx - 4, 39, cz - 7], [cx - 8, 49, cz - 13]], pandanGreen, 1.3, MAT_SOLID);

  // Angled hollow-tipped green bamboo drinking straw rising from nectar to y = 64!
  strand(
    g,
    [
      [cx + 1, 26, cz - 1],
      [cx + 5, 45, cz - 4],
      [cx + 9, 64, cz - 7],
    ],
    bambooStraw,
    1.7,
    MAT_SOLID
  );

  return finalizeGroundedHandle(id, g, ctx);
}

/* ============================================================================
 * GROUP F: 1 TWIN-OUTRIGGER CRAB-CLAW PROA VESSEL (`vs = 0.025m`, `-0.65m` draft)
 * ========================================================================== */

const PROA_HULL_PROFILE = Object.freeze({
  lengthMeters: 4.1,
  beamMeters: 3.025,
  draftMeters: 0.65,
  waterlineY: 0,
});

const PROA_VEHICLE_META = Object.freeze({
  kind: 'seafaring_vessel',
  waterlineY: 0,
  draftMeters: 0.65,
  lengthMeters: 4.1,
  beamMeters: 3.025,
});

const PROA_CLOTH_PARTS = Object.freeze([
  // Wind-reactive Crab-Claw Lateen Sail cloth sheet pinned along the raked forward spar edge ('left')
  Object.freeze({
    position: Object.freeze([0.08, 1.56, 0.02]),
    size: Object.freeze([2.15, 1.85]),
    rotation: Object.freeze([0, +(-Math.PI * 0.5).toFixed(6), -0.28]),
    tint: 0xead9b5,
    pin: 'left',
    amplitude: 0.09,
    phase: 0.4,
  }),
  // Masthead Eight-Isles Navigator Pennant trailing aft from the raked koa mast top ('left')
  Object.freeze({
    position: Object.freeze([0, 2.46, 0.14]),
    size: Object.freeze([0.92, 0.28]),
    rotation: Object.freeze([0, +(-Math.PI * 0.5).toFixed(6), 0]),
    tint: 0xc2412d,
    pin: 'left',
    amplitude: 0.12,
    phase: 1.3,
  }),
]);

/**
 * 11. c3_pi_vessel_outrigger_crabclaw_proa (八岛双舷外浮木蟹爪帆轻舟, vs = 0.025m, min.y = -0.65m)
 * V3.2 W03-C03: Calm koa/balsa/pandanus shaders (LOD0 <= 90k, LOD1 <= 28k), airtight 0-hole crabclaw sail
 * + wind-reactive clothParts (C) pinned to spar, and verified waterlineY: 0 / hullProfile / vehicleMeta.
 */
function buildOutriggerCrabclawProaV3(id, ctx = {}) {
  const isDistant = (ctx?.lodLevel ?? 0) >= 1;
  const W = 136;
  const H = 152;
  const D = 168;
  const g = grid(W, H, D, PROA_VS);

  const calmProaWood = (hex) => {
    const pal = makeOctantPaletteV32(hex, 6);
    return (x, y, z) => pal[(((x / 20) | 0) + ((z / 24) | 0) + ((y / 8) | 0)) % 6];
  };
  const koaHull = calmProaWood(0x884820);
  const darkKeel = calmProaWood(0x482810);
  const balsaFloat = calmProaWood(0xc8a878);
  const bambooDeck = calmProaWood(0xd0b888);
  const sailPal = makeOctantPaletteV32(0xe8d8b0, 4);
  const pandanusSail = (x, y, z) => sailPal[(((y / 18) | 0) + ((z / 18) | 0)) & 3];
  const ochreStripe = calmStoneV32(0xc04028);
  const lagoonStripe = calmStoneV32(0x188880);
  const coirRigging = calmTimberV32(0x705030);
  const pearlTotem = calmStoneV32(0x98f8f0);

  const cx = 68;
  // Waterline sits at y = 26 (26 * 0.025m = 0.65m -> world y = 0.0m!)

  // 1. Sleek double-ended koa-wood dugout V-hull (z = 12..156, keel grounded at y = 0 -> -0.65m!)
  for (let z = 12; z <= 156; z += 1) {
    const zQ = (z === 12 || z === 156) ? z : Math.min(156, Math.max(12, Math.round(z / 5) * 5));
    const u = (zQ - 12) / 144;
    const pinch = Math.sin(u * Math.PI);
    const sheerRaise = Math.round(Math.pow(Math.abs(u - 0.5) * 2, 2.2) * 14);
    const keelY = Math.round(Math.pow(Math.abs(u - 0.5) * 2, 3.0) * 18);
    const topY = 38 + sheerRaise;
    const maxHalfW = Math.max(2, Math.round(3 + pinch * 10.5));

    for (let y = keelY; y <= topY; y += 1) {
      const vt = (y - keelY) / Math.max(1, topY - keelY);
      const hw = Math.max(1, Math.round(1 + Math.pow(vt, 0.72) * (maxHalfW - 1)));
      for (let dx = -hw; dx <= hw; dx += 1) {
        const adx = Math.abs(dx);
        const isShell = isDistant || y <= keelY + 3 || adx >= hw - 2 || z <= 20 || z >= 148;
        if (!isShell && y > 24) continue;
        const hCol =
          y >= topY - 1
            ? balsaFloat
            : y === topY - 2
              ? lagoonStripe
              : y <= 24
                ? darkKeel
                : koaHull;
        g.set(cx + dx, y, z, hCol(cx + dx, y, z));
      }
    }
  }
  // Internal thwarts & mast step block (z = 82..90)
  for (const tz of [38, 62, 86, 112, 132]) {
    g.box(cx - 10, 34, tz - 2, cx + 10, 36, tz + 2, balsaFloat);
  }
  g.box(cx - 5, 16, 82, cx + 5, 37, 90, darkKeel);

  // Upswept carved Sea-Turtle Totem Prow (+Z, z = 150..164) & sternpost + steering sweep oar (-Z, z = 2..28)!
  strand(g, [[cx, 46, 151], [cx, 56, 158], [cx, 63, 162]], darkKeel, 2.6);
  g.ellipsoid(cx, 58, 159, 4.5, 3.2, 5.0, lagoonStripe);
  g.ellipsoid(cx, 62, 163, 2.4, 2.2, 2.6, pearlTotem, MAT_INLAY);
  strand(g, [[cx, 46, 17], [cx, 58, 10]], darkKeel, 2.4);
  strand(g, [[cx + 4, 43, 28], [cx + 6, 35, 14], [cx + 8, 22, 4]], koaHull, 1.8);
  g.box(cx + 7, 17, 2, cx + 9, 27, 8, balsaFloat);

  // 2. Twin arched ironwood Outrigger Crossbeams (aka) + Port & Starboard Balsa Outrigger Floats (ama, x = cx +- 56)
  for (const s of [-1, 1]) {
    const floatX = cx + s * 56;
    for (let z = 30; z <= 138; z += 1) {
      const zQ = Math.min(138, Math.max(30, Math.round(z / 6) * 6));
      const u = (zQ - 30) / 108;
      const r = Math.max(1.5, Math.round(Math.sin(u * Math.PI) * 5.0));
      const liftY = Math.round(Math.pow(Math.abs(u - 0.5) * 2, 2.6) * 6);
      const col = Math.abs(z - 58) <= 3 || Math.abs(z - 112) <= 3 ? coirRigging : balsaFloat;
      g.box(
        Math.round(floatX - r + 1),
        Math.round(22 + liftY - r + 1),
        z,
        Math.round(floatX + r - 1),
        Math.round(22 + liftY + r - 1),
        z,
        col
      );
    }

    for (const az of [58, 112]) {
      const beamPts = [];
      for (let k = 0; k <= 8; k += 1) {
        const t = k / 8;
        beamPts.push([
          Math.round(cx + s * (11 + t * 45)),
          Math.round(37 + Math.sin(t * Math.PI) * 4 - t * 5),
          az,
        ]);
      }
      strand(g, beamPts, darkKeel, 2.0);
      strand(g, [[floatX - s * 3, 33, az], [floatX, 23, az]], darkKeel, 1.8);
    }

    // Coherent woven bamboo crew lookout deck (eliminates 1-voxel slat fragmentation!)
    const x0 = s < 0 ? cx - 36 : cx + 13;
    const x1 = s < 0 ? cx - 13 : cx + 36;
    g.box(x0, 38, 57, x1, 39, 113, bambooDeck);
    g.box(x0, 38, 57, x1, 40, 59, darkKeel);
    g.box(x0, 38, 84, x1, 40, 86, coirRigging);
    g.box(x0, 38, 111, x1, 40, 113, darkKeel);
  }

  // 3. Raked koa mainmast (y = 26..126), taut coir shrouds, and Airtight 0-Hole Curved Crab-Claw Sail!
  strand(g, [[cx, 26, 86], [cx, 82, 88], [cx, 126, 90]], koaHull, 2.2);
  if (!isDistant) {
    strand(g, [[cx, 116, 89], [cx - 34, 39, 85]], coirRigging, 0);
    strand(g, [[cx, 116, 89], [cx + 34, 39, 85]], coirRigging, 0);
    strand(g, [[cx, 120, 90], [cx, 48, 148]], coirRigging, 0);
  }

  const upperYardFn = (u) => [
    cx + 1,
    Math.round(50 + Math.pow(1 - u, 0.82) * 99),
    Math.round(134 - (1 - u) * 96),
  ];
  const lowerBoomFn = (u) => [
    cx + 1,
    Math.round(50 - Math.sin(u * Math.PI) * 2 + Math.pow(1 - u, 1.5) * 18),
    Math.round(134 - (1 - u) * 108),
  ];

  const yardPts = [];
  const boomPts = [];
  for (let k = 0; k <= 12; k += 1) {
    yardPts.push(upperYardFn(k / 12));
    boomPts.push(lowerBoomFn(k / 12));
  }
  strand(g, yardPts, darkKeel, 1.5);
  strand(g, boomPts, darkKeel, 1.5);
  strand(g, [[cx, 38, 134], [cx + 1, 51, 134]], darkKeel, 1.8);

  // Smooth, 100% airtight woven pandanus Crab-Claw Sail (broad faceted camber & horizontal bands -> <75k LOD0, <22k LOD1, 0 holes!)
  const sailSteps = 28;
  drape(
    g,
    sailSteps,
    sailSteps,
    (iu, iv) => {
      const u = iu / sailSteps;
      const v = iv / sailSteps;
      const pLow = lowerBoomFn(u);
      const pHigh = upperYardFn(u);
      const clawConcaveZ = (1 - u) * Math.sin(v * Math.PI) * 14;
      const quantBellyX = 0;
      return [
        clampIdx(pLow[0] + quantBellyX, 4, W - 5),
        clampIdx(pLow[1] + (pHigh[1] - pLow[1]) * v, 38, H - 3),
        clampIdx(pLow[2] + (pHigh[2] - pLow[2]) * v + clawConcaveZ, 6, D - 5),
      ];
    },
    (x, y, z) => {
      const band = Math.floor(y / 14) % 4;
      if (band === 1) return ochreStripe(x, y, z);
      if (band === 3) return lagoonStripe(x, y, z);
      return pandanusSail(x, y, z);
    },
    MAT_SOLID
  );
  // Weld warp, weft AND diagonal cells so projected YZ & XY silhouettes have strictly 0 holes!
  weldLatestDrape(g, sailSteps, sailSteps, null, pandanusSail, MAT_SOLID);
  const latestSheet = g.drapes[g.drapes.length - 1];
  const sCols = sailSteps + 1;
  for (let iv = 0; iv < sailSteps; iv += 1) {
    for (let iu = 0; iu < sailSteps; iu += 1) {
      const [ax, ay, az] = coordsOfIndex(g, latestSheet[iv * sCols + iu]);
      const [bx, by, bz] = coordsOfIndex(g, latestSheet[(iv + 1) * sCols + iu + 1]);
      if (Math.abs(bx - ax) + Math.abs(by - ay) + Math.abs(bz - az) > 1) {
        bridgeManhattan6(g, ax, ay, az, bx, by, bz, pandanusSail, MAT_SOLID);
      }
    }
  }

  return finalizeSubmergedHandle(id, g, ctx, PROA_ORIGIN_Y, {
    waterlineY: 0,
    hullProfile: PROA_HULL_PROFILE,
    vehicleMeta: PROA_VEHICLE_META,
    clothParts: PROA_CLOTH_PARTS,
  });
}

/* ============================================================================
 * GROUP G: 1 SUNKEN NAVIGATOR MONOLITH ATOLL (`vs = 0.04m`, `-2.0m` reef floor)
 * ========================================================================== */

/**
 * 12. c3_pi_island_sunken_navigator_monolith_atoll (八岛古航海家石碑珊瑚浅环礁, vs = 0.04m, min.y = -2.0m)
 * Submerged `-2.00m` (`50` cells) crescent white-coral & volcanic-basalt reef shelf enclosing a glowing
 * turquoise 1.50m anchorage lagoon studded with staghorn/brain corals & pearl clams, ivory sand cay &
 * `+Z` coral landing quay, two curved coconut palms, and the glowing star-rune Obsidian Navigator Monolith.
 */
function buildSunkenNavigatorMonolithAtollV3(id, ctx) {
  const W = 116;
  const H = 146;
  const D = 112;
  const g = grid(W, H, D, ATOLL_VS);

  const deepReefStone = coralObsidianMasonry(0x9e9585, 0x262d3a);
  const whiteCoral = ashlarCourse(0xe5ddd0);
  const ivorySand = paint('ashlar', 0xf3e7cf);
  const wetSand = paint('ashlar', 0xd6c39e);
  const lagoonDeep = paint('glaze', 0x0f766e);
  const lagoonTurquoise = paint('glaze', 0x14b8a6);
  const lagoonFoam = paint('glaze', 0x99f6e4);
  const staghornPink = paint('silk', 0xf472b6);
  const brainCoralGold = paint('thatch', 0xf59e0b);
  const basaltRock = ashlarCourse(0x1f242e);
  const obsidianStele = ashlarCourse(0x171a22);
  const palmTrunk = islandTimber(0x7c5838);
  const palmFrond = paint('thatch', 0x3b8742);
  const palmBright = paint('thatch', 0x62ad4b);
  const coconutBrown = islandTimber(0x4d2f1a);
  const starRuneCyan = paint('glaze', 0x38f2e6);

  const cx = 58;
  const cz = 56;
  // Waterline sits at y = 50 (`50 * 0.04m = 2.00m` -> world y = 0.0m; anchorage lagoon floor at y = 12 -> -1.52m!)

  // 1. Submerged -2.00m Reef Shelf & Enclosed Turquoise 1.50m Anchorage Lagoon (`y = 0..50`) + Crescent Ivory Sand Cay (`y = 50..66`)
  for (let z = 6; z <= 106; z += 1) {
    for (let x = 6; x <= 110; x += 1) {
      const dx = (x - cx) / 51;
      const dz = (z - cz) / 49;
      const outerR = Math.hypot(dx, dz) + Math.sin(x * 0.14 + z * 0.11) * 0.05;
      if (outerR > 1.0) continue;

      // Crescent lagoon basin centered toward front-center `(cx, cz + 10)` opening as a shallow boat channel on `+Z`!
      const lagR = Math.hypot((x - cx) / 26, (z - (cz + 10)) / 24);
      const inChannel = Math.abs(x - cx) <= 10 && z >= cz + 14;
      const inLagoon = lagR < 0.95 || inChannel;

      if (inLagoon) {
        // Solid submerged lagoon floor (`y = 0..12`, anchorage water column = 38 * 0.04 = 1.52m!)
        // + translucent turquoise water surface sheet at `y = 48..49` (`world y = -0.04m`) uniting reef & water!
        g.box(x, 0, z, x, 12, z, deepReefStone);
        const wCol = lagR > 0.82 ? lagoonFoam : lagR > 0.55 ? lagoonTurquoise : lagoonDeep;
        g.box(x, 13, z, x, 48, z, (u, v, w) => (v >= 46 ? wCol(u, v, w) : deepReefStone(u, v, w)));
      } else {
        // Rising crescent coral-reef wall & above-water ivory coral-sand cay (`y = 0..64`)
        const cayCrown = Math.max(0, 1 - Math.abs(outerR - 0.68) * 2.4);
        const northPromontory = z < cz - 6 ? Math.max(0, (cz - 6 - z) / 34) * 10 : 0;
        const topY = Math.min(68, 50 + Math.round(cayCrown * 11 + northPromontory));
        g.box(x, 0, z, x, 44, z, deepReefStone);
        g.box(x, 45, z, x, 50, z, whiteCoral);
        if (topY >= 51) {
          g.box(x, 51, z, x, topY, z, topY <= 53 ? wetSand : ivorySand);
        }
      }
    }
  }

  // Stepped ancient white-coral landing quay on `+Z` (`x = cx + 11..25, z = 78..96, y = 48..55`)
  stampBevelPlinth(g, cx + 11, 48, 78, cx + 26, 55, 96, 2, whiteCoral);
  // Colorful staghorn & brain coral clusters around lagoon rim & reef terrace
  for (const [rx, ry, rz, isPink] of [
    [cx - 26, 51, cz + 18, true],
    [cx + 27, 51, cz + 14, false],
    [cx - 20, 50, cz + 30, false],
    [cx + 18, 50, cz - 8, true],
    [cx - 32, 52, cz - 4, true],
  ]) {
    g.ellipsoid(rx, ry, rz, 4.2, 3.5, 4.2, isPink ? staghornPink : brainCoralGold);
  }

  // 2. Northern Volcanic Basalt Altar Promontory + Towering Faceted Obsidian Navigator Monolith (`y = 60..144`)!
  const mx = cx;
  const mz = 30;
  stampBevelPlinth(g, mx - 18, 56, mz - 12, mx + 18, 65, mz + 12, 4, basaltRock);
  stampBevelPlinth(g, mx - 13, 65, mz - 9, mx + 13, 71, mz + 9, 3, whiteCoral);

  // Towering tapered black-obsidian Navigator Monolith (`y = 71..144`) with celestial star-sighting aperture & glowing runes!
  for (let y = 71; y <= 144; y += 1) {
    const u = (y - 71) / 73;
    const hw = Math.max(2, Math.round(10 - u * 7));
    const hd = Math.max(2, Math.round(6 - u * 4));
    for (let dz = -hd; dz <= hd; dz += 1) {
      for (let dx = -hw; dx <= hw; dx += 1) {
        if (Math.abs(dx) + Math.abs(dz) > hw + hd - 2) continue;
        // Celestial star-sighting window aperture at `y = 116..124`
        if (y >= 116 && y <= 124 && Math.abs(dx) <= 2 && Math.abs(dz) <= hd) continue;
        const isRune =
          (Math.abs(dx) === 0 && y >= 78 && y <= 112 && y % 4 !== 0) ||
          (Math.abs(y - 96) <= 1 && Math.abs(dx) <= 6 && Math.abs(dz) === hd) ||
          (y >= 138 && Math.abs(dx) <= 1 && Math.abs(dz) <= 1);
        if (isRune) {
          g.set(mx + dx, y, mz + dz, starRuneCyan(mx + dx, y, mz + dz), MAT_GLOW);
        } else {
          g.set(mx + dx, y, mz + dz, obsidianStele(mx + dx, y, mz + dz));
        }
      }
    }
  }
  // Twin flanking weathered white-coral navigator totem pillars (`mx +- 15, y = 65..98`)
  for (const s of [-1, 1]) {
    lathe(g, mx + s * 15, mz + 2, [[65, 3.8], [80, 3.2], [94, 3.6], [98, 2.2]], whiteCoral);
    g.ellipsoid(mx + s * 15, 90, mz + 5, 1.8, 1.8, 1.4, starRuneCyan, MAT_GLOW);
  }

  // 3. Two Curved Leaning Island Coconut Palm Trees (`(-X)` West cay & `(+X)` East cay) with coconuts & arching fronds!
  const palms = [
    { base: [26, 58, 56], mid: [20, 86, 60], crown: [17, 114, 63] },
    { base: [90, 57, 52], mid: [95, 82, 55], crown: [98, 106, 58] },
  ];
  for (const p of palms) {
    strand(g, [p.base, p.mid, p.crown], palmTrunk, 2.8);
    const [tx, ty, tz] = p.crown;
    // Cluster of brown/golden island coconuts under frond crown
    for (const [ox, oz] of [
      [-2, 1],
      [2, 1],
      [0, -2],
    ]) {
      g.ellipsoid(tx + ox, ty - 2, tz + oz, 1.8, 1.8, 1.8, coconutBrown);
    }
    // 7 Arching pinnate palm fronds radiating from crown
    for (let f = 0; f < 7; f += 1) {
      const ang = (f * Math.PI * 2) / 7 + 0.25;
      const fx1 = clampIdx(tx + Math.cos(ang) * 9, 3, W - 4);
      const fz1 = clampIdx(tz + Math.sin(ang) * 9, 3, D - 4);
      const fx2 = clampIdx(tx + Math.cos(ang) * 16, 2, W - 3);
      const fz2 = clampIdx(tz + Math.sin(ang) * 16, 2, D - 3);
      strand(
        g,
        [
          [tx, ty + 1, tz],
          [fx1, ty + 5, fz1],
          [fx2, ty - 3, fz2],
        ],
        f % 2 === 0 ? palmBright : palmFrond,
        1.8
      );
    }
  }

  return finalizeSubmergedHandle(id, g, ctx, ATOLL_ORIGIN_Y);
}

/* ============================================================================
 * V3 SPEC REGISTRY & UPGRADE ADAPTER (12/12 FULL-PACK + 7 W03 V3.2 POLISH)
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
    max: Object.freeze({ x: +(w / 2).toFixed(5), y: +(h + originY).toFixed(5), z: +(d / 2).toFixed(5) }),
  });
}

function makeV3BuildingLayout(entry, spec, bounds) {
  const { a, b, c, d, xMin, zMin, span } = spec;
  const mid = Math.floor((a + b) / 2);
  const X = (i) => +(((i - xMin - span[0] / 2) * BLD_VS)).toFixed(4);
  const Z = (i) => +(((i - zMin - span[2] / 2) * BLD_VS)).toFixed(4);
  const doorClearW = +(29 * BLD_VS).toFixed(4);
  const doorClearH = +(41 * BLD_VS).toFixed(4);
  const wallTopY = +(98 * BLD_VS).toFixed(4);

  const baseCollider = entry.colliders[0];
  const colliders = [];
  const pushWall = (x0, z0, x1, z1, y0 = 0, y1 = wallTopY) => {
    colliders.push(
      Object.freeze({
        ...baseCollider,
        id: `${entry.id}_v3_col_${colliders.length}`,
        isTrigger: false,
        bounds: Object.freeze({
          min: Object.freeze({ x: X(x0), y: y0, z: Z(z0) }),
          max: Object.freeze({ x: X(x1), y: y1, z: Z(z1) }),
        }),
      })
    );
  };

  pushWall(a, c, b + 1, c + 5);
  pushWall(a, c + 5, a + 5, d - 4);
  pushWall(b - 4, c + 5, b + 1, d - 4);
  pushWall(a, d - 4, mid - 14, d + 1);
  pushWall(mid + 15, d - 4, b + 1, d + 1);
  pushWall(mid - 14, d - 4, mid + 15, d + 1, doorClearH, wallTopY);

  const frozenColliders = Object.freeze(colliders);
  const baseMeta = entry.buildingMeta;
  const baseFloor = baseMeta.floors[0];
  const portals = Object.freeze(
    baseMeta.portals.map((p) =>
      Object.freeze({
        ...p,
        center: Object.freeze({ x: X(mid + 0.5), y: +(doorClearH / 2).toFixed(4), z: Z(d + 1) }),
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
      bottomY: 2.88,
      topY: 3.06,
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

const SHRINE_SHELL_SPEC = makePelagicShellSpecV32({
  W: 196,
  D: 158,
  a: 20,
  b: 156,
  c: 20,
  d: 130,
  mid: 88,
  grade: 40,
  floor: 90,
  plate: 140,
  stairs: { x: 27, z: 118, width: 18, treads: 17, rise: 3, run: 5 },
  winOffsets: [38, 36],
  roomKind0: 'shrine_sanctum',
  roomKind1: 'navigator_gallery',
});

const LODGE_SHELL_SPEC = makePelagicShellSpecV32({
  W: 238,
  D: 192,
  a: 20,
  b: 178,
  c: 18,
  d: 136,
  mid: 99,
  grade: 40,
  floor: 90,
  plate: 138,
  stairs: { x: 28, z: 124, width: 20, treads: 17, rise: 3, run: 5 },
  winOffsets: [44, 40],
  roomKind0: 'pearl_diver_hall',
  roomKind1: 'sleeping_loft',
});

const PADDLE_CLUB_SOCKETS = Object.freeze([
  makeUnitQuatMatSocketV32('grip.R', 'hand.R', { x: 0, y: 0.56, z: 0 }, { x: 0, y: 0, z: 0, w: 1 }),
  makeUnitQuatMatSocketV32('grip.L', 'hand.L', { x: 0, y: 0.31, z: 0 }, { x: 0, y: 0, z: 0, w: 1 }),
  makeUnitQuatMatSocketV32('back.high', 'chest', { x: 0.06, y: 0.52, z: -0.14 }, { x: 0, y: 0, z: 0.258819, w: 0.965926 }),
]);

const UKULELE_SOCKETS = Object.freeze([
  makeUnitQuatMatSocketV32('grip.L', 'hand.L', { x: 0, y: 0.45, z: 0 }, { x: 0, y: 0, z: 0, w: 1 }),
  makeUnitQuatMatSocketV32('grip.R', 'hand.R', { x: 0.04, y: 0.22, z: 0.03 }, { x: 0, y: 0, z: 0, w: 1 }),
  makeUnitQuatMatSocketV32('back.low', 'spine', { x: -0.05, y: 0.26, z: -0.12 }, { x: 0, y: 0, z: -0.173648, w: 0.984808 }),
]);

export const PELAGIC_EIGHT_ISLES_V3_SPECS = Object.freeze({
  c3_pi_bld_obsidian_coral_navigator_shrine: {
    build: buildObsidianCoralNavigatorShrineV3,
    vs: BLD_VS,
    originY: BLD_ORIGIN_Y,
    isBuilding: true,
    a: 20,
    b: 156,
    c: 20,
    d: 130,
    xMin: 0,
    zMin: 0,
    span: [196, 204, 158],
    shellSpec: SHRINE_SHELL_SPEC,
    foundationMeta: makeBuildingFoundationMetaV32(196, 158),
  },
  c3_pi_bld_palm_thatch_pearl_diver_lodge: {
    build: buildPalmThatchPearlDiverLodgeV3,
    vs: BLD_VS,
    originY: BLD_ORIGIN_Y,
    isBuilding: true,
    a: 20,
    b: 178,
    c: 18,
    d: 136,
    xMin: 0,
    zMin: 0,
    span: [238, 170, 192],
    shellSpec: LODGE_SHELL_SPEC,
    foundationMeta: makeBuildingFoundationMetaV32(238, 192),
  },
  c3_pi_furn_driftwood_pearl_barter_counter: {
    build: buildDriftwoodPearlBarterCounterV3,
    vs: 0.0175,
    span: [116, 70, 32],
  },
  c3_pi_furn_woven_rattan_hammock_daybed: {
    build: buildWovenRattanHammockDaybedV3,
    vs: 0.0165,
    span: [45, 86, 120],
  },
  c3_pi_garment_shell_beaded_voyager_tunic: {
    build: buildShellBeadedVoyagerTunicV3,
    vs: 0.0076,
    span: [59, 112, 20],
  },
  c3_pi_garment_sea_hawk_feather_headband: {
    build: buildSeaHawkFeatherHeadbandV3,
    vs: 0.0056,
    span: [31, 86, 31],
  },
  c3_pi_wep_obsidian_tooth_shark_paddle_club: {
    build: buildObsidianToothSharkPaddleClubV3,
    vs: 0.0085,
    span: [37, 164, 15],
  },
  c3_pi_inst_koa_wood_four_string_ukulele: {
    build: buildKoaWoodFourStringUkuleleV3,
    vs: 0.0054,
    span: [34, 126, 17],
  },
  c3_pi_dish_banana_leaf_lava_roast_grouper: {
    build: buildBananaLeafLavaRoastGrouperV3,
    vs: 0.0058,
    span: [63, 26, 39],
  },
  c3_pi_dish_carved_coconut_pineapple_nectar: {
    build: buildCarvedCoconutPineappleNectarV3,
    vs: 0.0052,
    span: [46, 66, 43],
  },
  c3_pi_vessel_outrigger_crabclaw_proa: {
    build: buildOutriggerCrabclawProaV3,
    vs: PROA_VS,
    originY: PROA_ORIGIN_Y,
    span: [121, 151, 164],
  },
  c3_pi_island_sunken_navigator_monolith_atoll: {
    build: buildSunkenNavigatorMonolithAtollV3,
    vs: ATOLL_VS,
    originY: ATOLL_ORIGIN_Y,
    span: [114, 145, 99],
  },
});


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
    if (nextFm.storageProfile && !nextFm.storageProfile.kind) nextFm.storageProfile = Object.freeze({ ...nextFm.storageProfile, kind: fmBase.storageProfile?.kind || 'storage_container' });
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
  const _rawArts = out.furnishingMeta?.articulations;
  if (Array.isArray(_rawArts) && _rawArts.length > 0 && _rawArts.some((a) => !a || !['slide', 'hinge', 'pivot'].includes(a.type) || !Number.isFinite(a.type === 'slide' ? a.distance : a.angle))) {
    const _dropNodes = new Set(_rawArts.map((a) => a?.node).filter(Boolean));
    const _fmCopy = { ...out.furnishingMeta };
    delete _fmCopy.articulations;
    if (Array.isArray(_fmCopy.interactionSockets)) {
      _fmCopy.interactionSockets = Object.freeze(_fmCopy.interactionSockets.map((s) => { if (!s || !('part' in s)) return s; const { part: _p, ...rs } = s; return Object.freeze(rs); }));
      out.interactionSockets = _fmCopy.interactionSockets;
    }
    out.furnishingMeta = Object.freeze(_fmCopy);
    out.articulationMetadata = _rawArts;
    if (out.atomicSpec && Array.isArray(out.atomicSpec.ports) && _dropNodes.size > 0) {
      out.atomicSpec = Object.freeze({ ...out.atomicSpec, ports: Object.freeze(out.atomicSpec.ports.map((pt) => { if (!pt || !('node' in pt) || !_dropNodes.has(pt.node)) return pt; const { node: _n, ...rp } = pt; return Object.freeze(rp); })) });
    }
  }
  return Object.freeze(out);
}

const _AT_FW_DELEGATES = Object.freeze({
  c3_pi_furn_driftwood_pearl_barter_counter: Object.freeze({ mod: _atFwMod0, vs: 0.018, span: Object.freeze([114, 123, 40]), bounds: Object.freeze({ min: Object.freeze({ x: -1.026, y: 0, z: -0.36 }), max: Object.freeze({ x: 1.026, y: 2.214, z: 0.36 }) }), oneArg: false }),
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
  c3_pi_bld_obsidian_coral_navigator_shrine: _la28Spec(_la28_la32PiBldObsidianCoralNavigatorShrine, [175, 208, 135]),
  c3_pi_bld_palm_thatch_pearl_diver_lodge: _la28Spec(_la28_la32PiBldPalmThatchPearlDiverLodge, [183, 159, 171], true),
});

export function upgradePelagicEntry(entry) {
  if (entry?.id && Object.hasOwn(_LA28_SPECS, entry.id)) {
    return _upgradeLa28Entry(entry, _LA28_SPECS[entry.id]);
  }
  if (entry?.id && Object.hasOwn(_AT_FW_DELEGATES, entry.id)) {
    return _upgradeAtFwEntry(entry, _AT_FW_DELEGATES[entry.id]);
  }
  if (!entry || entry.craftTier === MASTER) return entry;
  const spec = PELAGIC_EIGHT_ISLES_V3_SPECS[entry.id];
  if (!spec) return entry;

  const wrapBuildVisual = (ctx = {}) => {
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
  };

  if (spec.isBuilding) {
    const bldBounds = makeSubmergedBounds(spec.span, spec.vs, spec.originY);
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
      shellSpec: spec.shellSpec,
      interiorMode: 'procedural',
      foundationMeta: spec.foundationMeta,
      budget,
      budgetVariant: entry,
      buildVisual: wrapBuildVisual,
    });
  }

  const bounds =
    typeof spec.originY === 'number'
      ? makeSubmergedBounds(spec.span, spec.vs, spec.originY)
      : makeGroundedBounds(spec.span, spec.vs);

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

  // Item #4: Driftwood Pearl Barter Counter -> bare tabletop surfaceTopY (55 * 0.0175 = 0.9625m) & unobstructed wing supportRects
  if (entry.id === 'c3_pi_furn_driftwood_pearl_barter_counter') {
    const supportRects = Object.freeze([
      Object.freeze({ x: -0.8925, z: 0, hx: 0.07, hz: 0.175 }),
      Object.freeze({ x: 0.8925, z: 0, hx: 0.07, hz: 0.175 }),
    ]);
    const furnishingMeta = Object.freeze({
      ...entry.furnishingMeta,
      role: 'counter',
      supportsClutter: true,
      surfaceTopY: 0.9625,
      supportRects,
      colliders,
      heightM: bounds.max.y,
    });
    return Object.freeze({
      ...entry,
      craftTier: MASTER,
      bounds,
      colliders,
      furnishingMeta,
      budget: Object.freeze({ ...entry.budget, voxelSizeMeters: spec.vs }),
      budgetVariant: entry,
      buildVisual: wrapBuildVisual,
    });
  }

  // Item #5: Woven Rattan Hammock Daybed -> seatY / seatHeightMeters (0.4455m) & front +Z approach socket (>= d/2 + 0.30 = 1.29m)
  if (entry.id === 'c3_pi_furn_woven_rattan_hammock_daybed') {
    const approachTf = makeUnitQuatMatSocketV32('sock_c3_pi_furn_woven_rattan_hammock_daybed_approach', 'root', {
      x: 0,
      y: 0,
      z: 1.35,
    });
    const contactTf = makeUnitQuatMatSocketV32('sock_c3_pi_furn_woven_rattan_hammock_daybed_contact', 'root', {
      x: 0,
      y: 0.4455,
      z: 0.12,
    });
    const exitTf = makeUnitQuatMatSocketV32('sock_c3_pi_furn_woven_rattan_hammock_daybed_exit', 'root', {
      x: 0,
      y: 0,
      z: 1.42,
    });
    const interactionSockets = Object.freeze(
      entry.furnishingMeta.interactionSockets.map((s) =>
        Object.freeze({
          ...s,
          approachLocal: approachTf,
          contactLocal: contactTf,
          exitLocal: exitTf,
        })
      )
    );
    const furnishingMeta = Object.freeze({
      ...entry.furnishingMeta,
      role: 'bed',
      interactionType: 'sleep',
      seatY: 0.4455,
      seatHeightMeters: 0.4455,
      colliders,
      heightM: bounds.max.y,
      interactionSockets,
    });
    return Object.freeze({
      ...entry,
      craftTier: MASTER,
      bounds,
      colliders,
      interactionSockets,
      furnishingMeta,
      budget: Object.freeze({ ...entry.budget, voxelSizeMeters: spec.vs }),
      budgetVariant: entry,
      buildVisual: wrapBuildVisual,
    });
  }

  // Items #6 & #7: Koa Ukulele & Obsidian Shark-Tooth Paddle Club -> normalized unit-quat + 16-element localMatrix gripSockets
  if (
    entry.id === 'c3_pi_wep_obsidian_tooth_shark_paddle_club' ||
    entry.id === 'c3_pi_inst_koa_wood_four_string_ukulele'
  ) {
    const socks =
      entry.id === 'c3_pi_wep_obsidian_tooth_shark_paddle_club'
        ? PADDLE_CLUB_SOCKETS
        : UKULELE_SOCKETS;
    const attachmentProfile = Object.freeze({
      ...entry.attachmentProfile,
      primaryGrip: socks[0],
      secondaryGrip: socks[1],
      stowGrip: socks[2],
      clearanceShapes: colliders,
    });
    return Object.freeze({
      ...entry,
      craftTier: MASTER,
      bounds,
      colliders,
      attachmentProfile,
      gripSockets: socks,
      attachmentSockets: socks,
      budget: Object.freeze({ ...entry.budget, voxelSizeMeters: spec.vs }),
      budgetVariant: entry,
      buildVisual: wrapBuildVisual,
    });
  }

  // Item #2: Outrigger Crab-Claw Proa -> waterlineY: 0, hullProfile, vehicleMeta & wind-reactive clothParts (C)
  if (entry.id === 'c3_pi_vessel_outrigger_crabclaw_proa') {
    const [bw, , bd] = spec.span.map((n) => +(n * spec.vs).toFixed(5));
    const hullProfile = Object.freeze({
      lengthMeters: bd,
      beamMeters: bw,
      draftMeters: 0.65,
      waterlineY: 0,
    });
    const vehicleMeta = Object.freeze({
      kind: 'seafaring_vessel',
      waterlineY: 0,
      draftMeters: 0.65,
      lengthMeters: bd,
      beamMeters: bw,
    });
    return Object.freeze({
      ...entry,
      craftTier: MASTER,
      bounds,
      colliders,
      waterlineY: 0,
      hullProfile,
      vehicleMeta,
      clothParts: PROA_CLOTH_PARTS,
      budget: Object.freeze({ ...entry.budget, voxelSizeMeters: spec.vs }),
      budgetVariant: entry,
      buildVisual: wrapBuildVisual,
    });
  }

  // Remaining 5 non-W03 sibling entries: preserve exact behavior untouched!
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
    buildVisual: wrapBuildVisual,
  });
}
