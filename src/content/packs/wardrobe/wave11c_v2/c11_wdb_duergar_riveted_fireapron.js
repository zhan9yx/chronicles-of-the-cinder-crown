/**
 * @file src/content/packs/wardrobe/wave11c_v2/c11_wdb_duergar_riveted_fireapron.js
 * Wave-11C V2 Handcrafted Lower Outfit Split Apron (G-OPT12, L3): Duergar Riveted Fire Apron.
 * Thick iron-riveted volcanic forge apron skirt with forged front guard plates and wide stride slits.
 */

import { VoxelCraftGrid, buildCraftAssetHandle, makeScaledPaint } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const DRF_ID = 'c11_wdb_duergar_riveted_fireapron';
const VS = 0.01;
const OFF = 0.038;
const MATS = Object.freeze(['leather', 'iron', 'brass']);
const KEEP = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 2,
  id: DRF_ID,
  entryId: DRF_ID,
  label: 'Duergar Riveted Fire Apron',
  labelZh: '灰矮人铆钉耐火围裙',
  hostSlot: 'lower_outfit',
  slot: 'lower_outfit',
  mountSlots: Object.freeze(['outer_bottom']),
  layer: 3,
  layerToken: 'L3',
  shellOffsetMeters: OFF,
  clearanceM: OFF,
  optTier: 'G-OPT12',
  hasSplitSkirt: true,
  hasDynamicCloth: false,
  voxelSizeMeters: VS,
  materialId: 'leather',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['pelvis', 'skirt_F', 'skirt_B']),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze(['PELVIS', 'THIGH_L', 'THIGH_R']),
  preserveMask: KEEP,
  declaredOpenings: Object.freeze(['waist_open', 'hem_open', 'side_slit_L', 'side_slit_R']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal', 'leather']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/wardrobe/civilian_wardrobe_17race_b/mastercraftPart1.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const lod = o.lod === 1 ? 1 : 0;
  const s = o?.dyePalette && typeof o.dyePalette === 'object' ? o.dyePalette : {};
  const hide = normalizeHexNumber(s.primary, 0x3b2c26);
  const iron = normalizeHexNumber(s.metal, 0x4b515c);
  const ember = normalizeHexNumber(s.accent, 0xc46d33);
  const pal = {
    primary: hexNumberToString(hide),
    secondary: hexNumberToString(iron),
    accent: hexNumberToString(ember),
    metal: hexNumberToString(iron),
    leather: hexNumberToString(hide),
  };
  const g = new VoxelCraftGrid(48, 48, 42, { voxelSizeMeters: VS, materialKeys: MATS });
  const cHide = makeScaledPaint('timber', hide, VS, { blendBase: 0.45 });
  const cIron = makeScaledPaint('metal', iron, VS, { blendBase: 0.25 });
  const cBrass = makeScaledPaint('metal', ember, VS, { blendBase: 0.26 });

  const cx = 24;
  const cz = 21;
  for (let y = 3; y <= 45; y += 1) {
    const f = (45 - y) / 42;
    const rx = 17.2 + f * 2.8;
    const rz = 14.8 + f * 2.4;
    for (let z = 2; z <= 40; z += 1) {
      for (let x = 2; x <= 46; x += 1) {
        const dx = x - cx;
        const dz = z - cz;
        if ((dx / rx) ** 2 + (dz / rz) ** 2 > 1.0) continue;
        if ((dx / (rx - 2.6)) ** 2 + (dz / (rz - 2.6)) ** 2 < 1.0) continue;
        // Rounded arched side stride cutouts instead of squared mechanical notches
        const cutTop = 29;
        const cutHalfZ = y <= cutTop ? 5.2 * Math.sqrt(Math.max(0, (cutTop - y) / (cutTop - 3))) : 0;
        if (y <= cutTop && Math.abs(dx) > rx - 6.0 && Math.abs(dz) < cutHalfZ) continue;
        // Subtle forged side strap clasps linking front & back panels above the rounded cutout
        const isSideZone = Math.abs(dx) > rx - 6.2 && Math.abs(dz) <= 6.2;
        const isSideStrap = isSideZone && (y === 33 || y === 34);
        const isSideClasp = isSideZone && (y === 33 || y === 34) && Math.abs(dz) <= 1.2;
        const isPlate = dz > 8 && y >= 10 && y <= 36 && Math.abs(dx) <= 9.5;
        const isRivet = (isPlate && (Math.abs(dx) % 4 === 0 && y % 6 === 0)) || (y === 42 && dz > 9) || isSideClasp;
        const col = isRivet ? cBrass(x, y, z) : ((isPlate || y <= 6 || isSideStrap) ? cIron(x, y, z) : cHide(x, y, z));
        g.set(x, y, z, col, isRivet ? 3 : (isPlate || isSideStrap) ? 2 : 1);
      }
    }
  }

  const handle = buildCraftAssetHandle(DRF_ID, g, {
    lodLevel: lod,
    id: DRF_ID,
    entryId: DRF_ID,
    slot: 'lower_outfit',
    hostSlot: 'lower_outfit',
    mountSlots: ['outer_bottom'],
    layer: 3,
    shellOffsetMeters: OFF,
    clearanceM: OFF,
    optTier: 'G-OPT12',
    materialId: 'leather',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VS },
  });
  return { ...handle, grid: g, materialKeys: MATS, dyePalette: pal, boneParts: ['pelvis', 'skirt_F', 'skirt_B'], garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VS }, meta: { ...ASSET_ENTRY, voxelSizeMeters: VS } };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
