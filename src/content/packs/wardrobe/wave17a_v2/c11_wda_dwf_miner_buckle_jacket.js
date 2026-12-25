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
    canvas: [0x634733, 0x5d422f, 0x694c37, 0x4b3424, 0x614531],
    padFur: [0x3b3532, 0x332d2a, 0x453e3a, 0x36302d],
    strap: [0x362217, 0x422a1d, 0x2a1a11],
    brassTone: [0xd0a33e, 0xe0b858, 0xb2872b, 0xebcb6c],
    ironTone: [0x4c5259, 0x3a3f46, 0x646b74],
  };
}

function tileShade(list, a, b, c) {
  const idx = Math.abs((Math.floor(a / 2) * 3 + Math.floor(b / 3) * 5 + Math.floor(c / 2) * 7) % list.length);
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
  if (y >= 146) return { radX: 11.4, radF: 6.8, radB: 9.8 };
  if (y === 145) return { radX: 14.2, radF: 8.4, radB: 10.8 };
  if (y === 144) return { radX: 17.6, radF: 10.6, radB: 12.2 };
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
    if (iy < 89) return;
    let outBone = bone === 'pelvis' ? 'spine' : bone;
    let outRegion = outBone === 'spine' && bone === 'pelvis' ? 'ABDOMEN' : region;
    if (outBone.startsWith('shoulder.') && Math.abs(ix) >= 24) {
      const side = outBone.endsWith('.L') ? 'L' : 'R';
      outBone = 'upperArm.' + side;
      outRegion = 'UPPER_ARM_' + side;
    }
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
        if (seMetric(dx, dz, Math.max(2, radX - 1.5), Math.max(2, rz - 1.5), 2.6) < 1.0) continue;
        if (isCollarRoll && dz > 2.2 && Math.abs(dx) < 2.2) continue;
        // Narrower armhole opening sealed completely by the sleeves (eliminates SIDE +X daylight slits)
        if (y >= 122 && y <= 141 && Math.abs(dx) >= 19.0 && iz >= -7 && iz <= 4) continue;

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

  // Thick rock-guard charcoal fur shoulder pads with iron rivets (solidly seated on shoulder yoke)
  for (const dir of [-1, 1]) {
    const bone = dir < 0 ? 'shoulder.L' : 'shoulder.R';
    const region = dir < 0 ? 'UPPER_ARM_L' : 'UPPER_ARM_R';
    for (let y = 144; y <= 148; y += 1) {
      for (let ox = 12; ox <= 26; ox += 1) {
        for (let oz = -8; oz <= 5; oz += 1) {
          const e = ((ox - 19.0) / 7.2) ** 2 + ((y - 145.6) / 2.8) ** 2 + ((oz + 1.5) / 6.8) ** 2;
          if (e > 1.0 || e < 0.35) continue;
          const ix = Math.round(-0.5 + dir * ox);
          const isRivet = y === 146 && (ox === 16 || ox === 22) && (oz === -5 || oz === 2);
          put(ix, y, oz, isRivet ? tileShade(colors.ironTone, ix, y, oz) : tileShade(colors.padFur, ix, y, oz), isRivet ? 'iron' : 'fur', bone, region);
        }
      }
    }
  }

  // Brass lantern hook ring mounted on left chest (6-connected so it survives largest_component pruning)
  const hookX = -8;
  const hookY = 126;
  const hookZ = 14;
  for (let dx = -2; dx <= 2; dx += 1) {
    for (let dy = -2; dy <= 2; dy += 1) {
      const onBorder = Math.abs(dx) === 2 || Math.abs(dy) === 2;
      if (!onBorder) continue;
      // Keep chamfered visual ring while keeping 6-connectivity through inner corner risers
      const isCorner = Math.abs(dx) === 2 && Math.abs(dy) === 2;
      if (isCorner) {
        const cx = dx > 0 ? 1 : -1;
        const cy = dy > 0 ? 1 : -1;
        put(hookX + cx, hookY + cy, hookZ, colors.brassTone[2], 'brass', 'chest', 'CHEST');
        continue;
      }
      put(hookX + dx, hookY + dy, hookZ, tileShade(colors.brassTone, hookX + dx, hookY + dy, hookZ), 'brass', 'chest', 'CHEST');
    }
  }
  // Solid mounting bracket connecting top of ring directly into chest shell
  put(hookX, hookY + 2, hookZ - 1, colors.brassTone[2], 'brass', 'chest', 'CHEST');
  put(hookX, hookY + 2, hookZ - 2, colors.brassTone[2], 'brass', 'chest', 'CHEST');
}

function sculptMinerSleeves(store, colors) {
  const put = (x, y, z, color, material, bone, region) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    let outBone = bone;
    let outRegion = region;
    if (outBone.startsWith('shoulder.') && Math.abs(ix) >= 24) {
      const side = outBone.endsWith('.L') ? 'L' : 'R';
      outBone = 'upperArm.' + side;
      outRegion = 'UPPER_ARM_' + side;
    }
    store.set(`${ix},${iy},${iz}`, { x: ix, y: iy, z: iz, color, material, bone: outBone, region: outRegion });
  };

  for (const dir of [-1, 1]) {
    const shBone = dir < 0 ? 'shoulder.L' : 'shoulder.R';
    const shReg = dir < 0 ? 'UPPER_ARM_L' : 'UPPER_ARM_R';

    // Solid rounded shoulder yoke joining torso & collar smoothly into sleeve top (no hollow openings)
    for (let y = 136; y <= 145; y += 1) {
      const t = (145 - y) / 9;
      const inAx = 10.5 + t * 5.0;
      const outAx = 22.8 + t * 3.8;
      const rz = 9.0 + Math.sin(t * Math.PI) * 1.4;
      for (let iz = -11; iz <= 8; iz += 1) {
        const dz = iz + 1.5;
        if (Math.abs(dz) > rz) continue;
        for (let ax = Math.floor(inAx); ax <= Math.ceil(outAx); ax += 1) {
          const ix = Math.round(-0.5 + dir * ax);
          const isShell = y >= 142 || ax >= outAx - 2.0 || ax <= inAx + 2.0 || Math.abs(dz) >= rz - 2.0;
          if (!isShell) continue;
          const isPad = y >= 144;
          put(ix, y, iz, tileShade(isPad ? colors.padFur : colors.canvas, ix, y, iz), isPad ? 'fur' : 'fabric', ax >= 19 ? shBone : 'chest', ax >= 19 ? shReg : (dz >= 0 ? 'CHEST' : 'BACK'));
        }
      }
    }

    for (let y = 98; y <= 143; y += 1) {
      const t = (143 - y) / 45;
      const sx = -0.5 + dir * (21.6 + t * 8.4);
      const sz = y >= 112 ? -2.0 : -2.0 + ((112 - y) / 14) * 4.2;
      const isRolledCuff = y <= 104;
      const rx = isRolledCuff ? 7.4 : 7.6 - t * 0.6;
      const rz = isRolledCuff ? 7.4 : 8.4 - t * 1.2;
      const bone = y >= 142 ? shBone : (y >= 112 ? (dir < 0 ? 'upperArm.L' : 'upperArm.R') : (dir < 0 ? 'forearm.L' : 'forearm.R'));
      const region = y >= 112 ? (dir < 0 ? 'UPPER_ARM_L' : 'UPPER_ARM_R') : (dir < 0 ? 'FOREARM_L' : 'FOREARM_R');

      for (let ix = Math.floor(sx - rx - 1); ix <= Math.ceil(sx + rx + 1); ix += 1) {
        for (let iz = Math.floor(sz - rz - 1); iz <= Math.ceil(sz + rz + 1); iz += 1) {
          if (seMetric(ix - sx, iz - sz, rx, rz, 2.2) > 1.0) continue;
          if (seMetric(ix - sx, iz - sz, rx - 1.35, rz - 1.35, 2.2) < 1.0) continue;
          if (dir < 0 && ix >= -19 && y <= 130 && y >= 105) continue;
          if (dir > 0 && ix <= 18 && y <= 130 && y >= 105) continue;
          put(ix, y, iz, isRolledCuff ? tileShade(colors.padFur, ix, y, iz) : tileShade(colors.canvas, ix, y, iz), isRolledCuff ? 'fur' : 'fabric', bone, region);
        }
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
  vg.pruneFloatingVoxels?.({ policy: 'largest_component' });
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
