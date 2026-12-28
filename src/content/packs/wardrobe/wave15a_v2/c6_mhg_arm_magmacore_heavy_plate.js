/**
 * @file src/content/packs/wardrobe/wave15a_v2/c6_mhg_arm_magmacore_heavy_plate.js
 * Wave-27A Hero V3 Upper Outfit (outer_top, L3): Magmacore Heavy Plate.
 * Tailored anatomically to `body_cage_8head_v1` superellipse torso (p=2.40) and arm
 * (p=2.25) contours with zero `shoulder.L/R` voxel bricks for 12/17 zero-push fit:
 * volcanic basalt bastion cuirass with glowing molten magma fissure network, central
 * caldera furnace-core medallion ringed in brass, charcoal fabric-lined collar,
 * stepped caldera deltoid pauldrons, laminated upper-arm plates, and ember-vented
 * basalt vambraces.
 * Zero three imports. Zero U+00B7/emoji. Lazy build export.
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, scaleLinearHex, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const ITEM_ID = 'c6_mhg_arm_magmacore_heavy_plate';
const VOXEL_M = 0.01;
const MAT_KEYS = Object.freeze(['forged_metal', 'emissive_rune', 'brass', 'fabric']);
const TARGET_BONES = Object.freeze([
  'spine', 'chest',
  'upperArm.L', 'upperArm.R',
  'forearm.L', 'forearm.R',
]);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: ITEM_ID,
  entryId: ITEM_ID,
  label: 'Magmacore Heavy Plate',
  labelZh: '熔核重型板甲',
  hostSlot: 'upper_outfit',
  slot: 'upper_outfit',
  mountSlot: 'outer_top',
  mountSlots: Object.freeze(['outer_top']),
  layer: 3,
  layerToken: 'L3',
  shellOffsetMeters: 0.03,
  clearanceM: 0.03,
  optTier: 'G-OPT1',
  rigSchema: 'voxel_v3_wearable',
  cageId: 'body_cage_8head_v1',
  hasSplitSkirt: false,
  hasDynamicCloth: false,
  voxelSizeMeters: VOXEL_M,
  materialId: 'forged_metal',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: TARGET_BONES,
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze(['ABDOMEN', 'CHEST', 'BACK', 'UPPER_ARM_L', 'UPPER_ARM_R', 'FOREARM_L', 'FOREARM_R']),
  occludesBodyRegions: Object.freeze([]),
  preserveMask: Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']),
  declaredOpenings: Object.freeze(['neck', 'armhole.L', 'armhole.R', 'cuff.L', 'cuff.R', 'hem']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/weapons_tools/mh_monster_forged_gear/armorSpecs.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

// Exact `body_cage_8head_v1` HeroBody torso/pelvis/neck profiles (cm):
// [y, cx, cz, halfW, frontDepth, backDepth]
const HERO_TORSO_RINGS = Object.freeze([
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

function resolveMagmaTones(opts) {
  const dp = opts?.dyePalette && typeof opts.dyePalette === 'object' ? opts.dyePalette : {};
  const primary = normalizeHexNumber(dp.primary, 0x2b2427);
  const secondary = normalizeHexNumber(dp.secondary, 0x52474a);
  const accent = normalizeHexNumber(dp.accent, 0xf25c16);
  const metal = normalizeHexNumber(dp.metal, 0xb8893c);
  return {
    dye: {
      primary: hexNumberToString(primary),
      secondary: hexNumberToString(secondary),
      accent: hexNumberToString(accent),
      metal: hexNumberToString(metal),
    },
    basaltDeep: scaleLinearHex(primary, 0.72),
    basaltMid: primary,
    basaltEdge: scaleLinearHex(primary, 1.32),
    slagDark: scaleLinearHex(secondary, 0.84),
    slagMid: secondary,
    slagLit: scaleLinearHex(secondary, 1.28),
    brassDark: scaleLinearHex(metal, 0.74),
    brassMid: metal,
    brassLit: scaleLinearHex(metal, 1.18),
    lavaDeep: 0xc93412,
    lavaMid: accent,
    lavaHot: 0xffa62b,
    lavaCore: 0xffd970,
    liningDark: 0x291c1a,
    liningMid: 0x3d2925,
  };
}

function basaltTone(hex, x, y, z, phase = 0) {
  const facet = ((x * 3 + y + z) & 3) === 0 ? 0.93 : 1.04;
  const seam = ((y + x) & 3) === 0 ? 0.96 : 1.03;
  const grain = 1 + 0.06 * Math.sin(x * 0.57 + y * 0.37 + z * 0.29 + phase);
  const block = ((((x * 73856093) ^ (y * 19349663) ^ (z * 83492791)) >>> 0) % 7 - 3) * 0.015;
  return scaleLinearHex(hex, facet * seam * grain + block) & 0xffffff;
}

function plateTorsoEnvelope(y, ax) {
  const [, , cz, bodyRx, bodyFront, bodyBack] = sampleRings(HERO_TORSO_RINGS, y);
  const isFauld = y <= 98;
  const isBelt = y >= 99 && y <= 103;
  let clearX = 1.12;
  let clearF = 1.3;
  let clearB = 1.34;
  let wall = 1.12;

  if (isFauld) {
    const drop = (98 - y) / 8;
    clearX = 1.68 + drop * 0.3;
    clearF = 1.18 + drop * 0.14;
    clearB = 1.75 + drop * 0.35;
    wall = 1.1;
  } else if (isBelt) {
    clearX = 1.4;
    clearF = 1.42;
    clearB = 1.46;
    wall = 1.24;
  } else if (y <= 115) {
    clearX = 1.48;
    clearF = 1.38;
    clearB = 1.44;
    wall = 1.12;
  } else if (y <= 128) {
    clearX = 1.08;
    clearF = 1.34;
    clearB = 1.38;
    wall = 1.12;
  } else if (y <= 139) {
    clearX = 0.98;
    clearF = 1.04;
    clearB = 1.12;
    wall = 1.12;
  } else {
    clearX = 0.96;
    clearF = 1.0;
    clearB = 1.06;
    wall = 1.08;
  }

  const spineW = Math.max(0, 1 - (ax / 20.5) ** 2);
  const chestW = Math.max(0, 1 - (ax / 16.0) ** 2);
  const hipBackW = Math.max(0, 1 - (ax / 24.5) ** 2);
  const bellyBoostF = y <= 115
    ? (y <= 97 ? 2.25 : y <= 107 ? 3.5 : 2.3) * spineW
    : (y <= 124 ? 1.55 * chestW : 0);
  const backBoostB = y <= 115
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

function isMagmaCrack(dx, y, dz) {
  if (dz > 4.5 && y >= 119 && y <= 141) {
    const diagA = Math.abs(Math.abs(dx) - (y - 129) * 0.85);
    const diagB = Math.abs(Math.abs(dx) - (136 - y) * 0.72 - 3);
    if (diagA < 1.1 && Math.abs(dx) <= 13) return true;
    if (diagB < 0.95 && y >= 120 && y <= 133 && Math.abs(dx) >= 4 && Math.abs(dx) <= 14.5) return true;
  }
  if (dz < -4.5 && y >= 103 && y <= 142) {
    if (Math.abs(dx) <= 1.1 && y % 2 !== 0) return true;
    const rib = Math.abs(Math.abs(dx) - (y - 118) * 0.65);
    if (y >= 119 && y <= 139 && rib < 1.0 && Math.abs(dx) >= 3 && Math.abs(dx) <= 12) return true;
  }
  return false;
}

function createVoxelLedger() {
  const byCoord = new Map();
  const put = (x, y, z, color, material, bone, region) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (iy < 90 || iy > 148 || Math.abs(ix) > 38 || iz < -15 || iz > 14) return;
    byCoord.set(`${ix},${iy},${iz}`, { x: ix, y: iy, z: iz, color: color & 0xffffff, material, bone, region });
  };
  const list = () => [...byCoord.values()];
  return { put, list };
}

function buildMagmaTorso(ledger, tones) {
  const torsoPow = 2.4;

  // 1. Armored fauld, segmented abdominal plates, furnace belt & faceted basalt cuirass (y=90..145)
  for (let y = 90; y <= 145; y += 1) {
    const env0 = plateTorsoEnvelope(y, 0);
    const isFauld = y <= 98;
    const isBelt = y >= 99 && y <= 103;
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
        const env = plateTorsoEnvelope(y, ax);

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

        // Articulated fauld splits clearing thighs, hanging hands, & tiefling tail
        if (isFauld && y <= 96 && ax > 15.2 && dz > -6.8 && dz < 5.0) continue;
        if (isFauld && y <= 95 && dz > 3.5 && ax < 4.4 + (95 - y) * 0.24) continue;
        if (isFauld && y <= 96 && dz < -4.0 && ax < 4.6 + (96 - y) * 0.14) continue;

        // Open gorget throat arch
        if (y >= 139 && dz > 2.0 && ax < 2.4 + (y - 139) * 0.72) continue;
        if (y >= 144 && (dz > 1.0 || (ax < 6.4 && dz > -5.5))) continue;

        // Crisp elliptical armholes & lower ribcage arm channels
        if (y >= 116 && y <= 145) {
          const armArch = Math.max(0, 1 - Math.abs(y - 132) / 15);
          const zLoArm = -6.8 - armArch * 1.4;
          const zHiArm = 5.4 + armArch * 1.4;
          const maxSideX = y <= 122 ? 15.8 : (y >= 143 ? 13.8 : env.bodyRx - 2.6);
          if (ax > maxSideX && dz > zLoArm && dz < zHiArm) continue;
        }
        if (y >= 96 && y <= 115 && ax > 14.8 && dz > -8.6 && dz < 4.5) continue;

        const region = bone === 'spine' ? 'ABDOMEN' : (dz < -1 ? 'BACK' : 'CHEST');

        if (isFauld) {
          const isTrim = y === 90 || y === 98;
          const isRivet = y === 94 && (Math.abs(ax - 6.5) < 0.8 || Math.abs(ax - 12.5) < 0.8);
          const base = isRivet ? tones.brassLit : (isTrim ? tones.slagLit : tones.basaltMid);
          ledger.put(x, y, z, basaltTone(base, x, y, z, 0.2), isRivet ? 'brass' : 'forged_metal', bone, region);
        } else if (isBelt) {
          const isBuckle = dz > 5.0 && ax <= 4.2;
          if (isBuckle) {
            const core = ax <= 1.8 && y === 101;
            ledger.put(x, y, z, basaltTone(core ? tones.lavaHot : tones.brassLit, x, y, z, 0.1), core ? 'emissive_rune' : 'brass', bone, region);
          } else {
            ledger.put(x, y, z, basaltTone(y === 101 ? tones.slagLit : tones.slagDark, x, y, z, 0), 'forged_metal', bone, region);
          }
        } else if (bone === 'spine') {
          const isSeam = y === 107 || y === 111;
          const isBackLava = dz < -5.5 && ax <= 1.2 && y >= 104;
          if (isBackLava) {
            ledger.put(x, y, z, basaltTone(tones.lavaMid, x, y, z, 0.3), 'emissive_rune', bone, region);
          } else if (isSeam) {
            ledger.put(x, y, z, basaltTone(tones.brassMid, x, y, z, 0.1), 'brass', bone, region);
          } else {
            ledger.put(x, y, z, basaltTone(tones.basaltMid, x, y, z, 0), 'forged_metal', bone, region);
          }
        } else {
          // Chest basalt cuirass + caldera core + magma fissures + shoulder rim
          const coreDist = dz > 5.0 ? Math.hypot(dx, y - 130) : 99;
          const isShoulderRim = y >= 141 && y <= 144 && ax >= 9.0 && ax <= 14.5 && dz < 3.0;
          const isBottomRim = y === 116;
          if (coreDist <= 4.2) {
            const cCol = coreDist <= 1.7 ? tones.lavaCore : (coreDist <= 2.9 ? tones.lavaHot : tones.lavaMid);
            ledger.put(x, y, z, basaltTone(cCol, x, y, z, 0.2), 'emissive_rune', 'chest', region);
          } else if (coreDist <= 5.4) {
            ledger.put(x, y, z, basaltTone(tones.brassLit, x, y, z, 0.1), 'brass', 'chest', region);
          } else if (isMagmaCrack(dx, y, dz)) {
            ledger.put(x, y, z, basaltTone((x + y) % 2 === 0 ? tones.lavaMid : tones.lavaDeep, x, y, z, 0.3), 'emissive_rune', 'chest', region);
          } else if (isShoulderRim) {
            ledger.put(x, y, z, basaltTone(y === 141 ? tones.brassMid : tones.slagLit, x, y, z, 0.2), y === 141 ? 'brass' : 'forged_metal', 'chest', region);
          } else if (isBottomRim) {
            ledger.put(x, y, z, basaltTone(tones.slagLit, x, y, z, 0), 'forged_metal', 'chest', region);
          } else if (dz > 5.0 && ax <= 1.0 && y >= 118 && y <= 124) {
            ledger.put(x, y, z, basaltTone(tones.brassMid, x, y, z, 0.1), 'brass', 'chest', region);
          } else {
            ledger.put(x, y, z, basaltTone(dz < -2 ? tones.basaltDeep : tones.basaltMid, x, y, z, 0), 'forged_metal', 'chest', region);
          }
        }
      }
    }
  }

  // Proud caldera furnace-core medallion & brass ring seated flush on front chest (z=+14 -> sizeZ = 0.30m)
  for (let y = 125; y <= 135; y += 1) {
    for (let x = -5; x <= 4; x += 1) {
      const dx = x + 0.5;
      const dist = Math.hypot(dx, y - 130);
      if (dist > 4.8) continue;
      const env = plateTorsoEnvelope(y, Math.abs(dx));
      const u = Math.min(0.95, Math.abs(dx) / env.outRx);
      const zSurf = Math.round(env.cz + env.outFront * Math.pow(Math.max(0, 1 - u ** torsoPow), 1 / torsoPow));
      const mz = Math.min(14, zSurf + 1);
      const isCore = dist <= 3.3;
      const col = isCore ? (dist <= 1.6 ? tones.lavaCore : tones.lavaHot) : tones.brassLit;
      ledger.put(x, y, mz, basaltTone(col, x, y, mz, 0.2), isCore ? 'emissive_rune' : 'brass', 'chest', 'CHEST');
    }
  }

  // 2. Charcoal fabric-lined basalt gorget collar arching snugly behind nape (y=144..148, chest/BACK)
  const collarPow = 2.35;
  for (let y = 144; y <= 148; y += 1) {
    const [, , cz, bodyRx, , bodyBack] = sampleRings(HERO_TORSO_RINGS, y);
    const inRx = Math.max(7.2, bodyRx + 0.96);
    const inBack = Math.max(7.3, bodyBack + 1.02);
    const wall = y === 148 ? 1.2 : 1.35;
    const outRx = inRx + wall;
    const outBack = inBack + wall;
    for (let z = Math.floor(cz - outBack - 1); z <= Math.ceil(cz - 1.5); z += 1) {
      const dz = z + 0.5 - cz;
      if (dz > -2.0 || z < -15) continue;
      for (let x = Math.floor(-outRx - 1); x <= Math.ceil(outRx + 1); x += 1) {
        const ax = Math.abs(x + 0.5);
        if (ax > 10.2) continue;
        const qO = (ax / outRx) ** collarPow + (Math.abs(dz) / outBack) ** collarPow;
        if (qO > 1.0) continue;
        const qI = (ax / inRx) ** collarPow + (Math.abs(dz) / inBack) ** collarPow;
        if (qI < 1.0) continue;
        const isRim = y === 148;
        const isLining = qI < 1.24 && !isRim;
        const mat = isRim ? 'forged_metal' : (isLining ? 'fabric' : 'forged_metal');
        const base = isRim ? tones.slagLit : (isLining ? tones.liningMid : tones.basaltMid);
        ledger.put(x, y, z, basaltTone(base, x, y, z, 0.3), mat, 'chest', 'BACK');
      }
    }
  }
}

function buildMagmaLimbs(ledger, tones) {
  const armPow = 2.25;
  const torsoPow = 2.4;

  for (const sgn of [-1, 1]) {
    const side = sgn < 0 ? 'L' : 'R';
    const uaBone = `upperArm.${side}`;
    const faBone = `forearm.${side}`;
    const uaReg = `UPPER_ARM_${side}`;
    const faReg = `FOREARM_${side}`;

    // 1. Laminated basalt upper-arm plates (y=113..140) topped with stepped caldera deltoid pauldrons (y=133..140)
    // Zero shoulder.L/R bricks so all 12 races hit [0,0,0] push and arms_raise articulates cleanly!
    for (let y = 113; y <= 140; y += 1) {
      const [, armCxR, armCz, armRx, armFront, armBack] = sampleRings(HERO_ARM_RINGS, y);
      const [, , torsoCz, torsoRx, torsoFront, torsoBack] = sampleRings(HERO_TORSO_RINGS, y);
      const cx = armCxR * sgn;
      const cz = armCz;

      const isPauldron = y >= 133;
      const elbowEase = y <= 122 ? (123 - y) * 0.14 : 0;
      const inRxLatBase = armRx + 1.82 + elbowEase * 0.35;
      const inRxLatRear = armRx + 2.22 + elbowEase;
      const inRxMed = armRx + 1.0;
      const inFront = armFront + 0.88;
      const inBackBase = armBack + 1.62;
      const inBackOuter = armBack + 1.98 + elbowEase * 0.45;
      const wall = isPauldron ? 1.38 : 1.1;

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

          const worldAbsX = Math.abs(x + 0.5);
          const torsoDz = z + 0.5 - torsoCz;
          const torsoRz = torsoDz >= 0 ? torsoFront : torsoBack;
          if ((worldAbsX / (torsoRx + 2.5)) ** torsoPow + (Math.abs(torsoDz) / (torsoRz + 2.3)) ** torsoPow < 1.0) continue;
          if (dx * sgn < -armRx * 0.4 && worldAbsX < 21.8) continue;
          if (worldAbsX < torsoRx + 2.2 && Math.abs(torsoDz) < torsoRz + 1.5) continue;

          if (isPauldron) {
            const isStepRidge = y === 133 || y === 137 || y === 140;
            const isEmberSeam = (y === 135 || y === 138) && isOuter && Math.abs(dz) <= 2.2;
            const mat = isEmberSeam ? 'emissive_rune' : (y === 133 ? 'brass' : 'forged_metal');
            const base = isEmberSeam ? tones.lavaHot : (y === 133 ? tones.brassLit : (isStepRidge ? tones.slagLit : tones.basaltMid));
            ledger.put(x, y, z, basaltTone(base, x, y, z, sgn * 0.35), mat, uaBone, uaReg);
          } else {
            const band = y === 124 || y === 116;
            const vent = (y === 128 || y === 127) && isOuter && Math.abs(dz) <= 1.8;
            const mat = vent ? 'emissive_rune' : (band ? 'brass' : 'forged_metal');
            const base = vent ? tones.lavaHot : (band ? tones.brassMid : tones.basaltMid);
            ledger.put(x, y, z, basaltTone(base, x, y, z, sgn * 0.45), mat, uaBone, uaReg);
          }
        }
      }
    }

    // 2. Ember-vented basalt forearm vambraces (y=104..112, forearm.L/R)
    for (let y = 104; y <= 112; y += 1) {
      const [, armCxR, armCz, armRx, armFront, armBack] = sampleRings(HERO_ARM_RINGS, y);
      const cx = armCxR * sgn;
      const cz = armCz;
      const tLow = (112 - y) / 8;

      const isRim = y === 104 || y === 112;
      const npcAntSweep = tLow * tLow * 1.1 + tLow * 0.9;
      const inRxLatBase = armRx + (y <= 105 ? 1.92 : 1.78) + (y >= 109 ? 0.45 : 0);
      const inRxLatRear = armRx + (y <= 105 ? 2.1 : 1.96) + (y >= 109 ? 0.42 : 0);
      const inRxMed = armRx + 1.06;
      const inFront = armFront + (y >= 109 ? 2.05 : 1.22) + npcAntSweep;
      const inBackBase = armBack + 1.65;
      const inBackOuter = armBack + (y >= 109 ? 2.15 : 1.92);
      const wall = isRim ? 1.26 : 1.12;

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

          const emberStrip = isOuter && y >= 106 && y <= 111 && Math.abs(dz) <= 1.2;
          const mat = emberStrip ? 'emissive_rune' : (isRim ? 'brass' : 'forged_metal');
          const base = emberStrip ? tones.lavaHot : (isRim ? tones.brassLit : tones.basaltMid);
          ledger.put(x, y, z, basaltTone(base, x, y, z, sgn * 0.7), mat, faBone, faReg);
        }
      }
    }
  }
}

function buildWearableData(opts = {}) {
  const tones = resolveMagmaTones(opts);
  const ledger = createVoxelLedger();
  buildMagmaTorso(ledger, tones);
  buildMagmaLimbs(ledger, tones);

  const grouped = new Map();
  for (const b of TARGET_BONES) grouped.set(b, []);
  for (const v of ledger.list()) {
    const arr = grouped.get(v.bone);
    if (arr) arr.push(v);
  }

  const wearableParts = [];
  for (const bone of TARGET_BONES) {
    const voxels = grouped.get(bone);
    if (voxels && voxels.length > 0) {
      wearableParts.push({ bone, voxels });
    }
  }

  const wearable = {
    id: ITEM_ID,
    name: ASSET_ENTRY.label,
    voxelSizeMeters: VOXEL_M,
    hostSlot: 'upper_outfit',
    rigSchema: 'voxel_v3_wearable',
    cageId: 'body_cage_8head_v1',
    mountSlot: 'outer_top',
    layer: 3,
    occludesBodyRegions: [],
    wearableParts,
  };
  return { wearable, tones };
}

function populateDisplayGrid(wearable, lodLevel) {
  const stride = lodLevel >= 1 ? 2 : 1;
  let minX = Infinity, minY = Infinity, minZ = Infinity;
  let maxX = -Infinity, maxY = -Infinity, maxZ = -Infinity;
  const dedup = new Map();
  for (const part of wearable.wearableParts) {
    for (const v of part.voxels) {
      const x = stride > 1 ? Math.floor(v.x / stride) : v.x;
      const y = stride > 1 ? Math.floor(v.y / stride) : v.y;
      const z = stride > 1 ? Math.floor(v.z / stride) : v.z;
      const key = `${x},${y},${z}`;
      if (dedup.has(key)) continue;
      dedup.set(key, { x, y, z, color: v.color, material: v.material });
      if (x < minX) minX = x;
      if (y < minY) minY = y;
      if (z < minZ) minZ = z;
      if (x > maxX) maxX = x;
      if (y > maxY) maxY = y;
      if (z > maxZ) maxZ = z;
    }
  }
  const vg = new VoxelCraftGrid(
    Math.max(4, maxX - minX + 3),
    Math.max(4, maxY - minY + 3),
    Math.max(4, maxZ - minZ + 3),
    { voxelSizeMeters: VOXEL_M * stride, materialKeys: MAT_KEYS },
  );
  for (const v of dedup.values()) {
    const mIdx = Math.max(1, MAT_KEYS.indexOf(v.material) + 1);
    vg.set(v.x - minX + 1, v.y - minY + 1, v.z - minZ + 1, v.color, mIdx);
  }
  return vg;
}

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const { wearable, tones } = buildWearableData(o);
  if (o.mode === 'wearable') return wearable;

  const lodLevel = (o.lodLevel ?? o.lod ?? 0) >= 1 ? 1 : 0;
  const grid = populateDisplayGrid(wearable, lodLevel);
  const handle = buildCraftAssetHandle(ITEM_ID, grid, {
    lodLevel,
    id: ITEM_ID,
    entryId: ITEM_ID,
    slot: 'upper_outfit',
    hostSlot: 'upper_outfit',
    mountSlots: ['outer_top'],
    layer: 3,
    shellOffsetMeters: 0.03,
    clearanceM: 0.03,
    optTier: 'G-OPT1',
    materialId: 'forged_metal',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VOXEL_M },
  });

  return {
    ...handle,
    stats: { ...handle.stats, drawBatches: handle.stats?.drawCalls ?? MAT_KEYS.length },
    wearable,
    grid,
    materialKeys: MAT_KEYS,
    dyePalette: tones.dye,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VOXEL_M },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: VOXEL_M },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
