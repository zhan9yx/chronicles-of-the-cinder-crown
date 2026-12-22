/**
 * @file src/content/packs/wardrobe/wave9c_v2/c11_wda_hum_linen_farmer_tunic.js
 * Wave-9C V2 Handcrafted Upper Outfit (G-OPT12): Belted Linen Farmer Tunic.
 * Features real Opt-2 split skirt hem (pelvis/skirt_F/skirt_B, lateral slits >= 35%),
 * V-laced chest placket, stitched shoulder yokes, rolled forearm sleeves.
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

const ENTRY_ID = 'c11_wda_hum_linen_farmer_tunic';
const VS = 0.01;
const SHELL_OFFSET_M = 0.022;
const MATERIAL_KEYS = Object.freeze(['fabric', 'leather', 'brass']);
const PROTECTED = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 2,
  id: ENTRY_ID,
  entryId: ENTRY_ID,
  label: 'Belted Linen Farmer Tunic',
  labelZh: '束腰亚麻农夫长衫',
  hostSlot: 'upper_outfit',
  slot: 'upper_outfit',
  mountSlots: Object.freeze(['outer_top']),
  layer: 2,
  layerToken: 'L2',
  shellOffsetMeters: SHELL_OFFSET_M,
  clearanceM: SHELL_OFFSET_M,
  optTier: 'G-OPT12',
  hasSplitSkirt: true,
  hasDynamicCloth: false,
  voxelSizeMeters: VS,
  materialId: 'fabric',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['pelvis', 'spine', 'chest', 'shoulder.L', 'shoulder.R', 'upperArm.L', 'upperArm.R', 'skirt_F', 'skirt_B']),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze(['CHEST', 'BACK', 'ABDOMEN', 'PELVIS', 'UPPER_ARM_L', 'UPPER_ARM_R']),
  preserveMask: PROTECTED,
  declaredOpenings: Object.freeze(['neck', 'armhole.L', 'armhole.R', 'cuff.L', 'cuff.R', 'hem']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal', 'leather']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/wardrobe/civilian_wardrobe_17race_a/mastercraftPart1.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function farmerPalette(opts) {
  const src = opts?.dyePalette && typeof opts.dyePalette === 'object' ? opts.dyePalette : {};
  const linen = normalizeHexNumber(src.primary, 0xbca989);
  const yoke = normalizeHexNumber(src.secondary, 0x8f7a5a);
  const cord = normalizeHexNumber(src.accent, 0x5c4632);
  const belt = normalizeHexNumber(src.leather, 0x4b3222);
  const buckle = normalizeHexNumber(src.metal, 0xc69d4c);
  return {
    primary: hexNumberToString(linen),
    secondary: hexNumberToString(yoke),
    accent: hexNumberToString(cord),
    metal: hexNumberToString(buckle),
    leather: hexNumberToString(belt),
    hex: { linen, yoke, cord, belt, buckle, shade: scaleLinearHex(linen, 0.72) },
  };
}

export function build(options = {}) {
  const opts = options && typeof options === 'object' ? options : {};
  const lod = opts.lod === 1 ? 1 : 0;
  const pal = farmerPalette(opts);

  const grid = new VoxelCraftGrid(64, 78, 46, { voxelSizeMeters: VS, materialKeys: MATERIAL_KEYS });
  const pLinen = makeScaledPaint('silk', pal.hex.linen, VS, { blendBase: 0.48 });
  const pShade = makeScaledPaint('silk', pal.hex.shade, VS, { blendBase: 0.50 });
  const pYoke = makeScaledPaint('silk', pal.hex.yoke, VS, { blendBase: 0.46 });
  const pBelt = makeScaledPaint('timber', pal.hex.belt, VS, { blendBase: 0.42 });
  const pBuckle = makeScaledPaint('metal', pal.hex.buckle, VS, { blendBase: 0.30 });

  const cx = 32;
  const cz = 23;
  const stamp = (x, y, z, col, m = 1) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (ix >= 2 && ix < 62 && iy >= 2 && iy < 76 && iz >= 2 && iz < 44) grid.set(ix, iy, iz, col, m);
  };

  // Sculpt upper tunic torso (y=28..69) with generous chest clearance (+0.022m)
  for (let y = 28; y <= 69; y += 1) {
    const isBelt = y >= 28 && y <= 33;
    const isYoke = y >= 59;
    const t = (y - 28) / 41;
    const rx = (isBelt ? 15.6 : 16.0 + t * 2.8 + Math.sin(t * Math.PI) * 1.1);
    const rz = (isBelt ? 11.8 : 12.6 + Math.sin(t * Math.PI * 0.85) * 1.8 - (t > 0.82 ? (t - 0.82) * 8 : 0));

    for (let z = Math.floor(cz - rz - 1); z <= Math.ceil(cz + rz + 1); z += 1) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x += 1) {
        const dx = x - cx;
        const dz = z - cz;
        const qO = (dx / rx) ** 2 + (dz / rz) ** 2;
        const qI = (dx / (rx - 2.1)) ** 2 + (dz / (rz - 2.1)) ** 2;
        if (qO > 1.0 || qI < 1.0) continue;
        if (y >= 65 && Math.abs(dx) < 8.5 && Math.abs(dz) < 7.5) continue;

        if (isBelt) {
          const isBuckle = dz > 0 && Math.abs(dx) <= 3 && y >= 29 && y <= 32;
          stamp(x, y, z, isBuckle ? pBuckle(x, y, z) : pBelt(x, y, z), isBuckle ? 3 : 2);
          continue;
        }
        // V-laced chest placket
        if (dz > 0 && y >= 50 && y <= 66 && Math.abs(dx) <= 1 + Math.floor((y - 50) / 7)) {
          stamp(x, y, z, pBelt(x, y, z), 2);
          continue;
        }
        stamp(x, y, z, isYoke ? pYoke(x, y, z) : ((x + z) % 7 === 0 ? pShade(x, y, z) : pLinen(x, y, z)), 1);
      }
    }
  }

  // Opt-2 Split Skirt (y=4..28) with real wide open lateral slits (>> 35% height!)
  for (let y = 4; y <= 28; y += 1) {
    const f = (28 - y) / 24;
    const rx = 15.8 + f * 4.2;
    const rz = 12.2 + f * 3.4;
    const slitHalfZ = f > 0.1 ? 3.5 + f * 3.0 : 0; // wide open side slits below belt
    for (let z = Math.floor(cz - rz - 1); z <= Math.ceil(cz + rz + 1); z += 1) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x += 1) {
        const dx = x - cx;
        const dz = z - cz;
        if (Math.abs(dz) < slitHalfZ && Math.abs(dx) > rx - 6.0) continue;
        const qO = (dx / rx) ** 2 + (dz / rz) ** 2;
        const qI = (dx / (rx - 2.0)) ** 2 + (dz / (rz - 2.0)) ** 2;
        if (qO > 1.0 || qI < 1.0) continue;
        const pleat = Math.sin(dx * 0.65) > 0.35;
        stamp(x, y, z, y <= 6 ? pYoke(x, y, z) : (pleat ? pShade(x, y, z) : pLinen(x, y, z)), 1);
      }
    }
  }

  // Sloping gusseted rolled linen sleeves
  for (const sgn of [-1, 1]) {
    for (let i = 0; i <= 25; i += 1) {
      const u = i / 25;
      const sx = cx + sgn * (17.2 + u * 9.5);
      const sy = 63.0 - (u ** 1.08) * 24.5;
      const sz = cz + u * 2.4;
      const roll = u > 0.84;
      const rad = roll ? 5.6 : 5.2 - u * 1.0;
      for (let a = 0; a < 36; a += 1) {
        const phi = (a / 36) * Math.PI * 2;
        const px = sx + Math.cos(phi) * rad * 0.7;
        const py = sy + Math.cos(phi) * rad * 0.68;
        const pz = sz + Math.sin(phi) * rad;
        stamp(px, py, pz, roll ? pYoke(px, py, pz) : pLinen(px, py, pz), 1);
        stamp(px - sgn, py + 0.5, pz, pShade(px, py, pz), 1);
      }
    }
  }

  const handle = buildCraftAssetHandle(ENTRY_ID, grid, {
    lodLevel: lod,
    id: ENTRY_ID,
    entryId: ENTRY_ID,
    slot: 'upper_outfit',
    hostSlot: 'upper_outfit',
    mountSlots: ['outer_top'],
    layer: 2,
    shellOffsetMeters: SHELL_OFFSET_M,
    clearanceM: SHELL_OFFSET_M,
    optTier: 'G-OPT12',
    hasSplitSkirt: true,
    materialId: 'fabric',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VS },
  });
  return {
    ...handle,
    grid,
    materialKeys: MATERIAL_KEYS,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VS },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: VS },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
