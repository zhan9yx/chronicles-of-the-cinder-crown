/**
 * @file src/content/packs/wardrobe/wave11c_v2/c9_sig_hat_dawncrest_gilded_shako.js
 * Wave-27C Headwear v3 (hat, L2): Dawncrest Gilded Shako.
 * Tall flared navy wool shako with brass upper/lower bands, sunburst front emblem,
 * curved forward visor bill, and upright layered crimson feather plume.
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const SHAKO_ID = 'c9_sig_hat_dawncrest_gilded_shako';
const VOX_UNIT = 0.01;
const SHAKO_MATS = Object.freeze(['fabric', 'brass', 'feather']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: SHAKO_ID,
  entryId: SHAKO_ID,
  label: 'Dawncrest Gilded Shako',
  labelZh: '晨徽鎏金高筒礼帽',
  hostSlot: 'headwear_hat',
  slot: 'headwear_hat',
  mountSlots: Object.freeze(['hat']),
  mountSlot: 'hat',
  layer: 2,
  layerToken: 'L2',
  shellOffsetMeters: 0.025,
  clearanceM: 0.025,
  optTier: 'G-OPT1',
  hasSplitSkirt: false,
  hasDynamicCloth: false,
  voxelSizeMeters: VOX_UNIT,
  materialId: 'fabric',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['head']),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze(['HAIR_TOP']),
  preserveMask: Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']),
  declaredOpenings: Object.freeze(['head_cavity']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  hairCoexistence: 'hair.under_hat',
  rigSchema: 'voxel_v3_wearable',
  cageId: 'body_cage_8head_v1',
  sourceRefPath: 'src/content/packs/wardrobe/signature_relics_and_garments/mastercraftPart2.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function brighten(hex, amount) {
  const c = (shift) => Math.max(0, Math.min(255, ((hex >> shift) & 255) + amount));
  return (c(16) << 16) | (c(8) << 8) | c(0);
}

function mixRgb(h1, h2, ratio) {
  const r = Math.round(((h1 >> 16) & 255) * (1 - ratio) + ((h2 >> 16) & 255) * ratio);
  const g = Math.round(((h1 >> 8) & 255) * (1 - ratio) + ((h2 >> 8) & 255) * ratio);
  const b = Math.round((h1 & 255) * (1 - ratio) + (h2 & 255) * ratio);
  return (r << 16) | (g << 8) | b;
}

function composeShako(navy, brass, crimson) {
  const cx = -0.5;
  const cz = -1.0;
  const dict = {};
  const setVox = (x, y, z, color, material) => {
    const xi = Math.round(x);
    const yi = Math.round(y);
    const zi = Math.round(z);
    dict[`${xi},${yi},${zi}`] = { x: xi, y: yi, z: zi, color, material, bone: 'head', region: 'HEAD' };
  };

  // Flared cylindrical shako body (y=174..195), hollow over head y=174..184, flat closed top y=194..195
  for (let y = 174; y <= 195; y += 1) {
    const progress = (y - 174) / 21;
    const rx = 13.4 + progress * 1.9;
    const rz = 15.4 + progress * 1.7;
    const lid = y >= 194;
    const trimLower = y <= 176;
    const trimUpper = y >= 192 && y <= 193;
    const chevronBand = y === 177 || y === 191;

    for (let dx = -16; dx <= 16; dx += 1) {
      for (let dz = -18; dz <= 18; dz += 1) {
        const dOuter = Math.hypot(dx / rx, dz / rz);
        if (dOuter > 1.0) continue;
        const dInner = Math.hypot(dx / (rx - 1.6), dz / (rz - 1.6));
        if (!lid && dInner < 1.0) continue;

        const x = Math.round(cx + dx);
        const z = Math.round(cz + dz);
        const angle = Math.atan2(dz, dx);
        const braidWave = chevronBand && Math.sin(angle * 10) > 0.25;
        const clothGrain = ((x * 3 + y * 5 + z) & 3) * 4 - 6;

        if (trimLower || trimUpper || braidWave) {
          const sheen = Math.round(Math.cos(angle - 0.8) * 18) + (y === 193 ? 12 : -6);
          setVox(x, y, z, brighten(brass, sheen), 'brass');
        } else if (lid) {
          const radialShade = Math.round((1 - dOuter) * 14) + clothGrain;
          setVox(x, y, z, brighten(navy, radialShade + 6), 'fabric');
        } else {
          setVox(x, y, z, brighten(navy, clothGrain + Math.round(progress * 10)), 'fabric');
        }
      }
    }
  }

  // Forward curved visor bill (y=173..175, z=12..18)
  for (let dx = -9; dx <= 9; dx += 1) {
    for (let dz = 13; dz <= 19; dz += 1) {
      const oval = (dx / 9.2) ** 2 + ((dz - 12.6) / 6.5) ** 2;
      if (oval > 1.0) continue;
      const x = Math.round(cx + dx);
      const z = Math.round(cz + dz);
      const drop = dz >= 17 ? 173 : 174;
      const brimEdge = oval > 0.72;
      setVox(x, drop, z, brimEdge ? brighten(brass, 10 - (dz - 13) * 3) : brighten(navy, -16), brimEdge ? 'brass' : 'fabric');
      if (dz <= 14) {
        setVox(x, drop + 1, z, brighten(brass, 14), 'brass');
      }
    }
  }

  // Gilded sunburst front dawncrest medallion plate (y=181..188, front z~15..16)
  for (let ry = -4; ry <= 4; ry += 1) {
    for (let rx = -4; rx <= 4; rx += 1) {
      const dist = Math.hypot(rx, ry);
      if (dist > 4.2) continue;
      const isRay = dist > 2.6 && ((rx === 0) || (ry === 0) || Math.abs(rx) === Math.abs(ry));
      if (dist > 2.8 && !isRay) continue;
      const px = Math.round(cx + rx);
      const py = 185 + ry;
      const pz = 16 - (Math.abs(rx) >= 3 ? 1 : 0);
      const col = dist <= 1.2 ? brighten(brass, 34) : (isRay ? brighten(brass, 16) : mixRgb(brass, crimson, 0.35));
      setVox(px, py, pz, col, 'brass');
      setVox(px, py, pz - 1, brighten(brass, -18), 'brass');
    }
  }

  // Brass cockade socket holding the upright crimson ceremonial plume
  for (let sx = -1; sx <= 1; sx += 1) {
    for (let sz = 12; sz <= 14; sz += 1) {
      setVox(cx + sx, 194, sz, brighten(brass, 20), 'brass');
      setVox(cx + sx, 195, sz, brighten(brass, 8), 'brass');
    }
  }

  // Tall layered upright feather plume curving slightly backward (y=195..210)
  for (let h = 0; h <= 14; h += 1) {
    const f = h / 14;
    const py = 195 + h;
    const pz = Math.round(13 - f * f * 3.8);
    const width = h <= 2 ? 1 : (h <= 9 ? 2 : (h <= 12 ? 1 : 0));
    const depth = h <= 10 ? 1 : 0;
    for (let ox = -width; ox <= width; ox += 1) {
      for (let oz = -depth; oz <= depth; oz += 1) {
        if (Math.abs(ox) === 2 && Math.abs(oz) === 1) continue;
        const tipMix = f > 0.72 ? (f - 0.72) / 0.28 : 0;
        const featherShade = mixRgb(brighten(crimson, (h % 3) * 10 - 12), brighten(brass, 24), tipMix * 0.65);
        setVox(cx + ox, py, pz + oz, featherShade, 'feather');
      }
    }
  }

  return Object.values(dict);
}

function buildShakoGrid(voxels, lodLevel) {
  const step = lodLevel === 0 ? 1 : 2;
  const xs = voxels.map((v) => v.x);
  const ys = voxels.map((v) => v.y);
  const zs = voxels.map((v) => v.z);
  const minX = Math.min(...xs), maxX = Math.max(...xs);
  const minY = Math.min(...ys), maxY = Math.max(...ys);
  const minZ = Math.min(...zs), maxZ = Math.max(...zs);

  const g = new VoxelCraftGrid(
    Math.ceil((maxX - minX + 3) / step),
    Math.ceil((maxY - minY + 3) / step),
    Math.ceil((maxZ - minZ + 3) / step),
    { voxelSizeMeters: VOX_UNIT * step, materialKeys: SHAKO_MATS },
  );
  voxels.forEach((v) => {
    g.set(
      Math.floor((v.x - minX + 1) / step),
      Math.floor((v.y - minY + 1) / step),
      Math.floor((v.z - minZ + 1) / step),
      v.color,
      SHAKO_MATS.indexOf(v.material) + 1,
    );
  });
  return g;
}

export function build(options = {}) {
  const opts = options && typeof options === 'object' ? options : {};
  const d = opts?.dyePalette && typeof opts.dyePalette === 'object' ? opts.dyePalette : {};
  const navy = normalizeHexNumber(d.primary, 0x1d2b4c);
  const brass = normalizeHexNumber(d.secondary, 0xdca93c);
  const crimson = normalizeHexNumber(d.accent, 0xc8373b);
  const dyePalette = {
    primary: hexNumberToString(navy),
    secondary: hexNumberToString(brass),
    accent: hexNumberToString(crimson),
  };

  const voxels = composeShako(navy, brass, crimson);
  const wearable = {
    id: SHAKO_ID,
    name: SHAKO_ID,
    voxelSizeMeters: VOX_UNIT,
    hostSlot: 'headwear_hat',
    rigSchema: 'voxel_v3_wearable',
    cageId: 'body_cage_8head_v1',
    mountSlot: 'hat',
    layer: 2,
    occludesBodyRegions: [],
    wearableParts: [{ bone: 'head', voxels }],
  };
  if (opts.mode === 'wearable') return wearable;

  const lodLevel = opts.lodLevel >= 1 || opts.lod >= 1 ? 1 : 0;
  const grid = buildShakoGrid(voxels, lodLevel);
  const handle = buildCraftAssetHandle(SHAKO_ID, grid, {
    lodLevel,
    id: SHAKO_ID,
    entryId: SHAKO_ID,
    slot: 'headwear_hat',
    hostSlot: 'headwear_hat',
    mountSlots: ['hat'],
    layer: 2,
    shellOffsetMeters: 0.025,
    clearanceM: 0.025,
    optTier: 'G-OPT1',
    materialId: 'fabric',
    hairCoexistence: 'hair.under_hat',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VOX_UNIT },
  });
  return {
    ...handle,
    wearable,
    grid,
    materialKeys: SHAKO_MATS,
    dyePalette,
    hairCoexistence: 'hair.under_hat',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VOX_UNIT },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: VOX_UNIT },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
