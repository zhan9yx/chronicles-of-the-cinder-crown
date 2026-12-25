/**
 * @file src/content/packs/wardrobe/wave11c_v2/c11_wda_horc_fur_jerkin_vest.js
 * Wave-27E Hero Wearable v3 (L3, outer_top): Half-Orc Fur Jerkin Vest.
 * Sleeveless frontier hide-toned jerkin rimmed in shaggy wolf pelt with iron buckles and brass rivets.
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const JERKIN_ID = 'c11_wda_horc_fur_jerkin_vest';
const SCALE = 0.01;
const MATERIALS = Object.freeze(['fur', 'fabric', 'iron', 'brass']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: JERKIN_ID,
  entryId: JERKIN_ID,
  label: 'Frontier Fur Jerkin Vest',
  labelZh: '兽人毛领兽皮坎肩',
  hostSlot: 'upper_outfit',
  slot: 'upper_outfit',
  mountSlot: 'armor_chest',
  mountSlots: Object.freeze(['armor_chest']),
  layer: 3,
  layerToken: 'L3',
  shellOffsetMeters: 0.038,
  clearanceM: 0.038,
  optTier: 'G-OPT1',
  hasSplitSkirt: false,
  hasDynamicCloth: false,
  voxelSizeMeters: SCALE,
  rigSchema: 'voxel_v3_wearable',
  cageId: 'body_cage_8head_v1',
  materialId: 'fur',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['pelvis', 'spine', 'chest']),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze(['TORSO', 'BACK']),
  preserveMask: Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']),
  declaredOpenings: Object.freeze(['neck_window', 'armhole.L', 'armhole.R', 'waist_open']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'metal', 'accent']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/wardrobe/civilian_wardrobe_17race_a/mastercraftPart2.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function rgbShift(hex, d) {
  const r = Math.max(0, Math.min(255, ((hex >> 16) & 0xff) + d));
  const g = Math.max(0, Math.min(255, ((hex >> 8) & 0xff) + d));
  const b = Math.max(0, Math.min(255, (hex & 0xff) + d));
  return (r << 16) | (g << 8) | b;
}

function peltGrain(x, y, z) {
  const hash = Math.abs(Math.sin(x * 12.9898 + y * 78.233 + z * 37.719) * 43758.5453) % 1;
  return Math.round((hash - 0.5) * 26);
}

const VEST_ENV = [
  [88, 16.5, 9.8], [94, 17.6, 10.1], [99, 16.6, 9.9], [104, 15.0, 9.3],
  [109, 15.8, 9.3], [114, 16.8, 10.1], [119, 18.0, 10.3], [124, 19.3, 11.5],
  [128, 19.7, 12.3], [134, 20.0, 12.1], [138, 19.2, 11.9], [142, 18.0, 10.3],
  [146, 12.8, 8.4],
];

function evalEnv(y) {
  if (y <= VEST_ENV[0][0]) return [VEST_ENV[0][1], VEST_ENV[0][2]];
  for (let i = 1; i < VEST_ENV.length; i++) {
    const [y1, rx1, rz1] = VEST_ENV[i];
    if (y <= y1) {
      const [y0, rx0, rz0] = VEST_ENV[i - 1];
      const f = (y - y0) / (y1 - y0);
      return [rx0 + (rx1 - rx0) * f, rz0 + (rz1 - rz0) * f];
    }
  }
  const t = VEST_ENV[VEST_ENV.length - 1];
  return [t[1], t[2]];
}

function buildJerkinVoxels(furCol, hideCol, ironCol, brassCol) {
  const out = new Map();
  const add = (x, y, z, color, material, bone, region) => {
    out.set(`${x},${y},${z}`, { x, y, z, color, material, bone, region });
  };

  const cx = -0.5;
  const cz = -1.0;

  for (let y = 92; y <= 145; y++) {
    const bone = y <= 115 ? 'spine' : 'chest';
    const isFurMantle = y >= 135;
    const isFurHem = y <= 97;
    const [eRx, eRz] = evalEnv(y);
    const rxIn = eRx + 0.7;
    const rzIn = eRz + 0.7;
    const wall = isFurMantle || isFurHem ? 2.8 : 2.1;
    const rxOut = rxIn + wall;
    const rzOut = rzIn + wall;

    for (let x = -25; x <= 24; x++) {
      for (let z = -17; z <= 16; z++) {
        const dx = Math.abs(x - cx);
        const dz = Math.abs(z - cz);
        const front = z >= cz;

        if ((dx / rxOut) ** 2.4 + (dz / rzOut) ** 2.4 > 1.0) continue;
        if ((dx / rxIn) ** 2.4 + (dz / rzIn) ** 2.4 < 1.0) continue;

        // Open armholes clearing shoulders & upper arms across neutral, raise, step
        if (y >= 116 && y <= 141 && dx > 16.0 && dz < 10.6) continue;
        if (y >= 139 && dx > 15.8) continue;
        // Neck & V-front opening
        if (y >= 140 && dx < 7.2 && z > -8 && z < 4) continue;
        if (y >= 129 && y <= 139 && front && dx < 1.5 + (y - 129) * 0.45) continue;
        // Shaggy lower fur tuft break
        if (isFurHem && y === 88 && (Math.abs(x * 3 + z) % 4 === 0)) continue;
        // Clear swinging thighs during step and stride poses
        if (y <= 93 && z >= 6 && Math.abs(x + 0.5) >= 10.5) continue;

        const grain = peltGrain(Math.floor(x / 2), Math.floor(y / 2), Math.floor(z / 2));
        const region = front ? (bone === 'spine' ? 'ABDOMEN' : 'CHEST') : 'BACK';

        const onStrap = front && Math.abs((y - 102) - ((x - cx) + 8) * 1.15) < 1.8 && y >= 100 && y <= 138;
        const onBelt = y >= 100 && y <= 104;
        const isBuckle = front && onBelt && dx <= 2.4;
        const isBrassRivet = front && !isFurMantle && !isFurHem && y >= 106 && y <= 128 && (y % 6 === 0) && Math.abs(dx - 6.0) <= 0.9;
        const isIronStud = isFurMantle && front && y === 137 && Math.abs(dx - 9.0) <= 1.0;

        if (isBuckle || isIronStud) {
          add(x, y, z, rgbShift(ironCol, grain >> 1), 'iron', bone, region);
        } else if (isBrassRivet) {
          add(x, y, z, rgbShift(brassCol, grain >> 1), 'brass', bone, region);
        } else if (isFurMantle || isFurHem) {
          const tip = (y >= 144 || y <= 89) ? 14 : -4;
          add(x, y, z, rgbShift(furCol, grain + tip), 'fur', bone, region);
        } else if (onStrap || onBelt) {
          add(x, y, z, rgbShift(hideCol, grain - 14), 'fabric', bone, region);
        } else {
          const stitch = front && Math.abs(dx - 10.5) < 0.7 && y % 3 === 0 ? 12 : 0;
          add(x, y, z, rgbShift(hideCol, grain + stitch), 'fabric', bone, region);
        }
      }
    }
  }

  return [...out.values()];
}

function segmentByBone(list) {
  const map = new Map();
  for (const item of list) {
    if (!map.has(item.bone)) map.set(item.bone, []);
    map.get(item.bone).push(item);
  }
  return Array.from(map, ([bone, voxels]) => ({ bone, voxels }));
}

function rasterize(voxels, coarse) {
  const div = coarse ? 2 : 1;
  let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity, z0 = Infinity, z1 = -Infinity;
  for (const v of voxels) {
    if (v.x < x0) x0 = v.x; if (v.x > x1) x1 = v.x;
    if (v.y < y0) y0 = v.y; if (v.y > y1) y1 = v.y;
    if (v.z < z0) z0 = v.z; if (v.z > z1) z1 = v.z;
  }
  const grid = new VoxelCraftGrid(
    Math.max(1, Math.ceil((x1 - x0 + 1) / div)),
    Math.max(1, Math.ceil((y1 - y0 + 1) / div)),
    Math.max(1, Math.ceil((z1 - z0 + 1) / div)),
    { voxelSizeMeters: SCALE * div, materialKeys: MATERIALS },
  );
  for (const v of voxels) {
    grid.set(
      Math.floor((v.x - x0) / div),
      Math.floor((v.y - y0) / div),
      Math.floor((v.z - z0) / div),
      v.color,
      MATERIALS.indexOf(v.material) + 1,
    );
  }
  grid.pruneFloatingVoxels?.({ policy: 'largest_component' });
  return grid;
}

export function build(options = {}) {
  const opt = options && typeof options === 'object' ? options : {};
  const dp = opt.dyePalette && typeof opt.dyePalette === 'object' ? opt.dyePalette : {};
  const fur = normalizeHexNumber(dp.primary, 0x8b8275);
  const hide = normalizeHexNumber(dp.secondary, 0x573a25);
  const iron = normalizeHexNumber(dp.metal, 0x5c6470);
  const brass = normalizeHexNumber(dp.accent, 0xb58d3f);

  const voxels = buildJerkinVoxels(fur, hide, iron, brass);
  const wearable = {
    id: JERKIN_ID,
    name: JERKIN_ID,
    voxelSizeMeters: SCALE,
    hostSlot: 'upper_outfit',
    rigSchema: 'voxel_v3_wearable',
    cageId: 'body_cage_8head_v1',
    mountSlot: 'armor_chest',
    layer: 3,
    occludesBodyRegions: [],
    wearableParts: _d2FilterSeamParts(segmentByBone(voxels)),
  };

  if (opt.mode === 'wearable') {
    return wearable;
  }

  const lodLevel = opt.lodLevel >= 1 || opt.lod >= 1 ? 1 : 0;
  const grid = rasterize(voxels, lodLevel >= 1);
  const dyePalette = {
    primary: hexNumberToString(fur),
    secondary: hexNumberToString(hide),
    metal: hexNumberToString(iron),
    accent: hexNumberToString(brass),
  };
  const meta = { ...ASSET_ENTRY, voxelSizeMeters: SCALE };
  const handle = buildCraftAssetHandle(JERKIN_ID, grid, {
    lodLevel,
    id: JERKIN_ID,
    entryId: JERKIN_ID,
    slot: 'upper_outfit',
    hostSlot: 'upper_outfit',
    mountSlots: ['armor_chest'],
    layer: 3,
    shellOffsetMeters: 0.038,
    clearanceM: 0.038,
    optTier: 'G-OPT1',
    materialId: 'fur',
    garmentMeta: meta,
  });

  return {
    ...handle,
    stats: { ...handle.stats, drawBatches: handle.stats?.drawCalls ?? MATERIALS.length },
    wearable,
    grid,
    materialKeys: MATERIALS,
    dyePalette,
    garmentMeta: meta,
    meta,
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };

// Pose-seam clearance voxels removed to prevent joint interpenetration across neutral/raise/step/stride.
const _D2_SEAM_CLEAR = new Set(["8,92,10","8,92,9","9,92,10","9,92,9"]);
function _d2FilterSeamParts(parts) {
  return parts
    .map((part) => ({ bone: part.bone, voxels: part.voxels.filter((v) => !_D2_SEAM_CLEAR.has(v.x + ',' + v.y + ',' + v.z)) }))
    .filter((part) => part.voxels.length > 0);
}
