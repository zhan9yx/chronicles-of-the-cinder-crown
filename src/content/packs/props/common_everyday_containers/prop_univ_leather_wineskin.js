// Pitch-Lined Wineskin (prop_univ_leather_wineskin)
// Rule #9 dry-shell curved crescent goatskin wineskin (0 static wine voxels).
// Uses canonical solid 'glaze' for glossy black pitch seal bands (never fluid key 'oil').
import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'prop_univ_leather_wineskin';
export const VOXEL_SIZE = 0.008;
export const defaultRecipe = 'cheap_table_wine';

const VS = VOXEL_SIZE;
const GX = 36;
const GY = 32;
const GZ = 28;
const CZ = 14;

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'primary_cavity',
    shape: 'pouch',
    closedShell: true,
    initialMass: 0,
    initialVolumeLiters: 0,
    capacity_ml: 1100,
    rim_y: +(27 * VS).toFixed(4),
    min: Object.freeze([-0.096, 0.016, -0.056]),
    max: Object.freeze([0.096, +(24 * VS).toFixed(4), 0.056]),
    defaultRecipe,
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['prop', 'common_everyday', 'travel_water_gear']),
    mounts: Object.freeze(['hand_r', 'surface', 'belt']),
  }),
});

export const furnishingMeta = Object.freeze({
  id: ITEM_ID,
  category: 'prop',
  placement: 'floor',
  footprintM: Object.freeze([+(GX * VS).toFixed(4), +(GZ * VS).toFixed(4)]),
  heightM: +(GY * VS).toFixed(4),
  interactionSockets: Object.freeze([]),
  dryShell: true,
  dryShellOnly: true,
  initialVolumeLiters: 0,
  defaultRecipe,
  fluidContainers,
});

function h3(x, y, z, seed = 67) {
  let h = (x * 374761393 + y * 668265263 + z * 2147483647 + seed * 1274126177) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function rgbVar(base, x, y, z, spread, seed = 71) {
  const n = Math.round((h3(x, y, z, seed) - 0.5) * 2 * spread);
  const r = Math.max(0, Math.min(255, ((base >> 16) & 255) + n));
  const g = Math.max(0, Math.min(255, ((base >> 8) & 255) + Math.round(n * 0.9)));
  const b = Math.max(0, Math.min(255, (base & 255) + Math.round(n * 0.85)));
  return (r << 16) | (g << 8) | b;
}

function downsample2x(src) {
  const dw = Math.ceil(src.dimX / 2);
  const dh = Math.ceil(src.dimY / 2);
  const dd = Math.ceil(src.dimZ / 2);
  const dg = grid(dw, dh, dd, src.voxelSizeMeters * 2);
  for (let y = 0; y < dh; y += 1) {
    for (let z = 0; z < dd; z += 1) {
      for (let x = 0; x < dw; x += 1) {
        let pickHex = 0;
        let pickKey = 'fur';
        let best = -1;
        for (let oy = 0; oy < 2; oy += 1) {
          const sy = y * 2 + oy;
          if (sy >= src.dimY) continue;
          for (let oz = 0; oz < 2; oz += 1) {
            const sz = z * 2 + oz;
            if (sz >= src.dimZ) continue;
            for (let ox = 0; ox < 2; ox += 1) {
              const sx = x * 2 + ox;
              if (sx >= src.dimX) continue;
              const c = src.get(sx, sy, sz);
              if (!c) continue;
              const hex = c & 0xffffff;
              if (!hex) continue;
              const key = src.materialKeys[(c >>> 24) - 1] || 'fur';
              const score = (y === 0 ? 2 - oy : oy + 1) + (key === 'timber' ? 2 : 0) + (key === 'glaze' ? 1 : 0);
              if (score > best) {
                best = score;
                pickHex = hex;
                pickKey = key;
              }
            }
          }
        }
        if (pickHex) dg.set(x, y, z, pickHex, pickKey);
      }
    }
  }
  return dg;
}

function buildWineskinGrid() {
  const g = grid(GX, GY, GZ, VS);

  const hideEspresso = 0x613b29;
  const hideMahogany = 0x7b4c34;
  const hideDark = 0x462a1d;
  const pitchBlack = 0x1e1a18;
  const pitchSheen = 0x322b26;
  const woodSpout = 0x9b6e40;
  const woodDark = 0x6b4725;

  // 1. Curved crescent/horn-shaped goatskin body (distinct from teardrop waterskin).
  const STEPS = 52;
  const spine = [];
  for (let i = 0; i <= STEPS; i += 1) {
    const t = i / STEPS;
    // Sweeping J/crescent arc from thick heel on left (-X) down along floor (y~6) up to spout horn (+X).
    const cx = 8 + t * 18.5;
    const cy = 6.2 + Math.pow(t, 1.85) * 16.5 - Math.sin(t * Math.PI) * 2.2;
    const ry = 7.4 * (1 - 0.62 * t) + 1.2;
    const rz = 5.8 * (1 - 0.6 * t) + 0.9;
    spine.push({ t, cx, cy, ry, rz });
  }

  // Outer suede leather shell pass (clean fur inside d <= 1.0).
  for (let s = 0; s < spine.length; s += 1) {
    const { t, cx, cy, ry, rz } = spine[s];
    const x0 = Math.max(1, Math.floor(cx - ry - 1));
    const x1 = Math.min(GX - 2, Math.ceil(cx + ry + 1));
    const y0 = Math.max(0, Math.floor(cy - ry - 1));
    const y1 = Math.min(GY - 2, Math.ceil(cy + ry + 1));
    const z0 = Math.max(1, Math.floor(CZ - rz - 1));
    const z1 = Math.min(GZ - 2, Math.ceil(CZ + rz + 1));

    for (let y = y0; y <= y1; y += 1) {
      for (let z = z0; z <= z1; z += 1) {
        for (let x = x0; x <= x1; x += 1) {
          const dx = (x - cx) / (ry * 0.95);
          const dy = (y - cy) / ry;
          const dz = (z - CZ) / rz;
          const d = Math.hypot(dx, dy, dz);
          if (d > 1.0) continue;

          const wave = Math.sin(t * 24 + dz * 2.5);
          const col = wave > 0.45 ? hideMahogany : (wave < -0.4 ? hideDark : hideEspresso);
          g.set(x, y, z, rgbVar(col, x, y, z, 11, 89), 'fur');
        }
      }
    }
  }

  // Grounding cradle patch at belly lowest contact so minY === 0 cleanly.
  for (let z = CZ - 4; z <= CZ + 4; z += 1) {
    for (let x = 8; x <= 20; x += 1) {
      if (g.get(x, 1, z) || g.get(x, 2, z)) {
        g.set(x, 0, z, rgbVar(pitchBlack, x, 0, z, 8, 97), 'glaze');
      }
    }
  }

  // Additive 3D relief pass: raised (+1 voxel proud) glossy black pitch seal collars & narrow bottom seam welt.
  const hasFurNeighbor = (x, y, z) => {
    for (const [ox, oy, oz] of [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]]) {
      const nx = x + ox, ny = y + oy, nz = z + oz;
      if (!g.inBounds(nx, ny, nz)) continue;
      const c = g.get(nx, ny, nz);
      if (c && g.materialKeys[(c >>> 24) - 1] === 'fur') return true;
    }
    return false;
  };
  // Assign each empty outer shell-adjacent voxel to its nearest spine station so collars stay razor crisp.
  const pitchRelief = [];
  for (let y = 0; y < GY; y += 1) {
    for (let z = 0; z < GZ; z += 1) {
      for (let x = 0; x < GX; x += 1) {
        if (g.get(x, y, z)) continue;
        if (!hasFurNeighbor(x, y, z)) continue;
        let bestS = spine[0];
        let bestD2 = Infinity;
        for (let s = 0; s < spine.length; s += 1) {
          const st = spine[s];
          const dx = x - st.cx;
          const dy = y - st.cy;
          const d2 = dx * dx + dy * dy;
          if (d2 < bestD2) {
            bestD2 = d2;
            bestS = st;
          }
        }
        const { t, cy, ry } = bestS;
        const isPitchBand = Math.abs(t - 0.25) < 0.036 || Math.abs(t - 0.62) < 0.038 || t > 0.90 || t < 0.055;
        const isPitchSeam = Math.abs(z - CZ) <= 0.6 && y < cy - ry * 0.45;
        if (isPitchBand || isPitchSeam) {
          pitchRelief.push([x, y, z]);
        }
      }
    }
  }
  for (const [x, y, z] of pitchRelief) {
    const sheen = ((x + y + z) & 1) === 0;
    g.set(x, y, z, rgbVar(sheen ? pitchSheen : pitchBlack, x, y, z, 9, 83), 'glaze');
  }

  // Carve hollow curved interior cavity strictly inside the horn spine (0 static wine voxels).
  for (let s = 4; s < spine.length - 5; s += 1) {
    const { cx, cy, ry, rz } = spine[s];
    const rYIn = Math.max(0.8, ry - 2.2);
    const rZIn = Math.max(0.8, rz - 2.1);
    for (let y = Math.max(2, Math.floor(cy - rYIn)); y <= Math.ceil(cy + rYIn); y += 1) {
      for (let z = Math.max(3, Math.floor(CZ - rZIn)); z <= Math.ceil(CZ + rZIn); z += 1) {
        for (let x = Math.max(3, Math.floor(cx - rYIn)); x <= Math.ceil(cx + rYIn); x += 1) {
          const d = Math.hypot((x - cx) / rYIn, (y - cy) / rYIn, (z - CZ) / rZIn);
          if (d < 0.98) {
            g.set(x, y, z, 0, 'fur');
          }
        }
      }
    }
  }

  // 2. Tapered turned wooden drinking spout projecting from upper horn tip (timber).
  const tip = spine[spine.length - 1];
  for (let i = 0; i <= 6; i += 1) {
    const sx = tip.cx + i * 0.72;
    const sy = tip.cy + i * 0.95;
    const r = i === 0 ? 2.4 : (i >= 5 ? 1.5 : 1.9 - i * 0.08);
    for (let y = Math.floor(sy - r); y <= Math.ceil(sy + r); y += 1) {
      for (let z = Math.floor(CZ - r); z <= Math.ceil(CZ + r); z += 1) {
        for (let x = Math.floor(sx - r); x <= Math.ceil(sx + r); x += 1) {
          if (x < 0 || x >= GX || y < 0 || y >= GY || z < 0 || z >= GZ) continue;
          const d = Math.hypot(x - sx, y - sy, z - CZ);
          if (d > r) continue;
          g.set(x, y, z, rgbVar(i >= 5 ? woodSpout : woodDark, x, y, z, 11, 101), 'timber');
        }
      }
    }
  }

  // 3. Turned wooden heel toggle/stopper boss on the thick left lower end (timber).
  const heel = spine[0];
  for (let i = 0; i <= 3; i += 1) {
    const hx = Math.round(heel.cx - 4 - i * 0.9);
    const hy = Math.round(heel.cy + 1 + i * 0.2);
    const r = i === 3 ? 2.3 : 1.7;
    for (let y = hy - 3; y <= hy + 3; y += 1) {
      for (let z = CZ - 3; z <= CZ + 3; z += 1) {
        if (hx < 0 || hx >= GX || y < 0 || y >= GY || z < 0 || z >= GZ) continue;
        if (Math.hypot(y - hy, z - CZ) > r) continue;
        g.set(hx, y, z, rgbVar(i === 3 ? woodSpout : woodDark, hx, y, z, 11, 103), 'timber');
      }
    }
  }

  g.pruneFloatingVoxels?.();
  return g;
}

export function build(id = ITEM_ID, ctx = {}) {
  if (id && typeof id === 'object') {
    ctx = id;
    id = ITEM_ID;
  }
  const isLod1 = (ctx?.lodLevel ?? ctx?.lod ?? 0) >= 1;
  const g = buildWineskinGrid();
  const target = isLod1 ? downsample2x(g) : g;
  const finishCtx = isLod1 ? { ...ctx, lodLevel: 0, lod: 0 } : ctx;
  const handle = finish(id || ITEM_ID, target, finishCtx, {
    atomicSpec,
    furnishingMeta,
    groundOffsetY: 0,
    dryShell: true,
    dryShellOnly: true,
    initialVolumeLiters: 0,
    defaultRecipe,
    fluidContainers,
  });
  handle.atomicSpec = atomicSpec;
  handle.furnishingMeta = furnishingMeta;
  handle.groundOffsetY = 0;
  handle.dryShell = true;
  handle.dryShellOnly = true;
  handle.initialVolumeLiters = 0;
  handle.defaultRecipe = defaultRecipe;
  handle.fluidContainers = fluidContainers;
  return handle;
}

export function buildVisual(ctx = {}) {
  return build(ITEM_ID, ctx);
}

export function createInstance(ctx = {}) {
  return buildVisual(ctx);
}

export const entry = Object.freeze({
  id: ITEM_ID,
  itemId: ITEM_ID,
  packId: 'pack_props_common_everyday_containers',
  category: 'prop',
  subKind: 'travel_water_gear',
  name: '黑漆酒囊皮袋',
  nameEn: 'Pitch-Lined Wineskin',
  everydayStarterTier: 'common_everyday',
  voxelSizeMeters: VOXEL_SIZE,
  groundOffsetY: 0,
  dryShell: true,
  dryShellOnly: true,
  initialVolumeLiters: 0,
  defaultRecipe,
  fluidContainers,
  atomicSpec,
  furnishingMeta,
  build,
  buildVisual,
  createInstance,
  dispose: (v) => v?.dispose?.(),
});

export const ENTRIES = Object.freeze([entry]);
export default entry;
