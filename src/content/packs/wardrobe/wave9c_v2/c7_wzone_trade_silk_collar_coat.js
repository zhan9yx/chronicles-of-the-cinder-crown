/**
 * @file src/content/packs/wardrobe/wave9c_v2/c7_wzone_trade_silk_collar_coat.js
 * Wave-9C V2 Handcrafted Upper Outfit (G-OPT12, L2): Trader Silk-Collar Coat.
 * Wide contrasting silk shawl lapels, double-row brass buttons, turned-back cuffs, swallowtail split skirts.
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

const ITEM_SLUG = 'c7_wzone_trade_silk_collar_coat';
const STEP_M = 0.01;
const GAP_M = 0.024;
const PALETTE_MATS = Object.freeze(['fabric', 'silk', 'brass']);
const PROTECTED_MASK = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 2,
  id: ITEM_SLUG,
  entryId: ITEM_SLUG,
  label: 'Trader Silk-Collar Coat',
  labelZh: '商旅丝领长外套',
  hostSlot: 'upper_outfit',
  slot: 'upper_outfit',
  mountSlots: Object.freeze(['outer_top']),
  layer: 2,
  layerToken: 'L2',
  shellOffsetMeters: GAP_M,
  clearanceM: GAP_M,
  optTier: 'G-OPT12',
  hasSplitSkirt: true,
  hasDynamicCloth: false,
  voxelSizeMeters: STEP_M,
  materialId: 'fabric',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze([
    'pelvis', 'skirt_F', 'skirt_B', 'spine', 'chest',
    'shoulder.L', 'shoulder.R', 'upperArm.L', 'upperArm.R', 'forearm.L', 'forearm.R',
  ]),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze(['CHEST', 'BACK', 'ABDOMEN', 'HIP', 'UPPER_ARM_L', 'UPPER_ARM_R', 'FOREARM_L', 'FOREARM_R']),
  preserveMask: PROTECTED_MASK,
  declaredOpenings: Object.freeze(['neck', 'armhole.L', 'armhole.R', 'cuff.L', 'cuff.R', 'hem', 'slit.L', 'slit.R']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal', 'leather']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/wardrobe/legacy_wardrobe_zone_meta/mastercraftPart1.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function pickTraderSwatches(options) {
  const src = options?.dyePalette && typeof options.dyePalette === 'object' ? options.dyePalette : {};
  const plum = normalizeHexNumber(src.primary, 0x4b2438);
  const ivory = normalizeHexNumber(src.secondary, 0xd8cdb8);
  const brass = normalizeHexNumber(src.metal, 0xd7a84e);
  return {
    primary: hexNumberToString(plum),
    secondary: hexNumberToString(ivory),
    accent: hexNumberToString(brass),
    metal: hexNumberToString(brass),
    leather: hexNumberToString(normalizeHexNumber(src.leather, 0x3b251c)),
    v: { plum, plumShade: scaleLinearHex(plum, 0.62), ivory, brass },
  };
}

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const lod = o.lod === 1 ? 1 : 0;
  const sw = pickTraderSwatches(o);

  const grid = new VoxelCraftGrid(74, 88, 48, { voxelSizeMeters: STEP_M, materialKeys: PALETTE_MATS });
  const cWool = makeScaledPaint('silk', sw.v.plum, STEP_M, { blendBase: 0.45 });
  const cShade = makeScaledPaint('silk', sw.v.plumShade, STEP_M, { blendBase: 0.48 });
  const cSilk = makeScaledPaint('silk', sw.v.ivory, STEP_M, { blendBase: 0.36 });
  const cBrass = makeScaledPaint('metal', sw.v.brass, STEP_M, { blendBase: 0.28 });

  const midX = 37;
  const midZ = 24;
  const place = (x, y, z, col, mat) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (ix >= 2 && ix < 72 && iy >= 2 && iy < 86 && iz >= 2 && iz < 46) grid.set(ix, iy, iz, col, mat);
  };

  // Swallowtail merchant coat with parted front, wide silk shawl lapels, double-row brass buttons
  for (let y = 4; y <= 76; y += 1) {
    const isTail = y <= 36;
    const isLapel = y >= 50 && y <= 74;
    const isShoulder = y >= 68;

    let rx = 17.4;
    let rz = 13.0;
    if (isTail) {
      const f = (36 - y) / 32;
      rx = 17.2 + f * 5.6;
      rz = 12.8 + f * 3.8;
    } else if (isShoulder) {
      const f = (y - 68) / 8;
      rx = 20.0 * (1 - f * 0.48);
      rz = 14.4 * (1 - f * 0.38);
    } else {
      const f = (y - 36) / 32;
      rx = 16.8 + f * 3.2;
      rz = 12.6 + Math.sin(f * Math.PI * 0.85) * 1.8;
    }

    const thick = isShoulder ? 3.2 : 2.1;
    for (let z = Math.floor(midZ - rz - 2); z <= Math.ceil(midZ + rz + 2); z += 1) {
      for (let x = Math.floor(midX - rx - 2); x <= Math.ceil(midX + rx + 2); x += 1) {
        const dx = x - midX;
        const dz = z - midZ;
        const qO = (dx / rx) ** 2 + (dz / rz) ** 2;
        const qI = (dx / Math.max(2, rx - thick)) ** 2 + (dz / Math.max(2, rz - thick)) ** 2;
        if (qO > 1.0 || qI < 1.0) continue;

        // Wide open lateral slits separating front & swallowtail back skirts (y=4..28)
        if (isTail && y <= 28 && Math.abs(dz) <= 4.0) continue;
        // Cut-away swallowtail notch at front lower edge (front shorter than back)
        if (isTail && dz > 0 && y < 18 && Math.abs(dx) < (18 - y) * 0.85) continue;

        // Wide contrasting silk shawl lapel V-shape
        const lapelHalfW = isLapel ? 3.5 + (y - 50) * 0.25 : 0;
        const onShawl = isLapel && dz > 0 && Math.abs(dx) <= lapelHalfW && Math.abs(dx) >= lapelHalfW - 3.6;
        if (onShawl) {
          place(x, y, z + 1, cSilk(x, y, z), 2);
          continue;
        }
        // Double-row brass buttons down front torso
        const onBtn = dz > 0 && y >= 38 && y <= 52 && y % 5 === 0 && (Math.abs(dx) === 3 || Math.abs(dx) === 4);
        if (onBtn) place(x, y, z + 1, cBrass(x, y, z), 3);

        place(x, y, z, y <= 6 && dz < 0 ? cSilk(x, y, z) : (dz < 0 ? cShade(x, y, z) : cWool(x, y, z)), y <= 6 && dz < 0 ? 2 : 1);
      }
    }
  }

  // Deep turned-back silk cuffs on angled tailored sleeves
  for (const sgn of [-1, 1]) {
    for (let i = 0; i <= 32; i += 1) {
      const t = i / 32;
      const ax = midX + sgn * (19.0 + t * 11.4);
      const ay = 64.0 - (t ** 1.15) * 33.0;
      const az = midZ + t * 4.2;
      const r = t > 0.78 ? 6.4 : 5.2 - t * 0.7;
      for (let a = 0; a < 36; a += 1) {
        const phi = (a / 36) * Math.PI * 2;
        const px = ax + Math.cos(phi) * r * 0.7;
        const py = ay + Math.cos(phi) * r * 0.72;
        const pz = az + Math.sin(phi) * r;
        const cuff = t > 0.78;
        place(px, py, pz, cuff ? (i === 27 ? cBrass(px, py, pz) : cSilk(px, py, pz)) : cWool(px, py, pz), cuff ? (i === 27 ? 3 : 2) : 1);
      }
    }
  }

  const handle = buildCraftAssetHandle(ITEM_SLUG, grid, {
    lodLevel: lod,
    id: ITEM_SLUG,
    entryId: ITEM_SLUG,
    slot: 'upper_outfit',
    hostSlot: 'upper_outfit',
    mountSlots: ['outer_top'],
    layer: 2,
    shellOffsetMeters: GAP_M,
    clearanceM: GAP_M,
    optTier: 'G-OPT12',
    hasSplitSkirt: true,
    materialId: 'fabric',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: STEP_M },
  });
  return {
    ...handle,
    grid,
    materialKeys: PALETTE_MATS,
    dyePalette: sw,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: STEP_M },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: STEP_M },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
