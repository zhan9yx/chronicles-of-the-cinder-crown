/**
 * @file src/content/packs/wardrobe/wave11c_v2/c11_wda_elf_birchleaf_tunic.js
 * Wave-27E Hero Wearable v3 (outer_top, L2): Elf Birchleaf Ranger Tunic.
 * Slender hip-length forest-sage wool tunic with scalloped pointed leaf-tip hem,
 * V-neck cream-silk laced collar, woven waist cinch belt with brass leaf clasp,
 * subtle vertical vein embroidery, and short contoured bicep-length sleeves.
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

const TUNIC_NAME = 'c11_wda_elf_birchleaf_tunic';
const CELL_M = 0.01;
const AIR_GAP = 0.022;
const TUNIC_MATS = Object.freeze(['fabric', 'silk', 'brass']);
const SAFE_ZONES = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: TUNIC_NAME,
  entryId: TUNIC_NAME,
  label: 'Elf Birchleaf Tunic',
  labelZh: '精灵桦叶游侠短袍',
  hostSlot: 'upper_outfit',
  slot: 'upper_outfit',
  mountSlot: 'outer_top',
  mountSlots: Object.freeze(['outer_top']),
  layer: 2,
  layerToken: 'L2',
  rigSchema: 'voxel_v3_wearable',
  cageId: 'body_cage_8head_v1',
  shellOffsetMeters: AIR_GAP,
  clearanceM: AIR_GAP,
  optTier: 'G-OPT1',
  hasSplitSkirt: true,
  hasDynamicCloth: false,
  voxelSizeMeters: CELL_M,
  materialId: 'fabric',
  occludesBodyRegions: Object.freeze([]),
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['pelvis', 'spine', 'chest', 'shoulder.L', 'shoulder.R', 'upperArm.L', 'upperArm.R', 'thigh.L', 'thigh.R']),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze(['TORSO', 'BACK', 'PELVIS', 'UPPER_ARM_L', 'UPPER_ARM_R']),
  preserveMask: SAFE_ZONES,
  declaredOpenings: Object.freeze(['neck_window', 'sleeve.L', 'sleeve.R', 'waist_open']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function fetchElfBirchPalette(opts) {
  const d = opts?.dyePalette && typeof opts.dyePalette === 'object' ? opts.dyePalette : {};
  const sage = normalizeHexNumber(d.primary, 0x4b6e4d);
  const birch = normalizeHexNumber(d.secondary, 0xd8d1bc);
  const brass = normalizeHexNumber(d.accent, 0xc9a34c);
  return {
    primary: hexNumberToString(sage),
    secondary: hexNumberToString(birch),
    accent: hexNumberToString(brass),
    metal: hexNumberToString(brass),
    sageShades: [0x4b6e4d, 0x3f5e41, 0x59805b, 0x334d35, 0x658f67],
    birchSilk: [0xd8d1bc, 0xe5dfc9, 0xc4bda7, 0xcfc8b2],
    barkBelt: [0x5a422c, 0x4a3523, 0x6b4f36],
    leafBrass: [0xc9a34c, 0xdbb760, 0xa88638, 0xe8c874],
  };
}

function bandColor(arr, x, y, z) {
  const n = (Math.floor(x / 4) * 7 + Math.floor(y / 4) * 19 + Math.floor(z / 4) * 11) & 1023;
  return arr[Math.abs(n) % arr.length];
}

function superBox(dx, dz, rx, rz, p = 2.6) {
  return Math.abs(dx / rx) ** p + Math.abs(dz / rz) ** p;
}

function scallopedHemY(dx) {
  // Smooth continuous scalloped birchleaf hem (no isolated tip pixels)
  const wave = Math.abs(Math.sin(dx * 0.36));
  return 76 + Math.round(wave * 5);
}

function tunicExtents(y) {
  if (y >= 145) return { rx: 15.6, rzF: 9.2, rzB: 11.2 };
  if (y >= 140) return { rx: 20.6, rzF: 12.6, rzB: 13.6 };
  if (y >= 126) return { rx: 21.8, rzF: 14.0, rzB: 13.8 };
  if (y >= 114) {
    const f = (y - 114) / 12;
    return { rx: 19.6 + f * 2.2, rzF: 12.6 + f * 1.4, rzB: 12.8 + f * 1.0 };
  }
  if (y >= 92) return { rx: 19.8, rzF: 12.0, rzB: 12.4 };
  const f = (92 - y) / 16;
  return { rx: 20.0 + f * 2.6, rzF: 12.2 + f * 2.0, rzB: 12.4 + f * 2.0 };
}

function assignBone(x, y) {
  if (y <= 115) return 'spine';
  return 'chest';
}

function assignRegion(bone, z) {
  if (bone === 'spine') return 'ABDOMEN';
  return z >= -1 ? 'CHEST' : 'BACK';
}

function generateTunicVoxels(pal) {
  const out = new Map();
  const stamp = (x, y, z, color, material, bone, region) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    out.set(`${ix},${iy},${iz}`, { x: ix, y: iy, z: iz, color, material, bone, region });
  };

  for (let y = 76; y <= 146; y += 1) {
    const { rx, rzF, rzB } = tunicExtents(y);
    const isBelt = y >= 102 && y <= 105;
    const ox = -0.5;
    const oz = -1.0;

    for (let ix = Math.floor(ox - rx - 1); ix <= Math.ceil(ox + rx + 1); ix += 1) {
      for (let iz = Math.floor(oz - rzB - 1); iz <= Math.ceil(oz + rzF + 1); iz += 1) {
        const dx = ix - ox;
        const dz = iz - oz;
        const hemLimit = scallopedHemY(dx);
        if (y < hemLimit) continue;
        if (y <= 96 && iz > -3) continue;

        const rz = dz >= 0 ? rzF : rzB;
        if (superBox(dx, dz, rx, rz, 2.6) > 1.0) continue;
        if (superBox(dx, dz, Math.max(2, rx - 1.25), Math.max(2, rz - 1.25), 2.6) < 1.0) continue;

        if (y >= 135 && dz > 3.5 && Math.abs(dx) < (y - 134) * 0.42) continue;
        if (y >= 115 && y <= 144 && Math.abs(dx) >= 15.5 && iz >= -10 && iz <= 7) continue;

        const bone = assignBone(ix, y);
        const region = assignRegion(bone, iz);
        let color = bandColor(pal.sageShades, ix, y, iz);
        let mat = 'fabric';

        const isHemTrim = y <= hemLimit + 2;
        const isVEdge = y >= 134 && dz > 3.5 && Math.abs(Math.abs(dx) - (y - 134) * 0.42) <= 1.3;
        const isNeckRim = y >= 145;
        const isVeinEmbroider = dz > rzF - 2.6 && Math.abs(dx) <= 1.0 && y > 106 && y < 135;

        if (isBelt) {
          if (dz > rzF - 2.5 && Math.abs(dx) <= 2.5) {
            color = bandColor(pal.leafBrass, ix, y, iz);
            mat = 'brass';
          } else {
            color = bandColor(pal.barkBelt, ix, y, iz);
            mat = 'fabric';
          }
        } else if (isVEdge || isNeckRim || isHemTrim) {
          color = bandColor(pal.birchSilk, ix, y, iz);
          mat = 'silk';
        } else if (isVeinEmbroider) {
          color = y % 4 === 0 ? bandColor(pal.leafBrass, ix, y, iz) : bandColor(pal.birchSilk, ix, y, iz);
          mat = y % 4 === 0 ? 'brass' : 'silk';
        }
        stamp(ix, y, iz, color, mat, bone, region);
      }
    }
  }

  // Short contoured bicep-length oval sleeves (ending cleanly at y=121)
  for (const side of [-1, 1]) {
    const sLabel = side < 0 ? 'L' : 'R';
    const armBone = side < 0 ? 'upperArm.L' : 'upperArm.R';
    const region = side < 0 ? 'UPPER_ARM_L' : 'UPPER_ARM_R';
    for (let y = 121; y <= 140; y += 1) {
      const f = (140 - y) / 19;
      const sx = -0.5 + side * (24.0 + f * 2.8);
      const sz = -2.0;
      const rx = 7.4 - f * 0.3;
      const rz = 8.4 - f * 0.8;
      const isCuff = y <= 123;
      for (let ix = Math.floor(sx - rx - 1); ix <= Math.ceil(sx + rx + 1); ix += 1) {
        for (let iz = Math.floor(sz - rz - 1); iz <= Math.ceil(sz + rz + 1); iz += 1) {
          if (superBox(ix - sx, iz - sz, rx, rz, 2.2) > 1.0) continue;
          if (superBox(ix - sx, iz - sz, rx - 1.25, rz - 1.25, 2.2) < 1.0) continue;
          if (side < 0 && ix >= -24) continue;
          if (side > 0 && ix <= 23) continue;
          stamp(
            ix, y, iz,
            isCuff ? bandColor(pal.birchSilk, ix, y, iz) : bandColor(pal.sageShades, ix, y, iz),
            isCuff ? 'silk' : 'fabric',
            armBone,
            region,
          );
        }
      }
    }
    // Fitted birch-silk forearm cuffs (y=96..109)
    for (let y = 96; y <= 109; y += 1) {
      const f = (109 - y) / 13;
      const fx = side < 0 ? (-27.8 - f * 1.4) : (26.8 + f * 1.4);
      const fz = -0.2 + f * 2.0;
      const rx = 6.4;
      const rz = 7.4;
      for (let dx = -8; dx <= 8; dx += 1) {
        for (let dz = -9; dz <= 9; dz += 1) {
          const o = (dx / rx) ** 2 + (dz / rz) ** 2;
          const i = (dx / (rx - 1.3)) ** 2 + (dz / (rz - 1.3)) ** 2;
          if (o > 1.0 || i < 1.0) continue;
          const px = Math.round(fx + dx);
          const pz = Math.round(fz + dz);
          const trim = y <= 98 || y >= 108;
          stamp(
            px, y, pz,
            trim ? bandColor(pal.birchSilk, px, y, pz) : bandColor(pal.sageShades, px, y, pz),
            trim ? 'silk' : 'fabric',
            `forearm.${sLabel}`,
            `FOREARM_${sLabel}`,
          );
        }
      }
    }
  }

  return Array.from(out.values());
}

function toWearableSchema(voxels) {
  const partsMap = new Map();
  for (const v of voxels) {
    if (!partsMap.has(v.bone)) partsMap.set(v.bone, []);
    partsMap.get(v.bone).push(v);
  }
  return {
    id: TUNIC_NAME,
    name: TUNIC_NAME,
    voxelSizeMeters: CELL_M,
    hostSlot: 'upper_outfit',
    rigSchema: 'voxel_v3_wearable',
    cageId: 'body_cage_8head_v1',
    mountSlot: 'outer_top',
    layer: 2,
    occludesBodyRegions: [],
    wearableParts: Array.from(partsMap.entries()).map(([bone, voxelsList]) => ({ bone, voxels: voxelsList })),
  };
}

function buildCraftGrid(voxels, lodLevel) {
  const scale = lodLevel >= 1 ? 2 : 1;
  const grid = new VoxelCraftGrid(
    Math.ceil(74 / scale),
    Math.ceil(80 / scale),
    Math.ceil(42 / scale),
    { voxelSizeMeters: CELL_M * scale, materialKeys: TUNIC_MATS },
  );
  const idx = { fabric: 1, silk: 2, brass: 3 };
  for (const v of voxels) {
    grid.set(
      Math.floor((v.x + 36) / scale),
      Math.floor((v.y - 72) / scale),
      Math.floor((v.z + 21) / scale),
      v.color,
      idx[v.material] || 1,
    );
  }
  return grid;
}

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const pal = fetchElfBirchPalette(o);
  const voxels = generateTunicVoxels(pal);
  const wearable = toWearableSchema(voxels);
  if (o.mode === 'wearable') return wearable;

  const lodLevel = o.lodLevel >= 1 || o.lod === 1 ? 1 : 0;
  const grid = buildCraftGrid(voxels, lodLevel);
  const handle = buildCraftAssetHandle(TUNIC_NAME, grid, {
    lodLevel,
    id: TUNIC_NAME,
    entryId: TUNIC_NAME,
    slot: 'upper_outfit',
    hostSlot: 'upper_outfit',
    mountSlots: ['outer_top'],
    layer: 2,
    shellOffsetMeters: AIR_GAP,
    clearanceM: AIR_GAP,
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
    materialKeys: TUNIC_MATS,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY },
    meta: { ...ASSET_ENTRY },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
