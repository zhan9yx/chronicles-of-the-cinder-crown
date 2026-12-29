/**
 * @file src/content/packs/settlement_layouts/living_town_streets_and_squares/la20_nightwatch_booth.js
 * Skill 15 Mastercraft standalone architecture module for LA20 Living Town Streets and Squares:
 * `c8_str_nightwatch_booth` (巡夜更夫亭 / Night-Watchman Stove Shelter Booth).
 *
 * Street-corner night-watchman shelter architecture:
 * - Grounded rusticated bluestone plinth at y = 0 supporting a half-timbered oak-and-plaster
 *   shelter booth with stepped corner piers, projecting diagonal timber braces, and pitched
 *   grey-slate and terracotta clay-tile gable roof with overhanging eaves.
 * - Warm brick charcoal-stove corner hearth connected to a TRUE hollow unobstructed vertical
 *   chimney flue rising straight through the roof crown (`interiorMeta.flueChannels`, zero
 *   static baked fire or smoke voxels).
 * - Shuttered watch-windows with recessed mullions and glass panes (`glassPanes`), exterior
 *   wooden clapper and brass gong rack, hanging red watch-lantern brackets, ceremonial
 *   nightwatch pennant (`clothParts`), east lean-to firewood log shed alcove, and walkable
 *   furnished watchman interior (`interiorMeta.rooms`).
 */

import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';
import { finish, grid, paint, strand } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c8_str_nightwatch_booth';

const VOXEL_SIZE = 1 / 16; // 0.0625m
const DIM_X = 156; // 9.75m
const DIM_Y = 128; // 8.0m
const DIM_Z = 132; // 8.25m

export const facadePlan = Object.freeze({
  a: 18,
  b: 134,
  c: 18,
  d: 104,
  grade: 10,
  plate: 78,
});

const FLOOR_Y = facadePlan.grade; // 10 -> 0.625m
const PLATE_Y = facadePlan.plate; // 78 -> 4.875m
const CHIMNEY_TOP_Y = 123; // 7.6875m

const r3 = (n) => Number(n.toFixed(3));
const r4 = (n) => Number(n.toFixed(4));

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  storyHeightsMeters: Object.freeze([r3((PLATE_Y - FLOOR_Y) * VOXEL_SIZE)]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'nightwatch_shelter_room',
      name: '巡夜更夫值夜暖炉室',
      floor: 1,
      floorYMeters: r3(FLOOR_Y * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 24, x1: 128, y0: FLOOR_Y + 1, y1: PLATE_Y - 2, z0: 24, z1: 98 }),
      walkable: true,
    }),
  ]),
  doors: Object.freeze([
    Object.freeze({
      id: 'main_south_watch_door',
      face: 'front',
      floor: 1,
      clearWidthMeters: r3(28 * VOXEL_SIZE),
      clearHeightMeters: r3(44 * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 58, x1: 85, y0: FLOOR_Y + 1, y1: 54, z0: 98, z1: 112 }),
    }),
  ]),
  flueChannels: Object.freeze([
    Object.freeze({
      id: 'north_charcoal_stove_flue',
      hearthBoundsVoxels: Object.freeze({ x0: 34, x1: 54, y0: FLOOR_Y + 1, y1: 36, z0: 24, z1: 40 }),
      boundsVoxels: Object.freeze({ x0: 41, x1: 47, y0: 16, y1: CHIMNEY_TOP_Y, z0: 19, z1: 25 }),
      hollow: true,
      hearthFloors: Object.freeze([0]),
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '巡夜更夫亭',
  nameZh: '巡夜更夫亭',
  nameEn: 'Night-Watchman Stove Shelter Booth',
  lore: '街角背风处砌起带小暖炉的半木值夜亭，墙挂竹梆铜锣与防雨油灯，更夫巡巷归来在此烘烤湿靴。',
  category: 'building',
  archetype: 'ArchitecturalBuildingBase',
  baseClass: 'ArchitecturalBuildingBase',
  polityId: 'kingdom_greyharbor_south',
  stories: 1,
  footprintW: r3(148 * VOXEL_SIZE),
  footprintD: r3(124 * VOXEL_SIZE),
  wallHeightM: r3(PLATE_Y * VOXEL_SIZE),
  totalHeightM: r3(CHIMNEY_TOP_Y * VOXEL_SIZE),
  roofStyle: 'gabled_tile_with_lean_to',
  massingTopology: 'compact_corner_shelter_booth',
  signatureFeature: 'brick_stove_chimney_and_gong_clapper_rack',
  voxelSize: VOXEL_SIZE,
  voxelSizeMeters: VOXEL_SIZE,
  gridDims: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
  tags: Object.freeze(['nightwatch', 'booth', 'half_timber', 'chimney_flue', 'street_corner']),
});

function measureOccupiedBounds(g) {
  let minVX = g.dimX;
  let minVY = g.dimY;
  let minVZ = g.dimZ;
  let maxVX = -1;
  let maxVY = -1;
  let maxVZ = -1;
  for (let y = 0; y < g.dimY; y += 1) {
    for (let z = 0; z < g.dimZ; z += 1) {
      for (let x = 0; x < g.dimX; x += 1) {
        if (!g.get(x, y, z)) continue;
        if (x < minVX) minVX = x;
        if (x > maxVX) maxVX = x;
        if (y < minVY) minVY = y;
        if (y > maxVY) maxVY = y;
        if (z < minVZ) minVZ = z;
        if (z > maxVZ) maxVZ = z;
      }
    }
  }
  return { minVX, minVY, minVZ, maxVX, maxVY, maxVZ };
}

function clampBox(g, x0, y0, z0, x1, y1, z1, color, mat = 1) {
  const ax = Math.max(0, Math.min(g.dimX - 1, Math.round(Math.min(x0, x1))));
  const bx = Math.max(0, Math.min(g.dimX - 1, Math.round(Math.max(x0, x1))));
  const ay = Math.max(0, Math.min(g.dimY - 1, Math.round(Math.min(y0, y1))));
  const by = Math.max(0, Math.min(g.dimY - 1, Math.round(Math.max(y0, y1))));
  const az = Math.max(0, Math.min(g.dimZ - 1, Math.round(Math.min(z0, z1))));
  const bz = Math.max(0, Math.min(g.dimZ - 1, Math.round(Math.max(z0, z1))));
  g.box(ax, ay, az, bx, by, bz, color, mat);
}

function coarsePaint(kind, base, step = 4) {
  const fn = paint(kind, base);
  return (x, y, z) =>
    fn(Math.floor(x / step) * step, Math.floor(y / step) * step, Math.floor(z / step) * step);
}

// Shuttered watch-window with recessed warm glazing, timber mullions, sill & louvered shutters
function addWatchWindow(g, stamp, face, plane, uCenter, vBase, halfW, height, P, glassSpecs) {
  const side = face === 'left' || face === 'right';
  const sign = face === 'left' || face === 'rear' ? -1 : 1;
  const u0 = uCenter - halfW;
  const u1 = uCenter + halfW;
  const v1 = vBase + height;

  const c0 = side ? [plane + sign * -6, vBase, u0] : [u0, vBase, plane + sign * -6];
  const c1 = side ? [plane + sign * 2, v1, u1] : [u1, v1, plane + sign * 2];
  g.clearBox(
    Math.min(c0[0], c1[0]),
    Math.min(c0[1], c1[1]),
    Math.min(c0[2], c1[2]),
    Math.max(c0[0], c1[0]),
    Math.max(c0[1], c1[1]),
    Math.max(c0[2], c1[2])
  );

  // Recessed warm interior glow plane behind mullions
  stamp(u0 + 1, vBase + 1, -4, u1 - 1, v1 - 1, -4, P.windowGlow, 'emissive_glass');
  // Timber mullions
  for (let u = u0; u <= u1; u += 4) {
    stamp(u, vBase, -3, u, v1, -2, P.timberDarkFlat, 'timber');
  }
  for (let v = vBase; v <= v1; v += 6) {
    stamp(u0, v, -3, u1, v, -2, P.timberDarkFlat, 'timber');
  }

  // Timber frame, projecting stone sill, and overhanging rain hood
  stamp(u0 - 2, vBase, -1, u0, v1, 2, P.timberDarkFlat, 'timber');
  stamp(u1, vBase, -1, u1 + 2, v1, 2, P.timberDarkFlat, 'timber');
  stamp(u0 - 4, vBase - 2, -2, u1 + 4, vBase - 1, 3, P.stoneTrim);
  stamp(u0 - 3, vBase - 4, 1, u0 - 1, vBase - 3, 2, P.timberMidFlat, 'timber');
  stamp(u1 + 1, vBase - 4, 1, u1 + 3, vBase - 3, 2, P.timberMidFlat, 'timber');
  stamp(u0 - 4, v1 + 1, -1, u1 + 4, v1 + 2, 4, P.roofTileFlat, 'tile');
  stamp(u0 - 3, v1 + 3, 0, u1 + 3, v1 + 3, 2, P.timberDarkFlat, 'timber');

  // Flanking slatted wooden watch-shutters with forged-iron hinges
  const shutterW = 5;
  for (const dir of [-1, 1]) {
    const su0 = dir < 0 ? u0 - 2 - shutterW : u1 + 3;
    const su1 = dir < 0 ? u0 - 3 : u1 + 2 + shutterW;
    stamp(su0, vBase, 1, su1, v1, 1, P.shutterDark, 'timber');
    stamp(su0, vBase, 2, su0, v1, 2, P.shutterRed, 'timber');
    stamp(su1, vBase, 2, su1, v1, 2, P.shutterRed, 'timber');
    for (let lv = vBase + 2; lv <= v1 - 2; lv += 3) {
      stamp(su0 + 1, lv, 2, su1 - 1, lv, 3, P.shutterRed, 'timber');
    }
    stamp(dir < 0 ? su1 - 1 : su0, vBase + 3, 3, dir < 0 ? su1 : su0 + 1, vBase + 4, 3, P.ironDark, 'forged_metal');
    stamp(dir < 0 ? su1 - 1 : su0, v1 - 4, 3, dir < 0 ? su1 : su0 + 1, v1 - 3, 3, P.ironDark, 'forged_metal');
  }

  glassSpecs.push({
    face,
    plane,
    u: uCenter,
    v: vBase + height * 0.5,
    d: -2.4,
    size: [r3((halfW * 2 - 1) * VOXEL_SIZE), r3((height - 1) * VOXEL_SIZE)],
    tint: 0xffdf96,
  });
}

// Hanging red nightwatch oil-lantern on a forged-iron wall bracket
function addRedWatchLantern(g, cx, topY, cz, P, glassSpecs, face) {
  clampBox(g, cx, topY - 2, cz, cx, topY, cz, P.ironDark, 'forged_metal');
  clampBox(g, cx - 2, topY - 4, cz - 2, cx + 2, topY - 3, cz + 2, P.brassMid, 'forged_metal');
  clampBox(g, cx - 2, topY - 10, cz - 2, cx + 2, topY - 5, cz + 2, P.redLanternGlow, 'emissive_glass');
  for (const dx of [-2, 2]) {
    for (const dz of [-2, 2]) {
      clampBox(g, cx + dx, topY - 10, cz + dz, cx + dx, topY - 5, cz + dz, P.ironDark, 'forged_metal');
    }
  }
  clampBox(g, cx - 3, topY - 11, cz - 3, cx + 3, topY - 11, cz + 3, P.brassMid, 'forged_metal');
  clampBox(g, cx, topY - 13, cz, cx, topY - 12, cz, P.shutterRed, 'timber');

  const side = face === 'left' || face === 'right';
  glassSpecs.push({
    face,
    plane: side ? cx : cz,
    u: side ? cz : cx,
    v: topY - 7.5,
    d: 0,
    size: [r3(5 * VOXEL_SIZE), r3(6 * VOXEL_SIZE)],
    tint: 0xff9266,
  });
}

function _buildRoomKitBase(ctx = {}) {
  const g = grid(DIM_X, DIM_Y, DIM_Z, VOXEL_SIZE);
  const { a, b, c, d, grade, plate } = facadePlan;

  const P = {
    plinthDark: coarsePaint('ashlar', 0x4d525a, 4),
    plinthStone: coarsePaint('ashlar', 0x676d76, 4),
    stoneTrim: 0x9b968a,
    cobbleApron: coarsePaint('ashlar', 0x7e7b72, 4),
    wallPlaster: coarsePaint('plaster', 0xe8dec8, 5),
    wallPlasterWarm: 0xd9cdb3,
    mortarJoint: 0x5c5850,
    brickWarm: coarsePaint('tile', 0x9e4b38, 4),
    brickDark: 0x7a382a,
    brickSoot: 0x3b3532,
    ashBed: 0x6b6762,
    timberDark: coarsePaint('timber', 0x452f1e, 4),
    timberDarkFlat: 0x452f1e,
    timberMidFlat: 0x6e4b2f,
    timberPlank: coarsePaint('timber', 0x8f6640, 4),
    logEndgrain: coarsePaint('endgrain', 0xb68b58, 2),
    bambooClapper: 0xc8a45e,
    shutterRed: 0x8f342a,
    shutterDark: 0x5e201a,
    roofTile: coarsePaint('tile', 0x4f5660, 4),
    roofTileAlt: coarsePaint('tile', 0x616974, 4),
    roofTileFlat: 0x58606b,
    ridgeTerracotta: 0xa64e36,
    ironDark: 0x2a2f36,
    ironMid: 0x454d56,
    brassMid: 0xc99a3e,
    brassBright: 0xe6be5c,
    windowGlow: 0xffd578,
    redLanternGlow: 0xff6b3d,
    pennantCrimson: 0x992b24,
    pennantGold: 0xdfb24c,
  };

  const glassSpecs = [];
  const clothSpecs = [];

  // =========================================================================
  // 1. GROUNDED RUSTICATED BLUESTONE PLINTH & STREET-CORNER APRON (y = 0..10)
  // =========================================================================
  // Broad solid grounded cobble apron across x = 4..151, z = 4..127 (y = 0..4)
  clampBox(g, 4, 0, 4, 151, 4, 127, P.plinthDark, 'ashlar');
  // Main raised bluestone booth plinth (x = 14..138, z = 14..108, y = 4..10)
  clampBox(g, 14, 4, 14, 138, grade, 108, P.plinthStone, 'ashlar');
  clampBox(g, 12, 9, 12, 140, grade, 110, P.stoneTrim, 'ashlar');

  // South front porch steps descending cleanly to y = 0 (z = 109..127)
  clampBox(g, 52, 0, 109, 92, 8, 115, P.plinthStone, 'ashlar');
  clampBox(g, 54, 0, 116, 90, 6, 121, P.cobbleApron, 'stone');
  clampBox(g, 56, 0, 122, 88, 3, 127, P.cobbleApron, 'stone');
  // Flanking porch stone cheek blocks
  for (const sx of [48, 92]) {
    clampBox(g, sx, 4, 109, sx + 4, 14, 121, P.stoneTrim, 'ashlar');
    clampBox(g, sx + 1, 15, 117, sx + 3, 17, 119, P.brassMid, 'forged_metal');
  }

  // West street-corner stone curb bench & patrol bollard (x = 4..14, z = 36..86)
  clampBox(g, 6, 4, 38, 13, 12, 84, P.plinthStone, 'ashlar');
  clampBox(g, 5, 12, 37, 14, 14, 85, P.timberPlank, 'timber');
  clampBox(g, 6, 4, 96, 12, 18, 102, P.stoneTrim, 'ashlar');
  clampBox(g, 7, 19, 97, 11, 21, 101, P.ironDark, 'forged_metal');

  // =========================================================================
  // 2. HALF-TIMBERED SHELTER SHELL & WALKABLE INTERIOR (y = 10..78)
  // =========================================================================
  // Lower rusticated bluestone masonry skirt (y = 10..27) + upper plaster shell (y = 28..78)
  clampBox(g, a, grade, c, b, 27, d, P.plinthStone, 'ashlar');
  clampBox(g, a, 28, c, b, plate, d, P.wallPlaster, 'plaster');
  // Carve walkable interior (x = 24..128, y = 11..76, z = 24..98)
  g.clearBox(a + 6, grade + 1, c + 6, b - 6, plate - 2, d - 6);

  // Interior timber plank floor (y = 10) & exposed dark oak ceiling rafters (y = 75..77)
  clampBox(g, a + 6, grade, c + 6, b - 6, grade, d - 6, P.timberPlank, 'timber');
  for (let rx = a + 16; rx <= b - 16; rx += 18) {
    clampBox(g, rx - 1, plate - 3, c + 6, rx + 1, plate - 1, d - 6, P.timberDarkFlat, 'timber');
  }

  // =========================================================================
  // 3. FOUR-SIDE HALF-TIMBERED RELIEF, STEPPED PIERS & SHUTTERED WINDOWS
  // =========================================================================
  const stampWithMat = (frame, mat) => (u0, v0, d0, u1, v1, d1, color, key) => frame(u0, v0, d0, u1, v1, d1, color, key ?? mat);
  const fFront = stampWithMat(wallFrame(g, 'front', d), 'ashlar');
  const fRear = stampWithMat(wallFrame(g, 'rear', c), 'ashlar');
  const fLeft = stampWithMat(wallFrame(g, 'left', a), 'ashlar');
  const fRight = stampWithMat(wallFrame(g, 'right', b), 'ashlar');

  // Continuous stone dado cap, timber belt courses, eave cornice, and half-timbered studs
  for (const [stamp, u0, u1] of [
    [fFront, a, b],
    [fRear, a, b],
    [fLeft, c, d],
    [fRight, c, d],
  ]) {
    // Rusticated stone base moulding & dado cap (y = 26..28)
    stamp(u0, grade, 1, u1, grade + 2, 2, P.plinthDark);
    stamp(u0, 26, 1, u1, 28, 3, P.stoneTrim);
    // Horizontal dark oak sill-plate, mid-rail, and top eave beam
    stamp(u0, 29, 1, u1, 30, 2, P.timberDarkFlat, 'timber');
    stamp(u0, 52, 1, u1, 54, 2, P.timberDarkFlat, 'timber');
    stamp(u0, 73, 1, u1, 76, 3, P.timberDarkFlat, 'timber');
    // Corbelled timber dentil frieze under eave
    for (let u = u0 + 3; u <= u1 - 3; u += 6) {
      stamp(u, 71, 1, u + 1, 72, 3, P.timberMidFlat, 'timber');
    }
    // Corner stepped stone piers at both ends of every facade
    steppedPier(stamp, { center: u0 + 3, base: grade, spring: 72, half: 2, stone: P.stoneTrim, trim: P.timberDarkFlat });
    steppedPier(stamp, { center: u1 - 3, base: grade, spring: 72, half: 2, stone: P.stoneTrim, trim: P.timberDarkFlat });
  }

  // Vertical half-timber posts + diagonal oak X-braces on all 4 facades for crisp relief
  const addHalfTimberStuds = (stamp, studUs) => {
    for (const u of studUs) {
      stamp(u - 1, 29, 1, u + 1, 73, 2, P.timberDarkFlat, 'timber');
    }
  };
  addHalfTimberStuds(fFront, [38, 56, 87, 114]);
  addHalfTimberStuds(fRear, [60, 82, 108]);
  addHalfTimberStuds(fLeft, [38, 61, 84]);
  addHalfTimberStuds(fRight, [38, 61, 84]);

  // Diagonal oak knee-braces in upper frieze bays (y = 54..72) across all 4 walls
  for (const [bx0, bx1, bz] of [
    [22, 36, d + 2],
    [116, 130, d + 2],
    [62, 80, c - 2],
    [110, 128, c - 2],
  ]) {
    strand(g, [[bx0, 55, bz], [bx1, 71, bz]], P.timberMidFlat, 0, 'timber');
    strand(g, [[bx1, 55, bz], [bx0, 71, bz]], P.timberMidFlat, 0, 'timber');
  }
  for (const [bz0, bz1, bx] of [
    [22, 36, a - 2],
    [86, 100, a - 2],
    [22, 36, b + 2],
    [86, 100, b + 2],
  ]) {
    strand(g, [[bx, 55, bz0], [bx, 71, bz1]], P.timberMidFlat, 0, 'timber');
    strand(g, [[bx, 55, bz1], [bx, 71, bz0]], P.timberMidFlat, 0, 'timber');
  }

  // --- FRONT (SOUTH) PORTAL, CANOPY, WATCH WINDOW & GONG/CLAPPER RACK ---
  // Main watchman doorway (clear x = 58..85, y = 11..54)
  g.clearBox(58, grade + 1, d - 6, 85, 54, d + 6);
  archRing(fFront, {
    center: 72,
    spring: 43,
    radius: 14,
    thickness: 3,
    depth: 4,
    stone: P.stoneTrim,
    joint: P.mortarJoint,
    key: P.ridgeTerracotta,
  });
  fFront(55, grade + 1, -2, 57, 54, 3, P.timberDarkFlat, 'timber');
  fFront(86, grade + 1, -2, 88, 54, 3, P.timberDarkFlat, 'timber');

  // Cantilevered shingled entrance rain-canopy over the front portal (x = 50..94, z = 105..120, y = 58..68)
  for (const kx of [53, 90]) {
    clampBox(g, kx - 1, 44, d + 1, kx + 1, 60, d + 3, P.timberDarkFlat, 'timber');
    strand(g, [[kx, 46, d + 2], [kx, 60, d + 14]], P.timberMidFlat, 1, 'timber');
  }
  for (let dz = 0; dz <= 15; dz += 1) {
    const ry = 67 - Math.floor(dz * 0.45);
    clampBox(g, 50, ry - 1, d + 1 + dz, 94, ry, d + 1 + dz, dz % 2 === 0 ? P.roofTile : P.roofTileAlt, 'tile');
  }

  // Front-left shuttered watch-window
  addWatchWindow(g, fFront, 'front', d, 38, 34, 7, 18, P, glassSpecs);

  // Exterior wooden clapper (竹梆) & brass nightwatch gong (铜锣) rack on front-right wall (x = 96..118)
  clampBox(g, 96, 18, d + 2, 98, 50, d + 4, P.timberDarkFlat, 'timber');
  clampBox(g, 116, 18, d + 2, 118, 50, d + 4, P.timberDarkFlat, 'timber');
  clampBox(g, 94, 48, d + 2, 120, 50, d + 5, P.timberMidFlat, 'timber');
  clampBox(g, 94, 20, d + 2, 120, 22, d + 4, P.timberMidFlat, 'timber');
  // Suspended hammered brass gong disk (center x = 104, y = 37, z = d + 4)
  g.ellipsoid(104, 37, d + 4, 5.5, 5.5, 1.4, P.brassMid, 'forged_metal');
  g.ellipsoid(104, 37, d + 5, 2.2, 2.2, 1.0, P.brassBright, 'forged_metal');
  clampBox(g, 102, 43, d + 4, 102, 47, d + 4, P.shutterRed, 'fabric');
  clampBox(g, 106, 43, d + 4, 106, 47, d + 4, P.shutterRed, 'fabric');
  // Hanging bamboo watch-clapper & wooden mallet next to the gong
  clampBox(g, 112, 31, d + 4, 114, 44, d + 5, P.bambooClapper, 'timber');
  clampBox(g, 113, 45, d + 4, 113, 47, d + 4, P.shutterRed, 'fabric');

  // --- REAR (NORTH), LEFT (WEST) & RIGHT (EAST) SHUTTERED WATCH-WINDOWS ---
  addWatchWindow(g, fRear, 'rear', c, 95, 34, 8, 18, P, glassSpecs);
  addWatchWindow(g, fLeft, 'left', a, 61, 34, 8, 18, P, glassSpecs);
  addWatchWindow(g, fRight, 'right', b, 61, 34, 8, 18, P, glassSpecs);

  // West wall patrol-tally notice board (巡更牌)
  clampBox(g, a - 3, 30, 24, a - 1, 48, 36, P.timberDarkFlat, 'timber');
  clampBox(g, a - 3, 32, 26, a - 2, 46, 34, P.wallPlasterWarm, 'plaster');
  clampBox(g, a - 4, 48, 23, a - 1, 50, 37, P.roofTileFlat, 'tile');

  // =========================================================================
  // 4. EAST LEAN-TO FIREWOOD LOG SHED ALCOVE (x = 135..151, z = 28..92)
  // =========================================================================
  // Grounded stone shed floor & timber support posts
  clampBox(g, b + 1, 0, 26, 151, 8, 94, P.plinthStone, 'ashlar');
  for (const pz of [28, 60, 92]) {
    clampBox(g, 148, 9, pz - 1, 150, 44, pz + 1, P.timberDarkFlat, 'timber');
    clampBox(g, b + 1, 42, pz - 1, 150, 44, pz + 1, P.timberMidFlat, 'timber');
  }
  // Sloped lean-to clay-tile shed roof (x = 135..151, y = 44..56)
  for (let dx = 0; dx <= 16; dx += 1) {
    const ry = 56 - Math.floor(dx * 0.72);
    clampBox(g, b + 1 + dx, ry - 1, 25, b + 1 + dx, ry, 95, dx % 2 === 0 ? P.roofTile : P.roofTileAlt, 'tile');
  }
  // Stacked split-oak firewood logs with visible end-grain inside the shed alcove
  for (let ly = 10; ly <= 30; ly += 4) {
    for (let lz = 32; lz <= 54; lz += 4) {
      clampBox(g, b + 3, ly, lz, 145, ly + 2, lz + 2, P.timberPlank, 'timber');
      clampBox(g, 146, ly, lz, 146, ly + 2, lz + 2, P.logEndgrain, 'endgrain');
    }
  }
  // Timber chopping block & forged-iron hatchet on the south half of the shed
  clampBox(g, 140, 9, 72, 146, 18, 78, P.timberMidFlat, 'timber');
  clampBox(g, 141, 19, 73, 145, 19, 77, P.logEndgrain, 'endgrain');
  clampBox(g, 143, 20, 75, 144, 24, 78, P.ironMid, 'forged_metal');

  // =========================================================================
  // 5. BRICK CHARCOAL-STOVE CORNER HEARTH & TRUE HOLLOW CHIMNEY FLUE
  //    (STRICTLY HOLLOW FLUE - ZERO BAKED FIRE OR SMOKE!)
  // =========================================================================
  // Brick corner stove base & hearth hood inside NW interior (x = 34..54, z = 24..40, y = 10..36)
  clampBox(g, 34, grade, 24, 54, 35, 40, P.brickWarm, 'ashlar');
  clampBox(g, 33, 35, 24, 55, 37, 41, P.stoneTrim, 'ashlar');
  // Recessed dry brick firebox cavity facing south (x = 39..49, y = 13..26, z = 30..41)
  g.clearBox(39, 13, 30, 49, 26, 42);
  // Dry stone ash bed & forged-iron charcoal grate bars (zero painted fire!)
  clampBox(g, 39, 12, 30, 49, 12, 38, P.ashBed, 'soil');
  for (let gx = 40; gx <= 48; gx += 2) {
    clampBox(g, gx, 14, 31, gx, 14, 38, P.ironDark, 'forged_metal');
  }
  // Inner soot-darkened firebox lining
  clampBox(g, 39, 13, 29, 49, 26, 29, P.brickSoot, 'ashlar');
  // Vertical brick chimney stack rising through the north wall & roof to y = 123
  clampBox(g, 38, 10, 16, 50, CHIMNEY_TOP_Y - 4, 28, P.brickWarm, 'ashlar');
  // Projecting stone weather-collar where chimney exits roof (y = 92..94)
  clampBox(g, 36, 92, 14, 52, 94, 30, P.stoneTrim, 'ashlar');
  // Corbelled brick & stone chimney crown (y = 119..123)
  clampBox(g, 36, CHIMNEY_TOP_Y - 4, 14, 52, CHIMNEY_TOP_Y - 2, 30, P.brickDark, 'ashlar');
  clampBox(g, 37, CHIMNEY_TOP_Y - 1, 15, 51, CHIMNEY_TOP_Y, 29, P.stoneTrim, 'ashlar');

  // Interior watchman furnishings: warm oak bunk bench, patrol log desk, boot-drying rack
  clampBox(g, 98, grade + 1, 28, 124, grade + 9, 44, P.timberMidFlat, 'timber');
  clampBox(g, 100, grade + 10, 30, 122, grade + 10, 42, P.shutterRed, 'fabric');
  // Patrol log desk & stool along south-east interior
  clampBox(g, 102, grade + 1, 76, 124, grade + 12, 92, P.timberDarkFlat, 'timber');
  g.clearBox(105, grade + 1, 79, 121, grade + 10, 89);
  clampBox(g, 108, grade + 13, 81, 118, grade + 13, 87, P.wallPlasterWarm, 'plaster');
  // Boot-drying rack near the brick stove
  clampBox(g, 60, grade + 1, 28, 76, grade + 10, 32, P.timberMidFlat, 'timber');
  g.clearBox(62, grade + 2, 28, 74, grade + 8, 32);

  // =========================================================================
  // 6. PITCHED GABLE CLAY-TILE ROOF WITH RIDGE FINIALS (y = 78..112)
  // =========================================================================
  const over = 8;
  const rx0 = a - over;
  const rx1 = b + over;
  const rz0 = c - over;
  const rz1 = d + over;
  const rcz = Math.round((c + d) * 0.5);
  const halfSpanZ = (d - c) * 0.5 + over;
  const roofRise = 31; // peaks at y = 78 + 31 = 109

  // Exposed dark oak rafter tails under north & south eaves
  for (let x = rx0 + 4; x <= rx1 - 4; x += 6) {
    clampBox(g, x, plate - 2, rz0 + 2, x + 1, plate - 1, c, P.timberDarkFlat, 'timber');
    clampBox(g, x, plate - 2, d, x + 1, plate - 1, rz1 - 2, P.timberDarkFlat, 'timber');
  }

  // Gable triangular timber-and-plaster infill on west (x = a) and east (x = b) ends
  for (let z = c; z <= d; z += 1) {
    const v = Math.abs(z - rcz) / halfSpanZ;
    const h = plate + Math.round(roofRise * Math.max(0, 1 - v));
    clampBox(g, a, plate, z, a + 4, h - 1, z, P.wallPlaster, 'plaster');
    clampBox(g, b - 4, plate, z, b, h - 1, z, P.wallPlaster, 'plaster');
    if (Math.abs(z - rcz) % 12 === 0) {
      clampBox(g, a - 1, plate, z, a, h - 1, z, P.timberDarkFlat, 'timber');
      clampBox(g, b, plate, z, b + 1, h - 1, z, P.timberDarkFlat, 'timber');
    }
  }

  // Main pitched clay-tile roof slopes
  for (let z = rz0; z <= rz1; z += 1) {
    const v = Math.abs(z - rcz) / halfSpanZ;
    const h = plate + Math.round(roofRise * Math.max(0, 1 - v));
    for (let x = rx0; x <= rx1; x += 1) {
      const rib = Math.floor(x / 4) % 2 === 0 ? 1 : 0;
      clampBox(g, x, Math.max(plate, h - 2), z, x, h + rib, z, rib ? P.roofTile : P.roofTileAlt, 'tile');
    }
  }
  // Terracotta ridge spine & upturned brass civic ridge finials (y = 109..115)
  clampBox(g, rx0, plate + roofRise, rcz - 2, rx1, plate + roofRise + 2, rcz + 2, P.ridgeTerracotta, 'tile');
  for (const fx of [rx0 + 2, Math.round((rx0 + rx1) * 0.5), rx1 - 2]) {
    clampBox(g, fx - 1, plate + roofRise + 3, rcz - 1, fx + 1, plate + roofRise + 5, rcz + 1, P.brassMid, 'forged_metal');
    clampBox(g, fx, plate + roofRise + 6, rcz, fx, plate + roofRise + 7, rcz, P.brassBright, 'forged_metal');
  }

  // =========================================================================
  // 7. HANGING RED WATCH-LANTERNS & NIGHTWATCH PENNANTS (`clothParts`)
  // =========================================================================
  // Front-left & front-right hanging red oil lanterns flanking the main watch portal
  clampBox(g, 50, 56, d + 1, 50, 57, d + 10, P.ironDark, 'forged_metal');
  addRedWatchLantern(g, 50, 56, d + 9, P, glassSpecs, 'front');
  clampBox(g, 92, 56, d + 1, 92, 57, d + 10, P.ironDark, 'forged_metal');
  addRedWatchLantern(g, 92, 56, d + 9, P, glassSpecs, 'front');
  // West street-corner hanging red watch-lantern
  clampBox(g, a - 10, 58, 42, a - 1, 59, 42, P.ironDark, 'forged_metal');
  addRedWatchLantern(g, a - 9, 58, 42, P, glassSpecs, 'left');

  // Nightwatch heraldic pennant & lantern banner (`clothParts`) on front and west eaves
  clampBox(g, 38, 76, d + 1, 38, 77, d + 12, P.ironDark, 'forged_metal');
  clothSpecs.push({
    pos: [38, 66, d + 11.2],
    size: [0.52, 1.24],
    tint: P.pennantCrimson,
    pin: 'top',
    amplitude: 0.05,
  });
  clampBox(g, a - 11, 76, 80, a - 1, 77, 80, P.ironDark, 'forged_metal');
  clothSpecs.push({
    pos: [a - 10.2, 66, 80],
    size: [0.52, 1.18],
    rotation: [0, Math.PI * 0.5, 0],
    tint: P.pennantGold,
    pin: 'top',
    amplitude: 0.05,
  });

  // Re-assert clear south doorway and TRUE HOLLOW UNOBSTRUCTED CHIMNEY FLUE (y = 16..127)!
  g.clearBox(58, grade + 1, d - 6, 85, 54, d + 6);
  g.clearBox(41, 16, 19, 47, DIM_Y - 1, 25);

  // =========================================================================
  // 8. LOCAL WORLD-SPACE MAPPING FOR `glassPanes` & `clothParts`
  // =========================================================================
  const { minVX, minVY, minVZ, maxVX, maxVZ } = measureOccupiedBounds(g);
  const cx = (minVX + maxVX + 1) * 0.5;
  const cz = (minVZ + maxVZ + 1) * 0.5;
  const local = (x, y, z) =>
    Object.freeze([
      r4((x - cx) * VOXEL_SIZE),
      r4((y - minVY) * VOXEL_SIZE),
      r4((z - cz) * VOXEL_SIZE),
    ]);

  const glassPanes = Object.freeze(
    glassSpecs.map((gs) => {
      const side = gs.face === 'left' || gs.face === 'right';
      const sign = gs.face === 'left' || gs.face === 'rear' ? -1 : 1;
      const vx = side ? gs.plane + sign * gs.d : gs.u;
      const vz = side ? gs.u : gs.plane + sign * gs.d;
      const pane = {
        position: local(vx, gs.v, vz),
        size: Object.freeze(gs.size),
        tint: gs.tint,
      };
      if (side) {
        pane.rotation = Object.freeze([0, r4(Math.PI * 0.5), 0]);
      }
      return Object.freeze(pane);
    })
  );

  const clothParts = Object.freeze(
    clothSpecs.map((cs, idx) => {
      const part = {
        position: local(cs.pos[0], cs.pos[1], cs.pos[2]),
        size: Object.freeze(cs.size),
        tint: cs.tint,
        pin: cs.pin,
        amplitude: cs.amplitude,
        phase: r3(idx * 0.85),
      };
      if (cs.rotation) {
        part.rotation = Object.freeze(cs.rotation.map((v) => r4(v)));
      }
      return Object.freeze(part);
    })
  );

  const handle = finish(entryId, g, ctx, {
    facadePlan,
    interiorMeta,
    glassPanes,
    clothParts,
    groundOffsetY: 0,
  });
  handle.kineticParts = kineticParts;
  handle.furnishingMeta = furnishingMeta;
  handle.interactionSockets = interactionSockets;
  handle.atomicSpec = atomicSpec;
  handle.roomKit = roomKit;
  return handle;
}

export const kineticParts = Object.freeze([]);

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_nightwatch_entry',
    role: 'enter_nightwatch_booth',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 3.5 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.625, z: 2.3125 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 4.1 }) }),
  }),
  Object.freeze({
    id: 'sock_nightwatch_stove',
    role: 'warm_at_watch_stove',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -1.0, y: 0.625, z: 0.0 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -1.8, y: 1.0, z: -0.6 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -0.6, y: 0.625, z: 0.4 }) }),
  }),
]);

export const furnishingMeta = Object.freeze({
  id: entryId,
  category: 'building',
  placement: 'floor',
  footprintM: Object.freeze([9.25, 7.75]),
  heightM: 7.688,
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'nightwatch_booth_door',
      kind: 'door',
      socket: 'sock_nightwatch_entry',
      at: Object.freeze([0, 0.625, 2.3125]),
    }),
    Object.freeze({
      id: 'nightwatch_stove_station',
      kind: 'station',
      domain: 'cooking',
      socket: 'sock_nightwatch_stove',
      at: Object.freeze([-1.8, 1.0, -0.6]),
    }),
  ]),
});

export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[9.25,7.688,7.75],"options":["plan_primary","plan_alt"]},{"id":"entry_door","kind":"door","at":[0,0.625,2.3125],"yaw":0,"sizeM":[1.5,2.25,0.5],"options":["booth_door"]},{"id":"finish_trim","kind":"wall","at":[0,0.625,0],"yaw":0,"sizeM":[1.5,1.5,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"nightwatch_shelter_room","floorId":0,"kind":"shelter","x":0,"z":0,"hx":3.25,"hz":2.3125,"floorY":0.625,"ceiling":4}],"connectors":[],"targets":[{"id":"shelter_target","kind":"room","at":[0,0.625,0]}],"parts":[{"id":"entry_door","roomId":"nightwatch_shelter_room"},{"id":"finish_trim","roomId":"nightwatch_shelter_room"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"nightwatch_shelter_room","floorId":0,"kind":"shelter","x":0,"z":0,"hx":3.125,"hz":2.3125,"floorY":0.625,"ceiling":4}],"connectors":[],"targets":[{"id":"shelter_target","kind":"room","at":[0.25,0.625,0]}],"parts":[{"id":"entry_door","roomId":"nightwatch_shelter_room"},{"id":"finish_trim","roomId":"nightwatch_shelter_room"}]},{"id":"booth_door","kind":"door","frame":"timber_arch","sizeM":[1.5,2.25,0.5]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

export default Object.freeze({
  entryId,
  facadePlan,
  interiorMeta,
  spec,
  kineticParts,
  interactionSockets,
  furnishingMeta,
  atomicSpec,
  roomKit,
  build,
});

const _ROOMKIT_FLOORS = Object.freeze([0]);
export function build(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? args[0] : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const handle = args[0] === ctx ? _buildRoomKitBase(entryId, ctx) : _buildRoomKitBase(...args);
  if (handle && typeof handle === 'object') {
    const layout = ctx?.layout;
    const variantKey = layout?.variantKey ?? null;
    const altPlan = (layout?.planId === 'plan_alt') || (Array.isArray(layout?.slots) && layout.slots.some((s) => s?.id === 'plan' && s?.variantId === 'plan_alt'));
    const altTrim = Array.isArray(layout?.slots) && layout.slots.some((s) => s?.id === "finish_trim" && s?.variantId === "trim_weathered");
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
    handle.interiorMeta = Object.freeze({ ...prevMeta, variantKey, floors });
    if (!handle.roomKit) handle.roomKit = roomKit;
    if (!handle.atomicSpec) handle.atomicSpec = atomicSpec;
    if (!handle.interactionSockets) handle.interactionSockets = interactionSockets;
    if (!handle.furnishingMeta) handle.furnishingMeta = furnishingMeta;
  }
  return handle;
}
export const buildVisual = build;
