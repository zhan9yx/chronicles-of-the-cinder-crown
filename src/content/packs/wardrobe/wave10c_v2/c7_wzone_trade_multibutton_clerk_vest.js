/**
 * @file src/content/packs/wardrobe/wave10c_v2/c7_wzone_trade_multibutton_clerk_vest.js
 * Wave-27D Hero Wearable v3 (upper_outfit / outer_top, L2): Trade Multibutton Clerk Vest.
 * Tailored sleeveless double-breasted merchant clerk waistcoat with pointed front hem,
 * deep V-neck, satin back panel with rear cinch strap, twin rows of brass buttons, and watch chain.
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, scaleLinearHex, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const VEST_ID = 'c7_wzone_trade_multibutton_clerk_vest';
const VOX_SIZE = 0.01;
const CLEAR_M = 0.022;
const VEST_MATS = Object.freeze(['fabric', 'silk', 'brass']);
const SAFE_MASK = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: VEST_ID,
  entryId: VEST_ID,
  label: 'Trade Multibutton Clerk Vest',
  labelZh: '商会多扣记账员马甲',
  hostSlot: 'upper_outfit',
  slot: 'upper_outfit',
  mountSlot: 'outer_top',
  mountSlots: Object.freeze(['outer_top']),
  layer: 2,
  layerToken: 'L2',
  rigSchema: 'voxel_v3_wearable',
  cageId: 'body_cage_8head_v1',
  shellOffsetMeters: CLEAR_M,
  clearanceM: CLEAR_M,
  optTier: 'G-OPT1',
  hasSplitSkirt: false,
  hasDynamicCloth: false,
  voxelSizeMeters: VOX_SIZE,
  materialId: 'fabric',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['spine', 'chest', 'upperArm.L', 'upperArm.R', 'forearm.L', 'forearm.R']),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze(['CHEST', 'BACK', 'ABDOMEN']),
  preserveMask: SAFE_MASK,
  occludesBodyRegions: Object.freeze([]),
  declaredOpenings: Object.freeze(['neck_window', 'armhole.L', 'armhole.R', 'waist_open']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/wardrobe/legacy_wardrobe_zone_meta/dailyWorkwearSculptors.js',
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

function pickClerkColors(opts) {
  const s = opts?.dyePalette && typeof opts.dyePalette === 'object' ? opts.dyePalette : {};
  const wool = normalizeHexNumber(s.primary, 0x344c3a);
  const satin = normalizeHexNumber(s.secondary, 0x242828);
  const brass = normalizeHexNumber(s.metal, 0xe0b84e);
  const pipe = normalizeHexNumber(s.accent, 0x6e2c32);
  return {
    primary: hexNumberToString(wool),
    secondary: hexNumberToString(satin),
    accent: hexNumberToString(pipe),
    metal: hexNumberToString(brass),
    wool,
    satin,
    pipeBase: pipe,
    brassBase: brass,
    shirt: 0xdcd4c0,
    shirtShade: 0xc2b9a4,
    cuff: 0x3a404a,
    front: [scaleLinearHex(wool, 0.72), wool, scaleLinearHex(wool, 1.18), scaleLinearHex(wool, 0.88)],
    back: [scaleLinearHex(satin, 0.75), satin, scaleLinearHex(satin, 1.32)],
    brass: [scaleLinearHex(brass, 0.78), brass, scaleLinearHex(brass, 1.20)],
    pipe: [scaleLinearHex(pipe, 0.80), pipe, scaleLinearHex(pipe, 1.22)],
  };
}

function woolWeaveTone(hex, x, y, z, stripe = false) {
  const h = (((x * 73856093) ^ (y * 19349663) ^ (z * 83492791)) >>> 0) % 9;
  const micro = 1 + ((h - 4) / 4) * 0.048;
  const pin = stripe && (Math.abs(x) % 3 === 0) ? 1.10 : 0.98;
  const fold = 1 + 0.03 * Math.sin(x * 0.55 + y * 0.16);
  return scaleLinearHex(hex, micro * pin * fold) & 0xffffff;
}

function generateVestVoxels(opts) {
  const pal = pickClerkColors(opts);
  const cells = [];
  const seen = new Set();

  const add = (x, y, z, color, material, bone) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    const key = `${ix},${iy},${iz}`;
    if (seen.has(key) || iy < 0) return;
    seen.add(key);
    const region = bone === 'spine' ? 'ABDOMEN' : (iz >= -1 ? 'CHEST' : 'BACK');
    cells.push({ x: ix, y: iy, z: iz, color: color & 0xffffff, material, bone, region });
  };

  // 1) Tailored merchant clerk waistcoat (y = 90..146)
  // Superellipse p = 2.40 matching HeroBody with zero pelvis voxels (all waist/points bound to spine)
  // and crisp Z envelope (z in [-14..+13] = 0.28m, within +/-8% of baseline 0.27m).
  const torsoPow = 2.4;
  for (let y = 90; y <= 146; y += 1) {
    const [, , cz, bodyRx, bodyFront, bodyBack] = sampleRings(HERO_TORSO_RINGS, y);
    const bone = y <= 115 ? 'spine' : 'chest';

    let clearX = 1.05;
    let clearF = 1.18;
    let clearB = 1.18;
    let wall = 1.04;

    if (y <= 97) {
      clearX = 1.15;
      clearF = 1.45;
      clearB = 1.25;
      wall = 1.00;
    } else if (y <= 115) {
      clearX = 1.35;
      clearF = 1.50;
      clearB = 1.18;
      wall = 1.00;
    } else if (y <= 128) {
      clearX = 1.05;
      clearF = 1.45;
      clearB = 1.16;
      wall = 1.00;
    } else if (y <= 139) {
      clearX = 0.96;
      clearF = 1.08;
      clearB = 1.05;
      wall = 1.00;
    } else {
      clearX = 0.96;
      clearF = 0.98;
      clearB = 1.02;
      wall = 1.00;
    }

    const inRx = bodyRx + clearX;
    const inFront = bodyFront + clearF;
    const inBack = bodyBack + clearB;
    const outRx = inRx + wall;
    const outFront = inFront + wall;
    const outBack = inBack + wall;

    const zLo = Math.floor(cz - outBack - 5);
    const zHi = Math.ceil(cz + outFront + 5);
    const xLo = Math.floor(-outRx - 1);
    const xHi = Math.ceil(outRx + 1);

    for (let z = zLo; z <= zHi; z += 1) {
      if (z < -14 || z > 14) continue;
      const dz = z + 0.5 - cz;
      for (let x = xLo; x <= xHi; x += 1) {
        const dx = x + 0.5;
        const ax = Math.abs(dx);
        const spineW = Math.max(0, 1 - (ax / 18.0) ** 2);
        const spineBackW = Math.max(0.65, 1 - (ax / 27.0) ** 2);
        const chestW = Math.max(0, 1 - (ax / 15.5) ** 2);
        const chestBackW = Math.max(0.62, 1 - (ax / 22.0) ** 2);

        const isMidBelly = y >= 99 && y <= 107;
        const bellyBoostF = y <= 115
          ? (isMidBelly ? 3.55 : (y <= 97 ? 1.50 : 2.35)) * spineW
          : (y <= 125 ? 1.55 * chestW : 0);
        const backBoostB = y <= 115
          ? (y <= 103 ? 2.55 : 2.15) * spineBackW
          : (y <= 132 ? 1.32 * chestBackW : (y <= 139 ? 0.85 * chestBackW : 0));

        const effInX = (y >= 98 && y <= 103 && dz < -4.0) ? inRx + 0.55 : inRx;
        const effOutX = effInX + wall;
        const effInF = inFront + bellyBoostF;
        const effOutF = outFront + bellyBoostF;
        const effInB = inBack + backBoostB;
        const effOutB = outBack + backBoostB;

        const rOutZ = dz >= 0 ? effOutF : effOutB;
        const rInZ = dz >= 0 ? effInF : effInB;
        const nzO = Math.abs(dz) / rOutZ;
        if (nzO > 1.0) continue;
        const nzI = Math.abs(dz) / rInZ;

        const qO = (ax / effOutX) ** torsoPow + nzO ** torsoPow;
        if (qO > 1.0) continue;
        const qI = (ax / effInX) ** torsoPow + nzI ** torsoPow;
        if (qI < 1.0) continue;

        // Pointed waistcoat front hem (front points drop to y = 90; sides/back cleanly end at y = 98)
        if (y <= 97 && dz < 4.0) continue;
        if (y <= 96 && ax > (y - 89) * 2.0 + 1.5) continue;
        // Center notch at tip of twin pointed front waistcoat hem
        if (y <= 93 && dz > 3.0 && ax < 1.8) continue;

        // Deep merchant V-neck front opening
        if (dz > 1.5 && y > 122 && ax < (y - 122) * 0.42) continue;
        // Open rear neck curve at shoulders
        if (y >= 142 && ax < 6.8 && dz > -6.5) continue;
        if (y >= 145 && dz > 1.5) continue;

        // Clean sleeveless waistcoat armholes & lateral arm channels (y = 98..145)
        if (y >= 116 && y <= 145) {
          const armArch = Math.max(0, 1 - Math.abs(y - 132) / 15);
          const zLoArm = -7.0 - armArch * 1.4;
          const zHiArm = 6.8 + armArch * 1.6;
          const maxChestSideX = y <= 122 ? 15.5 : (y >= 141 ? 13.6 : bodyRx - 2.6);
          if (ax > maxChestSideX && dz > zLoArm && dz < zHiArm) continue;
        }
        if (y >= 98 && y <= 115 && ax > 15.2 && dz > -6.5 && dz < 4.5) continue;

        const isLapelEdge = dz > 2.5 && y >= 122 && Math.abs(ax - (y - 122) * 0.42) <= 1.8;
        const isRearCinch = dz < -6.0 && y >= 107 && y <= 109 && ax <= 9.0;
        const isRearBuckle = isRearCinch && ax <= 1.6;
        const isSatinBack = dz < -1.5;
        const isBrassBtn = dz > 6.5 && y >= 99 && y <= 121 && (y % 4 === 1) && (Math.abs(ax - 2.9) <= 0.9);
        const isWeltPocket = dz > 6.0 && y >= 102 && y <= 103 && dx >= 5 && dx <= 11;
        const isWatchChain = dz > 7.0 && y >= 104 && y <= 111 && dx >= 2 && dx <= 9 &&
          Math.abs(y - (108 - Math.sin(((dx - 2) / 7) * Math.PI) * 3.2)) <= 0.85;

        let color;
        let material = 'fabric';
        if (isBrassBtn || isWatchChain || isRearBuckle) {
          color = woolWeaveTone(pal.brassBase, x, y, z, false);
          material = 'brass';
        } else if (isLapelEdge || isWeltPocket || y === 90 || y === 98 && isSatinBack) {
          color = woolWeaveTone(pal.pipeBase, x, y, z, false);
          material = 'silk';
        } else if (isSatinBack) {
          color = isRearCinch
            ? woolWeaveTone(pal.wool, x, y, z, true)
            : woolWeaveTone(pal.satin, x, y, z, false);
          material = 'silk';
        } else {
          color = woolWeaveTone(pal.wool, x, y, z, true);
          material = 'fabric';
        }
        add(x, y, z, color, material, bone);
      }
    }
  }

  // Group torso waistcoat cells by bone
  const grouped = new Map();
  for (const c of cells) {
    if (!grouped.has(c.bone)) grouped.set(c.bone, []);
    grouped.get(c.bone).push(c);
  }
  appendTailoredClerkSleeves(grouped, pal);

  const wearable = {
    id: VEST_ID,
    name: 'Trade Multibutton Clerk Vest',
    voxelSizeMeters: VOX_SIZE,
    hostSlot: 'upper_outfit',
    rigSchema: 'voxel_v3_wearable',
    cageId: 'body_cage_8head_v1',
    mountSlot: 'outer_top',
    layer: 2,
    occludesBodyRegions: [],
    wearableParts: [...grouped.entries()].map(([bone, voxels]) => ({ bone, voxels })),
  };
  return { wearable, pal, cells };
}

function packVestGrid(cells, lodLevel) {
  let x0 = Infinity, y0 = Infinity, z0 = Infinity;
  let x1 = -Infinity, y1 = -Infinity, z1 = -Infinity;
  for (const c of cells) {
    if (c.x < x0) x0 = c.x;
    if (c.y < y0) y0 = c.y;
    if (c.z < z0) z0 = c.z;
    if (c.x > x1) x1 = c.x;
    if (c.y > y1) y1 = c.y;
    if (c.z > z1) z1 = c.z;
  }
  const step = lodLevel >= 1 ? 2 : 1;
  const grid = new VoxelCraftGrid(
    Math.max(1, Math.ceil((x1 - x0 + 1) / step) + 2),
    Math.max(1, Math.ceil((y1 - y0 + 1) / step) + 2),
    Math.max(1, Math.ceil((z1 - z0 + 1) / step) + 2),
    { voxelSizeMeters: VOX_SIZE * step, materialKeys: VEST_MATS }
  );
  const idMap = { fabric: 1, silk: 2, brass: 3 };
  for (const c of cells) {
    grid.set(
      Math.floor((c.x - x0) / step) + 1,
      Math.floor((c.y - y0) / step) + 1,
      Math.floor((c.z - z0) / step) + 1,
      c.color,
      idMap[c.material] || 1
    );
  }
  return grid;
}

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const { wearable, pal, cells } = generateVestVoxels(o);
  if (o.mode === 'wearable') return wearable;

  const lodLevel = (o.lodLevel ?? o.lod ?? 0) >= 1 ? 1 : 0;
  const g = packVestGrid(cells, lodLevel);
  const handle = buildCraftAssetHandle(VEST_ID, g, {
    lodLevel,
    id: VEST_ID,
    entryId: VEST_ID,
    slot: 'upper_outfit',
    hostSlot: 'upper_outfit',
    mountSlots: ['outer_top'],
    layer: 2,
    shellOffsetMeters: CLEAR_M,
    clearanceM: CLEAR_M,
    optTier: 'G-OPT1',
    materialId: 'fabric',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VOX_SIZE },
  });
  return {
    ...handle,
    stats: { ...handle.stats, drawBatches: handle.stats?.drawCalls ?? VEST_MATS.length },
    wearable,
    grid: g,
    materialKeys: VEST_MATS,
    dyePalette: { primary: pal.primary, secondary: pal.secondary, accent: pal.accent, metal: pal.metal },
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VOX_SIZE },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: VOX_SIZE },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };

function appendTailoredClerkSleeves(buckets, pal) {
  const occupied = new Set();
  for (const list of buckets.values()) {
    for (const v of list) occupied.add(`${v.x},${v.y},${v.z}`);
  }
  const pushCell = (x, y, z, color, material, bone, region) => {
    const key = `${x},${y},${z}`;
    if (occupied.has(key)) return;
    occupied.add(key);
    if (!buckets.has(bone)) buckets.set(bone, []);
    buckets.get(bone).push({ x, y, z, color: color & 0xffffff, material, bone, region });
  };

  const torsoPow = 2.4;
  const armPow = 2.25;
  for (const sgn of [-1, 1]) {
    const side = sgn < 0 ? 'L' : 'R';
    const uaBone = `upperArm.${side}`;
    const faBone = `forearm.${side}`;
    const uaReg = `UPPER_ARM_${side}`;
    const faReg = `FOREARM_${side}`;

    // Crisp cream linen clerk shirt sleeves (y = 113..139) with sleeve garter band at y = 119..120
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
      const wall = 1.00;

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

          const isGarter = y === 119 || y === 120;
          const col = isGarter
            ? woolWeaveTone(pal.pipeBase, x, y, z, false)
            : woolWeaveTone(y % 5 === 0 ? pal.shirtShade : pal.shirt, x, y, z, false);
          pushCell(x, y, z, col, isGarter ? 'silk' : 'fabric', uaBone, uaReg);
        }
      }
    }

    // Rolled merchant clerk forearm cuffs (y = 104..112) with NPC anterior sweep & sleek rear taper
    for (let y = 104; y <= 112; y += 1) {
      const [, armCxR, armCz, armRx, armFront, armBack] = sampleRings(HERO_ARM_RINGS, y);
      const tLow = Math.max(0, (112 - y) / 8);
      const tHigh = 1 - tLow;
      const npcAntSweep = tLow * tLow * 1.15 + tLow * 0.95;
      const cx = armCxR * sgn;
      const cz = armCz;

      const isTurnedCuff = y <= 107;
      const inRxLatBase = armRx + (y >= 109 ? 2.38 : 1.95);
      const inRxLatRear = armRx + (y >= 109 ? 2.48 : 2.05);
      const inRxMed = armRx + 1.05;
      const inFront = armFront + (y >= 107 ? 2.12 : 1.75) + npcAntSweep;
      const inBackBase = armBack + 0.92 + tHigh * 0.85;
      const inBackOuter = armBack + 1.08 + tHigh * 1.12;
      const wall = isTurnedCuff ? 1.08 : 1.00;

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

          const isCufflink = isTurnedCuff && y === 105 && isOuter && Math.abs(dz) <= 1.2;
          const col = isCufflink
            ? woolWeaveTone(pal.brassBase, x, y, z, false)
            : isTurnedCuff
              ? woolWeaveTone(pal.cuff, x, y, z, false)
              : woolWeaveTone(pal.shirt, x, y, z, false);
          const mat = isCufflink ? 'brass' : 'fabric';
          pushCell(x, y, z, col, mat, faBone, faReg);
        }
      }
    }
  }
}
