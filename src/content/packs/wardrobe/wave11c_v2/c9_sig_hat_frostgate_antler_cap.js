/**
 * @file src/content/packs/wardrobe/wave11c_v2/c9_sig_hat_frostgate_antler_cap.js
 * Wave-11C V2 Handcrafted Headwear Hat (G-OPT1, L2): Frostgate Antler Cap.
 * Hollow fur-rimmed northern ranger cap crowned with symmetrical branching stag antlers.
 */

import { VoxelCraftGrid, buildCraftAssetHandle, makeScaledPaint } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const FAC_ID = 'c9_sig_hat_frostgate_antler_cap';
const VS = 0.01;
const GAP = 0.028;
const MATS = Object.freeze(['fur', 'leather', 'bone']);
const KEEP = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 2,
  id: FAC_ID,
  entryId: FAC_ID,
  label: 'Frostgate Antler Cap',
  labelZh: '霜关鹿角毛绒猎帽',
  hostSlot: 'headwear_hat',
  slot: 'headwear_hat',
  mountSlots: Object.freeze(['hat']),
  layer: 2,
  layerToken: 'L2',
  shellOffsetMeters: GAP,
  clearanceM: GAP,
  optTier: 'G-OPT1',
  hasSplitSkirt: false,
  hasDynamicCloth: false,
  voxelSizeMeters: VS,
  materialId: 'fur',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['head']),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze(['HAIR_TOP']),
  preserveMask: KEEP,
  declaredOpenings: Object.freeze(['head_cavity']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal', 'leather']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  hairCoexistence: 'hair.under_hat',
  sourceRefPath: 'src/content/packs/wardrobe/signature_relics_and_garments/mastercraftPart2.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function sculptAntlerBranches(g, cx, cz, cAntler) {
  for (const s of [-1, 1]) {
    for (let k = 0; k <= 14; k += 1) {
      const ax = Math.round(cx + s * (8 + k * 0.85));
      const ay = Math.round(12 + k * 0.9);
      if (ax >= 1 && ax < 45 && ay >= 1 && ay < 29) {
        g.set(ax, ay, cz, cAntler(ax, ay, cz), 3);
        g.set(ax, ay, cz - 1, cAntler(ax, ay, cz - 1), 3);
      }
      if (k === 5 || k === 10) {
        for (let t = 1; t <= 4; t += 1) {
          const ty = ay + t;
          if (ty < 29) g.set(ax, ty, cz, cAntler(ax, ty, cz), 3);
        }
      }
    }
  }
}

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const lod = o.lod === 1 ? 1 : 0;
  const s = o?.dyePalette && typeof o.dyePalette === 'object' ? o.dyePalette : {};
  const leather = normalizeHexNumber(s.primary, 0x4b382a);
  const fur = normalizeHexNumber(s.secondary, 0xd4ccbe);
  const antler = normalizeHexNumber(s.accent, 0xc9b99b);
  const pal = {
    primary: hexNumberToString(leather),
    secondary: hexNumberToString(fur),
    accent: hexNumberToString(antler),
    metal: hexNumberToString(0x8c7b59),
    leather: hexNumberToString(leather),
  };
  const g = new VoxelCraftGrid(46, 30, 32, { voxelSizeMeters: VS, materialKeys: MATS });
  const cLeather = makeScaledPaint('timber', leather, VS, { blendBase: 0.44 });
  const cFur = makeScaledPaint('fur', fur, VS, { blendBase: 0.34 });
  const cAntler = makeScaledPaint('glaze', antler, VS, { blendBase: 0.30 });
  const cx = 23;
  const cz = 16;

  for (let y = 3; y <= 14; y += 1) {
    const isRim = y <= 6;
    const f = Math.max(0, (y - 6) / 8);
    const r = isRim ? 13.0 : 11.4 - f * 3.0;
    for (let x = 8; x <= 38; x += 1) {
      for (let z = 3; z <= 29; z += 1) {
        const d = Math.hypot(x - cx, z - cz);
        if (d > r || (y < 12 && d < r - 2.3)) continue;
        g.set(x, y, z, isRim ? cFur(x, y, z) : cLeather(x, y, z), isRim ? 1 : 2);
      }
    }
  }
  sculptAntlerBranches(g, cx, cz, cAntler);

  const handle = buildCraftAssetHandle(FAC_ID, g, {
    lodLevel: lod, id: FAC_ID, entryId: FAC_ID, slot: 'headwear_hat', hostSlot: 'headwear_hat',
    mountSlots: ['hat'], layer: 2, shellOffsetMeters: GAP, clearanceM: GAP, optTier: 'G-OPT1',
    materialId: 'fur', hairCoexistence: 'hair.under_hat', garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VS },
  });
  return { ...handle, grid: g, materialKeys: MATS, dyePalette: pal, hairCoexistence: 'hair.under_hat', garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VS }, meta: { ...ASSET_ENTRY, voxelSizeMeters: VS } };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
