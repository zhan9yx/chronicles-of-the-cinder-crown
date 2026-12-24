/**
 * @file src/content/packs/wardrobe/wave15b_v2/c9_sig_upper_syndicate_tailcoat.js
 * Wave-27A V3 Wearable Upper Outfit (G-OPT1, L3): Syndicate Tailcoat.
 * Tailored navy-slate aristocratic tailcoat with peaked satin lapels, cream waistcoat peek,
 * double-breasted brass buttons, fringed shoulder epaulets, and twin swallowtail coattails.
 */

import { VoxelCraftGrid, buildCraftAssetHandle, makeScaledPaint } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, scaleLinearHex, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const TAIL_ID = 'c9_sig_upper_syndicate_tailcoat';
const V_SIZE = 0.01;
const OFFSET_M = 0.036;
const TAIL_MATS = Object.freeze(['fabric', 'silk', 'brass']);
const KEEP_MASK = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);
const TAIL_BONES = Object.freeze([
  'spine', 'chest',
  'shoulder.L', 'shoulder.R',
  'upperArm.L', 'upperArm.R',
  'forearm.L', 'forearm.R',
]);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 2,
  id: TAIL_ID,
  entryId: TAIL_ID,
  label: 'Syndicate Tailcoat',
  labelZh: '辛迪加燕尾礼服外套',
  hostSlot: 'upper_outfit',
  slot: 'upper_outfit',
  mountSlots: Object.freeze(['outer_top']),
  layer: 3,
  layerToken: 'L3',
  shellOffsetMeters: OFFSET_M,
  clearanceM: OFFSET_M,
  optTier: 'G-OPT1',
  hasSplitSkirt: false,
  hasDynamicCloth: false,
  voxelSizeMeters: V_SIZE,
  materialId: 'fabric',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: TAIL_BONES,
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze([
    'CHEST', 'BACK', 'ABDOMEN', 'PELVIS',
    'UPPER_ARM_L', 'UPPER_ARM_R', 'FOREARM_L', 'FOREARM_R',
  ]),
  preserveMask: KEEP_MASK,
  declaredOpenings: Object.freeze(['neck', 'armhole.L', 'armhole.R', 'cuff.L', 'cuff.R', 'hem']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/wardrobe/signature_relics_and_garments/mastercraftPart2.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function resolveTailPalette(opts) {
  const dp = opts?.dyePalette && typeof opts.dyePalette === 'object' ? opts.dyePalette : {};
  const navy = normalizeHexNumber(dp.primary, 0x233654);
  const cream = normalizeHexNumber(dp.secondary, 0xded8c8);
  const gold = normalizeHexNumber(dp.metal ?? dp.accent, 0xcfa349);
  return {
    primary: hexNumberToString(navy),
    secondary: hexNumberToString(cream),
    accent: hexNumberToString(gold),
    metal: hexNumberToString(gold),
    sw: {
      navyBase: navy,
      navyDeep: scaleLinearHex(navy, 0.64),
      navyMid: scaleLinearHex(navy, 0.84),
      lapelSlate: scaleLinearHex(navy, 1.32),
      lapelHi: scaleLinearHex(navy, 1.48),
      creamBase: cream,
      creamShade: scaleLinearHex(cream, 0.86),
      creamBright: scaleLinearHex(cream, 1.07),
      goldHi: scaleLinearHex(gold, 1.18),
      goldBase: gold,
      goldDark: scaleLinearHex(gold, 0.72),
      collarDark: 0x3b2418,
    },
  };
}

function tailcoatContour(y) {
  if (y <= 98) {
    return { rx: 20.6, rzF: 12.2, rzB: 13.0, bone: 'spine' };
  }
  if (y <= 115) {
    const f = (y - 99) / 16;
    return { rx: 19.6 + f * 1.4, rzF: 11.4 + f * 0.8, rzB: 12.4 + f * 0.7, bone: 'spine' };
  }
  if (y <= 139) {
    const f = (y - 116) / 23;
    return { rx: 22.0 + Math.sin(f * Math.PI * 0.6) * 0.9, rzF: 13.2 + f * 0.7, rzB: 14.0 + f * 0.6, bone: 'chest' };
  }
  const f = (y - 140) / 9;
  return { rx: 21.4 - f * 7.6, rzF: 12.4 - f * 4.2, rzB: 13.4 - f * 2.8, bone: 'chest' };
}

function stitchLapelTrim(map, sw) {
  const cx = -0.5;
  for (let y = 94; y <= 149; y += 1) {
    const { rx, rzF, rzB, bone } = tailcoatContour(y);
    for (let z = Math.floor(-0.5 - rzB - 2); z <= Math.ceil(-0.5 + rzF + 2); z += 1) {
      for (let x = Math.floor(cx - rx - 2); x <= Math.ceil(cx + rx + 2); x += 1) {
        const dx = x - cx;
        const dz = z + 0.5;
        const rz = dz >= 0 ? rzF : rzB;
        const outer = Math.abs(dx / rx) ** 2.8 + Math.abs(dz / rz) ** 2.8;
        const inner = Math.abs(dx / (rx - 1.9)) ** 2.8 + Math.abs(dz / (rz - 1.9)) ** 2.8;
        if (outer > 1.0 || inner < 1.0) continue;

        // Open front collar throat
        if (y >= 145 && z >= -4 && Math.abs(dx) <= 7.0) continue;
        if (y >= 141 && z >= 6 && Math.abs(dx) <= 5.5) continue;

        // Swallowtail cutaway on front below waist
        if (y <= 98 && dz > 1.5 && Math.abs(dx) < 8.5) continue;
        // Open armhole bays
        if (y >= 115 && y <= 145 && Math.abs(dx) >= 15.0 && z >= -10 && z <= 7) continue;

        const region = bone === 'chest' ? (dz < 0 ? 'BACK' : 'CHEST') : (bone === 'pelvis' ? 'PELVIS' : 'ABDOMEN');
        const lapelDist = Math.abs(Math.abs(dx) - (4.6 + Math.max(0, y - 104) * 0.14));
        const isFrontVest = dz > 7.5 && Math.abs(dx) < 4.2 && y >= 106 && y <= 140;
        const isLapel = dz > 6.5 && y >= 105 && y <= 141 && lapelDist <= 1.9;
        const isButton = dz > 8.5 && Math.abs(Math.abs(dx) - 5.2) <= 0.9 && (y === 107 || y === 114 || y === 121 || y === 128);
        const isBackButtons = dz < -9 && Math.abs(Math.abs(dx) - 3.6) <= 0.9 && (y === 101 || y === 102);

        let color = dz < -1 ? ((x + y) % 6 === 0 ? sw.navyMid : sw.navyDeep) : ((x + y) % 8 === 0 ? sw.navyMid : sw.navyBase);
        let material = 'fabric';

        if (isButton || isBackButtons) {
          color = sw.goldHi;
          material = 'brass';
        } else if (isFrontVest) {
          const isTie = Math.abs(dx) <= 1.0 && y >= 122;
          color = isTie ? sw.navyDeep : (y % 4 === 0 ? sw.creamShade : sw.creamBase);
          material = 'silk';
        } else if (isLapel) {
          color = lapelDist > 1.3 ? sw.goldBase : (y >= 134 ? sw.lapelHi : sw.lapelSlate);
          material = lapelDist > 1.3 ? 'brass' : 'silk';
        } else if (y >= 145 && dz < 0) {
          color = y === 149 ? sw.goldBase : sw.collarDark;
          material = y === 149 ? 'brass' : 'silk';
        }

        map.set(`${x},${y},${z}`, { x, y, z, color, material, bone, region });
      }
    }
  }
}

function cutSwallowtails(map, sw) {
  // Twin tapered swallowtail coattails hanging cleanly behind the back/thighs (z = -14..-13)
  for (const sgn of [-1, 1]) {
    for (let y = 77; y <= 96; y += 1) {
      const f = (96 - y) / 19;
      const inEdge = 2 + Math.round(f * 1.4);
      const outEdge = 13 - Math.round(f * 4.5);
      for (let adx = inEdge; adx <= outEdge; adx += 1) {
        const x = Math.round(-0.5 + sgn * adx);
        const z = y >= 92 ? -12 : (y >= 82 ? -13 : -14);
        const isTrim = adx === inEdge || adx === outEdge || y <= 63;
        const col = isTrim ? (y === 62 ? sw.goldHi : sw.goldBase) : ((x + y) % 5 === 0 ? sw.navyMid : sw.navyDeep);
        const mat = isTrim ? 'brass' : 'fabric';
        map.set(`${x},${y},${z}`, { x, y, z, color: col, material: mat, bone: 'spine', region: 'BACK' });
        if (y >= 72) {
          map.set(`${x},${y},${z - 1}`, {
            x, y, z: z - 1, color: isTrim ? sw.goldDark : sw.navyDeep, material: mat, bone: 'spine', region: 'BACK',
          });
        }
      }
    }
  }
}

function mountEpaulet(map, side, sw) {
  const isL = side < 0;
  const bone = isL ? 'shoulder.L' : 'shoulder.R';
  const region = isL ? 'UPPER_ARM_L' : 'UPPER_ARM_R';
  const startX = isL ? -16 : 15;
  for (let i = 0; i <= 7; i += 1) {
    const x = startX + side * i;
    const y = 145 - Math.floor(i * 0.25);
    for (let z = -6; z <= 3; z += 1) {
      if (y <= 144 && Math.abs(x) >= 19) continue;
      const isEdge = z === -6 || z === 3 || i >= 6;
      const col = isEdge ? (i === 7 && z % 2 === 0 ? sw.goldHi : sw.goldBase) : sw.collarDark;
      const mat = isEdge ? 'brass' : 'silk';
      map.set(`${x},${y},${z}`, { x, y, z, color: col, material: mat, bone, region });
    }
  }
}

function tailorSleeves(map, side, sw) {
  const isL = side < 0;
  const uaBone = isL ? 'upperArm.L' : 'upperArm.R';
  const faBone = isL ? 'forearm.L' : 'forearm.R';
  const uaReg = isL ? 'UPPER_ARM_L' : 'UPPER_ARM_R';
  const faReg = isL ? 'FOREARM_L' : 'FOREARM_R';

  for (let y = 112; y <= 144; y += 1) {
    const f = (144 - y) / 32;
    const cx = isL ? (-22.6 - f * 4.8) : (21.6 + f * 4.8);
    const cz = -2.0 - f * 0.6;
    const rx = 6.9 + (f < 0.2 ? (0.2 - f) * 2.5 : 0);
    const rz = 8.4;
    for (let a = 0; a < 56; a += 1) {
      const ang = (a / 56) * Math.PI * 2;
      const ca = Math.cos(ang);
      const sa = Math.sin(ang);
      const sq = 1 / Math.pow(Math.abs(ca) ** 2.6 + Math.abs(sa) ** 2.6, 1 / 2.6);
      for (let d = 0; d < 2; d += 1) {
        const x = Math.round(cx + ca * sq * (rx - d));
        const z = Math.round(cz + sa * sq * (rz - d));
        if (y >= 114 && y <= 144 && (isL ? x > -23 : x < 22)) continue;
        if (y === 112 && Math.abs(x) >= 29 && z >= 2) continue;
        if (y >= 140 && Math.abs(x) <= 22 && z >= 5) continue;
        const col = d === 1 ? sw.navyDeep : ((x + y) % 7 === 0 ? sw.navyMid : sw.navyBase);
        map.set(`${x},${y},${z}`, { x, y, z, color: col, material: 'fabric', bone: uaBone, region: uaReg });
      }
    }
  }

  for (let y = 93; y <= 111; y += 1) {
    const f = (111 - y) / 18;
    const cx = isL ? (-27.8 - f * 2.8) : (26.8 + f * 2.8);
    const cz = -1.2 + f * 3.8;
    const rx = 6.8;
    const rz = 7.3;
    for (let a = 0; a < 56; a += 1) {
      const ang = (a / 56) * Math.PI * 2;
      const ca = Math.cos(ang);
      const sa = Math.sin(ang);
      const sq = 1 / Math.pow(Math.abs(ca) ** 2.6 + Math.abs(sa) ** 2.6, 1 / 2.6);
      for (let d = 0; d < 2; d += 1) {
        const x = Math.round(cx + ca * sq * (rx - d));
        const z = Math.round(cz + sa * sq * (rz - d));
        const isShirtCuff = y <= 96;
        const isGoldBand = y === 97 || y === 98;
        const col = isShirtCuff ? sw.creamBright : (isGoldBand ? sw.goldHi : sw.navyBase);
        const mat = isGoldBand ? 'brass' : (isShirtCuff ? 'silk' : 'fabric');
        map.set(`${x},${y},${z}`, { x, y, z, color: col, material: mat, bone: faBone, region: faReg });
      }
    }
  }
}

function compileTailcoatHandle(allVoxels, lodLevel) {
  const idxByMat = new Map(TAIL_MATS.map((m, i) => [m, i + 1]));
  const dec = lodLevel >= 1;
  let loX = Infinity;
  let loY = Infinity;
  let loZ = Infinity;
  let hiX = -Infinity;
  let hiY = -Infinity;
  let hiZ = -Infinity;
  for (const v of allVoxels) {
    if (v.x < loX) loX = v.x;
    if (v.y < loY) loY = v.y;
    if (v.z < loZ) loZ = v.z;
    if (v.x > hiX) hiX = v.x;
    if (v.y > hiY) hiY = v.y;
    if (v.z > hiZ) hiZ = v.z;
  }
  const g = new VoxelCraftGrid(
    dec ? Math.ceil((hiX - loX + 1) / 2) + 2 : (hiX - loX + 3),
    dec ? Math.ceil((hiY - loY + 1) / 2) + 2 : (hiY - loY + 3),
    dec ? Math.ceil((hiZ - loZ + 1) / 2) + 2 : (hiZ - loZ + 3),
    { voxelSizeMeters: dec ? V_SIZE * 2 : V_SIZE, materialKeys: TAIL_MATS },
  );
  for (const v of allVoxels) {
    const dx = v.x - loX;
    const dy = v.y - loY;
    const dz = v.z - loZ;
    if (dec && (dx % 2 || dy % 2 || dz % 2)) continue;
    g.set(
      dec ? (dx >> 1) + 1 : dx + 1,
      dec ? (dy >> 1) + 1 : dy + 1,
      dec ? (dz >> 1) + 1 : dz + 1,
      v.color,
      idxByMat.get(v.material) || 1,
    );
  }
  return g;
}

export function buildVisual(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const pal = resolveTailPalette(o);
  const map = new Map();
  stitchLapelTrim(map, pal.sw);
  cutSwallowtails(map, pal.sw);
  mountEpaulet(map, -1, pal.sw);
  mountEpaulet(map, 1, pal.sw);
  tailorSleeves(map, -1, pal.sw);
  tailorSleeves(map, 1, pal.sw);

  const allVoxels = [...map.values()];
  const groups = new Map(TAIL_BONES.map((b) => [b, []]));
  for (const v of allVoxels) {
    if (groups.has(v.bone)) groups.get(v.bone).push(v);
  }
  const wearableParts = TAIL_BONES
    .map((bone) => ({ bone, voxels: groups.get(bone) }))
    .filter((p) => p.voxels.length > 0);

  const wearable = {
    id: TAIL_ID,
    name: ASSET_ENTRY.label,
    voxelSizeMeters: V_SIZE,
    hostSlot: 'upper_outfit',
    rigSchema: 'voxel_v3_wearable',
    cageId: 'body_cage_8head_v1',
    mountSlot: 'outer_top',
    layer: 3,
    occludesBodyRegions: [],
    wearableParts,
  };

  if (o.mode === 'wearable') return wearable;

  const lodLevel = (o.lodLevel >= 1 || o.lod === 1) ? 1 : 0;
  const grid = compileTailcoatHandle(allVoxels, lodLevel);
  const handle = buildCraftAssetHandle(TAIL_ID, grid, {
    lodLevel,
    id: TAIL_ID,
    entryId: TAIL_ID,
    slot: 'upper_outfit',
    hostSlot: 'upper_outfit',
    mountSlots: ['outer_top'],
    layer: 3,
    shellOffsetMeters: OFFSET_M,
    clearanceM: OFFSET_M,
    optTier: 'G-OPT1',
    materialId: 'fabric',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: V_SIZE },
  });

  return {
    ...handle,
    wearable,
    grid,
    materialKeys: TAIL_MATS,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: V_SIZE },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: V_SIZE },
  };
}

export const build = buildVisual;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
