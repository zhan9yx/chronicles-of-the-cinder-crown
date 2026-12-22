/**
 * @file src/content/packs/cultures/seasonal_festivals_and_fairs/standalone/w8_atomic_c8_fest_spring_blossom_parade_float.js
 * FINAL Wave 14 (S2W8D-AN09) standalone micro-voxel prop:
 * `c8_fest_spring_blossom_parade_float` (spring blossom parade float) [A-DRY-WATER-SHELL]
 */

import { VoxelCraftGrid } from '../../../../../core/VoxelCraftKernel.js';

export const ENTRY_ID = 'c8_fest_spring_blossom_parade_float';
export const entryId = ENTRY_ID;
export const ASSET_ID = ENTRY_ID;

const VOXEL_SIZE_M = 0.028;
const DIM_X = 80;
const DIM_Y = 72;
const DIM_Z = 56;

const MATERIAL_KEYS = Object.freeze([
  'timber',
  'brass',
  'stone',
  'ashlar',
  'foliage',
  'silk',
  'emissive_rune',
  'iron',
]);

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'float_lotus_basin',
    closedShell: true,
    initialMass: 0,
    capacityKg: 95,
    fluidType: 'water',
    boundsLocal: Object.freeze({
      min: Object.freeze([-0.55, 0.58, -0.55]),
      max: Object.freeze([0.55, 0.82, 0.55]),
    }),
  }),
]);

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'float_blossom_display',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.08 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.78, z: 0.28 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.08 }) }),
  }),
  Object.freeze({
    id: 'float_lotus_water',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: -1.08 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.72, z: -0.18 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: -1.08 }) }),
  }),
]);

export const ATOMIC_SPEC = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'float_blossom_display',
      kind: 'display',
      socket: 'float_blossom_display',
      at: Object.freeze([0, 0.78, 0.28]),
      accepts: Object.freeze(['offering', 'lantern', 'blossom']),
      clearanceM: Object.freeze([0.35, 0.35, 0.35]),
    }),
    Object.freeze({
      id: 'float_lotus_water',
      kind: 'water',
      socket: 'float_lotus_water',
      at: Object.freeze([0, 0.72, -0.18]),
    }),
  ]),
});
export const atomicSpec = ATOMIC_SPEC;

export const spec = Object.freeze({
  id: ENTRY_ID,
  name: '春樱花车',
  nameEn: 'Spring Blossom Parade Float',
  category: 'prop',
  voxelSizeMeters: VOXEL_SIZE_M,
  gridDims: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
  tags: Object.freeze([
    'festival',
    'spring',
    'blossom',
    'parade_float',
    'A-DRY-WATER-SHELL',
    'display',
    'water',
  ]),
});

// CRITICAL A-DRY-WATER-SHELL: zero blue/cyan water voxels anywhere in this asset.
const PAL = Object.freeze({
  LACQUER_RED: 0x9e2521,
  LACQUER_DARK: 0x6b1815,
  DECK_WOOD: 0x63442b,
  DECK_DARK: 0x462f1d,
  BARK_DARK: 0x3b2a22,
  BARK_MID: 0x543c30,
  BRASS_GOLD: 0xd4a644,
  BRASS_DARK: 0x9c7426,
  IRON_RIM: 0x3c3e42,
  STONE_BASIN: 0x8d8980,
  STONE_DARK: 0x5c5852,
  ASHLAR_RIM: 0xa8a399,
  BLOSSOM_LIGHT: 0xf4c3cd,
  BLOSSOM_PINK: 0xe68fa3,
  BLOSSOM_DEEP: 0xc95e79,
  SILK_RED: 0xb82e28,
  SILK_CREAM: 0xead8be,
  LANTERN_GLOW: 0xffc658,
  LANTERN_CORE: 0xffe89c,
});

function hash3(x, y, z) {
  let h = (x * 374761393 + y * 668265263 + z * 2147483647) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function setV(g, x, y, z, color, mat) {
  const ix = Math.round(x);
  const iy = Math.round(y);
  const iz = Math.round(z);
  if (!g.inBounds(ix, iy, iz)) return;
  g.set(ix, iy, iz, color, mat);
}

function buildSpokedWheel(g, cx, cy, cz, r) {
  for (let dy = -r; dy <= r; dy += 1) {
    for (let dx = -r; dx <= r; dx += 1) {
      const d = Math.hypot(dx, dy);
      if (d > r + 0.3) continue;
      if (d >= r - 1.3) {
        // Iron outer tire + inner lacquered rim
        const isTire = d >= r - 0.5;
        setV(g, cx + dx, cy + dy, cz, isTire ? PAL.IRON_RIM : PAL.LACQUER_RED, isTire ? 'iron' : 'timber');
        setV(g, cx + dx, cy + dy, cz + 1, isTire ? PAL.IRON_RIM : PAL.LACQUER_DARK, isTire ? 'iron' : 'timber');
      } else if (d <= 2.2) {
        // Brass hub
        setV(g, cx + dx, cy + dy, cz, PAL.BRASS_GOLD, 'brass');
        setV(g, cx + dx, cy + dy, cz + 1, PAL.BRASS_DARK, 'brass');
      } else {
        // 8 radial wooden spokes
        const a = Math.atan2(dy, dx);
        const mod = Math.abs(Math.sin(a * 4));
        if (mod < 0.22) {
          setV(g, cx + dx, cy + dy, cz, PAL.BRASS_GOLD, 'brass');
        }
      }
    }
  }
}

function buildLantern(g, cx, topY, cz) {
  // Gold hanging cord
  for (let y = topY - 2; y <= topY; y += 1) {
    setV(g, cx, y, cz, PAL.BRASS_GOLD, 'brass');
  }
  const by = topY - 5;
  for (let dy = -2; dy <= 2; dy += 1) {
    const r = Math.abs(dy) === 2 ? 1.1 : 1.9;
    for (let dz = -2; dz <= 2; dz += 1) {
      for (let dx = -2; dx <= 2; dx += 1) {
        if (Math.hypot(dx, dz) > r) continue;
        if (Math.abs(dy) === 2) {
          setV(g, cx + dx, by + dy, cz + dz, PAL.BRASS_DARK, 'brass');
        } else if (Math.abs(dx) <= 1 && Math.abs(dz) <= 1 && dy === 0) {
          setV(g, cx + dx, by + dy, cz + dz, PAL.LANTERN_CORE, 'emissive_rune');
        } else if (Math.hypot(dx, dz) > r - 0.8) {
          setV(g, cx + dx, by + dy, cz + dz, dy === 0 ? PAL.LANTERN_GLOW : PAL.SILK_RED, dy === 0 ? 'emissive_rune' : 'silk');
        }
      }
    }
  }
  // Silk tassel below lantern
  setV(g, cx, by - 3, cz, PAL.BRASS_GOLD, 'brass');
  setV(g, cx, by - 4, cz, PAL.SILK_RED, 'silk');
}

function buildGrid() {
  const g = new VoxelCraftGrid(DIM_X, DIM_Y, DIM_Z, {
    voxelSizeMeters: VOXEL_SIZE_M,
    materialKeys: MATERIAL_KEYS,
  });

  const cx = 40;
  const cz = 28;
  const wheelR = 8;

  // 1. Four ornate spoked parade wheels grounded at y = 0
  for (const wx of [20, 60]) {
    buildSpokedWheel(g, wx, wheelR, 9, wheelR);
    buildSpokedWheel(g, wx, wheelR, 45, wheelR);
    // Connecting timber axle
    for (let z = 11; z <= 44; z += 1) {
      setV(g, wx, wheelR, z, PAL.DECK_DARK, 'timber');
      setV(g, wx, wheelR - 1, z, PAL.IRON_RIM, 'iron');
    }
  }

  // 2. Chassis beams & red-and-gold lacquered parade float deck (y = 10..15)
  for (let x = 10; x <= 70; x += 1) {
    for (let z = 11; z <= 45; z += 1) {
      const isEdge = x <= 12 || x >= 68 || z <= 13 || z >= 43;
      const isGoldTrim = (x === 10 || x === 70 || z === 11 || z === 45) && ((x + z) % 3 === 0);
      setV(g, x, 11, z, isEdge ? PAL.LACQUER_DARK : PAL.DECK_DARK, 'timber');
      setV(g, x, 12, z, isEdge ? PAL.LACQUER_RED : PAL.DECK_WOOD, 'timber');
      if (isEdge) {
        setV(g, x, 13, z, isGoldTrim ? PAL.BRASS_GOLD : PAL.LACQUER_RED, isGoldTrim ? 'brass' : 'timber');
        setV(g, x, 14, z, isGoldTrim ? PAL.BRASS_GOLD : PAL.LACQUER_RED, isGoldTrim ? 'brass' : 'timber');
      }
      // Subtle floor plank seams on deck top
      if (!isEdge) {
        setV(g, x, 13, z, (x % 4 === 0) ? PAL.DECK_DARK : PAL.DECK_WOOD, 'timber');
      }
    }
  }

  // 3. Ornate red-and-gold balustrade rails & corner posts (y = 15..24)
  const postXs = [11, 25, 55, 69];
  const postZs = [12, 44];
  for (const px of postXs) {
    for (const pz of postZs) {
      for (let y = 15; y <= 24; y += 1) {
        const isGold = y === 19 || y === 24;
        setV(g, px, y, pz, isGold ? PAL.BRASS_GOLD : PAL.LACQUER_RED, isGold ? 'brass' : 'timber');
        setV(g, px + 1, y, pz, isGold ? PAL.BRASS_GOLD : PAL.LACQUER_DARK, isGold ? 'brass' : 'timber');
      }
    }
  }
  // Horizontal rail bars
  for (let x = 11; x <= 69; x += 1) {
    for (const pz of [12, 44]) {
      setV(g, x, 19, pz, PAL.BRASS_GOLD, 'brass');
      setV(g, x, 23, pz, PAL.LACQUER_RED, 'timber');
      if (x % 4 === 0) {
        for (let y = 15; y <= 22; y += 1) setV(g, x, y, pz, PAL.LACQUER_DARK, 'timber');
      }
    }
  }
  // End rails
  for (let z = 12; z <= 44; z += 1) {
    for (const px of [11, 69]) {
      setV(g, px, 19, z, PAL.BRASS_GOLD, 'brass');
      setV(g, px, 23, z, PAL.LACQUER_RED, 'timber');
    }
  }

  // 4. DRY watertight recessed stone-rimmed ceremonial lotus basin on center deck (y = 14..23)
  // ZERO blue/cyan water voxels! Hollow dry stone basin.
  const bRx = 14;
  const bRz = 12;
  for (let dz = -bRz; dz <= bRz; dz += 1) {
    for (let dx = -bRx; dx <= bRx; dx += 1) {
      const ell = Math.hypot(dx / bRx, dz / bRz);
      if (ell > 1.0) continue;
      const gx = cx + dx;
      const gz = cz + dz;
      // Solid watertight floor at y = 14..15
      setV(g, gx, 14, gz, PAL.STONE_DARK, 'stone');
      setV(g, gx, 15, gz, hash3(gx, 15, gz) > 0.65 ? PAL.STONE_BASIN : PAL.STONE_DARK, 'stone');

      // Carved stone outer rim walls (hollow interior above y = 15)
      if (ell >= 0.72) {
        for (let y = 16; y <= 21; y += 1) {
          const isLip = y === 21;
          setV(g, gx, y, gz, isLip ? PAL.ASHLAR_RIM : PAL.STONE_BASIN, isLip ? 'ashlar' : 'stone');
        }
        // Subtle brass medallion inlay at cardinal points
        if ((Math.abs(dx) < 2 || Math.abs(dz) < 2) && ell >= 0.9) {
          setV(g, gx, 19, gz, PAL.BRASS_GOLD, 'brass');
        }
      }
    }
  }

  // 5. Arching cherry-blossom boughs rising from rear corners and curving overhead (y = 15..64)
  const archRoots = [
    { x0: 15, z0: 15, dirX: 1, dirZ: 1, h: 44 },
    { x0: 65, z0: 15, dirX: -1, dirZ: 1, h: 42 },
    { x0: 15, z0: 41, dirX: 1, dirZ: -1, h: 40 },
    { x0: 65, z0: 41, dirX: -1, dirZ: -1, h: 43 },
  ];
  for (const ar of archRoots) {
    for (let s = 0; s <= 32; s += 1) {
      const t = s / 32;
      const bx = ar.x0 + ar.dirX * t * 24;
      const bz = ar.z0 + ar.dirZ * t * 12;
      const by = 15 + Math.sin(t * Math.PI * 0.52) * ar.h;
      const r = Math.max(1.0, 2.5 * (1 - t * 0.6));
      for (let dz = -2; dz <= 2; dz += 1) {
        for (let dx = -2; dx <= 2; dx += 1) {
          if (Math.hypot(dx, dz) <= r) {
            setV(g, bx + dx, by, bz + dz, (s % 2 === 0 ? PAL.BARK_DARK : PAL.BARK_MID), 'timber');
          }
        }
      }
      // Lush cherry-blossom canopy clusters along upper boughs
      if (t > 0.36 && s % 3 === 0) {
        const cr = 4.2 + hash3(s, ar.x0, ar.z0) * 2.2;
        for (let dy = -3; dy <= 3; dy += 1) {
          for (let dz = -5; dz <= 5; dz += 1) {
            for (let dx = -5; dx <= 5; dx += 1) {
              if (Math.hypot(dx, dy * 1.4, dz) > cr) continue;
              const n = hash3(bx + dx, by + dy, bz + dz);
              if (n < 0.32) continue;
              const col = n > 0.72 ? PAL.BLOSSOM_LIGHT : n > 0.48 ? PAL.BLOSSOM_PINK : PAL.BLOSSOM_DEEP;
              setV(g, bx + dx, by + dy, bz + dz, col, 'foliage');
            }
          }
        }
      }
    }
  }

  // 6. Hanging red-and-gold silk festival lanterns beneath the blossom canopy
  buildLantern(g, 24, 41, 18);
  buildLantern(g, 56, 40, 18);
  buildLantern(g, 24, 39, 38);
  buildLantern(g, 56, 41, 38);

  return g;
}

function buildHandle(idOrOpts = {}, maybeOpts) {
  const opts = (typeof idOrOpts === 'string' ? maybeOpts : idOrOpts) || {};
  const lod = opts.lodLevel ?? opts.lod ?? 0;
  const rawGrid = buildGrid();
  opts.inspectGrid?.(rawGrid, 'root');
  const meshGrid = lod >= 1 ? rawGrid.downsample(2) : rawGrid;
  const mesh = meshGrid.meshWithBakedAO();
  const s = mesh.stats || {};
  return {
    assetId: ENTRY_ID,
    entryId: ENTRY_ID,
    ENTRY_ID,
    spec,
    buffers: mesh.buffers,
    bounds: mesh.bounds,
    stats: {
      vertexCount: s.vertexCount ?? 0,
      triangleCount: s.triangleCount ?? 0,
      quadCount: s.quadCount ?? 0,
      drawCalls: s.drawCalls ?? mesh.buffers.length,
      solidVoxels: s.solidVoxels ?? 0,
      distinctColorCount: s.distinctColorCount ?? 0,
      voxelSizeMeters: meshGrid.voxelSizeMeters,
      hasBakedAO: Boolean(s.hasBakedAO ?? true),
    },
    fluidContainers,
    interactionSockets,
    atomicSpec: ATOMIC_SPEC,
    ATOMIC_SPEC,
    disposed: false,
    isDisposed: false,
    dispose() {
      this.disposed = true;
      this.isDisposed = true;
    },
  };
}

export function build(idOrOpts = {}, maybeOpts) {
  return buildHandle(idOrOpts, maybeOpts);
}

export function buildVisual(idOrOpts = {}, maybeOpts) {
  return buildHandle(idOrOpts, maybeOpts);
}

export default {
  ENTRY_ID,
  entryId,
  ASSET_ID,
  spec,
  fluidContainers,
  interactionSockets,
  ATOMIC_SPEC,
  atomicSpec,
  build,
  buildVisual,
};
