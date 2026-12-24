/**
 * @file src/content/packs/wardrobe/wave11c_v2/c11_wda_hlf_harvest_wheat_blouse.js
 * Wave-27E Hero Wearable v3 (L2, outer_top): Halfling Harvest Wheat Linen Blouse.
 * Cream linen blouse with puffed peasant sleeves, wheat-gold laced bodice corset, and scalloped peplum hem.
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const BLOUSE_ID = 'c11_wda_hlf_harvest_wheat_blouse';
const VOX = 0.01;
const MAT_LIST = Object.freeze(['fabric', 'silk', 'brass']);
const KEEP_REGIONS = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: BLOUSE_ID,
  entryId: BLOUSE_ID,
  label: 'Harvest Wheat Linen Blouse',
  labelZh: '丰收麦穗亚麻短衫',
  hostSlot: 'upper_outfit',
  slot: 'upper_outfit',
  mountSlot: 'outer_top',
  mountSlots: Object.freeze(['outer_top']),
  layer: 2,
  layerToken: 'L2',
  shellOffsetMeters: 0.02,
  clearanceM: 0.02,
  optTier: 'G-OPT1',
  hasSplitSkirt: false,
  hasDynamicCloth: false,
  voxelSizeMeters: VOX,
  rigSchema: 'voxel_v3_wearable',
  cageId: 'body_cage_8head_v1',
  materialId: 'fabric',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['spine', 'chest', 'upperArm.L', 'upperArm.R']),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze(['TORSO', 'BACK']),
  preserveMask: KEEP_REGIONS,
  declaredOpenings: Object.freeze(['neck_window', 'sleeve.L', 'sleeve.R', 'waist_open']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/wardrobe/civilian_wardrobe_17race_a/mastercraftPart2.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function clampByte(v) {
  return v < 0 ? 0 : v > 255 ? 255 : v | 0;
}

function shadeHex(baseHex, delta) {
  const r = clampByte(((baseHex >> 16) & 255) + delta);
  const g = clampByte(((baseHex >> 8) & 255) + delta);
  const b = clampByte((baseHex & 255) + delta);
  return (r << 16) | (g << 8) | b;
}

function blockJitter(x, y, z, step = 3) {
  const bx = Math.floor(x / step);
  const by = Math.floor(y / step);
  const bz = Math.floor(z / step);
  const h = (bx * 73856093 ^ by * 19349663 ^ bz * 83492791) & 15;
  return h < 4 ? -12 : h < 8 ? -5 : h < 12 ? 4 : 10;
}

// Piecewise safe inner envelope (p=2.4) strictly outside HeroBody torso
const TORSO_PROFILE = [
  [88, 16.5, 9.8],
  [94, 17.5, 10.0],
  [99, 16.4, 9.8],
  [104, 14.8, 9.2],
  [109, 15.6, 9.2],
  [114, 16.6, 10.0],
  [119, 17.8, 10.2],
  [124, 19.2, 11.4],
  [128, 19.6, 12.2],
  [134, 19.9, 12.0],
  [138, 19.0, 11.8],
  [142, 17.8, 10.2],
  [145, 13.8, 8.6],
];

function sampleInner(y) {
  if (y <= TORSO_PROFILE[0][0]) return [TORSO_PROFILE[0][1], TORSO_PROFILE[0][2]];
  for (let i = 1; i < TORSO_PROFILE.length; i++) {
    const [y1, rx1, rz1] = TORSO_PROFILE[i];
    if (y <= y1) {
      const [y0, rx0, rz0] = TORSO_PROFILE[i - 1];
      const t = (y - y0) / (y1 - y0);
      return [rx0 + (rx1 - rx0) * t, rz0 + (rz1 - rz0) * t];
    }
  }
  const last = TORSO_PROFILE[TORSO_PROFILE.length - 1];
  return [last[1], last[2]];
}

function assembleBlouseVoxels(palette) {
  const map = new Map();
  const put = (x, y, z, color, material, bone, region) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (bone === 'chest' && iy === 140 && iz <= -8 && Math.abs(ix) >= 16) return;
    const canonRegion = (bone === 'chest' && region.startsWith('UPPER_ARM')) ? (iz >= -1 ? 'CHEST' : 'BACK') : region;
    map.set(`${ix},${iy},${iz}`, { x: ix, y: iy, z: iz, color, material, bone, region: canonRegion });
  };

  const linenBase = palette.linen;
  const wheatBase = palette.wheat;
  const corsetBase = palette.corset;
  const brassBase = palette.brass;

  const cx = -0.5;
  const cz = -1.0;

  // Peplum blouse torso shell (y=94..143)
  for (let y = 94; y <= 143; y++) {
    const [inRx, inRz] = sampleInner(y);
    const isPelvis = y <= 98;
    const isSpine = y >= 99 && y <= 115;
    const bone = y <= 115 ? 'spine' : 'chest';
    const peplumFlare = isPelvis ? (98 - y) * 0.25 : 0;
    const wall = isSpine ? 2.0 : 2.1;
    const rxIn = inRx + 0.6 + peplumFlare;
    const rzIn = inRz + 0.6 + peplumFlare * 0.7;
    const rxOut = rxIn + wall;
    const rzOut = rzIn + wall;

    for (let x = -24; x <= 23; x++) {
      for (let z = -17; z <= 16; z++) {
        const dx = Math.abs(x - cx);
        const dz = Math.abs(z - cz);
        const normOut = (dx / rxOut) ** 2.4 + (dz / rzOut) ** 2.4;
        if (normOut > 1.0) continue;
        const normIn = (dx / rxIn) ** 2.4 + (dz / rzIn) ** 2.4;
        if (normIn < 1.0) continue;

        // Wide peasant scooped neckline opening
        if (y >= 136 && z > cz + 1 && dx < 7.8) continue;
        if (y >= 140 && dx < 7.5 && z > -8 && z < 4) continue;
        // Clear shoulder/armhole opening for clean arm raise & step
        if (y >= 118 && y <= 141 && dx > 16.5 && dz < 10.6) continue;
        if (y >= 141 && dx > 14.5) continue;

        const jit = blockJitter(x, y, z, 3);
        const region = z >= cz ? (isSpine || isPelvis ? 'ABDOMEN' : 'CHEST') : 'BACK';

        const inCorset = y >= 98 && y <= 116;
        const onLaceCol = inCorset && z > cz + 6 && dx <= 2.6;
        const isEyelet = onLaceCol && (y === 101 || y === 105 || y === 109 || y === 113) && Math.abs(dx - 2.0) <= 0.7;
        const isCrossLace = onLaceCol && dx < 1.8 && ((y + Math.round(dx)) % 4 === 0);
        const isWheatEmb = (y === 117 || y === 118 || (y >= 132 && y <= 134 && z > cz + 3)) && (Math.abs(x) % 3 !== 1);
        const isHemTrim = y <= 96;

        if (isEyelet) {
          put(x, y, z, shadeHex(brassBase, jit >> 1), 'brass', bone, region);
        } else if (isCrossLace) {
          put(x, y, z, shadeHex(linenBase, jit + 8), 'silk', bone, region);
        } else if (inCorset) {
          put(x, y, z, shadeHex(y % 4 === 0 ? wheatBase : corsetBase, jit), 'fabric', bone, region);
        } else if (isWheatEmb || isHemTrim) {
          put(x, y, z, shadeHex(wheatBase, jit), 'silk', bone, region);
        } else {
          const pleat = isPelvis && Math.abs(x) % 4 === 0 ? -8 : 0;
          put(x, y, z, shadeHex(linenBase, jit + pleat), 'fabric', bone, region);
        }
      }
    }
  }

  // Continuous sculpted puffed peasant sleeves connected from shoulder seam to wrist cuffs
  for (const side of [-1, 1]) {
    const bone = side < 0 ? 'upperArm.L' : 'upperArm.R';
    const region = side < 0 ? 'UPPER_ARM_L' : 'UPPER_ARM_R';
    const faBone = side < 0 ? 'forearm.L' : 'forearm.R';
    const faReg = side < 0 ? 'FOREARM_L' : 'FOREARM_R';

    // Rounded linen shoulder yoke bridging torso neckline/shoulder directly into top of puffed sleeve (y=138..144)
    for (let bx = 10; bx <= 24; bx += 1) {
      const f = (bx - 10) / 14;
      const yTop = Math.round(143.5 - f * 3.0 + Math.sin(f * Math.PI) * 1.2);
      const yBot = yTop - 3;
      const x = side < 0 ? -bx : bx - 1;
      for (let z = -8; z <= 6; z += 1) {
        const zFade = Math.abs(z + 1);
        if (zFade > 6.8 - f * 0.4) continue;
        for (let y = yBot; y <= yTop; y += 1) {
          const jit = blockJitter(x, y, z, 3);
          const isTrim = bx <= 12 && y === yTop;
          put(x, y, z, shadeHex(isTrim ? wheatBase : linenBase, jit), isTrim ? 'silk' : 'fabric', 'chest', region);
        }
      }
    }
    // Front/back armhole seam gussets anchoring puffed sleeve flush to torso shell
    for (let y = 132; y <= 142; y += 1) {
      for (let bx = 15; bx <= 21; bx += 1) {
        const x = side < 0 ? -bx : bx - 1;
        for (const z of [-9, -8, 6, 7]) {
          put(x, y, z, shadeHex(linenBase, blockJitter(x, y, z, 3)), 'fabric', 'chest', region);
        }
      }
    }

    // Continuous puffed upper sleeve (y=120..141) tapering through forearm sleeve (y=112..119) into wrist cuff (y=104..111)
    for (let y = 104; y <= 141; y += 1) {
      const isUpper = y >= 120;
      const isCuff = y <= 111;
      let sx;
      let sz;
      let rIn;
      let rOut;

      if (isUpper) {
        const f = (141 - y) / 21;
        sx = side < 0 ? (-22.6 - f * 4.0) : (21.6 + f * 4.0);
        sz = -2.0 + f * 0.3;
        const puff = Math.sin(f * Math.PI) * 2.4;
        rIn = 7.6;
        rOut = (y <= 122 ? 9.4 : 9.8) + puff;
      } else if (!isCuff) {
        // Tapered mid-sleeve/elbow transition (y=112..119)
        const f = (120 - y) / 8;
        sx = side < 0 ? (-26.6 - f * 1.4) : (25.6 + f * 1.4);
        sz = -1.7 + f * 0.6;
        rIn = 7.6 - f * 0.8;
        rOut = 9.4 - f * 1.0;
      } else {
        // Rolled linen wrist cuff with wheat-gold trim (y=104..111)
        const f = (111 - y) / 7;
        sx = side < 0 ? (-28.0 - f * 2.0) : (27.0 + f * 2.0);
        sz = -1.1 + f * 2.2;
        rIn = 6.7;
        rOut = 8.4;
      }

      const targetBone = isUpper ? bone : faBone;
      const targetReg = isUpper ? region : faReg;

      for (let x = Math.floor(sx - rOut - 1); x <= Math.ceil(sx + rOut + 1); x += 1) {
        if (y >= 126 && side < 0 && x > -20) continue;
        if (y >= 126 && side > 0 && x < 19) continue;
        for (let z = Math.floor(sz - rOut - 1); z <= Math.ceil(sz + rOut + 1); z += 1) {
          const d = Math.hypot(x - sx, z - sz);
          if (d > rOut || d < rIn) continue;
          const jit = blockJitter(x, y, z, 2);
          const isWheatBand = y === 104 || y === 111 || y === 120 || y === 121;
          const gather = isUpper && !isWheatBand && (Math.abs(z) % 3 === 0) ? -7 : 0;
          put(
            x, y, z,
            shadeHex(isWheatBand ? wheatBase : linenBase, jit + gather),
            isWheatBand ? 'silk' : 'fabric',
            targetBone,
            targetReg,
          );
        }
      }
    }
  }

  return [...map.values()];
}

function groupByBone(voxels) {
  const buckets = new Map();
  for (const v of voxels) {
    let arr = buckets.get(v.bone);
    if (!arr) {
      arr = [];
      buckets.set(v.bone, arr);
    }
    arr.push(v);
  }
  return [...buckets.entries()].map(([bone, list]) => ({ bone, voxels: list }));
}

function buildGridFromVoxels(voxels, lodLevel) {
  let minX = Infinity, maxX = -Infinity;
  let minY = Infinity, maxY = -Infinity;
  let minZ = Infinity, maxZ = -Infinity;
  for (const v of voxels) {
    if (v.x < minX) minX = v.x;
    if (v.x > maxX) maxX = v.x;
    if (v.y < minY) minY = v.y;
    if (v.y > maxY) maxY = v.y;
    if (v.z < minZ) minZ = v.z;
    if (v.z > maxZ) maxZ = v.z;
  }
  const stride = lodLevel >= 1 ? 2 : 1;
  const sx = Math.max(1, Math.ceil((maxX - minX + 1) / stride));
  const sy = Math.max(1, Math.ceil((maxY - minY + 1) / stride));
  const sz = Math.max(1, Math.ceil((maxZ - minZ + 1) / stride));
  const grid = new VoxelCraftGrid(sx, sy, sz, { voxelSizeMeters: VOX * stride, materialKeys: MAT_LIST });
  for (const v of voxels) {
    const gx = Math.floor((v.x - minX) / stride);
    const gy = Math.floor((v.y - minY) / stride);
    const gz = Math.floor((v.z - minZ) / stride);
    const matIdx = MAT_LIST.indexOf(v.material) + 1;
    grid.set(gx, gy, gz, v.color, matIdx);
  }
  return grid;
}

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const srcPal = o.dyePalette && typeof o.dyePalette === 'object' ? o.dyePalette : {};
  const linen = normalizeHexNumber(srcPal.primary, 0xe9dfc8);
  const wheat = normalizeHexNumber(srcPal.secondary, 0xd8a33e);
  const corset = normalizeHexNumber(srcPal.accent, 0x6f4326);
  const brass = normalizeHexNumber(srcPal.metal, 0xc99c46);

  const voxels = assembleBlouseVoxels({ linen, wheat, corset, brass });
  const wearable = {
    id: BLOUSE_ID,
    name: BLOUSE_ID,
    voxelSizeMeters: VOX,
    hostSlot: 'upper_outfit',
    rigSchema: 'voxel_v3_wearable',
    cageId: 'body_cage_8head_v1',
    mountSlot: 'outer_top',
    layer: 2,
    occludesBodyRegions: [],
    wearableParts: groupByBone(voxels),
  };

  if (o.mode === 'wearable') {
    return wearable;
  }

  const lodLevel = (o.lodLevel >= 1 || o.lod >= 1) ? 1 : 0;
  const grid = buildGridFromVoxels(voxels, lodLevel);
  const dyePalette = {
    primary: hexNumberToString(linen),
    secondary: hexNumberToString(wheat),
    accent: hexNumberToString(corset),
    metal: hexNumberToString(brass),
  };
  const metaCopy = { ...ASSET_ENTRY, voxelSizeMeters: VOX };
  const handle = buildCraftAssetHandle(BLOUSE_ID, grid, {
    lodLevel,
    id: BLOUSE_ID,
    entryId: BLOUSE_ID,
    slot: 'upper_outfit',
    hostSlot: 'upper_outfit',
    mountSlots: ['outer_top'],
    layer: 2,
    shellOffsetMeters: 0.02,
    clearanceM: 0.02,
    optTier: 'G-OPT1',
    materialId: 'fabric',
    garmentMeta: metaCopy,
  });

  return {
    ...handle,
    stats: { ...handle.stats, drawBatches: handle.stats?.drawCalls ?? MAT_LIST.length },
    wearable,
    grid,
    materialKeys: MAT_LIST,
    dyePalette,
    garmentMeta: metaCopy,
    meta: metaCopy,
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
