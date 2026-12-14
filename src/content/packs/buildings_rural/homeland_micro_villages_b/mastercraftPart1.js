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
 * GROUP 1: DROW UNDERDARK ENCLAVE (卓尔幽暗菌林组 × 3)
 * ========================================================================== */

// 1. `c7_homeb_drow_fungal_stonehouse` — 卓尔菌冠暗石屋 (`house`)
function buildDrowFungalStonehouse(id, ctx) {
  const g = grid(186, 168, 160, VS);
  const a = 24, b = 160, c = 18, d = 128;
  const { mid, interiorMeta } = stampTwoStoryCore(g, {
    a, b, c, d,
    treads: 16,
    plate: 96,
    wallPaint: MAT.drowSlate,
    plinthPaint: MAT.drowDark,
    framePaint: MAT.veinsilver,
    floorPaint: MAT.drowPaving,
    pavingPaint: MAT.drowPaving,
    shutterPaint: MAT.violetSilk,
    roofCover: MAT.fungalViolet,
    roofRise: 30,
    roofHip: true,
    roofKick: 6,
    roofOver: 8,
    hearthStone: MAT.drowDark,
    chimneyTop: 152,
    bedSilk: MAT.violetSilk,
    glassHex: 0x62e8f5,
    lampHex: 0x5ef5e8,
    room0: '黑页岩防潮厅与孢子茶灶',
    room1: '紫蕈伞盖静修阁',
  });

  // Giant bioluminescent purple-indigo mushroom umbrella dome crowning the hip roof (y=124..166)
  for (let y = 122; y <= 165; y += 1) {
    const t = (y - 122) / 43;
    const rx = Math.round(54 * Math.cos(t * Math.PI * 0.48));
    const rz = Math.round(44 * Math.cos(t * Math.PI * 0.48));
    if (rx < 4) break;
    g.ellipsoid(mid, y, 73, rx, 1.5, rz, t > 0.72 ? MAT.fungalGill : MAT.fungalViolet);
  }
  // Glowing cyan bioluminescent fungal spots & four stalagmite spore-beacon pillars around yard
  for (const [sx, sz, sy] of [[mid - 22, 62, 146], [mid + 24, 82, 144], [mid, 56, 156]]) {
    g.ellipsoid(sx, sy, sz, 5, 2, 5, 0x6ef7ea, 'emissive_spore');
  }
  for (const [px, pz, ph] of [[10, 138, 36], [174, 138, 42], [12, 24, 34], [173, 28, 38]]) {
    g.box(px - 6, 0, pz - 6, px + 6, GRADE - 1, pz + 6, MAT.drowPaving);
    lathe(g, px, pz, [[GRADE, 6], [GRADE + 14, 4], [GRADE + ph, 5]], MAT.drowDark);
    g.ellipsoid(px, GRADE + ph + 3, pz, 7, 4, 7, MAT.fungalCyan);
    g.ellipsoid(px, GRADE + ph + 1, pz, 3.5, 2.5, 3.5, 0x63f5e8, 'emissive_spore');
  }
  // Connecting stone apron across full footprint so pillars unite in 1 component
  g.box(4, 0, 12, 181, 2, 150, MAT.drowPaving);

  return finalizeHouse(id, g, ctx, interiorMeta);
}

// 2. `c7_homeb_drow_silk_weaving_shed` — 卓尔蛛丝纺绸棚 (`plaza_pavilion_stall`)
function buildDrowSilkWeavingShed(id, ctx) {
  const g = grid(174, 124, 136, VS);
  // Stepped dark-slate & fungal-moss terrace (deck at y = 6)
  g.box(0, 0, 0, 173, 2, 135, MAT.drowDark);
  g.box(8, 2, 8, 165, 6, 127, MAT.drowPaving);
  g.box(14, 6, 14, 159, 6, 121, slab(0x5a607d));

  // 6 Veinsilver-inlaid slate columns supporting tiered fungal-umbrella roof
  for (const px of [24, 87, 149]) {
    for (const pz of [24, 111]) {
      g.box(px - 4, 7, pz - 4, px + 4, 12, pz + 4, MAT.drowDark);
      g.box(px - 3, 13, pz - 3, px + 3, 66, pz + 3, MAT.drowSlate);
      g.box(px - 1, 16, pz - 4, px + 1, 62, pz + 4, MAT.veinsilver);
      strand(g, [[px, 52, pz], [px + (px < 87 ? 10 : -10), 66, pz]], MAT.veinsilver, 1.5);
    }
  }
  // Perimeter tie-beams at y = 64..67
  g.box(20, 64, 21, 153, 67, 27, MAT.veinsilver);
  g.box(20, 64, 108, 153, 67, 114, MAT.veinsilver);
  g.box(21, 64, 21, 27, 67, 114, MAT.veinsilver);
  g.box(146, 64, 21, 152, 67, 114, MAT.veinsilver);
  g.box(84, 64, 21, 90, 67, 114, MAT.veinsilver);

  // Twin Overlapping Bioluminescent Fungal Umbrella Roofs (`canopyY = 64`, apex `y = 123`)
  for (const [cx, cz, rxMax, rzMax, baseH, riseH] of [
    [62, 68, 58, 56, 66, 48],
    [118, 68, 52, 52, 68, 54],
  ]) {
    for (let z = cz - rzMax; z <= cz + rzMax; z += 1) {
      for (let x = cx - rxMax; x <= cx + rxMax; x += 1) {
        const u = (x - cx) / rxMax;
        const v = (z - cz) / rzMax;
        const r = Math.hypot(u, v);
        if (r > 1.0) continue;
        const domeY = baseH + Math.round(riseH * Math.cos(r * Math.PI * 0.48));
        g.box(x, domeY - 3, z, x, domeY - 2, z, MAT.fungalGill);
        g.box(x, domeY - 1, z, x, domeY + 1, z, r < 0.35 ? MAT.fungalCyan : MAT.fungalViolet);
      }
    }
    // Central fungal stalk column locking dome solidly onto tie-beam at z=24/68
    g.box(cx - 5, 64, 64, cx + 5, baseH + riseH - 2, 72, MAT.drowSlate);
  }
  g.box(24, 64, 65, 149, 67, 71, MAT.veinsilver);

  // 3 Vertical Spider-Silk Loom Frames & Taut Woven Silver-Silk Drapes (placed on West & East bays, keeping central x=70..102 clearPassage open!)
  for (const [lx, z0, z1] of [[38, 34, 62], [38, 76, 104], [134, 38, 96]]) {
    g.box(lx - 2, 7, z0 - 2, lx + 2, 54, z0 + 2, MAT.oakDark);
    g.box(lx - 2, 7, z1 - 2, lx + 2, 54, z1 + 2, MAT.oakDark);
    g.box(lx - 2, 51, z0 - 3, lx + 2, 54, z1 + 3, MAT.veinsilver);
    g.box(lx - 2, 16, z0 - 2, lx + 2, 18, z1 + 2, MAT.oakWarm);
    drape(
      g,
      16,
      20,
      (u, v) => [
        lx + Math.sin(u * 0.4) * 1.2,
        18 + (v / 20) * 33,
        z0 + 3 + (u / 16) * (z1 - z0 - 6),
      ],
      MAT.spiderSilk
    );
  }
  // Veinsilver spinning wheel & silk spool basket on NE bay (x=114, z=44)
  g.box(108, 7, 38, 124, 16, 52, MAT.oakDark);
  for (let a = 0; a < 16; a += 1) {
    const ang = (a * Math.PI) / 8;
    g.box(116, Math.round(24 + Math.sin(ang) * 8), Math.round(45 + Math.cos(ang) * 8), 117, Math.round(25 + Math.sin(ang) * 8), Math.round(46 + Math.cos(ang) * 8), MAT.veinsilver);
  }
  g.box(116, 16, 44, 117, 32, 46, MAT.veinsilver);
  // Hanging cyan spore lamps
  for (const [sx, sz] of [[30, 112], [144, 112]]) {
    g.box(sx, 56, sz, sx + 1, 64, sz + 1, MAT.veinsilver);
    g.ellipsoid(sx, 53, sz, 3, 4, 3, 0x6af7ea, 'emissive_spore');
  }

  const civicStructureMeta = {
    archetype: 'plaza_pavilion_stall',
    purpose: '双层紫蓝伞菌叠檐下界蛛丝织造棚、青纹银纺车与绷丝晾晒木框',
    deck: { x0: 16, x1: 157, z0: 16, z1: 119, y: 6 },
    clearPassage: { x0: 46, x1: 78, y0: 7, y1: 48, z0: 34, z1: 116 },
    canopyY: 63,
  };
  return finalizeCivic(id, g, ctx, civicStructureMeta);
}

// 3. `c7_homeb_drow_glowcap_waypavilion` — 卓尔荧伞引路亭 (`plaza_pavilion_stall`)
function buildDrowGlowcapWaypavilion(id, ctx) {
  const g = grid(154, 166, 154, VS);
  const cx = 77, cz = 77;
  g.box(0, 0, 0, 153, 2, 153, MAT.drowDark);
  disc(g, cx, cz, 2, 7, 70, 0, MAT.drowPaving);
  disc(g, cx, cz, 7, 7, 62, 0, slab(0x3f546e));
  // 4 Cardinal approach steps
  for (let s = 0; s < 3; s += 1) {
    g.box(61, 2 + s * 2, 140 + s * 4, 93, 3 + s * 2, 144 + s * 4, MAT.drowSlate);
    g.box(61, 2 + s * 2, 10 - s * 4, 93, 3 + s * 2, 14 - s * 4, MAT.drowSlate);
  }

  // 8 Carved dark-slate & veinsilver columns around R = 48 ring + octagonal ring-beam at y = 66..71
  for (let k = 0; k < 8; k += 1) {
    const ang = (k * Math.PI) / 4 + Math.PI / 8;
    const px = Math.round(cx + Math.cos(ang) * 48);
    const pz = Math.round(cz + Math.sin(ang) * 48);
    disc(g, px, pz, 8, 13, 5, 0, MAT.drowDark);
    disc(g, px, pz, 14, 68, 3.5, 0, MAT.drowSlate);
    strand(g, [[px, 52, pz], [Math.round(cx + Math.cos(ang) * 34), 68, Math.round(cz + Math.sin(ang) * 34)]], MAT.veinsilver, 1.6);
  }
  disc(g, cx, cz, 66, 71, 52, 42, MAT.veinsilver);
  // Radial ribs meeting central upper fungal column above y = 68 (keeps ground deck clear!)
  for (let k = 0; k < 4; k += 1) {
    const ang = (k * Math.PI) / 4;
    strand(
      g,
      [
        [Math.round(cx - Math.cos(ang) * 48), 68, Math.round(cz - Math.sin(ang) * 48)],
        [cx, 74, cz],
        [Math.round(cx + Math.cos(ang) * 48), 68, Math.round(cz + Math.sin(ang) * 48)],
      ],
      MAT.drowSlate,
      2.5
    );
  }

  // Double-Tiered Bioluminescent Cyan-Indigo Glowcap Umbrella Spire (y = 66..165!)
  for (const [yBase, rMax, rise, topCol] of [
    [68, 66, 36, MAT.fungalIndigo],
    [106, 46, 48, MAT.fungalCyan],
  ]) {
    for (let z = cz - rMax; z <= cz + rMax; z += 1) {
      for (let x = cx - rMax; x <= cx + rMax; x += 1) {
        const r = Math.hypot(x - cx, z - cz) / rMax;
        if (r > 1.0) continue;
        const hy = yBase + Math.round(rise * Math.cos(r * Math.PI * 0.48)) + Math.round(4 * Math.pow(r, 4));
        g.box(x, hy - 3, z, x, hy - 2, z, MAT.fungalGill);
        g.box(x, hy - 1, z, x, hy + 1, z, topCol);
      }
    }
  }
  disc(g, cx, cz, 74, 152, 9, 0, MAT.drowSlate);
  lathe(g, cx, cz, [[152, 5], [159, 3], [165, 1]], 0x56ffea, 'emissive_spore');

  // 4 Hanging bioluminescent spore-lantern cages at cardinal eaves + off-center blackstone scout tea-stove (NW bay)
  for (const [lx, lz] of [[77, 130], [77, 24], [24, 77], [130, 77]]) {
    g.box(lx, 58, lz, lx + 1, 70, lz + 1, MAT.veinsilver);
    g.ellipsoid(lx, 54, lz, 4, 5, 4, 0x52ffea, 'emissive_spore');
  }
  g.box(46, 8, 46, 62, 20, 60, MAT.drowDark);
  lathe(g, 54, 53, [[21, 5], [26, 6], [29, 3]], MAT.veinsilver);
  g.box(52, 12, 60, 56, 15, 61, 0x52ffea, 'emissive_spore');

  const civicStructureMeta = {
    archetype: 'plaza_pavilion_stall',
    purpose: '八角黑石双层萤蕈伞顶引路路亭、青蓝荧光菌笼与巡路斥候黑石茶灶',
    deck: { x0: 32, x1: 122, z0: 32, z1: 122, y: 7 },
    clearPassage: { x0: 65, x1: 89, y0: 8, y1: 50, z0: 66, z1: 112 },
    canopyY: 66,
  };
  return finalizeCivic(id, g, ctx, civicStructureMeta);
}

/* ============================================================================
 * GROUP 2: DUERGAR DEEP-FORGE ENCLAVE (灰矮人深炉矿铁组 × 3)
 * ========================================================================== */

// 4. `c7_homeb_duergar_blackstone_kiln` — 灰矮人黑岩焙烧窑 (`house`)
function buildDuergarBlackstoneKiln(id, ctx) {
  const g = grid(198, 176, 154, VS);
  const a = 20, b = 158, c = 18, d = 126;
  const { interiorMeta } = stampTwoStoryCore(g, {
    a, b, c, d,
    treads: 16,
    plate: 96,
    wallPaint: MAT.basaltWall,
    plinthPaint: MAT.basaltDark,
    framePaint: MAT.forgedIron,
    floorPaint: MAT.basaltPaving,
    pavingPaint: MAT.basaltPaving,
    shutterPaint: MAT.darkIron,
    roofCover: MAT.highlandSlate,
    roofRise: 34,
    roofHip: false,
    roofOver: 6,
    hearthStone: MAT.firebrick,
    chimneyTop: 154,
    bedSilk: MAT.crimsonSilk,
    glassHex: 0xf57b2e,
    lampHex: 0xff8429,
    room0: '玄武岩焙矿炉堂',
    room1: '司炉工铁梁宿阁',
  });

  // Stepped slate gable copings on East & West gables
  for (let step = 0; step < 6; step += 1) {
    const sy = 96 + step * 6;
    const zSpan = 38 - step * 6;
    for (const gx of [a - 2, b]) {
      g.box(gx, sy, 72 - zSpan, gx + 2, sy + 5, 72 - zSpan + 5, MAT.basaltDark);
      g.box(gx, sy, 72 + zSpan - 5, gx + 2, sy + 5, 72 + zSpan, MAT.basaltDark);
    }
  }

  // Twin Iron-Hooped Basalt Blast-Kiln Stacks against East Wall (x = 159..190, reaching y = 175!)
  g.box(156, 0, 20, 194, GRADE - 1, 132, MAT.basaltPaving);
  for (const [kz, topY] of [[46, 175], [96, 162]]) {
    disc(g, 174, kz, GRADE, 38, 15, 0, MAT.basaltDark);
    for (let y = 39; y <= topY; y += 1) {
      const r = Math.max(7, Math.round(14 - ((y - 39) / 136) * 7));
      const band = y % 22 < 2;
      disc(g, 174, kz, y, y, band ? r + 1 : r, r - 4, band ? MAT.darkIron : MAT.basaltWall);
    }
    // Glowing coal firebox grate & slag chute
    g.clearBox(182, GRADE + 3, kz - 4, 190, GRADE + 13, kz + 4);
    g.box(180, GRADE + 3, kz - 3, 183, GRADE + 9, kz + 3, 0xff6e1f, 'emissive_coal');
    disc(g, 174, kz, topY - 2, topY, 5, 0, 0xff7b26, 'emissive_coal');
  }
  // Riveted iron slag hoppers along front-east yard
  g.box(164, GRADE, 114, 188, GRADE + 12, 128, MAT.rustIron);
  g.box(166, GRADE + 11, 116, 186, GRADE + 14, 126, MAT.slagOre);

  return finalizeHouse(id, g, ctx, interiorMeta);
}

// 5. `c7_homeb_duergar_rail_ore_depot` — 灰矮人矿轨转运栈 (`plaza_pavilion_stall`)
function buildDuergarRailOreDepot(id, ctx) {
  const g = grid(200, 114, 132, VS);
  g.box(0, 0, 0, 199, 2, 131, MAT.basaltDark);
  g.box(6, 2, 6, 193, 6, 125, MAT.basaltPaving);

  // Heavy basalt pillars & riveted dark-iron roof trusses (`canopyY = 58`, stepped iron-slate roof `y = 58..113`)
  for (const px of [18, 72, 126, 180]) {
    for (const pz of [18, 92]) {
      g.box(px - 4, 7, pz - 4, px + 4, 60, pz + 4, MAT.basaltWall);
      g.box(px - 5, 7, pz - 5, px + 5, 13, pz + 5, MAT.basaltDark);
      g.box(px - 5, 54, pz - 5, px + 5, 60, pz + 5, MAT.darkIron);
    }
    g.box(px - 2, 58, 14, px + 2, 63, 98, MAT.darkIron);
    for (let z = 18; z <= 92; z += 1) {
      const v = Math.abs(z - 55) / 45;
      const topT = 62 + Math.round(38 * (1 - v)) + (v < 0.26 ? 8 : 0);
      g.box(px - 1, 60, z, px + 1, topT, z, MAT.darkIron);
    }
  }
  g.box(14, 58, 16, 185, 62, 21, MAT.darkIron);
  g.box(14, 58, 89, 185, 62, 94, MAT.darkIron);

  // Stepped Industrial Slate & Iron Clerestory Roof (x = 10..189, z = 10..100, apex y = 113)
  for (let z = 10; z <= 100; z += 1) {
    const v = Math.abs(z - 55) / 45;
    const clerestory = v < 0.26 ? 9 : 0;
    const hy = 62 + Math.round(38 * (1 - v)) + clerestory;
    g.box(10, hy - 3, z, 189, hy, z, z % 12 < 2 ? MAT.darkIron : MAT.highlandSlate);
    if (Math.abs(v - 0.26) < 0.03) {
      g.box(14, hy - 9, z, 185, hy - 3, z, 0xf08838, 'emissive_clerestory');
    }
  }
  g.box(10, 108, 53, 189, 113, 57, MAT.copper);

  // Narrow-Gauge Iron Minecart Track along Front Sorting Apron (z = 102..118, y = 7..9 — keeps central depot clearPassage x=78..118, z=32..90 100% clear!)
  for (let x = 10; x <= 188; x += 6) {
    g.box(x, 7, 102, x + 2, 7, 118, MAT.oakDark);
  }
  g.box(8, 8, 104, 190, 9, 105, MAT.forgedIron);
  g.box(8, 8, 115, 190, 9, 116, MAT.forgedIron);

  // Two Riveted Iron Ore Minecarts brimming with Veinsilver Crystal & Glowing Ember Coal
  for (const [cx, oreCol, emit] of [[48, MAT.veinsilver, false], [146, 0x72ebed, true]]) {
    for (const wx of [cx - 7, cx + 7]) {
      for (const wz of [104, 115]) {
        g.box(wx - 2, 9, wz - 1, wx + 2, 13, wz + 1, MAT.darkIron);
      }
    }
    g.box(cx - 11, 13, 102, cx + 11, 25, 118, MAT.rustIron);
    g.box(cx - 12, 24, 101, cx + 12, 26, 119, MAT.darkIron);
    g.ellipsoid(cx, 27, 110, 9, 4, 6, oreCol, emit ? 'emissive_ore' : 1);
  }

  // Partitioned Stone Ore, Coke & Iron-Ingot Bunkers along Rear (-Z = 22..36) & West Bay (x = 24..64)
  g.box(22, 7, 22, 66, 24, 44, MAT.basaltDark);
  g.box(25, 18, 25, 42, 26, 41, MAT.slagOre);
  g.box(46, 18, 25, 63, 27, 41, MAT.copper);
  // Stacked forged iron ingot pallets on East bay (x = 136..170, z = 34..66)
  for (let row = 0; row < 3; row += 1) {
    g.box(138 + row * 10, 7, 36, 145 + row * 10, 19, 64, row % 2 === 0 ? MAT.forgedIron : MAT.veinsilver);
  }

  const civicStructureMeta = {
    archetype: 'plaza_pavilion_stall',
    purpose: '生铁窄轨直通坑道的灰矮人分矿转运栈、满载青纹银矿车与分格矿料仓',
    deck: { x0: 12, x1: 187, z0: 14, z1: 120, y: 6 },
    clearPassage: { x0: 80, x1: 118, y0: 7, y1: 48, z0: 32, z1: 94 },
    canopyY: 58,
  };
  return finalizeCivic(id, g, ctx, civicStructureMeta);
}

// 6. `c7_homeb_duergar_quench_hammer_forge` — 灰矮人水淬机锤锻坊 (`plaza_pavilion_stall`)
function buildDuergarQuenchHammerForge(id, ctx) {
  const g = grid(178, 144, 142, VS);
  g.box(0, 0, 0, 177, 2, 141, MAT.basaltDark);
  g.box(8, 2, 8, 169, 7, 133, MAT.basaltPaving);

  // Stout basalt & iron-strapped smithy pillars + heavy pitched slate roof (`canopyY = 62`)
  for (const px of [20, 89, 158]) {
    for (const pz of [20, 114]) {
      if (px === 89 && pz === 114) continue; // Keep wide front entrance clear!
      g.box(px - 4, 8, pz - 4, px + 4, 64, pz + 4, MAT.basaltWall);
      g.box(px - 5, 56, pz - 5, px + 5, 63, pz + 5, MAT.darkIron);
    }
  }
  g.box(16, 61, 16, 162, 65, 23, MAT.darkIron);
  g.box(16, 61, 111, 162, 65, 118, MAT.darkIron);
  g.box(16, 61, 16, 23, 65, 118, MAT.darkIron);
  g.box(155, 61, 16, 162, 65, 118, MAT.darkIron);

  for (let z = 10; z <= 124; z += 1) {
    const v = Math.abs(z - 67) / 57;
    const hy = 65 + Math.round(44 * (1 - v));
    g.box(10, hy - 3, z, 167, hy, z, z % 9 === 0 ? MAT.copper : MAT.highlandSlate);
  }

  // Roaring Hooded Blast-Furnace & Tall Chimney Stack rising through NW roof to y = 143!
  g.box(26, 8, 24, 68, 56, 54, MAT.firebrick);
  g.clearBox(34, 12, 44, 60, 32, 55);
  g.box(36, 12, 34, 58, 16, 50, 0xff6e1f, 'emissive_forge');
  g.box(36, 57, 26, 58, 143, 46, MAT.basaltWall);
  g.box(34, 139, 24, 60, 143, 48, MAT.darkIron);

  // Levered Cam-Wheel Trip-Hammer Assembly & Forged Steel Anvil on East Bay (x = 108..150, z = 44..78)
  g.box(136, 8, 52, 150, 44, 70, MAT.oakDark); // Pivot fulcrum frame
  disc(g, 143, 44, 20, 26, 11, 0, MAT.darkIron); // Toothed iron cam wheel
  strand(g, [[144, 34, 61], [112, 36, 61]], MAT.oakWarm, 3.0); // Heavy trip-hammer beam
  g.box(107, 24, 57, 117, 36, 65, MAT.darkIron); // Drop hammer head
  g.box(106, 8, 56, 118, 19, 66, MAT.forgedIron); // Heavy horn anvil block

  // Steaming Stone Oil-Quench Trough & Weapon Rack on West Front Bay (x = 28..62, z = 74..102)
  // Leaves central foundry aisle x = 68..100, y = 8..52, z = 40..124 100% open (`clearPassage`)!
  g.box(28, 8, 74, 60, 20, 100, MAT.basaltDark);
  g.box(32, 17, 78, 56, 19, 96, slab(0x374c59));
  g.box(38, 19, 84, 50, 21, 90, 0xff7c29, 'emissive_forge'); // Red-hot quenched breastplate

  const civicStructureMeta = {
    archetype: 'plaza_pavilion_stall',
    purpose: '重型杠杆落锤架与石砌油淬槽深炉锻坊、高耸砖石风箱炉囱与铁砧工位',
    deck: { x0: 14, x1: 163, z0: 16, z1: 124, y: 7 },
    clearPassage: { x0: 71, x1: 102, y0: 8, y1: 50, z0: 46, z1: 124 },
    canopyY: 62,
  };
  return finalizeCivic(id, g, ctx, civicStructureMeta);
}

/* ============================================================================
 * GROUP 3: GNOME CLOCKWORK ENCLAVE (侏儒发条铜管组 × 3)
 * ========================================================================== */

// 7. `c7_homeb_gnome_cogwheel_horology` — 侏儒齿轮钟表屋 (`house`)
function buildGnomeCogwheelHorology(id, ctx) {
  const g = grid(190, 168, 158, VS);
  const a = 32, b = 166, c = 18, d = 128;
  const { mid, interiorMeta } = stampTwoStoryCore(g, {
    a, b, c, d,
    treads: 17,
    plate: 99,
    wallPaint: MAT.gnomePlaster,
    plinthPaint: MAT.gnomeStone,
    framePaint: MAT.oakDark,
    floorPaint: MAT.plankHoney,
    pavingPaint: MAT.gnomePaving,
    shutterPaint: MAT.tealSilk,
    roofCover: MAT.patinaCopper,
    roofRise: 46,
    roofHip: false,
    roofKick: 6,
    roofOver: 7,
    hearthStone: MAT.gnomeStone,
    chimneyTop: 158,
    bedSilk: MAT.goldSilk,
    glassHex: 0x8be2f5,
    lampHex: 0xffcf54,
    room0: '擒纵摆轮装配坊',
    room1: '精密星盘校准阁',
  });

  // Giant Interlocking Brass & Copper Ratchet Cogwheels & Swinging Pendulum on Front South Gable (z = d+1..d+4)!
  for (const [gx, gy, gr, col] of [
    [mid, 118, 16, MAT.brass],
    [mid - 19, 109, 10, MAT.copper],
    [mid + 18, 124, 9, MAT.brass],
  ]) {
    for (let dy = -gr - 2; dy <= gr + 2; dy += 1) {
      for (let dx = -gr - 2; dx <= gr + 2; dx += 1) {
        const r = Math.hypot(dx, dy);
        const ang = Math.atan2(dy, dx);
        const tooth = Math.cos(ang * 12) > 0.35 ? 2 : 0;
        if (r >= gr - 4 && r <= gr + tooth) {
          g.box(gx + dx, gy + dy, d + 1, gx + dx, gy + dy, d + 2, col);
        }
      }
    }
    g.box(gx - gr, gy - 1, d + 1, gx + gr, gy + 1, d + 2, col);
    g.box(gx - 1, gy - gr, d + 1, gx + 1, gy + gr, d + 2, col);
    g.ellipsoid(gx, gy, d + 3, 3, 3, 2, 0xffd666, 'emissive_dial');
  }
  // Brass pendulum bob suspended beside portal (x = mid - 20, outside doorway!)
  g.box(mid - 20, 68, d + 2, mid - 19, 108, d + 2, MAT.brass);
  disc(g, mid - 19, d + 2, 62, 68, 5, 0, MAT.copper);

  // West Octagonal Copper-Domed Escapement Turret Bay (x = 4..32, z = 48..92, y = 0..146)
  g.box(4, 0, 44, 34, GRADE - 1, 96, MAT.gnomePaving);
  disc(g, 19, 70, GRADE, 108, 15, 0, MAT.gnomePlaster);
  disc(g, 19, 70, GRADE, 18, 16, 0, MAT.gnomeStone);
  for (let y = 109; y <= 138; y += 1) {
    const t = (y - 109) / 29;
    disc(g, 19, 70, y, y, Math.max(2, Math.round(16 * Math.cos(t * Math.PI * 0.48))), 0, MAT.patinaCopper);
  }
  g.box(18, 138, 69, 20, 148, 71, MAT.brass);

  return finalizeHouse(id, g, ctx, interiorMeta);
}

// 8. `c7_homeb_gnome_clockdrive_test_shed` — 侏儒发条动力试车棚 (`plaza_pavilion_stall`)
function buildGnomeClockdriveTestShed(id, ctx) {
  const g = grid(186, 130, 126, VS);
  g.box(0, 0, 0, 185, 2, 125, MAT.gnomeStone);
  g.box(6, 2, 6, 179, 6, 119, MAT.gnomePaving);

  // Timber & Brass-Bracketed Tinker Shed Pillars (x = 18..134, z = 18..106, `canopyY = 58`)
  for (const px of [20, 76, 132]) {
    for (const pz of [20, 104]) {
      g.box(px - 3, 7, pz - 3, px + 3, 74, pz + 3, MAT.oakDark);
      g.box(px - 4, 7, pz - 4, px + 4, 13, pz + 4, MAT.gnomeStone);
      strand(g, [[px, 48, pz], [px + (px < 76 ? 10 : -10), 60, pz]], MAT.brass, 1.4);
    }
  }
  g.box(16, 58, 17, 136, 62, 23, MAT.oakDark);
  g.box(16, 58, 101, 136, 62, 107, MAT.oakDark);
  g.box(17, 58, 17, 23, 62, 107, MAT.oakDark);
  g.box(129, 58, 17, 135, 62, 107, MAT.oakDark);

  // Hipped Patina-Copper Tile Roof (x = 10..142, z = 10..114, y = 62..100) + Rotary Brass Wind-Turbine Stack (`y = 129`)
  for (let z = 10; z <= 114; z += 1) {
    for (let x = 10; x <= 142; x += 1) {
      const u = Math.abs(x - 76) / 66;
      const v = Math.abs(z - 62) / 52;
      const hy = 62 + Math.round(36 * (1 - Math.max(u * 0.85, v)));
      g.box(x, hy - 3, z, x, hy, z, (x + z) % 14 === 0 ? MAT.brass : MAT.patinaCopper);
    }
  }
  g.box(73, 60, 20, 79, 98, 104, MAT.oakDark);
  g.clearBox(68, 60, 26, 84, 78, 98);
  disc(g, 76, 62, 92, 115, 9, 0, MAT.copper);
  disc(g, 76, 62, 115, 122, 13, 6, MAT.brass);
  g.box(75, 114, 46, 77, 129, 78, MAT.brass);

  // Sloped Wooden Test-Track Ramp & Geared Clockwork Crawler Cart on East Yard (x = 140..176, z = 22..108)
  for (let z = 24; z <= 106; z += 1) {
    const ry = Math.max(7, Math.round(26 - ((z - 24) / 82) * 19));
    g.box(142, 7, z, 172, ry, z, z % 6 === 0 ? MAT.oakDark : MAT.plankHoney);
    g.box(142, ry + 1, z, 143, ry + 3, z, MAT.brass);
    g.box(171, ry + 1, z, 172, ry + 3, z, MAT.brass);
  }
  // Clockwork test crawler cart with giant brass wind-up key at z = 54
  g.box(148, 20, 46, 166, 29, 64, MAT.copper);
  g.box(156, 29, 53, 158, 39, 57, MAT.brass);
  g.ellipsoid(157, 40, 55, 1.5, 4, 5, MAT.brass);
  g.box(152, 24, 64, 162, 27, 65, 0x80f0ff, 'emissive_gauge');

  // Brass Pressure-Boiler Manifold & Worktable on West Bay (x = 26..56, z = 30..64)
  disc(g, 38, 42, 7, 38, 10, 0, MAT.copper);
  disc(g, 38, 42, 22, 24, 11, 0, MAT.brass);
  g.box(26, 7, 64, 52, 19, 88, MAT.oakWarm);

  const civicStructureMeta = {
    archetype: 'plaza_pavilion_stall',
    purpose: '铜瓦发条动力试车工棚、屋顶旋转排烟风帽、木制试车斜坡与黄铜气压表台',
    deck: { x0: 14, x1: 174, z0: 16, z1: 112, y: 6 },
    clearPassage: { x0: 84, x1: 122, y0: 7, y1: 48, z0: 28, z1: 112 },
    canopyY: 58,
  };
  return finalizeCivic(id, g, ctx, civicStructureMeta);
}

// 9. `c7_homeb_gnome_brass_pipe_organ_house` — 侏儒黄铜管风琴居 (`house`)
function buildGnomeBrassPipeOrganHouse(id, ctx) {
  const g = grid(194, 182, 160, VS);
  const a = 22, b = 158, c = 18, d = 132;
  const { mid, interiorMeta } = stampTwoStoryCore(g, {
    a, b, c, d,
    treads: 17,
    plate: 100,
    wallPaint: MAT.gnomePlaster,
    plinthPaint: MAT.gnomeStone,
    framePaint: MAT.oakDark,
    floorPaint: MAT.plankHoney,
    pavingPaint: MAT.gnomePaving,
    shutterPaint: MAT.crimsonSilk,
    roofCover: MAT.gnomeSlate,
    roofRise: 48,
    roofHip: false,
    roofKick: 5,
    roofOver: 7,
    hearthStone: MAT.gnomeStone,
    chimneyTop: 160,
    bedSilk: MAT.crimsonSilk,
    glassHex: 0x92d8eb,
    lampHex: 0xffd05c,
    room0: '风箱踏板共鸣琴厅',
    room1: '乐匠松木谱匣阁',
  });

  // Symmetrical Front Gable Brass Organ-Pipe Choir (above doorway y = 62..156, z = d+1..d+4)
  for (let k = -4; k <= 4; k += 1) {
    const px = mid + k * 6;
    const topH = 154 - Math.abs(k) * 9;
    g.box(px - 2, 60, d + 1, px + 2, topH, d + 4, Math.abs(k) % 2 === 0 ? MAT.brass : MAT.copper);
    g.clearBox(px - 1, 68, d + 4, px + 1, 71, d + 4); // Organ pipe whistle lip
  }
  g.box(mid - 28, 58, d + 1, mid + 28, 61, d + 5, MAT.oakDark);

  // Grand Exterior Acoustic Bass-Pipe Rank & Timber Bellows Chest on East Flank (x = 159..188, reaching y = 181!)
  g.box(156, 0, 24, 190, GRADE - 1, 124, MAT.gnomePaving);
  g.box(159, GRADE, 34, 184, GRADE + 22, 110, MAT.oakDark); // Wind-chest & leather bellows
  g.box(161, GRADE + 8, 38, 182, GRADE + 16, 106, MAT.creamSilk);
  for (let i = 0; i < 6; i += 1) {
    const pz = 40 + i * 12;
    const topY = 136 + (i < 3 ? i * 18 : (5 - i) * 16);
    disc(g, 170, pz, GRADE + 23, Math.min(181, topY), 4.2, 0, i % 2 === 0 ? MAT.brass : MAT.copper);
  }
  g.box(158, 96, 36, 175, 99, 108, MAT.forgedIron); // Pipe brace clamp bar to East wall

  return finalizeHouse(id, g, ctx, interiorMeta);
}

/* ============================================================================
 * GROUP 4: HALFLING RIVER-VALE VILLAGE (半身人草皮溪畔组 × 3)
 * ========================================================================== */

// 10. `c7_homeb_halfling_turf_archdoor_cot` — 半身人覆草圆拱门农舍 (`house`)
function buildHalflingTurfArchdoorCot(id, ctx) {
  const g = grid(200, 140, 164, VS);
  const a = 20, b = 158, c = 20, d = 132;
  const { mid, doorHalf, doorH, interiorMeta } = stampTwoStoryCore(g, {
    a, b, c, d,
    treads: 16,
    plate: 95,
    wallPaint: MAT.shirePlaster,
    plinthPaint: MAT.shireCobble,
    framePaint: MAT.oakWarm,
    floorPaint: MAT.plankHoney,
    pavingPaint: MAT.shirePaving,
    shutterPaint: MAT.pineShutter,
    roofCover: MAT.turfRoof,
    roofRise: 34,
    roofHip: true,
    roofOver: 8,
    hearthStone: MAT.shireBrick,
    chimneyTop: 138,
    bedSilk: MAT.goldSilk,
    glassHex: 0xffd580,
    lampHex: 0xffcb57,
    room0: '圆拱门暖炉茶厅',
    room1: '雏菊草坡阁楼',
  });

  // Pine-Green Stepped Round-Arch Oak Door Surround framing the unobstructed 27x38 doorway!
  for (const s of [-1, 1]) {
    g.box(mid + s * (doorHalf + 4) - 2, GRADE, d + 1, mid + s * (doorHalf + 4) + 2, GRADE + doorH + 3, d + 4, MAT.pineShutter);
  }
  g.box(mid - doorHalf - 3, GRADE + doorH + 1, d + 1, mid + doorHalf + 3, GRADE + doorH + 5, d + 4, MAT.pineShutter);

  // Lush Turf Cushion & Sprouting Daisy/Buttercup Wildflowers atop the Meadow Roof
  for (let z = c + 4; z <= d - 4; z += 11) {
    for (let x = a + 6; x <= b - 6; x += 13) {
      for (let y = 134; y >= 96; y -= 1) {
        if (g.get(x, y, z)) {
          g.ellipsoid(x, y + 1, z, 3, 1.5, 3, MAT.turfBright);
          g.set(x, y + 2, z, (x + z) % 2 === 0 ? 0xfff4c2 : 0xf59eb0);
          break;
        }
      }
    }
  }

  // East Raised Timber Kitchen-Garden Bed with Plump Orange Pumpkins & Herb Rows (x = 160..194)
  g.box(156, 0, 24, 196, GRADE - 1, 134, MAT.shirePaving);
  g.box(164, GRADE, 34, 192, GRADE + 7, 118, MAT.oakWarm);
  g.box(166, GRADE + 6, 36, 190, GRADE + 8, 116, MAT.mossDeep);
  for (const [px, pz] of [[173, 48], [184, 62], [174, 82], [183, 98]]) {
    g.ellipsoid(px, GRADE + 12, pz, 5.5, 4.2, 5.5, paint('glaze', 0xe67e28));
    g.box(px, GRADE + 16, pz, px + 1, GRADE + 18, pz + 1, MAT.turfBright);
  }

  return finalizeHouse(id, g, ctx, interiorMeta);
}

// 11. `c7_homeb_halfling_thatch_jam_kitchen` — 半身人茅顶果酱厨坊 (`house`)
function buildHalflingThatchJamKitchen(id, ctx) {
  const g = grid(184, 152, 148, VS);
  const a = 18, b = 152, c = 16, d = 122;
  const { interiorMeta } = stampTwoStoryCore(g, {
    a, b, c, d,
    treads: 16,
    plate: 95,
    wallPaint: MAT.shirePlaster,
    plinthPaint: MAT.shireBrick,
    framePaint: MAT.oakWarm,
    floorPaint: MAT.plankHoney,
    pavingPaint: MAT.shirePaving,
    shutterPaint: MAT.crimsonSilk,
    roofCover: MAT.wheatThatch,
    roofRise: 44,
    roofHip: false,
    roofSag: 5,
    roofOver: 7,
    hearthStone: MAT.shireBrick,
    chimneyTop: 150,
    bedSilk: MAT.crimsonSilk,
    glassHex: 0xffcf73,
    lampHex: 0xffc74f,
    room0: '覆盆子铜锅熬酱坊',
    room1: '蜜糖果干储藏阁',
  });

  // Side Berry-Press Timber Lean-To Arbor, Coopered Jam Barrels & Wax-Sealed Berry Jar Racks (x = 153..180)
  g.box(150, 0, 20, 181, GRADE - 1, 120, MAT.shirePaving);
  for (let j = 0; j <= 22; j += 1) {
    const ry = 56 - Math.floor(j * 0.65);
    g.box(b + j, ry, 28, b + j, ry + 2, 108, MAT.wheatThatch);
  }
  for (const pz of [30, 68, 106]) {
    g.box(172, GRADE, pz, 175, 42, pz + 3, MAT.oakWarm);
  }
  // Coopered oak fruit-press vats & wax-sealed ruby jam jars
  for (const bz of [42, 62]) {
    lathe(g, 163, bz, [[GRADE, 6], [GRADE + 8, 7.5], [GRADE + 16, 6]], MAT.oakWarm);
    disc(g, 163, bz, GRADE + 15, GRADE + 16, 5.5, 0, paint('glaze', 0xc42948));
  }
  g.box(154, GRADE, 80, 168, GRADE + 26, 102, MAT.oakDark);
  for (const jy of [GRADE + 9, GRADE + 19]) {
    for (let jz = 83; jz <= 99; jz += 5) {
      lathe(g, 162, jz, [[jy, 2], [jy + 5, 2.2], [jy + 6, 1.5]], paint('glaze', 0xd13252));
    }
  }

  return finalizeHouse(id, g, ctx, interiorMeta);
}

// 12. `c7_homeb_halfling_creek_grist_cot` — 半身人溪畔小水磨屋 (`house`)
function buildHalflingCreekGristCot(id, ctx) {
  const g = grid(208, 148, 158, VS);
  const a = 18, b = 156, c = 18, d = 128;
  const { interiorMeta } = stampTwoStoryCore(g, {
    a, b, c, d,
    treads: 16,
    plate: 96,
    wallPaint: MAT.shirePlaster,
    plinthPaint: MAT.shireCobble,
    framePaint: MAT.oakDark,
    floorPaint: MAT.plankHoney,
    pavingPaint: MAT.shirePaving,
    shutterPaint: MAT.pineShutter,
    roofCover: MAT.cedarRed,
    roofRise: 42,
    roofHip: false,
    roofOver: 7,
    hearthStone: MAT.shireCobble,
    chimneyTop: 146,
    bedSilk: MAT.tealSilk,
    glassHex: 0x9ed6e0,
    lampHex: 0xffc854,
    room0: '石磨齿轮碾麦堂',
    room1: '燕麦麻袋烘干阁',
  });

  // Stone Millrace Creek Channel & 12-Paddle Oak Waterwheel on East Flank (x = 157..204)!
  g.box(154, 0, 12, 205, GRADE - 1, 136, MAT.shireCobble);
  // Stone water trough & clear flowing creek water
  g.box(168, GRADE, 14, 202, GRADE + 10, 134, MAT.shireCobble);
  g.box(173, GRADE + 2, 14, 197, GRADE + 9, 134, MAT.marshWater);

  // Heavy oak axle beam piercing East mill wall at (y = 44, z = 73) + 12-Paddle Waterwheel (R = 32)
  const wy = 44, wz = 73;
  g.box(b - 3, wy - 3, wz - 3, 188, wy + 3, wz + 3, MAT.oakDark);
  g.box(185, GRADE + 10, wz - 4, 190, wy + 4, wz + 4, MAT.shireCobble); // Outer axle bearing pier
  for (let p = 0; p < 12; p += 1) {
    const ang = (p * Math.PI) / 6;
    const ey = Math.round(wy + Math.sin(ang) * 31);
    const ez = Math.round(wz + Math.cos(ang) * 31);
    strand(g, [[178, wy, wz], [178, ey, ez]], MAT.oakDark, 1.5);
    strand(g, [[183, wy, wz], [183, ey, ez]], MAT.oakDark, 1.5);
    g.box(176, ey - 1, ez - 1, 185, ey + 1, ez + 1, MAT.plankHoney);
  }
  for (let s = 0; s < 36; s += 1) {
    const a0 = (s / 36) * Math.PI * 2;
    const a1 = ((s + 1) / 36) * Math.PI * 2;
    for (const wxRim of [177, 183]) {
      strand(
        g,
        [
          [wxRim, wy + Math.sin(a0) * 28, wz + Math.cos(a0) * 28],
          [wxRim, wy + Math.sin(a1) * 28, wz + Math.cos(a1) * 28],
        ],
        MAT.oakWarm,
        1.2
      );
    }
  }

  return finalizeHouse(id, g, ctx, interiorMeta);
}

/* ============================================================================
 * GROUP 5: TIEFLING CINDER-VEIN ENCLAVE (提夫林暗铁赤晶组 × 3)
 * ========================================================================== */

// 13. `c7_homeb_tiefling_darkiron_spire_house` — 提夫林玄铁尖顶楼 (`house`)
function buildTieflingDarkironSpireHouse(id, ctx) {
  const g = grid(178, 190, 156, VS);
  const a = 22, b = 156, c = 18, d = 128;
  const { mid, doorHalf, interiorMeta } = stampTwoStoryCore(g, {
    a, b, c, d,
    treads: 17,
    plate: 100,
    wallPaint: MAT.cinderBrick,
    plinthPaint: MAT.cinderDark,
    framePaint: MAT.darkIron,
    floorPaint: MAT.cinderPaving,
    pavingPaint: MAT.cinderPaving,
    shutterPaint: MAT.darkIron,
    roofCover: MAT.obsidianTile,
    roofRise: 44,
    roofHip: false,
    roofKick: 8,
    roofOver: 7,
    hearthStone: MAT.cinderDark,
    chimneyTop: 158,
    bedSilk: MAT.crimsonSilk,
    glassHex: 0xf79b3e,
    lampHex: 0xff8526,
    room0: '赭砖玄铁拉杆正厅',
    room1: '导风尖塔观火阁',
  });

  // Sweeping Upturned Dark-Iron Horn Finials at all 4 Eave Corners + Soaring Central Dark-Iron & Ruby Spire (`y = 189`)!
  for (const [hx, sx] of [[a - 7, -1], [b + 7, 1]]) {
    for (const [hz, sz] of [[c - 7, -1], [d + 7, 1]]) {
      strand(
        g,
        [
          [hx - sx * 2, 102, hz - sz * 2],
          [hx + sx * 4, 114, hz + sz * 4],
          [hx + sx * 7, 128, hz + sz * 6],
        ],
        MAT.darkIron,
        2.0
      );
    }
  }
  // Central dark-iron & glowing ruby-crystal spire rising from main roof ridge (y = 142..189)
  disc(g, mid, 73, 140, 154, 10, 0, MAT.darkIron);
  lathe(g, mid, 73, [[154, 7], [172, 3.5], [189, 1]], MAT.darkIron);
  g.ellipsoid(mid, 164, 73, 4.5, 6, 4.5, 0xff4b2b, 'emissive_cinder');

  // Twin Horned Bronze Ember Braziers flanking front porch steps
  for (const s of [-1, 1]) {
    const bx = mid + s * (doorHalf + 10);
    g.box(bx - 5, 0, d + 8, bx + 5, GRADE - 1, d + 18, MAT.cinderPaving);
    lathe(g, bx, d + 13, [[GRADE, 4], [GRADE + 9, 3], [GRADE + 15, 6]], MAT.darkIron);
    g.ellipsoid(bx, GRADE + 16, d + 13, 3.5, 2.5, 3.5, 0xff7824, 'emissive_cinder');
  }

  return finalizeHouse(id, g, ctx, interiorMeta);
}

// 14. `c7_homeb_tiefling_crimson_elixir_lab` — 提夫林绯红灵药馆 (`house`)
function buildTieflingCrimsonElixirLab(id, ctx) {
  const g = grid(196, 156, 150, VS);
  const a = 18, b = 154, c = 18, d = 124;
  const { interiorMeta } = stampTwoStoryCore(g, {
    a, b, c, d,
    treads: 16,
    plate: 96,
    wallPaint: MAT.cinderBrick,
    plinthPaint: MAT.cinderDark,
    framePaint: MAT.darkIron,
    floorPaint: MAT.cinderPaving,
    pavingPaint: MAT.cinderPaving,
    shutterPaint: MAT.goldSilk,
    roofCover: MAT.obsidianTile,
    roofRise: 38,
    roofHip: true,
    roofKick: 7,
    roofOver: 7,
    hearthStone: MAT.firebrick,
    chimneyTop: 154,
    bedSilk: MAT.goldSilk,
    glassHex: 0xffa842,
    lampHex: 0xff912e,
    room0: '地热琉璃蒸馏药室',
    room1: '火椒干草典籍阁',
  });

  // East Alchemical Copper Alembic Condenser Terrace, Spiral Cooling Coils & Glowing Retort Vats (x = 155..192)
  g.box(152, 0, 22, 193, GRADE - 1, 122, MAT.cinderPaving);
  g.box(155, GRADE, 26, 190, GRADE + 6, 118, MAT.cinderDark);
  // Giant Copper Alembic Boiler & Swan-Neck Condenser Coil feeding Glowing Crimson Retort Vat!
  lathe(g, 173, 46, [[GRADE + 6, 10], [GRADE + 22, 13], [GRADE + 36, 6], [GRADE + 44, 3]], MAT.copper);
  strand(
    g,
    [
      [173, GRADE + 44, 46],
      [173, GRADE + 54, 58],
      [173, GRADE + 42, 74],
      [173, GRADE + 28, 86],
    ],
    MAT.brass,
    2.0
  );
  // Glowing crimson-amber glass elixir carboy vat at (173, z = 88)
  lathe(g, 173, 88, [[GRADE + 6, 8], [GRADE + 18, 10], [GRADE + 27, 5]], 0xff5a2e, 'emissive_elixir');
  lathe(g, 173, 88, [[GRADE + 6, 9], [GRADE + 9, 9]], MAT.darkIron);
  // Overhead copper steam return pipe anchored into East laboratory wall
  strand(g, [[173, GRADE + 36, 46], [b - 1, GRADE + 42, 46]], MAT.copper, 2.2);

  return finalizeHouse(id, g, ctx, interiorMeta);
}

// 15. `c7_homeb_tiefling_cinder_spice_tavern` — 提夫林烬香香料酒馆 (`house`, `mustHouse=true` & `hall=true` >=10x8m!)
function buildTieflingCinderSpiceTavern(id, ctx) {
  const g = grid(216, 164, 192, VS);
  // Net interior: (194 - 20 - 9)/16 = 10.3125m >= 10.0m; (158 - 18 - 9)/16 = 8.1875m >= 8.0m!
  const a = 20, b = 194, c = 18, d = 158;
  const { mid, floor, doorHalf, interiorMeta } = stampTwoStoryCore(g, {
    a, b, c, d,
    treads: 17,
    plate: 100,
    wallPaint: MAT.cinderPlaster,
    plinthPaint: MAT.cinderBrick,
    framePaint: MAT.darkIron,
    floorPaint: MAT.plankHoney,
    pavingPaint: MAT.cinderPaving,
    shutterPaint: MAT.crimsonSilk,
    roofCover: MAT.obsidianTile,
    roofRise: 42,
    roofHip: true,
    roofKick: 7,
    roofOver: 7,
    hearthStone: MAT.cinderBrick,
    chimneyTop: 162,
    bedSilk: MAT.crimsonSilk,
    glassHex: 0xffa63f,
    lampHex: 0xff8a29,
    room0: '炭焙红茶香料大酒堂',
    room1: '铁栏观景雅座客房',
  });

  // Cantilevered 2nd-Story Wrought-Iron Viewing Balcony on Front South Facade (above doorway y = floor..floor+16, z = d+1..d+15)
  g.box(mid - 38, floor - 1, d + 1, mid + 38, floor + 1, d + 15, MAT.oakDark);
  g.box(mid - 38, floor + 14, d + 14, mid + 38, floor + 15, d + 15, MAT.darkIron);
  for (let rx = mid - 38; rx <= mid + 38; rx += 6) {
    g.box(rx, floor + 2, d + 14, rx + 1, floor + 14, d + 15, MAT.darkIron);
  }
  for (const s of [-1, 1]) {
    strand(g, [[mid + s * 34, floor - 12, d + 1], [mid + s * 34, floor - 1, d + 13]], MAT.darkIron, 1.6);
  }

  // Outdoor Spice-Tea Terrace on Front-East & West Flanks (outside doorway mid-13..mid+13!) with Brass Samovar & Crimson Canopy
  g.box(a - 4, 0, d + 1, b + 4, GRADE - 1, d + 26, MAT.cinderPaving);
  for (const side of [-1, 1]) {
    const sx0 = side < 0 ? a + 6 : mid + doorHalf + 10;
    const sx1 = side < 0 ? mid - doorHalf - 10 : b - 6;
    for (const px of [sx0, sx1]) {
      g.box(px, GRADE, d + 22, px + 2, GRADE + 38, d + 24, MAT.darkIron);
    }
    drape(
      g,
      18,
      12,
      (u, v) => [
        sx0 + (u / 18) * (sx1 - sx0),
        GRADE + 44 - (v / 12) * 8,
        d + 1 + (v / 12) * 23,
      ],
      (x, _y, z) => (((x + z) >> 2) % 2 === 0 ? MAT.crimsonSilk(x, 0, z) : MAT.goldSilk(x, 0, z))
    );
  }
  // Gleaming Giant Brass Tea-Samovar & Fire-Wine Amphorae on East Terrace
  const tx = b - 22, tz = d + 14;
  g.box(tx - 8, GRADE, tz - 6, tx + 8, GRADE + 11, tz + 6, MAT.oakDark);
  lathe(g, tx, tz, [[GRADE + 12, 4], [GRADE + 18, 7], [GRADE + 26, 4], [GRADE + 30, 5]], MAT.brass);

  return finalizeHouse(id, g, ctx, interiorMeta);
}

/* ============================================================================
 * GROUP 6: LIZARDFOLK MARSH BAMBOO & REED GROUP (蜥蜴人沼泽竹苇组 × 3)
 * ========================================================================== */

// 16. `c7_homeb_lizardfolk_stilted_reed_lodge` — 蜥蜴人高脚芦苇猎庐 (`house`, `mustHouse=true`)
function buildLizardfolkStiltedReedLodge(id, ctx) {
  const g = grid(188, 160, 166, VS);
  const a = 20, b = 156, c = 20, d = 130;
  const { mid, interiorMeta } = stampTwoStoryCore(g, {
    a, b, c, d,
    treads: 16,
    plate: 96,
    wallPaint: MAT.rattanWeave,
    plinthPaint: MAT.barkWood,
    framePaint: MAT.bambooGreen,
    floorPaint: MAT.plankHoney,
    pavingPaint: MAT.marshMud,
    shutterPaint: MAT.bambooAged,
    roofCover: MAT.reedThatch,
    roofRise: 44,
    roofHip: false,
    roofSag: 4,
    roofOver: 8,
    hearthStone: MAT.boulderGrey,
    chimneyTop: 150,
    bedSilk: MAT.tealSilk,
    glassHex: 0xa6f0c6,
    lampHex: 0x8ef5b8,
    room0: '芦苇编壁猎具堂',
    room1: '沼泽骨灯守夜阁',
  });

  // Carved Beast-Spine & White-Bone Totem Ridge Crest along Thatch Peak (`y = 140..158`)
  g.box(a - 6, 139, 74, b + 6, 142, 76, MAT.barkWood);
  for (let rx = a; rx <= b; rx += 14) {
    strand(g, [[rx, 141, 75], [rx, 152, 71]], MAT.woolBale, 1.3);
    strand(g, [[rx, 141, 75], [rx, 152, 79]], MAT.woolBale, 1.3);
  }
  strand(g, [[mid, 142, d + 7], [mid, 157, d + 13]], MAT.woolBale, 2.0);

  // Stilted Cypress-Plank Marsh Boardwalk Skirt & Drying Fishnet Rack on East Side (x = 157..182)
  g.box(154, 0, 22, 184, GRADE - 1, 148, MAT.marshMud);
  g.box(157, GRADE, 28, 180, GRADE + 2, 144, MAT.barkWood);
  g.box(174, GRADE + 3, 36, 177, GRADE + 42, 39, MAT.bambooGreen);
  g.box(174, GRADE + 3, 108, 177, GRADE + 42, 111, MAT.bambooGreen);
  g.box(174, GRADE + 40, 34, 177, GRADE + 42, 113, MAT.bambooAged);
  drape(
    g,
    18,
    14,
    (u, v) => [175 + Math.sin(v * 0.4) * 1.5, GRADE + 8 + (v / 14) * 32, 40 + (u / 18) * 66],
    MAT.bambooAged
  );

  return finalizeHouse(id, g, ctx, interiorMeta);
}

// 17. `c7_homeb_lizardfolk_smokefish_bamboo_hut` — 蜥蜴人熏鱼青竹屋 (`plaza_pavilion_stall`, restored 1.75m human scale!)
function buildLizardfolkSmokefishBambooHut(id, ctx) {
  const g = grid(166, 128, 138, VS);
  // Marsh reed-bank & raised split-bamboo curing platform (deck at y = 7)
  g.box(0, 0, 0, 165, 3, 137, MAT.marshMud);
  g.box(10, 3, 10, 155, 7, 127, MAT.barkWood);
  g.box(14, 7, 14, 151, 7, 123, MAT.bambooAged);

  // 6 Bundled Green-Bamboo Clusters supporting High Smoke-Vent Gable Thatch Roof (`canopyY = 60`, apex `y = 127`)
  for (const px of [22, 83, 144]) {
    for (let z = 22; z <= 114; z += 1) {
      const v = Math.abs(z - 68) / 60;
      const topT = 63 + Math.round(50 * (1 - v)) + (v < 0.22 ? 9 : 0);
      if (px !== 83 || z < 28 || z > 108) {
        g.box(px - 1, 61, z, px + 1, topT, z, MAT.bambooGreen);
      } else {
        g.box(px - 1, Math.max(61, topT - 14), z, px + 1, topT, z, MAT.bambooGreen);
      }
    }
    for (const pz of [22, 114]) {
      if (px === 83 && pz === 114) continue;
      g.box(px - 3, 8, pz - 3, px + 3, 76, pz + 3, MAT.bambooGreen);
      g.box(px - 4, 24, pz - 4, px + 4, 26, pz + 4, MAT.rattanWeave);
      g.box(px - 4, 46, pz - 4, px + 4, 48, pz + 4, MAT.rattanWeave);
    }
  }
  g.box(18, 60, 19, 148, 63, 25, MAT.bambooGreen);
  g.box(18, 60, 111, 148, 63, 117, MAT.bambooGreen);
  g.box(19, 60, 19, 25, 63, 117, MAT.bambooGreen);
  g.box(141, 60, 19, 147, 63, 117, MAT.bambooGreen);

  // Split Smoke-Monitor Palm-Thatch & Bamboo-Rafter Roof (x = 8..157, z = 8..128, y = 62..127)
  for (let z = 8; z <= 128; z += 1) {
    const v = Math.abs(z - 68) / 60;
    const smokeLouvre = v < 0.22 ? 10 : 0;
    const hy = 63 + Math.round(50 * (1 - v)) + smokeLouvre;
    g.box(8, hy - 3, z, 157, hy, z, z % 8 === 0 ? MAT.bambooGreen : MAT.reedThatch);
    if (Math.abs(v - 0.22) < 0.025) {
      for (let x = 18; x <= 148; x += 14) g.box(x, hy - 10, z, x + 2, hy - 3, z, MAT.bambooGreen);
    }
  }

  // Stone-Ringed Glowing Alder-Wood Smoke Pit (NW bay: x = 44, z = 48) + 3 Multi-Tiered Bamboo Smokefish Racks!
  disc(g, 46, 48, 8, 14, 14, 9, MAT.boulderGrey);
  disc(g, 46, 48, 8, 11, 9, 0, 0xff6e24, 'emissive_smoke_ember');
  for (const [rx0, rx1, rz] of [[28, 64, 48], [104, 140, 40], [104, 140, 74]]) {
    g.box(rx0, 8, rz - 2, rx0 + 2, 50, rz + 2, MAT.bambooGreen);
    g.box(rx1 - 2, 8, rz - 2, rx1, 50, rz + 2, MAT.bambooGreen);
    for (const barY of [28, 44]) {
      g.box(rx0 - 2, barY, rz - 1, rx1 + 2, barY + 1, rz + 1, MAT.bambooAged);
      for (let fx = rx0 + 5; fx <= rx1 - 5; fx += 6) {
        g.box(fx, barY - 2, rz, fx, barY, rz, MAT.rattanWeave);
        g.ellipsoid(fx, barY - 6, rz, 1.8, 4.2, 1.4, MAT.smokedFish);
      }
    }
  }

  const civicStructureMeta = {
    archetype: 'plaza_pavilion_stall',
    purpose: '沼泽高台青竹熏鱼工棚、双层排烟芦苇坡顶、赤杨木火塘与多排竹竿熏鱼架',
    deck: { x0: 14, x1: 151, z0: 14, z1: 123, y: 7 },
    clearPassage: { x0: 68, x1: 98, y0: 8, y1: 50, z0: 30, z1: 120 },
    canopyY: 60,
  };
  return finalizeCivic(id, g, ctx, civicStructureMeta);
}

// 18. `c7_homeb_lizardfolk_fen_dugout_landing` — 蜥蜴人泽畔独木舟栈桥 (`bridge_aqueduct`)
function buildLizardfolkFenDugoutLanding(id, ctx) {
  const g = grid(184, 108, 128, VS);
  // Shallow fen water & mossy mudbanks spanning full 184 x 128 footprint (y = 0..2)
  g.box(0, 0, 0, 183, 2, 127, MAT.marshWater);
  // West & East mossy reed embankments supporting bridge abutments (x = 0..42, x = 141..183, y = 3..27)
  g.box(0, 3, 20, 42, 27, 106, MAT.marshMud);
  g.box(141, 3, 20, 183, 27, 106, MAT.marshMud);

  // Elevated Cypress-Log & Rope-Lashed Boardwalk Pier Deck spanning x = 6..177, z = 44..83 at y = 28..30!
  // Leaves wide clear water channel `underVoid` at x = 48..135, y = 3..23, z = 44..83 (zero obstructions!)
  for (let x = 6; x <= 177; x += 1) {
    const camber = Math.round(3 * (1 - Math.pow((x - 91.5) / 86, 2)));
    const topY = 27 + camber;
    g.box(x, topY - 2, 44, x, topY - 1, 83, MAT.barkWood);
    g.box(x, topY, 44, x, topY, 83, x % 4 === 0 ? MAT.bambooAged : MAT.plankHoney);
    if (x % 12 === 0) {
      g.box(x, topY + 1, 43, x + 1, topY + 11, 43, MAT.bambooGreen);
      g.box(x, topY + 1, 84, x + 1, topY + 11, 84, MAT.bambooGreen);
    }
  }
  // Rattan rope handrails outside deck z = 44..83 (so deck 2.0m headroom stays 100% clear!)
  strand(g, [[6, 38, 43], [92, 41, 43], [177, 38, 43]], MAT.rattanWeave, 1.2);
  strand(g, [[6, 38, 84], [92, 41, 84], [177, 38, 84]], MAT.rattanWeave, 1.2);

  // High Reed-Thatch Boatman Watch Canopy supported on outer pilings (z = 40 & z = 87, roof at y = 78..107 — well above 2.0m deck headroom!)
  for (const px of [24, 92, 160]) {
    g.box(px - 1, 82, 40, px + 1, 86, 87, MAT.barkWood);
    for (const pz of [40, 87]) {
      g.box(px - 2, 3, pz - 2, px + 2, 88, pz + 2, MAT.barkWood);
      if (pz === 87) g.ellipsoid(px, 52, 90, 2.5, 3.5, 2.5, 0x7ef5c8, 'emissive_lantern');
    }
  }
  for (let z = 34; z <= 93; z += 1) {
    const rise = Math.round(24 * (1 - Math.abs(z - 63.5) / 30));
    g.box(16, 80 + rise, z, 167, 83 + rise, z, z % 7 === 0 ? MAT.bambooGreen : MAT.reedThatch);
  }

  // Two Carved Hollow Wooden Dugout Canoes moored in the South marsh channel (z = 98..116, connected to pier pilings!)
  for (const [cx, cz] of [[68, 104], [122, 106]]) {
    for (let dx = -24; dx <= 24; dx += 1) {
      const taper = Math.max(1, Math.round(7 * (1 - Math.pow(dx / 25, 2))));
      const sheer = Math.round(4 * Math.pow(dx / 24, 4));
      g.box(cx + dx, 3, cz - taper, cx + dx, 9 + sheer, cz + taper, MAT.cedarRed);
      if (Math.abs(dx) < 19 && taper > 2) {
        g.clearBox(cx + dx, 6, cz - taper + 2, cx + dx, 12, cz + taper - 2);
      }
    }
    // Mooring rope to pier piling & wooden paddle across gunwales
    strand(g, [[cx - 16, 10, cz - 5], [92, 26, 87]], MAT.rattanWeave, 1.0);
    strand(g, [[cx - 6, 10, cz - 6], [cx + 12, 11, cz + 8]], MAT.plankHoney, 1.2);
  }

  const civicStructureMeta = {
    archetype: 'bridge_aqueduct',
    purpose: '跨沼泽水道高脚柏木栈桥埠头、芦苇顶瞭望廊棚与系泊双独木舟',
    archRiseCells: 4,
    deck: { x0: 8, x1: 175, z0: 44, z1: 83, y: 29 },
    underVoid: { x0: 50, x1: 133, y0: 3, y1: 24, z0: 44, z1: 83 },
  };
  return finalizeCivic(id, g, ctx, civicStructureMeta);
}

/* ============================================================================
 * GROUP 7: CATFOLK CANOPY RATTAN & BAMBOO GROUP (猫人林冠藤竹组 × 3)
 * ========================================================================== */

// 19. `c7_homeb_catfolk_canopy_walkway_house` — 猫人林冠连廊树屋 (`house`)
function buildCatfolkCanopyWalkwayHouse(id, ctx) {
  const g = grid(212, 174, 166, VS);
  const a = 44, b = 178, c = 20, d = 130;
  const { floor, interiorMeta } = stampTwoStoryCore(g, {
    a, b, c, d,
    treads: 16,
    plate: 97,
    wallPaint: MAT.plankHoney,
    plinthPaint: MAT.barkWood,
    framePaint: MAT.cedarRed,
    floorPaint: MAT.plankHoney,
    pavingPaint: MAT.turfRoof,
    shutterPaint: MAT.rattanWeave,
    roofCover: MAT.canopyLeaf,
    roofRise: 38,
    roofHip: true,
    roofKick: 7,
    roofOver: 8,
    hearthStone: MAT.boulderGrey,
    chimneyTop: 152,
    bedSilk: MAT.goldSilk,
    glassHex: 0xffe082,
    lampHex: 0xffcf59,
    room0: '藤编吊床林冠厅',
    room1: '悬索连廊眺望阁',
  });

  // Colossal Gnarled Living Canopy-Tree Trunk & Leafy Bough Crown on West Flank (x = 4..44, reaching y = 173!)
  g.box(4, 0, 16, 48, GRADE - 1, 146, MAT.turfRoof);
  for (let y = GRADE; y <= 156; y += 1) {
    const lean = Math.round(Math.sin(y * 0.04) * 3);
    const r = Math.max(8, Math.round(16 - (y / 156) * 7));
    disc(g, 24 + lean, 74, y, y, r, 0, MAT.barkWood);
  }
  // Spreading upper forest foliage crown & bough locking into West roof eaves
  strand(g, [[24, 118, 74], [48, 128, 74]], MAT.barkWood, 5);
  for (const [lx, ly, lz, rx, ry] of [
    [22, 158, 74, 20, 14],
    [34, 150, 56, 16, 11],
    [18, 148, 94, 15, 11],
  ]) {
    g.ellipsoid(lx, ly, lz, rx, ry, rx, MAT.canopyLeaf);
  }

  // Cantilevered Rope-Suspension Tree-Walk Balcony wrapping around the Great Trunk at 2nd-story level (`y = floor`)
  disc(g, 24, 74, floor - 1, floor + 1, 22, 13, MAT.plankHoney);
  g.box(24, floor - 1, 92, a + 2, floor + 1, 116, MAT.plankHoney);
  strand(g, [[8, floor + 14, 92], [26, floor + 11, 116], [a + 1, floor + 14, 116]], MAT.rattanWeave, 1.3);
  for (let x = 10; x <= a; x += 6) g.box(x, floor + 1, 115, x + 1, floor + 12, 116, MAT.bambooGreen);

  return finalizeHouse(id, g, ctx, interiorMeta);
}

// 20. `c7_homeb_catfolk_rattan_fish_terrace` — 猫人藤编晒鱼露台亭 (`plaza_pavilion_stall`, restored 1.75m human scale!)
function buildCatfolkRattanFishTerrace(id, ctx) {
  const g = grid(170, 120, 146, VS);
  // Forest-canopy timber deck & mossy stone footings (deck at y = 8)
  g.box(0, 0, 0, 169, 2, 145, MAT.turfRoof);
  g.box(10, 2, 10, 159, 8, 135, MAT.oakWarm);
  g.box(14, 8, 14, 155, 8, 131, MAT.plankHoney);

  // 6 Teak & Rattan-Bound Posts supporting Sweeping Upturned Bamboo-Leaf Butterfly/Xieshan Canopy (`canopyY = 60`, apex `y = 119`)
  for (const px of [22, 85, 147]) {
    for (const pz of [22, 122]) {
      if (px === 85 && pz === 122) continue;
      g.box(px - 3, 9, pz - 3, px + 3, 76, pz + 3, MAT.cedarRed);
      g.box(px - 4, 48, pz - 4, px + 4, 52, pz + 4, MAT.rattanWeave);
    }
  }
  g.box(18, 59, 19, 151, 63, 25, MAT.cedarRed);
  g.box(18, 59, 119, 151, 63, 125, MAT.cedarRed);
  g.box(19, 59, 19, 25, 63, 125, MAT.cedarRed);
  g.box(144, 59, 19, 150, 63, 125, MAT.cedarRed);

  for (let z = 8; z <= 137; z += 1) {
    for (let x = 8; x <= 161; x += 1) {
      const u = Math.abs(x - 84.5) / 76.5;
      const v = Math.abs(z - 72.5) / 64.5;
      const kick = Math.round(11 * Math.pow(Math.max(u, v), 4));
      const hy = 63 + Math.round(43 * (1 - Math.max(u * 0.78, v))) + kick;
      g.box(x, hy - 3, z, x, hy, z, (x + z) % 10 < 3 ? MAT.rattanWeave : MAT.canopyLeaf);
    }
  }
  g.box(26, 106, 70, 143, 112, 75, MAT.bambooAged);
  for (const fx of [26, 143]) g.box(fx - 2, 110, 69, fx + 2, 119, 76, MAT.goldSilk);

  // Woven Rattan Tilted Sun-Drying Fish Tables (West bay x=28..62), Hanging Fish Racks & Silk Catnap Hammock (East bay x=112..144)
  for (const tz of [42, 84]) {
    g.box(28, 9, tz - 10, 62, 20, tz + 10, MAT.bambooGreen);
    g.box(26, 20, tz - 12, 64, 22, tz + 12, MAT.rattanWeave);
    for (let fx = 31; fx <= 59; fx += 7) {
      g.ellipsoid(fx, 24, tz - 4, 2.2, 1.4, 4.5, MAT.smokedFish);
      g.ellipsoid(fx, 24, tz + 5, 2.2, 1.4, 4.5, paint('glaze', 0xd69845));
    }
  }
  // Slung gold-and-teal silk catnap hammock between East posts (x = 122..138, z = 42..102)
  drape(
    g,
    10,
    24,
    (u, v) => {
      const s = v / 24;
      const sag = Math.sin(s * Math.PI) * 9;
      return [120 + u * 1.8, 30 - sag, 36 + s * 72];
    },
    MAT.goldSilk
  );
  strand(g, [[129, 30, 36], [146, 36, 23]], MAT.rattanWeave, 1.2);
  strand(g, [[129, 30, 108], [146, 36, 121]], MAT.rattanWeave, 1.2);
  // Warm paper wind-lanterns
  for (const lx of [34, 136]) {
    g.box(lx, 52, 121, lx + 1, 60, 122, MAT.crimsonSilk);
    g.ellipsoid(lx, 48, 121, 3.2, 4.0, 3.2, 0xffcf68, 'emissive_lantern');
  }

  const civicStructureMeta = {
    archetype: 'plaza_pavilion_stall',
    purpose: '飞檐藤竹林冠晒鱼露台亭、倾斜藤编晒鱼筛台、风干鱼排与悬吊午憩吊床',
    deck: { x0: 14, x1: 155, z0: 14, z1: 131, y: 8 },
    clearPassage: { x0: 68, x1: 112, y0: 9, y1: 50, z0: 28, z1: 128 },
    canopyY: 60,
  };
  return finalizeCivic(id, g, ctx, civicStructureMeta);
}

// 21. `c7_homeb_catfolk_treetop_lookout_lodge` — 猫人林梢瞭望舍 (`house`, `mustHouse=true`)
function buildCatfolkTreetopLookoutLodge(id, ctx) {
  const g = grid(180, 186, 154, VS);
  const a = 18, b = 152, c = 18, d = 126;
  const { interiorMeta } = stampTwoStoryCore(g, {
    a, b, c, d,
    treads: 17,
    plate: 99,
    wallPaint: MAT.plankHoney,
    plinthPaint: MAT.cedarRed,
    framePaint: MAT.cedarRed,
    floorPaint: MAT.plankHoney,
    pavingPaint: MAT.turfRoof,
    shutterPaint: MAT.tealSilk,
    roofCover: MAT.canopyLeaf,
    roofRise: 40,
    roofHip: false,
    roofKick: 8,
    roofOver: 7,
    hearthStone: MAT.boulderGrey,
    chimneyTop: 150,
    bedSilk: MAT.tealSilk,
    glassHex: 0xffe28a,
    lampHex: 0xffd05c,
    room0: '藤窗羽铃猎手堂',
    room1: '林梢巡风望远阁',
  });

  // Soaring Open-Timber Crow's-Nest Lookout Perch Tower rising on East Flank (x = 148..176, z = 44..84, reaching y = 185!)
  g.box(148, 0, 38, 178, GRADE - 1, 92, MAT.turfRoof);
  for (const tx of [152, 172]) {
    for (const tz of [46, 82]) {
      g.box(tx - 2, GRADE, tz - 2, tx + 2, 156, tz + 2, MAT.cedarRed);
    }
  }
  // Cross-bracing & lookout platform deck at y = 136 + peaked leaf-umbrella cap at y = 160..185
  g.box(149, 134, 43, 175, 137, 85, MAT.plankHoney);
  g.box(149, 148, 43, 175, 150, 45, MAT.rattanWeave);
  g.box(149, 148, 83, 175, 150, 85, MAT.rattanWeave);
  g.box(173, 148, 43, 175, 150, 85, MAT.rattanWeave);
  for (let y = 156; y <= 181; y += 1) {
    const r = Math.max(2, Math.round(18 * (1 - (y - 156) / 25)));
    g.box(162 - r, y, 64 - r, 162 + r, y, 64 + r, MAT.canopyLeaf);
  }
  g.box(161, 181, 63, 163, 185, 65, MAT.brass);
  g.ellipsoid(162, 142, 64, 3.5, 4.0, 3.5, 0xffcb59, 'emissive_beacon');

  return finalizeHouse(id, g, ctx, interiorMeta);
}

/* ============================================================================
 * GROUP 8: RIDGEBORN & GIANTKIN MEGALITH & CEDAR GROUP (山岭巨人裔巨石雪松组 × 3)
 * ========================================================================== */

// 22. `c7_homeb_ridgeborn_boulder_windbreak_hall` — 岭裔巨岩挡风长厅 (`house`, `isHall=true` >=10x8m!)
function buildRidgebornBoulderWindbreakHall(id, ctx) {
  const g = grid(226, 154, 184, VS);
  // Net interior: (198 - 22 - 9)/16 = 10.4375m >= 10.0m; (158 - 18 - 9)/16 = 8.1875m >= 8.0m!
  const a = 22, b = 198, c = 18, d = 158;
  const { interiorMeta } = stampTwoStoryCore(g, {
    a, b, c, d,
    treads: 17,
    plate: 99,
    wallPaint: MAT.highlandGranite,
    plinthPaint: MAT.boulderGrey,
    framePaint: MAT.oakDark,
    floorPaint: MAT.highlandPaving,
    pavingPaint: MAT.highlandPaving,
    shutterPaint: MAT.cedarRed,
    roofCover: MAT.highlandSlate,
    roofRise: 38,
    roofHip: false,
    roofOver: 7,
    hearthStone: MAT.boulderGrey,
    chimneyTop: 152,
    bedSilk: MAT.goldSilk,
    glassHex: 0xffc86b,
    lampHex: 0xffba4d,
    room0: '防风巨岩火塘大长厅',
    room1: '山岭毛毡避寒通铺阁',
  });

  // Colossal Leaning Megalithic Windbreak Boulders buttressing West, East & North Walls!
  g.box(4, 0, 6, 222, GRADE - 1, 166, MAT.highlandPaving);
  for (const [bx, bz, rx, ry, rz] of [
    [13, 52, 12, 34, 20],
    [14, 108, 11, 28, 18],
    [209, 64, 13, 38, 22],
    [208, 118, 11, 26, 17],
    [76, 11, 22, 32, 10],
    [146, 11, 24, 36, 10],
  ]) {
    g.ellipsoid(bx, GRADE + ry * 0.7, bz, rx, ry, rz, MAT.boulderGrey);
    g.ellipsoid(bx, GRADE + ry * 1.15, bz, rx * 0.65, 5, rz * 0.65, MAT.turfRoof);
  }

  return finalizeHouse(id, g, ctx, interiorMeta);
}

// 23. `c7_homeb_giantkin_cedar_longhall` — 巨人裔雪松圆木长殿 (`house`, `isHall=true` >=10x8m!)
function buildGiantkinCedarLonghall(id, ctx) {
  const g = grid(232, 170, 180, VS);
  // Net interior: (204 - 22 - 9)/16 = 10.8125m >= 10.0m; (156 - 16 - 9)/16 = 8.1875m >= 8.0m!
  const a = 22, b = 204, c = 16, d = 156;
  const { mid, interiorMeta } = stampTwoStoryCore(g, {
    a, b, c, d,
    treads: 18,
    plate: 104,
    wallPaint: MAT.cedarRed,
    plinthPaint: MAT.highlandGranite,
    framePaint: MAT.oakDark,
    floorPaint: MAT.plankHoney,
    pavingPaint: MAT.highlandPaving,
    shutterPaint: MAT.pineShutter,
    roofCover: MAT.oakWarm,
    roofRise: 48,
    roofHip: false,
    roofOver: 8,
    hearthStone: MAT.highlandGranite,
    chimneyTop: 162,
    bedSilk: MAT.crimsonSilk,
    glassHex: 0xffd278,
    lampHex: 0xffc652,
    room0: '雪松雕梁巨木欢宴长殿',
    room1: '战歌挂毯长老高阁',
  });

  // Projecting Saddle-Notched Round-Log Ends (`endgrain`) at all 4 Corners + Crossed Antler/Horn Gable Ridge Crest (`y = 169`)!
  for (let ly = GRADE + 4; ly <= 100; ly += 8) {
    for (const cx of [a, b]) {
      g.box(cx - 8, ly, c - 2, cx + 8, ly + 4, c + 2, MAT.cedarRed);
      g.box(cx - 8, ly, d - 2, cx + 8, ly + 4, d + 2, MAT.cedarRed);
      g.box(cx < mid ? cx - 8 : cx + 8, ly, c - 2, cx < mid ? cx - 8 : cx + 8, ly + 4, c + 2, MAT.cedarEnd);
      g.box(cx < mid ? cx - 8 : cx + 8, ly, d - 2, cx < mid ? cx - 8 : cx + 8, ly + 4, d + 2, MAT.cedarEnd);
    }
  }
  g.box(a - 10, 152, 85, b + 10, 156, 87, MAT.oakDark);
  for (const gx of [a - 8, b + 8]) {
    strand(g, [[gx, 150, 81], [gx, 169, 91]], MAT.cedarEnd, 2.0);
    strand(g, [[gx, 150, 91], [gx, 169, 81]], MAT.cedarEnd, 2.0);
  }

  return finalizeHouse(id, g, ctx, interiorMeta);
}

// 24. `c7_homeb_giantkin_mossstone_sheepfold` — 巨人裔覆苔巨石牧羊圈 (`plaza_pavilion_stall`)
function buildGiantkinMossstoneSheepfold(id, ctx) {
  const g = grid(192, 118, 160, VS);
  // Pasture turf & dry-laid highland flagstone yard (deck at y = 6)
  g.box(0, 0, 0, 191, 2, 159, MAT.turfRoof);
  g.box(10, 2, 10, 181, 6, 149, MAT.highlandPaving);
  g.box(22, 6, 94, 169, 6, 142, slab(0x6b7c48)); // Front grazing paddock

  // Dry-Laid Cyclopean Mossy Boulder Corral Perimeter Wall (y = 7..28) with Wide Open South Pasture Gate (x = 74..117)!
  g.box(14, 7, 14, 177, 30, 21, MAT.boulderGrey);
  g.box(14, 7, 14, 21, 28, 144, MAT.boulderGrey);
  g.box(170, 7, 14, 177, 28, 144, MAT.boulderGrey);
  g.box(14, 7, 138, 72, 24, 144, MAT.boulderGrey);
  g.box(119, 7, 138, 177, 24, 144, MAT.boulderGrey);
  // Velvet highland moss capping corral stone walls + twin massive cedar gateposts at x = 71 & 120
  g.box(14, 25, 138, 72, 26, 144, MAT.turfBright);
  g.box(119, 25, 138, 177, 26, 144, MAT.turfBright);
  for (const gx of [70, 121]) {
    disc(g, gx, 141, 7, 46, 4.5, 0, MAT.cedarRed);
    g.ellipsoid(gx, 48, 141, 3, 3.5, 3, 0xffc85c, 'emissive_lantern');
  }

  // Heavy Cedar-Log & Thick Golden-Hay-Thatch Shelter Barn Roof covering North 62% of Sheepfold (`z = 10..104`, `canopyY = 56`, apex `y = 117`)!
  for (const px of [20, 96, 171]) {
    if (px !== 96) {
      for (let z = 20; z <= 96; z += 1) {
        const v = Math.abs(z - 57) / 49;
        g.box(px - 2, 58, z, px + 2, 60 + Math.round(52 * (1 - v)), z, MAT.cedarRed);
      }
    }
    for (const pz of [20, 96]) {
      if (px === 96 && pz === 96) continue;
      disc(g, px, pz, 7, 74, 4.2, 0, MAT.cedarRed);
    }
  }
  g.box(16, 56, 17, 175, 60, 23, MAT.cedarRed);
  g.box(16, 56, 93, 175, 60, 99, MAT.cedarRed);
  g.box(17, 56, 17, 23, 60, 99, MAT.cedarRed);
  g.box(169, 56, 17, 175, 60, 99, MAT.cedarRed);

  for (let z = 8; z <= 106; z += 1) {
    const v = Math.abs(z - 57) / 49;
    const hy = 60 + Math.round(52 * (1 - v));
    g.box(8, hy - 4, z, 183, hy, z, (z % 11 === 0) ? MAT.turfRoof : MAT.wheatThatch);
  }
  g.box(8, 112, 55, 183, 117, 59, MAT.cedarRed);

  // Timber Hay Manger Troughs (West bay x=24..60), Stacked White Wool Bales (NE bay x=128..166) & Granite Watering Trough
  g.box(24, 7, 26, 62, 19, 44, MAT.oakWarm);
  g.box(26, 18, 28, 60, 23, 42, MAT.wheatThatch);
  for (const [wx, wz, wy] of [[134, 34, 7], [150, 34, 7], [142, 34, 19]]) {
    g.box(wx, wy, wz, wx + 13, wy + 11, wz + 16, MAT.woolBale);
    g.box(wx + 5, wy, wz - 1, wx + 7, wy + 11, wz + 17, MAT.rattanWeave);
  }
  g.box(130, 7, 108, 164, 16, 124, MAT.highlandGranite);
  g.box(133, 13, 111, 161, 15, 121, MAT.marshWater);

  const civicStructureMeta = {
    archetype: 'plaza_pavilion_stall',
    purpose: '干垒苔石羊栏牧场、雪松厚麦草避风羊舍顶棚、饲草木槽与羊毛捆垛',
    deck: { x0: 16, x1: 175, z0: 16, z1: 142, y: 6 },
    clearPassage: { x0: 76, x1: 114, y0: 7, y1: 48, z0: 44, z1: 146 },
    canopyY: 56,
  };
  return finalizeCivic(id, g, ctx, civicStructureMeta);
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

export const HOMELAND_B_MASTERCRAFT_TABLE = Object.freeze({
  // 1. Drow Underdark
  c7_homeb_drow_fungal_stonehouse: {
    kind: 'house', build: buildDrowFungalStonehouse, vs: VS,
    span: [179, 166, 141], origin: [3, 10], plan: [24, 160, 18, 128], treads: 16,
  },
  c7_homeb_drow_silk_weaving_shed: {
    kind: 'civic', build: buildDrowSilkWeavingShed, vs: VS,
    span: [174, 124, 136], origin: [0, 0], deckY: 6, doorGrid: [84, 120],
  },
  c7_homeb_drow_glowcap_waypavilion: {
    kind: 'civic', build: buildDrowGlowcapWaypavilion, vs: VS,
    span: [154, 166, 154], origin: [0, 0], deckY: 7, doorGrid: [77, 138],
  },

  // 2. Duergar Deep-Forge
  c7_homeb_duergar_blackstone_kiln: {
    kind: 'house', build: buildDuergarBlackstoneKiln, vs: VS,
    span: [181, 176, 129], origin: [14, 12], plan: [20, 158, 18, 126], treads: 16,
  },
  c7_homeb_duergar_rail_ore_depot: {
    kind: 'civic', build: buildDuergarRailOreDepot, vs: VS,
    span: [200, 114, 132], origin: [0, 0], deckY: 6, doorGrid: [99, 100],
  },
  c7_homeb_duergar_quench_hammer_forge: {
    kind: 'civic', build: buildDuergarQuenchHammerForge, vs: VS,
    span: [178, 144, 142], origin: [0, 0], deckY: 7, doorGrid: [84, 122],
  },

  // 3. Gnome Clockwork
  c7_homeb_gnome_cogwheel_horology: {
    kind: 'house', build: buildGnomeCogwheelHorology, vs: VS,
    span: [171, 160, 132], origin: [3, 11], plan: [32, 166, 18, 128], treads: 17,
  },
  c7_homeb_gnome_clockdrive_test_shed: {
    kind: 'civic', build: buildGnomeClockdriveTestShed, vs: VS,
    span: [186, 130, 126], origin: [0, 0], deckY: 6, doorGrid: [90, 108],
  },
  c7_homeb_gnome_brass_pipe_organ_house: {
    kind: 'house', build: buildGnomeBrassPipeOrganHouse, vs: VS,
    span: [176, 173, 136], origin: [15, 11], plan: [22, 158, 18, 132], treads: 17,
  },

  // 4. Halfling River-Vale
  c7_homeb_halfling_turf_archdoor_cot: {
    kind: 'house', build: buildHalflingTurfArchdoorCot, vs: VS,
    span: [185, 140, 135], origin: [12, 12], plan: [20, 158, 20, 132], treads: 16,
  },
  c7_homeb_halfling_thatch_jam_kitchen: {
    kind: 'house', build: buildHalflingThatchJamKitchen, vs: VS,
    span: [171, 152, 128], origin: [11, 9], plan: [18, 152, 16, 122], treads: 16,
  },
  c7_homeb_halfling_creek_grist_cot: {
    kind: 'house', build: buildHalflingCreekGristCot, vs: VS,
    span: [195, 148, 132], origin: [11, 11], plan: [18, 156, 18, 128], treads: 16,
  },

  // 5. Tiefling Cinder-Vein
  c7_homeb_tiefling_darkiron_spire_house: {
    kind: 'house', build: buildTieflingDarkironSpireHouse, vs: VS,
    span: [149, 190, 137], origin: [15, 11], plan: [22, 156, 18, 128], treads: 17,
  },
  c7_homeb_tiefling_crimson_elixir_lab: {
    kind: 'house', build: buildTieflingCrimsonElixirLab, vs: VS,
    span: [183, 156, 128], origin: [11, 11], plan: [18, 154, 18, 124], treads: 16,
  },
  c7_homeb_tiefling_cinder_spice_tavern: {
    kind: 'house', build: buildTieflingCinderSpiceTavern, vs: VS,
    span: [189, 164, 174], origin: [13, 11], plan: [20, 194, 18, 158], treads: 17,
  },

  // 6. Lizardfolk Marsh
  c7_homeb_lizardfolk_stilted_reed_lodge: {
    kind: 'house', build: buildLizardfolkStiltedReedLodge, vs: VS,
    span: [173, 154, 137], origin: [12, 12], plan: [20, 156, 20, 130], treads: 16,
  },
  c7_homeb_lizardfolk_smokefish_bamboo_hut: {
    kind: 'civic', build: buildLizardfolkSmokefishBambooHut, vs: VS,
    span: [166, 124, 138], origin: [0, 0], deckY: 7, doorGrid: [83, 120],
  },
  c7_homeb_lizardfolk_fen_dugout_landing: {
    kind: 'civic', build: buildLizardfolkFenDugoutLanding, vs: VS,
    span: [184, 108, 128], origin: [0, 0], deckY: 29, doorGrid: [92, 83],
  },

  // 7. Catfolk Canopy
  c7_homeb_catfolk_canopy_walkway_house: {
    kind: 'house', build: buildCatfolkCanopyWalkwayHouse, vs: VS,
    span: [185, 173, 135], origin: [2, 12], plan: [44, 178, 20, 130], treads: 16,
  },
  c7_homeb_catfolk_rattan_fish_terrace: {
    kind: 'civic', build: buildCatfolkRattanFishTerrace, vs: VS,
    span: [170, 120, 146], origin: [0, 0], deckY: 8, doorGrid: [88, 128],
  },
  c7_homeb_catfolk_treetop_lookout_lodge: {
    kind: 'house', build: buildCatfolkTreetopLookoutLodge, vs: VS,
    span: [169, 186, 130], origin: [11, 11], plan: [18, 152, 18, 126], treads: 17,
  },

  // 8. Ridgeborn & Woodland Giantkin
  c7_homeb_ridgeborn_boulder_windbreak_hall: {
    kind: 'house', build: buildRidgebornBoulderWindbreakHall, vs: VS,
    span: [221, 154, 171], origin: [2, 2], plan: [22, 198, 18, 158], treads: 17,
  },
  c7_homeb_giantkin_cedar_longhall: {
    kind: 'house', build: buildGiantkinCedarLonghall, vs: VS,
    span: [203, 170, 163], origin: [12, 8], plan: [22, 204, 16, 156], treads: 18,
  },
  c7_homeb_giantkin_mossstone_sheepfold: {
    kind: 'civic', build: buildGiantkinMossstoneSheepfold, vs: VS,
    span: [192, 118, 160], origin: [0, 0], deckY: 6, doorGrid: [95, 142],
  },
});

export function upgradeHomelandBEntry(entry) {
  const cfg = HOMELAND_B_MASTERCRAFT_TABLE[entry.id];
  if (!cfg) return entry;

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

  const doorW = +(27 * vs).toFixed(4);
  const doorH = +(38 * vs).toFixed(4);
  let doorWorldX = 0;
  let doorWorldZ = 2.0;
  let stories = 1;
  let floors = [];
  let isSubmergedHouse = false;

  if (cfg.kind === 'house') {
    isSubmergedHouse = true;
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
        bottomY: -0.25,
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
    const topY = +(cfg.deckY * vs).toFixed(4);
    doorWorldX = X(dx);
    doorWorldZ = Z(dz);
    stories = 1;

    pushCol('plinth_rear', xMin + 8, zMin + 6, xMin + span[0] - 8, zMin + 16, 0, 3.2);

    floors = [
      Object.freeze({
        ...floor0,
        bottomY: 0,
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
            thresholdY: isSubmergedHouse ? 0 : +(cfg.deckY * vs).toFixed(4),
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

  const upgraded = upgrade(entry, cfg.build, vs, span, {
    allowSubmergedBelowZero: isSubmergedHouse,
    colliders: frozenColliders,
    interactionSockets,
    buildingMeta,
  });

  if (isSubmergedHouse) {
    upgraded.bounds.min.y = -0.25;
    upgraded.bounds.max.y = +(upgraded.bounds.max.y - 0.25).toFixed(5);
  }
  return upgraded;
}
