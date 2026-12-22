/**
 * @file src/content/packs/wardrobe/wave10c_v2/c7_wzone_forge_miner_canvas_suit.js
 * Wave-10C V2 Handcrafted Lower Outfit (G-OPT1, L2): Forge Miner Heavy Canvas Overalls.
 * Reinforced charcoal canvas miner trousers with leather knee patches, brass brace clips, closed crotch gusset.
 */

import { VoxelCraftGrid, buildCraftAssetHandle, makeScaledPaint } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, scaleLinearHex, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const MCS_ID = 'c7_wzone_forge_miner_canvas_suit';
const VS = 0.01;
const OFF = 0.025;
const MATS = Object.freeze(['fabric', 'leather', 'brass']);
const SAFE = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 2,
  id: MCS_ID,
  entryId: MCS_ID,
  label: 'Forge Miner Canvas Overalls',
  labelZh: '锻炉矿工厚帆布背带裤',
  hostSlot: 'lower_outfit',
  slot: 'lower_outfit',
  mountSlots: Object.freeze(['outer_bottom']),
  layer: 2,
  layerToken: 'L2',
  shellOffsetMeters: OFF,
  clearanceM: OFF,
  optTier: 'G-OPT1',
  hasSplitSkirt: false,
  hasDynamicCloth: false,
  voxelSizeMeters: VS,
  materialId: 'fabric',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['pelvis', 'thigh.L', 'thigh.R', 'shin.L', 'shin.R']),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze(['PELVIS', 'THIGH_L', 'THIGH_R']),
  preserveMask: SAFE,
  declaredOpenings: Object.freeze(['waist_open', 'ankle.L', 'ankle.R']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal', 'leather']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/wardrobe/legacy_wardrobe_zone_meta/dailyWorkwearSculptors.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function minerPalette(o) {
  const s = o?.dyePalette && typeof o.dyePalette === 'object' ? o.dyePalette : {};
  const canvas = normalizeHexNumber(s.primary, 0x3b3d42);
  const patch = normalizeHexNumber(s.leather, 0x573b26);
  const brass = normalizeHexNumber(s.metal, 0xd4a442);
  return {
    primary: hexNumberToString(canvas),
    secondary: hexNumberToString(patch),
    accent: hexNumberToString(brass),
    metal: hexNumberToString(brass),
    leather: hexNumberToString(patch),
    h: { canvas, dark: scaleLinearHex(canvas, 0.65), patch, brass },
  };
}

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const lod = o.lod === 1 ? 1 : 0;
  const pal = minerPalette(o);
  const g = new VoxelCraftGrid(40, 76, 36, { voxelSizeMeters: VS, materialKeys: MATS });
  const cCanvas = makeScaledPaint('silk', pal.h.canvas, VS, { blendBase: 0.45 });
  const cDark = makeScaledPaint('silk', pal.h.dark, VS, { blendBase: 0.48 });
  const cPatch = makeScaledPaint('timber', pal.h.patch, VS, { blendBase: 0.42 });
  const cBrass = makeScaledPaint('metal', pal.h.brass, VS, { blendBase: 0.24 });

  const mx = 20;
  const mz = 18;
  // Wave-17C P0 Fix: Open-waist high-rise overall (zero solid crotch/waist slab) + BodyCage clearance
  for (let y = 50; y <= 73; y += 1) {
    const rx = 17.4 + (y >= 68 ? 0.8 : 0);
    const rz = 14.2 + (y >= 68 ? 0.6 : 0);
    for (let z = 2; z <= 34; z += 1) {
      for (let x = 1; x <= 39; x += 1) {
        const dx = x - mx;
        const dz = z - mz;
        if ((dx / rx) ** 2 + (dz / rz) ** 2 > 1.0) continue;
        if ((dx / (rx - 2.0)) ** 2 + (dz / (rz - 2.0)) ** 2 < 1.0) continue;
        const isRivet = dz > 11 && y === 70 && (Math.abs(dx) === 7 || Math.abs(dx) === 2);
        const isPocketSeam = dz > 11 && y >= 58 && y <= 65 && Math.abs(dx) >= 8 && Math.abs(dx) <= 12;
        g.set(x, y, z, isRivet ? cBrass(x, y, z) : (isPocketSeam ? cDark(x, y, z) : cCanvas(x, y, z)), isRivet ? 3 : 1);
      }
    }
  }
  // Sturdy wide miner trouser legs with riveted leather knee guards (y=2..51)
  for (const s of [-1, 1]) {
    const lx = mx + s * 9.0;
    for (let y = 2; y <= 49; y += 1) {
      const rx = 7.4 + (y / 51) * 1.6;
      const rz = 8.4 + (y / 51) * 1.6;
      const isKnee = y >= 24 && y <= 34;
      for (let z = Math.floor(mz - rz - 1); z <= Math.ceil(mz + rz + 1); z += 1) {
        for (let x = Math.floor(lx - rx - 1); x <= Math.ceil(lx + rx + 1); x += 1) {
          const dx = x - lx;
          const dz = z - mz;
          if ((dx / rx) ** 2 + (dz / rz) ** 2 > 1.0) continue;
          if ((dx / (rx - 2.1)) ** 2 + (dz / (rz - 2.1)) ** 2 < 1.0) continue;
          const patch = isKnee && dz > 2.5 && Math.abs(dx) <= 4.2;
          const cuff = y <= 5;
          g.set(x, y, z, patch ? cPatch(x, y, z) : (cuff ? cDark(x, y, z) : cCanvas(x, y, z)), patch ? 2 : 1);
        }
      }
    }
  }

  const handle = buildCraftAssetHandle(MCS_ID, g, {
    lodLevel: lod,
    id: MCS_ID,
    entryId: MCS_ID,
    slot: 'lower_outfit',
    hostSlot: 'lower_outfit',
    mountSlots: ['outer_bottom'],
    layer: 2,
    shellOffsetMeters: OFF,
    clearanceM: OFF,
    optTier: 'G-OPT1',
    materialId: 'fabric',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VS },
  });
  return { ...handle, grid: g, materialKeys: MATS, dyePalette: pal, garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VS }, meta: { ...ASSET_ENTRY, voxelSizeMeters: VS } };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
