/**
 * @file src/content/packs/settlement_layouts/roads_bridges_and_waystations/la20_elevated_aqueduct.js
 * Skill 15 Mastercraft standalone architecture module for LA20 Roads, Bridges and Waystations:
 * `c10_rdw_masonry_elevated_aqueduct` (高架引水渠 / Arched Masonry Elevated Aqueduct).
 *
 * Two-tier Romanesque and medieval ashlar-masonry elevated aqueduct:
 * - Grounded at y = 0 with heavy battered buttressed stone piers, stepped cutwater footings,
 *   and twin semicircular coffered lower stone arch vaults with double-order voussoir rings.
 * - Projecting corbelled mid-tier stone cornice walk-gallery with pierced stone balustrades
 *   and forged iron lantern brackets along both north and south flanks.
 * - Four-bay upper Romanesque arcade supporting an open top stone water flume channel carved
 *   as a clean dry-stone recessed cavity recorded in `spec.waterBasin` and
 *   `interiorMeta.waterCavities` (zero painted water planes).
 * - Stepped west intake weir headwall and a monumental east sluice inspection tower with
 *   arched service portal, mullioned inspection windows, iron sluice portcullis gate,
 *   open winch belfry gallery, and pyramidal slate-and-terracotta hip roof.
 */

import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c10_rdw_masonry_elevated_aqueduct';

const VOXEL_SIZE = 1 / 16; // 0.0625m
const DIM_X = 232; // 14.50m along aqueduct flow axis
const DIM_Y = 148; // 9.25m vertical envelope
const DIM_Z = 106; // 6.625m width across piers and walk-gallery

const CX = 116;
const CZ = 53;

export const facadePlan = Object.freeze({
  a: 10,
  b: 223,
  c: 12,
  d: 93,
  grade: 6,
  plate: 118,
});

const r3 = (n) => Number(n.toFixed(3));
const r4 = (n) => Number(n.toFixed(4));

const localNominal = (x, y, z) =>
  Object.freeze([
    r4((x - CX) * VOXEL_SIZE),
    r4(y * VOXEL_SIZE),
    r4((z - CZ) * VOXEL_SIZE),
  ]);

// Open top stone water flume channel (100% open air above y = 98 floor, zero baked water voxels)
const AQUEDUCT_FLUME_BASIN = Object.freeze({
  id: 'upper_masonry_aqueduct_flume_channel',
  kind: 'aqueduct_flume',
  bedY: r4(99 * VOXEL_SIZE),
  lipY: r4(110 * VOXEL_SIZE),
  surfaceY: r4(107.5 * VOXEL_SIZE),
  boundsVoxels: Object.freeze({ x0: 16, y0: 99, z0: 41, x1: 174, y1: 109, z1: 65 }),
  min: localNominal(16, 99, 41),
  max: localNominal(175, 110, 66),
  liveShaderWater: true,
});

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  storyHeightsMeters: Object.freeze([r3(60 * VOXEL_SIZE), r3(40 * VOXEL_SIZE)]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'sluice_tower_ground_chamber',
      name: '水闸检视塔底层值守室',
      floor: 1,
      floorYMeters: r3(6 * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 184, x1: 218, y0: 7, y1: 63, z0: 26, z1: 80 }),
      walkable: true,
    }),
    Object.freeze({
      id: 'cornice_inspection_walk_south',
      name: '南侧挑檐巡渠走道',
      floor: 2,
      floorYMeters: r3(68 * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 18, x1: 176, y0: 69, y1: 95, z0: 81, z1: 88 }),
      walkable: true,
    }),
    Object.freeze({
      id: 'cornice_inspection_walk_north',
      name: '北侧挑檐巡渠走道',
      floor: 2,
      floorYMeters: r3(68 * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 18, x1: 176, y0: 69, y1: 95, z0: 18, z1: 25 }),
      walkable: true,
    }),
    Object.freeze({
      id: 'sluice_winch_gallery',
      name: '水闸绞盘控制阁楼',
      floor: 2,
      floorYMeters: r3(68 * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 184, x1: 218, y0: 69, y1: 122, z0: 26, z1: 80 }),
      walkable: true,
    }),
  ]),
  stairs: Object.freeze([
    Object.freeze({
      id: 'sluice_tower_interior_stair',
      fromFloor: 1,
      toFloor: 2,
      boundsVoxels: Object.freeze({ x0: 186, x1: 200, y0: 7, y1: 68, z0: 28, z1: 76 }),
      direction: 'north',
    }),
  ]),
  doors: Object.freeze([
    Object.freeze({
      id: 'east_sluice_service_portal',
      face: 'right',
      floor: 1,
      clearWidthMeters: r3(24 * VOXEL_SIZE),
      clearHeightMeters: r3(34 * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 218, x1: 228, y0: 7, y1: 40, z0: 41, z1: 65 }),
    }),
  ]),
  waterCavities: Object.freeze([AQUEDUCT_FLUME_BASIN]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '高架引水渠',
  nameZh: '高架引水渠',
  nameEn: 'Arched Masonry Elevated Aqueduct',
  lore: '双层罗马风大条石高架引水渠，底层双孔大券拱配厚重扶壁石墩，中层挑出带栏巡渠走道，上层四连拱托举干石凹凿明渠水槽，东端建双层水闸检视塔与绞盘阁楼。',
  category: 'building',
  archetype: 'ArchitecturalBuildingBase',
  baseClass: 'ArchitecturalBuildingBase',
  polityId: 'kingdom_greyharbor_south',
  stories: 2,
  footprintW: r3(228 * VOXEL_SIZE),
  footprintD: r3(102 * VOXEL_SIZE),
  wallHeightM: r3(facadePlan.plate * VOXEL_SIZE),
  totalHeightM: r3(144 * VOXEL_SIZE),
  roofStyle: 'pyramidal_tower_hip_and_open_flume',
  massingTopology: 'two_tier_aqueduct_with_sluice_tower',
  signatureFeature: 'twin_tier_stone_arches_and_open_flume_channel',
  voxelSize: VOXEL_SIZE,
  voxelSizeMeters: VOXEL_SIZE,
  gridDims: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
  waterBasin: AQUEDUCT_FLUME_BASIN,
  tags: Object.freeze(['aqueduct', 'masonry', 'waterworks', 'romanesque', 'infrastructure']),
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

const COARSE_MAT_MAP = new WeakMap();
const HEX_MAT_MAP = new Map([
  [0x45413b, 'stone'], [0x7c7466, 'ashlar'], [0xa69b86, 'ashlar'],
  [0xc2b7a1, 'ashlar'], [0xb2a68f, 'ashlar'], [0xd4c9b4, 'ashlar'],
  [0x5d564b, 'ashlar'], [0x4c5357, 'stone'], [0xb35d3f, 'tile'],
  [0x8e4c36, 'tile'], [0x563d28, 'timber'], [0x4f6a4b, 'foliage'],
  [0x68855f, 'foliage'], [0x353b42, 'iron'], [0xba8d44, 'brass'],
  [0xd5ab59, 'brass'], [0xffd77c, 'emissive_rune'], [0xffe49c, 'emissive_rune'],
  [0x2a5678, 'fabric'],
]);

function resolveMat(color, mat) {
  if (mat !== 1 && mat !== undefined && mat !== null) return mat;
  if (typeof color === 'function' && COARSE_MAT_MAP.has(color)) return COARSE_MAT_MAP.get(color);
  if (typeof color === 'number' && HEX_MAT_MAP.has(color)) return HEX_MAT_MAP.get(color);
  return 'ashlar';
}

function clampBox(g, x0, y0, z0, x1, y1, z1, color, mat = 1) {
  const ax = Math.max(0, Math.min(g.dimX - 1, Math.round(Math.min(x0, x1))));
  const bx = Math.max(0, Math.min(g.dimX - 1, Math.round(Math.max(x0, x1))));
  const ay = Math.max(0, Math.min(g.dimY - 1, Math.round(Math.min(y0, y1))));
  const by = Math.max(0, Math.min(g.dimY - 1, Math.round(Math.max(y0, y1))));
  const az = Math.max(0, Math.min(g.dimZ - 1, Math.round(Math.min(z0, z1))));
  const bz = Math.max(0, Math.min(g.dimZ - 1, Math.round(Math.max(z0, z1))));
  g.box(ax, ay, az, bx, by, bz, color, resolveMat(color, mat));
}

// Coarse-quantized painter preserves masonry variation while keeping greedy meshing compact
function coarsePaint(kind, base, step = 4) {
  const fn = paint(kind, base);
  const out = (x, y, z) =>
    fn(Math.floor(x / step) * step, Math.floor(y / step) * step, Math.floor(z / step) * step);
  COARSE_MAT_MAP.set(out, kind);
  return out;
}

function semanticWallFrame(g, face, plane) {
  const wf = wallFrame(g, face, plane);
  return (u0, v0, d0, u1, v1, d1, color, key) => wf(u0, v0, d0, u1, v1, d1, color, resolveMat(color, key));
}

function addArchedWindow(g, stamp, face, plane, uCenter, vBase, halfW, height, P, glassSpecs) {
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

  // Recessed warm interior chamber glow
  stamp(u0 + 1, vBase + 1, -4, u1 - 1, v1 - 1, -4, P.windowGlow, 'emissive_glass');
  // Forged iron Romanesque lattice bars
  for (let u = u0 + 3; u <= u1 - 3; u += 4) {
    stamp(u, vBase + 1, -3, u, v1 - 1, -2, P.iron, 'forged_metal');
  }
  for (let v = vBase + 5; v <= v1 - 4; v += 6) {
    stamp(u0 + 1, v, -3, u1 - 1, v, -2, P.iron, 'forged_metal');
  }

  // Carved stone jambs, projecting drip sill & corbels
  stamp(u0 - 2, vBase, -2, u0, v1, 2, P.stoneLight);
  stamp(u1, vBase, -2, u1 + 2, v1, 2, P.stoneLight);
  stamp(u0 - 3, vBase - 2, -1, u1 + 3, vBase - 1, 3, P.stoneCap);
  stamp(u0 - 2, vBase - 4, 1, u0 - 1, vBase - 3, 2, P.stoneTrim);
  stamp(u1 + 1, vBase - 4, 1, u1 + 2, vBase - 3, 2, P.stoneTrim);

  if (halfW >= 6) {
    archRing(stamp, {
      center: uCenter,
      spring: v1 - 2,
      radius: halfW - 1,
      thickness: 3,
      depth: 4,
      stone: P.stoneLight,
      joint: P.mortarJoint,
      key: P.terracottaTrim,
    });
  } else {
    stamp(u0 - 2, v1 + 1, -1, u1 + 2, v1 + 2, 3, P.stoneCap);
  }

  glassSpecs.push({
    face,
    plane,
    u: uCenter,
    v: vBase + height * 0.5,
    d: -2.2,
    size: [r3((halfW * 2 - 1) * VOXEL_SIZE), r3((height - 1) * VOXEL_SIZE)],
    tint: 0xffe09a,
  });
}

function addSpandrelOculus(g, cx, cy, zFace, sign, P) {
  const zOut = zFace + sign;
  const zDeep = zFace - sign * 2;
  g.clearBox(cx - 5, cy - 5, Math.min(zFace, zDeep), cx + 5, cy + 5, Math.max(zFace, zDeep));
  clampBox(g, cx - 5, cy - 5, zDeep, cx + 5, cy + 5, zDeep, P.stoneDeep);
  for (let dy = -6; dy <= 6; dy += 1) {
    for (let dx = -6; dx <= 6; dx += 1) {
      const dist = Math.hypot(dx, dy);
      if (dist >= 4.4 && dist <= 6.2) {
        clampBox(
          g,
          cx + dx,
          cy + dy,
          Math.min(zFace, zOut + sign),
          cx + dx,
          cy + dy,
          Math.max(zFace, zOut + sign),
          P.stoneCap
        );
      }
    }
  }
  clampBox(g, cx - 2, cy - 2, zFace - sign, cx + 2, cy + 2, zOut, P.stoneTrim);
  clampBox(g, cx - 1, cy - 1, zOut, cx + 1, cy + 1, zOut + sign, P.bronze, 'forged_metal');
}

function addWallLantern(g, cx, cy, cz, sideSign, P) {
  // Forged iron wall bracket + glowing amber inspection lantern
  const z0 = Math.min(cz, cz + sideSign * 4);
  const z1 = Math.max(cz, cz + sideSign * 4);
  clampBox(g, cx, cy + 4, z0, cx, cy + 5, z1, P.iron, 'forged_metal');
  clampBox(g, cx, cy + 1, cz, cx, cy + 4, cz + sideSign, P.iron, 'forged_metal');
  const lz = cz + sideSign * 3;
  clampBox(g, cx - 1, cy - 1, lz - 1, cx + 1, cy + 3, lz + 1, P.lanternGlow, 'emissive_glass');
  clampBox(g, cx - 2, cy + 3, lz - 2, cx + 2, cy + 4, lz + 2, P.bronze, 'forged_metal');
  clampBox(g, cx - 2, cy - 2, lz - 2, cx + 2, cy - 1, lz + 2, P.iron, 'forged_metal');
}

function _buildRoomKitBase(ctx = {}) {
  const g = grid(DIM_X, DIM_Y, DIM_Z, VOXEL_SIZE);

  const P = {
    plinthDark: coarsePaint('ashlar', 0x57524a, 4),
    plinthStone: coarsePaint('ashlar', 0x736b5e, 4),
    cobbleApron: coarsePaint('ashlar', 0x867e70, 4),
    stoneDeep: 0x45413b,
    stoneDark: coarsePaint('ashlar', 0x7c7466, 4),
    stoneDarkFlat: 0x7c7466,
    stoneBody: coarsePaint('ashlar', 0xa69b86, 4),
    stoneBodyFlat: 0xa69b86,
    stoneLight: 0xc2b7a1,
    stoneTrim: 0xb2a68f,
    stoneCap: 0xd4c9b4,
    mortarJoint: 0x5d564b,
    flumeLining: coarsePaint('ashlar', 0x6c7275, 4),
    flumeDark: 0x4c5357,
    terracottaTrim: 0xb35d3f,
    roofSlate: coarsePaint('tile', 0x545d66, 4),
    roofSlateAlt: coarsePaint('tile', 0x677078, 4),
    roofRidge: 0x8e4c36,
    timberDark: 0x563d28,
    timberPlank: coarsePaint('timber', 0x8b6745, 4),
    mossDark: 0x4f6a4b,
    mossLight: 0x68855f,
    iron: 0x353b42,
    bronze: 0xba8d44,
    bronzeBright: 0xd5ab59,
    windowGlow: 0xffd77c,
    lanternGlow: 0xffe49c,
    bannerBlue: 0x2a5678,
  };

  const glassSpecs = [];
  const clothSpecs = [];

  // =========================================================================
  // 1. GROUNDED FOUNDATION APRON & STEPPED PIER FOOTINGS (y = 0..10)
  // =========================================================================
  // Continuous grounded cobblestone plinth apron from y = 0 (occupied x = 2..229, z = 2..103)
  clampBox(g, 2, 0, 2, 229, 2, 103, P.plinthDark);
  clampBox(g, 4, 3, 4, 227, 5, 101, P.cobbleApron);
  // Recessed drainage gutters along north and south ground aprons for crisp ground relief
  for (const gz of [11, 94]) {
    g.clearBox(14, 4, gz - 1, 218, 5, gz + 1);
    clampBox(g, 14, 3, gz - 1, 218, 3, gz + 1, P.flumeDark);
  }
  // Grounded border curb stones along perimeter
  clampBox(g, 2, 3, 2, 229, 6, 4, P.plinthStone);
  clampBox(g, 2, 3, 101, 229, 6, 103, P.plinthStone);

  // =========================================================================
  // 2. LOWER TIER: TWIN SEMICIRCULAR STONE ARCH VAULTS & BUTTRESSED PIERS
  // =========================================================================
  const Z_LOW_0 = 24;
  const Z_LOW_1 = 82;
  const LOWER_SPRING_Y = 26;
  const LOWER_R = 25;
  const LOWER_ARCH_CENTERS = [59, 129];

  // Solid lower aqueduct arcade mass (x = 12..178, y = 6..66, z = 24..82)
  clampBox(g, 12, 6, Z_LOW_0, 178, 66, Z_LOW_1, P.stoneBody);

  // Carve twin semicircular lower arch vaults completely through Z (z = 22..84)
  for (const acx of LOWER_ARCH_CENTERS) {
    for (let dx = -LOWER_R; dx <= LOWER_R; dx += 1) {
      const topY = LOWER_SPRING_Y + Math.floor(Math.sqrt(Math.max(0, LOWER_R * LOWER_R - dx * dx)));
      g.clearBox(acx + dx, 6, Z_LOW_0 - 2, acx + dx, topY, Z_LOW_1 + 2);
    }
    // Coffered transverse stone vault ribs under each lower arch
    for (const rz of [32, 46, 60, 74]) {
      for (let dx = -LOWER_R; dx <= LOWER_R; dx += 1) {
        const yIn = LOWER_SPRING_Y + Math.ceil(Math.sqrt(Math.max(0, LOWER_R * LOWER_R - dx * dx)));
        clampBox(g, acx + dx, yIn - 1, rz - 1, acx + dx, yIn + 1, rz + 1, P.stoneLight);
      }
    }
  }

  // Heavy battered buttresses on the three main lower piers (x = 23, 94, 165)
  for (const px of [23, 94, 165]) {
    // Battered pier plinth pedestals
    clampBox(g, px - 10, 5, 14, px + 10, 12, 92, P.plinthDark);
    clampBox(g, px - 9, 13, 16, px + 9, 20, 90, P.plinthStone);
    clampBox(g, px - 10, 21, 15, px + 10, 22, 91, P.stoneCap);
    // Projecting stepped cutwater / buttress spurs on front & rear faces (y = 6..64)
    for (const side of [-1, 1]) {
      const zBase = side > 0 ? Z_LOW_1 : Z_LOW_0;
      for (let tier = 0; tier < 4; tier += 1) {
        const y0 = 6 + tier * 14;
        const y1 = Math.min(63, y0 + 13);
        const halfW = 8 - tier;
        const proj = 12 - tier * 2;
        const za = side > 0 ? zBase + 1 : zBase - proj;
        const zb = side > 0 ? zBase + proj : zBase - 1;
        clampBox(
          g,
          px - halfW,
          y0,
          za,
          px + halfW,
          y1,
          zb,
          tier % 2 === 0 ? P.stoneDark : P.stoneBody
        );
        // Molded stone drip-cap at each setback
        clampBox(
          g,
          px - halfW - 1,
          y1,
          side > 0 ? za : za - 1,
          px + halfW + 1,
          y1,
          side > 0 ? zb + 1 : zb,
          P.stoneCap
        );
      }
    }
    // Moss accents at pier bases
    clampBox(g, px - 6, 6, 13, px + 6, 9, 16, P.mossDark);
    clampBox(g, px - 6, 6, 90, px + 6, 9, 93, P.mossDark);
    clampBox(g, px - 3, 9, 14, px + 3, 11, 16, P.mossLight);
    clampBox(g, px - 3, 9, 90, px + 3, 11, 92, P.mossLight);
  }

  // Double-order recessed voussoir arch rings & spandrel medallions on lower front/rear faces
  const fLowFront = semanticWallFrame(g, 'front', Z_LOW_1);
  const fLowRear = semanticWallFrame(g, 'rear', Z_LOW_0);
  for (const [stamp, zFace, sign] of [
    [fLowFront, Z_LOW_1, 1],
    [fLowRear, Z_LOW_0, -1],
  ]) {
    for (const acx of LOWER_ARCH_CENTERS) {
      archRing(stamp, {
        center: acx,
        spring: LOWER_SPRING_Y,
        radius: LOWER_R,
        thickness: 3,
        depth: 4,
        stone: P.stoneLight,
        joint: P.mortarJoint,
        key: P.terracottaTrim,
      });
      archRing(stamp, {
        center: acx,
        spring: LOWER_SPRING_Y,
        radius: LOWER_R + 3,
        thickness: 3,
        depth: 5,
        stone: P.stoneCap,
        joint: P.mortarJoint,
        key: P.bronze,
      });
      // Projecting keystone plaque above each lower arch crown
      clampBox(
        g,
        acx - 3,
        52,
        Math.min(zFace + sign, zFace + sign * 4),
        acx + 3,
        59,
        Math.max(zFace + sign, zFace + sign * 4),
        P.stoneCap
      );
      clampBox(g, acx - 1, 54, zFace + sign * 4, acx + 1, 57, zFace + sign * 5, P.bronze, 'forged_metal');
    }
    // Carved circular spandrel oculus above the central pier (x = 94, y = 51)
    addSpandrelOculus(g, 94, 51, zFace, sign, P);
    // Horizontal ashlar relief bands across spandrels
    for (const ry of [36, 48, 58]) {
      stamp(16, ry, 1, 32, ry + 1, 2, P.stoneLight);
      stamp(156, ry, 1, 174, ry + 1, 2, P.stoneLight);
    }
  }

  // =========================================================================
  // 3. MID-TIER CORBELLED CORNICE WALK-GALLERY & PIERCED PARAPETS (y = 64..78)
  // =========================================================================
  // Projecting stone walk-gallery slab (z = 16..90, y = 64..68)
  clampBox(g, 12, 64, 20, 178, 65, 86, P.stoneTrim);
  clampBox(g, 12, 66, 16, 178, 68, 90, P.stoneCap);
  // Carved corbel brackets under the walk-gallery overhang every 6 voxels
  for (let x = 16; x <= 174; x += 6) {
    clampBox(g, x - 1, 61, 18, x + 1, 65, 24, P.stoneDarkFlat);
    clampBox(g, x - 1, 61, 82, x + 1, 65, 88, P.stoneDarkFlat);
  }
  // Pierced stone inspection-walk balustrades along north (z = 16..18) and south (z = 88..90)
  for (let x = 14; x <= 176; x += 1) {
    for (const [z0, z1] of [
      [16, 18],
      [88, 90],
    ]) {
      clampBox(g, x, 69, z0, x, 70, z1, P.stoneDarkFlat);
      clampBox(g, x, 77, z0, x, 78, z1, P.stoneCap);
      if ((x - 14) % 5 < 2) {
        clampBox(g, x, 71, z0, x, 76, z1, P.stoneLight);
      }
    }
  }
  // Walk-gallery intermediate carved stone posts & wall lanterns
  for (const wx of [23, 59, 94, 129, 165]) {
    for (const [pz, sSign] of [
      [17, -1],
      [89, 1],
    ]) {
      clampBox(g, wx - 2, 69, pz - 1, wx + 2, 80, pz + 1, P.stoneLight);
      clampBox(g, wx - 2, 81, pz - 2, wx + 2, 82, pz + 2, P.stoneCap);
      addWallLantern(g, wx, 73, pz, sSign, P);
    }
  }

  // =========================================================================
  // 4. UPPER TIER: FOUR-BAY ROMANESQUE ARCADE & OPEN STONE WATER FLUME
  // =========================================================================
  const Z_UP_0 = 28;
  const Z_UP_1 = 78;
  const UP_SPRING_Y = 74;
  const UP_R = 12;
  const UP_ARCH_CENTERS = [39, 76, 113, 150];

  // Upper arcade wall mass (x = 12..178, y = 69..98, z = 28..78)
  clampBox(g, 12, 69, Z_UP_0, 178, 98, Z_UP_1, P.stoneBody);

  // Carve four semicircular upper arches completely through Z
  for (const ucx of UP_ARCH_CENTERS) {
    for (let dx = -UP_R; dx <= UP_R; dx += 1) {
      const topY = UP_SPRING_Y + Math.floor(Math.sqrt(Math.max(0, UP_R * UP_R - dx * dx)));
      g.clearBox(ucx + dx, 69, Z_UP_0 - 2, ucx + dx, topY, Z_UP_1 + 2);
    }
  }

  // Upper arcade piers, voussoir rings, corbelled flume cornice & waterspouts
  const fUpFront = semanticWallFrame(g, 'front', Z_UP_1);
  const fUpRear = semanticWallFrame(g, 'rear', Z_UP_0);
  for (const [stamp, zFace, sign] of [
    [fUpFront, Z_UP_1, 1],
    [fUpRear, Z_UP_0, -1],
  ]) {
    for (const px of [21, 57, 94, 131, 168]) {
      steppedPier(stamp, {
        center: px,
        base: 69,
        spring: 94,
        half: 3,
        stone: P.stoneLight,
        trim: P.stoneCap,
      });
    }
    for (const ucx of UP_ARCH_CENTERS) {
      archRing(stamp, {
        center: ucx,
        spring: UP_SPRING_Y,
        radius: UP_R,
        thickness: 3,
        depth: 4,
        stone: P.stoneCap,
        joint: P.mortarJoint,
        key: P.terracottaTrim,
      });
    }
    // Upper corbelled flume cornice (y = 95..98)
    stamp(12, 95, 1, 178, 96, 2, P.stoneTrim);
    stamp(12, 97, 1, 178, 98, 4, P.stoneCap);
    for (let x = 16; x <= 174; x += 6) {
      stamp(x - 1, 93, 1, x + 1, 95, 3, P.stoneDarkFlat);
    }
    // Carved rainwater scuppers along the upper cornice
    for (const sx of [39, 76, 113, 150]) {
      stamp(sx - 1, 95, 2, sx + 1, 97, 6, P.stoneLight);
      stamp(sx, 96, 5, sx, 96, 7, P.bronze, 'forged_metal');
    }
  }

  // Open Top Stone Water Flume Channel (y = 99..112, x = 14..176)
  // Watertight dark stone flume bed at y = 96..98
  clampBox(g, 14, 96, 36, 176, 98, 70, P.flumeLining);
  // Thick ashlar flume containment walls at z = 32..40 (north) and z = 66..74 (south)
  clampBox(g, 14, 99, 32, 176, 110, 40, P.stoneBody);
  clampBox(g, 14, 99, 66, 176, 110, 74, P.stoneBody);
  // Inner waterproof dark stone flume wall lining
  clampBox(g, 14, 99, 39, 176, 109, 40, P.flumeLining);
  clampBox(g, 14, 99, 66, 176, 109, 67, P.flumeLining);
  // Molded stone flume coping rails (y = 111..112)
  clampBox(g, 14, 111, 31, 176, 112, 41, P.stoneCap);
  clampBox(g, 14, 111, 65, 176, 112, 75, P.stoneCap);
  // Exterior flume buttress ribs every 12 voxels along both sides for crisp upper silhouette
  for (let x = 20; x <= 170; x += 12) {
    clampBox(g, x - 2, 99, 30, x + 2, 110, 32, P.stoneLight);
    clampBox(g, x - 2, 99, 74, x + 2, 110, 76, P.stoneLight);
    clampBox(g, x - 2, 111, 29, x + 2, 113, 33, P.stoneCap);
    clampBox(g, x - 2, 111, 73, x + 2, 113, 77, P.stoneCap);
  }
  // Forged iron tie-bars spanning across the top rim of the flume at y = 111..112 (above cavity y1 = 109!)
  for (const tx of [46, 94, 142]) {
    clampBox(g, tx - 1, 111, 38, tx + 1, 112, 68, P.iron, 'forged_metal');
    clampBox(g, tx - 1, 112, 33, tx + 1, 114, 36, P.bronze, 'forged_metal');
    clampBox(g, tx - 1, 112, 70, tx + 1, 114, 73, P.bronze, 'forged_metal');
  }

  // =========================================================================
  // 5. WEST INTAKE WEIR HEADWALL & FLARED EMBANKMENT BUTTRESSES (x = 2..18)
  // =========================================================================
  // Heavy stepped intake headwall closing the west aqueduct abutment cleanly
  clampBox(g, 6, 5, 16, 18, 66, 90, P.stoneBody);
  clampBox(g, 8, 67, 22, 18, 112, 84, P.stoneBody);
  clampBox(g, 6, 111, 20, 19, 114, 86, P.stoneCap);
  // Twin flared west embankment wing-walls stepping down from the headwall
  for (const [z0, z1] of [
    [6, 18],
    [88, 100],
  ]) {
    clampBox(g, 2, 5, z0, 14, 34, z1, P.plinthStone);
    clampBox(g, 4, 35, z0 + 2, 16, 54, z1 - 2, P.stoneDark);
    clampBox(g, 2, 34, z0 - 1, 15, 36, z1 + 1, P.stoneCap);
    clampBox(g, 4, 54, z0 + 1, 17, 56, z1 - 1, P.stoneCap);
  }
  // Rich relief on West (left) headwall face (x = 8)
  const fWest = semanticWallFrame(g, 'left', 8);
  for (const pz of [24, 82]) {
    steppedPier(fWest, { center: pz, base: 8, spring: 64, half: 3, stone: P.stoneLight, trim: P.stoneCap });
    steppedPier(fWest, { center: pz, base: 68, spring: 110, half: 3, stone: P.stoneLight, trim: P.stoneCap });
  }
  // Recessed arched intake relief bay on lower west face (y = 14..52)
  g.clearBox(4, 14, 38, 11, 52, 68);
  clampBox(g, 11, 14, 38, 12, 52, 68, P.stoneDeep);
  for (let z = 42; z <= 64; z += 4) {
    clampBox(g, 9, 14, z, 10, 50, z, P.iron, 'forged_metal');
  }
  for (let y = 20; y <= 46; y += 6) {
    clampBox(g, 9, y, 39, 10, y, 67, P.iron, 'forged_metal');
  }
  archRing(fWest, {
    center: CZ,
    spring: 38,
    radius: 15,
    thickness: 3,
    depth: 4,
    stone: P.stoneLight,
    joint: P.mortarJoint,
    key: P.terracottaTrim,
  });
  // Upper west intake weir niche & bronze guild crest (y = 74..104)
  g.clearBox(6, 74, 41, 12, 104, 65);
  clampBox(g, 12, 74, 41, 13, 104, 65, P.flumeDark);
  for (let z = 44; z <= 62; z += 4) {
    clampBox(g, 10, 74, z, 11, 102, z, P.iron, 'forged_metal');
  }
  archRing(fWest, {
    center: CZ,
    spring: 92,
    radius: 12,
    thickness: 3,
    depth: 4,
    stone: P.stoneCap,
    joint: P.mortarJoint,
    key: P.bronze,
  });
  // West headwall horizontal belt courses & twin stone finials
  fWest(18, 64, 1, 88, 68, 4, P.stoneCap);
  fWest(22, 95, 1, 84, 98, 4, P.stoneCap);
  for (const fz of [26, 80]) {
    clampBox(g, 9, 115, fz - 3, 15, 120, fz + 3, P.stoneLight);
    clampBox(g, 10, 121, fz - 2, 14, 123, fz + 2, P.bronze, 'forged_metal');
    clampBox(g, 11, 124, fz - 1, 13, 126, fz + 1, P.bronzeBright, 'forged_metal');
  }

  // =========================================================================
  // 6. EAST SLUICE INSPECTION TOWER & WINCH BELFRY (x = 176..226, y = 0..143)
  // =========================================================================
  const TX0 = 176;
  const TX1 = 224;
  const TZ0 = 16;
  const TZ1 = 90;
  const TCX = Math.round((TX0 + TX1) * 0.5); // 200

  // Heavy battered stone tower base (y = 5..20)
  clampBox(g, TX0 - 2, 5, TZ0 - 4, TX1 + 4, 12, TZ1 + 4, P.plinthDark);
  clampBox(g, TX0 - 1, 13, TZ0 - 2, TX1 + 2, 20, TZ1 + 2, P.plinthStone);
  clampBox(g, TX0 - 2, 21, TZ0 - 3, TX1 + 3, 22, TZ1 + 3, P.stoneCap);

  // Main tower masonry shell (y = 22..124, wall thickness 6 voxels)
  clampBox(g, TX0, 6, TZ0, TX1, 124, TZ1, P.stoneBody);
  // Carve walkable interior chambers (1F y = 7..63, 2F y = 69..122)
  g.clearBox(TX0 + 8, 7, TZ0 + 10, TX1 - 6, 63, TZ1 - 10);
  g.clearBox(TX0 + 8, 69, TZ0 + 10, TX1 - 6, 122, TZ1 - 10);
  // 2F timber winch floor slab & beams
  clampBox(g, TX0 + 8, 64, TZ0 + 10, TX1 - 6, 68, TZ1 - 10, P.timberPlank);
  for (let bz = TZ0 + 16; bz <= TZ1 - 16; bz += 12) {
    clampBox(g, TX0 + 8, 62, bz - 1, TX1 - 6, 63, bz + 1, P.timberDark);
  }
  // Interior stone-and-timber stair from 1F to 2F along west interior wall
  g.clearBox(186, 64, 28, 200, 69, 68);
  for (let s = 0; s < 24; s += 1) {
    const sy = 7 + s * 2;
    const sz = 74 - s * 2;
    clampBox(g, 186, 7, sz - 1, 198, sy, sz, P.timberPlank);
  }
  // Interior timber-and-iron sluice winch drum on 2F
  clampBox(g, 196, 69, 44, 204, 82, 62, P.timberDark);
  clampBox(g, 198, 74, 42, 202, 78, 64, P.iron, 'forged_metal');

  // Four monumental stepped corner buttresses on the sluice tower (rising to y = 122)
  for (const [bx, bz] of [
    [TX0, TZ0],
    [TX1 - 6, TZ0],
    [TX0, TZ1 - 6],
    [TX1 - 6, TZ1 - 6],
  ]) {
    clampBox(g, bx - 2, 6, bz - 2, bx + 8, 42, bz + 8, P.stoneDark);
    clampBox(g, bx - 1, 43, bz - 1, bx + 7, 94, bz + 7, P.stoneTrim);
    clampBox(g, bx, 95, bz, bx + 6, 122, bz + 6, P.stoneLight);
    for (const qy of [26, 42, 66, 94, 110]) {
      clampBox(g, bx - 2, qy, bz - 2, bx + 8, qy + 2, bz + 8, P.stoneCap);
    }
  }

  // Tower horizontal stringcourses & machicolation cornice on Front, Rear, Right faces
  const fTowFront = semanticWallFrame(g, 'front', TZ1);
  const fTowRear = semanticWallFrame(g, 'rear', TZ0);
  const fTowRight = semanticWallFrame(g, 'right', TX1);
  for (const [stamp, u0, u1] of [
    [fTowFront, TX0, TX1],
    [fTowRear, TX0, TX1],
    [fTowRight, TZ0, TZ1],
  ]) {
    // Mid-tier stringcourse (matching aqueduct gallery at y = 65..68)
    stamp(u0, 64, 1, u1, 65, 2, P.stoneTrim);
    stamp(u0, 66, 1, u1, 68, 4, P.stoneCap);
    // Upper flume-level terracotta-and-stone belt (y = 95..98)
    stamp(u0, 95, 1, u1, 96, 3, P.terracottaTrim);
    stamp(u0, 97, 1, u1, 98, 4, P.stoneCap);
    // Corbelled machicolation eave cornice (y = 121..125)
    stamp(u0 - 1, 122, 1, u1 + 1, 124, 4, P.stoneCap);
    for (let u = u0 + 4; u <= u1 - 4; u += 6) {
      stamp(u - 1, 118, 1, u + 1, 121, 3, P.stoneDarkFlat);
    }
  }

  // East (Right) Tower Facade: Arched service portal, sluice wheel plaque, mullioned windows & belfry
  // Ground arched service portal (z = 41..65, y = 7..40)
  g.clearBox(TX1 - 6, 7, 41, TX1 + 4, 40, 65);
  archRing(fTowRight, {
    center: CZ,
    spring: 29,
    radius: 12,
    thickness: 3,
    depth: 5,
    stone: P.stoneLight,
    joint: P.mortarJoint,
    key: P.terracottaTrim,
  });
  fTowRight(38, 7, -1, 40, 30, 3, P.stoneLight);
  fTowRight(66, 7, -1, 68, 30, 3, P.stoneLight);
  // Stepped entry threshold outside east portal (reaching x = 229)
  clampBox(g, TX1 + 1, 3, 38, 229, 6, 68, P.plinthStone);
  // Carved stepped pilasters flanking the east tower center bay
  for (const pz of [28, 78]) {
    steppedPier(fTowRight, { center: pz, base: 22, spring: 63, half: 3, stone: P.stoneLight, trim: P.stoneCap });
    steppedPier(fTowRight, { center: pz, base: 69, spring: 94, half: 3, stone: P.stoneLight, trim: P.stoneCap });
  }
  // 2F arched inspection window on east face (y = 72..90)
  addArchedWindow(g, fTowRight, 'right', TX1, CZ, 72, 8, 18, P, glassSpecs);
  // Carved bronze sluice-wheel emblem above the portal (y = 46..58)
  fTowRight(CZ - 6, 46, 1, CZ + 6, 58, 2, P.stoneLight);
  fTowRight(CZ - 4, 48, 2, CZ + 4, 56, 3, P.bronze, 'forged_metal');
  fTowRight(CZ - 2, 50, 3, CZ + 2, 54, 4, P.bronzeBright, 'forged_metal');
  // Upper sluice-discharge arch & belfry louver openings on east face (y = 102..116)
  addArchedWindow(g, fTowRight, 'right', TX1, CZ - 14, 102, 6, 14, P, glassSpecs);
  addArchedWindow(g, fTowRight, 'right', TX1, CZ + 14, 102, 6, 14, P, glassSpecs);

  // Front (South) & Rear (North) Tower Facades: Mullioned inspection windows, pilasters & belfry arches
  for (const [stamp, face, zPlane] of [
    [fTowFront, 'front', TZ1],
    [fTowRear, 'rear', TZ0],
  ]) {
    for (const px of [186, 214]) {
      steppedPier(stamp, { center: px, base: 22, spring: 63, half: 3, stone: P.stoneLight, trim: P.stoneCap });
      steppedPier(stamp, { center: px, base: 69, spring: 94, half: 3, stone: P.stoneLight, trim: P.stoneCap });
    }
    addArchedWindow(g, stamp, face, zPlane, TCX, 30, 8, 24, P, glassSpecs);
    addArchedWindow(g, stamp, face, zPlane, TCX, 72, 8, 18, P, glassSpecs);
    addArchedWindow(g, stamp, face, zPlane, TCX, 102, 7, 14, P, glassSpecs);
  }

  // Forged iron sluice portcullis gate where the open flume enters the east tower (x = 174..177, y = 99..114)
  clampBox(g, 174, 99, 39, 177, 115, 41, P.iron, 'forged_metal');
  clampBox(g, 174, 99, 65, 177, 115, 67, P.iron, 'forged_metal');
  clampBox(g, 174, 111, 39, 177, 115, 67, P.iron, 'forged_metal');
  for (let gz = 43; gz <= 63; gz += 4) {
    clampBox(g, 175, 104, gz, 176, 114, gz, P.iron, 'forged_metal');
  }
  clampBox(g, 174, 116, 51, 177, 120, 55, P.bronze, 'forged_metal');

  // Pyramidal Romanesque slate hip roof on East Sluice Tower (y = 125..139) + bronze finial (y = 140..143)
  const rOver = 4;
  const rx0 = TX0 - rOver;
  const rx1 = TX1 + rOver;
  const rz0 = TZ0 - rOver;
  const rz1 = TZ1 + rOver;
  const halfRX = (rx1 - rx0) * 0.5;
  const halfRZ = (rz1 - rz0) * 0.5;
  for (let z = rz0; z <= rz1; z += 1) {
    for (let x = rx0; x <= rx1; x += 1) {
      const u = Math.abs(x - TCX) / halfRX;
      const v = Math.abs(z - CZ) / halfRZ;
      const t = Math.max(u, v);
      if (t > 1.01) continue;
      const h = 125 + Math.round(14 * Math.max(0, 1 - t));
      const rib = Math.floor((x + z) / 5) % 2 === 0 ? 1 : 0;
      clampBox(g, x, Math.max(125, h - 2), z, x, h + rib, z, rib ? P.roofSlate : P.roofSlateAlt);
    }
  }
  // Terracotta ridge cap & bronze water-guild spire finial reaching y = 143
  clampBox(g, TCX - 2, 139, CZ - 6, TCX + 2, 140, CZ + 6, P.roofRidge);
  clampBox(g, TCX - 1, 141, CZ - 1, TCX + 1, 142, CZ + 1, P.bronze, 'forged_metal');
  clampBox(g, TCX, 143, CZ, TCX, 143, CZ, P.bronzeBright, 'forged_metal');

  // Water-guild pennant banner hanging on east face of the sluice tower
  clothSpecs.push(
    {
      pos: [TX1 + 4.5, 92, CZ - 16],
      size: [0.54, 1.15],
      rotation: [0, Math.PI * 0.5, 0],
      tint: P.bannerBlue,
      pin: 'top',
      amplitude: 0.045,
    },
    {
      pos: [TX1 + 4.5, 92, CZ + 16],
      size: [0.54, 1.15],
      rotation: [0, Math.PI * 0.5, 0],
      tint: P.bannerBlue,
      pin: 'top',
      amplitude: 0.045,
    }
  );

  // Re-assert 100% open air inside the dry-stone recessed top water flume cavity
  g.clearBox(16, 99, 41, 174, 109, 65);
  // Re-assert clear east service portal
  g.clearBox(TX1 - 6, 7, 41, TX1 + 4, 40, 65);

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
    id: 'sock_elevated_aqueduct_entry',
    role: 'entry',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 4.5 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 3.4 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 4.9 }) }),
  }),
  Object.freeze({
    id: 'sock_elevated_aqueduct_station',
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
      id: 'elevated_aqueduct_station',
      kind: 'station',
      domain: 'aqueduct_sluice',
      socket: 'sock_elevated_aqueduct_station',
      at: Object.freeze([0, 0.9, 0.9]),
    }),
  ]),
});

export const kineticParts = Object.freeze([]);

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'upper_masonry_aqueduct_flume_channel',
    closedShell: true,
    initialMass: 0,
    shape: 'aqueduct_flume',
    floorY: 6.1875,
    rimY: 6.875,
  }),
]);

export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[14,8,9],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"sluice_tower_ground_chamber","floorId":0,"kind":"hall","x":0,"z":0,"hx":4,"hz":2.4,"floorY":0,"ceiling":3.5}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"sluice_tower_ground_chamber"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"sluice_tower_ground_chamber","floorId":0,"kind":"hall","x":-1.8225,"z":0,"hx":2.1775,"hz":2.4,"floorY":0,"ceiling":3.5},{"roomId":"sluice_tower_ground_chamber_alcove","floorId":0,"floorY":0,"ceiling":3.5,"kind":"alcove","x":2.3025,"z":0,"hx":1.6975,"hz":2.4}],"connectors":[{"id":"door_alt_sluice_tower_ground_chamber_alcove","kind":"doorway","from":"sluice_tower_ground_chamber","to":"sluice_tower_ground_chamber_alcove","points":[[-0.516,0,0],[1.284,0,0]]}],"targets":[{"id":"primary_focus","kind":"room","at":[-1.8225,0,0]},{"id":"sluice_tower_ground_chamber_alcove_target","kind":"room","at":[2.3025,0,0]}],"parts":[{"id":"finish_trim","roomId":"sluice_tower_ground_chamber"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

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
