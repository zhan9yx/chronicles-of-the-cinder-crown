/**
 * @file src/content/packs/wardrobe/wave10c_v2/c2_ward_hat_astral_starlight_circlet.js
 * Wave-10C V2 Handcrafted Headwear Hat (G-OPT1, L2): Astral Starlight Circlet.
 * Open hollow forged-silver royal brow circlet crowned with celestial spire prongs and glowing sapphire star gem.
 */

import { VoxelCraftGrid, buildCraftAssetHandle, makeScaledPaint } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, scaleLinearHex, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const ASC_ID = 'c2_ward_hat_astral_starlight_circlet';
const VS = 0.01;
const OFF = 0.024;
const MATS = Object.freeze(['forged_metal', 'emissive_rune', 'glass']);
const KEEP = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 2,
  id: ASC_ID,
  entryId: ASC_ID,
  label: 'Astral Starlight Circlet',
  labelZh: '星辉银冕额环',
  hostSlot: 'headwear_hat',
  slot: 'headwear_hat',
  mountSlots: Object.freeze(['hat']),
  layer: 2,
  layerToken: 'L2',
  shellOffsetMeters: OFF,
  clearanceM: OFF,
  optTier: 'G-OPT1',
  hasSplitSkirt: false,
  hasDynamicCloth: false,
  voxelSizeMeters: VS,
  materialId: 'forged_metal',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['head']),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze([]),
  preserveMask: KEEP,
  declaredOpenings: Object.freeze(['head_cavity']),
  coexistsWith: Object.freeze(['hair.under_hat']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal', 'leather']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/wardrobe/garmentCatalog.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function circletPalette(o) {
  const s = o?.dyePalette && typeof o.dyePalette === 'object' ? o.dyePalette : {};
  const silver = normalizeHexNumber(s.metal, 0xd8e0f0);
  const star = normalizeHexNumber(s.accent, 0x80d8ff);
  return {
    primary: hexNumberToString(silver),
    secondary: hexNumberToString(star),
    accent: hexNumberToString(star),
    metal: hexNumberToString(silver),
    leather: hexNumberToString(scaleLinearHex(silver, 0.55)),
    c: { silver, dark: scaleLinearHex(silver, 0.72), star },
  };
}

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const lod = o.lod === 1 ? 1 : 0;
  const pal = circletPalette(o);
  const g = new VoxelCraftGrid(32, 16, 32, { voxelSizeMeters: VS, materialKeys: MATS });
  const cSilver = makeScaledPaint('metal', pal.c.silver, VS, { blendBase: 0.18 });
  const cDark = makeScaledPaint('metal', pal.c.dark, VS, { blendBase: 0.28 });

  const cx = 16;
  const cz = 16;
  // Hollow brow band (y=2..5) clear of head cage
  for (let y = 2; y <= 13; y += 1) {
    for (let z = 2; z <= 30; z += 1) {
      for (let x = 2; x <= 30; x += 1) {
        const dx = x - cx;
        const dz = z - cz;
        const d = Math.hypot(dx, dz);
        if (d > 13.0 || d < 11.2) continue;
        const ang = Math.atan2(dz, dx);
        const onBand = y >= 2 && y <= 4;
        const isFrontSpire = dz > 10 && y >= 4 && y <= (12 - Math.abs(dx) * 1.4);
        const isSideSpire = Math.abs(dx) > 8 && dz > 2 && y >= 4 && y <= (8 - Math.abs(dz - 6) * 0.8);
        const isBackFiligree = dz < -9 && y === 5 && Math.cos(ang * 8) > 0.3;
        if (!onBand && !isFrontSpire && !isSideSpire && !isBackFiligree) continue;
        const isGem = dz > 11 && Math.abs(dx) <= 1 && y >= 6 && y <= 9;
        g.set(x, y, z, isGem ? pal.c.star : (y === 2 ? cDark(x, y, z) : cSilver(x, y, z)), isGem ? 2 : 1);
      }
    }
  }

  const handle = buildCraftAssetHandle(ASC_ID, g, {
    lodLevel: lod,
    id: ASC_ID,
    entryId: ASC_ID,
    slot: 'headwear_hat',
    hostSlot: 'headwear_hat',
    mountSlots: ['hat'],
    layer: 2,
    shellOffsetMeters: OFF,
    clearanceM: OFF,
    optTier: 'G-OPT1',
    materialId: 'forged_metal',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VS },
  });
  return { ...handle, grid: g, materialKeys: MATS, dyePalette: pal, garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VS }, meta: { ...ASSET_ENTRY, voxelSizeMeters: VS } };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
