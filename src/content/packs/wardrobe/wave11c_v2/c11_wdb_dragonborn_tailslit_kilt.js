/**
 * @file src/content/packs/wardrobe/wave11c_v2/c11_wdb_dragonborn_tailslit_kilt.js
 * Wave-11C V2 Handcrafted Lower Outfit Split Kilt (G-OPT12, L2): Dragonborn Tail-Slit Kilt.
 * Heavy bronze-studded overlapping scale war-kilt with deep side slits and back tail-cut notch.
 */

import { VoxelCraftGrid, buildCraftAssetHandle, makeScaledPaint } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const DTK_ID = 'c11_wdb_dragonborn_tailslit_kilt';
const U = 0.01;
const GAP = 0.022;
const MATS = Object.freeze(['leather', 'brass', 'scale']);
const KEEP = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 2,
  id: DTK_ID,
  entryId: DTK_ID,
  label: 'Dragonborn Tail-Slit War Kilt',
  labelZh: '龙裔尾缝战裙',
  hostSlot: 'lower_outfit',
  slot: 'lower_outfit',
  mountSlots: Object.freeze(['outer_bottom']),
  layer: 2,
  layerToken: 'L2',
  shellOffsetMeters: GAP,
  clearanceM: GAP,
  optTier: 'G-OPT12',
  hasSplitSkirt: true,
  hasDynamicCloth: false,
  voxelSizeMeters: U,
  materialId: 'leather',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['pelvis', 'skirt_F', 'skirt_B']),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze(['PELVIS', 'THIGH_L', 'THIGH_R']),
  preserveMask: KEEP,
  declaredOpenings: Object.freeze(['waist_open', 'hem_open', 'side_slit_L', 'side_slit_R', 'tail_notch']),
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
  const hide = normalizeHexNumber(s.primary, 0x5c2b21);
  const bronze = normalizeHexNumber(s.metal, 0xb8863c);
  const scale = normalizeHexNumber(s.secondary, 0x2e4c44);
  const pal = {
    primary: hexNumberToString(hide),
    secondary: hexNumberToString(scale),
    accent: hexNumberToString(bronze),
    metal: hexNumberToString(bronze),
    leather: hexNumberToString(hide),
  };
  const g = new VoxelCraftGrid(48, 42, 40, { voxelSizeMeters: U, materialKeys: MATS });
  const cHide = makeScaledPaint('timber', hide, U, { blendBase: 0.44 });
  const cScale = makeScaledPaint('scale', scale, U, { blendBase: 0.36 });
  const cBronze = makeScaledPaint('metal', bronze, U, { blendBase: 0.24 });

  const cx = 24;
  const cz = 20;
  for (let y = 4; y <= 38; y += 1) {
    const f = (38 - y) / 34;
    const rx = 16.4 + f * 4.0;
    const rz = 13.6 + f * 3.2;
    for (let z = 2; z <= 38; z += 1) {
      for (let x = 2; x <= 46; x += 1) {
        const dx = x - cx;
        const dz = z - cz;
        const out = (dx / rx) ** 2 + (dz / rz) ** 2;
        const inn = (dx / (rx - 2.4)) ** 2 + (dz / (rz - 2.4)) ** 2;
        if (out > 1.0 || inn < 1.0) continue;
        // Deep lateral slits across bottom 62% of kilt height
        if (y <= 25 && Math.abs(dx) > rx - 5.8 && Math.abs(dz) < 5.0) continue;
        // Rear tail notch
        if (y <= 22 && dz < -6 && Math.abs(dx) <= 3.2) continue;
        const isBelt = y >= 33;
        const isRiv = (isBelt && Math.abs(dx) % 5 === 0) || (y % 8 === 0 && dz > 6);
        const col = isRiv ? cBronze(x, y, z) : (y <= 13 ? cScale(x, y, z) : cHide(x, y, z));
        g.set(x, y, z, col, isRiv ? 2 : (y <= 13 ? 3 : 1));
      }
    }
  }

  const handle = buildCraftAssetHandle(DTK_ID, g, {
    lodLevel: lod,
    id: DTK_ID,
    entryId: DTK_ID,
    slot: 'lower_outfit',
    hostSlot: 'lower_outfit',
    mountSlots: ['outer_bottom'],
    layer: 2,
    shellOffsetMeters: GAP,
    clearanceM: GAP,
    optTier: 'G-OPT12',
    materialId: 'leather',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: U },
  });
  return { ...handle, grid: g, materialKeys: MATS, dyePalette: pal, boneParts: ['pelvis', 'skirt_F', 'skirt_B'], garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: U }, meta: { ...ASSET_ENTRY, voxelSizeMeters: U } };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
