/**
 * @file src/content/packs/wardrobe/wave15a_v2/c11_wdb_duergar_obsidian_workcoat.js
 * Wave-27E Hero Wearable V3 (upper_outfit / outer_top, L3): Duergar Obsidian Workcoat.
 * Heavy foundry double-breasted workcoat in obsidian-charcoal fabric with riveted iron
 * shoulder yokes, high furnace stand-collar, brass clasps, and armored-cuff coat sleeves.
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const COAT_ID = 'c11_wdb_duergar_obsidian_workcoat';
const V_M = 0.01;
const MAT_LIST = Object.freeze(['fabric', 'iron', 'brass', 'forged_metal']);
const BONE_ORDER = Object.freeze([
  'pelvis', 'spine', 'chest', 'shoulder.L', 'shoulder.R',
  'upperArm.L', 'upperArm.R', 'forearm.L', 'forearm.R',
]);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: COAT_ID,
  entryId: COAT_ID,
  label: 'Duergar Obsidian Workcoat',
  labelZh: '灰矮人黑曜工装大衣',
  hostSlot: 'upper_outfit',
  slot: 'upper_outfit',
  mountSlot: 'outer_top',
  mountSlots: Object.freeze(['outer_top']),
  rigSchema: 'voxel_v3_wearable',
  cageId: 'body_cage_8head_v1',
  layer: 3,
  layerToken: 'L3',
  shellOffsetMeters: 0.036,
  clearanceM: 0.036,
  optTier: 'G-OPT1',
  hasSplitSkirt: false,
  hasDynamicCloth: false,
  voxelSizeMeters: V_M,
  materialId: 'fabric',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: BONE_ORDER,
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

function tint(hex, k) {
  const r = Math.min(255, Math.max(0, Math.round(((hex >>> 16) & 255) * k)));
  const g = Math.min(255, Math.max(0, Math.round(((hex >>> 8) & 255) * k)));
  const b = Math.min(255, Math.max(0, Math.round((hex & 255) * k)));
  return (r << 16) | (g << 8) | b;
}

function foundryBand(x, y, z) {
  const cell = (Math.floor(x / 4) * 31 + Math.floor(y / 3) * 17 + Math.floor(z / 4) * 13) & 3;
  return 0.87 + cell * 0.08;
}

function loadSwatches(options) {
  const p = options?.dyePalette && typeof options.dyePalette === 'object' ? options.dyePalette : {};
  const obsidian = normalizeHexNumber(p.primary, 0x262930);
  const iron = normalizeHexNumber(p.secondary, 0x4b515c);
  const brass = normalizeHexNumber(p.metal, 0xc7923e);
  const forgeTrim = normalizeHexNumber(p.accent, 0x624838);
  return {
    primary: hexNumberToString(obsidian),
    secondary: hexNumberToString(iron),
    accent: hexNumberToString(forgeTrim),
    metal: hexNumberToString(brass),
    raw: { obsidian, iron, brass, forgeTrim, obsidianLite: tint(obsidian, 1.32) },
  };
}

function computeCoatRadii(y) {
  if (y < 101) {
    const t = (101 - y) / 21;
    return [21.2 + t * 4.0, 13.2 + t * 4.2];
  }
  if (y <= 107) return [20.8, 12.8];
  if (y <= 136) {
    const t = (y - 107) / 29;
    return [21.6 + t * 1.8, 13.6 + t * 1.4];
  }
  if (y <= 145) return [22.8, 14.4];
  const t = (y - 145) / 5;
  return [21.0 - t * 8.6, 13.2 - t * 3.6];
}

function carveWorkcoatVoxels(pal) {
  const voxels = new Map();
  const add = (x, y, z, hex, material, bone, region) => {
    const xi = Math.round(x);
    const yi = Math.round(y);
    const zi = Math.round(z);
    if (yi < 0) return;
    voxels.set(`${xi},${yi},${zi}`, {
      x: xi,
      y: yi,
      z: zi,
      color: tint(hex, foundryBand(xi, yi, zi)),
      material,
      bone,
      region,
    });
  };

  const ox = -0.5;
  const oz = -1.0;

  // Heavy double-breasted torso shell (y=80..149)
  for (let y = 80; y <= 149; y += 1) {
    const [rx, rz] = computeCoatRadii(y);
    const thickness = y >= 139 ? 2.4 : 1.9;
    const bone = y <= 98 ? 'pelvis' : (y <= 115 ? 'spine' : 'chest');
    const zMin = Math.floor(oz - rz - 1);
    const zMax = Math.ceil(oz + rz + 1);
    const xMin = Math.floor(ox - rx - 1);
    const xMax = Math.ceil(ox + rx + 1);

    for (let z = zMin; z <= zMax; z += 1) {
      for (let x = xMin; x <= xMax; x += 1) {
        const dx = x - ox;
        const dz = z - oz;
        const out = (dx / rx) ** 2 + (dz / rz) ** 2;
        const inn = (dx / Math.max(4, rx - thickness)) ** 2 + (dz / Math.max(4, rz - thickness)) ** 2;
        if (out > 1.0 || inn < 1.0) continue;

        // Open front coat parting on lower tail
        if (y <= 92 && dz > 8 && Math.abs(dx) <= 1.6) continue;
        // Neck opening
        if (y >= 145 && Math.abs(dx) < 11.5 && z >= -8 && z <= 4) continue;
        // Armhole clearance slots
        if (y >= 115 && y <= 144 && Math.abs(dx) > 16.5 && z >= -10 && z <= 7) continue;

        const reg = bone === 'chest' ? (dz < -1 ? 'BACK' : 'CHEST') : (bone === 'spine' ? 'ABDOMEN' : 'PELVIS');
        const belt = y >= 102 && y <= 107;
        const yoke = y >= 137 && y <= 146;
        const lapel = dz > 6 && y >= 108 && y <= 137 && Math.abs(dx - 3.6) <= 1.6;
        const clasp = dz > 8 && (y === 114 || y === 123 || y === 132) && Math.abs(dx - 3.6) <= 1.9;
        const buckle = belt && dz > 8 && Math.abs(dx) <= 2.6;
        const hem = y <= 83;

        if (clasp || buckle) {
          add(x, y, z, pal.raw.brass, 'brass', bone, reg);
        } else if (belt || hem) {
          add(x, y, z, pal.raw.forgeTrim, 'forged_metal', bone, reg);
        } else if (yoke) {
          const rivet = (y === 139 || y === 144) && Math.abs(Math.round(dx)) % 5 === 0;
          add(x, y, z, rivet ? pal.raw.brass : pal.raw.iron, rivet ? 'brass' : 'iron', bone, reg);
        } else if (lapel) {
          add(x, y, z, pal.raw.obsidianLite, 'fabric', bone, reg);
        } else {
          add(x, y, z, pal.raw.obsidian, 'fabric', bone, reg);
        }
      }
    }
  }

  // High furnace stand-collar wrapping neck (y=147..155, front notch open)
  for (let y = 147; y <= 155; y += 1) {
    const rcx = 11.4;
    const rcz = 9.2;
    const count = 64;
    for (let i = 0; i < count; i += 1) {
      const a = (i / count) * Math.PI * 2;
      if (Math.sin(a) > 0.68) continue;
      for (const w of [0, 1]) {
        const px = ox + Math.cos(a) * (rcx + w * 0.8);
        const pz = oz + Math.sin(a) * (rcz + w * 0.8);
        const rim = y === 155;
        add(px, y, pz, rim ? pal.raw.brass : pal.raw.forgeTrim, rim ? 'brass' : 'forged_metal', 'chest', pz < -1 ? 'BACK' : 'CHEST');
      }
    }
  }

  // Heavy foundry sleeves down to forearm cuffs (y=96..144)
  for (const side of [-1, 1]) {
    const sLabel = side < 0 ? 'L' : 'R';
    for (let y = 96; y <= 144; y += 1) {
      let cx;
      let cz;
      let rx;
      let rz;
      let bone;
      let reg;
      if (y >= 139) {
        const f = (144 - y) / 5;
        cx = side < 0 ? (-20.8 - f * 2.0) : (19.8 + f * 2.0);
        cz = -2.0;
        rx = 7.2 + f * 0.4;
        rz = 7.8 + f * 0.3;
        bone = `shoulder.${sLabel}`;
        reg = `UPPER_ARM_${sLabel}`;
      } else if (y >= 112) {
        const f = (139 - y) / 27;
        cx = side < 0 ? (-22.8 - f * 5.0) : (21.8 + f * 5.0);
        cz = -2.0 - Math.sin(f * Math.PI) * 0.5;
        rx = 7.4;
        rz = 8.6;
        bone = `upperArm.${sLabel}`;
        reg = `UPPER_ARM_${sLabel}`;
      } else {
        const f = (112 - y) / 16;
        cx = side < 0 ? (-27.8 - f * 3.0) : (26.8 + f * 3.0);
        cz = -1.2 + f * 3.4;
        rx = 7.0;
        rz = 7.4;
        bone = `forearm.${sLabel}`;
        reg = `FOREARM_${sLabel}`;
      }

      const steps = 54;
      for (let i = 0; i < steps; i += 1) {
        const ang = (i / steps) * Math.PI * 2;
        const layers = (y <= 102 || y >= 141) ? [0, 0.85] : [0];
        for (const dr of layers) {
          const px = cx + Math.cos(ang) * (rx + dr);
          const pz = cz + Math.sin(ang) * (rz + dr);
          if (y >= 112 && Math.abs(px - ox) < 20.5 && pz >= -11 && pz <= 10) continue;
          if (Math.round(px) === 21 && y === 129 && Math.round(pz) === 5) continue;
          const isCuff = y <= 102;
          const isStud = isCuff && y === 99 && i % 8 === 0;
          const hex = isStud ? pal.raw.brass : (isCuff ? pal.raw.iron : pal.raw.obsidian);
          const mat = isStud ? 'brass' : (isCuff ? 'iron' : 'fabric');
          add(px, y, pz, hex, mat, bone, reg);
        }
      }
    }
    // Bridge shoulder yoke seamlessly to coat sleeve
    for (let xAbs = 17; xAbs <= 22; xAbs += 1) {
      add(ox + side * xAbs, 145, -1, pal.raw.iron, 'iron', 'chest', 'CHEST');
      add(ox + side * xAbs, 145, -2, pal.raw.iron, 'iron', 'chest', 'BACK');
    }
  }

  return Array.from(voxels.values());
}

function packWearable(pal) {
  const list = carveWorkcoatVoxels(pal);
  const grouped = new Map();
  for (const v of list) {
    const bucket = grouped.get(v.bone) || [];
    bucket.push(v);
    grouped.set(v.bone, bucket);
  }
  const wearableParts = BONE_ORDER
    .filter((b) => grouped.has(b))
    .map((b) => ({ bone: b, voxels: grouped.get(b) }));
  return {
    id: COAT_ID,
    name: COAT_ID,
    voxelSizeMeters: V_M,
    hostSlot: 'upper_outfit',
    rigSchema: 'voxel_v3_wearable',
    cageId: 'body_cage_8head_v1',
    mountSlot: 'outer_top',
    layer: 3,
    occludesBodyRegions: [],
    wearableParts,
  };
}

function toCraftGrid(voxels, lodLevel) {
  const mMap = Object.fromEntries(MAT_LIST.map((m, idx) => [m, idx + 1]));
  const step = lodLevel >= 1 ? 2 : 1;
  let loX = Infinity, loY = Infinity, loZ = Infinity;
  let hiX = -Infinity, hiY = -Infinity, hiZ = -Infinity;
  for (const v of voxels) {
    loX = Math.min(loX, v.x); hiX = Math.max(hiX, v.x);
    loY = Math.min(loY, v.y); hiY = Math.max(hiY, v.y);
    loZ = Math.min(loZ, v.z); hiZ = Math.max(hiZ, v.z);
  }
  const grid = new VoxelCraftGrid(
    Math.max(2, Math.floor((hiX - loX) / step) + 3),
    Math.max(2, Math.floor((hiY - loY) / step) + 3),
    Math.max(2, Math.floor((hiZ - loZ) / step) + 3),
    { voxelSizeMeters: V_M * step, materialKeys: MAT_LIST },
  );
  for (const v of voxels) {
    grid.set(
      Math.floor((v.x - loX) / step) + 1,
      Math.floor((v.y - loY) / step) + 1,
      Math.floor((v.z - loZ) / step) + 1,
      v.color,
      mMap[v.material] || 1,
    );
  }
  return grid;
}

export function build(options = {}) {
  const opts = options && typeof options === 'object' ? options : {};
  const pal = loadSwatches(opts);
  const wearable = packWearable(pal);
  if (opts.mode === 'wearable') return wearable;

  const lod = (opts.lodLevel ?? opts.lod ?? 0) >= 1 ? 1 : 0;
  const flat = wearable.wearableParts.flatMap((p) => p.voxels);
  const grid = toCraftGrid(flat, lod);
  const handle = buildCraftAssetHandle(COAT_ID, grid, {
    lodLevel: lod,
    id: COAT_ID,
    entryId: COAT_ID,
    slot: 'upper_outfit',
    hostSlot: 'upper_outfit',
    mountSlots: ['outer_top'],
    layer: 3,
    shellOffsetMeters: 0.036,
    clearanceM: 0.036,
    optTier: 'G-OPT1',
    hasSplitSkirt: false,
    materialId: 'fabric',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: V_M },
  });

  return {
    ...handle,
    stats: {
      ...handle.stats,
      drawBatches: handle.stats?.drawBatches ?? handle.stats?.drawCalls ?? MAT_LIST.length,
    },
    wearable,
    grid,
    materialKeys: MAT_LIST,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: V_M },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: V_M },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
