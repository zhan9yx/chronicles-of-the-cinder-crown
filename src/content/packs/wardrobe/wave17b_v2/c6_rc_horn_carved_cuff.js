/**
 * @file src/content/packs/wardrobe/wave17b_v2/c6_rc_horn_carved_cuff.js
 * Wave-27C Hero Wearable v3 (L2, face_accessory/mask): Carved Horn Temple Cuff.
 * Sculpted brow circlet connecting twin asymmetric carved ivory horns wrapped in
 * brass filigree collars, inlaid turquoise emissive runes, and iron tension pins.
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

const CUFF_ID = 'c6_rc_horn_carved_cuff';
const STEP_M = 0.01;
const OFFSET_M = 0.025;
const MAT_LIST = Object.freeze(['plaster', 'brass', 'emissive_rune', 'iron']);
const SAFE_REGIONS = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: CUFF_ID,
  entryId: CUFF_ID,
  label: 'Carved Horn Temple Cuff',
  labelZh: '雕纹角饰额箍',
  hostSlot: 'face_accessory',
  slot: 'face_accessory',
  mountSlot: 'mask',
  mountSlots: Object.freeze(['mask']),
  layer: 2,
  layerToken: 'L2',
  shellOffsetMeters: OFFSET_M,
  clearanceM: OFFSET_M,
  optTier: 'G-OPT1',
  hasSplitSkirt: false,
  hasDynamicCloth: false,
  voxelSizeMeters: STEP_M,
  materialId: 'plaster',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['head']),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze([]),
  preserveMask: SAFE_REGIONS,
  declaredOpenings: Object.freeze(['head_cavity']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/wardrobe/mastercraftPart1.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function makeCuffColors(opts) {
  const d = opts?.dyePalette && typeof opts.dyePalette === 'object' ? opts.dyePalette : {};
  const ivory = normalizeHexNumber(d.primary, 0xe5dcc3);
  const bronze = normalizeHexNumber(d.metal, 0xa87a42);
  const runeGlow = normalizeHexNumber(d.accent, 0x3ad1c3);
  const ironPin = 0x5c646d;
  return {
    primary: hexNumberToString(ivory),
    secondary: hexNumberToString(scaleLinearHex(ivory, 0.74)),
    accent: hexNumberToString(runeGlow),
    metal: hexNumberToString(bronze),
    sw: {
      ivoryLight: scaleLinearHex(ivory, 1.08),
      ivoryMid: ivory,
      ivoryShade: scaleLinearHex(ivory, 0.78),
      ivoryDark: scaleLinearHex(ivory, 0.62),
      brassHi: scaleLinearHex(bronze, 1.25),
      brassMid: bronze,
      brassDark: scaleLinearHex(bronze, 0.72),
      runeBright: scaleLinearHex(runeGlow, 1.18),
      runeMid: runeGlow,
      runeDeep: scaleLinearHex(runeGlow, 0.72),
      ironHi: scaleLinearHex(ironPin, 1.22),
      ironDark: scaleLinearHex(ironPin, 0.80),
    },
  };
}

class VoxelCollector {
  constructor() {
    this.cells = new Map();
  }
  plot(x, y, z, color, material) {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    this.cells.set(`${ix},${iy},${iz}`, {
      x: ix,
      y: iy,
      z: iz,
      color,
      material,
      bone: 'head',
      region: 'HEAD',
    });
  }
  toArray() {
    return [...this.cells.values()];
  }
}

function sculptHornBranch(vc, sw, side, maxStep, baseY, sweepScale) {
  // Attach directly to the brow circlet outer face at temple sides (clearing head x=[-10,9])
  const anchorX = side > 0 ? 11.4 : -13.0;
  const anchorZ = 1;
  for (let s = 0; s <= maxStep; s += 1) {
    const t = s / maxStep;
    const cx = anchorX + side * (t * 5.6 * sweepScale + Math.sin(t * Math.PI) * 1.4);
    const cy = baseY + t * (12.5 * sweepScale) + t * t * 2.2;
    const cz = anchorZ - t * (6.5 * sweepScale) + Math.sin(t * Math.PI * 0.9) * 1.6;
    const radius = Math.max(0.6, 2.05 * (1 - t * 0.66));
    const isBrassBand = s === 1 || s === 2 || s === Math.floor(maxStep * 0.55);
    const isRuneBand = s === Math.floor(maxStep * 0.35);

    const ir = Math.ceil(radius);
    for (let dx = -ir; dx <= ir; dx += 1) {
      for (let dy = -ir; dy <= ir; dy += 1) {
        for (let dz = -ir; dz <= ir; dz += 1) {
          const dist = Math.hypot(dx, dy * 0.9, dz);
          if (dist > radius + 0.15) continue;
          let col = sw.ivoryMid;
          let mat = 'plaster';
          if (isBrassBand) {
            col = dy > 0 ? sw.brassHi : (dx * side < 0 ? sw.brassDark : sw.brassMid);
            mat = 'brass';
          } else if (isRuneBand && dist >= radius - 0.8) {
            col = ((s + dx + dz) % 2 === 0) ? sw.runeBright : sw.runeMid;
            mat = 'emissive_rune';
          } else {
            col = dy > 0 ? sw.ivoryLight : (dx * side < 0 ? sw.ivoryShade : (s % 4 === 0 ? sw.ivoryDark : sw.ivoryMid));
            mat = 'plaster';
          }
          vc.plot(cx + dx, cy + dy, cz + dz, col, mat);
        }
      }
    }
  }
}

function createWearableVoxels(sw) {
  const vc = new VoxelCollector();
  const centerX = -0.5;
  const centerZ = -1.0;

  // Continuous sculpted brow circlet band connecting both temple horn cuffs
  const segs = 220;
  for (let i = 0; i < segs; i += 1) {
    const phi = (i / segs) * Math.PI * 2;
    const sinP = Math.sin(phi);
    const cosP = Math.cos(phi);
    const rx = 11.8;
    const rz = 13.4;
    const px = centerX + sinP * rx;
    const pz = centerZ + cosP * rz;
    const wave = Math.cos(phi * 2) * 0.45;
    const py = 174.0 + wave;

    // Lower brass filigree rail
    vc.plot(px, py - 1, pz, (i % 5 === 0) ? sw.brassHi : sw.brassMid, 'brass');
    // Main carved ivory band with periodic glowing rune inlay
    const runeTick = (i % 14) >= 0 && (i % 14) <= 2;
    vc.plot(
      px,
      py,
      pz,
      runeTick ? (i % 2 === 0 ? sw.runeBright : sw.runeMid) : (i % 3 === 0 ? sw.ivoryLight : sw.ivoryMid),
      runeTick ? 'emissive_rune' : 'plaster',
    );
    // Upper crest rim
    vc.plot(px, py + 1, pz, (i % 6 === 0) ? sw.brassHi : sw.brassDark, 'brass');

    // Slight radial fullness at front forehead and sides
    if (cosP > 0.65 || Math.abs(sinP) > 0.78) {
      const ox = px + sinP * 0.9;
      const oz = pz + cosP * 0.9;
      vc.plot(ox, py, oz, runeTick ? sw.runeDeep : sw.ivoryShade, runeTick ? 'emissive_rune' : 'plaster');
    }
  }

  // Central sculpted diamond brow medallion (+Z front)
  for (let dx = -2; dx <= 2; dx += 1) {
    for (let dy = -2; dy <= 3; dy += 1) {
      const m = Math.abs(dx) + Math.abs(dy - 0.5);
      if (m > 2.8) continue;
      const pz = 13 + (m < 1.2 ? 1 : 0);
      if (m < 1.2) {
        vc.plot(dx, 174 + dy, pz, dy > 0 ? sw.runeBright : sw.runeMid, 'emissive_rune');
      } else {
        vc.plot(dx, 174 + dy, pz, dy > 1 ? sw.brassHi : sw.brassMid, 'brass');
      }
    }
  }

  // Twin carved ivory horns mounted to the temple cuffs (right larger, left companion)
  sculptHornBranch(vc, sw, 1, 16, 175, 1.0);
  sculptHornBranch(vc, sw, -1, 12, 175, 0.78);

  // Iron tension pins flanking both temple cuffs
  for (const side of [-1, 1]) {
    const px = side > 0 ? 12 : -13;
    for (let z = -1; z <= 3; z += 1) {
      vc.plot(px, 174, z, z === 1 ? sw.ironHi : sw.ironDark, 'iron');
      if (z === 0 || z === 2) {
        vc.plot(px + side, 174, z, sw.brassHi, 'brass');
      }
    }
  }

  return vc.toArray();
}

function packIntoGrid(voxels, halfRes) {
  let x0 = Infinity, y0 = Infinity, z0 = Infinity;
  let x1 = -Infinity, y1 = -Infinity, z1 = -Infinity;
  for (const v of voxels) {
    x0 = Math.min(x0, v.x); x1 = Math.max(x1, v.x);
    y0 = Math.min(y0, v.y); y1 = Math.max(y1, v.y);
    z0 = Math.min(z0, v.z); z1 = Math.max(z1, v.z);
  }
  const grid = new VoxelCraftGrid(x1 - x0 + 3, y1 - y0 + 3, z1 - z0 + 3, {
    voxelSizeMeters: STEP_M,
    materialKeys: MAT_LIST,
  });
  for (const v of voxels) {
    if (halfRes && ((v.x ^ v.y ^ v.z) & 1) === 1) continue;
    const mi = MAT_LIST.indexOf(v.material) + 1;
    grid.set(v.x - x0 + 1, v.y - y0 + 1, v.z - z0 + 1, v.color, mi > 0 ? mi : 1);
  }
  return grid;
}

export function buildVisual(options = {}) {
  const cfg = options && typeof options === 'object' ? options : {};
  const pal = makeCuffColors(cfg);
  const voxels = createWearableVoxels(pal.sw);

  const wearable = {
    id: CUFF_ID,
    name: CUFF_ID,
    voxelSizeMeters: STEP_M,
    hostSlot: 'face_accessory',
    rigSchema: 'voxel_v3_wearable',
    cageId: 'body_cage_8head_v1',
    mountSlot: 'mask',
    layer: 2,
    occludesBodyRegions: [],
    wearableParts: [{ bone: 'head', voxels }],
  };

  if (cfg.mode === 'wearable') {
    return wearable;
  }

  const lodLevel = cfg.lodLevel ?? cfg.lod ?? 0;
  const grid = packIntoGrid(voxels, lodLevel >= 1);
  const asset = buildCraftAssetHandle(CUFF_ID, grid, {
    lodLevel,
    id: CUFF_ID,
    entryId: CUFF_ID,
    slot: 'face_accessory',
    hostSlot: 'face_accessory',
    mountSlots: ['mask'],
    layer: 2,
    shellOffsetMeters: OFFSET_M,
    clearanceM: OFFSET_M,
    optTier: 'G-OPT1',
    materialId: 'plaster',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: STEP_M },
  });

  return {
    ...asset,
    wearable,
    grid,
    materialKeys: MAT_LIST,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: STEP_M },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: STEP_M },
  };
}

export function build(options = {}) {
  return buildVisual(options);
}

export default ASSET_ENTRY;
