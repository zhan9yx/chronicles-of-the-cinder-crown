/**
 * @file src/content/packs/buildings_rural/homeland_micro_villages_b/mastercraftPart1.js
 * Session 2 Voxel V3 Wave 02 (Carbon-07) full-pack 24/24 mastercraft builders for
 * `pack_c7_homeland_micro_villages_b` at 1.75m human-scale architectural precision.
 *
 * Covers all 8 sub-race & secret-realm homeland groups (24 distinct silhouettes, 0 sibling clones):
 *  1. Drow Underdark:
 *     - `c7_homeb_drow_fungal_stonehouse`          (2-story `house`)
 *     - `c7_homeb_drow_silk_weaving_shed`          (`plaza_pavilion_stall`)
 *     - `c7_homeb_drow_glowcap_waypavilion`        (`plaza_pavilion_stall`)
 *  2. Duergar Deep-Forge:
 *     - `c7_homeb_duergar_blackstone_kiln`         (2-story `house`)
 *     - `c7_homeb_duergar_rail_ore_depot`          (`plaza_pavilion_stall`)
 *     - `c7_homeb_duergar_quench_hammer_forge`     (`plaza_pavilion_stall`)
 *  3. Gnome Clockwork:
 *     - `c7_homeb_gnome_cogwheel_horology`         (2-story `house`)
 *     - `c7_homeb_gnome_clockdrive_test_shed`      (`plaza_pavilion_stall`)
 *     - `c7_homeb_gnome_brass_pipe_organ_house`    (2-story `house`)
 *  4. Halfling River-Vale:
 *     - `c7_homeb_halfling_turf_archdoor_cot`      (2-story `house`)
 *     - `c7_homeb_halfling_thatch_jam_kitchen`     (2-story `house`)
 *     - `c7_homeb_halfling_creek_grist_cot`        (2-story `house`)
 *  5. Tiefling Cinder-Vein:
 *     - `c7_homeb_tiefling_darkiron_spire_house`   (2-story `house`)
 *     - `c7_homeb_tiefling_crimson_elixir_lab`     (2-story `house`)
 *     - `c7_homeb_tiefling_cinder_spice_tavern`    (2-story grand `house`, `hall=true` >=10x8m)
 *  6. Lizardfolk Marsh:
 *     - `c7_homeb_lizardfolk_stilted_reed_lodge`   (2-story `house`)
 *     - `c7_homeb_lizardfolk_smokefish_bamboo_hut` (`plaza_pavilion_stall`, restored human-scale)
 *     - `c7_homeb_lizardfolk_fen_dugout_landing`   (`bridge_aqueduct`)
 *  7. Catfolk Canopy:
 *     - `c7_homeb_catfolk_canopy_walkway_house`    (2-story `house`)
 *     - `c7_homeb_catfolk_rattan_fish_terrace`     (`plaza_pavilion_stall`, restored human-scale)
 *     - `c7_homeb_catfolk_treetop_lookout_lodge`   (2-story `house`)
 *  8. Ridgeborn & Woodland Giantkin:
 *     - `c7_homeb_ridgeborn_boulder_windbreak_hall`(2-story grand `house`, `hall=true` >=10x8m)
 *     - `c7_homeb_giantkin_cedar_longhall`         (2-story grand `house`, `hall=true` >=10x8m)
 *     - `c7_homeb_giantkin_mossstone_sheepfold`    (`plaza_pavilion_stall`)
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
import * as la22HomebGnomeCogwheelHorology from './la22_homeb_gnome_cogwheel_horology.js';
import * as la22HomebDrowFungalStonehouse from './la22_homeb_drow_fungal_stonehouse.js';
import * as la22HomebDrowSilkWeavingShed from './la22_homeb_drow_silk_weaving_shed.js';
import * as la22HomebDrowGlowcapWaypavilion from './la22_homeb_drow_glowcap_waypavilion.js';
import * as la22HomebDuergarBlackstoneKiln from './la22_homeb_duergar_blackstone_kiln.js';
import * as la22HomebDuergarRailOreDepot from './la22_homeb_duergar_rail_ore_depot.js';
import * as la23HomebDuergarQuenchHammerForge from './la23_homeb_duergar_quench_hammer_forge.js';
import * as la23HomebGnomeClockdriveTestShed from './la23_homeb_gnome_clockdrive_test_shed.js';
import * as la23HomebGnomeBrassPipeOrganHouse from './la23_homeb_gnome_brass_pipe_organ_house.js';
import * as la23HomebHalflingTurfArchdoorCot from './la23_homeb_halfling_turf_archdoor_cot.js';
import * as la23HomebHalflingThatchJamKitchen from './la23_homeb_halfling_thatch_jam_kitchen.js';
import * as la23HomebHalflingCreekGristCot from './la23_homeb_halfling_creek_grist_cot.js';
import * as la23HomebTieflingDarkironSpireHouse from './la23_homeb_tiefling_darkiron_spire_house.js';
import * as la23HomebTieflingCrimsonElixirLab from './la23_homeb_tiefling_crimson_elixir_lab.js';
import * as la23HomebTieflingCinderSpiceTavern from './la23_homeb_tiefling_cinder_spice_tavern.js';
import * as la23HomebLizardfolkStiltedReedLodge from './la23_homeb_lizardfolk_stilted_reed_lodge.js';
import * as la24LizardfolkSmokefishBambooHut from './la24_lizardfolk_smokefish_bamboo_hut.js';
import * as la24LizardfolkFenDugoutLanding from './la24_lizardfolk_fen_dugout_landing.js';
import * as la24CatfolkCanopyWalkwayHouse from './la24_catfolk_canopy_walkway_house.js';
import * as la24CatfolkRattanFishTerrace from './la24_catfolk_rattan_fish_terrace.js';
import * as la24CatfolkTreetopLookoutLodge from './la24_catfolk_treetop_lookout_lodge.js';
import * as la24RidgebornBoulderWindbreakHall from './la24_ridgeborn_boulder_windbreak_hall.js';
import * as la24GiantkinCedarLonghall from './la24_giantkin_cedar_longhall.js';
import * as la24GiantkinMossstoneSheepfold from './la24_giantkin_mossstone_sheepfold.js';

const VS = 1 / 16; // 0.0625m
const GRADE = 4;   // y = 4 -> world y = 0.0m after -0.25m foundation shift

function masonry(baseHex) {
  const wall = paint('ashlar', baseHex);
  const bed = paint('tile', baseHex);
  return (x, y, z) => (y % 5 === 0 ? bed(x, y, z) : wall(x, y, z));
}

function slab(baseHex) {
  return paint('tile', baseHex);
}

const MAT = {
  // Shared timber, thatch & metals
  oakDark: paint('timber', 0x563724),
  oakWarm: paint('timber', 0x7c5133),
  plankHoney: paint('timber', 0xaa7446),
  cedarRed: paint('timber', 0x85492f),
  cedarEnd: paint('endgrain', 0xc68a53),
  bambooGreen: paint('timber', 0x6b9848),
  bambooAged: paint('timber', 0x9c8852),
  rattanWeave: paint('thatch', 0xc29b5b),
  reedThatch: paint('thatch', 0xa88644),
  wheatThatch: paint('thatch', 0xc69846),
  turfRoof: slab(0x4c803b),
  turfBright: slab(0x699e44),
  mossDeep: slab(0x365c33),
  creamSilk: paint('silk', 0xe8dec9),
  crimsonSilk: paint('silk', 0xa82e34),
  goldSilk: paint('silk', 0xd6a23e),
  tealSilk: paint('silk', 0x3b787c),
  violetSilk: paint('silk', 0x674894),
  spiderSilk: paint('silk', 0xdde3ee),
  darkIron: paint('metal', 0x2a2b33),
  forgedIron: paint('metal', 0x454854),
  rustIron: paint('metal', 0x6e4232),
  brass: paint('metal', 0xdca53f),
  copper: paint('metal', 0xb66837),
  patinaCopper: slab(0x43736b),
  veinsilver: paint('metal', 0x9ab2c9),

  // Drow Underdark
  drowSlate: masonry(0x43475e),
  drowDark: masonry(0x2e3142),
  drowPaving: slab(0x4e536e),
  fungalViolet: slab(0x573d80),
  fungalIndigo: slab(0x3f4c7a),
  fungalGill: slab(0x7c62ad),
  fungalCyan: slab(0x439c98),

  // Duergar Deep-Forge
  basaltWall: masonry(0x454852),
  basaltDark: masonry(0x2d3038),
  basaltPaving: slab(0x50545e),
  firebrick: masonry(0x8c442f),
  slagOre: slab(0x684b5c),

  // Gnome Clockwork
  gnomePlaster: paint('plaster', 0xe5dbc8),
  gnomeStone: masonry(0x767d8a),
  gnomePaving: slab(0x888176),
  gnomeSlate: slab(0x3f5869),

  // Halfling River-Vale
  shirePlaster: paint('plaster', 0xede4d0),
  shireCobble: masonry(0x7e796e),
  shireBrick: masonry(0x9e5442),
  shirePaving: slab(0x96856d),
  pineShutter: paint('timber', 0x3c6e4b),

  // Tiefling Cinder-Vein
  cinderBrick: masonry(0x9e4940),
  cinderPlaster: paint('plaster', 0xc99c84),
  cinderDark: masonry(0x3b2e32),
  cinderPaving: slab(0x6e504b),
  obsidianTile: slab(0x2d2b34),

  // Lizardfolk & Catfolk
  marshMud: slab(0x46543e),
  marshWater: slab(0x387c8a),
  smokedFish: paint('glaze', 0xc46b2d),
  canopyLeaf: slab(0x3d7343),
  barkWood: paint('timber', 0x4d3626),

  // Ridgeborn & Giantkin
  highlandGranite: masonry(0x7c8085),
  boulderGrey: masonry(0x61666b),
  highlandSlate: slab(0x485059),
  highlandPaving: slab(0x6c706b),
  woolBale: paint('plaster', 0xe8e3d5),
};

function disc(g, cx, cz, y0, y1, rOut, rIn, color, mat = 1) {
  const r2 = rOut * rOut;
  const in2 = rIn > 0 ? rIn * rIn : -1;
  const x0 = Math.max(0, Math.floor(cx - rOut));
  const x1 = Math.min(g.dimX - 1, Math.ceil(cx + rOut));
  const z0 = Math.max(0, Math.floor(cz - rOut));
  const z1 = Math.min(g.dimZ - 1, Math.ceil(cz + rOut));
  for (let z = z0; z <= z1; z += 1) {
    const dz = z - cz;
    for (let x = x0; x <= x1; x += 1) {
      const d2 = (x - cx) * (x - cx) + dz * dz;
      if (d2 <= r2 && d2 >= in2) g.box(x, y0, z, x, y1, z, color, mat);
    }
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

function finalizeHouse(id, g, ctx, interiorMeta, vs = VS) {
  g.pruneFloatingVoxels({ policy: 'ground' });
  const h = finish(id, g, ctx, { interiorMeta, groundOffsetY: 0 });
  return shiftGroundedHandle(h, -(GRADE * vs));
}

function finalizeCivic(id, g, ctx, civicStructureMeta) {
  g.pruneFloatingVoxels({ policy: 'ground' });
  return finish(id, g, ctx, { civicStructureMeta });
}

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
 * Stamps a full V3 two-story enterable house core (`house()` compliant: 2 slabs >=82%,
 * 16..18-tread straight stair with >=2.0m clear headroom, 5-cell thick walls, recessed
 * 4-facade windows, interior rooms, hearth, upper beds, unobstructed 27x38 doorway,
 * and `lockRoof` airtight eave closure).
 */
function stampTwoStoryCore(g, cfg) {
  const {
    a,
    b,
    c,
    d,
    vs = VS,
    treads = 16,
    plate = 96,
    wallPaint,
    plinthPaint,
    framePaint,
    floorPaint = MAT.plankHoney,
    pavingPaint = MAT.shirePaving,
    shutterPaint = MAT.oakWarm,
    roofCover,
    roofRise = 38,
    roofHip = false,
    roofKick = 0,
    roofSag = 0,
    roofOver = 7,
    hearthStone = plinthPaint,
    chimneyTop = 148,
    bedSilk = MAT.tealSilk,
    glassHex = 0xffcf78,
    lampHex = 0xffc857,
    room0 = '堂屋与工坊',
    room1 = '二层寝阁',
  } = cfg;

  const mid = Math.floor((a + b) / 2);
  const floor1M = +(treads * 3 * vs).toFixed(5);
  const floor = GRADE + treads * 3 - 1;
  const stairs = {
    x: a + 9,
    z: d - 15,
    width: 18,
    treads,
    run: 5,
    rise: 3,
  };
  const { x: sx, z: sz } = stairs;

  // 1. Ground apron & slab (y=0..3) + Upper floor slab (y=floor-2..floor) + joists
  g.box(a - 3, 0, c - 3, b + 3, GRADE - 1, d + 3, pavingPaint);
  g.box(a + 4, 0, c + 4, b - 4, GRADE - 1, d - 4, floorPaint);
  g.box(a, floor - 2, c, b, floor, d, MAT.plankHoney);
  for (let z = c + 8; z < d - 6; z += 15) {
    g.box(a + 4, floor - 4, z, b - 4, floor - 3, z + 2, framePaint);
  }

  // 2. Stairwell cut & straight flight with handrail
  const stairZ0 = sz - treads * 5 - 3;
  g.clearBox(sx - 1, floor - 5, stairZ0, sx + 19, floor + 1, sz);
  for (let i = 0; i < treads; i += 1) {
    const y = GRADE - 1 + (i + 1) * 3;
    const z = sz - i * 5;
    g.box(sx, Math.max(GRADE, y - 4), z - 4, sx + 17, y, z, MAT.plankHoney);
    g.box(sx + 17, y, z - 2, sx + 18, y + 13, z - 1, framePaint);
    strand(g, [[sx + 18, y + 12, z], [sx + 18, y + 15, z - 5]], framePaint, 1);
  }
  for (const rx of [sx - 1, sx + 19]) {
    g.box(rx, floor + 13, stairZ0, rx, floor + 14, sz + 1, framePaint);
    for (let rz = stairZ0; rz <= sz + 1; rz += 6) {
      g.box(rx, floor + 1, rz, rx, floor + 13, rz + 1, framePaint);
    }
  }

  // 3. Five-cell thick exterior walls up to plate + plinth & belt moldings
  g.box(a, GRADE, c, b, plate, c + 4, wallPaint);
  g.box(a, GRADE, d - 4, b, plate, d, wallPaint);
  g.box(a, GRADE, c, a + 4, plate, d, wallPaint);
  g.box(b - 4, GRADE, c, b, plate, d, wallPaint);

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
      for (let y = 2; y < plate - 4; y += 12) {
        g.box(cx - 3, y, cz - 3, cx + 3, y + 3, cz + 3, plinthPaint);
      }
    }
  }

  // 4. Four-facade recessed windows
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

  // 5. Interior partition, hearth + chimney, table & upper beds
  const partX = mid + 14;
  for (const py of [GRADE, floor + 1]) {
    g.box(partX, py, c + 5, partX + 2, py + 34, c + 34, MAT.plankHoney);
    g.box(partX - 1, py + 33, c + 5, partX + 3, py + 36, c + 35, framePaint);
  }

  const hx = mid - 6;
  const hz = c + 5;
  g.box(hx - 12, GRADE, hz, hx + 12, floor - 4, hz + 10, hearthStone);
  g.clearBox(hx - 6, GRADE + 2, hz + 3, hx + 6, GRADE + 16, hz + 10);
  g.box(hx - 13, GRADE + 21, hz + 8, hx + 13, GRADE + 24, hz + 12, framePaint);
  g.box(hx - 5, GRADE + 2, hz + 5, hx + 5, GRADE + 3, hz + 8, 0xff6e1a, 'emissive_coal');
  g.ellipsoid(hx, GRADE + 5, hz + 6, 3.5, 2.5, 2, lampHex, 'emissive_coal');
  g.box(hx - 5, floor - 3, hz, hx + 5, chimneyTop, hz + 9, hearthStone);
  g.box(hx - 7, chimneyTop - 2, hz - 1, hx + 7, chimneyTop + 1, hz + 11, plinthPaint);

  const tx = b - 24;
  const tz = Math.floor((c + d) / 2) + 8;
  g.box(tx - 10, GRADE, tz - 10, tx + 10, GRADE, tz + 10, bedSilk);
  for (const dx of [-7, 7]) {
    for (const dz of [-5, 5]) {
      g.box(tx + dx, GRADE + 1, tz + dz, tx + dx + 1, GRADE + 12, tz + dz + 1, framePaint);
    }
  }
  g.box(tx - 9, GRADE + 12, tz - 7, tx + 9, GRADE + 13, tz + 7, MAT.plankHoney);
  lathe(g, tx + 3, tz, [[GRADE + 14, 2], [GRADE + 17, 1], [GRADE + 19, 2]], lampHex, 'emissive_lamp');

  const bx = b - 23;
  const bz = c + 16;
  g.box(bx - 8, floor + 1, bz, bx + 8, floor + 7, bz + 28, framePaint);
  g.box(bx - 8, floor + 8, bz, bx + 8, floor + 10, bz + 28, bedSilk);
  g.box(bx - 7, floor + 11, bz + 2, bx + 7, floor + 13, bz + 8, MAT.creamSilk);

  // 6. Front doorway threshold & unobstructed 27x38 portal + porch
  const doorH = Math.ceil(2.25 / vs) + 2; // 38 at vs=0.0625
  const doorHalf = Math.max(13, Math.floor((27 / 16) / vs / 2));
  g.box(mid - doorHalf - 6, 0, d - 7, mid + doorHalf + 6, GRADE - 1, d + 13, pavingPaint);
  g.clearBox(mid - doorHalf, GRADE, d - 7, mid + doorHalf, GRADE + doorH, d + 5);
  for (const s of [-1, 1]) {
    const px = mid + s * (doorHalf + 2);
    g.box(px - 2, 0, d - 3, px + 2, GRADE + doorH + 2, d + 2, framePaint);
    g.box(px - 1, 0, d + 11, px + 1, GRADE + doorH, d + 13, framePaint);
    strand(g, [[px, GRADE + 28, d + 12], [px, GRADE + doorH + 2, d + 2]], framePaint, 1);
  }
  g.box(mid - doorHalf - 4, GRADE + doorH + 1, d - 2, mid + doorHalf + 4, GRADE + doorH + 4, d + 3, framePaint);
  for (let i = 0; i <= 14; i += 1) {
    const py = GRADE + doorH + 5 - Math.floor(i / 3);
    g.box(mid - doorHalf - 6, py, d + i, mid + doorHalf + 6, py + 2, d + i, roofCover);
  }
  g.box(mid + doorHalf + 6, GRADE + 34, d, mid + doorHalf + 7, GRADE + 36, d + 8, MAT.darkIron);
  lathe(g, mid + doorHalf + 6, d + 8, [[GRADE + 27, 2], [GRADE + 31, 3], [GRADE + 34, 1]], lampHex, 'emissive_lamp');

  // 7. Eave rafters & airtight `lockRoof`
  for (let rx = a; rx <= b; rx += 12) {
    g.box(rx, plate - 3, c - roofOver, rx + 2, plate - 1, d + roofOver, framePaint);
  }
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

  // Re-verify stair headroom (>= 2.0m) & doorway passage
  const headCells = Math.ceil(2.0 / vs) + 1;
  for (let i = 0; i < treads; i += 1) {
    const y = GRADE - 1 + (i + 1) * 3;
    const z = sz - i * 5 - 2;
    g.clearBox(sx + 2, y + 1, z, sx + 15, y + headCells, z);
  }
  g.clearBox(mid - doorHalf, GRADE, d - 6, mid + doorHalf, GRADE + doorH, d + 4);

  const story2M = +((plate - floor) * vs).toFixed(5);
  const interiorMeta = {
    floors: [0, floor1M],
    rooms: [room0, room1],
    stairwell: stairs,
    furnitureZones: [
      { floor: 0, x: tx, z: tz },
      { floor: 1, x: bx, z: bz },
    ],
    doorClearanceMeters: {
      width: +((doorHalf * 2 + 1) * vs).toFixed(5),
      height: +(doorH * vs).toFixed(5),
    },
    doorBaseY: 0,
    storyHeightsMeters: [floor1M, story2M],
    plan: { a, b, c, d, mid, grade: GRADE, plate },
    footprintMeters: [+((b - a - 9) * vs).toFixed(4), +((d - c - 9) * vs).toFixed(4)],
  };

  return { mid, floor, stairs, doorHalf, doorH, interiorMeta };
}

/* ============================================================================
 * V3.2 Wave W03 (Carbon-10 / L030) Procedural Shell, Deep Plinth, Glazing & Cloth Helpers
 * ========================================================================== */

const W03_GRADE = 16; // -1.00m deepened masonry/piling plinth skirt (<= -0.85m, doorBaseY = 0)
const W03_BURIED_CORE = 0x454952;

function r4(n) {
  return Math.round(Number(n) * 10000) / 10000;
}

function fillColW03(g, x, y0, y1, z, colorOrFn, mat = 1) {
  if (x < 0 || x >= g.dimX || z < 0 || z >= g.dimZ) return;
  const ay = Math.max(0, Math.min(g.dimY - 1, Math.round(Math.min(y0, y1))));
  const by = Math.max(0, Math.min(g.dimY - 1, Math.round(Math.max(y0, y1))));
  const isFn = typeof colorOrFn === 'function';
  for (let y = ay; y <= by; y += 1) {
    g.set(x, y, z, isFn ? colorOrFn(x, y, z) : colorOrFn, mat);
  }
}

function quantPaintW03(fn, q = 1) {
  if (q <= 1) return fn;
  return (x, y, z) => fn(Math.floor(x / q) * q, Math.floor(y / q) * q, Math.floor(z / q) * q);
}

function discFastW03(g, cx, cz, y0, y1, rOut, rIn, color, mat = 1) {
  const r2 = rOut * rOut;
  const in2 = rIn > 0 ? rIn * rIn : -1;
  const x0 = Math.max(0, Math.floor(cx - rOut));
  const x1 = Math.min(g.dimX - 1, Math.ceil(cx + rOut));
  const z0 = Math.max(0, Math.floor(cz - rOut));
  const z1 = Math.min(g.dimZ - 1, Math.ceil(cz + rOut));
  for (let z = z0; z <= z1; z += 1) {
    const dz = z - cz;
    for (let x = x0; x <= x1; x += 1) {
      const d2 = (x - cx) * (x - cx) + dz * dz;
      if (d2 <= r2 && d2 >= in2) fillColW03(g, x, y0, y1, z, color, mat);
    }
  }
}

function stampW03Plinth(g, x0, z0, x1, z1, plinthMat, groundTileMat, topY = W03_GRADE - 1, topMat = null) {
  g.box(x0, 0, z0, x1, 0, z1, groundTileMat);
  g.box(x0, 1, z0, x1, topY - 1, z1, plinthMat);
  if (x1 - x0 >= 8 && z1 - z0 >= 8 && topY >= 5) {
    g.box(x0 + 3, 1, z0 + 3, x1 - 3, topY - 2, z1 - 3, W03_BURIED_CORE);
  }
  g.box(x0, topY, z0, x1, topY, z1, topMat || groundTileMat);
}

const W11_GRADE = 18; // -1.125m deepened masonry foundation skirt (<= -1.10m, doorBaseY = 0)

function stampW03Chimney(g, cx, c, topY, stoneMat, tileBaseMat, capMat, grade = W03_GRADE) {
  stampW03Plinth(g, cx - 8, c - 8, cx + 8, c - 1, stoneMat, tileBaseMat, grade - 1);
  g.box(cx - 7, grade, c - 7, cx + 7, grade + 46, c, stoneMat);
  g.box(cx - 4, grade + 3, c - 5, cx + 4, grade + 44, c - 2, W03_BURIED_CORE);
  g.box(cx - 5, grade + 47, c - 6, cx + 5, topY - 4, c, stoneMat);
  g.box(cx - 7, topY - 5, c - 8, cx + 7, topY - 3, c + 1, tileBaseMat);
  g.box(cx - 3, topY - 2, c - 5, cx + 3, topY, c - 2, capMat);
}

function lockW03Roof(g, {
  x0, x1, z0, z1, plate, rise, hip = false, kick = 0, sag = 0, cover, wall, plankPaint, over = 6, lodLevel = 0,
}) {
  // Flat 2nd-story interior timber ceiling slab (seals hidden attic underside)
  g.box(x0 + 4, plate, z0 + 4, x1 - 4, plate + 1, z1 - 4, plankPaint);

  const cx = (x0 + x1) * 0.5;
  const cz = (z0 + z1) * 0.5;
  const stepH = lodLevel >= 1 ? 4 : 2;
  const qXZ = lodLevel >= 1 ? 4 : 2;
  function at(rx, rz) {
    const x = Math.floor(rx / qXZ) * qXZ;
    const z = Math.floor(rz / qXZ) * qXZ;
    const u = Math.abs(x - cx) / (x1 - cx);
    const v = Math.abs(z - cz) / (z1 - cz);
    const t = hip ? Math.max(u, v) : v;
    const raw = rise * Math.max(0, 1 - t) + kick * Math.pow(t, 4) - sag * Math.max(0, 1 - u * u) * Math.max(0, 1 - v);
    return plate + 2 + Math.round(raw / stepH) * stepH;
  }

  for (let z = z0 - over; z <= z1 + over; z += 1) {
    for (let x = x0 - over; x <= x1 + over; x += 1) {
      const h = at(x, z);
      const low = Math.min(h - 2, at(x - 1, z), at(x, z - 1));
      const inPlan = x >= x0 && x <= x1 && z >= z0 && z <= z1;
      const edge = inPlan && Math.min(x - x0, x1 - x, z - z0, z1 - z) < 5;
      if (edge) {
        fillColW03(g, x, Math.min(plate, low), Math.max(plate, low), z, wall);
        (g.roofSeams ??= []).push([x, z, plate, h]);
      } else if (inPlan && low > plate + 1) {
        fillColW03(g, x, plate + 2, low - 1, z, W03_BURIED_CORE);
      }
      fillColW03(g, x, low, h, z, cover);
    }
  }
}

function listW03WindowSlots(planArr, treads, opts = {}, grade = W03_GRADE) {
  const [a, b, c, d] = planArr;
  const floor = grade + treads * 3 - 1;
  const spanW = b - a;
  const winOff = Math.max(22, Math.min(32, Math.floor(spanW * 0.19)));
  const {
    skipEast1F = false,
    skipWest1F = false,
    chimneyXs = [],
  } = opts;

  const nearChimney = (x) => chimneyXs.some((cx) => Math.abs(x - cx) < 16);
  const slots = [];

  for (const x of [a + winOff, b - winOff]) {
    slots.push({ face: 'front', floorId: 0, x, y: grade + 14, z: d, halfW: 6, h: 15 });
    slots.push({ face: 'front', floorId: 1, x, y: floor + 12, z: d, halfW: 6, h: 15 });
    if (!nearChimney(x)) {
      slots.push({ face: 'rear', floorId: 0, x, y: grade + 15, z: c, halfW: 6, h: 15 });
      slots.push({ face: 'rear', floorId: 1, x, y: floor + 12, z: c, halfW: 6, h: 15 });
    }
  }

  const sideZs = [c + 26, d - 26];
  for (const sz of sideZs) {
    if (!skipWest1F) {
      slots.push({ face: 'west', floorId: 0, x: a, y: grade + 15, z: sz, halfW: 6, h: 15 });
    }
    slots.push({ face: 'west', floorId: 1, x: a, y: floor + 12, z: sz, halfW: 6, h: 15 });
    if (!skipEast1F) {
      slots.push({ face: 'east', floorId: 0, x: b, y: grade + 15, z: sz, halfW: 6, h: 15 });
    }
    slots.push({ face: 'east', floorId: 1, x: b, y: floor + 12, z: sz, halfW: 6, h: 15 });
  }
  return slots;
}

function carveW03WindowSlot(g, slot, timberMat, shutterMat, paneMat, throughGlass = false) {
  const { face, x, y, z, halfW, h } = slot;
  const midY = y + Math.floor(h / 2);
  if (face === 'front' || face === 'rear') {
    const s = face === 'front' ? 1 : -1;
    const Z = (off) => z + s * off;
    if (throughGlass) {
      // Real cut-through glazing opening (ZERO emissive_glass voxels!) with 1-cell deep leaded mullions
      g.clearBox(x - halfW, y, Math.min(Z(-5), Z(2)), x + halfW, y + h, Math.max(Z(-5), Z(2)));
      for (const mx of [-3, 2]) {
        g.box(x + mx, y, Z(-2), x + mx, y + h, Z(-2), timberMat);
      }
      for (const my of [y + 3, y + 7, y + 11]) {
        g.box(x - halfW, my, Z(-2), x + halfW, my, Z(-2), timberMat);
      }
    } else {
      g.clearBox(x - halfW, y, Math.min(Z(-2), Z(2)), x + halfW, y + h, Math.max(Z(-2), Z(2)));
      g.box(x - halfW, y, Z(-2), x + halfW, y + h, Z(-2), paneMat);
      g.box(x, y, Z(-1), x, y + h, Z(-1), timberMat);
      g.box(x - halfW, midY, Z(-1), x + halfW, midY, Z(-1), timberMat);
    }
    g.box(x - halfW - 2, y - 2, Math.min(Z(-1), Z(2)), x + halfW + 2, y - 1, Math.max(Z(-1), Z(2)), timberMat);
    g.box(x - halfW - 2, y + h + 1, Math.min(Z(0), Z(1)), x + halfW + 2, y + h + 2, Math.max(Z(0), Z(1)), timberMat);
    for (const dir of [-1, 1]) {
      const jx = x + dir * (halfW + 1);
      g.box(jx, y, Math.min(Z(-1), Z(1)), jx, y + h, Math.max(Z(-1), Z(1)), timberMat);
      const sx0 = x + dir * (halfW + 2);
      const sx1 = x + dir * (halfW + 4);
      g.box(Math.min(sx0, sx1), y, Z(1), Math.max(sx0, sx1), y + h, Z(1), shutterMat);
    }
  } else {
    const s = face === 'east' ? 1 : -1;
    const X = (off) => x + s * off;
    if (throughGlass) {
      g.clearBox(Math.min(X(-5), X(2)), y, z - halfW, Math.max(X(-5), X(2)), y + h, z + halfW);
      for (const mz of [-3, 2]) {
        g.box(X(-2), y, z + mz, X(-2), y + h, z + mz, timberMat);
      }
      for (const my of [y + 3, y + 7, y + 11]) {
        g.box(X(-2), my, z - halfW, X(-2), my, z + halfW, timberMat);
      }
    } else {
      g.clearBox(Math.min(X(-2), X(2)), y, z - halfW, Math.max(X(-2), X(2)), y + h, z + halfW);
      g.box(X(-2), y, z - halfW, X(-2), y + h, z + halfW, paneMat);
      g.box(X(-1), y, z, X(-1), y + h, z, timberMat);
      g.box(X(-1), midY, z - halfW, X(-1), midY, z + halfW, timberMat);
    }
    g.box(Math.min(X(-1), X(2)), y - 2, z - halfW - 2, Math.max(X(-1), X(2)), y - 1, z + halfW + 2, timberMat);
    g.box(Math.min(X(0), X(1)), y + h + 1, z - halfW - 2, Math.max(X(0), X(1)), y + h + 2, z + halfW + 2, timberMat);
    for (const dir of [-1, 1]) {
      const jz = z + dir * (halfW + 1);
      g.box(Math.min(X(-1), X(1)), y, jz, Math.max(X(-1), X(1)), y + h, jz, timberMat);
      const sz0 = z + dir * (halfW + 2);
      const sz1 = z + dir * (halfW + 4);
      g.box(X(1), y, Math.min(sz0, sz1), X(1), y + h, Math.max(sz0, sz1), shutterMat);
    }
  }
}

function buildW03HouseCore(g, cfg) {
  const {
    a,
    b,
    c,
    d,
    treads = 16,
    plate = 108,
    stairSide = 'left',
    wallPaint,
    plinthPaint,
    framePaint,
    plankPaint,
    pavingPaint,
    shutterPaint,
    roofCover,
    roofRise = 36,
    roofHip = false,
    roofKick = 0,
    roofSag = 0,
    roofOver = 6,
    paneMat = null,
    throughGlass = false,
    lampHex = 0xffc857,
    windowOpts = {},
    lodLevel = 0,
  } = cfg;

  const grade = cfg.grade ?? W03_GRADE;
  const mid = Math.floor((a + b) / 2);
  const rise = 3;
  const run = 5;
  const sw = 18;
  const floor = grade + treads * rise - 1;
  const sx = stairSide === 'right' ? b - 10 - sw : a + 10;
  const sz = d - 15;
  const stairEndZ = sz - (treads - 1) * run - 5;

  // 1. Deepened continuous masonry plinth (y = 0..grade-1)
  stampW03Plinth(g, a - 2, c - 2, b + 2, d + 2, plinthPaint, pavingPaint, grade - 1);
  g.box(a + 5, grade - 1, c + 5, b - 5, grade - 1, d - 5, plankPaint);

  // 2. Second-story floor slab & clean structural tie-beams
  g.box(a, floor - 2, c, b, floor, d, plankPaint);
  for (let z = c + 28; z <= d - 24; z += 36) {
    g.box(a + 5, floor - 5, z, b - 5, floor - 3, z + 3, framePaint);
  }

  // 3. Straight timber staircase & solid balustrade (2.0m+ clear headroom, zero movable clutter)
  g.clearBox(sx - 2, floor - 6, stairEndZ, sx + sw + 1, floor + 2, sz + 1);
  for (let i = 0; i < treads; i += 1) {
    const ty = grade - 1 + (i + 1) * rise;
    const tz = sz - i * run;
    g.box(sx, grade, tz - 4, sx + sw - 1, ty, tz, plankPaint);
    g.box(sx, ty, tz - 4, sx + sw - 1, ty, tz - 4, framePaint);
    g.box(sx, ty + 1, tz - 4, sx + 1, ty + 11, tz, framePaint);
    g.box(sx + sw - 2, ty + 1, tz - 4, sx + sw - 1, ty + 11, tz, framePaint);
  }
  const railX = stairSide === 'right' ? sx - 2 : sx + sw + 1;
  g.box(railX, floor + 1, stairEndZ, railX + 1, floor + 13, sz + 1, plankPaint);
  g.box(railX, floor + 13, stairEndZ, railX + 1, floor + 14, sz + 1, framePaint);

  // 4. Five-cell thick exterior walls (1F + 2F)
  g.box(a, grade, c, b, plate, c + 4, wallPaint);
  g.box(a, grade, d - 4, b, plate, d, wallPaint);
  g.box(a, grade, c, a + 4, plate, d, wallPaint);
  g.box(b - 4, grade, c, b, plate, d, wallPaint);

  // 5-sided sealed interior foyer vestibule behind d - 6 door check (seals 4x/12x shell proxies 100% airtight!)
  g.box(mid - 16, grade, d - 9, mid + 16, grade + 40, d - 8, plankPaint);
  g.box(mid - 16, grade, d - 9, mid - 15, grade + 40, d - 4, framePaint);
  g.box(mid + 15, grade, d - 9, mid + 16, grade + 40, d - 4, framePaint);
  g.box(mid - 16, grade + 39, d - 9, mid + 16, grade + 40, d - 4, framePaint);

  // Plinth water-table & belt moldings
  g.box(a - 1, grade, c - 1, b + 1, grade + 5, c + 4, plinthPaint);
  g.box(a - 1, grade, d - 4, b + 1, grade + 5, d + 1, plinthPaint);
  g.box(a - 1, grade, c, a + 4, grade + 5, d, plinthPaint);
  g.box(b - 4, grade, c, b + 1, grade + 5, d, plinthPaint);

  for (const y of [floor - 2, plate - 3]) {
    g.box(a - 1, y, c - 1, b + 1, y + 2, c + 4, framePaint);
    g.box(a - 1, y, d - 4, b + 1, y + 2, d + 1, framePaint);
    g.box(a - 1, y, c, a + 4, y + 2, d, framePaint);
    g.box(b - 4, y, c, b + 1, y + 2, d, framePaint);
  }
  for (const cx of [a, b]) {
    for (const cz of [c, d]) {
      g.box(cx - 2, 1, cz - 2, cx + 2, plate, cz + 2, framePaint);
    }
  }

  // Full-thickness wall pilasters every 20 cells (<= 1.25m spacing on both outer & inner faces -> zero FLAT_PATCH)
  for (const z of [c, d]) {
    const z0 = z === d ? d - 5 : c - 1;
    const z1 = z === d ? d + 1 : c + 5;
    for (let x = a + 20; x <= b - 20; x += 20) {
      if (z === d && Math.abs(x - mid) < 19) continue;
      g.box(x - 1, 2, z0, x + 1, plate - 1, z1, framePaint);
    }
  }
  for (const x of [a, b]) {
    const x0 = x === b ? b - 5 : a - 1;
    const x1 = x === b ? b + 1 : a + 5;
    for (let z = c + 20; z <= d - 20; z += 20) {
      g.box(x0, 2, z, x1, plate - 2, z + 1, framePaint);
    }
  }

  // Windows (cut-through for G or crisp recessed panes)
  const slots = listW03WindowSlots([a, b, c, d], treads, windowOpts, grade);
  for (const slot of slots) {
    carveW03WindowSlot(g, slot, framePaint, shutterPaint, paneMat || shutterPaint, throughGlass);
  }

  // Orthogonal eave rafter tails & airtight sealed-attic roof
  for (let x = a + 4; x <= b - 4; x += 18) {
    g.box(x, plate - 3, c - roofOver + 1, x + 2, plate - 1, d + roofOver - 1, framePaint);
  }
  lockW03Roof(g, {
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
    plankPaint,
    over: roofOver,
    lodLevel,
  });

  // Front threshold plinth, portal frame, hood & lantern
  const darkIron = quantPaintW03(MAT.darkIron, lodLevel >= 1 ? 6 : 2);
  stampW03Plinth(g, mid - 19, d - 6, mid + 19, d + 9, plinthPaint, pavingPaint, grade - 1);
  for (const s of [-1, 1]) {
    const px = mid + s * 16;
    g.box(px - 2, 1, d - 3, px + 2, grade + 40, d + 3, framePaint);
  }
  g.box(mid - 18, grade + 38, d - 2, mid + 18, grade + 41, d + 4, framePaint);
  for (let j = 0; j <= 8; j += 1) {
    const py = grade + 43 - Math.floor(j * 0.35);
    g.box(mid - 19, py, d + 1 + j, mid + 19, py + 1, d + 1 + j, roofCover);
  }
  g.box(mid - 20, grade + 30, d + 1, mid - 19, grade + 31, d + 7, darkIron);
  g.box(mid - 21, grade + 24, d + 5, mid - 18, grade + 29, d + 8, lampHex, 'emissive_lamp');

  return {
    grade,
    mid,
    floor,
    plate,
    stairs: { x: sx, z: sz, width: sw, treads, run, rise },
    windowSlots: slots,
  };
}

function finalizeW03HousePassages(g, plan, stairs, pavingPaint) {
  const { mid, d, grade } = plan;
  g.box(mid - 15, 0, d - 6, mid + 15, grade - 1, d + 5, pavingPaint);
  g.clearBox(mid - 14, grade, d - 7, mid + 14, grade + 38, d + 4);
  for (let i = 0; i < stairs.treads; i += 1) {
    const ty = grade - 1 + (i + 1) * stairs.rise;
    const tz = stairs.z - i * stairs.run - 2;
    g.clearBox(stairs.x + 2, ty + 1, tz - 1, stairs.x + stairs.width - 3, ty + 33, tz + 1);
  }
}

function measureOccupiedW03(g) {
  const { dimX: w, dimY: h, dimZ: d, cells } = g;
  let x0 = w;
  let x1 = -1;
  let y0 = h;
  let y1 = -1;
  let z0 = d;
  let z1 = -1;
  for (let y = 0, i = 0; y < h; y += 1) {
    for (let z = 0; z < d; z += 1) {
      for (let x = 0; x < w; x += 1, i += 1) {
        if (!cells[i]) continue;
        if (x < x0) x0 = x;
        if (x > x1) x1 = x;
        if (y < y0) y0 = y;
        if (y > y1) y1 = y;
        if (z < z0) z0 = z;
        if (z > z1) z1 = z;
      }
    }
  }
  return {
    origin: [x0, z0],
    span: [x1 - x0 + 1, y1 - y0 + 1, z1 - z0 + 1],
  };
}

function buildW03FoundationAndCloth(spec, origin, span) {
  const grade = spec.gradeCells ?? W03_GRADE;
  const [xMin, zMin] = origin;
  const X = (i) => r4((i - xMin - span[0] * 0.5) * VS);
  const Y = (j) => r4((j - grade) * VS);
  const Z = (k) => r4((k - zMin - span[2] * 0.5) * VS);

  const halfSpanXM = r4(span[0] * VS * 0.5);
  const halfSpanZM = r4(span[2] * VS * 0.5);
  const minYM = r4(-grade * VS);
  const foundationMeta = Object.freeze({
    plinthDepthMeters: r4(grade * VS),
    slopeAnchors: Object.freeze([
      Object.freeze({ x: r4(-halfSpanXM + 0.08), y: minYM, z: r4(-halfSpanZM + 0.08) }),
      Object.freeze({ x: r4(halfSpanXM - 0.08), y: minYM, z: r4(-halfSpanZM + 0.08) }),
      Object.freeze({ x: r4(-halfSpanXM + 0.08), y: minYM, z: r4(halfSpanZM - 0.08) }),
      Object.freeze({ x: r4(halfSpanXM - 0.08), y: minYM, z: r4(halfSpanZM - 0.08) }),
    ]),
  });

  const clothParts = [];
  for (const cp of spec.clothSpecs || []) {
    const [wM, hM] = cp.size;
    const pitch = cp.pitch ?? 0;
    const yaw = cp.yaw ?? 0;
    const topX = X(cp.topCell[0]);
    const topY = Y(cp.topCell[1]);
    const topZ = Z(cp.topCell[2]);
    const cy = r4(topY - (hM * 0.5) * Math.cos(pitch));
    const cz = r4(topZ - (hM * 0.5) * Math.sin(pitch) * Math.cos(yaw));
    const cx = r4(topX + (hM * 0.5) * Math.sin(pitch) * Math.sin(yaw));
    clothParts.push(
      Object.freeze({
        position: Object.freeze([cx, cy, cz]),
        rotation: Object.freeze([r4(pitch), r4(yaw), 0]),
        size: Object.freeze([r4(wM), r4(hM)]),
        tint: cp.tint,
        pin: 'top',
        amplitude: cp.amplitude ?? 0.08,
        phase: cp.phase ?? 0,
      })
    );
  }

  return {
    X,
    Y,
    Z,
    minYM,
    foundationMeta,
    clothParts: clothParts.length ? Object.freeze(clothParts) : null,
  };
}

function buildW03HouseRuntimeMeta(spec, origin, span) {
  const { X, Y, Z, minYM, foundationMeta, clothParts } = buildW03FoundationAndCloth(spec, origin, span);
  const [a, b, c, d] = spec.plan;
  const mid = Math.floor((a + b) / 2);
  const grade = spec.gradeCells ?? W03_GRADE;
  const treads = spec.treads;
  const plate = spec.plate;
  const floor = grade + treads * 3 - 1;

  const f1M = r4((floor - grade + 1) * VS);
  const h0M = r4(Math.max(2.625, (floor - grade - 4) * VS));
  const h1M = r4(Math.max(2.625, (plate - floor - 1) * VS));

  const roomCx = r4((X(a + 5) + X(b - 4)) * 0.5);
  const roomCz = r4((Z(c + 5) + Z(d - 4)) * 0.5);
  const roomHx = r4(Math.max(1.5, (b - a - 9) * VS * 0.5));
  const roomHz = r4(Math.max(1.5, (d - c - 9) * VS * 0.5));

  const sw = 18;
  const sx = spec.stairSide === 'right' ? b - 10 - sw : a + 10;
  const sz = d - 15;
  const stairEndZ = sz - (treads - 1) * 5 - 5;
  const stairRect = Object.freeze({
    x: r4((X(sx) + X(sx + sw)) * 0.5),
    z: r4((Z(stairEndZ) + Z(sz + 1)) * 0.5),
    hx: r4(sw * VS * 0.5),
    hz: r4((sz + 1 - stairEndZ) * VS * 0.5),
  });

  const mainDoorRect = Object.freeze({
    x: X(mid + 0.5),
    z: Z(d - 1.5),
    hx: r4(14 * VS),
    hz: r4(3.5 * VS),
  });

  const slots = listW03WindowSlots(spec.plan, treads, spec.windowOpts || {}, grade);
  const win0 = [];
  const win1 = [];
  const glassPanes = [];

  for (const slot of slots) {
    const isZ = slot.face === 'front' || slot.face === 'rear';
    const wRect = Object.freeze({
      x: X(slot.x + 0.5),
      z: Z(slot.z + 0.5),
      hx: r4(isZ ? (slot.halfW + 0.5) * VS : 2.5 * VS),
      hz: r4(isZ ? 2.5 * VS : (slot.halfW + 0.5) * VS),
    });
    if (slot.floorId === 0) win0.push(wRect);
    else win1.push(wRect);

    if (spec.glassTint != null) {
      const cy = slot.y + (slot.h + 1) * 0.5;
      if (isZ) {
        const s = slot.face === 'front' ? 1 : -1;
        const gz = slot.z - s * 2;
        glassPanes.push(
          Object.freeze({
            position: Object.freeze([X(slot.x + 0.5), Y(cy), Z(gz + 0.5)]),
            rotation: Object.freeze([0, 0, 0]),
            size: Object.freeze([
              r4((slot.halfW * 2 + 0.4) * VS),
              r4((slot.h + 0.4) * VS),
            ]),
            tint: spec.glassTint,
          })
        );
      } else {
        const s = slot.face === 'east' ? 1 : -1;
        const gx = slot.x - s * 2;
        glassPanes.push(
          Object.freeze({
            position: Object.freeze([X(gx + 0.5), Y(cy), Z(slot.z + 0.5)]),
            rotation: Object.freeze([0, r4(Math.PI / 2), 0]),
            size: Object.freeze([
              r4((slot.halfW * 2 + 0.4) * VS),
              r4((slot.h + 0.4) * VS),
            ]),
            tint: spec.glassTint,
          })
        );
      }
    }
  }

  const doors1 = spec.balconyDoorX != null
    ? Object.freeze([
        Object.freeze({
          x: X(spec.balconyDoorX + 0.5),
          z: Z(d - 1.5),
          hx: r4(7 * VS),
          hz: r4(3 * VS),
        }),
      ])
    : Object.freeze([]);

  const [kind0, kind1] = spec.roomKinds || ['homeland_hall', 'upper_quarters'];
  const shellSpec = Object.freeze({
    mode: 'procedural',
    rooms: Object.freeze([
      Object.freeze({
        floorId: 0,
        floorY: 0,
        ceiling: h0M,
        kind: kind0,
        x: roomCx,
        z: roomCz,
        hx: roomHx,
        hz: roomHz,
        doors: Object.freeze([mainDoorRect]),
        windows: Object.freeze(win0),
        stairs: Object.freeze([stairRect]),
      }),
      Object.freeze({
        floorId: 1,
        floorY: f1M,
        ceiling: h1M,
        kind: kind1,
        x: roomCx,
        z: roomCz,
        hx: roomHx,
        hz: roomHz,
        doors: doors1,
        windows: Object.freeze(win1),
        stairs: Object.freeze([stairRect]),
      }),
    ]),
  });

  return {
    f1M,
    h0M,
    h1M,
    minYM,
    interiorMode: 'procedural',
    shellSpec,
    foundationMeta,
    glassPanes: glassPanes.length ? Object.freeze(glassPanes) : null,
    clothParts,
  };
}

function finalizeHouseW03(id, g, ctx, metaSpec) {
  g.pruneFloatingVoxels({ policy: 'ground' });
  const { plan, stairs, room0, room1, zoneA, zoneB } = metaSpec;
  const { a, b, c, d, grade } = plan;
  const v32Spec = HOMELAND_B_MASTERCRAFT_TABLE[id];
  const measured = measureOccupiedW03(g);
  const rt = buildW03HouseRuntimeMeta(v32Spec, measured.origin, measured.span);

  const interiorMeta = {
    interiorMode: 'procedural',
    shellSpec: rt.shellSpec,
    floors: [0, rt.f1M],
    rooms: [room0, room1],
    stairwell: stairs,
    furnitureZones: [
      { floor: 0, x: zoneA[0], z: zoneA[1], reservedOnly: true },
      { floor: 1, x: zoneB[0], z: zoneB[1], reservedOnly: true },
    ],
    doorClearanceMeters: { width: 27 / 16, height: 38 / 16 },
    doorBaseY: 0,
    storyHeightsMeters: [rt.h0M, rt.h1M],
    plan,
    footprintMeters: [+((b - a - 9) * VS).toFixed(4), +((d - c - 9) * VS).toFixed(4)],
  };

  const extra = {
    interiorMeta,
    interiorMode: 'procedural',
    shellSpec: rt.shellSpec,
    foundationMeta: rt.foundationMeta,
    groundOffsetY: 0,
    ...(rt.glassPanes ? { glassPanes: rt.glassPanes } : {}),
    ...(rt.clothParts ? { clothParts: rt.clothParts } : {}),
    ...(v32Spec?.kineticParts ? { kineticParts: v32Spec.kineticParts } : {}),
  };

  const h = finish(id, g, ctx, extra);
  return shiftGroundedHandle(h, -(grade * VS));
}

function finalizeCivicW03(id, g, ctx, civicStructureMeta) {
  g.pruneFloatingVoxels({ policy: 'ground' });
  const v32Spec = HOMELAND_B_MASTERCRAFT_TABLE[id];
  const grade = v32Spec?.gradeCells ?? W03_GRADE;
  const measured = measureOccupiedW03(g);
  const rt = buildW03FoundationAndCloth(v32Spec, measured.origin, measured.span);
  const extra = {
    civicStructureMeta,
    foundationMeta: rt.foundationMeta,
    ...(rt.clothParts ? { clothParts: rt.clothParts } : {}),
  };
  const h = finish(id, g, ctx, extra);
  return shiftGroundedHandle(h, -(grade * VS));
}

/* ============================================================================
 * GROUP 1: DROW UNDERDARK ENCLAVE (卓尔幽暗菌林组 × 3)
 * ========================================================================== */

// 1. `c7_homeb_drow_fungal_stonehouse` — 卓尔菌冠暗石屋 (`house`, W03 [P0])
function buildDrowFungalStonehouse(id, ctx = {}) {
  const q = ctx.lodLevel >= 1 ? 6 : 2;
  const g = grid(194, 180, 152, VS);
  const a = 18, b = 154, c = 18, d = 128;
  const treads = 16;
  const plate = 108;
  const mid = Math.floor((a + b) / 2);

  const drowSlate = quantPaintW03(MAT.drowSlate, q);
  const drowDark = quantPaintW03(MAT.drowDark, q);
  const veinsilver = quantPaintW03(MAT.veinsilver, q);
  const drowPaving = quantPaintW03(MAT.drowPaving, q);
  const violetSilk = quantPaintW03(MAT.violetSilk, q);
  const fungalViolet = quantPaintW03(MAT.fungalViolet, q);
  const fungalGill = quantPaintW03(MAT.fungalGill, q);
  const fungalCyan = quantPaintW03(MAT.fungalCyan, q);
  const cyanPane = quantPaintW03(paint('glaze', 0x4caab8), q);

  const windowOpts = { skipEast1F: true, chimneyXs: [mid - 10] };
  const core = buildW03HouseCore(g, {
    a, b, c, d,
    treads,
    plate,
    wallPaint: drowSlate,
    plinthPaint: drowDark,
    framePaint: veinsilver,
    plankPaint: drowPaving,
    pavingPaint: drowPaving,
    shutterPaint: violetSilk,
    roofCover: fungalViolet,
    roofRise: 28,
    roofHip: true,
    roofKick: 4,
    roofOver: 6,
    paneMat: cyanPane,
    throughGlass: false,
    lampHex: 0x5ef5e8,
    windowOpts,
    lodLevel: ctx.lodLevel ?? 0,
  });

  // Giant bioluminescent purple-indigo mushroom umbrella dome crowning the hip roof (y = 132..172, solid buried core)
  const capQ = ctx.lodLevel >= 1 ? 4 : 2;
  const stepH = ctx.lodLevel >= 1 ? 5 : 3;
  for (let z = 33; z <= 113; z += 1) {
    for (let x = mid - 50; x <= mid + 50; x += 1) {
      const qx = Math.floor(x / capQ) * capQ;
      const qz = Math.floor(z / capQ) * capQ;
      const nd = Math.hypot((qx - mid) / 50, (qz - 73) / 40);
      if (nd > 1.0) continue;
      const domeY = Math.min(172, 134 + Math.round((38 * Math.cos(nd * Math.PI * 0.48)) / stepH) * stepH);
      fillColW03(g, x, 132, 133, z, fungalGill);
      if (domeY > 135) fillColW03(g, x, 134, domeY - 2, z, W03_BURIED_CORE);
      fillColW03(g, x, Math.max(134, domeY - 1), domeY, z, nd < 0.32 ? fungalCyan : fungalViolet);
    }
  }
  for (const [sx, sz, sy] of [[mid - 20, 62, 156], [mid + 22, 82, 154], [mid, 58, 166]]) {
    g.box(sx - 3, sy, sz - 3, sx + 3, sy + 2, sz + 3, 0x6ef7ea, 'emissive_lamp');
  }

  // Rear dark-slate chimney & asymmetric East bioluminescent spore-cultivation stone terrace (plan < 0.86!)
  stampW03Chimney(g, mid - 10, c, 164, drowDark, drowPaving, fungalCyan);
  stampW03Plinth(g, b + 1, c + 24, b + 24, d - 22, drowDark, drowPaving);
  for (const [px, pz, ph] of [[b + 14, c + 36, 36], [b + 14, d - 34, 42]]) {
    discFastW03(g, px, pz, W03_GRADE, W03_GRADE + ph, 4.5, 0, drowDark);
    discFastW03(g, px, pz, W03_GRADE + ph + 1, W03_GRADE + ph + 5, 7.5, 0, fungalCyan);
    g.box(px - 2, W03_GRADE + ph - 1, pz - 2, px + 2, W03_GRADE + ph, pz + 2, 0x63f5e8, 'emissive_lamp');
  }

  const plan = { a, b, c, d, mid, grade: core.grade, plate };
  finalizeW03HousePassages(g, plan, core.stairs, drowPaving);

  return finalizeHouseW03(id, g, ctx, {
    plan,
    stairs: core.stairs,
    room0: '黑页岩防潮厅与孢子茶灶',
    room1: '紫蕈伞盖静修阁',
    zoneA: [b - 24, c + 64],
    zoneB: [b - 24, c + 34],
  });
}

// 2. `c7_homeb_drow_silk_weaving_shed` — 卓尔蛛丝纺绸棚 (`plaza_pavilion_stall`, W03 [P0 + C])
function buildDrowSilkWeavingShed(id, ctx = {}) {
  const q = ctx.lodLevel >= 1 ? 6 : 2;
  const S = W03_GRADE; // +16 cells shift -> minY = -1.00m
  const g = grid(176, 142, 138, VS);

  const drowDark = quantPaintW03(MAT.drowDark, q);
  const drowSlate = quantPaintW03(MAT.drowSlate, q);
  const drowPaving = quantPaintW03(MAT.drowPaving, q);
  const deckTile = quantPaintW03(slab(0x5a607d), q);
  const veinsilver = quantPaintW03(MAT.veinsilver, q);
  const fungalGill = quantPaintW03(MAT.fungalGill, q);
  const fungalViolet = quantPaintW03(MAT.fungalViolet, q);
  const fungalCyan = quantPaintW03(MAT.fungalCyan, q);
  const oakDark = quantPaintW03(MAT.oakDark, q);
  const oakWarm = quantPaintW03(MAT.oakWarm, q);

  // Deepened dark-slate plinth + asymmetric South entry stair & East dye-vat stone apron (non-boxy plan < 0.87, minY = -1.00m)
  stampW03Plinth(g, 10, 12, 164, 124, drowDark, drowPaving, S + 6, deckTile);
  stampW03Plinth(g, 46, 125, 82, 134, drowDark, drowPaving, S + 3);
  stampW03Plinth(g, 165, 36, 173, 76, drowDark, drowPaving, S + 4);

  // 6 Veinsilver-inlaid slate columns supporting tiered fungal-umbrella roof
  for (const px of [24, 87, 149]) {
    for (const pz of [24, 111]) {
      g.box(px - 4, S + 7, pz - 4, px + 4, S + 12, pz + 4, drowDark);
      g.box(px - 3, S + 13, pz - 3, px + 3, S + 66, pz + 3, drowSlate);
      g.box(px - 1, S + 16, pz - 4, px + 1, S + 62, pz + 4, veinsilver);
    }
  }
  g.box(20, S + 64, 21, 153, S + 67, 27, veinsilver);
  g.box(20, S + 64, 108, 153, S + 67, 114, veinsilver);
  g.box(21, S + 64, 21, 27, S + 67, 114, veinsilver);
  g.box(146, S + 64, 21, 152, S + 67, 114, veinsilver);
  g.box(84, S + 64, 21, 90, S + 67, 114, veinsilver);
  g.box(24, S + 64, 65, 149, S + 67, 71, veinsilver);

  // Twin Overlapping Bioluminescent Fungal Umbrella Roofs (`canopyY = S + 63 = 79`, solid buried cap core!)
  const capQ = ctx.lodLevel >= 1 ? 4 : 2;
  const stepH = ctx.lodLevel >= 1 ? 6 : 3;
  for (const [cx, cz, rxMax, rzMax, baseH, riseH] of [
    [62, 68, 58, 56, S + 66, 48],
    [118, 68, 52, 52, S + 68, 54],
  ]) {
    for (let z = cz - rzMax; z <= cz + rzMax; z += 1) {
      for (let x = cx - rxMax; x <= cx + rxMax; x += 1) {
        const qx = Math.floor(x / capQ) * capQ;
        const qz = Math.floor(z / capQ) * capQ;
        const r = Math.hypot((qx - cx) / rxMax, (qz - cz) / rzMax);
        if (r > 1.0) continue;
        const domeY = baseH + 3 + Math.round((riseH * Math.cos(r * Math.PI * 0.48)) / stepH) * stepH;
        fillColW03(g, x, baseH, baseH + 1, z, fungalGill);
        if (domeY > baseH + 3) fillColW03(g, x, baseH + 2, domeY - 2, z, W03_BURIED_CORE);
        fillColW03(g, x, domeY - 1, domeY, z, r < 0.34 ? fungalCyan : fungalViolet);
      }
    }
    g.box(cx - 5, S + 64, 64, cx + 5, baseH + 2, 72, drowSlate);
  }

  // 3 Vertical Spider-Silk Loom Frames with 100% CONTINUOUS Hole-Free Woven Silk Sheets + C: clothParts!
  const silkWeave = quantPaintW03(
    (x, y, z) => ((Math.floor(z / 6) + Math.floor(y / 10)) % 2 === 0
      ? MAT.spiderSilk(x, y, z)
      : MAT.violetSilk(x, y, z)),
    q
  );
  for (const [lx, z0, z1] of [[38, 34, 62], [38, 76, 104], [134, 38, 96]]) {
    g.box(lx - 2, S + 7, z0 - 2, lx + 2, S + 54, z0 + 2, oakDark);
    g.box(lx - 2, S + 7, z1 - 2, lx + 2, S + 54, z1 + 2, oakDark);
    g.box(lx - 2, S + 51, z0 - 3, lx + 2, S + 54, z1 + 3, veinsilver);
    g.box(lx - 2, S + 16, z0 - 2, lx + 2, S + 18, z1 + 2, oakWarm);
    g.box(lx - 1, S + 18, z0 + 2, lx, S + 51, z1 - 2, silkWeave);
  }

  // Veinsilver spinning wheel, East spore-dye vat & hanging cyan spore lamps
  g.box(108, S + 7, 38, 124, S + 16, 52, oakDark);
  g.box(116, S + 16, 40, 117, S + 31, 50, veinsilver);
  discFastW03(g, 168, 56, S + 5, S + 16, 4.5, 0, drowSlate);
  g.box(166, S + 17, 54, 170, S + 18, 58, 0x6af7ea, 'emissive_lamp');
  for (const [sx, sz] of [[30, 112], [144, 112]]) {
    g.box(sx, S + 56, sz, sx + 1, S + 64, sz + 1, veinsilver);
    g.box(sx - 2, S + 50, sz - 2, sx + 2, S + 55, sz + 2, 0x6af7ea, 'emissive_lamp');
  }

  const civicStructureMeta = {
    archetype: 'plaza_pavilion_stall',
    purpose: '双层紫蓝伞菌叠檐下界蛛丝织造棚、青纹银纺车与连续绷丝晾晒木框',
    deck: { x0: 16, x1: 157, z0: 16, z1: 119, y: S + 6 },
    clearPassage: { x0: 46, x1: 78, y0: S + 7, y1: S + 48, z0: 34, z1: 116 },
    canopyY: S + 63,
  };
  return finalizeCivicW03(id, g, ctx, civicStructureMeta);
}

// 3. `c7_homeb_drow_glowcap_waypavilion` — 卓尔荧伞引路亭 (`plaza_pavilion_stall`, W03 [P0 + C])
function buildDrowGlowcapWaypavilion(id, ctx = {}) {
  const q = ctx.lodLevel >= 1 ? 6 : 2;
  const S = W03_GRADE; // +16 cells shift -> minY = -1.00m
  const g = grid(156, 184, 156, VS);
  const cx = 77, cz = 77;

  const drowDark = quantPaintW03(MAT.drowDark, q);
  const drowSlate = quantPaintW03(MAT.drowSlate, q);
  const drowPaving = quantPaintW03(MAT.drowPaving, q);
  const centerTile = quantPaintW03(slab(0x3f546e), q);
  const veinsilver = quantPaintW03(MAT.veinsilver, q);
  const fungalGill = quantPaintW03(MAT.fungalGill, q);
  const fungalIndigo = quantPaintW03(MAT.fungalIndigo, q);
  const fungalCyan = quantPaintW03(MAT.fungalCyan, q);

  // Deepened circular/octagonal dark-slate plinth (y = 0..S+7, solid buried core, true octagonal/round plan < 0.80!)
  discFastW03(g, cx, cz, 0, S + 6, 70, 0, drowDark);
  discFastW03(g, cx, cz, 1, S + 5, 64, 0, W03_BURIED_CORE);
  discFastW03(g, cx, cz, S + 7, S + 7, 70, 0, drowPaving);
  discFastW03(g, cx, cz, S + 7, S + 7, 58, 0, centerTile);
  // South main stair apron & asymmetric East glow-spore milestone stele
  stampW03Plinth(g, 61, 140, 93, 152, drowDark, drowSlate, S + 4);
  stampW03Plinth(g, 138, 66, 151, 84, drowDark, drowPaving, S + 5);
  g.box(142, S + 6, 71, 148, S + 32, 79, drowSlate);
  g.box(144, S + 22, 73, 146, S + 29, 77, 0x56ffea, 'emissive_lamp');

  // 8 Carved dark-slate & veinsilver columns around R = 48 ring + ring-beam at y = S + 66..S + 71
  for (let k = 0; k < 8; k += 1) {
    const ang = (k * Math.PI) / 4 + Math.PI / 8;
    const px = Math.round(cx + Math.cos(ang) * 48);
    const pz = Math.round(cz + Math.sin(ang) * 48);
    g.box(px - 4, S + 8, pz - 4, px + 4, S + 13, pz + 4, drowDark);
    g.box(px - 3, S + 14, pz - 3, px + 3, S + 68, pz + 3, drowSlate);
    g.box(px - 1, S + 18, pz - 4, px + 1, S + 64, pz + 4, veinsilver);
  }
  discFastW03(g, cx, cz, S + 66, S + 71, 52, 42, veinsilver);
  g.box(cx - 48, S + 68, cz - 3, cx + 48, S + 72, cz + 3, drowSlate);
  g.box(cx - 3, S + 68, cz - 48, cx + 3, S + 72, cz + 48, drowSlate);

  // Double-Tiered Bioluminescent Cyan-Indigo Glowcap Umbrella Spire (solid buried cap core!)
  const capQ = ctx.lodLevel >= 1 ? 4 : 2;
  const stepH = ctx.lodLevel >= 1 ? 6 : 3;
  for (const [yBase, rMax, rise, topCol] of [
    [S + 69, 66, 35, fungalIndigo],
    [S + 108, 46, 46, fungalCyan],
  ]) {
    for (let z = cz - rMax; z <= cz + rMax; z += 1) {
      for (let x = cx - rMax; x <= cx + rMax; x += 1) {
        const qx = Math.floor(x / capQ) * capQ;
        const qz = Math.floor(z / capQ) * capQ;
        const r = Math.hypot(qx - cx, qz - cz) / rMax;
        if (r > 1.0) continue;
        const hy = yBase + 3 + Math.round((rise * Math.cos(r * Math.PI * 0.48)) / stepH) * stepH;
        fillColW03(g, x, yBase, yBase + 1, z, fungalGill);
        if (hy > yBase + 3) fillColW03(g, x, yBase + 2, hy - 2, z, W03_BURIED_CORE);
        fillColW03(g, x, hy - 1, hy, z, topCol);
      }
    }
  }
  discFastW03(g, cx, cz, S + 72, S + 110, 9, 0, drowSlate);
  g.box(cx - 3, S + 155, cz - 3, cx + 3, S + 165, cz + 3, 0x56ffea, 'emissive_lamp');

  // C: 4 Continuous Hole-Free Woven Silk Wayfinder Valance Banners pinned to the ring-beam!
  const bannerWeave = quantPaintW03(
    (x, y, z) => ((Math.floor((x + z) / 5) + Math.floor(y / 8)) % 2 === 0
      ? MAT.violetSilk(x, y, z)
      : MAT.spiderSilk(x, y, z)),
    q
  );
  g.box(29, S + 44, 63, 30, S + 66, 91, bannerWeave);
  g.box(124, S + 44, 63, 125, S + 66, 91, bannerWeave);
  g.box(63, S + 52, 29, 91, S + 66, 30, bannerWeave);
  g.box(63, S + 52, 124, 91, S + 66, 125, bannerWeave);

  // Hanging spore-lantern cages & NW scout tea-stove
  for (const [lx, lz] of [[77, 130], [77, 24], [24, 77], [130, 77]]) {
    g.box(lx, S + 58, lz, lx + 1, S + 70, lz + 1, veinsilver);
    g.box(lx - 2, S + 52, lz - 2, lx + 2, S + 57, lz + 2, 0x52ffea, 'emissive_lamp');
  }
  g.box(46, S + 8, 46, 60, S + 20, 58, drowDark);
  g.box(50, S + 21, 50, 56, S + 27, 55, veinsilver);
  g.box(51, S + 12, 58, 55, S + 15, 59, 0x52ffea, 'emissive_lamp');

  const civicStructureMeta = {
    archetype: 'plaza_pavilion_stall',
    purpose: '八角黑石双层萤蕈伞顶引路路亭、连续蛛丝引路垂幡、青蓝荧光菌笼与巡路斥候黑石茶灶',
    deck: { x0: 34, x1: 120, z0: 34, z1: 120, y: S + 7 },
    clearPassage: { x0: 65, x1: 89, y0: S + 8, y1: S + 50, z0: 66, z1: 112 },
    canopyY: S + 66,
  };
  return finalizeCivicW03(id, g, ctx, civicStructureMeta);
}

/* ============================================================================
 * GROUP 2: DUERGAR DEEP-FORGE ENCLAVE (灰矮人深炉矿铁组 × 3)
 * ========================================================================== */

// 4. c7_homeb_duergar_blackstone_kiln - 灰矮人黑岩焙烧窑 (house, W11 [P1])
function buildDuergarBlackstoneKiln(id, ctx = {}) {
  const q = ctx.lodLevel >= 1 ? 6 : 3;
  const grade = W11_GRADE;
  const g = grid(196, 188, 152, VS);
  const a = 20, b = 152, c = 20, d = 126;
  const treads = 16;
  const plate = 110;
  const mid = Math.floor((a + b) / 2);

  const basaltWall = quantPaintW03(MAT.basaltWall, q);
  const basaltDark = quantPaintW03(MAT.basaltDark, q);
  const forgedIron = quantPaintW03(MAT.forgedIron, q);
  const basaltPaving = quantPaintW03(MAT.basaltPaving, q);
  const darkIron = quantPaintW03(MAT.darkIron, q);
  const highlandSlate = quantPaintW03(MAT.highlandSlate, q);
  const firebrick = quantPaintW03(MAT.firebrick, q);
  const slagOre = quantPaintW03(MAT.slagOre, q);
  const rustIron = quantPaintW03(MAT.rustIron, q);
  const emberPane = quantPaintW03(paint('glaze', 0xd66a28), q);

  const windowOpts = { skipEast1F: true, chimneyXs: [mid - 16] };
  const core = buildW03HouseCore(g, {
    a, b, c, d,
    grade,
    treads,
    plate,
    wallPaint: basaltWall,
    plinthPaint: basaltDark,
    framePaint: forgedIron,
    plankPaint: basaltPaving,
    pavingPaint: basaltPaving,
    shutterPaint: darkIron,
    roofCover: highlandSlate,
    roofRise: 34,
    roofHip: false,
    roofOver: 6,
    paneMat: emberPane,
    throughGlass: false,
    lampHex: 0xff8429,
    windowOpts,
    lodLevel: ctx.lodLevel ?? 0,
  });

  // Four-facade 3D architectural relief: stepped crow-step gable copings (West & East), heavy battered basalt buttresses (Front, Rear, West, East) & flue ducts
  for (let step = 0; step < 6; step += 1) {
    const sy = plate + step * 6;
    const zSpan = 38 - step * 6;
    for (const gx of [a - 3, b + 1]) {
      g.box(gx, sy, 73 - zSpan, gx + 2, sy + 5, 73 - zSpan + 5, basaltDark);
      g.box(gx, sy, 73 + zSpan - 5, gx + 2, sy + 5, 73 + zSpan, basaltDark);
    }
  }
  // West (-X) battered stone buttresses & iron tie-plates flanking recessed windows
  for (const wz of [c + 12, 73, d - 12]) {
    stampW03Plinth(g, a - 6, wz - 3, a - 1, wz + 3, basaltDark, basaltPaving, grade - 1);
    g.box(a - 5, grade, wz - 2, a - 1, grade + 36, wz + 2, basaltDark);
    g.box(a - 3, grade + 37, wz - 2, a - 1, plate - 4, wz + 2, forgedIron);
  }
  // Front (+Z) & Rear (-Z) battered basalt buttress piers & corbelled iron lintel bands
  for (const bx of [a + 10, mid + 22, b - 10]) {
    g.box(bx - 2, 2, d + 1, bx + 2, grade + 38, d + 3, basaltDark);
    g.box(bx - 1, grade + 39, d + 1, bx + 1, plate - 4, d + 2, darkIron);
  }
  for (const rx of [a + 12, mid + 18, b - 12]) {
    stampW03Plinth(g, rx - 3, c - 5, rx + 3, c - 1, basaltDark, basaltPaving, grade - 1);
    g.box(rx - 2, grade, c - 4, rx + 2, grade + 44, c - 1, basaltDark);
    g.box(rx - 1, grade + 45, c - 3, rx + 1, plate - 4, c - 1, forgedIron);
  }
  // Rear (-Z) firebrick roast-flue chimney & recessed ash-cleanout niche
  stampW03Chimney(g, mid - 16, c, 170, firebrick, basaltPaving, darkIron, grade);
  g.box(mid + 2, grade + 4, c - 3, mid + 12, grade + 16, c - 1, firebrick);

  // Asymmetric East (+X) Twin Iron-Hooped Basalt Blast-Kiln Stacks via scanline discFastW03 (boxes < 350, plan < 0.84!)
  stampW03Plinth(g, b + 1, 30, 188, 118, basaltDark, basaltPaving, grade - 1);
  for (const [kz, topY] of [[50, 184], [92, 170]]) {
    discFastW03(g, 171, kz, grade, grade + 24, 14.5, 0, basaltDark);
    discFastW03(g, 171, kz, grade + 2, grade + 23, 10.5, 0, W03_BURIED_CORE);
    const stepY = ctx.lodLevel >= 1 ? 6 : 4;
    for (let y = grade + 25; y <= topY; y += stepY) {
      const yEnd = Math.min(topY, y + stepY - 1);
      const r = Math.max(7, Math.round(13.5 - ((y - (grade + 25)) / 138) * 6.5));
      const band = Math.floor(y / 21) % 2 === 0 && (y % 21) < stepY;
      discFastW03(g, 171, kz, y, yEnd, band ? r + 1 : r, 0, band ? darkIron : basaltWall);
      if (yEnd < topY - 4 && r > 4) {
        discFastW03(g, 171, kz, y, yEnd, r - 3, 0, W03_BURIED_CORE);
      }
    }
    // Glowing coal firebox grate on East stack face & ember throat at summit
    g.clearBox(180, grade + 3, kz - 3, 187, grade + 12, kz + 3);
    g.box(178, grade + 3, kz - 2, 181, grade + 9, kz + 2, 0xff6e1f, 'emissive_lamp');
    discFastW03(g, 171, kz, topY - 2, topY, 4.5, 0, 0xff7b26, 'emissive_lamp');
    // Iron flue breeching connecting stacks into East hall wall
    g.box(b, grade + 34, kz - 4, 162, grade + 44, kz + 4, darkIron);
  }
  // Riveted iron slag hopper on SE corner of kiln terrace
  g.box(160, grade, 106, 184, grade + 11, 116, rustIron);
  g.box(162, grade + 10, 108, 182, grade + 13, 114, slagOre);

  const plan = { a, b, c, d, mid, grade: core.grade, plate };
  finalizeW03HousePassages(g, plan, core.stairs, basaltPaving);

  return finalizeHouseW03(id, g, ctx, {
    plan,
    stairs: core.stairs,
    room0: '玄武岩焙矿炉堂',
    room1: '司炉工铁梁宿阁',
    zoneA: [b - 24, c + 60],
    zoneB: [b - 24, c + 34],
  });
}

// 5. c7_homeb_duergar_rail_ore_depot - 灰矮人矿轨转运栈 (plaza_pavilion_stall, W11 [P1])
function buildDuergarRailOreDepot(id, ctx = {}) {
  const q = ctx.lodLevel >= 1 ? 6 : 2;
  const S = W11_GRADE; // +18 cells shift -> minY = -1.125m (<= -1.10m)
  const g = grid(200, 134, 138, VS);

  const basaltDark = quantPaintW03(MAT.basaltDark, q);
  const basaltWall = quantPaintW03(MAT.basaltWall, q);
  const basaltPaving = quantPaintW03(MAT.basaltPaving, q);
  const darkIron = quantPaintW03(MAT.darkIron, q);
  const forgedIron = quantPaintW03(MAT.forgedIron, q);
  const rustIron = quantPaintW03(MAT.rustIron, q);
  const highlandSlate = quantPaintW03(MAT.highlandSlate, q);
  const copper = quantPaintW03(MAT.copper, q);
  const veinsilver = quantPaintW03(MAT.veinsilver, q);
  const slagOre = quantPaintW03(MAT.slagOre, q);
  const oakDark = quantPaintW03(MAT.oakDark, q);

  // Deepened basalt retaining plinth (minY = -1.125m) + asymmetric South loading ramp & 4-facade battered stone piers
  stampW03Plinth(g, 6, 8, 193, 124, basaltDark, basaltPaving, S + 6, basaltPaving);
  stampW03Plinth(g, 74, 125, 124, 134, basaltDark, basaltPaving, S + 3, basaltPaving);
  for (const px of [18, 72, 126, 180]) {
    g.box(px - 5, 1, 5, px + 5, S + 6, 8, darkIron);
    g.box(px - 5, 1, 124, px + 5, S + 6, 127, darkIron);
  }
  for (const pz of [24, 66, 108]) {
    g.box(3, 1, pz - 4, 6, S + 6, pz + 4, darkIron);
    g.box(193, 1, pz - 4, 196, S + 6, pz + 4, darkIron);
  }

  // Heavy basalt pillars & riveted dark-iron roof trusses (canopyY = S + 58 = 76)
  for (const px of [18, 72, 126, 180]) {
    for (const pz of [18, 92]) {
      g.box(px - 4, S + 7, pz - 4, px + 4, S + 60, pz + 4, basaltWall);
      g.box(px - 5, S + 7, pz - 5, px + 5, S + 13, pz + 5, basaltDark);
      g.box(px - 5, S + 54, pz - 5, px + 5, S + 60, pz + 5, darkIron);
    }
    g.box(px - 2, S + 58, 14, px + 2, S + 63, 98, darkIron);
    for (let z = 18; z <= 92; z += 1) {
      const v = Math.abs(z - 55) / 45;
      const topT = S + 62 + Math.round(38 * (1 - v)) + (v < 0.26 ? 8 : 0);
      fillColW03(g, px - 1, S + 60, topT, z, darkIron);
      fillColW03(g, px, S + 60, topT, z, darkIron);
      fillColW03(g, px + 1, S + 60, topT, z, darkIron);
    }
  }
  g.box(14, S + 58, 16, 185, S + 62, 21, darkIron);
  g.box(14, S + 58, 89, 185, S + 62, 94, darkIron);

  // Stepped Industrial Slate & Iron Clerestory Roof
  const stepH = ctx.lodLevel >= 1 ? 4 : 2;
  for (let z = 10; z <= 100; z += 1) {
    const v = Math.abs(z - 55) / 45;
    const clerestory = v < 0.26 ? 9 : 0;
    const hy = S + 62 + Math.round((38 * (1 - v) + clerestory) / stepH) * stepH;
    g.box(10, hy - 3, z, 189, hy, z, z % 12 < 2 ? darkIron : highlandSlate);
    if (Math.abs(v - 0.26) < 0.03) {
      g.box(14, hy - 9, z, 185, hy - 3, z, 0xf08838, 'emissive_lamp');
    }
  }
  g.box(10, S + 108, 53, 189, S + 113, 57, copper);

  // Narrow-Gauge Iron Minecart Track along Front Sorting Apron (z = 102..118)
  for (let x = 10; x <= 188; x += 6) {
    g.box(x, S + 7, 102, x + 2, S + 7, 118, oakDark);
  }
  g.box(8, S + 8, 104, 190, S + 9, 105, forgedIron);
  g.box(8, S + 8, 115, 190, S + 9, 116, forgedIron);

  // Two Riveted Iron Ore Minecarts brimming with Veinsilver & Glowing Ember Coal
  for (const [cx, oreCol, emit] of [[48, veinsilver, false], [146, 0x72ebed, true]]) {
    for (const wx of [cx - 7, cx + 7]) {
      for (const wz of [104, 115]) {
        g.box(wx - 2, S + 9, wz - 1, wx + 2, S + 13, wz + 1, darkIron);
      }
    }
    g.box(cx - 11, S + 13, 102, cx + 11, S + 25, 118, rustIron);
    g.box(cx - 12, S + 24, 101, cx + 12, S + 26, 119, darkIron);
    g.ellipsoid(cx, S + 27, 110, 9, 4, 6, oreCol, emit ? 'emissive_lamp' : 1);
  }

  // Partitioned Stone Ore Bunkers (Rear-West) & Stacked Ingot Pallets (East Bay)
  g.box(22, S + 7, 22, 66, S + 24, 44, basaltDark);
  g.box(25, S + 18, 25, 42, S + 26, 41, slagOre);
  g.box(46, S + 18, 25, 63, S + 27, 41, copper);
  for (let row = 0; row < 3; row += 1) {
    g.box(138 + row * 10, S + 7, 36, 145 + row * 10, S + 19, 64, row % 2 === 0 ? forgedIron : veinsilver);
  }

  const civicStructureMeta = {
    archetype: 'plaza_pavilion_stall',
    purpose: '生铁窄轨直通坑道的灰矮人分矿转运栈、满载青纹银矿车与分格矿料仓',
    deck: { x0: 12, x1: 187, z0: 14, z1: 120, y: S + 6 },
    clearPassage: { x0: 80, x1: 118, y0: S + 7, y1: S + 48, z0: 32, z1: 94 },
    canopyY: S + 58,
  };
  return finalizeCivicW03(id, g, ctx, civicStructureMeta);
}

// 6. c7_homeb_duergar_quench_hammer_forge - 灰矮人水淬机锤锻坊 (plaza_pavilion_stall, W11 [P1])
function buildDuergarQuenchHammerForge(id, ctx = {}) {
  const q = ctx.lodLevel >= 1 ? 6 : 2;
  const S = W11_GRADE; // +18 cells shift -> minY = -1.125m (<= -1.05m)
  const g = grid(182, 164, 148, VS);

  const basaltDark = quantPaintW03(MAT.basaltDark, q);
  const basaltWall = quantPaintW03(MAT.basaltWall, q);
  const basaltPaving = quantPaintW03(MAT.basaltPaving, q);
  const darkIron = quantPaintW03(MAT.darkIron, q);
  const forgedIron = quantPaintW03(MAT.forgedIron, q);
  const highlandSlate = quantPaintW03(MAT.highlandSlate, q);
  const copper = quantPaintW03(MAT.copper, q);
  const firebrick = quantPaintW03(MAT.firebrick, q);
  const oakDark = quantPaintW03(MAT.oakDark, q);
  const oakWarm = quantPaintW03(MAT.oakWarm, q);
  const quenchOil = quantPaintW03(slab(0x374c59), q);

  // Deepened basalt foundation plinth (minY = -1.125m) + South forge threshold apron & 4-facade iron-shod buttresses
  stampW03Plinth(g, 8, 8, 169, 133, basaltDark, basaltPaving, S + 7, basaltPaving);
  stampW03Plinth(g, 64, 134, 110, 143, basaltDark, basaltPaving, S + 4, basaltPaving);
  for (const px of [20, 89, 158]) {
    g.box(px - 5, 1, 5, px + 5, S + 7, 8, darkIron);
  }
  for (const pz of [28, 74, 114]) {
    g.box(5, 1, pz - 4, 8, S + 7, pz + 4, darkIron);
    g.box(170, 1, pz - 4, 173, S + 7, pz + 4, darkIron);
  }

  // Stout basalt & iron-strapped smithy pillars + heavy pitched slate roof (canopyY = S + 62 = 80)
  for (const px of [20, 89, 158]) {
    for (const pz of [20, 114]) {
      if (px === 89 && pz === 114) continue;
      g.box(px - 4, S + 8, pz - 4, px + 4, S + 64, pz + 4, basaltWall);
      g.box(px - 5, S + 56, pz - 5, px + 5, S + 63, pz + 5, darkIron);
    }
  }
  g.box(16, S + 61, 16, 162, S + 65, 23, darkIron);
  g.box(16, S + 61, 111, 162, S + 65, 118, darkIron);
  g.box(16, S + 61, 16, 23, S + 65, 118, darkIron);
  g.box(155, S + 61, 16, 162, S + 65, 118, darkIron);

  const stepH = ctx.lodLevel >= 1 ? 4 : 2;
  for (let z = 10; z <= 124; z += 1) {
    const v = Math.abs(z - 67) / 57;
    const hy = S + 65 + Math.round((44 * (1 - v)) / stepH) * stepH;
    g.box(10, hy - 3, z, 167, hy, z, z % 9 === 0 ? copper : highlandSlate);
  }

  // Roaring Hooded Blast-Furnace & Tall Chimney Stack rising through NW roof to y = S + 143 = 161
  g.box(26, S + 8, 24, 68, S + 56, 54, firebrick);
  g.clearBox(34, S + 12, 44, 60, S + 32, 55);
  g.box(36, S + 12, 34, 58, S + 16, 50, 0xff6e1f, 'emissive_lamp');
  g.box(36, S + 57, 26, 58, S + 143, 46, basaltWall);
  g.box(40, S + 60, 30, 54, S + 138, 42, W03_BURIED_CORE);
  g.box(34, S + 139, 24, 60, S + 143, 48, darkIron);

  // Levered Cam-Wheel Trip-Hammer Assembly & Forged Steel Anvil on East Bay
  g.box(136, S + 8, 52, 150, S + 44, 70, oakDark);
  discFastW03(g, 143, 44, S + 20, S + 26, 11, 0, darkIron);
  strand(g, [[144, S + 34, 61], [112, S + 36, 61]], oakWarm, 3.0);
  g.box(107, S + 24, 57, 117, S + 36, 65, darkIron);
  g.box(106, S + 8, 56, 118, S + 19, 66, forgedIron);

  // Steaming Stone Oil-Quench Trough on West Front Bay
  g.box(28, S + 8, 74, 60, S + 20, 100, basaltDark);
  g.box(32, S + 17, 78, 56, S + 19, 96, quenchOil);
  g.box(38, S + 19, 84, 50, S + 21, 90, 0xff7c29, 'emissive_lamp');

  const civicStructureMeta = {
    archetype: 'plaza_pavilion_stall',
    purpose: '重型杠杆落锤架与石砌油淬槽深炉锻坊、高耸砖石风箱炉囱与铁砧工位',
    deck: { x0: 14, x1: 163, z0: 16, z1: 124, y: S + 7 },
    clearPassage: { x0: 71, x1: 102, y0: S + 8, y1: S + 50, z0: 46, z1: 124 },
    canopyY: S + 62,
  };
  return finalizeCivicW03(id, g, ctx, civicStructureMeta);
}

/* ============================================================================
 * GROUP 3: GNOME CLOCKWORK ENCLAVE (侏儒发条铜管组 × 3)
 * ========================================================================== */

// 7. c7_homeb_gnome_cogwheel_horology - 侏儒齿轮钟表屋 (house, W12 [P1] small_building + kineticParts)
function buildGnomeCogwheelHorology(id, ctx = {}) {
  const q = ctx.lodLevel >= 1 ? 6 : 2;
  const grade = W11_GRADE;
  const g = grid(190, 186, 158, VS);
  const a = 32, b = 166, c = 18, d = 128;
  const treads = 17;
  const plate = 113;
  const mid = Math.floor((a + b) / 2);

  const gnomePlaster = quantPaintW03(MAT.gnomePlaster, q);
  const gnomeStone = quantPaintW03(MAT.gnomeStone, q);
  const oakDark = quantPaintW03(MAT.oakDark, q);
  const plankHoney = quantPaintW03(MAT.plankHoney, q);
  const gnomePaving = quantPaintW03(MAT.gnomePaving, q);
  const tealSilk = quantPaintW03(MAT.tealSilk, q);
  const patinaCopper = quantPaintW03(MAT.patinaCopper, q);
  const brass = quantPaintW03(MAT.brass, q);
  const copper = quantPaintW03(MAT.copper, q);
  const skyPane = quantPaintW03(paint('glaze', 0x76cde0), q);

  const windowOpts = { skipWest1F: true, chimneyXs: [mid - 16] };
  const core = buildW03HouseCore(g, {
    a, b, c, d,
    grade,
    treads,
    plate,
    wallPaint: gnomePlaster,
    plinthPaint: gnomeStone,
    framePaint: oakDark,
    plankPaint: plankHoney,
    pavingPaint: gnomePaving,
    shutterPaint: tealSilk,
    roofCover: patinaCopper,
    roofRise: 44,
    roofHip: false,
    roofKick: 5,
    roofOver: 6,
    paneMat: skyPane,
    throughGlass: false,
    lampHex: 0xffcf54,
    windowOpts,
    lodLevel: ctx.lodLevel ?? 0,
  });

  // 1. Front (+Z) Gable Interlocking Brass & Copper Cogwheel Clockface & Swinging Pendulum (z = d+1..d+4)
  const toothStep = ctx.lodLevel >= 1 ? 2 : 1;
  for (const [gx, gy, gr, col] of [
    [mid, 132, 14, brass],
    [mid - 18, 123, 9, copper],
    [mid + 17, 137, 8, brass],
  ]) {
    for (let dy = -gr - 2; dy <= gr + 2; dy += toothStep) {
      for (let dx = -gr - 2; dx <= gr + 2; dx += toothStep) {
        const r = Math.hypot(dx, dy);
        const ang = Math.atan2(dy, dx);
        const tooth = Math.cos(ang * 10) > 0.38 ? 2 : 0;
        if (r >= gr - 3 && r <= gr + tooth) {
          g.box(gx + dx, gy + dy, d + 1, gx + dx + toothStep - 1, gy + dy + toothStep - 1, d + 2, col);
        }
      }
    }
    g.box(gx - gr, gy - 1, d + 1, gx + gr, gy + 1, d + 2, col);
    g.box(gx - 1, gy - gr, d + 1, gx + 1, gy + gr, d + 2, col);
    // Use shared emissive_lamp channel so total draw calls stay <= 4!
    g.box(gx - 2, gy - 2, d + 2, gx + 2, gy + 2, d + 4, 0xffd666, 'emissive_lamp');
  }
  // Brass pendulum bob suspended beside portal (x = mid - 20, clear of 27x38 doorway)
  g.box(mid - 20, 82, d + 2, mid - 19, 122, d + 2, brass);
  discFastW03(g, mid - 19, d + 2, 76, 82, 4.5, 0, copper);

  // 2. West (-X) Octagonal Copper-Domed Escapement Turret Bay (x = 4..32, z = 48..92, deepened plinth down to y = 0!)
  stampW03Plinth(g, 4, 44, 34, 96, gnomeStone, gnomePaving, grade - 1);
  discFastW03(g, 19, 70, grade, 122, 14, 0, gnomePlaster);
  discFastW03(g, 19, 70, grade + 4, 118, 10, 0, W03_BURIED_CORE);
  discFastW03(g, 19, 70, grade, grade + 14, 15, 0, gnomeStone);
  const stepH = ctx.lodLevel >= 1 ? 4 : 2;
  for (let y = 123; y <= 150; y += stepH) {
    const t = (y - 123) / 27;
    const rr = Math.max(2, Math.round(15 * Math.cos(t * Math.PI * 0.48)));
    discFastW03(g, 19, 70, y, Math.min(150, y + stepH - 1), rr, 0, patinaCopper);
  }
  g.box(18, 151, 69, 20, 160, 71, brass);

  // 3. Rear (-Z) Masonry Chimney & Stone-Footed Timber Buttresses
  stampW03Chimney(g, mid - 16, c, 174, gnomeStone, gnomePaving, patinaCopper, grade);
  for (const rx of [a + 14, b - 14]) {
    stampW03Plinth(g, rx - 3, c - 5, rx + 3, c - 1, gnomeStone, gnomePaving, grade - 1);
    g.box(rx - 2, grade, c - 4, rx + 2, plate - 4, c - 1, oakDark);
  }

  // 4. East (+X) Brass Escapement Conduit Flues & Stone-Footed Oak Pilasters
  for (const ez of [c + 14, d - 14]) {
    stampW03Plinth(g, b + 1, ez - 3, b + 5, ez + 3, gnomeStone, gnomePaving, grade - 1);
    g.box(b + 1, grade, ez - 2, b + 4, plate - 4, ez + 2, oakDark);
  }
  g.box(b + 1, grade + 18, 66, b + 4, grade + 72, 69, brass);
  g.box(b + 1, grade + 24, 75, b + 4, grade + 68, 78, copper);
  g.box(b + 1, grade + 44, 64, b + 5, grade + 47, 80, oakDark);

  const plan = { a, b, c, d, mid, grade: core.grade, plate };
  finalizeW03HousePassages(g, plan, core.stairs, gnomePaving);

  return finalizeHouseW03(id, g, ctx, {
    plan,
    stairs: core.stairs,
    room0: '擒纵摆轮装配坊',
    room1: '精密星盘校准阁',
    zoneA: [b - 24, c + 60],
    zoneB: [b - 24, c + 34],
  });
}

// 8. c7_homeb_gnome_clockdrive_test_shed - 侏儒发条动力试车棚 (plaza_pavilion_stall, W11 [P1])
function buildGnomeClockdriveTestShed(id, ctx = {}) {
  const q = ctx.lodLevel >= 1 ? 6 : 2;
  const S = W11_GRADE; // +18 cells shift -> minY = -1.125m (<= -1.05m)
  const g = grid(186, 150, 134, VS);

  const gnomeStone = quantPaintW03(MAT.gnomeStone, q);
  const gnomePaving = quantPaintW03(MAT.gnomePaving, q);
  const oakDark = quantPaintW03(MAT.oakDark, q);
  const oakWarm = quantPaintW03(MAT.oakWarm, q);
  const plankHoney = quantPaintW03(MAT.plankHoney, q);
  const brass = quantPaintW03(MAT.brass, q);
  const copper = quantPaintW03(MAT.copper, q);
  const patinaCopper = quantPaintW03(MAT.patinaCopper, q);

  // Deepened gnome-stone plinth (minY = -1.125m) + asymmetric South rollout apron & 4-facade stone buttress piers
  stampW03Plinth(g, 6, 8, 179, 119, gnomeStone, gnomePaving, S + 6, gnomePaving);
  stampW03Plinth(g, 82, 120, 126, 129, gnomeStone, gnomePaving, S + 3, gnomePaving);
  for (const px of [20, 76, 132, 172]) {
    g.box(px - 4, 1, 5, px + 4, S + 6, 8, gnomeStone);
  }
  for (const pz of [24, 64, 104]) {
    g.box(3, 1, pz - 3, 6, S + 6, pz + 3, gnomeStone);
    g.box(180, 1, pz - 3, 182, S + 6, pz + 3, gnomeStone);
  }

  // Timber & Brass-Bracketed Tinker Shed Pillars (canopyY = S + 58 = 76)
  for (const px of [20, 76, 132]) {
    for (const pz of [20, 104]) {
      g.box(px - 3, S + 7, pz - 3, px + 3, S + 74, pz + 3, oakDark);
      g.box(px - 4, S + 7, pz - 4, px + 4, S + 13, pz + 4, gnomeStone);
      strand(g, [[px, S + 48, pz], [px + (px < 76 ? 10 : -10), S + 60, pz]], brass, 1.4);
    }
  }
  g.box(16, S + 58, 17, 136, S + 62, 23, oakDark);
  g.box(16, S + 58, 101, 136, S + 62, 107, oakDark);
  g.box(17, S + 58, 17, 23, S + 62, 107, oakDark);
  g.box(129, S + 58, 17, 135, S + 62, 107, oakDark);

  // Hipped Patina-Copper Tile Roof via scanline fillColW03 (zero per-column g.box overhead!) + Rotary Brass Wind-Turbine Stack
  const roofQ = ctx.lodLevel >= 1 ? 4 : 2;
  const stepH = ctx.lodLevel >= 1 ? 4 : 2;
  for (let z = 10; z <= 114; z += 1) {
    for (let x = 10; x <= 142; x += 1) {
      const qx = Math.floor(x / roofQ) * roofQ;
      const qz = Math.floor(z / roofQ) * roofQ;
      const u = Math.abs(qx - 76) / 66;
      const v = Math.abs(qz - 62) / 52;
      const hy = S + 62 + Math.round((36 * (1 - Math.max(u * 0.85, v))) / stepH) * stepH;
      fillColW03(g, x, hy - 2, hy, z, (qx + qz) % 16 === 0 ? brass : patinaCopper);
    }
  }
  g.box(73, S + 60, 20, 79, S + 98, 104, oakDark);
  g.clearBox(68, S + 60, 26, 84, S + 78, 98);
  discFastW03(g, 76, 62, S + 92, S + 115, 9, 0, copper);
  discFastW03(g, 76, 62, S + 115, S + 122, 13, 6, brass);
  g.box(75, S + 114, 46, 77, S + 129, 78, brass);

  // Sloped Wooden Test-Track Ramp & Geared Clockwork Crawler Cart on East Yard
  for (let z = 24; z <= 106; z += 1) {
    const ry = S + Math.max(7, Math.round(26 - ((z - 24) / 82) * 19));
    for (let x = 142; x <= 172; x += 1) {
      fillColW03(g, x, S + 7, ry, z, z % 6 === 0 ? oakDark : plankHoney);
    }
    fillColW03(g, 142, ry + 1, ry + 3, z, brass);
    fillColW03(g, 143, ry + 1, ry + 3, z, brass);
    fillColW03(g, 171, ry + 1, ry + 3, z, brass);
    fillColW03(g, 172, ry + 1, ry + 3, z, brass);
  }
  g.box(148, S + 20, 46, 166, S + 29, 64, copper);
  g.box(156, S + 29, 53, 158, S + 39, 57, brass);
  g.ellipsoid(157, S + 40, 55, 1.5, 4, 5, brass);
  g.box(152, S + 24, 64, 162, S + 27, 65, 0x80f0ff, 'emissive_lamp');

  // Brass Pressure-Boiler Manifold & Worktable on West Bay
  discFastW03(g, 38, 42, S + 7, S + 38, 10, 0, copper);
  discFastW03(g, 38, 42, S + 22, S + 24, 11, 0, brass);
  g.box(26, S + 7, 64, 52, S + 19, 88, oakWarm);

  const civicStructureMeta = {
    archetype: 'plaza_pavilion_stall',
    purpose: '铜瓦发条动力试车工棚、屋顶旋转排烟风帽、木制试车斜坡与黄铜气压表台',
    deck: { x0: 14, x1: 174, z0: 16, z1: 112, y: S + 6 },
    clearPassage: { x0: 84, x1: 122, y0: S + 7, y1: S + 48, z0: 28, z1: 112 },
    canopyY: S + 58,
  };
  return finalizeCivicW03(id, g, ctx, civicStructureMeta);
}

// 9. c7_homeb_gnome_brass_pipe_organ_house - 侏儒黄铜管风琴居 (house, W11 [P1])
function buildGnomeBrassPipeOrganHouse(id, ctx = {}) {
  const q = ctx.lodLevel >= 1 ? 6 : 2;
  const grade = W11_GRADE;
  const g = grid(196, 194, 156, VS);
  const a = 22, b = 156, c = 20, d = 130;
  const treads = 17;
  const plate = 113;
  const mid = Math.floor((a + b) / 2);

  const gnomePlaster = quantPaintW03(MAT.gnomePlaster, q);
  const gnomeStone = quantPaintW03(MAT.gnomeStone, q);
  const oakDark = quantPaintW03(MAT.oakDark, q);
  const plankHoney = quantPaintW03(MAT.plankHoney, q);
  const gnomePaving = quantPaintW03(MAT.gnomePaving, q);
  const crimsonSilk = quantPaintW03(MAT.crimsonSilk, q);
  const creamSilk = quantPaintW03(MAT.creamSilk, q);
  const gnomeSlate = quantPaintW03(MAT.gnomeSlate, q);
  const brass = quantPaintW03(MAT.brass, q);
  const copper = quantPaintW03(MAT.copper, q);
  const forgedIron = quantPaintW03(MAT.forgedIron, q);
  const skyPane = quantPaintW03(paint('glaze', 0x7bc2d8), q);

  const windowOpts = { skipEast1F: true, chimneyXs: [mid - 18] };
  const core = buildW03HouseCore(g, {
    a, b, c, d,
    grade,
    treads,
    plate,
    wallPaint: gnomePlaster,
    plinthPaint: gnomeStone,
    framePaint: oakDark,
    plankPaint: plankHoney,
    pavingPaint: gnomePaving,
    shutterPaint: crimsonSilk,
    roofCover: gnomeSlate,
    roofRise: 44,
    roofHip: false,
    roofKick: 5,
    roofOver: 6,
    paneMat: skyPane,
    throughGlass: false,
    lampHex: 0xffd05c,
    windowOpts,
    lodLevel: ctx.lodLevel ?? 0,
  });

  // 1. Front (+Z) Gable Brass Organ-Pipe Choir Relief above doorway (y = 74..168, z = d+1..d+4)
  for (let k = -4; k <= 4; k += 1) {
    const px = mid + k * 6;
    const topH = 166 - Math.abs(k) * 9;
    g.box(px - 2, 74, d + 1, px + 2, topH, d + 4, Math.abs(k) % 2 === 0 ? brass : copper);
    g.clearBox(px - 1, 82, d + 4, px + 1, 85, d + 4);
  }
  g.box(mid - 28, 71, d + 1, mid + 28, 74, d + 5, oakDark);

  // 2. East (+X) Asymmetric Grand Acoustic Bass-Pipe Rank & Bellows Chest Wing (x = 157..186, reaching y = 191, plan < 0.84!)
  stampW03Plinth(g, b + 1, 34, 186, 114, gnomeStone, gnomePaving, grade - 1);
  g.box(b + 1, grade, 38, 182, grade + 22, 108, oakDark);
  g.box(b + 3, grade + 8, 42, 180, grade + 16, 104, creamSilk);
  for (let i = 0; i < 6; i += 1) {
    const pz = 44 + i * 11;
    const topY = Math.min(191, 148 + (i < 3 ? i * 18 : (5 - i) * 16));
    discFastW03(g, 169, pz, grade + 23, topY, 4.0, 0, i % 2 === 0 ? brass : copper);
  }
  g.box(b, 108, 40, 174, 111, 106, forgedIron);

  // 3. Rear (-Z) Stone Chimney + 3-Pipe Copper Harmonic Echo-Flute Relief Bracket & Stone Pilasters
  stampW03Chimney(g, mid - 18, c, 174, gnomeStone, gnomePaving, copper, grade);
  g.box(mid + 10, 56, c - 4, mid + 32, 59, c - 1, oakDark);
  for (let i = 0; i < 3; i += 1) {
    const px = mid + 14 + i * 7;
    g.box(px - 2, 60, c - 4, px + 2, 116 - i * 8, c - 1, i % 2 === 0 ? copper : brass);
  }

  // 4. West (-X) Acoustic Timber Buttresses & 4-Chime Brass Treble Resonator Relief Bracket
  for (const wz of [c + 12, d - 12]) {
    stampW03Plinth(g, a - 5, wz - 3, a - 1, wz + 3, gnomeStone, gnomePaving, grade - 1);
    g.box(a - 4, grade, wz - 2, a - 1, plate - 4, wz + 2, oakDark);
  }
  g.box(a - 4, 54, 65, a - 1, 57, 85, oakDark);
  for (let i = 0; i < 4; i += 1) {
    const pz = 67 + i * 5;
    g.box(a - 4, 58, pz - 1, a - 1, 108 - i * 5, pz + 1, i % 2 === 0 ? brass : copper);
  }

  const plan = { a, b, c, d, mid, grade: core.grade, plate };
  finalizeW03HousePassages(g, plan, core.stairs, gnomePaving);

  return finalizeHouseW03(id, g, ctx, {
    plan,
    stairs: core.stairs,
    room0: '风箱踏板共鸣琴厅',
    room1: '乐匠松木谱匣阁',
    zoneA: [b - 24, c + 62],
    zoneB: [b - 24, c + 34],
  });
}

/* ============================================================================
 * GROUP 4: HALFLING RIVER-VALE VILLAGE (半身人草皮溪畔组 × 3)
 * ========================================================================== */

// 10. c7_homeb_halfling_turf_archdoor_cot - 半身人覆草圆拱门农舍 (house, W12 [P1] medium_building)
function buildHalflingTurfArchdoorCot(id, ctx = {}) {
  const q = ctx.lodLevel >= 1 ? 6 : 2;
  const grade = W11_GRADE;
  const g = grid(202, 160, 164, VS);
  const a = 20, b = 158, c = 20, d = 132;
  const treads = 16;
  const plate = 110;
  const mid = Math.floor((a + b) / 2);

  const shirePlaster = quantPaintW03(MAT.shirePlaster, q);
  const shireCobble = quantPaintW03(MAT.shireCobble, q);
  const shireBrick = quantPaintW03(MAT.shireBrick, q);
  const oakWarm = quantPaintW03(MAT.oakWarm, q);
  const plankHoney = quantPaintW03(MAT.plankHoney, q);
  const shirePaving = quantPaintW03(MAT.shirePaving, q);
  const pineShutter = quantPaintW03(MAT.pineShutter, q);
  const turfRoof = quantPaintW03(MAT.turfRoof, q);
  const turfBright = quantPaintW03(MAT.turfBright, q);
  const mossDeep = quantPaintW03(MAT.mossDeep, q);
  const pumpkinGlaze = quantPaintW03(paint('glaze', 0xe67e28), q);
  const amberPane = quantPaintW03(paint('glaze', 0xdba95a), q);

  const windowOpts = { skipEast1F: true, chimneyXs: [mid - 14] };
  const core = buildW03HouseCore(g, {
    a, b, c, d,
    grade,
    treads,
    plate,
    wallPaint: shirePlaster,
    plinthPaint: shireCobble,
    framePaint: oakWarm,
    plankPaint: plankHoney,
    pavingPaint: shirePaving,
    shutterPaint: pineShutter,
    roofCover: turfRoof,
    roofRise: 34,
    roofHip: true,
    roofOver: 7,
    paneMat: amberPane,
    throughGlass: false,
    lampHex: 0xffcb57,
    windowOpts,
    lodLevel: ctx.lodLevel ?? 0,
  });

  // 1. Front (+Z) Pine-Green Stepped Arch Door Surround framing the unobstructed 27x38 doorway
  const doorHalf = 13;
  const doorH = 38;
  for (const s of [-1, 1]) {
    g.box(mid + s * (doorHalf + 4) - 2, grade, d + 1, mid + s * (doorHalf + 4) + 2, grade + doorH + 3, d + 4, pineShutter);
  }
  g.box(mid - doorHalf - 3, grade + doorH + 1, d + 1, mid + doorHalf + 3, grade + doorH + 5, d + 4, pineShutter);

  // Lush Turf Cushions & Wildflower Tufts atop the Meadow Roof (quantized to keep quad count crisp)
  const tuftStep = ctx.lodLevel >= 1 ? 22 : 16;
  for (let z = c + 8; z <= d - 8; z += tuftStep) {
    for (let x = a + 10; x <= b - 10; x += tuftStep) {
      for (let y = plate + 36; y >= plate + 2; y -= 1) {
        if (g.get(x, y, z)) {
          g.box(x - 2, y + 1, z - 2, x + 2, y + 2, z + 2, turfBright);
          g.box(x, y + 3, z, x + 1, y + 3, z + 1, (x + z) % 2 === 0 ? 0xfff4c2 : 0xf59eb0);
          break;
        }
      }
    }
  }

  // 2. East (+X) Raised Timber Kitchen-Garden Bed with Plump Orange Pumpkins & Herb Rows (x = b+1..196)
  stampW03Plinth(g, b + 1, 24, 196, 134, shireCobble, shirePaving, grade - 1);
  g.box(164, grade, 34, 192, grade + 7, 118, oakWarm);
  g.box(166, grade + 6, 36, 190, grade + 8, 116, mossDeep);
  for (const [px, pz] of [[173, 48], [184, 62], [174, 82], [183, 98]]) {
    discFastW03(g, px, pz, grade + 9, grade + 14, 4.8, 0, pumpkinGlaze);
    g.box(px, grade + 15, pz, px + 1, grade + 17, pz + 1, turfBright);
  }

  // 3. Rear (-Z) Brick Hearth Chimney & Cobble-Footed Oak Pilasters
  stampW03Chimney(g, mid - 14, c, 158, shireBrick, shirePaving, shireCobble, grade);
  for (const rx of [a + 14, b - 14]) {
    stampW03Plinth(g, rx - 3, c - 5, rx + 3, c - 1, shireCobble, shirePaving, grade - 1);
    g.box(rx - 2, grade, c - 4, rx + 2, plate - 4, c - 1, oakWarm);
  }

  // 4. West (-X) Cobble-Footed Oak Buttresses & Covered Firewood Rack
  for (const wz of [c + 12, d - 12]) {
    stampW03Plinth(g, a - 5, wz - 3, a - 1, wz + 3, shireCobble, shirePaving, grade - 1);
    g.box(a - 4, grade, wz - 2, a - 1, plate - 4, wz + 2, oakWarm);
  }
  stampW03Plinth(g, a - 7, 62, a - 1, 90, shireCobble, shirePaving, grade - 1);
  g.box(a - 6, grade, 64, a - 1, grade + 14, 88, plankHoney);
  g.box(a - 7, grade + 20, 62, a - 1, grade + 22, 90, turfRoof);

  const plan = { a, b, c, d, mid, grade: core.grade, plate };
  finalizeW03HousePassages(g, plan, core.stairs, shirePaving);

  return finalizeHouseW03(id, g, ctx, {
    plan,
    stairs: core.stairs,
    room0: '圆拱门暖炉茶厅',
    room1: '雏菊草坡阁楼',
    zoneA: [b - 24, c + 60],
    zoneB: [b - 24, c + 34],
  });
}

// 11. c7_homeb_halfling_thatch_jam_kitchen - 半身人茅顶果酱厨坊 (house, W12 [P1] small_building)
function buildHalflingThatchJamKitchen(id, ctx = {}) {
  const q = ctx.lodLevel >= 1 ? 6 : 2;
  const grade = W11_GRADE;
  const g = grid(186, 170, 148, VS);
  const a = 18, b = 152, c = 16, d = 122;
  const treads = 16;
  const plate = 110;
  const mid = Math.floor((a + b) / 2);

  const shirePlaster = quantPaintW03(MAT.shirePlaster, q);
  const shireBrick = quantPaintW03(MAT.shireBrick, q);
  const oakWarm = quantPaintW03(MAT.oakWarm, q);
  const oakDark = quantPaintW03(MAT.oakDark, q);
  const plankHoney = quantPaintW03(MAT.plankHoney, q);
  const shirePaving = quantPaintW03(MAT.shirePaving, q);
  const crimsonSilk = quantPaintW03(MAT.crimsonSilk, q);
  const wheatThatch = quantPaintW03(MAT.wheatThatch, q);
  const berryGlaze = quantPaintW03(paint('glaze', 0xc42948), q);
  const amberPane = quantPaintW03(paint('glaze', 0xdca854), q);

  const windowOpts = { skipEast1F: true, chimneyXs: [mid - 14] };
  const core = buildW03HouseCore(g, {
    a, b, c, d,
    grade,
    treads,
    plate,
    wallPaint: shirePlaster,
    plinthPaint: shireBrick,
    framePaint: oakWarm,
    plankPaint: plankHoney,
    pavingPaint: shirePaving,
    shutterPaint: crimsonSilk,
    roofCover: wheatThatch,
    roofRise: 40,
    roofHip: false,
    roofSag: 4,
    roofOver: 6,
    paneMat: amberPane,
    throughGlass: false,
    lampHex: 0xffc74f,
    windowOpts,
    lodLevel: ctx.lodLevel ?? 0,
  });

  // 1. East (+X) Berry-Press Timber Lean-To Arbor, Coopered Jam Vats & Wax-Sealed Berry Jar Rack (x = b+1..181)
  stampW03Plinth(g, b + 1, 20, 181, 120, shireBrick, shirePaving, grade - 1);
  const stepH = ctx.lodLevel >= 1 ? 4 : 2;
  for (let j = 0; j <= 22; j += 1) {
    const ry = grade + 52 - Math.round((j * 0.65) / stepH) * stepH;
    g.box(b + j, ry, 28, b + j, ry + 2, 108, wheatThatch);
  }
  for (const pz of [30, 68, 106]) {
    g.box(172, grade, pz, 175, grade + 38, pz + 3, oakWarm);
  }
  for (const bz of [42, 62]) {
    discFastW03(g, 163, bz, grade, grade + 14, 6.2, 0, oakWarm);
    discFastW03(g, 163, bz, grade + 14, grade + 15, 5.2, 0, berryGlaze);
  }
  g.box(154, grade, 80, 168, grade + 26, 102, oakDark);
  for (const jy of [grade + 9, grade + 19]) {
    for (let jz = 83; jz <= 99; jz += 6) {
      g.box(160, jy, jz - 1, 164, jy + 5, jz + 1, berryGlaze);
    }
  }

  // 2. Rear (-Z) Brick Oven Chimney & Brick-Footed Oak Pilasters
  stampW03Chimney(g, mid - 14, c, 166, shireBrick, shirePaving, oakDark, grade);
  for (const rx of [a + 14, b - 14]) {
    stampW03Plinth(g, rx - 3, c - 5, rx + 3, c - 1, shireBrick, shirePaving, grade - 1);
    g.box(rx - 2, grade, c - 4, rx + 2, plate - 4, c - 1, oakWarm);
  }

  // 3. West (-X) Brick-Footed Oak Buttresses & Copper Berry-Drying Rack
  for (const wz of [c + 12, d - 12]) {
    stampW03Plinth(g, a - 5, wz - 3, a - 1, wz + 3, shireBrick, shirePaving, grade - 1);
    g.box(a - 4, grade, wz - 2, a - 1, plate - 4, wz + 2, oakWarm);
  }
  g.box(a - 5, grade + 20, 56, a - 1, grade + 23, 82, oakDark);
  g.box(a - 4, grade + 24, 60, a - 1, grade + 28, 78, crimsonSilk);

  const plan = { a, b, c, d, mid, grade: core.grade, plate };
  finalizeW03HousePassages(g, plan, core.stairs, shirePaving);

  return finalizeHouseW03(id, g, ctx, {
    plan,
    stairs: core.stairs,
    room0: '覆盆子铜锅熬酱坊',
    room1: '蜜糖果干储藏阁',
    zoneA: [b - 24, c + 56],
    zoneB: [b - 24, c + 30],
  });
}

// 12. c7_homeb_halfling_creek_grist_cot - 半身人溪畔小水磨屋 (house, W12 [P1] medium_building)
function buildHalflingCreekGristCot(id, ctx = {}) {
  const q = ctx.lodLevel >= 1 ? 6 : 2;
  const grade = W11_GRADE;
  const g = grid(210, 168, 158, VS);
  const a = 18, b = 156, c = 18, d = 128;
  const treads = 16;
  const plate = 110;
  const mid = Math.floor((a + b) / 2);

  const shirePlaster = quantPaintW03(MAT.shirePlaster, q);
  const shireCobble = quantPaintW03(MAT.shireCobble, q);
  const oakDark = quantPaintW03(MAT.oakDark, q);
  const oakWarm = quantPaintW03(MAT.oakWarm, q);
  const plankHoney = quantPaintW03(MAT.plankHoney, q);
  const shirePaving = quantPaintW03(MAT.shirePaving, q);
  const pineShutter = quantPaintW03(MAT.pineShutter, q);
  const cedarRed = quantPaintW03(MAT.cedarRed, q);
  const marshWater = quantPaintW03(MAT.marshWater, q);
  const skyPane = quantPaintW03(paint('glaze', 0x7cb8c8), q);

  const windowOpts = { skipEast1F: true, chimneyXs: [mid - 14] };
  const core = buildW03HouseCore(g, {
    a, b, c, d,
    grade,
    treads,
    plate,
    wallPaint: shirePlaster,
    plinthPaint: shireCobble,
    framePaint: oakDark,
    plankPaint: plankHoney,
    pavingPaint: shirePaving,
    shutterPaint: pineShutter,
    roofCover: cedarRed,
    roofRise: 40,
    roofHip: false,
    roofOver: 6,
    paneMat: skyPane,
    throughGlass: false,
    lampHex: 0xffc854,
    windowOpts,
    lodLevel: ctx.lodLevel ?? 0,
  });

  // 1. East (+X) Stone Millrace Creek Channel & 12-Paddle Oak Waterwheel (x = b+1..205)
  stampW03Plinth(g, b + 1, 12, 205, 136, shireCobble, shireCobble, grade - 1);
  g.box(168, grade, 14, 202, grade + 10, 134, shireCobble);
  g.box(173, grade + 2, 14, 197, grade + 9, 134, marshWater);

  const wy = grade + 40;
  const wz = 73;
  g.box(b - 3, wy - 3, wz - 3, 188, wy + 3, wz + 3, oakDark);
  g.box(185, grade + 10, wz - 4, 190, wy + 4, wz + 4, shireCobble);
  for (let p = 0; p < 12; p += 1) {
    const ang = (p * Math.PI) / 6;
    const ey = Math.round(wy + Math.sin(ang) * 30);
    const ez = Math.round(wz + Math.cos(ang) * 30);
    strand(g, [[178, wy, wz], [178, ey, ez]], oakDark, 1.4);
    strand(g, [[183, wy, wz], [183, ey, ez]], oakDark, 1.4);
    g.box(176, ey - 1, ez - 1, 185, ey + 1, ez + 1, plankHoney);
  }
  const segs = ctx.lodLevel >= 1 ? 20 : 28;
  for (let s = 0; s < segs; s += 1) {
    const a0 = (s / segs) * Math.PI * 2;
    const a1 = ((s + 1) / segs) * Math.PI * 2;
    for (const wxRim of [177, 183]) {
      strand(
        g,
        [
          [wxRim, wy + Math.sin(a0) * 27, wz + Math.cos(a0) * 27],
          [wxRim, wy + Math.sin(a1) * 27, wz + Math.cos(a1) * 27],
        ],
        oakWarm,
        1.1
      );
    }
  }

  // 2. Rear (-Z) Stone Chimney & Cobble-Footed Oak Pilasters
  stampW03Chimney(g, mid - 14, c, 162, shireCobble, shirePaving, cedarRed, grade);
  for (const rx of [a + 14, b - 14]) {
    stampW03Plinth(g, rx - 3, c - 5, rx + 3, c - 1, shireCobble, shirePaving, grade - 1);
    g.box(rx - 2, grade, c - 4, rx + 2, plate - 4, c - 1, oakDark);
  }

  // 3. West (-X) Cobble Buttresses & Grain-Sack Hoist Bracket
  for (const wzP of [c + 12, d - 12]) {
    stampW03Plinth(g, a - 5, wzP - 3, a - 1, wzP + 3, shireCobble, shirePaving, grade - 1);
    g.box(a - 4, grade, wzP - 2, a - 1, plate - 4, wzP + 2, oakDark);
  }
  g.box(a - 8, plate - 10, 70, a - 1, plate - 6, 76, oakDark);
  g.box(a - 6, grade + 14, 66, a - 1, grade + 24, 80, plankHoney);

  const plan = { a, b, c, d, mid, grade: core.grade, plate };
  finalizeW03HousePassages(g, plan, core.stairs, shirePaving);

  return finalizeHouseW03(id, g, ctx, {
    plan,
    stairs: core.stairs,
    room0: '石磨齿轮碾麦堂',
    room1: '燕麦麻袋烘干阁',
    zoneA: [b - 24, c + 60],
    zoneB: [b - 24, c + 34],
  });
}

/* ============================================================================
 * GROUP 5: TIEFLING CINDER-VEIN ENCLAVE (提夫林暗铁赤晶组 × 3)
 * ========================================================================== */

// 13. `c7_homeb_tiefling_darkiron_spire_house` — 提夫林玄铁尖顶楼 (`house`, W03 [P1 + G] `small_building`)
function buildTieflingDarkironSpireHouse(id, ctx = {}) {
  const q = ctx.lodLevel >= 1 ? 6 : 2;
  const g = grid(160, 200, 146, VS);
  // Inner: (144 - 14 - 9)/16 = 7.5625m >= 7.5m; (122 - 14 - 9)/16 = 6.1875m >= 6.0m; total < 90m^2 small_building!
  const a = 14, b = 144, c = 14, d = 122;
  const treads = 16;
  const plate = 107;
  const mid = Math.floor((a + b) / 2);

  const cinderBrick = quantPaintW03(MAT.cinderBrick, q);
  const cinderDark = quantPaintW03(MAT.cinderDark, q);
  const darkIron = quantPaintW03(MAT.darkIron, q);
  const cinderPaving = quantPaintW03(MAT.cinderPaving, q);
  const obsidianTile = quantPaintW03(MAT.obsidianTile, q);
  const plankHoney = quantPaintW03(MAT.plankHoney, q);

  const windowOpts = { chimneyXs: [mid - 18] };
  const core = buildW03HouseCore(g, {
    a, b, c, d,
    treads,
    plate,
    wallPaint: cinderBrick,
    plinthPaint: cinderDark,
    framePaint: darkIron,
    plankPaint: plankHoney,
    pavingPaint: cinderPaving,
    shutterPaint: darkIron,
    roofCover: obsidianTile,
    roofRise: 40,
    roofHip: false,
    roofKick: 6,
    roofOver: 5,
    throughGlass: true, // G: Real cut-through windows for runtime glassPanes!
    lampHex: 0xff8526,
    windowOpts,
    lodLevel: ctx.lodLevel ?? 0,
  });

  // Asymmetric Front-East Horned Finial & Soaring Central Dark-Iron & Ruby Spire (y = 144..197)
  g.box(a - 4, 108, d + 2, a - 1, 126, d + 4, darkIron);
  g.box(b + 1, 108, d + 2, b + 4, 132, d + 5, darkIron);
  discFastW03(g, mid, 68, 144, 158, 9, 0, darkIron);
  discFastW03(g, mid, 68, 159, 174, 5.5, 0, darkIron);
  g.box(mid - 2, 175, 66, mid + 2, 187, 70, darkIron);
  g.box(mid - 1, 188, 67, mid + 1, 197, 69, darkIron);
  g.box(mid - 3, 165, 65, mid + 3, 171, 71, 0xff4b2b, 'emissive_lamp');

  // Rear chimney & asymmetric East front horned ember brazier pedestal (zero mirrored twin!)
  stampW03Chimney(g, mid - 18, c, 162, cinderDark, cinderPaving, obsidianTile);
  const bx = mid + 24;
  stampW03Plinth(g, bx - 5, d + 2, bx + 5, d + 12, cinderDark, cinderPaving);
  g.box(bx - 3, W03_GRADE, d + 4, bx + 3, W03_GRADE + 13, d + 10, darkIron);
  g.box(bx - 2, W03_GRADE + 14, d + 5, bx + 2, W03_GRADE + 16, d + 9, 0xff7824, 'emissive_lamp');

  const plan = { a, b, c, d, mid, grade: core.grade, plate };
  finalizeW03HousePassages(g, plan, core.stairs, cinderPaving);

  return finalizeHouseW03(id, g, ctx, {
    plan,
    stairs: core.stairs,
    room0: '赭砖玄铁拉杆正厅',
    room1: '导风尖塔观火阁',
    zoneA: [b - 22, c + 56],
    zoneB: [b - 22, c + 30],
  });
}

// 14. c7_homeb_tiefling_crimson_elixir_lab - 提夫林绯红灵药馆 (house, W12 [P1] medium_building)
function buildTieflingCrimsonElixirLab(id, ctx = {}) {
  const q = ctx.lodLevel >= 1 ? 6 : 2;
  const grade = W11_GRADE;
  const g = grid(196, 174, 150, VS);
  const a = 18, b = 154, c = 18, d = 124;
  const treads = 16;
  const plate = 110;
  const mid = Math.floor((a + b) / 2);

  const cinderBrick = quantPaintW03(MAT.cinderBrick, q);
  const cinderDark = quantPaintW03(MAT.cinderDark, q);
  const firebrick = quantPaintW03(MAT.firebrick, q);
  const darkIron = quantPaintW03(MAT.darkIron, q);
  const cinderPaving = quantPaintW03(MAT.cinderPaving, q);
  const goldSilk = quantPaintW03(MAT.goldSilk, q);
  const obsidianTile = quantPaintW03(MAT.obsidianTile, q);
  const copper = quantPaintW03(MAT.copper, q);
  const brass = quantPaintW03(MAT.brass, q);
  const amberPane = quantPaintW03(paint('glaze', 0xdba048), q);

  const windowOpts = { skipEast1F: true, chimneyXs: [mid - 14] };
  const core = buildW03HouseCore(g, {
    a, b, c, d,
    grade,
    treads,
    plate,
    wallPaint: cinderBrick,
    plinthPaint: cinderDark,
    framePaint: darkIron,
    plankPaint: cinderPaving,
    pavingPaint: cinderPaving,
    shutterPaint: goldSilk,
    roofCover: obsidianTile,
    roofRise: 36,
    roofHip: true,
    roofKick: 6,
    roofOver: 6,
    paneMat: amberPane,
    throughGlass: false,
    lampHex: 0xff912e,
    windowOpts,
    lodLevel: ctx.lodLevel ?? 0,
  });

  // 1. East (+X) Alchemical Copper Alembic Condenser Terrace & Glowing Crimson Retort Vat (x = b+1..192)
  stampW03Plinth(g, b + 1, 22, 193, 122, cinderDark, cinderPaving, grade - 1);
  g.box(b + 1, grade, 26, 190, grade + 6, 118, cinderDark);
  // Stepped Copper Alembic Boiler (discFastW03 keeps quad count crisp!)
  discFastW03(g, 173, 46, grade + 6, grade + 14, 10, 0, copper);
  discFastW03(g, 173, 46, grade + 15, grade + 26, 12, 0, copper);
  discFastW03(g, 173, 46, grade + 27, grade + 36, 7, 0, copper);
  discFastW03(g, 173, 46, grade + 37, grade + 44, 3.5, 0, brass);
  strand(
    g,
    [
      [173, grade + 44, 46],
      [173, grade + 53, 58],
      [173, grade + 41, 74],
      [173, grade + 27, 86],
    ],
    brass,
    1.8
  );
  // Glowing crimson-amber glass elixir carboy vat using shared emissive_lamp channel (<= 4 draw calls!)
  discFastW03(g, 173, 88, grade + 6, grade + 9, 9, 0, darkIron);
  discFastW03(g, 173, 88, grade + 10, grade + 22, 9, 0, 0xff5a2e, 'emissive_lamp');
  discFastW03(g, 173, 88, grade + 23, grade + 27, 5, 0, 0xff5a2e, 'emissive_lamp');
  strand(g, [[173, grade + 36, 46], [b - 1, grade + 42, 46]], copper, 2.0);

  // 2. Rear (-Z) Firebrick Hearth Chimney & Dark-Iron Buttress Piers
  stampW03Chimney(g, mid - 14, c, 170, firebrick, cinderPaving, obsidianTile, grade);
  for (const rx of [a + 14, b - 14]) {
    stampW03Plinth(g, rx - 3, c - 5, rx + 3, c - 1, cinderDark, cinderPaving, grade - 1);
    g.box(rx - 2, grade, c - 4, rx + 2, plate - 4, c - 1, darkIron);
  }

  // 3. West (-X) Dark-Iron Buttresses & Twin Copper Alchemical Exhaust Flues
  for (const wz of [c + 12, d - 12]) {
    stampW03Plinth(g, a - 5, wz - 3, a - 1, wz + 3, cinderDark, cinderPaving, grade - 1);
    g.box(a - 4, grade, wz - 2, a - 1, plate - 4, wz + 2, darkIron);
  }
  g.box(a - 4, grade + 16, 62, a - 1, grade + 74, 65, copper);
  g.box(a - 4, grade + 20, 74, a - 1, grade + 70, 77, brass);
  g.box(a - 5, grade + 44, 60, a - 1, grade + 47, 79, darkIron);

  const plan = { a, b, c, d, mid, grade: core.grade, plate };
  finalizeW03HousePassages(g, plan, core.stairs, cinderPaving);

  return finalizeHouseW03(id, g, ctx, {
    plan,
    stairs: core.stairs,
    room0: '地热琉璃蒸馏药室',
    room1: '火椒干草典籍阁',
    zoneA: [b - 24, c + 56],
    zoneB: [b - 24, c + 30],
  });
}

// 15. `c7_homeb_tiefling_cinder_spice_tavern` — 提夫林烬香香料酒馆 (`house`, W03 [P0 + G + C] `hall=true`)
function buildTieflingCinderSpiceTavern(id, ctx = {}) {
  const q = ctx.lodLevel >= 1 ? 6 : 2;
  const g = grid(212, 176, 188, VS);
  // Net interior: (192 - 18 - 9)/16 = 10.3125m >= 10.0m; (156 - 16 - 9)/16 = 8.1875m >= 8.0m!
  const a = 18, b = 192, c = 16, d = 156;
  const treads = 17;
  const plate = 111;
  const mid = Math.floor((a + b) / 2);

  const cinderPlaster = quantPaintW03(MAT.cinderPlaster, q);
  const cinderBrick = quantPaintW03(MAT.cinderBrick, q);
  const darkIron = quantPaintW03(MAT.darkIron, q);
  const cinderPaving = quantPaintW03(MAT.cinderPaving, q);
  const crimsonSilk = quantPaintW03(MAT.crimsonSilk, q);
  const obsidianTile = quantPaintW03(MAT.obsidianTile, q);
  const oakDark = quantPaintW03(MAT.oakDark, q);
  const brass = quantPaintW03(MAT.brass, q);
  const plankHoney = quantPaintW03(MAT.plankHoney, q);

  const windowOpts = { chimneyXs: [mid - 26] };
  const core = buildW03HouseCore(g, {
    a, b, c, d,
    treads,
    plate,
    wallPaint: cinderPlaster,
    plinthPaint: cinderBrick,
    framePaint: darkIron,
    plankPaint: plankHoney,
    pavingPaint: cinderPaving,
    shutterPaint: crimsonSilk,
    roofCover: obsidianTile,
    roofRise: 38,
    roofHip: true,
    roofKick: 5,
    roofOver: 6,
    throughGlass: true, // G: Real cut-through windows for runtime glassPanes!
    lampHex: 0xff8a29,
    windowOpts,
    lodLevel: ctx.lodLevel ?? 0,
  });

  const { floor } = core;
  // Cantilevered 2nd-Story Wrought-Iron Viewing Balcony on Front South Facade (above doorway)
  g.box(mid - 36, floor - 1, d + 1, mid + 36, floor + 1, d + 13, oakDark);
  g.box(mid - 36, floor + 13, d + 12, mid + 36, floor + 14, d + 13, darkIron);
  for (let rx = mid - 36; rx <= mid + 36; rx += 8) {
    g.box(rx, floor + 2, d + 12, rx + 1, floor + 13, d + 13, darkIron);
  }
  g.box(mid - 33, floor - 8, d + 1, mid - 31, floor - 2, d + 9, darkIron);
  g.box(mid + 31, floor - 6, d + 1, mid + 33, floor - 2, d + 7, darkIron);

  // Asymmetric Front-East Outdoor Spice-Tea Samovar Terrace (x = mid + 20 .. b - 2, z = d + 1 .. d + 22 -> plan < 0.87, zero twins!)
  const sx0 = mid + 22;
  const sx1 = b - 4;
  stampW03Plinth(g, sx0 - 2, d + 1, sx1 + 2, d + 22, cinderBrick, cinderPaving);
  for (const px of [sx0, sx1 - 1]) {
    g.box(px, W03_GRADE, d + 19, px + 2, W03_GRADE + 38, d + 21, darkIron);
  }
  g.box(sx0, W03_GRADE + 37, d + 19, sx1 + 1, W03_GRADE + 38, d + 21, darkIron);
  // C1: 100% Continuous Hole-Free Striped Crimson-Gold Spice-Tea Awning (z = d + 1 .. d + 21)
  const stripeSilk = quantPaintW03(
    (x, y, z) => (Math.floor((x - sx0) / 5) % 2 === 0 ? MAT.crimsonSilk(x, y, z) : MAT.goldSilk(x, y, z)),
    q
  );
  for (let dz = 0; dz <= 20; dz += 1) {
    const ay = W03_GRADE + 45 - Math.floor(dz * 0.4);
    g.box(sx0, ay, d + 1 + dz, sx1 + 1, ay + 1, d + 1 + dz, stripeSilk);
  }
  // C2: Continuous Hole-Free Vertical Crimson Spice-Guild Banner on West Front Facade
  g.box(a + 7, W03_GRADE + 68, d + 1, a + 20, W03_GRADE + 69, d + 3, darkIron);
  g.box(a + 8, W03_GRADE + 44, d + 2, a + 19, W03_GRADE + 68, d + 2, stripeSilk);

  // Gleaming Brass Tea-Samovar Pedestal on East Terrace + Rear Chimney
  const tx = b - 20, tz = d + 12;
  g.box(tx - 6, W03_GRADE, tz - 5, tx + 6, W03_GRADE + 11, tz + 5, oakDark);
  discFastW03(g, tx, tz, W03_GRADE + 12, W03_GRADE + 26, 5, 0, brass);
  stampW03Chimney(g, mid - 26, c, 170, cinderBrick, cinderPaving, obsidianTile);

  const plan = { a, b, c, d, mid, grade: core.grade, plate };
  finalizeW03HousePassages(g, plan, core.stairs, cinderPaving);

  return finalizeHouseW03(id, g, ctx, {
    plan,
    stairs: core.stairs,
    room0: '炭焙红茶香料大酒堂',
    room1: '铁栏观景雅座客房',
    zoneA: [b - 28, c + 78],
    zoneB: [b - 28, c + 36],
  });
}

/* ============================================================================
 * GROUP 6: LIZARDFOLK MARSH BAMBOO & REED GROUP (蜥蜴人沼泽竹苇组 × 3)
 * ========================================================================== */

// 16. `c7_homeb_lizardfolk_stilted_reed_lodge` — 蜥蜴人高脚芦苇猎庐 (`house`, W03 [P1 + C])
function buildLizardfolkStiltedReedLodge(id, ctx = {}) {
  const q = ctx.lodLevel >= 1 ? 6 : 2;
  const g = grid(190, 172, 152, VS);
  const a = 18, b = 154, c = 18, d = 128;
  const treads = 16;
  const plate = 108;
  const mid = Math.floor((a + b) / 2);

  const rattanWeave = quantPaintW03(MAT.rattanWeave, q);
  const barkWood = quantPaintW03(MAT.barkWood, q);
  const bambooGreen = quantPaintW03(MAT.bambooGreen, q);
  const bambooAged = quantPaintW03(MAT.bambooAged, q);
  const marshMud = quantPaintW03(MAT.marshMud, q);
  const reedThatch = quantPaintW03(MAT.reedThatch, q);
  const woolBale = quantPaintW03(MAT.woolBale, q);
  const boulderGrey = quantPaintW03(MAT.boulderGrey, q);
  const plankHoney = quantPaintW03(MAT.plankHoney, q);
  const marshGlass = quantPaintW03(paint('glaze', 0x67b894), q);

  const windowOpts = { skipEast1F: true, chimneyXs: [mid - 14] };
  const core = buildW03HouseCore(g, {
    a, b, c, d,
    treads,
    plate,
    wallPaint: rattanWeave,
    plinthPaint: barkWood,
    framePaint: bambooGreen,
    plankPaint: plankHoney,
    pavingPaint: marshMud,
    shutterPaint: bambooAged,
    roofCover: reedThatch,
    roofRise: 40,
    roofHip: false,
    roofSag: 4,
    roofOver: 7,
    paneMat: marshGlass,
    throughGlass: false,
    lampHex: 0x8ef5b8,
    windowOpts,
    lodLevel: ctx.lodLevel ?? 0,
  });

  // Carved Beast-Spine & White-Bone Totem Ridge Crest along Thatch Peak (y = 148..166)
  g.box(a - 5, 147, 72, b + 5, 150, 74, barkWood);
  for (let rx = a + 4; rx <= b - 4; rx += 18) {
    g.box(rx, 150, 70, rx + 1, 159, 72, woolBale);
    g.box(rx, 150, 74, rx + 1, 159, 76, woolBale);
  }
  g.box(mid - 1, 150, d + 4, mid + 1, 166, d + 8, woolBale);

  // Rear stone smoke-chimney & Stilted Cypress-Plank Marsh Boardwalk on East Side (x = b + 1 .. b + 26, plan < 0.86)
  stampW03Chimney(g, mid - 14, c, 162, boulderGrey, marshMud, barkWood);
  stampW03Plinth(g, b + 1, c + 14, b + 26, d - 10, barkWood, marshMud);
  g.box(b + 2, W03_GRADE, c + 16, b + 24, W03_GRADE + 2, d - 12, barkWood);

  // East Bamboo Frame + 100% CONTINUOUS Hole-Free Woven Reed & Marsh-Cloth Curtain (ZERO holes!) + C: clothParts!
  const frameX = b + 20;
  g.box(frameX - 1, W03_GRADE + 3, c + 20, frameX + 2, W03_GRADE + 44, c + 23, bambooGreen);
  g.box(frameX - 1, W03_GRADE + 3, d - 19, frameX + 2, W03_GRADE + 44, d - 16, bambooGreen);
  g.box(frameX - 1, W03_GRADE + 42, c + 19, frameX + 2, W03_GRADE + 44, d - 15, bambooAged);
  const marshCloth = quantPaintW03(
    (x, y, z) => ((Math.floor(z / 6) + Math.floor(y / 9)) % 2 === 0
      ? MAT.tealSilk(x, y, z)
      : MAT.bambooAged(x, y, z)),
    q
  );
  g.box(frameX, W03_GRADE + 12, c + 24, frameX + 1, W03_GRADE + 42, d - 20, marshCloth);

  const plan = { a, b, c, d, mid, grade: core.grade, plate };
  finalizeW03HousePassages(g, plan, core.stairs, marshMud);

  return finalizeHouseW03(id, g, ctx, {
    plan,
    stairs: core.stairs,
    room0: '芦苇编壁猎具堂',
    room1: '沼泽骨灯守夜阁',
    zoneA: [b - 24, c + 62],
    zoneB: [b - 24, c + 34],
  });
}

// 17. c7_homeb_lizardfolk_smokefish_bamboo_hut - 蜥蜴人熏鱼青竹屋 (plaza_pavilion_stall, W12 [P1] deepened stilts minY = -1.125m)
function buildLizardfolkSmokefishBambooHut(id, ctx = {}) {
  const q = ctx.lodLevel >= 1 ? 6 : 2;
  const S = W11_GRADE; // +18 cells -> minY = -1.125m (<= -1.05m)
  const g = grid(166, 146, 138, VS);

  const marshMud = quantPaintW03(MAT.marshMud, q);
  const barkWood = quantPaintW03(MAT.barkWood, q);
  const bambooAged = quantPaintW03(MAT.bambooAged, q);
  const bambooGreen = quantPaintW03(MAT.bambooGreen, q);
  const rattanWeave = quantPaintW03(MAT.rattanWeave, q);
  const reedThatch = quantPaintW03(MAT.reedThatch, q);
  const boulderGrey = quantPaintW03(MAT.boulderGrey, q);
  const smokedFish = quantPaintW03(MAT.smokedFish, q);

  // Deepened marsh reed-bank skirt + elevated bamboo stilt pilings driven to y = 0 (minY = -1.125m)
  stampW03Plinth(g, 0, 0, 165, 137, marshMud, marshMud, S + 3, marshMud);
  for (const sx of [6, 48, 118, 159]) {
    for (const sz of [6, 131]) {
      g.box(sx - 2, 0, sz - 2, sx + 2, S + 5, sz + 2, barkWood);
    }
  }
  g.box(10, S + 3, 10, 155, S + 7, 127, barkWood);
  g.box(14, S + 7, 14, 151, S + 7, 123, bambooAged);

  // 6 Bundled Green-Bamboo Clusters supporting High Smoke-Vent Gable Thatch Roof (canopyY = S + 60)
  for (const px of [22, 83, 144]) {
    for (let z = 22; z <= 114; z += 1) {
      const v = Math.abs(z - 68) / 60;
      const topT = S + 63 + Math.round(50 * (1 - v)) + (v < 0.22 ? 9 : 0);
      if (px !== 83 || z < 28 || z > 108) {
        g.box(px - 1, S + 61, z, px + 1, topT, z, bambooGreen);
      } else {
        g.box(px - 1, Math.max(S + 61, topT - 14), z, px + 1, topT, z, bambooGreen);
      }
    }
    for (const pz of [22, 114]) {
      if (px === 83 && pz === 114) continue;
      g.box(px - 3, 0, pz - 3, px + 3, S + 76, pz + 3, bambooGreen);
      g.box(px - 4, S + 24, pz - 4, px + 4, S + 26, pz + 4, rattanWeave);
      g.box(px - 4, S + 46, pz - 4, px + 4, S + 48, pz + 4, rattanWeave);
    }
  }
  g.box(18, S + 60, 19, 148, S + 63, 25, bambooGreen);
  g.box(18, S + 60, 111, 148, S + 63, 117, bambooGreen);
  g.box(19, S + 60, 19, 25, S + 63, 117, bambooGreen);
  g.box(141, S + 60, 19, 147, S + 63, 117, bambooGreen);

  // Split Smoke-Monitor Palm-Thatch & Bamboo-Rafter Roof (x = 8..157, z = 8..128)
  for (let z = 8; z <= 128; z += 1) {
    const v = Math.abs(z - 68) / 60;
    const smokeLouvre = v < 0.22 ? 10 : 0;
    const hy = S + 63 + Math.round(50 * (1 - v)) + smokeLouvre;
    g.box(8, hy - 3, z, 157, hy, z, z % 8 === 0 ? bambooGreen : reedThatch);
    if (Math.abs(v - 0.22) < 0.025) {
      for (let x = 18; x <= 148; x += 14) g.box(x, hy - 10, z, x + 2, hy - 3, z, bambooGreen);
    }
  }

  // Stone-Framed Glowing Alder-Wood Smoke Pit (NW bay: x = 46, z = 48) + 3 Multi-Tiered Bamboo Smokefish Racks
  discFastW03(g, 46, 48, S + 8, S + 14, 14, 9, boulderGrey);
  discFastW03(g, 46, 48, S + 8, S + 11, 9, 0, 0xff6e24, 'emissive_lamp');
  for (const [rx0, rx1, rz] of [[28, 64, 48], [104, 140, 40], [104, 140, 74]]) {
    g.box(rx0, S + 8, rz - 2, rx0 + 2, S + 50, rz + 2, bambooGreen);
    g.box(rx1 - 2, S + 8, rz - 2, rx1, S + 50, rz + 2, bambooGreen);
    for (const barY of [S + 28, S + 44]) {
      g.box(rx0 - 2, barY, rz - 1, rx1 + 2, barY + 1, rz + 1, bambooAged);
      for (let fx = rx0 + 5; fx <= rx1 - 5; fx += 6) {
        g.box(fx, barY - 2, rz, fx, barY, rz, rattanWeave);
        g.box(fx - 1, barY - 9, rz - 1, fx + 1, barY - 3, rz + 1, smokedFish);
      }
    }
  }

  const civicStructureMeta = {
    archetype: 'plaza_pavilion_stall',
    purpose: '沼泽高台青竹熏鱼工棚、双层排烟芦苇坡顶、赤杨木火塘与多排竹竿熏鱼架',
    deck: { x0: 14, x1: 151, z0: 14, z1: 123, y: S + 7 },
    clearPassage: { x0: 68, x1: 98, y0: S + 8, y1: S + 50, z0: 30, z1: 120 },
    canopyY: S + 60,
  };
  return finalizeCivicW03(id, g, ctx, civicStructureMeta);
}

// 18. c7_homeb_lizardfolk_fen_dugout_landing - 蜥蜴人泽畔独木舟栈桥 (bridge_aqueduct, W12 [P1] deepened pilings minY = -1.125m)
function buildLizardfolkFenDugoutLanding(id, ctx = {}) {
  const q = ctx.lodLevel >= 1 ? 6 : 2;
  const S = W11_GRADE; // +18 cells -> minY = -1.125m (<= -1.10m)
  const g = grid(184, 126, 128, VS);

  const marshWater = quantPaintW03(MAT.marshWater, q);
  const marshMud = quantPaintW03(MAT.marshMud, q);
  const barkWood = quantPaintW03(MAT.barkWood, q);
  const bambooAged = quantPaintW03(MAT.bambooAged, q);
  const bambooGreen = quantPaintW03(MAT.bambooGreen, q);
  const plankHoney = quantPaintW03(MAT.plankHoney, q);
  const rattanWeave = quantPaintW03(MAT.rattanWeave, q);
  const reedThatch = quantPaintW03(MAT.reedThatch, q);
  const cedarRed = quantPaintW03(MAT.cedarRed, q);

  // Deepened fen waterbed & submerged mud foundation skirt (y = 0..S+2 -> minY = -1.125m!)
  stampW03Plinth(g, 0, 0, 183, 127, marshMud, marshWater, S + 2, marshWater);
  // West & East mossy reed embankments supporting bridge abutments (x = 0..42, x = 141..183, y = 0..S+27)
  g.box(0, S + 3, 20, 42, S + 27, 106, marshMud);
  g.box(141, S + 3, 20, 183, S + 27, 106, marshMud);
  // Deepened 4-corner cypress-log slope anchor pilings driven to y = 0
  for (const sx of [6, 177]) {
    for (const sz of [6, 121]) {
      g.box(sx - 2, 0, sz - 2, sx + 2, S + 14, sz + 2, barkWood);
    }
  }

  // Elevated Cypress-Log & Rope-Lashed Boardwalk Pier Deck spanning x = 6..177, z = 44..83 at y = S+28..S+30
  for (let x = 6; x <= 177; x += 1) {
    const camber = Math.round(3 * (1 - Math.pow((x - 91.5) / 86, 2)));
    const topY = S + 27 + camber;
    g.box(x, topY - 2, 44, x, topY - 1, 83, barkWood);
    g.box(x, topY, 44, x, topY, 83, x % 4 === 0 ? bambooAged : plankHoney);
    if (x % 12 === 0) {
      g.box(x, topY + 1, 43, x + 1, topY + 11, 43, bambooGreen);
      g.box(x, topY + 1, 84, x + 1, topY + 11, 84, bambooGreen);
    }
  }
  strand(g, [[6, S + 38, 43], [92, S + 41, 43], [177, S + 38, 43]], rattanWeave, 1.2);
  strand(g, [[6, S + 38, 84], [92, S + 41, 84], [177, S + 38, 84]], rattanWeave, 1.2);

  // High Reed-Thatch Boatman Watch Canopy supported on deep outer pilings (y = 0..S+88)
  for (const px of [24, 92, 160]) {
    g.box(px - 1, S + 82, 40, px + 1, S + 86, 87, barkWood);
    for (const pz of [40, 87]) {
      g.box(px - 2, 0, pz - 2, px + 2, S + 88, pz + 2, barkWood);
      if (pz === 87) g.box(px - 2, S + 49, 89, px + 2, S + 55, 92, 0x7ef5c8, 'emissive_lamp');
    }
  }
  for (let z = 34; z <= 93; z += 1) {
    const rise = Math.round(24 * (1 - Math.abs(z - 63.5) / 30));
    g.box(16, S + 80 + rise, z, 167, S + 83 + rise, z, z % 7 === 0 ? bambooGreen : reedThatch);
  }

  // Two Carved Hollow Wooden Dugout Canoes moored in the South marsh channel (z = 98..116)
  for (const [cx, cz] of [[68, 104], [122, 106]]) {
    for (let dx = -24; dx <= 24; dx += 1) {
      const taper = Math.max(1, Math.round(7 * (1 - Math.pow(dx / 25, 2))));
      const sheer = Math.round(4 * Math.pow(dx / 24, 4));
      g.box(cx + dx, S + 3, cz - taper, cx + dx, S + 9 + sheer, cz + taper, cedarRed);
      if (Math.abs(dx) < 19 && taper > 2) {
        g.clearBox(cx + dx, S + 6, cz - taper + 2, cx + dx, S + 12, cz + taper - 2);
      }
    }
    strand(g, [[cx - 16, S + 10, cz - 5], [92, S + 26, 87]], rattanWeave, 1.0);
    strand(g, [[cx - 6, S + 10, cz - 6], [cx + 12, S + 11, cz + 8]], plankHoney, 1.2);
  }

  const civicStructureMeta = {
    archetype: 'bridge_aqueduct',
    purpose: '跨沼泽水道高脚柏木栈桥埠头、芦苇顶瞭望廊棚与系泊双独木舟',
    archRiseCells: 4,
    deck: { x0: 8, x1: 175, z0: 44, z1: 83, y: S + 29 },
    underVoid: { x0: 50, x1: 133, y0: S + 3, y1: S + 24, z0: 44, z1: 83 },
  };
  return finalizeCivicW03(id, g, ctx, civicStructureMeta);
}

/* ============================================================================
 * GROUP 7: CATFOLK CANOPY RATTAN & BAMBOO GROUP (猫人林冠藤竹组 × 3)
 * ========================================================================== */

// 19. `c7_homeb_catfolk_canopy_walkway_house` — 猫人林冠连廊树屋 (`house`, W03 [P1])
function buildCatfolkCanopyWalkwayHouse(id, ctx = {}) {
  const q = ctx.lodLevel >= 1 ? 6 : 2;
  const g = grid(200, 186, 152, VS);
  const a = 44, b = 176, c = 18, d = 128;
  const treads = 16;
  const plate = 108;
  const mid = Math.floor((a + b) / 2);

  const plankHoney = quantPaintW03(MAT.plankHoney, q);
  const barkWood = quantPaintW03(MAT.barkWood, q);
  const cedarRed = quantPaintW03(MAT.cedarRed, q);
  const turfRoof = quantPaintW03(MAT.turfRoof, q);
  const rattanWeave = quantPaintW03(MAT.rattanWeave, q);
  const canopyLeaf = quantPaintW03(MAT.canopyLeaf, q);
  const bambooGreen = quantPaintW03(MAT.bambooGreen, q);
  const boulderGrey = quantPaintW03(MAT.boulderGrey, q);
  const warmPane = quantPaintW03(paint('glaze', 0xd6b065), q);

  const windowOpts = { skipWest1F: true, chimneyXs: [mid + 16] };
  const core = buildW03HouseCore(g, {
    a, b, c, d,
    treads,
    plate,
    stairSide: 'right',
    wallPaint: plankHoney,
    plinthPaint: barkWood,
    framePaint: cedarRed,
    plankPaint: plankHoney,
    pavingPaint: turfRoof,
    shutterPaint: rattanWeave,
    roofCover: canopyLeaf,
    roofRise: 34,
    roofHip: true,
    roofKick: 5,
    roofOver: 7,
    paneMat: warmPane,
    throughGlass: false,
    lampHex: 0xffcf59,
    windowOpts,
    lodLevel: ctx.lodLevel ?? 0,
  });

  const { floor } = core;
  // Colossal Gnarled Living Canopy-Tree Trunk & Deep Root Plinth on West Flank (x = 4..43, z = 44..116 -> plan < 0.85!)
  stampW03Plinth(g, 6, 46, 43, 114, barkWood, turfRoof);
  for (let y = W03_GRADE; y <= 166; y += 3) {
    const lean = Math.round(Math.sin(y * 0.04) * 2);
    const r = Math.max(8, Math.round(15 - ((y - W03_GRADE) / 150) * 6));
    discFastW03(g, 24 + lean, 74, y, Math.min(166, y + 2), r, 0, barkWood);
    if (r > 10) discFastW03(g, 24 + lean, 74, y, Math.min(165, y + 2), r - 3, 0, W03_BURIED_CORE);
  }
  g.box(24, 128, 70, 48, 136, 78, barkWood);
  for (const [lx, ly, lz, rx, ry] of [
    [22, 168, 74, 19, 13],
    [34, 160, 56, 15, 10],
    [18, 158, 92, 14, 10],
  ]) {
    g.ellipsoid(lx, ly, lz, rx, ry, rx, canopyLeaf);
    if (rx > 8 && ry > 6) g.ellipsoid(lx, ly, lz, rx - 3, ry - 3, rx - 3, W03_BURIED_CORE);
  }

  // Cantilevered Rope-Suspension Tree-Walk Balcony wrapping around the Great Trunk at 2nd-story level (y = floor)
  discFastW03(g, 24, 74, floor - 1, floor + 1, 21, 12, plankHoney);
  g.box(24, floor - 1, 90, a + 2, floor + 1, 112, plankHoney);
  g.box(10, floor + 11, 111, a + 1, floor + 12, 112, rattanWeave);
  for (let x = 10; x <= a; x += 8) {
    g.box(x, floor + 1, 111, x + 1, floor + 11, 112, bambooGreen);
  }

  stampW03Chimney(g, mid + 16, c, 162, boulderGrey, turfRoof, barkWood);

  const plan = { a, b, c, d, mid, grade: core.grade, plate };
  finalizeW03HousePassages(g, plan, core.stairs, turfRoof);

  return finalizeHouseW03(id, g, ctx, {
    plan,
    stairs: core.stairs,
    room0: '藤编吊床林冠厅',
    room1: '悬索连廊眺望阁',
    zoneA: [a + 26, c + 62],
    zoneB: [a + 26, c + 34],
  });
}

// 20. `c7_homeb_catfolk_rattan_fish_terrace` — 猫人藤编晒鱼露台亭 (`plaza_pavilion_stall`, W03 [P1])
function buildCatfolkRattanFishTerrace(id, ctx = {}) {
  const q = ctx.lodLevel >= 1 ? 6 : 2;
  const S = W03_GRADE; // +16 cells shift -> minY = -1.00m
  const g = grid(172, 138, 148, VS);

  const turfRoof = quantPaintW03(MAT.turfRoof, q);
  const oakWarm = quantPaintW03(MAT.oakWarm, q);
  const plankHoney = quantPaintW03(MAT.plankHoney, q);
  const cedarRed = quantPaintW03(MAT.cedarRed, q);
  const rattanWeave = quantPaintW03(MAT.rattanWeave, q);
  const canopyLeaf = quantPaintW03(MAT.canopyLeaf, q);
  const bambooAged = quantPaintW03(MAT.bambooAged, q);
  const bambooGreen = quantPaintW03(MAT.bambooGreen, q);
  const goldSilk = quantPaintW03(MAT.goldSilk, q);
  const crimsonSilk = quantPaintW03(MAT.crimsonSilk, q);
  const smokedFish = quantPaintW03(MAT.smokedFish, q);
  const fishGlaze = quantPaintW03(paint('glaze', 0xd69845), q);

  // Deepened mossy-stone & timber-piling plinth + asymmetric South timber stair & West drying rack apron (plan < 0.87, minY = -1.00m)
  stampW03Plinth(g, 12, 12, 159, 133, oakWarm, turfRoof, S + 8, plankHoney);
  stampW03Plinth(g, 70, 134, 108, 144, oakWarm, turfRoof, S + 4, plankHoney);
  stampW03Plinth(g, 2, 34, 11, 88, oakWarm, turfRoof, S + 4);
  g.box(4, S + 5, 38, 6, S + 42, 40, bambooGreen);
  g.box(4, S + 5, 82, 6, S + 42, 84, bambooGreen);
  g.box(4, S + 40, 38, 12, S + 42, 84, bambooAged);

  // 5 Teak & Rattan-Bound Posts supporting Sweeping Upturned Bamboo-Leaf Butterfly Canopy (canopyY = S + 60 = 76)
  for (const px of [22, 85, 147]) {
    for (const pz of [22, 122]) {
      if (px === 85 && pz === 122) continue;
      g.box(px - 3, S + 9, pz - 3, px + 3, S + 76, pz + 3, cedarRed);
      g.box(px - 4, S + 48, pz - 4, px + 4, S + 52, pz + 4, rattanWeave);
    }
  }
  g.box(18, S + 59, 19, 151, S + 63, 25, cedarRed);
  g.box(18, S + 59, 119, 151, S + 63, 125, cedarRed);
  g.box(19, S + 59, 19, 25, S + 63, 125, cedarRed);
  g.box(144, S + 59, 19, 150, S + 63, 125, cedarRed);

  const roofQ = ctx.lodLevel >= 1 ? 4 : 2;
  const stepH = ctx.lodLevel >= 1 ? 4 : 2;
  for (let z = 10; z <= 135; z += 1) {
    for (let x = 10; x <= 161; x += 1) {
      const qx = Math.floor(x / roofQ) * roofQ;
      const qz = Math.floor(z / roofQ) * roofQ;
      const u = Math.abs(qx - 85) / 76;
      const v = Math.abs(qz - 72) / 63;
      const kick = Math.round(10 * Math.pow(Math.max(u, v), 4));
      const hy = S + 63 + Math.round((42 * (1 - Math.max(u * 0.78, v)) + kick) / stepH) * stepH;
      fillColW03(g, x, hy - 2, hy, z, (Math.floor(qx / 4) + Math.floor(qz / 4)) % 3 === 0 ? rattanWeave : canopyLeaf);
    }
  }
  g.box(26, S + 105, 70, 143, S + 111, 75, bambooAged);
  for (const fx of [26, 143]) g.box(fx - 2, S + 109, 69, fx + 2, S + 118, 76, goldSilk);

  // Woven Rattan Sun-Drying Fish Tables (West bay x = 28..62) & Continuous Silk Catnap Hammock (East bay x = 120..138)
  for (const tz of [42, 84]) {
    g.box(28, S + 9, tz - 10, 62, S + 20, tz + 10, bambooGreen);
    g.box(26, S + 20, tz - 12, 64, S + 22, tz + 12, rattanWeave);
    for (let fx = 31; fx <= 59; fx += 7) {
      g.box(fx - 1, S + 23, tz - 7, fx + 1, S + 24, tz - 1, smokedFish);
      g.box(fx - 1, S + 23, tz + 2, fx + 1, S + 24, tz + 8, fishGlaze);
    }
  }
  for (let z = 36; z <= 108; z += 1) {
    const s = (z - 36) / 72;
    const hy = S + 30 - Math.round(Math.sin(s * Math.PI) * 9);
    g.box(121, hy, z, 137, hy + 1, z, goldSilk);
  }
  g.box(127, S + 30, 23, 131, S + 34, 37, rattanWeave);
  g.box(127, S + 30, 107, 131, S + 34, 121, rattanWeave);

  for (const lx of [34, 136]) {
    g.box(lx, S + 52, 121, lx + 1, S + 60, 122, crimsonSilk);
    g.box(lx - 2, S + 46, 119, lx + 2, S + 51, 123, 0xffcf68, 'emissive_lamp');
  }

  const civicStructureMeta = {
    archetype: 'plaza_pavilion_stall',
    purpose: '飞檐藤竹林冠晒鱼露台亭、倾斜藤编晒鱼筛台、风干鱼排与悬吊午憩吊床',
    deck: { x0: 16, x1: 155, z0: 16, z1: 129, y: S + 8 },
    clearPassage: { x0: 68, x1: 112, y0: S + 9, y1: S + 50, z0: 28, z1: 128 },
    canopyY: S + 60,
  };
  return finalizeCivicW03(id, g, ctx, civicStructureMeta);
}

// 21. c7_homeb_catfolk_treetop_lookout_lodge - 猫人林梢瞭望舍 (house, W11 [P1] small_building)
function buildCatfolkTreetopLookoutLodge(id, ctx = {}) {
  const q = ctx.lodLevel >= 1 ? 6 : 2;
  const grade = W11_GRADE;
  const g = grid(176, 198, 146, VS);
  // Inner: (146 - 16 - 9)/16 = 7.5625m >= 7.5m; (124 - 16 - 9)/16 = 6.1875m >= 6.0m; total footprint < 90 m^2 small_building!
  const a = 16, b = 146, c = 16, d = 124;
  const treads = 16;
  const plate = 110;
  const mid = Math.floor((a + b) / 2);

  const plankHoney = quantPaintW03(MAT.plankHoney, q);
  const cedarRed = quantPaintW03(MAT.cedarRed, q);
  const barkWood = quantPaintW03(MAT.barkWood, q);
  const turfRoof = quantPaintW03(MAT.turfRoof, q);
  const tealSilk = quantPaintW03(MAT.tealSilk, q);
  const canopyLeaf = quantPaintW03(MAT.canopyLeaf, q);
  const rattanWeave = quantPaintW03(MAT.rattanWeave, q);
  const bambooGreen = quantPaintW03(MAT.bambooGreen, q);
  const boulderGrey = quantPaintW03(MAT.boulderGrey, q);
  const brass = quantPaintW03(MAT.brass, q);
  const warmPane = quantPaintW03(paint('glaze', 0xd6b065), q);

  const windowOpts = { skipEast1F: true, chimneyXs: [mid - 16] };
  const core = buildW03HouseCore(g, {
    a, b, c, d,
    grade,
    treads,
    plate,
    wallPaint: plankHoney,
    plinthPaint: barkWood,
    framePaint: cedarRed,
    plankPaint: plankHoney,
    pavingPaint: turfRoof,
    shutterPaint: tealSilk,
    roofCover: canopyLeaf,
    roofRise: 38,
    roofHip: false,
    roofKick: 6,
    roofOver: 6,
    paneMat: warmPane,
    throughGlass: false,
    lampHex: 0xffd05c,
    windowOpts,
    lodLevel: ctx.lodLevel ?? 0,
  });

  // Four-facade 3D timber & rattan relief: West (-X) cedar buttress posts & rattan window awning, Front (+Z) feather-bell perch, Rear (-Z) stone chimney & bamboo pilasters
  for (const wz of [c + 12, 70, d - 12]) {
    stampW03Plinth(g, a - 5, wz - 3, a - 1, wz + 3, barkWood, turfRoof, grade - 1);
    g.box(a - 4, grade, wz - 2, a - 1, plate - 3, wz + 2, cedarRed);
  }
  g.box(a - 5, grade + 33, c + 20, a - 1, grade + 35, d - 20, rattanWeave);
  // Front (+Z) asymmetric West rattan windchime & cat-perch bracket
  g.box(a + 8, grade + 36, d + 1, a + 24, grade + 38, d + 5, cedarRed);
  g.box(a + 12, grade + 28, d + 4, a + 20, grade + 35, d + 5, rattanWeave);
  // Rear (-Z) chimney & cedar brace pilasters
  stampW03Chimney(g, mid - 16, c, 166, boulderGrey, turfRoof, barkWood, grade);
  for (const rx of [a + 12, mid + 18, b - 12]) {
    g.box(rx - 2, 2, c - 3, rx + 2, plate - 3, c - 1, cedarRed);
  }

  // East (+X) Asymmetric Soaring Open-Timber Crow's-Nest Lookout Perch Tower (x = 147..168, z = 44..84, reaching y = 194, plan < 0.85!)
  stampW03Plinth(g, b + 1, 42, 168, 86, barkWood, turfRoof, grade - 1);
  for (const tx of [150, 165]) {
    for (const tz of [46, 82]) {
      g.box(tx - 2, grade, tz - 2, tx + 2, 166, tz + 2, cedarRed);
    }
  }
  // Bracing beams, rattan-railed lookout deck at y = 144 & solid-core peaked leaf umbrella cap (y = 166..190)
  for (const by of [grade + 28, grade + 60, grade + 92]) {
    g.box(148, by, 45, 167, by + 2, 47, bambooGreen);
    g.box(148, by, 81, 167, by + 2, 83, bambooGreen);
    g.box(164, by, 45, 166, by + 2, 83, bambooGreen);
  }
  g.box(147, 144, 43, 168, 147, 85, plankHoney);
  g.box(147, 156, 43, 168, 158, 45, rattanWeave);
  g.box(147, 156, 83, 168, 158, 85, rattanWeave);
  g.box(166, 156, 43, 168, 158, 85, rattanWeave);
  // Upper tie-beam frame at y = 164..166 welding all 4 tower posts to the peaked leaf canopy & suspended lantern
  g.box(148, 164, 44, 167, 166, 48, cedarRed);
  g.box(148, 164, 80, 167, 166, 84, cedarRed);
  g.box(148, 164, 44, 152, 166, 84, cedarRed);
  g.box(163, 164, 44, 167, 166, 84, cedarRed);
  g.box(155, 164, 44, 159, 166, 84, cedarRed);
  const stepH = ctx.lodLevel >= 1 ? 4 : 2;
  for (let y = 166; y <= 190; y += stepH) {
    const yEnd = Math.min(190, y + stepH - 1);
    const t = (y - 166) / 24;
    const rx = Math.max(2, Math.round(11 * (1 - t)));
    const rz = Math.max(2, Math.round(21 * (1 - t)));
    g.box(157 - rx, y, 64 - rz, 157 + rx, yEnd, 64 + rz, canopyLeaf);
    if (rx > 4 && rz > 6 && yEnd < 188) {
      g.box(157 - rx + 2, y, 64 - rz + 2, 157 + rx - 2, yEnd, 64 + rz - 2, W03_BURIED_CORE);
    }
  }
  g.box(156, 190, 63, 158, 195, 65, brass);
  g.box(157, 155, 64, 157, 164, 64, cedarRed);
  g.box(155, 151, 62, 159, 155, 66, 0xffd05c, 'emissive_lamp');

  const plan = { a, b, c, d, mid, grade: core.grade, plate };
  finalizeW03HousePassages(g, plan, core.stairs, turfRoof);

  return finalizeHouseW03(id, g, ctx, {
    plan,
    stairs: core.stairs,
    room0: '藤窗羽铃猎手堂',
    room1: '林梢巡风望远阁',
    zoneA: [b - 22, c + 58],
    zoneB: [b - 22, c + 32],
  });
}

/* ============================================================================
 * GROUP 8: RIDGEBORN & GIANTKIN MEGALITH & CEDAR GROUP (山岭巨人裔巨石雪松组 × 3)
 * ========================================================================== */

// 22. c7_homeb_ridgeborn_boulder_windbreak_hall - 岭裔巨岩挡风长厅 (house, W12 [P1] isHall=true >=10x8m)
function buildRidgebornBoulderWindbreakHall(id, ctx = {}) {
  const q = ctx.lodLevel >= 1 ? 6 : 2;
  const grade = W11_GRADE;
  const g = grid(228, 174, 184, VS);
  // Net interior: (198 - 22 - 9)/16 = 10.4375m >= 10.0m; (158 - 18 - 9)/16 = 8.1875m >= 8.0m!
  const a = 22, b = 198, c = 18, d = 158;
  const treads = 17;
  const plate = 113;
  const mid = Math.floor((a + b) / 2);

  const highlandGranite = quantPaintW03(MAT.highlandGranite, q);
  const boulderGrey = quantPaintW03(MAT.boulderGrey, q);
  const oakDark = quantPaintW03(MAT.oakDark, q);
  const highlandPaving = quantPaintW03(MAT.highlandPaving, q);
  const cedarRed = quantPaintW03(MAT.cedarRed, q);
  const highlandSlate = quantPaintW03(MAT.highlandSlate, q);
  const turfRoof = quantPaintW03(MAT.turfRoof, q);
  const amberPane = quantPaintW03(paint('glaze', 0xdca452), q);

  const windowOpts = { chimneyXs: [mid - 22] };
  const core = buildW03HouseCore(g, {
    a, b, c, d,
    grade,
    treads,
    plate,
    wallPaint: highlandGranite,
    plinthPaint: boulderGrey,
    framePaint: oakDark,
    plankPaint: highlandPaving,
    pavingPaint: highlandPaving,
    shutterPaint: cedarRed,
    roofCover: highlandSlate,
    roofRise: 36,
    roofHip: false,
    roofOver: 6,
    paneMat: amberPane,
    throughGlass: false,
    lampHex: 0xffba4d,
    windowOpts,
    lodLevel: ctx.lodLevel ?? 0,
  });

  // 1. Deepened Granite Apron & Stepped Megalithic Windbreak Boulders buttressing West, East & North Walls
  // Quantized stepped monoliths with W03_BURIED_CORE compress vertex & shell budgets cleanly!
  stampW03Plinth(g, 4, 6, 222, 166, boulderGrey, highlandPaving, grade - 1);
  const stepH = ctx.lodLevel >= 1 ? 8 : 5;
  for (const [bx, bz, rx, ry, rz] of [
    [13, 52, 10, 32, 18],
    [14, 110, 9, 26, 16],
    [209, 64, 11, 36, 20],
    [208, 120, 9, 24, 15],
    [72, 11, 20, 30, 9],
    [150, 11, 22, 34, 9],
  ]) {
    for (let dy = 0; dy < ry; dy += stepH) {
      const t = dy / ry;
      const sx = Math.max(3, Math.round(rx * (1 - 0.55 * t * t)));
      const sz = Math.max(3, Math.round(rz * (1 - 0.55 * t * t)));
      const y0 = grade + dy;
      const y1 = Math.min(grade + ry, y0 + stepH - 1);
      g.box(bx - sx, y0, bz - sz, bx + sx, y1, bz + sz, boulderGrey);
      if (sx > 4 && sz > 4 && y1 - y0 >= 2) {
        g.box(bx - sx + 2, y0 + 1, bz - sz + 2, bx + sx - 2, y1 - 1, bz + sz - 2, W03_BURIED_CORE);
      }
    }
    const topRx = Math.max(3, Math.round(rx * 0.48));
    const topRz = Math.max(3, Math.round(rz * 0.48));
    g.box(bx - topRx, grade + ry + 1, bz - topRz, bx + topRx, grade + ry + 3, bz + topRz, turfRoof);
  }

  // 2. Rear (-Z) Massive Boulder Chimney & Front (+Z) Windbreak Flanking Piers
  stampW03Chimney(g, mid - 22, c, 168, boulderGrey, highlandPaving, highlandSlate, grade);
  for (const fx of [a + 12, b - 12]) {
    stampW03Plinth(g, fx - 4, d + 1, fx + 4, d + 8, boulderGrey, highlandPaving, grade - 1);
    g.box(fx - 3, grade, d + 1, fx + 3, grade + 46, d + 6, boulderGrey);
    g.box(fx - 2, grade + 47, d + 1, fx + 2, plate - 4, d + 4, oakDark);
  }
  // Carved timber ridgebeam extending past gable walls
  g.box(a - 6, plate + 34, 87, b + 6, plate + 38, 89, oakDark);

  const plan = { a, b, c, d, mid, grade: core.grade, plate };
  finalizeW03HousePassages(g, plan, core.stairs, highlandPaving);

  return finalizeHouseW03(id, g, ctx, {
    plan,
    stairs: core.stairs,
    room0: '防风巨岩火塘大长厅',
    room1: '山岭毛毡避寒通铺阁',
    zoneA: [b - 28, c + 66],
    zoneB: [b - 28, c + 36],
  });
}

// 23. c7_homeb_giantkin_cedar_longhall - 巨人裔雪松圆木长殿 (house, W11 [P1] isHall=true >=10x8m, non-boxy plan <= 0.85!)
function buildGiantkinCedarLonghall(id, ctx = {}) {
  const q = ctx.lodLevel >= 1 ? 6 : 2;
  const grade = W11_GRADE;
  const g = grid(236, 184, 194, VS);
  // Net interior: (188 - 18 - 9)/16 = 10.0625m >= 10.0m; (158 - 20 - 9)/16 = 8.0625m >= 8.0m!
  const a = 18, b = 188, c = 20, d = 158;
  const treads = 17;
  const plate = 113;
  const mid = Math.floor((a + b) / 2);

  const cedarRed = quantPaintW03(MAT.cedarRed, q);
  const cedarEnd = quantPaintW03(MAT.cedarEnd, q);
  const highlandGranite = quantPaintW03(MAT.highlandGranite, q);
  const boulderGrey = quantPaintW03(MAT.boulderGrey, q);
  const oakDark = quantPaintW03(MAT.oakDark, q);
  const oakWarm = quantPaintW03(MAT.oakWarm, q);
  const plankHoney = quantPaintW03(MAT.plankHoney, q);
  const highlandPaving = quantPaintW03(MAT.highlandPaving, q);
  const pineShutter = quantPaintW03(MAT.pineShutter, q);
  const highlandSlate = quantPaintW03(MAT.highlandSlate, q);
  const amberPane = quantPaintW03(paint('glaze', 0xdba654), q);

  const windowOpts = { skipEast1F: true, chimneyXs: [mid - 24] };
  const core = buildW03HouseCore(g, {
    a, b, c, d,
    grade,
    treads,
    plate,
    wallPaint: cedarRed,
    plinthPaint: highlandGranite,
    framePaint: oakDark,
    plankPaint: plankHoney,
    pavingPaint: highlandPaving,
    shutterPaint: pineShutter,
    roofCover: oakWarm,
    roofRise: 46,
    roofHip: false,
    roofOver: 7,
    paneMat: amberPane,
    throughGlass: false,
    lampHex: 0xffc652,
    windowOpts,
    lodLevel: ctx.lodLevel ?? 0,
  });

  // 1. Asymmetric East (+X) Hearth-Forge Side Wing (x = b+1..b+38, z = 46..112, 1-story pitched lean-to + tall granite hearth stack -> breaks plan to <= 0.80 & front <= 0.72!)
  const wx1 = b + 38;
  stampW03Plinth(g, b + 1, 46, wx1, 112, highlandGranite, highlandPaving, grade - 1);
  g.box(b + 1, grade, 48, wx1 - 2, grade + 44, 110, cedarRed);
  g.box(b + 3, grade + 2, 52, wx1 - 6, grade + 42, 106, W03_BURIED_CORE);
  g.box(b + 1, grade, 48, wx1 - 2, grade + 6, 110, highlandGranite);
  windowBayX(g, wx1 - 2, grade + 16, 79, oakDark, pineShutter, 1, 0xffc652);
  const stepH = ctx.lodLevel >= 1 ? 4 : 2;
  for (let x = b + 1; x <= wx1 + 3; x += 1) {
    const t = (x - (b + 1)) / 40;
    const hy = grade + 62 - Math.round((20 * t) / stepH) * stepH;
    for (let z = 44; z <= 114; z += 1) {
      fillColW03(g, x, Math.min(grade + 44, hy - 2), hy, z, oakWarm);
    }
  }
  // Massive granite hearth chimney stack rising on outer East wing face (x = wx1 - 6 .. wx1 + 4, z = 54..68)
  stampW03Plinth(g, wx1 - 6, 54, wx1 + 4, 68, boulderGrey, highlandPaving, grade - 1);
  g.box(wx1 - 5, grade, 55, wx1 + 3, 156, 67, highlandGranite);
  g.box(wx1 - 2, grade + 4, 58, wx1, 150, 64, W03_BURIED_CORE);
  g.box(wx1 - 7, 153, 53, wx1 + 5, 158, 69, highlandSlate);

  // 2. Asymmetric Front-West (+Z) Covered Mead-Porch Ear Pavilion (x = a + 6 .. mid - 18, z = d + 1 .. d + 26, clear of central 27x38 portal!)
  const px0 = a + 6;
  const px1 = mid - 18;
  stampW03Plinth(g, px0, d + 1, px1, d + 26, highlandGranite, highlandPaving, grade - 1, plankHoney);
  for (const px of [px0 + 3, Math.floor((px0 + px1) / 2), px1 - 3]) {
    g.box(px - 2, grade, d + 21, px + 2, grade + 38, d + 25, cedarRed);
    g.box(px - 3, grade, d + 20, px + 3, grade + 7, d + 26, highlandGranite);
  }
  g.box(px0 + 2, grade + 11, d + 22, px1 - 2, grade + 13, d + 24, oakDark);
  for (let dz = 0; dz <= 27; dz += 1) {
    const py = grade + 48 - Math.round((dz * 0.42) / stepH) * stepH;
    g.box(px0 - 2, py, d + 1 + dz, px1 + 2, py + 2, d + 1 + dz, oakWarm);
  }
  // Giantkin carved cedar clan totem post at SW corner of mead-porch
  discFastW03(g, px0 + 3, d + 24, grade + 39, grade + 68, 3.5, 0, cedarEnd);

  // 3. Four-Facade 3D Saddle-Notched Round-Log Ends, Granite/Cedar Buttress Piers & Rear (-Z) Smoke Chimney
  for (let ly = grade + 6; ly <= plate - 6; ly += 10) {
    for (const cx of [a, b]) {
      g.box(cx - 7, ly, c - 2, cx + 7, ly + 4, c + 2, cedarRed);
      g.box(cx - 7, ly, d - 2, cx + 7, ly + 4, d + 2, cedarRed);
      const tipX = cx < mid ? cx - 7 : cx + 7;
      g.box(tipX, ly, c - 2, tipX, ly + 4, c + 2, cedarEnd);
      g.box(tipX, ly, d - 2, tipX, ly + 4, d + 2, cedarEnd);
    }
  }
  // West (-X) heavy granite-footed cedar buttress piers
  for (const wz of [c + 14, 66, 112, d - 14]) {
    stampW03Plinth(g, a - 6, wz - 3, a - 1, wz + 3, highlandGranite, highlandPaving, grade - 1);
    g.box(a - 5, grade, wz - 2, a - 1, grade + 24, wz + 2, highlandGranite);
    g.box(a - 4, grade + 25, wz - 2, a - 1, plate - 3, wz + 2, oakDark);
  }
  // Rear (-Z) chimney & granite-footed cedar buttress piers
  stampW03Chimney(g, mid - 24, c, 174, highlandGranite, highlandPaving, highlandSlate, grade);
  for (const rx of [a + 16, mid + 12, b - 16]) {
    stampW03Plinth(g, rx - 3, c - 6, rx + 3, c - 1, highlandGranite, highlandPaving, grade - 1);
    g.box(rx - 2, grade, c - 5, rx + 2, grade + 26, c - 1, highlandGranite);
    g.box(rx - 2, grade + 27, c - 3, rx + 2, plate - 3, c - 1, oakDark);
  }

  // Carved ridgebeam & crossed giantkin horn gable finials
  g.box(a - 8, 160, 88, b + 8, 164, 90, oakDark);
  for (const gx of [a - 7, b + 7]) {
    strand(g, [[gx, 158, 84], [gx, 177, 94]], cedarEnd, 2.0);
    strand(g, [[gx, 158, 94], [gx, 177, 84]], cedarEnd, 2.0);
  }

  const plan = { a, b, c, d, mid, grade: core.grade, plate };
  finalizeW03HousePassages(g, plan, core.stairs, highlandPaving);

  return finalizeHouseW03(id, g, ctx, {
    plan,
    stairs: core.stairs,
    room0: '雪松雕梁巨木欢宴长殿',
    room1: '战歌挂毯长老高阁',
    zoneA: [b - 28, c + 78],
    zoneB: [b - 28, c + 36],
  });
}

// 24. c7_homeb_giantkin_mossstone_sheepfold - 巨人裔覆苔巨石牧羊圈 (plaza_pavilion_stall, W11 [P1])
function buildGiantkinMossstoneSheepfold(id, ctx = {}) {
  const q = ctx.lodLevel >= 1 ? 6 : 2;
  const S = W11_GRADE; // +18 cells shift -> minY = -1.125m (<= -1.10m)
  const g = grid(196, 138, 164, VS);

  const turfRoof = quantPaintW03(MAT.turfRoof, q);
  const turfBright = quantPaintW03(MAT.turfBright, q);
  const highlandPaving = quantPaintW03(MAT.highlandPaving, q);
  const paddockGrass = quantPaintW03(slab(0x6b7c48), q);
  const boulderGrey = quantPaintW03(MAT.boulderGrey, q);
  const highlandGranite = quantPaintW03(MAT.highlandGranite, q);
  const cedarRed = quantPaintW03(MAT.cedarRed, q);
  const oakWarm = quantPaintW03(MAT.oakWarm, q);
  const wheatThatch = quantPaintW03(MAT.wheatThatch, q);
  const woolBale = quantPaintW03(MAT.woolBale, q);
  const rattanWeave = quantPaintW03(MAT.rattanWeave, q);
  const marshWater = quantPaintW03(MAT.marshWater, q);

  // Deepened mossy-granite retaining plinth (minY = -1.125m) + South pasture ramp & 4-facade boulder buttresses
  stampW03Plinth(g, 8, 8, 183, 148, boulderGrey, turfRoof, S + 6, highlandPaving);
  stampW03Plinth(g, 72, 149, 119, 158, boulderGrey, turfRoof, S + 3, highlandPaving);
  g.box(22, S + 6, 94, 169, S + 6, 142, paddockGrass);
  for (const px of [24, 96, 168]) {
    g.box(px - 5, 1, 5, px + 5, S + 6, 8, boulderGrey);
  }
  for (const pz of [30, 80, 130]) {
    g.box(4, 1, pz - 4, 8, S + 6, pz + 4, boulderGrey);
    g.box(184, 1, pz - 4, 188, S + 6, pz + 4, boulderGrey);
  }

  // Dry-Laid Cyclopean Mossy Boulder Corral Perimeter Wall with Wide Open South Pasture Gate (x = 74..117)
  g.box(14, S + 7, 14, 177, S + 30, 21, boulderGrey);
  g.box(14, S + 7, 14, 21, S + 28, 144, boulderGrey);
  g.box(170, S + 7, 14, 177, S + 28, 144, boulderGrey);
  g.box(14, S + 7, 138, 72, S + 24, 144, boulderGrey);
  g.box(119, S + 7, 138, 177, S + 24, 144, boulderGrey);
  g.box(14, S + 25, 138, 72, S + 26, 144, turfBright);
  g.box(119, S + 25, 138, 177, S + 26, 144, turfBright);
  for (const gx of [70, 121]) {
    discFastW03(g, gx, 141, S + 7, S + 46, 4.5, 0, cedarRed);
    g.box(gx - 2, S + 47, 139, gx + 2, S + 51, 143, 0xffc85c, 'emissive_lamp');
  }

  // Heavy Cedar-Log & Golden-Hay-Thatch Shelter Barn Roof covering North 62% of Sheepfold (canopyY = S + 56 = 74)
  for (const px of [20, 96, 171]) {
    if (px !== 96) {
      for (let z = 20; z <= 96; z += 1) {
        const v = Math.abs(z - 57) / 49;
        g.box(px - 2, S + 58, z, px + 2, S + 60 + Math.round(52 * (1 - v)), z, cedarRed);
      }
    }
    for (const pz of [20, 96]) {
      if (px === 96 && pz === 96) continue;
      discFastW03(g, px, pz, S + 7, S + 74, 4.2, 0, cedarRed);
    }
  }
  g.box(16, S + 56, 17, 175, S + 60, 23, cedarRed);
  g.box(16, S + 56, 93, 175, S + 60, 99, cedarRed);
  g.box(17, S + 56, 17, 23, S + 60, 99, cedarRed);
  g.box(169, S + 56, 17, 175, S + 60, 99, cedarRed);

  const stepH = ctx.lodLevel >= 1 ? 4 : 2;
  for (let z = 8; z <= 106; z += 1) {
    const v = Math.abs(z - 57) / 49;
    const hy = S + 60 + Math.round((52 * (1 - v)) / stepH) * stepH;
    g.box(8, hy - 4, z, 183, hy, z, z % 11 === 0 ? turfRoof : wheatThatch);
  }
  g.box(8, S + 112, 55, 183, S + 117, 59, cedarRed);

  // Timber Hay Manger Troughs, Stacked White Wool Bales & Granite Watering Trough
  g.box(24, S + 7, 26, 62, S + 19, 44, oakWarm);
  g.box(26, S + 18, 28, 60, S + 23, 42, wheatThatch);
  for (const [wx, wz, wy] of [[134, 34, S + 7], [150, 34, S + 7], [142, 34, S + 19]]) {
    g.box(wx, wy, wz, wx + 13, wy + 11, wz + 16, woolBale);
    g.box(wx + 5, wy, wz - 1, wx + 7, wy + 11, wz + 17, rattanWeave);
  }
  g.box(130, S + 7, 108, 164, S + 16, 124, highlandGranite);
  g.box(133, S + 13, 111, 161, S + 15, 121, marshWater);

  const civicStructureMeta = {
    archetype: 'plaza_pavilion_stall',
    purpose: '干垒苔石羊栏牧场、雪松厚麦草避风羊舍顶棚、饲草木槽与羊毛捆垛',
    deck: { x0: 16, x1: 175, z0: 16, z1: 142, y: S + 6 },
    clearPassage: { x0: 76, x1: 114, y0: S + 7, y1: S + 48, z0: 44, z1: 146 },
    canopyY: S + 56,
  };
  return finalizeCivicW03(id, g, ctx, civicStructureMeta);
}

/* ============================================================================
 * 24-Entry Descriptor Upgrade Table & Metadata Wiring
 * ========================================================================== */

const IDENTITY_QUAT = Object.freeze({ x: 0, y: 0, z: 0, w: 1 });
const UNIT_SCALE = Object.freeze({ x: 1, y: 1, z: 1 });

function makeSocketTransform(socketId, x, y, z, yawRad = 0) {
  const half = yawRad * 0.5;
  return Object.freeze({
    socketId,
    parentBoneId: 'root',
    position: Object.freeze({ x: +x.toFixed(3), y: +y.toFixed(3), z: +z.toFixed(3) }),
    rotation:
      Math.abs(yawRad) < 1e-6
        ? IDENTITY_QUAT
        : Object.freeze({
            x: 0,
            y: +Math.sin(half).toFixed(4),
            z: 0,
            w: +Math.cos(half).toFixed(4),
          }),
    scale: UNIT_SCALE,
    inheritScale: false,
  });
}

const HOMEB_LA_KINETIC_MODES = new Set(['rotate', 'oscillate', 'clock', 'gear', 'actuator']);

const LA22_HOROLOGY_KINETIC_PARTS = Object.freeze([
  Object.freeze({
    node: 'cogwheel_main_dial',
    mode: 'rotate',
    axis: Object.freeze([0, 0, 1]),
    pivot: Object.freeze([0, 6.9375, 2.8125]),
    speed: 0.42,
  }),
]);

function collectHomebChildNames(root) {
  const names = new Set();
  const walk = (node) => {
    if (!node) return;
    if (node !== root && node.name) names.add(node.name);
    for (const child of node.children || []) walk(child);
  };
  walk(root);
  return names;
}

function finalizeLaHomelandHandle(handle, mod) {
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
    const childNames = collectHomebChildNames(handle.object3D);
    const valid = handle.kineticParts.filter(
      (p) => p && typeof p.node === 'string' && HOMEB_LA_KINETIC_MODES.has(p.mode) && Array.isArray(p.axis) && p.axis.length === 3 && childNames.has(p.node)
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

function laHomelandSpec(mod, span, kineticParts = null, extra = null) {
  const vs = mod.spec.voxelSizeMeters ?? VS;
  const gradeCells = mod.spec.grade ?? mod.facadePlan?.grade ?? mod.interiorMeta?.plan?.grade ?? 16;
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
    ...(kineticParts ? { kineticParts } : {}),
    ...(extra ?? {}),
    build: (id = mod.entryId, ctx = {}) => finalizeLaHomelandHandle(mod.build(id, ctx), mod),
  };
}

export const HOMELAND_B_MASTERCRAFT_TABLE = Object.freeze({
  // 1. Drow Underdark (LA22)
  c7_homeb_drow_fungal_stonehouse: laHomelandSpec(la22HomebDrowFungalStonehouse, [144, 150, 118]),
  c7_homeb_drow_silk_weaving_shed: laHomelandSpec(la22HomebDrowSilkWeavingShed, [185, 163, 127]),
  c7_homeb_drow_glowcap_waypavilion: laHomelandSpec(la22HomebDrowGlowcapWaypavilion, [141, 181, 141]),

  // 2. Duergar Deep-Forge (LA22 + LA23)
  c7_homeb_duergar_blackstone_kiln: laHomelandSpec(la22HomebDuergarBlackstoneKiln, [176, 205, 124]),
  c7_homeb_duergar_rail_ore_depot: laHomelandSpec(la22HomebDuergarRailOreDepot, [153, 143, 129]),
  c7_homeb_duergar_quench_hammer_forge: laHomelandSpec(la23HomebDuergarQuenchHammerForge, [173, 179, 133]),

  // 3. Gnome Clockwork (LA22 + LA23)
  c7_homeb_gnome_cogwheel_horology: laHomelandSpec(la22HomebGnomeCogwheelHorology, [169, 206, 125], LA22_HOROLOGY_KINETIC_PARTS),
  c7_homeb_gnome_clockdrive_test_shed: laHomelandSpec(la23HomebGnomeClockdriveTestShed, [157, 167, 121]),
  c7_homeb_gnome_brass_pipe_organ_house: laHomelandSpec(la23HomebGnomeBrassPipeOrganHouse, [165, 207, 140]),

  // 4. Halfling River-Vale (LA23)
  c7_homeb_halfling_turf_archdoor_cot: laHomelandSpec(la23HomebHalflingTurfArchdoorCot, [169, 139, 125]),
  c7_homeb_halfling_thatch_jam_kitchen: laHomelandSpec(la23HomebHalflingThatchJamKitchen, [165, 155, 129]),
  c7_homeb_halfling_creek_grist_cot: laHomelandSpec(la23HomebHalflingCreekGristCot, [153, 143, 123]),

  // 5. Tiefling Cinder-Vein (LA23)
  c7_homeb_tiefling_darkiron_spire_house: laHomelandSpec(la23HomebTieflingDarkironSpireHouse, [143, 219, 129]),
  c7_homeb_tiefling_crimson_elixir_lab: laHomelandSpec(la23HomebTieflingCrimsonElixirLab, [183, 174, 122]),
  c7_homeb_tiefling_cinder_spice_tavern: laHomelandSpec(la23HomebTieflingCinderSpiceTavern, [181, 191, 137]),

  // 6. Lizardfolk Marsh (LA23 + LA24)
  c7_homeb_lizardfolk_stilted_reed_lodge: laHomelandSpec(la23HomebLizardfolkStiltedReedLodge, [145, 144, 126]),
  c7_homeb_lizardfolk_smokefish_bamboo_hut: laHomelandSpec(la24LizardfolkSmokefishBambooHut, [173, 136, 139]),
  c7_homeb_lizardfolk_fen_dugout_landing: laHomelandSpec(la24LizardfolkFenDugoutLanding, [189, 124, 146]),

  // 7. Catfolk Canopy (LA24)
  c7_homeb_catfolk_canopy_walkway_house: laHomelandSpec(
    la24CatfolkCanopyWalkwayHouse,
    [144, 156, 123],
    la24CatfolkCanopyWalkwayHouse.kineticParts,
    {
      roomKit: la24CatfolkCanopyWalkwayHouse.roomKit,
      atomicSpec: la24CatfolkCanopyWalkwayHouse.atomicSpec,
      furnishingMeta: la24CatfolkCanopyWalkwayHouse.furnishingMeta,
      interactionSockets: la24CatfolkCanopyWalkwayHouse.interactionSockets,
    }
  ),
  c7_homeb_catfolk_rattan_fish_terrace: laHomelandSpec(la24CatfolkRattanFishTerrace, [169, 140, 158]),
  c7_homeb_catfolk_treetop_lookout_lodge: laHomelandSpec(la24CatfolkTreetopLookoutLodge, [131, 186, 138]),

  // 8. Ridgeborn & Woodland Giantkin (LA24)
  c7_homeb_ridgeborn_boulder_windbreak_hall: laHomelandSpec(la24RidgebornBoulderWindbreakHall, [181, 134, 135]),
  c7_homeb_giantkin_cedar_longhall: laHomelandSpec(la24GiantkinCedarLonghall, [217, 172, 151]),
  c7_homeb_giantkin_mossstone_sheepfold: laHomelandSpec(la24GiantkinMossstoneSheepfold, [147, 128, 134]),
});

export function upgradeHomelandBEntry(entry) {
  const cfg = HOMELAND_B_MASTERCRAFT_TABLE[entry.id];
  if (!cfg) return entry;

  if (cfg.isLa) {
    const voxelM = cfg.vs ?? VS;
    const minY = r4(cfg.spec.minY ?? -(cfg.gradeCells * voxelM));
    const [w, h, d] = cfg.span.map((n) => +(n * voxelM).toFixed(5));
    const halfW = r4(w * 0.5);
    const halfD = r4(d * 0.5);
    const maxY = r4(h + minY);
    const baseBm = entry.buildingMeta;
    const doorW = cfg.spec.doorClearWidthM ?? cfg.spec.doorW ?? baseBm.doorClearWidthM ?? 1.875;
    const doorH = cfg.spec.doorClearHeightM ?? cfg.spec.doorH ?? baseBm.doorClearHeightM ?? 2.5;
    const wallT = 0.3125;
    const wallTop = Math.min(maxY, 5.8);
    const doorHalf = Math.min(halfW - 0.4, doorW * 0.5);
    const baseCol = entry.colliders[0];
    const colliders = [];
    const addBox = (tag, x0, y0, z0, x1, y1, z1) => {
      colliders.push(
        Object.freeze({
          ...baseCol,
          id: `${entry.id}_v3col_${colliders.length}`,
          tag,
          isTrigger: false,
          bounds: Object.freeze({
            min: Object.freeze({ x: r4(x0), y: r4(y0), z: r4(z0) }),
            max: Object.freeze({ x: r4(x1), y: r4(y1), z: r4(z1) }),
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
      baseBm.portals.map((p, idx) =>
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
    const floor0 = baseBm.floors[0];
    const floors = Object.freeze([
      Object.freeze({ ...floor0, bottomY: minY, topY: 0 }),
    ]);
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
    const interactionSockets =
      Array.isArray(cfg.interactionSockets) && cfg.interactionSockets.length > 0
        ? cfg.interactionSockets
        : Object.freeze(
            (entry.interactionSockets || []).map((sock, idx) =>
              idx === 0
                ? Object.freeze({
                    ...sock,
                    approachLocal: makeSocketTransform('door_approach', 0, 0, clampZ(halfD + 0.8), Math.PI),
                    contactLocal: makeSocketTransform('door_contact', 0, 0, clampZ(halfD), Math.PI),
                    exitLocal: makeSocketTransform('door_exit', 0, 0, clampZ(halfD - 0.8), Math.PI),
                  })
                : sock
            )
          );
    const foundationMeta = Object.freeze({
      plinthDepthM: r4(-minY),
      slopeAnchors: Object.freeze([
        Object.freeze({ x: -halfW, y: minY, z: -halfD }),
        Object.freeze({ x: halfW, y: minY, z: -halfD }),
        Object.freeze({ x: -halfW, y: minY, z: halfD }),
        Object.freeze({ x: halfW, y: minY, z: halfD }),
      ]),
    });
    const upgraded = upgrade(entry, cfg.build, voxelM, cfg.span, {
      allowSubmergedBelowZero: minY < -0.001,
      colliders: frozenColliders,
      interactionSockets,
      buildingMeta,
      foundationMeta,
      interiorMode: 'procedural',
      spec: cfg.spec,
      facadePlan: cfg.facadePlan,
      interiorMeta: cfg.interiorMeta,
      ...(cfg.architecture ? { architecture: cfg.architecture } : {}),
      ...(cfg.roomKit ? { roomKit: cfg.roomKit } : {}),
      ...(cfg.atomicSpec ? { atomicSpec: cfg.atomicSpec } : {}),
      ...(cfg.furnishingMeta ? { furnishingMeta: cfg.furnishingMeta } : {}),
      ...(cfg.spec.waterBasin ? { waterBasin: cfg.spec.waterBasin } : {}),
      ...(cfg.kineticParts ? { kineticParts: cfg.kineticParts } : {}),
    });
    return Object.freeze({
      ...upgraded,
      bounds: Object.freeze({
        min: Object.freeze({ ...upgraded.bounds.min, y: minY }),
        max: Object.freeze({ ...upgraded.bounds.max, y: r4(upgraded.bounds.max.y + minY) }),
      }),
    });
  }

  const { vs, span } = cfg;
  const [xMin, zMin] = cfg.origin;
  const X = (gx) => +((gx - xMin - span[0] * 0.5) * vs).toFixed(4);
  const Z = (gz) => +((gz - zMin - span[2] * 0.5) * vs).toFixed(4);

  const baseBm = entry.buildingMeta;
  const floor0 = baseBm.floors[0];
  const baseCol = entry.colliders[0];
  const colliders = [];

  const pushCol = (tag, gx0, gz0, gx1, gz1, y0, y1) => {
    colliders.push(
      Object.freeze({
        ...baseCol,
        id: `${entry.id}_v3col_${colliders.length}`,
        tag,
        isTrigger: false,
        bounds: Object.freeze({
          min: Object.freeze({ x: Math.min(X(gx0), X(gx1)), y: y0, z: Math.min(Z(gz0), Z(gz1)) }),
          max: Object.freeze({ x: Math.max(X(gx0), X(gx1)), y: y1, z: Math.max(Z(gz0), Z(gz1)) }),
        }),
      })
    );
  };

  const isW03 = cfg.w03 === true;
  const gradeCells = cfg.gradeCells ?? W03_GRADE;
  const submergeM = isW03 ? +(gradeCells * vs).toFixed(4) : (cfg.kind === 'house' ? 0.25 : 0);
  const isSubmerged = submergeM > 0;

  const doorW = +(27 * vs).toFixed(4);
  const doorH = +(38 * vs).toFixed(4);
  let doorWorldX = 0;
  let doorWorldZ = 2.0;
  let stories = 1;
  let floors = [];

  if (cfg.kind === 'house') {
    const [a, b, c, d] = cfg.plan;
    const mid = Math.floor((a + b) / 2);
    const floor1M = +(cfg.treads * 3 * vs).toFixed(4);
    doorWorldX = X(mid + 0.5);
    doorWorldZ = Z(d + 1);
    stories = 2;

    pushCol('wall_back', a, c, b + 1, c + 5, 0, 5.8);
    pushCol('wall_left', a, c, a + 5, d + 1, 0, 5.8);
    pushCol('wall_right', b - 4, c, b + 1, d + 1, 0, 5.8);
    pushCol('wall_front_left', a, d - 4, mid - 14, d + 1, 0, 5.8);
    pushCol('wall_front_right', mid + 15, d - 4, b + 1, d + 1, 0, 5.8);
    pushCol('door_lintel', mid - 14, d - 4, mid + 15, d + 1, doorH, 5.8);

    floors = [
      Object.freeze({
        ...floor0,
        bottomY: -submergeM,
        topY: 0,
      }),
      Object.freeze({
        ...floor0,
        id: typeof floor0.id === 'number' ? floor0.id + 1 : 99001,
        floorId: 1,
        bottomY: +(floor1M - 0.1875).toFixed(4),
        topY: floor1M,
      }),
    ];
  } else {
    const [dx, dz] = cfg.doorGrid;
    const topY = +((cfg.deckY * vs) - submergeM).toFixed(4);
    doorWorldX = X(dx);
    doorWorldZ = Z(dz);
    stories = 1;

    pushCol('plinth_rear', xMin + 8, zMin + 6, xMin + span[0] - 8, zMin + 16, 0, 3.2);

    floors = [
      Object.freeze({
        ...floor0,
        bottomY: -submergeM,
        topY,
      }),
    ];
  }

  const frozenColliders = Object.freeze(colliders);
  const portals = Object.freeze(
    baseBm.portals.map((p, idx) =>
      idx === 0
        ? Object.freeze({
            ...p,
            center: Object.freeze({ x: doorWorldX, y: +(doorH * 0.5).toFixed(3), z: doorWorldZ }),
            width: doorW,
            height: doorH,
            thresholdY: cfg.kind === 'house' ? 0 : +((cfg.deckY * vs) - submergeM).toFixed(4),
          })
        : p
    )
  );

  const buildingMeta = Object.freeze({
    ...baseBm,
    stories,
    doorClearWidthM: doorW,
    doorClearHeightM: doorH,
    floors: Object.freeze(floors),
    colliders: frozenColliders,
    portals,
    zeroFloatingVoxelsVerified: true,
  });

  const maxZ = +(span[2] * vs * 0.5).toFixed(4);
  const clampZ = (z) => Math.max(-maxZ + 0.2, Math.min(maxZ - 0.2, z));
  const interactionSockets = Object.freeze(
    entry.interactionSockets.map((sock, idx) =>
      idx === 0
        ? Object.freeze({
            ...sock,
            approachLocal: makeSocketTransform('door_approach', doorWorldX, 0, clampZ(doorWorldZ + 0.8), Math.PI),
            contactLocal: makeSocketTransform('door_contact', doorWorldX, 0, clampZ(doorWorldZ), Math.PI),
            exitLocal: makeSocketTransform('door_exit', doorWorldX, 0, clampZ(doorWorldZ - 0.8), Math.PI),
          })
        : sock
    )
  );

  const w03Meta = isW03
    ? (cfg.kind === 'house'
        ? buildW03HouseRuntimeMeta(cfg, cfg.origin, span)
        : buildW03FoundationAndCloth(cfg, cfg.origin, span))
    : null;

  const upgraded = upgrade(entry, cfg.build, vs, span, {
    allowSubmergedBelowZero: isSubmerged,
    colliders: frozenColliders,
    interactionSockets,
    buildingMeta,
    ...(w03Meta
      ? {
          foundationMeta: w03Meta.foundationMeta,
          ...(cfg.kind === 'house'
            ? {
                interiorMode: 'procedural',
                shellSpec: w03Meta.shellSpec,
              }
            : {}),
          ...(w03Meta.glassPanes ? { glassPanes: w03Meta.glassPanes } : {}),
          ...(w03Meta.clothParts ? { clothParts: w03Meta.clothParts } : {}),
          ...(cfg.kineticParts ? { kineticParts: cfg.kineticParts } : {}),
        }
      : {}),
  });

  if (!isW03) {
    if (isSubmerged) {
      upgraded.bounds.min.y = -0.25;
      upgraded.bounds.max.y = +(upgraded.bounds.max.y - 0.25).toFixed(5);
    }
    return upgraded;
  }

  return Object.freeze({
    ...upgraded,
    bounds: Object.freeze({
      min: Object.freeze({ ...upgraded.bounds.min, y: r4(-submergeM) }),
      max: Object.freeze({ ...upgraded.bounds.max, y: r4(upgraded.bounds.max.y - submergeM) }),
    }),
  });
}
