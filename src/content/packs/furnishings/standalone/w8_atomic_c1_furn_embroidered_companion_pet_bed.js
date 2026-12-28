/**
 * @file src/content/packs/furnishings/standalone/w8_atomic_c1_furn_embroidered_companion_pet_bed.js
 * Wave S2W8D-AN01 standalone atomic furnishing:
 * `c1_furn_embroidered_companion_pet_bed` (绒布刺绣伴侣宠物软垫窝).
 *
 * Oval bolstered cedar and burgundy velvet pet cushion bed with gold embroidered trim,
 * tufted cream pillow, side accent pillow, riveted brass corner clasps, front nameplate,
 * and a docked dry glazed ceramic bowl coaster.
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';

export const ITEM_ID = 'c1_furn_embroidered_companion_pet_bed';
export const entryId = ITEM_ID;

const CANONICAL_MATERIALS = Object.freeze(['timber', 'fabric', 'silk', 'brass', 'glaze', 'fur']);

const BASE_VOXEL_SIZE = 0.012;
const DIM_X = 64;
const DIM_Y = 38;
const DIM_Z = 64;

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'pet_rest_socket',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.56 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.16, z: 0.02 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.66 }) }),
  }),
  Object.freeze({
    id: 'pet_surface_socket',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.16, y: 0, z: 0.56 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.1, y: 0.16, z: 0.08 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.24, y: 0, z: 0.66 }) }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'pet_rest',
      kind: 'rest',
      socket: 'pet_rest_socket',
      at: Object.freeze([0, 0.16, 0.02]),
    }),
    Object.freeze({
      id: 'pet_surface',
      kind: 'surface',
      socket: 'pet_surface_socket',
      at: Object.freeze([0.1, 0.16, 0.08]),
      accepts: Object.freeze(['toy', 'blanket', 'rope_coil', 'tassel', 'small_parcel']),
      clearanceM: Object.freeze([0.3, 0.2, 0.3]),
    }),
  ]),
});

export const spec = Object.freeze({
  id: ITEM_ID,
  name: '绒布刺绣伴侣宠物软垫窝',
  nameEn: 'Embroidered Companion Pet Bed',
  category: 'furnishing',
  voxelSizeMeters: BASE_VOXEL_SIZE,
  gridDims: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
  tags: Object.freeze(['furnishing', 'pet_bed', 'atomic', 'velvet', 'embroidered']),
});

function setClamped(g, x, y, z, color, mat) {
  if (x < 0 || x >= g.dimX || y < 0 || y >= g.dimY || z < 0 || z >= g.dimZ) return;
  g.set(x, y, z, color, mat);
}

function boxClamped(g, x0, y0, z0, x1, y1, z1, color, mat) {
  const ax = Math.max(0, Math.min(g.dimX - 1, Math.round(Math.min(x0, x1))));
  const bx = Math.max(0, Math.min(g.dimX - 1, Math.round(Math.max(x0, x1))));
  const ay = Math.max(0, Math.min(g.dimY - 1, Math.round(Math.min(y0, y1))));
  const by = Math.max(0, Math.min(g.dimY - 1, Math.round(Math.max(y0, y1))));
  const az = Math.max(0, Math.min(g.dimZ - 1, Math.round(Math.min(z0, z1))));
  const bz = Math.max(0, Math.min(g.dimZ - 1, Math.round(Math.max(z0, z1))));
  g.box(ax, ay, az, bx, by, bz, color, mat);
}

function buildGrid(lodLevel) {
  const g = new VoxelCraftGrid(DIM_X, DIM_Y, DIM_Z, {
    voxelSizeMeters: BASE_VOXEL_SIZE,
    materialKeys: CANONICAL_MATERIALS,
  });

  const P = {
    cedarDark: 0x4b2f1c,
    cedarMid: 0x6e482e,
    cedarLight: 0x8a5e3c,
    velvetDeep: 0x68222c,
    velvetMid: 0x802d38,
    velvetLight: 0x9c3f4b,
    cushionCream: 0xe6d7bc,
    cushionWarm: 0xd5c2a0,
    cushionTuft: 0xc2ab83,
    pillowTeal: 0x4d7e82,
    pillowTrim: 0x73a8ad,
    goldTrim: 0xd9a848,
    goldBright: 0xefc669,
    brassDark: 0x9c742d,
    bowlGlaze: 0x5696ad,
    bowlLip: 0x78b2c7,
  };

  const cx = 30;
  const cz = 30;
  const rxOuter = 24;
  const rzOuter = 21;
  const rxInner = 18;
  const rzInner = 15;

  // 1. Four turned chamfered cedar paw feet grounded at y = 0
  const feet = [
    [cx - 16, cz - 13],
    [cx + 16, cz - 13],
    [cx - 16, cz + 13],
    [cx + 16, cz + 13],
  ];
  for (const [fx, fz] of feet) {
    boxClamped(g, fx - 3, 0, fz - 3, fx + 3, 2, fz + 3, P.cedarDark, 'timber');
    boxClamped(g, fx - 2, 3, fz - 2, fx + 2, 4, fz + 2, P.cedarMid, 'timber');
    boxClamped(g, fx - 3, 1, fz - 3, fx + 3, 1, fz + 3, P.brassDark, 'brass');
  }

  // 2. Oval molded cedar cradle tray (y = 4..9) with brass trim band
  for (let z = cz - rzOuter; z <= cz + rzOuter; z += 1) {
    for (let x = cx - rxOuter; x <= cx + rxOuter; x += 1) {
      const nd = ((x - cx) / rxOuter) ** 2 + ((z - cz) / rzOuter) ** 2;
      if (nd <= 1.0) {
        boxClamped(g, x, 4, z, x, 5, z, nd > 0.85 ? P.cedarDark : P.cedarMid, 'timber');
        boxClamped(g, x, 6, z, x, 8, z, nd > 0.88 ? P.cedarLight : P.cedarMid, 'timber');
        if (nd > 0.9 && nd <= 1.0) {
          setClamped(g, x, 7, z, (x + z) % 3 === 0 ? P.goldBright : P.goldTrim, 'brass');
        }
      }
    }
  }

  // Front engraved brass nameplate on +Z threshold
  boxClamped(g, cx - 6, 5, cz + rzOuter - 1, cx + 6, 8, cz + rzOuter + 1, P.goldTrim, 'brass');
  boxClamped(g, cx - 4, 6, cz + rzOuter + 1, cx + 4, 7, cz + rzOuter + 1, P.goldBright, 'brass');

  // 3. Plush oval cushion bed with tufted quilting & gold embroidered piping
  for (let z = cz - rzInner; z <= cz + rzInner; z += 1) {
    for (let x = cx - rxInner; x <= cx + rxInner; x += 1) {
      const nd = ((x - cx) / rxInner) ** 2 + ((z - cz) / rzInner) ** 2;
      if (nd <= 1.0) {
        const dome = Math.round(3.5 * Math.sqrt(Math.max(0, 1 - nd * 0.72)));
        const topY = 9 + dome;
        const tuft = ((x - cx) % 6 === 0 && (z - cz) % 6 === 0) ? -1 : 0;
        const isEdge = nd > 0.82;
        for (let y = 9; y <= topY + tuft; y += 1) {
          const isTop = y === topY + tuft;
          const col = isEdge ? P.cushionWarm : tuft < 0 && isTop ? P.cushionTuft : isTop ? P.cushionCream : P.cushionWarm;
          const mat = isTop && !isEdge ? 'fur' : 'fabric';
          setClamped(g, x, y, z, col, mat);
        }
        if (isEdge && nd < 0.94) {
          setClamped(g, x, topY, z, (x + z) % 2 === 0 ? P.goldBright : P.silkTrim ?? P.goldTrim, 'silk');
        }
      }
    }
  }

  // 4. Three-sided plush velvet bolster rim with arched back crest & low +Z entry
  for (let z = cz - rzOuter; z <= cz + rzOuter; z += 1) {
    for (let x = cx - rxOuter; x <= cx + rxOuter; x += 1) {
      const ndOuter = ((x - cx) / rxOuter) ** 2 + ((z - cz) / rzOuter) ** 2;
      const ndInner = ((x - cx) / (rxInner - 1)) ** 2 + ((z - cz) / (rzInner - 1)) ** 2;
      if (ndOuter <= 1.0 && ndInner >= 1.0) {
        const angle = Math.atan2(z - cz, x - cx);
        // Low entry gap in front (+Z around PI/2)
        if (z > cz + 11 && Math.abs(x - cx) < 9) {
          boxClamped(g, x, 9, z, x, 11, z, P.goldTrim, 'silk');
          continue;
        }
        const backWeight = Math.max(0, -Math.sin(angle)); // 1 at back (-Z)
        const wallH = Math.round(16 + backWeight * 11);
        for (let y = 9; y <= wallH; y += 1) {
          const t = (y - 9) / Math.max(1, wallH - 9);
          const col = t > 0.78 ? P.velvetLight : t < 0.2 ? P.velvetDeep : P.velvetMid;
          setClamped(g, x, y, z, col, 'fabric');
        }
        // Embroidered gold stitch band wrapping the bolster exterior
        if (ndOuter > 0.84) {
          setClamped(g, x, 13, z, (x + z) % 2 === 0 ? P.goldBright : P.goldTrim, 'silk');
          if (backWeight > 0.65 && Math.abs(x - cx) <= 10) {
            setClamped(g, x, wallH - 2, z, P.goldBright, 'silk');
          }
        }
        // Top piped highlight
        setClamped(g, x, wallH + 1, z, P.velvetLight, 'fabric');
      }
    }
  }

  // Brass crest finial crowning the rear velvet bolster arch
  boxClamped(g, cx - 2, 28, cz - rzOuter + 1, cx + 2, 32, cz - rzOuter + 4, P.goldTrim, 'brass');
  boxClamped(g, cx - 1, 33, cz - rzOuter + 2, cx + 1, 35, cz - rzOuter + 3, P.goldBright, 'brass');

  // 5. Soft teal embroidered side pillow resting on left interior cushion
  for (let z = cz - 8; z <= cz + 4; z += 1) {
    for (let x = cx - 14; x <= cx - 5; x += 1) {
      const pd = ((x - (cx - 9.5)) / 4.8) ** 2 + ((z - (cz - 2)) / 6.2) ** 2;
      if (pd <= 1.0) {
        const py = 12 + Math.round(4.5 * Math.sqrt(Math.max(0, 1 - pd * 0.85)));
        boxClamped(g, x, 12, z, x, py, z, pd > 0.7 ? P.pillowTrim : P.pillowTeal, 'fabric');
        if (pd > 0.82) setClamped(g, x, py, z, P.goldBright, 'silk');
      }
    }
  }

  // 6. Side-docked cedar feeder coaster + dry hollow glazed ceramic bowl (+X, +Z)
  const bx = 54;
  const bz = 52;
  boxClamped(g, bx - 7, 0, bz - 7, bx + 7, 3, bz + 7, P.cedarMid, 'timber');
  boxClamped(g, bx - 6, 4, bz - 6, bx + 6, 4, bz + 6, P.cedarLight, 'timber');
  for (let z = bz - 5; z <= bz + 5; z += 1) {
    for (let x = bx - 5; x <= bx + 5; x += 1) {
      const d = Math.hypot(x - bx, z - bz);
      if (d <= 5.2 && d >= 3.6) {
        boxClamped(g, x, 5, z, x, 9, z, P.bowlGlaze, 'glaze');
        setClamped(g, x, 10, z, P.bowlLip, 'brass');
      } else if (d < 3.6) {
        setClamped(g, x, 5, z, P.bowlGlaze, 'glaze');
      }
    }
  }

  void lodLevel;
  return g;
}

export function build(idOrOpts = {}, maybeOpts) {
  const opts = (typeof idOrOpts === 'string' ? maybeOpts : idOrOpts) || {};
  const lodLevel = Math.max(0, Number(opts.lodLevel ?? opts.lod ?? 0) || 0);
  const g = buildGrid(lodLevel);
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
