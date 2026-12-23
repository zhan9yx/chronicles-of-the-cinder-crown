/**
 * @file src/content/packs/buildings_civic/guild_and_frontier_halls/la07_waystation_inn.js
 * Skill 15 Mastercraft standalone building module for LA07 Guild and Frontier Halls:
 * `c6_guild_stabled_waystation_inn` (马厩驿馆 / Stabled Waystation Inn).
 *
 * Two-story frontier coaching waystation inn with an attached timber-framed side horse
 * stable wing and hayloft gable, recessed stone horse-watering trough cavity
 * (waterCavities, zero painted water planes), cozy cantilevered 2nd-floor guest balcony,
 * pitched wood-shingle roof with dormers, mullioned inn windows (glassPanes), frontier
 * coaching pennants and awnings (clothParts), and a grand tavern hearth fireplace with
 * a true hollow vertical chimney flue from ground firebox through the chimney crown
 * (flueChannels).
 */

import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c6_guild_stabled_waystation_inn';

const VOXEL_M = 1 / 16;
const DIM_X = 240;
const DIM_Y = 156;
const DIM_Z = 152;

// Outer stone plinth bounds: X = 4..235 (14.50m), Z = 4..147 (9.00m).
// Eaves, balcony, and hitching porch bring occupied span to ~14.75m x 9.25m x 9.31m.
const PLINTH_X0 = 4;
const PLINTH_X1 = 235;
const PLINTH_Z0 = 4;
const PLINTH_Z1 = 147;
const ORIGIN_X = (PLINTH_X0 + PLINTH_X1 + 1) * 0.5; // 120
const ORIGIN_Z = (PLINTH_Z0 + PLINTH_Z1 + 1) * 0.5; // 76

const GRADE = 8;
const FLOOR2_Y = 66;
const PLATE = 112;

// Main 2-story Coaching Inn bounds (West wing)
const INN_X0 = 12;
const INN_X1 = 154;
const INN_Z0 = 16;
const INN_Z1 = 126;
const INN_CZ = Math.round((INN_Z0 + INN_Z1) * 0.5); // 71

// Attached Timber-Framed Horse Stable Wing & Hayloft bounds (East wing)
const STABLE_X0 = 154;
const STABLE_X1 = 228;
const STABLE_Z0 = 22;
const STABLE_Z1 = 122;
const STABLE_LOFT_Y = 62;
const STABLE_PLATE = 104;
const STABLE_CX = Math.round((STABLE_X0 + STABLE_X1) * 0.5); // 191

// Grand Tavern Hearth & Chimney Stack (Rear wall of Inn)
const CHIMNEY_X = 82;
const CHIMNEY_Z = 15;
const CHIMNEY_TOP_Y = 149;

export const facadePlan = Object.freeze({
  a: INN_X0,
  b: STABLE_X1,
  c: INN_Z0,
  d: INN_Z1,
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
      id: 'ground_tavern_common_room',
      name: 'Ground Tavern Common Room and Hearth Hall',
      floor: 0,
      boundsVoxels: Object.freeze({ x0: 18, y0: 9, z0: 22, x1: 148, y1: 61, z1: 120 }),
    }),
    Object.freeze({
      id: 'east_horse_stable_wing',
      name: 'Timber-Framed Side Horse Stable Wing',
      floor: 0,
      boundsVoxels: Object.freeze({ x0: 158, y0: 9, z0: 27, x1: 223, y1: 58, z1: 118 }),
    }),
    Object.freeze({
      id: 'upper_guest_corridor_and_chambers',
      name: 'Second-Floor Guest Corridor and Wayfarer Chambers',
      floor: 1,
      boundsVoxels: Object.freeze({ x0: 18, y0: 66, z0: 22, x1: 148, y1: 111, z1: 120 }),
    }),
    Object.freeze({
      id: 'upper_guest_balcony',
      name: 'Cantilevered Second-Floor Guest Balcony',
      floor: 1,
      boundsVoxels: Object.freeze({ x0: 20, y0: 66, z0: 127, x1: 146, y1: 108, z1: 142 }),
    }),
    Object.freeze({
      id: 'east_stable_hayloft',
      name: 'Timber Hayloft Above Horse Stalls',
      floor: 1,
      boundsVoxels: Object.freeze({ x0: 158, y0: 63, z0: 27, x1: 223, y1: 106, z1: 118 }),
    }),
  ]),
  stairs: Object.freeze([
    Object.freeze({
      id: 'tavern_guest_staircase',
      fromFloor: 0,
      toFloor: 1,
      boundsVoxels: Object.freeze({ x0: 128, y0: 9, z0: 30, x1: 147, y1: 66, z1: 92 }),
      direction: '-z',
    }),
  ]),
  doors: Object.freeze([
    Object.freeze({
      id: 'main_tavern_portal',
      face: 'front',
      floor: 0,
      clearWidthMeters: round4(43 * VOXEL_M),
      clearHeightMeters: round4(54 * VOXEL_M),
      boundsVoxels: Object.freeze({ x0: 56, y0: 9, z0: 120, x1: 98, y1: 62, z1: 129 }),
    }),
    Object.freeze({
      id: 'stable_carriage_entry',
      face: 'front',
      floor: 0,
      clearWidthMeters: round4(45 * VOXEL_M),
      clearHeightMeters: round4(48 * VOXEL_M),
      boundsVoxels: Object.freeze({ x0: 169, y0: 9, z0: 118, x1: 213, y1: 56, z1: 125 }),
    }),
    Object.freeze({
      id: 'tavern_to_stable_passage',
      face: 'interior',
      floor: 0,
      clearWidthMeters: round4(21 * VOXEL_M),
      clearHeightMeters: round4(38 * VOXEL_M),
      boundsVoxels: Object.freeze({ x0: 150, y0: 9, z0: 92, x1: 158, y1: 46, z1: 112 }),
    }),
    Object.freeze({
      id: 'upper_balcony_door',
      face: 'front',
      floor: 1,
      clearWidthMeters: round4(23 * VOXEL_M),
      clearHeightMeters: round4(35 * VOXEL_M),
      boundsVoxels: Object.freeze({ x0: 66, y0: 67, z0: 120, x1: 88, y1: 101, z1: 129 }),
    }),
    Object.freeze({
      id: 'hayloft_hoist_door',
      face: 'front',
      floor: 1,
      clearWidthMeters: round4(27 * VOXEL_M),
      clearHeightMeters: round4(31 * VOXEL_M),
      boundsVoxels: Object.freeze({ x0: 178, y0: 65, z0: 118, x1: 204, y1: 95, z1: 125 }),
    }),
    Object.freeze({
      id: 'rear_kitchen_service_door',
      face: 'rear',
      floor: 0,
      clearWidthMeters: round4(21 * VOXEL_M),
      clearHeightMeters: round4(38 * VOXEL_M),
      boundsVoxels: Object.freeze({ x0: 114, y0: 9, z0: 13, x1: 134, y1: 46, z1: 22 }),
    }),
  ]),
  waterCavities: Object.freeze([
    Object.freeze({
      id: 'stable_yard_watering_trough',
      kind: 'horse_watering_trough',
      bedY: round4(10 * VOXEL_M),
      lipY: round4(19 * VOXEL_M),
      surfaceY: round4(17.2 * VOXEL_M),
      boundsVoxels: Object.freeze({ x0: 169, y0: 11, z0: 129, x1: 193, y1: 18, z1: 135 }),
      min: Object.freeze(localPos(169, 11, 129)),
      max: Object.freeze(localPos(194, 19, 136)),
    }),
  ]),
  flueChannels: Object.freeze([
    Object.freeze({
      id: 'grand_hearth_chimney_flue',
      boundsVoxels: Object.freeze({ x0: 79, y0: 16, z0: 12, x1: 85, y1: CHIMNEY_TOP_Y, z1: 18 }),
      hearthFloors: Object.freeze([0]),
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '马厩驿馆',
  nameEn: 'Stabled Waystation Inn',
  category: 'building',
  baseClass: 'LeasablePremisesArchetypeBase',
  premisesCategory: 'roadside_coaching_inn',
  weeklyRentGp: 96,
  landlordNpcId: 'npc_steppe_waystation_master',
  polityId: 'neutral_steppe_nomad_khanate',
  stories: 2,
  footprintW: 14.75,
  footprintD: 9.25,
  wallHeightM: round4(PLATE * VOXEL_M),
  totalHeightM: round4((CHIMNEY_TOP_Y + 1) * VOXEL_M),
  doorClearWidthM: round4(43 * VOXEL_M),
  doorClearHeightM: round4(54 * VOXEL_M),
  voxelSizeMeters: VOXEL_M,
  gridDims: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
  tags: Object.freeze(['buildings_civic', 'stables', 'waystation', 'inn', 'leasable']),
});

function shiftHex(hex, delta) {
  const r = Math.max(0, Math.min(255, ((hex >> 16) & 255) + delta));
  const g = Math.max(0, Math.min(255, ((hex >> 8) & 255) + delta));
  const b = Math.max(0, Math.min(255, (hex & 255) + delta));
  return (r << 16) | (g << 8) | b;
}

// Coarse ashlar painter that greedy-meshes cleanly while keeping rich masonry courses.
function makeStonePainter(baseHex) {
  const tones = [shiftHex(baseHex, -13), baseHex, shiftHex(baseHex, 12)];
  return (x, y, z) => {
    const course = Math.floor(y / 6);
    const block = Math.floor((x + z + (course % 2) * 8) / 16);
    return tones[((block * 3 + course) % 3 + 3) % 3];
  };
}

// Staggered wood-shingle roof painter with warm frontier cedar variation.
function makeShinglePainter(baseHex) {
  const dark = shiftHex(baseHex, -12);
  const mid = baseHex;
  const light = shiftHex(baseHex, 12);
  return (x, y, z) => {
    const row = Math.floor((y + z) / 4) % 2;
    const col = Math.floor((x + row * 4) / 8) % 3;
    return col === 0 ? dark : col === 1 ? mid : light;
  };
}

// Warm ochre-sand plaster painter with subtle vertical stucco weathering.
function makePlasterPainter(baseHex) {
  const lo = shiftHex(baseHex, -10);
  const mid = baseHex;
  const hi = shiftHex(baseHex, 9);
  return (x, y, z) => {
    const patch = Math.floor((x + z) / 14) + Math.floor(y / 14);
    const idx = ((patch % 3) + 3) % 3;
    return idx === 0 ? lo : idx === 1 ? mid : hi;
  };
}

// Warm chimney hearthstone painter with subtle soot near the top cap.
function makeHearthStonePainter(baseHex, sootHex) {
  const lo = shiftHex(baseHex, -14);
  const mid = baseHex;
  const hi = shiftHex(baseHex, 12);
  return (x, y, z) => {
    if (y > 136 && (x + z + y) % 4 === 0) return sootHex;
    const course = Math.floor(y / 5);
    const block = Math.floor((x + z + (course % 2) * 6) / 12);
    const idx = ((block * 5 + course) % 3 + 3) % 3;
    return idx === 0 ? lo : idx === 1 ? mid : hi;
  };
}

function makePainters() {
  return {
    plinthMain: makeStonePainter(0x5e554b),
    plinthDark: makeStonePainter(0x4a433b),
    plinthTrim: 0x73685c,
    mossStone: 0x5c6647,
    quoinLight: 0x998c7a,
    quoinMid: 0x8a7e6e,
    quoinDark: 0x6b6052,
    plasterMain: makePlasterPainter(0xd4be9e),
    plasterAlt: makePlasterPainter(0xb8a080),
    plasterWarm: 0xe2cfb2,
    timberDark: 0x3d2817,
    timberMain: 0x593d26,
    timberMid: 0x7d5432,
    timberGrain: paint('timber', 0x6b472a),
    shutterWood: 0x6b4529,
    shutterAccent: 0x4f321c,
    floorA: 0xa8865e,
    floorB: 0x876946,
    cobbleA: 0x6e655a,
    cobbleB: 0x575047,
    roofMain: makeShinglePainter(0x6b4f39),
    roofAlt: makeShinglePainter(0x805f45),
    roofRidge: 0x997759,
    chimneyStone: makeHearthStonePainter(0x7d7265, 0x2b2724),
    hearthBrick: 0x7d3f2d,
    soot: 0x262220,
    hayBright: 0xdec06f,
    hayMid: 0xc4a352,
    hayDark: 0x9e7f38,
    iron: 0x332e29,
    brass: 0xc99c4a,
    copper: 0xb86f3e,
    emberBright: 0xffc24f,
    emberWarm: 0xff7a29,
    emberDeep: 0xc93b14,
    awningRust: 0x9c5227,
    awningCream: 0xe8d6b7,
    foliageGreen: 0x577d42,
    foliageDark: 0x3b572b,
    barrelWood: 0x8c5a32,
    rugCrimson: 0x8f3329,
    rugGold: 0xd4a44a,
    bedLinen: 0xe6dac5,
    bedBlanket: 0x5c6e4b,
  };
}

// Stamp a diagonal half-timber brace in wall-local coordinates (u, v, d).
function stampWallBrace(stamp, u0, v0, u1, v1, d0, d1, color) {
  const steps = Math.max(Math.abs(u1 - u0), Math.abs(v1 - v0));
  for (let i = 0; i <= steps; i += 1) {
    const t = steps === 0 ? 0 : i / steps;
    const u = Math.round(u0 + (u1 - u0) * t);
    const v = Math.round(v0 + (v1 - v0) * t);
    stamp(u - 1, v - 1, d0, u + 1, v + 1, d1, color);
  }
}

// Stamp a recessed mullioned inn window with projecting sill, timber surround, and louvered shutters.
function stampInnWindow(g, face, plane, uCenter, vBase, halfW, height, P, glassPanes, addShutters = true) {
  const stamp = wallFrame(g, face, plane);
  const side = face === 'left' || face === 'right';
  const sign = face === 'left' || face === 'rear' ? -1 : 1;

  // Carve window opening cleanly through the 6-voxel wall
  const u0 = uCenter - halfW;
  const u1 = uCenter + halfW;
  const v0 = vBase;
  const v1 = vBase + height;
  const toWorld = (u, v, d) => (side ? [plane + sign * d, v, u] : [u, v, plane + sign * d]);
  const [wx0, wy0, wz0] = toWorld(u0, v0, -6);
  const [wx1, wy1, wz1] = toWorld(u1, v1, 2);
  g.clearBox(
    Math.min(wx0, wx1),
    Math.min(wy0, wy1),
    Math.min(wz0, wz1),
    Math.max(wx0, wx1),
    Math.max(wy0, wy1),
    Math.max(wz0, wz1),
  );

  // Projecting stone/timber sill & corbel brackets underneath
  stamp(u0 - 3, v0 - 2, -2, u1 + 3, v0 - 1, 3, P.quoinLight);
  stamp(u0 - 2, v0 - 4, 0, u0 + 1, v0 - 3, 2, P.timberDark);
  stamp(u1 - 1, v0 - 4, 0, u1 + 2, v0 - 3, 2, P.timberDark);

  // Projecting lintel header & trim cap
  stamp(u0 - 3, v1 + 1, -2, u1 + 3, v1 + 3, 3, P.timberDark);
  stamp(u0 - 2, v1 + 4, 0, u1 + 2, v1 + 4, 2, P.timberMid);

  // Deep timber jambs
  stamp(u0 - 2, v0, -3, u0 - 1, v1, 2, P.timberMain);
  stamp(u1 + 1, v0, -3, u1 + 2, v1, 2, P.timberMain);

  // Mullion crossbars (vertical center + horizontal transoms)
  stamp(uCenter, v0, -2, uCenter, v1, -1, P.timberDark);
  const midV = v0 + Math.round(height * 0.5);
  stamp(u0, midV, -2, u1, midV, -1, P.timberDark);

  // Optional louvered wooden shutters flanking the opening
  if (addShutters) {
    const shW = Math.min(7, Math.max(4, Math.floor(halfW * 0.75)));
    for (const dir of [-1, 1]) {
      const su0 = dir < 0 ? u0 - 2 - shW : u1 + 3;
      const su1 = dir < 0 ? u0 - 3 : u1 + 2 + shW;
      stamp(su0, v0, 1, su1, v1, 2, P.shutterWood);
      // Louver slats & wrought-iron strap hinges
      for (let ly = v0 + 3; ly <= v1 - 3; ly += 4) {
        stamp(su0 + 1, ly, 2, su1 - 1, ly, 2, P.shutterAccent);
      }
      stamp(su0, v0 + 3, 2, su1, v0 + 3, 2, P.iron, 'forged_metal');
      stamp(su0, v1 - 3, 2, su1, v1 - 3, 2, P.iron, 'forged_metal');
    }
  }

  // Register translucent glass pane (never baked opaque glass)
  const [gx, gy, gz] = toWorld(uCenter, v0 + height * 0.5, -2.5);
  glassPanes.push({
    position: localPos(gx, gy, gz),
    rotation: side ? [0, Math.PI * 0.5, 0] : [0, 0, 0],
    size: [round4((halfW * 2 + 1) * VOXEL_M), round4((height + 1) * VOXEL_M)],
    tint: 0xe6bc73,
  });
}

// Stamp a wrought-iron wall lantern with glowing amber glass core.
function stampWallLantern(g, x, y, z, dx, dz, P) {
  // Iron bracket arm
  const x0 = Math.min(x, x + dx * 4);
  const x1 = Math.max(x, x + dx * 4);
  const z0 = Math.min(z, z + dz * 4);
  const z1 = Math.max(z, z + dz * 4);
  g.box(x0, y + 4, z0, x1, y + 5, z1, P.iron, 'forged_metal');
  const lx = x + dx * 4;
  const lz = z + dz * 4;
  // Lantern cap, warm glowing core, and base finial
  g.box(lx - 2, y + 3, lz - 2, lx + 2, y + 3, lz + 2, P.iron, 'forged_metal');
  g.box(lx - 1, y, lz - 1, lx + 1, y + 2, lz + 1, P.emberBright, 'emissive_glass');
  g.box(lx - 2, y - 1, lz - 2, lx + 2, y - 1, lz + 2, P.iron, 'forged_metal');
  g.box(lx, y - 2, lz, lx, y - 2, lz, P.brass, 'forged_metal');
}

// Stamp the grand hearth fireplace and true hollow vertical chimney flue (y = 16..CHIMNEY_TOP_Y).
function stampGrandHearthAndChimney(g, P) {
  const cx = CHIMNEY_X;
  const cz = CHIMNEY_Z;

  // 1. Solid stepped stone base & rear exterior chimney breast (y = 0..149)
  // Wide ground firebox mass (y = 0..42)
  g.box(cx - 14, 0, cz - 9, cx + 14, 42, cz + 8, P.chimneyStone);
  // Stepped masonry shoulders (y = 43..72)
  g.box(cx - 11, 43, cz - 8, cx + 11, 72, cz + 7, P.chimneyStone);
  // Upper chimney shaft (y = 73..141)
  g.box(cx - 8, 73, cz - 7, cx + 8, 141, cz + 6, P.chimneyStone);

  // Decorative projecting stone belt courses & quoins on the rear chimney breast
  // Projecting stone pilasters and iron hearth tie-bar on rear chimney breast for crisp 3D relief
  for (const px of [cx - 12, cx, cx + 12]) {
    g.box(px - 2, 8, cz - 11, px + 2, 42, cz - 9, P.quoinLight);
  }
  for (const px of [cx - 9, cx, cx + 9]) {
    g.box(px - 1, 43, cz - 10, px + 1, 72, cz - 8, P.quoinMid);
  }
  g.box(cx - 10, 16, cz - 11, cx + 10, 18, cz - 10, P.iron, 'forged_metal');
  g.box(cx - 8, 54, cz - 10, cx + 8, 56, cz - 9, P.iron, 'forged_metal');
  for (const by of [24, 42, 66, 92, 118, 136]) {
    const hw = by <= 42 ? 15 : by <= 72 ? 12 : 9;
    const dBack = by <= 42 ? 10 : by <= 72 ? 9 : 8;
    g.box(cx - hw, by, cz - dBack, cx + hw, by + 2, cz + 7, P.quoinLight);
  }
  // Corbeled chimney crown & twin corner stone piers at top (y = 142..149)
  g.box(cx - 10, 142, cz - 8, cx + 10, 144, cz + 7, P.quoinLight);
  g.box(cx - 9, 145, cz - 7, cx + 9, CHIMNEY_TOP_Y, cz + 6, P.chimneyStone);
  // Iron spark-arrestor rim around flue mouth (leaving inner flue 100% open)
  g.box(cx - 5, CHIMNEY_TOP_Y, cz - 4, cx + 5, CHIMNEY_TOP_Y, cz + 4, P.iron, 'forged_metal');

  // 2. Interior Tavern Firebox Opening (facing +Z into ground tavern common room)
  g.clearBox(cx - 9, GRADE + 1, cz - 3, cx + 9, 32, cz + 9);
  // Firebrick hearth back wall and side cheeks
  g.box(cx - 10, GRADE + 1, cz - 5, cx + 10, 32, cz - 4, P.hearthBrick);
  g.box(cx - 10, GRADE + 1, cz - 4, cx - 9, 32, cz + 8, P.hearthBrick);
  g.box(cx + 9, GRADE + 1, cz - 4, cx + 10, 32, cz + 8, P.hearthBrick);

  // Raised stone hearth apron slab extending into the tavern room
  g.box(cx - 15, GRADE, cz + 7, cx + 15, GRADE + 2, cz + 17, P.plinthTrim);
  // Heavy timber mantel beam & stone corbels above firebox
  g.box(cx - 14, 33, cz + 6, cx + 14, 37, cz + 13, P.timberDark);
  g.box(cx - 15, 38, cz + 6, cx + 15, 39, cz + 14, P.timberMid);
  for (const bx of [cx - 11, cx + 11]) {
    g.box(bx - 2, 28, cz + 8, bx + 2, 32, cz + 11, P.quoinLight);
  }
  // Wrought-iron fire grate, logs, and glowing ember bed (y = 10..14, below flue y0 = 16)
  g.box(cx - 7, GRADE + 2, cz - 1, cx + 7, GRADE + 3, cz + 5, P.iron, 'forged_metal');
  g.box(cx - 6, GRADE + 4, cz, cx + 6, GRADE + 5, cz + 4, P.emberDeep, 'emissive_glass');
  g.box(cx - 4, GRADE + 5, cz + 1, cx + 4, GRADE + 6, cz + 3, P.emberWarm, 'emissive_glass');
  g.box(cx - 2, GRADE + 6, cz + 1, cx + 2, GRADE + 6, cz + 2, P.emberBright, 'emissive_glass');

  // 3. Carve TRUE HOLLOW VERTICAL CHIMNEY FLUE from firebox throat (y = 16) to open sky (y = 149)
  // Matches interiorMeta.flueChannels[0]: x0=79..85, y0=16..149, z0=12..18
  g.clearBox(cx - 3, 16, cz - 3, cx + 3, CHIMNEY_TOP_Y + 2, cz + 3);
}

// Stamp the recessed granite horse-watering trough cavity in the front stable yard.
// Strictly hollow interior basin (waterCavities) with zero flat painted water planes.
function stampHorseWateringTrough(g, P) {
  // Outer stone basin walls: X = 166..196, Z = 126..138, Y = 9..19
  g.box(166, GRADE + 1, 126, 196, 19, 138, P.plinthMain);
  // Chiseled top coping rim overhanging by 1 voxel
  g.box(165, 19, 125, 197, 20, 139, P.quoinLight);
  // Carve hollow interior cavity: X = 169..193, Y = 11..20, Z = 129..135
  // Matches interiorMeta.waterCavities[0] (x0=169..193, y0=11..18, z0=129..135)
  g.clearBox(169, 11, 129, 193, 21, 135);
  // Mossy wet-stone bed at y = 9..10 (solid stone bottom, no flat blue water)
  g.box(169, GRADE + 1, 129, 193, 10, 135, P.plinthDark);

  // Carved timber-and-iron pump/spout post on West end of trough (X = 161..165, Z = 130..134)
  g.box(161, GRADE + 1, 130, 165, 32, 134, P.timberMain);
  g.box(160, 33, 129, 166, 35, 135, P.timberDark);
  // Iron pump handle & brass spout overhanging trough rim (staying above y=23, outside cavity)
  g.box(165, 25, 131, 170, 26, 133, P.iron, 'forged_metal');
  g.box(169, 23, 131, 170, 25, 133, P.brass, 'forged_metal');
  g.box(157, 24, 132, 161, 25, 132, P.iron, 'forged_metal');
  g.box(156, 20, 132, 158, 24, 132, P.iron, 'forged_metal');
}

function _s2w6BaseBuild(ctx = {}) {
  const g = grid(DIM_X, DIM_Y, DIM_Z, VOXEL_M);
  const P = makePainters();
  const glassPanes = [];
  const clothParts = [];

  // =========================================================================
  // 1. SOLID GROUNDED STONE FOUNDATION & PLINTH (y = 0..GRADE)
  // =========================================================================
  g.box(PLINTH_X0, 0, PLINTH_Z0, PLINTH_X1, 3, PLINTH_Z1, P.plinthDark);
  g.box(PLINTH_X0 + 1, 4, PLINTH_Z0 + 1, PLINTH_X1 - 1, GRADE - 1, PLINTH_Z1 - 1, P.plinthMain);
  // Top plinth curb stone around perimeter
  g.box(PLINTH_X0 + 1, GRADE, PLINTH_Z0 + 1, PLINTH_X1 - 1, GRADE, PLINTH_Z1 - 1, P.plinthTrim);
  // Mossy plinth stone accents along base courses
  for (let x = PLINTH_X0 + 4; x < PLINTH_X1 - 4; x += 17) {
    g.box(x, 1, PLINTH_Z1 - 1, x + 5, 3, PLINTH_Z1, P.mossStone);
    g.box(x + 3, 1, PLINTH_Z0, x + 8, 3, PLINTH_Z0 + 1, P.mossStone);
  }
  for (let z = PLINTH_Z0 + 6; z < PLINTH_Z1 - 6; z += 19) {
    g.box(PLINTH_X0, 1, z, PLINTH_X0 + 1, 3, z + 5, P.mossStone);
    g.box(PLINTH_X1 - 1, 1, z, PLINTH_X1, 3, z + 5, P.mossStone);
  }

  // Cobblestone yard apron in front of Inn & Stable (Z = 123..146)
  for (let x = PLINTH_X0 + 4; x <= PLINTH_X1 - 4; x += 6) {
    for (let z = 124; z <= PLINTH_Z1 - 2; z += 6) {
      const alt = ((Math.floor(x / 6) + Math.floor(z / 6)) % 2) === 0;
      g.box(x, GRADE, z, Math.min(x + 5, PLINTH_X1 - 4), GRADE, Math.min(z + 5, PLINTH_Z1 - 2), alt ? P.cobbleA : P.cobbleB);
    }
  }

  // =========================================================================
  // 2. MAIN TWO-STORY COACHING INN SHELL (X = 12..154, Z = 16..126, Y = 8..112)
  // =========================================================================
  // Lower stone-base dado (y = 8..24) + upper warm plaster walls (y = 25..112)
  g.box(INN_X0, GRADE, INN_Z0, INN_X1, 24, INN_Z1, P.plinthMain);
  g.box(INN_X0, 25, INN_Z0, INN_X1, PLATE, INN_Z1, P.plasterMain);
  // Carve walkable 2-story interior volume (wall thickness = 6 voxels)
  g.clearBox(INN_X0 + 6, GRADE + 1, INN_Z0 + 6, INN_X1 - 6, PLATE - 1, INN_Z1 - 6);

  // Ground Tavern checkered oak plank floor (y = GRADE)
  for (let x = INN_X0 + 6; x <= INN_X1 - 6; x += 8) {
    for (let z = INN_Z0 + 6; z <= INN_Z1 - 6; z += 8) {
      const alt = ((Math.floor(x / 8) + Math.floor(z / 8)) % 2) === 0;
      g.box(
        x,
        GRADE,
        z,
        Math.min(x + 7, INN_X1 - 6),
        GRADE,
        Math.min(z + 7, INN_Z1 - 6),
        alt ? P.floorA : P.floorB,
      );
    }
  }

  // Second-floor structural timber joists & floorboards (y = FLOOR2_Y - 4 .. FLOOR2_Y)
  g.box(INN_X0 + 5, FLOOR2_Y - 2, INN_Z0 + 5, INN_X1 - 5, FLOOR2_Y, INN_Z1 - 5, P.floorA);
  for (let x = INN_X0 + 10; x <= INN_X1 - 10; x += 14) {
    g.box(x, FLOOR2_Y - 5, INN_Z0 + 6, x + 3, FLOOR2_Y - 3, INN_Z1 - 6, P.timberDark);
  }
  // Open stairwell cutout in 2nd-floor deck for carved staircase (X = 128..148, Z = 30..92)
  g.clearBox(128, FLOOR2_Y - 5, 30, 148, FLOOR2_Y + 1, 92);

  // =========================================================================
  // 3. ATTACHED TIMBER-FRAMED SIDE HORSE STABLE WING & HAYLOFT (X = 154..228, Z = 22..122)
  // =========================================================================
  g.box(STABLE_X0, GRADE, STABLE_Z0, STABLE_X1, 22, STABLE_Z1, P.plinthMain);
  g.box(STABLE_X0, 23, STABLE_Z0, STABLE_X1, STABLE_PLATE, STABLE_Z1, P.plasterAlt);
  // Carve walkable stable ground floor & upper hayloft
  g.clearBox(STABLE_X0 + 4, GRADE + 1, STABLE_Z0 + 5, STABLE_X1 - 5, STABLE_PLATE - 1, STABLE_Z1 - 5);

  // Cobblestone stable floor (y = GRADE)
  for (let x = STABLE_X0 + 4; x <= STABLE_X1 - 5; x += 6) {
    for (let z = STABLE_Z0 + 5; z <= STABLE_Z1 - 5; z += 6) {
      const alt = ((Math.floor(x / 6) + Math.floor(z / 6)) % 2) === 0;
      g.box(
        x,
        GRADE,
        z,
        Math.min(x + 5, STABLE_X1 - 5),
        GRADE,
        Math.min(z + 5, STABLE_Z1 - 5),
        alt ? P.cobbleA : P.cobbleB,
      );
    }
  }

  // Hayloft timber floor deck (y = STABLE_LOFT_Y - 3 .. STABLE_LOFT_Y)
  g.box(STABLE_X0 + 3, STABLE_LOFT_Y - 2, STABLE_Z0 + 4, STABLE_X1 - 4, STABLE_LOFT_Y, STABLE_Z1 - 4, P.floorB);
  for (let z = STABLE_Z0 + 10; z <= STABLE_Z1 - 10; z += 14) {
    g.box(STABLE_X0 + 4, STABLE_LOFT_Y - 5, z, STABLE_X1 - 5, STABLE_LOFT_Y - 3, z + 3, P.timberDark);
  }
  // Open ladder/hay-drop hatch near the rear-west corner of the stable loft
  g.clearBox(160, STABLE_LOFT_Y - 5, 30, 174, STABLE_LOFT_Y + 1, 46);

  // Ground-floor interior passage between Tavern and Stable (Z = 92..112, y = 9..46)
  g.clearBox(INN_X1 - 6, GRADE + 1, 92, STABLE_X0 + 5, 46, 112);
  g.box(INN_X1 - 5, 47, 90, STABLE_X0 + 4, 50, 114, P.timberDark);

  // Upper-floor interior doorway between Guest Corridor and Hayloft (Z = 56..78, y = 67..100)
  g.clearBox(INN_X1 - 6, FLOOR2_Y + 1, 56, STABLE_X0 + 5, 100, 78);
  g.box(INN_X1 - 5, 101, 54, STABLE_X0 + 4, 104, 80, P.timberDark);

  // =========================================================================
  // 4. FOUR-SIDE ARCHITECTURAL RELIEF, HALF-TIMBERING, QUOINS & WINDOWS
  // =========================================================================
  const frontInn = wallFrame(g, 'front', INN_Z1);
  const rearInn = wallFrame(g, 'rear', INN_Z0);
  const leftInn = wallFrame(g, 'left', INN_X0);
  const frontStable = wallFrame(g, 'front', STABLE_Z1);
  const rearStable = wallFrame(g, 'rear', STABLE_Z0);
  const rightStable = wallFrame(g, 'right', STABLE_X1);

  // Helper to apply rich 3D timber-frame relief grid (d = 1..2 -> 2-voxel jump) + belt courses
  const frameHalfTimber = (stamp, u0, u1, posts, vGrade, vMid, vTop, addBraces = true) => {
    // Stone dado water-table cap
    stamp(u0, 23, 0, u1, 25, 2, P.quoinLight);
    // Mid-story timber jetty band & cornice
    stamp(u0, vMid - 3, 0, u1, vMid + 1, 2, P.timberDark);
    stamp(u0, vMid + 2, 0, u1, vMid + 3, 1, P.timberMid);
    // Upper frieze rail & plate beam
    stamp(u0, vTop - 16, 0, u1, vTop - 14, 2, P.timberMain);
    stamp(u0, vTop - 3, 0, u1, vTop, 2, P.timberDark);
    // Ground mid-rail
    stamp(u0, vGrade + 36, 0, u1, vGrade + 38, 2, P.timberMain);
    // Vertical posts
    for (const u of posts) {
      stamp(u - 1, vGrade + 16, 0, u + 1, vTop, 2, P.timberMain);
    }
    // Alternating corner stone quoins on lower masonry zone
    for (let y = vGrade + 1; y <= 23; y += 5) {
      const qLen = ((y - vGrade) % 10 === 1) ? 7 : 4;
      stamp(u0, y, 0, u0 + qLen, Math.min(y + 3, 23), 2, P.quoinLight);
      stamp(u1 - qLen, y, 0, u1, Math.min(y + 3, 23), 2, P.quoinLight);
    }
    // Diagonal timber knee-braces in upper bays
    if (addBraces) {
      for (let i = 0; i < posts.length - 1; i += 1) {
        const pu0 = posts[i];
        const pu1 = posts[i + 1];
        if (pu1 - pu0 >= 14) {
          stampWallBrace(stamp, pu0 + 2, vMid + 4, pu0 + 10, vMid + 14, 1, 2, P.timberDark);
          stampWallBrace(stamp, pu1 - 2, vMid + 4, pu1 - 10, vMid + 14, 1, 2, P.timberDark);
        }
      }
    }
  };

  // --- 4A. FRONT INN FACADE (Z = 126, X = 12..154) ---
  frameHalfTimber(frontInn, INN_X0, INN_X1, [14, 34, 52, 102, 124, 152], GRADE, FLOOR2_Y, PLATE, true);

  // Main Tavern Portal (X = 56..98, Y = 9..62 -> 43x54 voxels = 2.69m x 3.375m clear)
  g.clearBox(56, GRADE + 1, INN_Z1 - 6, 98, 62, INN_Z1 + 3);
  // Flanking stepped stone piers & arched voussoir portal ring
  steppedPier(frontInn, { center: 53, base: GRADE + 1, spring: 46, half: 3, stone: P.quoinMid, trim: P.quoinLight });
  steppedPier(frontInn, { center: 101, base: GRADE + 1, spring: 46, half: 3, stone: P.quoinMid, trim: P.quoinLight });
  archRing(frontInn, {
    center: 77,
    spring: 42,
    radius: 21,
    thickness: 5,
    depth: 4,
    stone: P.quoinMid,
    joint: P.quoinDark,
    key: P.quoinLight,
  });
  // Reclear portal arch interior to keep full clear passage
  for (let dx = -21; dx <= 21; dx += 1) {
    const archY = 42 + Math.floor(Math.sqrt(Math.max(0, 21 * 21 - dx * dx)));
    g.clearBox(77 + dx, GRADE + 1, INN_Z1 - 6, 77 + dx, Math.min(62, archY), INN_Z1 + 2);
  }
  // Open double oak tavern doors swung inward against the jambs
  g.box(56, GRADE + 1, INN_Z1 - 14, 58, 52, INN_Z1 - 5, P.timberMid);
  g.box(96, GRADE + 1, INN_Z1 - 14, 98, 52, INN_Z1 - 5, P.timberMid);
  // Iron door bands
  for (const hy of [18, 34, 48]) {
    g.box(56, hy, INN_Z1 - 13, 59, hy + 1, INN_Z1 - 6, P.iron, 'forged_metal');
    g.box(95, hy, INN_Z1 - 13, 98, hy + 1, INN_Z1 - 6, P.iron, 'forged_metal');
  }

  // Front Inn Ground-Floor Windows flanking the portal
  stampInnWindow(g, 'front', INN_Z1, 32, 26, 9, 22, P, glassPanes, true);
  stampInnWindow(g, 'front', INN_Z1, 126, 26, 9, 22, P, glassPanes, true);

  // Front Inn 2nd-Floor Balcony Doorway (X = 66..88, Y = 67..101)
  g.clearBox(66, FLOOR2_Y + 1, INN_Z1 - 6, 88, 101, INN_Z1 + 3);
  frontInn(63, FLOOR2_Y + 1, -2, 65, 102, 2, P.timberDark);
  frontInn(89, FLOOR2_Y + 1, -2, 91, 102, 2, P.timberDark);
  frontInn(62, 102, -2, 92, 105, 3, P.timberDark);
  // Front Inn 2nd-Floor Guest Room Windows
  stampInnWindow(g, 'front', INN_Z1, 34, 74, 8, 20, P, glassPanes, true);
  stampInnWindow(g, 'front', INN_Z1, 124, 74, 8, 20, P, glassPanes, true);

  // --- 4B. COZY CANTILEVERED 2ND-FLOOR GUEST BALCONY (X = 18..148, Z = 127..143) ---
  // Balcony timber deck slab (y = 63..66)
  g.box(18, FLOOR2_Y - 3, INN_Z1 + 1, 148, FLOOR2_Y, 143, P.timberMain);
  g.box(17, FLOOR2_Y - 1, 142, 149, FLOOR2_Y, 144, P.timberDark);
  // Heavy carved cantilevered corbel brackets + front porch timber columns
  const porchPostsX = [20, 48, 106, 146];
  for (const px of porchPostsX) {
    // Stone plinth pad & solid oak porch column from ground to balcony deck
    g.box(px - 3, GRADE + 1, 138, px + 3, GRADE + 6, 144, P.quoinLight);
    g.box(px - 2, GRADE + 7, 139, px + 2, FLOOR2_Y - 3, 143, P.timberMain);
    // Curved timber knee-braces supporting balcony deck
    g.box(px - 2, FLOOR2_Y - 12, 135, px + 2, FLOOR2_Y - 4, 139, P.timberDark);
    g.box(px - 5, FLOOR2_Y - 9, 140, px + 5, FLOOR2_Y - 4, 142, P.timberDark);
    // Upper balcony roof posts (y = 67..109)
    g.box(px - 2, FLOOR2_Y + 1, 139, px + 2, PLATE - 3, 143, P.timberMain);
    // Balcony post capitals
    g.box(px - 3, PLATE - 5, 138, px + 3, PLATE - 3, 144, P.timberDark);
  }
  // Intermediate cantilevered corbel beams under balcony deck
  for (let bx = 30; bx <= 136; bx += 14) {
    g.box(bx - 1, FLOOR2_Y - 6, INN_Z1 + 1, bx + 1, FLOOR2_Y - 4, 141, P.timberDark);
    g.box(bx - 1, FLOOR2_Y - 10, INN_Z1 + 1, bx + 1, FLOOR2_Y - 7, INN_Z1 + 7, P.timberDark);
  }
  // Balcony balustrade railing (front Z = 142, west X = 19, east X = 147)
  g.box(18, FLOOR2_Y + 13, 141, 148, FLOOR2_Y + 15, 143, P.timberDark);
  g.box(18, FLOOR2_Y + 2, 141, 148, FLOOR2_Y + 3, 143, P.timberMid);
  for (let rx = 24; rx <= 142; rx += 5) {
    g.box(rx, FLOOR2_Y + 4, 141, rx + 1, FLOOR2_Y + 12, 142, P.timberMid);
  }
  for (const sx of [19, 147]) {
    g.box(sx, FLOOR2_Y + 13, INN_Z1 + 1, sx + 1, FLOOR2_Y + 15, 143, P.timberDark);
    for (let rz = INN_Z1 + 4; rz <= 139; rz += 5) {
      g.box(sx, FLOOR2_Y + 4, rz, sx + 1, FLOOR2_Y + 12, rz + 1, P.timberMid);
    }
  }
  // Balcony timber canopy fascia & pitched awning eaves (y = 106..113)
  g.box(16, PLATE - 5, 139, 150, PLATE - 2, 144, P.timberDark);
  for (let step = 0; step < 5; step += 1) {
    g.box(15, PLATE - 2 + step, 145 - step * 3, 151, PLATE - 1 + step, 146 - step * 2, step % 2 === 0 ? P.roofMain : P.roofAlt);
  }
  // Hanging timber-and-iron Inn Signboard projecting from front porch post (X = 106)
  g.box(105, 50, 143, 107, 52, 150, P.iron, 'forged_metal');
  g.box(106, 40, 145, 106, 49, 150, P.timberMid);
  g.box(105, 42, 146, 107, 47, 149, P.brass, 'forged_metal');

  // --- 4C. REAR INN FACADE (Z = 16, X = 12..154) ---
  frameHalfTimber(rearInn, INN_X0, INN_X1, [14, 34, 56, 108, 132, 152], GRADE, FLOOR2_Y, PLATE, true);
  // Rear kitchen service door (X = 114..134, Y = 9..46)
  g.clearBox(114, GRADE + 1, INN_Z0 - 2, 134, 46, INN_Z0 + 6);
  rearInn(111, GRADE + 1, -2, 113, 47, 2, P.quoinLight);
  rearInn(135, GRADE + 1, -2, 137, 47, 2, P.quoinLight);
  rearInn(110, 47, -2, 138, 50, 3, P.timberDark);
  // Rear windows (West side of chimney + upper floor both sides)
  stampInnWindow(g, 'rear', INN_Z0, 36, 28, 8, 20, P, glassPanes, true);
  stampInnWindow(g, 'rear', INN_Z0, 36, 74, 8, 20, P, glassPanes, true);
  stampInnWindow(g, 'rear', INN_Z0, 126, 74, 8, 20, P, glassPanes, true);
  // Rear timber firewood shelter shed leaning against West rear bay (X = 16..54, Z = 8..15)
  for (const fx of [18, 36, 52]) {
    g.box(fx - 1, GRADE + 1, 9, fx + 1, 24, 11, P.timberMain);
  }
  g.box(16, 24, 8, 54, 26, 15, P.roofMain);
  // Stacked split firewood logs under shelter
  for (let lx = 22; lx <= 48; lx += 4) {
    g.box(lx, GRADE + 1, 10, lx + 2, GRADE + 8, 14, lx % 8 === 0 ? P.timberMid : P.barrelWood);
  }

  // --- 4D. WEST (LEFT) INN FACADE (X = 12, Z = 16..126) ---
  frameHalfTimber(leftInn, INN_Z0, INN_Z1, [18, 42, 68, 96, 124], GRADE, FLOOR2_Y, PLATE, true);
  // Projecting stone buttresses along West wall for deep 3D silhouette
  for (const bz of [42, 96]) {
    steppedPier(leftInn, { center: bz, base: GRADE + 1, spring: 42, half: 3, stone: P.quoinMid, trim: P.quoinLight });
  }
  // West Ground & Upper Floor Windows
  stampInnWindow(g, 'left', INN_X0, 70, 28, 9, 20, P, glassPanes, true);
  stampInnWindow(g, 'left', INN_X0, 44, 74, 8, 20, P, glassPanes, true);
  stampInnWindow(g, 'left', INN_X0, 94, 74, 8, 20, P, glassPanes, true);
  // West cellar barrel rack & flower-box shelves
  g.box(INN_X0 - 6, GRADE + 1, 58, INN_X0 - 1, GRADE + 10, 82, P.timberMain);
  for (const kz of [62, 70, 78]) {
    g.box(INN_X0 - 5, GRADE + 11, kz - 2, INN_X0 - 1, GRADE + 17, kz + 2, P.barrelWood);
    g.box(INN_X0 - 5, GRADE + 13, kz - 2, INN_X0 - 1, GRADE + 14, kz + 2, P.iron, 'forged_metal');
  }

  // --- 4E. FRONT STABLE WING FACADE (Z = 122, X = 154..228) ---
  frameHalfTimber(frontStable, STABLE_X0, STABLE_X1, [156, 174, 191, 208, 226], GRADE, STABLE_LOFT_Y, STABLE_PLATE, true);
  // Wide carriage/horse stable arched entry (X = 169..213, Y = 9..56)
  g.clearBox(169, GRADE + 1, STABLE_Z1 - 6, 213, 56, STABLE_Z1 + 3);
  // Heavy timber stable doorway posts & diagonal arch braces
  frontStable(165, GRADE + 1, -2, 168, 58, 2, P.timberDark);
  frontStable(214, GRADE + 1, -2, 217, 58, 2, P.timberDark);
  frontStable(164, 57, -2, 218, 60, 3, P.timberDark);
  stampWallBrace(frontStable, 169, 44, 179, 56, 0, 2, P.timberMain);
  stampWallBrace(frontStable, 213, 44, 203, 56, 0, 2, P.timberMain);

  // Hayloft Wide Loading Door (X = 178..204, Y = 65..95) with open timber shutters
  g.clearBox(178, STABLE_LOFT_Y + 3, STABLE_Z1 - 6, 204, 95, STABLE_Z1 + 3);
  frontStable(175, STABLE_LOFT_Y + 2, -2, 177, 96, 2, P.timberDark);
  frontStable(205, STABLE_LOFT_Y + 2, -2, 207, 96, 2, P.timberDark);
  frontStable(174, 96, -2, 208, 99, 3, P.timberDark);
  // Open hinged hayloft barn shutters flanking the opening
  frontStable(163, STABLE_LOFT_Y + 4, 1, 174, 94, 2, P.shutterWood);
  frontStable(208, STABLE_LOFT_Y + 4, 1, 219, 94, 2, P.shutterWood);
  for (const hy of [70, 88]) {
    frontStable(163, hy, 2, 175, hy + 1, 2, P.iron, 'forged_metal');
    frontStable(207, hy, 2, 219, hy + 1, 2, P.iron, 'forged_metal');
  }
  // Golden hay bales peeking out of the hayloft threshold
  g.box(180, STABLE_LOFT_Y + 1, STABLE_Z1 - 12, 194, STABLE_LOFT_Y + 10, STABLE_Z1 - 1, P.hayBright);
  g.box(192, STABLE_LOFT_Y + 1, STABLE_Z1 - 15, 203, STABLE_LOFT_Y + 8, STABLE_Z1 - 4, P.hayMid);

  // Projecting Hay-Hoist Boom Beam & Iron Pulley Wheel above Hayloft Door
  g.box(STABLE_CX - 2, 102, STABLE_Z1 - 4, STABLE_CX + 2, 106, STABLE_Z1 + 16, P.timberDark);
  g.box(STABLE_CX - 1, 96, STABLE_Z1 + 11, STABLE_CX + 1, 101, STABLE_Z1 + 15, P.iron, 'forged_metal');
  g.box(STABLE_CX, 84, STABLE_Z1 + 13, STABLE_CX, 95, STABLE_Z1 + 13, P.hayDark);

  // --- 4F. REAR STABLE WING FACADE (Z = 22, X = 154..228) ---
  frameHalfTimber(rearStable, STABLE_X0, STABLE_X1, [156, 176, 198, 226], GRADE, STABLE_LOFT_Y, STABLE_PLATE, true);
  stampInnWindow(g, 'rear', STABLE_Z0, 176, 32, 7, 16, P, glassPanes, true);
  stampInnWindow(g, 'rear', STABLE_Z0, 206, 32, 7, 16, P, glassPanes, true);
  stampInnWindow(g, 'rear', STABLE_Z0, 191, 72, 8, 16, P, glassPanes, true);

  // --- 4G. EAST (RIGHT) STABLE WING FACADE (X = 228, Z = 22..122) ---
  frameHalfTimber(rightStable, STABLE_Z0, STABLE_Z1, [24, 48, 72, 96, 120], GRADE, STABLE_LOFT_Y, STABLE_PLATE, true);
  // Three arched horse-stall ventilation windows along ground floor + 2 loft windows
  stampInnWindow(g, 'right', STABLE_X1, 38, 34, 6, 14, P, glassPanes, true);
  stampInnWindow(g, 'right', STABLE_X1, 72, 34, 6, 14, P, glassPanes, true);
  stampInnWindow(g, 'right', STABLE_X1, 106, 34, 6, 14, P, glassPanes, true);
  stampInnWindow(g, 'right', STABLE_X1, 54, 72, 7, 16, P, glassPanes, true);
  stampInnWindow(g, 'right', STABLE_X1, 90, 72, 7, 16, P, glassPanes, true);
  // Exterior timber saddle-rack & lean-to hay awning along East wall
  for (const ez of [48, 72, 96]) {
    g.box(STABLE_X1 + 1, GRADE + 1, ez - 1, STABLE_X1 + 6, 26, ez + 1, P.timberMain);
  }
  g.box(STABLE_X1 + 1, 26, 44, STABLE_X1 + 6, 28, 100, P.roofMain);
  g.box(STABLE_X1 + 1, GRADE + 1, 52, STABLE_X1 + 5, GRADE + 11, 68, P.hayBright);
  g.box(STABLE_X1 + 1, GRADE + 1, 76, STABLE_X1 + 5, GRADE + 9, 92, P.hayMid);

  // =========================================================================
  // 5. WALKABLE TWO-STORY INTERIOR: TAVERN, STAIRS, GUEST ROOMS & HORSE STALLS
  // =========================================================================
  // 5A. Tavern Bar Counter & Rear Ale Kegs (West side of Ground Tavern)
  g.box(22, GRADE + 1, 34, 38, GRADE + 15, 86, P.timberMain);
  g.box(20, GRADE + 16, 32, 40, GRADE + 17, 88, P.timberMid);
  // Ale barrels behind the bar
  for (const bz of [42, 56, 70]) {
    g.box(19, GRADE + 1, bz - 4, 25, GRADE + 12, bz + 4, P.barrelWood);
    g.box(19, GRADE + 4, bz - 4, 25, GRADE + 5, bz + 4, P.iron, 'forged_metal');
    g.box(19, GRADE + 9, bz - 4, 25, GRADE + 10, bz + 4, P.iron, 'forged_metal');
  }
  // Tavern oak dining tables & benches
  for (const [tx, tz] of [
    [60, 74],
    [102, 74],
    [102, 46],
  ]) {
    // Tabletop & trestle legs
    g.box(tx - 10, GRADE + 11, tz - 6, tx + 10, GRADE + 12, tz + 6, P.timberMid);
    g.box(tx - 8, GRADE + 1, tz - 4, tx - 6, GRADE + 10, tz + 4, P.timberDark);
    g.box(tx + 6, GRADE + 1, tz - 4, tx + 8, GRADE + 10, tz + 4, P.timberDark);
    // Flanking benches
    g.box(tx - 9, GRADE + 6, tz - 11, tx + 9, GRADE + 7, tz - 8, P.timberMain);
    g.box(tx - 9, GRADE + 6, tz + 8, tx + 9, GRADE + 7, tz + 11, P.timberMain);
  }
  // Woven frontier hearth rug in front of the fireplace
  g.box(64, GRADE, 36, 100, GRADE, 56, P.rugCrimson);
  g.box(68, GRADE, 40, 96, GRADE, 52, P.rugGold);

  // 5B. Carved Timber Staircase (X = 128..147, Z = 30..92, ascending -Z from y=9 to y=66)
  const stairSteps = 28;
  for (let i = 0; i < stairSteps; i += 1) {
    const sy = GRADE + 1 + i * 2;
    const sz = 88 - i * 2;
    g.box(130, sy, sz - 2, 147, sy + 1, sz, P.timberMid);
    // Solid support stringer under treads
    g.box(130, GRADE + 1, sz - 2, 132, sy, sz, P.timberDark);
    // Turned baluster & sloped oak handrail on West side of stair
    if (i % 3 === 0) {
      g.box(130, sy + 2, sz - 1, 131, sy + 12, sz, P.timberMain);
    }
    g.box(129, sy + 12, sz - 2, 132, sy + 13, sz, P.timberDark);
  }
  // Upper stairwell safety guardrail around opening on 2nd floor
  g.box(126, FLOOR2_Y + 1, 30, 128, FLOOR2_Y + 14, 92, P.timberMain);
  g.box(126, FLOOR2_Y + 14, 29, 129, FLOOR2_Y + 15, 93, P.timberDark);
  for (let rz = 34; rz <= 88; rz += 6) {
    g.clearBox(126, FLOOR2_Y + 3, rz, 128, FLOOR2_Y + 12, rz + 3);
  }

  // 5C. Second-Floor Guest Rooms & Interior Timber Partitions (y = 67..110)
  // Partition wall separating West Guest Room (X = 18..58) from Central Corridor
  g.box(58, FLOOR2_Y + 1, INN_Z0 + 6, 61, PLATE - 2, INN_Z1 - 6, P.plasterWarm);
  g.clearBox(58, FLOOR2_Y + 1, 62, 61, FLOOR2_Y + 34, 80); // Doorway into West Guest Room
  // Partition wall separating North-East Guest Chamber (X = 94..122, Z = 22..72)
  g.box(94, FLOOR2_Y + 1, INN_Z0 + 6, 97, PLATE - 2, 72, P.plasterWarm);
  g.box(94, FLOOR2_Y + 1, 70, 124, PLATE - 2, 73, P.plasterWarm);
  g.clearBox(102, FLOOR2_Y + 1, 70, 118, FLOOR2_Y + 34, 73); // Doorway into NE Guest Room
  // Guest beds (West room & NE room)
  for (const [bx, bz] of [
    [24, 34],
    [100, 30],
  ]) {
    g.box(bx, FLOOR2_Y + 1, bz, bx + 20, FLOOR2_Y + 8, bz + 14, P.timberMain);
    g.box(bx + 1, FLOOR2_Y + 8, bz + 1, bx + 19, FLOOR2_Y + 10, bz + 13, P.bedLinen);
    g.box(bx + 7, FLOOR2_Y + 9, bz + 1, bx + 19, FLOOR2_Y + 11, bz + 13, P.bedBlanket);
    g.box(bx, FLOOR2_Y + 1, bz, bx + 2, FLOOR2_Y + 16, bz + 14, P.timberDark); // Headboard
  }

  // 5D. Ground-Floor Horse Stalls, Partitions & Hay Mangers (East Stable Wing)
  for (const stallZ of [54, 84]) {
    // Timber stall divider wall from East wall (X = 222) to central aisle (X = 184)
    g.box(184, GRADE + 1, stallZ - 1, 222, GRADE + 24, stallZ + 1, P.timberMain);
    // Vertical iron stall grille bars on top of divider
    for (let gx = 188; gx <= 218; gx += 4) {
      g.box(gx, GRADE + 25, stallZ, gx, GRADE + 34, stallZ, P.iron, 'forged_metal');
    }
    g.box(184, GRADE + 35, stallZ - 1, 222, GRADE + 36, stallZ + 1, P.timberDark);
    // Corner stall post
    g.box(183, GRADE + 1, stallZ - 2, 186, STABLE_LOFT_Y - 3, stallZ + 2, P.timberDark);
  }
  // Timber hay mangers filled with golden hay in each of the 3 stalls
  for (const mz of [38, 68, 98]) {
    g.box(212, GRADE + 10, mz - 7, 222, GRADE + 17, mz + 7, P.timberMid);
    g.box(213, GRADE + 16, mz - 6, 221, GRADE + 21, mz + 6, P.hayBright);
    g.box(215, GRADE + 20, mz - 4, 220, GRADE + 23, mz + 4, P.hayMid);
  }
  // Stacked hay bales in the Upper Hayloft (y = STABLE_LOFT_Y + 1 .. 92)
  g.box(196, STABLE_LOFT_Y + 1, 32, 220, STABLE_LOFT_Y + 14, 58, P.hayBright);
  g.box(202, STABLE_LOFT_Y + 15, 36, 218, STABLE_LOFT_Y + 24, 54, P.hayMid);
  g.box(164, STABLE_LOFT_Y + 1, 74, 182, STABLE_LOFT_Y + 12, 96, P.hayMid);

  // =========================================================================
  // 6. FRONT STABLE YARD: RECESSED WATERING TROUGH & HITCHING RAIL
  // =========================================================================
  stampHorseWateringTrough(g, P);

  // Frontier Timber Hitching Rail & Lantern Posts (X = 202..228, Z = 136..140)
  for (const hx of [204, 216, 228]) {
    g.box(hx - 1, GRADE + 1, 137, hx + 1, 26, 139, P.timberDark);
    g.box(hx - 2, 27, 136, hx + 2, 28, 140, P.timberMid);
  }
  g.box(203, 21, 138, 229, 23, 138, P.timberMain);
  // Iron tethering rings along hitching rail
  for (const rx of [209, 222]) {
    g.box(rx, 20, 139, rx + 1, 21, 140, P.iron, 'forged_metal');
  }

  // Warm Coach Lanterns flanking portal, stable entry, and balcony
  stampWallLantern(g, 48, 44, 143, 0, 1, P);
  stampWallLantern(g, 106, 44, 143, 0, 1, P);
  stampWallLantern(g, 165, 46, STABLE_Z1 + 1, 0, 1, P);
  stampWallLantern(g, 217, 46, STABLE_Z1 + 1, 0, 1, P);
  stampWallLantern(g, 48, 92, 143, 0, 1, P);
  stampWallLantern(g, 106, 92, 143, 0, 1, P);

  // Planter greenery boxes along front stone plinth corners
  for (const [px0, px1, pz0, pz1] of [
    [10, 26, 130, 136],
    [130, 148, 130, 136],
    [228, 234, 120, 132],
  ]) {
    g.box(px0, GRADE + 1, pz0, px1, GRADE + 6, pz1, P.timberMain);
    g.box(px0 + 1, GRADE + 7, pz0 + 1, px1 - 1, GRADE + 10, pz1 - 1, P.foliageDark);
    g.box(px0 + 2, GRADE + 10, pz0 + 2, px1 - 2, GRADE + 12, pz1 - 2, P.foliageGreen);
  }

  // =========================================================================
  // 7. PITCHED WOOD-SHINGLE ROOFS, GABLES & DORMERS
  // =========================================================================
  // 7A. Main Inn Pitched East-West Roof (X = 6..160, Z = 8..134, ridge along X at Z = INN_CZ = 71)
  const innHalfSpan = 63; // 71 - 8 = 63
  const innRoofRise = 33; // Y = 111..144
  for (let dy = 0; dy <= innRoofRise; dy += 1) {
    const y = PLATE - 1 + dy;
    const insetZ = Math.round((dy / innRoofRise) * (innHalfSpan - 2));
    const z0 = 8 + insetZ;
    const z1 = 134 - insetZ;
    if (z0 > z1) break;
    g.box(6, y, z0, 160, y + 1, z1, dy % 3 === 0 ? P.roofAlt : P.roofMain);
    // Hollow attic interior
    if (z0 + 5 < z1 - 5) {
      g.clearBox(INN_X0 + 5, y, z0 + 5, INN_X1 - 5, y + 1, z1 - 5);
    }
    // Fill West and East Inn gable pediments
    const gz0 = Math.max(INN_Z0, z0 + 2);
    const gz1 = Math.min(INN_Z1, z1 - 2);
    if (gz0 <= gz1) {
      g.box(INN_X0, y, gz0, INN_X0 + 5, y, gz1, P.plasterMain);
      g.box(INN_X1 - 5, y, gz0, INN_X1, y, gz1, P.plasterMain);
      // Exposed timber bargeboards at gable ends
      g.box(6, y, z0, 8, y + 1, z0 + 4, P.timberDark);
      g.box(6, y, z1 - 4, 8, y + 1, z1, P.timberDark);
      g.box(158, y, z0, 160, y + 1, z0 + 4, P.timberDark);
      g.box(158, y, z1 - 4, 160, y + 1, z1, P.timberDark);
    }
  }
  // Main Inn timber ridge beam & decorative finials
  g.box(5, PLATE + innRoofRise, INN_CZ - 2, 161, PLATE + innRoofRise + 2, INN_CZ + 2, P.roofRidge);
  for (const fx of [8, 158]) {
    g.box(fx - 1, PLATE + innRoofRise + 3, INN_CZ - 1, fx + 1, PLATE + innRoofRise + 5, INN_CZ + 1, P.iron, 'forged_metal');
    g.box(fx, PLATE + innRoofRise + 6, INN_CZ, fx, PLATE + innRoofRise + 7, INN_CZ, P.brass, 'forged_metal');
  }
  // West gable king-post & collar timber truss relief
  g.box(INN_X0 - 1, PLATE + 1, INN_CZ - 2, INN_X0 - 1, PLATE + innRoofRise - 4, INN_CZ + 2, P.timberDark);
  g.box(INN_X0 - 1, PLATE + 10, INN_CZ - 24, INN_X0 - 1, PLATE + 12, INN_CZ + 24, P.timberMain);
  // Gable attic circular louver vent
  g.box(INN_X0 - 1, PLATE + 14, INN_CZ - 5, INN_X0, PLATE + 22, INN_CZ + 5, P.timberDark);
  g.box(INN_X0 - 1, PLATE + 16, INN_CZ - 3, INN_X0, PLATE + 20, INN_CZ + 3, P.iron, 'forged_metal');

  // 7B. Attached Horse Stable Cross-Gable Pitched Roof (X = 148..234, Z = 16..128, ridge along Z at X = STABLE_CX = 191)
  const stHalfSpan = 43; // 191 - 148 = 43
  const stRoofRise = 30; // Y = 103..133
  for (let dy = 0; dy <= stRoofRise; dy += 1) {
    const y = STABLE_PLATE - 1 + dy;
    const insetX = Math.round((dy / stRoofRise) * (stHalfSpan - 2));
    const x0 = 148 + insetX;
    const x1 = 234 - insetX;
    if (x0 > x1) break;
    g.box(x0, y, 16, x1, y + 1, 128, dy % 3 === 0 ? P.roofAlt : P.roofMain);
    // Hollow hayloft gable attic
    if (x0 + 5 < x1 - 5) {
      g.clearBox(Math.max(STABLE_X0 + 4, x0 + 5), y, STABLE_Z0 + 5, Math.min(STABLE_X1 - 5, x1 - 5), y + 1, STABLE_Z1 - 5);
    }
    // Fill Front and Rear Hayloft Gable Pediments
    const gx0 = Math.max(STABLE_X0, x0 + 2);
    const gx1 = Math.min(STABLE_X1, x1 - 2);
    if (gx0 <= gx1) {
      g.box(gx0, y, STABLE_Z1 - 4, gx1, y, STABLE_Z1, P.plasterAlt);
      g.box(gx0, y, STABLE_Z0, gx1, y, STABLE_Z0 + 4, P.plasterAlt);
      // Exposed bargeboards at front/rear hayloft gable eaves
      g.box(x0, y, 126, x0 + 4, y + 1, 128, P.timberDark);
      g.box(x1 - 4, y, 126, x1, y + 1, 128, P.timberDark);
      g.box(x0, y, 16, x0 + 4, y + 1, 18, P.timberDark);
      g.box(x1 - 4, y, 16, x1, y + 1, 18, P.timberDark);
    }
  }
  // Stable ridge timber & weathervane finial on front hayloft gable
  g.box(STABLE_CX - 2, STABLE_PLATE + stRoofRise, 15, STABLE_CX + 2, STABLE_PLATE + stRoofRise + 2, 129, P.roofRidge);
  g.box(STABLE_CX, STABLE_PLATE + stRoofRise + 3, 126, STABLE_CX, STABLE_PLATE + stRoofRise + 10, 126, P.iron, 'forged_metal');
  g.box(STABLE_CX - 4, STABLE_PLATE + stRoofRise + 8, 126, STABLE_CX + 4, STABLE_PLATE + stRoofRise + 9, 126, P.brass, 'forged_metal');
  // Front hayloft gable king-post & collar beam
  g.box(STABLE_CX - 2, STABLE_PLATE, STABLE_Z1 + 1, STABLE_CX + 2, STABLE_PLATE + stRoofRise - 3, STABLE_Z1 + 1, P.timberDark);
  g.box(STABLE_CX - 18, STABLE_PLATE + 8, STABLE_Z1 + 1, STABLE_CX + 18, STABLE_PLATE + 10, STABLE_Z1 + 1, P.timberMain);

  // 7C. Pitched Roof Dormers (Two on Front Inn slope, One on Rear Inn slope)
  const stampDormer = (cx, faceZ, dir) => {
    const zNear = dir > 0 ? faceZ - 16 : faceZ;
    const zFar = dir > 0 ? faceZ : faceZ + 16;
    // Dormer cheeks & front face (y = 114..128)
    g.box(cx - 10, 114, zNear, cx + 10, 128, zFar, P.plasterWarm);
    g.clearBox(cx - 7, 116, zNear + 2, cx + 7, 126, zFar - 2);
    // Timber corner posts & sill
    g.box(cx - 11, 114, faceZ - (dir > 0 ? 1 : 0), cx - 9, 128, faceZ + (dir > 0 ? 1 : 0), P.timberDark);
    g.box(cx + 9, 114, faceZ - (dir > 0 ? 1 : 0), cx + 11, 128, faceZ + (dir > 0 ? 1 : 0), P.timberDark);
    // Clear dormer window opening & mullions
    g.clearBox(cx - 6, 117, faceZ - 3, cx + 6, 126, faceZ + 3);
    g.box(cx, 117, faceZ, cx, 126, faceZ, P.timberDark);
    g.box(cx - 6, 121, faceZ, cx + 6, 121, faceZ, P.timberDark);
    g.box(cx - 8, 115, faceZ - 1, cx + 8, 116, faceZ + dir * 2, P.timberMid);
    glassPanes.push({
      position: localPos(cx, 121.5, faceZ - dir),
      rotation: [0, 0, 0],
      size: [round4(13 * VOXEL_M), round4(10 * VOXEL_M)],
      tint: 0xe6bc73,
    });
    // Miniature pitched dormer roof
    for (let dy = 0; dy <= 7; dy += 1) {
      const dx = Math.round(dy * 1.5);
      g.box(
        cx - 13 + dx,
        128 + dy,
        zNear - (dir < 0 ? 3 : 0),
        cx + 13 - dx,
        129 + dy,
        zFar + (dir > 0 ? 3 : 0),
        dy % 2 === 0 ? P.roofMain : P.roofAlt,
      );
    }
    g.box(cx - 1, 136, zNear - (dir < 0 ? 3 : 0), cx + 1, 137, zFar + (dir > 0 ? 3 : 0), P.roofRidge);
  };
  stampDormer(48, 126, 1);
  stampDormer(114, 126, 1);
  stampDormer(124, 16, -1);

  // =========================================================================
  // 8. FRONTIER COACHING PENNANTS & AWNING BANNERS (clothParts)
  // =========================================================================
  const bannerSpecs = [
    { x: 34, y: 46, z: 147, size: [0.6, 1.35], tint: P.awningRust },
    { x: 126, y: 46, z: 147, size: [0.6, 1.35], tint: P.awningCream },
    { x: 168, y: 84, z: STABLE_Z1 + 6, size: [0.55, 1.2], tint: P.awningRust },
    { x: 214, y: 84, z: STABLE_Z1 + 6, size: [0.55, 1.2], tint: P.awningCream },
  ];
  for (let i = 0; i < bannerSpecs.length; i += 1) {
    const bs = bannerSpecs[i];
    // Wrought-iron banner outrigger anchored to balcony/stable facade
    g.box(bs.x - 1, bs.y + 11, bs.z - 5, bs.x + 1, bs.y + 12, bs.z + 1, P.iron, 'forged_metal');
    g.box(bs.x - 4, bs.y + 11, bs.z, bs.x + 4, bs.y + 12, bs.z, P.brass, 'forged_metal');
    clothParts.push({
      position: localPos(bs.x, bs.y, bs.z),
      size: bs.size,
      tint: bs.tint,
      pin: 'top',
      amplitude: 0.06,
      phase: i * 1.1,
    });
  }

  // =========================================================================
  // 9. GRAND HEARTH FIREPLACE & TRUE HOLLOW VERTICAL CHIMNEY FLUE
  // Stamped AFTER roof so flue shaft stays 100% continuous from y=16 to y=149.
  // =========================================================================
  stampGrandHearthAndChimney(g, P);

  return finish(entryId, g, ctx, {
    facadePlan,
    interiorMeta,
    glassPanes: Object.freeze(glassPanes),
    clothParts: Object.freeze(clothParts),
    groundOffsetY: 0,
  });
}

// [s2w6-upgrade] Pure-data Wave 6 interface upgrade (zero geometry rewrite)
export const interactionSockets = Object.freeze([{"id":"sock_main_threshold_door","kind":"door","approachLocal":{"position":{"x":0,"y":0,"z":5.3438},"yaw":0},"contactLocal":{"position":{"x":0,"y":0,"z":4.4438},"yaw":0},"exitLocal":{"position":{"x":0,"y":0,"z":5.3438},"yaw":3.1416}},{"id":"sock_primary_work_station","kind":"station","approachLocal":{"position":{"x":-1.5356,"y":0,"z":0.0609},"yaw":3.1416},"contactLocal":{"position":{"x":-1.5356,"y":0,"z":-0.6891},"yaw":3.1416},"exitLocal":{"position":{"x":-1.5356,"y":0,"z":0.0609},"yaw":6.2832}},{"id":"sock_service_counter","kind":"counter","approachLocal":{"position":{"x":1.5356,"y":0,"z":1.1634},"yaw":3.1416},"contactLocal":{"position":{"x":1.5356,"y":0,"z":0.4134},"yaw":3.1416},"exitLocal":{"position":{"x":1.5356,"y":0,"z":1.1634},"yaw":6.2832}},{"id":"sock_supply_storage_chest","kind":"storage","approachLocal":{"position":{"x":1.5356,"y":0,"z":-0.1269},"yaw":3.1416},"contactLocal":{"position":{"x":1.5356,"y":0,"z":-0.8269},"yaw":3.1416},"exitLocal":{"position":{"x":1.5356,"y":0,"z":-0.1269},"yaw":6.2832}},{"id":"sock_hearth_lantern_light","kind":"light","approachLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":0},"contactLocal":{"position":{"x":0,"y":1.4,"z":0},"yaw":0},"exitLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":3.1416}}]);
export const furnishingMeta = Object.freeze({ interactionSockets });
export const atomicSpec = Object.freeze({"version":1,"ports":[{"id":"main_threshold_door","kind":"door","socket":"sock_main_threshold_door","at":[0,0,4.4438]},{"id":"primary_work_station","kind":"station","socket":"sock_primary_work_station","at":[-1.5356,0,-0.6891],"domain":"cooking"},{"id":"service_counter","kind":"counter","socket":"sock_service_counter","at":[1.5356,0,0.4134]},{"id":"supply_storage_chest","kind":"storage","socket":"sock_supply_storage_chest","at":[1.5356,0,-0.8269],"accepts":["goods","supplies"],"slots":12},{"id":"hearth_lantern_light","kind":"light","socket":"sock_hearth_lantern_light","at":[0,1.4,0]}]});
export const kineticParts = Object.freeze([]);
const _S2W6_FLOORS = Object.freeze([0]);
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[15.425,10.3625,9.9876],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-3.1122,0,0],"yaw":0,"sizeM":[0.8,1.4,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_common_room","floorId":0,"kind":"hall","x":-2.6676,"z":0,"hx":2.8899,"hz":3.4913,"floorY":0,"ceiling":3.25},{"roomId":"f0_hearth_kitchen","floorId":0,"kind":"kitchen","x":2.9299,"z":0,"hx":2.6276,"hz":3.4913,"floorY":0,"ceiling":3.25}],"connectors":[{"id":"door_plan_primary_f0","kind":"doorway","from":"f0_common_room","to":"f0_hearth_kitchen","points":[[-1.2227,0,0],[1.6161,0,0]]}],"targets":[{"id":"target_f0_common_room","kind":"room","at":[-2.6676,0,0]},{"id":"target_f0_hearth_kitchen","kind":"room","at":[2.9299,0,0]}],"parts":[{"id":"finish_trim","roomId":"f0_common_room"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_common_room","floorId":0,"kind":"hall","x":-3.1122,"z":0,"hx":2.4453,"hz":3.4913,"floorY":0,"ceiling":3.25},{"roomId":"f0_hearth_kitchen","floorId":0,"kind":"kitchen","x":2.4853,"z":0,"hx":3.0722,"hz":3.4913,"floorY":0,"ceiling":3.25}],"connectors":[{"id":"door_plan_alt_f0","kind":"doorway","from":"f0_common_room","to":"f0_hearth_kitchen","points":[[-1.8895,0,0],[0.9492,0,0]]}],"targets":[{"id":"target_f0_common_room","kind":"room","at":[-3.1122,0,0]},{"id":"target_f0_hearth_kitchen","kind":"room","at":[2.4853,0,0]}],"parts":[{"id":"finish_trim","roomId":"f0_common_room"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};
export function build(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? args[0] : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const handle = _s2w6BaseBuild(...args);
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
    const floors = Array.isArray(prevMeta.floors) && prevMeta.floors.length ? prevMeta.floors : _S2W6_FLOORS;
    handle.interiorMeta = Object.freeze({ ...prevMeta, variantKey, floors, roomKitStatus: 'enterable' });
    handle.roomKit = roomKit;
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
