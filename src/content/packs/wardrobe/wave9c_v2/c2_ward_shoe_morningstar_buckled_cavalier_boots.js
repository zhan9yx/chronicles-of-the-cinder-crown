/**
 * @file src/content/packs/wardrobe/wave9c_v2/c2_ward_shoe_morningstar_buckled_cavalier_boots.js
 * Wave-9C V2 Handcrafted Paired Footwear (G-OPT1, L2): Morningstar Buckled Cavalier Boots.
 * Knee-high sculpted boots with dramatic flared folded cavalier bucket cuffs, pinched ankles, brass spur straps.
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

const CAV_ID = 'c2_ward_shoe_morningstar_buckled_cavalier_boots';
const V_SZ = 0.01;
const OFF = 0.024;
const CV_MATS = Object.freeze(['leather', 'brass', 'silk']);
const SAFE = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 2,
  id: CAV_ID,
  entryId: CAV_ID,
  label: 'Morningstar Buckled Cavalier Boots',
  labelZh: '晨星翻口骑士长靴',
  hostSlot: 'footwear_shoes',
  slot: 'footwear_shoes',
  mountSlots: Object.freeze(['foot.L', 'foot.R']),
  layer: 2,
  layerToken: 'L2',
  shellOffsetMeters: OFF,
  clearanceM: OFF,
  optTier: 'G-OPT1',
  hasSplitSkirt: false,
  hasDynamicCloth: false,
  voxelSizeMeters: V_SZ,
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
  sourceRefPath: 'src/content/packs/wardrobe/mastercraftPart1.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function cavPalette(opts) {
  const s = opts?.dyePalette && typeof opts.dyePalette === 'object' ? opts.dyePalette : {};
  const hide = normalizeHexNumber(s.leather, 0x2c201b);
  const trim = normalizeHexNumber(s.secondary, 0x6f2228);
  const brass = normalizeHexNumber(s.metal, 0xe0b24d);
  return {
    primary: hexNumberToString(hide),
    secondary: hexNumberToString(trim),
    accent: hexNumberToString(brass),
    metal: hexNumberToString(brass),
    leather: hexNumberToString(hide),
    h: { hide, sole: scaleLinearHex(hide, 0.50), trim, brass },
  };
}

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const lod = o.lod === 1 ? 1 : 0;
  const pal = cavPalette(o);

  // Tall knee-high cavalier silhouette with flared bucket cuff (height 50cm vs 34-40cm others)
  const g = new VoxelCraftGrid(48, 52, 38, { voxelSizeMeters: V_SZ, materialKeys: CV_MATS });
  const cHide = makeScaledPaint('timber', pal.h.hide, V_SZ, { blendBase: 0.42 });
  const cSole = makeScaledPaint('timber', pal.h.sole, V_SZ, { blendBase: 0.52 });
  const cTrim = makeScaledPaint('silk', pal.h.trim, V_SZ, { blendBase: 0.40 });
  const cBrass = makeScaledPaint('metal', pal.h.brass, V_SZ, { blendBase: 0.25 });

  const draw = (x, y, z, col, m) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (ix >= 2 && ix < 46 && iy >= 0 && iy < 50 && iz >= 2 && iz < 36) g.set(ix, iy, iz, col, m);
  };

  for (const sgn of [-1, 1]) {
    const cx = 24 + sgn * 11.4;
    // Stacked cavalier heel grounded flush at y=0..2 with arched waisted midfoot
    for (let z = 6; z <= 32; z += 1) {
      const f = (z - 6) / 26;
      const halfW = f < 0.25 ? 3.8 : (f < 0.50 ? 3.2 : (f < 0.72 ? 4.4 : Math.max(1.8, 4.4 - (f - 0.72) * 9.0)));
      const arch = f >= 0.28 && f <= 0.46;
      for (let x = Math.floor(cx - halfW); x <= Math.ceil(cx + halfW); x += 1) {
        if (!arch) draw(x, 0, z, cSole(x, 0, z), 1);
        draw(x, 1, z, cSole(x, 1, z), 1);
      }
    }

    // Tapered toe spring & arched instep shell
    for (let z = 7; z <= 32; z += 1) {
      const f = (z - 7) / 25;
      const halfW = f < 0.25 ? 3.7 : (f < 0.50 ? 3.1 : (f < 0.72 ? 4.3 : Math.max(1.7, 4.3 - (f - 0.72) * 9.2)));
      const toeLift = f > 0.85 ? Math.round((f - 0.85) * 10) : 0;
      const maxY = f > 0.65 ? Math.round(7.8 * (1 - ((f - 0.65) / 0.35) ** 1.4) + 2 + toeLift) : Math.round(13.0 - Math.max(0, f - 0.25) * 12.0);
      for (let y = 1 + toeLift; y <= maxY; y += 1) {
        for (let x = Math.floor(cx - halfW); x <= Math.ceil(cx + halfW); x += 1) {
          const dx = Math.abs(x - cx);
          if (dx < halfW - 1.5 && y < maxY - 1 && z < 29) continue;
          draw(x, y, z, cHide(x, y, z), 1);
        }
      }
    }

    // High cavalier calf shaft with pinched ankle waist & dramatic flared bucket cuff (y=10..46)
    for (let y = 10; y <= 46; y += 1) {
      const u = (y - 10) / 36;
      const isBucket = y >= 37;
      const rx = isBucket ? 6.6 + ((y - 37) / 9) * 2.8 : 4.4 + u * 2.1;
      const rz = isBucket ? 7.0 + ((y - 37) / 9) * 2.4 : 4.9 + u * 1.9;
      const cz = 13.5;
      for (let z = Math.floor(cz - rz - 1); z <= Math.ceil(cz + rz + 1); z += 1) {
        for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x += 1) {
          const dx = x - cx;
          const dz = z - cz;
          if ((dx / rx) ** 2 + (dz / rz) ** 2 > 1.0) continue;
          if ((dx / (rx - 1.9)) ** 2 + (dz / (rz - 1.9)) ** 2 < 1.0) continue;
          const isSpurStrap = y === 12 || y === 13;
          const isSpurBuckle = isSpurStrap && sgn * dx > rx * 0.55 && Math.abs(dz) <= 1.6;
          draw(x, y, z, isSpurBuckle ? cBrass(x, y, z) : (isBucket && y === 37 ? cBrass(x, y, z) : (isBucket ? cTrim(x, y, z) : cHide(x, y, z))), isSpurBuckle || (isBucket && y === 37) ? 2 : (isBucket ? 3 : 1));
        }
      }
    }
  }

  const handle = buildCraftAssetHandle(CAV_ID, g, {
    lodLevel: lod,
    id: CAV_ID,
    entryId: CAV_ID,
    slot: 'footwear_shoes',
    hostSlot: 'footwear_shoes',
    mountSlots: ['foot.L', 'foot.R'],
    layer: 2,
    shellOffsetMeters: OFF,
    clearanceM: OFF,
    optTier: 'G-OPT1',
    materialId: 'leather',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: V_SZ },
  });
  return {
    ...handle,
    grid: g,
    materialKeys: CV_MATS,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: V_SZ },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: V_SZ },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
