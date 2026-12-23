/**
 * @file src/content/packs/wardrobe/wave11c_v2/c11_wda_hum_innkeeper_plaid_skirt.js
 * Wave-27B Hero Wearable v3 (lower_outfit, outer_bottom, L2): Innkeeper Plaid Split Skirt.
 * Hearth-woven pleated tartan A-line skirt with cinched belt, cream tavern front apron,
 * open lateral slits, and scalloped hem flare.
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const MODULE_ID = 'c11_wda_hum_innkeeper_plaid_skirt';
const VOX_M = 0.01;
const MAT_PALETTE = Object.freeze(['fabric', 'silk', 'timber', 'brass']);
const PRESERVE = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: MODULE_ID,
  entryId: MODULE_ID,
  label: 'Innkeeper Plaid Split Skirt',
  labelZh: '旅店女掌柜格纹开衩裙',
  hostSlot: 'lower_outfit',
  slot: 'lower_outfit',
  mountSlot: 'outer_bottom',
  mountSlots: Object.freeze(['outer_bottom']),
  layer: 2,
  layerToken: 'L2',
  shellOffsetMeters: 0.025,
  clearanceM: 0.025,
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
  declaredOpenings: Object.freeze(['waist_open', 'hem_open', 'side_slit_L', 'side_slit_R']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/wardrobe/civilian_wardrobe_17race_a/mastercraftPart1.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function rgbHex(n) {
  return '#' + (n & 0xffffff).toString(16).padStart(6, '0');
}

function shadeBlock(baseInt, bx, by, bz, amp) {
  const h = Math.sin(bx * 12.9898 + by * 78.233 + bz * 37.719) * 43758.5453;
  const f = h - Math.floor(h);
  const delta = Math.round((f * 2 - 1) * amp);
  const r = Math.max(0, Math.min(255, ((baseInt >> 16) & 255) + delta));
  const g = Math.max(0, Math.min(255, ((baseInt >> 8) & 255) + delta));
  const b = Math.max(0, Math.min(255, (baseInt & 255) + delta));
  return (r << 16) | (g << 8) | b;
}

function resolveTavernPalette(opts) {
  const src = opts?.dyePalette && typeof opts.dyePalette === 'object' ? opts.dyePalette : {};
  const wool = normalizeHexNumber(src.primary, 0x91322a);
  const cream = normalizeHexNumber(src.secondary, 0xdfd0b4);
  const moss = normalizeHexNumber(src.accent, 0x38583c);
  const brass = normalizeHexNumber(src.metal, 0xcba14b);
  const belt = 0x4e321e;
  return {
    primary: hexNumberToString(wool),
    secondary: hexNumberToString(cream),
    accent: hexNumberToString(moss),
    metal: hexNumberToString(brass),
    belt: hexNumberToString(belt),
    ints: { wool, cream, moss, brass, belt },
  };
}

function generateTartanVoxels(pal) {
  const partsMap = new Map([
    ['pelvis', []],
    ['thigh.L', []],
    ['thigh.R', []],
  ]);
  const occupied = new Set();
  const push = (x, y, z, color, material, bone, region) => {
    const k = `${x},${y},${z}`;
    if (occupied.has(k)) return;
    occupied.add(k);
    partsMap.get(bone).push({ x, y, z, color, material, bone, region });
  };

  const cx = -0.5;
  const cz = -0.5;
  const c = pal.ints;

  // Pelvis waistband and hip yoke: y=89..99
  for (let y = 89; y <= 99; y += 1) {
    const beltBand = y >= 93 && y <= 98;
    const rx = beltBand ? 18.8 : 19.3;
    const rz = beltBand ? 11.6 : (y <= 91 ? 13.6 : 12.1);
    const thickness = 2.0;
    for (let z = -15; z <= 15; z += 1) {
      for (let x = -22; x <= 21; x += 1) {
        const dx = x - cx;
        const dz = z - cz;
        const outer = (dx / rx) ** 2 + (dz / rz) ** 2;
        const inner = (dx / (rx - thickness)) ** 2 + (dz / (rz - thickness)) ** 2;
        if (outer > 1.0 || inner < 1.0) continue;
        // Keep interior body well cleared at pelvis, including thigh swing at y=89..91
        if (x >= -17 && x <= 16 && z >= -10 && z <= (y <= 91 ? 11 : 8) && y <= 98) continue;

        const bx = x >> 1;
        const by = y >> 1;
        const bz = z >> 1;
        const isBuckle = beltBand && dz >= 9.0 && Math.abs(dx) <= 3.0 && y >= 94 && y <= 97;
        const isEyelet = y === 92 && dz >= 9.0 && (Math.abs(Math.round(dx)) === 6 || Math.abs(Math.round(dx)) === 9);
        if (isBuckle || isEyelet) {
          push(x, y, z, shadeBlock(c.brass, bx, by, bz, 12), 'brass', 'pelvis', 'PELVIS');
        } else if (beltBand) {
          push(x, y, z, shadeBlock(c.belt, bx, by, bz, 10), 'timber', 'pelvis', 'PELVIS');
        } else {
          const checkX = Math.abs(x + 2) % 6;
          const checkY = y % 6;
          const isMoss = checkX < 2;
          const isCream = !isMoss && checkY < 2;
          const base = isMoss ? c.moss : isCream ? c.cream : c.wool;
          push(x, y, z, shadeBlock(base, bx, by, bz, 11), isCream ? 'silk' : 'fabric', 'pelvis', 'PELVIS');
        }
      }
    }
  }

  // Split pleated A-line skirt panels below y=89 bound to thigh.L (x <= -1) and thigh.R (x >= 0)
  for (let y = 44; y <= 88; y += 1) {
    const drop = (88 - y) / 44;
    const pleatWave = Math.sin(drop * Math.PI * 5) * 0.3;
    const flareX = 19.6 + Math.pow(drop, 0.88) * 5.2;
    const flareZ = 12.2 + Math.pow(drop, 0.88) * 4.4;
    const wall = 2.1;

    for (let z = -18; z <= 18; z += 1) {
      for (let x = -27; x <= 26; x += 1) {
        const dx = x - cx;
        const dz = z - cz;
        const pleat = 1.0 + 0.055 * Math.sin(Math.atan2(dz, dx) * 14 + pleatWave);
        const rx = flareX * pleat;
        const rz = flareZ * pleat;
        const outE = (dx / rx) ** 2 + (dz / rz) ** 2;
        const inE = (dx / (rx - wall)) ** 2 + (dz / (rz - wall)) ** 2;
        if (outE > 1.0 || inE < 1.0) continue;

        // Open lateral side slits over lower ~68% so legs swing cleanly
        if (y <= 78 && Math.abs(dz) < 3.4 && Math.abs(dx) > 13.0) continue;
        // Split cleanly at center seam below y=85 so thigh.L and thigh.R never fuse in stride
        if (y <= 85 && Math.abs(dx) < 0.7 && dz < 6.0 && dz > -6.0) continue;
        // Clean scalloped hem notches on bottom row only
        if (y === 44 && (Math.abs(x) % 4 === 0)) continue;

        // Keep strict radial clearance from HeroBody thighs
        if (y >= 45 && z >= -10 && z <= 9 && x >= -18 && x <= 17) continue;

        const isLeft = x <= -1;
        const bone = isLeft ? 'thigh.L' : 'thigh.R';
        const region = isLeft ? 'THIGH_L' : 'THIGH_R';
        const bx = x >> 1;
        const by = y >> 1;
        const bz = z >> 1;

        const isFrontApron = y >= 57 && y <= 88 && dz >= 8.0 && Math.abs(dx) <= 8.5;
        const isApronTrim = isFrontApron && (y === 57 || Math.abs(dx) >= 7.2);
        const isHemTrim = y >= 44 && y <= 49;

        if (isApronTrim) {
          push(x, y, z, shadeBlock(c.brass, bx, by, bz, 12), 'brass', bone, region);
        } else if (isFrontApron) {
          push(x, y, z, shadeBlock(c.cream, bx, by, bz, 10), 'silk', bone, region);
        } else if (isHemTrim) {
          push(x, y, z, shadeBlock(c.moss, bx, by, bz, 11), 'fabric', bone, region);
        } else {
          const stripeX = Math.abs(x + 2) % 6;
          const stripeY = y % 7;
          if (stripeX < 2) {
            push(x, y, z, shadeBlock(c.moss, bx, by, bz, 12), 'fabric', bone, region);
          } else if (stripeY < 2) {
            push(x, y, z, shadeBlock(c.cream, bx, by, bz, 9), 'silk', bone, region);
          } else {
            push(x, y, z, shadeBlock(c.wool, bx, by, bz, 13), 'fabric', bone, region);
          }
        }
      }
    }
  }

  return ['pelvis', 'thigh.L', 'thigh.R']
    .map((bone) => ({ bone, voxels: partsMap.get(bone) }))
    .filter((p) => p.voxels.length > 0);
}

function buildWearableSpec(opts) {
  const pal = resolveTavernPalette(opts);
  const wearableParts = generateTartanVoxels(pal);
  return {
    id: MODULE_ID,
    name: ASSET_ENTRY.label,
    voxelSizeMeters: VOX_M,
    hostSlot: 'lower_outfit',
    rigSchema: 'voxel_v3_wearable',
    cageId: 'body_cage_8head_v1',
    mountSlot: 'outer_bottom',
    layer: 2,
    occludesBodyRegions: [],
    wearableParts,
  };
}

export function build(options = {}) {
  const opts = options && typeof options === 'object' ? options : {};
  const lodLevel = opts.lodLevel === 1 || opts.lod === 1 ? 1 : 0;
  const wearable = buildWearableSpec(opts);
  if (opts.mode === 'wearable') {
    return wearable;
  }

  const pal = resolveTavernPalette(opts);
  const allVoxels = wearable.wearableParts.flatMap((p) => p.voxels);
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
  const grid = new VoxelCraftGrid(maxX - minX + 3, maxY - minY + 3, maxZ - minZ + 3, {
    voxelSizeMeters: VOX_M,
    materialKeys: MAT_PALETTE,
  });
  for (const v of allVoxels) {
    if (lodLevel >= 1 && (v.y & 1)) continue;
    const matIdx = MAT_PALETTE.indexOf(v.material) + 1;
    grid.set(v.x - minX + 1, v.y - minY + 1, v.z - minZ + 1, v.color, matIdx);
  }

  const handle = buildCraftAssetHandle(MODULE_ID, grid, {
    lodLevel,
    id: MODULE_ID,
    entryId: MODULE_ID,
    slot: 'lower_outfit',
    hostSlot: 'lower_outfit',
    mountSlots: ['outer_bottom'],
    layer: 2,
    shellOffsetMeters: 0.025,
    clearanceM: 0.025,
    optTier: 'G-OPT12',
    materialId: 'fabric',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VOX_M },
  });
  return {
    ...handle,
    wearable,
    grid,
    materialKeys: MAT_PALETTE,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VOX_M },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: VOX_M },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
