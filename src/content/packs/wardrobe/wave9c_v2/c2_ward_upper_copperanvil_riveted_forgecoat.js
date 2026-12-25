/**
 * @file src/content/packs/wardrobe/wave9c_v2/c2_ward_upper_copperanvil_riveted_forgecoat.js
 * Wave-27A Hero V3 Upper Outfit (L3): Copperanvil Riveted Forgecoat.
 * Heavy smithing coat with segmented pelvis/spine/chest plates, riveted copper apron trim,
 * notched standing collar with warm lining, forged shoulder guards, and heat-mitt cuffs.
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

const COAT_ID = 'c2_ward_upper_copperanvil_riveted_forgecoat';
const CELL_M = 0.01;
const LAYER_ID = 3;
const OFFSET_M = 0.04;
const FORGE_MATS = Object.freeze(['fabric', 'brass', 'forged_metal', 'iron']);
const SAFE_ZONES = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: COAT_ID,
  entryId: COAT_ID,
  label: 'Copperanvil Riveted Forgecoat',
  labelZh: '铜砧铆钉锻造大衣',
  hostSlot: 'upper_outfit',
  slot: 'upper_outfit',
  mountSlot: 'outer_top',
  mountSlots: Object.freeze(['outer_top']),
  layer: LAYER_ID,
  layerToken: 'L3',
  shellOffsetMeters: OFFSET_M,
  clearanceM: OFFSET_M,
  rigSchema: 'voxel_v3_wearable',
  cageId: 'body_cage_8head_v1',
  optTier: 'G-OPT12',
  hasSplitSkirt: true,
  hasDynamicCloth: false,
  voxelSizeMeters: CELL_M,
  materialId: 'fabric',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze([
    'spine', 'chest',
    'upperArm.L', 'upperArm.R', 'forearm.L', 'forearm.R',
  ]),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze(['CHEST', 'BACK', 'ABDOMEN', 'UPPER_ARM_L', 'UPPER_ARM_R', 'FOREARM_L', 'FOREARM_R']),
  preserveMask: SAFE_ZONES,
  declaredOpenings: Object.freeze(['neck', 'armhole.L', 'armhole.R', 'cuff.L', 'cuff.R', 'hem', 'slit.L', 'slit.R']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal']),
  expectedConnectedComponents: 1,
  sourceRefPath: 'src/content/packs/wardrobe/mastercraftPart1.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

// Canonical body_cage_8head_v1 reference torso rings (cm): [y, cx, cz, halfW, frontDepth, backDepth]
const HERO_TORSO_RINGS = Object.freeze([
  [76, 0, -0.3, 17.0, 9.0, 9.5],
  [84, 0, -0.2, 17.1, 8.9, 9.8],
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
  [146, 17.5, -1.5, 2.6, 3.2, 3.2],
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

function tint(hex, factor) {
  return scaleLinearHex(hex, factor);
}

function craftTone(hex, x, y, z, amp = 0.045) {
  const h = (((x * 73856093) ^ (y * 19349663) ^ (z * 83492791)) >>> 0) % 9 - 4;
  const grain = 1 + (h / 4) * amp;
  const seam = ((y & 3) === 0 ? 0.98 : 1.015) * (((x + z) & 3) === 0 ? 0.985 : 1.01);
  return scaleLinearHex(hex, grain * seam) & 0xffffff;
}

function forgeColors(opts) {
  const src = opts?.dyePalette && typeof opts.dyePalette === 'object' ? opts.dyePalette : {};
  const hide = normalizeHexNumber(src.primary, 0x4d3122);
  const soot = normalizeHexNumber(src.secondary, 0x2b2624);
  const copper = normalizeHexNumber(src.metal, 0xcf7844);
  const steel = normalizeHexNumber(src.accent, 0x626a73);
  return {
    primary: hexNumberToString(hide),
    secondary: hexNumberToString(soot),
    accent: hexNumberToString(steel),
    metal: hexNumberToString(copper),
    p: {
      hide,
      hideHi: tint(hide, 1.24),
      hideDk: tint(hide, 0.72),
      soot,
      sootDk: tint(soot, 0.72),
      copper,
      copperHi: tint(copper, 1.28),
      copperDk: tint(copper, 0.68),
      steel,
      steelDk: tint(steel, 0.70),
      steelHi: tint(steel, 1.25),
      lining: 0x8a5b38,
      liningDk: 0x684227,
    },
  };
}

function createForgeMap() {
  const data = new Map();
  const write = (x, y, z, color, material, bone, region) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    data.set(`${ix},${iy},${iz}`, {
      x: ix,
      y: iy,
      z: iz,
      color: color & 0xffffff,
      material,
      bone,
      region,
    });
  };
  return { data, write };
}

function buildForgeBody(fm, pal) {
  const p = pal.p;
  const torsoPow = 2.42;

  // Continuous contoured smithing coat: split coat-tails (y=77..98, spine),
  // riveted utility belt & midriff (y=99..115, spine), armored chest & notched collar (y=116..148, chest).
  for (let y = 77; y <= 148; y += 1) {
    const [, , cz, bodyRx, bodyFront, bodyBack] = sampleRings(HERO_TORSO_RINGS, y);
    const isSkirt = y <= 98;
    const isBelt = y >= 99 && y <= 104;
    const isCollar = y >= 145;
    const bone = y <= 115 ? 'spine' : 'chest';

    // Tight L3 tailored clearance clearing all 12 admissible races at [0,0,0] push
    let clearX = 1.15;
    let clearF = 1.32;
    let clearB = 1.35;
    let wall = 1.24;

    if (isSkirt) {
      const flare = (98 - y) / 21;
      clearX = 1.32 + flare * 0.12;
      clearF = 1.22 + flare * 0.10;
      clearB = 1.28 + flare * 0.08;
      wall = 1.22;
    } else if (isBelt) {
      clearX = 1.32;
      clearF = 1.36;
      clearB = 1.36;
      wall = 1.38;
    } else if (y <= 115) {
      clearX = 1.34;
      clearF = 1.34;
      clearB = 1.40;
      wall = 1.25;
    } else if (y <= 128) {
      clearX = 1.10;
      clearF = 1.32;
      clearB = 1.32;
      wall = 1.26;
    } else if (y <= 140) {
      clearX = 0.96;
      clearF = 1.00;
      clearB = 1.02;
      wall = 1.22;
    } else if (y <= 144) {
      clearX = 0.92;
      clearF = 0.92;
      clearB = 0.94;
      wall = 1.16;
    } else {
      // Snug notched standing forge collar hugging neck below halfling/gnome jaw flare
      clearX = 0.82;
      clearF = 0.78;
      clearB = 0.82;
      wall = 1.08;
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

        // Localized anatomical front/back contour easing across buttocks, belly & lower chest
        // Broad flat hip/waist profile eliminates rear-lateral corner hits while keeping total sizeZ <= 0.31m.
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

        // Open notched collar front cutout (y=141..148) for clean neck/chin clearance
        if (y >= 141 && dz > 1.0 && ax <= 2.6 + (y - 141) * 0.75) continue;
        if (y >= 146 && dz > 0.5 && ax < 7.8) continue;

        // Clean full-height elliptical armholes on chest (y=116..145) clearing hanging & raised arms
        if (y >= 116 && y <= 145) {
          const armArch = Math.max(0, 1 - Math.abs(y - 131) / 15.5);
          const zLoArm = -7.0 - armArch * 1.5;
          const zHiArm = 5.4 + armArch * 1.4;
          const maxChestSideX = y <= 122 ? 15.6 : (y >= 143 ? 13.4 : bodyRx - 2.7);
          if (ax > maxChestSideX && dz > zLoArm && dz < zHiArm) continue;
        }

        // Lateral arm-channel clearance on spine waist (y=99..115) clearing halfling/gnome hanging arms
        if (y >= 99 && y <= 115 && ax > 15.0 && dz > -6.5 && dz < 4.5) continue;

        // Split lower smithing coat-tails (y=77..98):
        // - Wide side stride vents clearing hanging forearms/hands on halfling/gnome
        if (isSkirt && ax > 15.4 && dz > -6.5 && dz < 7.2) continue;
        // - Clean symmetric front riding split clearing thighs in stride poses
        if (y <= 94 && dz > 1.5 && ax <= 3.6 + (94 - y) * 0.30) continue;
        // - Centered rear vent clearing tailed races (cinder_tiefling tail at y<=96, |x|<=4)
        if (y <= 96 && dz < -4.5 && ax <= 4.3) continue;

        const region = bone === 'chest' ? (dz < -1 ? 'BACK' : 'CHEST') : (dz < -1 ? 'BACK' : 'ABDOMEN');

        // 1. Standing forged collar with warm lining (y=145..148)
        if (isCollar) {
          const isInner = qI < 1.24;
          const col = y === 148 ? p.steelHi : (isInner ? (y === 147 ? p.lining : p.liningDk) : p.steel);
          const mat = isInner && y < 148 ? 'fabric' : 'forged_metal';
          fm.write(x, y, z, craftTone(col, x, y, z, 0.035), mat, bone, region);
          continue;
        }

        // 2. Riveted utility waist belt with copper anvil buckle (y=99..104)
        if (isBelt) {
          const isBuckle = dz > 4.5 && ax <= 3.3 && y >= 100 && y <= 103;
          if (isBuckle) {
            const inner = ax <= 1.5 && y >= 101 && y <= 102;
            fm.write(x, y, z, craftTone(inner ? p.copperDk : p.copperHi, x, y, z, 0.03), 'brass', bone, region);
          } else {
            const isStud = y === 102 && Math.round(ax) % 4 === 0;
            fm.write(x, y, z, craftTone(isStud ? p.copperHi : p.sootDk, x, y, z, 0.04), isStud ? 'brass' : 'fabric', bone, region);
          }
          continue;
        }

        // 3. Lower split forge coat-tails (y=77..98)
        if (isSkirt) {
          if (y <= 79) {
            fm.write(x, y, z, craftTone(y === 77 ? p.steelDk : p.steel, x, y, z, 0.04), 'forged_metal', bone, region);
            continue;
          }
          const isRivet = dz > 0 && (y === 82 || y === 89 || y === 95) && (Math.round(ax) === 9 || Math.round(ax) === 14);
          if (isRivet) {
            fm.write(x, y, z, craftTone(p.copperHi, x, y, z, 0.025), 'brass', bone, region);
            continue;
          }
          const splitEdge = y <= 94 && dz > 1.5 && Math.abs(ax - (3.6 + (94 - y) * 0.30)) <= 1.3;
          const rearVentTrim = y <= 96 && dz < -4.5 && Math.abs(ax - 4.3) <= 1.2;
          if (splitEdge || rearVentTrim) {
            fm.write(x, y, z, craftTone(p.copperDk, x, y, z, 0.035), 'brass', bone, region);
            continue;
          }
          const isApron = dz > 2 && ax <= 11.5;
          if (isApron) {
            const base = ((x + y) & 1) === 0 ? p.soot : p.sootDk;
            fm.write(x, y, z, craftTone(base, x, y, z, 0.055), 'fabric', bone, region);
            continue;
          }
          const base = dz < 0 ? p.hideDk : (((x ^ y) & 3) === 0 ? p.hideHi : p.hide);
          fm.write(x, y, z, craftTone(base, x, y, z, 0.055), 'fabric', bone, region);
          continue;
        }

        // 4. Midriff & chest smithing coat details (y=105..144)
        const isCenterPlacket = dz > 3 && ax <= 1.6 && y <= 140;
        if (isCenterPlacket) {
          const isBrassStud = y % 3 === 0;
          fm.write(x, y, z, craftTone(isBrassStud ? p.copperHi : p.steelDk, x, y, z, 0.03), isBrassStud ? 'brass' : 'iron', bone, region);
          continue;
        }
        const onPlastron = dz > 2 && y >= 127 && y <= 140 && Math.abs(ax - ((140 - y) * 0.65 + 2.2)) <= 1.35;
        if (onPlastron) {
          const isCopper = y % 3 === 0;
          fm.write(x, y, z, craftTone(isCopper ? p.copperHi : p.steel, x, y, z, 0.035), isCopper ? 'brass' : 'forged_metal', bone, region);
          continue;
        }
        // Forged shoulder yoke straps across upper chest/back (y=141..144)
        if (y >= 141 && y <= 144 && ax >= 7.5 && ax <= 15.5) {
          const isRim = y === 141 || y === 144;
          fm.write(x, y, z, craftTone(isRim ? p.copperDk : p.steel, x, y, z, 0.035), isRim ? 'brass' : 'forged_metal', bone, region);
          continue;
        }
        if (dz < -4 && (y === 129 || y === 130 || ax <= 1.3)) {
          const isStud = Math.round(ax) % 4 === 0;
          fm.write(x, y, z, craftTone(isStud ? p.copper : p.soot, x, y, z, 0.045), isStud ? 'brass' : 'fabric', bone, region);
          continue;
        }
        const isApron = y <= 115 && dz > 2 && ax <= 9.5;
        const base = isApron
          ? (((x + y) & 2) === 0 ? p.soot : p.sootDk)
          : (dz < 0 ? p.hideDk : (((x + y) & 3) === 0 ? p.hideHi : p.hide));
        fm.write(x, y, z, craftTone(base, x, y, z, 0.055), 'fabric', bone, region);
      }
    }
  }
}

function buildForgedSleeves(fm, pal) {
  const p = pal.p;
  const armPow = 2.25;
  const torsoPow = 2.42;

  for (const sgn of [-1, 1]) {
    const side = sgn < 0 ? 'L' : 'R';
    const uaBone = `upperArm.${side}`;
    const faBone = `forearm.${side}`;
    const uaReg = `UPPER_ARM_${side}`;
    const faReg = `FOREARM_${side}`;

    // 1. Upper-arm heavy leather sleeves + riveted forged shoulder pauldrons (y=112..141)
    // Pauldrons sit strictly outside the 12-race deltoid union (zero solid shoulder.L/R bricks!)
    for (let y = 112; y <= 141; y += 1) {
      const [, armCxR, armCz, armRx, armFront, armBack] = sampleRings(HERO_ARM_RINGS, y);
      const [, , torsoCz, torsoRx, torsoFront, torsoBack] = sampleRings(HERO_TORSO_RINGS, y);
      const cx = armCxR * sgn;
      const cz = armCz;

      const isPauldron = y >= 134;
      const pT = isPauldron ? (y - 134) / 7 : 0;
      const pauldronFlare = isPauldron ? Math.sin(pT * Math.PI) * 1.15 + 0.45 : 0;
      const elbowEase = y <= 122 ? (123 - y) * 0.14 : 0;
      const deltoidEase = y >= 139 ? 1.55 : (y >= 135 ? 0.55 : (y >= 123 && y <= 128 ? 0.52 : (y >= 129 ? 0.25 : 0)));

      const inRxLatBase = armRx + 1.72 + elbowEase * 0.35 + deltoidEase;
      const inRxLatRear = armRx + 1.98 + elbowEase + deltoidEase;
      const inRxMed = armRx + 0.90;
      const inFront = armFront + (isPauldron ? 0.96 : 0.84);
      const inBackBase = armBack + 1.38;
      const inBackOuter = armBack + 1.68 + elbowEase * 0.35;
      const wall = isPauldron ? 1.32 : 1.04;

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
          const rOutZ = rInZ + wall * (isPauldron ? 0.92 : 1.0);

          const nzO = Math.abs(dz) / rOutZ;
          if (nzO > 1.0) continue;
          const nzI = Math.abs(dz) / rInZ;
          const qO = (Math.abs(dx) / rOutX) ** armPow + nzO ** armPow;
          if (qO > 1.0) continue;
          const qI = (Math.abs(dx) / rInX) ** armPow + nzI ** armPow;
          if (qI < 1.0) continue;

          // Keep medial sleeve & pauldron strictly clear of torso ribcage/axilla across all 12 races
          const worldAbsX = Math.abs(x + 0.5);
          const torsoDz = z + 0.5 - torsoCz;
          const torsoRz = torsoDz >= 0 ? torsoFront : torsoBack;
          const insideTorsoMargin =
            (worldAbsX / (torsoRx + 2.6)) ** torsoPow + (Math.abs(torsoDz) / (torsoRz + 2.4)) ** torsoPow < 1.0;
          if (insideTorsoMargin) continue;
          if (dx * sgn < -armRx * 0.35 && worldAbsX < 22.4) continue;
          if (worldAbsX < torsoRx + 2.3 && Math.abs(torsoDz) < torsoRz + 1.6) continue;
          if (y >= 139 && worldAbsX < 24.5) continue;

          if (isPauldron) {
            const isRim = y === 134 || y === 141 || qO >= 0.88;
            const isRivet = (y === 137 || y === 140) && Math.abs(Math.round(dz)) % 3 === 0 && isOuter;
            const col = isRivet ? p.copperHi : (isRim ? p.copperDk : (y >= 139 ? p.steelHi : p.steel));
            const mat = isRivet || isRim ? 'brass' : 'forged_metal';
            fm.write(x, y, z, craftTone(col, x, y, z, 0.035), mat, uaBone, uaReg);
          } else {
            const band = y === 115 || y === 124 || y === 132;
            const rivet = band && Math.abs(dz) < 1.6 && isOuter;
            const col = rivet ? p.copperHi : (band ? p.soot : (((x + y) & 3) === 0 ? p.hideDk : p.hide));
            const mat = rivet ? 'brass' : 'fabric';
            fm.write(x, y, z, craftTone(col, x, y, z, 0.05), mat, uaBone, uaReg);
          }
        }
      }
    }

    // 2. Flared riveted heat-mitt forearm gauntlets (forearm.L/R, y=104..111)
    // Ending at y=104 avoids standalone NPC anterior forearm sweep blowouts while preserving silhouette.
    for (let y = 104; y <= 111; y += 1) {
      const [, armCxR, armCz, armRx, armFront, armBack] = sampleRings(HERO_ARM_RINGS, y);
      const cx = armCxR * sgn;
      const cz = armCz;

      const tLow = (111 - y) / 7;
      const cuffFlare = tLow > 0.45 ? (tLow - 0.45) * 1.25 : 0;
      const npcAntSweep = tLow * tLow * 1.35 + tLow * 1.15;
      const elbowLatEase = y >= 107 ? 0.55 : 0.25;
      const elbowFrontEase = y >= 108 ? (y - 107) * 0.32 : 0;

      const inRxLatBase = armRx + 1.88 + elbowLatEase + cuffFlare * 0.22;
      const inRxLatRear = armRx + 1.92 + elbowLatEase * 0.75 + cuffFlare * 0.20;
      const inRxMed = armRx + 0.98;
      const inFront = armFront + 1.05 + npcAntSweep + elbowFrontEase;
      const inBackBase = armBack + 1.40;
      const inBackOuter = armBack + 1.72;
      const wall = 1.15 + cuffFlare * 0.35;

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

          const cuffTrim = y === 104 || y === 105 || y === 108 || y === 111;
          const isRivet = y === 106 && isOuter && Math.abs(dz) < 1.4;
          const col = isRivet ? p.copperHi : (cuffTrim ? p.copper : (y < 108 ? p.sootDk : p.soot));
          const mat = (isRivet || cuffTrim) ? 'brass' : 'iron';
          fm.write(x, y, z, craftTone(col, x, y, z, 0.04), mat, faBone, faReg);
        }
      }
    }
  }
}

function assembleWearable(fm) {
  const buckets = new Map();
  for (const v of fm.data.values()) {
    if (!buckets.has(v.bone)) buckets.set(v.bone, []);
    buckets.get(v.bone).push(v);
  }
  const order = ['spine', 'chest', 'upperArm.L', 'upperArm.R', 'forearm.L', 'forearm.R'];
  const wearableParts = order
    .filter((b) => buckets.has(b) && buckets.get(b).length > 0)
    .map((b) => ({ bone: b, voxels: buckets.get(b) }));
  return {
    id: COAT_ID,
    name: ASSET_ENTRY.label,
    voxelSizeMeters: CELL_M,
    hostSlot: 'upper_outfit',
    rigSchema: 'voxel_v3_wearable',
    cageId: 'body_cage_8head_v1',
    mountSlot: 'outer_top',
    layer: LAYER_ID,
    occludesBodyRegions: [],
    wearableParts,
  };
}

function toCraftGrid(wearable, lodLevel) {
  const g = new VoxelCraftGrid(88, 166, 48, {
    voxelSizeMeters: CELL_M,
    materialKeys: FORGE_MATS,
  });
  const mIdx = new Map(FORGE_MATS.map((m, i) => [m, i + 1]));
  const decimate = lodLevel >= 1;
  for (const part of wearable.wearableParts) {
    for (const v of part.voxels) {
      if (decimate && (((v.x + v.y * 2 + v.z) & 1) !== 0)) continue;
      const gx = v.x + 44;
      const gy = v.y;
      const gz = v.z + 24;
      if (gx >= 0 && gx < 88 && gy >= 0 && gy < 166 && gz >= 0 && gz < 48) {
        g.set(gx, gy, gz, v.color, mIdx.get(v.material) || 1);
      }
    }
  }
  return g;
}

export function build(options = {}) {
  const opts = options && typeof options === 'object' ? options : {};
  const lod = opts.lodLevel >= 1 || opts.lod >= 1 ? 1 : 0;
  const pal = forgeColors(opts);
  const fm = createForgeMap();

  buildForgeBody(fm, pal);
  buildForgedSleeves(fm, pal);

  const wearable = assembleWearable(fm);
  if (opts.mode === 'wearable') {
    return wearable;
  }

  const grid = toCraftGrid(wearable, lod);
  const handle = buildCraftAssetHandle(COAT_ID, grid, {
    lodLevel: lod,
    id: COAT_ID,
    entryId: COAT_ID,
    slot: 'upper_outfit',
    hostSlot: 'upper_outfit',
    mountSlots: ['outer_top'],
    layer: LAYER_ID,
    shellOffsetMeters: OFFSET_M,
    clearanceM: OFFSET_M,
    optTier: 'G-OPT12',
    hasSplitSkirt: true,
    materialId: 'fabric',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: CELL_M },
  });

  return {
    ...handle,
    wearable,
    grid,
    materialKeys: FORGE_MATS,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: CELL_M },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: CELL_M },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
