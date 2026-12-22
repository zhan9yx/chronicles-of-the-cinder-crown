/**
 * @file src/content/packs/buildings_rural/homeland_spawns_villages/standalone/w8_atomic_c6_homeland_elf_moss_waystone.js
 * Wave S2W8D-AN08 standalone atomic prop:
 * `c6_homeland_elf_moss_waystone` (精灵苔藓界碑).
 *
 * Slender carved elven moss-draped standing waystone with inlaid silver-green rune
 * spiral (`emissive_rune`), climbing ivy vines, and a stepped root-embraced plinth.
 */

import { VoxelCraftGrid } from '../../../../../core/VoxelCraftKernel.js';

export const ENTRY_ID = 'c6_homeland_elf_moss_waystone';
export const ITEM_ID = ENTRY_ID;
export const entryId = ENTRY_ID;

const CANONICAL_MATERIALS = Object.freeze(['stone', 'ashlar', 'timber', 'foliage', 'emissive_rune']);

const BASE_VOXEL_SIZE = 0.02;
const DIM_X = 64;
const DIM_Y = 98;
const DIM_Z = 64;

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'waystone_text_socket',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.72 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.96, z: 0.16 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.86 }) }),
  }),
  Object.freeze({
    id: 'waystone_clue_socket',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.42, y: 0, z: 0.62 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.64, z: 0.2 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.54, y: 0, z: 0.74 }) }),
  }),
]);

export const ATOMIC_SPEC = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'waystone_rune_text',
      kind: 'text',
      socket: 'waystone_text_socket',
      at: Object.freeze([0, 0.96, 0.16]),
    }),
    Object.freeze({
      id: 'waystone_clue',
      kind: 'clue',
      socket: 'waystone_clue_socket',
      at: Object.freeze([0, 0.64, 0.2]),
    }),
  ]),
});
export const atomicSpec = ATOMIC_SPEC;

export const spec = Object.freeze({
  id: ENTRY_ID,
  name: '精灵苔藓界碑',
  nameEn: 'Elven Moss Waystone',
  category: 'prop',
  voxelSizeMeters: BASE_VOXEL_SIZE,
  gridDims: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
  tags: Object.freeze(['homeland', 'elf', 'waystone', 'moss', 'text', 'clue', 'atomic']),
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
    stoneDark: 0x565e5a,
    stoneMid: 0x76807b,
    ashlarPale: 0xa4b0a9,
    ashlarBright: 0xc2cdc6,
    rootDark: 0x453b31,
    rootSilver: 0x6b6054,
    mossDeep: 0x355c3c,
    mossBright: 0x548757,
    ivyLight: 0x6fa66a,
    runeSilver: 0xb8f2dc,
    runeBright: 0x80e0be,
  };

  const cx = 32;
  const cz = 32;

  // 1. Stepped mossy circular stone plinth grounded at y = 0 (y = 0..11)
  for (let z = 8; z <= 56; z += 1) {
    for (let x = 8; x <= 56; x += 1) {
      const d = Math.hypot(x - cx, z - cz);
      if (d <= 22) {
        boxClamped(g, x, 0, z, x, 4, z, d > 19 ? P.stoneDark : P.stoneMid, 'stone');
      }
      if (d <= 16) {
        boxClamped(g, x, 5, z, x, 10, z, d > 13 ? P.stoneMid : P.ashlarPale, 'ashlar');
      }
      if (d <= 22 && d > 17 && (x * 7 + z * 11) % 9 === 0) {
        g.set(x, 5, z, P.mossDeep, 'foliage');
      }
    }
  }

  // Four curving ancient silverwood roots embracing the plinth
  for (let i = 0; i < 4; i += 1) {
    const a = (i * Math.PI) / 2 + Math.PI / 4;
    for (let t = 0; t <= 14; t += 1) {
      const f = t / 14;
      const rad = 18 - f * 10;
      const rx = cx + Math.cos(a) * rad;
      const rz = cz + Math.sin(a) * rad;
      const ry = Math.round(2 + f * 15);
      boxClamped(g, rx - 1, ry, rz - 1, rx + 1, ry + 2, rz + 1, f > 0.5 ? P.rootSilver : P.rootDark, 'timber');
    }
  }

  // 2. Slender tapered elven standing waystone with pointed leaf-arch silhouette (y = 11..92)
  for (let y = 11; y <= 92; y += 1) {
    const t = (y - 11) / 81;
    // Slight gentle swell at lower-mid, tapering gracefully to pointed spire tip
    const hw = Math.max(1, Math.round((t < 0.7 ? 10.5 - t * 2.2 : (1 - t) * 30) + 1.2 * Math.sin(t * Math.PI)));
    const hd = Math.max(1, Math.round(t < 0.75 ? 6.5 - t * 1.4 : (1 - t) * 20));
    const isTrim = t < 0.08 || (y % 18 === 0 && t < 0.72);
    for (let z = cz - hd; z <= cz + hd; z += 1) {
      for (let x = cx - hw; x <= cx + hw; x += 1) {
        const edgeX = Math.abs(x - cx) === hw;
        const edgeZ = Math.abs(z - cz) === hd;
        if (edgeX && edgeZ && hw > 3) continue; // chamfered corners
        const col = isTrim ? P.ashlarBright : (edgeX || edgeZ ? P.ashlarPale : P.stoneMid);
        g.set(x, y, z, col, 'ashlar');
      }
    }
  }

  // 3. Inlaid silver-green rune spiral climbing front & back faces (`emissive_rune`)
  for (let i = 0; i <= 48; i += 1) {
    const t = i / 48;
    const ry = Math.round(24 + t * 50);
    const rx = Math.round(cx + Math.sin(t * Math.PI * 3.5) * (4.2 * (1 - t * 0.35)));
    const hd = Math.max(1, Math.round((ry - 11) / 81 < 0.75 ? 6.5 - ((ry - 11) / 81) * 1.4 : (1 - (ry - 11) / 81) * 20));
    const col = i % 3 === 0 ? P.runeSilver : P.runeBright;
    boxClamped(g, rx, ry, cz + hd, rx + 1, ry + 1, cz + hd, col, 'emissive_rune');
    boxClamped(g, rx, ry, cz - hd, rx + 1, ry + 1, cz - hd, col, 'emissive_rune');
  }

  // 4. Climbing ivy vines & shoulder moss drape
  for (let y = 12; y <= 72; y += 1) {
    const a = y * 0.22;
    const vx = Math.round(cx + Math.cos(a) * 9.5);
    const vz = Math.round(cz + Math.sin(a) * 6.5);
    boxClamped(g, vx - 1, y, vz - 1, vx + 1, y, vz + 1, y % 4 === 0 ? P.ivyLight : P.mossBright, 'foliage');
    if (y % 7 === 0) {
      boxClamped(g, vx - 2, y, vz - 1, vx + 2, y + 1, vz + 1, P.mossDeep, 'foliage');
    }
  }
  // Crown moss cap clinging to upper left shoulder
  boxClamped(g, cx - 8, 60, cz - 4, cx - 3, 66, cz + 4, P.mossDeep, 'foliage');
  boxClamped(g, cx - 6, 67, cz - 2, cx - 2, 70, cz + 3, P.mossBright, 'foliage');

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
    id: ENTRY_ID,
    entryId: ENTRY_ID,
    stats,
    atomicSpec: ATOMIC_SPEC,
    interactionSockets,
    materialKeys: g.materialKeys,
  };
}

export function buildVisual(idOrOpts = {}, maybeOpts) {
  return build(idOrOpts, maybeOpts);
}

export default Object.freeze({
  ENTRY_ID,
  ITEM_ID,
  entryId,
  spec,
  ATOMIC_SPEC,
  atomicSpec,
  interactionSockets,
  build,
  buildVisual,
});
