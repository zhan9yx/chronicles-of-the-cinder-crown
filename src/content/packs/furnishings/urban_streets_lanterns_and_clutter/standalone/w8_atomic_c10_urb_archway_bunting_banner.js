/**
 * @file src/content/packs/furnishings/urban_streets_lanterns_and_clutter/standalone/w8_atomic_c10_urb_archway_bunting_banner.js
 * Wave S2W8D-AN01 standalone mastercraft furnishing:
 * `c10_urb_archway_bunting_banner` (拱门彩布幌)
 */

import { VoxelCraftGrid } from '../../../../../core/VoxelCraftKernel.js';

export const entryId = 'c10_urb_archway_bunting_banner';
export const ASSET_ID = entryId;

const VOXEL_SIZE_M = 0.032;
const DIM_X = 104;
const DIM_Y = 96;
const DIM_Z = 28;

const MATERIAL_KEYS = Object.freeze([
  'timber',
  'stone',
  'forged_metal',
  'fabric',
  'brass',
]);

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'archway_plaque_clue',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -1.22, y: 0, z: 0.72 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -1.22, y: 1.38, z: 0.18 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -1.22, y: 0, z: 0.72 }) }),
  }),
  Object.freeze({
    id: 'archway_hoist_control',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 1.22, y: 0, z: 0.72 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 1.22, y: 1.18, z: 0.18 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 1.22, y: 0, z: 0.72 }) }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'archway_plaque_clue',
      kind: 'clue',
      socket: 'archway_plaque_clue',
      at: Object.freeze([-1.22, 1.38, 0.18]),
    }),
    Object.freeze({
      id: 'archway_hoist_control',
      kind: 'control',
      socket: 'archway_hoist_control',
      at: Object.freeze([1.22, 1.18, 0.18]),
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '拱门彩布幌',
  nameEn: 'Archway Bunting Banner',
  category: 'furnishing',
  voxelSizeMeters: VOXEL_SIZE_M,
  gridDims: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
  tags: Object.freeze(['urban', 'archway', 'bunting', 'banner', 'festival']),
});

const PAL = Object.freeze({
  TIMBER_DARK: 0x4e321e,
  TIMBER_MID: 0x6b472b,
  TIMBER_LIGHT: 0x875d3b,
  STONE_DARK: 0x4e545b,
  STONE_MID: 0x687078,
  STONE_LIGHT: 0x838b94,
  IRON_DARK: 0x2f3338,
  IRON_EDGE: 0x4a5057,
  BRASS_MID: 0xc29b42,
  BRASS_BRIGHT: 0xe3bf64,
  CORD: 0xb79f72,
  CLOTH_RED: 0xb3342c,
  CLOTH_GOLD: 0xd9a637,
  CLOTH_TEAL: 0x2c6f78,
  CLOTH_CREAM: 0xe6dbc4,
  TRIM_DARK: 0x702620,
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

function buildGrid() {
  const g = new VoxelCraftGrid(DIM_X, DIM_Y, DIM_Z, {
    voxelSizeMeters: VOXEL_SIZE_M,
    materialKeys: MATERIAL_KEYS,
  });

  const cz = 14;
  const postXs = [12, 91];

  // 1. Twin chamfered stone plinth bases & timber street posts
  for (const px of postXs) {
    for (let y = 0; y <= 9; y += 1) {
      const hw = y <= 2 ? 7 : y <= 6 ? 6 : 5;
      for (let dz = -hw; dz <= hw; dz += 1) {
        for (let dx = -hw; dx <= hw; dx += 1) {
          if (Math.abs(dx) === hw && Math.abs(dz) === hw && y >= 4) continue;
          const n = hash3(px + dx, y, cz + dz);
          setV(g, px + dx, y, cz + dz, n > 0.65 ? PAL.STONE_LIGHT : n > 0.3 ? PAL.STONE_MID : PAL.STONE_DARK, 'stone');
        }
      }
    }

    // Iron base collar strap
    for (let y = 10; y <= 13; y += 1) {
      for (let dz = -3; dz <= 3; dz += 1) {
        for (let dx = -3; dx <= 3; dx += 1) {
          if (Math.abs(dx) === 3 || Math.abs(dz) === 3) {
            setV(g, px + dx, y, cz + dz, y === 12 ? PAL.IRON_EDGE : PAL.IRON_DARK, 'forged_metal');
          }
        }
      }
    }

    // Main timber post (y = 10..84)
    for (let y = 10; y <= 84; y += 1) {
      for (let dz = -2; dz <= 2; dz += 1) {
        for (let dx = -2; dx <= 2; dx += 1) {
          const grain = (dx + dz + (y >> 3)) % 3;
          const col = grain === 0 ? PAL.TIMBER_DARK : grain === 1 ? PAL.TIMBER_MID : PAL.TIMBER_LIGHT;
          setV(g, px + dx, y, cz + dz, col, 'timber');
        }
      }
    }

    // Decorative post iron bands
    for (const by of [32, 58, 72]) {
      for (let dz = -3; dz <= 3; dz += 1) {
        for (let dx = -3; dx <= 3; dx += 1) {
          if (Math.abs(dx) === 3 || Math.abs(dz) === 3) {
            setV(g, px + dx, by, cz + dz, PAL.IRON_DARK, 'forged_metal');
          }
        }
      }
    }

    // Brass-capped timber finial
    for (let y = 85; y <= 91; y += 1) {
      const r = y < 87 ? 3.2 : y < 90 ? 2.1 : 1.0;
      for (let dz = -3; dz <= 3; dz += 1) {
        for (let dx = -3; dx <= 3; dx += 1) {
          if (Math.hypot(dx, dz) <= r) {
            setV(g, px + dx, y, cz + dz, y >= 88 ? PAL.BRASS_BRIGHT : PAL.BRASS_MID, 'brass');
          }
        }
      }
    }
  }

  // 2. Clue notice plaque on left post (x = 12, y = 38..49, z = cz + 3..5)
  for (let y = 38; y <= 49; y += 1) {
    for (let dx = -4; dx <= 4; dx += 1) {
      const border = y === 38 || y === 49 || Math.abs(dx) === 4;
      setV(g, 12 + dx, y, cz + 3, border ? PAL.IRON_DARK : PAL.TIMBER_LIGHT, border ? 'forged_metal' : 'timber');
      if (!border && (y === 41 || y === 44 || y === 46) && Math.abs(dx) <= 2) {
        setV(g, 12 + dx, y, cz + 4, PAL.CLOTH_CREAM, 'fabric');
      }
    }
  }

  // 3. Hoist cleat & cord reel control on right post (x = 91, y = 34..42, z = cz + 3..5)
  for (let y = 34; y <= 42; y += 1) {
    setV(g, 91, y, cz + 3, PAL.IRON_DARK, 'forged_metal');
    if (y === 36 || y === 40) {
      for (let dx = -3; dx <= 3; dx += 1) {
        setV(g, 91 + dx, y, cz + 4, PAL.IRON_EDGE, 'forged_metal');
      }
    }
  }
  for (let y = 35; y <= 41; y += 1) {
    setV(g, 89, y, cz + 4, PAL.CORD, 'fabric');
    setV(g, 93, y, cz + 4, PAL.CORD, 'fabric');
  }

  // 4. Diagonal mortised knee braces
  for (let i = 0; i <= 14; i += 1) {
    const lx = 14 + i;
    const rx = 89 - i;
    const by = 56 + i;
    for (let dz = -1; dz <= 1; dz += 1) {
      setV(g, lx, by, cz + dz, PAL.TIMBER_DARK, 'timber');
      setV(g, lx, by + 1, cz + dz, PAL.TIMBER_MID, 'timber');
      setV(g, rx, by, cz + dz, PAL.TIMBER_DARK, 'timber');
      setV(g, rx, by + 1, cz + dz, PAL.TIMBER_MID, 'timber');
    }
  }

  // 5. Overhead arched double timber crossbar
  for (let x = 10; x <= 93; x += 1) {
    const t = (x - 51.5) / 41.5;
    const archY = Math.round(78 - t * t * 10);
    for (let dz = -2; dz <= 2; dz += 1) {
      setV(g, x, archY, cz + dz, PAL.TIMBER_DARK, 'timber');
      setV(g, x, archY + 1, cz + dz, PAL.TIMBER_MID, 'timber');
      setV(g, x, archY + 2, cz + dz, PAL.TIMBER_LIGHT, 'timber');
      setV(g, x, archY - 6, cz + dz, PAL.TIMBER_DARK, 'timber');
      setV(g, x, archY - 5, cz + dz, PAL.TIMBER_MID, 'timber');
    }
    if (x % 12 === 0) {
      for (let y = archY - 4; y <= archY - 1; y += 1) {
        setV(g, x, y, cz, PAL.IRON_DARK, 'forged_metal');
      }
    }
  }

  // 6. Catenary cord & scalloped triangular bunting pennants (7 alternating colors)
  const pennantColors = [PAL.CLOTH_RED, PAL.CLOTH_GOLD, PAL.CLOTH_TEAL, PAL.CLOTH_CREAM];
  const pennantCount = 7;
  const xStart = 16;
  const xEnd = 87;
  const span = xEnd - xStart;

  for (let x = xStart; x <= xEnd; x += 1) {
    const u = (x - xStart) / span;
    const sag = Math.sin(u * Math.PI) * 10;
    const ropeY = Math.round(69 - sag);
    const waveZ = cz + Math.round(Math.sin(u * Math.PI * 2) * 1.2);
    setV(g, x, ropeY, waveZ, PAL.CORD, 'fabric');
    setV(g, x, ropeY + 1, waveZ, PAL.CORD, 'fabric');

    const pFloat = u * pennantCount;
    const pIdx = Math.min(pennantCount - 1, Math.floor(pFloat));
    const localU = pFloat - pIdx;
    const triDepth = Math.round((1 - Math.abs(localU - 0.5) * 2) * 15);
    const pCol = pennantColors[pIdx % pennantColors.length];
    for (let dy = 1; dy <= triDepth; dy += 1) {
      const zOff = waveZ + Math.round(Math.sin((dy / 15) * Math.PI) * 1.1);
      const isEdge = dy >= triDepth - 1;
      setV(g, x, ropeY - dy, zOff, isEdge ? PAL.TRIM_DARK : pCol, 'fabric');
    }
  }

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
    assetId: entryId,
    entryId,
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
    interactionSockets,
    atomicSpec,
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

export default Object.freeze({
  entryId,
  ASSET_ID,
  spec,
  interactionSockets,
  atomicSpec,
  build,
  buildVisual,
});
