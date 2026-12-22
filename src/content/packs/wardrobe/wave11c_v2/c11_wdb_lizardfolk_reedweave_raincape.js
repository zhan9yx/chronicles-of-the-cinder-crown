/**
 * @file src/content/packs/wardrobe/wave11c_v2/c11_wdb_lizardfolk_reedweave_raincape.js
 * Wave-11C V2 Handcrafted Cloak (G-OPT13, L4): Lizardfolk Reedweave Raincape.
 * Long shingled marsh-reed rain poncho cape crowned with woven marsh-bird feathers.
 */

import { VoxelCraftGrid, buildCraftAssetHandle, makeScaledPaint } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const LRR_ID = 'c11_wdb_lizardfolk_reedweave_raincape';
const VS = 0.01;
const OFF = 0.064;
const MATS = Object.freeze(['fabric', 'feather', 'timber']);
const KEEP = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);
const CLOTH = Object.freeze([Object.freeze({
  id: 'reedweave_rain_panel',
  socketId: 'cape.root',
  anchorBones: Object.freeze(['spine', 'chest']),
  anchorOffset: Object.freeze([0, 0.0, -0.09]),
  widthM: 0.44,
  heightM: 0.70,
  pinnedEdge: 'top',
  gridSize: Object.freeze([8, 10]),
  thicknessM: 0.018,
  minClearanceM: 0.056,
  maxBackwardPenetrationM: 0,
  collisionCapsules: Object.freeze(['torso', 'pelvis']),
  stiffness: 0.80,
  damping: 0.28,
  windDrag: 0.28,
  materialId: 'fabric',
})]);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 2,
  id: LRR_ID,
  entryId: LRR_ID,
  label: 'Lizardfolk Reedweave Raincape',
  labelZh: '蜥蜴人羽领编苇雨披',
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
  materialId: 'fabric',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['spine', 'chest', 'shoulder.L', 'shoulder.R']),
  requiredSockets: Object.freeze(['cape.root']),
  coverageMask: Object.freeze(['BACK']),
  preserveMask: KEEP,
  declaredOpenings: Object.freeze(['neck_window', 'front_open', 'hem_open']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal', 'leather']),
  expectedConnectedComponents: 1,
  clothParts: CLOTH,
  sourceRefPath: 'src/content/packs/wardrobe/civilian_wardrobe_17race_b/mastercraftPart2.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const lod = o.lod === 1 ? 1 : 0;
  const s = o?.dyePalette && typeof o.dyePalette === 'object' ? o.dyePalette : {};
  const reed = normalizeHexNumber(s.primary, 0x6b7c4a);
  const feather = normalizeHexNumber(s.secondary, 0x3b6e68);
  const bark = normalizeHexNumber(s.leather, 0x4f3d29);
  const pal = {
    primary: hexNumberToString(reed),
    secondary: hexNumberToString(feather),
    accent: hexNumberToString(bark),
    metal: hexNumberToString(0x8c7b59),
    leather: hexNumberToString(bark),
  };
  const g = new VoxelCraftGrid(56, 74, 40, { voxelSizeMeters: VS, materialKeys: MATS });
  const cReed = makeScaledPaint('thatch', reed, VS, { blendBase: 0.36 });
  const cFeather = makeScaledPaint('feather', feather, VS, { blendBase: 0.34 });
  const cBark = makeScaledPaint('timber', bark, VS, { blendBase: 0.44 });
  const cx = 28;
  const cz = 20;

  for (let y = 5; y <= 70; y += 1) {
    const f = (70 - y) / 65;
    const shingle = ((y % 9) < 3) ? 1.4 : 0.0;
    const rx = 14.8 + f * 6.5 + shingle;
    const rz = 11.4 + f * 3.8 + shingle * 0.7;
    for (let x = 2; x <= 54; x += 1) {
      for (let z = 3; z <= 37; z += 1) {
        const dx = x - cx;
        const dz = z - cz;
        if (dz > 5 && y < 60 && Math.abs(dx) < 8.5) continue;
        // Center back split in lower raincape
        if (dz < -6 && y < 24 && Math.abs(dx) <= 2.5) continue;
        if ((dx / rx) ** 2 + (dz / rz) ** 2 > 1.0) continue;
        if ((dx / (rx - 2.4)) ** 2 + (dz / (rz - 2.4)) ** 2 < 1.0) continue;
        const isCollar = y >= 59;
        g.set(x, y, z, isCollar ? cFeather(x, y, z) : (shingle > 0 ? cBark(x, y, z) : cReed(x, y, z)), isCollar ? 2 : (shingle > 0 ? 3 : 1));
      }
    }
  }

  const handle = buildCraftAssetHandle(LRR_ID, g, {
    lodLevel: lod, id: LRR_ID, entryId: LRR_ID, slot: 'cloak_backpiece', hostSlot: 'cloak_backpiece',
    mountSlots: ['cape'], layer: 4, shellOffsetMeters: OFF, clearanceM: OFF, optTier: 'G-OPT13',
    materialId: 'fabric', clothParts: CLOTH, garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VS },
  });
  return { ...handle, grid: g, materialKeys: MATS, dyePalette: pal, clothParts: CLOTH, garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VS }, meta: { ...ASSET_ENTRY, voxelSizeMeters: VS } };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
