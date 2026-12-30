/**
 * @file src/content/packs/furnishings/int_d02_wall_art_shelves_hanging/int_d02_celestial_orrery_wall_diagram.js
 * Wave INT-D02 — Celestial Orrery Brass-Framed Diagram (0.03125m pitch)
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'int_d02_celestial_orrery_wall_diagram';
export const VOXEL_SIZE = 0.03125;

const DISPLAY_NAME_ZH = '星象黄道铜框挂图';
const DISPLAY_NAME_EN = 'Celestial Orrery Brass-Framed Diagram';
const MATERIAL_KEYS = Object.freeze(['brass', 'fabric', 'emissive_rune', 'timber']);
const WORLD_TAGS = Object.freeze([
  'furnishing',
  'decoration',
  'interior',
  'wall_art_plaque',
  'neutral_astral_monastic_order',
  'commonwealth_copperanvil',
  'wall',
]);
const INTERIOR_PLACEMENT = Object.freeze({
  mountType: 'wall_mounted',
  wallClearanceM: 0.03,
  roomTypes: Object.freeze(['study', 'library', 'sanctuary']),
  cultures: Object.freeze(['morningstar', 'ironvein']),
  wealthTiers: Object.freeze([3]),
  roomCustomizerKind: null,
  surfaceSlots: Object.freeze(['wall_upper', 'wall_mid']),
});

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: WORLD_TAGS,
    mounts: Object.freeze(['wall_mounted']),
  }),
});

function rgb(r, g, b) {
  return (Math.max(0, Math.min(255, Math.round(r))) << 16)
    | (Math.max(0, Math.min(255, Math.round(g))) << 8)
    | Math.max(0, Math.min(255, Math.round(b)));
}

function downsampleLod1(src) {
  const dx = Math.ceil(src.dimX / 2);
  const dy = Math.ceil(src.dimY / 2);
  const dz = Math.ceil(src.dimZ / 2);
  const out = grid(dx, dy, dz, src.voxelSizeMeters * 2);
  for (let y = 0; y < dy; y += 1) {
    for (let z = 0; z < dz; z += 1) {
      for (let x = 0; x < dx; x += 1) {
        let best = 0;
        let bestMat = null;
        let bestW = -1;
        for (let oy = 0; oy < 2; oy += 1) {
          for (let oz = 0; oz < 2; oz += 1) {
            for (let ox = 0; ox < 2; ox += 1) {
              const sx = x * 2 + ox;
              const sy = y * 2 + oy;
              const sz = z * 2 + oz;
              if (sx >= src.dimX || sy >= src.dimY || sz >= src.dimZ) continue;
              const v = src.cells[sx + sy * src._strideY + sz * src._strideZ];
              if (!v) continue;
              const mk = src.materialKeys[(v >>> 24) - 1];
              const w = mk === 'emissive_rune' ? 5 : (mk === 'brass' ? 4 : (mk === 'fabric' ? 2 : 1));
              if (w > bestW) {
                bestW = w;
                best = v & 0xffffff;
                bestMat = mk;
              }
            }
          }
        }
        if (bestMat) out.set(x, y, z, best, bestMat);
      }
    }
  }
  return out;
}

function buildGrid() {
  // 37 x 37 x 6 @ 0.03125m -> 1.1563m x 1.1563m x 0.1875m
  const S = 37;
  const D = 6;
  const g = grid(S, S, D, VOXEL_SIZE);
  const c = (S - 1) / 2;

  for (let y = 0; y < S; y += 1) {
    for (let x = 0; x < S; x += 1) {
      const dx = x - c;
      const dy = y - c;
      const r = Math.hypot(dx, dy);
      if (r > 18.2) continue;

      const ang = Math.atan2(dy, dx);
      const n = Math.sin(x * 0.5 + y * 0.4) * 5;

      // Rear walnut disc backing z=0..1
      if (r <= 17.5 && (Math.abs(dy) <= 13 || Math.abs(dx) <= 13)) {
        g.set(x, y, 0, rgb(62 + n, 40 + n * 0.6, 26 + n * 0.4), 'timber');
      }
      g.set(x, y, 1, rgb(70 + n, 44 + n * 0.6, 28 + n * 0.4), 'timber');

      // Outer walnut & riveted brass ring frame
      if (r >= 15.6) {
        const rivet = Math.abs(Math.sin(ang * 6)) > 0.94 && r >= 16.4 && r <= 17.4;
        g.set(x, y, 2, rgb(66 + n, 42, 26), 'timber');
        g.set(x, y, 3, rivet ? rgb(232, 198, 92) : rgb(198, 158, 64), 'brass');
        if (r >= 16.2 && r <= 17.7) {
          g.set(x, y, 4, rivet ? rgb(238, 206, 104) : rgb(212, 174, 72), 'brass');
        }
        continue;
      }

      // Deep indigo astral fabric field z=2
      const twinkle = ((x * 7 + y * 13) % 23 === 0) ? 34 : 0;
      g.set(x, y, 2, rgb(24 + n + twinkle, 30 + n + twinkle, 68 + n + twinkle * 1.4), 'fabric');

      // Concentric 3D brass ecliptic rings (z=3..4)
      const isRing1 = Math.abs(r - 13.5) < 0.75;
      const isRing2 = Math.abs(r - 9.2) < 0.68;
      const isRing3 = Math.abs(r - 5.2) < 0.6;
      const isSpoke = r >= 3.2 && r <= 15.5 && Math.abs(Math.sin(ang * 2)) < 0.08;
      if (isRing1 || isRing2 || isRing3 || isSpoke) {
        g.set(x, y, 3, rgb(210 + n, 170 + n * 0.6, 68 + n * 0.3), 'brass');
        if (isRing1 || isRing2) {
          g.set(x, y, 4, rgb(224, 186, 82), 'brass');
        }
      }

      // Geared central sun boss (z=3..5)
      if (r <= 2.8) {
        const gear = Math.abs(Math.sin(ang * 4)) > 0.45 || r <= 1.8;
        if (gear) {
          g.set(x, y, 3, rgb(224, 182, 68), 'brass');
          g.set(x, y, 4, rgb(236, 198, 86), 'brass');
          if (r <= 1.6) {
            g.set(x, y, 5, rgb(252, 224, 126), 'emissive_rune');
          }
        }
      }
    }
  }

  // Glowing emissive_rune constellation nodes along ecliptic rings
  const nodes = [
    [13.5, 0.2], [13.5, 1.3], [13.5, 2.5], [13.5, 3.8], [13.5, 5.1],
    [9.2, 0.9], [9.2, 2.8], [9.2, 4.4],
    [5.2, 1.9], [5.2, 5.4],
  ];
  for (const [nr, na] of nodes) {
    const nx = Math.round(c + Math.cos(na) * nr);
    const ny = Math.round(c + Math.sin(na) * nr);
    g.set(nx, ny, 3, rgb(120, 228, 255), 'emissive_rune');
    g.set(nx, ny, 4, rgb(156, 240, 255), 'emissive_rune');
    g.set(nx, ny, 5, rgb(210, 250, 255), 'emissive_rune');
  }

  g.pruneFloatingVoxels();
  return g;
}

export function buildVisual(opts = {}) {
  const lodLevel = opts.lodLevel ?? opts.lod ?? 0;
  const g0 = buildGrid();
  const targetGrid = lodLevel >= 1 ? downsampleLod1(g0) : g0;
  if (typeof opts.inspectGrid === 'function') opts.inspectGrid(targetGrid);
  return finish(
    opts.id || ITEM_ID,
    targetGrid,
    { ...opts, lodLevel: 0, lod: 0 },
    {
      category: 'furnishing',
      worldRole: 'decoration',
      subFamily: 'wall_art_plaque',
      voxelSizeMeters: targetGrid.voxelSizeMeters,
      materialKeys: MATERIAL_KEYS,
    },
  );
}

export function build(idOrOpts, maybeOpts, maybeCtx) {
  if (typeof idOrOpts === 'string') {
    return buildVisual({ ...maybeCtx, ...maybeOpts, id: idOrOpts });
  }
  return buildVisual(idOrOpts || {});
}

export function createInstance(opts = {}) {
  return buildVisual(opts);
}

export const entry = Object.freeze({
  id: ITEM_ID,
  entryId: ITEM_ID,
  itemId: ITEM_ID,
  packId: 'pack_furnishings_int_d02_wall_art_shelves_hanging',
  displayNameZh: DISPLAY_NAME_ZH,
  displayNameEn: DISPLAY_NAME_EN,
  name: DISPLAY_NAME_ZH,
  nameEn: DISPLAY_NAME_EN,
  category: 'furnishing',
  worldRole: 'decoration',
  subFamily: 'wall_art_plaque',
  voxelPitchM: VOXEL_SIZE,
  voxelSizeMeters: VOXEL_SIZE,
  dryShell: true,
  dryShellOnly: true,
  materialKeys: MATERIAL_KEYS,
  interiorPlacement: INTERIOR_PLACEMENT,
  worldTags: WORLD_TAGS,
  atomicSpec,
  build,
  buildVisual,
  createInstance,
});

export const ASSET_ENTRY = entry;
export const ENTRIES = Object.freeze([entry]);
export default entry;
