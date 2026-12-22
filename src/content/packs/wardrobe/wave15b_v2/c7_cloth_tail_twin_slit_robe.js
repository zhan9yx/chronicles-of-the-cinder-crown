/**
 * @file src/content/packs/wardrobe/wave15b_v2/c7_cloth_tail_twin_slit_robe.js
 * Wave-15B V2 Handcrafted Lower Split Skirt (G-OPT12, L2): Twin-Slit Robe Skirt.
 * Indigo-slate ceremonial lower robe with deep symmetrical lateral riding slits (>=55% height) and silver brocade border.
 */

import { VoxelCraftGrid, buildCraftAssetHandle, makeScaledPaint } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, scaleLinearHex, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const ROBE_ID = 'c7_cloth_tail_twin_slit_robe';
const CELL = 0.01;
const CLR = 0.022;
const MAT_KEYS = Object.freeze(['silk', 'fabric', 'forged_metal', 'leather']);
const SAFE = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 2,
  id: ROBE_ID,
  entryId: ROBE_ID,
  label: 'Twin-Slit Ceremonial Robe Skirt',
  labelZh: '双开衩仪典长袍裙',
  hostSlot: 'lower_outfit',
  slot: 'lower_outfit',
  mountSlots: Object.freeze(['outer_bottom']),
  layer: 2,
  layerToken: 'L2',
  shellOffsetMeters: CLR,
  clearanceM: CLR,
  optTier: 'G-OPT12',
  hasSplitSkirt: true,
  hasDynamicCloth: false,
  voxelSizeMeters: CELL,
  materialId: 'silk',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['pelvis', 'skirt_F', 'skirt_B']),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze(['PELVIS', 'THIGH_L', 'THIGH_R', 'SHIN_L', 'SHIN_R']),
  preserveMask: SAFE,
  declaredOpenings: Object.freeze(['waist', 'hem', 'slit.L', 'slit.R']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal', 'leather']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/wardrobe/route_c_soft_cloth_parts/mastercraftPart1.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const lod = o.lod === 1 ? 1 : 0;
  const dp = o?.dyePalette && typeof o.dyePalette === 'object' ? o.dyePalette : {};
  const indigo = normalizeHexNumber(dp.primary, 0x2d3f66);
  const frost = normalizeHexNumber(dp.secondary, 0xc5cedb);
  const slate = normalizeHexNumber(dp.accent, 0x4b6491);
  const sash = normalizeHexNumber(dp.leather, 0x262f42);

  const pal = {
    primary: hexNumberToString(indigo),
    secondary: hexNumberToString(frost),
    accent: hexNumberToString(slate),
    metal: hexNumberToString(frost),
    leather: hexNumberToString(sash),
  };

  // Pelvis at 1.14: rx=0.1782m, rz=0.1339m -> grid 54x72x44 gives generous clearance
  const g = new VoxelCraftGrid(54, 72, 44, { voxelSizeMeters: CELL, materialKeys: MAT_KEYS });
  const cIndigo = makeScaledPaint('silk', indigo, CELL, { blendBase: 0.44 });
  const cDeep = makeScaledPaint('silk', scaleLinearHex(indigo, 0.65), CELL, { blendBase: 0.46 });
  const cSlate = makeScaledPaint('silk', slate, CELL, { blendBase: 0.4 });
  const cSilver = makeScaledPaint('metal', frost, CELL, { blendBase: 0.24 });
  const cSash = makeScaledPaint('timber', sash, CELL, { blendBase: 0.42 });

  const cx = 27;
  const cz = 22;

  for (let y = 4; y <= 67; y += 1) {
    const t = (67 - y) / 63;
    const isWaist = y >= 60;
    const rx = 18.8 + Math.pow(t, 1.25) * 4.8;
    const rz = 14.5 + Math.pow(t, 1.25) * 4.4;
    const wall = isWaist ? 2.6 : 2.3;

    for (let z = 2; z <= 41; z += 1) {
      for (let x = 2; x <= 51; x += 1) {
        const dx = x - cx;
        const dz = z - cz;
        const out = (dx / rx) ** 2 + (dz / rz) ** 2;
        const inn = (dx / (rx - wall)) ** 2 + (dz / (rz - wall)) ** 2;
        if (out > 1.0 || inn < 1.0) continue;

        // Open lateral riding slits spanning y=4..45 (67% of robe height, well above 35% gate)
        const slitHalfZ = 4.2 + t * 2.2;
        if (y <= 45 && Math.abs(dz) <= slitHalfZ) continue;

        // Stepped scalloped front hem slightly higher than back hem
        if (dz > 0 && y < 7 && Math.abs(dx) > 10) continue;

        if (isWaist) {
          const isClasp = dz > 8 && Math.abs(dx) <= 2.5 && y >= 62 && y <= 65;
          const isTrim = y === 60 || y === 67;
          g.set(x, y, z, isClasp || isTrim ? cSilver(x, y, z) : cSash(x, y, z), isClasp || isTrim ? 3 : 4);
          continue;
        }

        const nearSlitEdge = y <= 46 && Math.abs(dz) <= slitHalfZ + 1.5;
        const isHemBorder = y <= 9 && (y === 4 || y === 5 || ((x + y) % 4 === 0));
        const isCenterStripe = Math.abs(dx) <= 2.5 && dz > 6;

        if (nearSlitEdge || isHemBorder) {
          g.set(x, y, z, cSilver(x, y, z), 3);
        } else if (isCenterStripe) {
          g.set(x, y, z, cSlate(x, y, z), 1);
        } else {
          g.set(x, y, z, dz < 0 ? cDeep(x, y, z) : cIndigo(x, y, z), 2);
        }
      }
    }
  }

  const handle = buildCraftAssetHandle(ROBE_ID, g, {
    lodLevel: lod,
    id: ROBE_ID,
    entryId: ROBE_ID,
    slot: 'lower_outfit',
    hostSlot: 'lower_outfit',
    mountSlots: ['outer_bottom'],
    layer: 2,
    shellOffsetMeters: CLR,
    clearanceM: CLR,
    optTier: 'G-OPT12',
    hasSplitSkirt: true,
    materialId: 'silk',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: CELL },
  });

  return {
    ...handle,
    grid: g,
    clothParts: ASSET_ENTRY.clothParts,
    materialKeys: MAT_KEYS,
    dyePalette: pal,
    boneParts: ['pelvis', 'skirt_F', 'skirt_B'],
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: CELL },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: CELL },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
