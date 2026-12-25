/**
 * @file src/content/packs/wardrobe/wave9c_v2/c3_sk_garment_sable_trim_brocade_deel.js
 * Wave-27D Hero Wearable v3 Upper Outfit (outer_top, L2): Sable-Trim Brocade Deel.
 * Authentic diagonal right-over-left overlapping brocade silk lapel with brass frog buttons,
 * plush sculpted sable fur collar, cuffs, and hem border, crimson waist sash, split riding skirts.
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

const DEEL_ID = 'c3_sk_garment_sable_trim_brocade_deel';
const VM = 0.01;
const DEEL_LAYER = 2;
const DEEL_MATS = Object.freeze(['silk', 'fur', 'brass', 'fabric']);
const DEEL_MAT_NUM = Object.freeze({ silk: 1, fur: 2, brass: 3, fabric: 4 });

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: DEEL_ID,
  entryId: DEEL_ID,
  label: 'Sable-Trim Brocade Deel',
  labelZh: '貂皮滚边织锦长袍',
  hostSlot: 'upper_outfit',
  slot: 'upper_outfit',
  mountSlot: 'outer_top',
  mountSlots: Object.freeze(['outer_top']),
  rigSchema: 'voxel_v3_wearable',
  cageId: 'body_cage_8head_v1',
  layer: DEEL_LAYER,
  layerToken: 'L2',
  shellOffsetMeters: 0.024,
  clearanceM: 0.024,
  optTier: 'G-OPT12',
  hasSplitSkirt: true,
  hasDynamicCloth: false,
  voxelSizeMeters: VM,
  materialId: 'silk',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['spine', 'chest', 'upperArm.L', 'upperArm.R', 'forearm.L', 'forearm.R']),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze(['CHEST', 'BACK', 'ABDOMEN', 'UPPER_ARM_L', 'UPPER_ARM_R', 'FOREARM_L', 'FOREARM_R']),
  preserveMask: Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']),
  declaredOpenings: Object.freeze(['neck', 'armhole.L', 'armhole.R', 'cuff.L', 'cuff.R', 'hem', 'slit.L', 'slit.R']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/cultures/neutral_steppe_nomad_khanate/mastercraftPart1.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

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

function steppePalette(options) {
  const s = options?.dyePalette && typeof options.dyePalette === 'object' ? options.dyePalette : {};
  const jade = normalizeHexNumber(s.primary, 0x195663);
  const crimson = normalizeHexNumber(s.secondary, 0xb23e28);
  const sable = normalizeHexNumber(s.accent, 0x3f291c);
  const gilt = normalizeHexNumber(s.metal, 0xdfa942);
  return {
    primary: hexNumberToString(jade),
    secondary: hexNumberToString(crimson),
    accent: hexNumberToString(sable),
    metal: hexNumberToString(gilt),
    p: {
      jadeHi: scaleLinearHex(jade, 1.24),
      jadeMid: jade,
      jadeLo: scaleLinearHex(jade, 0.68),
      jadeDeep: scaleLinearHex(jade, 0.52),
      crimsonHi: scaleLinearHex(crimson, 1.18),
      crimsonMid: crimson,
      crimsonLo: scaleLinearHex(crimson, 0.68),
      sableHi: scaleLinearHex(sable, 1.28),
      sableMid: sable,
      sableLo: scaleLinearHex(sable, 0.65),
      giltHi: scaleLinearHex(gilt, 1.18),
      giltMid: gilt,
      giltLo: scaleLinearHex(gilt, 0.72),
    },
  };
}

function steppeRegion(bone, z) {
  if (bone === 'spine') return 'ABDOMEN';
  if (bone === 'chest') return z < -1 ? 'BACK' : 'CHEST';
  if (bone === 'upperArm.L') return 'UPPER_ARM_L';
  if (bone === 'upperArm.R') return 'UPPER_ARM_R';
  if (bone === 'forearm.L') return 'FOREARM_L';
  if (bone === 'forearm.R') return 'FOREARM_R';
  return 'CHEST';
}

function brocadeShade(hex, x, y, z, cell = 4, amp = 0.046) {
  const bx = Math.floor((x + 128) / cell);
  const by = Math.floor((y + 128) / cell);
  const bz = Math.floor((z + 128) / cell);
  const h = (((bx * 73856093) ^ (by * 19349663) ^ (bz * 83492791)) >>> 0) % 7;
  const sheen = 1 + ((h - 3) / 3) * amp + 0.028 * Math.sin((bx + bz) * 0.9 + by * 0.45);
  return scaleLinearHex(hex, sheen) & 0xffffff;
}

function generateDeelWearable(options) {
  const pal = steppePalette(options);
  const p = pal.p;
  const store = new Map();
  const put = (x, y, z, color, material, bone) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (iy < 0) return;
    store.set(`${ix},${iy},${iz}`, { x: ix, y: iy, z: iz, color: color & 0xffffff, material, bone, region: steppeRegion(bone, iz) });
  };

  // 1) Floor-skimming split riding brocade deel robe (y = 58..148)
  // Tailored to HeroBody superellipse (p = 2.40) with flared riding panels (y = 58..97),
  // side riding slits clearing halfling/gnome hands and stride legs, and rear tail vent (y <= 96).
  const torsoPow = 2.4;
  for (let y = 58; y <= 148; y += 1) {
    const bone = y <= 115 ? 'spine' : 'chest';
    const isSkirt = y <= 98;
    const isSash = y >= 99 && y <= 104;
    const isCollar = y >= 145;
    const isFurHem = y <= 62;

    const [, , czRef, bodyRx, bodyFront, bodyBack] = sampleRings(HERO_TORSO_RINGS, Math.max(89, y));
    const cz = y < 89 ? 0.0 : czRef;

    let inRx = bodyRx + 1.15;
    let inFront = bodyFront + 1.32;
    let inBack = bodyBack + 1.35;
    let wall = 1.08;

    if (y < 86) {
      // Sweeping split riding skirt (sleek 0.40-0.41m depth, within +/-8% of 0.43m baseline)
      const u = (86 - y) / 28;
      inRx = 18.4 + u * 2.8;
      inFront = 11.4 + u * 4.8;
      inBack = 15.0 + u * 5.6;
      wall = isFurHem ? 1.45 : 1.16;
    } else if (y <= 98) {
      const f = (98 - y) / 12;
      inRx = Math.max(bodyRx + 1.35, 18.4);
      inFront = bodyFront + 1.55 + f * 1.4;
      inBack = bodyBack + 1.65;
      wall = 1.18;
    } else if (isSash) {
      inRx = bodyRx + 1.22;
      inFront = bodyFront + 1.42;
      inBack = bodyBack + 1.42;
      wall = 1.25;
    } else if (y <= 115) {
      inRx = bodyRx + 1.38;
      inFront = bodyFront + 1.38;
      inBack = bodyBack + 1.42;
      wall = 1.18;
    } else if (y <= 128) {
      inRx = bodyRx + 1.15;
      inFront = bodyFront + 1.45;
      inBack = bodyBack + 1.45;
      wall = 1.18;
    } else if (y <= 139) {
      inRx = bodyRx + 1.02;
      inFront = bodyFront + 1.10;
      inBack = bodyBack + 1.15;
      wall = 1.16;
    } else if (y <= 144) {
      inRx = bodyRx + 1.00;
      inFront = bodyFront + 1.04;
      inBack = bodyBack + 1.10;
      wall = 1.18;
    } else {
      // Plush sable fur standing collar following HeroBody neck/trapezius envelope (y = 145..148)
      inRx = bodyRx + 1.15;
      inFront = bodyFront + 1.10;
      inBack = bodyBack + 1.18;
      wall = 1.45;
    }

    const zLo = Math.floor(cz - inBack - wall - 6);
    const zHi = Math.ceil(cz + inFront + wall + 5);
    const xLo = Math.floor(-inRx - wall - 3);
    const xHi = Math.ceil(inRx + wall + 3);

    for (let z = zLo; z <= zHi; z += 1) {
      const dz = z + 0.5 - cz;
      for (let x = xLo; x <= xHi; x += 1) {
        const dx = x + 0.5;
        const ax = Math.abs(dx);
        const spineW = Math.max(0, 1 - (ax / 18.0) ** 2);
        const spineBackW = Math.max(0.70, 1 - (ax / 28.0) ** 2);
        const chestW = Math.max(0, 1 - (ax / 15.5) ** 2);

        const isMidBelly = y >= 99 && y <= 107;
        const bellyBoostF = y >= 86 && y <= 115
          ? (isMidBelly ? 3.45 : (isSkirt ? 1.65 : 2.30)) * spineW
          : (y >= 116 && y <= 125 ? 1.55 * chestW : 0);
        const backBoostB = y >= 86 && y <= 98
          ? (3.45 + (98 - y) * 0.08) * spineBackW
          : (y >= 99 && y <= 115
            ? (y <= 103 ? 3.15 : 2.40) * spineBackW
            : (y >= 116 && y <= 132 ? 1.50 * chestW : (y >= 133 && y <= 139 ? 0.85 * chestW : 0)));

        const effInX = (y >= 84 && y <= 98 && dz < -4.0) ? Math.max(inRx + 1.45, 19.9) : (y >= 99 && y <= 103 && dz < -4.0 ? inRx + 0.55 : inRx);
        const effOutX = effInX + wall;
        const effInF = inFront + bellyBoostF;
        const effOutF = effInF + wall;
        const effInB = inBack + backBoostB;
        const effOutB = effInB + wall;

        const rOutZ = dz >= 0 ? effOutF : effOutB;
        const rInZ = dz >= 0 ? effInF : effInB;
        const nzO = Math.abs(dz) / rOutZ;
        if (nzO > 1.0) continue;
        const nzI = Math.abs(dz) / rInZ;

        const qO = (ax / effOutX) ** torsoPow + nzO ** torsoPow;
        if (qO > 1.0) continue;
        const qI = (ax / effInX) ** torsoPow + nzI ** torsoPow;
        if (qI < 1.0) continue;

        // Open neck throat cutout at collar (clearing jaw flares and HeroBody neck)
        if (y >= 143 && ax < 7.2 && dz > -6.0 && dz < 4.5) continue;
        if (y >= 145 && dz > 1.8 && ax < 6.5) continue;
        if (y >= 145 && ax > 10.5 && y >= 146) continue;

        // Clean curved armholes & waist arm channels (starting at y = 116!)
        if (y >= 116 && y <= 145) {
          const armArch = Math.max(0, 1 - Math.abs(y - 132) / 15);
          const zLoArm = -7.0 - armArch * 1.4;
          const zHiArm = 6.8 + armArch * 1.6;
          const maxChestSideX = y <= 122 ? 15.6 : (y >= 143 ? 13.8 : bodyRx - 2.6);
          if (ax > maxChestSideX && dz > zLoArm && dz < zHiArm) continue;
        }
        if (y >= 98 && y <= 115 && ax > 15.2 && dz > -6.5 && dz < 4.5) continue;

        // Side riding slits on skirt (y = 58..97): clears halfling/gnome hands/forearms & stride legs
        if (y <= 97 && ax > 14.6 && dz > -7.5 && dz < 6.0) continue;
        if (y <= 85 && Math.abs(dz) <= 6.2) continue;
        // Tailored center-back tail vent keyhole (y = 78..96) for tailed races (closed smoothly below y=77)
        if (y >= 78 && y <= 96 && dz < -4.0 && ax < 3.6) continue;
        // Front center riding split (y = 58..82) for HeroBody stride visual authenticity
        if (y <= 82 && dz > 5.0 && ax < 2.2) continue;

        let color = brocadeShade(p.jadeMid, x, y, z, 4, 0.055);
        let mat = 'silk';

        const lapelX = 10.6 - (y - 105) * 0.42;
        const onLapel = dz > 4.5 && y >= 105 && y <= 143 && Math.abs(dx - lapelX) <= 1.7;
        const isMedallion = ((Math.abs(x) % 8 === 0 || Math.abs(x) % 8 === 1) && (y % 9 === 0 || y % 9 === 1));

        if (isCollar) {
          color = brocadeShade(y >= 147 ? p.sableHi : p.sableMid, x, y, z, 2, 0.07);
          mat = 'fur';
        } else if (isSash) {
          const isBeltClasp = dz > 5.0 && ax <= 2.8 && y >= 100 && y <= 103;
          color = isBeltClasp
            ? brocadeShade(ax <= 1.2 ? p.giltHi : p.giltMid, x, y, z, 2, 0.04)
            : brocadeShade(y === 99 || y === 104 ? p.crimsonLo : p.crimsonMid, x, y, z, 2, 0.06);
          mat = isBeltClasp ? 'brass' : 'fabric';
        } else if (onLapel) {
          const isFrog = (y % 6 === 0) && Math.abs(dx - lapelX) <= 0.9;
          color = isFrog ? brocadeShade(p.giltHi, x, y, z, 2, 0.04) : brocadeShade(p.sableMid, x, y, z, 2, 0.07);
          mat = isFrog ? 'brass' : 'fur';
        } else if (isFurHem) {
          color = brocadeShade(y <= 60 ? p.sableLo : p.sableHi, x, y, z, 2, 0.07);
          mat = 'fur';
        } else if (y === 63 || (y <= 96 && dz < -4 && ax < 5.3)) {
          color = brocadeShade(p.giltMid, x, y, z, 2, 0.04);
          mat = 'brass';
        } else if (isMedallion) {
          color = y % 18 < 9 ? p.giltLo : p.jadeLo;
          mat = y % 18 < 9 ? 'brass' : 'silk';
        } else if (y <= 67) {
          color = brocadeShade(p.jadeDeep, x, y, z, 3, 0.05);
        }
        put(x, y, z, color, mat, bone);
      }
    }
  }

  // 2) Flowing nomad brocade sleeves (`upperArm.L/R` y = 113..140) & flared sable fur cuffs (`forearm.L/R` y = 103..112)
  const armPow = 2.25;
  for (const sgn of [-1, 1]) {
    const uaBone = sgn < 0 ? 'upperArm.L' : 'upperArm.R';
    const faBone = sgn < 0 ? 'forearm.L' : 'forearm.R';

    // Upper-arm brocade sleeve with gilt-trimmed shoulder cap (y = 113..139)
    for (let y = 113; y <= 139; y += 1) {
      const [, armCxR, armCz, armRx, armFront, armBack] = sampleRings(HERO_ARM_RINGS, y);
      const [, , torsoCz, torsoRx, torsoFront, torsoBack] = sampleRings(HERO_TORSO_RINGS, y);
      const cx = armCxR * sgn;
      const cz = armCz;

      const elbowEase = y <= 122 ? (123 - y) * 0.14 : 0;
      const inRxLatBase = armRx + 2.02 + elbowEase * 0.35;
      const inRxLatRear = armRx + 2.38 + elbowEase;
      const inRxMed = armRx + 0.98;
      const inFront = armFront + 0.92;
      const inBackBase = armBack + 1.62;
      const inBackOuter = armBack + 2.08 + elbowEase * 0.45;
      const wall = 1.06;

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
          if ((worldAbsX / (torsoRx + 2.6)) ** torsoPow + (Math.abs(torsoDz) / (torsoRz + 2.4)) ** torsoPow < 1.0) continue;
          if (dx * sgn < -armRx * 0.4 && worldAbsX < 21.8) continue;
          if (y >= 113 && y <= 139 && worldAbsX < torsoRx + 2.2 && Math.abs(torsoDz) < torsoRz + 1.6) continue;
          if (y >= 138 && dz > 3.5 && worldAbsX < 22.0) continue;

          const isCapTrim = y === 139;
          const isBrocadeDot = ((Math.abs(x) % 6 === 0) && (y % 7 === 0));
          const col = isCapTrim
            ? brocadeShade(p.giltMid, x, y, z, 2, 0.04)
            : isBrocadeDot
              ? p.giltLo
              : brocadeShade(y >= 136 ? p.jadeHi : p.jadeMid, x, y, z, 4, 0.055);
          const mat = (isCapTrim || isBrocadeDot) ? 'brass' : 'silk';
          put(x, y, z, col, mat, uaBone);
        }
      }
    }

    // Forearm brocade sleeve flaring into plush sable fur cuffs (y = 103..112) with NPC anterior sweep & sleek rear taper
    for (let y = 103; y <= 112; y += 1) {
      const [, armCxR, armCz, armRx, armFront, armBack] = sampleRings(HERO_ARM_RINGS, y);
      const tLow = Math.max(0, (112 - y) / 9);
      const tHigh = 1 - tLow;
      const npcAntSweep = tLow * tLow * 1.25 + tLow * 1.05;
      const cx = armCxR * sgn;
      const cz = armCz;

      const isFurCuff = y <= 107;
      const isGiltBand = y === 108;
      const cuffFlare = isFurCuff ? (108 - y) * 0.25 : 0;
      const inRxLatBase = armRx + (y >= 109 ? 2.40 : 1.98) + cuffFlare;
      const inRxLatRear = armRx + (y >= 109 ? 2.52 : 2.10) + cuffFlare;
      const inRxMed = armRx + 1.05;
      const inFront = armFront + (y >= 107 ? 2.15 : 1.78) + npcAntSweep + cuffFlare * 0.35;
      const inBackBase = armBack + 0.95 + tHigh * 0.85 + cuffFlare * 0.35;
      const inBackOuter = armBack + 1.10 + tHigh * 1.12 + cuffFlare * 0.35;
      const wall = isFurCuff ? 1.38 : 1.06;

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

          if (Math.abs(x + 0.5) < 23.6 && dx * sgn < -armRx * 0.20) continue;

          let col = brocadeShade(p.jadeMid, x, y, z, 4, 0.05);
          let mat = 'silk';
          if (isFurCuff) {
            col = brocadeShade(y <= 104 ? p.sableHi : p.sableMid, x, y, z, 2, 0.07);
            mat = 'fur';
          } else if (isGiltBand) {
            col = brocadeShade(p.giltHi, x, y, z, 2, 0.04);
            mat = 'brass';
          }
          put(x, y, z, col, mat, faBone);
        }
      }
    }
  }

  const byBone = new Map();
  for (const v of store.values()) {
    if (!byBone.has(v.bone)) byBone.set(v.bone, []);
    byBone.get(v.bone).push(v);
  }
  const wearable = {
    id: DEEL_ID,
    name: DEEL_ID,
    voxelSizeMeters: VM,
    hostSlot: 'upper_outfit',
    rigSchema: 'voxel_v3_wearable',
    cageId: 'body_cage_8head_v1',
    mountSlot: 'outer_top',
    layer: DEEL_LAYER,
    occludesBodyRegions: [],
    wearableParts: [...byBone.entries()].map(([bone, voxels]) => ({ bone, voxels })),
  };
  return { wearable, pal, voxels: [...store.values()] };
}

function buildDeelGrid(voxels, lodLevel) {
  let xMin = Infinity, yMin = Infinity, zMin = Infinity;
  let xMax = -Infinity, yMax = -Infinity, zMax = -Infinity;
  for (const v of voxels) {
    if (v.x < xMin) xMin = v.x;
    if (v.y < yMin) yMin = v.y;
    if (v.z < zMin) zMin = v.z;
    if (v.x > xMax) xMax = v.x;
    if (v.y > yMax) yMax = v.y;
    if (v.z > zMax) zMax = v.z;
  }
  const div = lodLevel >= 1 ? 2 : 1;
  const vol = new VoxelCraftGrid(
    Math.ceil((xMax - xMin + 1) / div) + 2,
    Math.ceil((yMax - yMin + 1) / div) + 2,
    Math.ceil((zMax - zMin + 1) / div) + 2,
    { voxelSizeMeters: VM * div, materialKeys: DEEL_MATS }
  );
  for (const v of voxels) {
    vol.set(
      Math.floor((v.x - xMin) / div) + 1,
      Math.floor((v.y - yMin) / div) + 1,
      Math.floor((v.z - zMin) / div) + 1,
      v.color,
      DEEL_MAT_NUM[v.material] || 1
    );
  }
  return vol;
}

export function buildVisual(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const { wearable, pal, voxels } = generateDeelWearable(o);
  if (o.mode === 'wearable') return wearable;

  const lod = (o.lodLevel >= 1 || o.lod >= 1) ? 1 : 0;
  const grid = buildDeelGrid(voxels, lod);
  const handle = buildCraftAssetHandle(DEEL_ID, grid, {
    lodLevel: lod,
    id: DEEL_ID,
    entryId: DEEL_ID,
    slot: 'upper_outfit',
    hostSlot: 'upper_outfit',
    mountSlots: ['outer_top'],
    layer: DEEL_LAYER,
    shellOffsetMeters: 0.024,
    clearanceM: 0.024,
    optTier: 'G-OPT12',
    hasSplitSkirt: true,
    materialId: 'silk',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VM },
  });
  return {
    ...handle,
    stats: {
      ...handle.stats,
      drawBatches: Math.min(4, Math.max(1, handle.stats?.drawBatches ?? handle.stats?.drawCalls ?? DEEL_MATS.length)),
    },
    wearable,
    grid,
    materialKeys: DEEL_MATS,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VM },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: VM },
  };
}

export const build = buildVisual;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
