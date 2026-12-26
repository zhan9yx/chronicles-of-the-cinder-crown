/**
 * @file src/content/packs/furnishings/standalone/w8_atomic_c5_furn_corner_terracotta_fern_candelabrum.js
 * Wave S2W8D-AN01 standalone mastercraft furnishing:
 * `c5_furn_corner_terracotta_fern_candelabrum` (墙角陶瓮翠蕨盆栽与三枝黄铜烛台组)
 * Tag: A-LIGHT-PORT
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';

export const entryId = 'c5_furn_corner_terracotta_fern_candelabrum';
export const ASSET_ID = entryId;

const VOXEL_SIZE_M = 0.02;
const DIM_X = 60;
const DIM_Y = 80;
const DIM_Z = 44;

const MATERIAL_KEYS = Object.freeze([
  'ceramic',
  'foliage',
  'brass',
  'glaze',
  'emissive_lamp',
  'stone',
]);

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'candelabrum_light',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.28, y: 0, z: 0.58 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.28, y: 1.38, z: 0 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.28, y: 0, z: 0.58 }) }),
  }),
  Object.freeze({
    id: 'urn_rim_surface',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.02, y: 0, z: 0.62 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.02, y: 0.1, z: 0.2 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.02, y: 0, z: 0.62 }) }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'candelabrum_light',
      kind: 'light',
      socket: 'candelabrum_light',
      at: Object.freeze([0.28, 1.38, 0]),
    }),
    Object.freeze({
      id: 'urn_rim_surface',
      kind: 'surface',
      socket: 'urn_rim_surface',
      at: Object.freeze([0.02, 0.1, 0.2]),
      accepts: Object.freeze(['candle', 'charm', 'jade', 'pendant', 'ring_box', 'incense_burner', 'lantern_small']),
      clearanceM: Object.freeze([0.26, 0.26, 0.26]),
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '墙角陶瓮翠蕨盆栽与三枝黄铜烛台组',
  nameEn: 'Corner Terracotta Fern Urn and Three-Branch Brass Candelabrum',
  category: 'furnishing',
  voxelSizeMeters: VOXEL_SIZE_M,
  gridDims: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
  tags: Object.freeze(['corner', 'terracotta', 'fern', 'candelabrum', 'light', 'A-LIGHT-PORT']),
});

const PAL = Object.freeze({
  TERRA_DARK: 0x8f432b,
  TERRA_MID: 0xb45b3d,
  TERRA_LIGHT: 0xcf7352,
  TERRA_RIM: 0x9f4e34,
  SOIL_DARK: 0x3b2a1e,
  SOIL_MID: 0x4d3726,
  FERN_DEEP: 0x224a24,
  FERN_MID: 0x346f32,
  FERN_BRIGHT: 0x4e9141,
  FERN_TIP: 0x73ad54,
  STEM_DARK: 0x2a5325,
  BRASS_DARK: 0x8a6b28,
  BRASS_MID: 0xb9923d,
  BRASS_BRIGHT: 0xdcb85e,
  STONE_DARK: 0x4f5358,
  STONE_MID: 0x676b70,
  STONE_LIGHT: 0x80858b,
  WAX_BODY: 0xefe3c8,
  WAX_SHADE: 0xdac9a6,
  FLAME_CORE: 0xfff3b0,
  FLAME_OUTER: 0xffa834,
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

function urnRadius(y) {
  if (y < 2) return 7.2;
  if (y < 6) return 6.4 + (y - 2) * 0.45;
  if (y < 20) return 8.2 + Math.sin(((y - 6) / 14) * Math.PI) * 3.1;
  if (y < 26) return 8.2 - (y - 20) * 0.22;
  if (y < 30) return 6.9 + (y - 26) * 0.62;
  return 9.1;
}

function buildGrid(lodLevel = 0) {
  const g = new VoxelCraftGrid(DIM_X, DIM_Y, DIM_Z, {
    voxelSizeMeters: VOXEL_SIZE_M,
    materialKeys: MATERIAL_KEYS,
  });

  // 1. Stone corner plinth pads grounded at y = 0
  const ux = 18;
  const uz = 22;
  const cx = 44;
  const cz = 22;

  for (let y = 0; y <= 1; y += 1) {
    for (let dz = -10; dz <= 10; dz += 1) {
      for (let dx = -10; dx <= 10; dx += 1) {
        if (Math.hypot(dx, dz) <= 9.8 - y * 0.4) {
          const n = hash3(ux + dx, y, uz + dz);
          setV(g, ux + dx, y, uz + dz, n > 0.6 ? PAL.STONE_LIGHT : n > 0.25 ? PAL.STONE_MID : PAL.STONE_DARK, 'stone');
        }
      }
    }
  }

  // 2. Terracotta urn (y = 2..31) with ribbed belly & rolled lip rim
  for (let y = 2; y <= 31; y += 1) {
    const rOut = urnRadius(y);
    const rIn = y >= 24 ? rOut - 1.9 : 0;
    const isBand = y === 12 || y === 19 || y >= 28;
    for (let dz = -13; dz <= 13; dz += 1) {
      for (let dx = -13; dx <= 13; dx += 1) {
        const d = Math.hypot(dx, dz);
        if (d > rOut) continue;
        if (y >= 24 && d < rIn) {
          if (y <= 27) {
            const n = hash3(ux + dx, y, uz + dz);
            setV(g, ux + dx, y, uz + dz, n > 0.5 ? PAL.SOIL_MID : PAL.SOIL_DARK, 'stone');
          }
          continue;
        }
        const n = hash3(ux + dx, y >> 1, uz + dz);
        let col = isBand ? PAL.TERRA_RIM : n > 0.68 ? PAL.TERRA_LIGHT : n > 0.28 ? PAL.TERRA_MID : PAL.TERRA_DARK;
        if (y === 31 && d >= rIn && d <= rOut) col = PAL.TERRA_LIGHT;
        setV(g, ux + dx, y, uz + dz, col, 'ceramic');
      }
    }
  }

  // 3. Arching fern fronds erupting from soil center (ux, 27, uz)
  const frondCount = 9;
  for (let i = 0; i < frondCount; i += 1) {
    const angle = (i / frondCount) * Math.PI * 2 + (i % 2) * 0.14;
    const reach = 11.5 + (i % 3) * 2.8;
    const peakH = 14 + (i % 3) * 4.2;
    const steps = 28;
    const cosA = Math.cos(angle);
    const sinA = Math.sin(angle);
    const perpX = -sinA;
    const perpZ = cosA;

    for (let s = 0; s <= steps; s += 1) {
      const t = s / steps;
      const dist = t * reach;
      const fx = ux + cosA * dist;
      const fz = uz + sinA * dist;
      const fy = 27.2 + Math.sin(t * Math.PI * 0.78) * peakH - t * t * (6.2 + (i % 2) * 2.0);
      setV(g, fx, fy, fz, PAL.STEM_DARK, 'foliage');
      setV(g, fx, fy + 0.7, fz, t > 0.65 ? PAL.FERN_TIP : PAL.FERN_MID, 'foliage');

      if (t > 0.18 && t < 0.96) {
        const pinnaLen = Math.sin(t * Math.PI) * 3.4 + 0.8;
        const pCol = t > 0.72 ? PAL.FERN_TIP : t > 0.4 ? PAL.FERN_BRIGHT : PAL.FERN_MID;
        for (let p = 1; p <= Math.ceil(pinnaLen); p += 1) {
          const drop = p * 0.35;
          setV(g, fx + perpX * p, fy - drop, fz + perpZ * p, p > 2 ? PAL.FERN_DEEP : pCol, 'foliage');
          setV(g, fx - perpX * p, fy - drop, fz - perpZ * p, p > 2 ? PAL.FERN_DEEP : pCol, 'foliage');
        }
      }
    }
  }
  // Inner fiddlehead crown
  for (let c = 0; c < 4; c += 1) {
    const a = (c / 4) * Math.PI * 2 + 0.4;
    for (let h = 0; h <= 7; h += 1) {
      const r = 1.4 + Math.sin((h / 7) * Math.PI) * 1.4;
      setV(g, ux + Math.cos(a) * r, 27 + h, uz + Math.sin(a) * r, h > 4 ? PAL.FERN_TIP : PAL.FERN_BRIGHT, 'foliage');
    }
  }

  // 4. Small ceramic charm/candle tray for the surface port (x = 31, y = 0..4, z = 32)
  const tx = 31;
  const tz = 32;
  for (let dz = -4; dz <= 4; dz += 1) {
    for (let dx = -4; dx <= 4; dx += 1) {
      const d = Math.hypot(dx, dz);
      if (d <= 4.3) {
        setV(g, tx + dx, 0, tz + dz, PAL.STONE_DARK, 'stone');
        setV(g, tx + dx, 1, tz + dz, d > 3.2 ? PAL.TERRA_LIGHT : PAL.TERRA_MID, 'ceramic');
        if (d > 3.2) setV(g, tx + dx, 2, tz + dz, PAL.TERRA_DARK, 'ceramic');
      }
    }
  }

  // 5. Three-branch brass floor candelabrum (cx = 44, cz = 22, y = 0..72)
  // Weighted octagonal stepped base
  for (let y = 0; y <= 6; y += 1) {
    const r = y < 2 ? 7.8 : y < 4 ? 6.2 - (y - 2) * 0.6 : 4.2 - (y - 4) * 0.9;
    for (let dz = -8; dz <= 8; dz += 1) {
      for (let dx = -8; dx <= 8; dx += 1) {
        const od = Math.max(Math.abs(dx), Math.abs(dz), (Math.abs(dx) + Math.abs(dz)) * 0.72);
        if (od <= r) {
          const col = y === 0 || y === 3 ? PAL.BRASS_DARK : od > r - 1.1 ? PAL.BRASS_BRIGHT : PAL.BRASS_MID;
          setV(g, cx + dx, y, cz + dz, col, 'brass');
        }
      }
    }
  }

  // Turned baluster shaft with decorative knops
  for (let y = 7; y <= 55; y += 1) {
    let r = 1.45;
    if (Math.abs(y - 18) <= 2 || Math.abs(y - 34) <= 2 || Math.abs(y - 48) <= 2) {
      r = 2.6 - Math.abs(((y + 2) % 16) - 2) * 0.25;
    } else if (y === 55) {
      r = 2.2;
    }
    for (let dz = -3; dz <= 3; dz += 1) {
      for (let dx = -3; dx <= 3; dx += 1) {
        if (Math.hypot(dx, dz) <= r) {
          const col = r > 2.0 ? PAL.BRASS_BRIGHT : dx + dz > 0 ? PAL.BRASS_MID : PAL.BRASS_DARK;
          setV(g, cx + dx, y, cz + dz, col, 'brass');
        }
      }
    }
  }

  // Scrolled left & right brass arms (branching from y = 44 to bobeche cups at x = cx +/- 10, y = 55)
  for (const side of [-1, 1]) {
    for (let s = 0; s <= 24; s += 1) {
      const t = s / 24;
      const ax = cx + side * t * 10.2;
      const ay = 45 - Math.sin(t * Math.PI * 0.85) * 4.2 + t * t * 10.2;
      for (let oy = -1; oy <= 0; oy += 1) {
        for (let oz = -1; oz <= 0; oz += 1) {
          setV(g, ax, ay + oy, cz + oz, oy === 0 ? PAL.BRASS_BRIGHT : PAL.BRASS_MID, 'brass');
        }
      }
    }
  }

  // Three bobeche cups, beeswax pillar candles, and emissive flames
  const candleSpecs = [
    { x: cx - 10, yCup: 55, candleH: 8 },
    { x: cx, yCup: 56, candleH: 11 },
    { x: cx + 10, yCup: 55, candleH: 8 },
  ];
  for (const cs of candleSpecs) {
    // Drip saucer cup
    for (let dz = -3; dz <= 3; dz += 1) {
      for (let dx = -3; dx <= 3; dx += 1) {
        const d = Math.hypot(dx, dz);
        if (d <= 3.1) setV(g, cs.x + dx, cs.yCup, cz + dz, d > 2.2 ? PAL.BRASS_BRIGHT : PAL.BRASS_DARK, 'brass');
        if (d > 2.2 && d <= 3.2) setV(g, cs.x + dx, cs.yCup + 1, cz + dz, PAL.BRASS_MID, 'brass');
      }
    }
    // Wax pillar
    for (let h = 1; h <= cs.candleH; h += 1) {
      for (let dz = -1; dz <= 1; dz += 1) {
        for (let dx = -1; dx <= 1; dx += 1) {
          if (Math.hypot(dx, dz) <= 1.45) {
            setV(g, cs.x + dx, cs.yCup + h, cz + dz, dx === 0 && dz === 0 ? PAL.WAX_BODY : PAL.WAX_SHADE, 'glaze');
          }
        }
      }
    }
    // Emissive flame
    const fy = cs.yCup + cs.candleH + 1;
    setV(g, cs.x, fy, cz, PAL.FLAME_OUTER, 'emissive_lamp');
    setV(g, cs.x, fy + 1, cz, PAL.FLAME_CORE, 'emissive_lamp');
    setV(g, cs.x, fy + 2, cz, PAL.FLAME_OUTER, 'emissive_lamp');
    setV(g, cs.x + 1, fy + 1, cz, PAL.FLAME_OUTER, 'emissive_lamp');
    setV(g, cs.x - 1, fy + 1, cz, PAL.FLAME_OUTER, 'emissive_lamp');
  }

  return lodLevel >= 1 ? g.downsample(2) : g;
}

function buildHandle(idOrOpts = {}, maybeOpts) {
  const opts = (typeof idOrOpts === 'string' ? maybeOpts : idOrOpts) || {};
  const lod = opts.lodLevel ?? opts.lod ?? 0;
  const rawGrid = buildGrid(0);
  opts.inspectGrid?.(rawGrid, 'root');
  const meshGrid = lod >= 1 ? rawGrid.downsample(2) : rawGrid;
  const mesh = meshGrid.meshWithBakedAO();
  const s = mesh.stats || {};
  const handle = {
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
  return handle;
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
