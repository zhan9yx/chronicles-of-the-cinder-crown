/**
 * @file src/content/packs/wardrobe/wave10c_v2/c11_wda_hum_bakery_canvas_apron.js
 * Wave-27E Hero Wearable v3 (L3, outer_top): Human Bakery Canvas Bib Apron.
 * Flour-dusted heavy linen bib apron with unbroken neck loop, waist tie bow, kangaroo pocket, and brass grommets.
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, scaleLinearHex, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const APRON_ID = 'c11_wda_hum_bakery_canvas_apron';
const VOX_M = 0.01;
const MAT_SET = Object.freeze(['fabric', 'silk', 'brass']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: APRON_ID,
  entryId: APRON_ID,
  label: 'Bakery Canvas Bib Apron',
  labelZh: '烘焙坊帆布胸挡围裙',
  hostSlot: 'upper_outfit',
  slot: 'upper_outfit',
  mountSlot: 'outer_top',
  mountSlots: Object.freeze(['outer_top']),
  layer: 3,
  layerToken: 'L3',
  shellOffsetMeters: 0.038,
  clearanceM: 0.038,
  optTier: 'G-OPT1',
  hasSplitSkirt: false,
  hasDynamicCloth: false,
  voxelSizeMeters: VOX_M,
  rigSchema: 'voxel_v3_wearable',
  cageId: 'body_cage_8head_v1',
  materialId: 'fabric',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['spine', 'chest', 'upperArm.L', 'upperArm.R', 'forearm.L', 'forearm.R']),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze(['CHEST', 'BACK', 'ABDOMEN', 'UPPER_ARM_L', 'UPPER_ARM_R', 'FOREARM_L', 'FOREARM_R']),
  preserveMask: Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']),
  declaredOpenings: Object.freeze(['neck_window', 'back_open', 'hem_open']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/wardrobe/civilian_wardrobe_17race_a/mastercraftPart1.js',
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

function adjustRgb(c, delta) {
  const r = Math.max(0, Math.min(255, ((c >> 16) & 255) + delta));
  const g = Math.max(0, Math.min(255, ((c >> 8) & 255) + delta));
  const b = Math.max(0, Math.min(255, (c & 255) + delta));
  return (r << 16) | (g << 8) | b;
}

function canvasTone(x, y, z) {
  const h = (((x * 73856093) ^ (y * 19349663) ^ (z * 83492791)) >>> 0) % 9;
  return (h - 4) * 3;
}

function frontZClear(y, dx) {
  // Clears all 12 races' belly/chest envelopes (z<=12 on spine, z<=11 on chest) while staying <= +13
  const ax = Math.abs(dx);
  const w = Math.max(0, 1 - (ax / 18.0) ** 2);
  let base = 11.4;
  if (y >= 126) base = 12.2;
  else if (y >= 116) base = 12.6;
  else if (y >= 99) base = 13.0;
  else base = 11.4;
  const z = Math.round(base - (ax * ax) / 92 + (y >= 99 && y <= 115 ? 0.35 * w : 0));
  return Math.min(13, Math.max(10, z));
}

function forgeApronVoxels(p) {
  const bag = new Map();
  const stamp = (x, y, z, color, material, bone, region) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (iy < 0) return;
    bag.set(`${ix},${iy},${iz}`, { x: ix, y: iy, z: iz, color: color & 0xffffff, material, bone, region });
  };

  const cx = -0.5;
  const torsoPow = 2.4;
  const armPow = 2.25;

  // 1) Front flour-dusted canvas bib + lower apron skirt (y = 92..138, z <= +13; pocket at z <= +14)
  for (let y = 92; y <= 138; y += 1) {
    const isBib = y >= 114;
    const bone = y <= 115 ? 'spine' : 'chest';
    const region = bone === 'spine' ? 'ABDOMEN' : 'CHEST';
    const hw = isBib ? 11.0 - ((y - 114) / 24) * 2.5 : 13.4 + ((114 - y) / 28) * 1.0;

    for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x += 1) {
      const dx = x - cx;
      const ax = Math.abs(dx);
      if (ax > hw) continue;
      // Bevel very bottom corner for HeroBody stride thigh clearance
      if (y <= 93 && ax > 10.5) continue;
      const zFront = frontZClear(y, dx);
      for (let t = 0; t < 2; t += 1) {
        const z = Math.min(14, zFront + t);
        if (t === 1 && zFront >= 13) continue;
        const tone = canvasTone(x, y, z);
        const isEdgeTrim = y >= 137 || y <= 93 || Math.abs(ax - hw) < 1.3;
        const isFlourDust = (y >= 93 && y <= 130) && ((Math.floor(x / 2) * 17 + Math.floor(y / 2) * 11) % 19 === 0);
        const isGrommet = y === 135 && Math.abs(ax - 7.5) < 1.0 && t === 0;

        if (isGrommet) {
          stamp(x, y, z, adjustRgb(p.brass, tone >> 1), 'brass', bone, region);
        } else if (isEdgeTrim) {
          stamp(x, y, z, adjustRgb(p.trim, tone), 'fabric', bone, region);
        } else if (isFlourDust) {
          stamp(x, y, z, adjustRgb(p.flour, tone >> 1), 'silk', bone, region);
        } else {
          stamp(x, y, z, adjustRgb(p.canvas, tone), 'fabric', bone, region);
        }
      }
    }
  }

  // 2) Front kangaroo utility pocket (y = 99..110, outer z = +14) with stitched center divider
  for (let y = 99; y <= 110; y += 1) {
    for (let x = -9; x <= 8; x += 1) {
      const dx = x - cx;
      const zPkt = Math.min(14, frontZClear(y, dx) + 1);
      const tone = canvasTone(x, y, zPkt);
      const isStitch = y === 110 || y === 99 || Math.abs(dx) < 0.7 || x === -9 || x === 8;
      const isFlour = !isStitch && ((x * 5 + y * 3) % 13 === 0);
      stamp(
        x, y, zPkt,
        adjustRgb(isStitch ? p.trim : isFlour ? p.flour : p.canvas, tone + (isFlour ? 0 : -6)),
        isFlour ? 'silk' : 'fabric',
        'spine',
        'ABDOMEN',
      );
    }
  }

  // 3) Waist tie band wrapping cleanly around torso (y = 112..115) with lateral arm-channel cutouts for halfling/gnome
  for (let y = 112; y <= 115; y += 1) {
    const [, , cz, bodyRx, bodyFront, bodyBack] = sampleRings(HERO_TORSO_RINGS, y);
    const inRx = bodyRx + 1.38;
    const inFront = bodyFront + 1.48;
    const inBack = bodyBack + 1.35;
    const wall = 1.05;
    for (let z = -14; z <= 14; z += 1) {
      const dz = z + 0.5 - cz;
      for (let x = -21; x <= 20; x += 1) {
        const dx = x + 0.5;
        const ax = Math.abs(dx);
        const spineW = Math.max(0, 1 - (ax / 18.0) ** 2);
        const spineBackW = Math.max(0.70, 1 - (ax / 28.0) ** 2);
        const effInF = inFront + 2.35 * spineW;
        const effOutF = effInF + wall;
        const effInB = inBack + 2.45 * spineBackW;
        const effOutB = effInB + wall;
        const rOutZ = dz >= 0 ? effOutF : effOutB;
        const rInZ = dz >= 0 ? effInF : effInB;
        const nzO = Math.abs(dz) / rOutZ;
        if (nzO > 1.0) continue;
        const nzI = Math.abs(dz) / rInZ;
        if ((ax / (inRx + wall)) ** torsoPow + nzO ** torsoPow > 1.0) continue;
        if ((ax / inRx) ** torsoPow + nzI ** torsoPow < 1.0) continue;
        // Clear lateral hanging upperArm/forearm channels on halfling & gnome
        if (ax > 15.0 && dz > -6.5 && dz < 4.5) continue;
        const region = z >= -1 ? 'ABDOMEN' : 'BACK';
        stamp(x, y, z, adjustRgb(p.trim, canvasTone(x, y, z)), 'fabric', 'spine', region);
      }
    }
  }

  // 4) Sculpted back bow knot and hanging ribbon tails on spine (-Z = -13..-14, clearing z = -12)
  for (const side of [-1, 1]) {
    for (let y = 111; y <= 116; y += 1) {
      for (let ox = 1; ox <= 7; ox += 1) {
        const x = Math.round(cx + side * ox);
        stamp(x, y, -13, adjustRgb(p.trim, (ox % 2) ? 10 : -8), 'fabric', 'spine', 'BACK');
        if (ox >= 3 && ox <= 6) {
          stamp(x, y, -14, adjustRgb(p.trim, -6), 'fabric', 'spine', 'BACK');
        }
      }
    }
    for (let y = 100; y <= 111; y += 1) {
      const f = (111 - y) / 11;
      const x = Math.round(cx + side * (2 + f * 3.5));
      stamp(x, y, -13, adjustRgb(p.trim, canvasTone(x, y, -13)), 'fabric', 'spine', 'BACK');
      stamp(x + side, y, -13, adjustRgb(p.trim, -8), 'fabric', 'spine', 'BACK');
    }
  }
  for (let y = 112; y <= 115; y += 1) {
    for (let x = -2; x <= 1; x += 1) {
      stamp(x, y, -13, adjustRgb(p.brass, 6), 'brass', 'spine', 'BACK');
      stamp(x, y, -14, adjustRgb(p.brass, (y % 2) ? 8 : -10), 'brass', 'spine', 'BACK');
    }
  }

  // 5) Unbroken neck halter loop arching cleanly over shoulders (y = 136..150, z = -14..+13)
  for (const side of [-1, 1]) {
    for (let t = 0; t <= 38; t += 1) {
      const f = t / 38;
      const x = Math.round(cx + side * 9.8);
      const y = Math.round(138 + Math.sin(f * Math.PI) * 11.4);
      const z = Math.round(12.2 - f * 26.0);
      for (let dx = -1; dx <= 1; dx += 1) {
        const px = x + dx;
        const py = Math.min(150, y);
        const pz = Math.max(-14, Math.min(13, z));
        const reg = pz >= -1 ? 'CHEST' : 'BACK';
        stamp(px, py, pz, adjustRgb(p.trim, canvasTone(px, py, pz)), 'fabric', 'chest', reg);
        if (py + 1 <= 150) {
          stamp(px, py + 1, pz, adjustRgb(p.trim, -6), 'fabric', 'chest', reg);
        }
      }
    }
    // Front vertical tab welding arch end solidly into bib top corner
    for (let y = 134; y <= 138; y += 1) {
      for (let bx = 7; bx <= 10; bx += 1) {
        const px = Math.round(cx + side * bx);
        const zTab = frontZClear(y, px - cx);
        stamp(px, y, zTab, adjustRgb(p.trim, canvasTone(px, y, zTab)), 'fabric', 'chest', 'CHEST');
      }
    }
  }
  // Back straps descending cleanly at z = -14 (clearing z = -13 back on all 12 races) into waist band
  for (let y = 115; y <= 137; y += 1) {
    const f = (y - 115) / 22;
    const z = -14;
    for (const side of [-1, 1]) {
      const x = Math.round(cx + side * (3.5 + f * 6.0));
      const bone = y <= 115 ? 'spine' : 'chest';
      stamp(x, y, z, adjustRgb(p.trim, canvasTone(x, y, z)), 'fabric', bone, 'BACK');
      stamp(x + side, y, z, adjustRgb(p.trim, -8), 'fabric', bone, 'BACK');
    }
  }
  // Upper back cross-bar joining the two halter straps cleanly at z = -14
  for (let x = -10; x <= 9; x += 1) {
    stamp(x, 136, -14, adjustRgb(p.trim, canvasTone(x, 136, -14)), 'fabric', 'chest', 'BACK');
    stamp(x, 137, -14, adjustRgb(p.trim, -6), 'fabric', 'chest', 'BACK');
  }

  // 6) Fitted flour-dusted baker linen sleeves (`upperArm.L/R` y = 113..139) & rolled cuffs (`forearm.L/R` y = 104..112)
  for (const sgn of [-1, 1]) {
    const isL = sgn < 0;
    const uaBone = isL ? 'upperArm.L' : 'upperArm.R';
    const faBone = isL ? 'forearm.L' : 'forearm.R';
    const uaReg = isL ? 'UPPER_ARM_L' : 'UPPER_ARM_R';
    const faReg = isL ? 'FOREARM_L' : 'FOREARM_R';

    for (let y = 113; y <= 139; y += 1) {
      const [, armCxR, armCz, armRx, armFront, armBack] = sampleRings(HERO_ARM_RINGS, y);
      const [, , torsoCz, torsoRx, torsoFront, torsoBack] = sampleRings(HERO_TORSO_RINGS, y);
      const ax = armCxR * sgn;
      const az = armCz;

      const elbowEase = y <= 122 ? (123 - y) * 0.14 : 0;
      const inRxLatBase = armRx + 2.02 + elbowEase * 0.35;
      const inRxLatRear = armRx + 2.38 + elbowEase;
      const inRxMed = armRx + 0.98;
      const inFront = armFront + 0.92;
      const inBackBase = armBack + 1.62;
      const inBackOuter = armBack + 2.08 + elbowEase * 0.45;
      const wall = 1.02;

      const maxX = Math.max(inRxLatRear, inRxMed) + wall;
      const maxB = inBackOuter + wall;
      for (let z = Math.floor(az - maxB - 1); z <= Math.ceil(az + inFront + wall + 1); z += 1) {
        const dz = z + 0.5 - az;
        const isRear = dz < 0;
        for (let x = Math.floor(ax - maxX - 1); x <= Math.ceil(ax + maxX + 1); x += 1) {
          const dx = x + 0.5 - ax;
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

          const isTrim = y <= 115 || y === 139;
          const col = isTrim ? adjustRgb(p.trim, canvasTone(x, y, z)) : adjustRgb(p.canvas, canvasTone(x, y, z));
          stamp(x, y, z, col, 'fabric', uaBone, uaReg);
        }
      }
    }

    // Rolled canvas forearm cuff (y = 104..112) with NPC anterior sweep & sleek rear taper
    for (let y = 104; y <= 112; y += 1) {
      const [, armCxR, armCz, armRx, armFront, armBack] = sampleRings(HERO_ARM_RINGS, y);
      const tLow = Math.max(0, (112 - y) / 8);
      const tHigh = 1 - tLow;
      const npcAntSweep = tLow * tLow * 1.15 + tLow * 0.95;
      const ax = armCxR * sgn;
      const az = armCz;

      const isBand = y === 104 || y === 112;
      const inRxLatBase = armRx + (y >= 109 ? 2.38 : 1.95);
      const inRxLatRear = armRx + (y >= 109 ? 2.48 : 2.05);
      const inRxMed = armRx + 1.05;
      const inFront = armFront + (y >= 107 ? 2.12 : 1.75) + npcAntSweep;
      const inBackBase = armBack + 0.92 + tHigh * 0.85;
      const inBackOuter = armBack + 1.08 + tHigh * 1.12;
      const wall = isBand ? 1.10 : 1.02;

      const maxX = Math.max(inRxLatRear, inRxMed) + wall;
      const maxB = inBackOuter + wall;
      for (let z = Math.floor(az - maxB - 1); z <= Math.ceil(az + inFront + wall + 1); z += 1) {
        const dz = z + 0.5 - az;
        const isRear = dz < 0;
        for (let x = Math.floor(ax - maxX - 1); x <= Math.ceil(ax + maxX + 1); x += 1) {
          const dx = x + 0.5 - ax;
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

          const col = isBand ? adjustRgb(p.trim, canvasTone(x, y, z)) : adjustRgb(p.flour, canvasTone(x, y, z) >> 1);
          stamp(x, y, z, col, isBand ? 'fabric' : 'silk', faBone, faReg);
        }
      }
    }
  }

  return Array.from(bag.values());
}

function splitByBone(voxels) {
  const rec = {};
  for (const v of voxels) {
    if (!rec[v.bone]) rec[v.bone] = [];
    rec[v.bone].push(v);
  }
  return Object.entries(rec).map(([bone, list]) => ({ bone, voxels: list }));
}

function gridPack(voxels, halfRes) {
  const k = halfRes ? 2 : 1;
  let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity, minZ = Infinity, maxZ = -Infinity;
  for (const v of voxels) {
    if (v.x < minX) minX = v.x; if (v.x > maxX) maxX = v.x;
    if (v.y < minY) minY = v.y; if (v.y > maxY) maxY = v.y;
    if (v.z < minZ) minZ = v.z; if (v.z > maxZ) maxZ = v.z;
  }
  const g = new VoxelCraftGrid(
    Math.max(1, Math.ceil((maxX - minX + 1) / k)),
    Math.max(1, Math.ceil((maxY - minY + 1) / k)),
    Math.max(1, Math.ceil((maxZ - minZ + 1) / k)),
    { voxelSizeMeters: VOX_M * k, materialKeys: MAT_SET },
  );
  for (const v of voxels) {
    g.set(
      Math.floor((v.x - minX) / k),
      Math.floor((v.y - minY) / k),
      Math.floor((v.z - minZ) / k),
      v.color,
      MAT_SET.indexOf(v.material) + 1,
    );
  }
  return g;
}

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const dp = o.dyePalette && typeof o.dyePalette === 'object' ? o.dyePalette : {};
  const canvas = normalizeHexNumber(dp.primary, 0xd8cbb2);
  const trim = normalizeHexNumber(dp.secondary, 0x8a5b38);
  const flour = 0xefe9dc;
  const brass = normalizeHexNumber(dp.metal, 0xc39e4d);

  const voxels = forgeApronVoxels({ canvas, trim, flour, brass });
  const wearable = {
    id: APRON_ID,
    name: APRON_ID,
    voxelSizeMeters: VOX_M,
    hostSlot: 'upper_outfit',
    rigSchema: 'voxel_v3_wearable',
    cageId: 'body_cage_8head_v1',
    mountSlot: 'outer_top',
    layer: 3,
    occludesBodyRegions: [],
    wearableParts: splitByBone(voxels),
  };

  if (o.mode === 'wearable') {
    return wearable;
  }

  const lodLevel = o.lodLevel >= 1 || o.lod >= 1 ? 1 : 0;
  const grid = gridPack(voxels, lodLevel >= 1);
  const dyePalette = {
    primary: hexNumberToString(canvas),
    secondary: hexNumberToString(trim),
    accent: hexNumberToString(scaleLinearHex(canvas, 0.85)),
    metal: hexNumberToString(brass),
  };
  const meta = { ...ASSET_ENTRY, voxelSizeMeters: VOX_M };
  const handle = buildCraftAssetHandle(APRON_ID, grid, {
    lodLevel,
    id: APRON_ID,
    entryId: APRON_ID,
    slot: 'upper_outfit',
    hostSlot: 'upper_outfit',
    mountSlots: ['outer_top'],
    layer: 3,
    shellOffsetMeters: 0.038,
    clearanceM: 0.038,
    optTier: 'G-OPT1',
    materialId: 'fabric',
    garmentMeta: meta,
  });

  return {
    ...handle,
    stats: { ...handle.stats, drawBatches: handle.stats?.drawCalls ?? MAT_SET.length },
    wearable,
    grid,
    materialKeys: MAT_SET,
    dyePalette,
    garmentMeta: meta,
    meta,
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
