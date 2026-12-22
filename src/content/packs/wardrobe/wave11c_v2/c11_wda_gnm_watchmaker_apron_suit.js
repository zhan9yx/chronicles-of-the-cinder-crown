/**
 * @file src/content/packs/wardrobe/wave11c_v2/c11_wda_gnm_watchmaker_apron_suit.js
 * Wave-11C V2 Handcrafted Upper Outfit (G-OPT1, L3): Gnome Watchmaker Apron Suit.
 * Sleeveless burgundy waistcoat layered beneath a welded leather horologist bib apron.
 */

import { VoxelCraftGrid, buildCraftAssetHandle, makeScaledPaint } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const WAS_ID = 'c11_wda_gnm_watchmaker_apron_suit';
const U = 0.01;
const OFF = 0.038;
const MATS = Object.freeze(['fabric', 'leather', 'brass']);
const KEEP = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 2,
  id: WAS_ID,
  entryId: WAS_ID,
  label: 'Gnome Watchmaker Apron Suit',
  labelZh: '侏儒钟表匠围裙礼服',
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
  requiredBones: Object.freeze(['pelvis', 'spine', 'chest']),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze(['TORSO', 'BACK']),
  preserveMask: KEEP,
  declaredOpenings: Object.freeze(['neck_window', 'armhole.L', 'armhole.R', 'waist_open']),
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
  const vest = normalizeHexNumber(s.primary, 0x6b2835);
  const apron = normalizeHexNumber(s.leather, 0x4b3526);
  const brass = normalizeHexNumber(s.metal, 0xd9a846);
  const pal = {
    primary: hexNumberToString(vest),
    secondary: hexNumberToString(apron),
    accent: hexNumberToString(brass),
    metal: hexNumberToString(brass),
    leather: hexNumberToString(apron),
  };
  const g = new VoxelCraftGrid(44, 58, 36, { voxelSizeMeters: U, materialKeys: MATS });
  const cVest = makeScaledPaint('silk', vest, U, { blendBase: 0.40 });
  const cApron = makeScaledPaint('timber', apron, U, { blendBase: 0.44 });
  const cBrass = makeScaledPaint('metal', brass, U, { blendBase: 0.22 });
  const cx = 22;
  const cz = 18;

  for (let y = 3; y <= 52; y += 1) {
    const rx = 15.2 + (y >= 46 ? -1.2 : 0);
    const rz = 12.0 + (y >= 46 ? -0.8 : 0);
    for (let x = 4; x <= 40; x += 1) {
      for (let z = 3; z <= 33; z += 1) {
        const dx = x - cx;
        const dz = z - cz;
        if ((dx / rx) ** 2 + (dz / rz) ** 2 > 1.0) continue;
        if ((dx / (rx - 2.3)) ** 2 + (dz / (rz - 2.3)) ** 2 < 1.0) continue;
        if (y >= 30 && y <= 46 && Math.abs(dx) > rx - 3.0 && Math.abs(dz) < 5.5) continue;
        const isBib = dz > 6 && y <= 38 && Math.abs(dx) <= 9.5;
        const isStrap = dz > 4 && y > 38 && Math.abs(Math.abs(dx) - 6.5) <= 1.4;
        const isWatch = dz > 9 && Math.hypot(dx, y - 34) <= 2.4;
        g.set(x, y, z, isWatch ? cBrass(x, y, z) : (isBib || isStrap ? cApron(x, y, z) : cVest(x, y, z)), isWatch ? 3 : (isBib || isStrap ? 2 : 1));
      }
    }
  }

  const handle = buildCraftAssetHandle(WAS_ID, g, {
    lodLevel: lod, id: WAS_ID, entryId: WAS_ID, slot: 'upper_outfit', hostSlot: 'upper_outfit',
    mountSlots: ['outer_top'], layer: 3, shellOffsetMeters: OFF, clearanceM: OFF, optTier: 'G-OPT1',
    materialId: 'fabric', garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: U },
  });
  return { ...handle, grid: g, materialKeys: MATS, dyePalette: pal, garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: U }, meta: { ...ASSET_ENTRY, voxelSizeMeters: U } };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
