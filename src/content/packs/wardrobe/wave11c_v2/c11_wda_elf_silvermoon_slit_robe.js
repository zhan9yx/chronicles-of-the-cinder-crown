/**
 * @file src/content/packs/wardrobe/wave11c_v2/c11_wda_elf_silvermoon_slit_robe.js
 * Wave-27E Hero Wearable v3 (outer_top, L3): Elf Silvermoon Slit Robe.
 * Ceremonial shin-grazing midnight-blue silk robe with tall standing mandarin collar,
 * brushed silver yoke, dramatic center-front walking slit, glowing cyan moon-rune
 * embroidery, crescent chest emblem, and wide flaring bell sleeves.
 * Zero three imports. Zero U+00B7. Zero emoji. Lazy build export.
 */

import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
} from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import {
  normalizeHexNumber,
  hexNumberToString,
} from '../../../../avatar/HumanoidBodyCage.js';

const ROBE_CODE = 'c11_wda_elf_silvermoon_slit_robe';
const MM10 = 0.01;
const CLEAR_M = 0.038;
const ROBE_MATS = Object.freeze(['silk', 'forged_metal', 'emissive_rune', 'fabric']);
const EXCLUDED_BODY = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: ROBE_CODE,
  entryId: ROBE_CODE,
  label: 'Elf Silvermoon Slit Robe',
  labelZh: '精灵银月绣纹长袍',
  hostSlot: 'upper_outfit',
  slot: 'upper_outfit',
  mountSlot: 'outer_top',
  mountSlots: Object.freeze(['outer_top']),
  layer: 3,
  layerToken: 'L3',
  rigSchema: 'voxel_v3_wearable',
  cageId: 'body_cage_8head_v1',
  shellOffsetMeters: CLEAR_M,
  clearanceM: CLEAR_M,
  optTier: 'G-OPT1',
  hasSplitSkirt: true,
  hasDynamicCloth: false,
  voxelSizeMeters: MM10,
  materialId: 'silk',
  occludesBodyRegions: Object.freeze([]),
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze([
    'spine', 'chest',
    'upperArm.L', 'upperArm.R', 'forearm.L', 'forearm.R',
  ]),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze(['CHEST', 'BACK', 'ABDOMEN', 'UPPER_ARM_L', 'UPPER_ARM_R', 'FOREARM_L', 'FOREARM_R']),
  preserveMask: EXCLUDED_BODY,
  declaredOpenings: Object.freeze(['neck_window', 'sleeve.L', 'sleeve.R', 'hem_open']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function lunarPalette(opts) {
  const s = opts?.dyePalette && typeof opts.dyePalette === 'object' ? opts.dyePalette : {};
  const navy = normalizeHexNumber(s.primary, 0x1d2b4f);
  const silver = normalizeHexNumber(s.metal, 0xcfdbe8);
  const moon = normalizeHexNumber(s.accent, 0x9ae4ff);
  return {
    primary: hexNumberToString(navy),
    secondary: hexNumberToString(silver),
    accent: hexNumberToString(moon),
    metal: hexNumberToString(silver),
    midnight: [0x1d2b4f, 0x15203c, 0x263864, 0x2f4578, 0x111a30],
    silverTrim: [0xcfdbe8, 0xb8c7d8, 0xe2ebf5, 0x9fb0c4],
    moonGlow: [0x9ae4ff, 0xc2f0ff, 0x6cc6ee, 0x7ad8f8],
    lining: [0x2a3348, 0x37425c, 0x1e2638],
  };
}

function weaveTone(ramp, x, y, z) {
  const k = Math.abs((Math.floor(x / 4) * 29 ^ Math.floor(y / 5) * 13 ^ Math.floor(z / 4) * 7));
  return ramp[k % ramp.length];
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
  [154, -1.8, 6.05, 4.8, 5.0],
]);

// Right-side (+X) reference HeroBody arm rings (cm): [y, cxR, cz, armRx, armFront, armBack]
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

function boneForRobe(_x, y) {
  if (y <= 115) return 'spine';
  return 'chest';
}

function regionForRobe(bone, z) {
  if (bone === 'spine') return 'ABDOMEN';
  return z >= -1 ? 'CHEST' : 'BACK';
}

function sculptRobeTorso(vMap, pal) {
  const add = (x, y, z, color, material, bone, region) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    vMap.set(`${ix},${iy},${iz}`, { x: ix, y: iy, z: iz, color, material, bone, region });
  };

  const torsoPow = 2.42;

  for (let y = 94; y <= 153; y += 1) {
    const [, cz, bodyRx, bodyFront, bodyBack] = sampleRings(HERO_TORSO_RINGS, y);
    const isCollar = y >= 146;
    const isYoke = y >= 138 && y <= 145;
    const isSash = y >= 100 && y <= 104;
    const isHem = y <= 96;
    const bone = boneForRobe(0, y);

    let clearX = 1.25;
    let clearF = 1.25;
    let clearB = 1.35;
    let wall = isSash ? 1.08 : 1.02;

    if (y <= 95) {
      clearX = 2.35;
      clearF = 1.40;
      clearB = 2.75;
    } else if (y <= 98) {
      clearX = 2.15;
      clearF = 1.40;
      clearB = 2.55;
    } else if (y <= 115) {
      clearX = 1.75;
      clearF = 1.55;
      clearB = 1.95;
    } else if (y <= 128) {
      clearX = 1.20;
      clearF = 1.25;
      clearB = 1.35;
    } else if (y <= 145) {
      clearX = 1.02;
      clearF = 1.05;
      clearB = 1.25;
    } else {
      // Standing silvermoon mandarin collar rising cleanly around sides & nape of neck
      clearX = 1.75;
      clearF = 1.40;
      clearB = 2.00;
      wall = 1.08;
    }

    const rxIn = isCollar ? Math.max(8.2, bodyRx + clearX) : bodyRx + clearX;
    const rxOut = rxIn + wall;
    const baseInF = bodyFront + clearF;
    const baseInB = bodyBack + clearB;

    const xLo = Math.floor(-rxOut - 1);
    const xHi = Math.ceil(rxOut + 1);

    for (let ix = xLo; ix <= xHi; ix += 1) {
      const dx = ix + 0.5;
      const ax = Math.abs(dx);
      const spineW = Math.max(0, 1 - (ax / 24.0) ** 2);
      const chestW = Math.max(0, 1 - (ax / 18.0) ** 2);

      const isMidBelly = y >= 99 && y <= 107;
      // Keep outer Z strictly within [-14..+14] (0.29m, +7.4% <= 8% of 0.27m baseline)
      const frontBoost = (y <= 115)
        ? (isMidBelly ? 3.55 : y >= 108 ? 2.2 : 1.5) * spineW
        : (y <= 125 ? 1.5 * chestW : 0);
      const backBoost = (y <= 115)
        ? (y <= 98 ? 2.65 : y <= 107 ? 2.45 : 2.35) * spineW
        : (y <= 129 ? 2.0 * chestW : y <= 138 ? 1.5 * chestW : 0);

      const inF = Math.min(13.40 - cz, baseInF + frontBoost);
      const outF = Math.min(14.42 - cz, inF + wall);
      const inB = Math.min(13.45 + cz, baseInB + backBoost);
      const outB = Math.min(14.42 + cz, inB + wall);

      const zLo = Math.floor(cz - outB - 1);
      const zHi = Math.ceil(cz + outF + 1);

      for (let iz = zLo; iz <= zHi; iz += 1) {
        const dz = iz + 0.5 - cz;
        const rInZ = dz >= 0 ? inF : inB;
        const rOutZ = dz >= 0 ? outF : outB;

        const nzO = Math.abs(dz) / rOutZ;
        if (nzO > 1.0) continue;
        const nzI = Math.abs(dz) / rInZ;
        if ((ax / rxOut) ** torsoPow + nzO ** torsoPow > 1.0) continue;
        if ((ax / rxIn) ** torsoPow + nzI ** torsoPow < 1.0) continue;

        // Open front notch on standing mandarin collar (clears chin/jaw across all 12 races)
        if (isCollar && dz > 1.6 && ax <= 6.8) continue;
        if (y === 145 && dz > 2.5 && ax <= 3.6) continue;
        // Clean curved armholes & lateral arm channels clearing arms across all 12 races
        if (y >= 116 && y <= 145) {
          const armArch = Math.max(0, 1 - Math.abs(y - 131) / 16);
          const zLoArm = -8.5 - armArch * 1.4;
          const zHiArm = 6.2 + armArch * 1.4;
          const maxSideX = y <= 122 ? 15.2 : (y >= 143 ? 13.8 : Math.min(16.2, bodyRx - 2.4));
          if (ax > maxSideX && dz > zLoArm && dz < zHiArm) continue;
        }
        if (y >= 94 && y <= 115 && ax > 15.2 && dz > -7.2 && dz < 3.6) continue;
        // Arched rear hem slit & tail-vent keyhole clearing lower pelvis back & Tiefling tail cleanly
        if (y <= 95 && dz < -6.0 && ax <= (y === 94 ? 13.0 : 10.5)) continue;
        if (y <= 98 && dz < -6.0 && ax <= 3.8) continue;
        // Subtle front walking-slit notch at lower hem (y = 94..95)
        if (y <= 95 && dz > 6.0 && ax <= 2.4) continue;

        const region = regionForRobe(bone, iz);
        let color = weaveTone(pal.midnight, ix, y, iz);
        let mat = 'silk';

        const crescent = dz > inF - 1.0 && y >= 126 && y <= 135 && Math.abs(Math.hypot(dx, y - 130.5) - 3.6) <= 1.0 && dx <= 1.2;

        if (isCollar && y >= 151) {
          color = weaveTone(pal.moonGlow, ix, y, iz);
          mat = 'emissive_rune';
        } else if (isCollar || isYoke) {
          color = weaveTone(pal.silverTrim, ix, y, iz);
          mat = 'forged_metal';
        } else if (isSash) {
          color = dz > inF - 1.2 && ax <= 2.6 ? weaveTone(pal.moonGlow, ix, y, iz) : weaveTone(pal.silverTrim, ix, y, iz);
          mat = dz > inF - 1.2 && ax <= 2.6 ? 'emissive_rune' : 'forged_metal';
        } else if (crescent) {
          color = weaveTone(pal.moonGlow, ix, y, iz);
          mat = 'emissive_rune';
        } else if (isHem || (dz > inF - 1.2 && ax <= 1.2 && y > 96)) {
          color = weaveTone(pal.silverTrim, ix, y, iz);
          mat = 'forged_metal';
        } else if (dz < -inB + 1.4 && y >= 94 && y <= 98 && ax <= 4.2) {
          color = weaveTone(pal.lining, ix, y, iz);
          mat = 'fabric';
        }

        add(ix, y, iz, color, mat, bone, region);
      }
    }
  }
}

function sculptBellSleeves(vMap, pal) {
  const add = (x, y, z, color, material, bone, region) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    vMap.set(`${ix},${iy},${iz}`, { x: ix, y: iy, z: iz, color, material, bone, region });
  };

  const armPow = 2.25;
  const torsoPow = 2.42;

  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    const upBone = `upperArm.${side}`;
    const faBone = `forearm.${side}`;
    const upReg = `UPPER_ARM_${side}`;
    const faReg = `FOREARM_${side}`;

    // Upper-arm tailored bell sleeve (y = 112..140) with brushed silver shoulder cap seam
    for (let y = 112; y <= 140; y += 1) {
      const [, armCxR, armCz, armRx, armFront, armBack] = sampleRings(HERO_ARM_RINGS, y);
      const [, torsoCz, torsoRx, torsoFront, torsoBack] = sampleRings(HERO_TORSO_RINGS, y);
      const cx = armCxR * s;
      const cz = armCz;
      const drop = (140 - y) / 28;

      const elbowEase = y <= 122 ? (123 - y) * 0.16 : 0;
      const inRxLatBase = armRx + 2.2 + drop * 1.4 + elbowEase * 0.35;
      const inRxLatRear = armRx + 2.4 + drop * 1.4 + elbowEase;
      const inRxMed = armRx + 1.25;
      const inFront = armFront + 1.30 + drop * 0.4;
      const inBackBase = armBack + 1.90 + drop * 0.4;
      const inBackOuter = armBack + 2.25 + drop * 0.5 + elbowEase * 0.45;
      const wall = 1.12;

      const maxX = Math.max(inRxLatRear, inRxMed) + wall;
      const maxB = inBackOuter + wall;
      const xLo = Math.floor(cx - maxX - 1);
      const xHi = Math.ceil(cx + maxX + 1);
      const zLo = Math.floor(cz - maxB - 1);
      const zHi = Math.ceil(cz + inFront + wall + 1);

      for (let iz = zLo; iz <= zHi; iz += 1) {
        const dz = iz + 0.5 - cz;
        const isRear = dz < 0;
        for (let ix = xLo; ix <= xHi; ix += 1) {
          const dx = ix + 0.5 - cx;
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

          // Keep medial sleeve clear of ribcage/axilla across all 12 races (0 inward push)
          const worldAbsX = Math.abs(ix + 0.5);
          const torsoDz = iz + 0.5 - torsoCz;
          const torsoRz = torsoDz >= 0 ? torsoFront : torsoBack;
          if ((worldAbsX / (torsoRx + 2.6)) ** torsoPow + (Math.abs(torsoDz) / (torsoRz + 2.4)) ** torsoPow < 1.0) continue;
          if (dx * s < -armRx * 0.35 && worldAbsX < 22.6) continue;
          if (worldAbsX < torsoRx + 2.3 && Math.abs(torsoDz) < torsoRz + 1.6) continue;

          const isYokeCap = y >= 137;
          const color = isYokeCap ? weaveTone(pal.silverTrim, ix, y, iz) : weaveTone(pal.midnight, ix, y, iz);
          const mat = isYokeCap ? 'forged_metal' : 'silk';
          add(ix, y, iz, color, mat, upBone, upReg);
        }
      }
    }

    // Flaring bell-sleeve forearm & glowing silvermoon rune cuff (y = 102..111)
    // Progressive anterior sweep clears flexed standalone NPC forearms at 0mm push while
    // preserving the wide ceremonial bell silhouette (~0.78m span, sizeZ <= 0.29m).
    for (let y = 102; y <= 111; y += 1) {
      const [, armCxR, armCz, armRx, armFront, armBack] = sampleRings(HERO_ARM_RINGS, y);
      const tLow = (111 - y) / 9;
      const cx = (armCxR + tLow * 0.9) * s;
      const cz = armCz + tLow * 1.2;

      const isSilverEdge = y <= 103;
      const isRuneBand = y === 105 || y === 106;
      const bellFlare = tLow * 2.4;
      const npcAntSweep = tLow * tLow * 1.2 + tLow * 1.4;

      const inRxLatBase = armRx + 3.0 + bellFlare;
      const inRxLatRear = armRx + 3.1 + bellFlare;
      const inRxMed = armRx + 2.0;
      const inFront = armFront + 2.3 + npcAntSweep;
      const inBackBase = armBack + 2.2 + bellFlare * 0.30;
      const inBackOuter = armBack + 2.5 + bellFlare * 0.35;
      const wall = isSilverEdge ? 1.15 : 1.08;

      const maxX = Math.max(inRxLatRear, inRxMed) + wall;
      const maxB = inBackOuter + wall;
      const xLo = Math.floor(cx - maxX - 1);
      const xHi = Math.ceil(cx + maxX + 1);
      const zLo = Math.floor(cz - maxB - 1);
      const zHi = Math.ceil(cz + inFront + wall + 1);

      for (let iz = zLo; iz <= zHi; iz += 1) {
        const dz = iz + 0.5 - cz;
        const isRear = dz < 0;
        for (let ix = xLo; ix <= xHi; ix += 1) {
          const dx = ix + 0.5 - cx;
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

          // Strictly clear medial pelvis/abdomen on compact races (halfling/gnome)
          if (Math.abs(ix + 0.5) < 23.5) continue;

          let color = weaveTone(pal.midnight, ix, y, iz);
          let mat = 'silk';
          if (isSilverEdge) {
            color = weaveTone(pal.silverTrim, ix, y, iz);
            mat = 'forged_metal';
          } else if (isRuneBand) {
            color = weaveTone(pal.moonGlow, ix, y, iz);
            mat = 'emissive_rune';
          }
          add(ix, y, iz, color, mat, faBone, faReg);
        }
      }
    }
  }
}

function assembleWearable(voxels) {
  const grouped = new Map();
  for (const v of voxels) {
    if (!grouped.has(v.bone)) grouped.set(v.bone, []);
    grouped.get(v.bone).push(v);
  }
  return {
    id: ROBE_CODE,
    name: ROBE_CODE,
    voxelSizeMeters: MM10,
    hostSlot: 'upper_outfit',
    rigSchema: 'voxel_v3_wearable',
    cageId: 'body_cage_8head_v1',
    mountSlot: 'outer_top',
    layer: 3,
    occludesBodyRegions: [],
    wearableParts: [...grouped.entries()].map(([bone, list]) => ({ bone, voxels: list })),
  };
}

function gridFromVoxels(voxels, lodLevel) {
  const stride = lodLevel >= 1 ? 2 : 1;
  let loX = Infinity, hiX = -Infinity, loY = Infinity, hiY = -Infinity, loZ = Infinity, hiZ = -Infinity;
  for (const v of voxels) {
    if (v.x < loX) loX = v.x; if (v.x > hiX) hiX = v.x;
    if (v.y < loY) loY = v.y; if (v.y > hiY) hiY = v.y;
    if (v.z < loZ) loZ = v.z; if (v.z > hiZ) hiZ = v.z;
  }
  const g = new VoxelCraftGrid(
    Math.max(4, Math.ceil((hiX - loX + 1) / stride) + 2),
    Math.max(4, Math.ceil((hiY - loY + 1) / stride) + 2),
    Math.max(4, Math.ceil((hiZ - loZ + 1) / stride) + 2),
    { voxelSizeMeters: MM10 * stride, materialKeys: ROBE_MATS },
  );
  const mMap = { silk: 1, forged_metal: 2, emissive_rune: 3, fabric: 4 };
  for (const v of voxels) {
    g.set(
      Math.floor((v.x - loX) / stride) + 1,
      Math.floor((v.y - loY) / stride) + 1,
      Math.floor((v.z - loZ) / stride) + 1,
      v.color,
      mMap[v.material] || 1,
    );
  }
  return g;
}

export function build(options = {}) {
  const cfg = options && typeof options === 'object' ? options : {};
  const pal = lunarPalette(cfg);
  const vMap = new Map();
  sculptRobeTorso(vMap, pal);
  sculptBellSleeves(vMap, pal);
  const voxels = Array.from(vMap.values());
  const wearable = assembleWearable(voxels);
  if (cfg.mode === 'wearable') return wearable;

  const lodLevel = cfg.lodLevel >= 1 || cfg.lod === 1 ? 1 : 0;
  const grid = gridFromVoxels(voxels, lodLevel);
  const handle = buildCraftAssetHandle(ROBE_CODE, grid, {
    lodLevel,
    id: ROBE_CODE,
    entryId: ROBE_CODE,
    slot: 'upper_outfit',
    hostSlot: 'upper_outfit',
    mountSlots: ['outer_top'],
    layer: 3,
    shellOffsetMeters: CLEAR_M,
    clearanceM: CLEAR_M,
    optTier: 'G-OPT1',
    materialId: 'silk',
    garmentMeta: { ...ASSET_ENTRY },
  });
  const stats = { ...handle.stats, drawBatches: Math.max(1, handle.stats?.drawCalls || 1) };
  return {
    ...handle,
    stats,
    wearable,
    grid,
    materialKeys: ROBE_MATS,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY },
    meta: { ...ASSET_ENTRY },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
