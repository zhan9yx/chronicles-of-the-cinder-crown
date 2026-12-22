/**
 * @file src/content/packs/wardrobe/wave15c_v2/c6_rc_ear_cyan_crystal_stud.js
 * Wave-15C V2 Handcrafted Face Accessory (G-OPT1, L2): Cyan Crystal Ear Studs.
 * Symmetric paired prong-set hexagonal cyan crystal ear studs with silver filigree mounts,
 * delicate ear posts, and faceted icy-teal drop prisms. Zero wire headband, zero three imports.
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

const ENTRY_ID = 'c6_rc_ear_cyan_crystal_stud';
const VOX = 0.01;
const SHELL_GAP = 0.018;
const MATERIALS = Object.freeze(['glass', 'forged_metal', 'emissive_rune']);
const PROTECTED = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 2,
  id: ENTRY_ID,
  entryId: ENTRY_ID,
  label: 'Cyan Crystal Ear Studs',
  labelZh: '青晶耳钉',
  hostSlot: 'face_accessory',
  slot: 'face_accessory',
  mountSlots: Object.freeze(['ear.L', 'ear.R']),
  isPaired: true,
  layer: 2,
  layerToken: 'L2',
  shellOffsetMeters: SHELL_GAP,
  clearanceM: SHELL_GAP,
  optTier: 'G-OPT1',
  hasSplitSkirt: false,
  hasDynamicCloth: false,
  voxelSizeMeters: VOX,
  materialId: 'glass',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['head']),
  requiredSockets: Object.freeze(['head.ear.L', 'head.ear.R']),
  coverageMask: Object.freeze([]),
  preserveMask: PROTECTED,
  declaredOpenings: Object.freeze(['ear_post.L', 'ear_post.R']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal', 'leather']),
  expectedConnectedComponents: 2,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/wardrobe/route_c_cloaks_hair_expressions/mastercraftPart2.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function resolveCrystalColors(options) {
  const src = options?.dyePalette && typeof options.dyePalette === 'object' ? options.dyePalette : {};
  const cyan = normalizeHexNumber(src.primary, 0x2fd4e6);
  const deepTeal = normalizeHexNumber(src.secondary, 0x136f82);
  const iceCore = normalizeHexNumber(src.accent, 0xb8f7ff);
  const silver = normalizeHexNumber(src.metal, 0xd0dae2);
  return {
    primary: hexNumberToString(cyan),
    secondary: hexNumberToString(deepTeal),
    accent: hexNumberToString(iceCore),
    metal: hexNumberToString(silver),
    leather: hexNumberToString(scaleLinearHex(deepTeal, 0.52)),
    hex: { cyan, deepTeal, iceCore, silver, silverShade: scaleLinearHex(silver, 0.68) },
  };
}

function carveStudCluster(grid, cx, cz, sideSign, paints) {
  const earX = cx + sideSign * 11;
  // Crisp silver butterfly clutch & mounting post (inner face toward earlobe)
  for (let dy = -1; dy <= 1; dy += 1) {
    for (let dz = -1; dz <= 1; dz += 1) {
      if (Math.abs(dy) + Math.abs(dz) > 1) continue;
      grid.set(earX - sideSign * 2, 10 + dy, cz + dz, paints.silverShade(earX - sideSign * 2, 10 + dy, cz + dz), 2);
    }
  }
  grid.set(earX - sideSign, 10, cz, paints.silver(earX - sideSign, 10, cz), 2);

  // Silver filigree bezel halo + 4-prong basket setting
  for (let dy = -3; dy <= 3; dy += 1) {
    for (let dz = -3; dz <= 3; dz += 1) {
      const m = Math.abs(dy) + Math.abs(dz);
      if (m > 4) continue;
      const py = 10 + dy;
      const pz = cz + dz;
      const isOuterFiligree = m === 4 || (Math.abs(dy) === 2 && Math.abs(dz) === 2);
      const isProng = (Math.abs(dy) === 3 && dz === 0) || (dy === 0 && Math.abs(dz) === 3);
      if (isOuterFiligree) {
        grid.set(earX, py, pz, isProng ? paints.silver(earX, py, pz) : paints.silverShade(earX, py, pz), 2);
      } else {
        const isCore = m <= 1;
        const col = isCore ? paints.ice(earX, py, pz) : paints.cyan(earX, py, pz);
        grid.set(earX, py, pz, col, isCore ? 3 : 1);
      }
    }
  }
  // Raised faceted hexagonal cyan crystal table & glowing crown
  for (let dy = -2; dy <= 2; dy += 1) {
    for (let dz = -2; dz <= 2; dz += 1) {
      const m = Math.abs(dy) + Math.abs(dz);
      if (m > 2) continue;
      const outX = earX + sideSign;
      const py = 10 + dy;
      const pz = cz + dz;
      const isCrown = m === 0;
      grid.set(outX, py, pz, isCrown ? paints.ice(outX, py, pz) : (m === 1 ? paints.cyan(outX, py, pz) : paints.teal(outX, py, pz)), isCrown ? 3 : 1);
    }
  }
  grid.set(earX + sideSign * 2, 10, cz, paints.ice(earX + sideSign * 2, 10, cz), 3);

  // Delicate silver jump ring linking stud base to faceted teardrop crystal pendant
  grid.set(earX, 6, cz, paints.silver(earX, 6, cz), 2);
  grid.set(earX, 5, cz, paints.silverShade(earX, 5, cz), 2);

  // Faceted teardrop icy-teal & cyan drop prism (y=1..4)
  for (let y = 1; y <= 4; y += 1) {
    const r = y === 3 ? 1 : 0;
    for (let dz = -r; dz <= r; dz += 1) {
      const isCenter = dz === 0 && (y === 3 || y === 2);
      const col = isCenter
        ? paints.ice(earX, y, cz + dz)
        : y === 4
          ? paints.cyan(earX, y, cz + dz)
          : paints.teal(earX, y, cz + dz);
      grid.set(earX, y, cz + dz, col, isCenter ? 3 : 1);
    }
    if (y === 3) {
      grid.set(earX + sideSign, y, cz, paints.cyan(earX + sideSign, y, cz), 1);
    }
  }
}

export function build(options = {}) {
  const opts = options && typeof options === 'object' ? options : {};
  const lod = opts.lod === 1 ? 1 : 0;
  const pal = resolveCrystalColors(opts);

  const vg = new VoxelCraftGrid(32, 16, 16, { voxelSizeMeters: VOX, materialKeys: MATERIALS });
  const paints = {
    cyan: makeScaledPaint('glaze', pal.hex.cyan, VOX, { blendBase: 0.28 }),
    teal: makeScaledPaint('glaze', pal.hex.deepTeal, VOX, { blendBase: 0.36 }),
    ice: makeScaledPaint('glaze', pal.hex.iceCore, VOX, { blendBase: 0.20 }),
    silver: makeScaledPaint('metal', pal.hex.silver, VOX, { blendBase: 0.24 }),
    silverShade: makeScaledPaint('metal', pal.hex.silverShade, VOX, { blendBase: 0.32 }),
  };

  const cx = 16;
  const cz = 8;

  carveStudCluster(vg, cx, cz, -1, paints);
  carveStudCluster(vg, cx, cz, 1, paints);

  const handle = buildCraftAssetHandle(ENTRY_ID, vg, {
    lodLevel: lod,
    id: ENTRY_ID,
    entryId: ENTRY_ID,
    slot: 'face_accessory',
    hostSlot: 'face_accessory',
    mountSlots: ['ear.L', 'ear.R'],
    isPaired: true,
    layer: 2,
    shellOffsetMeters: SHELL_GAP,
    clearanceM: SHELL_GAP,
    optTier: 'G-OPT1',
    materialId: 'glass',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VOX },
  });

  return {
    ...handle,
    grid: vg,
    clothParts: ASSET_ENTRY.clothParts,
    materialKeys: MATERIALS,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VOX },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: VOX },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
