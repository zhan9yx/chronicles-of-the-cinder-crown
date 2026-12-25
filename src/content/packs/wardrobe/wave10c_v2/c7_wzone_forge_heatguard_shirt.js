/**
 * @file src/content/packs/wardrobe/wave10c_v2/c7_wzone_forge_heatguard_shirt.js
 * Wave-27D Hero Wearable v3 (upper_outfit / outer_top, L3): Forge Heatguard Shirt.
 * Heavy quilted smithing shirt with riveted front heat-shield apron, reinforced
 * shoulder yokes, rolled half-sleeves, thick collar ring, and waist cinch belt.
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, scaleLinearHex, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const ITEM_ID = 'c7_wzone_forge_heatguard_shirt';
const VS_M = 0.01;
const OFFSET_M = 0.032;
const MAT_KEYS = Object.freeze(['fabric', 'forged_metal', 'iron']);
const KEEP_REGIONS = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: ITEM_ID,
  entryId: ITEM_ID,
  label: 'Forge Heatguard Shirt',
  labelZh: '锻炉隔热护胸衫',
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
  voxelSizeMeters: VS_M,
  materialId: 'fabric',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['spine', 'chest', 'upperArm.L', 'upperArm.R', 'forearm.L', 'forearm.R']),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze(['CHEST', 'BACK', 'ABDOMEN', 'UPPER_ARM_L', 'UPPER_ARM_R', 'FOREARM_L', 'FOREARM_R']),
  preserveMask: KEEP_REGIONS,
  occludesBodyRegions: Object.freeze([]),
  declaredOpenings: Object.freeze(['neck_window', 'armhole.L', 'armhole.R', 'sleeve.L', 'sleeve.R', 'waist_open']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/wardrobe/legacy_wardrobe_zone_meta/dailyWorkwearSculptors.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

// Canonical body_cage_8head_v1 reference torso rings (cm): [y, cx, cz, halfW, frontDepth, backDepth]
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

function forgeTone(hex, x, y, z, amp = 0.05) {
  const h = (((x * 73856093) ^ (y * 19349663) ^ (z * 83492791)) >>> 0) % 9 - 4;
  const grain = 1 + (h / 4) * amp;
  const weave = ((y & 3) === 0 ? 0.975 : 1.015) * (((x * 3 + z) & 3) === 0 ? 0.98 : 1.015);
  return scaleLinearHex(hex, grain * weave) & 0xffffff;
}

function resolveForgePalette(opts) {
  const src = opts?.dyePalette && typeof opts.dyePalette === 'object' ? opts.dyePalette : {};
  const ember = normalizeHexNumber(src.primary, 0x623426);
  const apron = normalizeHexNumber(src.secondary, 0x3a261e);
  const plate = normalizeHexNumber(src.metal, 0x6c727a);
  const stitch = normalizeHexNumber(src.accent, 0x9c6238);
  return {
    primary: hexNumberToString(ember),
    secondary: hexNumberToString(apron),
    accent: hexNumberToString(stitch),
    metal: hexNumberToString(plate),
    ramps: {
      shirt: [
        scaleLinearHex(ember, 0.76),
        ember,
        scaleLinearHex(ember, 1.18),
        scaleLinearHex(ember, 0.88),
      ],
      apron: [
        scaleLinearHex(apron, 0.78),
        apron,
        scaleLinearHex(apron, 1.24),
        scaleLinearHex(apron, 0.90),
      ],
      plate: [
        scaleLinearHex(plate, 0.72),
        plate,
        scaleLinearHex(plate, 1.26),
        scaleLinearHex(plate, 0.86),
      ],
      stitch: [
        scaleLinearHex(stitch, 0.80),
        stitch,
        scaleLinearHex(stitch, 1.22),
      ],
    },
  };
}

function blockIdx(x, y, z, step, len) {
  const bx = Math.floor((x + 128) / step);
  const by = Math.floor((y + 128) / step);
  const bz = Math.floor((z + 128) / step);
  return Math.abs(bx * 7 + by * 13 + bz * 19) % len;
}

function forgeRegionForBone(bone, z) {
  if (bone === 'spine') return 'ABDOMEN';
  if (bone === 'upperArm.L') return 'UPPER_ARM_L';
  if (bone === 'upperArm.R') return 'UPPER_ARM_R';
  if (bone === 'forearm.L') return 'FOREARM_L';
  if (bone === 'forearm.R') return 'FOREARM_R';
  return z >= -1 ? 'CHEST' : 'BACK';
}

function assembleForgeShirt(opts) {
  const pal = resolveForgePalette(opts);
  const voxMap = new Map();

  const put = (x, y, z, color, material, bone) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (iy < 0) return;
    const region = forgeRegionForBone(bone, iz);
    voxMap.set(`${ix},${iy},${iz}`, { x: ix, y: iy, z: iz, color: color & 0xffffff, material, bone, region });
  };

  const torsoPow = 2.42;

  // 1. Heavy quilted smithing torso (y=94..148; collar capped at y=148 clearing halfling/gnome jaw flares)
  for (let y = 94; y <= 148; y += 1) {
    const [, , cz, bodyRx, bodyFront, bodyBack] = sampleRings(HERO_TORSO_RINGS, y);
    const isHem = y <= 98;
    const isWaistBelt = y >= 99 && y <= 103;
    const isYokeBand = y >= 138 && y <= 144;
    const isCollar = y >= 145;
    const bone = y <= 115 ? 'spine' : 'chest';

    let clearX = 1.15;
    let clearF = 1.35;
    let clearB = 1.38;
    let wall = 1.08;

    if (isHem) {
      clearX = 1.52;
      clearF = 1.40;
      clearB = 1.60;
      wall = 1.10;
    } else if (isWaistBelt) {
      clearX = 1.38;
      clearF = 1.40;
      clearB = 1.42;
      wall = 1.16;
    } else if (y <= 115) {
      clearX = 1.42;
      clearF = 1.38;
      clearB = 1.42;
      wall = 1.06;
    } else if (y <= 128) {
      clearX = 1.12;
      clearF = 1.36;
      clearB = 1.36;
      wall = 1.08;
    } else if (y <= 139) {
      clearX = 0.86;
      clearF = 0.88;
      clearB = 0.90;
      wall = 1.04;
    } else if (y <= 144) {
      clearX = 0.80;
      clearF = 0.80;
      clearB = 0.84;
      wall = 1.04;
    } else {
      clearX = 0.62;
      clearF = 0.65;
      clearB = 0.68;
      wall = 1.02;
    }

    const inRx = bodyRx + clearX;
    const outRx = inRx + wall;
    const baseInF = bodyFront + clearF;
    const baseInB = bodyBack + clearB;

    const zLo = Math.floor(cz - baseInB - wall - 5);
    const zHi = Math.ceil(cz + baseInF + wall + 5);
    const xLo = Math.floor(-outRx - 1);
    const xHi = Math.ceil(outRx + 1);

    for (let z = zLo; z <= zHi; z += 1) {
      if (z < -15 || z > 14) continue;
      const dz = z + 0.5 - cz;
      for (let x = xLo; x <= xHi; x += 1) {
        const dx = x + 0.5;
        const ax = Math.abs(dx);
        const spineW = Math.max(0, 1 - (ax / 19.2) ** 3);
        const hipW = Math.max(0, 1 - (ax / 21.0) ** 4);
        const chestW = Math.max(0, 1 - (ax / 16.2) ** 2);

        let frontEase = 0;
        let backEase = 0;
        if (isHem) {
          const hipPeak = Math.exp(-(((y - 92) / 6.5) ** 2));
          frontEase = (y >= 96 ? (y - 95) * 0.50 : 0.20) * spineW;
          backEase = (1.15 + hipPeak * 2.55 + (y >= 95 ? (y - 94) * 0.40 : 0)) * hipW;
        } else if (y <= 115) {
          const isMidBelly = y >= 99 && y <= 107;
          frontEase = (isMidBelly ? 3.50 : 2.25) * spineW;
          backEase = (y <= 103 ? 3.05 : 2.40) * spineW;
        } else if (y <= 131) {
          frontEase = (y <= 124 ? 1.40 : 0.25) * chestW;
          backEase = 1.25 * chestW;
        } else if (y <= 139) {
          backEase = 0.45 * chestW;
        }

        const effInF = baseInF + frontEase;
        const effOutF = effInF + wall;
        const effInB = baseInB + backEase;
        const effOutB = effInB + wall;

        const rOutZ = dz >= 0 ? effOutF : effOutB;
        const rInZ = dz >= 0 ? effInF : effInB;
        const nzO = Math.abs(dz) / rOutZ;
        if (nzO > 1.0) continue;
        const nzI = Math.abs(dz) / rInZ;

        const qO = (ax / outRx) ** torsoPow + nzO ** torsoPow;
        if (qO > 1.0) continue;
        const qI = (ax / inRx) ** torsoPow + nzI ** torsoPow;
        if (qI < 1.0) continue;

        // Open throat / collar front notch (clearing halfling/gnome jaw at y=146..148)
        if (y >= 145 && dz > 0.8 && ax < 7.8) continue;
        if (y >= 143 && dz > 1.5 && ax < 2.2 + (y - 143) * 0.8) continue;
        if (y >= 145 && Math.hypot(dx, z + 2.2) < 7.0) continue;

        // Clean elliptical armholes on chest (y=119..141) leaving shoulder yoke (142..145) & flank (116..118) sealed
        if (y >= 119 && y <= 141) {
          const armArch = Math.max(0, 1 - Math.abs(y - 130.5) / 12.5);
          const zLoArm = -6.8 - armArch * 1.4;
          const zHiArm = 5.2 + armArch * 1.2;
          const maxChestSideX = y <= 122 ? 16.2 : (y >= 139 ? 14.8 : bodyRx - 2.3);
          if (ax > maxChestSideX && dz > zLoArm && dz < zHiArm) continue;
        }
        // Lateral arm-channel clearance on spine waist (y=99..115)
        if (y >= 99 && y <= 115 && ax > 15.0 && dz > -6.5 && dz < 4.5) continue;
        // Lower hem stride vents, front riding notch, and Tiefling rear tail vent
        if (isHem && ax > 15.4 && dz > -6.5 && dz < 7.0) continue;
        if (y <= 96 && dz < -4.5 && ax <= 4.3) continue;
        if (y <= 94 && dz > 1.5 && ax <= 3.0) continue;

        const frontMask = dz > 2.5;
        const hwBib = y >= 133 ? 9.2 : 10.2;
        const chestGuard = frontMask && y >= 115 && y <= 137 && ax <= hwBib;
        const bibBorder = chestGuard && (ax >= hwBib - 1.2 || y === 115 || y === 137);
        const bibSeam = chestGuard && !bibBorder && Math.abs(ax - 4.0) < 0.8 && (y % 4 === 0);
        const rivet = chestGuard && !bibBorder && (y === 117 || y === 135 || y === 126) && (Math.abs(ax - 7.5) < 0.9 || ax < 0.9);
        const beltBuckle = isWaistBelt && dz > 5.0 && ax <= 2.8;
        const yokeRivet = isYokeBand && (y === 140 || y === 143) && (Math.abs(ax - 11.0) < 0.9 || Math.abs(ax - 14.5) < 0.9);
        const quiltLine = !chestGuard && !isWaistBelt && !isCollar && (((x + y) % 6 === 0) || ((x - y + 200) % 6 === 0));

        let color;
        let material = 'fabric';
        if (bibBorder || beltBuckle) {
          color = forgeTone(pal.ramps.plate[blockIdx(x, y, z, 2, pal.ramps.plate.length)], x, y, z, 0.035);
          material = 'forged_metal';
        } else if (rivet || yokeRivet) {
          color = forgeTone(pal.ramps.plate[blockIdx(x, y, z, 2, pal.ramps.plate.length)], x, y, z, 0.035);
          material = 'iron';
        } else if (bibSeam || quiltLine) {
          color = forgeTone(pal.ramps.stitch[blockIdx(x, y, z, 3, pal.ramps.stitch.length)], x, y, z, 0.045);
          material = 'fabric';
        } else if (chestGuard || isWaistBelt || isYokeBand || isCollar) {
          color = forgeTone(pal.ramps.apron[blockIdx(x, y, z, 3, pal.ramps.apron.length)], x, y, z, 0.05);
          material = 'fabric';
        } else {
          color = forgeTone(pal.ramps.shirt[blockIdx(x, y, z, 3, pal.ramps.shirt.length)], x, y, z, 0.055);
          material = 'fabric';
        }
        put(x, y, z, color, material, bone);
      }
    }
  }

  // 2. Rolled heavy smithing sleeves (upperArm.L/R y=112..140, zero shoulder bricks) & wrist cuffs (forearm.L/R y=104..111)
  const armPow = 2.25;
  for (const sgn of [-1, 1]) {
    const side = sgn < 0 ? 'L' : 'R';
    const uaBone = `upperArm.${side}`;
    const faBone = `forearm.${side}`;

    // Snug upper-arm quilted sleeve with dark shoulder yoke cap (y=134..140) and rolled band (y=123..126)
    for (let y = 112; y <= 140; y += 1) {
      const [, armCxR, armCz, armRx, armFront, armBack] = sampleRings(HERO_ARM_RINGS, y);
      const [, , torsoCz, torsoRx, torsoFront, torsoBack] = sampleRings(HERO_TORSO_RINGS, y);
      const cx = armCxR * sgn;
      const cz = armCz;

      const isShoulderCap = y >= 134;
      const isRolledBand = y >= 123 && y <= 126;
      const bandFlare = isRolledBand ? 0.25 : (isShoulderCap ? 0.18 : 0);
      const elbowEase = y <= 120 ? (121 - y) * 0.12 : 0;
      const midBump = Math.exp(-(((y - 126.5) / 2.6) ** 2)) * 0.30;

      const inRxLatBase = armRx + 1.55 + elbowEase * 0.25 + midBump * 0.4;
      const inRxLatRear = armRx + 1.78 + elbowEase * 0.85 + midBump;
      const inRxMed = armRx + 0.95;
      const inFront = armFront + (y >= 125 && y <= 135 ? 0.68 : 0.45);
      const inBackBase = armBack + (y <= 122 ? 1.15 : 1.48);
      const inBackOuter = armBack + (y <= 122 ? 1.35 : 1.75) + elbowEase * 0.30;
      const wall = 1.03 + bandFlare * 0.30;

      const maxX = Math.max(inRxLatRear, inRxMed) + wall + bandFlare;
      const maxB = inBackOuter + wall;
      const xLo = Math.floor(cx - maxX - 1);
      const xHi = Math.ceil(cx + maxX + 1);
      const zLo = Math.floor(cz - maxB - 1);
      const zHi = Math.ceil(cz + inFront + wall + 1);

      for (let z = zLo; z <= zHi; z += 1) {
        if (z < -15 || z > 14) continue;
        const dz = z + 0.5 - cz;
        const isRear = dz < 0;
        for (let x = xLo; x <= xHi; x += 1) {
          const dx = x + 0.5 - cx;
          const isOuter = dx * sgn >= 0;
          if (y >= 139 && !isOuter) continue;
          const rInX = isOuter ? (isRear ? inRxLatRear : inRxLatBase) : inRxMed;
          const rOutX = rInX + wall + (isOuter ? bandFlare * 0.45 : 0);
          const rInZ = isRear ? (isOuter ? inBackOuter : inBackBase) : inFront;
          const rOutZ = rInZ + wall;

          const nzO = Math.abs(dz) / rOutZ;
          if (nzO > 1.0) continue;
          const nzI = Math.abs(dz) / rInZ;
          const qO = (Math.abs(dx) / rOutX) ** armPow + nzO ** armPow;
          if (qO > 1.0) continue;
          const qI = (Math.abs(dx) / rInX) ** armPow + nzI ** armPow;
          if (qI < 1.0) continue;

          // Open medial axilla strip clearing torso ribcage across all 12 races
          const worldAbsX = Math.abs(x + 0.5);
          const torsoDz = z + 0.5 - torsoCz;
          const torsoRz = torsoDz >= 0 ? torsoFront : torsoBack;
          const insideTorsoMargin =
            (worldAbsX / (torsoRx + 2.5)) ** torsoPow + (Math.abs(torsoDz) / (torsoRz + 2.3)) ** torsoPow < 1.0;
          if (insideTorsoMargin) continue;
          if (dx * sgn < -armRx * 0.40 && worldAbsX < 21.8) continue;
          if (worldAbsX < torsoRx + 2.2 && Math.abs(torsoDz) < torsoRz + 1.5) continue;
          if (y >= 139 && worldAbsX < 23.5) continue;

          const isStripe = y === 127 || y === 117;
          const isShoulderTrim = y === 140 && isOuter;
          let col;
          let mat = 'fabric';
          if (isShoulderTrim) {
            col = forgeTone(pal.ramps.plate[blockIdx(x, y, z, 2, pal.ramps.plate.length)], x, y, z, 0.035);
            mat = 'forged_metal';
          } else if (isRolledBand || isShoulderCap) {
            col = forgeTone(pal.ramps.apron[blockIdx(x, y, z, 2, pal.ramps.apron.length)], x, y, z, 0.045);
          } else if (isStripe) {
            col = forgeTone(pal.ramps.stitch[blockIdx(x, y, z, 2, pal.ramps.stitch.length)], x, y, z, 0.045);
          } else {
            col = forgeTone(pal.ramps.shirt[blockIdx(x, y, z, 3, pal.ramps.shirt.length)], x, y, z, 0.055);
          }
          put(x, y, z, col, mat, uaBone);
        }
      }
    }

    // Snug rolled forge wrist cuffs on forearm.L/R (y=104..111) with NPC anterior forearm sweep (12/17 0-push)
    for (let y = 104; y <= 111; y += 1) {
      const [, armCxR, armCz, armRx, armFront, armBack] = sampleRings(HERO_ARM_RINGS, y);
      const cx = armCxR * sgn;
      const cz = armCz;

      const tLow = (111 - y) / 7;
      const cuffFlare = tLow > 0.45 ? (tLow - 0.45) * 0.45 : 0;
      const npcAntSweep = tLow * tLow * 1.05 + tLow * 0.78;
      const elbowFrontEase = y >= 108 ? (y - 107) * 0.48 : 0;

      const inRxLatBase = armRx + 2.02 + cuffFlare * 0.25;
      const inRxLatRear = armRx + 2.12 + cuffFlare * 0.25;
      const inRxMed = armRx + 1.12;
      const inFront = armFront + 1.12 + npcAntSweep + elbowFrontEase;
      const inBackBase = armBack + 1.50;
      const inBackOuter = armBack + 1.85;
      const wall = (y <= 106 ? 1.10 : 1.02) + cuffFlare * 0.20;

      const maxX = Math.max(inRxLatRear, inRxMed) + wall;
      const maxB = inBackOuter + wall;
      const xLo = Math.floor(cx - maxX - 1);
      const xHi = Math.ceil(cx + maxX + 1);
      const zLo = Math.floor(cz - maxB - 1);
      const zHi = Math.ceil(cz + inFront + wall + 1);

      for (let z = zLo; z <= zHi; z += 1) {
        if (z < -15 || z > 14) continue;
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
          if (worldAbsX < 23.0 && dx * sgn < -armRx * 0.25) continue;

          const isTrim = y === 104 || y === 111;
          const isRivet = y === 107 && isOuter && Math.abs(dz) < 1.5;
          const col = (isTrim || isRivet)
            ? forgeTone(pal.ramps.plate[blockIdx(x, y, z, 2, pal.ramps.plate.length)], x, y, z, 0.035)
            : forgeTone(pal.ramps.apron[blockIdx(x, y, z, 3, pal.ramps.apron.length)], x, y, z, 0.045);
          put(x, y, z, col, isTrim ? 'forged_metal' : (isRivet ? 'iron' : 'fabric'), faBone);
        }
      }
    }
  }

  // Group into wearableParts by bone
  const byBone = new Map();
  for (const v of voxMap.values()) {
    let list = byBone.get(v.bone);
    if (!list) {
      list = [];
      byBone.set(v.bone, list);
    }
    list.push(v);
  }
  const wearableParts = [];
  for (const [bone, voxels] of byBone.entries()) {
    wearableParts.push({ bone, voxels });
  }

  const wearable = {
    id: ITEM_ID,
    name: 'Forge Heatguard Shirt',
    voxelSizeMeters: VS_M,
    hostSlot: 'upper_outfit',
    rigSchema: 'voxel_v3_wearable',
    cageId: 'body_cage_8head_v1',
    mountSlot: 'outer_top',
    layer: 3,
    occludesBodyRegions: [],
    wearableParts,
  };
  return { wearable, pal, allVoxels: [...voxMap.values()] };
}

function buildGridFromVoxels(allVoxels, lodLevel) {
  let minX = Infinity, minY = Infinity, minZ = Infinity;
  let maxX = -Infinity, maxY = -Infinity, maxZ = -Infinity;
  for (const v of allVoxels) {
    if (v.x < minX) minX = v.x;
    if (v.y < minY) minY = v.y;
    if (v.z < minZ) minZ = v.z;
    if (v.x > maxX) maxX = v.x;
    if (v.y > maxY) maxY = v.y;
    if (v.z > maxZ) maxZ = v.z;
  }
  const matIndex = new Map();
  MAT_KEYS.forEach((m, i) => matIndex.set(m, i + 1));

  if (lodLevel >= 1) {
    const sx = Math.max(1, Math.ceil((maxX - minX + 1) / 2) + 2);
    const sy = Math.max(1, Math.ceil((maxY - minY + 1) / 2) + 2);
    const sz = Math.max(1, Math.ceil((maxZ - minZ + 1) / 2) + 2);
    const g = new VoxelCraftGrid(sx, sy, sz, { voxelSizeMeters: VS_M * 2, materialKeys: MAT_KEYS });
    for (const v of allVoxels) {
      const gx = Math.floor((v.x - minX) / 2) + 1;
      const gy = Math.floor((v.y - minY) / 2) + 1;
      const gz = Math.floor((v.z - minZ) / 2) + 1;
      g.set(gx, gy, gz, v.color, matIndex.get(v.material) || 1);
    }
    return g;
  }

  const sx = Math.max(1, maxX - minX + 3);
  const sy = Math.max(1, maxY - minY + 3);
  const sz = Math.max(1, maxZ - minZ + 3);
  const g = new VoxelCraftGrid(sx, sy, sz, { voxelSizeMeters: VS_M, materialKeys: MAT_KEYS });
  for (const v of allVoxels) {
    g.set(v.x - minX + 1, v.y - minY + 1, v.z - minZ + 1, v.color, matIndex.get(v.material) || 1);
  }
  return g;
}

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const { wearable, pal, allVoxels } = assembleForgeShirt(o);
  if (o.mode === 'wearable') return wearable;

  const lodLevel = (o.lodLevel ?? o.lod ?? 0) >= 1 ? 1 : 0;
  const g = buildGridFromVoxels(allVoxels, lodLevel);
  const handle = buildCraftAssetHandle(ITEM_ID, g, {
    lodLevel,
    id: ITEM_ID,
    entryId: ITEM_ID,
    slot: 'upper_outfit',
    hostSlot: 'upper_outfit',
    mountSlots: ['outer_top'],
    layer: 3,
    shellOffsetMeters: OFFSET_M,
    clearanceM: OFFSET_M,
    optTier: 'G-OPT1',
    materialId: 'fabric',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VS_M },
  });

  return {
    ...handle,
    stats: { ...handle.stats, drawBatches: handle.stats?.drawCalls ?? MAT_KEYS.length },
    wearable,
    grid: g,
    materialKeys: MAT_KEYS,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VS_M },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: VS_M },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
