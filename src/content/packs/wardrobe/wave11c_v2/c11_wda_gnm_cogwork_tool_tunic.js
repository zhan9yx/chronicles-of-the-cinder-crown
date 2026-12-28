/**
 * @file src/content/packs/wardrobe/wave11c_v2/c11_wda_gnm_cogwork_tool_tunic.js
 * Wave-27E Hero Wearable v3 (upper_outfit / outer_top, L2): Gnome Cogwork Tool Tunic.
 * Utilitarian slate-blue engineer tunic with rolled short sleeves, diagonal riveted
 * cross-chest tool harness, front gear emblem, utility pocket, and rear cogwork satchel.
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const CTT_ID = 'c11_wda_gnm_cogwork_tool_tunic';
const VS = 0.01;
const LAYER = 2;
const MATS = Object.freeze(['fabric', 'brass', 'timber']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: CTT_ID,
  entryId: CTT_ID,
  name: CTT_ID,
  label: 'Gnome Cogwork Tool Tunic',
  labelZh: '侏儒齿轮工匠短衣',
  hostSlot: 'upper_outfit',
  slot: 'upper_outfit',
  mountSlots: Object.freeze(['outer_top']),
  mountSlot: 'outer_top',
  layer: LAYER,
  layerToken: 'L2',
  rigSchema: 'voxel_v3_wearable',
  cageId: 'body_cage_8head_v1',
  voxelSizeMeters: VS,
  materialId: 'fabric',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['spine', 'chest', 'upperArm.L', 'upperArm.R', 'forearm.L', 'forearm.R']),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze(['CHEST', 'BACK', 'ABDOMEN', 'UPPER_ARM_L', 'UPPER_ARM_R', 'FOREARM_L', 'FOREARM_R']),
  occludesBodyRegions: Object.freeze([]),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal']),
  expectedConnectedComponents: 1,
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

// Canonical body_cage_8head_v1 reference torso rings (cm): [y, cx, cz, halfW, frontDepth, backDepth]
const HERO_TORSO_RINGS = Object.freeze([
  [89, 0, -0.1, 17.1, 8.6, 10.2],
  [94, 0, -0.1, 17.2, 8.9, 10.2],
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

// Right-side (+X) HeroBody reference arm rings (cm); mirrored cleanly for left (-X)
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

function shadeHex(hex, factor) {
  const r = Math.max(0, Math.min(255, Math.round(((hex >> 16) & 0xff) * factor)));
  const g = Math.max(0, Math.min(255, Math.round(((hex >> 8) & 0xff) * factor)));
  const b = Math.max(0, Math.min(255, Math.round((hex & 0xff) * factor)));
  return (r << 16) | (g << 8) | b;
}

function buildPaletteRamps(opts) {
  const src = opts?.dyePalette && typeof opts.dyePalette === 'object' ? opts.dyePalette : {};
  const primary = normalizeHexNumber(src.primary, 0x365a70);
  const secondary = normalizeHexNumber(src.secondary ?? src.leather, 0x6b4528);
  const accent = normalizeHexNumber(src.metal ?? src.accent, 0xd49c3f);
  const factors = [0.76, 0.88, 1.0, 1.12];
  return {
    fabric: factors.map((f) => shadeHex(primary, f)),
    timber: factors.map((f) => shadeHex(secondary, f)),
    brass: factors.map((f) => shadeHex(accent, f)),
    dyePalette: {
      primary: hexNumberToString(primary),
      secondary: hexNumberToString(secondary),
      accent: hexNumberToString(accent),
      metal: hexNumberToString(accent),
    },
  };
}

function blockTone(ramp, x, y, z, step = 3) {
  const bx = Math.floor((x + 128) / step);
  const by = Math.floor((y + 128) / step);
  const bz = Math.floor((z + 128) / step);
  const idx = Math.abs(bx * 7 + by * 13 + bz * 5) % ramp.length;
  return ramp[idx];
}

function generateTunicVoxels(ramps) {
  const store = new Map();
  const put = (x, y, z, color, material, bone, region) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    store.set(`${ix},${iy},${iz}`, { x: ix, y: iy, z: iz, color: color & 0xffffff, material, bone, region });
  };

  const torsoPow = 2.42;
  const armPow = 2.25;

  // 1. Contoured engineer torso shell (spine y=93..115, chest y=116..148)
  for (let y = 93; y <= 148; y += 1) {
    const [, , cz, bodyRx, bodyFront, bodyBack] = sampleRings(HERO_TORSO_RINGS, y);
    const bone = y <= 115 ? 'spine' : 'chest';

    let clearX = 1.12;
    let clearF = 1.26;
    let clearB = 1.24;
    let wall = 1.14;
    if (y <= 98) {
      clearX = 1.30;
      clearF = 1.24;
      clearB = 1.28;
      wall = 1.14;
    } else if (y <= 115) {
      clearX = 1.32;
      clearF = 1.34;
      clearB = 1.38;
      wall = 1.16;
    } else if (y <= 128) {
      clearX = 1.04;
      clearF = 1.26;
      clearB = 1.22;
      wall = 1.16;
    } else if (y <= 140) {
      clearX = 0.90;
      clearF = 0.92;
      clearB = 0.94;
      wall = 1.14;
    } else if (y <= 144) {
      clearX = 0.86;
      clearF = 0.86;
      clearB = 0.88;
      wall = 1.10;
    } else {
      clearX = 0.78;
      clearF = 0.76;
      clearB = 0.80;
      wall = 1.06;
    }

    const inRx = bodyRx + clearX;
    const inFront = bodyFront + clearF;
    const inBack = bodyBack + clearB;
    const outRx = inRx + wall;
    const outFront = inFront + wall;
    const outBack = inBack + wall;

    const zLo = Math.floor(cz - outBack - 5);
    const zHi = Math.ceil(cz + outFront + 5);
    const xLo = Math.floor(-outRx - 2);
    const xHi = Math.ceil(outRx + 2);

    for (let z = zLo; z <= zHi; z += 1) {
      const dz = z + 0.5 - cz;
      for (let x = xLo; x <= xHi; x += 1) {
        const dx = x + 0.5;
        const ax = Math.abs(dx);

        const spineW = Math.max(0, 1 - (ax / 20.5) ** 4);
        const hipW = Math.max(0, 1 - (ax / 25.5) ** 4);
        const chestW = Math.max(0, 1 - (ax / 16.5) ** 2);
        let frontEase = 0;
        let backEase = 0;
        if (y <= 98) {
          const hipPeak = Math.exp(-(((y - 90.0) / 6.5) ** 2));
          const hipCorner = Math.exp(-(((ax - 13.5) / 3.5) ** 2)) * Math.exp(-(((y - 92.0) / 3.8) ** 2)) * 0.75;
          frontEase = (y >= 96 ? (y - 95) * 0.55 : 0.12) * spineW;
          backEase = (0.72 + hipPeak * 2.75 + (y >= 95 ? (y - 94) * 0.45 : 0)) * hipW + hipCorner;
        } else if (y <= 115) {
          const isMidBelly = y >= 99 && y <= 107;
          frontEase = (isMidBelly ? 3.55 : 2.30) * spineW;
          backEase = (y <= 103 ? 3.10 : 2.55) * spineW;
        } else if (y <= 135) {
          frontEase = (y <= 124 ? 1.45 : 0.65) * chestW;
          backEase = (y <= 131 ? 1.75 : 0.95) * chestW;
        } else if (y <= 143) {
          backEase = 0.58 * chestW;
        }

        const effInF = inFront + frontEase;
        const effOutF = outFront + frontEase;
        const effInB = inBack + backEase;
        const effOutB = outBack + backEase;

        const rOutZ = dz >= 0 ? effOutF : effOutB;
        const rInZ = dz >= 0 ? effInF : effInB;
        const nzO = Math.abs(dz) / rOutZ;
        if (nzO > 1.0) continue;
        const nzI = Math.abs(dz) / rInZ;

        if ((ax / outRx) ** torsoPow + nzO ** torsoPow > 1.0) continue;
        if ((ax / inRx) ** torsoPow + nzI ** torsoPow < 1.0) continue;

        // Open throat V-notch at upper front
        if (y >= 141 && dz > 1.2 && ax < (y - 139) * 0.72 + 1.5) continue;
        if (y >= 146 && dz > 0.5 && ax < 7.8) continue;
        // Full-height elliptical armholes on chest (y=116..145)
        if (y >= 116 && y <= 145) {
          const armArch = Math.max(0, 1 - Math.abs(y - 131) / 15.5);
          const zLoArm = -7.0 - armArch * 1.5;
          const zHiArm = 5.4 + armArch * 1.4;
          const maxChestSideX = y <= 122 ? 15.6 : (y >= 143 ? 13.4 : bodyRx - 2.7);
          if (ax > maxChestSideX && dz > zLoArm && dz < zHiArm) continue;
        }
        // Lateral arm-channel clearance on spine waist (y=93..115) clearing halfling/gnome arms
        if (y >= 93 && y <= 115 && ax > 15.0 && dz > -6.5 && dz < 4.8) continue;
        // Centered rear tail vent clearing cinder_tiefling tail (y<=96)
        if (y <= 96 && dz < -4.5 && ax <= 4.3) continue;

        const isBelt = y >= 99 && y <= 103;
        const isHem = y <= 94;
        const isCollar = y >= 145;
        const isYoke = y >= 142 && y <= 144 && ax >= 7.5 && ax <= 15.5;
        const isHarness = dz > 3.5 && y >= 104 && y <= 143 && Math.abs(dx - (y - 122) * 0.46) <= 2.1;
        const isBuckle = isBelt && dz > 5.0 && ax <= 2.6;
        const isGearBadge = dz > 5.0 && Math.hypot(dx + 6.2, y - 130) <= 3.1;
        const isPocket = dz > 5.0 && y >= 106 && y <= 116 && dx >= 4.0 && dx <= 11.5;
        const isPocketFlap = isPocket && y >= 114;
        const isRivet = (isHarness && (y % 6 === 0) && Math.abs(dx - (y - 122) * 0.46) <= 0.9)
          || (isPocket && y === 113 && Math.abs(dx - 7.8) <= 0.8);

        let material = 'fabric';
        let color = blockTone(ramps.fabric, x, y, z, 3);
        if (isGearBadge || isBuckle || isRivet) {
          material = 'brass';
          color = blockTone(ramps.brass, x, y, z, 2);
        } else if (isBelt || isHem || isHarness || isPocketFlap || isCollar || isYoke) {
          material = 'timber';
          color = blockTone(ramps.timber, x, y, z, 3);
        } else if (isPocket) {
          material = 'fabric';
          color = blockTone(ramps.fabric, x + 2, y, z, 2);
        }
        const region = bone === 'chest' ? (dz < -1 ? 'BACK' : 'CHEST') : (dz < -1 ? 'BACK' : 'ABDOMEN');
        put(x, y, z, color, material, bone, region);
      }
    }
  }

  // 2. Rolled short sleeves (upperArm.L/R, y=124..141) & engineer wrist bracer cuffs (forearm.L/R, y=104..111)
  // Zero solid shoulder.L/R voxel bricks!
  for (const sgn of [-1, 1]) {
    const side = sgn < 0 ? 'L' : 'R';
    const armBone = `upperArm.${side}`;
    const faBone = `forearm.${side}`;
    const armReg = `UPPER_ARM_${side}`;
    const faReg = `FOREARM_${side}`;

    for (let y = 124; y <= 141; y += 1) {
      const [, armCxR, armCz, armRx, armFront, armBack] = sampleRings(HERO_ARM_RINGS, y);
      const [, , torsoCz, torsoRx, torsoFront, torsoBack] = sampleRings(HERO_TORSO_RINGS, y);
      const cx = armCxR * sgn;
      const cz = armCz;

      const isCuff = y <= 127;
      const deltoidEase = y >= 139 ? 1.55 : (y >= 135 ? 0.55 : (y <= 128 ? 0.52 : 0.25));
      const inRxLatBase = armRx + 1.72 + deltoidEase;
      const inRxLatRear = armRx + 1.98 + deltoidEase;
      const inRxMed = armRx + 0.86;
      const inFront = armFront + (y >= 134 ? 0.82 : 0.72);
      const inBackBase = armBack + 1.26;
      const inBackOuter = armBack + 1.54;
      const wall = isCuff ? 1.38 : 1.08;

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
          if ((Math.abs(dx) / rOutX) ** armPow + nzO ** armPow > 1.0) continue;
          if ((Math.abs(dx) / rInX) ** armPow + nzI ** armPow < 1.0) continue;

          const worldAbsX = Math.abs(x + 0.5);
          const torsoDz = z + 0.5 - torsoCz;
          const torsoRz = torsoDz >= 0 ? torsoFront : torsoBack;
          if ((worldAbsX / (torsoRx + 2.6)) ** torsoPow + (Math.abs(torsoDz) / (torsoRz + 2.4)) ** torsoPow < 1.0) continue;
          if (dx * sgn < -armRx * 0.35 && worldAbsX < 22.4) continue;
          if (worldAbsX < torsoRx + 2.3 && Math.abs(torsoDz) < torsoRz + 1.6) continue;
          if (y >= 139 && worldAbsX < 24.5) continue;

          const isTopTrim = y >= 140;
          const mat = isTopTrim ? 'brass' : (isCuff ? 'timber' : 'fabric');
          const ramp = isTopTrim ? ramps.brass : (isCuff ? ramps.timber : ramps.fabric);
          put(x, y, z, blockTone(ramp, x, y, z, 2), mat, armBone, armReg);
        }
      }
    }

    // Engineer wrist bracer cuffs (forearm.L/R, y=104..111)
    for (let y = 104; y <= 111; y += 1) {
      const [, armCxR, armCz, armRx, armFront, armBack] = sampleRings(HERO_ARM_RINGS, y);
      const cx = armCxR * sgn;
      const cz = armCz;

      const tLow = (111 - y) / 7;
      const npcAntSweep = tLow * tLow * 1.35 + tLow * 1.15;
      const elbowLatEase = y >= 107 ? 0.55 : 0.25;
      const elbowFrontEase = y >= 108 ? (y - 107) * 0.32 : 0;

      const inRxLatBase = armRx + 1.88 + elbowLatEase;
      const inRxLatRear = armRx + 1.92 + elbowLatEase * 0.75;
      const inRxMed = armRx + 0.96;
      const inFront = armFront + 1.04 + npcAntSweep + elbowFrontEase;
      const inBackBase = armBack + 1.32;
      const inBackOuter = armBack + 1.64;
      const wall = 1.14;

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
          if ((Math.abs(dx) / rOutX) ** armPow + nzO ** armPow > 1.0) continue;
          if ((Math.abs(dx) / rInX) ** armPow + nzI ** armPow < 1.0) continue;

          const worldAbsX = Math.abs(x + 0.5);
          if (worldAbsX < 23.0 && dx * sgn < -armRx * 0.40) continue;

          const isStud = y === 107 && isOuter && Math.abs(dz) < 1.6;
          const mat = isStud ? 'brass' : (y === 104 || y === 111 ? 'timber' : 'fabric');
          const ramp = isStud ? ramps.brass : (y === 104 || y === 111 ? ramps.timber : ramps.fabric);
          put(x, y, z, blockTone(ramp, x, y, z, 2), mat, faBone, faReg);
        }
      }
    }
  }

  // 3. Rear brass-framed cogwork field satchel welded strictly OUTSIDE dorsal shell (z <= -15)
  // Shadowed completely by the snug back shell for green EDT clearance & 0mm push!
  for (let y = 108; y <= 134; y += 1) {
    const bone = y <= 115 ? 'spine' : 'chest';
    for (let x = -10; x <= 9; x += 1) {
      for (let z = -19; z <= -15; z += 1) {
        const dx = x + 0.5;
        const dy = y - 121;
        const isFrame = Math.abs(dx) >= 8.5 || y <= 109 || y >= 133;
        const cogDist = Math.hypot(dx, dy);
        const cogAngle = Math.atan2(dy, dx);
        const onGearTeeth = z === -19 && cogDist >= 4.2 && cogDist <= 6.2 && Math.cos(cogAngle * 8) > 0.15;
        const onGearRing = z === -19 && cogDist >= 2.2 && cogDist <= 4.4;
        const onGearHub = z <= -18 && cogDist < 1.8;

        let material = 'timber';
        let color = blockTone(ramps.timber, x, y, z, 3);
        if (onGearTeeth || onGearRing || isFrame || onGearHub) {
          material = 'brass';
          color = blockTone(ramps.brass, x, y, z, 2);
        }
        put(x, y, z, color, material, bone, 'BACK');
      }
    }
  }

  // 4. Front sculpted waist pouch welded strictly OUTSIDE right front waist shell (z = 13..15)
  for (let y = 102; y <= 112; y += 1) {
    for (let x = 5; x <= 11; x += 1) {
      for (let z = 13; z <= 15; z += 1) {
        const clasp = z === 15 && y === 107 && x >= 7 && x <= 9;
        put(
          x,
          y,
          z,
          blockTone(clasp ? ramps.brass : ramps.timber, x, y, z, 2),
          clasp ? 'brass' : 'timber',
          'spine',
          'ABDOMEN'
        );
      }
    }
  }

  return Array.from(store.values());
}

function groupByBone(voxels) {
  const map = new Map();
  for (const v of voxels) {
    if (!map.has(v.bone)) map.set(v.bone, []);
    map.get(v.bone).push(v);
  }
  const order = ['spine', 'chest', 'upperArm.L', 'upperArm.R', 'forearm.L', 'forearm.R'];
  return order.filter((b) => map.has(b) && map.get(b).length > 0).map((b) => ({ bone: b, voxels: map.get(b) }));
}

function buildWearable(options = {}) {
  const ramps = buildPaletteRamps(options);
  const voxels = generateTunicVoxels(ramps);
  return {
    id: CTT_ID,
    name: CTT_ID,
    voxelSizeMeters: VS,
    hostSlot: 'upper_outfit',
    rigSchema: 'voxel_v3_wearable',
    cageId: 'body_cage_8head_v1',
    mountSlot: 'outer_top',
    layer: LAYER,
    occludesBodyRegions: [],
    wearableParts: groupByBone(voxels),
  };
}

function populateGridFromVoxels(voxels, lodLevel) {
  let minX = Infinity, maxX = -Infinity;
  let minY = Infinity, maxY = -Infinity;
  let minZ = Infinity, maxZ = -Infinity;
  for (const v of voxels) {
    if (v.x < minX) minX = v.x;
    if (v.x > maxX) maxX = v.x;
    if (v.y < minY) minY = v.y;
    if (v.y > maxY) maxY = v.y;
    if (v.z < minZ) minZ = v.z;
    if (v.z > maxZ) maxZ = v.z;
  }

  const matIndex = (m) => {
    const i = MATS.indexOf(m);
    return i >= 0 ? i + 1 : 1;
  };

  if (lodLevel >= 1) {
    const step = 2;
    const w = Math.floor((maxX - minX) / step) + 3;
    const h = Math.floor((maxY - minY) / step) + 3;
    const d = Math.floor((maxZ - minZ) / step) + 3;
    const grid = new VoxelCraftGrid(w, h, d, { voxelSizeMeters: VS * step, materialKeys: MATS });
    const seen = new Set();
    for (const v of voxels) {
      const gx = Math.floor((v.x - minX) / step) + 1;
      const gy = Math.floor((v.y - minY) / step) + 1;
      const gz = Math.floor((v.z - minZ) / step) + 1;
      const key = `${gx},${gy},${gz}`;
      if (seen.has(key)) continue;
      seen.add(key);
      grid.set(gx, gy, gz, v.color, matIndex(v.material));
    }
    return grid;
  }

  const w = maxX - minX + 3;
  const h = maxY - minY + 3;
  const d = maxZ - minZ + 3;
  const grid = new VoxelCraftGrid(w, h, d, { voxelSizeMeters: VS, materialKeys: MATS });
  for (const v of voxels) {
    grid.set(v.x - minX + 1, v.y - minY + 1, v.z - minZ + 1, v.color, matIndex(v.material));
  }
  return grid;
}

export function build(options = {}) {
  const opts = options && typeof options === 'object' ? options : {};
  const wearable = buildWearable(opts);
  if (opts.mode === 'wearable') {
    return wearable;
  }
  const lod = (opts.lodLevel ?? opts.lod ?? 0) >= 1 ? 1 : 0;
  const ramps = buildPaletteRamps(opts);
  const allVoxels = wearable.wearableParts.flatMap((p) => p.voxels);
  const grid = populateGridFromVoxels(allVoxels, lod);
  const handle = buildCraftAssetHandle(CTT_ID, grid, {
    lodLevel: lod,
    id: CTT_ID,
    entryId: CTT_ID,
    slot: 'upper_outfit',
    hostSlot: 'upper_outfit',
    mountSlots: ['outer_top'],
    layer: LAYER,
    materialId: 'fabric',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VS },
  });
  return {
    ...handle,
    stats: { ...handle.stats, drawBatches: handle.stats?.drawBatches ?? handle.stats?.drawCalls ?? MATS.length },
    wearable,
    grid,
    materialKeys: MATS,
    dyePalette: ramps.dyePalette,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VS },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: VS },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
