/**
 * @file src/content/packs/wardrobe/wave11c_v2/c11_wdb_drow_cavern_split_skirt.js
 * Wave-11C V2 Handcrafted Lower Outfit Split Skirt (G-OPT12, L2): Drow Cavern Split Skirt.
 * Sleek obsidian-violet asymmetric cavern silk skirt with high side slits and silver web lacing.
 */

import { VoxelCraftGrid, buildCraftAssetHandle, makeScaledPaint } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const DCS_ID = 'c11_wdb_drow_cavern_split_skirt';
const STEP = 0.01;
const GAP = 0.022;
const MATS = Object.freeze(['silk', 'forged_metal']);
const KEEP = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 2,
  id: DCS_ID,
  entryId: DCS_ID,
  label: 'Drow Cavern Split Skirt',
  labelZh: '卓尔幽窟高开衩丝裙',
  hostSlot: 'lower_outfit',
  slot: 'lower_outfit',
  mountSlots: Object.freeze(['outer_bottom']),
  layer: 2,
  layerToken: 'L2',
  shellOffsetMeters: GAP,
  clearanceM: GAP,
  optTier: 'G-OPT12',
  hasSplitSkirt: true,
  hasDynamicCloth: false,
  voxelSizeMeters: STEP,
  materialId: 'silk',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['pelvis', 'skirt_F', 'skirt_B']),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze(['PELVIS', 'THIGH_L', 'THIGH_R']),
  preserveMask: KEEP,
  declaredOpenings: Object.freeze(['waist_open', 'hem_open', 'side_slit_L', 'side_slit_R']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal', 'leather']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/wardrobe/civilian_wardrobe_17race_b/mastercraftPart1.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const lod = o.lod === 1 ? 1 : 0;
  const s = o?.dyePalette && typeof o.dyePalette === 'object' ? o.dyePalette : {};
  const onyx = normalizeHexNumber(s.primary, 0x20182b);
  const plum = normalizeHexNumber(s.secondary, 0x4b2c63);
  const web = normalizeHexNumber(s.metal, 0xbec8d8);
  const pal = {
    primary: hexNumberToString(onyx),
    secondary: hexNumberToString(plum),
    accent: hexNumberToString(web),
    metal: hexNumberToString(web),
    leather: hexNumberToString(0x1f1926),
  };
  const g = new VoxelCraftGrid(48, 68, 42, { voxelSizeMeters: STEP, materialKeys: MATS });
  const cOnyx = makeScaledPaint('silk', onyx, STEP, { blendBase: 0.44 });
  const cPlum = makeScaledPaint('silk', plum, STEP, { blendBase: 0.36 });
  const cWeb = makeScaledPaint('metal', web, STEP, { blendBase: 0.22 });

  const mx = 24;
  const mz = 21;
  for (let y = 3; y <= 65; y += 1) {
    const f = (65 - y) / 62;
    const rx = 15.0 + Math.pow(f, 1.4) * 5.2;
    const rz = 12.6 + Math.pow(f, 1.4) * 4.6;
    for (let z = 2; z <= 40; z += 1) {
      for (let x = 2; x <= 46; x += 1) {
        const dx = x - mx;
        const dz = z - mz;
        if ((dx / rx) ** 2 + (dz / rz) ** 2 > 1.0) continue;
        if ((dx / (rx - 2.1)) ** 2 + (dz / (rz - 2.1)) ** 2 < 1.0) continue;
        // Tapered arched V-shaped side slits for a natural draped silk silhouette
        const slitTop = 44;
        const slitHalfZ = y <= slitTop ? 6.0 * Math.pow(Math.max(0, (slitTop - y) / (slitTop - 3)), 0.72) : 0;
        const inSlitSide = Math.abs(dx) > rx - 6.2;
        if (y <= slitTop && inSlitSide && Math.abs(dz) < slitHalfZ) continue;
        // Swallowtail asymmetric back hem
        if (dz > 5 && y < 10) continue;
        const isSlitTrim = y <= slitTop && inSlitSide && Math.abs(dz) >= slitHalfZ && Math.abs(dz) <= slitHalfZ + 1.3;
        const isWeb = (y >= 59 && y <= 62) || isSlitTrim;
        const col = isWeb ? cWeb(x, y, z) : (y % 11 < 3 ? cPlum(x, y, z) : cOnyx(x, y, z));
        g.set(x, y, z, col, isWeb ? 2 : 1);
      }
    }
  }

  const handle = buildCraftAssetHandle(DCS_ID, g, {
    lodLevel: lod,
    id: DCS_ID,
    entryId: DCS_ID,
    slot: 'lower_outfit',
    hostSlot: 'lower_outfit',
    mountSlots: ['outer_bottom'],
    layer: 2,
    shellOffsetMeters: GAP,
    clearanceM: GAP,
    optTier: 'G-OPT12',
    materialId: 'silk',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: STEP },
  });
  return { ...handle, grid: g, materialKeys: MATS, dyePalette: pal, boneParts: ['pelvis', 'skirt_F', 'skirt_B'], garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: STEP }, meta: { ...ASSET_ENTRY, voxelSizeMeters: STEP } };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
