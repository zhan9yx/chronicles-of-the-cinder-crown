/**
 * @file src/content/packs/wardrobe/wave11c_v2/c11_wda_horc_lumberjack_flannel.js
 * Wave-11C V2 Handcrafted Upper Outfit (G-OPT1, L2): Half-Orc Lumberjack Flannel.
 * Heavy crimson-and-charcoal checkered woodcutter flannel shirt with rolled elbow sleeves.
 */

import { VoxelCraftGrid, buildCraftAssetHandle, makeScaledPaint } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const LJF_ID = 'c11_wda_horc_lumberjack_flannel';
const VS = 0.01;
const GAP = 0.022;
const MATS = Object.freeze(['fabric', 'iron']);
const KEEP = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 2,
  id: LJF_ID,
  entryId: LJF_ID,
  label: 'Lumberjack Check Flannel Shirt',
  labelZh: '伐木工红黑格纹衬衣',
  hostSlot: 'upper_outfit',
  slot: 'upper_outfit',
  mountSlots: Object.freeze(['outer_top']),
  layer: 2,
  layerToken: 'L2',
  shellOffsetMeters: GAP,
  clearanceM: GAP,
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
  sourceRefPath: 'src/content/packs/wardrobe/civilian_wardrobe_17race_a/mastercraftPart2.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const lod = o.lod === 1 ? 1 : 0;
  const s = o?.dyePalette && typeof o.dyePalette === 'object' ? o.dyePalette : {};
  const red = normalizeHexNumber(s.primary, 0x9c2824);
  const dark = normalizeHexNumber(s.secondary, 0x262426);
  const iron = normalizeHexNumber(s.metal, 0x626873);
  const pal = {
    primary: hexNumberToString(red),
    secondary: hexNumberToString(dark),
    accent: hexNumberToString(iron),
    metal: hexNumberToString(iron),
    leather: hexNumberToString(0x4a3324),
  };
  const g = new VoxelCraftGrid(64, 58, 40, { voxelSizeMeters: VS, materialKeys: MATS });
  const cRed = makeScaledPaint('silk', red, VS, { blendBase: 0.42 });
  const cDark = makeScaledPaint('silk', dark, VS, { blendBase: 0.44 });
  const cIron = makeScaledPaint('metal', iron, VS, { blendBase: 0.24 });
  const cx = 32;
  const cz = 20;

  for (let y = 2; y <= 54; y += 1) {
    const rx = 16.6;
    const rz = 12.8;
    for (let x = 10; x <= 52; x += 1) {
      for (let z = 3; z <= 35; z += 1) {
        const dx = x - cx;
        const dz = z - cz;
        if ((dx / rx) ** 2 + (dz / rz) ** 2 > 1.0) continue;
        if ((dx / (rx - 2.4)) ** 2 + (dz / (rz - 2.4)) ** 2 < 1.0) continue;
        // Real open 3D armholes matching the sleeve inner bore (r = 5.9, wall = 2.1 => bore = 3.8)
        if (Math.abs(dx) >= 10) {
          const kApprox = (Math.abs(dx) - 15.6) / 0.88;
          const syAtX = 42 - kApprox * 0.92;
          if (Math.hypot(y - syAtX, dz) < 3.95) continue;
        }
        if (y >= 48 && dz > 4 && Math.abs(dx) < 3.8) continue;
        // Curved shirttail hem dip at front/back
        if (y <= 5 && Math.abs(dx) > 10.5) continue;
        // Folded turn-down collar & dual chest button-flap pockets
        const isCollar = y >= 50 && Math.abs(dx) <= 9.5;
        const isPocket = y >= 33 && y <= 40 && dz > 10 && Math.abs(Math.abs(dx) - 7.5) <= 2.8;
        const isBtn = dz > 10 && Math.abs(dx) <= 0.8 && (y % 6 === 0);
        const check = ((Math.abs(dx) % 6 < 3) !== (y % 6 < 3));
        g.set(x, y, z, (isBtn || (isPocket && y === 40)) ? cIron(x, y, z) : (isCollar ? cDark(x, y, z) : (check ? cDark(x, y, z) : cRed(x, y, z))), isBtn ? 2 : 1);
      }
    }
  }
  for (const s of [-1, 1]) {
    for (let k = 0; k <= 13; k += 1) {
      const sx = cx + s * (15.6 + k * 0.88);
      const sy = 42 - k * 0.92;
      const r = k >= 10 ? 7.3 : 5.9;
      for (let dy = -7; dy <= 7; dy += 1) {
        for (let dz = -7; dz <= 7; dz += 1) {
          const d = Math.hypot(dy, dz);
          if (d > r || d < r - 2.1) continue;
          const check = (Math.floor(k / 3) % 2) === (Math.floor((dy + 8) / 3) % 2);
          g.set(Math.round(sx), Math.round(sy + dy), cz + dz, k >= 11 ? cDark(sx, sy + dy, cz + dz) : (check ? cDark(sx, sy + dy, cz + dz) : cRed(sx, sy + dy, cz + dz)), 1);
        }
      }
    }
  }

  const handle = buildCraftAssetHandle(LJF_ID, g, {
    lodLevel: lod, id: LJF_ID, entryId: LJF_ID, slot: 'upper_outfit', hostSlot: 'upper_outfit',
    mountSlots: ['outer_top'], layer: 2, shellOffsetMeters: GAP, clearanceM: GAP, optTier: 'G-OPT1',
    materialId: 'fabric', garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VS },
  });
  return { ...handle, grid: g, materialKeys: MATS, dyePalette: pal, garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VS }, meta: { ...ASSET_ENTRY, voxelSizeMeters: VS } };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
