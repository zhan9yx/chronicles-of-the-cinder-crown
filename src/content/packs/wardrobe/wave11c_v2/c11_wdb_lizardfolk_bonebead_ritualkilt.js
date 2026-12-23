/**
 * @file src/content/packs/wardrobe/wave11c_v2/c11_wdb_lizardfolk_bonebead_ritualkilt.js
 * Wave-11C V2 Handcrafted Lower Outfit Split Kilt (G-OPT12, L2): Lizardfolk Bonebead Ritual Kilt.
 * Woven swamp-marsh reed wrap kilt hung with carved bone bead fringe and tall hip side slits.
 */

import { VoxelCraftGrid, buildCraftAssetHandle, makeScaledPaint } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const LBK_ID = 'c11_wdb_lizardfolk_bonebead_ritualkilt';
const VS = 0.01;
const CLR = 0.022;
const MATS = Object.freeze(['fabric', 'bone', 'leather']);
const MASK = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 2,
  id: LBK_ID,
  entryId: LBK_ID,
  label: 'Lizardfolk Bonebead Ritual Kilt',
  labelZh: '蜥蜴人骨珠祭礼战裙',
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
  voxelSizeMeters: VS,
  materialId: 'fabric',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['pelvis', 'skirt_F', 'skirt_B']),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze(['PELVIS', 'THIGH_L', 'THIGH_R']),
  preserveMask: MASK,
  declaredOpenings: Object.freeze(['waist_open', 'hem_open', 'side_slit_L', 'side_slit_R']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal', 'leather']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/wardrobe/civilian_wardrobe_17race_b/mastercraftPart2.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function sculptBeadFringe(grid, cx, cz, cBone, cCord) {
  // Primary perimeter bone-bead tassels around front & back hems (skip side slits)
  for (let ang = 0; ang < 36; ang += 2) {
    const rad = (ang / 36) * Math.PI * 2;
    if (Math.abs(Math.cos(rad)) > 0.76) continue;
    const isFront = Math.sin(rad) > 0.25;
    const len = (isFront ? 6 : 5) + ((ang * 3) % 4);
    const fx = Math.round(cx + Math.cos(rad) * 18.0);
    const fz = Math.round(cz + Math.sin(rad) * 16.0);
    for (let y = 10 - len; y <= 11; y += 1) {
      const isBead = y % 2 === 0;
      grid.set(fx, y, fz, isBead ? cBone(fx, y, fz) : cCord(fx, y, fz), isBead ? 2 : 3);
    }
    // Secondary shorter bone drop beads layered across front flap
    if (isFront && ang % 4 === 0) {
      const lx = Math.round(cx + Math.cos(rad) * 19.0);
      const lz = Math.round(cz + Math.sin(rad) * 17.0);
      for (let y = 10; y <= 13; y += 1) {
        const isBead = y === 10 || y === 12;
        grid.set(lx, y, lz, isBead ? cBone(lx, y, lz) : cCord(lx, y, lz), isBead ? 2 : 3);
      }
    }
  }
}

export function build(options = {}) {
  const opt = options && typeof options === 'object' ? options : {};
  const lod = opt.lod === 1 ? 1 : 0;
  const dp = opt?.dyePalette && typeof opt.dyePalette === 'object' ? opt.dyePalette : {};
  const reed = normalizeHexNumber(dp.primary, 0x5c6e46);
  const bone = normalizeHexNumber(dp.secondary, 0xe0d6be);
  const cord = normalizeHexNumber(dp.leather, 0x4b3827);
  const pal = {
    primary: hexNumberToString(reed),
    secondary: hexNumberToString(bone),
    accent: hexNumberToString(bone),
    metal: hexNumberToString(0x8a7d65),
    leather: hexNumberToString(cord),
  };
  const grid = new VoxelCraftGrid(48, 44, 42, { voxelSizeMeters: VS, materialKeys: MATS });
  const pReed = makeScaledPaint('silk', reed, VS, { blendBase: 0.40 });
  const pBone = makeScaledPaint('glaze', bone, VS, { blendBase: 0.30 });
  const pCord = makeScaledPaint('timber', cord, VS, { blendBase: 0.44 });
  const cx = 24;
  const cz = 21;

  for (let y = 10; y <= 40; y += 1) {
    const drop = (40 - y) / 30;
    const rx = 16.2 + drop * 3.0;
    const rz = 14.4 + drop * 2.6;
    for (let x = 2; x <= 46; x += 1) {
      for (let z = 2; z <= 40; z += 1) {
        const dx = x - cx;
        const dz = z - cz;
        if ((dx / rx) ** 2 + (dz / rz) ** 2 > 1.0) continue;
        if ((dx / (rx - 2.3)) ** 2 + (dz / (rz - 2.3)) ** 2 < 1.0) continue;
        // Tapered/beveled arched hip side slits (replacing squared-off rectangular cutout)
        if (y <= 29 && Math.abs(dx) > rx - 6.0) {
          const t = Math.max(0, (y - 10) / 19);
          const slitHalfZ = 5.6 * (1 - t * t * 0.84);
          if (Math.abs(dz) < slitHalfZ) continue;
        }
        const isBelt = y >= 35;
        const isBead = (y === 36 || y === 12) && Math.abs(dx) % 4 === 0 && dz > 6;
        const isHemTrim = y === 10 || y === 11;
        grid.set(x, y, z, isBead ? pBone(x, y, z) : ((isBelt || isHemTrim) ? pCord(x, y, z) : pReed(x, y, z)), isBead ? 2 : (isBelt || isHemTrim) ? 3 : 1);
      }
    }
  }
  sculptBeadFringe(grid, cx, cz, pBone, pCord);

  const handle = buildCraftAssetHandle(LBK_ID, grid, {
    lodLevel: lod,
    id: LBK_ID,
    entryId: LBK_ID,
    slot: 'lower_outfit',
    hostSlot: 'lower_outfit',
    mountSlots: ['outer_bottom'],
    layer: 2,
    shellOffsetMeters: CLR,
    clearanceM: CLR,
    optTier: 'G-OPT12',
    materialId: 'fabric',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VS },
  });
  return { ...handle, grid, materialKeys: MATS, dyePalette: pal, boneParts: ['pelvis', 'skirt_F', 'skirt_B'], garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VS }, meta: { ...ASSET_ENTRY, voxelSizeMeters: VS } };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
