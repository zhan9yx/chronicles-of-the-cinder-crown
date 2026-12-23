/**
 * @file src/content/packs/wardrobe/wave15c_v2/c7_cloth_hem_pleated_battle_skirt.js
 * Wave-27B Hero Wearable v3 (lower_outfit / outer_bottom, L3): Pleated Battle Skirt.
 * Crimson box-pleated armored war-kilt with flared iron hip tasset wings and front sporran tab.
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, scaleLinearHex, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const BSKIRT_ID = 'c7_cloth_hem_pleated_battle_skirt';
const UNIT = 0.01;
const BMATS = Object.freeze(['fabric', 'iron', 'brass', 'silk']);
const PROTECTED = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: BSKIRT_ID,
  entryId: BSKIRT_ID,
  label: 'Pleated Battle Skirt',
  labelZh: '褶皱战裙甲摆',
  hostSlot: 'lower_outfit',
  slot: 'lower_outfit',
  mountSlot: 'outer_bottom',
  mountSlots: Object.freeze(['outer_bottom']),
  layer: 3,
  layerToken: 'L3',
  rigSchema: 'voxel_v3_wearable',
  cageId: 'body_cage_8head_v1',
  shellOffsetMeters: 0.034,
  clearanceM: 0.034,
  optTier: 'G-OPT12',
  hasSplitSkirt: true,
  hasDynamicCloth: false,
  voxelSizeMeters: UNIT,
  materialId: 'fabric',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['pelvis', 'thigh.L', 'thigh.R']),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze(['PELVIS', 'THIGH_L', 'THIGH_R']),
  preserveMask: PROTECTED,
  declaredOpenings: Object.freeze(['waist', 'hem', 'slit.L', 'slit.R']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal']),
  expectedConnectedComponents: 1,
  sourceRefPath: 'src/content/packs/wardrobe/route_c_soft_cloth_parts/mastercraftPart1.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function buildKiltPalette(opts) {
  const s = opts?.dyePalette && typeof opts.dyePalette === 'object' ? opts.dyePalette : {};
  const crimson = normalizeHexNumber(s.primary, 0x852326);
  const charcoal = normalizeHexNumber(s.secondary, 0x30343a);
  const iron = normalizeHexNumber(s.metal, 0x8a939c);
  const brass = normalizeHexNumber(s.accent, 0xd8a846);
  return {
    dyePalette: {
      primary: hexNumberToString(crimson),
      secondary: hexNumberToString(charcoal),
      accent: hexNumberToString(brass),
      metal: hexNumberToString(iron),
    },
    swatches: {
      crimson: [scaleLinearHex(crimson, 0.72), crimson, scaleLinearHex(crimson, 1.24), scaleLinearHex(crimson, 0.56)],
      valley: [scaleLinearHex(charcoal, 0.78), charcoal, scaleLinearHex(charcoal, 1.24)],
      iron: [scaleLinearHex(iron, 0.76), iron, scaleLinearHex(iron, 1.2)],
      brass: [scaleLinearHex(brass, 0.78), brass, scaleLinearHex(brass, 1.2)],
    },
  };
}

function pickBlockColor(list, x, y, z) {
  return list[(((x >> 1) * 3 + (y >> 2) * 7 + (z >> 1) * 13) & 0x7fffffff) % list.length];
}

function sculptWarKilt(swatches) {
  const map = new Map();
  const setVox = (x, y, z, color, material, bone, region) => {
    map.set(`${x},${y},${z}`, { x, y, z, color, material, bone, region });
  };

  // Heavy pelvis belt with front brass buckle & sporran flap (y=89..98)
  for (let y = 89; y <= 98; y++) {
    const beltBand = y >= 92;
    const swingFlare = y <= 91 ? 3.2 : 0;
    const rxIn = 19.6;
    const rzIn = 12.4 + swingFlare;
    const wall = beltBand ? 2.6 : 2.3;
    for (let z = -20; z <= 20; z++) {
      for (let x = -25; x <= 24; x++) {
        const dx = x + 0.5;
        const dz = z + 1.0;
        if (Math.hypot(dx / rxIn, dz / rzIn) < 1.0) continue;
        if (Math.hypot(dx / (rxIn + wall), dz / (rzIn + wall)) > 1.0) continue;

        const buckle = beltBand && dz > 11.2 && Math.abs(dx) <= 3.5 && y >= 93 && y <= 97;
        const mat = buckle ? 'brass' : (beltBand ? 'silk' : 'fabric');
        const col = buckle
          ? pickBlockColor(swatches.brass, x, y, z)
          : pickBlockColor(beltBand ? swatches.valley : swatches.crimson, x, y, z);
        setVox(x, y, z, col, mat, 'pelvis', 'PELVIS');
      }
    }
  }

  // Front armored sporran tab attached directly to pelvis belt (y=79..93, stays on pelvis!)
  for (let y = 79; y <= 93; y++) {
    const w = y <= 81 ? 3 : 4;
    const zFront = y >= 90 ? 17 : 16;
    for (let x = -w; x <= w; x++) {
      const isEdge = Math.abs(x) === w || y === 79;
      const isBoss = y === 86 && Math.abs(x) <= 1;
      for (let z = zFront - 1; z <= zFront + 1; z++) {
        const mat = (isEdge || isBoss) ? 'brass' : 'silk';
        const col = pickBlockColor((isEdge || isBoss) ? swatches.brass : swatches.valley, x, y, z);
        setVox(x, y, z, col, mat, 'pelvis', 'PELVIS');
      }
    }
  }

  // Pleated split war-kilt thighs (y=58..89)
  for (const sgn of [-1, 1]) {
    const isL = sgn < 0;
    const bone = isL ? 'thigh.L' : 'thigh.R';
    const region = isL ? 'THIGH_L' : 'THIGH_R';
    for (let y = 58; y <= 88; y++) {
      const t = (88 - y) / 30;
      const cx = isL ? (-9.2 - t * 1.8) : (8.2 + t * 1.8);
      const cz = -0.6;
      const rxBase = 9.8 + t * 1.6;
      const rzBase = 11.2 + t * 1.6;

      for (let z = -17; z <= 17; z++) {
        for (let x = isL ? -26 : 0; x <= (isL ? -1 : 25); x++) {
          const dx = x - cx;
          const dz = z - cz;
          const ang = Math.atan2(dz, dx);
          const wave = Math.sin(ang * 8);
          const pleat = wave * 1.0;
          const rxIn = rxBase + pleat * 0.4;
          const rzIn = rzBase + pleat * 0.35;
          if (Math.hypot(dx / rxIn, dz / rzIn) < 1.0) continue;
          if (Math.hypot(dx / (rxIn + 2.3), dz / (rzIn + 2.3)) > 1.0) continue;
          if (y < 88 && isL && x > -1) continue;
          if (y < 88 && !isL && x < 0) continue;
          if (y >= 85 && x >= -4 && x <= 3 && z >= -10 && z <= 8) continue;

          // Stepped battle cut on outer flanks
          const cutY = Math.abs(dz) < 3.5 ? 61 : 58;
          if (y < cutY) continue;

          const isHem = y <= cutY + 1;
          const isValley = wave < -0.2;
          const mat = isHem ? 'brass' : (isValley ? 'silk' : 'fabric');
          const col = isHem
            ? pickBlockColor(swatches.brass, x, y, z)
            : pickBlockColor(isValley ? swatches.valley : swatches.crimson, x, y, z);
          setVox(x, y, z, col, mat, bone, region);
        }
      }
    }

    // Flared iron hip-wing tasset plates attached cleanly to outer flank of each thigh
    for (let y = 71; y <= 88; y++) {
      const f = (88 - y) / 17;
      const wx = isL ? Math.round(-21.2 - f * 2.4) : Math.round(20.2 + f * 2.4);
      const zSpan = Math.max(2, Math.round(6.8 - f * 1.8));
      for (let dz = -zSpan; dz <= zSpan; dz++) {
        const z = dz;
        const isRim = y === 71 || y === 88 || Math.abs(dz) === zSpan;
        const isRivet = (y === 83 || y === 77) && Math.abs(dz) % 3 === 0;
        for (let tx = 0; tx < 2; tx++) {
          const px = wx + (isL ? -tx : tx);
          const mat = (isRim || isRivet) ? 'brass' : 'iron';
          const col = pickBlockColor((isRim || isRivet) ? swatches.brass : swatches.iron, px, y, z);
          setVox(px, y, z, col, mat, bone, region);
        }
      }
    }
  }

  return [...map.values()];
}

function wrapWearable(voxels) {
  const buckets = new Map();
  for (const v of voxels) {
    if (!buckets.has(v.bone)) buckets.set(v.bone, []);
    buckets.get(v.bone).push(v);
  }
  return {
    id: BSKIRT_ID,
    name: ASSET_ENTRY.label,
    voxelSizeMeters: UNIT,
    hostSlot: 'lower_outfit',
    rigSchema: 'voxel_v3_wearable',
    cageId: 'body_cage_8head_v1',
    mountSlot: 'outer_bottom',
    layer: 3,
    occludesBodyRegions: [],
    wearableParts: ['pelvis', 'thigh.L', 'thigh.R']
      .filter((b) => buckets.has(b))
      .map((bone) => ({ bone, voxels: buckets.get(bone) })),
  };
}

function constructGrid(voxels, lodLevel) {
  let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity, z0 = Infinity, z1 = -Infinity;
  for (const v of voxels) {
    if (v.x < x0) x0 = v.x;
    if (v.x > x1) x1 = v.x;
    if (v.y < y0) y0 = v.y;
    if (v.y > y1) y1 = v.y;
    if (v.z < z0) z0 = v.z;
    if (v.z > z1) z1 = v.z;
  }
  const grid = new VoxelCraftGrid(x1 - x0 + 5, y1 - y0 + 5, z1 - z0 + 5, {
    voxelSizeMeters: UNIT,
    materialKeys: BMATS,
  });
  const mIdx = { fabric: 1, iron: 2, brass: 3, silk: 4 };
  for (const v of voxels) {
    if (lodLevel >= 1 && (v.y & 1)) continue;
    grid.set(v.x - x0 + 2, v.y - y0 + 2, v.z - z0 + 2, v.color, mIdx[v.material] || 1);
  }
  return grid;
}

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const { dyePalette, swatches } = buildKiltPalette(o);
  const voxels = sculptWarKilt(swatches);
  const wearable = wrapWearable(voxels);
  if (o.mode === 'wearable') return wearable;

  const lodLevel = Number.isFinite(o.lodLevel) ? o.lodLevel : (o.lod === 1 ? 1 : 0);
  const grid = constructGrid(voxels, lodLevel);
  const handle = buildCraftAssetHandle(BSKIRT_ID, grid, {
    lodLevel,
    id: BSKIRT_ID,
    entryId: BSKIRT_ID,
    slot: 'lower_outfit',
    hostSlot: 'lower_outfit',
    mountSlots: ['outer_bottom'],
    layer: 3,
    shellOffsetMeters: 0.034,
    clearanceM: 0.034,
    optTier: 'G-OPT12',
    hasSplitSkirt: true,
    materialId: 'fabric',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: UNIT },
  });
  return {
    ...handle,
    wearable,
    grid,
    materialKeys: BMATS,
    dyePalette,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: UNIT },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: UNIT },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
