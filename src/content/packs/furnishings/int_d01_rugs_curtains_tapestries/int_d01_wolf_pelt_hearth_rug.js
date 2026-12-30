/**
 * @file src/content/packs/furnishings/int_d01_rugs_curtains_tapestries/int_d01_wolf_pelt_hearth_rug.js
 * Wave INT-D01 — Grey Wolf Pelt Hearth Rug (0.03125m pitch)
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'int_d01_wolf_pelt_hearth_rug';
export const VOXEL_SIZE = 0.03125;

const DISPLAY_NAME_ZH = '灰狼毛皮炉前地毯';
const DISPLAY_NAME_EN = 'Grey Wolf Pelt Hearth Rug';
const MATERIAL_KEYS = Object.freeze(['fur', 'fabric', 'plaster', 'glaze']);
const WORLD_TAGS = Object.freeze([
  'furnishing',
  'decoration',
  'interior',
  'rug',
  'marches_ironthorn',
  'neutral_steppe_nomad_khanate',
  'floor',
]);
const INTERIOR_PLACEMENT = Object.freeze({
  mountType: 'floor_rug',
  wallClearanceM: 0.2,
  roomTypes: Object.freeze(['tavern', 'lodge', 'cottage']),
  cultures: Object.freeze(['frosthold', 'sunspire']),
  wealthTiers: Object.freeze([1, 2]),
  roomCustomizerKind: null,
  surfaceSlots: Object.freeze(['floor_center', 'floor_hearth_apron']),
});

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: WORLD_TAGS,
    mounts: Object.freeze(['floor_rug']),
  }),
});

function rgb(r, g, b) {
  const rr = Math.max(0, Math.min(255, Math.round(r)));
  const gg = Math.max(0, Math.min(255, Math.round(g)));
  const bb = Math.max(0, Math.min(255, Math.round(b)));
  return (rr << 16) | (gg << 8) | bb;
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
              const w = mk === 'glaze' ? 5 : (mk === 'plaster' ? 4 : (mk === 'fabric' ? 2 : 1));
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

function wolfFur(x, z, cx, spineDark = 0) {
  const dist = Math.abs(x - cx) / 14;
  const n = Math.sin(x * 0.71 + z * 0.49) * 8 + Math.cos(z * 0.83 - x * 0.37) * 6;
  const base = 118 + dist * 34 - spineDark * 38 + n;
  return rgb(base, base + 2, base + 6);
}

function buildGrid() {
  // 42 x 9 x 58 @ 0.03125m -> 1.3125m x 0.2813m x 1.8125m
  const W = 42;
  const H = 9;
  const D = 58;
  const g = grid(W, H, D, VOXEL_SIZE);
  const cx = (W - 1) / 2;

  for (let z = 0; z < D; z += 1) {
    for (let x = 0; x < W; x += 1) {
      const adx = Math.abs(x - cx);
      // Organic pelt silhouette: torso, 4 splayed legs, bushy tail (-Z), head base (+Z)
      const inTorso = z >= 14 && z <= 42 && adx <= 11.5 + Math.sin((z - 14) / 28 * Math.PI) * 2.2;
      const inFrontLeg = z >= 31 && z <= 43 && adx >= 7 && adx <= 19 - Math.max(0, (37 - z) * 0.4);
      const inRearLeg = z >= 12 && z <= 24 && adx >= 7 && adx <= 19.5 - Math.max(0, (z - 18) * 0.5);
      const inTail = z >= 1 && z <= 15 && adx <= 2.2 + (z / 15) * 2.0;
      const inNeck = z >= 40 && z <= 48 && adx <= 6.2;

      if (!(inTorso || inFrontLeg || inRearLeg || inTail || inNeck)) continue;

      const edgeDist = Math.min(
        inTorso ? (11.5 + Math.sin((z - 14) / 28 * Math.PI) * 2.2 - adx) : 0,
        3,
      );
      const spine = Math.max(0, 1 - adx / 4.2);

      // Felt fabric trim under-border y=0
      g.set(x, 0, z, rgb(86 + ((x + z) & 1) * 6, 36, 34), 'fabric');
      // Thick wolf fur body y=1
      g.set(x, 1, z, wolfFur(x, z, cx, spine), 'fur');
      // Smooth continuous dorsal fur loft y=2..3 (zero 1x1 checkerboard pegboard!)
      if (inTorso && adx <= 7.2 + Math.sin(z * 0.25) * 1.1 && z >= 16 && z <= 41) {
        g.set(x, 2, z, wolfFur(x, z, cx, spine * 1.12), 'fur');
        if (adx <= 2.6 && z >= 20 && z <= 39) {
          g.set(x, 3, z, wolfFur(x, z, cx, spine * 1.25), 'fur');
        }
      }
    }
  }

  // Sculpted plaster claws on all 4 splayed paws
  const pawCoords = [
    [2, 36], [2, 38], [2, 40],
    [W - 3, 36], [W - 3, 38], [W - 3, 40],
    [2, 16], [2, 18], [2, 20],
    [W - 3, 16], [W - 3, 18], [W - 3, 20],
  ];
  for (const [px, pz] of pawCoords) {
    const dir = px < cx ? 1 : -1;
    g.set(px + dir, 0, pz, wolfFur(px + dir, pz, cx, 0.4), 'fur');
    g.set(px + dir, 1, pz, wolfFur(px + dir, pz, cx, 0.4), 'fur');
    g.set(px, 0, pz, rgb(176, 170, 158), 'plaster');
    g.set(px, 1, pz, rgb(198, 192, 180), 'plaster');
  }

  // Smooth sloped neck/shoulder ruff transition (z=37..44) ramping height from dorsal ridge y=3 up to cranium y=7
  for (let z = 37; z <= 44; z += 1) {
    const t = (z - 37) / 7;
    const hMax = Math.round(3 + t * 3.8);
    const rx = 5.2 + Math.sin(t * Math.PI * 0.7) * 1.4;
    for (let y = 2; y <= hMax; y += 1) {
      const yFrac = y / Math.max(1, hMax);
      const layerRx = rx * Math.sqrt(Math.max(0.15, 1 - yFrac * yFrac * 0.52));
      for (let x = Math.floor(cx - layerRx); x <= Math.ceil(cx + layerRx); x += 1) {
        if (Math.abs(x - cx) > layerRx) continue;
        const spine = Math.max(0, 1 - Math.abs(x - cx) / 3.5);
        g.set(x, y, z, wolfFur(x, z, cx, spine * 0.9), 'fur');
      }
    }
  }

  // Sculpted 3D wolf head & snout at +Z (z=42..55, y=1..7) with rounded rear cranium corners
  for (let y = 1; y <= 7; y += 1) {
    for (let z = 42; z <= 55; z += 1) {
      const tz = (z - 42) / 13;
      const rearTaper = z <= 44 ? 0.78 + ((z - 42) / 2) * 0.22 : 1.0;
      const rx = (tz < 0.48 ? 6.0 - tz * 1.8 : 5.1 - (tz - 0.48) * 5.6) * rearTaper;
      const rearH = z <= 43 ? 5.6 + (z - 42) * 1.0 : 7.2;
      const maxH = tz < 0.48 ? rearH : 7.2 - (tz - 0.48) * 6.8;
      if (y > maxH) continue;
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x += 1) {
        const adx = Math.abs(x - cx);
        if (adx > rx) continue;
        // Round top-rear cranium corners
        if (y >= 6 && (adx > rx - 1.3 || (z === 42 && adx > 3.2))) continue;
        const n = Math.sin(x * 0.9 + z * 0.7) * 6;
        const isNose = z >= 53 && y >= 2 && y <= 4 && adx <= 1.6;
        const isEye = z >= 46 && z <= 47 && y >= 4 && y <= 5 && Math.abs(adx - 3.0) <= 0.8;
        if (isNose) {
          g.set(x, y, z, rgb(28, 28, 32), 'glaze');
        } else if (isEye) {
          g.set(x, y, z, rgb(224, 178, 42), 'glaze');
        } else {
          const ridge = adx < 2 ? -24 : 10;
          g.set(x, y, z, rgb(124 + ridge + n, 126 + ridge + n, 130 + ridge + n), 'fur');
        }
      }
    }
  }

  // Pointed ears rising to y=8 (maxY = 8 -> spanY = 0.2813m)
  for (const side of [-1, 1]) {
    const ex = Math.round(cx + side * 4.2);
    for (let y = 5; y <= 8; y += 1) {
      const span = y === 8 ? 0 : 1;
      for (let dx = -span; dx <= span; dx += 1) {
        g.set(ex + dx, y, 44, rgb(88, 86, 90), 'fur');
        if (y <= 7) g.set(ex + dx, y, 45, rgb(104, 96, 94), 'fur');
      }
    }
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
      subFamily: 'rug',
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
  packId: 'pack_furnishings_int_d01_rugs_curtains_tapestries',
  displayNameZh: DISPLAY_NAME_ZH,
  displayNameEn: DISPLAY_NAME_EN,
  name: DISPLAY_NAME_ZH,
  nameEn: DISPLAY_NAME_EN,
  category: 'furnishing',
  worldRole: 'decoration',
  subFamily: 'rug',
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
