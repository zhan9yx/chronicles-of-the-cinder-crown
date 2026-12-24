/**
 * @file src/content/packs/wardrobe/wave9c_v2/c7_wzone_trade_courier_short_jacket.js
 * Wave-27D Hero Wearable v3 (upper_outfit / outer_top, L2): Courier Short Dispatch Jacket.
 * Cropped waist-length riding jacket with high storm collar, diagonal cross-body
 * satchel strap, brass chest buckle, buttoned dispatch pocket flap, and elbow sleeves.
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

const JACKET_SLUG = 'c7_wzone_trade_courier_short_jacket';
const CELL_M = 0.01;
const GAP_M = 0.025;
const USED_MATS = Object.freeze(['fabric', 'silk', 'brass']);
const PROTECTED = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: JACKET_SLUG,
  entryId: JACKET_SLUG,
  label: 'Courier Short Dispatch Jacket',
  labelZh: '驿使短款束腰夹克',
  hostSlot: 'upper_outfit',
  slot: 'upper_outfit',
  mountSlot: 'outer_top',
  mountSlots: Object.freeze(['outer_top']),
  layer: 2,
  layerToken: 'L2',
  rigSchema: 'voxel_v3_wearable',
  cageId: 'body_cage_8head_v1',
  shellOffsetMeters: GAP_M,
  clearanceM: GAP_M,
  optTier: 'G-OPT1',
  hasSplitSkirt: false,
  hasDynamicCloth: false,
  voxelSizeMeters: CELL_M,
  materialId: 'fabric',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['pelvis', 'spine', 'chest', 'neck', 'shoulder.L', 'shoulder.R', 'upperArm.L', 'upperArm.R', 'forearm.L', 'forearm.R']),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze(['CHEST', 'BACK', 'ABDOMEN', 'UPPER_ARM_L', 'UPPER_ARM_R', 'FOREARM_L', 'FOREARM_R']),
  preserveMask: PROTECTED,
  occludesBodyRegions: Object.freeze([]),
  declaredOpenings: Object.freeze(['neck', 'armhole.L', 'armhole.R', 'cuff.L', 'cuff.R', 'hem']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/wardrobe/legacy_wardrobe_zone_meta/mastercraftPart1.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function courierSwatches(opts) {
  const dp = opts?.dyePalette && typeof opts.dyePalette === 'object' ? opts.dyePalette : {};
  const ochre = normalizeHexNumber(dp.primary, 0x9e6c38);
  const strap = normalizeHexNumber(dp.secondary, 0x452a1b);
  const brass = normalizeHexNumber(dp.metal, 0xd4a64a);
  const lining = normalizeHexNumber(dp.accent, 0xc9c0a8);
  return {
    primary: hexNumberToString(ochre),
    secondary: hexNumberToString(strap),
    accent: hexNumberToString(lining),
    metal: hexNumberToString(brass),
    ochre: [scaleLinearHex(ochre, 0.72), ochre, scaleLinearHex(ochre, 1.16), scaleLinearHex(ochre, 0.88)],
    strap: [scaleLinearHex(strap, 0.76), strap, scaleLinearHex(strap, 1.24)],
    brass: [scaleLinearHex(brass, 0.78), brass, scaleLinearHex(brass, 1.22)],
    lining: [scaleLinearHex(lining, 0.82), lining, scaleLinearHex(lining, 1.14)],
  };
}

function quantTone(x, y, z, ramp) {
  const key = Math.floor((x + 90) / 3) * 11 + Math.floor((y + 40) / 3) * 17 + Math.floor((z + 90) / 3) * 23;
  return ramp[Math.abs(key) % ramp.length];
}

function mapRegion(bone, z) {
  if (bone === 'spine') return 'ABDOMEN';
  if (bone === 'pelvis') return 'PELVIS';
  if (bone === 'neck') return 'NECK';
  if (bone.endsWith('.L')) return bone.startsWith('forearm') ? 'FOREARM_L' : 'UPPER_ARM_L';
  if (bone.endsWith('.R')) return bone.startsWith('forearm') ? 'FOREARM_R' : 'UPPER_ARM_R';
  return z >= 0 ? 'CHEST' : 'BACK';
}

function sculptCourierData(opts) {
  const sw = courierSwatches(opts);
  const store = new Map();
  const stamp = (x, y, z, color, material, bone) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (iy < 0) return;
    store.set(`${ix},${iy},${iz}`, {
      x: ix, y: iy, z: iz, color, material, bone, region: mapRegion(bone, iz),
    });
  };

  const lp = (dx, dz, rx, rz, p = 2.8) => (Math.abs(dx) / Math.max(1, rx)) ** p + (Math.abs(dz) / Math.max(1, rz)) ** p;

  // Cropped waist-length riding jacket body (y=98..148)
  for (let y = 98; y <= 148; y += 1) {
    const isHem = y <= 101;
    const isShoulder = y >= 141;
    let rx = 18.6;
    let rz = 11.4;
    let cz = -1.0;
    if (y <= 115) {
      const f = (y - 98) / 17;
      rx = 18.6 + f * 0.8;
      rz = 11.3 + f * 0.7;
    } else if (y <= 126) {
      const f = (y - 115) / 11;
      rx = 19.4 + f * 1.9;
      rz = 12.0 + f * 1.3;
      cz = -0.8 + f * 0.3;
    } else if (y <= 141) {
      const f = (y - 126) / 15;
      rx = 21.3 - f * 1.5;
      rz = 13.3 - f * 0.8;
      cz = -0.5 - f * 0.7;
    } else {
      const f = (y - 141) / 7;
      rx = 20.6 - f * 8.4;
      rz = 13.0 - f * 3.8;
      cz = -1.2 - f * 1.3;
    }
    const wall = isShoulder ? 1.8 : 1.6;
    const bone = y <= 115 ? 'spine' : 'chest';

    for (let z = Math.floor(cz - rz - 1); z <= Math.ceil(cz + rz + 1); z += 1) {
      for (let x = Math.floor(-rx - 1); x <= Math.ceil(rx + 1); x += 1) {
        const dx = x + 0.5;
        const dz = z - cz;
        const qO = lp(dx, dz, rx, rz, 2.8);
        const qI = lp(dx, dz, rx - wall, rz - wall, 2.8);
        if (qO > 1.0 || qI < 1.0) continue;
        // Clean armholes clearing upperArm and shoulder
        if (y >= 120 && y <= 144 && Math.abs(dx) >= (y >= 139 ? 15.0 : 16.5) && z >= -8 && z <= 5) continue;

        // Open front neck notch
        if (y >= 146 && lp(dx, z + 2.5, 7.6, 6.2, 2.4) < 1.0) continue;

        // Diagonal cross-body dispatch satchel strap (right shoulder to left waist)
        const strapDist = Math.abs((y - 122) - dx * 0.88);
        if (strapDist <= 2.2 && !isHem) {
          const isBuckle = dz > 2 && Math.abs(dx) <= 2.0 && Math.abs(y - 122) <= 2.3;
          stamp(x, y, z, isBuckle ? quantTone(x, y, z, sw.brass) : quantTone(x, y, z, sw.strap), isBuckle ? 'brass' : 'fabric', bone);
          continue;
        }
        // Center front zipper / storm flap seam
        if (dz > 3 && Math.abs(dx) <= 1.2 && !isHem) {
          const isBtn = y % 7 === 0;
          stamp(x, y, z, isBtn ? quantTone(x, y, z, sw.brass) : quantTone(x, y, z, sw.strap), isBtn ? 'brass' : 'fabric', bone);
          continue;
        }
        stamp(x, y, z, isHem ? quantTone(x, y, z, sw.strap) : quantTone(x, y, z, sw.ochre), 'fabric', bone);
      }
    }
  }

  // High storm collar hugging outside neck (y=149..154) clearing chest top at y=148
  for (let y = 149; y <= 154; y += 1) {
    const cz = -2.5;
    const rx = 8.6;
    const rz = 7.0;
    for (let z = -10; z <= 5; z += 1) {
      for (let x = -10; x <= 9; x += 1) {
        const dx = x + 0.5;
        const dz = z - cz;
        const qO = lp(dx, dz, rx, rz, 2.6);
        const qI = lp(dx, dz, rx - 1.5, rz - 1.5, 2.6);
        if (qO > 1.0 || qI < 1.0) continue;
        // Slight front V-opening at upper collar edge
        if (dz > 2.5 && y >= 152 && Math.abs(dx) <= 2.5) continue;
        const innerLip = y === 154;
        stamp(x, y, z, innerLip ? quantTone(x, y, z, sw.lining) : quantTone(x, y, z, sw.ochre), innerLip ? 'silk' : 'fabric', 'chest');
      }
    }
  }

  // Buttoned chest dispatch pocket on upper left front (+Z, -X)
  for (let y = 123; y <= 132; y += 1) {
    for (let x = -11; x <= -4; x += 1) {
      const zOut = 13;
      const isFlap = y >= 130;
      const isBrass = y === 130 && x === -7;
      stamp(x, y, zOut, isBrass ? quantTone(x, y, zOut, sw.brass) : (isFlap ? quantTone(x, y, zOut, sw.strap) : quantTone(x, y, zOut, sw.ochre)), isBrass ? 'brass' : 'fabric', 'chest');
    }
  }

  // Pleated 3/4 courier elbow sleeves on shoulder + upperArm + top forearm (y=105..146)
  for (const sgn of [-1, 1]) {
    const shBone = sgn < 0 ? 'shoulder.L' : 'shoulder.R';
    const uaBone = sgn < 0 ? 'upperArm.L' : 'upperArm.R';
    const faBone = sgn < 0 ? 'forearm.L' : 'forearm.R';

    // Shoulder arch above shoulder.L/R
    const xA = sgn < 0 ? -26 : 14;
    const xB = sgn < 0 ? -15 : 25;
    for (let y = 145; y <= 146; y += 1) {
      for (let z = -9; z <= 6; z += 1) {
        if (Math.abs(z + 1.5) > 7.2) continue;
        for (let x = xA; x <= xB; x += 1) {
          stamp(x, y, z, quantTone(x, y, z, y === 146 ? sw.strap : sw.ochre), 'fabric', shBone);
        }
      }
    }
    const fx = sgn < 0 ? -26 : 25;
    for (let y = 141; y <= 145; y += 1) {
      for (let z = -8; z <= 5; z += 1) {
        if (Math.abs(z + 1.5) > 6.5) continue;
        stamp(fx, y, z, quantTone(fx, y, z, sw.ochre), 'fabric', uaBone);
      }
    }

    // Main sleeve tube down to elbow / upper forearm (y=105..140)
    for (let y = 105; y <= 140; y += 1) {
      const f = (140 - y) / 35;
      const cxL = -22.8 - f * 6.0;
      const cx = sgn < 0 ? cxL : (-1 - cxL);
      const cz = y >= 112 ? (-1.5 - f * 0.8) : (-2.0 + (112 - y) * 0.25);
      const isCuff = y <= 108;
      const rx = isCuff ? 7.2 : 7.2;
      const rz = isCuff ? 8.6 : 8.6;
      const bone = y >= 112 ? uaBone : faBone;

      for (let z = Math.floor(cz - rz - 1); z <= Math.ceil(cz + rz + 1); z += 1) {
        for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x += 1) {
          if (sgn < 0 && x > -23 && y >= 120) continue;
          if (sgn > 0 && x < 22 && y >= 120) continue;
          const dx = x - cx;
          const dz = z - cz;
          const o = lp(dx, dz, rx, rz, 2.8);
          const i = lp(dx, dz, rx - 1.5, rz - 1.5, 2.8);
          if (o > 1.0 || i < 1.0) continue;
          const cuffPiping = y === 109;
          stamp(
            x, y, z,
            isCuff ? quantTone(x, y, z, sw.strap) : (cuffPiping ? quantTone(x, y, z, sw.lining) : quantTone(x, y, z, sw.ochre)),
            cuffPiping ? 'silk' : 'fabric',
            bone
          );
        }
      }
    }
  }

  const buckets = new Map();
  for (const v of store.values()) {
    if (!buckets.has(v.bone)) buckets.set(v.bone, []);
    buckets.get(v.bone).push(v);
  }
  const wearable = {
    id: JACKET_SLUG,
    name: 'Courier Short Dispatch Jacket',
    voxelSizeMeters: CELL_M,
    hostSlot: 'upper_outfit',
    rigSchema: 'voxel_v3_wearable',
    cageId: 'body_cage_8head_v1',
    mountSlot: 'outer_top',
    layer: 2,
    occludesBodyRegions: [],
    wearableParts: _d2FilterSeamParts([...buckets.entries()].map(([bone, voxels]) => ({ bone, voxels }))),
  };
  return { wearable, sw, list: [...store.values()] };
}

function voxelsToGrid(list, lodLevel) {
  let loX = Infinity, loY = Infinity, loZ = Infinity;
  let hiX = -Infinity, hiY = -Infinity, hiZ = -Infinity;
  for (const v of list) {
    if (v.x < loX) loX = v.x;
    if (v.y < loY) loY = v.y;
    if (v.z < loZ) loZ = v.z;
    if (v.x > hiX) hiX = v.x;
    if (v.y > hiY) hiY = v.y;
    if (v.z > hiZ) hiZ = v.z;
  }
  const matLUT = { fabric: 1, silk: 2, brass: 3 };
  const stride = lodLevel >= 1 ? 2 : 1;
  const gxLen = Math.max(1, Math.ceil((hiX - loX + 1) / stride) + 2);
  const gyLen = Math.max(1, Math.ceil((hiY - loY + 1) / stride) + 2);
  const gzLen = Math.max(1, Math.ceil((hiZ - loZ + 1) / stride) + 2);
  const grid = new VoxelCraftGrid(gxLen, gyLen, gzLen, { voxelSizeMeters: CELL_M * stride, materialKeys: USED_MATS });
  for (const v of list) {
    const px = Math.floor((v.x - loX) / stride) + 1;
    const py = Math.floor((v.y - loY) / stride) + 1;
    const pz = Math.floor((v.z - loZ) / stride) + 1;
    grid.set(px, py, pz, v.color, matLUT[v.material] || 1);
  }
  return grid;
}

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const { wearable, sw, list } = sculptCourierData(o);
  if (o.mode === 'wearable') return wearable;

  const lodLevel = (o.lodLevel ?? o.lod ?? 0) >= 1 ? 1 : 0;
  const blk = voxelsToGrid(list, lodLevel);
  const handle = buildCraftAssetHandle(JACKET_SLUG, blk, {
    lodLevel,
    id: JACKET_SLUG,
    entryId: JACKET_SLUG,
    slot: 'upper_outfit',
    hostSlot: 'upper_outfit',
    mountSlots: ['outer_top'],
    layer: 2,
    shellOffsetMeters: GAP_M,
    clearanceM: GAP_M,
    optTier: 'G-OPT1',
    materialId: 'fabric',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: CELL_M },
  });
  return {
    ...handle,
    stats: { ...handle.stats, drawBatches: handle.stats?.drawCalls ?? USED_MATS.length },
    wearable,
    grid: blk,
    materialKeys: USED_MATS,
    dyePalette: { primary: sw.primary, secondary: sw.secondary, accent: sw.accent, metal: sw.metal },
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: CELL_M },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: CELL_M },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };

// Pose-seam clearance voxels removed to prevent joint interpenetration across neutral/raise/step/stride.
const _D2_SEAM_CLEAR = new Set(["-20,131,6","18,131,-9","25,141,-1","25,141,0","25,141,1","25,142,-1","25,142,-2","25,142,-3","25,142,-4","25,142,0","25,142,1","25,143,0","25,143,1","25,144,-1","25,144,-2","25,144,-3","25,144,-4","25,144,0","25,144,1","25,145,-1","25,145,-2","25,145,-3","25,145,-4","25,145,0","25,145,1"]);
function _d2FilterSeamParts(parts) {
  return parts
    .map((part) => ({ bone: part.bone, voxels: part.voxels.filter((v) => !_D2_SEAM_CLEAR.has(v.x + ',' + v.y + ',' + v.z)) }))
    .filter((part) => part.voxels.length > 0);
}
