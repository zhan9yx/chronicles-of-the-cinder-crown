/**
 * @file src/content/packs/wardrobe/wave15b_v2/c7_cloth_hem_traveler_short_kirtle.js
 * Wave-15B V2 Handcrafted Lower Outfit (G-OPT1, L2): Traveler Short Kirtle.
 * Knee-length box-pleated sage travel kirtle with knotted oatmeal waistband and stitched leather travel hem.
 */

import { VoxelCraftGrid, buildCraftAssetHandle, makeScaledPaint } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, scaleLinearHex, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const KIRTLE_ID = 'c7_cloth_hem_traveler_short_kirtle';
const RES = 0.01;
const OFF_M = 0.022;
const KEY_MATS = Object.freeze(['fabric', 'silk', 'leather', 'brass']);
const PRESERVE = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 2,
  id: KIRTLE_ID,
  entryId: KIRTLE_ID,
  label: 'Traveler Short Kirtle',
  labelZh: '行旅短褶裙',
  hostSlot: 'lower_outfit',
  slot: 'lower_outfit',
  mountSlots: Object.freeze(['outer_bottom']),
  layer: 2,
  layerToken: 'L2',
  shellOffsetMeters: OFF_M,
  clearanceM: OFF_M,
  optTier: 'G-OPT1',
  hasSplitSkirt: false,
  hasDynamicCloth: false,
  voxelSizeMeters: RES,
  materialId: 'fabric',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['pelvis', 'thigh.L', 'thigh.R']),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze(['PELVIS', 'THIGH_L', 'THIGH_R']),
  preserveMask: PRESERVE,
  declaredOpenings: Object.freeze(['waist', 'hem']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal', 'leather']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/wardrobe/route_c_soft_cloth_parts/mastercraftPart1.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function kirtlePalette(opt) {
  const dp = opt?.dyePalette && typeof opt.dyePalette === 'object' ? opt.dyePalette : {};
  const sage = normalizeHexNumber(dp.primary, 0x678062);
  const oat = normalizeHexNumber(dp.secondary, 0xd6cbb5);
  const hide = normalizeHexNumber(dp.leather, 0x5c3e26);
  const brass = normalizeHexNumber(dp.metal, 0xc39c52);
  return {
    primary: hexNumberToString(sage),
    secondary: hexNumberToString(oat),
    accent: hexNumberToString(oat),
    metal: hexNumberToString(brass),
    leather: hexNumberToString(hide),
    raw: {
      sage,
      sageFold: scaleLinearHex(sage, 0.72),
      oat,
      oatShade: scaleLinearHex(oat, 0.8),
      hide,
      brass,
    },
  };
}

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const lod = o.lod === 1 ? 1 : 0;
  const pal = kirtlePalette(o);

  // Pelvis at 1.14 scale: rx=0.1782m, rz=0.1339m -> grid width >= 46v, depth >= 36v
  const vg = new VoxelCraftGrid(52, 44, 42, { voxelSizeMeters: RES, materialKeys: KEY_MATS });
  const cSage = makeScaledPaint('silk', pal.raw.sage, RES, { blendBase: 0.44 });
  const cFold = makeScaledPaint('silk', pal.raw.sageFold, RES, { blendBase: 0.46 });
  const cOat = makeScaledPaint('silk', pal.raw.oat, RES, { blendBase: 0.38 });
  const cOatD = makeScaledPaint('silk', pal.raw.oatShade, RES, { blendBase: 0.4 });
  const cHide = makeScaledPaint('timber', pal.raw.hide, RES, { blendBase: 0.42 });
  const cBrass = makeScaledPaint('metal', pal.raw.brass, RES, { blendBase: 0.25 });

  const cx = 26;
  const cz = 21;

  for (let y = 4; y <= 39; y += 1) {
    const drop = (39 - y) / 35;
    const isBand = y >= 34;
    const isHem = y <= 8;
    const baseRx = 18.6 + Math.pow(drop, 1.15) * 4.6;
    const baseRz = 14.2 + Math.pow(drop, 1.15) * 3.8;
    const wall = isBand ? 2.6 : 2.2;

    for (let z = 2; z <= 39; z += 1) {
      for (let x = 2; x <= 49; x += 1) {
        const dx = x - cx;
        const dz = z - cz;
        const theta = Math.atan2(dz, dx);
        const pleat = isBand ? 0 : Math.cos(theta * 14) * (0.35 + drop * 0.95);
        const rx = baseRx + pleat;
        const rz = baseRz + pleat * 0.85;

        const outD = (dx / rx) ** 2 + (dz / rz) ** 2;
        const inD = (dx / (rx - wall)) ** 2 + (dz / (rz - wall)) ** 2;
        if (outD > 1.0 || inD < 1.0) continue;

        if (isBand) {
          const isBuckle = dz > 0 && Math.abs(dx) <= 2.2 && y >= 35 && y <= 38;
          const isBelt = y === 36 || y === 37;
          const col = isBuckle ? cBrass(x, y, z) : (isBelt ? cHide(x, y, z) : cOat(x, y, z));
          vg.set(x, y, z, col, isBuckle ? 4 : isBelt ? 3 : 2);
        } else if (isHem) {
          const isTrim = y === 6 || y === 7;
          const col = isTrim ? cOatD(x, y, z) : cHide(x, y, z);
          vg.set(x, y, z, col, isTrim ? 2 : 3);
        } else {
          const inCrease = pleat < -0.15;
          const col = inCrease ? cFold(x, y, z) : cSage(x, y, z);
          vg.set(x, y, z, col, 1);
        }
      }
    }
  }

  // Knotted oatmeal sash tail draping down right-front hip (connected directly to waist band)
  for (let y = 14; y <= 35; y += 1) {
    const f = (35 - y) / 21;
    const sx = cx + 9.5 + f * 2.2;
    const sz = cz + 13.8 + f * 2.4;
    for (let dx = -2; dx <= 2; dx += 1) {
      for (let dz = -1; dz <= 1; dz += 1) {
        if (y === 14 && Math.abs(dx) === 2) continue;
        const px = Math.round(sx + dx);
        const pz = Math.round(sz + dz);
        const col = Math.abs(dx) === 2 ? cOatD(px, y, pz) : cOat(px, y, pz);
        vg.set(px, y, pz, col, 2);
      }
    }
  }

  const handle = buildCraftAssetHandle(KIRTLE_ID, vg, {
    lodLevel: lod,
    id: KIRTLE_ID,
    entryId: KIRTLE_ID,
    slot: 'lower_outfit',
    hostSlot: 'lower_outfit',
    mountSlots: ['outer_bottom'],
    layer: 2,
    shellOffsetMeters: OFF_M,
    clearanceM: OFF_M,
    optTier: 'G-OPT1',
    materialId: 'fabric',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: RES },
  });

  return {
    ...handle,
    grid: vg,
    clothParts: ASSET_ENTRY.clothParts,
    materialKeys: KEY_MATS,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: RES },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: RES },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
