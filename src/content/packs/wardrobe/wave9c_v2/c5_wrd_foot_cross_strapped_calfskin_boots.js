/**
 * @file src/content/packs/wardrobe/wave9c_v2/c5_wrd_foot_cross_strapped_calfskin_boots.js
 * Wave-9C V2 Handcrafted Paired Footwear (G-OPT1, L2): Cross-Strapped Calfskin Boots.
 * Balanced L/R anatomical calfskin riding boots, arched instep, rounded toe, stacked heel grounded at y=0, criss-cross straps.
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

const CALF_ID = 'c5_wrd_foot_cross_strapped_calfskin_boots';
const UNIT = 0.01;
const GAP = 0.023;
const C_MATS = Object.freeze(['leather', 'brass']);
const SAFE = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 2,
  id: CALF_ID,
  entryId: CALF_ID,
  label: 'Cross-Strapped Calfskin Boots',
  labelZh: '交叉束带小牛皮靴',
  hostSlot: 'footwear_shoes',
  slot: 'footwear_shoes',
  mountSlots: Object.freeze(['foot.L', 'foot.R']),
  layer: 2,
  layerToken: 'L2',
  shellOffsetMeters: GAP,
  clearanceM: GAP,
  optTier: 'G-OPT1',
  hasSplitSkirt: false,
  hasDynamicCloth: false,
  voxelSizeMeters: UNIT,
  materialId: 'leather',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['shin.L', 'shin.R', 'foot.L', 'foot.R']),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze(['FOOT_L', 'FOOT_R']),
  preserveMask: SAFE,
  declaredOpenings: Object.freeze(['calf.L', 'calf.R']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal', 'leather']),
  expectedConnectedComponents: 2,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/wardrobe/mastercraftPart2.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function calfColors(opts) {
  const s = opts?.dyePalette && typeof opts.dyePalette === 'object' ? opts.dyePalette : {};
  const cognac = normalizeHexNumber(s.leather, 0x6b3e24);
  const dark = normalizeHexNumber(s.secondary, 0x3b2316);
  const brass = normalizeHexNumber(s.metal, 0xd4a448);
  return {
    primary: hexNumberToString(cognac),
    secondary: hexNumberToString(dark),
    accent: hexNumberToString(brass),
    metal: hexNumberToString(brass),
    leather: hexNumberToString(cognac),
    v: { cognac, dark, sole: scaleLinearHex(dark, 0.55), brass },
  };
}

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const lod = o.lod === 1 ? 1 : 0;
  const pal = calfColors(o);

  const g = new VoxelCraftGrid(44, 42, 36, { voxelSizeMeters: UNIT, materialKeys: C_MATS });
  const cMain = makeScaledPaint('timber', pal.v.cognac, UNIT, { blendBase: 0.42 });
  const cStrap = makeScaledPaint('timber', pal.v.dark, UNIT, { blendBase: 0.46 });
  const cSole = makeScaledPaint('timber', pal.v.sole, UNIT, { blendBase: 0.52 });
  const cBrass = makeScaledPaint('metal', pal.v.brass, UNIT, { blendBase: 0.25 });

  const mark = (x, y, z, col, m) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (ix >= 2 && ix < 42 && iy >= 0 && iy < 40 && iz >= 2 && iz < 34) g.set(ix, iy, iz, col, m);
  };

  for (const sgn of [-1, 1]) {
    const cx = 22 + sgn * 10.6;
    // Stacked heel grounded at y=0..2 with arched waisted midfoot
    for (let z = 6; z <= 31; z += 1) {
      const f = (z - 6) / 25;
      const halfW = f < 0.28 ? 3.8 : (f < 0.52 ? 3.3 : (f < 0.72 ? 4.4 : Math.max(1.9, 4.4 - (f - 0.72) * 8.4)));
      const inArch = f >= 0.30 && f <= 0.48;
      for (let x = Math.floor(cx - halfW); x <= Math.ceil(cx + halfW); x += 1) {
        if (!inArch) mark(x, 0, z, cSole(x, 0, z), 1);
        mark(x, 1, z, cSole(x, 1, z), 1);
      }
    }

    // Smoothly tapered rounded toe box & arched instep
    for (let z = 7; z <= 31; z += 1) {
      const f = (z - 7) / 24;
      const halfW = f < 0.28 ? 3.7 : (f < 0.52 ? 3.2 : (f < 0.72 ? 4.3 : Math.max(1.8, 4.3 - (f - 0.72) * 8.6)));
      const maxY = f > 0.65 ? Math.round(8.2 * (1 - ((f - 0.65) / 0.35) ** 1.5) + 1.5) : Math.round(13.0 - Math.max(0, f - 0.25) * 11.5);
      for (let y = 1; y <= maxY; y += 1) {
        for (let x = Math.floor(cx - halfW); x <= Math.ceil(cx + halfW); x += 1) {
          const dx = Math.abs(x - cx);
          if (dx < halfW - 1.5 && y < maxY - 1 && z < 28) continue;
          mark(x, y, z, cMain(x, y, z), 1);
        }
      }
    }

    // Mid-calf shaft with criss-crossing buckled leather straps (y=11..35)
    for (let y = 11; y <= 35; y += 1) {
      const u = (y - 11) / 24;
      const rx = 4.6 + u * 1.6;
      const rz = 5.2 + u * 1.2;
      const cz = 13.0;
      for (let z = Math.floor(cz - rz - 1); z <= Math.ceil(cz + rz + 1); z += 1) {
        for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x += 1) {
          const dx = x - cx;
          const dz = z - cz;
          if ((dx / rx) ** 2 + (dz / rz) ** 2 > 1.0) continue;
          if ((dx / (rx - 1.8)) ** 2 + (dz / (rz - 1.8)) ** 2 < 1.0) continue;
          const diag1 = Math.abs((y - 20) - dx * 1.1) <= 1.2;
          const diag2 = Math.abs((y - 24) + dx * 1.1) <= 1.2;
          const rim = y >= 33;
          const isBuckle = (diag1 || diag2) && sgn * dx > rx * 0.55 && Math.abs(dz) <= 1.2;
          mark(x, y, z, isBuckle ? cBrass(x, y, z) : (rim || diag1 || diag2 ? cStrap(x, y, z) : cMain(x, y, z)), isBuckle ? 2 : 1);
        }
      }
    }
  }

  const handle = buildCraftAssetHandle(CALF_ID, g, {
    lodLevel: lod,
    id: CALF_ID,
    entryId: CALF_ID,
    slot: 'footwear_shoes',
    hostSlot: 'footwear_shoes',
    mountSlots: ['foot.L', 'foot.R'],
    layer: 2,
    shellOffsetMeters: GAP,
    clearanceM: GAP,
    optTier: 'G-OPT1',
    materialId: 'leather',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: UNIT },
  });
  return {
    ...handle,
    grid: g,
    materialKeys: C_MATS,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: UNIT },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: UNIT },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
