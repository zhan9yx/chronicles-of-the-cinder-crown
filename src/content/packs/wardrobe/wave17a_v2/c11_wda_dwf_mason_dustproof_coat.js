/**
 * @file src/content/packs/wardrobe/wave17a_v2/c11_wda_dwf_mason_dustproof_coat.js
 * Wave-27E Hero Wearable v3 (outer_top, L3): Dwarf Quarry Mason Stand-Collar Dustcoat.
 * Tailored anatomically to `body_cage_8head_v1` superellipse torso (p=2.40) and arm
 * (p=2.25) contours with zero `shoulder.L/R` voxel bricks for 12/17 zero-push fit:
 * heavy slate-grey knee-length stonecutter coat with high stand-up dust collar,
 * concealed iron-studded fly placket, wide timber-tan workman belt with iron buckle,
 * gusseted hip tool pockets holding a chalk stick and flat iron chisel, limestone dust
 * hem gradient, and strapped work sleeves.
 * Zero three imports. Zero U+00B7. Zero emoji. Lazy build export.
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

const COAT_ID = 'c11_wda_dwf_mason_dustproof_coat';
const VOX_SIZE = 0.01;
const SHELL_CLEAR = 0.032;
const COAT_MATS = Object.freeze(['fabric', 'timber', 'iron', 'glaze']);
const PRESERVE_MASK = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);
const RIG_BONES = Object.freeze([
  'spine', 'chest',
  'upperArm.L', 'upperArm.R',
  'forearm.L', 'forearm.R',
]);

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
  requiredBones: RIG_BONES,
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze(['CHEST', 'BACK', 'ABDOMEN', 'UPPER_ARM_L', 'UPPER_ARM_R', 'FOREARM_L', 'FOREARM_R']),
  preserveMask: PRESERVE_MASK,
  declaredOpenings: Object.freeze(['neck', 'armhole.L', 'armhole.R', 'cuff.L', 'cuff.R', 'hem']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

// Exact `body_cage_8head_v1` HeroBody torso/pelvis/thigh/neck profiles (cm):
// [y, cx, cz, halfW, frontDepth, backDepth]
const HERO_TORSO_RINGS = Object.freeze([
  [65, 0, 0.2, 16.5, 7.2, 8.2],
  [74, 0, 0.2, 16.6, 7.6, 8.8],
  [82, 0, 0.1, 16.6, 8.2, 9.4],
  [85, 0, 0.1, 16.4, 8.5, 9.6],
  [89, 0, 0.0, 15.9, 8.4, 9.7],
  [94, 0, -0.1, 17.1, 8.9, 10.0],
  [99, 0, -0.5, 15.4, 9.0, 8.7],
  [104, 0, -0.6, 14.1, 8.6, 7.8],
  [110, 0, -1.0, 14.7, 9.4, 8.1],
  [117, 0, -1.3, 16.5, 10.4, 8.5],
  [126, 0, -1.4, 18.7, 12.1, 9.5],
  [134, 0, -1.5, 19.2, 12.0, 10.0],
  [140, 0, -1.2, 18.6, 10.7, 9.1],
  [144, 0, -1.3, 16.05, 8.8, 7.9],
  [147, 0, -1.5, 10.3, 6.9, 6.0],
  [150, 0, -1.8, 6.05, 4.8, 5.0],
  [152, 0, -1.8, 6.0, 4.8, 5.0],
]);

// Right-side (+X) exact HeroBody arm curves (cm), mirrored cleanly for left (-X)
const HERO_ARM_RINGS = Object.freeze([
  [97, 29.8, 2.9, 2.8, 3.3, 3.2],
  [103, 28.9, 1.4, 3.4, 3.8, 3.7],
  [108, 27.7, -0.3, 4.2, 5.0, 4.4],
  [112, 26.7, -1.4, 4.1, 4.7, 4.7],
  [120, 25.0, -2.1, 4.5, 5.1, 5.3],
  [129, 23.1, -1.9, 5.1, 6.7, 5.5],
  [136, 20.9, -1.3, 5.9, 6.5, 6.3],
  [141, 19.5, -1.1, 5.2, 5.9, 5.6],
  [143, 18.4, -1.5, 3.35, 3.9, 3.9],
]);

function sampleRings(rings, y) {
  const cy = y + 0.5;
  if (cy <= rings[0][0]) return rings[0];
  if (cy >= rings[rings.length - 1][0]) return rings[rings.length - 1];
  let idx = 0;
  while (idx < rings.length - 2 && cy > rings[idx + 1][0]) idx += 1;
  const a = rings[idx];
  const b = rings[idx + 1];
  const t = (cy - a[0]) / Math.max(1e-6, b[0] - a[0]);
  return [
    cy,
    a[1] + (b[1] - a[1]) * t,
    a[2] + (b[2] - a[2]) * t,
    a[3] + (b[3] - a[3]) * t,
    a[4] + (b[4] - a[4]) * t,
    a[5] + (b[5] - a[5]) * t,
  ];
}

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
    hex: {
      canvas: primary,
      canvasLit: scaleLinearHex(primary, 1.12),
      canvasDark: scaleLinearHex(primary, 0.72),
      dust,
      dustLit: scaleLinearHex(dust, 1.12),
      strap: 0x5c4330,
      strapDark: 0x453122,
      iron,
      ironLit: scaleLinearHex(iron, 1.32),
      chalk,
      chalkLit: scaleLinearHex(chalk, 1.05),
    },
  };
}

function canvasWeave(hex, x, y, z, phase = 0) {
  const qx = x & ~1;
  const qy = y & ~1;
  const qz = z & ~1;
  const warp = ((qx * 3 + qz) & 4) === 0 ? 0.96 : 1.03;
  const weft = (qy & 4) === 0 ? 0.96 : 1.02;
  const grain = 1 + 0.05 * Math.sin(qx * 0.44 + qy * 0.29 + phase);
  const block = ((((Math.floor(x / 3) * 73856093) ^ (Math.floor(y / 3) * 19349663) ^ (Math.floor(z / 3) * 83492791)) >>> 0) % 5 - 2) * 0.015;
  return scaleLinearHex(hex, warp * weft * grain + block) & 0xffffff;
}

function masonTorsoEnvelope(y, ax) {
  const [, , cz, bodyRx, bodyFront, bodyBack] = sampleRings(HERO_TORSO_RINGS, y);
  const isLowerSkirt = y <= 84;
  const isHipSkirt = y >= 85 && y <= 98;
  const isBelt = y >= 100 && y <= 104;
  let clearX = 1.12;
  let clearF = 1.3;
  let clearB = 1.35;
  let wall = 1.12;

  if (isLowerSkirt) {
    // Tailored thigh-hugging stonecutter dustcoat skirt clearing slender-elf rear thighs & hanging hands
    const rise = (y - 65) / 19;
    clearX = 2.4 - rise * 0.35;
    clearF = 1.55 + rise * 0.2;
    clearB = 2.15 + rise * 0.15;
    wall = 1.06;
  } else if (isHipSkirt) {
    const drop = (98 - y) / 13;
    clearX = 1.72 + drop * 0.32;
    clearF = 1.15 + drop * 0.25;
    clearB = 1.78 + drop * 0.45;
    wall = 1.08;
  } else if (isBelt) {
    clearX = 1.38;
    clearF = 1.38;
    clearB = 1.44;
    wall = 1.24;
  } else if (y <= 115) {
    clearX = 1.48;
    clearF = 1.38;
    clearB = 1.44;
    wall = 1.1;
  } else if (y <= 128) {
    clearX = 1.08;
    clearF = 1.34;
    clearB = 1.38;
  } else if (y <= 139) {
    clearX = 0.98;
    clearF = 1.04;
    clearB = 1.12;
  } else {
    clearX = 0.98;
    clearF = 1.0;
    clearB = 1.06;
    wall = 1.06;
  }

  const spineW = Math.max(0, 1 - (ax / 20.5) ** 2);
  const chestW = Math.max(0, 1 - (ax / 16.0) ** 2);
  const hipBackW = Math.max(0, 1 - (ax / 28.0) ** 2);
  const rearOuterThigh = isLowerSkirt ? Math.max(0, Math.min(1, (ax - 10) / 8)) * 1.45 : 0;
  const bellyBoostF = isLowerSkirt
    ? 0.55 * spineW
    : y <= 115
      ? (y <= 97 ? 2.15 : y <= 107 ? 3.45 : 2.3) * spineW
      : (y <= 124 ? 1.55 * chestW : 0);
  const backBoostB = isLowerSkirt
    ? (y >= 80 ? 1.85 : 1.05) * hipBackW + rearOuterThigh
    : y <= 115
      ? (y <= 92 ? 4.95 * hipBackW : y <= 97 ? 4.35 * hipBackW : y <= 104 ? 3.5 * spineW : 2.5 * spineW)
      : (y <= 139 ? 1.8 * chestW : 0.65 * chestW);

  const inRx = bodyRx + clearX;
  const inFront = bodyFront + clearF + bellyBoostF;
  const inBack = bodyBack + clearB + backBoostB;
  return {
    cz,
    bodyRx,
    bodyFront,
    bodyBack,
    inRx,
    inFront,
    inBack,
    outRx: inRx + wall,
    outFront: inFront + wall,
    outBack: inBack + wall,
  };
}

function buildMasonVoxels(pal) {
  const hex = pal.hex;
  const map = new Map();
  const put = (x, y, z, color, material, bone, region) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (iy < 65 || iy > 151 || Math.abs(ix) > 39 || iz < -16 || iz > 15) return;
    map.set(`${ix},${iy},${iz}`, {
      x: ix,
      y: iy,
      z: iz,
      color: color & 0xffffff,
      material,
      bone,
      region,
    });
  };

  const torsoPow = 2.4;

  // 1. Torso + knee-length split coat skirt (y=65..145)
  for (let y = 65; y <= 145; y += 1) {
    const env0 = masonTorsoEnvelope(y, 0);
    const isSkirt = y <= 98;
    const isBelt = y >= 100 && y <= 104;
    const isDustHem = y <= 78;
    const isHemEdge = y <= 66;
    const bone = y <= 115 ? 'spine' : 'chest';

    const zLo = Math.floor(env0.cz - env0.outBack - 2);
    const zHi = Math.ceil(env0.cz + env0.outFront + 2);
    const xLo = Math.floor(-env0.outRx - 2);
    const xHi = Math.ceil(env0.outRx + 2);

    for (let z = zLo; z <= zHi; z += 1) {
      const dz = z + 0.5 - env0.cz;
      for (let x = xLo; x <= xHi; x += 1) {
        const dx = x + 0.5;
        const ax = Math.abs(dx);
        const env = masonTorsoEnvelope(y, ax);

        const rOutZ = dz >= 0 ? env.outFront : env.outBack;
        const rInZ = dz >= 0 ? env.inFront : env.inBack;
        const nzO = Math.abs(dz) / rOutZ;
        if (nzO > 1.0) continue;
        const nzI = Math.abs(dz) / rInZ;
        const qO = (ax / env.outRx) ** torsoPow + nzO ** torsoPow;
        if (qO > 1.0) continue;
        const qI = (ax / env.inRx) ** torsoPow + nzI ** torsoPow;
        if (qI < 1.0) continue;

        if (z < -15 || z > 13) continue;

        // Split lower coat vents: side hip vents (y=85..96), front riding split (y<=88), rear tail vent (y<=96)
        if (isSkirt && y >= 85 && y <= 96 && ax > 15.2 && dz > -6.8 && dz < 5.0) continue;
        if (isSkirt && y <= 88 && dz > 3.5 && ax < 3.4 + (88 - y) * 0.12) continue;
        if (isSkirt && y <= 96 && dz < -4.0 && ax < Math.min(5.8, 4.6 + (96 - y) * 0.12)) continue;
        // Keep lower skirt lateral walls clear of hanging hands corridor (z >= -2, ax <= 19.6)
        if (y <= 84 && dz >= -2.5 && ax > 19.6) continue;

        // Open throat notch at collar transition
        if (y >= 142 && dz > 2.0 && ax < 2.2 + (y - 142) * 0.6) continue;
        if (y >= 144 && (dz > 1.2 || (ax < 6.4 && dz > -5.5))) continue;

        // Clean curved armholes & lower ribcage arm channels
        if (y >= 116 && y <= 145) {
          const armArch = Math.max(0, 1 - Math.abs(y - 132) / 15);
          const zLoArm = -6.8 - armArch * 1.4;
          const zHiArm = 5.4 + armArch * 1.4;
          const maxSideX = y <= 122 ? 15.8 : (y >= 143 ? 13.8 : env.bodyRx - 2.6);
          if (ax > maxSideX && dz > zLoArm && dz < zHiArm) continue;
        }
        if (y >= 96 && y <= 115 && ax > 14.8 && dz > -8.6 && dz < 4.5) continue;

        const region = bone === 'spine' ? 'ABDOMEN' : (dz < -1 ? 'BACK' : 'CHEST');
        let base = (y % 5 === 0) ? hex.canvasLit : hex.canvas;
        let mat = 'fabric';

        if (isBelt) {
          const isBuckle = dz > 5.0 && ax <= 3.0;
          const isStud = !isBuckle && y === 102 && Math.abs(x) % 6 === 0 && dz > -4;
          base = isBuckle || isStud ? (ax >= 1.8 || y === 100 || y === 104 ? hex.ironLit : hex.iron) : (y === 100 || y === 104 ? hex.strapDark : hex.strap);
          mat = isBuckle || isStud ? 'iron' : 'timber';
        } else if (dz > 5.0 && ax <= 1.8 && y > 88 && y <= 142) {
          if (y % 7 === 0 || y % 7 === 1) {
            base = hex.ironLit;
            mat = 'iron';
          } else {
            base = hex.canvasDark;
          }
        } else if (isHemEdge) {
          base = hex.strapDark;
          mat = 'timber';
        } else if (isDustHem && ((y - 65) < 5 || (Math.floor((x + 40) / 3) + Math.floor(y / 2)) % 3 === 0)) {
          base = (y - 65) < 4 ? hex.dustLit : hex.dust;
        } else if (dz < -4.5 && ax < 1.2 && y > 105 && y < 144) {
          base = hex.canvasDark;
        } else if (isSkirt && y <= 89 && ax <= 4.8 && (dz > 4 || dz < -4)) {
          base = hex.canvasDark;
        }
        put(x, y, z, canvasWeave(base, x, y, z, y * 0.08), mat, bone, region);
      }
    }
  }

  // 2. High stand-up quarry dust collar (y=144..149, chest/BACK, snug to neck & open front clearing jaw)
  const collarPow = 2.35;
  for (let y = 144; y <= 149; y += 1) {
    const [, , cz, bodyRx, , bodyBack] = sampleRings(HERO_TORSO_RINGS, y);
    const inRx = Math.max(7.2, bodyRx + 1.05);
    const inBack = Math.max(7.4, bodyBack + 1.12);
    const wall = y >= 148 ? 1.25 : 1.4;
    const outRx = inRx + wall;
    const outBack = inBack + wall;
    for (let z = Math.floor(cz - outBack - 1); z <= Math.ceil(cz + 1.5); z += 1) {
      const dz = z + 0.5 - cz;
      // Keep front open below chin/jaw for all 12 races
      if (dz > (y >= 147 ? -0.8 : 0.5) || z < -15) continue;
      for (let x = Math.floor(-outRx - 1); x <= Math.ceil(outRx + 1); x += 1) {
        const ax = Math.abs(x + 0.5);
        if (ax > 11.2) continue;
        const qO = (ax / outRx) ** collarPow + (Math.abs(dz) / outBack) ** collarPow;
        if (qO > 1.0) continue;
        const qI = (ax / inRx) ** collarPow + (Math.abs(dz) / inBack) ** collarPow;
        if (qI < 1.0) continue;
        const isRim = y >= 148;
        put(x, y, z, canvasWeave(isRim ? hex.strap : hex.canvasDark, x, y, z, 0.3), isRim ? 'timber' : 'fabric', 'chest', 'BACK');
      }
    }
  }

  // 3. Gusseted lower hip tool pockets (y=78..92; chalk stick left, flat iron chisel right) seated flush onto front skirt
  for (const sgn of [-1, 1]) {
    for (let y = 78; y <= 92; y += 1) {
      for (let ox = 6; ox <= 13; ox += 1) {
        const ix = sgn < 0 ? -ox - 1 : ox;
        const ax = Math.abs(ix + 0.5);
        const env = masonTorsoEnvelope(y, ax);
        const u = Math.min(0.95, ax / env.outRx);
        const zSurf = Math.round(env.cz + env.outFront * Math.pow(Math.max(0, 1 - u ** torsoPow), 1 / torsoPow));
        const pz = Math.min(13, zSurf + 1);
        const isFlap = y >= 90;
        const isEdge = ox === 6 || ox === 13 || y === 78;
        const base = isFlap ? hex.strap : (isEdge ? hex.canvasDark : hex.canvas);
        const mat = isFlap ? 'timber' : 'fabric';
        put(ix, y, pz, canvasWeave(base, ix, y, pz, 0.2), mat, 'spine', 'ABDOMEN');
        put(ix, y, pz - 1, canvasWeave(hex.canvasDark, ix, y, pz - 1, 0), 'fabric', 'spine', 'ABDOMEN');
      }
    }
    const toolX = sgn < 0 ? -10 : 9;
    for (let y = 86; y <= 98; y += 1) {
      const ax = Math.abs(toolX + 0.5);
      const env = masonTorsoEnvelope(y, ax);
      const u = Math.min(0.95, ax / env.outRx);
      const zSurf = Math.round(env.cz + env.outFront * Math.pow(Math.max(0, 1 - u ** torsoPow), 1 / torsoPow));
      const pz = Math.min(14, zSurf + 2);
      if (sgn < 0) {
        put(toolX, y, pz, canvasWeave(hex.chalkLit, toolX, y, pz, 0.1), 'glaze', 'spine', 'ABDOMEN');
        put(toolX + 1, y, pz, canvasWeave(hex.chalk, toolX + 1, y, pz, 0.1), 'glaze', 'spine', 'ABDOMEN');
        put(toolX, y, pz - 1, canvasWeave(hex.chalk, toolX, y, pz - 1, 0), 'glaze', 'spine', 'ABDOMEN');
      } else {
        put(toolX, y, pz, canvasWeave(hex.ironLit, toolX, y, pz, 0.1), 'iron', 'spine', 'ABDOMEN');
        put(toolX - 1, y, pz, canvasWeave(hex.iron, toolX - 1, y, pz, 0.1), 'iron', 'spine', 'ABDOMEN');
        put(toolX, y, pz - 1, canvasWeave(hex.iron, toolX, y, pz - 1, 0), 'iron', 'spine', 'ABDOMEN');
      }
    }
  }

  // 4. Tailored work-canvas sleeves with strapped timber-tan wrist bands (zero shoulder.L/R bricks)
  const armPow = 2.25;
  for (const sgn of [-1, 1]) {
    const side = sgn < 0 ? 'L' : 'R';
    const uaBone = `upperArm.${side}`;
    const faBone = `forearm.${side}`;
    const uaReg = `UPPER_ARM_${side}`;
    const faReg = `FOREARM_${side}`;

    // Upper-arm work sleeve (y=113..140)
    for (let y = 113; y <= 140; y += 1) {
      const [, armCxR, armCz, armRx, armFront, armBack] = sampleRings(HERO_ARM_RINGS, y);
      const [, , torsoCz, torsoRx, torsoFront, torsoBack] = sampleRings(HERO_TORSO_RINGS, y);
      const cx = armCxR * sgn;
      const cz = armCz;

      const isShoulderPatch = y >= 135;
      const elbowEase = y <= 122 ? (123 - y) * 0.14 : 0;
      const inRxLatBase = armRx + 1.82 + elbowEase * 0.35;
      const inRxLatRear = armRx + 2.22 + elbowEase;
      const inRxMed = armRx + 1.0;
      const inFront = armFront + 0.88;
      const inBackBase = armBack + 1.62;
      const inBackOuter = armBack + 1.98 + elbowEase * 0.45;
      const wall = isShoulderPatch ? 1.18 : 1.08;

      const maxX = Math.max(inRxLatRear, inRxMed) + wall;
      const maxB = inBackOuter + wall;
      const xLo = Math.floor(cx - maxX - 1);
      const xHi = Math.ceil(cx + maxX + 1);
      const zLo = Math.floor(cz - maxB - 1);
      const zHi = Math.ceil(cz + inFront + wall + 1);

      for (let z = zLo; z <= zHi; z += 1) {
        const dz = z + 0.5 - cz;
        const isRear = dz < 0;
        for (let x = xLo; x <= xHi; x += 1) {
          const dx = x + 0.5 - cx;
          const isOuter = dx * sgn >= 0;
          const rInX = isOuter ? (isRear ? inRxLatRear : inRxLatBase) : inRxMed;
          const rOutX = rInX + wall;
          const rInZ = isRear ? (isOuter ? inBackOuter : inBackBase) : inFront;
          const rOutZ = rInZ + wall;
          const nzO = Math.abs(dz) / rOutZ;
          if (nzO > 1.0) continue;
          const nzI = Math.abs(dz) / rInZ;
          const qO = (Math.abs(dx) / rOutX) ** armPow + nzO ** armPow;
          if (qO > 1.0) continue;
          const qI = (Math.abs(dx) / rInX) ** armPow + nzI ** armPow;
          if (qI < 1.0) continue;

          // Keep medial sleeve clear of torso ribcage/axilla
          const worldAbsX = Math.abs(x + 0.5);
          const torsoDz = z + 0.5 - torsoCz;
          const torsoRz = torsoDz >= 0 ? torsoFront : torsoBack;
          if ((worldAbsX / (torsoRx + 2.5)) ** torsoPow + (Math.abs(torsoDz) / (torsoRz + 2.3)) ** torsoPow < 1.0) continue;
          if (dx * sgn < -armRx * 0.4 && worldAbsX < 21.8) continue;
          if (worldAbsX < torsoRx + 2.2 && Math.abs(torsoDz) < torsoRz + 1.5) continue;

          const isElbowGuard = y >= 114 && y <= 119 && dz < 0.2 && dx * sgn > -1.0;
          const mat = isElbowGuard ? 'timber' : 'fabric';
          const base = isElbowGuard ? hex.strap : (isShoulderPatch ? hex.canvasDark : (y % 4 === 0 ? hex.canvasLit : hex.canvas));
          put(x, y, z, canvasWeave(base, x, y, z, sgn * 0.4), mat, uaBone, uaReg);
        }
      }
    }

    // Forearm work sleeve with strapped cuff bands (y=106..112)
    for (let y = 106; y <= 112; y += 1) {
      const [, armCxR, armCz, armRx, armFront, armBack] = sampleRings(HERO_ARM_RINGS, y);
      const cx = armCxR * sgn;
      const cz = armCz;
      const tLow = (112 - y) / 6;

      const isCuffStrap = y === 107 || y === 108;
      const isCuff = y <= 106;
      const npcAntSweep = tLow * tLow * 0.9 + tLow * 0.7;
      const inRxLatBase = armRx + (isCuff ? 1.92 : 1.78) + (y >= 109 ? 0.45 : 0);
      const inRxLatRear = armRx + (isCuff ? 2.1 : 1.96) + (y >= 109 ? 0.42 : 0);
      const inRxMed = armRx + 1.06;
      const inFront = armFront + (y >= 109 ? 2.05 : 1.28) + npcAntSweep;
      const inBackBase = armBack + 1.65;
      const inBackOuter = armBack + (y >= 109 ? 2.15 : 1.92);
      const wall = isCuffStrap ? 1.28 : 1.1;

      const maxX = Math.max(inRxLatRear, inRxMed) + wall;
      const maxB = inBackOuter + wall;
      const xLo = Math.floor(cx - maxX - 1);
      const xHi = Math.ceil(cx + maxX + 1);
      const zLo = Math.floor(cz - maxB - 1);
      const zHi = Math.ceil(cz + inFront + wall + 1);

      for (let z = zLo; z <= zHi; z += 1) {
        const dz = z + 0.5 - cz;
        const isRear = dz < 0;
        for (let x = xLo; x <= xHi; x += 1) {
          const dx = x + 0.5 - cx;
          const isOuter = dx * sgn >= 0;
          const rInX = isOuter ? (isRear ? inRxLatRear : inRxLatBase) : inRxMed;
          const rOutX = rInX + wall;
          const rInZ = isRear ? (isOuter ? inBackOuter : inBackBase) : inFront;
          const rOutZ = rInZ + wall;
          const nzO = Math.abs(dz) / rOutZ;
          if (nzO > 1.0) continue;
          const nzI = Math.abs(dz) / rInZ;
          const qO = (Math.abs(dx) / rOutX) ** armPow + nzO ** armPow;
          if (qO > 1.0) continue;
          const qI = (Math.abs(dx) / rInX) ** armPow + nzI ** armPow;
          if (qI < 1.0) continue;

          if (Math.abs(x + 0.5) < 23.0 && dx * sgn < -armRx * 0.25) continue;

          let mat = 'fabric';
          let base = hex.canvas;
          if (isCuffStrap) {
            const isBuckle = isOuter && Math.abs(dz) < 1.2;
            mat = isBuckle ? 'iron' : 'timber';
            base = isBuckle ? hex.ironLit : hex.strap;
          } else if (isCuff) {
            base = hex.canvasDark;
          }
          put(x, y, z, canvasWeave(base, x, y, z, sgn * 0.7), mat, faBone, faReg);
        }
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
    wearableParts: RIG_BONES
      .filter((b) => byBone.has(b) && byBone.get(b).length > 0)
      .map((bone) => ({ bone, voxels: byBone.get(bone) })),
  };
}

function makeGridFromVoxels(voxels, lodLevel) {
  const step = lodLevel >= 1 ? 2 : 1;
  let minX = Infinity, maxX = -Infinity;
  let minY = Infinity, maxY = -Infinity;
  let minZ = Infinity, maxZ = -Infinity;
  const dedup = new Map();
  for (const v of voxels) {
    const x = step > 1 ? Math.floor(v.x / step) : v.x;
    const y = step > 1 ? Math.floor(v.y / step) : v.y;
    const z = step > 1 ? Math.floor(v.z / step) : v.z;
    const key = `${x},${y},${z}`;
    if (dedup.has(key)) continue;
    dedup.set(key, { x, y, z, color: v.color, material: v.material });
    if (x < minX) minX = x;
    if (x > maxX) maxX = x;
    if (y < minY) minY = y;
    if (y > maxY) maxY = y;
    if (z < minZ) minZ = z;
    if (z > maxZ) maxZ = z;
  }
  const g = new VoxelCraftGrid(
    Math.max(4, maxX - minX + 3),
    Math.max(4, maxY - minY + 3),
    Math.max(4, maxZ - minZ + 3),
    { voxelSizeMeters: VOX_SIZE * step, materialKeys: COAT_MATS },
  );
  const matIndex = new Map(COAT_MATS.map((m, i) => [m, i + 1]));
  for (const v of dedup.values()) {
    g.set(
      v.x - minX + 1,
      v.y - minY + 1,
      v.z - minZ + 1,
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
