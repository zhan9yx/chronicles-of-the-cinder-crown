/**
 * @file src/content/packs/settlement_layouts/living_town_streets_and_squares/la20_locust_shade_court.js
 * Skill 15 Mastercraft standalone building module for LA20 Living Town Streets and Squares:
 * `c8_str_locust_shade_court` (老槐纳凉坪 / Old Locust Tree Shade Tea-Court).
 *
 * Neighborhood flagstone tea-court architecture:
 * - Grounded stepped bluestone courtyard plinth at y = 0 with radial flagstone walkways.
 * - Gnarled old scholar/locust tree rising from a carved octagonal stone tree-well planter
 *   bench at the courtyard center, spreading multi-tiered green foliage and cream blossoms.
 * - Low bluestone and blue-brick perimeter walls with openwork terracotta lattice medallions,
 *   four arched entry gateways with stone voussoirs and grey-tile pitched caps, and four
 *   corner stone-and-timber lantern piers (`emissive_glass`).
 * - Carved timber pergola colonnades with fretwork lattice screens along the north, west,
 *   and east flanks, a north tea-counter alcove, four stone Go/chess table sets with drum
 *   stools, and fluttering linen and indigo cloth shade awnings (`clothParts`).
 */

import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';
import { finish, grid, paint, strand } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c8_str_locust_shade_court';

const VOXEL_SIZE = 1 / 16; // 0.0625m
const DIM_X = 216; // 13.50m
const DIM_Y = 144; // 9.00m
const DIM_Z = 200; // 12.50m

export const facadePlan = Object.freeze({
  a: 14,
  b: 202,
  c: 14,
  d: 186,
  grade: 6,
  plate: 68,
});

const DECK_Y = facadePlan.grade; // 6 -> 0.375m flagstone pavement
const WALL_TOP_Y = 32; // 2.00m perimeter wall tile coping
const PERGOLA_TOP_Y = 66; // 4.125m timber pergola trellis eaves
const TREE_CX = 108;
const TREE_CZ = 100;

const r3 = (n) => Number(n.toFixed(3));
const r4 = (n) => Number(n.toFixed(4));

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  storyHeightsMeters: Object.freeze([
    r3((PERGOLA_TOP_Y - DECK_Y) * VOXEL_SIZE),
  ]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'central_locust_tea_courtyard',
      name: '老槐树下青石纳凉中庭',
      floor: 1,
      floorYMeters: r3(DECK_Y * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 44, x1: 172, y0: DECK_Y + 1, y1: 112, z0: 44, z1: 178 }),
      walkable: true,
    }),
    Object.freeze({
      id: 'north_tea_pergola_gallery',
      name: '北侧茶摊木架长廊',
      floor: 1,
      floorYMeters: r3(DECK_Y * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 20, x1: 196, y0: DECK_Y + 1, y1: PERGOLA_TOP_Y - 4, z0: 18, z1: 44 }),
      walkable: true,
    }),
    Object.freeze({
      id: 'west_chess_pergola_gallery',
      name: '西侧花格木廊歇席',
      floor: 1,
      floorYMeters: r3(DECK_Y * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 18, x1: 44, y0: DECK_Y + 1, y1: PERGOLA_TOP_Y - 4, z0: 44, z1: 178 }),
      walkable: true,
    }),
    Object.freeze({
      id: 'east_chess_pergola_gallery',
      name: '东侧花格木廊歇席',
      floor: 1,
      floorYMeters: r3(DECK_Y * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 172, x1: 198, y0: DECK_Y + 1, y1: PERGOLA_TOP_Y - 4, z0: 44, z1: 178 }),
      walkable: true,
    }),
  ]),
  stairs: Object.freeze([]),
  doors: Object.freeze([
    Object.freeze({
      id: 'south_main_arched_gateway',
      face: 'front',
      floor: 1,
      clearWidthMeters: r3(36 * VOXEL_SIZE),
      clearHeightMeters: r3(42 * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 90, x1: 125, y0: DECK_Y + 1, y1: DECK_Y + 42, z0: 180, z1: 192 }),
    }),
    Object.freeze({
      id: 'north_rear_arched_gateway',
      face: 'rear',
      floor: 1,
      clearWidthMeters: r3(28 * VOXEL_SIZE),
      clearHeightMeters: r3(38 * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 94, x1: 121, y0: DECK_Y + 1, y1: DECK_Y + 38, z0: 10, z1: 20 }),
    }),
    Object.freeze({
      id: 'west_lane_arched_gateway',
      face: 'left',
      floor: 1,
      clearWidthMeters: r3(28 * VOXEL_SIZE),
      clearHeightMeters: r3(38 * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 10, x1: 20, y0: DECK_Y + 1, y1: DECK_Y + 38, z0: 86, z1: 113 }),
    }),
    Object.freeze({
      id: 'east_lane_arched_gateway',
      face: 'right',
      floor: 1,
      clearWidthMeters: r3(28 * VOXEL_SIZE),
      clearHeightMeters: r3(38 * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 196, x1: 206, y0: DECK_Y + 1, y1: DECK_Y + 38, z0: 86, z1: 113 }),
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '老槐纳凉坪',
  nameZh: '老槐纳凉坪',
  nameEn: 'Old Locust Tree Shade Tea-Court',
  lore: '坊巷青石纳凉小坪，正中八角雕石树池托起枝干虬曲的百年老槐，四周绕以透花砖矮墙、四向石拱门楼、雕花木构凉廊、石棋桌凳与随风微拂的素麻遮阳布幔。',
  category: 'building',
  archetype: 'SettlementLayoutPlannerBase',
  baseClass: 'SettlementLayoutPlannerBase',
  polityId: 'kingdom_central_highway',
  stories: 1,
  footprintW: r3(208 * VOXEL_SIZE),
  footprintD: r3(192 * VOXEL_SIZE),
  wallHeightM: r3(PERGOLA_TOP_Y * VOXEL_SIZE),
  totalHeightM: r3(136 * VOXEL_SIZE),
  roofStyle: 'open_timber_pergola_and_tile_gateways',
  massingTopology: 'walled_shade_courtyard_with_central_locust_tree',
  signatureFeature: 'gnarled_old_locust_tree_octagonal_treewell_and_lattice_pergolas',
  voxelSize: VOXEL_SIZE,
  voxelSizeMeters: VOXEL_SIZE,
  gridDims: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
  tags: Object.freeze(['street_scene', 'courtyard', 'tea_court', 'locust_tree', 'neighborhood_square']),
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

function addCornerLanternPier(g, cx, cz, P) {
  // Stepped stone pier base (y = 6..36)
  clampBox(g, cx - 5, DECK_Y + 1, cz - 5, cx + 5, 12, cz + 5, P.bluestoneDark);
  clampBox(g, cx - 4, 13, cz - 4, cx + 4, 34, cz + 4, P.limestoneQuoin);
  clampBox(g, cx - 5, 33, cz - 5, cx + 5, 36, cz + 5, P.limestoneBright);
  // Carved timber lantern post & warm glowing courtyard lantern (y = 37..64)
  clampBox(g, cx - 2, 37, cz - 2, cx + 2, 48, cz + 2, P.cedarDarkFlat);
  clampBox(g, cx - 4, 48, cz - 4, cx + 4, 49, cz + 4, P.cedarWarmFlat);
  clampBox(g, cx - 3, 50, cz - 3, cx + 3, 58, cz + 3, P.lanternGlow, 'emissive_glass');
  for (const dx of [-3, 3]) {
    for (const dz of [-3, 3]) {
      clampBox(g, cx + dx, 50, cz + dz, cx + dx, 58, cz + dz, P.cedarDarkFlat);
    }
  }
  // Mini grey-tile pyramidal lantern cap & bronze finial (y = 59..68)
  clampBox(g, cx - 6, 59, cz - 6, cx + 6, 61, cz + 6, P.greyTileFlat);
  clampBox(g, cx - 4, 62, cz - 4, cx + 4, 63, cz + 4, P.greyTileDark);
  clampBox(g, cx - 2, 64, cz - 2, cx + 2, 65, cz + 2, P.greyTileFlat);
  clampBox(g, cx - 1, 66, cz - 1, cx + 1, 68, cz + 1, P.bronze, 'forged_metal');
}

function addArchedGateway(g, stamp, face, plane, uCenter, halfClearW, archSpring, P) {
  const side = face === 'left' || face === 'right';
  const sign = face === 'left' || face === 'rear' ? -1 : 1;
  const u0 = uCenter - halfClearW;
  const u1 = uCenter + halfClearW;

  // Build tall stone gateway piers flanking the portal (y = 6..56)
  steppedPier(stamp, {
    center: u0 - 4,
    base: DECK_Y,
    spring: 56,
    half: 4,
    stone: P.limestoneQuoin,
    trim: P.limestoneBright,
  });
  steppedPier(stamp, {
    center: u1 + 4,
    base: DECK_Y,
    spring: 56,
    half: 4,
    stone: P.limestoneQuoin,
    trim: P.limestoneBright,
  });

  // Clear open walkable archway passage
  const c0 = side ? [plane + sign * -8, DECK_Y + 1, u0] : [u0, DECK_Y + 1, plane + sign * -8];
  const c1 = side ? [plane + sign * 8, archSpring + halfClearW, u1] : [u1, archSpring + halfClearW, plane + sign * 8];
  g.clearBox(
    Math.min(c0[0], c1[0]),
    Math.min(c0[1], c1[1]),
    Math.min(c0[2], c1[2]),
    Math.max(c0[0], c1[0]),
    Math.max(c0[1], c1[1]),
    Math.max(c0[2], c1[2])
  );

  // Projecting limestone arch ring over gateway opening
  archRing(stamp, {
    center: uCenter,
    spring: archSpring,
    radius: halfClearW,
    thickness: 4,
    depth: 5,
    stone: P.limestoneQuoin,
    joint: P.mortarJoint,
    key: P.terracottaFlat,
  });

  // Timber lintel beam, carved signboard plaque & pitched grey-tile gateway roof (y = 54..68)
  const topY = Math.max(54, archSpring + halfClearW + 3);
  stamp(u0 - 8, topY - 2, -4, u1 + 8, topY, 4, P.cedarDarkFlat);
  // Carved timber plaque in the center of the gateway lintel
  stamp(uCenter - 9, topY - 4, 2, uCenter + 9, topY + 2, 5, P.cedarDarkFlat);
  stamp(uCenter - 7, topY - 3, 5, uCenter + 7, topY + 1, 5, P.bronze, 'forged_metal');
  // Stepped grey-tile pitched gatehouse roof cap
  for (let step = 0; step <= 6; step += 1) {
    const dSpan = Math.max(1, 7 - step);
    stamp(u0 - 10 + step, topY + 1 + step, -dSpan, u1 + 10 - step, topY + 1 + step, dSpan, step % 2 === 0 ? P.greyTileFlat : P.greyTileDark);
  }
  stamp(u0 - 4, topY + 8, -1, u1 + 4, topY + 9, 1, P.terracottaFlat);
}

function addLatticeWallBay(g, stamp, face, plane, uCenter, halfW, P) {
  const side = face === 'left' || face === 'right';
  const sign = face === 'left' || face === 'rear' ? -1 : 1;
  const u0 = uCenter - halfW;
  const u1 = uCenter + halfW;

  // Lower rusticated bluestone dado & upper terracotta drip course
  stamp(u0, DECK_Y + 1, 1, u1, 12, 3, P.bluestoneDark);
  stamp(u0, 13, 1, u1, 14, 4, P.limestoneQuoin);
  stamp(u0, 29, 1, u1, 30, 4, P.limestoneBright);
  // Projecting grey clay-tile coping crest along the wall top
  stamp(u0 - 1, 31, -4, u1 + 1, 32, 4, P.greyTileFlat);
  stamp(u0, 33, -2, u1, 34, 2, P.greyTileDark);

  // Openwork terracotta lattice window aperture cut through the blue-brick wall (y = 16..27)
  const lu0 = uCenter - Math.min(8, halfW - 3);
  const lu1 = uCenter + Math.min(8, halfW - 3);
  const c0 = side ? [plane + sign * -6, 16, lu0] : [lu0, 16, plane + sign * -6];
  const c1 = side ? [plane + sign * 3, 27, lu1] : [lu1, 27, plane + sign * 3];
  g.clearBox(
    Math.min(c0[0], c1[0]),
    Math.min(c0[1], c1[1]),
    Math.min(c0[2], c1[2]),
    Math.max(c0[0], c1[0]),
    Math.max(c0[1], c1[1]),
    Math.max(c0[2], c1[2])
  );
  // Stone frame around lattice window + geometric terracotta lattice bars inside
  stamp(lu0 - 1, 15, -2, lu1 + 1, 16, 3, P.limestoneQuoin);
  stamp(lu0 - 1, 27, -2, lu1 + 1, 28, 3, P.limestoneQuoin);
  stamp(lu0 - 1, 16, -2, lu0, 27, 3, P.limestoneQuoin);
  stamp(lu1, 16, -2, lu1 + 1, 27, 3, P.limestoneQuoin);
  stamp(uCenter - 1, 16, -1, uCenter + 1, 27, 1, P.terracottaFlat);
  stamp(lu0, 21, -1, lu1, 22, 1, P.terracottaFlat);
  for (const du of [-5, 5]) {
    if (uCenter + du > lu0 + 1 && uCenter + du < lu1 - 1) {
      stamp(uCenter + du, 17, -1, uCenter + du, 26, 1, P.terracottaFlat);
    }
  }
}

function addGoTableSet(g, cx, cz, P, withTeapot = false) {
  // Carved stone table pedestal & square/octagonal Go board slab (y = 7..19)
  clampBox(g, cx - 3, DECK_Y + 1, cz - 3, cx + 3, DECK_Y + 3, cz + 3, P.bluestoneDark);
  clampBox(g, cx - 2, DECK_Y + 4, cz - 2, cx + 2, DECK_Y + 11, cz + 2, P.limestoneQuoin);
  clampBox(g, cx - 7, DECK_Y + 12, cz - 7, cx + 7, DECK_Y + 14, cz + 7, P.limestoneBright);
  // Inlaid wooden Go/chess board with black & white stones
  clampBox(g, cx - 4, DECK_Y + 15, cz - 4, cx + 4, DECK_Y + 15, cz + 4, P.cedarLightFlat);
  clampBox(g, cx - 2, DECK_Y + 16, cz - 2, cx - 2, DECK_Y + 16, cz - 2, P.ironDark);
  clampBox(g, cx + 1, DECK_Y + 16, cz - 1, cx + 1, DECK_Y + 16, cz - 1, P.blossomCream);
  clampBox(g, cx - 1, DECK_Y + 16, cz + 2, cx - 1, DECK_Y + 16, cz + 2, P.ironDark);
  if (withTeapot) {
    clampBox(g, cx + 4, DECK_Y + 15, cz + 3, cx + 6, DECK_Y + 17, cz + 5, P.celadon);
    clampBox(g, cx + 5, DECK_Y + 18, cz + 4, cx + 5, DECK_Y + 18, cz + 4, P.bronze, 'forged_metal');
  }
  // Four carved stone drum stools around the table
  for (const [dx, dz] of [[0, -12], [0, 12], [-12, 0], [12, 0]]) {
    clampBox(g, cx + dx - 3, DECK_Y + 1, cz + dz - 3, cx + dx + 3, DECK_Y + 8, cz + dz + 3, P.limestoneQuoin);
    clampBox(g, cx + dx - 2, DECK_Y + 9, cz + dz - 2, cx + dx + 2, DECK_Y + 9, cz + dz + 2, P.limestoneBright);
  }
}


export const kineticParts = Object.freeze([]);

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'locust_court_tea_station',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.375, z: 5.5 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.375, z: 4.25 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.375, z: 5.5 }) }),
  }),
]);

export const furnishingMeta = Object.freeze({
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'locust_court_tea_rest',
      kind: 'station',
      domain: 'rest',
      socket: 'locust_court_tea_station',
      at: Object.freeze([0, 0.375, 4.25]),
    }),
  ]),
});

export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[13,8.5,12],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[0,0.375,0.625],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_timber","trim_weathered"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"central_locust_tea_courtyard","floorId":0,"kind":"courtyard","x":0,"z":0.625,"hx":4,"hz":4.1875,"floorY":0.375,"ceiling":6.5625},{"roomId":"north_tea_pergola_gallery","floorId":0,"kind":"gallery","x":0,"z":-4.25,"hx":5.5,"hz":0.8125,"floorY":0.375,"ceiling":3.5},{"roomId":"west_chess_pergola_gallery","floorId":0,"kind":"gallery","x":-4.8125,"z":0.625,"hx":0.8125,"hz":4.1875,"floorY":0.375,"ceiling":3.5},{"roomId":"east_chess_pergola_gallery","floorId":0,"kind":"gallery","x":4.8125,"z":0.625,"hx":0.8125,"hz":4.1875,"floorY":0.375,"ceiling":3.5}],"connectors":[{"id":"arch_north_gallery","kind":"door","from":"central_locust_tea_courtyard","to":"north_tea_pergola_gallery","points":[[0,0.375,-2.5],[0,0.375,-4.25]]},{"id":"arch_west_gallery","kind":"door","from":"central_locust_tea_courtyard","to":"west_chess_pergola_gallery","points":[[-3,0.375,0.625],[-4.8125,0.375,0.625]]},{"id":"arch_east_gallery","kind":"door","from":"central_locust_tea_courtyard","to":"east_chess_pergola_gallery","points":[[3,0.375,0.625],[4.8125,0.375,0.625]]}],"targets":[{"id":"courtyard_focus","kind":"room","at":[0,0.375,0.625]},{"id":"north_gallery_focus","kind":"room","at":[0,0.375,-4.25]},{"id":"west_gallery_focus","kind":"room","at":[-4.8125,0.375,0.625]},{"id":"east_gallery_focus","kind":"room","at":[4.8125,0.375,0.625]}],"parts":[{"id":"finish_trim","roomId":"central_locust_tea_courtyard"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"central_locust_tea_courtyard","floorId":0,"kind":"courtyard","x":0,"z":0.625,"hx":4,"hz":4.1875,"floorY":0.375,"ceiling":6.5625},{"roomId":"north_tea_pergola_gallery","floorId":0,"kind":"gallery","x":0,"z":-4.25,"hx":5.5,"hz":0.8125,"floorY":0.375,"ceiling":3.5},{"roomId":"west_chess_pergola_gallery","floorId":0,"kind":"gallery","x":4.8125,"z":0.625,"hx":0.8125,"hz":4.1875,"floorY":0.375,"ceiling":3.5},{"roomId":"east_chess_pergola_gallery","floorId":0,"kind":"gallery","x":-4.8125,"z":0.625,"hx":0.8125,"hz":4.1875,"floorY":0.375,"ceiling":3.5}],"connectors":[{"id":"arch_north_gallery_alt","kind":"door","from":"central_locust_tea_courtyard","to":"north_tea_pergola_gallery","points":[[0,0.375,-2.5],[0,0.375,-4.25]]},{"id":"arch_west_gallery_alt","kind":"door","from":"central_locust_tea_courtyard","to":"west_chess_pergola_gallery","points":[[3,0.375,0.625],[4.8125,0.375,0.625]]},{"id":"arch_east_gallery_alt","kind":"door","from":"central_locust_tea_courtyard","to":"east_chess_pergola_gallery","points":[[-3,0.375,0.625],[-4.8125,0.375,0.625]]}],"targets":[{"id":"courtyard_focus","kind":"room","at":[0,0.375,0.625]},{"id":"north_gallery_focus","kind":"room","at":[0,0.375,-4.25]},{"id":"west_gallery_focus","kind":"room","at":[4.8125,0.375,0.625]},{"id":"east_gallery_focus","kind":"room","at":[-4.8125,0.375,0.625]}],"parts":[{"id":"finish_trim","roomId":"central_locust_tea_courtyard"}]},{"id":"trim_timber","kind":"wall","material":"timber"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

function _buildRoomKitBase(ctx = {}) {
  const g = grid(DIM_X, DIM_Y, DIM_Z, VOXEL_SIZE);
  const { a, b, c, d } = facadePlan;

  const P = {
    bluestoneDark: coarsePaint('ashlar', 0x52575e, 4),
    bluestoneMid: coarsePaint('ashlar', 0x737982, 4),
    flagstoneWarm: coarsePaint('ashlar', 0x999284, 4),
    flagstoneLight: coarsePaint('ashlar', 0xb5ae9e, 4),
    blueBrick: coarsePaint('ashlar', 0x626b75, 4),
    limestoneQuoin: 0xc2b9a5,
    limestoneBright: 0xdfd7c5,
    mortarJoint: 0x69645a,
    greyTileFlat: 0x454d57,
    greyTileDark: 0x333940,
    terracottaFlat: 0xb8583c,
    cedarDark: coarsePaint('timber', 0x4d311f, 4),
    cedarDarkFlat: 0x4d311f,
    cedarWarm: coarsePaint('timber', 0x7a4f30, 4),
    cedarWarmFlat: 0x7a4f30,
    cedarLightFlat: 0xa67449,
    barkDark: coarsePaint('timber', 0x3f2d21, 4),
    barkMid: coarsePaint('timber', 0x594232, 4),
    soilDark: coarsePaint('ashlar', 0x4b3b2c, 4),
    leafDeep: 0x2d5932,
    leafMid: 0x3e753e,
    leafBright: 0x5d964c,
    blossomCream: 0xf0ebd4,
    celadon: 0x7ba89b,
    ironDark: 0x2a3036,
    bronze: 0xc99642,
    lanternGlow: 0xffe59c,
    stoveGlow: 0xff702b,
    awningLinen: 0xefe7d3,
    awningIndigo: 0x2b5073,
    awningCrimson: 0x9c322e,
  };

  const clothSpecs = [];

  // =========================================================================
  // 1. GROUNDED STEPPED FLAGSTONE COURTYARD PLINTH (y = 0..6)
  // =========================================================================
  // Broad grounded bluestone apron spanning x = 4..211 (208 vx), z = 4..195 (192 vx)
  clampBox(g, 4, 0, 4, 211, 3, 195, P.bluestoneDark);
  clampBox(g, 8, 4, 8, 207, DECK_Y, 191, P.bluestoneMid);
  // Inner warm flagstone courtyard paving pattern
  for (let z = c + 4; z <= d - 4; z += 12) {
    for (let x = a + 4; x <= b - 4; x += 12) {
      const alt = ((Math.floor(x / 12) + Math.floor(z / 12)) % 2) === 0;
      clampBox(g, x, DECK_Y, z, Math.min(b - 4, x + 11), DECK_Y, Math.min(d - 4, z + 11), alt ? P.flagstoneWarm : P.flagstoneLight);
    }
  }
  // Cross-axial dressed stone walkways connecting all 4 arched gateways to the center tree-well
  clampBox(g, TREE_CX - 14, DECK_Y, 8, TREE_CX + 14, DECK_Y, 191, P.limestoneQuoin);
  clampBox(g, 8, DECK_Y, TREE_CZ - 12, 207, DECK_Y, TREE_CZ + 12, P.limestoneQuoin);

  // =========================================================================
  // 2. LOW PERIMETER WALLS, OPENWORK LATTICE BAYS, ARCHED GATEWAYS & LANTERN PIERS
  // =========================================================================
  // Solid blue-brick base perimeter walls along all 4 sides (y = 6..30, thickness = 5 voxels)
  clampBox(g, a, DECK_Y + 1, c, b, 30, c + 4, P.blueBrick);
  clampBox(g, a, DECK_Y + 1, d - 4, b, 30, d, P.blueBrick);
  clampBox(g, a, DECK_Y + 1, c, a + 4, 30, d, P.blueBrick);
  clampBox(g, b - 4, DECK_Y + 1, c, b, 30, d, P.blueBrick);

  const fFront = wallFrame(g, 'front', d);
  const fRear = wallFrame(g, 'rear', c);
  const fLeft = wallFrame(g, 'left', a);
  const fRight = wallFrame(g, 'right', b);

  // Front (South) & Rear (North) perimeter bays + pilasters + central arched gateways
  for (const [stamp, face, plane, gateHalfW, gateSpring] of [
    [fFront, 'front', d, 18, 30],
    [fRear, 'rear', c, 14, 30],
  ]) {
    for (const px of [38, 64, 152, 178]) {
      steppedPier(stamp, { center: px, base: DECK_Y, spring: 32, half: 3, stone: P.limestoneQuoin, trim: P.limestoneBright });
    }
    for (const [bx, hw] of [[26, 8], [51, 9], [77, 8], [139, 8], [165, 9], [190, 8]]) {
      addLatticeWallBay(g, stamp, face, plane, bx, hw, P);
    }
    addArchedGateway(g, stamp, face, plane, TREE_CX, gateHalfW, gateSpring, P);
  }

  // Left (West) & Right (East) perimeter bays + pilasters + central arched gateways
  for (const [stamp, face, plane] of [
    [fLeft, 'left', a],
    [fRight, 'right', b],
  ]) {
    for (const pz of [38, 62, 138, 162]) {
      steppedPier(stamp, { center: pz, base: DECK_Y, spring: 32, half: 3, stone: P.limestoneQuoin, trim: P.limestoneBright });
    }
    for (const [bz, hw] of [[26, 8], [50, 8], [73, 7], [127, 7], [150, 8], [174, 8]]) {
      addLatticeWallBay(g, stamp, face, plane, bz, hw, P);
    }
    addArchedGateway(g, stamp, face, plane, TREE_CZ, 14, 30, P);
  }

  // Four corner stone-and-timber lantern piers anchoring the courtyard corners
  for (const [cx, cz] of [[a + 2, c + 2], [b - 2, c + 2], [a + 2, d - 2], [b - 2, d - 2]]) {
    addCornerLanternPier(g, cx, cz, P);
  }

  // =========================================================================
  // 3. CARVED TIMBER PERGOLA COLONNADES & LATTICE SCREENS (NORTH, WEST, EAST, SOUTH)
  // =========================================================================
  // North pergola colonnade (x = 18..198, z = 18..42, y = 7..66)
  for (const px of [24, 52, 80, 136, 164, 192]) {
    for (const pz of [20, 40]) {
      clampBox(g, px - 2, DECK_Y + 1, pz - 2, px + 2, 11, pz + 2, P.limestoneQuoin);
      clampBox(g, px - 1, 12, pz - 1, px + 1, PERGOLA_TOP_Y - 4, pz + 1, P.cedarDarkFlat);
      clampBox(g, px - 2, 56, pz - 2, px + 2, 58, pz + 2, P.cedarWarmFlat);
    }
    // Cross tie-beam & decorative carved knee brackets
    clampBox(g, px - 1, 58, 18, px + 1, 61, 44, P.cedarDarkFlat);
  }
  // Longitudinal pergola beams & overhead trellis rafters along North
  clampBox(g, 18, 60, 19, 198, 62, 21, P.cedarDarkFlat);
  clampBox(g, 18, 60, 39, 198, 62, 41, P.cedarDarkFlat);
  for (let rx = 20; rx <= 196; rx += 7) {
    if (rx > 90 && rx < 126) continue; // Keep north gateway roof clear
    clampBox(g, rx, 63, 16, rx + 2, 65, 44, P.cedarWarmFlat);
  }
  // Carved fretwork timber lattice screens along upper back of North pergola (y = 35..58)
  for (const [sx0, sx1] of [[26, 80], [136, 190]]) {
    clampBox(g, sx0, 35, 16, sx1, 36, 17, P.cedarDarkFlat);
    clampBox(g, sx0, 57, 16, sx1, 58, 17, P.cedarDarkFlat);
    for (let x = sx0; x <= sx1; x += 6) {
      clampBox(g, x, 35, 16, x + 1, 58, 17, P.cedarWarmFlat);
    }
    for (const ly of [42, 50]) {
      clampBox(g, sx0, ly, 16, sx1, ly + 1, 17, P.cedarLightFlat);
    }
  }

  // West & East pergola colonnades (x = 18..42 and x = 174..198, z = 44..176)
  for (const [xOuter, xInner] of [[20, 40], [196, 176]]) {
    const xMin = Math.min(xOuter, xInner);
    const xMax = Math.max(xOuter, xInner);
    for (const pz of [52, 76, 124, 148, 172]) {
      for (const px of [xOuter, xInner]) {
        clampBox(g, px - 2, DECK_Y + 1, pz - 2, px + 2, 11, pz + 2, P.limestoneQuoin);
        clampBox(g, px - 1, 12, pz - 1, px + 1, PERGOLA_TOP_Y - 4, pz + 1, P.cedarDarkFlat);
      }
      clampBox(g, xMin - 2, 58, pz - 1, xMax + 2, 61, pz + 1, P.cedarDarkFlat);
    }
    clampBox(g, xOuter - 1, 60, 42, xOuter + 1, 62, 178, P.cedarDarkFlat);
    clampBox(g, xInner - 1, 60, 42, xInner + 1, 62, 178, P.cedarDarkFlat);
    for (let rz = 46; rz <= 174; rz += 7) {
      if (rz > 82 && rz < 118) continue; // Keep side gateway roofs clear
      clampBox(g, xMin - 3, 63, rz, xMax + 3, 65, rz + 2, P.cedarWarmFlat);
    }
    // Carved timber lattice screens along upper West & East flanks (y = 35..58)
    const wallX = xOuter === 20 ? 16 : 200;
    for (const [sz0, sz1] of [[44, 78], [122, 172]]) {
      clampBox(g, wallX, 35, sz0, wallX + 1, 36, sz1, P.cedarDarkFlat);
      clampBox(g, wallX, 57, sz0, wallX + 1, 58, sz1, P.cedarDarkFlat);
      for (let z = sz0; z <= sz1; z += 6) {
        clampBox(g, wallX, 35, z, wallX + 1, 58, z + 1, P.cedarWarmFlat);
      }
      for (const ly of [42, 50]) {
        clampBox(g, wallX, ly, sz0, wallX + 1, ly + 1, sz1, P.cedarLightFlat);
      }
    }
  }

  // South flanking pergola sun-trellises beside the main South arched gateway (x = 26..80 and 136..190)
  for (const [sx0, sx1] of [[26, 80], [136, 190]]) {
    for (const px of [sx0 + 2, Math.round((sx0 + sx1) * 0.5), sx1 - 2]) {
      clampBox(g, px - 1, 32, d - 3, px + 1, 58, d - 1, P.cedarDarkFlat);
      clampBox(g, px - 1, 12, d - 18, px + 1, 58, d - 16, P.cedarDarkFlat);
      clampBox(g, px - 2, DECK_Y + 1, d - 19, px + 2, 11, d - 15, P.limestoneQuoin);
      clampBox(g, px - 1, 58, d - 20, px + 1, 61, d + 1, P.cedarDarkFlat);
    }
    clampBox(g, sx0, 60, d - 3, sx1, 62, d - 1, P.cedarDarkFlat);
    clampBox(g, sx0, 60, d - 18, sx1, 62, d - 16, P.cedarDarkFlat);
    for (let rx = sx0; rx <= sx1; rx += 7) {
      clampBox(g, rx, 63, d - 20, rx + 2, 65, d + 2, P.cedarWarmFlat);
    }
    // Upper decorative south timber lattice frieze (y = 44..57)
    clampBox(g, sx0, 44, d - 2, sx1, 45, d - 1, P.cedarLightFlat);
    for (let x = sx0; x <= sx1; x += 6) {
      clampBox(g, x, 44, d - 2, x + 1, 57, d - 1, P.cedarWarmFlat);
    }
  }

  // =========================================================================
  // 4. CARVED OCTAGONAL STONE TREE-WELL PLANTER BENCH & GNARLED OLD LOCUST TREE
  // =========================================================================
  // Carved octagonal stone tree-well bench centered at (TREE_CX = 108, TREE_CZ = 100)
  for (let dz = -26; dz <= 26; dz += 1) {
    for (let dx = -26; dx <= 26; dx += 1) {
      const octDist = Math.max(Math.abs(dx), Math.abs(dz), (Math.abs(dx) + Math.abs(dz)) * 0.7071);
      if (octDist <= 25.5 && octDist >= 17.5) {
        // Carved stone bench wall & overhanging limestone seat coping
        clampBox(g, TREE_CX + dx, DECK_Y + 1, TREE_CZ + dz, TREE_CX + dx, 13, TREE_CZ + dz, P.limestoneQuoin);
        if (octDist <= 25.5 && octDist >= 16.5) {
          clampBox(g, TREE_CX + dx, 14, TREE_CZ + dz, TREE_CX + dx, 15, TREE_CZ + dz, P.limestoneBright);
        }
      } else if (octDist < 17.5) {
        // Rich dark earth bed inside the tree-well rising gently toward the root flare
        const moundH = 12 + Math.round(Math.max(0, 1 - octDist / 16) * 4);
        clampBox(g, TREE_CX + dx, DECK_Y + 1, TREE_CZ + dz, TREE_CX + dx, moundH, TREE_CZ + dz, P.soilDark);
      }
    }
  }

  // Gnarled Old Scholar / Locust Tree Trunk, Flared Roots & Sweeping Boughs (y = 14..135)
  // Buttress roots gripping the soil mound
  const roots = [
    [[TREE_CX - 12, 13, TREE_CZ - 8], [TREE_CX - 6, 19, TREE_CZ - 4], [TREE_CX - 2, 26, TREE_CZ - 1]],
    [[TREE_CX + 13, 13, TREE_CZ - 6], [TREE_CX + 6, 20, TREE_CZ - 2], [TREE_CX + 2, 27, TREE_CZ]],
    [[TREE_CX - 10, 13, TREE_CZ + 11], [TREE_CX - 5, 19, TREE_CZ + 5], [TREE_CX - 1, 26, TREE_CZ + 2]],
    [[TREE_CX + 11, 13, TREE_CZ + 10], [TREE_CX + 5, 20, TREE_CZ + 4], [TREE_CX + 2, 28, TREE_CZ + 1]],
  ];
  for (const pts of roots) {
    strand(g, pts, P.barkDark, 2.8);
  }
  // Thick twisted primary trunk rising from y = 16 to y = 60
  strand(g, [
    [TREE_CX, 16, TREE_CZ],
    [TREE_CX - 3, 28, TREE_CZ + 2],
    [TREE_CX + 2, 42, TREE_CZ - 2],
    [TREE_CX - 1, 56, TREE_CZ + 1],
  ], P.barkDark, 6.2);
  strand(g, [
    [TREE_CX + 2, 18, TREE_CZ + 1],
    [TREE_CX - 1, 32, TREE_CZ + 3],
    [TREE_CX + 3, 48, TREE_CZ - 1],
  ], P.barkMid, 4.4);

  // Five sweeping gnarled boughs arching over the tea-court quadrants
  const boughs = [
    [[TREE_CX - 1, 52, TREE_CZ], [TREE_CX - 22, 68, TREE_CZ - 18], [TREE_CX - 44, 82, TREE_CZ - 32]],
    [[TREE_CX + 1, 54, TREE_CZ - 1], [TREE_CX + 24, 70, TREE_CZ - 20], [TREE_CX + 46, 86, TREE_CZ - 30]],
    [[TREE_CX - 2, 54, TREE_CZ + 2], [TREE_CX - 26, 70, TREE_CZ + 20], [TREE_CX - 48, 84, TREE_CZ + 34]],
    [[TREE_CX + 2, 55, TREE_CZ + 2], [TREE_CX + 24, 72, TREE_CZ + 22], [TREE_CX + 46, 86, TREE_CZ + 34]],
    [[TREE_CX, 56, TREE_CZ], [TREE_CX + 3, 80, TREE_CZ - 4], [TREE_CX - 2, 102, TREE_CZ + 3]],
  ];
  for (const pts of boughs) {
    strand(g, pts, P.barkDark, 3.2);
  }

  // Lush multi-tiered locust tree canopy clouds (y = 74..135) with cream locust blossoms
  const canopyClusters = [
    // Deep lower shade canopy
    [TREE_CX - 42, 86, TREE_CZ - 28, 22, 13, 20, P.leafDeep],
    [TREE_CX + 44, 88, TREE_CZ - 26, 22, 13, 20, P.leafDeep],
    [TREE_CX - 44, 88, TREE_CZ + 30, 23, 13, 20, P.leafDeep],
    [TREE_CX + 44, 90, TREE_CZ + 30, 23, 13, 20, P.leafDeep],
    [TREE_CX, 92, TREE_CZ - 38, 24, 14, 18, P.leafDeep],
    [TREE_CX, 92, TREE_CZ + 38, 24, 14, 18, P.leafDeep],
    // Mid-level rich emerald foliage dome
    [TREE_CX - 28, 100, TREE_CZ - 18, 24, 15, 22, P.leafMid],
    [TREE_CX + 28, 102, TREE_CZ - 16, 24, 15, 22, P.leafMid],
    [TREE_CX - 28, 102, TREE_CZ + 20, 24, 15, 22, P.leafMid],
    [TREE_CX + 28, 104, TREE_CZ + 20, 24, 15, 22, P.leafMid],
    [TREE_CX, 108, TREE_CZ, 30, 18, 28, P.leafMid],
    // Sunlit upper crown reaching y = 135
    [TREE_CX - 16, 118, TREE_CZ - 10, 18, 13, 18, P.leafBright],
    [TREE_CX + 18, 119, TREE_CZ + 8, 18, 13, 18, P.leafBright],
    [TREE_CX, 123, TREE_CZ, 22, 12, 20, P.leafBright],
  ];
  for (const [cx, cy, cz, rx, ry, rz, col] of canopyClusters) {
    g.ellipsoid(cx, cy, cz, rx, ry, rz, col);
  }
  // Creamy-white locust flower blossom clusters dotting the upper sunlit canopy
  const blossoms = [
    [TREE_CX - 34, 99, TREE_CZ - 22, 6, 4, 6],
    [TREE_CX + 36, 101, TREE_CZ - 20, 6, 4, 6],
    [TREE_CX - 36, 101, TREE_CZ + 24, 6, 4, 6],
    [TREE_CX + 34, 103, TREE_CZ + 24, 6, 4, 6],
    [TREE_CX - 12, 126, TREE_CZ - 6, 7, 4, 7],
    [TREE_CX + 14, 127, TREE_CZ + 6, 7, 4, 7],
    [TREE_CX, 131, TREE_CZ, 6, 4, 6],
  ];
  for (const [bx, by, bz, rx, ry, rz] of blossoms) {
    g.ellipsoid(bx, by, bz, rx, ry, rz, P.blossomCream);
  }

  // =========================================================================
  // 5. STONE GO / CHESS TABLES, DRUM STOOLS & NORTH TEA-STALL COUNTER
  // =========================================================================
  addGoTableSet(g, 64, 66, P, true);
  addGoTableSet(g, 152, 66, P, false);
  addGoTableSet(g, 64, 138, P, false);
  addGoTableSet(g, 152, 138, P, true);

  // North pergola tea-stall counter & glowing charcoal kettle stove (x = 46..84, z = 24..34)
  clampBox(g, 46, DECK_Y + 1, 24, 78, DECK_Y + 13, 33, P.cedarWarmFlat);
  clampBox(g, 45, DECK_Y + 14, 23, 79, DECK_Y + 15, 34, P.cedarDarkFlat);
  // Celadon tea jars & brass kettle over warm charcoal stove
  clampBox(g, 50, DECK_Y + 16, 26, 54, DECK_Y + 21, 30, P.celadon);
  clampBox(g, 57, DECK_Y + 16, 26, 61, DECK_Y + 20, 30, P.terracottaFlat);
  clampBox(g, 66, DECK_Y + 16, 26, 72, DECK_Y + 19, 31, P.ironDark, 'forged_metal');
  clampBox(g, 67, DECK_Y + 17, 27, 71, DECK_Y + 18, 30, P.stoveGlow, 'emissive_glass');
  clampBox(g, 67, DECK_Y + 20, 27, 71, DECK_Y + 23, 30, P.bronze, 'forged_metal');

  // =========================================================================
  // 6. FLUTTERING CLOTH SHADE AWNINGS & TEA-COURT BANNERS (`clothParts`)
  // =========================================================================
  clothSpecs.push(
    // Four sunlit cloth shade awnings stretched under the pergola colonnade eaves
    {
      pos: [62, 57, 41],
      size: [2.1, 0.85],
      rotation: [0.28, 0, 0],
      tint: P.awningLinen,
      pin: 'top',
      amplitude: 0.045,
    },
    {
      pos: [154, 57, 41],
      size: [2.1, 0.85],
      rotation: [0.28, 0, 0],
      tint: P.awningIndigo,
      pin: 'top',
      amplitude: 0.045,
    },
    {
      pos: [41, 57, 148],
      size: [2.0, 0.85],
      rotation: [0, Math.PI * 0.5, -0.28],
      tint: P.awningLinen,
      pin: 'top',
      amplitude: 0.045,
    },
    {
      pos: [175, 57, 148],
      size: [2.0, 0.85],
      rotation: [0, -Math.PI * 0.5, 0.28],
      tint: P.awningIndigo,
      pin: 'top',
      amplitude: 0.045,
    },
    // Pair of crimson tea-court banners flanking the main South arched gateway
    {
      pos: [86, 46, d + 4.5],
      size: [0.46, 1.05],
      tint: P.awningCrimson,
      pin: 'top',
      amplitude: 0.05,
    },
    {
      pos: [130, 46, d + 4.5],
      size: [0.46, 1.05],
      tint: P.awningCrimson,
      pin: 'top',
      amplitude: 0.05,
    }
  );

  // =========================================================================
  // 7. LOCAL WORLD-SPACE MAPPING FOR `clothParts`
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

  const clothParts = Object.freeze(
    clothSpecs.map((cs, idx) => {
      const part = {
        position: local(cs.pos[0], cs.pos[1], cs.pos[2]),
        size: Object.freeze(cs.size),
        tint: cs.tint,
        pin: cs.pin,
        amplitude: cs.amplitude,
        phase: r3(idx * 0.77),
      };
      if (cs.rotation) {
        part.rotation = Object.freeze(cs.rotation.map((v) => r4(v)));
      }
      return Object.freeze(part);
    })
  );

  const glassSpecs = [];
  for (const [lxPier, lzPier] of [[a + 2, c + 2], [b - 2, c + 2], [a + 2, d - 2], [b - 2, d - 2]]) {
    const pw = r4(5 * VOXEL_SIZE);
    const ph = r4(8 * VOXEL_SIZE);
    glassSpecs.push({ x: lxPier, y: 54, z: lzPier + 3.15, w: pw, h: ph, rotY: 0 });
    glassSpecs.push({ x: lxPier, y: 54, z: lzPier - 3.15, w: pw, h: ph, rotY: Math.PI });
    glassSpecs.push({ x: lxPier + 3.15, y: 54, z: lzPier, w: pw, h: ph, rotY: Math.PI * 0.5 });
    glassSpecs.push({ x: lxPier - 3.15, y: 54, z: lzPier, w: pw, h: ph, rotY: -Math.PI * 0.5 });
  }
  const glassPanes = Object.freeze(
    glassSpecs.map((gs) =>
      Object.freeze({
        position: local(gs.x, gs.y, gs.z),
        size: Object.freeze([gs.w, gs.h]),
        rotation: Object.freeze([0, r4(gs.rotY), 0]),
        tint: P.lanternGlow,
        emissive: true,
      })
    )
  );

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
  h.glassPanes = glassPanes;
  return h;
}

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
