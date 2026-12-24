/**
 * @file src/content/packs/wardrobe/wave17a_v2/c11_wda_dwf_miner_buckle_jacket.js
 * Wave-27E Hero Wearable v3 (outer_top, L3): Dwarf Copper-Buckled Tunnel Miner Jacket.
 * Short rugged waist-length brown-canvas jacket with thick charcoal rock-guard shoulder
 * pads studded with iron rivets, three bold horizontal chest straps with oversized brass
 * buckles, a left-chest brass lantern hook ring, ribbed neck roll, and rolled-cuff sleeves.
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

const JACKET_SLUG = 'c11_wda_dwf_miner_buckle_jacket';
const SCALE_M = 0.01;
const OFFSET_M = 0.032;
const JACKET_MATERIALS = Object.freeze(['fabric', 'fur', 'brass', 'iron']);
const UNCOVERED_ZONES = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: JACKET_SLUG,
  entryId: JACKET_SLUG,
  label: 'Copper-Buckled Tunnel Miner Work Jacket',
  labelZh: '矿工铜扣肩衣',
  hostSlot: 'upper_outfit',
  slot: 'upper_outfit',
  mountSlot: 'outer_top',
  mountSlots: Object.freeze(['outer_top']),
  layer: 3,
  layerToken: 'L3',
  rigSchema: 'voxel_v3_wearable',
  cageId: 'body_cage_8head_v1',
  shellOffsetMeters: OFFSET_M,
  clearanceM: OFFSET_M,
  optTier: 'G-OPT1',
  hasSplitSkirt: false,
  hasDynamicCloth: false,
  voxelSizeMeters: SCALE_M,
  materialId: 'fabric',
  occludesBodyRegions: Object.freeze([]),
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze([
    'spine', 'chest', 'shoulder.L', 'shoulder.R',
    'upperArm.L', 'upperArm.R', 'forearm.L', 'forearm.R',
  ]),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze(['CHEST', 'BACK', 'ABDOMEN', 'UPPER_ARM_L', 'UPPER_ARM_R', 'FOREARM_L', 'FOREARM_R']),
  preserveMask: UNCOVERED_ZONES,
  declaredOpenings: Object.freeze(['neck', 'armhole.L', 'armhole.R', 'cuff.L', 'cuff.R', 'hem']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function createMinerColors(cfg) {
  const src = cfg?.dyePalette && typeof cfg.dyePalette === 'object' ? cfg.dyePalette : {};
  const brown = normalizeHexNumber(src.primary, 0x634632);
  const charcoal = normalizeHexNumber(src.secondary, 0x3b3532);
  const brass = normalizeHexNumber(src.accent, 0xc89d3e);
  const iron = normalizeHexNumber(src.metal, 0x464b52);
  return {
    primary: hexNumberToString(brown),
    secondary: hexNumberToString(charcoal),
    accent: hexNumberToString(brass),
    metal: hexNumberToString(iron),
    canvas: [0x634632, 0x523928, 0x75543c, 0x442f20, 0x6b4c36],
    padFur: [0x3b3532, 0x2f2a27, 0x4a433f, 0x352f2c],
    strap: [0x3d281c, 0x4f3424, 0x2e1e14],
    brassTone: [0xc89d3e, 0xd8b254, 0xa67f2c, 0xe4c468],
    ironTone: [0x464b52, 0x353940, 0x5c626a],
  };
}

function tileShade(list, a, b, c) {
  const idx = Math.abs((Math.floor(a / 4) * 31 + Math.floor(b / 4) * 17 + Math.floor(c / 4) * 13) % list.length);
  return list[idx];
}

function jacketBoneAt(y) {
  if (y <= 115) return 'spine';
  return 'chest';
}

function jacketRegionAt(bone, z) {
  if (bone === 'spine') return 'ABDOMEN';
  return z >= -1 ? 'CHEST' : 'BACK';
}

function seMetric(x, z, rx, rz, exp) {
  return Math.abs(x / rx) ** exp + Math.abs(z / rz) ** exp;
}

function minerTorsoRad(y) {
  if (y >= 145) return { radX: 15.6, radF: 9.2, radB: 11.2 };
  if (y >= 140) return { radX: 20.6, radF: 12.6, radB: 13.6 };
  if (y >= 126) return { radX: 21.8, radF: 14.0, radB: 13.8 };
  if (y >= 114) {
    const f = (y - 114) / 12;
    return { radX: 19.6 + f * 2.2, radF: 12.6 + f * 1.4, radB: 12.8 + f * 1.0 };
  }
  return { radX: 19.8, radF: 12.0, radB: 12.4 };
}

function sculptMinerBody(store, colors) {
  const put = (x, y, z, color, material, bone, region) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (iy < 94) return;
    let outBone = bone === 'pelvis' ? 'spine' : bone;
    let outRegion = outBone === 'spine' && bone === 'pelvis' ? 'ABDOMEN' : region;
    if (outBone.startsWith('shoulder.') && Math.abs(ix) >= 24) {
      if (iy >= 145) return;
      const side = outBone.endsWith('.L') ? 'L' : 'R';
      outBone = 'upperArm.' + side;
      outRegion = 'UPPER_ARM_' + side;
    }
    if (outBone === 'chest' && iy <= 117 && Math.abs(ix) >= 18) return;
    store.set(`${ix},${iy},${iz}`, { x: ix, y: iy, z: iz, color, material, bone: outBone, region: outRegion });
  };

  for (let y = 89; y <= 146; y += 1) {
    const { radX, radF, radB } = minerTorsoRad(y);
    const isStrapRow = y === 106 || y === 107 || y === 108 || y === 118 || y === 119 || y === 120 || y === 130 || y === 131 || y === 132;
    const isHemTrim = y <= 91;
    const isCollarRoll = y >= 145;
    const cx = -0.5;
    const cz = -1.0;

    for (let ix = Math.floor(cx - radX - 1); ix <= Math.ceil(cx + radX + 1); ix += 1) {
      for (let iz = Math.floor(cz - radB - 1); iz <= Math.ceil(cz + radF + 1); iz += 1) {
        const dx = ix - cx;
        const dz = iz - cz;
        const rz = dz >= 0 ? radF : radB;
        if (seMetric(dx, dz, radX, rz, 2.6) > 1.0) continue;
        if (seMetric(dx, dz, Math.max(2, radX - 1.25), Math.max(2, rz - 1.25), 2.6) < 1.0) continue;
        if (isCollarRoll && dz > 2.2 && Math.abs(dx) < 2.2) continue;
        if (y >= 116 && y <= 144 && Math.abs(dx) >= 16.5 && iz >= -11 && iz <= 8) continue;

        const bone = jacketBoneAt(y);
        const region = jacketRegionAt(bone, iz);
        let col = tileShade(colors.canvas, ix, y, iz);
        let mat = 'fabric';

        if (isCollarRoll) {
          col = tileShade(colors.padFur, ix, y, iz);
          mat = 'fur';
        } else if (isHemTrim) {
          col = tileShade(colors.strap, ix, y, iz);
          mat = 'fabric';
        } else if (isStrapRow && dz > 4.2 && Math.abs(dx) <= 13.5) {
          if (Math.abs(dx) <= 2.6) {
            col = tileShade(colors.brassTone, ix, y, iz);
            mat = 'brass';
          } else {
            col = tileShade(colors.strap, ix, y, iz);
            mat = 'fabric';
          }
        } else if (dz > radF - 2.5 && Math.abs(dx) <= 1.0 && !isStrapRow) {
          col = colors.canvas[3];
        } else if (y >= 134 && dz < -5.0 && (Math.floor((ix + 20) / 4) % 2 === 0)) {
          col = colors.canvas[1];
        }
        put(ix, y, iz, col, mat, bone, region);
      }
    }
  }

  // Thick rock-guard charcoal fur shoulder pads with iron rivets (cleanly above shoulder bone)
  for (const dir of [-1, 1]) {
    const bone = dir < 0 ? 'shoulder.L' : 'shoulder.R';
    const region = dir < 0 ? 'UPPER_ARM_L' : 'UPPER_ARM_R';
    for (let y = 145; y <= 149; y += 1) {
      for (let ox = 15; ox <= 26; ox += 1) {
        for (let oz = -8; oz <= 5; oz += 1) {
          const e = ((ox - 20.5) / 6.0) ** 2 + ((y - 146.5) / 3.0) ** 2 + ((oz + 1.5) / 6.8) ** 2;
          if (e > 1.0 || e < 0.42) continue;
          const ix = Math.round(-0.5 + dir * ox);
          const isRivet = y === 146 && (ox === 17 || ox === 23) && (oz === -5 || oz === 2);
          put(ix, y, oz, isRivet ? tileShade(colors.ironTone, ix, y, oz) : tileShade(colors.padFur, ix, y, oz), isRivet ? 'iron' : 'fur', bone, region);
        }
      }
    }
  }

  // Brass lantern hook ring mounted on left chest
  const hookX = -8;
  const hookY = 126;
  const hookZ = 14;
  for (let a = 0; a < 12; a += 1) {
    const th = (a / 12) * Math.PI * 2;
    put(hookX + Math.cos(th) * 2.1, hookY + Math.sin(th) * 2.1, hookZ, tileShade(colors.brassTone, hookX, hookY + a, hookZ), 'brass', 'chest', 'CHEST');
  }
  put(hookX, hookY + 2, hookZ - 1, colors.brassTone[2], 'brass', 'chest', 'CHEST');
}

function sculptMinerSleeves(store, colors) {
  const put = (x, y, z, color, material, bone, region) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    let outBone = bone;
    let outRegion = region;
    if (outBone.startsWith('shoulder.') && Math.abs(ix) >= 24) {
      if (iy >= 145) return;
      const side = outBone.endsWith('.L') ? 'L' : 'R';
      outBone = 'upperArm.' + side;
      outRegion = 'UPPER_ARM_' + side;
    }
    store.set(`${ix},${iy},${iz}`, { x: ix, y: iy, z: iz, color, material, bone: outBone, region: outRegion });
  };

  for (const dir of [-1, 1]) {
    const shBone = dir < 0 ? 'shoulder.L' : 'shoulder.R';
    for (let y = 98; y <= 144; y += 1) {
      const t = (144 - y) / 46;
      const sx = -0.5 + dir * (22.6 + t * 8.4);
      const sz = y >= 112 ? -2.0 : -2.0 + ((112 - y) / 14) * 4.2;
      const isRolledCuff = y <= 104;
      const rx = isRolledCuff ? 7.4 : 7.4 - t * 0.6;
      const rz = isRolledCuff ? 7.4 : 8.4 - t * 1.2;
      const bone = y >= 142 ? shBone : (y >= 112 ? (dir < 0 ? 'upperArm.L' : 'upperArm.R') : (dir < 0 ? 'forearm.L' : 'forearm.R'));
      const region = y >= 112 ? (dir < 0 ? 'UPPER_ARM_L' : 'UPPER_ARM_R') : (dir < 0 ? 'FOREARM_L' : 'FOREARM_R');

      for (let ix = Math.floor(sx - rx - 1); ix <= Math.ceil(sx + rx + 1); ix += 1) {
        for (let iz = Math.floor(sz - rz - 1); iz <= Math.ceil(sz + rz + 1); iz += 1) {
          if (seMetric(ix - sx, iz - sz, rx, rz, 2.2) > 1.0) continue;
          if (seMetric(ix - sx, iz - sz, rx - 1.25, rz - 1.25, 2.2) < 1.0) continue;
          if (dir < 0 && ix >= -25 && y <= 141 && y >= 105) continue;
          if (dir > 0 && ix <= 24 && y <= 141 && y >= 105) continue;
          if (dir < 0 && ix >= -18 && y >= 142 && y <= 144) continue;
          if (dir > 0 && ix <= 17 && y >= 142 && y <= 144) continue;
          if (y >= 112 && y <= 130 && Math.abs(iz - sz) >= rz - 0.8 && (dir < 0 ? ix >= -26 : ix <= 25)) continue;
          put(ix, y, iz, isRolledCuff ? tileShade(colors.padFur, ix, y, iz) : tileShade(colors.canvas, ix, y, iz), isRolledCuff ? 'fur' : 'fabric', bone, region);
        }
      }
    }
    for (let dx = 14; dx <= 24; dx += 1) {
      const ix = Math.round(-0.5 + dir * dx);
      for (let iz = -7; iz <= 3; iz += 1) {
        put(ix, 145, iz, tileShade(colors.padFur, ix, 145, iz), 'fur', shBone, dir < 0 ? 'UPPER_ARM_L' : 'UPPER_ARM_R');
      }
    }
  }
}

function packWearable(voxels) {
  const buckets = new Map();
  for (const v of voxels) {
    let arr = buckets.get(v.bone);
    if (!arr) {
      arr = [];
      buckets.set(v.bone, arr);
    }
    arr.push(v);
  }
  return {
    id: JACKET_SLUG,
    name: JACKET_SLUG,
    voxelSizeMeters: SCALE_M,
    hostSlot: 'upper_outfit',
    rigSchema: 'voxel_v3_wearable',
    cageId: 'body_cage_8head_v1',
    mountSlot: 'outer_top',
    layer: 3,
    occludesBodyRegions: [],
    wearableParts: Array.from(buckets.entries(), ([bone, list]) => ({ bone, voxels: list })),
  };
}

function rasterizeGrid(voxels, lodLevel) {
  const div = lodLevel >= 1 ? 2 : 1;
  const vg = new VoxelCraftGrid(
    Math.ceil(86 / div),
    Math.ceil(72 / div),
    Math.ceil(46 / div),
    { voxelSizeMeters: SCALE_M * div, materialKeys: JACKET_MATERIALS },
  );
  const lookup = { fabric: 1, fur: 2, brass: 3, iron: 4 };
  for (const v of voxels) {
    vg.set(
      Math.floor((v.x + 42) / div),
      Math.floor((v.y - 84) / div),
      Math.floor((v.z + 23) / div),
      v.color,
      lookup[v.material] || 1,
    );
  }
  return vg;
}

export function build(options = {}) {
  const cfg = options && typeof options === 'object' ? options : {};
  const colors = createMinerColors(cfg);
  const store = new Map();
  sculptMinerBody(store, colors);
  sculptMinerSleeves(store, colors);
  const voxels = Array.from(store.values());
  const wearable = packWearable(voxels);
  if (cfg.mode === 'wearable') return wearable;

  const lodLevel = cfg.lodLevel >= 1 || cfg.lod === 1 ? 1 : 0;
  const grid = rasterizeGrid(voxels, lodLevel);
  const handle = buildCraftAssetHandle(JACKET_SLUG, grid, {
    lodLevel,
    id: JACKET_SLUG,
    entryId: JACKET_SLUG,
    slot: 'upper_outfit',
    hostSlot: 'upper_outfit',
    mountSlots: ['outer_top'],
    layer: 3,
    shellOffsetMeters: OFFSET_M,
    clearanceM: OFFSET_M,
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
    materialKeys: JACKET_MATERIALS,
    dyePalette: colors,
    garmentMeta: { ...ASSET_ENTRY },
    meta: { ...ASSET_ENTRY },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
