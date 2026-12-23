/**
 * @file src/content/packs/cultures/marches_ironthorn/standalone/w8_atomic_c3_it_furn_wolfpelt_bunk_alcove_bed.js
 * Wave S2W8D-AN02 standalone atomic furnishing:
 * `c3_it_furn_wolfpelt_bunk_alcove_bed` (狼皮厚毡双层防风暖榻).
 *
 * Heavy dark-pine windproof double-tier bunk alcove with forged-iron brackets, thick
 * draped grey wolf pelts, wool quilts, under-bunk storage chest, slanted overhang roof,
 * and timber-and-iron climb ladder.
 */

import { VoxelCraftGrid } from '../../../../../core/VoxelCraftKernel.js';

export const ITEM_ID = 'c3_it_furn_wolfpelt_bunk_alcove_bed';
export const entryId = ITEM_ID;

const CANONICAL_MATERIALS = Object.freeze(['timber', 'iron', 'fabric', 'fur']);

const BASE_VOXEL_SIZE = 0.02;
const DIM_X = 88;
const DIM_Y = 116;
const DIM_Z = 104;

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'bunk_rest_socket',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.24 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.56, z: 0.1 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.38 }) }),
  }),
  Object.freeze({
    id: 'underbunk_storage_socket',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -0.24, y: 0, z: 1.24 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -0.24, y: 0.22, z: 0.9 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -0.24, y: 0, z: 1.38 }) }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'bunk_rest',
      kind: 'rest',
      socket: 'bunk_rest_socket',
      at: Object.freeze([0, 0.56, 0.1]),
    }),
    Object.freeze({
      id: 'underbunk_storage',
      kind: 'storage',
      socket: 'underbunk_storage_socket',
      at: Object.freeze([-0.24, 0.22, 0.9]),
      accepts: Object.freeze(['cloak', 'blanket']),
      slots: 4,
    }),
  ]),
});

export const spec = Object.freeze({
  id: ITEM_ID,
  name: '狼皮厚毡双层防风暖榻',
  nameEn: 'Wolfpelt Bunk Alcove Bed',
  category: 'furnishing',
  voxelSizeMeters: BASE_VOXEL_SIZE,
  gridDims: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
  tags: Object.freeze(['furnishing', 'ironthorn', 'bunk_bed', 'storage', 'wolfpelt', 'atomic']),
});

function boxClamped(g, x0, y0, z0, x1, y1, z1, color, mat) {
  const ax = Math.max(0, Math.min(g.dimX - 1, Math.round(Math.min(x0, x1))));
  const bx = Math.max(0, Math.min(g.dimX - 1, Math.round(Math.max(x0, x1))));
  const ay = Math.max(0, Math.min(g.dimY - 1, Math.round(Math.min(y0, y1))));
  const by = Math.max(0, Math.min(g.dimY - 1, Math.round(Math.max(y0, y1))));
  const az = Math.max(0, Math.min(g.dimZ - 1, Math.round(Math.min(z0, z1))));
  const bz = Math.max(0, Math.min(g.dimZ - 1, Math.round(Math.max(z0, z1))));
  g.box(ax, ay, az, bx, by, bz, color, mat);
}

/** Roof underside height at voxel z (rear wall high -> front overhang low). */
function roofYAtZ(z) {
  return 101 + Math.round((1 - Math.max(0, Math.min(96, z)) / 96) * 8);
}

function buildGrid() {
  const g = new VoxelCraftGrid(DIM_X, DIM_Y, DIM_Z, {
    voxelSizeMeters: BASE_VOXEL_SIZE,
    materialKeys: CANONICAL_MATERIALS,
  });

  const P = {
    pineDark: 0x3b2a1e,
    pineMid: 0x563d2b,
    pineWarm: 0x6f5038,
    pineTrim: 0x2c1e15,
    ironDark: 0x2f343c,
    ironMid: 0x454c56,
    brassRing: 0xc29842,
    peltGrey: 0x767a80,
    peltDark: 0x4d5157,
    peltLight: 0x9fa3a8,
    woolRust: 0x7d3a2d,
    woolCharcoal: 0x3e4044,
    woolOat: 0xc4b69c,
    leatherDark: 0x543120,
  };

  // 1. Heavy timber corner posts grounded at y = 0 with iron base shoes
  //    Rear posts rise flush to roofYAtZ(5)=109; front posts rise flush to roofYAtZ(90)=102.
  const posts = [
    [4, 5, roofYAtZ(5)],
    [83, 5, roofYAtZ(5)],
    [4, 90, roofYAtZ(90)],
    [83, 90, roofYAtZ(90)],
  ];
  for (const [px, pz, topY] of posts) {
    boxClamped(g, px - 3, 0, pz - 3, px + 3, 6, pz + 3, P.ironDark, 'iron');
    boxClamped(g, px - 2, 7, pz - 2, px + 2, topY + 1, pz + 2, P.pineDark, 'timber');
    // Iron strap collars at bunk tiers and eave junction
    for (const ry of [22, 62, topY - 4]) {
      boxClamped(g, px - 3, ry, pz - 3, px + 3, ry + 2, pz + 3, P.ironMid, 'iron');
    }
  }

  // 2. Enclosed three-sided windproof timber alcove walls (-Z, -X, +X)
  //    Back wall grounded flush on y = 0 via solid stone-iron base sill and rises all the way to roofYAtZ(4).
  const rearRoofY = roofYAtZ(5);
  boxClamped(g, 3, 0, 3, 84, 5, 7, P.ironDark, 'iron');
  boxClamped(g, 3, 6, 4, 84, rearRoofY, 7, P.pineMid, 'timber');

  // Side walls follow the exact roof slope so zero gap exists anywhere along -X or +X.
  boxClamped(g, 2, 0, 4, 6, 5, 90, P.ironDark, 'iron');
  boxClamped(g, 81, 0, 4, 85, 5, 90, P.ironDark, 'iron');
  for (let z = 4; z <= 90; z += 1) {
    const ry = roofYAtZ(z);
    boxClamped(g, 2, 6, z, 6, ry, z, P.pineMid, 'timber');
    boxClamped(g, 81, 6, z, 85, ry, z, P.pineMid, 'timber');
    // Subtle recessed plank trim on exterior side walls
    if (z % 12 === 0) {
      boxClamped(g, 1, 8, z, 2, ry - 1, z + 1, P.pineDark, 'timber');
      boxClamped(g, 85, 8, z, 86, ry - 1, z + 1, P.pineDark, 'timber');
    }
  }
  // Horizontal exterior side rails framing the bunk tiers
  for (const ry of [22, 62]) {
    boxClamped(g, 1, ry, 5, 2, ry + 3, 89, P.pineDark, 'timber');
    boxClamped(g, 85, ry, 5, 86, ry + 3, 89, P.pineDark, 'timber');
  }

  // Interior horizontal plank grooves along back wall
  for (let y = 14; y <= 94; y += 10) {
    boxClamped(g, 7, y, 7, 80, y, 8, P.pineDark, 'timber');
  }

  // Articulated exterior rear wall (-Z, z = 1..4): timber framing stiles, cross-rails, recessed panels & iron rivets
  // Center vertical mullion & intermediate stiles
  for (const sx of [28, 43, 58]) {
    boxClamped(g, sx - 1, 6, 2, sx + 1, rearRoofY, 4, P.pineDark, 'timber');
  }
  // Horizontal framing rails matching bunk tiers & eaves
  for (const ry of [6, 22, 62, 92, rearRoofY - 3]) {
    boxClamped(g, 2, ry, 2, 85, ry + 3, 4, P.pineDark, 'timber');
    // Forged-iron rivet studs along each rail
    for (let rx = 10; rx <= 78; rx += 14) {
      boxClamped(g, rx, ry + 1, 1, rx + 1, ry + 2, 2, P.ironMid, 'iron');
    }
  }
  // Raised chamfered timber panel inlays inside the 4x3 rear bays
  const bayXs = [
    [9, 25],
    [31, 40],
    [46, 55],
    [61, 78],
  ];
  const bayYs = [
    [11, 19],
    [27, 59],
    [67, 89],
  ];
  for (const [bx0, bx1] of bayXs) {
    for (const [by0, by1] of bayYs) {
      boxClamped(g, bx0, by0, 3, bx1, by1, 4, P.pineWarm, 'timber');
      boxClamped(g, bx0 + 2, by0 + 2, 2, bx1 - 2, by1 - 2, 3, P.pineTrim, 'timber');
    }
  }
  // Central decorative ironthorn diamond shield medallion on upper rear wall
  for (let dx = -5; dx <= 5; dx += 1) {
    const h = 5 - Math.abs(dx);
    boxClamped(g, 44 + dx, 78 - h, 1, 44 + dx, 78 + h, 2, P.ironDark, 'iron');
  }
  boxClamped(g, 43, 77, 1, 45, 79, 1, P.brassRing, 'iron');

  // Solid sloped windproof alcove roof canopy seated flush onto walls & posts (z = 2..96)
  for (let z = 2; z <= 96; z += 1) {
    const ry = roofYAtZ(z);
    const col = z % 7 === 0 ? P.pineDark : P.pineWarm;
    boxClamped(g, 1, ry, z, 86, ry + 3, z, col, 'timber');
    // Continuous underside beam seal directly over left & right walls (x=2..6, x=81..85)
    boxClamped(g, 2, ry - 1, z, 6, ry, z, P.pineDark, 'timber');
    boxClamped(g, 81, ry - 1, z, 85, ry, z, P.pineDark, 'timber');
  }
  // Rear eave fascia beam closing the rear seam at z = 2..5
  boxClamped(g, 1, rearRoofY - 1, 2, 86, rearRoofY + 3, 4, P.pineDark, 'timber');
  // Front iron eave drip-edge fascia seated flush to front posts
  const frontRoofY = roofYAtZ(96);
  boxClamped(g, 1, frontRoofY - 1, 93, 86, frontRoofY + 3, 97, P.ironDark, 'iron');

  // 3. Under-bunk grounded storage chest & brass pull rings (y = 0..16)
  boxClamped(g, 7, 0, 9, 57, 16, 88, P.pineDark, 'timber');
  boxClamped(g, 9, 2, 88, 30, 14, 90, P.pineWarm, 'timber');
  boxClamped(g, 33, 2, 88, 54, 14, 90, P.pineWarm, 'timber');
  boxClamped(g, 18, 7, 90, 22, 10, 91, P.brassRing, 'iron');
  boxClamped(g, 41, 7, 90, 45, 10, 91, P.brassRing, 'iron');

  // 4. Lower bunk frame, wool quilt, bolster & draped grey wolf pelt (y = 17..35)
  boxClamped(g, 6, 17, 8, 81, 22, 89, P.pineDark, 'timber');
  boxClamped(g, 7, 23, 9, 80, 28, 86, P.woolOat, 'fabric'); // mattress
  boxClamped(g, 10, 29, 12, 27, 34, 38, P.leatherDark, 'fabric'); // bolster
  boxClamped(g, 24, 29, 9, 80, 32, 86, P.woolRust, 'fabric'); // wool quilt
  // Draped thick wolf pelt spilling over front bunk rail
  for (let x = 20; x <= 60; x += 1) {
    const wave = Math.round(2.4 * Math.sin(x * 0.38));
    boxClamped(g, x, 29, 58, x, 34, 90, (x % 3 === 0) ? P.peltLight : (x % 2 === 0) ? P.peltGrey : P.peltDark, 'fur');
    boxClamped(g, x, 16 + wave, 89, x, 33, 91, (x % 4 === 0) ? P.peltDark : P.peltGrey, 'fur');
  }

  // 5. Upper bunk frame, wool quilt, bolster & wolf pelt throw (y = 58..76)
  boxClamped(g, 6, 58, 8, 81, 63, 89, P.pineDark, 'timber');
  boxClamped(g, 6, 64, 87, 58, 72, 90, P.pineWarm, 'timber'); // safety guard rail
  boxClamped(g, 7, 64, 9, 80, 69, 86, P.woolOat, 'fabric');
  boxClamped(g, 10, 70, 12, 27, 75, 38, P.leatherDark, 'fabric');
  boxClamped(g, 24, 70, 9, 80, 73, 86, P.woolCharcoal, 'fabric');
  for (let x = 26; x <= 56; x += 1) {
    const wave = Math.round(2.1 * Math.cos(x * 0.42));
    boxClamped(g, x, 70, 60, x, 75, 90, (x % 3 === 0) ? P.peltLight : P.peltGrey, 'fur');
    boxClamped(g, x, 56 + wave, 90, x, 74, 92, (x % 3 === 0) ? P.peltDark : P.peltGrey, 'fur');
  }

  // 6. Heavy timber-and-iron climb ladder on front-right (+Z, x = 62..78)
  boxClamped(g, 62, 0, 92, 65, 72, 95, P.pineDark, 'timber');
  boxClamped(g, 75, 0, 92, 78, 72, 95, P.pineDark, 'timber');
  for (let ry = 12; ry <= 64; ry += 12) {
    boxClamped(g, 63, ry, 91, 77, ry + 2, 95, P.ironMid, 'iron');
  }

  return g;
}

export function build(idOrOpts = {}, maybeOpts) {
  const opts = (typeof idOrOpts === 'string' ? maybeOpts : idOrOpts) || {};
  const lodLevel = Math.max(0, Number(opts.lodLevel ?? opts.lod ?? 0) || 0);
  const g = buildGrid();
  opts.inspectGrid?.(g, 'root');
  const meshed = g.meshWithBakedAO({ lodStep: lodLevel >= 1 ? 2 : 1 });
  const stats = {
    ...meshed.stats,
    vertexCount: meshed.stats?.vertexCount ?? 0,
    solidVoxels: meshed.stats?.solidVoxels ?? g.countSolid(),
    voxelSizeMeters: meshed.stats?.voxelSizeMeters ?? (BASE_VOXEL_SIZE * (lodLevel >= 1 ? 2 : 1)),
    drawCalls: meshed.stats?.drawCalls ?? Math.max(1, meshed.buffers?.length ?? 1),
    distinctColorCount: meshed.stats?.distinctColorCount ?? 0,
  };
  return {
    ...meshed,
    id: ITEM_ID,
    entryId: ITEM_ID,
    stats,
    atomicSpec,
    interactionSockets,
    materialKeys: g.materialKeys,
  };
}

export function buildVisual(idOrOpts = {}, maybeOpts) {
  return build(idOrOpts, maybeOpts);
}

export default Object.freeze({
  ITEM_ID,
  entryId,
  spec,
  atomicSpec,
  interactionSockets,
  build,
  buildVisual,
});
