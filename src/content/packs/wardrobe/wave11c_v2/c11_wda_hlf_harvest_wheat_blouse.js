/**
 * @file src/content/packs/wardrobe/wave11c_v2/c11_wda_hlf_harvest_wheat_blouse.js
 * Wave-11C V2 Handcrafted Upper Outfit (G-OPT1, L2): Halfling Harvest Wheat Blouse.
 * Warm cream linen blouse with puffed short sleeves, wheat-gold embroidery, and laced corset waist.
 */

import { VoxelCraftGrid, buildCraftAssetHandle, makeScaledPaint } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const HWB_ID = 'c11_wda_hlf_harvest_wheat_blouse';
const U = 0.01;
const OFF = 0.022;
const MATS = Object.freeze(['fabric', 'silk', 'leather']);
const KEEP = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 2,
  id: HWB_ID,
  entryId: HWB_ID,
  label: 'Harvest Wheat Linen Blouse',
  labelZh: '丰收麦穗亚麻短衫',
  hostSlot: 'upper_outfit',
  slot: 'upper_outfit',
  mountSlots: Object.freeze(['outer_top']),
  layer: 2,
  layerToken: 'L2',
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
  coverageMask: Object.freeze(['TORSO', 'BACK']),
  preserveMask: KEEP,
  declaredOpenings: Object.freeze(['neck_window', 'sleeve.L', 'sleeve.R', 'waist_open']),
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
  const linen = normalizeHexNumber(s.primary, 0xe8dfc8);
  const wheat = normalizeHexNumber(s.secondary, 0xd4a44a);
  const lace = normalizeHexNumber(s.leather, 0x6b452c);
  const pal = {
    primary: hexNumberToString(linen),
    secondary: hexNumberToString(wheat),
    accent: hexNumberToString(wheat),
    metal: hexNumberToString(0xc9a04e),
    leather: hexNumberToString(lace),
  };
  const g = new VoxelCraftGrid(58, 48, 36, { voxelSizeMeters: U, materialKeys: MATS });
  const cLinen = makeScaledPaint('silk', linen, U, { blendBase: 0.36 });
  const cWheat = makeScaledPaint('silk', wheat, U, { blendBase: 0.32 });
  const cLace = makeScaledPaint('timber', lace, U, { blendBase: 0.44 });
  const cx = 29;
  const cz = 18;

  for (let y = 4; y <= 44; y += 1) {
    const f = (y - 4) / 40;
    const rx = 14.0 + Math.sin(f * Math.PI) * 3.0;
    const rz = 11.2 + Math.sin(f * Math.PI) * 2.0;
    for (let x = 10; x <= 48; x += 1) {
      for (let z = 3; z <= 33; z += 1) {
        const dx = x - cx;
        const dz = z - cz;
        if ((dx / rx) ** 2 + (dz / rz) ** 2 > 1.0) continue;
        if ((dx / (rx - 2.2)) ** 2 + (dz / (rz - 2.2)) ** 2 < 1.0) continue;
        const isBodice = y >= 10 && y <= 24;
        const isLace = isBodice && dz > 8 && Math.abs(dx) <= 2.2 && (y % 3 === 0);
        const isTrim = y === 44 || y === 4;
        g.set(x, y, z, isLace ? cLace(x, y, z) : (isBodice || isTrim ? cWheat(x, y, z) : cLinen(x, y, z)), isLace ? 3 : isBodice ? 2 : 1);
      }
    }
  }
  // Puffed short harvest sleeves
  for (const s of [-1, 1]) {
    for (let k = 0; k <= 10; k += 1) {
      const f = k / 10;
      const sx = cx + s * (14.2 + k * 0.9);
      const sy = 36 - k * 0.65;
      const r = 4.6 + Math.sin(f * Math.PI) * 2.6;
      for (let dy = -8; dy <= 8; dy += 1) {
        for (let dz = -8; dz <= 8; dz += 1) {
          const d = Math.hypot(dy, dz);
          if (d > r || d < r - 2.0) continue;
          g.set(Math.round(sx), Math.round(sy + dy), cz + dz, k >= 8 ? cWheat(sx, sy + dy, cz + dz) : cLinen(sx, sy + dy, cz + dz), 1);
        }
      }
    }
  }

  const handle = buildCraftAssetHandle(HWB_ID, g, {
    lodLevel: lod, id: HWB_ID, entryId: HWB_ID, slot: 'upper_outfit', hostSlot: 'upper_outfit',
    mountSlots: ['outer_top'], layer: 2, shellOffsetMeters: OFF, clearanceM: OFF, optTier: 'G-OPT1',
    materialId: 'fabric', garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: U },
  });
  return { ...handle, grid: g, materialKeys: MATS, dyePalette: pal, garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: U }, meta: { ...ASSET_ENTRY, voxelSizeMeters: U } };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
