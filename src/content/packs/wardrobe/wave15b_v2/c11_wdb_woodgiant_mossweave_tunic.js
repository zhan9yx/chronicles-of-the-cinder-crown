/**
 * @file src/content/packs/wardrobe/wave15b_v2/c11_wdb_woodgiant_mossweave_tunic.js
 * Wave-27E Hero Wearable V3 (upper_outfit / outer_top, L2): Woodgiant Mossweave Tunic.
 * Sleeveless forest-moss and cedar-bark tunic with serrated hanging foliage leaf hem,
 * twisted diagonal vine sash with silk blossoms, bark rib plates, and leaf shoulder mantles.
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const MOSS_ID = 'c11_wdb_woodgiant_mossweave_tunic';
const U = 0.01;
const MOSS_MATS = Object.freeze(['fabric', 'timber', 'foliage', 'silk']);
const MOSS_BONES = Object.freeze(['spine', 'chest', 'upperArm.L', 'upperArm.R', 'forearm.L', 'forearm.R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: MOSS_ID,
  entryId: MOSS_ID,
  label: 'Woodgiant Mossweave Tunic',
  labelZh: '林巨苔织长衣',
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
  voxelSizeMeters: U,
  materialId: 'fabric',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: MOSS_BONES,
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze(['CHEST', 'BACK', 'ABDOMEN', 'UPPER_ARM_L', 'UPPER_ARM_R', 'FOREARM_L', 'FOREARM_R']),
  preserveMask: Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']),
  occludesBodyRegions: Object.freeze([]),
  declaredOpenings: Object.freeze(['neck', 'armhole.L', 'armhole.R', 'hem']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/wardrobe/civilian_wardrobe_17race_b/mastercraftPart2.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function adjustTone(rgb, f) {
  const r = Math.min(255, Math.max(0, Math.round(((rgb >> 16) & 255) * f)));
  const g = Math.min(255, Math.max(0, Math.round(((rgb >> 8) & 255) * f)));
  const b = Math.min(255, Math.max(0, Math.round((rgb & 255) * f)));
  return (r << 16) | (g << 8) | b;
}

function barkShade(x, y, z) {
  const k = Math.abs(Math.floor(x / 3) * 13 + Math.floor(y / 3) * 29 + Math.floor(z / 2) * 7) % 5;
  return 0.86 + k * 0.07;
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

function buildMossVoxels(moss, lichen, bark, bloom) {
  const mossDeep = adjustTone(moss, 0.72);
  const cxAnchor = -0.5;
  const czAnchor = -1.0;
  const dict = new Map();

  const record = (x, y, z, col, material, bone, region) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (iy < 0) return;
    dict.set(`${ix},${iy},${iz}`, {
      x: ix,
      y: iy,
      z: iz,
      color: adjustTone(col, barkShade(ix, iy, iz)),
      material,
      bone,
      region,
    });
  };

  const torsoPow = 2.42;
  const armPow = 2.25;

  // Tailored mossweave tunic bodice (y=94..145) with vine sash, bark rib plates & serrated leaf hem
  for (let y = 94; y <= 145; y += 1) {
    const [, cz, bodyRx, bodyFront, bodyBack] = sampleRings(HERO_TORSO_RINGS, y);
    const isSkirt = y <= 101;
    const isBelt = y >= 102 && y <= 106;
    const bone = y <= 115 ? 'spine' : 'chest';

    let clearX = 1.15;
    let clearF = 1.25;
    let clearB = 1.30;
    const wall = isBelt ? 1.15 : 1.04;

    if (y <= 95) {
      clearX = 2.15;
      clearF = 1.40;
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
    } else {
      clearX = 1.02;
      clearF = 1.05;
      clearB = 1.20;
    }

    const rxIn = bodyRx + clearX;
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
        ? (isMidBelly ? 3.5 : y >= 108 ? 2.45 : 1.5) * spineW
        : (y <= 125 ? 1.5 * chestW : 0);
      const backBoost = (y <= 115)
        ? (y <= 98 ? 2.4 : y <= 107 ? 2.6 : 2.35) * spineW
        : (y <= 129 ? 2.0 * chestW : y <= 138 ? 1.5 * chestW : 0);

      const inF = baseInF + frontBoost;
      const outF = inF + wall;
      const inB = baseInB + backBoost;
      const outB = inB + wall;

      for (let z = Math.floor(cz - outB - 1); z <= Math.ceil(cz + outF + 1); z += 1) {
        const dz = z + 0.5 - cz;
        const rInZ = dz >= 0 ? inF : inB;
        const rOutZ = dz >= 0 ? outF : outB;

        const nzO = Math.abs(dz) / rOutZ;
        if (nzO > 1.0) continue;
        const nzI = Math.abs(dz) / rInZ;
        if ((ax / rxOut) ** torsoPow + nzO ** torsoPow > 1.0) continue;
        if ((ax / rxIn) ** torsoPow + nzI ** torsoPow < 1.0) continue;

        // Serrated leaf-petal hem at lower edge (y=94..95) + arched rear vent for Tiefling/pelvis clearance
        const ang = Math.atan2(dz, dx);
        const petalNotch = Math.abs(Math.sin(ang * 6)) > 0.72;
        if (y === 94 && petalNotch) continue;
        if (y <= 95 && dz < -6.0 && ax <= (y === 94 ? 13.0 : 10.0)) continue;
        if (y <= 98 && dz < -6.0 && ax <= 3.6) continue;
        // Wide armholes & lower waist arm channels clearing all 12 races + 4 poses
        if (y >= 116 && y <= 145) {
          const armArch = Math.max(0, 1 - Math.abs(y - 131) / 16);
          const zLoArm = -8.5 - armArch * 1.4;
          const zHiArm = 7.0 + armArch * 1.5;
          const maxSideX = y <= 122 ? 15.2 : (y >= 143 ? 13.8 : Math.min(16.2, bodyRx - 2.4));
          if (ax > maxSideX && dz > zLoArm && dz < zHiArm) continue;
        }
        if (y >= 94 && y <= 115 && ax > 15.2 && dz > -7.2 && dz < 3.6) continue;
        // Deep scoop neck clearing throat & jaw
        if (y >= 141 && ax < 8.6 && dz > -5.5 && dz < 6.5) continue;
        if (y >= 136 && dz > 3.0 && ax < (y - 134) * 0.85) continue;

        const reg = bone === 'chest' ? (dz < -1 ? 'BACK' : 'CHEST') : 'ABDOMEN';
        if (isBelt) {
          const clasp = dz > 6 && ax <= 2.4;
          record(x, y, z, clasp ? bloom : bark, clasp ? 'silk' : 'timber', bone, reg);
          continue;
        }
        const isVine = !isSkirt && Math.abs((y - 126) - dx * 0.6) <= 1.7;
        const isBarkPlate = y >= 116 && y <= 134 && ax > 11 && (y % 4 !== 0);
        const isLichenEdge = y <= 96 || Math.sin(x * 0.7 + y * 0.5) > 0.62;

        if (isVine) {
          const isBlossom = (Math.round(x) + y) % 5 === 0;
          record(x, y, z, isBlossom ? bloom : bark, isBlossom ? 'silk' : 'timber', bone, reg);
        } else if (isBarkPlate) {
          record(x, y, z, bark, 'timber', bone, reg);
        } else if (isLichenEdge) {
          record(x, y, z, lichen, 'foliage', bone, reg);
        } else {
          record(x, y, z, dz < -1 ? mossDeep : moss, 'fabric', bone, reg);
        }
      }
    }
  }

  // Chest-bound layered leaf-cap shoulder mantles (y=146..147) + fitted mossweave sleeves
  for (const side of [-1, 1]) {
    const tag = side < 0 ? 'L' : 'R';
    for (let k = 0; k <= 5; k += 1) {
      const px = Math.round(cxAnchor + side * (12.8 + k * 0.95));
      for (let dz = -5; dz <= 3; dz += 1) {
        const pz = Math.round(czAnchor + dz);
        const topY = Math.abs(dz) <= 2 ? 147 : 146;
        for (let py = 146; py <= topY; py += 1) {
          const isVeined = Math.abs(dz) <= 1 || py === 147;
          record(px, py, pz, isVeined ? lichen : bark, isVeined ? 'foliage' : 'timber', 'chest', pz < -1 ? 'BACK' : 'CHEST');
        }
      }
    }
    // Anchor leaf mantle cleanly to outer front/back chest rim (outside HeroBody chest & armhole)
    for (let ay = 142; ay <= 145; ay += 1) {
      record(cxAnchor + side * 14, ay, 6, bark, 'timber', 'chest', 'CHEST');
      record(cxAnchor + side * 14, ay, -9, bark, 'timber', 'chest', 'BACK');
    }

    // Fitted mossweave sleeves on upperArm (y=113..139) and forearm with bark cuffs (y=103..112)
    const uBone = `upperArm.${tag}`;
    const fBone = `forearm.${tag}`;
    const uReg = `UPPER_ARM_${tag}`;
    const fReg = `FOREARM_${tag}`;

    for (let y = 113; y <= 139; y += 1) {
      const [, armCxR, armCz, armRx, armFront, armBack] = sampleRings(HERO_ARM_RINGS, y);
      const [, torsoCz, torsoRx, torsoFront, torsoBack] = sampleRings(HERO_TORSO_RINGS, y);
      const cx = armCxR * side;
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
          const isOuter = dx * side >= 0;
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
          if (dx * side < -armRx * 0.35 && worldAbsX < 22.6) continue;
          if (worldAbsX < torsoRx + 2.3 && Math.abs(torsoDz) < torsoRz + 1.6) continue;

          const isBand = (y === 138 || y === 126 || y === 113);
          record(x, y, z, isBand ? lichen : moss, isBand ? 'foliage' : 'fabric', uBone, uReg);
        }
      }
    }

    for (let y = 103; y <= 112; y += 1) {
      const [, armCxR, armCz, armRx, armFront, armBack] = sampleRings(HERO_ARM_RINGS, y);
      const tLow = (112 - y) / 9;
      const elbowTop = y >= 110 ? 0.65 : 0;
      const cx = (armCxR + tLow * 0.35) * side;
      const cz = armCz + tLow * 1.1;

      const isCuff = y <= 105;
      const npcAntSweep = tLow * tLow * 1.1 + tLow * 1.25;
      const inRxLatBase = armRx + 1.95 + elbowTop + tLow * 0.35;
      const inRxLatRear = armRx + 2.15 + elbowTop + tLow * 0.35;
      const inRxMed = armRx + 1.25;
      const inFront = armFront + 1.25 + elbowTop * 0.9 + npcAntSweep;
      const inBackBase = armBack + 1.80;
      const inBackOuter = armBack + 2.05;
      const wall = isCuff ? 1.10 : 1.02;

      const maxX = Math.max(inRxLatRear, inRxMed) + wall;
      const maxB = inBackOuter + wall;
      for (let z = Math.floor(cz - maxB - 1); z <= Math.ceil(cz + inFront + wall + 1); z += 1) {
        const dz = z + 0.5 - cz;
        const isRear = dz < 0;
        for (let x = Math.floor(cx - maxX - 1); x <= Math.ceil(cx + maxX + 1); x += 1) {
          const dx = x + 0.5 - cx;
          const isOuter = dx * side >= 0;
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

          record(x, y, z, isCuff ? bark : mossDeep, isCuff ? 'timber' : 'fabric', fBone, fReg);
        }
      }
    }
  }

  return Array.from(dict.values());
}

function packToGrid(voxels, lodLevel) {
  const matId = new Map(MOSS_MATS.map((m, i) => [m, i + 1]));
  const step = lodLevel >= 1 ? 2 : 1;
  let loX = Infinity, loY = Infinity, loZ = Infinity;
  let hiX = -Infinity, hiY = -Infinity, hiZ = -Infinity;
  for (const v of voxels) {
    loX = Math.min(loX, v.x); hiX = Math.max(hiX, v.x);
    loY = Math.min(loY, v.y); hiY = Math.max(hiY, v.y);
    loZ = Math.min(loZ, v.z); hiZ = Math.max(hiZ, v.z);
  }
  const vg = new VoxelCraftGrid(
    Math.max(2, Math.floor((hiX - loX) / step) + 3),
    Math.max(2, Math.floor((hiY - loY) / step) + 3),
    Math.max(2, Math.floor((hiZ - loZ) / step) + 3),
    { voxelSizeMeters: U * step, materialKeys: MOSS_MATS },
  );
  for (const v of voxels) {
    vg.set(
      Math.floor((v.x - loX) / step) + 1,
      Math.floor((v.y - loY) / step) + 1,
      Math.floor((v.z - loZ) / step) + 1,
      v.color,
      matId.get(v.material) || 1,
    );
  }
  return vg;
}

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const dp = o?.dyePalette && typeof o.dyePalette === 'object' ? o.dyePalette : {};
  const moss = normalizeHexNumber(dp.primary, 0x3b633c);
  const lichen = normalizeHexNumber(dp.secondary, 0x7ba359);
  const bark = normalizeHexNumber(dp.leather, 0x5c3e27);
  const bloom = normalizeHexNumber(dp.accent, 0xd4b65d);

  const pal = {
    primary: hexNumberToString(moss),
    secondary: hexNumberToString(lichen),
    accent: hexNumberToString(bloom),
    metal: hexNumberToString(0x8a7954),
    leather: hexNumberToString(bark),
  };

  const allVoxels = buildMossVoxels(moss, lichen, bark, bloom);
  const wearableParts = MOSS_BONES
    .map((bone) => ({ bone, voxels: allVoxels.filter((v) => v.bone === bone) }))
    .filter((p) => p.voxels.length > 0);

  const wearable = {
    id: MOSS_ID,
    name: MOSS_ID,
    voxelSizeMeters: U,
    hostSlot: 'upper_outfit',
    rigSchema: 'voxel_v3_wearable',
    cageId: 'body_cage_8head_v1',
    mountSlot: 'outer_top',
    layer: 2,
    occludesBodyRegions: [],
    wearableParts,
  };
  if (o.mode === 'wearable') return wearable;

  const lod = (o.lodLevel ?? o.lod ?? 0) >= 1 ? 1 : 0;
  const vg = packToGrid(allVoxels, lod);
  const handle = buildCraftAssetHandle(MOSS_ID, vg, {
    lodLevel: lod,
    id: MOSS_ID,
    entryId: MOSS_ID,
    slot: 'upper_outfit',
    hostSlot: 'upper_outfit',
    mountSlots: ['outer_top'],
    layer: 2,
    shellOffsetMeters: 0.022,
    clearanceM: 0.022,
    optTier: 'G-OPT1',
    materialId: 'fabric',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: U },
  });

  return {
    ...handle,
    stats: {
      ...handle.stats,
      drawBatches: handle.stats?.drawBatches ?? handle.stats?.drawCalls ?? MOSS_MATS.length,
    },
    wearable,
    grid: vg,
    materialKeys: MOSS_MATS,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: U },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: U },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
