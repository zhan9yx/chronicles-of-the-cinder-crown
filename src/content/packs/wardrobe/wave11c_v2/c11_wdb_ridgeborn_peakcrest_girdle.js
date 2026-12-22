/**
 * @file src/content/packs/wardrobe/wave11c_v2/c11_wdb_ridgeborn_peakcrest_girdle.js
 * Wave-11C V2 Handcrafted Waist Ornament (G-OPT1, L3): Ridgeborn Peakcrest Girdle.
 * Broad reinforced mountain leather girdle crowned with a pointed forged-iron peak buckle.
 */

import { VoxelCraftGrid, buildCraftAssetHandle, makeScaledPaint } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const RPG_ID = 'c11_wdb_ridgeborn_peakcrest_girdle';
const VS = 0.01;
const GAP = 0.036;
const MATS = Object.freeze(['leather', 'iron', 'brass']);
const KEEP = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 2,
  id: RPG_ID,
  entryId: RPG_ID,
  label: 'Ridgeborn Peakcrest Girdle',
  labelZh: '岭裔峰徽铁扣宽腰带',
  hostSlot: 'waist_ornament',
  slot: 'waist_ornament',
  mountSlots: Object.freeze(['belt']),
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
  requiredBones: Object.freeze(['pelvis']),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze(['WAIST']),
  preserveMask: KEEP,
  declaredOpenings: Object.freeze(['waist_ring']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal', 'leather']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/wardrobe/civilian_wardrobe_17race_b/mastercraftPart2.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const lod = o.lod === 1 ? 1 : 0;
  const s = o?.dyePalette && typeof o.dyePalette === 'object' ? o.dyePalette : {};
  const hide = normalizeHexNumber(s.leather, 0x45352b);
  const iron = normalizeHexNumber(s.metal, 0x626c7a);
  const brass = normalizeHexNumber(s.accent, 0xc79d46);
  const pal = {
    primary: hexNumberToString(hide),
    secondary: hexNumberToString(iron),
    accent: hexNumberToString(brass),
    metal: hexNumberToString(iron),
    leather: hexNumberToString(hide),
  };
  const g = new VoxelCraftGrid(44, 24, 38, { voxelSizeMeters: VS, materialKeys: MATS });
  const cHide = makeScaledPaint('timber', hide, VS, { blendBase: 0.44 });
  const cIron = makeScaledPaint('metal', iron, VS, { blendBase: 0.24 });
  const cBrass = makeScaledPaint('metal', brass, VS, { blendBase: 0.22 });
  const cx = 22;
  const cz = 19;

  for (let y = 4; y <= 18; y += 1) {
    const rx = 16.8;
    const rz = 12.8;
    for (let x = 3; x <= 41; x += 1) {
      for (let z = 3; z <= 35; z += 1) {
        const dx = x - cx;
        const dz = z - cz;
        if ((dx / rx) ** 2 + (dz / rz) ** 2 > 1.0) continue;
        if ((dx / 14.2) ** 2 + (dz / 10.2) ** 2 < 1.0) continue;
        const isPlate = y === 4 || y === 18 || (Math.abs(dx) % 7 === 0);
        g.set(x, y, z, isPlate ? cIron(x, y, z) : cHide(x, y, z), isPlate ? 2 : 1);
      }
    }
  }
  // Peaked chevron mountain-crest buckle rising above front rim
  for (let y = 6; y <= 22; y += 1) {
    const hw = Math.max(0, 7 - Math.abs(y - 11) * 0.7);
    for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x += 1) {
      g.set(x, y, 32, y >= 19 || Math.abs(x - cx) <= 1 ? cBrass(x, y, 32) : cIron(x, y, 32), y >= 19 ? 3 : 2);
      g.set(x, y, 33, cIron(x, y, 33), 2);
    }
  }

  const handle = buildCraftAssetHandle(RPG_ID, g, {
    lodLevel: lod, id: RPG_ID, entryId: RPG_ID, slot: 'waist_ornament', hostSlot: 'waist_ornament',
    mountSlots: ['belt'], layer: 3, shellOffsetMeters: GAP, clearanceM: GAP, optTier: 'G-OPT1',
    materialId: 'leather', garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VS },
  });
  return { ...handle, grid: g, materialKeys: MATS, dyePalette: pal, garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VS }, meta: { ...ASSET_ENTRY, voxelSizeMeters: VS } };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
