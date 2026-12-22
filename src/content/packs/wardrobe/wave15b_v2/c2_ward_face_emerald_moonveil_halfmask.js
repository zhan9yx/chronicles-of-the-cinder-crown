/**
 * @file src/content/packs/wardrobe/wave15b_v2/c2_ward_face_emerald_moonveil_halfmask.js
 * Wave-15B V2 Handcrafted Face Accessory (G-OPT1, L1): Emerald Moonveil Half-Mask.
 * Delicate emerald-jade silk half-veil with crescent silver nose-bridge clasp, gilded cheek filigree, and rear tie ribbon.
 */

import { VoxelCraftGrid, buildCraftAssetHandle, makeScaledPaint } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, scaleLinearHex, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const VEIL_ID = 'c2_ward_face_emerald_moonveil_halfmask';
const U = 0.01;
const OFF = 0.015;
const MAT_KEYS = Object.freeze(['silk', 'forged_metal', 'brass']);
const SAFE = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 2,
  id: VEIL_ID,
  entryId: VEIL_ID,
  label: 'Emerald Moonveil Half-Mask',
  labelZh: '翠环月丝刺绣半面纱',
  hostSlot: 'face_accessory',
  slot: 'face_accessory',
  mountSlots: Object.freeze(['mask']),
  layer: 1,
  layerToken: 'L1',
  shellOffsetMeters: OFF,
  clearanceM: OFF,
  optTier: 'G-OPT1',
  hasSplitSkirt: false,
  hasDynamicCloth: false,
  voxelSizeMeters: U,
  materialId: 'silk',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['head']),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze([]),
  preserveMask: SAFE,
  declaredOpenings: Object.freeze(['head_interior', 'eye_window']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal', 'leather']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/wardrobe/garmentCatalog.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const lod = o.lod === 1 ? 1 : 0;
  const dp = o?.dyePalette && typeof o.dyePalette === 'object' ? o.dyePalette : {};
  const jade = normalizeHexNumber(dp.primary, 0x206e56);
  const seafoam = normalizeHexNumber(dp.secondary, 0x5ab898);
  const silver = normalizeHexNumber(dp.metal, 0xd8e6ec);
  const gold = normalizeHexNumber(dp.accent, 0xdfb962);

  const pal = {
    primary: hexNumberToString(jade),
    secondary: hexNumberToString(seafoam),
    accent: hexNumberToString(gold),
    metal: hexNumberToString(silver),
    leather: hexNumberToString(0x1b4236),
  };

  const g = new VoxelCraftGrid(28, 22, 28, { voxelSizeMeters: U, materialKeys: MAT_KEYS });
  const cJade = makeScaledPaint('silk', jade, U, { blendBase: 0.4 });
  const cJadeD = makeScaledPaint('silk', scaleLinearHex(jade, 0.65), U, { blendBase: 0.44 });
  const cFoam = makeScaledPaint('silk', seafoam, U, { blendBase: 0.34 });
  const cSilver = makeScaledPaint('metal', silver, U, { blendBase: 0.22 });
  const cGold = makeScaledPaint('metal', gold, U, { blendBase: 0.24 });

  const cx = 14;
  const cz = 14;
  const put = (x, y, z, col, m) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (ix >= 1 && ix < 27 && iy >= 1 && iy < 21 && iz >= 1 && iz < 27) g.set(ix, iy, iz, col, m);
  };

  // Continuous silk tie-band wrapping around ears and back of head (y=12..14)
  const rx = 10.6;
  const rz = 11.0;
  const steps = Math.ceil((Math.PI * 2) / (0.35 / rz));
  for (let i = 0; i < steps; i += 1) {
    const th = (i / steps) * Math.PI * 2;
    const ca = Math.cos(th);
    const sa = Math.sin(th);
    for (let dy = 0; dy <= 2; dy += 1) {
      const py = 12 + dy;
      const px = cx + ca * rx;
      const pz = cz + sa * rz;
      const isTrim = dy === 2 && sa > 0.1;
      put(px, py, pz, isTrim ? cGold(px, py, pz) : cJadeD(px, py, pz), isTrim ? 3 : 1);
      put(cx + ca * (rx + 0.8), py, cz + sa * (rz + 0.8), isTrim ? cGold(px, py, pz) : cJade(px, py, pz), isTrim ? 3 : 1);
    }
  }

  // Draped pointed silk half-veil covering nose, cheeks, and chin (front arc +z, y=3..14)
  const frontSteps = 60;
  for (let i = 0; i <= frontSteps; i += 1) {
    const th = Math.PI * 0.12 + (i / frontSteps) * Math.PI * 0.76;
    const ca = Math.cos(th);
    const sa = Math.sin(th);
    // Pointed V-drop at chin center
    const centerFactor = Math.max(0, sa);
    const minY = Math.round(11 - centerFactor * 7.5);
    const topY = Math.round(14 + (centerFactor > 0.92 ? 1.5 : 0));
    for (let y = minY; y <= topY; y += 1) {
      const drapeOut = (14 - y) * 0.14;
      const pleat = Math.sin(ca * 10) * 0.35;
      for (let t = 0; t < 2; t += 1) {
        const px = cx + ca * (rx + 0.6 + drapeOut + pleat - t * 0.75);
        const pz = cz + sa * (rz + 0.6 + drapeOut + pleat - t * 0.75);
        const isEdge = y === minY || y === topY;
        const isFiligree = (y === minY + 2) && (i % 4 === 0);
        const isMoon = y >= 13 && Math.abs(ca) < 0.18;
        let col = t === 0 ? cJade(px, y, pz) : cJadeD(px, y, pz);
        let mat = 1;
        if (isMoon) {
          col = cSilver(px, y, pz);
          mat = 2;
        } else if (isEdge || isFiligree) {
          col = cGold(px, y, pz);
          mat = 3;
        } else if (y === minY + 1 || Math.abs(ca) < 0.25 && y === 9) {
          col = cFoam(px, y, pz);
          mat = 1;
        }
        put(px, y, pz, col, mat);
      }
    }
  }

  // Trailing silk knot bow at back of head (z = cz - rz - 0.8)
  for (let y = 7; y <= 13; y += 1) {
    const spread = (13 - y) * 0.35;
    put(cx - 1 - spread, y, cz - 11.6, cFoam(cx - 1 - spread, y, cz - 12), 1);
    put(cx + 1 + spread, y, cz - 11.6, cFoam(cx + 1 + spread, y, cz - 12), 1);
  }

  const handle = buildCraftAssetHandle(VEIL_ID, g, {
    lodLevel: lod,
    id: VEIL_ID,
    entryId: VEIL_ID,
    slot: 'face_accessory',
    hostSlot: 'face_accessory',
    mountSlots: ['mask'],
    layer: 1,
    shellOffsetMeters: OFF,
    clearanceM: OFF,
    optTier: 'G-OPT1',
    materialId: 'silk',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: U },
  });

  return {
    ...handle,
    grid: g,
    clothParts: ASSET_ENTRY.clothParts,
    materialKeys: MAT_KEYS,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: U },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: U },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
