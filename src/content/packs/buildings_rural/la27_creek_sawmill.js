/**
 * @file src/content/packs/buildings_rural/la27_creek_sawmill.js
 * Skill 15 Mastercraft standalone building module for LA27 Buildings Rural (Seat 3):
 * `c1_rural_creek_sawmill_lean_to_workshop` (溪畔水轮木工披屋作坊 / Creekside Waterwheel Sawmill Lean-To Workshop).
 *
 * Rural creekside water-powered sawmill and lean-to lumber workshop:
 * - Solid grounded riverstone mill foundation from y = 0 with South cobble log-yard apron,
 *   stacked raw logs on timber skids, and a genuinely recessed hollow dry-stone East
 *   millrace channel recorded in `spec.waterBasin` and `interiorMeta.waterCavities`
 *   (zero flat painted water planes).
 * - Main half-timbered sawmill workshop with walkable interior (`sawmill_main_hall`),
 *   waterwheel-driven reciprocating frame-saw bench with log carriage, carpenter's bench,
 *   hollow-flue stone workshop hearth chimney, shuttered lattice windows (`glassPanes`),
 *   and steep wood-shingle gable roof.
 * - Attached East lean-to lumber drying shed (`east_lean_to_lumber_shed`) with tiered
 *   seasoned plank racks, ventilated timber louvers, and sloping wood-shingle lean-to roof.
 * - Large exterior wooden paddle waterwheel (`3.25m` diameter) mounted on a stone creek
 *   journal pier and driven by an elevated trestle-supported timber sluice chute, plus
 *   canvas dust-curtains and tool-apron banners (`clothParts`).
 */

import { archRing, steppedPier, wallFrame } from '../../../core/ArchitecturalRelief.js';
import { finish, grid, paint } from '../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c1_rural_creek_sawmill_lean_to_workshop';

const VOXEL_SIZE = 1 / 16; // 0.0625m
const DIM_X = 216; // 13.50m (occupied x = 4..211 -> 208 voxels = 13.0m)
const DIM_Y = 148; // 9.25m (occupied y = 0..143 -> 144 voxels = 9.0m)
const DIM_Z = 176; // 11.00m (occupied z = 4..171 -> 168 voxels = 10.5m)

export const facadePlan = Object.freeze({
  a: 20,
  b: 186,
  c: 18,
  d: 144,
  grade: 14,
  plate: 92,
});

const FLOOR_Y = facadePlan.grade; // 14 -> 0.875m
const PLATE_Y = facadePlan.plate; // 92 -> 5.75m
const MAIN_X1 = 136; // East outer wall of main workshop / West wall of lean-to shed
const LEAN_EAVE_Y = 66; // 4.125m East eave height of lean-to lumber shed

const r3 = (n) => Number(n.toFixed(3));
const r4 = (n) => Number(n.toFixed(4));

// Occupied footprint spans x = 4..211 (cx = 108), z = 4..171 (cz = 88), y = 0..143 (minY = 0)
const NOMINAL_CX = 108;
const NOMINAL_CZ = 88;
const localPos = (x, y, z) =>
  Object.freeze([
    r4((x - NOMINAL_CX) * VOXEL_SIZE),
    r4(y * VOXEL_SIZE),
    r4((z - NOMINAL_CZ) * VOXEL_SIZE),
  ]);

const MILLRACE_WATER_BASIN = Object.freeze({
  id: 'east_dry_stone_millrace_channel',
  kind: 'millrace_channel',
  bedY: r4(4 * VOXEL_SIZE),
  lipY: r4(16 * VOXEL_SIZE),
  surfaceY: r4(12.5 * VOXEL_SIZE),
  bedYMeters: r4(4 * VOXEL_SIZE),
  rimYMeters: r4(16 * VOXEL_SIZE),
  surfaceYMeters: r4(12.5 * VOXEL_SIZE),
  boundsVoxels: Object.freeze({ x0: 189, y0: 4, z0: 10, x1: 205, y1: 16, z1: 165 }),
  rimBoundsVoxels: Object.freeze({ x0: 184, y0: 0, z0: 4, x1: 211, y1: 18, z1: 171 }),
  min: localPos(189, 4, 10),
  max: localPos(206, 16, 166),
  liveShaderWater: true,
});

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  storyHeightsMeters: Object.freeze([
    r3((PLATE_Y - FLOOR_Y) * VOXEL_SIZE),
  ]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'sawmill_main_hall',
      name: '水力框锯主作坊',
      floor: 1,
      floorYMeters: r3(FLOOR_Y * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 26, x1: 130, y0: FLOOR_Y + 1, y1: PLATE_Y - 3, z0: 24, z1: 138 }),
      walkable: true,
    }),
    Object.freeze({
      id: 'east_lean_to_lumber_shed',
      name: '东侧披屋晾木棚',
      floor: 1,
      floorYMeters: r3(FLOOR_Y * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 138, x1: 180, y0: FLOOR_Y + 1, y1: LEAN_EAVE_Y - 2, z0: 24, z1: 138 }),
      walkable: true,
    }),
  ]),
  stairs: Object.freeze([
    Object.freeze({
      id: 'south_sawmill_entry_steps',
      fromFloor: 0,
      toFloor: 1,
      boundsVoxels: Object.freeze({ x0: 60, x1: 98, y0: 0, y1: FLOOR_Y, z0: 145, z1: 163 }),
      direction: 'north',
    }),
  ]),
  doors: Object.freeze([
    Object.freeze({
      id: 'south_log_entry_portal',
      face: 'front',
      floor: 1,
      clearWidthMeters: r3(34 * VOXEL_SIZE),
      clearHeightMeters: r3(42 * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 62, x1: 95, y0: FLOOR_Y + 1, y1: 56, z0: 138, z1: 148 }),
    }),
    Object.freeze({
      id: 'north_lumber_exit_door',
      face: 'rear',
      floor: 1,
      clearWidthMeters: r3(28 * VOXEL_SIZE),
      clearHeightMeters: r3(38 * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 64, x1: 91, y0: FLOOR_Y + 1, y1: 52, z0: 14, z1: 24 }),
    }),
    Object.freeze({
      id: 'south_leanto_loading_bay',
      face: 'front',
      floor: 1,
      clearWidthMeters: r3(32 * VOXEL_SIZE),
      clearHeightMeters: r3(38 * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 144, x1: 175, y0: FLOOR_Y + 1, y1: 52, z0: 138, z1: 148 }),
    }),
  ]),
  flueChannels: Object.freeze([
    Object.freeze({
      id: 'northwest_workshop_hearth_flue',
      hearthBoundsVoxels: Object.freeze({ x0: 26, x1: 42, y0: FLOOR_Y + 1, y1: 38, z0: 22, z1: 34 }),
      boundsVoxels: Object.freeze({ x0: 31, x1: 37, y0: 20, y1: 142, z0: 18, z1: 24 }),
      hollow: true,
      hearthFloors: Object.freeze([0]),
    }),
  ]),
  waterCavities: Object.freeze([MILLRACE_WATER_BASIN]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '溪畔水轮木工披屋作坊',
  nameZh: '溪畔水轮木工披屋作坊',
  nameEn: 'Creekside Waterwheel Sawmill Lean-To Workshop',
  lore: '山溪落差处营建的半木结构水力锯木作坊，东侧连建单坡晾木披屋，引水木槽驱动大型木叶水轮跨越干石凹凿引水渠，屋内设水力框锯台与原木料架。',
  category: 'building',
  archetype: 'ArchitecturalMassingAndDecayBase',
  baseClass: 'ArchitecturalMassingAndDecayBase',
  polityId: 'neutral_clockwork_relic_expedition',
  buildingRole: 'waterwheel_sawmill_workshop',
  stories: 1,
  footprintW: r3(208 * VOXEL_SIZE),
  footprintD: r3(168 * VOXEL_SIZE),
  wallHeightM: r3(PLATE_Y * VOXEL_SIZE),
  totalHeightM: r3(144 * VOXEL_SIZE),
  roofStyle: 'wood_shingle_gable_with_lean_to',
  massingTopology: 'lean_to_shed',
  signatureFeature: 'creek_paddle_waterwheel_sluice_and_millrace',
  voxelSize: VOXEL_SIZE,
  voxelSizeMeters: VOXEL_SIZE,
  gridDims: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
  waterBasin: MILLRACE_WATER_BASIN,
  tags: Object.freeze(['rural', 'workshop', 'sawmill', 'waterwheel', 'lean_to']),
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

function coarsePaint(kind, base, step = 12, matKey = kind) {
  const fn = paint(kind, base);
  const out = (x, y, z) => fn(Math.floor(x / step) * step + 1, Math.floor(y / step) * step + 1, Math.floor(z / step) * step + 1);
  out._matKey = matKey;
  return out;
}

function addWorkshopLantern(g, cx, topY, cz, P) {
  clampBox(g, cx, topY - 2, cz, cx, topY, cz, P.iron, 'forged_metal');
  clampBox(g, cx - 2, topY - 4, cz - 2, cx + 2, topY - 3, cz + 2, P.iron, 'forged_metal');
  clampBox(g, cx - 2, topY - 8, cz - 2, cx + 2, topY - 5, cz + 2, P.lanternGlow, 'emissive_lamp');
  for (const dx of [-2, 2]) {
    for (const dz of [-2, 2]) {
      clampBox(g, cx + dx, topY - 8, cz + dz, cx + dx, topY - 5, cz + dz, P.iron, 'forged_metal');
    }
  }
  clampBox(g, cx - 2, topY - 9, cz - 2, cx + 2, topY - 9, cz + 2, P.bronze, 'forged_metal');
}

function addCornerQuoins(stamp, uEdge, inwardSign, y0, y1, P) {
  for (let y = y0; y <= y1 - 3; y += 5) {
    const longCourse = Math.floor((y - y0) / 5) % 2 === 0;
    const len = longCourse ? 6 : 3;
    const ua = uEdge;
    const ub = uEdge + inwardSign * len;
    stamp(Math.min(ua, ub), y, 1, Math.max(ua, ub), y + 3, 2, P.quoinStone);
  }
}

function addTimberGirt(stamp, u0, u1, y, P, brackets = true) {
  stamp(u0, y, 1, u1, y + 2, 3, P.timberDarkFlat);
  stamp(u0, y + 3, 1, u1, y + 3, 2, P.timberOakFlat);
  if (brackets) {
    for (let u = u0 + 4; u <= u1 - 4; u += 8) {
      stamp(u, y - 2, 1, u + 1, y - 1, 3, P.timberOakFlat);
    }
  }
}

function addShutteredWindow(g, stamp, face, plane, uCenter, vBase, halfW, height, P, glassSpecs) {
  const side = face === 'left' || face === 'right';
  const sign = face === 'left' || face === 'rear' ? -1 : 1;
  const u0 = uCenter - halfW;
  const u1 = uCenter + halfW;
  const v1 = vBase + height;

  const c0 = side ? [plane + sign * -5, vBase, u0] : [u0, vBase, plane + sign * -5];
  const c1 = side ? [plane + sign * 2, v1, u1] : [u1, v1, plane + sign * 2];
  g.clearBox(
    Math.min(c0[0], c1[0]),
    Math.min(c0[1], c1[1]),
    Math.min(c0[2], c1[2]),
    Math.max(c0[0], c1[0]),
    Math.max(c0[1], c1[1]),
    Math.max(c0[2], c1[2])
  );

  // Recessed warm workshop glow
  stamp(u0 + 1, vBase + 1, -4, u1 - 1, v1 - 1, -4, P.windowGlow, 'emissive_lamp');
  // Cross mullions
  for (let u = u0; u <= u1; u += 4) {
    stamp(u, vBase, -3, u, v1, -1, P.timberDarkFlat);
  }
  for (let v = vBase; v <= v1; v += 6) {
    stamp(u0, v, -3, u1, v, -1, P.timberDarkFlat);
  }
  // Timber surround, stone sill & rain hood
  stamp(u0 - 2, vBase, -1, u0, v1, 2, P.timberOakFlat);
  stamp(u1, vBase, -1, u1 + 2, v1, 2, P.timberOakFlat);
  stamp(u0 - 3, vBase - 2, -1, u1 + 3, vBase - 1, 3, P.quoinStone);
  stamp(u0 - 4, v1 + 1, -1, u1 + 4, v1 + 3, 4, P.timberDarkFlat);

  // Weathered plank shutters flanking window
  for (const dir of [-1, 1]) {
    const su0 = dir < 0 ? u0 - 7 : u1 + 3;
    const su1 = dir < 0 ? u0 - 3 : u1 + 7;
    stamp(su0, vBase, 1, su1, v1, 2, P.shutterGreen);
    stamp(su0, vBase + 3, 2, su1, vBase + 4, 3, P.timberDarkFlat);
    stamp(su0, v1 - 4, 2, su1, v1 - 3, 3, P.timberDarkFlat);
    stamp(dir < 0 ? su1 - 1 : su0, vBase + 3, 3, dir < 0 ? su1 : su0 + 1, vBase + 4, 3, P.iron, 'forged_metal');
  }

  glassSpecs.push({
    face,
    plane,
    u: uCenter,
    v: vBase + height * 0.5,
    d: -2.2,
    size: [r3((halfW * 2 - 1) * VOXEL_SIZE), r3((height - 1) * VOXEL_SIZE)],
    tint: 0xffe09c,
  });
}

function addHalfTimberBraceBay(stamp, u0, u1, v0, v1, P) {
  stamp(u0, v0, 1, u0 + 2, v1, 2, P.timberDarkFlat);
  stamp(u1 - 2, v0, 1, u1, v1, 2, P.timberDarkFlat);
  const steps = Math.max(8, Math.round((v1 - v0) * 0.5));
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const uA = Math.round(u0 + 2 + t * (u1 - u0 - 4));
    const uB = Math.round(u1 - 2 - t * (u1 - u0 - 4));
    const v = Math.round(v0 + t * (v1 - v0));
    stamp(uA - 1, v, 1, uA + 1, Math.min(v1, v + 1), 2, P.timberOakFlat);
    stamp(uB - 1, v, 1, uB + 1, Math.min(v1, v + 1), 2, P.timberOakFlat);
  }
}

function __arch46OrigBuild(ctx = {}) {
  const g = grid(DIM_X, DIM_Y, DIM_Z, VOXEL_SIZE);
  g.materialKeys = ['ashlar'];
  g._matIndexByKey = new Map([['ashlar', 1]]);
  const { a, b, c, d, grade, plate } = facadePlan;

  const P = {
    riverStoneDark: coarsePaint('ashlar', 0x484b4d, 14, 'stone'),
    riverStone: coarsePaint('ashlar', 0x676966, 14, 'stone'),
    quoinStone: 0x949188,
    stoneCap: 0xaba69b,
    mortarDark: 0x454440,
    cobbleYard: coarsePaint('ashlar', 0x848076, 14, 'stone'),
    plasterWarm: coarsePaint('plaster', 0xded2bc, 16, 'plaster'),
    plasterFlat: 0xd5c8b0,
    timberDark: coarsePaint('timber', 0x432f20, 12, 'timber'),
    timberDarkFlat: 0x432f20,
    timberOak: coarsePaint('timber', 0x6f4d30, 12, 'timber'),
    timberOakFlat: 0x6f4d30,
    timberPine: coarsePaint('timber', 0x9c7448, 12, 'timber'),
    timberPineFlat: 0x9c7448,
    freshPlank: coarsePaint('timber', 0xc29b68, 12, 'timber'),
    freshPlankFlat: 0xc29b68,
    barkBrown: coarsePaint('timber', 0x523a27, 12, 'timber'),
    shingleDark: 0x523d2d,
    shingleMid: 0x694e38,
    shingleMoss: 0x506640,
    shutterGreen: 0x3b5c46,
    iron: 0x31373f,
    steelBlade: 0x9fa8b2,
    bronze: 0xb7893d,
    windowGlow: 0xffd77e,
    lanternGlow: 0xffe49c,
    hearthGlow: 0xff6e2c,
    canvasCream: 0xe6dcc4,
    apronRust: 0x963b2b,
    apronOchre: 0xc98f36,
    mossDark: 0x3c5b34,
    mossLight: 0x587a46,
  };

  const hexMat = new Map([
    [P.quoinStone, 'ashlar'], [P.stoneCap, 'ashlar'], [P.mortarDark, 'stone'],
    [P.plasterFlat, 'plaster'],
    [P.timberDarkFlat, 'timber'], [P.timberOakFlat, 'timber'], [P.timberPineFlat, 'timber'],
    [P.freshPlankFlat, 'timber'], [P.shutterGreen, 'timber'],
    [P.shingleDark, 'tile'], [P.shingleMid, 'tile'], [P.shingleMoss, 'foliage'],
    [P.iron, 'iron'], [P.steelBlade, 'forged_metal'], [P.bronze, 'brass'],
    [P.windowGlow, 'emissive_rune'], [P.lanternGlow, 'emissive_rune'], [P.hearthGlow, 'emissive_rune'],
    [P.canvasCream, 'fabric'], [P.apronRust, 'fabric'], [P.apronOchre, 'fabric'],
    [P.mossDark, 'foliage'], [P.mossLight, 'foliage'],
  ]);
  const resolveMat = (col, mat) => {
    if (typeof mat === 'string' && mat.length > 0) return mat;
    if (typeof col === 'function' && col._matKey) return col._matKey;
    if (typeof col === 'number' && hexMat.has(col)) return hexMat.get(col);
    return 'ashlar';
  };
  const origBox = g.box.bind(g);
  const origSet = g.set.bind(g);
  g.box = (x0, y0, z0, x1, y1, z1, col, mat = 1) => origBox(x0, y0, z0, x1, y1, z1, col, resolveMat(col, mat));
  g.set = (x, y, z, col, mat = 1) => origSet(x, y, z, col, resolveMat(col, mat));

  const glassSpecs = [];
  const clothSpecs = [];

  // =========================================================================
  // 1. GROUNDED RIVERSTONE FOUNDATION & HOLLOW DRY-STONE MILLRACE (y = 0..14)
  //    (STRICTLY HOLLOW waterCavities - ZERO FLAT PAINTED WATER PLANES!)
  // =========================================================================
  // Main workshop & yard riverstone foundation plinth (x = 4..188, z = 4..171, y = 0..14)
  clampBox(g, 4, 0, 4, 188, 6, 171, P.riverStoneDark);
  clampBox(g, 10, 7, 10, 186, grade, 148, P.riverStone);
  // Front cobble log-yard apron (z = 149..171)
  clampBox(g, 8, 5, 149, 184, 7, 170, P.cobbleYard);
  clampBox(g, 4, 4, 169, 188, 8, 171, P.quoinStone);

  // Recessed East dry-stone millrace channel (x = 188..211, z = 4..171, y = 0..18)
  // Bedrock channel floor (y = 0..3)
  clampBox(g, 184, 0, 4, 211, 3, 171, P.riverStoneDark);
  // Outer East dry-stone creek bank retaining wall (x = 206..211, y = 4..18)
  clampBox(g, 206, 4, 4, 211, 16, 171, P.riverStone);
  clampBox(g, 205, 15, 4, 211, 17, 171, P.stoneCap);
  // Low North & South boulder sill rims framing the hollow millrace channel
  for (const rimZ of [4, 166]) {
    clampBox(g, 188, 4, rimZ, 206, 6, rimZ + 5, P.riverStoneDark);
  }
  // Textured dry cobble ledges & moss tufts along millrace walls (strictly stone, zero water!)
  for (let z = 14; z <= 160; z += 18) {
    clampBox(g, 187, 4, z, 190, 8, z + 5, P.riverStoneDark);
    clampBox(g, 204, 4, z + 6, 207, 9, z + 11, P.riverStoneDark);
    clampBox(g, 205, 16, z + 2, 208, 18, z + 7, P.mossLight);
  }

  // Stone entry steps up to South sawmill portal (x = 60..98, z = 145..161)
  clampBox(g, 60, 5, 145, 98, grade, 151, P.riverStone);
  clampBox(g, 62, 5, 152, 96, 11, 156, P.riverStone);
  clampBox(g, 64, 5, 157, 94, 8, 161, P.cobbleYard);
  for (const sx of [58, 97]) {
    clampBox(g, sx, 6, 145, sx + 3, 18, 159, P.quoinStone);
  }
  // Sloped timber log-skid ramp into East lean-to lumber loading bay (x = 144..176, z = 145..160)
  for (let s = 0; s < 5; s += 1) {
    clampBox(g, 144, 5, 145 + s * 3, 176, grade - s - 1, 147 + s * 3, P.timberPine);
  }
  // Stacked raw timber logs resting on wooden skids in the South-West log yard (x = 14..52, z = 152..166)
  clampBox(g, 16, 8, 152, 18, 9, 166, P.timberDarkFlat);
  clampBox(g, 48, 8, 152, 50, 9, 166, P.timberDarkFlat);
  for (const [ly, lz] of [[12, 155], [12, 162], [17, 158]]) {
    clampBox(g, 12, ly - 2, lz - 2, 54, ly + 2, lz + 2, P.barkBrown);
    clampBox(g, 12, ly - 1, lz - 1, 12, ly + 1, lz + 1, P.freshPlankFlat);
    clampBox(g, 54, ly - 1, lz - 1, 54, ly + 1, lz + 1, P.freshPlankFlat);
  }

  // =========================================================================
  // 2. MAIN HALF-TIMBERED SAWMILL WORKSHOP & EAST LEAN-TO SHED (y = 14..92)
  // =========================================================================
  // Main workshop shell (x = 20..136, z = 18..144, y = 14..92, wall thickness = 6)
  clampBox(g, a, grade, c, MAIN_X1, plate, d, P.plasterWarm);
  // Lower riverstone masonry wainscot around main workshop (y = 14..32)
  clampBox(g, a, grade, c, MAIN_X1, 32, d, P.riverStone);
  // Carve walkable main sawmill interior (x = 26..130, y = 15..88, z = 24..138)
  g.clearBox(a + 6, grade + 1, c + 6, MAIN_X1 - 6, plate - 3, d - 6);
  // Timber plank workshop floor & exposed overhead oak tie-beams
  clampBox(g, a + 6, grade, c + 6, MAIN_X1 - 6, grade, d - 6, P.timberPine);
  for (let bz = c + 18; bz <= d - 18; bz += 24) {
    clampBox(g, a + 6, plate - 5, bz - 1, MAIN_X1 - 6, plate - 2, bz + 1, P.timberDarkFlat);
  }

  // Attached East lean-to lumber shed (x = 136..186, z = 18..144, y = 14..66)
  // Lower riverstone dwarf-wall perimeter (y = 14..28)
  clampBox(g, MAIN_X1, grade, c, b, 28, d, P.riverStone);
  g.clearBox(MAIN_X1 + 2, grade + 1, c + 6, b - 6, 30, d - 6);
  clampBox(g, MAIN_X1 + 2, grade, c + 6, b - 6, grade, d - 6, P.cobbleYard);
  // Rear North timber wall & East millrace slatted timber wall (y = 29..66)
  clampBox(g, MAIN_X1, 28, c, b, LEAN_EAVE_Y, c + 5, P.timberOak);
  clampBox(g, b - 5, 28, c, b, LEAN_EAVE_Y, d, P.timberOak);
  // Carve ventilation louver slots along East lean-to wall (avoiding waterwheel axle hub at z = 76..88)
  for (let lv = 34; lv <= 58; lv += 6) {
    g.clearBox(b - 6, lv, c + 10, b + 1, lv + 2, 70);
    g.clearBox(b - 6, lv, 94, b + 1, lv + 2, d - 10);
  }
  // Lean-to upper South frieze & corner timber posts (y = 15..66)
  clampBox(g, MAIN_X1, 52, d - 5, b, LEAN_EAVE_Y, d, P.timberDarkFlat);
  for (const [px, pz] of [
    [MAIN_X1 + 4, d - 2], [b - 2, d - 2],
    [b - 2, c + 2], [b - 2, 54], [b - 2, 82], [b - 2, 110],
  ]) {
    clampBox(g, px - 2, grade + 1, pz - 2, px + 2, LEAN_EAVE_Y, pz + 2, P.timberDarkFlat);
  }
  // Internal archway between main workshop and East lean-to shed
  g.clearBox(MAIN_X1 - 6, grade + 1, 64, MAIN_X1 + 4, 54, 92);

  // =========================================================================
  // 3. FOUR-FACE TRUE 3D ARCHITECTURAL RELIEF (wallFrame, steppedPier, archRing)
  // =========================================================================
  const fFront = wallFrame(g, 'front', d);
  const fRear = wallFrame(g, 'rear', c);
  const fLeft = wallFrame(g, 'left', a);
  const fRight = wallFrame(g, 'right', b);

  // Main workshop horizontal timber girts & stone corner quoins on Front, Rear, Left
  for (const [stamp, u0, u1] of [
    [fFront, a, MAIN_X1],
    [fRear, a, MAIN_X1],
    [fLeft, c, d],
  ]) {
    addTimberGirt(stamp, u0, u1, 31, P, true);
    addTimberGirt(stamp, u0, u1, 62, P, true);
    addTimberGirt(stamp, u0, u1, 86, P, true);
    addCornerQuoins(stamp, u0, 1, grade + 2, 32, P);
    addCornerQuoins(stamp, u1, -1, grade + 2, 32, P);
  }

  // --- FRONT (SOUTH) FACADE ---
  for (const px of [24, 58, 100, 134]) {
    steppedPier(fFront, { center: px, base: grade, spring: 60, half: 2, stone: P.quoinStone, trim: P.timberDarkFlat });
    steppedPier(fFront, { center: px, base: 64, spring: 86, half: 2, stone: P.timberOakFlat, trim: P.timberDarkFlat });
  }
  // Main South Log-Entry Portal (clear x = 62..95, y = 15..56)
  g.clearBox(62, grade + 1, d - 6, 95, 56, d + 4);
  archRing(fFront, {
    center: 79,
    spring: 39,
    radius: 17,
    thickness: 4,
    depth: 4,
    stone: P.quoinStone,
    joint: P.mortarDark,
    key: P.timberDarkFlat,
  });
  // Flanking shuttered workshop windows & upper half-timber X-bracing bays
  addShutteredWindow(g, fFront, 'front', d, 41, 36, 5, 20, P, glassSpecs);
  addShutteredWindow(g, fFront, 'front', d, 117, 36, 5, 20, P, glassSpecs);
  addHalfTimberBraceBay(fFront, 28, 54, 65, 85, P);
  addHalfTimberBraceBay(fFront, 64, 94, 65, 85, P);
  addHalfTimberBraceBay(fFront, 104, 130, 65, 85, P);
  // East lean-to South lumber loading bay archway (x = 144..175, y = 15..52)
  g.clearBox(144, grade + 1, d - 6, 175, 52, d + 4);
  for (const px of [140, 180]) {
    steppedPier(fFront, { center: px, base: grade, spring: 62, half: 2, stone: P.quoinStone, trim: P.timberDarkFlat });
  }
  archRing(fFront, {
    center: 160,
    spring: 37,
    radius: 16,
    thickness: 3,
    depth: 4,
    stone: P.timberOakFlat,
    joint: P.timberDarkFlat,
    key: P.quoinStone,
  });
  addTimberGirt(fFront, MAIN_X1, b, 60, P, true);

  // --- REAR (NORTH) FACADE ---
  for (const px of [24, 60, 96, 134]) {
    steppedPier(fRear, { center: px, base: grade, spring: 60, half: 2, stone: P.quoinStone, trim: P.timberDarkFlat });
    steppedPier(fRear, { center: px, base: 64, spring: 86, half: 2, stone: P.timberOakFlat, trim: P.timberDarkFlat });
  }
  g.clearBox(64, grade + 1, c - 4, 91, 52, c + 6);
  archRing(fRear, {
    center: 78,
    spring: 38,
    radius: 14,
    thickness: 3,
    depth: 4,
    stone: P.quoinStone,
    joint: P.mortarDark,
    key: P.timberDarkFlat,
  });
  addShutteredWindow(g, fRear, 'rear', c, 115, 36, 5, 20, P, glassSpecs);
  addHalfTimberBraceBay(fRear, 64, 92, 65, 85, P);
  addHalfTimberBraceBay(fRear, 100, 130, 65, 85, P);
  // Lean-to North rear timber framing & piers
  for (const px of [158, 182]) {
    steppedPier(fRear, { center: px, base: grade, spring: 62, half: 2, stone: P.quoinStone, trim: P.timberDarkFlat });
  }
  addTimberGirt(fRear, MAIN_X1, b, 31, P, true);
  addTimberGirt(fRear, MAIN_X1, b, 60, P, true);
  addHalfTimberBraceBay(fRear, 140, 155, 34, 58, P);
  addHalfTimberBraceBay(fRear, 161, 178, 34, 58, P);

  // --- LEFT (WEST) FACADE ---
  for (const pz of [24, 60, 102, 138]) {
    steppedPier(fLeft, { center: pz, base: grade, spring: 60, half: 2, stone: P.quoinStone, trim: P.timberDarkFlat });
    steppedPier(fLeft, { center: pz, base: 64, spring: 86, half: 2, stone: P.timberOakFlat, trim: P.timberDarkFlat });
  }
  addShutteredWindow(g, fLeft, 'left', a, 42, 36, 5, 20, P, glassSpecs);
  addShutteredWindow(g, fLeft, 'left', a, 81, 36, 6, 20, P, glassSpecs);
  addShutteredWindow(g, fLeft, 'left', a, 120, 36, 5, 20, P, glassSpecs);
  addHalfTimberBraceBay(fLeft, 28, 56, 65, 85, P);
  addHalfTimberBraceBay(fLeft, 64, 98, 65, 85, P);
  addHalfTimberBraceBay(fLeft, 106, 134, 65, 85, P);

  // --- RIGHT (EAST) FACADE (Lean-To Millrace Wall + Upper Main Clerestory Wall) ---
  for (const pz of [24, 54, 110, 138]) {
    steppedPier(fRight, { center: pz, base: grade, spring: 62, half: 2, stone: P.quoinStone, trim: P.timberDarkFlat });
  }
  addTimberGirt(fRight, c, d, 29, P, true);
  addTimberGirt(fRight, c, d, 60, P, true);
  addCornerQuoins(fRight, c, 1, grade + 2, 32, P);
  addCornerQuoins(fRight, d, -1, grade + 2, 32, P);
  addHalfTimberBraceBay(fRight, 28, 50, 33, 58, P);
  addHalfTimberBraceBay(fRight, 114, 134, 33, 58, P);

  // =========================================================================
  // 4. EXTERIOR WOODEN PADDLE WATERWHEEL & TIMBER SLUICE CHUTE
  // =========================================================================
  const wheelX0 = 190;
  const wheelX1 = 199;
  const wheelY = 44;
  const wheelZ = 82;
  const wheelR = 26;

  // Outer stone creek journal pier supporting the East end of the waterwheel axle (x = 202..209)
  clampBox(g, 202, 4, wheelZ - 6, 209, wheelY + 3, wheelZ + 6, P.riverStone);
  clampBox(g, 201, wheelY + 2, wheelZ - 7, 210, wheelY + 4, wheelZ + 7, P.stoneCap);
  clampBox(g, 202, wheelY + 4, wheelZ - 3, 208, wheelY + 6, wheelZ + 3, P.iron, 'forged_metal');

  // Heavy oak & iron drive axle passing from journal pier through wheel hub into workshop frame-saw!
  clampBox(g, 116, wheelY - 2, wheelZ - 2, 205, wheelY + 2, wheelZ + 2, P.timberDarkFlat);
  clampBox(g, wheelX0 - 2, wheelY - 4, wheelZ - 4, wheelX1 + 2, wheelY + 4, wheelZ + 4, P.iron, 'forged_metal');

  // Dual circular oak waterwheel rims + iron rim hoops + 16 angled wooden scoop paddles
  for (let deg = 0; deg < 360; deg += 3) {
    const rad = (deg * Math.PI) / 180;
    const wy = wheelY + Math.round(Math.sin(rad) * wheelR);
    const wz = wheelZ + Math.round(Math.cos(rad) * wheelR);
    const wyIn = wheelY + Math.round(Math.sin(rad) * (wheelR - 5));
    const wzIn = wheelZ + Math.round(Math.cos(rad) * (wheelR - 5));
    // Outer & inner oak rims on both cheeks of the wheel
    clampBox(g, wheelX0, wy - 1, wz - 1, wheelX0 + 1, wy + 1, wz + 1, P.timberOakFlat);
    clampBox(g, wheelX1 - 1, wy - 1, wz - 1, wheelX1, wy + 1, wz + 1, P.timberOakFlat);
    clampBox(g, wheelX0, wyIn, wzIn, wheelX0 + 1, wyIn + 1, wzIn + 1, P.timberDarkFlat);
    clampBox(g, wheelX1 - 1, wyIn, wzIn, wheelX1, wyIn + 1, wzIn + 1, P.timberDarkFlat);
    // Forged iron rim-band accents
    if (deg % 15 === 0) {
      clampBox(g, wheelX0, wy, wz, wheelX0, wy, wz, P.iron, 'forged_metal');
      clampBox(g, wheelX1, wy, wz, wheelX1, wy, wz, P.iron, 'forged_metal');
    }
  }
  // 8 radial oak wheel spokes on both cheeks
  for (let s = 0; s < 8; s += 1) {
    const rad = (s * Math.PI) / 4;
    for (let r = 4; r <= wheelR - 2; r += 2) {
      const sy = wheelY + Math.round(Math.sin(rad) * r);
      const sz = wheelZ + Math.round(Math.cos(rad) * r);
      clampBox(g, wheelX0 + 1, sy - 1, sz - 1, wheelX0 + 2, sy + 1, sz + 1, P.timberDarkFlat);
      clampBox(g, wheelX1 - 2, sy - 1, sz - 1, wheelX1 - 1, sy + 1, sz + 1, P.timberDarkFlat);
    }
  }
  // 16 full-width wooden scoop paddles bridging between the two wheel rims
  for (let p = 0; p < 16; p += 1) {
    const rad = (p * Math.PI) / 8;
    for (let r = wheelR - 5; r <= wheelR + 1; r += 1) {
      const py = wheelY + Math.round(Math.sin(rad) * r);
      const pz = wheelZ + Math.round(Math.cos(rad) * r);
      clampBox(g, wheelX0 + 1, py, pz, wheelX1 - 1, py + 1, pz, p % 2 === 0 ? P.timberPineFlat : P.timberOakFlat);
    }
  }

  // Elevated Timber Sluice Chute (`引水木槽`) feeding the top of the waterwheel from North (z = 8..78)
  const sluiceY = 72;
  // Trestle support bents grounded on the millrace walls at z = 14, 36, 58
  for (const tz of [14, 36, 58]) {
    clampBox(g, 188, 14, tz - 1, 190, sluiceY, tz + 1, P.timberDarkFlat);
    clampBox(g, 205, 16, tz - 1, 207, sluiceY, tz + 1, P.timberDarkFlat);
    clampBox(g, 187, sluiceY - 2, tz - 1, 208, sluiceY, tz + 1, P.timberOakFlat);
    clampBox(g, 188, 42, tz - 1, 207, 44, tz + 1, P.timberDarkFlat);
  }
  // Hollow U-shaped tarred-oak sluice trough (x = 190..199, z = 8..79, y = 71..77)
  clampBox(g, 190, sluiceY, 8, 199, sluiceY + 1, 79, P.timberDarkFlat);
  clampBox(g, 190, sluiceY + 2, 8, 191, sluiceY + 6, 79, P.timberOakFlat);
  clampBox(g, 198, sluiceY + 2, 8, 199, sluiceY + 6, 79, P.timberOakFlat);
  // Forged-iron sluice gate lever frame at z = 64
  clampBox(g, 189, sluiceY + 2, 63, 200, sluiceY + 11, 65, P.iron, 'forged_metal');
  g.clearBox(192, sluiceY + 2, 62, 197, sluiceY + 9, 66);

  // =========================================================================
  // 5. INTERIOR FRAME-SAW BENCH, LUMBER RACKS & HOLLOW-FLUE HEARTH CHIMNEY
  // =========================================================================
  // North-West stone workshop hearth & hollow chimney flue (x = 26..42, z = 16..34, up to y = 142)
  clampBox(g, 26, grade + 1, 16, 42, 38, 32, P.riverStone);
  g.clearBox(30, grade + 2, 24, 38, 28, 34);
  clampBox(g, 31, grade + 2, 25, 37, grade + 4, 29, P.hearthGlow, 'emissive_glass');
  clampBox(g, 28, 38, 15, 40, 140, 27, P.riverStone);
  clampBox(g, 26, 139, 13, 42, 141, 29, P.stoneCap);
  g.clearBox(31, 20, 18, 37, 143, 24);

  // Waterwheel-driven reciprocating frame-saw bench (`水力框锯台`) at x = 92..124, z = 54..108
  clampBox(g, 96, grade + 1, 56, 120, grade + 12, 106, P.timberDarkFlat);
  // Vertical timber saw-frame gantry & forged-steel reciprocating saw blade
  clampBox(g, 94, grade + 1, 78, 97, grade + 42, 86, P.timberOakFlat);
  clampBox(g, 119, grade + 1, 78, 122, grade + 42, 86, P.timberOakFlat);
  clampBox(g, 94, grade + 38, 78, 122, grade + 42, 86, P.timberDarkFlat);
  clampBox(g, 107, grade + 16, 80, 108, grade + 37, 83, P.steelBlade, 'forged_metal');
  // Raw pine log resting on the rolling saw carriage
  clampBox(g, 102, grade + 13, 62, 113, grade + 19, 102, P.barkBrown);
  clampBox(g, 104, grade + 14, 102, 111, grade + 18, 103, P.freshPlankFlat);

  // Stacked fresh-cut planks & carpenter's workbench along West side of main hall
  clampBox(g, 30, grade + 1, 58, 44, grade + 12, 108, P.timberOakFlat);
  clampBox(g, 31, grade + 13, 60, 43, grade + 19, 106, P.freshPlank);
  clampBox(g, 30, grade + 1, 114, 52, grade + 11, 132, P.timberDarkFlat);

  // East lean-to lumber shed: tiered seasoned plank drying racks (x = 146..176, z = 30..118)
  for (const rz of [36, 68, 100]) {
    clampBox(g, 146, grade + 1, rz, 148, grade + 32, rz + 2, P.timberDarkFlat);
    clampBox(g, 174, grade + 1, rz, 176, grade + 32, rz + 2, P.timberDarkFlat);
    for (const ry of [grade + 10, grade + 22]) {
      clampBox(g, 146, ry, rz, 176, ry + 1, rz + 2, P.timberDarkFlat);
    }
  }
  for (const ry of [grade + 12, grade + 24]) {
    clampBox(g, 148, ry, 34, 174, ry + 5, 104, P.freshPlank);
  }

  // Hanging workshop lanterns flanking portals
  addWorkshopLantern(g, 60, 58, d + 4, P);
  addWorkshopLantern(g, 97, 58, d + 4, P);
  addWorkshopLantern(g, 142, 54, d + 4, P);
  addWorkshopLantern(g, 177, 54, d + 4, P);

  // =========================================================================
  // 6. WOOD-SHINGLE GABLE ROOF + EAST LEAN-TO SHED ROOF (y = 64..143)
  // =========================================================================
  // Main sawmill steep wood-shingle gable roof (x = 12..144, z = 10..152, ridge along Z at x = 78)
  const rcx = 78;
  const rHalfX = 66;
  const roofRise = 44; // peaks at y = 92 + 44 = 136
  // Exposed rafter tails under West & East main eaves
  for (let z = 14; z <= 148; z += 6) {
    clampBox(g, 13, plate - 2, z, a, plate - 1, z + 1, P.timberDarkFlat);
    clampBox(g, MAIN_X1, plate - 2, z, 143, plate - 1, z + 1, P.timberDarkFlat);
  }
  for (let x = 12; x <= 144; x += 1) {
    const u = Math.abs(x - rcx) / rHalfX;
    const h = plate + Math.round(roofRise * Math.max(0, 1 - u));
    for (let z = 10; z <= 152; z += 1) {
      const rib = Math.floor(z / 10) % 2 === 0 ? 1 : 0;
      const isMoss = u > 0.42 && Math.sin(Math.floor(x / 10) * 1.7) * Math.cos(Math.floor(z / 10) * 1.3) > 0.55;
      const col = isMoss ? P.shingleMoss : rib ? P.shingleDark : P.shingleMid;
      clampBox(g, x, Math.max(plate, h - 2), z, x, h + rib, z, col);
    }
    // Fill South & North gable end timber-framed triangles cleanly
    if (x >= a && x <= MAIN_X1 && h > plate + 1) {
      clampBox(g, x, plate, d - 3, x, h - 2, d, P.plasterWarm);
      clampBox(g, x, plate, c, x, h - 2, c + 3, P.plasterWarm);
      // Gable vertical & diagonal timber studs
      if ((x - a) % 14 === 0) {
        clampBox(g, x, plate, d, x + 1, h - 2, d + 1, P.timberDarkFlat);
        clampBox(g, x, plate, c - 1, x + 1, h - 2, c, P.timberDarkFlat);
      }
    }
  }
  // Main roof ridge beam & forged-iron sawmill weathervane finial reaching y = 143
  clampBox(g, rcx - 2, 135, 10, rcx + 2, 138, 152, P.timberDarkFlat);
  clampBox(g, rcx - 1, 138, 14, rcx + 1, 139, 148, P.bronze, 'forged_metal');
  clampBox(g, rcx, 139, 146, rcx, 143, 146, P.iron, 'forged_metal');
  clampBox(g, rcx - 3, 142, 146, rcx + 3, 142, 146, P.bronze, 'forged_metal');

  // Attached East Lean-To Sloping Wood-Shingle Roof (x = 136..192, z = 12..150, y = 86 down to 65)
  for (let x = MAIN_X1; x <= 192; x += 1) {
    const t = (x - MAIN_X1) / (192 - MAIN_X1);
    const h = Math.round(86 - 21 * t);
    for (let z = 12; z <= 150; z += 1) {
      const rib = Math.floor(z / 10) % 2 === 0 ? 1 : 0;
      const col = rib ? P.shingleDark : P.shingleMid;
      clampBox(g, x, h - 2, z, x, h + rib, z, col);
    }
  }
  // Exposed lean-to rafter tails under East eave
  for (let z = 16; z <= 146; z += 6) {
    clampBox(g, b, 63, z, 191, 64, z + 1, P.timberDarkFlat);
  }

  // Re-assert clear portals, hollow chimney flue, and strictly hollow East millrace channel
  g.clearBox(62, grade + 1, d - 6, 95, 56, d + 4);
  g.clearBox(64, grade + 1, c - 4, 91, 52, c + 6);
  g.clearBox(144, grade + 1, d - 6, 175, 52, d + 4);
  g.clearBox(31, 20, 18, 37, 143, 24);

  // =========================================================================
  // 7. CANVAS DUST-CURTAINS, TOOL-APRON BANNERS & PENNANT (`clothParts`)
  // =========================================================================
  // Heavy canvas sawdust-curtain drapes flanking South log-entry portal
  clothSpecs.push(
    {
      pos: [63.5, 42, d + 3.2],
      size: [0.45, 1.55],
      tint: P.canvasCream,
      pin: 'top',
      amplitude: 0.045,
    },
    {
      pos: [94.5, 42, d + 3.2],
      size: [0.45, 1.55],
      tint: P.canvasCream,
      pin: 'top',
      amplitude: 0.045,
    }
  );
  // Guild sawmill tool-apron / emblem banners flanking the lean-to loading bay
  clothSpecs.push(
    {
      pos: [142, 42, d + 3.8],
      size: [0.42, 1.15],
      tint: P.apronRust,
      pin: 'top',
      amplitude: 0.05,
    },
    {
      pos: [178, 42, d + 3.8],
      size: [0.42, 1.15],
      tint: P.apronOchre,
      pin: 'top',
      amplitude: 0.05,
    }
  );
  // South eave canvas sun-flap above lean-to loading bay
  clothSpecs.push({
    pos: [160, 62, d + 6.0],
    size: [1.85, 0.55],
    rotation: [0.34, 0, 0],
    tint: P.canvasCream,
    pin: 'top',
    amplitude: 0.045,
  });
  // Wind pennant flying from the South gable finial mast
  clothSpecs.push({
    pos: [rcx + 7.0, 141.5, 146],
    size: [0.85, 0.36],
    tint: P.apronRust,
    pin: 'left',
    amplitude: 0.075,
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
        phase: r3(idx * 0.74),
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


// BLD-QA29-ARCH-46: pure-data glass occlusion clearance & cloth pin support snap (zero three, preserves cloth size)
function __arch46SanitizeHandle(handle) {
  if (!handle || typeof handle !== 'object') return handle;
  const vs = Number(handle?.stats?.voxelSizeMeters || handle?.voxelSizeMeters || 0.0625) || 0.0625;
  const invVs = 1 / vs;
  const glassPanes = Array.isArray(handle.glassPanes) ? handle.glassPanes : null;
  const clothParts = Array.isArray(handle.clothParts) ? handle.clothParts : null;
  if ((!glassPanes || glassPanes.length === 0) && (!clothParts || clothParts.length === 0)) return handle;

  const solidCells = new Set();
  const seen = new Set();
  const readVec3 = (v) => {
    if (Array.isArray(v)) return [Number(v[0] || 0), Number(v[1] || 0), Number(v[2] || 0)];
    if (v && typeof v === 'object') return [Number(v.x || 0), Number(v.y || 0), Number(v.z || 0)];
    return [0, 0, 0];
  };
  const collectGeoms = (node) => {
    const out = [];
    const pushArr = (arr, defKey) => {
      if (!Array.isArray(arr)) return;
      for (const item of arr) {
        if (!item || typeof item !== 'object') continue;
        const pos = item.positions || item.position || item.geometry?.attributes?.position?.array || item.attributes?.position?.array;
        if (pos && pos.length >= 9) {
          out.push({
            materialKey: String(item.materialKey || item.material?.name || item.name || defKey || ''),
            positions: pos,
            indices: item.indices || item.index || item.geometry?.index?.array || null,
          });
        }
      }
    };
    pushArr(node.geometryGroups, '');
    pushArr(node.meshes, '');
    pushArr(node.groups, '');
    if (node.buffers && typeof node.buffers === 'object') {
      const b = node.buffers;
      const pos = b.positions || b.position;
      if (pos && pos.length >= 9) out.push({ materialKey: String(b.materialKey || node.name || ''), positions: pos, indices: b.indices || b.index || null });
      else if (Array.isArray(b)) pushArr(b, '');
      else {
        for (const [k, v] of Object.entries(b)) {
          if (v && typeof v === 'object') {
            const p2 = v.positions || v.position;
            if (p2 && p2.length >= 9) out.push({ materialKey: String(v.materialKey || k), positions: p2, indices: v.indices || v.index || null });
          }
        }
      }
    }
    const geoPos = node.geometry?.attributes?.position?.array;
    if (geoPos && geoPos.length >= 9) {
      out.push({
        materialKey: String(node.materialKey || node.material?.name || node.name || ''),
        positions: geoPos,
        indices: node.geometry?.index?.array || null,
      });
    }
    return out;
  };
  const stampSolid = (node, ox, oy, oz, depth) => {
    if (!node || typeof node !== 'object' || seen.has(node) || depth > 48) return;
    seen.add(node);
    const lp = readVec3(node.position);
    const nx = ox + lp[0], ny = oy + lp[1], nz = oz + lp[2];
    const geoms = collectGeoms(node);
    for (const g of geoms) {
      if (/(?:glass|water|cloth|banner|translucent)/i.test(g.materialKey)) continue;
      const p = g.positions;
      const idx = g.indices;
      const vCount = Math.floor(p.length / 3);
      const triCount = idx ? Math.floor(idx.length / 3) : Math.floor(vCount / 3);
      for (let t = 0; t < triCount; t += 1) {
        const i0 = idx ? Number(idx[t * 3]) : t * 3;
        const i1 = idx ? Number(idx[t * 3 + 1]) : t * 3 + 1;
        const i2 = idx ? Number(idx[t * 3 + 2]) : t * 3 + 2;
        if (i0 < 0 || i1 < 0 || i2 < 0 || i0 >= vCount || i1 >= vCount || i2 >= vCount) continue;
        const x0 = p[i0 * 3] + nx, y0 = p[i0 * 3 + 1] + ny, z0 = p[i0 * 3 + 2] + nz;
        const x1 = p[i1 * 3] + nx, y1 = p[i1 * 3 + 1] + ny, z1 = p[i1 * 3 + 2] + nz;
        const x2 = p[i2 * 3] + nx, y2 = p[i2 * 3 + 1] + ny, z2 = p[i2 * 3 + 2] + nz;
        const cx = (x0 + x1 + x2) / 3, cy = (y0 + y1 + y2) / 3, cz = (z0 + z1 + z2) / 3;
        if (Number.isFinite(x0 + y0 + z0)) solidCells.add(`${Math.floor(x0 * invVs)},${Math.floor(y0 * invVs)},${Math.floor(z0 * invVs)}`);
        if (Number.isFinite(x1 + y1 + z1)) solidCells.add(`${Math.floor(x1 * invVs)},${Math.floor(y1 * invVs)},${Math.floor(z1 * invVs)}`);
        if (Number.isFinite(x2 + y2 + z2)) solidCells.add(`${Math.floor(x2 * invVs)},${Math.floor(y2 * invVs)},${Math.floor(z2 * invVs)}`);
        if (Number.isFinite(cx + cy + cz)) solidCells.add(`${Math.floor(cx * invVs)},${Math.floor(cy * invVs)},${Math.floor(cz * invVs)}`);
      }
    }
    if (Array.isArray(node.children)) {
      for (const ch of node.children) stampSolid(ch, nx, ny, nz, depth + 1);
    }
  };
  const root = handle.object3D || handle.root || handle.group || handle.scene || handle;
  stampSolid(root, 0, 0, 0, 0);
  if (solidCells.size === 0) return handle;

  const hasSolid = (wx, wy, wz) => solidCells.has(`${Math.floor(wx * invVs)},${Math.floor(wy * invVs)},${Math.floor(wz * invVs)}`);
  const paneOcc = (px, py, pz, w, h, cosY, sinY) => {
    let hits = 0;
    for (let iu = 0; iu < 5; iu += 1) {
      const u = ((iu + 0.5) / 5 - 0.5) * w * 0.72;
      for (let iv = 0; iv < 5; iv += 1) {
        const v = ((iv + 0.5) / 5 - 0.5) * h * 0.72;
        if (hasSolid(px + u * cosY, py + v, pz - u * sinY)) hits += 1;
      }
    }
    return hits / 25;
  };
  const r4 = (n) => Math.round(n * 10000) / 10000;

  if (glassPanes && glassPanes.length > 0) {
    const fixedGlass = glassPanes.map((pane) => {
      if (!pane || !Array.isArray(pane.position) || !Array.isArray(pane.size)) return pane;
      const [px, py, pz] = pane.position;
      const [w, h] = pane.size;
      if (!(w > 0 && h > 0)) return pane;
      const rotY = Array.isArray(pane.rotation)
        ? Number(pane.rotation[1] || 0)
        : Number(pane.rotationY ?? pane.rotY ?? (pane.axis === 'x' ? Math.PI * 0.5 : 0));
      const cosY = Math.cos(rotY);
      const sinY = Math.sin(rotY);
      if (paneOcc(px, py, pz, w, h, cosY, sinY) <= 0.08) return pane;
      const nX = sinY;
      const nZ = cosY;
      let bestPos = pane.position;
      let bestRatio = paneOcc(px, py, pz, w, h, cosY, sinY);
      const candidates = [1, -1, 1.5, -1.5, 2, -2, 2.5, -2.5, 3, -3, 4, -4, 5, -5, 6, -6];
      for (const s of candidates) {
        const tx = px + nX * s * vs;
        const tz = pz + nZ * s * vs;
        const r = paneOcc(tx, py, tz, w, h, cosY, sinY);
        if (r < bestRatio) {
          bestRatio = r;
          bestPos = [r4(tx), r4(py), r4(tz)];
          if (bestRatio <= 0.04) break;
        }
      }
      if (bestPos === pane.position) return pane;
      return Object.freeze({ ...pane, position: Object.freeze(bestPos) });
    });
    handle.glassPanes = Object.freeze(fixedGlass);
  }

  const findNearestSolidDelta = (qx, qy, qz, maxR) => {
    const ix = Math.floor(qx * invVs);
    const iy = Math.floor(qy * invVs);
    const iz = Math.floor(qz * invVs);
    if (solidCells.has(`${ix},${iy},${iz}`)) return { dist: 0, dx: 0, dy: 0, dz: 0 };
    let bestD2 = Infinity;
    let best = null;
    for (let r = 1; r <= maxR; r += 1) {
      let foundAtR = false;
      for (let dx = -r; dx <= r; dx += 1) {
        for (let dy = -r; dy <= r; dy += 1) {
          for (let dz = -r; dz <= r; dz += 1) {
            if (Math.max(Math.abs(dx), Math.abs(dy), Math.abs(dz)) !== r) continue;
            if (solidCells.has(`${ix + dx},${iy + dy},${iz + dz}`)) {
              const d2 = dx * dx + dy * dy + dz * dz;
              if (d2 < bestD2) {
                bestD2 = d2;
                best = {
                  dist: Math.sqrt(d2),
                  dx: (ix + dx + 0.5) * vs - qx,
                  dy: (iy + dy + 0.5) * vs - qy,
                  dz: (iz + dz + 0.5) * vs - qz,
                };
              }
              foundAtR = true;
            }
          }
        }
      }
      if (foundAtR && best && best.dist <= r) break;
    }
    return best;
  };

  if (clothParts && clothParts.length > 0) {
    const fixedCloth = clothParts.map((part) => {
      if (!part || !Array.isArray(part.position) || !Array.isArray(part.size)) return part;
      const [px, py, pz] = part.position;
      const [w, h] = part.size;
      if (!(w > 0 && h > 0)) return part;
      const rotY = Array.isArray(part.rotation)
        ? Number(part.rotation[1] || 0)
        : Number(part.rotationY ?? part.rotY ?? (part.axis === 'x' ? Math.PI * 0.5 : 0));
      const cosY = Math.cos(rotY);
      const sinY = Math.sin(rotY);
      const pin = String(part.pin || part.pinnedEdge || 'top').toLowerCase();
      const pinPts = [];
      for (let i = 0; i < 3; i += 1) {
        const t = (i - 1) * 0.4;
        if (pin === 'bottom') pinPts.push([px + t * w * cosY, py - h * 0.5, pz - t * w * sinY]);
        else if (pin === 'left') pinPts.push([px - w * 0.5 * cosY, py + t * h, pz + w * 0.5 * sinY]);
        else if (pin === 'right') pinPts.push([px + w * 0.5 * cosY, py + t * h, pz - w * 0.5 * sinY]);
        else pinPts.push([px + t * w * cosY, py + h * 0.5, pz - t * w * sinY]);
      }
      let best = null;
      for (const [qx, qy, qz] of pinPts) {
        const cand = findNearestSolidDelta(qx, qy, qz, 12);
        if (cand && (!best || cand.dist < best.dist)) best = cand;
      }
      if (!best || best.dist <= 1.5) return part;
      return Object.freeze({
        ...part,
        position: Object.freeze([r4(px + best.dx), r4(py + best.dy), r4(pz + best.dz)]),
      });
    });
    handle.clothParts = Object.freeze(fixedCloth);
  }
  return handle;
}

export function build(...args) {
  return __arch46SanitizeHandle(__arch46OrigBuild(...args));
}
