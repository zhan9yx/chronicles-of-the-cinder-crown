/**
 * @file src/content/packs/wardrobe/wave15c_v2/c6_rc_ear_cyan_crystal_stud.js
 * Wave-27C Hero Wearable v3 Face Accessory (L2, ear.L): Left-Ear Cyan Crystal Stud and Cuff.
 * Single richly sculpted left-ear forged-metal filigree helix cuff + 4-prong hexagonal cyan
 * rune crystal stud with icy-teal emissive core and faceted teardrop drop prism (x <= -11).
 * Zero headband, zero three imports, zero U+00B7/emoji, zero top-level build().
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
  schemaVersion: 3,
  id: ENTRY_ID,
  entryId: ENTRY_ID,
  label: 'Cyan Crystal Ear Stud',
  labelZh: '青晶耳钉',
  hostSlot: 'face_accessory',
  slot: 'face_accessory',
  mountSlot: 'ear.L',
  mountSlots: Object.freeze(['ear.L']),
  isPaired: false,
  layer: 2,
  layerToken: 'L2',
  rigSchema: 'voxel_v3_wearable',
  cageId: 'body_cage_8head_v1',
  shellOffsetMeters: SHELL_GAP,
  clearanceM: SHELL_GAP,
  optTier: 'G-OPT1',
  hasSplitSkirt: false,
  hasDynamicCloth: false,
  voxelSizeMeters: VOX,
  materialId: 'glass',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['head']),
  requiredSockets: Object.freeze(['head.ear.L']),
  coverageMask: Object.freeze([]),
  occludesBodyRegions: Object.freeze([]),
  preserveMask: PROTECTED,
  declaredOpenings: Object.freeze(['ear_post.L']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/wardrobe/route_c_cloaks_hair_expressions/mastercraftPart2.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function resolveCrystalColors(options) {
  const src = options?.dyePalette && typeof options.dyePalette === 'object' ? options.dyePalette : {};
  const cyan = normalizeHexNumber(src.primary, 0x2fd4e6);
  const deepTeal = normalizeHexNumber(src.secondary, 0x136f82);
  const iceCore = normalizeHexNumber(src.accent, 0xb8f7ff);
  const metal = normalizeHexNumber(src.metal, 0xd0dae2);
  return {
    primary: hexNumberToString(cyan),
    secondary: hexNumberToString(deepTeal),
    accent: hexNumberToString(iceCore),
    metal: hexNumberToString(metal),
    hex: {
      cyan,
      cyanHi: scaleLinearHex(cyan, 1.18),
      deepTeal,
      deepTealShade: scaleLinearHex(deepTeal, 0.72),
      iceCore,
      metal,
      metalShade: scaleLinearHex(metal, 0.66),
    },
  };
}

function sculptLeftEarCrystalCuff(pal) {
  const pCyan = makeScaledPaint('glaze', pal.hex.cyan, VOX, { blendBase: 0.20 });
  const pCyanHi = makeScaledPaint('glaze', pal.hex.cyanHi, VOX, { blendBase: 0.14 });
  const pTeal = makeScaledPaint('glaze', pal.hex.deepTeal, VOX, { blendBase: 0.26 });
  const pTealDk = makeScaledPaint('glaze', pal.hex.deepTealShade, VOX, { blendBase: 0.30 });
  const pIce = makeScaledPaint('glaze', pal.hex.iceCore, VOX, { blendBase: 0.10 });
  const pMetal = makeScaledPaint('metal', pal.hex.metal, VOX, { blendBase: 0.18 });
  const pMetalDk = makeScaledPaint('metal', pal.hex.metalShade, VOX, { blendBase: 0.26 });

  const cache = new Map();
  const plot = (x, y, z, color, material) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    cache.set(`${ix},${iy},${iz}`, { x: ix, y: iy, z: iz, color: color & 0xffffff, material, bone: 'head', region: 'HEAD' });
  };

  // Left ear lobe is at x=-10, y=165..167, z=-2..-1. Keep all voxels strictly at x <= -11!
  const baseX = -11;
  const centerY = 166;
  const centerZ = -2;

  // Inner forged-metal backing bezel seated flush against left ear outer boundary (x=-11)
  for (let dy = -2; dy <= 2; dy += 1) {
    for (let dz = -2; dz <= 2; dz += 1) {
      if (Math.abs(dy) + Math.abs(dz) > 3) continue;
      plot(baseX, centerY + dy, centerZ + dz, Math.abs(dy) + Math.abs(dz) <= 1 ? pMetal(baseX, centerY + dy, centerZ + dz) : pMetalDk(baseX, centerY + dy, centerZ + dz), 'forged_metal');
    }
  }

  // Sculpted 4-prong basket setting & faceted hexagonal cyan crystal cluster extending outward (x=-12..-14)
  for (let dy = -3; dy <= 3; dy += 1) {
    for (let dz = -3; dz <= 3; dz += 1) {
      const m = Math.abs(dy) + Math.abs(dz);
      if (m > 4) continue;
      const py = centerY + dy;
      const pz = centerZ + dz;
      const isFiligree = m === 4 || (Math.abs(dy) === 2 && Math.abs(dz) === 2);
      const isProng = (Math.abs(dy) === 3 && dz === 0) || (dy === 0 && Math.abs(dz) === 3);
      if (isFiligree) {
        plot(-12, py, pz, isProng ? pMetal(-12, py, pz) : pMetalDk(-12, py, pz), 'forged_metal');
      } else {
        const isCore = m <= 1;
        plot(-12, py, pz, isCore ? pIce(-12, py, pz) : (m === 2 ? pCyanHi(-12, py, pz) : pCyan(-12, py, pz)), isCore ? 'emissive_rune' : 'glass');
      }
    }
  }

  // Raised table crown (x=-13) and glowing apex facet (x=-14)
  for (let dy = -2; dy <= 2; dy += 1) {
    for (let dz = -2; dz <= 2; dz += 1) {
      const m = Math.abs(dy) + Math.abs(dz);
      if (m > 2) continue;
      const py = centerY + dy;
      const pz = centerZ + dz;
      plot(-13, py, pz, m === 0 ? pIce(-13, py, pz) : (m === 1 ? pCyan(-13, py, pz) : pTeal(-13, py, pz)), m === 0 ? 'emissive_rune' : 'glass');
    }
  }
  plot(-14, centerY, centerZ, pIce(-14, centerY, centerZ), 'emissive_rune');

  // Delicate upper helix ear-cuff sweeping upward and curving around the ear rim (y=168..173, x=-11..-12)
  const cuffArc = [
    [-11, 168, -1], [-12, 168, -1],
    [-11, 169, 0], [-12, 169, 0],
    [-11, 170, 1], [-12, 170, 1],
    [-11, 171, 1], [-11, 172, 0],
    [-11, 172, -1], [-12, 172, -1],
    [-11, 172, -2], [-11, 171, -3],
    [-11, 170, -4], [-11, 169, -4],
    [-12, 171, 1],
  ];
  for (let i = 0; i < cuffArc.length; i += 1) {
    const [cx, cy, cz] = cuffArc[i];
    const isStud = i === 1 || i === 5 || i === 9;
    plot(cx, cy, cz, isStud ? pCyanHi(cx, cy, cz) : (i % 2 === 0 ? pMetal(cx, cy, cz) : pMetalDk(cx, cy, cz)), isStud ? 'glass' : 'forged_metal');
  }
  // Upper helix crystal accent spark
  plot(-13, 172, -1, pIce(-13, 172, -1), 'emissive_rune');

  // Jump ring & faceted teardrop crystal drop prism below the stud (y=158..162)
  plot(-12, 162, centerZ, pMetal(-12, 162, centerZ), 'forged_metal');
  plot(-12, 161, centerZ, pMetalDk(-12, 161, centerZ), 'forged_metal');
  for (let y = 157; y <= 160; y += 1) {
    const r = (y === 159 || y === 158) ? 1 : 0;
    for (let dz = -r; dz <= r; dz += 1) {
      const pz = centerZ + dz;
      const core = dz === 0 && y === 159;
      const col = core
        ? pIce(-12, y, pz)
        : y === 160
          ? pCyan(-12, y, pz)
          : (y === 157 ? pTealDk(-12, y, pz) : pTeal(-12, y, pz));
      plot(-12, y, pz, col, core ? 'emissive_rune' : 'glass');
    }
    if (y === 159) {
      plot(-13, y, centerZ, pCyanHi(-13, y, centerZ), 'glass');
    }
  }

  return Array.from(cache.values());
}

function buildWearableObject(opts) {
  const pal = resolveCrystalColors(opts);
  const voxels = sculptLeftEarCrystalCuff(pal);
  return {
    id: ENTRY_ID,
    name: ENTRY_ID,
    voxelSizeMeters: VOX,
    hostSlot: 'face_accessory',
    rigSchema: 'voxel_v3_wearable',
    cageId: 'body_cage_8head_v1',
    mountSlot: 'ear.L',
    layer: 2,
    occludesBodyRegions: [],
    wearableParts: [{ bone: 'head', voxels }],
  };
}

function makeGrid(voxels) {
  let xMin = Infinity, yMin = Infinity, zMin = Infinity;
  let xMax = -Infinity, yMax = -Infinity, zMax = -Infinity;
  for (const v of voxels) {
    if (v.x < xMin) xMin = v.x;
    if (v.y < yMin) yMin = v.y;
    if (v.z < zMin) zMin = v.z;
    if (v.x > xMax) xMax = v.x;
    if (v.y > yMax) yMax = v.y;
    if (v.z > zMax) zMax = v.z;
  }
  const vg = new VoxelCraftGrid(xMax - xMin + 3, yMax - yMin + 3, zMax - zMin + 3, {
    voxelSizeMeters: VOX,
    materialKeys: MATERIALS,
  });
  for (const v of voxels) {
    const m = MATERIALS.indexOf(v.material) + 1;
    vg.set(v.x - xMin + 1, v.y - yMin + 1, v.z - zMin + 1, v.color, m > 0 ? m : 1);
  }
  return vg;
}

export function build(options = {}) {
  const opts = options && typeof options === 'object' ? options : {};
  const wearable = buildWearableObject(opts);
  const lod = opts.lodLevel ?? opts.lod ?? 0;
  const pal = resolveCrystalColors(opts);
  const vg = makeGrid(wearable.wearableParts[0].voxels);

  const handle = buildCraftAssetHandle(ENTRY_ID, vg, {
    lodLevel: lod,
    id: ENTRY_ID,
    entryId: ENTRY_ID,
    slot: 'face_accessory',
    hostSlot: 'face_accessory',
    mountSlot: 'ear.L',
    mountSlots: ['ear.L'],
    isPaired: false,
    layer: 2,
    shellOffsetMeters: SHELL_GAP,
    clearanceM: SHELL_GAP,
    optTier: 'G-OPT1',
    materialId: 'glass',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VOX },
  });

  return {
    ...handle,
    wearable,
    grid: vg,
    materialKeys: MATERIALS,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VOX },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: VOX },
  };
}

export function buildVisual(options = {}) {
  const opts = options && typeof options === 'object' ? options : {};
  if (opts.mode === 'wearable') return buildWearableObject(opts);
  return build(opts);
}

export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
