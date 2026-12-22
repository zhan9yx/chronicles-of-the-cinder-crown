/**
 * @file src/content/packs/relics_artifacts/standalone/w8_atomic_c2_relic_a_emeraldbough_moonwell_dew_vial.js
 * Wave S2W8D-AN03 standalone atomic relic (A-DRY-WATER-SHELL):
 * `c2_relic_a_emeraldbough_moonwell_dew_vial` (千年古树月露凝香圣瓶).
 *
 * Ornate filigreed silver-and-glass moonwell relic ampoule cradled in a carved ancient
 * tree-root stand with emerald leaf accents and tapered stopper. 100% DRY hollow glass
 * vessel using warm silver, pale ivory glass, and emerald-leaf accents (zero static
 * blue/cyan water voxels).
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';

export const ITEM_ID = 'c2_relic_a_emeraldbough_moonwell_dew_vial';
export const entryId = ITEM_ID;

const CANONICAL_MATERIALS = Object.freeze(['timber', 'foliage', 'metal', 'glass', 'brass']);

const BASE_VOXEL_SIZE = 0.008;
const DIM_X = 48;
const DIM_Y = 72;
const DIM_Z = 48;

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'vial_chamber',
    closedShell: true,
    initialMass: 0,
    capacityLiters: 2,
    rimHeightM: 0.42,
    innerBounds: Object.freeze({
      min: Object.freeze([-0.08, 0.14, -0.08]),
      max: Object.freeze([0.08, 0.36, 0.08]),
    }),
  }),
]);

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'vial_water_socket',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.42 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.42, z: 0 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.54 }) }),
  }),
  Object.freeze({
    id: 'vial_clue_socket',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.36, y: 0, z: 0.28 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.3, z: 0 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.48, y: 0, z: 0.36 }) }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'vial_water',
      kind: 'water',
      socket: 'vial_water_socket',
      at: Object.freeze([0, 0.42, 0]),
    }),
    Object.freeze({
      id: 'vial_clue',
      kind: 'clue',
      socket: 'vial_clue_socket',
      at: Object.freeze([0, 0.3, 0]),
    }),
  ]),
});

export const spec = Object.freeze({
  id: ITEM_ID,
  name: '千年古树月露凝香圣瓶',
  nameEn: 'Emerald Bough Moonwell Dew Vial',
  category: 'relic',
  voxelSizeMeters: BASE_VOXEL_SIZE,
  gridDims: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
  tags: Object.freeze(['relic', 'emerald_bough', 'vial', 'water', 'dry_shell', 'clue', 'atomic']),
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

  // Strictly warm silver, pale-white glass, ancient root timber, antique brass, emerald leaves (zero blue/cyan!)
  const P = {
    rootDark: 0x3b2c20,
    rootMid: 0x574231,
    rootHighlight: 0x735943,
    leafDeep: 0x2f6840,
    leafBright: 0x529b62,
    silverDark: 0x8f9499,
    silverBright: 0xd0d4d8,
    silverWhite: 0xe6e8ea,
    glassPale: 0xf2efe6,
    glassWarm: 0xe4dfd2,
    brassTrim: 0xc9a85a,
  };

  const cx = 24;
  const cz = 24;

  // 1. Carved ancient tree-root pedestal cradle grounded at y = 0 (y = 0..22)
  for (let z = 8; z <= 40; z += 1) {
    for (let x = 8; x <= 40; x += 1) {
      const d = Math.hypot(x - cx, z - cz);
      if (d <= 15) {
        boxClamped(g, x, 0, z, x, d > 12 ? 3 : 5, z, d > 12 ? P.rootDark : P.rootMid, 'timber');
      }
    }
  }
  // Four sweeping curved root tendrils cradling the glass ampoule belly
  for (let i = 0; i < 4; i += 1) {
    const a = (i * Math.PI) / 2 + Math.PI / 4;
    for (let y = 5; y <= 29; y += 1) {
      const t = (y - 5) / 24;
      const rad = 11 + 2.5 * Math.sin(t * Math.PI * 0.9) - t * 1.2;
      const rx = cx + Math.cos(a) * rad;
      const rz = cz + Math.sin(a) * rad;
      boxClamped(g, rx - 1, y, rz - 1, rx + 1, y, rz + 1, t > 0.65 ? P.rootHighlight : P.rootMid, 'timber');
      if (y === 14 || y === 22) {
        boxClamped(g, rx - 1, y, rz - 1, rx + 1, y + 1, rz + 1, i % 2 === 0 ? P.leafBright : P.leafDeep, 'foliage');
      }
    }
  }
  // Brass ring collar seat inside cradle
  for (let deg = 0; deg < 360; deg += 10) {
    const a = (deg * Math.PI) / 180;
    const x = Math.round(cx + Math.cos(a) * 8);
    const z = Math.round(cz + Math.sin(a) * 8);
    boxClamped(g, x, 14, z, x, 16, z, P.brassTrim, 'brass');
  }

  // 2. Ornate 100% DRY hollow pear-shaped glass relic ampoule (y = 16..52)
  for (let y = 16; y <= 52; y += 1) {
    let outerR;
    if (y <= 38) {
      const t = (y - 16) / 22;
      outerR = 7 + 5.2 * Math.sin(t * Math.PI);
    } else if (y <= 47) {
      const t = (y - 38) / 9;
      outerR = 7 - t * 2.2;
    } else {
      // Flared pouring collar lip at rimHeightM ~ 0.42m (y = 48..52)
      outerR = 5.2 + (y - 47) * 0.45;
    }
    const innerR = y <= 18 ? -1 : Math.max(2.2, outerR - 1.9);
    for (let z = cz - 14; z <= cz + 14; z += 1) {
      for (let x = cx - 14; x <= cx + 14; x += 1) {
        const d = Math.hypot(x - cx, z - cz);
        if (d <= outerR && d >= innerR) {
          const isRim = y >= 50;
          const isFiligreeBand = y === 22 || y === 30 || y === 38 || y === 46;
          if (isRim || isFiligreeBand) {
            g.set(x, y, z, y >= 51 ? P.silverWhite : P.silverBright, 'metal');
          } else {
            g.set(x, y, z, (x + y + z) % 2 === 0 ? P.glassPale : P.glassWarm, 'glass');
          }
        }
      }
    }
  }

  // Four vertical silver filigree ribs embracing the ampoule
  for (let i = 0; i < 4; i += 1) {
    const a = (i * Math.PI) / 2;
    for (let y = 18; y <= 48; y += 1) {
      const t = y <= 38 ? (y - 16) / 22 : 1;
      const r = y <= 38 ? (7 + 5.2 * Math.sin(t * Math.PI)) : (y <= 47 ? 7 - ((y - 38) / 9) * 2.2 : 5.5);
      const x = Math.round(cx + Math.cos(a) * (r + 0.3));
      const z = Math.round(cz + Math.sin(a) * (r + 0.3));
      g.set(x, y, z, y % 4 === 0 ? P.silverDark : P.silverBright, 'metal');
    }
  }

  // 3. Tapered ornate silver-and-emerald-leaf stopper crowning the neck (y = 53..66)
  boxClamped(g, cx - 3, 53, cz - 3, cx + 3, 56, cz + 3, P.brassTrim, 'brass');
  boxClamped(g, cx - 4, 57, cz - 4, cx + 4, 60, cz + 4, P.silverBright, 'metal');
  boxClamped(g, cx - 2, 61, cz - 2, cx + 2, 64, cz + 2, P.silverWhite, 'metal');
  boxClamped(g, cx - 1, 65, cz - 1, cx + 1, 67, cz + 1, P.leafBright, 'foliage');
  // Twin side leaf wings flanking the stopper
  boxClamped(g, cx - 6, 58, cz - 1, cx - 4, 62, cz + 1, P.leafDeep, 'foliage');
  boxClamped(g, cx + 4, 58, cz - 1, cx + 6, 62, cz + 1, P.leafDeep, 'foliage');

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
