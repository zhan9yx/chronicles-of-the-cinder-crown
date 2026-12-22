/**
 * @file src/content/packs/wardrobe/wave11c_v2/c9_sig_waist_compass_utility_sash.js
 * Wave-11C V2 Handcrafted Waist Ornament (G-OPT13, L3): Compass Utility Sash.
 * Explorer leather utility belt fitted with a raised brass star-compass dial and chart tube.
 */

import { VoxelCraftGrid, buildCraftAssetHandle, makeScaledPaint } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const CUS_ID = 'c9_sig_waist_compass_utility_sash';
const VS = 0.01;
const GAP = 0.036;
const MATS = Object.freeze(['leather', 'brass', 'glass']);
const KEEP = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);
const CLOTH = Object.freeze([Object.freeze({
  id: 'compass_sash_tail',
  socketId: 'pelvis',
  anchorBones: Object.freeze(['pelvis']),
  anchorOffset: Object.freeze([0.10, 0.0, 0.08]),
  widthM: 0.12,
  heightM: 0.28,
  pinnedEdge: 'top',
  gridSize: Object.freeze([6, 8]),
  thicknessM: 0.010,
  minClearanceM: 0.028,
  maxBackwardPenetrationM: 0,
  collisionCapsules: Object.freeze(['pelvis', 'thigh.R']),
  stiffness: 0.62,
  damping: 0.24,
  windDrag: 0.36,
  materialId: 'leather',
})]);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 2,
  id: CUS_ID,
  entryId: CUS_ID,
  label: 'Compass Utility Sash',
  labelZh: '星盘罗盘勘探腰带',
  hostSlot: 'waist_ornament',
  slot: 'waist_ornament',
  mountSlots: Object.freeze(['belt']),
  layer: 3,
  layerToken: 'L3',
  shellOffsetMeters: GAP,
  clearanceM: GAP,
  optTier: 'G-OPT13',
  hasSplitSkirt: false,
  hasDynamicCloth: true,
  voxelSizeMeters: VS,
  materialId: 'leather',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['pelvis']),
  requiredSockets: Object.freeze(['pelvis']),
  coverageMask: Object.freeze(['WAIST']),
  preserveMask: KEEP,
  declaredOpenings: Object.freeze(['waist_ring']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal', 'leather']),
  expectedConnectedComponents: 1,
  clothParts: CLOTH,
  sourceRefPath: 'src/content/packs/wardrobe/signature_relics_and_garments/mastercraftPart2.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const lod = o.lod === 1 ? 1 : 0;
  const s = o?.dyePalette && typeof o.dyePalette === 'object' ? o.dyePalette : {};
  const hide = normalizeHexNumber(s.leather, 0x523624);
  const brass = normalizeHexNumber(s.metal, 0xd4a448);
  const glass = normalizeHexNumber(s.accent, 0x7bdcf5);
  const pal = {
    primary: hexNumberToString(hide),
    secondary: hexNumberToString(brass),
    accent: hexNumberToString(glass),
    metal: hexNumberToString(brass),
    leather: hexNumberToString(hide),
  };
  const g = new VoxelCraftGrid(48, 22, 42, { voxelSizeMeters: VS, materialKeys: MATS });
  const cHide = makeScaledPaint('timber', hide, VS, { blendBase: 0.44 });
  const cBrass = makeScaledPaint('metal', brass, VS, { blendBase: 0.22 });
  const cGlass = makeScaledPaint('glaze', glass, VS, { blendBase: 0.20 });
  const cx = 24;
  const cz = 19;

  for (let y = 7; y <= 17; y += 1) {
    for (let x = 5; x <= 43; x += 1) {
      for (let z = 4; z <= 34; z += 1) {
        const dx = x - cx;
        const dz = z - cz;
        if ((dx / 16.6) ** 2 + (dz / 12.8) ** 2 > 1.0) continue;
        if ((dx / 14.2) ** 2 + (dz / 10.4) ** 2 < 1.0) continue;
        g.set(x, y, z, cHide(x, y, z), 1);
      }
    }
  }
  // Oversized round brass compass buckle on front (z=32..35)
  for (let y = 5; y <= 19; y += 1) {
    for (let x = cx - 7; x <= cx + 7; x += 1) {
      const r = Math.hypot(x - cx, y - 12);
      if (r <= 6.2) {
        g.set(x, y, 32, r <= 3.6 ? cGlass(x, y, 32) : cBrass(x, y, 32), r <= 3.6 ? 3 : 2);
        g.set(x, y, 33, r <= 3.0 ? cGlass(x, y, 33) : cBrass(x, y, 33), r <= 3.0 ? 3 : 2);
      }
    }
  }
  // Horizontal chart scroll tube strapped on right hip
  for (let z = 12; z <= 28; z += 1) {
    for (let y = 4; y <= 8; y += 1) {
      for (let x = 38; x <= 42; x += 1) g.set(x, y, z, z === 12 || z === 28 ? cBrass(x, y, z) : cHide(x, y, z), z === 12 || z === 28 ? 2 : 1);
    }
  }

  const handle = buildCraftAssetHandle(CUS_ID, g, {
    lodLevel: lod, id: CUS_ID, entryId: CUS_ID, slot: 'waist_ornament', hostSlot: 'waist_ornament',
    mountSlots: ['belt'], layer: 3, shellOffsetMeters: GAP, clearanceM: GAP, optTier: 'G-OPT13',
    materialId: 'leather', clothParts: CLOTH, garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VS },
  });
  return { ...handle, grid: g, materialKeys: MATS, dyePalette: pal, clothParts: CLOTH, garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VS }, meta: { ...ASSET_ENTRY, voxelSizeMeters: VS } };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
