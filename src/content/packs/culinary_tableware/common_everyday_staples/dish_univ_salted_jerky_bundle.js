import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'dish_univ_salted_jerky_bundle';
export const VOXEL_SIZE = 0.008;
const SUB_KIND = 'staple_protein';
const DISPLAY_NAME_ZH = '麻绳捆肉干束';
const DISPLAY_NAME_EN = 'Twine-Bound Jerky Bundle';
const MATERIAL_KEYS = Object.freeze(['skin_living', 'fabric']);

function hash3(x, y, z, seed = 103) {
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
        if (count >= 2 || (y === 0 && count >= 1)) {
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
  const g = initGrid(32, 20, 32, VOXEL_SIZE);

  // 5 uneven jerky strips bundled together along X axis, pinched slightly near center
  const strips = [
    { x0: 3, x1: 27, zOff: -3.2, yOff: 1.5, w: 2.3, h: 1.5, fanZ: -2.0, fanY: 0.2, tint: 0.90 },
    { x0: 4, x1: 28, zOff: 0.0, yOff: 1.3, w: 2.5, h: 1.6, fanZ: 0.2, fanY: 0.0, tint: 1.00 },
    { x0: 2, x1: 26, zOff: 3.3, yOff: 1.5, w: 2.3, h: 1.5, fanZ: 2.1, fanY: 0.3, tint: 0.84 },
    { x0: 5, x1: 27, zOff: -1.6, yOff: 4.1, w: 2.4, h: 1.55, fanZ: -1.3, fanY: 1.1, tint: 1.06 },
    { x0: 3, x1: 25, zOff: 1.8, yOff: 4.3, w: 2.2, h: 1.45, fanZ: 1.5, fanY: 1.2, tint: 0.94 },
  ];

  const meatPalette = [
    0x72251f, 0x802b23, 0x621e1a, 0x8e3329, 0x561a16, 0x792821,
    0x983d31, 0x68211c, 0x852f26, 0x5c1d19, 0xa85845, 0x4e1714,
  ];
  const twinePalette = [
    0xcfb37d, 0xc4a66f, 0xd8be8b, 0xb89962, 0xdfc797, 0xad8d57,
    0xc9ac75, 0xb3935c,
  ];

  for (const s of strips) {
    const len = s.x1 - s.x0;
    for (let x = s.x0; x <= s.x1; x += 1) {
      const t = (x - s.x0) / Math.max(1, len);
      // Pinched tight around the twine waist at x = 15.5
      const waist = Math.exp(-Math.pow((x - 15.5) / 5.2, 2));
      const spread = 1 - waist * 0.42;
      const cz = 15.5 + s.zOff * spread + (t - 0.5) * s.fanZ;
      const cy = s.yOff + (1 - waist * 0.25) * 0.2 + Math.pow(Math.abs(t - 0.5) * 2, 1.8) * s.fanY;

      const wave = Math.sin(x * 0.65 + s.zOff) * 0.35;
      for (let dz = -Math.ceil(s.w); dz <= Math.ceil(s.w); dz += 0.5) {
        for (let dy = -Math.ceil(s.h); dy <= Math.ceil(s.h); dy += 0.5) {
          if ((dz / s.w) ** 2 + (dy / s.h) ** 2 > 1.0) continue;
          const wx = Math.round(x);
          const wy = Math.max(0, Math.round(cy + dy));
          const wz = Math.round(cz + dz + wave);
          if (!g.inBounds(wx, wy, wz)) continue;
          const n = hash3(wx, wy, wz, 117);
          const fiber = Math.sin(wz * 2.1 + wx * 0.35) * 0.5 + 0.5;
          const idx = Math.min(meatPalette.length - 1, Math.floor((n * 0.55 + fiber * 0.45) * meatPalette.length));
          let c = shadeHex(meatPalette[idx], s.tint * (0.92 + (n - 0.5) * 0.14));
          // Charred darker edge on ends of each jerky strip
          if (t < 0.08 || t > 0.92) c = shadeHex(c, 0.72);
          g.set(wx, wy, wz, c, 'skin_living');
        }
      }
    }
  }

  // Ground the underside of the middle bundle cleanly onto gy = 0
  for (let z = 11; z <= 20; z += 1) {
    for (let x = 6; x <= 25; x += 1) {
      if (g.isSolid(x, 1, z) && !g.isSolid(x, 0, z)) {
        const cell = g.cells[g._idx(x, 1, z)];
        g.set(x, 0, z, shadeHex(cell & 0xffffff, 0.86), 'skin_living');
      }
    }
  }

  // Double-wrap hemp twine loops around the midsection + crisp cross knot on top
  const bandXs = [14, 15, 16, 17];
  for (const bx of bandXs) {
    // Only wrap tightly on the two distinct loops (x=14 and x=17, slight crossover)
    if (bx !== 14 && bx !== 17) continue;
    for (let a = 0; a < 96; a += 1) {
      const ang = (a / 96) * Math.PI * 2;
      const rx = bx === 14 ? 0 : 0.25;
      const cy = 3.2;
      const cz = 15.5;
      const rz = 5.45;
      const ry = 3.45;
      const wx = Math.round(bx + rx * Math.sin(ang));
      const wz = Math.round(cz + Math.cos(ang) * rz);
      const wy = Math.max(0, Math.round(cy + Math.sin(ang) * ry));
      if (!g.inBounds(wx, wy, wz)) continue;
      const n = hash3(wx, wy, wz, 131);
      const twist = (a % 4 < 2) ? 0.92 : 1.07;
      const c = shadeHex(twinePalette[Math.floor(n * twinePalette.length)], twist);
      g.set(wx, wy, wz, c, 'fabric');
    }
  }

  // Cross-lashing cords bridging between the two loops on top and sides
  for (let x = 14; x <= 17; x += 1) {
    for (const z of [14, 15, 16]) {
      const y = 7;
      if (g.inBounds(x, y, z)) {
        const n = hash3(x, y, z, 149);
        g.set(x, y, z, shadeHex(twinePalette[Math.floor(n * twinePalette.length)], 1.02), 'fabric');
      }
    }
  }
  // Raised twine knot ears on top center
  const knotVoxels = [
    [15, 8, 15], [16, 8, 15], [15, 8, 16], [16, 8, 16],
    [14, 8, 14], [17, 8, 17], [13, 7, 13], [18, 7, 18],
    [14, 8, 17], [17, 8, 14], [13, 7, 18], [18, 7, 13],
  ];
  for (const [kx, ky, kz] of knotVoxels) {
    if (!g.inBounds(kx, ky, kz)) continue;
    const n = hash3(kx, ky, kz, 163);
    g.set(kx, ky, kz, shadeHex(twinePalette[Math.floor(n * twinePalette.length)], 1.08), 'fabric');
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
