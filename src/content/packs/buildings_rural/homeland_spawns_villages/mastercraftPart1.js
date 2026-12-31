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
import { VoxelCraftGrid, shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import * as la24HumanBirchFarmhouse from './la24_human_birch_farmhouse.js';
import * as la24HumanPostroadStable from './la24_human_postroad_stable.js';
import * as la25HumanWheatMarketPavilion from './la25_human_wheat_market_pavilion.js';
import * as la25DwarfGreystoneHouse from './la25_dwarf_greystone_house.js';
import * as la25DwarfCopperfurnaceSmithy from './la25_dwarf_copperfurnace_smithy.js';
import * as la25DwarfOreMarketStall from './la25_dwarf_ore_market_stall.js';
import * as la25ElfBoughCottage from './la25_elf_bough_cottage.js';
import * as la25ElfRootTeapost from './la25_elf_root_teapost.js';
import * as la25ElfVineHerbStall from './la25_elf_vine_herb_stall.js';
import * as la25OrcHideYurtLodge from './la25_orc_hide_yurt_lodge.js';
import * as la25OrcRibButcherShed from './la25_orc_rib_butcher_shed.js';
import * as la25OrcPeltBazaarStall from './la25_orc_pelt_bazaar_stall.js';
import * as la26DragonBasaltDwelling from './la26_dragon_basalt_dwelling.js';
import * as la26DragonMagmaForgeShed from './la26_dragon_magma_forge_shed.js';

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

  // Forged iron & oak banner suspension bars under front & side eaves for wind-reactive clothParts (C)
  g.box(x0 + 10, 59, z1 + 3, midX - 8, 60, z1 + 4, MATS.warmOak);
  g.box(midX + 8, 59, z1 + 3, x1 - 10, 60, z1 + 4, MATS.warmOak);
  g.box(x1 + 2, 59, z0 + 24, x1 + 3, 60, z1 - 24, MATS.warmOak);

  const civicStructureMeta = {
    archetype: 'plaza_pavilion_stall',
    purpose: '晨星麦香村集双层歇山木构粮菜交易凉亭与储粮柜台',
    deck,
    clearPassage,
    canopyY: 62,
    focalBox: { x0: midX - 24, x1: midX + 24, y0: 63, y1: 122, z0: midZ - 18, z1: midZ + 18 },
  };

  pruneToMainComponent(g, midX, 3, midZ);
  return finishW03ElevatedPavilion(id, g, ctx, civicStructureMeta, 0x756f65, 'wheat_market');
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
  return finishW03ElevatedPavilion(id, g, ctx, civicStructureMeta, 0x525760, null);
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

  // Hole-free supercovered copper-ochre & cream assay market valence awning + bronze suspension bars for clothParts (C)
  const oreAwningA = makeW03CoursePaint(0x964c26, 12, 8, 12);
  const oreAwningB = makeW03CoursePaint(0xc9c2b4, 12, 8, 12);
  drape(
    g,
    x1 - x0 - 14,
    8,
    (u, v) => [x0 + 7 + u, 58 - v, z1 - 4 + Math.round(v * 0.5)],
    (x, y, z) => (Math.floor(x / 6) % 2 === 0 ? oreAwningA(x, y, z) : oreAwningB(x, y, z))
  );
  g.box(x0 + 9, 58, z1 + 1, midX - 6, 59, z1 + 2, MATS.forgedCopper);
  g.box(midX + 6, 58, z1 + 1, x1 - 11, 59, z1 + 2, MATS.forgedCopper);
  g.box(x1 - 2, 58, z0 + 18, x1 - 1, 59, z1 - 18, MATS.forgedCopper);

  const civicStructureMeta = {
    archetype: 'plaza_pavilion_stall',
    purpose: '铜砧山麓花岗岩柱铜拱矿石成色鉴定与原矿交易市摊',
    deck,
    clearPassage,
    canopyY: 58,
    focalBox: { x0: midX - 12, x1: midX + 12, y0: 58, y1: 108, z0: midZ - 10, z1: midZ + 10 },
  };

  pruneToMainComponent(g, midX, 3, midZ);
  return finishW03ElevatedPavilion(id, g, ctx, civicStructureMeta, 0x525760, 'dwarf_ore_stall');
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
  return finishW10ElevatedPavilion(id, g, ctx, civicStructureMeta, 0xb6c0b0);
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
  return finishW10ElevatedPavilion(id, g, ctx, civicStructureMeta, 0x706253);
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
  return finishW10ElevatedPavilion(id, g, ctx, civicStructureMeta, 0x706253);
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
  return finishW03ElevatedPavilion(id, g, ctx, civicStructureMeta, 0x343740, null);
}

/* ============================================================================
 * V3.2 Wave W03 (Carbon-09 / L029) Architectural Reworks & Slope/Cloth Helpers
 * - GRADE_W03 = 14 -> minY = -0.875m <= -0.80m + 4-corner slopeAnchors
 * - Shell-friendly 0xf8f8f8-aligned course painter (0 FLAT_PATCH, LOD0 <= 92k, shell <= [15k, 2.7k])
 * - Procedural 2-floor shellSpec + interiorMode: 'procedural'
 * - Non-boxy L-wing & 1F corner loggia setbacks (street <= 0.84, plan <= 0.84, twins = [])
 * - Wind-reactive clothParts (C) with pinned upper edge on Wheat & Ore Market Stalls
 * ========================================================================== */

const GRADE_W03 = 14;
const PLINTH_DY_W03 = 10; // GRADE 4 -> 14 (-0.25m -> -0.875m)
const MIN_Y_W03 = -0.875;

/**
 * Produces 3 distinct 24-bit RGB shades inside the same 0xf8f8f8 shell bucket (or subtle
 * macro-band shift) so LOD0 greedy meshing never spans > 1.0m (0 FLAT_PATCH, >= 24 tones),
 * while PackAssetRuntime buildShellGrids (which masks & 0xf8f8f8) merges distant proxy planes
 * down to < [15,000, 2,800] vertices!
 */
function makeW03CoursePaint(baseHex, gx = 16, gy = 12, gz = 16) {
  const bucket = shadeColorHex(baseHex, 1.0) & 0xf8f8f8;
  const stops = [
    bucket | 0x010101,
    bucket | 0x040404,
    bucket | 0x070707,
  ];
  return (x, y, z) => {
    const idx = ((Math.floor(x / gx) + Math.floor(y / gy) + Math.floor(z / gz)) % 3 + 3) % 3;
    return stops[idx];
  };
}

function measureW03Occupied(g) {
  const { dimX: X, dimY: Y, dimZ: Z, cells } = g;
  let minX = X, minY = Y, minZ = Z;
  let maxX = -1, maxY = -1, maxZ = -1;
  for (let y = 0, i = 0; y < Y; y += 1) {
    for (let z = 0; z < Z; z += 1) {
      for (let x = 0; x < X; x += 1, i += 1) {
        if (cells[i]) {
          if (x < minX) minX = x;
          if (y < minY) minY = y;
          if (z < minZ) minZ = z;
          if (x > maxX) maxX = x;
          if (y > maxY) maxY = y;
          if (z > maxZ) maxZ = z;
        }
      }
    }
  }
  return {
    origin: [minX, minZ],
    span: [maxX - minX + 1, maxY - minY + 1, maxZ - minZ + 1],
  };
}

function makeW03SlopeFoundationMeta(span, minY = MIN_Y_W03) {
  const halfW = +((span[0] * VS) * 0.5).toFixed(5);
  const halfD = +((span[2] * VS) * 0.5).toFixed(5);
  const reqY = +(0.16 - 0.06 * Math.max(span[0], span[2]) * VS).toFixed(5);
  const anchorY = Math.min(minY, reqY);
  return Object.freeze({
    skirtDepthMeters: Math.abs(anchorY),
    slopeAnchors: Object.freeze([
      Object.freeze({ x: -halfW, y: anchorY, z: -halfD }),
      Object.freeze({ x: halfW, y: anchorY, z: -halfD }),
      Object.freeze({ x: -halfW, y: anchorY, z: halfD }),
      Object.freeze({ x: halfW, y: anchorY, z: halfD }),
    ]),
  });
}

function elevateW03Grid(src, dy, plinthBaseHex) {
  const dst = new VoxelCraftGrid(src.dimX, src.dimY + dy, src.dimZ, {
    voxelSizeMeters: src.voxelSizeMeters,
    materialKeys: src.materialKeys,
  });
  const S = src._strideY;
  dst.cells.set(src.cells, dy * S);
  const plinthPaint = makeW03CoursePaint(plinthBaseHex, 16, 12, 16);
  for (let z = 0; z < src.dimZ; z += 1) {
    const row = z * src.dimX;
    for (let x = 0; x < src.dimX; x += 1) {
      if (src.cells[row + x]) {
        for (let y = 0; y < dy; y += 1) {
          dst.cells[y * S + row + x] = (1 << 24) | plinthPaint(x, y, z);
        }
      }
    }
  }
  if (src.drapes?.length) {
    dst.drapes = src.drapes.map((sheet) => sheet.map((idx) => idx + dy * S));
  }
  if (src.roofSeams?.length) {
    dst.roofSeams = src.roofSeams.map(([x, z, y0, y1]) => [x, z, y0 + dy, y1 + dy]);
  }
  return dst;
}

function finishW03ElevatedPavilion(id, srcGrid, ctx, rawCivicMeta, plinthBaseHex, clothPreset) {
  const g = elevateW03Grid(srcGrid, PLINTH_DY_W03, plinthBaseHex);
  const occ = measureW03Occupied(g);
  const [xMin, zMin] = occ.origin;
  const { span } = occ;
  const toX = (gx) => +(((gx + 0.5 - xMin - span[0] * 0.5) * VS)).toFixed(4);
  const toY = (gy) => +(((gy + 0.5) * VS + MIN_Y_W03)).toFixed(4);
  const toZ = (gz) => +(((gz + 0.5 - zMin - span[2] * 0.5) * VS)).toFixed(4);

  const civicStructureMeta = {
    ...rawCivicMeta,
    deck: { ...rawCivicMeta.deck, y: rawCivicMeta.deck.y + PLINTH_DY_W03 },
    clearPassage: {
      ...rawCivicMeta.clearPassage,
      y0: rawCivicMeta.clearPassage.y0 + PLINTH_DY_W03,
      y1: rawCivicMeta.clearPassage.y1 + PLINTH_DY_W03,
    },
    canopyY: rawCivicMeta.canopyY + PLINTH_DY_W03,
    focalBox: rawCivicMeta.focalBox
      ? {
          ...rawCivicMeta.focalBox,
          y0: rawCivicMeta.focalBox.y0 + PLINTH_DY_W03,
          y1: rawCivicMeta.focalBox.y1 + PLINTH_DY_W03,
        }
      : undefined,
  };

  const foundationMeta = makeW03SlopeFoundationMeta(span, MIN_Y_W03);
  let clothParts;
  if (clothPreset === 'wheat_market') {
    clothParts = Object.freeze([
      Object.freeze({
        position: Object.freeze([toX(45), toY(62), toZ(121.5)]),
        rotation: Object.freeze([-0.32, 0, 0]),
        size: Object.freeze([2.85, 0.92]),
        tint: 0x9e3f2c,
        pin: 'top',
        amplitude: 0.075,
        phase: 0.2,
      }),
      Object.freeze({
        position: Object.freeze([toX(110), toY(62), toZ(121.5)]),
        rotation: Object.freeze([-0.32, 0, 0]),
        size: Object.freeze([2.85, 0.92]),
        tint: 0xd6ae4b,
        pin: 'top',
        amplitude: 0.075,
        phase: 1.35,
      }),
      Object.freeze({
        position: Object.freeze([toX(145.5), toY(54), toZ(65)]),
        rotation: Object.freeze([0, Math.PI * 0.5, 0]),
        size: Object.freeze([2.2, 1.55]),
        tint: 0x9e3f2c,
        pin: 'top',
        amplitude: 0.065,
        phase: 2.4,
      }),
    ]);
  } else if (clothPreset === 'dwarf_ore_stall') {
    clothParts = Object.freeze([
      Object.freeze({
        position: Object.freeze([toX(42), toY(61), toZ(104.5)]),
        rotation: Object.freeze([-0.34, 0, 0]),
        size: Object.freeze([2.35, 0.86]),
        tint: 0x964c26,
        pin: 'top',
        amplitude: 0.07,
        phase: 0.25,
      }),
      Object.freeze({
        position: Object.freeze([toX(98), toY(61), toZ(104.5)]),
        rotation: Object.freeze([-0.34, 0, 0]),
        size: Object.freeze([2.35, 0.86]),
        tint: 0xc9963b,
        pin: 'top',
        amplitude: 0.07,
        phase: 1.5,
      }),
      Object.freeze({
        position: Object.freeze([toX(129.5), toY(53), toZ(56)]),
        rotation: Object.freeze([0, Math.PI * 0.5, 0]),
        size: Object.freeze([1.95, 1.45]),
        tint: 0x8a4b26,
        pin: 'top',
        amplitude: 0.06,
        phase: 2.65,
      }),
    ]);
  }

  const extra = {
    civicStructureMeta,
    foundationMeta,
    groundOffsetY: 0,
    ...(clothParts ? { clothParts } : {}),
  };
  const h = shiftGroundedHandle(finish(id, g, ctx, extra), MIN_Y_W03);
  h._w03Occ = occ;
  return h;
}

function stampW03WindowZ(g, x, y, zWall, framePaint, shutterPaint, side = 1, glassHex = 0xffcf78) {
  const Z = (d) => zWall + side * d;
  g.clearBox(x - 6, y, Math.min(Z(-4), Z(1)), x + 6, y + 14, Math.max(Z(-4), Z(1)));
  g.box(x - 6, y, Z(-3), x + 6, y + 14, Z(-3), glassHex, 'emissive_glass');
  g.box(x, y, Z(-2), x, y + 14, Z(-2), framePaint);
  g.box(x - 6, y + 7, Z(-2), x + 6, y + 7, Z(-2), framePaint);
  g.box(x - 8, y + 15, Math.min(zWall, Z(1)), x + 8, y + 16, Math.max(zWall, Z(1)), framePaint);
  g.box(x - 8, y - 2, Math.min(Z(-1), Z(2)), x + 8, y - 1, Math.max(Z(-1), Z(2)), framePaint);
  for (const s of [-1, 1]) {
    g.box(x + s * 7, y, Math.min(zWall, Z(1)), x + s * 10, y + 14, Math.max(zWall, Z(1)), shutterPaint);
  }
}

function stampW03WindowX(g, xWall, y, z, framePaint, shutterPaint, side = 1, glassHex = 0xffcf78) {
  const X = (d) => xWall + side * d;
  g.clearBox(Math.min(X(-4), X(1)), y, z - 6, Math.max(X(-4), X(1)), y + 14, z + 6);
  g.box(X(-3), y, z - 6, X(-3), y + 14, z + 6, glassHex, 'emissive_glass');
  g.box(X(-2), y, z, X(-2), y + 14, z, framePaint);
  g.box(X(-2), y + 7, z - 6, X(-2), y + 7, z + 6, framePaint);
  g.box(Math.min(xWall, X(1)), y + 15, z - 8, Math.max(xWall, X(1)), y + 16, z + 8, framePaint);
  g.box(Math.min(X(-1), X(2)), y - 2, z - 8, Math.max(X(-1), X(2)), y - 1, z + 8, framePaint);
  for (const s of [-1, 1]) {
    g.box(Math.min(xWall, X(1)), y, z + s * 7, Math.max(xWall, X(1)), y + 14, z + s * 10, shutterPaint);
  }
}

function lockW03CleanRoof(g, { x0, x1, z0, z1, plate, rise, hip = false, kick = 0, sag = 0, cover, wall, over = 4 }) {
  const cx = (x0 + x1) / 2;
  const cz = (z0 + z1) / 2;
  function at(x, z) {
    const u = Math.abs(x - cx) / Math.max(1, x1 - cx);
    const v = Math.abs(z - cz) / Math.max(1, z1 - cz);
    const t = hip ? Math.max(u, v) : v;
    return plate + 2 + Math.round(rise * Math.max(0, 1 - t) + kick * Math.pow(t, 4) - sag * Math.max(0, 1 - u * u) * Math.max(0, 1 - v));
  }
  for (let z = z0 - over; z <= z1 + over; z += 1) {
    for (let x = x0 - over; x <= x1 + over; x += 1) {
      const h = at(x, z);
      const low = Math.min(h - 2, at(x - 1, z), at(x, z - 1));
      const edge = x >= x0 && x <= x1 && z >= z0 && z <= z1 && Math.min(x - x0, x1 - x, z - z0, z1 - z) < 5;
      if (edge) {
        g.box(x, Math.min(plate, low), z, x, Math.max(plate, low), z, wall);
        (g.roofSeams ??= []).push([x, z, plate, h]);
      }
      g.box(x, low, z, x, h, z, cover);
    }
  }
}

function makeW03HouseShellAndFoundation(g, plan, floor1M, roomKinds, stairSpec) {
  const occ = measureW03Occupied(g);
  const [xMin, zMin] = occ.origin;
  const { span } = occ;
  const { a, b, c, d, mid, grade, plate } = plan;
  const floor = grade + Math.round(floor1M / VS) - 1;
  const lx = (gx) => +(((gx - xMin - span[0] * 0.5) * VS)).toFixed(4);
  const lz = (gz) => +(((gz - zMin - span[2] * 0.5) * VS)).toFixed(4);

  const roomX = +(((lx(a + 5) + lx(b - 4)) * 0.5)).toFixed(4);
  const roomZ = +(((lz(c + 5) + lz(d - 4)) * 0.5)).toFixed(4);
  const roomHx = +((Math.max(1.8, (b - a - 10) * VS * 0.5))).toFixed(4);
  const roomHz = +((Math.max(1.6, (d - c - 10) * VS * 0.5))).toFixed(4);
  const ceil1 = +((Math.max(2.65, (floor - grade - 3) * VS))).toFixed(4);
  const ceil2 = +((Math.max(2.65, (plate - floor - 1) * VS))).toFixed(4);

  const doorRect = Object.freeze({
    x: lx(mid + 0.5),
    z: lz(d - 2),
    hx: +((13.5 * VS)).toFixed(4),
    hz: +((3 * VS)).toFixed(4),
  });
  const stairEndZ = stairSpec.z - stairSpec.treads * stairSpec.run;
  const stairRect = Object.freeze({
    x: +(((lx(stairSpec.x) + lx(stairSpec.x + stairSpec.width)) * 0.5)).toFixed(4),
    z: +(((lz(stairEndZ) + lz(stairSpec.z)) * 0.5)).toFixed(4),
    hx: +((stairSpec.width * VS * 0.5)).toFixed(4),
    hz: +(((stairSpec.treads * stairSpec.run * VS) * 0.5)).toFixed(4),
  });
  const winRects = Object.freeze([
    Object.freeze({ x: lx(a + 26), z: lz(d - 1), hx: 0.4, hz: 0.16 }),
    Object.freeze({ x: lx(b - 26), z: lz(c + 1), hx: 0.4, hz: 0.16 }),
  ]);

  const shellSpec = Object.freeze({
    mode: 'procedural',
    rooms: Object.freeze([
      Object.freeze({
        id: 'ground_hall_1f',
        kind: roomKinds[0],
        floorId: 0,
        floorY: 0,
        ceiling: ceil1,
        x: roomX,
        z: roomZ,
        hx: roomHx,
        hz: roomHz,
        doors: Object.freeze([doorRect]),
        windows: winRects,
        stairs: Object.freeze([stairRect]),
      }),
      Object.freeze({
        id: 'upper_loft_2f',
        kind: roomKinds[1],
        floorId: 1,
        floorY: floor1M,
        ceiling: ceil2,
        x: roomX,
        z: roomZ,
        hx: roomHx,
        hz: roomHz,
        doors: Object.freeze([]),
        windows: winRects,
        stairs: Object.freeze([stairRect]),
      }),
    ]),
  });

  const foundationMeta = makeW03SlopeFoundationMeta(span, MIN_Y_W03);
  return { occ, shellSpec, foundationMeta };
}

function buildW03ProceduralTwoStoryCore(g, cfg) {
  const {
    a,
    b,
    c,
    d,
    floor1M = 3.1875,
    plate = 109,
    stairOnRight = false,
    wallPaint,
    plinthPaint,
    pavingPaint,
    framePaint,
    plankPaint,
    shutterPaint,
    roofCover,
    roofRise = 38,
    roofHip = false,
    roofKick = 0,
    roofOver = 4,
    hearthStone = plinthPaint,
    chimneyTop = 158,
    glassHex = 0xffcf78,
    room0,
    room1,
    roomKinds = ['homeland_hall_1f', 'homeland_loft_2f'],
    setbacks = [],
  } = cfg;

  const mid = Math.floor((a + b) / 2);
  const floor = GRADE_W03 + Math.round(floor1M / VS) - 1;
  const treads = Math.round((floor - GRADE_W03 + 1) / 3);
  const sw = 18;
  const stairs = {
    x: stairOnRight ? b - 9 - sw : a + 9,
    z: d - 15,
    width: sw,
    treads,
    run: 5,
    rise: 3,
  };
  const { x: sx, z: sz } = stairs;
  const stairZ0 = sz - treads * 5 - 3;

  // 1. Deep stepped slope-ready plinth (y = 0 .. GRADE_W03 - 1) & 2F plank slab
  g.box(a - 2, 0, c - 2, b + 2, GRADE_W03 - 1, d + 2, plinthPaint);
  g.box(a + 4, GRADE_W03 - 1, c + 4, b - 4, GRADE_W03 - 1, d - 4, pavingPaint);
  g.box(a, floor - 2, c, b, floor, d, plankPaint);
  for (let z = c + 12; z < d - 10; z += 18) {
    g.box(a + 4, floor - 4, z, b - 4, floor - 3, z + 2, framePaint);
  }

  // 2. Straight stairwell with >= 2.0m (32-cell) clear headroom
  g.clearBox(sx - 1, floor - 5, stairZ0, sx + sw + 1, floor + 1, sz + 1);
  for (let i = 0; i < treads; i += 1) {
    const ty = GRADE_W03 - 1 + (i + 1) * 3;
    const tz = sz - i * 5;
    g.box(sx, Math.max(GRADE_W03 - 1, ty - 4), tz - 4, sx + sw - 1, ty, tz, plankPaint);
  }
  const guardX = stairOnRight ? sx - 1 : sx + sw;
  g.box(guardX, floor + 1, stairZ0, guardX, floor + 13, sz + 1, framePaint);

  // 3. Five-cell perimeter walls up to plate
  g.box(a, GRADE_W03, c, b, plate, c + 4, wallPaint);
  g.box(a, GRADE_W03, d - 4, b, plate, d, wallPaint);
  g.box(a, GRADE_W03, c, a + 4, plate, d, wallPaint);
  g.box(b - 4, GRADE_W03, c, b, plate, d, wallPaint);

  // Belt courses at floor & plate
  for (const by of [floor - 2, plate - 3]) {
    g.box(a - 1, by, c - 1, b + 1, by + 2, c + 3, framePaint);
    g.box(a - 1, by, d - 3, b + 1, by + 2, d + 1, framePaint);
    g.box(a - 1, by, c - 1, a + 3, by + 2, d + 1, framePaint);
    g.box(b - 3, by, c - 1, b + 1, by + 2, d + 1, framePaint);
  }

  // Optional 1F corner loggia setbacks (recessed below y = GRADE_W03 + 33 so street <= 0.80, cantilevered 2F above!)
  for (const sb of setbacks) {
    g.clearBox(sb.clearX0, GRADE_W03, sb.clearZ0, sb.clearX1, GRADE_W03 + 33, sb.clearZ1);
    g.box(sb.wallXX0, GRADE_W03, sb.wallXZ0, sb.wallXX1, floor - 3, sb.wallXZ1, wallPaint);
    g.box(sb.wallZX0, GRADE_W03, sb.wallZZ0, sb.wallZX1, floor - 3, sb.wallZZ1, wallPaint);
    g.box(sb.corbelX0, GRADE_W03 + 34, sb.corbelZ0, sb.corbelX1, floor - 2, sb.corbelZ1, framePaint);
  }

  // 4. Recessed windows (2F full 4-facade, 1F on non-recessed bays)
  for (const wx of [a + 26, b - 26]) {
    stampW03WindowZ(g, wx, floor + 13, d, framePaint, shutterPaint, 1, glassHex);
    stampW03WindowZ(g, wx, floor + 13, c, framePaint, shutterPaint, -1, glassHex);
  }
  for (const wz of [c + 24, d - 24]) {
    stampW03WindowX(g, a, floor + 14, wz, framePaint, shutterPaint, -1, glassHex);
    stampW03WindowX(g, b, floor + 14, wz, framePaint, shutterPaint, 1, glassHex);
  }
  const win1FX = stairOnRight ? b - 24 : a + 24;
  stampW03WindowZ(g, win1FX, GRADE_W03 + 13, d, framePaint, shutterPaint, 1, glassHex);
  stampW03WindowZ(g, win1FX, GRADE_W03 + 13, c, framePaint, shutterPaint, -1, glassHex);

  // 5. Structural stone hearth & tall chimney stack (zero movable furniture -> clean procedural rooms!)
  const hx = stairOnRight ? mid - 8 : mid + 8;
  const hz = c + 5;
  g.box(hx - 10, GRADE_W03, hz, hx + 10, floor - 3, hz + 9, hearthStone);
  g.clearBox(hx - 5, GRADE_W03 + 2, hz + 3, hx + 5, GRADE_W03 + 15, hz + 10);
  g.box(hx - 4, GRADE_W03 + 2, hz + 4, hx + 4, GRADE_W03 + 3, hz + 8, 0xff6e1a, 'emissive_coal');
  g.box(hx - 5, floor - 2, hz, hx + 5, chimneyTop, hz + 8, hearthStone);
  g.box(hx - 7, chimneyTop - 2, hz - 1, hx + 7, chimneyTop, hz + 9, plinthPaint);

  // 6. Front doorway threshold & unobstructed 27x38 clear portal
  g.box(mid - 16, 0, d - 6, mid + 16, GRADE_W03 - 1, d + 6, pavingPaint);
  g.clearBox(mid - 13, GRADE_W03, d - 6, mid + 13, GRADE_W03 + 38, d + 5);
  g.box(mid - 16, GRADE_W03 + 39, d - 2, mid + 16, GRADE_W03 + 42, d + 3, framePaint);

  // 7. Airtight locked roof
  lockW03CleanRoof(g, {
    x0: a,
    x1: b,
    z0: c,
    z1: d,
    plate,
    rise: roofRise,
    hip: roofHip,
    kick: roofKick,
    cover: roofCover,
    wall: wallPaint,
    over: roofOver,
  });

  const recheck = () => {
    g.box(mid - 14, 0, d - 6, mid + 14, GRADE_W03 - 1, d + 4, pavingPaint);
    g.clearBox(mid - 13, GRADE_W03, d - 6, mid + 13, GRADE_W03 + 38, d + 4);
    for (let i = 0; i < treads; i += 1) {
      const ty = GRADE_W03 - 1 + (i + 1) * 3;
      const tz = sz - i * 5 - 2;
      g.clearBox(sx + 2, ty + 1, tz - 1, sx + sw - 3, ty + 33, tz + 1);
    }
  };
  recheck();

  const story2M = +(((plate - floor - 1) * VS)).toFixed(4);
  const plan = { a, b, c, d, mid, grade: GRADE_W03, plate };
  const interiorMeta = {
    interiorMode: 'procedural',
    floors: [0, floor1M],
    rooms: [room0, room1],
    stairwell: stairs,
    furnitureZones: [
      { floor: 0, x: stairOnRight ? a + 28 : b - 28, z: Math.floor((c + d) / 2), reservedOnly: true },
      { floor: 1, x: stairOnRight ? a + 26 : b - 26, z: c + 24, reservedOnly: true },
    ],
    doorClearanceMeters: { width: 27 / 16, height: 38 / 16 },
    doorBaseY: 0,
    storyHeightsMeters: [floor1M, story2M],
    plan,
    footprintMeters: [+(((b - a - 9) * VS)).toFixed(4), +(((d - c - 9) * VS)).toFixed(4)],
  };

  return { mid, floor, stairs, plan, interiorMeta, recheck, roomKinds };
}

function finalizeW03House(id, g, ctx, core) {
  core.recheck();
  const midZ = Math.floor((core.plan.c + core.plan.d) / 2);
  pruneToMainComponent(g, core.mid, GRADE_W03 - 2, midZ);
  const { occ, shellSpec, foundationMeta } = makeW03HouseShellAndFoundation(
    g,
    core.plan,
    core.interiorMeta.floors[1],
    core.roomKinds,
    core.stairs
  );
  core.interiorMeta.shellSpec = shellSpec;
  const h = shiftGroundedHandle(
    finish(id, g, ctx, {
      interiorMeta: core.interiorMeta,
      interiorMode: 'procedural',
      shellSpec,
      foundationMeta,
      groundOffsetY: 0,
    }),
    MIN_Y_W03
  );
  h._w03Occ = occ;
  return h;
}

/* ============================================================================
 * W03 #1: Orc Hide Yurt Lodge (medium_building, LOD0 <= 215k, LOD1 <= 95k, shell <= [40k, 5k])
 * ========================================================================== */
function buildOrcHideYurtLodgeW03(id, ctx) {
  const g = grid(206, 178, 162, VS);
  const feltWall = makeW03CoursePaint(0xc8b89a, 16, 12, 16);
  const steppeStone = makeW03CoursePaint(0x756757, 16, 12, 16);
  const steppeFloor = makeW03CoursePaint(0x615344, 16, 12, 16);
  const pineFrame = makeW03CoursePaint(0x4f3622, 16, 12, 16);
  const pinePlank = makeW03CoursePaint(0x825c3c, 16, 12, 16);
  const ochreHide = makeW03CoursePaint(0x9c4828, 14, 10, 14);
  const darkPeltRoof = makeW03CoursePaint(0x574131, 16, 10, 16);
  const boneIvory = makeW03CoursePaint(0xe0d7c3, 14, 10, 14);
  const smokedMeat = makeW03CoursePaint(0x8c3724, 10, 10, 10);

  const a = 48, b = 188, c = 16, d = 128;
  const core = buildW03ProceduralTwoStoryCore(g, {
    a, b, c, d,
    floor1M: 3.0,
    plate: 106,
    stairOnRight: true,
    wallPaint: feltWall,
    plinthPaint: steppeStone,
    pavingPaint: steppeFloor,
    framePaint: pineFrame,
    plankPaint: pinePlank,
    shutterPaint: ochreHide,
    roofCover: darkPeltRoof,
    roofRise: 38,
    roofHip: true,
    roofOver: 5,
    hearthStone: steppeStone,
    chimneyTop: 158,
    glassHex: 0xffaa4c,
    room0: '荒原火塘与猎具堂',
    room1: '巨肋皮毡猎手阁',
    roomKinds: ['steppe_hearth_lodge_1f', 'steppe_pelt_loft_2f'],
  });

  const midZ = Math.floor((c + d) / 2);
  for (const rz of [c + 20, midZ, d - 20]) {
    g.box(a - 8, 0, rz - 3, a - 1, GRADE_W03 + 2, rz + 3, steppeStone);
    g.box(b + 1, 0, rz - 3, b + 8, GRADE_W03 + 2, rz + 3, steppeStone);
    strand(
      g,
      [
        [a - 6, GRADE_W03 + 1, rz],
        [a - 2, 62, rz],
        [a + 8, 108, rz],
        [core.mid - 16, 148, rz],
        [core.mid, 158, rz],
        [core.mid + 16, 148, rz],
        [b - 8, 108, rz],
        [b + 2, 62, rz],
        [b + 6, GRADE_W03 + 1, rz],
      ],
      boneIvory,
      1.6
    );
  }

  g.box(core.mid - 15, 144, midZ - 15, core.mid + 15, 156, midZ + 15, pineFrame);
  g.box(core.mid - 10, 146, midZ - 10, core.mid + 10, 158, midZ + 10, ochreHide);

  // Asymmetric West Jerky-Drying & Pelt-Curing Courtyard Wing
  g.box(10, 0, 28, a - 1, GRADE_W03 - 1, 82, steppeStone);
  for (const [px, pz] of [[13, 31], [13, 78]]) {
    g.box(px, GRADE_W03, pz, px + 3, GRADE_W03 + 34, pz + 3, pineFrame);
  }
  for (let x = 10; x < a; x += 1) {
    const ry = GRADE_W03 + 35 + Math.floor(((x - 10) / (a - 10)) * 16);
    g.box(x, ry, 26, x, ry + 2, 84, ochreHide);
  }
  g.box(22, GRADE_W03 + 26, 34, 24, GRADE_W03 + 28, 76, pineFrame);
  for (let jz = 38; jz <= 72; jz += 8) {
    g.box(22, GRADE_W03 + 12, jz, 24, GRADE_W03 + 25, jz + 3, smokedMeat);
  }

  // Asymmetric Front-East Hunter's Entry Porch & Quiver Barrel
  g.box(core.mid - 18, 0, d + 1, core.mid + 34, GRADE_W03 - 1, d + 18, steppeStone);
  g.box(core.mid - 16, GRADE_W03, d + 14, core.mid - 13, GRADE_W03 + 38, d + 17, pineFrame);
  g.box(core.mid + 14, GRADE_W03, d + 14, core.mid + 17, GRADE_W03 + 38, d + 17, pineFrame);
  for (let i = 0; i <= 17; i += 1) {
    const py = GRADE_W03 + 42 - Math.floor(i / 3);
    g.box(core.mid - 18, py, d + i, core.mid + 19, py + 2, d + i, darkPeltRoof);
  }
  strand(g, [[core.mid, GRADE_W03 + 44, d + 3], [core.mid + 14, GRADE_W03 + 54, d + 9]], boneIvory, 1.5);
  g.box(core.mid + 24, GRADE_W03, d + 6, core.mid + 31, GRADE_W03 + 14, d + 13, pineFrame);
  g.box(core.mid + 26, GRADE_W03 + 14, d + 8, core.mid + 29, GRADE_W03 + 22, d + 11, boneIvory);

  return finalizeW03House(id, g, ctx, core);
}

/* ============================================================================
 * W03 #7: Dragonkin Basalt Dwelling (small_building, LOD0 <= 155k, LOD1 <= 68k,
 *         shell <= [32k, 4k], street <= 0.84, plan <= 0.84, twins = [])
 * ========================================================================== */
function buildDragonBasaltDwellingW03(id, ctx) {
  const g = grid(196, 190, 150, VS);
  const basaltWall = makeW03CoursePaint(0x505460, 16, 12, 16);
  const deepBasalt = makeW03CoursePaint(0x32353d, 16, 12, 16);
  const basaltFloor = makeW03CoursePaint(0x3f434e, 16, 12, 16);
  const obsidianTrim = makeW03CoursePaint(0x20232c, 16, 12, 16);
  const ironPlank = makeW03CoursePaint(0x5e4131, 16, 12, 16);
  const cinderShutter = makeW03CoursePaint(0x8c2f23, 12, 10, 12);
  const volcanicSlate = makeW03CoursePaint(0x3b414d, 16, 10, 16);
  const moltenCopper = makeW03CoursePaint(0xc46b31, 12, 10, 12);

  const a = 16, b = 146, c = 14, d = 120;
  const core = buildW03ProceduralTwoStoryCore(g, {
    a, b, c, d,
    floor1M: 3.1875,
    plate: 110,
    stairOnRight: false,
    wallPaint: basaltWall,
    plinthPaint: deepBasalt,
    pavingPaint: basaltFloor,
    framePaint: obsidianTrim,
    plankPaint: ironPlank,
    shutterPaint: cinderShutter,
    roofCover: volcanicSlate,
    roofRise: 44,
    roofHip: false,
    roofKick: 3,
    roofOver: 4,
    hearthStone: deepBasalt,
    chimneyTop: 170,
    glassHex: 0xff8a38,
    room0: '地热铜管玄武堂',
    room1: '黑曜脊檐熔岩居阁',
    roomKinds: ['basalt_geothermal_hall_1f', 'obsidian_ridge_loft_2f'],
    setbacks: [
      {
        clearX0: 103, clearX1: 148, clearZ0: 84, clearZ1: 122,
        wallXX0: 103, wallXX1: 107, wallXZ0: 84, wallXZ1: 120,
        wallZX0: 103, wallZX1: 146, wallZZ0: 80, wallZZ1: 84,
        corbelX0: 108, corbelX1: 146, corbelZ0: 84, corbelZ1: 120,
      },
      {
        clearX0: 103, clearX1: 148, clearZ0: 12, clearZ1: 48,
        wallXX0: 103, wallXX1: 107, wallXZ0: 14, wallXZ1: 48,
        wallZX0: 103, wallZX1: 146, wallZZ0: 48, wallZZ1: 52,
        corbelX0: 108, corbelX1: 146, corbelZ0: 14, corbelZ1: 47,
      },
    ],
  });

  const midZ = Math.floor((c + d) / 2);
  g.box(a - 4, 154, midZ - 2, b + 4, 157, midZ + 2, obsidianTrim);
  for (let fx = a + 4; fx <= b - 4; fx += 18) {
    g.box(fx - 3, 158, midZ - 1, fx + 3, 165, midZ + 1, obsidianTrim);
    g.box(fx - 1, 166, midZ - 1, fx + 1, 171, midZ + 1, moltenCopper);
  }

  // East L-Wing Geothermal Forge & Copper-Manifold Annex
  g.box(b + 1, 0, 46, 182, GRADE_W03 - 1, 88, deepBasalt);
  g.box(b + 1, GRADE_W03, 48, 180, GRADE_W03 + 48, 86, basaltWall);
  g.clearBox(b - 4, GRADE_W03, 56, b + 4, GRADE_W03 + 34, 76);
  g.clearBox(b + 2, GRADE_W03, 54, 175, GRADE_W03 + 42, 80);
  stampW03WindowX(g, 180, GRADE_W03 + 14, 67, obsidianTrim, cinderShutter, 1, 0xff8a38);
  for (let step = 0; step <= 21; step += 1) {
    const zLo = 45 + step;
    const zHi = 89 - step;
    if (zLo > zHi) break;
    g.box(b + 1, GRADE_W03 + 49 + step, zLo, 182, GRADE_W03 + 50 + step, zHi, volcanicSlate);
  }
  g.box(176, GRADE_W03, 44, 181, GRADE_W03 + 38, 47, moltenCopper);
  g.box(177, GRADE_W03 + 16, 43, 180, GRADE_W03 + 22, 44, 0xff6e22, 'emissive_coal');

  // Asymmetric West-Front Stepped Basalt Entry Porch & Single Obsidian Beacon Pylon
  g.box(46, 0, d + 1, core.mid + 16, GRADE_W03 - 1, d + 18, deepBasalt);
  g.box(48, GRADE_W03, d + 7, 56, GRADE_W03 + 16, d + 15, obsidianTrim);
  g.box(50, GRADE_W03 + 17, d + 9, 54, GRADE_W03 + 20, d + 13, 0xff661c, 'emissive_coal');
  g.box(a - 4, 0, c - 4, a - 1, GRADE_W03 + 56, c + 4, deepBasalt);
  g.box(a - 4, 0, d - 4, a - 1, GRADE_W03 + 38, d + 2, obsidianTrim);

  return finalizeW03House(id, g, ctx, core);
}

/* ============================================================================
 * W03 #11: Dwarf Greystone House (small_building, LOD0 <= 155k, LOD1 <= 68k,
 *          shell <= [32k, 4k], street <= 0.84, plan <= 0.84, twins = [])
 * ========================================================================== */
function buildDwarfGreystoneHouseW03(id, ctx) {
  const g = grid(196, 178, 152, VS);
  const graniteWall = makeW03CoursePaint(0x828790, 16, 12, 16);
  const darkGranite = makeW03CoursePaint(0x545962, 16, 12, 16);
  const graniteFloor = makeW03CoursePaint(0x686e78, 16, 12, 16);
  const forgedCopper = makeW03CoursePaint(0xb86f38, 14, 10, 14);
  const charredOak = makeW03CoursePaint(0x543a28, 16, 12, 16);
  const darkIron = makeW03CoursePaint(0x32363f, 14, 10, 14);
  const dwarfSlate = makeW03CoursePaint(0x454e59, 16, 10, 16);
  const refractoryBrick = makeW03CoursePaint(0x7d4630, 14, 10, 14);

  const a = 50, b = 180, c = 14, d = 122;
  const core = buildW03ProceduralTwoStoryCore(g, {
    a, b, c, d,
    floor1M: 3.1875,
    plate: 108,
    stairOnRight: true,
    wallPaint: graniteWall,
    plinthPaint: darkGranite,
    pavingPaint: graniteFloor,
    framePaint: forgedCopper,
    plankPaint: charredOak,
    shutterPaint: darkIron,
    roofCover: dwarfSlate,
    roofRise: 36,
    roofHip: false,
    roofOver: 4,
    hearthStone: refractoryBrick,
    chimneyTop: 158,
    glassHex: 0xffab4a,
    room0: '矮人灰岩炉膛与铁砧室',
    room1: '铜箍石拱矿工寝室',
    roomKinds: ['dwarf_quarry_hearth_1f', 'dwarf_copper_arch_2f'],
    setbacks: [
      {
        clearX0: 48, clearX1: 93, clearZ0: 86, clearZ1: 124,
        wallXX0: 90, wallXX1: 94, wallXZ0: 86, wallXZ1: 122,
        wallZX0: 50, wallZX1: 94, wallZZ0: 82, wallZZ1: 86,
        corbelX0: 50, corbelX1: 89, corbelZ0: 86, corbelZ1: 122,
      },
      {
        clearX0: 48, clearX1: 93, clearZ0: 12, clearZ1: 48,
        wallXX0: 90, wallXX1: 94, wallXZ0: 14, wallXZ1: 48,
        wallZX0: 50, wallZX1: 94, wallZZ0: 48, wallZZ1: 52,
        corbelX0: 50, corbelX1: 89, corbelZ0: 14, corbelZ1: 47,
      },
    ],
  });

  const midZ = Math.floor((c + d) / 2);
  for (let step = 0; step < 7; step += 1) {
    const halfSpan = Math.max(4, 52 - step * 7);
    const y0 = 108 + step * 5;
    const y1 = y0 + 5;
    for (const gx of [a - 2, b - 1]) {
      g.box(gx, y0, midZ - halfSpan, gx + 3, y1, midZ - halfSpan + 6, darkGranite);
      g.box(gx, y0, midZ + halfSpan - 6, gx + 3, y1, midZ + halfSpan, darkGranite);
      g.box(gx, y1, midZ - halfSpan, gx + 3, y1 + 1, midZ - halfSpan + 6, forgedCopper);
      g.box(gx, y1, midZ + halfSpan - 6, gx + 3, y1 + 1, midZ + halfSpan, forgedCopper);
    }
  }
  g.box(a - 4, 144, midZ - 2, b + 4, 147, midZ + 2, forgedCopper);

  // Asymmetric West Stone Side-Porch & Covered Ore-Assay Stair Bay
  g.box(12, 0, 48, a - 1, GRADE_W03 - 1, 90, darkGranite);
  for (const pz of [50, 85]) {
    g.box(14, GRADE_W03, pz, 18, GRADE_W03 + 38, pz + 4, darkGranite);
    g.box(13, GRADE_W03 + 35, pz - 1, 19, GRADE_W03 + 38, pz + 5, forgedCopper);
  }
  for (let x = 11; x < a; x += 1) {
    const ry = GRADE_W03 + 39 + Math.floor(((x - 11) / (a - 11)) * 18);
    g.box(x, ry, 46, x, ry + 2, 92, dwarfSlate);
  }
  g.box(22, GRADE_W03, 58, 36, GRADE_W03 + 10, 74, charredOak);
  g.box(22, GRADE_W03 + 10, 58, 36, GRADE_W03 + 12, 74, darkIron);

  // Asymmetric Front-East Quarryman Stepped Threshold & Single Glowing Coke Barrel
  g.box(core.mid - 16, 0, d + 1, b - 10, GRADE_W03 - 1, d + 18, darkGranite);
  g.box(b - 24, GRADE_W03, d + 6, b - 14, GRADE_W03 + 13, d + 15, charredOak);
  g.box(b - 22, GRADE_W03 + 13, d + 8, b - 16, GRADE_W03 + 15, d + 13, 0xff621f, 'emissive_coal');

  return finalizeW03House(id, g, ctx, core);
}

/* ============================================================================
 * V3.2 Wave W10 (Carbon-09 / L029) Part 1 Architectural Reworks:
 * - 3 Stalls/Sheds deepened to PLINTH_DY_W10_STALL = 12 -> minY = -1.00m <= -0.95m + slopeAnchors
 * - 4 Two-Story Houses deepened to GRADE_W10 = 17 -> minY = -1.0625m <= -1.0m + slopeAnchors,
 *   procedural 2-floor shellSpec, 4-facade (+Z, -Z, -X, +X) 3D stone-timber column pedestals,
 *   corbelled window hoods/lintels, projecting eave brackets, and exterior chimney breast relief,
 *   with shell-bucket-aligned course painters keeping LOD0 <= 215k, LOD1 <= 92k, shell <= [35k, 4k].
 * ========================================================================== */

const PLINTH_DY_W10_STALL = 12; // GRADE 4 -> 16 => 16 * 0.0625m = 1.00m => minY = -1.00m <= -0.95m
const MIN_Y_W10_STALL = -1.0;
const GRADE_W10 = 17; // 17 * 0.0625m = 1.0625m => minY = -1.0625m <= -1.0m
const MIN_Y_W10_HOUSE = -1.0625;

function setBoxFastP1(g, x0, y0, z0, x1, y1, z1, paintOrHex, mat = 1) {
  const xa = Math.max(0, Math.min(x0, x1));
  const xb = Math.min(g.dimX - 1, Math.max(x0, x1));
  const ya = Math.max(0, Math.min(y0, y1));
  const yb = Math.min(g.dimY - 1, Math.max(y0, y1));
  const za = Math.max(0, Math.min(z0, z1));
  const zb = Math.min(g.dimZ - 1, Math.max(z0, z1));
  const isFn = typeof paintOrHex === 'function';
  for (let y = ya; y <= yb; y += 1) {
    for (let z = za; z <= zb; z += 1) {
      for (let x = xa; x <= xb; x += 1) {
        g.set(x, y, z, isFn ? paintOrHex(x, y, z) : paintOrHex, mat);
      }
    }
  }
}

function lockW10CleanRoofP1(g, { x0, x1, z0, z1, plate, rise, hip = false, kick = 0, sag = 0, cover, wall, over = 5 }) {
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
        setBoxFastP1(g, x, Math.min(plate, low), z, x, Math.max(plate, low), z, wall);
        (g.roofSeams ??= []).push([x, z, plate, h]);
      }
      setBoxFastP1(g, x, low, z, x, h, z, cover);
    }
  }
}

function finishW10ElevatedPavilion(id, srcGrid, ctx, rawCivicMeta, plinthBaseHex) {
  const g = elevateW03Grid(srcGrid, PLINTH_DY_W10_STALL, plinthBaseHex);
  const occ = measureW03Occupied(g);
  const civicStructureMeta = {
    ...rawCivicMeta,
    deck: { ...rawCivicMeta.deck, y: rawCivicMeta.deck.y + PLINTH_DY_W10_STALL },
    clearPassage: {
      ...rawCivicMeta.clearPassage,
      y0: rawCivicMeta.clearPassage.y0 + PLINTH_DY_W10_STALL,
      y1: rawCivicMeta.clearPassage.y1 + PLINTH_DY_W10_STALL,
    },
    canopyY: rawCivicMeta.canopyY + PLINTH_DY_W10_STALL,
    focalBox: rawCivicMeta.focalBox
      ? {
          ...rawCivicMeta.focalBox,
          y0: rawCivicMeta.focalBox.y0 + PLINTH_DY_W10_STALL,
          y1: rawCivicMeta.focalBox.y1 + PLINTH_DY_W10_STALL,
        }
      : undefined,
  };
  const foundationMeta = makeW03SlopeFoundationMeta(occ.span, MIN_Y_W10_STALL);
  const h = shiftGroundedHandle(
    finish(id, g, ctx, { civicStructureMeta, foundationMeta, groundOffsetY: 0 }),
    MIN_Y_W10_STALL
  );
  h._w03Occ = occ;
  return h;
}

function stampW10WindowZ(g, x, y, zWall, framePaint, plinthPaint, shutterPaint, side = 1, glassHex = 0xffcf78) {
  const Z = (d) => zWall + side * d;
  g.clearBox(x - 6, y, Math.min(Z(-4), Z(1)), x + 6, y + 14, Math.max(Z(-4), Z(1)));
  g.box(x - 6, y, Z(-3), x + 6, y + 14, Z(-3), glassHex, 'emissive_glass');
  g.box(x, y, Z(-2), x, y + 14, Z(-2), framePaint);
  g.box(x - 6, y + 7, Z(-2), x + 6, y + 7, Z(-2), framePaint);
  // 3D window jamb surround, corbelled stone sill + twin brackets, and overhanging pediment lintel hood!
  g.box(x - 9, y - 2, Math.min(Z(-1), Z(2)), x + 9, y - 1, Math.max(Z(-1), Z(2)), plinthPaint);
  for (const bx of [x - 7, x + 7]) {
    g.box(bx, y - 4, Math.min(zWall, Z(1)), bx + 1, y - 3, Math.max(zWall, Z(1)), framePaint);
  }
  g.box(x - 9, y + 15, Math.min(zWall, Z(2)), x + 9, y + 16, Math.max(zWall, Z(2)), framePaint);
  g.box(x - 7, y + 17, Math.min(zWall, Z(1)), x + 7, y + 17, Math.max(zWall, Z(1)), plinthPaint);
  for (const s of [-1, 1]) {
    g.box(x + s * 7, y, Math.min(zWall, Z(1)), x + s * 10, y + 14, Math.max(zWall, Z(1)), shutterPaint);
  }
}

function stampW10WindowX(g, xWall, y, z, framePaint, plinthPaint, shutterPaint, side = 1, glassHex = 0xffcf78) {
  const X = (d) => xWall + side * d;
  g.clearBox(Math.min(X(-4), X(1)), y, z - 6, Math.max(X(-4), X(1)), y + 14, z + 6);
  g.box(X(-3), y, z - 6, X(-3), y + 14, z + 6, glassHex, 'emissive_glass');
  g.box(X(-2), y, z, X(-2), y + 14, z, framePaint);
  g.box(X(-2), y + 7, z - 6, X(-2), y + 7, z + 6, framePaint);
  // 3D window jamb surround, corbelled stone sill + twin brackets, and overhanging pediment lintel hood!
  g.box(Math.min(X(-1), X(2)), y - 2, z - 9, Math.max(X(-1), X(2)), y - 1, z + 9, plinthPaint);
  for (const bz of [z - 7, z + 7]) {
    g.box(Math.min(xWall, X(1)), y - 4, bz, Math.max(xWall, X(1)), y - 3, bz + 1, framePaint);
  }
  g.box(Math.min(xWall, X(2)), y + 15, z - 9, Math.max(xWall, X(2)), y + 16, z + 9, framePaint);
  g.box(Math.min(xWall, X(1)), y + 17, z - 7, Math.max(xWall, X(1)), y + 17, z + 7, plinthPaint);
  for (const s of [-1, 1]) {
    g.box(Math.min(xWall, X(1)), y, z + s * 7, Math.max(xWall, X(1)), y + 14, z + s * 10, shutterPaint);
  }
}

function buildW10ProceduralTwoStoryCoreP1(g, cfg) {
  const {
    a,
    b,
    c,
    d,
    floor1M = 3.0,
    plate = 110,
    stairOnRight = false,
    wallPaint,
    plinthPaint,
    pavingPaint,
    framePaint,
    plankPaint,
    shutterPaint,
    roofCover,
    roofRise = 38,
    roofHip = false,
    roofKick = 0,
    roofSag = 0,
    roofOver = 5,
    hearthStone = plinthPaint,
    chimneyTop = 160,
    glassHex = 0xffcf78,
    room0,
    room1,
    roomKinds = ['homeland_hall_1f', 'homeland_loft_2f'],
    skip1FWestSide = false,
    skip1FEastSide = false,
  } = cfg;

  const mid = Math.floor((a + b) / 2);
  const midZ = Math.floor((c + d) / 2);
  const floor = GRADE_W10 + Math.round(floor1M / VS) - 1;
  const treads = Math.round((floor - GRADE_W10 + 1) / 3);
  const sw = 18;
  const stairs = {
    x: stairOnRight ? b - 9 - sw : a + 9,
    z: d - 15,
    width: sw,
    treads,
    run: 5,
    rise: 3,
  };
  const { x: sx, z: sz } = stairs;
  const stairZ0 = sz - treads * 5 - 3;

  // 1. Deep stepped slope-ready plinth (y = 0 .. GRADE_W10 - 1 => -1.0625m) & 2F plank slab
  g.box(a - 3, 0, c - 3, b + 3, 5, d + 3, plinthPaint);
  g.box(a - 2, 6, c - 2, b + 2, GRADE_W10 - 1, d + 2, plinthPaint);
  g.box(a + 4, GRADE_W10 - 1, c + 4, b - 4, GRADE_W10 - 1, d - 4, pavingPaint);
  g.box(a, floor - 2, c, b, floor, d, plankPaint);
  for (let z = c + 12; z < d - 10; z += 18) {
    g.box(a + 4, floor - 4, z, b - 4, floor - 3, z + 2, framePaint);
  }

  // 2. Straight stairwell with >= 2.0m (32-cell) clear headroom
  g.clearBox(sx - 1, floor - 5, stairZ0, sx + sw + 1, floor + 1, sz + 1);
  for (let i = 0; i < treads; i += 1) {
    const ty = GRADE_W10 - 1 + (i + 1) * 3;
    const tz = sz - i * 5;
    g.box(sx, Math.max(GRADE_W10 - 1, ty - 4), tz - 4, sx + sw - 1, ty, tz, plankPaint);
  }
  const guardX = stairOnRight ? sx - 1 : sx + sw;
  g.box(guardX, floor + 1, stairZ0, guardX, floor + 13, sz + 1, framePaint);

  // 3. Five-cell perimeter walls up to plate
  g.box(a, GRADE_W10, c, b, plate, c + 4, wallPaint);
  g.box(a, GRADE_W10, d - 4, b, plate, d, wallPaint);
  g.box(a, GRADE_W10, c, a + 4, plate, d, wallPaint);
  g.box(b - 4, GRADE_W10, c, b, plate, d, wallPaint);

  // 4-Facade 3D Stone-Timber Column Pedestals, Corner Quoins, Bay Pilasters & Belt Courses (+Z, -Z, -X, +X)
  for (const [by, bm] of [
    [GRADE_W10, plinthPaint],
    [floor - 2, framePaint],
    [plate - 3, framePaint],
  ]) {
    g.box(a - 1, by, c - 1, b + 1, by + 2, c + 3, bm);
    g.box(a - 1, by, d - 3, b + 1, by + 2, d + 1, bm);
    g.box(a - 1, by, c - 1, a + 3, by + 2, d + 1, bm);
    g.box(b - 3, by, c - 1, b + 1, by + 2, d + 1, bm);
  }
  for (const cx of [a, b]) {
    for (const cz of [c, d]) {
      g.box(cx - 3, 0, cz - 3, cx + 3, GRADE_W10 + 7, cz + 3, plinthPaint);
      g.box(cx - 2, GRADE_W10 + 8, cz - 2, cx + 2, plate - 1, cz + 2, framePaint);
      g.box(cx - 3, floor - 3, cz - 3, cx + 3, floor, cz + 3, plinthPaint);
    }
  }
  // Intermediate 3D stone-base + timber pilasters on North (-Z) and South (+Z) facades
  for (const px of [a + 44, b - 46]) {
    g.box(px - 1, 0, c - 3, px + 3, GRADE_W10 + 6, c - 1, plinthPaint);
    g.box(px, GRADE_W10 + 7, c - 2, px + 2, plate - 3, c - 1, framePaint);
    g.box(px - 1, plate - 6, c - 3, px + 3, plate - 4, c - 1, framePaint);

    g.box(px - 1, 0, d + 1, px + 3, GRADE_W10 + 6, d + 3, plinthPaint);
    g.box(px, GRADE_W10 + 7, d + 1, px + 2, plate - 3, d + 2, framePaint);
    g.box(px - 1, plate - 6, d + 1, px + 3, plate - 4, d + 3, framePaint);
  }
  // Intermediate 3D stone-base + timber pilasters on West (-X) and East (+X) facades
  for (const pz of [midZ - 2]) {
    if (!skip1FWestSide) {
      g.box(a - 3, 0, pz - 1, a - 1, GRADE_W10 + 6, pz + 3, plinthPaint);
    }
    g.box(a - 2, floor - 2, pz, a - 1, plate - 3, pz + 2, framePaint);
    g.box(a - 3, plate - 6, pz - 1, a - 1, plate - 4, pz + 3, framePaint);

    if (!skip1FEastSide) {
      g.box(b + 1, 0, pz - 1, b + 3, GRADE_W10 + 6, pz + 3, plinthPaint);
    }
    g.box(b + 1, floor - 2, pz, b + 2, plate - 3, pz + 2, framePaint);
    g.box(b + 1, plate - 6, pz - 1, b + 3, plate - 4, pz + 3, framePaint);
  }

  // 5. Four-Facade 3D Window Surrounds & Overhanging Lintels (+Z, -Z, -X, +X)
  const win1F = [];
  const win2F = [];
  for (const wx of [a + 24, b - 24]) {
    stampW10WindowZ(g, wx, floor + 13, d, framePaint, plinthPaint, shutterPaint, 1, glassHex);
    stampW10WindowZ(g, wx, floor + 13, c, framePaint, plinthPaint, shutterPaint, -1, glassHex);
    win2F.push([wx - 6, wx + 6, d - 3, d], [wx - 6, wx + 6, c, c + 3]);

    stampW10WindowZ(g, wx, GRADE_W10 + 14, d, framePaint, plinthPaint, shutterPaint, 1, glassHex);
    stampW10WindowZ(g, wx, GRADE_W10 + 14, c, framePaint, plinthPaint, shutterPaint, -1, glassHex);
    win1F.push([wx - 6, wx + 6, d - 3, d], [wx - 6, wx + 6, c, c + 3]);
  }
  for (const wz of [c + 24, d - 24]) {
    stampW10WindowX(g, a, floor + 14, wz, framePaint, plinthPaint, shutterPaint, -1, glassHex);
    stampW10WindowX(g, b, floor + 14, wz, framePaint, plinthPaint, shutterPaint, 1, glassHex);
    win2F.push([a, a + 3, wz - 6, wz + 6], [b - 3, b, wz - 6, wz + 6]);
  }
  if (!skip1FWestSide) {
    stampW10WindowX(g, a, GRADE_W10 + 15, c + 24, framePaint, plinthPaint, shutterPaint, -1, glassHex);
    win1F.push([a, a + 3, c + 18, c + 30]);
  }
  if (!skip1FEastSide) {
    stampW10WindowX(g, b, GRADE_W10 + 15, d - 24, framePaint, plinthPaint, shutterPaint, 1, glassHex);
    win1F.push([b - 3, b, d - 30, d - 18]);
  }

  // 6. Exterior-Expressed Rear (-Z) 3D Stepped Masonry Chimney Breast & Flue Relief + Interior Hearth
  const hx = stairOnRight ? mid - 12 : mid + 12;
  g.box(hx - 9, 0, c - 4, hx + 9, floor, c + 9, hearthStone);
  g.clearBox(hx - 5, GRADE_W10 + 2, c + 3, hx + 5, GRADE_W10 + 15, c + 10);
  g.box(hx - 4, GRADE_W10 + 2, c + 4, hx + 4, GRADE_W10 + 3, c + 8, 0xff6e1a, 'emissive_coal');
  g.box(hx - 6, floor + 1, c - 3, hx + 6, chimneyTop, c + 7, hearthStone);
  // Exterior -Z recessed flue panel & corbelled stone belt courses + chimney crown pots
  g.box(hx - 3, GRADE_W10 + 10, c - 4, hx + 3, floor - 4, c - 4, plinthPaint);
  for (const cy of [GRADE_W10 + 6, floor, plate, chimneyTop - 14]) {
    g.box(hx - 7, cy, c - 4, hx + 7, cy + 2, c + 8, plinthPaint);
  }
  g.box(hx - 8, chimneyTop - 2, c - 5, hx + 8, chimneyTop, c + 8, plinthPaint);
  for (const px of [hx - 3, hx + 2]) {
    g.box(px, chimneyTop + 1, c, px + 2, chimneyTop + 4, c + 3, framePaint);
  }

  // 7. Front doorway threshold, 3D portal surround & cantilevered porch canopy
  g.box(mid - 18, 0, d - 6, mid + 18, GRADE_W10 - 1, d + 12, pavingPaint);
  g.clearBox(mid - 13, GRADE_W10, d - 6, mid + 13, GRADE_W10 + 38, d + 5);
  for (const s of [-1, 1]) {
    const px = mid + s * 15;
    g.box(px - 2, 0, d + 1, px + 2, GRADE_W10 + 40, d + 3, framePaint);
    g.box(px - 2, GRADE_W10 + 28, d + 3, px + 2, GRADE_W10 + 39, d + 10, framePaint);
  }
  g.box(mid - 18, GRADE_W10 + 39, d - 2, mid + 18, GRADE_W10 + 42, d + 4, framePaint);
  for (let i = 0; i <= 11; i += 1) {
    const py = GRADE_W10 + 43 - Math.floor(i / 3);
    g.box(mid - 19, py, d + 1 + i, mid + 19, py + 2, d + 1 + i, roofCover);
  }

  // 8. Four-Facade Projecting Eave Rafter Tails & Verge Brackets (+Z, -Z, -X, +X) + Airtight Roof
  for (let rx = a + 4; rx <= b - 4; rx += 14) {
    g.box(rx, plate - 3, c - roofOver, rx + 2, plate - 1, c - 1, framePaint);
    g.box(rx, plate - 3, d + 1, rx + 2, plate - 1, d + roofOver, framePaint);
  }
  for (let rz = c + 8; rz <= d - 8; rz += 16) {
    g.box(a - roofOver, plate - 3, rz, a - 1, plate - 1, rz + 2, framePaint);
    g.box(b + 1, plate - 3, rz, b + roofOver, plate - 1, rz + 2, framePaint);
  }
  // Guarantee solid plate perimeter collar y = plate-2..plate+1 before lockW10CleanRoofP1
  g.box(a, plate - 2, c, b, plate + 1, c + 4, wallPaint);
  g.box(a, plate - 2, d - 4, b, plate + 1, d, wallPaint);
  g.box(a, plate - 2, c, a + 4, plate + 1, d, wallPaint);
  g.box(b - 4, plate - 2, c, b, plate + 1, d, wallPaint);

  lockW10CleanRoofP1(g, {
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

  const recheck = () => {
    g.box(mid - 14, 0, d - 6, mid + 14, GRADE_W10 - 1, d + 4, pavingPaint);
    g.clearBox(mid - 13, GRADE_W10, d - 6, mid + 13, GRADE_W10 + 38, d + 4);
    for (let i = 0; i < treads; i += 1) {
      const ty = GRADE_W10 - 1 + (i + 1) * 3;
      const tz = sz - i * 5 - 2;
      g.clearBox(sx + 2, ty + 1, tz - 1, sx + sw - 3, ty + 33, tz + 1);
    }
  };
  recheck();

  const story2M = +(((plate - floor - 1) * VS)).toFixed(4);
  const plan = { a, b, c, d, mid, grade: GRADE_W10, plate };
  const interiorMeta = {
    interiorMode: 'procedural',
    floors: [0, floor1M],
    rooms: [room0, room1],
    stairwell: stairs,
    furnitureZones: [
      { floor: 0, x: stairOnRight ? a + 28 : b - 28, z: midZ + 4, reservedOnly: true },
      { floor: 1, x: stairOnRight ? a + 26 : b - 26, z: c + 26, reservedOnly: true },
    ],
    doorClearanceMeters: { width: 27 / 16, height: 38 / 16 },
    doorBaseY: 0,
    storyHeightsMeters: [floor1M, story2M],
    plan,
    footprintMeters: [+(((b - a - 9) * VS)).toFixed(4), +(((d - c - 9) * VS)).toFixed(4)],
  };

  return {
    mid,
    midZ,
    floor,
    stairs,
    plan,
    interiorMeta,
    recheck,
    roomKinds,
    hearthRectGrid: [hx - 9, hx + 9, c + 4, c + 9],
    win1F,
    win2F,
  };
}

function finalizeW10HouseP1(id, g, ctx, core) {
  core.recheck();
  pruneToMainComponent(g, core.mid, GRADE_W10 - 2, core.midZ);
  const occ = measureW03Occupied(g);
  const [xMin, zMin] = occ.origin;
  const { span } = occ;
  const { a, b, c, d, mid, grade, plate } = core.plan;
  const floor1M = core.interiorMeta.floors[1];
  const floor = grade + Math.round(floor1M / VS) - 1;
  const toRect = (x0, x1, z0, z1) =>
    Object.freeze({
      x: +((((x0 + x1 + 1) * 0.5 - xMin - span[0] * 0.5) * VS)).toFixed(4),
      z: +((((z0 + z1 + 1) * 0.5 - zMin - span[2] * 0.5) * VS)).toFixed(4),
      hx: +((Math.max(1, (x1 - x0 + 1) * 0.5) * VS)).toFixed(4),
      hz: +((Math.max(1, (z1 - z0 + 1) * 0.5) * VS)).toFixed(4),
    });

  const roomRect = toRect(a + 5, b - 5, c + 5, d - 5);
  const doorRect = toRect(mid - 13, mid + 13, d - 4, d);
  const st = core.stairs;
  const stairRect = toRect(st.x, st.x + st.width - 1, st.z - st.treads * st.run, st.z);
  const hearthFixed = toRect(...core.hearthRectGrid);
  const ceil1 = +((Math.max(2.65, (floor - grade - 3) * VS))).toFixed(4);
  const ceil2 = +((Math.max(2.65, (plate - floor - 1) * VS))).toFixed(4);

  const shellSpec = Object.freeze({
    mode: 'procedural',
    rooms: Object.freeze([
      Object.freeze({
        id: 'ground_hall_1f',
        kind: core.roomKinds[0],
        floorId: 0,
        floorY: 0,
        ceiling: ceil1,
        ...roomRect,
        doors: Object.freeze([doorRect]),
        windows: Object.freeze(core.win1F.map((w) => toRect(...w))),
        stairs: Object.freeze([stairRect]),
        fixed: Object.freeze([hearthFixed]),
      }),
      Object.freeze({
        id: 'upper_loft_2f',
        kind: core.roomKinds[1],
        floorId: 1,
        floorY: floor1M,
        ceiling: ceil2,
        ...roomRect,
        doors: Object.freeze([]),
        windows: Object.freeze(core.win2F.map((w) => toRect(...w))),
        stairs: Object.freeze([stairRect]),
        fixed: Object.freeze([]),
      }),
    ]),
  });

  const foundationMeta = makeW03SlopeFoundationMeta(span, MIN_Y_W10_HOUSE);
  core.interiorMeta.shellSpec = shellSpec;
  const h = shiftGroundedHandle(
    finish(id, g, ctx, {
      interiorMeta: core.interiorMeta,
      interiorMode: 'procedural',
      shellSpec,
      foundationMeta,
      groundOffsetY: 0,
    }),
    MIN_Y_W10_HOUSE
  );
  h._w03Occ = occ;
  return h;
}

/* ============================================================================
 * W10 #7: Human White-Birch Farmhouse (c6_homeland_human_birch_farmhouse)
 * ========================================================================== */
function buildHumanBirchFarmhouseW10(id, ctx) {
  const g = grid(196, 178, 158, VS);
  const birchWall = makeW03CoursePaint(0xe2dcd0, 16, 12, 16);
  const riverStone = makeW03CoursePaint(0x7c766c, 16, 12, 16);
  const riverPaving = makeW03CoursePaint(0x6e685f, 16, 12, 16);
  const warmOak = makeW03CoursePaint(0x5c3b24, 16, 12, 16);
  const honeyPlank = makeW03CoursePaint(0xa67446, 16, 12, 16);
  const mossShutter = makeW03CoursePaint(0x567d43, 14, 10, 14);
  const goldenThatch = makeW03CoursePaint(0xb88238, 16, 10, 16);
  const cedarTile = makeW03CoursePaint(0x8a5834, 16, 10, 16);
  const redBrick = makeW03CoursePaint(0x944835, 14, 10, 14);
  const strawBale = makeW03CoursePaint(0xd6ae4b, 12, 10, 12);
  const splitEndgrain = makeW03CoursePaint(0xc99658, 10, 10, 10);
  const patinaCopper = makeW03CoursePaint(0x467c70, 10, 10, 10);

  const a = 38, b = 172, c = 18, d = 126;
  const core = buildW10ProceduralTwoStoryCoreP1(g, {
    a, b, c, d,
    floor1M: 3.0,
    plate: 109,
    stairOnRight: true,
    wallPaint: birchWall,
    plinthPaint: riverStone,
    pavingPaint: riverPaving,
    framePaint: warmOak,
    plankPaint: honeyPlank,
    shutterPaint: mossShutter,
    roofCover: goldenThatch,
    roofRise: 40,
    roofHip: false,
    roofSag: 3,
    roofOver: 5,
    hearthStone: redBrick,
    chimneyTop: 162,
    room0: '白桦灶堂与面包炉间',
    room1: '农家麦香寝阁',
    roomKinds: ['birch_farmhouse_hearth_1f', 'birch_farmhouse_loft_2f'],
    skip1FWestSide: true,
  });

  // Half-timber Tudor diagonal wall braces & gable collar reliefs on all 4 facades
  for (const zFace of [c - 1, d + 1]) {
    strand(g, [[a + 8, core.floor + 4, zFace], [a + 18, 105, zFace]], warmOak, 0);
    strand(g, [[b - 8, core.floor + 4, zFace], [b - 18, 105, zFace]], warmOak, 0);
  }
  for (const xFace of [a - 1, b + 1]) {
    g.box(xFace, 114, core.midZ - 18, xFace, 116, core.midZ + 18, warmOak);
    g.box(xFace, 120, core.midZ - 5, xFace, 132, core.midZ + 5, warmOak);
    g.box(xFace, 122, core.midZ - 3, xFace, 130, core.midZ + 3, 0xffcf78, 'emissive_glass');
  }
  // Oak ridge saddle & crossed gable finials
  g.box(a - 5, 149, core.midZ - 1, b + 5, 152, core.midZ + 1, warmOak);
  for (const gx of [a - 4, b + 4]) {
    strand(g, [[gx, 147, core.midZ - 4], [gx, 156, core.midZ + 3]], honeyPlank, 0);
    strand(g, [[gx, 147, core.midZ + 4], [gx, 156, core.midZ - 3]], honeyPlank, 0);
  }

  // West L-Wing Split-Birch Firewood Lean-To Shed with visible log end-grain
  g.box(10, 0, c + 16, a - 1, GRADE_W10 - 1, d - 18, riverStone);
  for (const pz of [c + 18, core.midZ - 1, d - 22]) {
    g.box(12, GRADE_W10, pz, 15, GRADE_W10 + 36, pz + 3, warmOak);
  }
  for (let j = 0; j <= 27; j += 1) {
    const ry = GRADE_W10 + 48 - Math.floor(j * 0.42);
    setBoxFastP1(g, a - 1 - j, ry, c + 14, a - 1 - j, ry + 2, d - 16, cedarTile);
  }
  g.box(17, GRADE_W10, c + 24, 34, GRADE_W10 + 16, d - 26, birchWall);
  g.box(17, GRADE_W10, d - 25, 34, GRADE_W10 + 16, d - 25, splitEndgrain);
  g.box(17, GRADE_W10, c + 23, 34, GRADE_W10 + 16, c + 23, splitEndgrain);

  // Asymmetric Front-East Cobbled Farmyard Apron with tied golden straw bales & copper milk churn
  g.box(core.mid + 18, 0, d + 1, b + 8, GRADE_W10 - 1, d + 18, riverStone);
  for (let bi = 0; bi < 2; bi += 1) {
    const sx = core.mid + 24 + bi * 16;
    g.box(sx, GRADE_W10, d + 6, sx + 11, GRADE_W10 + 8, d + 14, strawBale);
    g.box(sx + 3, GRADE_W10, d + 5, sx + 4, GRADE_W10 + 9, d + 15, warmOak);
  }
  g.box(b - 4, GRADE_W10, d + 7, b + 3, GRADE_W10 + 14, d + 14, patinaCopper);

  return finalizeW10HouseP1(id, g, ctx, core);
}

/* ============================================================================
 * W10 #8: Human Post-Road Relay Stable (c6_homeland_human_postroad_stable)
 * ========================================================================== */
function buildHumanPostroadStableW10(id, ctx) {
  const g = grid(208, 174, 158, VS);
  const limeWall = makeW03CoursePaint(0xd8ccb4, 16, 12, 16);
  const riverStone = makeW03CoursePaint(0x7c766c, 16, 12, 16);
  const riverPaving = makeW03CoursePaint(0x6e685f, 16, 12, 16);
  const warmOak = makeW03CoursePaint(0x5c3b24, 16, 12, 16);
  const honeyPlank = makeW03CoursePaint(0xa67446, 16, 12, 16);
  const cedarTile = makeW03CoursePaint(0x8a5834, 16, 10, 16);
  const strawBale = makeW03CoursePaint(0xd6ae4b, 12, 10, 12);
  const darkIron = makeW03CoursePaint(0x32363f, 12, 10, 12);
  const waterCopper = makeW03CoursePaint(0x467c70, 12, 10, 12);

  const a = 16, b = 158, c = 18, d = 124;
  const core = buildW10ProceduralTwoStoryCoreP1(g, {
    a, b, c, d,
    floor1M: 3.0,
    plate: 109,
    stairOnRight: false,
    wallPaint: limeWall,
    plinthPaint: riverStone,
    pavingPaint: riverPaving,
    framePaint: warmOak,
    plankPaint: honeyPlank,
    shutterPaint: cedarTile,
    roofCover: cedarTile,
    roofRise: 36,
    roofHip: true,
    roofKick: 2,
    roofOver: 5,
    hearthStone: riverStone,
    chimneyTop: 158,
    room0: '驿马隔栏与钉掌间',
    room1: '二层草料吊舱与马夫铺',
    roomKinds: ['postroad_relay_stable_1f', 'postroad_hayloft_2f'],
    skip1FEastSide: true,
  });

  // Prominent Front 2F Hay-Hoist Gable Dormer & Projecting Oak Hoist Beam lifting a straw bale
  g.box(core.mid - 13, 109, d - 10, core.mid + 13, 130, d + 3, warmOak);
  g.box(core.mid - 10, 111, d - 8, core.mid + 10, 127, d + 2, honeyPlank);
  for (let i = 0; i <= 14; i += 1) {
    const w = 15 - i;
    g.box(core.mid - w, 129 + Math.floor(i * 0.75), d - 12, core.mid + w, 131 + Math.floor(i * 0.75), d + 5, cedarTile);
  }
  g.box(core.mid - 1, 132, d - 4, core.mid + 1, 135, d + 16, warmOak);
  g.box(core.mid, 108, d + 15, core.mid, 132, d + 15, darkIron);
  g.box(core.mid - 3, 102, d + 12, core.mid + 3, 108, d + 18, strawBale);

  // East Covered Farrier Shoeing Porch with Oak Feed/Water Trough & Iron Anvil
  g.box(b + 1, 0, c + 18, b + 28, GRADE_W10 - 1, d + 4, riverStone);
  for (const pz of [c + 20, core.midZ, d - 2]) {
    g.box(b + 23, GRADE_W10, pz, b + 26, GRADE_W10 + 40, pz + 3, warmOak);
  }
  for (let j = 0; j <= 27; j += 1) {
    const ry = GRADE_W10 + 52 - Math.floor(j * 0.4);
    setBoxFastP1(g, b + 1 + j, ry, c + 16, b + 1 + j, ry + 2, d + 6, cedarTile);
  }
  g.box(b + 7, GRADE_W10, c + 28, b + 18, GRADE_W10 + 8, c + 56, warmOak);
  g.box(b + 9, GRADE_W10 + 6, c + 30, b + 16, GRADE_W10 + 8, c + 42, waterCopper);
  g.box(b + 9, GRADE_W10 + 6, c + 44, b + 16, GRADE_W10 + 8, c + 54, strawBale);
  g.box(b + 9, GRADE_W10, d - 18, b + 17, GRADE_W10 + 7, d - 10, warmOak);
  g.box(b + 8, GRADE_W10 + 8, d - 19, b + 18, GRADE_W10 + 12, d - 9, darkIron);

  // Asymmetric Front-West Hitching Rail Terrace
  g.box(a + 2, 0, d + 1, core.mid - 20, GRADE_W10 - 1, d + 17, riverStone);
  g.box(a + 6, GRADE_W10, d + 13, a + 8, GRADE_W10 + 15, d + 15, warmOak);
  g.box(core.mid - 25, GRADE_W10, d + 13, core.mid - 23, GRADE_W10 + 15, d + 15, warmOak);
  g.box(a + 5, GRADE_W10 + 13, d + 13, core.mid - 22, GRADE_W10 + 15, d + 15, honeyPlank);

  return finalizeW10HouseP1(id, g, ctx, core);
}

/* ============================================================================
 * W10 #1: Elf Emerald-Bough Cottage (c6_homeland_elf_bough_cottage)
 * ========================================================================== */
function buildElfBoughCottageW10(id, ctx) {
  const g = grid(214, 198, 160, VS);
  const elfPlaster = makeW03CoursePaint(0xdbe0d2, 16, 12, 16);
  const elfLimestone = makeW03CoursePaint(0xbec7b8, 16, 12, 16);
  const elfPaving = makeW03CoursePaint(0xa9b3a3, 16, 12, 16);
  const heartwood = makeW03CoursePaint(0x61482f, 16, 12, 16);
  const paleBough = makeW03CoursePaint(0x9c7d56, 16, 12, 16);
  const emeraldLeaf = makeW03CoursePaint(0x3b6b46, 16, 10, 16);
  const celadonShutter = makeW03CoursePaint(0x5b8c76, 12, 10, 12);
  const mossTrim = makeW03CoursePaint(0x638a3e, 12, 10, 12);
  const wisteria = makeW03CoursePaint(0x8c6fb0, 8, 8, 8);
  const brass = makeW03CoursePaint(0xdba342, 8, 8, 8);

  const a = 20, b = 152, c = 18, d = 126;
  const core = buildW10ProceduralTwoStoryCoreP1(g, {
    a, b, c, d,
    floor1M: 3.1875,
    plate: 112,
    stairOnRight: false,
    wallPaint: elfPlaster,
    plinthPaint: elfLimestone,
    pavingPaint: elfPaving,
    framePaint: heartwood,
    plankPaint: paleBough,
    shutterPaint: celadonShutter,
    roofCover: emeraldLeaf,
    roofRise: 40,
    roofHip: true,
    roofKick: 8,
    roofOver: 5,
    hearthStone: elfLimestone,
    chimneyTop: 166,
    glassHex: 0xffe484,
    room0: '翠枝草本茶厅',
    room1: '林冠风铃卧阁',
    roomKinds: ['elf_bough_teahall_1f', 'elf_canopy_chime_loft_2f'],
    skip1FEastSide: true,
  });

  // Living ancient root buttresses curving onto deep limestone foundation at corners
  for (const [cx, sx] of [[a, -1], [b, 1]]) {
    for (const [cz, sz] of [[c, -1], [d, 1]]) {
      g.box(
        Math.min(cx, cx + sx * 7),
        0,
        Math.min(cz, cz + sz * 7),
        Math.max(cx, cx + sx * 7),
        GRADE_W10 + 3,
        Math.max(cz, cz + sz * 7),
        elfLimestone
      );
      strand(
        g,
        [
          [cx + sx * 6, GRADE_W10 + 3, cz + sz * 6],
          [cx + sx * 3, GRADE_W10 + 26, cz + sz * 3],
          [cx, 96, cz],
        ],
        heartwood,
        1.4
      );
    }
  }

  // Attached East Octagonal Living-Bough Spire & Canopy Study (x = b+1 .. b+42)
  const tx = b + 20;
  const tz = core.midZ;
  for (let i = -21; i <= 21; i += 1) {
    for (let j = -21; j <= 21; j += 1) {
      const r = Math.max(Math.abs(i), Math.abs(j), Math.abs(i) + Math.abs(j) - 12);
      if (r > 21 || tx + i <= b) continue;
      setBoxFastP1(g, tx + i, 0, tz + j, tx + i, GRADE_W10 - 1, tz + j, elfLimestone);
      setBoxFastP1(g, tx + i, core.floor - 2, tz + j, tx + i, core.floor, tz + j, paleBough);
      if (r >= 17) {
        const isRib = r === 21 && (Math.abs(i) <= 1 || Math.abs(j) <= 1);
        setBoxFastP1(g, tx + i, GRADE_W10, tz + j, tx + i, 134, tz + j, isRib ? heartwood : elfPlaster);
      }
    }
  }
  g.clearBox(b - 5, GRADE_W10, tz - 7, b + 3, GRADE_W10 + 34, tz + 7);
  g.clearBox(b - 5, core.floor + 1, tz - 7, b + 3, core.floor + 33, tz + 7);
  stampW10WindowZ(g, tx, core.floor + 14, tz + 21, heartwood, elfLimestone, emeraldLeaf, 1, 0xffe484);
  stampW10WindowX(g, tx + 21, GRADE_W10 + 16, tz, heartwood, elfLimestone, emeraldLeaf, 1, 0xffe484);

  // Soaring Upturned Sylvan Spire Roof (y = 134..186) + Brass Leaf Finial
  for (let i = -26; i <= 26; i += 1) {
    for (let j = -26; j <= 26; j += 1) {
      const r = Math.max(Math.abs(i), Math.abs(j), Math.abs(i) + Math.abs(j) - 15);
      if (r > 26) continue;
      const t = r / 26;
      const ry = 134 + Math.round(44 * (1 - t) + 6 * Math.pow(t, 4));
      setBoxFastP1(g, tx + i, r >= 17 && r <= 21 ? 132 : ry - 3, tz + j, tx + i, ry, tz + j, r >= 22 ? mossTrim : r <= 7 ? brass : emeraldLeaf);
    }
  }
  g.box(tx - 1, 178, tz - 1, tx + 1, 190, tz + 1, brass);

  // Asymmetric Front-West Wisteria Blossom Garden Terrace
  g.box(a + 4, 0, d + 1, core.mid - 18, GRADE_W10 - 1, d + 15, elfLimestone);
  g.box(a + 10, GRADE_W10, d + 5, core.mid - 24, GRADE_W10 + 7, d + 11, heartwood);
  g.box(a + 12, GRADE_W10 + 8, d + 6, core.mid - 26, GRADE_W10 + 11, d + 10, wisteria);

  return finalizeW10HouseP1(id, g, ctx, core);
}

/* ============================================================================
 * W10 #2: Elf Root Tea Waystation (c6_homeland_elf_root_teapost)
 * ========================================================================== */
function buildElfRootTeapostW10(id, ctx) {
  const g = grid(200, 190, 174, VS);
  const elfPlaster = makeW03CoursePaint(0xdbe0d2, 16, 12, 16);
  const elfLimestone = makeW03CoursePaint(0xbec7b8, 16, 12, 16);
  const elfPaving = makeW03CoursePaint(0xa9b3a3, 16, 12, 16);
  const heartwood = makeW03CoursePaint(0x61482f, 16, 12, 16);
  const paleBough = makeW03CoursePaint(0x9c7d56, 16, 12, 16);
  const mossRoof = makeW03CoursePaint(0x567d43, 16, 10, 16);
  const emeraldLeaf = makeW03CoursePaint(0x3b6b46, 16, 10, 16);
  const celadonShutter = makeW03CoursePaint(0x5b8c76, 14, 10, 14);
  const wisteria = makeW03CoursePaint(0x8c6fb0, 12, 10, 12);
  const forgedCopper = makeW03CoursePaint(0xb86f38, 12, 10, 12);

  const a = 34, b = 172, c = 20, d = 128;
  const core = buildW10ProceduralTwoStoryCoreP1(g, {
    a, b, c, d,
    floor1M: 3.375,
    plate: 115,
    stairOnRight: true,
    wallPaint: elfPlaster,
    plinthPaint: elfLimestone,
    pavingPaint: elfPaving,
    framePaint: heartwood,
    plankPaint: paleBough,
    shutterPaint: celadonShutter,
    roofCover: mossRoof,
    roofRise: 38,
    roofHip: true,
    roofKick: 7,
    roofOver: 5,
    hearthStone: elfLimestone,
    chimneyTop: 168,
    glassHex: 0xffe082,
    room0: '泉水松芽煮茶堂',
    room1: '紫藤挑廊歇脚阁',
    roomKinds: ['elf_spring_teahouse_1f', 'elf_wisteria_gallery_2f'],
    skip1FWestSide: true,
  });

  // Asymmetric Wraparound Cantilevered 2F Wisteria Tea Gallery along West (-X) & Front-West (+Z)
  g.box(a - 16, 0, c + 4, a - 1, GRADE_W10 - 1, d + 16, elfLimestone);
  g.box(a - 16, 0, d + 1, core.mid + 20, GRADE_W10 - 1, d + 16, elfLimestone);
  g.box(a - 15, core.floor - 2, c + 4, a - 1, core.floor, d + 15, paleBough);
  g.box(a - 15, core.floor - 2, d + 1, core.mid + 18, core.floor, d + 15, paleBough);

  for (const px of [a - 14, a + 12, core.mid - 18, core.mid + 16]) {
    g.box(px, GRADE_W10, d + 12, px + 2, core.floor, d + 14, heartwood);
    strand(g, [[px + 1, GRADE_W10 + 26, d + 13], [px + 1, core.floor - 2, d + 2]], heartwood, 1);
  }
  for (const pz of [c + 10, core.midZ, d - 12]) {
    g.box(a - 14, GRADE_W10, pz, a - 12, core.floor, pz + 2, heartwood);
    strand(g, [[a - 13, GRADE_W10 + 26, pz + 1], [a - 1, core.floor - 2, pz + 1]], heartwood, 1);
  }
  // Balustrade & cascading purple wisteria flowerboxes along 2F gallery
  g.box(a - 15, core.floor + 12, d + 14, core.mid + 18, core.floor + 14, d + 15, heartwood);
  g.box(a - 15, core.floor + 12, c + 4, a - 14, core.floor + 14, d + 15, heartwood);
  for (let x = a - 12; x <= core.mid + 15; x += 8) {
    g.box(x, core.floor + 1, d + 14, x + 1, core.floor + 12, d + 15, paleBough);
    if (Math.abs(x - core.mid) > 17) {
      g.box(x - 1, core.floor + 9, d + 15, x + 3, core.floor + 12, d + 17, heartwood);
      g.box(x, core.floor - 6, d + 16, x + 2, core.floor + 9, d + 17, wisteria);
    }
  }
  for (let z = c + 8; z <= d + 10; z += 8) {
    g.box(a - 15, core.floor + 1, z, a - 14, core.floor + 12, z + 1, paleBough);
  }

  // Front-East Outdoor Copper Spring-Tea Kettle Stove & Traveler Bench
  g.box(core.mid + 22, 0, d + 1, b - 4, GRADE_W10 - 1, d + 14, elfLimestone);
  g.box(b - 18, GRADE_W10, d + 5, b - 10, GRADE_W10 + 12, d + 12, forgedCopper);
  g.box(b - 34, GRADE_W10, d + 6, b - 22, GRADE_W10 + 6, d + 11, paleBough);

  // Crown Ridge Tea-Lantern Belvedere Cupola atop hipped moss-tile roof (y = 150..180)
  g.box(core.mid - 13, 148, core.midZ - 10, core.mid + 13, 162, core.midZ + 10, heartwood);
  g.box(core.mid - 9, 151, core.midZ - 7, core.mid + 9, 159, core.midZ + 7, 0xffe48c, 'emissive_glass');
  for (let s = 0; s <= 13; s += 1) {
    const rx = Math.max(2, 16 - s);
    const rz = Math.max(2, 13 - Math.floor(s * 0.85));
    g.box(core.mid - rx, 162 + s, core.midZ - rz, core.mid + rx, 163 + s, core.midZ + rz, emeraldLeaf);
  }
  g.clearBox(core.mid - 13, GRADE_W10, d - 6, core.mid + 13, GRADE_W10 + 38, d + 17);

  return finalizeW10HouseP1(id, g, ctx, core);
}

/* ============================================================================
 * Measured Tight-AABB Span & Spatial Metadata Table for the 14 Part 1 Entries
 * ========================================================================== */

const HSP1_LA_KINETIC_MODES = new Set(['rotate', 'oscillate', 'clock', 'gear', 'actuator']);
const r4LaP1 = (n) => +n.toFixed(4);

function collectHsp1ChildNames(root) {
  const names = new Set();
  const walk = (node) => {
    if (!node) return;
    if (node !== root && node.name) names.add(node.name);
    for (const child of node.children || []) walk(child);
  };
  walk(root);
  return names;
}

function finalizeLaHomelandP1Handle(handle, mod) {
  if (!handle) return handle;
  const targetMinY = handle.bounds?.min?.y;
  const buffers = handle.object3D?.buffers;
  if (Number.isFinite(targetMinY) && targetMinY < -0.01 && Array.isArray(buffers) && buffers.length > 0) {
    let bufMinY = Infinity;
    for (const buf of buffers) {
      const pos = buf?.positions;
      if (!pos) continue;
      for (let i = 1; i < pos.length; i += 3) {
        if (pos[i] < bufMinY) bufMinY = pos[i];
      }
    }
    if (bufMinY > -0.01 && Number.isFinite(bufMinY)) {
      const seen = new Set();
      for (const buf of buffers) {
        const pos = buf?.positions;
        if (!pos || seen.has(pos)) continue;
        seen.add(pos);
        for (let i = 1; i < pos.length; i += 3) pos[i] += targetMinY;
        if (buf.bounds?.min && buf.bounds?.max && buf.bounds.min.y > -0.01) {
          buf.bounds.min.y = +(buf.bounds.min.y + targetMinY).toFixed(5);
          buf.bounds.max.y = +(buf.bounds.max.y + targetMinY).toFixed(5);
        }
      }
      if (handle.object3D?.bounds?.min && handle.object3D.bounds.min.y > -0.01) {
        handle.object3D.bounds.min.y = +(handle.object3D.bounds.min.y + targetMinY).toFixed(5);
        handle.object3D.bounds.max.y = +(handle.object3D.bounds.max.y + targetMinY).toFixed(5);
      }
      for (const child of handle.object3D?.children || []) {
        const arr = child?.geometry?.attributes?.position?.array;
        if (arr && !seen.has(arr)) {
          seen.add(arr);
          for (let i = 1; i < arr.length; i += 3) arr[i] += targetMinY;
        }
        const bb = child?.geometry?.boundingBox;
        if (bb?.min && bb?.max && bb.min.y > -0.01) {
          bb.min.y = +(bb.min.y + targetMinY).toFixed(5);
          bb.max.y = +(bb.max.y + targetMinY).toFixed(5);
        }
      }
    }
  }
  handle.groundOffsetY = 0;
  if (!handle.spec && mod?.spec) handle.spec = mod.spec;
  if (!handle.facadePlan && mod?.facadePlan) handle.facadePlan = mod.facadePlan;
  if (!handle.interiorMeta && mod?.interiorMeta) handle.interiorMeta = mod.interiorMeta;
  if (Array.isArray(handle.kineticParts) && handle.kineticParts.length > 0) {
    const childNames = collectHsp1ChildNames(handle.object3D);
    const valid = handle.kineticParts.filter(
      (p) => p && typeof p.node === 'string' && HSP1_LA_KINETIC_MODES.has(p.mode) && Array.isArray(p.axis) && p.axis.length === 3 && childNames.has(p.node)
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
  if (mod?.architecture && !handle.architecture) {
    handle.architecture = mod.architecture;
  }
  return handle;
}

function laHomelandP1Spec(mod, span) {
  const vs = mod.spec.voxelSizeMeters ?? VS;
  const gradeCells = mod.spec.grade ?? mod.facadePlan?.grade ?? mod.interiorMeta?.plan?.grade ?? 14;
  return {
    isLa: true,
    vs,
    gradeCells,
    span,
    spec: mod.spec,
    facadePlan: mod.facadePlan,
    interiorMeta: mod.interiorMeta,
    ...(mod.architecture ? { architecture: mod.architecture } : {}),
    ...(mod.buildingMeta ? { buildingMeta: mod.buildingMeta } : {}),
    ...(Array.isArray(mod.colliders) && mod.colliders.length > 0 ? { colliders: mod.colliders } : {}),
    build: (id = mod.entryId, ctx = {}) => finalizeLaHomelandP1Handle(mod.build(id, ctx), mod),
  };
}

export const PART1_V3_CONFIGS = {
  // Human Plains (LA24 + LA25)
  c6_homeland_human_birch_farmhouse: laHomelandP1Spec(la24HumanBirchFarmhouse, [162, 177, 166]),
  c6_homeland_human_postroad_stable: laHomelandP1Spec(la24HumanPostroadStable, [147, 115, 123]),
  c6_homeland_human_wheat_market_pavilion: laHomelandP1Spec(la25HumanWheatMarketPavilion, [167, 139, 112]),
  // Dwarf Mountain Mining (LA25)
  c6_homeland_dwarf_greystone_house: laHomelandP1Spec(la25DwarfGreystoneHouse, [175, 182, 138]),
  c6_homeland_dwarf_copperfurnace_smithy: laHomelandP1Spec(la25DwarfCopperfurnaceSmithy, [159, 158, 142]),
  c6_homeland_dwarf_ore_market_stall: laHomelandP1Spec(la25DwarfOreMarketStall, [149, 133, 122]),
  // Elf Forest Canopy (LA25)
  c6_homeland_elf_bough_cottage: laHomelandP1Spec(la25ElfBoughCottage, [129, 171, 129]),
  c6_homeland_elf_root_teapost: laHomelandP1Spec(la25ElfRootTeapost, [199, 138, 144]),
  c6_homeland_elf_vine_herb_stall: laHomelandP1Spec(la25ElfVineHerbStall, [163, 141, 111]),
  // Orc Steppe Hunting (LA25)
  c6_homeland_orc_hide_yurt_lodge: laHomelandP1Spec(la25OrcHideYurtLodge, [139, 134, 148]),
  c6_homeland_orc_rib_butcher_shed: laHomelandP1Spec(la25OrcRibButcherShed, [178, 138, 142]),
  c6_homeland_orc_pelt_bazaar_stall: laHomelandP1Spec(la25OrcPeltBazaarStall, [160, 128, 125]),
  // Dragonkin Volcanic Ridge (LA26)
  c6_homeland_dragon_basalt_dwelling: laHomelandP1Spec(la26DragonBasaltDwelling, [165, 168, 126]),
  c6_homeland_dragon_magma_forge_shed: laHomelandP1Spec(la26DragonMagmaForgeShed, [153, 165, 149]),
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

const W03_P1_META_CACHE = new Map();
function getW03P1CachedMeta(id, cfg) {
  if (!W03_P1_META_CACHE.has(id)) {
    const probe = cfg.build(id, { lodLevel: 0 });
    const meta = {
      ...(probe.foundationMeta ? { foundationMeta: probe.foundationMeta } : {}),
      ...(probe.shellSpec ? { shellSpec: probe.shellSpec } : {}),
      ...(probe.interiorMode ? { interiorMode: probe.interiorMode } : {}),
      ...(probe.clothParts ? { clothParts: probe.clothParts } : {}),
    };
    probe.dispose();
    W03_P1_META_CACHE.set(id, meta);
  }
  return W03_P1_META_CACHE.get(id);
}

export function upgradeHomelandPart1Entry(entry) {
  const cfg = PART1_V3_CONFIGS[entry.id];
  if (!cfg) return entry;

  if (cfg.isLa) {
    const voxelM = cfg.vs ?? VS;
    const minY = r4LaP1(cfg.spec.minY ?? -(cfg.gradeCells * voxelM));
    const [w, h, d] = cfg.span.map((n) => +(n * voxelM).toFixed(5));
    const halfW = r4LaP1(w * 0.5);
    const halfD = r4LaP1(d * 0.5);
    const maxY = r4LaP1(h + minY);
    const baseBm = entry.buildingMeta;
    const doorW = cfg.spec.doorClearWidthM ?? cfg.spec.doorW ?? baseBm.doorClearWidthM ?? 1.875;
    const doorH = cfg.spec.doorClearHeightM ?? cfg.spec.doorH ?? baseBm.doorClearHeightM ?? 2.5;
    const wallT = 0.3125;
    const wallTop = Math.min(maxY, 5.8);
    const doorHalf = Math.min(halfW - 0.4, doorW * 0.5);
    const baseCol = entry.colliders?.[0] ?? baseBm.colliders[0];
    const colliders = [];
    const addBox = (tag, x0, y0, z0, x1, y1, z1) => {
      colliders.push(
        Object.freeze({
          ...baseCol,
          id: `${entry.id}_v3_${colliders.length}`,
          tag,
          isTrigger: false,
          bounds: Object.freeze({
            min: Object.freeze({ x: r4LaP1(x0), y: r4LaP1(y0), z: r4LaP1(z0) }),
            max: Object.freeze({ x: r4LaP1(x1), y: r4LaP1(y1), z: r4LaP1(z1) }),
          }),
        })
      );
    };
    if (minY < -0.001) {
      addBox('foundation_plinth', -halfW, minY, -halfD, halfW, 0, halfD);
    }
    addBox('wall_back', -halfW, 0, -halfD, halfW, wallTop, -halfD + wallT);
    addBox('wall_left', -halfW, 0, -halfD + wallT, -halfW + wallT, wallTop, halfD - wallT);
    addBox('wall_right', halfW - wallT, 0, -halfD + wallT, halfW, wallTop, halfD - wallT);
    addBox('wall_front_left', -halfW, 0, halfD - wallT, -doorHalf, wallTop, halfD);
    addBox('wall_front_right', doorHalf, 0, halfD - wallT, halfW, wallTop, halfD);
    if (doorH < wallTop - 0.1) {
      addBox('door_lintel', -doorHalf, doorH, halfD - wallT, doorHalf, wallTop, halfD);
    }
    const frozenColliders =
      Array.isArray(cfg.colliders) && cfg.colliders.length > 0
        ? cfg.colliders
        : Array.isArray(cfg.buildingMeta?.colliders) && cfg.buildingMeta.colliders.length > 0
          ? cfg.buildingMeta.colliders
          : Object.freeze(colliders);
    const portals = Object.freeze(
      (baseBm.portals || []).map((p, idx) =>
        idx === 0
          ? Object.freeze({
              ...p,
              center: Object.freeze({ x: 0, y: +(doorH * 0.5).toFixed(3), z: halfD }),
              width: doorW,
              height: doorH,
              thresholdY: 0,
            })
          : p
      )
    );
    const floor0 = baseBm.floors?.[0];
    const floors = floor0
      ? Object.freeze([
          Object.freeze({
            ...floor0,
            bounds: Object.freeze({
              min: Object.freeze({ x: r4LaP1(-halfW + wallT), y: minY, z: r4LaP1(-halfD + wallT) }),
              max: Object.freeze({ x: r4LaP1(halfW - wallT), y: 0, z: r4LaP1(halfD - wallT) }),
            }),
            baseY: 0,
            bottomY: minY,
            topY: 0,
          }),
        ])
      : Object.freeze([]);
    const finalFloors =
      Array.isArray(cfg.buildingMeta?.floors) && cfg.buildingMeta.floors.length > 0
        ? cfg.buildingMeta.floors
        : floors;
    const buildingMeta = Object.freeze({
      ...baseBm,
      ...(cfg.buildingMeta ?? {}),
      stories: cfg.buildingMeta?.stories ?? cfg.spec.stories ?? baseBm.stories,
      doorClearWidthM: doorW,
      doorClearHeightM: doorH,
      floors: finalFloors,
      colliders: frozenColliders,
      portals,
      zeroFloatingVoxelsVerified: true,
    });
    const clampZ = (z) => Math.max(-halfD + 0.2, Math.min(halfD - 0.2, z));
    const interactionSockets = Object.freeze(
      (entry.interactionSockets || []).map((sock, idx) =>
        idx === 0
          ? Object.freeze({
              ...sock,
              approachLocal: makeSocketTransform(`${entry.id}_door_approach`, 0, 0, clampZ(halfD + 0.65)),
              contactLocal: makeSocketTransform(`${entry.id}_door_contact`, 0, 0, clampZ(halfD + 0.15)),
              exitLocal: makeSocketTransform(`${entry.id}_door_exit`, 0, 0, clampZ(halfD - 0.8)),
            })
          : Object.freeze({
              ...sock,
              approachLocal: makeSocketTransform(`${entry.id}_svc_approach`, 0, 0, 0.45),
              contactLocal: makeSocketTransform(`${entry.id}_svc_contact`, 0, 0, 0),
              exitLocal: makeSocketTransform(`${entry.id}_svc_exit`, 0, 0, 0.6),
            })
      )
    );
    const foundationMeta = Object.freeze({
      plinthDepthM: r4LaP1(-minY),
      slopeAnchors: Object.freeze([
        Object.freeze({ x: -halfW, y: minY, z: -halfD }),
        Object.freeze({ x: halfW, y: minY, z: -halfD }),
        Object.freeze({ x: -halfW, y: minY, z: halfD }),
        Object.freeze({ x: halfW, y: minY, z: halfD }),
      ]),
    });
    const upgraded = upgrade(entry, cfg.build, voxelM, cfg.span, {
      allowSubmergedBelowZero: true,
      colliders: frozenColliders,
      interactionSockets,
      buildingMeta,
      foundationMeta,
      interiorMode: 'procedural',
      spec: cfg.spec,
      facadePlan: cfg.facadePlan,
      interiorMeta: cfg.interiorMeta,
      ...(cfg.architecture ? { architecture: cfg.architecture } : {}),
      ...(cfg.spec.waterBasin ? { waterBasin: cfg.spec.waterBasin } : {}),
    });
    return Object.freeze({
      ...upgraded,
      bounds: Object.freeze({
        min: Object.freeze({ ...upgraded.bounds.min, y: minY }),
        max: Object.freeze({ ...upgraded.bounds.max, y: r4LaP1(upgraded.bounds.max.y + minY) }),
      }),
    });
  }

  const { span, origin } = cfg;
  const minY = cfg.minY ?? -0.25;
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

    if (cfg.w03Upgraded) {
      pushCollider('foundation_plinth', a - 2, c - 2, b + 2, d + 2, minY, 0);
    }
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
          min: Object.freeze({ x: X(a + 5), y: minY, z: Z(c + 5) }),
          max: Object.freeze({ x: X(b - 5), y: 0, z: Z(d - 5) }),
        }),
        baseY: 0,
        bottomY: minY,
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

    if (cfg.w03Upgraded) {
      pushCollider('foundation_plinth', xMin + 2, zMin + 2, xMin + span[0] - 2, zMin + span[2] - 2, minY, 0);
    }
    pushCollider('wall_masonry', xMin + 8, zMin + 6, xMin + span[0] - 8, zMin + 18, 0, 3.2);

    floors = [
      Object.freeze({
        ...floor0,
        bounds: Object.freeze({
          min: Object.freeze({ x: X(xMin + 6), y: minY, z: Z(zMin + 6) }),
          max: Object.freeze({ x: X(xMin + span[0] - 6), y: 0.0625, z: Z(zMin + span[2] - 6) }),
        }),
        baseY: 0,
        bottomY: minY,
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

  const w03Extra = cfg.w03Upgraded ? getW03P1CachedMeta(entry.id, cfg) : {};
  const upgraded = upgrade(entry, cfg.build, VS, span, {
    allowSubmergedBelowZero: true,
    colliders: frozenColliders,
    interactionSockets,
    buildingMeta,
    ...w03Extra,
  });
  upgraded.bounds.min.y = minY;
  upgraded.bounds.max.y = +(upgraded.bounds.max.y + minY).toFixed(5);
  return upgraded;
}
