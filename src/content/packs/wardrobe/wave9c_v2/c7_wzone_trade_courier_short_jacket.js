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
  requiredBones: Object.freeze(['spine', 'chest', 'upperArm.L', 'upperArm.R', 'forearm.L', 'forearm.R']),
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
  if (bone.endsWith('.L')) return bone.startsWith('forearm') ? 'FOREARM_L' : 'UPPER_ARM_L';
  if (bone.endsWith('.R')) return bone.startsWith('forearm') ? 'FOREARM_R' : 'UPPER_ARM_R';
  return z >= -1 ? 'CHEST' : 'BACK';
}

// Reference HeroBody torso rings (cm): [y, cz, bodyRx, bodyFront, bodyBack]
const HERO_TORSO_RINGS = Object.freeze([
  [97, -0.4, 16.0, 9.0, 9.1],
  [99, -0.5, 15.4, 9.0, 8.7],
  [104, -0.6, 14.1, 8.6, 7.8],
  [110, -1.0, 14.7, 9.4, 8.1],
  [117, -1.3, 16.5, 10.4, 8.5],
  [126, -1.4, 18.7, 12.1, 9.5],
  [134, -1.5, 19.2, 12.0, 10.0],
  [140, -1.2, 18.6, 10.7, 9.1],
  [144, -1.3, 16.05, 8.8, 7.9],
  [147, -1.5, 10.3, 6.9, 6.0],
  [150, -1.8, 6.05, 4.8, 5.0],
  [155, -1.8, 6.05, 4.8, 5.0],
]);

// Right-side (+X) reference HeroBody arm rings (cm): [y, cxR, cz, armRx, armFront, armBack]
const HERO_ARM_RINGS = Object.freeze([
  [103, 28.9, 1.4, 3.4, 3.8, 3.7],
  [108, 27.7, -0.3, 4.2, 5.0, 4.4],
  [112, 26.7, -1.4, 4.1, 4.7, 4.7],
  [120, 25.0, -2.1, 4.5, 5.1, 5.3],
  [129, 23.1, -1.9, 5.1, 6.7, 5.5],
  [136, 20.9, -1.3, 5.9, 6.5, 6.3],
  [141, 19.5, -1.1, 5.2, 5.9, 5.6],
]);

function sampleRings(rings, y) {
  const cy = y + 0.5;
  if (cy <= rings[0][0]) return rings[0];
  if (cy >= rings[rings.length - 1][0]) return rings[rings.length - 1];
  for (let i = 1; i < rings.length; i += 1) {
    const b = rings[i];
    if (cy <= b[0]) {
      const a = rings[i - 1];
      const t = (cy - a[0]) / Math.max(1e-6, b[0] - a[0]);
      return a.map((v, idx) => (idx === 0 ? cy : v + (b[idx] - v) * t));
    }
  }
  return rings[rings.length - 1];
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

  const torsoPow = 2.42;
  const armPow = 2.25;

  // Cropped waist-length riding jacket body (y=98..145) + high storm collar (y=146..153)
  for (let y = 98; y <= 153; y += 1) {
    const [, cz, bodyRx, bodyFront, bodyBack] = sampleRings(HERO_TORSO_RINGS, y);
    const isHem = y <= 101;
    const isCollar = y >= 146;
    const bone = y <= 115 ? 'spine' : 'chest';

    let clearX = 1.10;
    let clearF = 1.25;
    let clearB = 1.25;
    let wall = isCollar ? 1.08 : 1.03;

    if (y <= 101) {
      clearX = 1.90;
      clearF = 1.45;
      clearB = 2.30;
    } else if (y <= 115) {
      clearX = 1.68;
      clearF = 1.55;
      clearB = 1.70;
    } else if (y <= 128) {
      clearX = 1.10;
      clearF = 1.28;
      clearB = 1.32;
    } else if (y <= 145) {
      clearX = 1.00;
      clearF = 1.05;
      clearB = 1.18;
    } else {
      clearX = 1.80;
      clearF = 1.35;
      clearB = 2.00;
    }

    const rxIn = isCollar ? Math.max(8.2, bodyRx + clearX) : bodyRx + clearX;
    const rxOut = rxIn + wall;
    const baseInF = bodyFront + clearF;
    const baseInB = bodyBack + clearB;

    for (let x = Math.floor(-rxOut - 1); x <= Math.ceil(rxOut + 1); x += 1) {
      const dx = x + 0.5;
      const ax = Math.abs(dx);
      const spineW = Math.max(0, 1 - (ax / 21.5) ** 2);
      const chestW = Math.max(0, 1 - (ax / 17.5) ** 2);

      const isMidBelly = y >= 99 && y <= 107;
      // Keep outer Z strictly inside [-14..+14] (<=0.29m, within +7.4% of 0.27m baseline)
      const frontBoost = (y <= 115)
        ? (isMidBelly ? 3.5 : y >= 108 ? 2.45 : 1.5) * spineW
        : (y <= 125 ? 1.5 * chestW : 0);
      const backBoost = (y <= 115)
        ? (y <= 107 ? 2.60 : 2.35) * spineW
        : (y <= 129 ? 2.0 * chestW : y <= 138 ? 1.5 * chestW : 0);

      const inF = Math.min(13.40 - cz, baseInF + frontBoost);
      const outF = Math.min(14.42 - cz, inF + wall);
      const inB = Math.min(13.40 + cz, baseInB + backBoost);
      const outB = Math.min(14.42 + cz, inB + wall);

      for (let z = Math.floor(cz - outB - 1); z <= Math.ceil(cz + outF + 1); z += 1) {
        const dz = z + 0.5 - cz;
        const rInZ = dz >= 0 ? inF : inB;
        const rOutZ = dz >= 0 ? outF : outB;

        const nzO = Math.abs(dz) / rOutZ;
        if (nzO > 1.0) continue;
        const nzI = Math.abs(dz) / rInZ;
        if ((ax / rxOut) ** torsoPow + nzO ** torsoPow > 1.0) continue;
        if ((ax / rxIn) ** torsoPow + nzI ** torsoPow < 1.0) continue;

        // Open front storm-collar notch clearing chin/jaw across all 12 races
        if (isCollar && dz > 1.5 && ax <= 6.8) continue;
        if (y === 145 && dz > 2.5 && ax <= 3.8) continue;
        // Clean armholes & lateral waist arm channels clearing all 12 races + 4 poses
        if (y >= 116 && y <= 145) {
          const armArch = Math.max(0, 1 - Math.abs(y - 131) / 16);
          const zLoArm = -8.5 - armArch * 1.4;
          const zHiArm = 7.0 + armArch * 1.5;
          const maxSideX = y <= 122 ? 15.2 : (y >= 143 ? 13.8 : Math.min(16.2, bodyRx - 2.4));
          if (ax > maxSideX && dz > zLoArm && dz < zHiArm) continue;
        }
        if (y >= 98 && y <= 115 && ax > 15.2 && dz > -7.2 && dz < 3.6) continue;
        // Rear tail-vent notch at hem (y=98) for Tiefling tail clearance
        if (y <= 98 && dz < -6.0 && ax <= 3.5) continue;

        if (isCollar) {
          const innerLip = y === 153;
          stamp(x, y, z, innerLip ? quantTone(x, y, z, sw.lining) : quantTone(x, y, z, sw.ochre), innerLip ? 'silk' : 'fabric', bone);
          continue;
        }

        // Buttoned chest dispatch pocket integrated cleanly on upper left front (+Z, -X)
        if (dz > 5 && y >= 123 && y <= 132 && x >= -11 && x <= -4) {
          const isFlap = y >= 130;
          const isBrass = y === 130 && x === -7;
          stamp(x, y, z, isBrass ? quantTone(x, y, z, sw.brass) : (isFlap ? quantTone(x, y, z, sw.strap) : quantTone(x, y, z, sw.ochre)), isBrass ? 'brass' : 'fabric', bone);
          continue;
        }

        // Diagonal cross-body dispatch satchel strap (right shoulder to left waist)
        const strapDist = Math.abs((y - 122) - dx * 0.88);
        if (strapDist <= 2.2 && !isHem) {
          const isBuckle = dz > 2 && ax <= 2.0 && Math.abs(y - 122) <= 2.3;
          stamp(x, y, z, isBuckle ? quantTone(x, y, z, sw.brass) : quantTone(x, y, z, sw.strap), isBuckle ? 'brass' : 'fabric', bone);
          continue;
        }
        // Center front zipper / storm flap seam
        if (dz > 3 && ax <= 1.2 && !isHem) {
          const isBtn = y % 7 === 0;
          stamp(x, y, z, isBtn ? quantTone(x, y, z, sw.brass) : quantTone(x, y, z, sw.strap), isBtn ? 'brass' : 'fabric', bone);
          continue;
        }
        stamp(x, y, z, isHem ? quantTone(x, y, z, sw.strap) : quantTone(x, y, z, sw.ochre), 'fabric', bone);
      }
    }
  }

  // Tailored 3/4 courier elbow sleeves on upperArm (y=113..139) and forearm (y=105..112)
  for (const sgn of [-1, 1]) {
    const uaBone = sgn < 0 ? 'upperArm.L' : 'upperArm.R';
    const faBone = sgn < 0 ? 'forearm.L' : 'forearm.R';

    for (let y = 113; y <= 139; y += 1) {
      const [, armCxR, armCz, armRx, armFront, armBack] = sampleRings(HERO_ARM_RINGS, y);
      const [, torsoCz, torsoRx, torsoFront, torsoBack] = sampleRings(HERO_TORSO_RINGS, y);
      const cx = armCxR * sgn;
      const cz = armCz;

      const elbowEase = y <= 122 ? (123 - y) * 0.14 : 0;
      const midArmEase = (y >= 124 && y <= 132) ? 0.35 : 0;
      const inRxLatBase = armRx + 1.85 + elbowEase * 0.35;
      const inRxLatRear = armRx + 2.02 + elbowEase + midArmEase;
      const inRxMed = armRx + 1.00;
      const inFront = armFront + 0.90;
      const inBackBase = armBack + 1.65;
      const inBackOuter = armBack + 2.00 + elbowEase * 0.45 + midArmEase * 0.5;
      const wall = 1.02;

      const maxX = Math.max(inRxLatRear, inRxMed) + wall;
      const maxB = inBackOuter + wall;
      for (let z = Math.floor(cz - maxB - 1); z <= Math.ceil(cz + inFront + wall + 1); z += 1) {
        const dz = z + 0.5 - cz;
        const isRear = dz < 0;
        for (let x = Math.floor(cx - maxX - 1); x <= Math.ceil(cx + maxX + 1); x += 1) {
          const dx = x + 0.5 - cx;
          const isOuter = dx * sgn >= 0;
          const rInX = isOuter ? (isRear ? inRxLatRear : inRxLatBase) : inRxMed;
          const rOutX = rInX + wall;
          const rInZ = isRear ? (isOuter ? inBackOuter : inBackBase) : inFront;
          const rOutZ = rInZ + wall;

          const nzO = Math.abs(dz) / rOutZ;
          if (nzO > 1.0) continue;
          const nzI = Math.abs(dz) / rInZ;
          if ((Math.abs(dx) / rOutX) ** armPow + nzO ** armPow > 1.0) continue;
          if ((Math.abs(dx) / rInX) ** armPow + nzI ** armPow < 1.0) continue;

          const worldAbsX = Math.abs(x + 0.5);
          const torsoDz = z + 0.5 - torsoCz;
          const torsoRz = torsoDz >= 0 ? torsoFront : torsoBack;
          if ((worldAbsX / (torsoRx + 2.6)) ** torsoPow + (Math.abs(torsoDz) / (torsoRz + 2.4)) ** torsoPow < 1.0) continue;
          if (dx * sgn < -armRx * 0.35 && worldAbsX < 22.6) continue;
          if (worldAbsX < torsoRx + 2.3 && Math.abs(torsoDz) < torsoRz + 1.6) continue;

          const isShoulderTrim = y >= 137;
          stamp(x, y, z, quantTone(x, y, z, isShoulderTrim ? sw.strap : sw.ochre), 'fabric', uaBone);
        }
      }
    }

    for (let y = 105; y <= 112; y += 1) {
      const [, armCxR, armCz, armRx, armFront, armBack] = sampleRings(HERO_ARM_RINGS, y);
      const tLow = (112 - y) / 7;
      const elbowTop = y >= 110 ? 0.65 : 0;
      const cx = (armCxR + tLow * 0.3) * sgn;
      const cz = armCz + tLow * 0.9;

      const isCuff = y <= 107;
      const cuffPiping = y === 108;
      const inRxLatBase = armRx + 1.95 + elbowTop + tLow * 0.25;
      const inRxLatRear = armRx + 2.15 + elbowTop + tLow * 0.25;
      const inRxMed = armRx + 1.25;
      const inFront = armFront + 1.25 + elbowTop * 0.9 + tLow * 1.1;
      const inBackBase = armBack + 1.80;
      const inBackOuter = armBack + 2.05;
      const wall = isCuff ? 1.10 : 1.02;

      const maxX = Math.max(inRxLatRear, inRxMed) + wall;
      const maxB = inBackOuter + wall;
      for (let z = Math.floor(cz - maxB - 1); z <= Math.ceil(cz + inFront + wall + 1); z += 1) {
        const dz = z + 0.5 - cz;
        const isRear = dz < 0;
        for (let x = Math.floor(cx - maxX - 1); x <= Math.ceil(cx + maxX + 1); x += 1) {
          const dx = x + 0.5 - cx;
          const isOuter = dx * sgn >= 0;
          const rInX = isOuter ? (isRear ? inRxLatRear : inRxLatBase) : inRxMed;
          const rOutX = rInX + wall;
          const rInZ = isRear ? (isOuter ? inBackOuter : inBackBase) : inFront;
          const rOutZ = rInZ + wall;

          const nzO = Math.abs(dz) / rOutZ;
          if (nzO > 1.0) continue;
          const nzI = Math.abs(dz) / rInZ;
          if ((Math.abs(dx) / rOutX) ** armPow + nzO ** armPow > 1.0) continue;
          if ((Math.abs(dx) / rInX) ** armPow + nzI ** armPow < 1.0) continue;
          if (Math.abs(x + 0.5) < 23.5) continue;

          stamp(
            x, y, z,
            isCuff ? quantTone(x, y, z, sw.strap) : (cuffPiping ? quantTone(x, y, z, sw.lining) : quantTone(x, y, z, sw.ochre)),
            cuffPiping ? 'silk' : 'fabric',
            faBone,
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
    wearableParts: [...buckets.entries()].map(([bone, voxels]) => ({ bone, voxels })),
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
