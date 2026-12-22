/**
 * @file src/content/packs/wardrobe/wave11c_v2/c11_wda_hlf_hearth_knit_shawl.js
 * Wave-11C V2 Handcrafted Upper Outfit (G-OPT13, L3): Halfling Hearth Knit Shawl.
 * Cozy thick cable-knit wool pullover layered under a draped amber-striped hearth shawl with cloth tail.
 */

import { VoxelCraftGrid, buildCraftAssetHandle, makeScaledPaint } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const HKS_ID = 'c11_wda_hlf_hearth_knit_shawl';
const VS = 0.01;
const GAP = 0.038;
const MATS = Object.freeze(['fabric', 'fur', 'leather']);
const KEEP = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);
const CLOTH = Object.freeze([Object.freeze({
  id: 'hearth_shawl_drape',
  socketId: 'pelvis',
  anchorBones: Object.freeze(['spine', 'chest']),
  anchorOffset: Object.freeze([0, 0.14, -0.09]),
  widthM: 0.42,
  heightM: 0.36,
  pinnedEdge: 'top',
  gridSize: Object.freeze([7, 8]),
  thicknessM: 0.014,
  minClearanceM: 0.028,
  maxBackwardPenetrationM: 0,
  collisionCapsules: Object.freeze(['torso']),
  stiffness: 0.62,
  damping: 0.24,
  windDrag: 0.38,
  materialId: 'fabric',
})]);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 2,
  id: HKS_ID,
  entryId: HKS_ID,
  label: 'Hearth Knit Shawl Pullover',
  labelZh: '炉火粗针披肩毛衣',
  hostSlot: 'upper_outfit',
  slot: 'upper_outfit',
  mountSlots: Object.freeze(['outer_top']),
  layer: 3,
  layerToken: 'L3',
  shellOffsetMeters: GAP,
  clearanceM: GAP,
  optTier: 'G-OPT13',
  hasSplitSkirt: false,
  hasDynamicCloth: true,
  voxelSizeMeters: VS,
  materialId: 'fabric',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['pelvis', 'spine', 'chest', 'shoulder.L', 'shoulder.R']),
  requiredSockets: Object.freeze(['pelvis']),
  coverageMask: Object.freeze(['TORSO', 'BACK']),
  preserveMask: KEEP,
  declaredOpenings: Object.freeze(['neck_window', 'sleeve.L', 'sleeve.R', 'waist_open']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal', 'leather']),
  expectedConnectedComponents: 1,
  clothParts: CLOTH,
  sourceRefPath: 'src/content/packs/wardrobe/civilian_wardrobe_17race_a/mastercraftPart2.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const lod = o.lod === 1 ? 1 : 0;
  const s = o?.dyePalette && typeof o.dyePalette === 'object' ? o.dyePalette : {};
  const knit = normalizeHexNumber(s.primary, 0xb85a3b);
  const cream = normalizeHexNumber(s.secondary, 0xe3d8c1);
  const wool = normalizeHexNumber(s.accent, 0x7a4830);
  const pal = {
    primary: hexNumberToString(knit),
    secondary: hexNumberToString(cream),
    accent: hexNumberToString(wool),
    metal: hexNumberToString(0x9a7d58),
    leather: hexNumberToString(0x4b3322),
  };
  const g = new VoxelCraftGrid(60, 56, 38, { voxelSizeMeters: VS, materialKeys: MATS });
  const cKnit = makeScaledPaint('fur', knit, VS, { blendBase: 0.40 });
  const cCream = makeScaledPaint('fur', cream, VS, { blendBase: 0.36 });
  const cWool = makeScaledPaint('silk', wool, VS, { blendBase: 0.42 });
  const cx = 30;
  const cz = 19;

  for (let y = 4; y <= 50; y += 1) {
    const isShawl = y >= 32;
    const shawlFlare = isShawl ? (50 - y) * 0.22 : 0;
    const rx = 15.6 + shawlFlare;
    const rz = 12.2 + shawlFlare * 0.7;
    for (let x = 8; x <= 52; x += 1) {
      for (let z = 3; z <= 35; z += 1) {
        const dx = x - cx;
        const dz = z - cz;
        if ((dx / rx) ** 2 + (dz / rz) ** 2 > 1.0) continue;
        if ((dx / (rx - 2.4)) ** 2 + (dz / (rz - 2.4)) ** 2 < 1.0) continue;
        const stripe = isShawl && (y % 6 < 2);
        const col = isShawl ? (stripe ? cCream(x, y, z) : cKnit(x, y, z)) : (y % 4 === 0 ? cCream(x, y, z) : cWool(x, y, z));
        g.set(x, y, z, col, isShawl ? 2 : 1);
      }
    }
  }
  for (const s of [-1, 1]) {
    for (let k = 0; k <= 14; k += 1) {
      const sx = cx + s * (14.8 + k * 0.85);
      const sy = 40 - k * 1.1;
      const r = 5.4;
      for (let dy = -6; dy <= 6; dy += 1) {
        for (let dz = -6; dz <= 6; dz += 1) {
          const d = Math.hypot(dy, dz);
          if (d > r || d < r - 2.2) continue;
          g.set(Math.round(sx), Math.round(sy + dy), cz + dz, k >= 12 ? cCream(sx, sy + dy, cz + dz) : cWool(sx, sy + dy, cz + dz), 1);
        }
      }
    }
  }

  const handle = buildCraftAssetHandle(HKS_ID, g, {
    lodLevel: lod, id: HKS_ID, entryId: HKS_ID, slot: 'upper_outfit', hostSlot: 'upper_outfit',
    mountSlots: ['outer_top'], layer: 3, shellOffsetMeters: GAP, clearanceM: GAP, optTier: 'G-OPT13',
    materialId: 'fabric', clothParts: CLOTH, garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VS },
  });
  return { ...handle, grid: g, materialKeys: MATS, dyePalette: pal, clothParts: CLOTH, garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VS }, meta: { ...ASSET_ENTRY, voxelSizeMeters: VS } };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
