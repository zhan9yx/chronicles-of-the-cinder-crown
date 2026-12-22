/**
 * @file src/content/packs/wardrobe/wave11c_v2/c11_wda_helf_herbalist_pouch_vest.js
 * Wave-11C V2 Handcrafted Upper Outfit (G-OPT1, L3): High-Elf Herbalist Pouch Vest.
 * Sleeveless tailored moss-green vest fitted with dual embossed specimen pouches and brass clasps.
 */

import { VoxelCraftGrid, buildCraftAssetHandle, makeScaledPaint } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const HPV_ID = 'c11_wda_helf_herbalist_pouch_vest';
const VS = 0.01;
const GAP = 0.038;
const MATS = Object.freeze(['leather', 'fabric', 'brass']);
const KEEP = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 2,
  id: HPV_ID,
  entryId: HPV_ID,
  label: 'Herbalist Pouch Vest',
  labelZh: '高精采药双袋马甲',
  hostSlot: 'upper_outfit',
  slot: 'upper_outfit',
  mountSlots: Object.freeze(['outer_top']),
  layer: 3,
  layerToken: 'L3',
  shellOffsetMeters: GAP,
  clearanceM: GAP,
  optTier: 'G-OPT1',
  hasSplitSkirt: false,
  hasDynamicCloth: false,
  voxelSizeMeters: VS,
  materialId: 'leather',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['pelvis', 'spine', 'chest']),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze(['TORSO', 'BACK']),
  preserveMask: KEEP,
  declaredOpenings: Object.freeze(['neck_window', 'armhole.L', 'armhole.R', 'waist_open']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal', 'leather']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/wardrobe/civilian_wardrobe_17race_a/mastercraftPart1.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const lod = o.lod === 1 ? 1 : 0;
  const s = o?.dyePalette && typeof o.dyePalette === 'object' ? o.dyePalette : {};
  const moss = normalizeHexNumber(s.primary, 0x3b5941);
  const leather = normalizeHexNumber(s.leather, 0x5c3c28);
  const brass = normalizeHexNumber(s.metal, 0xc9a04a);
  const pal = {
    primary: hexNumberToString(moss),
    secondary: hexNumberToString(leather),
    accent: hexNumberToString(brass),
    metal: hexNumberToString(brass),
    leather: hexNumberToString(leather),
  };
  const g = new VoxelCraftGrid(44, 54, 38, { voxelSizeMeters: VS, materialKeys: MATS });
  const cMoss = makeScaledPaint('silk', moss, VS, { blendBase: 0.40 });
  const cHide = makeScaledPaint('timber', leather, VS, { blendBase: 0.44 });
  const cBrass = makeScaledPaint('metal', brass, VS, { blendBase: 0.24 });
  const cx = 22;
  const cz = 19;

  for (let y = 3; y <= 49; y += 1) {
    const rx = 14.6 + (y >= 42 ? -1.4 : 0);
    const rz = 11.4 + (y >= 42 ? -0.9 : 0);
    for (let x = 4; x <= 40; x += 1) {
      for (let z = 3; z <= 35; z += 1) {
        const dx = x - cx;
        const dz = z - cz;
        if ((dx / rx) ** 2 + (dz / rz) ** 2 > 1.0) continue;
        if ((dx / (rx - 2.3)) ** 2 + (dz / (rz - 2.3)) ** 2 < 1.0) continue;
        if (y >= 26 && y <= 43 && Math.abs(dx) > rx - 3.0 && Math.abs(dz) < 5.6) continue;
        if (y >= 43 && dz > 5 && Math.abs(dx) < (y - 42) * 1.1) continue;
        g.set(x, y, z, y <= 5 ? cHide(x, y, z) : cMoss(x, y, z), y <= 5 ? 1 : 2);
      }
    }
  }
  // Dual embossed front specimen pouches welded to lower vest
  for (const dir of [-1, 1]) {
    for (let y = 8; y <= 18; y += 1) {
      for (let x = cx + dir * 4; x !== cx + dir * 11; x += dir) {
        g.set(x, y, cz + 12, y === 13 && Math.abs(x - (cx + dir * 7)) <= 1 ? cBrass(x, y, cz + 12) : cHide(x, y, cz + 12), y === 13 ? 3 : 1);
        g.set(x, y, cz + 13, y === 13 && Math.abs(x - (cx + dir * 7)) <= 1 ? cBrass(x, y, cz + 13) : cHide(x, y, cz + 13), y === 13 ? 3 : 1);
      }
    }
  }

  const handle = buildCraftAssetHandle(HPV_ID, g, {
    lodLevel: lod, id: HPV_ID, entryId: HPV_ID, slot: 'upper_outfit', hostSlot: 'upper_outfit',
    mountSlots: ['outer_top'], layer: 3, shellOffsetMeters: GAP, clearanceM: GAP, optTier: 'G-OPT1',
    materialId: 'leather', garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VS },
  });
  return { ...handle, grid: g, materialKeys: MATS, dyePalette: pal, garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VS }, meta: { ...ASSET_ENTRY, voxelSizeMeters: VS } };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
