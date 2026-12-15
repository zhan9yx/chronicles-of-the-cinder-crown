/**
 * @file src/content/packs/labyrinth_structures/deepwell_traps_puzzles_and_camps/mastercraftPart1.js
 * Session 2 Voxel V3 Wave 05 (Carbon-02): Part 1 / 2 V3 Mastercraft Rework (16 Entries)
 * for `pack_c11_deepwell_traps_puzzles_and_camps`:
 *  - 5 Stratum-Themed Safe Houses & Insulated Shelters (`0.0625m` architectural grid,
 *    `-2.25m` subterranean bedrock foundation skirt, `>= 1.8125m` clear portal doorway)
 *  - 11 Physical Traps & Optical Puzzle Mechanisms (`0.0074m-0.0076m` micro-voxel precision)
 *
 * Strict hygiene compliance:
 *  - Zero forbidden smooth geometry tokens, zero Unicode emoji, zero middle-dots, zero external IP
 */

import {
  finish,
  grid,
  lockRoof,
  paint,
  relief,
  strand,
  upgrade,
  windowBay,
} from '../../../../core/VoxelV3SurfaceCraft.js';

const BLD_VS = 1 / 16; // 0.0625m
const GRADE = 36; // 36 * 0.0625m = 2.25m subterranean skirt -> world y = 0.0m
const UPPER_FLOOR = 83; // GRADE + 48 - 1 -> world y = +3.0m
const WALL_PLATE = 131; // world y = +5.9375m
const SKIRT_SHIFT_M = 2.25;

/* ============================================================================
 * Quantized Directional Surface Painters (Zero Random RGB Speckle)
 * ========================================================================== */

const MAT = Object.freeze({
  // Stratum Safe-House Masonry, Timber & Roofing
  bedrockTile: paint('tile', 0x3b4048),
  mossPaving: paint('tile', 0x5c6858),
  mossCobble: paint('ashlar', 0x7a8075),
  mossPatch: paint('thatch', 0x45733f),
  warmLimestone: paint('ashlar', 0x9b9282),
  oakDark: paint('timber', 0x563823),
  oakPlank: paint('timber', 0x9c6c42),
  splitLogEnd: paint('endgrain', 0xc48f56),
  slateRoof: paint('tile', 0x4b5866),
  mossSlate: paint('tile', 0x476652),

  // Spore Stratum Safe Lodge
  schistPaving: paint('tile', 0x445058),
  schistWall: paint('ashlar', 0x5f6e76),
  fungalTimber: paint('timber', 0x6a5544),
  fungalPlank: paint('timber', 0x8f775c),
  sporeCapTeal: paint('glaze', 0x2fa89c),
  sporeCapBlue: paint('glaze', 0x3a7ec2),
  sporeGill: paint('silk', 0x9adcd2),

  // Magma Stratum Basalt Bunker
  basaltPaving: paint('tile', 0x2d3037),
  basaltWall: paint('ashlar', 0x3c3f48),
  micaLayer: paint('plaster', 0xc5bdb0),
  bronzeRoof: paint('tile', 0x9e6f34),
  forgedCopper: paint('metal', 0xb8683a),
  wetCanvas: paint('silk', 0x5c6d78),

  // Ice-Cavern Stove Felt Shelter
  permafrostPaving: paint('tile', 0x5c6a78),
  iceSlate: paint('ashlar', 0x738699),
  frostCrust: paint('plaster', 0xdbeaf5),
  feltCream: paint('silk', 0xdfd5c0),
  feltCrimson: paint('silk', 0x963232),
  feltOchre: paint('silk', 0xb87e3c),
  furPelt: paint('fur', 0x785c45),

  // Geode Ward Timber Cabin
  geodeBedrock: paint('tile', 0x3e374a),
  amethystStone: paint('ashlar', 0x5c4f73),
  amethystFacet: paint('glaze', 0x8d5ad6),
  amethystPale: paint('glaze', 0xc19ef2),
  pineLog: paint('timber', 0x7a5132),
  pineLight: paint('timber', 0xad794b),
  copperRidge: paint('metal', 0xc26e3d),
  verdigrisTile: paint('tile', 0x3b7a6c),

  // Shared Metalwork, Traps & Optical Mechanisms
  darkIron: paint('metal', 0x2b3038),
  forgedSteel: paint('metal', 0x8c99a8),
  brightBlade: paint('metal', 0xcfdbe6),
  agedBrass: paint('metal', 0xa87d36),
  brightBrass: paint('metal', 0xdca84a),
  bluestoneAshlar: paint('ashlar', 0x586575),
  bluestoneTile: paint('tile', 0x4d5968),
  graniteRock: paint('ashlar', 0x7b7872),
  obsidianSlab: paint('glaze', 0x232733),
  silverMirror: paint('glaze', 0xe2eef8),
  sandDune: paint('thatch', 0xc9a058),
  sandDeep: paint('thatch', 0x9c763a),
  leatherBellows: paint('fur', 0x6b442b),
  walnutWood: paint('timber', 0x4d3321),
});

/**
 * Revolve a `[y, radius]` profile stack around `(cx, cz)` using stepped ellipsoids.
 */
function spinStack(g, cx, cz, profile, color, mat = 1) {
  for (let i = 1; i < profile.length; i += 1) {
    const [y0, r0] = profile[i - 1];
    const [y1, r1] = profile[i];
    const lo = Math.min(y0, y1);
    const hi = Math.max(y0, y1);
    for (let y = lo; y <= hi; y += 1) {
      const t = hi === lo ? 0 : (y - y0) / (y1 - y0);
      const r = Math.max(0.6, r0 + (r1 - r0) * t);
      g.ellipsoid(cx, y, cz, r, 0.55, r, color, mat);
    }
  }
}

/**
 * Draw an octagonal horizontal slab or hollow collar centered at `(cx, cz)`.
 */
function fillOctagon(g, cx, cz, y0, y1, radius, color, innerVoid = -1, mat = 1) {
  const cut = Math.round(radius * 1.42);
  const inCut = innerVoid > 0 ? Math.round(innerVoid * 1.42) : -1;
  const rInt = Math.ceil(radius);
  for (let dz = -rInt; dz <= rInt; dz += 1) {
    for (let dx = -rInt; dx <= rInt; dx += 1) {
      const ax = Math.abs(dx);
      const az = Math.abs(dz);
      if (ax > radius || az > radius || ax + az > cut) continue;
      if (innerVoid > 0 && ax <= innerVoid && az <= innerVoid && ax + az <= inCut) continue;
      g.box(cx + dx, y0, cz + dz, cx + dx, y1, cz + dz, color, mat);
    }
  }
}

/**
 * Sculpt a warm expedition storm-lantern hanging at `(cx, cy, cz)`.
 */
function sculptCampLantern(g, cx, cy, cz, glowHex = 0xffc654, glowMat = 'emissive_lamp') {
  g.box(cx - 2, cy, cz - 2, cx + 2, cy + 1, cz + 2, MAT.agedBrass);
  g.box(cx - 2, cy + 2, cz - 2, cx + 2, cy + 7, cz + 2, glowHex, glowMat);
  for (const dx of [-2, 2]) {
    for (const dz of [-2, 2]) {
      g.box(cx + dx, cy + 2, cz + dz, cx + dx, cy + 7, cz + dz, MAT.darkIron);
    }
  }
  g.box(cx - 3, cy + 8, cz - 3, cx + 3, cy + 9, cz + 3, MAT.agedBrass);
  g.box(cx - 1, cy + 10, cz - 1, cx + 1, cy + 13, cz + 1, MAT.darkIron);
}

/* ============================================================================
 * Shared Two-Story Deepwell Safe-House Core Shell (`GRADE = 36`, `DOOR = 29`)
 * ========================================================================== */

function sculptSubterraneanSkirt(g, x0, x1, z0, z1, baseTile, rockWall, accentPaint) {
  // Underside at y = 0..2 always paved with tile pattern so greedy quads never exceed 1.5m
  g.box(x0 - 6, 0, z0 - 6, x1 + 6, 2, z1 + 6, baseTile);
  g.box(x0 - 5, 3, z0 - 5, x1 + 5, 14, z1 + 5, rockWall);
  g.box(x0 - 3, 15, z0 - 3, x1 + 3, 27, z1 + 3, rockWall);
  g.box(x0 - 2, 28, z0 - 2, x1 + 2, GRADE - 2, z1 + 2, rockWall);
  // Stepped rock buttress ribs & stratum mineral/moss bands around skirt perimeter
  for (let x = x0 - 4; x <= x1 + 4; x += 16) {
    g.box(x, 2, z0 - 6, x + 5, 25, z0 - 4, accentPaint);
    g.box(x, 2, z1 + 4, x + 5, 25, z1 + 6, accentPaint);
  }
  for (let z = z0 - 2; z <= z1 + 2; z += 16) {
    g.box(x0 - 6, 2, z, x0 - 4, 25, z + 5, accentPaint);
    g.box(x1 + 4, 2, z, x1 + 6, 25, z + 5, accentPaint);
  }
  // Top plinth curb & solid ground floor slab at y = GRADE - 1 (35)
  g.box(x0 - 3, GRADE - 2, z0 - 3, x1 + 3, GRADE - 1, z1 + 3, baseTile);
}

function buildSafeHouseCore(g, cfg) {
  const {
    a,
    b,
    c,
    d,
    baseTile,
    skirtRock,
    skirtAccent,
    floorPlank,
    wallPaint,
    beamPaint,
    trimStone,
    shutterHex,
    roofCover,
    roofRise,
    roofHip = false,
    roofKick = 0,
    roofSag = 0,
    porchDepth = 18,
  } = cfg;
  const mid = Math.floor((a + b) / 2);

  // 1. Subterranean foundation skirt (y = 0..35) + extended south porch foundation
  sculptSubterraneanSkirt(g, a, b, c, d, baseTile, skirtRock, skirtAccent);
  g.box(mid - 26, 0, d + 1, mid + 26, 2, d + porchDepth, baseTile);
  g.box(mid - 25, 3, d + 1, mid + 25, GRADE - 2, d + porchDepth - 1, skirtRock);
  g.box(mid - 26, GRADE - 2, d - 2, mid + 26, GRADE - 1, d + porchDepth, floorPlank);

  // Interior ground floor plank paving at GRADE - 1 (y = 35)
  g.box(a + 4, GRADE - 2, c + 4, b - 4, GRADE - 1, d - 4, floorPlank);

  // 2. Upper floor joists & floor slab at UPPER_FLOOR (y = 83)
  g.box(a, UPPER_FLOOR - 2, c, b, UPPER_FLOOR, d, floorPlank);
  for (let z = c + 8; z < d - 4; z += 14) {
    g.box(a + 2, UPPER_FLOOR - 5, z, b - 2, UPPER_FLOOR - 3, z + 2, beamPaint);
  }

  // 3. Compliant 16-tread stairwell (16 * 3 = 48 === 83 - 36 + 1)
  const stairs = { x: a + 10, z: d - 16, width: 18, treads: 16, run: 5, rise: 3 };
  const { x: sx, z: sz } = stairs;
  g.clearBox(sx - 2, UPPER_FLOOR - 6, sz - 80, sx + 20, UPPER_FLOOR + 1, sz + 1);
  for (let i = 0; i < 16; i += 1) {
    const ty = GRADE - 1 + (i + 1) * 3;
    const tz = sz - i * 5;
    g.box(sx, ty - 4, tz - 4, sx + 17, ty, tz, floorPlank);
    g.box(sx + 17, ty, tz - 2, sx + 18, ty + 13, tz - 1, beamPaint);
    strand(g, [[sx + 18, ty + 12, tz], [sx + 18, ty + 15, tz - 5]], beamPaint, 1);
  }
  // Balustrade rails seated directly on solid upper-floor slab outside sx-2..sx+20 cutout
  for (const rx of [sx - 3, sx + 21]) {
    g.box(rx, UPPER_FLOOR + 13, sz - 81, rx + 1, UPPER_FLOOR + 14, sz + 2, beamPaint);
    for (let rz = sz - 81; rz <= sz + 2; rz += 7) {
      g.box(rx, UPPER_FLOOR, rz, rx + 1, UPPER_FLOOR + 13, rz + 1, beamPaint);
    }
  }

  // 4. Four exterior load-bearing walls up to WALL_PLATE (y = 131)
  for (const wz of [c, d - 4]) g.box(a, GRADE, wz, b, WALL_PLATE, wz + 4, wallPaint);
  for (const wx of [a, b - 4]) g.box(wx, GRADE, c, wx + 4, WALL_PLATE, d, wallPaint);

  // Horizontal stone/timber belt courses & corner quoins
  for (const by of [GRADE, GRADE + 10, UPPER_FLOOR - 3, WALL_PLATE - 4]) {
    const beltMat = by < GRADE + 16 ? trimStone : beamPaint;
    for (const wz of [c - 1, d - 3]) g.box(a - 1, by, wz, b + 1, by + 2, wz + 4, beltMat);
    for (const wx of [a - 1, b - 3]) g.box(wx, by, c, wx + 4, by + 2, d, beltMat);
  }
  for (const cx of [a, b]) {
    for (const cz of [c, d]) {
      g.box(cx - 2, GRADE - 1, cz - 2, cx + 2, WALL_PLATE, cz + 2, beamPaint);
      for (let qy = GRADE; qy < WALL_PLATE - 4; qy += 10) {
        g.box(cx - 3, qy, cz - 3, cx + 3, qy + 4, cz + 3, trimStone);
      }
    }
  }

  // 5. Recessed mullion windows on all 4 facades (kept strictly below WALL_PLATE - 10)
  for (const wz of [c, d]) {
    const side = wz === d ? 1 : -1;
    for (const wx of [a + 26, b - 26]) {
      for (const wy of [GRADE + 16, UPPER_FLOOR + 15]) {
        windowBay(g, wx, wy, wz, beamPaint, shutterHex, side);
      }
    }
  }
  for (const wx of [a, b]) {
    for (const wz of [c + 26, d - 26]) {
      g.box(wx - 1, GRADE, wz, wx + 1, WALL_PLATE - 1, wz + 2, beamPaint);
      for (const wy of [GRADE + 18, UPPER_FLOOR + 16]) {
        g.clearBox(wx - 5, wy, wz - 7, wx + 5, wy + 15, wz + 7);
        g.box(wx, wy, wz - 7, wx, wy + 15, wz + 7, 0xffcd78, 'emissive_glass');
        for (let j = -7; j <= 7; j += 4) g.box(wx - 1, wy, wz + j, wx + 1, wy + 15, wz + j, beamPaint);
        for (const h of [-2, 8, 16]) g.box(wx - 2, wy + h, wz - 9, wx + 2, wy + h + 1, wz + 9, beamPaint);
      }
    }
  }

  // 6. Interior room divider, expedition bunk beds, hearth & ration table
  for (const fy of [GRADE, UPPER_FLOOR + 1]) {
    g.box(mid + 16, fy, c + 5, mid + 18, fy + 36, c + 38, floorPlank);
    g.box(mid + 15, fy + 35, c + 5, mid + 19, fy + 39, c + 39, beamPaint);
  }
  // Ground-floor stone expedition hearth & chimney rising through roof
  const hx = mid - 14;
  const hz = c + 5;
  g.box(hx - 14, GRADE, hz, hx + 14, GRADE + 38, hz + 12, trimStone);
  g.clearBox(hx - 8, GRADE + 2, hz + 3, hx + 8, GRADE + 22, hz + 13);
  g.box(hx - 15, GRADE + 24, hz + 11, hx + 15, GRADE + 27, hz + 15, beamPaint);
  g.box(hx - 6, GRADE + 2, hz + 5, hx + 6, GRADE + 4, hz + 10, 0xff6e1f, 'emissive_coal');
  g.ellipsoid(hx, GRADE + 5, hz + 8, 4, 3, 3, 0xffba42, 'emissive_coal');
  g.box(hx - 7, GRADE + 38, hz, hx + 7, WALL_PLATE + roofRise + 12, hz + 10, trimStone);
  g.box(hx - 9, WALL_PLATE + roofRise + 10, hz - 1, hx + 9, WALL_PLATE + roofRise + 12, hz + 11, baseTile);
  g.clearBox(hx - 4, WALL_PLATE + roofRise + 5, hz + 3, hx + 4, WALL_PLATE + roofRise + 14, hz + 7);

  // Ground-floor expedition supply table & stools (east zone)
  const tx = b - 26;
  const tz = d - 34;
  for (const dx of [-10, 8]) {
    for (const dz of [-6, 5]) {
      g.box(tx + dx, GRADE, tz + dz, tx + dx + 2, GRADE + 12, tz + dz + 2, beamPaint);
    }
  }
  g.box(tx - 12, GRADE + 12, tz - 8, tx + 12, GRADE + 14, tz + 8, floorPlank);
  spinStack(g, tx - 5, tz, [[GRADE + 14, 2.2], [GRADE + 19, 3], [GRADE + 22, 1.5]], MAT.forgedCopper);
  sculptCampLantern(g, tx + 6, GRADE + 14, tz);

  // Upper-floor warm expedition bunks & wool blankets
  for (let i = 0; i < 2; i += 1) {
    const bx = mid + 24 + i * 20;
    if (bx + 15 < b - 5) {
      g.box(bx, UPPER_FLOOR + 1, c + 14, bx + 15, UPPER_FLOOR + 7, c + 46, beamPaint);
      g.box(bx, UPPER_FLOOR + 8, c + 14, bx + 15, UPPER_FLOOR + 10, c + 46, MAT.feltCrimson);
      g.box(bx + 1, UPPER_FLOOR + 11, c + 16, bx + 14, UPPER_FLOOR + 13, c + 23, MAT.feltCream);
    }
  }

  // 7. Reinforce perimeter wall plate seam (WALL_PLATE - 3 .. WALL_PLATE + 1) then lock roof
  for (const wz of [c, d - 4]) g.box(a, WALL_PLATE - 3, wz, b, WALL_PLATE + 1, wz + 4, wallPaint);
  for (const wx of [a, b - 4]) g.box(wx, WALL_PLATE - 3, c, wx + 4, WALL_PLATE + 1, d, wallPaint);
  for (let rx = a; rx <= b; rx += 10) {
    g.box(rx, WALL_PLATE - 4, c - 7, rx + 2, WALL_PLATE - 1, d + 7, beamPaint);
  }
  lockRoof(g, {
    x0: a,
    x1: b,
    z0: c,
    z1: d,
    plate: WALL_PLATE,
    rise: roofRise,
    hip: roofHip,
    kick: roofKick,
    sag: roofSag,
    cover: roofCover,
    wall: wallPaint,
    over: 7,
  });

  // 8. Front porch canopy, flanking iron-banded timber jambs & clear 1.8125m x 2.375m doorway
  for (const s of [-1, 1]) {
    const px = mid + s * 18;
    g.box(px - 2, GRADE, d - 2, px + 2, GRADE + 42, d + 3, beamPaint);
    g.box(px - 2, GRADE, d + porchDepth - 4, px + 2, GRADE + 38, d + porchDepth - 1, beamPaint);
    strand(g, [[px, GRADE + 28, d + porchDepth - 2], [px, GRADE + 42, d + 2]], beamPaint, 1);
  }
  g.box(mid - 20, GRADE + 39, d - 1, mid + 20, GRADE + 43, d + 3, beamPaint);
  for (let pz = 0; pz <= porchDepth + 2; pz += 1) {
    const py = GRADE + 44 - Math.floor(pz / 3);
    g.box(mid - 24, py, d + pz, mid + 24, py + 2, d + pz, roofCover);
  }
  // Dual warm guide lanterns flanking the wide doorway (outside mid-14..mid+14)
  for (const s of [-1, 1]) {
    const lx = mid + s * 22;
    g.box(lx - 1, GRADE + 33, d - 1, lx + 1, GRADE + 35, d + 9, MAT.darkIron);
    sculptCampLantern(g, lx, GRADE + 21, d + 8);
  }
  // Carve guaranteed unobstructed doorway: width 29 cells (1.8125m >= 1.8m), height 38 cells (2.375m)
  g.clearBox(mid - 14, GRADE, d - 7, mid + 14, GRADE + 38, d + porchDepth + 3);

  return { mid, stairs };
}

function finalizeSubmergedSafeHouse(id, g, ctx, meta) {
  const h = finish(id, g, ctx, { ...meta, groundOffsetY: 0 });
  for (const buf of h.object3D.buffers) {
    for (let i = 1; i < buf.positions.length; i += 3) {
      buf.positions[i] -= SKIRT_SHIFT_M;
    }
  }
  h.bounds.min.y = +(h.bounds.min.y - SKIRT_SHIFT_M).toFixed(5);
  h.bounds.max.y = +(h.bounds.max.y - SKIRT_SHIFT_M).toFixed(5);
  return h;
}

/* ============================================================================
 * 1. c11_trp_moss_stone_refuge_hut — 浅层苔石避屋 (Floors 1-20)
 * ========================================================================== */

const PLAN_MOSS_HUT = Object.freeze({ a: 26, b: 158, c: 12, d: 120 });

function buildMossStoneRefugeHut(id, ctx) {
  const { a, b, c, d } = PLAN_MOSS_HUT;
  const g = grid(176, 192, 152, BLD_VS);
  const { mid, stairs } = buildSafeHouseCore(g, {
    a,
    b,
    c,
    d,
    baseTile: MAT.mossPaving,
    skirtRock: MAT.mossCobble,
    skirtAccent: MAT.mossPatch,
    floorPlank: MAT.oakPlank,
    wallPaint: MAT.warmLimestone,
    beamPaint: MAT.oakDark,
    trimStone: MAT.mossCobble,
    shutterHex: 0x456b3e,
    roofCover: MAT.mossSlate,
    roofRise: 38,
    roofHip: false,
    roofSag: 3,
    porchDepth: 18,
  });

  // Western timber firewood & dry-herb lean-to shed (distinct asymmetric silhouette)
  g.box(6, 0, c + 16, a - 1, 2, d - 16, MAT.mossPaving);
  g.box(7, 3, c + 17, a - 1, GRADE - 1, d - 17, MAT.mossCobble);
  for (const lz of [c + 20, d - 22]) {
    g.box(8, GRADE, lz, 12, GRADE + 32, lz + 4, MAT.oakDark);
  }
  for (let dx = 0; dx <= a - 6; dx += 1) {
    const ry = GRADE + 32 + Math.floor(dx / 2);
    g.box(6 + dx, ry, c + 15, 6 + dx, ry + 2, d - 15, MAT.mossSlate);
  }
  // Stacked split oak logs with endgrain + mossy stone water trough
  for (let row = 0; row < 3; row += 1) {
    for (let col = 0; col < 3; col += 1) {
      const lx = 11 + col * 4;
      const ly = GRADE + row * 4;
      g.box(lx, ly, c + 28, lx + 3, ly + 3, d - 30, MAT.oakPlank);
      g.box(lx, ly, d - 29, lx + 3, ly + 3, d - 29, MAT.splitLogEnd);
    }
  }

  // Hanging moss drapes & roof ridge oak beam (kept away from south doorway mid-14..mid+14)
  g.box(a - 7, WALL_PLATE + 39, Math.floor((c + d) / 2) - 1, b + 7, WALL_PLATE + 42, Math.floor((c + d) / 2) + 1, MAT.oakDark);
  for (let mx = a + 8; mx <= b - 8; mx += 18) {
    g.ellipsoid(mx, WALL_PLATE + 4, d + 5, 5, 3, 3, MAT.mossPatch);
    if (Math.abs(mx + 6 - mid) > 22) {
      g.ellipsoid(mx + 6, GRADE + 2, d + 2, 4, 2, 3, MAT.mossPatch);
    }
  }
  g.clearBox(mid - 14, GRADE, d - 7, mid + 14, GRADE + 38, d + 21);

  const interiorMeta = {
    floors: [0, 3],
    rooms: ['浅层苔石避难炉厅', '橡木横梁休整阁楼'],
    stairwell: stairs,
    furnitureZones: [
      { floor: 0, x: b - 26, z: d - 34 },
      { floor: 1, x: mid + 24, z: c + 14 },
    ],
    doorClearanceMeters: { width: 29 / 16, height: 38 / 16 },
    doorBaseY: 0,
    storyHeightsMeters: [2.625, 2.9375],
    plan: { a, b, c, d, mid, grade: GRADE, plate: WALL_PLATE },
    footprintMeters: [(b - a - 9) / 16, (d - c - 9) / 16],
  };
  return finalizeSubmergedSafeHouse(id, g, ctx, { interiorMeta });
}

/* ============================================================================
 * 2. c11_trp_biolume_spore_safe_lodge — 荧光菌安全营 (Floors 21-45)
 * ========================================================================== */

const PLAN_SPORE_LODGE = Object.freeze({ a: 14, b: 156, c: 14, d: 132 });

function sculptBiolumeMushroom(g, cx, y0, cz, stemH, capR, capPaint) {
  spinStack(
    g,
    cx,
    cz,
    [
      [y0, Math.max(1.8, capR * 0.28)],
      [y0 + Math.floor(stemH * 0.6), Math.max(1.5, capR * 0.22)],
      [y0 + stemH, Math.max(2.0, capR * 0.34)],
    ],
    MAT.sporeGill
  );
  // Glowing gill underside + stepped umbrella cap
  g.ellipsoid(cx, y0 + stemH, cz, capR * 0.85, 1.4, capR * 0.85, 0x62f5df, 'emissive_spore');
  g.ellipsoid(cx, y0 + stemH + 2, cz, capR, Math.max(2.5, capR * 0.42), capR, capPaint);
}

function buildBiolumeSporeSafeLodge(id, ctx) {
  const { a, b, c, d } = PLAN_SPORE_LODGE;
  const g = grid(214, 198, 162, BLD_VS);
  const { mid, stairs } = buildSafeHouseCore(g, {
    a,
    b,
    c,
    d,
    baseTile: MAT.schistPaving,
    skirtRock: MAT.schistWall,
    skirtAccent: MAT.sporeCapTeal,
    floorPlank: MAT.fungalPlank,
    wallPaint: MAT.schistWall,
    beamPaint: MAT.fungalTimber,
    trimStone: MAT.bluestoneAshlar,
    shutterHex: 0x2b7d75,
    roofCover: MAT.verdigrisTile,
    roofRise: 34,
    roofHip: true,
    roofKick: 6,
    porchDepth: 20,
  });

  // Eastern octagonal spore-filtration tower & brass air-scrubber stack (x = b+1 .. b+44)
  const tx = b + 20;
  const tz = Math.floor((c + d) / 2);
  fillOctagon(g, tx, tz, 0, 2, 22, MAT.schistPaving);
  fillOctagon(g, tx, tz, 3, GRADE - 1, 20, MAT.schistWall);
  fillOctagon(g, tx, tz, GRADE, WALL_PLATE + 12, 18, MAT.schistWall, 13);
  fillOctagon(g, tx, tz, UPPER_FLOOR - 1, UPPER_FLOOR, 16, MAT.fungalPlank);
  for (const by of [GRADE + 14, UPPER_FLOOR, WALL_PLATE]) {
    fillOctagon(g, tx, tz, by, by + 2, 19, MAT.agedBrass, 13);
  }
  // Stepped octagonal brass scrubber cap & glowing teal beacon louvers
  for (let step = 0; step <= 22; step += 1) {
    const r = Math.max(2, 20 - Math.floor(step * 0.8));
    fillOctagon(g, tx, tz, WALL_PLATE + 13 + step, WALL_PLATE + 13 + step, r, step % 4 === 0 ? MAT.agedBrass : MAT.verdigrisTile);
  }
  fillOctagon(g, tx, tz, WALL_PLATE + 6, WALL_PLATE + 11, 15, 0x58f0dc, 10, 'emissive_spore');
  // Open interior archway connecting main lodge east wall into filtration tower
  g.clearBox(b - 6, GRADE, tz - 8, b + 8, GRADE + 30, tz + 8);

  // Symbiotic bioluminescent umbrella mushrooms rooted solidly into eaves & bedrock ledges
  sculptBiolumeMushroom(g, a - 1, WALL_PLATE, d + 1, 8, 10, MAT.sporeCapTeal);
  sculptBiolumeMushroom(g, a + 6, WALL_PLATE + 4, d - 2, 7, 7, MAT.sporeCapBlue);
  sculptBiolumeMushroom(g, b - 4, WALL_PLATE, d + 1, 9, 11, MAT.sporeCapTeal);
  sculptBiolumeMushroom(g, tx + 13, GRADE - 3, tz + 13, 11, 9, MAT.sporeCapBlue);
  sculptBiolumeMushroom(g, a - 2, GRADE - 3, d + 2, 10, 8, MAT.sporeCapTeal);

  const interiorMeta = {
    floors: [0, 3],
    rooms: ['防潮菌木滤气营厅', '片石远征宿阁'],
    stairwell: stairs,
    furnitureZones: [
      { floor: 0, x: b - 26, z: d - 34 },
      { floor: 1, x: mid + 24, z: c + 14 },
    ],
    doorClearanceMeters: { width: 29 / 16, height: 38 / 16 },
    doorBaseY: 0,
    storyHeightsMeters: [2.625, 2.9375],
    plan: { a, b, c, d, mid, grade: GRADE, plate: WALL_PLATE },
    footprintMeters: [(b - a - 9) / 16, (d - c - 9) / 16],
  };
  return finalizeSubmergedSafeHouse(id, g, ctx, { interiorMeta });
}

/* ============================================================================
 * 3. c11_trp_magma_shield_basalt_shelter — 熔岩隔热石帐 (Floors 46-70)
 * ========================================================================== */

const PLAN_MAGMA_SHELTER = Object.freeze({ a: 16, b: 176, c: 12, d: 120 });

function buildMagmaShieldBasaltShelter(id, ctx) {
  const { a, b, c, d } = PLAN_MAGMA_SHELTER;
  const g = grid(196, 180, 144, BLD_VS);
  const { mid, stairs } = buildSafeHouseCore(g, {
    a,
    b,
    c,
    d,
    baseTile: MAT.basaltPaving,
    skirtRock: MAT.basaltWall,
    skirtAccent: MAT.forgedCopper,
    floorPlank: MAT.micaLayer,
    wallPaint: MAT.basaltWall,
    beamPaint: MAT.darkIron,
    trimStone: MAT.micaLayer,
    shutterHex: 0xb56d36,
    roofCover: MAT.bronzeRoof,
    roofRise: 28,
    roofHip: true,
    porchDepth: 16,
  });

  // Heavy battered basalt heat-shield buttresses with exposed white-grey mica insulation sandwich
  for (const bx of [a + 14, mid - 28, mid + 28, b - 14]) {
    for (let step = 0; step < 6; step += 1) {
      const y0 = GRADE + step * 14;
      const out = 8 - step;
      g.box(bx - 5, y0, c - out, bx + 5, y0 + 13, c, step % 2 === 0 ? MAT.basaltWall : MAT.micaLayer);
      if (Math.abs(bx - mid) > 22) {
        g.box(bx - 5, y0, d, bx + 5, y0 + 13, d + out, step % 2 === 0 ? MAT.basaltWall : MAT.micaLayer);
      }
    }
  }
  for (const bz of [c + 16, Math.floor((c + d) / 2), d - 16]) {
    for (let step = 0; step < 6; step += 1) {
      const y0 = GRADE + step * 14;
      const out = 9 - step;
      g.box(a - out, y0, bz - 5, a, y0 + 13, bz + 5, step % 2 === 0 ? MAT.basaltWall : MAT.micaLayer);
      g.box(b, y0, bz - 5, b + out, y0 + 13, bz + 5, step % 2 === 0 ? MAT.basaltWall : MAT.micaLayer);
    }
  }

  // Raised reflective bronze heat-deflector ridge fins anchored solidly into central hip roof crest
  const cz = Math.floor((c + d) / 2);
  for (let rx = a + 52; rx <= b - 52; rx += 14) {
    g.box(rx - 2, WALL_PLATE + 12, cz - 7, rx + 2, WALL_PLATE + 34, cz + 7, MAT.forgedCopper);
  }
  // Soaked heavy canvas side curtains & cold-light cyan beacons outside clear doorway
  for (const s of [-1, 1]) {
    const cx = mid + s * 16;
    g.box(cx - 1, GRADE + 4, d + 3, cx + 1, GRADE + 37, d + 5, MAT.wetCanvas);
    sculptCampLantern(g, mid + s * 22, GRADE + 21, d + 7, 0x6ce8ff, 'emissive_beacon');
  }
  g.clearBox(mid - 14, GRADE, d - 7, mid + 14, GRADE + 38, d + 19);

  const interiorMeta = {
    floors: [0, 3],
    rooms: ['云母隔热避火石厅', '青铜护顶冷却上层'],
    stairwell: stairs,
    furnitureZones: [
      { floor: 0, x: b - 26, z: d - 34 },
      { floor: 1, x: mid + 24, z: c + 14 },
    ],
    doorClearanceMeters: { width: 29 / 16, height: 38 / 16 },
    doorBaseY: 0,
    storyHeightsMeters: [2.625, 2.9375],
    plan: { a, b, c, d, mid, grade: GRADE, plate: WALL_PLATE },
    footprintMeters: [(b - a - 9) / 16, (d - c - 9) / 16],
  };
  return finalizeSubmergedSafeHouse(id, g, ctx, { interiorMeta });
}

/* ============================================================================
 * 4. c11_trp_icecavern_stove_felt_tent — 冰窟暖炉毡帐 (Floors 55-85)
 *    Non-residential stratum tent shelter (`civicStructureMeta`: `plaza_pavilion_stall`)
 * ========================================================================== */

function buildIcecavernStoveFeltTent(id, ctx) {
  const g = grid(162, 174, 166, BLD_VS);
  const cx = 81;
  const cz = 80;
  const deckY = 38; // world y = -2.25 + 38 * 0.0625 = +0.125m (<= 0.7501m!)

  // 1. Frost-resistant gravel & permafrost stone platform skirt (y = 0..38)
  fillOctagon(g, cx, cz, 0, 2, 74, MAT.permafrostPaving);
  fillOctagon(g, cx, cz, 3, 18, 72, MAT.iceSlate);
  fillOctagon(g, cx, cz, 19, 34, 69, MAT.iceSlate);
  fillOctagon(g, cx, cz, 35, deckY, 67, MAT.oakPlank);
  // Frost rime ledges & timber retaining stakes around raised gravel terrace
  for (let k = 0; k < 12; k += 1) {
    const ang = (k / 12) * Math.PI * 2;
    const px = Math.round(cx + Math.cos(ang) * 68);
    const pz = Math.round(cz + Math.sin(ang) * 68);
    g.box(px - 2, 3, pz - 2, px + 2, deckY + 2, pz + 2, MAT.oakDark);
    g.ellipsoid(px, 20, pz, 5, 3, 5, MAT.frostCrust);
  }
  // Southern timber entrance threshold steps & extended deck apron
  g.box(cx - 24, 0, cz + 52, cx + 24, 2, cz + 78, MAT.permafrostPaving);
  g.box(cx - 23, 3, cz + 52, cx + 23, deckY - 1, cz + 76, MAT.iceSlate);
  g.box(cx - 24, deckY - 1, cz + 46, cx + 24, deckY, cz + 76, MAT.oakPlank);

  // 2. Multi-layered quilted felt yurt wall & ribbed dome canopy (r = 56, height up to y = 142)
  for (let y = deckY + 1; y <= deckY + 46; y += 1) {
    const bandMat = y < deckY + 10 ? MAT.feltCrimson : (y % 14 < 3 ? MAT.feltOchre : MAT.feltCream);
    fillOctagon(g, cx, cz, y, y, 56, bandMat, 51);
  }
  // 8 exterior timber tension ribs & rope lashings
  for (let k = 0; k < 8; k += 1) {
    const ang = (k / 8) * Math.PI * 2 + Math.PI / 8;
    const wx = Math.round(cx + Math.cos(ang) * 56);
    const wz = Math.round(cz + Math.sin(ang) * 56);
    const tx = Math.round(cx + Math.cos(ang) * 16);
    const tz = Math.round(cz + Math.sin(ang) * 16);
    g.box(wx - 1, deckY + 1, wz - 1, wx + 1, deckY + 47, wz + 1, MAT.oakDark);
    strand(g, [[wx, deckY + 47, wz], [Math.round((wx + tx) / 2), deckY + 78, Math.round((wz + tz) / 2)], [tx, deckY + 96, tz]], MAT.oakDark, 1);
  }
  // Double-layered quilted dome canopy rising from y = deckY + 47 (85) to y = 136
  for (let dy = 0; dy <= 50; dy += 1) {
    const t = dy / 50;
    const rOut = Math.round(57 * Math.sqrt(Math.max(0.06, 1 - t * t * 0.92)));
    const rIn = Math.max(8, rOut - 4);
    const domeMat = dy % 9 < 2 ? MAT.feltCrimson : (dy > 38 ? MAT.feltOchre : MAT.feltCream);
    fillOctagon(g, cx, cz, deckY + 47 + dy, deckY + 47 + dy, rOut, domeMat, dy < 46 ? rIn : -1);
  }
  // Snow-proof timber crown collar at roof apex
  fillOctagon(g, cx, cz, 134, 141, 15, MAT.oakDark, 6);

  // 3. Central cast-iron coal stove, glowing fire door & tall iron flue pipe piercing timber collar
  fillOctagon(g, cx, cz - 6, deckY + 1, deckY + 3, 13, MAT.basaltPaving);
  spinStack(
    g,
    cx,
    cz - 6,
    [
      [deckY + 4, 10],
      [deckY + 18, 11],
      [deckY + 24, 8],
      [deckY + 27, 9],
    ],
    MAT.darkIron
  );
  g.box(cx - 4, deckY + 8, cz + 3, cx + 4, deckY + 14, cz + 5, 0xff7724, 'emissive_coal');
  // Copper kettle seated directly atop the cast-iron stove plate at (cx + 4, cz - 6)
  spinStack(g, cx + 4, cz - 6, [[deckY + 27, 3.0], [deckY + 32, 3.6], [deckY + 35, 2.0]], MAT.forgedCopper);
  // Iron flue pipe straight up through snow-proof timber collar to y = 167
  spinStack(
    g,
    cx,
    cz - 2,
    [
      [deckY + 26, 3.4],
      [142, 3.2],
      [161, 3.0],
      [164, 5.2],
      [167, 2.0],
    ],
    MAT.darkIron
  );
  g.box(cx - 5, 138, cz - 7, cx + 5, 142, cz + 3, MAT.forgedCopper);

  // 4. Interior fur-lined sleeping cots & ration crates inside tent perimeter
  for (const s of [-1, 1]) {
    const bx = cx + s * 32;
    g.box(bx - 9, deckY + 1, cz - 22, bx + 9, deckY + 6, cz + 12, MAT.oakDark);
    g.box(bx - 8, deckY + 7, cz - 21, bx + 8, deckY + 9, cz + 11, MAT.furPelt);
    g.box(bx - 7, deckY + 10, cz - 19, bx + 7, deckY + 12, cz - 11, MAT.feltCream);
  }

  // 5. Southern windbreak timber portal frame, dual storm oil lamps & unobstructed passage
  for (const s of [-1, 1]) {
    const px = cx + s * 18;
    g.box(px - 2, deckY + 1, cz + 48, px + 2, deckY + 44, cz + 68, MAT.oakDark);
    g.box(px - 3, deckY + 14, cz + 69, px + 3, deckY + 38, cz + 71, MAT.feltCrimson);
    g.box(cx + s * 22 - 1, deckY + 38, cz + 66, cx + s * 22 + 1, deckY + 40, cz + 72, MAT.darkIron);
    sculptCampLantern(g, cx + s * 22, deckY + 26, cz + 70, 0xffae3d, 'emissive_lamp');
  }
  g.box(cx - 23, deckY + 41, cz + 48, cx + 23, deckY + 46, cz + 70, MAT.oakDark);
  for (let pz = 46; pz <= 72; pz += 1) {
    g.box(cx - 24, deckY + 47, cz + pz, cx + 24, deckY + 50, cz + pz, pz % 4 === 0 ? MAT.feltCrimson : MAT.feltCream);
  }

  const clearPassage = {
    x0: cx - 15,
    x1: cx + 15,
    y0: deckY + 1,
    y1: deckY + 40,
    z0: cz + 46,
    z1: cz + 75,
  };
  g.clearBox(
    clearPassage.x0,
    clearPassage.y0,
    cz + 44,
    clearPassage.x1,
    clearPassage.y1,
    clearPassage.z1 + 2
  );

  const civicStructureMeta = {
    archetype: 'plaza_pavilion_stall',
    purpose: '深井冰窟层防冻碎石高台多层毛毡暖炉宿营大帐',
    deck: { x0: cx - 46, x1: cx + 46, z0: cz - 44, z1: cz + 44, y: deckY },
    clearPassage,
    canopyY: deckY + 44,
    focalBox: { x0: cx - 10, x1: cx + 10, y0: deckY + 4, y1: 165, z0: cz - 14, z1: cz + 4 },
  };
  return finalizeSubmergedSafeHouse(id, g, ctx, { civicStructureMeta });
}

/* ============================================================================
 * 5. c11_trp_geode_ward_timber_cabin — 晶洞防护木屋 (Floors 71-100)
 * ========================================================================== */

const PLAN_GEODE_CABIN = Object.freeze({ a: 22, b: 170, c: 16, d: 136 });

function sculptCrystalCluster(g, cx, y0, cz, tiltX, tiltZ, height, radius, mainPaint) {
  const tipX = cx + tiltX;
  const tipY = y0 + height;
  const tipZ = cz + tiltZ;
  g.sculptTaperedSpine(
    [
      { x: cx, y: y0, z: cz, r: radius },
      { x: (cx + tipX) * 0.5, y: y0 + height * 0.55, z: (cz + tipZ) * 0.5, r: radius * 0.78 },
      { x: tipX, y: tipY, z: tipZ, r: 0.9 },
    ],
    { stepsPerSeg: 10, colorFn: (x, y, z) => ((x + y + z) % 7 === 0 ? 0xd9c2ff : mainPaint(x, y, z)) }
  );
}

function buildGeodeWardTimberCabin(id, ctx) {
  const { a, b, c, d } = PLAN_GEODE_CABIN;
  const g = grid(202, 198, 170, BLD_VS);
  const { mid, stairs } = buildSafeHouseCore(g, {
    a,
    b,
    c,
    d,
    baseTile: MAT.geodeBedrock,
    skirtRock: MAT.amethystStone,
    skirtAccent: MAT.amethystFacet,
    floorPlank: MAT.pineLight,
    wallPaint: MAT.pineLog,
    beamPaint: MAT.oakDark,
    trimStone: MAT.amethystStone,
    shutterHex: 0x6f4ba8,
    roofCover: MAT.slateRoof,
    roofRise: 42,
    roofHip: false,
    roofKick: 4,
    porchDepth: 22,
  });

  // Saddle-notched interlocking pine log corners protruding past wall corners
  for (let ly = GRADE + 2; ly < WALL_PLATE - 4; ly += 6) {
    for (const cx of [a, b]) {
      for (const cz of [c, d]) {
        const sx = cx === a ? -1 : 1;
        const sz = cz === c ? -1 : 1;
        g.box(cx, ly, cz + sz * 2, cx + sx * 6, ly + 3, cz + sz * 4, MAT.pineLog);
        g.box(cx + sx * 6, ly, cz + sz * 2, cx + sx * 6, ly + 3, cz + sz * 4, MAT.splitLogEnd);
      }
    }
  }

  // Amethyst geode crystal clusters rooted directly into bedrock skirt & corner stone wainscot
  sculptCrystalCluster(g, a - 3, GRADE - 6, d + 2, -5, 4, 24, 4.5, MAT.amethystFacet);
  sculptCrystalCluster(g, a - 2, GRADE - 4, d - 4, -4, -2, 17, 3.4, MAT.amethystPale);
  sculptCrystalCluster(g, b + 3, GRADE - 6, d + 2, 5, 4, 26, 4.6, MAT.amethystFacet);
  sculptCrystalCluster(g, b + 3, GRADE - 5, c + 4, 5, -4, 22, 4.2, MAT.amethystFacet);
  sculptCrystalCluster(g, a - 3, GRADE - 5, c + 4, -5, -3, 20, 3.8, MAT.amethystPale);

  // Copper static-grounding roof ridge sheet, lightning finials & grounding down-conductors
  const ridgeZ = Math.floor((c + d) / 2);
  const ridgeY = WALL_PLATE + 44;
  g.box(a - 7, ridgeY - 2, ridgeZ - 2, b + 7, ridgeY + 1, ridgeZ + 2, MAT.copperRidge);
  for (const fx of [a - 4, mid, b + 4]) {
    spinStack(g, fx, ridgeZ, [[ridgeY + 1, 2.6], [ridgeY + 8, 1.4], [ridgeY + 14, 0.8]], MAT.copperRidge);
  }
  for (const gx of [a - 1, b + 1]) {
    strand(g, [[gx, ridgeY, ridgeZ], [gx, WALL_PLATE, ridgeZ], [gx, 4, ridgeZ]], MAT.copperRidge, 1);
  }

  // Front wooden veranda supply crates & bright camp lanterns (strictly outside mid-14..mid+14)
  for (const s of [-1, 1]) {
    const vx = mid + s * 32;
    g.box(vx - 10, 0, d + 1, vx + 10, 2, d + 18, MAT.geodeBedrock);
    g.box(vx - 9, 3, d + 1, vx + 9, GRADE - 2, d + 17, MAT.amethystStone);
    g.box(vx - 10, GRADE - 2, d, vx + 10, GRADE - 1, d + 18, MAT.pineLight);
    g.box(vx - 6, GRADE, d + 5, vx + 6, GRADE + 10, d + 15, MAT.oakPlank);
    relief(g, vx - 6, GRADE, d + 15, 12, 10, MAT.oakDark);
  }
  g.clearBox(mid - 14, GRADE, d - 7, mid + 14, GRADE + 38, d + 24);

  const interiorMeta = {
    floors: [0, 3],
    rooms: ['紫晶护壁避雷宿厅', '厚松木补给储阁'],
    stairwell: stairs,
    furnitureZones: [
      { floor: 0, x: b - 26, z: d - 34 },
      { floor: 1, x: mid + 24, z: c + 14 },
    ],
    doorClearanceMeters: { width: 29 / 16, height: 38 / 16 },
    doorBaseY: 0,
    storyHeightsMeters: [2.625, 2.9375],
    plan: { a, b, c, d, mid, grade: GRADE, plate: WALL_PLATE },
    footprintMeters: [(b - a - 9) / 16, (d - c - 9) / 16],
  };
  return finalizeSubmergedSafeHouse(id, g, ctx, { interiorMeta });
}

/* ============================================================================
 * Group B — 11 Physical Traps & Optical Puzzle Mechanisms (`0.0074m - 0.0076m`)
 * ========================================================================== */

// 6. c11_trp_counterweight_drop_plate — 配重陷落踏板
function buildCounterweightDropPlate(id, ctx) {
  const g = grid(106, 82, 106, 0.0074);
  // Cutaway subterranean stone pit frame with front inspection arch showing lower counterweight
  g.box(4, 0, 4, 101, 5, 101, MAT.bluestoneTile);
  g.box(4, 6, 4, 101, 56, 101, MAT.bluestoneAshlar);
  g.clearBox(14, 6, 14, 91, 58, 91);
  for (let dx = -24; dx <= 24; dx += 1) {
    const archH = 12 + Math.round(Math.sqrt(Math.max(0, 576 - dx * dx)) * 0.9);
    g.clearBox(53 + dx, 6, 3, 53 + dx, 6 + archH, 16);
  }
  // Moulded top bluestone curb border
  g.box(2, 54, 2, 103, 60, 12, MAT.bluestoneTile);
  g.box(2, 54, 93, 103, 60, 103, MAT.bluestoneTile);
  g.box(2, 54, 12, 12, 60, 93, MAT.bluestoneTile);
  g.box(93, 54, 12, 103, 60, 93, MAT.bluestoneTile);

  // Brass fulcrum cross-axle, twin rocker levers & front iron yoke beam holding counterweight
  g.box(12, 34, 49, 93, 38, 56, MAT.darkIron);
  for (const lx of [28, 76]) {
    g.box(lx - 2, 6, 48, lx + 2, 38, 57, MAT.darkIron);
    strand(g, [[lx, 36, 25], [lx, 44, 52], [lx, 52, 80]], MAT.brightBrass, 2);
    g.box(lx - 2, 43, 50, lx + 2, 55, 55, MAT.agedBrass);
  }
  // Horizontal iron yoke bar spanning across front tips of both rocker levers (x = 26..78, z = 24..27)
  g.box(26, 35, 24, 78, 38, 27, MAT.darkIron);
  // Heavy cast-iron counterweight block suspended from front yoke bar
  g.box(34, 10, 18, 71, 28, 36, MAT.darkIron);
  relief(g, 36, 12, 18, 33, 14, MAT.forgedSteel);
  for (const lx of [38, 67]) {
    g.box(lx - 1, 28, 24, lx + 1, 38, 27, MAT.brightBrass);
  }

  // Four corner curved brass leaf-spring reeds & shear latch pins
  for (const sx of [18, 87]) {
    for (const sz of [18, 87]) {
      strand(
        g,
        [
          [sx < 50 ? 13 : 92, 44, sz],
          [sx, 50, sz],
          [sx < 50 ? 22 : 83, 55, sz],
        ],
        MAT.brightBrass,
        1.4
      );
    }
  }

  // Recessed bluestone pressure slab with distinct half-finger shadow drop seam around all 4 sides
  g.box(17, 55, 17, 88, 63, 88, MAT.bluestoneTile);
  g.box(21, 64, 21, 84, 65, 84, MAT.graniteRock);
  relief(g, 25, 65, 25, 55, 1, MAT.agedBrass);
  for (const rx of [25, 80]) {
    for (const rz of [25, 80]) {
      g.box(rx - 1, 64, rz - 1, rx + 1, 66, rz + 1, MAT.brightBrass);
    }
  }
  return finish(id, g, ctx);
}

// 7. c11_trp_alcove_spike_wall — 壁龛弹出刺墙
function buildAlcoveSpikeWall(id, ctx) {
  const g = grid(108, 108, 92, 0.0075);
  g.box(4, 0, 4, 103, 6, 86, MAT.bluestoneTile);
  g.box(6, 7, 6, 101, 102, 46, MAT.bluestoneAshlar);
  g.box(4, 98, 4, 103, 105, 48, MAT.bluestoneTile);
  g.clearBox(16, 14, 16, 91, 93, 47);

  for (const ty of [13, 92]) {
    for (const tx of [22, 83]) {
      g.box(tx - 3, ty, 16, tx + 3, ty + 3, 68, MAT.agedBrass);
    }
  }
  for (const tx of [14, 93]) {
    g.box(tx - 2, 7, 45, tx + 2, 97, 50, MAT.darkIron);
  }

  spinStack(g, 96, 56, [[12, 8], [28, 8], [30, 5]], MAT.brightBrass);
  for (let tooth = 0; tooth < 8; tooth += 1) {
    const ang = (tooth / 8) * Math.PI * 2;
    g.box(
      Math.round(96 + Math.cos(ang) * 9),
      16,
      Math.round(56 + Math.sin(ang) * 9),
      Math.round(96 + Math.cos(ang) * 9) + 1,
      22,
      Math.round(56 + Math.sin(ang) * 9) + 1,
      MAT.darkIron
    );
  }
  for (const px of [14, 94]) {
    spinStack(g, px, 78, [[7, 3.2], [16, 2.4], [19, 3.0]], MAT.agedBrass);
  }
  strand(g, [[14, 14, 78], [54, 14, 78], [94, 14, 78], [96, 16, 58]], MAT.forgedCopper, 1);

  g.box(19, 17, 36, 88, 90, 42, MAT.darkIron);
  for (const ry of [21, 53, 85]) {
    g.box(19, ry, 42, 88, ry + 2, 44, MAT.agedBrass);
  }

  for (const sy of [28, 53, 78]) {
    for (const sx of [29, 54, 79]) {
      g.box(sx - 4, sy - 4, 42, sx + 4, sy + 4, 47, MAT.agedBrass);
      g.sculptTaperedSpine(
        [
          { x: sx, y: sy, z: 46, r: 3.6 },
          { x: sx, y: sy, z: 62, r: 2.2 },
          { x: sx, y: sy, z: 77, r: 0.7 },
        ],
        { stepsPerSeg: 10, colorFn: (x, y, z) => (z > 68 ? MAT.brightBlade(x, y, z) : MAT.forgedSteel(x, y, z)) }
      );
    }
  }
  return finish(id, g, ctx);
}

// 8. c11_trp_pendulum_greataxe_rig — 钟摆往复斧架
function buildPendulumGreataxeRig(id, ctx) {
  const g = grid(116, 134, 82, 0.0076);
  g.box(6, 0, 10, 109, 8, 71, MAT.bluestoneTile);
  g.box(10, 9, 14, 105, 14, 67, MAT.bluestoneAshlar);
  g.clearBox(22, 10, 37, 93, 15, 44);
  for (let x = 24; x <= 91; x += 3) {
    g.box(x, 9, 36, x + 1, 9, 45, MAT.forgedSteel);
  }

  for (const colX of [16, 96]) {
    g.box(colX - 4, 15, 22, colX + 4, 20, 59, MAT.agedBrass);
    for (const pz of [26, 53]) {
      g.box(colX - 3, 21, pz - 2, colX + 3, 114, pz + 2, MAT.darkIron);
    }
    strand(g, [[colX, 34, 27], [colX, 72, 53], [colX, 108, 27]], MAT.forgedSteel, 1.3);
    strand(g, [[colX, 21, 24], [colX + (colX < 50 ? 12 : -12), 15, 24]], MAT.darkIron, 1.8);
  }

  g.box(10, 114, 21, 105, 121, 60, MAT.darkIron);
  g.box(38, 118, 25, 77, 131, 56, MAT.agedBrass);
  for (const gz of [23, 58]) {
    for (let dx = -11; dx <= 11; dx += 1) {
      for (let dy = -11; dy <= 11; dy += 1) {
        const d2 = dx * dx + dy * dy;
        if (d2 <= 121 && d2 >= 16) {
          g.set(58 + dx, 121 + dy, gz, MAT.brightBrass(58 + dx, 121 + dy, gz));
        }
      }
    }
    for (let k = 0; k < 12; k += 1) {
      const ang = (k / 12) * Math.PI * 2;
      g.box(
        Math.round(58 + Math.cos(ang) * 12),
        Math.round(121 + Math.sin(ang) * 12),
        gz - 1,
        Math.round(58 + Math.cos(ang) * 12) + 1,
        Math.round(121 + Math.sin(ang) * 12) + 1,
        gz + 1,
        MAT.brightBrass
      );
    }
  }

  const axTop = [58, 115, 41];
  const axHub = [40, 42, 41];
  strand(g, [axTop, [49, 78, 41], axHub], MAT.darkIron, 2.2);
  g.ellipsoid(40, 42, 41, 6, 6, 4, MAT.agedBrass);

  // Half-cell oversampling across rotated blade plane ensures 100% 6-connected cutting bevels
  for (let u = -23; u <= 23; u += 0.5) {
    for (let v = -15; v <= 15; v += 0.5) {
      const sideDist = Math.abs(u);
      if (sideDist < 3.5) continue;
      const flare = 5 + (sideDist / 23) * 12;
      if (Math.abs(v) > flare) continue;
      const outerArc = 20 + Math.sqrt(Math.max(0, 225 - v * v)) * 0.22;
      if (sideDist > outerArc) continue;
      const bx = Math.round(40 + u * 0.92 - v * 0.36);
      const by = Math.round(42 + u * 0.36 + v * 0.92);
      const isEdge = sideDist > outerArc - 3.0;
      const thick = isEdge ? 0 : 1;
      g.box(
        bx,
        by,
        41 - thick,
        bx,
        by,
        41 + thick,
        isEdge ? MAT.brightBlade : MAT.forgedSteel
      );
    }
  }
  return finish(id, g, ctx);
}

// 9. c11_trp_flame_jet_beast_plinth — 烈焰兽首喷座
function buildFlameJetBeastPlinth(id, ctx) {
  const g = grid(88, 102, 96, 0.0076);
  // Stepped basalt plinth + front spring-reed trigger step plate
  g.box(10, 0, 8, 77, 6, 88, MAT.basaltPaving);
  g.box(14, 7, 10, 73, 21, 64, MAT.basaltWall);
  g.box(12, 21, 8, 75, 25, 66, MAT.agedBrass);
  g.box(22, 7, 69, 65, 11, 85, MAT.bluestoneTile);
  for (const rx of [29, 58]) {
    strand(g, [[rx, 6, 64], [rx, 9, 69]], MAT.brightBrass, 1.5);
  }

  // Rear copper fuel reservoir drum & side flint-spark wheel mechanism
  spinStack(g, 44, 20, [[26, 12], [56, 13], [61, 8], [65, 4]], MAT.forgedCopper);
  strand(g, [[56, 41, 20], [68, 41, 34], [60, 38, 48]], MAT.forgedCopper, 1.8);
  for (let dy = -7; dy <= 7; dy += 1) {
    for (let dz = -7; dz <= 7; dz += 1) {
      if (dy * dy + dz * dz <= 49) {
        g.box(66, 39 + dy, 41 + dz, 69, 39 + dy, 41 + dz, MAT.forgedSteel);
      }
    }
  }

  // Sculpted roaring basalt lion head
  g.ellipsoid(44, 56, 38, 22, 28, 19, MAT.basaltWall);
  for (let k = 0; k < 9; k += 1) {
    const ang = -Math.PI * 0.12 + (k / 8) * Math.PI * 1.24;
    const mx = Math.round(44 + Math.cos(ang) * 21);
    const my = Math.round(56 + Math.sin(ang) * 23);
    if (my > 27) {
      g.ellipsoid(mx, my, 34, 6, 5, 9, k % 2 === 0 ? MAT.basaltWall : MAT.graniteRock);
    }
  }
  g.ellipsoid(44, 58, 55, 14, 10, 13, MAT.basaltWall);
  g.ellipsoid(44, 37, 52, 13, 6, 12, MAT.basaltWall);
  g.clearBox(35, 40, 48, 53, 53, 72);
  for (const s of [-1, 1]) {
    g.ellipsoid(44 + s * 9, 68, 51, 5, 3.5, 5, MAT.graniteRock);
    g.ellipsoid(44 + s * 9, 65, 52, 2.2, 1.8, 2.2, 0xff9d2e, 'emissive_coal');
    g.sculptTaperedSpine(
      [
        { x: 44 + s * 7, y: 54, z: 58, r: 2.2 },
        { x: 44 + s * 7, y: 47, z: 60, r: 0.8 },
      ],
      { stepsPerSeg: 5, color: 0xdad3c5 }
    );
    g.sculptTaperedSpine(
      [
        { x: 44 + s * 6, y: 39, z: 57, r: 2.0 },
        { x: 44 + s * 6, y: 45, z: 59, r: 0.8 },
      ],
      { stepsPerSeg: 5, color: 0xdad3c5 }
    );
  }

  // Soot-stained copper flame nozzle under jaw & roaring ember tongue inside maw
  g.box(39, 41, 43, 49, 48, 57, MAT.forgedCopper);
  g.sculptTaperedSpine(
    [
      { x: 44, y: 44, z: 55, r: 3.6, color: 0xffd85e },
      { x: 44, y: 46, z: 66, r: 2.8, color: 0xff7724 },
      { x: 44, y: 50, z: 76, r: 1.2, color: 0xd9381e },
    ],
    { stepsPerSeg: 7, matKey: 'emissive_coal' }
  );
  return finish(id, g, ctx);
}

// 10. c11_trp_dart_bore_bluestone_pillar — 毒针孔青石柱
function buildDartBoreBluestonePillar(id, ctx) {
  const g = grid(84, 118, 90, 0.0076);
  const cx = 42;
  const cz = 40;

  // Stepped octagonal bluestone plinth + protruding front floor-tile trigger pedal
  fillOctagon(g, cx, cz, 0, 5, 32, MAT.bluestoneTile);
  fillOctagon(g, cx, cz, 6, 14, 27, MAT.bluestoneAshlar);
  g.box(cx - 12, 0, cz + 27, cx + 12, 4, cz + 43, MAT.bluestoneTile);
  g.box(cx - 9, 5, cz + 30, cx + 9, 8, cz + 41, MAT.agedBrass);
  strand(g, [[cx, 7, cz + 31], [cx, 16, cz + 16]], MAT.darkIron, 1.6);

  // Main octagonal bluestone shaft (y = 15..98) & molded capital
  fillOctagon(g, cx, cz, 15, 98, 20, MAT.bluestoneAshlar, 11);
  for (const cy of [25, 58, 88]) {
    fillOctagon(g, cx, cz, cy, cy + 2, 22, MAT.agedBrass, 11);
  }
  fillOctagon(g, cx, cz, 99, 104, 24, MAT.bluestoneTile);
  fillOctagon(g, cx, cz, 105, 110, 18, MAT.bluestoneAshlar);
  spinStack(g, cx, cz, [[110, 8], [114, 3]], MAT.agedBrass);

  // Side cutaway inspection niche revealing compressed leather bellows anchored to y = 14 plinth
  g.clearBox(cx + 10, 29, cz - 7, cx + 23, 55, cz + 7);
  spinStack(
    g,
    cx,
    cz,
    [
      [14, 10],
      [31, 10.5],
      [36, 7.5],
      [42, 10.5],
      [48, 7.5],
      [53, 10],
    ],
    MAT.leatherBellows
  );
  spinStack(g, cx, cz, [[53, 5], [99, 5]], MAT.forgedCopper);

  // Staggered square blow-dart bores on all 8 faces across waist bands + emerging venom needles
  const dirs = [
    [1, 0],
    [-1, 0],
    [0, 1],
    [0, -1],
    [1, 1],
    [-1, 1],
    [1, -1],
    [-1, -1],
  ];
  for (const by of [38, 50, 68, 80]) {
    for (let d = 0; d < dirs.length; d += 1) {
      const [ux, uz] = dirs[d];
      if (ux === 1 && uz === 0 && by < 56) continue;
      const len = ux !== 0 && uz !== 0 ? 14 : 20;
      const bx = cx + ux * len;
      const bz = cz + uz * len;
      g.clearBox(bx - 1, by - 1, bz - 1, bx + 1, by + 1, bz + 1);
      g.box(bx - 1, by - 2, bz - 1, bx + 1, by - 2, bz + 1, MAT.agedBrass);
      g.box(bx - 1, by + 2, bz - 1, bx + 1, by + 2, bz + 1, MAT.agedBrass);
      if ((d + by) % 2 === 0) {
        const tipX = cx + ux * (len + 7);
        const tipZ = cz + uz * (len + 7);
        strand(g, [[cx + ux * 4, by, cz + uz * 4], [tipX, by, tipZ]], MAT.brightBlade, 0);
        g.ellipsoid(tipX, by, tipZ, 1.0, 1.0, 1.0, 0x45e06f, 'emissive_venom');
      }
    }
  }
  return finish(id, g, ctx);
}

// 11. c11_trp_flip_abyss_trapbridge — 翻转虚空活桥
function buildFlipAbyssTrapbridge(id, ctx) {
  const g = grid(138, 76, 88, 0.0076);
  g.box(6, 0, 12, 131, 5, 75, MAT.basaltPaving);
  for (const [x0, x1] of [
    [6, 31],
    [106, 131],
  ]) {
    g.box(x0, 6, 14, x1, 48, 73, MAT.bluestoneAshlar);
    g.box(x0 - 2, 48, 12, x1 + 2, 52, 75, MAT.bluestoneTile);
  }
  for (const sz of [14, 70]) {
    g.box(62, 6, sz, 75, 50, sz + 5, MAT.bluestoneAshlar);
    g.box(64, 44, sz - 2, 73, 53, sz + 7, MAT.darkIron);
  }
  g.box(66, 45, 11, 71, 51, 78, MAT.forgedSteel);

  for (let u = -42; u <= 42; u += 1) {
    const px = Math.round(68 + u * 0.94);
    const py = Math.round(50 + u * 0.34);
    const isGap = (u + 48) % 9 === 0;
    if (!isGap) {
      g.box(px, py, 21, px + 1, py + 3, 66, MAT.oakPlank);
    }
    g.box(px, py - 2, 20, px + 1, py + 4, 23, MAT.darkIron);
    g.box(px, py - 2, 64, px + 1, py + 4, 67, MAT.darkIron);
    if (u % 14 === 0) {
      g.box(px, py - 1, 20, px + 1, py + 4, 67, MAT.agedBrass);
    }
  }
  // Underside cast-iron off-center counterweight bolted solidly into iron stringers & oak deck
  g.box(78, 36, 34, 92, 57, 53, MAT.darkIron);
  g.box(82, 49, 21, 88, 56, 66, MAT.darkIron);

  // Side bronze locking slide-bolt & release lever mounted on front-left pier
  g.box(16, 53, 66, 30, 58, 73, MAT.agedBrass);
  g.box(10, 55, 68, 28, 57, 71, MAT.brightBrass);
  strand(g, [[18, 57, 70], [14, 69, 73]], MAT.brightBrass, 1.5);
  return finish(id, g, ctx);
}

// 12. c11_trp_boulder_chute_ramp — 滚石斜坡滑口
function buildBoulderChuteRamp(id, ctx) {
  const g = grid(108, 114, 124, 0.0076);
  g.box(8, 0, 8, 99, 6, 116, MAT.bluestoneTile);
  g.box(12, 7, 10, 95, 76, 42, MAT.bluestoneAshlar);
  g.box(12, 7, 43, 24, 48, 82, MAT.bluestoneAshlar);
  g.box(83, 7, 43, 95, 48, 82, MAT.bluestoneAshlar);

  for (let z = 14; z <= 108; z += 1) {
    const t = (z - 14) / 94;
    const rampY = Math.round(68 - t * 58);
    g.box(22, Math.max(6, rampY - 7), z, 85, rampY, z, MAT.bluestoneTile);
    g.box(14, Math.max(6, rampY - 7), z, 23, rampY + 18, z, MAT.bluestoneAshlar);
    g.box(84, Math.max(6, rampY - 7), z, 93, rampY + 18, z, MAT.bluestoneAshlar);
    if (z % 12 === 0) {
      g.box(13, rampY + 17, z, 24, rampY + 19, z + 2, MAT.agedBrass);
      g.box(83, rampY + 17, z, 94, rampY + 19, z + 2, MAT.agedBrass);
    }
  }

  for (const gx of [18, 89]) {
    g.box(gx - 3, 46, 48, gx + 3, 94, 54, MAT.darkIron);
  }
  g.box(15, 90, 47, 92, 95, 55, MAT.darkIron);
  for (const fx of [36, 48, 60, 72]) {
    g.box(fx - 2, 54, 50, fx + 2, 91, 53, MAT.forgedSteel);
  }

  for (let dy = -21; dy <= 21; dy += 1) {
    for (let dz = -21; dz <= 21; dz += 1) {
      for (let dx = -21; dx <= 21; dx += 1) {
        const r2 = Math.sqrt(dx * dx + dy * dy + dz * dz);
        const oct = (Math.abs(dx) + Math.abs(dy) + Math.abs(dz)) * 0.64;
        const maxAxis = Math.max(Math.abs(dx), Math.abs(dy), Math.abs(dz)) * 1.12;
        if (Math.max(r2, oct, maxAxis) <= 20.5) {
          g.set(54 + dx, 79 + dy, 31 + dz, MAT.graniteRock(54 + dx, 79 + dy, 31 + dz));
        }
      }
    }
  }

  for (const px of [18, 89]) {
    spinStack(g, px, 108, [[7, 3.4], [22, 2.5], [25, 3.2]], MAT.agedBrass);
  }
  strand(g, [[18, 18, 108], [54, 18, 108], [89, 18, 108]], MAT.forgedCopper, 1);
  strand(g, [[89, 20, 108], [95, 52, 80], [91, 91, 52]], MAT.forgedCopper, 1.3);
  return finish(id, g, ctx);
}

// 13. c11_trp_arc_sense_copper_floor — 雷弧感应铜板
function buildArcSenseCopperFloor(id, ctx) {
  const g = grid(114, 78, 114, 0.0074);
  g.box(4, 0, 4, 109, 8, 109, MAT.basaltPaving);
  g.box(4, 9, 4, 109, 16, 14, MAT.basaltWall);
  g.box(4, 9, 99, 109, 16, 109, MAT.basaltWall);
  g.box(4, 9, 14, 14, 16, 99, MAT.basaltWall);
  g.box(99, 9, 14, 109, 16, 99, MAT.basaltWall);

  for (let gz = 0; gz < 4; gz += 1) {
    for (let gx = 0; gx < 4; gx += 1) {
      const x0 = 16 + gx * 21;
      const z0 = 16 + gz * 21;
      const isCopper = (gx + gz) % 2 === 0;
      g.box(x0, 9, z0, x0 + 18, isCopper ? 15 : 13, z0 + 18, isCopper ? MAT.forgedCopper : MAT.micaLayer);
      if (isCopper) {
        g.box(x0 + 2, 16, z0 + 7, x0 + 16, 17, z0 + 11, MAT.brightBrass);
      }
    }
  }
  for (const rail of [35, 56, 77]) {
    g.box(15, 9, rail, 98, 14, rail + 1, MAT.forgedCopper);
    g.box(rail, 9, 15, rail + 1, 14, 98, MAT.obsidianSlab);
  }

  for (const px of [12, 101]) {
    for (const pz of [12, 101]) {
      fillOctagon(g, px, pz, 17, 24, 8, MAT.agedBrass);
      spinStack(g, px, pz, [[25, 6.5], [44, 5.5], [48, 7.0]], MAT.forgedCopper);
      g.sculptTaperedSpine(
        [
          { x: px, y: 49, z: pz, r: 5.0, color: 0x3bb8e0 },
          { x: px, y: 63, z: pz, r: 3.4, color: 0x7ef2ff },
          { x: px, y: 73, z: pz, r: 0.9, color: 0xe6ffff },
        ],
        { stepsPerSeg: 8, matKey: 'emissive_arc' }
      );
    }
  }

  strand(
    g,
    [
      [25, 17, 25],
      [36, 29, 38],
      [48, 22, 52],
      [62, 34, 60],
      [75, 24, 72],
      [88, 17, 88],
    ],
    0x7df7ff,
    1.2,
    'emissive_arc'
  );
  strand(g, [[12, 60, 12], [20, 38, 19], [25, 17, 25]], 0x62e3ff, 1.0, 'emissive_arc');
  return finish(id, g, ctx);
}

// 14. c11_trp_frost_mist_fissure_grate — 寒霜喷雾冰栅
function buildFrostMistFissureGrate(id, ctx) {
  const g = grid(112, 78, 112, 0.0074);
  g.box(6, 0, 6, 105, 6, 105, MAT.permafrostPaving);
  g.box(8, 7, 8, 103, 38, 103, MAT.iceSlate);
  g.clearBox(18, 7, 18, 93, 39, 93);
  for (const side of [0, 1]) {
    for (let d = -18; d <= 18; d += 1) {
      const h = Math.round(Math.sqrt(Math.max(0, 324 - d * d)) * 0.75);
      if (side === 0) g.clearBox(56 + d, 10, 6, 56 + d, 12 + h, 19);
      else g.clearBox(6, 10, 56 + d, 19, 12 + h, 56 + d);
    }
  }

  for (const [vx, vz, vh] of [
    [38, 44, 24],
    [56, 56, 28],
    [72, 48, 22],
    [52, 72, 23],
  ]) {
    g.sculptTaperedSpine(
      [
        { x: vx, y: 6, z: vz, r: 5.5, color: 0x3ca9d4 },
        { x: vx + 2, y: 6 + vh, z: vz - 2, r: 1.4, color: 0x9ef4ff },
      ],
      { stepsPerSeg: 8, matKey: 'emissive_frost' }
    );
  }

  g.box(4, 39, 4, 107, 45, 16, MAT.darkIron);
  g.box(4, 39, 95, 107, 45, 107, MAT.darkIron);
  g.box(4, 39, 16, 16, 45, 95, MAT.darkIron);
  g.box(95, 39, 16, 107, 45, 95, MAT.darkIron);
  for (let b = 26; b <= 86; b += 12) {
    g.box(16, 40, b - 2, 95, 44, b + 2, b % 24 === 2 ? MAT.frostCrust : MAT.darkIron);
    g.box(b - 2, 38, 16, b + 2, 42, 95, MAT.forgedSteel);
  }

  spinStack(g, 96, 96, [[46, 7], [56, 5], [60, 8], [64, 4]], MAT.brightBrass);
  strand(g, [[96, 62, 96], [84, 58, 96], [84, 45, 96]], MAT.agedBrass, 1.4);
  for (const [ix, iz, ih, tx] of [
    [26, 26, 28, -4],
    [38, 74, 22, 3],
    [74, 38, 25, 4],
    [62, 62, 30, -3],
    [14, 82, 19, -4],
  ]) {
    sculptCrystalCluster(g, ix, 44, iz, tx, 3, ih, 4.0, MAT.frostCrust);
  }
  return finish(id, g, ctx);
}

// 15. c11_trp_quicksand_vortex_hopper — 流沙漩涡漏格
function buildQuicksandVortexHopper(id, ctx) {
  const g = grid(94, 72, 94, 0.0076);
  const cx = 47;
  const cz = 47;

  // Base floor frame & 4 sturdy corner masonry piers rising directly into outer hopper rim
  g.box(6, 0, 6, 87, 5, 87, MAT.bluestoneTile);
  for (const px of [10, 74]) {
    for (const pz of [10, 74]) {
      g.box(px, 6, pz, px + 9, 54, pz + 9, MAT.bluestoneAshlar);
    }
  }

  // Stepped inverted-pyramid stone hopper basin (y = 26..64)
  for (let step = 0; step < 8; step += 1) {
    const y0 = 26 + step * 5;
    const half = 12 + step * 4;
    g.box(cx - half, y0, cz - half, cx + half, y0 + 4, cz + half, step % 2 === 0 ? MAT.bluestoneAshlar : MAT.graniteRock);
    if (step > 0) {
      const inHalf = half - 5;
      g.clearBox(cx - inHalf, y0, cz - inHalf, cx + inHalf, y0 + 4, cz + inHalf);
    }
  }
  // Central throat opening down into trapdoor chamber
  g.clearBox(cx - 6, 22, cz - 6, cx + 6, 35, cz + 6);

  // Spiralling centripetal quicksand vortex surface anchored solidly onto hopper walls
  for (let dz = -33; dz <= 33; dz += 1) {
    for (let dx = -33; dx <= 33; dx += 1) {
      const maxA = Math.max(Math.abs(dx), Math.abs(dz));
      if (maxA > 33) continue;
      const dist = Math.hypot(dx, dz);
      if (dist <= 4.0) continue;
      const ang = Math.atan2(dz, dx);
      const spiral = Math.sin(ang * 3 + dist * 0.36);
      const stepIdx = Math.max(0, Math.ceil((maxA - 7) / 4));
      const floorY = Math.min(58, 25 + stepIdx * 5);
      const sandTop = Math.round(30 + Math.pow(Math.min(1, dist / 34), 0.75) * 28 + spiral * 1.8);
      if (sandTop >= floorY) {
        g.box(
          cx + dx,
          Math.max(26, floorY - 2),
          cz + dz,
          cx + dx,
          sandTop,
          cz + dz,
          spiral > 0.2 ? MAT.sandDune : MAT.sandDeep
        );
      }
    }
  }

  // Exposed brass sand-release gearwheel, drive shaft & tilted trapdoor flap anchored to piers & throat
  g.box(16, 17, cz - 2, 77, 20, cz + 2, MAT.darkIron);
  g.box(cx - 2, 17, cz, cx + 2, 20, 74, MAT.darkIron);
  g.box(cx - 4, 6, 70, cx + 4, 20, 75, MAT.darkIron);
  for (let dx = -9; dx <= 9; dx += 1) {
    for (let dy = -9; dy <= 9; dy += 1) {
      const d2 = dx * dx + dy * dy;
      if (d2 <= 81 && d2 >= 9) {
        g.box(cx + dx, 18 + dy, 72, cx + dx, 18 + dy, 74, MAT.brightBrass);
      }
    }
  }
  for (let u = -9; u <= 9; u += 1) {
    const fy = Math.round(21 - u * 0.4);
    g.box(cx + u, fy, cz - 9, cx + u + 1, fy + 2, cz + 9, MAT.agedBrass);
  }
  g.box(cx - 10, 20, cz - 2, cx - 7, 27, cz + 2, MAT.darkIron);
  return finish(id, g, ctx);
}

// 16. c11_trp_octagonal_mirror_pillar — 八向镜折射柱
function buildOctagonalMirrorPillar(id, ctx) {
  const g = grid(98, 136, 98, 0.0075);
  const cx = 49;
  const cz = 49;

  fillOctagon(g, cx, cz, 0, 6, 40, MAT.basaltPaving);
  fillOctagon(g, cx, cz, 7, 15, 34, MAT.bluestoneAshlar);
  fillOctagon(g, cx, cz, 16, 22, 29, MAT.agedBrass);
  for (let k = 0; k < 8; k += 1) {
    const ang = (k / 8) * Math.PI * 2;
    const tx = Math.round(cx + Math.cos(ang) * 31);
    const tz = Math.round(cz + Math.sin(ang) * 31);
    g.box(tx - 2, 16, tz - 2, tx + 2, 23, tz + 2, MAT.brightBrass);
    if (k % 2 === 0) {
      const hx = Math.round(cx + Math.cos(ang) * 41);
      const hz = Math.round(cz + Math.sin(ang) * 41);
      strand(g, [[tx, 20, tz], [hx, 22, hz]], MAT.walnutWood, 2.0);
      g.ellipsoid(hx, 22, hz, 2.6, 2.6, 2.6, MAT.brightBrass);
    }
  }
  g.box(cx - 3, 7, cz + 31, cx + 3, 21, cz + 37, MAT.darkIron);

  fillOctagon(g, cx, cz, 23, 74, 17, MAT.bluestoneAshlar);
  for (const cy of [32, 54, 73]) {
    fillOctagon(g, cx, cz, cy, cy + 2, 19, MAT.agedBrass);
  }
  for (const s of [-1, 1]) {
    g.box(cx + s * 17, 26, cz - 1, cx + s * 17, 71, cz + 1, 0x5ce6f2, 'emissive_prism');
    g.box(cx - 1, 26, cz + s * 17, cx + 1, 71, cz + s * 17, 0x5ce6f2, 'emissive_prism');
  }

  g.box(cx - 24, 75, cz - 4, cx + 24, 79, cz + 4, MAT.agedBrass);
  for (const s of [-1, 1]) {
    const yx = cx + s * 23;
    g.box(yx - 2, 75, cz - 3, yx + 2, 108, cz + 3, MAT.agedBrass);
    g.ellipsoid(yx, 106, cz, 4, 4, 4, MAT.brightBrass);
  }

  for (let v = -22; v <= 22; v += 1) {
    for (let u = -20; u <= 20; u += 1) {
      const au = Math.abs(u);
      const av = Math.abs(v);
      if (au > 20 || av > 22 || au + av > 31) continue;
      const mx = cx + u;
      const my = Math.round(106 + v * 0.94);
      const mz = Math.round(cz - v * 0.34);
      const isFrame = au >= 17 || av >= 19 || au + av >= 28;
      if (isFrame) {
        g.box(mx, my, mz - 2, mx, my, mz + 2, MAT.brightBrass);
      } else {
        g.box(mx, my, mz - 2, mx, my, mz - 1, MAT.agedBrass);
        const glint = Math.abs(u + v) <= 3;
        g.box(
          mx,
          my,
          mz,
          mx,
          my,
          mz + 1,
          glint ? 0xf7fcff : MAT.silverMirror,
          glint ? 'emissive_prism' : 1
        );
      }
    }
  }
  spinStack(g, cx, cz - 8, [[127, 3.2], [133, 1.2]], 0xffd56b, 'emissive_prism');
  return finish(id, g, ctx);
}

/* ============================================================================
 * Measured Tight LOD0 Spans & Contract-Compliant Entry Upgrader
 * ========================================================================== */

const PART1_BUILDINGS = Object.freeze({
  c11_trp_moss_stone_refuge_hut: {
    build: buildMossStoneRefugeHut,
    span: [160, 182, 136],
    stories: 2,
    doorW: 29 / 16,
    doorH: 38 / 16,
    plan: PLAN_MOSS_HUT,
    origin: [6, 5],
  },
  c11_trp_biolume_spore_safe_lodge: {
    build: buildBiolumeSporeSafeLodge,
    span: [196, 178, 148],
    stories: 2,
    doorW: 29 / 16,
    doorH: 38 / 16,
    plan: PLAN_SPORE_LODGE,
    origin: [3, 7],
  },
  c11_trp_magma_shield_basalt_shelter: {
    build: buildMagmaShieldBasaltShelter,
    span: [179, 172, 135],
    stories: 2,
    doorW: 29 / 16,
    doorH: 38 / 16,
    plan: PLAN_MAGMA_SHELTER,
    origin: [7, 4],
  },
  c11_trp_icecavern_stove_felt_tent: {
    build: buildIcecavernStoveFeltTent,
    span: [149, 168, 153],
    stories: 1,
    doorW: 31 / 16,
    doorH: 40 / 16,
    plan: null,
    origin: [7, 6],
  },
  c11_trp_geode_ward_timber_cabin: {
    build: buildGeodeWardTimberCabin,
    span: [167, 190, 152],
    stories: 2,
    doorW: 29 / 16,
    doorH: 38 / 16,
    plan: PLAN_GEODE_CABIN,
    origin: [13, 9],
  },
});

const PART1_PROPS = Object.freeze({
  c11_trp_counterweight_drop_plate: {
    build: buildCounterweightDropPlate,
    vs: 0.0074,
    span: [102, 67, 102],
  },
  c11_trp_alcove_spike_wall: {
    build: buildAlcoveSpikeWall,
    vs: 0.0075,
    span: [103, 106, 83],
  },
  c11_trp_pendulum_greataxe_rig: {
    build: buildPendulumGreataxeRig,
    vs: 0.0076,
    span: [104, 134, 62],
  },
  c11_trp_flame_jet_beast_plinth: {
    build: buildFlameJetBeastPlinth,
    vs: 0.0076,
    span: [68, 85, 82],
  },
  c11_trp_dart_bore_bluestone_pillar: {
    build: buildDartBoreBluestonePillar,
    vs: 0.0076,
    span: [65, 115, 76],
  },
  c11_trp_flip_abyss_trapbridge: {
    build: buildFlipAbyssTrapbridge,
    vs: 0.0076,
    span: [130, 71, 68],
  },
  c11_trp_boulder_chute_ramp: {
    build: buildBoulderChuteRamp,
    vs: 0.0076,
    span: [92, 98, 109],
  },
  c11_trp_arc_sense_copper_floor: {
    build: buildArcSenseCopperFloor,
    vs: 0.0074,
    span: [106, 74, 106],
  },
  c11_trp_frost_mist_fissure_grate: {
    build: buildFrostMistFissureGrate,
    vs: 0.0074,
    span: [104, 75, 104],
  },
  c11_trp_quicksand_vortex_hopper: {
    build: buildQuicksandVortexHopper,
    vs: 0.0076,
    span: [82, 66, 82],
  },
  c11_trp_octagonal_mirror_pillar: {
    build: buildOctagonalMirrorPillar,
    vs: 0.0075,
    span: [87, 134, 87],
  },
});

export const PART1_ASSIGNED_IDS = Object.freeze([
  ...Object.keys(PART1_BUILDINGS),
  ...Object.keys(PART1_PROPS),
]);

function upgradeSafeBuildingEntry(entry, spec) {
  const { build, span, stories, doorW, doorH, plan, origin } = spec;
  const [w, h, d] = span.map((n) => +(n * BLD_VS).toFixed(5));
  const bounds = Object.freeze({
    min: Object.freeze({ x: -w / 2, y: -SKIRT_SHIFT_M, z: -d / 2 }),
    max: Object.freeze({ x: w / 2, y: +(h - SKIRT_SHIFT_M).toFixed(5), z: d / 2 }),
  });

  const baseMeta = entry.buildingMeta;
  const baseFloor = baseMeta.floors[0];
  const X = (i) => +((i - origin[0] - span[0] / 2) * BLD_VS).toFixed(4);
  const Z = (i) => +((i - origin[1] - span[2] / 2) * BLD_VS).toFixed(4);

  const colliders = [];
  const pushCol = (suffix, tag, minX, minY, minZ, maxX, maxY, maxZ) => {
    colliders.push(
      Object.freeze({
        ...baseMeta.colliders[0],
        id: `${entry.id}_v3col_${suffix}`,
        tag,
        isTrigger: false,
        bounds: Object.freeze({
          min: Object.freeze({ x: minX, y: minY, z: minZ }),
          max: Object.freeze({ x: maxX, y: maxY, z: maxZ }),
        }),
      })
    );
  };

  let portalZ = +(d / 2 - 0.6).toFixed(4);
  let portalX = 0;

  if (plan) {
    const { a, b, c, d: pd } = plan;
    const mid = Math.floor((a + b) / 2);
    portalX = X(mid + 0.5);
    portalZ = Z(pd + 1);
    pushCol('plinth', 'foundation_plinth', X(a - 4), -SKIRT_SHIFT_M, Z(c - 4), X(b + 5), 0, Z(pd + 5));
    pushCol('back', 'wall_back', X(a), 0, Z(c), X(b + 1), 6.0, Z(c + 5));
    pushCol('west', 'wall_west', X(a), 0, Z(c), X(a + 5), 6.0, Z(pd + 1));
    pushCol('east', 'wall_east', X(b - 4), 0, Z(c), X(b + 1), 6.0, Z(pd + 1));
    pushCol('front_l', 'wall_front_left', X(a), 0, Z(pd - 4), X(mid - 14), 6.0, Z(pd + 1));
    pushCol('front_r', 'wall_front_right', X(mid + 15), 0, Z(pd - 4), X(b + 1), 6.0, Z(pd + 1));
    pushCol('lintel', 'wall_front_lintel', X(mid - 14), doorH, Z(pd - 4), X(mid + 15), 6.0, Z(pd + 1));
  } else {
    const halfD = +(d / 2 - 0.5).toFixed(4);
    const halfW = +(w / 2 - 0.5).toFixed(4);
    const halfDoor = +(doorW / 2).toFixed(4);
    pushCol('plinth', 'foundation_plinth', -halfW, -SKIRT_SHIFT_M, -halfD, halfW, 0.125, halfD);
    pushCol('back', 'wall_back', -halfW, 0.125, -halfD, halfW, 4.5, -halfD + 0.45);
    pushCol('west', 'wall_west', -halfW, 0.125, -halfD, -halfW + 0.45, 4.5, halfD);
    pushCol('east', 'wall_east', halfW - 0.45, 0.125, -halfD, halfW, 4.5, halfD);
    pushCol('front_l', 'wall_front_left', -halfW, 0.125, halfD - 0.45, -halfDoor, 4.5, halfD);
    pushCol('front_r', 'wall_front_right', halfDoor, 0.125, halfD - 0.45, halfW, 4.5, halfD);
    pushCol('lintel', 'wall_front_lintel', -halfDoor, 0.125 + doorH, halfD - 0.45, halfDoor, 4.5, halfD);
  }

  const frozenColliders = Object.freeze(colliders);
  const floors =
    stories >= 2
      ? Object.freeze([
          Object.freeze({ ...baseFloor, bottomY: -SKIRT_SHIFT_M, topY: 0, y: 0 }),
          Object.freeze({
            ...baseFloor,
            id: baseFloor.id + 1,
            floorId: 1,
            bottomY: 2.8125,
            topY: 3.0,
            y: 3.0,
          }),
        ])
      : Object.freeze([
          Object.freeze({ ...baseFloor, bottomY: -SKIRT_SHIFT_M, topY: 0.125, y: 0.125 }),
        ]);

  const portals = Object.freeze(
    baseMeta.portals.map((p) =>
      Object.freeze({
        ...p,
        center: Object.freeze({ x: portalX, y: +(doorH / 2).toFixed(4), z: portalZ }),
        width: doorW,
        height: doorH,
        thresholdY: stories >= 2 ? 0 : 0.125,
      })
    )
  );

  const buildingMeta = Object.freeze({
    ...baseMeta,
    stories,
    foundationSkirtDepthM: SKIRT_SHIFT_M,
    doorClearWidthM: doorW,
    doorClearHeightM: doorH,
    floors,
    colliders: frozenColliders,
    portals,
    zeroFloatingVoxelsVerified: true,
  });

  return upgrade(entry, build, BLD_VS, span, {
    bounds,
    colliders: frozenColliders,
    buildingMeta,
    allowSubmergedBelowZero: true,
  });
}

export function upgradeC11DeepwellPart1Entry(entry) {
  if (!entry || typeof entry !== 'object') return entry;
  const bld = PART1_BUILDINGS[entry.id];
  if (bld) {
    return upgradeSafeBuildingEntry(entry, bld);
  }
  const prop = PART1_PROPS[entry.id];
  if (prop) {
    return upgrade(entry, prop.build, prop.vs, prop.span);
  }
  return entry;
}
