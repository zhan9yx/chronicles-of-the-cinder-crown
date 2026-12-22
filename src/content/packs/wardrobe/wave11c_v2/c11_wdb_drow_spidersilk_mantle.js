/**
 * @file src/content/packs/wardrobe/wave11c_v2/c11_wdb_drow_spidersilk_mantle.js
 * Wave-11C V2 Handcrafted Cloak (G-OPT13, L4): Drow Spidersilk Mantle.
 * Razor-cut obsidian spidersilk mantle featuring a towering swept high collar and silver web veins.
 */

import { VoxelCraftGrid, buildCraftAssetHandle, makeScaledPaint } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const DSM_ID = 'c11_wdb_drow_spidersilk_mantle';
const VS = 0.01;
const OFF = 0.064;
const MATS = Object.freeze(['silk', 'forged_metal', 'leather']);
const KEEP = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);
const CLOTH = Object.freeze([Object.freeze({
  id: 'spidersilk_cloak_panel',
  socketId: 'cape.root',
  anchorBones: Object.freeze(['spine', 'chest']),
  anchorOffset: Object.freeze([0, 0.0, -0.09]),
  widthM: 0.44,
  heightM: 0.88,
  pinnedEdge: 'top',
  gridSize: Object.freeze([8, 12]),
  thicknessM: 0.012,
  minClearanceM: 0.056,
  maxBackwardPenetrationM: 0,
  collisionCapsules: Object.freeze(['torso', 'pelvis']),
  stiffness: 0.48,
  damping: 0.18,
  windDrag: 0.62,
  materialId: 'silk',
})]);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 2,
  id: DSM_ID,
  entryId: DSM_ID,
  label: 'Drow Spidersilk High Mantle',
  labelZh: '卓尔蛛丝高领披风',
  hostSlot: 'cloak_backpiece',
  slot: 'cloak_backpiece',
  mountSlots: Object.freeze(['cape']),
  layer: 4,
  layerToken: 'L4',
  shellOffsetMeters: OFF,
  clearanceM: OFF,
  optTier: 'G-OPT13',
  hasSplitSkirt: false,
  hasDynamicCloth: true,
  voxelSizeMeters: VS,
  materialId: 'silk',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['spine', 'chest', 'shoulder.L', 'shoulder.R']),
  requiredSockets: Object.freeze(['cape.root']),
  coverageMask: Object.freeze(['BACK']),
  preserveMask: KEEP,
  declaredOpenings: Object.freeze(['neck_window', 'front_open', 'hem_open']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal', 'leather']),
  expectedConnectedComponents: 1,
  clothParts: CLOTH,
  sourceRefPath: 'src/content/packs/wardrobe/civilian_wardrobe_17race_b/mastercraftPart1.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const lod = o.lod === 1 ? 1 : 0;
  const s = o?.dyePalette && typeof o.dyePalette === 'object' ? o.dyePalette : {};
  const silk = normalizeHexNumber(s.primary, 0x1b1424);
  const violet = normalizeHexNumber(s.secondary, 0x523173);
  const silver = normalizeHexNumber(s.metal, 0xcad6e8);
  const pal = {
    primary: hexNumberToString(silk),
    secondary: hexNumberToString(violet),
    accent: hexNumberToString(silver),
    metal: hexNumberToString(silver),
    leather: hexNumberToString(0x21192a),
  };
  const g = new VoxelCraftGrid(54, 96, 38, { voxelSizeMeters: VS, materialKeys: MATS });
  const cSilk = makeScaledPaint('silk', silk, VS, { blendBase: 0.44 });
  const cViolet = makeScaledPaint('silk', violet, VS, { blendBase: 0.36 });
  const cSilver = makeScaledPaint('metal', silver, VS, { blendBase: 0.22 });
  const cx = 27;
  const cz = 19;

  for (let y = 3; y <= 92; y += 1) {
    const isHighCollar = y >= 76;
    const f = isHighCollar ? (y - 76) / 16 : (76 - y) / 73;
    const rx = isHighCollar ? 11.5 + f * 7.5 : 15.0 + f * 6.0;
    const rz = isHighCollar ? 9.5 + f * 3.0 : 11.5 + f * 3.5;
    for (let x = 2; x <= 52; x += 1) {
      for (let z = 3; z <= 35; z += 1) {
        const dx = x - cx;
        const dz = z - cz;
        if (isHighCollar && dz > 1.0) continue;
        if (!isHighCollar && dz > 4 && y < 70 && Math.abs(dx) < 8.5) continue;
        if ((dx / rx) ** 2 + (dz / rz) ** 2 > 1.0) continue;
        if ((dx / (rx - 2.2)) ** 2 + (dz / (rz - 2.2)) ** 2 < 1.0) continue;
        const isWebVein = (Math.abs(dx) === Math.round(f * 10)) || (y % 18 === 0 && dz < -5);
        g.set(x, y, z, isWebVein ? cSilver(x, y, z) : (y % 14 < 3 ? cViolet(x, y, z) : cSilk(x, y, z)), isWebVein ? 2 : 1);
      }
    }
  }
  // Welded collar yoke bridge at y=74..77
  for (let y = 74; y <= 77; y += 1) {
    for (let x = 10; x <= 44; x += 1) {
      for (let z = 5; z <= 22; z += 1) {
        const dx = x - cx;
        const dz = z - cz;
        if ((dx / 15.2) ** 2 + (dz / 11.5) ** 2 <= 1.0 && (dx / 8.5) ** 2 + (dz / 7.5) ** 2 >= 1.0) {
          g.set(x, y, z, cSilver(x, y, z), 2);
        }
      }
    }
  }

  const handle = buildCraftAssetHandle(DSM_ID, g, {
    lodLevel: lod, id: DSM_ID, entryId: DSM_ID, slot: 'cloak_backpiece', hostSlot: 'cloak_backpiece',
    mountSlots: ['cape'], layer: 4, shellOffsetMeters: OFF, clearanceM: OFF, optTier: 'G-OPT13',
    materialId: 'silk', clothParts: CLOTH, garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VS },
  });
  return { ...handle, grid: g, materialKeys: MATS, dyePalette: pal, clothParts: CLOTH, garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VS }, meta: { ...ASSET_ENTRY, voxelSizeMeters: VS } };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
