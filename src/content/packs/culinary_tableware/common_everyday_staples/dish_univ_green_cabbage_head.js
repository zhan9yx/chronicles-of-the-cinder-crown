/**
 * @file src/content/packs/culinary_tableware/common_everyday_staples/dish_univ_green_cabbage_head.js
 * COMMON-01 Slice 3: 脆叶圆卷心菜 (Green Cabbage Head)
 * Micro-voxel resolution VS = 0.008m, single canonical materialKey 'foliage'.
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'dish_univ_green_cabbage_head';
export const VOXEL_SIZE = 0.008;

const SUB_KIND = 'produce_raw';
const DISPLAY_NAME_ZH = '脆叶圆卷心菜';
const DISPLAY_NAME_EN = 'Green Cabbage Head';
const MATERIAL_KEYS = Object.freeze(['foliage']);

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

function hash3(x, y, z) {
  let h = (x * 374761393 + y * 668265263 + z * 2147483647) | 0;
  h = ((h ^ (h >> 13)) * 1274126177) | 0;
  return ((h ^ (h >> 16)) >>> 0) / 4294967295;
}

function clampByte(n) {
  return n < 0 ? 0 : n > 255 ? 255 : Math.round(n);
}

function rgb(r, g, b) {
  return (clampByte(r) << 16) | (clampByte(g) << 8) | clampByte(b);
}

function mixRgb(a, b, t) {
  const k = t < 0 ? 0 : t > 1 ? 1 : t;
  const ar = (a >> 16) & 255;
  const ag = (a >> 8) & 255;
  const ab = a & 255;
  const br = (b >> 16) & 255;
  const bg = (b >> 8) & 255;
  const bb = b & 255;
  return rgb(ar + (br - ar) * k, ag + (bg - ag) * k, ab + (bb - ab) * k);
}

function shade(hex, delta) {
  return rgb(((hex >> 16) & 255) + delta, ((hex >> 8) & 255) + delta, (hex & 255) + delta);
}

function createGrid(w, h, d, vs) {
  const g = grid(w, h, d, vs);
  g.materialKeys = ['foliage'];
  g._matIndexByKey = new Map([['foliage', 1]]);
  return g;
}

function setSafe(g, x, y, z, color, mat = 'foliage') {
  const ix = Math.round(x);
  const iy = Math.round(y);
  const iz = Math.round(z);
  if (ix < 0 || ix >= g.dimX || iy < 0 || iy >= g.dimY || iz < 0 || iz >= g.dimZ) return;
  g.set(ix, iy, iz, color, mat);
}

function downsample2x(src, primaryKey) {
  const nw = Math.max(8, Math.ceil(src.dimX / 2));
  const nh = Math.max(6, Math.ceil(src.dimY / 2));
  const nd = Math.max(8, Math.ceil(src.dimZ / 2));
  const dst = grid(nw, nh, nd, src.voxelSizeMeters * 2);
  dst.materialKeys = [primaryKey];
  dst._matIndexByKey = new Map([[primaryKey, 1]]);
  for (let y = 0; y < nh; y += 1) {
    for (let z = 0; z < nd; z += 1) {
      for (let x = 0; x < nw; x += 1) {
        let chosenColor = 0;
        let chosenMat = null;
        for (let dy = 0; dy < 2 && chosenMat === null; dy += 1) {
          for (let dz = 0; dz < 2 && chosenMat === null; dz += 1) {
            for (let dx = 0; dx < 2 && chosenMat === null; dx += 1) {
              const sx = x * 2 + dx;
              const sy = y * 2 + dy;
              const sz = z * 2 + dz;
              if (sx >= src.dimX || sy >= src.dimY || sz >= src.dimZ) continue;
              if (src.isSolid(sx, sy, sz)) {
                chosenColor = src.getColor(sx, sy, sz);
                const mIdx = src.getMaterial(sx, sy, sz);
                chosenMat = src.materialKeys[mIdx - 1] || primaryKey;
              }
            }
          }
        }
        if (chosenMat !== null) {
          dst.set(x, y, z, chosenColor, chosenMat);
        }
      }
    }
  }
  if (typeof dst.pruneFloatingVoxels === 'function') dst.pruneFloatingVoxels();
  return dst;
}

export function build(idOrOpts = ITEM_ID, maybeOpts = {}) {
  const isId = typeof idOrOpts === 'string';
  const entryId = isId ? idOrOpts : (idOrOpts?.id || ITEM_ID);
  const ctx = (isId ? maybeOpts : idOrOpts) || {};
  const lodLevel = ctx?.lodLevel ?? ctx?.lod ?? 0;

  const g = createGrid(32, 22, 32, VOXEL_SIZE);
  const cx = 16;
  const cz = 16;
  const cy = 7.4;

  // Color palette for layered cabbage heart, ribs, and outer ruffled leaves
  const cStemCore = 0xe9efbe;
  const cRibLight = 0xdbe8a9;
  const cRibMid = 0xc3d88e;
  const cHeartLight = 0x99cc60;
  const cHeartMid = 0x76b348;
  const cLeafMid = 0x589738;
  const cLeafDark = 0x3f7529;
  const cCrease = 0x2b531d;
  const cRimFresh = 0x84c254;

  // 1. Tightly layered rounded cabbage heart (y = 0..14)
  for (let y = 0; y <= 15; y += 1) {
    for (let z = 0; z < 32; z += 1) {
      for (let x = 0; x < 32; x += 1) {
        const dx = x - cx;
        const dz = z - cz;
        const dy = y - cy;
        const ang = Math.atan2(dz, dx);
        // Subtle 4-fold spiral wrap undulation for organic cabbage head
        const wrapWave = Math.sin(ang * 3 + y * 0.32) * 0.48 + Math.cos(ang * 2 - y * 0.25) * 0.32;
        const rx = 7.6 + wrapWave;
        const rz = 7.4 - wrapWave * 0.6;
        const ry = 7.4;
        // Slightly flatten bottom so cabbage rests firmly at y = 0
        const yEff = y < 2 ? dy * 0.92 : dy;
        const norm = (dx * dx) / (rx * rx) + (dz * dz) / (rz * rz) + (yEff * yEff) / (ry * ry);
        if (norm > 1.0) continue;

        const rHoriz = Math.hypot(dx, dz);
        const n = hash3(x, y, z);

        // Pale basal stalk core at bottom center
        if (y <= 1 && rHoriz <= 3.1) {
          const t = rHoriz / 3.1;
          setSafe(g, x, y, z, shade(mixRgb(cStemCore, cRibMid, t), (n - 0.5) * 14), 'foliage');
          continue;
        }

        // Overlapping diagonal leaf seam creases wrapping around the heart
        const spiralBand = ((ang + y * 0.19 + Math.PI * 2) % 1.2566) / 1.2566;
        const isSeam = spiralBand < 0.11 && y >= 2;
        const isRib = Math.abs(spiralBand - 0.5) < 0.08 && y >= 1 && y <= 13;
        const hRatio = y / 15;

        let col = mixRgb(cHeartMid, cHeartLight, hRatio * 0.75 + (norm > 0.85 ? 0.15 : 0));
        if (isSeam) {
          col = cCrease;
        } else if (isRib) {
          col = mixRgb(cRibMid, cRibLight, 0.55 + hRatio * 0.3);
        } else if (norm < 0.82) {
          col = mixRgb(cLeafMid, cHeartMid, hRatio);
        }
        col = shade(col, (n - 0.5) * 18);
        setSafe(g, x, y, z, col, 'foliage');
      }
    }
  }

  // 2. Five flared cupped outer cabbage leaves with thick pale midribs & ruffled margins
  const leafCount = 5;
  for (let i = 0; i < leafCount; i += 1) {
    const baseAng = (i * Math.PI * 2) / leafCount + (i % 2 === 0 ? 0.12 : -0.18);
    const maxY = 14 + (i % 3);
    const spanAng = 0.78 + (i % 2) * 0.1;

    for (let u = 0; u <= 22; u += 1) {
      const vt = u / 22; // 0 = base near stem, 1 = curled upper rim
      const y = 1 + vt * (maxY - 1);
      // Leaf hugs base tightly, arches smoothly around head, and flares slightly outward at tip
      const flare = vt < 0.62 ? Math.sin(vt * 2.1) * 1.1 : 1.0 + Math.pow((vt - 0.62) / 0.38, 1.45) * 3.1;
      const baseR = 6.2 + Math.sin(vt * Math.PI * 0.82) * 2.4 + flare;

      for (let w = -12; w <= 12; w += 1) {
        const wt = w / 12; // -1..1 across leaf width
        // Rounded obovate leaf blade tapering at base and widening toward tip
        const widthScale = Math.pow(Math.sin(Math.min(1, vt * 1.08) * Math.PI * 0.88), 0.7);
        if (Math.abs(wt) > widthScale + 0.08) continue;

        const a = baseAng + wt * spanAng * widthScale;
        // Scalloped/ruffled upper margin
        const ruffle = vt > 0.7 ? Math.sin(wt * 7.5 + i * 1.7) * 0.85 * ((vt - 0.7) / 0.3) : 0;
        const cupPull = Math.abs(wt) * Math.abs(wt) * 1.15;
        const rr = baseR - cupPull + ruffle;

        const x = cx + Math.cos(a) * rr;
        const z = cz + Math.sin(a) * rr;
        const yy = y + (vt > 0.78 ? Math.sin(wt * 6.0 + i) * 0.55 : 0);

        // Veins: thick central midrib + subtle diagonal lateral veins
        const absW = Math.abs(wt);
        const onMidrib = absW < 0.14 * (1.05 - vt * 0.45);
        const lateralPhase = Math.abs(((vt * 4.8 - absW * 1.9) % 1 + 1) % 1 - 0.5);
        const onLateralVein = !onMidrib && absW > 0.18 && absW < 0.78 && lateralPhase < 0.08;
        const onEdge = vt > 0.86 || Math.abs(absW - widthScale) < 0.1;

        const n = hash3(Math.round(x), Math.round(yy), Math.round(z));
        let col;
        if (onMidrib) {
          col = mixRgb(cStemCore, cRibMid, vt * 0.55);
        } else if (onLateralVein) {
          col = mixRgb(cRibMid, cHeartLight, 0.45);
        } else if (onEdge) {
          col = mixRgb(cRimFresh, cHeartLight, vt * 0.5);
        } else {
          col = mixRgb(cLeafDark, cLeafMid, vt * 0.7 + (1 - absW) * 0.25);
        }
        col = shade(col, (n - 0.5) * 16);

        // Outer leaf shell + inner thickness for solid connection to the heart
        setSafe(g, x, yy, z, col, 'foliage');
        if (vt < 0.82 || onMidrib) {
          const rIn = rr - 1.0;
          const xIn = cx + Math.cos(a) * rIn;
          const zIn = cz + Math.sin(a) * rIn;
          const innerCol = onMidrib ? mixRgb(cRibLight, cStemCore, 0.35) : mixRgb(cCrease, cLeafDark, 0.5);
          setSafe(g, xIn, yy, zIn, shade(innerCol, (n - 0.5) * 12), 'foliage');
        }
        // Extra ridge thickness along the central rib
        if (onMidrib && vt < 0.75) {
          const rOut = rr + 0.85;
          setSafe(g, cx + Math.cos(a) * rOut, yy, cz + Math.sin(a) * rOut, shade(cStemCore, (n - 0.5) * 10), 'foliage');
        }
      }
    }
  }

  // Grounding root collar strictly at y = 0
  for (let z = cz - 4; z <= cz + 4; z += 1) {
    for (let x = cx - 4; x <= cx + 4; x += 1) {
      const r = Math.hypot(x - cx, z - cz);
      if (r <= 3.6) {
        setSafe(g, x, 0, z, shade(mixRgb(cStemCore, cRibMid, r / 3.6), (hash3(x, 0, z) - 0.5) * 12), 'foliage');
      }
    }
  }

  if (typeof g.pruneFloatingVoxels === 'function') g.pruneFloatingVoxels();

  const outGrid = lodLevel >= 1 ? g.downsample(2) : g;
  if (lodLevel >= 1 && typeof outGrid.pruneFloatingVoxels === 'function') outGrid.pruneFloatingVoxels();
  return finish(entryId, outGrid, { ...ctx, lodLevel }, { atomicSpec, furnishingMeta });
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
