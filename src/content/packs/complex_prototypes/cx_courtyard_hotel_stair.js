/**
 * @file src/content/packs/complex_prototypes/cx_courtyard_hotel_stair.js
 * Pack: pack_cx_complex_prototypes
 * Courtyard Hotel core stairwell module (8m x 4m x 8m, 18-story stackable core):
 * heavy ashlar corner piers and perimeter core walls, clear +Z lobby portal doorway
 * with carved stone lintel and brass studs, lower tiled landing, double-return
 * stone-and-timber stair flights with brass nosing strips, mid-height resting landing,
 * forged iron balustrade with walnut handrails, and a true open vertical stairwell
 * shaft connecting across floors (+Y and -Y). Supports three true-scale LODs (0.10m, 0.20m, 0.25m).
 */

import { grid, paint, strand } from '../../../core/VoxelV3SurfaceCraft.js';
import { buildCraftAssetHandle } from '../../../core/VoxelCraftKernel.js';
import { wallFrame, steppedPier } from '../../../core/ArchitecturalRelief.js';

const ENTRY_ID = 'cx_courtyard_hotel_stair';

const COMPLEX_META = Object.freeze({
  planId: 'courtyard_hotel',
  revision: 1,
  moduleId: 'stair',
  interfaceId: 'stair',
  sizeM: Object.freeze([8, 4, 8]),
  portals: Object.freeze([
    Object.freeze({
      face: '+Z',
      centerM: Object.freeze([0, 1.2, 4]),
      widthM: 2.2,
      heightM: 2.6,
      role: 'landing_link',
    }),
    Object.freeze({
      face: '+Y',
      centerM: Object.freeze([0, 4, 0]),
      widthM: 3.2,
      heightM: 0.4,
      role: 'vertical_stair',
    }),
    Object.freeze({
      face: '-Y',
      centerM: Object.freeze([0, 0, 0]),
      widthM: 3.2,
      heightM: 0.4,
      role: 'vertical_stair',
    }),
  ]),
  walkSurfaces: Object.freeze(['lower_landing', 'mid_landing', 'stair_flights']),
});

const LOD_VOXEL_SIZE_M = Object.freeze([0.1, 0.2, 0.25]);
const ROUND_EPS = 1e-9;

function makeMeterHelpers(g, vs, dimX, dimY, dimZ) {
  const toX = (xm) => Math.max(0, Math.min(dimX, Math.round((xm + 4.0) / vs + ROUND_EPS)));
  const toY = (ym) => Math.max(0, Math.min(dimY, Math.round(ym / vs + ROUND_EPS)));
  const toZ = (zm) => Math.max(0, Math.min(dimZ, Math.round((zm + 4.0) / vs + ROUND_EPS)));

  function boxM(x0, y0, z0, x1, y1, z1, col, mat = 1) {
    const ax = toX(Math.min(x0, x1));
    const bx = toX(Math.max(x0, x1)) - 1;
    const ay = toY(Math.min(y0, y1));
    const by = toY(Math.max(y0, y1)) - 1;
    const az = toZ(Math.min(z0, z1));
    const bz = toZ(Math.max(z0, z1)) - 1;
    if (bx < ax || by < ay || bz < az) return;
    g.box(ax, ay, az, bx, by, bz, col, mat);
  }

  function clearM(x0, y0, z0, x1, y1, z1) {
    const ax = toX(Math.min(x0, x1));
    const bx = toX(Math.max(x0, x1)) - 1;
    const ay = toY(Math.min(y0, y1));
    const by = toY(Math.max(y0, y1)) - 1;
    const az = toZ(Math.min(z0, z1));
    const bz = toZ(Math.max(z0, z1)) - 1;
    if (bx < ax || by < ay || bz < az) return;
    g.clearBox(ax, ay, az, bx, by, bz);
  }

  function strandM(ptsM, col, radiusM = 0, mat = 1) {
    const pts = ptsM.map(([xm, ym, zm]) => [
      Math.max(0, Math.min(dimX - 1, Math.round((xm + 4.0) / vs + ROUND_EPS))),
      Math.max(0, Math.min(dimY - 1, Math.round(ym / vs + ROUND_EPS))),
      Math.max(0, Math.min(dimZ - 1, Math.round((zm + 4.0) / vs + ROUND_EPS))),
    ]);
    const rVox = radiusM > 0 ? Math.max(0, radiusM / vs) : 0;
    strand(g, pts, col, rVox, mat);
  }

  return { boxM, clearM, strandM, toX, toY, toZ };
}

function buildCoreWallsAndPortal(m, pal, lod) {
  const { boxM, clearM } = m;

  if (lod === 2) {
    // Low-poly LOD2 structural core shell aligned to exact 0.25m voxels (32x16x32)
    boxM(-4.0, 0.0, -4.0, -3.5, 4.0, 4.0, 0xb8ad9b, 1);
    boxM(3.5, 0.0, -4.0, 4.0, 4.0, 4.0, 0xb8ad9b, 1);
    boxM(-4.0, 0.0, -4.0, 4.0, 4.0, -3.5, 0xb8ad9b, 1);
    boxM(-4.0, 0.0, 3.5, 4.0, 4.0, 4.0, 0xb8ad9b, 1);
    // Corner piers accent
    for (const sx of [-1, 1]) {
      for (const sz of [-1, 1]) {
        const x0 = sx < 0 ? -4.0 : 3.0;
        const x1 = sx < 0 ? -3.0 : 4.0;
        const z0 = sz < 0 ? -4.0 : 3.0;
        const z1 = sz < 0 ? -3.0 : 4.0;
        boxM(x0, 0.0, z0, x1, 4.0, z1, 0x9c9180, 1);
      }
    }
    // Clear symmetric +Z landing_link portal (2.5m x 2.5m above 0.25m threshold)
    clearM(-1.25, 0.25, 3.25, 1.25, 2.75, 4.0);
    boxM(-1.25, 0.0, 3.25, 1.25, 0.25, 4.0, 0x5c5852, 1);
    return;
  }

  // 1. Perimeter core walls spanning the full 8.0m x 4.0m x 8.0m footprint (y = 0..4.0)
  boxM(-4.0, 0.0, -4.0, -3.5, 4.0, 4.0, pal.ashlarWall);
  boxM(3.5, 0.0, -4.0, 4.0, 4.0, 4.0, pal.ashlarWall);
  boxM(-4.0, 0.0, -4.0, 4.0, 4.0, -3.5, pal.ashlarWall);
  boxM(-4.0, 0.0, 3.5, 4.0, 4.0, 4.0, pal.ashlarWall);

  // Dark granite base plinth band around all four walls (y = 0.0..0.6)
  boxM(-4.0, 0.0, -4.0, -3.4, 0.6, 4.0, pal.graniteDark);
  boxM(3.4, 0.0, -4.0, 4.0, 0.6, 4.0, pal.graniteDark);
  boxM(-4.0, 0.0, -4.0, 4.0, 0.6, -3.4, pal.graniteDark);
  boxM(-4.0, 0.0, 3.4, 4.0, 0.6, 4.0, pal.graniteDark);

  // Upper carved limestone cornice belt around the top edge (y = 3.6..4.0)
  boxM(-4.0, 3.6, -4.0, -3.4, 4.0, 4.0, pal.limestoneLight);
  boxM(3.4, 3.6, -4.0, 4.0, 4.0, 4.0, pal.limestoneLight);
  boxM(-4.0, 3.6, -4.0, 4.0, 4.0, -3.4, pal.limestoneLight);
  boxM(-4.0, 3.6, 3.4, 4.0, 4.0, 4.0, pal.limestoneLight);

  // 2. Four massive structural corner piers (1.0m x 4.0m x 1.0m) anchoring the core
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const x0 = sx < 0 ? -4.0 : 3.0;
      const x1 = sx < 0 ? -3.0 : 4.0;
      const z0 = sz < 0 ? -4.0 : 3.0;
      const z1 = sz < 0 ? -3.0 : 4.0;
      boxM(x0, 0.0, z0, x1, 0.8, z1, pal.graniteDark);
      boxM(x0, 0.8, z0, x1, 3.6, z1, pal.pierStone);
      boxM(x0, 3.6, z0, x1, 4.0, z1, pal.limestoneLight);
    }
  }

  // Interior recessed wall pilasters along -X, +X, and -Z for architectural depth
  for (const zc of [-1.4, 1.4]) {
    boxM(-3.6, 0.6, zc - 0.3, -3.3, 3.6, zc + 0.3, pal.pierStone);
    boxM(3.3, 0.6, zc - 0.3, 3.6, 3.6, zc + 0.3, pal.pierStone);
  }
  for (const xc of [-1.6, 1.6]) {
    boxM(xc - 0.3, 0.6, -3.6, xc + 0.3, 3.6, -3.3, pal.pierStone);
  }

  // 3. Clear symmetric +Z lobby portal doorway (center [0, 1.2, 4], width 2.2m/2.4m, height 2.6m)
  const doorHalfW = lod === 0 ? 1.1 : 1.2;
  const trimW = 0.4;
  boxM(-doorHalfW - 0.2, 0.0, 3.4, doorHalfW + 0.2, 0.2, 4.0, pal.graniteDark);
  boxM(-doorHalfW - trimW, 0.2, 3.4, -doorHalfW, 2.8, 4.0, pal.limestoneLight);
  boxM(doorHalfW, 0.2, 3.4, doorHalfW + trimW, 2.8, 4.0, pal.limestoneLight);
  boxM(-doorHalfW - 0.6, 2.8, 3.4, doorHalfW + 0.6, 3.2, 4.0, pal.limestoneLight);
  boxM(-0.4, 2.8, 3.5, 0.4, 3.4, 4.0, pal.pierStone);
  for (const bx of [-1.2, -0.6, 0.6, 1.2]) {
    boxM(bx - 0.1, 2.9, lod === 0 ? 3.9 : 3.8, bx + 0.1, 3.1, 4.0, pal.brassTrim, 'gilded_trim');
  }
  clearM(-doorHalfW, 0.2, 3.2, doorHalfW, 2.8, 4.0);
}

function buildLandingsAndStairFlights(m, pal, lod) {
  const { boxM, clearM } = m;

  if (lod === 2) {
    // Grounded +Z lower landing (y = 0..0.25, z = 1.5..3.5), keeping -Y shaft open
    boxM(-3.5, 0.0, 1.5, 3.5, 0.25, 3.5, 0x6b6d70, 1);
    // Mid-height resting landing on -Z side (y = 2.0..2.25, z = -3.5..-1.5)
    boxM(-3.5, 1.75, -1.75, 3.5, 2.0, -1.5, 0x5c5852, 1);
    boxM(-3.5, 2.0, -3.5, 3.5, 2.25, -1.5, 0x9e6e3e, 1);
    // Upper +Z landing apron (y = 3.75..4.0, z = 1.5..3.5)
    boxM(-3.5, 3.75, 1.5, 3.5, 4.0, 3.5, 0x6b6d70, 1);
    // First flight: 8 exact 0.25m steps rising 0.25 -> 2.25m (each tread >= 0.25m)
    const f1Edges = [1.5, 1.25, 0.75, 0.5, 0.0, -0.25, -0.75, -1.0, -1.5];
    for (let i = 0; i < 8; i += 1) {
      const y1 = 0.25 + (i + 1) * 0.25;
      boxM(-3.5, y1 - 0.25, f1Edges[i + 1], -1.0, y1, f1Edges[i], 0x9e6e3e, 1);
    }
    // Second flight: 7 exact 0.25m steps rising 2.25 -> 4.00m (steps onto next floor 4.25m)
    const f2Edges = [-1.5, -1.25, -0.75, -0.25, 0.0, 0.5, 1.0, 1.5];
    for (let i = 0; i < 7; i += 1) {
      const y1 = 2.25 + (i + 1) * 0.25;
      boxM(1.0, y1 - 0.25, f2Edges[i], 3.5, y1, f2Edges[i + 1], 0x9e6e3e, 1);
    }
    // Guarantee open vertical shaft at -Y and +Y without clipping Flight 2 top tread
    clearM(-1.5, 0.0, -1.5, 1.5, 0.25, 1.5);
    clearM(-1.5, 3.75, -1.5, 1.5, 4.0, 1.0);
    clearM(-1.5, 3.75, 1.0, 1.0, 4.0, 1.5);
    return;
  }

  // 1. Grounded lower lobby landing floor ONLY on +Z side (y = 0.0..0.2, z = 1.4..3.6)
  // Leave the vertical stairwell shaft (z = -3.4..1.4) open at -Y for cross-floor stacking
  boxM(-3.5, 0.0, 1.4, 3.5, 0.2, 3.6, (x, y, z) => {
    const checker = ((Math.floor(x / 3) + Math.floor(z / 3)) & 1) === 0;
    return checker ? pal.floorSlate(x, y, z) : pal.floorTileWarm(x, y, z);
  });
  // Explicitly clear bottom vertical stairwell shaft opening (-Y portal)
  clearM(-3.4, 0.0, -3.4, 3.4, 0.2, 1.4);

  // 2. Mid-height resting landing on -Z side (y = 2.0..2.2, z = -3.5..-1.6)
  boxM(-3.5, 1.6, -1.9, 3.5, 2.0, -1.6, pal.graniteDark);
  boxM(-3.5, 2.0, -3.5, 3.5, 2.2, -1.6, (x, y, z) => {
    const border = Math.abs(x) % 5 === 0 || Math.abs(z) % 5 === 0;
    return border ? pal.floorSlate(x, y, z) : pal.oakTread(x, y, z);
  });

  // 3. Upper floor landing apron on +Z side (y = 3.7..4.0, z = 1.4..3.5)
  boxM(-3.5, 3.7, 1.4, 3.5, 4.0, 3.5, pal.floorSlate);
  // Open vertical stairwell shaft across floors (+Y portal) above mid landing
  clearM(-3.4, 2.2, -3.4, 3.4, 4.0, 1.4);

  const treadThick = lod === 0 ? 0.1 : 0.2;

  // 4. First flight (West side: x = -3.4..-0.8, ascending from z = +1.4 to -1.6, y = 0.2..2.2)
  // 10 exact 0.20m risers, 0.30m treads (flush with 2.20m mid landing)
  const flight1Steps = 10;
  for (let i = 0; i < flight1Steps; i += 1) {
    const zFront = 1.4 - i * 0.3;
    const zBack = 1.4 - (i + 1) * 0.3;
    const yTop = 0.2 + (i + 1) * 0.2;
    const yBot = Math.max(0.2, yTop - 0.4);

    boxM(-3.4, yBot, zBack, -0.8, yTop - treadThick, zFront, pal.pierStone);
    boxM(-3.4, yTop - treadThick, zBack, -0.8, yTop, zFront, pal.oakTread);
    if (lod === 0) {
      boxM(-3.3, yTop - 0.1, zFront - 0.1, -0.9, yTop, zFront, pal.brassTrim, 'gilded_trim');
    }
  }
  m.strandM(
    [
      [-0.8, 0.2, 1.4],
      [-0.8, 1.2, -0.1],
      [-0.8, 2.2, -1.6],
    ],
    pal.walnutDark,
    0.12
  );

  // 5. Second flight (East side: x = +0.8..+3.4, ascending from z = -1.6 to +1.4, y = 2.2..4.0)
  // 9 exact 0.20m risers ending flush at 4.00m so stepping onto next floor 4.20m is exact +0.20m
  const flight2Steps = 9;
  for (let i = 0; i < flight2Steps; i += 1) {
    const zBack = -1.6 + i * 0.3;
    const zFront = i === flight2Steps - 1 ? 1.4 : -1.6 + (i + 1) * 0.3;
    const yTop = 2.2 + (i + 1) * 0.2;
    const yBot = Math.max(2.0, yTop - 0.4);

    boxM(0.8, yBot, zBack, 3.4, yTop - treadThick, zFront, pal.pierStone);
    boxM(0.8, yTop - treadThick, zBack, 3.4, yTop, zFront, pal.oakTread);
    if (lod === 0) {
      boxM(0.9, yTop - 0.1, zBack, 3.3, yTop, zBack + 0.1, pal.brassTrim, 'gilded_trim');
    }
  }
  m.strandM(
    [
      [0.8, 2.2, -1.6],
      [0.8, 3.1, -0.25],
      [0.8, 3.9, 1.1],
    ],
    pal.walnutDark,
    0.12
  );
}

function buildWroughtIronBalustrades(m, pal, lod) {
  if (lod === 2) return;
  const { boxM, strandM } = m;

  // 1. Flight 1 inner handrail & wrought-iron pickets
  strandM(
    [
      [-0.8, 1.15, 1.4],
      [-0.8, 2.15, -0.1],
      [-0.8, 3.15, -1.6],
    ],
    pal.walnutHandrail,
    0.08
  );
  strandM(
    [
      [-0.8, 0.55, 1.4],
      [-0.8, 1.55, -0.1],
      [-0.8, 2.55, -1.6],
    ],
    pal.ironRail,
    0.05,
    'hammered_iron'
  );
  boxM(-0.9, 0.2, 1.3, -0.7, 1.2, 1.5, pal.ironRail, 'hammered_iron');
  boxM(-0.9, 1.2, 1.3, -0.7, 1.4, 1.5, pal.brassTrim, 'gilded_trim');

  const balusterCount = lod === 0 ? 7 : 4;
  for (let i = 1; i <= balusterCount; i += 1) {
    const t = i / (balusterCount + 1);
    const zb = 1.4 - t * 3.0;
    const yb = 0.2 + t * 2.0;
    strandM(
      [
        [-0.8, yb, zb],
        [-0.8, yb + 0.9, zb],
      ],
      pal.ironRail,
      0,
      'hammered_iron'
    );
  }

  // 2. Mid-landing stairwell guard railing (above 2.20m mid landing)
  boxM(-0.8, 3.1, -1.7, 0.8, 3.2, -1.5, pal.walnutHandrail);
  boxM(-0.8, 2.4, -1.7, 0.8, 2.5, -1.5, pal.ironRail, 'hammered_iron');
  for (const xb of lod === 0 ? [-0.8, -0.4, 0.0, 0.4, 0.8] : [-0.8, 0.0, 0.8]) {
    strandM(
      [
        [xb, 2.2, -1.6],
        [xb, 3.1, -1.6],
      ],
      pal.ironRail,
      0,
      'hammered_iron'
    );
  }
  boxM(-0.9, 3.2, -1.7, -0.7, 3.35, -1.5, pal.brassTrim, 'gilded_trim');
  boxM(0.7, 3.2, -1.7, 0.9, 3.35, -1.5, pal.brassTrim, 'gilded_trim');

  // 3. Flight 2 inner handrail & wrought-iron pickets
  strandM(
    [
      [0.8, 3.15, -1.6],
      [0.8, 3.6, -0.25],
      [0.8, 3.9, 1.0],
    ],
    pal.walnutHandrail,
    0.08
  );
  for (let i = 1; i <= balusterCount; i += 1) {
    const t = i / (balusterCount + 1);
    const zb = -1.6 + t * 2.6;
    const yb = 2.2 + t * 1.6;
    const topY = Math.min(3.9, yb + 0.9);
    strandM(
      [
        [0.8, yb, zb],
        [0.8, topY, zb],
      ],
      pal.ironRail,
      0,
      'hammered_iron'
    );
  }

  // 4. Forged iron wall tie brackets anchored onto the west/east piers (LOD0 only)
  if (lod === 0) {
    for (const yb of [1.2, 2.8]) {
      boxM(-3.5, yb, -0.2, -3.3, yb + 0.2, 0.2, pal.ironRail, 'hammered_iron');
      boxM(3.3, yb, -0.2, 3.5, yb + 0.2, 0.2, pal.ironRail, 'hammered_iron');
    }
  }
}

function build(options = {}) {
  const rawLod = Number(options?.lodLevel ?? options?.lod ?? 0);
  const lod = Math.max(0, Math.min(2, Math.floor(Number.isFinite(rawLod) ? rawLod : 0)));
  const vs = LOD_VOXEL_SIZE_M[lod];
  const dimX = Math.round(8.0 / vs);
  const dimY = Math.round(4.0 / vs);
  const dimZ = Math.round(8.0 / vs);

  const g = grid(dimX, dimY, dimZ, vs);

  const pal = {
    ashlarWall: paint('ashlar', 0xb8ad9b),
    pierStone: paint('ashlar', 0x9c9180),
    limestoneLight: paint('plaster', 0xd1c7b4),
    graniteDark: paint('ashlar', 0x5c5852),

    floorSlate: paint('tile', 0x6b6d70),
    floorTileWarm: paint('tile', 0xa69378),

    oakTread: paint('timber', 0x9e6e3e),
    walnutDark: paint('timber', 0x4d2e1b),
    walnutHandrail: paint('timber', 0x693d22),

    ironRail: paint('metal', 0x2b2e33),
    brassTrim: paint('metal', 0xd6ab48),
  };

  const m = makeMeterHelpers(g, vs, dimX, dimY, dimZ);

  buildCoreWallsAndPortal(m, pal, lod);
  buildLandingsAndStairFlights(m, pal, lod);
  buildWroughtIronBalustrades(m, pal, lod);

  if (lod === 0) {
    const rawRear = wallFrame(g, 'rear', 4);
    const stampRear = (u0, v0, d0, u1, v1, d1, color) => rawRear(u0, v0, d0, u1, v1, d1, color, 1);
    steppedPier(stampRear, { center: 24, base: 6, spring: 35, half: 2, stone: pal.pierStone, trim: pal.limestoneLight });
    steppedPier(stampRear, { center: 55, base: 6, spring: 35, half: 2, stone: pal.pierStone, trim: pal.limestoneLight });

    const rawFront = wallFrame(g, 'front', 75);
    const stampFront = (u0, v0, d0, u1, v1, d1, color) => rawFront(u0, v0, d0, u1, v1, d1, color, 1);
    steppedPier(stampFront, { center: 18, base: 6, spring: 35, half: 2, stone: pal.pierStone, trim: pal.limestoneLight });
    steppedPier(stampFront, { center: 61, base: 6, spring: 35, half: 2, stone: pal.pierStone, trim: pal.limestoneLight });
  }

  options?.inspectGrid?.(g, 'root');

  const handle = buildCraftAssetHandle(ENTRY_ID, g, { lodLevel: 0 });
  handle.groundOffsetY = 0;
  handle.complexMeta = COMPLEX_META;
  handle.kineticParts = [];
  handle.interactionSockets = interactionSockets;
  handle.atomicSpec = atomicSpec;
  handle.roomKit = roomKit;
  if (handle.object3D) {
    handle.object3D.name = ENTRY_ID;
  }
  return handle;
}

const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'stair_landing_door',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.2, z: 4.5 }), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.2, z: 4.0 }), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.2, z: 3.1 }), yaw: Math.PI }),
  }),
  Object.freeze({
    id: 'stair_mid_landing_rest',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 2.2, z: -2.0 }), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 2.2, z: -2.5 }), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 2.2, z: -2.0 }), yaw: 0 }),
  }),
]);

const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({ id: 'stair_landing_door', kind: 'door', socket: 'stair_landing_door', at: Object.freeze([0, 0.2, 4.0]) }),
    Object.freeze({ id: 'stair_mid_landing_rest', kind: 'clue', socket: 'stair_mid_landing_rest', at: Object.freeze([0, 2.2, -2.5]) }),
  ]),
});

const roomKit = Object.freeze({
  slots: Object.freeze([
    Object.freeze({ id: 'plan', kind: 'plan', at: Object.freeze([0, 0, 0]), yaw: 0, sizeM: Object.freeze([8, 4, 8]), options: Object.freeze(['primary_plan']) }),
    Object.freeze({ id: 'finish_trim', kind: 'wall', at: Object.freeze([0, 0, 0]), yaw: 0, sizeM: Object.freeze([2, 2, 0.25]), options: Object.freeze(['trim_standard', 'trim_weathered']) }),
  ]),
  variants: Object.freeze([
    Object.freeze({
      id: 'primary_plan',
      kind: 'plan',
      use: 'landmark',
      rooms: Object.freeze([
        Object.freeze({ roomId: 'main_zone', floorId: 0, kind: 'stair', x: 0, z: 0, hx: 3.5, hz: 3.5, floorY: 0, ceiling: 3.6 }),
      ]),
      connectors: Object.freeze([]),
      targets: Object.freeze([
        Object.freeze({ id: 'primary_focus', kind: 'room', at: Object.freeze([0, 0, 0]) }),
      ]),
      parts: Object.freeze([
        Object.freeze({ id: 'finish_trim', roomId: 'main_zone' }),
      ]),
    }),
    Object.freeze({ id: 'trim_standard', kind: 'wall', material: 'ashlar_stone' }),
    Object.freeze({ id: 'trim_weathered', kind: 'wall', material: 'weathered_stone' }),
  ]),
});

export default Object.freeze({
  id: ENTRY_ID,
  name: '庭院旅馆核心楼梯跨',
  pack: 'pack_cx_complex_prototypes',
  category: 'complex_prototype',
  groundOffsetY: 0,
  complexMeta: COMPLEX_META,
  interactionSockets,
  atomicSpec,
  roomKit,
  build,
});
