/**
 * @file src/content/packs/settlement_layouts/roads_bridges_and_waystations/la19_gorge_rope_bridge.js
 * Skill 15 Mastercraft standalone architecture module for LA19 Roads, Bridges, and Waystations:
 * `c10_rdw_gorge_rope_plank_bridge` (峡谷绳吊桥 / Gorge Hemp-Rope Plank Bridge).
 *
 * Mountain-gorge suspension plank bridge architecture:
 * - Solid grounded dry-stone gorge cliff abutments from y = 0 with battered masonry
 *   retaining walls, stone approach ramps, and a genuinely recessed hollow dry-stone
 *   gorge channel recorded in `spec.waterBasin` and `interiorMeta.waterCavities`
 *   (zero flat painted water planes).
 * - Twin heavy stepped stone-and-timber cliff pylon towers framing arched bridge portals,
 *   complete with rusticated corner quoins, stepped buttress piers, recessed relieving
 *   arches, outer timber-and-iron capstan anchor drums with coiled hemp backstays,
 *   and pitched cedar cable-saddle roofs with forged bronze finials.
 * - Sweeping catenary braided hemp suspension cables, waist-high handrail cables,
 *   vertical rope hangers lashed to transverse under-deck cross-bearers, weathered pine
 *   plank catwalk deck, windproof bronze portal lanterns (`emissive_glass`), and
 *   mountain-wind warning pennants (`clothParts`).
 */

import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';
import { finish, grid, paint, strand } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c10_rdw_gorge_rope_plank_bridge';

const VOXEL_SIZE = 1 / 16; // 0.0625m
const DIM_X = 228; // 14.25m (occupied x = 2..225 -> 224 voxels = 14.0m)
const DIM_Y = 128; // 8.00m (occupied y = 0..123 -> 124 voxels = 7.75m)
const DIM_Z = 108; // 6.75m (occupied z = 2..105 -> 104 voxels = 6.5m)

export const facadePlan = Object.freeze({
  a: 12,
  b: 216,
  c: 12,
  d: 96,
  grade: 8,
  plate: 102,
});

const DECK_END_Y = 34; // 2.125m deck elevation at pylon thresholds
const DECK_MID_Y = 28; // 1.75m catenary deck sag at gorge midspan
const SADDLE_Y = 92; // 5.75m pylon cable saddle crest
const CABLE_MID_Y = 52; // 3.25m main catenary cable sag at midspan

const WEST_TOWER_X0 = 18;
const WEST_TOWER_X1 = 58;
const EAST_TOWER_X0 = 170;
const EAST_TOWER_X1 = 210;
const TOWER_Z0 = 14;
const TOWER_Z1 = 94;
const PORTAL_Z0 = 37;
const PORTAL_Z1 = 71;

const r3 = (n) => Number(n.toFixed(3));
const r4 = (n) => Number(n.toFixed(4));

// Occupied footprint spans x = 2..225 (cx = 114), z = 2..105 (cz = 54), y = 0..123 (minY = 0)
const NOMINAL_CX = 114;
const NOMINAL_CZ = 54;
const localPos = (x, y, z) =>
  Object.freeze([
    r4((x - NOMINAL_CX) * VOXEL_SIZE),
    r4(y * VOXEL_SIZE),
    r4((z - NOMINAL_CZ) * VOXEL_SIZE),
  ]);

const GORGE_WATER_BASIN = Object.freeze({
  id: 'gorge_dry_stone_river_channel',
  kind: 'gorge_stream_channel',
  bedY: r4(4 * VOXEL_SIZE),
  lipY: r4(18 * VOXEL_SIZE),
  surfaceY: r4(13.5 * VOXEL_SIZE),
  bedYMeters: r4(4 * VOXEL_SIZE),
  rimYMeters: r4(18 * VOXEL_SIZE),
  surfaceYMeters: r4(13.5 * VOXEL_SIZE),
  boundsVoxels: Object.freeze({ x0: 66, y0: 4, z0: 6, x1: 162, y1: 18, z1: 101 }),
  rimBoundsVoxels: Object.freeze({ x0: 58, y0: 0, z0: 2, x1: 170, y1: 24, z1: 105 }),
  min: localPos(66, 4, 6),
  max: localPos(163, 18, 102),
  liveShaderWater: true,
});

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  storyHeightsMeters: Object.freeze([
    r3((SADDLE_Y - DECK_END_Y) * VOXEL_SIZE),
  ]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'west_pylon_portal_passage',
      name: '西岸桥塔通道',
      floor: 1,
      floorYMeters: r3(DECK_END_Y * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: WEST_TOWER_X0, x1: WEST_TOWER_X1, y0: DECK_END_Y + 1, y1: 82, z0: PORTAL_Z0, z1: PORTAL_Z1 }),
      walkable: true,
    }),
    Object.freeze({
      id: 'suspended_plank_catwalk',
      name: '悬索松木桥面通道',
      floor: 1,
      floorYMeters: r3(DECK_MID_Y * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: WEST_TOWER_X1 + 1, x1: EAST_TOWER_X0 - 1, y0: DECK_MID_Y + 1, y1: 82, z0: 38, z1: 70 }),
      walkable: true,
    }),
    Object.freeze({
      id: 'east_pylon_portal_passage',
      name: '东岸桥塔通道',
      floor: 1,
      floorYMeters: r3(DECK_END_Y * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: EAST_TOWER_X0, x1: EAST_TOWER_X1, y0: DECK_END_Y + 1, y1: 82, z0: PORTAL_Z0, z1: PORTAL_Z1 }),
      walkable: true,
    }),
  ]),
  stairs: Object.freeze([
    Object.freeze({
      id: 'west_approach_stone_ramp',
      fromFloor: 0,
      toFloor: 1,
      boundsVoxels: Object.freeze({ x0: 2, x1: 18, y0: 0, y1: DECK_END_Y, z0: PORTAL_Z0, z1: PORTAL_Z1 }),
      direction: 'east',
    }),
    Object.freeze({
      id: 'east_approach_stone_ramp',
      fromFloor: 0,
      toFloor: 1,
      boundsVoxels: Object.freeze({ x0: 210, x1: 225, y0: 0, y1: DECK_END_Y, z0: PORTAL_Z0, z1: PORTAL_Z1 }),
      direction: 'west',
    }),
  ]),
  doors: Object.freeze([
    Object.freeze({
      id: 'west_pylon_entry_portal',
      face: 'left',
      floor: 1,
      clearWidthMeters: r3((PORTAL_Z1 - PORTAL_Z0 + 1) * VOXEL_SIZE),
      clearHeightMeters: r3(46 * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: WEST_TOWER_X0 - 2, x1: WEST_TOWER_X0 + 8, y0: DECK_END_Y + 1, y1: 80, z0: PORTAL_Z0, z1: PORTAL_Z1 }),
    }),
    Object.freeze({
      id: 'east_pylon_entry_portal',
      face: 'right',
      floor: 1,
      clearWidthMeters: r3((PORTAL_Z1 - PORTAL_Z0 + 1) * VOXEL_SIZE),
      clearHeightMeters: r3(46 * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: EAST_TOWER_X1 - 8, x1: EAST_TOWER_X1 + 2, y0: DECK_END_Y + 1, y1: 80, z0: PORTAL_Z0, z1: PORTAL_Z1 }),
    }),
  ]),
  waterCavities: Object.freeze([GORGE_WATER_BASIN]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '峡谷绳吊桥',
  nameZh: '峡谷绳吊桥',
  nameEn: 'Gorge Hemp-Rope Plank Bridge',
  lore: '两岸山岩深埋压绳青石锚台与重型木石桥塔，绞盘卷筒锚固浸油粗麻悬索与垂吊绳网，风化松木踏板跨越干石峡谷河槽，塔顶风旗与防风铜灯指引夜路。',
  category: 'building',
  archetype: 'ArchitecturalBuildingBase',
  baseClass: 'ArchitecturalBuildingBase',
  sectionGroup: 'bridges_and_boardwalks',
  networkRole: 'rope_suspension_bridge',
  stories: 1,
  footprintW: r3(224 * VOXEL_SIZE),
  footprintD: r3(104 * VOXEL_SIZE),
  wallHeightM: r3(facadePlan.plate * VOXEL_SIZE),
  totalHeightM: r3(124 * VOXEL_SIZE),
  roofStyle: 'twin_pylon_saddle_gable',
  massingTopology: 'twin_pylon_suspension_bridge',
  signatureFeature: 'catenary_hemp_cables_and_capstan_pylons',
  voxelSize: VOXEL_SIZE,
  voxelSizeMeters: VOXEL_SIZE,
  gridDims: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
  waterBasin: GORGE_WATER_BASIN,
  tags: Object.freeze(['road_network', 'bridge', 'rope_bridge', 'gorge_crossing']),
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

function addWindproofLantern(g, cx, topY, cz, P) {
  clampBox(g, cx, topY - 2, cz, cx, topY, cz, P.iron, 'forged_metal');
  clampBox(g, cx - 2, topY - 4, cz - 2, cx + 2, topY - 3, cz + 2, P.bronze, 'forged_metal');
  clampBox(g, cx - 2, topY - 9, cz - 2, cx + 2, topY - 5, cz + 2, P.lanternGlow, 'emissive_glass');
  for (const dx of [-2, 2]) {
    for (const dz of [-2, 2]) {
      clampBox(g, cx + dx, topY - 9, cz + dz, cx + dx, topY - 5, cz + dz, P.iron, 'forged_metal');
    }
  }
  clampBox(g, cx - 2, topY - 10, cz - 2, cx + 2, topY - 10, cz + 2, P.bronze, 'forged_metal');
  clampBox(g, cx, topY - 11, cz, cx, topY - 11, cz, P.bronze, 'forged_metal');
}

function addCornerQuoins(stamp, uEdge, inwardSign, y0, y1, P) {
  for (let y = y0; y <= y1 - 3; y += 5) {
    const longCourse = Math.floor((y - y0) / 5) % 2 === 0;
    const len = longCourse ? 6 : 3;
    const ua = uEdge;
    const ub = uEdge + inwardSign * len;
    stamp(Math.min(ua, ub), y, 1, Math.max(ua, ub), y + 3, 2, P.quoinLight);
  }
}

function addMasonryBelt(stamp, u0, u1, y, P, dentils = true) {
  stamp(u0, y, 1, u1, y + 1, 2, P.quoinLight);
  stamp(u0, y + 2, 1, u1, y + 3, 3, P.stoneCap);
  if (dentils) {
    for (let u = u0 + 2; u <= u1 - 2; u += 5) {
      stamp(u, y - 1, 1, u + 1, y, 3, P.mortarDark);
    }
  }
}

function addWatchNiche(g, stamp, face, plane, uCenter, vBase, halfW, height, P, glassSpecs) {
  const side = face === 'left' || face === 'right';
  const sign = face === 'left' || face === 'rear' ? -1 : 1;
  const u0 = uCenter - halfW;
  const u1 = uCenter + halfW;
  const v1 = vBase + height;

  const c0 = side ? [plane + sign * -4, vBase, u0] : [u0, vBase, plane + sign * -4];
  const c1 = side ? [plane + sign * 2, v1, u1] : [u1, v1, plane + sign * 2];
  g.clearBox(
    Math.min(c0[0], c1[0]),
    Math.min(c0[1], c1[1]),
    Math.min(c0[2], c1[2]),
    Math.max(c0[0], c1[0]),
    Math.max(c0[1], c1[1]),
    Math.max(c0[2], c1[2])
  );

  // Recessed warm beacon glow inside watch-slit
  stamp(u0 + 1, vBase + 1, -3, u1 - 1, v1 - 1, -3, P.lanternGlow, 'emissive_glass');
  // Timber cross-mullions
  stamp(uCenter, vBase, -2, uCenter, v1, -1, P.timberDarkFlat);
  stamp(u0, Math.round((vBase + v1) * 0.5), -2, u1, Math.round((vBase + v1) * 0.5), -1, P.timberDarkFlat);
  // Stone surround & sill
  stamp(u0 - 2, vBase, -1, u0, v1, 2, P.quoinLight);
  stamp(u1, vBase, -1, u1 + 2, v1, 2, P.quoinLight);
  stamp(u0 - 3, vBase - 2, -1, u1 + 3, vBase - 1, 3, P.stoneCap);
  stamp(u0 - 3, v1 + 1, -1, u1 + 3, v1 + 2, 3, P.timberOakFlat);

  glassSpecs.push({
    face,
    plane,
    u: uCenter,
    v: vBase + height * 0.5,
    d: -1.8,
    size: [r3((halfW * 2 - 1) * VOXEL_SIZE), r3((height - 1) * VOXEL_SIZE)],
    tint: 0xffdfa0,
  });
}

function addCapstanAnchorDrum(g, cx, baseY, cz, backstayDir, P) {
  // Heavy notched granite cheek-blocks flanking the horizontal anchor drum
  clampBox(g, cx - 5, baseY - 12, cz - 7, cx + 5, baseY, cz + 7, P.cliffStone);
  clampBox(g, cx - 6, baseY - 2, cz - 8, cx + 6, baseY, cz + 8, P.stoneCap);
  for (const dz of [-6, 6]) {
    clampBox(g, cx - 4, baseY + 1, cz + dz - 1, cx + 4, baseY + 10, cz + dz + 1, P.quoinLight);
    clampBox(g, cx - 3, baseY + 11, cz + dz - 1, cx + 3, baseY + 12, cz + dz + 1, P.iron, 'forged_metal');
  }
  // Forged iron axle shaft running along Z
  clampBox(g, cx - 1, baseY + 6, cz - 8, cx + 1, baseY + 8, cz + 8, P.iron, 'forged_metal');
  // Thick oak capstan drum wrapped in coiled hemp rope
  clampBox(g, cx - 3, baseY + 4, cz - 4, cx + 3, baseY + 10, cz + 4, P.timberOakFlat);
  for (let z = cz - 3; z <= cz + 3; z += 1) {
    const col = z % 2 === 0 ? P.hempGold : P.hempOiled;
    clampBox(g, cx - 4, baseY + 5, z, cx + 4, baseY + 9, z, col);
    clampBox(g, cx - 3, baseY + 3, z, cx + 3, baseY + 11, z, col);
  }
  // Iron ratchet gear flanges & protruding timber capstan turn-bars
  for (const dz of [-4, 4]) {
    clampBox(g, cx - 4, baseY + 4, cz + dz, cx + 4, baseY + 10, cz + dz, P.iron, 'forged_metal');
  }
  clampBox(g, cx + backstayDir * 3, baseY + 9, cz - 4, cx + backstayDir * 6, baseY + 14, cz - 4, P.timberPineFlat);
  clampBox(g, cx + backstayDir * 3, baseY + 9, cz + 4, cx + backstayDir * 6, baseY + 14, cz + 4, P.timberPineFlat);
  // Deadman boulder anchor pile behind capstan
  clampBox(g, cx + backstayDir * 5, baseY - 12, cz - 5, cx + backstayDir * 9, baseY + 4, cz + 5, P.cliffDark);
}

function buildPylonTower(g, x0, x1, isWest, P, glassSpecs) {
  const cx = Math.round((x0 + x1) * 0.5);
  const outerFace = isWest ? 'left' : 'right';
  const innerFace = isWest ? 'right' : 'left';
  const outerX = isWest ? x0 : x1;
  const innerX = isWest ? x1 : x0;
  const outerSign = isWest ? -1 : 1;

  // 1. Solid grounded cliff abutment & lower stone masonry bastion (y = 0..54)
  // Full stone deck threshold below walkway (y = 0..34)
  clampBox(g, x0, 0, TOWER_Z0, x1, DECK_END_Y, TOWER_Z1, P.cliffStone);
  // Twin heavy masonry pylon piers flanking the central bridge portal (y = 35..56)
  clampBox(g, x0, DECK_END_Y + 1, TOWER_Z0, x1, 56, PORTAL_Z0 - 1, P.towerAshlar);
  clampBox(g, x0, DECK_END_Y + 1, PORTAL_Z1 + 1, x1, 56, TOWER_Z1, P.towerAshlar);

  // Battered lower rock skirts expanding outward at base (y = 0..24)
  clampBox(g, x0 - 4, 0, TOWER_Z0 - 4, x1 + 4, 10, TOWER_Z1 + 4, P.cliffDark);
  clampBox(g, x0 - 2, 11, TOWER_Z0 - 2, x1 + 2, 22, TOWER_Z1 + 2, P.cliffStone);

  // Heavy stone portal bridge lintel / arch spandrel connecting the twin piers at y = 78..88
  // Wait: lower stone piers rise to y = 56, then timber-framed stone-core piers rise y = 57..100
  clampBox(g, x0 + 2, 57, TOWER_Z0 + 2, x1 - 2, 100, PORTAL_Z0 - 2, P.towerStoneUpper);
  clampBox(g, x0 + 2, 57, PORTAL_Z1 + 2, x1 - 2, 100, TOWER_Z1 - 2, P.towerStoneUpper);

  // Walkable stone-paved threshold floor inside the pylon portal
  clampBox(g, x0, DECK_END_Y, PORTAL_Z0, x1, DECK_END_Y, PORTAL_Z1, P.cobbleDeck);
  // Clear central bridge portal cleanly
  g.clearBox(x0 - 4, DECK_END_Y + 1, PORTAL_Z0, x1 + 4, 82, PORTAL_Z1);

  // 2. Heavy timber portal frame, overhead lintel crossbeams, X-braces, and iron straps (y = 55..102)
  const postXs = [x0 + 2, x0 + 14, x1 - 14, x1 - 2];
  const postZs = [TOWER_Z0 + 2, PORTAL_Z0 - 2, PORTAL_Z1 + 2, TOWER_Z1 - 2];
  for (const px of postXs) {
    for (const pz of postZs) {
      clampBox(g, px - 2, 54, pz - 2, px + 2, 102, pz + 2, P.timberDarkFlat);
      // Forged iron tie-straps at y = 58, 76, 94
      for (const iy of [58, 76, 94]) {
        clampBox(g, px - 2, iy, pz - 2, px + 2, iy + 1, pz + 2, P.iron, 'forged_metal');
      }
    }
  }
  // Overhead twin timber portal header beams spanning across the bridge gateway (y = 82..98)
  for (const bx of [x0 + 2, cx, x1 - 2]) {
    clampBox(g, bx - 2, 82, TOWER_Z0, bx + 2, 86, TOWER_Z1, P.timberDarkFlat);
    clampBox(g, bx - 2, 95, TOWER_Z0 - 2, bx + 2, 99, TOWER_Z1 + 2, P.timberOakFlat);
    // Forged iron king-bolt plates
    clampBox(g, bx - 2, 83, PORTAL_Z0 - 3, bx + 2, 85, PORTAL_Z0 - 1, P.iron, 'forged_metal');
    clampBox(g, bx - 2, 83, PORTAL_Z1 + 1, bx + 2, 85, PORTAL_Z1 + 3, P.iron, 'forged_metal');
  }
  // Longitudinal tie-beams connecting outer and inner portal frames
  for (const bz of [TOWER_Z0 + 2, PORTAL_Z0 - 2, PORTAL_Z1 + 2, TOWER_Z1 - 2]) {
    clampBox(g, x0, 55, bz - 2, x1, 58, bz + 2, P.timberOakFlat);
    clampBox(g, x0, 74, bz - 2, x1, 77, bz + 2, P.timberOakFlat);
    clampBox(g, x0 - 2, 97, bz - 2, x1 + 2, 101, bz + 2, P.timberDarkFlat);
  }
  // Diagonal timber knee braces inside the portal arch corners (y = 66..82)
  for (const bx of [x0 + 2, x1 - 2]) {
    for (let step = 0; step <= 14; step += 1) {
      const sy = 67 + step;
      const dz = step;
      clampBox(g, bx - 1, sy, PORTAL_Z0 + dz - 1, bx + 1, sy + 2, PORTAL_Z0 + dz + 1, P.timberOakFlat);
      clampBox(g, bx - 1, sy, PORTAL_Z1 - dz - 1, bx + 1, sy + 2, PORTAL_Z1 - dz + 1, P.timberOakFlat);
    }
  }
  // Upper portal lattice timber truss infill (y = 87..94) across central gateway
  for (const bx of [x0 + 2, x1 - 2]) {
    for (let z = PORTAL_Z0 + 2; z <= PORTAL_Z1 - 2; z += 5) {
      clampBox(g, bx - 1, 87, z, bx + 1, 94, z + 1, P.timberOakFlat);
    }
    // Painted crimson warning board centered over the bridge gateway
    clampBox(g, bx - 2, 88, 46, bx + 2, 93, 62, P.bannerCrimson);
    clampBox(g, bx - 2, 89, 48, bx + 2, 92, 60, P.bannerOchre);
  }

  // 3. Carved timber-and-bronze cable saddle cradles at y = 89..96 (z = 33..37 and z = 71..75)
  for (const sz of [35, 73]) {
    clampBox(g, x0 - 2, 88, sz - 3, x1 + 2, 91, sz + 3, P.timberDarkFlat);
    clampBox(g, cx - 5, 91, sz - 3, cx + 5, 95, sz + 3, P.bronze, 'forged_metal');
    clampBox(g, cx - 6, 92, sz - 2, cx + 6, 94, sz + 2, P.hempGold);
  }

  // 4. Four-face architectural relief on the pylon tower
  const fOuter = wallFrame(g, outerFace, outerX);
  const fInner = wallFrame(g, innerFace, innerX);
  const fSouth = wallFrame(g, 'front', TOWER_Z1);
  const fNorth = wallFrame(g, 'rear', TOWER_Z0);

  // Stepped masonry buttress piers on North & South tower flanks
  for (const [stamp] of [[fSouth], [fNorth]]) {
    for (const px of [x0 + 4, cx, x1 - 4]) {
      steppedPier(stamp, { center: px, base: 10, spring: 54, half: 3, stone: P.quoinLight, trim: P.stoneCap });
      steppedPier(stamp, { center: px, base: 58, spring: 96, half: 2, stone: P.timberOakFlat, trim: P.timberDarkFlat });
    }
    addMasonryBelt(stamp, x0, x1, 22, P, true);
    addMasonryBelt(stamp, x0, x1, 52, P, true);
    addMasonryBelt(stamp, x0, x1, 74, P, false);
    addCornerQuoins(stamp, x0, 1, 12, 52, P);
    addCornerQuoins(stamp, x1, -1, 12, 52, P);
    // Blind relieving stone arch at lower bastion center
    archRing(stamp, {
      center: cx,
      spring: 36,
      radius: 8,
      thickness: 3,
      depth: 3,
      stone: P.quoinLight,
      joint: P.mortarDark,
      key: P.stoneCap,
    });
  }
  // Watch-slit beacon windows on North and South upper stone flanks
  addWatchNiche(g, fSouth, 'front', TOWER_Z1, cx, 61, 4, 11, P, glassSpecs);
  addWatchNiche(g, fNorth, 'rear', TOWER_Z0, cx, 61, 4, 11, P, glassSpecs);

  // Outer & Inner portal faces (left/right): grand stone arch rings, stepped piers, belts, quoins
  for (const [stamp, face, plane] of [
    [fOuter, outerFace, outerX],
    [fInner, innerFace, innerX],
  ]) {
    for (const pz of [TOWER_Z0 + 3, PORTAL_Z0 - 4, PORTAL_Z1 + 4, TOWER_Z1 - 3]) {
      steppedPier(stamp, { center: pz, base: 10, spring: 54, half: 3, stone: P.quoinLight, trim: P.stoneCap });
      steppedPier(stamp, { center: pz, base: 58, spring: 96, half: 2, stone: P.timberOakFlat, trim: P.timberDarkFlat });
    }
    addMasonryBelt(stamp, TOWER_Z0, PORTAL_Z0 - 2, 24, P, true);
    addMasonryBelt(stamp, PORTAL_Z1 + 2, TOWER_Z1, 24, P, true);
    addMasonryBelt(stamp, TOWER_Z0, PORTAL_Z0 - 2, 52, P, true);
    addMasonryBelt(stamp, PORTAL_Z1 + 2, TOWER_Z1, 52, P, true);
    addCornerQuoins(stamp, TOWER_Z0, 1, 12, 52, P);
    addCornerQuoins(stamp, TOWER_Z1, -1, 12, 52, P);

    // Grand stone-and-timber portal arch framing the bridge crossing
    archRing(stamp, {
      center: 54,
      spring: 64,
      radius: 17,
      thickness: 4,
      depth: 4,
      stone: P.quoinLight,
      joint: P.mortarDark,
      key: P.bannerCrimson,
    });

    // Recessed watch-slit niches on the flanking stone piers
    addWatchNiche(g, stamp, face, plane, 25, 38, 3, 11, P, glassSpecs);
    addWatchNiche(g, stamp, face, plane, 83, 38, 3, 11, P, glassSpecs);
  }

  // 5. Pitched cedar-shingle pylon saddle roof (y = 100..120) with projecting eaves & bronze ridge
  const rx0 = x0 - 6;
  const rx1 = x1 + 6;
  const rz0 = TOWER_Z0 - 6;
  const rz1 = TOWER_Z1 + 6;
  const rHalfX = (rx1 - rx0) * 0.5;
  const roofRise = 18;
  // Exposed timber rafter tails under pylon roof eaves
  for (let z = rz0 + 4; z <= rz1 - 4; z += 6) {
    clampBox(g, rx0 + 1, 98, z, x0, 100, z + 1, P.timberDarkFlat);
    clampBox(g, x1, 98, z, rx1 - 1, 100, z + 1, P.timberDarkFlat);
  }
  for (let x = rx0; x <= rx1; x += 1) {
    const u = Math.abs(x - cx) / rHalfX;
    const h = 100 + Math.round(roofRise * Math.max(0, 1 - u));
    for (let z = rz0; z <= rz1; z += 1) {
      const rib = Math.floor(z / 5) % 2 === 0 ? 1 : 0;
      const col = rib ? P.roofCedar : P.roofCedarAlt;
      clampBox(g, x, Math.max(100, h - 2), z, x, h + rib, z, col);
    }
  }
  // Gable end timber fascia trim on North & South eaves
  for (const gz of [rz0 + 1, rz1 - 1]) {
    for (let x = rx0; x <= rx1; x += 1) {
      const u = Math.abs(x - cx) / rHalfX;
      const h = 100 + Math.round(roofRise * Math.max(0, 1 - u));
      clampBox(g, x, h - 2, gz - 1, x, h + 1, gz + 1, P.timberDarkFlat);
    }
  }
  // Bronze ridge beam and twin wind-pennant masts rising to y = 123
  clampBox(g, cx - 1, 118, rz0 + 2, cx + 1, 120, rz1 - 2, P.bronze, 'forged_metal');
  for (const mz of [24, 84]) {
    clampBox(g, cx, 118, mz, cx, 123, mz, P.iron, 'forged_metal');
    clampBox(g, cx - 1, 123, mz - 1, cx + 1, 123, mz + 1, P.bronzeBright, 'forged_metal');
  }

  // 6. Hanging windproof bronze lanterns flanking both outer and inner portal jambs
  for (const lz of [39, 69]) {
    const lOutX = outerX + outerSign * 4;
    const lInX = innerX - outerSign * 4;
    clampBox(g, Math.min(outerX, lOutX), 76, lz, Math.max(outerX, lOutX), 77, lz, P.iron, 'forged_metal');
    addWindproofLantern(g, lOutX, 76, lz, P);
    clampBox(g, Math.min(innerX, lInX), 76, lz, Math.max(innerX, lInX), 77, lz, P.iron, 'forged_metal');
    addWindproofLantern(g, lInX, 76, lz, P);
  }
}

function _buildRoomKitBase(ctx = {}) {
  const g = grid(DIM_X, DIM_Y, DIM_Z, VOXEL_SIZE);

  const P = {
    cliffDark: coarsePaint('ashlar', 0x454648, 4),
    cliffStone: coarsePaint('ashlar', 0x5d6064, 4),
    gorgeBedRock: coarsePaint('ashlar', 0x3b3e42, 4),
    gorgeWetStone: coarsePaint('ashlar', 0x4b5352, 4),
    towerAshlar: coarsePaint('ashlar', 0x76797d, 4),
    towerStoneUpper: coarsePaint('ashlar', 0x8b8a82, 4),
    quoinLight: 0xa29d91,
    stoneCap: 0xb5ae9e,
    mortarDark: 0x4c4a46,
    cobbleDeck: coarsePaint('ashlar', 0x8d887c, 4),
    timberDark: coarsePaint('timber', 0x463020, 4),
    timberDarkFlat: 0x463020,
    timberOak: coarsePaint('timber', 0x6e4c2e, 4),
    timberOakFlat: 0x6e4c2e,
    timberPine: coarsePaint('timber', 0x9b744b, 4),
    timberPineFlat: 0x9b744b,
    plankWeathered: coarsePaint('timber', 0x876849, 4),
    plankPale: coarsePaint('timber', 0xb08b60, 4),
    roofCedar: coarsePaint('tile', 0x5a3e2c, 4),
    roofCedarAlt: coarsePaint('tile', 0x6e4c36, 4),
    hempGold: 0xc8a35a,
    hempOiled: 0x8f6b36,
    hempLight: 0xd9bb7a,
    iron: 0x323840,
    bronze: 0xb8893c,
    bronzeBright: 0xd4a954,
    lanternGlow: 0xffe094,
    bannerCrimson: 0xa8342a,
    bannerOchre: 0xd99b38,
    bannerLinen: 0xe6dcc4,
    mossDark: 0x3e5c36,
    mossLight: 0x5b7c46,
  };

  const _fnMats = new WeakMap([
    [P.cliffDark, 'ashlar'],
    [P.cliffStone, 'ashlar'],
    [P.gorgeBedRock, 'ashlar'],
    [P.gorgeWetStone, 'ashlar'],
    [P.towerAshlar, 'ashlar'],
    [P.towerStoneUpper, 'ashlar'],
    [P.cobbleDeck, 'ashlar'],
    [P.timberDark, 'timber'],
    [P.timberOak, 'timber'],
    [P.timberPine, 'timber'],
    [P.plankWeathered, 'timber'],
    [P.plankPale, 'timber'],
    [P.roofCedar, 'tile'],
    [P.roofCedarAlt, 'tile'],
  ]);
  const _hexMats = new Map([
    [P.quoinLight, 'ashlar'],
    [P.stoneCap, 'ashlar'],
    [P.mortarDark, 'ashlar'],
    [P.timberDarkFlat, 'timber'],
    [P.timberOakFlat, 'timber'],
    [P.timberPineFlat, 'timber'],
    [P.hempGold, 'fabric'],
    [P.hempOiled, 'fabric'],
    [P.hempLight, 'fabric'],
    [P.iron, 'forged_metal'],
    [P.bronze, 'brass'],
    [P.bronzeBright, 'brass'],
    [P.bannerCrimson, 'fabric'],
    [P.bannerOchre, 'fabric'],
    [P.bannerLinen, 'fabric'],
    [P.mossDark, 'foliage'],
    [P.mossLight, 'foliage'],
  ]);
  const _resolveMat = (col, mat) => {
    if (mat !== undefined && mat !== null && mat !== 1 && mat !== 'matte' && mat !== 'matte_voxel' && mat !== 'unknown_solid') return mat;
    if (typeof col === 'function' && _fnMats.has(col)) return _fnMats.get(col);
    if (typeof col === 'number' && _hexMats.has(col)) return _hexMats.get(col);
    return 'ashlar';
  };
  const _origSet = g.set.bind(g);
  const _origBox = g.box.bind(g);
  const _origEllipsoid = g.ellipsoid.bind(g);
  g.set = (x, y, z, col, mat) => _origSet(x, y, z, col, _resolveMat(col, mat));
  g.box = (x0, y0, z0, x1, y1, z1, col, mat) => _origBox(x0, y0, z0, x1, y1, z1, col, _resolveMat(col, mat));
  g.ellipsoid = (cx, cy, cz, rx, ry, rz, col, mat) => _origEllipsoid(cx, cy, cz, rx, ry, rz, col, _resolveMat(col, mat));

  const glassSpecs = [];
  const clothSpecs = [];

  // =========================================================================
  // 1. RECESSED DRY-STONE GORGE CHANNEL & STEPPED CLIFF ABUTMENTS (y = 0..34)
  //    (STRICTLY HOLLOW waterCavities - ZERO FLAT PAINTED WATER PLANES!)
  // =========================================================================
  // Continuous bedrock & dry-stone river cobble bed spanning the full gorge channel
  clampBox(g, 2, 0, 2, 225, 3, 105, P.gorgeBedRock);
  // Textured dry-stone cobble ledges along the channel bottom (y = 4)
  for (let x = 66; x <= 162; x += 8) {
    for (let z = 6; z <= 100; z += 8) {
      const raised = ((Math.floor(x / 8) + Math.floor(z / 8)) % 2) === 0;
      clampBox(g, x, 3, z, Math.min(162, x + 7), raised ? 4 : 3, Math.min(100, z + 7), raised ? P.gorgeWetStone : P.gorgeBedRock);
    }
  }
  // Scattered dry gorge boulders along the wet-zone margins (strictly stone, never water!)
  const gorgeBoulders = [
    [70, 14, 5, 4], [74, 88, 6, 4], [84, 28, 4, 3], [96, 78, 5, 3],
    [130, 22, 5, 3], [142, 84, 5, 4], [154, 18, 6, 4], [156, 74, 5, 4],
  ];
  for (const [bx, bz, rx, ry] of gorgeBoulders) {
    g.ellipsoid(bx, 4, bz, rx, ry, rx, P.cliffDark);
    g.ellipsoid(bx, 4 + Math.floor(ry * 0.5), bz, Math.max(2, rx - 1), Math.max(1, ry - 1), Math.max(2, rx - 1), P.mossDark);
  }
  // North & South low dry-stone gorge rim sills framing the hollow channel opening
  for (const rimZ of [2, 101]) {
    clampBox(g, 62, 0, rimZ, 166, 5, rimZ + 4, P.cliffDark);
    for (let x = 66; x <= 160; x += 14) {
      clampBox(g, x, 5, rimZ, x + 6, 7, rimZ + 3, P.cliffStone);
    }
  }

  // Stepped cliff retaining banks on West (x = 2..65) and East (x = 163..225) gorge walls
  // West gorge cliff abutment terraces stepping down into the gorge channel
  clampBox(g, 2, 0, 2, 65, 10, 105, P.cliffDark);
  clampBox(g, 2, 11, 4, 62, 19, 103, P.cliffStone);
  clampBox(g, 4, 20, 8, 60, 27, 99, P.cliffStone);
  clampBox(g, 8, 28, 12, 59, DECK_END_Y, 95, P.towerAshlar);
  // East gorge cliff abutment terraces stepping down into the gorge channel
  clampBox(g, 163, 0, 2, 225, 10, 105, P.cliffDark);
  clampBox(g, 166, 11, 4, 225, 19, 103, P.cliffStone);
  clampBox(g, 168, 20, 8, 223, 27, 99, P.cliffStone);
  clampBox(g, 169, 28, 12, 219, DECK_END_Y, 95, P.towerAshlar);

  // Projecting dry-stone spur buttresses & moss tufts along the inner gorge bank faces
  for (const sz of [14, 34, 54, 74, 92]) {
    clampBox(g, 60, 4, sz - 3, 68, 16, sz + 3, P.cliffDark);
    clampBox(g, 59, 17, sz - 2, 65, 25, sz + 2, P.cliffStone);
    clampBox(g, 62, 16, sz - 2, 66, 17, sz + 2, P.mossLight);

    clampBox(g, 160, 4, sz - 3, 168, 16, sz + 3, P.cliffDark);
    clampBox(g, 163, 17, sz - 2, 169, 25, sz + 2, P.cliffStone);
    clampBox(g, 162, 16, sz - 2, 166, 17, sz + 2, P.mossLight);
  }

  // Stone approach ramps & stepped cheek-walls on outer West (x = 2..18) and East (x = 210..225)
  for (let step = 0; step < 8; step += 1) {
    const sy = 4 + step * 4;
    const wx0 = 2 + step * 2;
    clampBox(g, wx0, 0, PORTAL_Z0 - 2, 18, sy, PORTAL_Z1 + 2, P.cobbleDeck);
    // Flanking approach parapet cheek-walls
    clampBox(g, wx0, sy + 1, PORTAL_Z0 - 4, 18, sy + 6, PORTAL_Z0 - 1, P.quoinLight);
    clampBox(g, wx0, sy + 1, PORTAL_Z1 + 1, 18, sy + 6, PORTAL_Z1 + 4, P.quoinLight);

    const ex1 = 225 - step * 2;
    clampBox(g, 210, 0, PORTAL_Z0 - 2, ex1, sy, PORTAL_Z1 + 2, P.cobbleDeck);
    clampBox(g, 210, sy + 1, PORTAL_Z0 - 4, ex1, sy + 6, PORTAL_Z0 - 1, P.quoinLight);
    clampBox(g, 210, sy + 1, PORTAL_Z1 + 1, ex1, sy + 6, PORTAL_Z1 + 4, P.quoinLight);
  }
  // Entry stone mooring bollards with bronze caps at outer bridge approaches
  for (const [bx, bz] of [[4, PORTAL_Z0 - 3], [4, PORTAL_Z1 + 3], [223, PORTAL_Z0 - 3], [223, PORTAL_Z1 + 3]]) {
    clampBox(g, bx - 2, 0, bz - 2, bx + 2, 16, bz + 2, P.quoinLight);
    clampBox(g, bx - 1, 17, bz - 1, bx + 1, 18, bz + 1, P.bronze, 'forged_metal');
  }

  // =========================================================================
  // 2. TWIN HEAVY STEPPED STONE-AND-TIMBER CLIFF PYLON TOWERS
  // =========================================================================
  buildPylonTower(g, WEST_TOWER_X0, WEST_TOWER_X1, true, P, glassSpecs);
  buildPylonTower(g, EAST_TOWER_X0, EAST_TOWER_X1, false, P, glassSpecs);

  // =========================================================================
  // 3. CAPSTAN ANCHOR DRUMS BEHIND BOTH PYLONS
  // =========================================================================
  for (const cz of [25, 83]) {
    addCapstanAnchorDrum(g, 11, DECK_END_Y + 1, cz, -1, P);
    addCapstanAnchorDrum(g, 217, DECK_END_Y + 1, cz, 1, P);
  }

  // =========================================================================
  // 4. SUSPENDED WEATHERED PINE PLANK CATWALK DECK & UNDER-DECK CROSS-BEARERS
  // =========================================================================
  const spanX0 = WEST_TOWER_X1 - 2; // 56
  const spanX1 = EAST_TOWER_X0 + 2; // 172
  const spanMid = (spanX0 + spanX1) * 0.5; // 114
  const spanHalf = (spanX1 - spanX0) * 0.5; // 58

  const deckYAt = (x) => {
    const t = Math.max(-1, Math.min(1, (x - spanMid) / spanHalf));
    return Math.round(DECK_MID_Y + (DECK_END_Y - DECK_MID_Y) * t * t);
  };

  const mainCableYAt = (x) => {
    const t = Math.max(-1, Math.min(1, (x - spanMid) / (EAST_TOWER_X0 + 20 - spanMid)));
    return Math.round(CABLE_MID_Y + (SADDLE_Y - CABLE_MID_Y) * t * t);
  };

  const handrailYAt = (x) => deckYAt(x) + 16;

  // Longitudinal dark-oak deck stringer beams & weathered pine planks
  let prevDeckY = deckYAt(spanX0);
  for (let x = spanX0; x <= spanX1; x += 1) {
    const dy = deckYAt(x);
    const yLo = Math.min(prevDeckY, dy);
    const yHi = Math.max(prevDeckY, dy);

    // Twin continuous longitudinal oak stringers + raised side toe-curbs
    clampBox(g, x, yLo - 2, 37, x, yHi, 39, P.timberDarkFlat);
    clampBox(g, x, yLo - 2, 69, x, yHi, 71, P.timberDarkFlat);
    clampBox(g, x, yHi + 1, 37, x, yHi + 2, 38, P.timberOakFlat);
    clampBox(g, x, yHi + 1, 70, x, yHi + 2, 71, P.timberOakFlat);

    // Individual weathered pine planks (3 voxels wide, 1 voxel recessed shadow seam)
    const plankPhase = (x - spanX0) % 4;
    if (plankPhase !== 3) {
      const plankIdx = Math.floor((x - spanX0) / 4);
      const plankCol = plankIdx % 3 === 0 ? P.timberPine : plankIdx % 3 === 1 ? P.plankWeathered : P.plankPale;
      clampBox(g, x, yLo - 1, 39, x, yHi, 69, plankCol);
    } else {
      // Recessed under-plank tie strip so deck remains watertight/connected with crisp plank grooves
      clampBox(g, x, yLo - 2, 40, x, yLo - 1, 68, P.timberDarkFlat);
    }
    prevDeckY = dy;
  }

  // Heavy transverse under-deck cross-bearers every 6 voxels (extending out to z = 33..75 for rope hangers)
  for (let x = spanX0 + 4; x <= spanX1 - 4; x += 6) {
    const dy = deckYAt(x);
    clampBox(g, x - 1, dy - 4, 33, x + 1, dy - 2, 75, P.timberDarkFlat);
    // Forged iron hanger-ring brackets on both outer ends of each cross-bearer
    clampBox(g, x - 1, dy - 4, 33, x + 1, dy - 1, 35, P.iron, 'forged_metal');
    clampBox(g, x - 1, dy - 4, 73, x + 1, dy - 1, 75, P.iron, 'forged_metal');
    // Timber railing stanchion posts rising to handrail cable
    clampBox(g, x, dy, 35, x + 1, dy + 17, 36, P.timberOakFlat);
    clampBox(g, x, dy, 72, x + 1, dy + 17, 73, P.timberOakFlat);
  }

  // =========================================================================
  // 5. CATENARY BRAIDED HEMP SUSPENSION CABLES, BACKSTAYS & VERTICAL HANGERS
  // =========================================================================
  const westSaddleX = Math.round((WEST_TOWER_X0 + WEST_TOWER_X1) * 0.5); // 38
  const eastSaddleX = Math.round((EAST_TOWER_X0 + EAST_TOWER_X1) * 0.5); // 190

  for (const cableZ of [35, 73]) {
    const capstanZ = cableZ < 54 ? 25 : 83;
    const braidColor = (x, y, z) => ((x + y + z) % 3 === 0 ? P.hempOiled : P.hempGold);

    // Main upper catenary suspension cable spanning from West pylon saddle to East pylon saddle
    const mainPts = [];
    for (let x = westSaddleX; x <= eastSaddleX; x += 4) {
      mainPts.push([x, mainCableYAt(x), cableZ]);
    }
    mainPts.push([eastSaddleX, SADDLE_Y, cableZ]);
    strand(g, mainPts, braidColor, 1, 'fabric');

    // Secondary parallel upper cable strand offset by 1 voxel for rich double-braid silhouette
    const subPts = mainPts.map(([px, py, pz]) => [px, py - 2, pz]);
    strand(g, subPts, P.hempOiled, 0, 'fabric');

    // Taut backstay anchor cables descending from pylon saddles to outer capstan anchor drums
    strand(g, [[westSaddleX, SADDLE_Y, cableZ], [WEST_TOWER_X0, 74, Math.round((cableZ + capstanZ) * 0.5)], [11, DECK_END_Y + 9, capstanZ]], braidColor, 1, 'fabric');
    strand(g, [[eastSaddleX, SADDLE_Y, cableZ], [EAST_TOWER_X1, 74, Math.round((cableZ + capstanZ) * 0.5)], [217, DECK_END_Y + 9, capstanZ]], braidColor, 1, 'fabric');

    // Waist-high handrail catenary cable & mid-rail safety rope
    const railPts = [];
    const midRailPts = [];
    for (let x = WEST_TOWER_X1; x <= EAST_TOWER_X0; x += 4) {
      railPts.push([x, handrailYAt(x), cableZ]);
      midRailPts.push([x, deckYAt(x) + 8, cableZ]);
    }
    railPts.push([EAST_TOWER_X0, handrailYAt(EAST_TOWER_X0), cableZ]);
    midRailPts.push([EAST_TOWER_X0, deckYAt(EAST_TOWER_X0) + 8, cableZ]);
    strand(g, railPts, P.hempLight, 1, 'fabric');
    strand(g, midRailPts, P.hempOiled, 0, 'fabric');

    // Vertical hemp rope hangers & diagonal safety-net lashings every 6 voxels
    for (let x = spanX0 + 4; x <= spanX1 - 4; x += 6) {
      const cy = mainCableYAt(x);
      const dy = deckYAt(x);
      const hy = handrailYAt(x);
      // Main vertical rope hanger from upper suspension cable down to cross-bearer iron ring
      strand(g, [[x, cy, cableZ], [x, dy - 2, cableZ]], (vx, vy) => (vy % 3 === 0 ? P.hempOiled : P.hempGold), 0, 'fabric');
      // Diagonal rope-net cross-lashing between adjacent stanchions for unmistakable rope-bridge profile
      if (x + 6 <= spanX1 - 4) {
        const nextDy = deckYAt(x + 6);
        const nextHy = handrailYAt(x + 6);
        strand(g, [[x, dy + 2, cableZ], [x + 6, nextHy - 1, cableZ]], P.hempOiled, 0, 'fabric');
        strand(g, [[x, hy - 1, cableZ], [x + 6, nextDy + 2, cableZ]], P.hempOiled, 0, 'fabric');
      }
    }
  }

  // Re-assert clear walkable portals through both pylon towers
  g.clearBox(WEST_TOWER_X0 - 2, DECK_END_Y + 1, PORTAL_Z0, WEST_TOWER_X1 + 2, 81, PORTAL_Z1);
  g.clearBox(EAST_TOWER_X0 - 2, DECK_END_Y + 1, PORTAL_Z0, EAST_TOWER_X1 + 2, 81, PORTAL_Z1);

  // =========================================================================
  // 6. MOUNTAIN-WIND WARNING PENNANTS (`clothParts`)
  // =========================================================================
  // Tall warning pennants flying from the four pylon roof finials
  const westMastX = Math.round((WEST_TOWER_X0 + WEST_TOWER_X1) * 0.5);
  const eastMastX = Math.round((EAST_TOWER_X0 + EAST_TOWER_X1) * 0.5);
  for (const [mx, mz, tint] of [
    [westMastX, 24, P.bannerCrimson],
    [westMastX, 84, P.bannerOchre],
    [eastMastX, 24, P.bannerOchre],
    [eastMastX, 84, P.bannerCrimson],
  ]) {
    clothSpecs.push({
      pos: [mx + 7.2, 120.5, mz],
      size: [0.92, 0.36],
      tint,
      pin: 'left',
      amplitude: 0.08,
    });
  }
  // Midspan mountain-gorge wind-warning streamer pennants suspended from the main cables
  for (const [idx, px] of [84, 114, 144].entries()) {
    const cy = mainCableYAt(px);
    clothSpecs.push({
      pos: [px, cy - 4.2, 74.2],
      size: [0.46, 0.62],
      tint: idx % 2 === 0 ? P.bannerCrimson : P.bannerLinen,
      pin: 'top',
      amplitude: 0.075,
    });
    clothSpecs.push({
      pos: [px, cy - 4.2, 33.8],
      size: [0.46, 0.62],
      tint: idx % 2 === 0 ? P.bannerOchre : P.bannerCrimson,
      pin: 'top',
      amplitude: 0.075,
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
    id: GORGE_WATER_BASIN.id,
    kind: GORGE_WATER_BASIN.kind,
    closedShell: true,
    initialMass: 0,
    floorY: GORGE_WATER_BASIN.bedY,
    rimY: GORGE_WATER_BASIN.lipY,
    maxFillY: GORGE_WATER_BASIN.surfaceY,
    bounds: Object.freeze({
      min: Object.freeze({ x: GORGE_WATER_BASIN.min[0], y: GORGE_WATER_BASIN.min[1], z: GORGE_WATER_BASIN.min[2] }),
      max: Object.freeze({ x: GORGE_WATER_BASIN.max[0], y: GORGE_WATER_BASIN.max[1], z: GORGE_WATER_BASIN.max[2] }),
    }),
  }),
]);

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'rope_bridge_west_portal',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -7.5, y: 0, z: 0 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -5.8, y: 0, z: 0 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -7.9, y: 0, z: 0 }) }),
  }),
]);

export const furnishingMeta = Object.freeze({
  functionalSlotType: 'gorge_rope_bridge',
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'rope_bridge_station',
      kind: 'station',
      domain: 'bridge',
      socket: 'rope_bridge_west_portal',
      at: Object.freeze([-5.8, 0, 0]),
    }),
  ]),
});

export const roomKit = {"slots":[{"id":"plan_slot","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[14.07,7.75,6.5],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[1.5,1.5,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"suspended_plank_catwalk","floorId":0,"floorY":0,"ceiling":3.5,"kind":"bridge_deck","x":0,"z":0,"hx":5.5,"hz":2}],"connectors":[],"targets":[{"id":"target_rope_bridge","kind":"bridge","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"suspended_plank_catwalk"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"suspended_plank_catwalk","floorId":0,"floorY":0,"ceiling":3.5,"kind":"bridge_deck","x":-2.4825,"z":0,"hx":3.0175,"hz":2},{"roomId":"suspended_plank_catwalk_alcove","floorId":0,"floorY":0,"ceiling":3.5,"kind":"alcove","x":3.1425,"z":0,"hx":2.3575,"hz":2}],"connectors":[{"id":"door_alt_suspended_plank_catwalk_alcove","kind":"doorway","from":"suspended_plank_catwalk","to":"suspended_plank_catwalk_alcove","points":[[-0.672,0,0],[1.728,0,0]]}],"targets":[{"id":"target_rope_bridge","kind":"bridge","at":[-2.4825,0,0]},{"id":"suspended_plank_catwalk_alcove_target","kind":"room","at":[3.1425,0,0]}],"parts":[{"id":"finish_trim","roomId":"suspended_plank_catwalk"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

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
