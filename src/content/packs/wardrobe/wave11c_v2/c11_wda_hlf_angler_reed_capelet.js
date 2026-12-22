/**
 * @file src/content/packs/wardrobe/wave11c_v2/c11_wda_hlf_angler_reed_capelet.js
 * Wave-11C V2 Handcrafted Cloak (G-OPT13, L4): Halfling Angler Reed Capelet.
 * Short wide thatched marsh-reed rain capelet tied at the throat with hemp cord.
 */

import { VoxelCraftGrid, buildCraftAssetHandle, makeScaledPaint } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const ARC_ID = 'c11_wda_hlf_angler_reed_capelet';
const U = 0.01;
const OFF = 0.064;
const MATS = Object.freeze(['fabric', 'timber', 'leather']);
const KEEP = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);
const CLOTH = Object.freeze([Object.freeze({
  id: 'reed_capelet_panel',
  socketId: 'cape.root',
  anchorBones: Object.freeze(['spine', 'chest']),
  anchorOffset: Object.freeze([0, 0.0, -0.09]),
  widthM: 0.46,
  heightM: 0.34,
  pinnedEdge: 'top',
  gridSize: Object.freeze([7, 8]),
  thicknessM: 0.018,
  minClearanceM: 0.056,
  maxBackwardPenetrationM: 0,
  collisionCapsules: Object.freeze(['torso']),
  stiffness: 0.85,
  damping: 0.30,
  windDrag: 0.25,
  materialId: 'fabric',
})]);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 2,
  id: ARC_ID,
  entryId: ARC_ID,
  label: 'Angler Reed Rain Capelet',
  labelZh: '钓手芦苇编织雨披',
  hostSlot: 'cloak_backpiece',
  slot: 'cloak_backpiece',
  mountSlots: Object.freeze(['cape']),
  layer: 4,
  layerToken: 'L4',
  shellOffsetMeters: OFF,
  clearanceM: OFF,
  optTier: 'G-OPT13',
  hasSplitSkirt: false,
  hasDynamicCloth: true,
  voxelSizeMeters: U,
  materialId: 'fabric',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['spine', 'chest', 'shoulder.L', 'shoulder.R']),
  requiredSockets: Object.freeze(['cape.root']),
  coverageMask: Object.freeze(['BACK']),
  preserveMask: KEEP,
  declaredOpenings: Object.freeze(['neck_window', 'front_open', 'hem_open']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal', 'leather']),
  expectedConnectedComponents: 1,
  clothParts: CLOTH,
  sourceRefPath: 'src/content/packs/wardrobe/civilian_wardrobe_17race_a/mastercraftPart1.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

export function build(options = {}) {
  const opts = options && typeof options === 'object' ? options : {};
  const lod = opts.lod === 1 ? 1 : 0;
  const dp = opts?.dyePalette && typeof opts.dyePalette === 'object' ? opts.dyePalette : {};
  const reed = normalizeHexNumber(dp.primary, 0xb59c62);
  const darker = normalizeHexNumber(dp.secondary, 0x7c693d);
  const cord = normalizeHexNumber(dp.leather, 0x523925);
  const pal = {
    primary: hexNumberToString(reed),
    secondary: hexNumberToString(darker),
    accent: hexNumberToString(cord),
    metal: hexNumberToString(0x9a895a),
    leather: hexNumberToString(cord),
  };
  const grid = new VoxelCraftGrid(62, 38, 48, { voxelSizeMeters: U, materialKeys: MATS });
  const cReed = makeScaledPaint('thatch', reed, U, { blendBase: 0.36 });
  const cDark = makeScaledPaint('thatch', darker, U, { blendBase: 0.44 });
  const cCord = makeScaledPaint('timber', cord, U, { blendBase: 0.44 });
  const cx = 31;
  const cz = 24;

  for (let y = 4; y <= 34; y += 1) {
    const f = (34 - y) / 30;
    const tierFlare = (y < 14 ? 2.4 : (y < 24 ? 1.2 : 0));
    const rx = 12.2 + f * 15.5 + tierFlare;
    const rz = 10.6 + f * 10.5 + tierFlare * 0.7;
    for (let z = 3; z <= 45; z += 1) {
      for (let x = 2; x <= 60; x += 1) {
        const dx = x - cx;
        const dz = z - cz;
        if (dz > 5 && y < 29 && Math.abs(dx) < 6.0) continue;
        if ((dx / rx) ** 2 + (dz / rz) ** 2 > 1.0) continue;
        if ((dx / (rx - 2.5)) ** 2 + (dz / (rz - 2.5)) ** 2 < 1.0) continue;
        const isCord = y >= 31;
        const isTierEdge = y === 14 || y === 24 || y <= 5;
        grid.set(x, y, z, isCord ? cCord(x, y, z) : (isTierEdge ? cDark(x, y, z) : cReed(x, y, z)), isCord ? 3 : 1);
      }
    }
  }

  const handle = buildCraftAssetHandle(ARC_ID, grid, {
    lodLevel: lod, id: ARC_ID, entryId: ARC_ID, slot: 'cloak_backpiece', hostSlot: 'cloak_backpiece',
    mountSlots: ['cape'], layer: 4, shellOffsetMeters: OFF, clearanceM: OFF, optTier: 'G-OPT13',
    materialId: 'fabric', clothParts: CLOTH, garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: U },
  });
  return { ...handle, grid, materialKeys: MATS, dyePalette: pal, clothParts: CLOTH, garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: U }, meta: { ...ASSET_ENTRY, voxelSizeMeters: U } };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
