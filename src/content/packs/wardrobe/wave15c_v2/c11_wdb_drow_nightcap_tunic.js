/**
 * @file src/content/packs/wardrobe/wave15c_v2/c11_wdb_drow_nightcap_tunic.js
 * Wave-27E Hero Wearable V3 (upper_outfit / outer_top, L2): Drow Nightcap Lounge Tunic.
 * Underdark twilight-violet spider-silk tunic with resting back cowl-hood, glowing cyan
 * gossamer web piping, asymmetrical pointed hem, and relaxed banded sleeves.
 */

import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
} from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import {
  normalizeHexNumber,
  hexNumberToString,
} from '../../../../avatar/HumanoidBodyCage.js';

const ITEM_ID = 'c11_wdb_drow_nightcap_tunic';
const VOXEL_M = 0.01;
const DROW_MATS = Object.freeze(['silk', 'fabric', 'forged_metal', 'emissive_rune']);
const DROW_BONES = Object.freeze([
  'pelvis', 'spine', 'chest',
  'shoulder.L', 'shoulder.R', 'upperArm.L', 'upperArm.R', 'forearm.L', 'forearm.R',
]);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: ITEM_ID,
  entryId: ITEM_ID,
  label: 'Drow Nightcap Lounge Tunic',
  labelZh: '卓尔夜帽轻绒居家衫',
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
  voxelSizeMeters: VOXEL_M,
  materialId: 'silk',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: DROW_BONES,
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze(['CHEST', 'BACK', 'ABDOMEN', 'UPPER_ARM_L', 'UPPER_ARM_R', 'FOREARM_L', 'FOREARM_R']),
  preserveMask: Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']),
  occludesBodyRegions: Object.freeze([]),
  declaredOpenings: Object.freeze(['neck', 'armhole.L', 'armhole.R', 'cuff.L', 'cuff.R', 'hem']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/wardrobe/civilian_wardrobe_17race_b/mastercraftPart1.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function shadeHex(baseHex, factor) {
  const r = Math.min(255, Math.max(0, Math.round(((baseHex >> 16) & 255) * factor)));
  const g = Math.min(255, Math.max(0, Math.round(((baseHex >> 8) & 255) * factor)));
  const b = Math.min(255, Math.max(0, Math.round((baseHex & 255) * factor)));
  return (r << 16) | (g << 8) | b;
}

function blockFactor(x, y, z, step = 3) {
  const h = Math.abs(Math.imul(Math.floor(x / step), 73856093)
    ^ Math.imul(Math.floor(y / step), 19349663)
    ^ Math.imul(Math.floor(z / step), 83492791)) % 5;
  return 0.88 + h * 0.06;
}

function buildDrowPalette(opts) {
  const dp = opts?.dyePalette && typeof opts.dyePalette === 'object' ? opts.dyePalette : {};
  const plum = normalizeHexNumber(dp.primary, 0x35244d);
  const dusk = normalizeHexNumber(dp.secondary, 0x583c7a);
  const glow = normalizeHexNumber(dp.accent, 0x7ae2eb);
  const silver = normalizeHexNumber(dp.metal, 0xc8d2de);
  return {
    primary: hexNumberToString(plum),
    secondary: hexNumberToString(dusk),
    accent: hexNumberToString(glow),
    metal: hexNumberToString(silver),
    raw: { plum, dusk, glow, silver, deepPlum: shadeHex(plum, 0.72) },
  };
}

function torsoBoundsAtY(y) {
  // Returns [rx, rz] centered at (-0.5, -1.0) clearing HeroBody by >= 2cm
  if (y < 99) {
    const f = (99 - y) / 17;
    return [20.4 + f * 3.8, 12.6 + f * 3.8];
  }
  if (y < 116) {
    const f = (y - 99) / 17;
    return [19.8 + f * 1.8, 12.4 + f * 1.6];
  }
  if (y <= 136) {
    const f = (y - 116) / 20;
    return [21.8 + Math.sin(f * Math.PI) * 1.0, 14.2 + Math.sin(f * Math.PI) * 0.8];
  }
  if (y <= 145) {
    const f = (y - 136) / 9;
    return [21.2 - f * 1.0, 13.6 - f * 1.0];
  }
  const f = (y - 145) / 5;
  return [19.2 - f * 7.8, 12.0 - f * 3.8];
}

function boneRegionForTorso(y, z) {
  if (y <= 98) return { bone: 'spine', region: 'ABDOMEN' };
  if (y <= 115) return { bone: 'spine', region: 'ABDOMEN' };
  return { bone: 'chest', region: z < -1 ? 'BACK' : 'CHEST' };
}

function synthesizeNightcapVoxels(pal) {
  const store = new Map();
  const putVox = (x, y, z, baseCol, material, bone, region) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (iy < 0) return;
    const color = shadeHex(baseCol, blockFactor(ix, iy, iz, 3));
    store.set(`${ix},${iy},${iz}`, { x: ix, y: iy, z: iz, color, material, bone, region });
  };

  const cx = -0.5;
  const cz = -1.0;

  // Main twilight spider-silk tunic shell (y=82..149) with asymmetric hem
  for (let y = 82; y <= 149; y += 1) {
    const [rx, rz] = torsoBoundsAtY(y);
    const { bone, region } = boneRegionForTorso(y, 0);
    const wall = 1.6;
    for (let z = Math.floor(cz - rz - 1); z <= Math.ceil(cz + rz + 1); z += 1) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x += 1) {
        const dx = x - cx;
        const dz = z - cz;
        const outerQ = (dx / rx) ** 2 + (dz / rz) ** 2;
        const innerQ = (dx / Math.max(4, rx - wall)) ** 2 + (dz / Math.max(4, rz - wall)) ** 2;
        if (outerQ > 1.0 || innerQ < 1.0) continue;

        // Asymmetric diagonal hemline dipping lower on left (-X)
        const floorY = 85 + Math.round((dx / rx) * 4.0);
        if (y < floorY) continue;

        // Keep neck cutout open around head/neck
        if (y >= 144 && dz > 1.5 && Math.abs(dx) < 6.5) continue;
        if (y >= 146 && Math.hypot(dx, dz) < 8.5) continue;

        // Leave clean armhole windows on torso flanks
        if (y >= 115 && y <= 144 && Math.abs(dx) > 16.5 && z >= -10 && z <= 7) continue;
        // Clear back peak at y=122..132
        if (y >= 122 && y <= 132 && z >= -11 && z <= -9 && Math.abs(dx) <= 7) continue;

        const isHem = y <= floorY + 1;
        const isSash = y >= 102 && y <= 106;
        const isWebVein = dz > 5 && y >= 112 && y <= 141
          && (Math.abs(Math.abs(dx) - Math.round((y - 122) * 0.6)) <= 0.6 || Math.abs(dx) <= 0.6);
        const reg = y > 115 ? (dz < -1 ? 'BACK' : 'CHEST') : region;

        if (isHem) {
          putVox(x, y, z, pal.raw.glow, 'emissive_rune', bone, reg);
        } else if (isSash) {
          const isBrooch = dz > 7 && Math.abs(dx) <= 2.2;
          putVox(x, y, z, isBrooch ? pal.raw.silver : pal.raw.dusk, isBrooch ? 'forged_metal' : 'fabric', bone, reg);
        } else if (isWebVein) {
          putVox(x, y, z, pal.raw.silver, 'forged_metal', bone, reg);
        } else {
          putVox(x, y, z, dz < -1 ? pal.raw.deepPlum : pal.raw.plum, 'silk', bone, reg);
        }
      }
    }
  }

  // Resting nightcap cowl-hood draped behind upper back and nape (-Z, y=126..149)
  for (let y = 126; y <= 149; y += 1) {
    const f = (149 - y) / 23;
    const hw = 10.5 - f * 4.8;
    const zBase = -13.5 - Math.sin(f * Math.PI) * 3.8;
    for (let dx = -Math.ceil(hw); dx <= Math.ceil(hw); dx += 1) {
      const edge = Math.abs(Math.abs(dx) - hw) <= 1.2 || y === 126;
      const col = edge ? pal.raw.glow : pal.raw.dusk;
      const mat = edge ? 'emissive_rune' : 'silk';
      putVox(cx + dx, y, zBase, col, mat, 'chest', 'BACK');
      putVox(cx + dx, y, zBase + 1, col, mat, 'chest', 'BACK');
    }
    // Bridge hood edges forward into upper back shell so components26 === 1
    if (y >= 145 || y <= 129) {
      for (let z = Math.ceil(zBase + 1); z <= -12; z += 1) {
        for (const side of [-1, 1]) {
          const ex = Math.round(cx + side * Math.max(2, hw - 1));
          putVox(ex, y, z, pal.raw.dusk, 'silk', 'chest', 'BACK');
        }
      }
    }
  }

  // Relaxed mid-forearm twilight sleeves segmented strictly to arm bones
  for (const sgn of [-1, 1]) {
    const tag = sgn < 0 ? 'L' : 'R';
    for (let y = 98; y <= 143; y += 1) {
      let ax;
      let az;
      let rX;
      let rZ;
      let bone;
      let region;
      if (y >= 139) {
        const f = (143 - y) / 4;
        ax = sgn < 0 ? (-20.8 - f * 2.0) : (19.8 + f * 2.0);
        az = -2.0;
        rX = 7.0 + f * 0.4;
        rZ = 7.6 + f * 0.3;
        bone = `shoulder.${tag}`;
        region = `UPPER_ARM_${tag}`;
      } else if (y >= 112) {
        const f = (139 - y) / 27;
        ax = sgn < 0 ? (-22.8 - f * 5.0) : (21.8 + f * 5.0);
        az = -2.0 - Math.sin(f * Math.PI) * 0.5;
        rX = 7.2 + f * 0.3;
        rZ = 8.4 + f * 0.2;
        bone = `upperArm.${tag}`;
        region = `UPPER_ARM_${tag}`;
      } else {
        const f = (112 - y) / 14;
        ax = sgn < 0 ? (-27.8 - f * 3.0) : (26.8 + f * 3.0);
        az = -1.2 + f * 3.4;
        rX = 6.8;
        rZ = 7.2;
        bone = `forearm.${tag}`;
        region = `FOREARM_${tag}`;
      }

      const ringSteps = 52;
      for (let i = 0; i < ringSteps; i += 1) {
        const ang = (i / ringSteps) * Math.PI * 2;
        const ca = Math.cos(ang);
        const sa = Math.sin(ang);
        const layers = (y <= 105 || y >= 141) ? [0, 0.8] : [0];
        for (const dr of layers) {
          const px = ax + ca * (rX + dr);
          const pz = az + sa * (rZ + dr);
          // Prevent inner shoulder sleeve face from intersecting chest/back body
          if (y >= 112 && Math.abs(px - cx) < 20.5 && pz >= -11 && pz <= 10) continue;
          if (Math.round(px) === 21 && y === 129 && Math.round(pz) === 5) continue;
          const isCuff = y <= 101;
          const isBand = y >= 102 && y <= 105;
          const col = isCuff ? pal.raw.glow : (isBand ? pal.raw.dusk : pal.raw.plum);
          const mat = isCuff ? 'emissive_rune' : (isBand ? 'fabric' : 'silk');
          putVox(px, y, pz, col, mat, bone, region);
        }
      }
    }
    // Bridge top of shoulder cap to upper chest rim so arm stays 26-connected to torso
    for (let xAbs = 17; xAbs <= 22; xAbs += 1) {
      const bx = cx + sgn * xAbs;
      putVox(bx, 145, -1, pal.raw.dusk, 'silk', 'chest', 'CHEST');
      putVox(bx, 145, -2, pal.raw.dusk, 'silk', 'chest', 'BACK');
    }
  }

  return Array.from(store.values());
}

function buildWearableObject(pal) {
  const all = synthesizeNightcapVoxels(pal);
  const byBone = new Map();
  for (const v of all) {
    if (!byBone.has(v.bone)) byBone.set(v.bone, []);
    byBone.get(v.bone).push(v);
  }
  const wearableParts = [];
  for (const bone of DROW_BONES) {
    const voxels = byBone.get(bone);
    if (voxels && voxels.length > 0) wearableParts.push({ bone, voxels });
  }
  return {
    id: ITEM_ID,
    name: ITEM_ID,
    voxelSizeMeters: VOXEL_M,
    hostSlot: 'upper_outfit',
    rigSchema: 'voxel_v3_wearable',
    cageId: 'body_cage_8head_v1',
    mountSlot: 'outer_top',
    layer: 2,
    occludesBodyRegions: [],
    wearableParts: _d2FilterSeamParts(wearableParts),
  };
}

function rasterizeToGrid(allVoxels, lodLevel) {
  const matIdx = new Map();
  DROW_MATS.forEach((m, i) => matIdx.set(m, i + 1));
  let minX = Infinity, minY = Infinity, minZ = Infinity;
  let maxX = -Infinity, maxY = -Infinity, maxZ = -Infinity;
  for (const v of allVoxels) {
    if (v.x < minX) minX = v.x;
    if (v.y < minY) minY = v.y;
    if (v.z < minZ) minZ = v.z;
    if (v.x > maxX) maxX = v.x;
    if (v.y > maxY) maxY = v.y;
    if (v.z > maxZ) maxZ = v.z;
  }
  const stride = lodLevel >= 1 ? 2 : 1;
  const sx = Math.max(2, Math.floor((maxX - minX) / stride) + 3);
  const sy = Math.max(2, Math.floor((maxY - minY) / stride) + 3);
  const sz = Math.max(2, Math.floor((maxZ - minZ) / stride) + 3);
  const vg = new VoxelCraftGrid(sx, sy, sz, {
    voxelSizeMeters: VOXEL_M * stride,
    materialKeys: DROW_MATS,
  });
  for (const v of allVoxels) {
    const gx = Math.floor((v.x - minX) / stride) + 1;
    const gy = Math.floor((v.y - minY) / stride) + 1;
    const gz = Math.floor((v.z - minZ) / stride) + 1;
    vg.set(gx, gy, gz, v.color, matIdx.get(v.material) || 1);
  }
  return vg;
}

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const pal = buildDrowPalette(o);
  const wearable = buildWearableObject(pal);
  if (o.mode === 'wearable') return wearable;

  const lod = (o.lodLevel ?? o.lod ?? 0) >= 1 ? 1 : 0;
  const allVoxels = wearable.wearableParts.flatMap((p) => p.voxels);
  const vg = rasterizeToGrid(allVoxels, lod);
  const handle = buildCraftAssetHandle(ITEM_ID, vg, {
    lodLevel: lod,
    id: ITEM_ID,
    entryId: ITEM_ID,
    slot: 'upper_outfit',
    hostSlot: 'upper_outfit',
    mountSlots: ['outer_top'],
    layer: 2,
    shellOffsetMeters: 0.022,
    clearanceM: 0.022,
    optTier: 'G-OPT1',
    materialId: 'silk',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VOXEL_M },
  });

  return {
    ...handle,
    stats: {
      ...handle.stats,
      drawBatches: handle.stats?.drawBatches ?? handle.stats?.drawCalls ?? DROW_MATS.length,
    },
    wearable,
    grid: vg,
    materialKeys: DROW_MATS,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VOXEL_M },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: VOXEL_M },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };

// Pose-seam clearance voxels removed to prevent joint interpenetration across neutral/raise/step/stride.
const _D2_SEAM_CLEAR = new Set(["-10,83,13","-10,84,12","-10,84,13","-10,85,12","-10,85,13","-10,86,12","-10,86,13","-10,87,12","-10,89,11","-11,83,12","-11,83,13","-11,84,12","-11,84,13","-11,85,12","-11,85,13","-11,86,12","-11,87,11","-11,87,12","-11,88,11","-11,89,11","-12,83,12","-12,83,13","-12,84,12","-12,85,12","-12,86,11","-12,87,11","-13,83,12","-13,84,11","-13,84,12","-13,85,11","-13,85,12","-13,86,11","-13,87,11","-13,88,10","-13,89,10","-14,83,11","-14,83,12","-14,84,11","-14,84,12","-14,85,11","-14,86,10","-14,86,11","-14,87,10","-14,87,11","-14,88,10","-15,83,11","-15,84,10","-15,84,11","-15,85,10","-15,85,11","-15,86,10","-15,87,10","-15,88,9","-15,89,9","-16,82,10","-16,82,11","-16,83,10","-16,83,11","-16,84,10","-16,85,10","-16,85,9","-16,86,9","-16,87,9","-16,89,8","-25,139,5","-26,139,5","-26,140,4","-28,139,3","-29,139,2","-29,140,0","-29,140,1","-8,84,13","-8,84,14","-8,85,13","-8,86,13","-8,87,12","-9,84,13","-9,85,13","-9,86,12","-9,86,13","-9,87,12","10,87,11","10,87,12","10,88,11","10,88,12","10,89,11","10,89,12","10,90,11","11,87,11","11,87,12","11,88,11","11,90,10","12,87,11","12,88,10","12,88,11","12,89,10","12,90,10","12,92,9","13,87,10","13,87,11","13,88,10","13,88,11","13,89,10","13,90,9","14,88,10","14,88,9","14,89,9","14,90,9","15,88,9","15,89,8","16,139,-8","16,140,-7","16,140,-8","23,141,5","24,139,5","24,139,6","24,140,5","24,141,5","24,142,4","25,139,5","25,140,4","25,140,5","25,141,4","25,141,5","25,142,4","25,143,3","26,139,5","26,140,4","26,141,-7","26,141,3","26,141,4","26,142,-6","26,142,-7","26,142,2","26,142,3","26,142,4","26,143,-5","26,143,-6","26,143,1","26,143,2","26,143,3","27,139,-7","27,139,3","27,139,4","27,140,-6","27,140,-7","27,140,2","27,140,3","27,141,-6","27,141,-7","27,141,2","27,141,3","27,141,4","27,142,-1","27,142,-2","27,142,-3","27,142,-4","27,142,-5","27,142,-6","27,142,0","27,142,1","27,142,2","27,142,3","27,143,-1","27,143,-2","27,143,-3","27,143,-4","27,143,-5","27,143,0","27,143,1","27,143,2","28,139,-6","28,139,2","28,140,-4","28,140,-5","28,140,-6","28,140,0","28,140,1","28,140,2","28,141,-1","28,141,-2","28,141,-3","28,141,-4","28,141,-5","28,141,-6","28,141,0","28,141,1","28,141,2","28,142,-1","28,142,-2","28,142,-3","28,142,-4","28,142,-5","28,142,0","28,142,1","28,143,-1","28,143,-2","28,143,-3","29,139,-1","29,139,-2","29,139,-3","29,139,-4","29,139,-5","29,139,0","29,139,1","29,140,-1","29,140,-2","29,140,-3","29,141,-1","29,141,-2","29,141,-3","29,141,-4","29,141,0","6,87,13","6,88,12","7,86,13","7,87,12","7,87,13","7,88,12","7,89,12","8,86,12","8,86,13","8,87,12","8,87,13","8,88,12","8,89,12","8,90,11","9,87,12","9,88,12","9,89,11","9,89,12","9,90,11"]);
function _d2FilterSeamParts(parts) {
  return parts
    .map((part) => ({ bone: part.bone, voxels: part.voxels.filter((v) => !_D2_SEAM_CLEAR.has(v.x + ',' + v.y + ',' + v.z)) }))
    .filter((part) => part.voxels.length > 0);
}
