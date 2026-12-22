/**
 * @file src/content/packs/settlement_layouts/standalone/w8_atomic_c1_settle_polity_greyharbor_south.js
 * Wave S2W8D-AN04 standalone mastercraft prop:
 * `c1_settle_polity_greyharbor_south` (南洋灰港与自由海商同盟)
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';

export const entryId = 'c1_settle_polity_greyharbor_south';
export const ASSET_ID = entryId;

const VOXEL_SIZE_M = 0.024;
const DIM_X = 72;
const DIM_Y = 72;
const DIM_Z = 52;

const MATERIAL_KEYS = Object.freeze([
  'ashlar',
  'stone',
  'iron',
  'fabric',
  'brass',
]);

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'greyharbor_anchor_clue',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.35, y: 0, z: 0.92 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.32, y: 0.85, z: 0.14 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.35, y: 0, z: 0.92 }) }),
  }),
  Object.freeze({
    id: 'greyharbor_compass_text',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -0.35, y: 0, z: 0.92 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -0.32, y: 0.72, z: 0.34 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -0.35, y: 0, z: 0.92 }) }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'greyharbor_anchor_clue',
      kind: 'clue',
      socket: 'greyharbor_anchor_clue',
      at: Object.freeze([0.32, 0.85, 0.14]),
    }),
    Object.freeze({
      id: 'greyharbor_compass_text',
      kind: 'text',
      socket: 'greyharbor_compass_text',
      at: Object.freeze([-0.32, 0.72, 0.34]),
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '南洋灰港与自由海商同盟',
  nameEn: 'Greyharbor Bollard, Ship Anchor and Compass Plaque',
  category: 'prop',
  voxelSizeMeters: VOXEL_SIZE_M,
  gridDims: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
  tags: Object.freeze(['settlement', 'polity', 'greyharbor', 'anchor', 'bollard', 'clue', 'text']),
});

const PAL = Object.freeze({
  LIME_DARK: 0x6f6e68,
  LIME_MID: 0x8d8b82,
  LIME_LIGHT: 0xaead9f,
  SLATE_PAVING: 0x565a5e,
  IRON_DARK: 0x26292d,
  IRON_MID: 0x3b4046,
  IRON_RUST: 0x644332,
  HEMP_DARK: 0x8e7448,
  HEMP_MID: 0xb59865,
  HEMP_LIGHT: 0xcdb482,
  BRASS_DARK: 0x8c6d28,
  BRASS_MID: 0xbe953e,
  BRASS_BRIGHT: 0xe3bf62,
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

  // 1. Flat irregular weathered limestone quay paving slab grounded at y = 0..4
  for (let y = 0; y <= 4; y += 1) {
    for (let z = 6; z <= 45; z += 1) {
      for (let x = 6; x <= 65; x += 1) {
        if ((x < 10 && z < 10) || (x > 61 && z > 41)) continue;
        if (y === 4 && (x === 6 || x === 65 || z === 6 || z === 45)) continue;
        const seam = (x % 14 === 0 || z % 12 === 0);
        const n = hash3(x >> 1, y, z >> 1);
        const col = seam ? PAL.SLATE_PAVING : n > 0.65 ? PAL.LIME_LIGHT : n > 0.25 ? PAL.LIME_MID : PAL.LIME_DARK;
        setV(g, x, y, z, col, seam ? 'stone' : 'ashlar');
      }
    }
  }

  // 2. Weathered limestone harbor bollard with flared mushroom cap (bx = 22, bz = 24, y = 5..34)
  const bx = 22;
  const bz = 24;
  for (let y = 5; y <= 34; y += 1) {
    let r = 6.2;
    if (y < 9) r = 8.4 - (y - 5) * 0.55;
    else if (y >= 26 && y <= 30) r = 6.2 + (y - 26) * 0.85;
    else if (y > 30) r = 9.2 - (y - 30) * 1.1;
    for (let dz = -10; dz <= 10; dz += 1) {
      for (let dx = -10; dx <= 10; dx += 1) {
        if (Math.hypot(dx, dz) <= r) {
          const n = hash3(bx + dx, y >> 1, bz + dz);
          const col = n > 0.68 ? PAL.LIME_LIGHT : n > 0.28 ? PAL.LIME_MID : PAL.LIME_DARK;
          setV(g, bx + dx, y, bz + dz, col, 'ashlar');
        }
      }
    }
  }

  // 3. Thick coiled hemp hawser wrapped around bollard waist & stacked on quay floor
  for (let wrap = 0; wrap < 4; wrap += 1) {
    const wy = 13 + wrap * 2.8;
    for (let i = 0; i < 48; i += 1) {
      const a = (i / 48) * Math.PI * 2;
      const rx = bx + Math.cos(a) * 7.6;
      const rz = bz + Math.sin(a) * 7.6;
      const col = (i + wrap) % 3 === 0 ? PAL.HEMP_DARK : (i + wrap) % 3 === 1 ? PAL.HEMP_MID : PAL.HEMP_LIGHT;
      for (let oy = 0; oy <= 1; oy += 1) {
        setV(g, rx, wy + oy, rz, col, 'fabric');
        setV(g, rx + Math.cos(a), wy + oy, rz + Math.sin(a), col, 'fabric');
      }
    }
  }
  // Flat deck coil beside bollard
  for (let layer = 0; layer < 2; layer += 1) {
    for (let r = 4.5; r <= 9.5; r += 1.6) {
      for (let i = 0; i < 40; i += 1) {
        const a = (i / 40) * Math.PI * 2;
        setV(g, 20 + Math.cos(a) * r, 5 + layer, 37 + Math.sin(a) * r * 0.72, (i + layer) % 2 === 0 ? PAL.HEMP_MID : PAL.HEMP_DARK, 'fabric');
      }
    }
  }

  // 4. Tall iron Admiralty ship's anchor resting firmly on the flagstone quay pad (ax = 49, az = 24, y = 4..63)
  const ax = 49;
  const az = 24;
  // Main shank tilted slightly back, grounded solidly onto the flagstone quay slab at y = 4
  for (let y = 4; y <= 54; y += 1) {
    const tiltZ = Math.round((y - 4) * -0.1);
    for (let dz = -1; dz <= 1; dz += 1) {
      for (let dx = -1; dx <= 1; dx += 1) {
        const rust = hash3(ax + dx, y, az + dz) > 0.78;
        setV(g, ax + dx, y, az + tiltZ + dz, rust ? PAL.IRON_RUST : dx + dz > 0 ? PAL.IRON_MID : PAL.IRON_DARK, 'iron');
      }
    }
  }
  // Curved anchor crown arms & broad triangular flukes resting flush on quay slab (y = 4)
  for (let s = -22; s <= 22; s += 1) {
    const u = s / 22;
    const armX = ax + u * 15;
    const armY = 4 + u * u * 16;
    for (let dy = 0; dy <= 2; dy += 1) {
      for (let dz = -1; dz <= 1; dz += 1) {
        setV(g, armX, armY + dy, az + dz, dy === 2 ? PAL.IRON_MID : PAL.IRON_DARK, 'iron');
      }
    }
    // Broad fluke palm at each arm tip
    if (Math.abs(u) > 0.72) {
      const palmW = Math.round((1 - Math.abs(u)) * 14) + 1;
      for (let dz = -palmW; dz <= palmW; dz += 1) {
        setV(g, armX, armY + 1, az + dz, PAL.IRON_DARK, 'iron');
        setV(g, armX + Math.sign(u), armY + 2, az + dz, PAL.IRON_MID, 'iron');
      }
    }
  }
  // Heavy iron cross-stock bar near top of shank (y = 45)
  for (let dz = -12; dz <= 12; dz += 1) {
    for (let dy = -1; dy <= 1; dy += 1) {
      setV(g, ax, 45 + dy, az - 4 + dz, dy > 0 ? PAL.IRON_MID : PAL.IRON_DARK, 'iron');
    }
  }
  // Forged anchor ring at crown (y = 54..63)
  for (let i = 0; i < 28; i += 1) {
    const a = (i / 28) * Math.PI * 2;
    const rx = ax + Math.cos(a) * 4.6;
    const ry = 58 + Math.sin(a) * 4.6;
    setV(g, rx, ry, az - 5, PAL.IRON_MID, 'iron');
    setV(g, rx, ry, az - 6, PAL.IRON_DARK, 'iron');
  }

  // 5. Angled brass compass-rose plaque on short iron stanchion (front-left, x = 22, z = 38)
  for (let y = 5; y <= 24; y += 1) {
    setV(g, 22, y, 38, PAL.IRON_DARK, 'iron');
    setV(g, 23, y, 38, PAL.IRON_MID, 'iron');
  }
  for (let dy = -6; dy <= 6; dy += 1) {
    for (let dx = -6; dx <= 6; dx += 1) {
      const d = Math.hypot(dx, dy);
      if (d <= 6.2) {
        const isRim = d > 5.0;
        const isCardinal = Math.abs(dx) <= 0.8 || Math.abs(dy) <= 0.8;
        const isDiag = Math.abs(Math.abs(dx) - Math.abs(dy)) <= 0.8 && d <= 4.6;
        const col = isRim || isCardinal ? PAL.BRASS_BRIGHT : isDiag ? PAL.BRASS_MID : PAL.BRASS_DARK;
        setV(g, 22 + dx, 25 + dy, 39, col, 'brass');
        setV(g, 22 + dx, 25 + dy, 38, PAL.IRON_DARK, 'iron');
      }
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
