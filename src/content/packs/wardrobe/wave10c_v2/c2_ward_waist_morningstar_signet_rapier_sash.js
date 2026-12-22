/**
 * @file src/content/packs/wardrobe/wave10c_v2/c2_ward_waist_morningstar_signet_rapier_sash.js
 * Wave-10C V2 Handcrafted Waist Ornament (G-OPT1, L3): Morningstar Signet Rapier Sash.
 * Crimson silk hip sash cinched with a sculpted gold signet buckle and dual leather rapier frog hangers on left hip.
 */

import { VoxelCraftGrid, buildCraftAssetHandle, makeScaledPaint } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, scaleLinearHex, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const MSR_ID = 'c2_ward_waist_morningstar_signet_rapier_sash';
const VS = 0.01;
const OFF = 0.042;
const MATS = Object.freeze(['silk', 'leather', 'brass']);
const KEEP = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 2,
  id: MSR_ID,
  entryId: MSR_ID,
  label: 'Morningstar Signet Rapier Sash',
  labelZh: '晨星印章佩剑丝带',
  hostSlot: 'waist_ornament',
  slot: 'waist_ornament',
  mountSlots: Object.freeze(['belt']),
  layer: 3,
  layerToken: 'L3',
  shellOffsetMeters: OFF,
  clearanceM: OFF,
  optTier: 'G-OPT1',
  hasSplitSkirt: false,
  hasDynamicCloth: false,
  voxelSizeMeters: VS,
  materialId: 'silk',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['pelvis']),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze([]),
  preserveMask: KEEP,
  declaredOpenings: Object.freeze(['waist_open']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal', 'leather']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/wardrobe/garmentCatalog.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function signetPalette(o) {
  const s = o?.dyePalette && typeof o.dyePalette === 'object' ? o.dyePalette : {};
  const sash = normalizeHexNumber(s.primary, 0x821e2b);
  const gold = normalizeHexNumber(s.metal, 0xe3b84b);
  const frog = normalizeHexNumber(s.leather, 0x3b261b);
  return {
    primary: hexNumberToString(sash),
    secondary: hexNumberToString(gold),
    accent: hexNumberToString(gold),
    metal: hexNumberToString(gold),
    leather: hexNumberToString(frog),
    v: { sash, gold, frog },
  };
}

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const lod = o.lod === 1 ? 1 : 0;
  const pal = signetPalette(o);
  const g = new VoxelCraftGrid(48, 28, 38, { voxelSizeMeters: VS, materialKeys: MATS });
  const cSash = makeScaledPaint('silk', pal.v.sash, VS, { blendBase: 0.38 });
  const cGold = makeScaledPaint('metal', pal.v.gold, VS, { blendBase: 0.20 });
  const cFrog = makeScaledPaint('timber', pal.v.frog, VS, { blendBase: 0.42 });

  const cx = 24;
  const cz = 19;
  // Slightly tilted duelist silk sash around waist cage (y=13..24)
  for (let y = 13; y <= 24; y += 1) {
    for (let z = 3; z <= 35; z += 1) {
      for (let x = 3; x <= 45; x += 1) {
        const dx = x - cx;
        const dz = z - cz;
        const tilt = Math.round(dx * 0.14);
        if (y - tilt < 15 || y - tilt > 21) continue;
        if ((dx / 18.8) ** 2 + (dz / 14.4) ** 2 > 1.0) continue;
        if ((dx / 16.2) ** 2 + (dz / 11.8) ** 2 < 1.0) continue;
        const isSignet = dz > 12 && Math.abs(dx) <= 3.0 && Math.abs(y - 18) <= 2.6;
        const isTrim = (y - tilt === 15) || (y - tilt === 21);
        g.set(x, y, z, isSignet || isTrim ? cGold(x, y, z) : cSash(x, y, z), isSignet || isTrim ? 3 : 1);
      }
    }
  }
  // Rapier frog leather hanger welded at left hip (-X)
  for (let y = 3; y <= 18; y += 1) {
    const zShift = Math.round((18 - y) * 0.45);
    for (let dz = -2; dz <= 2; dz += 1) {
      g.set(5, y, cz - 2 - zShift + dz, Math.abs(dz) === 2 ? cGold(5, y, cz - 2 - zShift + dz) : cFrog(5, y, cz - 2 - zShift + dz), Math.abs(dz) === 2 ? 3 : 2);
      g.set(6, y, cz - 2 - zShift + dz, cFrog(6, y, cz - 2 - zShift + dz), 2);
    }
  }

  const handle = buildCraftAssetHandle(MSR_ID, g, {
    lodLevel: lod,
    id: MSR_ID,
    entryId: MSR_ID,
    slot: 'waist_ornament',
    hostSlot: 'waist_ornament',
    mountSlots: ['belt'],
    layer: 3,
    shellOffsetMeters: OFF,
    clearanceM: OFF,
    optTier: 'G-OPT1',
    materialId: 'silk',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VS },
  });
  return { ...handle, grid: g, materialKeys: MATS, dyePalette: pal, garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VS }, meta: { ...ASSET_ENTRY, voxelSizeMeters: VS } };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
