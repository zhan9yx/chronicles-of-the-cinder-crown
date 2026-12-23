/**
 * @file src/content/packs/wardrobe/wave15a_v2/c6_rc_mask_half_carved_wood.js
 * Wave-27C Hero Wearable v3 (L3, face_accessory/mask): Half Carved Wood Mask.
 * Sculpted cedarwood upper-face spirit mask with flared asymmetric brow crests,
 * gilt brass nose & scroll ridge, almond eye apertures, carved endgrain rim,
 * and continuous braided crimson silk rear cord with hanging knot tassels.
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

const MASK_KEY = 'c6_rc_mask_half_carved_wood';
const VOX_M = 0.01;
const LAYER_GAP = 0.036;
const WOOD_MATS = Object.freeze(['timber', 'brass', 'silk', 'endgrain']);
const KEEP_ZONES = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: MASK_KEY,
  entryId: MASK_KEY,
  label: 'Half Carved Wood Mask',
  labelZh: '半面雕木面具',
  hostSlot: 'face_accessory',
  slot: 'face_accessory',
  mountSlot: 'mask',
  mountSlots: Object.freeze(['mask']),
  layer: 3,
  layerToken: 'L3',
  shellOffsetMeters: LAYER_GAP,
  clearanceM: LAYER_GAP,
  optTier: 'G-OPT1',
  hasSplitSkirt: false,
  hasDynamicCloth: false,
  voxelSizeMeters: VOX_M,
  materialId: 'timber',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['head']),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze([]),
  preserveMask: KEEP_ZONES,
  declaredOpenings: Object.freeze(['eye.L', 'eye.R', 'rear_cord_open']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/wardrobe/route_c_cloaks_hair_expressions/mastercraftPart2.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function computeMaskPalette(opts) {
  const custom = opts?.dyePalette && typeof opts.dyePalette === 'object' ? opts.dyePalette : {};
  const cedar = normalizeHexNumber(custom.primary, 0x824f30);
  const grain = normalizeHexNumber(custom.secondary, 0x4f2e1a);
  const gilt = normalizeHexNumber(custom.metal, 0xd8ad48);
  const cord = normalizeHexNumber(custom.accent, 0x992e25);
  return {
    primary: hexNumberToString(cedar),
    secondary: hexNumberToString(grain),
    accent: hexNumberToString(cord),
    metal: hexNumberToString(gilt),
    tone: {
      cedarHi: scaleLinearHex(cedar, 1.24),
      cedarMid: cedar,
      cedarGrain: grain,
      cedarDeep: scaleLinearHex(grain, 0.72),
      giltHi: scaleLinearHex(gilt, 1.20),
      giltMid: gilt,
      giltDark: scaleLinearHex(gilt, 0.74),
      silkHi: scaleLinearHex(cord, 1.22),
      silkMid: cord,
      silkDark: scaleLinearHex(cord, 0.72),
      rimWarm: 0x623a22,
      rimCool: 0x3f2414,
    },
  };
}

function carveWoodMask(tone) {
  const dict = new Map();
  const add = (x, y, z, color, material) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    dict.set(`${ix},${iy},${iz}`, { x: ix, y: iy, z: iz, color, material, bone: 'head', region: 'HEAD' });
  };

  const cx = -0.5;
  const cz = -1.0;

  // Sculpted ceremonial cedarwood upper-face half-mask (y=163..178)
  for (let y = 163; y <= 178; y += 1) {
    const dy = y - 169.0;
    const span = dy > 3 ? 12.2 : 11.4;
    for (let x = -12; x <= 11; x += 1) {
      const rx = x - cx;
      if (Math.abs(rx) > span) continue;

      // Sculpted lower cheek curve dipping elegantly over the nose bridge
      const absRx = Math.abs(rx);
      const lowerLim = absRx < 2.2 ? -5.0 + absRx * 0.65 : -3.4 + (absRx - 2.2) * 0.32;
      if (dy < lowerLim) continue;

      // Asymmetric flared spirit brow crest peaking higher on the right (+X)
      const flare = absRx > 6.5 ? (absRx - 6.5) * 0.45 : 0;
      const upperLim = 5.4 + flare + (rx > 0 ? 1.5 * Math.sin((rx / 11) * Math.PI) : 0.75 * Math.sin((-rx / 11) * Math.PI));
      if (dy > upperLim) continue;

      // Clean almond eye apertures aligned with HeroBody eyes
      const eyeL = ((x + 4.5) / 2.2) ** 2 + ((y - 168.0) / 1.45) ** 2;
      const eyeR = ((x - 3.5) / 2.2) ** 2 + ((y - 168.0) / 1.45) ** 2;
      if (eyeL < 1.0 || eyeR < 1.0) continue;

      const xRatio = Math.min(0.98, Math.abs(rx) / 12.2);
      const curveZ = cz + Math.sqrt(Math.max(0.08, 1 - xRatio * xRatio)) * 13.7;
      // Sculpted raised nose bridge
      const noseBump = absRx <= 1.8 && dy <= 2.4 && dy >= -4.8 ? (2.2 - absRx * 0.75) : 0;

      const isRim = Math.abs(dy - lowerLim) < 0.95 || Math.abs(absRx - span) < 1.05;
      const isGiltCrest = Math.abs(dy - (upperLim - 0.85)) < 0.95 || (absRx <= 0.85 && dy >= -4.5 && dy <= 5.5);
      const isCheekScroll = dy >= -2.5 && dy <= -1.2 && absRx >= 4.2 && absRx <= 8.2 && ((Math.round(absRx) + y) % 2 === 0);

      for (let layer = 0; layer <= 1; layer += 1) {
        const pz = Math.round(curveZ + noseBump - layer * 0.85);
        // Smooth curve clearing HeroBody head (front surface z<=10 at cheeks, z<=11 at forehead)
        const safeZ = absRx <= 8 && y >= 174 ? Math.max(12, pz) : (absRx <= 7 ? Math.max(10, pz) : pz);
        if (layer === 0 && isGiltCrest) {
          add(x, y, safeZ, (y > 172) ? tone.giltHi : tone.giltMid, 'brass');
        } else if (layer === 0 && isCheekScroll) {
          add(x, y, safeZ, tone.giltDark, 'brass');
        } else if (isRim) {
          add(x, y, safeZ, ((x + y) % 2 === 0) ? tone.rimWarm : tone.rimCool, 'endgrain');
        } else if (layer === 1) {
          add(x, y, safeZ, tone.cedarDeep, 'endgrain');
        } else {
          const grainWave = Math.abs((Math.round(y * 1.4 + Math.sin(x * 0.5) * 2)) % 4);
          const col = grainWave === 0 ? tone.cedarHi : (grainWave === 2 ? tone.cedarGrain : tone.cedarMid);
          add(x, y, safeZ, col, 'timber');
        }
      }
    }
  }

  // Prominent gilt brow gem/finial seated at forehead center
  for (let dx = -1; dx <= 0; dx += 1) {
    for (let dy = 0; dy <= 2; dy += 1) {
      add(dx, 173 + dy, 14, dy === 2 ? tone.giltHi : tone.giltMid, 'brass');
    }
  }

  // Continuous braided crimson silk head-tie wrapping rear of cranium (connects solidly to both mask wings)
  const steps = 220;
  for (let i = 0; i <= steps; i += 1) {
    const th = (i / steps) * Math.PI * 2;
    const px = cx + Math.sin(th) * 11.8;
    const pz = cz + Math.cos(th) * 13.7;
    if (pz > 4.2) continue; // Connects seamlessly into side mask wings around z=2..4
    const braidWave = Math.sin(i * 0.45) * 0.3;
    for (let dy = -1; dy <= 1; dy += 1) {
      const py = 169.5 + dy + braidWave;
      const isTwist = ((i + dy) % 3 === 0);
      add(px, py, pz, isTwist ? tone.silkHi : (dy === -1 ? tone.silkDark : tone.silkMid), 'silk');
    }
  }
  // Temple brass eyelet ties connecting the braided rear cord solidly into both wooden mask wings
  for (const side of [-1, 1]) {
    const wx = side > 0 ? 11 : -12;
    for (let dz = 2; dz <= 6; dz += 1) {
      add(wx, 169, dz, dz === 4 ? tone.giltHi : tone.silkMid, dz === 4 ? 'brass' : 'silk');
      add(wx, 170, dz, tone.silkHi, 'silk');
    }
  }

  // Rear gilt-bound tie knot and twin short hanging crimson tassels at nape (z=-15)
  for (let dx = -2; dx <= 1; dx += 1) {
    for (let dy = -1; dy <= 1; dy += 1) {
      const isCenter = (dx === -1 || dx === 0) && dy === 0;
      add(dx, 169 + dy, -15, isCenter ? tone.giltHi : (dy === 1 ? tone.silkHi : tone.silkMid), isCenter ? 'brass' : 'silk');
      add(dx, 169 + dy, -14, tone.silkDark, 'silk');
    }
  }
  for (const side of [-1, 1]) {
    const tx = side > 0 ? 1 : -2;
    for (let k = 1; k <= 5; k += 1) {
      const tz = -15 - (k >= 4 ? 1 : 0);
      add(tx, 169 - k, tz, k === 1 ? tone.giltDark : (k % 2 === 0 ? tone.silkHi : tone.silkDark), k === 1 ? 'brass' : 'silk');
    }
  }

  return [...dict.values()];
}

function fillCraftGrid(voxels, downsample) {
  let minX = Infinity, minY = Infinity, minZ = Infinity;
  let maxX = -Infinity, maxY = -Infinity, maxZ = -Infinity;
  for (const v of voxels) {
    if (v.x < minX) minX = v.x; if (v.x > maxX) maxX = v.x;
    if (v.y < minY) minY = v.y; if (v.y > maxY) maxY = v.y;
    if (v.z < minZ) minZ = v.z; if (v.z > maxZ) maxZ = v.z;
  }
  const grid = new VoxelCraftGrid(maxX - minX + 3, maxY - minY + 3, maxZ - minZ + 3, {
    voxelSizeMeters: VOX_M,
    materialKeys: WOOD_MATS,
  });
  for (const v of voxels) {
    if (downsample && ((v.x + v.y + v.z) & 1) === 1) continue;
    const mi = WOOD_MATS.indexOf(v.material) + 1;
    grid.set(v.x - minX + 1, v.y - minY + 1, v.z - minZ + 1, v.color, mi > 0 ? mi : 1);
  }
  return grid;
}

export function buildVisual(options = {}) {
  const cfg = options && typeof options === 'object' ? options : {};
  const pal = computeMaskPalette(cfg);
  const voxels = carveWoodMask(pal.tone);

  const wearable = {
    id: MASK_KEY,
    name: MASK_KEY,
    voxelSizeMeters: VOX_M,
    hostSlot: 'face_accessory',
    rigSchema: 'voxel_v3_wearable',
    cageId: 'body_cage_8head_v1',
    mountSlot: 'mask',
    layer: 3,
    occludesBodyRegions: [],
    wearableParts: [{ bone: 'head', voxels }],
  };

  if (cfg.mode === 'wearable') {
    return wearable;
  }

  const lodLevel = cfg.lodLevel ?? cfg.lod ?? 0;
  const grid = fillCraftGrid(voxels, lodLevel >= 1);
  const handle = buildCraftAssetHandle(MASK_KEY, grid, {
    lodLevel,
    id: MASK_KEY,
    entryId: MASK_KEY,
    slot: 'face_accessory',
    hostSlot: 'face_accessory',
    mountSlots: ['mask'],
    layer: 3,
    shellOffsetMeters: LAYER_GAP,
    clearanceM: LAYER_GAP,
    optTier: 'G-OPT1',
    hasSplitSkirt: false,
    materialId: 'timber',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VOX_M },
  });

  return {
    ...handle,
    wearable,
    grid,
    clothParts: ASSET_ENTRY.clothParts,
    materialKeys: WOOD_MATS,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VOX_M },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: VOX_M },
  };
}

export function build(options = {}) {
  return buildVisual(options);
}

export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
