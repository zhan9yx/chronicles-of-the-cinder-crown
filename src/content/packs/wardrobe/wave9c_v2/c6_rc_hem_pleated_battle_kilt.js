/**
 * @file src/content/packs/wardrobe/wave9c_v2/c6_rc_hem_pleated_battle_kilt.js
 * Hero Wearable v3 Lower Outfit (skirt, L3): Pleated Battle Kilt.
 * Wide-flared above-the-knee box-pleat battle kilt with studded warrior belt,
 * front sporran buckle plate, tartan cross-stripes, and wide open lateral slits.
 * Zero three imports. Zero U+00B7/emoji. Zero top-level build().
 */

import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
} from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import {
  normalizeHexNumber,
  hexNumberToString,
} from '../../../../avatar/HumanoidBodyCage.js';

const KILT_ID = 'c6_rc_hem_pleated_battle_kilt';
const SCALE_M = 0.01;
const KILT_MATS = Object.freeze(['fabric', 'timber', 'brass']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: KILT_ID,
  entryId: KILT_ID,
  label: 'Pleated Battle Kilt',
  labelZh: '百褶战裙',
  hostSlot: 'lower_outfit',
  slot: 'lower_outfit',
  mountSlot: 'skirt',
  mountSlots: Object.freeze(['skirt']),
  layer: 3,
  layerToken: 'L3',
  shellOffsetMeters: 0.036,
  clearanceM: 0.036,
  optTier: 'G-OPT12',
  hasSplitSkirt: true,
  hasDynamicCloth: false,
  voxelSizeMeters: SCALE_M,
  materialId: 'fabric',
  rigSchema: 'voxel_v3_wearable',
  cageId: 'body_cage_8head_v1',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['pelvis', 'thigh.L', 'thigh.R']),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze(['HIP', 'THIGH_L', 'THIGH_R']),
  preserveMask: Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']),
  declaredOpenings: Object.freeze(['waist', 'hem', 'slit.L', 'slit.R']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/wardrobe/route_c_cloaks_hair_expressions/mastercraftPart1.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function kiltColors(opts) {
  const s = opts?.dyePalette && typeof opts.dyePalette === 'object' ? opts.dyePalette : {};
  return {
    primary: hexNumberToString(normalizeHexNumber(s.primary, 0x7a2628)),
    secondary: hexNumberToString(normalizeHexNumber(s.leather, 0x3b261b)),
    accent: hexNumberToString(normalizeHexNumber(s.metal, 0xd9a84c)),
    tartanHi: [0x872b2d, 0x7a2628, 0x963437, 0x6c2022],
    tartanLo: [0x4d1618, 0x5b1b1d, 0x401213],
    beltStrap: [0x3b261b, 0x493022, 0x2e1d14],
    brassStud: [0xd9a84c, 0xe9bc65, 0xb88b37],
  };
}

function pickTone(arr, x, y, z) {
  const s = Math.abs((x >> 1) * 17 + (y >> 1) * 29 + (z >> 1) * 7);
  return arr[s % arr.length];
}

function carveBattleKilt(pal) {
  const gridMap = new Map();
  const add = (x, y, z, color, material, bone, region) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (iy < 0) return;
    if ((bone === 'thigh.L' || bone === 'thigh.R') && iy >= 82 && iz >= 4 && iz <= 12 && Math.abs(ix + 0.5) <= 4.0) return;
    const canonicalRegion = bone === 'pelvis' ? 'PELVIS'
      : bone === 'thigh.L' ? 'THIGH_L'
      : bone === 'thigh.R' ? 'THIGH_R'
      : region;
    gridMap.set(`${ix},${iy},${iz}`, { x: ix, y: iy, z: iz, color, material, bone, region: canonicalRegion });
  };

  const cx = -0.5;
  const cz = -1.0;

  // Angular radial box-pleat sweep from hem (y=58) to top of belt (y=98)
  for (let y = 58; y <= 98; y += 1) {
    const isBelt = y >= 93;
    const drop = isBelt ? 0 : (93 - y) / 35; // 0 at waist, 1 at hem
    const rxBase = isBelt ? 23.0 : 23.0 + drop * 8.2;
    const rzBase = isBelt ? 16.8 : 16.8 + drop * 6.8;

    const steps = 420;
    for (let i = 0; i < steps; i += 1) {
      const ang = (i / steps) * Math.PI * 2;
      const cosA = Math.cos(ang);
      const sinA = Math.sin(ang);
      // 12 bold box pleats below the belt
      const pleatWave = isBelt ? 0 : Math.tanh(Math.sin(ang * 12) * 3.0) * (1.2 + drop * 0.9);
      const rx = rxBase + pleatWave;
      const rz = rzBase + pleatWave * 0.85;

      // Wide open lateral slits on left/right below y=81
      const zOffset = sinA * rz;
      if (y <= 81 && Math.abs(zOffset) <= 4.4) continue;

      const bone = isBelt ? 'pelvis' : (cosA < 0 ? 'thigh.L' : 'thigh.R');
      const region = isBelt ? 'hip' : (cosA < 0 ? 'thigh_l' : 'thigh_r');

      for (let t = 0; t <= 2; t += 1) {
        const px = cx + cosA * (rx - t * 0.85);
        const pz = cz + sinA * (rz - t * 0.85);

        if (isBelt) {
          const isBucklePlate = t === 0 && sinA > 0.85 && Math.abs(px - cx) <= 3.0 && y >= 91 && y <= 96;
          const isStud = t === 0 && y === 94 && (i % 28 === 0);
          if (isBucklePlate || isStud) {
            add(px, y, pz, pickTone(pal.brassStud, px, y, pz), 'brass', bone, region);
          } else {
            add(px, y, pz, pickTone(pal.beltStrap, px, y, pz), 'timber', bone, region);
          }
        } else {
          const isHemBand = y <= 61 || y === 65;
          const isDarkPleat = pleatWave < -0.2;
          const isCrossStripe = (i % 56 < 6);
          if (isHemBand && y <= 60 && (i % 24 < 3)) {
            add(px, y, pz, pickTone(pal.brassStud, px, y, pz), 'brass', bone, region);
          } else if (isHemBand || isCrossStripe) {
            add(px, y, pz, pickTone(pal.beltStrap, px, y, pz), 'timber', bone, region);
          } else {
            add(px, y, pz, pickTone(isDarkPleat ? pal.tartanLo : pal.tartanHi, px, y, pz), 'fabric', bone, region);
          }
        }
      }
    }
  }

  // Front armored sporran / belt tab hanging down center front (y=75..92)
  for (let y = 75; y <= 92; y += 1) {
    const halfW = y < 80 ? 3 : 4;
    for (let dx = -halfW; dx <= halfW; dx += 1) {
      const px = Math.round(cx + dx);
      const pz = Math.round(cz + (y >= 89 ? 13 : 13.5 + (89 - y) * 0.16));
      const isTrim = Math.abs(dx) === halfW || y === 75;
      const isMedallion = y >= 81 && y <= 84 && Math.abs(dx) <= 1;
      const bone = y >= 89 ? 'pelvis' : (px < 0 ? 'thigh.L' : 'thigh.R');
      const region = y >= 89 ? 'hip' : (px < 0 ? 'thigh_l' : 'thigh_r');
      add(
        px, y, pz,
        pickTone(isMedallion ? pal.brassStud : (isTrim ? pal.tartanLo : pal.beltStrap), px, y, pz),
        isMedallion ? 'brass' : (isTrim ? 'fabric' : 'timber'),
        bone,
        region,
      );
      add(
        px, y, pz - 1,
        pickTone(pal.beltStrap, px, y, pz - 1),
        'timber',
        bone,
        region,
      );
    }
  }

  return [...gridMap.values()];
}

function groupParts(voxels) {
  const byBone = new Map();
  for (const v of voxels) {
    if (!byBone.has(v.bone)) byBone.set(v.bone, []);
    byBone.get(v.bone).push(v);
  }
  return [...byBone.entries()].map(([bone, list]) => ({ bone, voxels: list }));
}

function toCraftGrid(voxels, lodLevel) {
  let x0 = Infinity, y0 = Infinity, z0 = Infinity;
  let x1 = -Infinity, y1 = -Infinity, z1 = -Infinity;
  for (const v of voxels) {
    if (v.x < x0) x0 = v.x;
    if (v.y < y0) y0 = v.y;
    if (v.z < z0) z0 = v.z;
    if (v.x > x1) x1 = v.x;
    if (v.y > y1) y1 = v.y;
    if (v.z > z1) z1 = v.z;
  }
  const g = new VoxelCraftGrid((x1 - x0) + 5, (y1 - y0) + 5, (z1 - z0) + 5, {
    voxelSizeMeters: SCALE_M,
    materialKeys: KILT_MATS,
  });
  for (const v of voxels) {
    if (lodLevel >= 1 && (v.y & 1)) continue;
    const mi = KILT_MATS.indexOf(v.material) + 1;
    g.set(v.x - x0 + 2, v.y - y0 + 2, v.z - z0 + 2, v.color, mi > 0 ? mi : 1);
  }
  return g;
}

export function buildVisual(options = {}) {
  const opts = options && typeof options === 'object' ? options : {};
  const pal = kiltColors(opts);
  const voxels = carveBattleKilt(pal);
  const wearable = {
    id: KILT_ID,
    name: 'Pleated Battle Kilt',
    voxelSizeMeters: SCALE_M,
    hostSlot: 'lower_outfit',
    rigSchema: 'voxel_v3_wearable',
    cageId: 'body_cage_8head_v1',
    mountSlot: 'skirt',
    layer: 3,
    occludesBodyRegions: [],
    wearableParts: groupParts(voxels),
  };

  if (opts.mode === 'wearable') {
    return wearable;
  }

  const lodLevel = (opts.lodLevel >= 1 || opts.lod === 1) ? 1 : 0;
  const grid = toCraftGrid(voxels, lodLevel);
  const handle = buildCraftAssetHandle(KILT_ID, grid, {
    lodLevel,
    id: KILT_ID,
    entryId: KILT_ID,
    slot: 'lower_outfit',
    hostSlot: 'lower_outfit',
    mountSlots: ['skirt'],
    layer: 3,
    shellOffsetMeters: 0.036,
    clearanceM: 0.036,
    optTier: 'G-OPT12',
    hasSplitSkirt: true,
    materialId: 'fabric',
    garmentMeta: { ...ASSET_ENTRY },
  });

  return {
    ...handle,
    wearable,
    grid,
    materialKeys: KILT_MATS,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY },
    meta: { ...ASSET_ENTRY },
  };
}

export const build = buildVisual;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
