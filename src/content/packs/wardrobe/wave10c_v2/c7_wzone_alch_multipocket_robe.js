/**
 * @file src/content/packs/wardrobe/wave10c_v2/c7_wzone_alch_multipocket_robe.js
 * Wave-27D Hero Wearable V3 (upper_outfit / outer_top, L3): Alchemist Multipocket Robe.
 * Olive-sage apothecary coat-robe with deep lateral split skirt slits, raised stand collar,
 * brass-buckled reagent belt, 4 front/skirt pockets, and glowing glass vials.
 * Zero three imports. Zero U+00B7/emoji.
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const AMR_ID = 'c7_wzone_alch_multipocket_robe';
const ROBE_VS = 0.01;
const ROBE_MATS = Object.freeze(['fabric', 'brass', 'glass', 'emissive_rune']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: AMR_ID,
  entryId: AMR_ID,
  label: 'Alchemist Multipocket Robe',
  labelZh: '炼金多袋开衩实验袍',
  hostSlot: 'upper_outfit',
  slot: 'upper_outfit',
  mountSlot: 'outer_top',
  mountSlots: Object.freeze(['outer_top']),
  rigSchema: 'voxel_v3_wearable',
  cageId: 'body_cage_8head_v1',
  layer: 3,
  layerToken: 'L3',
  shellOffsetMeters: 0.03,
  clearanceM: 0.03,
  optTier: 'G-OPT12',
  hasSplitSkirt: true,
  hasDynamicCloth: false,
  voxelSizeMeters: ROBE_VS,
  materialId: 'fabric',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze([
    'pelvis', 'spine', 'chest', 'shoulder.L', 'shoulder.R',
    'upperArm.L', 'upperArm.R', 'forearm.L', 'forearm.R',
    'thigh.L', 'thigh.R',
  ]),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze(['CHEST', 'BACK', 'ABDOMEN', 'PELVIS', 'UPPER_ARM_L', 'UPPER_ARM_R', 'FOREARM_L', 'FOREARM_R']),
  preserveMask: Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']),
  declaredOpenings: Object.freeze(['neck_window', 'sleeve.L', 'sleeve.R', 'hem_open', 'side_slit_L', 'side_slit_R']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/wardrobe/legacy_wardrobe_zone_meta/dailyWorkwearSculptors.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function makeApothecarySwatches(o) {
  const s = o?.dyePalette && typeof o.dyePalette === 'object' ? o.dyePalette : {};
  const coat = normalizeHexNumber(s.primary, 0x4b5c4a);
  const trim = normalizeHexNumber(s.secondary, 0x543823);
  const brass = normalizeHexNumber(s.metal, 0xd4a442);
  const glow = normalizeHexNumber(s.accent, 0x6bd4b8);
  return {
    primary: hexNumberToString(coat),
    secondary: hexNumberToString(trim),
    accent: hexNumberToString(glow),
    metal: hexNumberToString(brass),
    coatTone: [0x394738, coat, 0x5c705b, 0x6c826b],
    trimTone: [0x3b2718, trim, 0x6c4a30],
    brassTone: [0x9f7628, brass, 0xe8c166],
    glassTone: [0x4fb3a0, 0x6bd4b8, 0x92ebd4],
    runeTone: [0x8ffce0, 0xb8ffec],
  };
}

function quantTone(ramp, x, y, z, sz = 3) {
  const v = Math.floor(x / sz) * 23 + Math.floor(y / sz) * 47 + Math.floor(z / sz) * 11;
  return ramp[Math.abs(v) % ramp.length];
}

function weaveRobeVoxels(pal) {
  const out = new Map();
  const plot = (x, y, z, material, ramp, bone, region, sz = 3) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (iy < 0) return;
    out.set(`${ix},${iy},${iz}`, {
      x: ix,
      y: iy,
      z: iz,
      color: quantTone(ramp, ix, iy, iz, sz),
      material,
      bone,
      region,
    });
  };

  const cx = -0.5;
  const cz = -1.0;

  // Main coat-robe shell from mid-thigh/knee skirt (y=70) up to raised stand collar (y=151)
  for (let y = 70; y <= 151; y += 1) {
    let rx = 20.8;
    let rz = 13.8;
    if (y < 98) {
      const f = (98 - y) / 28;
      rx = 21.6 + f * 5.0;
      rz = 14.8 + f * 4.5;
    } else if (y > 142) {
      const f = (y - 142) / 9;
      rx = 22.8 - f * 9.8;
      rz = 15.0 - f * 5.0;
    } else {
      const f = (y - 98) / 44;
      rx = 20.4 + Math.sin(f * Math.PI * 0.8) * 2.5;
      rz = 13.6 + Math.sin(f * Math.PI * 0.8) * 1.8;
    }
    const wall = y >= 142 ? 2.2 : 1.7;
    const isSkirt = y < 96;
    const isSlit = y <= 88;

    for (let z = Math.floor(cz - rz - 2); z <= Math.ceil(cz + rz + 2); z += 1) {
      for (let x = Math.floor(cx - rx - 2); x <= Math.ceil(cx + rx + 2); x += 1) {
        const dx = x - cx;
        const dz = z - cz;
        const qo = (dx / rx) ** 2 + (dz / rz) ** 2;
        const qi = (dx / Math.max(4, rx - wall)) ** 2 + (dz / Math.max(4, rz - wall)) ** 2;
        if (qo > 1.0 || qi < 1.0) continue;

        if (y >= 144 && Math.hypot(dx, z + 2.2) < 8.4) continue;
        // Deep lateral skirt slits on left/right sides
        if (isSlit && Math.abs(dz) <= 4.5 && Math.abs(dx) > rx - 6.5) continue;
        // Front center parting seam below waist
        if (isSkirt && y <= 86 && dz > 0 && Math.abs(dx) <= 2.2) continue;
        if (y >= 112 && y <= 142 && Math.abs(dx) > rx - 5.6 && z >= -10 && z <= 7) continue;
        if (y >= 138 && y <= 145 && ((x <= -15 && x >= -21) || (x >= 14 && x <= 20)) && z >= -9 && z <= 6) continue;
        if (y === 143 && Math.abs(x) >= 20) continue;

        let bone = 'chest';
        if (y < 93) bone = dx < 0 ? 'thigh.L' : 'thigh.R';
        else if (y < 99) bone = 'pelvis';
        else if (y < 116) bone = 'spine';
        const region = bone === 'thigh.L' ? 'THIGH_L' : (bone === 'thigh.R' ? 'THIGH_R' : (bone === 'pelvis' ? 'PELVIS' : (bone === 'spine' ? 'ABDOMEN' : (dz < 0 ? 'BACK' : 'CHEST'))));

        const belt = y >= 100 && y <= 104;
        const buckle = belt && dz > 10 && Math.abs(dx) <= 2.6;
        const collar = y >= 147;
        const chestBand = dz > 6 && y >= 104 && y <= 142 && Math.abs((y - 124) - dx * 0.85) <= 1.8;

        if (buckle) {
          plot(x, y, z, 'brass', pal.brassTone, bone, region, 4);
        } else if (belt || collar || chestBand) {
          plot(x, y, z, 'fabric', pal.trimTone, bone, region, 4);
        } else {
          plot(x, y, z, 'fabric', pal.coatTone, bone, region, 6);
        }
      }
    }
  }

  // Welded front reagent pockets and glowing vials anchored firmly to chest & skirt walls
  const pockets = [
    { x0: -11, x1: -5, y0: 118, y1: 127, zFront: 14, bone: 'chest', region: 'CHEST', hasVial: true },
    { x0: 4, x1: 10, y0: 118, y1: 127, zFront: 14, bone: 'chest', region: 'CHEST', hasVial: true },
    { x0: -13, x1: -6, y0: 84, y1: 93, zFront: 16, bone: 'thigh.L', region: 'THIGH_L', hasVial: false },
    { x0: 5, x1: 12, y0: 84, y1: 93, zFront: 16, bone: 'thigh.R', region: 'THIGH_R', hasVial: false },
  ];
  for (const p of pockets) {
    for (let y = p.y0; y <= p.y1; y += 1) {
      for (let x = p.x0; x <= p.x1; x += 1) {
        const rivet = y === p.y1 && (x === p.x0 || x === p.x1);
        for (let z = p.zFront - 2; z <= p.zFront; z += 1) {
          plot(x, y, z, rivet && z === p.zFront ? 'brass' : 'fabric', rivet && z === p.zFront ? pal.brassTone : pal.trimTone, p.bone, p.region, 3);
        }
      }
    }
    if (p.hasVial) {
      const vx = Math.round((p.x0 + p.x1) * 0.5);
      for (let vy = p.y1; vy <= p.y1 + 4; vy += 1) {
        plot(vx, vy, p.zFront, vy === p.y1 + 4 ? 'emissive_rune' : 'glass', vy === p.y1 + 4 ? pal.runeTone : pal.glassTone, p.bone, p.region, 2);
        plot(vx, vy, p.zFront - 1, 'glass', pal.glassTone, p.bone, p.region, 2);
      }
    }
  }

  // Long cuffed apothecary sleeves clear of arms/shoulders
  for (const sgn of [-1, 1]) {
    const side = sgn < 0 ? 'L' : 'R';
    for (let y = 145; y <= 147; y += 1) {
      const kMax = y === 145 ? 30 : 25;
      for (let z = -6; z <= 3; z += 1) {
        for (let k = 14; k <= kMax; k += 1) {
          const px = sgn < 0 ? -k : k - 1;
          plot(px, y, z, 'fabric', pal.coatTone, 'chest', `UPPER_ARM_${side}`, 4);
        }
      }
    }
    for (let y = 98; y <= 144; y += 1) {
      const f = (144 - y) / 46;
      const ox = sgn < 0 ? -22.8 - f * 6.8 : 21.8 + f * 6.8;
      const oz = y >= 112 ? -1.8 : -1.8 + ((112 - y) / 14) * 4.2;
      const inRx = y >= 112 ? 6.8 : 6.0 - ((112 - y) / 14) * 1.0;
      const inRz = y >= 112 ? 8.6 : 7.0 - ((112 - y) / 14) * 1.1;
      const outRx = inRx + 1.5;
      const outRz = inRz + 1.5;
      for (let dx = -10; dx <= 10; dx += 1) {
        for (let dz = -11; dz <= 11; dz += 1) {
          const qO = (dx / outRx) ** 2 + (dz / outRz) ** 2;
          const qI = (dx / inRx) ** 2 + (dz / inRz) ** 2;
          if (qO > 1.0 || qI < 1.0) continue;
          const px = Math.round(ox + dx);
          const pz = Math.round(oz + dz);
          if (y >= 112 && y <= 144 && Math.abs(px) <= 22 && pz >= -10 && pz <= 7) continue;
          const bone = y >= 112 ? `upperArm.${side}` : `forearm.${side}`;
          const region = y >= 112 ? `UPPER_ARM_${side}` : `FOREARM_${side}`;
          const cuff = y <= 103;
          const trimRing = y === 103;
          if (trimRing) {
            plot(px, y, pz, 'brass', pal.brassTone, bone, region, 4);
          } else {
            plot(px, y, pz, 'fabric', cuff ? pal.trimTone : pal.coatTone, bone, region, 5);
          }
        }
      }
    }
  }

  return out;
}

function buildRobeGrid(voxMap, lodLevel) {
  const step = lodLevel >= 1 ? 2 : 1;
  const idxMap = { fabric: 1, brass: 2, glass: 3, emissive_rune: 4 };
  let minX = Infinity, minY = Infinity, minZ = Infinity;
  let maxX = -Infinity, maxY = -Infinity, maxZ = -Infinity;
  for (const v of voxMap.values()) {
    const x = Math.floor(v.x / step);
    const y = Math.floor(v.y / step);
    const z = Math.floor(v.z / step);
    if (x < minX) minX = x;
    if (y < minY) minY = y;
    if (z < minZ) minZ = z;
    if (x > maxX) maxX = x;
    if (y > maxY) maxY = y;
    if (z > maxZ) maxZ = z;
  }
  const grid = new VoxelCraftGrid(maxX - minX + 3, maxY - minY + 3, maxZ - minZ + 3, {
    voxelSizeMeters: ROBE_VS * step,
    materialKeys: ROBE_MATS,
  });
  for (const v of voxMap.values()) {
    grid.set(Math.floor(v.x / step) - minX + 1, Math.floor(v.y / step) - minY + 1, Math.floor(v.z / step) - minZ + 1, v.color, idxMap[v.material] || 1);
  }
  return grid;
}

export function build(options = {}) {
  const opts = options && typeof options === 'object' ? options : {};
  const pal = makeApothecarySwatches(opts);
  const voxMap = weaveRobeVoxels(pal);
  const bucket = new Map();
  for (const v of voxMap.values()) {
    let arr = bucket.get(v.bone);
    if (!arr) {
      arr = [];
      bucket.set(v.bone, arr);
    }
    arr.push(v);
  }
  const wearable = {
    id: AMR_ID,
    name: ASSET_ENTRY.label,
    voxelSizeMeters: ROBE_VS,
    hostSlot: 'upper_outfit',
    rigSchema: 'voxel_v3_wearable',
    cageId: 'body_cage_8head_v1',
    mountSlot: 'outer_top',
    layer: 3,
    occludesBodyRegions: [],
    wearableParts: Array.from(bucket, ([bone, voxels]) => ({ bone, voxels })),
  };
  if (opts.mode === 'wearable') return wearable;

  const lodLevel = opts.lodLevel ?? (opts.lod === 1 ? 1 : 0);
  const grid = buildRobeGrid(voxMap, lodLevel);
  const handle = buildCraftAssetHandle(AMR_ID, grid, {
    lodLevel,
    id: AMR_ID,
    entryId: AMR_ID,
    slot: 'upper_outfit',
    hostSlot: 'upper_outfit',
    mountSlot: 'outer_top',
    mountSlots: ['outer_top'],
    layer: 3,
    shellOffsetMeters: 0.03,
    clearanceM: 0.03,
    optTier: 'G-OPT12',
    hasSplitSkirt: true,
    materialId: 'fabric',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: ROBE_VS },
  });
  const drawBatches = handle.stats?.drawBatches ?? handle.stats?.drawCalls ?? ROBE_MATS.length;
  return {
    ...handle,
    stats: { ...handle.stats, drawBatches },
    wearable,
    grid,
    materialKeys: ROBE_MATS,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: ROBE_VS },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: ROBE_VS },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
