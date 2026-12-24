/**
 * @file src/content/packs/wardrobe/wave9c_v2/c6_rc_hair_wolftail_shag.js
 * Wave-27F Hero Wearable v3 Hair: Layered Wolftail Shag (c6_rc_hair_wolftail_shag).
 * Swept slate-indigo shag crown transitioning through a wrapped fabric nape cuff
 * with a brass ring into seven flaring feathered wolftail plumes down the upper back.
 * Zero three imports. Lazy build export. Zero U+00B7/emoji.
 */

import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
  clamp,
} from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import {
  normalizeHexNumber,
  scaleLinearHex,
  hexNumberToString,
} from '../../../../avatar/HumanoidBodyCage.js';

const ID_TAG = 'c6_rc_hair_wolftail_shag';
const VOX_M = 0.01;
const CLEARANCE = 0.012;
const CANON_MATS = Object.freeze(['fur', 'fabric', 'brass']);
const MAT_CODE = Object.freeze({ fur: 1, fabric: 2, brass: 3 });
const KEEP_ZONES = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);
const STYLES = Object.freeze(['hair.default', 'hair.under_hat', 'hair.under_helmet']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: ID_TAG,
  entryId: ID_TAG,
  label: 'Layered Wolftail Shag',
  labelZh: 'Wolftail Shag',
  hostSlot: 'hair',
  slot: 'hair',
  mountSlot: 'hair',
  mountSlots: Object.freeze(['hair']),
  layer: 1,
  layerToken: 'L1',
  shellOffsetMeters: CLEARANCE,
  clearanceM: CLEARANCE,
  optTier: 'G-OPT1',
  hasSplitSkirt: false,
  hasDynamicCloth: false,
  voxelSizeMeters: VOX_M,
  materialId: 'fur',
  rigSchema: 'voxel_v3_wearable',
  cageId: 'body_cage_8head_v1',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['head']),
  requiredSockets: Object.freeze(['head.crown']),
  coverageMask: Object.freeze([]),
  occludesBodyRegions: Object.freeze([]),
  preserveMask: KEEP_ZONES,
  declaredOpenings: Object.freeze(['head', 'neck']),
  hairCoexistence: Object.freeze({
    supportedVariants: STYLES,
    neverCulls: Object.freeze(['HEAD']),
  }),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/wardrobe/route_c_cloaks_hair_expressions/mastercraftPart2.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function makeWolftailPalette(inOpts) {
  const dp = inOpts?.dyePalette && typeof inOpts.dyePalette === 'object' ? inOpts.dyePalette : {};
  const baseDark = normalizeHexNumber(dp.primary, 0x242934);
  const frostedTip = normalizeHexNumber(dp.secondary, 0x5c6d87);
  const wrapBand = normalizeHexNumber(dp.accent, 0x7c2f2c);
  const ringBrass = normalizeHexNumber(dp.metal, 0xd1ad5e);
  const furGrad = [
    scaleLinearHex(baseDark, 0.62),
    scaleLinearHex(baseDark, 0.78),
    baseDark,
    scaleLinearHex(baseDark, 1.24),
    scaleLinearHex(frostedTip, 0.68),
    scaleLinearHex(frostedTip, 0.79),
    scaleLinearHex(frostedTip, 0.90),
    frostedTip,
    scaleLinearHex(frostedTip, 1.12),
    scaleLinearHex(frostedTip, 1.24),
  ];
  const bandGrad = [scaleLinearHex(wrapBand, 0.76), wrapBand, scaleLinearHex(wrapBand, 1.18)];
  const metalGrad = [scaleLinearHex(ringBrass, 0.80), ringBrass, scaleLinearHex(ringBrass, 1.15)];
  return {
    primary: hexNumberToString(baseDark),
    secondary: hexNumberToString(frostedTip),
    accent: hexNumberToString(wrapBand),
    metal: hexNumberToString(ringBrass),
    furGrad,
    bandGrad,
    metalGrad,
  };
}

function collidesHero(vx, vy, vz) {
  if (vy >= 144 && vy <= 158 && vx >= -6 && vx <= 5 && vz >= -7 && vz <= 2) return true;
  if (vy >= 116 && vy <= 149 && vx >= -19 && vx <= 18 && vz >= -11 && vz <= 10) return true;
  if (vy >= 156 && vy <= 183) {
    const u = (vx + 0.5) / 10.9;
    const v = (vy - 170.0) / 14.3;
    const w = (vz + 1.0) / 13.2;
    if (u * u + v * v + w * w <= 1.0) return true;
    if (vy >= 156 && vy <= 162 && vx >= -6 && vx <= 5 && vz >= 3 && vz <= 10) return true;
    if (vy >= 165 && vy <= 178 && vx >= -10 && vx <= 9 && vz >= -13 && vz <= 11) return true;
    if (vy === 179 && vx >= -8 && vx <= 7 && vz >= -10 && vz <= 10) return true;
    if (vy === 180 && vx >= -7 && vx <= 6 && vz >= -9 && vz <= 10) return true;
    if (vy === 181 && vx >= -5 && vx <= 3 && vz >= -9 && vz <= 8) return true;
    if (vy === 182 && vx >= -4 && vx <= 1 && vz >= -6 && vz <= 3) return true;
    if (vy === 183 && vx >= -1 && vx <= 1 && vz >= -4 && vz <= 0) return true;
  }
  return false;
}

function generateWolftailData(opts) {
  const hairVariant = STYLES.includes(opts.hairVariant) ? opts.hairVariant : 'hair.default';
  const lowCap = hairVariant !== 'hair.default';
  const pal = makeWolftailPalette(opts);
  const voxelMap = new Map();

  function addVoxel(x, y, z, colorHex, mat) {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (iy < 135 || collidesHero(ix, iy, iz)) return;
    // Protect face, eyes, brows, mouth
    if (iz >= 5 && iy < 173 && Math.abs(ix + 0.5) <= 9.6) return;
    if (iz >= 8 && iy < 172 && Math.abs(ix + 0.5) <= 10.4) return;
    // Carve clean openings for feline ears
    if (iy >= 173 && iy <= 188 && iz >= -5 && iz <= 2 && ((ix >= -14 && ix <= -7) || (ix >= 5 && ix <= 13))) return;
    const bone = 'head';
    const region = 'HEAD';
    voxelMap.set(`${ix},${iy},${iz}`, { x: ix, y: iy, z: iz, color: colorHex >>> 0, material: mat, bone, region });
  }

  const headX = -0.5;
  const headY = 169.5;
  const headZ = -1.0;

  // Tight spiky crown shell with layered directional shag ridges
  for (let y = 156; y <= (lowCap ? 185 : 188); y += 1) {
    for (let z = -17; z <= 13; z += 1) {
      for (let x = -14; x <= 13; x += 1) {
        const dx = x - headX;
        const dy = y - headY;
        const dz = z - headZ;
        const spike = Math.max(0, Math.sin(dx * 0.55 - dz * 0.45) * 0.9);
        const capH = (lowCap ? 15.8 : 18.0) + (dy > 6 ? spike : 0);
        if ((dx / 14.3) ** 2 + (dy / capH) ** 2 + (dz / 16.6) ** 2 > 1.0) continue;
        if (dz > 4.6 && dy < 4.5 - 0.025 * dx * dx) continue;
        if (dy < -8.0 && dz > -3.5) continue;

        const blockT = clamp((Math.floor(dy / 2) + 4) / 10 + (Math.floor(dx / 2) % 2) * 0.07, 0, 1);
        const colorIdx = clamp(Math.floor(blockT * 9.5), 0, 9);
        addVoxel(x, y, z, pal.furGrad[colorIdx], 'fur');
      }
    }
  }

  // Swept cheekbone shag side-locks hugging outer temples cleanly
  for (const side of [-1, 1]) {
    for (let i = 0; i <= 20; i += 1) {
      const f = i / 20;
      const sx = headX + side * (11.6 + f * 1.6);
      const sy = 171.0 - f * 15.5;
      const sz = 1.5 + f * 3.8;
      const r = f < 0.7 ? 1.5 : 1.0;
      for (let ox = -1; ox <= 1; ox += 1) {
        for (let oz = -1; oz <= 1; oz += 1) {
          if (ox * ox + oz * oz <= r * r) {
            const idx = clamp(Math.floor((0.25 + f * 0.65) * 9.5), 0, 9);
            addVoxel(sx + ox, sy, sz + oz, pal.furGrad[idx], 'fur');
          }
        }
      }
    }
  }

  // Seven flaring feathered wolftail plumes behind the nape & upper back
  for (let lane = -3; lane <= 3; lane += 1) {
    const absLane = Math.abs(lane);
    const totalDrop = 34.0 - absLane * 3.6;
    const steps = 38;
    for (let s = 0; s <= steps; s += 1) {
      const t = s / steps;
      const px = headX + lane * (2.6 + t * 1.9);
      const py = 165.0 - t * totalDrop;
      const pz = -13.2 - Math.sin(t * Math.PI * 0.72) * 7.2 - (lane === 0 ? t * 2.5 : 0);
      const radius = Math.max(0.85, (2.6 - absLane * 0.16) * (1 - t ** 1.65));
      for (let ox = -2; ox <= 2; ox += 1) {
        for (let oz = -2; oz <= 2; oz += 1) {
          if (ox * ox + oz * oz <= radius * radius) {
            const blockBand = Math.floor(s / 3) * 3 / steps;
            const tone = clamp(blockBand * 0.9 + (3 - absLane) * 0.04, 0, 1);
            addVoxel(px + ox, py, pz + oz, pal.furGrad[clamp(Math.floor(tone * 9.5), 0, 9)], 'fur');
          }
        }
      }
    }
  }

  // Thick nape bridge tying plumes solidly to the back of the skull
  for (let y = 156; y <= 165; y += 1) {
    for (let x = -8; x <= 7; x += 1) {
      for (let z = -14; z <= -12; z += 1) {
        addVoxel(x, y, z, pal.furGrad[clamp(Math.floor(((y - 156) / 9) * 4), 0, 4)], 'fur');
      }
    }
  }

  // Crimson fabric tie band and brass cuff ring securing the wolftail clearly on outer nape
  for (let x = -10; x <= 9; x += 1) {
    for (let y = 156; y <= 159; y += 1) {
      const isRing = Math.abs(x + 0.5) <= 2.0 && (y === 157 || y === 158);
      const bColor = isRing ? pal.metalGrad[(y - 157) % 3] : pal.bandGrad[(Math.abs(x) + y) % 3];
      addVoxel(x, y, -18, bColor, isRing ? 'brass' : 'fabric');
      addVoxel(x, y, -19, bColor, isRing ? 'brass' : 'fabric');
    }
  }

  return { voxels: [...voxelMap.values()], pal, hairVariant };
}

function buildWearableSpec(voxels) {
  const byBone = new Map();
  for (const vx of voxels) {
    if (!byBone.has(vx.bone)) byBone.set(vx.bone, []);
    byBone.get(vx.bone).push(vx);
  }
  const wearableParts = [];
  for (const bone of ['head', 'neck', 'chest']) {
    const items = byBone.get(bone);
    if (items && items.length > 0) wearableParts.push({ bone, voxels: items });
  }
  return {
    id: ID_TAG,
    name: ID_TAG,
    voxelSizeMeters: VOX_M,
    hostSlot: 'hair',
    rigSchema: 'voxel_v3_wearable',
    cageId: 'body_cage_8head_v1',
    mountSlot: 'hair',
    layer: 1,
    occludesBodyRegions: [],
    wearableParts,
  };
}

function toCraftGrid(voxels, lodLevel) {
  let minX = Infinity, minY = Infinity, minZ = Infinity;
  let maxX = -Infinity, maxY = -Infinity, maxZ = -Infinity;
  for (const vx of voxels) {
    if (vx.x < minX) minX = vx.x;
    if (vx.y < minY) minY = vx.y;
    if (vx.z < minZ) minZ = vx.z;
    if (vx.x > maxX) maxX = vx.x;
    if (vx.y > maxY) maxY = vx.y;
    if (vx.z > maxZ) maxZ = vx.z;
  }
  const stride = lodLevel >= 1 ? 2 : 1;
  const grid = new VoxelCraftGrid(
    Math.ceil((maxX - minX + 1) / stride) + 2,
    Math.ceil((maxY - minY + 1) / stride) + 2,
    Math.ceil((maxZ - minZ + 1) / stride) + 2,
    { voxelSizeMeters: VOX_M * stride, materialKeys: CANON_MATS },
  );
  for (const vx of voxels) {
    grid.set(
      Math.floor((vx.x - minX) / stride) + 1,
      Math.floor((vx.y - minY) / stride) + 1,
      Math.floor((vx.z - minZ) / stride) + 1,
      vx.color,
      MAT_CODE[vx.material] || 1,
    );
  }
  return grid;
}

export function build(options = {}) {
  const opts = options && typeof options === 'object' ? options : {};
  const { voxels, pal, hairVariant } = generateWolftailData(opts);
  const wearable = buildWearableSpec(voxels);
  if (opts.mode === 'wearable') return wearable;

  const lodLevel = opts.lodLevel >= 1 || opts.lod === 1 ? 1 : 0;
  const grid = toCraftGrid(voxels, lodLevel);
  const handle = buildCraftAssetHandle(ID_TAG, grid, {
    lodLevel,
    id: ID_TAG,
    entryId: ID_TAG,
    slot: 'hair',
    hostSlot: 'hair',
    mountSlot: 'hair',
    mountSlots: ['hair'],
    layer: 1,
    shellOffsetMeters: CLEARANCE,
    clearanceM: CLEARANCE,
    optTier: 'G-OPT1',
    hairVariant,
    materialId: 'fur',
    garmentMeta: { ...ASSET_ENTRY, hairVariant, voxelSizeMeters: VOX_M },
  });
  return {
    ...handle,
    stats: { ...handle.stats, drawBatches: handle.stats?.drawCalls ?? CANON_MATS.length },
    wearable,
    grid,
    materialKeys: CANON_MATS,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, hairVariant, voxelSizeMeters: VOX_M },
    meta: { ...ASSET_ENTRY, hairVariant, voxelSizeMeters: VOX_M },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
