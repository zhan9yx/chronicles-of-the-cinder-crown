/**
 * @file src/content/packs/relics_artifacts/music_arts_and_collectibles/standalone/w8_atomic_c11_col_brass_siphon_brewer.js
 * Wave 11 (S2W8D-AN06) standalone micro-voxel prop:
 * `c11_col_brass_siphon_brewer` (pack: `pack_c11_music_arts_and_collectibles`)
 */

import { VoxelCraftGrid } from '../../../../../core/VoxelCraftKernel.js';

export const entryId = 'c11_col_brass_siphon_brewer';
export const ENTRY_ID = entryId;
export const ASSET_ID = entryId;
export const PACK_ID = 'pack_c11_music_arts_and_collectibles';

const VOXEL_SIZE_M = 0.012;
const DIM_X = 64;
const DIM_Y = 58;
const DIM_Z = 40;

const MATERIAL_KEYS = Object.freeze([
  'timber',
  'brass',
  'glass',
  'forged_metal',
  'emissive_rune',
]);

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'siphon_brewer_station',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.48 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.34, z: 0.14 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.48 }) }),
  }),
  Object.freeze({
    id: 'siphon_tray_display',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.24, y: 0, z: 0.48 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.18, y: 0.08, z: 0.12 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.24, y: 0, z: 0.48 }) }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'siphon_brewer_station',
      kind: 'station',
      domain: 'brewing',
      socket: 'siphon_brewer_station',
      at: Object.freeze([0, 0.34, 0.14]),
    }),
    Object.freeze({
      id: 'siphon_tray_display',
      kind: 'display',
      socket: 'siphon_tray_display',
      at: Object.freeze([0.18, 0.08, 0.12]),
      accepts: Object.freeze(['cup', 'tea_cup']),
      clearanceM: Object.freeze([0.22, 0.22, 0.22]),
    }),
  ]),
});
export const ATOMIC_SPEC = atomicSpec;

export const spec = Object.freeze({
  id: entryId,
  packId: PACK_ID,
  name: '黄铜虹吸壶',
  nameEn: 'Balancing Brass Siphon Brewer',
  category: 'prop',
  voxelSizeMeters: VOXEL_SIZE_M,
  gridDims: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
  tags: Object.freeze(['collectible', 'tea', 'coffee', 'brass', 'siphon', 'station', 'display']),
});

const PAL = Object.freeze({
  MAHOG_DARK: 0x3b1f16,
  MAHOG_MID: 0x5c3020,
  MAHOG_LIGHT: 0x7d442e,
  BRASS_DARK: 0x8d6b24,
  BRASS_MID: 0xbe953a,
  BRASS_BRIGHT: 0xe3bf5e,
  IRON_BASE: 0x2f3134,
  GLASS_CLEAR: 0xd9edf2,
  GLASS_TINT: 0x9ec9d4,
  TEA_AMBER: 0xa64e18,
  FLAME_CORE: 0xfff0a0,
  FLAME_OUTER: 0xff8f24,
});

function setV(g, x, y, z, color, mat) {
  const ix = Math.round(x);
  const iy = Math.round(y);
  const iz = Math.round(z);
  if (!g.inBounds(ix, iy, iz)) return;
  g.set(ix, iy, iz, color, mat);
}

function fillSphere(g, cx, cy, cz, r, matFn) {
  const ri = Math.ceil(r);
  for (let dy = -ri; dy <= ri; dy += 1) {
    for (let dz = -ri; dz <= ri; dz += 1) {
      for (let dx = -ri; dx <= ri; dx += 1) {
        const d = Math.hypot(dx, dy, dz);
        if (d <= r) {
          const res = matFn(dx, dy, dz, d / r);
          if (res) setV(g, cx + dx, cy + dy, cz + dz, res[0], res[1]);
        }
      }
    }
  }
}

function buildGrid() {
  const g = new VoxelCraftGrid(DIM_X, DIM_Y, DIM_Z, {
    voxelSizeMeters: VOXEL_SIZE_M,
    materialKeys: MATERIAL_KEYS,
  });

  const cz = 20;

  // 1. Turned mahogany plinth base grounded at y = 0..5
  for (let y = 0; y <= 5; y += 1) {
    const hw = y === 0 ? 27 : y <= 3 ? 25 : 23;
    const hd = y === 0 ? 15 : y <= 3 ? 14 : 12;
    for (let dz = -hd; dz <= hd; dz += 1) {
      for (let dx = -hw; dx <= hw; dx += 1) {
        if (Math.abs(dx) > hw - 3 && Math.abs(dz) > hd - 3) continue;
        const col = y === 0 || y === 5 ? PAL.MAHOG_DARK : y === 4 ? PAL.MAHOG_LIGHT : PAL.MAHOG_MID;
        setV(g, 32 + dx, y, cz + dz, col, 'timber');
      }
    }
  }

  // Brass inlay trim ring around plinth top
  for (let dx = -22; dx <= 22; dx += 1) {
    setV(g, 32 + dx, 5, cz - 11, PAL.BRASS_BRIGHT, 'brass');
    setV(g, 32 + dx, 5, cz + 11, PAL.BRASS_BRIGHT, 'brass');
  }

  // 2. Central brass balancing column & fulcrum yoke (x = 32, y = 6..44)
  for (let y = 6; y <= 44; y += 1) {
    const r = y < 10 ? 3.4 : y === 26 || y === 38 ? 2.6 : 1.7;
    for (let dz = -4; dz <= 4; dz += 1) {
      for (let dx = -4; dx <= 4; dx += 1) {
        if (Math.hypot(dx, dz) <= r) {
          setV(g, 32 + dx, y, cz + dz, r > 2.2 ? PAL.BRASS_BRIGHT : PAL.BRASS_MID, 'brass');
        }
      }
    }
  }

  // Tilting horizontal brass balance beam (x = 12..52, y = 40..42)
  for (let x = 12; x <= 52; x += 1) {
    setV(g, x, 40, cz, PAL.BRASS_DARK, 'brass');
    setV(g, x, 41, cz, PAL.BRASS_BRIGHT, 'brass');
    setV(g, x, 40, cz + 1, PAL.BRASS_MID, 'brass');
  }

  // Counterweight brass sphere on far-right balance arm (x = 52, y = 39)
  fillSphere(g, 52, 39, cz, 3.6, (_dx, dy) => [dy > 0 ? PAL.BRASS_BRIGHT : PAL.BRASS_DARK, 'brass']);

  // 3. Spirit-burner base under left boiler bulb (x = 16, y = 6..13)
  for (let y = 6; y <= 12; y += 1) {
    const r = y === 6 ? 6.2 : y < 11 ? 5.2 : 3.0;
    for (let dz = -7; dz <= 7; dz += 1) {
      for (let dx = -7; dx <= 7; dx += 1) {
        if (Math.hypot(dx, dz) <= r) {
          setV(g, 16 + dx, y, cz + dz, y === 6 ? PAL.IRON_BASE : PAL.BRASS_MID, y === 6 ? 'forged_metal' : 'brass');
        }
      }
    }
  }
  // Small glowing spirit flame under boiler bulb
  setV(g, 16, 13, cz, PAL.FLAME_OUTER, 'emissive_rune');
  setV(g, 16, 14, cz, PAL.FLAME_CORE, 'emissive_rune');
  setV(g, 16, 15, cz, PAL.FLAME_OUTER, 'emissive_rune');

  // 4. Left brass-cradled boiler glass bulb (x = 16, y = 26, r = 8.4)
  fillSphere(g, 16, 26, cz, 8.4, (_dx, dy, _dz, f) => {
    if (f < 0.78) return dy < -1 ? [PAL.TEA_AMBER, 'glass'] : null;
    if (Math.abs(dy) <= 1.2) return [PAL.BRASS_BRIGHT, 'brass'];
    return [dy > 0 ? PAL.GLASS_CLEAR : PAL.GLASS_TINT, 'glass'];
  });
  // Boiler neck & brass cap
  for (let y = 34; y <= 38; y += 1) {
    for (let dz = -3; dz <= 3; dz += 1) {
      for (let dx = -3; dx <= 3; dx += 1) {
        if (Math.hypot(dx, dz) <= 2.6) setV(g, 16 + dx, y, cz + dz, y >= 37 ? PAL.BRASS_BRIGHT : PAL.BRASS_MID, 'brass');
      }
    }
  }

  // 5. Right brewing glass bulb (x = 46, y = 24, r = 7.4) with wooden handle & brass spigot
  fillSphere(g, 46, 24, cz, 7.4, (_dx, dy, _dz, f) => {
    if (f < 0.76) return dy < -2 ? [PAL.TEA_AMBER, 'glass'] : null;
    return [dy > 0 ? PAL.GLASS_CLEAR : PAL.GLASS_TINT, 'glass'];
  });
  // Brass spigot tap at front-right base of brewing bulb
  for (let z = cz + 6; z <= cz + 11; z += 1) {
    setV(g, 46, 19, z, PAL.BRASS_MID, 'brass');
    setV(g, 46, 18, z, PAL.BRASS_DARK, 'brass');
  }
  setV(g, 46, 21, cz + 10, PAL.BRASS_BRIGHT, 'brass');
  // Brass pedestal ring under brewing bulb
  for (let y = 6; y <= 17; y += 1) {
    const r = y < 9 ? 5.6 : 2.1;
    for (let dz = -6; dz <= 6; dz += 1) {
      for (let dx = -6; dx <= 6; dx += 1) {
        if (Math.hypot(dx, dz) <= r) setV(g, 46 + dx, y, cz + dz, y < 9 ? PAL.BRASS_DARK : PAL.BRASS_MID, 'brass');
      }
    }
  }

  // 6. Curved overhead brass siphon tube linking boiler cap (16, 38) to brewer bulb top (46, 31)
  for (let s = 0; s <= 46; s += 1) {
    const t = s / 46;
    const tx = 16 + t * 30;
    const ty = 37 + Math.sin(t * Math.PI) * 16 - t * 6;
    for (let dz = -1; dz <= 1; dz += 1) {
      for (let dy = -1; dy <= 1; dy += 1) {
        if (Math.hypot(dy, dz) <= 1.2) {
          setV(g, tx, ty + dy, cz + dz, dy > 0 ? PAL.BRASS_BRIGHT : PAL.BRASS_DARK, 'brass');
        }
      }
    }
  }

  // Mahogany vertical handle on right side of brewing bulb
  for (let y = 18; y <= 29; y += 1) {
    setV(g, 55, y, cz, PAL.MAHOG_MID, 'timber');
    setV(g, 56, y, cz, PAL.MAHOG_DARK, 'timber');
  }
  for (let x = 52; x <= 55; x += 1) {
    setV(g, x, 28, cz, PAL.BRASS_MID, 'brass');
    setV(g, x, 19, cz, PAL.BRASS_MID, 'brass');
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
    packId: PACK_ID,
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
  ENTRY_ID,
  ASSET_ID,
  PACK_ID,
  spec,
  interactionSockets,
  atomicSpec,
  ATOMIC_SPEC,
  build,
  buildVisual,
});
