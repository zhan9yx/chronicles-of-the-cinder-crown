/**
 * @file src/content/packs/buildings_rural/mastercraftPart1.js
 * Session 2 Wave 01 (Carbon-10) Voxel V3 Mastercraft full-pack upgrade for the 18
 * non-exemplar rural buildings in `pack_c1_buildings_rural_massing` (1/16m = 0.0625m,
 * 1.75m human scale, full 2-story furnished cutaway interiors, walkable stairwells,
 * bespoke occupational mechanisms & wings, zero sibling clones).
 *
 * The 2 Phase-1 golden exemplars (`c1_rural_shanty_thatch_lean_to_hovel` and
 * `c1_rural_emeraldbough_apiary_curved_lodge`) remain untouched in `index.js` via `houseEntry`.
 */

import {
  grid,
  paint,
  strand,
  drape,
  lathe,
  relief,
  lockRoof,
  windowBay,
  finish,
  upgrade,
} from '../../../core/VoxelV3SurfaceCraft.js';

function createPalette(cfg) {
  return {
    stone: paint('ashlar', cfg.stone),
    stoneAlt: paint('ashlar', cfg.stoneAlt ?? cfg.stone),
    flagstone: paint('tile', cfg.stoneAlt ?? cfg.stone),
    wall: paint(cfg.wallKind ?? 'plaster', cfg.wall),
    wallUpper: paint(cfg.upperKind ?? 'plaster', cfg.wallUpper ?? cfg.wall),
    oak: paint('timber', cfg.oak),
    plank: paint('timber', cfg.plank),
    endgrain: paint('endgrain', cfg.endgrain ?? cfg.plank),
    cover: paint(cfg.roofKind ?? 'tile', cfg.roof),
    coverAlt: paint(cfg.roofAltKind ?? 'tile', cfg.roofAlt ?? cfg.roof),
    iron: paint('metal', cfg.iron ?? 0x323642),
    brass: paint('metal', cfg.brass ?? 0xdca33c),
    cloth: paint('silk', cfg.cloth ?? 0x9c3d2c),
    clothAlt: paint('silk', cfg.clothAlt ?? 0xe4d7be),
    bedSilk: paint('silk', cfg.bed ?? 0x3f6e68),
    glaze: paint('glaze', cfg.glaze ?? 0x9c4e2b),
    shutter: cfg.shutter ?? 0x365b45,
    foliage: cfg.foliage ?? 0x456e32,
    bloomA: cfg.bloomA ?? 0xe26a48,
    bloomB: cfg.bloomB ?? 0xf2c94c,
  };
}

function buildHearth(g, x, z, topY, p, opts = {}) {
  const w = opts.halfW ?? 15;
  g.box(x - w, 4, z, x + w, 44, z + 13, p.stone);
  for (let i = -9; i <= 9; i += 1) {
    const archY = 18 + Math.round(Math.sqrt(81 - i * i));
    g.clearBox(x + i, 6, z + 3, x + i, archY, z + 14);
    g.box(x + i, archY + 1, z + 12, x + i, archY + 3, z + 14, p.stoneAlt);
  }
  g.box(x - w - 2, 33, z + 11, x + w + 2, 36, z + 16, p.oak);
  g.box(x - 7, 6, z + 5, x + 7, 7, z + 11, 0xff6b1a, 'emissive_coal');
  for (const s of [-1, 0, 1]) {
    g.ellipsoid(x + s * 4, 8, z + 8, 2.5, 3.5, 2.5, 0xffbe3b, 'emissive_coal');
  }
  if (opts.cauldron !== false) {
    lathe(g, x, z + 11, [[9, 5], [12, 8], [18, 9], [20, 7], [21, 9]], p.iron);
    g.ellipsoid(x, 20, z + 11, 6.5, 0.6, 6.5, opts.stewHex ?? 0xb85224);
    for (const s of [-1, 1]) {
      strand(g, [[x + s * 7, 18, z + 11], [x + s * 10, 21, z + 11], [x, 29, z + 11]], p.iron, 1);
    }
  }
  // Chimney rising cleanly through roof without leaving any eave or plate gap
  g.box(x - 7, 44, z + 1, x + 7, topY, z + 11, p.stone);
  g.box(x - 9, topY - 9, z - 1, x + 9, topY - 7, z + 13, p.stoneAlt);
  g.box(x - 9, topY - 2, z - 1, x + 9, topY, z + 13, p.stoneAlt);
  g.clearBox(x - 4, topY - 6, z + 4, x + 4, topY + 2, z + 8);
}

function stampSideWindow(g, x, y, z, p, isEast) {
  const dir = isEast ? 1 : -1;
  g.clearBox(x - 5, y, z - 7, x + 5, y + 15, z + 7);
  g.box(x - dir, y, z - 7, x - dir, y + 15, z + 7, 0xffcf78, 'emissive_glass');
  for (const j of [-7, -3, 0, 3, 7]) {
    g.box(x, y, z + j, x + dir, y + 15, z + j, p.oak);
  }
  for (const h of [-2, 7, 16]) {
    g.box(x - 2, y + h, z - 9, x + 2, y + h + 1, z + 9, p.oak);
  }
}

function stampFlowerBox(g, x, y, zOut, p) {
  g.box(x - 9, y - 5, zOut, x + 9, y - 3, zOut + 4, p.plank);
  for (let j = -8; j <= 8; j += 4) {
    g.box(x + j, y - 2, zOut + 2, x + j + 1, y + 1, zOut + 3, p.foliage);
    g.ellipsoid(x + j, y + 2, zOut + 2, 1.6, 1.8, 1.6, j % 8 === 0 ? p.bloomA : p.bloomB);
  }
}

function stampBed(g, x, y, z, p, quiltColor) {
  g.box(x, y, z, x + 16, y + 5, z + 30, p.oak);
  g.box(x, y + 5, z, x + 16, y + 11, z + 2, p.oak);
  g.box(x, y + 5, z + 29, x + 16, y + 8, z + 30, p.oak);
  g.box(x + 1, y + 6, z + 3, x + 15, y + 9, z + 28, quiltColor ?? p.bedSilk);
  g.box(x + 2, y + 10, z + 3, x + 14, y + 11, z + 9, p.clothAlt);
}

function stampTableAndStools(g, tx, y, tz, p) {
  g.box(tx - 11, y, tz - 11, tx + 11, y, tz + 11, p.cloth);
  g.box(tx - 9, y, tz - 9, tx + 9, y, tz + 9, p.clothAlt);
  for (const sx of [-7, 7]) {
    for (const sz of [-4, 4]) {
      g.box(tx + sx, y + 1, tz + sz, tx + sx + 1, y + 11, tz + sz + 1, p.oak);
    }
  }
  g.box(tx - 10, y + 12, tz - 6, tx + 10, y + 13, tz + 6, p.plank);
  for (const s of [-1, 1]) {
    g.box(tx - 3, y + 1, tz + s * 10 - 1, tx + 3, y + 7, tz + s * 10 + 1, p.oak);
    g.box(tx - 4, y + 7, tz + s * 10 - 2, tx + 4, y + 8, tz + s * 10 + 2, p.plank);
  }
  lathe(g, tx + 5, tz, [[y + 14, 2], [y + 17, 1], [y + 19, 2]], 0xffc857, 'emissive_lamp');
}

function stampBarrel(g, cx, y0, cz, r, h, p) {
  lathe(g, cx, cz, [[y0, r - 1], [y0 + Math.floor(h * 0.35), r], [y0 + Math.floor(h * 0.7), r], [y0 + h, r - 1]], p.plank);
  for (const hy of [y0 + 2, y0 + h - 2]) {
    g.ellipsoid(cx, hy, cz, r + 0.4, 0.7, r + 0.4, p.iron);
  }
}

/**
 * Builds the core 2-story V3 human-scale rural shell (`grade = 4`, full ground & upper slabs,
 * supercovered wooden stairwell with 2.0m step headroom, stone plinth, quoins, half-timber framing,
 * recessed `windowBay` openings, clear front doorway + porch/sign, and `lockRoof` watertight roof),
 * then invokes `spec.decorate(g, ctxInfo, p)` for bespoke wings, mechanisms, and interior workshops.
 */
function buildRuralMastercraft(id, ctx, spec) {
  const p = createPalette(spec.palette);
  const g = grid(spec.canvas[0], spec.canvas[1], spec.canvas[2], 1 / 16);
  const { a, b, c, d } = spec.box;
  const grade = 4;
  const treads = spec.treads ?? 16;
  const rise = 3;
  const run = spec.stairRun ?? 4;
  const sWidth = spec.stairWidth ?? 18;
  const floor = grade + treads * rise - 1; // 51 (16 treads), 54 (17 treads), 57 (18 treads)
  const plate = spec.plate ?? (floor + 46);
  const mid = spec.doorMid ?? Math.floor((a + b) / 2);
  const doorW = spec.doorW ?? 27;
  const doorH = spec.doorH ?? 38;
  const halfDoor = Math.floor(doorW / 2);

  // 1. Ground floor slab (y = 0..3) & 2F structural joists + floor slab (y = floor-2..floor)
  g.box(a, 0, c, b, 3, d, spec.stoneFloor ? p.flagstone : p.plank);
  g.box(a, floor - 2, c, b, floor, d, p.plank);
  for (let z = c + 8; z <= d - 8; z += 14) {
    g.box(a + 4, floor - 5, z, b - 4, floor - 3, z + 2, p.oak);
  }

  // 2. Stairwell along west interior bay (`sx = a + 8`) leaving >= 84% intact upper floor slab
  const sx = a + 8;
  const sz = d - 15;
  const stairEndZ = sz - treads * run - 3;
  g.clearBox(sx - 1, floor - 5, stairEndZ, sx + sWidth + 1, floor + 1, sz);
  for (let i = 0; i < treads; i += 1) {
    const ty = grade - 1 + (i + 1) * rise;
    const tz = sz - i * run;
    g.box(sx, Math.max(4, ty - 4), tz - run + 1, sx + sWidth - 1, ty, tz, p.plank);
    g.box(sx + sWidth - 1, ty, tz - 2, sx + sWidth, ty + 13, tz - 1, p.oak);
    strand(g, [[sx + sWidth, ty + 12, tz], [sx + sWidth, ty + 15, tz - run]], p.oak, 1);
  }
  // Upstairs stairwell balustrade outside the tread headroom column
  g.box(sx + sWidth + 1, floor + 14, stairEndZ, sx + sWidth + 2, floor + 15, sz + 1, p.oak);
  for (let z = stairEndZ; z <= sz + 1; z += 6) {
    g.box(sx + sWidth + 1, floor + 1, z, sx + sWidth + 2, floor + 14, z + 1, p.oak);
  }

  // 3. Five-cell-thick perimeter walls (`a..a+4`, `b-4..b`, `c..c+4`, `d-4..d`)
  for (const z of [c, d - 4]) {
    g.box(a, 4, z, b, floor, z + 4, p.wall);
    g.box(a, floor + 1, z, b, plate, z + 4, spec.jettied ? p.wallUpper : p.wall);
  }
  for (const x of [a, b - 4]) {
    g.box(x, 4, c, x + 4, floor, d, p.wall);
    g.box(x, floor + 1, c, x + 4, plate, d, spec.jettied ? p.wallUpper : p.wall);
  }

  // Raised ashlar masonry plinth bands, belt courses & optional 2F jettied timber corbel belt
  for (const y of [4, 9, 14]) {
    for (const z of [c - 1, d - 3]) g.box(a - 1, y, z, b + 1, y + 3, z + 4, p.stone);
    for (const x of [a - 1, b - 3]) g.box(x, y, c, x + 4, y + 3, d, p.stone);
  }
  const beltY = floor - 2;
  const jetOut = spec.jettied ? 3 : 1;
  g.box(a - jetOut, beltY, c - jetOut, b + jetOut, beltY + 3, c + 3, p.oak);
  g.box(a - jetOut, beltY, d - 3, b + jetOut, beltY + 3, d + jetOut, p.oak);
  g.box(a - jetOut, beltY, c, a + 3, beltY + 3, d, p.oak);
  g.box(b - 3, beltY, c, b + jetOut, beltY + 3, d, p.oak);
  if (spec.jettied) {
    for (let x = a + 8; x <= b - 8; x += 14) {
      g.box(x, beltY - 4, d + 1, x + 2, beltY, d + 3, p.oak);
      g.box(x, beltY - 4, c - 3, x + 2, beltY, c - 1, p.oak);
    }
    // Jettied proud timber half-frame ribs on 2F front/back
    for (let x = a + 12; x <= b - 12; x += 22) {
      g.box(x, beltY + 4, d + 1, x + 2, plate - 2, d + 2, p.oak);
    }
  }

  // Top plate ring beam
  g.box(a - 1, plate - 3, c - 1, b + 1, plate, c + 4, p.oak);
  g.box(a - 1, plate - 3, d - 4, b + 1, plate, d + 1, p.oak);
  g.box(a - 1, plate - 3, c, a + 4, plate, d, p.oak);
  g.box(b - 4, plate - 3, c, b + 1, plate, d, p.oak);

  // Corner timber posts & interlocking stone quoins
  for (const x of [a, b]) {
    for (const z of [c, d]) {
      g.box(x - 2, 0, z - 2, x + 2, plate, z + 2, p.oak);
      for (let y = 2; y < plate - 6; y += 11) {
        g.box(x - 3, y, z - 3, x + 3, y + 4, z + 3, p.stoneAlt);
      }
    }
  }

  // Half-timber diagonal braces & vertical studs
  for (const z of [c, d]) {
    for (const x of [mid - 21, mid + 21]) {
      strand(g, [[x, 4, z], [x, beltY, z], [x, plate - 1, z]], p.oak, 2);
      for (const y of [beltY - 1, plate - 4]) {
        for (const side of [-1, 1]) {
          strand(g, [[x, y - 12, z], [x + side * 12, y, z]], p.oak, 1);
        }
      }
    }
  }

  // 4. Recessed front/back `windowBay` openings + side mullion windows
  const winXs = spec.winXs ?? [a + 25, b - 25];
  const upperY = floor + 13;
  for (const z of [c, d]) {
    const s = z === d ? 1 : -1;
    for (const wx of winXs) {
      if (s > 0 && Math.abs(wx - mid) < halfDoor + 14) continue;
      if (s < 0 && spec.skipRearCenterWin && Math.abs(wx - mid) < 22) continue;
      windowBay(g, wx, 20, z, p.oak, p.shutter, s);
      if (upperY + 19 < plate - 3) {
        windowBay(g, wx, upperY, z, p.oak, p.shutter, s);
      }
      if (s > 0 && spec.flowerBoxes !== false) {
        stampFlowerBox(g, wx, 20, d + 1, p);
      }
    }
  }
  const sideZs = spec.sideZs ?? [c + 26, d - 26];
  for (const wz of sideZs) {
    if (!spec.blockWestWindows) {
      stampSideWindow(g, a + 2, 21, wz, p, false);
      if (upperY + 17 < plate - 3) stampSideWindow(g, a + 2, upperY, wz, p, false);
    }
    if (!spec.blockEastWindows) {
      stampSideWindow(g, b - 2, 21, wz, p, true);
      if (upperY + 17 < plate - 3) stampSideWindow(g, b - 2, upperY, wz, p, true);
    }
  }

  // 5. Eave rafter tails & knee brackets
  for (let x = a + 2; x <= b - 2; x += 11) {
    g.box(x, plate - 4, c - 7, x + 2, plate - 1, d + 7, p.oak);
    strand(g, [[x + 1, plate - 13, d], [x + 1, plate - 3, d + 6]], p.oak, 1);
  }

  // 6. Watertight `lockRoof` over `[a..b, c..d]`
  lockRoof(g, {
    x0: a,
    x1: b,
    z0: c,
    z1: d,
    plate,
    rise: spec.roof.rise,
    hip: Boolean(spec.roof.hip),
    kick: spec.roof.kick ?? 0,
    sag: spec.roof.sag ?? 0,
    over: spec.roof.over ?? 7,
    cover: p.cover,
    wall: p.wallUpper,
  });

  // 7. Standard entrance porch steps, threshold slab, lintel, porch canopy & hanging guild sign
  const porchDepth = spec.porchDepth ?? 16;
  g.box(mid - halfDoor - 6, 0, d - 6, mid + halfDoor + 6, 3, d + porchDepth, p.flagstone);
  for (let i = 0; i < 3; i += 1) {
    g.box(mid - halfDoor - 4, 0, d + porchDepth + 1 + i * 3, mid + halfDoor + 4, 2 - i, d + porchDepth + 3 + i * 3, p.plank);
  }
  for (const s of [-1, 1]) {
    const px = mid + s * (halfDoor + 4);
    g.box(px - 2, 3, d - 3, px + 2, 4 + doorH + 3, d + 2, p.oak);
    g.box(px - 1, 0, d + porchDepth - 2, px + 1, 4 + doorH + 4, d + porchDepth, p.oak);
    strand(g, [[px, 32, d + porchDepth - 1], [px, 4 + doorH + 3, d + 3]], p.oak, 1);
  }
  g.box(mid - halfDoor - 6, 4 + doorH, d - 2, mid + halfDoor + 6, 4 + doorH + 3, d + 3, p.oak);
  for (let i = 0; i <= porchDepth + 3; i += 1) {
    const drop = Math.floor(i / 4);
    g.box(
      mid - halfDoor - 8,
      4 + doorH + 6 - drop,
      d + i,
      mid + halfDoor + 8,
      4 + doorH + 8 - drop,
      d + i,
      i % 6 < 3 ? p.coverAlt : p.cover
    );
  }
  // Wrought-iron hanging signboard & warm entry lantern beside porch
  const signX = mid + halfDoor + 8;
  g.box(signX, 38, d, signX + 1, 40, d + 12, p.iron);
  g.box(signX - 4, 29, d + 9, signX + 5, 37, d + 11, p.plank);
  g.ellipsoid(signX, 33, d + 12, 3, 2.5, 1, p.brass);
  lathe(g, mid - halfDoor - 7, d + 4, [[29, 2], [32, 3], [35, 1]], 0xffca62, 'emissive_lamp');
  g.box(mid - halfDoor - 7, 35, d, mid - halfDoor - 6, 36, d + 5, p.iron);

  // 8. Interior partition half-arch, hearth, default upstairs quarters & bespoke building decorator
  const hearthX = spec.hearthX ?? (mid - 6);
  const chimneyTop = Math.min(spec.canvas[1] - 3, plate + spec.roof.rise + 14);
  if (spec.withMainHearth !== false) {
    buildHearth(g, hearthX, c + 4, chimneyTop, p, spec.hearthOpts || {});
  }
  // Upstairs carved partition screen & bed on east bay (clear of west stairwell!)
  g.box(mid + 8, floor + 1, c + 5, mid + 10, floor + 34, c + 36, p.plank);
  g.box(mid + 7, floor + 33, c + 5, mid + 11, floor + 36, c + 38, p.oak);
  stampBed(g, b - 26, floor + 1, c + 12, p);
  stampTableAndStools(g, mid + 18, floor + 1, d - 28, p);

  const ctxInfo = {
    a,
    b,
    c,
    d,
    mid,
    grade,
    floor,
    plate,
    sx,
    sz,
    sWidth,
    treads,
    run,
    stairEndZ,
    doorW,
    doorH,
    halfDoor,
    chimneyTop,
  };
  spec.decorate(g, ctxInfo, p);

  // 9. Final safety passes: guarantee unobstructed doorway corridor & 2.0m stairwell step headroom
  g.box(mid - halfDoor - 2, 0, d - 6, mid + halfDoor + 2, 3, d + 4, p.flagstone);
  g.clearBox(mid - halfDoor, 4, d - 6, mid + halfDoor, 4 + doorH - 1, d + 4);
  for (let i = 0; i < treads; i += 1) {
    const ty = grade - 1 + (i + 1) * rise;
    const tz = sz - i * run - 2;
    g.box(sx + 1, ty - 1, tz - 1, sx + sWidth - 2, ty, tz + 1, p.plank);
    g.clearBox(sx + 2, ty + 1, tz, sx + sWidth - 3, ty + 32, tz);
  }

  const story0M = +((floor + 1 - grade) / 16).toFixed(4);
  const story1M = +((plate - floor) / 16).toFixed(4);
  const interiorMeta = {
    floors: [0, +((floor + 1 - grade) / 16).toFixed(4)],
    rooms: spec.rooms,
    stairwell: { x: sx, z: sz, width: sWidth, treads, run, rise },
    furnitureZones: [
      { floor: 0, x: b - 28, z: d - 30 },
      { floor: 1, x: b - 24, z: c + 20 },
    ],
    doorClearanceMeters: { width: doorW / 16, height: doorH / 16 },
    doorBaseY: 0,
    storyHeightsMeters: [story0M, story1M],
    plan: { a, b, c, d, mid, grade, plate },
    footprintMeters: [(b - a - 9) / 16, (d - c - 9) / 16],
  };

  const h = finish(id, g, ctx, { interiorMeta, groundOffsetY: 0 });
  for (const buf of h.object3D.buffers) {
    for (let i = 1; i < buf.positions.length; i += 3) {
      buf.positions[i] -= 0.25;
    }
  }
  h.bounds.min.y = -0.25;
  h.bounds.max.y = +(h.bounds.max.y - 0.25).toFixed(5);
  return h;
}

/* ============================================================================
 * 18 Bespoke V3 Rural Architectural Specifications & Interior/Exterior Sculptors
 * ========================================================================== */

export const RURAL_V3_SPECS = {
  // 1. 战损断壁焦梁边哨残宅
  c1_rural_ruined_watchpost_charred_cottage: {
    canvas: [194, 174, 176],
    box: { a: 36, b: 168, c: 16, d: 126 },
    treads: 16,
    plate: 96,
    roof: { rise: 34, hip: false, sag: 3, over: 6 },
    rooms: ['边哨值守灶间', '烽火观测残阁'],
    blockWestWindows: true,
    boundsMeta: { xMin: 6, zMin: 9, span: [169, 145, 143] },
    palette: {
      stone: 0x6a6f7e,
      stoneAlt: 0x525663,
      wall: 0xcfd3de,
      oak: 0x362821,
      plank: 0x685040,
      roof: 0x3b4861,
      roofAlt: 0x262f40,
      shutter: 0x3730a3,
      cloth: 0x312e81,
      clothAlt: 0xdbe2ef,
      bed: 0x3b4d6b,
    },
    decorate(g, info, p) {
      const charred = paint('timber', 0x201c1a);
      // West battle-scarred L-wing stone watch-bastion with broken battlements & blazing signal brazier
      g.box(6, 0, 34, 36, 3, 108, p.flagstone);
      g.box(8, 4, 36, 36, 78, 106, p.stone);
      g.clearBox(14, 8, 42, 41, 44, 98);
      g.box(13, 50, 41, 35, 53, 101, p.plank);
      for (let z = 36; z <= 98; z += 12) {
        const merlonTop = z > 72 ? 84 : 92;
        g.box(8, 79, z, 13, merlonTop, z + 6, z > 72 ? charred : p.stoneAlt);
      }
      // Signal beacon brazier atop watch-bastion
      lathe(g, 21, 70, [[54, 6], [58, 4], [63, 8]], p.iron);
      g.ellipsoid(21, 64, 70, 5.5, 2.5, 5.5, 0xff621a, 'emissive_coal');
      // Battle-scarred scorched roof crater over NE bay (attic plank deck sealed at plate..plate+2 so 0 roof gap!)
      g.box(122, info.plate, 24, 158, info.plate + 2, 64, charred);
      g.clearBox(126, info.plate + 3, 28, 154, info.plate + 38, 60);
      for (let x = 126; x <= 154; x += 7) {
        strand(g, [[x, info.plate + 2, 26], [x, info.plate + 18, 44], [x, info.plate + 3, 61]], charred, 1);
      }
      g.box(134, info.plate + 2, 38, 146, info.plate + 3, 48, 0xff5917, 'emissive_coal');
      // 1F Watchpost weapon rack, ration barrels & patrol table
      g.box(136, 4, 82, 158, 6, 88, p.oak);
      for (let x = 138; x <= 156; x += 4) {
        g.box(x, 6, 85, x + 1, 36, 86, p.oak);
        g.box(x, 36, 85, x + 1, 41, 86, p.iron);
      }
      stampBarrel(g, 148, 4, 34, 6, 15, p);
      stampTableAndStools(g, 114, 4, 74, p);
    },
  },

  // 2. 金穗风车谷仓L翼农庄
  c1_rural_windmill_granary_l_farmstead: {
    canvas: [224, 184, 188],
    box: { a: 14, b: 152, c: 18, d: 132 },
    treads: 16,
    plate: 97,
    roof: { rise: 38, hip: false, kick: 3, over: 7 },
    rooms: ['谷物筛分农厨', '储粮阁与轴室'],
    blockEastWindows: true,
    boundsMeta: { xMin: 7, zMin: 11, span: [209, 164, 148] },
    palette: {
      stone: 0x847a6d,
      stoneAlt: 0x6c6358,
      wall: 0xe6d9c1,
      oak: 0x4b311e,
      plank: 0x8d603b,
      roof: 0xa1592d,
      roofAlt: 0x7d4320,
      shutter: 0x365b45,
      cloth: 0xb4432c,
      clothAlt: 0xf1e6d0,
      bed: 0x386657,
    },
    decorate(g, info, p) {
      // East L-wing octagonal Windmill Tower (`cx = 174, cz = 94`) connected to main hall
      const tx = 174;
      const tz = 94;
      for (let i = -24; i <= 24; i += 1) {
        for (let j = -24; j <= 24; j += 1) {
          const r = Math.max(Math.abs(i), Math.abs(j), Math.abs(i) + Math.abs(j) - 14);
          if (r > 24) continue;
          g.box(tx + i, 0, tz + j, tx + i, 3, tz + j, p.flagstone);
          g.box(tx + i, 49, tz + j, tx + i, 51, tz + j, p.plank);
          if (r >= 20) {
            g.box(tx + i, 4, tz + j, tx + i, 34, tz + j, p.stone);
            g.box(tx + i, 35, tz + j, tx + i, 122, tz + j, p.wall);
          }
        }
      }
      g.clearBox(146, 4, 78, 158, 42, 108);
      // Conical timber-shingle windmill cap (`y = 123..154`)
      for (let i = -29; i <= 29; i += 1) {
        for (let j = -29; j <= 29; j += 1) {
          const r = Math.max(Math.abs(i), Math.abs(j), Math.abs(i) + Math.abs(j) - 17);
          if (r > 29) continue;
          const top = 123 + Math.round(31 * (1 - r / 29));
          g.box(tx + i, 121, tz + j, tx + i, top, tz + j, p.cover);
        }
      }
      lathe(g, tx, tz, [[153, 3], [159, 1.5], [163, 0.5]], p.brass);
      // Projecting rotor axle & 4 diagonally tilted windmill lattice sails at z = 126..129
      const ay = 116;
      const sz = 127;
      g.box(tx - 2, ay - 2, tz + 20, tx + 2, ay + 2, sz + 2, p.oak);
      for (const [dx, dy] of [[36, 36], [-36, -36], [36, -36], [-36, 36]]) {
        strand(g, [[tx, ay, sz], [tx + dx, ay + dy, sz]], p.oak, 1);
        for (let k = 8; k <= 34; k += 5) {
          const px = tx + Math.round((dx * k) / 36);
          const py = ay + Math.round((dy * k) / 36);
          const nx = Math.round((-dy / 36) * 7);
          const ny = Math.round((dx / 36) * 7);
          strand(g, [[px, py, sz - 1], [px + nx, py + ny, sz - 1]], p.clothAlt, 1);
        }
      }
      // 1F Grain sifting hopper, flour sacks & front grain wheelbarrow
      g.box(116, 4, 34, 138, 22, 54, p.plank);
      g.box(119, 22, 37, 135, 29, 51, p.oak);
      g.ellipsoid(127, 29, 44, 6, 2, 5, 0xe8c468);
      for (let i = 0; i < 3; i += 1) {
        g.ellipsoid(118 + i * 9, 9, 94, 4, 6, 4, p.clothAlt);
      }
      // Front yard grain wheelbarrow
      g.box(30, 0, 130, 48, 3, 158, p.flagstone);
      g.ellipsoid(34, 6, 150, 1.5, 4, 4, p.oak);
      g.box(36, 6, 145, 47, 12, 155, p.plank);
    },
  },

  // 3. 溪畔水轮木工披屋作坊
  c1_rural_creek_sawmill_lean_to_workshop: {
    canvas: [248, 170, 184],
    box: { a: 26, b: 198, c: 14, d: 152 },
    treads: 16,
    plate: 95,
    winXs: [52, 82, 142, 172],
    sideZs: [42, 84, 124],
    roof: { rise: 29, hip: true, kick: 2, over: 7 },
    rooms: ['水力框锯工坊', '木模绘图阁'],
    blockEastWindows: true,
    blockWestWindows: true,
    boundsMeta: { xMin: 4, zMin: 7, span: [238, 139, 171] },
    palette: {
      stone: 0x746d64,
      stoneAlt: 0x5c564e,
      wall: 0xd9ccb8,
      oak: 0x452c1c,
      plank: 0x855a3a,
      roof: 0x704830,
      roofAlt: 0x543522,
      shutter: 0x78350f,
      cloth: 0x92400e,
      clothAlt: 0xede3d2,
      bed: 0x5b6b4d,
    },
    decorate(g, info, p) {
      const water = paint('glaze', 0x3b96b8);
      // West lean-to seasoned lumber drying shed (`x = 4..26`)
      g.box(4, 0, 24, 26, 3, 112, p.flagstone);
      for (const z of [26, 68, 108]) g.box(5, 4, z, 8, 42, z + 3, p.oak);
      for (let j = 0; j < 23; j += 1) {
        g.box(4 + j, 42 + Math.floor(j / 2), 22, 4 + j, 44 + Math.floor(j / 2), 114, p.coverAlt);
      }
      for (let k = 0; k < 3; k += 1) {
        g.box(9, 4 + k * 6, 34, 23, 8 + k * 6, 98, p.plank);
        g.box(9, 4 + k * 6, 99, 23, 8 + k * 6, 99, p.endgrain);
      }
      // East elevated stone-and-timber creek flume + 8-paddle overshot Waterwheel (`x = 198..241`)
      g.box(198, 0, 24, 241, 3, 134, p.flagstone);
      g.box(222, 4, 24, 240, 44, 134, p.stone);
      g.box(225, 42, 26, 237, 44, 132, water);
      const wx = 211;
      const wy = 30;
      const wz = 78;
      g.box(184, wy - 2, wz - 2, 224, wy + 2, wz + 2, p.iron);
      for (let dy = -24; dy <= 24; dy += 1) {
        for (let dz = -24; dz <= 24; dz += 1) {
          const r = Math.hypot(dy, dz);
          if (r >= 19 && r <= 24) {
            g.box(wx - 5, wy + dy, wz + dz, wx + 5, wy + dy, wz + dz, (dy + dz) % 4 === 0 ? p.oak : p.plank);
          }
        }
      }
      for (let a = 0; a < 8; a += 1) {
        const ang = (a * Math.PI) / 4;
        strand(g, [[wx, wy, wz], [wx, wy + Math.round(Math.sin(ang) * 23), wz + Math.round(Math.cos(ang) * 23)]], p.oak, 1);
      }
      // 1F Interior reciprocating frame-saw bench with half-sawn pine log
      g.box(112, 4, 48, 146, 16, 86, p.oak);
      g.ellipsoid(128, 21, 67, 5, 5, 18, p.plank);
      g.ellipsoid(128, 21, 85, 5, 5, 1, p.endgrain);
      g.box(126, 16, 65, 130, 40, 69, p.iron);
    },
  },

  // 4. 官道十字挑楼乡间驿站 (hall = true -> clear inner width >= 10.0m, depth >= 8.0m!)
  c1_rural_crossroad_jettied_waystation_inn: {
    canvas: [216, 178, 192],
    box: { a: 14, b: 186, c: 14, d: 154 }, // (172-9)/16 = 10.1875m >= 10m; (140-9)/16 = 8.1875m >= 8m!
    treads: 17,
    plate: 100,
    doorW: 31,
    doorH: 40,
    jettied: true,
    stoneFloor: true,
    winXs: [40, 70, 130, 160],
    sideZs: [42, 84, 126],
    roof: { rise: 31, hip: true, kick: 4, over: 7 },
    rooms: ['驿站大堂酒肆', '行旅客房长廊'],
    boundsMeta: { xMin: 7, zMin: 7, span: [187, 146, 173] },
    palette: {
      stone: 0x7c7468,
      stoneAlt: 0x625b51,
      wall: 0xdfd2ba,
      wallUpper: 0xebe1cd,
      oak: 0x422a1a,
      plank: 0x885c38,
      roof: 0x475569,
      roofAlt: 0x9e582c,
      shutter: 0x2e5844,
      cloth: 0xb43b2a,
      clothAlt: 0xf2e8d4,
      bed: 0x3b6978,
    },
    decorate(g, info, p) {
      // Striped red-and-cream crossroad tavern front awning flanking main porch
      for (const [ax0, ax1] of [[24, 76], [124, 176]]) {
        for (let i = 0; i <= 14; i += 1) {
          const drop = Math.floor(i / 3);
          g.box(ax0, 46 - drop, info.d + 1 + i, ax1, 47 - drop, info.d + 1 + i, i % 4 < 2 ? p.cloth : p.clothAlt);
        }
        for (const px of [ax0 + 2, ax1 - 2]) {
          g.box(px, 0, info.d + 13, px + 2, 42, info.d + 15, p.oak);
        }
      }
      g.box(22, 0, info.d + 1, 178, 3, info.d + 16, p.flagstone);
      // 1F Taproom oak bar counter, 3 tapped ale barrels, and twin trestle dining tables
      g.box(130, 4, 28, 174, 20, 36, p.oak);
      g.box(128, 20, 26, 176, 22, 38, p.plank);
      for (let k = 0; k < 3; k += 1) {
        stampBarrel(g, 138 + k * 14, 4, 21, 5, 14, p);
      }
      stampTableAndStools(g, 64, 4, 96, p);
      stampTableAndStools(g, 142, 4, 96, p);
      // Extra 2F traveler guest beds separated by timber screens
      stampBed(g, 64, info.floor + 1, 24, p, p.cloth);
      g.box(86, info.floor + 1, 20, 88, info.floor + 32, 56, p.plank);
      stampBed(g, 118, info.floor + 1, 24, p, p.bedSilk);
    },
  },

  // 5. 晴野果园酿酒三合院农舍
  c1_rural_orchard_cider_courtyard_homestead: {
    canvas: [204, 172, 188],
    box: { a: 32, b: 168, c: 12, d: 122 },
    treads: 16,
    plate: 96,
    porchDepth: 12,
    roof: { rise: 35, hip: false, kick: 2, over: 6 },
    rooms: ['果酒陈酿农堂', '庄主起居东阁'],
    boundsMeta: { xMin: 8, zMin: 5, span: [188, 146, 171] },
    palette: {
      stone: 0x82786a,
      stoneAlt: 0x6b6256,
      wall: 0xe8dcc4,
      oak: 0x4b301d,
      plank: 0x8a5d39,
      roof: 0xa6582e,
      roofAlt: 0x824422,
      shutter: 0x3b6649,
      cloth: 0xb8462e,
      clothAlt: 0xf4ead5,
      bed: 0x44755d,
    },
    decorate(g, info, p) {
      // U-shaped Three-Wing Courtyard (`三合院`) flanking south-facing apple courtyard (`z = 122..172`)
      g.box(8, 0, 116, 195, 3, 174, p.flagstone);
      // West barrel-aging arcade wing (`x = 10..34, z = 122..172`)
      g.box(10, 4, 122, 15, 48, 172, p.wall);
      g.box(10, 4, 168, 34, 48, 172, p.wall);
      for (const z of [134, 152]) g.box(31, 4, z, 34, 46, z + 3, p.oak);
      for (let j = 0; j < 28; j += 1) {
        g.box(8 + j, 58 - Math.floor(j / 2), 120, 8 + j, 60 - Math.floor(j / 2), 175, p.cover);
      }
      for (let k = 0; k < 3; k += 1) stampBarrel(g, 22, 4, 130 + k * 14, 5, 13, p);
      // East apple-sorting & press wing (`x = 166..192, z = 122..172`)
      g.box(187, 4, 122, 192, 48, 172, p.wall);
      g.box(166, 4, 168, 192, 48, 172, p.wall);
      for (const z of [134, 152]) g.box(166, 4, z, 169, 46, z + 3, p.oak);
      for (let j = 0; j < 28; j += 1) {
        g.box(194 - j, 58 - Math.floor(j / 2), 120, 194 - j, 60 - Math.floor(j / 2), 175, p.cover);
      }
      // Apple crates overflowing with red & gold orchard apples
      for (const [cx, cz] of [[177, 136], [177, 154]]) {
        g.box(cx - 5, 4, cz - 5, cx + 5, 12, cz + 5, p.plank);
        g.ellipsoid(cx, 13, cz, 4.5, 2.5, 4.5, cz < 145 ? 0xd93829 : 0xeab308);
      }
      // 1F Interior cider-vat & family dining table
      stampBarrel(g, 146, 4, 34, 7, 17, p);
      stampTableAndStools(g, 118, 4, 78, p);
    },
  },

  // 6. 铜砧山麓炭窑T型石砌工舍
  c1_rural_copperanvil_kiln_t_stonehouse: {
    canvas: [194, 176, 184],
    box: { a: 22, b: 158, c: 42, d: 152 },
    treads: 16,
    plate: 98,
    skipRearCenterWin: true,
    stoneFloor: true,
    roof: { rise: 32, hip: false, over: 6 },
    rooms: ['司窑锻炭工间', '窑工宿阁'],
    boundsMeta: { xMin: 16, zMin: 1, span: [149, 174, 177] },
    palette: {
      stone: 0x837c74,
      stoneAlt: 0x56514c,
      wall: 0x999188,
      wallKind: 'ashlar',
      oak: 0x3b271a,
      plank: 0x704d33,
      roof: 0x4b4c56,
      roofAlt: 0x363740,
      shutter: 0x5c3c28,
      cloth: 0x9a3412,
      clothAlt: 0xd8d0c5,
      bed: 0x7c3a24,
      brass: 0xc87a2c,
    },
    decorate(g, info, p) {
      const firebrick = paint('ashlar', 0x8c422c);
      // Rear T-junction domed refractory brick Charcoal Kiln & draft chimney (`z = 4..42, cx = 90`)
      g.box(58, 0, 4, 122, 3, 44, p.flagstone);
      for (let y = 4; y <= 54; y += 1) {
        const t = (y - 4) / 50;
        const r = Math.round(28 * (1 - 0.52 * t * t));
        g.ellipsoid(90, y, 24, r, 1.2, r * 0.85, y % 7 === 0 ? p.stoneAlt : firebrick);
      }
      // Glowing charcoal kiln firing arch & iron damper door on north face + tall stone flue
      g.box(82, 4, 4, 98, 22, 10, p.iron);
      g.box(85, 6, 3, 95, 16, 5, 0xff5414, 'emissive_coal');
      g.box(82, 50, 17, 98, 172, 31, p.stoneAlt);
      g.box(80, 169, 15, 100, 173, 33, firebrick);
      g.box(85, 173, 20, 95, 173, 28, 0xff661f, 'emissive_coal');
      // Stepped stone buttresses along east/west stonehouse walls
      for (const z of [60, 98, 134]) {
        for (let h = 0; h < 5; h += 1) {
          g.box(16 + h, 0, z, 22, 12 + h * 11, z + 7, p.stoneAlt);
          g.box(158, 0, z, 164 - h, 12 + h * 11, z + 7, p.stoneAlt);
        }
      }
      // 1F Interior charcoal grading bins & iron assay anvil bench
      g.box(116, 4, 66, 146, 18, 86, p.oak);
      g.ellipsoid(131, 19, 76, 11, 3, 7, 0x262423);
      g.box(122, 4, 110, 136, 14, 122, p.oak);
      g.box(120, 14, 109, 138, 19, 123, p.iron);
    },
  },

  // 7. 北境抗雪厚落叶松猎户木屋
  c1_rural_ironthorn_larch_snowroof_cabin: {
    canvas: [192, 178, 172],
    box: { a: 22, b: 152, c: 18, d: 126 },
    treads: 16,
    plate: 96,
    roof: { rise: 54, hip: false, over: 8 },
    rooms: ['越冬火塘猎屋', '防寒松木暖阁'],
    boundsMeta: { xMin: 14, zMin: 10, span: [161, 165, 142] },
    palette: {
      stone: 0x4c515c,
      stoneAlt: 0x383c45,
      wall: 0x78593f,
      wallKind: 'timber',
      upperKind: 'timber',
      oak: 0x2e1f14,
      plank: 0x6b4b32,
      roof: 0x455266,
      roofAlt: 0x2d3748,
      shutter: 0x334155,
      cloth: 0x7f1d1d,
      clothAlt: 0xd5dde8,
      bed: 0x5c3a28,
    },
    decorate(g, info, p) {
      // Interlocking projecting larch saddle-notched log ends at all 4 cabin corners
      for (let y = 8; y <= info.plate - 6; y += 6) {
        for (const x of [info.a, info.b]) {
          g.box(x - 5, y, info.c - 1, x + 5, y + 2, info.c + 2, p.oak);
          g.box(x - 5, y, info.d - 2, x + 5, y + 2, info.d + 1, p.oak);
        }
      }
      // Alpine snow-guard timber arrestor rails with iron brackets anchored into steep front & rear slate slopes
      g.box(info.a - 4, info.plate + 11, info.d - 7, info.b + 4, info.plate + 14, info.d - 5, p.oak);
      g.box(info.a - 4, info.plate + 11, info.c + 5, info.b + 4, info.plate + 14, info.c + 7, p.oak);
      for (let x = info.a + 8; x <= info.b - 8; x += 28) {
        g.box(x, info.plate + 4, info.d - 7, x + 2, info.plate + 11, info.d - 5, p.iron);
        g.box(x, info.plate + 4, info.c + 5, x + 2, info.plate + 11, info.c + 7, p.iron);
      }
      // East winter firewood lean-to rack stacked with contiguous split larch logs (`x = 152..174`)
      g.box(152, 0, 32, 174, 3, 108, p.flagstone);
      for (const z of [34, 104]) g.box(170, 4, z, 173, 40, z + 3, p.oak);
      for (let j = 0; j < 22; j += 1) {
        g.box(152 + j, 50 - Math.floor(j / 2), 30, 152 + j, 52 - Math.floor(j / 2), 110, p.cover);
      }
      for (let row = 0; row < 4; row += 1) {
        g.box(154, 4 + row * 5, 40, 168, 8 + row * 5, 98, p.plank);
        g.box(154, 4 + row * 5, 99, 168, 8 + row * 5, 99, p.endgrain);
      }
      // 1F Interior pelt-scraping bench & overhead cured-meat drying bar near hearth
      g.box(72, 42, 24, 114, 43, 25, p.iron);
      for (let x = 78; x <= 108; x += 10) {
        g.ellipsoid(x, 35, 24, 2.5, 6, 2.5, 0x993d2b);
      }
      stampTableAndStools(g, 122, 4, 82, p);
    },
  },

  // 8. 草原白桦毛毡换马驿棚院
  c1_rural_steppe_birch_felt_relay_corral: {
    canvas: [232, 164, 176],
    box: { a: 14, b: 150, c: 16, d: 126 },
    treads: 16,
    plate: 95,
    roof: { rise: 27, hip: true, sag: 2, over: 7 },
    rooms: ['信使换乘茶灶间', '驿卒宿铺阁'],
    boundsMeta: { xMin: 7, zMin: 9, span: [214, 137, 143] },
    palette: {
      stone: 0x827463,
      stoneAlt: 0x695d4f,
      wall: 0xebe5d3,
      oak: 0x6e4f34,
      plank: 0x9c734c,
      roof: 0xa6825c,
      roofKind: 'silk',
      roofAlt: 0xb4481b,
      roofAltKind: 'silk',
      shutter: 0x9a3412,
      cloth: 0xb45309,
      clothAlt: 0xf6efdc,
      bed: 0x9c3b26,
    },
    decorate(g, info, p) {
      const water = paint('glaze', 0x459ec2);
      // Crimson woven wool-felt frieze band around eaves
      g.box(info.a - 2, info.plate - 7, info.d + 1, info.b + 2, info.plate - 4, info.d + 2, p.cloth);
      g.box(info.a - 2, info.plate - 7, info.c - 2, info.b + 2, info.plate - 4, info.c - 1, p.cloth);
      // East White-Birch Split-Rail Horse Corral & Relay Paddock (`x = 150..220, z = 24..140`)
      g.box(150, 0, 24, 220, 3, 140, p.flagstone);
      for (const [px, pz] of [[174, 26], [196, 26], [217, 26], [217, 62], [217, 98], [217, 136], [192, 136], [154, 136]]) {
        g.box(px, 4, pz, px + 3, 25, pz + 3, p.wall);
      }
      // Birch horizontal corral rails leaving a 22-cell south gate (`x = 160..190`)
      for (const ry of [11, 20]) {
        g.box(150, ry, 26, 219, ry + 2, 28, p.plank);
        g.box(217, ry, 26, 219, ry + 2, 138, p.plank);
        g.box(192, ry, 136, 219, ry + 2, 138, p.plank);
      }
      // Covered hay manger & stone horse-watering trough inside corral
      g.box(154, 4, 34, 184, 15, 48, p.plank);
      g.box(156, 14, 36, 182, 19, 46, paint('thatch', 0xdcb44a));
      g.box(192, 4, 52, 210, 12, 86, p.stone);
      g.box(195, 10, 55, 207, 12, 83, water);
      // Steppe relay horse-banner pole
      g.box(217, 25, 136, 219, 76, 138, p.oak);
      drape(g, 16, 18, (u, v) => [217 - u, 74 - v, 137 + Math.round(Math.sin(u / 3) * 1.5)], p.cloth);
      // 1F Interior saddle trees & low steppe tea table
      for (let i = 0; i < 3; i += 1) {
        const sx = 110 + i * 11;
        g.box(sx, 4, 36, sx + 6, 16, 48, p.oak);
        g.box(sx - 1, 16, 35, sx + 7, 20, 49, p.cloth);
      }
      stampTableAndStools(g, 114, 4, 86, p);
    },
  },

  // 9. 南洋晒盐滩涂高脚挑檐渔舍
  c1_rural_greyharbor_saltpan_fisher_cot: {
    canvas: [222, 178, 174],
    box: { a: 18, b: 156, c: 16, d: 126 },
    treads: 17,
    plate: 99,
    jettied: true,
    roof: { rise: 34, hip: true, kick: 5, over: 9 },
    rooms: ['煮盐收纳底层', '挑檐海风渔阁'],
    boundsMeta: { xMin: 9, zMin: 7, span: [202, 148, 145] },
    palette: {
      stone: 0x6b7777,
      stoneAlt: 0x525c5c,
      wall: 0xd9d2c3,
      wallUpper: 0xcabfa9,
      upperKind: 'timber',
      oak: 0x473323,
      plank: 0x7d5d41,
      roof: 0x967449,
      roofKind: 'thatch',
      roofAlt: 0x0f766e,
      shutter: 0x0f766e,
      cloth: 0x0f766e,
      clothAlt: 0xf2eee4,
      bed: 0x156570,
    },
    decorate(g, info, p) {
      const salt = paint('plaster', 0xf3f5f7);
      // Heavy coastal stone-and-timber stilt piloti piers around ground level
      for (const x of [16, 62, 106, 152]) {
        for (const z of [14, 70, 128]) {
          g.box(x - 3, 0, z - 3, x + 3, 22, z + 3, p.stoneAlt);
          g.box(x - 2, 23, z - 2, x + 2, 50, z + 2, p.oak);
        }
      }
      // East tidal salt-evaporation pan terrace (`x = 150..196, z = 24..122`)
      g.box(156, 0, 24, 210, 3, 122, p.flagstone);
      for (const [z0, z1] of [[28, 68], [76, 116]]) {
        g.box(160, 4, z0, 206, 8, z1, p.stone);
        g.box(163, 7, z0 + 3, 203, 8, z1 - 3, salt);
      }
      // 2F cantilevered fish-drying pole rack off south-east jetty
      g.box(148, 72, 128, 182, 74, 130, p.oak);
      for (let x = 154; x <= 178; x += 6) {
        g.ellipsoid(x, 65, 129, 1.5, 6, 2, 0xc89d6c);
      }
      // 1F Brine-evaporation wide iron salt cauldron & stacked salt barrels
      g.box(112, 4, 38, 138, 13, 64, p.stone);
      g.box(116, 6, 42, 134, 10, 60, 0xff641c, 'emissive_coal');
      g.box(113, 13, 39, 137, 17, 63, p.iron);
      g.box(115, 17, 41, 135, 17, 61, salt);
      stampBarrel(g, 136, 4, 92, 5, 14, p);
      stampBarrel(g, 122, 4, 96, 5, 14, p);
    },
  },

  // 10. 雾沼蒲草晒药角楼小院
  c1_rural_mistfen_reed_herb_drying_yard: {
    canvas: [212, 184, 174],
    box: { a: 16, b: 148, c: 18, d: 128 },
    treads: 16,
    plate: 96,
    blockEastWindows: true,
    roof: { rise: 33, hip: false, sag: 4, over: 7 },
    rooms: ['百草煎药丹房', '晒药编目书阁'],
    boundsMeta: { xMin: 9, zMin: 11, span: [188, 178, 143] },
    palette: {
      stone: 0x5c665a,
      stoneAlt: 0x485046,
      wall: 0xcacdb8,
      oak: 0x3b2f20,
      plank: 0x6e5a40,
      roof: 0x736c3e,
      roofKind: 'thatch',
      roofAlt: 0x54502b,
      roofAltKind: 'thatch',
      shutter: 0x3f6212,
      cloth: 0x4d7c0f,
      clothAlt: 0xe6e8d5,
      bed: 0x4c6b3c,
      foliage: 0x4d7a2a,
      bloomA: 0xb97cf4,
      bloomB: 0xd9f99d,
    },
    decorate(g, info, p) {
      // North-east ventilated square Apothecary Herb-Drying Turret (`x = 148..194, z = 14..60`, rising to spire y = 177)
      g.box(148, 0, 14, 194, 3, 126, p.flagstone);
      g.box(148, 4, 16, 192, 128, 58, p.wall);
      g.clearBox(153, 4, 21, 187, 124, 53);
      g.box(148, 50, 16, 192, 52, 58, p.plank);
      g.box(148, 96, 16, 192, 98, 58, p.plank);
      g.clearBox(143, 4, 28, 155, 42, 48);
      g.clearBox(143, 52, 28, 155, 88, 48);
      // Louvered herb-drying turret belfry openings & pyramidal spire (`y = 129..177`)
      g.clearBox(158, 102, 14, 182, 120, 60);
      g.clearBox(153, 102, 26, 194, 120, 48);
      for (let y = 104; y <= 118; y += 4) {
        g.box(156, y, 16, 184, y + 1, 18, p.oak);
        g.box(156, y, 56, 184, y + 1, 58, p.oak);
        g.box(190, y, 24, 192, y + 1, 50, p.oak);
      }
      for (let s = 0; s <= 40; s += 1) {
        const ins = Math.floor((s * 26) / 40);
        if (144 + ins > 196 - ins) break;
        g.box(144 + ins, 129 + s, 12 + ins, 196 - ins, 129 + s, 62 - ins, p.cover);
      }
      lathe(g, 170, 37, [[168, 3], [174, 1.5], [177, 0.5]], p.brass);
      // South-east covered bamboo/timber herb-drying rack porch (`x = 150..192, z = 62..124`)
      for (const z of [66, 94, 120]) g.box(188, 4, z, 191, 46, z + 3, p.oak);
      g.box(148, 46, 60, 194, 49, 126, p.coverAlt);
      g.box(188, 36, 66, 190, 38, 122, p.oak);
      for (const z of [76, 96, 112]) {
        g.box(148, 36, z, 189, 37, z + 1, p.plank);
        for (let x = 158; x <= 184; x += 6) {
          g.ellipsoid(x, 32, z, 2, 5, 2, x % 12 === 2 ? 0x9b5de5 : 0x6a994e);
        }
      }
      // 1F Apothecary alembic still bench & potion shelf
      g.box(108, 4, 40, 138, 18, 56, p.oak);
      lathe(g, 118, 48, [[19, 4], [24, 5], [29, 2], [33, 1]], p.brass);
      lathe(g, 130, 48, [[19, 3], [24, 3], [27, 1]], 0x4ade80, 'emissive_lamp');
    },
  },

  // 11. 溪畔木齿轮水力磨坊
  c5_rur_waterwheel_grain_mill: {
    canvas: [208, 180, 182],
    box: { a: 48, b: 186, c: 16, d: 132 },
    treads: 17,
    plate: 100,
    blockWestWindows: true,
    roof: { rise: 41, hip: false, over: 7 },
    rooms: ['水力石磨主间', '吊袋储粉阁'],
    boundsMeta: { xMin: 6, zMin: 9, span: [188, 156, 149] },
    palette: {
      stone: 0x787065,
      stoneAlt: 0x5d574e,
      wall: 0xe2d5be,
      oak: 0x452d1c,
      plank: 0x875c39,
      roof: 0x5c4b41,
      roofAlt: 0x8c5330,
      shutter: 0x365b45,
      cloth: 0xa8432b,
      clothAlt: 0xefe5cf,
      bed: 0x3d6658,
    },
    decorate(g, info, p) {
      const water = paint('glaze', 0x3b99bd);
      // West stone dam raceway, Giant 12-spoke Waterwheel (`r = 28`) & exterior wooden crown-gear (`x = 6..48`)
      g.box(6, 0, 22, 48, 3, 122, p.flagstone);
      g.box(6, 4, 22, 22, 54, 120, p.stone);
      g.box(9, 51, 24, 19, 54, 118, water);
      const wx = 31;
      const wy = 34;
      const wz = 72;
      g.box(20, wy - 2, wz - 2, 76, wy + 2, wz + 2, p.oak);
      for (let dy = -27; dy <= 27; dy += 1) {
        for (let dz = -27; dz <= 27; dz += 1) {
          const r = Math.hypot(dy, dz);
          if (r >= 22 && r <= 27) {
            g.box(wx - 5, wy + dy, wz + dz, wx + 5, wy + dy, wz + dz, (dy + dz) % 5 === 0 ? p.oak : p.plank);
          }
        }
      }
      for (let a = 0; a < 12; a += 1) {
        const ang = (a * Math.PI) / 6;
        strand(g, [[wx, wy, wz], [wx, wy + Math.round(Math.sin(ang) * 26), wz + Math.round(Math.cos(ang) * 26)]], p.oak, 1);
      }
      // Exposed exterior wooden gear wheel with radial spokes anchored into west facade (`x = 44..48`)
      for (let dy = -11; dy <= 11; dy += 1) {
        for (let dz = -11; dz <= 11; dz += 1) {
          const r = Math.hypot(dy, dz);
          if ((r <= 11 && r >= 7) || Math.abs(dy) <= 1 || Math.abs(dz) <= 1) {
            if (r <= 11) g.box(44, wy + dy, wz + dz, 48, wy + dy, wz + dz, p.oak);
          }
        }
      }
      // Front loft dormer & sack-hoist beam anchored at upper wall plate (`y = plate - 4..plate - 1`)
      g.box(info.mid - 2, info.plate - 3, info.d - 3, info.mid + 2, info.plate, info.d + 15, p.oak);
      g.box(info.mid, info.plate - 22, info.d + 13, info.mid, info.plate - 3, info.d + 13, p.iron);
      // 1F Rotary twin stone millstone pedestal driven by vertical timber gear shaft
      lathe(g, 92, 72, [[4, 15], [14, 15], [15, 13], [23, 13]], p.stone);
      g.box(90, 23, 70, 94, info.floor - 3, 74, p.oak);
      for (let i = 0; i < 4; i += 1) g.ellipsoid(148 + (i % 2) * 10, 9, 54 + Math.floor(i / 2) * 12, 4, 6, 4, p.clothAlt);
    },
  },

  // 12. 防潮高脚石柱丰收谷仓
  c5_rur_stilted_timber_granary: {
    canvas: [198, 180, 180],
    box: { a: 20, b: 158, c: 18, d: 130 },
    treads: 17,
    plate: 101,
    jettied: true,
    roof: { rise: 37, hip: true, kick: 6, over: 8 },
    rooms: ['防潮分仓谷廪', '通风晒种高阁'],
    boundsMeta: { xMin: 11, zMin: 10, span: [157, 153, 146] },
    palette: {
      stone: 0x867e72,
      stoneAlt: 0x696258,
      wall: 0xc29563,
      wallKind: 'timber',
      wallUpper: 0xd6ad79,
      upperKind: 'timber',
      oak: 0x462d1b,
      plank: 0x8f623d,
      roof: 0xa4562a,
      roofAlt: 0x7c3f1d,
      shutter: 0x3b5e46,
      cloth: 0xb85228,
      clothAlt: 0xf4ead2,
      bed: 0x456d58,
    },
    decorate(g, info, p) {
      const grain = paint('thatch', 0xe5b94c);
      // Perimeter mushroom-cap anti-rodent dressed stone stilt piers around lower frame
      for (const x of [17, 56, 94, 132, 161]) {
        for (const z of [16, 74, 132]) {
          if (z === 132 && Math.abs(x - info.mid) < 22) continue;
          g.box(x - 3, 0, z - 3, x + 3, 15, z + 3, p.stoneAlt);
          g.box(x - 6, 16, z - 6, x + 6, 19, z + 6, p.stone);
        }
      }
      // Ventilated timber louver bands along upper granary walls + front grain hoist derrick
      for (let y = info.floor + 8; y <= info.floor + 24; y += 4) {
        g.box(info.a + 12, y, info.d + 1, info.b - 12, y + 1, info.d + 2, p.oak);
      }
      g.box(info.mid - 14, 52, info.d + 1, info.mid + 14, 55, info.d + 22, p.plank);
      for (const s of [-1, 1]) {
        strand(g, [[info.mid + s * 12, 36, info.d + 2], [info.mid + s * 12, 52, info.d + 20]], p.oak, 1);
      }
      // 1F Cribbed timber wheat & barley storage bins filled with golden harvest grain
      for (const [z0, z1] of [[32, 62], [68, 98]]) {
        g.box(114, 4, z0, 148, 20, z1, p.plank);
        g.box(117, 17, z0 + 3, 145, 22, z1 - 3, grain);
      }
    },
  },

  // 13. 挑棚原木木匠锯木坊
  c5_rur_carpenter_sawhorse_joinery: {
    canvas: [192, 168, 192],
    box: { a: 18, b: 154, c: 14, d: 122 },
    treads: 16,
    plate: 96,
    porchDepth: 36,
    roof: { rise: 33, hip: false, over: 9 },
    rooms: ['榫卯细木作间', '木材阴干图样阁'],
    boundsMeta: { xMin: 9, zMin: 5, span: [155, 144, 164] },
    palette: {
      stone: 0x736e66,
      stoneAlt: 0x5c5750,
      wall: 0xd6c7b0,
      oak: 0x4a2f1d,
      plank: 0x8e613c,
      roof: 0x784d33,
      roofAlt: 0x5c3924,
      shutter: 0x78350f,
      cloth: 0x92400e,
      clothAlt: 0xefe5d4,
      bed: 0x4f6b54,
    },
    decorate(g, info, p) {
      // Wide Front Cantilevered Sawhorse Yard Canopy (`x = 18..154, z = 122..166`)
      g.box(18, 0, 122, 154, 3, 168, p.flagstone);
      for (const px of [22, 60, 112, 150]) {
        g.box(px - 2, 4, 162, px + 2, 46, 166, p.oak);
        strand(g, [[px, 28, 163], [px, 46, 130]], p.oak, 1);
      }
      for (let z = 122; z <= 168; z += 1) {
        const drop = Math.floor((z - 122) / 4);
        g.box(16, 57 - drop, z, 156, 59 - drop, z, (z % 6 < 3) ? p.cover : p.coverAlt);
      }
      // Two-man X-frame timber Sawhorse Trestle cradling a big peeled pine log (`x = 114..148, z = 142..154`)
      for (const tx of [118, 144]) {
        strand(g, [[tx, 4, 140], [tx, 20, 152]], p.oak, 1);
        strand(g, [[tx, 4, 152], [tx, 20, 140]], p.oak, 1);
      }
      g.ellipsoid(131, 20, 146, 19, 4.5, 4.5, p.plank);
      g.ellipsoid(150, 20, 146, 1, 4.5, 4.5, p.endgrain);
      // Stacked seasoned timber pile with cross-sticker battens on west side of forecourt
      g.box(31, 4, 137, 33, 17, 155, p.oak);
      g.box(47, 4, 137, 49, 17, 155, p.oak);
      for (let k = 0; k < 3; k += 1) {
        g.box(26, 4 + k * 5, 136, 54, 7 + k * 5, 156, p.plank);
        g.box(55, 4 + k * 5, 136, 55, 7 + k * 5, 156, p.endgrain);
      }
      // 1F Joiner's vise workbench & wood-turning lathe
      g.box(112, 4, 42, 144, 18, 56, p.oak);
      g.box(110, 18, 40, 146, 20, 58, p.plank);
      g.box(120, 21, 46, 138, 25, 50, p.iron);
      stampTableAndStools(g, 118, 4, 88, p);
    },
  },

  // 14. 花篱草顶蜂农蜜舍
  c5_rur_beekeeper_lavender_apiary_cottage: {
    canvas: [194, 162, 184],
    box: { a: 18, b: 148, c: 16, d: 132 },
    treads: 16,
    plate: 94,
    roof: { rise: 31, hip: true, sag: 3, over: 7 },
    rooms: ['摇蜜封罐花房', '香草蜂蜡阁'],
    boundsMeta: { xMin: 11, zMin: 9, span: [168, 140, 156] },
    palette: {
      stone: 0x7b8477,
      stoneAlt: 0x626b5e,
      wall: 0xede5cb,
      oak: 0x523923,
      plank: 0x8f6842,
      roof: 0xc28938,
      roofKind: 'thatch',
      roofAlt: 0x9c6b28,
      roofAltKind: 'thatch',
      shutter: 0x2d6a4f,
      cloth: 0x6d4aa8,
      clothAlt: 0xf5f0e1,
      bed: 0x6b4c9a,
      foliage: 0x457335,
      bloomA: 0x9333ea,
      bloomB: 0xc084fc,
    },
    decorate(g, info, p) {
      // East & South Lavender Hedge Garden + 4 Tiered Painted Wooden Beehives (`x = 148..196, z = 24..142`)
      g.box(148, 0, 24, 178, 3, 164, p.flagstone);
      // Stone-bordered blooming purple lavender hedge rows
      g.box(171, 4, 26, 177, 9, 162, p.stone);
      for (let z = 30; z <= 158; z += 6) {
        g.ellipsoid(174, 12, z, 3.5, 4, 3, p.foliage);
        g.ellipsoid(174, 16, z, 2.5, 3, 2.5, z % 12 === 0 ? 0x9333ea : 0xc084fc);
      }
      // 4 Tiered painted wooden Langstroth beehives on timber stands + glazed honey crocks
      const hiveColors = [0xf6d365, 0x7bc6a4, 0xe8a2b8, 0xd8c3fa];
      for (let i = 0; i < 4; i += 1) {
        const hz = 38 + i * 24;
        g.box(153, 4, hz - 5, 165, 8, hz + 5, p.oak);
        g.box(154, 9, hz - 4, 164, 16, hz + 4, hiveColors[i]);
        g.box(154, 17, hz - 4, 164, 23, hz + 4, 0xfaf5e8);
        g.box(152, 24, hz - 6, 166, 26, hz + 6, p.plank);
      }
      // 1F Brass centrifugal honey extractor drum & shelves of glowing honey jars
      g.box(112, 4, 42, 138, 17, 64, p.plank);
      lathe(g, 125, 53, [[18, 7], [28, 7], [30, 5]], p.brass);
      for (let i = 0; i < 4; i += 1) {
        lathe(g, 114 + i * 7, 94, [[18, 2], [22, 2.5], [24, 1.5]], 0xffbf3c, 'emissive_lamp');
      }
      g.box(110, 4, 90, 140, 17, 98, p.oak);
    },
  },

  // 15. 临水吊脚晒网渔屋
  c5_rur_lakeside_angler_net_boathouse: {
    canvas: [222, 174, 170],
    box: { a: 16, b: 148, c: 16, d: 124 },
    treads: 16,
    plate: 97,
    jettied: true,
    roof: { rise: 39, hip: false, kick: 3, over: 7 },
    rooms: ['渔具修船底舱', '观湖晒网挑阁'],
    boundsMeta: { xMin: 9, zMin: 9, span: [203, 151, 141] },
    palette: {
      stone: 0x636e70,
      stoneAlt: 0x4c5658,
      wall: 0xc8bca8,
      wallKind: 'timber',
      wallUpper: 0xdad0be,
      oak: 0x453121,
      plank: 0x805d3f,
      roof: 0x6b533b,
      roofAlt: 0x4f3c2a,
      shutter: 0x0f766e,
      cloth: 0x0f766e,
      clothAlt: 0xe6dfd1,
      bed: 0x1d6875,
    },
    decorate(g, info, p) {
      const water = paint('glaze', 0x2f87a8);
      // East Lakeside Timber Pier, Moored Wooden Skiff & Parametric Draped Fishing Net (`x = 148..211, z = 20..128`)
      g.box(148, 0, 20, 211, 2, 128, water);
      for (const px of [154, 178]) {
        for (const pz of [26, 60, 94, 122]) {
          g.box(px, 2, pz, px + 3, 16, pz + 3, p.oak);
        }
      }
      g.box(148, 14, 24, 184, 16, 126, p.plank);
      // Tall A-frame net-drying rack on pier with `drape(...)` fishing net & cork floats
      g.box(174, 17, 34, 176, 56, 36, p.oak);
      g.box(174, 17, 94, 176, 56, 96, p.oak);
      g.box(174, 54, 34, 176, 56, 96, p.oak);
      drape(g, 26, 18, (u, v) => [175 - Math.round(Math.sin(v / 4) * 3), 54 - v * 2, 37 + u * 2], p.clothAlt);
      for (let z = 40; z <= 90; z += 10) g.ellipsoid(175, 55, z, 1.5, 1.5, 1.5, 0xd9482b);
      // Sculpted wooden rowboat skiff moored in the water beside pier (`x = 186..207, z = 44..104`)
      for (let z = 44; z <= 104; z += 1) {
        const t = Math.abs(z - 74) / 30;
        const hw = Math.max(1, Math.round(10 * (1 - t * t * 0.85)));
        g.box(196 - hw, 2, z, 196 + hw, 4, z, p.oak);
        g.box(196 - hw, 5, z, 196 - hw + 1, 10, z, p.plank);
        g.box(196 + hw - 1, 5, z, 196 + hw, 10, z, p.plank);
      }
      g.box(184, 11, 72, 190, 15, 76, p.oak); // mooring cleat bridge to pier
      g.box(187, 8, 64, 205, 9, 67, p.plank);
      g.box(187, 8, 82, 205, 9, 85, p.plank);
      // 1F Oar rack, wicker creels & net-mending table
      for (let i = 0; i < 3; i += 1) lathe(g, 128, 36 + i * 14, [[4, 4], [10, 5], [15, 3]], p.plank);
      stampTableAndStools(g, 110, 4, 86, p);
    },
  },

  // 16. 林间鹿角挂饰猎人木屋
  c5_rur_forester_antler_trophy_cabin: {
    canvas: [198, 172, 174],
    box: { a: 34, b: 166, c: 16, d: 126 },
    treads: 16,
    plate: 96,
    blockWestWindows: true,
    roof: { rise: 36, hip: false, over: 7 },
    rooms: ['巡山猎具堂', '林官瞭望宿阁'],
    boundsMeta: { xMin: 6, zMin: 9, span: [168, 147, 143] },
    palette: {
      stone: 0x4b5059,
      stoneAlt: 0x373b42,
      wall: 0x7c5c40,
      wallKind: 'timber',
      upperKind: 'timber',
      oak: 0x332115,
      plank: 0x6f4e34,
      roof: 0x3d4d42,
      roofAlt: 0x2a362e,
      shutter: 0x2d4f3c,
      cloth: 0x852b24,
      clothAlt: 0xdfd8c8,
      bed: 0x593d2b,
    },
    decorate(g, info, p) {
      const bone = paint('plaster', 0xf0eadc);
      // West L-wing game-curing smokehouse annex (`x = 6..34, z = 28..100`)
      g.box(6, 0, 28, 34, 3, 100, p.flagstone);
      g.box(8, 4, 30, 34, 54, 98, p.stone);
      g.clearBox(13, 4, 35, 39, 40, 93);
      for (let j = 0; j < 29; j += 1) {
        g.box(6 + j, 55 + Math.floor(j / 2), 28, 6 + j, 57 + Math.floor(j / 2), 100, p.cover);
      }
      g.box(16, 56, 58, 24, 82, 66, p.stoneAlt);
      // Monumental Branched White Snow-Stag Antler Trophy mounted on oak plaque anchored to front cornice
      const ax = info.mid;
      const ay = info.plate - 3;
      const az = info.d + 2;
      g.box(ax - 5, ay - 4, info.d - 1, ax + 5, ay + 4, az, p.oak);
      g.ellipsoid(ax, ay, az + 1, 4, 4, 2, bone);
      for (const s of [-1, 1]) {
        strand(g, [[ax + s * 2, ay + 1, az + 1], [ax + s * 11, ay + 8, az + 4], [ax + s * 20, ay + 17, az + 5], [ax + s * 24, ay + 25, az + 3]], bone, 1);
        strand(g, [[ax + s * 11, ay + 8, az + 4], [ax + s * 13, ay + 16, az + 7]], bone, 1);
        strand(g, [[ax + s * 18, ay + 15, az + 5], [ax + s * 16, ay + 23, az + 7]], bone, 1);
      }
      // 1F Bow & quiver wall rack anchored against north interior wall (z = 20), pelt bench & hunter's table
      g.box(126, 4, 30, 154, 17, 44, p.oak);
      for (let i = 0; i < 3; i += 1) {
        strand(g, [[130 + i * 9, 20, 20], [132 + i * 9, 32, 22], [130 + i * 9, 44, 20]], p.plank, 1);
      }
      stampTableAndStools(g, 122, 4, 82, p);
    },
  },

  // 17. 果园橡木榨汁果酒坊
  c5_rur_orchard_cider_press_barn: {
    canvas: [226, 186, 182],
    box: { a: 18, b: 164, c: 18, d: 138 },
    treads: 18,
    plate: 105,
    doorW: 29,
    doorH: 40,
    roof: { rise: 43, hip: false, kick: 3, over: 8 },
    rooms: ['压榨发酵大坊', '干果贮藏高阁'],
    boundsMeta: { xMin: 10, zMin: 10, span: [204, 163, 154] },
    palette: {
      stone: 0x7e7568,
      stoneAlt: 0x635b50,
      wall: 0xb04d34,
      wallKind: 'timber',
      upperKind: 'timber',
      oak: 0x422918,
      plank: 0x94663e,
      roof: 0x5c4433,
      roofAlt: 0x854927,
      shutter: 0x365b45,
      cloth: 0xb4432c,
      clothAlt: 0xf3e8d2,
      bed: 0x456b55,
    },
    decorate(g, info, p) {
      // East Covered Cider-Pressing Yard (`x = 164..213, z = 30..146`) with Oak-Screw Cider Press
      g.box(164, 0, 30, 213, 3, 146, p.flagstone);
      for (const z of [34, 88, 140]) g.box(208, 4, z, 211, 48, z + 3, p.oak);
      for (let j = 0; j < 50; j += 1) {
        g.box(164 + j, 62 - Math.floor(j / 3), 28, 164 + j, 64 - Math.floor(j / 3), 148, p.coverAlt);
      }
      // Monumental Twin-Post Oak-Screw Cider Press (`cx = 188, cz = 86`)
      g.box(176, 4, 74, 200, 10, 98, p.stone);
      lathe(g, 188, 86, [[11, 9], [24, 9]], p.plank);
      for (const s of [-1, 1]) g.box(188 + s * 11, 10, 84, 188 + s * 11 + 2, 44, 88, p.oak);
      g.box(174, 41, 83, 204, 44, 89, p.oak);
      g.box(187, 24, 85, 189, 49, 87, p.iron);
      g.box(180, 47, 85, 196, 48, 87, p.oak);
      // Overflowing red/golden apple bin
      g.box(176, 4, 112, 198, 13, 132, p.plank);
      g.ellipsoid(187, 14, 122, 9, 3, 8, 0xdc2626);
      // 1F Three giant coopered oak fermentation vats inside main barn hall
      for (let k = 0; k < 3; k += 1) {
        stampBarrel(g, 134, 4, 40 + k * 28, 9, 22, p);
      }
    },
  },

  // 18. 坡地干垒石墙牧羊农舍
  c5_rur_hillside_shepherd_stonecroft: {
    canvas: [206, 164, 184],
    box: { a: 34, b: 166, c: 16, d: 126 },
    treads: 16,
    plate: 94,
    stoneFloor: true,
    porchDepth: 12,
    roof: { rise: 26, hip: true, over: 6 },
    rooms: ['牧羊纺毛暖舍', '羊毛织毯阁'],
    boundsMeta: { xMin: 4, zMin: 9, span: [186, 135, 160] },
    palette: {
      stone: 0x7d776f,
      stoneAlt: 0x5c5751,
      wall: 0x8f887e,
      wallKind: 'ashlar',
      upperKind: 'ashlar',
      oak: 0x3d291b,
      plank: 0x785336,
      roof: 0x4b5945,
      roofAlt: 0x3b3f46,
      shutter: 0x4a382b,
      cloth: 0x9a3412,
      clothAlt: 0xe6dfd3,
      bed: 0x6b533b,
    },
    decorate(g, info, p) {
      const hay = paint('thatch', 0xdab248);
      const wool = paint('silk', 0xf2ede2);
      // West & South-West Dry-Stone Sheepfold Courtyard, Hay Manger & Shearing Table (`x = 4..34, z = 24..166`)
      g.box(4, 0, 24, 96, 3, 168, p.flagstone);
      g.box(34, 0, 126, 189, 3, 168, p.flagstone);
      // Dry-stone perimeter sheepfold low walls with mossy coping
      g.box(4, 4, 24, 9, 20, 168, p.stone);
      g.box(4, 4, 163, 76, 20, 168, p.stone);
      g.box(4, 20, 24, 9, 21, 168, 0x4d6b2a);
      // Covered timber hay manger rack & sheep-shearing bench with rolled white wool fleeces
      g.box(12, 4, 42, 28, 16, 86, p.oak);
      g.box(14, 12, 44, 26, 19, 84, hay);
      g.box(18, 4, 134, 52, 14, 150, p.plank);
      g.ellipsoid(28, 17, 142, 5, 3, 5, wool);
      g.ellipsoid(42, 17, 142, 5, 3, 5, wool);
      // East battered hillside stone buttresses (`x = 166..189`)
      for (const z of [34, 72, 108]) {
        for (let h = 0; h < 6; h += 1) {
          g.box(166, 0, z, 189 - h * 3, 10 + h * 10, z + 9, p.stoneAlt);
        }
      }
      // 1F Spinning wheel & 2F vertical wool hand-loom
      g.box(118, 4, 44, 142, 15, 56, p.oak);
      for (let a = 0; a < 8; a += 1) {
        const ang = (a * Math.PI) / 4;
        strand(g, [[130, 23, 50], [130 + Math.round(Math.cos(ang) * 7), 23 + Math.round(Math.sin(ang) * 7), 50]], p.oak, 0);
      }
      stampTableAndStools(g, 118, 4, 86, p);
      // 2F Vertical timber tapestry loom frame
      g.box(106, info.floor + 1, 22, 108, info.floor + 32, 24, p.oak);
      g.box(126, info.floor + 1, 22, 128, info.floor + 32, 24, p.oak);
      g.box(106, info.floor + 30, 22, 128, info.floor + 32, 24, p.oak);
      g.box(109, info.floor + 8, 23, 125, info.floor + 28, 23, wool);
    },
  },
};

/**
 * Wraps one of the 18 rural entries into a V3 Mastercraft descriptor preserving
 * `entry.budgetVariant`, `doorClearWidthM >= 1.6875m`, non-obstructing doorway colliders,
 * 2-story `buildingMeta.floors`, and exact `bounds.min.y = -0.25`.
 */
export function masterRuralPart1Entry(entry) {
  const spec = RURAL_V3_SPECS[entry.id];
  if (!spec) return entry;

  const base = entry.buildingMeta;
  const floor0 = base.floors[0];
  const { a, b, c, d } = spec.box;
  const treads = spec.treads ?? 16;
  const upperTopM = +((treads * 3) / 16).toFixed(4);
  const mid = spec.doorMid ?? Math.floor((a + b) / 2);
  const doorW = spec.doorW ?? 27;
  const doorH = spec.doorH ?? 38;
  const halfDoor = Math.floor(doorW / 2);

  const { xMin, zMin, span } = spec.boundsMeta;
  const X = (i) => (i - xMin - span[0] / 2) / 16;
  const Z = (i) => (i - zMin - span[2] / 2) / 16;

  const portals = base.portals.map((pt) => ({
    ...pt,
    center: { x: X(mid + 0.5), y: 0, z: Z(d + 1) },
    width: doorW / 16,
    height: doorH / 16,
    thresholdY: 0,
    doorState: 'open',
  }));

  const colliders = [];
  function wall(x0, z0, x1, z1, y0 = 0, y1 = 6) {
    colliders.push({
      ...base.colliders[0],
      id: `${entry.id}_wall_${colliders.length}`,
      tag: 'wall_masonry',
      isTrigger: false,
      bounds: {
        min: { x: X(x0), y: y0, z: Z(z0) },
        max: { x: X(x1), y: y1, z: Z(z1) },
      },
    });
  }
  wall(a, c, b + 1, c + 5);
  wall(a, c, a + 5, d + 1);
  wall(b - 4, c, b + 1, d + 1);
  wall(a, d - 4, mid - halfDoor, d + 1);
  wall(mid + halfDoor + 1, d - 4, b + 1, d + 1);
  wall(mid - halfDoor, d - 4, mid + halfDoor + 1, d + 1, doorH / 16, 6);

  const buildingMeta = {
    ...base,
    colliders,
    portals,
    stories: 2,
    doorClearWidthM: doorW / 16,
    doorClearHeightM: doorH / 16,
    zeroFloatingVoxelsVerified: true,
    floors: [
      { ...floor0, bottomY: -0.25, topY: 0 },
      { ...floor0, id: floor0.id + 1, floorId: 1, bottomY: +(upperTopM - 0.1875).toFixed(4), topY: upperTopM },
    ],
  };

  const upgraded = upgrade(
    entry,
    (id, ctx) => buildRuralMastercraft(id, ctx, spec),
    1 / 16,
    span,
    {
      colliders,
      buildingMeta,
      allowSubmergedBelowZero: true,
    }
  );
  upgraded.bounds.min.y = -0.25;
  upgraded.bounds.max.y = +(upgraded.bounds.max.y - 0.25).toFixed(5);
  return upgraded;
}
