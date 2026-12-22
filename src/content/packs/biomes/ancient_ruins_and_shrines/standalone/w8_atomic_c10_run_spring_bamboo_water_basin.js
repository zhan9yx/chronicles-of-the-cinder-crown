/**
 * @file src/content/packs/biomes/ancient_ruins_and_shrines/standalone/w8_atomic_c10_run_spring_bamboo_water_basin.js
 * Wave S2W8D-AN03 standalone atomic relic (A-DRY-WATER-SHELL):
 * `c10_run_spring_bamboo_water_basin` (山泉竹水钵).
 *
 * Carved mossy granite tsukubai stone water basin with arched bamboo water spout
 * (kakehi) and wooden ladle (hishaku) resting across the rim. 100% DRY hollow stone
 * basin with zero static blue water voxels.
 */

import { VoxelCraftGrid } from '../../../../../core/VoxelCraftKernel.js';

export const ITEM_ID = 'c10_run_spring_bamboo_water_basin';
export const entryId = ITEM_ID;

const CANONICAL_MATERIALS = Object.freeze(['stone', 'foliage', 'timber', 'brass']);

const BASE_VOXEL_SIZE = 0.016;
const DIM_X = 68;
const DIM_Y = 72;
const DIM_Z = 68;

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'main_basin',
    closedShell: true,
    initialMass: 0,
    capacityLiters: 45,
    rimHeightM: 0.62,
    innerBounds: Object.freeze({
      min: Object.freeze([-0.25, 0.25, -0.25]),
      max: Object.freeze([0.25, 0.58, 0.25]),
    }),
  }),
]);

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'basin_water_socket',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.72 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.62, z: 0 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.86 }) }),
  }),
  Object.freeze({
    id: 'basin_clue_socket',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.66, y: 0, z: 0.3 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.62, z: 0 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.78, y: 0, z: 0.38 }) }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'basin_water',
      kind: 'water',
      socket: 'basin_water_socket',
      at: Object.freeze([0, 0.62, 0]),
    }),
    Object.freeze({
      id: 'basin_clue',
      kind: 'clue',
      socket: 'basin_clue_socket',
      at: Object.freeze([0, 0.62, 0]),
    }),
  ]),
});

export const spec = Object.freeze({
  id: ITEM_ID,
  name: '山泉竹水钵',
  nameEn: 'Spring Bamboo Water Basin',
  category: 'relic',
  voxelSizeMeters: BASE_VOXEL_SIZE,
  gridDims: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
  tags: Object.freeze(['relic', 'ruins', 'shrine', 'water', 'dry_shell', 'clue', 'atomic']),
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
    graniteDark: 0x454a4e,
    graniteMid: 0x62696e,
    graniteLight: 0x82898e,
    graniteRim: 0x99a0a4,
    mossDeep: 0x3b6136,
    mossBright: 0x5c8c4c,
    bambooDark: 0x4c6134,
    bambooMid: 0x6b8248,
    bambooNode: 0x96a66c,
    ladleWood: 0xb08a58,
    ladleDark: 0x7a5c36,
    cordBrass: 0xc9a044,
  };

  const cx = 34;
  const cz = 36;

  // 1. Low mossy river-stone plinth grounded at y = 0 (y = 0..7)
  for (let z = 6; z <= 62; z += 1) {
    for (let x = 6; x <= 62; x += 1) {
      const d = Math.hypot(x - cx, z - cz);
      if (d <= 27) {
        const edge = d > 23;
        boxClamped(g, x, 0, z, x, edge ? 3 : 6, z, edge ? P.graniteDark : ((x + z) % 5 === 0 ? P.graniteLight : P.graniteMid), 'stone');
        if (edge && (x * 11 + z * 7) % 9 === 0) {
          g.set(x, 4, z, P.mossDeep, 'foliage');
        }
      }
    }
  }

  // 2. Carved mossy granite tsukubai stone basin (y = 7..39, 100% DRY hollow interior)
  for (let y = 7; y <= 39; y += 1) {
    const t = (y - 7) / 32;
    const outerR = 16 + 4.5 * Math.sin(t * Math.PI * 0.85);
    const innerR = y <= 15 ? -1 : 14; // solid stone floor y = 7..15, hollow y = 16..39
    for (let z = cz - 23; z <= cz + 23; z += 1) {
      for (let x = cx - 23; x <= cx + 23; x += 1) {
        const d = Math.hypot(x - cx, z - cz);
        if (d <= outerR && d >= innerR) {
          const isRim = y >= 37;
          const isWallOuter = d > outerR - 1.8;
          const isMoss = isWallOuter && y <= 26 && (Math.sin(x * 0.5 + y * 0.3) + Math.cos(z * 0.4) > 0.7);
          const col = isMoss
            ? ((x + y) % 2 === 0 ? P.mossBright : P.mossDeep)
            : (isRim ? P.graniteRim : isWallOuter ? P.graniteMid : P.graniteDark);
          g.set(x, y, z, col, isMoss ? 'foliage' : 'stone');
        }
      }
    }
  }
  // Explicitly assert dry hollow air interior (y = 16..42, radius <= 13)
  for (let y = 16; y <= 42; y += 1) {
    for (let z = cz - 14; z <= cz + 14; z += 1) {
      for (let x = cx - 14; x <= cx + 14; x += 1) {
        if (Math.hypot(x - cx, z - cz) <= 13.0) {
          g.clearBox(x, y, z, x, y, z);
        }
      }
    }
  }

  // 3. Tall vertical bamboo standpipe behind the basin (-Z, x = 34, z = 12)
  const spX = cx;
  const spZ = 12;
  for (let y = 6; y <= 62; y += 1) {
    const isNode = y % 11 === 0;
    const r = isNode ? 3 : 2.5;
    boxClamped(g, spX - r, y, spZ - r, spX + r, y, spZ + r, isNode ? P.bambooNode : (y % 2 === 0 ? P.bambooMid : P.bambooDark), 'timber');
  }
  // Brass binding lashings securing the spout joint
  boxClamped(g, spX - 3, 47, spZ - 3, spX + 3, 50, spZ + 3, P.cordBrass, 'brass');

  // 4. Arched diagonal bamboo water spout (kakehi) extending over the basin rim
  for (let i = 0; i <= 22; i += 1) {
    const f = i / 22;
    const sz = spZ + i;
    const sy = Math.round(52 - f * 7);
    const isNode = i === 10 || i === 20;
    const col = isNode ? P.bambooNode : P.bambooMid;
    boxClamped(g, spX - 2, sy, sz, spX + 2, sy + 2, sz, col, 'timber');
    // Carve open upper chute along the spout
    if (i > 2) {
      g.clearBox(spX - 1, sy + 2, sz, spX + 1, sy + 2, sz);
    }
  }

  // 5. Wooden water ladle (hishaku) resting across the front rim (+Z)
  const ladY = 40;
  // Ladle cup resting on left side of front rim
  boxClamped(g, cx - 12, ladY, cz + 14, cx - 5, ladY + 4, cz + 21, P.ladleWood, 'timber');
  g.clearBox(cx - 11, ladY + 1, cz + 15, cx - 6, ladY + 4, cz + 20);
  // Long slender handle stretching across the rim to the right
  for (let x = cx - 5; x <= cx + 21; x += 1) {
    boxClamped(g, x, ladY + 2, cz + 17, x, ladY + 3, cz + 18, x % 5 === 0 ? P.ladleDark : P.ladleWood, 'timber');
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
    fluidContainers,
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
  fluidContainers,
  build,
  buildVisual,
});
