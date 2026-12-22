/**
 * @file src/content/packs/wardrobe/wave11c_v2/c11_wda_elf_birchleaf_tunic.js
 * Wave-11C V2 Handcrafted Upper Outfit (G-OPT1, L2): Elf Birchleaf Tunic.
 * Slender forest-sage wool tunic with scalloped leaf-tip hem and contoured short sloping sleeves.
 */

import { VoxelCraftGrid, buildCraftAssetHandle, makeScaledPaint } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const EBT_ID = 'c11_wda_elf_birchleaf_tunic';
const U = 0.01;
const OFF = 0.022;
const MATS = Object.freeze(['fabric', 'leather', 'brass']);
const KEEP = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 2,
  id: EBT_ID,
  entryId: EBT_ID,
  label: 'Elf Birchleaf Tunic',
  labelZh: '精灵桦叶游侠短袍',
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
  sourceRefPath: 'src/content/packs/wardrobe/civilian_wardrobe_17race_a/mastercraftPart1.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const lod = o.lod === 1 ? 1 : 0;
  const s = o?.dyePalette && typeof o.dyePalette === 'object' ? o.dyePalette : {};
  const sage = normalizeHexNumber(s.primary, 0x4b6e4d);
  const birch = normalizeHexNumber(s.secondary, 0xd8d1bc);
  const belt = normalizeHexNumber(s.leather, 0x4f3926);
  const pal = {
    primary: hexNumberToString(sage),
    secondary: hexNumberToString(birch),
    accent: hexNumberToString(0xc9a34c),
    metal: hexNumberToString(0xc9a34c),
    leather: hexNumberToString(belt),
  };
  const g = new VoxelCraftGrid(58, 60, 36, { voxelSizeMeters: U, materialKeys: MATS });
  const cSage = makeScaledPaint('silk', sage, U, { blendBase: 0.40 });
  const cBirch = makeScaledPaint('silk', birch, U, { blendBase: 0.36 });
  const cBelt = makeScaledPaint('timber', belt, U, { blendBase: 0.44 });
  const cx = 29;
  const cz = 18;

  for (let y = 3; y <= 55; y += 1) {
    const f = (y - 3) / 52;
    const rx = 14.5 + (y < 20 ? (20 - y) * 0.25 : Math.sin(f * Math.PI) * 1.4);
    const rz = 11.4 + (y < 20 ? (20 - y) * 0.16 : 0.8);
    for (let x = 10; x <= 48; x += 1) {
      for (let z = 3; z <= 33; z += 1) {
        const dx = x - cx;
        const dz = z - cz;
        const leafCut = 3 + Math.round(Math.abs(Math.sin(dx * 0.45)) * 5);
        if (y < leafCut) continue;
        if ((dx / rx) ** 2 + (dz / rz) ** 2 > 1.0) continue;
        if ((dx / (rx - 2.3)) ** 2 + (dz / (rz - 2.3)) ** 2 < 1.0) continue;
        if (y >= 49 && dz > 4 && Math.abs(dx) < (y - 47) * 0.9) continue;
        const isBelt = y >= 24 && y <= 27;
        const isTrim = y <= leafCut + 1 || y >= 53;
        g.set(x, y, z, isBelt ? cBelt(x, y, z) : (isTrim ? cBirch(x, y, z) : cSage(x, y, z)), isBelt ? 2 : 1);
      }
    }
  }
  // Contoured downward-sloping short sleeves
  for (const dir of [-1, 1]) {
    for (let k = 0; k <= 12; k += 1) {
      const sx = cx + dir * (13.8 + k * 0.85);
      const sy = 46 - k * 1.05;
      const r = 5.4 - k * 0.06;
      for (let dy = -6; dy <= 6; dy += 1) {
        for (let dz = -6; dz <= 6; dz += 1) {
          const d = Math.hypot(dy, dz);
          if (d > r || d < r - 2.1) continue;
          g.set(Math.round(sx), Math.round(sy + dy), cz + dz, k >= 10 ? cBirch(sx, sy + dy, cz + dz) : cSage(sx, sy + dy, cz + dz), 1);
        }
      }
    }
  }

  const handle = buildCraftAssetHandle(EBT_ID, g, {
    lodLevel: lod, id: EBT_ID, entryId: EBT_ID, slot: 'upper_outfit', hostSlot: 'upper_outfit',
    mountSlots: ['outer_top'], layer: 2, shellOffsetMeters: OFF, clearanceM: OFF, optTier: 'G-OPT1',
    materialId: 'fabric', garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: U },
  });
  return { ...handle, grid: g, materialKeys: MATS, dyePalette: pal, garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: U }, meta: { ...ASSET_ENTRY, voxelSizeMeters: U } };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
