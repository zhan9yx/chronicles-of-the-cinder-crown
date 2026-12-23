/**
 * @file src/content/packs/wardrobe/wave15c_v2/c7_cloth_hem_heavy_armor_underskirt.js
 * Wave-27B Hero Wearable v3 (lower_outfit / outer_bottom, L2): Heavy Armor Quilted Underskirt.
 * Diamond-quilted gambeson split skirt beneath 3-tier laminated iron fauld hip lames and brass hem.
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, scaleLinearHex, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const SKIRT_ID = 'c7_cloth_hem_heavy_armor_underskirt';
const VOX_M = 0.01;
const SKIRT_MATS = Object.freeze(['fabric', 'iron', 'brass', 'silk']);
const PRESERVE = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: SKIRT_ID,
  entryId: SKIRT_ID,
  label: 'Heavy Armor Quilted Underskirt',
  labelZh: '重甲衬裙',
  hostSlot: 'lower_outfit',
  slot: 'lower_outfit',
  mountSlot: 'outer_bottom',
  mountSlots: Object.freeze(['outer_bottom']),
  layer: 2,
  layerToken: 'L2',
  rigSchema: 'voxel_v3_wearable',
  cageId: 'body_cage_8head_v1',
  shellOffsetMeters: 0.026,
  clearanceM: 0.026,
  optTier: 'G-OPT12',
  hasSplitSkirt: true,
  hasDynamicCloth: false,
  voxelSizeMeters: VOX_M,
  materialId: 'fabric',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['pelvis', 'thigh.L', 'thigh.R']),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze(['PELVIS', 'THIGH_L', 'THIGH_R']),
  preserveMask: PRESERVE,
  declaredOpenings: Object.freeze(['waist', 'hem', 'slit.L', 'slit.R']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal']),
  expectedConnectedComponents: 1,
  sourceRefPath: 'src/content/packs/wardrobe/route_c_soft_cloth_parts/mastercraftPart1.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function resolveGambesonColors(options) {
  const s = options?.dyePalette && typeof options.dyePalette === 'object' ? options.dyePalette : {};
  const slate = normalizeHexNumber(s.primary, 0x454d58);
  const trim = normalizeHexNumber(s.secondary, 0x573a27);
  const iron = normalizeHexNumber(s.metal, 0x909aa4);
  const brass = normalizeHexNumber(s.accent, 0xc89a42);
  return {
    dyePalette: {
      primary: hexNumberToString(slate),
      secondary: hexNumberToString(trim),
      accent: hexNumberToString(brass),
      metal: hexNumberToString(iron),
    },
    c: {
      cloth: [scaleLinearHex(slate, 0.72), slate, scaleLinearHex(slate, 1.22), scaleLinearHex(slate, 0.56)],
      trim: [scaleLinearHex(trim, 0.78), trim, scaleLinearHex(trim, 1.22)],
      iron: [scaleLinearHex(iron, 0.75), iron, scaleLinearHex(iron, 1.18)],
      brass: [scaleLinearHex(brass, 0.78), brass, scaleLinearHex(brass, 1.18)],
    },
  };
}

function cellColor(list, x, y, z) {
  const hash = ((x >> 1) * 11 + (y >> 1) * 3 + (z >> 1) * 7) & 0x7fffffff;
  return list[hash % list.length];
}

function assembleUnderskirt(c) {
  const pts = new Map();
  const plot = (x, y, z, color, material, bone, region) => {
    pts.set(`${x},${y},${z}`, { x, y, z, color, material, bone, region });
  };

  // Pelvis belt & top fauld ring (y=89..98)
  for (let y = 89; y <= 98; y++) {
    const isBelt = y >= 93;
    const swingFlare = y <= 92 ? 4.0 : 0;
    const lameBoost = (!isBelt && y % 3 === 0) ? 0.9 : 0;
    const rxIn = 19.2;
    const rzIn = 12.0 + swingFlare;
    const thick = (isBelt ? 2.4 : 2.9) + lameBoost;

    for (let z = -21; z <= 20; z++) {
      for (let x = -25; x <= 24; x++) {
        const dx = x + 0.5;
        const dz = z + 1.0;
        if (Math.hypot(dx / rxIn, dz / rzIn) < 1.0) continue;
        if (Math.hypot(dx / (rxIn + thick), dz / (rzIn + thick)) > 1.0) continue;

        const isBuckle = isBelt && dz > 10.5 && Math.abs(dx) <= 3.0 && y >= 94 && y <= 97;
        const isRivet = isBelt && y === 95 && Math.abs(Math.round(dx)) % 5 === 0;
        const isLameEdge = !isBelt && y % 3 === 0;
        let mat = 'fabric';
        let col = cellColor(c.cloth, x, y, z);
        if (isBuckle || isLameEdge) {
          mat = 'brass';
          col = cellColor(c.brass, x, y, z);
        } else if (isRivet || !isBelt) {
          mat = 'iron';
          col = cellColor(c.iron, x, y, z);
        } else {
          mat = 'silk';
          col = cellColor(c.trim, x, y, z);
        }
        plot(x, y, z, col, mat, 'pelvis', 'PELVIS');
      }
    }
  }

  // Split padded gambeson thigh skirts (y=50..89) with laminated upper hip faulds (y=77..88)
  for (const dir of [-1, 1]) {
    const left = dir < 0;
    const bone = left ? 'thigh.L' : 'thigh.R';
    const region = left ? 'THIGH_L' : 'THIGH_R';

    for (let y = 50; y <= 88; y++) {
      const f = (88 - y) / 38;
      const isFauld = y >= 78;
      const lameFlare = isFauld ? Math.floor((88 - y) / 3) * 0.6 : 0;
      const cx = left ? (-9.2 - f * 1.8) : (8.2 + f * 1.8);
      const cz = -0.6;
      const rxIn = 9.4 + f * 1.8;
      const rzIn = 10.6 + f * 1.6;
      const thick = (isFauld ? 2.5 : 2.1) + lameFlare;

      for (let z = -17; z <= 16; z++) {
        for (let x = left ? -26 : 0; x <= (left ? -1 : 25); x++) {
          const dx = x - cx;
          const dz = z - cz;
          if (Math.hypot(dx / rxIn, dz / rzIn) < 1.0) continue;
          if (Math.hypot(dx / (rxIn + thick), dz / (rzIn + thick)) > 1.0) continue;
          if (y < 88 && left && x > -1) continue;
          if (y < 88 && !left && x < 0) continue;
          if (y >= 85 && x >= -4 && x <= 3 && z >= -10 && z <= 8) continue;

          // Deep lateral armor slit for stride
          if (y <= 76 && Math.abs(dz) <= 2.4 && Math.abs(dx) > 7.8) continue;

          const quilt = ((Math.abs(x) + y) % 6 === 0) || ((Math.abs(x - y)) % 6 === 0);
          const isHem = y <= 53;
          const isStud = y === 52 && Math.abs(Math.round(dz)) % 4 === 0;
          const isSlitEdge = y <= 76 && Math.abs(dz) <= 3.6 && Math.abs(dx) > 7.0;
          const isLameLine = isFauld && (y === 85 || y === 82 || y === 78);

          let mat = 'fabric';
          let col = quilt ? c.cloth[3] : cellColor(c.cloth, x, y, z);
          if (isLameLine || (isHem && y === 50)) {
            mat = 'brass';
            col = cellColor(c.brass, x, y, z);
          } else if (isFauld || isStud) {
            mat = 'iron';
            col = cellColor(c.iron, x, y, z);
          } else if (isHem || isSlitEdge) {
            mat = 'silk';
            col = cellColor(c.trim, x, y, z);
          }
          plot(x, y, z, col, mat, bone, region);
        }
      }
    }
  }

  return [...pts.values()];
}

function makeWearablePayload(voxels) {
  const parts = new Map();
  for (const v of voxels) {
    if (!parts.has(v.bone)) parts.set(v.bone, []);
    parts.get(v.bone).push(v);
  }
  return {
    id: SKIRT_ID,
    name: ASSET_ENTRY.label,
    voxelSizeMeters: VOX_M,
    hostSlot: 'lower_outfit',
    rigSchema: 'voxel_v3_wearable',
    cageId: 'body_cage_8head_v1',
    mountSlot: 'outer_bottom',
    layer: 2,
    occludesBodyRegions: [],
    wearableParts: ['pelvis', 'thigh.L', 'thigh.R']
      .filter((b) => parts.has(b))
      .map((bone) => ({ bone, voxels: parts.get(bone) })),
  };
}

function fillVoxelGrid(voxels, lodLevel) {
  let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity, minZ = Infinity, maxZ = -Infinity;
  for (const v of voxels) {
    if (v.x < minX) minX = v.x;
    if (v.x > maxX) maxX = v.x;
    if (v.y < minY) minY = v.y;
    if (v.y > maxY) maxY = v.y;
    if (v.z < minZ) minZ = v.z;
    if (v.z > maxZ) maxZ = v.z;
  }
  const vg = new VoxelCraftGrid(maxX - minX + 5, maxY - minY + 5, maxZ - loOrZero(minZ) + 5, {
    voxelSizeMeters: VOX_M,
    materialKeys: SKIRT_MATS,
  });
  const mTable = { fabric: 1, iron: 2, brass: 3, silk: 4 };
  for (const v of voxels) {
    if (lodLevel >= 1 && (v.y & 1)) continue;
    vg.set(v.x - minX + 2, v.y - minY + 2, v.z - minZ + 2, v.color, mTable[v.material] || 1);
  }
  return vg;
}

function loOrZero(n) {
  return Number.isFinite(n) ? n : 0;
}

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const { dyePalette, c } = resolveGambesonColors(o);
  const vox = assembleUnderskirt(c);
  const wearable = makeWearablePayload(vox);
  if (o.mode === 'wearable') return wearable;

  const lodLevel = Number.isFinite(o.lodLevel) ? o.lodLevel : (o.lod === 1 ? 1 : 0);
  const vg = fillVoxelGrid(vox, lodLevel);
  const handle = buildCraftAssetHandle(SKIRT_ID, vg, {
    lodLevel,
    id: SKIRT_ID,
    entryId: SKIRT_ID,
    slot: 'lower_outfit',
    hostSlot: 'lower_outfit',
    mountSlots: ['outer_bottom'],
    layer: 2,
    shellOffsetMeters: 0.026,
    clearanceM: 0.026,
    optTier: 'G-OPT12',
    hasSplitSkirt: true,
    materialId: 'fabric',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VOX_M },
  });
  return {
    ...handle,
    wearable,
    grid: vg,
    materialKeys: SKIRT_MATS,
    dyePalette,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VOX_M },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: VOX_M },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
