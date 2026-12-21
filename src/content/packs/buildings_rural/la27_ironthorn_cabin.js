/**
 * @file src/content/packs/buildings_rural/la27_ironthorn_cabin.js
 * Skill 15 Mastercraft standalone building module for LA27 Buildings Rural (Seat 8):
 * `c1_rural_ironthorn_larch_snowroof_cabin` (北境抗雪厚落叶松猎户木屋 / Ironthorn Heavy Larch Snow-Shedding Trapper Cabin).
 *
 * Northern heavy-log larch trapper cabin architecture:
 * - Solid grounded frost-heave fieldstone plinth from y = 0 with snow-drifted corners,
 *   vent arches, stone entry steps, and stacked birch firewood cordwood under both eaves.
 * - Heavy saddle-notched larch log walls with protruding notched corner log-ends, deep-set
 *   frost-shuttered cabin windows (`glassPanes`), and heavy diagonal snow-load timber braces.
 * - Covered South snow-entry vestibule porch (`snow_entry_vestibule`) stocked with wooden
 *   fur-stretching frames, mounted laced snowshoes, split birch firewood stacks, hanging
 *   storm lanterns, and heavy wool wind-curtains and clan banners (`clothParts`).
 * - Extra-steep snow-shedding T-gable heavy-timber roof layered with sculpted snow-drifts,
 *   icicle eaves, and crossed gable timber ridge finials.
 * - Walkable warm larch interior (`main_trapper_hall`) with a stone fireplace hearth
 *   connected to a TRUE hollow unobstructed vertical chimney flue straight through the
 *   chimney crown (`interiorMeta.flueChannels`, zero baked static fire or smoke).
 */

import { archRing, steppedPier, wallFrame } from '../../../core/ArchitecturalRelief.js';
import { finish, grid, paint } from '../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c1_rural_ironthorn_larch_snowroof_cabin';

const VOXEL_SIZE = 1 / 16; // 0.0625m
const DIM_X = 208; // 13.00m (occupied x = 4..203 -> 200 voxels = 12.5m)
const DIM_Y = 160; // 10.00m (occupied y = 0..153 -> 154 voxels = 9.625m)
const DIM_Z = 176; // 11.00m (occupied z = 4..171 -> 168 voxels = 10.5m)

export const facadePlan = Object.freeze({
  a: 22,
  b: 186,
  c: 20,
  d: 126,
  grade: 14,
  plate: 78,
});

const FLOOR_Y = facadePlan.grade; // 14 -> 0.875m
const PLATE_Y = facadePlan.plate; // 78 -> 4.875m
const CHIMNEY_TOP_Y = 153; // 9.5625m chimney crown

const r3 = (n) => Number(n.toFixed(3));
const r4 = (n) => Number(n.toFixed(4));

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  storyHeightsMeters: Object.freeze([
    r3((PLATE_Y - FLOOR_Y) * VOXEL_SIZE),
  ]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'main_trapper_hall',
      name: '落叶松猎户主屋暖厅',
      floor: 1,
      floorYMeters: r3(FLOOR_Y * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 28, x1: 180, y0: FLOOR_Y + 1, y1: PLATE_Y - 2, z0: 26, z1: 120 }),
      walkable: true,
    }),
    Object.freeze({
      id: 'snow_entry_vestibule',
      name: '南侧避雪门廊玄关',
      floor: 1,
      floorYMeters: r3(FLOOR_Y * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 74, x1: 134, y0: FLOOR_Y + 1, y1: 72, z0: 127, z1: 158 }),
      walkable: true,
    }),
  ]),
  stairs: Object.freeze([
    Object.freeze({
      id: 'south_porch_entry_steps',
      fromFloor: 0,
      toFloor: 1,
      boundsVoxels: Object.freeze({ x0: 84, x1: 124, y0: 0, y1: FLOOR_Y, z0: 158, z1: 171 }),
      direction: 'north',
    }),
  ]),
  doors: Object.freeze([
    Object.freeze({
      id: 'vestibule_outer_entry',
      face: 'front',
      floor: 1,
      clearWidthMeters: r3(36 * VOXEL_SIZE),
      clearHeightMeters: r3(42 * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 86, x1: 121, y0: FLOOR_Y + 1, y1: 56, z0: 154, z1: 164 }),
    }),
    Object.freeze({
      id: 'cabin_main_door',
      face: 'front',
      floor: 1,
      clearWidthMeters: r3(28 * VOXEL_SIZE),
      clearHeightMeters: r3(40 * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 90, x1: 117, y0: FLOOR_Y + 1, y1: 54, z0: 120, z1: 130 }),
    }),
  ]),
  flueChannels: Object.freeze([
    Object.freeze({
      id: 'north_stone_hearth_chimney_flue',
      hearthBoundsVoxels: Object.freeze({ x0: 95, x1: 113, y0: FLOOR_Y + 1, y1: 35, z0: 22, z1: 36 }),
      boundsVoxels: Object.freeze({ x0: 100, x1: 108, y0: 20, y1: CHIMNEY_TOP_Y, z0: 16, z1: 24 }),
      hollow: true,
      hearthFloors: Object.freeze([0]),
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '北境抗雪厚落叶松猎户木屋',
  nameZh: '北境抗雪厚落叶松猎户木屋',
  nameEn: 'Ironthorn Heavy Larch Snow-Shedding Trapper Cabin',
  lore: '铁荆霜脊林海中的抗雪猎户厚原木屋，抗冻石基承托十字咬合落叶松粗木墙与大陡坡积雪木瓦屋顶，南出避雪玄关门廊挂毛皮绷架与雪鞋，北墙石壁炉直通空心烟道。',
  category: 'building',
  archetype: 'ArchitecturalMassingAndDecayBase',
  baseClass: 'ArchitecturalMassingAndDecayBase',
  polityId: 'marches_ironthorn',
  buildingRole: 'northern_trapper_cabin',
  stories: 1,
  footprintW: r3(200 * VOXEL_SIZE),
  footprintD: r3(168 * VOXEL_SIZE),
  wallHeightM: r3(PLATE_Y * VOXEL_SIZE),
  totalHeightM: r3(154 * VOXEL_SIZE),
  roofStyle: 'extra_steep_snow_T_gable',
  massingTopology: 'T_junction',
  signatureFeature: 'steep_snow_roof_vestibule_and_hollow_hearth_flue',
  voxelSize: VOXEL_SIZE,
  voxelSizeMeters: VOXEL_SIZE,
  gridDims: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
  tags: Object.freeze(['rural', 'northern', 'trapper_cabin', 'snow_roof', 'larch_log']),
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
  return (x, y, z) => fn(Math.floor(x / step) * step, Math.floor(y / step) * step, Math.floor(z / step) * step);
}

function addStormLantern(g, cx, topY, cz, P) {
  clampBox(g, cx, topY - 2, cz, cx, topY, cz, P.iron, 'forged_metal');
  clampBox(g, cx - 2, topY - 4, cz - 2, cx + 2, topY - 3, cz + 2, P.iron, 'forged_metal');
  clampBox(g, cx - 2, topY - 8, cz - 2, cx + 2, topY - 5, cz + 2, P.lanternGlow, 'emissive_glass');
  for (const dx of [-2, 2]) {
    for (const dz of [-2, 2]) {
      clampBox(g, cx + dx, topY - 8, cz + dz, cx + dx, topY - 5, cz + dz, P.iron, 'forged_metal');
    }
  }
  clampBox(g, cx - 2, topY - 9, cz - 2, cx + 2, topY - 9, cz + 2, P.bronze, 'forged_metal');
}

function addFrostShutteredWindow(g, stamp, face, plane, uCenter, vBase, halfW, height, P, glassSpecs) {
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

  // Recessed warm amber interior hearth-light glow
  stamp(u0 + 1, vBase + 1, -4, u1 - 1, v1 - 1, -4, P.windowGlow, 'emissive_glass');
  // Thick larch cross-mullions
  for (let u = u0; u <= u1; u += 4) {
    stamp(u, vBase, -3, u, v1, -1, P.larchDarkFlat);
  }
  for (let v = vBase; v <= v1; v += 6) {
    stamp(u0, v, -3, u1, v, -1, P.larchDarkFlat);
  }
  // Heavy larch jambs, snow-capped sill & sloped frost rain-hood
  stamp(u0 - 2, vBase, -1, u0, v1, 2, P.larchMidFlat);
  stamp(u1, vBase, -1, u1 + 2, v1, 2, P.larchMidFlat);
  stamp(u0 - 3, vBase - 2, -1, u1 + 3, vBase - 1, 3, P.larchDarkFlat);
  stamp(u0 - 2, vBase, 1, u1 + 2, vBase, 3, P.snowBright);
  stamp(u0 - 4, v1 + 1, -1, u1 + 4, v1 + 3, 4, P.larchDarkFlat);
  stamp(u0 - 4, v1 + 4, 1, u1 + 4, v1 + 4, 4, P.snowBright);

  // Heavy winter shutters with forged iron strap hinges
  for (const dir of [-1, 1]) {
    const su0 = dir < 0 ? u0 - 7 : u1 + 3;
    const su1 = dir < 0 ? u0 - 3 : u1 + 7;
    stamp(su0, vBase, 1, su1, v1, 2, P.shutterSlate);
    stamp(su0, vBase + 3, 2, su1, vBase + 4, 3, P.larchDarkFlat);
    stamp(su0, v1 - 4, 2, su1, v1 - 3, 3, P.larchDarkFlat);
    stamp(dir < 0 ? su1 - 1 : su0, vBase + 3, 3, dir < 0 ? su1 : su0 + 1, vBase + 4, 3, P.iron, 'forged_metal');
    stamp(dir < 0 ? su1 - 1 : su0, v1 - 4, 3, dir < 0 ? su1 : su0 + 1, v1 - 3, 3, P.iron, 'forged_metal');
  }

  glassSpecs.push({
    face,
    plane,
    u: uCenter,
    v: vBase + height * 0.5,
    d: -2.2,
    size: [r3((halfW * 2 - 1) * VOXEL_SIZE), r3((height - 1) * VOXEL_SIZE)],
    tint: 0xffd98a,
  });
}

function addBirchFirewoodStack(g, x0, y0, z0, x1, y1, z1, alongX, P) {
  // Timber end-posts framing the firewood rick
  if (alongX) {
    clampBox(g, x0, y0, z0, x0 + 1, y1 + 2, z1, P.larchDarkFlat);
    clampBox(g, x1 - 1, y0, z0, x1, y1 + 2, z1, P.larchDarkFlat);
    for (let y = y0; y <= y1; y += 3) {
      for (let x = x0 + 2; x <= x1 - 2; x += 3) {
        clampBox(g, x, y, z0, Math.min(x1 - 2, x + 2), Math.min(y1, y + 2), z1, P.birchBark);
        clampBox(g, x + 1, y + 1, z1, x + 1, y + 1, z1, P.birchEnd);
      }
    }
  } else {
    clampBox(g, x0, y0, z0, x1, y1 + 2, z0 + 1, P.larchDarkFlat);
    clampBox(g, x0, y0, z1 - 1, x1, y1 + 2, z1, P.larchDarkFlat);
    for (let y = y0; y <= y1; y += 3) {
      for (let z = z0 + 2; z <= z1 - 2; z += 3) {
        clampBox(g, x0, y, z, x1, Math.min(y1, y + 2), Math.min(z1 - 2, z + 2), P.birchBark);
        clampBox(g, x0, y + 1, z + 1, x0, y + 1, z + 1, P.birchEnd);
        clampBox(g, x1, y + 1, z + 1, x1, y + 1, z + 1, P.birchEnd);
      }
    }
  }
}

function _s2w6BaseBuild(ctx = {}) {
  const g = grid(DIM_X, DIM_Y, DIM_Z, VOXEL_SIZE);
  const { a, b, c, d, grade, plate } = facadePlan;

  const P = {
    basaltDark: coarsePaint('ashlar', 0x3b3f45, 5),
    fieldStone: coarsePaint('ashlar', 0x5d6268, 5),
    stoneQuoin: 0x898d92,
    stoneCap: 0xa2a5a8,
    mortarDark: 0x3a3d40,
    larchDark: coarsePaint('timber', 0x452d1d, 4),
    larchDarkFlat: 0x452d1d,
    larchMid: coarsePaint('timber', 0x6b4528, 4),
    larchMidFlat: 0x6b4528,
    larchWarm: coarsePaint('timber', 0x8a5b35, 4),
    larchWarmFlat: 0x8a5b35,
    larchEnd: 0xb68a5c,
    chinkingLight: 0xc2b69d,
    plankFloor: coarsePaint('timber', 0x996d44, 4),
    roofSlate: coarsePaint('tile', 0x39434e, 4),
    roofSlateAlt: coarsePaint('tile', 0x4c5866, 4),
    shutterSlate: 0x354b57,
    snowBright: 0xedf4fa,
    snowShade: 0xd2e1ee,
    icicleBlue: 0xb4ddf2,
    birchBark: 0xd9d4c7,
    birchEnd: 0xc49c68,
    peltGrey: 0x7c7469,
    peltRed: 0x9c5534,
    iron: 0x2d333b,
    bronze: 0xb5883c,
    windowGlow: 0xffd578,
    lanternGlow: 0xffe296,
    woolCurtain: 0x7c342b,
    clanCrimson: 0x9c2824,
    clanSlate: 0x2e4352,
    hearthChar: 0x2a2b2d,
  };

  const glassSpecs = [];
  const clothSpecs = [];

  // =========================================================================
  // 1. FROST-HEAVE FIELDSTONE PLINTH & SNOW-BANKED GROUND APRON (y = 0..14)
  // =========================================================================
  // Broad frost-heave stone apron grounding the entire footprint (x = 4..203, z = 4..171)
  clampBox(g, 4, 0, 4, 203, 5, 171, P.basaltDark);
  clampBox(g, 10, 6, 10, 197, grade, 132, P.fieldStone);
  // Porch stone plinth projecting South (x = 64..144, z = 126..162, y = 5..14)
  clampBox(g, 64, 5, 126, 144, grade, 162, P.fieldStone);
  // Front stone entry steps (x = 84..124, z = 158..171)
  clampBox(g, 84, 5, 158, 124, 12, 162, P.fieldStone);
  clampBox(g, 86, 5, 163, 122, 9, 166, P.fieldStone);
  clampBox(g, 88, 5, 167, 120, 6, 171, P.stoneCap);
  for (const sx of [81, 123]) {
    clampBox(g, sx, 6, 158, sx + 3, 18, 168, P.stoneQuoin);
    clampBox(g, sx, 19, 158, sx + 3, 20, 168, P.snowBright);
  }
  // Sculpted snow-drift banks hugging the plinth apron corners & north/west/east ledges
  clampBox(g, 4, 6, 4, 203, 7, 10, P.snowBright);
  clampBox(g, 4, 6, 10, 10, 8, 171, P.snowBright);
  clampBox(g, 197, 6, 10, 203, 8, 171, P.snowBright);
  clampBox(g, 10, 6, 134, 62, 7, 171, P.snowShade);
  clampBox(g, 146, 6, 134, 197, 7, 171, P.snowShade);
  clampBox(g, 14, 8, 138, 46, 10, 162, P.snowBright);
  clampBox(g, 162, 8, 138, 192, 10, 162, P.snowBright);

  // Recessed frost-vent arches cut into the stone plinth skirt
  for (const ax of [42, 166]) {
    g.clearBox(ax - 5, 6, 127, ax + 5, 11, 133);
    g.clearBox(ax - 5, 6, 9, ax + 5, 11, 16);
  }
  for (const az of [44, 74, 104]) {
    g.clearBox(9, 6, az - 5, 16, 11, az + 5);
    g.clearBox(191, 6, az - 5, 198, 11, az + 5);
  }

  // Stacked winter birch firewood cordwood ricks sheltered under West & East eaves
  addBirchFirewoodStack(g, 13, grade + 1, 34, 20, grade + 17, 68, false, P);
  addBirchFirewoodStack(g, 188, grade + 1, 34, 195, grade + 17, 68, false, P);

  // =========================================================================
  // 2. HEAVY SADDLE-NOTCHED LARCH LOG CABIN SHELL & INTERIOR (y = 14..78)
  // =========================================================================
  // Main cabin log shell (x = 22..186, z = 20..126, wall thickness = 6)
  clampBox(g, a, grade, c, b, plate, d, P.larchMid);
  // Carve walkable warm larch interior (x = 28..180, y = 15..75, z = 26..120)
  g.clearBox(a + 6, grade + 1, c + 6, b - 6, plate - 2, d - 6);
  // Warm larch plank floor & heavy dark-larch overhead ceiling beams
  clampBox(g, a + 6, grade, c + 6, b - 6, grade, d - 6, P.plankFloor);
  for (let bx = a + 20; bx <= b - 20; bx += 24) {
    clampBox(g, bx - 2, plate - 5, c + 6, bx + 2, plate - 2, d - 6, P.larchDarkFlat);
  }

  // Horizontal saddle-notched log courses + recessed chinking bands on all 4 facades
  const fFront = wallFrame(g, 'front', d);
  const fRear = wallFrame(g, 'rear', c);
  const fLeft = wallFrame(g, 'left', a);
  const fRight = wallFrame(g, 'right', b);

  for (let y = grade + 2; y <= plate - 4; y += 6) {
    // Alternating protruding rounded heavy larch log drums (depth +2) & recessed chinking seam (depth +0)
    fFront(a, y, 1, b, y + 3, 2, P.larchWarm);
    fRear(a, y, 1, b, y + 3, 2, P.larchWarm);
    fLeft(c, y + 2, 1, d, y + 5, 2, P.larchMid);
    fRight(c, y + 2, 1, d, y + 5, 2, P.larchMid);
    // Saddle-notched protruding corner log-ends sticking 5 voxels beyond every corner!
    for (const cz of [c + 2, d - 2]) {
      clampBox(g, a - 5, y, cz - 2, a - 1, y + 3, cz + 2, P.larchDarkFlat);
      clampBox(g, a - 5, y + 1, cz - 1, a - 5, y + 2, cz + 1, P.larchEnd);
      clampBox(g, b + 1, y, cz - 2, b + 5, y + 3, cz + 2, P.larchDarkFlat);
      clampBox(g, b + 5, y + 1, cz - 1, b + 5, y + 2, cz + 1, P.larchEnd);
    }
    for (const cx of [a + 2, b - 2]) {
      clampBox(g, cx - 2, y + 2, c - 5, cx + 2, y + 5, c - 1, P.larchDarkFlat);
      clampBox(g, cx - 1, y + 3, c - 5, cx + 1, y + 4, c - 5, P.larchEnd);
      clampBox(g, cx - 2, y + 2, d + 1, cx + 2, y + 5, d + 5, P.larchDarkFlat);
      clampBox(g, cx - 1, y + 3, d + 5, cx + 1, y + 4, d + 5, P.larchEnd);
    }
  }

  // Stepped basalt lower piers & vertical snow-load buck-posts on all 4 facades
  for (const px of [32, 66, 142, 176]) {
    steppedPier(fFront, { center: px, base: grade, spring: 72, half: 2, stone: P.larchDarkFlat, trim: P.stoneQuoin });
    steppedPier(fRear, { center: px, base: grade, spring: 72, half: 2, stone: P.larchDarkFlat, trim: P.stoneQuoin });
  }
  for (const pz of [30, 56, 90, 116]) {
    steppedPier(fLeft, { center: pz, base: grade, spring: 72, half: 2, stone: P.larchDarkFlat, trim: P.stoneQuoin });
    steppedPier(fRight, { center: pz, base: grade, spring: 72, half: 2, stone: P.larchDarkFlat, trim: P.stoneQuoin });
  }

  // Deep-set frost-shuttered cabin windows (`glassPanes`) on all 4 walls
  addFrostShutteredWindow(g, fFront, 'front', d, 49, 34, 6, 20, P, glassSpecs);
  addFrostShutteredWindow(g, fFront, 'front', d, 159, 34, 6, 20, P, glassSpecs);
  addFrostShutteredWindow(g, fRear, 'rear', c, 49, 34, 6, 20, P, glassSpecs);
  addFrostShutteredWindow(g, fRear, 'rear', c, 159, 34, 6, 20, P, glassSpecs);
  addFrostShutteredWindow(g, fLeft, 'left', a, 73, 34, 7, 20, P, glassSpecs);
  addFrostShutteredWindow(g, fRight, 'right', b, 73, 34, 7, 20, P, glassSpecs);

  // Main Cabin Door opening from South vestibule porch into main hall (clear x = 90..117, y = 15..54)
  g.clearBox(90, grade + 1, d - 6, 117, 54, d + 4);
  archRing(fFront, {
    center: 104,
    spring: 40,
    radius: 14,
    thickness: 3,
    depth: 4,
    stone: P.larchDarkFlat,
    joint: P.chinkingLight,
    key: P.iron,
  });

  // =========================================================================
  // 3. TRUE HOLLOW UNOBSTRUCTED STONE FIREPLACE HEARTH & CHIMNEY FLUE
  //    (STRICTLY ZERO STATIC FIRE OR SMOKE VOXELS!)
  // =========================================================================
  // Broad fieldstone chimney breast anchored to North wall (x = 88..120, z = 12..34, y = 14..42)
  clampBox(g, 88, grade, 12, 120, 42, 34, P.fieldStone);
  // Hearth firebox opening facing South into main trapper hall (x = 95..113, y = 15..34, z = 22..36)
  g.clearBox(95, grade + 1, 22, 113, 34, 36);
  // Charred basalt hearthstone floor & forged-iron log andirons (ZERO fire/smoke!)
  clampBox(g, 94, grade, 22, 114, grade, 37, P.hearthChar);
  clampBox(g, 98, grade + 1, 25, 99, grade + 3, 31, P.iron, 'forged_metal');
  clampBox(g, 109, grade + 1, 25, 110, grade + 3, 31, P.iron, 'forged_metal');
  // Heavy larch timber mantelpiece shelf
  clampBox(g, 86, 35, 22, 122, 38, 36, P.larchDarkFlat);
  // Vertical tapered stone chimney stack rising straight through steep roof to y = 153
  clampBox(g, 94, 42, 11, 114, 148, 29, P.fieldStone);
  clampBox(g, 92, 146, 9, 116, 149, 31, P.stoneCap);
  // Corner stone cap piers & snow-dusted stone chimney rain-cap (leaving flue 100% open!)
  for (const cx of [94, 112]) {
    for (const cz of [11, 27]) {
      clampBox(g, cx, 149, cz, cx + 2, 152, cz + 2, P.stoneQuoin);
    }
  }
  clampBox(g, 92, 152, 9, 116, 153, 31, P.stoneCap);
  // Carve TRUE hollow unobstructed vertical chimney flue straight up from firebox throat through crown!
  g.clearBox(100, 20, 16, 108, 151, 24);
  // Open 4-sided exhaust throat between the corner stone cap piers (y = 149..151)
  g.clearBox(97, 149, 14, 111, 151, 26);

  // =========================================================================
  // 4. INTERIOR WARM TRAPPER HALL FURNISHINGS
  // =========================================================================
  // Central skinning & provisioning larch table
  clampBox(g, 86, grade + 1, 66, 122, grade + 10, 86, P.larchDarkFlat);
  g.clearBox(89, grade + 1, 69, 119, grade + 7, 83);
  clampBox(g, 90, grade + 11, 70, 116, grade + 11, 82, P.peltRed);
  // West timber trapper bunk with fur blanket
  clampBox(g, 32, grade + 1, 32, 62, grade + 8, 52, P.larchMidFlat);
  clampBox(g, 34, grade + 9, 34, 60, grade + 10, 50, P.peltGrey);
  // East storage barrels & salted venison provision chest
  for (const [bx, bz] of [[168, 36], [168, 48], [168, 108]]) {
    clampBox(g, bx - 3, grade + 1, bz - 3, bx + 3, grade + 10, bz + 3, P.larchWarmFlat);
    clampBox(g, bx - 3, grade + 3, bz - 3, bx + 3, grade + 3, bz + 3, P.iron, 'forged_metal');
    clampBox(g, bx - 3, grade + 8, bz - 3, bx + 3, grade + 8, bz + 3, P.iron, 'forged_metal');
  }

  // =========================================================================
  // 5. COVERED SOUTH SNOW-ENTRY VESTIBULE PORCH & TRAPPER PROPS (z = 126..160)
  // =========================================================================
  const px0 = 68;
  const px1 = 140;
  const pz1 = 160;
  // Porch timber plank deck
  clampBox(g, px0, grade, d + 1, px1, grade, pz1, P.plankFloor);
  // Heavy larch porch columns & snow-load diagonal knee-braces (y = 15..72)
  for (const [cx, cz] of [
    [px0 + 2, pz1 - 2], [84, pz1 - 2], [124, pz1 - 2], [px1 - 2, pz1 - 2],
    [px0 + 2, 144], [px1 - 2, 144],
  ]) {
    clampBox(g, cx - 2, grade + 1, cz - 2, cx + 2, 72, cz + 2, P.larchDarkFlat);
    clampBox(g, cx - 3, grade + 1, cz - 3, cx + 3, grade + 4, cz + 3, P.stoneQuoin);
  }
  // Porch top wall-plates & header lintel beams
  clampBox(g, px0, 68, pz1 - 3, px1, 72, pz1, P.larchDarkFlat);
  clampBox(g, px0, 68, d, px0 + 3, 72, pz1, P.larchDarkFlat);
  clampBox(g, px1 - 3, 68, d, px1, 72, pz1, P.larchDarkFlat);
  // Porch waist-high horizontal log railings (leaving central entry x = 86..121 open!)
  for (const [rx0, rx1] of [[px0 + 2, 84], [124, px1 - 2]]) {
    clampBox(g, rx0, grade + 1, pz1 - 2, rx1, grade + 14, pz1 - 1, P.larchMidFlat);
    clampBox(g, rx0, grade + 15, pz1 - 2, rx1, grade + 16, pz1, P.larchDarkFlat);
  }
  for (const rx of [px0 + 2, px1 - 2]) {
    clampBox(g, rx - 1, grade + 1, d + 2, rx + 1, grade + 14, pz1 - 2, P.larchMidFlat);
    clampBox(g, rx - 1, grade + 15, d + 2, rx + 1, grade + 16, pz1 - 2, P.larchDarkFlat);
  }

  // Porch Trapper Props:
  // 1) Wooden fur-stretching frames (`毛皮绷架`) on West porch bay (x = 73..84, z = 132..148)
  for (const fz of [134, 144]) {
    clampBox(g, 73, grade + 1, fz, 74, grade + 24, fz + 8, P.larchWarmFlat);
    clampBox(g, 74, grade + 4, fz + 2, 75, grade + 20, fz + 6, fz === 134 ? P.peltGrey : P.peltRed);
  }
  // 2) Mounted laced ash-wood snowshoes (`雪鞋`) beside the cabin door (x = 123..133, z = d + 1..d + 3)
  for (const sx of [124, 131]) {
    clampBox(g, sx - 2, grade + 18, d + 2, sx + 2, grade + 34, d + 3, P.larchEnd);
    clampBox(g, sx - 1, grade + 21, d + 3, sx + 1, grade + 31, d + 3, P.chinkingLight);
  }
  // 3) Split birch firewood stack piled along East porch side (x = 126..137, z = 136..152)
  addBirchFirewoodStack(g, 128, grade + 1, 136, 136, grade + 15, 152, false, P);

  // Hanging storm lanterns under porch entrance eave
  addStormLantern(g, 84, 67, pz1 + 3, P);
  addStormLantern(g, 124, 67, pz1 + 3, P);

  // =========================================================================
  // 6. EXTRA-STEEP SNOW-SHEDDING T-GABLE ROOF, SNOW DRIFTS & ICICLE EAVES
  // =========================================================================
  // Main cabin extra-steep gable roof (x = 8..200, z = 6..140, ridge along X at z = 73, rise = 66!)
  const rcz = 73;
  const rHalfZ = 67;
  const roofRise = 66; // peaks at y = 78 + 66 = 144
  // Projecting dark-larch rafter tails under North & South main eaves
  for (let x = 14; x <= 194; x += 8) {
    clampBox(g, x, plate - 3, 8, x + 1, plate - 1, c, P.larchDarkFlat);
    clampBox(g, x, plate - 3, d, x + 1, plate - 1, 138, P.larchDarkFlat);
  }
  for (let z = 6; z <= 140; z += 1) {
    const v = Math.abs(z - rcz) / rHalfZ;
    const h = plate + Math.round(roofRise * Math.max(0, 1 - v));
    for (let x = 8; x <= 200; x += 1) {
      const rib = Math.floor(x / 5) % 2 === 0 ? 1 : 0;
      clampBox(g, x, Math.max(plate, h - 3), z, x, h + rib, z, rib ? P.roofSlate : P.roofSlateAlt);
      // Layered snow-drifts resting on the steep roof slopes (thicker near ridge & eave pockets)
      const driftWave = Math.sin(x * 0.08 + z * 0.05);
      if (v < 0.88 && (driftWave > -0.35 || v > 0.65)) {
        const snowThick = v > 0.7 ? 2 : 1;
        clampBox(g, x, h + rib + 1, z, x, h + rib + snowThick, z, driftWave > 0.2 ? P.snowBright : P.snowShade);
      }
    }
    // Fill West & East heavy-log gable triangles cleanly
    if (z >= c && z <= d && h > plate + 1) {
      const logCol = Math.floor((h - plate) / 5) % 2 === 0 ? P.larchMid : P.larchWarm;
      clampBox(g, a, plate, z, a + 4, h - 3, z, logCol);
      clampBox(g, b - 4, plate, z, b, h - 3, z, logCol);
    }
  }
  // Heavy larch main ridge beam & crossed Ironthorn gable finials reaching y = 151
  clampBox(g, 8, 143, rcz - 2, 200, 146, rcz + 2, P.larchDarkFlat);
  clampBox(g, 10, 147, rcz - 1, 198, 147, rcz + 1, P.snowBright);
  for (const fx of [10, 198]) {
    for (let k = 0; k <= 6; k += 1) {
      clampBox(g, fx - 1, 144 + k, rcz - k, fx + 1, 145 + k, rcz - k + 1, P.larchDarkFlat);
      clampBox(g, fx - 1, 144 + k, rcz + k - 1, fx + 1, 145 + k, rcz + k, P.larchDarkFlat);
    }
  }

  // Intersecting steep T-gable roof over South snow-entry vestibule porch (x = 58..150, z = 116..168)
  const prcx = 104;
  const pHalfX = 46;
  const pRise = 42; // peaks at y = 72 + 42 = 114
  for (let x = 58; x <= 150; x += 1) {
    const u = Math.abs(x - prcx) / pHalfX;
    const h = 72 + Math.round(pRise * Math.max(0, 1 - u));
    for (let z = 116; z <= 168; z += 1) {
      const rib = Math.floor(z / 5) % 2 === 0 ? 1 : 0;
      clampBox(g, x, Math.max(72, h - 2), z, x, h + rib, z, rib ? P.roofSlate : P.roofSlateAlt);
      if (u < 0.88) {
        clampBox(g, x, h + rib + 1, z, x, h + rib + 2, z, P.snowBright);
      }
    }
    // Porch South gable pediment timber infill
    if (x >= px0 && x <= px1 && h > 73) {
      clampBox(g, x, 72, pz1 - 2, x, h - 2, pz1, P.larchMidFlat);
    }
  }
  clampBox(g, prcx - 2, 113, 116, prcx + 2, 116, 168, P.larchDarkFlat);
  clampBox(g, prcx, 116, 166, prcx, 124, 166, P.iron, 'forged_metal');

  // Hanging icicle eaves (`冰棱`) dripping from the main North/South eaves and porch West/East eaves
  for (let x = 14; x <= 194; x += 6) {
    const len = 3 + ((x * 7) % 5);
    clampBox(g, x, plate - 2 - len, 6, x, plate - 2, 7, P.icicleBlue);
    if (x < 56 || x > 152) {
      clampBox(g, x, plate - 2 - len, 139, x, plate - 2, 140, P.icicleBlue);
    }
  }
  for (let z = 122; z <= 166; z += 6) {
    const len = 3 + ((z * 5) % 4);
    clampBox(g, 58, 70 - len, z, 59, 70, z, P.icicleBlue);
    clampBox(g, 149, 70 - len, z, 150, 70, z, P.icicleBlue);
  }

  // Re-assert clear vestibule entry, cabin main door, hearth firebox, and TRUE hollow chimney flue!
  g.clearBox(86, grade + 1, 154, 121, 56, 164);
  g.clearBox(90, grade + 1, d - 6, 117, 54, d + 4);
  g.clearBox(95, grade + 1, 22, 113, 34, 36);
  g.clearBox(100, 20, 16, 108, 151, 24);
  g.clearBox(97, 149, 14, 111, 151, 26);

  // =========================================================================
  // 7. HEAVY CLOTH WIND-CURTAIN & IRONTHORN TRAPPER CLAN BANNERS (`clothParts`)
  // =========================================================================
  // Heavy quilted wool wind-curtain drapes framing the South vestibule portal
  clothSpecs.push(
    {
      pos: [87.5, 42, pz1 + 1.5],
      size: [0.48, 1.58],
      tint: P.woolCurtain,
      pin: 'top',
      amplitude: 0.04,
    },
    {
      pos: [120.5, 42, pz1 + 1.5],
      size: [0.48, 1.58],
      tint: P.woolCurtain,
      pin: 'top',
      amplitude: 0.04,
    }
  );
  // Ironthorn trapper clan banners hanging from the South porch gable & flanking columns
  clothSpecs.push(
    {
      pos: [76, 46, pz1 + 2.5],
      size: [0.42, 1.18],
      tint: P.clanCrimson,
      pin: 'top',
      amplitude: 0.055,
    },
    {
      pos: [132, 46, pz1 + 2.5],
      size: [0.42, 1.18],
      tint: P.clanSlate,
      pin: 'top',
      amplitude: 0.055,
    }
  );
  // Trapper clan wind pennant flying from the porch gable iron mast
  clothSpecs.push({
    pos: [prcx + 7.5, 122, 166],
    size: [0.92, 0.38],
    tint: P.clanCrimson,
    pin: 'left',
    amplitude: 0.08,
  });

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
        phase: r3(idx * 0.83),
      };
      if (cs.rotation) {
        part.rotation = Object.freeze(cs.rotation.map((v) => r4(v)));
      }
      return Object.freeze(part);
    })
  );

  return finish(entryId, g, ctx, {
    facadePlan,
    interiorMeta,
    glassPanes,
    clothParts,
    groundOffsetY: 0,
  });
}

export default Object.freeze({
  entryId,
  facadePlan,
  interiorMeta,
  spec,
  build,
});

// [s2w6-upgrade] Pure-data Wave 6 interface upgrade (zero geometry rewrite)
export const interactionSockets = Object.freeze([{"id":"sock_main_threshold_door","kind":"door","approachLocal":{"position":{"x":0,"y":0,"z":6},"yaw":0},"contactLocal":{"position":{"x":0,"y":0,"z":5.1},"yaw":0},"exitLocal":{"position":{"x":0,"y":0,"z":6},"yaw":3.1416}},{"id":"sock_site_inscription_clue","kind":"clue","approachLocal":{"position":{"x":-1.125,"y":0.9,"z":0.07},"yaw":3.1416},"contactLocal":{"position":{"x":-1.125,"y":0.9,"z":-0.63},"yaw":3.1416},"exitLocal":{"position":{"x":-1.125,"y":0.9,"z":0.07},"yaw":6.2832}},{"id":"sock_supply_storage_chest","kind":"storage","approachLocal":{"position":{"x":1.3125,"y":0,"z":-0.245},"yaw":3.1416},"contactLocal":{"position":{"x":1.3125,"y":0,"z":-0.945},"yaw":3.1416},"exitLocal":{"position":{"x":1.3125,"y":0,"z":-0.245},"yaw":6.2832}},{"id":"sock_hearth_lantern_light","kind":"light","approachLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":0},"contactLocal":{"position":{"x":0,"y":1.4,"z":0},"yaw":0},"exitLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":3.1416}}]);
export const furnishingMeta = Object.freeze({ interactionSockets });
export const atomicSpec = Object.freeze({"version":1,"ports":[{"id":"main_threshold_door","kind":"door","socket":"sock_main_threshold_door","at":[0,0,5.1]},{"id":"site_inscription_clue","kind":"clue","socket":"sock_site_inscription_clue","at":[-1.125,0.9,-0.63]},{"id":"supply_storage_chest","kind":"storage","socket":"sock_supply_storage_chest","at":[1.3125,0,-0.945],"accepts":["goods","supplies"],"slots":12},{"id":"hearth_lantern_light","kind":"light","socket":"sock_hearth_lantern_light","at":[0,1.4,0]}]});
export const kineticParts = Object.freeze([]);
const _S2W6_FLOORS = Object.freeze([0]);
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[13.3,10.425,11.3],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-2.66,0,0],"yaw":0,"sizeM":[0.8,1.4,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_guard_chamber","floorId":0,"kind":"hall","x":-2.28,"z":0,"hx":2.47,"hz":3.99,"floorY":0,"ceiling":3.25},{"roomId":"f0_watch_alcove","floorId":0,"kind":"storage","x":2.51,"z":0,"hx":2.24,"hz":3.99,"floorY":0,"ceiling":3.25}],"connectors":[{"id":"door_plan_primary_f0","kind":"doorway","from":"f0_guard_chamber","to":"f0_watch_alcove","points":[[-1.045,0,0],[1.39,0,0]]}],"targets":[{"id":"target_f0_guard_chamber","kind":"room","at":[-2.28,0,0]},{"id":"target_f0_watch_alcove","kind":"room","at":[2.51,0,0]}],"parts":[{"id":"finish_trim","roomId":"f0_guard_chamber"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_guard_chamber","floorId":0,"kind":"hall","x":-2.66,"z":0,"hx":2.09,"hz":3.99,"floorY":0,"ceiling":3.25},{"roomId":"f0_watch_alcove","floorId":0,"kind":"storage","x":2.13,"z":0,"hx":2.62,"hz":3.99,"floorY":0,"ceiling":3.25}],"connectors":[{"id":"door_plan_alt_f0","kind":"doorway","from":"f0_guard_chamber","to":"f0_watch_alcove","points":[[-1.615,0,0],[0.82,0,0]]}],"targets":[{"id":"target_f0_guard_chamber","kind":"room","at":[-2.66,0,0]},{"id":"target_f0_watch_alcove","kind":"room","at":[2.13,0,0]}],"parts":[{"id":"finish_trim","roomId":"f0_guard_chamber"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};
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
        const pos = Array.isArray(gp.position) ? gp.position : (Array.isArray(gp.pos) ? gp.pos : [0, 1.5, 0]);
        const yaw = typeof gp.rotationY === 'number' ? gp.rotationY : (typeof gp.rotY === 'number' ? gp.rotY : 0);
        const rot = Array.isArray(gp.rotation) ? gp.rotation : (Array.isArray(gp.rot) ? gp.rot : [0, yaw, 0]);
        const sz = Array.isArray(gp.size) && gp.size.length === 2 ? gp.size : [gp.w ?? gp.width ?? 0.5, gp.h ?? gp.height ?? 0.7];
        const tint = typeof gp.tint === 'number' && Number.isFinite(gp.tint) ? gp.tint : (typeof gp.color === 'number' && Number.isFinite(gp.color) ? gp.color : 0x8ea4a8);
        return gp.opacity !== undefined ? { position: pos, rotation: rot, size: sz, tint, opacity: gp.opacity } : { position: pos, rotation: rot, size: sz, tint };
      });
    }
    if (Array.isArray(handle.clothParts) && handle.clothParts.length) {
      handle.clothParts = handle.clothParts.map((cp) => {
        const pos = Array.isArray(cp.position) ? cp.position : (Array.isArray(cp.pos) ? cp.pos : [0, 2.0, 0]);
        const yaw = typeof cp.rotationY === 'number' ? cp.rotationY : (typeof cp.rotY === 'number' ? cp.rotY : 0);
        const rot = Array.isArray(cp.rotation) ? cp.rotation : (Array.isArray(cp.rot) ? cp.rot : [0, yaw, 0]);
        const sz = Array.isArray(cp.size) && cp.size.length === 2 ? cp.size : [cp.w ?? cp.width ?? 0.45, cp.h ?? cp.height ?? 1.1];
        const tint = typeof cp.tint === 'number' && Number.isFinite(cp.tint) ? cp.tint : (typeof cp.color === 'number' && Number.isFinite(cp.color) ? cp.color : 0x8b3a2e);
        const out = { position: pos, rotation: rot, size: sz, tint };
        if (cp.pin === 'top' || cp.pin === 'left') out.pin = cp.pin;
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
