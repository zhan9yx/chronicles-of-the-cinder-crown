/**
 * @file src/content/packs/buildings_rural/la27_greyharbor_fisher_cot.js
 * Skill 15 Mastercraft standalone building module for LA27 Buildings Rural (Seat 10):
 * `c1_rural_greyharbor_saltpan_fisher_cot`
 * (南洋晒盐滩涂高脚挑檐渔舍 / Greyharbor Saltpan Tidal Stilt Jettied Fisher Cot).
 *
 * Coastal southern tidal-flat stilt fisher cottage architecture:
 * - Grounded coral-stone seawall footings at y = 0 framing a clean DRY-STONE recessed
 *   saltpan and tidal brine evaporation basin cavity recorded in `spec.waterBasin` and
 *   `interiorMeta.waterCavities` (zero baked painted water planes).
 * - Braced salt-bleached teak pilings with diagonal X-bracing lifting a wrap-around
 *   stilt veranda deck, wooden south access gangway, and jettied fisher cabin above the tide.
 * - Cantilevered wide-eave palm-thatch and weathered shingle roof with exposed teak rafter
 *   tails and upturned coastal ridge finials.
 * - Slatted louvered sea-breeze shutters with warm interior glazing (`glassPanes`),
 *   bamboo salt-basket racks, drying fish-net and sailcloth sun-curtains (`clothParts`),
 *   and walkable stilt veranda and cabin interiors (`interiorMeta.rooms`).
 */

import { archRing, steppedPier, wallFrame } from '../../../core/ArchitecturalRelief.js';
import { finish, grid, paint, strand } from '../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c1_rural_greyharbor_saltpan_fisher_cot';

const VOXEL_SIZE = 1 / 16; // 0.0625m
const DIM_X = 208; // 13.0m
const DIM_Y = 152; // 9.5m
const DIM_Z = 176; // 11.0m

export const facadePlan = Object.freeze({
  a: 20,
  b: 187,
  c: 20,
  d: 152,
  grade: 10,
  plate: 98,
});

const BASIN_BED_Y = 4; // 0.25m dry-stone saltpan evaporation floor
const BASIN_RIM_Y = 13; // 0.8125m coral-stone seawall bund lip
const STILT_DECK_Y = 38; // 2.375m elevated teak veranda & cabin floor
const PLATE_Y = facadePlan.plate; // 98 -> 6.125m eave plate
const CABIN_X0 = 36;
const CABIN_X1 = 171;
const CABIN_Z0 = 32;
const CABIN_Z1 = 128;

const r3 = (n) => Number(n.toFixed(3));
const r4 = (n) => Number(n.toFixed(4));

// Occupied footprint spans x = 4..203 (cx = 104), z = 4..171 (cz = 88), y = 0..145
const NOMINAL_CX = 104;
const NOMINAL_CZ = 88;
const localPos = (x, y, z) =>
  Object.freeze([
    r4((x - NOMINAL_CX) * VOXEL_SIZE),
    r4(y * VOXEL_SIZE),
    r4((z - NOMINAL_CZ) * VOXEL_SIZE),
  ]);

const SALTPAN_BASIN = Object.freeze({
  id: 'tidal_saltpan_evaporation_basin',
  kind: 'dry_stone_tidal_saltpan',
  bedY: r4(BASIN_BED_Y * VOXEL_SIZE),
  lipY: r4(BASIN_RIM_Y * VOXEL_SIZE),
  surfaceY: r4(10.5 * VOXEL_SIZE),
  bedYMeters: r4(BASIN_BED_Y * VOXEL_SIZE),
  rimYMeters: r4(BASIN_RIM_Y * VOXEL_SIZE),
  surfaceYMeters: r4(10.5 * VOXEL_SIZE),
  boundsVoxels: Object.freeze({ x0: 18, y0: BASIN_BED_Y, z0: 18, x1: 189, y1: BASIN_RIM_Y, z1: 146 }),
  rimBoundsVoxels: Object.freeze({ x0: 10, y0: 0, z0: 10, x1: 197, y1: BASIN_RIM_Y + 2, z1: 154 }),
  min: localPos(18, BASIN_BED_Y, 18),
  max: localPos(190, BASIN_RIM_Y, 147),
  liveShaderWater: true,
});

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  storyHeightsMeters: Object.freeze([r3((PLATE_Y - STILT_DECK_Y) * VOXEL_SIZE)]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'stilt_veranda_deck',
      name: '高脚环廊晒盐木台',
      floor: 1,
      floorYMeters: r3(STILT_DECK_Y * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 20, x1: 187, y0: STILT_DECK_Y + 1, y1: PLATE_Y - 4, z0: 20, z1: 150 }),
      walkable: true,
    }),
    Object.freeze({
      id: 'fisher_cabin_interior',
      name: '南洋渔舍高脚主舱室',
      floor: 1,
      floorYMeters: r3(STILT_DECK_Y * VOXEL_SIZE),
      boundsVoxels: Object.freeze({
        x0: CABIN_X0 + 6,
        x1: CABIN_X1 - 6,
        y0: STILT_DECK_Y + 1,
        y1: PLATE_Y - 2,
        z0: CABIN_Z0 + 6,
        z1: CABIN_Z1 - 6,
      }),
      walkable: true,
    }),
  ]),
  doors: Object.freeze([
    Object.freeze({
      id: 'south_cabin_veranda_door',
      face: 'front',
      floor: 1,
      clearWidthMeters: r3(30 * VOXEL_SIZE),
      clearHeightMeters: r3(42 * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 89, x1: 118, y0: STILT_DECK_Y + 1, y1: STILT_DECK_Y + 42, z0: CABIN_Z1 - 6, z1: CABIN_Z1 + 4 }),
    }),
  ]),
  waterCavities: Object.freeze([SALTPAN_BASIN]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '南洋晒盐滩涂高脚挑檐渔舍',
  nameZh: '南洋晒盐滩涂高脚挑檐渔舍',
  nameEn: 'Greyharbor Saltpan Tidal Stilt Jettied Fisher Cot',
  lore: '珊瑚礁石堤围出潮汐晒盐干池，盐渍柚木斜撑高脚挑起环廊渔舍，宽大棕榈茅瓦挑檐悬垂晾渔网与帆布遮阳帘，木栈桥直通滩涂码头。',
  category: 'building',
  archetype: 'ArchitecturalMassingAndDecayBase',
  baseClass: 'ArchitecturalMassingAndDecayBase',
  polityId: 'kingdom_greyharbor_south',
  stories: 1,
  footprintW: r3(200 * VOXEL_SIZE),
  footprintD: r3(168 * VOXEL_SIZE),
  wallHeightM: r3(PLATE_Y * VOXEL_SIZE),
  totalHeightM: r3(145 * VOXEL_SIZE),
  roofStyle: 'cantilevered_palm_thatch_gable',
  massingTopology: 'tidal_stilt_jettied_cottage',
  signatureFeature: 'braced_teak_stilts_over_dry_saltpan_basin_and_wide_thatch_eaves',
  voxelSize: VOXEL_SIZE,
  voxelSizeMeters: VOXEL_SIZE,
  gridDims: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
  waterBasin: SALTPAN_BASIN,
  tags: Object.freeze(['rural', 'coastal', 'stilt_house', 'saltpan', 'fisher_cot', 'greyharbor']),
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

function coarsePaint(kind, base, step = 8) {
  const fn = paint(kind, base);
  return (x, y, z) =>
    fn(Math.floor(x / step) * step, Math.floor(y / step) * step, Math.floor(z / step) * step);
}

// Coastal slatted louvered sea-breeze window with warm recessed glazing & teak shutters
function addLouveredSeaWindow(g, stamp, face, plane, uCenter, vBase, halfW, height, P, glassSpecs) {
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

  // Recessed warm lantern glow behind bamboo-teak mullions
  stamp(u0 + 1, vBase + 1, -4, u1 - 1, v1 - 1, -4, P.windowGlow, 'emissive_glass');
  for (let u = u0; u <= u1; u += 4) {
    stamp(u, vBase, -3, u, v1, -2, P.teakDark);
  }
  for (let v = vBase; v <= v1; v += 6) {
    stamp(u0, v, -3, u1, v, -2, P.teakDark);
  }

  // Carved teak frame, projecting sill & angled monsoon sun-hood
  stamp(u0 - 2, vBase, -1, u0, v1, 2, P.teakMid);
  stamp(u1, vBase, -1, u1 + 2, v1, 2, P.teakMid);
  stamp(u0 - 4, vBase - 2, -2, u1 + 4, vBase - 1, 3, P.teakBleached);
  stamp(u0 - 4, v1 + 1, -1, u1 + 4, v1 + 2, 4, P.shingleWeather);
  stamp(u0 - 3, v1 + 3, 0, u1 + 3, v1 + 3, 2, P.teakDark);

  // Slatted sea-breeze louvered shutters on both sides
  const shutterW = 5;
  for (const dir of [-1, 1]) {
    const su0 = dir < 0 ? u0 - 2 - shutterW : u1 + 3;
    const su1 = dir < 0 ? u0 - 3 : u1 + 2 + shutterW;
    stamp(su0, vBase, 1, su1, v1, 1, P.shutterDeep);
    stamp(su0, vBase, 2, su0, v1, 2, P.shutterTeal);
    stamp(su1, vBase, 2, su1, v1, 2, P.shutterTeal);
    for (let lv = vBase + 2; lv <= v1 - 2; lv += 3) {
      stamp(su0 + 1, lv, 2, su1 - 1, lv, 3, P.shutterTeal);
    }
    stamp(dir < 0 ? su1 - 1 : su0, vBase + 3, 3, dir < 0 ? su1 : su0 + 1, vBase + 4, 3, P.bronzeMid, 'forged_metal');
    stamp(dir < 0 ? su1 - 1 : su0, v1 - 4, 3, dir < 0 ? su1 : su0 + 1, v1 - 3, 3, P.bronzeMid, 'forged_metal');
  }

  glassSpecs.push({
    face,
    plane,
    u: uCenter,
    v: vBase + height * 0.5,
    d: -2.4,
    size: [r3((halfW * 2 - 1) * VOXEL_SIZE), r3((height - 1) * VOXEL_SIZE)],
    tint: 0xffe49e,
  });
}

// Woven bamboo salt-basket filled with white harvested sea-salt crystals
function addSaltBasket(g, cx, baseY, cz, P) {
  clampBox(g, cx - 3, baseY, cz - 3, cx + 3, baseY + 6, cz + 3, P.bambooLight);
  clampBox(g, cx - 4, baseY + 2, cz - 3, cx + 4, baseY + 5, cz + 3, P.bambooDark);
  clampBox(g, cx - 3, baseY + 2, cz - 4, cx + 3, baseY + 5, cz + 4, P.bambooDark);
  clampBox(g, cx - 2, baseY + 7, cz - 2, cx + 2, baseY + 8, cz + 2, P.saltWhite);
  clampBox(g, cx - 1, baseY + 9, cz - 1, cx + 1, baseY + 9, cz + 1, P.saltCrystal);
}

// Hanging brass storm-lantern
function addStormLantern(g, cx, topY, cz, P, glassSpecs, face) {
  clampBox(g, cx, topY - 2, cz, cx, topY, cz, P.ironDark, 'forged_metal');
  clampBox(g, cx - 2, topY - 4, cz - 2, cx + 2, topY - 3, cz + 2, P.bronzeMid, 'forged_metal');
  clampBox(g, cx - 2, topY - 9, cz - 2, cx + 2, topY - 5, cz + 2, P.lanternGlow, 'emissive_glass');
  for (const dx of [-2, 2]) {
    for (const dz of [-2, 2]) {
      clampBox(g, cx + dx, topY - 9, cz + dz, cx + dx, topY - 5, cz + dz, P.ironDark, 'forged_metal');
    }
  }
  clampBox(g, cx - 2, topY - 10, cz - 2, cx + 2, topY - 10, cz + 2, P.bronzeMid, 'forged_metal');

  const side = face === 'left' || face === 'right';
  glassSpecs.push({
    face,
    plane: side ? cx : cz,
    u: side ? cz : cx,
    v: topY - 7,
    d: 0,
    size: [r3(5 * VOXEL_SIZE), r3(5 * VOXEL_SIZE)],
    tint: 0xffdf8e,
  });
}

function _buildRoomKitBase(ctx = {}) {
  const g = grid(DIM_X, DIM_Y, DIM_Z, VOXEL_SIZE);

  const P = {
    coralDark: coarsePaint('ashlar', 0x787166, 8),
    coralMid: coarsePaint('ashlar', 0x999081, 8),
    coralLight: 0xb6ad9d,
    dryPanBed: coarsePaint('ashlar', 0x867e70, 8),
    saltWhite: 0xf2efe6,
    saltCrystal: 0xe3dfd2,
    teakDark: 0x4b392a,
    teakMid: 0x6f5741,
    teakBleached: 0x9c8871,
    teakPlank: coarsePaint('timber', 0x8b7256, 8),
    wallLime: coarsePaint('plaster', 0xece3ce, 8),
    wallClapboard: 0xa68d6f,
    shutterTeal: 0x2e6f78,
    shutterDeep: 0x1e4c54,
    bambooLight: 0xc29e5e,
    bambooDark: 0x9c7b42,
    thatchBase: 0xb59555,
    thatchAlt: 0x9e7f44,
    shingleWeather: 0x685a4a,
    ridgeCap: 0x7c5a34,
    ironDark: 0x2e343c,
    bronzeMid: 0xc49440,
    windowGlow: 0xffd97d,
    lanternGlow: 0xffe59c,
    sailCream: 0xf1e8d4,
    netHemp: 0xb69c74,
    curtainIndigo: 0x325b78,
    terracottaPot: 0xba5d3f,
  };
  g.materialKeys = ['ashlar'];
  g._matIndexByKey = new Map([['ashlar', 1]]);
  const fnMat = new Map([
    [P.coralDark, 'ashlar'],
    [P.coralMid, 'ashlar'],
    [P.dryPanBed, 'stone'],
    [P.teakPlank, 'timber'],
    [P.wallLime, 'plaster'],
  ]);
  const hexMat = new Map([
    [P.coralLight, 'ashlar'],
    [P.saltWhite, 'sand'],
    [P.saltCrystal, 'sand'],
    [P.teakDark, 'timber'],
    [P.teakMid, 'timber'],
    [P.teakBleached, 'timber'],
    [P.wallClapboard, 'timber'],
    [P.shutterTeal, 'timber'],
    [P.shutterDeep, 'timber'],
    [P.bambooLight, 'timber'],
    [P.bambooDark, 'timber'],
    [P.thatchBase, 'thatch'],
    [P.thatchAlt, 'thatch'],
    [P.shingleWeather, 'tile'],
    [P.ridgeCap, 'tile'],
    [P.ironDark, 'iron'],
    [P.bronzeMid, 'brass'],
    [P.windowGlow, 'emissive_rune'],
    [P.lanternGlow, 'emissive_rune'],
    [P.sailCream, 'fabric'],
    [P.netHemp, 'fabric'],
    [P.curtainIndigo, 'fabric'],
    [P.terracottaPot, 'glaze'],
  ]);
  const resolveMat = (col, m) => {
    if (typeof m === 'string' && m.length > 0) return m === 'emissive_lamp' ? 'emissive_rune' : m;
    if (typeof col === 'function' && fnMat.has(col)) return fnMat.get(col);
    if (typeof col === 'number' && hexMat.has(col)) return hexMat.get(col);
    return 'ashlar';
  };
  const origBox = g.box.bind(g);
  const origSet = g.set.bind(g);
  g.box = (x0, y0, z0, x1, y1, z1, col, m = 1) => origBox(x0, y0, z0, x1, y1, z1, col, resolveMat(col, m));
  g.set = (x, y, z, col, m = 1) => origSet(x, y, z, col, resolveMat(col, m));

  const glassSpecs = [];
  const clothSpecs = [];

  // =========================================================================
  // 1. GROUNDED CORAL-STONE SEAWALL FOOTINGS & DRY-STONE SALTPAN BASIN (y = 0..14)
  //    (STRICTLY DRY STONE CAVITY - ZERO PAINTED WATER PLANES!)
  // =========================================================================
  // Solid grounded coral-stone tidal-flat bed (x = 4..203, z = 4..171, y = 0..3)
  clampBox(g, 4, 0, 4, 203, 3, 171, P.coralDark);
  // Dry-stone saltpan evaporation basin floor (x = 18..189, z = 18..146, y = 3)
  clampBox(g, 18, 3, 18, 189, 3, 146, P.dryPanBed);

  // Perimeter stepped coral-stone seawall bunds enclosing the recessed dry saltpan cavity
  clampBox(g, 10, 4, 10, 197, BASIN_RIM_Y, 17, P.coralMid);
  clampBox(g, 10, 4, 147, 197, BASIN_RIM_Y, 154, P.coralMid);
  clampBox(g, 10, 4, 10, 17, BASIN_RIM_Y, 154, P.coralMid);
  clampBox(g, 190, 4, 10, 197, BASIN_RIM_Y, 154, P.coralMid);
  // Weathered coral coping cap & white evaporated sea-salt crust rims along inner bund lip
  clampBox(g, 12, BASIN_RIM_Y, 12, 195, BASIN_RIM_Y + 1, 17, P.coralLight);
  clampBox(g, 12, BASIN_RIM_Y, 147, 195, BASIN_RIM_Y + 1, 152, P.coralLight);
  clampBox(g, 12, BASIN_RIM_Y, 12, 17, BASIN_RIM_Y + 1, 152, P.coralLight);
  clampBox(g, 190, BASIN_RIM_Y, 12, 195, BASIN_RIM_Y + 1, 152, P.coralLight);
  // Low dry-stone central saltpan divider dike with sluice weir notch (x = 101..106)
  clampBox(g, 101, 4, 18, 106, 11, 146, P.coralMid);
  g.clearBox(101, 8, 76, 106, 12, 88);
  // Evaporated dry salt-crystal mounds piled on dry stone salt-raking ledges inside the bund
  for (const [sx, sz] of [[32, 34], [174, 34], [32, 130], [174, 130]]) {
    clampBox(g, sx - 5, 4, sz - 5, sx + 5, 6, sz + 5, P.saltCrystal);
    clampBox(g, sx - 3, 7, sz - 3, sx + 3, 9, sz + 3, P.saltWhite);
  }

  // =========================================================================
  // 2. BRACED SALT-BLEACHED TEAK STILT PILINGS & CORAL FOOTINGS (y = 0..38)
  // =========================================================================
  const stiltXs = [22, 54, 86, 121, 153, 185];
  const stiltZs = [22, 56, 90, 124, 150];
  for (const sx of stiltXs) {
    for (const sz of stiltZs) {
      // Coral-stone stilt pier footing grounded to y = 0
      clampBox(g, sx - 4, 0, sz - 4, sx + 4, 14, sz + 4, P.coralMid);
      clampBox(g, sx - 3, 15, sz - 3, sx + 3, 17, sz + 3, P.coralLight);
      // Salt-bleached teak piling rising to veranda deck beams
      clampBox(g, sx - 2, 14, sz - 2, sx + 2, STILT_DECK_Y - 1, sz + 2, P.teakBleached);
      // Forged-iron piling collar strap
      clampBox(g, sx - 3, 25, sz - 3, sx + 3, 26, sz + 3, P.ironDark, 'forged_metal');
    }
  }
  // Diagonal teak X-bracing between outer perimeter stilt pilings (front, rear, left, right)
  for (let i = 0; i < stiltXs.length - 1; i += 1) {
    const xA = stiltXs[i];
    const xB = stiltXs[i + 1];
    for (const sz of [22, 150]) {
      strand(g, [[xA, 16, sz], [xB, 35, sz]], P.teakMid, 0);
      strand(g, [[xB, 16, sz], [xA, 35, sz]], P.teakMid, 0);
    }
  }
  for (let j = 0; j < stiltZs.length - 1; j += 1) {
    const zA = stiltZs[j];
    const zB = stiltZs[j + 1];
    for (const sx of [22, 185]) {
      strand(g, [[sx, 16, zA], [sx, 35, zB]], P.teakMid, 0);
      strand(g, [[sx, 16, zB], [sx, 35, zA]], P.teakMid, 0);
    }
  }
  // Heavy longitudinal & transverse teak bearer beams supporting the stilt veranda deck
  for (const sz of stiltZs) {
    clampBox(g, 18, STILT_DECK_Y - 3, sz - 2, 189, STILT_DECK_Y - 1, sz + 2, P.teakDark);
  }
  for (const sx of stiltXs) {
    clampBox(g, sx - 2, STILT_DECK_Y - 3, 18, sx + 2, STILT_DECK_Y - 1, 152, P.teakDark);
  }

  // =========================================================================
  // 3. WRAP-AROUND STILT VERANDA DECK, RAILINGS & SOUTH ACCESS GANGWAY
  // =========================================================================
  // Elevated teak plank veranda deck (x = 18..189, z = 18..152, y = 37..38)
  clampBox(g, 18, STILT_DECK_Y - 1, 18, 189, STILT_DECK_Y, 152, P.teakPlank);
  // Veranda perimeter posts rising to roof eaves + slatted timber veranda balustrade
  for (const sx of stiltXs) {
    for (const sz of [20, 150]) {
      clampBox(g, sx - 1, STILT_DECK_Y + 1, sz - 1, sx + 1, PLATE_Y - 2, sz + 1, P.teakMid);
      // Curved diagonal teak eave brackets
      strand(g, [[sx, PLATE_Y - 14, sz], [sx, PLATE_Y - 3, sz + (sz < 80 ? -6 : 6)]], P.teakDark, 0);
    }
  }
  for (const sz of [56, 90, 124]) {
    for (const sx of [20, 187]) {
      clampBox(g, sx - 1, STILT_DECK_Y + 1, sz - 1, sx + 1, PLATE_Y - 2, sz + 1, P.teakMid);
      strand(g, [[sx, PLATE_Y - 14, sz], [sx + (sx < 100 ? -6 : 6), PLATE_Y - 3, sz]], P.teakDark, 0);
    }
  }
  // Open slatted teak veranda balustrades (leaving south gangway x = 88..119 open!)
  const addVerandaRailX = (x0, x1, z) => {
    clampBox(g, x0, STILT_DECK_Y + 1, z - 1, x1, STILT_DECK_Y + 2, z + 1, P.teakDark);
    clampBox(g, x0, STILT_DECK_Y + 13, z - 1, x1, STILT_DECK_Y + 14, z + 1, P.teakBleached);
    for (let x = x0 + 3; x <= x1 - 3; x += 5) {
      clampBox(g, x, STILT_DECK_Y + 3, z, x + 1, STILT_DECK_Y + 12, z, P.bambooLight);
    }
  };
  const addVerandaRailZ = (z0, z1, x) => {
    clampBox(g, x - 1, STILT_DECK_Y + 1, z0, x + 1, STILT_DECK_Y + 2, z1, P.teakDark);
    clampBox(g, x - 1, STILT_DECK_Y + 13, z0, x + 1, STILT_DECK_Y + 14, z1, P.teakBleached);
    for (let z = z0 + 3; z <= z1 - 3; z += 5) {
      clampBox(g, x, STILT_DECK_Y + 3, z, x, STILT_DECK_Y + 12, z + 1, P.bambooLight);
    }
  };
  addVerandaRailX(22, 185, 20);
  addVerandaRailX(22, 85, 150);
  addVerandaRailX(122, 185, 150);
  addVerandaRailZ(22, 148, 20);
  addVerandaRailZ(22, 148, 187);

  // Wooden south access gangway ramp & stepped dock stairs descending from y = 38 to y = 0 (z = 152..171)
  clampBox(g, 84, 0, 166, 123, 6, 171, P.coralMid);
  for (let step = 0; step <= 18; step += 1) {
    const gy = Math.max(4, STILT_DECK_Y - Math.round((step / 18) * (STILT_DECK_Y - 4)));
    const gz = 152 + step;
    clampBox(g, 88, gy - 2, gz, 119, gy, gz, P.teakPlank);
    // Gangway side handrail posts & rope rail
    if (step % 5 === 0) {
      clampBox(g, 88, 0, gz, 89, gy + 12, gz + 1, P.teakMid);
      clampBox(g, 118, 0, gz, 119, gy + 12, gz + 1, P.teakMid);
    }
    clampBox(g, 88, gy + 11, gz, 89, gy + 12, gz, P.teakBleached);
    clampBox(g, 118, gy + 11, gz, 119, gy + 12, gz, P.teakBleached);
  }

  // =========================================================================
  // 4. JETTIED STILT-DECK FISHER CABIN & WALKABLE INTERIOR (y = 39..98)
  // =========================================================================
  // Lower bleached clapboard cabin band (y = 39..64) + jettied lime-plaster upper band (y = 65..98)
  clampBox(g, CABIN_X0, STILT_DECK_Y + 1, CABIN_Z0, CABIN_X1, 64, CABIN_Z1, P.wallClapboard);
  clampBox(g, CABIN_X0 - 2, 65, CABIN_Z0 - 2, CABIN_X1 + 2, PLATE_Y, CABIN_Z1 + 2, P.wallLime);
  // Carve spacious walkable cabin interior
  g.clearBox(CABIN_X0 + 6, STILT_DECK_Y + 1, CABIN_Z0 + 6, CABIN_X1 - 6, PLATE_Y - 2, CABIN_Z1 - 6);

  // Jettied underside teak corbel brackets around all 4 cabin faces (y = 61..65)
  for (let x = CABIN_X0 + 4; x <= CABIN_X1 - 4; x += 12) {
    clampBox(g, x - 1, 61, CABIN_Z0 - 2, x + 1, 64, CABIN_Z0, P.teakDark);
    clampBox(g, x - 1, 61, CABIN_Z1, x + 1, 64, CABIN_Z1 + 2, P.teakDark);
  }
  for (let z = CABIN_Z0 + 4; z <= CABIN_Z1 - 4; z += 12) {
    clampBox(g, CABIN_X0 - 2, 61, z - 1, CABIN_X0, 64, z + 1, P.teakDark);
    clampBox(g, CABIN_X1, 61, z - 1, CABIN_X1 + 2, 64, z + 1, P.teakDark);
  }

  // Four-side cabin framing, stepped teak piers, belt courses & louvered sea-breeze windows
  const fFront = wallFrame(g, 'front', CABIN_Z1 + 2);
  const fRear = wallFrame(g, 'rear', CABIN_Z0 - 2);
  const fLeft = wallFrame(g, 'left', CABIN_X0 - 2);
  const fRight = wallFrame(g, 'right', CABIN_X1 + 2);

  for (const [stamp, u0, u1] of [
    [fFront, CABIN_X0 - 2, CABIN_X1 + 2],
    [fRear, CABIN_X0 - 2, CABIN_X1 + 2],
    [fLeft, CABIN_Z0 - 2, CABIN_Z1 + 2],
    [fRight, CABIN_Z0 - 2, CABIN_Z1 + 2],
  ]) {
    stamp(u0, 65, 1, u1, 66, 2, P.teakDark);
    stamp(u0, 94, 1, u1, 97, 3, P.teakDark);
    steppedPier(stamp, { center: u0 + 3, base: 65, spring: 94, half: 2, stone: P.teakMid, trim: P.teakBleached });
    steppedPier(stamp, { center: u1 - 3, base: 65, spring: 94, half: 2, stone: P.teakMid, trim: P.teakBleached });
  }

  // Main south cabin portal (clear x = 89..118, y = 39..80)
  g.clearBox(89, STILT_DECK_Y + 1, CABIN_Z1 - 6, 118, STILT_DECK_Y + 42, CABIN_Z1 + 6);
  archRing(fFront, {
    center: 104,
    spring: 68,
    radius: 15,
    thickness: 3,
    depth: 4,
    stone: P.teakMid,
    joint: P.teakDark,
    key: P.bronzeMid,
  });

  // Louvered sea-breeze windows on all 4 cabin facades
  for (const wx of [62, 146]) {
    addLouveredSeaWindow(g, fFront, 'front', CABIN_Z1 + 2, wx, 52, 7, 22, P, glassSpecs);
  }
  for (const wx of [66, 104, 142]) {
    addLouveredSeaWindow(g, fRear, 'rear', CABIN_Z0 - 2, wx, 52, 7, 22, P, glassSpecs);
  }
  for (const wz of [56, 102]) {
    addLouveredSeaWindow(g, fLeft, 'left', CABIN_X0 - 2, wz, 52, 7, 22, P, glassSpecs);
    addLouveredSeaWindow(g, fRight, 'right', CABIN_X1 + 2, wz, 52, 7, 22, P, glassSpecs);
  }

  // Walkable cabin interior furnishings: fish-sorting workbench, salt sacks, sleeping cot
  clampBox(g, 82, STILT_DECK_Y + 1, 64, 124, STILT_DECK_Y + 10, 82, P.teakMid);
  g.clearBox(85, STILT_DECK_Y + 1, 67, 121, STILT_DECK_Y + 8, 79);
  clampBox(g, 46, STILT_DECK_Y + 1, 42, 74, STILT_DECK_Y + 8, 56, P.bambooLight);
  clampBox(g, 140, STILT_DECK_Y + 1, 42, 160, STILT_DECK_Y + 12, 56, P.saltWhite);

  // =========================================================================
  // 5. SALT-BASKET RACKS, STORM LANTERNS & WIDE-EAVE PALM-THATCH ROOF
  // =========================================================================
  // Bamboo salt-basket racks on west & east veranda decks
  for (const [bx, bz] of [[28, 44], [28, 74], [28, 106], [178, 44], [178, 74], [178, 106]]) {
    addSaltBasket(g, bx, STILT_DECK_Y + 1, bz, P);
  }
  // Hanging brass storm lanterns at cabin portal & south gangway posts
  addStormLantern(g, 84, 82, 134, P, glassSpecs, 'front');
  addStormLantern(g, 123, 82, 134, P, glassSpecs, 'front');
  addStormLantern(g, 86, 94, 152, P, glassSpecs, 'front');
  addStormLantern(g, 121, 94, 152, P, glassSpecs, 'front');

  // Cantilevered wide-eave palm-thatch & weathered shingle roof (x = 10..197, z = 10..158, y = 98..145)
  const rx0 = 10;
  const rx1 = 197;
  const rz0 = 10;
  const rz1 = 158;
  const rcx = (rx0 + rx1) * 0.5;
  const rcz = (rz0 + rz1) * 0.5;
  const halfX = (rx1 - rx0) * 0.5;
  const halfZ = (rz1 - rz0) * 0.5;
  const roofRise = 41; // peaks at y = 98 + 41 = 139

  // Exposed teak rafter tails under all 4 wide overhanging eaves
  for (let x = rx0 + 6; x <= rx1 - 6; x += 8) {
    clampBox(g, x, PLATE_Y - 2, rz0 + 2, x + 1, PLATE_Y - 1, CABIN_Z0, P.teakDark);
    clampBox(g, x, PLATE_Y - 2, CABIN_Z1, x + 1, PLATE_Y - 1, rz1 - 2, P.teakDark);
  }
  for (let z = rz0 + 6; z <= rz1 - 6; z += 8) {
    clampBox(g, rx0 + 2, PLATE_Y - 2, z, CABIN_X0, PLATE_Y - 1, z + 1, P.teakDark);
    clampBox(g, CABIN_X1, PLATE_Y - 2, z, rx1 - 2, PLATE_Y - 1, z + 1, P.teakDark);
  }

  // Sweeping double-pitched coastal palm-thatch & shingle hipped roof
  for (let z = rz0; z <= rz1; z += 1) {
    for (let x = rx0; x <= rx1; x += 1) {
      const u = Math.abs(x - rcx) / halfX;
      const v = Math.abs(z - rcz) / halfZ;
      const hipT = Math.max(v, Math.max(0, (u - 0.44) / 0.56));
      if (hipT > 1.02) continue;
      // Subtle concave tropical eave flare kick at the outer eaves
      const kick = Math.pow(hipT, 3) * 4;
      const h = PLATE_Y + Math.round(roofRise * Math.max(0, 1 - hipT) + kick * 0.35);
      const layerBand = Math.floor((h - PLATE_Y) / 7) % 2 === 0;
      const col = hipT > 0.84 ? P.shingleWeather : layerBand ? P.thatchBase : P.thatchAlt;
      clampBox(g, x, Math.max(PLATE_Y, h - 2), z, x, h, z, col);
    }
  }
  // Woven ridge beam & upturned coastal finials (y = 139..145)
  clampBox(g, 56, PLATE_Y + roofRise, rcz - 2, 151, PLATE_Y + roofRise + 2, rcz + 2, P.ridgeCap);
  for (const fx of [56, 151]) {
    clampBox(g, fx - 2, PLATE_Y + roofRise + 2, rcz - 1, fx + 2, PLATE_Y + roofRise + 4, rcz + 1, P.teakDark);
    clampBox(g, fx - 1, PLATE_Y + roofRise + 5, rcz - 1, fx + 1, PLATE_Y + roofRise + 6, rcz + 1, P.bronzeMid, 'forged_metal');
  }

  // =========================================================================
  // 6. DRYING FISH-NETS & SAILCLOTH SUN-CURTAINS (`clothParts`)
  // =========================================================================
  // Sailcloth sun-curtains hanging from the wide cantilevered veranda eaves
  for (const [cx0, tint] of [[42, P.sailCream], [165, P.curtainIndigo]]) {
    clothSpecs.push({
      pos: [cx0, 82, 153.2],
      size: [1.45, 1.65],
      tint,
      pin: 'top',
      amplitude: 0.055,
    });
  }
  // Drying hemp fish-nets draped along the west & east veranda eaves
  clothSpecs.push({
    pos: [16.8, 76, 86],
    size: [1.85, 1.75],
    rotation: [0, Math.PI * 0.5, 0],
    tint: P.netHemp,
    pin: 'top',
    amplitude: 0.06,
  });
  clothSpecs.push({
    pos: [190.2, 76, 86],
    size: [1.85, 1.75],
    rotation: [0, Math.PI * 0.5, 0],
    tint: P.sailCream,
    pin: 'top',
    amplitude: 0.06,
  });

  // Re-assert clear south cabin portal
  g.clearBox(89, STILT_DECK_Y + 1, CABIN_Z1 - 6, 118, STILT_DECK_Y + 42, CABIN_Z1 + 6);

  // =========================================================================
  // 7. LOCAL WORLD-SPACE MAPPING FOR `glassPanes` & `clothParts`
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
        phase: r3(idx * 0.89),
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

// [roomKit] Measured pure-data architectural roomKit & deterministic ctx.layout consumer
const _ROOMKIT_FLOORS = Object.freeze([0]);
const _ROOMKIT_STATUS = "enterable";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[12.5,9.125,10.5],"options":["primary_plan"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"primary_plan","kind":"plan","use":"landmark","rooms":[{"roomId":"main_zone","floorId":0,"kind":"hall","x":0,"z":0,"hx":5,"hz":4.2,"floorY":0,"ceiling":7.7562}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"main_zone"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

function _s2w6BaseBuild(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? args[0] : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const handle = _buildRoomKitBase(...args);
  if (handle && typeof handle === 'object') {
    const layout = ctx?.layout;
    const variantKey = layout?.variantKey ?? null;
    const altTrim = Array.isArray(layout?.slots) && layout.slots.some((s) => s?.id === 'finish_trim' && s?.variantId === 'trim_weathered');
    if (altTrim) {
      const bufs = Array.isArray(handle.object3D?.buffers) && handle.object3D.buffers.length
        ? handle.object3D.buffers
        : Array.isArray(handle.buffers) && handle.buffers.length
          ? handle.buffers
          : (handle.object3D?.children ?? []).flatMap((c) => c?.buffers ?? []);
      for (const b of bufs) {
        if (b?.colors && b.colors.length >= 3) {
          b.colors[0] = Math.max(0, b.colors[0] * 0.94);
          b.colors[1] = Math.max(0, b.colors[1] * 0.96);
          b.colors[2] = Math.min(1, b.colors[2] * 1.02);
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
export const interactionSockets = Object.freeze([{"id":"sock_main_threshold_door","kind":"door","approachLocal":{"position":{"x":0,"y":0,"z":6},"yaw":0},"contactLocal":{"position":{"x":0,"y":0,"z":5.1},"yaw":0},"exitLocal":{"position":{"x":0,"y":0,"z":6},"yaw":3.1416}},{"id":"sock_primary_work_station","kind":"station","approachLocal":{"position":{"x":-1.3125,"y":0,"z":-0.0375},"yaw":3.1416},"contactLocal":{"position":{"x":-1.3125,"y":0,"z":-0.7875},"yaw":3.1416},"exitLocal":{"position":{"x":-1.3125,"y":0,"z":-0.0375},"yaw":6.2832}},{"id":"sock_supply_storage_chest","kind":"storage","approachLocal":{"position":{"x":1.3125,"y":0,"z":-0.245},"yaw":3.1416},"contactLocal":{"position":{"x":1.3125,"y":0,"z":-0.945},"yaw":3.1416},"exitLocal":{"position":{"x":1.3125,"y":0,"z":-0.245},"yaw":6.2832}},{"id":"sock_hearth_lantern_light","kind":"light","approachLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":0},"contactLocal":{"position":{"x":0,"y":1.4,"z":0},"yaw":0},"exitLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":3.1416}},{"id":"sock_basin_water_draw","kind":"water","approachLocal":{"position":{"x":0,"y":0.6,"z":4.9},"yaw":3.1416},"contactLocal":{"position":{"x":0,"y":0.6,"z":4.05},"yaw":3.1416},"exitLocal":{"position":{"x":0,"y":0.6,"z":4.9},"yaw":6.2832}}]);
export const furnishingMeta = Object.freeze({ interactionSockets });
export const atomicSpec = Object.freeze({"version":1,"ports":[{"id":"main_threshold_door","kind":"door","socket":"sock_main_threshold_door","at":[0,0,5.1]},{"id":"primary_work_station","kind":"station","socket":"sock_primary_work_station","at":[-1.3125,0,-0.7875],"domain":"cooking"},{"id":"supply_storage_chest","kind":"storage","socket":"sock_supply_storage_chest","at":[1.3125,0,-0.945],"accepts":["goods","supplies"],"slots":12},{"id":"hearth_lantern_light","kind":"light","socket":"sock_hearth_lantern_light","at":[0,1.4,0]},{"id":"basin_water_draw","kind":"water","socket":"sock_basin_water_draw","at":[0,0.6,4.05]}]});
export const kineticParts = Object.freeze([]);
export const fluidContainers = Object.freeze([{"id":"c1_rural_greyharbor_saltpan_fisher_cot_basin","closedShell":true,"initialMass":0,"capacityL":240,"spillRimY":0.75,"allowedKinds":["water"],"ports":[{"id":"c1_rural_greyharbor_saltpan_fisher_cot_basin_open_top","kind":"open_top","localPos":{"x":0,"y":0.75,"z":0},"normal":{"x":0,"y":1,"z":0},"radiusM":0.65}]}]);
function __arch46OrigBuild(...args) {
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
    handle.fluidContainers = fluidContainers;
    delete handle.waterLayout;
    delete handle.waterFeatures;
  }
  return handle;
}
export const buildVisual = build;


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
