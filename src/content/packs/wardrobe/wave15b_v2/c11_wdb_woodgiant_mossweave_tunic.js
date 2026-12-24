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
const MOSS_BONES = Object.freeze(['spine', 'chest', 'shoulder.L', 'shoulder.R', 'upperArm.L', 'upperArm.R', 'forearm.L', 'forearm.R']);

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
  coverageMask: Object.freeze(['CHEST', 'BACK', 'ABDOMEN']),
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

function buildMossVoxels(moss, lichen, bark, bloom) {
  const mossDeep = adjustTone(moss, 0.72);
  const cx = -0.5;
  const cz = -1.0;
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

  for (let y = 94; y <= 148; y += 1) {
    const isSkirt = y <= 101;
    const isBelt = y >= 102 && y <= 106;
    let rx = 19.6;
    let rz = 11.8;
    if (isSkirt) {
      const f = (101 - y) / 7;
      rx = 20.8 + f * 2.8;
      rz = 12.8 + f * 2.2;
    } else if (isBelt) {
      rx = 20.0;
      rz = 12.5;
    } else if (y >= 140) {
      const f = (y - 140) / 8;
      rx = 22.0 - f * 7.2;
      rz = 14.2 - f * 3.4;
    } else {
      const f = (y - 106) / 34;
      rx = 20.2 + f * 2.6;
      rz = 12.8 + f * 1.8;
    }

    const wall = 2.0;
    const bone = y <= 115 ? 'spine' : 'chest';
    for (let z = Math.floor(cz - rz - 2); z <= Math.ceil(cz + rz + 2); z += 1) {
      for (let x = Math.floor(cx - rx - 2); x <= Math.ceil(cx + rx + 2); x += 1) {
        const dx = x - cx;
        const dz = z - cz;
        const ang = Math.atan2(dz, dx);
        const rib = Math.sin(ang * 12) * 0.4;
        const out = (dx / (rx + rib)) ** 2 + (dz / (rz + rib * 0.6)) ** 2;
        const inn = (dx / Math.max(4, rx - wall)) ** 2 + (dz / Math.max(4, rz - wall)) ** 2;
        if (out > 1.0 || inn < 1.0) continue;

        // Serrated hanging leaf-petal hem
        const petalFloor = 80 + Math.abs(Math.sin(ang * 6)) * 6.5;
        if (isSkirt && y < petalFloor) continue;
        // Wide sleeveless armholes
        if (y >= 115 && y <= 144 && Math.abs(dx) > 15.0 && z >= -10 && z <= 7) continue;
        // Deep scoop neck
        if (y >= 142 && Math.abs(dx) < 17.5 && z >= -8 && z <= 5) continue;

        const reg = bone === 'chest' ? (dz < -1 ? 'BACK' : 'CHEST') : (bone === 'spine' ? 'ABDOMEN' : 'PELVIS');
        if (isBelt) {
          const clasp = dz > 7 && Math.abs(dx) <= 2.4;
          record(x, y, z, clasp ? bloom : bark, clasp ? 'silk' : 'timber', bone, reg);
          continue;
        }
        const isVine = !isSkirt && Math.abs((y - 126) - dx * 0.6) <= 1.7;
        const isBarkPlate = y >= 116 && y <= 134 && Math.abs(dx) > 11 && (y % 4 !== 0);
        const isLichenEdge = y <= petalFloor + 2.5 || Math.sin(x * 0.7 + y * 0.5) > 0.62;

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

  // Layered leaf-cap shoulder mantles arching cleanly above both deltoids
  for (const side of [-1, 1]) {
    const tag = side < 0 ? 'L' : 'R';
    for (let y = 146; y <= 150; y += 1) {
      const f = (150 - y) / 6;
      const sx = cx + side * (17.5 + f * 6.5);
      for (let dz = -6; dz <= 5; dz += 1) {
        if (dz * dz > (6.5 - f * 1.2) ** 2 + 8) continue;
        for (let dx = -1; dx <= 1; dx += 1) {
          const px = Math.round(sx + dx);
          const pz = Math.round(cz + dz);
          // Skip interior body overlap on lower cap rim
          if (y === 144 && Math.abs(px - cx) < 20.5 && pz >= -7 && pz <= 4) continue;
          const isVeined = Math.abs(dz) <= 1 || y === 144;
          const bone = Math.abs(px - cx) <= 17.5 ? 'chest' : `shoulder.${tag}`;
          const reg = bone === 'chest' ? (pz < -1 ? 'BACK' : 'CHEST') : `UPPER_ARM_${tag}`;
          record(px, y, pz, isVeined ? lichen : bark, isVeined ? 'foliage' : 'timber', bone, reg);
        }
      }
    }
    // Anchor shoulder leaf mantle cleanly onto outer front/back torso shell (outside chest/arm bounds)
    for (let ay = 136; ay <= 145; ay += 1) {
      for (const tx of [14, 15, 16]) {
        record(cx + side * tx, ay, 8, bark, 'timber', 'chest', 'CHEST');
        record(cx + side * tx, ay, 9, lichen, 'foliage', 'chest', 'CHEST');
        record(cx + side * tx, ay, -11, bark, 'timber', 'chest', 'BACK');
        record(cx + side * tx, ay, -12, lichen, 'foliage', 'chest', 'BACK');
      }
    }
    for (let az = -11; az <= 8; az += 1) {
      record(cx + side * 16, 145, az, bark, 'timber', 'chest', az < -1 ? 'BACK' : 'CHEST');
      record(cx + side * 17, 145, az, lichen, 'foliage', 'chest', az < -1 ? 'BACK' : 'CHEST');
    }
    for (let xAbs = 16; xAbs <= 20; xAbs += 1) {
      record(cx + side * xAbs, 145, -1, bark, 'timber', 'chest', 'CHEST');
      record(cx + side * xAbs, 145, -2, bark, 'timber', 'chest', 'BACK');
    }
    for (const zf of [8, 9, 10]) {
      record(cx + side * 14, 136, zf, bark, 'timber', 'chest', 'CHEST');
    }
    for (const zb of [-10, -11, -12, -13]) {
      record(cx + side * 14, 136, zb, bark, 'timber', 'chest', 'BACK');
    }

    // Fitted mossweave sleeves on upperArm and forearm with bark/lichen wrist cuffs
    const uBone = `upperArm.${tag}`;
    const fBone = `forearm.${tag}`;
    const uReg = `UPPER_ARM_${tag}`;
    const fReg = `FOREARM_${tag}`;
    for (let y = 112; y <= 138; y += 1) {
      const t = (138 - y) / 26;
      const sx = side < 0 ? -23.0 - t * 4.8 : 22.0 + t * 4.8;
      const sz = -2.0;
      const rIn = 7.4;
      const rOut = 9.0;
      for (let x = Math.floor(sx - rOut - 1); x <= Math.ceil(sx + rOut + 1); x += 1) {
        if (side < 0 && x > -22) continue;
        if (side > 0 && x < 21) continue;
        for (let z = -12; z <= 10; z += 1) {
          const d = Math.hypot(x - sx, z - sz);
          if (d > rOut || d < rIn) continue;
          const isBand = (y === 138 || y === 126 || y === 112);
          record(x, y, z, isBand ? lichen : moss, isBand ? 'foliage' : 'fabric', uBone, uReg);
        }
      }
    }
    for (let y = 102; y <= 111; y += 1) {
      const t = (111 - y) / 9;
      const sx = side < 0 ? -27.5 - t * 1.5 : 26.5 + t * 1.5;
      const sz = -2.0 + t * 2.0;
      const isCuff = y <= 104;
      const rIn = 6.2;
      const rOut = isCuff ? 7.9 : 7.6;
      for (let x = Math.floor(sx - rOut - 1); x <= Math.ceil(sx + rOut + 1); x += 1) {
        for (let z = -11; z <= 10; z += 1) {
          const d = Math.hypot(x - sx, z - sz);
          if (d > rOut || d < rIn) continue;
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
