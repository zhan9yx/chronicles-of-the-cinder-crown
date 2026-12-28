/**
 * @file src/content/packs/wardrobe/wave10c_v2/c7_wzone_alch_forager_light_tunic.js
 * Wave-27D Hero Wearable V3 (upper_outfit / outer_top, L2): Alchemist Forager Light Tunic.
 * Short-sleeved herb-dyed linen tunic with contoured sloping shoulder sleeves,
 * cross-laced collar V-neck, hip herb-belt with carved timber-and-brass satchel pouch,
 * and flared rear leaf-apron tail. Zero three imports. Zero U+00B7/emoji.
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const AFT_ID = 'c7_wzone_alch_forager_light_tunic';
const CELL_M = 0.01;
const MAT_SET = Object.freeze(['fabric', 'silk', 'timber', 'brass']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: AFT_ID,
  entryId: AFT_ID,
  label: 'Alchemist Forager Light Tunic',
  labelZh: '采药人轻便亚麻短衫',
  hostSlot: 'upper_outfit',
  slot: 'upper_outfit',
  mountSlot: 'outer_top',
  mountSlots: Object.freeze(['outer_top']),
  rigSchema: 'voxel_v3_wearable',
  cageId: 'body_cage_8head_v1',
  layer: 2,
  layerToken: 'L2',
  shellOffsetMeters: 0.022,
  clearanceM: 0.022,
  optTier: 'G-OPT1',
  hasSplitSkirt: false,
  hasDynamicCloth: false,
  voxelSizeMeters: CELL_M,
  materialId: 'fabric',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['spine', 'chest', 'upperArm.L', 'upperArm.R', 'forearm.L', 'forearm.R']),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze(['CHEST', 'BACK', 'ABDOMEN', 'UPPER_ARM_L', 'UPPER_ARM_R', 'FOREARM_L', 'FOREARM_R']),
  preserveMask: Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']),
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

function scaleHex(hex, f) {
  const r = Math.max(0, Math.min(255, Math.round(((hex >> 16) & 0xff) * f)));
  const g = Math.max(0, Math.min(255, Math.round(((hex >> 8) & 0xff) * f)));
  const b = Math.max(0, Math.min(255, Math.round((hex & 0xff) * f)));
  return (r << 16) | (g << 8) | b;
}

function herbDyePalette(o) {
  const src = o?.dyePalette && typeof o.dyePalette === 'object' ? o.dyePalette : {};
  const lichen = normalizeHexNumber(src.primary, 0x627552);
  const pine = normalizeHexNumber(src.secondary, 0x3b4a32);
  const bark = normalizeHexNumber(src.accent, 0x5c3e26);
  const clasp = normalizeHexNumber(src.metal, 0xc7a354);
  return {
    primary: hexNumberToString(lichen),
    secondary: hexNumberToString(pine),
    accent: hexNumberToString(bark),
    metal: hexNumberToString(clasp),
    tones: {
      linen: [scaleHex(lichen, 0.80), lichen, scaleHex(lichen, 1.16), scaleHex(lichen, 1.28)],
      leaf: [scaleHex(pine, 0.78), pine, scaleHex(pine, 1.22), scaleHex(pine, 1.38)],
      wood: [scaleHex(bark, 0.74), bark, scaleHex(bark, 1.22)],
      brass: [scaleHex(clasp, 0.80), clasp, scaleHex(clasp, 1.15)],
    },
  };
}

class HerbTunicCompiler {
  constructor(palette) {
    this.pal = palette;
    this.map = new Map();
  }

  weaveColor(arr, x, y, z, step = 3) {
    const n = (Math.floor((x + 128) / step) * 41) ^ (Math.floor((y + 128) / step) * 29) ^ (Math.floor((z + 128) / step) * 13);
    const base = arr[Math.abs(n) % arr.length];
    const warp = ((x * 3 + z) & 3) === 0 ? 0.965 : 1.02;
    const weft = (y & 3) === 0 ? 0.975 : 1.015;
    const pleat = 1 + 0.045 * Math.sin(x * 0.55 + Math.cos(y * 0.16) * 0.6);
    return scaleHex(base, warp * weft * pleat) & 0xffffff;
  }

  write(x, y, z, mat, arr, bone, region, step = 3) {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (iy < 0) return;
    this.map.set(`${ix},${iy},${iz}`, {
      x: ix,
      y: iy,
      z: iz,
      color: this.weaveColor(arr, ix, iy, iz, step),
      material: mat,
      bone,
      region,
    });
  }

  compileBody() {
    const t = this.pal.tones;
    const torsoPow = 2.42;

    // Tailored linen tunic torso (y=97..148) + contoured rear leaf-apron tail (y=91..96)
    for (let y = 91; y <= 148; y += 1) {
      const [, , cz, bodyRx, bodyFront, bodyBack] = sampleRings(HERO_TORSO_RINGS, y);
      const isTail = y <= 96;
      const isBelt = y >= 100 && y <= 104;
      const isCollar = y >= 144;
      const bone = y <= 115 ? 'spine' : 'chest';

      let clearX = 1.15;
      let clearF = 1.32;
      let clearB = 1.35;
      let wall = 1.05;

      if (isTail) {
        const drop = (96 - y) / 5;
        clearX = 1.55 + drop * 0.25;
        clearF = 1.35;
        clearB = 1.60 + drop * 0.25;
        wall = 1.08;
      } else if (isBelt) {
        clearX = 1.45;
        clearF = 1.42;
        clearB = 1.45;
        wall = 1.14;
      } else if (y <= 115) {
        clearX = 1.45;
        clearF = 1.38;
        clearB = 1.45;
        wall = 1.04;
      } else if (y <= 128) {
        clearX = 1.10;
        clearF = 1.36;
        clearB = 1.38;
        wall = 1.04;
      } else if (y <= 139) {
        clearX = 0.86;
        clearF = 0.88;
        clearB = 0.90;
        wall = 1.02;
      } else if (y <= 143) {
        clearX = 0.80;
        clearF = 0.80;
        clearB = 0.84;
        wall = 1.02;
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
        const dz = z + 0.5 - cz;
        if (isTail && dz >= -1.0) continue;
        for (let x = xLo; x <= xHi; x += 1) {
          const dx = x + 0.5;
          const ax = Math.abs(dx);
          const spineW = Math.max(0, 1 - (ax / 19.2) ** 3);
          const hipW = Math.max(0, 1 - (ax / 21.0) ** 4);
          const chestW = Math.max(0, 1 - (ax / 16.0) ** 2);

          let frontEase = 0;
          let backEase = 0;
          if (isTail) {
            const hipPeak = Math.exp(-(((y - 91) / 6.0) ** 2));
            backEase = (1.65 + hipPeak * 2.65 + (y >= 95 ? (y - 94) * 0.45 : 0)) * hipW;
          } else if (y <= 115) {
            const isMidBelly = y >= 99 && y <= 107;
            frontEase = (isMidBelly ? 3.55 : 2.30) * spineW;
            backEase = (y <= 103 ? 3.15 : 2.45) * spineW;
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

          // Open neck aperture & V-neck front cutout (clearing halfling/gnome jaw at y=147..148)
          if (y >= 145 && dz > 1.0 && ax < 7.8) continue;
          if (y >= 144 && Math.hypot(dx, z + 2.0) < 7.2) continue;
          if (dz > 2.0 && y >= 136 && ax < 1.2 + (y - 136) * 0.62) continue;

          // Clean elliptical armholes on chest (y=119..141) leaving shoulder yoke (142..145) & lower flank (116..118) sealed
          if (y >= 119 && y <= 141) {
            const armArch = Math.max(0, 1 - Math.abs(y - 130.5) / 12.5);
            const zLoArm = -6.8 - armArch * 1.4;
            const zHiArm = 5.2 + armArch * 1.2;
            const maxChestSideX = y <= 122 ? 16.2 : (y >= 139 ? 14.8 : bodyRx - 2.3);
            if (ax > maxChestSideX && dz > zLoArm && dz < zHiArm) continue;
          }
          // Lateral arm-channel clearance on spine waist (y=97..115)
          if (y >= 97 && y <= 115 && ax > 15.0 && dz > -6.5 && dz < 4.5) continue;
          // Rear leaf-apron tail shape: flared silhouette with centered Tiefling tail vent (y<=96, ax<=4.3)
          if (isTail) {
            if (ax > 15.2 && dz > -6.5) continue;
            if (ax <= 4.3 && dz < -4.5) continue;
            const drop = (96 - y) / 5;
            const halfAng = 1.22 - drop * 0.24;
            const ang = Math.atan2(ax, -dz);
            if (ang > halfAng) continue;
          } else if (y <= 98 && ax > bodyRx - 1.6 && Math.abs(dz) < 3.5) {
            continue;
          }

          const region = bone === 'spine' ? 'ABDOMEN' : (dz < -1 ? 'BACK' : 'CHEST');

          const collarV = dz > 5.0 && y >= 128 && y <= 137 && ax <= 2.4;
          const lace = collarV && (y % 2 === 0 || ax >= 1.8);
          const buckle = isBelt && dz > 5.0 && ax <= 2.6;
          const tailTrim = isTail && (y <= 92 || Math.abs(ax - 4.3) <= 1.2);
          const collarTrim = isCollar || (dz > 2.0 && y >= 136 && ax < 2.6 + (y - 136) * 0.62);
          const hemTrim = y === 97 || tailTrim;

          if (buckle) {
            this.write(x, y, z, 'brass', t.brass, bone, region, 2);
          } else if (isBelt || lace) {
            this.write(x, y, z, 'timber', t.wood, bone, region, 2);
          } else if (collarTrim || hemTrim) {
            this.write(x, y, z, 'silk', t.leaf, bone, region, 2);
          } else if (y >= 138 && y <= 143) {
            this.write(x, y, z, 'silk', t.leaf, bone, region, 3);
          } else {
            this.write(x, y, z, 'fabric', t.linen, bone, region, 3);
          }
        }
      }
    }
  }

  compileShortSleeves() {
    const t = this.pal.tones;
    const armPow = 2.25;
    const torsoPow = 2.42;

    for (const sgn of [-1, 1]) {
      const side = sgn < 0 ? 'L' : 'R';
      const uaBone = `upperArm.${side}`;
      const faBone = `forearm.${side}`;
      const uaReg = `UPPER_ARM_${side}`;
      const faReg = `FOREARM_${side}`;

      // Snug contoured upper-arm sleeve (y=112..140) with zero shoulder.L/R bricks and open medial axilla
      for (let y = 112; y <= 140; y += 1) {
        const [, armCxR, armCz, armRx, armFront, armBack] = sampleRings(HERO_ARM_RINGS, y);
        const [, , torsoCz, torsoRx, torsoFront, torsoBack] = sampleRings(HERO_TORSO_RINGS, y);
        const cx = armCxR * sgn;
        const cz = armCz;

        const elbowEase = y <= 120 ? (121 - y) * 0.12 : 0;
        const midBump = Math.exp(-(((y - 126.5) / 2.6) ** 2)) * 0.30;

        const inRxLatBase = armRx + 1.55 + elbowEase * 0.25 + midBump * 0.4;
        const inRxLatRear = armRx + 1.78 + elbowEase * 0.85 + midBump;
        const inRxMed = armRx + 0.95;
        const inFront = armFront + (y >= 125 && y <= 135 ? 0.68 : 0.45);
        const inBackBase = armBack + (y <= 122 ? 1.15 : 1.48);
        const inBackOuter = armBack + (y <= 122 ? 1.35 : 1.75) + elbowEase * 0.30;
        const wall = 1.02;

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
            if (y >= 139 && !isOuter) continue;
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

            // Open medial underarm strip clearing torso cylinder across all 12 races
            const worldAbsX = Math.abs(x + 0.5);
            const torsoDz = z + 0.5 - torsoCz;
            const torsoRz = torsoDz >= 0 ? torsoFront : torsoBack;
            const insideTorsoMargin =
              (worldAbsX / (torsoRx + 2.5)) ** torsoPow + (Math.abs(torsoDz) / (torsoRz + 2.3)) ** torsoPow < 1.0;
            if (insideTorsoMargin) continue;
            if (dx * sgn < -armRx * 0.40 && worldAbsX < 21.8) continue;
            if (worldAbsX < torsoRx + 2.2 && Math.abs(torsoDz) < torsoRz + 1.5) continue;
            if (y >= 139 && worldAbsX < 23.5) continue;

            const isBand = (y >= 123 && y <= 125) || y >= 137;
            this.write(x, y, z, isBand ? 'silk' : 'fabric', isBand ? t.leaf : t.linen, uaBone, uaReg, isBand ? 2 : 3);
          }
        }
      }

      // Snug contoured forearm sleeve & leaf-trimmed wrist cuff (y=104..111) with NPC anterior sweep (12/17 0-push)
      for (let y = 104; y <= 111; y += 1) {
        const [, armCxR, armCz, armRx, armFront, armBack] = sampleRings(HERO_ARM_RINGS, y);
        const cx = armCxR * sgn;
        const cz = armCz;

        const tLow = (111 - y) / 7;
        const npcAntSweep = tLow * tLow * 1.05 + tLow * 0.78;
        const elbowFrontEase = y >= 108 ? (y - 107) * 0.48 : 0;

        const inRxLatBase = armRx + 2.02;
        const inRxLatRear = armRx + 2.12;
        const inRxMed = armRx + 1.12;
        const inFront = armFront + 1.12 + npcAntSweep + elbowFrontEase;
        const inBackBase = armBack + 1.50;
        const inBackOuter = armBack + 1.85;
        const wall = y <= 106 ? 1.08 : 1.02;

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
            if (worldAbsX < 23.0 && dx * sgn < -armRx * 0.25) continue;

            const trim = y <= 106 || y === 111;
            const isCord = y === 107;
            if (isCord) {
              this.write(x, y, z, 'timber', t.wood, faBone, faReg, 2);
            } else {
              this.write(x, y, z, trim ? 'silk' : 'fabric', trim ? t.leaf : t.linen, faBone, faReg, 2);
            }
          }
        }
      }
    }
  }

  compileRearTailAndSatchel() {
    const t = this.pal.tones;
    // Carved timber-and-brass herb satchel pouch seated flush on front-right belt (clears FOREARM_R on all 12 races)
    for (let y = 98; y <= 103; y += 1) {
      for (let x = 7; x <= 11; x += 1) {
        const z = x <= 9 ? 13 : 12;
        const isLid = y >= 102;
        const isClasp = y >= 99 && y <= 100 && (x === 9 || x === 10);
        if (isClasp) {
          this.write(x, y, z, 'brass', t.brass, 'spine', 'ABDOMEN', 2);
        } else if (isLid) {
          this.write(x, y, z, 'silk', t.leaf, 'spine', 'ABDOMEN', 2);
        } else {
          this.write(x, y, z, 'timber', t.wood, 'spine', 'ABDOMEN', 2);
        }
      }
    }
  }

  parts() {
    const by = new Map();
    for (const v of this.map.values()) {
      if (!by.has(v.bone)) by.set(v.bone, []);
      by.get(v.bone).push(v);
    }
    return [...by.entries()].map(([bone, voxels]) => ({ bone, voxels }));
  }

  grid(lodLevel) {
    const step = lodLevel >= 1 ? 2 : 1;
    const mIdx = new Map(MAT_SET.map((m, i) => [m, i + 1]));
    let mnX = Infinity, mnY = Infinity, mnZ = Infinity;
    let mxX = -Infinity, mxY = -Infinity, mxZ = -Infinity;
    for (const v of this.map.values()) {
      const gx = Math.floor(v.x / step);
      const gy = Math.floor(v.y / step);
      const gz = Math.floor(v.z / step);
      if (gx < mnX) mnX = gx;
      if (gy < mnY) mnY = gy;
      if (gz < mnZ) mnZ = gz;
      if (gx > mxX) mxX = gx;
      if (gy > mxY) mxY = gy;
      if (gz > mxZ) mxZ = gz;
    }
    const g = new VoxelCraftGrid(mxX - mnX + 3, mxY - mnY + 3, mxZ - mnZ + 3, {
      voxelSizeMeters: CELL_M * step,
      materialKeys: MAT_SET,
    });
    for (const v of this.map.values()) {
      g.set(Math.floor(v.x / step) - mnX + 1, Math.floor(v.y / step) - mnY + 1, Math.floor(v.z / step) - mnZ + 1, v.color, mIdx.get(v.material) || 1);
    }
    return g;
  }
}

export function build(options = {}) {
  const opts = options && typeof options === 'object' ? options : {};
  const pal = herbDyePalette(opts);
  const comp = new HerbTunicCompiler(pal);
  comp.compileBody();
  comp.compileShortSleeves();
  comp.compileRearTailAndSatchel();

  const wearable = {
    id: AFT_ID,
    name: ASSET_ENTRY.label,
    voxelSizeMeters: CELL_M,
    hostSlot: 'upper_outfit',
    rigSchema: 'voxel_v3_wearable',
    cageId: 'body_cage_8head_v1',
    mountSlot: 'outer_top',
    layer: 2,
    occludesBodyRegions: [],
    wearableParts: comp.parts(),
  };
  if (opts.mode === 'wearable') return wearable;

  const lodLevel = opts.lodLevel ?? (opts.lod === 1 ? 1 : 0);
  const grid = comp.grid(lodLevel);
  const handle = buildCraftAssetHandle(AFT_ID, grid, {
    lodLevel,
    id: AFT_ID,
    entryId: AFT_ID,
    slot: 'upper_outfit',
    hostSlot: 'upper_outfit',
    mountSlot: 'outer_top',
    mountSlots: ['outer_top'],
    layer: 2,
    shellOffsetMeters: 0.022,
    clearanceM: 0.022,
    optTier: 'G-OPT1',
    materialId: 'fabric',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: CELL_M },
  });
  const drawBatches = handle.stats?.drawBatches ?? handle.stats?.drawCalls ?? MAT_SET.length;
  return {
    ...handle,
    stats: { ...handle.stats, drawBatches },
    wearable,
    grid,
    materialKeys: MAT_SET,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: CELL_M },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: CELL_M },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
