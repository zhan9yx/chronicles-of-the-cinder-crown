/**
 * @file src/content/packs/wardrobe/wave11c_v2/c11_wda_gnm_cogwork_tool_tunic.js
 * Wave-11C V2 Handcrafted Upper Outfit (G-OPT1, L2): Gnome Cogwork Tool Tunic.
 * Short utilitarian copper-riveted engineer tunic with rolled sleeves and cross-chest brass harness.
 */

import { VoxelCraftGrid, buildCraftAssetHandle, makeScaledPaint } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const CTT_ID = 'c11_wda_gnm_cogwork_tool_tunic';
const VS = 0.01;
const GAP = 0.022;
const MATS = Object.freeze(['fabric', 'brass', 'leather']);
const KEEP = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 2,
  id: CTT_ID,
  entryId: CTT_ID,
  label: 'Gnome Cogwork Tool Tunic',
  labelZh: '侏儒齿轮工匠短衣',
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
  const canvas = normalizeHexNumber(s.primary, 0x3b596b);
  const hide = normalizeHexNumber(s.leather, 0x6b4328);
  const brass = normalizeHexNumber(s.metal, 0xd49c3f);
  const pal = {
    primary: hexNumberToString(canvas),
    secondary: hexNumberToString(hide),
    accent: hexNumberToString(brass),
    metal: hexNumberToString(brass),
    leather: hexNumberToString(hide),
  };
  const g = new VoxelCraftGrid(58, 52, 36, { voxelSizeMeters: VS, materialKeys: MATS });
  const cCanvas = makeScaledPaint('silk', canvas, VS, { blendBase: 0.40 });
  const cHide = makeScaledPaint('timber', hide, VS, { blendBase: 0.44 });
  const cBrass = makeScaledPaint('metal', brass, VS, { blendBase: 0.22 });
  const cx = 29;
  const cz = 18;

  for (let y = 4; y <= 48; y += 1) {
    const rx = 15.6 + (y >= 42 ? -1.4 : 0);
    const rz = 12.2 + (y >= 42 ? -1.0 : 0);
    for (let x = 10; x <= 48; x += 1) {
      for (let z = 3; z <= 33; z += 1) {
        const dx = x - cx;
        const dz = z - cz;
        if ((dx / rx) ** 2 + (dz / rz) ** 2 > 1.0) continue;
        if ((dx / (rx - 2.3)) ** 2 + (dz / (rz - 2.3)) ** 2 < 1.0) continue;
        const isDiag = dz > 5 && Math.abs(dx - (y - 26) * 0.42) <= 1.8;
        const isGear = dz > 9 && Math.hypot(dx + 6, y - 34) <= 2.4;
        const isPocket = dz > 9 && y >= 10 && y <= 18 && Math.abs(dx - 6) <= 3.5;
        g.set(x, y, z, isGear ? cBrass(x, y, z) : (isDiag || isPocket || y <= 7 ? cHide(x, y, z) : cCanvas(x, y, z)), isGear ? 2 : isDiag ? 3 : 1);
      }
    }
  }
  for (const s of [-1, 1]) {
    for (let k = 0; k <= 12; k += 1) {
      const sx = cx + s * (14.6 + k * 0.9);
      const sy = 39 - k * 0.95;
      const r = k >= 10 ? 5.8 : 5.2;
      for (let dy = -6; dy <= 6; dy += 1) {
        for (let dz = -6; dz <= 6; dz += 1) {
          const d = Math.hypot(dy, dz);
          if (d > r || d < r - 2.0) continue;
          g.set(Math.round(sx), Math.round(sy + dy), cz + dz, k >= 10 ? cHide(sx, sy + dy, cz + dz) : cCanvas(sx, sy + dy, cz + dz), k >= 10 ? 3 : 1);
        }
      }
    }
  }

  // Attached brass-framed cogwork field satchel on back (z=2..6, y=14..38)
  for (let y = 14; y <= 38; y += 1) {
    for (let x = 18; x <= 40; x += 1) {
      for (let z = 2; z <= 6; z += 1) {
        const isCog = z === 2 && Math.hypot(x - 29, y - 26) <= 5.5;
        g.set(x, y, z, isCog ? cBrass(x, y, z) : cHide(x, y, z), isCog ? 2 : 3);
      }
    }
  }
  const handle = buildCraftAssetHandle(CTT_ID, g, {
    lodLevel: lod, id: CTT_ID, entryId: CTT_ID, slot: 'upper_outfit', hostSlot: 'upper_outfit',
    mountSlots: ['outer_top'], layer: 2, shellOffsetMeters: GAP, clearanceM: GAP, optTier: 'G-OPT1',
    materialId: 'fabric', garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VS },
  });
  return { ...handle, grid: g, materialKeys: MATS, dyePalette: pal, garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VS }, meta: { ...ASSET_ENTRY, voxelSizeMeters: VS } };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
