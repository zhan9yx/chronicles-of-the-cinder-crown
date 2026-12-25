/**
 * @file src/content/packs/wardrobe/wave10c_v2/c11_wda_helf_caravan_clerk_waistcoat.js
 * Wave-27E Hero Wearable v3 (upper_outfit / outer_top, L2): Half-Elf Caravan Clerk Waistcoat.
 * Slender high-collared teal silk waistcoat with asymmetric diagonal cream closure,
 * forged metal clasps, scalloped split front tails, and crisp trim piping.
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const HCW_ID = 'c11_wda_helf_caravan_clerk_waistcoat';
const UNIT = 0.01;
const LAYER = 2;
const MATS = Object.freeze(['silk', 'forged_metal', 'fabric']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: HCW_ID,
  entryId: HCW_ID,
  name: HCW_ID,
  label: 'Half-Elf Caravan Clerk Waistcoat',
  labelZh: '半精灵商队书吏礼服马甲',
  hostSlot: 'upper_outfit',
  slot: 'upper_outfit',
  mountSlots: Object.freeze(['outer_top']),
  mountSlot: 'outer_top',
  layer: LAYER,
  layerToken: 'L2',
  rigSchema: 'voxel_v3_wearable',
  cageId: 'body_cage_8head_v1',
  voxelSizeMeters: UNIT,
  materialId: 'silk',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['spine', 'chest', 'upperArm.L', 'upperArm.R', 'forearm.L', 'forearm.R']),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze(['CHEST', 'BACK', 'ABDOMEN', 'UPPER_ARM_L', 'UPPER_ARM_R', 'FOREARM_L', 'FOREARM_R']),
  occludesBodyRegions: Object.freeze([]),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal']),
  expectedConnectedComponents: 1,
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

function rgbScale(hex, s) {
  const r = Math.min(255, Math.max(0, Math.round(((hex >> 16) & 255) * s)));
  const g = Math.min(255, Math.max(0, Math.round(((hex >> 8) & 255) * s)));
  const b = Math.min(255, Math.max(0, Math.round((hex & 255) * s)));
  return (r << 16) | (g << 8) | b;
}

class ClerkPalette {
  constructor(cfg) {
    const s = cfg?.dyePalette && typeof cfg.dyePalette === 'object' ? cfg.dyePalette : {};
    const silkHex = normalizeHexNumber(s.primary, 0x1e535e);
    const trimHex = normalizeHexNumber(s.secondary, 0xe5dcc3);
    const metalHex = normalizeHexNumber(s.metal ?? s.accent, 0xcad5e4);
    this.silkBase = silkHex;
    this.trimBase = trimHex;
    this.metalBase = metalHex;
    this.silk = [0.74, 0.87, 1.0, 1.13].map((f) => rgbScale(silkHex, f));
    this.trim = [0.80, 0.90, 1.0, 1.08].map((f) => rgbScale(trimHex, f));
    this.metal = [0.76, 0.88, 1.0, 1.10].map((f) => rgbScale(metalHex, f));
    this.summary = {
      primary: hexNumberToString(silkHex),
      secondary: hexNumberToString(trimHex),
      accent: hexNumberToString(metalHex),
      metal: hexNumberToString(metalHex),
    };
  }

  sample(kind, x, y, z) {
    const base = kind === 'metal' ? this.metalBase : (kind === 'trim' ? this.trimBase : this.silkBase);
    const h = (((x * 73856093) ^ (y * 19349663) ^ (z * 83492791)) >>> 0) % 9;
    const micro = 1 + ((h - 4) / 4) * (kind === 'metal' ? 0.045 : 0.055);
    const fold = 1 + 0.03 * Math.sin(x * 0.42 + y * 0.16);
    return rgbScale(base, micro * fold);
  }
}

class WaistcoatCanvas {
  constructor() {
    this.cells = new Map();
  }

  write(x, y, z, color, material, bone, region) {
    this.cells.set(`${x},${y},${z}`, { x, y, z, color: color & 0xffffff, material, bone, region });
  }

  paintBand(y, palette) {
    const torsoPow = 2.4;
    const [, , czRef, bodyRx, bodyFront, bodyBack] = sampleRings(HERO_TORSO_RINGS, Math.min(150, Math.max(89, y)));
    const cz = y < 89 ? 0.0 : czRef;
    const inCollar = y >= 146;
    const inTail = y <= 98;
    const bone = y <= 115 ? 'spine' : 'chest';

    let inRx = bodyRx + 1.15;
    let inFront = bodyFront + 1.35;
    let inBack = bodyBack + 1.38;
    let wall = 1.12;

    if (inCollar) {
      // High standing aristocratic silk collar (y = 146..151), clearing neck & jaw across all 12 races
      inRx = Math.max(bodyRx + 1.12, 8.6);
      inFront = Math.max(bodyFront + 1.10, 7.6);
      inBack = Math.max(bodyBack + 1.25, 8.8);
      wall = 1.18;
    } else if (inTail) {
      inRx = Math.max(bodyRx + 1.32, 18.4);
      inFront = bodyFront + 1.50;
      inBack = bodyBack + 1.65;
      wall = 1.12;
    } else if (y <= 115) {
      inRx = bodyRx + 1.38;
      inFront = bodyFront + 1.42;
      inBack = bodyBack + 1.44;
      wall = 1.12;
    } else if (y <= 128) {
      inRx = bodyRx + 1.12;
      inFront = bodyFront + 1.42;
      inBack = bodyBack + 1.44;
      wall = 1.14;
    } else if (y <= 139) {
      inRx = bodyRx + 1.02;
      inFront = bodyFront + 1.08;
      inBack = bodyBack + 1.14;
      wall = 1.12;
    } else {
      inRx = bodyRx + 1.00;
      inFront = bodyFront + 1.02;
      inBack = bodyBack + 1.08;
      wall = 1.12;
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
        const bellyBoostF = y <= 115
          ? (isMidBelly ? 3.45 : (inTail ? 1.65 : 2.30)) * spineW
          : (y <= 125 ? 1.50 * chestW : 0);
        const backBoostB = inTail
          ? (3.55 + Math.max(0, 98 - y) * 0.04) * spineBackW
          : (y <= 115
            ? (y <= 103 ? 3.10 : 2.40) * spineBackW
            : (y <= 132 ? 1.50 * chestW : (y <= 139 ? 0.85 * chestW : 0)));

        const effInX = (inTail && dz < -4.0) ? Math.max(inRx + 1.48, 19.9) : (y >= 99 && y <= 103 && dz < -4.0 ? inRx + 0.55 : inRx);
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

        if ((ax / effOutX) ** torsoPow + nzO ** torsoPow > 1.0) continue;
        if ((ax / effInX) ** torsoPow + nzI ** torsoPow < 1.0) continue;

        // Open aristocratic high collar throat (clearing chin/jaw at y = 149..151)
        if (y >= 143 && ax < 7.2 && dz > -6.0 && dz < 4.5) continue;
        if (inCollar && dz > 1.6 && ax < 4.8) continue;
        if (y >= 150 && dz > 0.5) continue;
        if (y >= 147 && ax > 10.5) continue;

        // Widened armholes & waist arm channels (clearing hanging & swinging arms across all races/poses)
        if (!inCollar && y >= 116 && y <= 145) {
          const armArch = Math.max(0, 1 - Math.abs(y - 132) / 15);
          const zLoArm = -7.0 - armArch * 1.4;
          const zHiArm = 6.8 + armArch * 1.6;
          const maxChestSideX = y <= 122 ? 15.6 : (y >= 143 ? 13.8 : bodyRx - 2.6);
          if (ax > maxChestSideX && dz > zLoArm && dz < zHiArm) continue;
        }
        if (y >= 98 && y <= 115 && ax > 15.2 && dz > -6.5 && dz < 4.5) continue;

        // Scalloped split waist tails: cutaway front below y=95, lateral hip vents & rear tail-vent keyhole
        if (y <= 95 && dz > -2.0) continue;
        if (inTail && dz > 3.5 && ax < (99 - y) * 1.15) continue;
        if (inTail && ax > 14.8 && dz > -7.5 && dz < 5.5) continue;
        if (y <= 96 && dz < -4.0 && ax < 4.4) continue;

        const onPlacket = dz > 5.0 && y >= 99 && y <= 145 && Math.abs(dx - (y - 122) * 0.36) <= 1.5;
        const onClasp = onPlacket && (y % 6 === 0);
        const onBrooch = dz > 5.0 && y >= 142 && y <= 145 && ax <= 2.2;
        const onLedger = dz > 5.5 && (y === 128 || y === 129) && dx >= -11 && dx <= -4;
        const onRearCinch = dz < -6.5 && y >= 104 && y <= 106 && ax <= 10.0;
        const onRearBuckle = onRearCinch && ax <= 1.8;
        const onRearSeam = dz < -6.0 && ax <= 1.1 && y >= 97 && y <= 143;
        const onTrim = inCollar || onPlacket || onRearSeam || onLedger || onRearCinch || y <= 89 || (y <= 96 && dz < -4.0 && ax < 5.3);

        const region = bone === 'spine' ? 'ABDOMEN' : (z < -1 ? 'BACK' : 'CHEST');
        if (onClasp || onBrooch || onRearBuckle) {
          this.write(x, y, z, palette.sample('metal', x, y, z), 'forged_metal', bone, region);
        } else if (onTrim) {
          this.write(x, y, z, palette.sample('trim', x, y, z), 'fabric', bone, region);
        } else {
          this.write(x, y, z, palette.sample('silk', x, y, z), 'silk', bone, region);
        }
      }
    }
  }

  stampCollarBroochAndPocket(palette) {
    // Fitted cream-silk clerk under-shirt sleeves (`upperArm.L/R` y = 113..139, `forearm.L/R` y = 104..112)
    const torsoPow = 2.4;
    const armPow = 2.25;
    for (const sgn of [-1, 1]) {
      const side = sgn < 0 ? 'L' : 'R';
      const uaBone = `upperArm.${side}`;
      const faBone = `forearm.${side}`;
      const uaReg = `UPPER_ARM_${side}`;
      const faReg = `FOREARM_${side}`;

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
        const wall = 1.04;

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

            const isBand = y === 120;
            this.write(x, y, z, palette.sample(isBand ? 'silk' : 'trim', x, y, z), isBand ? 'silk' : 'fabric', uaBone, uaReg);
          }
        }
      }

      for (let y = 104; y <= 112; y += 1) {
        const [, armCxR, armCz, armRx, armFront, armBack] = sampleRings(HERO_ARM_RINGS, y);
        const tLow = Math.max(0, (112 - y) / 8);
        const tHigh = 1 - tLow;
        const npcAntSweep = tLow * tLow * 1.15 + tLow * 0.95;
        const cx = armCxR * sgn;
        const cz = armCz;

        const isCuff = y <= 106;
        const inRxLatBase = armRx + (y >= 109 ? 2.38 : 1.95);
        const inRxLatRear = armRx + (y >= 109 ? 2.48 : 2.05);
        const inRxMed = armRx + 1.05;
        const inFront = armFront + (y >= 107 ? 2.12 : 1.75) + npcAntSweep;
        const inBackBase = armBack + 0.92 + tHigh * 0.85;
        const inBackOuter = armBack + 1.08 + tHigh * 1.12;
        const wall = isCuff ? 1.12 : 1.04;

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

            if (Math.abs(x + 0.5) < 23.6 && dx * sgn < -armRx * 0.20) continue;

            const isLink = isCuff && y === 105 && isOuter && Math.abs(dz) <= 1.2;
            const kind = isLink ? 'metal' : (isCuff ? 'silk' : 'trim');
            const mat = isLink ? 'forged_metal' : (isCuff ? 'silk' : 'fabric');
            this.write(x, y, z, palette.sample(kind, x, y, z), mat, faBone, faReg);
          }
        }
      }
    }
  }

  toParts() {
    const grouped = {};
    for (const v of this.cells.values()) {
      if (!grouped[v.bone]) grouped[v.bone] = [];
      grouped[v.bone].push(v);
    }
    return Object.keys(grouped).map((bone) => ({ bone, voxels: grouped[bone] }));
  }

  toArray() {
    return Array.from(this.cells.values());
  }
}

function makeWearable(opts) {
  const palette = new ClerkPalette(opts);
  const canvas = new WaistcoatCanvas();
  for (let y = 87; y <= 151; y += 1) {
    canvas.paintBand(y, palette);
  }
  canvas.stampCollarBroochAndPocket(palette);
  return {
    wearable: {
      id: HCW_ID,
      name: HCW_ID,
      voxelSizeMeters: UNIT,
      hostSlot: 'upper_outfit',
      rigSchema: 'voxel_v3_wearable',
      cageId: 'body_cage_8head_v1',
      mountSlot: 'outer_top',
      layer: LAYER,
      occludesBodyRegions: [],
      wearableParts: canvas.toParts(),
    },
    voxels: canvas.toArray(),
    dyePalette: palette.summary,
  };
}

function bakeGrid(voxels, lodLevel) {
  let loX = Infinity, hiX = -Infinity;
  let loY = Infinity, hiY = -Infinity;
  let loZ = Infinity, hiZ = -Infinity;
  for (const v of voxels) {
    if (v.x < loX) loX = v.x;
    if (v.x > hiX) hiX = v.x;
    if (v.y < loY) loY = v.y;
    if (v.y > hiY) hiY = v.y;
    if (v.z < loZ) loZ = v.z;
    if (v.z > hiZ) hiZ = v.z;
  }
  const s = lodLevel >= 1 ? 2 : 1;
  const g = new VoxelCraftGrid(
    Math.floor((hiX - loX) / s) + 3,
    Math.floor((hiY - loY) / s) + 3,
    Math.floor((hiZ - loZ) / s) + 3,
    { voxelSizeMeters: UNIT * s, materialKeys: MATS }
  );
  const used = new Set();
  for (const v of voxels) {
    const gx = Math.floor((v.x - loX) / s) + 1;
    const gy = Math.floor((v.y - loY) / s) + 1;
    const gz = Math.floor((v.z - loZ) / s) + 1;
    const k = `${gx},${gy},${gz}`;
    if (s > 1 && used.has(k)) continue;
    used.add(k);
    g.set(gx, gy, gz, v.color, Math.max(1, MATS.indexOf(v.material) + 1));
  }
  return g;
}

export function build(options = {}) {
  const opts = options && typeof options === 'object' ? options : {};
  const { wearable, voxels, dyePalette } = makeWearable(opts);
  if (opts.mode === 'wearable') {
    return wearable;
  }
  const lod = (opts.lodLevel ?? opts.lod ?? 0) >= 1 ? 1 : 0;
  const grid = bakeGrid(voxels, lod);
  const handle = buildCraftAssetHandle(HCW_ID, grid, {
    lodLevel: lod,
    id: HCW_ID,
    entryId: HCW_ID,
    slot: 'upper_outfit',
    hostSlot: 'upper_outfit',
    mountSlots: ['outer_top'],
    layer: LAYER,
    materialId: 'silk',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: UNIT },
  });
  return {
    ...handle,
    stats: { ...handle.stats, drawBatches: handle.stats?.drawBatches ?? handle.stats?.drawCalls ?? MATS.length },
    wearable,
    grid,
    materialKeys: MATS,
    dyePalette,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: UNIT },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: UNIT },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
