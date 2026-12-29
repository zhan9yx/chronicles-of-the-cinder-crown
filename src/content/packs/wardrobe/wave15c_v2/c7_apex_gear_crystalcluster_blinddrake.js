/**
 * @file src/content/packs/wardrobe/wave15c_v2/c7_apex_gear_crystalcluster_blinddrake.js
 * Wave-27A Hero V3 Upper Outfit (outer_top, L2): Crystalcluster Blinddrake Vestment.
 * Deep-indigo silk resonance coat with high flared collar, quartz lining, vertical emissive rune
 * seams, forged pewter ribs, asymmetric amethyst-quartz crystal clusters, and crystal wrist bracers.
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

const ITEM_ID = 'c7_apex_gear_crystalcluster_blinddrake';
const ITEM_LABEL = 'Crystalcluster Blinddrake Vestment';
const GRID_STEP = 0.01;
const MATS = Object.freeze(['silk', 'glass', 'emissive_rune', 'forged_metal']);
const MAT_CODE = Object.freeze({ silk: 1, glass: 2, emissive_rune: 3, forged_metal: 4 });
const PRESERVE = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);
const CRYSTAL_V7_META = Object.freeze({
  dorsalReliefPreserve: 0.94,
  heavyShellClearance: true,
  v7Tier3Polished: true,
});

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

function silkTone(hex, x, y, z, amp = 0.045) {
  const h = (((x * 73856093) ^ (y * 19349663) ^ (z * 83492791)) >>> 0) % 9 - 4;
  return scaleLinearHex(hex, 1 + (h / 4) * amp) & 0xffffff;
}

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: ITEM_ID,
  entryId: ITEM_ID,
  label: ITEM_LABEL,
  labelZh: '共鸣晶法袍',
  hostSlot: 'upper_outfit',
  slot: 'upper_outfit',
  mountSlot: 'outer_top',
  mountSlots: Object.freeze(['outer_top']),
  layer: 2,
  layerToken: 'L2',
  rigSchema: 'voxel_v3_wearable',
  cageId: 'body_cage_8head_v1',
  shellOffsetMeters: 0.018,
  clearanceM: 0.018,
  optTier: 'G-OPT1',
  hasSplitSkirt: false,
  hasDynamicCloth: false,
  voxelSizeMeters: GRID_STEP,
  materialId: 'silk',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze([
    'spine', 'chest',
    'upperArm.L', 'upperArm.R', 'forearm.L', 'forearm.R',
  ]),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze(['ABDOMEN', 'CHEST', 'BACK', 'UPPER_ARM_L', 'UPPER_ARM_R', 'FOREARM_L', 'FOREARM_R']),
  preserveMask: PRESERVE,
  declaredOpenings: Object.freeze(['neck', 'armhole.L', 'armhole.R', 'cuff.L', 'cuff.R', 'hem']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal', 'lining']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  v7Meta: CRYSTAL_V7_META,
  sourceRefPath: 'src/content/packs/monsters/mh_apex_monsters_and_gear/apexGearSpecs.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function makeCrystalPalette(opts) {
  const src = opts?.dyePalette && typeof opts.dyePalette === 'object' ? opts.dyePalette : {};
  const indigo = normalizeHexNumber(src.primary, 0x24284e);
  const amethyst = normalizeHexNumber(src.secondary, 0x894fd8);
  const quartz = normalizeHexNumber(src.accent, 0xdac6ff);
  const pewter = normalizeHexNumber(src.metal, 0x828ca0);
  return {
    dye: {
      primary: hexNumberToString(indigo),
      secondary: hexNumberToString(amethyst),
      accent: hexNumberToString(quartz),
      metal: hexNumberToString(pewter),
      lining: hexNumberToString(scaleLinearHex(amethyst, 0.55)),
    },
    c: {
      silkBase: indigo,
      silkLit: scaleLinearHex(indigo, 1.32),
      silkShade: scaleLinearHex(indigo, 0.62),
      lining: 0x453572,
      amethystBase: amethyst,
      amethystDeep: scaleLinearHex(amethyst, 0.64),
      amethystHi: scaleLinearHex(amethyst, 1.25),
      quartzGlow: quartz,
      quartzCore: 0xf0e8ff,
      pewterMain: pewter,
      pewterDark: scaleLinearHex(pewter, 0.68),
      runeBright: 0xb788ff,
    },
  };
}

function addPrismSpire(store, origin, vec, length, r0, bone, region, c, guardFn = null) {
  const steps = Math.max(4, Math.round(length));
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const rad = Math.max(0.55, r0 * (1 - t * 0.78));
    const px = origin[0] + vec[0] * i;
    const py = origin[1] + vec[1] * i;
    const pz = origin[2] + vec[2] * i;
    const lim = Math.ceil(rad + 0.5);
    for (let dx = -lim; dx <= lim; dx += 1) {
      for (let dy = -lim; dy <= lim; dy += 1) {
        for (let dz = -lim; dz <= lim; dz += 1) {
          // Octahedral/faceted metric for crisp crystal silhouettes
          const facet = Math.abs(dx) * 0.72 + Math.abs(dy) * 0.58 + Math.abs(dz) * 0.72;
          if (facet > rad * 1.15) continue;
          const ix = Math.round(px + dx);
          const iy = Math.round(py + dy);
          const iz = Math.round(pz + dz);
          if (guardFn && !guardFn(ix, iy, iz)) continue;
          const isTip = t > 0.72;
          const isEdge = t > 0.42 && facet > rad * 0.72;
          const col = isTip ? c.quartzCore : (isEdge ? c.quartzGlow : (i % 2 === 0 ? c.amethystBase : c.amethystDeep));
          const mat = isTip ? 'emissive_rune' : 'glass';
          store.force(ix, iy, iz, silkTone(col, ix, iy, iz, 0.025), mat, bone, region);
        }
      }
    }
  }
}

function generateVestment(opts = {}) {
  const { dye, c } = makeCrystalPalette(opts);
  const map = new Map();
  const store = {
    put(x, y, z, color, material, bone, region) {
      const ix = Math.round(x); const iy = Math.round(y); const iz = Math.round(z);
      if (bone.startsWith('upperArm.') && iy < 112) return;
      const k = `${ix},${iy},${iz}`;
      if (!map.has(k)) map.set(k, { x: ix, y: iy, z: iz, color: color & 0xffffff, material, bone, region });
    },
    force(x, y, z, color, material, bone, region) {
      const ix = Math.round(x); const iy = Math.round(y); const iz = Math.round(z);
      map.set(`${ix},${iy},${iz}`, { x: ix, y: iy, z: iz, color: color & 0xffffff, material, bone, region });
    },
  };

  const torsoPow = 2.42;
  const armPow = 2.25;

  // 1. Fitted resonance coat body & snug standing flared dorsal collar (spine y=93..115, chest y=116..151)
  for (let y = 93; y <= 151; y += 1) {
    const [, , cz, bodyRx, bodyFront, bodyBack] = sampleRings(HERO_TORSO_RINGS, y);
    const bone = y <= 115 ? 'spine' : 'chest';
    const isHighCollar = y >= 145;

    let clearX = 1.12;
    let clearF = 1.30;
    let clearB = 1.32;
    let wall = 1.24;
    if (y <= 98) {
      clearX = 1.30;
      clearF = 1.24;
      clearB = 1.28;
      wall = 1.24;
    } else if (y <= 115) {
      clearX = 1.32;
      clearF = 1.34;
      clearB = 1.38;
      wall = 1.24;
    } else if (y <= 128) {
      clearX = 1.08;
      clearF = 1.30;
      clearB = 1.30;
      wall = 1.26;
    } else if (y <= 140) {
      clearX = 0.94;
      clearF = 0.98;
      clearB = 1.00;
      wall = 1.22;
    } else if (y <= 144) {
      clearX = 0.90;
      clearF = 0.90;
      clearB = 0.94;
      wall = 1.18;
    } else {
      // Snug high dorsal resonance collar hugging back of neck cleanly
      const cf = (y - 145) / 6;
      clearX = 0.85 + cf * 0.60;
      clearF = 0.82;
      clearB = 0.88 + cf * 0.72;
      wall = 1.35;
    }

    const inRx = bodyRx + clearX;
    const inFront = bodyFront + clearF;
    const inBack = bodyBack + clearB;
    const outRx = inRx + wall;
    const outFront = inFront + wall;
    const outBack = inBack + wall;

    const zLo = Math.floor(cz - outBack - 6);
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

        const qO = (ax / outRx) ** torsoPow + nzO ** torsoPow;
        if (qO > 1.0) continue;
        const qI = (ax / inRx) ** torsoPow + nzI ** torsoPow;
        if (qI < 1.0) continue;

        // High flared dorsal collar stays strictly behind front/side neck above y=145 (clears Option-3 occiput/hair)
        if (isHighCollar && (y > 148 || dz > -2.4)) continue;
        // Open front V-lapel collar on chest (y=134..145)
        if (y >= 134 && dz > 1.0 && ax < 1.5 + (y - 134) * 0.78) continue;
        // Front split coat-tail chevron on lower hem
        if (y <= 97 && dz > 2.5 && ax < (98 - y) * 0.75) continue;
        // Centered rear tail vent (y<=96) clearing tailed races
        if (y <= 96 && dz < -4.5 && ax <= 4.3) continue;
        // Full-height elliptical armholes on chest (y=116..145)
        if (y >= 116 && y <= 145) {
          const armArch = Math.max(0, 1 - Math.abs(y - 131) / 15.5);
          const zLoArm = -7.0 - armArch * 1.5;
          const zHiArm = 5.4 + armArch * 1.4;
          const maxChestSideX = y <= 122 ? 15.6 : (y >= 143 ? 13.4 : bodyRx - 2.7);
          if (ax > maxChestSideX && dz > zLoArm && dz < zHiArm) continue;
        }
        // Lateral arm-channel clearance on spine waist (y=93..115), keeping pewter belt (y=102..105) continuous
        if (y >= 93 && y <= 115 && (y < 102 || y > 105) && ax > 15.0 && dz > -6.5 && dz < 4.8) continue;

        const isBack = dz < -1.5;
        const region = bone === 'chest' ? (isBack ? 'BACK' : 'CHEST') : (isBack ? 'BACK' : 'ABDOMEN');

        if (isHighCollar) {
          const rim = y === 151 || (dz > -3.0 && y >= 147);
          store.put(x, y, z, silkTone(rim ? c.quartzGlow : c.lining, x, y, z, 0.03), rim ? 'glass' : 'silk', bone, 'BACK');
          continue;
        }

        const isSpineRune = isBack && ax <= 1.0 && y >= 103 && y <= 143;
        const isFrontRune = !isBack && dz > 4 && ax <= 1.0 && y >= 106 && y <= 133;
        const isWaistBelt = y >= 102 && y <= 105;
        const isRib = y >= 116 && y <= 136 && (y % 5 === 0) && ax < 12;
        const isLapel = y >= 133 && dz > 1 && Math.abs(ax - (1.8 + (y - 133) * 0.78)) <= 1.4;
        const isYokeTrim = y >= 142 && y <= 144 && ax >= 7.5 && ax <= 15.5;
        const isHemTrim = y <= 94 || (y <= 98 && dz > 2.5 && Math.abs(ax - (98 - y) * 0.75) <= 1.3);

        let col = isBack ? c.silkShade : c.silkBase;
        let mat = 'silk';
        if (isSpineRune || isFrontRune) {
          col = y % 3 === 0 ? c.quartzCore : c.runeBright;
          mat = 'emissive_rune';
        } else if (isLapel) {
          col = y % 2 === 0 ? c.lining : c.quartzGlow;
          mat = 'silk';
        } else if (isYokeTrim) {
          col = (y === 144) ? c.pewterMain : c.lining;
          mat = (y === 144) ? 'forged_metal' : 'silk';
        } else if (isWaistBelt) {
          const isGem = dz > 5 && ax <= 2.3;
          col = isGem ? c.amethystHi : (y === 103 ? c.pewterMain : c.pewterDark);
          mat = isGem ? 'glass' : 'forged_metal';
        } else if (isRib) {
          col = c.pewterMain;
          mat = 'forged_metal';
        } else if (isHemTrim) {
          col = c.amethystBase;
          mat = 'glass';
        } else if ((Math.abs(Math.round(dx)) + y) % 7 === 0) {
          col = c.silkLit;
        }
        store.put(x, y, z, silkTone(col, x, y, z, 0.045), mat, bone, region);
      }
    }
  }

  // 2. Asymmetric dorsal amethyst-quartz crystal clusters strictly clearing neck/occiput (y <= 145, z <= -13)
  const dorsalGuard = (_x, y, z) => y <= 145 && z <= -13;
  addPrismSpire(store, [0.5, 134, -15.5], [0.08, 0.62, -0.78], 10, 1.95, 'chest', 'BACK', c, dorsalGuard);
  addPrismSpire(store, [-5.2, 131, -15.5], [-0.24, 0.56, -0.79], 9, 1.75, 'chest', 'BACK', c, dorsalGuard);
  addPrismSpire(store, [4.6, 128, -15.5], [0.24, 0.48, -0.84], 8, 1.7, 'chest', 'BACK', c, dorsalGuard);
  addPrismSpire(store, [-2.8, 121, -15.5], [-0.14, 0.34, -0.92], 7, 1.55, 'chest', 'BACK', c, dorsalGuard);

  // 3. Long fitted upper-arm sleeves & crystal-crested shoulder pauldrons (upperArm.L / upperArm.R, y=112..141)
  // Zero solid shoulder.L/R voxel bricks! Asymmetric crystal spires sprout strictly outward of the pauldron.
  for (const sgn of [-1, 1]) {
    const side = sgn < 0 ? 'L' : 'R';
    const bone = `upperArm.${side}`;
    const region = `UPPER_ARM_${side}`;
    for (let y = 112; y <= 141; y += 1) {
      const [, armCxR, armCz, armRx, armFront, armBack] = sampleRings(HERO_ARM_RINGS, y);
      const [, , torsoCz, torsoRx, torsoFront, torsoBack] = sampleRings(HERO_TORSO_RINGS, y);
      const cx = armCxR * sgn;
      const cz = armCz;

      const isPauldron = y >= 134;
      const pT = isPauldron ? (y - 134) / 7 : 0;
      const pauldronFlare = isPauldron ? Math.sin(pT * Math.PI) * 1.1 + 0.45 : 0;
      const elbowEase = y <= 122 ? (123 - y) * 0.14 : 0;
      const deltoidEase = y >= 139 ? 1.55 : (y >= 135 ? 0.55 : (y >= 123 && y <= 128 ? 0.52 : (y >= 129 ? 0.25 : 0)));

      const inRxLatBase = armRx + 1.72 + elbowEase * 0.35 + deltoidEase;
      const inRxLatRear = armRx + 1.98 + elbowEase + deltoidEase;
      const inRxMed = armRx + 0.90;
      const inFront = armFront + (isPauldron ? 0.96 : 0.84);
      const inBackBase = armBack + 1.38;
      const inBackOuter = armBack + 1.68 + elbowEase * 0.35;
      const wall = isPauldron ? 1.32 : 1.06;

      const maxX = Math.max(inRxLatRear, inRxMed) + wall + pauldronFlare;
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
          const rOutX = rInX + wall + (isOuter ? pauldronFlare * 0.55 : 0);
          const rInZ = isRear ? (isOuter ? inBackOuter : inBackBase) : inFront;
          const rOutZ = rInZ + wall * (isPauldron ? 0.94 : 1.0);

          const nzO = Math.abs(dz) / rOutZ;
          if (nzO > 1.0) continue;
          const nzI = Math.abs(dz) / rInZ;
          const qO = (Math.abs(dx) / rOutX) ** armPow + nzO ** armPow;
          if (qO > 1.0) continue;
          const qI = (Math.abs(dx) / rInX) ** armPow + nzI ** armPow;
          if (qI < 1.0) continue;

          // Clear torso ribcage/axilla across all 12 races
          const worldAbsX = Math.abs(x + 0.5);
          const torsoDz = z + 0.5 - torsoCz;
          const torsoRz = torsoDz >= 0 ? torsoFront : torsoBack;
          const insideTorsoMargin =
            (worldAbsX / (torsoRx + 2.6)) ** torsoPow + (Math.abs(torsoDz) / (torsoRz + 2.4)) ** torsoPow < 1.0;
          if (insideTorsoMargin) continue;
          if (dx * sgn < -armRx * 0.35 && worldAbsX < 22.4) continue;
          if (worldAbsX < torsoRx + 2.3 && Math.abs(torsoDz) < torsoRz + 1.6) continue;
          if (y >= 139 && worldAbsX < 24.5) continue;

          const isStripe = Math.abs(dz) < 1.0 && isOuter;
          const isPauldronEdge = isPauldron && (y === 134 || y === 141 || qO >= 0.88);
          const col = isPauldronEdge ? c.pewterMain : (isStripe ? c.pewterMain : (y === 112 ? c.quartzGlow : (isPauldron ? c.silkLit : c.silkBase)));
          const mat = (isPauldronEdge || isStripe) ? 'forged_metal' : (y === 112 ? 'glass' : 'silk');
          store.put(x, y, z, silkTone(col, x, y, z, 0.04), mat, bone, region);
        }
      }
    }
    // Compact faceted amethyst-quartz shoulder crystal clusters strictly outside pauldron surface
    const armGuard = (x, y) => (sgn < 0 ? x <= -29 : x >= 28) && y >= 136;
    if (sgn < 0) {
      addPrismSpire(store, [-30, 138, -2], [-0.45, 0.72, -0.15], 5, 1.45, bone, region, c, armGuard);
      addPrismSpire(store, [-29, 137, 1], [-0.45, 0.55, 0.25], 4, 1.25, bone, region, c, armGuard);
    } else {
      addPrismSpire(store, [29, 138, -1], [0.48, 0.70, -0.15], 5, 1.45, bone, region, c, armGuard);
      addPrismSpire(store, [28, 137, -3], [0.35, 0.60, -0.35], 4, 1.25, bone, region, c, armGuard);
    }
  }

  // 4. Faceted amethyst-quartz wrist bracers (forearm.L / forearm.R, y=104..111)
  for (const sgn of [-1, 1]) {
    const side = sgn < 0 ? 'L' : 'R';
    const bone = `forearm.${side}`;
    const region = `FOREARM_${side}`;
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
      const inRxMed = armRx + 0.98;
      const inFront = armFront + 1.05 + npcAntSweep + elbowFrontEase;
      const inBackBase = armBack + 1.40;
      const inBackOuter = armBack + 1.72;
      const wall = 1.18;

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

          // Clear halfling/gnome abdomen on medial forearm
          const worldAbsX = Math.abs(x + 0.5);
          if (worldAbsX < 23.0 && dx * sgn < -armRx * 0.40) continue;

          const isRim = y === 104 || y === 109 || y === 111;
          const isBracer = y <= 109;
          const isGem = y >= 105 && y <= 108 && Math.abs(dz) < 1.4 && isOuter;
          const col = isGem ? c.quartzCore : (isRim ? c.pewterMain : (isBracer ? c.amethystBase : c.silkBase));
          const mat = isGem ? 'emissive_rune' : (isRim ? 'forged_metal' : (isBracer ? 'glass' : 'silk'));
          store.put(x, y, z, silkTone(col, x, y, z, 0.035), mat, bone, region);
        }
      }
    }
  }

  const byBone = new Map();
  for (const v of map.values()) {
    if (!byBone.has(v.bone)) byBone.set(v.bone, []);
    byBone.get(v.bone).push(v);
  }
  const wearableParts = ['spine', 'chest', 'upperArm.L', 'upperArm.R', 'forearm.L', 'forearm.R']
    .filter((b) => byBone.has(b))
    .map((b) => ({ bone: b, voxels: byBone.get(b) }));

  return {
    dye,
    wearable: {
      id: ITEM_ID,
      name: ITEM_LABEL,
      voxelSizeMeters: GRID_STEP,
      hostSlot: 'upper_outfit',
      rigSchema: 'voxel_v3_wearable',
      cageId: 'body_cage_8head_v1',
      mountSlot: 'outer_top',
      layer: 2,
      occludesBodyRegions: [],
      v7Meta: CRYSTAL_V7_META,
      wearableParts,
    },
  };
}

function packToGrid(wearable, lodLevel) {
  const step = lodLevel >= 1 ? 2 : 1;
  let loX = Infinity; let loY = Infinity; let loZ = Infinity;
  let hiX = -Infinity; let hiY = -Infinity; let hiZ = -Infinity;
  const all = [];
  for (const p of wearable.wearableParts) {
    for (const v of p.voxels) {
      all.push(v);
      loX = Math.min(loX, v.x); hiX = Math.max(hiX, v.x);
      loY = Math.min(loY, v.y); hiY = Math.max(hiY, v.y);
      loZ = Math.min(loZ, v.z); hiZ = Math.max(hiZ, v.z);
    }
  }
  const grid = new VoxelCraftGrid(
    Math.max(8, Math.ceil((hiX - loX + 5) / step)),
    Math.max(8, Math.ceil((hiY - loY + 5) / step)),
    Math.max(8, Math.ceil((hiZ - loZ + 5) / step)),
    { voxelSizeMeters: GRID_STEP * step, materialKeys: MATS }
  );
  for (const v of all) {
    const gx = Math.floor((v.x - loX + 2) / step);
    const gy = Math.floor((v.y - loY + 2) / step);
    const gz = Math.floor((v.z - loZ + 2) / step);
    if (grid.inBounds(gx, gy, gz)) {
      grid.set(gx, gy, gz, v.color, MAT_CODE[v.material] || 1);
    }
  }
  return grid;
}

export function build(options = {}) {
  const opts = options && typeof options === 'object' ? options : {};
  const { dye, wearable } = generateVestment(opts);
  if (opts.mode === 'wearable') return wearable;

  const lodLevel = (opts.lodLevel ?? opts.lod ?? 0) >= 1 ? 1 : 0;
  const grid = packToGrid(wearable, lodLevel);
  const handle = buildCraftAssetHandle(ITEM_ID, grid, {
    lodLevel,
    id: ITEM_ID,
    entryId: ITEM_ID,
    slot: 'upper_outfit',
    hostSlot: 'upper_outfit',
    mountSlots: ['outer_top'],
    layer: 2,
    shellOffsetMeters: 0.018,
    clearanceM: 0.018,
    optTier: 'G-OPT1',
    materialId: 'silk',
    garmentMeta: { ...ASSET_ENTRY },
  });

  return {
    ...handle,
    wearable,
    grid,
    materialKeys: MATS,
    dyePalette: dye,
    garmentMeta: { ...ASSET_ENTRY },
    meta: { ...ASSET_ENTRY },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
