import { VoxelCraftGrid } from '../../../core/VoxelCraftKernel.js';
import { finish, paint } from '../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'mc_crf_blacksmith_quench_trough_dry';

const SX = 104;
const SY = 62;
const SZ = 58;
const VS = 0.016;
// Strictly stone/timber/iron dry shell: zero blue/cyan tint, zero water/oil materials.
const MAT_KEYS = ['stone', 'ashlar', 'timber', 'endgrain', 'iron'];

export const spec = Object.freeze({
  id: entryId,
  name: 'Blacksmith Dry Granite Quench Trough',
  category: 'furnishing',
  voxelSizeMeters: VS,
  grid: Object.freeze([SX, SY, SZ]),
  materialKeys: Object.freeze([...MAT_KEYS]),
  bounds: Object.freeze({
    min: Object.freeze({ x: +(SX * -0.5 * VS).toFixed(4), y: 0, z: +(SZ * -0.5 * VS).toFixed(4) }),
    max: Object.freeze({ x: +(SX * 0.5 * VS).toFixed(4), y: +(SY * VS).toFixed(4), z: +(SZ * 0.5 * VS).toFixed(4) }),
  }),
  tags: Object.freeze(['crafting', 'blacksmith', 'quench', 'trough', 'granite', 'dry_shell', 'furnishing']),
});

// Pure-data container specification: strictly empty, closed, watertight dry shell.
export const fluidContainer = Object.freeze({
  closedShell: true,
  initialVolumeLiters: 0,
  initialMass: 0,
  maxVolumeLiters: 310,
  cavityBoundsLocalM: Object.freeze({
    min: Object.freeze({ x: +((13 - SX * 0.5) * VS).toFixed(4), y: +(26 * VS).toFixed(4), z: +((13 - SZ * 0.5) * VS).toFixed(4) }),
    max: Object.freeze({ x: +((91 - SX * 0.5) * VS).toFixed(4), y: +(56 * VS).toFixed(4), z: +((45 - SZ * 0.5) * VS).toFixed(4) }),
  }),
  fillPortLocalM: Object.freeze({ x: 0, y: +(57 * VS).toFixed(4), z: 0 }),
  overflowPortLocalM: Object.freeze({ x: +((94 - SX * 0.5) * VS).toFixed(4), y: +(54 * VS).toFixed(4), z: 0 }),
  drainPortLocalM: Object.freeze({ x: +((95 - SX * 0.5) * VS).toFixed(4), y: +(24 * VS).toFixed(4), z: +((29 - SZ * 0.5) * VS).toFixed(4) }),
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'trough_front',
    label: 'Quench Basin',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.92 }), yawRad: Math.PI }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.58 }), yawRad: Math.PI }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.98 }), yawRad: Math.PI }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'quench_basin',
      kind: 'water',
      socket: 'trough_front',
      at: Object.freeze([0, 0.88, 0]),
    }),
  ]),
});

export const furnishingMeta = Object.freeze({
  category: 'furnishing',
  archetype: 'quench_trough',
  heightM: +(SY * VS).toFixed(4),
  footprintM: Object.freeze({ x: +(SX * VS).toFixed(4), z: +(SZ * VS).toFixed(4) }),
  closedShell: true,
  initialVolumeLiters: 0,
  initialMass: 0,
  fluidContainer,
  interactionSockets,
});

function resolveOpts(idOrOpts, maybeOpts) {
  if (idOrOpts && typeof idOrOpts === 'object') return idOrOpts;
  return maybeOpts && typeof maybeOpts === 'object' ? maybeOpts : {};
}

function sculpt() {
  const g = new VoxelCraftGrid(SX, SY, SZ, { voxelSizeMeters: VS, materialKeys: MAT_KEYS });

  // Warm-neutral charcoal granite & weathered ashlar (strictly zero blue/cyan tint)
  const graniteXY = paint('ashlar', 0x6d6963, { plane: 'xy', courseH: 5, blockW: 11, mortar: true });
  const graniteZY = paint('ashlar', 0x66625c, { plane: 'zy', courseH: 5, blockW: 11, mortar: true });
  const graniteXZ = paint('ashlar', 0x76726b, { plane: 'xz', blockW: 9, blockD: 9, mortar: true });
  const graniteInner = paint('ashlar', 0x56524d, { plane: 'xy', courseH: 4, blockW: 8, mortar: false });
  const graniteRim = paint('ashlar', 0x807b74, { plane: 'xz', blockW: 8, blockD: 8, mortar: false });
  const darkTimber = paint('timber', 0x4b3523, { plane: 'xy', plankW: 4, plankLen: 24, mortar: true });
  const endgrain = paint('endgrain', 0x5e442f, { variance: 0.08 });
  const iron = paint('metal', 0x2f3134, { variance: 0.08 });
  const ironRivet = paint('metal', 0x4d4f52, { variance: 0.06 });

  const bX0 = 6;
  const bX1 = 97;
  const bZ0 = 6;
  const bZ1 = 51;

  // --- 1. Stout stepped stone/timber cradle legs grounded solidly at y=0 ---
  for (const [lx0, lx1] of [[10, 26], [77, 93]]) {
    // Wide granite footing pad
    g.box(lx0, 0, bZ0 + 1, lx1, 6, bZ1 - 1, graniteXY, 'stone');
    // Stepped stone riser
    g.box(lx0 + 2, 7, bZ0 + 3, lx1 - 2, 13, bZ1 - 3, graniteZY, 'stone');
    // Heavy oak saddle sleeper directly supporting granite basin bottom
    g.box(lx0 + 1, 14, bZ0 + 2, lx1 - 1, 17, bZ1 - 2, darkTimber, 'timber');
    g.box(lx0 + 1, 14, bZ1 - 2, lx1 - 1, 17, bZ1 - 2, endgrain, 'endgrain');
    g.box(lx0 + 1, 14, bZ0 + 2, lx1 - 1, 17, bZ0 + 2, endgrain, 'endgrain');
  }
  // Central longitudinal timber stretcher tying both cradle piers
  g.box(24, 9, 25, 79, 13, 32, darkTimber, 'timber');

  // --- 2. Thick carved granite watertight closed basin (empty & dry) ---
  // Solid sealed bottom floor y=18..25 (8 voxels thick!)
  for (let y = 18; y <= 25; y++) {
    for (let z = bZ0; z <= bZ1; z++) {
      for (let x = bX0; x <= bX1; x++) {
        const col = y === 25 ? graniteInner(x, y, z) : (z === bZ0 || z === bZ1 ? graniteXY(x, y, z) : graniteXZ(x, y, z));
        g.set(x, y, z, col, 'ashlar');
      }
    }
  }
  // Four thick sealed walls y=26..56 enclosing dry air cavity x=13..90, z=13..44
  for (let y = 26; y <= 55; y++) {
    for (let z = bZ0; z <= bZ1; z++) {
      for (let x = bX0; x <= bX1; x++) {
        const inCavity = x >= 13 && x <= 90 && z >= 13 && z <= 44;
        if (inCavity) continue;
        let col;
        if (x === 12 || x === 91 || z === 12 || z === 45) {
          col = graniteInner(x, y, z);
        } else if (x === bX0 || x === bX1) {
          col = graniteZY(x, y, z);
        } else {
          col = graniteXY(x, y, z);
        }
        g.set(x, y, z, col, 'ashlar');
      }
    }
  }

  // Carved beveled stone coping rim around top y=56..58
  for (let z = bZ0 - 1; z <= bZ1 + 1; z++) {
    for (let x = bX0 - 1; x <= bX1 + 1; x++) {
      const inRimHole = x >= 13 && x <= 90 && z >= 13 && z <= 44;
      if (inRimHole) continue;
      // Subtle shallow overflow spillway notch on +X rim (sealed below y=54)
      const isSpillway = x >= 91 && z >= 27 && z <= 31;
      g.set(x, 56, z, graniteRim(x, 56, z), 'stone');
      if (!isSpillway) {
        g.set(x, 57, z, graniteRim(x, 57, z), 'stone');
      }
    }
  }

  // --- 3. Riveted forged iron strapping bands wrapping all 4 walls ---
  for (const by of [27, 40, 52]) {
    // Front & rear horizontal iron straps
    for (let x = bX0 - 1; x <= bX1 + 1; x++) {
      g.box(x, by, bZ0 - 1, x, by + 2, bZ0 - 1, iron, 'iron');
      g.box(x, by, bZ1 + 1, x, by + 2, bZ1 + 1, iron, 'iron');
      if ((x - bX0) % 6 === 0 && x > bX0 + 2 && x < bX1 - 2) {
        g.set(x, by + 1, bZ0 - 2, ironRivet, 'iron');
        g.set(x, by + 1, bZ1 + 2, ironRivet, 'iron');
      }
    }
    // Left & right horizontal iron straps
    for (let z = bZ0 - 1; z <= bZ1 + 1; z++) {
      g.box(bX0 - 1, by, z, bX0 - 1, by + 2, z, iron, 'iron');
      g.box(bX1 + 1, by, z, bX1 + 1, by + 2, z, iron, 'iron');
      if ((z - bZ0) % 6 === 0 && z > bZ0 + 2 && z < bZ1 - 2) {
        g.set(bX0 - 2, by + 1, z, ironRivet, 'iron');
        g.set(bX1 + 2, by + 1, z, ironRivet, 'iron');
      }
    }
    // Thick corner reinforcement plates with stud rivets
    for (const cx of [bX0 - 1, bX1 + 1]) {
      for (const cz of [bZ0 - 1, bZ1 + 1]) {
        g.box(cx, by - 1, cz, cx, by + 3, cz, iron, 'iron');
      }
    }
  }

  // Carved exterior recessed relief fluting between iron bands (strictly outside watertight wall)
  for (const ry of [32, 33, 34, 35, 36, 45, 46, 47, 48, 49]) {
    for (let x = bX0 + 6; x <= bX1 - 6; x += 4) {
      g.set(x, ry, bZ0, graniteInner(x, ry, bZ0), 'stone');
      g.set(x, ry, bZ1, graniteInner(x, ry, bZ1), 'stone');
      g.set(x + 1, ry, bZ0, graniteRim(x + 1, ry, bZ0), 'ashlar');
      g.set(x + 1, ry, bZ1, graniteRim(x + 1, ry, bZ1), 'ashlar');
    }
    for (let z = bZ0 + 6; z <= bZ1 - 6; z += 4) {
      g.set(bX0, ry, z, graniteInner(bX0, ry, z), 'stone');
      g.set(bX1, ry, z, graniteInner(bX1, ry, z), 'stone');
      g.set(bX0, ry, z + 1, graniteRim(bX0, ry, z + 1), 'ashlar');
      g.set(bX1, ry, z + 1, graniteRim(bX1, ry, z + 1), 'ashlar');
    }
  }

  // Subtle carved ashlar stepping stones/quoins at basin bottom corners
  for (const cx of [bX0, bX1 - 2]) {
    for (const cz of [bZ0, bZ1 - 2]) {
      g.box(cx, 18, cz, cx + 2, 24, cz + 2, graniteRim, 'stone');
    }
  }

  // Sealed iron drain plug boss on lower +X wall (closed & watertight)
  g.box(bX1 + 1, 22, 27, bX1 + 2, 26, 31, iron, 'iron');
  g.box(bX1 + 3, 23, 28, bX1 + 3, 25, 30, ironRivet, 'iron');

  // Forged iron side lifting ring handles
  for (const sx of [bX0 - 2, bX1 + 2]) {
    g.box(sx, 45, 26, sx, 48, 31, iron, 'iron');
    g.box(sx + (sx < bX0 ? -1 : 1), 40, 26, sx + (sx < bX0 ? -1 : 1), 46, 27, iron, 'iron');
    g.box(sx + (sx < bX0 ? -1 : 1), 40, 30, sx + (sx < bX0 ? -1 : 1), 46, 31, iron, 'iron');
    g.box(sx + (sx < bX0 ? -1 : 1), 39, 27, sx + (sx < bX0 ? -1 : 1), 40, 30, iron, 'iron');
  }

  // Final guarantee: cavity x=13..90, z=13..44, y=26..61 strictly empty dry air
  g.clearBox(13, 26, 13, 90, SY - 1, 44);

  g.pruneFloatingVoxels();
  return g;
}

export function build(idOrOpts, maybeOpts) {
  const opts = resolveOpts(idOrOpts, maybeOpts);
  const id = typeof idOrOpts === 'string' && idOrOpts ? idOrOpts : entryId;
  const g = sculpt();
  return finish(id, g, opts);
}

export function buildVisual(idOrOpts, maybeOpts) {
  return build(idOrOpts, maybeOpts);
}

export default Object.freeze({
  ...spec,
  furnishingMeta,
  interactionSockets,
  atomicSpec,
  fluidContainer,
  build,
  buildVisual,
});
