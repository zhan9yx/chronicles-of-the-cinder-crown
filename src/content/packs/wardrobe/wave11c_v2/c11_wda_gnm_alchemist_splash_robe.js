/**
 * @file src/content/packs/wardrobe/wave11c_v2/c11_wda_gnm_alchemist_splash_robe.js
 * Wave-11C V2 Handcrafted Upper Outfit (G-OPT1, L3): Gnome Alchemist Splash Robe.
 * Double-breasted waxed canvas protective lab coat with cuffed sleeves and glowing reagent pouch.
 */

import { VoxelCraftGrid, buildCraftAssetHandle, makeScaledPaint } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const GAS_ID = 'c11_wda_gnm_alchemist_splash_robe';
const U = 0.01;
const OFF = 0.038;
const MATS = Object.freeze(['fabric', 'leather', 'glass']);
const KEEP = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 2,
  id: GAS_ID,
  entryId: GAS_ID,
  label: 'Gnome Alchemist Splash Robe',
  labelZh: '侏儒炼金防溅工装袍',
  hostSlot: 'upper_outfit',
  slot: 'upper_outfit',
  mountSlots: Object.freeze(['outer_top']),
  layer: 3,
  layerToken: 'L3',
  shellOffsetMeters: OFF,
  clearanceM: OFF,
  optTier: 'G-OPT1',
  hasSplitSkirt: false,
  hasDynamicCloth: false,
  voxelSizeMeters: U,
  materialId: 'fabric',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['pelvis', 'spine', 'chest', 'shoulder.L', 'shoulder.R']),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze(['TORSO', 'BACK', 'PELVIS']),
  preserveMask: KEEP,
  declaredOpenings: Object.freeze(['neck_window', 'sleeve.L', 'sleeve.R', 'hem_open']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal', 'leather']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/wardrobe/civilian_wardrobe_17race_a/mastercraftPart2.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const lod = o.lod === 1 ? 1 : 0;
  const s = o?.dyePalette && typeof o.dyePalette === 'object' ? o.dyePalette : {};
  const coat = normalizeHexNumber(s.primary, 0xcabfa5);
  const apron = normalizeHexNumber(s.secondary, 0x5c402c);
  const vial = normalizeHexNumber(s.accent, 0x5be3c8);
  const pal = {
    primary: hexNumberToString(coat),
    secondary: hexNumberToString(apron),
    accent: hexNumberToString(vial),
    metal: hexNumberToString(0xc29c4c),
    leather: hexNumberToString(apron),
  };
  const g = new VoxelCraftGrid(60, 72, 38, { voxelSizeMeters: U, materialKeys: MATS });
  const cCoat = makeScaledPaint('silk', coat, U, { blendBase: 0.38 });
  const cApron = makeScaledPaint('timber', apron, U, { blendBase: 0.44 });
  const cVial = makeScaledPaint('glaze', vial, U, { blendBase: 0.22 });
  const cx = 30;
  const cz = 19;

  for (let y = 4; y <= 66; y += 1) {
    const flare = y < 30 ? (30 - y) * 0.16 : 0;
    const rx = 15.8 + flare;
    const rz = 12.2 + flare * 0.7;
    for (let x = 8; x <= 52; x += 1) {
      for (let z = 3; z <= 35; z += 1) {
        const dx = x - cx;
        const dz = z - cz;
        if ((dx / rx) ** 2 + (dz / rz) ** 2 > 1.0) continue;
        if ((dx / (rx - 2.4)) ** 2 + (dz / (rz - 2.4)) ** 2 < 1.0) continue;
        if (y >= 62 && dz > 4 && Math.abs(dx) < 3.5) continue;
        const isVial = dz > 9 && y >= 22 && y <= 29 && Math.abs(dx - 6) <= 1.2;
        const isStrap = (y >= 34 && y <= 37) || (y >= 54 && dz > 8 && Math.abs(dx) <= 8);
        g.set(x, y, z, isVial ? cVial(x, y, z) : (isStrap || y <= 7 ? cApron(x, y, z) : cCoat(x, y, z)), isVial ? 3 : isStrap ? 2 : 1);
      }
    }
  }
  // Cuffed sloping lab sleeves
  for (const s of [-1, 1]) {
    for (let k = 0; k <= 15; k += 1) {
      const sx = cx + s * (15.0 + k * 0.85);
      const sy = 57 - k * 1.1;
      const r = k >= 13 ? 6.0 : 5.3;
      for (let dy = -6; dy <= 6; dy += 1) {
        for (let dz = -6; dz <= 6; dz += 1) {
          const d = Math.hypot(dy, dz);
          if (d > r || d < r - 2.0) continue;
          g.set(Math.round(sx), Math.round(sy + dy), cz + dz, k >= 13 ? cApron(sx, sy + dy, cz + dz) : cCoat(sx, sy + dy, cz + dz), k >= 13 ? 2 : 1);
        }
      }
    }
  }

  const handle = buildCraftAssetHandle(GAS_ID, g, {
    lodLevel: lod, id: GAS_ID, entryId: GAS_ID, slot: 'upper_outfit', hostSlot: 'upper_outfit',
    mountSlots: ['outer_top'], layer: 3, shellOffsetMeters: OFF, clearanceM: OFF, optTier: 'G-OPT1',
    materialId: 'fabric', garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: U },
  });
  return { ...handle, grid: g, materialKeys: MATS, dyePalette: pal, garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: U }, meta: { ...ASSET_ENTRY, voxelSizeMeters: U } };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
