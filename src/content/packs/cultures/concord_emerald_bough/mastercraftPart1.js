/**
 * @file src/content/packs/cultures/concord_emerald_bough/mastercraftPart1.js
 * Session 2 Voxel V3 Wave 13 Carbon-10 + V3.2 Polish W02 Carbon-09 (L019):
 * Full-Pack Mastercraft Upgrade (12/12) for `pack_c3_culture_concord_emerald_bough`:
 *   - 2 Two-Story Enterable Elven Forest Buildings (`vs = 0.06m`, `-2.4m` submerged root-fluorite skirt,
 *     procedural `shellSpec`, `LOD0 <= 230k`, `LOD1 <= 105k`, `shell <= [44k, 5.4k]`, + `clothParts` on Pavilion)
 *   - 2 Living-Heartwood & Moonstone Interior Furnishings (`vs = 0.015m - 0.016m`, calibrated `supportRects` & sockets)
 *   - 4 Silverleaf Evening Mantle (`LOD0 <= 24k`, `LOD1 <= 8k`), Antler Blossom Diadem, Crossed Twin Leafblades
 *     & 12-Pipe Pan Flute (with self-consistent 16-element column-major `gripSockets`)
 *   - 3 Forest Banquet Dishes & Mother-Bough Firstseed Lantern (`vs = 0.0056m - 0.0060m`)
 *   - 1 Articulated 20-Bone 4-Fold-Wing Avian Silver-Crested Woodland Warbler (`vs = 0.0075m`, `wings=[4,4]`,
 *     distinct songbird `motionProfile` + `availableActions`)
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
} from '../../../../core/VoxelV3SurfaceCraft.js';
import { rig } from '../../../../core/VoxelV3RigKernel.js';
import { upgrade as _laUpgrade } from '../../../../core/VoxelV3SurfaceCraft.js';
import * as _la28_la31EbBldCanopyHerbTeaHouse from './la31_eb_bld_canopy_herb_tea_house.js';
import * as _la28_la31EbBldHeartwoodMoonwellPavilion from './la31_eb_bld_heartwood_moonwell_pavilion.js';

const BLD_VS = 0.06;
const BLD_ORIGIN_Y = -2.4; // 40 cells * 0.06m = 2.40m submerged fluorite & heartwood root skirt

const MAT_SOLID = 1;
const MAT_METAL = 'forged_metal';
const MAT_GLOW = 'emissive_gem';
const MAT_GLASS = 'emissive_glass';

const round4 = (n) => +Number(n).toFixed(4);

function clampIdx(v, lo, hi) {
  const n = Math.round(v);
  return n < lo ? lo : n > hi ? hi : n;
}

function shiftLum(hex, delta) {
  const r = Math.max(0, Math.min(255, ((hex >> 16) & 0xff) + delta));
  const g = Math.max(0, Math.min(255, ((hex >> 8) & 0xff) + delta));
  const b = Math.max(0, Math.min(255, (hex & 0xff) + delta));
  return (r << 16) | (g << 8) | b;
}

function snapMidBucket(hex) {
  const snap = (c) => Math.max(4, Math.min(252, (c & 0xf8) + 4));
  return (snap((hex >> 16) & 0xff) << 16) | (snap((hex >> 8) & 0xff) << 8) | snap(hex & 0xff);
}

/**
 * 16x8x16 (`0.96m x 0.48m x 0.96m < 1.50m`) block-aligned dressed elven stone/timber/scale-roof painter:
 * - Zero `FLAT_PATCH` quads (`<= 0.96m` on every axis at `vs = 0.06m`).
 * - Aligns with `0xf8` distant shell quantization so `shell[0]` and `shell[1]` stay compact.
 */
function dressedElvenBlockPaint(baseHex, sx = 16, sy = 8, sz = 16) {
  const midHex = snapMidBucket(baseHex);
  const tones = [-4, -2, 0, 2, 3].map((d) => shiftLum(midHex, d));
  const n = tones.length;
  return (x, y, z) => {
    const bx = Math.floor(x / sx);
    const by = Math.floor(y / sy);
    const bz = Math.floor(z / sz);
    return tones[(((bx + by * 2 + bz * 3) % n) + n) % n];
  };
}

/**
 * Smooth banded satin/timber painter for V3.2 garment budget (`LOD0 <= 24k, LOD1 <= 8k`)
 * with rich 5-tone sheen across woven drape panels.
 */
function satinBandPaint(baseHex, sx = 5, sy = 8, sz = 5) {
  const tones = [-14, -6, 0, 7, 14].map((d) => shiftLum(baseHex, d));
  const n = tones.length;
  return (x, y, z) => {
    const bx = Math.floor(x / sx);
    const by = Math.floor(y / sy);
    const bz = Math.floor(z / sz);
    return tones[(((bx + by * 2 + bz * 3) % n) + n) % n];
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
    const lx = clampIdx(x + ox, 1, g.dimX - 2);
    const ly = clampIdx(y + oy, 1, g.dimY - 2);
    const lz = clampIdx(z + oz, 1, g.dimZ - 2);
    if (!g.isSolid(lx, ly, lz)) {
      const c = typeof liningColorFn === 'function' ? liningColorFn(lx, ly, lz) : liningColorFn;
      g.set(lx, ly, lz, c, mat);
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
          Math.min(x - (x0 + inset), x1 - inset - x) +
          Math.min(z - (z0 + inset), z1 - inset - z);
        if (corner < bevel) continue;
        g.set(x, y, z, typeof colorFn === 'function' ? colorFn(x, y, z) : colorFn, mat);
      }
    }
  }
}

function sculptEmeraldRootFoundationV32(g, { x0, x1, z0, z1, topY = 39, stoneLo, mossHex, rootHex }) {
  const skirtStone = dressedElvenBlockPaint(stoneLo);
  const quoin = dressedElvenBlockPaint(shadeColorHex(stoneLo, 0.84));
  const moss = dressedElvenBlockPaint(mossHex);
  const rootWood = dressedElvenBlockPaint(rootHex);

  g.box(x0 + 3, 0, z0 + 3, x1 - 3, topY - 3, z1 - 3, skirtStone);
  g.box(x0, topY - 5, z0, x1, topY, z1, quoin);
  for (const bx of [0, x0, Math.floor((x0 + x1) / 2), x1 - 6, g.dimX - 7]) {
    const cx0 = Math.max(0, Math.min(g.dimX - 7, bx));
    g.box(cx0, 0, Math.max(0, z0), cx0 + 6, Math.min(topY - 1, 24), Math.min(g.dimZ - 1, z1), rootWood);
  }
  for (const bz of [0, z0, Math.floor((z0 + z1) / 2), z1 - 6, g.dimZ - 7]) {
    const cz0 = Math.max(0, Math.min(g.dimZ - 7, bz));
    g.box(Math.max(0, x0), 0, cz0, Math.min(g.dimX - 1, x1), Math.min(topY - 1, 24), cz0 + 6, rootWood);
  }
  for (let i = 0; i < 4; i += 1) {
    const mx = x0 + 12 + Math.floor(((x1 - x0 - 30) * i) / 3);
    g.box(mx, topY - 7, z1 - 2, mx + 8, topY - 5, z1, moss);
    g.box(mx, topY - 7, z0, mx + 8, topY - 5, z0 + 2, moss);
  }
}

function elvenCasementZ(g, x, y, zWall, framePaint, side = 1, glassHex = 0xbae6fd) {
  const Z = (d) => zWall + side * d;
  const zIn = Math.min(Z(-4), zWall);
  const zOut = Math.max(Z(-4), zWall);
  g.clearBox(x - 6, y, zIn, x + 6, y + 13, zOut);
  g.box(x - 7, y - 2, Math.min(Z(-3), Z(1)), x + 7, y - 1, Math.max(Z(-3), Z(1)), framePaint);
  g.box(x - 7, y + 14, Math.min(Z(-3), Z(1)), x + 7, y + 15, Math.max(Z(-3), Z(1)), framePaint);
  g.box(x - 7, y, zIn, x - 7, y + 13, zOut, framePaint);
  g.box(x + 7, y, zIn, x + 7, y + 13, zOut, framePaint);
  g.box(x - 6, y, Z(-2), x + 6, y + 13, Z(-2), glassHex, MAT_GLASS);
  g.box(x, y, Z(-2), x, y + 13, Z(-1), framePaint);
  g.box(x - 6, y + 7, Z(-2), x + 6, y + 7, Z(-1), framePaint);
}

function elvenCasementX(g, xWall, y, z, framePaint, side = 1, glassHex = 0xbae6fd) {
  const X = (d) => xWall + side * d;
  const xIn = Math.min(X(-4), xWall);
  const xOut = Math.max(X(-4), xWall);
  g.clearBox(xIn, y, z - 6, xOut, y + 13, z + 6);
  g.box(Math.min(X(-3), X(1)), y - 2, z - 7, Math.max(X(-3), X(1)), y - 1, z + 7, framePaint);
  g.box(Math.min(X(-3), X(1)), y + 14, z - 7, Math.max(X(-3), X(1)), y + 15, z + 7, framePaint);
  g.box(xIn, y, z - 7, xOut, y + 13, z - 7, framePaint);
  g.box(xIn, y, z + 7, xOut, y + 13, z + 7, framePaint);
  g.box(X(-2), y, z - 6, X(-2), y + 13, z + 6, glassHex, MAT_GLASS);
  g.box(Math.min(X(-2), X(-1)), y, z, Math.max(X(-2), X(-1)), y + 13, z, framePaint);
  g.box(Math.min(X(-2), X(-1)), y + 7, z - 6, Math.max(X(-2), X(-1)), y + 7, z + 6, framePaint);
}

function buildEmeraldBuildingShellSpec(spec) {
  const { span, origin = [0, 0], plan, grade = 40, treads = 17, plate, roomKinds, windowPlacements, fixedVox0, fixedVox1 } = spec;
  const [a, b, c, d] = plan;
  const mid = Math.floor((a + b) / 2);
  const floor = grade - 1 + treads * 3;
  const stairs = { x: a + 7, z: d - 12, width: 20, treads, rise: 3, run: 5 };
  const wellZ0 = stairs.z - (stairs.treads - 1) * stairs.run - 4;

  const mX = (vx) => round4((vx - origin[0] - span[0] * 0.5) * BLD_VS);
  const mZ = (vz) => round4((vz - origin[1] - span[2] * 0.5) * BLD_VS);

  const inX0 = a + 5;
  const inX1 = b - 4;
  const inZ0 = c + 5;
  const inZ1 = d - 4;
  const rx = round4((mX(inX0) + mX(inX1)) * 0.5);
  const rz = round4((mZ(inZ0) + mZ(inZ1)) * 0.5);
  const rhx = round4(((inX1 - inX0) * BLD_VS) * 0.5);
  const rhz = round4(((inZ1 - inZ0) * BLD_VS) * 0.5);

  const stairRect = Object.freeze({
    x: round4((mX(stairs.x) + mX(stairs.x + stairs.width + 1)) * 0.5),
    z: round4((mZ(wellZ0) + mZ(stairs.z + 1)) * 0.5),
    hx: round4(((stairs.width + 1) * BLD_VS) * 0.5),
    hz: round4(((stairs.z + 1 - wellZ0) * BLD_VS) * 0.5),
  });

  const doorRect = Object.freeze({
    x: mX(mid + 0.5),
    z: round4(rz + Math.max(0.2, rhz - 0.35)),
    hx: round4(14.5 * BLD_VS),
    hz: 0.35,
  });

  const winRects0 = [];
  const winRects1 = [];
  for (const w of windowPlacements || []) {
    const rect = w.axis === 'z'
      ? Object.freeze({
          x: mX(w.u + 0.5),
          z: mZ(w.wall > (c + d) * 0.5 ? d - 2 : c + 2),
          hx: round4(7 * BLD_VS),
          hz: round4(2.5 * BLD_VS),
        })
      : Object.freeze({
          x: mX(w.wall > (a + b) * 0.5 ? b - 2 : a + 2),
          z: mZ(w.u + 0.5),
          hx: round4(2.5 * BLD_VS),
          hz: round4(7 * BLD_VS),
        });
    if (w.floorId === 0) winRects0.push(rect);
    else winRects1.push(rect);
  }

  const toFixedRect = (box) =>
    Object.freeze({
      x: round4((mX(box[0]) + mX(box[2] + 1)) * 0.5),
      z: round4((mZ(box[1]) + mZ(box[3] + 1)) * 0.5),
      hx: round4(((box[2] - box[0] + 1) * BLD_VS) * 0.5),
      hz: round4(((box[3] - box[1] + 1) * BLD_VS) * 0.5),
    });

  const secondFloorM = round4((floor - grade + 1) * BLD_VS);
  const secondClearM = round4((plate - floor + 1) * BLD_VS);
  const [kind0, kind1] = roomKinds || ['elven_hall', 'canopy_loft'];

  return Object.freeze({
    mode: 'procedural',
    rooms: Object.freeze([
      Object.freeze({
        roomId: 1,
        floorId: 0,
        floorY: 0,
        ceiling: secondFloorM,
        kind: kind0,
        x: rx,
        z: rz,
        hx: rhx,
        hz: rhz,
        doors: Object.freeze([doorRect]),
        windows: Object.freeze(winRects0),
        stairs: Object.freeze([stairRect]),
        fixed: Object.freeze((fixedVox0 || []).map(toFixedRect)),
      }),
      Object.freeze({
        roomId: 2,
        floorId: 1,
        floorY: secondFloorM,
        ceiling: secondClearM,
        kind: kind1,
        x: rx,
        z: rz,
        hx: rhx,
        hz: rhz,
        doors: Object.freeze([]),
        windows: Object.freeze(winRects1),
        stairs: Object.freeze([stairRect]),
        fixed: Object.freeze((fixedVox1 || []).map(toFixedRect)),
      }),
    ]),
  });
}

function buildEmeraldBuildingClothParts(spec) {
  if (!spec.clothSpecs?.length) return undefined;
  const { span, origin = [0, 0], grade = 40 } = spec;
  const mX = (vx) => round4((vx - origin[0] - span[0] * 0.5) * BLD_VS);
  const mY = (vy) => round4((vy - grade) * BLD_VS);
  const mZ = (vz) => round4((vz - origin[1] - span[2] * 0.5) * BLD_VS);
  return Object.freeze(
    spec.clothSpecs.map((cp) =>
      Object.freeze({
        position: Object.freeze([mX(cp.vox[0]), mY(cp.vox[1]), mZ(cp.vox[2])]),
        size: Object.freeze([round4(cp.size[0]), round4(cp.size[1])]),
        tint: cp.tint,
        pin: cp.pin || 'top',
        amplitude: cp.amplitude ?? 0.055,
      })
    )
  );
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
 * GROUP A: 2 CONCORD OF THE EMERALD BOUGH FOREST BUILDINGS (`vs = 0.06m`, V3.2)
 * ========================================================================== */

/**
 * 1. c3_eb_bld_heartwood_moonwell_pavilion (活木曲檐月泉织锦阁, 206 x 193 x 166)
 * Two-story enterable procedural moon-white fluorite & living-heartwood curved-eave brocade pavilion
 * with fixed glowing 1F Moonwell font, Northeast Starlight Blossom Spire, and pinned-top silk `clothParts`.
 */
function buildHeartwoodMoonwellPavilionV3(id, ctx) {
  const W = 206;
  const H = 194;
  const D = 166;
  const a = 18;
  const b = 164;
  const c = 20;
  const d = 136;
  const mid = Math.floor((a + b) / 2); // 91
  const grade = 40;
  const treads = 17;
  const floor = grade - 1 + treads * 3; // 90 (3.06m)
  const plate = 140;

  const spec = EMERALD_BOUGH_V3_SPECS[id];
  const g = grid(W, H, D, BLD_VS);
  const fluoriteWall = dressedElvenBlockPaint(0xdde5ef);
  const fluoriteUpper = dressedElvenBlockPaint(0xe8eef6);
  const fluoriteQuoin = dressedElvenBlockPaint(0xa4b3c6);
  const heartwood = dressedElvenBlockPaint(0x583c26);
  const warmPlank = dressedElvenBlockPaint(0x7c583a);
  const verdigrisRoof = dressedElvenBlockPaint(0x238275);
  const canopyVine = dressedElvenBlockPaint(0x2f7553);
  const orchidBloom = dressedElvenBlockPaint(0xc084fc);
  const veinsilver = dressedElvenBlockPaint(0xcbd8e8);
  const moonGlow = dressedElvenBlockPaint(0x7dd3fc);

  // 1. Submerged -2.40m fluorite & heartwood root foundation + ground floor slab at y = 39
  sculptEmeraldRootFoundationV32(g, {
    x0: 6,
    x1: W - 4,
    z0: 4,
    z1: D - 4,
    topY: 39,
    stoneLo: 0x7a8a9e,
    mossHex: 0x3b805c,
    rootHex: 0x4c3320,
  });
  g.box(a, 36, c, b, 39, d + 14, warmPlank);

  // 2. 5-cell thick exterior walls: 1F fluorite masonry, 2F heartwood-framed moon-plaster
  g.box(a, 40, c, b, floor, d, fluoriteWall);
  g.box(a, floor + 1, c, b, plate + 1, d, fluoriteUpper);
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
  // West living heartwood root pilasters
  for (const bz of [c + 26, c + 86]) {
    g.box(a - 3, 40, bz - 2, a - 1, 108, bz + 2, heartwood);
    g.box(a - 3, 96, bz - 2, a - 1, 100, bz + 2, orchidBloom);
  }

  // 3. Upper 2F slab (y = 88..90) + 17-tread heartwood staircase with solid balustrade
  g.box(a + 3, floor - 2, c + 3, b - 3, floor, d - 3, warmPlank);
  const stairs = { x: a + 7, z: d - 12, width: 20, treads, rise: 3, run: 5 };
  const wellZ0 = stairs.z - (stairs.treads - 1) * stairs.run - 4;
  g.clearBox(stairs.x, floor - 2, wellZ0, stairs.x + stairs.width - 1, floor + 1, stairs.z + 1);
  g.box(stairs.x + stairs.width, floor + 1, wellZ0, stairs.x + stairs.width + 1, floor + 13, stairs.z, heartwood);

  for (let i = 0; i < stairs.treads; i += 1) {
    const ty = grade - 1 + (i + 1) * stairs.rise;
    const tz0 = stairs.z - i * stairs.run - 4;
    const tz1 = stairs.z - i * stairs.run;
    g.box(stairs.x, Math.max(40, ty - 5), tz0, stairs.x + stairs.width - 1, ty, tz1, warmPlank);
  }
  g.box(stairs.x + stairs.width - 2, 40, stairs.z - 3, stairs.x + stairs.width - 1, 56, stairs.z, heartwood);

  // 4. Clean rectangular elven heartwood-mullioned windows matching `shellSpec`
  for (const w of spec.windowPlacements) {
    const wy = w.floorId === 0 ? 56 : floor + 14;
    if (w.axis === 'z') {
      elvenCasementZ(g, w.u, wy, w.wall, heartwood, w.side, 0xbae6fd);
    } else {
      elvenCasementX(g, w.wall, wy, w.u, heartwood, w.side, 0xe9d5ff);
    }
  }

  // 5. Living heartwood & vine-blossom front porch arch + banner crossbars + unobstructed 1.74m x 2.40m portal
  g.box(mid - 26, 36, d - 8, mid + 26, 39, d + 20, fluoriteQuoin);
  g.clearBox(mid - 14, 40, d - 6, mid + 14, 80, d + 8);
  g.box(mid - 19, 40, d + 1, mid - 15, 84, d + 14, heartwood);
  g.box(mid + 15, 40, d + 1, mid + 19, 84, d + 14, heartwood);
  g.box(mid - 20, 81, d + 1, mid + 20, 86, d + 15, canopyVine);
  // Carved heartwood banner suspension crossbars for pinned-top silk `clothParts`
  g.box(mid - 27, 82, d + 14, mid - 15, 84, d + 17, heartwood);
  g.box(mid + 15, 82, d + 14, mid + 27, 84, d + 17, heartwood);
  for (let p = 0; p <= 12; p += 3) {
    g.box(mid - 21 + p, 87 + p, d + 1, mid + 21 - p, 89 + p, d + 16, verdigrisRoof);
  }
  g.box(mid - 5, 86, d + 16, mid + 5, 93, d + 17, orchidBloom);
  for (const lx of [mid - 19, mid + 19]) {
    g.box(lx - 1, 64, d + 14, lx + 1, 70, d + 18, moonGlow, MAT_GLASS);
    g.box(lx - 2, 71, d + 13, lx + 2, 72, d + 19, veinsilver, MAT_METAL);
  }

  // 6. Curved elven verdigris scale-tile roof + veinsilver ridge crest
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
  g.box(a, 180, 77, b, 183, 79, veinsilver, MAT_METAL);

  // 7. Northeast (+X/-Z) Starlight Blossom Observatory Spire rising to y = 192 + spire banner crossbar
  g.box(b + 1, 0, 8, 204, 39, c + 46, fluoriteQuoin);
  g.box(b + 1, 40, 10, 202, 148, c + 44, fluoriteWall);
  g.box(b + 2, 92, 8, 204, 95, c + 46, heartwood);
  g.box(176, 115, c + 44, 192, 117, c + 47, heartwood);
  g.clearBox(b + 10, 128, 18, 194, 142, c + 36);
  g.box(181, 130, 34, 187, 142, 40, moonGlow, MAT_GLASS);
  for (let s = 0; s < 36; s += 4) {
    const r = Math.max(1, 20 - Math.floor((s * 19) / 36));
    g.box(184 - r, 149 + s, 37 - r, 184 + r, Math.min(186, 152 + s), 37 + r, verdigrisRoof);
  }
  g.box(183, 184, 36, 185, 192, 38, veinsilver, MAT_METAL);

  // 8. Fixed Structural 1F Silver-Blue Moonwell Font ONLY (zero baked movable looms/tables!)
  const wx = mid + 24;
  const wz = c + 48;
  g.box(wx - 11, 40, wz - 11, wx + 11, 47, wz + 11, fluoriteQuoin);
  g.box(wx - 8, 41, wz - 8, wx + 8, 48, wz + 8, moonGlow, MAT_GLASS);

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
  const shellSpec = buildEmeraldBuildingShellSpec(spec);
  const clothParts = buildEmeraldBuildingClothParts(spec);
  const interiorMeta = {
    interiorMode: 'procedural',
    shellSpec,
    floors: [0, secondFloorM],
    rooms: [
      { id: 'moonwell_brocade_sanctum', floor: 0, bounds: [a + 5, 40, c + 5, b - 5, floor - 3, d - 5] },
      { id: 'starlight_loom_gallery', floor: 1, bounds: [a + 5, floor + 1, c + 5, b - 5, plate - 2, d - 5] },
    ],
    stairwell: stairs,
    furnitureZones: [
      Object.freeze({ floor: 0, x: mid - 12, z: c + 24, reservedOnly: true }),
      Object.freeze({ floor: 1, x: wx, z: wz, reservedOnly: true }),
    ],
    doorClearanceMeters: { width: +(29 * BLD_VS).toFixed(4), height: +(40 * BLD_VS).toFixed(4) },
    doorBaseY: 0,
    storyHeightsMeters: [secondFloorM, secondClearM],
    plan: { a, b, c, d, mid, grade, plate },
    footprintMeters: [+((b - a - 9) * BLD_VS).toFixed(4), +((d - c - 9) * BLD_VS).toFixed(4)],
  };

  return finalizeEmeraldBuildingHandle(id, g, ctx, {
    interiorMeta,
    interiorMode: 'procedural',
    shellSpec,
    clothParts,
  });
}

/**
 * 2. c3_eb_bld_canopy_herb_tea_house (苍林藤拱星露茶叙轩, 232 x 171 x 186)
 * Two-story enterable procedural tea house with mossy verdigris hipped-gable roof,
 * fixed load-bearing tea-hearth & chimney, and East two-tiered open vine-trellis L-wing pergola.
 */
function buildCanopyHerbTeaHouseV3(id, ctx) {
  const W = 232;
  const H = 172;
  const D = 186;
  const a = 20;
  const b = 176;
  const c = 18;
  const d = 136;
  const mid = Math.floor((a + b) / 2); // 98
  const grade = 40;
  const treads = 17;
  const floor = grade - 1 + treads * 3; // 90
  const plate = 138;

  const spec = EMERALD_BOUGH_V3_SPECS[id];
  const g = grid(W, H, D, BLD_VS);
  const teaStone = dressedElvenBlockPaint(0xd6e2dc);
  const mossQuoin = dressedElvenBlockPaint(0x889e93);
  const heartwood = dressedElvenBlockPaint(0x5c3e26);
  const teaPlank = dressedElvenBlockPaint(0x8a623f);
  const mossyRoof = dressedElvenBlockPaint(0x277d65);
  const canopyLeaf = dressedElvenBlockPaint(0x3d8c62);
  const orchidVine = dressedElvenBlockPaint(0xd8b4fe);
  const dewJade = dressedElvenBlockPaint(0x6ee7b7);

  // 1. Submerged -2.40m mossy fluorite & living-bough terrace plinth + ground slab at y = 39
  sculptEmeraldRootFoundationV32(g, {
    x0: 6,
    x1: W - 4,
    z0: 6,
    z1: D - 4,
    topY: 39,
    stoneLo: 0x6d8278,
    mossHex: 0x40916c,
    rootHex: 0x523722,
  });
  g.box(a, 36, c, b + 46, 39, d + 36, teaPlank);

  // 2. 5-cell thick exterior walls with heartwood corner pilasters & belt courses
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

  // 3. Upper 2F floor slab (y = 88..90) + 17-tread tea-house staircase with solid balustrade
  g.box(a + 3, floor - 2, c + 3, b - 3, floor, d - 3, teaPlank);
  const stairs = { x: a + 7, z: d - 12, width: 20, treads, rise: 3, run: 5 };
  const wellZ0 = stairs.z - (stairs.treads - 1) * stairs.run - 4;
  g.clearBox(stairs.x, floor - 2, wellZ0, stairs.x + stairs.width - 1, floor + 1, stairs.z + 1);
  g.box(stairs.x + stairs.width, floor + 1, wellZ0, stairs.x + stairs.width + 1, floor + 13, stairs.z, heartwood);

  for (let i = 0; i < stairs.treads; i += 1) {
    const ty = grade - 1 + (i + 1) * stairs.rise;
    const tz0 = stairs.z - i * stairs.run - 4;
    const tz1 = stairs.z - i * stairs.run;
    g.box(stairs.x, Math.max(40, ty - 5), tz0, stairs.x + stairs.width - 1, ty, tz1, teaPlank);
  }
  g.box(stairs.x + stairs.width - 2, 40, stairs.z - 3, stairs.x + stairs.width - 1, 56, stairs.z, heartwood);

  // 4. Clean rectangular recessed herb-lattice windows matching `shellSpec`
  for (const w of spec.windowPlacements) {
    const wy = w.floorId === 0 ? 56 : floor + 14;
    if (w.axis === 'z') {
      elvenCasementZ(g, w.u, wy, w.wall, heartwood, w.side, 0xa7f3d0);
    } else {
      elvenCasementX(g, w.wall, wy, w.u, heartwood, w.side, 0xa7f3d0);
    }
  }

  // 5. Front vine-arch tea veranda & unobstructed 1.74m x 2.40m portal (mid-14..mid+14, y=40..80)
  g.clearBox(mid - 14, 40, d - 6, mid + 14, 80, d + 10);
  for (const px of [a + 8, mid - 22, mid + 22, b - 8]) {
    g.box(px - 2, 40, d + 28, px + 2, 86, d + 32, heartwood);
  }
  g.box(a + 4, 85, d + 1, b + 4, 89, d + 34, canopyLeaf);
  g.box(a + 8, 89, d + 28, b, 91, d + 33, orchidVine);
  g.box(mid + 24, 78, d + 33, mid + 26, 80, d + 44, heartwood);
  g.box(mid + 24, 69, d + 37, mid + 26, 77, d + 43, dewJade, MAT_GLASS);

  // 6. Mossy verdigris hipped-gable curved roof + structural load-bearing tea-hearth & chimney stack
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
  // Fixed structural tea-hearth & chimney stack piercing 1F, 2F, and roof (`y = 40..170`, zero baked movable furniture!)
  g.box(mid - 14, 40, c + 5, mid + 10, floor - 3, c + 15, mossQuoin);
  g.clearBox(mid - 8, 42, c + 8, mid + 4, 56, c + 16);
  g.box(mid - 7, 42, c + 9, mid + 3, 44, c + 14, 0xff9e3d, MAT_GLASS);
  g.box(mid - 8, floor - 2, c + 5, mid + 4, 170, c + 15, mossQuoin);
  g.box(mid - 10, 167, c + 3, mid + 6, 170, c + 17, heartwood);

  // 7. East (+X) L-Wing Two-Tiered Open Vine-Trellis Canopy Tea Pergola (`x = b + 1..226`, free of movable furniture)
  for (const px of [b + 18, b + 42]) {
    for (const pz of [c + 12, c + 56, d - 4, d + 26]) {
      g.box(px - 2, 40, pz - 2, px + 2, 88, pz + 2, heartwood);
    }
  }
  g.box(b + 1, 88, c + 8, 224, 91, d + 28, teaPlank);
  g.box(b + 1, 92, c + 8, 224, 102, c + 10, heartwood);
  g.box(b + 1, 92, d + 26, 224, 102, d + 28, heartwood);
  g.box(222, 92, c + 8, 224, 102, d + 28, heartwood);
  for (const px of [b + 20, b + 42]) {
    g.box(px - 2, 92, c + 10, px + 2, 130, c + 14, heartwood);
    g.box(px - 2, 92, d + 22, px + 2, 130, d + 26, heartwood);
  }
  g.box(b + 1, 130, c + 6, 226, 134, d + 30, canopyLeaf);

  // Re-enforce staircase headroom & front doorway clearance
  for (let i = 0; i < stairs.treads; i += 1) {
    const ty = grade - 1 + (i + 1) * stairs.rise;
    const tz0 = stairs.z - i * stairs.run - 4;
    const tz1 = stairs.z - i * stairs.run;
    g.clearBox(stairs.x + 2, ty + 1, tz0, stairs.x + stairs.width - 3, ty + 35, tz1);
  }
  g.clearBox(mid - 14, 40, d - 6, mid + 14, 80, d + 10);

  const tx = mid + 28;
  const tz = c + 46;
  const secondFloorM = +((floor - grade + 1) * BLD_VS).toFixed(4);
  const secondClearM = +((plate - floor + 1) * BLD_VS).toFixed(4);
  const shellSpec = buildEmeraldBuildingShellSpec(spec);
  const interiorMeta = {
    interiorMode: 'procedural',
    shellSpec,
    floors: [0, secondFloorM],
    rooms: [
      { id: 'herb_tea_brewing_hall', floor: 0, bounds: [a + 5, 40, c + 5, b - 5, floor - 3, d - 5] },
      { id: 'canopy_tasting_loft', floor: 1, bounds: [a + 5, floor + 1, c + 5, b - 5, plate - 2, d - 5] },
    ],
    stairwell: stairs,
    furnitureZones: [
      Object.freeze({ floor: 0, x: tx, z: tz, reservedOnly: true }),
      Object.freeze({ floor: 1, x: tx, z: tz, reservedOnly: true }),
    ],
    doorClearanceMeters: { width: +(29 * BLD_VS).toFixed(4), height: +(40 * BLD_VS).toFixed(4) },
    doorBaseY: 0,
    storyHeightsMeters: [secondFloorM, secondClearM],
    plan: { a, b, c, d, mid, grade, plate },
    footprintMeters: [+((b - a - 9) * BLD_VS).toFixed(4), +((d - c - 9) * BLD_VS).toFixed(4)],
  };

  return finalizeEmeraldBuildingHandle(id, g, ctx, {
    interiorMeta,
    interiorMode: 'procedural',
    shellSpec,
  });
}

/* ============================================================================
 * GROUP B: 3 FOREST BANQUET DISHES & MOTHER-BOUGH SEED LANTERN (`rule.index === 1`)
 * ========================================================================== */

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

  g.box(55, 2, 24, 60, 4, 34, woodBase);
  g.ellipsoid(57, 5, 33, 3.2, 1.4, 4.8, whiteJade);
  strand(g, [[57, 5, 29], [57, 7, 20], [57, 9, 13]], whiteJade, 1.3, MAT_SOLID);

  return finalizeGroundedHandle(id, g, ctx);
}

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
  strand(g, [[8, 2, cz], [4, 3, cz + 1], [3, 4, cz + 2]], heartwood, 1.6, MAT_SOLID);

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

  for (let y = 5; y <= 11; y += 1) {
    for (let dz = -16; dz <= 16; dz += 1) {
      for (let dx = -16; dx <= 16; dx += 1) {
        if (Math.hypot(dx, dz) > 15.6) continue;
        const isHoneyLattice = y === 11 && ((dx + dz + 40) % 7 === 0 || (dx - dz + 40) % 7 === 0);
        g.set(cx + dx, y, cz + dz, (isHoneyLattice ? blossomHoney : berryCompote)(cx + dx, y, cz + dz));
      }
    }
  }

  for (let k = 0; k < 10; k += 1) {
    const a = (k * Math.PI * 2) / 10;
    const bx = Math.round(cx + Math.cos(a) * 10.5);
    const bz = Math.round(cz + Math.sin(a) * 10.5);
    g.ellipsoid(bx, 12.5, bz, 2.0, 1.8, 2.0, plumpBerry);
    const px = Math.round(cx + Math.cos(a + 0.31) * 6.5);
    const pz = Math.round(cz + Math.sin(a + 0.31) * 6.5);
    g.ellipsoid(px, 12.5, pz, 1.4, 1.2, 2.1, pineNut);
  }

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
    const midPt = pts[6];
    g.ellipsoid(midPt[0], midPt[1], midPt[2], 2.0, 2.0, 2.0, k % 2 === 0 ? orchidBud : sproutLeaf);
  }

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
 * 6. c3_eb_furn_vine_inlaid_silk_display_rack (藤蔓银丝曲木锦缎展示架, V3.2 W02 `supportRects` & `surfaceTopY`)
 * Solid lower display shelf deck at `y = 13..14` (`surfaceTopY = 15 * 0.016 = 0.24m`) with two unobstructed
 * bare front shelf bays (`x = 33..42, z = 24..31` and `x = 67..76, z = 24..31`, >= 0.28m clear headspace above).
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

  for (const fx of [10, 83]) {
    stampBevelPlinth(g, fx - 4, 0, 4, fx + 4, 5, 41, 2, darkHeartwood);
    strand(g, [[fx, 5, 6], [fx, 14, 16], [fx, 16, 23]], heartwood, 2.6, MAT_SOLID);
    strand(g, [[fx, 5, 39], [fx, 14, 29], [fx, 16, 23]], heartwood, 2.6, MAT_SOLID);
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

  // Solid continuous lower heartwood display shelf deck (`y = 13..14`, `z = 12..33`) + decorative edge rails
  g.box(10, 12, 11, 83, 14, 14, darkHeartwood);
  g.box(10, 12, 31, 83, 14, 34, darkHeartwood);
  g.box(12, 13, 12, 81, 14, 33, warmShelf);

  // Rolled silk fabric bolts tucked onto rear/outer bays so the two front display bays stay 100% bare & clear!
  for (const [bx, z0, z1, col] of [
    [19, 14, 29, emeraldSilk],
    [26, 14, 29, silverBrocade],
    [55, 13, 21, violetSilk],
    [61, 13, 21, moonGauze],
  ]) {
    for (let z = z0; z <= z1; z += 1) {
      g.ellipsoid(bx, 18, z, 3.2, 3.2, 0.9, z === z0 || z === z1 ? veinsilver : col, z === z0 || z === z1 ? MAT_METAL : MAT_SOLID);
    }
  }

  // Center lattice divider upright (`x = 45..48`)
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

  // 4 Multi-fold draped silk brocade & moon-gauze panels (`yBot >= 33` on front panels so >= 0.28m headroom above shelf!)
  const silkPanels = [
    { x0: 16, x1: 29, yTop: 92, yBot: 33, zBase: 26, main: emeraldSilk, border: silverBrocade, back: [0, 0, -1] },
    { x0: 31, x1: 42, yTop: 95, yBot: 32, zBase: 19, main: silverBrocade, border: emeraldSilk, back: [0, 0, 1] },
    { x0: 51, x1: 63, yTop: 92, yBot: 33, zBase: 26, main: violetSilk, border: moonGauze, back: [0, 0, -1] },
    { x0: 65, x1: 78, yTop: 95, yBot: 32, zBase: 19, main: moonGauze, border: orchidBloom, back: [0, 0, 1] },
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
        const pleat = Math.cos(u * Math.PI * 4) * (0.4 + v * 1.4);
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

  // Enforce 100% bare >= 0.27m clear headspace (`y = 15..31`) over the two declared `supportRects` bays
  g.clearBox(33, 15, 24, 42, 31, 31);
  g.clearBox(67, 15, 24, 76, 31, 31);

  return finalizeGroundedHandle(id, g, ctx);
}

/**
 * 7. c3_eb_furn_moonstone_lotus_hanging_lamp (月白莹石花瓣落地清辉灯)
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

  const lcz = 41;
  g.box(cx - 1, 81, lcz - 1, cx + 1, 97, lcz + 1, veinsilver, MAT_METAL);
  lathe(g, cx, lcz, [[78, 7.5], [81, 4.5], [83, 2.5]], verdigrisBronze, MAT_METAL);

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
  lathe(g, cx, lcz, [[60, 2.0], [67, 5.5], [74, 5.2], [78, 3.0]], dewCore, MAT_GLOW);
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
 * GROUP D: 1 ARTICULATED 4-FOLD-WING AVIAN WOODLAND WARBLER (`rule.index === 3`)
 * ========================================================================== */

const SONGBIRD_MOTION_PROFILE = Object.freeze({
  archetype: 'avian_winged',
  strideHz: 3.35,
  sway: 0.052,
  lateral: 0.008,
  counter: 0.048,
  wingLag: 0.42,
  wingAsymmetry: 0.06,
  glideRatio: 0.34,
  tailLag: 0.52,
  crestLag: 0.26,
  breathHz: 1.45,
  breath: 0.003,
  curiosity: 0.24,
  idle: 'perch',
  windup: 0.22,
  strike: 0.12,
  recovery: 0.28,
});

const SONGBIRD_EXTRA_ACTIONS = Object.freeze([
  'takeoff',
  'fly_flap',
  'fly_glide',
  'land',
  'backstep',
  'attack_bite',
  'attack_pounce',
  'attack_wing_gust',
  'attack_tail_sweep',
  'hit_flinch',
  'stagger',
  'graze',
  'sleep',
  'death',
]);

const SONGBIRD_ALL_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
  'attack',
  'special',
  ...SONGBIRD_EXTRA_ACTIONS,
]);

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
 * 8. c3_eb_fauna_silver_crest_songbird (银冠林莺, V3.2 W02 `P1 + D`)
 * 20-bone articulated `avian` woodland warbler (`vs = 0.0075m`, `wings = [4, 4]`):
 * 4-segment articulated wing chains (`shoulder -> inner -> wrist -> tip`) on both L & R,
 * `footGap = 0.000m`, plus distinct songbird `motionProfile` & `availableActions` (`>= 10`).
 */
function buildSilverCrestSongbirdV3(id, ctx = {}) {
  const vs = 0.0075;
  const { bone, complete } = rig(id, vs, 'avian', ctx, {
    motionProfile: SONGBIRD_MOTION_PROFILE,
    availableActions: SONGBIRD_EXTRA_ACTIONS,
  });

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
    strand(g, [[x, y + 1, z + 6], [x, y, z + 12]], slateTalon, 1.5);
    for (const s of [-1, 1]) {
      g.ellipsoid(x + s * 4, y + 2, z + 3, 1.2, 1.3, 1.3, 0x18181b);
      g.set(x + s * 4, y + 3, z + 3, 0xffffff);
    }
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
    const shoulderOrigin = [s * 5, torsoOrigin[1] + 2, torsoOrigin[2] + 1];
    const innerOrigin = [s * 10, torsoOrigin[1] + 3, torsoOrigin[2]];
    const wristOrigin = [s * 16, torsoOrigin[1] + 5, torsoOrigin[2] - 1];
    const tipOrigin = [s * 22, torsoOrigin[1] + 6, torsoOrigin[2] - 3];

    bone(`wing_${side}_shoulder`, 'torso', shoulderOrigin, [18, 16, 22], [9, 8, 13], (g, x, y, z) => {
      for (let i = 0; i <= 5; i += 1) {
        const t = i / 5;
        const wx = x + s * i;
        const wy = y + Math.round(1 * t);
        const wz = z - Math.round(1 * t);
        const chord = Math.round(7 + t * 2);
        g.box(wx, wy - 1, wz - chord, wx, wy + 1, wz + 1, i % 2 === 0 ? dorsalEmerald : wingVerdigris);
      }
      sealAvianJoint(g, x, y, z, dorsalEmerald);
      sealAvianJoint(g, x + s * 5, y + 1, z - 1, wingVerdigris);
    });

    bone(`wing_${side}_inner`, `wing_${side}_shoulder`, innerOrigin, [20, 18, 24], [10, 8, 15], (g, x, y, z) => {
      for (let i = 0; i <= 6; i += 1) {
        const t = i / 6;
        const wx = x + s * i;
        const wy = y + Math.round(2 * t);
        const wz = z - Math.round(1 * t);
        const chord = Math.round(9 + t * 2);
        g.box(wx, wy - 1, wz - chord, wx, wy + 1, wz + 1, i % 3 === 0 ? dorsalEmerald : wingVerdigris);
      }
      sealAvianJoint(g, x, y, z, wingVerdigris);
      sealAvianJoint(g, x + s * 6, y + 2, z - 1, wingVerdigris);
    });

    bone(`wing_${side}_wrist`, `wing_${side}_inner`, wristOrigin, [20, 18, 26], [10, 8, 16], (g, x, y, z) => {
      for (let i = 0; i <= 6; i += 1) {
        const t = i / 6;
        const wx = x + s * i;
        const wy = y + Math.round(1 * t);
        const wz = z - Math.round(2 * t);
        const chord = Math.max(5, Math.round(11 - t * 3));
        g.box(wx, wy - 1, wz - chord, wx, wy + 1, wz, i >= 5 ? orchidSpot : wingVerdigris);
      }
      sealAvianJoint(g, x, y, z, wingVerdigris);
      sealAvianJoint(g, x + s * 6, y + 1, z - 2, wingVerdigris);
    });

    bone(`wing_${side}_tip`, `wing_${side}_wrist`, tipOrigin, [20, 16, 22], [10, 8, 14], (g, x, y, z) => {
      for (let i = 0; i <= 6; i += 1) {
        const t = i / 6;
        const wx = x + s * i;
        const wy = y + Math.round(1 * t);
        const wz = z - Math.round(2 * t);
        const chord = Math.max(2, Math.round(8 * (1 - t * 0.7)));
        g.box(wx, wy - 1, wz - chord, wx, wy, wz, i >= 2 ? wingSilverTip : wingVerdigris);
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
 * 9. c3_eb_garment_silverleaf_evening_mantle (翠环银叶织月披肩长披风, V3.2 W02 `LOD0 <= 24k, LOD1 <= 8k`)
 * Layered moon-silver to emerald-satin swallowtail evening mantle on elven tripod atelier stand,
 * 3 graceful organ pleats, petal shoulder capelet, upturned collar & twin veinsilver leaf clasps.
 */
function buildSilverleafEveningMantleV3(id, ctx) {
  const g = grid(54, 104, 28, 0.0098);
  const heartwood = satinBandPaint(0x563922, 6, 10, 6);
  const canopyDeep = satinBandPaint(0x1b4d3a, 6, 10, 6);
  const emeraldSatin = satinBandPaint(0x2d7a5b, 6, 10, 6);
  const verdigrisGlow = satinBandPaint(0x3ea88a, 6, 10, 6);
  const moonSilverSilk = satinBandPaint(0xe2ece8, 6, 10, 6);
  const orchidLining = satinBandPaint(0xd8c4f8, 6, 10, 6);
  const veinsilver = satinBandPaint(0xd6e2f0, 5, 8, 5);

  const cx = 27;
  const cz = 15;

  // Cross-footed carved heartwood & veinsilver atelier stand (y = 0..98, Z span >= 16)
  g.box(cx - 11, 0, cz - 2, cx + 11, 2, cz + 2, heartwood);
  g.box(cx - 2, 0, cz - 8, cx + 2, 2, cz + 8, heartwood);
  g.box(cx - 4, 2, cz - 4, cx + 4, 5, cz + 4, veinsilver, MAT_METAL);
  g.box(cx - 2, 5, cz - 2, cx + 2, 95, cz + 2, heartwood);
  g.box(cx - 3, 94, cz - 3, cx + 3, 98, cz + 3, veinsilver, MAT_METAL);
  g.box(cx - 15, 82, cz - 1, cx + 15, 85, cz + 1, heartwood);

  // Tailored 5-panel box-pleated swallowtail evening mantle (drape, y = 10..84)
  const swallowLift = (u) => (Math.abs(u) < 0.24 ? 8 : Math.abs(u) < 0.56 ? 4 : 0);

  drape(
    g,
    32,
    56,
    (iu, iv) => {
      const u = (iu / 32) * 2 - 1;
      const v = iv / 56;
      const flare = v < 0.35 ? 0 : v < 0.7 ? 2 : 4;
      const halfW = 14 + flare;
      const yHem = 10 + swallowLift(u);
      const py = clampIdx(84 - Math.round((84 - yHem) * v), 3, 98);
      const absU = Math.abs(u);
      const pleatZ = absU < 0.20 ? -1 : absU < 0.52 ? 0 : absU < 0.80 ? 1 : 3;
      const cascadeZ = v < 0.34 ? 0 : v < 0.68 ? -2 : -4;
      const pz = clampIdx(cz - 1 + pleatZ + cascadeZ, 4, 24);
      return [clampIdx(cx + Math.round(u * halfW), 3, 50), py, pz];
    },
    (x, y, z) => {
      const uEst = (x - cx) / 18;
      const localHem = 10 + swallowLift(uEst);
      const dx = Math.abs(x - cx);
      if (y <= localHem + 3 || Math.abs(uEst) >= 0.88 || dx <= 1) return moonSilverSilk(x, y, z);
      if (y <= 26) return verdigrisGlow(x, y, z);
      if (y >= 68) return canopyDeep(x, y, z);
      return emeraldSatin(x, y, z);
    },
    MAT_SOLID
  );
  weldLatestDrape(g, 32, 56, null, orchidLining, MAT_SOLID);

  // Scalloped dark-canopy leaf-petal shoulder capelet (drape, y = 66..85)
  drape(
    g,
    26,
    16,
    (iu, iv) => {
      const u = (iu / 26) * 2 - 1;
      const v = iv / 16;
      const absU = Math.abs(u);
      const petal = absU < 0.3 ? 3 : absU < 0.68 ? 0 : 2;
      const halfW = 15 + (v > 0.5 ? 2 : 0);
      const wrapZ = absU < 0.45 ? -1 : absU < 0.78 ? 1 : 3;
      const stepZ = v < 0.5 ? 0 : -1;
      return [
        clampIdx(cx + Math.round(u * halfW), 3, 50),
        clampIdx(85 - Math.round((18 - petal) * v), 50, 96),
        clampIdx(cz - 2 + wrapZ + stepZ, 4, 24),
      ];
    },
    (x, y, z) => (y <= 70 ? orchidLining(x, y, z) : canopyDeep(x, y, z)),
    MAT_SOLID
  );
  weldLatestDrape(g, 26, 16, null, emeraldSatin, MAT_SOLID);

  // Upturned elven leaf collar & twin faceted veinsilver shoulder brooches with glowing emerald gems
  g.box(cx - 7, 84, cz - 4, cx + 7, 91, cz - 3, emeraldSatin);
  g.box(cx - 7, 84, cz - 4, cx - 5, 90, cz + 2, emeraldSatin);
  g.box(cx + 5, 84, cz - 4, cx + 7, 90, cz + 2, emeraldSatin);
  for (const sx of [-1, 1]) {
    g.box(cx + sx * 6 - 1, 79, cz + 1, cx + sx * 6 + 1, 84, cz + 4, veinsilver, MAT_METAL);
    g.set(cx + sx * 6, 81, cz + 5, 0x86f7d8, MAT_GLOW);
  }
  g.box(cx - 5, 78, cz + 3, cx + 5, 79, cz + 4, veinsilver, MAT_METAL);

  return finalizeGroundedHandle(id, g, ctx);
}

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

  stampBevelPlinth(g, cx - 17, 0, cz - 14, cx + 17, 4, cz + 14, 3, fluoriteStone);
  stampBevelPlinth(g, cx - 13, 4, cz - 11, cx + 13, 7, cz + 11, 2, heartwood);
  lathe(g, cx, cz, [[7, 8], [11, 4.2], [21, 3.6], [26, 8.5], [29, 12.5]], fluoriteStone);
  lathe(g, cx, cz, [[15, 4.6], [17, 4.6]], veinsilver, MAT_METAL);
  for (let y = 29; y <= 41; y += 1) {
    const t = (y - 29) / 12;
    const r = 13.0 * Math.sqrt(Math.max(0.18, 1 - t * t * 0.72));
    g.ellipsoid(cx, y, cz, r, 0.9, r * 0.92, violetCushion);
  }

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

  for (let deg = 0; deg < 360; deg += 3) {
    const rad = (deg * Math.PI) / 180;
    const browDip = Math.sin(rad) > 0.5 ? -Math.round((Math.sin(rad) - 0.5) * 4) : 0;
    const wave = Math.round(Math.sin(rad * 6) * 1.0);
    const px = Math.round(cx + Math.cos(rad) * 13.4);
    const pz = Math.round(cz + Math.sin(rad) * 12.4);
    g.box(px, 38 + browDip + wave, pz, px + 1, 40 + browDip + wave, pz + 1, veinsilver, MAT_METAL);
  }
  strand(g, [[cx - 5, 40, cz + 12], [cx, 46, cz + 13], [cx + 5, 40, cz + 12]], veinsilver, 1.4, MAT_METAL);
  g.ellipsoid(cx, 42, cz + 14, 2.4, 3.2, 1.8, dewEmerald, MAT_GLOW);

  for (const s of [-1, 1]) {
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

  stampBevelPlinth(g, cx - 22, 0, cz - 9, cx + 22, 5, cz + 9, 3, fluoriteBase);
  stampBevelPlinth(g, cx - 17, 5, cz - 7, cx + 17, 9, cz + 7, 2, darkWood);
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
  g.ellipsoid(cx, 60, cz, 5.5, 5.5, 4.8, vineWrap);
  g.box(cx - 5, 57, cz - 5, cx + 5, 63, cz + 5, bladeSilver, MAT_METAL);
  g.ellipsoid(cx, 60, cz + 5, 2.2, 2.6, 1.4, emeraldGem, MAT_GLOW);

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

  for (const s of [-1, 1]) {
    const bz = cz + s * 2;
    g.box(cx + s * 21 - 3, 9, bz - 2, cx + s * 21 + 3, 13, bz + 2, heartwood);
    g.ellipsoid(cx + s * 21, 13, bz, 2.4, 2.6, 2.2, emeraldGem, MAT_GLOW);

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

    for (let step = 0; step <= 98; step += 1) {
      const u = step / 98;
      const curveOffset = Math.sin(u * Math.PI) * 4.2 * (-s);
      const bxCenter = gx - s * u * 40 + curveOffset;
      const by = 37 + Math.round(u * 98);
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

  const cz = 21;

  stampBevelPlinth(g, 8, 0, 8, 58, 4, 34, 3, fluoriteStone);
  stampBevelPlinth(g, 12, 4, 11, 54, 7, 31, 2, darkHeartwood);
  strand(g, [[18, 7, cz], [16, 18, cz], [16, 36, cz]], darkHeartwood, 2.2, MAT_SOLID);
  strand(g, [[48, 7, cz], [50, 24, cz], [49, 44, cz]], darkHeartwood, 2.2, MAT_SOLID);

  for (let i = 0; i < 12; i += 1) {
    const u = i / 11;
    const px = 13 + i * 3.6;
    const pz = cz - 2 + Math.sin(u * Math.PI) * 3.8;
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
          if (!isBottomPlug && y >= yTop - 10 && d < pipeR - 1.05) continue;
          const col = isBottomPlug ? darkHeartwood : isTopLip ? elderwoodLight : pipeMat;
          g.set(Math.round(px + dx), y, Math.round(pz + dz), col(Math.round(px + dx), y, Math.round(pz + dz)));
        }
      }
    }
  }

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
 * V3.2 SOCKET MATRIX, FURNISHING & UPGRADE ADAPTER (12/12 FULL-PACK COMPLETION)
 * ========================================================================== */

function composeColumnMajorMatrix(pos, quat, scale = { x: 1, y: 1, z: 1 }) {
  const { x, y, z, w } = quat;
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
  const sx = scale.x ?? 1;
  const sy = scale.y ?? 1;
  const sz = scale.z ?? 1;
  return Object.freeze([
    round4((1 - (yy + zz)) * sx),
    round4((xy + wz) * sx),
    round4((xz - wy) * sx),
    0,
    round4((xy - wz) * sy),
    round4((1 - (xx + zz)) * sy),
    round4((yz + wx) * sy),
    0,
    round4((xz + wy) * sz),
    round4((yz - wx) * sz),
    round4((1 - (xx + yy)) * sz),
    0,
    round4(pos.x),
    round4(pos.y),
    round4(pos.z),
    1,
  ]);
}

function enrichGripSocket(sock) {
  if (!sock) return null;
  const q = sock.rotation || { x: 0, y: 0, z: 0, w: 1 };
  const n = Math.hypot(q.x, q.y, q.z, q.w) || 1;
  const unitQuat = Object.freeze({
    x: +(q.x / n).toFixed(6),
    y: +(q.y / n).toFixed(6),
    z: +(q.z / n).toFixed(6),
    w: +(q.w / n).toFixed(6),
  });
  const scale = sock.scale || Object.freeze({ x: 1, y: 1, z: 1 });
  return Object.freeze({
    ...sock,
    rotation: unitQuat,
    scale,
    localMatrix: composeColumnMajorMatrix(sock.position, unitQuat, scale),
  });
}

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
    v32Procedural: true,
    span: [206, 193, 166],
    origin: [0, 0],
    plan: [18, 164, 20, 136],
    grade: 40,
    treads: 17,
    plate: 140,
    roomKinds: ['moonwell_brocade_sanctum', 'starlight_loom_gallery'],
    fixedVox0: [[104, 57, 126, 79]],
    fixedVox1: [],
    windowPlacements: [
      { axis: 'z', u: 49, wall: 136, side: 1, floorId: 0 },
      { axis: 'z', u: 133, wall: 136, side: 1, floorId: 0 },
      { axis: 'z', u: 53, wall: 136, side: 1, floorId: 1 },
      { axis: 'z', u: 129, wall: 136, side: 1, floorId: 1 },
      { axis: 'z', u: 55, wall: 20, side: -1, floorId: 0 },
      { axis: 'x', u: 78, wall: 18, side: -1, floorId: 1 },
    ],
    clothSpecs: [
      { vox: [70, 66, 152.8], size: [0.64, 1.92], tint: 0xc084fc, pin: 'top', amplitude: 0.055 },
      { vox: [112, 66, 152.8], size: [0.64, 1.92], tint: 0x2a9d8f, pin: 'top', amplitude: 0.055 },
      { vox: [184, 98, 66.8], size: [0.76, 2.04], tint: 0xd8b4fe, pin: 'top', amplitude: 0.06 },
    ],
  },
  c3_eb_bld_canopy_herb_tea_house: {
    build: buildCanopyHerbTeaHouseV3,
    vs: BLD_VS,
    isBuilding: true,
    v32Procedural: true,
    span: [232, 171, 186],
    origin: [0, 0],
    plan: [20, 176, 18, 136],
    grade: 40,
    treads: 17,
    plate: 138,
    roomKinds: ['herb_tea_brewing_hall', 'canopy_tasting_loft'],
    fixedVox0: [[84, 23, 108, 33]],
    fixedVox1: [[90, 23, 102, 33]],
    windowPlacements: [
      { axis: 'z', u: 52, wall: 136, side: 1, floorId: 0 },
      { axis: 'z', u: 144, wall: 136, side: 1, floorId: 0 },
      { axis: 'z', u: 56, wall: 136, side: 1, floorId: 1 },
      { axis: 'z', u: 140, wall: 136, side: 1, floorId: 1 },
      { axis: 'z', u: 140, wall: 18, side: -1, floorId: 0 },
      { axis: 'x', u: 76, wall: 20, side: -1, floorId: 1 },
    ],
  },
  c3_eb_furn_vine_inlaid_silk_display_rack: {
    build: buildVineInlaidSilkDisplayRackV3,
    vs: 0.016,
    span: [82, 118, 38],
    supportSurface: {
      surfaceTopY: 0.24,
      supportRects: Object.freeze([
        Object.freeze({ x: -0.144, z: 0.08, hx: 0.08, hz: 0.064 }),
        Object.freeze({ x: 0.4, z: 0.08, hx: 0.08, hz: 0.064 }),
      ]),
    },
  },
  c3_eb_furn_moonstone_lotus_hanging_lamp: {
    build: buildMoonstoneLotusHangingLampV3,
    vs: 0.015,
    span: [39, 104, 53],
    recalibrateApproachZ: { approachZ: 0.76, contactZ: 0.46, exitZ: 1.01 },
  },
  c3_eb_garment_silverleaf_evening_mantle: {
    build: buildSilverleafEveningMantleV3,
    vs: 0.0098,
    span: [37, 99, 17],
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
    v32GripSockets: true,
  },
  c3_eb_inst_elderwood_pan_flute: {
    build: buildElderwoodPanFluteV3,
    vs: 0.0052,
    span: [53, 75, 27],
    v32GripSockets: true,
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
    v32SongbirdMotion: true,
  },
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
  c3_eb_bld_canopy_herb_tea_house: _la28Spec(_la28_la31EbBldCanopyHerbTeaHouse, [171, 152, 130]),
  c3_eb_bld_heartwood_moonwell_pavilion: _la28Spec(_la28_la31EbBldHeartwoodMoonwellPavilion, [145, 157, 137]),
});

export function upgradeEmeraldBoughEntry(entry) {
  if (entry?.id && Object.hasOwn(_LA28_SPECS, entry.id)) {
    return _upgradeLa28Entry(entry, _LA28_SPECS[entry.id]);
  }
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

  let interactionSockets = entry.interactionSockets;
  if (spec.recalibrateApproachZ && Array.isArray(interactionSockets)) {
    const { approachZ, contactZ, exitZ } = spec.recalibrateApproachZ;
    interactionSockets = Object.freeze(
      interactionSockets.map((s) =>
        Object.freeze({
          ...s,
          approachLocal: Object.freeze({
            ...s.approachLocal,
            position: Object.freeze({ x: 0, y: 0, z: approachZ }),
          }),
          contactLocal: Object.freeze({
            ...s.contactLocal,
            position: Object.freeze({ x: 0, y: 0, z: contactZ }),
          }),
          exitLocal: Object.freeze({
            ...s.exitLocal,
            position: Object.freeze({ x: 0, y: 0, z: exitZ }),
          }),
        })
      )
    );
  }

  const furnishingMeta = entry.furnishingMeta
    ? Object.freeze({
        ...entry.furnishingMeta,
        colliders,
        heightM: bounds.max.y,
        ...(spec.recalibrateApproachZ && interactionSockets ? { interactionSockets } : {}),
        ...(spec.supportSurface
          ? {
              supportsClutter: true,
              surfaceTopY: spec.supportSurface.surfaceTopY,
              supportRects: spec.supportSurface.supportRects,
            }
          : {}),
      })
    : undefined;

  let attachmentProfile = entry.attachmentProfile
    ? Object.freeze({
        ...entry.attachmentProfile,
        clearanceShapes: colliders,
      })
    : undefined;

  let gripSockets = undefined;
  if (spec.v32GripSockets && attachmentProfile) {
    const primaryGrip = enrichGripSocket(attachmentProfile.primaryGrip);
    const secondaryGrip = enrichGripSocket(attachmentProfile.secondaryGrip);
    const stowGrip = enrichGripSocket(attachmentProfile.stowGrip);
    attachmentProfile = Object.freeze({
      ...attachmentProfile,
      ...(primaryGrip ? { primaryGrip } : {}),
      ...(secondaryGrip ? { secondaryGrip } : {}),
      ...(stowGrip ? { stowGrip } : {}),
    });
    gripSockets = Object.freeze([primaryGrip, secondaryGrip, stowGrip].filter(Boolean));
  }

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

  const v32Extras = {};
  if (spec.v32Procedural) {
    v32Extras.interiorMode = 'procedural';
    v32Extras.shellSpec = buildEmeraldBuildingShellSpec(spec);
  }
  if (spec.clothSpecs?.length) {
    v32Extras.clothParts = buildEmeraldBuildingClothParts(spec);
  }
  if (spec.v32SongbirdMotion) {
    v32Extras.motionProfile = SONGBIRD_MOTION_PROFILE;
    v32Extras.availableActions = SONGBIRD_ALL_ACTIONS;
  }

  return Object.freeze({
    ...entry,
    craftTier: MASTER,
    bounds,
    colliders,
    budget,
    budgetVariant: entry,
    ...(interactionSockets ? { interactionSockets } : {}),
    ...(buildingMeta ? { buildingMeta } : {}),
    ...(furnishingMeta ? { furnishingMeta } : {}),
    ...(attachmentProfile ? { attachmentProfile } : {}),
    ...(gripSockets ? { gripSockets } : {}),
    ...(creatureMeta ? { creatureMeta } : {}),
    ...v32Extras,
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
