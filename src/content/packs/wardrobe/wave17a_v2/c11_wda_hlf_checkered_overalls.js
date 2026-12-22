/**
 * @file src/content/packs/wardrobe/wave17a_v2/c11_wda_hlf_checkered_overalls.js
 * Wave-17A V2 Handcrafted Lower Outfit (G-OPT1, L2): Halfling Checkered Cotton Dungarees.
 * Short-legged green-and-brown gingham checkered cotton trousers with reinforced knee patches,
 * front bib apron pouch, and brass suspender buckles.
 * Zero three imports. Lazy build export. Zero U+00B7/emoji.
 */

import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
  makeScaledPaint,
} from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import {
  normalizeHexNumber,
  scaleLinearHex,
  hexNumberToString,
} from '../../../../avatar/HumanoidBodyCage.js';

const DUNG_ID = 'c11_wda_hlf_checkered_overalls';
const CELL = 0.01;
const GAP = 0.024;
const DUNG_MATS = Object.freeze(['fabric', 'leather', 'brass']);
const SAFE = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 2,
  id: DUNG_ID,
  entryId: DUNG_ID,
  label: 'Halfling Checkered Cotton Dungarees',
  labelZh: '半身人背带裤',
  hostSlot: 'lower_outfit',
  slot: 'lower_outfit',
  mountSlots: Object.freeze(['outer_bottom']),
  layer: 2,
  layerToken: 'L2',
  shellOffsetMeters: GAP,
  clearanceM: GAP,
  optTier: 'G-OPT1',
  hasSplitSkirt: false,
  hasDynamicCloth: false,
  voxelSizeMeters: CELL,
  materialId: 'fabric',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['pelvis', 'thigh.L', 'thigh.R', 'shin.L', 'shin.R']),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze(['PELVIS', 'THIGH_L', 'THIGH_R', 'SHIN_L', 'SHIN_R']),
  preserveMask: SAFE,
  declaredOpenings: Object.freeze(['waist', 'hem.L', 'hem.R']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal', 'leather']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/wardrobe/civilian_wardrobe_17race_a/mastercraftPart1.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function dungPalette(opt) {
  const s = opt?.dyePalette && typeof opt.dyePalette === 'object' ? opt.dyePalette : {};
  const green = normalizeHexNumber(s.primary, 0x456b46);
  const brown = normalizeHexNumber(s.secondary, 0x6b4c32);
  const cream = normalizeHexNumber(s.accent, 0xd8d1b8);
  const brass = normalizeHexNumber(s.metal, 0xc99c42);
  const patch = normalizeHexNumber(s.leather, 0x563922);
  return {
    primary: hexNumberToString(green),
    secondary: hexNumberToString(brown),
    accent: hexNumberToString(cream),
    metal: hexNumberToString(brass),
    leather: hexNumberToString(patch),
    c: { green, greenD: scaleLinearHex(green, 0.70), brown, cream, brass, patch },
  };
}

export function build(options = {}) {
  const cfg = options && typeof options === 'object' ? options : {};
  const pal = dungPalette(cfg);
  const vg = new VoxelCraftGrid(52, 62, 42, { voxelSizeMeters: CELL, materialKeys: DUNG_MATS });

  const cGrn = makeScaledPaint('silk', pal.c.green, CELL, { blendBase: 0.36 });
  const cGrnD = makeScaledPaint('silk', pal.c.greenD, CELL, { blendBase: 0.42 });
  const cBrn = makeScaledPaint('silk', pal.c.brown, CELL, { blendBase: 0.38 });
  const cCrm = makeScaledPaint('silk', pal.c.cream, CELL, { blendBase: 0.28 });
  const cBras = makeScaledPaint('metal', pal.c.brass, CELL, { blendBase: 0.22 });
  const cPat = makeScaledPaint('timber', pal.c.patch, CELL, { blendBase: 0.42 });

  const cx = 26;
  const cz = 21;
  const put = (x, y, z, col, m) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (ix >= 2 && ix < 50 && iy >= 2 && iy < 60 && iz >= 2 && iz < 40) vg.set(ix, iy, iz, col, m);
  };
  const clr = (x, y, z) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (ix >= 2 && ix < 50 && iy >= 2 && iy < 60 && iz >= 2 && iz < 40) vg.clear(ix, iy, iz);
  };

  const checkColor = (x, y, z) => {
    const gx = Math.floor(x / 3) % 2 === 0;
    const gy = Math.floor(y / 3) % 2 === 0;
    if (gx && gy) return cGrn(x, y, z);
    if (!gx && !gy) return cBrn(x, y, z);
    return (x + y) % 2 === 0 ? cGrnD(x, y, z) : cCrm(x, y, z);
  };

  // Bifurcated trouser legs (y=5..27) meeting cleanly at crotch gusset
  for (const side of [-1, 1]) {
    const legCx = cx + side * 8.8;
    for (let y = 5; y <= 27; y += 1) {
      const f = (27 - y) / 22;
      const rx = 8.4 - f * 0.9;
      const rz = 9.0 - f * 1.0;
      const isKnee = y >= 13 && y <= 19;
      const isCuff = y <= 7;
      const n = Math.ceil((2 * Math.PI * (rx + 1)) / 0.36);
      for (let i = 0; i < n; i += 1) {
        const a = (i / n) * Math.PI * 2;
        const ca = Math.cos(a);
        const sa = Math.sin(a);
        for (let t = 0; t <= 1.8; t += 0.65) {
          const px = legCx + ca * (rx - t);
          const pz = cz + sa * (rz - t);
          if (isCuff) {
            put(px, y, pz, cCrm(px, y, pz), 1);
          } else if (isKnee && sa > 0.45 && Math.abs(ca) < 0.72) {
            put(px, y, pz, cPat(px, y, pz), 2);
          } else {
            put(px, y, pz, checkColor(Math.round(px), y, Math.round(pz)), 1);
          }
        }
      }
    }
  }

  // Pelvis / waistband bridge (y=25..38) forming clean hollow waist-to-leg Y-bifurcation
  for (let y = 25; y <= 38; y += 1) {
    const rx = 17.8;
    const rz = 13.4;
    const n = Math.ceil((2 * Math.PI * (rx + 1)) / 0.36);
    for (let i = 0; i < n; i += 1) {
      const a = (i / n) * Math.PI * 2;
      const ca = Math.cos(a);
      const sa = Math.sin(a);
      for (let t = 0; t <= 2.0; t += 0.65) {
        const px = cx + ca * (rx - t);
        const pz = cz + sa * (rz - t);
        const isBand = y >= 35;
        put(px, y, pz, isBand ? cPat(px, y, pz) : checkColor(Math.round(px), y, Math.round(pz)), isBand ? 2 : 1);
      }
    }
  }
  // Thin arched crotch Y-bifurcation clearing interior overlapping leg walls
  for (let y = 23; y <= 34; y += 1) {
    const archHalfW = y <= 24 ? 1.5 : (y <= 26 ? 3.5 : 6.0);
    const zLimit = 10.6;
    for (let dx = -archHalfW; dx <= archHalfW; dx += 1) {
      for (let dz = -zLimit; dz <= zLimit; dz += 1) {
        if ((dx / 17.0) ** 2 + (dz / 11.0) ** 2 < 0.88) {
          if (y >= 26) {
            clr(cx + dx, y, cz + dz);
          } else if (Math.abs(dx) <= 1 && Math.abs(dz) >= 5.5) {
            put(cx + dx, y, cz + dz, cGrnD(cx + dx, y, cz + dz), 1);
          }
        }
      }
    }
  }
  // Slim curved underside crotch saddle joining inner thighs cleanly
  for (let dz = -8; dz <= 8; dz += 1) {
    const sag = Math.round((1 - (dz / 8) ** 2) * 1.2);
    const sy = 25 - sag;
    put(cx, sy, cz + dz, cGrnD(cx, sy, cz + dz), 1);
    put(cx - 1, sy, cz + dz, cGrnD(cx - 1, sy, cz + dz), 1);
    put(cx + 1, sy, cz + dz, cGrnD(cx + 1, sy, cz + dz), 1);
  }

  // Front overall bib with brass button clasps & gardening pouch pocket (y=38..49)
  for (let y = 38; y <= 49; y += 1) {
    const hw = 7.8;
    for (let dx = -hw; dx <= hw; dx += 1) {
      const px = cx + dx;
      const pz = cz + 13.0;
      const clasp = y >= 47 && Math.abs(Math.abs(dx) - 5.5) <= 1.2;
      const pocket = y >= 40 && y <= 45 && Math.abs(dx) <= 4.2;
      put(px, y, pz, clasp ? cBras(px, y, pz) : (pocket ? cPat(px, y, pz) : checkColor(px, y, pz)), clasp ? 3 : (pocket ? 2 : 1));
      put(px, y, pz - 0.8, cGrnD(px, y, pz - 0.8), 1);
    }
  }

  // Back overall bib connecting cleanly to rear waistband (y=38..47)
  for (let y = 38; y <= 47; y += 1) {
    const hw = 7.2 - (y - 38) * 0.14;
    for (let dx = -Math.ceil(hw); dx <= Math.ceil(hw); dx += 1) {
      const px = cx + dx;
      const pz = cz - 12.8;
      const trim = y === 47 || Math.abs(dx) >= Math.floor(hw);
      put(px, y, pz, trim ? cPat(px, y, pz) : checkColor(px, y, pz), trim ? 2 : 1);
      put(px, y, pz + 0.8, cGrnD(px, y, pz + 0.8), 1);
    }
  }

  // Sturdy woven checkered shoulder straps arching over both shoulders from front bib to back bib
  for (const side of [-1, 1]) {
    const steps = 44;
    for (let s = 0; s <= steps; s += 1) {
      const u = s / steps; // 0 = front bib top, 1 = back bib top
      const angle = u * Math.PI; // 0..PI over shoulder arch
      const strapCx = cx + side * (5.6 + Math.sin(angle) * 2.2);
      const strapCy = 47.0 + Math.sin(angle) * 10.6;
      const strapCz = cz + Math.cos(angle) * 13.0;
      const nearFrontClasp = u < 0.08;
      for (let w = -1; w <= 1; w += 1) {
        const px = Math.round(strapCx + w);
        const py = Math.round(strapCy);
        const pz = Math.round(strapCz);
        const col = nearFrontClasp ? cBras(px, py, pz) : (Math.abs(w) === 1 ? cPat(px, py, pz) : checkColor(px, py, pz));
        const mat = nearFrontClasp ? 3 : (Math.abs(w) === 1 ? 2 : 1);
        put(px, py, pz, col, mat);
        // Inner strap thickness along arch normal (inward toward shoulder)
        const ny = -Math.sin(angle) * 0.9;
        const nz = -Math.cos(angle) * 0.9;
        put(px, py + ny, pz + nz, cGrnD(px, py + ny, pz + nz), 1);
      }
    }
  }

  const handle = buildCraftAssetHandle(DUNG_ID, vg, {
    lodLevel: cfg.lod === 1 ? 1 : 0,
    id: DUNG_ID,
    entryId: DUNG_ID,
    slot: 'lower_outfit',
    hostSlot: 'lower_outfit',
    mountSlots: ['outer_bottom'],
    layer: 2,
    shellOffsetMeters: GAP,
    clearanceM: GAP,
    optTier: 'G-OPT1',
    materialId: 'fabric',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: CELL },
  });
  return {
    ...handle,
    grid: vg,
    materialKeys: DUNG_MATS,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: CELL },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: CELL },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
