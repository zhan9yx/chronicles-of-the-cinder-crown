/**
 * @file src/content/packs/wardrobe/wave11c_v2/c11_wda_elf_silvermoon_slit_robe.js
 * Wave-27E Hero Wearable v3 (outer_top, L3): Elf Silvermoon Slit Robe.
 * Ceremonial shin-grazing midnight-blue silk robe with tall standing mandarin collar,
 * brushed silver yoke, dramatic center-front walking slit, glowing cyan moon-rune
 * embroidery, crescent chest emblem, and wide flaring bell sleeves.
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

const ROBE_CODE = 'c11_wda_elf_silvermoon_slit_robe';
const MM10 = 0.01;
const CLEAR_M = 0.038;
const ROBE_MATS = Object.freeze(['silk', 'forged_metal', 'emissive_rune', 'fabric']);
const EXCLUDED_BODY = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: ROBE_CODE,
  entryId: ROBE_CODE,
  label: 'Elf Silvermoon Slit Robe',
  labelZh: '精灵银月绣纹长袍',
  hostSlot: 'upper_outfit',
  slot: 'upper_outfit',
  mountSlot: 'outer_top',
  mountSlots: Object.freeze(['outer_top']),
  layer: 3,
  layerToken: 'L3',
  rigSchema: 'voxel_v3_wearable',
  cageId: 'body_cage_8head_v1',
  shellOffsetMeters: CLEAR_M,
  clearanceM: CLEAR_M,
  optTier: 'G-OPT1',
  hasSplitSkirt: true,
  hasDynamicCloth: false,
  voxelSizeMeters: MM10,
  materialId: 'silk',
  occludesBodyRegions: Object.freeze([]),
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze([
    'pelvis', 'spine', 'chest', 'shoulder.L', 'shoulder.R',
    'upperArm.L', 'upperArm.R', 'forearm.L', 'forearm.R',
    'thigh.L', 'thigh.R',
  ]),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze(['TORSO', 'BACK', 'PELVIS', 'UPPER_ARM_L', 'UPPER_ARM_R', 'FOREARM_L', 'FOREARM_R']),
  preserveMask: EXCLUDED_BODY,
  declaredOpenings: Object.freeze(['neck_window', 'sleeve.L', 'sleeve.R', 'hem_open']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function lunarPalette(opts) {
  const s = opts?.dyePalette && typeof opts.dyePalette === 'object' ? opts.dyePalette : {};
  const navy = normalizeHexNumber(s.primary, 0x1d2b4f);
  const silver = normalizeHexNumber(s.metal, 0xcfdbe8);
  const moon = normalizeHexNumber(s.accent, 0x9ae4ff);
  return {
    primary: hexNumberToString(navy),
    secondary: hexNumberToString(silver),
    accent: hexNumberToString(moon),
    metal: hexNumberToString(silver),
    midnight: [0x1d2b4f, 0x15203c, 0x263864, 0x2f4578, 0x111a30],
    silverTrim: [0xcfdbe8, 0xb8c7d8, 0xe2ebf5, 0x9fb0c4],
    moonGlow: [0x9ae4ff, 0xc2f0ff, 0x6cc6ee, 0x7ad8f8],
    lining: [0x2a3348, 0x37425c, 0x1e2638],
  };
}

function weaveTone(ramp, x, y, z) {
  const k = Math.abs((Math.floor(x / 4) * 29 ^ Math.floor(y / 5) * 13 ^ Math.floor(z / 4) * 7));
  return ramp[k % ramp.length];
}

function superNorm(x, z, rx, rz, p = 2.6) {
  return Math.abs(x / rx) ** p + Math.abs(z / rz) ** p;
}

function robeEnvelope(y) {
  if (y >= 148) return { rx: 10.6, rzF: 6.2, rzB: 9.8 };
  if (y >= 145) return { rx: 15.8, rzF: 9.4, rzB: 11.4 };
  if (y >= 140) return { rx: 20.6, rzF: 12.6, rzB: 13.6 };
  if (y >= 126) return { rx: 21.8, rzF: 14.0, rzB: 13.8 };
  if (y >= 114) {
    const f = (y - 114) / 12;
    return { rx: 19.6 + f * 2.2, rzF: 12.6 + f * 1.4, rzB: 12.8 + f * 1.0 };
  }
  if (y >= 92) return { rx: 19.8, rzF: 12.0, rzB: 12.4 };
  const s = (92 - y) / 46;
  return { rx: 20.0 + s * 6.4, rzF: 12.2 + s * 4.4, rzB: 12.4 + s * 4.6 };
}

function boneForRobe(x, y) {
  if (y <= 91) return x < 0 ? 'thigh.L' : 'thigh.R';
  if (y <= 98) return 'pelvis';
  if (y <= 115) return 'spine';
  return 'chest';
}

function regionForRobe(bone, z) {
  if (bone === 'thigh.L') return 'THIGH_L';
  if (bone === 'thigh.R') return 'THIGH_R';
  if (bone === 'pelvis') return 'PELVIS';
  if (bone === 'spine') return 'ABDOMEN';
  return z >= -1 ? 'CHEST' : 'BACK';
}

function sculptRobeTorso(vMap, pal) {
  const add = (x, y, z, color, material, bone, region) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    vMap.set(`${ix},${iy},${iz}`, { x: ix, y: iy, z: iz, color, material, bone, region });
  };

  for (let y = 50; y <= 153; y += 1) {
    const { rx, rzF, rzB } = robeEnvelope(y);
    const isCollar = y >= 146;
    const isYoke = y >= 138 && y <= 145;
    const isSash = y >= 100 && y <= 104;
    const isHem = y <= 54;
    const cx = -0.5;
    const cz = -1.0;

    for (let ix = Math.floor(cx - rx - 1); ix <= Math.ceil(cx + rx + 1); ix += 1) {
      for (let iz = Math.floor(cz - rzB - 1); iz <= Math.ceil(cz + rzF + 1); iz += 1) {
        const dx = ix - cx;
        const dz = iz - cz;
        const rz = dz >= 0 ? rzF : rzB;
        if (superNorm(dx, dz, rx, rz, 2.6) > 1.0) continue;
        if (superNorm(dx, dz, Math.max(2, rx - 1.25), Math.max(2, rz - 1.25), 2.6) < 1.0) continue;

        if (isCollar && dz > 2.0 && Math.abs(dx) <= 1.2) continue;
        if (y <= 84 && dz > 3.5 && Math.abs(dx) <= 3.2) continue;
        if (y >= 119 && y <= 144 && Math.abs(dx) >= 17.5 && iz >= -10 && iz <= 7) continue;

        const bone = boneForRobe(ix, y);
        const region = regionForRobe(bone, iz);
        let color = weaveTone(pal.midnight, ix, y, iz);
        let mat = 'silk';

        const slitEdge = y <= 85 && dz > 3.5 && Math.abs(dx) <= 4.6;
        const runeLine = (y === 58 || y === 59) && ((Math.round(Math.abs(dx)) % 6) === 0 || (Math.round(Math.abs(dz)) % 6) === 0);
        const crescent = dz > rzF - 2.6 && y >= 126 && y <= 135 && Math.abs(Math.hypot(dx, y - 130.5) - 3.6) <= 1.0 && dx <= 1.2;

        if (isCollar && y >= 151) {
          color = weaveTone(pal.moonGlow, ix, y, iz);
          mat = 'emissive_rune';
        } else if (isCollar || isYoke) {
          color = weaveTone(pal.silverTrim, ix, y, iz);
          mat = 'forged_metal';
        } else if (isSash) {
          color = dz > rzF - 2.5 && Math.abs(dx) <= 2.6 ? weaveTone(pal.moonGlow, ix, y, iz) : weaveTone(pal.silverTrim, ix, y, iz);
          mat = dz > rzF - 2.5 && Math.abs(dx) <= 2.6 ? 'emissive_rune' : 'forged_metal';
        } else if (crescent || runeLine) {
          color = weaveTone(pal.moonGlow, ix, y, iz);
          mat = 'emissive_rune';
        } else if (isHem || slitEdge || (dz > rzF - 2.4 && Math.abs(dx) <= 1.2 && y > 84)) {
          color = weaveTone(pal.silverTrim, ix, y, iz);
          mat = 'forged_metal';
        } else if (dz < -rzB + 2.4 && y >= 70 && y <= 98 && Math.abs(dx) <= 1.2) {
          color = weaveTone(pal.lining, ix, y, iz);
          mat = 'fabric';
        }

        add(ix, y, iz, color, mat, bone, region);
      }
    }
  }
}

function sculptBellSleeves(vMap, pal) {
  const add = (x, y, z, color, material, bone, region) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    vMap.set(`${ix},${iy},${iz}`, { x: ix, y: iy, z: iz, color, material, bone, region });
  };

  for (const s of [-1, 1]) {
    const shBone = s < 0 ? 'shoulder.L' : 'shoulder.R';
    const shReg = s < 0 ? 'UPPER_ARM_L' : 'UPPER_ARM_R';
    for (let y = 96; y <= 144; y += 1) {
      const f = (144 - y) / 48;
      const sx = -0.5 + s * (22.6 + f * 8.4);
      const sz = y >= 112 ? -2.0 : -2.0 + ((112 - y) / 16) * 4.5;
      const rx = 7.4 + f * 1.4;
      const rz = 8.4 + f * 1.0;
      const bone = y >= 142 ? shBone : (y >= 112 ? (s < 0 ? 'upperArm.L' : 'upperArm.R') : (s < 0 ? 'forearm.L' : 'forearm.R'));
      const region = y >= 112 ? (s < 0 ? 'UPPER_ARM_L' : 'UPPER_ARM_R') : (s < 0 ? 'FOREARM_L' : 'FOREARM_R');
      const isSilverEdge = y <= 99;
      const isRuneBand = y === 102 || y === 103;

      for (let ix = Math.floor(sx - rx - 1); ix <= Math.ceil(sx + rx + 1); ix += 1) {
        for (let iz = Math.floor(sz - rz - 1); iz <= Math.ceil(sz + rz + 1); iz += 1) {
          if (superNorm(ix - sx, iz - sz, rx, rz, 2.2) > 1.0) continue;
          if (superNorm(ix - sx, iz - sz, rx - 1.25, rz - 1.25, 2.2) < 1.0) continue;
          if (s < 0 && ix >= -23 && y <= 141 && y >= 115) continue;
          if (s > 0 && ix <= 22 && y <= 141 && y >= 115) continue;
          if (s < 0 && ix >= -18 && y >= 142 && y <= 144) continue;
          if (s > 0 && ix <= 17 && y >= 142 && y <= 144) continue;
          let color = weaveTone(pal.midnight, ix, y, iz);
          let mat = 'silk';
          if (isSilverEdge) {
            color = weaveTone(pal.silverTrim, ix, y, iz);
            mat = 'forged_metal';
          } else if (isRuneBand) {
            color = weaveTone(pal.moonGlow, ix, y, iz);
            mat = 'emissive_rune';
          }
          add(ix, y, iz, color, mat, bone, region);
        }
      }
    }
    for (let dx = 14; dx <= 24; dx += 1) {
      const ix = Math.round(-0.5 + s * dx);
      for (let iz = -7; iz <= 3; iz += 1) {
        add(ix, 145, iz, weaveTone(pal.silverTrim, ix, 145, iz), 'forged_metal', shBone, shReg);
      }
    }
  }
}

function assembleWearable(voxels) {
  const grouped = new Map();
  for (const v of voxels) {
    if (!grouped.has(v.bone)) grouped.set(v.bone, []);
    grouped.get(v.bone).push(v);
  }
  return {
    id: ROBE_CODE,
    name: ROBE_CODE,
    voxelSizeMeters: MM10,
    hostSlot: 'upper_outfit',
    rigSchema: 'voxel_v3_wearable',
    cageId: 'body_cage_8head_v1',
    mountSlot: 'outer_top',
    layer: 3,
    occludesBodyRegions: [],
    wearableParts: [...grouped.entries()].map(([bone, list]) => ({ bone, voxels: list })),
  };
}

function gridFromVoxels(voxels, lodLevel) {
  const stride = lodLevel >= 1 ? 2 : 1;
  const g = new VoxelCraftGrid(
    Math.ceil(90 / stride),
    Math.ceil(116 / stride),
    Math.ceil(52 / stride),
    { voxelSizeMeters: MM10 * stride, materialKeys: ROBE_MATS },
  );
  const mMap = { silk: 1, forged_metal: 2, emissive_rune: 3, fabric: 4 };
  for (const v of voxels) {
    g.set(
      Math.floor((v.x + 44) / stride),
      Math.floor((v.y - 42) / stride),
      Math.floor((v.z + 26) / stride),
      v.color,
      mMap[v.material] || 1,
    );
  }
  return g;
}

export function build(options = {}) {
  const cfg = options && typeof options === 'object' ? options : {};
  const pal = lunarPalette(cfg);
  const vMap = new Map();
  sculptRobeTorso(vMap, pal);
  sculptBellSleeves(vMap, pal);
  const voxels = Array.from(vMap.values());
  const wearable = assembleWearable(voxels);
  if (cfg.mode === 'wearable') return wearable;

  const lodLevel = cfg.lodLevel >= 1 || cfg.lod === 1 ? 1 : 0;
  const grid = gridFromVoxels(voxels, lodLevel);
  const handle = buildCraftAssetHandle(ROBE_CODE, grid, {
    lodLevel,
    id: ROBE_CODE,
    entryId: ROBE_CODE,
    slot: 'upper_outfit',
    hostSlot: 'upper_outfit',
    mountSlots: ['outer_top'],
    layer: 3,
    shellOffsetMeters: CLEAR_M,
    clearanceM: CLEAR_M,
    optTier: 'G-OPT1',
    materialId: 'silk',
    garmentMeta: { ...ASSET_ENTRY },
  });
  const stats = { ...handle.stats, drawBatches: Math.max(1, handle.stats?.drawCalls || 1) };
  return {
    ...handle,
    stats,
    wearable,
    grid,
    materialKeys: ROBE_MATS,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY },
    meta: { ...ASSET_ENTRY },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
