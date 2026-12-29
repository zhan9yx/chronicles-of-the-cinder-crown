/**
 * @file src/content/packs/settlement_layouts/roads_bridges_and_waystations/la19_ironchain_slab_bridge.js
 * Skill 15 Mastercraft standalone architecture module for LA19 Roads, Bridges, and Waystations:
 * `c10_rdw_ironchain_slab_bridge` (铁链石板桥 / Forged-Chain Granite Slab Bridge).
 *
 * Dwarven-engineered heavy granite slab suspension bridge:
 * - Four massive battered basalt anchor towers grounded at y = 0 with stepped piers,
 *   forged-iron tension bands, overhead arched carriage portals, and bronze chain saddles.
 * - Heavy dressed granite slab roadway with inlaid forged-iron mine-cart track strips,
 *   bevelled curb blocks, transverse corbel beams, and stepped stone approach ramps.
 * - Twin pairs of forged-iron catenary suspension chains with backstay anchor runs,
 *   vertical iron suspender rods, riveted cast-iron bollards, and bronze chain-anchor collars.
 * - Recessed rune-carved stone plinths inlaid with weathered bronze glyphs, continuous
 *   riveted iron rail stanchions with X-brace straps, and bracketed forge lanterns.
 * - Dry-stone recessed river channel carved beneath the main span and recorded in
 *   `spec.waterBasin` and `interiorMeta.waterCavities` (zero flat painted water planes).
 */

import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';
import { finish, grid, paint, strand } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c10_rdw_ironchain_slab_bridge';

const VOXEL_SIZE = 1 / 16; // 0.0625m
const DIM_X = 224; // 14.0m
const DIM_Y = 128; // 8.0m
const DIM_Z = 108; // 6.75m

export const facadePlan = Object.freeze({
  a: 12,
  b: 211,
  c: 10,
  d: 97,
  grade: 8,
  plate: 96,
});

const DECK_BOTTOM_Y = 28; // 1.75m underside of main granite slab
const DECK_TOP_Y = 38; // 2.375m walkable roadway surface
const PORTAL_CLEAR_TOP_Y = 78; // 4.875m overhead portal soffit
const SADDLE_Y = 102; // 6.375m bronze chain-saddle roller height
const TOWER_CAP_Y = 112; // 7.0m main basalt tower crown

const r3 = (n) => Number(n.toFixed(3));
const r4 = (n) => Number(n.toFixed(4));

// Occupied footprint spans x = 2..221 (cx = 112), z = 2..105 (cz = 54), y = 0..124
const NOMINAL_CX = 112;
const NOMINAL_CZ = 54;
const localPos = (x, y, z) =>
  Object.freeze([
    r4((x - NOMINAL_CX) * VOXEL_SIZE),
    r4(y * VOXEL_SIZE),
    r4((z - NOMINAL_CZ) * VOXEL_SIZE),
  ]);

const UNDER_SPAN_CHANNEL = Object.freeze({
  id: 'under_span_gorge_channel',
  kind: 'dry_stone_bridge_channel',
  bedY: r4(3 * VOXEL_SIZE),
  lipY: r4(18 * VOXEL_SIZE),
  surfaceY: r4(14 * VOXEL_SIZE),
  bedYMeters: r4(3 * VOXEL_SIZE),
  rimYMeters: r4(18 * VOXEL_SIZE),
  surfaceYMeters: r4(14 * VOXEL_SIZE),
  boundsVoxels: Object.freeze({ x0: 57, y0: 3, z0: 6, x1: 166, y1: 18, z1: 101 }),
  rimBoundsVoxels: Object.freeze({ x0: 50, y0: 0, z0: 2, x1: 173, y1: 20, z1: 105 }),
  min: localPos(57, 3, 6),
  max: localPos(167, 18, 102),
  liveShaderWater: true,
});

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  storyHeightsMeters: Object.freeze([
    r3((PORTAL_CLEAR_TOP_Y - DECK_TOP_Y) * VOXEL_SIZE),
  ]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'bridge_granite_roadway',
      name: '花岗条石主桥面车道',
      floor: 1,
      floorYMeters: r3(DECK_TOP_Y * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 2, x1: 221, y0: DECK_TOP_Y + 1, y1: PORTAL_CLEAR_TOP_Y, z0: 34, z1: 73 }),
      walkable: true,
    }),
  ]),
  doors: Object.freeze([
    Object.freeze({
      id: 'west_tower_portal',
      face: 'left',
      floor: 1,
      clearWidthMeters: r3(38 * VOXEL_SIZE),
      clearHeightMeters: r3((PORTAL_CLEAR_TOP_Y - DECK_TOP_Y) * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 28, x1: 56, y0: DECK_TOP_Y + 1, y1: PORTAL_CLEAR_TOP_Y, z0: 35, z1: 72 }),
    }),
    Object.freeze({
      id: 'east_tower_portal',
      face: 'right',
      floor: 1,
      clearWidthMeters: r3(38 * VOXEL_SIZE),
      clearHeightMeters: r3((PORTAL_CLEAR_TOP_Y - DECK_TOP_Y) * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 167, x1: 195, y0: DECK_TOP_Y + 1, y1: PORTAL_CLEAR_TOP_Y, z0: 35, z1: 72 }),
    }),
  ]),
  waterCavities: Object.freeze([UNDER_SPAN_CHANNEL]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '铁链石板桥',
  nameZh: '铁链石板桥',
  nameEn: 'Forged-Chain Granite Slab Bridge',
  lore: '铜砧矿道制式锻铁重链横跨急流，粗大铁扣紧锁厚花岗条石桥板，四角铸铁锚柱嵌铜铆铭牌，重载矿车碾过纹丝不动。',
  category: 'building',
  archetype: 'ArchitecturalBuildingBase',
  baseClass: 'ArchitecturalBuildingBase',
  polityId: 'commonwealth_copperanvil',
  stories: 1,
  footprintW: r3(220 * VOXEL_SIZE),
  footprintD: r3(104 * VOXEL_SIZE),
  wallHeightM: r3(TOWER_CAP_Y * VOXEL_SIZE),
  totalHeightM: r3(124 * VOXEL_SIZE),
  roofStyle: 'flat_crenellated_saddle',
  massingTopology: 'four_tower_suspension_bridge',
  signatureFeature: 'forged_iron_suspension_chains_and_basalt_anchor_towers',
  voxelSize: VOXEL_SIZE,
  voxelSizeMeters: VOXEL_SIZE,
  gridDims: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
  waterBasin: UNDER_SPAN_CHANNEL,
  tags: Object.freeze(['bridge', 'dwarf_crafted', 'forged_chain', 'granite_slab', 'copperanvil']),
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

// Coarse-quantized painter keeps rich architectural tonal variation while preserving greedy meshing
function coarsePaint(kind, base, step = 4) {
  const fn = paint(kind, base);
  return (x, y, z) =>
    fn(Math.floor(x / step) * step, Math.floor(y / step) * step, Math.floor(z / step) * step);
}

// Dwarven recessed rune-carved stone plinth panel stamped into any tower or abutment wall
function addRunePlinthPanel(g, face, plane, uCenter, vBase, halfW, height, P) {
  const stamp = wallFrame(g, face, plane);
  const side = face === 'left' || face === 'right';
  const sign = face === 'left' || face === 'rear' ? -1 : 1;
  const u0 = uCenter - halfW;
  const u1 = uCenter + halfW;
  const v1 = vBase + height;

  // Carve 2-voxel recessed niche into the basalt wall
  const c0 = side ? [plane + sign * -2, vBase + 2, u0 + 2] : [u0 + 2, vBase + 2, plane + sign * -2];
  const c1 = side ? [plane + sign * 1, v1 - 2, u1 - 2] : [u1 - 2, v1 - 2, plane + sign * 1];
  g.clearBox(
    Math.min(c0[0], c1[0]),
    Math.min(c0[1], c1[1]),
    Math.min(c0[2], c1[2]),
    Math.max(c0[0], c1[0]),
    Math.max(c0[1], c1[1]),
    Math.max(c0[2], c1[2])
  );

  // Dark carved basalt backing inside recess
  stamp(u0 + 2, vBase + 2, -2, u1 - 2, v1 - 2, -2, P.runeBack, 'stone');

  // Projecting bevelled granite surround frame + corner rivets
  stamp(u0, vBase, 0, u1, vBase + 1, 2, P.graniteTrim, 'ashlar');
  stamp(u0, v1 - 1, 0, u1, v1, 2, P.graniteTrim, 'ashlar');
  stamp(u0, vBase, 0, u0 + 1, v1, 2, P.graniteTrim, 'ashlar');
  stamp(u1 - 1, vBase, 0, u1, v1, 2, P.graniteTrim, 'ashlar');
  for (const ru of [u0 + 1, u1 - 1]) {
    for (const rv of [vBase + 1, v1 - 1]) {
      stamp(ru, rv, 3, ru, rv, 3, P.bronzeBright, 'forged_metal');
    }
  }

  // Geometric angular Dwarven anvil-and-diamond rune inlaid in bronze
  const vm = Math.round((vBase + v1) * 0.5);
  stamp(uCenter, vBase + 4, -1, uCenter, v1 - 4, 0, P.runeGold, 'forged_metal');
  stamp(uCenter - 3, vm, -1, uCenter + 3, vm, 0, P.runeGold, 'forged_metal');
  if (halfW >= 5 && height >= 14) {
    stamp(uCenter - 2, vm - 3, -1, uCenter + 2, vm - 3, 0, P.bronzeDark, 'forged_metal');
    stamp(uCenter - 2, vm + 3, -1, uCenter + 2, vm + 3, 0, P.bronzeDark, 'forged_metal');
    stamp(uCenter - 3, vBase + 5, -1, uCenter - 2, vBase + 6, 0, P.runeGold, 'forged_metal');
    stamp(uCenter + 2, vBase + 5, -1, uCenter + 3, vBase + 6, 0, P.runeGold, 'forged_metal');
    stamp(uCenter - 3, v1 - 6, -1, uCenter - 2, v1 - 5, 0, P.runeGold, 'forged_metal');
    stamp(uCenter + 2, v1 - 6, -1, uCenter + 3, v1 - 5, 0, P.runeGold, 'forged_metal');
  }
}

// Heavy cast-iron riveted bollard with bronze chain-anchor collar & guild nameplate
function addRivetedBollard(g, cx, baseY, cz, P) {
  // Stepped granite pedestal base
  clampBox(g, cx - 5, baseY, cz - 5, cx + 5, baseY + 3, cz + 5, P.graniteTrim, 'ashlar');
  clampBox(g, cx - 4, baseY + 4, cz - 4, cx + 4, baseY + 6, cz + 4, P.basaltMid, 'ashlar');
  // Riveted cast-iron cylindrical-octagonal bollard shaft
  clampBox(g, cx - 3, baseY + 7, cz - 3, cx + 3, baseY + 19, cz + 3, P.ironDark, 'forged_metal');
  clampBox(g, cx - 4, baseY + 9, cz - 2, cx + 4, baseY + 17, cz + 2, P.ironMid, 'forged_metal');
  clampBox(g, cx - 2, baseY + 9, cz - 4, cx + 2, baseY + 17, cz + 4, P.ironMid, 'forged_metal');
  // Thick bronze chain-anchor collar clasping the waist of the bollard
  clampBox(g, cx - 5, baseY + 11, cz - 4, cx + 5, baseY + 14, cz + 4, P.bronzeMid, 'forged_metal');
  clampBox(g, cx - 4, baseY + 11, cz - 5, cx + 4, baseY + 14, cz + 5, P.bronzeMid, 'forged_metal');
  // Rivet studs around collar and cap
  for (const dx of [-5, 5]) {
    clampBox(g, cx + dx, baseY + 12, cz - 2, cx + dx, baseY + 13, cz - 2, P.bronzeBright, 'forged_metal');
    clampBox(g, cx + dx, baseY + 12, cz + 2, cx + dx, baseY + 13, cz + 2, P.bronzeBright, 'forged_metal');
  }
  for (const dz of [-5, 5]) {
    clampBox(g, cx - 2, baseY + 12, cz + dz, cx - 2, baseY + 13, cz + dz, P.bronzeBright, 'forged_metal');
    clampBox(g, cx + 2, baseY + 12, cz + dz, cx + 2, baseY + 13, cz + dz, P.bronzeBright, 'forged_metal');
  }
  // Domed flanged iron bollard cap + bronze guild finial
  clampBox(g, cx - 4, baseY + 20, cz - 4, cx + 4, baseY + 21, cz + 4, P.ironLight, 'forged_metal');
  clampBox(g, cx - 2, baseY + 22, cz - 2, cx + 2, baseY + 23, cz + 2, P.bronzeBright, 'forged_metal');
}

// Forged-iron wall-mounted Dwarven forge lantern with warm amber glow
function addForgeLantern(g, cx, topY, cz, P, glassSpecs, face) {
  clampBox(g, cx - 1, topY - 1, cz - 1, cx + 1, topY + 1, cz + 1, P.ironDark, 'forged_metal');
  clampBox(g, cx - 3, topY - 3, cz - 3, cx + 3, topY - 2, cz + 3, P.bronzeDark, 'forged_metal');
  clampBox(g, cx - 2, topY - 9, cz - 2, cx + 2, topY - 4, cz + 2, P.lanternGlow, 'emissive_glass');
  for (const dx of [-2, 2]) {
    for (const dz of [-2, 2]) {
      clampBox(g, cx + dx, topY - 9, cz + dz, cx + dx, topY - 4, cz + dz, P.ironDark, 'forged_metal');
    }
  }
  clampBox(g, cx - 3, topY - 10, cz - 3, cx + 3, topY - 10, cz + 3, P.bronzeMid, 'forged_metal');
  clampBox(g, cx - 1, topY - 12, cz - 1, cx + 1, topY - 11, cz + 1, P.ironDark, 'forged_metal');

  const side = face === 'left' || face === 'right';
  glassSpecs.push({
    face,
    plane: side ? cx : cz,
    u: side ? cz : cx,
    v: topY - 6.5,
    d: 0,
    size: [r3(5 * VOXEL_SIZE), r3(6 * VOXEL_SIZE)],
    tint: 0xffd680,
  });
}

// Heavy forged-iron suspension chain with articulated link relief along a curve of points
function addForgedChainCurve(g, points, P) {
  // Continuous structural core so the chain never breaks diagonally
  strand(g, points, P.ironDark, 1, 'forged_metal');
  // Articulated alternating thick link-shoulders along the path for crisp silhouette & relief
  for (let i = 1; i < points.length - 1; i += 1) {
    const [px, py, pz] = points[i].map(Math.round);
    const horizontalLink = i % 2 === 0;
    if (horizontalLink) {
      clampBox(g, px - 2, py - 1, pz - 2, px + 2, py + 1, pz + 2, P.ironMid, 'forged_metal');
      clampBox(g, px - 1, py - 2, pz - 1, px + 1, py + 2, pz + 1, P.ironDark, 'forged_metal');
    } else {
      clampBox(g, px - 1, py - 2, pz - 2, px + 1, py + 2, pz + 2, P.ironLight, 'forged_metal');
      clampBox(g, px - 2, py, pz - 1, px + 2, py, pz + 1, P.ironDark, 'forged_metal');
    }
    // Every 4th link gets a hammered bronze inspection pin
    if (i % 4 === 0) {
      clampBox(g, px, py - 1, pz - 2, px, py + 1, pz + 2, P.bronzeMid, 'forged_metal');
    }
  }
}

function _buildRoomKitBase(ctx = {}) {
  const g = grid(DIM_X, DIM_Y, DIM_Z, VOXEL_SIZE);

  const P = {
    basaltDeep: coarsePaint('ashlar', 0x31343a, 4),
    basaltMid: coarsePaint('ashlar', 0x454952, 4),
    basaltLight: coarsePaint('ashlar', 0x5c616c, 4),
    basaltCap: 0x6b707b,
    graniteDeck: coarsePaint('ashlar', 0x8f8c84, 4),
    graniteSlabAlt: coarsePaint('ashlar', 0x7c7972, 4),
    graniteTrim: 0xa7a399,
    graniteWear: 0x6f6c66,
    dryStoneBed: coarsePaint('ashlar', 0x56534c, 4),
    dryStoneBank: coarsePaint('ashlar', 0x69655c, 4),
    dryStonePebble: 0x7e796e,
    mortarJoint: 0x26282e,
    runeBack: 0x23262c,
    ironDark: 0x252a30,
    ironMid: 0x3b424c,
    ironLight: 0x545d68,
    ironTrack: 0x646e7a,
    bronzeDark: 0x7c5726,
    bronzeMid: 0xb28038,
    bronzeBright: 0xd8a84e,
    runeGold: 0xe2b859,
    verdigris: 0x4c7c72,
    oakTimber: coarsePaint('timber', 0x5c3e26, 4),
    lanternGlow: 0xffcc66,
    emberCore: 0xff8c32,
    bannerRed: 0x8e2a24,
    bannerGold: 0xd1a246,
  };

  const glassSpecs = [];
  const clothSpecs = [];

  // =========================================================================
  // 1. GROUNDED DRY-STONE CHANNEL BED & EMBANKMENT ABUTMENTS (y = 0..28)
  //    (STRICTLY DRY STONE - ZERO PAINTED WATER PLANES!)
  // =========================================================================
  // Continuous solid dry-stone foundation apron grounding the entire footprint at y = 0..2
  clampBox(g, 2, 0, 2, 221, 2, 105, P.dryStoneBed, 'stone');
  // Subtle dry-stone riverbed cobble ribs and scour-baffle stepping stones (y = 3)
  for (let x = 62; x <= 162; x += 14) {
    clampBox(g, x, 3, 10, x + 4, 3, 97, P.dryStonePebble, 'stone');
  }
  // Low dry-stone north and south channel curb walls framing the recessed water cavity
  clampBox(g, 52, 0, 2, 171, 8, 5, P.dryStoneBank, 'stone');
  clampBox(g, 52, 0, 102, 171, 8, 105, P.dryStoneBank, 'stone');
  // Stepped masonry weep-stone buttresses along the outer channel banks
  for (let x = 62; x <= 162; x += 20) {
    clampBox(g, x - 2, 0, 2, x + 2, 12, 6, P.basaltMid, 'ashlar');
    clampBox(g, x - 2, 0, 101, x + 2, 12, 105, P.basaltMid, 'ashlar');
  }

  // Heavy west & east stone embankment abutments supporting the anchor towers & approach ramps
  // West abutment (x = 2..56, z = 2..105, y = 0..32)
  clampBox(g, 2, 0, 6, 56, 20, 101, P.basaltDeep, 'ashlar');
  clampBox(g, 8, 20, 8, 56, 32, 99, P.basaltMid, 'ashlar');
  // Cutwater stone nose projecting into the dry channel from west bank (x = 57..62)
  clampBox(g, 57, 0, 14, 60, 22, 93, P.basaltMid, 'ashlar');
  clampBox(g, 61, 0, 20, 63, 18, 87, P.basaltLight, 'ashlar');

  // East abutment (x = 167..221, z = 2..105, y = 0..32)
  clampBox(g, 167, 0, 6, 221, 20, 101, P.basaltDeep, 'ashlar');
  clampBox(g, 167, 20, 8, 215, 32, 99, P.basaltMid, 'ashlar');
  // Cutwater stone nose projecting into the dry channel from east bank (x = 161..166)
  clampBox(g, 163, 0, 14, 166, 22, 93, P.basaltMid, 'ashlar');
  clampBox(g, 160, 0, 20, 162, 18, 87, P.basaltLight, 'ashlar');

  // Sculpted dry-stone embankment stepped wing-walls on north/south flanks (x = 2..28 & 195..221)
  for (const [ax0, ax1] of [[2, 27], [196, 221]]) {
    clampBox(g, ax0, 0, 2, ax1, 16, 12, P.dryStoneBank, 'stone');
    clampBox(g, ax0, 0, 95, ax1, 16, 105, P.dryStoneBank, 'stone');
    clampBox(g, ax0 + 2, 17, 6, ax1 - 2, 26, 14, P.basaltMid, 'ashlar');
    clampBox(g, ax0 + 2, 17, 93, ax1 - 2, 26, 101, P.basaltMid, 'ashlar');
  }

  // Carved dry-stone relieving arches set into the north & south abutment flanks (for deep shadow relief)
  for (const ax of [16, 42, 181, 207]) {
    g.clearBox(ax - 5, 4, 2, ax + 5, 14, 9);
    clampBox(g, ax - 6, 14, 4, ax + 6, 16, 9, P.graniteTrim, 'ashlar');
    g.clearBox(ax - 5, 4, 98, ax + 5, 14, 105);
    clampBox(g, ax - 6, 14, 98, ax + 6, 16, 103, P.graniteTrim, 'ashlar');
  }

  // =========================================================================
  // 2. HEAVY GRANITE SLAB DECK, CORBEL UNDERSIDE & APPROACH RAMPS
  // =========================================================================
  // Main granite slab deck spanning x = 22..201, z = 26..81, y = 32..38
  clampBox(g, 22, 32, 26, 201, DECK_TOP_Y, 81, P.graniteDeck, 'ashlar');
  // Alternating dressed granite flagstones across roadway surface (y = 38)
  for (let x = 24; x <= 198; x += 12) {
    const alt = Math.floor(x / 12) % 2 === 0;
    clampBox(g, x, DECK_TOP_Y, 33, Math.min(200, x + 10), DECK_TOP_Y, 74, alt ? P.graniteDeck : P.graniteSlabAlt, 'ashlar');
    // Transverse granite expansion-joint chamfer strip
    clampBox(g, x + 11, DECK_TOP_Y, 33, x + 11, DECK_TOP_Y, 74, P.graniteWear, 'ashlar');
  }

  // Inlaid forged-iron mine-cart track strips along the granite roadway (z = 44..45 and z = 62..63)
  clampBox(g, 6, DECK_TOP_Y, 44, 217, DECK_TOP_Y, 45, P.ironTrack, 'forged_metal');
  clampBox(g, 6, DECK_TOP_Y, 62, 217, DECK_TOP_Y, 63, P.ironTrack, 'forged_metal');
  // Recessed iron sleeper tie-plates every 10 voxels
  for (let x = 14; x <= 210; x += 10) {
    clampBox(g, x, DECK_TOP_Y, 42, x + 1, DECK_TOP_Y, 65, P.ironMid, 'forged_metal');
  }

  // Raised bevelled granite side curbs flanking the roadway (z = 26..32 and z = 75..81)
  clampBox(g, 20, DECK_TOP_Y + 1, 26, 203, DECK_TOP_Y + 2, 32, P.graniteTrim, 'ashlar');
  clampBox(g, 20, DECK_TOP_Y + 1, 75, 203, DECK_TOP_Y + 2, 81, P.graniteTrim, 'ashlar');
  // Aged oak cart-wheel bumper beams bolted along inner curb faces
  clampBox(g, 24, DECK_TOP_Y + 1, 33, 199, DECK_TOP_Y + 2, 34, P.oakTimber, 'timber');
  clampBox(g, 24, DECK_TOP_Y + 1, 73, 199, DECK_TOP_Y + 2, 74, P.oakTimber, 'timber');

  // Heavy cantilevered granite transverse cross-beams & forged-iron box-girders under the main span
  for (let x = 58; x <= 166; x += 12) {
    // Deep granite transverse girder beam (y = 28..31) projecting 2 voxels past deck edge
    clampBox(g, x - 2, DECK_BOTTOM_Y, 24, x + 2, 31, 83, P.basaltLight, 'ashlar');
    // Forged-iron underside strap & bronze bolt plates
    clampBox(g, x - 1, DECK_BOTTOM_Y - 1, 25, x + 1, DECK_BOTTOM_Y, 82, P.ironDark, 'forged_metal');
    clampBox(g, x - 2, 31, 24, x + 2, 33, 25, P.bronzeMid, 'forged_metal');
    clampBox(g, x - 2, 31, 82, x + 2, 33, 83, P.bronzeMid, 'forged_metal');
  }
  // Longitudinal forged-iron I-beam stringers running under the main slab span (x = 52..171)
  for (const sz of [31, 45, 62, 76]) {
    clampBox(g, 52, DECK_BOTTOM_Y, sz - 1, 171, 31, sz + 1, P.ironMid, 'forged_metal');
  }
  // Massive stepped basalt corbel haunches springing from the west & east piers under the slab
  for (let step = 0; step < 5; step += 1) {
    const hy0 = 16 + step * 3;
    const hy1 = hy0 + 3;
    const reach = 4 + step * 4;
    clampBox(g, 56, hy0, 26, 56 + reach, hy1, 81, step % 2 === 0 ? P.basaltMid : P.basaltLight, 'ashlar');
    clampBox(g, 167 - reach, hy0, 26, 167, hy1, 81, step % 2 === 0 ? P.basaltMid : P.basaltLight, 'ashlar');
  }
  // Ensure the central channel air-space beneath the slab (x = 64..159, y = 4..26) is 100% open
  g.clearBox(64, 4, 6, 159, DECK_BOTTOM_Y - 2, 101);

  // Graduated granite approach ramps at west (x = 2..22) and east (x = 201..221) grounded at y = 0
  for (let step = 0; step <= 20; step += 1) {
    const rampY = Math.min(DECK_TOP_Y, 20 + Math.round((step / 20) * (DECK_TOP_Y - 20)));
    // West ramp rising from x = 2 (y = 20) to x = 22 (y = 38)
    clampBox(g, 2 + step, 0, 32, 2 + step, rampY, 75, step % 3 === 0 ? P.graniteSlabAlt : P.graniteDeck, 'ashlar');
    // East ramp descending from x = 201 (y = 38) to x = 221 (y = 20)
    clampBox(g, 221 - step, 0, 32, 221 - step, rampY, 75, step % 3 === 0 ? P.graniteSlabAlt : P.graniteDeck, 'ashlar');
    // Low stepped stone wing parapets flanking the approach ramps
    clampBox(g, 2 + step, rampY + 1, 28, 2 + step, rampY + 5, 32, P.basaltLight, 'ashlar');
    clampBox(g, 2 + step, rampY + 1, 75, 2 + step, rampY + 5, 79, P.basaltLight, 'ashlar');
    clampBox(g, 221 - step, rampY + 1, 28, 221 - step, rampY + 5, 32, P.basaltLight, 'ashlar');
    clampBox(g, 221 - step, rampY + 1, 75, 221 - step, rampY + 5, 79, P.basaltLight, 'ashlar');
  }
  // Low entrance stone apron steps at the outer west (x = 2..5) and east (x = 218..221) thresholds
  for (let s = 0; s < 4; s += 1) {
    const sy = 5 + s * 4;
    clampBox(g, 2, 0, 34, 5 - s, sy, 73, P.graniteTrim, 'ashlar');
    clampBox(g, 218 + s, 0, 34, 221, sy, 73, P.graniteTrim, 'ashlar');
  }

  // =========================================================================
  // 3. FOUR MASSIVE BASALT ANCHOR TOWERS & OVERHEAD PORTAL ARCHES
  // =========================================================================
  const towerBoxes = [
    { id: 'nw', x0: 28, x1: 56, z0: 10, z1: 34 },
    { id: 'sw', x0: 28, x1: 56, z0: 73, z1: 97 },
    { id: 'ne', x0: 167, x1: 195, z0: 10, z1: 34 },
    { id: 'se', x0: 167, x1: 195, z0: 73, z1: 97 },
  ];

  for (const t of towerBoxes) {
    const cx = Math.round((t.x0 + t.x1) * 0.5);
    const cz = Math.round((t.z0 + t.z1) * 0.5);

    // Lower battered basalt plinth (y = 0..42)
    clampBox(g, t.x0 - 2, 0, t.z0 - 2, t.x1 + 2, 18, t.z1 + 2, P.basaltDeep, 'ashlar');
    clampBox(g, t.x0 - 1, 18, t.z0 - 1, t.x1 + 1, 42, t.z1 + 1, P.basaltMid, 'ashlar');
    // Granite belt cornice at roadway level (y = 40..43)
    clampBox(g, t.x0 - 2, 40, t.z0 - 2, t.x1 + 2, 43, t.z1 + 2, P.graniteTrim, 'ashlar');

    // Mid battered tower shaft (y = 44..94)
    clampBox(g, t.x0, 44, t.z0, t.x1, 94, t.z1, P.basaltMid, 'ashlar');

    // Horizontal forged-iron tension bands & bronze rivet studs wrapping the shaft
    for (const by of [54, 72, 88]) {
      clampBox(g, t.x0 - 1, by, t.z0 - 1, t.x1 + 1, by + 2, t.z1 + 1, P.ironDark, 'forged_metal');
      for (let rx = t.x0 + 2; rx <= t.x1 - 2; rx += 6) {
        clampBox(g, rx, by + 1, t.z0 - 2, rx + 1, by + 1, t.z0 - 2, P.bronzeBright, 'forged_metal');
        clampBox(g, rx, by + 1, t.z1 + 2, rx + 1, by + 1, t.z1 + 2, P.bronzeBright, 'forged_metal');
      }
      for (let rz = t.z0 + 2; rz <= t.z1 - 2; rz += 6) {
        clampBox(g, t.x0 - 2, by + 1, rz, t.x0 - 2, by + 1, rz + 1, P.bronzeBright, 'forged_metal');
        clampBox(g, t.x1 + 2, by + 1, rz, t.x1 + 2, by + 1, rz + 1, P.bronzeBright, 'forged_metal');
      }
    }

    // Stepped basalt corner piers on all 4 vertical corners of each tower (rich 3D facade relief)
    const fRearRaw = wallFrame(g, 'rear', t.z0);
    const fFrontRaw = wallFrame(g, 'front', t.z1);
    const fLeftRaw = wallFrame(g, 'left', t.x0);
    const fRightRaw = wallFrame(g, 'right', t.x1);
    const fRear = (u0, v0, d0, u1, v1, d1, c, k) => fRearRaw(u0, v0, d0, u1, v1, d1, c, k || 'ashlar');
    const fFront = (u0, v0, d0, u1, v1, d1, c, k) => fFrontRaw(u0, v0, d0, u1, v1, d1, c, k || 'ashlar');
    const fLeft = (u0, v0, d0, u1, v1, d1, c, k) => fLeftRaw(u0, v0, d0, u1, v1, d1, c, k || 'ashlar');
    const fRight = (u0, v0, d0, u1, v1, d1, c, k) => fRightRaw(u0, v0, d0, u1, v1, d1, c, k || 'ashlar');
    for (const px of [t.x0 + 3, t.x1 - 3]) {
      steppedPier(fRear, { center: px, base: 43, spring: 93, half: 2, stone: P.basaltLight, trim: P.graniteTrim });
      steppedPier(fFront, { center: px, base: 43, spring: 93, half: 2, stone: P.basaltLight, trim: P.graniteTrim });
    }
    for (const pz of [t.z0 + 3, t.z1 - 3]) {
      steppedPier(fLeft, { center: pz, base: 43, spring: 93, half: 2, stone: P.basaltLight, trim: P.graniteTrim });
      steppedPier(fRight, { center: pz, base: 43, spring: 93, half: 2, stone: P.basaltLight, trim: P.graniteTrim });
    }

    // Recessed rune-carved stone plinth panels on outer faces of each tower (lower + upper tiers)
    const outerZFace = t.id.startsWith('n') ? 'rear' : 'front';
    const outerZPlane = t.id.startsWith('n') ? t.z0 : t.z1;
    addRunePlinthPanel(g, outerZFace, outerZPlane, cx, 18, 7, 18, P);
    addRunePlinthPanel(g, outerZFace, outerZPlane, cx, 57, 6, 14, P);
    addRunePlinthPanel(g, outerZFace, outerZPlane, cx, 75, 6, 12, P);

    // Rune panels on the west and east faces of each tower (for left/right facade relief)
    addRunePlinthPanel(g, 'left', t.x0, cz, 47, 6, 20, P);
    addRunePlinthPanel(g, 'right', t.x1, cz, 47, 6, 20, P);
    addRunePlinthPanel(g, 'left', t.x0, cz, 75, 5, 12, P);
    addRunePlinthPanel(g, 'right', t.x1, cz, 75, 5, 12, P);

    // Corbelled basalt saddle capital & crenellated crown (y = 94..112)
    clampBox(g, t.x0 - 2, 94, t.z0 - 2, t.x1 + 2, 97, t.z1 + 2, P.graniteTrim, 'ashlar');
    clampBox(g, t.x0 - 3, 98, t.z0 - 3, t.x1 + 3, 102, t.z1 + 3, P.basaltLight, 'ashlar');
    // Heavy cast-iron & bronze chain-saddle housing on top of each tower (y = 100..108)
    clampBox(g, t.x0 - 2, 103, t.z0 - 2, t.x1 + 2, 108, t.z1 + 2, P.basaltDeep, 'ashlar');
    // Carve saddle channel slot along X for the heavy suspension chain to ride through
    g.clearBox(t.x0 - 3, 100, cz - 3, t.x1 + 3, 107, cz + 3);
    // Bronze saddle roller & collar plates clasping the chain passage
    clampBox(g, cx - 5, 99, cz - 4, cx + 5, 104, cz + 4, P.bronzeMid, 'forged_metal');
    clampBox(g, t.x0 - 3, 99, cz - 5, t.x0 - 1, 105, cz + 5, P.bronzeBright, 'forged_metal');
    clampBox(g, t.x1 + 1, 99, cz - 5, t.x1 + 3, 105, cz + 5, P.bronzeBright, 'forged_metal');

    // Stepped basalt pyramidal cap & forged-iron/bronze Dwarven anvil finial (y = 109..124)
    clampBox(g, t.x0, 109, t.z0, t.x1, 111, t.z1, P.basaltCap, 'ashlar');
    clampBox(g, cx - 6, 112, cz - 6, cx + 6, 115, cz + 6, P.basaltLight, 'ashlar');
    clampBox(g, cx - 4, 116, cz - 4, cx + 4, 118, cz + 4, P.bronzeDark, 'forged_metal');
    clampBox(g, cx - 2, 119, cz - 2, cx + 2, 121, cz + 2, P.bronzeBright, 'forged_metal');
    clampBox(g, cx, 122, cz, cx, 124, cz, P.ironLight, 'forged_metal');
  }

  // Overhead Dwarven basalt & bronze transverse portal bridges linking North & South towers
  // West portal at x = 34..50, East portal at x = 173..189 (y = 78..98, z = 34..73)
  for (const [px0, px1] of [[34, 50], [173, 189]]) {
    clampBox(g, px0, PORTAL_CLEAR_TOP_Y, 34, px1, 96, 73, P.basaltMid, 'ashlar');
    // Projecting granite coping & bronze cornice trim along the overhead portal beam
    clampBox(g, px0 - 1, 95, 32, px1 + 1, 97, 75, P.graniteTrim, 'ashlar');
    clampBox(g, px0 - 2, 90, 34, px1 + 2, 92, 73, P.ironDark, 'forged_metal');
    // Carved stone archway underside opening (leaving z = 35..72, y = 39..78 clear for mine carts!)
    const fPortalLeftRaw = wallFrame(g, 'left', px0);
    const fPortalRightRaw = wallFrame(g, 'right', px1);
    const fPortalLeft = (u0, v0, d0, u1, v1, d1, c, k) => fPortalLeftRaw(u0, v0, d0, u1, v1, d1, c, k || (c === P.bronzeBright ? 'brass' : 'ashlar'));
    const fPortalRight = (u0, v0, d0, u1, v1, d1, c, k) => fPortalRightRaw(u0, v0, d0, u1, v1, d1, c, k || (c === P.bronzeBright ? 'brass' : 'ashlar'));
    archRing(fPortalLeft, {
      center: 54,
      spring: 64,
      radius: 17,
      thickness: 4,
      depth: 4,
      stone: P.graniteTrim,
      joint: P.mortarJoint,
      key: P.bronzeBright,
    });
    archRing(fPortalRight, {
      center: 54,
      spring: 64,
      radius: 17,
      thickness: 4,
      depth: 4,
      stone: P.graniteTrim,
      joint: P.mortarJoint,
      key: P.bronzeBright,
    });
    // Central Dwarven bronze anvil crest medallion above each portal arch
    clampBox(g, px0 - 2, 86, 48, px1 + 2, 93, 60, P.bronzeDark, 'forged_metal');
    clampBox(g, px0 - 3, 88, 50, px1 + 3, 91, 58, P.bronzeBright, 'forged_metal');
    // Re-assert clear carriage portal throat beneath arch
    g.clearBox(px0 - 4, DECK_TOP_Y + 1, 35, px1 + 4, PORTAL_CLEAR_TOP_Y - 1, 72);
  }

  // =========================================================================
  // 4. HEAVY FORGED-IRON SUSPENSION CHAINS, SUSPENDERS & BRONZE COLLARS
  // =========================================================================
  for (const chainZ of [22, 85]) {
    // A. Main span catenary suspension chain (x = 52..171, dipping from y = 102 down to y = 52)
    const mainSpanPts = [];
    const steps = 28;
    for (let i = 0; i <= steps; i += 1) {
      const t = i / steps; // 0..1
      const u = t * 2 - 1; // -1..1
      const cx = 52 + t * (171 - 52);
      const cy = 52 + 50 * u * u;
      mainSpanPts.push([cx, cy, chainZ]);
    }
    addForgedChainCurve(g, mainSpanPts, P);

    // Secondary lower stabilizing tension chain (parallel catenary 10 voxels below main chain)
    const lowerSpanPts = [];
    for (let i = 0; i <= steps; i += 1) {
      const t = i / steps;
      const u = t * 2 - 1;
      const cx = 54 + t * (169 - 54);
      const cy = 44 + 44 * u * u;
      lowerSpanPts.push([cx, cy, chainZ]);
    }
    addForgedChainCurve(g, lowerSpanPts, P);

    // B. West & East steep backstay anchor chains sweeping from tower saddles down to bollards
    const westBackstay = [];
    const eastBackstay = [];
    for (let i = 0; i <= 10; i += 1) {
      const t = i / 10;
      westBackstay.push([12 + t * (30 - 12), 45 + t * (SADDLE_Y - 45) - 4 * t * (1 - t), chainZ]);
      eastBackstay.push([193 + t * (211 - 193), SADDLE_Y - t * (SADDLE_Y - 45) - 4 * t * (1 - t), chainZ]);
    }
    addForgedChainCurve(g, westBackstay, P);
    addForgedChainCurve(g, eastBackstay, P);

    // C. Vertical forged-iron suspender rods & bronze turnbuckle collars anchoring slab to chains
    const deckEdgeZ = chainZ < 54 ? 26 : 81;
    const zMin = Math.min(chainZ, deckEdgeZ);
    const zMax = Math.max(chainZ, deckEdgeZ);
    for (const sx of [68, 82, 96, 112, 128, 142, 156]) {
      const u = ((sx - 52) / (171 - 52)) * 2 - 1;
      const topY = Math.round(52 + 50 * u * u);
      // Vertical heavy iron suspender rod from main chain down to girder level
      clampBox(g, sx - 1, DECK_BOTTOM_Y + 2, chainZ - 1, sx + 1, topY, chainZ + 1, P.ironDark, 'forged_metal');
      // Bronze chain-anchor collar clasping the main chain joint
      clampBox(g, sx - 2, topY - 2, chainZ - 2, sx + 2, topY + 2, chainZ + 2, P.bronzeMid, 'forged_metal');
      clampBox(g, sx - 2, topY, chainZ - 3, sx + 2, topY, chainZ + 3, P.bronzeBright, 'forged_metal');
      // Mid-rod hexagonal bronze turnbuckle collar
      const midY = Math.round((DECK_TOP_Y + 6 + topY) * 0.5);
      if (topY - DECK_TOP_Y > 14) {
        clampBox(g, sx - 2, midY - 1, chainZ - 2, sx + 2, midY + 1, chainZ + 2, P.bronzeDark, 'forged_metal');
      }
      // Cantilevered forged-iron deck-clamp outrigger tying the suspender rod into the granite slab
      clampBox(g, sx - 2, 31, zMin - 1, sx + 2, 36, zMax + 1, P.ironMid, 'forged_metal');
      clampBox(g, sx - 2, 37, chainZ - 2, sx + 2, 39, chainZ + 2, P.bronzeBright, 'forged_metal');
    }
  }

  // =========================================================================
  // 5. RIVETED IRON BOLLARDS & BRONZE CHAIN-ANCHOR COLLARS AT APPROACHES
  // =========================================================================
  for (const [bx, bz] of [
    [12, 22],
    [12, 85],
    [211, 22],
    [211, 85],
  ]) {
    // Massive granite anchor block plinth grounded to y = 0 beneath each bollard
    clampBox(g, bx - 7, 0, bz - 7, bx + 7, 32, bz + 7, P.basaltMid, 'ashlar');
    clampBox(g, bx - 8, 28, bz - 8, bx + 8, 32, bz + 8, P.graniteTrim, 'ashlar');
    addRivetedBollard(g, bx, 33, bz, P);
  }

  // =========================================================================
  // 6. FORGED-IRON RAIL STANCHIONS & RIVETED GUARDRAILS ALONG BRIDGE DECK
  // =========================================================================
  for (const rz of [28, 79]) {
    // Top & mid forged-iron handrails spanning between the towers (x = 56..167)
    clampBox(g, 56, DECK_TOP_Y + 13, rz - 1, 167, DECK_TOP_Y + 14, rz + 1, P.ironLight, 'forged_metal');
    clampBox(g, 56, DECK_TOP_Y + 7, rz, 167, DECK_TOP_Y + 8, rz, P.ironMid, 'forged_metal');
    // Approach section handrails (x = 18..28 and x = 195..205)
    clampBox(g, 18, DECK_TOP_Y + 11, rz, 28, DECK_TOP_Y + 12, rz, P.ironLight, 'forged_metal');
    clampBox(g, 195, DECK_TOP_Y + 11, rz, 205, DECK_TOP_Y + 12, rz, P.ironLight, 'forged_metal');

    // Riveted vertical iron stanchion posts with cast shoes & bronze finials every 10 voxels
    for (let sx = 60; sx <= 164; sx += 10) {
      clampBox(g, sx - 1, DECK_TOP_Y + 2, rz - 1, sx + 1, DECK_TOP_Y + 4, rz + 1, P.ironDark, 'forged_metal');
      clampBox(g, sx, DECK_TOP_Y + 4, rz - 1, sx, DECK_TOP_Y + 14, rz + 1, P.ironDark, 'forged_metal');
      clampBox(g, sx - 1, DECK_TOP_Y + 15, rz - 1, sx + 1, DECK_TOP_Y + 16, rz + 1, P.bronzeMid, 'forged_metal');
      // Diagonal forged-iron X-brace strap between adjacent stanchions
      if (sx + 10 <= 164) {
        strand(
          g,
          [
            [sx + 1, DECK_TOP_Y + 4, rz],
            [sx + 9, DECK_TOP_Y + 12, rz],
          ],
          P.ironMid,
          0,
          'forged_metal'
        );
        strand(
          g,
          [
            [sx + 1, DECK_TOP_Y + 12, rz],
            [sx + 9, DECK_TOP_Y + 4, rz],
          ],
          P.ironMid,
          0,
          'forged_metal'
        );
      }
    }
  }

  // =========================================================================
  // 7. FORGE LANTERNS (`glassPanes`) & GUILD HERALDIC PENNANTS (`clothParts`)
  // =========================================================================
  // Bracketed forge lanterns hung from the outer approaches and inner span faces of the 4 towers
  const lanternMounts = [
    { x: 25, y: 74, z: 32, face: 'left' },
    { x: 25, y: 74, z: 75, face: 'left' },
    { x: 198, y: 74, z: 32, face: 'right' },
    { x: 198, y: 74, z: 75, face: 'right' },
    { x: 59, y: 74, z: 32, face: 'right' },
    { x: 59, y: 74, z: 75, face: 'right' },
    { x: 164, y: 74, z: 32, face: 'left' },
    { x: 164, y: 74, z: 75, face: 'left' },
  ];
  for (const lm of lanternMounts) {
    const anchorX = lm.x < 112 ? (lm.x < 40 ? 28 : 56) : (lm.x < 180 ? 167 : 195);
    clampBox(g, Math.min(lm.x, anchorX), lm.y, lm.z, Math.max(lm.x, anchorX), lm.y + 1, lm.z, P.ironDark, 'forged_metal');
    addForgeLantern(g, lm.x, lm.y, lm.z, P, glassSpecs, lm.face);
  }

  // Oxidized verdigris bronze guild plaques on outer tower plinths
  for (const [px, pz] of [[42, 9], [42, 98], [181, 9], [181, 98]]) {
    clampBox(g, px - 5, 44, pz, px + 5, 48, pz, P.verdigris, 'forged_metal');
    clampBox(g, px - 4, 45, pz, px + 4, 47, pz, P.bronzeBright, 'forged_metal');
  }

  // Weathered Copperanvil heraldic banners suspended from the 4 basalt tower crowns
  for (const [tx, tz, idx] of [
    [42, 7.2, 0],
    [42, 99.8, 1],
    [181, 7.2, 2],
    [181, 99.8, 3],
  ]) {
    clothSpecs.push({
      pos: [tx, 86, tz],
      size: [0.56, 1.38],
      tint: idx % 2 === 0 ? P.bannerRed : P.bannerGold,
      pin: 'top',
      amplitude: 0.045,
    });
  }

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

  const h = finish(entryId, g, ctx, {
    facadePlan,
    interiorMeta,
    glassPanes,
    clothParts,
    groundOffsetY: 0,
  });
  h.interactionSockets = interactionSockets;
  h.furnishingMeta = furnishingMeta;
  h.atomicSpec = atomicSpec;
  h.kineticParts = kineticParts;
  h.fluidContainers = fluidContainers;
  h.roomKit = roomKit;
  return h;
}

export default Object.freeze({
  entryId,
  facadePlan,
  interiorMeta,
  spec,
  build,
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_ironchain_bridge_entry',
    role: 'entry',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 4.5 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 3.4 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 4.9 }) }),
  }),
  Object.freeze({
    id: 'sock_ironchain_bridge_station',
    role: 'station',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.7 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.9, z: 0.9 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 2.1 }) }),
  }),
]);

export const furnishingMeta = Object.freeze({
  category: 'building',
  functionalSlotType: 'workbench_anvil',
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'ironchain_slab_bridge_station',
      kind: 'station',
      domain: 'slab_bridge',
      socket: 'sock_ironchain_bridge_station',
      at: Object.freeze([0, 0.9, 0.9]),
    }),
  ]),
});

export const kineticParts = Object.freeze([]);

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'under_span_gorge_channel',
    closedShell: true,
    initialMass: 0,
    shape: 'dry_stone_bridge_channel',
    floorY: 0.1875,
    rimY: 1.125,
  }),
]);

export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[14,8,8],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"bridge_granite_roadway","floorId":0,"kind":"hall","x":0,"z":0,"hx":4.5,"hz":2.4,"floorY":0,"ceiling":3.5}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"bridge_granite_roadway"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"bridge_granite_roadway","floorId":0,"kind":"hall","x":-2.0425,"z":0,"hx":2.4575,"hz":2.4,"floorY":0,"ceiling":3.5},{"roomId":"bridge_granite_roadway_alcove","floorId":0,"floorY":0,"ceiling":3.5,"kind":"alcove","x":2.5825,"z":0,"hx":1.9175,"hz":2.4}],"connectors":[{"id":"door_alt_bridge_granite_roadway_alcove","kind":"doorway","from":"bridge_granite_roadway","to":"bridge_granite_roadway_alcove","points":[[-0.568,0,0],[1.432,0,0]]}],"targets":[{"id":"primary_focus","kind":"room","at":[-2.0425,0,0]},{"id":"bridge_granite_roadway_alcove_target","kind":"room","at":[2.5825,0,0]}],"parts":[{"id":"finish_trim","roomId":"bridge_granite_roadway"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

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
