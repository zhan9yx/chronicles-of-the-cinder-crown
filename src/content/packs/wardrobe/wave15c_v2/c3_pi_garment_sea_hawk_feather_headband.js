/**
 * @file src/content/packs/wardrobe/wave15c_v2/c3_pi_garment_sea_hawk_feather_headband.js
 * Wave-15C V2 Handcrafted Headwear (G-OPT1, L2): Sea Hawk Feather Headband.
 * Woven Pelagic indigo-and-hemp brow circlet with mother-of-pearl wave medallion and
 * triple swept sea-hawk wing plumes rising from the right temple. Zero three imports.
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
const MAT_LIST = Object.freeze(['fabric', 'feather', 'leather', 'bone']);
const SAFE_MASK = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 2,
  id: HEADBAND_ID,
  entryId: HEADBAND_ID,
  label: 'Sea Hawk Feather Headband',
  labelZh: '海鹰羽织额带',
  hostSlot: 'headwear_hat',
  slot: 'headwear_hat',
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
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['head']),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze([]),
  preserveMask: SAFE_MASK,
  declaredOpenings: Object.freeze(['head_cavity']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal', 'leather']),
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
  const cord = normalizeHexNumber(src.leather, 0x62442e);
  const hawkSlate = scaleLinearHex(seaBlue, 0.72);
  return {
    primary: hexNumberToString(seaBlue),
    secondary: hexNumberToString(hemp),
    accent: hexNumberToString(plumeTip),
    metal: hexNumberToString(plumeTip),
    leather: hexNumberToString(cord),
    vals: { seaBlue, seaDeep: scaleLinearHex(seaBlue, 0.60), hemp, plumeTip, cord, hawkSlate },
  };
}

function sculptPlume(grid, origin, lengthSteps, tiltX, tiltZ, paints) {
  for (let s = 0; s <= lengthSteps; s += 1) {
    const u = s / lengthSteps;
    const fx = origin.x + tiltX * u + Math.sin(u * Math.PI) * 1.4;
    const fy = origin.y + u * (lengthSteps * 0.78);
    const fz = origin.z + tiltZ * u - u * u * 3.8;
    const halfSpan = Math.max(0.6, Math.sin(u * Math.PI * 0.92) * 2.2);
    for (let w = -Math.ceil(halfSpan); w <= Math.ceil(halfSpan); w += 1) {
      const px = Math.round(fx);
      const py = Math.round(fy);
      const pz = Math.round(fz + w);
      if (px < 2 || px >= 34 || py < 2 || py >= 26 || pz < 2 || pz >= 34) continue;
      const isRachis = w === 0;
      const isTip = u > 0.72;
      const col = isRachis
        ? paints.cord(px, py, pz)
        : isTip
          ? paints.tip(px, py, pz)
          : paints.slate(px, py, pz);
      grid.set(px, py, pz, col, isRachis ? 3 : 2);
    }
  }
}

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const lod = o.lod === 1 ? 1 : 0;
  const pal = buildPelagicPalette(o);

  const grid = new VoxelCraftGrid(36, 28, 36, { voxelSizeMeters: SCALE_V, materialKeys: MAT_LIST });
  const paints = {
    sea: makeScaledPaint('silk', pal.vals.seaBlue, SCALE_V, { blendBase: 0.44 }),
    seaDeep: makeScaledPaint('silk', pal.vals.seaDeep, SCALE_V, { blendBase: 0.48 }),
    hemp: makeScaledPaint('silk', pal.vals.hemp, SCALE_V, { blendBase: 0.40 }),
    tip: makeScaledPaint('fur', pal.vals.plumeTip, SCALE_V, { blendBase: 0.30 }),
    slate: makeScaledPaint('fur', pal.vals.hawkSlate, SCALE_V, { blendBase: 0.42 }),
    cord: makeScaledPaint('timber', pal.vals.cord, SCALE_V, { blendBase: 0.45 }),
  };

  const cx = 18;
  const cz = 18;
  const outerRx = 12.6;
  const outerRz = 13.4;
  const innerRx = 10.5;
  const innerRz = 11.3;

  // Contiguous braided brow circlet (y=4..9), sized cleanly outside 1.14 stature head cage
  for (let y = 4; y <= 9; y += 1) {
    for (let z = 3; z <= 33; z += 1) {
      for (let x = 3; x <= 33; x += 1) {
        const dx = x - cx;
        const dz = z - cz;
        const outEq = (dx / outerRx) ** 2 + (dz / outerRz) ** 2;
        const inEq = (dx / innerRx) ** 2 + (dz / innerRz) ** 2;
        if (outEq > 1.0 || inEq < 1.0) continue;
        const border = y === 4 || y === 9;
        const diamondWave = ((Math.abs(dx) + Math.abs(dz) + y) % 4) === 0;
        if (border) {
          grid.set(x, y, z, paints.cord(x, y, z), 3);
        } else if (diamondWave) {
          grid.set(x, y, z, paints.hemp(x, y, z), 1);
        } else {
          grid.set(x, y, z, dz < 0 ? paints.seaDeep(x, y, z) : paints.sea(x, y, z), 1);
        }
      }
    }
  }

  // Carved mother-of-pearl wave emblem at front forehead center (+Z)
  for (let y = 5; y <= 10; y += 1) {
    for (let dx = -3; dx <= 3; dx += 1) {
      if (Math.abs(dx) + Math.abs(y - 7.5) > 4.2) continue;
      const px = cx + dx;
      const pz = cz + 13;
      const centerRidge = Math.abs(dx) <= 1 && y >= 6 && y <= 9;
      grid.set(px, y, pz, centerRidge ? paints.tip(px, y, pz) : paints.hemp(px, y, pz), 4);
      if (centerRidge) grid.set(px, y, pz + 1, paints.tip(px, y, pz + 1), 4);
    }
  }

  // Trailing woven tail ribbons knotted at rear nape (-Z)
  for (const side of [-1, 1]) {
    for (let k = 0; k <= 4; k += 1) {
      const tx = cx + side * (2 + Math.floor(k * 0.7));
      const ty = 5 - Math.floor(k * 0.7);
      const tz = cz - 13 - Math.floor(k * 0.4);
      if (ty >= 2 && tz >= 2) {
        grid.set(tx, ty, tz, paints.seaDeep(tx, ty, tz), 1);
        grid.set(tx, ty + 1, tz, paints.hemp(tx, ty + 1, tz), 1);
      }
    }
  }

  // Leather feather socket on right temple (+X) and 3 fanned sea-hawk wing feathers
  for (let y = 6; y <= 11; y += 1) {
    for (let dz = -2; dz <= 2; dz += 1) {
      grid.set(cx + 12, y, cz + dz, paints.cord(cx + 12, y, cz + dz), 3);
      grid.set(cx + 13, y, cz + dz, paints.hemp(cx + 13, y, cz + dz), 3);
    }
  }
  sculptPlume(grid, { x: cx + 13, y: 9, z: cz + 1 }, 17, 2.5, -2.0, paints);
  sculptPlume(grid, { x: cx + 13, y: 8, z: cz - 1 }, 14, 1.8, -5.2, paints);
  sculptPlume(grid, { x: cx + 12, y: 7, z: cz - 2 }, 11, 0.8, -7.0, paints);

  const handle = buildCraftAssetHandle(HEADBAND_ID, grid, {
    lodLevel: lod,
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
