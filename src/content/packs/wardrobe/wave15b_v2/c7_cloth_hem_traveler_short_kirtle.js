/**
 * @file src/content/packs/wardrobe/wave15b_v2/c7_cloth_hem_traveler_short_kirtle.js
 * Wave-27B Hero Wearable v3 (lower_outfit / outer_bottom, L2): Traveler Short Kirtle.
 * Soft pleated sage travel kirtle with oatmeal silk waist sash, walnut toggles, and split stride panels.
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, scaleLinearHex, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const KIRTLE_ID = 'c7_cloth_hem_traveler_short_kirtle';
const RES = 0.01;
const KMATS = Object.freeze(['fabric', 'silk', 'brass', 'timber']);
const KEEP_LIST = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: KIRTLE_ID,
  entryId: KIRTLE_ID,
  label: 'Traveler Short Kirtle',
  labelZh: '行旅短褶裙',
  hostSlot: 'lower_outfit',
  slot: 'lower_outfit',
  mountSlot: 'outer_bottom',
  mountSlots: Object.freeze(['outer_bottom']),
  layer: 2,
  layerToken: 'L2',
  rigSchema: 'voxel_v3_wearable',
  cageId: 'body_cage_8head_v1',
  shellOffsetMeters: 0.025,
  clearanceM: 0.025,
  optTier: 'G-OPT1',
  hasSplitSkirt: true,
  hasDynamicCloth: false,
  voxelSizeMeters: RES,
  materialId: 'fabric',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['pelvis', 'thigh.L', 'thigh.R']),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze(['PELVIS', 'THIGH_L', 'THIGH_R']),
  preserveMask: KEEP_LIST,
  declaredOpenings: Object.freeze(['waist', 'hem']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal']),
  expectedConnectedComponents: 1,
  sourceRefPath: 'src/content/packs/wardrobe/route_c_soft_cloth_parts/mastercraftPart1.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function kirtleSwatches(opt) {
  const dp = opt?.dyePalette && typeof opt.dyePalette === 'object' ? opt.dyePalette : {};
  const sage = normalizeHexNumber(dp.primary, 0x678062);
  const oat = normalizeHexNumber(dp.secondary, 0xd6cbb5);
  const brass = normalizeHexNumber(dp.metal, 0xc39c52);
  const walnut = normalizeHexNumber(dp.accent, 0x5c3e26);
  return {
    dyePalette: {
      primary: hexNumberToString(sage),
      secondary: hexNumberToString(oat),
      accent: hexNumberToString(walnut),
      metal: hexNumberToString(brass),
    },
    pal: {
      sage: [scaleLinearHex(sage, 0.72), sage, scaleLinearHex(sage, 1.2), scaleLinearHex(sage, 0.58)],
      oat: [scaleLinearHex(oat, 0.8), oat, scaleLinearHex(oat, 1.12)],
      brass: [scaleLinearHex(brass, 0.8), brass, scaleLinearHex(brass, 1.2)],
      wood: [scaleLinearHex(walnut, 0.78), walnut, scaleLinearHex(walnut, 1.24)],
    },
  };
}

function tileTone(arr, x, y, z) {
  const n = ((x >> 2) * 9 + (y >> 1) * 5 + (z >> 2) * 7) & 0x7fffffff;
  return arr[n % arr.length];
}

function generateKirtle(pal) {
  const gridMap = new Map();
  const put = (x, y, z, color, material, bone, region) => {
    gridMap.set(`${x},${y},${z}`, { x, y, z, color, material, bone, region });
  };

  // Oatmeal silk sash waistband with brass clasp (pelvis: y=89..99)
  for (let y = 89; y <= 99; y++) {
    const sash = y >= 92;
    const swingFlare = y <= 92 ? 4.2 : 0;
    const rxIn = 19.0;
    const rzIn = 11.6 + swingFlare;
    const thick = sash ? 2.4 : 2.1;
    for (let z = -20; z <= 19; z++) {
      for (let x = -23; x <= 22; x++) {
        const dx = x + 0.5;
        const dz = z + 1.0;
        if (Math.hypot(dx / rxIn, dz / rzIn) < 1.0) continue;
        if (Math.hypot(dx / (rxIn + thick), dz / (rzIn + thick)) > 1.0) continue;

        const isClasp = y >= 93 && y <= 97 && dz > 10.2 && Math.abs(dx) <= 2.4;
        const isKnotCord = sash && y >= 94 && y <= 96 && !isClasp && (Math.abs(Math.round(dx)) % 8 === 0);
        let mat = sash ? 'silk' : 'fabric';
        let col = tileTone(sash ? pal.oat : pal.sage, x, y, z);
        if (isClasp) {
          mat = 'brass';
          col = tileTone(pal.brass, x, y, z);
        } else if (isKnotCord) {
          mat = 'timber';
          col = tileTone(pal.wood, x, y, z);
        }
        put(x, y, z, col, mat, 'pelvis', 'PELVIS');
      }
    }
  }

  // Split flared knee-length kirtle panels (y=52..89) with gentle box pleats & walnut hem trim
  for (const side of [-1, 1]) {
    const isL = side < 0;
    const bone = isL ? 'thigh.L' : 'thigh.R';
    const region = isL ? 'THIGH_L' : 'THIGH_R';
    for (let y = 52; y <= 88; y++) {
      const f = (88 - y) / 36;
      const cx = isL ? (-9.2 - f * 1.8) : (8.2 + f * 1.8);
      const cz = -0.6;
      const rxBase = 9.5 + Math.pow(f, 1.1) * 1.9;
      const rzBase = 10.8 + Math.pow(f, 1.1) * 1.8;

      for (let z = -17; z <= 17; z++) {
        for (let x = isL ? -26 : 0; x <= (isL ? -1 : 25); x++) {
          const dx = x - cx;
          const dz = z - cz;
          const theta = Math.atan2(dz, dx);
          const pleat = Math.cos(theta * 10) * (0.4 + f * 0.8);
          const rxIn = rxBase + pleat * 0.45;
          const rzIn = rzBase + pleat * 0.35;
          if (Math.hypot(dx / rxIn, dz / rzIn) < 1.0) continue;
          if (Math.hypot(dx / (rxIn + 2.0), dz / (rzIn + 2.0)) > 1.0) continue;
          if (y < 88 && isL && x > -1) continue;
          if (y < 88 && !isL && x < 0) continue;
          if (y >= 85 && x >= -4 && x <= 3 && z >= -10 && z <= 8) continue;

          const isHemWood = y <= 53;
          const isHemTrim = y === 54 || y === 55;
          const isCrease = pleat < -0.15;
          let mat = 'fabric';
          let col = isCrease ? pal.sage[3] : tileTone(pal.sage, x, y, z);
          if (isHemWood) {
            mat = 'timber';
            col = tileTone(pal.wood, x, y, z);
          } else if (isHemTrim) {
            mat = 'silk';
            col = tileTone(pal.oat, x, y, z);
          }
          put(x, y, z, col, mat, bone, region);
        }
      }
    }
  }

  // Draped oatmeal sash tail hanging down right-front thigh (connected directly to waist at y=92)
  for (let y = 66; y <= 92; y++) {
    const f = (92 - y) / 26;
    const tx = Math.round(9.5 + f * 1.4);
    const tz = Math.round(13.8 + f * 1.2);
    const halfW = y === 66 ? 1 : 2;
    for (let dx = -halfW; dx <= halfW; dx++) {
      const isBead = (y === 68 || y === 78) && dx === 0;
      const mat = isBead ? 'timber' : 'silk';
      const col = isBead ? tileTone(pal.wood, tx + dx, y, tz) : tileTone(pal.oat, tx + dx, y, tz);
      for (let dz = -1; dz <= 0; dz++) {
        put(tx + dx, y, tz + dz, col, mat, y >= 89 ? 'pelvis' : 'thigh.R', y >= 89 ? 'PELVIS' : 'THIGH_R');
      }
    }
  }

  return [...gridMap.values()];
}

function packKirtleWearable(voxels) {
  const byBone = new Map();
  for (const v of voxels) {
    if (!byBone.has(v.bone)) byBone.set(v.bone, []);
    byBone.get(v.bone).push(v);
  }
  return {
    id: KIRTLE_ID,
    name: ASSET_ENTRY.label,
    voxelSizeMeters: RES,
    hostSlot: 'lower_outfit',
    rigSchema: 'voxel_v3_wearable',
    cageId: 'body_cage_8head_v1',
    mountSlot: 'outer_bottom',
    layer: 2,
    occludesBodyRegions: [],
    wearableParts: ['pelvis', 'thigh.L', 'thigh.R']
      .filter((b) => byBone.has(b))
      .map((bone) => ({ bone, voxels: byBone.get(bone) })),
  };
}

function rasterizeGrid(voxels, lodLevel) {
  let loX = Infinity, hiX = -Infinity, loY = Infinity, hiY = -Infinity, loZ = Infinity, hiZ = -Infinity;
  for (const v of voxels) {
    if (v.x < loX) loX = v.x;
    if (v.x > hiX) hiX = v.x;
    if (v.y < loY) loY = v.y;
    if (v.y > hiY) hiY = v.y;
    if (v.z < loZ) loZ = v.z;
    if (v.z > hiZ) hiZ = v.z;
  }
  const vg = new VoxelCraftGrid(hiX - loX + 5, hiY - loY + 5, hiZ - loZ + 5, {
    voxelSizeMeters: RES,
    materialKeys: KMATS,
  });
  const mMap = { fabric: 1, silk: 2, brass: 3, timber: 4 };
  for (const v of voxels) {
    if (lodLevel >= 1 && (v.y & 1)) continue;
    vg.set(v.x - loX + 2, v.y - loY + 2, v.z - loZ + 2, v.color, mMap[v.material] || 1);
  }
  return vg;
}

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const { dyePalette, pal } = kirtleSwatches(o);
  const vox = generateKirtle(pal);
  const wearable = packKirtleWearable(vox);
  if (o.mode === 'wearable') return wearable;

  const lodLevel = Number.isFinite(o.lodLevel) ? o.lodLevel : (o.lod === 1 ? 1 : 0);
  const vg = rasterizeGrid(vox, lodLevel);
  const handle = buildCraftAssetHandle(KIRTLE_ID, vg, {
    lodLevel,
    id: KIRTLE_ID,
    entryId: KIRTLE_ID,
    slot: 'lower_outfit',
    hostSlot: 'lower_outfit',
    mountSlots: ['outer_bottom'],
    layer: 2,
    shellOffsetMeters: 0.025,
    clearanceM: 0.025,
    optTier: 'G-OPT1',
    hasSplitSkirt: true,
    materialId: 'fabric',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: RES },
  });
  return {
    ...handle,
    wearable,
    grid: vg,
    materialKeys: KMATS,
    dyePalette,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: RES },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: RES },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
