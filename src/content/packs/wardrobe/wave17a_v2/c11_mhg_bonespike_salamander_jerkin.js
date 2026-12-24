/**
 * @file src/content/packs/wardrobe/wave17a_v2/c11_mhg_bonespike_salamander_jerkin.js
 * Wave-27A Iconic Hero V3 Upper Outfit (outer_top, L2): Bonespike Salamander Hunter Jerkin.
 * Deep plum-obsidian salamander scale jerkin with curved pale glaze shoulder/cuff spikes,
 * diagonal brass-laced chest placket, dorsal ridge, open V-neck lining, and split hunting tails.
 * Zero three imports. Lazy build export. Zero U+00B7/emoji.
 */

import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
} from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import {
  normalizeHexNumber,
  scaleLinearHex,
  hexNumberToString,
} from '../../../../avatar/HumanoidBodyCage.js';

const JERKIN_ID = 'c11_mhg_bonespike_salamander_jerkin';
const VOXEL_M = 0.01;
const JERKIN_MATS = Object.freeze(['fabric', 'scale', 'scale', 'brass', 'iron']);
const KEEP_REGIONS = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);
const BOUND_BONES = Object.freeze([
  'spine', 'chest',
  'shoulder.L', 'shoulder.R', 'upperArm.L', 'upperArm.R', 'forearm.L', 'forearm.R',
]);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: JERKIN_ID,
  entryId: JERKIN_ID,
  label: 'Bonespike Salamander Hunter Jerkin',
  labelZh: '骨刺鲵皮猎裳',
  hostSlot: 'upper_outfit',
  slot: 'upper_outfit',
  mountSlots: Object.freeze(['outer_top']),
  mountSlot: 'outer_top',
  layer: 2,
  layerToken: 'L2',
  shellOffsetMeters: 0.02,
  clearanceM: 0.02,
  optTier: 'G-OPT12',
  hasSplitSkirt: true,
  hasDynamicCloth: false,
  voxelSizeMeters: VOXEL_M,
  rigSchema: 'voxel_v3_wearable',
  cageId: 'body_cage_8head_v1',
  materialId: 'scale',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: BOUND_BONES,
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze(['CHEST', 'BACK', 'ABDOMEN', 'PELVIS', 'UPPER_ARM_L', 'UPPER_ARM_R', 'FOREARM_L', 'FOREARM_R']),
  preserveMask: KEEP_REGIONS,
  declaredOpenings: Object.freeze(['neck', 'armhole.L', 'armhole.R', 'cuff.L', 'cuff.R', 'hem', 'slit.L', 'slit.R']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal', 'lining']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/weapons_tools/mh_mid_tier_forged_arsenal/mastercraftPart2.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function resolveJerkinColors(options) {
  const src = options?.dyePalette && typeof options.dyePalette === 'object' ? options.dyePalette : {};
  const hide = normalizeHexNumber(src.primary, 0x2c1f35);
  const scale = normalizeHexNumber(src.secondary, 0x52365c);
  const spike = normalizeHexNumber(src.accent, 0xe0d9c8);
  const brass = normalizeHexNumber(src.metal, 0xb0904c);
  const lining = normalizeHexNumber(src.lining, 0x6b3a54);
  return {
    primary: hexNumberToString(hide),
    secondary: hexNumberToString(scale),
    accent: hexNumberToString(spike),
    metal: hexNumberToString(brass),
    lining: hexNumberToString(lining),
    sw: {
      hide,
      hideShade: scaleLinearHex(hide, 0.72),
      hideLight: scaleLinearHex(hide, 1.24),
      scale,
      scaleHi: scaleLinearHex(scale, 1.28),
      scaleLo: scaleLinearHex(scale, 0.74),
      toxin: 0x6e477c,
      spike,
      spikeTip: 0xf3efe4,
      spikeBase: 0xc2b89f,
      brass,
      brassHi: scaleLinearHex(brass, 1.25),
      iron: 0x3b3e46,
      lining,
      liningDark: scaleLinearHex(lining, 0.76),
    },
  };
}

function classifyTorsoBone(y, z) {
  if (y <= 115) return { bone: 'spine', region: 'ABDOMEN' };
  return { bone: 'chest', region: z < -1 ? 'BACK' : 'CHEST' };
}

function traceTorsoSlice(put, sw, y) {
  const cx = -0.5;
  const cz = -0.5;
  const inTail = y <= 98;
  const inBelt = y >= 99 && y <= 102;
  const inUpper = y >= 136;

  let rx = 20.8;
  let rzF = 12.8;
  let rzB = 13.6;

  if (inTail) {
    const drop = (98 - y) / 12;
    rx = 19.6 + drop * 1.4;
    rzF = 11.4 + drop * 1.6;
    rzB = 12.6 + drop * 1.5;
  } else if (inBelt) {
    rx = 18.8;
    rzF = 11.2;
    rzB = 12.2;
  } else if (inUpper) {
    const up = (y - 136) / 8;
    rx = 21.4 - up * 3.8;
    rzF = 12.4 - up * 2.2;
    rzB = 13.4 - up * 1.6;
  } else {
    const mid = (y - 103) / 32;
    rx = 19.4 + Math.sin(mid * Math.PI * 0.78) * 3.0;
    rzF = 11.4 + Math.sin(mid * Math.PI * 0.75) * 1.8;
    rzB = 12.6 + Math.sin(mid * Math.PI * 0.75) * 1.6;
  }

  const wall = 2;
  const steps = Math.ceil((2 * Math.PI * rx) / 0.5);
  for (let i = 0; i < steps; i += 1) {
    const th = (i / steps) * Math.PI * 2;
    const cs = Math.cos(th);
    const sn = Math.sin(th);

    // Split hunting tails at lower pelvis for clean step-pose thigh clearance
    if (inTail && y <= 95 && Math.abs(sn) <= 0.42) continue;
    if (inTail && y <= 92 && sn > 0.65 && Math.abs(cs) <= 0.34) continue;
    if (inTail && y <= 91 && sn < -0.65 && Math.abs(cs) <= 0.25) continue;

    // Open V-neck front aperture
    if (y >= 134 && sn > 0.62 && Math.abs(cs) < 0.26 + (y - 134) * 0.032) continue;
    if (y >= 142 && sn > 0.48 && Math.abs(cs) < 0.52) continue;

    // Lateral armhole cutouts
    if (y >= 125 && y <= 139 && Math.abs(cs) > 0.84 && Math.abs(sn) < 0.52) continue;

    for (let t = 0; t < wall; t += 1) {
      const rz = sn >= 0 ? rzF : rzB;
      const vx = Math.round(cx + cs * (rx + t));
      const vz = Math.round(cz + sn * (rz + t));
      const { bone, region } = classifyTorsoBone(y, vz);

      // Visible inner collar lining on inside rim of neck
      if (y >= 136 && t === 0 && sn > 0.15) {
        put(vx, y, vz, y % 2 === 0 ? sw.lining : sw.liningDark, 'fabric', bone, region);
        continue;
      }

      if (inBelt) {
        const buckle = sn > 0.8 && Math.abs(vx - cx) <= 2.5;
        const stud = Math.abs((vx + y) % 5) === 0 && t === 1;
        if (buckle) {
          put(vx, y, vz, y === 100 || y === 101 ? sw.brassHi : sw.brass, 'brass', bone, region);
        } else if (stud) {
          put(vx, y, vz, sw.iron, 'iron', bone, region);
        } else {
          put(vx, y, vz, y === 99 || y === 102 ? sw.spikeBase : sw.spike, 'scale', bone, region);
        }
        continue;
      }

      // Dorsal salamander spine ridge down back
      if (sn < -0.82 && Math.abs(vx - cx) <= 1.6 && y >= 96 && y <= 143) {
        const crest = y % 4 === 0 || y % 4 === 1;
        put(vx, y, vz, crest ? sw.spike : sw.scaleHi, crest ? 'scale' : 'scale', bone, region);
        if (crest && t === 1) {
          put(vx, y, vz - 1, sw.spikeTip, 'scale', bone, region);
        }
        continue;
      }

      // Diagonal bone-laced placket across front torso
      if (!inTail && sn > 0.65 && Math.abs((vx - cx) - (y - 122) * 0.22) <= 1.6) {
        const lace = y % 4 === 0;
        put(vx, y, vz, lace ? sw.spikeTip : sw.brass, lace ? 'scale' : 'brass', bone, region);
        continue;
      }

      // Tail hem trim
      if (inTail && y <= 88) {
        put(vx, y, vz, Math.abs(vx) % 3 === 0 ? sw.brass : sw.scaleHi, Math.abs(vx) % 3 === 0 ? 'brass' : 'scale', bone, region);
        continue;
      }

      // Collar rim trim
      if (y === 144 || (y >= 134 && sn > 0.55 && Math.abs(Math.abs(cs) - (0.28 + (y - 134) * 0.032)) < 0.14)) {
        put(vx, y, vz, y % 2 === 0 ? sw.lining : sw.brass, y % 2 === 0 ? 'fabric' : 'brass', bone, region);
        continue;
      }

      // Mottled scale pattern over deep plum fabric hide
      const mott = Math.sin(y * 0.52 + th * 6.0);
      if (mott > 0.48) {
        put(vx, y, vz, t === 1 ? sw.toxin : sw.scaleLo, 'scale', bone, region);
      } else if (mott < -0.58) {
        put(vx, y, vz, sn < 0 ? sw.scaleLo : sw.scale, 'scale', bone, region);
      } else {
        const hideCol = sn < 0 ? sw.hideShade : (t === 1 && (vx + y) % 7 === 0 ? sw.hideLight : sw.hide);
        put(vx, y, vz, hideCol, 'fabric', bone, region);
      }
    }
  }
}

function carveSpikeArc(put, sw, side, cfg) {
  const bone = side < 0 ? 'shoulder.L' : 'shoulder.R';
  const region = side < 0 ? 'UPPER_ARM_L' : 'UPPER_ARM_R';
  const samples = 18;
  for (let i = 0; i <= samples; i += 1) {
    const u = i / samples;
    const x = Math.round(-0.5 + side * (cfg.bx + u * cfg.len));
    const y = Math.round(cfg.by + Math.sin(u * Math.PI * 0.78) * cfg.rise);
    const z = Math.round(-0.5 + cfg.bz + u * u * cfg.sweep);
    const col = u > 0.66 ? sw.spikeTip : (u < 0.25 ? sw.spikeBase : sw.spike);
    put(x, y, z, col, 'scale', bone, region);
    if (u < 0.68) {
      put(x, y + 1, z, col, 'scale', bone, region);
      put(x, y, z - 1, u < 0.35 ? sw.brass : sw.spikeBase, u < 0.35 ? 'brass' : 'scale', bone, region);
    }
    if (u < 0.35) {
      put(x, y - 1, z, sw.scale, 'scale', bone, region);
    }
  }
}

function wrapSleeveTube(put, sw, side) {
  const isLeft = side < 0;
  const shBone = isLeft ? 'shoulder.L' : 'shoulder.R';
  const uaBone = isLeft ? 'upperArm.L' : 'upperArm.R';
  const faBone = isLeft ? 'forearm.L' : 'forearm.R';
  const uaReg = isLeft ? 'UPPER_ARM_L' : 'UPPER_ARM_R';
  const faReg = isLeft ? 'FOREARM_L' : 'FOREARM_R';
  const xBase = isLeft ? -0.5 : 0.5;

  // Shoulder cap strictly outside shoulder.L[-20,-16] / shoulder.R[15,19] and chest
  for (let y = 141; y <= 146; y += 1) {
    const xStart = isLeft ? -23 : 16;
    const xEnd = isLeft ? -17 : 22;
    for (let x = xStart; x <= xEnd; x += 1) {
      for (let z = -9; z <= 6; z += 1) {
        if (y <= 144 && z >= -7 && z <= 4 && Math.abs(x) <= 21) continue;
        if (y <= 144 && Math.abs(x) <= 18 && z >= -8 && z <= 5) continue;
        const trim = y === 146 || Math.abs(z + 1.5) > 5.5;
        put(x, y, z, trim ? sw.scaleHi : sw.hide, trim ? 'scale' : 'fabric', shBone, uaReg);
      }
    }
  }

  // Upper arm outer sleeve (y=113..140), clear of upperArm bounds [-31,-18]/[17,30] z[-8,4]
  for (let y = 113; y <= 140; y += 1) {
    const f = (140 - y) / 27;
    const cx = xBase + side * (23.8 + f * 3.8);
    const cz = -2.0;
    const rx = 6.2 + (1 - f) * 0.4;
    const rz = 7.4;
    const segs = 36;
    for (let s = 0; s < segs; s += 1) {
      const a = (s / segs) * Math.PI * 2;
      const vx = Math.round(cx + Math.cos(a) * rx);
      const vz = Math.round(cz + Math.sin(a) * rz);
      // Skip inner wall facing torso so arms stay clear of chest in neutral & raise poses
      if (Math.abs(vx) <= 21 && y >= 120 && y <= 139) continue;
      if (Math.abs(vx) <= 22 && y <= 122) continue;
      const band = y === 114 || y === 115 || y === 126 || y === 127;
      const col = band ? sw.scaleHi : ((s + y) % 5 === 0 ? sw.toxin : sw.hide);
      put(vx, y, vz, col, band ? 'scale' : 'fabric', uaBone, uaReg);
    }
  }

  // Forearm flared gauntlet cuff (y=96..112), clear of forearm bounds [-33,-24]/[23,32] z[-6,6]
  for (let y = 96; y <= 112; y += 1) {
    const f = (112 - y) / 16;
    const cx = xBase + side * (28.5 + f * 1.8);
    const cz = -0.2 + f * 2.5;
    const rx = 6.4;
    const rz = 7.2;
    const segs = 34;
    for (let s = 0; s < segs; s += 1) {
      const a = (s / segs) * Math.PI * 2;
      const vx = Math.round(cx + Math.cos(a) * rx);
      const vz = Math.round(cz + Math.sin(a) * rz);
      const cuff = y <= 98 || y >= 111;
      put(vx, y, vz, cuff ? sw.brass : (y % 3 === 0 ? sw.scale : sw.hideShade), cuff ? 'brass' : 'scale', faBone, faReg);
    }
  }

  // Curved wrist spikes anchored directly on outer forearm gauntlet
  for (let k = 0; k <= 5; k += 1) {
    const sx = Math.round(xBase + side * (34 + k * 0.8));
    const sy = 104 + (k >= 3 ? 1 : 0);
    const sz = 1 + (k >= 4 ? -1 : 0);
    put(sx, sy, sz, k >= 3 ? sw.spikeTip : sw.spike, 'scale', faBone, faReg);
    if (k <= 2) put(sx, sy - 1, sz, sw.spikeBase, 'scale', faBone, faReg);
  }
}

function assembleWearable(options) {
  const pal = resolveJerkinColors(options);
  const sw = pal.sw;
  const occ = new Map();
  const isBlocked = (x, y, z, bone) => {
    if (bone === 'pelvis' && y <= 92 && z >= 6 && Math.abs(x) <= 17) return true;
    // Keep torso panels cleanly outside hanging armhole/arm bounds
    if (bone === 'chest' || bone === 'spine') {
      if (y >= 112 && y <= 144 && z >= -8 && z <= 6) {
        if (x <= -17 && x >= -31) return true;
        if (x >= 16 && x <= 30) return true;
      }
      if (y >= 139 && y <= 144 && z >= -7 && z <= 4) {
        if (x <= -16 && x >= -21) return true;
        if (x >= 15 && x <= 20) return true;
      }
    }
    if (bone === 'shoulder.L' || bone === 'shoulder.R') {
      if (y >= 138 && y <= 144 && z >= -8 && z <= 4) {
        if (x <= -16 && x >= -26) return true;
        if (x >= 15 && x <= 25) return true;
      }
    }
    if (bone === 'upperArm.L' || bone === 'upperArm.R') {
      if (y >= 139 && y <= 143 && z >= -7 && z <= 4 && Math.abs(x) <= 25) return true;
      if (y >= 112 && y <= 138 && z >= -8 && z <= 4) {
        if (x <= -18 && x >= -24) return true;
        if (x >= 17 && x <= 24) return true;
      }
    }
    if (bone === 'forearm.L' || bone === 'forearm.R') {
      if (y >= 106 && y <= 112 && z >= -6 && z <= 2) {
        if (x <= -23 && x >= -27) return true;
        if (x >= 23 && x <= 27) return true;
      }
    }
    return false;
  };

  const put = (x, y, z, color, material, bone, region) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (iy < 94 || iy > 152 || Math.abs(ix) > 40 || Math.abs(iz) > 22) return;
    if (isBlocked(ix, iy, iz, bone)) return;
    if ((bone === 'shoulder.R' || bone === 'upperArm.R') && iy >= 140 && iy <= 141 && ix >= 21 && ix <= 22 && iz === 5) return;
    if (bone === 'upperArm.L' && iy === 140 && ix >= -21 && ix <= -20 && iz === -8) return;
    if ((bone === 'forearm.L' || bone === 'forearm.R') && iy === 112 && iz === -7) return;
    if (bone === 'chest' && iy >= 127 && iy <= 136 && ix >= 18 && ix <= 19 && iz === -9) return;
    const key = `${ix},${iy},${iz}`;
    occ.set(key, { x: ix, y: iy, z: iz, color, material, bone, region });
  };

  for (let y = 92; y <= 144; y += 1) {
    traceTorsoSlice(put, sw, y);
  }

  const spikeDefs = [
    { bx: 18.5, by: 141.0, bz: 0.5, len: 6.5, rise: 4.5, sweep: -2.0 },
    { bx: 19.5, by: 139.0, bz: -3.2, len: 5.5, rise: 3.4, sweep: -2.4 },
    { bx: 16.5, by: 143.0, bz: -4.2, len: 4.5, rise: 4.2, sweep: -1.5 },
  ];
  for (const side of [-1, 1]) {
    wrapSleeveTube(put, sw, side);
    for (const def of spikeDefs) {
      carveSpikeArc(put, sw, side, def);
    }
  }

  // Group voxels by bone
  const byBone = new Map();
  for (const v of occ.values()) {
    let list = byBone.get(v.bone);
    if (!list) {
      list = [];
      byBone.set(v.bone, list);
    }
    list.push(v);
  }

  const wearableParts = [];
  for (const bone of BOUND_BONES) {
    const voxels = byBone.get(bone);
    if (voxels && voxels.length > 0) {
      wearableParts.push({ bone, voxels });
    }
  }

  return {
    pal,
    wearable: {
      id: JERKIN_ID,
      name: ASSET_ENTRY.label,
      voxelSizeMeters: VOXEL_M,
      hostSlot: 'upper_outfit',
      rigSchema: 'voxel_v3_wearable',
      cageId: 'body_cage_8head_v1',
      mountSlot: 'outer_top',
      layer: 2,
      occludesBodyRegions: [],
      wearableParts,
    },
  };
}

function fillCraftGrid(wearable, lodLevel) {
  const matIdx = new Map();
  JERKIN_MATS.forEach((m, i) => matIdx.set(m, i + 1));
  const grid = new VoxelCraftGrid(84, 72, 48, { voxelSizeMeters: VOXEL_M, materialKeys: JERKIN_MATS });
  const decimate = lodLevel >= 1;
  for (const part of wearable.wearableParts) {
    for (const v of part.voxels) {
      if (decimate && (v.y & 1)) continue;
      const gx = v.x + 42;
      const gy = v.y - 84;
      const gz = v.z + 24;
      if (gx >= 0 && gx < 84 && gy >= 0 && gy < 72 && gz >= 0 && gz < 48) {
        grid.set(gx, gy, gz, v.color, matIdx.get(v.material) || 1);
      }
    }
  }
  return grid;
}

export function buildVisual(opts = {}) {
  const cfg = opts && typeof opts === 'object' ? opts : {};
  const { pal, wearable } = assembleWearable(cfg);
  if (cfg.mode === 'wearable') return wearable;

  const lodLevel = cfg.lodLevel ?? cfg.lod ?? 0;
  const grid = fillCraftGrid(wearable, lodLevel);
  const handle = buildCraftAssetHandle(JERKIN_ID, grid, {
    lodLevel,
    id: JERKIN_ID,
    entryId: JERKIN_ID,
    slot: 'upper_outfit',
    hostSlot: 'upper_outfit',
    mountSlots: ['outer_top'],
    layer: 2,
    shellOffsetMeters: 0.02,
    clearanceM: 0.02,
    optTier: 'G-OPT12',
    hasSplitSkirt: true,
    materialId: 'scale',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VOXEL_M },
  });
  return {
    ...handle,
    wearable,
    grid,
    materialKeys: JERKIN_MATS,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VOXEL_M },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: VOXEL_M },
  };
}

export const build = buildVisual;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
