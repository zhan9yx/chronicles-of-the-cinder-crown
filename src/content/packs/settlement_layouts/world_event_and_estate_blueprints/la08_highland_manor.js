/**
 * @file src/content/packs/settlement_layouts/world_event_and_estate_blueprints/la08_highland_manor.js
 * Skill 15 Mastercraft standalone building module for LA08 World Event and Estate Blueprints:
 * `c9_blp_highland_hearth_manor` (高原石暖炉庄 / Highland Hearth Manor).
 *
 * Two-story thick granite-quoin highland manor built against mountain gales, featuring:
 * - Monumental twin-flue masonry fireplace and chimney breast rising through both stories
 *   with TWO true hollow vertical flue shafts (interiorMeta.flueChannels)
 * - Snow-shedding firewood loggia porch with stacked cordwood bays and bronze wind-lanterns
 * - Steep dark-slate gable roof with frost-dusted eaves, heavy timber trusses, and dormers
 * - Deep-set mullioned storm windows with dressed granite sills, lintels, and timber shutters
 * - Walkable two-story interior: ground great hearth hall, carved timber staircase,
 *   second-floor hearth-warmed solar, and highland bedrooms
 */

import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c9_blp_highland_hearth_manor';

const VOXEL_M = 1 / 16;
const DIM_X = 212;
const DIM_Y = 162;
const DIM_Z = 160;

// Outer grounded granite plinth bounds X=4..207 (12.75m), Z=4..155 (9.50m)
const PLINTH_X0 = 4;
const PLINTH_X1 = 207;
const PLINTH_Z0 = 4;
const PLINTH_Z1 = 155;
const ORIGIN_X = (PLINTH_X0 + PLINTH_X1 + 1) * 0.5; // 106
const ORIGIN_Z = (PLINTH_Z0 + PLINTH_Z1 + 1) * 0.5; // 80

const GRADE = 8;
const FLOOR2_Y = 64;
const PLATE = 112;

// Main manor structural wall planes
const A = 20;
const B = 192;
const C = 22;
const D = 128;
const MAIN_CX = 106;
const MAIN_CZ = 75;

// Twin hollow flue shaft bounds (100% open vertical shafts from hearth throat to chimney crown)
const WEST_FLUE = Object.freeze({ x0: 91, y0: 14, z0: 14, x1: 97, y1: 155, z1: 20 });
const EAST_FLUE = Object.freeze({ x0: 115, y0: 14, z0: 14, x1: 121, y1: 155, z1: 20 });

export const facadePlan = Object.freeze({
  a: A,
  b: B,
  c: C,
  d: D,
  grade: GRADE,
  plate: PLATE,
});

const round4 = (n) => Math.round(n * 10000) / 10000;

function localPos(x, y, z) {
  return [
    round4((x - ORIGIN_X) * VOXEL_M),
    round4(y * VOXEL_M),
    round4((z - ORIGIN_Z) * VOXEL_M),
  ];
}

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  storyHeightsMeters: Object.freeze([
    round4((FLOOR2_Y - GRADE) * VOXEL_M),
    round4((PLATE - FLOOR2_Y) * VOXEL_M),
  ]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'snow_firewood_loggia_porch',
      name: 'Snow-Shedding Firewood Loggia Porch',
      floor: 0,
      boundsVoxels: Object.freeze({ x0: 24, y0: 9, z0: 129, x1: 188, y1: 54, z1: 151 }),
    }),
    Object.freeze({
      id: 'ground_great_hearth_hall',
      name: 'Ground Great Hearth Hall',
      floor: 0,
      boundsVoxels: Object.freeze({ x0: 26, y0: 9, z0: 28, x1: 186, y1: 59, z1: 122 }),
    }),
    Object.freeze({
      id: 'upper_hearth_warmed_solar',
      name: 'Second-Floor Hearth-Warmed Solar',
      floor: 1,
      boundsVoxels: Object.freeze({ x0: 66, y0: 64, z0: 28, x1: 146, y1: 111, z1: 122 }),
    }),
    Object.freeze({
      id: 'upper_west_highland_bedroom',
      name: 'West Highland Bedroom',
      floor: 1,
      boundsVoxels: Object.freeze({ x0: 26, y0: 64, z0: 28, x1: 63, y1: 111, z1: 122 }),
    }),
    Object.freeze({
      id: 'upper_east_highland_bedroom',
      name: 'East Highland Bedroom',
      floor: 1,
      boundsVoxels: Object.freeze({ x0: 149, y0: 64, z0: 28, x1: 186, y1: 111, z1: 122 }),
    }),
  ]),
  stairs: Object.freeze([
    Object.freeze({
      id: 'west_great_hall_staircase',
      fromFloor: 0,
      toFloor: 1,
      boundsVoxels: Object.freeze({ x0: 28, y0: 9, z0: 76, x1: 46, y1: 64, z1: 118 }),
      direction: '-z',
    }),
  ]),
  doors: Object.freeze([
    Object.freeze({
      id: 'front_loggia_entry_arch',
      face: 'front',
      floor: 0,
      clearWidthMeters: round4(42 * VOXEL_M),
      clearHeightMeters: round4(49 * VOXEL_M),
      boundsVoxels: Object.freeze({ x0: 85, y0: 9, z0: 146, x1: 126, y1: 57, z1: 155 }),
    }),
    Object.freeze({
      id: 'front_manor_main_portal',
      face: 'front',
      floor: 0,
      clearWidthMeters: round4(42 * VOXEL_M),
      clearHeightMeters: round4(49 * VOXEL_M),
      boundsVoxels: Object.freeze({ x0: 85, y0: 9, z0: 122, x1: 126, y1: 57, z1: 129 }),
    }),
    Object.freeze({
      id: 'rear_woodyard_service_door',
      face: 'rear',
      floor: 0,
      clearWidthMeters: round4(22 * VOXEL_M),
      clearHeightMeters: round4(38 * VOXEL_M),
      boundsVoxels: Object.freeze({ x0: 44, y0: 9, z0: 21, x1: 65, y1: 46, z1: 28 }),
    }),
    Object.freeze({
      id: 'upper_west_bedroom_door',
      face: 'interior',
      floor: 1,
      clearWidthMeters: round4(20 * VOXEL_M),
      clearHeightMeters: round4(34 * VOXEL_M),
      boundsVoxels: Object.freeze({ x0: 63, y0: 64, z0: 54, x1: 66, y1: 97, z1: 73 }),
    }),
    Object.freeze({
      id: 'upper_east_bedroom_door',
      face: 'interior',
      floor: 1,
      clearWidthMeters: round4(20 * VOXEL_M),
      clearHeightMeters: round4(34 * VOXEL_M),
      boundsVoxels: Object.freeze({ x0: 146, y0: 64, z0: 54, x1: 149, y1: 97, z1: 73 }),
    }),
  ]),
  flueChannels: Object.freeze([
    Object.freeze({
      id: 'west_hearth_flue',
      boundsVoxels: WEST_FLUE,
      hearthFloors: Object.freeze([0, 1]),
    }),
    Object.freeze({
      id: 'east_hearth_flue',
      boundsVoxels: EAST_FLUE,
      hearthFloors: Object.freeze([0, 1]),
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '高原石暖炉庄',
  nameEn: 'Highland Hearth Manor',
  category: 'building',
  baseClass: 'ArchitecturalBuildingBase',
  polityId: 'marches_ironthorn',
  blueprintGroup: 'pastoral_estate_manor',
  paletteKey: 'highland_granite',
  rarityTier: 3,
  familyId: 'fam_c9_estate_manor',
  variantId: 'highland_hearth_manor',
  silhouetteType: 'highland_hearth_manor',
  stories: 2,
  footprintW: 12.75,
  footprintD: 9.5,
  wallHeightM: 7.0,
  totalHeightM: 9.6875,
  doorClearWidthM: 2.625,
  doorClearHeightM: 3.0625,
  voxelSizeMeters: VOXEL_M,
  gridDims: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
});

function shiftHex(hex, delta) {
  const r = Math.max(0, Math.min(255, ((hex >> 16) & 255) + delta));
  const g = Math.max(0, Math.min(255, ((hex >> 8) & 255) + delta));
  const b = Math.max(0, Math.min(255, (hex & 255) + delta));
  return (r << 16) | (g << 8) | b;
}

// Broad-course highland granite ashlar painter for clean greedy meshing
function makeGraniteAshlarPainter(hex) {
  const tones = [shiftHex(hex, -14), hex, shiftHex(hex, 12)];
  return (x, y, z) => {
    const course = Math.floor(y / 8);
    const block = Math.floor((x + z + (course % 2) * 10) / 20);
    return tones[((block * 3 + course) % 3 + 3) % 3];
  };
}

// Steep dark alpine slate roof tile painter with crisp layered courses
function makeSlateRoofPainter(hex) {
  const dark = shiftHex(hex, -12);
  const mid = hex;
  const light = shiftHex(hex, 14);
  return (x, y, z) => {
    const row = Math.floor(y / 3) % 2;
    const col = Math.floor((x + z + row * 4) / 8) % 3;
    return col === 0 ? dark : col === 1 ? mid : light;
  };
}

// Ironstone chimney masonry painter with subtle smoke-darkened upper crown
function makeChimneyStonePainter(baseHex, sootHex) {
  const a = shiftHex(baseHex, -12);
  const b = baseHex;
  const c = shiftHex(baseHex, 12);
  return (x, y, z) => {
    if (y > 142 && ((x + z + y) % 5 === 0)) return sootHex;
    const course = Math.floor(y / 5);
    const block = Math.floor((x + z + (course % 2) * 6) / 12);
    const idx = ((block * 5 + course) % 3 + 3) % 3;
    return idx === 0 ? a : idx === 1 ? b : c;
  };
}

function makePainters() {
  return {
    // Grounded highland granite plinth & battered base
    plinthDark: makeGraniteAshlarPainter(0x3a424d),
    plinthMid: makeGraniteAshlarPainter(0x47505d),
    plinthCap: 0x6c7684,

    // Thick highland granite walls, dressed quoins, cornices, mortar
    graniteWall: makeGraniteAshlarPainter(0x5a6370),
    graniteUpper: makeGraniteAshlarPainter(0x66707e),
    quoinLight: 0x828c99,
    quoinMid: 0x727c8a,
    corniceStone: 0x909aa6,
    mortarDeep: 0x333a44,

    // Chimney ironstone & warm hearth masonry
    chimneyStone: makeChimneyStonePainter(0x525a66, 0x2a2d33),
    hearthBrick: makeChimneyStonePainter(0x7a4c3b, 0x342826),
    hearthSoot: 0x262428,
    mantelStone: 0x7a838f,

    // Steep dark alpine slate roof & highland frost accents
    slateRoof: makeSlateRoofPainter(0x2e3744),
    slateRidge: 0x455060,
    frostLight: 0xdce4ee,
    frostShade: 0xc2cddb,

    // Heavy highland timber trusses, beams, shutters, planks
    timberDark: 0x3e2d20,
    timberMid: 0x563f2c,
    timberBeam: paint('timber', 0x644933),
    plankFloor: 0x70533a,
    plankLight: 0x876749,
    shutterPine: 0x384d42,

    // Seasoned firewood stacks
    logBark: 0x4b3625,
    logEndLight: 0xc99f6b,
    logEndMid: 0xb08450,

    // Forged wrought iron & bronze wind-lanterns
    ironDark: 0x2a2e34,
    bronze: 0xb07c3e,
    bronzeBright: 0xd69f58,
    copperDark: 0x6e4f35,

    // Emissive hearth fire & wind-lantern glow
    hearthCore: 0xff8d2e,
    hearthFlame: 0xffc654,
    lanternGlow: 0xffe08a,

    // Highland clan wool textiles, banners, rugs, and books
    clanCrimson: 0x8f2d2d,
    clanPine: 0x2e5945,
    clanOchre: 0xc48f3b,
    woolCream: 0xd6cebc,
    furPelt: 0x7b6959,
    bookNavy: 0x2f4363,
    bookBurgundy: 0x6e2b36,
  };
}

// Stamp a deep-set highland mullioned window with dressed granite sill, hood lintel, mullions, shutters, and glass pane
function stampMullionedWindow(g, face, plane, uCenter, y0, halfW, height, P, glassPanes, opts = {}) {
  const wf = wallFrame(g, face, plane);
  const { shutters = true, tint = 0xffe09c, snowOnSill = false } = opts;
  const side = face === 'left' || face === 'right';
  const sign = face === 'left' || face === 'rear' ? -1 : 1;

  // Clear deep stone embrasure through the 6-voxel thick wall
  const p0 = side ? [plane - sign * 6, y0, uCenter - halfW] : [uCenter - halfW, y0, plane - sign * 6];
  const p1 = side ? [plane + sign * 2, y0 + height, uCenter + halfW] : [uCenter + halfW, y0 + height, plane + sign * 2];
  g.clearBox(
    Math.min(p0[0], p1[0]), Math.min(p0[1], p1[1]), Math.min(p0[2], p1[2]),
    Math.max(p0[0], p1[0]), Math.max(p0[1], p1[1]), Math.max(p0[2], p1[2]),
  );

  // Recessed interior stone reveal & warm glowing leaded glass backdrop
  wf(uCenter - halfW, y0, -5, uCenter + halfW, y0 + height, -5, P.timberDark);
  // Central vertical stone mullion & horizontal transom (recessed -2..-1)
  wf(uCenter - 1, y0, -3, uCenter + 1, y0 + height, -1, P.quoinLight);
  const transomY = y0 + Math.round(height * 0.56);
  wf(uCenter - halfW, transomY, -3, uCenter + halfW, transomY + 1, -1, P.quoinLight);
  // Secondary slender timber glazing bars
  if (halfW >= 8) {
    wf(uCenter - Math.round(halfW * 0.5), y0, -3, uCenter - Math.round(halfW * 0.5), y0 + height, -2, P.timberDark);
    wf(uCenter + Math.round(halfW * 0.5), y0, -3, uCenter + Math.round(halfW * 0.5), y0 + height, -2, P.timberDark);
  }

  // Dressed granite jamb blocks (+2 relief)
  for (let dy = 0; dy <= height; dy += 4) {
    const jw = (dy % 8 === 0) ? 3 : 2;
    wf(uCenter - halfW - jw, y0 + dy, -1, uCenter - halfW - 1, Math.min(y0 + height, y0 + dy + 3), 2, P.quoinLight);
    wf(uCenter + halfW + 1, y0 + dy, -1, uCenter + halfW + jw, Math.min(y0 + height, y0 + dy + 3), 2, P.quoinLight);
  }

  // Heavy projecting granite sill (+3 relief) & drip corbels
  wf(uCenter - halfW - 3, y0 - 2, -2, uCenter + halfW + 3, y0 - 1, 3, P.corniceStone);
  wf(uCenter - halfW - 2, y0 - 4, 0, uCenter - halfW, y0 - 3, 2, P.quoinMid);
  wf(uCenter + halfW, y0 - 4, 0, uCenter + halfW + 2, y0 - 3, 2, P.quoinMid);
  if (snowOnSill) {
    wf(uCenter - halfW - 2, y0, 1, uCenter + halfW + 2, y0, 3, P.frostLight);
  }

  // Projecting granite lintel & weathered hood molding (+3 relief)
  wf(uCenter - halfW - 3, y0 + height + 1, -1, uCenter + halfW + 3, y0 + height + 3, 3, P.quoinLight);
  wf(uCenter - halfW - 4, y0 + height + 4, 0, uCenter + halfW + 4, y0 + height + 5, 4, P.corniceStone);
  // Central keystone accent
  wf(uCenter - 2, y0 + height + 1, 1, uCenter + 2, y0 + height + 6, 4, P.corniceStone);

  // Heavy pine storm shutters with wrought-iron hinge straps
  if (shutters) {
    const sw = Math.min(6, Math.max(4, Math.floor(halfW * 0.65)));
    for (const s of [-1, 1]) {
      const su0 = s < 0 ? uCenter - halfW - 3 - sw : uCenter + halfW + 4;
      const su1 = s < 0 ? uCenter - halfW - 4 : uCenter + halfW + 3 + sw;
      wf(su0, y0, 1, su1, y0 + height, 2, P.shutterPine);
      wf(su0, y0 + 3, 2, su1, y0 + 4, 3, P.ironDark, 'forged_metal');
      wf(su0, y0 + height - 4, 2, su1, y0 + height - 3, 3, P.ironDark, 'forged_metal');
    }
  }

  // Register translucent glass pane
  const paneDepth = plane - sign * 3.5;
  const cx = side ? paneDepth : uCenter;
  const cz = side ? uCenter : paneDepth;
  const cy = y0 + height * 0.5;
  const rotY = face === 'front' ? 0 : face === 'rear' ? Math.PI : face === 'right' ? Math.PI * 0.5 : -Math.PI * 0.5;
  glassPanes.push({
    position: localPos(cx, cy, cz),
    rotation: [0, rotY, 0],
    size: [round4((halfW * 2 + 1) * VOXEL_M), round4((height + 1) * VOXEL_M)],
    tint,
  });
}

// Stamp a bronze highland wind-lantern hanging from a wrought-iron wall bracket
function stampBronzeWindLantern(g, cx, cy, cz, P) {
  // Top bronze cap & mounting ring
  g.box(cx - 2, cy + 5, cz - 2, cx + 2, cy + 6, cz + 2, P.bronze, 'forged_metal');
  g.box(cx - 1, cy + 7, cz - 1, cx + 1, cy + 8, cz + 1, P.bronzeBright, 'forged_metal');
  // Warm glowing glass lantern core
  g.box(cx - 1, cy + 1, cz - 1, cx + 1, cy + 4, cz + 1, P.lanternGlow, 'emissive_lamp');
  // Corner bronze ribs
  for (const dx of [-2, 2]) {
    for (const dz of [-2, 2]) {
      g.box(cx + dx, cy, cz + dz, cx + dx, cy + 5, cz + dz, P.bronze, 'forged_metal');
    }
  }
  // Bottom bronze finial dish
  g.box(cx - 2, cy - 1, cz - 2, cx + 2, cy, cz + 2, P.bronze, 'forged_metal');
  g.box(cx, cy - 2, cz, cx, cy - 2, cz, P.bronzeBright, 'forged_metal');
}

// Stamp a neatly stacked seasoned cordwood rack (firewood logs with cut pale endgrain)
function stampFirewoodStack(g, x0, x1, y0, y1, z0, z1, P) {
  // Timber end-stanchions & raised frost-free sleepers
  g.box(x0, y0, z0, x0 + 1, y1 + 2, z1, P.timberDark);
  g.box(x1 - 1, y0, z0, x1, y1 + 2, z1, P.timberDark);
  g.box(x0, y0, z0, x1, y0 + 1, z1, P.timberMid);
  // Horizontal cordwood logs oriented along Z so pale endgrain faces front/rear
  for (let ly = y0 + 2; ly <= y1; ly += 3) {
    const stagger = ((ly - y0) % 6 === 0) ? 0 : 1;
    for (let lx = x0 + 2 + stagger; lx <= x1 - 3; lx += 3) {
      g.box(lx, ly, z0 + 1, lx + 1, ly + 1, z1 - 1, P.logBark);
      const endCol = (lx + ly) % 2 === 0 ? P.logEndLight : P.logEndMid;
      g.box(lx, ly, z1, lx + 1, ly + 1, z1, endCol);
      g.box(lx, ly, z0, lx + 1, ly + 1, z0, endCol);
    }
  }
}

// Stamp the monumental twin-flue highland granite fireplace & chimney breast (Z=8..34, X=82..130, Y=0..154)
function stampTwinFlueChimney(g, P) {
  // 1. Grounded granite chimney base & battered lower breast (Y=0..64)
  g.box(82, 0, 8, 130, 12, 34, P.plinthDark);
  g.box(84, 13, 9, 128, 63, 30, P.chimneyStone);
  // Dressed granite corner quoins on the exterior chimney breast
  for (let y = 12; y <= 136; y += 6) {
    const wide = (y % 12 === 0);
    const qW = wide ? 4 : 2;
    const xL = y < 68 ? 83 : y < 114 ? 85 : 87;
    const xR = y < 68 ? 129 : y < 114 ? 127 : 125;
    const zBack = y < 68 ? 7 : y < 114 ? 8 : 10;
    g.box(xL, y, zBack, xL + qW, Math.min(140, y + 4), zBack + 3, P.quoinLight);
    g.box(xR - qW, y, zBack, xR, Math.min(140, y + 4), zBack + 3, P.quoinLight);
  }
  // Stepped mid-height chimney shoulders (Y=64..112)
  g.box(85, 64, 10, 127, 112, 28, P.chimneyStone);
  g.box(83, 61, 6, 129, 64, 29, P.corniceStone);

  // Sculpted exterior masonry relief on the monumental rear chimney breast (central spine, twin flue ribs & drip courses)
  // Central twin-flue divider buttress spine projecting boldly (-3 voxels)
  g.box(103, 0, 6, 109, 64, 9, P.quoinMid);
  g.box(104, 65, 7, 108, 114, 10, P.quoinMid);
  // Flanking vertical flue-shaft pilaster ribs on West & East chimney bays
  for (const rx of [93, 117]) {
    g.box(rx, 13, 7, rx + 2, 60, 9, P.quoinLight);
    g.box(rx, 65, 8, rx + 2, 111, 10, P.quoinLight);
  }
  // Horizontal granite drip courses & weathering stringcourses across rear chimney face
  for (const hy of [14, 26, 38, 50]) {
    g.box(83, hy, 7, 129, hy + 1, 9, P.corniceStone);
  }
  for (const hy of [76, 88, 100]) {
    g.box(84, hy, 8, 128, hy + 1, 10, P.corniceStone);
  }
  // Forged iron tie-rod wall anchors on ground & 2nd-story chimney breast
  for (const [ax, ay, az] of [[94, 32, 6], [118, 32, 6], [94, 82, 7], [106, 82, 6], [118, 82, 7]]) {
    g.box(ax - 1, ay - 3, az, ax + 1, ay + 3, az + 1, P.ironDark, 'forged_metal');
    g.box(ax - 3, ay - 1, az, ax + 3, ay + 1, az + 1, P.ironDark, 'forged_metal');
  }

  // Upper chimney stack rising clear above steep slate roof ridge (Y=113..154)
  g.box(87, 113, 11, 125, 146, 26, P.chimneyStone);
  g.box(85, 111, 8, 127, 114, 27, P.corniceStone);
  // Corbelled twin-flue stone crown cap with wind-hood arches (Y=146..154)
  g.box(85, 146, 10, 127, 149, 27, P.quoinLight);
  g.box(86, 150, 11, 126, 152, 26, P.corniceStone);
  // Central stone divider fin between the two chimney pots
  g.box(103, 150, 11, 109, 154, 26, P.quoinLight);
  // Twin raised granite flue rims (west around X=91..97, east around X=115..121)
  g.box(88, 152, 12, 100, 154, 23, P.quoinLight);
  g.box(112, 152, 12, 124, 154, 23, P.quoinLight);
  // Frosted snow ledges on chimney shoulders
  g.box(84, 65, 7, 128, 65, 9, P.frostLight);
  g.box(86, 115, 9, 126, 115, 11, P.frostLight);

  // 2. Ground-Floor Monumental Great Twin-Hearth Fireplace (interior face Z=22..36, Y=9..44)
  g.box(86, GRADE + 1, 24, 126, 42, 34, P.hearthBrick);
  // Wide raised hearthstone apron extending into the Great Hall
  g.box(82, GRADE + 1, 34, 130, GRADE + 3, 42, P.plinthCap);
  // Heavy carved granite lintel & oak-and-granite mantel shelf
  g.box(84, 34, 26, 128, 37, 37, P.mantelStone);
  g.box(82, 38, 28, 130, 40, 39, P.timberDark);
  // Carve twin arched firebox chambers (West X=90..101, East X=111..122, Y=11..31)
  g.clearBox(90, 11, 22, 101, 31, 35);
  g.clearBox(111, 11, 22, 122, 31, 35);
  // Soot-blackened firebacks & glowing ember beds + stacked burning logs
  g.box(90, 11, 22, 101, 31, 22, P.hearthSoot);
  g.box(111, 11, 22, 122, 31, 22, P.hearthSoot);
  for (const [fx0, fx1] of [[91, 100], [112, 121]]) {
    g.box(fx0, 11, 24, fx1, 12, 31, P.hearthCore, 'emissive_lamp');
    g.box(fx0 + 1, 13, 25, fx1 - 1, 15, 29, P.timberDark);
    g.box(fx0 + 2, 14, 26, fx1 - 2, 17, 28, P.hearthFlame, 'emissive_lamp');
    // Wrought-iron andirons
    g.box(fx0, 11, 32, fx0, 16, 33, P.ironDark, 'forged_metal');
    g.box(fx1, 11, 32, fx1, 16, 33, P.ironDark, 'forged_metal');
  }
  // Highland bronze crest & crossed iron halberd motif above ground mantel
  g.box(102, 43, 31, 110, 52, 33, P.bronze, 'forged_metal');
  g.box(104, 45, 34, 108, 50, 34, P.clanCrimson);

  // 3. Second-Floor Solar Warm-Hearth Fireplace (interior face Z=22..32, Y=64..94)
  g.box(90, FLOOR2_Y, 24, 122, 92, 31, P.hearthBrick);
  g.box(88, FLOOR2_Y, 31, 124, FLOOR2_Y + 1, 36, P.plinthCap);
  g.box(88, 86, 25, 124, 89, 34, P.mantelStone);
  g.clearBox(94, FLOOR2_Y + 2, 23, 118, 84, 32);
  g.box(94, FLOOR2_Y + 2, 23, 118, 84, 23, P.hearthSoot);
  g.box(98, FLOOR2_Y + 2, 25, 114, FLOOR2_Y + 3, 29, P.hearthCore, 'emissive_lamp');
  g.box(101, FLOOR2_Y + 4, 26, 111, FLOOR2_Y + 6, 28, P.hearthFlame, 'emissive_lamp');

  // 4. Carve TWO 100% hollow vertical flue shafts from hearth throat through chimney crown
  g.clearBox(WEST_FLUE.x0, WEST_FLUE.y0, WEST_FLUE.z0, WEST_FLUE.x1, WEST_FLUE.y1, WEST_FLUE.z1);
  g.clearBox(EAST_FLUE.x0, EAST_FLUE.y0, EAST_FLUE.z0, EAST_FLUE.x1, EAST_FLUE.y1, EAST_FLUE.z1);
}

// Stamp the snow-shedding firewood loggia porch on the front facade (X=24..188, Z=128..153)
function stampFirewoodLoggiaPorch(g, P, clothParts) {
  // Stepped granite entry terrace & central frost-free entry stairs
  g.box(22, 0, 128, 190, GRADE, 153, P.plinthDark);
  g.box(22, GRADE, 128, 190, GRADE, 153, P.plinthCap);
  g.box(80, 0, 152, 132, 6, 155, P.plinthMid);
  g.box(82, 0, 154, 130, 3, 155, P.plinthCap);

  // Heavy granite porch piers (6 piers across X = 26, 56, 82, 130, 156, 186 at Z = 148..152)
  const pierXs = [26, 56, 82, 130, 156, 186];
  for (const px of pierXs) {
    const isEntryPier = (px === 82 || px === 130);
    const colTop = isEntryPier ? 58 : 52;
    // Broad granite plinth base
    g.box(px - 4, GRADE + 1, 146, px + 4, 22, 153, P.plinthMid);
    g.box(px - 5, 22, 145, px + 5, 23, 154, P.corniceStone);
    // Heavy chamfered highland oak column above stone pedestal
    g.box(px - 2, 24, 148, px + 2, colTop, 152, P.timberBeam);
    // Iron collar straps around column
    g.box(px - 3, 28, 147, px + 3, 29, 153, P.ironDark, 'forged_metal');
    g.box(px - 3, 46, 147, px + 3, 47, 153, P.ironDark, 'forged_metal');
    // Timber knee-braces supporting loggia header beam (kept clear of central portal X=85..126)
    for (let k = 0; k < 5; k += 1) {
      if (px !== 130) g.box(px - 3 - k, 46 + k, 149, px - 2 - k, 48 + k, 151, P.timberDark);
      if (px !== 82) g.box(px + 2 + k, 46 + k, 149, px + 3 + k, 48 + k, 151, P.timberDark);
      g.box(px - 1, 46 + k, 147 - k, px + 1, 48 + k, 148 - k, P.timberDark);
    }
  }

  // Low granite wind-parapet wall on outer loggia wings (X=26..80 and X=132..186)
  g.box(26, GRADE + 1, 148, 80, 19, 152, P.graniteWall);
  g.box(25, 20, 147, 81, 21, 153, P.corniceStone);
  g.box(132, GRADE + 1, 148, 186, 19, 152, P.graniteWall);
  g.box(131, 20, 147, 187, 21, 153, P.corniceStone);

  // Stacked seasoned firewood bays tucked under west & east snow-shedding loggia wings
  stampFirewoodStack(g, 31, 51, GRADE + 1, 34, 132, 144, P);
  stampFirewoodStack(g, 161, 181, GRADE + 1, 34, 132, 144, P);

  // Heavy loggia front lintel beams on west & east wings (Y=51..54) and raised entry lintel (Y=58..60)
  g.box(22, 51, 147, 84, 54, 153, P.timberDark);
  g.box(128, 51, 147, 190, 54, 153, P.timberDark);
  g.box(80, 58, 147, 132, 60, 153, P.timberDark);
  for (const px of pierXs) {
    const beamY = (px === 82 || px === 130) ? 58 : 51;
    g.box(px - 2, beamY, 128, px + 2, beamY + 2, 148, P.timberDark);
  }

  // Steep snow-shedding dark-slate porch roof (sloping from Z=128 Y=66 down to Z=155 Y=52 on wings)
  for (let dz = 0; dz <= 27; dz += 1) {
    const z = 128 + dz;
    const ry = Math.round(66 - (dz / 27) * 14);
    // West & east porch shed roofs
    g.box(21, ry - 1, z, 84, ry + 1, z, P.slateRoof);
    g.box(128, ry - 1, z, 191, ry + 1, z, P.slateRoof);
    // Exposed timber rafter tails underneath
    if (dz === 26 || dz === 27) {
      for (const rx of [24, 34, 44, 54, 64, 74, 138, 148, 158, 168, 178, 188]) {
        g.box(rx - 1, ry - 3, z, rx + 1, ry - 2, z, P.timberDark);
      }
    }
    // Frost-dusted snow band along lower eave edge
    if (dz >= 23 && dz <= 26) {
      g.box(22, ry + 2, z, 83, ry + 2, z, dz % 2 === 0 ? P.frostLight : P.frostShade);
      g.box(129, ry + 2, z, 190, ry + 2, z, dz % 2 === 0 ? P.frostLight : P.frostShade);
    }
  }

  // Central high-clearance pitched porch gable pediment over the main entry portal (X=80..132, Z=128..155, Y=58..73)
  for (let dy = 0; dy <= 15; dy += 1) {
    const inset = Math.round(dy * 1.6);
    const gx0 = 80 + inset;
    const gx1 = 132 - inset;
    if (gx0 > gx1) break;
    g.box(gx0, 58 + dy, 128, gx1, 59 + dy, 155, P.slateRoof);
    if (gx0 + 3 < gx1 - 3 && dy >= 2) {
      g.box(gx0 + 3, 58 + dy, 148, gx1 - 3, 58 + dy, 152, P.timberMid);
    }
    // Bargeboard timber trim at front gable face
    g.box(gx0, 58 + dy, 153, gx0 + 2, 59 + dy, 155, P.timberDark);
    g.box(gx1 - 2, 58 + dy, 153, gx1, 59 + dy, 155, P.timberDark);
  }
  // Clear central porch ceiling interior below Y=58 so walkthrough is 100% unobstructed
  g.clearBox(85, GRADE + 1, 128, 126, 57, 155);
  // Carved bronze highland hearth emblem in porch gable triangle
  g.box(102, 62, 152, 110, 68, 153, P.bronze, 'forged_metal');
  g.box(104, 64, 154, 108, 66, 154, P.hearthFlame, 'emissive_lamp');

  // Four hanging bronze wind-lanterns along the loggia porch
  for (const lx of [41, 82, 130, 171]) {
    const lz = (lx === 82 || lx === 130) ? 154 : 149;
    g.box(lx, 46, lz - 3, lx, 47, lz, P.ironDark, 'forged_metal');
    g.box(lx, 44, lz, lx, 47, lz, P.ironDark, 'forged_metal');
    stampBronzeWindLantern(g, lx, 36, lz, P);
  }

  // Highland Ironthorn clan wool banners flanking the entry piers & upper facade
  const bannerSpecs = [
    { x: 74, y: 38, z: 153.5, tint: P.clanCrimson, size: [0.56, 1.8] },
    { x: 138, y: 38, z: 153.5, tint: P.clanCrimson, size: [0.56, 1.8] },
    { x: 64, y: 92, z: D + 4.5, tint: P.clanPine, size: [0.52, 1.65] },
    { x: 148, y: 92, z: D + 4.5, tint: P.clanPine, size: [0.52, 1.65] },
  ];
  for (let i = 0; i < bannerSpecs.length; i += 1) {
    const bs = bannerSpecs[i];
    const zBar = Math.round(bs.z);
    g.box(bs.x - 4, bs.y + 14, zBar - 2, bs.x + 4, bs.y + 15, zBar, P.bronze, 'forged_metal');
    clothParts.push({
      position: localPos(bs.x, bs.y, bs.z),
      size: bs.size,
      tint: bs.tint,
      pin: 'top',
      amplitude: 0.055,
      phase: i * 1.25,
    });
  }
}

// Stamp cantilevered granite-and-timber 2nd-story oriel bay windows on Left (X=A) and Right (X=B) flanks
function stampFlankOrielBay(g, face, plane, zCenter, P, glassPanes) {
  const wf = wallFrame(g, face, plane);
  // Stepped granite support corbels (y = 58..67, projecting +1..+7)
  wf(zCenter - 14, 58, 0, zCenter + 14, 60, 2, P.quoinMid);
  wf(zCenter - 15, 61, 0, zCenter + 15, 63, 5, P.quoinLight);
  wf(zCenter - 16, 64, 0, zCenter + 16, 66, 7, P.corniceStone);
  // Heavy timber frame of projecting bay (y = 67..101, d = 1..7)
  wf(zCenter - 15, 67, 1, zCenter + 15, 73, 7, P.timberMid);
  wf(zCenter - 15, 74, 1, zCenter - 13, 100, 7, P.timberDark);
  wf(zCenter + 13, 74, 1, zCenter + 15, 100, 7, P.timberDark);
  wf(zCenter - 5, 74, 5, zCenter - 4, 100, 7, P.timberDark);
  wf(zCenter + 4, 74, 5, zCenter + 5, 100, 7, P.timberDark);
  wf(zCenter - 15, 88, 5, zCenter + 15, 89, 7, P.timberDark);
  // Recessed dark interior bay backing behind mullions
  wf(zCenter - 12, 74, 1, zCenter + 12, 99, 3, P.timberDark);
  // Mini slate hipped hood roof over the oriel bay (y = 101..108)
  for (let dy = 0; dy <= 7; dy += 1) {
    const out = Math.max(1, 8 - dy);
    const span = 16 - dy;
    wf(zCenter - span, 101 + dy, 0, zCenter + span, 101 + dy, out, P.slateRoof);
  }
  wf(zCenter - 15, 102, 6, zCenter + 15, 102, 8, P.frostLight);

  // Register outer glass pane on the oriel front
  const sign = face === 'left' ? -1 : 1;
  const rotY = face === 'right' ? Math.PI * 0.5 : -Math.PI * 0.5;
  glassPanes.push({
    position: localPos(plane + sign * 5.5, 87, zCenter),
    rotation: [0, rotY, 0],
    size: [round4(25 * VOXEL_M), round4(25 * VOXEL_M)],
    tint: 0xffdf99,
  });
}

// Stamp interior furnishings for Ground Great Hearth Hall and 2nd-Floor Solar & Bedrooms
function stampInteriorFurnishings(g, P) {
  // 1. Ground Floor: Stone flagstone border & highland wool hearth rug (X=78..134, Z=48..88)
  g.box(78, GRADE, 48, 134, GRADE, 88, P.clanCrimson);
  g.box(82, GRADE, 52, 130, GRADE, 84, P.clanOchre);
  g.box(86, GRADE, 56, 126, GRADE, 80, P.clanPine);

  // 2. Ground Floor: Heavy highland oak feast table & benches (X=76..136, Z=62..76)
  for (const lx of [80, 106, 132]) {
    g.box(lx - 1, GRADE + 1, 63, lx + 1, 20, 65, P.timberDark);
    g.box(lx - 1, GRADE + 1, 73, lx + 1, 20, 75, P.timberDark);
  }
  g.box(76, 21, 62, 136, 22, 76, P.plankLight);
  // Long benches flanking the table
  g.box(80, GRADE + 1, 54, 132, 15, 58, P.timberMid);
  g.box(80, GRADE + 1, 80, 132, 15, 84, P.timberMid);
  // Bronze candelabra & flagons on feast table
  for (const cx of [90, 122]) {
    g.box(cx - 1, 23, 68, cx + 1, 27, 70, P.bronze, 'forged_metal');
    g.box(cx, 28, 69, cx, 29, 69, P.lanternGlow, 'emissive_lamp');
  }

  // 3. Ground Floor: East side sideboard & stacked winter larder barrels (X=162..182, Z=40..108)
  g.box(168, GRADE + 1, 44, 184, 24, 72, P.timberDark);
  g.box(167, 25, 43, 184, 26, 73, P.plankLight);
  for (const bz of [84, 98]) {
    g.ellipsoid(176, 17, bz, 5, 7, 5, P.timberMid);
    g.box(171, 14, bz - 5, 181, 15, bz + 5, P.ironDark, 'forged_metal');
    g.box(171, 20, bz - 5, 181, 21, bz + 5, P.ironDark, 'forged_metal');
  }

  // 4. Ground Floor: Carved highland timber staircase along West wall (X=28..46, Z=76..118, Y=9..64)
  const stepCount = 19;
  for (let i = 0; i < stepCount; i += 1) {
    const sy = GRADE + 1 + i * 3;
    const sz = 116 - i * 2;
    g.box(28, sy, sz - 2, 45, Math.min(FLOOR2_Y - 1, sy + 2), sz, i % 2 === 0 ? P.timberMid : P.timberDark);
    if (i % 2 === 0) {
      g.box(46, sy, sz, 46, sy + 11, sz, P.timberDark);
    }
    g.box(45, sy + 12, sz - 2, 47, sy + 13, sz, P.plankLight);
  }
  // 2nd-floor stairwell safety balustrade
  g.box(47, FLOOR2_Y, 76, 48, FLOOR2_Y + 12, 118, P.plankLight);
  g.clearBox(47, FLOOR2_Y + 1, 78, 48, FLOOR2_Y + 10, 116);
  for (let bz = 80; bz <= 114; bz += 6) {
    g.box(47, FLOOR2_Y, bz, 48, FLOOR2_Y + 11, bz, P.timberDark);
  }

  // 5. Second Floor: Partition walls creating central Solar + West & East Highland Bedrooms
  g.box(64, FLOOR2_Y, 28, 65, PLATE - 1, 122, P.timberMid);
  g.box(147, FLOOR2_Y, 28, 148, PLATE - 1, 122, P.timberMid);
  // Open arched bedroom doorways matching interiorMeta.doors
  g.clearBox(63, FLOOR2_Y, 54, 66, 97, 73);
  g.clearBox(146, FLOOR2_Y, 54, 149, 97, 73);
  // Timber door lintels
  g.box(63, 98, 52, 66, 100, 75, P.timberDark);
  g.box(146, 98, 52, 149, 100, 75, P.timberDark);

  // 6. Second-Floor Hearth-Warmed Solar: writing desk, bookshelves, and wool rug
  g.box(82, FLOOR2_Y, 44, 130, FLOOR2_Y, 82, P.clanPine);
  g.box(86, FLOOR2_Y, 48, 126, FLOOR2_Y, 78, P.woolCream);
  // Estate charter writing desk & chair
  g.box(90, FLOOR2_Y + 1, 88, 122, FLOOR2_Y + 12, 102, P.timberDark);
  g.box(89, FLOOR2_Y + 13, 87, 123, FLOOR2_Y + 14, 103, P.plankLight);
  g.box(98, FLOOR2_Y + 15, 92, 110, FLOOR2_Y + 15, 98, P.woolCream);
  g.box(114, FLOOR2_Y + 15, 93, 116, FLOOR2_Y + 18, 95, P.bronzeBright, 'forged_metal');
  // Tall library bookcase against east partition wall
  g.box(136, FLOOR2_Y + 1, 84, 145, FLOOR2_Y + 34, 114, P.timberDark);
  g.clearBox(136, FLOOR2_Y + 4, 86, 142, FLOOR2_Y + 31, 112);
  for (const by of [FLOOR2_Y + 13, FLOOR2_Y + 22]) {
    g.box(137, by, 86, 144, by, 112, P.plankLight);
    for (let bz = 88; bz <= 108; bz += 4) {
      const bCol = bz % 8 === 0 ? P.bookNavy : bz % 12 === 0 ? P.bookBurgundy : P.clanOchre;
      g.box(138, by + 1, bz, 142, by + 6, bz + 2, bCol);
    }
  }

  // 7. West & East Highland Bedrooms: heavy timber four-poster beds with fur pelts
  for (const [bx0, bx1, bz0, bz1] of [[30, 52, 34, 52], [160, 182, 34, 52]]) {
    g.box(bx0, FLOOR2_Y + 1, bz0, bx1, FLOOR2_Y + 7, bz1, P.timberDark);
    g.box(bx0 + 1, FLOOR2_Y + 8, bz0 + 1, bx1 - 1, FLOOR2_Y + 10, bz1 - 1, P.woolCream);
    g.box(bx0 + 2, FLOOR2_Y + 11, bz0 + 6, bx1 - 2, FLOOR2_Y + 12, bz1 - 2, P.furPelt);
    // Corner bedposts
    for (const px of [bx0, bx1 - 1]) {
      for (const pz of [bz0, bz1 - 1]) {
        g.box(px, FLOOR2_Y + 1, pz, px + 1, FLOOR2_Y + 24, pz + 1, P.timberDark);
      }
    }
  }

  // 8. Hanging wrought-iron & bronze wheel chandeliers on both stories
  for (const [lx, ly, lz] of [[MAIN_CX, 49, 86], [MAIN_CX, 102, 68], [44, 102, 62], [168, 102, 62]]) {
    g.box(lx, ly + 4, lz, lx, ly + 8, lz, P.ironDark, 'forged_metal');
    g.box(lx - 4, ly + 2, lz - 4, lx + 4, ly + 3, lz + 4, P.ironDark, 'forged_metal');
    g.box(lx - 2, ly, lz - 2, lx + 2, ly + 2, lz + 2, P.lanternGlow, 'emissive_lamp');
  }
}

// Stamp steep dark-slate roof with heavy timber trusses, frost-dusted eaves, and dormers
function stampSteepSlateRoof(g, P, glassPanes) {
  const rx0 = A - 6;
  const rx1 = B + 6;
  const rz0 = C - 6;
  const rz1 = D + 6;
  const gableRise = 31;

  for (let dy = 0; dy <= gableRise; dy += 1) {
    const insetZ = Math.round((dy / gableRise) * (MAIN_CZ - rz0 - 1));
    const z0 = rz0 + insetZ;
    const z1 = rz1 - insetZ;
    if (z0 > z1) break;
    const y = PLATE + 1 + dy;

    // Front & rear steep dark-slate slopes
    g.box(rx0, y, z0, rx1, y + 1, Math.min(z1, z0 + 5), P.slateRoof);
    g.box(rx0, y, Math.max(z0, z1 - 5), rx1, y + 1, z1, P.slateRoof);

    // Subtle snow & frost bands along lower eaves and mid-slope
    if (dy >= 1 && dy <= 4) {
      g.box(rx0 + 1, y + 2, z0, rx1 - 1, y + 2, z0 + 1, dy % 2 === 0 ? P.frostLight : P.frostShade);
      g.box(rx0 + 1, y + 2, z1 - 1, rx1 - 1, y + 2, z1, dy % 2 === 0 ? P.frostLight : P.frostShade);
    }

    // West & East granite gable pediment walls
    const gz0 = Math.max(C, z0 + 3);
    const gz1 = Math.min(D, z1 - 3);
    if (gz0 < gz1) {
      g.box(A, y, gz0, A + 5, y, gz1, P.graniteUpper);
      g.box(B - 5, y, gz0, B, y, gz1, P.graniteUpper);
      // Heavy highland timber bargeboards at east/west overhangs
      g.box(rx0, y, z0, rx0 + 2, y + 1, z0 + 4, P.timberDark);
      g.box(rx0, y, z1 - 4, rx0 + 2, y + 1, z1, P.timberDark);
      g.box(rx1 - 2, y, z0, rx1, y + 1, z0 + 4, P.timberDark);
      g.box(rx1 - 2, y, z1 - 4, rx1, y + 1, z1, P.timberDark);
    }

    // Heavy exposed interior highland timber roof trusses
    if (dy % 5 === 0 && gz0 + 4 < gz1 - 4) {
      for (const tx of [48, 78, 106, 134, 164]) {
        g.box(tx - 1, y, gz0 + 2, tx + 1, y + 1, gz0 + 6, P.timberDark);
        g.box(tx - 1, y, gz1 - 6, tx + 1, y + 1, gz1 - 2, P.timberDark);
      }
    }
  }

  // Heavy horizontal tie-beams across the roof truss loft
  for (const tx of [48, 78, 106, 134, 164]) {
    g.box(tx - 1, PLATE + 3, C + 6, tx + 1, PLATE + 5, D - 6, P.timberDark);
    g.box(tx - 1, PLATE + 6, MAIN_CZ - 1, tx + 1, PLATE + gableRise - 2, MAIN_CZ + 1, P.timberDark);
  }

  // Dressed slate ridge capping & wrought-iron highland ridge finials
  g.box(rx0 - 1, PLATE + gableRise + 1, MAIN_CZ - 1, rx1 + 1, PLATE + gableRise + 2, MAIN_CZ + 1, P.slateRidge);
  for (const fx of [rx0 + 2, rx1 - 2]) {
    g.box(fx, PLATE + gableRise + 3, MAIN_CZ, fx, PLATE + gableRise + 9, MAIN_CZ, P.ironDark, 'forged_metal');
    g.box(fx - 1, PLATE + gableRise + 6, MAIN_CZ - 1, fx + 1, PLATE + gableRise + 7, MAIN_CZ + 1, P.bronze, 'forged_metal');
  }

  // Exterior heavy timber gable king-post trusses & attic vents on West (A) and East (B) gables
  for (const gx of [A - 1, B + 1]) {
    g.box(gx, PLATE + 1, MAIN_CZ - 2, gx, PLATE + gableRise - 1, MAIN_CZ + 2, P.timberDark);
    g.box(gx, PLATE + 9, MAIN_CZ - 18, gx, PLATE + 11, MAIN_CZ + 18, P.timberDark);
    g.box(gx, PLATE + 18, MAIN_CZ - 10, gx, PLATE + 20, MAIN_CZ + 10, P.timberDark);
    // Small granite-framed attic louver
    g.box(gx, PLATE + 12, MAIN_CZ - 5, gx, PLATE + 17, MAIN_CZ + 5, P.quoinLight);
    g.box(gx, PLATE + 13, MAIN_CZ - 3, gx, PLATE + 16, MAIN_CZ + 3, P.mortarDeep);
  }

  // Twin Front Steep-Gabled Slate Roof Dormers (X = 54..80 and X = 132..158, Z = 104..130)
  for (const [dx0, dx1] of [[54, 80], [132, 158]]) {
    const dcx = Math.round((dx0 + dx1) * 0.5);
    g.box(dx0, PLATE + 1, 104, dx1, PLATE + 17, 128, P.graniteUpper);
    g.clearBox(dx0 + 3, PLATE + 2, 102, dx1 - 3, PLATE + 15, 126);
    // Pitched slate dormer roof
    for (let dy = 0; dy <= 10; dy += 1) {
      const ix = Math.round(dy * 1.4);
      g.box(dx0 - 2 + ix, PLATE + 17 + dy, 102, dx1 + 2 - ix, PLATE + 18 + dy, 131, P.slateRoof);
    }
    // Snow cap along dormer eaves
    g.box(dx0 - 2, PLATE + 19, 129, dx0 + 2, PLATE + 19, 131, P.frostLight);
    g.box(dx1 - 2, PLATE + 19, 129, dx1 + 2, PLATE + 19, 131, P.frostLight);
    // Dormer mullioned window
    g.clearBox(dcx - 6, PLATE + 4, 124, dcx + 6, PLATE + 14, 130);
    g.box(dcx, PLATE + 4, 127, dcx, PLATE + 14, 127, P.timberDark);
    g.box(dcx - 6, PLATE + 9, 127, dcx + 6, PLATE + 9, 127, P.timberDark);
    g.box(dcx - 8, PLATE + 3, 127, dcx + 8, PLATE + 3, 130, P.corniceStone);
    glassPanes.push({
      position: localPos(dcx, PLATE + 9, 126.5),
      rotation: [0, 0, 0],
      size: [round4(13 * VOXEL_M), round4(11 * VOXEL_M)],
      tint: 0xffe2a3,
    });
  }
}

function _buildRoomKitBase(ctx = {}) {
  const g = grid(DIM_X, DIM_Y, DIM_Z, VOXEL_M);
  const P = makePainters();
  const glassPanes = [];
  const clothParts = [];

  // 1. Solid Grounded Highland Granite Plinth & Battered Frost Foundation (Y = 0..8)
  g.box(PLINTH_X0, 0, PLINTH_Z0, PLINTH_X1, 3, PLINTH_Z1, P.plinthDark);
  g.box(A - 4, 4, C - 4, B + 4, GRADE, D + 4, P.plinthMid);
  g.box(A - 5, GRADE, C - 5, B + 5, GRADE, D + 5, P.plinthCap);

  // 2. Main Two-Story Thick Granite Masonry Shell (6-voxel thick gale-proof walls, X=A..B, Z=C..D, Y=9..112)
  g.box(A, GRADE + 1, C, B, FLOOR2_Y - 1, D, P.graniteWall);
  g.box(A, FLOOR2_Y, C, B, PLATE, D, P.graniteUpper);
  // Carve walkable two-story interior volume
  g.clearBox(A + 6, GRADE + 1, C + 6, B - 6, FLOOR2_Y - 5, D - 6);
  g.clearBox(A + 6, FLOOR2_Y, C + 6, B - 6, PLATE - 1, D - 6);

  // Interior ground flagstones & 2nd-floor heavy oak plank deck (with stairwell opening)
  g.box(A + 6, GRADE, C + 6, B - 6, GRADE, D - 6, P.plinthCap);
  g.box(A + 6, FLOOR2_Y - 4, C + 6, B - 6, FLOOR2_Y - 2, D - 6, P.timberDark);
  g.box(A + 6, FLOOR2_Y - 1, C + 6, B - 6, FLOOR2_Y - 1, D - 6, P.plankFloor);
  // Exposed ceiling joists on ground hall
  for (let jx = A + 14; jx <= B - 14; jx += 16) {
    g.box(jx - 1, FLOOR2_Y - 6, C + 6, jx + 1, FLOOR2_Y - 4, D - 6, P.timberDark);
  }
  // Open stairwell cutout in 2nd-floor slab (X=28..46, Z=76..118)
  g.clearBox(28, FLOOR2_Y - 6, 76, 46, FLOOR2_Y + 4, 118);

  // 3. Four-Side True 3D Granite Quoining, Stepped Storm Buttresses, Stringcourses & Corbelled Cornices
  const faces = [
    { name: 'front', plane: D, u0: A, u1: B },
    { name: 'rear', plane: C, u0: A, u1: B },
    { name: 'left', plane: A, u0: C, u1: D },
    { name: 'right', plane: B, u0: C, u1: D },
  ];

  for (const f of faces) {
    const wf = wallFrame(g, f.name, f.plane);
    // Heavy battered granite base skirt (+3 relief)
    wf(f.u0 - 1, GRADE, 0, f.u1 + 1, GRADE + 6, 3, P.plinthMid);
    wf(f.u0 - 2, GRADE + 7, 0, f.u1 + 2, GRADE + 8, 3, P.corniceStone);

    // Alternating deep highland granite corner quoins (+3 / +1 relief every 6 voxels)
    for (let y = GRADE + 9; y <= PLATE - 4; y += 6) {
      const longQuoin = ((y - GRADE) % 12 === 3);
      const qLen = longQuoin ? 9 : 5;
      const qOut = longQuoin ? 3 : 2;
      const yTop = Math.min(PLATE - 4, y + 4);
      wf(f.u0, y, 0, f.u0 + qLen, yTop, qOut, P.quoinLight);
      wf(f.u1 - qLen, y, 0, f.u1, yTop, qOut, P.quoinLight);
    }

    // Horizontal projecting stringcourses & heavy corbelled eave cornice (+3..+4 relief)
    wf(f.u0 - 1, 35, 0, f.u1 + 1, 37, 2, P.quoinMid);
    wf(f.u0 - 1, FLOOR2_Y - 3, 0, f.u1 + 1, FLOOR2_Y, 3, P.corniceStone);
    wf(f.u0 - 1, 88, 0, f.u1 + 1, 89, 2, P.quoinMid);
    wf(f.u0 - 2, PLATE - 3, 0, f.u1 + 2, PLATE, 4, P.corniceStone);

    // Corbelled stone dentil blocks under the eave cornice & 2nd-floor belt every 8 voxels
    for (let u = f.u0 + 6; u <= f.u1 - 6; u += 8) {
      wf(u - 1, PLATE - 6, 1, u + 1, PLATE - 4, 3, P.quoinLight);
      wf(u - 1, FLOOR2_Y - 5, 1, u + 1, FLOOR2_Y - 4, 2, P.quoinMid);
    }

    // Rusticated ashlar relief ribs on vertical wall piers so zero blank flat patches remain
    for (let u = f.u0 + 14; u <= f.u1 - 14; u += 12) {
      wf(u, GRADE + 9, 1, u + 1, 34, 2, P.quoinMid);
      wf(u, 38, 1, u + 1, FLOOR2_Y - 6, 2, P.quoinMid);
      wf(u, FLOOR2_Y + 1, 1, u + 1, 87, 2, P.quoinMid);
      wf(u, 90, 1, u + 1, PLATE - 7, 2, P.quoinMid);
    }
  }

  // Stepped highland storm buttresses on Front, Rear, Left, and Right walls
  const frontWF = wallFrame(g, 'front', D);
  for (const bx of [32, 74, 138, 180]) {
    steppedPier(frontWF, { center: bx, base: GRADE + 1, spring: PLATE - 4, half: 3, stone: P.quoinMid, trim: P.corniceStone });
  }
  const rearWF = wallFrame(g, 'rear', C);
  for (const bx of [32, 74, 138, 180]) {
    steppedPier(rearWF, { center: bx, base: GRADE + 1, spring: PLATE - 4, half: 3, stone: P.quoinMid, trim: P.corniceStone });
  }
  const leftWF = wallFrame(g, 'left', A);
  const rightWF = wallFrame(g, 'right', B);
  for (const bz of [38, 112]) {
    steppedPier(leftWF, { center: bz, base: GRADE + 1, spring: PLATE - 4, half: 3, stone: P.quoinMid, trim: P.corniceStone });
    steppedPier(rightWF, { center: bz, base: GRADE + 1, spring: PLATE - 4, half: 3, stone: P.quoinMid, trim: P.corniceStone });
  }

  // 4. Main Front Entry Portal (100% clear 42 x 49 voxels = 2.625m x 3.0625m >= 2.2m x 3.0m)
  g.clearBox(85, GRADE + 1, D - 7, 126, 57, D + 5);
  // Massive dressed highland granite portal jambs & stepped corbelled lintel with keystone
  frontWF(80, GRADE + 1, -2, 84, 57, 3, P.quoinLight);
  frontWF(127, GRADE + 1, -2, 131, 57, 3, P.quoinLight);
  frontWF(79, 58, -2, 132, 61, 4, P.corniceStone);
  frontWF(103, 57, 1, 109, 63, 5, P.quoinLight);
  // Heavy iron-studded highland oak double doors swung inward-open along portal cheeks
  g.box(85, GRADE + 1, D - 10, 86, 54, D - 6, P.timberDark);
  g.box(125, GRADE + 1, D - 10, 126, 54, D - 6, P.timberDark);
  g.box(85, 22, D - 10, 87, 24, D - 6, P.ironDark, 'forged_metal');
  g.box(124, 22, D - 10, 126, 24, D - 6, P.ironDark, 'forged_metal');

  // 5. Rear Woodyard Service Door (X=44..65, Y=9..46, Z=C)
  g.clearBox(44, GRADE + 1, C - 3, 65, 46, C + 7);
  archRing(rearWF, {
    center: 54,
    spring: 36,
    radius: 10,
    thickness: 4,
    depth: 5,
    stone: P.quoinLight,
    joint: P.mortarDeep,
    key: P.corniceStone,
  });
  // Rear stone entry step
  g.box(42, 0, C - 8, 67, GRADE, C - 1, P.plinthMid);
  g.box(44, 0, C - 11, 65, 4, C - 8, P.plinthCap);

  // 6. Deep-Set Mullioned Storm Windows Across All Four Facades & Both Stories
  // Front facade: Ground floor flanking windows & 3 second-floor solar/bedroom windows
  stampMullionedWindow(g, 'front', D, 53, 22, 8, 24, P, glassPanes, { shutters: true });
  stampMullionedWindow(g, 'front', D, 159, 22, 8, 24, P, glassPanes, { shutters: true });
  stampMullionedWindow(g, 'front', D, 53, 72, 8, 26, P, glassPanes, { shutters: true, snowOnSill: true });
  stampMullionedWindow(g, 'front', D, MAIN_CX, 72, 10, 26, P, glassPanes, { shutters: true, snowOnSill: true });
  stampMullionedWindow(g, 'front', D, 159, 72, 8, 26, P, glassPanes, { shutters: true, snowOnSill: true });

  // Rear facade: Ground floor east window & 2nd floor west/east windows flanking the monumental chimney breast
  stampMullionedWindow(g, 'rear', C, 159, 22, 8, 24, P, glassPanes, { shutters: true });
  stampMullionedWindow(g, 'rear', C, 53, 72, 8, 26, P, glassPanes, { shutters: true, snowOnSill: true });
  stampMullionedWindow(g, 'rear', C, 159, 72, 8, 26, P, glassPanes, { shutters: true, snowOnSill: true });

  // Left (West) facade: Ground twin windows & 2nd-floor cantilevered granite-and-timber oriel bay
  stampMullionedWindow(g, 'left', A, 58, 22, 7, 24, P, glassPanes, { shutters: true });
  stampMullionedWindow(g, 'left', A, 92, 22, 7, 24, P, glassPanes, { shutters: true });
  stampFlankOrielBay(g, 'left', A, MAIN_CZ, P, glassPanes);

  // Right (East) facade: Ground twin windows & 2nd-floor cantilevered granite-and-timber oriel bay
  stampMullionedWindow(g, 'right', B, 58, 22, 7, 24, P, glassPanes, { shutters: true });
  stampMullionedWindow(g, 'right', B, 92, 22, 7, 24, P, glassPanes, { shutters: true });
  stampFlankOrielBay(g, 'right', B, MAIN_CZ, P, glassPanes);

  // Side bronze wind-lanterns mounted on wrought-iron brackets on Left & Right flanks
  for (const [lx, sideSign] of [[A - 6, -1], [B + 6, 1]]) {
    g.box(lx - sideSign * 2, 46, MAIN_CZ, lx + sideSign * 2, 47, MAIN_CZ, P.ironDark, 'forged_metal');
    stampBronzeWindLantern(g, lx, 36, MAIN_CZ, P);
  }

  // 7. Snow-Shedding Firewood Loggia Porch on the Front Facade
  stampFirewoodLoggiaPorch(g, P, clothParts);

  // 8. Interior Furnishings for Both Stories (Great Hearth Hall, Staircase, Solar, Bedrooms)
  stampInteriorFurnishings(g, P);

  // 9. Steep Dark-Slate Gable Roof with Heavy Timber Trusses & Dormers
  stampSteepSlateRoof(g, P, glassPanes);

  // 10. Monumental Twin-Flue Masonry Fireplace & Chimney Breast (stamped after roof so both vertical flues pass cleanly!)
  stampTwinFlueChimney(g, P);

  // Final safety guarantee: ensure both vertical flue shafts remain 100% open & hollow
  g.clearBox(WEST_FLUE.x0, WEST_FLUE.y0, WEST_FLUE.z0, WEST_FLUE.x1, WEST_FLUE.y1, WEST_FLUE.z1);
  g.clearBox(EAST_FLUE.x0, EAST_FLUE.y0, EAST_FLUE.z0, EAST_FLUE.x1, EAST_FLUE.y1, EAST_FLUE.z1);

  const h = finish(entryId, g, ctx, {
    facadePlan,
    interiorMeta,
    glassPanes,
    clothParts,
    groundOffsetY: 0,
  });
  h.kineticParts = kineticParts;
  h.interactionSockets = interactionSockets;
  h.furnishingMeta = furnishingMeta;
  h.atomicSpec = atomicSpec;
  h.roomKit = roomKit;
  return h;
}

export const kineticParts = Object.freeze([]);

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'highland_manor_south_porch',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 5.4 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 3.9 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 5.8 }) }),
  }),
]);

export const furnishingMeta = Object.freeze({
  functionalSlotType: 'highland_hearth_manor',
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'highland_manor_station',
      kind: 'station',
      domain: 'shelter',
      socket: 'highland_manor_south_porch',
      at: Object.freeze([0, 0, 3.9]),
    }),
  ]),
});

export const roomKit = {"slots":[{"id":"plan_slot","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[12.75,9.69,9.57],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[1.5,1.5,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"ground_great_hearth_hall","floorId":0,"floorY":0,"ceiling":3.4,"kind":"manor_hall","x":0,"z":0,"hx":4.5,"hz":3.2}],"connectors":[],"targets":[{"id":"target_highland_manor","kind":"shelter","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"ground_great_hearth_hall"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"ground_great_hearth_hall","floorId":0,"floorY":0,"ceiling":3.4,"kind":"manor_hall","x":-2.0425,"z":0,"hx":2.4575,"hz":3.2},{"roomId":"ground_great_hearth_hall_alcove","floorId":0,"floorY":0,"ceiling":3.4,"kind":"alcove","x":2.5825,"z":0,"hx":1.9175,"hz":3.2}],"connectors":[{"id":"door_alt_ground_great_hearth_hall_alcove","kind":"doorway","from":"ground_great_hearth_hall","to":"ground_great_hearth_hall_alcove","points":[[-0.568,0,0],[1.432,0,0]]}],"targets":[{"id":"target_highland_manor","kind":"shelter","at":[-2.0425,0,0]},{"id":"ground_great_hearth_hall_alcove_target","kind":"room","at":[2.5825,0,0]}],"parts":[{"id":"finish_trim","roomId":"ground_great_hearth_hall"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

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
