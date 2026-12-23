/**
 * @file src/content/packs/cultures/emerald_bough_starlight_sanctum/standalone/w8_atomic_c4_eb_furn_moss_canopy_cradle_daybed.js
 * Wave S2W8D-AN02 standalone mastercraft furnishing:
 * `c4_eb_furn_moss_canopy_cradle_daybed` (藤萝垂幔曲木软垫卧榻)
 */

import { VoxelCraftGrid } from '../../../../../core/VoxelCraftKernel.js';

export const entryId = 'c4_eb_furn_moss_canopy_cradle_daybed';
export const ASSET_ID = entryId;

const VOXEL_SIZE_M = 0.02;
const RES_SCALE = 0.028 / VOXEL_SIZE_M; // 1.4x finer grid
const DIM_X = 112;
const DIM_Y = 118;
const DIM_Z = 74;

const MATERIAL_KEYS = Object.freeze([
  'timber',
  'foliage',
  'silk',
  'fabric',
  'emissive_rune',
  'brass',
]);

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'cradle_rest',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -0.05, y: 0, z: 0.98 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -0.05, y: 0.5, z: 0 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -0.05, y: 0, z: 0.98 }) }),
  }),
  Object.freeze({
    id: 'cradle_seat',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.38, y: 0, z: 0.98 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.38, y: 0.46, z: 0.28 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.38, y: 0, z: 0.98 }) }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'cradle_rest',
      kind: 'rest',
      socket: 'cradle_rest',
      at: Object.freeze([-0.05, 0.5, 0]),
    }),
    Object.freeze({
      id: 'cradle_seat',
      kind: 'seat',
      socket: 'cradle_seat',
      at: Object.freeze([0.38, 0.46, 0.28]),
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '藤萝垂幔曲木软垫卧榻',
  nameEn: 'Moss Canopy Bentwood Cradle Daybed',
  category: 'furnishing',
  voxelSizeMeters: VOXEL_SIZE_M,
  gridDims: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
  tags: Object.freeze(['emerald_bough', 'bentwood', 'cradle', 'daybed', 'moss', 'rest', 'seat']),
});

const PAL = Object.freeze({
  WOOD_DARK: 0x3b3123,
  WOOD_MID: 0x5c4b34,
  WOOD_LIGHT: 0x7c6747,
  BRASS_GOLD: 0xc8a349,
  VELVET_DARK: 0x99b3a7,
  VELVET_MID: 0xbdd2c8,
  VELVET_LIGHT: 0xdfeae4,
  SILK_TRIM: 0xd9e6df,
  MOSS_DEEP: 0x265128,
  MOSS_MID: 0x3c7634,
  MOSS_BRIGHT: 0x5c9b42,
  BLOSSOM_GLOW: 0xbef5ff,
  BLOSSOM_CORE: 0xf0feff,
});

function hash3(x, y, z) {
  let h = (x * 374761393 + y * 668265263 + z * 2147483647) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function setV(g, x, y, z, color, mat) {
  const rx = Math.round(x);
  const ry = Math.round(y);
  const rz = Math.round(z);
  const x0 = Math.floor(rx * RES_SCALE);
  const x1 = Math.max(x0, Math.floor((rx + 1) * RES_SCALE) - 1);
  const y0 = Math.floor(ry * RES_SCALE);
  const y1 = Math.max(y0, Math.floor((ry + 1) * RES_SCALE) - 1);
  const z0 = Math.floor(rz * RES_SCALE);
  const z1 = Math.max(z0, Math.floor((rz + 1) * RES_SCALE) - 1);
  for (let iz = z0; iz <= z1; iz += 1) {
    for (let iy = y0; iy <= y1; iy += 1) {
      for (let ix = x0; ix <= x1; ix += 1) {
        if (g.inBounds(ix, iy, iz)) g.set(ix, iy, iz, color, mat);
      }
    }
  }
}

function buildGrid() {
  const g = new VoxelCraftGrid(DIM_X, DIM_Y, DIM_Z, {
    voxelSizeMeters: VOXEL_SIZE_M,
    materialKeys: MATERIAL_KEYS,
  });

  const cx = 40;
  const cz = 26;

  // 1. Sculpted bentwood curved rocker legs grounded at y = 0..8
  for (const lz of [11, 41]) {
    for (let x = 14; x <= 66; x += 1) {
      const u = (x - cx) / 26;
      const ry = Math.round(u * u * 5.2);
      for (let dz = -1; dz <= 1; dz += 1) {
        setV(g, x, ry, lz + dz, PAL.WOOD_DARK, 'timber');
        setV(g, x, ry + 1, lz + dz, PAL.WOOD_MID, 'timber');
        setV(g, x, ry + 2, lz + dz, PAL.WOOD_LIGHT, 'timber');
      }
    }
    // Vertical carved riser struts joining rockers to cradle deck
    for (const sx of [20, 40, 60]) {
      const u = (sx - cx) / 26;
      const startY = Math.round(u * u * 5.2) + 2;
      for (let y = startY; y <= 13; y += 1) {
        for (let dx = -1; dx <= 1; dx += 1) {
          setV(g, sx + dx, y, lz, PAL.WOOD_MID, 'timber');
          setV(g, sx + dx, y, lz + (lz < cz ? 1 : -1), PAL.WOOD_DARK, 'timber');
        }
      }
    }
  }

  // 2. Oval scalloped bentwood cradle shell (y = 11..19)
  for (let z = 8; z <= 44; z += 1) {
    for (let x = 9; x <= 71; x += 1) {
      const dx = (x - cx) / 30.5;
      const dz = (z - cz) / 17.5;
      const d = Math.hypot(dx, dz);
      if (d > 1.0) continue;
      if (d >= 0.86) {
        const rimH = 15 + Math.round((1 - Math.abs(dx)) * 2 + (dz < 0 ? 3 : 0));
        for (let y = 11; y <= rimH; y += 1) {
          const isBrass = y === 14 && (x + z) % 8 === 0;
          setV(g, x, y, z, isBrass ? PAL.BRASS_GOLD : y === rimH ? PAL.WOOD_LIGHT : PAL.WOOD_MID, isBrass ? 'brass' : 'timber');
        }
      } else {
        setV(g, x, 11, z, PAL.WOOD_DARK, 'timber');
        setV(g, x, 12, z, PAL.WOOD_MID, 'timber');
      }
    }
  }

  // 3. Pale velvet tufted mattress & back cushion (y = 13..18)
  for (let z = 11; z <= 41; z += 1) {
    for (let x = 13; x <= 67; x += 1) {
      const dx = (x - cx) / 27.0;
      const dz = (z - cz) / 14.8;
      const d = Math.hypot(dx, dz);
      if (d > 1.0) continue;
      const dome = Math.round((1 - d * d) * 2.2);
      const tuft = (x % 8 === 0 && z % 8 === 0) ? -1 : 0;
      const topY = 16 + dome + tuft;
      for (let y = 13; y <= topY; y += 1) {
        const isEdge = d > 0.88;
        const col = isEdge ? PAL.VELVET_DARK : y === topY ? PAL.VELVET_LIGHT : PAL.VELVET_MID;
        setV(g, x, y, z, col, y === topY ? 'silk' : 'fabric');
      }
    }
  }

  // Curved back & side bolster cushions
  for (let x = 17; x <= 32; x += 1) {
    const u = (x - 24.5) / 7.5;
    const h = Math.round(23 - u * u * 3);
    for (let z = 14; z <= 38; z += 1) {
      const v = (z - cz) / 12.0;
      if (Math.abs(v) > 1) continue;
      const top = h - Math.round(v * v * 2);
      for (let y = 17; y <= top; y += 1) {
        setV(g, x, y, z, y === top ? PAL.VELVET_LIGHT : PAL.SILK_TRIM, 'silk');
      }
    }
  }

  // 4. Sweeping tall arched bentwood elven canopy ribs (rising from back & ends to y = 78)
  const ribSpecs = [
    { zBase: 10, zPeak: 14, peakY: 77 },
    { zBase: 14, zPeak: 22, peakY: 79 },
    { zBase: 12, zPeak: 30, peakY: 73 },
  ];
  for (const rs of ribSpecs) {
    for (let s = 0; s <= 90; s += 1) {
      const t = s / 90;
      const angle = t * Math.PI;
      const rx = cx + Math.cos(angle) * 30.5;
      const ry = 14 + Math.sin(angle) * (rs.peakY - 14);
      const rz = rs.zBase + Math.sin(angle) * (rs.zPeak - rs.zBase);
      for (let ox = -1; ox <= 1; ox += 1) {
        for (let oy = -1; oy <= 0; oy += 1) {
          setV(g, rx + ox, ry + oy, rz, oy === 0 ? PAL.WOOD_LIGHT : PAL.WOOD_DARK, 'timber');
        }
      }
    }
  }

  // Transverse connecting bough rails across canopy crown
  for (let x = 18; x <= 62; x += 2) {
    const u = (x - cx) / 22;
    const crownY = Math.round(77 - u * u * 18);
    for (let z = 13; z <= 28; z += 1) {
      if ((x + z) % 7 === 0) {
        setV(g, x, crownY, z, PAL.WOOD_MID, 'timber');
      }
    }
  }

  // 5. Lush moss canopy cap, trailing hanging moss vines & glowing starlight blossoms
  for (let s = 0; s <= 80; s += 1) {
    const t = s / 80;
    const angle = 0.25 + t * (Math.PI - 0.5);
    const rx = Math.round(cx + Math.cos(angle) * 30.5);
    const ry = Math.round(14 + Math.sin(angle) * 63);
    const rz = Math.round(14 + Math.sin(angle) * 14);

    // Moss cap clusters along upper arch
    for (let dz = -5; dz <= 6; dz += 1) {
      for (let dx = -2; dx <= 2; dx += 1) {
        const n = hash3(rx + dx, ry, rz + dz);
        if (n > 0.35) {
          const col = n > 0.78 ? PAL.MOSS_BRIGHT : n > 0.52 ? PAL.MOSS_MID : PAL.MOSS_DEEP;
          setV(g, rx + dx, ry + 1, rz + dz, col, 'foliage');
          if (n > 0.65) setV(g, rx + dx, ry + 2, rz + dz, PAL.MOSS_BRIGHT, 'foliage');
        }
      }
    }

    // Hanging moss vine tendrils
    if (s % 5 === 0) {
      const vineLen = 14 + Math.round(hash3(rx, 7, rz) * 20);
      for (let vy = 0; vy < vineLen; vy += 1) {
        const sway = Math.round(Math.sin(vy * 0.35 + s) * 1.1);
        const col = vy > vineLen - 4 ? PAL.MOSS_BRIGHT : vy % 3 === 0 ? PAL.MOSS_DEEP : PAL.MOSS_MID;
        setV(g, rx + sway, ry - vy, rz - 1, col, 'foliage');
      }
      // Starlight blossom at vine tip
      const tipY = ry - vineLen;
      if (tipY > 22) {
        setV(g, rx, tipY, rz - 1, PAL.BLOSSOM_GLOW, 'emissive_rune');
        setV(g, rx, tipY - 1, rz - 1, PAL.BLOSSOM_CORE, 'emissive_rune');
      }
    }
  }

  // Crown starlight blossom accents
  for (const bx of [26, 40, 54]) {
    const u = (bx - cx) / 22;
    const by = Math.round(77 - u * u * 18) + 2;
    setV(g, bx, by, 24, PAL.BLOSSOM_CORE, 'emissive_rune');
    setV(g, bx + 1, by, 24, PAL.BLOSSOM_GLOW, 'emissive_rune');
    setV(g, bx - 1, by, 24, PAL.BLOSSOM_GLOW, 'emissive_rune');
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
