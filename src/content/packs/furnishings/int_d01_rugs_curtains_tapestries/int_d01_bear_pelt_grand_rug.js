/**
 * @file src/content/packs/furnishings/int_d01_rugs_curtains_tapestries/int_d01_bear_pelt_grand_rug.js
 * Wave INT-D01 — Brown Bear Pelt Grand Rug (0.03125m pitch)
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'int_d01_bear_pelt_grand_rug';
export const VOXEL_SIZE = 0.03125;

const DISPLAY_NAME_ZH = '棕熊整张毛皮大地毯';
const DISPLAY_NAME_EN = 'Brown Bear Pelt Grand Rug';
const MATERIAL_KEYS = Object.freeze(['fur', 'fabric', 'plaster', 'glaze']);
const WORLD_TAGS = Object.freeze([
  'furnishing',
  'decoration',
  'interior',
  'rug',
  'marches_ironthorn',
  'floor',
]);
const INTERIOR_PLACEMENT = Object.freeze({
  mountType: 'floor_rug',
  wallClearanceM: 0.25,
  roomTypes: Object.freeze(['lodge', 'guild_hall', 'manor_hall']),
  cultures: Object.freeze(['frosthold']),
  wealthTiers: Object.freeze([2, 3]),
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

function bearFur(x, z, cx, ridge = 0) {
  const dist = Math.abs(x - cx) / 18;
  const n = Math.sin(x * 0.61 + z * 0.43) * 9 + Math.cos(z * 0.77 - x * 0.29) * 6;
  return rgb(
    96 - ridge * 26 + dist * 20 + n,
    62 - ridge * 18 + dist * 14 + n * 0.8,
    38 - ridge * 10 + dist * 10 + n * 0.6,
  );
}

function buildGrid() {
  // 58 x 11 x 70 @ 0.03125m -> 1.8125m x 0.3438m x 2.1875m
  const W = 58;
  const H = 11;
  const D = 70;
  const g = grid(W, H, D, VOXEL_SIZE);
  const cx = (W - 1) / 2;

  for (let z = 0; z < D; z += 1) {
    for (let x = 0; x < W; x += 1) {
      const adx = Math.abs(x - cx);
      const inTorso = z >= 10 && z <= 52 && adx <= 15.5 + Math.sin((z - 10) / 42 * Math.PI) * 3.5;
      const inFrontLeg = z >= 38 && z <= 54 && adx >= 10 && adx <= 26 - Math.max(0, (46 - z) * 0.4);
      const inRearLeg = z >= 10 && z <= 25 && adx >= 10 && adx <= 26.5 - Math.max(0, (z - 17) * 0.5);
      const inRump = z >= 4 && z <= 12 && adx <= 7.5 - Math.max(0, (10 - z) * 1.1);
      const inNeck = z >= 50 && z <= 58 && adx <= 8.5;

      if (!(inTorso || inFrontLeg || inRearLeg || inRump || inNeck)) continue;

      const spine = Math.max(0, 1 - adx / 6.0);
      // Crimson wool felt backing border y=0
      g.set(x, 0, z, rgb(104 + ((x + z) & 1) * 6, 28, 30), 'fabric');
      // Heavy brown bear pelt y=1
      g.set(x, 1, z, bearFur(x, z, cx, spine), 'fur');
      // Smooth continuous thick shoulder & dorsal spine fur loft y=2..3 (zero 1x1 checkerboard!)
      if (inTorso && adx <= 10.8 + Math.sin(z * 0.2) * 1.4 && z >= 13 && z <= 51) {
        g.set(x, 2, z, bearFur(x, z, cx, spine * 1.15), 'fur');
        if (adx <= 4.2 && z >= 22 && z <= 49) {
          g.set(x, 3, z, bearFur(x, z, cx, spine * 1.28), 'fur');
        }
      }
    }
  }

  // Heavy ivory plaster claws on all 4 splayed bear paws
  const pawCoords = [
    [2, 43], [2, 45], [2, 47], [2, 49],
    [W - 3, 43], [W - 3, 45], [W - 3, 47], [W - 3, 49],
    [2, 13], [2, 15], [2, 17], [2, 19],
    [W - 3, 13], [W - 3, 15], [W - 3, 17], [W - 3, 19],
  ];
  for (const [px, pz] of pawCoords) {
    const dir = px < cx ? 1 : -1;
    g.set(px + dir, 0, pz, bearFur(px + dir, pz, cx, 0.5), 'fur');
    g.set(px + dir, 1, pz, bearFur(px + dir, pz, cx, 0.5), 'fur');
    g.set(px, 0, pz, rgb(192, 184, 166), 'plaster');
    g.set(px, 1, pz, rgb(212, 204, 186), 'plaster');
  }

  // Smooth sloped shoulder/neck ruff transition (z=46..54) ramping height from dorsal ridge y=3 up to cranium y=9
  for (let z = 46; z <= 54; z += 1) {
    const t = (z - 46) / 8;
    const hMax = Math.round(3 + t * 5.6);
    const rx = 7.4 + Math.sin(t * Math.PI * 0.72) * 1.6;
    for (let y = 2; y <= hMax; y += 1) {
      const yFrac = y / Math.max(1, hMax);
      const layerRx = rx * Math.sqrt(Math.max(0.18, 1 - yFrac * yFrac * 0.52));
      for (let x = Math.floor(cx - layerRx); x <= Math.ceil(cx + layerRx); x += 1) {
        if (Math.abs(x - cx) > layerRx) continue;
        const spine = Math.max(0, 1 - Math.abs(x - cx) / 5.0);
        g.set(x, y, z, bearFur(x, z, cx, spine * 0.9), 'fur');
      }
    }
  }

  // Sculpted 3D bear head, snout, jaws & teeth at +Z (z=52..67, y=1..9) with rounded rear cranium corners
  for (let y = 1; y <= 9; y += 1) {
    for (let z = 52; z <= 67; z += 1) {
      const tz = (z - 52) / 15;
      const rearTaper = z <= 54 ? 0.78 + ((z - 52) / 2) * 0.22 : 1.0;
      const rx = (tz < 0.52 ? 8.2 - tz * 1.8 : 7.2 - (tz - 0.52) * 7.6) * rearTaper;
      const rearH = z <= 53 ? 7.2 + (z - 52) * 1.0 : 9.0;
      const maxH = tz < 0.52 ? rearH : 9.0 - (tz - 0.52) * 8.2;
      if (y > maxH) continue;
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x += 1) {
        const adx = Math.abs(x - cx);
        if (adx > rx) continue;
        if (y >= 8 && (adx > rx - 1.5 || (z === 52 && adx > 4.2))) continue;
        const n = Math.sin(x * 0.8 + z * 0.6) * 7;
        const isNose = z >= 65 && y >= 3 && y <= 5 && adx <= 2.2;
        const isEye = z >= 57 && z <= 58 && y >= 5 && y <= 6 && Math.abs(adx - 4.0) <= 0.9;
        const isFang = z >= 62 && z <= 63 && y === 2 && Math.abs(adx - 2.6) <= 0.6;
        if (isNose) {
          g.set(x, y, z, rgb(26, 22, 20), 'glaze');
        } else if (isEye) {
          g.set(x, y, z, rgb(218, 162, 38), 'glaze');
        } else if (isFang) {
          g.set(x, y, z, rgb(232, 226, 208), 'plaster');
        } else {
          g.set(x, y, z, rgb(92 + n, 58 + n * 0.8, 36 + n * 0.6), 'fur');
        }
      }
    }
  }

  // Rounded bear ears rising to y=10 (maxY = 10 -> spanY = 0.3438m)
  for (const side of [-1, 1]) {
    const ex = Math.round(cx + side * 6.0);
    for (let y = 7; y <= 10; y += 1) {
      const span = y === 10 ? 1 : 2;
      for (let dx = -span; dx <= span; dx += 1) {
        if (y === 10 && Math.abs(dx) === 1 && side * dx > 0) continue;
        g.set(ex + dx, y, 54, rgb(68, 44, 28), 'fur');
        if (y <= 9) g.set(ex + dx, y, 55, rgb(84, 54, 34), 'fur');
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
