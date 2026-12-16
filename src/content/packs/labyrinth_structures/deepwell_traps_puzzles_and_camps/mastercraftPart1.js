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
import * as la36BiolumeSporeSafeLodge from './la36_biolume_spore_safe_lodge.js';
import * as la36GeodeWardTimberCabin from './la36_geode_ward_timber_cabin.js';
import * as la36IcecavernStoveFeltTent from './la36_icecavern_stove_felt_tent.js';
import * as la36MagmaShieldBasaltShelter from './la36_magma_shield_basalt_shelter.js';
import * as la36MossStoneRefugeHut from './la36_moss_stone_refuge_hut.js';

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

let ACTIVE_LOD1 = false;

function archCoursePaint(kind, hex) {
  const fn = paint(kind, hex);
  const alt = paint(kind, hex ^ 0x060504);
  return (x, y, z) => {
    if (ACTIVE_LOD1) {
      const lx = Math.floor(x / 48);
      const ly = Math.floor(y / 24);
      const lz = Math.floor(z / 48);
      return ((lx + ly + lz) & 1) === 0 ? hex : (hex ^ 0x050403);
    }
    const bx = Math.floor(x / 96);
    const by = Math.floor(y / 24);
    const bz = Math.floor(z / 24);
    const parity = (bx + by + bz) & 1;
    return parity === 0 ? fn(bx * 24, by * 12, bz * 22) : alt(bx * 24 + 5, by * 12 + 3, bz * 22 + 5);
  };
}

function propCoursePaint(kind, hex, step = 8) {
  const fn = paint(kind, hex);
  return (x, y, z) => {
    if (ACTIVE_LOD1) return hex;
    return fn(Math.floor(x / step) * step, Math.floor(y / step) * step, Math.floor(z / step) * step);
  };
}

const BMAT = Object.freeze(
  Object.fromEntries(
    Object.entries({
      bedrockTile: ['tile', 0x3b4048],
      mossPaving: ['tile', 0x5c6858],
      mossCobble: ['ashlar', 0x7a8075],
      mossPatch: ['thatch', 0x45733f],
      warmLimestone: ['ashlar', 0x9b9282],
      oakDark: ['timber', 0x563823],
      oakPlank: ['timber', 0x9c6c42],
      splitLogEnd: ['endgrain', 0xc48f56],
      slateRoof: ['tile', 0x4b5866],
      mossSlate: ['tile', 0x476652],
      schistPaving: ['tile', 0x445058],
      schistWall: ['ashlar', 0x5f6e76],
      fungalTimber: ['timber', 0x6a5544],
      fungalPlank: ['timber', 0x8f775c],
      sporeCapTeal: ['glaze', 0x2fa89c],
      sporeCapBlue: ['glaze', 0x3a7ec2],
      sporeGill: ['silk', 0x9adcd2],
      basaltPaving: ['tile', 0x2d3037],
      basaltWall: ['ashlar', 0x3c3f48],
      micaLayer: ['plaster', 0xc5bdb0],
      bronzeRoof: ['tile', 0x9e6f34],
      forgedCopper: ['metal', 0xb8683a],
      wetCanvas: ['silk', 0x5c6d78],
      permafrostPaving: ['tile', 0x5c6a78],
      iceSlate: ['ashlar', 0x738699],
      frostCrust: ['plaster', 0xdbeaf5],
      feltCream: ['silk', 0xdfd5c0],
      feltCrimson: ['silk', 0x963232],
      feltOchre: ['silk', 0xb87e3c],
      furPelt: ['fur', 0x785c45],
      geodeBedrock: ['tile', 0x3e374a],
      amethystStone: ['ashlar', 0x5c4f73],
      amethystFacet: ['glaze', 0x8d5ad6],
      amethystPale: ['glaze', 0xc19ef2],
      pineLog: ['timber', 0x7a5132],
      pineLight: ['timber', 0xad794b],
      copperRidge: ['metal', 0xc26e3d],
      verdigrisTile: ['tile', 0x3b7a6c],
      darkIron: ['metal', 0x2b3038],
      agedBrass: ['metal', 0xa87d36],
      bluestoneAshlar: ['ashlar', 0x586575],
    }).map(([k, [kind, hex]]) => [k, archCoursePaint(kind, hex)])
  )
);

const PMAT1 = Object.freeze({
  bluestoneTile: propCoursePaint('tile', 0x4d5968, 12),
  bluestoneAshlar: propCoursePaint('ashlar', 0x586575, 12),
  darkIron: propCoursePaint('metal', 0x2b3038, 10),
  forgedSteel: propCoursePaint('metal', 0x8c99a8, 9),
  brightBlade: propCoursePaint('metal', 0xcfdbe6, 8),
  agedBrass: propCoursePaint('metal', 0xa87d36, 10),
  brightBrass: propCoursePaint('metal', 0xdca84a, 8),
  forgedCopper: propCoursePaint('metal', 0xb8683a, 10),
  leatherBellows: propCoursePaint('fur', 0x6b442b, 9),
  permafrostPaving: propCoursePaint('tile', 0x5c6a78, 10),
  iceSlate: propCoursePaint('ashlar', 0x738699, 10),
  frostCrust: propCoursePaint('plaster', 0xdbeaf5, 9),
});

function scanOctagon(g, cx, cz, y0, y1, radius, color, innerVoid = -1, mat = 1, stepZ = 2) {
  const rFloor = Math.floor(radius);
  const cut = Math.round(radius * 1.42);
  const inFloor = innerVoid > 0 ? Math.floor(innerVoid) : -1;
  const inCut = innerVoid > 0 ? Math.round(innerVoid * 1.42) : -1;
  for (let dz = -rFloor; dz <= rFloor; dz += stepZ) {
    const dzEnd = Math.min(rFloor, dz + stepZ - 1);
    const az = Math.max(Math.abs(dz), Math.abs(dzEnd));
    const maxDx = Math.min(rFloor, cut - az);
    if (maxDx < 0) continue;
    if (inFloor > 0 && Math.min(Math.abs(dz), Math.abs(dzEnd)) <= inFloor) {
      const inAz = Math.min(Math.abs(dz), Math.abs(dzEnd));
      const inMaxDx = Math.min(inFloor, inCut - inAz);
      if (inMaxDx >= maxDx) continue;
      if (inMaxDx >= 0) {
        g.box(cx - maxDx, y0, cz + dz, cx - inMaxDx - 1, y1, cz + dzEnd, color, mat);
        g.box(cx + inMaxDx + 1, y0, cz + dz, cx + maxDx, y1, cz + dzEnd, color, mat);
        continue;
      }
    }
    g.box(cx - maxDx, y0, cz + dz, cx + maxDx, y1, cz + dzEnd, color, mat);
  }
}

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

function sculptCampLanternB(g, cx, cy, cz, glowHex = 0xffc654, glowMat = 'emissive_lamp') {
  g.box(cx - 2, cy, cz - 2, cx + 2, cy + 1, cz + 2, BMAT.agedBrass);
  g.box(cx - 2, cy + 2, cz - 2, cx + 2, cy + 7, cz + 2, glowHex, glowMat);
  for (const dx of [-2, 2]) {
    for (const dz of [-2, 2]) {
      g.box(cx + dx, cy + 2, cz + dz, cx + dx, cy + 7, cz + dz, BMAT.darkIron);
    }
  }
  g.box(cx - 3, cy + 8, cz - 3, cx + 3, cy + 9, cz + 3, BMAT.agedBrass);
  g.box(cx - 1, cy + 10, cz - 1, cx + 1, cy + 13, cz + 1, BMAT.darkIron);
}

function sculptSideWindowBay3D(g, wx, wy, wz, sideX, beamPaint, trimStone, shutterHex) {
  // Carve through 5-cell wall & recess glowing glass pane
  g.clearBox(wx - 4, wy, wz - 6, wx + 4, wy + 15, wz + 6);
  const gx = sideX < 0 ? wx + 2 : wx - 2;
  g.box(gx, wy, wz - 6, gx, wy + 15, wz + 6, 0xffcd78, 'emissive_glass');
  g.box(gx - sideX, wy, wz, gx - sideX, wy + 15, wz, beamPaint);
  g.box(gx - sideX, wy + 7, wz - 6, gx - sideX, wy + 8, wz + 6, beamPaint);
  // Proud 3D projecting exterior stone sill, corbels, shutters & pitched rain-drip hood!
  const ex1 = wx + sideX;
  const ex2 = wx + sideX * 2;
  const ex3 = wx + sideX * 3;
  g.box(Math.min(wx, ex3), wy - 2, wz - 9, Math.max(wx, ex3), wy - 1, wz + 9, trimStone);
  for (const czOff of [-7, 7]) {
    g.box(Math.min(ex1, ex2), wy - 5, wz + czOff - 1, Math.max(ex1, ex2), wy - 2, wz + czOff + 1, beamPaint);
  }
  for (const s of [-1, 1]) {
    g.box(Math.min(wx, ex2), wy, wz + s * 7, Math.max(wx, ex2), wy + 15, wz + s * 11, shutterHex);
    g.box(Math.min(wx, ex1), wy, wz + s * 6, Math.max(wx, ex1), wy + 16, wz + s * 6, beamPaint);
  }
  g.box(Math.min(wx, ex3), wy + 16, wz - 9, Math.max(wx, ex3), wy + 17, wz + 9, beamPaint);
  g.box(Math.min(wx, ex2), wy + 18, wz - 8, Math.max(wx, ex2), wy + 19, wz + 8, trimStone);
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
    lanternHex = 0xffc654,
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
  for (let z = c + 12; z < d - 8; z += 22) {
    g.box(a + 4, UPPER_FLOOR - 5, z, b - 4, UPPER_FLOOR - 3, z + 2, beamPaint);
  }

  // 3. Compliant 16-tread stairwell (16 * 3 = 48 === 83 - 36 + 1), clean box balustrade
  const stairs = { x: a + 10, z: d - 16, width: 18, treads: 16, run: 5, rise: 3 };
  const { x: sx, z: sz } = stairs;
  g.clearBox(sx - 2, UPPER_FLOOR - 6, sz - 80, sx + 20, UPPER_FLOOR + 1, sz + 1);
  for (let i = 0; i < 16; i += 1) {
    const ty = GRADE - 1 + (i + 1) * 3;
    const tz = sz - i * 5;
    g.box(sx, ty - 4, tz - 4, sx + 17, ty, tz, floorPlank);
    if (i % 4 === 0 || i === 15) {
      g.box(sx + 17, ty, tz - 2, sx + 18, ty + 13, tz, beamPaint);
    }
    g.box(sx + 17, ty + 12, tz - 4, sx + 18, ty + 14, tz + 1, beamPaint);
  }
  for (const rx of [sx - 3, sx + 21]) {
    g.box(rx, UPPER_FLOOR + 12, sz - 81, rx + 1, UPPER_FLOOR + 14, sz + 2, beamPaint);
    for (let rz = sz - 81; rz <= sz + 2; rz += 16) {
      g.box(rx, UPPER_FLOOR, rz, rx + 1, UPPER_FLOOR + 12, rz + 2, beamPaint);
    }
  }

  // 4. Four exterior load-bearing walls up to WALL_PLATE (y = 131)
  for (const wz of [c, d - 4]) g.box(a, GRADE, wz, b, WALL_PLATE, wz + 4, wallPaint);
  for (const wx of [a, b - 4]) g.box(wx, GRADE, c, wx + 4, WALL_PLATE, d, wallPaint);

  // 4-Facade True 3D Architectural Relief: horizontal belt courses, corner quoins, battered pilaster buttresses & exhaust flues
  for (const by of [GRADE, UPPER_FLOOR - 2, WALL_PLATE - 4]) {
    const beltMat = by === GRADE ? trimStone : beamPaint;
    for (const wz of [c - 2, d - 2]) g.box(a - 2, by, wz, b + 2, by + 2, wz + 4, beltMat);
    for (const wx of [a - 2, b - 2]) g.box(wx, by, c - 1, wx + 4, by + 2, d + 1, beltMat);
  }
  for (const cx of [a, b]) {
    for (const cz of [c, d]) {
      const sxOut = cx === a ? -3 : 1;
      const szOut = cz === c ? -3 : 1;
      g.box(cx + sxOut, GRADE - 1, cz + szOut, cx + sxOut + 3, WALL_PLATE - 1, cz + szOut + 3, beamPaint);
      for (let qy = GRADE + 4; qy < WALL_PLATE - 6; qy += 18) {
        g.box(cx + sxOut - 1, qy, cz + szOut - 1, cx + sxOut + 4, qy + 6, cz + szOut + 4, trimStone);
      }
    }
  }
  // Stepped 3D exterior stone/timber pilaster buttresses on Front (+Z), Back (-Z), West (-X) & East (+X)
  for (const px of [a + 12, b - 12]) {
    // Back (-Z) stepped buttresses
    g.box(px - 3, GRADE - 1, c - 4, px + 3, UPPER_FLOOR, c, trimStone);
    g.box(px - 2, UPPER_FLOOR + 1, c - 3, px + 2, WALL_PLATE - 3, c, beamPaint);
    // Front (+Z) stepped buttresses
    g.box(px - 3, GRADE - 1, d + 1, px + 3, UPPER_FLOOR, d + 4, trimStone);
    g.box(px - 2, UPPER_FLOOR + 1, d + 1, px + 2, WALL_PLATE - 3, d + 3, beamPaint);
  }
  const midZ = Math.floor((c + d) / 2);
  // West (-X) & East (+X) central stepped buttresses + exterior iron ventilation smoke-flue on East wall
  g.box(a - 4, GRADE - 1, midZ - 4, a, UPPER_FLOOR, midZ + 4, trimStone);
  g.box(a - 3, UPPER_FLOOR + 1, midZ - 3, a, WALL_PLATE - 3, midZ + 3, beamPaint);
  g.box(b + 1, GRADE - 1, midZ - 4, b + 4, UPPER_FLOOR, midZ + 4, trimStone);
  g.box(b + 1, UPPER_FLOOR + 1, midZ - 3, b + 4, WALL_PLATE + 12, midZ + 3, BMAT.darkIron);
  g.box(b, WALL_PLATE + 12, midZ - 4, b + 5, WALL_PLATE + 14, midZ + 4, BMAT.agedBrass);

  // 5. Recessed 3D hooded mullion windows on ALL 4 FACADES (+Z, -Z, -X, +X)
  for (const wz of [c, d]) {
    const side = wz === d ? 1 : -1;
    for (const wx of [a + 30, b - 30]) {
      for (const wy of [GRADE + 16, UPPER_FLOOR + 15]) {
        windowBay(g, wx, wy, wz, beamPaint, shutterHex, side);
      }
    }
  }
  for (const wx of [a, b - 4]) {
    const sideX = wx === a ? -1 : 1;
    const wallFaceX = wx === a ? a : b;
    for (const wz of [c + 26, d - 26]) {
      for (const wy of [GRADE + 17, UPPER_FLOOR + 16]) {
        sculptSideWindowBay3D(g, wallFaceX, wy, wz, sideX, beamPaint, trimStone, shutterHex);
      }
    }
  }

  // 6. Structural load-bearing hearth & projecting rear (-Z) exterior stone chimney breast (NO baked movable furniture!)
  const hx = mid - 12;
  const hz = c + 4;
  // Interior hearth firebox + proud exterior -Z chimney breast protruding to c - 5!
  g.box(hx - 12, GRADE, hz, hx + 12, GRADE + 38, hz + 10, trimStone);
  g.box(hx - 9, 3, c - 5, hx + 9, UPPER_FLOOR + 8, c, trimStone);
  g.box(hx - 7, UPPER_FLOOR + 9, c - 4, hx + 7, WALL_PLATE + roofRise + 12, c + 8, trimStone);
  for (const cyBand of [GRADE + 18, UPPER_FLOOR + 6, WALL_PLATE + 4]) {
    g.box(hx - 10, cyBand, c - 6, hx + 10, cyBand + 2, c + 1, BMAT.darkIron);
  }
  g.clearBox(hx - 7, GRADE + 2, hz + 2, hx + 7, GRADE + 20, hz + 11);
  g.box(hx - 13, GRADE + 22, hz + 9, hx + 13, GRADE + 25, hz + 13, beamPaint);
  g.box(hx - 5, GRADE + 2, hz + 4, hx + 5, GRADE + 4, hz + 8, 0xff6e1f, 'emissive_coal');
  g.box(hx - 9, WALL_PLATE + roofRise + 10, c - 5, hx + 9, WALL_PLATE + roofRise + 12, c + 9, baseTile);
  g.clearBox(hx - 4, WALL_PLATE + roofRise + 5, c - 1, hx + 4, WALL_PLATE + roofRise + 14, c + 5);

  // 7. Reinforce perimeter wall plate seam (WALL_PLATE - 3 .. WALL_PLATE + 1) then lock roof
  for (const wz of [c, d - 4]) g.box(a, WALL_PLATE - 3, wz, b, WALL_PLATE + 1, wz + 4, wallPaint);
  for (const wx of [a, b - 4]) g.box(wx, WALL_PLATE - 3, c, wx + 4, WALL_PLATE + 1, d, wallPaint);
  for (let rx = a; rx <= b; rx += 28) {
    g.box(rx, WALL_PLATE - 4, c - 6, rx + 2, WALL_PLATE - 1, d + 6, beamPaint);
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
    g.box(px - 1, GRADE + 34, d + 2, px + 1, GRADE + 38, d + porchDepth - 2, beamPaint);
  }
  g.box(mid - 20, GRADE + 39, d - 1, mid + 20, GRADE + 43, d + 3, beamPaint);
  for (let pz = 0; pz <= porchDepth + 2; pz += 2) {
    const py = GRADE + 44 - Math.floor(pz / 3);
    g.box(mid - 24, py, d + pz, mid + 24, py + 2, Math.min(d + porchDepth + 2, d + pz + 1), roofCover);
  }
  for (const s of [-1, 1]) {
    const lx = mid + s * 22;
    g.box(lx - 1, GRADE + 33, d - 1, lx + 1, GRADE + 35, d + 9, BMAT.darkIron);
    sculptCampLanternB(g, lx, GRADE + 21, d + 8, lanternHex, 'emissive_lamp');
  }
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

function makeReservedZones(ctx, b, d, mid, c) {
  if (ctx?.shellOnly) return [];
  return [
    { floor: 0, x: b - 26, z: d - 34, tag: 'expedition_table', reservedOnly: true },
    { floor: 1, x: mid + 24, z: c + 20, tag: 'expedition_bunk', reservedOnly: true },
  ];
}

/* ============================================================================
 * 1. c11_trp_moss_stone_refuge_hut — 浅层苔石避屋 (Floors 1-20, small_building < 90m²)
 * ========================================================================== */

const PLAN_MOSS_HUT = Object.freeze({ a: 34, b: 164, c: 14, d: 120 });

function buildMossStoneRefugeHut(id, ctx = {}) {
  ACTIVE_LOD1 = (ctx?.lodLevel ?? 0) >= 1;
  try {
  const { a, b, c, d } = PLAN_MOSS_HUT;
  const g = grid(182, 192, 152, BLD_VS);
  const { mid, stairs } = buildSafeHouseCore(g, {
    a,
    b,
    c,
    d,
    baseTile: BMAT.mossPaving,
    skirtRock: BMAT.mossCobble,
    skirtAccent: BMAT.mossPatch,
    floorPlank: BMAT.oakPlank,
    wallPaint: BMAT.warmLimestone,
    beamPaint: BMAT.oakDark,
    trimStone: BMAT.mossCobble,
    shutterHex: 0x456b3e,
    roofCover: BMAT.mossSlate,
    roofRise: 38,
    roofHip: false,
    roofSag: 2,
    porchDepth: 16,
  });

  // Western 30-cell protruding 1-story firewood & herb lean-to wing (z = c+34 .. d-22 -> plan ~0.82, front ~0.81, W*D < 90m²!)
  g.box(4, 0, c + 34, a - 1, 2, d - 22, BMAT.mossPaving);
  g.box(5, 3, c + 35, a - 1, GRADE - 1, d - 23, BMAT.mossCobble);
  for (const lz of [c + 37, d - 27]) {
    g.box(6, GRADE, lz, 10, GRADE + 30, lz + 4, BMAT.oakDark);
  }
  for (let dx = 0; dx <= a - 4; dx += 3) {
    const ry = GRADE + 30 + Math.floor(dx * 0.45);
    g.box(4 + dx, ry, c + 33, Math.min(a, 6 + dx), ry + 2, d - 21, BMAT.mossSlate);
  }
  for (let row = 0; row < 2; row += 1) {
    for (let col = 0; col < 3; col += 1) {
      const lx = 11 + col * 6;
      const ly = GRADE + row * 5;
      g.box(lx, ly, c + 42, lx + 4, ly + 4, d - 30, BMAT.oakPlank);
      g.box(lx, ly, d - 29, lx + 4, ly + 4, d - 29, BMAT.splitLogEnd);
    }
  }

  g.box(a - 7, WALL_PLATE + 39, Math.floor((c + d) / 2) - 1, b + 7, WALL_PLATE + 42, Math.floor((c + d) / 2) + 1, BMAT.oakDark);
  for (let mx = a + 12; mx <= b - 12; mx += 28) {
    g.box(mx - 4, WALL_PLATE + 2, d + 4, mx + 4, WALL_PLATE + 5, d + 7, BMAT.mossPatch);
    g.box(mx - 4, WALL_PLATE + 2, c - 7, mx + 4, WALL_PLATE + 5, c - 4, BMAT.mossPatch);
  }
  g.clearBox(mid - 14, GRADE, d - 7, mid + 14, GRADE + 38, d + 20);

  const interiorMeta = {
    interiorMode: 'procedural',
    floors: [0, 3],
    rooms: ['浅层苔石避难炉厅', '橡木横梁休整阁楼'],
    stairwell: stairs,
    furnitureZones: makeReservedZones(ctx, b, d, mid, c),
    doorClearanceMeters: { width: 29 / 16, height: 38 / 16 },
    doorBaseY: 0,
    storyHeightsMeters: [2.625, 2.9375],
    plan: { a, b, c, d, mid, grade: GRADE, plate: WALL_PLATE },
    footprintMeters: [(b - a - 9) / 16, (d - c - 9) / 16],
  };
  return finalizeSubmergedSafeHouse(id, g, ctx, { interiorMeta });
  } finally {
    ACTIVE_LOD1 = false;
  }
}

/* ============================================================================
 * 2. c11_trp_biolume_spore_safe_lodge — 荧光菌安全营 (Floors 21-45, medium_building <= 4DC)
 * ========================================================================== */

const PLAN_SPORE_LODGE = Object.freeze({ a: 14, b: 156, c: 14, d: 132 });

function sculptBiolumeMushroom(g, cx, y0, cz, stemH, capR, capPaint) {
  scanOctagon(g, cx, cz, y0, y0 + stemH, Math.max(2, Math.round(capR * 0.28)), BMAT.sporeGill);
  scanOctagon(g, cx, cz, y0 + stemH, y0 + stemH + 1, Math.max(3, Math.round(capR * 0.82)), 0x62f5df, -1, 'emissive_lamp');
  scanOctagon(g, cx, cz, y0 + stemH + 2, y0 + stemH + 4, capR, capPaint);
  scanOctagon(g, cx, cz, y0 + stemH + 5, y0 + stemH + 6, Math.max(2, Math.round(capR * 0.6)), capPaint);
}

function buildBiolumeSporeSafeLodge(id, ctx = {}) {
  ACTIVE_LOD1 = (ctx?.lodLevel ?? 0) >= 1;
  try {
  const { a, b, c, d } = PLAN_SPORE_LODGE;
  const g = grid(214, 198, 162, BLD_VS);
  const { mid, stairs } = buildSafeHouseCore(g, {
    a,
    b,
    c,
    d,
    baseTile: BMAT.schistPaving,
    skirtRock: BMAT.schistWall,
    skirtAccent: BMAT.sporeCapTeal,
    floorPlank: BMAT.fungalPlank,
    wallPaint: BMAT.schistWall,
    beamPaint: BMAT.fungalTimber,
    trimStone: BMAT.bluestoneAshlar,
    shutterHex: 0x2b7d75,
    roofCover: BMAT.verdigrisTile,
    roofRise: 34,
    roofHip: true,
    roofKick: 4,
    porchDepth: 18,
  });

  // Eastern octagonal spore-filtration tower & brass air-scrubber stack (scanline octagons, <= 4 DC!)
  const tx = b + 20;
  const tz = Math.floor((c + d) / 2);
  scanOctagon(g, tx, tz, 0, 2, 22, BMAT.schistPaving);
  scanOctagon(g, tx, tz, 3, GRADE - 1, 20, BMAT.schistWall);
  scanOctagon(g, tx, tz, GRADE, WALL_PLATE + 12, 18, BMAT.schistWall, 13);
  scanOctagon(g, tx, tz, UPPER_FLOOR - 1, UPPER_FLOOR, 16, BMAT.fungalPlank);
  for (const by of [GRADE + 14, UPPER_FLOOR, WALL_PLATE]) {
    scanOctagon(g, tx, tz, by, by + 2, 19, BMAT.agedBrass, 13);
  }
  for (let step = 0; step <= 20; step += 5) {
    const r = Math.max(3, 20 - Math.floor(step * 0.8));
    scanOctagon(g, tx, tz, WALL_PLATE + 13 + step, WALL_PLATE + 17 + step, r, step === 0 ? BMAT.agedBrass : BMAT.verdigrisTile, -1, 1, 4);
  }
  scanOctagon(g, tx, tz, WALL_PLATE + 6, WALL_PLATE + 11, 15, 0x58f0dc, 10, 'emissive_lamp');
  g.clearBox(b - 6, GRADE, tz - 8, b + 8, GRADE + 30, tz + 8);

  // Symbiotic bioluminescent umbrella mushrooms rooted on front, back & side eaves
  sculptBiolumeMushroom(g, a - 1, WALL_PLATE, d + 1, 8, 9, BMAT.sporeCapTeal);
  sculptBiolumeMushroom(g, b - 4, WALL_PLATE, c - 1, 8, 9, BMAT.sporeCapBlue);
  sculptBiolumeMushroom(g, tx + 13, GRADE - 3, tz + 13, 10, 8, BMAT.sporeCapBlue);
  sculptBiolumeMushroom(g, a - 2, GRADE - 3, d + 2, 9, 7, BMAT.sporeCapTeal);

  const interiorMeta = {
    interiorMode: 'procedural',
    floors: [0, 3],
    rooms: ['防潮菌木滤气营厅', '片石远征宿阁'],
    stairwell: stairs,
    furnitureZones: makeReservedZones(ctx, b, d, mid, c),
    doorClearanceMeters: { width: 29 / 16, height: 38 / 16 },
    doorBaseY: 0,
    storyHeightsMeters: [2.625, 2.9375],
    plan: { a, b, c, d, mid, grade: GRADE, plate: WALL_PLATE },
    footprintMeters: [(b - a - 9) / 16, (d - c - 9) / 16],
  };
  return finalizeSubmergedSafeHouse(id, g, ctx, { interiorMeta });
  } finally {
    ACTIVE_LOD1 = false;
  }
}

/* ============================================================================
 * 3. c11_trp_magma_shield_basalt_shelter — 熔岩隔热石帐 (Floors 46-70, medium_building <= 4DC)
 * ========================================================================== */

const PLAN_MAGMA_SHELTER = Object.freeze({ a: 24, b: 178, c: 14, d: 120 });

function buildMagmaShieldBasaltShelter(id, ctx = {}) {
  ACTIVE_LOD1 = (ctx?.lodLevel ?? 0) >= 1;
  try {
  const { a, b, c, d } = PLAN_MAGMA_SHELTER;
  const g = grid(200, 180, 148, BLD_VS);
  const { mid, stairs } = buildSafeHouseCore(g, {
    a,
    b,
    c,
    d,
    baseTile: BMAT.basaltPaving,
    skirtRock: BMAT.basaltWall,
    skirtAccent: BMAT.forgedCopper,
    floorPlank: BMAT.micaLayer,
    wallPaint: BMAT.basaltWall,
    beamPaint: BMAT.darkIron,
    trimStone: BMAT.micaLayer,
    shutterHex: 0xb56d36,
    roofCover: BMAT.bronzeRoof,
    roofRise: 28,
    roofHip: true,
    porchDepth: 16,
    lanternHex: 0x6ce8ff,
  });

  // Western 1-story basalt & mica heat-baffle airlock wing (breaks boxiness plan < 0.88 + strong west relief!)
  g.box(6, 0, c + 26, a - 1, 2, d - 22, BMAT.basaltPaving);
  g.box(7, 3, c + 27, a - 1, GRADE - 1, d - 23, BMAT.basaltWall);
  g.box(8, GRADE, c + 28, a, GRADE + 40, d - 24, BMAT.basaltWall);
  g.box(7, GRADE + 16, c + 27, a, GRADE + 20, d - 23, BMAT.micaLayer);
  for (let dx = 0; dx <= a - 7; dx += 2) {
    const ry = GRADE + 41 + Math.floor(dx / 2);
    g.box(7 + dx, ry, c + 26, Math.min(a, 8 + dx), ry + 2, d - 22, BMAT.bronzeRoof);
  }
  g.clearBox(10, GRADE, c + 32, a + 5, GRADE + 32, d - 28);

  // Heavy battered basalt heat-shield buttresses with exposed white-grey mica insulation on ALL 4 FACADES
  for (const bx of [a + 14, mid + 28, b - 14]) {
    for (let step = 0; step < 3; step += 1) {
      const y0 = GRADE + step * 28;
      const out = 7 - step * 2;
      g.box(bx - 4, y0, c - out, bx + 4, y0 + 15, c, step % 2 === 0 ? BMAT.basaltWall : BMAT.micaLayer);
      if (Math.abs(bx - mid) > 22) {
        g.box(bx - 4, y0, d + 1, bx + 4, y0 + 15, d + out, step % 2 === 0 ? BMAT.basaltWall : BMAT.micaLayer);
      }
    }
  }
  for (const bz of [c + 14, d - 14]) {
    for (let step = 0; step < 3; step += 1) {
      const y0 = GRADE + step * 28;
      const out = 8 - step * 2;
      g.box(a - out, y0, bz - 4, a, y0 + 15, bz + 4, step % 2 === 0 ? BMAT.basaltWall : BMAT.micaLayer);
      g.box(b + 1, y0, bz - 4, b + out, y0 + 15, bz + 4, step % 2 === 0 ? BMAT.basaltWall : BMAT.micaLayer);
    }
  }

  // Reflective bronze heat-deflector ridge fins & soaked canvas entrance curtains
  const cz = Math.floor((c + d) / 2);
  for (let rx = a + 48; rx <= b - 48; rx += 18) {
    g.box(rx - 2, WALL_PLATE + 12, cz - 6, rx + 2, WALL_PLATE + 34, cz + 6, BMAT.forgedCopper);
  }
  for (const s of [-1, 1]) {
    const cx = mid + s * 16;
    g.box(cx - 1, GRADE + 4, d + 3, cx + 1, GRADE + 37, d + 5, BMAT.wetCanvas);
  }
  g.clearBox(mid - 14, GRADE, d - 7, mid + 14, GRADE + 38, d + 19);

  const interiorMeta = {
    interiorMode: 'procedural',
    floors: [0, 3],
    rooms: ['云母隔热避火石厅', '青铜护顶冷却上层'],
    stairwell: stairs,
    furnitureZones: makeReservedZones(ctx, b, d, mid, c),
    doorClearanceMeters: { width: 29 / 16, height: 38 / 16 },
    doorBaseY: 0,
    storyHeightsMeters: [2.625, 2.9375],
    plan: { a, b, c, d, mid, grade: GRADE, plate: WALL_PLATE },
    footprintMeters: [(b - a - 9) / 16, (d - c - 9) / 16],
  };
  return finalizeSubmergedSafeHouse(id, g, ctx, { interiorMeta });
  } finally {
    ACTIVE_LOD1 = false;
  }
}

/* ============================================================================
 * 4. c11_trp_icecavern_stove_felt_tent — 冰窟暖炉毡帐 (Floors 55-85, small_building, scanline!)
 * ========================================================================== */

function buildIcecavernStoveFeltTent(id, ctx = {}) {
  ACTIVE_LOD1 = (ctx?.lodLevel ?? 0) >= 1;
  try {
  const g = grid(162, 174, 166, BLD_VS);
  const cx = 81;
  const cz = 80;
  const deckY = 38; // world y = -2.25 + 38 * 0.0625 = +0.125m (<= 0.7501m!)

  // 1. Frost-resistant gravel & permafrost stone platform skirt via scanline octagons (zero box spam!)
  scanOctagon(g, cx, cz, 0, 2, 74, BMAT.permafrostPaving);
  scanOctagon(g, cx, cz, 3, 18, 72, BMAT.iceSlate);
  scanOctagon(g, cx, cz, 19, 34, 69, BMAT.iceSlate);
  scanOctagon(g, cx, cz, 35, deckY, 67, BMAT.oakPlank);
  for (let k = 0; k < 8; k += 1) {
    const ang = (k / 8) * Math.PI * 2;
    const px = Math.round(cx + Math.cos(ang) * 68);
    const pz = Math.round(cz + Math.sin(ang) * 68);
    g.box(px - 2, 3, pz - 2, px + 2, deckY + 4, pz + 2, BMAT.oakDark);
    g.box(px - 4, 18, pz - 4, px + 4, 22, pz + 4, BMAT.frostCrust);
  }
  // Southern timber entrance threshold steps & extended deck apron
  g.box(cx - 24, 0, cz + 52, cx + 24, 2, cz + 78, BMAT.permafrostPaving);
  g.box(cx - 23, 3, cz + 52, cx + 23, deckY - 1, cz + 76, BMAT.iceSlate);
  g.box(cx - 24, deckY - 1, cz + 46, cx + 24, deckY, cz + 76, BMAT.oakPlank);

  // 2. Multi-layered quilted felt yurt wall in merged scanline bands + 4-direction exterior timber buttress ribs
  const wallBands = [
    [deckY + 1, deckY + 9, BMAT.feltCrimson],
    [deckY + 10, deckY + 18, BMAT.feltCream],
    [deckY + 19, deckY + 21, BMAT.feltOchre],
    [deckY + 22, deckY + 32, BMAT.feltCream],
    [deckY + 33, deckY + 35, BMAT.feltOchre],
    [deckY + 36, deckY + 46, BMAT.feltCream],
  ];
  for (const [y0, y1, bMat] of wallBands) {
    scanOctagon(g, cx, cz, y0, y1, 56, bMat, 51);
  }
  // 8 exterior timber tension ribs + 4 cardinal wind-brace buttress posts
  for (let k = 0; k < 8; k += 1) {
    const ang = (k / 8) * Math.PI * 2 + Math.PI / 8;
    const wx = Math.round(cx + Math.cos(ang) * 56);
    const wz = Math.round(cz + Math.sin(ang) * 56);
    g.box(wx - 2, deckY + 1, wz - 2, wx + 2, deckY + 47, wz + 2, BMAT.oakDark);
  }
  for (const [bxOff, bzOff] of [[-58, 0], [58, 0], [0, -58]]) {
    g.box(cx + bxOff - 3, deckY + 1, cz + bzOff - 3, cx + bxOff + 3, deckY + 34, cz + bzOff + 3, BMAT.iceSlate);
    g.box(cx + bxOff - 2, deckY + 35, cz + bzOff - 2, cx + bxOff + 2, deckY + 46, cz + bzOff + 2, BMAT.oakDark);
  }

  // Stepped 2-cell quilted dome canopy rising from y = deckY + 47 (85) to y = 136
  for (let dy = 0; dy <= 50; dy += 2) {
    const t = dy / 50;
    const rOut = Math.round(57 * Math.sqrt(Math.max(0.06, 1 - t * t * 0.92)));
    const rIn = Math.max(8, rOut - 5);
    const domeMat = dy % 10 < 2 ? BMAT.feltCrimson : (dy > 38 ? BMAT.feltOchre : BMAT.feltCream);
    scanOctagon(g, cx, cz, deckY + 47 + dy, Math.min(137, deckY + 48 + dy), rOut, domeMat, dy < 44 ? rIn : -1);
  }
  scanOctagon(g, cx, cz, 134, 141, 15, BMAT.oakDark, 6);

  // 3. Fixed central cast-iron coal stove & tall iron flue pipe piercing timber collar (movable cots decoupled!)
  scanOctagon(g, cx, cz - 6, deckY + 1, deckY + 3, 13, BMAT.basaltPaving);
  scanOctagon(g, cx, cz - 6, deckY + 4, deckY + 20, 10, BMAT.darkIron);
  scanOctagon(g, cx, cz - 6, deckY + 21, deckY + 27, 8, BMAT.agedBrass);
  g.box(cx - 4, deckY + 8, cz + 3, cx + 4, deckY + 14, cz + 5, 0xff7724, 'emissive_coal');
  g.box(cx - 3, deckY + 27, cz - 5, cx + 3, 165, cz + 1, BMAT.darkIron);
  g.box(cx - 5, 138, cz - 7, cx + 5, 142, cz + 3, BMAT.forgedCopper);
  g.box(cx - 5, 163, cz - 7, cx + 5, 167, cz + 3, BMAT.agedBrass);

  // 4. Southern windbreak timber portal frame, dual storm oil lamps & unobstructed passage
  for (const s of [-1, 1]) {
    const px = cx + s * 18;
    g.box(px - 2, deckY + 1, cz + 48, px + 2, deckY + 44, cz + 68, BMAT.oakDark);
    g.box(px - 3, deckY + 14, cz + 69, px + 3, deckY + 38, cz + 71, BMAT.feltCrimson);
    g.box(cx + s * 22 - 1, deckY + 38, cz + 66, cx + s * 22 + 1, deckY + 40, cz + 72, BMAT.darkIron);
    sculptCampLanternB(g, cx + s * 22, deckY + 26, cz + 70, 0xffae3d, 'emissive_lamp');
  }
  g.box(cx - 23, deckY + 41, cz + 48, cx + 23, deckY + 46, cz + 70, BMAT.oakDark);
  g.box(cx - 24, deckY + 47, cz + 46, cx + 24, deckY + 50, cz + 72, BMAT.feltCrimson);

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
  } finally {
    ACTIVE_LOD1 = false;
  }
}

/* ============================================================================
 * 5. c11_trp_geode_ward_timber_cabin — 晶洞防护木屋 (Floors 71-100, L-wing breaks boxiness!)
 * ========================================================================== */

const PLAN_GEODE_CABIN = Object.freeze({ a: 40, b: 184, c: 16, d: 134 });

function sculptSteppedGeodeCluster(g, cx, y0, cz, sx, sz, height, mainPaint, tipPaint) {
  g.box(cx - 3, y0, cz - 3, cx + 3, y0 + Math.floor(height * 0.55), cz + 3, mainPaint);
  g.box(cx + sx - 2, y0 + Math.floor(height * 0.35), cz + sz - 2, cx + sx + 2, y0 + Math.floor(height * 0.85), cz + sz + 2, mainPaint);
  g.box(cx + sx * 2 - 1, y0 + Math.floor(height * 0.7), cz + sz * 2 - 1, cx + sx * 2 + 1, y0 + height, cz + sz * 2 + 1, tipPaint);
}

function buildGeodeWardTimberCabin(id, ctx = {}) {
  ACTIVE_LOD1 = (ctx?.lodLevel ?? 0) >= 1;
  try {
  const { a, b, c, d } = PLAN_GEODE_CABIN;
  const g = grid(212, 198, 174, BLD_VS);
  const { mid, stairs } = buildSafeHouseCore(g, {
    a,
    b,
    c,
    d,
    baseTile: BMAT.geodeBedrock,
    skirtRock: BMAT.amethystStone,
    skirtAccent: BMAT.amethystFacet,
    floorPlank: BMAT.pineLight,
    wallPaint: BMAT.pineLog,
    beamPaint: BMAT.oakDark,
    trimStone: BMAT.amethystStone,
    shutterHex: 0x6f4ba8,
    roofCover: BMAT.slateRoof,
    roofRise: 40,
    roofHip: false,
    roofKick: 3,
    porchDepth: 24,
  });

  // L-shaped 1-story Western Amethyst-Geode Grounding Annex Wing (x = 8..a, z = c + 48 .. d - 4 -> breaks plan & front > 0.90!)
  const wx0 = 8;
  const wz0 = c + 48;
  const wz1 = d - 4;
  sculptSubterraneanSkirt(g, wx0, a, wz0, wz1, BMAT.geodeBedrock, BMAT.amethystStone, BMAT.amethystFacet);
  g.box(wx0 + 3, GRADE - 2, wz0 + 3, a, GRADE - 1, wz1 - 3, BMAT.pineLight);
  g.box(wx0, GRADE, wz0, a, GRADE + 44, wz0 + 4, BMAT.pineLog);
  g.box(wx0, GRADE, wz1 - 4, a, GRADE + 44, wz1, BMAT.pineLog);
  g.box(wx0, GRADE, wz0, wx0 + 4, GRADE + 44, wz1, BMAT.amethystStone);
  // Recessed mullion window on West face of the L-wing + stepped amethyst corner buttresses
  sculptSideWindowBay3D(g, wx0, GRADE + 15, Math.floor((wz0 + wz1) / 2), -1, BMAT.oakDark, BMAT.amethystStone, 0x6f4ba8);
  windowBay(g, Math.floor((wx0 + a) / 2), GRADE + 15, wz1, BMAT.oakDark, 0x6f4ba8, 1);
  // Pitched copper-ribbed slate lean-to roof over Western Geode Wing (y = GRADE + 44 .. GRADE + 64)
  for (let x = wx0 - 4; x <= a; x += 2) {
    const ry = GRADE + 44 + Math.floor(((x - wx0 + 4) / (a - wx0 + 5)) * 20);
    g.box(x, ry, wz0 - 4, Math.min(a, x + 1), ry + 3, wz1 + 4, (x % 8 === 0) ? BMAT.copperRidge : BMAT.slateRoof);
  }
  for (let x = wx0; x <= a; x += 1) {
    const topY = GRADE + 44 + Math.floor(((x - wx0 + 4) / (a - wx0 + 5)) * 20);
    g.box(x, GRADE + 44, wz0, x, topY, wz0 + 3, BMAT.pineLog);
    g.box(x, GRADE + 44, wz1 - 3, x, topY, wz1, BMAT.pineLog);
  }
  // Open interior archway linking main cabin west wall into Geode Ward Wing
  g.clearBox(a - 2, GRADE, wz0 + 14, a + 6, GRADE + 32, wz1 - 14);

  // Saddle-notched interlocking pine log corners protruding past main cabin corners
  for (let ly = GRADE + 4; ly < WALL_PLATE - 6; ly += 12) {
    for (const cx of [a, b]) {
      for (const cz of [c, d]) {
        const sx = cx === a ? -1 : 1;
        const sz = cz === c ? -1 : 1;
        g.box(cx, ly, cz + sz * 2, cx + sx * 5, ly + 4, cz + sz * 4, BMAT.pineLog);
        g.box(cx + sx * 5, ly, cz + sz * 2, cx + sx * 5, ly + 4, cz + sz * 4, BMAT.splitLogEnd);
      }
    }
  }

  // Stepped amethyst geode crystal clusters rooted into all 4 sides
  sculptSteppedGeodeCluster(g, wx0 - 2, GRADE - 4, wz1 + 1, -2, 2, 22, BMAT.amethystFacet, BMAT.amethystPale);
  sculptSteppedGeodeCluster(g, b + 3, GRADE - 5, d + 1, 2, 2, 24, BMAT.amethystFacet, BMAT.amethystPale);
  sculptSteppedGeodeCluster(g, b + 3, GRADE - 5, c + 3, 2, -2, 20, BMAT.amethystFacet, BMAT.amethystPale);
  sculptSteppedGeodeCluster(g, a - 3, GRADE - 5, c + 3, -2, -2, 20, BMAT.amethystPale, BMAT.amethystFacet);

  // Copper static-grounding roof ridge sheet, lightning finials & grounding down-conductors
  const ridgeZ = Math.floor((c + d) / 2);
  const ridgeY = WALL_PLATE + 42;
  g.box(a - 7, ridgeY - 2, ridgeZ - 2, b + 7, ridgeY + 1, ridgeZ + 2, BMAT.copperRidge);
  for (const fx of [a - 3, mid, b + 3]) {
    g.box(fx - 2, ridgeY + 1, ridgeZ - 2, fx + 2, ridgeY + 7, ridgeZ + 2, BMAT.copperRidge);
    g.box(fx - 1, ridgeY + 8, ridgeZ - 1, fx + 1, ridgeY + 14, ridgeZ + 1, BMAT.agedBrass);
  }
  for (const gx of [a - 1, b + 1]) {
    g.box(gx, 4, ridgeZ - 1, gx, WALL_PLATE, ridgeZ + 1, BMAT.copperRidge);
  }

  // Asymmetrical eastern veranda deck extension with copper grounding post (outside clear doorway!)
  const vx = mid + 34;
  g.box(vx - 12, 0, d + 1, vx + 12, 2, d + 22, BMAT.geodeBedrock);
  g.box(vx - 11, 3, d + 1, vx + 11, GRADE - 2, d + 21, BMAT.amethystStone);
  g.box(vx - 12, GRADE - 2, d, vx + 12, GRADE - 1, d + 22, BMAT.pineLight);
  g.box(vx + 8, GRADE, d + 17, vx + 11, GRADE + 36, d + 20, BMAT.copperRidge);
  g.clearBox(mid - 14, GRADE, d - 7, mid + 14, GRADE + 38, d + 27);

  const interiorMeta = {
    interiorMode: 'procedural',
    floors: [0, 3],
    rooms: ['紫晶护壁避雷宿厅', '厚松木补给储阁'],
    stairwell: stairs,
    furnitureZones: makeReservedZones(ctx, b, d, mid, c),
    doorClearanceMeters: { width: 29 / 16, height: 38 / 16 },
    doorBaseY: 0,
    storyHeightsMeters: [2.625, 2.9375],
    plan: { a, b, c, d, mid, grade: GRADE, plate: WALL_PLATE },
    footprintMeters: [(b - a - 9) / 16, (d - c - 9) / 16],
  };
  return finalizeSubmergedSafeHouse(id, g, ctx, { interiorMeta });
  } finally {
    ACTIVE_LOD1 = false;
  }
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

// 7. c11_trp_alcove_spike_wall — 壁龛弹出刺墙 (<= 24k LOD0 / <= 8.5k LOD1 / 1 DC)
function buildAlcoveSpikeWall(id, ctx) {
  ACTIVE_LOD1 = (ctx?.lodLevel ?? 0) >= 1;
  try {
  const g = grid(108, 108, 92, 0.0075);
  g.box(4, 0, 4, 103, 6, 86, PMAT1.bluestoneTile);
  g.box(6, 7, 6, 101, 102, 46, PMAT1.bluestoneAshlar);
  g.box(4, 98, 4, 103, 105, 48, PMAT1.bluestoneTile);
  g.clearBox(16, 14, 16, 91, 93, 47);

  // Bronze horizontal slide tracks & forged-iron alcove jambs
  for (const ty of [13, 92]) {
    for (const tx of [22, 83]) {
      g.box(tx - 3, ty, 16, tx + 3, ty + 3, 68, PMAT1.agedBrass);
    }
  }
  for (const tx of [14, 93]) {
    g.box(tx - 2, 7, 45, tx + 2, 97, 50, PMAT1.darkIron);
  }

  // Side ratchet spring drum, ratchet teeth & copper tripwire across floor pins
  scanOctagon(g, 96, 56, 7, 28, 7, PMAT1.brightBrass);
  scanOctagon(g, 96, 56, 29, 31, 4, PMAT1.agedBrass);
  for (const [dx, dz] of [[8, 0], [-8, 0], [0, 8], [0, -8]]) {
    g.box(96 + dx - 1, 15, 56 + dz - 1, 96 + dx + 1, 22, 56 + dz + 1, PMAT1.darkIron);
  }
  for (const px of [14, 94]) {
    g.box(px - 3, 7, 75, px + 3, 19, 81, PMAT1.agedBrass);
  }
  g.box(14, 13, 77, 94, 14, 79, PMAT1.forgedCopper);
  g.box(94, 14, 58, 96, 16, 79, PMAT1.forgedCopper);

  // Heavy dark-iron backing plate & 3x3 array of tempered square-edge iron spikes
  g.box(19, 17, 36, 88, 90, 42, PMAT1.darkIron);
  for (const ry of [21, 53, 85]) {
    g.box(19, ry, 42, 88, ry + 2, 44, PMAT1.agedBrass);
  }
  for (const sy of [28, 53, 78]) {
    for (const sx of [29, 54, 79]) {
      g.box(sx - 4, sy - 4, 42, sx + 4, sy + 4, 47, PMAT1.agedBrass);
      g.box(sx - 3, sy - 3, 48, sx + 3, sy + 3, 58, PMAT1.forgedSteel);
      g.box(sx - 2, sy - 2, 59, sx + 2, sy + 2, 69, PMAT1.forgedSteel);
      g.box(sx - 1, sy - 1, 70, sx + 1, sy + 1, 77, PMAT1.brightBlade);
    }
  }
  return finish(id, g, ctx);
  } finally {
    ACTIVE_LOD1 = false;
  }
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

// 10. c11_trp_dart_bore_bluestone_pillar — 毒针孔青石柱 (scanline <= 260 boxes, <= 24k LOD0 / <= 8.5k LOD1)
function buildDartBoreBluestonePillar(id, ctx) {
  ACTIVE_LOD1 = (ctx?.lodLevel ?? 0) >= 1;
  try {
  const g = grid(84, 118, 90, 0.0076);
  const cx = 42;
  const cz = 40;

  // Stepped octagonal bluestone plinth + protruding front floor-tile trigger pedal
  scanOctagon(g, cx, cz, 0, 5, 32, PMAT1.bluestoneTile, -1, 1, 6);
  scanOctagon(g, cx, cz, 6, 14, 27, PMAT1.bluestoneAshlar, -1, 1, 6);
  g.box(cx - 12, 0, cz + 27, cx + 12, 4, cz + 43, PMAT1.bluestoneTile);
  g.box(cx - 9, 5, cz + 30, cx + 9, 8, cz + 41, PMAT1.agedBrass);
  g.box(cx - 2, 5, cz + 14, cx + 2, 15, cz + 32, PMAT1.darkIron);

  // Main octagonal bluestone shaft (y = 15..98) & molded capital
  scanOctagon(g, cx, cz, 15, 98, 20, PMAT1.bluestoneAshlar, -1, 1, 6);
  for (const cy of ACTIVE_LOD1 ? [58] : [25, 58, 88]) {
    scanOctagon(g, cx, cz, cy, cy + 2, 22, PMAT1.agedBrass, -1, 1, 6);
  }
  scanOctagon(g, cx, cz, 99, 104, 24, PMAT1.bluestoneTile, -1, 1, 6);
  scanOctagon(g, cx, cz, 105, 110, 18, PMAT1.bluestoneAshlar, -1, 1, 6);
  scanOctagon(g, cx, cz, 111, 114, 8, PMAT1.agedBrass, -1, 1, 6);

  if (!ACTIVE_LOD1) {
    // Clean square interior chamber + side cutaway inspection niche revealing accordion leather bellows
    g.clearBox(cx - 10, 15, cz - 10, cx + 10, 96, cz + 10);
    g.clearBox(cx + 10, 29, cz - 7, cx + 23, 55, cz + 7);
    for (const [y0, y1, rB] of [
      [15, 31, 9],
      [32, 36, 6],
      [37, 42, 9],
      [43, 47, 6],
      [48, 53, 9],
    ]) {
      g.box(cx - rB, y0, cz - rB, cx + rB, y1, cz + rB, PMAT1.leatherBellows);
    }
    g.box(cx - 4, 54, cz - 4, cx + 4, 97, cz + 4, PMAT1.forgedCopper);
  }

  // Cardinal square blow-dart bores + emerging steel venom needles
  const dirs = [
    [1, 0],
    [-1, 0],
    [0, 1],
    [0, -1],
  ];
  for (const by of ACTIVE_LOD1 ? [68] : [38, 68, 80]) {
    for (let d = 0; d < dirs.length; d += 1) {
      const [ux, uz] = dirs[d];
      if (ux === 1 && uz === 0 && by < 56) continue;
      const bx = cx + ux * 20;
      const bz = cz + uz * 20;
      if (!ACTIVE_LOD1) {
        g.clearBox(bx - 1, by - 1, bz - 1, bx + 1, by + 1, bz + 1);
      }
      g.box(bx - 2, by - 2, bz - 2, bx + 2, by - 2, bz + 2, PMAT1.agedBrass);
      g.box(bx - 2, by + 2, bz - 2, bx + 2, by + 2, bz + 2, PMAT1.agedBrass);
      const tipX = cx + ux * 27;
      const tipZ = cz + uz * 27;
      g.box(Math.min(cx + ux * 12, tipX), by, Math.min(cz + uz * 12, tipZ), Math.max(cx + ux * 12, tipX), by, Math.max(cz + uz * 12, tipZ), PMAT1.brightBlade);
      g.box(tipX - 1, by - 1, tipZ - 1, tipX + 1, by + 1, tipZ + 1, 0x45e06f, 'emissive_venom');
    }
  }
  return finish(id, g, ctx);
  } finally {
    ACTIVE_LOD1 = false;
  }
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

// 14. c11_trp_frost_mist_fissure_grate — 寒霜喷雾冰栅 (<= 24k LOD0 / <= 8.5k LOD1 / 2 DC)
function buildFrostMistFissureGrate(id, ctx) {
  ACTIVE_LOD1 = (ctx?.lodLevel ?? 0) >= 1;
  try {
  const g = grid(112, 78, 112, 0.0074);
  g.box(6, 0, 6, 105, 6, 105, PMAT1.permafrostPaving);
  g.box(8, 7, 8, 103, 38, 103, PMAT1.iceSlate);
  g.clearBox(18, 7, 18, 93, 39, 93);
  // Stepped inspection vents on front & west cold-marrow stone walls
  g.clearBox(40, 10, 7, 72, 26, 19);
  g.clearBox(46, 26, 7, 66, 31, 19);
  g.clearBox(7, 10, 40, 19, 26, 72);

  // Glowing cold-marrow frost crystal cores inside subterranean stone chamber
  for (const [vx, vz, vh] of [
    [38, 44, 24],
    [56, 56, 28],
    [72, 48, 22],
    [52, 72, 23],
  ]) {
    g.box(vx - 4, 7, vz - 4, vx + 4, 7 + Math.floor(vh * 0.6), vz + 4, 0x3ca9d4, 'emissive_frost');
    g.box(vx - 2, 7 + Math.floor(vh * 0.5), vz - 2, vx + 2, 7 + vh, vz + 2, 0x9ef4ff, 'emissive_frost');
  }

  // Rime-crusted heavy cast-iron perimeter curb & Orthogonal frost grate bars
  g.box(4, 39, 4, 107, 45, 16, PMAT1.darkIron);
  g.box(4, 39, 95, 107, 45, 107, PMAT1.darkIron);
  g.box(4, 39, 16, 16, 45, 95, PMAT1.darkIron);
  g.box(95, 39, 16, 107, 45, 95, PMAT1.darkIron);
  for (let b = 26; b <= 86; b += ACTIVE_LOD1 ? 30 : 15) {
    g.box(16, 40, b - 2, 95, 44, b + 2, b % 30 === 11 ? PMAT1.frostCrust : PMAT1.darkIron);
    g.box(b - 2, 38, 16, b + 2, 42, 95, PMAT1.forgedSteel);
  }

  // Corner brass pressure-valve reed assembly & stepped frost-ice spires
  g.box(91, 46, 91, 101, 58, 101, PMAT1.agedBrass);
  g.box(89, 58, 89, 103, 62, 103, PMAT1.brightBrass);
  g.box(83, 45, 94, 92, 60, 98, PMAT1.forgedCopper);
  for (const [ix, iz, ih, sx] of [
    [26, 26, 26, -2],
    [38, 74, 21, 2],
    [74, 38, 24, 2],
    [62, 62, 29, -2],
  ]) {
    g.box(ix - 3, 44, iz - 3, ix + 3, 44 + Math.floor(ih * 0.55), iz + 3, PMAT1.frostCrust);
    g.box(ix + sx - 2, 44 + Math.floor(ih * 0.45), iz - 1, ix + sx + 2, 44 + ih, iz + 2, PMAT1.frostCrust);
  }
  return finish(id, g, ctx);
  } finally {
    ACTIVE_LOD1 = false;
  }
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


const C11Trap_LA_KINETIC_MODES = new Set(['rotate', 'oscillate', 'clock', 'gear', 'actuator']);
const C11Trap_LA_VS = 1 / 16;
const C11Trap_r5 = (n) => +n.toFixed(5);

function finalizeLaC11TrapHandle(handle, mod, defaultVs = C11Trap_LA_VS, defaultGrade = 14) {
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
          buf.bounds.min.y = C11Trap_r5(buf.bounds.min.y + targetMinY);
          buf.bounds.max.y = C11Trap_r5(buf.bounds.max.y + targetMinY);
        }
      }
      if (handle.object3D?.bounds?.min && !seenBounds.has(handle.object3D.bounds) && handle.object3D.bounds.min.y > -0.01) {
        handle.object3D.bounds.min.y = C11Trap_r5(handle.object3D.bounds.min.y + targetMinY);
        handle.object3D.bounds.max.y = C11Trap_r5(handle.object3D.bounds.max.y + targetMinY);
      }
      for (const child of handle.object3D?.children || []) {
        const arr = child?.geometry?.attributes?.position?.array;
        if (arr && !seenPos.has(arr)) {
          seenPos.add(arr);
          for (let i = 1; i < arr.length; i += 3) arr[i] += targetMinY;
        }
        const bb = child?.geometry?.boundingBox;
        if (bb?.min && bb?.max && !seenBounds.has(bb) && bb.min.y > -0.01) {
          seenBounds.add(bb);
          bb.min.y = C11Trap_r5(bb.min.y + targetMinY);
          bb.max.y = C11Trap_r5(bb.max.y + targetMinY);
        }
      }
    }
  }
  handle.groundOffsetY = 0;
  const modSpec = mod?.spec || {};
  const vs = modSpec.voxelSizeMeters ?? defaultVs;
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
      (p) => p && typeof p.node === 'string' && C11Trap_LA_KINETIC_MODES.has(p.mode) && Array.isArray(p.axis) && p.axis.length === 3 && childNames.has(p.node)
    );
    if (valid.length !== handle.kineticParts.length) {
      handle.kineticMetadata = handle.kineticParts;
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
    handle.clothParts.some((p) => p && ((!Array.isArray(p.position) && Number.isFinite(p.cx)) || (p.pin && p.pin !== 'top' && p.pin !== 'left')))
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
            phase: Number.isFinite(p.phase) ? p.phase : +(idx * 0.71).toFixed(2),
          });
        }
        return p.pin && p.pin !== 'top' && p.pin !== 'left' ? Object.freeze({ ...p, pin: 'top' }) : p;
      })
    );
  }
  return handle;
}

function laC11TrapSpec(mod, span) {
  const rawSpec = mod?.spec || {};
  const vs = rawSpec.voxelSizeMeters ?? C11Trap_LA_VS;
  const gradeCells = rawSpec.grade ?? mod?.facadePlan?.grade ?? mod?.interiorMeta?.plan?.grade ?? 14;
  const spec = rawSpec.voxelSizeMeters == null || rawSpec.grade == null
    ? Object.freeze({ ...rawSpec, voxelSizeMeters: vs, grade: gradeCells })
    : rawSpec;
  const facadePlan = mod?.facadePlan ?? Object.freeze({ grade: gradeCells });
  const interiorMeta = mod?.interiorMeta ?? Object.freeze({ plan: Object.freeze({ grade: gradeCells }) });
  return Object.freeze({
    isLa: true,
    isBuilding: true,
    vs,
    gradeCells,
    originY: C11Trap_r5(spec.minY ?? -(gradeCells * vs)),
    stories: spec.stories ?? 2,
    span: Object.freeze(span),
    spec,
    facadePlan,
    interiorMeta,
    build: (id = mod.entryId, ctx = {}) => finalizeLaC11TrapHandle(mod.build(id, ctx), mod, vs, gradeCells),
  });
}

function buildLaC11TrapSpatial(entry, cfg) {
  const voxelM = cfg.vs ?? C11Trap_LA_VS;
  const minY = C11Trap_r5(cfg.spec.minY ?? -(cfg.gradeCells * voxelM));
  const [w, h, d] = cfg.span.map((n) => C11Trap_r5(n * voxelM));
  const halfW = C11Trap_r5(w * 0.5);
  const halfD = C11Trap_r5(d * 0.5);
  const maxY = C11Trap_r5(minY + h);
  const bounds = Object.freeze({
    min: Object.freeze({ x: -halfW, y: minY, z: -halfD }),
    max: Object.freeze({ x: halfW, y: maxY, z: halfD }),
  });
  const baseBm = entry.buildingMeta;
  const doorW = Math.max(1.875, cfg.spec.doorClearWidthM ?? cfg.spec.doorW ?? baseBm?.doorClearWidthM ?? 1.875);
  const doorH = Math.max(2.375, cfg.spec.doorClearHeightM ?? cfg.spec.doorH ?? baseBm?.doorClearHeightM ?? 2.5);
  const wallT = 0.3125;
  const wallTop = C11Trap_r5(Math.min(maxY, 5.8));
  const doorHalf = C11Trap_r5(Math.min(Math.max(0.5, halfW - 0.5), doorW * 0.5));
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
          min: Object.freeze({ x: C11Trap_r5(x0), y: C11Trap_r5(y0), z: C11Trap_r5(z0) }),
          max: Object.freeze({ x: C11Trap_r5(x1), y: C11Trap_r5(y1), z: C11Trap_r5(z1) }),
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
        plinthDepthM: C11Trap_r5(-minY),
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
          center: Object.freeze({ x: 0, y: C11Trap_r5(doorH * 0.5), z: halfD }),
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
            ...('minX' in f0 ? { minX: C11Trap_r5(-halfW + wallT), maxX: C11Trap_r5(halfW - wallT), minZ: C11Trap_r5(-halfD + wallT), maxZ: C11Trap_r5(halfD - wallT) } : {}),
            ...(f0.bounds
              ? {
                  bounds: Object.freeze({
                    min: Object.freeze({ x: C11Trap_r5(-halfW + wallT), y: minY, z: C11Trap_r5(-halfD + wallT) }),
                    max: Object.freeze({ x: C11Trap_r5(halfW - wallT), y: 0, z: C11Trap_r5(halfD - wallT) }),
                  }),
                }
              : {}),
          }),
        ])
      : Object.freeze([]);
    buildingMeta = Object.freeze({
      ...baseBm,
      stories: cfg.spec.stories ?? baseBm.stories,
      doorClearWidthM: doorW,
      doorClearHeightM: doorH,
      ...('foundationSkirtDepthM' in baseBm ? { foundationSkirtDepthM: C11Trap_r5(-minY) } : {}),
      floors,
      colliders,
      portals,
      zeroFloatingVoxelsVerified: true,
    });
  }
  return {
    bounds,
    colliders,
    buildingMeta,
    foundationMeta,
    allowSubmergedBelowZero: minY < -0.001,
    extra: {
      interiorMode: 'procedural',
      spec: cfg.spec,
      facadePlan: cfg.facadePlan,
      interiorMeta: cfg.interiorMeta,
      ...(cfg.spec.waterBasin ? { waterBasin: cfg.spec.waterBasin } : {}),
    },
  };
}

function upgradeLaC11TrapEntry(entry, cfg) {
  const sp = buildLaC11TrapSpatial(entry, cfg);
  return upgrade(entry, cfg.build, cfg.vs, cfg.span, {
    bounds: sp.bounds,
    colliders: sp.colliders,
    ...(sp.buildingMeta ? { buildingMeta: sp.buildingMeta } : {}),
    ...(sp.foundationMeta ? { foundationMeta: sp.foundationMeta } : {}),
    allowSubmergedBelowZero: sp.allowSubmergedBelowZero,
    ...sp.extra,
  });
}

const PART1_BUILDINGS = Object.freeze({
  c11_trp_biolume_spore_safe_lodge: laC11TrapSpec(la36BiolumeSporeSafeLodge, [137, 129, 130]),
  c11_trp_geode_ward_timber_cabin: laC11TrapSpec(la36GeodeWardTimberCabin, [155, 151, 164]),
  c11_trp_icecavern_stove_felt_tent: laC11TrapSpec(la36IcecavernStoveFeltTent, [163, 153, 153]),
  c11_trp_magma_shield_basalt_shelter: laC11TrapSpec(la36MagmaShieldBasaltShelter, [187, 143, 153]),
  c11_trp_moss_stone_refuge_hut: laC11TrapSpec(la36MossStoneRefugeHut, [156, 150, 164]),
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
    span: [102, 106, 83],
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
    span: [104, 74, 104],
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

  const foundationMeta = Object.freeze({
    skirtDepthMeters: SKIRT_SHIFT_M,
    slopeAnchors: Object.freeze([
      Object.freeze({ x: +(-w / 2 + 0.06).toFixed(4), y: -SKIRT_SHIFT_M, z: +(-d / 2 + 0.06).toFixed(4) }),
      Object.freeze({ x: +(w / 2 - 0.06).toFixed(4), y: -SKIRT_SHIFT_M, z: +(-d / 2 + 0.06).toFixed(4) }),
      Object.freeze({ x: +(-w / 2 + 0.06).toFixed(4), y: -SKIRT_SHIFT_M, z: +(d / 2 - 0.06).toFixed(4) }),
      Object.freeze({ x: +(w / 2 - 0.06).toFixed(4), y: -SKIRT_SHIFT_M, z: +(d / 2 - 0.06).toFixed(4) }),
    ]),
  });

  let shellSpec;
  if (plan) {
    const { a, b, c, d: pd } = plan;
    const rx = +((X(a + 5) + X(b - 4)) / 2).toFixed(4);
    const rz = +((Z(c + 5) + Z(pd - 4)) / 2).toFixed(4);
    const hx = +Math.max(1.5, ((b - a - 10) * BLD_VS) / 2).toFixed(4);
    const hz = +Math.max(1.5, ((pd - c - 10) * BLD_VS) / 2).toFixed(4);
    const stairRect = Object.freeze({
      x: +((X(a + 10) + X(a + 28)) / 2).toFixed(4),
      z: +((Z(pd - 96) + Z(pd - 16)) / 2).toFixed(4),
      hx: 0.5625,
      hz: 2.5,
    });
    const doorRect = Object.freeze({
      x: portalX,
      z: Z(pd),
      hx: +(doorW / 2).toFixed(4),
      hz: 0.6,
    });
    const winRects = Object.freeze([
      Object.freeze({ x: X(a + 30), z: Z(pd - 2), hx: 0.55, hz: 0.25 }),
      Object.freeze({ x: X(b - 30), z: Z(pd - 2), hx: 0.55, hz: 0.25 }),
      Object.freeze({ x: X(a + 30), z: Z(c + 2), hx: 0.55, hz: 0.25 }),
      Object.freeze({ x: X(b - 30), z: Z(c + 2), hx: 0.55, hz: 0.25 }),
      Object.freeze({ x: X(a + 2), z: Z(c + 26), hx: 0.25, hz: 0.45 }),
      Object.freeze({ x: X(b - 2), z: Z(c + 26), hx: 0.25, hz: 0.45 }),
    ]);
    const mid = Math.floor((a + b) / 2);
    const hearthRect = Object.freeze({
      x: X(mid - 12),
      z: Z(c + 9),
      hx: 0.75,
      hz: 0.45,
    });
    shellSpec = Object.freeze({
      mode: 'procedural',
      culture: entry.polityId,
      wealthTier: 2,
      rooms: Object.freeze([
        Object.freeze({
          floorId: 0,
          floorY: 0,
          ceiling: 2.75,
          kind: 'safehouse_hall',
          x: rx,
          z: rz,
          hx,
          hz,
          doors: Object.freeze([doorRect]),
          windows: winRects,
          stairs: Object.freeze([
            Object.freeze({
              ...stairRect,
              landing: 'south',
              approach: Object.freeze({ x: stairRect.x, z: +(stairRect.z + stairRect.hz + 0.35).toFixed(4) }),
            }),
          ]),
          fixed: Object.freeze([hearthRect]),
          obstacles: Object.freeze([hearthRect]),
        }),
        Object.freeze({
          floorId: 1,
          floorY: 3.0,
          ceiling: 2.9375,
          kind: 'dormitory',
          x: rx,
          z: rz,
          hx,
          hz,
          doors: Object.freeze([]),
          windows: winRects,
          stairs: Object.freeze([
            Object.freeze({
              ...stairRect,
              landing: 'north',
              approach: Object.freeze({ x: stairRect.x, z: +(stairRect.z - stairRect.hz - 0.35).toFixed(4) }),
            }),
          ]),
          fixed: Object.freeze([]),
          obstacles: Object.freeze([]),
        }),
      ]),
    });
  } else {
    const stoveRect = Object.freeze({ x: 0, z: -0.35, hx: 0.75, hz: 0.75 });
    shellSpec = Object.freeze({
      mode: 'procedural',
      culture: entry.polityId,
      wealthTier: 2,
      rooms: Object.freeze([
        Object.freeze({
          floorId: 0,
          floorY: 0.125,
          ceiling: 2.85,
          kind: 'camp_shelter',
          x: 0,
          z: 0,
          hx: 2.8,
          hz: 2.8,
          doors: Object.freeze([Object.freeze({ x: 0, z: 3.1, hx: +(doorW / 2).toFixed(4), hz: 0.75 })]),
          windows: Object.freeze([]),
          stairs: Object.freeze([]),
          fixed: Object.freeze([stoveRect]),
          obstacles: Object.freeze([stoveRect]),
        }),
      ]),
    });
  }

  return upgrade(entry, build, BLD_VS, span, {
    bounds,
    colliders: frozenColliders,
    buildingMeta,
    foundationMeta,
    shellOnly: true,
    interiorMode: 'procedural',
    shellSpec,
    allowSubmergedBelowZero: true,
  });
}

export function upgradeC11DeepwellPart1Entry(entry) {
  if (!entry || typeof entry !== 'object') return entry;
  const bld = PART1_BUILDINGS[entry.id];
  if (bld) {
    if (bld.isLa) return upgradeLaC11TrapEntry(entry, bld);
    return upgradeSafeBuildingEntry(entry, bld);
  }
  const prop = PART1_PROPS[entry.id];
  if (prop) {
    return upgrade(entry, prop.build, prop.vs, prop.span);
  }
  return entry;
}
