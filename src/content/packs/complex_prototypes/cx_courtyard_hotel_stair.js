/**
 * @file src/content/packs/complex_prototypes/cx_courtyard_hotel_stair.js
 * Pack: pack_cx_complex_prototypes
 * Courtyard Hotel core stairwell module (8m x 4m x 8m, 18-story stackable core):
 * heavy ashlar corner piers and perimeter core walls, clear +Z lobby portal doorway
 * with carved stone lintel and brass studs, lower tiled landing, double-return
 * stone-and-timber stair flights with brass nosing strips, mid-height resting landing,
 * forged iron balustrade with walnut handrails, and a true open vertical stairwell
 * shaft connecting across floors (+Y and -Y). Supports three true-scale LODs (0.1m, 0.2m, 0.4m).
 */

import { grid, paint, strand } from '../../../core/VoxelV3SurfaceCraft.js';
import { buildCraftAssetHandle } from '../../../core/VoxelCraftKernel.js';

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

function makeMeterHelpers(g, vs, dimX, dimY, dimZ) {
  const halfX = dimX / 2;
  const halfZ = dimZ / 2;
  const toX = (xm) => Math.max(0, Math.min(dimX - 1, Math.round(halfX + xm / vs)));
  const toY = (ym) => Math.max(0, Math.min(dimY - 1, Math.round(ym / vs)));
  const toZ = (zm) => Math.max(0, Math.min(dimZ - 1, Math.round(halfZ + zm / vs)));
  const toXMax = (xm) => Math.max(0, Math.min(dimX - 1, Math.round(halfX + xm / vs) - 1));
  const toYMax = (ym) => Math.max(0, Math.min(dimY - 1, Math.round(ym / vs) - 1));
  const toZMax = (zm) => Math.max(0, Math.min(dimZ - 1, Math.round(halfZ + zm / vs) - 1));

  function boxM(x0, y0, z0, x1, y1, z1, col, mat = 1) {
    const ax = toX(x0);
    const bx = Math.max(ax, toXMax(x1));
    const ay = toY(y0);
    const by = Math.max(ay, toYMax(y1));
    const az = toZ(z0);
    const bz = Math.max(az, toZMax(z1));
    g.box(ax, ay, az, bx, by, bz, col, mat);
  }

  function clearM(x0, y0, z0, x1, y1, z1) {
    const ax = toX(x0);
    const bx = Math.max(ax, toXMax(x1));
    const ay = toY(y0);
    const by = Math.max(ay, toYMax(y1));
    const az = toZ(z0);
    const bz = Math.max(az, toZMax(z1));
    g.clearBox(ax, ay, az, bx, by, bz);
  }

  function strandM(ptsM, col, radiusM = 0, mat = 1) {
    const pts = ptsM.map(([xm, ym, zm]) => [
      Math.max(0, Math.min(dimX - 1, Math.round(halfX + xm / vs))),
      Math.max(0, Math.min(dimY - 1, Math.round(ym / vs))),
      Math.max(0, Math.min(dimZ - 1, Math.round(halfZ + zm / vs))),
    ]);
    const rVox = radiusM > 0 ? Math.max(0, radiusM / vs) : 0;
    strand(g, pts, col, rVox, mat);
  }

  return { boxM, clearM, strandM, toX, toY, toZ };
}

function buildCoreWallsAndPortal(m, pal, lod) {
  const { boxM, clearM } = m;

  if (lod === 2) {
    // Low-poly LOD2 structural core shell (single draw, flat-shaded walls for high greedy compression)
    boxM(-4.0, 0.0, -4.0, -3.6, 4.0, 4.0, 0xb8ad9b, 1);
    boxM(3.6, 0.0, -4.0, 4.0, 4.0, 4.0, 0xb8ad9b, 1);
    boxM(-4.0, 0.0, -4.0, 4.0, 4.0, -3.6, 0xb8ad9b, 1);
    boxM(-4.0, 0.0, 3.6, 4.0, 4.0, 4.0, 0xb8ad9b, 1);
    // Corner piers accent
    for (const sx of [-1, 1]) {
      for (const sz of [-1, 1]) {
        const x0 = sx < 0 ? -4.0 : 3.2;
        const x1 = sx < 0 ? -3.2 : 4.0;
        const z0 = sz < 0 ? -4.0 : 3.2;
        const z1 = sz < 0 ? -3.2 : 4.0;
        boxM(x0, 0.0, z0, x1, 4.0, z1, 0x9c9180, 1);
      }
    }
    // Clear +Z landing_link portal (2.2m x 2.6m)
    clearM(-1.2, 0.4, 3.2, 1.2, 2.8, 4.0);
    boxM(-1.2, 0.0, 3.2, 1.2, 0.4, 4.0, 0x5c5852, 1);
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

  // 3. Clear +Z lobby portal doorway (center [0, 1.2, 4], width 2.2m, height 2.6m)
  clearM(-1.1, 0.2, 3.3, 1.1, 2.8, 4.0);
  boxM(-1.3, 0.0, 3.4, 1.3, 0.2, 4.0, pal.graniteDark);
  boxM(-1.5, 0.2, 3.4, -1.1, 2.8, 4.0, pal.limestoneLight);
  boxM(1.1, 0.2, 3.4, 1.5, 2.8, 4.0, pal.limestoneLight);
  boxM(-1.7, 2.8, 3.4, 1.7, 3.2, 4.0, pal.limestoneLight);
  boxM(-0.4, 2.7, 3.5, 0.4, 3.4, 4.0, pal.pierStone);
  for (const bx of [-1.2, -0.6, 0.6, 1.2]) {
    boxM(bx - 0.1, 2.9, 3.9, bx + 0.1, 3.1, 4.0, pal.brassTrim, 'gilded_trim');
  }
}

function buildLandingsAndStairFlights(m, pal, lod) {
  const { boxM, clearM } = m;

  if (lod === 2) {
    // Grounded +Z lower landing (y = 0..0.4, z = 1.6..3.6), keeping -Y shaft open!
    boxM(-3.6, 0.0, 1.6, 3.6, 0.4, 3.6, 0x6b6d70, 1);
    // Mid-height resting landing on -Z side (y = 1.6..2.0, z = -3.6..-1.6)
    boxM(-3.6, 1.6, -3.6, 3.6, 2.0, -1.6, 0x9e6e3e, 1);
    // Upper +Z landing apron (y = 3.6..4.0, z = 1.6..3.6)
    boxM(-3.6, 3.6, 1.6, 3.6, 4.0, 3.6, 0x6b6d70, 1);
    // Simplified 4-step flights (single material)
    for (let i = 0; i < 4; i += 1) {
      const z0 = 1.6 - (i + 1) * 0.8;
      const z1 = 1.6 - i * 0.8;
      const y1 = 0.4 + (i + 1) * 0.4;
      boxM(-3.6, y1 - 0.4, z0, -1.2, y1, z1, 0x9e6e3e, 1);

      const uz0 = -1.6 + i * 0.8;
      const uz1 = -1.6 + (i + 1) * 0.8;
      const uy1 = 2.0 + (i + 1) * 0.4;
      boxM(1.2, uy1 - 0.4, uz0, 3.6, uy1, uz1, 0x9e6e3e, 1);
    }
    // Guarantee open vertical shaft at both -Y and +Y
    clearM(-1.6, 0.0, -1.6, 1.6, 0.4, 1.6);
    clearM(-1.6, 3.6, -1.6, 1.6, 4.0, 1.6);
    return;
  }

  // 1. Grounded lower lobby landing floor ONLY on +Z side (y = 0.0..0.2, z = 1.4..3.6)
  // Leave the vertical stairwell shaft (z = -3.4..1.4) open at -Y for cross-floor stacking!
  boxM(-3.5, 0.0, 1.4, 3.5, 0.2, 3.6, (x, y, z) => {
    const checker = ((Math.floor(x / 3) + Math.floor(z / 3)) & 1) === 0;
    return checker ? pal.floorSlate(x, y, z) : pal.floorTileWarm(x, y, z);
  });
  // Explicitly clear bottom vertical stairwell shaft opening (-Y portal)
  clearM(-3.4, 0.0, -3.4, 3.4, 0.3, 1.4);

  // 2. Mid-height resting landing on -Z side (y = 1.8..2.0, z = -3.5..-1.6)
  boxM(-3.5, 1.5, -1.9, 3.5, 1.8, -1.5, pal.graniteDark);
  boxM(-3.5, 1.8, -3.5, 3.5, 2.0, -1.6, (x, y, z) => {
    const border = Math.abs(x) % 5 === 0 || Math.abs(z) % 5 === 0;
    return border ? pal.floorSlate(x, y, z) : pal.oakTread(x, y, z);
  });

  // 3. Upper floor landing apron on +Z side (y = 3.7..4.0, z = 1.4..3.5)
  boxM(-3.5, 3.7, 1.4, 3.5, 4.0, 3.5, pal.floorSlate);
  // Open vertical stairwell shaft across floors (+Y portal)
  clearM(-3.4, 2.1, -3.4, 3.4, 4.0, 1.4);

  // 4. First flight (West side: x = -3.4..-0.8, ascending from z = +1.4 to -1.6, y = 0.2..2.0)
  const steps = 10;
  for (let i = 0; i < steps; i += 1) {
    const t0 = i / steps;
    const t1 = (i + 1) / steps;
    const zFront = 1.4 - t0 * 3.0;
    const zBack = 1.4 - t1 * 3.0;
    const yTop = 0.2 + t1 * 1.8;
    const yBot = Math.max(0.2, yTop - 0.36);

    boxM(-3.4, yBot, zBack, -0.8, yTop - 0.1, zFront, pal.pierStone);
    boxM(-3.4, yTop - 0.1, zBack, -0.8, yTop, zFront, pal.oakTread);
    boxM(-3.3, yTop - 0.1, zFront - 0.1, -0.9, yTop, zFront, pal.brassTrim, 'gilded_trim');
  }
  m.strandM(
    [
      [-0.8, 0.2, 1.4],
      [-0.8, 1.1, -0.1],
      [-0.8, 2.0, -1.6],
    ],
    pal.walnutDark,
    0.15
  );

  // 5. Second flight (East side: x = +0.8..+3.4, ascending from z = -1.6 to +1.4, y = 2.0..3.8)
  for (let i = 0; i < steps; i += 1) {
    const t0 = i / steps;
    const t1 = (i + 1) / steps;
    const zBack = -1.6 + t0 * 3.0;
    const zFront = -1.6 + t1 * 3.0;
    const yTop = 2.0 + t1 * 1.8;
    const yBot = Math.max(1.8, yTop - 0.36);

    boxM(0.8, yBot, zBack, 3.4, yTop - 0.1, zFront, pal.pierStone);
    boxM(0.8, yTop - 0.1, zBack, 3.4, yTop, zFront, pal.oakTread);
    boxM(0.9, yTop - 0.1, zBack, 3.3, yTop, zBack + 0.1, pal.brassTrim, 'gilded_trim');
  }
  m.strandM(
    [
      [0.8, 2.0, -1.6],
      [0.8, 2.9, -0.1],
      [0.8, 3.8, 1.4],
    ],
    pal.walnutDark,
    0.15
  );
}

function buildWroughtIronBalustrades(m, pal, lod) {
  if (lod === 2) return;
  const { boxM, strandM } = m;

  // 1. Flight 1 inner handrail & wrought-iron pickets
  strandM(
    [
      [-0.8, 1.15, 1.4],
      [-0.8, 2.05, -0.1],
      [-0.8, 2.95, -1.6],
    ],
    pal.walnutHandrail,
    0.08
  );
  strandM(
    [
      [-0.8, 0.55, 1.4],
      [-0.8, 1.45, -0.1],
      [-0.8, 2.35, -1.6],
    ],
    pal.ironRail,
    0.05,
    'hammered_iron'
  );
  boxM(-0.9, 0.2, 1.3, -0.7, 1.2, 1.5, pal.ironRail, 'hammered_iron');
  boxM(-0.9, 1.2, 1.3, -0.7, 1.35, 1.5, pal.brassTrim, 'gilded_trim');

  const balusterCount = lod === 0 ? 7 : 4;
  for (let i = 1; i <= balusterCount; i += 1) {
    const t = i / (balusterCount + 1);
    const zb = 1.4 - t * 3.0;
    const yb = 0.2 + t * 1.8;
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

  // 2. Mid-landing stairwell guard railing
  boxM(-0.8, 2.9, -1.7, 0.8, 3.0, -1.5, pal.walnutHandrail);
  boxM(-0.8, 2.2, -1.7, 0.8, 2.3, -1.5, pal.ironRail, 'hammered_iron');
  for (const xb of lod === 0 ? [-0.8, -0.4, 0.0, 0.4, 0.8] : [-0.8, 0.0, 0.8]) {
    strandM(
      [
        [xb, 2.0, -1.6],
        [xb, 2.9, -1.6],
      ],
      pal.ironRail,
      0,
      'hammered_iron'
    );
  }
  boxM(-0.9, 3.0, -1.7, -0.7, 3.15, -1.5, pal.brassTrim, 'gilded_trim');
  boxM(0.7, 3.0, -1.7, 0.9, 3.15, -1.5, pal.brassTrim, 'gilded_trim');

  // 3. Flight 2 inner handrail & wrought-iron pickets
  strandM(
    [
      [0.8, 2.95, -1.6],
      [0.8, 3.45, -0.1],
      [0.8, 3.95, 1.4],
    ],
    pal.walnutHandrail,
    0.08
  );
  for (let i = 1; i <= balusterCount; i += 1) {
    const t = i / (balusterCount + 1);
    const zb = -1.6 + t * 3.0;
    const yb = 2.0 + t * 1.8;
    const topY = Math.min(3.95, yb + 0.9);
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
  const lod = Math.max(0, Math.min(2, Math.round(options?.lod ?? options?.lodLevel ?? 0)));
  const vs = lod === 0 ? 0.1 : lod === 1 ? 0.2 : 0.4;
  const dimX = Math.round(8.0 / vs);
  const dimY = Math.round(4.0 / vs);
  const dimZ = Math.round(8.0 / vs);

  const g = grid(dimX, dimY, dimZ, Math.min(0.25, vs));
  // Preserve true 0.4m voxel size for LOD2 (20x10x20 -> exact 8m x 4m x 8m)
  g.voxelSizeMeters = vs;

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

  options?.inspectGrid?.(g, 'root');

  const handle = buildCraftAssetHandle(ENTRY_ID, g, { lodLevel: 0 });
  handle.groundOffsetY = 0;
  handle.complexMeta = COMPLEX_META;
  handle.kineticParts = [];
  if (handle.object3D) {
    handle.object3D.name = ENTRY_ID;
  }
  return handle;
}

export default Object.freeze({
  id: ENTRY_ID,
  name: '庭院旅馆核心楼梯跨',
  pack: 'pack_cx_complex_prototypes',
  category: 'complex_prototype',
  groundOffsetY: 0,
  complexMeta: COMPLEX_META,
  build,
});
