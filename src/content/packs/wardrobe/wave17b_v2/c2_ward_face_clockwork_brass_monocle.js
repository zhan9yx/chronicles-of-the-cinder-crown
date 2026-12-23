/**
 * @file src/content/packs/wardrobe/wave17b_v2/c2_ward_face_clockwork_brass_monocle.js
 * Wave-27C Hero Wearable v3 Face Accessory (L2, mask): Clockwork Vernier Brass Monocle.
 * Asymmetric right-eye gear-toothed brass monocle with cyan glass lens, flip-up vernier loupe tab,
 * right temple arm hugging outside the ear, rear stabilizer arch, and cheek chain loop.
 * Zero three imports. Lazy build export. Zero U+00B7/emoji.
 */

import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
} from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import {
  normalizeHexNumber,
  scaleLinearHex,
  hexNumberToString,
} from '../../../../avatar/HumanoidBodyCage.js';

const MONOCLE_ID = 'c2_ward_face_clockwork_brass_monocle';
const CELL = 0.01;
const GAP_M = 0.022;
const MAT_SET = Object.freeze(['brass', 'glass', 'metal', 'forged_metal']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: MONOCLE_ID,
  entryId: MONOCLE_ID,
  label: 'Clockwork Vernier Brass Monocle',
  labelZh: '发条游标黄铜单片镜',
  hostSlot: 'face_accessory',
  slot: 'face_accessory',
  mountSlot: 'mask',
  mountSlots: Object.freeze(['mask']),
  layer: 2,
  layerToken: 'L2',
  shellOffsetMeters: GAP_M,
  clearanceM: GAP_M,
  optTier: 'G-OPT1',
  hasSplitSkirt: false,
  hasDynamicCloth: false,
  voxelSizeMeters: CELL,
  materialId: 'brass',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['head']),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze([]),
  preserveMask: Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']),
  declaredOpenings: Object.freeze(['head_cavity']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/wardrobe/mastercraftPart1.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function mixPalette(opt) {
  const dp = opt?.dyePalette && typeof opt.dyePalette === 'object' ? opt.dyePalette : {};
  const brass = normalizeHexNumber(dp.metal, 0xe0ae48);
  const brassHi = scaleLinearHex(brass, 1.28);
  const brassLo = scaleLinearHex(brass, 0.64);
  const copper = normalizeHexNumber(dp.secondary, 0xa8642d);
  const copperDk = scaleLinearHex(copper, 0.68);
  const lens = normalizeHexNumber(dp.accent, 0x6dd6e8);
  const lensGlint = scaleLinearHex(lens, 1.32);
  const lensDeep = scaleLinearHex(lens, 0.58);
  const steel = 0x7b8594;
  return {
    primary: hexNumberToString(brass),
    secondary: hexNumberToString(copper),
    accent: hexNumberToString(lens),
    metal: hexNumberToString(brass),
    tones: { brass, brassHi, brassLo, copper, copperDk, lens, lensGlint, lensDeep, steel },
  };
}

function jitter(base, k) {
  const delta = ((k * 17) % 7) - 3;
  return scaleLinearHex(base, 1 + delta * 0.025) & 0xffffff;
}

function composeMonocle(tones) {
  const voxMap = new Map();
  const plot = (x, y, z, color, material) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    voxMap.set(`${ix},${iy},${iz}`, {
      x: ix,
      y: iy,
      z: iz,
      color: color & 0xffffff,
      material,
      bone: 'head',
      region: 'HEAD',
    });
  };

  // Right eye center in HeroBody is approx x=4, y=168, front cleared at z=11
  const ex = 4;
  const ey = 168;
  const ez = 11;

  // Multi-layer stepped gear-toothed brass monocle bezel & translucent cyan lens
  for (let dy = -4; dy <= 4; dy += 1) {
    for (let dx = -4; dx <= 4; dx += 1) {
      const r = Math.hypot(dx, dy);
      if (r > 4.2) continue;
      if (r <= 2.3) {
        const isSpec = dx <= 0 && dy >= 1 && dx + dy === 1;
        const cLens = isSpec ? tones.lensGlint : (dy < -1 ? tones.lensDeep : tones.lens);
        plot(ex + dx, ey + dy, ez, jitter(cLens, dx + dy * 3), 'glass');
      } else if (r <= 3.7) {
        const ang = Math.atan2(dy, dx);
        const tooth = Math.sin(ang * 8) > 0.35;
        plot(ex + dx, ey + dy, ez, jitter(tooth ? tones.brassHi : tones.brass, dx * 2 + dy), 'brass');
        plot(ex + dx, ey + dy, ez + 1, jitter(tooth ? tones.brass : tones.copper, dx + dy), tooth ? 'brass' : 'metal');
      } else {
        // Outer gear teeth on cardinal/diagonal positions
        const ang = Math.atan2(dy, dx);
        if (Math.sin(ang * 8) > 0.55) {
          plot(ex + dx, ey + dy, ez + 1, tones.brassHi, 'brass');
        }
      }
    }
  }

  // Flip-up miniature vernier loupe tab angled above outer corner
  for (let dy = 0; dy <= 3; dy += 1) {
    for (let dx = 0; dx <= 3; dx += 1) {
      const r = Math.hypot(dx - 1.5, dy - 1.5);
      if (r > 1.9) continue;
      const isLensDot = r <= 0.85;
      plot(ex + 3 + dx, ey + 2 + dy, ez + 1, isLensDot ? tones.lensGlint : tones.brassLo, isLensDot ? 'glass' : 'brass');
    }
  }
  // Tiny adjustment dial screw at right edge
  plot(ex + 5, ey, ez + 1, tones.steel, 'forged_metal');
  plot(ex + 5, ey - 1, ez + 1, tones.copperDk, 'metal');

  // Solid brass brow-temple bracket connecting outer bezel to right temple arm (x=10..11)
  for (let x = ex + 4; x <= 11; x += 1) {
    const zPos = Math.round(ez - (x - (ex + 4)) * 0.4);
    plot(x, ey, zPos, jitter(tones.brass, x), 'brass');
    plot(x, ey + 1, zPos, jitter(tones.brassLo, x + 2), 'brass');
  }

  // Right temple arm running cleanly outside ear (x=11, y=168..169) back to skull rear
  for (let z = -14; z <= 10; z += 1) {
    const armX = z <= -10 ? 10 : 11;
    plot(armX, 168, z, jitter(tones.brass, z), 'brass');
    if (z >= -4 && z <= 6) {
      plot(armX, 169, z, jitter(tones.copper, z + 3), 'metal');
    }
  }

  // Half-arch stabilizer wire curving neatly around the back of skull to left temple anchor
  for (let x = -11; x <= 10; x += 1) {
    const zArch = Math.round(-14.2 + (x * x) / 48.0);
    const zSafe = Math.min(-14, zArch);
    plot(x, 168, zSafe, (x % 3 === 0) ? tones.steel : jitter(tones.brassLo, x), (x % 3 === 0) ? 'forged_metal' : 'brass');
  }
  // Left temple short hook anchoring back wire
  for (let z = -14; z <= -7; z += 1) {
    plot(-11, 168, z, jitter(tones.brass, z * 2), 'brass');
  }
  plot(-11, 167, -7, tones.copper, 'metal');

  // Draped delicate clockwork chain loop from bottom-right bezel to temple arm
  const chainPts = [
    [8, 165, 10], [9, 164, 9], [9, 164, 8], [10, 163, 7], [10, 163, 6],
    [10, 162, 5], [10, 162, 4], [11, 162, 3], [11, 162, 2], [11, 163, 1],
    [11, 163, 0], [11, 164, -1], [11, 165, -2], [11, 166, -3], [11, 167, -3],
  ];
  for (let i = 0; i < chainPts.length; i += 1) {
    const [cx, cy, cz] = chainPts[i];
    plot(cx, cy, cz, (i & 1) ? tones.brassHi : tones.copper, (i & 1) ? 'brass' : 'metal');
  }

  return Array.from(voxMap.values());
}

export function build(options = {}) {
  const opts = options && typeof options === 'object' ? options : {};
  const lod = opts.lodLevel >= 1 || opts.lod === 1 ? 1 : 0;
  const pal = mixPalette(opts);
  const voxels = composeMonocle(pal.tones);

  const wearable = {
    id: MONOCLE_ID,
    name: MONOCLE_ID,
    voxelSizeMeters: CELL,
    hostSlot: 'face_accessory',
    rigSchema: 'voxel_v3_wearable',
    cageId: 'body_cage_8head_v1',
    mountSlot: 'mask',
    layer: 2,
    occludesBodyRegions: [],
    wearableParts: [{ bone: 'head', voxels }],
  };

  if (opts.mode === 'wearable') {
    return wearable;
  }

  const mIdx = new Map();
  for (let i = 0; i < MAT_SET.length; i += 1) mIdx.set(MAT_SET[i], i + 1);

  const grid = new VoxelCraftGrid(28, 18, 32, { voxelSizeMeters: CELL, materialKeys: MAT_SET });
  for (const v of voxels) {
    if (lod >= 1 && (v.y & 1)) continue;
    grid.set(v.x + 14, v.y - 158, v.z + 17, v.color, mIdx.get(v.material) || 1);
  }

  const h = buildCraftAssetHandle(MONOCLE_ID, grid, {
    lodLevel: lod,
    id: MONOCLE_ID,
    entryId: MONOCLE_ID,
    slot: 'face_accessory',
    hostSlot: 'face_accessory',
    mountSlots: ['mask'],
    layer: 2,
    shellOffsetMeters: GAP_M,
    clearanceM: GAP_M,
    optTier: 'G-OPT1',
    materialId: 'brass',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: CELL },
  });

  return {
    ...h,
    wearable,
    grid,
    materialKeys: MAT_SET,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: CELL },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: CELL },
  };
}

export const buildVisual = build;
export default ASSET_ENTRY;
