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
  const g = new VoxelCraftGrid(48, 24, 44, { voxelSizeMeters: VS, materialKeys: MATS });
  const cHide = makeScaledPaint('timber', hide, VS, { blendBase: 0.44 });
  const cIron = makeScaledPaint('metal', iron, VS, { blendBase: 0.24 });
  const cBrass = makeScaledPaint('metal', brass, VS, { blendBase: 0.22 });
  const cx = 24;
  const cz = 22;

  for (let y = 4; y <= 18; y += 1) {
    const rx = 18.6;
    const rz = 15.8;
    for (let x = 2; x <= 46; x += 1) {
      for (let z = 2; z <= 42; z += 1) {
        const dx = x - cx;
        const dz = z - cz;
        if ((dx / rx) ** 2 + (dz / rz) ** 2 > 1.0) continue;
        if ((dx / 16.0) ** 2 + (dz / 13.2) ** 2 < 1.0) continue;
        const isPlate = y === 4 || y === 18 || (Math.abs(dx) % 7 === 0);
        g.set(x, y, z, isPlate ? cIron(x, y, z) : cHide(x, y, z), isPlate ? 2 : 1);
      }
    }
  }
  // Stepped mountain-ridge crest buckle with beveled brass rim rising above front rim
  for (let y = 5; y <= 22; y += 1) {
    const hw = Math.max(0, 7.2 - Math.abs(y - 10.5) * 0.68);
    const hwInt = Math.round(hw);
    if (hwInt < 0) continue;
    for (let x = cx - hwInt; x <= cx + hwInt; x += 1) {
      const adx = Math.abs(x - cx);
      const isOuterRim = adx >= hwInt - 1 || y <= 6 || y >= 21;
      // Base iron shield backing at z=38
      g.set(x, y, 38, isOuterRim ? cBrass(x, y, 38) : cIron(x, y, 38), isOuterRim ? 3 : 2);
      // Beveled mid layer at z=39: exposed brass frame & dark iron recessed interior field
      if (isOuterRim) {
        g.set(x, y, 39, cBrass(x, y, 39), 3);
      } else if (y >= 7 && y <= 19) {
        // Stepped central mountain peak & twin shoulder ridges carved in relief
        const mainPeak = y <= Math.round(19 - adx * 1.45) && y >= 9;
        const sidePeaks = adx >= 2 && adx <= 5 && y <= Math.round(15 - Math.abs(adx - 3.5) * 1.6) && y >= 8;
        const isRidgeCrest = (adx <= 1 && y >= 11 && y <= 19) || (y === Math.round(19 - adx * 1.45) && adx <= 4);
        if (mainPeak || sidePeaks) {
          g.set(x, y, 39, isRidgeCrest ? cBrass(x, y, 39) : cIron(x, y, 39), isRidgeCrest ? 3 : 2);
          if (isRidgeCrest || (adx === 0 && y >= 10 && y <= 18)) {
            g.set(x, y, 40, cBrass(x, y, 40), 3);
          }
        } else if (y === 8 && adx <= 4) {
          // Base plinth bar beneath the mountain range
          g.set(x, y, 39, cBrass(x, y, 39), 3);
        }
      }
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
