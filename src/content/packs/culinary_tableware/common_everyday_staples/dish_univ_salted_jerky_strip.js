import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'dish_univ_salted_jerky_strip';
export const VOXEL_SIZE = 0.008;
const SUB_KIND = 'staple_protein';
const DISPLAY_NAME_ZH = '风干咸肉干条';
const DISPLAY_NAME_EN = 'Salted Jerky Strip';
const MATERIAL_KEYS = Object.freeze(['skin_living', 'soil']);

function hash3(x, y, z, seed = 71) {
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
  const g = initGrid(32, 18, 32, VOXEL_SIZE);

  const meatPalette = [
    0x6f241f, 0x7c2922, 0x611e1a, 0x893027, 0x561916, 0x762721,
    0x93392e, 0x6a221d, 0x802d25, 0x5c1d19, 0x8e3429, 0x4f1714,
  ];
  const marblePalette = [0xb3644f, 0x9f5241, 0xc1735d, 0xaa5a48];
  const crustPalette = [
    0x2c1c17, 0x35221c, 0x241612, 0x3e2820, 0x1d120f, 0x462d24,
    0x311e19, 0x291a15, 0x3a241d, 0x4c3127,
  ];

  // Sweeping S-curved, naturally twisted strip across the grid diagonal
  const steps = 110;
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps; // 0..1 along length
    const sx = 4.2 + t * 23.6;
    const sz = 11.2 + t * 9.8 + Math.sin(t * Math.PI * 2.2) * 3.1;
    // Both ends curl gently up, mid-body rests flat on gy=0
    const archY = 1.15 + Math.pow(Math.abs(t - 0.5) * 2, 2.2) * 2.3 + Math.sin(t * Math.PI * 3.5) * 0.45;
    const twist = (t - 0.5) * 0.72; // radians roll
    const cosT = Math.cos(twist);
    const sinT = Math.sin(twist);

    const endTaper = Math.sin(t * Math.PI);
    const halfW = 2.4 + endTaper * 2.0 + Math.sin(t * 17) * 0.45;
    const halfH = 1.05 + endTaper * 0.75 + Math.cos(t * 13) * 0.25;

    for (let u = -Math.ceil(halfW); u <= Math.ceil(halfW); u += 0.5) {
      for (let v = -Math.ceil(halfH); v <= Math.ceil(halfH); v += 0.5) {
        const nu = u / halfW;
        const nv = v / halfH;
        const ell = nu * nu + nv * nv;
        if (ell > 1.02) continue;

        // Crinkled surface displacement
        const crinkle = Math.sin(t * 26 + u * 1.4) * 0.35;
        const wx = Math.round(sx + u * (-0.38) * cosT);
        const wz = Math.round(sz + u * 0.92 * cosT + v * sinT * 0.5);
        const wy = Math.max(0, Math.round(archY + v * cosT + u * sinT * 0.45 + crinkle));

        if (!g.inBounds(wx, wy, wz)) continue;

        const n = hash3(wx, wy, wz, 89);
        const isEdge = ell > 0.68 || t < 0.08 || t > 0.92;
        const isPepper = n > 0.90 && Math.abs(nv) > 0.45;
        const isCrust = isEdge || isPepper;

        if (isCrust) {
          const idx = Math.min(crustPalette.length - 1, Math.floor(n * crustPalette.length));
          const c = shadeHex(crustPalette[idx], 0.92 + (n - 0.5) * 0.14);
          g.set(wx, wy, wz, c, 'soil');
        } else {
          // Fibrous lengthwise muscle striations
          const fiber = Math.sin(u * 2.5 + t * 5.0) * 0.5 + 0.5;
          const isMarble = fiber > 0.87 && n > 0.48 && Math.abs(u) < halfW * 0.72;
          let c;
          if (isMarble) {
            c = marblePalette[Math.floor(n * marblePalette.length)];
          } else {
            const idx = Math.min(meatPalette.length - 1, Math.floor((fiber * 0.45 + n * 0.55) * meatPalette.length));
            c = meatPalette[idx];
          }
          c = shadeHex(c, 0.93 + (n - 0.5) * 0.12);
          g.set(wx, wy, wz, c, 'skin_living');
        }
      }
    }
  }

  // Ensure direct ground contact at mid-section (gy = 0)
  for (let z = 12; z <= 20; z += 1) {
    for (let x = 11; x <= 21; x += 1) {
      if (g.isSolid(x, 1, z) && !g.isSolid(x, 0, z)) {
        const cell = g.cells[g._idx(x, 1, z)];
        const matId = (cell >>> 24) & 0xff;
        const matKey = g.materialKeys[matId - 1] || 'skin_living';
        g.set(x, 0, z, shadeHex(cell & 0xffffff, 0.88), matKey);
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
