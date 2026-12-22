/**
 * @file src/content/packs/wardrobe/wave10c_v2/c7_wzone_trade_multibutton_clerk_vest.js
 * Wave-10C V2 Handcrafted Upper Outfit (G-OPT1, L2): Trade Multibutton Clerk Vest.
 * Fitted double-breasted merchant clerk waistcoat with brass ledger buttons, satin back panel, watch-chain accent.
 */

import { VoxelCraftGrid, buildCraftAssetHandle, makeScaledPaint } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, scaleLinearHex, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const TCV_ID = 'c7_wzone_trade_multibutton_clerk_vest';
const VS = 0.01;
const OFF = 0.022;
const MATS = Object.freeze(['fabric', 'silk', 'brass']);
const SAFE = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 2,
  id: TCV_ID,
  entryId: TCV_ID,
  label: 'Trade Multibutton Clerk Vest',
  labelZh: '商会多扣记账员马甲',
  hostSlot: 'upper_outfit',
  slot: 'upper_outfit',
  mountSlots: Object.freeze(['outer_top']),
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
  requiredBones: Object.freeze(['pelvis', 'spine', 'chest']),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze(['TORSO', 'BACK']),
  preserveMask: SAFE,
  declaredOpenings: Object.freeze(['neck_window', 'armhole.L', 'armhole.R', 'waist_open']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal', 'leather']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/wardrobe/legacy_wardrobe_zone_meta/dailyWorkwearSculptors.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function clerkPalette(o) {
  const s = o?.dyePalette && typeof o.dyePalette === 'object' ? o.dyePalette : {};
  const vest = normalizeHexNumber(s.primary, 0x3b4d3e);
  const back = normalizeHexNumber(s.secondary, 0x262928);
  const brass = normalizeHexNumber(s.metal, 0xdcb44c);
  return {
    primary: hexNumberToString(vest),
    secondary: hexNumberToString(back),
    accent: hexNumberToString(brass),
    metal: hexNumberToString(brass),
    leather: hexNumberToString(0x452f1e),
    c: { vest, back, brass },
  };
}

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const lod = o.lod === 1 ? 1 : 0;
  const pal = clerkPalette(o);
  const g = new VoxelCraftGrid(42, 48, 32, { voxelSizeMeters: VS, materialKeys: MATS });
  const cVest = makeScaledPaint('silk', pal.c.vest, VS, { blendBase: 0.42 });
  const cBack = makeScaledPaint('silk', pal.c.back, VS, { blendBase: 0.46 });
  const cBrass = makeScaledPaint('metal', pal.c.brass, VS, { blendBase: 0.22 });

  const cx = 21;
  const cz = 16;
  for (let y = 4; y <= 44; y += 1) {
    const f = (y - 4) / 40;
    const rx = 14.8 + Math.sin(f * Math.PI * 0.78) * 2.2;
    const rz = 11.4 + Math.sin(f * Math.PI * 0.85) * 1.4;
    const isShoulder = y >= 37;
    for (let z = 2; z <= 30; z += 1) {
      for (let x = 2; x <= 40; x += 1) {
        const dx = x - cx;
        const dz = z - cz;
        if ((dx / rx) ** 2 + (dz / rz) ** 2 > 1.0) continue;
        if ((dx / (rx - 2.3)) ** 2 + (dz / (rz - 2.3)) ** 2 < 1.0) continue;
        // Deep V-neck front opening
        if (dz > 2 && y > 28 && Math.abs(dx) < (y - 28) * 0.55) continue;
        // Clean sleeveless armhole cutouts
        if (y >= 24 && y <= 38 && Math.abs(dx) > rx - 3.2 && Math.abs(dz) < 6.2) continue;
        // Pointed waistcoat front hem
        if (y < 7 && dz < 3) continue;
        if (isShoulder && Math.abs(dx) < 6.5) continue;

        const isButton = dz > 8 && y >= 10 && y <= 28 && (y % 4 === 0) && Math.abs(Math.abs(dx) - 2.6) <= 0.8;
        const isWatchChain = dz > 9 && y >= 14 && y <= 17 && dx >= 2 && dx <= 9 && Math.abs(y - (16 - Math.sin(((dx - 2) / 7) * Math.PI) * 2)) < 0.8;
        const col = isButton || isWatchChain ? cBrass(x, y, z) : (dz < -1 ? cBack(x, y, z) : cVest(x, y, z));
        g.set(x, y, z, col, isButton || isWatchChain ? 3 : (dz < -1 ? 2 : 1));
      }
    }
  }

  const handle = buildCraftAssetHandle(TCV_ID, g, {
    lodLevel: lod,
    id: TCV_ID,
    entryId: TCV_ID,
    slot: 'upper_outfit',
    hostSlot: 'upper_outfit',
    mountSlots: ['outer_top'],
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
