/**
 * @file src/content/packs/wardrobe/wave11c_v2/c11_wda_hum_coachman_oilskin_cape.js
 * Wave-11C V2 Handcrafted Cloak (G-OPT13, L4): Human Coachman Oilskin Cape.
 * Classic triple-tiered buttoned waxed oilskin storm greatcape built for heavy rain.
 */

import { VoxelCraftGrid, buildCraftAssetHandle, makeScaledPaint } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const COC_ID = 'c11_wda_hum_coachman_oilskin_cape';
const U = 0.01;
const OFF = 0.064;
const MATS = Object.freeze(['leather', 'brass', 'fabric']);
const KEEP = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);
const CLOTH = Object.freeze([Object.freeze({
  id: 'oilskin_storm_cape',
  socketId: 'cape.root',
  anchorBones: Object.freeze(['spine', 'chest']),
  anchorOffset: Object.freeze([0, 0.0, -0.09]),
  widthM: 0.44,
  heightM: 0.68,
  pinnedEdge: 'top',
  gridSize: Object.freeze([8, 10]),
  thicknessM: 0.016,
  minClearanceM: 0.056,
  maxBackwardPenetrationM: 0,
  collisionCapsules: Object.freeze(['torso', 'pelvis']),
  stiffness: 0.74,
  damping: 0.25,
  windDrag: 0.36,
  materialId: 'leather',
})]);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 2,
  id: COC_ID,
  entryId: COC_ID,
  label: 'Coachman Oilskin Storm Cape',
  labelZh: '车夫油布三叠雨披',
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
  materialId: 'leather',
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
  const s = opts?.dyePalette && typeof opts.dyePalette === 'object' ? opts.dyePalette : {};
  const oil = normalizeHexNumber(s.primary, 0x262e36);
  const trim = normalizeHexNumber(s.secondary, 0x4b3b2c);
  const brass = normalizeHexNumber(s.metal, 0xc7a04a);
  const pal = {
    primary: hexNumberToString(oil),
    secondary: hexNumberToString(trim),
    accent: hexNumberToString(brass),
    metal: hexNumberToString(brass),
    leather: hexNumberToString(oil),
  };
  const g = new VoxelCraftGrid(58, 70, 42, { voxelSizeMeters: U, materialKeys: MATS });
  const cOil = makeScaledPaint('silk', oil, U, { blendBase: 0.44 });
  const cTrim = makeScaledPaint('timber', trim, U, { blendBase: 0.44 });
  const cBrass = makeScaledPaint('metal', brass, U, { blendBase: 0.24 });
  const cx = 29;
  const cz = 21;

  for (let y = 4; y <= 66; y += 1) {
    // Three distinct stepped rain-shedding shoulder cape tiers
    const tierOut = y >= 50 ? 3.0 : (y >= 36 ? 1.8 : 0.0);
    const f = (66 - y) / 62;
    const rx = 16.0 + f * 7.5 + tierOut;
    const rz = 12.2 + f * 5.0 + tierOut * 0.7;
    for (let z = 3; z <= 39; z += 1) {
      for (let x = 2; x <= 56; x += 1) {
        const dx = x - cx;
        const dz = z - cz;
        if (dz > 5 && y < 58 && Math.abs(dx) < 8.5) continue;
        if ((dx / rx) ** 2 + (dz / rz) ** 2 > 1.0) continue;
        if ((dx / (rx - 2.4)) ** 2 + (dz / (rz - 2.4)) ** 2 < 1.0) continue;
        const isBtn = dz > 8 && y >= 58 && y <= 62 && Math.abs(dx) <= 4.0 && y % 2 === 0;
        const isEdge = y === 50 || y === 36 || y <= 6 || y >= 64;
        g.set(x, y, z, isBtn ? cBrass(x, y, z) : (isEdge ? cTrim(x, y, z) : cOil(x, y, z)), isBtn ? 2 : 1);
      }
    }
  }

  const handle = buildCraftAssetHandle(COC_ID, g, {
    lodLevel: lod, id: COC_ID, entryId: COC_ID, slot: 'cloak_backpiece', hostSlot: 'cloak_backpiece',
    mountSlots: ['cape'], layer: 4, shellOffsetMeters: OFF, clearanceM: OFF, optTier: 'G-OPT13',
    materialId: 'leather', clothParts: CLOTH, garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: U },
  });
  return { ...handle, grid: g, materialKeys: MATS, dyePalette: pal, clothParts: CLOTH, garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: U }, meta: { ...ASSET_ENTRY, voxelSizeMeters: U } };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
