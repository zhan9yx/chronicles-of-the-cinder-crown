/**
 * @file src/content/packs/settlement_layouts/roads_bridges_and_waystations/la19_caravan_laager.js
 * Skill 15 Mastercraft standalone architecture module for LA19 Roads, Bridges and Waystations:
 * `c10_rdw_caravan_campfire_laager` (商队围车营 / Caravan Wagon Campfire Laager).
 *
 * Fortified roadside merchant caravan wagon laager:
 * - Grounded at y = 0 with a packed-earth roadbed and cobblestone central camp courtyard enclosed
 *   on all 4 sides by 6 detailed canvas-hooped covered freight wagons with spoked wooden wheels,
 *   iron tire rims, timber cargo crates, lashed trade barrels, and hitch-rail barricades.
 * - Tall NW corner timber watch-lantern tower and banner mast (rising to 6.75m / 108 voxels) plus
 *   3 secondary corner lantern standards and a fortified south wagon-gate passage.
 * - Central stone-ringed campfire hearth pit (clean unlit dry-stone ring and forged-iron tripod
 *   cauldron frame only; zero static fire or smoke voxels) surrounded by hewn-log seating benches.
 * - Clean dry-stone recessed horse watering trough cavity recorded in `spec.waterBasin` and
 *   `interiorMeta.waterCavities` (zero flat painted water planes).
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { finish, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c10_rdw_caravan_campfire_laager';

const VOXEL_SIZE = 1 / 16; // 0.0625m
const DIM_X = 224; // 14.00m east-west laager span
const DIM_Y = 112; // 7.00m vertical envelope (watchtower + banner mast)
const DIM_Z = 192; // 12.00m north-south laager span

const CX = 112;
const CZ = 96;

export const facadePlan = Object.freeze({
  a: 6,
  b: 217,
  c: 6,
  d: 185,
  grade: 4,
  plate: 58,
});

const r3 = (n) => Number(n.toFixed(3));
const r4 = (n) => Number(n.toFixed(4));

// Occupied footprint spans x = 2..221 (center 112), z = 2..189 (center 96), y = 0..108 (minY = 0)
const localNominal = (x, y, z) =>
  Object.freeze([
    r4((x - CX) * VOXEL_SIZE),
    r4(y * VOXEL_SIZE),
    r4((z - CZ) * VOXEL_SIZE),
  ]);

const HORSE_TROUGH_BASIN = Object.freeze({
  id: 'caravan_horse_watering_trough',
  kind: 'watering_trough',
  bedY: r4(4 * VOXEL_SIZE),
  lipY: r4(13 * VOXEL_SIZE),
  surfaceY: r4(11.2 * VOXEL_SIZE),
  boundsVoxels: Object.freeze({ x0: 139, y0: 5, z0: 57, x1: 165, y1: 12, z1: 65 }),
  min: localNominal(139, 5, 57),
  max: localNominal(166, 13, 66),
  liveShaderWater: true,
});

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  storyHeightsMeters: Object.freeze([r3(54 * VOXEL_SIZE), r3(24 * VOXEL_SIZE)]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'central_laager_courtyard',
      name: '商队围车中心篝火石院',
      floor: 1,
      floorYMeters: r3(3 * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 46, x1: 178, y0: 3, y1: 58, z0: 46, z1: 146 }),
      walkable: true,
    }),
    Object.freeze({
      id: 'south_wagon_gate_entry',
      name: '南侧辕木营门通道',
      floor: 1,
      floorYMeters: r3(3 * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 86, x1: 138, y0: 3, y1: 52, z0: 146, z1: 189 }),
      walkable: true,
    }),
    Object.freeze({
      id: 'watchtower_lookout_deck',
      name: '西北角木哨望灯台',
      floor: 2,
      floorYMeters: r3(58 * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 10, x1: 34, y0: 58, y1: 78, z0: 10, z1: 34 }),
      walkable: true,
    }),
  ]),
  stairs: Object.freeze([
    Object.freeze({
      id: 'watchtower_timber_ladder',
      fromFloor: 1,
      toFloor: 2,
      boundsVoxels: Object.freeze({ x0: 32, x1: 38, y0: 3, y1: 58, z0: 26, z1: 34 }),
      direction: 'west',
    }),
  ]),
  doors: Object.freeze([
    Object.freeze({
      id: 'south_laager_wagon_gate',
      face: 'front',
      floor: 1,
      clearWidthMeters: r3(48 * VOXEL_SIZE),
      clearHeightMeters: r3(40 * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 88, x1: 136, y0: 3, y1: 43, z0: 162, z1: 186 }),
    }),
  ]),
  waterCavities: Object.freeze([HORSE_TROUGH_BASIN]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '商队围车营',
  nameZh: '商队围车营',
  nameEn: 'Caravan Wagon Campfire Laager',
  lore: '六辆拱篷大车四面合围成防卫车阵，车轮嵌铁箍、车厢堆木箱货桶，间以拴马横木拒马与西北高架哨望灯楼；营心铺青石庭院，砌干石篝火圈与三脚铁锅架、原木长凳及凹槽石砌饮马槽。',
  category: 'building',
  archetype: 'SettlementLayoutPlannerBase',
  baseClass: 'SettlementLayoutPlannerBase',
  polityId: 'kingdom_greyharbor_south',
  stories: 2,
  footprintW: r3(220 * VOXEL_SIZE),
  footprintD: r3(188 * VOXEL_SIZE),
  wallHeightM: r3(facadePlan.plate * VOXEL_SIZE),
  totalHeightM: r3(109 * VOXEL_SIZE),
  roofStyle: 'canvas_wagon_tilts_and_watchtower_hip',
  massingTopology: 'four_sided_wagon_laager_with_corner_watchtower',
  signatureFeature: 'hooped_covered_wagons_hearth_ring_and_watering_trough',
  voxelSize: VOXEL_SIZE,
  voxelSizeMeters: VOXEL_SIZE,
  gridDims: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
  waterBasin: HORSE_TROUGH_BASIN,
  tags: Object.freeze(['caravan', 'laager', 'wagon', 'camp', 'waystation', 'settlement']),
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
  return (x, y, z) =>
    fn(Math.floor(x / step) * step, Math.floor(y / step) * step, Math.floor(z / step) * step);
}

// Spoked wooden wagon wheel with forged-iron tire rim, wooden felloe, hubcap & radial spokes
function addSpokedWheel(g, cx, cy, cz, axis, radius, P) {
  // axis === 'z' -> wheel rolls along X (faces Z); axis === 'x' -> wheel rolls along Z (faces X)
  for (let du = -radius; du <= radius; du += 1) {
    for (let dv = -radius; dv <= radius; dv += 1) {
      const dist = Math.hypot(du, dv);
      const isTire = dist >= radius - 1.1 && dist <= radius + 0.35;
      const isFelloe = dist >= radius - 2.3 && dist < radius - 1.1;
      const isHub = dist <= 2.3;
      const isSpoke =
        !isHub &&
        dist < radius - 1.8 &&
        (Math.abs(du) <= 0.6 || Math.abs(dv) <= 0.6 || Math.abs(Math.abs(du) - Math.abs(dv)) <= 0.7);
      if (!isTire && !isFelloe && !isHub && !isSpoke) continue;

      const col = isTire ? P.iron : isHub ? P.bronze : P.oakTrim;
      const mat = isTire || isHub ? 'forged_metal' : 1;
      const thick = isHub ? 2 : 1;
      if (axis === 'z') {
        clampBox(g, cx + du, cy + dv, cz - thick, cx + du, cy + dv, cz + thick, col, mat);
      } else {
        clampBox(g, cx - thick, cy + dv, cz + du, cx + thick, cy + dv, cz + du, col, mat);
      }
    }
  }
}

// Detailed canvas-hooped covered freight wagon aligned along X (dir = 'x') or Z (dir = 'z')
function addCoveredWagon(g, cx, cz, axis, length, width, P, clothSpecs, bannerTint) {
  const halfL = Math.floor(length * 0.5);
  const halfW = Math.floor(width * 0.5);
  const wheelR = 8;
  const wheelCy = 2 + wheelR; // Wheel rests cleanly on y = 2
  const axleOff = Math.floor(halfL * 0.62);

  const stampLocal = (u0, y0, w0, u1, y1, w1, col, mat = 1) => {
    if (axis === 'x') {
      clampBox(g, cx + u0, y0, cz + w0, cx + u1, y1, cz + w1, col, mat);
    } else {
      clampBox(g, cx + w0, y0, cz + u0, cx + w1, y1, cz + u1, col, mat);
    }
  };

  // 1. Axles & 4 spoked wheels
  for (const au of [-axleOff, axleOff]) {
    stampLocal(au - 1, wheelCy - 1, -halfW - 2, au + 1, wheelCy + 1, halfW + 2, P.oakDarkFlat);
    for (const sw of [-halfW - 1, halfW + 1]) {
      if (axis === 'x') {
        addSpokedWheel(g, cx + au, wheelCy, cz + sw, 'z', wheelR, P);
      } else {
        addSpokedWheel(g, cx + sw, wheelCy, cz + au, 'x', wheelR, P);
      }
    }
  }

  // 2. Heavy timber chassis runners & plank wagon bed (y = 11..14)
  stampLocal(-halfL, 11, -halfW + 1, halfL, 13, halfW - 1, P.oakDark);
  stampLocal(-halfL - 2, 13, -halfW, halfL + 2, 14, halfW, P.oakBody);

  // Hitch shafts / wagon tongue extending from +u end
  stampLocal(halfL + 2, 10, -5, halfL + 13, 12, -3, P.oakTrim);
  stampLocal(halfL + 2, 10, 3, halfL + 13, 12, 5, P.oakTrim);
  stampLocal(halfL + 11, 10, -6, halfL + 13, 12, 6, P.iron, 'forged_metal');

  // 3. Flared timber wagon sideboards, vertical stake ribs & iron corner straps (y = 15..24)
  for (const sw of [-1, 1]) {
    const wIn = sw * (halfW - 1);
    const wOut = sw * (halfW + 1);
    stampLocal(-halfL, 15, Math.min(wIn, wOut), halfL, 23, Math.max(wIn, wOut), P.oakBody);
    // Top wooden sideboard rail
    stampLocal(-halfL - 1, 23, Math.min(wIn, wOut + sw), halfL + 1, 24, Math.max(wIn, wOut + sw), P.oakTrim);
    // Vertical exterior oak rib stakes & iron tie rings every 9 voxels
    for (let u = -halfL + 2; u <= halfL - 2; u += 18) {
      stampLocal(u - 1, 14, wOut, u + 1, 24, wOut + sw, P.oakDarkFlat);
      stampLocal(u, 18, wOut + sw, u, 20, wOut + sw, P.iron, 'forged_metal');
    }
  }
  // Driver's bench & footboard at +u end; tailboard at -u end
  stampLocal(halfL - 5, 15, -halfW + 1, halfL, 21, halfW - 1, P.oakDark);
  stampLocal(halfL - 4, 21, -halfW, halfL - 1, 22, halfW, P.oakLight);
  stampLocal(-halfL, 15, -halfW + 1, -halfL + 2, 22, halfW - 1, P.oakDark);

  // Interior stacked cargo crates & grain sacks visible inside the wagon ends (y = 15..27)
  stampLocal(-halfL + 4, 15, -halfW + 3, -halfL + 14, 24, -1, P.crateLight);
  stampLocal(-halfL + 5, 15, 2, -halfL + 15, 22, halfW - 3, P.crateDark);
  stampLocal(halfL - 16, 15, -halfW + 3, halfL - 7, 23, 2, P.crateDark);

  // 4. Arched canvas-hooped covered tilt canopy (y = 24..44)
  const canopyU0 = -halfL - 1;
  const canopyU1 = halfL - 4;
  const archR = halfW + 1;
  const archBaseY = 25;

  for (let w = -archR; w <= archR; w += 1) {
    const h = Math.round(Math.sqrt(Math.max(0, archR * archR - w * w)) * 1.15);
    const yOuter = archBaseY + h;
    const yInner = Math.max(archBaseY, yOuter - 2);
    // Canvas canopy shell
    stampLocal(canopyU0, yInner, w, canopyU1, yOuter, w, P.canvasBody);
    // Bold raised wooden bow-hoop ribs every 9 voxels along the canopy for crisp shadow relief!
    for (let u = canopyU0 + 1; u <= canopyU1 - 1; u += 28) {
      stampLocal(u - 1, yInner, w, u, yOuter + 1, w, P.canvasRib);
    }
    // End canvas trim collars
    stampLocal(canopyU0, yInner, w, canopyU0 + 1, yOuter + 1, w, P.canvasTrim);
    stampLocal(canopyU1 - 1, yInner, w, canopyU1, yOuter + 1, w, P.canvasTrim);
  }
  // Scalloped lower canvas tie-down valence flaps along both wagon sides
  for (const sw of [-1, 1]) {
    const wFlap = sw * (archR + 1);
    stampLocal(canopyU0, 23, wFlap, canopyU1, 26, wFlap, P.canvasTrim);
  }
  // Crest timber ridge pole crowning the canopy top
  stampLocal(canopyU0 - 1, archBaseY + Math.round(archR * 1.15) + 1, -1, canopyU1 + 1, archBaseY + Math.round(archR * 1.15) + 2, 1, P.oakTrim);

  // Hanging caravan guild cloth banner draped off the outer wagon flank
  const sidePos = axis === 'x'
    ? [cx, 31, cz + (cz < CZ ? -(archR + 2.5) : archR + 2.5)]
    : [cx + (cx < CX ? -(archR + 2.5) : archR + 2.5), 31, cz];
  const rotY = axis === 'x' ? 0 : Math.PI * 0.5;
  clothSpecs.push({
    pos: sidePos,
    size: [0.85, 0.72],
    rotation: [0, rotY, 0],
    tint: bannerTint,
    pin: 'top',
    amplitude: 0.04,
  });
}

// Timber cargo crate & lashed trade barrel cluster
function addCargoCluster(g, x0, z0, P, seed = 0) {
  // Large strapped supply crate (10x10x10)
  clampBox(g, x0, 2, z0, x0 + 10, 12, z0 + 10, P.crateDark);
  clampBox(g, x0 + 1, 3, z0 + 1, x0 + 9, 11, z0 + 9, P.crateLight);
  // Corner iron & timber bracing frame
  for (const dx of [0, 10]) {
    clampBox(g, x0 + dx, 2, z0, x0 + dx, 12, z0 + 10, P.oakDarkFlat);
  }
  clampBox(g, x0, 2, z0, x0 + 10, 3, z0 + 10, P.oakDarkFlat);
  clampBox(g, x0, 11, z0, x0 + 10, 12, z0 + 10, P.oakDarkFlat);
  clampBox(g, x0, 6, z0, x0 + 10, 7, z0 + 10, P.iron, 'forged_metal');

  // Smaller stacked crate on top
  const ox = seed % 2 === 0 ? 1 : 3;
  clampBox(g, x0 + ox, 13, z0 + 1, x0 + ox + 7, 20, z0 + 8, P.crateLight);
  clampBox(g, x0 + ox, 13, z0 + 1, x0 + ox + 7, 14, z0 + 8, P.oakTrim);
  clampBox(g, x0 + ox, 19, z0 + 1, x0 + ox + 7, 20, z0 + 8, P.oakTrim);

  // Adjacent hooped oak supply barrel
  const bx = x0 + 14;
  const bz = z0 + 5;
  clampBox(g, bx - 3, 2, bz - 3, bx + 3, 13, bz + 3, P.oakBody);
  clampBox(g, bx - 4, 4, bz - 3, bx + 4, 11, bz + 3, P.oakBody);
  clampBox(g, bx - 3, 4, bz - 4, bx + 3, 11, bz + 4, P.oakBody);
  // Iron barrel hoops
  for (const hy of [4, 10]) {
    clampBox(g, bx - 4, hy, bz - 4, bx + 4, hy, bz + 4, P.iron, 'forged_metal');
  }
}

// Hitch-rail barricade & timber wheel-chock palisade connecting wagons
function addHitchBarricade(g, x0, z0, x1, z1, P) {
  const alongX = Math.abs(x1 - x0) >= Math.abs(z1 - z0);
  if (alongX) {
    const zMid = Math.round((z0 + z1) * 0.5);
    // Horizontal cross-rails at y = 8..10, 16..18, 24..26
    for (const ry of [8, 16, 24]) {
      clampBox(g, x0, ry, zMid - 1, x1, ry + 2, zMid + 1, P.oakTrim);
    }
    // Stout vertical timber posts & angled cheveau-de-frise stakes
    for (let x = x0; x <= x1; x += 7) {
      clampBox(g, x - 1, 2, zMid - 2, x + 1, 30, zMid + 2, P.oakDarkFlat);
      clampBox(g, x - 1, 29, zMid - 1, x + 1, 32, zMid + 1, P.oakLight);
      // Angled outward defensive spear-stake
      for (let s = 0; s < 10; s += 1) {
        const dir = zMid < CZ ? -1 : 1;
        clampBox(g, x, 10 + s * 2, zMid + dir * Math.round(s * 0.7), x, 11 + s * 2, zMid + dir * Math.round(s * 0.7) + dir, P.oakBodyFlat);
      }
    }
  } else {
    const xMid = Math.round((x0 + x1) * 0.5);
    for (const ry of [8, 16, 24]) {
      clampBox(g, xMid - 1, ry, z0, xMid + 1, ry + 2, z1, P.oakTrim);
    }
    for (let z = z0; z <= z1; z += 7) {
      clampBox(g, xMid - 2, 2, z - 1, xMid + 2, 30, z + 1, P.oakDarkFlat);
      clampBox(g, xMid - 1, 29, z - 1, xMid + 1, 32, z + 1, P.oakLight);
      for (let s = 0; s < 10; s += 1) {
        const dir = xMid < CX ? -1 : 1;
        clampBox(g, xMid + dir * Math.round(s * 0.7), 10 + s * 2, z, xMid + dir * Math.round(s * 0.7) + dir, 11 + s * 2, z, P.oakBodyFlat);
      }
    }
  }
}

// Corner watch-lantern standard (for NE, SW, SE corners) rising to y = 64
function addCornerLanternStandard(g, cx, cz, P, glassSpecs, face) {
  // Grounded stone-and-timber crib plinth (y = 0..14)
  clampBox(g, cx - 7, 0, cz - 7, cx + 7, 6, cz + 7, P.stoneDark);
  clampBox(g, cx - 6, 7, cz - 6, cx + 6, 13, cz + 6, P.stoneMid);
  clampBox(g, cx - 7, 13, cz - 7, cx + 7, 14, cz + 7, P.stoneLight);
  // Heavy braced pine mast rising to y = 58
  clampBox(g, cx - 2, 15, cz - 2, cx + 2, 58, cz + 2, P.oakDark);
  // 4 diagonal timber buttress struts around mast foot
  for (const [dx, dz] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) {
    for (let s = 0; s < 12; s += 1) {
      const d = 5 - Math.floor(s * 0.35);
      clampBox(g, cx + dx * d - 1, 15 + s, cz + dz * d - 1, cx + dx * d + 1, 16 + s, cz + dz * d + 1, P.oakTrim);
    }
  }
  // Cross-arm lantern bracket at y = 50..54
  clampBox(g, cx - 8, 51, cz - 1, cx + 8, 53, cz + 1, P.iron, 'forged_metal');
  clampBox(g, cx - 1, 51, cz - 8, cx + 1, 53, cz + 8, P.iron, 'forged_metal');
  // Hanging twin warm beacon lanterns
  for (const [lx, lz] of [[cx - 6, cz], [cx + 6, cz]]) {
    clampBox(g, lx - 2, 43, lz - 2, lx + 2, 48, lz + 2, P.lanternGlow, 'emissive_glass');
    clampBox(g, lx - 3, 49, lz - 3, lx + 3, 50, lz + 3, P.bronze, 'forged_metal');
    clampBox(g, lx - 2, 42, lz - 2, lx + 2, 42, lz + 2, P.iron, 'forged_metal');
  }
  // Finial cap at y = 59..64
  clampBox(g, cx - 3, 59, cz - 3, cx + 3, 60, cz + 3, P.bronze, 'forged_metal');
  clampBox(g, cx - 1, 61, cz - 1, cx + 1, 64, cz + 1, P.bronzeBright, 'forged_metal');

  glassSpecs.push({
    face,
    plane: face === 'front' ? cz + 2 : face === 'rear' ? cz - 2 : face === 'left' ? cx - 2 : cx + 2,
    u: face === 'front' || face === 'rear' ? cx - 6 : cz,
    v: 46,
    d: 0.4,
    size: [r3(4 * VOXEL_SIZE), r3(5 * VOXEL_SIZE)],
    tint: 0xffe294,
  });
}

// Monumental NW corner timber watch-lantern tower & banner mast (y = 0..108)
function addWatchtower(g, cx, cz, P, glassSpecs, clothSpecs) {
  const x0 = cx - 13;
  const x1 = cx + 13;
  const z0 = cz - 13;
  const z1 = cz + 13;

  // 1. Grounded dry-stone & timber-crib foundation bastion (y = 0..20)
  clampBox(g, x0 - 2, 0, z0 - 2, x1 + 2, 8, z1 + 2, P.stoneDark);
  clampBox(g, x0 - 1, 9, z0 - 1, x1 + 1, 17, z1 + 1, P.stoneMid);
  clampBox(g, x0 - 2, 18, z0 - 2, x1 + 2, 20, z1 + 2, P.stoneLight);
  // Recessed stone storage niches on outer faces of bastion
  g.clearBox(cx - 5, 5, z0 - 2, cx + 5, 14, z0 + 1);
  g.clearBox(x0 - 2, 5, cz - 5, x0 + 1, 14, cz + 5);

  // 2. Four massive braced corner timber posts (y = 21..82)
  for (const px of [x0 + 1, x1 - 4]) {
    for (const pz of [z0 + 1, z1 - 4]) {
      clampBox(g, px, 21, pz, px + 3, 82, pz + 3, P.oakDark);
      for (const iy of [34, 54, 74]) {
        clampBox(g, px - 1, iy, pz - 1, px + 4, iy + 1, pz + 4, P.iron, 'forged_metal');
      }
    }
  }
  // Horizontal girt beams & X-bracing on all 4 sides of tower scaffold (y = 21..55)
  for (const gy of [36, 54]) {
    clampBox(g, x0, gy, z0 + 1, x1, gy + 2, z0 + 3, P.oakTrim);
    clampBox(g, x0, gy, z1 - 3, x1, gy + 2, z1 - 1, P.oakTrim);
    clampBox(g, x0 + 1, gy, z0, x0 + 3, gy + 2, z1, P.oakTrim);
    clampBox(g, x1 - 3, gy, z0, x1 - 1, gy + 2, z1, P.oakTrim);
  }
  for (let s = 0; s <= 16; s += 1) {
    const t = s / 16;
    const u = Math.round(x0 + 3 + (x1 - x0 - 6) * t);
    const v = Math.round(22 + 32 * t);
    const vInv = Math.round(54 - 32 * t);
    const uz = Math.round(z0 + 3 + (z1 - z0 - 6) * t);
    clampBox(g, u - 1, v - 1, z0 + 1, u + 1, v + 1, z0 + 2, P.oakBodyFlat);
    clampBox(g, u - 1, vInv - 1, z0 + 1, u + 1, vInv + 1, z0 + 2, P.oakBodyFlat);
    clampBox(g, x0 + 1, v - 1, uz - 1, x0 + 2, v + 1, uz + 1, P.oakBodyFlat);
    clampBox(g, x0 + 1, vInv - 1, uz - 1, x0 + 2, vInv + 1, uz + 1, P.oakBodyFlat);
    clampBox(g, u - 1, v - 1, z1 - 2, u + 1, v + 1, z1 - 1, P.oakBodyFlat);
    clampBox(g, x1 - 2, v - 1, uz - 1, x1 - 1, v + 1, uz + 1, P.oakBodyFlat);
  }

  // Timber ladder on east side ascending to lookout deck (y = 3..58)
  clampBox(g, x1 + 1, 3, cz + 4, x1 + 2, 58, cz + 5, P.oakTrim);
  clampBox(g, x1 + 1, 3, cz + 10, x1 + 2, 58, cz + 11, P.oakTrim);
  for (let ly = 6; ly <= 56; ly += 4) {
    clampBox(g, x1 + 1, ly, cz + 5, x1 + 2, ly, cz + 10, P.oakLight);
  }

  // 3. Cantilevered lookout platform deck & timber balustrade (y = 56..68)
  clampBox(g, x0 - 3, 56, z0 - 3, x1 + 3, 57, z1 + 3, P.oakBody);
  // Corbel brackets under lookout overhang
  for (const bx of [x0 + 2, cx, x1 - 2]) {
    clampBox(g, bx - 1, 52, z0 - 3, bx + 1, 55, z0, P.oakDarkFlat);
    clampBox(g, bx - 1, 52, z1, bx + 1, 55, z1 + 3, P.oakDarkFlat);
  }
  for (const bz of [z0 + 2, cz, z1 - 2]) {
    clampBox(g, x0 - 3, 52, bz - 1, x0, 55, bz + 1, P.oakDarkFlat);
    clampBox(g, x1, 52, bz - 1, x1 + 3, 55, bz + 1, P.oakDarkFlat);
  }
  // Pierced lookout parapet balustrade (y = 58..68)
  clampBox(g, x0 - 3, 58, z0 - 3, x1 + 3, 60, z0 - 1, P.oakDarkFlat);
  clampBox(g, x0 - 3, 58, z1 + 1, x1 + 3, 60, z1 + 3, P.oakDarkFlat);
  clampBox(g, x0 - 3, 58, z0 - 3, x0 - 1, 60, z1 + 3, P.oakDarkFlat);
  clampBox(g, x1 + 1, 58, z0 - 3, x1 + 3, 60, z1 + 3, P.oakDarkFlat);
  clampBox(g, x0 - 4, 67, z0 - 4, x1 + 4, 68, z0 - 1, P.oakLight);
  clampBox(g, x0 - 4, 67, z1 + 1, x1 + 4, 68, z1 + 4, P.oakLight);
  clampBox(g, x0 - 4, 67, z0 - 4, x0 - 1, 68, z1 + 4, P.oakLight);
  clampBox(g, x1 + 1, 67, z0 - 4, x1 + 4, 68, z1 + 4, P.oakLight);
  for (let u = x0 - 2; u <= x1 + 2; u += 4) {
    clampBox(g, u, 61, z0 - 2, u + 1, 66, z0 - 2, P.oakTrim);
    clampBox(g, u, 61, z1 + 2, u + 1, 66, z1 + 2, P.oakTrim);
  }
  for (let u = z0 - 2; u <= z1 + 2; u += 4) {
    clampBox(g, x0 - 2, 61, u, x0 - 2, 66, u + 1, P.oakTrim);
    clampBox(g, x1 + 2, 61, u, x1 + 2, 66, u + 1, P.oakTrim);
  }

  // 4. Warm watch-beacon lantern suspended inside lookout gallery (y = 70..78)
  clampBox(g, cx - 3, 71, cz - 3, cx + 3, 77, cz + 3, P.lanternGlow, 'emissive_glass');
  for (const dx of [-3, 3]) {
    for (const dz of [-3, 3]) {
      clampBox(g, cx + dx, 70, cz + dz, cx + dx, 78, cz + dz, P.iron, 'forged_metal');
    }
  }
  clampBox(g, cx - 4, 78, cz - 4, cx + 4, 79, cz + 4, P.bronze, 'forged_metal');
  clampBox(g, cx - 4, 70, cz - 4, cx + 4, 70, cz + 4, P.iron, 'forged_metal');

  // 5. Stepped shingled pyramidal watchtower roof (y = 81..94)
  for (let layer = 0; layer < 7; layer += 1) {
    const pad = 5 - layer * 2;
    const y0 = 81 + layer * 2;
    clampBox(
      g,
      x0 - pad,
      y0,
      z0 - pad,
      x1 + pad,
      y0 + 1,
      z1 + pad,
      layer % 2 === 0 ? P.shingleDark : P.shingleMid
    );
  }

  // 6. Tall iron-banded caravan guild banner mast rising to y = 108
  clampBox(g, cx - 1, 95, cz - 1, cx + 1, 106, cz + 1, P.oakDarkFlat);
  clampBox(g, cx - 2, 99, cz - 2, cx + 2, 100, cz + 2, P.iron, 'forged_metal');
  clampBox(g, cx - 1, 107, cz - 1, cx + 1, 108, cz + 1, P.bronzeBright, 'forged_metal');
  // Crossbar for guild banner
  clampBox(g, cx + 1, 103, cz, cx + 12, 104, cz, P.oakTrim);

  glassSpecs.push(
    {
      face: 'rear',
      plane: z0,
      u: cx,
      v: 74,
      d: -2.0,
      size: [r3(6 * VOXEL_SIZE), r3(6 * VOXEL_SIZE)],
      tint: 0xffe498,
    },
    {
      face: 'left',
      plane: x0,
      u: cz,
      v: 74,
      d: -2.0,
      size: [r3(6 * VOXEL_SIZE), r3(6 * VOXEL_SIZE)],
      tint: 0xffe498,
    }
  );

  clothSpecs.push({
    pos: [cx + 7, 98, cz + 0.5],
    size: [0.68, 1.35],
    rotation: [0, 0, 0],
    tint: P.bannerCrimson,
    pin: 'top',
    amplitude: 0.06,
  });
}

function _buildRoomKitBase(idOrCtx = {}, maybeCtx) {
  const ctx = (typeof idOrCtx === 'string' ? maybeCtx : idOrCtx) || {};
  const g = new VoxelCraftGrid(DIM_X, DIM_Y, DIM_Z, { voxelSizeMeters: VOXEL_SIZE, materialKeys: ['ashlar'] });

  const P = {
    earthDark: 0x4b4036,
    earthMid: coarsePaint('ashlar', 0x5f5143, 16),
    cobbleBody: coarsePaint('ashlar', 0x6d747a, 12),
    cobbleTrim: 0x878f96,
    stoneDark: coarsePaint('ashlar', 0x484f56, 4),
    stoneMid: coarsePaint('ashlar', 0x636b73, 4),
    stoneLight: 0x8d959c,
    ashBed: 0x32363a,
    oakDeep: 0x442e1c,
    oakDark: coarsePaint('timber', 0x5b3d25, 8),
    oakDarkFlat: 0x5b3d25,
    oakBody: coarsePaint('timber', 0x775133, 8),
    oakBodyFlat: 0x775133,
    oakTrim: 0x916641,
    oakLight: 0xac7d53,
    crateDark: coarsePaint('timber', 0x8a6540, 4),
    crateLight: 0xa88257,
    canvasBody: coarsePaint('plaster', 0xd6ccb6, 12),
    canvasRib: 0xb7aa90,
    canvasTrim: 0x9b8c73,
    shingleDark: coarsePaint('tile', 0x465058, 12),
    shingleMid: coarsePaint('tile', 0x5a656e, 12),
    iron: 0x30363c,
    bronze: 0xb68a42,
    bronzeBright: 0xd5ab59,
    lanternGlow: 0xffe498,
    bannerCrimson: 0x8f342a,
    bannerOchre: 0xb37e2e,
    bannerTeal: 0x2e5e68,
    charLog: 0x28211d,
    sackLinen: 0xbda982,
    ropeCoil: 0x997c52,
  };

  const matMap = new Map([
    [P.earthDark, 'soil'],
    [P.earthMid, 'soil'],
    [P.cobbleBody, 'ashlar'],
    [P.cobbleTrim, 'ashlar'],
    [P.stoneDark, 'stone'],
    [P.stoneMid, 'ashlar'],
    [P.stoneLight, 'ashlar'],
    [P.ashBed, 'soil'],
    [P.oakDeep, 'timber'],
    [P.oakDark, 'timber'],
    [P.oakDarkFlat, 'timber'],
    [P.oakBody, 'timber'],
    [P.oakBodyFlat, 'timber'],
    [P.oakTrim, 'timber'],
    [P.oakLight, 'timber'],
    [P.crateDark, 'timber'],
    [P.crateLight, 'timber'],
    [P.canvasBody, 'fabric'],
    [P.canvasRib, 'timber'],
    [P.canvasTrim, 'fabric'],
    [P.shingleDark, 'tile'],
    [P.shingleMid, 'tile'],
    [P.iron, 'forged_metal'],
    [P.bronze, 'brass'],
    [P.bronzeBright, 'brass'],
    [P.lanternGlow, 'emissive_rune'],
    [P.charLog, 'timber'],
    [P.sackLinen, 'fabric'],
    [P.ropeCoil, 'fabric'],
  ]);
  const resolveMat = (col, mat) => {
    if (typeof mat === 'string' && mat.length > 0) {
      if (mat === 'emissive_glass' || mat === 'emissive_lamp') return 'emissive_rune';
      return mat;
    }
    if (matMap.has(col)) return matMap.get(col);
    return 'ashlar';
  };
  const origBox = g.box.bind(g);
  const origSet = g.set.bind(g);
  g.box = (x0, y0, z0, x1, y1, z1, col, mat) => origBox(x0, y0, z0, x1, y1, z1, col, resolveMat(col, mat));
  g.set = (x, y, z, col, mat) => origSet(x, y, z, col, resolveMat(col, mat));

  const glassSpecs = [];
  const clothSpecs = [];

  // =========================================================================
  // 1. GROUNDED ROADBED & COBBLESTONE CENTRAL COURTYARD (y = 0..2)
  // =========================================================================
  // Full grounded perimeter base at y = 0..1 (x = 2..221, z = 2..189)
  clampBox(g, 2, 0, 2, 221, 1, 189, P.earthDark);
  // Packed-earth wagon track apron (y = 2)
  clampBox(g, 4, 2, 4, 219, 2, 187, P.earthMid);
  // Central cobblestone camp courtyard (x = 46..178, z = 46..146, y = 2)
  clampBox(g, 46, 2, 46, 178, 2, 146, P.cobbleBody);
  // Stepped bluestone courtyard border curbs
  clampBox(g, 45, 2, 45, 179, 3, 47, P.cobbleTrim);
  clampBox(g, 45, 2, 145, 179, 3, 147, P.cobbleTrim);
  clampBox(g, 45, 2, 45, 47, 3, 147, P.cobbleTrim);
  clampBox(g, 177, 2, 45, 179, 3, 147, P.cobbleTrim);
  // Cobblestone entrance apron through the south wagon gate (x = 88..136, z = 145..187)
  clampBox(g, 88, 2, 145, 136, 2, 187, P.cobbleBody);
  // Worn stone wheel-track strips entering the south gate
  clampBox(g, 97, 2, 145, 102, 2, 187, P.stoneLight);
  clampBox(g, 122, 2, 145, 127, 2, 187, P.stoneLight);

  // =========================================================================
  // 2. SIX CANVAS-HOOPED COVERED FREIGHT WAGONS ENCLOSING ALL 4 SIDES
  // =========================================================================
  // North flank (2 wagons facing E-W)
  addCoveredWagon(g, 74, 26, 'x', 56, 22, P, clothSpecs, P.bannerOchre);
  addCoveredWagon(g, 152, 26, 'x', 56, 22, P, clothSpecs, P.bannerTeal);

  // South flank (2 wagons flanking the central south gate passage)
  addCoveredWagon(g, 52, 166, 'x', 54, 22, P, clothSpecs, P.bannerCrimson);
  addCoveredWagon(g, 172, 166, 'x', 54, 22, P, clothSpecs, P.bannerOchre);

  // West flank (1 long supply wagon facing N-S)
  addCoveredWagon(g, 26, 96, 'z', 68, 22, P, clothSpecs, P.bannerTeal);

  // East flank (1 long supply wagon facing N-S)
  addCoveredWagon(g, 198, 96, 'z', 68, 22, P, clothSpecs, P.bannerCrimson);

  // =========================================================================
  // 3. HITCH-RAIL BARRICADES, CARGO CRATES & FORTIFIED SOUTH GATE POSTS
  // =========================================================================
  // North center barricade between north wagons
  addHitchBarricade(g, 104, 18, 122, 22, P);
  // West & East gap barricades linking wagons to corner towers/standards
  addHitchBarricade(g, 16, 40, 20, 58, P);
  addHitchBarricade(g, 16, 134, 20, 152, P);
  addHitchBarricade(g, 204, 40, 208, 58, P);
  addHitchBarricade(g, 204, 134, 208, 152, P);

  // Fortified South Wagon-Gate Lantern Posts & Overhead Timber Portal Arch (x = 84..140, z = 166..174)
  const southGateFrame = wallFrame(g, 'front', 169);
  for (const gx of [86, 138]) {
    // Stone gate plinth & ArchitecturalRelief stepped gate pier
    clampBox(g, gx - 4, 2, 164, gx + 4, 10, 174, P.stoneMid);
    clampBox(g, gx - 5, 10, 163, gx + 5, 11, 175, P.stoneLight);
    steppedPier(southGateFrame, {
      center: gx,
      base: 2,
      spring: 18,
      half: 3,
      stone: P.stoneMid,
      trim: P.stoneLight,
    });
    // Heavy timber gate post rising to y = 52
    clampBox(g, gx - 2, 12, 167, gx + 2, 52, 171, P.oakDark);
    clampBox(g, gx - 3, 44, 166, gx + 3, 46, 172, P.iron, 'forged_metal');
    // Outward hanging gate lantern
    clampBox(g, gx - 1, 47, 172, gx + 1, 48, 178, P.iron, 'forged_metal');
    clampBox(g, gx - 2, 41, 175, gx + 2, 46, 179, P.lanternGlow, 'emissive_glass');
    clampBox(g, gx - 3, 46, 174, gx + 3, 47, 180, P.bronze, 'forged_metal');
    // Pyramidal timber gate-post cap
    clampBox(g, gx - 4, 53, 165, gx + 4, 54, 173, P.shingleDark);
    clampBox(g, gx - 2, 55, 167, gx + 2, 56, 171, P.shingleMid);
    clampBox(g, gx, 57, 169, gx, 58, 169, P.bronzeBright, 'forged_metal');

    glassSpecs.push({
      face: 'front',
      plane: 179,
      u: gx,
      v: 44,
      d: 0.4,
      size: [r3(4 * VOXEL_SIZE), r3(5 * VOXEL_SIZE)],
      tint: 0xffe294,
    });
  }
  // Overhead timber gate lintel beam spanning the south entrance (y = 44..49, leaving y = 3..43 clear)
  clampBox(g, 84, 45, 167, 140, 48, 171, P.oakTrim);
  clampBox(g, 82, 49, 166, 142, 50, 172, P.shingleDark);
  // Carved merchant guild sign plaque suspended centrally from the gate beam
  clampBox(g, 102, 41, 168, 122, 45, 170, P.oakDeep);
  clampBox(g, 104, 42, 168, 120, 44, 171, P.bronze, 'forged_metal');

  // Timber cargo crate & barrel clusters tucked along the inside & corners of the wagon ring
  addCargoCluster(g, 52, 48, P, 0);
  addCargoCluster(g, 152, 126, P, 1);
  addCargoCluster(g, 54, 126, P, 2);
  addCargoCluster(g, 104, 28, P, 3);

  // =========================================================================
  // 4. NW WATCH-LANTERN TOWER & THREE CORNER LANTERN STANDARDS
  // =========================================================================
  addWatchtower(g, 22, 22, P, glassSpecs, clothSpecs);
  addCornerLanternStandard(g, 202, 22, P, glassSpecs, 'rear');
  addCornerLanternStandard(g, 16, 172, P, glassSpecs, 'left');
  addCornerLanternStandard(g, 208, 172, P, glassSpecs, 'right');

  // =========================================================================
  // 5. CENTRAL STONE-RINGED CAMPFIRE HEARTH PIT & LOG SEATING BENCHES
  // =========================================================================
  // Clean unlit dry-stone campfire hearth ring (ZERO static fire or smoke voxels!)
  for (let dx = -16; dx <= 16; dx += 1) {
    for (let dz = -16; dz <= 16; dz += 1) {
      const dist = Math.hypot(dx, dz);
      if (dist <= 11.2) {
        // Sunken dark ash & cobble hearth pit floor (y = 1, open air from y = 2 upward)
        g.clearBox(CX + dx, 2, CZ + dz, CX + dx, 14, CZ + dz);
        clampBox(g, CX + dx, 1, CZ + dz, CX + dx, 1, CZ + dz, P.ashBed);
      } else if (dist <= 15.8) {
        // Rough-hewn circular hearth curb stones (y = 2..7 with natural stone height variation)
        const h = 6 + (Math.abs(dx * 3 + dz * 5) % 2);
        const col = (dx + dz) % 3 === 0 ? P.stoneLight : P.stoneMid;
        clampBox(g, CX + dx, 2, CZ + dz, CX + dx, h, CZ + dz, col);
      }
    }
  }
  // Forged-iron cooking tripod spanning cleanly over the empty hearth pit with suspended cast-iron cauldron
  const tripodFeet = [
    [CX - 11, CZ - 7],
    [CX + 11, CZ - 7],
    [CX, CZ + 12],
  ];
  for (const [fx, fz] of tripodFeet) {
    for (let s = 0; s <= 22; s += 1) {
      const t = s / 22;
      const x = Math.round(fx + (CX - fx) * t);
      const z = Math.round(fz + (CZ - fz) * t);
      clampBox(g, x, 3 + s, z, x + 1, 3 + s, z + 1, P.iron, 'forged_metal');
    }
  }
  // Iron apex ring, hanging chain & empty cast-iron camp cauldron (y = 10..16, clean air below)
  clampBox(g, CX - 2, 24, CZ - 2, CX + 2, 26, CZ + 2, P.bronze, 'forged_metal');
  clampBox(g, CX, 16, CZ, CX, 24, CZ, P.iron, 'forged_metal');
  clampBox(g, CX - 4, 11, CZ - 4, CX + 4, 15, CZ + 4, P.iron, 'forged_metal');
  clampBox(g, CX - 5, 14, CZ - 5, CX + 5, 15, CZ + 5, P.iron, 'forged_metal');
  g.clearBox(CX - 3, 13, CZ - 3, CX + 3, 15, CZ + 3);

  // Unlit charred crossed split logs resting inside the ash hearth pit (zero static fire or smoke)
  clampBox(g, CX - 8, 2, CZ - 1, CX + 8, 3, CZ + 1, P.charLog, 'timber');
  clampBox(g, CX - 1, 2, CZ - 8, CX + 1, 3, CZ + 8, P.charLog, 'timber');
  clampBox(g, CX - 6, 3, CZ - 6, CX - 4, 4, CZ - 4, P.oakTrim, 'timber');
  clampBox(g, CX + 4, 3, CZ + 4, CX + 6, 4, CZ + 6, P.oakTrim, 'timber');

  // Stacked unlit firewood cordwood rack neatly beside the hearth (x = 84..94, z = 72..82)
  for (let rz = 73; rz <= 81; rz += 2) {
    clampBox(g, 84, 3, rz, 93, 4, rz + 1, rz % 4 === 1 ? P.oakBody : P.oakDark);
  }
  for (let rz = 74; rz <= 80; rz += 2) {
    clampBox(g, 85, 5, rz, 92, 6, rz + 1, P.oakTrim);
  }
  // Stacked linen supply sacks & coiled rope next to west cargo cluster
  clampBox(g, 68, 3, 52, 74, 8, 60, P.sackLinen, 'fabric');
  clampBox(g, 69, 9, 53, 73, 12, 59, P.sackLinen, 'fabric');
  clampBox(g, 76, 3, 54, 81, 6, 59, P.ropeCoil, 'fabric');

  // Four heavy hewn-log seating benches around the central campfire hearth
  // North & South benches
  for (const bz of [CZ - 31, CZ + 31]) {
    clampBox(g, CX - 18, 6, bz - 3, CX + 18, 9, bz + 3, P.oakBody);
    clampBox(g, CX - 17, 9, bz - 2, CX + 17, 9, bz + 2, P.oakLight);
    for (const lx of [CX - 14, CX + 14]) {
      clampBox(g, lx - 2, 3, bz - 3, lx + 2, 5, bz + 3, P.oakDarkFlat);
    }
  }
  // West & East benches
  for (const bx of [CX - 31, CX + 31]) {
    clampBox(g, bx - 3, 6, CZ - 16, bx + 3, 9, CZ + 16, P.oakBody);
    clampBox(g, bx - 2, 9, CZ - 15, bx + 2, 9, CZ + 15, P.oakLight);
    for (const lz of [CZ - 12, CZ + 12]) {
      clampBox(g, bx - 3, 3, lz - 2, bx + 3, 5, lz + 2, P.oakDarkFlat);
    }
  }

  // =========================================================================
  // 6. CLEAN DRY-STONE RECESSED HORSE WATERING TROUGH CAVITY (LIVE SHADER WATER)
  // =========================================================================
  // Outer carved dry-stone masonry trough walls (x = 136..168, z = 54..68, y = 2..13)
  clampBox(g, 136, 2, 54, 168, 12, 68, P.stoneMid);
  // Molded stone lip rim at y = 13
  clampBox(g, 135, 13, 53, 169, 13, 69, P.stoneLight);
  // Carve clean open-air trough basin cavity (x = 139..165, y = 5..14, z = 57..65) — ZERO painted water!
  g.clearBox(139, 5, 57, 165, 16, 65);
  // Dry-stone cobble trough bed at y = 4
  clampBox(g, 139, 4, 57, 165, 4, 65, P.stoneDark);
  // Timber horse-hitching rail & bronze-spouted water-fill post next to the trough
  clampBox(g, 136, 3, 49, 138, 17, 51, P.oakDarkFlat);
  clampBox(g, 166, 3, 49, 168, 17, 51, P.oakDarkFlat);
  clampBox(g, 135, 14, 49, 169, 16, 51, P.oakTrim);
  // Carved timber & bronze water-fill spout stand at east end of trough (x = 169..172)
  clampBox(g, 169, 3, 59, 172, 20, 63, P.oakDark);
  clampBox(g, 166, 16, 60, 170, 17, 62, P.bronze, 'forged_metal');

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

  ctx.inspectGrid?.(g, 'root');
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
    id: HORSE_TROUGH_BASIN.id,
    kind: HORSE_TROUGH_BASIN.kind,
    closedShell: true,
    initialMass: 0,
    floorY: HORSE_TROUGH_BASIN.bedY,
    rimY: HORSE_TROUGH_BASIN.lipY,
    maxFillY: HORSE_TROUGH_BASIN.surfaceY,
    bounds: Object.freeze({
      min: Object.freeze({ x: HORSE_TROUGH_BASIN.min[0], y: HORSE_TROUGH_BASIN.min[1], z: HORSE_TROUGH_BASIN.min[2] }),
      max: Object.freeze({ x: HORSE_TROUGH_BASIN.max[0], y: HORSE_TROUGH_BASIN.max[1], z: HORSE_TROUGH_BASIN.max[2] }),
    }),
  }),
]);

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'laager_south_wagon_gate',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 6.5 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 4.9 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 6.9 }) }),
  }),
]);

export const furnishingMeta = Object.freeze({
  functionalSlotType: 'caravan_laager',
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'laager_station',
      kind: 'station',
      domain: 'camp',
      socket: 'laager_south_wagon_gate',
      at: Object.freeze([0, 0, 4.9]),
    }),
  ]),
});

export const roomKit = {"slots":[{"id":"plan_slot","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[13.75,6.82,11.75],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[1.5,1.5,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"central_laager_courtyard","floorId":0,"floorY":0,"ceiling":3.5,"kind":"camp_courtyard","x":0,"z":0,"hx":5,"hz":4}],"connectors":[],"targets":[{"id":"target_laager_campfire","kind":"camp","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"central_laager_courtyard"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"central_laager_courtyard","floorId":0,"floorY":0,"ceiling":3.5,"kind":"camp_courtyard","x":-2.2625,"z":0,"hx":2.7375,"hz":4},{"roomId":"central_laager_courtyard_alcove","floorId":0,"floorY":0,"ceiling":3.5,"kind":"alcove","x":2.8625,"z":0,"hx":2.1375,"hz":4}],"connectors":[{"id":"door_alt_central_laager_courtyard_alcove","kind":"doorway","from":"central_laager_courtyard","to":"central_laager_courtyard_alcove","points":[[-0.62,0,0],[1.58,0,0]]}],"targets":[{"id":"target_laager_campfire","kind":"camp","at":[-2.2625,0,0]},{"id":"central_laager_courtyard_alcove_target","kind":"room","at":[2.8625,0,0]}],"parts":[{"id":"finish_trim","roomId":"central_laager_courtyard"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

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
