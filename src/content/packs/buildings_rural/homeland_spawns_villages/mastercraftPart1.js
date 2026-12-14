/**
 * @file src/content/packs/buildings_rural/homeland_spawns_villages/mastercraftPart1.js
 * Session 2 Voxel V3 Wave 01 (Carbon-02): Part 1 / 2 V3 Mastercraft Rework (14 Entries)
 * for `pack_c6_homeland_spawns_villages` at 0.0625m (1/16m) human-scale architectural precision.
 *
 * Covers 5 Homeland Cultural Circles (14 distinct architectural silhouettes, zero sibling clones):
 *  - Human Plains:
 *      1. `c6_homeland_human_birch_farmhouse` (2-story L-wing birch half-timber farmhouse)
 *      2. `c6_homeland_human_postroad_stable` (2-story hay-loft post-road relay coach stable)
 *      3. `c6_homeland_human_wheat_market_pavilion` (hipped-canopy golden-wheat market pavilion)
 *  - Dwarf Mountain Mining:
 *      4. `c6_homeland_dwarf_greystone_house` (2-story stepped-gable granite quarryman house)
 *      5. `c6_homeland_dwarf_copperfurnace_smithy` (open blast-furnace & copper-chimney smithy)
 *      6. `c6_homeland_dwarf_ore_market_stall` (granite-pillar & riveted-copper ore assay stall)
 *  - Elf Forest Canopy:
 *      7. `c6_homeland_elf_bough_cottage` (2-story curved-canopy cottage with living-bough spire)
 *      8. `c6_homeland_elf_root_teapost` (2-story jettied wisteria-gallery root tea waystation)
 *      9. `c6_homeland_elf_vine_herb_stall` (bent-bough & flowering-vine pergola herb pavilion)
 *  - Orc Steppe Hunting:
 *     10. `c6_homeland_orc_hide_yurt_lodge` (2-story mammoth-rib & greased-felt hunting lodge)
 *     11. `c6_homeland_orc_rib_butcher_shed` (colossal beast-rib truss butcher & smokehouse shed)
 *     12. `c6_homeland_orc_pelt_bazaar_stall` (ox-horn totem & ochre-felt pelt market stall)
 *  - Dragonkin Volcanic Ridge:
 *     13. `c6_homeland_dragon_basalt_dwelling` (2-story columnar-basalt & obsidian-crest dwelling)
 *     14. `c6_homeland_dragon_magma_forge_shed` (twin-chimney magma-channel heavy forge pavilion)
 */

import {
  drape,
  finish,
  grid,
  lathe,
  lockRoof,
  paint,
  relief,
  strand,
  upgrade,
} from '../../../../core/VoxelV3SurfaceCraft.js';

const VS = 1 / 16; // 0.0625m
const GRADE = 4; // y = 4 -> world y = 0.0m after -0.25m foundation shift

/* ============================================================================
 * Cultural Surface Painters (Quantized directional grain, 0 random RGB speckle)
 * ========================================================================== */

const MATS = {
  // Human Morning-Star Birch & Wheat
  birchBark: paint('plaster', 0xe2dcd0),
  limePlaster: paint('plaster', 0xd8ccb4),
  warmOak: paint('timber', 0x5c3b24),
  honeyPlank: paint('timber', 0xa67446),
  splitEndgrain: paint('endgrain', 0xc99658),
  goldenThatch: paint('thatch', 0xb88238),
  cedarTile: paint('tile', 0x8a5834),
  riverStone: paint('ashlar', 0x7c766c),
  riverPaving: paint('tile', 0x787268),
  dwarfPaving: paint('tile', 0x565b63),
  elfPaving: paint('tile', 0xb8c2b2),
  steppePaving: paint('tile', 0x756757),
  basaltPaving: paint('tile', 0x353840),
  redBrick: paint('ashlar', 0x944835),
  awningRed: paint('silk', 0x9e3f2c),
  awningCream: paint('silk', 0xe2d8c3),
  strawBale: paint('thatch', 0xd6ae4b),

  // Dwarf Copper-Anvil Granite & Riveted Copper
  dwarfGranite: paint('ashlar', 0x828790),
  dwarfDarkStone: paint('ashlar', 0x565b63),
  dwarfSlate: paint('tile', 0x454e59),
  forgedCopper: paint('metal', 0xb86f38),
  patinaCopper: paint('tile', 0x467c70),
  darkIron: paint('metal', 0x32363f),
  brassMetal: paint('metal', 0xdba342),
  charredOak: paint('timber', 0x473122),
  refractoryBrick: paint('ashlar', 0x7d4630),

  // Elf Emerald-Bough Heartwood & Leaf-Tile
  elfLimestone: paint('ashlar', 0xbec7b8),
  elfPlaster: paint('plaster', 0xdbe0d2),
  heartwood: paint('timber', 0x61482f),
  paleBough: paint('timber', 0x9c7d56),
  emeraldLeafTile: paint('tile', 0x3b6b46),
  mossTile: paint('thatch', 0x567d43),
  wisteriaSilk: paint('silk', 0x8c6fb0),
  celadonSilk: paint('silk', 0x5b8c76),

  // Orc Steppe Birch-Log, Felt & Mammoth-Bone
  steppeStone: paint('ashlar', 0x786a59),
  tannedFelt: paint('plaster', 0xc8b89a),
  ochreHide: paint('silk', 0x9c4828),
  darkPelt: paint('fur', 0x543f30),
  wolfPelt: paint('fur', 0x7d766c),
  mammothBone: paint('plaster', 0xe0d7c3),
  pineTimber: paint('timber', 0x4f3622),
  smokedMeat: paint('glaze', 0x8c3724),

  // Dragonkin Basalt, Obsidian & Geothermal Copper
  basaltAshlar: paint('ashlar', 0x4c4f59),
  deepBasalt: paint('ashlar', 0x32353d),
  obsidianMetal: paint('metal', 0x20232c),
  volcanicSlate: paint('tile', 0x3b414d),
  cinderCrimson: paint('silk', 0x8c2f23),
  moltenCopper: paint('metal', 0xc46b31),
  ironPlank: paint('timber', 0x543a2c),
};

/* ============================================================================
 * Shared Connectivity, Coordinate & Architectural Detail Helpers
 * ========================================================================== */

function pruneToMainComponent(g, sx, sy, sz) {
  const { cells, dimX: X, dimY: Y, dimZ: Z } = g;
  const S = X * Z;
  let start = sy * S + sz * X + sx;
  if (!cells[start]) {
    start = -1;
    for (let i = 0; i < cells.length; i += 1) {
      if (cells[i]) {
        start = i;
        break;
      }
    }
    if (start < 0) return;
  }
  const visited = new Uint8Array(cells.length);
  const queue = new Uint32Array(cells.length);
  let head = 0;
  let tail = 0;
  visited[start] = 1;
  queue[tail++] = start;

  while (head < tail) {
    const cur = queue[head++];
    const y = (cur / S) | 0;
    const rem = cur - y * S;
    const z = (rem / X) | 0;
    const x = rem - z * X;
    if (x > 0) {
      const n = cur - 1;
      if (cells[n] && !visited[n]) { visited[n] = 1; queue[tail++] = n; }
    }
    if (x + 1 < X) {
      const n = cur + 1;
      if (cells[n] && !visited[n]) { visited[n] = 1; queue[tail++] = n; }
    }
    if (z > 0) {
      const n = cur - X;
      if (cells[n] && !visited[n]) { visited[n] = 1; queue[tail++] = n; }
    }
    if (z + 1 < Z) {
      const n = cur + X;
      if (cells[n] && !visited[n]) { visited[n] = 1; queue[tail++] = n; }
    }
    if (y > 0) {
      const n = cur - S;
      if (cells[n] && !visited[n]) { visited[n] = 1; queue[tail++] = n; }
    }
    if (y + 1 < Y) {
      const n = cur + S;
      if (cells[n] && !visited[n]) { visited[n] = 1; queue[tail++] = n; }
    }
  }

  for (let i = 0; i < cells.length; i += 1) {
    if (cells[i] && !visited[i]) cells[i] = 0;
  }
}

function shiftGroundedHandle(h, yOffsetMeters = -0.25) {
  for (const buf of h.object3D.buffers) {
    for (let i = 1; i < buf.positions.length; i += 3) {
      buf.positions[i] += yOffsetMeters;
    }
  }
  h.bounds.min.y = +(h.bounds.min.y + yOffsetMeters).toFixed(5);
  h.bounds.max.y = +(h.bounds.max.y + yOffsetMeters).toFixed(5);
  return h;
}

/**
 * Side-wall recessed window along X (`xWall` is exterior X face, `side` is +1 for +X or -1 for -X).
 */
function windowBayX(g, xWall, y, z, framePaint, shutterPaint, side = 1, glassHex = 0xffcf78) {
  const X = (d) => xWall + side * d;
  for (let j = -8; j <= 8; j += 1) {
    const top = y + 14 + Math.round(Math.sqrt(64 - j * j) * 0.5);
    g.clearBox(Math.min(X(-5), X(2)), y, z + j, Math.max(X(-5), X(2)), top, z + j);
    g.box(X(-4), y, z + j, X(-4), top, z + j, j === 0 ? framePaint : glassHex, j === 0 ? 1 : 'emissive_glass');
    g.box(Math.min(xWall, X(1)), top + 1, z + j, Math.max(xWall, X(1)), top + 2, z + j, framePaint);
    if (j % 4 === 0) g.box(X(-3), y, z + j, X(-3), top, z + j, framePaint);
  }
  for (const h of [5, 11]) g.box(X(-3), y + h, z - 8, X(-3), y + h, z + 8, framePaint);
  g.box(Math.min(X(-2), X(3)), y - 2, z - 10, Math.max(X(-2), X(3)), y - 1, z + 10, framePaint);
  for (const s of [-1, 1]) {
    g.box(Math.min(xWall, X(1)), y, z + s * 9, Math.max(xWall, X(1)), y + 15, z + s * 10, framePaint);
    g.box(Math.min(xWall, X(1)), y, z + s * 11, Math.max(xWall, X(1)), y + 14, z + s * 15, shutterPaint);
  }
}

/**
 * Z-wall recessed window (`zWall` is exterior Z face, `side` is +1 for +Z or -1 for -Z).
 */
function windowBayZ(g, x, y, zWall, framePaint, shutterPaint, side = 1, glassHex = 0xffcf78) {
  const Z = (d) => zWall + side * d;
  for (let i = -8; i <= 8; i += 1) {
    const top = y + 14 + Math.round(Math.sqrt(64 - i * i) * 0.5);
    g.clearBox(x + i, y, Math.min(Z(-5), Z(2)), x + i, top, Math.max(Z(-5), Z(2)));
    g.box(x + i, y, Z(-4), x + i, top, Z(-4), i === 0 ? framePaint : glassHex, i === 0 ? 1 : 'emissive_glass');
    g.box(x + i, top + 1, Math.min(zWall, Z(1)), x + i, top + 2, Math.max(zWall, Z(1)), framePaint);
    if (i % 4 === 0) g.box(x + i, y, Z(-3), x + i, top, Z(-3), framePaint);
  }
  for (const h of [5, 11]) g.box(x - 8, y + h, Z(-3), x + 8, y + h, Z(-3), framePaint);
  g.box(x - 10, y - 2, Math.min(Z(-2), Z(3)), x + 10, y - 1, Math.max(Z(-2), Z(3)), framePaint);
  for (const s of [-1, 1]) {
    g.box(x + s * 9, y, Math.min(zWall, Z(1)), x + s * 10, y + 15, Math.max(zWall, Z(1)), framePaint);
    g.box(x + s * 11, y, Math.min(zWall, Z(1)), x + s * 15, y + 14, Math.max(zWall, Z(1)), shutterPaint);
  }
}

/**
 * Builds the core 2-story enterable shell (foundation, 2 slabs >=82% solid, straight stairwell
 * with >=2.0m clear headroom, 5-cell thick walls, interior room partition, hearth, upper beds,
 * ground table/workstation, unobstructed 27x38 doorway, and `lockRoof` airtight eaves).
 * Cultural builders then sculpt bespoke racial wings, spires, ribs, buttresses, and props!
 */
function stampTwoStoryCore(g, cfg) {
  const {
    a,
    b,
    c,
    d,
    floor1M = 3.0,
    plate = 97,
    wallPaint,
    plinthPaint,
    framePaint,
    floorPaint,
    shutterPaint,
    roofCover,
    roofRise = 40,
    roofHip = false,
    roofKick = 0,
    roofSag = 0,
    roofOver = 7,
    hearthStone = plinthPaint,
    chimneyTop = 152,
    bedSilk = MATS.celadonSilk,
    glassHex = 0xffcf78,
    room0 = '堂屋与灶间',
    room1 = '二层起居阁',
    skipDefaultRoof = false,
  } = cfg;

  const mid = Math.floor((a + b) / 2);
  const floor = GRADE + Math.round(floor1M / VS) - 1; // e.g. 51 (3.0m), 54 (3.1875m), 57 (3.375m)
  const treads = Math.round((floor - GRADE + 1) / 3); // rise = 3 -> treads = 16, 17, or 18
  const stairs = {
    x: a + 9,
    z: d - 15,
    width: 18,
    treads,
    run: 5,
    rise: 3,
  };
  const { x: sx, z: sz } = stairs;

  // 1. Ground slab (y=0..3) & Upper floor slab (y=floor-2..floor) + ceiling joists
  g.box(a, 0, c, b, GRADE - 1, d, floorPaint);
  g.box(a, floor - 2, c, b, floor, d, MATS.honeyPlank);
  for (let z = c + 8; z < d - 6; z += 14) {
    g.box(a + 4, floor - 4, z, b - 4, floor - 3, z + 2, framePaint);
  }

  // 2. Stairwell opening & straight flight with handrail & >= 2.0m (32-cell) clear headroom
  const stairZ0 = sz - treads * 5 - 3;
  g.clearBox(sx - 1, floor - 5, stairZ0, sx + 19, floor + 1, sz);
  for (let i = 0; i < treads; i += 1) {
    const y = GRADE - 1 + (i + 1) * 3;
    const z = sz - i * 5;
    g.box(sx, Math.max(GRADE, y - 4), z - 4, sx + 17, y, z, MATS.honeyPlank);
    g.box(sx + 17, y, z - 2, sx + 18, y + 13, z - 1, framePaint);
    strand(g, [[sx + 18, y + 12, z], [sx + 18, y + 15, z - 5]], framePaint, 1);
  }
  for (const rx of [sx - 1, sx + 19]) {
    g.box(rx, floor + 13, stairZ0, rx, floor + 14, sz + 1, framePaint);
    for (let rz = stairZ0; rz <= sz + 1; rz += 6) {
      g.box(rx, floor + 1, rz, rx, floor + 13, rz + 1, framePaint);
    }
  }

  // 3. Five-cell thick exterior walls (a..a+4, b-4..b, c..c+4, d-4..d) up to plate
  g.box(a, GRADE, c, b, plate, c + 4, wallPaint);
  g.box(a, GRADE, d - 4, b, plate, d, wallPaint);
  g.box(a, GRADE, c, a + 4, plate, d, wallPaint);
  g.box(b - 4, GRADE, c, b, plate, d, wallPaint);

  // Stepped ashlar plinth courses & timber/stone belt courses
  for (const y of [GRADE, GRADE + 6, floor - 2, plate - 3]) {
    const beltMat = y < GRADE + 12 ? plinthPaint : framePaint;
    g.box(a - 1, y, c - 1, b + 1, y + 2, c + 3, beltMat);
    g.box(a - 1, y, d - 3, b + 1, y + 2, d + 1, beltMat);
    g.box(a - 1, y, c - 1, a + 3, y + 2, d + 1, beltMat);
    g.box(b - 3, y, c - 1, b + 1, y + 2, d + 1, beltMat);
  }
  for (const cx of [a, b]) {
    for (const cz of [c, d]) {
      g.box(cx - 2, 0, cz - 2, cx + 2, plate, cz + 2, framePaint);
      for (let y = 2; y < plate - 4; y += 11) {
        g.box(cx - 3, y, cz - 3, cx + 3, y + 3, cz + 3, plinthPaint);
      }
    }
  }
  const basePaving = cfg.pavingPaint || MATS.riverPaving;
  // Ground skirt connecting y=0..3 under projecting corner piers & belts (staggered flagstone joints)
  g.box(a - 3, 0, c - 3, b + 3, GRADE - 1, d + 3, basePaving);
  g.box(a + 4, 0, c + 4, b - 4, GRADE - 1, d - 4, floorPaint === plinthPaint ? basePaving : floorPaint);

  // 4. Recessed windows on all 4 facades (kept clear of center doorway & stairwell)
  for (const wx of [a + 26, b - 26]) {
    for (const wy of [GRADE + 15, floor + 14]) {
      windowBayZ(g, wx, wy, d, framePaint, shutterPaint, 1, glassHex);
      windowBayZ(g, wx, wy, c, framePaint, shutterPaint, -1, glassHex);
    }
  }
  for (const wz of [c + 26, d - 26]) {
    for (const wy of [GRADE + 16, floor + 15]) {
      windowBayX(g, a, wy, wz, framePaint, shutterPaint, -1, glassHex);
      windowBayX(g, b, wy, wz, framePaint, shutterPaint, 1, glassHex);
    }
  }

  // 5. Interior room partition, hearth + chimney (on rear-east away from stairs), table & upper beds
  const partX = mid + 14;
  for (const py of [GRADE, floor + 1]) {
    g.box(partX, py, c + 5, partX + 2, py + 34, c + 34, MATS.honeyPlank);
    g.box(partX - 1, py + 33, c + 5, partX + 3, py + 36, c + 35, framePaint);
  }

  // Hearth & tall chimney stack at rear-center-west (between stairs and partition)
  const hx = mid - 6;
  const hz = c + 5;
  g.box(hx - 13, GRADE, hz, hx + 13, floor - 4, hz + 11, hearthStone);
  g.clearBox(hx - 7, GRADE + 2, hz + 3, hx + 7, GRADE + 17, hz + 11);
  g.box(hx - 14, GRADE + 22, hz + 9, hx + 14, GRADE + 25, hz + 13, framePaint);
  g.box(hx - 6, GRADE + 2, hz + 5, hx + 6, GRADE + 3, hz + 9, 0xff6e1a, 'emissive_coal');
  g.ellipsoid(hx, GRADE + 5, hz + 7, 4, 3, 2, 0xffbe3b, 'emissive_coal');
  g.box(hx - 6, floor - 3, hz, hx + 6, chimneyTop, hz + 10, hearthStone);
  g.box(hx - 8, chimneyTop - 2, hz - 2, hx + 8, chimneyTop + 1, hz + 12, plinthPaint);

  // Ground-floor dining/craft table & stools (east room)
  const tx = b - 25;
  const tz = Math.floor((c + d) / 2) + 8;
  g.box(tx - 11, GRADE, tz - 12, tx + 11, GRADE, tz + 12, bedSilk);
  for (const dx of [-8, 8]) {
    for (const dz of [-6, 6]) {
      g.box(tx + dx, GRADE + 1, tz + dz, tx + dx + 1, GRADE + 12, tz + dz + 1, framePaint);
    }
  }
  g.box(tx - 10, GRADE + 12, tz - 8, tx + 10, GRADE + 13, tz + 8, MATS.honeyPlank);
  lathe(g, tx + 4, tz, [[GRADE + 14, 2], [GRADE + 17, 1], [GRADE + 20, 2]], 0xffc857, 'emissive_lamp');
  for (const szOff of [-12, 12]) {
    g.box(tx - 3, GRADE + 1, tz + szOff - 2, tx + 3, GRADE + 7, tz + szOff + 2, framePaint);
  }

  // Upper-floor beds & chest (east loft)
  const bx = b - 24;
  const bz = c + 16;
  g.box(bx - 8, floor + 1, bz, bx + 8, floor + 7, bz + 30, framePaint);
  g.box(bx - 8, floor + 8, bz, bx + 8, floor + 10, bz + 30, bedSilk);
  g.box(bx - 7, floor + 11, bz + 2, bx + 7, floor + 13, bz + 9, MATS.awningCream);
  g.box(bx - 8, floor + 1, bz + 36, bx + 6, floor + 9, bz + 46, framePaint);
  g.box(bx - 2, floor + 5, bz + 46, bx, floor + 7, bz + 47, MATS.brassMetal);

  // 6. Front doorway threshold & unobstructed 27x38 clear portal + stepped entry porch
  g.box(mid - 19, 0, d - 7, mid + 19, GRADE - 1, d + 14, cfg.pavingPaint || MATS.riverPaving);
  g.clearBox(mid - 13, GRADE, d - 7, mid + 13, GRADE + 38, d + 5);
  for (const s of [-1, 1]) {
    const px = mid + s * 15;
    g.box(px - 2, 0, d - 3, px + 2, GRADE + 40, d + 2, framePaint);
    g.box(px - 1, 0, d + 12, px + 1, GRADE + 38, d + 14, framePaint);
    strand(g, [[px, GRADE + 28, d + 13], [px, GRADE + 40, d + 2]], framePaint, 1);
  }
  g.box(mid - 17, GRADE + 39, d - 2, mid + 17, GRADE + 42, d + 3, framePaint);
  for (let i = 0; i <= 15; i += 1) {
    const py = GRADE + 43 - Math.floor(i / 3);
    g.box(mid - 19, py, d + i, mid + 19, py + 2, d + i, roofCover);
  }
  // Hanging porch lantern beside portal (outside clear doorway width)
  g.box(mid + 19, GRADE + 34, d, mid + 20, GRADE + 36, d + 9, MATS.darkIron);
  lathe(g, mid + 19, d + 9, [[GRADE + 27, 2], [GRADE + 31, 3], [GRADE + 34, 1]], 0xffc65c, 'emissive_lamp');

  // 7. Exposed eave rafters & airtight `lockRoof`
  for (let rx = a; rx <= b; rx += 11) {
    g.box(rx, plate - 3, c - roofOver, rx + 2, plate - 1, d + roofOver, framePaint);
  }
  if (!skipDefaultRoof) {
    lockRoof(g, {
      x0: a,
      x1: b,
      z0: c,
      z1: d,
      plate,
      rise: roofRise,
      hip: roofHip,
      kick: roofKick,
      sag: roofSag,
      cover: roofCover,
      wall: wallPaint,
      over: roofOver,
    });
  }

  // Re-ensure stair headroom & doorway passage stay 100% unobstructed
  for (let i = 0; i < treads; i += 1) {
    const y = GRADE - 1 + (i + 1) * 3;
    const z = sz - i * 5 - 2;
    g.clearBox(sx + 2, y + 1, z, sx + 15, y + 33, z);
  }
  g.clearBox(mid - 13, GRADE, d - 6, mid + 13, GRADE + 38, d + 4);

  const story2M = +((plate - floor) * VS).toFixed(4);
  const interiorMeta = {
    floors: [0, floor1M],
    rooms: [room0, room1],
    stairwell: stairs,
    furnitureZones: [
      { floor: 0, x: tx, z: tz },
      { floor: 1, x: bx, z: bz },
    ],
    doorClearanceMeters: { width: 27 / 16, height: 38 / 16 },
    doorBaseY: 0,
    storyHeightsMeters: [floor1M, story2M],
    plan: { a, b, c, d, mid, grade: GRADE, plate },
    footprintMeters: [+((b - a - 9) * VS).toFixed(4), +((d - c - 9) * VS).toFixed(4)],
  };

  return { mid, floor, stairs, interiorMeta };
}

/* ============================================================================
 * 1. Human White-Birch Farmhouse (`c6_homeland_human_birch_farmhouse`) - HOUSE
 * ========================================================================== */
function buildHumanBirchFarmhouse(id, ctx) {
  const g = grid(196, 168, 170, VS);
  const a = 24, b = 160, c = 18, d = 130;
  const { mid, interiorMeta } = stampTwoStoryCore(g, {
    a, b, c, d,
    floor1M: 3.0,
    plate: 96,
    wallPaint: MATS.birchBark,
    plinthPaint: MATS.riverStone,
    framePaint: MATS.warmOak,
    floorPaint: MATS.honeyPlank,
    shutterPaint: MATS.mossTile,
    roofCover: MATS.goldenThatch,
    roofRise: 44,
    roofHip: false,
    roofSag: 4,
    roofOver: 7,
    hearthStone: MATS.redBrick,
    chimneyTop: 154,
    bedSilk: MATS.awningRed,
    room0: '白桦灶堂与面包炉间',
    room1: '农家麦香寝阁',
  });

  // Tudor half-timber diagonal braces on birch-lime walls
  for (const zFace of [c, d]) {
    for (const bx of [a + 14, mid - 20, mid + 20, b - 14]) {
      strand(g, [[bx, GRADE + 4, zFace], [bx, 94, zFace]], MATS.warmOak, 1);
    }
    strand(g, [[a + 8, 48, zFace], [a + 22, 66, zFace]], MATS.warmOak, 1);
    strand(g, [[b - 8, 48, zFace], [b - 22, 66, zFace]], MATS.warmOak, 1);
  }
  // Ridge saddle timber & crossed gable finials
  g.box(a - 7, 141, 73, b + 7, 143, 75, MATS.warmOak);
  for (let x = a - 4; x <= b + 4; x += 14) {
    strand(g, [[x, 139, 71], [x, 146, 74], [x, 139, 77]], MATS.honeyPlank, 1);
  }

  // West side split-birch firewood lean-to shed with visible round log end-grain
  g.box(6, 0, c + 14, a, GRADE - 1, d - 16, MATS.riverPaving);
  for (const pz of [c + 16, Math.floor((c + d) / 2), d - 19]) {
    g.box(7, GRADE, pz, 10, 42, pz + 3, MATS.warmOak);
  }
  for (let j = 0; j <= 18; j += 1) {
    const ry = 52 - Math.floor(j / 2);
    g.box(a - j, ry, c + 12, a - j, ry + 2, d - 14, MATS.cedarTile);
  }
  for (let row = 0; row < 4; row += 1) {
    for (let col = 0; col < 5; col += 1) {
      const lx = 11 + col * 2;
      const ly = GRADE + 1 + row * 4;
      g.box(lx, ly, c + 22, lx + 1, ly + 2, d - 24, MATS.birchBark);
      g.box(lx, ly, d - 23, lx + 1, ly + 2, d - 23, MATS.splitEndgrain);
      g.box(lx, ly, c + 21, lx + 1, ly + 2, c + 21, MATS.splitEndgrain);
    }
  }

  // Tied golden wheat-straw bales & milk churn on front-east yard apron
  g.box(mid + 20, 0, d + 1, b + 14, GRADE - 1, d + 22, MATS.riverPaving);
  for (let bi = 0; bi < 3; bi += 1) {
    const sx = mid + 26 + bi * 14;
    const sz = d + 7 + (bi % 2) * 4;
    g.box(sx, GRADE, sz, sx + 10, GRADE + 7, sz + 8, MATS.strawBale);
    g.box(sx + 3, GRADE, sz - 1, sx + 4, GRADE + 8, sz + 9, MATS.warmOak);
    g.box(sx + 7, GRADE, sz - 1, sx + 8, GRADE + 8, sz + 9, MATS.warmOak);
  }
  g.box(mid + 33, GRADE + 8, d + 8, mid + 43, GRADE + 14, d + 15, MATS.strawBale);
  lathe(g, b + 6, d + 12, [[GRADE, 4], [GRADE + 9, 4], [GRADE + 13, 2.5], [GRADE + 16, 3]], MATS.patinaCopper);

  g.clearBox(mid - 13, GRADE, d - 6, mid + 13, GRADE + 38, d + 4);
  pruneToMainComponent(g, mid, 2, Math.floor((c + d) / 2));
  return shiftGroundedHandle(finish(id, g, ctx, { interiorMeta, groundOffsetY: 0 }));
}

/* ============================================================================
 * 2. Human Post-Road Relay Stable (`c6_homeland_human_postroad_stable`) - HOUSE
 * ========================================================================== */
function buildHumanPostroadStable(id, ctx) {
  const g = grid(216, 162, 176, VS);
  const a = 16, b = 178, c = 18, d = 128;
  const { mid, floor, interiorMeta } = stampTwoStoryCore(g, {
    a, b, c, d,
    floor1M: 3.0,
    plate: 96,
    wallPaint: MATS.limePlaster,
    plinthPaint: MATS.riverStone,
    framePaint: MATS.warmOak,
    floorPaint: MATS.riverPaving,
    pavingPaint: MATS.riverPaving,
    shutterPaint: MATS.cedarTile,
    roofCover: MATS.cedarTile,
    roofRise: 38,
    roofHip: true,
    roofKick: 2,
    roofOver: 7,
    hearthStone: MATS.riverStone,
    chimneyTop: 146,
    bedSilk: MATS.strawBale,
    room0: '驿马隔栏与钉掌间',
    room1: '二层草料吊舱与马夫铺',
  });

  // Interior timber horse-stall dividers & hay mangers on 1F + stacked straw bales in 2F hayloft
  for (const sx of [b - 48, b - 26]) {
    g.box(sx, GRADE, c + 6, sx + 2, GRADE + 22, c + 36, MATS.warmOak);
    g.box(sx - 8, GRADE + 8, c + 6, sx, GRADE + 13, c + 12, MATS.strawBale);
  }
  for (let bi = 0; bi < 4; bi += 1) {
    g.box(mid - 4 + bi * 11, floor + 1, d - 26, mid + 5 + bi * 11, floor + 10, d - 14, MATS.strawBale);
  }

  // Prominent 2F hay-hoist gable dormer & projecting oak hoist beam over front facade
  g.box(mid - 14, 96, d - 12, mid + 14, 120, d + 4, MATS.warmOak);
  g.box(mid - 11, 98, d - 10, mid + 11, 116, d + 3, MATS.honeyPlank);
  for (let i = 0; i <= 16; i += 1) {
    const w = 16 - i;
    g.box(mid - w, 118 + Math.floor(i * 0.8), d - 14, mid + w, 120 + Math.floor(i * 0.8), d + 6, MATS.cedarTile);
  }
  g.box(mid - 1, 122, d - 6, mid + 1, 125, d + 18, MATS.warmOak);
  strand(g, [[mid, 122, d + 17], [mid, 96, d + 17]], MATS.darkIron, 0);
  g.ellipsoid(mid, 94, d + 17, 3, 3, 3, MATS.strawBale);

  // East farrier shoeing porch with oak feed/water trough, anvil & wheel leaning on wall
  g.box(b + 1, 0, c + 16, b + 28, GRADE - 1, d + 8, MATS.riverPaving);
  for (const pz of [c + 20, Math.floor((c + d) / 2), d + 4]) {
    g.box(b + 23, GRADE, pz, b + 26, 46, pz + 3, MATS.warmOak);
  }
  for (let j = 0; j <= 27; j += 1) {
    const ry = 56 - Math.floor(j / 3);
    g.box(b + 1 + j, ry, c + 14, b + 1 + j, ry + 2, d + 10, MATS.cedarTile);
  }
  // Water & oat trough + farrier anvil on oak stump
  g.box(b + 7, GRADE, c + 28, b + 18, GRADE + 8, c + 56, MATS.warmOak);
  g.box(b + 9, GRADE + 6, c + 30, b + 16, GRADE + 8, c + 42, MATS.patinaCopper);
  g.box(b + 9, GRADE + 6, c + 44, b + 16, GRADE + 8, c + 54, MATS.strawBale);
  lathe(g, b + 13, d - 14, [[GRADE, 4], [GRADE + 7, 4]], MATS.warmOak);
  g.box(b + 8, GRADE + 8, d - 17, b + 18, GRADE + 12, d - 11, MATS.darkIron);
  // Front hitching rail & bench
  g.box(a, 0, d + 1, mid - 20, GRADE - 1, d + 20, MATS.riverPaving);
  g.box(a + 6, GRADE, d + 15, a + 8, GRADE + 16, d + 17, MATS.warmOak);
  g.box(mid - 26, GRADE, d + 15, mid - 24, GRADE + 16, d + 17, MATS.warmOak);
  g.box(a + 5, GRADE + 14, d + 15, mid - 23, GRADE + 16, d + 17, MATS.honeyPlank);

  g.clearBox(mid - 13, GRADE, d - 6, mid + 13, GRADE + 38, d + 4);
  pruneToMainComponent(g, mid, 2, Math.floor((c + d) / 2));
  return shiftGroundedHandle(finish(id, g, ctx, { interiorMeta, groundOffsetY: 0 }));
}

/* ============================================================================
 * 3. Human Wheat Market Pavilion (`c6_homeland_human_wheat_market_pavilion`) - PAVILION
 * ========================================================================== */
function buildHumanWheatMarketPavilion(id, ctx) {
  const g = grid(156, 126, 132, VS);
  const x0 = 12, x1 = 143, z0 = 12, z1 = 118;
  const midX = Math.floor((x0 + x1) / 2);
  const midZ = Math.floor((z0 + z1) / 2);

  // Stepped river-stone market plinth (132 x 107 = 8.25m x 6.69m >= 5.0x4.0m)
  g.box(x0 - 4, 0, z0 - 4, x1 + 4, 2, z1 + 4, MATS.riverPaving);
  g.box(x0, 0, z0, x1, 5, z1, MATS.riverPaving);
  for (let x = x0 + 4; x <= x1 - 4; x += 12) {
    g.box(x, 5, z0 + 3, x + 8, 5, z1 - 3, MATS.honeyPlank);
  }

  // 6 heavy oak pavilion pillars + knee braces supporting double-tier hipped pagoda/market roof
  const pillarXs = [x0 + 6, midX, x1 - 9];
  const pillarZs = [z0 + 6, z1 - 9];
  for (const px of pillarXs) {
    for (const pz of pillarZs) {
      if (px === midX && pz === z1 - 9) continue; // wide open front market entrance!
      g.box(px - 2, 5, pz - 2, px + 3, 10, pz + 3, MATS.redBrick);
      g.box(px - 1, 10, pz - 1, px + 2, 62, pz + 2, MATS.warmOak);
      for (const s of [-1, 1]) {
        strand(g, [[px, 48, pz], [px + s * 9, 60, pz]], MATS.warmOak, 1);
        strand(g, [[px, 48, pz], [px, 60, pz + s * 9]], MATS.warmOak, 1);
      }
    }
  }
  // Ring eaves beam frame at y = 60..63
  g.box(x0 + 2, 60, z0 + 2, x1 - 2, 63, z0 + 6, MATS.warmOak);
  g.box(x0 + 2, 60, z1 - 6, x1 - 2, 63, z1 - 2, MATS.warmOak);
  g.box(x0 + 2, 60, z0 + 2, x0 + 6, 63, z1 - 2, MATS.warmOak);
  g.box(x1 - 6, 60, z0 + 2, x1 - 2, 63, z1 - 2, MATS.warmOak);

  // Red & cream striped cloth valence awning (`drape`) along front & sides
  drape(g, x1 - x0 - 8, 9, (u, v) => [
    x0 + 4 + u,
    60 - v,
    z1 - 2 + Math.round(v * 0.6),
  ], (x) => (Math.floor(x / 6) % 2 === 0 ? MATS.awningRed(x, 56, z1) : MATS.awningCream(x, 56, z1)));

  // Lower hipped eave skirt (y=63..82) + clerestory lantern louver + upper pyramidal peak + wheat-sheaf finial (y=118)
  for (let step = 0; step <= 20; step += 1) {
    const ins = Math.floor(step * 1.45);
    g.box(x0 - 6 + ins, 63 + step, z0 - 6 + ins, x1 + 6 - ins, 64 + step, z1 + 6 - ins, step % 5 === 0 ? MATS.warmOak : MATS.cedarTile);
  }
  g.box(midX - 24, 83, midZ - 18, midX + 24, 92, midZ + 18, MATS.warmOak);
  g.box(midX - 21, 85, midZ - 15, midX + 21, 90, midZ + 15, 0xffcf75, 'emissive_glass');
  for (let step = 0; step <= 22; step += 1) {
    const wx = Math.max(2, 30 - Math.floor(step * 1.3));
    const wz = Math.max(2, 24 - Math.floor(step * 1.05));
    g.box(midX - wx, 92 + step, midZ - wz, midX + wx, 93 + step, midZ + wz, MATS.goldenThatch);
  }
  lathe(g, midX, midZ, [[113, 4], [118, 2], [122, 3], [124, 1]], MATS.brassMetal);

  // Rear dry-grain timber storage cabin (z = z0+8 .. z0+34)
  g.box(x0 + 14, 6, z0 + 8, x1 - 14, 48, z0 + 32, MATS.birchBark);
  relief(g, x0 + 18, 12, z0 + 33, 24, 28, MATS.warmOak);
  relief(g, x1 - 42, 12, z0 + 33, 24, 28, MATS.warmOak);
  g.box(x0 + 12, 48, z0 + 6, x1 - 12, 50, z0 + 35, MATS.warmOak);

  // L-shaped oak market counter (east side, leaving west-center walk-in passage completely clear!)
  g.box(midX + 6, 6, z0 + 44, x1 - 12, 21, z0 + 58, MATS.warmOak);
  g.box(midX + 4, 21, z0 + 42, x1 - 10, 23, z0 + 60, MATS.honeyPlank);
  // Flour sacks, apple baskets, sweet-ale barrels & brass scale rack
  for (let i = 0; i < 3; i += 1) {
    const bx = midX + 12 + i * 14;
    lathe(g, bx, z0 + 51, [[24, 4], [28, 5], [31, 4]], MATS.strawBale);
    g.ellipsoid(bx, 31, z0 + 51, 3.5, 1.5, 3.5, i === 1 ? 0xc94934 : 0xe8dec3);
  }
  for (const bz of [z0 + 70, z0 + 84]) {
    lathe(g, x1 - 16, bz, [[6, 5], [13, 6], [20, 5]], MATS.warmOak);
    g.box(x1 - 22, 11, bz - 1, x1 - 10, 12, bz + 1, MATS.darkIron);
  }
  // Brass grain balance scale on counter corner
  g.box(midX + 8, 24, z0 + 46, midX + 9, 36, z0 + 47, MATS.brassMetal);
  g.box(midX + 3, 35, z0 + 46, midX + 14, 36, z0 + 47, MATS.brassMetal);
  lathe(g, midX + 20, z1 - 8, [[6, 2], [28, 1.5], [32, 3]], 0xffc85b, 'emissive_lamp');

  // Guaranteed unobstructed walk-in customer aisle (>= 1.25 x 1.25 x 2.25m)
  const deck = { x0: x0 + 2, x1: x1 - 2, z0: z0 + 2, z1: z1 - 2, y: 5 };
  const clearPassage = { x0: x0 + 18, x1: midX - 2, y0: 6, y1: 45, z0: z0 + 44, z1: z1 - 8 };
  g.clearBox(clearPassage.x0, clearPassage.y0, clearPassage.z0, clearPassage.x1, clearPassage.y1, clearPassage.z1);

  const civicStructureMeta = {
    archetype: 'plaza_pavilion_stall',
    purpose: '晨星麦香村集双层歇山木构粮菜交易凉亭与储粮柜台',
    deck,
    clearPassage,
    canopyY: 62,
    focalBox: { x0: midX - 24, x1: midX + 24, y0: 63, y1: 122, z0: midZ - 18, z1: midZ + 18 },
  };

  pruneToMainComponent(g, midX, 3, midZ);
  return shiftGroundedHandle(finish(id, g, ctx, { civicStructureMeta, groundOffsetY: 0 }));
}

/* ============================================================================
 * 4. Dwarf Greystone House (`c6_homeland_dwarf_greystone_house`) - HOUSE
 * ========================================================================== */
function buildDwarfGreystoneHouse(id, ctx) {
  const g = grid(182, 162, 178, VS);
  const a = 20, b = 156, c = 18, d = 134;
  const { mid, interiorMeta } = stampTwoStoryCore(g, {
    a, b, c, d,
    floor1M: 3.1875, // 51 cells -> floor = 54, treads = 17
    plate: 99,
    wallPaint: MATS.dwarfGranite,
    plinthPaint: MATS.dwarfDarkStone,
    framePaint: MATS.forgedCopper,
    floorPaint: MATS.dwarfPaving,
    pavingPaint: MATS.dwarfPaving,
    shutterPaint: MATS.darkIron,
    roofCover: MATS.dwarfSlate,
    roofRise: 40,
    roofHip: false,
    roofOver: 6,
    hearthStone: MATS.refractoryBrick,
    chimneyTop: 155,
    bedSilk: MATS.awningRed,
    glassHex: 0xffab4a,
    room0: '矮人灰岩炉膛与铁砧室',
    room1: '铜箍石拱矿工寝室',
  });

  // Heavy battered granite buttresses along +X, -X, and rear -Z walls
  for (const wz of [c + 12, Math.floor((c + d) / 2), d - 12]) {
    for (let step = 0; step < 5; step += 1) {
      const y0 = step * 16;
      const ext = 6 - step;
      g.box(a - ext, y0, wz - 3, a, y0 + 16, wz + 3, MATS.dwarfDarkStone);
      g.box(b, y0, wz - 3, b + ext, y0 + 16, wz + 3, MATS.dwarfDarkStone);
    }
  }

  // Signature Dwarven Crow-Step Stepped Gables on East (x=b) and West (x=a) walls + copper ridge crest!
  const midZ = Math.floor((c + d) / 2);
  for (let step = 0; step < 9; step += 1) {
    const halfSpan = Math.max(4, 56 - step * 6);
    const y0 = 99 + step * 5;
    const y1 = Math.min(146, y0 + 6);
    for (const gx of [a - 2, b - 1]) {
      g.box(gx, y0, midZ - halfSpan, gx + 3, y1, midZ - halfSpan + 6, MATS.dwarfDarkStone);
      g.box(gx, y0, midZ + halfSpan - 6, gx + 3, y1, midZ + halfSpan, MATS.dwarfDarkStone);
      g.box(gx, y1, midZ - halfSpan, gx + 3, y1 + 1, midZ - halfSpan + 6, MATS.forgedCopper);
      g.box(gx, y1, midZ + halfSpan - 6, gx + 3, y1 + 1, midZ + halfSpan, MATS.forgedCopper);
    }
  }
  g.box(a - 5, 139, midZ - 2, b + 5, 143, midZ + 2, MATS.forgedCopper);

  // Indoor dwarven smithing anvil & tool rack on 1F + front stone apron with ore-pick crate & coke bins
  g.box(mid + 24, GRADE + 1, d - 28, mid + 32, GRADE + 7, d - 22, MATS.charredOak);
  g.box(mid + 22, GRADE + 8, d - 29, mid + 34, GRADE + 12, d - 21, MATS.darkIron);

  g.box(a - 4, 0, d + 1, b + 4, GRADE - 1, d + 22, MATS.dwarfPaving);
  // Coke barrels & ironbound ore-pick crate flanking the front steps
  g.box(a + 8, GRADE, d + 6, a + 26, GRADE + 11, d + 18, MATS.charredOak);
  g.box(a + 7, GRADE + 3, d + 5, a + 27, GRADE + 4, d + 19, MATS.darkIron);
  g.box(a + 10, GRADE + 12, d + 8, a + 24, GRADE + 14, d + 16, MATS.forgedCopper);
  for (const bx of [b - 24, b - 11]) {
    lathe(g, bx, d + 12, [[GRADE, 5], [GRADE + 12, 5.5], [GRADE + 15, 5]], MATS.charredOak);
    g.ellipsoid(bx, GRADE + 15, d + 12, 4, 2, 4, 0xff621f, 'emissive_coal');
  }

  g.clearBox(mid - 13, GRADE, d - 6, mid + 13, GRADE + 38, d + 4);
  pruneToMainComponent(g, mid, 2, midZ);
  return shiftGroundedHandle(finish(id, g, ctx, { interiorMeta, groundOffsetY: 0 }));
}

/* ============================================================================
 * 5. Dwarf Copper-Furnace Smithy (`c6_homeland_dwarf_copperfurnace_smithy`) - PAVILION
 * ========================================================================== */
function buildDwarfCopperfurnaceSmithy(id, ctx) {
  const g = grid(176, 158, 138, VS);
  const x0 = 12, x1 = 162, z0 = 12, z1 = 124;
  const midX = Math.floor((x0 + x1) / 2);
  const midZ = Math.floor((z0 + z1) / 2);

  // Heavy granite & dark basalt forging terrace (151 x 113 = 9.44m x 7.06m)
  g.box(x0 - 3, 0, z0 - 3, x1 + 3, 5, z1 + 3, MATS.dwarfPaving);
  g.box(x0 + 2, 5, z0 + 2, x1 - 2, 5, z1 - 2, MATS.dwarfPaving);

  // Massive Copper-Hearth Blast Furnace & towering 9.5m refractory chimney on West-Rear (`x0+10..x0+48`)
  g.box(x0 + 8, 6, z0 + 8, x0 + 48, 56, z0 + 46, MATS.refractoryBrick);
  for (const hy of [14, 28, 42, 54]) {
    g.box(x0 + 6, hy, z0 + 6, x0 + 50, hy + 2, z0 + 48, MATS.forgedCopper);
  }
  // Glowing arched furnace mouth facing +Z/+X forging floor
  g.clearBox(x0 + 18, 10, z0 + 36, x0 + 38, 28, z0 + 49);
  g.box(x0 + 18, 8, z0 + 32, x0 + 38, 12, z0 + 44, 0xff6218, 'emissive_coal');
  g.ellipsoid(x0 + 28, 14, z0 + 38, 8, 4, 5, 0xffc23d, 'emissive_coal');
  // Towering chimney stack rising through canopy up to y = 153
  g.box(x0 + 16, 56, z0 + 14, x0 + 40, 150, z0 + 38, MATS.refractoryBrick);
  for (const cy of [74, 96, 118, 140, 150]) {
    g.box(x0 + 14, cy, z0 + 12, x0 + 42, cy + 3, z0 + 40, MATS.forgedCopper);
  }
  g.box(x0 + 22, 151, z0 + 20, x0 + 34, 154, z0 + 32, 0xff7024, 'emissive_coal');

  // Mechanical twin leather-and-copper bellows beside furnace
  g.box(x0 + 52, 6, z0 + 14, x0 + 74, 24, z0 + 34, MATS.charredOak);
  g.box(x0 + 50, 14, z0 + 21, x0 + 54, 17, z0 + 26, MATS.forgedCopper);
  g.box(x0 + 54, 24, z0 + 16, x0 + 72, 28, z0 + 32, MATS.awningRed);

  // Heavy granite corner piers & riveted-copper timber-truss gable canopy over forging bay
  for (const [px, pz] of [
    [x0 + 6, z1 - 10],
    [midX + 8, z0 + 8],
    [x1 - 10, z0 + 8],
    [x1 - 10, Math.floor((z0 + z1) / 2)],
    [x1 - 10, z1 - 10],
  ]) {
    g.box(px - 3, 6, pz - 3, px + 4, 62, pz + 4, MATS.dwarfGranite);
    g.box(px - 4, 28, pz - 4, px + 5, 30, pz + 5, MATS.darkIron);
    g.box(px - 4, 58, pz - 4, px + 5, 62, pz + 5, MATS.forgedCopper);
  }
  g.box(x0 + 4, 62, z0 + 4, x1 - 4, 65, z0 + 9, MATS.charredOak);
  g.box(x0 + 4, 62, z1 - 9, x1 - 4, 65, z1 - 4, MATS.charredOak);
  g.box(x0 + 4, 62, z0 + 4, x0 + 9, 65, z1 - 4, MATS.charredOak);
  g.box(x1 - 9, 62, z0 + 4, x1 - 4, 65, z1 - 4, MATS.charredOak);

  // Pitched dwarf-slate & copper-rib roof canopy (y = 65..106)
  for (let z = z0 - 4; z <= z1 + 4; z += 1) {
    const dist = Math.abs(z - midZ);
    const ry = 66 + Math.max(0, Math.round((58 - dist) * 0.65));
    const mat = Math.abs(z - midZ) <= 2 || z % 16 === 0 ? MATS.forgedCopper : MATS.dwarfSlate;
    g.box(x0 - 2, ry - 2, z, x1 + 2, ry, z, mat);
  }

  // Twin forged-iron anvils, stone water-quench trough & weapon/pickaxe rack on East side
  for (const az of [z0 + 50, z0 + 80]) {
    lathe(g, x1 - 30, az, [[6, 5], [14, 5]], MATS.charredOak);
    g.box(x1 - 37, 15, az - 3, x1 - 23, 20, az + 3, MATS.darkIron);
    g.box(x1 - 40, 17, az - 1, x1 - 37, 19, az + 1, MATS.brassMetal);
  }
  // Stone quench trough
  g.box(x1 - 24, 6, z0 + 22, x1 - 14, 17, z0 + 44, MATS.dwarfDarkStone);
  g.box(x1 - 22, 14, z0 + 24, x1 - 16, 16, z0 + 42, MATS.patinaCopper);
  // Hanging forged tools & brazier lamp
  g.box(midX + 12, 46, z0 + 10, x1 - 16, 48, z0 + 12, MATS.darkIron);
  for (let tx = midX + 16; tx <= x1 - 20; tx += 8) {
    g.box(tx, 30, z0 + 11, tx + 2, 46, z0 + 11, tx % 16 === 0 ? MATS.forgedCopper : MATS.brassMetal);
  }
  lathe(g, midX + 6, z1 - 10, [[6, 3], [24, 2], [28, 4]], 0xffa845, 'emissive_lamp');

  const deck = { x0: x0 + 2, x1: x1 - 2, z0: z0 + 2, z1: z1 - 2, y: 5 };
  const clearPassage = { x0: x0 + 56, x1: midX + 12, y0: 6, y1: 46, z0: z0 + 52, z1: z1 - 12 };
  g.clearBox(clearPassage.x0, clearPassage.y0, clearPassage.z0, clearPassage.x1, clearPassage.y1, clearPassage.z1);

  const civicStructureMeta = {
    archetype: 'plaza_pavilion_stall',
    purpose: '铜砧矮人高炉烟囱、双风箱与淬火铁砧半开敞锻造工坊',
    deck,
    clearPassage,
    canopyY: 64,
    focalBox: { x0: x0 + 14, x1: x0 + 42, y0: 6, y1: 153, z0: z0 + 12, z1: z0 + 40 },
  };

  pruneToMainComponent(g, midX, 3, midZ);
  return shiftGroundedHandle(finish(id, g, ctx, { civicStructureMeta, groundOffsetY: 0 }));
}

/* ============================================================================
 * 6. Dwarf Ore Market Stall (`c6_homeland_dwarf_ore_market_stall`) - PAVILION
 * ========================================================================== */
function buildDwarfOreMarketStall(id, ctx) {
  const g = grid(142, 110, 114, VS);
  const x0 = 10, x1 = 131, z0 = 10, z1 = 103;
  const midX = Math.floor((x0 + x1) / 2);
  const midZ = Math.floor((z0 + z1) / 2);

  // Granite flagstone assay platform (122 x 94 = 7.63m x 5.88m)
  g.box(x0 - 2, 0, z0 - 2, x1 + 2, 5, z1 + 2, MATS.dwarfPaving);
  g.box(x0 + 2, 5, z0 + 2, x1 - 2, 5, z1 - 2, MATS.dwarfPaving);

  // Rear iron-bound strongbox ore vault (z = z0+6..z0+30)
  g.box(x0 + 10, 6, z0 + 6, x1 - 10, 52, z0 + 30, MATS.dwarfGranite);
  for (const iy of [12, 28, 44]) {
    g.box(x0 + 9, iy, z0 + 5, x1 - 9, iy + 2, z0 + 31, MATS.darkIron);
  }
  // Vault iron door & brass padlock wheel
  g.box(midX - 10, 8, z0 + 30, midX + 10, 40, z0 + 32, MATS.darkIron);
  lathe(g, midX, z0 + 33, [[22, 4], [24, 4]], MATS.brassMetal);

  // 4 stocky granite & copper-banded pillars supporting vaulted patinated-copper canopy + crest lantern spire
  for (const [px, pz] of [
    [x0 + 6, z0 + 6],
    [x1 - 9, z0 + 6],
    [x0 + 6, z1 - 9],
    [x1 - 9, z1 - 9],
  ]) {
    g.box(px - 2, 6, pz - 2, px + 3, 68, pz + 3, MATS.dwarfDarkStone);
    g.box(px - 3, 26, pz - 3, px + 4, 28, pz + 4, MATS.forgedCopper);
    g.box(px - 3, 55, pz - 3, px + 4, 58, pz + 4, MATS.forgedCopper);
  }
  g.box(x0 + 4, 58, z0 + 4, x1 - 4, 68, z0 + 8, MATS.charredOak);
  g.box(x0 + 4, 58, z1 - 8, x1 - 4, 68, z1 - 4, MATS.charredOak);
  g.box(x0 + 4, 58, z0 + 4, x0 + 8, 68, z1 - 4, MATS.charredOak);
  g.box(x1 - 8, 58, z0 + 4, x1 - 4, 68, z1 - 4, MATS.charredOak);

  // Curved barrel-vaulted patinated-copper & bronze-ribbed roof + central assay guild cupola (up to y = 104)
  for (let x = x0 - 4; x <= x1 + 4; x += 1) {
    const u = Math.abs(x - midX) / 66;
    const ry = 60 + Math.round(24 * Math.max(0, 1 - u * u));
    const isRib = Math.abs(x - midX) <= 2 || x % 14 === 0;
    g.box(x, ry - 2, z0 - 4, x, ry, z1 + 4, isRib ? MATS.forgedCopper : MATS.patinaCopper);
  }
  g.box(midX - 12, 82, midZ - 10, midX + 12, 94, midZ + 10, MATS.forgedCopper);
  g.box(midX - 8, 85, midZ - 7, midX + 8, 91, midZ + 7, 0xffb84d, 'emissive_glass');
  for (let s = 0; s < 10; s += 1) {
    const r = Math.max(1, 13 - s);
    g.box(midX - r, 94 + s, midZ - r, midX + r, 95 + s, midZ + r, MATS.patinaCopper);
  }
  g.box(midX - 1, 104, midZ - 1, midX + 1, 108, midZ + 1, MATS.brassMetal);

  // Heavy oak & iron ore-assay counter on West half (`x0+10..midX-6`), leaving East walk-in bay clear!
  g.box(x0 + 10, 6, z0 + 44, midX - 6, 21, z0 + 84, MATS.charredOak);
  g.box(x0 + 8, 21, z0 + 42, midX - 4, 23, z0 + 86, MATS.honeyPlank);
  // Partitioned mineral bins: copper ore, amethyst crystal cluster, golden pyrite & brass assay scale
  for (let k = 0; k < 3; k += 1) {
    const bz = z0 + 48 + k * 12;
    g.box(x0 + 12, 24, bz, midX - 10, 27, bz + 9, MATS.dwarfDarkStone);
    const crystalCol = k === 0 ? MATS.forgedCopper : k === 1 ? MATS.wisteriaSilk : MATS.brassMetal;
    g.ellipsoid(x0 + 20, 28, bz + 4, 5, 3, 3, crystalCol);
  }
  g.box(midX - 12, 24, z0 + 45, midX - 11, 36, z0 + 46, MATS.brassMetal);
  g.box(midX - 17, 35, z0 + 45, midX - 6, 36, z0 + 46, MATS.brassMetal);

  const deck = { x0: x0 + 2, x1: x1 - 2, z0: z0 + 2, z1: z1 - 2, y: 5 };
  const clearPassage = { x0: midX + 2, x1: x1 - 12, y0: 6, y1: 45, z0: z0 + 42, z1: z1 - 12 };
  g.clearBox(clearPassage.x0, clearPassage.y0, clearPassage.z0, clearPassage.x1, clearPassage.y1, clearPassage.z1);

  const civicStructureMeta = {
    archetype: 'plaza_pavilion_stall',
    purpose: '铜砧山麓花岗岩柱铜拱矿石成色鉴定与原矿交易市摊',
    deck,
    clearPassage,
    canopyY: 58,
    focalBox: { x0: midX - 12, x1: midX + 12, y0: 58, y1: 108, z0: midZ - 10, z1: midZ + 10 },
  };

  pruneToMainComponent(g, midX, 3, midZ);
  return shiftGroundedHandle(finish(id, g, ctx, { civicStructureMeta, groundOffsetY: 0 }));
}

/* ============================================================================
 * 7. Elf Emerald-Bough Cottage (`c6_homeland_elf_bough_cottage`) - HOUSE
 * ========================================================================== */
function buildElfBoughCottage(id, ctx) {
  const g = grid(224, 190, 178, VS);
  const a = 24, b = 158, c = 22, d = 132;
  const { mid, floor, interiorMeta } = stampTwoStoryCore(g, {
    a, b, c, d,
    floor1M: 3.1875,
    plate: 100,
    wallPaint: MATS.elfPlaster,
    plinthPaint: MATS.elfLimestone,
    framePaint: MATS.heartwood,
    floorPaint: MATS.paleBough,
    pavingPaint: MATS.elfPaving,
    shutterPaint: MATS.emeraldLeafTile,
    roofCover: MATS.emeraldLeafTile,
    roofRise: 44,
    roofHip: true,
    roofKick: 10,
    roofOver: 8,
    hearthStone: MATS.elfLimestone,
    chimneyTop: 158,
    bedSilk: MATS.celadonSilk,
    glassHex: 0xffe484,
    room0: '翠枝草本茶厅',
    room1: '林冠风铃卧阁',
  });

  // Living ancient root buttresses curving gracefully out from the 4 corners onto the mossy plinth
  for (const [cx, sx] of [[a, -1], [b, 1]]) {
    for (const [cz, sz] of [[c, -1], [d, 1]]) {
      strand(g, [
        [cx + sx * 12, 1, cz + sz * 12],
        [cx + sx * 6, 18, cz + sz * 6],
        [cx + sx * 2, 46, cz + sz * 2],
        [cx, 88, cz],
      ], MATS.heartwood, 2);
    }
  }

  // Attached East Octagonal Living-Bough Spire & Canopy Study (`x = b+1 .. b+46`, connected via interior archway)
  const tx = b + 24;
  const tz = Math.floor((c + d) / 2);
  for (let i = -24; i <= 24; i += 1) {
    for (let j = -24; j <= 24; j += 1) {
      const r = Math.max(Math.abs(i), Math.abs(j), Math.abs(i) + Math.abs(j) - 14);
      if (r > 24) continue;
      g.box(tx + i, 0, tz + j, tx + i, GRADE - 1, tz + j, MATS.elfPaving);
      g.box(tx + i, floor - 2, tz + j, tx + i, floor, tz + j, MATS.paleBough);
      if (r >= 20) {
        g.box(tx + i, GRADE, tz + j, tx + i, 126, tz + j, r === 24 && (i === 0 || j === 0) ? MATS.heartwood : MATS.elfPlaster);
      }
    }
  }
  // Connect main east wall (`b-4..b+4`) into spire on 1F & 2F (below `plate - 10` so roof seams stay 100% solid!)
  g.clearBox(b - 5, GRADE, tz - 8, b + 5, GRADE + 34, tz + 8);
  g.clearBox(b - 5, floor + 1, tz - 8, b + 5, floor + 34, tz + 8);
  windowBayZ(g, tx, floor + 16, tz + 24, MATS.heartwood, MATS.emeraldLeafTile, 1, 0xffe484);

  // Soaring upturned sylvan spire roof (`y = 126..182`) with golden leaf finial
  for (let i = -30; i <= 30; i += 1) {
    for (let j = -30; j <= 30; j += 1) {
      const r = Math.max(Math.abs(i), Math.abs(j), Math.abs(i) + Math.abs(j) - 18);
      if (r > 30) continue;
      const t = r / 30;
      const ry = 126 + Math.round(46 * (1 - t) + 8 * Math.pow(t, 4));
      g.box(tx + i, r >= 20 && r <= 24 ? 124 : ry - 3, tz + j, tx + i, ry, tz + j, MATS.emeraldLeafTile);
    }
  }
  lathe(g, tx, tz, [[172, 3], [178, 1.5], [184, 2.5], [187, 0.5]], MATS.brassMetal);

  // Flower planters & hanging herb bundles / wind chimes under front eaves
  for (const wx of [a + 26, b - 26]) {
    g.box(wx - 9, GRADE + 10, d + 1, wx + 9, GRADE + 13, d + 5, MATS.heartwood);
    for (let k = -7; k <= 7; k += 3) {
      g.ellipsoid(wx + k, GRADE + 15, d + 3, 2, 2, 2, k % 2 === 0 ? MATS.wisteriaSilk : MATS.mossTile);
    }
  }

  g.clearBox(mid - 13, GRADE, d - 6, mid + 13, GRADE + 38, d + 4);
  pruneToMainComponent(g, mid, 2, tz);
  return shiftGroundedHandle(finish(id, g, ctx, { interiorMeta, groundOffsetY: 0 }));
}

/* ============================================================================
 * 8. Elf Root Tea Waystation (`c6_homeland_elf_root_teapost`) - HOUSE
 * ========================================================================== */
function buildElfRootTeapost(id, ctx) {
  const g = grid(200, 176, 186, VS);
  const a = 24, b = 172, c = 20, d = 134;
  const { mid, floor, interiorMeta } = stampTwoStoryCore(g, {
    a, b, c, d,
    floor1M: 3.375, // 54 cells -> floor = 57, treads = 18
    plate: 103,
    wallPaint: MATS.elfPlaster,
    plinthPaint: MATS.elfLimestone,
    framePaint: MATS.heartwood,
    floorPaint: MATS.paleBough,
    pavingPaint: MATS.elfPaving,
    shutterPaint: MATS.celadonSilk,
    roofCover: MATS.mossTile,
    roofRise: 42,
    roofHip: true,
    roofKick: 9,
    roofOver: 8,
    hearthStone: MATS.elfLimestone,
    chimneyTop: 162,
    bedSilk: MATS.wisteriaSilk,
    glassHex: 0xffe082,
    room0: '泉水松芽煮茶堂',
    room1: '紫藤挑廊歇脚阁',
  });

  // Wraparound cantilevered 2F wisteria tea gallery along front (+Z) & west (-X) supported by arched root knees!
  g.box(a - 14, floor - 2, d + 1, b + 6, floor, d + 18, MATS.paleBough);
  g.box(a - 14, floor - 2, c - 4, a - 1, floor, d + 18, MATS.paleBough);
  // Ground stone terrace under veranda posts so root arches ground solidly
  g.box(a - 15, 0, c - 4, a, GRADE - 1, d + 19, MATS.elfPaving);
  g.box(a - 15, 0, d + 1, b + 7, GRADE - 1, d + 19, MATS.elfPaving);

  for (const px of [a - 12, a + 10, mid - 24, mid + 24, b + 3]) {
    g.box(px, GRADE, d + 15, px + 2, floor, d + 17, MATS.heartwood);
    strand(g, [[px + 1, GRADE + 26, d + 16], [px + 1, floor - 2, d + 2]], MATS.heartwood, 1);
  }
  for (const pz of [c + 6, Math.floor((c + d) / 2), d - 10]) {
    g.box(a - 13, GRADE, pz, a - 11, floor, pz + 2, MATS.heartwood);
    strand(g, [[a - 12, GRADE + 26, pz + 1], [a - 1, floor - 2, pz + 1]], MATS.heartwood, 1);
  }

  // Balustrade & cascading purple wisteria flowerboxes along 2F veranda
  g.box(a - 14, floor + 13, d + 17, b + 6, floor + 15, d + 18, MATS.heartwood);
  g.box(a - 14, floor + 13, c - 4, a - 13, floor + 15, d + 18, MATS.heartwood);
  for (let x = a - 12; x <= b + 4; x += 6) {
    g.box(x, floor + 1, d + 17, x + 1, floor + 13, d + 18, MATS.paleBough);
    if (x % 12 === 0 && Math.abs(x - mid) > 18) {
      g.box(x - 2, floor + 10, d + 18, x + 4, floor + 13, d + 21, MATS.heartwood);
      strand(g, [[x + 1, floor + 13, d + 21], [x + 1, floor - 8 - (x % 7), d + 21]], MATS.wisteriaSilk, 1);
    }
  }
  for (let z = c; z <= d + 14; z += 7) {
    g.box(a - 14, floor + 1, z, a - 13, floor + 13, z + 1, MATS.paleBough);
  }

  // 1F copper spring-tea kettle stove & traveler tea benches on front-east veranda
  lathe(g, b - 12, d + 10, [[GRADE, 5], [GRADE + 7, 5], [GRADE + 12, 3.5], [GRADE + 15, 2]], MATS.forgedCopper);
  g.box(b - 28, GRADE, d + 8, b - 18, GRADE + 6, d + 13, MATS.paleBough);

  // Crown ridge tea-lantern belvedere atop the hipped moss-tile roof (`y = 144..170`)
  const midZ = Math.floor((c + d) / 2);
  g.box(mid - 14, 140, midZ - 10, mid + 14, 154, midZ + 10, MATS.heartwood);
  g.box(mid - 10, 143, midZ - 7, mid + 10, 151, midZ + 7, 0xffe48c, 'emissive_glass');
  for (let s = 0; s <= 14; s += 1) {
    const rx = Math.max(2, 18 - s);
    const rz = Math.max(2, 14 - Math.floor(s * 0.85));
    g.box(mid - rx, 154 + s, midZ - rz, mid + rx, 155 + s, midZ + rz, MATS.emeraldLeafTile);
  }

  g.clearBox(mid - 13, GRADE, d - 6, mid + 13, GRADE + 38, d + 19);
  pruneToMainComponent(g, mid, 2, midZ);
  return shiftGroundedHandle(finish(id, g, ctx, { interiorMeta, groundOffsetY: 0 }));
}

/* ============================================================================
 * 9. Elf Vine Herb Stall (`c6_homeland_elf_vine_herb_stall`) - PAVILION
 * ========================================================================== */
function buildElfVineHerbStall(id, ctx) {
  const g = grid(156, 118, 122, VS);
  const x0 = 12, x1 = 143, z0 = 12, z1 = 109;
  const midX = Math.floor((x0 + x1) / 2);
  const midZ = Math.floor((z0 + z1) / 2);

  // Limestone & mossy timber botanical deck (132 x 98 = 8.25m x 6.13m)
  g.box(x0 - 2, 0, z0 - 2, x1 + 2, 5, z1 + 2, MATS.elfPaving);
  for (let z = z0 + 3; z <= z1 - 3; z += 10) {
    g.box(x0 + 3, 5, z, x1 - 3, 5, z + 6, MATS.paleBough);
  }

  // Living bent-bough gothic/catenary arches curving up from 6 root pedestals to weave an arched pergola canopy!
  for (const px of [x0 + 8, midX, x1 - 8]) {
    if (px !== midX) {
      strand(g, [
        [px, 6, z0 + 6],
        [px, 46, z0 + 8],
        [px, 76, midZ - 14],
        [px, 92, midZ],
        [px, 76, midZ + 14],
        [px, 46, z1 - 8],
        [px, 6, z1 - 6],
      ], MATS.heartwood, 2);
    } else {
      // Center arch springs from rear apothecary wall to high crown beam without blocking front walk-in!
      strand(g, [
        [midX, 6, z0 + 6],
        [midX, 58, z0 + 10],
        [midX, 98, midZ],
        [midX + 32, 72, z1 - 10],
      ], MATS.heartwood, 2);
      strand(g, [
        [midX, 98, midZ],
        [midX - 32, 72, z1 - 10],
      ], MATS.heartwood, 2);
    }
  }

  // Layered leaf-tile & flowering wisteria vine canopy shell (`y = 62..108`) + carved blossom spire (`y = 114`)
  for (let z = z0 - 3; z <= z1 + 3; z += 1) {
    const v = Math.abs(z - midZ) / 52;
    const baseH = 62 + Math.round(30 * Math.max(0, 1 - v * v));
    g.box(x0 - 3, baseH - 2, z, x1 + 3, baseH, z, z % 7 === 0 ? MATS.heartwood : MATS.emeraldLeafTile);
    if (z % 9 === 0) {
      for (let x = x0 + 4; x <= x1 - 4; x += 14) {
        g.ellipsoid(x, baseH + 2, z, 3, 2, 3, (x + z) % 4 === 0 ? MATS.wisteriaSilk : MATS.mossTile);
      }
    }
  }
  // Trailing floral vines hanging at the four corners (well above/outside clear passage)
  for (const vx of [x0 + 4, x1 - 4]) {
    for (let vz = z0 + 10; vz <= z1 - 10; vz += 16) {
      strand(g, [[vx, 62, vz], [vx, 46 - (vz % 7), vz]], MATS.wisteriaSilk, 1);
    }
  }
  lathe(g, midX, midZ, [[93, 6], [102, 3], [109, 4], [114, 1]], MATS.paleBough);
  g.ellipsoid(midX, 108, midZ, 3, 3, 3, 0x9ef0a0, 'emissive_lamp');

  // Ventilated rear lattice herb-drying screen & honey/salve apothecary shelves (`z = z0+8..z0+24`)
  g.box(x0 + 12, 6, z0 + 8, x1 - 12, 54, z0 + 14, MATS.heartwood);
  for (const sy of [16, 28, 40]) {
    g.box(x0 + 14, sy, z0 + 14, x1 - 14, sy + 2, z0 + 22, MATS.paleBough);
    for (let jx = x0 + 18; jx <= x1 - 18; jx += 10) {
      lathe(g, jx, z0 + 18, [[sy + 3, 2], [sy + 7, 2.5], [sy + 9, 1.5]], jx % 20 === 0 ? MATS.strawBale : MATS.celadonSilk);
    }
  }

  // Curved herbalist counter on East side (`midX+6 .. x1-12`) leaving West walk-in garden aisle unobstructed
  g.box(midX + 6, 6, z0 + 42, x1 - 12, 20, z0 + 78, MATS.heartwood);
  g.box(midX + 4, 20, z0 + 40, x1 - 10, 22, z0 + 80, MATS.paleBough);
  for (let k = 0; k < 3; k += 1) {
    const bz = z0 + 46 + k * 11;
    lathe(g, midX + 16, bz, [[23, 2.5], [27, 3], [30, 1.5]], k === 1 ? 0x8ef29b : MATS.strawBale, k === 1 ? 'emissive_lamp' : 1);
    g.box(x1 - 22, 23, bz, x1 - 15, 26, bz + 6, MATS.mossTile);
  }

  const deck = { x0: x0 + 2, x1: x1 - 2, z0: z0 + 2, z1: z1 - 2, y: 5 };
  const clearPassage = { x0: x0 + 16, x1: midX - 2, y0: 6, y1: 45, z0: z0 + 38, z1: z1 - 10 };
  g.clearBox(clearPassage.x0, clearPassage.y0, clearPassage.z0, clearPassage.x1, clearPassage.y1, clearPassage.z1);

  const civicStructureMeta = {
    archetype: 'plaza_pavilion_stall',
    purpose: '翠枝林间盘根花藤拱架、蜂蜜陶罐与草药晾晒敞亭',
    deck,
    clearPassage,
    canopyY: 60,
    focalBox: { x0: midX - 10, x1: midX + 10, y0: 60, y1: 114, z0: midZ - 10, z1: midZ + 10 },
  };

  pruneToMainComponent(g, midX, 3, midZ);
  return shiftGroundedHandle(finish(id, g, ctx, { civicStructureMeta, groundOffsetY: 0 }));
}

/* ============================================================================
 * 10. Orc Hide Yurt Lodge (`c6_homeland_orc_hide_yurt_lodge`) - HOUSE
 * ========================================================================== */
function buildOrcHideYurtLodge(id, ctx) {
  const g = grid(206, 170, 188, VS);
  const a = 20, b = 174, c = 18, d = 142;
  const { mid, interiorMeta } = stampTwoStoryCore(g, {
    a, b, c, d,
    floor1M: 3.0,
    plate: 96,
    wallPaint: MATS.tannedFelt,
    plinthPaint: MATS.steppeStone,
    framePaint: MATS.pineTimber,
    floorPaint: MATS.pineTimber,
    pavingPaint: MATS.steppePaving,
    shutterPaint: MATS.ochreHide,
    roofCover: MATS.darkPelt,
    roofRise: 40,
    roofHip: true,
    roofKick: 0,
    roofOver: 6,
    hearthStone: MATS.steppeStone,
    chimneyTop: 150,
    bedSilk: MATS.ochreHide,
    glassHex: 0xffaa4c,
    room0: '荒原火塘与猎具堂',
    room1: '巨肋皮毡猎手阁',
  });

  // Colossal Mammoth-Rib Bone Arches embracing the greased-felt lodge & crowning over the domed roof!
  const midZ = Math.floor((c + d) / 2);
  for (const rz of [c + 18, midZ, d - 18]) {
    strand(g, [
      [a - 10, 1, rz],
      [a - 4, 48, rz],
      [a + 6, 98, rz],
      [mid - 16, 140, rz],
      [mid, 152, rz],
      [mid + 16, 140, rz],
      [b - 6, 98, rz],
      [b + 4, 48, rz],
      [b + 10, 1, rz],
    ], MATS.mammothBone, 2);
  }
  for (const rx of [a + 28, b - 28]) {
    strand(g, [
      [rx, 1, c - 8],
      [rx, 50, c - 3],
      [rx, 100, c + 8],
      [rx, 146, midZ],
      [rx, 100, d - 8],
      [rx, 50, d + 3],
      [rx, 1, d + 8],
    ], MATS.mammothBone, 2);
  }
  // Ground stone footings under exterior mammoth-rib bases
  g.box(a - 12, 0, c - 10, b + 12, GRADE - 1, d + 24, MATS.steppePaving);

  // Steppe yurt smoke-ring oculus crown (`tunduk`) & red-ochre hide banners at apex (`y = 136..164`)
  for (let i = -18; i <= 18; i += 1) {
    for (let j = -18; j <= 18; j += 1) {
      const r = Math.hypot(i, j);
      if (r <= 18 && r >= 12) {
        g.box(mid + i, 136, midZ + j, mid + i, 154, midZ + j, MATS.pineTimber);
      }
      if (r < 12) {
        g.box(mid + i, 136, midZ + j, mid + i, 146, midZ + j, MATS.ochreHide);
      }
    }
  }
  // Twin crossed mammoth tusks / horns over the front portal + outdoor jerky-drying timber rack
  strand(g, [[mid - 16, GRADE + 43, d + 4], [mid - 26, GRADE + 54, d + 12]], MATS.mammothBone, 2);
  strand(g, [[mid + 16, GRADE + 43, d + 4], [mid + 26, GRADE + 54, d + 12]], MATS.mammothBone, 2);

  // Outdoor jerky-drying rack & arrow-bundle barrels on front-west steppe yard
  g.box(a + 4, GRADE, d + 14, a + 6, GRADE + 28, d + 16, MATS.pineTimber);
  g.box(mid - 24, GRADE, d + 14, mid - 22, GRADE + 28, d + 16, MATS.pineTimber);
  g.box(a + 3, GRADE + 26, d + 14, mid - 21, GRADE + 28, d + 16, MATS.pineTimber);
  for (let jx = a + 9; jx <= mid - 27; jx += 5) {
    g.box(jx, GRADE + 13, d + 15, jx + 2, GRADE + 25, d + 15, MATS.smokedMeat);
  }
  lathe(g, b - 10, d + 14, [[GRADE, 4], [GRADE + 12, 4]], MATS.pineTimber);
  for (const ax of [b - 11, b - 9]) {
    g.box(ax, GRADE + 12, d + 13, ax, GRADE + 22, d + 15, MATS.strawBale);
  }

  g.clearBox(mid - 13, GRADE, d - 6, mid + 13, GRADE + 38, d + 20);
  pruneToMainComponent(g, mid, 2, midZ);
  return shiftGroundedHandle(finish(id, g, ctx, { interiorMeta, groundOffsetY: 0 }));
}

/* ============================================================================
 * 11. Orc Rib Butcher Shed (`c6_homeland_orc_rib_butcher_shed`) - PAVILION
 * ========================================================================== */
function buildOrcRibButcherShed(id, ctx) {
  const g = grid(164, 134, 126, VS);
  const x0 = 12, x1 = 151, z0 = 12, z1 = 113;
  const midX = Math.floor((x0 + x1) / 2);
  const midZ = Math.floor((z0 + z1) / 2);

  // Cobbled steppe stone butcher deck (140 x 102 = 8.75m x 6.38m)
  g.box(x0 - 3, 0, z0 - 3, x1 + 3, 5, z1 + 3, MATS.steppePaving);
  g.box(x0 + 2, 5, z0 + 2, x1 - 2, 5, z1 - 2, MATS.pineTimber);

  // 4 Colossal Giant-Beast Rib Trusses arching over the butcher hall (`y` up to `128`)!
  for (const rx of [x0 + 10, x0 + 52, x0 + 94, x1 - 10]) {
    strand(g, [
      [rx, 6, z0 + 4],
      [rx, 52, z0 + 6],
      [rx, 96, midZ - 16],
      [rx, 118, midZ],
      [rx, 126, midZ - 4],
    ], MATS.mammothBone, 2);
    strand(g, [
      [rx, 6, z1 - 4],
      [rx, 52, z1 - 6],
      [rx, 96, midZ + 16],
      [rx, 118, midZ],
      [rx, 126, midZ + 4],
    ], MATS.mammothBone, 2);
  }
  // Heavy hardwood ridge spine & dark tanned-hide / timber-slat canopy (`y = 60..112`)
  g.box(x0 - 4, 114, midZ - 2, x1 + 4, 118, midZ + 2, MATS.pineTimber);
  for (let z = z0 + 2; z <= z1 - 2; z += 1) {
    const dist = Math.abs(z - midZ);
    if (dist > 46) continue;
    const ry = 60 + Math.round(52 * (1 - Math.pow(dist / 47, 1.4)));
    const mat = z % 11 === 0 ? MATS.pineTimber : dist < 18 ? MATS.ochreHide : MATS.darkPelt;
    g.box(x0 + 4, ry - 2, z, x1 - 4, ry, z, mat);
  }

  // Rear stone bone-broth hearth, iron cauldron & smokehouse chimney on West-Rear (`x0+12..x0+48, z0+8..z0+38`)
  g.box(x0 + 12, 6, z0 + 8, x0 + 46, 48, z0 + 34, MATS.steppeStone);
  g.box(x0 + 20, 48, z0 + 12, x0 + 38, 128, z0 + 28, MATS.steppeStone);
  g.box(x0 + 18, 126, z0 + 10, x0 + 40, 129, z0 + 30, MATS.pineTimber);
  // Bone-broth iron cauldron over glowing firebed in front of hearth
  g.box(x0 + 20, 6, z0 + 36, x0 + 38, 9, z0 + 50, 0xff621a, 'emissive_coal');
  lathe(g, x0 + 29, z0 + 43, [[9, 6], [15, 9], [22, 8], [24, 9]], MATS.darkIron);
  g.ellipsoid(x0 + 29, 23, z0 + 43, 7, 1, 7, MATS.strawBale);

  // Overhead iron meat-hook beam with hanging smoked beast haunches + heavy chopping block on East side
  g.box(midX + 6, 6, z0 + 18, midX + 9, 52, z0 + 21, MATS.pineTimber);
  g.box(x1 - 16, 6, z0 + 18, x1 - 13, 52, z0 + 21, MATS.pineTimber);
  g.box(midX + 6, 48, z0 + 19, x1 - 13, 50, z0 + 20, MATS.darkIron);
  for (let hx = midX + 16; hx <= x1 - 22; hx += 13) {
    g.box(hx, 40, z0 + 19, hx, 48, z0 + 20, MATS.darkIron);
    g.ellipsoid(hx, 33, z0 + 19, 4, 8, 3, MATS.smokedMeat);
    g.box(hx, 23, z0 + 19, hx + 1, 27, z0 + 20, MATS.mammothBone);
  }
  // Heavy end-grain butcher chopping block & salt-cured ration barrels
  lathe(g, midX + 22, z0 + 58, [[6, 9], [19, 9]], MATS.pineTimber);
  g.ellipsoid(midX + 22, 19, z0 + 58, 8, 1, 8, MATS.splitEndgrain);
  g.box(midX + 20, 20, z0 + 56, midX + 26, 25, z0 + 57, MATS.darkIron);
  for (const bz of [z0 + 54, z0 + 72]) {
    lathe(g, x1 - 20, bz, [[6, 5], [14, 5.5], [19, 5]], MATS.pineTimber);
  }

  const deck = { x0: x0 + 2, x1: x1 - 2, z0: z0 + 2, z1: z1 - 2, y: 5 };
  const clearPassage = { x0: x0 + 46, x1: midX + 4, y0: 6, y1: 45, z0: z0 + 54, z1: z1 - 10 };
  g.clearBox(clearPassage.x0, clearPassage.y0, clearPassage.z0, clearPassage.x1, clearPassage.y1, clearPassage.z1);

  const civicStructureMeta = {
    archetype: 'plaza_pavilion_stall',
    purpose: '荒原巨兽肋骨挑檐分割肉铺、熏肉铁钩架与熬骨汤石灶棚',
    deck,
    clearPassage,
    canopyY: 58,
    focalBox: { x0: x0 + 18, x1: x0 + 40, y0: 6, y1: 129, z0: z0 + 10, z1: z0 + 30 },
  };

  pruneToMainComponent(g, midX, 3, midZ);
  return shiftGroundedHandle(finish(id, g, ctx, { civicStructureMeta, groundOffsetY: 0 }));
}

/* ============================================================================
 * 12. Orc Pelt Bazaar Stall (`c6_homeland_orc_pelt_bazaar_stall`) - PAVILION
 * ========================================================================== */
function buildOrcPeltBazaarStall(id, ctx) {
  const g = grid(148, 124, 110, VS);
  const x0 = 12, x1 = 135, z0 = 10, z1 = 99;
  const midX = Math.floor((x0 + x1) / 2);
  const midZ = Math.floor((z0 + z1) / 2);

  // Rammed stone & pine-plank bazaar platform (124 x 90 = 7.75m x 5.63m)
  g.box(x0 - 2, 0, z0 - 2, x1 + 2, 5, z1 + 2, MATS.steppePaving);
  for (let x = x0 + 3; x <= x1 - 3; x += 9) {
    g.box(x, 5, z0 + 3, x + 6, 5, z1 - 3, MATS.pineTimber);
  }

  // Iron-shod black-pine corner poles + towering central Ox-Horn Totem Mast (`y` up to `120`)
  for (const [px, pz] of [
    [x0 + 6, z0 + 6],
    [x1 - 8, z0 + 6],
    [x0 + 6, z1 - 8],
    [x1 - 8, z1 - 8],
  ]) {
    g.box(px - 2, 6, pz - 2, px + 3, 14, pz + 3, MATS.darkIron);
    g.box(px - 1, 14, pz - 1, px + 2, 64, pz + 2, MATS.pineTimber);
  }
  g.box(midX - 3, 6, z0 + 6, midX + 3, 116, z0 + 12, MATS.pineTimber);
  g.box(midX - 4, 88, z0 + 5, midX + 4, 92, z0 + 13, MATS.darkIron);
  // Pair of red-lacquered wild ox-horns & wind banner crowning the totem mast
  strand(g, [[midX - 3, 108, z0 + 9], [midX - 18, 114, z0 + 9], [midX - 24, 121, z0 + 11]], MATS.mammothBone, 2);
  strand(g, [[midX + 3, 108, z0 + 9], [midX + 18, 114, z0 + 9], [midX + 24, 121, z0 + 11]], MATS.mammothBone, 2);
  drape(g, 14, 18, (u, v) => [midX - 7 + u, 104 - v, z0 + 12 + Math.round(Math.sin(v / 4) * 1.5)], MATS.ochreHide);

  // Sloped steppe felt-and-log wind-shedding canopy (`y = 60..92`) + ochre wool valence curtain
  for (let z = z0 - 3; z <= z1 + 3; z += 1) {
    const t = (z - (z0 - 3)) / (z1 - z0 + 6);
    const ry = 90 - Math.round(t * 28);
    const mat = z % 10 === 0 ? MATS.pineTimber : z % 20 < 10 ? MATS.tannedFelt : MATS.ochreHide;
    g.box(x0 - 3, ry - 2, z, x1 + 3, ry, z, mat);
  }
  drape(g, x1 - x0 - 12, 8, (u, v) => [x0 + 6 + u, 64 - v, z1 - 2], MATS.ochreHide);

  // Rear hanging pelt rack beams draped with wolf pelts & tanned leather blankets (`z = z0+18..z0+28`)
  g.box(x0 + 6, 44, z0 + 6, x0 + 9, 46, z0 + 22, MATS.pineTimber);
  g.box(x1 - 9, 44, z0 + 6, x1 - 6, 46, z0 + 22, MATS.pineTimber);
  g.box(x0 + 6, 44, z0 + 20, x1 - 6, 46, z0 + 22, MATS.pineTimber);
  for (let k = 0; k < 4; k += 1) {
    const px = x0 + 14 + k * 26;
    const peltMat = k % 2 === 0 ? MATS.wolfPelt : MATS.darkPelt;
    drape(g, 18, 28, (u, v) => [px + u, 44 - v, z0 + 21 + (v % 3 === 0 ? 1 : 0)], peltMat);
  }

  // Leather saddle stand & trader barter counter on West side (`x0+12 .. midX-6`), leaving East walk-in clear!
  g.box(x0 + 12, 6, z0 + 44, midX - 6, 20, z0 + 78, MATS.pineTimber);
  g.box(x0 + 10, 20, z0 + 42, midX - 4, 22, z0 + 80, MATS.honeyPlank);
  // Tanned cowhide saddle on sawhorse + bone whistles & tinder pouches
  g.box(x0 + 16, 23, z0 + 48, x0 + 30, 31, z0 + 60, MATS.ochreHide);
  g.box(x0 + 20, 24, z0 + 52, x0 + 26, 33, z0 + 56, MATS.brassMetal);
  g.box(x0 + 16, 23, z0 + 66, x0 + 28, 26, z0 + 74, MATS.mammothBone);
  lathe(g, x1 - 12, z1 - 10, [[6, 3], [22, 2], [26, 3.5]], 0xffaa44, 'emissive_lamp');

  const deck = { x0: x0 + 2, x1: x1 - 2, z0: z0 + 2, z1: z1 - 2, y: 5 };
  const clearPassage = { x0: midX + 4, x1: x1 - 14, y0: 6, y1: 45, z0: z0 + 40, z1: z1 - 10 };
  g.clearBox(clearPassage.x0, clearPassage.y0, clearPassage.z0, clearPassage.x1, clearPassage.y1, clearPassage.z1);

  const civicStructureMeta = {
    archetype: 'plaza_pavilion_stall',
    purpose: '荒原牛角图腾柱、赭红挡风毡帘与狼皮鞍具交易货摊',
    deck,
    clearPassage,
    canopyY: 58,
    focalBox: { x0: midX - 24, x1: midX + 24, y0: 6, y1: 121, z0: z0 + 5, z1: z0 + 15 },
  };

  pruneToMainComponent(g, midX, 3, midZ);
  return shiftGroundedHandle(finish(id, g, ctx, { civicStructureMeta, groundOffsetY: 0 }));
}

/* ============================================================================
 * 13. Dragonkin Basalt Dwelling (`c6_homeland_dragon_basalt_dwelling`) - HOUSE
 * ========================================================================== */
function buildDragonBasaltDwelling(id, ctx) {
  const g = grid(188, 178, 172, VS);
  const a = 20, b = 160, c = 18, d = 132;
  const { mid, interiorMeta } = stampTwoStoryCore(g, {
    a, b, c, d,
    floor1M: 3.1875,
    plate: 100,
    wallPaint: MATS.basaltAshlar,
    plinthPaint: MATS.deepBasalt,
    framePaint: MATS.obsidianMetal,
    floorPaint: MATS.basaltPaving,
    pavingPaint: MATS.basaltPaving,
    shutterPaint: MATS.cinderCrimson,
    roofCover: MATS.volcanicSlate,
    roofRise: 48,
    roofHip: false,
    roofKick: 4,
    roofOver: 6,
    hearthStone: MATS.deepBasalt,
    chimneyTop: 164,
    bedSilk: MATS.cinderCrimson,
    glassHex: 0xff8a38,
    room0: '地热铜管玄武堂',
    room1: '黑曜脊檐熔岩居阁',
  });

  // Hexagonal Columnar-Basalt Clusters rising at all 4 corners & flanking walls
  const colHeights = [34, 52, 74, 92];
  for (const [cx, sx] of [[a - 2, -1], [b + 2, 1]]) {
    for (const [cz, sz] of [[c - 2, -1], [d + 2, 1]]) {
      for (let k = 0; k < 4; k += 1) {
        const ox = cx + sx * (k % 2) * 4;
        const oz = cz + sz * Math.floor(k / 2) * 4;
        g.box(ox - 2, 0, oz - 2, ox + 2, colHeights[k], oz + 2, k % 2 === 0 ? MATS.deepBasalt : MATS.obsidianMetal);
      }
    }
  }

  // Embedded Geothermal Copper Pipes & subtle glowing magma-vent grilles on exterior basalt walls
  for (const zFace of [c - 1, d + 1]) {
    for (const px of [a + 14, b - 14]) {
      g.box(px - 1, GRADE + 2, zFace, px + 1, 94, zFace, MATS.moltenCopper);
      g.box(px - 2, 46, zFace, px + 2, 49, zFace, MATS.obsidianMetal);
      g.box(px, 24, zFace, px, 30, zFace, 0xff6e22, 'emissive_coal');
    }
  }
  for (const xFace of [a - 1, b + 1]) {
    const midZ = Math.floor((c + d) / 2);
    g.box(xFace, GRADE + 2, midZ - 2, xFace, 94, midZ + 2, MATS.moltenCopper);
    g.box(xFace, 26, midZ, xFace, 34, midZ, 0xff6e22, 'emissive_coal');
  }

  // Jagged Obsidian Dragon-Spine Ridge Crest Fins crowning the steep ash-shedding slate roof (`y = 148..172`)
  const midZ = Math.floor((c + d) / 2);
  g.box(a - 6, 148, midZ - 2, b + 6, 152, midZ + 2, MATS.obsidianMetal);
  for (let fx = a - 2; fx <= b + 2; fx += 14) {
    for (let h = 0; h < 16; h += 1) {
      const w = Math.max(0, 5 - Math.floor(h / 3));
      g.box(fx - w, 152 + h, midZ - 1, fx + w, 153 + h, midZ + 1, h > 11 ? MATS.moltenCopper : MATS.obsidianMetal);
    }
  }

  // Front volcanic basalt terrace with twin obsidian ember braziers
  g.box(a - 6, 0, d + 1, b + 6, GRADE - 1, d + 20, MATS.basaltPaving);
  for (const bx of [mid - 26, mid + 26]) {
    lathe(g, bx, d + 13, [[GRADE, 5], [GRADE + 8, 3], [GRADE + 14, 6]], MATS.obsidianMetal);
    g.ellipsoid(bx, GRADE + 15, d + 13, 4, 2, 4, 0xff661c, 'emissive_coal');
  }

  g.clearBox(mid - 13, GRADE, d - 6, mid + 13, GRADE + 38, d + 4);
  pruneToMainComponent(g, mid, 2, midZ);
  return shiftGroundedHandle(finish(id, g, ctx, { interiorMeta, groundOffsetY: 0 }));
}

/* ============================================================================
 * 14. Dragonkin Magma Forge Shed (`c6_homeland_dragon_magma_forge_shed`) - PAVILION
 * ========================================================================== */
function buildDragonMagmaForgeShed(id, ctx) {
  const g = grid(186, 150, 134, VS);
  const x0 = 12, x1 = 173, z0 = 12, z1 = 121;
  const midX = Math.floor((x0 + x1) / 2);
  const midZ = Math.floor((z0 + z1) / 2);

  // Heavy stepped black-basalt forge plinth with recessed molten-gold magma conduit channel!
  g.box(x0 - 3, 0, z0 - 3, x1 + 3, 6, z1 + 3, MATS.basaltPaving);
  g.box(x0 + 2, 6, z0 + 2, x1 - 2, 6, z1 - 2, MATS.basaltPaving);

  // Twin Towering Basalt & Copper-Banded Sulfur-Exhaust Chimneys on Rear (`y` up to `146`)
  for (const cx of [x0 + 24, x0 + 62]) {
    g.box(cx - 11, 7, z0 + 8, cx + 11, 142, z0 + 30, MATS.deepBasalt);
    for (const cy of [28, 56, 86, 114, 138]) {
      g.box(cx - 13, cy, z0 + 6, cx + 13, cy + 3, z0 + 32, MATS.moltenCopper);
    }
    g.box(cx - 6, 143, z0 + 13, cx + 6, 146, z0 + 25, 0xff621a, 'emissive_coal');
  }
  // Central magma crucible furnace linking the twin chimneys + glowing molten channel into casting basin
  g.box(x0 + 14, 7, z0 + 14, x0 + 72, 48, z0 + 44, MATS.basaltAshlar);
  g.clearBox(x0 + 34, 12, z0 + 34, x0 + 52, 30, z0 + 46);
  g.box(x0 + 34, 10, z0 + 30, x0 + 52, 14, z0 + 58, 0xff6e1c, 'emissive_coal');
  // Raised basalt kerb around molten slag conduit (`z0+44..z0+62`) + crucible pot
  g.box(x0 + 30, 7, z0 + 44, x0 + 56, 12, z0 + 64, MATS.obsidianMetal);
  g.box(x0 + 35, 11, z0 + 44, x0 + 51, 13, z0 + 60, 0xffa82e, 'emissive_coal');

  // Columnar-basalt & obsidian piers supporting a steep split-monitor iron-slate heat-shield roof
  for (const [px, pz] of [
    [x0 + 8, z1 - 10],
    [midX + 6, z0 + 8],
    [x1 - 10, z0 + 8],
    [x1 - 10, midZ],
    [x1 - 10, z1 - 10],
  ]) {
    g.box(px - 3, 7, pz - 3, px + 4, 64, pz + 4, MATS.deepBasalt);
    g.box(px - 4, 60, pz - 4, px + 5, 64, pz + 5, MATS.obsidianMetal);
  }
  g.box(x0 + 5, 64, z0 + 5, x1 - 5, 67, z0 + 10, MATS.obsidianMetal);
  g.box(x0 + 5, 64, z1 - 10, x1 - 5, 67, z1 - 5, MATS.obsidianMetal);

  // Steep volcanic-slate gable canopy with raised smoke-vent monitor & obsidian spine fins (`y = 67..118`)
  for (let z = z0 - 3; z <= z1 + 3; z += 1) {
    const dist = Math.abs(z - midZ);
    const ry = 68 + Math.round((56 - dist) * 0.72);
    const mat = dist <= 3 || z % 14 === 0 ? MATS.obsidianMetal : MATS.volcanicSlate;
    g.box(x0 + 2, ry - 2, z, x1 + 2, ry, z, mat);
  }
  for (let fx = x0 + 18; fx <= x1 - 10; fx += 16) {
    g.box(fx - 2, 108, midZ - 1, fx + 2, 116, midZ + 1, MATS.moltenCopper);
  }

  // Heavy trip-hammer timber-and-iron anvil frame & scale-shield rack on East side (`x1-56 .. x1-16`)
  g.box(x1 - 52, 7, z0 + 36, x1 - 48, 42, z0 + 40, MATS.ironPlank);
  g.box(x1 - 24, 7, z0 + 36, x1 - 20, 42, z0 + 40, MATS.ironPlank);
  g.box(x1 - 54, 39, z0 + 35, x1 - 18, 43, z0 + 41, MATS.obsidianMetal);
  g.box(x1 - 40, 26, z0 + 34, x1 - 32, 38, z0 + 42, MATS.darkIron);
  lathe(g, x1 - 36, z0 + 38, [[7, 6], [16, 6]], MATS.deepBasalt);
  g.box(x1 - 43, 17, z0 + 34, x1 - 29, 22, z0 + 42, MATS.obsidianMetal);

  // Forged scale-shields & heat-resistant shovels rack
  g.box(x1 - 48, 7, z0 + 70, x1 - 18, 22, z0 + 76, MATS.deepBasalt);
  for (let sx = x1 - 44; sx <= x1 - 22; sx += 10) {
    g.ellipsoid(sx, 26, z0 + 73, 4, 6, 2, sx % 20 === 0 ? MATS.moltenCopper : MATS.cinderCrimson);
  }

  const deck = { x0: x0 + 2, x1: x1 - 2, z0: z0 + 2, z1: z1 - 2, y: 6 };
  const clearPassage = { x0: x0 + 62, x1: x1 - 56, y0: 7, y1: 46, z0: z0 + 68, z1: z1 - 12 };
  g.clearBox(clearPassage.x0, clearPassage.y0, clearPassage.z0, clearPassage.x1, clearPassage.y1, clearPassage.z1);

  const civicStructureMeta = {
    archetype: 'plaza_pavilion_stall',
    purpose: '铁荆火山双烟囱玄武岩熔金导流槽与重锤铁砧锻铁工棚',
    deck,
    clearPassage,
    canopyY: 66,
    focalBox: { x0: x0 + 13, x1: x0 + 75, y0: 7, y1: 146, z0: z0 + 6, z1: z0 + 32 },
  };

  pruneToMainComponent(g, midX, 3, midZ);
  return shiftGroundedHandle(finish(id, g, ctx, { civicStructureMeta, groundOffsetY: 0 }));
}

/* ============================================================================
 * Measured Tight-AABB Span & Spatial Metadata Table for the 14 Part 1 Entries
 * ========================================================================== */

export const PART1_V3_CONFIGS = {
  c6_homeland_human_birch_farmhouse: {
    kind: 'house',
    build: buildHumanBirchFarmhouse,
    span: [169, 156, 142],
    origin: [6, 11],
    plan: [24, 160, 18, 130],
    floor1M: 3.0,
  },
  c6_homeland_human_postroad_stable: {
    kind: 'house',
    build: buildHumanPostroadStable,
    span: [198, 148, 138],
    origin: [9, 11],
    plan: [16, 178, 18, 128],
    floor1M: 3.0,
  },
  c6_homeland_human_wheat_market_pavilion: {
    kind: 'pavilion',
    build: buildHumanWheatMarketPavilion,
    span: [144, 125, 119],
    origin: [6, 6],
    doorGrid: [77, 118],
  },
  c6_homeland_dwarf_greystone_house: {
    kind: 'house',
    build: buildDwarfGreystoneHouse,
    span: [149, 157, 145],
    origin: [14, 12],
    plan: [20, 156, 18, 134],
    floor1M: 3.1875,
  },
  c6_homeland_dwarf_copperfurnace_smithy: {
    kind: 'pavilion',
    build: buildDwarfCopperfurnaceSmithy,
    span: [157, 155, 121],
    origin: [9, 8],
    doorGrid: [82, 124],
  },
  c6_homeland_dwarf_ore_market_stall: {
    kind: 'pavilion',
    build: buildDwarfOreMarketStall,
    span: [130, 109, 102],
    origin: [6, 6],
    doorGrid: [90, 103],
  },
  c6_homeland_elf_bough_cottage: {
    kind: 'house',
    build: buildElfBoughCottage,
    span: [203, 188, 140],
    origin: [10, 8],
    plan: [24, 158, 22, 132],
    floor1M: 3.1875,
  },
  c6_homeland_elf_root_teapost: {
    kind: 'house',
    build: buildElfRootTeapost,
    span: [172, 170, 145],
    origin: [9, 12],
    plan: [24, 172, 20, 134],
    floor1M: 3.375,
  },
  c6_homeland_elf_vine_herb_stall: {
    kind: 'pavilion',
    build: buildElfVineHerbStall,
    span: [138, 115, 107],
    origin: [9, 6],
    doorGrid: [47, 109],
  },
  c6_homeland_orc_hide_yurt_lodge: {
    kind: 'house',
    build: buildOrcHideYurtLodge,
    span: [179, 155, 159],
    origin: [8, 8],
    plan: [20, 174, 18, 142],
    floor1M: 3.0,
  },
  c6_homeland_orc_rib_butcher_shed: {
    kind: 'pavilion',
    build: buildOrcRibButcherShed,
    span: [148, 130, 108],
    origin: [8, 9],
    doorGrid: [70, 113],
  },
  c6_homeland_orc_pelt_bazaar_stall: {
    kind: 'pavilion',
    build: buildOrcPeltBazaarStall,
    span: [130, 124, 96],
    origin: [9, 7],
    doorGrid: [94, 99],
  },
  c6_homeland_dragon_basalt_dwelling: {
    kind: 'house',
    build: buildDragonBasaltDwelling,
    span: [157, 169, 143],
    origin: [12, 10],
    plan: [20, 160, 18, 132],
    floor1M: 3.1875,
  },
  c6_homeland_dragon_magma_forge_shed: {
    kind: 'pavilion',
    build: buildDragonMagmaForgeShed,
    span: [168, 147, 116],
    origin: [9, 9],
    doorGrid: [95, 121],
  },
};

function makeSocketTransform(socketId, x, y, z) {
  const r2 = (n) => Math.round(n * 100) / 100;
  return Object.freeze({
    socketId,
    parentBoneId: 'root',
    position: Object.freeze({ x: r2(x), y: r2(y), z: r2(z) }),
    rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }),
    scale: Object.freeze({ x: 1, y: 1, z: 1 }),
    inheritScale: false,
  });
}

export function upgradeHomelandPart1Entry(entry) {
  const cfg = PART1_V3_CONFIGS[entry.id];
  if (!cfg) return entry;

  const { span, origin } = cfg;
  const [xMin, zMin] = origin;
  const X = (i) => +((i - xMin - span[0] / 2) * VS).toFixed(5);
  const Z = (i) => +((i - zMin - span[2] / 2) * VS).toFixed(5);

  const base = entry.buildingMeta;
  const baseCol = base.colliders[0];
  const floor0 = base.floors[0];
  const colliders = [];

  const pushCollider = (tag, x0, z0, x1, z1, y0 = 0, y1 = 5.5) => {
    colliders.push(
      Object.freeze({
        ...baseCol,
        id: `${entry.id}_v3_${colliders.length}`,
        tag,
        isTrigger: false,
        bounds: Object.freeze({
          min: Object.freeze({ x: Math.min(X(x0), X(x1)), y: y0, z: Math.min(Z(z0), Z(z1)) }),
          max: Object.freeze({ x: Math.max(X(x0), X(x1)), y: y1, z: Math.max(Z(z0), Z(z1)) }),
        }),
      })
    );
  };

  let doorWorldX = 0;
  let doorWorldZ = 2.5;
  let stories = 1;
  let floors = [];

  if (cfg.kind === 'house') {
    const [a, b, c, d] = cfg.plan;
    const mid = Math.floor((a + b) / 2);
    doorWorldX = X(mid + 0.5);
    doorWorldZ = Z(d + 1);
    stories = 2;

    pushCollider('wall_masonry', a, c, b + 1, c + 5, 0, 5.8);
    pushCollider('wall_masonry', a, c, a + 5, d + 1, 0, 5.8);
    pushCollider('wall_masonry', b - 4, c, b + 1, d + 1, 0, 5.8);
    pushCollider('wall_masonry', a, d - 4, mid - 14, d + 1, 0, 5.8);
    pushCollider('wall_masonry', mid + 15, d - 4, b + 1, d + 1, 0, 5.8);
    pushCollider('door_lintel', mid - 14, d - 4, mid + 15, d + 1, 38 / 16, 5.8);

    floors = [
      Object.freeze({
        ...floor0,
        bounds: Object.freeze({
          min: Object.freeze({ x: X(a + 5), y: -0.25, z: Z(c + 5) }),
          max: Object.freeze({ x: X(b - 5), y: 0, z: Z(d - 5) }),
        }),
        baseY: 0,
        bottomY: -0.25,
        topY: 0,
      }),
      Object.freeze({
        ...floor0,
        id: `${entry.id}_floor_1`,
        floorId: 1,
        bounds: Object.freeze({
          min: Object.freeze({ x: X(a + 5), y: +(cfg.floor1M - 0.1875).toFixed(4), z: Z(c + 5) }),
          max: Object.freeze({ x: X(b - 5), y: cfg.floor1M, z: Z(d - 5) }),
        }),
        baseY: cfg.floor1M,
        bottomY: +(cfg.floor1M - 0.1875).toFixed(4),
        topY: cfg.floor1M,
      }),
    ];
  } else {
    const [dx, dz] = cfg.doorGrid;
    doorWorldX = X(dx);
    doorWorldZ = Z(dz - 4);
    stories = 1;

    // Rear wall / furnace backstop collider keeping the walk-in front portal 100% unobstructed
    pushCollider('wall_masonry', xMin + 8, zMin + 6, xMin + span[0] - 8, zMin + 18, 0, 3.2);

    floors = [
      Object.freeze({
        ...floor0,
        bounds: Object.freeze({
          min: Object.freeze({ x: X(xMin + 6), y: -0.25, z: Z(zMin + 6) }),
          max: Object.freeze({ x: X(xMin + span[0] - 6), y: 0.0625, z: Z(zMin + span[2] - 6) }),
        }),
        baseY: 0,
        bottomY: -0.25,
        topY: 0.0625,
      }),
    ];
  }

  const portals = Object.freeze(
    base.portals.map((p) =>
      Object.freeze({
        ...p,
        center: Object.freeze({ x: doorWorldX, y: 0, z: doorWorldZ }),
        width: 27 / 16,
        height: 38 / 16,
        thresholdY: 0,
      })
    )
  );

  const frozenColliders = Object.freeze(colliders);
  const buildingMeta = Object.freeze({
    ...base,
    stories,
    doorClearWidthM: 27 / 16,
    doorClearHeightM: 38 / 16,
    floors: Object.freeze(floors),
    colliders: frozenColliders,
    portals,
  });

  const maxZ = +(span[2] * VS * 0.5).toFixed(5);
  const clampZ = (z) => Math.max(-maxZ + 0.2, Math.min(maxZ - 0.2, z));
  const interactionSockets = Object.freeze(
    entry.interactionSockets.map((sock, idx) =>
      idx === 0
        ? Object.freeze({
            ...sock,
            approachLocal: makeSocketTransform(`${entry.id}_door_approach`, doorWorldX, 0, clampZ(doorWorldZ + 0.65)),
            contactLocal: makeSocketTransform(`${entry.id}_door_contact`, doorWorldX, 0, clampZ(doorWorldZ + 0.15)),
            exitLocal: makeSocketTransform(`${entry.id}_door_exit`, doorWorldX, 0, clampZ(doorWorldZ + 0.75)),
          })
        : Object.freeze({
            ...sock,
            approachLocal: makeSocketTransform(`${entry.id}_svc_approach`, 0, 0, 0.45),
            contactLocal: makeSocketTransform(`${entry.id}_svc_contact`, 0, 0, 0),
            exitLocal: makeSocketTransform(`${entry.id}_svc_exit`, 0, 0, 0.6),
          })
    )
  );

  const upgraded = upgrade(entry, cfg.build, VS, span, {
    allowSubmergedBelowZero: true,
    colliders: frozenColliders,
    interactionSockets,
    buildingMeta,
  });
  upgraded.bounds.min.y = -0.25;
  upgraded.bounds.max.y = +(upgraded.bounds.max.y - 0.25).toFixed(5);
  return upgraded;
}
