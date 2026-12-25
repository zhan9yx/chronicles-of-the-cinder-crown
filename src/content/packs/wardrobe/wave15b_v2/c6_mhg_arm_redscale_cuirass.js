/**
 * @file src/content/packs/wardrobe/wave15b_v2/c6_mhg_arm_redscale_cuirass.js
 * Wave-27A Hero V3 Upper Outfit (outer_top, L3): Redscale Cuirass.
 * Imbricated crimson wyvern-scale breastplate with raised sternum keel,
 * scalloped pointed waist faulds, swept wing-crest pauldrons with ivory-glazed
 * horn spikes, flank strap harness, and laced scale forearm bracers.
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const CUIRASS_KEY = 'c6_mhg_arm_redscale_cuirass';
const CELL_M = 0.01;
const SEMANTIC_MATS = Object.freeze(['scale', 'forged_metal', 'brass', 'silk']);
const RIG_BONES = Object.freeze([
  'spine', 'chest',
  'shoulder.L', 'shoulder.R',
  'upperArm.L', 'upperArm.R',
  'forearm.L', 'forearm.R',
]);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: CUIRASS_KEY,
  entryId: CUIRASS_KEY,
  label: 'Redscale Cuirass',
  labelZh: '赤鳞胸甲',
  hostSlot: 'upper_outfit',
  slot: 'upper_outfit',
  mountSlot: 'outer_top',
  mountSlots: Object.freeze(['outer_top']),
  layer: 3,
  layerToken: 'L3',
  shellOffsetMeters: 0.032,
  clearanceM: 0.032,
  optTier: 'G-OPT1',
  rigSchema: 'voxel_v3_wearable',
  cageId: 'body_cage_8head_v1',
  hasSplitSkirt: false,
  hasDynamicCloth: false,
  voxelSizeMeters: CELL_M,
  materialId: 'scale',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: RIG_BONES,
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze(['ABDOMEN', 'CHEST', 'BACK', 'UPPER_ARM_L', 'UPPER_ARM_R', 'FOREARM_L', 'FOREARM_R']),
  occludesBodyRegions: Object.freeze([]),
  preserveMask: Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']),
  declaredOpenings: Object.freeze(['neck', 'armhole.L', 'armhole.R', 'waist']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/weapons_tools/mh_monster_forged_gear/armorSpecs.js',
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

function tintHex(hex, mul) {
  const r = Math.min(255, Math.max(0, Math.round(((hex >> 16) & 255) * mul)));
  const g = Math.min(255, Math.max(0, Math.round(((hex >> 8) & 255) * mul)));
  const b = Math.min(255, Math.max(0, Math.round((hex & 255) * mul)));
  return (r << 16) | (g << 8) | b;
}

function makeWyvernPalette(options) {
  const dp = options?.dyePalette && typeof options.dyePalette === 'object' ? options.dyePalette : {};
  const crimson = normalizeHexNumber(dp.primary, 0x9b2421);
  const bright = normalizeHexNumber(dp.secondary, 0xd44b32);
  const iron = normalizeHexNumber(dp.metal, 0x3b4049);
  const ivory = normalizeHexNumber(dp.accent, 0xe0d2b4);
  return {
    dye: {
      primary: hexNumberToString(crimson),
      secondary: hexNumberToString(bright),
      accent: hexNumberToString(ivory),
      metal: hexNumberToString(iron),
    },
    scaleDeep: 0x6b1516,
    scaleDark: 0x821c1c,
    scaleMain: crimson,
    scaleLit: 0xb83328,
    scaleFlare: bright,
    ironDark: 0x292d34,
    ironMid: iron,
    ironRim: 0x5d6472,
    brassTrim: 0xc2994a,
    brassBright: 0xe0bd70,
    hornBase: 0xc7b695,
    hornTip: ivory,
    hornEdge: 0xf2e8cf,
    silkLining: 0x3b1316,
    silkHighlight: 0x571d22,
  };
}

function createStore() {
  const map = new Map();
  return {
    add(x, y, z, color, material, bone, region) {
      const ix = Math.round(x);
      const iy = Math.round(y);
      const iz = Math.round(z);
      map.set(`${ix},${iy},${iz}`, { x: ix, y: iy, z: iz, color: color & 0xffffff, material, bone, region });
    },
    values() {
      return [...map.values()];
    },
  };
}

function pickWyvernScale(x, y, z, p) {
  const row = Math.floor(y / 3);
  const offset = (row & 1) ? 2 : 0;
  const tile = Math.abs(x + offset + z) % 4;
  let base = (row & 1) ? p.scaleMain : p.scaleDark;
  if (tile === 0) base = p.scaleDeep;
  else if (y % 3 === 0) base = p.scaleFlare;
  else if (tile === 2) base = p.scaleLit;
  const h = (((x * 73856093) ^ (y * 19349663) ^ (z * 83492791)) >>> 0) % 7;
  return tintHex(base, 1 + ((h - 3) / 3) * 0.055);
}

function assembleCuirassBody(store, p) {
  // Tailored imbricated crimson wyvern-scale cuirass, girdle & scalloped faulds (y = 92..146)
  const torsoPow = 2.4;
  for (let y = 92; y <= 146; y += 1) {
    const [, , cz, bodyRx, bodyFront, bodyBack] = sampleRings(HERO_TORSO_RINGS, y);
    const bone = y <= 115 ? 'spine' : 'chest';
    const inFauld = y <= 98;
    const inGirdle = y >= 99 && y <= 115;

    let clearX = 1.25;
    let clearF = 1.40;
    let clearB = 1.42;
    let wall = 1.35;

    if (inFauld) {
      clearX = 1.35;
      clearF = 1.55;
      clearB = 1.65;
      wall = 1.28;
    } else if (inGirdle) {
      clearX = 1.40;
      clearF = 1.45;
      clearB = 1.45;
      wall = 1.30;
    } else if (y <= 128) {
      clearX = 1.18;
      clearF = 1.48;
      clearB = 1.48;
      wall = 1.42;
    } else if (y <= 139) {
      clearX = 1.08;
      clearF = 1.18;
      clearB = 1.22;
      wall = 1.40;
    } else {
      clearX = 1.04;
      clearF = 1.08;
      clearB = 1.14;
      wall = 1.32;
    }

    const inRx = Math.max(bodyRx + clearX, inFauld ? 18.4 : 0);
    const inFront = bodyFront + clearF;
    const inBack = bodyBack + clearB;

    const zLo = Math.floor(cz - inBack - wall - 6);
    const zHi = Math.ceil(cz + inFront + wall + 6);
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
        const bellyBoostF = y <= 115
          ? (isMidBelly ? 3.45 : (inFauld ? 1.65 : 2.35)) * spineW
          : (y <= 125 ? 1.55 * chestW : 0);
        const backBoostB = inFauld
          ? (3.50 + Math.max(0, 98 - y) * 0.08) * spineBackW
          : (inGirdle
            ? (y <= 103 ? 3.15 : 2.45) * spineBackW
            : (y <= 132 ? 1.55 * chestW : (y <= 139 ? 0.90 * chestW : 0)));

        // Raised V-keel along front sternum (y = 118..138)
        const keel = (dz > 5.0 && y >= 118 && y <= 138) ? Math.max(0, 1.55 - ax * 0.42) : 0;

        const effInX = (inFauld && dz < -4.0) ? Math.max(inRx + 1.50, 19.9) : (y >= 99 && y <= 103 && dz < -4.0 ? inRx + 0.55 : inRx);
        const effOutX = effInX + wall;
        const effInF = inFront + bellyBoostF;
        const effOutF = effInF + wall + keel;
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

        // Open deep V-gorget & neck throat window (y >= 139)
        if (y >= 139 && dz > 2.5 && ax < (y - 137) * 0.95) continue;
        if (y >= 143 && ax < 7.2 && dz > -6.0 && dz < 4.5) continue;
        if (y >= 145 && dz > 1.8) continue;

        // Widened armholes & waist arm channels (clearing hanging & swinging arms across all poses/races)
        if (y >= 116 && y <= 145) {
          const armArch = Math.max(0, 1 - Math.abs(y - 132) / 15);
          const zLoArm = -7.0 - armArch * 1.4;
          const zHiArm = 6.8 + armArch * 1.6;
          const maxChestSideX = y <= 122 ? 15.6 : (y >= 143 ? 13.8 : bodyRx - 2.6);
          if (ax > maxChestSideX && dz > zLoArm && dz < zHiArm) continue;
        }
        if (y >= 98 && y <= 115 && ax > 15.2 && dz > -6.5 && dz < 4.5) continue;

        // Scalloped waist fauld vents: side hip vents, rear tail vent, and stride front-corner bevel
        if (inFauld) {
          if (ax > 14.8 && dz > -7.5 && dz < 5.5) continue;
          if (y <= 96 && dz < -4.0 && ax < 4.4) continue;
          if (y <= 93 && dz > 3.5 && ax > 11.8) continue;
          const scallop = Math.abs(Math.sin(dx * 0.42)) * 2.2;
          if (y < 92 + scallop * 0.65) continue;
        }

        if (inFauld) {
          const scallop = Math.abs(Math.sin(dx * 0.42)) * 2.2;
          const isBorder = y <= 93 + scallop * 0.7 || y === 98 || (y <= 96 && dz < -4.0 && ax < 5.3);
          const isCenterMedallion = dz > 7.5 && ax <= 2.4 && y >= 95;
          const reg = dz >= 0 ? 'ABDOMEN' : 'BACK';
          if (isCenterMedallion) {
            store.add(x, y, z, p.brassBright, 'brass', 'spine', reg);
          } else if (isBorder) {
            store.add(x, y, z, p.ironRim, 'forged_metal', 'spine', reg);
          } else {
            store.add(x, y, z, pickWyvernScale(x, y, z, p), 'scale', 'spine', reg);
          }
        } else if (inGirdle) {
          const isFlankStrap = Math.abs(dz) <= 3.6 && (y === 103 || y === 109);
          const isKeelFront = dz > 7.0 && ax <= 1.6;
          const isIronWaist = y === 99 || y === 100;
          if (isKeelFront) {
            store.add(x, y, z, ax <= 0.7 ? p.brassTrim : p.ironRim, ax <= 0.7 ? 'brass' : 'forged_metal', 'spine', 'ABDOMEN');
          } else if (isFlankStrap) {
            store.add(x, y, z, p.ironDark, 'forged_metal', 'spine', 'ABDOMEN');
          } else if (isIronWaist) {
            store.add(x, y, z, p.ironMid, 'forged_metal', 'spine', 'ABDOMEN');
          } else {
            store.add(x, y, z, pickWyvernScale(x, y, z, p), 'scale', 'spine', 'ABDOMEN');
          }
        } else {
          const reg = dz < -1 ? 'BACK' : 'CHEST';
          const isLining = y >= 141 && qI < 1.15;
          const isSternumSpine = dz > 8.5 && ax <= 1.3 && y <= 138;
          const isChevron = dz > 6.5 && Math.abs(ax - (136 - y) * 0.72) <= 1.0 && y >= 121 && y <= 136;
          const isBackCrest = dz < -9.5 && ax <= 1.4 && y >= 118 && y <= 142;
          const isTrim = y === 116 || y === 146;

          if (isLining) {
            store.add(x, y, z, (x + y) % 2 === 0 ? p.silkHighlight : p.silkLining, 'silk', 'chest', reg);
          } else if (isSternumSpine || isBackCrest) {
            store.add(x, y, z, (y % 4 === 0) ? p.brassBright : p.ironRim, (y % 4 === 0) ? 'brass' : 'forged_metal', 'chest', reg);
          } else if (isChevron) {
            store.add(x, y, z, p.brassTrim, 'brass', 'chest', reg);
          } else if (isTrim) {
            store.add(x, y, z, p.ironMid, 'forged_metal', 'chest', reg);
          } else {
            store.add(x, y, z, pickWyvernScale(x, y, z, p), 'scale', 'chest', reg);
          }
        }
      }
    }
  }
}

function assembleWingPauldronsAndBracers(store, p) {
  const torsoPow = 2.4;
  const armPow = 2.25;
  const cxOrigin = -0.5;

  for (const sgn of [-1, 1]) {
    const left = sgn < 0;
    const shBone = left ? 'shoulder.L' : 'shoulder.R';
    const uaBone = left ? 'upperArm.L' : 'upperArm.R';
    const faBone = left ? 'forearm.L' : 'forearm.R';
    const uaReg = left ? 'UPPER_ARM_L' : 'UPPER_ARM_R';
    const faReg = left ? 'FOREARM_L' : 'FOREARM_R';

    // Wing-crest layered shoulder fan blades (y = 145..152, clear of shoulder/neck across all 12 races)
    for (let blade = 0; blade < 3; blade += 1) {
      const yBase = 145 + blade;
      const xShift = left ? (-23 - blade * 1.8) : (22 + blade * 1.8);
      for (let dz = -6; dz <= 4; dz += 1) {
        const wingSweep = Math.max(0, 1 - Math.abs(dz + 1.5) / 6.2);
        const hBlade = Math.round(wingSweep * 3.2);
        for (let dy = 0; dy <= hBlade; dy += 1) {
          const y = yBase + dy;
          const x = Math.round(xShift + sgn * Math.floor(dy * 0.55));
          if (Math.abs(x + 0.5) < 22.5 && y <= 145) continue;
          const z = -1 + dz;
          const col = dy === hBlade ? p.ironRim : (blade === 1 ? p.scaleFlare : p.scaleMain);
          const mat = dy === hBlade ? 'forged_metal' : 'scale';
          store.add(x, y, z, col, mat, shBone, uaReg);
          if (Math.abs(x - sgn + 0.5) >= 22.5 || y >= 146) {
            store.add(x - sgn, y, z, p.scaleDark, 'scale', shBone, uaReg);
          }
        }
      }
    }
    // Over-shoulder tie linking chest rim to wing pauldron (bx = 15..22, y = 146..147, clear of neck)
    for (let x = 15; x <= 22; x += 1) {
      for (let z = -4; z <= -1; z += 1) {
        const px = left ? -x - 1 : x;
        const py = x < 18 ? 147 : 146;
        store.add(px, py, z, z === -4 ? p.ironMid : p.scaleLit, z === -4 ? 'forged_metal' : 'scale', shBone, uaReg);
        if (x >= 18) store.add(px, py + 1, z, p.scaleMain, 'scale', shBone, uaReg);
      }
    }
    // Outer deltoid armor lames connecting upperArm sleeve up to wing pauldron (y = 139..144)
    for (let y = 139; y <= 144; y += 1) {
      const dx = Math.round(cxOrigin + sgn * 28.5);
      for (let bz = -3; bz <= 1; bz += 1) {
        const isTrim = y === 144 || bz === -3 || bz === 1;
        store.add(dx, y, bz, isTrim ? p.ironMid : p.scaleDark, isTrim ? 'forged_metal' : 'scale', uaBone, uaReg);
      }
    }
    // Swept ivory-glazed wyvern horn spike rising from each pauldron (to y = 152)
    for (let t = 0; t <= 7; t += 1) {
      const hx = (left ? -23 : 22) + sgn * Math.round(t * 0.75);
      const hy = 146 + Math.round(t * 0.85);
      const hz = -2 - Math.round(t * 0.45);
      const col = t >= 6 ? p.hornEdge : (t >= 3 ? p.hornTip : p.hornBase);
      store.add(hx, hy, hz, col, 'scale', shBone, uaReg);
      if (t <= 4) store.add(hx, hy - 1, hz, p.hornBase, 'scale', shBone, uaReg);
    }

    // Imbricated upper-arm scale cops (y = 113..139) tailored to HERO_ARM_RINGS (p = 2.25)
    for (let y = 113; y <= 139; y += 1) {
      const [, armCxR, armCz, armRx, armFront, armBack] = sampleRings(HERO_ARM_RINGS, y);
      const [, , torsoCz, torsoRx, torsoFront, torsoBack] = sampleRings(HERO_TORSO_RINGS, y);
      const cx = armCxR * sgn;
      const cz = armCz;

      const elbowEase = y <= 122 ? (123 - y) * 0.14 : 0;
      const inRxLatBase = armRx + 2.05 + elbowEase * 0.35;
      const inRxLatRear = armRx + 2.40 + elbowEase;
      const inRxMed = armRx + 1.00;
      const inFront = armFront + 0.96;
      const inBackBase = armBack + 1.65;
      const inBackOuter = armBack + 2.12 + elbowEase * 0.45;
      const wall = 1.22;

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
          if (dx * sgn < -armRx * 0.4 && worldAbsX < 21.8) continue;
          if (y >= 113 && y <= 139 && worldAbsX < torsoRx + 2.2 && Math.abs(torsoDz) < torsoRz + 1.6) continue;
          if (y >= 138 && dz > 3.5 && worldAbsX < 22.0) continue;

          const ring = y === 139 || y === 127 || y === 115;
          const col = ring ? p.ironRim : pickWyvernScale(x, y, z, p);
          const mat = ring ? 'forged_metal' : 'scale';
          store.add(x, y, z, col, mat, uaBone, uaReg);
        }
      }
    }

    // Segmented forearm scale bracers (y = 103..112) with NPC anterior sweep & sleek rear taper
    for (let y = 103; y <= 112; y += 1) {
      const [, armCxR, armCz, armRx, armFront, armBack] = sampleRings(HERO_ARM_RINGS, y);
      const tLow = Math.max(0, (112 - y) / 9);
      const tHigh = 1 - tLow;
      const npcAntSweep = tLow * tLow * 1.25 + tLow * 1.05;
      const fx = armCxR * sgn;
      const fz = armCz;

      const cuff = y === 103 || y === 112;
      const inRxLatBase = armRx + (y >= 109 ? 2.42 : 2.02);
      const inRxLatRear = armRx + (y >= 109 ? 2.54 : 2.12);
      const inRxMed = armRx + 1.05;
      const inFront = armFront + (y >= 107 ? 2.15 : 1.78) + npcAntSweep;
      const inBackBase = armBack + 0.94 + tHigh * 0.85;
      const inBackOuter = armBack + 1.10 + tHigh * 1.12;
      const wall = cuff ? 1.24 : 1.14;

      const maxX = Math.max(inRxLatRear, inRxMed) + wall;
      const maxB = inBackOuter + wall;
      for (let z = Math.floor(fz - maxB - 1); z <= Math.ceil(fz + inFront + wall + 1); z += 1) {
        const dz = z + 0.5 - fz;
        const isRear = dz < 0;
        for (let x = Math.floor(fx - maxX - 1); x <= Math.ceil(fx + maxX + 1); x += 1) {
          const dx = x + 0.5 - fx;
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

          if (Math.abs(x + 0.5) < 23.6 && dx * sgn < -armRx * 0.20) continue;

          const stud = !cuff && y % 3 === 0 && isOuter && Math.abs(dz) <= 1.2;
          const col = stud ? p.brassBright : (cuff ? p.ironMid : pickWyvernScale(x, y, z, p));
          const mat = stud ? 'brass' : (cuff ? 'forged_metal' : 'scale');
          store.add(x, y, z, col, mat, faBone, faReg);
        }
      }
    }
  }
}

function generateWearable(options = {}) {
  const palette = makeWyvernPalette(options);
  const store = createStore();
  assembleCuirassBody(store, palette);
  assembleWingPauldronsAndBracers(store, palette);

  const buckets = new Map();
  for (const b of RIG_BONES) buckets.set(b, []);
  for (const v of store.values()) {
    buckets.get(v.bone).push(v);
  }
  const wearableParts = [];
  for (const bone of RIG_BONES) {
    const voxels = buckets.get(bone);
    if (voxels.length > 0) wearableParts.push({ bone, voxels });
  }

  return {
    palette,
    wearable: {
      id: CUIRASS_KEY,
      name: ASSET_ENTRY.label,
      voxelSizeMeters: CELL_M,
      hostSlot: 'upper_outfit',
      rigSchema: 'voxel_v3_wearable',
      cageId: 'body_cage_8head_v1',
      mountSlot: 'outer_top',
      layer: 3,
      occludesBodyRegions: [],
      wearableParts,
    },
  };
}

function toCraftGrid(wearable, lodLevel) {
  let loX = Infinity;
  let loY = Infinity;
  let loZ = Infinity;
  let hiX = -Infinity;
  let hiY = -Infinity;
  let hiZ = -Infinity;
  const flat = [];
  for (const p of wearable.wearableParts) {
    for (const v of p.voxels) {
      flat.push(v);
      loX = Math.min(loX, v.x);
      loY = Math.min(loY, v.y);
      loZ = Math.min(loZ, v.z);
      hiX = Math.max(hiX, v.x);
      hiY = Math.max(hiY, v.y);
      hiZ = Math.max(hiZ, v.z);
    }
  }
  const step = lodLevel >= 1 ? 2 : 1;
  const grid = new VoxelCraftGrid(
    Math.max(4, Math.ceil((hiX - loX + 3) / step)),
    Math.max(4, Math.ceil((hiY - loY + 3) / step)),
    Math.max(4, Math.ceil((hiZ - loZ + 3) / step)),
    { voxelSizeMeters: CELL_M * step, materialKeys: SEMANTIC_MATS }
  );
  for (const v of flat) {
    const matIdx = Math.max(1, SEMANTIC_MATS.indexOf(v.material) + 1);
    grid.set(
      Math.floor((v.x - loX + 1) / step),
      Math.floor((v.y - loY + 1) / step),
      Math.floor((v.z - loZ + 1) / step),
      v.color,
      matIdx
    );
  }
  return grid;
}

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const { wearable, palette } = generateWearable(o);
  if (o.mode === 'wearable') return wearable;

  const lodLevel = (o.lodLevel ?? o.lod ?? 0) >= 1 ? 1 : 0;
  const grid = toCraftGrid(wearable, lodLevel);
  const handle = buildCraftAssetHandle(CUIRASS_KEY, grid, {
    lodLevel,
    id: CUIRASS_KEY,
    entryId: CUIRASS_KEY,
    slot: 'upper_outfit',
    hostSlot: 'upper_outfit',
    mountSlots: ['outer_top'],
    layer: 3,
    shellOffsetMeters: 0.032,
    clearanceM: 0.032,
    optTier: 'G-OPT1',
    materialId: 'scale',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: CELL_M },
  });

  return {
    ...handle,
    wearable,
    grid,
    materialKeys: SEMANTIC_MATS,
    dyePalette: palette.dye,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: CELL_M },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: CELL_M },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
