/**
 * @file src/content/packs/wardrobe/wave11c_v2/c11_wda_horc_lumberjack_flannel.js
 * Wave-27E Hero Wearable v3 (L2, outer_top): Half-Orc Lumberjack Flannel Shirt.
 * Crimson-and-charcoal buffalo-check woodcutter shirt with turned-down collar, chest pockets, and rolled cuffs.
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const FLANNEL_ID = 'c11_wda_horc_lumberjack_flannel';
const SIZE_M = 0.01;
const MAT_KEYS = Object.freeze(['fabric', 'iron', 'timber']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: FLANNEL_ID,
  entryId: FLANNEL_ID,
  label: 'Lumberjack Check Flannel Shirt',
  labelZh: '伐木工红黑格纹衬衣',
  hostSlot: 'upper_outfit',
  slot: 'upper_outfit',
  mountSlot: 'outer_top',
  mountSlots: Object.freeze(['outer_top']),
  layer: 2,
  layerToken: 'L2',
  shellOffsetMeters: 0.022,
  clearanceM: 0.022,
  optTier: 'G-OPT1',
  hasSplitSkirt: false,
  hasDynamicCloth: false,
  voxelSizeMeters: SIZE_M,
  rigSchema: 'voxel_v3_wearable',
  cageId: 'body_cage_8head_v1',
  materialId: 'fabric',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['spine', 'chest', 'upperArm.L', 'upperArm.R', 'forearm.L', 'forearm.R']),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze(['CHEST', 'BACK', 'ABDOMEN', 'UPPER_ARM_L', 'UPPER_ARM_R', 'FOREARM_L', 'FOREARM_R']),
  preserveMask: Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']),
  declaredOpenings: Object.freeze(['neck_window', 'sleeve.L', 'sleeve.R', 'waist_open']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'metal', 'accent']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/wardrobe/civilian_wardrobe_17race_a/mastercraftPart2.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function offsetHex(base, delta) {
  const rr = Math.min(255, Math.max(0, ((base >> 16) & 255) + delta));
  const gg = Math.min(255, Math.max(0, ((base >> 8) & 255) + delta));
  const bb = Math.min(255, Math.max(0, (base & 255) + delta));
  return (rr << 16) | (gg << 8) | bb;
}

function plaidColor(x, y, z, crimson, charcoal, blend) {
  const gx = Math.floor((x + 40) / 4) & 1;
  const gy = Math.floor(y / 4) & 1;
  const weave = ((Math.floor(x / 2) + Math.floor(y / 2) + Math.floor(z / 2)) & 1) ? 7 : -7;
  if (gx && gy) return offsetHex(charcoal, weave);
  if (gx || gy) return offsetHex(blend, weave);
  return offsetHex(crimson, weave);
}

// Reference HeroBody torso rings (cm): [y, cz, bodyRx, bodyFront, bodyBack]
const HERO_TORSO_RINGS = Object.freeze([
  [89, 0.0, 15.9, 8.4, 9.7],
  [94, -0.1, 17.1, 8.9, 10.0],
  [99, -0.5, 15.4, 9.0, 8.7],
  [104, -0.6, 14.1, 8.6, 7.8],
  [110, -1.0, 14.7, 9.4, 8.1],
  [117, -1.3, 16.5, 10.4, 8.5],
  [126, -1.4, 18.7, 12.1, 9.5],
  [134, -1.5, 19.2, 12.0, 10.0],
  [140, -1.2, 18.6, 10.7, 9.1],
  [144, -1.3, 16.05, 8.8, 7.9],
  [147, -1.5, 10.3, 6.9, 6.0],
  [150, -1.8, 6.05, 4.8, 5.0],
]);

// Right-side (+X) reference HeroBody arm rings (cm): [y, cxR, cz, armRx, armFront, armBack]
const HERO_ARM_RINGS = Object.freeze([
  [103, 28.9, 1.4, 3.4, 3.8, 3.7],
  [108, 27.7, -0.3, 4.2, 5.0, 4.4],
  [112, 26.7, -1.4, 4.1, 4.7, 4.7],
  [120, 25.0, -2.1, 4.5, 5.1, 5.3],
  [129, 23.1, -1.9, 5.1, 6.7, 5.5],
  [136, 20.9, -1.3, 5.9, 6.5, 6.3],
  [141, 19.5, -1.1, 5.2, 5.9, 5.6],
]);

function sampleRings(rings, y) {
  const cy = y + 0.5;
  if (cy <= rings[0][0]) return rings[0];
  if (cy >= rings[rings.length - 1][0]) return rings[rings.length - 1];
  for (let i = 1; i < rings.length; i += 1) {
    const b = rings[i];
    if (cy <= b[0]) {
      const a = rings[i - 1];
      const t = (cy - a[0]) / Math.max(1e-6, b[0] - a[0]);
      return a.map((v, idx) => (idx === 0 ? cy : v + (b[idx] - v) * t));
    }
  }
  return rings[rings.length - 1];
}

function synthesizeFlannel(pal) {
  const store = new Map();
  const write = (x, y, z, color, material, bone, region) => {
    store.set(`${x},${y},${z}`, { x, y, z, color, material, bone, region });
  };

  const torsoPow = 2.42;
  const armPow = 2.25;

  // Tailored buffalo-check flannel shirt torso (y=92..147) with curved shirttail hem & turned-down collar
  for (let y = 92; y <= 147; y += 1) {
    const [, cz, bodyRx, bodyFront, bodyBack] = sampleRings(HERO_TORSO_RINGS, y);
    const isCollarBand = y >= 146;
    const bone = y <= 115 ? 'spine' : 'chest';

    let clearX = 1.15;
    let clearF = 1.25;
    let clearB = 1.30;
    const wall = 1.04;

    if (y <= 95) {
      clearX = 2.15;
      clearF = 1.45;
      clearB = 2.55;
    } else if (y <= 98) {
      clearX = 1.85;
      clearF = 1.40;
      clearB = 2.25;
    } else if (y <= 115) {
      clearX = 1.68;
      clearF = 1.55;
      clearB = 1.65;
    } else if (y <= 128) {
      clearX = 1.12;
      clearF = 1.28;
      clearB = 1.35;
    } else if (y <= 145) {
      clearX = 1.02;
      clearF = 1.05;
      clearB = 1.20;
    } else {
      clearX = 1.80;
      clearF = 1.35;
      clearB = 1.95;
    }

    const rxIn = isCollarBand ? Math.max(8.2, bodyRx + clearX) : bodyRx + clearX;
    const rxOut = rxIn + wall;
    const baseInF = bodyFront + clearF;
    const baseInB = bodyBack + clearB;

    for (let x = Math.floor(-rxOut - 1); x <= Math.ceil(rxOut + 1); x += 1) {
      const dx = x + 0.5;
      const ax = Math.abs(dx);
      const spineW = Math.max(0, 1 - (ax / 21.5) ** 2);
      const chestW = Math.max(0, 1 - (ax / 17.5) ** 2);

      const isMidBelly = y >= 99 && y <= 107;
      const frontBoost = (y <= 115)
        ? (isMidBelly ? 3.5 : y >= 108 ? 2.45 : 1.6) * spineW
        : (y <= 125 ? 1.5 * chestW : 0);
      const backBoost = (y <= 115)
        ? (y <= 98 ? 2.5 : y <= 107 ? 2.6 : 2.35) * spineW
        : (y <= 129 ? 2.0 * chestW : y <= 138 ? 1.5 * chestW : 0);

      const inF = baseInF + frontBoost;
      const outF = inF + wall;
      const inB = baseInB + backBoost;
      const outB = inB + wall;

      for (let z = Math.floor(cz - outB - 1); z <= Math.ceil(cz + outF + 1); z += 1) {
        const dz = z + 0.5 - cz;
        const isFront = dz >= 0;
        const rInZ = isFront ? inF : inB;
        const rOutZ = isFront ? outF : outB;

        const nzO = Math.abs(dz) / rOutZ;
        if (nzO > 1.0) continue;
        const nzI = Math.abs(dz) / rInZ;
        if ((ax / rxOut) ** torsoPow + nzO ** torsoPow > 1.0) continue;
        if ((ax / rxIn) ** torsoPow + nzI ** torsoPow < 1.0) continue;

        // Curved woodcutter shirttail hem (y=92..95): rounded front apron tail clearing swinging thighs
        // and open arched back clearing lower pelvis/Tiefling tail at 0mm push.
        if (y <= 93 && (!isFront || ax > 7.5)) continue;
        if (y >= 94 && y <= 95 && !isFront && ax <= (y === 94 ? 13.0 : 10.0)) continue;
        if (y <= 98 && !isFront && dz < -6.0 && ax <= 3.6) continue;
        // Open front collar notch clearing neck/chin across all 12 races
        if (isCollarBand && dz > 1.5 && ax <= 6.8) continue;
        if (y >= 141 && ax < 7.2 && z > -8 && z < 4) continue;
        if (y >= 139 && y <= 145 && isFront && ax < 2.2 + (y - 139) * 0.45) continue;
        // Clean armholes & lateral waist arm channels clearing all 12 races + 4 poses
        if (y >= 116 && y <= 145) {
          const armArch = Math.max(0, 1 - Math.abs(y - 131) / 16);
          const zLoArm = -8.5 - armArch * 1.4;
          const zHiArm = 7.0 + armArch * 1.5;
          const maxSideX = y <= 122 ? 15.2 : (y >= 143 ? 13.8 : Math.min(16.2, bodyRx - 2.4));
          if (ax > maxSideX && dz > zLoArm && dz < zHiArm) continue;
        }
        if (y >= 92 && y <= 115 && ax > 15.2 && dz > -7.2 && dz < 3.6) continue;

        const region = isFront ? (bone === 'spine' ? 'ABDOMEN' : 'CHEST') : 'BACK';
        const isCollar = isCollarBand || (y >= 142 && ax <= 9.5);
        const isPlacket = isFront && y <= 138 && y >= 92 && ax <= 1.3;
        const isButton = isPlacket && (y % 7 === 0) && ax <= 0.7;
        const isPocketFlap = isFront && y >= 128 && y <= 133 && Math.abs(ax - 7.5) <= 2.8;
        const isPocketBtn = isFront && y === 131 && Math.abs(ax - 7.5) <= 0.7;

        if (isButton || isPocketBtn) {
          write(x, y, z, offsetHex(pal.iron, (y & 2) ? 8 : -6), 'iron', bone, region);
        } else if (isCollar) {
          write(x, y, z, offsetHex(pal.charcoal, ((x + y) & 2) ? 8 : -4), 'fabric', bone, region);
        } else if (isPocketFlap) {
          const trim = y === 133 ? pal.charcoal : pal.crimson;
          write(x, y, z, offsetHex(trim, ((x + z) & 2) ? 5 : -8), 'fabric', bone, region);
        } else if (isPlacket) {
          write(x, y, z, offsetHex(pal.timber, ((y / 3) & 1) ? 8 : -8), 'timber', bone, region);
        } else {
          write(x, y, z, plaidColor(x, y, z, pal.crimson, pal.charcoal, pal.blend), 'fabric', bone, region);
        }
      }
    }
  }

  // Tailored buffalo-check flannel sleeves (upperArm y=113..139, rolled forearm cuffs y=104..112)
  for (const s of [-1, 1]) {
    const tag = s < 0 ? 'L' : 'R';
    const upBone = `upperArm.${tag}`;
    const faBone = `forearm.${tag}`;
    const upReg = `UPPER_ARM_${tag}`;
    const faReg = `FOREARM_${tag}`;

    for (let y = 113; y <= 139; y += 1) {
      const [, armCxR, armCz, armRx, armFront, armBack] = sampleRings(HERO_ARM_RINGS, y);
      const [, torsoCz, torsoRx, torsoFront, torsoBack] = sampleRings(HERO_TORSO_RINGS, y);
      const cx = armCxR * s;
      const cz = armCz;

      const elbowEase = y <= 122 ? (123 - y) * 0.14 : 0;
      const midArmEase = (y >= 124 && y <= 132) ? 0.35 : 0;
      const inRxLatBase = armRx + 1.85 + elbowEase * 0.35;
      const inRxLatRear = armRx + 2.02 + elbowEase + midArmEase;
      const inRxMed = armRx + 1.00;
      const inFront = armFront + 0.90;
      const inBackBase = armBack + 1.65;
      const inBackOuter = armBack + 2.00 + elbowEase * 0.45 + midArmEase * 0.5;
      const wall = 1.02;

      const maxX = Math.max(inRxLatRear, inRxMed) + wall;
      const maxB = inBackOuter + wall;
      for (let z = Math.floor(cz - maxB - 1); z <= Math.ceil(cz + inFront + wall + 1); z += 1) {
        const dz = z + 0.5 - cz;
        const isRear = dz < 0;
        for (let x = Math.floor(cx - maxX - 1); x <= Math.ceil(cx + maxX + 1); x += 1) {
          const dx = x + 0.5 - cx;
          const isOuter = dx * s >= 0;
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
          if (dx * s < -armRx * 0.35 && worldAbsX < 22.6) continue;
          if (worldAbsX < torsoRx + 2.3 && Math.abs(torsoDz) < torsoRz + 1.6) continue;

          write(x, y, z, plaidColor(x, y, z, pal.crimson, pal.charcoal, pal.blend), 'fabric', upBone, upReg);
        }
      }
    }

    // Rolled flannel forearm cuffs (y=104..112) with clean anterior sweep & medial pelvis clearance
    for (let y = 104; y <= 112; y += 1) {
      const [, armCxR, armCz, armRx, armFront, armBack] = sampleRings(HERO_ARM_RINGS, y);
      const tLow = (112 - y) / 8;
      const elbowTop = y >= 110 ? 0.65 : 0;
      const cx = (armCxR + tLow * 0.35) * s;
      const cz = armCz + tLow * 1.0;

      const rolledCuff = y <= 107;
      const npcAntSweep = tLow * tLow * 1.0 + tLow * 1.2;
      const inRxLatBase = armRx + 1.95 + elbowTop + (rolledCuff ? 0.45 : 0.15);
      const inRxLatRear = armRx + 2.15 + elbowTop + (rolledCuff ? 0.45 : 0.15);
      const inRxMed = armRx + 1.25;
      const inFront = armFront + 1.25 + elbowTop * 0.9 + npcAntSweep;
      const inBackBase = armBack + 1.80;
      const inBackOuter = armBack + 2.05;
      const wall = rolledCuff ? 1.12 : 1.02;

      const maxX = Math.max(inRxLatRear, inRxMed) + wall;
      const maxB = inBackOuter + wall;
      for (let z = Math.floor(cz - maxB - 1); z <= Math.ceil(cz + inFront + wall + 1); z += 1) {
        const dz = z + 0.5 - cz;
        const isRear = dz < 0;
        for (let x = Math.floor(cx - maxX - 1); x <= Math.ceil(cx + maxX + 1); x += 1) {
          const dx = x + 0.5 - cx;
          const isOuter = dx * s >= 0;
          const rInX = isOuter ? (isRear ? inRxLatRear : inRxLatBase) : inRxMed;
          const rOutX = rInX + wall;
          const rInZ = isRear ? (isOuter ? inBackOuter : inBackBase) : inFront;
          const rOutZ = rInZ + wall;

          const nzO = Math.abs(dz) / rOutZ;
          if (nzO > 1.0) continue;
          const nzI = Math.abs(dz) / rInZ;
          if ((Math.abs(dx) / rOutX) ** armPow + nzO ** armPow > 1.0) continue;
          if ((Math.abs(dx) / rInX) ** armPow + nzI ** armPow < 1.0) continue;
          if (Math.abs(x + 0.5) < 23.5) continue;

          const col = rolledCuff
            ? offsetHex(y <= 105 ? pal.charcoal : pal.crimson, ((x + z) & 2) ? 8 : -8)
            : plaidColor(x, y, z, pal.crimson, pal.charcoal, pal.blend);
          write(x, y, z, col, 'fabric', faBone, faReg);
        }
      }
    }
  }

  return Array.from(store.values());
}

function toWearableParts(voxels) {
  const groups = new Map();
  for (const v of voxels) {
    let g = groups.get(v.bone);
    if (!g) {
      g = [];
      groups.set(v.bone, g);
    }
    g.push(v);
  }
  return [...groups.entries()].map(([bone, vox]) => ({ bone, voxels: vox }));
}

function buildLodGrid(voxels, decimated) {
  const stride = decimated ? 2 : 1;
  let minX = 9999, maxX = -9999, minY = 9999, maxY = -9999, minZ = 9999, maxZ = -9999;
  for (const v of voxels) {
    if (v.x < minX) minX = v.x; if (v.x > maxX) maxX = v.x;
    if (v.y < minY) minY = v.y; if (v.y > maxY) maxY = v.y;
    if (v.z < minZ) minZ = v.z; if (v.z > maxZ) maxZ = v.z;
  }
  const g = new VoxelCraftGrid(
    Math.max(1, Math.ceil((maxX - minX + 1) / stride)),
    Math.max(1, Math.ceil((maxY - minY + 1) / stride)),
    Math.max(1, Math.ceil((maxZ - minZ + 1) / stride)),
    { voxelSizeMeters: SIZE_M * stride, materialKeys: MAT_KEYS },
  );
  for (const v of voxels) {
    g.set(
      Math.floor((v.x - minX) / stride),
      Math.floor((v.y - minY) / stride),
      Math.floor((v.z - minZ) / stride),
      v.color,
      MAT_KEYS.indexOf(v.material) + 1,
    );
  }
  return g;
}

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const dp = o.dyePalette && typeof o.dyePalette === 'object' ? o.dyePalette : {};
  const crimson = normalizeHexNumber(dp.primary, 0xa62624);
  const charcoal = normalizeHexNumber(dp.secondary, 0x2a272a);
  const blend = 0x5c1d1f;
  const iron = normalizeHexNumber(dp.metal, 0x676f7b);
  const timber = 0x684830;

  const voxels = synthesizeFlannel({ crimson, charcoal, blend, iron, timber });
  const wearable = {
    id: FLANNEL_ID,
    name: FLANNEL_ID,
    voxelSizeMeters: SIZE_M,
    hostSlot: 'upper_outfit',
    rigSchema: 'voxel_v3_wearable',
    cageId: 'body_cage_8head_v1',
    mountSlot: 'outer_top',
    layer: 2,
    occludesBodyRegions: [],
    wearableParts: toWearableParts(voxels),
  };

  if (o.mode === 'wearable') {
    return wearable;
  }

  const lodLevel = o.lodLevel >= 1 || o.lod >= 1 ? 1 : 0;
  const grid = buildLodGrid(voxels, lodLevel >= 1);
  const dyePalette = {
    primary: hexNumberToString(crimson),
    secondary: hexNumberToString(charcoal),
    metal: hexNumberToString(iron),
    accent: hexNumberToString(timber),
  };
  const meta = { ...ASSET_ENTRY, voxelSizeMeters: SIZE_M };
  const handle = buildCraftAssetHandle(FLANNEL_ID, grid, {
    lodLevel,
    id: FLANNEL_ID,
    entryId: FLANNEL_ID,
    slot: 'upper_outfit',
    hostSlot: 'upper_outfit',
    mountSlots: ['outer_top'],
    layer: 2,
    shellOffsetMeters: 0.022,
    clearanceM: 0.022,
    optTier: 'G-OPT1',
    materialId: 'fabric',
    garmentMeta: meta,
  });

  return {
    ...handle,
    stats: { ...handle.stats, drawBatches: handle.stats?.drawCalls ?? MAT_KEYS.length },
    wearable,
    grid,
    materialKeys: MAT_KEYS,
    dyePalette,
    garmentMeta: meta,
    meta,
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
