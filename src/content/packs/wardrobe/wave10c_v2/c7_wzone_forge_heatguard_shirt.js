/**
 * @file src/content/packs/wardrobe/wave10c_v2/c7_wzone_forge_heatguard_shirt.js
 * Wave-10C V2 Handcrafted Upper Outfit (G-OPT1, L3): Forge Heatguard Padded Shirt.
 * Quilted soot-resistant smithing shirt with leather chest guard panel, riveted shoulder yokes, rolled sleeves.
 */

import { VoxelCraftGrid, buildCraftAssetHandle, makeScaledPaint } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, scaleLinearHex, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const FHS_ID = 'c7_wzone_forge_heatguard_shirt';
const VS = 0.01;
const OFF = 0.038;
const MATS = Object.freeze(['fabric', 'leather', 'iron']);
const KEEP = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 2,
  id: FHS_ID,
  entryId: FHS_ID,
  label: 'Forge Heatguard Shirt',
  labelZh: '锻炉隔热护胸衫',
  hostSlot: 'upper_outfit',
  slot: 'upper_outfit',
  mountSlots: Object.freeze(['outer_top']),
  layer: 3,
  layerToken: 'L3',
  shellOffsetMeters: OFF,
  clearanceM: OFF,
  optTier: 'G-OPT1',
  hasSplitSkirt: false,
  hasDynamicCloth: false,
  voxelSizeMeters: VS,
  materialId: 'fabric',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['pelvis', 'spine', 'chest', 'shoulder.L', 'shoulder.R']),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze(['TORSO', 'BACK']),
  preserveMask: KEEP,
  declaredOpenings: Object.freeze(['neck_window', 'sleeve.L', 'sleeve.R', 'waist_open']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal', 'leather']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/wardrobe/legacy_wardrobe_zone_meta/dailyWorkwearSculptors.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function heatPalette(o) {
  const s = o?.dyePalette && typeof o.dyePalette === 'object' ? o.dyePalette : {};
  const shirt = normalizeHexNumber(s.primary, 0x5c362c);
  const guard = normalizeHexNumber(s.leather, 0x3b2820);
  const iron = normalizeHexNumber(s.metal, 0x6b7078);
  return {
    primary: hexNumberToString(shirt),
    secondary: hexNumberToString(guard),
    accent: hexNumberToString(iron),
    metal: hexNumberToString(iron),
    leather: hexNumberToString(guard),
    h: { shirt, quilt: scaleLinearHex(shirt, 0.72), guard, iron },
  };
}

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const lod = o.lod === 1 ? 1 : 0;
  const pal = heatPalette(o);
  const g = new VoxelCraftGrid(60, 56, 36, { voxelSizeMeters: VS, materialKeys: MATS });
  const cShirt = makeScaledPaint('silk', pal.h.shirt, VS, { blendBase: 0.44 });
  const cQuilt = makeScaledPaint('silk', pal.h.quilt, VS, { blendBase: 0.48 });
  const cGuard = makeScaledPaint('timber', pal.h.guard, VS, { blendBase: 0.42 });
  const cIron = makeScaledPaint('metal', pal.h.iron, VS, { blendBase: 0.28 });

  const cx = 30;
  const cz = 18;
  for (let y = 4; y <= 51; y += 1) {
    const rx = 16.8 + (y >= 42 ? 1.0 : 0);
    const rz = 13.0 + (y >= 42 ? 0.8 : 0);
    for (let z = 2; z <= 34; z += 1) {
      for (let x = 10; x <= 50; x += 1) {
        const dx = x - cx;
        const dz = z - cz;
        if ((dx / rx) ** 2 + (dz / rz) ** 2 > 1.0) continue;
        if ((dx / (rx - 2.4)) ** 2 + (dz / (rz - 2.4)) ** 2 < 1.0) continue;
        if (y >= 47 && Math.hypot(dx, dz) < 7.5) continue;
        const isChestGuard = dz > 8 && y >= 22 && y <= 44 && Math.abs(dx) <= 10;
        const isRivet = isChestGuard && (y === 24 || y === 42) && (Math.abs(dx) === 8 || dx === 0);
        const isQuilt = ((x + y) % 6 === 0) || ((x - y + 60) % 6 === 0);
        const col = isRivet ? cIron(x, y, z) : (isChestGuard || y >= 45 ? cGuard(x, y, z) : (isQuilt ? cQuilt(x, y, z) : cShirt(x, y, z)));
        g.set(x, y, z, col, isRivet ? 3 : (isChestGuard || y >= 45 ? 2 : 1));
      }
    }
  }
  for (const s of [-1, 1]) {
    for (let k = 0; k <= 12; k += 1) {
      const sx = cx + s * (15.5 + k * 0.85);
      const sy = 43.0 - k * 0.8;
      const rr = 6.2;
      for (let dy = -7; dy <= 7; dy += 1) {
        for (let dz = -7; dz <= 7; dz += 1) {
          const d = Math.hypot(dy, dz);
          if (d > rr || d < rr - 2.0) continue;
          g.set(Math.round(sx), Math.round(sy + dy), Math.round(cz + dz), k >= 10 ? cGuard(sx, sy + dy, cz + dz) : cShirt(sx, sy + dy, cz + dz), k >= 10 ? 2 : 1);
        }
      }
    }
  }

  const handle = buildCraftAssetHandle(FHS_ID, g, {
    lodLevel: lod,
    id: FHS_ID,
    entryId: FHS_ID,
    slot: 'upper_outfit',
    hostSlot: 'upper_outfit',
    mountSlots: ['outer_top'],
    layer: 3,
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
