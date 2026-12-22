/**
 * @file src/content/packs/furnishings/standalone/w8_atomic_c1_furn_morningstar_canopy_four_poster_bed.js
 * Wave S2W8D-AN01 standalone atomic furnishing:
 * `c1_furn_morningstar_canopy_four_poster_bed` (晨星雕花橡木四柱帷幔床).
 *
 * Carved oak four-poster bed with starburst morningstar headboard medallion, upper open
 * canopy rail, draped corner curtains with gold tiebacks, under-bed trundle drawer,
 * tufted quilt, and bolster pillows.
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';

export const ITEM_ID = 'c1_furn_morningstar_canopy_four_poster_bed';
export const entryId = ITEM_ID;

const CANONICAL_MATERIALS = Object.freeze(['timber', 'fabric', 'silk', 'brass', 'iron']);

const BASE_VOXEL_SIZE = 0.024;
const DIM_X = 64;
const DIM_Y = 100;
const DIM_Z = 92;

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'bed_rest_socket',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.92, y: 0, z: 0.0 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.34, z: 0.0 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 1.08, y: 0, z: 0.0 }) }),
  }),
  Object.freeze({
    id: 'bed_edge_seat_socket',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.92, y: 0, z: 0.2 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.58, y: 0.32, z: 0.2 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 1.06, y: 0, z: 0.2 }) }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'bed_rest',
      kind: 'rest',
      socket: 'bed_rest_socket',
      at: Object.freeze([0, 0.34, 0.0]),
    }),
    Object.freeze({
      id: 'bed_seat',
      kind: 'seat',
      socket: 'bed_edge_seat_socket',
      at: Object.freeze([0.58, 0.32, 0.2]),
    }),
  ]),
});

export const spec = Object.freeze({
  id: ITEM_ID,
  name: '晨星雕花橡木四柱帷幔床',
  nameEn: 'Morningstar Canopy Four-Poster Bed',
  category: 'furnishing',
  voxelSizeMeters: BASE_VOXEL_SIZE,
  gridDims: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
  tags: Object.freeze(['furnishing', 'bed', 'canopy', 'atomic', 'oak']),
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

function buildGrid() {
  const g = new VoxelCraftGrid(DIM_X, DIM_Y, DIM_Z, {
    voxelSizeMeters: BASE_VOXEL_SIZE,
    materialKeys: CANONICAL_MATERIALS,
  });

  const P = {
    oakDark: 0x4c3320,
    oakCarved: 0x6b482e,
    oakPanel: 0x855a3a,
    oakLight: 0x9c6d48,
    linenCream: 0xe8dfc8,
    linenShade: 0xd1c5aa,
    brocadeBurgundy: 0x7d3238,
    curtainDusk: 0x61262d,
    curtainFold: 0x8f3a42,
    goldTrim: 0xd6a84b,
    goldBright: 0xefc96e,
    wroughtIron: 0x3b4048,
  };

  // 1. Four grounded carved corner plinths, turned columns & morningstar spire finials
  const posts = [
    [4, 4],
    [59, 4],
    [4, 87],
    [59, 87],
  ];
  for (const [px, pz] of posts) {
    // Plinth foot grounded at y = 0
    boxClamped(g, px - 3, 0, pz - 3, px + 3, 7, pz + 3, P.oakDark, 'timber');
    boxClamped(g, px - 2, 8, pz - 2, px + 2, 10, pz + 2, P.oakCarved, 'timber');
    // Tall column with turned rings
    boxClamped(g, px - 2, 11, pz - 2, px + 2, 84, pz + 2, P.oakDark, 'timber');
    for (const ry of [24, 44, 66, 80]) {
      boxClamped(g, px - 3, ry, pz - 3, px + 3, ry + 1, pz + 3, P.oakPanel, 'timber');
    }
    // Gilded brass spire finial
    boxClamped(g, px - 2, 85, pz - 2, px + 2, 89, pz + 2, P.goldTrim, 'brass');
    boxClamped(g, px - 1, 90, pz - 1, px + 1, 94, pz + 1, P.goldBright, 'brass');
    boxClamped(g, px, 95, pz, px, 97, pz, P.goldBright, 'brass');
  }

  // 2. Bedstead rails, under-bed trundle drawer (+X) & riveted iron footboard brackets
  boxClamped(g, 5, 11, 5, 58, 20, 86, P.oakCarved, 'timber');
  boxClamped(g, 7, 13, 8, 56, 19, 83, P.oakDark, 'timber');
  // Under-bed trundle drawer face & brass pull on +X side
  boxClamped(g, 58, 12, 30, 60, 19, 60, P.oakPanel, 'timber');
  boxClamped(g, 60, 15, 42, 61, 17, 48, P.goldBright, 'brass');
  // Wrought-iron brackets at footboard corners
  boxClamped(g, 8, 15, 86, 13, 18, 88, P.wroughtIron, 'iron');
  boxClamped(g, 50, 15, 86, 55, 18, 88, P.wroughtIron, 'iron');

  // 3. Carved oak starburst morningstar headboard (-Z)
  boxClamped(g, 6, 20, 3, 57, 50, 7, P.oakCarved, 'timber');
  // Arched stepped crest
  for (let x = 10; x <= 53; x += 1) {
    const dx = (x - 31.5) / 22;
    const archH = 50 + Math.round(12 * Math.max(0, 1 - dx * dx));
    boxClamped(g, x, 50, 3, x, archH, 6, P.oakDark, 'timber');
    boxClamped(g, x, archH, 3, x, archH + 1, 7, P.oakLight, 'timber');
  }
  // Morningstar starburst sun medallion & radial rays
  const hx = 31.5;
  const hy = 38;
  for (let dy = -12; dy <= 12; dy += 1) {
    for (let dx = -12; dx <= 12; dx += 1) {
      const dist = Math.hypot(dx, dy);
      const ang = Math.atan2(dy, dx);
      const isRay = Math.abs(Math.sin(ang * 4)) < 0.22 && dist >= 4.5 && dist <= 12.2;
      if (dist <= 4.6) {
        boxClamped(g, hx + dx, hy + dy, 7, hx + dx, hy + dy, 9, dist <= 2.4 ? P.goldBright : P.goldTrim, 'brass');
      } else if (isRay) {
        boxClamped(g, hx + dx, hy + dy, 7, hx + dx, hy + dy, 8, P.goldTrim, 'brass');
      }
    }
  }

  // Panelled footboard (+Z)
  boxClamped(g, 6, 20, 84, 57, 33, 88, P.oakCarved, 'timber');
  boxClamped(g, 11, 23, 88, 28, 30, 89, P.oakPanel, 'timber');
  boxClamped(g, 35, 23, 88, 52, 30, 89, P.oakPanel, 'timber');

  // 4. Thick quilted linen mattress, twin bolster pillows & tufted burgundy brocade quilt
  boxClamped(g, 7, 20, 8, 56, 27, 83, P.linenCream, 'fabric');
  boxClamped(g, 7, 20, 8, 56, 21, 83, P.linenShade, 'fabric');
  // Twin pillows + central cylindrical bolster
  boxClamped(g, 10, 28, 10, 29, 33, 21, P.linenCream, 'fabric');
  boxClamped(g, 34, 28, 10, 53, 33, 21, P.linenCream, 'fabric');
  boxClamped(g, 12, 28, 22, 51, 31, 26, P.goldTrim, 'silk');
  // Folded burgundy quilt with subtle tufting grid
  for (let z = 27; z <= 82; z += 1) {
    for (let x = 8; x <= 55; x += 1) {
      const tuft = (x % 8 === 0 && z % 8 === 0);
      const col = z < 31 ? P.goldTrim : tuft ? P.curtainDusk : P.brocadeBurgundy;
      const mat = z < 31 ? 'silk' : 'fabric';
      boxClamped(g, x, 28, z, x, tuft ? 29 : 30, z, col, mat);
    }
  }
  // Turned-down quilt fold & gold fringe along sides
  boxClamped(g, 7, 26, 27, 8, 29, 82, P.goldTrim, 'silk');
  boxClamped(g, 55, 26, 27, 56, 29, 82, P.goldTrim, 'silk');

  // 5. Upper open canopy rail (y = 80..85) with scalloped pelmet & gathered corner curtains
  boxClamped(g, 4, 80, 4, 59, 84, 7, P.oakDark, 'timber');
  boxClamped(g, 4, 80, 84, 59, 84, 87, P.oakDark, 'timber');
  boxClamped(g, 4, 80, 4, 7, 84, 87, P.oakDark, 'timber');
  boxClamped(g, 56, 80, 4, 59, 84, 87, P.oakDark, 'timber');
  // Gold crown trim around canopy frame
  boxClamped(g, 3, 85, 3, 60, 85, 6, P.goldTrim, 'brass');
  boxClamped(g, 3, 85, 85, 60, 85, 88, P.goldTrim, 'brass');
  boxClamped(g, 3, 85, 3, 6, 85, 88, P.goldTrim, 'brass');
  boxClamped(g, 57, 85, 3, 60, 85, 88, P.goldTrim, 'brass');

  // Scalloped curtain valance along upper canopy perimeter
  for (let x = 7; x <= 56; x += 1) {
    const drop = 5 + ((Math.floor(x / 5) % 2 === 0) ? 2 : 0);
    boxClamped(g, x, 80 - drop, 5, x, 79, 7, P.curtainDusk, 'fabric');
    boxClamped(g, x, 80 - drop, 84, x, 79, 86, P.curtainDusk, 'fabric');
    boxClamped(g, x, 80 - drop, 86, x, 80 - drop, 86, P.goldBright, 'silk');
  }

  // Four draped corner curtains gathered inward at tieback height (y = 42)
  const drapeCorners = [
    [6, 7, 1, 1],
    [57, 7, -1, 1],
    [6, 84, 1, -1],
    [57, 84, -1, -1],
  ];
  for (const [cx, cz, dx, dz] of drapeCorners) {
    for (let y = 26; y <= 79; y += 1) {
      const pinch = Math.max(0, 1 - Math.abs(y - 42) / 24);
      const thick = Math.max(2, Math.round(5 - pinch * 2.5));
      const x0 = dx > 0 ? cx : cx - thick;
      const x1 = dx > 0 ? cx + thick : cx;
      const z0 = dz > 0 ? cz : cz - thick;
      const z1 = dz > 0 ? cz + thick : cz;
      const col = (y % 4 === 0) ? P.curtainFold : P.curtainDusk;
      boxClamped(g, x0, y, z0, x1, y, z1, col, 'fabric');
      if (y === 42 || y === 43) {
        boxClamped(g, x0 - 1, y, z0 - 1, x1 + 1, y, z1 + 1, P.goldBright, 'silk');
      }
    }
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
