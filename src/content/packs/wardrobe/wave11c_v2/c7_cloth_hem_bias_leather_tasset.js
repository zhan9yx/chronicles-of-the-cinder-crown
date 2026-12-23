/**
 * @file src/content/packs/wardrobe/wave11c_v2/c7_cloth_hem_bias_leather_tasset.js
 * Wave-27B Hero Wearable v3 (lower_outfit / outer_bottom, L3): Bias-Cut Leather Tasset.
 * Asymmetric duelist buckled hip tassets with diagonal bias hem and open lateral stride slits.
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, hexNumberToString, scaleLinearHex } from '../../../../avatar/HumanoidBodyCage.js';

const BLT_ID = 'c7_cloth_hem_bias_leather_tasset';
const CELL = 0.01;
const BLT_MATS = Object.freeze(['fabric', 'brass', 'iron']);
const KEEP_REG = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: BLT_ID,
  entryId: BLT_ID,
  label: 'Bias-Cut Leather Tasset',
  labelZh: '斜裁铆扣皮质裙甲',
  hostSlot: 'lower_outfit',
  slot: 'lower_outfit',
  mountSlot: 'outer_bottom',
  mountSlots: Object.freeze(['outer_bottom']),
  layer: 3,
  layerToken: 'L3',
  rigSchema: 'voxel_v3_wearable',
  cageId: 'body_cage_8head_v1',
  shellOffsetMeters: 0.036,
  clearanceM: 0.036,
  optTier: 'G-OPT12',
  hasSplitSkirt: true,
  hasDynamicCloth: false,
  voxelSizeMeters: CELL,
  materialId: 'fabric',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['pelvis', 'thigh.L', 'thigh.R']),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze(['PELVIS', 'THIGH_L', 'THIGH_R']),
  preserveMask: KEEP_REG,
  declaredOpenings: Object.freeze(['waist_open', 'hem_open', 'side_slit_L', 'side_slit_R']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal']),
  expectedConnectedComponents: 1,
  sourceRefPath: 'src/content/packs/wardrobe/route_c_soft_cloth_parts/mastercraftPart1.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function makeDuelistPalette(options) {
  const dp = options?.dyePalette && typeof options.dyePalette === 'object' ? options.dyePalette : {};
  const saddle = normalizeHexNumber(dp.primary, 0x5c3c27);
  const espresso = normalizeHexNumber(dp.secondary, 0x2f2018);
  const brass = normalizeHexNumber(dp.accent, 0xca9d44);
  const iron = normalizeHexNumber(dp.metal, 0x6c757e);
  return {
    dyePalette: {
      primary: hexNumberToString(saddle),
      secondary: hexNumberToString(espresso),
      accent: hexNumberToString(brass),
      metal: hexNumberToString(iron),
    },
    tones: {
      hide: [scaleLinearHex(saddle, 0.74), saddle, scaleLinearHex(saddle, 1.22), scaleLinearHex(saddle, 1.42)],
      strap: [scaleLinearHex(espresso, 0.8), espresso, scaleLinearHex(espresso, 1.32)],
      brass: [scaleLinearHex(brass, 0.78), brass, scaleLinearHex(brass, 1.18)],
      iron: [scaleLinearHex(iron, 0.8), iron, scaleLinearHex(iron, 1.22)],
    },
  };
}

function blockTone(paletteList, x, y, z) {
  const idx = ((x >> 2) * 5 + (y >> 1) * 11 + (z >> 2) * 3) & 0x7fffffff;
  return paletteList[idx % paletteList.length];
}

function carveTassetVoxels(tones) {
  const store = new Map();
  const add = (x, y, z, color, material, bone, region) => {
    const k = `${x},${y},${z}`;
    store.set(k, { x, y, z, color, material, bone, region });
  };

  // Wide riveted duelist waist belt (pelvis: y=89..98)
  for (let y = 89; y <= 98; y++) {
    const upper = y >= 94;
    const swingFlare = y <= 90 ? 2.6 : 0;
    const rxIn = upper ? 19.6 : 20.0;
    const rzIn = (upper ? 12.2 : 12.6) + swingFlare;
    const wall = 2.3;
    for (let z = -18; z <= 18; z++) {
      for (let x = -24; x <= 23; x++) {
        const dx = x + 0.5;
        const dz = z + 1.0;
        if (Math.hypot(dx / rxIn, dz / rzIn) < 1.0) continue;
        if (Math.hypot(dx / (rxIn + wall), dz / (rzIn + wall)) > 1.0) continue;

        const isBuckle = y >= 91 && y <= 97 && dz > 11.0 && Math.abs(dx) <= 3.5;
        const isStud = y === 94 && Math.abs(Math.round(dx)) % 6 === 0;
        const isEdge = y === 98 || y === 89;
        let mat = 'fabric';
        let col = blockTone(upper ? tones.strap : tones.hide, x, y, z);
        if (isBuckle) {
          mat = 'brass';
          col = blockTone(tones.brass, x, y, z);
        } else if (isStud) {
          mat = 'iron';
          col = blockTone(tones.iron, x, y, z);
        } else if (isEdge && !upper) {
          mat = 'brass';
          col = blockTone(tones.brass, x, y, z);
        }
        add(x, y, z, col, mat, 'pelvis', 'PELVIS');
      }
    }
  }

  // Asymmetric bias-cut split tassets (thigh.L dips lower in a pointed sweep; thigh.R shorter & buckled)
  for (const side of [-1, 1]) {
    const isLeft = side < 0;
    const bone = isLeft ? 'thigh.L' : 'thigh.R';
    const region = isLeft ? 'THIGH_L' : 'THIGH_R';
    const minY = isLeft ? 56 : 64;

    for (let y = minY; y <= 88; y++) {
      const drop = (88 - y) / 32;
      const cx = isLeft ? (-9.2 - drop * 1.6) : (8.2 + drop * 1.6);
      const cz = -0.6;
      const rxIn = 9.4 + drop * 1.0;
      const rzIn = 10.6 + drop * 1.0;
      const wall = 2.0;

      for (let z = -15; z <= 15; z++) {
        for (let x = isLeft ? -25 : 0; x <= (isLeft ? -1 : 24); x++) {
          const dx = x - cx;
          const dz = z - cz;
          if (Math.hypot(dx / rxIn, dz / rzIn) < 1.0) continue;
          if (Math.hypot(dx / (rxIn + wall), dz / (rzIn + wall)) > 1.0) continue;

          // Keep sides cleanly split between L/R thighs below pelvis
          if (y < 88 && isLeft && x > -1) continue;
          if (y < 88 && !isLeft && x < 0) continue;
          if (y >= 85 && x >= -4 && x <= 3 && z >= -10 && z <= 8) continue;

          // Open medial slit for unrestricted stride
          const isInner = isLeft ? x > -3 : x < 2;
          if (isInner && y < 86) continue;

          // Diagonal bias hem cutout: sharper point on outer-front of left, angled cut on right
          const biasCut = isLeft
            ? (56 + Math.round(Math.max(0, 7 - dz) * 0.85) + (dx > 0 ? 4 : 0))
            : (64 + Math.round(Math.max(0, dz + 5) * 0.72) + (dx < 0 ? 3 : 0));
          if (y < biasCut) continue;

          // Lateral duelist slit
          if (y <= 78 && Math.abs(dz) <= 2.2 && Math.abs(dx) > 7.5) continue;

          const isHemStitch = y <= biasCut + 1;
          const isStrap = (isLeft ? (y >= 73 && y <= 75) : (y >= 77 && y <= 79));
          const isRivet = isStrap && (Math.abs(Math.round(dz)) % 4 === 0);

          let mat = 'fabric';
          let col = blockTone(tones.hide, x, y, z);
          if (isRivet) {
            mat = 'iron';
            col = blockTone(tones.iron, x, y, z);
          } else if (isHemStitch) {
            mat = 'brass';
            col = blockTone(tones.brass, x, y, z);
          } else if (isStrap) {
            col = blockTone(tones.strap, x, y, z);
          }
          add(x, y, z, col, mat, bone, region);
        }
      }
    }
  }

  return [...store.values()];
}

function toWearableSchema(voxels) {
  const byBone = new Map();
  for (const v of voxels) {
    if (!byBone.has(v.bone)) byBone.set(v.bone, []);
    byBone.get(v.bone).push(v);
  }
  return {
    id: BLT_ID,
    name: ASSET_ENTRY.label,
    voxelSizeMeters: CELL,
    hostSlot: 'lower_outfit',
    rigSchema: 'voxel_v3_wearable',
    cageId: 'body_cage_8head_v1',
    mountSlot: 'outer_bottom',
    layer: 3,
    occludesBodyRegions: [],
    wearableParts: ['pelvis', 'thigh.L', 'thigh.R']
      .filter((b) => byBone.has(b))
      .map((bone) => ({ bone, voxels: byBone.get(bone) })),
  };
}

function bakeCraftGrid(voxels, lodLevel) {
  let loX = Infinity, hiX = -Infinity, loY = Infinity, hiY = -Infinity, loZ = Infinity, hiZ = -Infinity;
  for (const v of voxels) {
    if (v.x < loX) loX = v.x;
    if (v.x > hiX) hiX = v.x;
    if (v.y < loY) loY = v.y;
    if (v.y > hiY) hiY = v.y;
    if (v.z < loZ) loZ = v.z;
    if (v.z > hiZ) hiZ = v.z;
  }
  const g = new VoxelCraftGrid(hiX - loX + 5, hiY - loY + 5, hiZ - loZ + 5, {
    voxelSizeMeters: CELL,
    materialKeys: BLT_MATS,
  });
  const mId = { fabric: 1, brass: 2, iron: 3 };
  for (const v of voxels) {
    if (lodLevel >= 1 && (v.y & 1)) continue;
    g.set(v.x - loX + 2, v.y - loY + 2, v.z - loZ + 2, v.color, mId[v.material] || 1);
  }
  return g;
}

export function build(options = {}) {
  const opts = options && typeof options === 'object' ? options : {};
  const { dyePalette, tones } = makeDuelistPalette(opts);
  const vox = carveTassetVoxels(tones);
  const wearable = toWearableSchema(vox);
  if (opts.mode === 'wearable') return wearable;

  const lodLevel = Number.isFinite(opts.lodLevel) ? opts.lodLevel : (opts.lod === 1 ? 1 : 0);
  const grid = bakeCraftGrid(vox, lodLevel);
  const handle = buildCraftAssetHandle(BLT_ID, grid, {
    lodLevel,
    id: BLT_ID,
    entryId: BLT_ID,
    slot: 'lower_outfit',
    hostSlot: 'lower_outfit',
    mountSlots: ['outer_bottom'],
    layer: 3,
    shellOffsetMeters: 0.036,
    clearanceM: 0.036,
    optTier: 'G-OPT12',
    hasSplitSkirt: true,
    materialId: 'fabric',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: CELL },
  });
  return {
    ...handle,
    wearable,
    grid,
    materialKeys: BLT_MATS,
    dyePalette,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: CELL },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: CELL },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
