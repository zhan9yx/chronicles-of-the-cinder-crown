import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';

export const id = 'c9_cap_fg_heated_stone_stables';

const VS = 1 / 16;
const GX = 188;
const GY = 160;
const GZ = 148;

const GRADE = 14;
const PLAN_A = 20;
const PLAN_B = 164;
const PLAN_C = 22;
const PLAN_D = 122;
const PLAN_MID = 92;
const FLOOR2 = 58;
const PLATE = 104;

const PAL = Object.freeze({
  // semantic: stone (northern granite stable plinth)
  plinth: paint('ashlar', 0x3a404b),
  plinthAlt: paint('ashlar', 0x2e343e),
  // semantic: ashlar (dressed granite socle & dry watering trough shell)
  socle: paint('ashlar', 0x525a68),
  socleAlt: paint('ashlar', 0x454c59),
  // semantic: ashlar (insulated Frostgate stone stable walls)
  wall: paint('ashlar', 0x747e8c),
  wallAlt: paint('ashlar', 0x646e7c),
  // semantic: ashlar (corner limestone quoins)
  quoin: paint('ashlar', 0x9ca4b0),
  quoinAlt: paint('ashlar', 0x89929f),
  // semantic: stone (carved window sills & chimney crown)
  trim: paint('ashlar', 0xb6bcc4),
  trimAlt: paint('ashlar', 0xa2a9b2),
  // semantic: plaster (winter frost roof ridge)
  frostRidge: paint('plaster', 0xcfdbe6),
  // semantic: timber (heavy dark oak stall posts & joists)
  timber: paint('timber', 0x3b2618),
  // semantic: timber (seasoned larch stall dividers)
  larch: paint('timber', 0x563924),
  // semantic: timber (stable manger & rack planking)
  plank: paint('timber', 0x785235),
  // semantic: stone (cobblestone stable hall floor)
  floor1: paint('ashlar', 0x5c626d),
  floor1Alt: paint('ashlar', 0x4e545e),
  // semantic: timber (upper hayloft floorboards)
  floor2: paint('timber', 0x6e4b30),
  // semantic: tile (double-pitched Frostgate slate roof)
  roof: paint('tile', 0x283444),
  roofAlt: paint('tile', 0x1f2937),
  // semantic: timber (painted stable shutters)
  shutter: paint('timber', 0x27404e),
  // semantic: ashlar (radiant hearth & flue brickwork)
  hearthBrick: paint('ashlar', 0x7c3d2d),
  hearthAlt: paint('ashlar', 0x622f22),
  // semantic: stone (firebox soot stone)
  soot: paint('ashlar', 0x241e1d),
  // semantic: fabric (bundled golden stable hay)
  hay: paint('thatch', 0xc5a24a),
  hayAlt: paint('thatch', 0xb08d38),
  // semantic: forged_metal (wrought-iron grilles & chimney cap)
  iron: paint('metal', 0x2f353d),
  // semantic: brass (cast-brass watering trough spout)
  brass: paint('metal', 0xc49542),
  // semantic: emissive_rune (glowing hearth embers & lanterns)
  ember: 0xff8a2b,
  lamp: 0xffd27a,
});

function box(g, x0, y0, z0, x1, y1, z1, color, key = 'dressed_stone') {
  const ix0 = Math.max(0, Math.min(x0, x1) | 0);
  const ix1 = Math.min(GX - 1, Math.max(x0, x1) | 0);
  const iy0 = Math.max(0, Math.min(y0, y1) | 0);
  const iy1 = Math.min(GY - 1, Math.max(y0, y1) | 0);
  const iz0 = Math.max(0, Math.min(z0, z1) | 0);
  const iz1 = Math.min(GZ - 1, Math.max(z0, z1) | 0);
  g.box(ix0, iy0, iz0, ix1, iy1, iz1, color, key);
}

function buildLantern(g, cx, cy, cz) {
  box(g, cx - 1, cy + 4, cz - 1, cx + 1, cy + 5, cz + 1, PAL.iron, 'forged_metal');
  box(g, cx - 2, cy + 3, cz - 2, cx + 2, cy + 3, cz + 2, PAL.iron, 'forged_metal');
  box(g, cx - 1, cy, cz - 1, cx + 1, cy + 2, cz + 1, PAL.lamp, 'emissive');
  box(g, cx - 2, cy - 1, cz - 2, cx + 2, cy - 1, cz + 2, PAL.iron, 'forged_metal');
  box(g, cx, cy - 2, cz, cx, cy - 2, cz, PAL.iron, 'forged_metal');
}

function carveFlankWindow(g, face, wCenter, y0, y1, { shuttered = false, blindInterior = false } = {}) {
  const hw = 4;
  if (face === 'west') {
    const xOut = PLAN_A;
    const xIn = blindInterior ? PLAN_A + 2 : PLAN_A + 4;
    g.clearBox(xOut, y0, wCenter - hw, xIn, y1, wCenter + hw);
    box(g, xOut - 1, y0 - 2, wCenter - hw - 1, xOut + 1, y0 - 1, wCenter + hw + 1, PAL.trim, 'dressed_stone');
    box(g, xOut - 1, y1 + 1, wCenter - hw - 1, xOut + 1, y1 + 2, wCenter + hw + 1, PAL.quoin, 'dressed_stone');
    box(g, xOut, y0, wCenter - hw - 1, xOut, y1, wCenter - hw - 1, PAL.quoin, 'dressed_stone');
    box(g, xOut, y0, wCenter + hw + 1, xOut, y1, wCenter + hw + 1, PAL.quoin, 'dressed_stone');
    if (shuttered) {
      box(g, xOut - 1, y0, wCenter - hw - 4, xOut - 1, y1, wCenter - hw - 1, PAL.shutter, 'painted_wood');
      box(g, xOut - 1, y0, wCenter + hw + 1, xOut - 1, y1, wCenter + hw + 4, PAL.shutter, 'painted_wood');
    } else {
      for (let z = wCenter - 2; z <= wCenter + 2; z += 2) {
        box(g, xOut + 1, y0, z, xOut + 1, y1, z, PAL.iron, 'forged_metal');
      }
      box(g, xOut + 1, (y0 + y1) >> 1, wCenter - hw, xOut + 1, (y0 + y1) >> 1, wCenter + hw, PAL.iron, 'forged_metal');
    }
  } else if (face === 'east') {
    const xOut = PLAN_B;
    const xIn = PLAN_B - 4;
    g.clearBox(xIn, y0, wCenter - hw, xOut, y1, wCenter + hw);
    box(g, xOut - 1, y0 - 2, wCenter - hw - 1, xOut + 1, y0 - 1, wCenter + hw + 1, PAL.trim, 'dressed_stone');
    box(g, xOut - 1, y1 + 1, wCenter - hw - 1, xOut + 1, y1 + 2, wCenter + hw + 1, PAL.quoin, 'dressed_stone');
    box(g, xOut, y0, wCenter - hw - 1, xOut, y1, wCenter - hw - 1, PAL.quoin, 'dressed_stone');
    box(g, xOut, y0, wCenter + hw + 1, xOut, y1, wCenter + hw + 1, PAL.quoin, 'dressed_stone');
    if (shuttered) {
      box(g, xOut + 1, y0, wCenter - hw - 4, xOut + 1, y1, wCenter - hw - 1, PAL.shutter, 'painted_wood');
      box(g, xOut + 1, y0, wCenter + hw + 1, xOut + 1, y1, wCenter + hw + 4, PAL.shutter, 'painted_wood');
    } else {
      for (let z = wCenter - 2; z <= wCenter + 2; z += 2) {
        box(g, xOut - 1, y0, z, xOut - 1, y1, z, PAL.iron, 'forged_metal');
      }
      box(g, xOut - 1, (y0 + y1) >> 1, wCenter - hw, xOut - 1, (y0 + y1) >> 1, wCenter + hw, PAL.iron, 'forged_metal');
    }
  } else if (face === 'north') {
    const zOut = PLAN_C;
    const zIn = PLAN_C + 4;
    g.clearBox(wCenter - hw, y0, zOut, wCenter + hw, y1, zIn);
    box(g, wCenter - hw - 1, y0 - 2, zOut - 1, wCenter + hw + 1, y0 - 1, zOut + 1, PAL.trim, 'dressed_stone');
    box(g, wCenter - hw - 1, y1 + 1, zOut - 1, wCenter + hw + 1, y1 + 2, zOut + 1, PAL.quoin, 'dressed_stone');
    if (shuttered) {
      box(g, wCenter - hw - 4, y0, zOut - 1, wCenter - hw - 1, y1, zOut - 1, PAL.shutter, 'painted_wood');
      box(g, wCenter + hw + 1, y0, zOut - 1, wCenter + hw + 4, y1, zOut - 1, PAL.shutter, 'painted_wood');
    } else {
      for (let x = wCenter - 2; x <= wCenter + 2; x += 2) {
        box(g, x, y0, zOut + 1, x, y1, zOut + 1, PAL.iron, 'forged_metal');
      }
    }
  } else if (face === 'south') {
    const zOut = PLAN_D;
    const zIn = PLAN_D - 4;
    g.clearBox(wCenter - hw, y0, zIn, wCenter + hw, y1, zOut);
    box(g, wCenter - hw - 1, y0 - 2, zOut - 1, wCenter + hw + 1, y0 - 1, zOut + 1, PAL.trim, 'dressed_stone');
    box(g, wCenter - hw - 1, y1 + 1, zOut - 1, wCenter + hw + 1, y1 + 2, zOut + 1, PAL.quoin, 'dressed_stone');
    if (shuttered) {
      box(g, wCenter - hw - 4, y0, zOut + 1, wCenter - hw - 1, y1, zOut + 1, PAL.shutter, 'painted_wood');
      box(g, wCenter + hw + 1, y0, zOut + 1, wCenter + hw + 4, y1, zOut + 1, PAL.shutter, 'painted_wood');
    } else {
      for (let x = wCenter - 2; x <= wCenter + 2; x += 2) {
        box(g, x, y0, zOut - 1, x, y1, zOut - 1, PAL.iron, 'forged_metal');
      }
    }
  }
}

function measureOccupiedBounds(g) {
  let minX = g.dimX, maxX = -1;
  let minY = g.dimY, maxY = -1;
  let minZ = g.dimZ, maxZ = -1;
  for (let y = 0; y < g.dimY; y++) {
    for (let z = 0; z < g.dimZ; z++) {
      for (let x = 0; x < g.dimX; x++) {
        if (g.get(x, y, z) !== 0) {
          if (x < minX) minX = x;
          if (x > maxX) maxX = x;
          if (y < minY) minY = y;
          if (y > maxY) maxY = y;
          if (z < minZ) minZ = z;
          if (z > maxZ) maxZ = z;
        }
      }
    }
  }
  return { minX, maxX, minY, maxY, minZ, maxZ };
}

function _buildRoomKitBase(idOrCtx = {}, maybeCtx) {
  const entryId = typeof idOrCtx === 'string' ? idOrCtx : id;
  const ctx = typeof idOrCtx === 'string' ? (maybeCtx || {}) : (idOrCtx || {});
  const g = grid(GX, GY, GZ, VS);

  const a = PLAN_A;
  const b = PLAN_B;
  const c = PLAN_C;
  const d = PLAN_D;
  const mid = PLAN_MID;

  // 1. Grounded northern granite plinth, front cobble apron, rear hearth footing & east trough footing
  box(g, a - 4, 0, c - 4, b + 4, GRADE - 3, d + 4, PAL.plinth, 'rough_stone');
  box(g, a - 4, GRADE - 2, c - 4, b + 4, GRADE, d + 4, PAL.plinthAlt, 'rough_stone');
  box(g, a - 2, GRADE - 1, c - 2, b + 2, GRADE, d + 2, PAL.socle, 'dressed_stone');
  box(g, mid - 30, 0, d + 4, mid + 30, GRADE - 1, d + 14, PAL.plinth, 'rough_stone');
  box(g, mid - 28, GRADE, d + 4, mid + 28, GRADE, d + 12, PAL.floor1, 'cobble');
  box(g, mid - 26, 0, d + 14, mid + 26, GRADE - 2, d + 16, PAL.socle, 'dressed_stone');
  box(g, mid - 14, 0, c - 10, mid + 14, GRADE, c - 4, PAL.plinth, 'rough_stone');
  box(g, b + 4, 0, 56, b + 14, GRADE, 88, PAL.plinth, 'rough_stone');

  // 2. Insulated 5-cell Frostgate stone perimeter walls with subtle ashlar banding
  box(g, a, GRADE + 1, c, b, PLATE, d, PAL.wall, 'dressed_stone');
  for (let y = GRADE + 6; y < PLATE; y += 12) {
    box(g, a, y, c, b, y + 1, d, PAL.wallAlt, 'dressed_stone');
  }
  g.clearBox(a + 5, GRADE + 1, c + 5, b - 5, PLATE, d - 5);

  // 1F cobble floor with central aisle stone runners
  box(g, a + 5, GRADE, c + 5, b - 5, GRADE, d - 5, PAL.floor1, 'cobble');
  box(g, mid - 16, GRADE, c + 5, mid + 16, GRADE, d - 5, PAL.floor1Alt, 'cobble');

  // 2F timber hayloft slab (y = FLOOR2 - 2 .. FLOOR2)
  box(g, a + 5, FLOOR2 - 2, c + 5, b - 5, FLOOR2 - 1, d - 5, PAL.larch, 'timber');
  box(g, a + 5, FLOOR2, c + 5, b - 5, FLOOR2, d - 5, PAL.floor2, 'wood_planks');

  // 1F transverse ceiling joists (embedded flush at FLOOR2-2..FLOOR2-1 so full headroom is preserved)
  for (const bx of [46, 70, 114, 138]) {
    box(g, bx - 1, FLOOR2 - 2, c + 5, bx + 1, FLOOR2 - 1, d - 5, PAL.timber, 'timber');
  }
  // 1F stall posts & low oak stall dividers on the east half (keeping west stairwell & central aisle wide open)
  for (const sx of [118, 138]) {
    box(g, sx, GRADE + 1, c + 5, sx + 1, FLOOR2 - 3, c + 7, PAL.timber, 'timber');
    box(g, sx, GRADE + 1, c + 5, sx + 1, GRADE + 18, c + 26, PAL.larch, 'wood_planks');
    box(g, sx, GRADE + 19, c + 5, sx + 1, GRADE + 20, c + 26, PAL.timber, 'timber');
  }
  // East-side hay mangers along north stall wall
  box(g, 121, GRADE + 1, c + 6, 136, GRADE + 10, c + 12, PAL.plank, 'wood_planks');
  box(g, 122, GRADE + 11, c + 7, 135, GRADE + 12, c + 11, PAL.hay, 'thatch');
  box(g, 141, GRADE + 1, c + 6, 156, GRADE + 10, c + 12, PAL.plank, 'wood_planks');
  box(g, 142, GRADE + 11, c + 7, 155, GRADE + 12, c + 11, PAL.hay, 'thatch');

  // 3. Continuous walkable solid-cribbed staircase (1F -> 2F) on west bay
  // GRADE=14 -> FLOOR2=58 (deltaY = 44 = 22 steps * rise 2, run 3 => 66 cells along Z)
  const stairX0 = a + 5; // 25 (flush with inner west wall x=24)
  const stairX1 = a + 20; // 40 (width = 16 cells, even-aligned for LOD0 & LOD1)
  const stairStartZ = 39; // north bottom landing z=27..38 (12 cells deep)
  const stepRise = 2;
  const stepRun = 3;
  const numSteps = (FLOOR2 - GRADE) / stepRise; // 22
  const stairEndZ = stairStartZ + numSteps * stepRun - 1; // 104 (south top landing z=105..117, 13 cells deep)

  // Cut stairwell opening through 2F slab & clear full shaft + landings
  g.clearBox(stairX0, FLOOR2 - 2, stairStartZ, stairX1, PLATE - 1, stairEndZ);
  g.clearBox(stairX0, GRADE + 1, c + 5, stairX1 + 14, FLOOR2 - 3, stairStartZ - 1);
  g.clearBox(stairX0, FLOOR2 + 1, stairEndZ + 1, stairX1 + 14, PLATE - 1, d - 5);

  // Sculpt solid-cribbed even-aligned treads from GRADE+1 up to FLOOR2
  for (let i = 0; i < numSteps; i++) {
    const ty = GRADE + (i + 1) * stepRise;
    const sz0 = stairStartZ + i * stepRun;
    const sz1 = sz0 + stepRun - 1;
    // Solid cribbing underneath each tread down to base floor
    box(g, stairX0, GRADE + 1, sz0, stairX1, ty - 1, sz1, PAL.socle, 'dressed_stone');
    // Heavy oak/larch tread surface
    box(g, stairX0, ty, sz0, stairX1, ty, sz1, PAL.plank, 'wood_planks');
    // Subtle dark timber nosing on front edge of tread
    box(g, stairX0, ty, sz0, stairX1, ty, sz0, PAL.timber, 'timber');
    // Guarantee >= 42 voxels clear headroom directly above every tread
    g.clearBox(stairX0, ty + 1, sz0, stairX1, Math.min(PLATE - 1, ty + 44), sz1);
  }

  // 2F stairwell safety balustrade strictly OUTSIDE tread width (east edge x=41, north edge z=38)
  box(g, stairX1 + 1, FLOOR2 + 1, stairStartZ - 1, stairX1 + 1, FLOOR2 + 2, stairEndZ, PAL.timber, 'timber');
  box(g, stairX1 + 1, FLOOR2 + 9, stairStartZ - 1, stairX1 + 1, FLOOR2 + 10, stairEndZ, PAL.timber, 'timber');
  for (let z = stairStartZ; z <= stairEndZ; z += 8) {
    box(g, stairX1 + 1, FLOOR2 + 3, z, stairX1 + 1, FLOOR2 + 8, z + 1, PAL.larch, 'timber');
  }
  box(g, stairX0, FLOOR2 + 1, stairStartZ - 1, stairX1 + 1, FLOOR2 + 2, stairStartZ - 1, PAL.timber, 'timber');
  box(g, stairX0, FLOOR2 + 9, stairStartZ - 1, stairX1 + 1, FLOOR2 + 10, stairStartZ - 1, PAL.timber, 'timber');
  for (let x = stairX0 + 2; x <= stairX1; x += 6) {
    box(g, x, FLOOR2 + 3, stairStartZ - 1, x, FLOOR2 + 8, stairStartZ - 1, PAL.larch, 'timber');
  }

  // 4. Exterior perimeter socle strips (strictly outside walls), belt stringcourses & eave corbels
  box(g, a - 1, GRADE + 1, c - 1, b + 1, GRADE + 8, c - 1, PAL.socle, 'dressed_stone');
  box(g, a - 1, GRADE + 1, d + 1, b + 1, GRADE + 8, d + 1, PAL.socle, 'dressed_stone');
  box(g, a - 1, GRADE + 1, c - 1, a - 1, GRADE + 8, d + 1, PAL.socle, 'dressed_stone');
  box(g, b + 1, GRADE + 1, c - 1, b + 1, GRADE + 8, d + 1, PAL.socle, 'dressed_stone');

  // Belt course at 2F level and cornice
  for (const by of [FLOOR2 - 1, FLOOR2, PLATE - 2, PLATE - 1]) {
    box(g, a - 1, by, c - 1, b + 1, by, c - 1, PAL.trim, 'dressed_stone');
    box(g, a - 1, by, d + 1, b + 1, by, d + 1, PAL.trim, 'dressed_stone');
    box(g, a - 1, by, c - 1, a - 1, by, d + 1, PAL.trim, 'dressed_stone');
    box(g, b + 1, by, c - 1, b + 1, by, d + 1, PAL.trim, 'dressed_stone');
  }
  // Eave corbels around all 4 sides
  for (let x = a + 2; x <= b - 2; x += 6) {
    box(g, x, PLATE - 5, d + 1, x + 1, PLATE - 3, d + 2, PAL.quoin, 'dressed_stone');
    box(g, x, PLATE - 5, c - 2, x + 1, PLATE - 3, c - 1, PAL.quoin, 'dressed_stone');
  }
  for (let z = c + 2; z <= d - 2; z += 6) {
    box(g, a - 2, PLATE - 5, z, a - 1, PLATE - 3, z + 1, PAL.quoin, 'dressed_stone');
    box(g, b + 1, PLATE - 5, z, b + 2, PLATE - 3, z + 1, PAL.quoin, 'dressed_stone');
  }

  // Stepped buttresses on all 4 facades via ArchitecturalRelief wallFrame + steppedPier
  const frontStamp = wallFrame(g, 'front', d);
  const rearStamp = wallFrame(g, 'rear', c);
  const leftStamp = wallFrame(g, 'left', a);
  const rightStamp = wallFrame(g, 'right', b);

  for (const bx of [22, 62, 122, 162]) {
    steppedPier(frontStamp, {
      center: bx,
      base: GRADE + 1,
      spring: PLATE - 6,
      half: 2,
      stone: PAL.socle,
      trim: PAL.quoin,
    });
  }
  for (const bx of [22, 52, 76, 108, 132, 162]) {
    steppedPier(rearStamp, {
      center: bx,
      base: GRADE + 1,
      spring: PLATE - 6,
      half: 2,
      stone: PAL.socle,
      trim: PAL.quoin,
    });
  }
  for (const bz of [24, 47, 72, 97, 120]) {
    steppedPier(leftStamp, {
      center: bz,
      base: GRADE + 1,
      spring: PLATE - 6,
      half: 2,
      stone: PAL.socle,
      trim: PAL.quoin,
    });
    steppedPier(rightStamp, {
      center: bz,
      base: GRADE + 1,
      spring: PLATE - 6,
      half: 2,
      stone: PAL.socle,
      trim: PAL.quoin,
    });
  }

  // Vertical larch timber braces on 2F exterior bays
  for (const bx of [32, 52, 132, 152]) {
    box(g, bx, FLOOR2 + 1, d + 1, bx + 1, PLATE - 3, d + 1, PAL.larch, 'timber');
    box(g, bx, FLOOR2 + 1, c - 1, bx + 1, PLATE - 3, c - 1, PAL.larch, 'timber');
  }

  // 5. Front (+z) Frostmane double-leaf arched stable portal (x = 72..112, clear height = 40)
  const portalHalfW = 20;
  const portalSpring = GRADE + 20; // 34
  const portalTop = portalSpring + portalHalfW; // 54 (cleanly below FLOOR2-2 = 56)
  g.clearBox(mid - portalHalfW, GRADE + 1, d - 5, mid + portalHalfW, portalSpring, d + 5);
  for (let dx = -portalHalfW; dx <= portalHalfW; dx++) {
    const archH = Math.floor(Math.sqrt(Math.max(0, portalHalfW * portalHalfW - dx * dx)));
    g.clearBox(mid + dx, portalSpring, d - 5, mid + dx, portalSpring + archH, d + 5);
  }
  archRing(frontStamp, {
    center: mid,
    spring: portalSpring,
    radius: portalHalfW,
    thickness: 4,
    depth: 3,
    stone: PAL.quoin,
    joint: PAL.socle,
    key: PAL.trim,
  });
  box(g, mid - portalHalfW - 3, GRADE + 1, d - 1, mid - portalHalfW - 1, portalSpring, d + 2, PAL.quoin, 'dressed_stone');
  box(g, mid + portalHalfW + 1, GRADE + 1, d - 1, mid + portalHalfW + 3, portalSpring, d + 2, PAL.quoin, 'dressed_stone');

  // Swung-open iron-strapped oak stable doors (folded flush outside jambs so passage is 100% clear)
  box(g, mid - portalHalfW - 14, GRADE + 2, d + 2, mid - portalHalfW - 3, GRADE + 34, d + 3, PAL.larch, 'wood_planks');
  box(g, mid + portalHalfW + 3, GRADE + 2, d + 2, mid + portalHalfW + 14, GRADE + 34, d + 3, PAL.larch, 'wood_planks');
  for (const hy of [GRADE + 8, GRADE + 18, GRADE + 28]) {
    box(g, mid - portalHalfW - 13, hy, d + 4, mid - portalHalfW - 3, hy + 1, d + 4, PAL.iron, 'forged_metal');
    box(g, mid + portalHalfW + 3, hy, d + 4, mid + portalHalfW + 13, hy + 1, d + 4, PAL.iron, 'forged_metal');
  }

  // Flanking front iron wall lanterns
  buildLantern(g, mid - portalHalfW - 6, GRADE + 39, d + 4);
  buildLantern(g, mid + portalHalfW + 6, GRADE + 39, d + 4);

  // Front 2F hayloft loading hatch & cantilevered larch hoist beam with pulley
  g.clearBox(mid - 9, FLOOR2 + 4, d - 4, mid + 9, FLOOR2 + 28, d + 2);
  box(g, mid - 10, FLOOR2 + 2, d - 1, mid + 10, FLOOR2 + 3, d + 2, PAL.trim, 'dressed_stone');
  box(g, mid - 10, FLOOR2 + 29, d - 1, mid + 10, FLOOR2 + 30, d + 2, PAL.quoin, 'dressed_stone');
  box(g, mid - 16, FLOOR2 + 4, d + 1, mid - 10, FLOOR2 + 28, d + 2, PAL.shutter, 'painted_wood');
  box(g, mid + 10, FLOOR2 + 4, d + 1, mid + 16, FLOOR2 + 28, d + 2, PAL.shutter, 'painted_wood');
  box(g, mid - 2, PLATE - 6, d - 4, mid + 2, PLATE - 2, d + 15, PAL.timber, 'timber');
  box(g, mid - 1, PLATE - 10, d + 11, mid + 1, PLATE - 7, d + 13, PAL.iron, 'forged_metal');
  box(g, mid, PLATE - 13, d + 12, mid, PLATE - 11, d + 12, PAL.brass, 'polished_metal');
  for (let i = 0; i < 6; i++) {
    box(g, mid - 1, PLATE - 12 + i, d + 2 + i, mid + 1, PLATE - 11 + i, d + 3 + i, PAL.larch, 'timber');
  }

  // 6. Windows on all 4 facades + glassPanes collection
  const glassPanes = [];
  const addGlass = (cx, cy, cz, sx, sy, sz) => {
    glassPanes.push({
      cx,
      cy,
      cz,
      sx,
      sy,
      sz,
      tint: 0xaad4ec,
      opacity: 0.42,
    });
  };

  for (const wx of [41, 143]) {
    carveFlankWindow(g, 'south', wx, GRADE + 14, GRADE + 30, { shuttered: false });
    addGlass(wx, GRADE + 22, d - 2, 8, 16, 1);
    carveFlankWindow(g, 'south', wx, FLOOR2 + 10, FLOOR2 + 26, { shuttered: true });
    addGlass(wx, FLOOR2 + 18, d - 2, 8, 16, 1);
  }

  for (const wx of [37, 64, 120, 147]) {
    carveFlankWindow(g, 'north', wx, GRADE + 14, GRADE + 30, { shuttered: false });
    addGlass(wx, GRADE + 22, c + 2, 8, 16, 1);
    carveFlankWindow(g, 'north', wx, FLOOR2 + 10, FLOOR2 + 26, { shuttered: true });
    addGlass(wx, FLOOR2 + 18, c + 2, 8, 16, 1);
  }

  for (const wz of [35, 60, 85, 109]) {
    const westBlind = wz === 60 || wz === 85;
    carveFlankWindow(g, 'west', wz, GRADE + 14, GRADE + 30, { shuttered: false, blindInterior: westBlind });
    if (!westBlind) addGlass(a + 2, GRADE + 22, wz, 1, 16, 8);
    carveFlankWindow(g, 'west', wz, FLOOR2 + 10, FLOOR2 + 26, { shuttered: true });
    addGlass(a + 2, FLOOR2 + 18, wz, 1, 16, 8);

    carveFlankWindow(g, 'east', wz, GRADE + 14, GRADE + 30, { shuttered: false });
    addGlass(b - 2, GRADE + 22, wz, 1, 16, 8);
    carveFlankWindow(g, 'east', wz, FLOOR2 + 10, FLOOR2 + 26, { shuttered: true });
    addGlass(b - 2, FLOOR2 + 18, wz, 1, 16, 8);
  }

  // West exterior tack-drying rack
  box(g, a - 8, GRADE + 1, 66, a - 7, GRADE + 20, 67, PAL.timber, 'timber');
  box(g, a - 8, GRADE + 1, 79, a - 7, GRADE + 20, 80, PAL.timber, 'timber');
  box(g, a - 8, GRADE + 16, 66, a - 2, GRADE + 17, 80, PAL.larch, 'timber');
  box(g, a - 8, GRADE + 10, 66, a - 6, GRADE + 11, 80, PAL.plank, 'wood_planks');
  // East exterior heated stone watering trough (dry closed-bottom shell; zero static fake-water voxels)
  box(g, b + 2, GRADE + 1, 62, b + 12, GRADE + 10, 82, PAL.socle, 'dressed_stone');
  g.clearBox(b + 4, GRADE + 4, 64, b + 10, GRADE + 10, 80);
  box(g, b + 4, GRADE + 3, 64, b + 10, GRADE + 3, 80, PAL.socleAlt, 'dressed_stone');
  box(g, b + 1, GRADE + 11, 71, b + 4, GRADE + 12, 73, PAL.brass, 'polished_metal');

  // 7. Rear (-z) radiant masonry heat ducts & central projecting through-flue warm-wall chimney
  box(g, 30, GRADE + 4, c - 3, 154, GRADE + 11, c - 1, PAL.hearthBrick, 'brick');
  box(g, 30, GRADE + 12, c - 3, 154, GRADE + 12, c - 1, PAL.trim, 'dressed_stone');

  const chX0 = 80;
  const chX1 = 104;
  const chZ0 = 13;
  const chZ1 = 30;
  box(g, chX0, GRADE + 1, chZ0, chX1, FLOOR2 + 12, chZ1, PAL.hearthBrick, 'brick');
  for (let y = GRADE + 2; y <= FLOOR2 + 10; y += 6) {
    box(g, chX0, y, chZ0, chX0 + 1, y + 1, chZ0 + 1, PAL.quoin, 'dressed_stone');
    box(g, chX1 - 1, y, chZ0, chX1, y + 1, chZ0 + 1, PAL.quoin, 'dressed_stone');
  }
  box(g, mid - 9, FLOOR2 + 13, chZ0 + 2, mid + 9, 152, chZ1 - 2, PAL.hearthAlt, 'brick');
  box(g, mid - 10, 153, chZ0 + 1, mid + 10, 155, chZ1 - 1, PAL.trim, 'dressed_stone');
  for (const [px, pz] of [[mid - 7, chZ0 + 4], [mid + 7, chZ0 + 4], [mid - 7, chZ1 - 4], [mid + 7, chZ1 - 4]]) {
    box(g, px, 156, pz, px, 157, pz, PAL.iron, 'forged_metal');
  }
  box(g, mid - 9, 158, chZ0 + 2, mid + 9, 158, chZ1 - 2, PAL.iron, 'forged_metal');

  // 1F interior firebox with glowing ember bed & continuous hollow vertical flue
  g.clearBox(mid - 6, GRADE + 2, chZ0 + 6, mid + 6, GRADE + 17, chZ1 + 1);
  box(g, mid - 5, GRADE + 1, chZ0 + 7, mid + 5, GRADE + 2, chZ1 - 2, PAL.soot, 'rough_stone');
  box(g, mid - 4, GRADE + 3, chZ0 + 8, mid + 4, GRADE + 4, chZ1 - 4, PAL.ember, 'emissive');
  box(g, mid - 7, GRADE + 18, chZ1 - 1, mid + 7, GRADE + 20, chZ1 + 1, PAL.quoin, 'dressed_stone');
  g.clearBox(mid - 3, GRADE + 18, chZ0 + 6, mid + 3, 156, chZ1 - 6);

  // 8. Double-pitched Frostgate slate roof with frost ridge, snow guards, gables & 4 glazed hayloft dormers
  const roofRise = 42;
  const roofOver = 7;
  const halfDepth = (d - c) / 2; // 50
  const midZ = (c + d) / 2; // 72

  for (let dy = 0; dy <= roofRise; dy++) {
    const span = Math.round(halfDepth * (1 - dy / roofRise));
    const z0 = Math.round(midZ - span);
    const z1 = Math.round(midZ + span);
    box(g, a, PLATE + dy, z0, a + 4, PLATE + dy, z1, PAL.wall, 'dressed_stone');
    box(g, b - 4, PLATE + dy, z0, b, PLATE + dy, z1, PAL.wall, 'dressed_stone');
    box(g, a - 1, PLATE + dy, z0 - 1, a + 1, PLATE + dy + 1, z0 + 1, PAL.quoin, 'dressed_stone');
    box(g, a - 1, PLATE + dy, z1 - 1, a + 1, PLATE + dy + 1, z1 + 1, PAL.quoin, 'dressed_stone');
    box(g, b - 1, PLATE + dy, z0 - 1, b + 1, PLATE + dy + 1, z0 + 1, PAL.quoin, 'dressed_stone');
    box(g, b - 1, PLATE + dy, z1 - 1, b + 1, PLATE + dy + 1, z1 + 1, PAL.quoin, 'dressed_stone');
  }

  const totalRun = halfDepth + roofOver; // 57
  for (let s = 0; s <= totalRun; s++) {
    const yRoof = Math.round(PLATE - 4 + ((roofRise + 4) * s) / totalRun);
    const zSouth = d + roofOver - s;
    const zNorth = c - roofOver + s;
    const slateCol = (s & 3) === 0 ? PAL.roofAlt : PAL.roof;
    box(g, a - roofOver, yRoof, zSouth, b + roofOver, yRoof + 2, zSouth, slateCol, 'slate_roof');
    box(g, a - roofOver, yRoof, zNorth, b + roofOver, yRoof + 2, zNorth, slateCol, 'slate_roof');
    if (s === 12) {
      for (let x = a; x <= b; x += 6) {
        box(g, x, yRoof + 3, zSouth, x + 2, yRoof + 4, zSouth, PAL.iron, 'forged_metal');
        box(g, x, yRoof + 3, zNorth, x + 2, yRoof + 4, zNorth, PAL.iron, 'forged_metal');
      }
    }
  }
  box(g, a - roofOver, PLATE + roofRise, midZ - 2, b + roofOver, PLATE + roofRise + 3, midZ + 2, PAL.frostRidge, 'dressed_stone');
  box(g, mid - 9, PLATE, chZ0 + 2, mid + 9, 152, chZ1 - 2, PAL.hearthAlt, 'brick');
  g.clearBox(mid - 3, PLATE, chZ0 + 6, mid + 3, 156, chZ1 - 6);

  for (const gxFace of [a, b - 4]) {
    g.clearBox(gxFace, PLATE + 12, midZ - 4, gxFace + 4, PLATE + 24, midZ + 4);
    box(g, gxFace, PLATE + 11, midZ - 5, gxFace + 4, PLATE + 11, midZ + 5, PAL.trim, 'dressed_stone');
    box(g, gxFace, PLATE + 25, midZ - 5, gxFace + 4, PLATE + 25, midZ + 5, PAL.quoin, 'dressed_stone');
  }
  addGlass(a + 2, PLATE + 18, midZ, 1, 12, 8);
  addGlass(b - 2, PLATE + 18, midZ, 1, 12, 8);

  for (const dx of [50, 134]) {
    const dzS = d - 12;
    box(g, dx - 7, PLATE + 10, dzS - 6, dx + 7, PLATE + 24, dzS + 4, PAL.larch, 'timber');
    g.clearBox(dx - 5, PLATE + 12, dzS - 4, dx + 5, PLATE + 22, dzS + 4);
    for (let dy = 0; dy <= 6; dy++) {
      box(g, dx - 8 + dy, PLATE + 24 + dy, dzS - 7, dx + 8 - dy, PLATE + 25 + dy, dzS + 6, PAL.roof, 'slate_roof');
    }
    addGlass(dx, PLATE + 17, dzS + 2, 10, 10, 1);

    const dzN = c + 12;
    box(g, dx - 7, PLATE + 10, dzN - 4, dx + 7, PLATE + 24, dzN + 6, PAL.larch, 'timber');
    g.clearBox(dx - 5, PLATE + 12, dzN - 4, dx + 5, PLATE + 22, dzN + 4);
    for (let dy = 0; dy <= 6; dy++) {
      box(g, dx - 8 + dy, PLATE + 24 + dy, dzN - 6, dx + 8 - dy, PLATE + 25 + dy, dzN + 7, PAL.roof, 'slate_roof');
    }
    addGlass(dx, PLATE + 17, dzN - 2, 10, 10, 1);
  }

  // 9. 2F hayloft corner straw bales (strictly in east corners, clear of stairwell & top landing)
  box(g, b - 18, FLOOR2 + 1, c + 6, b - 6, FLOOR2 + 11, c + 16, PAL.hay, 'thatch');
  box(g, b - 16, FLOOR2 + 12, c + 7, b - 8, FLOOR2 + 19, c + 15, PAL.hayAlt, 'thatch');
  box(g, b - 18, FLOOR2 + 1, d - 18, b - 6, FLOOR2 + 10, d - 6, PAL.hay, 'thatch');

  // Final clearance guarantee on portal passage & stairwell landings
  g.clearBox(mid - portalHalfW + 1, GRADE + 1, d - 5, mid + portalHalfW - 1, portalSpring, d + 5);
  g.clearBox(stairX0, GRADE + 1, c + 5, stairX1 + 14, FLOOR2 - 3, stairStartZ - 1);
  g.clearBox(stairX0, FLOOR2 + 1, stairEndZ + 1, stairX1 + 14, PLATE - 1, d - 5);

  g.pruneFloatingVoxels({ policy: 'ground' });
  ctx.inspectGrid?.(g, 'root');

  const occ = measureOccupiedBounds(g);
  const centerX = (occ.minX + occ.maxX + 1) * 0.5;
  const centerZ = (occ.minZ + occ.maxZ + 1) * 0.5;
  const lx = (gx) => +(((gx - centerX) * VS).toFixed(4));
  const ly = (gy) => +(((gy - occ.minY) * VS).toFixed(4));
  const lz = (gz) => +(((gz - centerZ) * VS).toFixed(4));

  const floor1Y = ly(GRADE + 1);
  const floor2Y = ly(FLOOR2 + 1);

  const builtGlassPanes = glassPanes.map((p) => ({
    position: [lx(p.cx), ly(p.cy), lz(p.cz)],
    size: [+(p.sx * VS).toFixed(4), +(p.sy * VS).toFixed(4), +(p.sz * VS).toFixed(4)],
    tint: p.tint,
    opacity: p.opacity,
  }));

  const clothParts = [
    {
      name: 'front_banner_west',
      position: [lx(mid - portalHalfW - 16), ly(FLOOR2 + 18), lz(d + 2)],
      size: [+(6 * VS).toFixed(4), +(16 * VS).toFixed(4)],
      color: 0x254d6e,
      rotation: [0, 0, 0],
    },
    {
      name: 'front_banner_east',
      position: [lx(mid + portalHalfW + 16), ly(FLOOR2 + 18), lz(d + 2)],
      size: [+(6 * VS).toFixed(4), +(16 * VS).toFixed(4)],
      color: 0x254d6e,
      rotation: [0, 0, 0],
    },
    {
      name: 'west_flank_banner',
      position: [lx(a - 2), ly(FLOOR2 + 18), lz(72)],
      size: [+(6 * VS).toFixed(4), +(14 * VS).toFixed(4)],
      color: 0x2d5b7f,
      rotation: [0, -Math.PI / 2, 0],
    },
    {
      name: 'east_flank_banner',
      position: [lx(b + 2), ly(FLOOR2 + 18), lz(72)],
      size: [+(6 * VS).toFixed(4), +(14 * VS).toFixed(4)],
      color: 0x2d5b7f,
      rotation: [0, Math.PI / 2, 0],
    },
  ];

  const interiorMeta = {
    floors: [floor1Y, floor2Y],
    rooms: [
      {
        id: 'heated_stable_hall',
        name: 'Heated Stone Stables Hall',
        floor: 0,
        floorY: floor1Y,
        bounds: {
          min: [lx(a + 5), floor1Y, lz(c + 5)],
          max: [lx(b - 5), ly(FLOOR2 - 2), lz(d - 5)],
        },
      },
      {
        id: 'upper_hayloft',
        name: 'Frostmane Upper Hayloft',
        floor: 1,
        floorY: floor2Y,
        bounds: {
          min: [lx(a + 5), floor2Y, lz(c + 5)],
          max: [lx(b - 5), ly(PLATE - 1), lz(d - 5)],
        },
      },
    ],
    portals: [
      {
        id: 'main_stable_portal',
        position: [lx(mid), floor1Y, lz(d)],
        width: +((portalHalfW * 2) * VS).toFixed(4),
        height: +((portalTop - GRADE) * VS).toFixed(4),
        normal: [0, 0, 1],
      },
    ],
    stairs: [
      {
        id: 'west_hayloft_stair',
        fromFloor: 0,
        toFloor: 1,
        start: [lx((stairX0 + stairX1) * 0.5), floor1Y, lz(stairStartZ)],
        end: [lx((stairX0 + stairX1) * 0.5), floor2Y, lz(stairEndZ)],
        width: +((stairX1 - stairX0 + 1) * VS).toFixed(4),
      },
    ],
  };

  const facadePlan = {
    style: 'frostgate_heated_stables',
    frontAxis: '+z',
    stories: 2,
    roofType: 'double_pitched_slate',
    features: [
      'frostmane_arched_portal',
      'through_flue_warm_wall_chimney',
      'radiant_masonry_ducts',
      'cantilevered_hayloft_hoist',
      'glazed_hayloft_dormers',
      'heated_stone_watering_trough',
      'west_tack_drying_rack',
    ],
  };

  // Pure-data fluid sidecar metadata for the dry closed-bottom east watering trough
  const fluidContainer = Object.freeze([
    Object.freeze({
      id: 'east_heated_watering_trough',
      shape: 'rect',
      center: Object.freeze([lx(b + 7), ly(GRADE + 4), lz(72)]),
      sizeM: Object.freeze([+(7 * VS).toFixed(4), +(17 * VS).toFixed(4)]),
      depthM: +(6 * VS).toFixed(4),
      closedBottom: true,
      dryShell: true,
    }),
  ]);
  const fluidSource = Object.freeze([
    Object.freeze({
      id: 'east_trough_brass_spout',
      kind: 'spout',
      position: Object.freeze([lx(b + 4), ly(GRADE + 11.5), lz(72)]),
      direction: Object.freeze([0.7, -0.7, 0]),
      radiusM: 0.06,
    }),
  ]);

  return finish(entryId, g, ctx, {
    interiorMeta,
    facadePlan,
    glassPanes: builtGlassPanes,
    clothParts,
    fluidContainer,
    fluidSource,
    groundOffsetY: 0,
  });
}

// [roomKit] Measured pure-data architectural roomKit & deterministic ctx.layout consumer
const _ROOMKIT_FLOORS = Object.freeze([0,1]);
const _ROOMKIT_STATUS = "enterable";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[10.5,10,8],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-2.334,0,0],"yaw":0,"sizeM":[1.8,1.8,0.4],"options":["trim_standard","trim_weathered"]},{"id":"stair_plan_primary_f0_f1","kind":"stair","at":[-2.002,0,0],"yaw":0,"sizeM":[0.99,4.2,3.27],"options":["stair_plan_primary_f0_f1_flight"]},{"id":"stair_plan_alt_f0_f1","kind":"stair","at":[-2.334,0,0],"yaw":0,"sizeM":[0.99,4.2,3.27],"options":["stair_plan_alt_f0_f1_flight"]}],"variants":[{"id":"stair_plan_primary_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,4,1.14]]},{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_stall_aisle","floorId":0,"kind":"hall","x":-2.002,"z":0,"hx":2.148,"hz":2.96,"floorY":0,"ceiling":3.82},{"roomId":"f0_tack_room","floorId":0,"kind":"storage","x":2.168,"z":0,"hx":1.982,"hz":2.96,"floorY":0,"ceiling":3.82},{"roomId":"f1_hay_loft","floorId":1,"kind":"storage","x":-2.002,"z":0,"hx":2.148,"hz":2.96,"floorY":4,"ceiling":3.82},{"roomId":"f1_groom_quarters","floorId":1,"kind":"bedroom","x":2.168,"z":0,"hx":1.982,"hz":2.96,"floorY":4,"ceiling":3.82}],"connectors":[{"id":"door_plan_primary_f0_0_1","kind":"doorway","from":"f0_stall_aisle","to":"f0_tack_room","points":[[-0.7132,0,0],[0.9788,0,0]]},{"id":"door_plan_primary_f1_0_1","kind":"doorway","from":"f1_hay_loft","to":"f1_groom_quarters","points":[[-0.7132,4,0],[0.9788,4,0]]},{"id":"stair_plan_primary_f0_f1","kind":"stair","from":"f0_stall_aisle","to":"f1_hay_loft"}],"targets":[{"id":"target_f0_stall_aisle","kind":"room","at":[-2.002,0,0]},{"id":"target_f0_tack_room","kind":"room","at":[2.168,0,0]},{"id":"target_f1_hay_loft","kind":"room","at":[-2.002,4,0]},{"id":"target_f1_groom_quarters","kind":"room","at":[2.168,4,0]}],"parts":[{"id":"finish_trim","roomId":"f0_stall_aisle"}]},{"id":"stair_plan_alt_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,4,1.14]]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_stall_aisle","floorId":0,"kind":"hall","x":-2.334,"z":0,"hx":1.816,"hz":2.96,"floorY":0,"ceiling":3.82},{"roomId":"f0_tack_room","floorId":0,"kind":"storage","x":1.836,"z":0,"hx":2.314,"hz":2.96,"floorY":0,"ceiling":3.82},{"roomId":"f1_hay_loft","floorId":1,"kind":"storage","x":-2.334,"z":0,"hx":1.816,"hz":2.96,"floorY":4,"ceiling":3.82},{"roomId":"f1_groom_quarters","floorId":1,"kind":"bedroom","x":1.836,"z":0,"hx":2.314,"hz":2.96,"floorY":4,"ceiling":3.82}],"connectors":[{"id":"door_plan_alt_f0_0_1","kind":"doorway","from":"f0_stall_aisle","to":"f0_tack_room","points":[[-1.2444,0,0],[0.4476,0,0]]},{"id":"door_plan_alt_f1_0_1","kind":"doorway","from":"f1_hay_loft","to":"f1_groom_quarters","points":[[-1.2444,4,0],[0.4476,4,0]]},{"id":"stair_plan_alt_f0_f1","kind":"stair","from":"f0_stall_aisle","to":"f1_hay_loft"}],"targets":[{"id":"target_f0_stall_aisle","kind":"room","at":[-2.334,0,0]},{"id":"target_f0_tack_room","kind":"room","at":[1.836,0,0]},{"id":"target_f1_hay_loft","kind":"room","at":[-2.334,4,0]},{"id":"target_f1_groom_quarters","kind":"room","at":[1.836,4,0]}],"parts":[{"id":"finish_trim","roomId":"f0_stall_aisle"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

function _s2w6BaseBuild(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? args[0] : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const handle = _buildRoomKitBase(...args);
  if (handle && typeof handle === 'object') {
    const layout = ctx?.layout;
    const variantKey = layout?.variantKey ?? null;
    const altPlan = (layout?.planId === 'plan_alt') || (Array.isArray(layout?.slots) && layout.slots.some((s) => s?.id === 'plan' && s?.variantId === 'plan_alt'));
    const altTrim = Array.isArray(layout?.slots) && layout.slots.some((s) => s?.id === 'finish_trim' && s?.variantId === 'trim_weathered');
    if (altPlan || altTrim) {
      const bufs = Array.isArray(handle.object3D?.buffers) && handle.object3D.buffers.length
        ? handle.object3D.buffers
        : Array.isArray(handle.buffers) && handle.buffers.length
          ? handle.buffers
          : (handle.object3D?.children ?? []).flatMap((c) => c?.buffers ?? []);
      for (const b of bufs) {
        if (b?.colors && b.colors.length >= 3) {
          const rMul = (altTrim ? 0.94 : 1.0) * (altPlan ? 0.97 : 1.0);
          const gMul = (altTrim ? 0.96 : 1.0) * (altPlan ? 0.99 : 1.0);
          const bMul = (altTrim ? 1.02 : 1.0) * (altPlan ? 0.95 : 1.0);
          b.colors[0] = Math.max(0, Math.min(1, b.colors[0] * rMul));
          b.colors[1] = Math.max(0, Math.min(1, b.colors[1] * gMul));
          b.colors[2] = Math.max(0, Math.min(1, b.colors[2] * bMul));
          break;
        }
      }
    }
    const prevMeta = (handle.interiorMeta && typeof handle.interiorMeta === 'object') ? handle.interiorMeta : {};
    const floors = Array.isArray(prevMeta.floors) && prevMeta.floors.length ? prevMeta.floors : _ROOMKIT_FLOORS;
    handle.interiorMeta = Object.freeze({ ...prevMeta, variantKey, floors, roomKitStatus: _ROOMKIT_STATUS });
    if (!handle.roomKit) handle.roomKit = roomKit;
  }
  return handle;
}

// [s2w6-upgrade] Pure-data Wave 6 interface upgrade (zero geometry rewrite)
export const entryId = "c9_cap_fg_heated_stone_stables";
export const interactionSockets = Object.freeze([{"id":"sock_main_threshold_door","kind":"door","approachLocal":{"position":{"x":0,"y":0.9375,"z":4.7188},"yaw":0},"contactLocal":{"position":{"x":0,"y":0.9375,"z":3.8188},"yaw":0},"exitLocal":{"position":{"x":0,"y":0.9375,"z":4.7188},"yaw":3.1416}},{"id":"sock_primary_work_station","kind":"station","approachLocal":{"position":{"x":-1.0959,"y":0.9375,"z":0.1547},"yaw":3.1416},"contactLocal":{"position":{"x":-1.0959,"y":0.9375,"z":-0.5953},"yaw":3.1416},"exitLocal":{"position":{"x":-1.0959,"y":0.9375,"z":0.1547},"yaw":6.2832}},{"id":"sock_supply_storage_chest","kind":"storage","approachLocal":{"position":{"x":1.0959,"y":0.9375,"z":-0.0144},"yaw":3.1416},"contactLocal":{"position":{"x":1.0959,"y":0.9375,"z":-0.7144},"yaw":3.1416},"exitLocal":{"position":{"x":1.0959,"y":0.9375,"z":-0.0144},"yaw":6.2832}},{"id":"sock_hearth_lantern_light","kind":"light","approachLocal":{"position":{"x":0,"y":2.3375,"z":0.65},"yaw":0},"contactLocal":{"position":{"x":0,"y":2.3375,"z":0},"yaw":0},"exitLocal":{"position":{"x":0,"y":2.3375,"z":0.65},"yaw":3.1416}}]);
export const furnishingMeta = Object.freeze({ interactionSockets });
export const atomicSpec = Object.freeze({"version":1,"ports":[{"id":"main_threshold_door","kind":"door","socket":"sock_main_threshold_door","at":[0,0.9375,3.8188]},{"id":"primary_work_station","kind":"station","socket":"sock_primary_work_station","at":[-1.0959,0.9375,-0.5953],"domain":"cooking"},{"id":"supply_storage_chest","kind":"storage","socket":"sock_supply_storage_chest","at":[1.0959,0.9375,-0.7144],"accepts":["goods","supplies"],"slots":12},{"id":"hearth_lantern_light","kind":"light","socket":"sock_hearth_lantern_light","at":[0,2.3375,0]}]});
export const kineticParts = Object.freeze([]);
export function build(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? args[0] : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const handle = _s2w6BaseBuild(...args);
  if (handle && typeof handle === 'object') {
    handle.atomicSpec = atomicSpec;
    if (Array.isArray(handle.glassPanes) && handle.glassPanes.length) {
      handle.glassPanes = handle.glassPanes.map((gp) => {
        const rawP = Array.isArray(gp.position) ? gp.position : (Array.isArray(gp.pos) ? gp.pos : (Array.isArray(gp.center) ? gp.center : (Array.isArray(gp.origin) ? gp.origin : (Number.isFinite(gp.cx) && Number.isFinite(gp.cy) && Number.isFinite(gp.cz) ? [gp.cx, gp.cy, gp.cz] : (Number.isFinite(gp.x) && Number.isFinite(gp.y) && Number.isFinite(gp.z) ? [gp.x, gp.y, gp.z] : [0, 1.5, 0])))));
        const pos = [0, 1, 2].map((i) => (Number.isFinite(rawP[i]) ? rawP[i] : (i === 1 ? 1.5 : 0)));
        const nrm = Array.isArray(gp.normal) && gp.normal.length >= 3 ? gp.normal : null;
        const s3 = Array.isArray(gp.size) && gp.size.length === 3 ? gp.size : null;
        const yaw = typeof gp.rotationY === 'number' ? gp.rotationY : (typeof gp.rotY === 'number' ? gp.rotY : (gp.axis === 'x' ? Math.PI / 2 : (nrm && (nrm[0] || nrm[2]) ? Math.atan2(nrm[0], nrm[2]) : (s3 && s3[0] <= s3[1] && s3[0] <= s3[2] ? Math.PI / 2 : 0))));
        const rawR = Array.isArray(gp.rotation) ? gp.rotation : (Array.isArray(gp.rot) ? gp.rot : [0, yaw, 0]);
        const rot = [0, 1, 2].map((i) => (Number.isFinite(rawR[i]) ? rawR[i] : 0));
        const sz = Array.isArray(gp.size) && gp.size.length === 2 ? gp.size : (s3 ? (s3[2] <= s3[0] && s3[2] <= s3[1] ? [s3[0], s3[1]] : (s3[0] <= s3[1] && s3[0] <= s3[2] ? [s3[2], s3[1]] : [s3[0], s3[2]])) : [gp.w ?? gp.width ?? 0.5, gp.h ?? gp.height ?? 0.7]);
        const tint = typeof gp.tint === 'number' && Number.isFinite(gp.tint) ? gp.tint : (typeof gp.color === 'number' && Number.isFinite(gp.color) ? gp.color : 0x8ea4a8);
        return gp.opacity !== undefined ? { position: pos, rotation: rot, size: sz, tint, opacity: gp.opacity } : { position: pos, rotation: rot, size: sz, tint };
      });
    }
    if (Array.isArray(handle.clothParts) && handle.clothParts.length) {
      handle.clothParts = handle.clothParts.map((cp) => {
        const rawP = Array.isArray(cp.position) ? cp.position : (Array.isArray(cp.pos) ? cp.pos : (Array.isArray(cp.center) ? cp.center : (Array.isArray(cp.origin) ? cp.origin : (Number.isFinite(cp.cx) && Number.isFinite(cp.cy) && Number.isFinite(cp.cz) ? [cp.cx, cp.cy, cp.cz] : (Number.isFinite(cp.x) && Number.isFinite(cp.y) && Number.isFinite(cp.z) ? [cp.x, cp.y, cp.z] : [0, 2.0, 0])))));
        const pos = [0, 1, 2].map((i) => (Number.isFinite(rawP[i]) ? rawP[i] : (i === 1 ? 2.0 : 0)));
        const nrm = Array.isArray(cp.normal) && cp.normal.length >= 3 ? cp.normal : null;
        const s3 = Array.isArray(cp.size) && cp.size.length === 3 ? cp.size : null;
        const yaw = typeof cp.rotationY === 'number' ? cp.rotationY : (typeof cp.rotY === 'number' ? cp.rotY : (cp.axis === 'x' ? Math.PI / 2 : (nrm && (nrm[0] || nrm[2]) ? Math.atan2(nrm[0], nrm[2]) : (s3 && s3[0] <= s3[1] && s3[0] <= s3[2] ? Math.PI / 2 : 0))));
        const rawR = Array.isArray(cp.rotation) ? cp.rotation : (Array.isArray(cp.rot) ? cp.rot : [0, yaw, 0]);
        const rot = [0, 1, 2].map((i) => (Number.isFinite(rawR[i]) ? rawR[i] : 0));
        const sz = Array.isArray(cp.size) && cp.size.length === 2 ? cp.size : (s3 ? (s3[2] <= s3[0] && s3[2] <= s3[1] ? [s3[0], s3[1]] : (s3[0] <= s3[1] && s3[0] <= s3[2] ? [s3[2], s3[1]] : [s3[0], s3[2]])) : [cp.w ?? cp.width ?? 0.45, cp.h ?? cp.height ?? 1.1]);
        const tint = typeof cp.tint === 'number' && Number.isFinite(cp.tint) ? cp.tint : (typeof cp.color === 'number' && Number.isFinite(cp.color) ? cp.color : 0x8b3a2e);
        const out = { position: pos, rotation: rot, size: sz, tint };
        const pin = cp.pin ?? cp.pinnedEdge;
        if (pin === 'top' || pin === 'left') out.pin = pin;
        if (typeof cp.amplitude === 'number' && Number.isFinite(cp.amplitude)) out.amplitude = cp.amplitude;
        if (typeof cp.phase === 'number' && Number.isFinite(cp.phase)) out.phase = cp.phase;
        return out;
      });
    }
    handle.interactionSockets = interactionSockets;
    handle.furnishingMeta = Object.freeze({ ...(handle.furnishingMeta && typeof handle.furnishingMeta === 'object' ? handle.furnishingMeta : {}), interactionSockets });
    if (Array.isArray(handle.kineticParts) && handle.kineticParts.length) {
      const childNames = new Set((handle.object3D?.children ?? []).map((c) => c?.name).filter(Boolean));
      const validModes = new Set(['rotate', 'oscillate', 'clock', 'gear', 'actuator', 'wind']);
      const validK = handle.kineticParts.filter((p) => p && typeof p.node === 'string' && validModes.has(p.mode) && childNames.has(p.node));
      if (validK.length !== handle.kineticParts.length) {
        handle.kineticMetadata = handle.kineticMetadata ?? handle.kineticParts;
        handle.kineticParts = validK;
      }
    } else if (!Array.isArray(handle.kineticParts)) {
      handle.kineticParts = kineticParts;
    }
  }
  return handle;
}
export const buildVisual = build;
