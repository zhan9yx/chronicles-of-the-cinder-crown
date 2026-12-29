import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'dish_univ_smoked_sausage_link';
export const VOXEL_SIZE = 0.008;
const SUB_KIND = 'staple_protein';
const DISPLAY_NAME_ZH = '熏制粗肠双节';
const DISPLAY_NAME_EN = 'Smoked Sausage Links';
const MATERIAL_KEYS = Object.freeze(['skin_living', 'soil']);

function hash3(x, y, z, seed = 223) {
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
        if (count >= 1 || (y === 0 && count >= 1)) {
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
  const g = initGrid(32, 18, 32, VOXEL_SIZE);

  const casingPalette = [
    0x7e2a20, 0x8b3125, 0x6f231b, 0x97382b, 0x631e17, 0x852d22,
    0xa04132, 0x76271e, 0x913528, 0x5c1c15,
  ];
  const fatPalette = [0xc98d79, 0xd49c88, 0xb87b68, 0xd9a795];
  const twistPalette = [
    0x3b2016, 0x47281b, 0x301a11, 0x522e1f, 0x26140d, 0x402418,
  ];

  // U-shaped curved pair of plump sausages connected by a crisp pinched casing twist
  const cx = 15.5;
  const cz = 14.5;
  const arcR = 9.4;
  const startA = -0.34;
  const endA = Math.PI + 0.34;

  const steps = 190;
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps; // 0..1 along entire double-link pair
    const a = startA + t * (endA - startA);
    const px = cx + Math.cos(a) * arcR;
    const pz = cz + Math.sin(a) * arcR * 0.94;

    // Distinct link 1 (t in 0.08..0.44), crisp pinched joint (t near 0.5), distinct link 2 (t in 0.56..0.92)
    const distMid = Math.abs(t - 0.5);
    const distEnd = Math.min(t, 1 - t);
    let rTube = 3.15;
    let isTwist = false;

    if (distMid < 0.048) {
      rTube = 0.85 + (distMid / 0.048) * 0.55;
      isTwist = true;
    } else if (distMid < 0.11) {
      const k = (distMid - 0.048) / 0.062;
      rTube = 1.40 + Math.sin(k * Math.PI * 0.5) * 1.85;
    } else if (distEnd < 0.065) {
      rTube = 0.78 + (distEnd / 0.065) * 0.65;
      isTwist = true;
    } else if (distEnd < 0.125) {
      const k = (distEnd - 0.065) / 0.06;
      rTube = 1.43 + Math.sin(k * Math.PI * 0.5) * 1.82;
    } else {
      rTube = 3.22 + Math.sin(t * Math.PI * 6) * 0.10;
    }

    const py = isTwist ? 2.6 : 3.0;
    const ri = Math.ceil(rTube + 0.5);
    for (let dy = -ri; dy <= ri; dy += 1) {
      for (let dz = -ri; dz <= ri; dz += 1) {
        for (let dx = -ri; dx <= ri; dx += 1) {
          const dist = Math.hypot(dx, dy, dz);
          if (dist > rTube) continue;
          const wx = Math.round(px + dx);
          const wy = Math.max(0, Math.round(py + dy));
          const wz = Math.round(pz + dz);
          if (!g.inBounds(wx, wy, wz)) continue;

          const n = hash3(wx, wy, wz, 241);
          if (isTwist) {
            const idx = Math.min(twistPalette.length - 1, Math.floor(n * twistPalette.length));
            const c = shadeHex(twistPalette[idx], 0.94 + (n - 0.5) * 0.14);
            g.set(wx, wy, wz, c, 'soil');
          } else {
            // Subtle sparse rosy fat marbling flecks beneath taut smoked casing
            const isFat = n > 0.945 && wy >= 1 && dist >= rTube - 1.1;
            if (isFat) {
              const fc = fatPalette[Math.floor((n * 37) % fatPalette.length)];
              g.set(wx, wy, wz, fc, 'skin_living');
            } else {
              const band = Math.sin(a * 14 + wy * 0.5) * 0.05;
              const idx = Math.min(casingPalette.length - 1, Math.floor(n * casingPalette.length));
              let c = shadeHex(casingPalette[idx], 0.96 + band + (n - 0.5) * 0.10);
              if (wy === 0) c = shadeHex(c, 0.84);
              g.set(wx, wy, wz, c, 'skin_living');
            }
          }
        }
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
