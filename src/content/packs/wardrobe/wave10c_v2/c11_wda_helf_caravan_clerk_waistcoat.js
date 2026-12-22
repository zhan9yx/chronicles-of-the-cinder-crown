/**
 * @file src/content/packs/wardrobe/wave10c_v2/c11_wda_helf_caravan_clerk_waistcoat.js
 * Wave-10C V2 Handcrafted Upper Outfit (G-OPT1, L2): High-Elf Caravan Clerk Waistcoat.
 * Slender high-collared elven silk waistcoat with asymmetric diagonal silver closure and scalloped waist tails.
 */

import { VoxelCraftGrid, buildCraftAssetHandle, makeScaledPaint } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, scaleLinearHex, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const HCW_ID = 'c11_wda_helf_caravan_clerk_waistcoat';
const U = 0.01;
const GAP = 0.022;
const MATS = Object.freeze(['silk', 'forged_metal', 'leather']);
const KEEP = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 2,
  id: HCW_ID,
  entryId: HCW_ID,
  label: 'High-Elf Caravan Clerk Waistcoat',
  labelZh: '高精商队书吏礼服马甲',
  hostSlot: 'upper_outfit',
  slot: 'upper_outfit',
  mountSlots: Object.freeze(['outer_top']),
  layer: 2,
  layerToken: 'L2',
  shellOffsetMeters: GAP,
  clearanceM: GAP,
  optTier: 'G-OPT1',
  hasSplitSkirt: false,
  hasDynamicCloth: false,
  voxelSizeMeters: U,
  materialId: 'silk',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['pelvis', 'spine', 'chest']),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze(['TORSO', 'BACK']),
  preserveMask: KEEP,
  declaredOpenings: Object.freeze(['neck_window', 'armhole.L', 'armhole.R', 'waist_open']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal', 'leather']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/wardrobe/civilian_wardrobe_17race_a/mastercraftPart1.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function elfColors(o) {
  const s = o?.dyePalette && typeof o.dyePalette === 'object' ? o.dyePalette : {};
  const silk = normalizeHexNumber(s.primary, 0x24525c);
  const trim = normalizeHexNumber(s.secondary, 0xe8e0cb);
  const silver = normalizeHexNumber(s.metal, 0xd4dce8);
  return {
    primary: hexNumberToString(silk),
    secondary: hexNumberToString(trim),
    accent: hexNumberToString(silver),
    metal: hexNumberToString(silver),
    leather: hexNumberToString(0x3a2a21),
    v: { silk, trim, silver },
  };
}

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const lod = o.lod === 1 ? 1 : 0;
  const pal = elfColors(o);
  const g = new VoxelCraftGrid(40, 52, 32, { voxelSizeMeters: U, materialKeys: MATS });
  const cSilk = makeScaledPaint('silk', pal.v.silk, U, { blendBase: 0.40 });
  const cTrim = makeScaledPaint('silk', pal.v.trim, U, { blendBase: 0.38 });
  const cSilver = makeScaledPaint('metal', pal.v.silver, U, { blendBase: 0.22 });

  const mx = 20;
  const mz = 16;
  for (let y = 3; y <= 49; y += 1) {
    const isCollar = y >= 44;
    const isTail = y <= 10;
    const f = (y - 10) / 34;
    const rx = isCollar ? 8.8 : 13.8 + Math.sin(Math.max(0, Math.min(1, f)) * Math.PI * 0.85) * 2.4 + (isTail ? 1.0 : 0);
    const rz = isCollar ? 8.2 : 10.6 + Math.sin(Math.max(0, Math.min(1, f)) * Math.PI * 0.8) * 1.4;
    for (let z = 2; z <= 30; z += 1) {
      for (let x = 2; x <= 38; x += 1) {
        const dx = x - mx;
        const dz = z - mz;
        if ((dx / rx) ** 2 + (dz / rz) ** 2 > 1.0) continue;
        if ((dx / Math.max(2, rx - 2.2)) ** 2 + (dz / Math.max(2, rz - 2.2)) ** 2 < 1.0) continue;
        if (dz > 2 && isCollar && Math.abs(dx) < 3.5) continue;
        if (!isCollar && y >= 26 && y <= 41 && Math.abs(dx) > rx - 3.0 && Math.abs(dz) < 5.8) continue;
        // Scalloped split front tails
        if (isTail && dz > 3 && Math.abs(dx) < (10 - y) * 1.2) continue;

        const isDiagTrim = dz > 6 && Math.abs(dx - (y - 24) * 0.35) <= 1.2 && y >= 12 && y <= 43;
        const isClasp = isDiagTrim && (y % 6 === 0);
        const col = isClasp ? cSilver(x, y, z) : (isDiagTrim || isCollar || y <= 5 ? cTrim(x, y, z) : cSilk(x, y, z));
        g.set(x, y, z, col, isClasp ? 2 : 1);
      }
    }
  }
  // Welded shoulder yoke bridge connecting collar ring (y=44) to waistcoat shoulders (y=42..44)
  for (let y = 42; y <= 44; y += 1) {
    for (let z = 4; z <= 28; z += 1) {
      for (let x = 4; x <= 36; x += 1) {
        const dx = x - mx;
        const dz = z - mz;
        const outer = (dx / 14.5) ** 2 + (dz / 11.2) ** 2;
        const inner = (dx / 6.6) ** 2 + (dz / 6.2) ** 2;
        if (outer > 1.0 || inner < 1.0) continue;
        if (dz > 2 && Math.abs(dx) < 3.5) continue;
        if (y === 44 || y === 43) g.set(x, y, z, cTrim(x, y, z), 1);
      }
    }
  }

  const handle = buildCraftAssetHandle(HCW_ID, g, {
    lodLevel: lod,
    id: HCW_ID,
    entryId: HCW_ID,
    slot: 'upper_outfit',
    hostSlot: 'upper_outfit',
    mountSlots: ['outer_top'],
    layer: 2,
    shellOffsetMeters: GAP,
    clearanceM: GAP,
    optTier: 'G-OPT1',
    materialId: 'silk',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: U },
  });
  return { ...handle, grid: g, materialKeys: MATS, dyePalette: pal, garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: U }, meta: { ...ASSET_ENTRY, voxelSizeMeters: U } };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
