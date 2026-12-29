import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'dish_univ_dried_salt_fish';
export const VOXEL_SIZE = 0.008;
const SUB_KIND = 'staple_protein';
const DISPLAY_NAME_ZH = '盐腌风干咸鱼';
const DISPLAY_NAME_EN = 'Dried Salted Fish';
const MATERIAL_KEYS = Object.freeze(['scale', 'plaster']);

function hash3(x, y, z, seed = 179) {
  let h = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(z | 0, 2147483647) + Math.imul(seed | 0, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

function shadeHex(hex, mul) {
  const r = clamp(Math.round(((hex >> 16) & 255) * mul), 0, 255);
  const g = clamp(Math.round(((hex >> 8) & 255) * mul), 0, 255);
  const b = clamp(Math.round((hex & 255) * mul), 0, 255);
  return (r << 16) | (g << 8) | b;
}

function initGrid(w, h, d, vs) {
  const g = grid(w, h, d, vs);
  g.materialKeys = [...MATERIAL_KEYS];
  g._matIndexByKey = new Map(MATERIAL_KEYS.map((k, i) => [k, i + 1]));
  return g;
}

function downsample2x(src) {
  const w = Math.max(2, Math.ceil(src.dimX / 2));
  const h = Math.max(2, Math.ceil(src.dimY / 2));
  const d = Math.max(2, Math.ceil(src.dimZ / 2));
  const dst = initGrid(w, h, d, src.voxelSizeMeters * 2);
  for (let y = 0; y < h; y += 1) {
    for (let z = 0; z < d; z += 1) {
      for (let x = 0; x < w; x += 1) {
        let pColor = 0;
        let pMat = MATERIAL_KEYS[0];
        let count = 0;
        for (let dy = 0; dy < 2; dy += 1) {
          for (let dz = 0; dz < 2; dz += 1) {
            for (let dx = 0; dx < 2; dx += 1) {
              const sx = x * 2 + dx;
              const sy = y * 2 + dy;
              const sz = z * 2 + dz;
              if (sx >= src.dimX || sy >= src.dimY || sz >= src.dimZ) continue;
              const idx = src._idx(sx, sy, sz);
              const cell = src.cells[idx];
              if (!cell) continue;
              count += 1;
              if (count === 1) {
                const matId = (cell >>> 24) & 0xff;
                pColor = cell & 0xffffff;
                pMat = src.materialKeys[matId - 1] || MATERIAL_KEYS[0];
              }
            }
          }
        }
        if (count >= 1) {
          dst.set(x, y, z, pColor, pMat);
        }
      }
    }
  }
  dst.pruneFloatingVoxels();
  return dst;
}

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['dish_tableware', 'common_everyday', SUB_KIND]),
    mounts: Object.freeze(['hand_r', 'surface']),
  }),
});

export const furnishingMeta = Object.freeze({
  interactionSockets: Object.freeze([]),
  dryShell: true,
  dryShellOnly: true,
});

function buildGrid() {
  const g = initGrid(34, 18, 32, VOXEL_SIZE);

  const scalePalette = [
    0x6e8599, 0x7b93a8, 0x5d7487, 0x89a2b7, 0x4f6476, 0x728a9f,
    0x98afc2, 0x62788b, 0x445666, 0x829bb0, 0x556b7d, 0xadc0cf,
  ];
  const finPalette = [0x50616f, 0x5c6f7f, 0x43525f, 0x687b8c];
  const saltPalette = [
    0xebe8e0, 0xe1ddd2, 0xf2f0e9, 0xd7d1c4, 0xe6e1d7, 0xcfc7b8,
    0xf5f3ee, 0xdcd6c9,
  ];

  const cz = 15.5;
  // Whole split & flattened fish: head near x=3, tail fork reaching x=31
  for (let x = 2; x <= 31; x += 1) {
    const t = (x - 2) / 29; // 0 = snout, 1 = tail tip

    let halfW = 0;
    let bodyH = 2;
    let forkGap = 0;

    if (x <= 25) {
      // Head, wide torso, tapering peduncle
      const b = (x - 2) / 23;
      if (b < 0.22) {
        // Pointed fish head
        halfW = 1.4 + Math.sin((b / 0.22) * (Math.PI / 2)) * 4.2;
        bodyH = 2.0 + Math.sin((b / 0.22) * (Math.PI / 2)) * 2.1;
      } else if (b < 0.85) {
        const m = (b - 0.22) / 0.63;
        halfW = 5.6 + Math.sin(m * Math.PI) * 1.4 - m * 3.4;
        bodyH = 4.1 - m * 1.9;
      } else {
        const p = (b - 0.85) / 0.15;
        halfW = 2.2 - p * 0.6;
        bodyH = 2.2 - p * 0.8;
      }
    } else {
      // Flared forked caudal tail fin
      const ft = (x - 25) / 6;
      halfW = 1.8 + ft * 4.8;
      bodyH = 1.2 - ft * 0.4;
      forkGap = ft > 0.2 ? (ft - 0.2) * 3.6 : 0;
    }

    for (let z = 0; z < 32; z += 1) {
      const dz = Math.abs(z - cz);
      if (dz > halfW) continue;
      if (x > 25 && dz < forkGap) continue;

      const u = dz / Math.max(0.5, halfW);
      const colH = x > 25 ? 1 : Math.max(1, Math.round(bodyH * Math.sqrt(Math.max(0.08, 1 - u * u * 0.82))));

      for (let y = 0; y <= colH; y += 1) {
        const n = hash3(x, y, z, 193);
        const isTail = x > 25;
        const isHead = x <= 8;
        const isGill = (x === 9 || x === 10) && dz > 1.8 && y >= 1;
        const isEye = (x === 5 || x === 6) && dz >= 1.8 && dz <= 3.1 && y >= colH - 1;
        const isSplitEdge = !isTail && !isHead && dz >= halfW - 1.55 && y <= 1;

        if (isEye) {
          g.set(x, y, z, y === colH ? 0x262e35 : 0xc8ccd0, 'scale');
          continue;
        }
        if (isGill) {
          g.set(x, y, z, shadeHex(0x3a4956, 0.90 + (n - 0.5) * 0.12), 'scale');
          continue;
        }
        if (isTail) {
          const ray = ((Math.round(dz * 1.4)) % 2 === 0) ? 0.92 : 1.07;
          const isSaltTip = n > 0.78 && x >= 29;
          if (isSaltTip) {
            g.set(x, y, z, saltPalette[Math.floor(n * saltPalette.length)], 'plaster');
          } else {
            g.set(x, y, z, shadeHex(finPalette[Math.floor(n * finPalette.length)], ray), 'scale');
          }
          continue;
        }

        // Belly split rim and crystallized salt-frost patches on top surface
        const saltPatch = (n > 0.76 && y === colH && !isHead) || (y === 0 && dz > 1.2) || isSplitEdge;
        if (saltPatch) {
          const idx = Math.min(saltPalette.length - 1, Math.floor(n * saltPalette.length));
          const c = shadeHex(saltPalette[idx], 0.94 + (n - 0.5) * 0.10);
          g.set(x, y, z, c, 'plaster');
        } else {
          // Dorsal slate-blue chevron scale pattern darkening along spine centerline
          const chevron = Math.sin(x * 1.35 + dz * 1.1) * 0.5 + 0.5;
          const spineDark = dz < 1.8 ? 0.84 : 1.0 + dz * 0.025;
          const idx = Math.min(scalePalette.length - 1, Math.floor((chevron * 0.45 + n * 0.55) * scalePalette.length));
          let c = shadeHex(scalePalette[idx], spineDark * (0.94 + (n - 0.5) * 0.10));
          g.set(x, y, z, c, 'scale');
        }
      }
    }
  }

  // Swept pectoral side fins pressed flat near shoulders
  for (const side of [-1, 1]) {
    for (let i = 0; i < 6; i += 1) {
      const fx = 10 + i;
      const fz = Math.round(cz + side * (5.6 + i * 0.42));
      const n = hash3(fx, 0, fz, 211);
      if (g.inBounds(fx, 0, fz)) {
        g.set(fx, 0, fz, shadeHex(finPalette[Math.floor(n * finPalette.length)], 1.02), 'scale');
      }
      if (i < 4 && g.inBounds(fx, 0, fz + side)) {
        g.set(fx, 0, fz + side, shadeHex(finPalette[Math.floor(n * finPalette.length)], 0.92), 'scale');
      }
    }
  }

  g.pruneFloatingVoxels();
  return g;
}

export function build(idOrOpts = ITEM_ID, maybeOpts = {}) {
  const id = typeof idOrOpts === 'string' ? idOrOpts : ITEM_ID;
  const ctx = typeof idOrOpts === 'object' && idOrOpts ? idOrOpts : maybeOpts || {};
  let g = buildGrid();
  const lod = ctx?.lodLevel ?? ctx?.lod ?? 0;
  if (lod >= 1) g = downsample2x(g);
  return finish(id, g, ctx, {
    materialKeys: MATERIAL_KEYS,
    dryShell: true,
    dryShellOnly: true,
  });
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
  packId: 'pack_culinary_common_everyday_staples',
  name: DISPLAY_NAME_ZH,
  nameEn: DISPLAY_NAME_EN,
  category: 'dish_tableware',
  subKind: SUB_KIND,
  everydayStarterTier: 'common_everyday',
  voxelSizeMeters: VOXEL_SIZE,
  dryShell: true,
  dryShellOnly: true,
  materialKeys: MATERIAL_KEYS,
  atomicSpec,
  furnishingMeta,
  fluidContainers: Object.freeze([]),
  fluidSources: Object.freeze([]),
  worldTags: Object.freeze(['dish_tableware', 'common_everyday', SUB_KIND]),
  build,
  buildVisual,
  createInstance,
});

export const ENTRIES = Object.freeze([entry]);
export default entry;
