/**
 * @file src/content/packs/wardrobe/wave10c_v2/c4_mf_garment_herb_pouch_sash_apron.js
 * Wave-10C V2 Handcrafted Waist Ornament (G-OPT1, L3): Herb Pouch Sash Apron.
 * Woven moss-green herb gatherer waist sash with twin bulging leather satchel pouches and knotted tie drop.
 */

import { VoxelCraftGrid, buildCraftAssetHandle, makeScaledPaint } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, scaleLinearHex, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const HPA_ID = 'c4_mf_garment_herb_pouch_sash_apron';
const U = 0.01;
const GAP = 0.042;
const MATS = Object.freeze(['fabric', 'leather', 'brass']);
const SAFE = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 2,
  id: HPA_ID,
  entryId: HPA_ID,
  label: 'Herb Pouch Sash Apron',
  labelZh: '药囊腰带围裙',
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
  voxelSizeMeters: U,
  materialId: 'fabric',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['pelvis']),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze([]),
  preserveMask: SAFE,
  declaredOpenings: Object.freeze(['waist_open']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal', 'leather']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/cultures/mistfen_spore_alchemists_market/mastercraftPart1.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function herbColors(o) {
  const s = o?.dyePalette && typeof o.dyePalette === 'object' ? o.dyePalette : {};
  const sash = normalizeHexNumber(s.primary, 0x456343);
  const pouch = normalizeHexNumber(s.leather, 0x6b472b);
  const brass = normalizeHexNumber(s.metal, 0xcba14a);
  return {
    primary: hexNumberToString(sash),
    secondary: hexNumberToString(pouch),
    accent: hexNumberToString(brass),
    metal: hexNumberToString(brass),
    leather: hexNumberToString(pouch),
    h: { sash, dark: scaleLinearHex(sash, 0.70), pouch, brass },
  };
}

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const lod = o.lod === 1 ? 1 : 0;
  const pal = herbColors(o);
  const g = new VoxelCraftGrid(48, 30, 38, { voxelSizeMeters: U, materialKeys: MATS });
  const cSash = makeScaledPaint('silk', pal.h.sash, U, { blendBase: 0.42 });
  const cDark = makeScaledPaint('silk', pal.h.dark, U, { blendBase: 0.46 });
  const cPouch = makeScaledPaint('timber', pal.h.pouch, U, { blendBase: 0.42 });
  const cBrass = makeScaledPaint('metal', pal.h.brass, U, { blendBase: 0.24 });

  const cx = 24;
  const cz = 19;
  for (let y = 18; y <= 26; y += 1) {
    for (let z = 3; z <= 35; z += 1) {
      for (let x = 4; x <= 44; x += 1) {
        const dx = x - cx;
        const dz = z - cz;
        if ((dx / 18.8) ** 2 + (dz / 14.4) ** 2 > 1.0) continue;
        if ((dx / 16.2) ** 2 + (dz / 11.8) ** 2 < 1.0) continue;
        const isBorder = y === 18 || y === 26;
        g.set(x, y, z, isBorder ? cDark(x, y, z) : cSash(x, y, z), 1);
      }
    }
  }
  // Short asymmetric front herbalist side-sash tie
  for (let y = 4; y <= 19; y += 1) {
    for (let x = 18; x <= 26; x += 1) {
      g.set(x, y, 32, y <= 6 ? cDark(x, y, 32) : cSash(x, y, 32), 1);
      g.set(x, y, 33, cSash(x, y, 33), 1);
    }
  }
  // Twin bulging leather herb pouches welded onto left & right hips
  for (const s of [-1, 1]) {
    const px = cx + s * 19;
    for (let y = 9; y <= 20; y += 1) {
      for (let dz = -4; dz <= 4; dz += 1) {
        for (let t = -1; t <= 3; t += 1) {
          const isClasp = y === 14 && Math.abs(dz) <= 1 && t === 3;
          g.set(px + s * t, y, cz + dz, isClasp ? cBrass(px + s * t, y, cz + dz) : cPouch(px + s * t, y, cz + dz), isClasp ? 3 : 2);
        }
      }
    }
  }

  const handle = buildCraftAssetHandle(HPA_ID, g, {
    lodLevel: lod,
    id: HPA_ID,
    entryId: HPA_ID,
    slot: 'waist_ornament',
    hostSlot: 'waist_ornament',
    mountSlots: ['belt'],
    layer: 3,
    shellOffsetMeters: GAP,
    clearanceM: GAP,
    optTier: 'G-OPT1',
    materialId: 'fabric',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: U },
  });
  return { ...handle, grid: g, materialKeys: MATS, dyePalette: pal, garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: U }, meta: { ...ASSET_ENTRY, voxelSizeMeters: U } };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
