/**
 * @file src/content/packs/wardrobe/wave11c_v2/c11_wda_dwf_highland_wool_cloak.js
 * Wave-11C V2 Handcrafted Cloak (G-OPT13, L4): Dwarf Highland Wool Cloak.
 * Heavy tartan highland wool cloak with thick sheepskin shoulder roll and bronze clan pin.
 */

import { VoxelCraftGrid, buildCraftAssetHandle, makeScaledPaint } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const HWC_ID = 'c11_wda_dwf_highland_wool_cloak';
const U = 0.01;
const OFF = 0.064;
const MATS = Object.freeze(['fabric', 'fur', 'brass']);
const KEEP = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);
const CLOTH = Object.freeze([Object.freeze({
  id: 'highland_cloak_panel',
  socketId: 'cape.root',
  anchorBones: Object.freeze(['spine', 'chest']),
  anchorOffset: Object.freeze([0, 0.0, -0.09]),
  widthM: 0.44,
  heightM: 0.56,
  pinnedEdge: 'top',
  gridSize: Object.freeze([8, 10]),
  thicknessM: 0.016,
  minClearanceM: 0.056,
  maxBackwardPenetrationM: 0,
  collisionCapsules: Object.freeze(['torso', 'pelvis']),
  stiffness: 0.72,
  damping: 0.24,
  windDrag: 0.35,
  materialId: 'fabric',
})]);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 2,
  id: HWC_ID,
  entryId: HWC_ID,
  label: 'Dwarf Highland Wool Cloak',
  labelZh: '矮人高地厚呢披风',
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
  sourceRefPath: 'src/content/packs/wardrobe/civilian_wardrobe_17race_a/mastercraftPart2.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const lod = o.lod === 1 ? 1 : 0;
  const s = o?.dyePalette && typeof o.dyePalette === 'object' ? o.dyePalette : {};
  const wool = normalizeHexNumber(s.primary, 0x3f5438);
  const fur = normalizeHexNumber(s.secondary, 0xc9bca4);
  const bronze = normalizeHexNumber(s.metal, 0xc49445);
  const pal = {
    primary: hexNumberToString(wool),
    secondary: hexNumberToString(fur),
    accent: hexNumberToString(bronze),
    metal: hexNumberToString(bronze),
    leather: hexNumberToString(0x4a3425),
  };
  const g = new VoxelCraftGrid(58, 60, 40, { voxelSizeMeters: U, materialKeys: MATS });
  const cWool = makeScaledPaint('silk', wool, U, { blendBase: 0.42 });
  const cFur = makeScaledPaint('fur', fur, U, { blendBase: 0.34 });
  const cBronze = makeScaledPaint('metal', bronze, U, { blendBase: 0.24 });
  const cx = 29;
  const cz = 20;

  for (let y = 4; y <= 56; y += 1) {
    const f = (56 - y) / 52;
    const isRoll = y >= 47;
    const rx = isRoll ? 21.0 + (56 - y) * 0.45 : 17.5 + f * 10.5;
    const rz = isRoll ? 15.2 : 13.0 + f * 5.2;
    for (let z = 3; z <= 37; z += 1) {
      for (let x = 2; x <= 56; x += 1) {
        const dx = x - cx;
        const dz = z - cz;
        if (dz > 5 && y < 48 && Math.abs(dx) < 8.5) continue;
        const out = (dx / rx) ** 2 + (dz / rz) ** 2;
        const inn = (dx / (rx - 2.6)) ** 2 + (dz / (rz - 2.6)) ** 2;
        if (out > 1.0 || inn < 1.0) continue;
        const isPin = dz > 8 && y >= 49 && y <= 53 && Math.abs(dx) <= 4.0;
        const stripe = !isRoll && ((Math.abs(dx) % 8 < 2) || (y % 8 < 2));
        const col = isPin ? cBronze(x, y, z) : (isRoll ? cFur(x, y, z) : (stripe ? cFur(x, y, z) : cWool(x, y, z)));
        g.set(x, y, z, col, isPin ? 3 : isRoll ? 2 : 1);
      }
    }
  }

  const handle = buildCraftAssetHandle(HWC_ID, g, {
    lodLevel: lod, id: HWC_ID, entryId: HWC_ID, slot: 'cloak_backpiece', hostSlot: 'cloak_backpiece',
    mountSlots: ['cape'], layer: 4, shellOffsetMeters: OFF, clearanceM: OFF, optTier: 'G-OPT13',
    materialId: 'fabric', clothParts: CLOTH, garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: U },
  });
  return { ...handle, grid: g, materialKeys: MATS, dyePalette: pal, clothParts: CLOTH, garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: U }, meta: { ...ASSET_ENTRY, voxelSizeMeters: U } };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
