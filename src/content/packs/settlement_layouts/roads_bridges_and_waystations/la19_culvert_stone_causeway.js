/**
 * @file src/content/packs/settlement_layouts/roads_bridges_and_waystations/la19_culvert_stone_causeway.js
 * Skill 15 Mastercraft standalone architecture module for LA19 Roads, Bridges and Waystations:
 * `c10_rdw_culvert_stone_causeway` (涵洞石路堤 / Box-Culvert Masonry Causeway).
 *
 * Monumental raised ashlar-masonry imperial highway causeway:
 * - Grounded at y = 0 with a recessed dry-stone twin-passage box-culvert drainage channel
 *   recorded in `spec.waterBasin` and `interiorMeta.waterCavities` (zero painted water planes).
 * - Heavy dressed-stone twin box culverts separated by a projecting cutwater central pier,
 *   flanked by battered embankment wing walls and stepped ashlar retaining buttresses.
 * - Cobblestone carriage roadbed with twin flagstone wheel tracks, recessed stone curb drains
 *   with slotted iron grates, carved rainwater scuppers, and stepped approach ramps.
 * - Articulated stone parapet walls featuring a carved imperial milestone obelisk on a south
 *   terrace bastion and a matching north-east boundary stele.
 * - Compact stone-and-timber highway toll/archway gatehouse spanning the central causeway deck
 *   with rusticated toll piers, carriage archway, half-timbered watch gallery, recessed warm
 *   mullioned windows, overhanging slate roof, and bronze ridge finials.
 */

import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c10_rdw_culvert_stone_causeway';

const VOXEL_SIZE = 1 / 16; // 0.0625m
const DIM_X = 224; // 14.00m along imperial highway axis
const DIM_Y = 120; // 7.50m vertical envelope
const DIM_Z = 104; // 6.50m across causeway and wing-wall width

const CX = 112;
const CZ = 52;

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

const CULVERT_CHANNEL_BASIN = Object.freeze({
  id: 'twin_box_culvert_drainage_channel',
  kind: 'culvert_channel',
  bedY: r4(4 * VOXEL_SIZE),
  lipY: r4(13 * VOXEL_SIZE),
  surfaceY: r4(10.8 * VOXEL_SIZE),
  boundsVoxels: Object.freeze({ x0: 80, y0: 4, z0: 4, x1: 144, y1: 13, z1: 99 }),
  min: localNominal(80, 4, 4),
  max: localNominal(145, 13, 100),
  liveShaderWater: true,
});

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  storyHeightsMeters: Object.freeze([r3(36 * VOXEL_SIZE), r3(34 * VOXEL_SIZE)]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'causeway_carriage_roadbed',
      name: '涵洞石路堤主车行道',
      floor: 1,
      floorYMeters: r3(36 * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 32, x1: 192, y0: 36, y1: 68, z0: 25, z1: 79 }),
      walkable: true,
    }),
    Object.freeze({
      id: 'west_causeway_approach',
      name: '西端石砌引道',
      floor: 1,
      floorYMeters: r3(14 * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 2, x1: 31, y0: 14, y1: 60, z0: 25, z1: 79 }),
      walkable: true,
    }),
    Object.freeze({
      id: 'east_causeway_approach',
      name: '东端石砌引道',
      floor: 1,
      floorYMeters: r3(14 * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 193, x1: 221, y0: 14, y1: 60, z0: 25, z1: 79 }),
      walkable: true,
    }),
    Object.freeze({
      id: 'toll_gatehouse_watch_chamber',
      name: '路堤关税关楼值守室',
      floor: 2,
      floorYMeters: r3(71 * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 93, x1: 131, y0: 71, y1: 93, z0: 22, z1: 82 }),
      walkable: true,
    }),
  ]),
  stairs: Object.freeze([
    Object.freeze({
      id: 'west_approach_ramp',
      fromFloor: 0,
      toFloor: 1,
      boundsVoxels: Object.freeze({ x0: 2, x1: 31, y0: 14, y1: 36, z0: 25, z1: 79 }),
      direction: 'east',
    }),
    Object.freeze({
      id: 'east_approach_ramp',
      fromFloor: 0,
      toFloor: 1,
      boundsVoxels: Object.freeze({ x0: 193, x1: 221, y0: 14, y1: 36, z0: 25, z1: 79 }),
      direction: 'west',
    }),
  ]),
  doors: Object.freeze([
    Object.freeze({
      id: 'west_toll_arch_passage',
      face: 'left',
      floor: 1,
      clearWidthMeters: r3(48 * VOXEL_SIZE),
      clearHeightMeters: r3(30 * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 90, x1: 100, y0: 37, y1: 67, z0: 28, z1: 76 }),
    }),
    Object.freeze({
      id: 'east_toll_arch_passage',
      face: 'right',
      floor: 1,
      clearWidthMeters: r3(48 * VOXEL_SIZE),
      clearHeightMeters: r3(30 * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 124, x1: 134, y0: 37, y1: 67, z0: 28, z1: 76 }),
    }),
  ]),
  waterCavities: Object.freeze([CULVERT_CHANNEL_BASIN]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '涵洞石路堤',
  nameZh: '涵洞石路堤',
  nameEn: 'Box-Culvert Masonry Causeway',
  lore: '帝国官道高筑块石路堤，堤腹开凿双孔方涵泄洪通道并以分水石墩相隔，外翼展布收分护坡挡墙；堤顶铺设鹅卵石车行道与双侧排水明沟，沿石砌女儿墙矗立雕铭里程方尖碑，中段跨道建石木结构关税关楼以扼官道咽喉。',
  category: 'building',
  archetype: 'SettlementLayoutPlannerBase',
  baseClass: 'SettlementLayoutPlannerBase',
  polityId: 'kingdom_greyharbor_south',
  stories: 2,
  footprintW: r3(220 * VOXEL_SIZE),
  footprintD: r3(100 * VOXEL_SIZE),
  wallHeightM: r3(facadePlan.plate * VOXEL_SIZE),
  totalHeightM: r3(116 * VOXEL_SIZE),
  roofStyle: 'gable_hip_gatehouse_over_causeway',
  massingTopology: 'raised_box_culvert_causeway_with_toll_gatehouse',
  signatureFeature: 'twin_box_culvert_milestone_obelisk_and_toll_gatehouse',
  voxelSize: VOXEL_SIZE,
  voxelSizeMeters: VOXEL_SIZE,
  gridDims: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
  waterBasin: CULVERT_CHANNEL_BASIN,
  tags: Object.freeze([
    'causeway',
    'box_culvert',
    'masonry',
    'milestone_obelisk',
    'toll_gatehouse',
    'waystation',
    'infrastructure',
  ]),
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

function clampBox(g, x0, y0, z0, x1, y1, z1, color, mat = 'ashlar') {
  const ax = Math.max(0, Math.min(g.dimX - 1, Math.round(Math.min(x0, x1))));
  const bx = Math.max(0, Math.min(g.dimX - 1, Math.round(Math.max(x0, x1))));
  const ay = Math.max(0, Math.min(g.dimY - 1, Math.round(Math.min(y0, y1))));
  const by = Math.max(0, Math.min(g.dimY - 1, Math.round(Math.max(y0, y1))));
  const az = Math.max(0, Math.min(g.dimZ - 1, Math.round(Math.min(z0, z1))));
  const bz = Math.max(0, Math.min(g.dimZ - 1, Math.round(Math.max(z0, z1))));
  g.box(ax, ay, az, bx, by, bz, color, mat);
}

// Coarse-quantized painter keeps rich stone/timber tonal variation while supporting greedy meshing
function coarsePaint(kind, base, step = 4) {
  const fn = paint(kind, base);
  return (x, y, z) =>
    fn(Math.floor(x / step) * step, Math.floor(y / step) * step, Math.floor(z / step) * step);
}

// Raised imperial highway causeway deck profile: flat crown y = 36 across x = 32..192,
// with stepped stone approach ramps dropping gently to y = 16 at x = 2..31 and x = 193..221.
function deckYAt(x) {
  if (x >= 32 && x <= 192) return 36;
  const dist = x < 32 ? 32 - x : x - 192;
  const stepIdx = Math.floor((dist - 1) / 3);
  return Math.max(16, 34 - stepIdx * 2);
}

function addParapetLanternBollard(g, cx, baseY, cz, P, glassSpecs, sideSign) {
  clampBox(g, cx - 3, baseY, cz - 3, cx + 3, baseY + 3, cz + 3, P.ashlarDarkFlat);
  clampBox(g, cx - 2, baseY + 4, cz - 2, cx + 2, baseY + 14, cz + 2, P.ashlarTrim);
  clampBox(g, cx - 3, baseY + 8, cz - 3, cx + 3, baseY + 9, cz + 3, P.carvedLight);
  clampBox(g, cx - 3, baseY + 15, cz - 3, cx + 3, baseY + 16, cz + 3, P.carvedLight);
  // Warm iron-caged roadway lantern
  clampBox(g, cx - 1, baseY + 17, cz - 1, cx + 1, baseY + 21, cz + 1, P.lanternGlow, 'emissive_glass');
  for (const dx of [-2, 2]) {
    for (const dz of [-2, 2]) {
      clampBox(g, cx + dx, baseY + 17, cz + dz, cx + dx, baseY + 21, cz + dz, P.iron, 'forged_metal');
    }
  }
  clampBox(g, cx - 3, baseY + 22, cz - 3, cx + 3, baseY + 23, cz + 3, P.slateTileFlat, 'tile');
  clampBox(g, cx - 2, baseY + 24, cz - 2, cx + 2, baseY + 24, cz + 2, P.ashlarTrim);
  clampBox(g, cx - 1, baseY + 25, cz - 1, cx + 1, baseY + 26, cz + 1, P.bronze, 'forged_metal');

  glassSpecs.push({
    face: sideSign > 0 ? 'front' : 'rear',
    plane: cz + sideSign * 2,
    u: cx,
    v: baseY + 19,
    d: 0.35,
    size: [r3(3 * VOXEL_SIZE), r3(4 * VOXEL_SIZE)],
    tint: 0xffe49e,
  });
}

function addMilestoneObelisk(g, cx, cz, P, glassSpecs, isSouth) {
  // Grounded bastion pedestal projecting from the causeway retaining wall (y = 0..38)
  clampBox(g, cx - 8, 0, cz - 8, cx + 8, 12, cz + 8, P.foundationDark, 'stone');
  clampBox(g, cx - 7, 13, cz - 7, cx + 7, 26, cz + 7, P.ashlarDark);
  clampBox(g, cx - 6, 27, cz - 6, cx + 6, 36, cz + 6, P.ashlarBody);
  // Stepped bastion terrace cornice (y = 37..40)
  clampBox(g, cx - 8, 37, cz - 8, cx + 8, 38, cz + 8, P.ashlarTrim);
  clampBox(g, cx - 9, 39, cz - 9, cx + 9, 40, cz + 9, P.carvedLight);

  // Carved obelisk plinth & inscribed bronze imperial mileage tablets (y = 41..55)
  clampBox(g, cx - 6, 41, cz - 6, cx + 6, 44, cz + 6, P.ashlarDarkFlat);
  clampBox(g, cx - 5, 45, cz - 5, cx + 5, 53, cz + 5, P.ashlarTrim);
  clampBox(g, cx - 6, 54, cz - 6, cx + 6, 55, cz + 6, P.carvedLight);
  // Four recessed bronze mileage plaques
  clampBox(g, cx - 3, 47, cz + 5, cx + 3, 52, cz + 6, P.bronze, 'forged_metal');
  clampBox(g, cx - 3, 47, cz - 6, cx + 3, 52, cz - 5, P.bronze, 'forged_metal');
  clampBox(g, cx - 6, 47, cz - 3, cx - 5, 52, cz + 3, P.bronze, 'forged_metal');
  clampBox(g, cx + 5, 47, cz - 3, cx + 6, 52, cz + 3, P.bronze, 'forged_metal');

  // Tapered monolithic carved stone obelisk shaft (y = 56..86) with inlaid rune/distance bands
  clampBox(g, cx - 4, 56, cz - 4, cx + 4, 67, cz + 4, P.ashlarBody);
  clampBox(g, cx - 5, 62, cz - 5, cx + 5, 63, cz + 5, P.carvedLight);
  clampBox(g, cx - 3, 68, cz - 3, cx + 3, 79, cz + 3, P.ashlarTrim);
  clampBox(g, cx - 4, 74, cz - 4, cx + 4, 75, cz + 4, P.bronze, 'forged_metal');
  clampBox(g, cx - 2, 80, cz - 2, cx + 2, 87, cz + 2, P.carvedLight);

  // Small recessed wayfinder beacon niche on outer face of shaft (y = 69..73)
  const dir = isSouth ? 1 : -1;
  clampBox(g, cx - 1, 69, cz + dir * 3, cx + 1, 72, cz + dir * 3, P.lanternGlow, 'emissive_glass');
  glassSpecs.push({
    face: isSouth ? 'front' : 'rear',
    plane: cz + dir * 3,
    u: cx,
    v: 70.5,
    d: 0.3,
    size: [r3(3 * VOXEL_SIZE), r3(4 * VOXEL_SIZE)],
    tint: 0xffe49e,
  });

  // Stepped gilded bronze pyramidion cap (y = 88..95)
  clampBox(g, cx - 3, 88, cz - 3, cx + 3, 89, cz + 3, P.bronze, 'forged_metal');
  clampBox(g, cx - 2, 90, cz - 2, cx + 2, 91, cz + 2, P.bronzeBright, 'forged_metal');
  clampBox(g, cx - 1, 92, cz - 1, cx + 1, 93, cz + 1, P.bronzeBright, 'forged_metal');
  clampBox(g, cx, 94, cz, cx, 95, cz, P.bronzeBright, 'forged_metal');
}

function addTollGatehouse(g, P, glassSpecs, clothSpecs) {
  // Compact stone-and-timber highway toll/archway gatehouse spanning the causeway deck
  // X span: 88..136 (3.00m deep along road), Z span: 14..90 (4.75m wide across road)
  // Carriage archway clear passage: z = 28..76, y = 37..67 (3.00m wide x 1.88m clear arch)
  const X0 = 90;
  const X1 = 134;
  const Z_N0 = 14;
  const Z_N1 = 27;
  const Z_S0 = 77;
  const Z_S1 = 90;

  // 1. Heavy stone toll gatehouse piers flanking the roadway (y = 36..69)
  for (const [pz0, pz1, isSouth] of [
    [Z_N0, Z_N1, false],
    [Z_S0, Z_S1, true],
  ]) {
    // Rusticated stone pier mass grounded onto the causeway abutments
    clampBox(g, X0, 36, pz0, X1, 68, pz1, P.ashlarBody);
    // Grounded buttress aprons extending down to the causeway plinth on outer Z face
    const outerZ0 = isSouth ? pz1 - 2 : pz0;
    const outerZ1 = isSouth ? pz1 + 2 : pz0 + 2;
    clampBox(g, X0 - 2, 0, outerZ0, X1 + 2, 36, outerZ1, P.ashlarDark);
    // Projecting corner pilasters with quoined rustication on all 4 corners of each pier
    for (const qx of [X0 - 1, X1 - 3]) {
      for (const qz of [pz0 - 1, pz1 - 3]) {
        clampBox(g, qx, 36, qz, qx + 4, 68, qz + 4, P.ashlarTrim);
        for (let qy = 38; qy <= 64; qy += 6) {
          clampBox(g, qx - 1, qy, qz - 1, qx + 5, qy + 2, qz + 5, P.carvedLight);
        }
      }
    }
    // Recessed toll-booth collector windows on outer Z face and roadway inner face
    const outerFaceZ = isSouth ? pz1 : pz0;
    const outerDir = isSouth ? 1 : -1;
    // Outer toll window (x = 104..120, y = 46..59)
    g.clearBox(
      104,
      46,
      Math.min(outerFaceZ, outerFaceZ - outerDir * 2),
      120,
      59,
      Math.max(outerFaceZ, outerFaceZ - outerDir * 2)
    );
    clampBox(g, 104, 46, outerFaceZ - outerDir * 3, 120, 59, outerFaceZ - outerDir * 3, P.lanternGlow, 'emissive_glass');
    // Timber window sill, lintel & mullions
    clampBox(g, 102, 44, outerFaceZ - outerDir, 122, 45, outerFaceZ + outerDir * 2, P.carvedLight);
    clampBox(g, 102, 60, outerFaceZ - outerDir, 122, 61, outerFaceZ + outerDir * 2, P.carvedLight);
    for (const mx of [104, 112, 120]) {
      clampBox(g, mx, 46, outerFaceZ - outerDir, mx, 59, outerFaceZ, P.iron, 'forged_metal');
    }
    clampBox(g, 104, 52, outerFaceZ - outerDir, 120, 53, outerFaceZ, P.iron, 'forged_metal');
    glassSpecs.push({
      face: isSouth ? 'front' : 'rear',
      plane: outerFaceZ,
      u: CX,
      v: 52.5,
      d: -1.5,
      size: [r3(15 * VOXEL_SIZE), r3(13 * VOXEL_SIZE)],
      tint: 0xffe29a,
    });

    // Recessed toll-wicket booth window facing the carriageway
    const innerFaceZ = isSouth ? pz0 : pz1;
    const innerDir = isSouth ? -1 : 1;
    g.clearBox(
      106,
      44,
      Math.min(innerFaceZ, innerFaceZ - innerDir * 2),
      118,
      56,
      Math.max(innerFaceZ, innerFaceZ - innerDir * 2)
    );
    clampBox(g, 106, 44, innerFaceZ - innerDir * 3, 118, 56, innerFaceZ - innerDir * 3, P.lanternGlow, 'emissive_glass');
    clampBox(g, 105, 42, innerFaceZ + innerDir * 2, 119, 43, innerFaceZ - innerDir, P.timberDark, 'timber');
    clampBox(g, 105, 57, innerFaceZ + innerDir * 2, 119, 58, innerFaceZ - innerDir, P.timberDark, 'timber');
    for (const mx of [109, 112, 115]) {
      clampBox(g, mx, 44, innerFaceZ - innerDir, mx, 56, innerFaceZ, P.iron, 'forged_metal');
    }

    // West & East stone pier relief niches (facing approaching travelers along X)
    for (const [xFace, xDir] of [
      [X0, -1],
      [X1, 1],
    ]) {
      const midZ = Math.round((pz0 + pz1) * 0.5);
      g.clearBox(
        Math.min(xFace, xFace - xDir * 2),
        44,
        midZ - 3,
        Math.max(xFace, xFace - xDir * 2),
        59,
        midZ + 3
      );
      clampBox(g, xFace - xDir * 3, 44, midZ - 3, xFace - xDir * 3, 59, midZ + 3, P.ashlarDeep);
      clampBox(g, xFace - xDir, 42, midZ - 4, xFace + xDir * 2, 43, midZ + 4, P.carvedLight);
      clampBox(g, xFace - xDir, 60, midZ - 4, xFace + xDir * 2, 61, midZ + 4, P.carvedLight);
      clampBox(g, xFace - xDir * 2, 47, midZ - 2, xFace - xDir * 2, 55, midZ + 2, P.bronze, 'forged_metal');
      clampBox(g, xFace - xDir * 2, 56, midZ - 1, xFace - xDir * 2, 58, midZ + 1, P.lanternGlow, 'emissive_glass');
    }
  }

  // 2. Spanning stone-and-timber carriage archway bridge over the roadbed (y = 58..69, z = 27..77)
  // Heavy segmental stone arch spandrels + timber lintel beam + iron portcullis teeth
  for (let z = 27; z <= 77; z += 1) {
    const dz = Math.abs(z - CZ);
    // Gentle segmental arch intrados: crown at y = 65, springing at y = 55 near piers
    const soffitY = Math.round(65 - 10 * (dz / 25) * (dz / 25));
    clampBox(g, X0, soffitY, z, X1, 69, z, P.ashlarBody);
    // Projecting carved voussoir arch trim on West and East faces
    clampBox(g, X0 - 2, soffitY, z, X0, soffitY + 3, z, z % 4 === 0 ? P.mortarJoint : P.carvedLight);
    clampBox(g, X1, soffitY, z, X1 + 2, soffitY + 3, z, z % 4 === 0 ? P.mortarJoint : P.carvedLight);
  }
  // Carved bronze-crested gatehouse keystone plaque on both West and East arch crowns
  for (const [xFace, xDir] of [
    [X0, -1],
    [X1, 1],
  ]) {
    clampBox(g, xFace, 63, CZ - 5, xFace + xDir * 3, 70, CZ + 5, P.carvedLight);
    clampBox(g, xFace + xDir * 3, 65, CZ - 3, xFace + xDir * 4, 68, CZ + 3, P.bronze, 'forged_metal');
    // Hanging forged-iron toll lantern beneath arch crown
    clampBox(g, xFace + xDir * 2, 62, CZ, xFace + xDir * 2, 64, CZ, P.iron, 'forged_metal');
    clampBox(g, xFace + xDir * 2, 59, CZ - 1, xFace + xDir * 2, 61, CZ + 1, P.lanternGlow, 'emissive_glass');
    // Raised iron portcullis teeth visible along the underside of the arch crown
    for (let pz = 34; pz <= 70; pz += 4) {
      clampBox(g, xFace - xDir * 3, 62, pz, xFace - xDir * 3, 65, pz, P.iron, 'forged_metal');
    }
  }

  // 3. Corbelled timber jetty cornice & floor deck (y = 68..71)
  clampBox(g, X0 - 3, 68, Z_N0 - 2, X1 + 3, 69, Z_S1 + 2, P.timberDark, 'timber');
  clampBox(g, X0 - 4, 70, Z_N0 - 3, X1 + 4, 71, Z_S1 + 3, P.timberBeam, 'timber');
  // Projecting timber jetty brackets along all 4 sides
  for (let bx = X0 - 2; bx <= X1 + 2; bx += 8) {
    clampBox(g, bx - 1, 64, Z_N0 - 3, bx + 1, 69, Z_N0, P.timberDark, 'timber');
    clampBox(g, bx - 1, 64, Z_S1, bx + 1, 69, Z_S1 + 3, P.timberDark, 'timber');
  }
  for (let bz = Z_N0; bz <= Z_S1; bz += 8) {
    clampBox(g, X0 - 4, 65, bz - 1, X0, 69, bz + 1, P.timberDark, 'timber');
    clampBox(g, X1, 65, bz - 1, X1 + 4, 69, bz + 1, P.timberDark, 'timber');
  }

  // 4. Upper half-timbered stone-and-timber watch/toll chamber (y = 72..94, x = 88..136, z = 16..88)
  const UX0 = 88;
  const UX1 = 136;
  const UZ0 = 16;
  const UZ1 = 88;
  // Warm plaster/lime-washed upper wall shell
  clampBox(g, UX0, 72, UZ0, UX1, 93, UZ1, P.plasterWall, 'plaster');
  // Hollow interior watch chamber
  g.clearBox(UX0 + 3, 72, UZ0 + 3, UX1 - 3, 91, UZ1 - 3);
  // Interior timber floor
  clampBox(g, UX0 + 2, 71, UZ0 + 2, UX1 - 2, 71, UZ1 - 2, P.timberPlank, 'timber');

  // Heavy half-timbered framing: sill plate, mid-rail, wall-plate, and vertical posts
  for (const ty of [72, 82, 92]) {
    clampBox(g, UX0 - 1, ty, UZ0 - 1, UX1 + 1, ty + 1, UZ0 + 1, P.timberDark, 'timber');
    clampBox(g, UX0 - 1, ty, UZ1 - 1, UX1 + 1, ty + 1, UZ1 + 1, P.timberDark, 'timber');
    clampBox(g, UX0 - 1, ty, UZ0 - 1, UX0 + 1, ty + 1, UZ1 + 1, P.timberDark, 'timber');
    clampBox(g, UX1 - 1, ty, UZ0 - 1, UX1 + 1, ty + 1, UZ1 + 1, P.timberDark, 'timber');
  }
  for (const px of [UX0, 100, 112, 124, UX1]) {
    clampBox(g, px - 1, 72, UZ0 - 1, px + 1, 93, UZ0 + 1, P.timberDark, 'timber');
    clampBox(g, px - 1, 72, UZ1 - 1, px + 1, 93, UZ1 + 1, P.timberDark, 'timber');
  }
  for (const pz of [UZ0, 28, 40, 52, 64, 76, UZ1]) {
    clampBox(g, UX0 - 1, 72, pz - 1, UX0 + 1, 93, pz + 1, P.timberDark, 'timber');
    clampBox(g, UX1 - 1, 72, pz - 1, UX1 + 1, 93, pz + 1, P.timberDark, 'timber');
  }

  // Diagonal timber knee-braces on corners of upper watch chamber
  for (let d = 0; d < 6; d += 1) {
    clampBox(g, UX0 + 2 + d, 86 + d, UZ0 - 1, UX0 + 3 + d, 87 + d, UZ0, P.timberBeam, 'timber');
    clampBox(g, UX1 - 3 - d, 86 + d, UZ0 - 1, UX1 - 2 - d, 87 + d, UZ0, P.timberBeam, 'timber');
    clampBox(g, UX0 + 2 + d, 86 + d, UZ1, UX0 + 3 + d, 87 + d, UZ1 + 1, P.timberBeam, 'timber');
    clampBox(g, UX1 - 3 - d, 86 + d, UZ1, UX1 - 2 - d, 87 + d, UZ1 + 1, P.timberBeam, 'timber');
  }

  // Recessed mullioned casement windows on West and East faces (3 bays each, facing road traffic)
  for (const [xFace, xDir, faceName] of [
    [UX0, -1, 'left'],
    [UX1, 1, 'right'],
  ]) {
    for (const wz of [34, 52, 70]) {
      g.clearBox(
        Math.min(xFace, xFace - xDir * 2),
        76,
        wz - 4,
        Math.max(xFace, xFace - xDir * 2),
        89,
        wz + 4
      );
      clampBox(g, xFace - xDir * 2, 76, wz - 4, xFace - xDir * 2, 89, wz + 4, P.lanternGlow, 'emissive_glass');
      // Timber window box, mullions & projecting sill
      clampBox(g, xFace - xDir, 74, wz - 5, xFace + xDir * 2, 75, wz + 5, P.timberBeam, 'timber');
      clampBox(g, xFace - xDir, 90, wz - 5, xFace + xDir * 2, 91, wz + 5, P.timberBeam, 'timber');
      clampBox(g, xFace, 76, wz, xFace, 89, wz, P.timberDark, 'timber');
      clampBox(g, xFace, 82, wz - 4, xFace, 83, wz + 4, P.timberDark, 'timber');
      glassSpecs.push({
        face: faceName,
        plane: xFace,
        u: wz,
        v: 82.5,
        d: -1.0,
        size: [r3(8 * VOXEL_SIZE), r3(12 * VOXEL_SIZE)],
        tint: 0xffe096,
      });
    }
    // Heraldic imperial highway banner hanging below central watch window
    clothSpecs.push({
      pos: [xFace + xDir * 3.0, 81, CZ],
      size: [0.52, 1.05],
      rotation: [0, xDir < 0 ? -Math.PI * 0.5 : Math.PI * 0.5, 0],
      tint: P.bannerCrimson,
      pin: 'top',
      amplitude: 0.04,
    });
  }

  // Recessed watch windows on North and South faces (2 bays each)
  for (const [zFace, zDir, faceName] of [
    [UZ0, -1, 'rear'],
    [UZ1, 1, 'front'],
  ]) {
    for (const wx of [100, 124]) {
      g.clearBox(
        wx - 4,
        76,
        Math.min(zFace, zFace - zDir * 2),
        wx + 4,
        89,
        Math.max(zFace, zFace - zDir * 2)
      );
      clampBox(g, wx - 4, 76, zFace - zDir * 2, wx + 4, 89, zFace - zDir * 2, P.lanternGlow, 'emissive_glass');
      clampBox(g, wx - 5, 74, zFace - zDir, wx + 5, 75, zFace + zDir * 2, P.timberBeam, 'timber');
      clampBox(g, wx - 5, 90, zFace - zDir, wx + 5, 91, zFace + zDir * 2, P.timberBeam, 'timber');
      clampBox(g, wx, 76, zFace, wx, 89, zFace, P.timberDark, 'timber');
      clampBox(g, wx - 4, 82, zFace, wx + 4, 83, zFace, P.timberDark, 'timber');
      glassSpecs.push({
        face: faceName,
        plane: zFace,
        u: wx,
        v: 82.5,
        d: -1.0,
        size: [r3(8 * VOXEL_SIZE), r3(12 * VOXEL_SIZE)],
        tint: 0xffe096,
      });
    }
  }

  // 5. Overhanging slate hip-and-gable roof (y = 94..111) + bronze ridge finials (y = 112..115)
  // Exposed timber eaves rafters & fascia
  clampBox(g, UX0 - 5, 94, UZ0 - 5, UX1 + 5, 95, UZ1 + 5, P.timberDark, 'timber');
  for (let rx = UX0 - 4; rx <= UX1 + 4; rx += 4) {
    clampBox(g, rx, 93, UZ0 - 6, rx, 94, UZ0 - 2, P.timberBeam, 'timber');
    clampBox(g, rx, 93, UZ1 + 2, rx, 94, UZ1 + 6, P.timberBeam, 'timber');
  }
  // Stepped hipped slate roof tiers converging to a longitudinal ridge along Z (z = 26..78)
  for (let step = 0; step < 16; step += 1) {
    const ry = 95 + step;
    const insetX = Math.min(24, Math.floor(step * 1.55));
    const insetZ = Math.min(18, Math.floor(step * 0.9));
    const rx0 = UX0 - 5 + insetX;
    const rx1 = UX1 + 5 - insetX;
    const rz0 = UZ0 - 5 + insetZ;
    const rz1 = UZ1 + 5 - insetZ;
    if (rx0 <= rx1 && rz0 <= rz1) {
      clampBox(g, rx0, ry, rz0, rx1, ry, rz1, step % 3 === 0 ? P.slateTrim : P.slateTile, 'tile');
    }
  }
  // Carved ridge beam & twin bronze roof finials reaching y = 115
  clampBox(g, CX - 2, 111, 29, CX + 2, 112, 75, P.carvedLight);
  for (const fz of [31, 73]) {
    clampBox(g, CX - 2, 111, fz - 2, CX + 2, 112, fz + 2, P.bronze, 'forged_metal');
    clampBox(g, CX - 1, 113, fz - 1, CX + 1, 114, fz + 1, P.bronzeBright, 'forged_metal');
    clampBox(g, CX, 115, fz, CX, 115, fz, P.bronzeBright, 'forged_metal');
  }
  // Central bronze cupola crest over the ridge midpoint
  clampBox(g, CX - 3, 111, CZ - 3, CX + 3, 112, CZ + 3, P.ashlarTrim);
  clampBox(g, CX - 1, 113, CZ - 1, CX + 1, 114, CZ + 1, P.bronze, 'forged_metal');
  clampBox(g, CX, 115, CZ, CX, 115, CZ, P.bronzeBright, 'forged_metal');
}


export const kineticParts = Object.freeze([]);

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'twin_box_culvert_drainage_channel',
    closedShell: true,
    initialMass: 0,
    capacityL: 13500,
    bounds: Object.freeze({
      min: CULVERT_CHANNEL_BASIN.min,
      max: CULVERT_CHANNEL_BASIN.max,
    }),
  }),
]);

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'culvert_toll_station',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 2.25, z: 3.5 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 2.25, z: 2.0 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 2.25, z: 3.5 }) }),
  }),
]);

export const furnishingMeta = Object.freeze({
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'causeway_toll_passage',
      kind: 'station',
      domain: 'passage',
      socket: 'culvert_toll_station',
      at: Object.freeze([0, 2.25, 2.0]),
    }),
  ]),
});

export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[13.875,7.25,6.375],"options":["plan_primary","plan_alt"]},{"id":"west_approach_ramp","kind":"stair","at":[-5.125,0,0],"yaw":0,"sizeM":[3.4,4,2],"options":["ramp_west"]},{"id":"east_approach_ramp","kind":"stair","at":[5.125,0,0],"yaw":0,"sizeM":[3.4,4,2],"options":["ramp_east"]},{"id":"gatehouse_stair","kind":"stair","at":[0,0,0],"yaw":0,"sizeM":[2,5.5,2.8],"options":["stair_watch"]},{"id":"finish_trim","kind":"wall","at":[0,2.25,0],"yaw":0,"sizeM":[2,1.5,0.25],"options":["trim_stone","trim_weathered"]},{"id":"west_approach_ramp_alt","kind":"stair","at":[5.125,0,0],"yaw":0,"sizeM":[3.4,4,2],"options":["ramp_west_alt"]},{"id":"east_approach_ramp_alt","kind":"stair","at":[-5.125,0,0],"yaw":0,"sizeM":[3.4,4,2],"options":["ramp_east_alt"]},{"id":"gatehouse_stair_alt","kind":"stair","at":[0,0,0],"yaw":0,"sizeM":[2,5.5,2.8],"options":["stair_watch_alt"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"causeway_carriage_roadbed","floorId":0,"kind":"hall","x":0,"z":0,"hx":5,"hz":1.6875,"floorY":2.25,"ceiling":2},{"roomId":"west_causeway_approach","floorId":0,"kind":"hall","x":-5.9688,"z":0,"hx":0.9062,"hz":1.6875,"floorY":0.875,"ceiling":2.875},{"roomId":"east_causeway_approach","floorId":0,"kind":"hall","x":5.9375,"z":0,"hx":0.875,"hz":1.6875,"floorY":0.875,"ceiling":2.875},{"roomId":"toll_gatehouse_watch_chamber","floorId":1,"kind":"gallery","x":0,"z":0,"hx":1.1875,"hz":1.875,"floorY":4.4375,"ceiling":1.375}],"connectors":[{"id":"west_approach_ramp","kind":"stair","from":"west_causeway_approach","to":"causeway_carriage_roadbed"},{"id":"east_approach_ramp","kind":"stair","from":"east_causeway_approach","to":"causeway_carriage_roadbed"},{"id":"gatehouse_stair","kind":"stair","from":"causeway_carriage_roadbed","to":"toll_gatehouse_watch_chamber"}],"targets":[{"id":"roadbed_focus","kind":"room","at":[0,2.25,0]},{"id":"west_approach_focus","kind":"room","at":[-5.9688,0.875,0]},{"id":"east_approach_focus","kind":"room","at":[5.9375,0.875,0]},{"id":"watch_focus","kind":"room","at":[0,4.4375,0]}],"parts":[{"id":"finish_trim","roomId":"causeway_carriage_roadbed"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"causeway_carriage_roadbed","floorId":0,"kind":"hall","x":0,"z":0,"hx":5,"hz":1.6875,"floorY":2.25,"ceiling":2},{"roomId":"west_causeway_approach","floorId":0,"kind":"hall","x":5.9688,"z":0,"hx":0.9062,"hz":1.6875,"floorY":0.875,"ceiling":2.875},{"roomId":"east_causeway_approach","floorId":0,"kind":"hall","x":-5.9375,"z":0,"hx":0.875,"hz":1.6875,"floorY":0.875,"ceiling":2.875},{"roomId":"toll_gatehouse_watch_chamber","floorId":1,"kind":"gallery","x":0,"z":0,"hx":1.1875,"hz":1.875,"floorY":4.4375,"ceiling":1.375}],"connectors":[{"id":"west_approach_ramp_alt","kind":"stair","from":"west_causeway_approach","to":"causeway_carriage_roadbed"},{"id":"east_approach_ramp_alt","kind":"stair","from":"east_causeway_approach","to":"causeway_carriage_roadbed"},{"id":"gatehouse_stair_alt","kind":"stair","from":"causeway_carriage_roadbed","to":"toll_gatehouse_watch_chamber"}],"targets":[{"id":"roadbed_focus","kind":"room","at":[0,2.25,0]},{"id":"west_approach_focus","kind":"room","at":[5.9688,0.875,0]},{"id":"east_approach_focus","kind":"room","at":[-5.9375,0.875,0]},{"id":"watch_focus","kind":"room","at":[0,4.4375,0]}],"parts":[{"id":"finish_trim","roomId":"causeway_carriage_roadbed"}]},{"id":"ramp_west","kind":"stair","widthM":0.75,"points":[[-0.85,0.875,0],[0.85,2.25,0]]},{"id":"ramp_east","kind":"stair","widthM":0.75,"points":[[0.85,0.875,0],[-0.85,2.25,0]]},{"id":"stair_watch","kind":"stair","widthM":0.65,"points":[[0,2.25,-0.9],[0,4.4375,0.9]]},{"id":"trim_stone","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"},{"id":"ramp_west_alt","kind":"stair","widthM":0.75,"points":[[0.85,0.875,0],[-0.85,2.25,0]]},{"id":"ramp_east_alt","kind":"stair","widthM":0.75,"points":[[-0.85,0.875,0],[0.85,2.25,0]]},{"id":"stair_watch_alt","kind":"stair","widthM":0.65,"points":[[0,2.25,-0.9],[0,4.4375,0.9]]}]};

function _buildRoomKitBase(ctx = {}) {
  const g = grid(DIM_X, DIM_Y, DIM_Z, VOXEL_SIZE);

  const P = {
    foundationDark: coarsePaint('ashlar', 0x474d52, 4),
    culvertCobble: coarsePaint('ashlar', 0x545b60, 4),
    ashlarDeep: 0x3b4046,
    ashlarDark: coarsePaint('ashlar', 0x5c6369, 4),
    ashlarDarkFlat: 0x5c6369,
    ashlarBody: coarsePaint('ashlar', 0x767e84, 4),
    ashlarBodyFlat: 0x767e84,
    ashlarTrim: 0x91999e,
    carvedLight: 0xadb4b8,
    mortarJoint: 0x454b50,
    cobbleRoad: coarsePaint('ashlar', 0x6b7073, 4),
    cobbleGroove: 0x52575c,
    wheelTrack: 0x989ca0,
    drainChannel: 0x464c52,
    timberDark: 0x4a3525,
    timberBeam: coarsePaint('timber', 0x674932, 4),
    timberPlank: coarsePaint('timber', 0x7a593d, 4),
    plasterWall: coarsePaint('plaster', 0xd4cbb8, 4),
    slateTile: coarsePaint('tile', 0x424e59, 4),
    slateTileFlat: 0x424e59,
    slateTrim: 0x5a6875,
    mossAccent: 0x536c4f,
    mossLight: 0x6b8562,
    iron: 0x32383e,
    bronze: 0xb78b43,
    bronzeBright: 0xd4aa58,
    lanternGlow: 0xffe294,
    bannerCrimson: 0x7f2d2a,
  };

  const glassSpecs = [];
  const clothSpecs = [];

  // =========================================================================
  // 1. GROUNDED FOUNDATION & DRY-STONE TWIN BOX-CULVERT CHANNEL (y = 0..10)
  // =========================================================================
  // Full grounded base slab at y = 0..2 (occupied x = 2..221, z = 2..101)
  clampBox(g, 2, 0, 2, 221, 2, 101, P.foundationDark, 'stone');

  // Recessed dry-stone cobble apron under the twin box-culvert passages (x = 78..146, z = 2..101)
  // Strictly dry-stone cobbles at y = 0..3; y = 4..26 inside passages stays 100% open air for live shader water!
  clampBox(g, 78, 3, 2, 146, 3, 101, P.culvertCobble);
  for (let z = 6; z <= 96; z += 10) {
    clampBox(g, 80, 3, z, 144, 3, z + 1, P.ashlarDarkFlat);
  }
  // Stepped dry-stone training curbs framing the culvert outflow channels
  for (const [bx0, bx1] of [
    [72, 79],
    [145, 152],
  ]) {
    clampBox(g, bx0, 3, 2, bx1, 7, 101, P.ashlarDark);
    clampBox(g, bx0 + 1, 8, 4, bx1 - 1, 10, 99, P.ashlarTrim);
  }

  // =========================================================================
  // 2. RAISED ASHLAR CAUSEWAY EMBANKMENT & TWIN BOX-CULVERT PASSAGES
  // =========================================================================
  const Z_MAIN_0 = 18;
  const Z_MAIN_1 = 86;

  // Build raised ashlar causeway column-by-column along X
  for (let x = 2; x <= 221; x += 1) {
    const dy = deckYAt(x);
    const inWestCulvert = x >= 80 && x <= 106;
    const inEastCulvert = x >= 118 && x <= 144;
    const inCulvert = inWestCulvert || inEastCulvert;

    // Main masonry causeway core (z = 18..86)
    if (inCulvert) {
      // Heavy dressed-stone lintel slab above box-culvert ceiling (y = 27..dy-1)
      clampBox(g, x, 27, Z_MAIN_0, x, dy - 1, Z_MAIN_1, P.ashlarBody);
      // Chamfered stone corbel haunches along the upper corners of each box culvert
      const edgeDist = inWestCulvert
        ? Math.min(x - 80, 106 - x)
        : Math.min(x - 118, 144 - x);
      if (edgeDist <= 3) {
        const drop = 4 - edgeDist;
        clampBox(g, x, 27 - drop, Z_MAIN_0, x, 26, Z_MAIN_1, P.ashlarTrim);
      }
    } else {
      clampBox(g, x, 3, Z_MAIN_0, x, dy - 1, Z_MAIN_1, P.ashlarBody);
    }

    // Battered stone embankment plinth skirts outside culvert openings
    if (!inCulvert && x >= 8 && x <= 215) {
      const maxSkirtY = Math.min(dy - 2, 24);
      if (maxSkirtY >= 3) {
        clampBox(g, x, 3, 12, x, Math.min(maxSkirtY, 9), 92, P.foundationDark, 'stone');
      }
      if (maxSkirtY >= 10) {
        clampBox(g, x, 10, 14, x, Math.min(maxSkirtY, 16), 90, P.ashlarDark);
      }
      if (maxSkirtY >= 17) {
        clampBox(g, x, 17, 16, x, Math.min(maxSkirtY, 22), 88, P.ashlarBody);
      }
    }

    // Cobblestone carriage roadbed surface with transverse anti-slip grooves & flagstone wheel tracks
    const isGroove = x % 4 === 0;
    clampBox(g, x, dy, 24, x, dy, 80, isGroove ? P.cobbleGroove : P.cobbleRoad);
    if (!isGroove) {
      clampBox(g, x, dy, 36, x, dy, 41, P.wheelTrack);
      clampBox(g, x, dy, 63, x, dy, 68, P.wheelTrack);
    }

    // Recessed stone curb drains along both sides of the carriageway (z = 26..28 and z = 76..78)
    clampBox(g, x, dy, 26, x, dy, 28, P.drainChannel);
    clampBox(g, x, dy, 76, x, dy, 78, P.drainChannel);
    // Slotted iron drain grates every 12 voxels along the curb drains
    if (x >= 36 && x <= 188 && x % 12 === 0) {
      clampBox(g, x - 1, dy, 26, x + 1, dy, 28, P.iron, 'forged_metal');
      clampBox(g, x - 1, dy, 76, x + 1, dy, 78, P.iron, 'forged_metal');
    }
  }

  // Heavy dressed-stone transverse lintel beams inside the box-culvert ceilings
  for (const rz of [24, 38, 52, 66, 80]) {
    clampBox(g, 80, 26, rz - 1, 106, 27, rz + 1, P.ashlarTrim);
    clampBox(g, 118, 26, rz - 1, 144, 27, rz + 1, P.ashlarTrim);
  }

  // Central cutwater dividing pier between the twin box culverts (x = 107..117)
  // Projecting triangular/stepped cutwater prows on both front (+Z) and rear (-Z) faces
  for (const side of [-1, 1]) {
    const zBase = side > 0 ? Z_MAIN_1 : Z_MAIN_0;
    for (let tier = 0; tier < 4; tier += 1) {
      const y0 = 3 + tier * 7;
      const y1 = Math.min(31, y0 + 6);
      const halfW = 5 - tier;
      const proj = 10 - tier * 2;
      const za = side > 0 ? zBase + 1 : zBase - proj;
      const zb = side > 0 ? zBase + proj : zBase - 1;
      clampBox(g, CX - halfW, y0, za, CX + halfW, y1, zb, tier % 2 === 0 ? P.ashlarDark : P.ashlarBody);
      const prowZ = side > 0 ? zb + 2 : za - 2;
      clampBox(
        g,
        CX - Math.max(1, halfW - 2),
        y0,
        Math.min(zb, prowZ),
        CX + Math.max(1, halfW - 2),
        y1 - 1,
        Math.max(za, prowZ),
        P.ashlarTrim
      );
      clampBox(
        g,
        CX - halfW - 1,
        y1,
        Math.min(za, prowZ),
        CX + halfW + 1,
        y1,
        Math.max(zb, prowZ),
        P.carvedLight
      );
    }
  }

  // Mossy waterline weathering accents along culvert piers and wing walls
  for (const mx of [77, 109, 115, 147]) {
    clampBox(g, mx - 1, 4, 15, mx + 1, 8, 21, P.mossAccent, 'foliage');
    clampBox(g, mx - 1, 4, 83, mx + 1, 8, 89, P.mossAccent, 'foliage');
    clampBox(g, mx, 7, 16, mx, 10, 19, P.mossLight, 'foliage');
    clampBox(g, mx, 7, 85, mx, 10, 88, P.mossLight, 'foliage');
  }

  // =========================================================================
  // 3. BATTERED STONE WING WALLS & EMBANKMENT RETAINING BUTTRESSES
  // =========================================================================
  // Flared battered stone wing walls framing the twin box-culvert headwalls (x = 58..79 & 145..166)
  for (const isWest of [true, false]) {
    for (let s = 0; s < 22; s += 1) {
      const x = isWest ? 79 - s : 145 + s;
      const topY = Math.max(14, 34 - Math.floor(s * 0.9));
      const flare = Math.min(13, Math.floor(s * 0.65));
      // North battered wing wall
      const zn0 = Math.max(4, 17 - flare);
      clampBox(g, x, 3, zn0, x, topY, 21, P.ashlarDark);
      clampBox(g, x, topY + 1, zn0 - 1, x, topY + 2, 22, P.carvedLight);
      // South battered wing wall
      const zs1 = Math.min(99, 87 + flare);
      clampBox(g, x, 3, 83, x, topY, zs1, P.ashlarDark);
      clampBox(g, x, topY + 1, 82, x, topY + 2, zs1 + 1, P.carvedLight);
    }
  }

  // Flared stone embankment approach wing walls at West (x = 2..31) and East (x = 193..221)
  for (const isWest of [true, false]) {
    for (let s = 0; s < 30; s += 1) {
      const x = isWest ? 31 - s : 193 + s;
      const topY = Math.max(18, 36 - Math.floor(s * 0.6));
      const flare = Math.min(14, Math.floor(s * 0.5));
      const zn0 = Math.max(2, 16 - flare);
      clampBox(g, x, 3, zn0, x, topY, 23, P.ashlarBody);
      clampBox(g, x, topY + 1, zn0 - 1, x, topY + 2, 24, P.carvedLight);
      const zs1 = Math.min(101, 88 + flare);
      clampBox(g, x, 3, 81, x, topY, zs1, P.ashlarBody);
      clampBox(g, x, topY + 1, 80, x, topY + 2, zs1 + 1, P.carvedLight);
    }
    // End terminal carved stone highway gate bollards on both approach wing walls
    const endX = isWest ? 4 : 219;
    const midX = isWest ? 18 : 205;
    for (const pz of [5, 98]) {
      clampBox(g, endX - 2, 3, pz - 3, endX + 2, 26, pz + 3, P.ashlarTrim);
      clampBox(g, endX - 3, 27, pz - 4, endX + 3, 28, pz + 4, P.carvedLight);
      clampBox(g, endX - 1, 29, pz - 1, endX + 1, 31, pz + 1, P.bronze, 'forged_metal');
    }
    for (const pz of [10, 93]) {
      clampBox(g, midX - 2, 3, pz - 3, midX + 2, 32, pz + 3, P.ashlarDarkFlat);
      clampBox(g, midX - 3, 33, pz - 4, midX + 3, 34, pz + 4, P.carvedLight);
    }
  }

  // Stepped masonry retaining buttresses along both sides of the raised causeway
  for (const bx of [44, 76, 148, 180]) {
    for (const side of [-1, 1]) {
      const zBase = side > 0 ? Z_MAIN_1 : Z_MAIN_0;
      for (let tier = 0; tier < 3; tier += 1) {
        const y0 = 3 + tier * 10;
        const y1 = Math.min(34, y0 + 9);
        const proj = 8 - tier * 2;
        const za = side > 0 ? zBase + 1 : zBase - proj;
        const zb = side > 0 ? zBase + proj : zBase - 1;
        clampBox(g, bx - 4, y0, za, bx + 4, y1, zb, tier % 2 === 0 ? P.ashlarDark : P.ashlarTrim);
        clampBox(g, bx - 5, y1, za - 1, bx + 5, y1, zb + 1, P.carvedLight);
      }
    }
  }

  // =========================================================================
  // 4. CULVERT HEADWALL ARCHITECTURAL RELIEF, LINTELS & CORBELLED CORNICE
  // =========================================================================
  const wrapMat = (fn, defKey = 'ashlar') => (u0, v0, d0, u1, v1, d1, col, key = defKey) => fn(u0, v0, d0, u1, v1, d1, col, key);
  const fFront = wrapMat(wallFrame(g, 'front', Z_MAIN_1));
  const fRear = wrapMat(wallFrame(g, 'rear', Z_MAIN_0));

  for (const [stamp, zFace, sign] of [
    [fFront, Z_MAIN_1, 1],
    [fRear, Z_MAIN_0, -1],
  ]) {
    // Heavy dressed stone box-culvert headwall lintels & decorative relieving arches over both passages
    for (const pcx of [93, 131]) {
      // Flat monumental ashlar lintel beam spanning the box culvert (y = 26..30)
      stamp(pcx - 15, 26, 1, pcx + 15, 30, 3, P.carvedLight);
      // Rusticated vertical joint lines along the monolithic lintel
      for (let jx = pcx - 12; jx <= pcx + 12; jx += 6) {
        stamp(jx, 26, 3, jx, 30, 3, P.mortarJoint);
      }
      // Projecting bronze-studded keystone block centered over each culvert opening
      stamp(pcx - 3, 25, 2, pcx + 3, 32, 5, P.carvedLight);
      stamp(pcx - 1, 27, 5, pcx + 1, 30, 6, P.bronze, 'forged_metal');

      // Subtle shallow relieving arch trim integrated above each box-culvert lintel
      archRing(stamp, {
        center: pcx,
        spring: 22,
        radius: 13,
        thickness: 2,
        depth: 2,
        stone: P.ashlarTrim,
        joint: P.mortarJoint,
        key: P.carvedLight,
      });

      // Upper forged-iron debris-screen floodgate bars at the culvert crown (y = 21..26)
      for (let gx = pcx - 10; gx <= pcx + 10; gx += 4) {
        clampBox(g, gx, 21, zFace - sign * 2, gx, 26, zFace - sign * 2, P.iron, 'forged_metal');
      }
      clampBox(g, pcx - 13, 21, zFace - sign * 2, pcx + 13, 21, zFace - sign * 2, P.iron, 'forged_metal');
    }

    // Rusticated horizontal masonry relief courses across embankment flanks
    for (const ry of [12, 19, 26, 32]) {
      for (const [rx0, rx1] of [
        [34, 74],
        [150, 190],
      ]) {
        stamp(rx0, ry, 1, rx1, ry + 1, 2, ry % 14 === 5 ? P.carvedLight : P.ashlarTrim);
      }
    }

    // Stepped stone pilasters framing the causeway flanks
    for (const px of [56, 168]) {
      steppedPier(stamp, {
        center: px,
        base: 10,
        spring: 33,
        half: 3,
        stone: P.ashlarTrim,
        trim: P.carvedLight,
      });
    }

    // Corbelled roadway stringcourse cornice & dentils along the raised causeway deck
    for (let x = 32; x <= 192; x += 1) {
      stamp(x, 33, 1, x, 34, 2, P.ashlarTrim);
      stamp(x, 35, 1, x, 37, 4, P.carvedLight);
      if (x % 6 === 0) {
        stamp(x - 1, 31, 1, x + 1, 33, 3, P.ashlarDarkFlat);
      }
    }

    // Carved stone rainwater scuppers discharging from the curb drains
    for (const sx of [48, 72, 152, 176]) {
      stamp(sx - 1, 34, 2, sx + 1, 36, 6, P.ashlarTrim);
      stamp(sx, 35, 5, sx, 35, 7, P.carvedLight);
    }
  }

  // =========================================================================
  // 5. ARTICULATED STONE PARAPET WALLS, LANTERN BOLLARDS & MILESTONE OBELISK
  // =========================================================================
  for (let x = 32; x <= 192; x += 1) {
    // Skip parapet directly inside the gatehouse pier footprint (x = 90..134)
    if (x >= 90 && x <= 134) continue;
    for (const [z0, z1] of [
      [19, 24],
      [80, 85],
    ]) {
      // Solid ashlar parapet wall with recessed decorative blind panels
      clampBox(g, x, 37, z0, x, 40, z1, P.ashlarDarkFlat);
      clampBox(g, x, 41, z0, x, 49, z1, P.ashlarBody);
      // Recessed blind panel relief on outer face every 8 voxels
      const mod = (x - 32) % 8;
      if (mod >= 2 && mod <= 5) {
        const outerZ = z0 < 50 ? z0 : z1;
        clampBox(g, x, 42, outerZ, x, 48, outerZ, P.ashlarDeep);
      } else if (mod === 0) {
        clampBox(g, x, 41, z0 - 1, x, 49, z1 + 1, P.ashlarTrim);
      }
      // Molded projecting stone coping cap (y = 50..52)
      clampBox(g, x, 50, z0 - 1, x, 52, z1 + 1, P.carvedLight);
    }
  }

  // Stepped parapet walls along West & East approach ramps (x = 4..31 and x = 193..220)
  for (const [rx0, rx1] of [
    [4, 31],
    [193, 220],
  ]) {
    for (let x = rx0; x <= rx1; x += 1) {
      const dy = deckYAt(x);
      for (const [z0, z1] of [
        [20, 24],
        [80, 84],
      ]) {
        clampBox(g, x, dy + 1, z0, x, dy + 10, z1, P.ashlarBody);
        clampBox(g, x, dy + 11, z0 - 1, x, dy + 12, z1 + 1, P.carvedLight);
        if (x % 6 === 0) {
          clampBox(g, x - 1, dy + 4, z0 - 1, x + 1, dy + 8, z1 + 1, P.ashlarTrim);
        }
      }
    }
  }

  // Carved stone roadway lantern bollards along both parapets
  for (const lx of [36, 78, 146, 188]) {
    addParapetLanternBollard(g, lx, 37, 21, P, glassSpecs, -1);
    addParapetLanternBollard(g, lx, 37, 83, P, glassSpecs, 1);
  }

  // Carved Imperial Milestone Obelisk on projecting South parapet bastion (x = 60, z = 88)
  addMilestoneObelisk(g, 60, 88, P, glassSpecs, true);
  // Matching North-East Imperial Boundary Obelisk on North parapet bastion (x = 164, z = 16)
  addMilestoneObelisk(g, 164, 16, P, glassSpecs, false);

  // =========================================================================
  // 6. COMPACT STONE-AND-TIMBER HIGHWAY TOLL/ARCHWAY GATEHOUSE
  // =========================================================================
  addTollGatehouse(g, P, glassSpecs, clothSpecs);

  // Re-assert 100% open air inside the twin box-culvert drainage passages (y = 4..20, z = 2..101)
  // so no painted water planes or stray masonry block the live shader water channel!
  g.clearBox(80, 4, 2, 106, 20, 101);
  g.clearBox(118, 4, 2, 144, 20, 101);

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

  const h = finish(entryId, g, ctx, {
    facadePlan,
    interiorMeta,
    glassPanes,
    clothParts,
    groundOffsetY: 0,
  });
  h.fluidContainers = fluidContainers;
  h.kineticParts = kineticParts;
  h.interactionSockets = interactionSockets;
  h.furnishingMeta = furnishingMeta;
  h.atomicSpec = atomicSpec;
  h.roomKit = roomKit;
  return h;
}

export default Object.freeze({
  entryId,
  facadePlan,
  interiorMeta,
  spec,
  fluidContainers,
  kineticParts,
  interactionSockets,
  furnishingMeta,
  atomicSpec,
  roomKit,
  build,
});

const _ROOMKIT_FLOORS = Object.freeze([0,1]);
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
