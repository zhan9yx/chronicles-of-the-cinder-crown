import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'dish_univ_farm_cheese_wedge';
export const VOXEL_SIZE = 0.008;
const SUB_KIND = 'staple_dairy';
const DISPLAY_NAME_ZH = '粗皮农家奶酪块';
const DISPLAY_NAME_EN = 'Farm Cheese Wedge';
const MATERIAL_KEYS = Object.freeze(['plaster', 'glaze']);

function hash3(x, y, z, seed = 17) {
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
        let picked = false;
        let pColor = 0;
        let pMat = MATERIAL_KEYS[0];
        let count = 0;
        for (let dy = 0; dy < 2 && !picked; dy += 1) {
          for (let dz = 0; dz < 2 && !picked; dz += 1) {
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

  // Sector wedge anchored at tip (cx, cz), opening toward +Z/+X
  const tipX = 7.5;
  const tipZ = 7.5;
  const outerR = 22.8;
  const aMin = 0.24; // radians from +X axis
  const aMax = 1.24;
  const height = 11;

  // Authentic Swiss/farmhouse eyes carved into the paste
  const eyes = [
    { x: 15.8, y: 5.5, z: 10.6, r: 1.9 },
    { x: 12.2, y: 3.4, z: 14.8, r: 1.6 },
    { x: 19.2, y: 7.4, z: 14.0, r: 1.8 },
    { x: 16.5, y: 2.5, z: 18.2, r: 1.5 },
    { x: 10.8, y: 7.2, z: 11.4, r: 1.4 },
    { x: 14.2, y: 8.6, z: 19.6, r: 1.6 },
    { x: 21.8, y: 4.1, z: 17.6, r: 1.4 },
    { x: 18.0, y: 5.0, z: 22.2, r: 1.5 },
  ];

  // Palette tones
  const pastePalette = [
    0xf6df9b, 0xf2d687, 0xedd07a, 0xe8c76c, 0xf8e5ad, 0xe3bf60,
    0xf0d382, 0xdcb453, 0xeac971, 0xf4dc92, 0xd7ae4d, 0xedd283,
  ];
  const rindPalette = [
    0xc47e23, 0xb8701c, 0xd08a2b, 0xa86117, 0xd79634, 0x9b5714,
    0xc98226, 0xae671a, 0xdf9f3d, 0xb36c1c, 0x8f4d11, 0xd49030,
  ];

  for (let y = 0; y <= height; y += 1) {
    for (let z = 0; z < 32; z += 1) {
      for (let x = 0; x < 32; x += 1) {
        const dx = x - tipX;
        const dz = z - tipZ;
        const r = Math.hypot(dx, dz);
        const a = Math.atan2(dz, dx);

        // Organic slight wave on outer waxed rind
        const rindRipple = Math.sin(a * 11 + y * 0.65) * 0.32 + Math.cos(a * 19 - y * 0.9) * 0.18;
        const maxR = outerR + rindRipple;

        if (r > maxR || r < 1.1) continue;
        if (a < aMin || a > aMax) continue;

        // Taper top gently near outer rind and chamfer sharp tip & cut edges
        const edgeDistA = Math.min(a - aMin, aMax - a) * r;
        const distRind = maxR - r;
        const crownDrop = r > outerR - 4.0 ? Math.max(0, (r - (outerR - 4.0)) * 0.35) : 0;
        const topLimit = height - crownDrop - (edgeDistA < 0.7 ? 0.8 : 0);
        if (y > topLimit) continue;
        if (y === height && distRind < 1.15 && edgeDistA < 1.2) continue;

        // Slight chamfer at tip corner
        if (r < 2.2 && y > height - 2) continue;

        // Carve recessed cheese eyes on cut faces and interior
        let inEye = false;
        let nearEye = 1e9;
        for (const e of eyes) {
          const de = Math.hypot(x - e.x, (y - e.y) * 1.05, z - e.z);
          if (de < e.r) {
            inEye = true;
            break;
          }
          const margin = de - e.r;
          if (margin < nearEye) nearEye = margin;
        }
        if (inEye) continue;

        // Outer curved arc and slight rim on top/bottom edges are oiled wax rind ('glaze')
        const isOuterRind = distRind < 2.25;
        const isTopRind = y >= topLimit - 0.95 && r > 6.5;
        const isBottomRind = y === 0 && distRind < 3.2;
        const isRind = isOuterRind || (isTopRind && distRind < 3.6) || isBottomRind;

        const n = hash3(x, y, z, 31);
        const grain = Math.sin(x * 0.7 + y * 0.4) * Math.cos(z * 0.65 - y * 0.3) * 0.5 + 0.5;

        if (isRind) {
          const idx = Math.min(rindPalette.length - 1, Math.floor((n * 0.55 + grain * 0.45) * rindPalette.length));
          let c = rindPalette[idx];
          // Slightly richer oiled sheen on mid-band of curved outer rind
          const ridge = Math.sin(y * 1.35 + a * 6) * 0.06;
          c = shadeHex(c, 0.95 + ridge + (n - 0.5) * 0.08);
          if (y === 0) c = shadeHex(c, 0.88);
          g.set(x, y, z, c, 'glaze');
        } else {
          const idx = Math.min(pastePalette.length - 1, Math.floor((n * 0.5 + grain * 0.5) * pastePalette.length));
          let c = pastePalette[idx];
          // Subtle transition band close to the oiled wax rind
          if (distRind < 3.4) {
            c = mixHex(c, 0xcf9133, clamp((3.4 - distRind) / 1.4, 0, 0.55));
          }
          // Darker warm amber inside walls around carved eyes
          if (nearEye < 0.95) {
            c = shadeHex(c, 0.84 + nearEye * 0.14);
          }
          // Soft darkening right along bottom contact edge
          if (y === 0) c = shadeHex(c, 0.93);
          g.set(x, y, z, c, 'plaster');
        }
      }
    }
  }

  // Ground cleanly on gy = 0 (already starts at y=0) and prune stray voxels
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
