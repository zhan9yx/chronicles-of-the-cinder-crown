/**
 * @file src/content/packs/settlement_layouts/roads_bridges_and_waystations/la19_twinpier_covered_bridge.js
 * Skill 15 Mastercraft standalone building module for LA19 Roads, Bridges, and Waystations:
 * `c10_rdw_twinpier_covered_bridge` (双墩木廊桥 / Twin-Pier Covered Timber Bridge).
 *
 * Timber Howe-truss covered bridge spanning a dry-stone stream channel on twin cutwater piers:
 * - Twin dressed-bluestone masonry piers grounded at y = 0 with triangular upstream/downstream
 *   cutwater prows, stepped plinth footings, chamfered ashlar courses, projecting coping caps,
 *   and heavy diagonal timber knee-braces supporting the bridge deck soffit (zero floating geometry).
 * - Recessed dry-stone cobbled stream channel running beneath the twin piers and flanked by
 *   stepped masonry bank abutments, recorded in `spec.waterBasin` and `interiorMeta.waterCavities`
 *   (strictly hollow dry-stone bed; zero flat painted water planes).
 * - Full-length walkable timber plank interior deck with wheel-guard curbs, exposed Howe-truss
 *   timber compression X-braces, wrought-iron vertical tension rods, shuttered side viewing
 *   galleries with recessed warm glazing (`glassPanes`) and built-in traveler benches.
 * - Carved west and east portal gables with timber arch rings, hanging forged-iron lanterns,
 *   guild banners (`clothParts`), steep pitched cedar-shingle roof with deep eaves corbels,
 *   and a central louvered ridge cupola lantern.
 */

import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c10_rdw_twinpier_covered_bridge';

const VOXEL_SIZE = 1 / 16; // 0.0625m
const DIM_X = 240; // 15.0m
const DIM_Y = 148; // 9.25m
const DIM_Z = 124; // 7.75m

export const facadePlan = Object.freeze({
  a: 22,
  b: 217,
  c: 26,
  d: 98,
  grade: 6,
  plate: 98,
});

const DECK_Y = 46; // 2.875m above stream bed y = 0
const PLATE_Y = facadePlan.plate; // 98 -> 6.125m

const r3 = (n) => Number(n.toFixed(3));
const r4 = (n) => Number(n.toFixed(4));

const STREAM_CHANNEL_BASIN = Object.freeze({
  id: 'twinpier_dry_stone_stream_channel',
  kind: 'dry_stone_stream_channel',
  bedYMeters: r4(3 * VOXEL_SIZE),
  rimYMeters: r4(16 * VOXEL_SIZE),
  surfaceYMeters: r4(12 * VOXEL_SIZE),
  boundsVoxels: Object.freeze({ x0: 36, x1: 203, y0: 3, y1: 15, z0: 6, z1: 117 }),
  rimBoundsVoxels: Object.freeze({ x0: 28, x1: 211, y0: 0, y1: 18, z0: 4, z1: 119 }),
  flowAxis: 'z',
  pierDividersX: Object.freeze([
    Object.freeze({ x0: 76, x1: 99 }),
    Object.freeze({ x0: 140, x1: 163 }),
  ]),
});

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  storyHeightsMeters: Object.freeze([
    r3((PLATE_Y - DECK_Y) * VOXEL_SIZE),
  ]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'covered_bridge_plank_deck',
      name: '木廊桥通行主桥面',
      floor: 1,
      floorYMeters: r3(DECK_Y * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 24, x1: 215, y0: 47, y1: 95, z0: 32, z1: 92 }),
      walkable: true,
    }),
    Object.freeze({
      id: 'south_viewing_gallery_alcove',
      name: '南侧观水百叶长廊',
      floor: 1,
      floorYMeters: r3(DECK_Y * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 76, x1: 163, y0: 47, y1: 90, z0: 93, z1: 102 }),
      walkable: true,
    }),
    Object.freeze({
      id: 'north_viewing_gallery_alcove',
      name: '北侧观水百叶长廊',
      floor: 1,
      floorYMeters: r3(DECK_Y * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 76, x1: 163, y0: 47, y1: 90, z0: 22, z1: 31 }),
      walkable: true,
    }),
  ]),
  stairs: Object.freeze([
    Object.freeze({
      id: 'west_approach_ramp_steps',
      fromFloor: 0,
      toFloor: 1,
      boundsVoxels: Object.freeze({ x0: 4, x1: 24, y0: 0, y1: DECK_Y, z0: 40, z1: 84 }),
      direction: 'east',
    }),
    Object.freeze({
      id: 'east_approach_ramp_steps',
      fromFloor: 0,
      toFloor: 1,
      boundsVoxels: Object.freeze({ x0: 215, x1: 235, y0: 0, y1: DECK_Y, z0: 40, z1: 84 }),
      direction: 'west',
    }),
  ]),
  doors: Object.freeze([
    Object.freeze({
      id: 'west_portal_gable_arch',
      face: 'left',
      floor: 1,
      clearWidthMeters: r3(36 * VOXEL_SIZE),
      clearHeightMeters: r3(40 * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 18, x1: 28, y0: 47, y1: 86, z0: 44, z1: 79 }),
    }),
    Object.freeze({
      id: 'east_portal_gable_arch',
      face: 'right',
      floor: 1,
      clearWidthMeters: r3(36 * VOXEL_SIZE),
      clearHeightMeters: r3(40 * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 211, x1: 221, y0: 47, y1: 86, z0: 44, z1: 79 }),
    }),
  ]),
  waterCavities: Object.freeze([
    STREAM_CHANNEL_BASIN,
    Object.freeze({
      id: 'west_pier_stream_bay',
      kind: 'dry_stone_stream_channel',
      bedYMeters: r4(3 * VOXEL_SIZE),
      rimYMeters: r4(16 * VOXEL_SIZE),
      surfaceYMeters: r4(12 * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 36, x1: 75, y0: 3, y1: 15, z0: 6, z1: 117 }),
    }),
    Object.freeze({
      id: 'center_pier_stream_bay',
      kind: 'dry_stone_stream_channel',
      bedYMeters: r4(3 * VOXEL_SIZE),
      rimYMeters: r4(16 * VOXEL_SIZE),
      surfaceYMeters: r4(12 * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 100, x1: 139, y0: 3, y1: 15, z0: 6, z1: 117 }),
    }),
    Object.freeze({
      id: 'east_pier_stream_bay',
      kind: 'dry_stone_stream_channel',
      bedYMeters: r4(3 * VOXEL_SIZE),
      rimYMeters: r4(16 * VOXEL_SIZE),
      surfaceYMeters: r4(12 * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 164, x1: 203, y0: 3, y1: 15, z0: 6, z1: 117 }),
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '双墩木廊桥',
  nameZh: '双墩木廊桥',
  nameEn: 'Twin-Pier Covered Timber Bridge',
  lore: '两座尖角分水石墩稳立干砌溪道之中，豪氏木桁架撑起通廊桥面与挑檐木瓦顶，两侧百叶观景廊窗与山墙商徽旗帜迎风而立。',
  category: 'building',
  archetype: 'ArchitecturalBuildingBase',
  baseClass: 'ArchitecturalBuildingBase',
  polityId: 'kingdom_greyharbor_south',
  stories: 1,
  footprintW: 14.5,
  footprintD: 7.25,
  wallHeightM: 8.75,
  roofStyle: 'pitched_timber_shingle_gable',
  massingTopology: 'twinpier_covered_bridge',
  signatureFeature: 'twin_cutwater_piers_howe_truss_gallery',
  voxelSize: VOXEL_SIZE,
  voxelSizeMeters: VOXEL_SIZE,
  waterBasin: STREAM_CHANNEL_BASIN,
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

function clampBox(g, x0, y0, z0, x1, y1, z1, color, mat = 'timber') {
  const ax = Math.max(0, Math.min(g.dimX - 1, Math.round(Math.min(x0, x1))));
  const bx = Math.max(0, Math.min(g.dimX - 1, Math.round(Math.max(x0, x1))));
  const ay = Math.max(0, Math.min(g.dimY - 1, Math.round(Math.min(y0, y1))));
  const by = Math.max(0, Math.min(g.dimY - 1, Math.round(Math.max(y0, y1))));
  const az = Math.max(0, Math.min(g.dimZ - 1, Math.round(Math.min(z0, z1))));
  const bz = Math.max(0, Math.min(g.dimZ - 1, Math.round(Math.max(z0, z1))));
  g.box(ax, ay, az, bx, by, bz, color, mat);
}

// Coarse-quantized painter keeps rich architectural tonal variation while enabling greedy meshing
function coarsePaint(kind, base, step = 4) {
  const fn = paint(kind, base);
  return (x, y, z) =>
    fn(Math.floor(x / step) * step, Math.floor(y / step) * step, Math.floor(z / step) * step);
}

function addBridgeLantern(g, cx, topY, cz, bronze, iron, glow) {
  clampBox(g, cx, topY - 2, cz, cx, topY, cz, iron, 'forged_metal');
  clampBox(g, cx - 2, topY - 4, cz - 2, cx + 2, topY - 3, cz + 2, bronze, 'forged_metal');
  clampBox(g, cx - 2, topY - 9, cz - 2, cx + 2, topY - 5, cz + 2, glow, 'emissive_rune');
  for (const dx of [-2, 2]) {
    for (const dz of [-2, 2]) {
      clampBox(g, cx + dx, topY - 9, cz + dz, cx + dx, topY - 5, cz + dz, iron, 'forged_metal');
    }
  }
  clampBox(g, cx - 2, topY - 10, cz - 2, cx + 2, topY - 10, cz + 2, bronze, 'forged_metal');
  clampBox(g, cx, topY - 11, cz, cx, topY - 11, cz, bronze, 'forged_metal');
}

// Build a dressed-masonry bridge pier with pointed triangular upstream/downstream cutwater prows
function buildCutwaterPier(g, cx, zBody0, zBody1, topY, P) {
  const halfW = 10; // main pier width = 21 voxels (1.3125m)
  const prowLen = 16; // pointed cutwater projection north & south

  // Broad stepped foundation footing grounded at y = 0..8
  for (let dz = -prowLen - 3; dz <= prowLen + 3; dz += 1) {
    const zNorth = zBody0 - dz;
    const zSouth = zBody1 + dz;
    if (dz <= 0) continue;
    const t = Math.max(0, 1 - dz / (prowLen + 3));
    const hw = Math.max(1, Math.round((halfW + 3) * t));
    clampBox(g, cx - hw, 0, zNorth, cx + hw, 5, zNorth, P.pierPlinthDark, 'stone');
    clampBox(g, cx - hw, 0, zSouth, cx + hw, 5, zSouth, P.pierPlinthDark, 'stone');
  }
  clampBox(g, cx - halfW - 3, 0, zBody0, cx + halfW + 3, 5, zBody1, P.pierPlinthDark, 'stone');
  clampBox(g, cx - halfW - 2, 6, zBody0 - 1, cx + halfW + 2, 10, zBody1 + 1, P.pierStone, 'ashlar');

  // Main pier shaft (y = 6..topY - 4) with horizontal rusticated ashlar bands
  clampBox(g, cx - halfW, 6, zBody0, cx + halfW, topY - 4, zBody1, P.pierStone, 'ashlar');
  for (let y = 12; y <= topY - 8; y += 7) {
    clampBox(g, cx - halfW - 1, y, zBody0 - 1, cx + halfW + 1, y + 1, zBody1 + 1, P.stoneQuoin, 'ashlar');
  }

  // Pointed triangular cutwater prows on both north (-Z) and south (+Z) sides (y = 6..topY - 6)
  for (let step = 1; step <= prowLen; step += 1) {
    const hw = Math.max(1, Math.round(halfW * (1 - step / (prowLen + 1))));
    const hMax = topY - 6 - Math.floor(step * 0.45);
    clampBox(g, cx - hw, 6, zBody0 - step, cx + hw, hMax, zBody0 - step, P.pierStone, 'ashlar');
    clampBox(g, cx - hw, 6, zBody1 + step, cx + hw, hMax, zBody1 + step, P.pierStone, 'ashlar');
    // Sloped dressed-stone cutwater hood cap along the crest of the prow
    clampBox(g, cx - hw, hMax + 1, zBody0 - step, cx + hw, hMax + 2, zBody0 - step, P.stoneCap, 'ashlar');
    clampBox(g, cx - hw, hMax + 1, zBody1 + step, cx + hw, hMax + 2, zBody1 + step, P.stoneCap, 'ashlar');
    // Horizontal ashlar relief courses on the cutwater flanks
    for (let y = 12; y <= hMax - 3; y += 7) {
      clampBox(g, cx - hw - 1, y, zBody0 - step, cx + hw + 1, y + 1, zBody0 - step, P.stoneQuoin, 'ashlar');
      clampBox(g, cx - hw - 1, y, zBody1 + step, cx + hw + 1, y + 1, zBody1 + step, P.stoneQuoin, 'ashlar');
    }
  }

  // Heavy projecting pier capital / bearing coping stone directly under bridge stringers
  clampBox(g, cx - halfW - 2, topY - 4, zBody0 - 2, cx + halfW + 2, topY - 2, zBody1 + 2, P.stoneQuoin, 'ashlar');
  clampBox(g, cx - halfW - 3, topY - 1, zBody0 - 3, cx + halfW + 3, topY, zBody1 + 3, P.stoneCap, 'ashlar');

  // Heavy diagonal timber knee-braces rising from pier shoulders (y = 26..42) to support the span
  for (const dir of [-1, 1]) {
    for (const bz of [zBody0 + 4, zBody0 + 18, zBody1 - 18, zBody1 - 4]) {
      for (let s = 0; s <= 15; s += 1) {
        const bx = cx + dir * (halfW + 1 + s);
        const by = 26 + s;
        clampBox(g, bx - 1, by, bz - 1, bx + 1, by + 2, bz + 1, P.timberDarkFlat, 'timber');
      }
      // Forged iron tie-strap bolting knee-brace to pier cap
      clampBox(
        g,
        cx + dir * (halfW + 1),
        27,
        bz - 2,
        cx + dir * (halfW + 3),
        29,
        bz + 2,
        P.iron,
        'forged_metal'
      );
    }
  }
}

// Build a shuttered side viewing gallery window bay with recessed warm glazing,
// carved timber mullions, projecting sill + corbels, and angled louvered shutters
function addViewingGalleryBay(g, stamp, face, plane, uCenter, vBase, halfW, height, P, glassSpecs) {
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

  // Recessed warm interior lantern glow through gallery window at d = -3
  stamp(u0 + 1, vBase + 1, -3, u1 - 1, v1 - 1, -3, P.windowGlow, 'emissive_rune');

  // Timber mullions & diamond-bar transom
  for (let u = u0; u <= u1; u += 5) {
    stamp(u, vBase, -2, u, v1, -1, P.timberDarkFlat, 'timber');
  }
  for (let v = vBase; v <= v1; v += 7) {
    stamp(u0, v, -2, u1, v, -1, P.timberDarkFlat, 'timber');
  }

  // Carved timber jamb casings, projecting viewing sill, corbels, and drip hood
  stamp(u0 - 2, vBase, -1, u0, v1, 2, P.timberMidFlat, 'timber');
  stamp(u1, vBase, -1, u1 + 2, v1, 2, P.timberMidFlat, 'timber');
  stamp(u0 - 4, vBase - 2, -1, u1 + 4, vBase - 1, 4, P.timberLightFlat, 'timber');
  stamp(u0 - 3, vBase - 5, 1, u0 - 1, vBase - 3, 3, P.timberDarkFlat, 'timber');
  stamp(u1 + 1, vBase - 5, 1, u1 + 3, vBase - 3, 3, P.timberDarkFlat, 'timber');
  // Sloped timber rain hood above gallery window
  stamp(u0 - 4, v1 + 1, -1, u1 + 4, v1 + 2, 4, P.timberDarkFlat, 'timber');
  stamp(u0 - 3, v1 + 3, 0, u1 + 3, v1 + 3, 3, P.shingleWeather, 'tile');

  // Hinged louvered timber viewing shutters flanking both sides
  const shutterW = 5;
  for (const dir of [-1, 1]) {
    const su0 = dir < 0 ? u0 - 2 - shutterW : u1 + 3;
    const su1 = dir < 0 ? u0 - 3 : u1 + 2 + shutterW;
    stamp(su0, vBase, 1, su1, v1, 1, P.shutterDark, 'timber');
    stamp(su0, vBase, 2, su0, v1, 2, P.shutterGreen, 'timber');
    stamp(su1, vBase, 2, su1, v1, 2, P.shutterGreen, 'timber');
    stamp(su0, vBase, 2, su1, vBase + 1, 2, P.shutterGreen, 'timber');
    stamp(su0, v1 - 1, 2, su1, v1, 2, P.shutterGreen, 'timber');
    for (let lv = vBase + 3; lv <= v1 - 3; lv += 3) {
      stamp(su0 + 1, lv, 2, su1 - 1, lv, 3, P.shutterGreen, 'timber');
    }
    // Wrought-iron strap hinges
    stamp(
      dir < 0 ? su1 - 2 : su0,
      vBase + 3,
      3,
      dir < 0 ? su1 : su0 + 2,
      vBase + 4,
      3,
      P.iron,
      'forged_metal'
    );
    stamp(
      dir < 0 ? su1 - 2 : su0,
      v1 - 4,
      3,
      dir < 0 ? su1 : su0 + 2,
      v1 - 3,
      3,
      P.iron,
      'forged_metal'
    );
  }

  glassSpecs.push({
    face,
    plane,
    u: uCenter,
    v: vBase + height * 0.5,
    d: -1.6,
    size: [r3((halfW * 2 - 1) * VOXEL_SIZE), r3((height - 1) * VOXEL_SIZE)],
    tint: 0xffe4a8,
  });
}

// Stamp an exposed Howe-truss X-brace bay with vertical wrought-iron tension rods
function addHoweTrussBay(stamp, u0, u1, vBot, vTop, P) {
  // Heavy vertical timber compression posts at bay edges
  stamp(u0 - 1, vBot, 1, u0 + 1, vTop, 3, P.timberDarkFlat, 'timber');
  stamp(u1 - 1, vBot, 1, u1 + 1, vTop, 3, P.timberDarkFlat, 'timber');
  // Diagonal X-braces across the bay
  const spanU = u1 - u0;
  const spanV = vTop - vBot;
  const steps = Math.max(spanU, spanV);
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const ua = Math.round(u0 + t * spanU);
    const ub = Math.round(u1 - t * spanU);
    const v = Math.round(vBot + t * spanV);
    stamp(ua - 1, v - 1, 1, ua + 1, v + 1, 2, P.timberMidFlat, 'timber');
    stamp(ub - 1, v - 1, 1, ub + 1, v + 1, 2, P.timberMidFlat, 'timber');
  }
  // Central vertical wrought-iron Howe tension rod + cast-iron turnbuckle & top/bottom nut plates
  const uMid = Math.round((u0 + u1) * 0.5);
  const vMid = Math.round((vBot + vTop) * 0.5);
  stamp(uMid, vBot, 2, uMid, vTop, 3, P.iron, 'forged_metal');
  stamp(uMid - 1, vMid - 2, 2, uMid + 1, vMid + 2, 4, P.bronze, 'forged_metal');
  stamp(uMid - 2, vBot, 2, uMid + 2, vBot + 1, 4, P.iron, 'forged_metal');
  stamp(uMid - 2, vTop - 1, 2, uMid + 2, vTop, 4, P.iron, 'forged_metal');
}

function _buildRoomKitBase(ctx = {}) {
  const g = grid(DIM_X, DIM_Y, DIM_Z, VOXEL_SIZE);
  const { a, b, c, d, plate } = facadePlan;

  const P = {
    riverbedDark: coarsePaint('ashlar', 0x4b4a46, 4),
    riverCobble: coarsePaint('ashlar', 0x67655e, 4),
    riverPebble: coarsePaint('ashlar', 0x807d73, 4),
    mossStone: coarsePaint('ashlar', 0x57694b, 4),
    pierPlinthDark: coarsePaint('ashlar', 0x525456, 4),
    pierStone: coarsePaint('ashlar', 0x737678, 4),
    stoneQuoin: 0x939590,
    stoneCap: 0xa9a89f,
    mortarJoint: 0x5e5f5d,
    timberDark: coarsePaint('timber', 0x4c3523, 4),
    timberDarkFlat: 0x4c3523,
    timberMid: coarsePaint('timber', 0x6f4e32, 4),
    timberMidFlat: 0x6f4e32,
    timberLight: coarsePaint('timber', 0x946b44, 4),
    timberLightFlat: 0x946b44,
    deckPlank: coarsePaint('timber', 0x8a6541, 4),
    sidingBoard: coarsePaint('timber', 0x7b5838, 5),
    sidingTrim: 0x5c4028,
    shinglePrimary: coarsePaint('tile', 0x594233, 4),
    shingleAlt: coarsePaint('tile', 0x6d523f, 4),
    shingleWeather: 0x433227,
    shutterGreen: 0x2f5e4e,
    shutterDark: 0x204237,
    bannerCrimson: 0x982f2b,
    bannerGold: 0xd9a848,
    bannerNavy: 0x244763,
    windowGlow: 0xffd880,
    lanternGlow: 0xffe49c,
    iron: 0x353b42,
    bronze: 0xc29342,
    copperRidge: 0x4b7d6b,
    foliageA: 0x3d6e3a,
    foliageB: 0x5c8f4c,
  };

  const glassSpecs = [];
  const clothSpecs = [];

  // =========================================================================
  // 1. DRY-STONE STREAM CHANNEL & EMBANKMENT ABUTMENTS (y = 0..45)
  //    Strictly hollow riverbed recorded in waterBasin/waterCavities (NO baked water!)
  // =========================================================================
  // Continuous dry-stone cobbled riverbed floor grounded at y = 0..2 across the stream channel
  clampBox(g, 32, 0, 4, 207, 2, 119, P.riverbedDark, 'stone');
  // Textured dry-stone cobble bars and mossy bank boulders along the dry riverbed (y = 2..4)
  for (let x = 38; x <= 198; x += 12) {
    for (let z = 10; z <= 112; z += 14) {
      const alt = ((Math.floor(x / 12) + Math.floor(z / 14)) % 3);
      const col = alt === 0 ? P.riverCobble : alt === 1 ? P.riverPebble : P.mossStone;
      clampBox(g, x, 2, z, x + 5, 3 + (alt === 2 ? 1 : 0), z + 5, col, 'stone');
    }
  }
  // Dry-stone embankment curbs lining north and south mouths of the channel (z = 4..6, 117..119)
  clampBox(g, 34, 0, 4, 205, 4, 6, P.pierPlinthDark, 'stone');
  clampBox(g, 34, 0, 117, 205, 4, 119, P.pierPlinthDark, 'stone');

  // West & East Bank Masonry Abutments (grounded at y = 0..45) with stepped wing-walls
  // West abutment (x = 18..35, z = 18..106) and East abutment (x = 204..221, z = 18..106)
  for (const [ax0, ax1] of [
    [18, 35],
    [204, 221],
  ]) {
    clampBox(g, ax0 - 2, 0, 16, ax1 + 2, 8, 108, P.pierPlinthDark, 'stone');
    clampBox(g, ax0, 8, 20, ax1, 41, 104, P.pierStone, 'ashlar');
    clampBox(g, ax0 - 1, 42, 19, ax1 + 1, 44, 105, P.stoneCap, 'ashlar');
    // Rusticated stone bands on abutments
    for (let y = 12; y <= 38; y += 7) {
      clampBox(g, ax0 - 1, y, 19, ax1 + 1, y + 1, 105, P.stoneQuoin, 'ashlar');
    }
    // Flared dry-stone retaining wing-walls on north (z = 8..20) and south (z = 104..116)
    for (let s = 0; s <= 12; s += 1) {
      const h = Math.max(8, 38 - s * 2);
      clampBox(g, ax0 + 1, 0, 19 - s, ax1 - 1, h, 19 - s, P.pierStone, 'ashlar');
      clampBox(g, ax0 + 1, h + 1, 19 - s, ax1 - 1, h + 2, 19 - s, P.stoneCap, 'ashlar');
      clampBox(g, ax0 + 1, 0, 105 + s, ax1 - 1, h, 105 + s, P.pierStone, 'ashlar');
      clampBox(g, ax0 + 1, h + 1, 105 + s, ax1 - 1, h + 2, 105 + s, P.stoneCap, 'ashlar');
    }
  }

  // West & East Stepped Stone Carriage Approach Ramps (x = 4..21 and x = 218..235)
  // 6 broad cut-stone bridge flights (3 voxels deep per tread) with projecting stone nosings
  const rampFlights = 6;
  for (let s = 0; s < rampFlights; s += 1) {
    const stepH = Math.min(DECK_Y, Math.round(((s + 1) / rampFlights) * DECK_Y));
    const wx0 = 4 + s * 3;
    const wx1 = wx0 + 2;
    const ex1 = 235 - s * 3;
    const ex0 = ex1 - 2;
    // Roadway stepped stone flight (z = 40..84) + projecting stone tread cap
    clampBox(g, wx0, 0, 40, wx1, stepH - 1, 84, s % 2 === 0 ? P.pierStone : P.riverCobble, 'stone');
    clampBox(g, Math.max(4, wx0 - 1), stepH, 40, wx1, stepH, 84, P.stoneCap, 'ashlar');
    clampBox(g, ex0, 0, 40, ex1, stepH - 1, 84, s % 2 === 0 ? P.pierStone : P.riverCobble, 'stone');
    clampBox(g, ex0, stepH, 40, Math.min(235, ex1 + 1), stepH, 84, P.stoneCap, 'ashlar');
    // Flanking stepped stone parapet cheek walls (z = 34..39 and z = 85..90)
    const paraH = Math.min(DECK_Y + 14, stepH + 14);
    clampBox(g, wx0, 0, 34, wx1, paraH, 39, P.pierStone, 'ashlar');
    clampBox(g, wx0, paraH + 1, 33, wx1, paraH + 2, 40, P.stoneCap, 'ashlar');
    clampBox(g, wx0, 0, 85, wx1, paraH, 90, P.pierStone, 'ashlar');
    clampBox(g, wx0, paraH + 1, 84, wx1, paraH + 2, 91, P.stoneCap, 'ashlar');

    clampBox(g, ex0, 0, 34, ex1, paraH, 39, P.pierStone, 'ashlar');
    clampBox(g, ex0, paraH + 1, 33, ex1, paraH + 2, 40, P.stoneCap, 'ashlar');
    clampBox(g, ex0, 0, 85, ex1, paraH, 90, P.pierStone, 'ashlar');
    clampBox(g, ex0, paraH + 1, 84, ex1, paraH + 2, 91, P.stoneCap, 'ashlar');
  }
  // Carved approach entrance bollards with bronze finials at x = 5 and x = 234
  for (const bx of [5, 234]) {
    for (const bz of [36, 88]) {
      clampBox(g, bx - 1, 0, bz - 3, bx + 1, 20, bz + 3, P.stoneQuoin, 'ashlar');
      clampBox(g, bx - 1, 21, bz - 2, bx + 1, 22, bz + 2, P.stoneCap, 'ashlar');
      clampBox(g, bx, 23, bz - 1, bx, 25, bz + 1, P.bronze, 'forged_metal');
    }
  }

  // Abutment diagonal timber knee-braces supporting the outer bridge spans
  for (const [ax, dir] of [
    [35, 1],
    [204, -1],
  ]) {
    for (const bz of [30, 48, 76, 94]) {
      for (let s = 0; s <= 15; s += 1) {
        clampBox(g, ax + dir * (1 + s) - 1, 26 + s, bz - 1, ax + dir * (1 + s) + 1, 28 + s, bz + 1, P.timberDarkFlat, 'timber');
      }
    }
  }

  // =========================================================================
  // 2. TWIN CUTWATER MASONRY PIERS (x = 88 and x = 152, y = 0..42)
  // =========================================================================
  buildCutwaterPier(g, 88, c, d, 42, P);
  buildCutwaterPier(g, 152, c, d, 42, P);

  // =========================================================================
  // 3. HEAVY TIMBER DECK SUPERSTRUCTURE, WALKABLE PLANK DECK, & SIDE SHELL
  // =========================================================================
  // Longitudinal main stringer girders spanning full bridge length (y = 41..44)
  for (const gz of [28, 42, 62, 82, 96]) {
    clampBox(g, a - 2, 41, gz - 2, b + 2, 44, gz + 2, P.timberDarkFlat, 'timber');
  }
  // Transverse floor joist beams every 10 voxels overhanging slightly under eaves
  for (let x = a; x <= b; x += 10) {
    clampBox(g, x - 1, 43, c - 3, x + 1, 45, d + 3, P.timberMidFlat, 'timber');
  }
  // Walkable timber plank bridge deck (y = 45..46)
  for (let x = a; x <= b; x += 4) {
    clampBox(g, x, 45, c, Math.min(b, x + 3), DECK_Y, d, (Math.floor(x / 4) % 2 === 0) ? P.deckPlank : P.timberLight, 'timber');
  }
  // Interior timber wheel-guard curbs along north and south edges of the carriageway
  clampBox(g, a + 2, DECK_Y + 1, c + 6, b - 2, DECK_Y + 4, c + 9, P.timberDarkFlat, 'timber');
  clampBox(g, a + 2, DECK_Y + 1, d - 9, b - 2, DECK_Y + 4, d - 6, P.timberDarkFlat, 'timber');

  // Covered bridge enclosure walls (y = 47..98, thickness = 4 voxels at z = c..c+3 and z = d-3..d)
  clampBox(g, a, DECK_Y + 1, c, b, PLATE_Y, c + 3, P.sidingBoard, 'timber');
  clampBox(g, a, DECK_Y + 1, d - 3, b, PLATE_Y, d, P.sidingBoard, 'timber');
  // West & East portal end walls (x = a..a+3 and x = b-3..b, y = 47..98)
  clampBox(g, a, DECK_Y + 1, c, a + 3, PLATE_Y, d, P.sidingBoard, 'timber');
  clampBox(g, b - 3, DECK_Y + 1, c, b, PLATE_Y, d, P.sidingBoard, 'timber');

  // Interior overhead Howe-truss tie beams & diagonal knee-braces (clear headroom y = 47..90)
  for (let x = a + 16; x <= b - 16; x += 24) {
    clampBox(g, x - 1, 91, c + 4, x + 1, 95, d - 4, P.timberDarkFlat, 'timber');
    // Corner interior knee-braces from wall posts to ceiling tie beam
    for (let s = 0; s <= 10; s += 1) {
      clampBox(g, x - 1, 80 + s, c + 4 + s, x + 1, 82 + s, c + 5 + s, P.timberMidFlat, 'timber');
      clampBox(g, x - 1, 80 + s, d - 5 - s, x + 1, 82 + s, d - 4 - s, P.timberMidFlat, 'timber');
    }
  }

  // Interior built-in traveler benches inside the middle viewing gallery bays
  for (const bx of [98, 120, 142]) {
    clampBox(g, bx - 7, DECK_Y + 1, d - 6, bx + 7, DECK_Y + 6, d - 3, P.timberLightFlat, 'timber');
    clampBox(g, bx - 7, DECK_Y + 1, c + 3, bx + 7, DECK_Y + 6, c + 6, P.timberLightFlat, 'timber');
  }

  // =========================================================================
  // 4. FOUR-SIDE ARCHITECTURAL RELIEF: HOWE TRUSS, VIEWING GALLERIES & PORTALS
  // =========================================================================
  const _fFrontRaw = wallFrame(g, 'front', d);
  const fFront = (u0, v0, d0, u1, v1, d1, color, key = 'timber') => _fFrontRaw(u0, v0, d0, u1, v1, d1, color, key);
  const _fRearRaw = wallFrame(g, 'rear', c);
  const fRear = (u0, v0, d0, u1, v1, d1, color, key = 'timber') => _fRearRaw(u0, v0, d0, u1, v1, d1, color, key);
  const _fLeftRaw = wallFrame(g, 'left', a);
  const fLeft = (u0, v0, d0, u1, v1, d1, color, key = 'timber') => _fLeftRaw(u0, v0, d0, u1, v1, d1, color, key);
  const _fRightRaw = wallFrame(g, 'right', b);
  const fRight = (u0, v0, d0, u1, v1, d1, color, key = 'timber') => _fRightRaw(u0, v0, d0, u1, v1, d1, color, key);

  // Horizontal timber chords, fascia drip rails, and deep eaves corbels on Front & Rear
  for (const [stamp, face, plane] of [
    [fFront, 'front', d],
    [fRear, 'rear', c],
  ]) {
    // Lower deck-edge stringer skirt & sill rail (y = 44..50)
    stamp(a, 44, 1, b, 46, 3, P.timberDarkFlat, 'timber');
    stamp(a, 47, 1, b, 49, 2, P.timberLightFlat, 'timber');
    // Mid-wall wainscot chair-rail (y = 60..62)
    stamp(a, 60, 1, b, 62, 3, P.timberDarkFlat, 'timber');
    // Upper Howe-truss top chord & deep eaves corbel frieze (y = 92..98)
    stamp(a, 92, 1, b, 94, 3, P.timberDarkFlat, 'timber');
    stamp(a, 95, 1, b, 98, 4, P.timberMidFlat, 'timber');
    // Deep stepped eaves corbel brackets every 8 voxels along full bridge length
    for (let u = a + 4; u <= b - 4; u += 8) {
      stamp(u - 1, 88, 1, u + 1, 91, 3, P.timberDarkFlat, 'timber');
      stamp(u - 1, 92, 3, u + 1, 94, 5, P.timberLightFlat, 'timber');
      stamp(u - 1, 95, 4, u + 1, 97, 7, P.timberDarkFlat, 'timber');
    }

    // 7-Bay Howe-truss rhythm across x = 26..213:
    // Outer & pier-aligned bays get bold Howe X-trusses with iron tension rods;
    // Alternating bays get shuttered viewing gallery windows!
    const trussBays = [
      [26, 48],
      [76, 98],
      [140, 162],
      [190, 213],
    ];
    for (const [u0, u1] of trussBays) {
      addHoweTrussBay(stamp, u0, u1, 50, 91, P);
    }

    // Shuttered side viewing gallery bays at x = 62, 119, 176 (upper) + lower relief dado
    for (const wx of [62, 119, 176]) {
      addViewingGalleryBay(g, stamp, face, plane, wx, 64, 8, 22, P, glassSpecs);
      // Lower vertical board-and-batten timber dado ribs below each viewing bay (y = 50..59)
      for (let u = wx - 11; u <= wx + 11; u += 4) {
        stamp(u, 50, 1, u + 1, 59, 2, P.sidingTrim, 'timber');
      }
    }

    // Heavy stepped corner timber-and-stone end pilasters at x = a+2 and x = b-2
    steppedPier(stamp, { center: a + 2, base: 46, spring: 92, half: 3, stone: P.timberDarkFlat, trim: P.bronze });
    steppedPier(stamp, { center: b - 2, base: 46, spring: 92, half: 3, stone: P.timberDarkFlat, trim: P.bronze });
  }

  // --- LEFT (WEST) & RIGHT (EAST) CARVED PORTAL GABLES ---
  for (const [stamp, face, plane, xClear0, xClear1] of [
    [fLeft, 'left', a, a - 4, a + 6],
    [fRight, 'right', b, b - 6, b + 4],
  ]) {
    // Clear grand arched carriage portal (z = 44..79 -> 36 voxels = 2.25m wide, y = 47..86 -> 40 voxels = 2.50m tall)
    g.clearBox(xClear0, DECK_Y + 1, 44, xClear1, 86, 79);

    // Flanking stepped portal pilasters
    steppedPier(stamp, { center: 30, base: DECK_Y, spring: 92, half: 3, stone: P.timberDarkFlat, trim: P.stoneQuoin });
    steppedPier(stamp, { center: 41, base: DECK_Y, spring: 86, half: 2, stone: P.timberMidFlat, trim: P.bronze });
    steppedPier(stamp, { center: 83, base: DECK_Y, spring: 86, half: 2, stone: P.timberMidFlat, trim: P.bronze });
    steppedPier(stamp, { center: 94, base: DECK_Y, spring: 92, half: 3, stone: P.timberDarkFlat, trim: P.stoneQuoin });

    // Carved portal arch ring over the carriageway entrance
    archRing(stamp, {
      center: 62,
      spring: 68,
      radius: 19,
      thickness: 4,
      depth: 5,
      stone: P.timberMidFlat,
      joint: P.timberDarkFlat,
      key: P.bronze,
    });

    // Horizontal timber tie-beam & carved guild signboard fascia above portal (y = 89..98)
    stamp(c, 89, 1, d, 92, 4, P.timberDarkFlat, 'timber');
    stamp(c + 12, 90, 4, d - 12, 94, 5, P.timberLightFlat, 'timber');
    stamp(54, 91, 5, 70, 95, 6, P.bronze, 'forged_metal');
    stamp(c, 95, 1, d, 98, 4, P.timberMidFlat, 'timber');

    // Narrow flanking portal watch-slits with recessed warm glow and iron grilles (z = 35 and z = 89)
    for (const wz of [35, 89]) {
      stamp(wz - 2, 58, -1, wz + 2, 76, 1, P.timberDarkFlat, 'timber');
      stamp(wz - 1, 60, 0, wz + 1, 74, 0, P.windowGlow, 'emissive_rune');
      stamp(wz, 60, 1, wz, 74, 2, P.iron, 'forged_metal');
      stamp(wz - 2, 56, 1, wz + 2, 57, 3, P.timberLightFlat, 'timber');
      stamp(wz - 2, 77, 1, wz + 2, 78, 3, P.timberLightFlat, 'timber');
      glassSpecs.push({
        face,
        plane,
        u: wz,
        v: 67,
        d: 0.4,
        size: [r3(3 * VOXEL_SIZE), r3(14 * VOXEL_SIZE)],
        tint: 0xffe4a8,
      });
    }

    // Wrought-iron banner arms projecting outward from portal flank posts (z = 30 and z = 94, y = 84)
    for (const bz of [30, 94]) {
      stamp(bz - 1, 84, 2, bz + 1, 85, 8, P.iron, 'forged_metal');
      stamp(bz, 83, 7, bz, 86, 8, P.bronze, 'forged_metal');
    }

    // Lower abutment masonry blind-relief arches & quoin ribs visible below deck (y = 10..42)
    stamp(c, 42, 1, d, 45, 4, P.stoneCap, 'ashlar');
    for (const pz of [30, 94]) {
      steppedPier(stamp, { center: pz, base: 8, spring: 42, half: 3, stone: P.stoneQuoin, trim: P.stoneCap });
    }
  }

  // Hanging forged-iron lanterns inside & outside both West and East portals
  addBridgeLantern(g, a - 4, 86, 44, P.bronze, P.iron, P.lanternGlow);
  addBridgeLantern(g, a - 4, 86, 79, P.bronze, P.iron, P.lanternGlow);
  addBridgeLantern(g, b + 4, 86, 44, P.bronze, P.iron, P.lanternGlow);
  addBridgeLantern(g, b + 4, 86, 79, P.bronze, P.iron, P.lanternGlow);
  // Interior ridge-hung bridge corridor lanterns
  for (const lx of [62, 119, 176]) {
    addBridgeLantern(g, lx, 91, 62, P.bronze, P.iron, P.lanternGlow);
  }

  // =========================================================================
  // 5. PITCHED TIMBER SHINGLE GABLE ROOF, CARVED GABLE PEDIMENTS, & CUPOLA
  // =========================================================================
  const overX = 12;
  const overZ = 11;
  const rx0 = a - overX; // 10
  const rx1 = b + overX; // 229
  const rz0 = c - overZ; // 15
  const rz1 = d + overZ; // 109
  const rcz = Math.round((c + d) * 0.5); // 62
  const halfSpanZ = (d - c) * 0.5 + overZ; // 47
  const roofRise = 36; // ridge peaks at y = 98 + 36 = 134, cresting at 135..137

  // Exposed heavy timber rafter tails under north & south eaves (y = 95..97)
  for (let x = rx0 + 4; x <= rx1 - 4; x += 6) {
    clampBox(g, x, PLATE_Y - 3, rz0 + 2, x + 1, PLATE_Y - 1, c, P.timberDarkFlat, 'timber');
    clampBox(g, x, PLATE_Y - 3, d, x + 1, PLATE_Y - 1, rz1 - 2, P.timberDarkFlat, 'timber');
  }

  // Carved timber gable pediment walls at West (x = a..a+2) and East (x = b-2..b)
  for (let z = c; z <= d; z += 1) {
    const v = Math.abs(z - rcz) / halfSpanZ;
    const h = PLATE_Y + Math.round(roofRise * Math.max(0, 1 - v));
    clampBox(g, a, PLATE_Y, z, a + 2, h - 1, z, P.sidingBoard, 'timber');
    clampBox(g, b - 2, PLATE_Y, z, b, h - 1, z, P.sidingBoard, 'timber');
    // Carved vertical king-post & decorative sunburst bargeboard trim on both gable faces
    if (Math.abs(z - rcz) <= 2 || Math.abs(z - rcz) === 12 || Math.abs(z - rcz) === 24) {
      clampBox(g, a - 1, PLATE_Y, z, a - 1, h - 2, z, P.timberDarkFlat, 'timber');
      clampBox(g, b + 1, PLATE_Y, z, b + 1, h - 2, z, P.timberDarkFlat, 'timber');
    }
  }
  // Carved wooden circular gable rose louver medallion on West and East pediments (y = 112..120)
  for (const gx of [a - 2, b + 2]) {
    clampBox(g, gx, 111, rcz - 5, gx, 121, rcz + 5, P.timberDarkFlat, 'timber');
    clampBox(g, gx, 113, rcz - 3, gx, 119, rcz + 3, P.bronze, 'forged_metal');
  }

  // Steep pitched cedar-shingle gable roof (hollow attic underneath!)
  for (let z = rz0; z <= rz1; z += 1) {
    const v = Math.abs(z - rcz) / halfSpanZ;
    if (v > 1.02) continue;
    const h = PLATE_Y + Math.round(roofRise * Math.max(0, 1 - v));
    const courseAlt = Math.floor(Math.abs(z - rcz) / 3) % 2;
    const rib = courseAlt === 0 ? 1 : 0;
    const shingleCol = courseAlt === 0 ? P.shinglePrimary : P.shingleAlt;
    clampBox(g, rx0, Math.max(PLATE_Y, h - 2), z, rx1, h + rib, z, shingleCol, 'tile');
    // Decorative carved timber vergeboards (bargeboards) at West and East gable overhangs
    clampBox(g, rx0, Math.max(PLATE_Y - 2, h - 4), z, rx0 + 1, h + 1, z, P.timberDarkFlat, 'timber');
    clampBox(g, rx1 - 1, Math.max(PLATE_Y - 2, h - 4), z, rx1, h + 1, z, P.timberDarkFlat, 'timber');
  }

  // Copper-patina & timber ridge beam cresting along roof spine (y = 134..137)
  clampBox(g, rx0 - 1, 134, rcz - 2, rx1 + 1, 135, rcz + 2, P.timberDarkFlat, 'timber');
  clampBox(g, rx0, 136, rcz - 1, rx1, 136, rcz + 1, P.copperRidge, 'forged_metal');
  // Carved bronze & timber gable apex finials at West and East ridge ends
  for (const fx of [rx0 + 1, rx1 - 1]) {
    clampBox(g, fx - 1, 136, rcz - 1, fx + 1, 141, rcz + 1, P.bronze, 'forged_metal');
    clampBox(g, fx, 142, rcz, fx, 144, rcz, P.copperRidge, 'forged_metal');
  }

  // Central louvered timber ridge cupola / watch lantern (x = 107..132, z = 53..71, y = 126..146)
  clampBox(g, 107, 126, 53, 132, 136, 71, P.timberDarkFlat, 'timber');
  g.clearBox(110, 128, 56, 129, 135, 68);
  clampBox(g, 111, 129, 57, 128, 135, 67, P.lanternGlow, 'emissive_rune');
  // Cupola corner posts & louvered slats
  for (const cx of [108, 119, 131]) {
    for (const cz of [54, 70]) {
      clampBox(g, cx - 1, 126, cz - 1, cx + 1, 138, cz + 1, P.timberMidFlat, 'timber');
    }
  }
  // Cupola hipped copper-and-shingle cap roof (y = 138..146)
  for (let step = 0; step <= 8; step += 1) {
    clampBox(g, 105 + step, 138 + step, 51 + step, 134 - step, 138 + step, 73 - step, step % 2 === 0 ? P.shingleWeather : P.copperRidge, step % 2 === 0 ? 'tile' : 'forged_metal');
  }
  clampBox(g, 119, 146, 62, 120, 147, 62, P.bronze, 'forged_metal');

  // Re-assert clear West & East portals so walkable carriageway is 100% unobstructed
  g.clearBox(a - 4, DECK_Y + 1, 44, a + 6, 86, 79);
  g.clearBox(b - 6, DECK_Y + 1, 44, b + 4, 86, 79);

  // =========================================================================
  // 6. HANGING GUILD BANNERS & VIEWING GALLERY VALANCES (`clothParts`)
  // =========================================================================
  // West & East portal guild heraldic banners suspended from wrought-iron arms
  for (const [bx, rotY] of [
    [a - 6.5, -Math.PI * 0.5],
    [b + 6.5, Math.PI * 0.5],
  ]) {
    clothSpecs.push({
      pos: [bx, 73, 30],
      size: [0.58, 1.38],
      rotation: [0, rotY, 0],
      tint: P.bannerCrimson,
      pin: 'top',
      amplitude: 0.055,
    });
    clothSpecs.push({
      pos: [bx, 73, 94],
      size: [0.58, 1.38],
      rotation: [0, rotY, 0],
      tint: P.bannerNavy,
      pin: 'top',
      amplitude: 0.055,
    });
  }
  // Gold-trimmed guild pennants hanging under central south & north viewing gallery eaves
  for (const gx of [62, 119, 176]) {
    clothSpecs.push({
      pos: [gx, 88, d + 4.2],
      size: [0.92, 0.44],
      rotation: [0.22, 0, 0],
      tint: gx === 119 ? P.bannerGold : P.bannerCrimson,
      pin: 'top',
      amplitude: 0.04,
    });
    clothSpecs.push({
      pos: [gx, 88, c - 4.2],
      size: [0.92, 0.44],
      rotation: [-0.22, Math.PI, 0],
      tint: gx === 119 ? P.bannerGold : P.bannerNavy,
      pin: 'top',
      amplitude: 0.04,
    });
  }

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
        phase: r3(idx * 0.73),
      };
      if (cs.rotation) {
        part.rotation = Object.freeze(cs.rotation.map((v) => r4(v)));
      }
      return Object.freeze(part);
    })
  );

  const h = finish(entryId, g, ctx, {
    facadePlan,
    interiorMeta,
    glassPanes,
    clothParts,
    groundOffsetY: 0,
  });
  h.kineticParts = kineticParts;
  h.fluidContainers = fluidContainers;
  h.interactionSockets = interactionSockets;
  h.furnishingMeta = furnishingMeta;
  h.atomicSpec = atomicSpec;
  h.roomKit = roomKit;
  return h;
}


export const kineticParts = Object.freeze([]);

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: STREAM_CHANNEL_BASIN.id,
    kind: STREAM_CHANNEL_BASIN.kind,
    closedShell: true,
    initialMass: 0,
    floorY: STREAM_CHANNEL_BASIN.bedYMeters,
    rimY: STREAM_CHANNEL_BASIN.rimYMeters,
    maxFillY: STREAM_CHANNEL_BASIN.surfaceYMeters,
    bounds: Object.freeze({
      min: Object.freeze({ x: -5.0, y: STREAM_CHANNEL_BASIN.bedYMeters, z: -3.2 }),
      max: Object.freeze({ x: 5.0, y: STREAM_CHANNEL_BASIN.rimYMeters, z: 3.2 }),
    }),
  }),
]);

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'covered_bridge_west_entry',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -7.8, y: 0, z: 0 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -6.0, y: 0, z: 0 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -8.2, y: 0, z: 0 }) }),
  }),
]);

export const furnishingMeta = Object.freeze({
  functionalSlotType: 'covered_bridge',
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'covered_bridge_station',
      kind: 'station',
      domain: 'bridge',
      socket: 'covered_bridge_west_entry',
      at: Object.freeze([-6.0, 0, 0]),
    }),
  ]),
});

export const roomKit = {"slots":[{"id":"plan_slot","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[14.5,9.25,7.25],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[1.5,1.5,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"covered_bridge_plank_deck","floorId":0,"floorY":0,"ceiling":3.5,"kind":"bridge_deck","x":0,"z":0,"hx":5.5,"hz":2.2}],"connectors":[],"targets":[{"id":"target_covered_bridge","kind":"bridge","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"covered_bridge_plank_deck"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"covered_bridge_plank_deck","floorId":0,"floorY":0,"ceiling":3.5,"kind":"bridge_deck","x":-2.4825,"z":0,"hx":3.0175,"hz":2.2},{"roomId":"covered_bridge_plank_deck_alcove","floorId":0,"floorY":0,"ceiling":3.5,"kind":"alcove","x":3.1425,"z":0,"hx":2.3575,"hz":2.2}],"connectors":[{"id":"door_alt_covered_bridge_plank_deck_alcove","kind":"doorway","from":"covered_bridge_plank_deck","to":"covered_bridge_plank_deck_alcove","points":[[-0.672,0,0],[1.728,0,0]]}],"targets":[{"id":"target_covered_bridge","kind":"bridge","at":[-2.4825,0,0]},{"id":"covered_bridge_plank_deck_alcove_target","kind":"room","at":[3.1425,0,0]}],"parts":[{"id":"finish_trim","roomId":"covered_bridge_plank_deck"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

export default Object.freeze({
  entryId,
  facadePlan,
  interiorMeta,
  spec,
  kineticParts,
  fluidContainers,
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
    if (!handle.fluidContainers) handle.fluidContainers = fluidContainers;
  }
  return handle;
}
export const buildVisual = build;
