/**
 * @file src/content/packs/buildings_rural/la27_steppe_corral.js
 * Skill 15 Mastercraft standalone building module for LA27 Rural Buildings (Seat 9):
 * `c1_rural_steppe_birch_felt_relay_corral` (草原白桦毛毡换马驿棚院 / Steppe Birch and Felt Relay Horse Corral Compound).
 *
 * Steppe courier relay horse-change corral compound:
 * - Grounded steppe stone and compacted-earth corral plinth at y = 0 with cobble relay track.
 * - White-bark birch log perimeter stockade walls with alternating log relief, horizontal
 *   binding rails, corner watch-banner posts, and an arched south entry gate with iron
 *   horseshoe emblem.
 * - Curved wool-felt-roofed birch-frame relay shelter and tack-shed pavilion with patterned
 *   eave bands, central crown cupola, shuttered dispatch-clerk windows (`glassPanes`),
 *   patterned felt awnings, and horse-tail banners (`clothParts`).
 * - East fodder-bale horse stalls, saddle racks, hitching rails, and a dry-stone recessed
 *   horse watering trough cavity recorded in `spec.waterBasin` and `interiorMeta.waterCavities`
 *   (zero baked water planes).
 */

import { archRing, steppedPier, wallFrame } from '../../../core/ArchitecturalRelief.js';
import { finish, grid, paint } from '../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c1_rural_steppe_birch_felt_relay_corral';

const VOXEL_SIZE = 1 / 16; // 0.0625m
const DIM_X = 224; // 14.00m
const DIM_Y = 144; // 9.00m
const DIM_Z = 192; // 12.00m

export const facadePlan = Object.freeze({
  a: 14,
  b: 210,
  c: 14,
  d: 178,
  grade: 6,
  plate: 70,
});

const YARD_Y = facadePlan.grade; // 6 -> 0.375m corral yard floor
const SHELTER_PLATE_Y = 66; // 4.125m relay shelter eave plate
const MAST_TOP_Y = 135; // 8.4375m central steppe banner mast crown

const r3 = (n) => Number(n.toFixed(3));
const r4 = (n) => Number(n.toFixed(4));

// Occupied footprint spans x = 4..219 (cx = 112), z = 4..187 (cz = 96), y = 0..135 (minY = 0)
const NOMINAL_CX = 112;
const NOMINAL_CZ = 96;
const localPos = (x, y, z) =>
  Object.freeze([
    r4((x - NOMINAL_CX) * VOXEL_SIZE),
    r4(y * VOXEL_SIZE),
    r4((z - NOMINAL_CZ) * VOXEL_SIZE),
  ]);

const HORSE_WATERING_TROUGH = Object.freeze({
  id: 'corral_dry_stone_watering_trough',
  kind: 'horse_watering_trough',
  bedY: r4(9 * VOXEL_SIZE),
  lipY: r4(17 * VOXEL_SIZE),
  surfaceY: r4(15.2 * VOXEL_SIZE),
  boundsVoxels: Object.freeze({ x0: 38, y0: 9, z0: 120, x1: 72, y1: 16, z1: 130 }),
  min: localPos(38, 9, 120),
  max: localPos(73, 16.5, 131),
  liveShaderWater: true,
});

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  storyHeightsMeters: Object.freeze([
    r3((SHELTER_PLATE_Y - YARD_Y) * VOXEL_SIZE),
  ]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'corral_horse_change_yard',
      name: '草原换马石土敞院',
      floor: 1,
      floorYMeters: r3(YARD_Y * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 22, x1: 166, y0: YARD_Y + 1, y1: 96, z0: 84, z1: 172 }),
      walkable: true,
    }),
    Object.freeze({
      id: 'birch_felt_relay_hall',
      name: '白桦毛毡信使值守驿棚',
      floor: 1,
      floorYMeters: r3(YARD_Y * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 22, x1: 148, y0: YARD_Y + 1, y1: SHELTER_PLATE_Y - 2, z0: 22, z1: 76 }),
      walkable: true,
    }),
    Object.freeze({
      id: 'east_fodder_horse_stalls',
      name: '东厢饲草马厩与鞍具棚',
      floor: 1,
      floorYMeters: r3(YARD_Y * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 170, x1: 204, y0: YARD_Y + 1, y1: 58, z0: 24, z1: 148 }),
      walkable: true,
    }),
  ]),
  stairs: Object.freeze([]),
  doors: Object.freeze([
    Object.freeze({
      id: 'corral_south_arched_gate',
      face: 'front',
      floor: 1,
      clearWidthMeters: r3(36 * VOXEL_SIZE),
      clearHeightMeters: r3(44 * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 94, x1: 129, y0: YARD_Y + 1, y1: YARD_Y + 44, z0: 172, z1: 184 }),
    }),
    Object.freeze({
      id: 'relay_shelter_yard_portal',
      face: 'front',
      floor: 1,
      clearWidthMeters: r3(28 * VOXEL_SIZE),
      clearHeightMeters: r3(38 * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 70, x1: 97, y0: YARD_Y + 1, y1: YARD_Y + 38, z0: 74, z1: 84 }),
    }),
  ]),
  waterCavities: Object.freeze([HORSE_WATERING_TROUGH]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '草原白桦毛毡换马驿棚院',
  nameZh: '草原白桦毛毡换马驿棚院',
  nameEn: 'Steppe Birch and Felt Relay Horse Corral Compound',
  lore: '草原干道供快马信使换乘饮马的合院式白桦驿棚，白桦原木栅墙配拱形大门与四角旗杆，北厢弧顶毛毡棚内设值守签发窗与鞍具架，院内砌干石凹凿饮马水槽与东厢干草马厩。',
  category: 'building',
  archetype: 'ArchitecturalMassingAndDecayBase',
  baseClass: 'ArchitecturalMassingAndDecayBase',
  polityId: 'neutral_steppe_nomad_khanate',
  stories: 1,
  footprintW: r3(216 * VOXEL_SIZE),
  footprintD: r3(184 * VOXEL_SIZE),
  wallHeightM: r3(SHELTER_PLATE_Y * VOXEL_SIZE),
  totalHeightM: r3((MAST_TOP_Y + 1) * VOXEL_SIZE),
  roofStyle: 'curved_wool_felt_steppe_vault',
  massingTopology: 'birch_stockade_corral_and_felt_relay_pavilion',
  signatureFeature: 'white_birch_stockade_curved_felt_roof_and_dry_stone_trough',
  voxelSize: VOXEL_SIZE,
  voxelSizeMeters: VOXEL_SIZE,
  gridDims: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
  waterBasin: HORSE_WATERING_TROUGH,
  tags: Object.freeze(['rural_building', 'steppe', 'relay_corral', 'birch_felt', 'horse_station']),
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

function coarsePaint(kind, base, step = 6) {
  const fn = paint(kind, base);
  return (x, y, z) => fn(Math.floor(x / step) * step, Math.floor(y / step) * step, Math.floor(z / step) * step);
}

function addBirchStockadeRun(stamp, u0, u1, baseY, topY, P) {
  // Stepped fieldstone skirt along base of palisade
  stamp(u0, baseY, -1, u1, baseY + 4, 2, P.steppeStone);
  // Alternating white-bark birch vertical logs with 2-voxel depth relief & dark bark lenticel rings
  let idx = 0;
  for (let u = u0; u <= u1 - 2; u += 4) {
    const proud = idx % 2 === 0;
    const h = topY + (idx % 3 === 0 ? 3 : idx % 3 === 1 ? 0 : -2);
    const dOut = proud ? 2 : 0;
    stamp(u, baseY + 5, -2, u + 2, h, dOut, proud ? P.birchBarkLight : P.birchBarkMid);
    // Dark birch lenticel knots & sharpened tip
    stamp(u, baseY + 14 + (idx % 3) * 3, dOut, u + 2, baseY + 15 + (idx % 3) * 3, dOut, P.birchKnot);
    stamp(u + 1, h + 1, -1, u + 1, h + 3, dOut - 1, P.timberWarmFlat);
    idx += 1;
  }
  // Horizontal binding timber rails & forged iron bands across stockade
  stamp(u0, baseY + 12, -2, u1, baseY + 14, 3, P.timberDarkFlat);
  stamp(u0, topY - 6, -2, u1, topY - 4, 3, P.timberDarkFlat);
  for (let u = u0 + 8; u <= u1 - 8; u += 20) {
    stamp(u, baseY + 11, 3, u + 2, baseY + 15, 3, P.ironDark, 'forged_metal');
    stamp(u, topY - 7, 3, u + 2, topY - 3, 3, P.ironDark, 'forged_metal');
  }
}

function addWatchBannerPost(g, cx, cz, topY, P) {
  // Stone plinth footing & heavy birch watch-banner post
  clampBox(g, cx - 5, YARD_Y + 1, cz - 5, cx + 5, YARD_Y + 8, cz + 5, P.steppeStone);
  clampBox(g, cx - 4, YARD_Y + 9, cz - 4, cx + 4, YARD_Y + 12, cz + 4, P.limestoneTrim);
  clampBox(g, cx - 2, YARD_Y + 13, cz - 2, cx + 2, topY, cz + 2, P.birchBarkLight);
  for (let y = YARD_Y + 20; y <= topY - 12; y += 14) {
    clampBox(g, cx - 3, y, cz - 3, cx + 3, y + 1, cz + 3, P.ironDark, 'forged_metal');
  }
  // Carved timber cross-arm & hanging storm lantern
  clampBox(g, cx - 6, topY - 16, cz - 1, cx + 6, topY - 14, cz + 1, P.timberDarkFlat);
  clampBox(g, cx - 2, topY - 22, cz - 2, cx + 2, topY - 17, cz + 2, P.lanternGlow, 'emissive_glass');
  // Bronze steppe spear-finial & horse-tail banner ring at post crown
  clampBox(g, cx - 3, topY + 1, cz - 3, cx + 3, topY + 3, cz + 3, P.bronze, 'forged_metal');
  clampBox(g, cx - 1, topY + 4, cz - 1, cx + 1, topY + 9, cz + 1, P.bronzeBright, 'forged_metal');
}

function addDispatchWindow(g, stamp, face, plane, uCenter, vBase, halfW, height, P, glassSpecs) {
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

  // Recessed warm dispatch-clerk lamp glow
  stamp(u0 + 1, vBase + 1, -4, u1 - 1, v1 - 1, -4, P.windowGlow, 'emissive_glass');
  // Birch cross-mullions
  stamp(uCenter, vBase, -3, uCenter, v1, -2, P.timberDarkFlat);
  stamp(u0, Math.round((vBase + v1) * 0.5), -3, u1, Math.round((vBase + v1) * 0.5), -2, P.timberDarkFlat);
  // Carved timber window frame & projecting counter sill
  stamp(u0 - 2, vBase, -1, u0, v1, 3, P.timberDarkFlat);
  stamp(u1, vBase, -1, u1 + 2, v1, 3, P.timberDarkFlat);
  stamp(u0 - 3, vBase - 2, -1, u1 + 3, vBase - 1, 4, P.timberWarmFlat);
  stamp(u0 - 3, v1 + 1, -1, u1 + 3, v1 + 2, 3, P.crimsonTrim);

  // Carved hinged wooden shutters flanking both sides
  for (const dir of [-1, 1]) {
    const su0 = dir < 0 ? u0 - 7 : u1 + 3;
    const su1 = dir < 0 ? u0 - 3 : u1 + 7;
    stamp(su0, vBase, 1, su1, v1, 2, P.shutterIndigo);
    stamp(su0 + 1, vBase + 3, 2, su1 - 1, vBase + 4, 3, P.ochreAccent);
    stamp(su0 + 1, v1 - 4, 2, su1 - 1, v1 - 3, 3, P.ochreAccent);
    stamp(dir < 0 ? su1 : su0, vBase + 4, 3, dir < 0 ? su1 : su0, vBase + 5, 3, P.ironDark, 'forged_metal');
  }

  glassSpecs.push({
    face,
    plane,
    u: uCenter,
    v: vBase + height * 0.5,
    d: -2.2,
    size: [r3((halfW * 2 - 1) * VOXEL_SIZE), r3((height - 1) * VOXEL_SIZE)],
    tint: 0xffe2a2,
  });
}

function _buildRoomKitBase(ctx = {}) {
  const g = grid(DIM_X, DIM_Y, DIM_Z, VOXEL_SIZE);
  const { a, b, c, d } = facadePlan;

  const P = {
    earthBase: coarsePaint('ashlar', 0x6b5c49, 6),
    earthYard: coarsePaint('ashlar', 0x8f7c62, 6),
    cobbleTrack: coarsePaint('ashlar', 0xa69b88, 6),
    steppeStone: coarsePaint('ashlar', 0x7a746a, 6),
    steppeStoneDark: coarsePaint('ashlar', 0x5d5850, 6),
    limestoneTrim: 0xc9bfa9,
    birchBarkLight: 0xede7da,
    birchBarkMid: 0xd9d1c0,
    birchKnot: 0x453e37,
    timberDark: coarsePaint('timber', 0x4d3422, 6),
    timberDarkFlat: 0x4d3422,
    timberWarm: coarsePaint('timber', 0x7d5536, 6),
    timberWarmFlat: 0x7d5536,
    feltCream: coarsePaint('plaster', 0xede5d0, 8),
    feltOchre: coarsePaint('plaster', 0xc9a36a, 8),
    feltTan: coarsePaint('plaster', 0xb38a56, 8),
    feltBand: 0x99302a,
    crimsonTrim: 0x9e2d28,
    ochreAccent: 0xdba53b,
    shutterIndigo: 0x2b4d6e,
    hayGold: coarsePaint('thatch', 0xd6b14f, 6),
    hayWarm: coarsePaint('thatch', 0xba9238, 6),
    leatherSaddle: 0x6e3a24,
    ironDark: 0x282d33,
    bronze: 0xc99640,
    bronzeBright: 0xe3b854,
    windowGlow: 0xffda80,
    lanternGlow: 0xffe8a6,
  };
  {
    const matByFn = new Map([
      [P.earthBase, 'soil'], [P.earthYard, 'soil'],
      [P.cobbleTrack, 'stone'], [P.steppeStone, 'stone'], [P.steppeStoneDark, 'stone'],
      [P.timberDark, 'timber'], [P.timberWarm, 'timber'],
      [P.feltCream, 'fabric'], [P.feltOchre, 'fabric'], [P.feltTan, 'fabric'],
      [P.hayGold, 'thatch'], [P.hayWarm, 'thatch'],
    ]);
    const matByHex = new Map([
      [P.limestoneTrim, 'ashlar'],
      [P.birchBarkLight, 'timber'], [P.birchBarkMid, 'timber'], [P.birchKnot, 'endgrain'],
      [P.timberDarkFlat, 'timber'], [P.timberWarmFlat, 'timber'], [P.shutterIndigo, 'timber'],
      [P.feltBand, 'fabric'], [P.crimsonTrim, 'fabric'], [P.ochreAccent, 'fabric'], [P.leatherSaddle, 'fabric'],
      [P.ironDark, 'iron'], [P.bronze, 'brass'], [P.bronzeBright, 'brass'],
      [P.windowGlow, 'emissive_rune'], [P.lanternGlow, 'emissive_rune'],
    ]);
    const paletteRgb = [...matByHex.entries()].map(([h, m]) => [(h >> 16) & 255, (h >> 8) & 255, h & 255, m]);
    const pickHex = (h) => {
      const k = h & 0xffffff;
      const exact = matByHex.get(k);
      if (exact) return exact;
      const r = (k >> 16) & 255, gr = (k >> 8) & 255, b = k & 255;
      let best = 'timber', bestD = Infinity;
      for (const [pr, pg, pb, m] of paletteRgb) {
        const d = (r - pr) ** 2 + (gr - pg) ** 2 + (b - pb) ** 2;
        if (d < bestD) { bestD = d; best = m; }
      }
      return best;
    };
    const origBox = g.box.bind(g);
    const origSet = g.set.bind(g);
    let activeMat = null;
    g.box = (x0, y0, z0, x1, y1, z1, colorHex, matKey = 1) => {
      if (matKey == null || matKey === 1) {
        const resolved = typeof colorHex === 'function' ? (matByFn.get(colorHex) || 'timber') : pickHex(colorHex);
        const prev = activeMat;
        activeMat = resolved;
        try { return origBox(x0, y0, z0, x1, y1, z1, colorHex, resolved); } finally { activeMat = prev; }
      }
      return origBox(x0, y0, z0, x1, y1, z1, colorHex, matKey);
    };
    g.set = (x, y, z, colorHex, matKey = 1) => {
      if (matKey == null || matKey === 1) {
        return origSet(x, y, z, colorHex, activeMat || pickHex(colorHex));
      }
      return origSet(x, y, z, colorHex, matKey);
    };
  }

  const glassSpecs = [];
  const clothSpecs = [];

  // =========================================================================
  // 1. GROUNDED STEPPE EARTH & STONE CORRAL PLINTH (y = 0..6)
  // =========================================================================
  // Broad grounded foundation spanning x = 4..219 (216 vx), z = 4..187 (184 vx)
  clampBox(g, 4, 0, 4, 219, 3, 187, P.steppeStoneDark);
  clampBox(g, 8, 4, 8, 215, YARD_Y, 183, P.earthYard);
  // Dressed stone relay horse-entry cobble track from south gate into corral center
  clampBox(g, 92, YARD_Y, 80, 132, YARD_Y, 187, P.cobbleTrack);
  clampBox(g, 58, YARD_Y, 80, 174, YARD_Y, 114, P.cobbleTrack);
  // Subtle perimeter stone curbing
  clampBox(g, 10, YARD_Y, 10, 214, YARD_Y, 14, P.steppeStone);
  clampBox(g, 10, YARD_Y, 178, 214, YARD_Y, 182, P.steppeStone);

  // =========================================================================
  // 2. WHITE-BARK BIRCH LOG PERIMETER STOCKADE WALLS & ARCHED SOUTH GATE
  // =========================================================================
  const fFront = wallFrame(g, 'front', d);
  const fRear = wallFrame(g, 'rear', c);
  const fLeft = wallFrame(g, 'left', a);
  const fRight = wallFrame(g, 'right', b);

  // South (Front) stockade runs flanking the grand arched entry gate (x = 94..129)
  addBirchStockadeRun(fFront, a + 6, 86, YARD_Y + 1, 42, P);
  addBirchStockadeRun(fFront, 138, b - 6, YARD_Y + 1, 42, P);

  // Grand Arched South Entry Gate (clear x = 94..129, y = 7..50)
  for (const gx of [89, 134]) {
    steppedPier(fFront, { center: gx, base: YARD_Y, spring: 60, half: 4, stone: P.steppeStone, trim: P.limestoneTrim });
    // Tall birch gate watch-banner posts rising to y = 88
    clampBox(g, gx - 2, 60, d - 2, gx + 2, 86, d + 2, P.birchBarkLight);
    clampBox(g, gx - 3, 87, d - 3, gx + 3, 89, d + 3, P.bronze, 'forged_metal');
  }
  g.clearBox(94, YARD_Y + 1, d - 6, 129, 52, d + 6);
  archRing(fFront, {
    center: 112,
    spring: 36,
    radius: 17,
    thickness: 4,
    depth: 5,
    stone: P.timberWarmFlat,
    joint: P.timberDarkFlat,
    key: P.crimsonTrim,
  });
  // Gatehouse timber lintel beam, forged-iron horseshoe emblem & curved felt gate canopy (y = 55..70)
  clampBox(g, 84, 55, d - 4, 140, 58, d + 4, P.timberDarkFlat);
  // Forged-iron horseshoe emblem hanging at center of gate arch
  clampBox(g, 108, 49, d + 2, 116, 51, d + 3, P.ironDark, 'forged_metal');
  clampBox(g, 108, 45, d + 2, 109, 49, d + 3, P.ironDark, 'forged_metal');
  clampBox(g, 115, 45, d + 2, 116, 49, d + 3, P.ironDark, 'forged_metal');
  clampBox(g, 110, 44, d + 2, 114, 45, d + 3, P.bronze, 'forged_metal');
  // Pitched wool-felt gatehouse roof cap (y = 59..70)
  for (let dy = 0; dy <= 10; dy += 1) {
    const dz = Math.max(1, 8 - Math.floor(dy * 0.7));
    clampBox(g, 82 + dy, 59 + dy, d - dz, 142 - dy, 59 + dy, d + dz, dy < 2 ? P.feltBand : P.feltCream);
  }
  clampBox(g, 92, 70, d - 1, 132, 71, d + 1, P.timberDarkFlat);

  // West (Left) stockade run south of the relay pavilion (z = 84..172)
  addBirchStockadeRun(fLeft, 84, d - 6, YARD_Y + 1, 42, P);
  // East (Right) stockade run south of the horse stalls (z = 152..172)
  addBirchStockadeRun(fRight, 152, d - 6, YARD_Y + 1, 42, P);

  // Four Corner Watch-Banner Posts (NW, NE, SW, SE)
  addWatchBannerPost(g, a + 2, c + 2, 92, P);
  addWatchBannerPost(g, b - 2, c + 2, 92, P);
  addWatchBannerPost(g, a + 2, d - 2, 96, P);
  addWatchBannerPost(g, b - 2, d - 2, 96, P);

  // =========================================================================
  // 3. CURVED WOOL-FELT-ROOFED BIRCH-FRAME RELAY SHELTER & TACK PAVILION
  // =========================================================================
  // Occupies North-West & North-Center zone (x = 14..156, z = 14..82, y = 6..66)
  const sx0 = a;
  const sx1 = 156;
  const sz0 = c;
  const sz1 = 82;

  // Solid birch-and-felt relay shelter walls
  clampBox(g, sx0, YARD_Y + 1, sz0, sx1, SHELTER_PLATE_Y, sz1, P.feltCream);
  // Carve walkable relay hall interior (x = 20..150, y = 7..64, z = 20..76)
  g.clearBox(sx0 + 6, YARD_Y + 1, sz0 + 6, sx1 - 6, SHELTER_PLATE_Y - 2, sz1 - 6);
  // Timber plank floor & interior birch rafters
  clampBox(g, sx0 + 6, YARD_Y, sz0 + 6, sx1 - 6, YARD_Y, sz1 - 6, P.timberWarm);
  for (let bx = sx0 + 18; bx <= sx1 - 18; bx += 20) {
    clampBox(g, bx - 1, SHELTER_PLATE_Y - 3, sz0 + 6, bx + 1, SHELTER_PLATE_Y - 1, sz1 - 6, P.timberDarkFlat);
  }

  // Birch-log vertical framing, stepped stone dado & patterned steppe frieze on all 4 shelter walls
  const fSheltFront = wallFrame(g, 'front', sz1);
  const fSheltEast = wallFrame(g, 'right', sx1);
  for (const [stamp, u0, u1] of [
    [fSheltFront, sx0, sx1],
    [fRear, sx0, sx1],
    [fLeft, sz0, sz1],
    [fSheltEast, sz0, sz1],
  ]) {
    stamp(u0, YARD_Y + 1, 1, u1, 14, 3, P.steppeStone);
    stamp(u0, 15, 1, u1, 16, 4, P.timberDarkFlat);
    stamp(u0, 38, 1, u1, 39, 3, P.timberWarmFlat);
    // Patterned crimson & ochre felt frieze band under eaves (y = 58..65)
    stamp(u0, 58, 1, u1, 60, 3, P.crimsonTrim);
    stamp(u0, 61, 1, u1, 62, 4, P.ochreAccent);
    stamp(u0, 63, 1, u1, 65, 3, P.timberDarkFlat);
    // White-bark birch timber pilasters every 24 voxels
    for (let u = u0 + 8; u <= u1 - 8; u += 24) {
      stamp(u - 2, 16, 1, u + 2, 58, 3, P.birchBarkLight);
      stamp(u - 2, 30, 3, u + 2, 31, 3, P.birchKnot);
      stamp(u - 2, 46, 3, u + 2, 47, 3, P.birchKnot);
    }
  }

  // Relay shelter yard doorway (x = 70..97, y = 7..44) & dispatch-clerk shuttered windows (`glassPanes`)
  g.clearBox(70, YARD_Y + 1, sz1 - 6, 97, YARD_Y + 38, sz1 + 4);
  archRing(fSheltFront, {
    center: 84,
    spring: 34,
    radius: 13,
    thickness: 3,
    depth: 4,
    stone: P.timberWarmFlat,
    joint: P.timberDarkFlat,
    key: P.crimsonTrim,
  });
  addDispatchWindow(g, fSheltFront, 'front', sz1, 44, 24, 8, 20, P, glassSpecs);
  addDispatchWindow(g, fSheltFront, 'front', sz1, 126, 24, 8, 20, P, glassSpecs);
  addDispatchWindow(g, fRear, 'rear', sz0, 48, 24, 8, 20, P, glassSpecs);
  addDispatchWindow(g, fRear, 'rear', sz0, 96, 24, 8, 20, P, glassSpecs);
  addDispatchWindow(g, fRear, 'rear', sz0, 134, 24, 7, 20, P, glassSpecs);
  addDispatchWindow(g, fLeft, 'left', sx0, 48, 24, 8, 20, P, glassSpecs);

  // Curved Wool-Felt Steppe Vault Roof over the Relay Shelter (y = 66..112)
  const rOver = 6;
  const rx0 = sx0 - rOver;
  const rx1 = sx1 + rOver;
  const rz0 = sz0 - rOver;
  const rz1 = sz1 + rOver;
  const rcx = (sx0 + sx1) * 0.5;
  const rcz = (sz0 + sz1) * 0.5;
  const rHalfX = (sx1 - sx0) * 0.5 + rOver;
  const rHalfZ = (sz1 - sz0) * 0.5 + rOver;
  const vaultRise = 44; // curved dome peaks at y = 66 + 44 = 110

  for (let z = rz0; z <= rz1; z += 1) {
    for (let x = rx0; x <= rx1; x += 1) {
      const u = Math.abs(x - rcx) / rHalfX;
      const v = Math.abs(z - rcz) / rHalfZ;
      // Elliptical / ger-curved steppe felt vault profile
      const r2 = Math.min(1, u * u * 0.65 + v * v * 0.85);
      const t = Math.max(u, v);
      if (t > 1.02) continue;
      const curve = Math.cos(Math.sqrt(r2) * Math.PI * 0.5);
      const h = SHELTER_PLATE_Y + Math.round(vaultRise * Math.max(0, curve));
      // Decorative crimson felt border near eaves + radial birch ribs
      const isBorder = t > 0.86;
      const isRib = Math.floor(x / 12) % 2 === 0 && !isBorder;
      const col = isBorder ? P.feltBand : isRib ? P.feltCream : P.feltOchre;
      clampBox(g, x, Math.max(SHELTER_PLATE_Y, h - 2), z, x, h + (isRib ? 1 : 0), z, col);
    }
  }
  // Raised birch crown cupola ring (tonoo) & tall steppe relay banner mast reaching y = 135
  clampBox(g, rcx - 10, 108, rcz - 8, rcx + 10, 113, rcz + 8, P.timberDarkFlat);
  clampBox(g, rcx - 8, 114, rcz - 6, rcx + 8, 116, rcz + 6, P.feltBand);
  clampBox(g, rcx - 1, 116, rcz - 1, rcx + 1, MAST_TOP_Y - 2, rcz + 1, P.birchBarkLight);
  clampBox(g, rcx - 2, MAST_TOP_Y - 2, rcz - 2, rcx + 2, MAST_TOP_Y, rcz + 2, P.bronzeBright, 'forged_metal');

  // Relay shelter interior: dispatch desk, wool carpet & tack shelves
  clampBox(g, 32, YARD_Y + 1, 56, 58, YARD_Y + 11, 66, P.timberWarmFlat);
  clampBox(g, 74, YARD_Y + 1, 34, 112, YARD_Y + 1, 58, P.crimsonTrim);
  clampBox(g, 78, YARD_Y + 1, 38, 108, YARD_Y + 1, 54, P.ochreAccent);

  // =========================================================================
  // 4. EAST FODDER-BALE HORSE STALLS, SADDLE RACKS & DRY-STONE WATERING TROUGH
  // =========================================================================
  // East lean-to horse-stall shed along Right perimeter (x = 166..210, z = 14..152, y = 6..62)
  // Solid outer birch-and-stone rear & east walls for strong right/rear facade relief
  clampBox(g, 206, YARD_Y + 1, c, b, 58, 152, P.feltTan);
  clampBox(g, 156, YARD_Y + 1, c, b, 58, c + 4, P.feltTan);
  // Outer pilasters, horizontal rails & shuttered ventilation slots on East & North-East shed walls
  for (let z = 24; z <= 144; z += 24) {
    steppedPier(fRight, { center: z, base: YARD_Y, spring: 56, half: 3, stone: P.birchBarkLight, trim: P.timberDarkFlat });
  }
  for (const hy of [14, 28, 42, 54]) {
    fRight(c, hy, 1, 152, hy + 1, 3, P.timberDarkFlat);
    fRear(156, hy, 1, b, hy + 1, 3, P.timberDarkFlat);
  }
  for (const vz of [36, 60, 84, 108, 132]) {
    fRight(vz - 5, 34, -2, vz + 5, 44, 2, P.timberDarkFlat);
    g.clearBox(b - 5, 36, vz - 4, b + 2, 42, vz + 4);
    fRight(vz, 35, 0, vz, 43, 1, P.birchBarkLight);
  }
  steppedPier(fRear, { center: 184, base: YARD_Y, spring: 56, half: 3, stone: P.birchBarkLight, trim: P.timberDarkFlat });

  // Open courtyard-facing birch stall posts, partitions & sloped wool-felt lean-to roof (x = 166..212)
  for (const sz of [24, 56, 88, 120, 150]) {
    clampBox(g, 166, YARD_Y + 1, sz - 2, 169, 48, sz + 2, P.birchBarkLight);
    if (sz > 24 && sz < 150) {
      clampBox(g, 168, YARD_Y + 1, sz - 1, 205, 22, sz + 1, P.timberWarmFlat);
    }
  }
  clampBox(g, 165, 47, 20, 170, 50, 152, P.timberDarkFlat);
  // Sloped felt lean-to roof over East horse stalls (rises from y = 49 at x = 164 to y = 63 at x = 212)
  for (let x = 164; x <= 212; x += 1) {
    const h = 49 + Math.round(((x - 164) / 48) * 14);
    const col = x < 170 ? P.feltBand : (x % 8 < 4 ? P.feltCream : P.feltOchre);
    clampBox(g, x, h - 1, 12, x, h + 1, 154, col);
  }

  // Golden hay-bale stacks & carved birch saddle racks inside the East stalls
  for (const hz of [36, 68, 100]) {
    clampBox(g, 186, YARD_Y + 1, hz - 6, 202, YARD_Y + 12, hz + 6, P.hayGold);
    clampBox(g, 188, YARD_Y + 13, hz - 4, 200, YARD_Y + 20, hz + 4, P.hayWarm);
  }
  // Carved birch saddle racks with leather saddles in the southernmost stall (z = 126..144)
  for (const rz of [130, 140]) {
    clampBox(g, 180, YARD_Y + 1, rz - 2, 196, YARD_Y + 12, rz + 2, P.timberDarkFlat);
    g.clearBox(183, YARD_Y + 1, rz - 2, 193, YARD_Y + 9, rz + 2);
    clampBox(g, 184, YARD_Y + 13, rz - 3, 192, YARD_Y + 16, rz + 3, P.leatherSaddle);
  }

  // DRY-STONE Recessed Horse Watering Trough Cavity in Southwest corral yard (x = 34..76, z = 116..134)
  // NEVER bake flat painted water planes! Leave cavity x = 38..72, y = 9..16, z = 120..130 100% empty!
  clampBox(g, 34, YARD_Y + 1, 116, 76, 17, 134, P.steppeStone);
  clampBox(g, 33, 16, 115, 77, 17, 135, P.limestoneTrim);
  g.clearBox(38, 9, 120, 72, 19, 130);
  // Birch hitching rail alongside the watering trough
  for (const hx of [36, 55, 74]) {
    clampBox(g, hx - 1, YARD_Y + 1, 146, hx + 1, 22, 148, P.birchBarkLight);
  }
  clampBox(g, 35, 19, 146, 75, 21, 148, P.timberWarmFlat);

  // =========================================================================
  // 5. PATTERNED FELT AWNINGS & HORSE-TAIL BANNERS (`clothParts`)
  // =========================================================================
  clothSpecs.push(
    // Patterned steppe felt shade awnings over relay shelter porch & east horse stalls
    {
      pos: [52, 54, sz1 + 4.5],
      size: [2.4, 0.92],
      rotation: [0.36, 0, 0],
      tint: P.crimsonTrim,
      pin: 'top',
      amplitude: 0.045,
    },
    {
      pos: [122, 54, sz1 + 4.5],
      size: [2.4, 0.92],
      rotation: [0.36, 0, 0],
      tint: P.ochreAccent,
      pin: 'top',
      amplitude: 0.045,
    },
    {
      pos: [162, 47, 72],
      size: [2.2, 0.85],
      rotation: [0, -Math.PI * 0.5, 0.34],
      tint: P.shutterIndigo,
      pin: 'top',
      amplitude: 0.045,
    },
    // Horse-tail relay banners fluttering from central roof mast & south gate watch-posts
    {
      pos: [rcx + 8.5, 130, rcz],
      size: [1.05, 0.44],
      tint: P.crimsonTrim,
      pin: 'left',
      amplitude: 0.07,
    },
    {
      pos: [89, 78, d + 4.2],
      size: [0.48, 1.15],
      tint: P.ochreAccent,
      pin: 'top',
      amplitude: 0.055,
    },
    {
      pos: [134, 78, d + 4.2],
      size: [0.48, 1.15],
      tint: P.crimsonTrim,
      pin: 'top',
      amplitude: 0.055,
    }
  );

  // Re-assert clear dry-stone watering trough cavity & south gate opening
  g.clearBox(38, 9, 120, 72, 19, 130);
  g.clearBox(94, YARD_Y + 1, d - 6, 129, 52, d + 6);

  // =========================================================================
  // 6. LOCAL WORLD-SPACE MAPPING FOR `glassPanes` & `clothParts`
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
        phase: r3(idx * 0.73),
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
const _ROOMKIT_STATUS = "shell";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[13.5,8.5,11.5],"options":["primary_plan"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"primary_plan","kind":"plan","use":"landmark","rooms":[{"roomId":"main_zone","floorId":0,"kind":"shell","x":0,"z":0,"hx":5.4,"hz":4.6,"floorY":0,"ceiling":7.225}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"main_zone"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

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
export const interactionSockets = Object.freeze([{"id":"sock_main_threshold_door","kind":"door","approachLocal":{"position":{"x":0,"y":0,"z":6.5},"yaw":0},"contactLocal":{"position":{"x":0,"y":0,"z":5.6},"yaw":0},"exitLocal":{"position":{"x":0,"y":0,"z":6.5},"yaw":3.1416}},{"id":"sock_site_inscription_clue","kind":"clue","approachLocal":{"position":{"x":-1.215,"y":0.9,"z":0.01},"yaw":3.1416},"contactLocal":{"position":{"x":-1.215,"y":0.9,"z":-0.69},"yaw":3.1416},"exitLocal":{"position":{"x":-1.215,"y":0.9,"z":0.01},"yaw":6.2832}},{"id":"sock_supply_storage_chest","kind":"storage","approachLocal":{"position":{"x":1.4175,"y":0,"z":-0.335},"yaw":3.1416},"contactLocal":{"position":{"x":1.4175,"y":0,"z":-1.035},"yaw":3.1416},"exitLocal":{"position":{"x":1.4175,"y":0,"z":-0.335},"yaw":6.2832}},{"id":"sock_hearth_lantern_light","kind":"light","approachLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":0},"contactLocal":{"position":{"x":0,"y":1.4,"z":0},"yaw":0},"exitLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":3.1416}},{"id":"sock_basin_water_draw","kind":"water","approachLocal":{"position":{"x":0,"y":0.6,"z":5.4},"yaw":3.1416},"contactLocal":{"position":{"x":0,"y":0.6,"z":4.55},"yaw":3.1416},"exitLocal":{"position":{"x":0,"y":0.6,"z":5.4},"yaw":6.2832}}]);
export const furnishingMeta = Object.freeze({ interactionSockets });
export const atomicSpec = Object.freeze({"version":1,"ports":[{"id":"main_threshold_door","kind":"door","socket":"sock_main_threshold_door","at":[0,0,5.6]},{"id":"site_inscription_clue","kind":"clue","socket":"sock_site_inscription_clue","at":[-1.215,0.9,-0.69]},{"id":"supply_storage_chest","kind":"storage","socket":"sock_supply_storage_chest","at":[1.4175,0,-1.035],"accepts":["goods","supplies"],"slots":12},{"id":"hearth_lantern_light","kind":"light","socket":"sock_hearth_lantern_light","at":[0,1.4,0]},{"id":"basin_water_draw","kind":"water","socket":"sock_basin_water_draw","at":[0,0.6,4.55]}]});
export const kineticParts = Object.freeze([]);
export const fluidContainers = Object.freeze([{"id":"c1_rural_steppe_birch_felt_relay_corral_basin","closedShell":true,"initialMass":0,"capacityL":240,"spillRimY":0.75,"allowedKinds":["water"],"ports":[{"id":"c1_rural_steppe_birch_felt_relay_corral_basin_open_top","kind":"open_top","localPos":{"x":0,"y":0.75,"z":0},"normal":{"x":0,"y":1,"z":0},"radiusM":0.65}]}]);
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
