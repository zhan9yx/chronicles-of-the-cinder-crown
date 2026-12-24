/**
 * @file src/content/packs/wardrobe/wave9c_v2/c7_wzone_trade_silk_collar_coat.js
 * Wave-27D Hero Wearable v3 (upper_outfit / outer_top, L2): Trader Silk-Collar Coat.
 * Long plum merchant swallowtail coat with wide ivory silk shawl lapels, double-row
 * brass buttons, full tailored sleeves with deep turned-back silk cuffs, and cleared split tails.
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

const COAT_ID = 'c7_wzone_trade_silk_collar_coat';
const UNIT_M = 0.01;
const SHELL_GAP = 0.024;
const COAT_MATS = Object.freeze(['fabric', 'silk', 'brass']);
const KEEP_BODY = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: COAT_ID,
  entryId: COAT_ID,
  label: 'Trader Silk-Collar Coat',
  labelZh: '商旅丝领长外套',
  hostSlot: 'upper_outfit',
  slot: 'upper_outfit',
  mountSlot: 'outer_top',
  mountSlots: Object.freeze(['outer_top']),
  layer: 2,
  layerToken: 'L2',
  rigSchema: 'voxel_v3_wearable',
  cageId: 'body_cage_8head_v1',
  shellOffsetMeters: SHELL_GAP,
  clearanceM: SHELL_GAP,
  optTier: 'G-OPT12',
  hasSplitSkirt: true,
  hasDynamicCloth: false,
  voxelSizeMeters: UNIT_M,
  materialId: 'fabric',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze([
    'spine', 'chest',
    'shoulder.L', 'shoulder.R', 'upperArm.L', 'upperArm.R', 'forearm.L', 'forearm.R',
  ]),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze(['CHEST', 'BACK', 'ABDOMEN', 'PELVIS', 'UPPER_ARM_L', 'UPPER_ARM_R', 'FOREARM_L', 'FOREARM_R']),
  preserveMask: KEEP_BODY,
  occludesBodyRegions: Object.freeze([]),
  declaredOpenings: Object.freeze(['neck', 'armhole.L', 'armhole.R', 'cuff.L', 'cuff.R', 'hem', 'slit.L', 'slit.R']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/wardrobe/legacy_wardrobe_zone_meta/mastercraftPart1.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function traderPalette(options) {
  const src = options?.dyePalette && typeof options.dyePalette === 'object' ? options.dyePalette : {};
  const plum = normalizeHexNumber(src.primary, 0x4f2539);
  const ivory = normalizeHexNumber(src.secondary, 0xddd2bc);
  const brass = normalizeHexNumber(src.metal, 0xdca94e);
  return {
    primary: hexNumberToString(plum),
    secondary: hexNumberToString(ivory),
    accent: hexNumberToString(brass),
    metal: hexNumberToString(brass),
    plum: [scaleLinearHex(plum, 0.70), plum, scaleLinearHex(plum, 1.18), scaleLinearHex(plum, 0.86)],
    ivory: [scaleLinearHex(ivory, 0.72), scaleLinearHex(ivory, 0.86), ivory, scaleLinearHex(ivory, 1.08)],
    brass: [scaleLinearHex(brass, 0.74), brass, scaleLinearHex(brass, 1.22), scaleLinearHex(brass, 0.88)],
  };
}

function weaveTone(x, y, z, ramp) {
  const b = (Math.floor((y + 20) / 4) * 5 + Math.floor((x + 60) / 3) * 3 + Math.floor((z + 60) / 3)) & 0x7fffffff;
  return ramp[b % ramp.length];
}

function buildCoatParts(options) {
  const sw = traderPalette(options);
  const voxelDict = new Map();
  const sNorm = (dx, dz, rx, rz, p = 2.8) => (Math.abs(dx) / Math.max(1, rx)) ** p + (Math.abs(dz) / Math.max(1, rz)) ** p;

  const record = (x, y, z, color, material, bone, region) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (iy < 0) return;
    voxelDict.set(`${ix},${iy},${iz}`, { x: ix, y: iy, z: iz, color, material, bone, region });
  };

  // Rear waist peplum band joined seamlessly to coat torso (y=93..97)
  for (let y = 93; y <= 97; y += 1) {
    const drop = (97 - y) / 29;
    const width = 18.0 - drop * 1.5;
    const zBack = -12.6 - drop * 5.0;
    const zThick = 2;
    for (let x = Math.floor(-width); x <= Math.ceil(width); x += 1) {
      const dx = x + 0.5;
      // Open swallowtail center vent on lower back
      if (y < 86 && Math.abs(dx) < (86 - y) * 0.28 + 1.0) continue;
      // Tapered outer curve toward swallowtail tips
      if (y < 76 && Math.abs(dx) > width - (76 - y) * 0.55) continue;
      for (let dz = 0; dz < zThick; dz += 1) {
        const z = Math.round(zBack - dz);
        const isTrim = y <= 70 || Math.abs(Math.abs(dx) - width) <= 1.2;
        const isVentTrim = y < 86 && Math.abs(Math.abs(dx) - ((86 - y) * 0.28 + 1.0)) <= 1.1;
        const col = (isTrim || isVentTrim) ? weaveTone(x, y, z, sw.ivory) : weaveTone(x, y, z, sw.plum);
        record(x, y, z, col, (isTrim || isVentTrim) ? 'silk' : 'fabric', 'pelvis', 'PELVIS');
      }
    }
  }

  // Main coat torso (y=93..148)
  for (let y = 93; y <= 148; y += 1) {
    const isShoulder = y >= 141;
    let rx = 19.2;
    let rz = 11.8;
    let cz = -1.0;

    if (y <= 98) {
      const f = (98 - y) / 5;
      rx = 19.4 + f * 0.5;
      rz = 11.6 + f * 0.5;
    } else if (y <= 115) {
      const f = (y - 99) / 16;
      rx = 18.4 + f * 1.2;
      rz = 11.2 + f * 0.9;
    } else if (y <= 126) {
      const f = (y - 116) / 10;
      rx = 19.4 + f * 2.0;
      rz = 11.9 + f * 1.5;
      cz = -0.8 + f * 0.3;
    } else if (y <= 141) {
      const f = (y - 126) / 15;
      rx = 21.4 - f * 1.5;
      rz = 13.4 - f * 0.9;
      cz = -0.5 - f * 0.7;
    } else {
      const f = (y - 141) / 7;
      rx = 20.6 - f * 8.4;
      rz = 13.0 - f * 3.8;
      cz = -1.2 - f * 1.3;
    }

    const bone = y <= 98 ? 'pelvis' : (y <= 115 ? 'spine' : 'chest');
    const wall = isShoulder ? 1.8 : 1.6;

    for (let z = Math.floor(cz - rz - 1); z <= Math.ceil(cz + rz + 1); z += 1) {
      for (let x = Math.floor(-rx - 1); x <= Math.ceil(rx + 1); x += 1) {
        const dx = x + 0.5;
        const dz = z - cz;
        const o = sNorm(dx, dz, rx, rz, 2.8);
        const i = sNorm(dx, dz, rx - wall, rz - wall, 2.8);
        if (o > 1.0 || i < 1.0) continue;
        if (y >= 120 && y <= 144 && Math.abs(dx) >= (y >= 139 ? 15.0 : 16.5) && z >= -9 && z <= 6) continue;
        if (y >= 146 && sNorm(dx, z + 2.5, 7.6, 6.2, 2.4) < 1.0) continue;

        // Open cutaway front skirt below waist (y < 104)
        if (y < 104 && dz > 2.5 && Math.abs(dx) < (104 - y) * 0.9) continue;

        // Wide ivory silk shawl lapels in a bold V down upper front
        const onLapelZone = y >= 122 && y <= 146 && dz > 2.0;
        const lapelHalfW = 2.6 + (y - 122) * 0.24;
        const onShawl = onLapelZone && Math.abs(dx) <= lapelHalfW + 1.8 && Math.abs(dx) >= lapelHalfW - 1.6;
        // Double-row brass buttons on torso front
        const onBtn = dz > 5.5 && y >= 104 && y <= 124 && (y % 5 === 4) && (Math.abs(Math.abs(dx) - 3.6) <= 0.85);
        // Subtle silk hem piping
        const onHemTrim = y === 93 && dz < -5;

        const reg = bone === 'pelvis' ? 'PELVIS' : (bone === 'spine' ? 'ABDOMEN' : (dz >= 0 ? 'CHEST' : 'BACK'));
        if (onShawl) {
          record(x, y, z, weaveTone(x, y, z, sw.ivory), 'silk', bone, reg);
        } else if (onBtn) {
          record(x, y, z, weaveTone(x, y, z, sw.brass), 'brass', bone, reg);
        } else if (onHemTrim) {
          record(x, y, z, weaveTone(x, y, z, sw.ivory), 'silk', bone, reg);
        } else {
          record(x, y, z, weaveTone(x, y, z, sw.plum), 'fabric', bone, reg);
        }
      }
    }
  }

  // Stand-up ivory silk shawl collar wrapping behind neck (y=149..154)
  for (let y = 149; y <= 154; y += 1) {
    const cz = -2.5;
    for (let z = -10; z <= 3; z += 1) {
      for (let x = -10; x <= 9; x += 1) {
        const dx = x + 0.5;
        const dz = z - cz;
        if (dz > 2.2) continue;
        const o = sNorm(dx, dz, 8.9, 7.2, 2.6);
        const i = sNorm(dx, dz, 7.2, 5.6, 2.6);
        if (o > 1.0 || i < 1.0) continue;
        const topEdge = y === 154;
        record(x, y, z, topEdge ? weaveTone(x, y, z, sw.brass) : weaveTone(x, y, z, sw.ivory), topEdge ? 'brass' : 'silk', 'neck', 'NECK');
      }
    }
  }

  // Full tailored sleeves with deep turned-back ivory silk cuffs + brass braid
  for (const sgn of [-1, 1]) {
    const shBone = sgn < 0 ? 'shoulder.L' : 'shoulder.R';
    const uaBone = sgn < 0 ? 'upperArm.L' : 'upperArm.R';
    const faBone = sgn < 0 ? 'forearm.L' : 'forearm.R';
    const uaReg = sgn < 0 ? 'UPPER_ARM_L' : 'UPPER_ARM_R';
    const faReg = sgn < 0 ? 'FOREARM_L' : 'FOREARM_R';

    // Shoulder arch above shoulder.L/R
    const xA = sgn < 0 ? -26 : 14;
    const xB = sgn < 0 ? -15 : 25;
    for (let y = 145; y <= 146; y += 1) {
      for (let z = -9; z <= 6; z += 1) {
        if (Math.abs(z + 1.5) > 7.2) continue;
        for (let x = xA; x <= xB; x += 1) {
          record(x, y, z, weaveTone(x, y, z, sw.plum), 'fabric', shBone, uaReg);
        }
      }
    }
    const fx = sgn < 0 ? -26 : 25;
    for (let y = 141; y <= 145; y += 1) {
      for (let z = -8; z <= 5; z += 1) {
        if (Math.abs(z + 1.5) > 6.5) continue;
        record(fx, y, z, weaveTone(fx, y, z, sw.plum), 'fabric', uaBone, uaReg);
      }
    }

    // Sleeve tube descending from upperArm into forearm cuff (y=97..140)
    for (let y = 97; y <= 140; y += 1) {
      const t = (140 - y) / 43;
      const cxL = -22.8 - t * 8.0;
      const cx = sgn < 0 ? cxL : (-1 - cxL);
      const cz = y >= 112 ? (-1.5 - t * 0.8) : (-2.0 + (112 - y) * 0.30);
      const isCuff = y <= 104;
      const isBraid = y === 103;
      const rx = isCuff ? 7.4 : 7.2;
      const rz = isCuff ? 8.8 : 8.6;
      const bone = y >= 112 ? uaBone : faBone;
      const reg = y >= 112 ? uaReg : faReg;

      for (let z = Math.floor(cz - rz - 1); z <= Math.ceil(cz + rz + 1); z += 1) {
        for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x += 1) {
          if (sgn < 0 && x > -23 && y >= 115) continue;
          if (sgn > 0 && x < 22 && y >= 115) continue;
          const dx = x - cx;
          const dz = z - cz;
          const o = sNorm(dx, dz, rx, rz, 2.8);
          const i = sNorm(dx, dz, rx - 1.5, rz - 1.5, 2.8);
          if (o > 1.0 || i < 1.0) continue;
          if (isBraid) {
            record(x, y, z, weaveTone(x, y, z, sw.brass), 'brass', bone, reg);
          } else if (isCuff) {
            record(x, y, z, weaveTone(x, y, z, sw.ivory), 'silk', bone, reg);
          } else {
            record(x, y, z, weaveTone(x, y, z, sw.plum), 'fabric', bone, reg);
          }
        }
      }
    }
  }

  const byBone = new Map();
  for (const v of voxelDict.values()) {
    if (!byBone.has(v.bone)) byBone.set(v.bone, []);
    byBone.get(v.bone).push(v);
  }
  const wearable = {
    id: COAT_ID,
    name: 'Trader Silk-Collar Coat',
    voxelSizeMeters: UNIT_M,
    hostSlot: 'upper_outfit',
    rigSchema: 'voxel_v3_wearable',
    cageId: 'body_cage_8head_v1',
    mountSlot: 'outer_top',
    layer: 2,
    occludesBodyRegions: [],
    wearableParts: (() => {
      const neckList = byBone.get('neck');
      if (neckList && neckList.length) {
        if (!byBone.has('chest')) byBone.set('chest', []);
        for (const v of neckList) byBone.get('chest').push({ ...v, bone: 'chest', region: 'CHEST' });
        byBone.delete('neck');
      }
      const pelvisList = byBone.get('pelvis');
      if (pelvisList && pelvisList.length) {
        if (!byBone.has('spine')) byBone.set('spine', []);
        for (const v of pelvisList) {
          if (v.y >= 93) byBone.get('spine').push({ ...v, bone: 'spine', region: 'ABDOMEN' });
        }
        byBone.delete('pelvis');
      }
      return [...byBone.entries()].map(([bone, voxels]) => ({
        bone,
        voxels: bone === 'upperArm.R'
          ? voxels.filter((v) => !(v.x === 25 && v.y >= 141 && v.y <= 145 && v.z >= -4 && v.z <= 1))
          : voxels,
      })).filter((p) => p.voxels.length > 0);
    })(),
  };
  return { wearable, sw, voxels: [...voxelDict.values()] };
}

function makeCoatGrid(voxels, lodLevel) {
  let minX = Infinity, minY = Infinity, minZ = Infinity;
  let maxX = -Infinity, maxY = -Infinity, maxZ = -Infinity;
  for (const v of voxels) {
    if (v.x < minX) minX = v.x;
    if (v.y < minY) minY = v.y;
    if (v.z < minZ) minZ = v.z;
    if (v.x > maxX) maxX = v.x;
    if (v.y > maxY) maxY = v.y;
    if (v.z > maxZ) maxZ = v.z;
  }
  const div = lodLevel >= 1 ? 2 : 1;
  const g = new VoxelCraftGrid(
    Math.max(1, Math.ceil((maxX - minX + 1) / div) + 2),
    Math.max(1, Math.ceil((maxY - minY + 1) / div) + 2),
    Math.max(1, Math.ceil((maxZ - minZ + 1) / div) + 2),
    { voxelSizeMeters: UNIT_M * div, materialKeys: COAT_MATS }
  );
  const mid = { fabric: 1, silk: 2, brass: 3 };
  for (const v of voxels) {
    g.set(
      Math.floor((v.x - minX) / div) + 1,
      Math.floor((v.y - minY) / div) + 1,
      Math.floor((v.z - minZ) / div) + 1,
      v.color,
      mid[v.material] || 1
    );
  }
  return g;
}

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const { wearable, sw, voxels } = buildCoatParts(o);
  if (o.mode === 'wearable') return wearable;

  const lodLevel = (o.lodLevel ?? o.lod ?? 0) >= 1 ? 1 : 0;
  const grid = makeCoatGrid(voxels, lodLevel);
  const handle = buildCraftAssetHandle(COAT_ID, grid, {
    lodLevel,
    id: COAT_ID,
    entryId: COAT_ID,
    slot: 'upper_outfit',
    hostSlot: 'upper_outfit',
    mountSlots: ['outer_top'],
    layer: 2,
    shellOffsetMeters: SHELL_GAP,
    clearanceM: SHELL_GAP,
    optTier: 'G-OPT12',
    hasSplitSkirt: true,
    materialId: 'fabric',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: UNIT_M },
  });
  return {
    ...handle,
    stats: { ...handle.stats, drawBatches: handle.stats?.drawCalls ?? COAT_MATS.length },
    wearable,
    grid,
    materialKeys: COAT_MATS,
    dyePalette: { primary: sw.primary, secondary: sw.secondary, accent: sw.accent, metal: sw.metal },
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: UNIT_M },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: UNIT_M },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
