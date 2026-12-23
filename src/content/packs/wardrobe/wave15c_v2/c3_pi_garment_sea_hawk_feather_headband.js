/**
 * @file src/content/packs/wardrobe/wave15c_v2/c3_pi_garment_sea_hawk_feather_headband.js
 * Wave-27C Hero Wearable v3 (Headwear, L2): Sea Hawk Feather Headband.
 * Woven Pelagic indigo-and-hemp brow circlet with mother-of-pearl glaze wave medallion,
 * trailing nape ribbons, and triple swept sea-hawk wing plumes. Zero three imports.
 */

import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
  makeScaledPaint,
} from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import {
  normalizeHexNumber,
  scaleLinearHex,
  hexNumberToString,
} from '../../../../avatar/HumanoidBodyCage.js';

const HEADBAND_ID = 'c3_pi_garment_sea_hawk_feather_headband';
const SCALE_V = 0.01;
const CLEAR_M = 0.028;
const MAT_LIST = Object.freeze(['fabric', 'feather', 'timber', 'glaze']);
const SAFE_MASK = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: HEADBAND_ID,
  entryId: HEADBAND_ID,
  label: 'Sea Hawk Feather Headband',
  labelZh: '海鹰羽织额带',
  hostSlot: 'headwear_hat',
  slot: 'headwear_hat',
  mountSlot: 'hat',
  mountSlots: Object.freeze(['hat']),
  layer: 2,
  layerToken: 'L2',
  shellOffsetMeters: CLEAR_M,
  clearanceM: CLEAR_M,
  optTier: 'G-OPT1',
  hasSplitSkirt: false,
  hasDynamicCloth: false,
  voxelSizeMeters: SCALE_V,
  materialId: 'fabric',
  rigSchema: 'voxel_v3_wearable',
  cageId: 'body_cage_8head_v1',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['head']),
  requiredSockets: Object.freeze([]),
  occludesBodyRegions: Object.freeze([]),
  coverageMask: Object.freeze([]),
  preserveMask: SAFE_MASK,
  declaredOpenings: Object.freeze(['head_cavity']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal', 'cord']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/cultures/pelagic_eight_isles/mastercraftPart1.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function buildPelagicPalette(options) {
  const src = options?.dyePalette && typeof options.dyePalette === 'object' ? options.dyePalette : {};
  const seaBlue = normalizeHexNumber(src.primary, 0x204d6c);
  const hemp = normalizeHexNumber(src.secondary, 0xc9b58c);
  const plumeTip = normalizeHexNumber(src.accent, 0xeef3f6);
  const cord = normalizeHexNumber(src.cord, 0x62442e);
  const hawkSlate = scaleLinearHex(seaBlue, 0.72);
  return {
    primary: hexNumberToString(seaBlue),
    secondary: hexNumberToString(hemp),
    accent: hexNumberToString(plumeTip),
    metal: hexNumberToString(plumeTip),
    cord: hexNumberToString(cord),
    vals: { seaBlue, seaDeep: scaleLinearHex(seaBlue, 0.58), hemp, plumeTip, cord, hawkSlate },
  };
}

function sculptPlume(plotFn, origin, lengthSteps, tiltX, tiltZ, paints) {
  for (let s = 0; s <= lengthSteps; s += 1) {
    const u = s / lengthSteps;
    const fx = origin.x + tiltX * u + Math.sin(u * Math.PI) * 1.4;
    const fy = origin.y + u * (lengthSteps * 0.85);
    const fz = origin.z + tiltZ * u - u * u * 3.8;
    const halfSpan = Math.max(0.65, Math.sin(u * Math.PI * 0.92) * 2.2);
    for (let w = -Math.ceil(halfSpan); w <= Math.ceil(halfSpan); w += 1) {
      const px = Math.round(fx);
      const py = Math.round(fy);
      const pz = Math.round(fz + w);
      const isRachis = w === 0;
      const isTip = u > 0.70;
      const col = isRachis
        ? paints.cord(px, py, pz)
        : isTip
          ? paints.tip(px, py, pz)
          : paints.slate(px, py, pz);
      plotFn(px, py, pz, col, isRachis ? 'timber' : 'feather');
    }
  }
}

function buildHeadbandVoxels(pal) {
  const store = new Map();
  const paints = {
    sea: makeScaledPaint('silk', pal.vals.seaBlue, SCALE_V, { blendBase: 0.44 }),
    seaDeep: makeScaledPaint('silk', pal.vals.seaDeep, SCALE_V, { blendBase: 0.48 }),
    hemp: makeScaledPaint('silk', pal.vals.hemp, SCALE_V, { blendBase: 0.40 }),
    pearl: makeScaledPaint('glaze', pal.vals.plumeTip, SCALE_V, { blendBase: 0.22 }),
    pearlWarm: makeScaledPaint('glaze', pal.vals.hemp, SCALE_V, { blendBase: 0.26 }),
    tip: makeScaledPaint('fur', pal.vals.plumeTip, SCALE_V, { blendBase: 0.30 }),
    slate: makeScaledPaint('fur', pal.vals.hawkSlate, SCALE_V, { blendBase: 0.42 }),
    cord: makeScaledPaint('timber', pal.vals.cord, SCALE_V, { blendBase: 0.45 }),
  };

  const plot = (x, y, z, color, material) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    store.set(`${ix},${iy},${iz}`, {
      x: ix,
      y: iy,
      z: iz,
      color: color & 0xffffff,
      material,
      bone: 'head',
      region: 'HEAD',
    });
  };

  const cx = -0.5;
  const cz = -1.0;
  const outerRx = 13.0;
  const outerRz = 15.2;
  const innerRx = 11.6;
  const innerRz = 13.8;

  // Contiguous braided brow circlet (y=171..176) outside HeroBody head
  for (let y = 171; y <= 176; y += 1) {
    for (let z = -17; z <= 15; z += 1) {
      for (let x = -14; x <= 13; x += 1) {
        const dx = x - cx;
        const dz = z - cz;
        const outEq = (dx / outerRx) ** 2 + (dz / outerRz) ** 2;
        const inEq = (dx / innerRx) ** 2 + (dz / innerRz) ** 2;
        if (outEq > 1.0 || inEq < 1.0) continue;
        const border = y === 171 || y === 176;
        const diamondWave = ((Math.abs(Math.round(dx)) + Math.abs(Math.round(dz)) + y) % 4) === 0;
        if (border) {
          plot(x, y, z, paints.cord(x, y, z), 'timber');
        } else if (diamondWave) {
          plot(x, y, z, paints.hemp(x, y, z), 'fabric');
        } else {
          plot(x, y, z, dz < 0 ? paints.seaDeep(x, y, z) : paints.sea(x, y, z), 'fabric');
        }
      }
    }
  }

  // Carved mother-of-pearl wave emblem at front forehead center (+Z)
  for (let y = 172; y <= 177; y += 1) {
    for (let dx = -3; dx <= 3; dx += 1) {
      if (Math.abs(dx) + Math.abs(y - 174.5) > 4.2) continue;
      const px = Math.round(cx + dx);
      const pz = 13;
      const centerRidge = Math.abs(dx) <= 1 && y >= 173 && y <= 176;
      plot(px, y, pz, centerRidge ? paints.pearl(px, y, pz) : paints.pearlWarm(px, y, pz), 'glaze');
      if (centerRidge) plot(px, y, pz + 1, paints.pearl(px, y, pz + 1), 'glaze');
    }
  }

  // Trailing woven tail ribbons knotted at rear nape (-Z)
  for (const side of [-1, 1]) {
    for (let k = 0; k <= 5; k += 1) {
      const tx = cx + side * (2 + Math.floor(k * 0.7));
      const ty = 172 - k;
      const tz = -15 - Math.floor(k * 0.4);
      plot(tx, ty, tz, paints.seaDeep(tx, ty, tz), 'fabric');
      plot(tx, ty + 1, tz, paints.hemp(tx, ty + 1, tz), 'fabric');
    }
  }

  // Cord-wrapped feather socket on right temple (+X) and 3 fanned sea-hawk wing feathers
  for (let y = 172; y <= 177; y += 1) {
    for (let dz = -2; dz <= 2; dz += 1) {
      plot(11, y, cz + dz, paints.cord(11, y, cz + dz), 'timber');
      plot(12, y, cz + dz, paints.hemp(12, y, cz + dz), 'fabric');
    }
  }
  sculptPlume(plot, { x: 12, y: 176, z: cz + 1 }, 19, 2.8, -2.0, paints);
  sculptPlume(plot, { x: 12, y: 175, z: cz - 1 }, 15, 2.0, -5.0, paints);
  sculptPlume(plot, { x: 11, y: 174, z: cz - 2 }, 12, 1.1, -6.8, paints);

  return [...store.values()];
}

function fillHeadbandGrid(voxels, lodLevel) {
  let lo = [Infinity, Infinity, Infinity];
  let hi = [-Infinity, -Infinity, -Infinity];
  for (const v of voxels) {
    if (v.x < lo[0]) lo[0] = v.x;
    if (v.y < lo[1]) lo[1] = v.y;
    if (v.z < lo[2]) lo[2] = v.z;
    if (v.x > hi[0]) hi[0] = v.x;
    if (v.y > hi[1]) hi[1] = v.y;
    if (v.z > hi[2]) hi[2] = v.z;
  }
  const div = lodLevel >= 1 ? 2 : 1;
  const grid = new VoxelCraftGrid(
    Math.max(4, Math.ceil((hi[0] - lo[0] + 1) / div) + 4),
    Math.max(4, Math.ceil((hi[1] - lo[1] + 1) / div) + 4),
    Math.max(4, Math.ceil((hi[2] - lo[2] + 1) / div) + 4),
    { voxelSizeMeters: SCALE_V * div, materialKeys: MAT_LIST },
  );
  for (const v of voxels) {
    const id = Math.max(1, MAT_LIST.indexOf(v.material) + 1);
    grid.set(
      Math.floor((v.x - lo[0]) / div) + 2,
      Math.floor((v.y - lo[1]) / div) + 2,
      Math.floor((v.z - lo[2]) / div) + 2,
      v.color,
      id,
    );
  }
  return grid;
}

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const lodLevel = o.lodLevel ?? o.lod ?? 0;
  const pal = buildPelagicPalette(o);
  const voxels = buildHeadbandVoxels(pal);
  const wearable = {
    id: HEADBAND_ID,
    name: HEADBAND_ID,
    voxelSizeMeters: SCALE_V,
    hostSlot: 'headwear_hat',
    rigSchema: 'voxel_v3_wearable',
    cageId: 'body_cage_8head_v1',
    mountSlot: 'hat',
    layer: 2,
    occludesBodyRegions: [],
    wearableParts: [{ bone: 'head', voxels }],
  };

  if (o.mode === 'wearable') {
    return wearable;
  }

  const grid = fillHeadbandGrid(voxels, lodLevel);
  const handle = buildCraftAssetHandle(HEADBAND_ID, grid, {
    lodLevel,
    id: HEADBAND_ID,
    entryId: HEADBAND_ID,
    slot: 'headwear_hat',
    hostSlot: 'headwear_hat',
    mountSlots: ['hat'],
    layer: 2,
    shellOffsetMeters: CLEAR_M,
    clearanceM: CLEAR_M,
    optTier: 'G-OPT1',
    materialId: 'fabric',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: SCALE_V },
  });

  return {
    ...handle,
    wearable,
    grid,
    clothParts: ASSET_ENTRY.clothParts,
    materialKeys: MAT_LIST,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: SCALE_V },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: SCALE_V },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
