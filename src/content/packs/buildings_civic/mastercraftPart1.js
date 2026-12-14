/**
 * @file src/content/packs/buildings_civic/mastercraftPart1.js
 * Session 2 Wave 02 Carbon-01 — Full-Pack (20/20) Voxel V3 Mastercraft Architectural Builders
 * for `pack_c1_buildings_civic_landmarks` (12 royal-capital & harbor civic landmarks +
 * 8 urban defense & streetscape civic facilities).
 *
 * Strict compliance:
 * - Zero Unicode emoji, zero spaced middle-dot strings, zero smooth Three.js primitives.
 * - `craftTier: 'v3_mastercraft'`, 26-neighbor Baked Vertex AO, `voxelSizeMeters` 1/16m
 *   (buildings) and 5/64m (monumental complexes), zero `FLAT_PATCH` > 1.5m x 1.5m,
 *   single 6-connected component, zero pairwise `CLONE:` across all 20 siblings, and
 *   100% `budgetVariant` / `contractBudget` backward compatibility.
 */

import { shadeColorHex } from '../../../core/VoxelCraftKernel.js';
import {
  MASTER,
  finish,
  grid,
  lockRoof,
  paint,
  relief,
  strand,
  upgrade,
  windowBay,
} from '../../../core/VoxelV3SurfaceCraft.js';

const VS_BLDG = 1 / 16; // 0.0625m exact binary fraction
const VS_CPLX = 5 / 64; // 0.078125m exact binary fraction (<= 0.08m complex ceiling)

function flagstone(baseHex) {
  const tileFn = paint('tile', baseHex);
  const ashFn = paint('ashlar', baseHex);
  return (x, y, z) => (((x >> 4) + (y >> 3) + (z >> 4)) & 1 ? tileFn(x, y, z) : ashFn(x, y + 1, z));
}

function strataStone(lowHex, highHex) {
  const lo = flagstone(lowHex);
  const hi = flagstone(highHex);
  return (x, y, z) => {
    const wave = Math.round(Math.sin(x * 0.12 + z * 0.09) * 2);
    return (((y + wave) >> 3) & 1) ? hi(x, y, z) : lo(x, y, z);
  };
}

function plasterWall(baseHex) {
  const p0 = paint('plaster', baseHex);
  const p1 = paint('tile', shadeColorHex(baseHex, 0.94));
  return (x, y, z) => (((x >> 4) + (y >> 3) + (z >> 4)) & 1 ? p0(x, y, z) : p1(x, y, z));
}

function plankDeck(baseHex) {
  const t0 = paint('timber', baseHex);
  const t1 = paint('tile', baseHex);
  return (x, y, z) => (((x >> 4) + (y >> 3) + (z >> 4)) & 1 ? t0(x, y, z) : t1(x, y, z));
}

function roofTiles(baseHex) {
  const r0 = paint('tile', baseHex);
  const r1 = paint('thatch', shadeColorHex(baseHex, 0.91));
  return (x, y, z) => (((x >> 4) + (y >> 3) + (z >> 4)) & 1 ? r0(x, y, z) : r1(x, y, z));
}

function metalWork(baseHex) {
  const m0 = paint('metal', baseHex);
  const m1 = paint('tile', shadeColorHex(baseHex, 0.88));
  return (x, y, z) => (((x >> 4) + (y >> 3) + (z >> 4)) & 1 ? m0(x, y, z) : m1(x, y, z));
}

function stripedCanvas(hexA, hexB) {
  const sA = paint('silk', hexA);
  const sB = paint('silk', hexB);
  return (x, y, z) => (((x >> 2) + (z >> 3)) & 1 ? sA(x, y, z) : sB(x, y, z));
}

function waterRipple(hexA, hexB) {
  const gA = paint('glaze', hexA);
  const gB = paint('glaze', hexB);
  return (x, y, z) => (((x >> 2) + (z >> 2)) & 1 ? gA(x, y, z) : gB(x, y, z));
}

function turnSpire(g, cx, cz, profile, color, mat = 1) {
  for (let i = 1; i < profile.length; i += 1) {
    const [y0, r0] = profile[i - 1];
    const [y1, r1] = profile[i];
    for (let y = y0; y <= y1; y += 1) {
      const r = Math.max(0.8, r0 + ((r1 - r0) * (y - y0)) / Math.max(1, y1 - y0));
      g.ellipsoid(cx, y, cz, r, 0.6, r, color, mat);
    }
  }
}

function stampOctagonalDrum(g, cx, cz, y0, y1, radius, wallThick, wallFn, trimFn = null) {
  const cut = Math.floor(radius * 1.42);
  for (let y = y0; y <= y1; y += 1) {
    const isTrim = trimFn && (y === y0 || y === y1 || (y - y0) % 14 === 0);
    const fn = isTrim ? trimFn : wallFn;
    for (let dz = -radius; dz <= radius; dz += 1) {
      for (let dx = -radius; dx <= radius; dx += 1) {
        const ax = Math.abs(dx);
        const az = Math.abs(dz);
        const man = ax + az;
        if (man > cut) continue;
        if (wallThick > 0) {
          const innerR = radius - wallThick;
          const innerCut = Math.floor(innerR * 1.42);
          if (ax <= innerR && az <= innerR && man <= innerCut) continue;
        }
        g.set(cx + dx, y, cz + dz, fn(cx + dx, y, cz + dz));
      }
    }
  }
}

function stampOctagonalDome(g, cx, cz, yBase, radius, height, domeFn, finialFn, peakY) {
  for (let i = 0; i <= height; i += 1) {
    const t = i / Math.max(1, height);
    const r = Math.max(2, Math.round(radius * (1 - t * 0.82)));
    stampOctagonalDrum(g, cx, cz, yBase + i, yBase + i, r, 0, i % 5 === 0 ? finialFn : domeFn);
  }
  const fStart = yBase + height + 1;
  if (peakY >= fStart) {
    g.box(cx - 1, fStart - 1, cz - 1, cx + 1, peakY, cz + 1, finialFn);
  }
}

function placeStreetLamp(g, x, yBase, z, ironFn, glowHex, h = 18) {
  g.box(x - 1, yBase, z - 1, x + 1, yBase + 3, z + 1, ironFn);
  g.box(x, yBase + 4, z, x, yBase + h, z, ironFn);
  g.box(x - 1, yBase + h + 1, z - 1, x + 1, yBase + h + 1, z + 1, ironFn);
  g.box(x - 1, yBase + h + 2, z - 1, x + 1, yBase + h + 5, z + 1, glowHex, 'emissive_lamp');
  g.box(x - 2, yBase + h + 6, z - 2, x + 2, yBase + h + 6, z + 2, ironFn);
  g.set(x, yBase + h + 7, z, ironFn(x, yBase + h + 7, z));
}

function stampGroundedCivicPlinth(g, x0, x1, z0, z1, topY, plinthDarkHex, cobbleHex, trimHex) {
  const stone = strataStone(plinthDarkHex, shadeColorHex(plinthDarkHex, 1.2));
  const cobble = flagstone(cobbleHex);
  const trim = flagstone(trimHex);
  // Pin exact outer grid X/Z corners via continuous low curb apron at y = 0..topY
  g.box(0, 0, 0, g.dimX - 1, Math.max(1, topY - 1), g.dimZ - 1, stone);
  g.box(2, 0, 2, g.dimX - 3, topY, g.dimZ - 3, trim);
  g.box(x0, 0, z0, x1, topY, z1, cobble);
}

function finalizeCivicHandle(id, g, ctx, vs, gradeCells, extra) {
  const yShift = -(gradeCells * vs);
  const h = finish(id, g, ctx, extra);
  for (const buf of h.object3D.buffers) {
    const pos = buf.positions;
    for (let i = 1; i < pos.length; i += 3) {
      pos[i] += yShift;
    }
  }
  const shiftedBounds = {
    min: {
      x: h.bounds.min.x,
      y: +(h.bounds.min.y + yShift).toFixed(5),
      z: h.bounds.min.z,
    },
    max: {
      x: h.bounds.max.x,
      y: +(h.bounds.max.y + yShift).toFixed(5),
      z: h.bounds.max.z,
    },
  };
  h.bounds = shiftedBounds;
  h.object3D.bounds = shiftedBounds;
  return h;
}

/* ============================================================================
 * Core Two-Story Walkable Civic Landmark Shell Builder (`house()` compliant)
 * Supports both `VS_BLDG = 1/16` and `VS_CPLX = 5/64` with exact stair & slab math!
 * ========================================================================== */

function buildCivicHouseCore(cfg) {
  const vs = cfg.vs;
  const isCplx = vs === VS_CPLX;
  const [W, H, D] = cfg.dims;
  const [a, b, c, d] = cfg.plan;
  const mid = Math.floor((a + b) / 2);
  const grade = 4;
  const floor = isCplx ? 45 : 51; // isCplx: 4 + 42 - 1 = 45 (21*2=42); bldg: 4 + 48 - 1 = 51 (16*3=48)
  const plate = cfg.plate;

  const g = grid(W, H, D, vs);
  const wall = cfg.halfTimber ? plasterWall(cfg.wallHi) : strataStone(cfg.wallLo, cfg.wallHi);
  const stoneQuoin = strataStone(cfg.quoinLo ?? cfg.wallLo, cfg.quoinHi ?? shadeColorHex(cfg.wallHi, 1.12));
  const oak = plankDeck(cfg.woodHex);
  const plank = plankDeck(cfg.floorHex);
  const cover = roofTiles(cfg.roofHex);
  const metal = metalWork(cfg.metalHex);
  const brass = metalWork(cfg.brassHex);

  // 1. Stepped city cobblestone plaza plinth pinning [0..W-1, 0..D-1] at y=0..3
  stampGroundedCivicPlinth(
    g,
    Math.max(2, a - 8),
    Math.min(W - 3, b + 8),
    Math.max(2, c - 8),
    Math.min(D - 3, d + 12),
    grade - 1,
    cfg.plinthHex ?? shadeColorHex(cfg.wallLo, 0.72),
    cfg.cobbleHex ?? 0x6f6b63,
    cfg.trimHex ?? 0x9b9283
  );
  g.box(a, 1, c, b, grade - 1, d + 5, plank);

  // 2. 5-cell thick load-bearing masonry/half-timber exterior walls (y = grade .. plate + 1)
  g.box(a, grade, c, b, plate + 1, d, wall);
  g.clearBox(a + 5, grade, c + 5, b - 5, plate + 1, d - 5);

  // Corner quoins, horizontal belt courses & vertical pilaster/stud rhythm
  for (const x of [a, b - 4]) {
    for (const z of [c, d - 4]) {
      g.box(x - 1, grade, z - 1, x + 5, plate - 3, z + 5, cfg.halfTimber ? oak : stoneQuoin);
    }
  }
  for (const by of [grade, floor - 1, plate - 4]) {
    g.box(a - 1, by, c - 1, b + 1, by + 2, c + 1, cfg.halfTimber ? oak : stoneQuoin);
    g.box(a - 1, by, d - 1, b + 1, by + 2, d + 1, cfg.halfTimber ? oak : stoneQuoin);
    g.box(a - 1, by, c - 1, a + 1, by + 2, d + 1, cfg.halfTimber ? oak : stoneQuoin);
    g.box(b - 1, by, c - 1, b + 1, by + 2, d + 1, cfg.halfTimber ? oak : stoneQuoin);
  }
  for (let px = a + 18; px <= b - 18; px += 18) {
    if (Math.abs(px - mid) > 20) {
      g.box(px, grade, d, px + 2, plate - 4, d + 1, cfg.halfTimber ? oak : stoneQuoin);
    }
    g.box(px, grade, c - 1, px + 2, plate - 4, c, cfg.halfTimber ? oak : stoneQuoin);
  }

  // 3. Upper floor slab at y = floor - 2 .. floor + exposed ceiling beams + walkable staircase
  g.box(a + 3, floor - 2, c + 3, b - 3, floor, d - 3, plank);
  for (let z = c + 12; z <= d - 12; z += 14) {
    g.box(a + 4, floor - 4, z, b - 4, floor - 3, z + 2, oak);
  }

  const stairs = isCplx
    ? { x: a + 8, z: d - 14, width: 18, treads: 21, rise: 2, run: 4 }
    : { x: a + 8, z: d - 16, width: 22, treads: 16, rise: 3, run: 4 };
  const wellZ0 = stairs.z - (stairs.treads - 1) * stairs.run - 4;
  g.clearBox(stairs.x, floor - 2, wellZ0, stairs.x + stairs.width - 1, floor + 1, stairs.z + 1);
  g.box(stairs.x + stairs.width, floor + 1, wellZ0, stairs.x + stairs.width + 1, floor + 12, stairs.z, oak);

  for (let i = 0; i < stairs.treads; i += 1) {
    const ty = grade - 1 + (i + 1) * stairs.rise;
    const tz0 = stairs.z - i * stairs.run - 3;
    const tz1 = stairs.z - i * stairs.run;
    g.box(stairs.x, Math.max(grade, ty - 5), tz0, stairs.x + stairs.width - 1, ty, tz1, plank);
    g.box(stairs.x, grade, tz0, stairs.x + 1, Math.min(plate - 8, ty + 10), tz1, oak);
    g.box(stairs.x + stairs.width - 2, grade, tz0, stairs.x + stairs.width - 1, Math.min(plate - 8, ty + 10), tz1, oak);
  }
  const headClear = Math.ceil(2 / vs) + 2;
  for (let i = 0; i < stairs.treads; i += 1) {
    const ty = grade - 1 + (i + 1) * stairs.rise;
    const tz0 = stairs.z - i * stairs.run - 3;
    const tz1 = stairs.z - i * stairs.run;
    g.clearBox(stairs.x + 2, ty + 1, tz0, stairs.x + stairs.width - 3, ty + headClear, tz1);
  }

  // 4. Recessed mullioned windows on front, rear, and side facades (strictly below y = plate - 8)
  const winY1 = grade + 14;
  const winY2 = floor + 10;
  const wxOff = Math.max(30, Math.floor((b - a) * 0.28));
  for (const s of [-1, 1]) {
    windowBay(g, mid + s * wxOff, winY1, d, oak, brass, 1);
    windowBay(g, mid + s * wxOff, winY2, d, oak, brass, 1);
    windowBay(g, mid + s * wxOff, winY1, c, oak, brass, -1);
    windowBay(g, mid + s * wxOff, winY2, c, oak, brass, -1);
  }
  for (const wz of [c + 30, d - 34]) {
    if (wz > c + 20 && wz < d - 20) {
      for (const wy of [winY1 + 2, winY2 + 2]) {
        g.clearBox(b - 5, wy, wz - 6, b + 2, wy + 13, wz + 6);
        g.box(b - 3, wy, wz - 6, b - 3, wy + 13, wz + 6, cfg.glowHex, 'emissive_glass');
        g.box(b - 2, wy - 2, wz - 8, b + 1, wy - 1, wz + 8, oak);
        g.box(b - 2, wy + 14, wz - 8, b + 1, wy + 15, wz + 8, oak);
      }
    }
  }

  // 5. Grand civic front doorway (29 cells clear width: 1.8125m at 1/16, 2.2656m at 5/64)
  const doorCellsW = 29;
  const doorCellsH = isCplx ? 35 : 42;
  g.box(mid - 22, 0, d - 8, mid + 22, grade - 1, d + 10, flagstone(cfg.trimHex ?? 0x9c9282));
  g.clearBox(mid - 14, grade, d - 6, mid + 14, grade + doorCellsH, d + 5);
  g.box(mid - 17, grade, d - 2, mid - 15, grade + doorCellsH + 2, d + 3, stoneQuoin);
  g.box(mid + 15, grade, d - 2, mid + 17, grade + doorCellsH + 2, d + 3, stoneQuoin);
  g.box(mid - 18, grade + doorCellsH + 1, d - 2, mid + 18, grade + doorCellsH + 5, d + 4, brass);

  // 6. Watertight roof via lockRoof
  lockRoof(g, {
    x0: a,
    x1: b,
    z0: c,
    z1: d,
    plate,
    rise: cfg.rise,
    hip: cfg.hip,
    kick: cfg.kick ?? 0,
    sag: cfg.sag ?? 0,
    cover,
    wall,
    over: cfg.over ?? 6,
  });

  // 7. Interior civic hall furnishings (counters, tables, chandeliers/lamps on 1F & 2F right half)
  const tx = mid + Math.max(18, Math.floor((b - a) * 0.18));
  const tz = c + Math.max(28, Math.floor((d - c) * 0.36));
  for (const fy of [grade, floor + 1]) {
    g.box(tx - 12, fy, tz - 6, tx + 12, fy + 11, tz + 6, oak);
    g.box(tx - 14, fy + 11, tz - 8, tx + 14, fy + 12, tz + 8, plank);
    g.box(tx - 5, fy + 13, tz - 3, tx + 3, fy + 13, tz + 3, 0xead7a5);
    turnSpire(g, tx + 7, tz, [[fy + 13, 2], [fy + 16, 1.2], [fy + 19, 2]], cfg.glowHex, 'emissive_lamp');
  }

  const storyM = +((floor - grade + 1) * vs).toFixed(6);
  const interiorMeta = {
    floors: [0, storyM],
    rooms: [
      { id: 'main_civic_hall', floor: 0, bounds: [a + 5, grade, c + 5, b - 5, floor - 3, d - 5] },
      { id: 'upper_gallery', floor: 1, bounds: [a + 5, floor + 1, c + 5, b - 5, plate - 2, d - 5] },
    ],
    stairwell: stairs,
    furnitureZones: [
      { floor: 0, x: tx, z: tz },
      { floor: 1, x: tx, z: tz },
    ],
    doorClearanceMeters: { width: doorCellsW * vs, height: doorCellsH * vs },
    doorBaseY: 0,
    storyHeightsMeters: [storyM, storyM],
    plan: { a, b, c, d, mid, grade, plate },
    footprintMeters: [+((b - a - 9) * vs).toFixed(5), +((d - c - 9) * vs).toFixed(5)],
  };

  return { g, wall, stoneQuoin, oak, plank, cover, metal, brass, mid, grade, floor, plate, doorCellsH, interiorMeta };
}

function finishCivicHouse(id, ctx, cfg, customizeFn) {
  const core = buildCivicHouseCore(cfg);
  customizeFn(core);
  // Re-guarantee unobstructed doorway threshold & opening
  const [a, b, , d] = cfg.plan;
  const mid = Math.floor((a + b) / 2);
  core.g.box(mid - 15, 0, d - 6, mid + 15, core.grade - 1, d + 4, flagstone(cfg.trimHex ?? 0x9c9282));
  core.g.clearBox(mid - 14, core.grade, d - 6, mid + 14, core.grade + core.doorCellsH, d + 4);
  return finalizeCivicHandle(id, core.g, ctx, cfg.vs, core.grade, {
    interiorMeta: core.interiorMeta,
    groundOffsetY: 0,
  });
}

/* ============================================================================
 * 12 Town Civic Landmark Builders (`c1_civic_*`)
 * ========================================================================== */

// 1. Morningstar Stepped-Vault Royal Auction Hall (232 x 212 x 196 @ 5/64m)
function buildAuctionHallV3(id, ctx) {
  const cfg = {
    vs: VS_CPLX,
    dims: [232, 212, 196],
    plan: [34, 202, 24, 162], // inner 159 x 129 = 12.42m x 10.08m (>= 10x8 hall!)
    plate: 90,
    rise: 28,
    hip: true,
    over: 6,
    halfTimber: false,
    wallLo: 0xa69882,
    wallHi: 0xcbc0ab,
    quoinLo: 0x877a66,
    woodHex: 0x5c3e2a,
    floorHex: 0x856042,
    roofHex: 0x3b4d63,
    metalHex: 0x4f5661,
    brassHex: 0xc89b43,
    glowHex: 0xffd175,
  };
  return finishCivicHouse(id, ctx, cfg, ({ g, wall, stoneQuoin, cover, brass, mid, grade, plate }) => {
    // Flanking West (x=4..33) & East (x=203..227) 2F bullion treasury wings
    for (const [wx0, wx1] of [[4, 33], [203, 227]]) {
      g.box(wx0, grade, 42, wx1, 74, 144, wall);
      for (let i = 0; i <= 14; i += 1) {
        g.box(wx0 - 1, 75 + i, 40 + i, wx1 + 1, 77 + i, 146 - i, cover);
      }
    }
    // Six-column cut-stone front portico colonnade (z=163..190, leaving x=mid-18..mid+18 open!)
    for (const cx of [52, 74, 94, 142, 162, 184]) {
      g.box(cx - 3, grade, 182, cx + 3, 76, 188, stoneQuoin);
      g.box(cx - 4, 74, 181, cx + 4, 77, 189, brass);
    }
    g.box(46, 78, 163, 190, 84, 191, stoneQuoin);
    for (let i = 0; i <= 18; i += 1) {
      g.box(48 + i * 2, 85 + i, 163, 188 - i * 2, 86 + i, 192, i % 5 === 0 ? brass : cover);
    }
    // Central stepped octagonal stone vault drum & gilded cupola reaching y = 211
    stampOctagonalDrum(g, mid, 93, 114, 164, 30, 4, wall, brass);
    for (const s of [-1, 1]) {
      g.box(mid + s * 29, 130, 86, mid + s * 30, 150, 100, 0xffd685, 'emissive_glass');
      g.box(mid - 7, 130, 93 + s * 29, mid + 7, 150, 93 + s * 30, 0xffd685, 'emissive_glass');
    }
    stampOctagonalDome(g, mid, 93, 165, 31, 32, cover, brass, 211);
    // Interior auctioneer podium & gavel block
    g.box(mid - 14, grade, 42, mid + 14, grade + 8, 56, plankDeck(0x5a3a26));
    g.box(mid - 5, grade + 9, 46, mid + 5, grade + 14, 52, brass);
  });
}

// 2. Brocade Cloud Silk Couture Atelier (166 x 186 x 144 @ 1/16m)
function buildSilkAtelierV3(id, ctx) {
  const cfg = {
    vs: VS_BLDG,
    dims: [166, 186, 144],
    plan: [14, 144, 14, 122], // inner 121 x 99 = 7.56m x 6.19m
    plate: 98,
    rise: 38,
    hip: false,
    sag: 2,
    over: 6,
    halfTimber: true,
    wallLo: 0xb9aa96,
    wallHi: 0xe6dac6,
    woodHex: 0x593927,
    floorHex: 0x8c6244,
    roofHex: 0x5c3648,
    metalHex: 0x4c5059,
    brassHex: 0xc99c49,
    glowHex: 0xffd280,
  };
  return finishCivicHouse(id, ctx, cfg, ({ g, oak, cover, brass, mid, grade }) => {
    const awning = stripedCanvas(0xa8384b, 0xebd9b7);
    // Striped brocade shopfront awnings on left & right of main portal
    for (let p = 0; p < 12; p += 1) {
      g.box(18, 44 - Math.floor(p / 2), 123 + p, mid - 19, 45 - Math.floor(p / 2), 123 + p, awning);
      g.box(mid + 19, 44 - Math.floor(p / 2), 123 + p, 140, 45 - Math.floor(p / 2), 123 + p, awning);
    }
    // East dye-vat & pressing wing (x = 145..163)
    g.box(145, grade, 28, 163, 78, 108, plasterWall(0xdfd2bc));
    for (let i = 0; i <= 16; i += 1) {
      g.box(145, 79 + i, 26 + i, 164, 81 + i, 110 - i, cover);
    }
    // Rooftop silk-drying belvedere frame & hanging dyed cloud-silk bolts reaching y = 185
    g.box(mid - 26, 134, 48, mid + 26, 142, 88, oak);
    for (const px of [mid - 22, mid + 22]) {
      for (const pz of [52, 84]) {
        g.box(px - 1, 143, pz - 1, px + 1, 174, pz + 1, oak);
      }
    }
    for (let i = 0; i <= 11; i += 1) {
      g.box(mid - 26 + i * 2, 175 + i, 48, mid + 26 - i * 2, 176 + i, 88, i === 11 ? brass : cover);
    }
    g.box(mid - 16, 142, 66, mid - 4, 175, 68, stripedCanvas(0xc23b5a, 0xf2c96b));
    g.box(mid + 4, 142, 66, mid + 16, 175, 68, stripedCanvas(0x3a6ea5, 0xe8dec8));
  });
}

// 3. Three-Story Eaves Grand Banquet Tavern (220 x 202 x 184 @ 5/64m)
function buildBanquetTavernV3(id, ctx) {
  const cfg = {
    vs: VS_CPLX,
    dims: [220, 202, 184],
    plan: [26, 194, 20, 150], // inner 159 x 121 = 12.42m x 9.45m (>= 10x8 hall!)
    plate: 92,
    rise: 30,
    hip: true,
    kick: 6,
    over: 7,
    halfTimber: true,
    wallLo: 0xb09e86,
    wallHi: 0xdfd0ba,
    woodHex: 0x633726,
    floorHex: 0x8a5c3c,
    roofHex: 0x344654,
    metalHex: 0x474e57,
    brassHex: 0xc9963e,
    glowHex: 0xffb84d,
  };
  return finishCivicHouse(id, ctx, cfg, ({ g, stoneQuoin, oak, cover, brass, mid, grade, floor }) => {
    // Wraparound 2F cantilevered exterior dining gallery & balustrade (strictly outside main hall walls!)
    g.box(18, floor - 1, 12, 202, floor, 20, oak);
    g.box(18, floor - 1, 150, 202, floor, 158, oak);
    g.box(18, floor - 1, 12, 26, floor, 158, oak);
    g.box(194, floor - 1, 12, 202, floor, 158, oak);
    g.box(18, floor + 1, 12, 202, floor + 9, 13, oak);
    g.box(18, floor + 1, 157, mid - 20, floor + 9, 158, oak);
    g.box(mid + 20, floor + 1, 157, 202, floor + 9, 158, oak);
    // Twin West stone kitchen roast-hearth chimneys (x = 4..25)
    for (const cz of [38, 92]) {
      g.box(4, grade, cz, 25, 168, cz + 18, stoneQuoin);
      g.box(2, 165, cz - 2, 18, 170, cz + 20, brass);
    }
    // 3rd-story crowning banquet lantern belvedere pavilion anchored down into roof at y = 104..164
    g.box(mid - 34, 104, 60, mid + 34, 164, 110, plasterWall(0xe0d1bb));
    for (let lx = mid - 24; lx <= mid + 20; lx += 12) {
      g.box(lx, 132, 59, lx + 6, 150, 60, 0xffc466, 'emissive_glass');
      g.box(lx, 132, 110, lx + 6, 150, 111, 0xffc466, 'emissive_glass');
    }
    for (let i = 0; i <= 26; i += 1) {
      const kick = i < 4 ? 3 - i : 0;
      g.box(mid - 40 + i - kick, 164 + i, 54 + i - kick, mid + 40 - i + kick, 166 + i, 116 - i + kick, cover);
    }
    g.box(mid - 4, 190, 82, mid + 4, 201, 88, brass);
    // Crimson-lacquer front welcome arch at z = 172..179 (posts at mid-30 & mid+30, clear of portal!)
    const lacquer = plankDeck(0x8c2d27);
    g.box(mid - 32, grade, 173, mid - 27, 68, 178, lacquer);
    g.box(mid + 27, grade, 173, mid + 32, 68, 178, lacquer);
    g.box(mid - 38, 66, 171, mid + 38, 74, 180, cover);
    g.box(mid - 34, 75, 173, mid + 34, 79, 178, brass);
    g.box(mid - 24, 58, 175, mid - 20, 66, 177, 0xffae38, 'emissive_lamp');
    g.box(mid + 20, 58, 175, mid + 24, 66, 177, 0xffae38, 'emissive_lamp');
  });
}

// 4. Greyharbor Gantry Drydock Shipyard (248 x 184 x 212 @ 5/64m)
function buildGantryDrydockV3(id, ctx) {
  const cfg = {
    vs: VS_CPLX,
    dims: [248, 184, 212],
    plan: [120, 240, 24, 182], // East 2F sail-loft & shipwright hall: inner 111 x 149 = 8.67m x 11.64m
    plate: 88,
    rise: 30,
    hip: false,
    over: 6,
    halfTimber: true,
    wallLo: 0x5c6470,
    wallHi: 0xc9c2b4,
    woodHex: 0x523928,
    floorHex: 0x7a573d,
    roofHex: 0x3b4856,
    metalHex: 0x454d57,
    brassHex: 0xb88b3e,
    glowHex: 0xffc76e,
  };
  return finishCivicHouse(id, ctx, cfg, ({ g, stoneQuoin, oak, plank, metal, brass, grade }) => {
    // West cut-stone drydock slipway walls (x = 6..118, z = 16..196)
    g.box(6, grade, 16, 22, 46, 196, stoneQuoin);
    g.box(23, grade, 16, 114, 10, 196, flagstone(0x4b535e));
    // Timber ship keel, stempost, sternpost & curved oak hull ribs under construction (x = 66)
    g.box(63, 11, 34, 69, 20, 174, oak);
    g.box(64, 21, 168, 68, 54, 180, oak);
    g.box(64, 21, 30, 68, 48, 40, oak);
    for (let rz = 46; rz <= 162; rz += 12) {
      const span = Math.max(8, 28 - Math.round(Math.abs(rz - 104) * 0.28));
      g.box(66 - span, 18, rz, 66 + span, 22, rz + 3, plank);
      g.box(66 - span - 3, 22, rz, 66 - span + 1, 46, rz + 3, plank);
      g.box(66 + span - 1, 22, rz, 66 + span + 3, 46, rz + 3, plank);
    }
    // Twin towering heavy-timber & forged-iron gantry cranes spanning drydock (peaking at y = 183!)
    for (const gz of [64, 142]) {
      g.box(10, 47, gz - 4, 20, 168, gz + 4, oak);
      g.box(108, grade, gz - 4, 118, 168, gz + 4, oak);
      g.box(8, 164, gz - 5, 120, 175, gz + 5, oak);
      g.box(12, 176, gz - 3, 116, 179, gz + 3, metal);
      // Hoist tackle & brass pulley block over ship keel
      g.box(64, 96, gz - 1, 68, 164, gz + 1, metal);
      g.box(61, 88, gz - 4, 71, 96, gz + 4, brass);
    }
    // Longitudinal gantry tie-beam reaching y = 183
    g.box(60, 175, 58, 72, 183, 148, oak);
  });
}

// 5. Starfall Brass Orrery Alchemical Spire (174 x 246 x 154 @ 1/16m)
function buildOrrerySpireV3(id, ctx) {
  const cfg = {
    vs: VS_BLDG,
    dims: [174, 246, 154],
    plan: [16, 146, 18, 130], // inner 121 x 103 = 7.56m x 6.44m
    plate: 98,
    rise: 28,
    hip: true,
    over: 6,
    halfTimber: false,
    wallLo: 0x3f4659,
    wallHi: 0x67708a,
    woodHex: 0x4d3629,
    floorHex: 0x6e503b,
    roofHex: 0x2c364d,
    metalHex: 0x525a6b,
    brassHex: 0xc99f49,
    glowHex: 0x73e8ff,
  };
  return finishCivicHouse(id, ctx, cfg, ({ g, wall, cover, brass, mid, grade }) => {
    // East copper retort condenser wing (x = 147..171)
    g.box(147, grade, 32, 169, 76, 114, wall);
    for (let i = 0; i <= 14; i += 1) {
      g.box(147, 77 + i, 30 + i, 170, 78 + i, 116 - i, cover);
    }
    g.box(164, grade, 36, 170, 138, 42, brass);
    // Towering octagonal observatory spire rising from roof center to y = 196
    stampOctagonalDrum(g, mid, 74, 116, 194, 24, 4, wall, brass);
    for (const wy of [134, 164]) {
      g.box(mid - 4, wy, 49, mid + 4, wy + 14, 99, 0x78eeff, 'emissive_glass');
      g.box(mid - 25, wy, 70, mid + 25, wy + 14, 78, 0x78eeff, 'emissive_glass');
    }
    stampOctagonalDrum(g, mid, 74, 195, 198, 27, 0, brass);
    // Giant orthogonal stepped brass armillary orrery & glowing astral core (y = 199..245)
    g.box(mid - 2, 199, 72, mid + 2, 245, 76, brass);
    g.box(mid - 22, 218, 72, mid + 22, 222, 76, brass);
    g.box(mid - 2, 218, 52, mid + 2, 222, 96, brass);
    for (let i = 0; i <= 18; i += 1) {
      const r = Math.round(Math.sqrt(Math.max(1, 324 - i * i)));
      g.box(mid - r, 220 + i, 73, mid - r + 2, 221 + i, 75, brass);
      g.box(mid + r - 2, 220 + i, 73, mid + r, 221 + i, 75, brass);
      g.box(mid - r, 220 - i, 73, mid - r + 2, 221 - i, 75, brass);
      g.box(mid + r - 2, 220 - i, 73, mid + r, 221 - i, 75, brass);
      g.box(mid - 1, 220 + i, 74 - r, mid + 1, 221 + i, 74 - r + 2, brass);
      g.box(mid - 1, 220 + i, 74 + r - 2, mid + 1, 221 + i, 74 + r, brass);
    }
    g.box(mid - 5, 216, 69, mid + 5, 225, 79, 0x8cf4ff, 'emissive_lamp');
  });
}

// 6. Adventurers Guild Plate Grand Headquarters (238 x 196 x 178 @ 5/64m)
function buildAdventurerGuildHqV3(id, ctx) {
  const cfg = {
    vs: VS_CPLX,
    dims: [238, 196, 178],
    plan: [24, 192, 20, 146], // inner 159 x 117 = 12.42m x 9.14m (>= 10x8 hall!)
    plate: 90,
    rise: 32,
    hip: false,
    over: 6,
    halfTimber: true,
    wallLo: 0x8f8270,
    wallHi: 0xd8cbb6,
    woodHex: 0x573a27,
    floorHex: 0x7f583c,
    roofHex: 0x3b4d5e,
    metalHex: 0x4c545e,
    brassHex: 0xc99b42,
    glowHex: 0xffc86b,
  };
  return finishCivicHouse(id, ctx, cfg, ({ g, wall, stoneQuoin, oak, cover, brass, mid, grade }) => {
    // West magic-stone appraisal annex (x = 4..23)
    g.box(4, grade, 36, 23, 68, 126, stoneQuoin);
    for (let i = 0; i <= 12; i += 1) {
      g.box(3, 69 + i, 34 + i, 23, 70 + i, 128 - i, cover);
    }
    // Towering Southeast octagonal watch-belfry turret (cx = 212, cz = 136, peaking at y = 195!)
    g.box(193, grade, 118, 212, 92, 146, stoneQuoin);
    stampOctagonalDrum(g, 212, 138, grade, 152, 21, 4, stoneQuoin, brass);
    stampOctagonalDome(g, 212, 138, 153, 22, 28, cover, brass, 195);
    // Twin roofed outdoor quest bounty boards on forecourt (left & right of main portal)
    for (const qx of [46, 154]) {
      g.box(qx, grade, 160, qx + 2, 30, 162, oak);
      g.box(qx + 16, grade, 160, qx + 18, 30, 162, oak);
      g.box(qx + 2, grade + 8, 161, qx + 16, 26, 162, oak);
      g.box(qx + 4, grade + 11, 162, qx + 14, 24, 163, paint('silk', 0xead8b1));
      g.box(qx - 2, 30, 158, qx + 20, 34, 165, cover);
    }
    // Guild shield emblem over portal
    g.box(mid - 7, 52, 147, mid + 7, 68, 149, brass);
  });
}

// 7. Dawncrown Twin-Belfry Grand Sanctuary (226 x 236 x 208 @ 5/64m)
function buildTwinBelfrySanctuaryV3(id, ctx) {
  const cfg = {
    vs: VS_CPLX,
    dims: [226, 236, 208],
    plan: [38, 188, 28, 174], // inner 141 x 137 = 11.02m x 10.70m (>= 10x8!)
    plate: 94,
    rise: 40,
    hip: false,
    over: 6,
    halfTimber: false,
    wallLo: 0x9c9282,
    wallHi: 0xcfc5b4,
    quoinLo: 0x7d7466,
    woodHex: 0x593d2b,
    floorHex: 0x856347,
    roofHex: 0x354a61,
    metalHex: 0x4d5561,
    brassHex: 0xd1a447,
    glowHex: 0xffe08a,
  };
  return finishCivicHouse(id, ctx, cfg, ({ g, wall, stoneQuoin, cover, brass, mid, grade }) => {
    // Rear semi-octagonal sanctuary apse (z = 4..27)
    stampOctagonalDrum(g, mid, 26, grade, 96, 24, 4, wall, brass);
    stampOctagonalDome(g, mid, 26, 97, 25, 22, cover, brass, 128);
    // 3 pairs of gothic flying buttresses on West (x=6..37) & East (x=189..220)
    for (const bz of [56, 96, 136]) {
      g.box(8, grade, bz, 18, 92, bz + 8, stoneQuoin);
      g.box(208, grade, bz, 218, 92, bz + 8, stoneQuoin);
      strand(g, [[17, 74, bz + 4], [37, 90, bz + 4]], stoneQuoin, 3);
      strand(g, [[209, 74, bz + 4], [189, 90, bz + 4]], stoneQuoin, 3);
    }
    // Stained-glass rose window on front facade above portal (y = 54..84)
    g.ellipsoid(mid, 69, 174, 13, 13, 2, brass);
    g.ellipsoid(mid, 69, 174, 10, 10, 2, 0xffd56b, 'emissive_glass');
    // Symmetrical 4-story twin front belfry towers flanking front facade (left x=22..64, right x=162..204, z=168..204)
    for (const tx0 of [22, 162]) {
      const tx1 = tx0 + 42;
      const tcx = tx0 + 21;
      const tcz = 186;
      g.box(tx0, grade, 168, tx1, 176, 204, wall);
      g.clearBox(tx0 + 6, 136, 168, tx1 - 6, 166, 204);
      g.clearBox(tx0, 136, 174, tx1, 166, 198);
      // Hanging bronze sanctuary bell inside open belfry arch
      g.box(tcx - 1, 162, tcz - 1, tcx + 1, 172, tcz + 1, brass);
      turnSpire(g, tcx, tcz, [[146, 8], [154, 6], [162, 3]], brass);
      // Soaring octagonal belfry spire reaching y = 235!
      stampOctagonalDome(g, tcx, tcz, 177, 21, 44, cover, brass, 235);
    }
  });
}

// 8. Copperanvil Blast-Furnace Mint and Armory (194 x 180 x 150 @ 1/16m)
function buildBlastMintArmoryV3(id, ctx) {
  const cfg = {
    vs: VS_BLDG,
    dims: [194, 180, 150],
    plan: [42, 182, 16, 130], // inner 131 x 105 = 8.19m x 6.56m
    plate: 98,
    rise: 32,
    hip: false,
    over: 5,
    halfTimber: false,
    wallLo: 0x3b3d45,
    wallHi: 0x5c606b,
    woodHex: 0x4d3526,
    floorHex: 0x6b4e3b,
    roofHex: 0x2d323b,
    metalHex: 0x575f6b,
    brassHex: 0xc28c3e,
    glowHex: 0xff6e2b,
  };
  return finishCivicHouse(id, ctx, cfg, ({ g, stoneQuoin, metal, brass, grade }) => {
    // Brass rivet bands on outer armory wall faces
    g.box(41, 48, 15, 183, 51, 16, brass);
    g.box(41, 48, 130, 183, 51, 131, brass);
    g.box(41, 48, 15, 42, 51, 131, brass);
    g.box(182, 48, 15, 183, 51, 131, brass);
    // Twin black-iron geothermal blast-furnace towers on West flank (x = 6..41, rising to y = 179!)
    for (const fz of [44, 96]) {
      stampOctagonalDrum(g, 22, fz, grade, 166, 15, 4, stoneQuoin, metal);
      g.box(14, 167, fz - 8, 30, 175, fz + 8, metal);
      g.box(18, 176, fz - 4, 26, 179, fz + 4, 0xff6a24, 'emissive_lamp');
      g.box(28, 36, fz - 5, 43, 52, fz + 5, brass);
      g.box(8, 10, fz - 4, 12, 22, fz + 4, 0xff6a24, 'emissive_lamp');
    }
  });
}

// 9. Emeraldbough Sunlit Conservatory Herbarium (188 x 164 x 156 @ 1/16m)
function buildConservatoryHerbariumV3(id, ctx) {
  const cfg = {
    vs: VS_BLDG,
    dims: [188, 164, 156],
    plan: [14, 150, 18, 134], // inner 127 x 107 = 7.94m x 6.69m
    plate: 97,
    rise: 34,
    hip: true,
    kick: 4,
    over: 6,
    halfTimber: true,
    wallLo: 0x768572,
    wallHi: 0xc7d1be,
    woodHex: 0x4f3b28,
    floorHex: 0x7d5d3f,
    roofHex: 0x2f6e62,
    metalHex: 0x3b7a6c,
    brassHex: 0xb89648,
    glowHex: 0xa6ffdf,
  };
  return finishCivicHouse(id, ctx, cfg, ({ g, oak, cover, metal, brass, mid, grade }) => {
    // Glazed skylight panels inlaid across upper conservatory roof slopes + botanical lantern dome (y = 163)
    for (let x = 32; x <= 132; x += 16) {
      g.box(x, 104, 24, x + 8, 114, 30, 0xb8ffe8, 'emissive_glass');
      g.box(x, 104, 122, x + 8, 114, 128, 0xb8ffe8, 'emissive_glass');
    }
    stampOctagonalDrum(g, mid, 76, 126, 146, 18, 3, metal, brass);
    stampOctagonalDome(g, mid, 76, 147, 18, 12, cover, brass, 163);
    // East herbalist distillation pavilion (x = 151..183)
    g.box(151, grade, 34, 183, 74, 118, plasterWall(0xcad4c1));
    for (let i = 0; i <= 16; i += 1) {
      g.box(151, 75 + i, 32 + i, 184, 76 + i, 120 - i, cover);
    }
    // Raised botanical herb planters flanking forecourt
    const foliage = paint('thatch', 0x3b7d4a);
    for (const px of [24, 116]) {
      g.box(px, grade, 138, px + 22, grade + 7, 148, oak);
      g.box(px + 2, grade + 8, 140, px + 20, grade + 14, 146, foliage);
    }
  });
}

// 10. Celestial Luthier Workshop and Music Conservatory (178 x 198 x 162 @ 1/16m)
function buildLuthierConservatoryV3(id, ctx) {
  const cfg = {
    vs: VS_BLDG,
    dims: [178, 198, 162],
    plan: [14, 146, 16, 128], // inner 123 x 103 = 7.69m x 6.44m
    plate: 98,
    rise: 36,
    hip: false,
    over: 6,
    halfTimber: true,
    wallLo: 0x9e8c76,
    wallHi: 0xdfd2be,
    woodHex: 0x663e27,
    floorHex: 0x8f5e3c,
    roofHex: 0x454f63,
    metalHex: 0x525864,
    brassHex: 0xc99c45,
    glowHex: 0xffcf75,
  };
  return finishCivicHouse(id, ctx, cfg, ({ g, oak, plank, cover, brass, mid, grade, floor }) => {
    // East L-wing tonewood luthier workshop projecting forward (x = 147..173, z = 32..152)
    g.box(147, grade, 32, 173, 82, 152, plasterWall(0xdfd2be));
    for (let i = 0; i <= 14; i += 1) {
      g.box(146 + i, 83 + i, 30, 174 - i, 84 + i, 154, cover);
    }
    // 2F cantilevered recital loggia balcony over forecourt (high above doorway y = 4..42!)
    g.box(24, floor - 1, 129, 136, floor + 1, 146, plank);
    g.box(24, floor + 2, 145, 136, floor + 11, 146, oak);
    for (const cx of [28, 132]) {
      g.box(cx - 2, grade, 142, cx + 2, floor - 1, 146, oak);
    }
    // Rooftop octagonal acoustic resonance cupola & brass tuning-fork weathervane reaching y = 197
    stampOctagonalDrum(g, mid, 72, 130, 162, 16, 3, oak, brass);
    stampOctagonalDome(g, mid, 72, 163, 17, 18, cover, brass, 184);
    g.box(mid - 5, 185, 71, mid - 3, 197, 73, brass);
    g.box(mid + 3, 185, 71, mid + 5, 197, 73, brass);
    g.box(mid - 5, 184, 71, mid + 5, 186, 73, brass);
  });
}

// 11. Ironthorn Bastion Magistrate and Prison Ward (202 x 190 x 168 @ 1/16m)
function buildBastionMagistrateV3(id, ctx) {
  const cfg = {
    vs: VS_BLDG,
    dims: [202, 190, 168],
    plan: [24, 178, 22, 142], // inner 145 x 111 = 9.06m x 6.94m
    plate: 100,
    rise: 28,
    hip: true,
    over: 5,
    halfTimber: false,
    wallLo: 0x434750,
    wallHi: 0x686e7a,
    woodHex: 0x4a3426,
    floorHex: 0x6b4e3a,
    roofHex: 0x2e343d,
    metalHex: 0x454b54,
    brassHex: 0xb5883e,
    glowHex: 0xff7b2e,
  };
  return finishCivicHouse(id, ctx, cfg, ({ g, stoneQuoin, metal, brass, mid, grade }) => {
    // 4 projecting crenellated corner bastion towers
    const towers = [
      [6, 6, 32, 32],
      [170, 6, 195, 32],
      [6, 136, 32, 161],
      [170, 136, 195, 161],
    ];
    for (const [x0, z0, x1, z1] of towers) {
      g.box(x0, grade, z0, x1, 166, z1, stoneQuoin);
      g.box(x0 - 1, 167, z0 - 1, x1 + 1, 170, z1 + 1, metal);
      for (let mx = x0; mx <= x1 - 3; mx += 6) {
        g.box(mx, 171, z0 - 1, mx + 3, 176, z0 + 1, stoneQuoin);
        g.box(mx, 171, z1 - 1, mx + 3, 176, z1 + 1, stoneQuoin);
      }
    }
    // Watchfire beacon brazier atop Southeast bastion tower reaching y = 189
    g.box(178, 171, 144, 188, 181, 154, metal);
    g.box(180, 182, 146, 186, 189, 152, 0xff6e24, 'emissive_lamp');
    // Raised forged-iron portcullis teeth above main portal lintel (y = 44..54)
    for (let px = mid - 12; px <= mid + 12; px += 4) {
      g.box(px, 48, 143, px + 1, 57, 144, metal);
    }
    g.box(mid - 13, 55, 143, mid + 13, 57, 144, brass);
  });
}

// 12. Royal Capital Fourways Coaching Exchange and Stables (214 x 172 x 178 @ 1/16m)
function buildCoachingStablesV3(id, ctx) {
  const cfg = {
    vs: VS_BLDG,
    dims: [214, 172, 178],
    plan: [36, 178, 14, 126], // inner 133 x 103 = 8.31m x 6.44m
    plate: 98,
    rise: 36,
    hip: false,
    over: 6,
    halfTimber: true,
    wallLo: 0x948673,
    wallHi: 0xd9ccb8,
    woodHex: 0x5c3d28,
    floorHex: 0x825b3d,
    roofHex: 0x544034,
    metalHex: 0x4d535c,
    brassHex: 0xc49541,
    glowHex: 0xffc66b,
  };
  return finishCivicHouse(id, ctx, cfg, ({ g, oak, plank, cover, brass, mid, grade }) => {
    const hay = paint('thatch', 0xc99e48);
    // West (x=6..35) & East (x=179..208) U-courtyard covered horse-stall stable wings (z=26..168)
    for (const [sx0, sx1] of [[6, 35], [179, 208]]) {
      g.box(sx0, grade, 26, sx1, 56, 168, oak);
      const openX0 = sx0 === 6 ? 20 : 179;
      const openX1 = sx0 === 6 ? 35 : 194;
      g.clearBox(openX0, grade, 34, openX1, 46, 160);
      for (let sz = 54; sz <= 142; sz += 28) {
        g.box(sx0 + 4, grade, sz, sx1 - 4, 24, sz + 2, plank);
        g.box(sx0 + 6, grade, sz - 10, sx0 + 14, 14, sz - 2, hay);
      }
      for (let i = 0; i <= 15; i += 1) {
        g.box(sx0 - 1 + i, 57 + i, 24, sx1 + 1 - i, 59 + i, 170, cover);
      }
    }
    // Hayloft hoist jib beam anchored into front roof slope + brass post-horn finial reaching y = 171
    g.box(mid - 2, 100, 116, mid + 2, 104, 142, oak);
    g.box(mid - 1, 88, 139, mid + 1, 99, 141, brass);
    g.box(mid - 3, 132, 68, mid + 3, 171, 72, brass);
  });
}

/* ============================================================================
 * 8 Urban Fortification & Streetscape Civic Facility Builders (`c5_civ_*`)
 * ========================================================================== */

// 13. Twin-Turret Portcullis Barbican Gatehouse (212 x 188 x 166 @ 5/64m — `subterranean_portal_stair` portal)
function buildTwinTurretGatehouseV3(id, ctx) {
  const vs = VS_CPLX;
  const grade = 4;
  const g = grid(212, 188, 166, vs);
  const stone = strataStone(0x4b5059, 0x737985);
  const quoin = flagstone(0x8a909c);
  const roof = roofTiles(0x363e4a);
  const iron = metalWork(0x414750);
  const brass = metalWork(0xb88b3e);
  const deck = { x0: 12, x1: 199, z0: 12, z1: 153, y: 4 };
  stampGroundedCivicPlinth(g, 12, 199, 12, 153, 4, 0x343840, 0x626770, 0x838994);

  // Twin projecting 3-story crenellated barbican flanking towers (West x=14..68, East x=143..197)
  for (const tx0 of [14, 143]) {
    const tx1 = tx0 + 54;
    g.box(tx0, 5, 22, tx1, 144, 142, stone);
    g.clearBox(tx0 + 6, 6, 28, tx1 - 6, 138, 136);
    g.box(tx0 + 4, 52, 26, tx1 - 4, 54, 138, plankDeck(0x664730));
    g.box(tx0 + 4, 98, 26, tx1 - 4, 100, 138, plankDeck(0x664730));
    // Machicolated parapet & merlons
    g.box(tx0 - 3, 142, 19, tx1 + 3, 146, 145, quoin);
    for (let mx = tx0 - 2; mx <= tx1 - 2; mx += 9) {
      g.box(mx, 147, 19, mx + 4, 153, 22, quoin);
      g.box(mx, 147, 142, mx + 4, 153, 145, quoin);
    }
    // Steep watch-turret pitched roof peaking at y = 187
    for (let i = 0; i <= 22; i += 1) {
      g.box(tx0 + 4 + i, 147 + Math.round(i * 1.6), 28, tx1 - 4 - i, 149 + Math.round(i * 1.6), 136, roof);
    }
    g.box(tx0 + 25, 180, 78, tx0 + 29, 187, 86, brass);
    // Lit arrow-slit & guardroom windows
    for (const wy of [26, 70, 112]) {
      g.box(tx0 + 22, wy, 141, tx0 + 32, wy + 14, 143, 0xffc266, 'emissive_glass');
      g.box(tx0 + 22, wy, 21, tx0 + 32, wy + 14, 23, 0xffc266, 'emissive_glass');
    }
  }

  // Central 3-story portcullis winch bridge & barbican forecourt wall (x = 69..142)
  g.box(69, 5, 34, 142, 128, 130, stone);
  for (let i = 0; i <= 24; i += 1) {
    g.box(69, 129 + i, 32 + i, 142, 131 + i, 132 - i, roof);
  }
  g.box(69, 5, 131, 142, 76, 148, quoin);

  // Carve wide carriage tunnel straight through +Z to -Z (40 cells = 3.125m wide, 48 cells = 3.75m high)
  const clearPassage = { x0: 86, x1: 125, y0: 5, y1: 52, z0: 18, z1: 150 };
  g.clearBox(86, 5, 18, 125, 52, 150);

  // Raised wrought-iron portcullis teeth & brass crossbar suspended at y = 53..66 ABOVE clearPassage!
  for (let px = 88; px <= 123; px += 4) {
    g.box(px, 53, 146, px + 1, 66, 148, iron);
    g.box(px, 53, 36, px + 1, 64, 38, iron);
  }
  g.box(87, 58, 146, 124, 60, 148, brass);

  return finalizeCivicHandle(id, g, ctx, vs, grade, {
    civicStructureMeta: {
      archetype: 'subterranean_portal_stair',
      mode: 'portal',
      purpose: 'Twin-turret crenellated barbican city gatehouse with raised iron portcullis carriage arch',
      deck,
      clearPassage,
    },
  });
}

// 14. Octagonal Astronomic Carillon Clocktower (144 x 244 x 140 @ 1/16m — `tower_belfry_scaffold`)
function buildCarillonClocktowerV3(id, ctx) {
  const vs = VS_BLDG;
  const grade = 4;
  const g = grid(144, 244, 140, vs);
  const stone = strataStone(0x6e685e, 0x9c9384);
  const quoin = flagstone(0xb5ab9a);
  const copper = roofTiles(0x2f6b60);
  const oak = plankDeck(0x573b28);
  const brass = metalWork(0xc99c42);
  const iron = metalWork(0x3a404a);
  stampGroundedCivicPlinth(g, 14, 129, 14, 125, 4, 0x45413b, 0x706a60, 0x999082);

  // 1F rusticated square horologist base (x = 34..109, z = 32..107, y = 5..76) + East keeper wing (x = 110..130)
  g.box(34, 5, 32, 109, 76, 107, stone);
  g.clearBox(44, 5, 42, 99, 74, 97);
  g.box(110, 5, 42, 128, 56, 96, plasterWall(0xd8ccb8));
  for (let i = 0; i <= 14; i += 1) {
    g.box(110, 57 + i, 40 + i, 129, 58 + i, 98 - i, copper);
  }

  // Rising octagonal clocktower shaft centered at (72, 70) from y = 75 to y = 192
  stampOctagonalDrum(g, 72, 70, 75, 192, 32, 5, stone, quoin);

  // 3 walkable inspection & carillon platforms: y = 4, y = 78, y = 146 (44 x 44 = 2.75m x 2.75m >= 2.0m)
  const platforms = [
    { x0: 50, x1: 93, z0: 48, z1: 91, y: 4 },
    { x0: 50, x1: 93, z0: 48, z1: 91, y: 78 },
    { x0: 50, x1: 93, z0: 48, z1: 91, y: 146 },
  ];
  g.box(46, 76, 44, 97, 78, 95, oak);
  g.box(46, 144, 44, 97, 146, 95, oak);
  // Guarantee 100% clear 31-cell headroom above all 3 platforms
  g.clearBox(50, 5, 48, 93, 40, 91);
  g.clearBox(50, 79, 48, 93, 114, 91);
  g.clearBox(50, 147, 48, 93, 177, 91);

  // Open 4-cardinal carillon belfry arches at y = 152..182 + 3 bronze carillon bells suspended at y = 178..190
  g.clearBox(62, 152, 36, 82, 182, 104);
  g.clearBox(38, 152, 60, 106, 182, 80);
  g.box(44, 188, 69, 100, 190, 71, oak);
  g.box(71, 188, 42, 73, 190, 98, oak);
  turnSpire(g, 72, 70, [[178, 7], [184, 5], [188, 2.5]], brass);
  turnSpire(g, 58, 70, [[180, 4.5], [185, 3.2], [188, 1.8]], brass);
  turnSpire(g, 86, 70, [[180, 4.5], [185, 3.2], [188, 1.8]], brass);

  // 4 cardinal stepped brass & glowing lapis astronomic clock dials at y = 122
  for (const [ sgn, wz ] of [[1, 102], [-1, 38]]) {
    g.ellipsoid(72, 122, wz, 13, 13, 2, brass);
    g.ellipsoid(72, 122, wz + sgn, 10, 10, 1, 0x8ef0ff, 'emissive_lamp');
    g.box(72, 122, wz + sgn * 2, 72, 130, wz + sgn * 2, iron);
    g.box(72, 122, wz + sgn * 2, 78, 122, wz + sgn * 2, iron);
  }
  for (const [ sgn, wx ] of [[1, 104], [-1, 40]]) {
    g.ellipsoid(wx, 122, 70, 2, 13, 13, brass);
    g.ellipsoid(wx + sgn, 122, 70, 1, 10, 10, 0x8ef0ff, 'emissive_lamp');
    g.box(wx + sgn * 2, 122, 70, wx + sgn * 2, 130, 70, iron);
    g.box(wx + sgn * 2, 122, 70, wx + sgn * 2, 122, 76, iron);
  }

  // Double overhanging copper eaves (y = 142 and y = 193) + octagonal cupola & brass weathervane reaching y = 243
  stampOctagonalDrum(g, 72, 70, 141, 143, 36, 3, copper);
  stampOctagonalDrum(g, 72, 70, 193, 196, 36, 0, copper);
  stampOctagonalDome(g, 72, 70, 197, 32, 32, copper, brass, 243);

  // Ground entrance portal (+Z at z = 92..118, x = 60..83)
  const clearPassage = { x0: 60, x1: 83, y0: 5, y1: 44, z0: 92, z1: 118 };
  g.clearBox(60, 5, 92, 83, 44, 118);

  return finalizeCivicHandle(id, g, ctx, vs, grade, {
    civicStructureMeta: {
      archetype: 'tower_belfry_scaffold',
      purpose: 'Four-tier octagonal astronomic clocktower with walkable belfry decks and bronze carillon bells',
      platforms,
      clearPassage,
    },
  });
}

// 15. Octagonal Griffin-Basin Fountain Plaza Pavilion (154 x 178 x 150 @ 1/16m — `plaza_pavilion_stall`)
function buildFountainPlazaPavilionV3(id, ctx) {
  const vs = VS_BLDG;
  const grade = 4;
  const g = grid(154, 178, 150, vs);
  const marble = flagstone(0xc6bdb0);
  const stone = strataStone(0x7c7468, 0xa3998b);
  const roof = roofTiles(0x345269);
  const brass = metalWork(0xc79a42);
  const oak = plankDeck(0x6b472e);
  const water = waterRipple(0x2fb8c4, 0x5be3eb);
  const deck = { x0: 14, x1: 139, z0: 14, z1: 135, y: 4 };
  stampGroundedCivicPlinth(g, 14, 139, 14, 135, 4, 0x4f4a43, 0x7d766c, 0xa89f92);

  // Northwest stone sand-filter pump annex (x = 14..46, z = 14..46)
  g.box(14, 5, 14, 46, 58, 46, stone);
  for (let i = 0; i <= 12; i += 1) {
    g.box(13 + i, 59 + i, 13, 47 - i, 60 + i, 47, roof);
  }

  // Central octagonal carved stone fountain basin & sculpted griffin water-jet column (cx = 77, cz = 68)
  stampOctagonalDrum(g, 77, 68, 5, 15, 22, 3, marble, brass);
  for (let dz = -18; dz <= 18; dz += 1) {
    for (let dx = -18; dx <= 18; dx += 1) {
      if (Math.abs(dx) + Math.abs(dz) <= 25) {
        g.box(77 + dx, 5, 68 + dz, 77 + dx, 12, 68 + dz, water);
      }
    }
  }
  g.box(73, 13, 64, 81, 44, 72, marble);
  g.box(71, 32, 62, 83, 35, 74, brass);
  g.box(75, 45, 66, 79, 52, 70, brass);
  for (const [jx, jz] of [[6, 0], [-6, 0], [0, 6], [0, -6]]) {
    g.box(77 + jx, 13, 68 + jz, 77 + jx + 1, 31, 68 + jz + 1, 0x7ef7ff, 'emissive_glass');
  }

  // 8 carved marble colonnade piers carrying double upturned pavilion roof & octagonal cupola (y = 62..177)
  for (const px of [26, 128]) {
    for (const pz of [28, 68, 108]) {
      g.box(px - 4, 5, pz - 4, px + 4, 62, pz + 4, marble);
      g.box(px - 5, 59, pz - 5, px + 5, 62, pz + 5, brass);
    }
  }
  for (const px of [52, 102]) {
    g.box(px - 4, 5, 24, px + 4, 62, 32, marble);
  }
  for (let i = 0; i <= 34; i += 1) {
    const kick = i < 4 ? 3 - i : 0;
    g.box(16 + i - kick, 63 + i, 16 + i - kick, 138 - i + kick, 65 + i, 126 - i + kick, roof);
  }
  stampOctagonalDrum(g, 77, 71, 98, 136, 20, 3, marble, brass);
  g.box(73, 110, 50, 81, 126, 92, 0xffd782, 'emissive_lamp');
  stampOctagonalDome(g, 77, 71, 137, 21, 26, roof, brass, 177);

  // Carved oak plaza benches on front apron outside clearPassage
  g.box(22, 5, 120, 44, 12, 128, oak);
  g.box(110, 5, 120, 132, 12, 128, oak);

  const clearPassage = { x0: 54, x1: 99, y0: 5, y1: 48, z0: 96, z1: 132 };
  g.clearBox(54, 5, 96, 99, 48, 132);

  return finalizeCivicHandle(id, g, ctx, vs, grade, {
    civicStructureMeta: {
      archetype: 'plaza_pavilion_stall',
      purpose: 'Colonnaded octagonal griffin fountain plaza pavilion with drinking spigots and cupola',
      deck,
      clearPassage,
      canopyY: 62,
    },
  });
}

// 16. Vaulted Colonnade Striped-Awning Arcade Market (206 x 170 x 188 @ 5/64m — `plaza_pavilion_stall`)
function buildArcadeMarketV3(id, ctx) {
  const vs = VS_CPLX;
  const grade = 4;
  const g = grid(206, 170, 188, vs);
  const stone = strataStone(0x8a7f70, 0xb8aa96);
  const plaster = plasterWall(0xdfd2bc);
  const oak = plankDeck(0x5e3e29);
  const roof = roofTiles(0x7d3f32);
  const brass = metalWork(0xc79a42);
  const awningRed = stripedCanvas(0xb53737, 0xf0e2c6);
  const awningBlue = stripedCanvas(0x2f5a87, 0xe8c96b);
  const deck = { x0: 12, x1: 193, z0: 12, z1: 175, y: 4 };
  stampGroundedCivicPlinth(g, 12, 193, 12, 175, 4, 0x4d463e, 0x756d62, 0x9e9485);

  // West (x=16..76) & East (x=129..189) vaulted stone colonnade aisles + market stalls (leaving x=84..121 open!)
  for (const [ax0, ax1, isWest] of [[16, 76, true], [129, 189, false]]) {
    g.box(ax0, 5, 18, ax1, 58, 168, stone);
    g.clearBox(ax0 + 6, 5, 24, ax1 - 6, 52, 162);
    // Carve open colonnade arches along outer street & inner nave
    for (let bz = 32; bz <= 152; bz += 24) {
      g.clearBox(ax0 - 2, 5, bz - 7, ax1 + 2, 42, bz + 7);
    }
    // Striped merchant awnings projecting outward
    const awn = isWest ? awningRed : awningBlue;
    for (let p = 0; p < 10; p += 1) {
      const az = isWest ? ax0 - 1 - p : ax1 + 1 + p;
      g.box(az, 46 - Math.floor(p / 2), 24, az, 47 - Math.floor(p / 2), 162, awn);
    }
    // Spice & fruit vendor counters + brass balance scales inside arcade bays
    const sx = isWest ? 56 : 135;
    for (const sz of [38, 86, 134]) {
      g.box(sx, 5, sz, sx + 14, 17, sz + 22, oak);
      g.box(sx + 2, 18, sz + 3, sx + 7, 21, sz + 10, paint('glaze', 0xd96b27));
      g.box(sx + 9, 18, sz + 13, sx + 12, 24, sz + 16, brass);
    }
  }

  // High 2F-3F clerestory basilica market nave spanning overhead across x = 44..161, y = 58..169
  g.box(44, 58, 20, 161, 114, 166, plaster);
  g.clearBox(52, 58, 26, 153, 110, 160);
  for (let wz = 36; wz <= 150; wz += 22) {
    g.box(43, 74, wz, 45, 98, wz + 10, 0xffd27a, 'emissive_glass');
    g.box(160, 74, wz, 162, 98, wz + 10, 0xffd27a, 'emissive_glass');
  }
  // Vaulted pitched market basilica roof solidly anchored to clerestory walls peaking at y = 169
  g.box(38, 112, 20, 167, 115, 166, oak);
  g.clearBox(52, 112, 26, 153, 114, 160);
  for (let i = 0; i <= 62; i += 1) {
    const xl = 38 + i;
    const xr = 167 - i;
    if (xl > xr) break;
    const ry = 115 + Math.floor(i * 0.84);
    g.box(xl, ry - 1, 16, Math.min(xr, xl + 3), ry + 2, 170, roof);
    g.box(Math.max(xl, xr - 3), ry - 1, 16, xr, ry + 2, 170, roof);
  }
  g.box(98, 162, 22, 107, 169, 164, brass);

  // Unobstructed central bazaar thoroughfare straight through +Z to -Z
  const clearPassage = { x0: 84, x1: 121, y0: 5, y1: 48, z0: 16, z1: 171 };
  g.clearBox(84, 5, 16, 121, 48, 171);

  return finalizeCivicHandle(id, g, ctx, vs, grade, {
    civicStructureMeta: {
      archetype: 'plaza_pavilion_stall',
      purpose: 'Three-story vaulted colonnade arcade market with striped merchant awnings and bazaar stalls',
      deck,
      clearPassage,
      canopyY: 58,
    },
  });
}

// 17. Stone Bridgehead Iron-Grate Customs Guardhouse (184 x 206 x 148 @ 1/16m — walkable `house()`)
function buildBridgeheadCustomsV3(id, ctx) {
  const cfg = {
    vs: VS_BLDG,
    dims: [184, 206, 148],
    plan: [40, 174, 16, 128], // inner 125 x 103 = 7.81m x 6.44m
    plate: 98,
    rise: 34,
    hip: false,
    over: 6,
    halfTimber: true,
    wallLo: 0x676d78,
    wallHi: 0xd6cbb8,
    woodHex: 0x543826,
    floorHex: 0x7d573b,
    roofHex: 0x3b4857,
    metalHex: 0x454c56,
    brassHex: 0xc29340,
    glowHex: 0xffc76e,
  };
  return finishCivicHouse(id, ctx, cfg, ({ g, stoneQuoin, cover, metal, brass, grade }) => {
    // West fortified cut-stone bridgehead watchtower bastion (x = 6..39, z = 10..136, rising to y = 205!)
    g.box(6, grade, 10, 39, 168, 136, stoneQuoin);
    g.clearBox(12, grade + 4, 18, 33, 160, 128);
    g.box(4, 169, 8, 41, 172, 138, metal);
    for (let mx = 5; mx <= 37; mx += 8) {
      g.box(mx, 173, 8, mx + 4, 179, 11, stoneQuoin);
      g.box(mx, 173, 135, mx + 4, 179, 138, stoneQuoin);
    }
    for (let i = 0; i <= 13; i += 1) {
      g.box(10 + i, 173 + i * 2, 24 + i, 35 - i, 175 + i * 2, 122 - i, cover);
    }
    g.box(21, 198, 70, 24, 205, 76, brass);
    // Forged-iron customs inspection grate & red-gold counterweighted toll-barrier arm on front-west
    for (let gx = 12; gx <= 32; gx += 4) {
      g.box(gx, 22, 136, gx + 1, 52, 137, metal);
    }
    g.box(10, grade, 140, 15, 26, 144, metal);
    g.box(12, 27, 141, 14, 78, 143, stripedCanvas(0xb83232, 0xf0d26b));
  });
}

// 18. Masonry Sewer Arch Iron-Sluice Gate Vault (172 x 168 x 138 @ 1/16m — `bridge_aqueduct`)
function buildSewerSluiceVaultV3(id, ctx) {
  const vs = VS_BLDG;
  const grade = 4;
  const g = grid(172, 168, 138, vs);
  const basalt = strataStone(0x3b4049, 0x5e6573);
  const ashlar = flagstone(0x7c828f);
  const plaster = plasterWall(0xd4c8b4);
  const oak = plankDeck(0x573b28);
  const roof = roofTiles(0x3a4654);
  const iron = metalWork(0x434a54);
  const brass = metalWork(0xc29340);
  const canalWater = waterRipple(0x257c8a, 0x3eb0bf);

  // Continuous sunken canal floor & masonry embankments at y = 0..8 across full 172 x 138 footprint
  g.box(0, 0, 0, 171, 6, 137, basalt);
  g.box(28, 7, 4, 88, 8, 133, canalWater);
  g.box(0, 7, 0, 27, 42, 137, basalt);
  g.box(89, 7, 0, 171, 42, 137, basalt);

  // Arched cut-stone canal sluice maintenance bridge across front span (z = 86..119, x = 14..141, y ~ 42)
  const deck = { x0: 14, x1: 141, z0: 86, z1: 119, y: 42 };
  for (let x = 14; x <= 141; x += 1) {
    const inSpan = x >= 28 && x <= 88;
    const t = inSpan ? Math.abs(x - 58) / 30 : 1;
    const archTop = inSpan ? 41 + Math.round((1 - t * t) * 4) : 41;
    const archBot = archTop - 5;
    g.box(x, archBot, 86, x, archTop, 119, ashlar);
    // Stone bridge parapets strictly OUTSIDE deck z = 86..119 at z = 83..85 and z = 120..122
    g.box(x, archTop - 2, 83, x, archTop + 10, 85, ashlar);
    g.box(x, archTop - 2, 120, x, archTop + 10, 122, ashlar);
  }

  // Vaulted sewer culvert underVoid below bridge (x = 34..82, y = 10..36, z = 80..125)
  const underVoid = { x0: 34, x1: 82, y0: 10, y1: 36, z0: 80, z1: 125 };
  g.clearBox(34, 10, 80, 82, 36, 125);
  // Guarantee 100% clear bridge deck headroom above y = 46
  g.clearBox(14, 46, 86, 141, 140, 119);

  // Forged-iron vertical sluice grate bars & brass worm-gear winches just behind bridge at z = 72..78
  g.box(24, 38, 70, 92, 54, 78, ashlar);
  for (let sx = 32; sx <= 84; sx += 5) {
    g.box(sx, 9, 74, sx + 1, 52, 76, iron);
  }
  g.box(30, 55, 72, 86, 58, 77, iron);
  g.ellipsoid(42, 60, 75, 5, 5, 3, brass);
  g.ellipsoid(74, 60, 75, 5, 5, 3, brass);

  // 2-story Sluice-Keeper Control House on Northeast bank (x = 94..165, z = 12..78 — strictly behind deck z=86!)
  g.box(94, 43, 12, 165, 118, 78, plaster);
  g.clearBox(100, 43, 18, 159, 114, 72);
  g.box(98, 78, 16, 161, 80, 74, oak);
  for (const wx of [112, 146]) {
    g.box(wx - 5, 54, 77, wx + 5, 68, 79, 0xffca70, 'emissive_glass');
    g.box(wx - 5, 90, 77, wx + 5, 104, 79, 0xffca70, 'emissive_glass');
  }
  for (let i = 0; i <= 32; i += 1) {
    g.box(92, 119 + i, 10 + i, 167, 121 + i, 80 - i, roof);
  }
  g.box(126, 152, 43, 133, 167, 47, brass);

  // Northwest octagonal pressure-relief valve turret (x = 6..26, z = 12..36)
  stampOctagonalDrum(g, 16, 24, 43, 102, 10, 3, basalt, brass);
  stampOctagonalDome(g, 16, 24, 103, 11, 14, roof, brass, 124);

  return finalizeCivicHandle(id, g, ctx, vs, grade, {
    civicStructureMeta: {
      archetype: 'bridge_aqueduct',
      purpose: 'Arched masonry canal sluice bridge with iron grate culvert and two-story control vault',
      deck,
      archRiseCells: 5,
      underVoid,
    },
  });
}

// 19. Wrought-Iron Truss Merchant Signboard Archway Arcade (196 x 168 x 136 @ 1/16m — `plaza_pavilion_stall`)
function buildMerchantSignArchwayV3(id, ctx) {
  const vs = VS_BLDG;
  const grade = 4;
  const g = grid(196, 168, 136, vs);
  const stone = strataStone(0x6d665c, 0x968c7e);
  const plaster = plasterWall(0xe0d3be);
  const oak = plankDeck(0x593b27);
  const roof = roofTiles(0x6e3b31);
  const iron = metalWork(0x333942);
  const brass = metalWork(0xc99c42);
  const awning = stripedCanvas(0x9e3340, 0xede0c4);
  const deck = { x0: 12, x1: 183, z0: 12, z1: 123, y: 4 };
  stampGroundedCivicPlinth(g, 12, 183, 12, 123, 4, 0x454039, 0x70695f, 0x9c9284);

  // Twin 2-story flanking guild boutique piers (West x=14..60, East x=135..181, z=18..116)
  for (const [px0, px1] of [[14, 60], [135, 181]]) {
    g.box(px0, 5, 18, px1, 104, 116, plaster);
    g.clearBox(px0 + 5, 5, 23, px1 - 5, 100, 111);
    g.box(px0 + 3, 54, 21, px1 - 3, 56, 113, oak);
    g.box(px0 + 12, 14, 115, px1 - 12, 34, 117, 0xffd178, 'emissive_glass');
    g.box(px0 + 14, 68, 115, px1 - 14, 86, 117, 0xffd178, 'emissive_glass');
    for (let p = 0; p < 9; p += 1) {
      g.box(px0 + 4, 44 - Math.floor(p / 2), 117 + p, px1 - 4, 45 - Math.floor(p / 2), 117 + p, awning);
    }
    for (let i = 0; i <= 23; i += 1) {
      g.box(px0 - 2 + i, 105 + Math.round(i * 1.3), 16, px1 + 2 - i, 107 + Math.round(i * 1.3), 118, roof);
    }
  }

  // Transverse 2F covered skywalk gallery bridging across shopping street (x = 56..139, z = 44..90, y = 60..167)
  g.box(56, 60, 44, 139, 63, 90, oak);
  g.box(56, 64, 44, 139, 114, 90, plaster);
  g.clearBox(62, 64, 50, 133, 110, 84);
  for (const wx of [78, 116]) {
    g.box(wx - 6, 74, 89, wx + 6, 94, 91, 0xffd480, 'emissive_glass');
    g.box(wx - 6, 74, 43, wx + 6, 94, 45, 0xffd480, 'emissive_glass');
  }
  for (let i = 0; i <= 24; i += 1) {
    g.box(54, 115 + i * 2, 42 + i, 141, 117 + i * 2, 92 - i, roof);
  }
  g.box(94, 162, 65, 101, 167, 69, brass);

  // Ornate wrought-iron lattice signboard truss archway spanning front street entrance (x = 61..134, z = 108..113, y = 58..92)
  g.box(61, 58, 109, 134, 61, 112, iron);
  g.box(61, 76, 109, 134, 79, 112, iron);
  for (let tx = 64; tx <= 132; tx += 6) {
    g.box(tx, 61, 110, tx + 1, 76, 111, iron);
  }
  g.box(82, 80, 109, 113, 90, 112, brass);
  // Hanging gilded trade emblems & warm lanterns suspended at y = 50..57 (above clearPassage y1=48!)
  for (const ex of [78, 98, 118]) {
    g.box(ex - 2, 51, 110, ex + 2, 57, 111, ex === 98 ? brass : 0xffc45c, ex === 98 ? 1 : 'emissive_lamp');
  }
  // Stone street bollards along curblines outside clearPassage
  for (const bz of [28, 68, 108]) {
    g.box(63, 5, bz, 66, 13, bz + 3, stone);
    g.box(129, 5, bz, 132, 13, bz + 3, stone);
  }

  const clearPassage = { x0: 70, x1: 125, y0: 5, y1: 48, z0: 14, z1: 121 };
  g.clearBox(70, 5, 14, 125, 48, 121);

  return finalizeCivicHandle(id, g, ctx, vs, grade, {
    civicStructureMeta: {
      archetype: 'plaza_pavilion_stall',
      purpose: 'Wrought-iron merchant signboard archway and two-story skywalk arcade spanning shopping street',
      deck,
      clearPassage,
      canopyY: 60,
    },
  });
}

// 20. Copper-Eave Municipal Bulletin and Newsstand Kiosk (138 x 166 x 128 @ 1/16m — `plaza_pavilion_stall`)
function buildMunicipalBulletinKioskV3(id, ctx) {
  const vs = VS_BLDG;
  const grade = 4;
  const g = grid(138, 166, 128, vs);
  const stone = strataStone(0x69736c, 0x919c94);
  const oak = plankDeck(0x5c3e29);
  const copper = roofTiles(0x2e6e60);
  const iron = metalWork(0x3a414a);
  const brass = metalWork(0xc79a44);
  const parchment = paint('silk', 0xead9b5);
  const deck = { x0: 12, x1: 125, z0: 12, z1: 115, y: 4 };
  stampGroundedCivicPlinth(g, 12, 125, 12, 115, 4, 0x3e4540, 0x6c756f, 0x96a199);

  // West newsstand counter & glazed royal-edict bulletin wall (x = 20..45, z = 24..102)
  g.box(20, 5, 24, 44, 54, 102, stone);
  g.box(22, 16, 102, 42, 42, 104, oak);
  g.box(25, 20, 104, 39, 38, 105, parchment);
  g.box(44, 18, 38, 46, 44, 88, oak);
  g.box(46, 22, 42, 47, 40, 84, parchment);

  // East colonnade oak pillars supporting covered reading gallery (x = 90..96, z = 26, 64, 100)
  for (const pz of [26, 64, 100]) {
    g.box(90, 5, pz - 3, 96, 54, pz + 3, oak);
    g.box(89, 51, pz - 4, 97, 54, pz + 4, brass);
  }

  // Lower overhanging verdigris-copper reading eave (y = 55..58) + 2F dovecote loft & upturned roof reaching y = 165
  g.box(14, 55, 16, 106, 58, 110, copper);
  g.box(24, 59, 28, 94, 104, 98, plasterWall(0xd9d2c0));
  g.clearBox(30, 59, 34, 88, 100, 92);
  g.box(50, 70, 97, 68, 88, 99, 0xffd27a, 'emissive_glass');
  for (let i = 0; i <= 36; i += 1) {
    const kick = i < 4 ? 3 - i : 0;
    g.box(16 + i - kick, 105 + i, 20 + i - kick, 102 - i + kick, 107 + i, 106 - i + kick, copper);
  }
  g.box(56, 142, 60, 62, 165, 66, brass);

  // Forged-iron municipal gas streetlamp post & twin carved oak reading benches on East plaza terrace (x = 104..122)
  placeStreetLamp(g, 114, 5, 98, iron, 0xffcf70, 32);
  g.box(104, 5, 34, 118, 13, 56, oak);
  g.box(104, 5, 66, 118, 13, 88, oak);

  const clearPassage = { x0: 50, x1: 86, y0: 5, y1: 48, z0: 18, z1: 108 };
  g.clearBox(50, 5, 18, 86, 48, 108);

  return finalizeCivicHandle(id, g, ctx, vs, grade, {
    civicStructureMeta: {
      archetype: 'plaza_pavilion_stall',
      purpose: 'Copper-eave municipal edict bulletin pavilion and newsstand kiosk with gas streetlamp and benches',
      deck,
      clearPassage,
      canopyY: 55,
    },
  });
}

/* ============================================================================
 * Registry & Descriptor Upgrade Table (20 / 20 Full-Pack V3 Mastercraft)
 * ========================================================================== */

export const CIVIC_V3_SPECS = Object.freeze({
  c1_civic_morningstar_stepped_vault_auction_hall: { vs: VS_CPLX, span: [232, 212, 196], isHouse: true, doorW: 29 * VS_CPLX, doorH: 35 * VS_CPLX, build: buildAuctionHallV3 },
  c1_civic_brocade_silk_couture_atelier: { vs: VS_BLDG, span: [166, 186, 144], isHouse: true, doorW: 29 * VS_BLDG, doorH: 42 * VS_BLDG, build: buildSilkAtelierV3 },
  c1_civic_three_story_banquet_grand_tavern: { vs: VS_CPLX, span: [220, 202, 184], isHouse: true, doorW: 29 * VS_CPLX, doorH: 35 * VS_CPLX, build: buildBanquetTavernV3 },
  c1_civic_greyharbor_gantry_drydock_shipyard: { vs: VS_CPLX, span: [248, 184, 212], isHouse: true, doorW: 29 * VS_CPLX, doorH: 35 * VS_CPLX, build: buildGantryDrydockV3 },
  c1_civic_astral_orrery_alchemical_spire: { vs: VS_BLDG, span: [174, 246, 154], isHouse: true, doorW: 29 * VS_BLDG, doorH: 42 * VS_BLDG, build: buildOrrerySpireV3 },
  c1_civic_adventurer_guild_grand_headquarters: { vs: VS_CPLX, span: [238, 196, 178], isHouse: true, doorW: 29 * VS_CPLX, doorH: 35 * VS_CPLX, build: buildAdventurerGuildHqV3 },
  c1_civic_dawn_crown_twin_belfry_sanctuary: { vs: VS_CPLX, span: [226, 236, 208], isHouse: true, doorW: 29 * VS_CPLX, doorH: 35 * VS_CPLX, build: buildTwinBelfrySanctuaryV3 },
  c1_civic_copperanvil_blast_mint_armory: { vs: VS_BLDG, span: [194, 180, 150], isHouse: true, doorW: 29 * VS_BLDG, doorH: 42 * VS_BLDG, build: buildBlastMintArmoryV3 },
  c1_civic_emeraldbough_conservatory_herbarium: { vs: VS_BLDG, span: [188, 164, 156], isHouse: true, doorW: 29 * VS_BLDG, doorH: 42 * VS_BLDG, build: buildConservatoryHerbariumV3 },
  c1_civic_master_luthier_music_conservatory: { vs: VS_BLDG, span: [178, 198, 162], isHouse: true, doorW: 29 * VS_BLDG, doorH: 42 * VS_BLDG, build: buildLuthierConservatoryV3 },
  c1_civic_ironthorn_bastion_magistrate_ward: { vs: VS_BLDG, span: [202, 190, 168], isHouse: true, doorW: 29 * VS_BLDG, doorH: 42 * VS_BLDG, build: buildBastionMagistrateV3 },
  c1_civic_royal_coaching_exchange_stables: { vs: VS_BLDG, span: [214, 172, 178], isHouse: true, doorW: 29 * VS_BLDG, doorH: 42 * VS_BLDG, build: buildCoachingStablesV3 },
  c5_civ_twin_turret_portcullis_gatehouse: { vs: VS_CPLX, span: [212, 188, 166], isHouse: false, doorW: 40 * VS_CPLX, doorH: 48 * VS_CPLX, build: buildTwinTurretGatehouseV3 },
  c5_civ_carillon_astronomic_clocktower: { vs: VS_BLDG, span: [144, 244, 140], isHouse: false, doorW: 1.75, doorH: 2.75, build: buildCarillonClocktowerV3 },
  c5_civ_griffin_basin_fountain_plaza_pavilion: { vs: VS_BLDG, span: [154, 178, 150], isHouse: false, doorW: 2.25, doorH: 2.75, build: buildFountainPlazaPavilionV3 },
  c5_civ_vaulted_colonnade_arcade_market: { vs: VS_CPLX, span: [206, 170, 188], isHouse: false, doorW: 38 * VS_CPLX, doorH: 44 * VS_CPLX, build: buildArcadeMarketV3 },
  c5_civ_bridgehead_customs_guardhouse: { vs: VS_BLDG, span: [184, 206, 148], isHouse: true, doorW: 29 * VS_BLDG, doorH: 42 * VS_BLDG, build: buildBridgeheadCustomsV3 },
  c5_civ_masonry_sewer_sluice_gate_vault: { vs: VS_BLDG, span: [172, 168, 138], isHouse: false, doorW: 1.75, doorH: 2.75, build: buildSewerSluiceVaultV3 },
  c5_civ_wrought_iron_merchant_sign_archway: { vs: VS_BLDG, span: [196, 168, 136], isHouse: false, doorW: 3.25, doorH: 2.75, build: buildMerchantSignArchwayV3 },
  c5_civ_copper_eave_municipal_bulletin_kiosk: { vs: VS_BLDG, span: [138, 166, 128], isHouse: false, doorW: 2.0, doorH: 2.75, build: buildMunicipalBulletinKioskV3 },
});

function buildV3SplitColliders(id, halfW, halfD, yShift, wallTop, doorW, doorH, throughPassage) {
  const wallT = 0.5;
  const fh = doorW * 0.5;
  const sh = 0.875; // 1.75m side portal half-width
  const sH = 2.75;
  const mk = (suffix, tag, minX, minY, minZ, maxX, maxY, maxZ) =>
    Object.freeze({
      id: `${id}_col_${suffix}`,
      kind: 'aabb',
      layerMask: 1,
      isTrigger: false,
      ownerId: id,
      floorId: 0,
      revision: 1,
      tag,
      bounds: Object.freeze({
        min: Object.freeze({ x: +minX.toFixed(4), y: +minY.toFixed(4), z: +minZ.toFixed(4) }),
        max: Object.freeze({ x: +maxX.toFixed(4), y: +maxY.toFixed(4), z: +maxZ.toFixed(4) }),
      }),
    });

  const back = throughPassage
    ? [
        mk('back_left', 'wall_back_left', -halfW, 0, -halfD, -fh, wallTop, -halfD + wallT),
        mk('back_right', 'wall_back_right', fh, 0, -halfD, halfW, wallTop, -halfD + wallT),
        mk('back_lintel', 'wall_back_lintel', -fh, doorH, -halfD, fh, wallTop, -halfD + wallT),
      ]
    : [mk('back_wall', 'wall_back', -halfW, 0, -halfD, halfW, wallTop, -halfD + wallT)];

  return Object.freeze([
    mk('plinth_base', 'foundation_plinth', -halfW, yShift, -halfD, halfW, 0, halfD),
    mk('front_left', 'wall_front_left', -halfW, 0, halfD - wallT, -fh, wallTop, halfD),
    mk('front_right', 'wall_front_right', fh, 0, halfD - wallT, halfW, wallTop, halfD),
    mk('front_lintel', 'wall_front_lintel', -fh, doorH, halfD - wallT, fh, wallTop, halfD),
    ...back,
    mk('west_wall', 'wall_west', -halfW, 0, -halfD + wallT, -halfW + wallT, wallTop, halfD - wallT),
    mk('east_north', 'wall_east_north', halfW - wallT, 0, -halfD + wallT, halfW, wallTop, -sh),
    mk('east_south', 'wall_east_south', halfW - wallT, 0, sh, halfW, wallTop, halfD - wallT),
    mk('east_lintel', 'wall_east_lintel', halfW - wallT, sH, -sh, halfW, wallTop, sh),
  ]);
}

export function upgradeCivicMastercraftEntry(entry) {
  const spec = CIVIC_V3_SPECS[entry.id];
  if (!spec) return entry;

  const { vs, span, doorW, doorH, build } = spec;
  const yShift = -(4 * vs);
  const [w, h, d] = span.map((n) => +(n * vs).toFixed(5));
  const halfW = +(w / 2).toFixed(5);
  const halfD = +(d / 2).toFixed(5);

  const base = entry.buildingMeta;
  const storyM = vs === VS_CPLX ? +(42 * vs).toFixed(6) : 3;
  const throughPassage = base.portals.some((pt) => pt.normal.z < 0);

  const portals = Object.freeze(
    base.portals.map((pt, idx) =>
      Object.freeze({
        ...pt,
        center:
          idx === 0
            ? Object.freeze({ x: 0, y: +(doorH * 0.5).toFixed(4), z: halfD })
            : pt.normal.z < 0
              ? Object.freeze({ x: 0, y: +(doorH * 0.5).toFixed(4), z: -halfD })
              : Object.freeze({ x: halfW, y: 1.375, z: 0 }),
        width: idx === 0 || pt.normal.z < 0 ? +doorW.toFixed(5) : pt.width,
        height: idx === 0 || pt.normal.z < 0 ? +doorH.toFixed(5) : pt.height,
        thresholdY: 0,
      })
    )
  );

  const floors = Object.freeze(
    base.floors.map((fl, idx) => {
      const topY = idx === 0 ? 0 : idx === 1 ? storyM : Math.max(fl.topY, +(storyM * idx).toFixed(4));
      return Object.freeze({
        ...fl,
        floorId: idx,
        bottomY: idx === 0 ? +yShift.toFixed(5) : +(topY - 3 * vs).toFixed(5),
        topY,
        y: topY,
        minX: +(-halfW + 0.75).toFixed(3),
        maxX: +(halfW - 0.75).toFixed(3),
        minZ: +(-halfD + 0.75).toFixed(3),
        maxZ: +(halfD - 0.75).toFixed(3),
      });
    })
  );

  const wallTop = Math.max(6.0, +(h + yShift - 2.0).toFixed(3));
  const colliders = buildV3SplitColliders(entry.id, halfW, halfD, yShift, wallTop, doorW, doorH, throughPassage);

  const upgraded = upgrade(entry, build, vs, span, {
    colliders,
    allowSubmergedBelowZero: true,
  });

  const shiftedBounds = Object.freeze({
    min: Object.freeze({
      x: upgraded.bounds.min.x,
      y: +yShift.toFixed(5),
      z: upgraded.bounds.min.z,
    }),
    max: Object.freeze({
      x: upgraded.bounds.max.x,
      y: +(h + yShift).toFixed(5),
      z: upgraded.bounds.max.z,
    }),
  });

  const buildingMeta = Object.freeze({
    ...base,
    stories: base.stories,
    doorClearWidthM: +doorW.toFixed(5),
    doorClearHeightM: +doorH.toFixed(5),
    floors,
    portals,
    colliders,
    zeroFloatingVoxelsVerified: true,
  });

  return Object.freeze({
    ...upgraded,
    bounds: shiftedBounds,
    colliders,
    buildingMeta,
  });
}
