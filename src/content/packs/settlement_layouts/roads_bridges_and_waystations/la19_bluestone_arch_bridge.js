/**
 * @file src/content/packs/settlement_layouts/roads_bridges_and_waystations/la19_bluestone_arch_bridge.js
 * Skill 15 Mastercraft standalone architecture module for LA19 Roads, Bridges and Waystations:
 * `c10_rdw_bluestone_single_arch_bridge` (青石单拱桥 / Bluestone Single-Arch Bridge).
 *
 * Monumental carved bluestone single-arch stone bridge:
 * - Grounded at y = 0 with a recessed dry-stone river-cobble stream channel under the arch
 *   recorded in `spec.waterBasin` and `interiorMeta.waterCavities` (zero painted water planes).
 * - Battered rusticated bluestone abutments, stepped cutwater starling buttresses, flared
 *   embankment wing-walls, and stepped approach ramps with anti-slip transverse deck grooves.
 * - Semicircular coffered barrel vault with double-order recessed voussoir arch rings, carved
 *   water-warding beast-head keystone emblem, and blind spandrel relief medallions.
 * - Corbelled deck stringcourse with carved rainwater scuppers, pierced balustraded stone
 *   parapets, carved lotus lantern piers with warm recessed glazing, and twin monumental
 *   bridgehead stone gate piers / toll pylons with beacon galleries and stepped hip caps.
 */

import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c10_rdw_bluestone_single_arch_bridge';

const VOXEL_SIZE = 1 / 16; // 0.0625m
const DIM_X = 224; // 14.00m along bridge crossing axis
const DIM_Y = 120; // 7.50m vertical envelope
const DIM_Z = 104; // 6.50m across stream width

const CX = 112;
const CZ = 52;
const ARCH_SPRING_Y = 12;
const ARCH_R = 34; // Clear 4.25m single-arch span (x = 78..146), crown intrados y = 46

export const facadePlan = Object.freeze({
  a: 10,
  b: 213,
  c: 8,
  d: 95,
  grade: 6,
  plate: 94,
});

const r3 = (n) => Number(n.toFixed(3));
const r4 = (n) => Number(n.toFixed(4));

// Occupied footprint spans x = 2..221 (center 112), z = 2..101 (center 52), y = 0..115 (minY = 0)
const localNominal = (x, y, z) =>
  Object.freeze([
    r4((x - CX) * VOXEL_SIZE),
    r4(y * VOXEL_SIZE),
    r4((z - CZ) * VOXEL_SIZE),
  ]);

const STREAM_CHANNEL_BASIN = Object.freeze({
  id: 'under_arch_dry_stone_stream_channel',
  kind: 'stream_channel',
  bedY: r4(4 * VOXEL_SIZE),
  lipY: r4(14 * VOXEL_SIZE),
  surfaceY: r4(12.2 * VOXEL_SIZE),
  boundsVoxels: Object.freeze({ x0: 79, y0: 4, z0: 4, x1: 145, y1: 14, z1: 99 }),
  min: localNominal(79, 4, 4),
  max: localNominal(146, 14, 100),
  liveShaderWater: true,
});

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  storyHeightsMeters: Object.freeze([r3(44 * VOXEL_SIZE)]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'bridge_carriage_deck',
      name: '青石拱桥主车行桥面',
      floor: 1,
      floorYMeters: r3(50 * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 38, x1: 186, y0: 32, y1: 74, z0: 25, z1: 79 }),
      walkable: true,
    }),
    Object.freeze({
      id: 'west_stepped_approach',
      name: '西桥头阶梯引道',
      floor: 1,
      floorYMeters: r3(6 * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 2, x1: 38, y0: 6, y1: 74, z0: 25, z1: 79 }),
      walkable: true,
    }),
    Object.freeze({
      id: 'east_stepped_approach',
      name: '东桥头阶梯引道',
      floor: 1,
      floorYMeters: r3(6 * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 186, x1: 221, y0: 6, y1: 74, z0: 25, z1: 79 }),
      walkable: true,
    }),
  ]),
  stairs: Object.freeze([
    Object.freeze({
      id: 'west_approach_steps',
      fromFloor: 0,
      toFloor: 1,
      boundsVoxels: Object.freeze({ x0: 2, x1: 38, y0: 6, y1: 32, z0: 25, z1: 79 }),
      direction: 'east',
    }),
    Object.freeze({
      id: 'east_approach_steps',
      fromFloor: 0,
      toFloor: 1,
      boundsVoxels: Object.freeze({ x0: 186, x1: 221, y0: 6, y1: 32, z0: 25, z1: 79 }),
      direction: 'west',
    }),
  ]),
  doors: Object.freeze([
    Object.freeze({
      id: 'west_bridgehead_gate_passage',
      face: 'left',
      floor: 1,
      clearWidthMeters: r3(52 * VOXEL_SIZE),
      clearHeightMeters: r3(42 * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 34, x1: 48, y0: 33, y1: 75, z0: 26, z1: 78 }),
    }),
    Object.freeze({
      id: 'east_bridgehead_gate_passage',
      face: 'right',
      floor: 1,
      clearWidthMeters: r3(52 * VOXEL_SIZE),
      clearHeightMeters: r3(42 * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 176, x1: 190, y0: 33, y1: 75, z0: 26, z1: 78 }),
    }),
  ]),
  waterCavities: Object.freeze([STREAM_CHANNEL_BASIN]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '青石单拱桥',
  nameZh: '青石单拱桥',
  nameEn: 'Bluestone Single-Arch Bridge',
  lore: '楔形大青石咬合成圆润单孔券拱，拱顶嵌镇水兽头楔石，两侧配分水金刚墙与阶梯引道，桥面微拱刻防滑横槽，立雕花望柱石灯栏杆与双端石砌桥头关柱。',
  category: 'building',
  archetype: 'ArchitecturalBuildingBase',
  baseClass: 'ArchitecturalBuildingBase',
  polityId: 'kingdom_greyharbor_south',
  stories: 1,
  footprintW: r3(222 * VOXEL_SIZE),
  footprintD: r3(102 * VOXEL_SIZE),
  wallHeightM: r3(facadePlan.plate * VOXEL_SIZE),
  totalHeightM: r3(116 * VOXEL_SIZE),
  roofStyle: 'open_arch_pylon_caps',
  massingTopology: 'single_arch_bridge_with_gate_pylons',
  signatureFeature: 'recessed_voussoir_arch_and_toll_pylons',
  voxelSize: VOXEL_SIZE,
  voxelSizeMeters: VOXEL_SIZE,
  gridDims: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
  waterBasin: STREAM_CHANNEL_BASIN,
  tags: Object.freeze(['bridge', 'bluestone', 'single_arch', 'waystation', 'infrastructure']),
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

// Coarse-quantized painter keeps rich stone tonal variation while supporting greedy meshing
function coarsePaint(kind, base, step = 4) {
  const fn = paint(kind, base);
  return (x, y, z) =>
    fn(Math.floor(x / step) * step, Math.floor(y / step) * step, Math.floor(z / step) * step);
}

// Smooth cambered bridge deck height profile with stepped approaches at both bridgeheads
function deckYAt(x) {
  const dx = Math.abs(x - CX);
  if (dx <= 72) {
    // Gentle parabolic arch crown from y = 50 at center down to y = 32 at gate piers (dx = 72)
    const t = dx / 72;
    return Math.round(50 - 18 * t * t);
  }
  // Stepped approach ramps from dx = 73..110 dropping in crisp 2-voxel steps from y = 32 to y = 6
  const stepIdx = Math.floor((dx - 73) / 3);
  return Math.max(6, 30 - stepIdx * 2);
}

function addBridgeLanternPier(g, cx, baseY, cz, P, glassSpecs, sideSign) {
  // Stepped stone pier shaft rising 18 voxels above deck
  clampBox(g, cx - 3, baseY, cz - 3, cx + 3, baseY + 3, cz + 3, P.bluestoneDarkFlat);
  clampBox(g, cx - 2, baseY + 4, cz - 2, cx + 2, baseY + 15, cz + 2, P.bluestoneTrim);
  // Carved waist collar
  clampBox(g, cx - 3, baseY + 9, cz - 3, cx + 3, baseY + 10, cz + 3, P.carvedLight);
  // Flared stone lantern tray
  clampBox(g, cx - 4, baseY + 16, cz - 4, cx + 4, baseY + 18, cz + 4, P.carvedLight);
  // Recessed lantern chamber with warm glow core and iron corner bars
  clampBox(g, cx - 2, baseY + 19, cz - 2, cx + 2, baseY + 25, cz + 2, P.lanternGlow, 'emissive_glass');
  for (const dx of [-2, 2]) {
    for (const dz of [-2, 2]) {
      clampBox(g, cx + dx, baseY + 19, cz + dz, cx + dx, baseY + 25, cz + dz, P.iron, 'forged_metal');
    }
  }
  // Tiered carved bluestone pagoda cap & bronze finial
  clampBox(g, cx - 4, baseY + 26, cz - 4, cx + 4, baseY + 27, cz + 4, P.slateCap);
  clampBox(g, cx - 3, baseY + 28, cz - 3, cx + 3, baseY + 29, cz + 3, P.bluestoneTrim);
  clampBox(g, cx - 2, baseY + 30, cz - 2, cx + 2, baseY + 30, cz + 2, P.slateCap);
  clampBox(g, cx - 1, baseY + 31, cz - 1, cx + 1, baseY + 32, cz + 1, P.bronze, 'forged_metal');
  clampBox(g, cx, baseY + 33, cz, cx, baseY + 34, cz, P.bronzeBright, 'forged_metal');

  glassSpecs.push({
    face: sideSign > 0 ? 'front' : 'rear',
    plane: cz + sideSign * 2,
    u: cx,
    v: baseY + 22,
    d: 0.4,
    size: [r3(4 * VOXEL_SIZE), r3(6 * VOXEL_SIZE)],
    tint: 0xffe49e,
  });
}

function addKeystoneBeastEmblem(g, zFace, sign, P) {
  const z0 = zFace + sign;
  const z1 = zFace + sign * 4;
  const z2 = zFace + sign * 6;
  const az = Math.min(z0, z1);
  const bz = Math.max(z0, z1);
  // Trapezoidal carved keystone block straddling the arch crown (y = 44..56)
  clampBox(g, CX - 5, 45, az, CX + 5, 55, bz, P.carvedLight);
  clampBox(g, CX - 6, 52, az, CX + 6, 56, bz, P.bluestoneTrim);
  // Projecting water-warding beast brow & snout relief
  clampBox(g, CX - 4, 49, Math.min(z1, z2), CX + 4, 52, Math.max(z1, z2), P.bluestoneTrim);
  clampBox(g, CX - 2, 46, Math.min(z1, z2), CX + 2, 49, Math.max(z1, z2), P.carvedLight);
  // Bronze beast eyes and hanging ring emblem
  clampBox(g, CX - 3, 51, z2, CX - 2, 51, z2, P.bronzeBright, 'forged_metal');
  clampBox(g, CX + 2, 51, z2, CX + 3, 51, z2, P.bronzeBright, 'forged_metal');
  clampBox(g, CX - 1, 46, z2, CX + 1, 47, z2, P.bronze, 'forged_metal');
  // Flanking volute scroll corbels
  for (const sx of [-1, 1]) {
    clampBox(g, CX + sx * 6, 48, az, CX + sx * 8, 53, bz, P.bluestoneDarkFlat);
    clampBox(g, CX + sx * 7, 50, z1, CX + sx * 9, 52, z1, P.carvedLight);
  }
}

function addSpandrelMedallion(g, cx, cy, zFace, sign, P) {
  // Carved blind stone drainage oculus / medallion on bridge spandrel wall
  const zOut = zFace + sign;
  const zDeep = zFace - sign * 2;
  g.clearBox(cx - 5, cy - 5, Math.min(zFace, zDeep), cx + 5, cy + 5, Math.max(zFace, zDeep));
  // Recessed dark stone backplate
  clampBox(g, cx - 5, cy - 5, zDeep, cx + 5, cy + 5, zDeep, P.bluestoneDeep);
  // Circular outer molded ring
  for (let dy = -6; dy <= 6; dy += 1) {
    for (let dx = -6; dx <= 6; dx += 1) {
      const dist = Math.hypot(dx, dy);
      if (dist >= 4.4 && dist <= 6.3) {
        clampBox(
          g,
          cx + dx,
          cy + dy,
          Math.min(zFace, zOut + sign),
          cx + dx,
          cy + dy,
          Math.max(zFace, zOut + sign),
          P.carvedLight
        );
      }
    }
  }
  // Central carved bronze-boss rosette
  clampBox(g, cx - 2, cy - 2, zFace - sign, cx + 2, cy + 2, zOut, P.bluestoneTrim);
  clampBox(g, cx - 1, cy - 1, zOut, cx + 1, cy + 1, zOut + sign, P.bronze, 'forged_metal');
}

function addTollPylon(g, cx, cz, P, glassSpecs, clothSpecs, isWest, isSouth) {
  // Monumental carved stone bridgehead gate pier / toll pylon rising from y = 0 to y = 115
  const x0 = cx - 7;
  const x1 = cx + 7;
  const z0 = cz - 8;
  const z1 = cz + 8;

  // 1. Heavy grounded battered pedestal base (y = 0..34)
  clampBox(g, x0 - 2, 0, z0 - 2, x1 + 2, 10, z1 + 2, P.foundationDark);
  clampBox(g, x0 - 1, 11, z0 - 1, x1 + 1, 24, z1 + 1, P.bluestoneDark);
  clampBox(g, x0, 25, z0, x1, 34, z1, P.bluestoneBody);
  // Stepped pedestal water-table cornice (y = 35..39)
  clampBox(g, x0 - 2, 35, z0 - 2, x1 + 2, 37, z1 + 2, P.carvedLight);
  clampBox(g, x0 - 1, 38, z0 - 1, x1 + 1, 39, z1 + 1, P.bluestoneTrim);

  // 2. Tapered pylon main shaft (y = 40..81) with projecting corner pilasters & recessed niches
  clampBox(g, x0 + 1, 40, z0 + 1, x1 - 1, 81, z1 - 1, P.bluestoneBody);
  // Four projecting corner pilasters with quoined rustication
  for (const px of [x0, x1 - 2]) {
    for (const pz of [z0, z1 - 2]) {
      clampBox(g, px, 40, pz, px + 2, 81, pz + 2, P.bluestoneTrim);
      for (let qy = 42; qy <= 78; qy += 6) {
        clampBox(g, px - 1, qy, pz - 1, px + 3, qy + 2, pz + 3, P.carvedLight);
      }
    }
  }
  // Horizontal carved belt stringcourses at y = 55..57 and y = 72..74
  clampBox(g, x0 - 1, 55, z0 - 1, x1 + 1, 56, z1 + 1, P.carvedLight);
  clampBox(g, x0 - 1, 72, z0 - 1, x1 + 1, 73, z1 + 1, P.carvedLight);

  // Recessed arched toll-tablet niches on all 4 vertical faces of the pylon (y = 44..69)
  // Front/Rear (Z faces)
  for (const zNiche of [z0, z1]) {
    const dir = zNiche === z0 ? -1 : 1;
    const zIn = zNiche - dir * 2;
    g.clearBox(cx - 3, 45, Math.min(zNiche, zIn), cx + 3, 68, Math.max(zNiche, zIn));
    clampBox(g, cx - 3, 45, zIn - dir, cx + 3, 68, zIn - dir, P.bluestoneDeep);
    // Molded niche sill & keystone lintel
    clampBox(g, cx - 4, 43, Math.min(zNiche, zNiche + dir * 2), cx + 4, 44, Math.max(zNiche, zNiche + dir * 2), P.carvedLight);
    clampBox(g, cx - 4, 69, Math.min(zNiche, zNiche + dir * 2), cx + 4, 70, Math.max(zNiche, zNiche + dir * 2), P.carvedLight);
    // Inscribed bronze toll plaque inside the lower niche
    clampBox(g, cx - 2, 48, zIn, cx + 2, 57, zIn, P.bronze, 'forged_metal');
    clampBox(g, cx - 1, 61, zIn, cx + 1, 65, zIn, P.lanternGlow, 'emissive_glass');
  }
  // Left/Right (X faces)
  for (const xNiche of [x0, x1]) {
    const dir = xNiche === x0 ? -1 : 1;
    const xIn = xNiche - dir * 2;
    g.clearBox(Math.min(xNiche, xIn), 45, cz - 4, Math.max(xNiche, xIn), 68, cz + 4);
    clampBox(g, xIn - dir, 45, cz - 4, xIn - dir, 68, cz + 4, P.bluestoneDeep);
    clampBox(g, Math.min(xNiche, xNiche + dir * 2), 43, cz - 5, Math.max(xNiche, xNiche + dir * 2), 44, cz + 5, P.carvedLight);
    clampBox(g, Math.min(xNiche, xNiche + dir * 2), 69, cz - 5, Math.max(xNiche, xNiche + dir * 2), 70, cz + 5, P.carvedLight);
    clampBox(g, xIn, 48, cz - 2, xIn, 57, cz + 2, P.bronze, 'forged_metal');
    clampBox(g, xIn, 61, cz - 1, xIn, 65, cz + 1, P.lanternGlow, 'emissive_glass');
  }

  // 3. Corbelled upper gallery cornice (y = 80..83)
  clampBox(g, x0 - 2, 80, z0 - 2, x1 + 2, 81, z1 + 2, P.bluestoneTrim);
  clampBox(g, x0 - 3, 82, z0 - 3, x1 + 3, 83, z1 + 3, P.carvedLight);

  // 4. Open stone beacon lantern gallery (y = 84..94)
  for (const px of [x0, x1 - 2]) {
    for (const pz of [z0, z1 - 2]) {
      clampBox(g, px, 84, pz, px + 2, 94, pz + 2, P.bluestoneTrim);
    }
  }
  // Glowing amber beacon core with forged iron mullion cage
  clampBox(g, cx - 3, 85, cz - 3, cx + 3, 93, cz + 3, P.lanternGlow, 'emissive_glass');
  for (const dx of [-3, 0, 3]) {
    for (const dz of [-3, 3]) {
      clampBox(g, cx + dx, 84, cz + dz, cx + dx, 94, cz + dz, P.iron, 'forged_metal');
    }
  }
  for (const dz of [-3, 0, 3]) {
    for (const dx of [-3, 3]) {
      clampBox(g, cx + dx, 84, cz + dz, cx + dx, 94, cz + dz, P.iron, 'forged_metal');
    }
  }
  // Low stone gallery balustrade around beacon base
  clampBox(g, x0, 84, z0, x1, 86, z0 + 1, P.carvedLight);
  clampBox(g, x0, 84, z1 - 1, x1, 86, z1, P.carvedLight);
  clampBox(g, x0, 84, z0, x0 + 1, 86, z1, P.carvedLight);
  clampBox(g, x1 - 1, 84, z0, x1, 86, z1, P.carvedLight);

  // 5. Stepped pyramidal bluestone hip roof cap (y = 95..109) + bronze finial spire (y = 110..115)
  clampBox(g, x0 - 4, 95, z0 - 4, x1 + 4, 96, z1 + 4, P.slateCap);
  clampBox(g, x0 - 3, 97, z0 - 3, x1 + 3, 98, z1 + 3, P.bluestoneTrim);
  clampBox(g, x0 - 1, 99, z0 - 1, x1 + 1, 100, z1 + 1, P.slateCap);
  clampBox(g, x0 + 1, 101, z0 + 1, x1 - 1, 102, z1 - 1, P.bluestoneTrim);
  clampBox(g, x0 + 3, 103, z0 + 3, x1 - 3, 105, z1 - 3, P.slateCap);
  clampBox(g, x0 + 4, 106, z0 + 4, x1 - 4, 108, z1 - 4, P.carvedLight);
  clampBox(g, cx - 2, 109, cz - 2, cx + 2, 110, cz + 2, P.bronze, 'forged_metal');
  clampBox(g, cx - 1, 111, cz - 1, cx + 1, 112, cz + 1, P.bronzeBright, 'forged_metal');
  clampBox(g, cx, 113, cz, cx, 115, cz, P.bronzeBright, 'forged_metal');

  // 6. Forged iron bracket arm projecting toward the roadway with hanging toll lantern (y = 75..81)
  const inwardZ = isSouth ? -1 : 1;
  const armZ0 = isSouth ? z0 - 7 : z1 + 1;
  const armZ1 = isSouth ? z0 - 1 : z1 + 7;
  clampBox(g, cx - 1, 79, armZ0, cx + 1, 80, armZ1, P.iron, 'forged_metal');
  clampBox(g, cx, 76, isSouth ? z0 - 3 : z1 + 3, cx, 78, isSouth ? z0 - 1 : z1 + 1, P.iron, 'forged_metal');
  const lanZ = isSouth ? z0 - 6 : z1 + 6;
  clampBox(g, cx - 1, 74, lanZ - 1, cx + 1, 78, lanZ + 1, P.lanternGlow, 'emissive_glass');
  clampBox(g, cx - 2, 78, lanZ - 2, cx + 2, 79, lanZ + 2, P.bronze, 'forged_metal');
  clampBox(g, cx - 2, 73, lanZ - 2, cx + 2, 74, lanZ + 2, P.iron, 'forged_metal');

  // Beacon glazing planes
  glassSpecs.push(
    {
      face: isSouth ? 'front' : 'rear',
      plane: isSouth ? z1 : z0,
      u: cx,
      v: 89,
      d: -1.5,
      size: [r3(6 * VOXEL_SIZE), r3(8 * VOXEL_SIZE)],
      tint: 0xffe094,
    },
    {
      face: isWest ? 'left' : 'right',
      plane: isWest ? x0 : x1,
      u: cz,
      v: 89,
      d: -1.5,
      size: [r3(6 * VOXEL_SIZE), r3(8 * VOXEL_SIZE)],
      tint: 0xffe094,
    }
  );

  // Subtle heraldic bridgehead toll pennant on outer face of pylon
  const outerX = isWest ? x0 - 2.5 : x1 + 2.5;
  clothSpecs.push({
    pos: [outerX, 74, cz + inwardZ * 0.5],
    size: [0.46, 0.92],
    rotation: [0, isWest ? -Math.PI * 0.5 : Math.PI * 0.5, 0],
    tint: P.bannerBlue,
    pin: 'top',
    amplitude: 0.045,
  });
}

export function build(ctx = {}) {
  const g = grid(DIM_X, DIM_Y, DIM_Z, VOXEL_SIZE);

  const P = {
    foundationDark: coarsePaint('ashlar', 0x454d54, 4),
    streamCobble: coarsePaint('ashlar', 0x525a61, 4),
    bluestoneDeep: 0x3b434a,
    bluestoneDark: coarsePaint('ashlar', 0x58636d, 4),
    bluestoneDarkFlat: 0x58636d,
    bluestoneBody: coarsePaint('ashlar', 0x6f7c87, 4),
    bluestoneBodyFlat: 0x6f7c87,
    bluestoneTrim: 0x8a97a2,
    carvedLight: 0xa4b0b9,
    mortarJoint: 0x434b52,
    slateCap: coarsePaint('tile', 0x47535e, 4),
    deckPaver: coarsePaint('ashlar', 0x7b858c, 4),
    deckGroove: 0x59626a,
    wheelTrack: 0x959ea4,
    mossAccent: 0x567054,
    mossLight: 0x6c8765,
    iron: 0x343b42,
    bronze: 0xb98d44,
    bronzeBright: 0xd4aa58,
    lanternGlow: 0xffe396,
    bannerBlue: 0x2f5373,
  };

  const glassSpecs = [];
  const clothSpecs = [];

  // =========================================================================
  // 1. GROUNDED FOUNDATION & DRY-STONE STREAM CHANNEL (y = 0..10)
  // =========================================================================
  // Full grounded base slab from y = 0 (occupied x = 2..221, z = 2..101)
  clampBox(g, 2, 0, 2, 221, 2, 101, P.foundationDark);
  // Recessed dry-stone river-cobble bed under the arch (y = 0..3, x = 76..148, z = 2..101)
  // Strictly dry-stone cobbles at y = 0..3; y = 4..16 stays 100% open air for live shader water!
  clampBox(g, 76, 3, 2, 148, 3, 101, P.streamCobble);
  // Subtle dry-stone river-bed cobble ribs across the channel floor for authentic masonry texture
  for (let z = 6; z <= 96; z += 10) {
    clampBox(g, 78, 3, z, 146, 3, z + 1, P.bluestoneDarkFlat);
  }
  // Stepped dry-stone embankment curbs framing the stream channel banks
  for (const [bx0, bx1] of [
    [66, 76],
    [148, 158],
  ]) {
    clampBox(g, bx0, 3, 2, bx1, 7, 101, P.bluestoneDark);
    clampBox(g, bx0 + 1, 8, 4, bx1 - 1, 10, 99, P.bluestoneTrim);
  }

  // =========================================================================
  // 2. BATTERED ABUTMENTS, MAIN ARCH BARREL VAULT & DECK CAMBER
  // =========================================================================
  const Z_MAIN_0 = 18;
  const Z_MAIN_1 = 86;

  // Fill bridge structural body column-by-column along X following deckYAt(x)
  // while carving the clean semicircular single-arch opening underneath!
  for (let x = 2; x <= 221; x += 1) {
    const dy = deckYAt(x);
    const dx = x - CX;
    const insideArchX = Math.abs(dx) < ARCH_R;
    const archSoffitY = insideArchX
      ? ARCH_SPRING_Y + Math.ceil(Math.sqrt(ARCH_R * ARCH_R - dx * dx))
      : 3;

    // Main bridge body (z = 18..86)
    const yStart = insideArchX ? archSoffitY : 3;
    if (yStart <= dy) {
      clampBox(g, x, yStart, Z_MAIN_0, x, dy - 1, Z_MAIN_1, P.bluestoneBody);
    }

    // Battered lower abutment skirts outside the arch span (x = 12..77 and x = 147..212)
    if (!insideArchX && x >= 12 && x <= 212) {
      const maxSkirtY = Math.min(dy - 2, 24);
      if (maxSkirtY >= 3) {
        clampBox(g, x, 3, 12, x, Math.min(maxSkirtY, 9), 92, P.foundationDark);
      }
      if (maxSkirtY >= 10) {
        clampBox(g, x, 10, 14, x, Math.min(maxSkirtY, 16), 90, P.bluestoneDark);
      }
      if (maxSkirtY >= 17) {
        clampBox(g, x, 17, 16, x, Math.min(maxSkirtY, 22), 88, P.bluestoneBody);
      }
    }

    // Roadway paving surface with anti-slip transverse grooves & twin cart-wheel flagstone tracks
    const isGroove = x % 4 === 0;
    clampBox(g, x, dy, 24, x, dy, 80, isGroove ? P.deckGroove : P.deckPaver);
    if (!isGroove) {
      clampBox(g, x, dy, 35, x, dy, 41, P.wheelTrack);
      clampBox(g, x, dy, 63, x, dy, 69, P.wheelTrack);
    }
  }

  // Coffered stone transverse arch ribs under the barrel vault for rich under-arch depth
  for (const rz of [26, 38, 52, 66, 78]) {
    for (let dx = -ARCH_R; dx <= ARCH_R; dx += 1) {
      const yInner = ARCH_SPRING_Y + Math.ceil(Math.sqrt(Math.max(0, ARCH_R * ARCH_R - dx * dx)));
      clampBox(g, CX + dx, yInner - 1, rz - 1, CX + dx, yInner + 1, rz + 1, P.bluestoneTrim);
    }
  }

  // Mossy weathering accents along the lower abutment waterline
  for (const mx of [70, 75, 149, 154]) {
    clampBox(g, mx - 2, 4, 14, mx + 2, 8, 22, P.mossAccent);
    clampBox(g, mx - 2, 4, 82, mx + 2, 8, 90, P.mossAccent);
    clampBox(g, mx - 1, 7, 15, mx + 1, 10, 19, P.mossLight);
    clampBox(g, mx - 1, 7, 85, mx + 1, 10, 89, P.mossLight);
  }

  // =========================================================================
  // 3. CUTWATER STARLING BUTTRESSES & EMBANKMENT WING-WALLS
  // =========================================================================
  // Triangular/stepped cutwater starlings flanking the arch springings (front & rear)
  for (const bx of [72, 152]) {
    for (const side of [-1, 1]) {
      const zBase = side > 0 ? Z_MAIN_1 : Z_MAIN_0;
      for (let tier = 0; tier < 5; tier += 1) {
        const y0 = 3 + tier * 8;
        const y1 = Math.min(44, y0 + 7);
        const halfW = 7 - tier;
        const proj = 11 - tier * 2;
        const za = side > 0 ? zBase + 1 : zBase - proj;
        const zb = side > 0 ? zBase + proj : zBase - 1;
        clampBox(
          g,
          bx - halfW,
          y0,
          za,
          bx + halfW,
          y1,
          zb,
          tier % 2 === 0 ? P.bluestoneDark : P.bluestoneBody
        );
        // Projecting cutwater prow nose
        const prowZ = side > 0 ? zb + 2 : za - 2;
        clampBox(
          g,
          bx - Math.max(1, halfW - 3),
          y0,
          Math.min(zb, prowZ),
          bx + Math.max(1, halfW - 3),
          y1 - 1,
          Math.max(za, prowZ),
          P.bluestoneTrim
        );
        // Molded stone drip-cap at each buttress setback
        clampBox(
          g,
          bx - halfW - 1,
          y1,
          Math.min(za, prowZ),
          bx + halfW + 1,
          y1,
          Math.max(zb, prowZ),
          P.carvedLight
        );
      }
    }
  }

  // Flared embankment wing-walls at West (x = 2..34) and East (x = 190..221), extending to z = 2..101
  for (const isWest of [true, false]) {
    for (let s = 0; s < 32; s += 1) {
      const x = isWest ? 34 - s : 190 + s;
      const topY = Math.max(14, 34 - Math.floor(s / 2));
      const flare = Math.min(14, Math.floor(s / 2));
      // North wing-wall
      const zn0 = Math.max(2, 16 - flare);
      clampBox(g, x, 3, zn0, x, topY, 23, P.bluestoneBody);
      clampBox(g, x, topY + 1, zn0 - 1, x, topY + 2, 24, P.carvedLight);
      // South wing-wall
      const zs1 = Math.min(101, 88 + flare);
      clampBox(g, x, 3, 81, x, topY, zs1, P.bluestoneBody);
      clampBox(g, x, topY + 1, 80, x, topY + 2, zs1 + 1, P.carvedLight);
    }
    // End terminal carved stone bollards & relief buttresses on the wing-walls
    const endX = isWest ? 4 : 219;
    const midX = isWest ? 18 : 205;
    for (const pz of [5, 98]) {
      clampBox(g, endX - 2, 3, pz - 3, endX + 2, 22, pz + 3, P.bluestoneTrim);
      clampBox(g, endX - 3, 23, pz - 4, endX + 3, 24, pz + 4, P.carvedLight);
      clampBox(g, endX - 1, 25, pz - 1, endX + 1, 27, pz + 1, P.bronze, 'forged_metal');
    }
    for (const pz of [10, 93]) {
      clampBox(g, midX - 2, 3, pz - 3, midX + 2, 28, pz + 3, P.bluestoneDarkFlat);
      clampBox(g, midX - 3, 29, pz - 4, midX + 3, 30, pz + 4, P.carvedLight);
    }
  }

  // =========================================================================
  // 4. RECESSED VOUSSOIR ARCH RINGS, KEYSTONE EMBLEM & SPANDREL RELIEF
  // =========================================================================
  const fFront = wallFrame(g, 'front', Z_MAIN_1);
  const fRear = wallFrame(g, 'rear', Z_MAIN_0);

  for (const [stamp, zFace, sign] of [
    [fFront, Z_MAIN_1, 1],
    [fRear, Z_MAIN_0, -1],
  ]) {
    // Inner recessed archivolt ring
    archRing(stamp, {
      center: CX,
      spring: ARCH_SPRING_Y,
      radius: ARCH_R,
      thickness: 3,
      depth: 4,
      stone: P.bluestoneTrim,
      joint: P.mortarJoint,
      key: P.carvedLight,
    });
    // Outer bold projecting voussoir arch ring
    archRing(stamp, {
      center: CX,
      spring: ARCH_SPRING_Y,
      radius: ARCH_R + 3,
      thickness: 4,
      depth: 5,
      stone: P.carvedLight,
      joint: P.mortarJoint,
      key: P.bronze,
    });

    // Carved beast-head keystone emblem at the arch crown
    addKeystoneBeastEmblem(g, zFace, sign, P);

    // Rusticated horizontal stone relief courses across the spandrels & abutments
    for (const ry of [14, 21, 28, 35, 42]) {
      for (const [rx0, rx1] of [
        [48, 76],
        [148, 176],
      ]) {
        if (ry <= deckYAt(rx0) - 3) {
          stamp(rx0, ry, 1, rx1, ry + 1, 2, ry % 14 === 0 ? P.carvedLight : P.bluestoneTrim);
        }
      }
    }

    // Stepped stone pilasters framing the spandrel bays
    for (const px of [54, 170]) {
      steppedPier(stamp, {
        center: px,
        base: 10,
        spring: Math.min(34, deckYAt(px) - 2),
        half: 3,
        stone: P.bluestoneTrim,
        trim: P.carvedLight,
      });
    }

    // Carved blind circular spandrel medallions flanking the arch
    addSpandrelMedallion(g, 83, 41, zFace, sign, P);
    addSpandrelMedallion(g, 141, 41, zFace, sign, P);

    // Corbelled deck stringcourse cornice & dentils following the bridge camber
    for (let x = 44; x <= 180; x += 1) {
      const dy = deckYAt(x);
      stamp(x, dy - 3, 1, x, dy - 2, 2, P.bluestoneTrim);
      stamp(x, dy - 1, 1, x, dy + 1, 4, P.carvedLight);
      if (x % 6 === 0) {
        stamp(x - 1, dy - 5, 1, x + 1, dy - 3, 3, P.bluestoneDarkFlat);
      }
    }

    // Carved stone rainwater scuppers / gargoyle spouts projecting from the deck cornice
    for (const sx of [64, 92, 132, 160]) {
      const dy = deckYAt(sx);
      stamp(sx - 1, dy - 2, 2, sx + 1, dy, 6, P.bluestoneTrim);
      stamp(sx, dy - 1, 5, sx, dy - 1, 7, P.carvedLight);
    }
  }

  // =========================================================================
  // 5. PIERCED BALUSTRADED STONE PARAPETS & CARVED LANTERN PIERS
  // =========================================================================
  for (let x = 49; x <= 175; x += 1) {
    const dy = deckYAt(x);
    for (const [z0, z1] of [
      [19, 23],
      [81, 85],
    ]) {
      // Molded stone parapet plinth curb
      clampBox(g, x, dy + 1, z0, x, dy + 4, z1, P.bluestoneDarkFlat);
      // Molded coping handrail (projecting 1 voxel wider for crisp shadow line)
      clampBox(g, x, dy + 14, z0 - 1, x, dy + 16, z1 + 1, P.carvedLight);
      // Pierced carved stone balusters (2 voxels solid, 3 voxels open void)
      const mod = (x - 49) % 5;
      if (mod === 0 || mod === 1) {
        clampBox(g, x, dy + 5, z0 + 1, x, dy + 13, z1 - 1, P.bluestoneTrim);
        if (mod === 0) {
          clampBox(g, x, dy + 8, z0, x, dy + 10, z1, P.carvedLight);
        }
      }
    }
  }

  // Low stepped stone parapet curbs along the west & east approach ramps (x = 4..33 and x = 191..220)
  for (const [rx0, rx1] of [
    [4, 33],
    [191, 220],
  ]) {
    for (let x = rx0; x <= rx1; x += 1) {
      const dy = deckYAt(x);
      for (const [z0, z1] of [
        [20, 24],
        [80, 84],
      ]) {
        clampBox(g, x, dy + 1, z0, x, dy + 8, z1, P.bluestoneBody);
        clampBox(g, x, dy + 9, z0 - 1, x, dy + 10, z1 + 1, P.carvedLight);
        if (x % 6 === 0) {
          clampBox(g, x - 1, dy + 3, z0 - 1, x + 1, dy + 7, z1 + 1, P.bluestoneTrim);
        }
      }
    }
  }

  // Carved lotus lantern piers along both north and south parapets
  for (const lx of [62, 87, 112, 137, 162]) {
    const dy = deckYAt(lx);
    addBridgeLanternPier(g, lx, dy + 1, 21, P, glassSpecs, -1);
    addBridgeLanternPier(g, lx, dy + 1, 83, P, glassSpecs, 1);
  }

  // =========================================================================
  // 6. TWIN MONUMENTAL BRIDGEHEAD STONE GATE PIERS / TOLL PYLONS
  // =========================================================================
  addTollPylon(g, 41, 17, P, glassSpecs, clothSpecs, true, false);
  addTollPylon(g, 41, 87, P, glassSpecs, clothSpecs, true, true);
  addTollPylon(g, 183, 17, P, glassSpecs, clothSpecs, false, false);
  addTollPylon(g, 183, 87, P, glassSpecs, clothSpecs, false, true);

  // Re-assert clean open under-arch dry-stone stream cavity (y = 4..16, x = 77..147, z = 4..99)
  // while keeping the barrel vault above intact!
  for (let x = 78; x <= 146; x += 1) {
    const dx = x - CX;
    const soffit = ARCH_SPRING_Y + Math.ceil(Math.sqrt(Math.max(0, ARCH_R * ARCH_R - dx * dx)));
    if (soffit > 4) {
      g.clearBox(x, 4, 2, x, soffit - 2, 101);
    }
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
        phase: r3(idx * 0.79),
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
