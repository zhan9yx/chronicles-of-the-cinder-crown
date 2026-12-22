/**
 * @file src/content/packs/wardrobe/wave11c_v2/c11_wda_horc_fur_jerkin_vest.js
 * Wave-11C V2 Handcrafted Upper Outfit (G-OPT1, L3): Half-Orc Fur Jerkin Vest.
 * Heavy rawhide sleeveless frontier jerkin rimmed in thick wolf fur with iron chest rivets.
 */

import { VoxelCraftGrid, buildCraftAssetHandle, makeScaledPaint } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const FJV_ID = 'c11_wda_horc_fur_jerkin_vest';
const U = 0.01;
const OFF = 0.038;
const MATS = Object.freeze(['fur', 'leather', 'iron']);
const KEEP = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 2,
  id: FJV_ID,
  entryId: FJV_ID,
  label: 'Frontier Fur Jerkin Vest',
  labelZh: '兽人毛领兽皮坎肩',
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
  materialId: 'fur',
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
  const hide = normalizeHexNumber(s.leather, 0x4f3524);
  const fur = normalizeHexNumber(s.primary, 0x8d8376);
  const iron = normalizeHexNumber(s.metal, 0x5c636e);
  const pal = {
    primary: hexNumberToString(fur),
    secondary: hexNumberToString(hide),
    accent: hexNumberToString(iron),
    metal: hexNumberToString(iron),
    leather: hexNumberToString(hide),
  };
  const g = new VoxelCraftGrid(48, 56, 40, { voxelSizeMeters: U, materialKeys: MATS });
  const cHide = makeScaledPaint('timber', hide, U, { blendBase: 0.44 });
  const cFur = makeScaledPaint('fur', fur, U, { blendBase: 0.36 });
  const cIron = makeScaledPaint('metal', iron, U, { blendBase: 0.24 });
  const cx = 24;
  const cz = 20;

  for (let y = 3; y <= 52; y += 1) {
    const isFurEdge = y >= 46 || y <= 8;
    const rx = (isFurEdge ? 17.5 : 16.0) + (y >= 34 ? 1.0 : 0);
    const rz = (isFurEdge ? 13.6 : 12.6);
    for (let x = 4; x <= 44; x += 1) {
      for (let z = 3; z <= 37; z += 1) {
        const dx = x - cx;
        const dz = z - cz;
        if ((dx / rx) ** 2 + (dz / rz) ** 2 > 1.0) continue;
        if ((dx / (rx - 2.6)) ** 2 + (dz / (rz - 2.6)) ** 2 < 1.0) continue;
        if (y >= 28 && y <= 45 && Math.abs(dx) > rx - 3.2 && Math.abs(dz) < 5.8) continue;
        const isRivet = dz > 9 && y >= 14 && y <= 42 && (y % 7 === 0) && Math.abs(Math.abs(dx) - 5.5) <= 0.9;
        g.set(x, y, z, isRivet ? cIron(x, y, z) : (isFurEdge ? cFur(x, y, z) : cHide(x, y, z)), isRivet ? 3 : isFurEdge ? 1 : 2);
      }
    }
  }

  const handle = buildCraftAssetHandle(FJV_ID, g, {
    lodLevel: lod, id: FJV_ID, entryId: FJV_ID, slot: 'upper_outfit', hostSlot: 'upper_outfit',
    mountSlots: ['outer_top'], layer: 3, shellOffsetMeters: OFF, clearanceM: OFF, optTier: 'G-OPT1',
    materialId: 'fur', garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: U },
  });
  return { ...handle, grid: g, materialKeys: MATS, dyePalette: pal, garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: U }, meta: { ...ASSET_ENTRY, voxelSizeMeters: U } };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
