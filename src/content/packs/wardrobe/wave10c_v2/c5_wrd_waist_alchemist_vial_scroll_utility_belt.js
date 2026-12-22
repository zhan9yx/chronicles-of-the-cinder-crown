/**
 * @file src/content/packs/wardrobe/wave10c_v2/c5_wrd_waist_alchemist_vial_scroll_utility_belt.js
 * Wave-10C V2 Handcrafted Waist Ornament (G-OPT1, L3): Alchemist Vial & Scroll Utility Belt.
 * Wide studded leather waist belt carrying glowing emerald glass reagent vials on left hip and parchment scroll tube on right.
 */

import { VoxelCraftGrid, buildCraftAssetHandle, makeScaledPaint } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, scaleLinearHex, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const AVB_ID = 'c5_wrd_waist_alchemist_vial_scroll_utility_belt';
const U = 0.01;
const GAP = 0.044;
const MATS = Object.freeze(['leather', 'brass', 'glass', 'fabric']);
const SAFE = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 2,
  id: AVB_ID,
  entryId: AVB_ID,
  label: 'Alchemist Vial & Scroll Utility Belt',
  labelZh: '炼金药瓶卷轴工具腰带',
  hostSlot: 'waist_ornament',
  slot: 'waist_ornament',
  mountSlots: Object.freeze(['belt']),
  layer: 3,
  layerToken: 'L3',
  shellOffsetMeters: GAP,
  clearanceM: GAP,
  optTier: 'G-OPT1',
  hasSplitSkirt: false,
  hasDynamicCloth: false,
  voxelSizeMeters: U,
  materialId: 'leather',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['pelvis']),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze([]),
  preserveMask: SAFE,
  declaredOpenings: Object.freeze(['waist_open']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal', 'leather']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/wardrobe/c5AdventurerGarments.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function vialBeltPalette(o) {
  const s = o?.dyePalette && typeof o.dyePalette === 'object' ? o.dyePalette : {};
  const hide = normalizeHexNumber(s.leather, 0x4f3220);
  const brass = normalizeHexNumber(s.metal, 0xd8a842);
  const vial = normalizeHexNumber(s.accent, 0x4be098);
  return {
    primary: hexNumberToString(hide),
    secondary: hexNumberToString(0xd9ccb2),
    accent: hexNumberToString(vial),
    metal: hexNumberToString(brass),
    leather: hexNumberToString(hide),
    p: { hide, brass, vial, scroll: 0xd9ccb2 },
  };
}

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const lod = o.lod === 1 ? 1 : 0;
  const pal = vialBeltPalette(o);
  const g = new VoxelCraftGrid(50, 22, 38, { voxelSizeMeters: U, materialKeys: MATS });
  const cHide = makeScaledPaint('timber', pal.p.hide, U, { blendBase: 0.42 });
  const cBrass = makeScaledPaint('metal', pal.p.brass, U, { blendBase: 0.22 });
  const cScroll = makeScaledPaint('silk', pal.p.scroll, U, { blendBase: 0.36 });

  const mx = 25;
  const mz = 19;
  for (let y = 7; y <= 16; y += 1) {
    for (let z = 3; z <= 35; z += 1) {
      for (let x = 4; x <= 46; x += 1) {
        const dx = x - mx;
        const dz = z - mz;
        if ((dx / 19.0) ** 2 + (dz / 14.4) ** 2 > 1.0) continue;
        if ((dx / 16.4) ** 2 + (dz / 11.8) ** 2 < 1.0) continue;
        const isBuckle = dz > 12 && Math.abs(dx) <= 2.6 && y >= 8 && y <= 15;
        const isStud = (y === 8 || y === 15) && (Math.abs(dx) % 5 === 0);
        g.set(x, y, z, isBuckle || isStud ? cBrass(x, y, z) : cHide(x, y, z), isBuckle || isStud ? 2 : 1);
      }
    }
  }
  // Welded 3-vial rack on left hip (-X)
  for (const dz of [-4, 0, 4]) {
    for (let y = 2; y <= 13; y += 1) {
      for (let dx = -1; dx <= 1; dx += 1) {
        const isCap = y >= 11;
        const isBand = y === 7 || y === 8;
        g.set(5 + dx, y, mz + dz, isBand ? cBrass(5 + dx, y, mz + dz) : (isCap ? cHide(5 + dx, y, mz + dz) : pal.p.vial), isBand ? 2 : isCap ? 1 : 3);
      }
    }
    g.set(6, 10, mz + dz, cHide(6, 10, mz + dz), 1);
  }
  // Welded parchment scroll case & brass endcaps on right hip (+X)
  for (let y = 3; y <= 17; y += 1) {
    for (let dz = -2; dz <= 2; dz += 1) {
      for (let x = 42; x <= 46; x += 1) {
        const isCap = y <= 5 || y >= 15;
        g.set(x, y, mz + dz, isCap ? cBrass(x, y, mz + dz) : cScroll(x, y, mz + dz), isCap ? 2 : 4);
      }
    }
  }

  const handle = buildCraftAssetHandle(AVB_ID, g, {
    lodLevel: lod,
    id: AVB_ID,
    entryId: AVB_ID,
    slot: 'waist_ornament',
    hostSlot: 'waist_ornament',
    mountSlots: ['belt'],
    layer: 3,
    shellOffsetMeters: GAP,
    clearanceM: GAP,
    optTier: 'G-OPT1',
    materialId: 'leather',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: U },
  });
  return { ...handle, grid: g, materialKeys: MATS, dyePalette: pal, garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: U }, meta: { ...ASSET_ENTRY, voxelSizeMeters: U } };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
