/**
 * @file src/content/packs/wardrobe/wave17a_v2/c11_wda_dwf_miner_buckle_jacket.js
 * Wave-27E Hero Wearable v3 (outer_top, L3): Dwarf Copper-Buckled Tunnel Miner Jacket.
 * Tailored anatomically to `body_cage_8head_v1` superellipse torso (p=2.40) and arm
 * (p=2.25) contours with zero `shoulder.L/R` voxel bricks for 12/17 zero-push fit:
 * waist-length brown-canvas jacket with charcoal fur rock-guard shoulder pads studded
 * with iron rivets, three bold horizontal leather straps with oversized brass buckles,
 * left-chest brass lantern hook ring, charcoal fur neck roll, and rolled-cuff sleeves.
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

const JACKET_SLUG = 'c11_wda_dwf_miner_buckle_jacket';
const SCALE_M = 0.01;
const OFFSET_M = 0.032;
const JACKET_MATERIALS = Object.freeze(['fabric', 'fur', 'brass', 'iron']);
const UNCOVERED_ZONES = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);
const RIG_BONES = Object.freeze([
  'spine', 'chest',
  'upperArm.L', 'upperArm.R',
  'forearm.L', 'forearm.R',
]);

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
  requiredBones: RIG_BONES,
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze(['CHEST', 'BACK', 'ABDOMEN', 'UPPER_ARM_L', 'UPPER_ARM_R', 'FOREARM_L', 'FOREARM_R']),
  preserveMask: UNCOVERED_ZONES,
  declaredOpenings: Object.freeze(['neck', 'armhole.L', 'armhole.R', 'cuff.L', 'cuff.R', 'hem']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

// Exact `body_cage_8head_v1` HeroBody torso/pelvis/neck profiles (cm):
// [y, cx, cz, halfW, frontDepth, backDepth]
const HERO_TORSO_RINGS = Object.freeze([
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
    hex: {
      canvas: brown,
      canvasLit: scaleLinearHex(brown, 1.14),
      canvasDark: scaleLinearHex(brown, 0.76),
      padFur: charcoal,
      padLit: scaleLinearHex(charcoal, 1.18),
      padDark: scaleLinearHex(charcoal, 0.78),
      strap: 0x362217,
      strapLit: 0x462d1f,
      brass,
      brassBright: scaleLinearHex(brass, 1.18),
      brassDeep: scaleLinearHex(brass, 0.76),
      iron,
      ironEdge: scaleLinearHex(iron, 1.35),
      ironDark: scaleLinearHex(iron, 0.75),
    },
  };
}

function canvasTone(hex, x, y, z, phase = 0) {
  const warp = ((x * 3 + z) & 3) === 0 ? 0.95 : 1.03;
  const weft = (y & 3) === 0 ? 0.96 : 1.02;
  const grain = 1 + 0.055 * Math.sin(x * 0.48 + y * 0.32 + phase);
  const block = ((((Math.floor(x / 2) * 73856093) ^ (Math.floor(y / 2) * 19349663) ^ (Math.floor(z / 2) * 83492791)) >>> 0) % 5 - 2) * 0.016;
  return scaleLinearHex(hex, warp * weft * grain + block) & 0xffffff;
}

function minerTorsoEnvelope(y, ax) {
  const [, , cz, bodyRx, bodyFront, bodyBack] = sampleRings(HERO_TORSO_RINGS, y);
  const isHem = y <= 98;
  let clearX = 1.12;
  let clearF = 1.3;
  let clearB = 1.35;
  let wall = 1.1;

  if (isHem) {
    const drop = (98 - y) / 9;
    clearX = 1.72 + drop * 0.42;
    clearF = 1.2 + drop * 0.14;
    clearB = 1.88 + drop * 0.52;
    wall = 1.08;
  } else if (y <= 104) {
    clearX = 1.4;
    clearF = 1.44;
    clearB = 1.48;
    wall = 1.14;
  } else if (y <= 115) {
    clearX = 1.48;
    clearF = 1.42;
    clearB = 1.48;
    wall = 1.1;
  } else if (y <= 128) {
    clearX = 1.08;
    clearF = 1.36;
    clearB = 1.4;
  } else if (y <= 139) {
    clearX = 0.98;
    clearF = 1.06;
    clearB = 1.14;
  } else {
    clearX = 0.98;
    clearF = 1.0;
    clearB = 1.08;
    wall = 1.06;
  }

  const spineW = Math.max(0, 1 - (ax / 19.0) ** 2);
  const chestW = Math.max(0, 1 - (ax / 16.0) ** 2);
  const hipBackW = Math.max(0, 1 - (ax / 24.0) ** 2);
  const bellyBoostF = y <= 115
    ? (y <= 97 ? 2.55 : y <= 107 ? 3.55 : 2.35) * spineW
    : (y <= 124 ? 1.55 * chestW : 0);
  const backBoostB = y <= 115
    ? (y <= 95 ? 5.1 * hipBackW : y <= 104 ? 3.25 * spineW : 2.45 * spineW)
    : (y <= 139 ? 1.85 * chestW : 0.65 * chestW);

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

function sculptMinerBody(store, colors) {
  const hex = colors.hex;
  const put = (x, y, z, color, material, bone, region) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (iy < 89 || iy > 148 || Math.abs(ix) > 38 || iz < -15 || iz > 14) return;
    store.set(`${ix},${iy},${iz}`, {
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
  for (let y = 89; y <= 145; y += 1) {
    const env0 = minerTorsoEnvelope(y, 0);
    const isHem = y <= 98;
    const isHemTrim = y <= 91;
    const isStrapRow = (
      (y >= 106 && y <= 108) ||
      (y >= 118 && y <= 120) ||
      (y >= 130 && y <= 132)
    );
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
        const env = minerTorsoEnvelope(y, ax);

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

        // Clean hem vents clearing hips, hanging hands, & tiefling tail
        if (isHem && y <= 96 && ax > 15.2 && dz > -6.8 && dz < 5.0) continue;
        if (isHem && y <= 95 && dz > 3.5 && ax < 4.4 + (95 - y) * 0.22) continue;
        if (isHem && y <= 96 && dz < -4.0 && ax < 4.6 + (96 - y) * 0.14) continue;

        // Open throat notch at collar top
        if (y >= 139 && dz > 2.0 && ax < 1.8 + (y - 139) * 0.65) continue;
        if (y >= 144 && (dz > 1.0 || (ax < 6.4 && dz > -5.5))) continue;

        // Clean elliptical armholes & lower ribcage arm-channel openings
        if (y >= 116 && y <= 145) {
          const armArch = Math.max(0, 1 - Math.abs(y - 132) / 15);
          const zLoArm = -6.8 - armArch * 1.4;
          const zHiArm = 5.4 + armArch * 1.4;
          const maxSideX = y <= 122 ? 15.8 : (y >= 143 ? 13.8 : env.bodyRx - 2.6);
          if (ax > maxSideX && dz > zLoArm && dz < zHiArm) continue;
        }
        if (y >= 96 && y <= 115 && ax > 14.8 && dz > -8.6 && dz < 4.5) continue;

        const region = bone === 'spine' ? 'ABDOMEN' : (dz < -1 ? 'BACK' : 'CHEST');
        const isYokeGuard = y >= 140 && y <= 144 && ax >= 8.5 && ax <= 14.2 && dz < 3.5;

        let base = hex.canvas;
        let mat = 'fabric';

        if (isYokeGuard) {
          const isRivet = y === 142 && (Math.abs(ax - 10.5) < 0.8 || Math.abs(ax - 13.2) < 0.8) && (Math.abs(dz + 3) < 1.2 || Math.abs(dz - 1) < 1.2);
          base = isRivet ? hex.ironEdge : (y === 140 ? hex.padDark : hex.padFur);
          mat = isRivet ? 'iron' : 'fur';
        } else if (isHemTrim) {
          base = y === 89 ? hex.strap : hex.strapLit;
          mat = 'fabric';
        } else if (isStrapRow && dz > 4.2 && ax <= 13.5) {
          if (ax <= 2.8) {
            const isFrame = y === 106 || y === 108 || y === 118 || y === 120 || y === 130 || y === 132 || ax >= 1.8 || ax < 0.8;
            base = isFrame ? hex.brassBright : hex.brassDeep;
            mat = 'brass';
          } else {
            const isStud = Math.abs(ax - 8.5) < 0.8 && (y === 107 || y === 119 || y === 131);
            base = isStud ? hex.ironEdge : hex.strap;
            mat = isStud ? 'iron' : 'fabric';
          }
        } else if (dz > 5.0 && ax <= 1.2 && !isStrapRow) {
          base = hex.canvasDark;
        } else if (y >= 134 && dz < -4.5 && (Math.floor((x + 20) / 4) % 2 === 0)) {
          base = hex.canvasDark;
        } else if (y % 5 === 0) {
          base = hex.canvasLit;
        }
        put(x, y, z, canvasTone(base, x, y, z, y * 0.1), mat, bone, region);
      }
    }
  }

  // Ribbed charcoal fur neck roll arching behind neck & collarbones (y=144..148, chest/BACK)
  const collarPow = 2.35;
  for (let y = 144; y <= 148; y += 1) {
    const [, , cz, bodyRx, , bodyBack] = sampleRings(HERO_TORSO_RINGS, y);
    const inRx = bodyRx + 1.05;
    const inBack = bodyBack + 1.12;
    const wall = y === 148 ? 1.25 : 1.5;
    const outRx = inRx + wall;
    const outBack = inBack + wall;
    for (let z = Math.floor(cz - outBack - 1); z <= Math.ceil(cz - 1.0); z += 1) {
      const dz = z + 0.5 - cz;
      if (dz > -1.5 || z < -15) continue;
      for (let x = Math.floor(-outRx - 1); x <= Math.ceil(outRx + 1); x += 1) {
        const ax = Math.abs(x + 0.5);
        if (ax > 11.2) continue;
        const qO = (ax / outRx) ** collarPow + (Math.abs(dz) / outBack) ** collarPow;
        if (qO > 1.0) continue;
        const qI = (ax / inRx) ** collarPow + (Math.abs(dz) / inBack) ** collarPow;
        if (qI < 1.0) continue;
        const rib = (x & 1) === 0 ? hex.padLit : hex.padFur;
        put(x, y, z, canvasTone(rib, x, y, z, 0.3), 'fur', 'chest', 'BACK');
      }
    }
  }

  // Brass lantern hook ring mounted conformally on left chest (6-connected, z <= 14)
  const hookX = -8;
  const hookY = 125;
  const envHook = minerTorsoEnvelope(hookY, Math.abs(hookX + 0.5));
  const uHook = Math.min(0.95, Math.abs(hookX + 0.5) / envHook.outRx);
  const zSurf = Math.round(envHook.cz + envHook.outFront * Math.pow(Math.max(0, 1 - uHook ** torsoPow), 1 / torsoPow));
  const hookZ = Math.min(14, zSurf + 1);
  for (let dx = -2; dx <= 2; dx += 1) {
    for (let dy = -2; dy <= 2; dy += 1) {
      const onBorder = Math.abs(dx) === 2 || Math.abs(dy) === 2;
      if (!onBorder) continue;
      const isCorner = Math.abs(dx) === 2 && Math.abs(dy) === 2;
      if (isCorner) {
        const cx = dx > 0 ? 1 : -1;
        const cy = dy > 0 ? 1 : -1;
        put(hookX + cx, hookY + cy, hookZ, canvasTone(hex.brassDeep, hookX + cx, hookY + cy, hookZ, 0.2), 'brass', 'chest', 'CHEST');
        continue;
      }
      put(hookX + dx, hookY + dy, hookZ, canvasTone(hex.brassBright, hookX + dx, hookY + dy, hookZ, 0.2), 'brass', 'chest', 'CHEST');
    }
  }
  put(hookX, hookY + 2, hookZ - 1, canvasTone(hex.brassDeep, hookX, hookY + 2, hookZ - 1, 0), 'brass', 'chest', 'CHEST');
  put(hookX, hookY + 2, hookZ - 2, canvasTone(hex.brassDeep, hookX, hookY + 2, hookZ - 2, 0), 'brass', 'chest', 'CHEST');
}

function sculptMinerSleeves(store, colors) {
  const hex = colors.hex;
  const put = (x, y, z, color, material, bone, region) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (iy < 104 || iy > 142 || Math.abs(ix) > 38) return;
    store.set(`${ix},${iy},${iz}`, {
      x: ix,
      y: iy,
      z: iz,
      color: color & 0xffffff,
      material,
      bone,
      region,
    });
  };

  const armPow = 2.25;
  const torsoPow = 2.4;

  for (const sgn of [-1, 1]) {
    const side = sgn < 0 ? 'L' : 'R';
    const uaBone = `upperArm.${side}`;
    const faBone = `forearm.${side}`;
    const uaReg = `UPPER_ARM_${side}`;
    const faReg = `FOREARM_${side}`;

    // 1. Upper-arm rugged canvas sleeve (y=113..140) with riveted charcoal fur rock-guard shoulder pad (y=133..140)
    for (let y = 113; y <= 140; y += 1) {
      const [, armCxR, armCz, armRx, armFront, armBack] = sampleRings(HERO_ARM_RINGS, y);
      const [, , torsoCz, torsoRx, torsoFront, torsoBack] = sampleRings(HERO_TORSO_RINGS, y);
      const cx = armCxR * sgn;
      const cz = armCz;

      const isRockGuard = y >= 133;
      const elbowEase = y <= 122 ? (123 - y) * 0.14 : 0;
      const inRxLatBase = armRx + 1.82 + elbowEase * 0.35;
      const inRxLatRear = armRx + 2.22 + elbowEase;
      const inRxMed = armRx + 1.0;
      const inFront = armFront + 0.88;
      const inBackBase = armBack + 1.62;
      const inBackOuter = armBack + 1.98 + elbowEase * 0.45;
      const wall = isRockGuard ? 1.32 : 1.08;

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

          // Keep medial sleeve strictly clear of torso ribcage/axilla across narrow & compact races
          const worldAbsX = Math.abs(x + 0.5);
          const torsoDz = z + 0.5 - torsoCz;
          const torsoRz = torsoDz >= 0 ? torsoFront : torsoBack;
          if ((worldAbsX / (torsoRx + 2.5)) ** torsoPow + (Math.abs(torsoDz) / (torsoRz + 2.3)) ** torsoPow < 1.0) continue;
          if (dx * sgn < -armRx * 0.4 && worldAbsX < 21.8) continue;
          if (worldAbsX < torsoRx + 2.2 && Math.abs(torsoDz) < torsoRz + 1.5) continue;

          let mat = 'fabric';
          let base = (y % 4 === 0) ? hex.canvasLit : hex.canvas;
          if (isRockGuard) {
            const isRivet = (y === 135 || y === 138) && isOuter && (Math.abs(dz + 2.5) < 1.1 || Math.abs(dz - 2.0) < 1.1);
            const isRim = y === 133;
            mat = isRivet ? 'iron' : (isRim ? 'brass' : 'fur');
            base = isRivet ? hex.ironEdge : (isRim ? hex.brass : (y >= 138 ? hex.padLit : hex.padFur));
          } else if (y >= 114 && y <= 119 && dz < 0.2 && dx * sgn > -1.0) {
            // Reinforced elbow canvas patch
            mat = 'fur';
            base = hex.padDark;
          }
          put(x, y, z, canvasTone(base, x, y, z, sgn * 0.4), mat, uaBone, uaReg);
        }
      }
    }

    // 2. Forearm work sleeve with thick rolled charcoal-fur cuffs & leather strap band (y=104..112)
    for (let y = 104; y <= 112; y += 1) {
      const [, armCxR, armCz, armRx, armFront, armBack] = sampleRings(HERO_ARM_RINGS, y);
      const cx = armCxR * sgn;
      const cz = armCz;
      const tLow = (112 - y) / 8;

      const isRolledCuff = y <= 107;
      const isStrapBand = y === 108;
      const npcAntSweep = tLow * tLow * 1.1 + tLow * 0.9;
      const inRxLatBase = armRx + (isRolledCuff ? 1.92 : 1.78) + (y >= 109 ? 0.45 : 0);
      const inRxLatRear = armRx + (isRolledCuff ? 2.1 : 1.96) + (y >= 109 ? 0.42 : 0);
      const inRxMed = armRx + 1.06;
      const inFront = armFront + (y >= 109 ? 2.05 : 1.22) + npcAntSweep;
      const inBackBase = armBack + 1.65;
      const inBackOuter = armBack + (y >= 109 ? 2.15 : 1.92);
      const wall = isRolledCuff ? 1.28 : 1.08;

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

          // Keep medial forearm clear of hips/waist on compact races (halfling/gnome)
          if (Math.abs(x + 0.5) < 23.0 && dx * sgn < -armRx * 0.25) continue;

          let mat = 'fabric';
          let base = hex.canvas;
          if (isRolledCuff) {
            mat = 'fur';
            base = y === 104 || y === 107 ? hex.padDark : hex.padFur;
          } else if (isStrapBand) {
            const isBuckle = isOuter && Math.abs(dz) < 1.3;
            mat = isBuckle ? 'brass' : 'fabric';
            base = isBuckle ? hex.brassBright : hex.strap;
          }
          put(x, y, z, canvasTone(base, x, y, z, sgn * 0.7), mat, faBone, faReg);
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
    wearableParts: RIG_BONES
      .filter((b) => buckets.has(b) && buckets.get(b).length > 0)
      .map((bone) => ({ bone, voxels: buckets.get(bone) })),
  };
}

function rasterizeGrid(voxels, lodLevel) {
  const div = lodLevel >= 1 ? 2 : 1;
  let minX = Infinity, maxX = -Infinity;
  let minY = Infinity, maxY = -Infinity;
  let minZ = Infinity, maxZ = -Infinity;
  const dedup = new Map();
  for (const v of voxels) {
    const x = div > 1 ? Math.floor(v.x / div) : v.x;
    const y = div > 1 ? Math.floor(v.y / div) : v.y;
    const z = div > 1 ? Math.floor(v.z / div) : v.z;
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
  const vg = new VoxelCraftGrid(
    Math.max(4, maxX - minX + 3),
    Math.max(4, maxY - minY + 3),
    Math.max(4, maxZ - minZ + 3),
    { voxelSizeMeters: SCALE_M * div, materialKeys: JACKET_MATERIALS },
  );
  const lookup = { fabric: 1, fur: 2, brass: 3, iron: 4 };
  for (const v of dedup.values()) {
    vg.set(
      v.x - minX + 1,
      v.y - minY + 1,
      v.z - minZ + 1,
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
