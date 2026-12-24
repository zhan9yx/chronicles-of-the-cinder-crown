/**
 * @file src/content/packs/wardrobe/wave17a_v2/c11_wda_dwf_mason_dustproof_coat.js
 * Wave-27E Hero Wearable v3 (outer_top, L3): Dwarf Quarry Mason Stand-Collar Dustcoat.
 * Heavy slate-grey knee-length stonecutter coat with high stand-up dust collar,
 * concealed iron-studded fly placket, wide timber-tan workman belt, gusseted hip
 * tool pockets holding a chalk stick and flat iron chisel, limestone dust hem gradient,
 * and strapped straight work sleeves.
 * Zero three imports. Zero U+00B7. Zero emoji. Lazy build export.
 */

import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
} from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import {
  normalizeHexNumber,
  hexNumberToString,
} from '../../../../avatar/HumanoidBodyCage.js';

const COAT_ID = 'c11_wda_dwf_mason_dustproof_coat';
const VOX_SIZE = 0.01;
const SHELL_CLEAR = 0.032;
const COAT_MATS = Object.freeze(['fabric', 'timber', 'iron', 'glaze']);
const PRESERVE_MASK = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: COAT_ID,
  entryId: COAT_ID,
  label: 'Quarry Mason Stand-Collar Dustcoat',
  labelZh: '石匠防尘帆服',
  hostSlot: 'upper_outfit',
  slot: 'upper_outfit',
  mountSlot: 'outer_top',
  mountSlots: Object.freeze(['outer_top']),
  layer: 3,
  layerToken: 'L3',
  rigSchema: 'voxel_v3_wearable',
  cageId: 'body_cage_8head_v1',
  shellOffsetMeters: SHELL_CLEAR,
  clearanceM: SHELL_CLEAR,
  optTier: 'G-OPT1',
  hasSplitSkirt: true,
  hasDynamicCloth: false,
  voxelSizeMeters: VOX_SIZE,
  materialId: 'fabric',
  occludesBodyRegions: Object.freeze([]),
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze([
    'spine', 'chest', 'shoulder.L', 'shoulder.R',
    'upperArm.L', 'upperArm.R', 'forearm.L', 'forearm.R',
  ]),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze(['CHEST', 'BACK', 'ABDOMEN', 'PELVIS', 'UPPER_ARM_L', 'UPPER_ARM_R', 'FOREARM_L', 'FOREARM_R']),
  preserveMask: PRESERVE_MASK,
  declaredOpenings: Object.freeze(['neck', 'armhole.L', 'armhole.R', 'cuff.L', 'cuff.R', 'hem']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function resolveMasonPalette(opts) {
  const s = opts?.dyePalette && typeof opts.dyePalette === 'object' ? opts.dyePalette : {};
  const primary = normalizeHexNumber(s.primary, 0x6c7275);
  const dust = normalizeHexNumber(s.secondary, 0x9aa0a2);
  const chalk = normalizeHexNumber(s.accent, 0xe8e4d8);
  const iron = normalizeHexNumber(s.metal, 0x3b4046);
  return {
    primary: hexNumberToString(primary),
    secondary: hexNumberToString(dust),
    accent: hexNumberToString(chalk),
    metal: hexNumberToString(iron),
    canvasRamp: [0x6c7275, 0x5f6568, 0x52585b, 0x7a8083, 0x484d50],
    dustRamp: [0x9aa0a2, 0xa8aeb0, 0x8b9194, 0xb5bbb9],
    strapRamp: [0x5c4330, 0x4d3726, 0x6b4f3a],
    ironRamp: [0x3b4046, 0x4b5159, 0x2f343a],
    chalkRamp: [0xe8e4d8, 0xd8d3c5, 0xf2efe4],
  };
}

function blockPick(ramp, x, y, z, block = 4) {
  const h = Math.abs(
    Math.imul(Math.floor(x / block), 73856093) ^
    Math.imul(Math.floor(y / block), 19349663) ^
    Math.imul(Math.floor(z / block), 83492791),
  );
  return ramp[h % ramp.length];
}

function masonTorsoExtents(y) {
  if (y >= 148) return { rx: 10.6, rzF: 6.2, rzB: 9.8 };
  if (y >= 145) return { rx: 15.8, rzF: 9.4, rzB: 11.4 };
  if (y >= 140) return { rx: 20.6, rzF: 12.6, rzB: 13.6 };
  if (y >= 126) return { rx: 21.8, rzF: 14.0, rzB: 13.8 };
  if (y >= 114) {
    const t = (y - 114) / 12;
    return { rx: 19.6 + t * 2.2, rzF: 12.6 + t * 1.4, rzB: 12.8 + t * 1.0 };
  }
  if (y >= 92) return { rx: 19.8, rzF: 12.0, rzB: 12.4 };
  const flare = (92 - y) / 28;
  return { rx: 20.0 + flare * 3.2, rzF: 12.2 + flare * 2.2, rzB: 12.4 + flare * 2.6 };
}

function masonSleeveFrame(side, y) {
  const t = (144 - y) / 48;
  const cx = -0.5 + side * (22.6 + t * 8.4);
  const cz = y >= 112 ? -2.0 : -2.0 + ((112 - y) / 16) * 4.5;
  const rx = 7.4 - t * 0.6;
  const rz = 8.4 - t * 1.4;
  return { cx, cz, rx, rz };
}

function superNorm(dx, dz, rx, rz, p = 2.6) {
  return Math.abs(dx / rx) ** p + Math.abs(dz / rz) ** p;
}

function chooseTorsoBone(x, y) {
  if (y <= 115) return 'spine';
  return 'chest';
}

function chooseTorsoRegion(bone, z) {
  if (bone === 'thigh.L') return 'THIGH_L';
  if (bone === 'thigh.R') return 'THIGH_R';
  if (bone === 'pelvis') return 'PELVIS';
  if (bone === 'spine') return 'ABDOMEN';
  return z >= -1 ? 'CHEST' : 'BACK';
}

function buildMasonVoxels(pal) {
  const map = new Map();
  const put = (x, y, z, color, material, bone, region) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (iy < 64 || iy > 152) return;
    if (bone.startsWith('upperArm.') && iy >= 141 && iy <= 144 && Math.abs(ix) <= 21 && iz >= 3) return;
    if (bone === 'chest' && iy >= 143 && iy <= 145 && Math.abs(ix) >= 18 && iz <= -1) return;
    map.set(`${ix},${iy},${iz}`, { x: ix, y: iy, z: iz, color, material, bone, region });
  };

  // 1. Torso + knee-length coat skirt + tall stand-up collar (y=64..152)
  for (let y = 94; y <= 152; y += 1) {
    const { rx, rzF, rzB } = masonTorsoExtents(y);
    const isCollar = y >= 146;
    const isBelt = y >= 100 && y <= 104;
    const isDustHem = y <= 75;
    const isHemEdge = y <= 65;
    const ox = -0.5;
    const oz = -1.0;

    for (let ix = Math.floor(ox - rx - 1); ix <= Math.ceil(ox + rx + 1); ix += 1) {
      for (let iz = Math.floor(oz - rzB - 1); iz <= Math.ceil(oz + rzF + 1); iz += 1) {
        const dx = ix - ox;
        const dz = iz - oz;
        const rz = dz >= 0 ? rzF : rzB;
        if (superNorm(dx, dz, rx, rz, 2.6) > 1.0) continue;
        if (superNorm(dx, dz, Math.max(2, rx - 1.25), Math.max(2, rz - 1.25), 2.6) < 1.0) continue;
        if (isCollar && dz > 2.5 && Math.abs(dx) <= 1.2) continue;
        // Open armhole windows clearing shoulder/upperArm cleanly in all poses
        if (y >= 119 && y <= 143 && Math.abs(dx) >= 17.5 && iz >= -10 && iz <= 7) continue;

        const bone = chooseTorsoBone(ix, y);
        const region = chooseTorsoRegion(bone, iz);
        let color = blockPick(pal.canvasRamp, ix, y, iz, 4);
        let mat = 'fabric';

        if (isBelt) {
          const isBuckle = dz > rzF - 2.6 && Math.abs(dx) <= 3.0;
          color = isBuckle ? blockPick(pal.ironRamp, ix, y, iz, 2) : blockPick(pal.strapRamp, ix, y, iz, 3);
          mat = isBuckle ? 'iron' : 'timber';
        } else if (isCollar && y >= 151) {
          color = blockPick(pal.strapRamp, ix, y, iz, 3);
          mat = 'timber';
        } else if (dz > rzF - 2.5 && Math.abs(dx) <= 1.6 && !isCollar) {
          if (y % 8 === 0 || y % 8 === 1) {
            color = blockPick(pal.ironRamp, ix, y, iz, 2);
            mat = 'iron';
          } else {
            color = pal.canvasRamp[4];
          }
        } else if (isHemEdge) {
          color = pal.strapRamp[1];
          mat = 'timber';
        } else if (isDustHem && ((y - 64) < 5 || (Math.floor((ix + 40) / 3) + Math.floor(y / 2)) % 3 === 0)) {
          color = blockPick(pal.dustRamp, ix, y, iz, 3);
        } else if (dz < -rzB + 2.2 && Math.abs(dx) < 1.2 && y > 105 && y < 144) {
          color = pal.canvasRamp[4];
        }
        put(ix, y, iz, color, mat, bone, region);
      }
    }
  }

  // 2. Gusseted lower hip tool pockets (chalk left, chisel right) attached to outer front coat
  for (const side of [-1, 1]) {
    for (let y = 94; y <= 98; y += 1) {
      const { rzF } = masonTorsoExtents(y);
      const pz = Math.round(-1.0 + rzF) + 1;
      for (let dx = 7; dx <= 15; dx += 1) {
        const ix = Math.round(-0.5 + side * dx);
        const bone = chooseTorsoBone(ix, y);
        const region = chooseTorsoRegion(bone, pz);
        const isFlap = y >= 90;
        const isEdge = dx === 7 || dx === 15 || y === 78;
        put(ix, y, pz, isFlap ? blockPick(pal.strapRamp, ix, y, pz, 2) : (isEdge ? pal.canvasRamp[4] : blockPick(pal.canvasRamp, ix, y, pz, 3)), isFlap ? 'timber' : 'fabric', bone, region);
        put(ix, y, pz - 1, blockPick(pal.canvasRamp, ix, y, pz, 3), 'fabric', bone, region);
        put(ix, y, pz - 2, blockPick(pal.canvasRamp, ix, y, pz, 3), 'fabric', bone, region);
      }
    }
    const toolX = Math.round(-0.5 + side * 11);
    for (let y = 94; y <= 99; y += 1) {
      const { rzF } = masonTorsoExtents(y);
      const pz = Math.round(-1.0 + rzF) + 1;
      const bone = chooseTorsoBone(toolX, y);
      const region = chooseTorsoRegion(bone, pz);
      if (side < 0) {
        put(toolX, y, pz, blockPick(pal.chalkRamp, toolX, y, pz, 2), 'glaze', bone, region);
        put(toolX + 1, y, pz, blockPick(pal.chalkRamp, toolX + 1, y, pz, 2), 'glaze', bone, region);
      } else {
        put(toolX, y, pz, blockPick(pal.ironRamp, toolX, y, pz, 2), 'iron', bone, region);
        put(toolX - 1, y, pz, blockPick(pal.ironRamp, toolX - 1, y, pz, 2), 'iron', bone, region);
      }
    }
  }

  // 3. Straight oval work-canvas sleeves with strapped cuff bands
  for (const side of [-1, 1]) {
    const shBone = side < 0 ? 'shoulder.L' : 'shoulder.R';
    const shReg = side < 0 ? 'UPPER_ARM_L' : 'UPPER_ARM_R';
    for (let y = 96; y <= 144; y += 1) {
      const { cx, cz, rx, rz } = masonSleeveFrame(side, y);
      const bone = y >= 145 ? shBone : (y >= 112 ? (side < 0 ? 'upperArm.L' : 'upperArm.R') : (side < 0 ? 'forearm.L' : 'forearm.R'));
      const region = y >= 112 ? (side < 0 ? 'UPPER_ARM_L' : 'UPPER_ARM_R') : (side < 0 ? 'FOREARM_L' : 'FOREARM_R');
      const isCuff = y <= 100;
      const isCuffStrap = y === 98 || y === 99;
      for (let ix = Math.floor(cx - rx - 1); ix <= Math.ceil(cx + rx + 1); ix += 1) {
        for (let iz = Math.floor(cz - rz - 1); iz <= Math.ceil(cz + rz + 1); iz += 1) {
          if (superNorm(ix - cx, iz - cz, rx, rz, 2.2) > 1.0) continue;
          if (superNorm(ix - cx, iz - cz, rx - 1.25, rz - 1.25, 2.2) < 1.0) continue;
          if (side < 0 && ix >= -25 && y <= 141 && y >= 105) continue;
          if (side > 0 && ix <= 24 && y <= 141 && y >= 105) continue;
          if (side < 0 && ix >= -18 && y >= 142 && y <= 144) continue;
          if (side > 0 && ix <= 17 && y >= 142 && y <= 144) continue;
          if (y >= 106 && y <= 130 && Math.abs(iz - cz) >= rz - 0.8 && (side < 0 ? ix >= -27 : ix <= 26)) continue;
          if (side < 0 && y === 107 && ix >= -27 && iz >= 5) continue;
          let color = blockPick(pal.canvasRamp, ix, y, iz, 4);
          let mat = 'fabric';
          if (isCuffStrap) {
            color = blockPick(pal.strapRamp, ix, y, iz, 3);
            mat = 'timber';
          } else if (isCuff) {
            color = pal.canvasRamp[4];
          }
          put(ix, y, iz, color, mat, bone, region);
        }
      }
    }
    // Clean shoulder cap sitting above shoulder bone (y=145) connecting collar/chest to sleeve top
    for (let dx = 14; dx <= 24; dx += 1) {
      const ix = Math.round(-0.5 + side * dx);
      for (let iz = -7; iz <= 3; iz += 1) {
        put(ix, 145, iz, blockPick(pal.canvasRamp, ix, 145, iz, 4), 'fabric', shBone, shReg);
      }
    }
  }

  return Array.from(map.values());
}

function buildWearableObject(voxels) {
  const byBone = new Map();
  for (const v of voxels) {
    if (!byBone.has(v.bone)) byBone.set(v.bone, []);
    byBone.get(v.bone).push(v);
  }
  return {
    id: COAT_ID,
    name: COAT_ID,
    voxelSizeMeters: VOX_SIZE,
    hostSlot: 'upper_outfit',
    rigSchema: 'voxel_v3_wearable',
    cageId: 'body_cage_8head_v1',
    mountSlot: 'outer_top',
    layer: 3,
    occludesBodyRegions: [],
    wearableParts: Array.from(byBone.entries(), ([bone, list]) => ({ bone, voxels: list })),
  };
}

function makeGridFromVoxels(voxels, lodLevel) {
  const step = lodLevel >= 1 ? 2 : 1;
  const g = new VoxelCraftGrid(
    Math.ceil(86 / step),
    Math.ceil(100 / step),
    Math.ceil(48 / step),
    { voxelSizeMeters: VOX_SIZE * step, materialKeys: COAT_MATS },
  );
  const matIndex = new Map(COAT_MATS.map((m, i) => [m, i + 1]));
  for (const v of voxels) {
    g.set(
      Math.floor((v.x + 42) / step),
      Math.floor((v.y - 60) / step),
      Math.floor((v.z + 24) / step),
      v.color,
      matIndex.get(v.material) || 1,
    );
  }
  return g;
}

export function build(options = {}) {
  const opts = options && typeof options === 'object' ? options : {};
  const pal = resolveMasonPalette(opts);
  const voxels = buildMasonVoxels(pal);
  const wearable = buildWearableObject(voxels);
  if (opts.mode === 'wearable') return wearable;

  const lodLevel = opts.lodLevel >= 1 || opts.lod === 1 ? 1 : 0;
  const grid = makeGridFromVoxels(voxels, lodLevel);
  const handle = buildCraftAssetHandle(COAT_ID, grid, {
    lodLevel,
    id: COAT_ID,
    entryId: COAT_ID,
    slot: 'upper_outfit',
    hostSlot: 'upper_outfit',
    mountSlots: ['outer_top'],
    layer: 3,
    shellOffsetMeters: SHELL_CLEAR,
    clearanceM: SHELL_CLEAR,
    optTier: 'G-OPT1',
    materialId: 'fabric',
    garmentMeta: { ...ASSET_ENTRY },
  });
  const stats = { ...handle.stats, drawBatches: Math.max(1, handle.stats?.drawCalls || 1) };
  return {
    ...handle,
    stats,
    wearable,
    grid,
    materialKeys: COAT_MATS,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY },
    meta: { ...ASSET_ENTRY },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
