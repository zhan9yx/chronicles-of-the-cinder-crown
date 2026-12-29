import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'dish_univ_smoked_cheese_wheel';
export const VOXEL_SIZE = 0.008;
const SUB_KIND = 'staple_dairy';
const DISPLAY_NAME_ZH = '熏皮硬奶酪轮';
const DISPLAY_NAME_EN = 'Smoked Cheese Wheel';
const MATERIAL_KEYS = Object.freeze(['soil', 'plaster']);

function hash3(x, y, z, seed = 43) {
  let h = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(z | 0, 2147483647) + Math.imul(seed | 0, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

function mixHex(a, b, t) {
  const k = clamp(t, 0, 1);
  const ar = (a >> 16) & 255, ag = (a >> 8) & 255, ab = a & 255;
  const br = (b >> 16) & 255, bg = (b >> 8) & 255, bb = b & 255;
  return (Math.round(ar + (br - ar) * k) << 16) | (Math.round(ag + (bg - ag) * k) << 8) | Math.round(ab + (bb - ab) * k);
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

  const cx = 15.5;
  const cz = 15.5;
  const baseR = 12.2;
  const height = 11;

  // Missing wedge slice opening toward front-right (+X, +Z)
  const cutA0 = 0.18;
  const cutA1 = 1.06;

  // Small aging eyes visible along the exposed cut walls
  const eyes = [
    { x: 20.5, y: 4.5, z: 16.8, r: 1.15 },
    { x: 18.2, y: 7.2, z: 20.2, r: 1.1 },
    { x: 23.0, y: 6.0, z: 17.6, r: 1.05 },
    { x: 19.6, y: 3.1, z: 22.8, r: 1.0 },
  ];

  const rindPalette = [
    0x6e4324, 0x7b4c29, 0x62391d, 0x85552f, 0x573218, 0x754726,
    0x8f5c35, 0x693e20, 0x5d361b, 0x7f502c, 0x4f2c14, 0x93623a,
  ];
  const corePalette = [
    0xf5ead0, 0xefe1bf, 0xe9d8b0, 0xf8f0dc, 0xe2cf9e, 0xf2e6c8,
    0xeadcb8, 0xfaf3e3, 0xdcc692, 0xe6d4a8,
  ];

  for (let y = 0; y <= height; y += 1) {
    // Barrel/drum bulge around mid-height
    const vNorm = (y - height * 0.5) / (height * 0.5);
    const bulge = (1 - vNorm * vNorm) * 1.15;
    const shoulderTrim = y === height || y === 0 ? -0.65 : y === height - 1 ? -0.2 : 0;

    for (let z = 0; z < 32; z += 1) {
      for (let x = 0; x < 32; x += 1) {
        const dx = x - cx;
        const dz = z - cz;
        const r = Math.hypot(dx, dz);
        const a = Math.atan2(dz, dx);
        const maxR = baseR + bulge + shoulderTrim;

        if (r > maxR) continue;
        // Cut out missing sector wedge cleanly
        if (r > 0.6 && a >= cutA0 && a <= cutA1) continue;

        // Carve subtle eyes on the cut interior walls
        let inEye = false;
        for (const e of eyes) {
          if (Math.hypot(x - e.x, y - e.y, z - e.z) < e.r) {
            inEye = true;
            break;
          }
        }
        if (inEye) continue;

        // Distance to either cut plane (exposes pale cheese interior)
        const dCut0 = Math.abs(Math.sin(a - cutA0) * r);
        const dCut1 = Math.abs(Math.sin(cutA1 - a) * r);
        const onCutSide = (a < cutA0 && a > cutA0 - 0.65 && dCut0 < 2.2) ||
                          (a > cutA1 && a < cutA1 + 0.65 && dCut1 < 2.2) ||
                          r < 2.4;
        const isCutFace = onCutSide && Math.min(dCut0, dCut1) < 1.35 && r < maxR - 1.15;

        const isOuterWall = r >= maxR - 1.45;
        const isTopCrust = y >= height - 1;
        const isBottomCrust = y === 0;
        const isRind = !isCutFace && (isOuterWall || isTopCrust || isBottomCrust);

        const n = hash3(x, y, z, 59);
        if (isRind) {
          // Straw-mat crosshatch weave embossed on top crust & subtle vertical stave ribs on sides
          let weave = 0;
          if (y === height) {
            weave = ((x + z) % 3 === 0 || (x - z + 64) % 3 === 0) ? -0.10 : 0.06;
          } else {
            weave = Math.sin(a * 24) * 0.05 + Math.cos(y * 1.4) * 0.04;
          }
          const idx = Math.min(rindPalette.length - 1, Math.floor((n * 0.65 + (weave > 0 ? 0.35 : 0.1)) * rindPalette.length));
          let c = rindPalette[idx];
          c = shadeHex(c, 0.96 + weave + (n - 0.5) * 0.08);
          if (y === 0) c = shadeHex(c, 0.84);
          g.set(x, y, z, c, 'soil');
        } else {
          const idx = Math.min(corePalette.length - 1, Math.floor(n * corePalette.length));
          let c = corePalette[idx];
          // Soft toasted smoke ring just beneath the crust
          const crustDist = Math.min(maxR - r, height - y, y);
          if (crustDist < 2.8) {
            c = mixHex(c, 0xc3965e, clamp((2.8 - crustDist) / 2.2, 0, 0.58));
          }
          // Subtle inner shadow near center vertex
          if (r < 2.5) c = shadeHex(c, 0.93);
          g.set(x, y, z, c, 'plaster');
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
