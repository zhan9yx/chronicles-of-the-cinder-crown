/**
 * @file src/content/packs/wardrobe/wave17b_v2/c6_rc_face_angled_eyepatch.js
 * Wave-27C Hero Wearable v3 (L2, face_accessory/mask): Angled Corsair Eyepatch.
 * Asymmetric tilted left-eye patch with diagonal wrap-around strap,
 * crimson cross-stitch border, brass corner rivets, and rear iron buckle clasp.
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

const ITEM_ID = 'c6_rc_face_angled_eyepatch';
const VOXEL_M = 0.01;
const CLEARANCE_M = 0.024;
const MAT_KEYS = Object.freeze(['fabric', 'silk', 'brass', 'iron']);
const PRESERVE = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: ITEM_ID,
  entryId: ITEM_ID,
  label: 'Angled Corsair Eyepatch',
  labelZh: '斜裁海盗眼罩',
  hostSlot: 'face_accessory',
  slot: 'face_accessory',
  mountSlot: 'mask',
  mountSlots: Object.freeze(['mask']),
  layer: 2,
  layerToken: 'L2',
  shellOffsetMeters: CLEARANCE_M,
  clearanceM: CLEARANCE_M,
  optTier: 'G-OPT1',
  hasSplitSkirt: false,
  hasDynamicCloth: false,
  voxelSizeMeters: VOXEL_M,
  materialId: 'fabric',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['head']),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze([]),
  preserveMask: PRESERVE,
  declaredOpenings: Object.freeze(['head_cavity']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/wardrobe/mastercraftPart1.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function resolvePalette(opts) {
  const src = opts?.dyePalette && typeof opts.dyePalette === 'object' ? opts.dyePalette : {};
  const baseHide = normalizeHexNumber(src.primary, 0x3b261a);
  const strapTone = normalizeHexNumber(src.secondary, 0x5c3a26);
  const stitchRed = normalizeHexNumber(src.accent, 0xc23a30);
  const ironCol = normalizeHexNumber(src.metal, 0x7c848c);
  const brassCol = 0xc99c42;
  return {
    primary: hexNumberToString(baseHide),
    secondary: hexNumberToString(strapTone),
    accent: hexNumberToString(stitchRed),
    metal: hexNumberToString(ironCol),
    rgb: {
      hideMid: baseHide,
      hideDeep: scaleLinearHex(baseHide, 0.70),
      hideSheen: scaleLinearHex(baseHide, 1.24),
      hideRim: scaleLinearHex(baseHide, 0.56),
      strapMain: strapTone,
      strapDark: scaleLinearHex(strapTone, 0.76),
      strapEdge: scaleLinearHex(strapTone, 1.18),
      stitchMain: stitchRed,
      stitchDeep: scaleLinearHex(stitchRed, 0.78),
      stitchHi: scaleLinearHex(stitchRed, 1.22),
      ironMain: ironCol,
      ironDark: scaleLinearHex(ironCol, 0.74),
      brassMain: brassCol,
      brassHi: scaleLinearHex(brassCol, 1.24),
    },
  };
}

function hashTone(x, y, z, mod) {
  return Math.abs((x * 13 + y * 29 + z * 47) % mod);
}

function generateEyepatchVoxels(pal) {
  const map = new Map();
  const put = (x, y, z, color, material) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    map.set(`${ix},${iy},${iz}`, {
      x: ix,
      y: iy,
      z: iz,
      color,
      material,
      bone: 'head',
      region: 'HEAD',
    });
  };

  // HeroBody head envelope: x=[-10,9], y=[157,183], z=[-13,11]. Center approx (-0.5, -1.0).
  const cx = -0.5;
  const cz = -1.0;

  // Diagonal wrap-around strap around cranium clearing head safely
  const stepCount = 240;
  for (let i = 0; i < stepCount; i += 1) {
    const theta = (i / stepCount) * Math.PI * 2;
    const sinT = Math.sin(theta);
    const cosT = Math.cos(theta);
    const rx = 11.9;
    const rz = 13.7;
    const px = Math.round(cx + sinT * rx);
    const pz = Math.round(cz + cosT * rz);
    // Higher over right brow (+X, +Z), lower behind left ear (-X, -Z)
    const py = Math.round(169.5 + 3.8 * Math.sin(theta - 0.65));

    for (let dy = 0; dy <= 1; dy += 1) {
      const yy = py + dy;
      const isFront = cosT > 0.2;
      const isStitch = dy === 1 && (i % 7 === 0 || i % 7 === 1) && (theta < 5.6);
      const isEdgeWear = !isStitch && hashTone(px, yy, pz, 5) === 0;
      const col = isStitch
        ? (isFront ? pal.rgb.stitchHi : pal.rgb.stitchMain)
        : isEdgeWear
          ? pal.rgb.strapDark
          : (dy === 1 ? pal.rgb.strapEdge : pal.rgb.strapMain);
      const mat = isStitch ? 'silk' : 'fabric';
      put(px, yy, pz, col, mat);
      // Slight radial thickness on sides for silhouette readability
      if (Math.abs(sinT) > 0.72 && dy === 0) {
        const ox = px + (sinT >= 0 ? 1 : -1);
        put(ox, yy, pz, pal.rgb.strapDark, 'fabric');
      }
    }
  }

  // Asymmetric tilted teardrop/shield patch covering the left eye (-X on +Z face)
  const eyeCenterX = -4.5;
  const eyeCenterY = 167.5;
  for (let row = -5; row <= 5; row += 1) {
    for (let col = -5; col <= 5; col += 1) {
      const u = col * 0.91 + row * 0.34;
      const v = -col * 0.34 + row * 0.98;
      const ellipse = (u * u) / 21.0 + (v * v) / 14.2;
      if (ellipse > 1.0) continue;

      const gx = Math.round(eyeCenterX + col);
      const gy = Math.round(eyeCenterY + row);
      // Contour Z around front cheek/eye curvature clearing HeroBody (maxZ=11)
      const curveOffset = Math.max(0, 1.8 - Math.abs(gx - eyeCenterX) * 0.28);
      const gzBack = Math.round(11.3 + (gx >= -2 ? 0.5 : 0.0));
      const gzFront = Math.round(11.8 + curveOffset);

      const isRim = ellipse > 0.66;
      const isStitch = ellipse > 0.72 && ellipse <= 0.94 && ((gx + gy) % 2 === 0);
      const isCrease = Math.abs(v) < 0.7 && Math.abs(u) < 3.0;

      // Back solid anchor shell
      put(gx, gy, gzBack, pal.rgb.hideRim, 'fabric');

      // Sculpted convex outer face
      for (let gz = gzBack; gz <= gzFront; gz += 1) {
        if (gz === gzFront && isStitch) {
          put(gx, gy, gz, hashTone(gx, gy, gz, 3) === 0 ? pal.rgb.stitchDeep : pal.rgb.stitchMain, 'silk');
        } else if (isRim) {
          put(gx, gy, gz, pal.rgb.hideDeep, 'fabric');
        } else if (isCrease && gz === gzFront) {
          put(gx, gy, gz, pal.rgb.hideSheen, 'fabric');
        } else {
          const grain = hashTone(gx, gy, gz, 4);
          const shade = grain === 0 ? pal.rgb.hideDeep : (grain === 1 ? pal.rgb.hideSheen : pal.rgb.hideMid);
          put(gx, gy, gz, shade, 'fabric');
        }
      }
    }
  }

  // Bridge connection ensuring patch links smoothly into the diagonal strap across nose/brow
  for (let t = 0; t <= 6; t += 1) {
    const bx = Math.round(-2 + t * 0.9);
    const by = Math.round(170 + t * 0.55);
    const bz = Math.round(12.2 - t * 0.08);
    put(bx, by, bz, pal.rgb.strapMain, 'fabric');
    put(bx, by + 1, bz, t % 2 === 0 ? pal.rgb.stitchMain : pal.rgb.strapEdge, t % 2 === 0 ? 'silk' : 'fabric');
  }

  // Corner brass rivets on the patch rim
  const rivets = [
    [-8, 170, 12],
    [-1, 169, 13],
    [-7, 165, 12],
    [-2, 164, 13],
  ];
  for (const [rx, ry, rz] of rivets) {
    put(rx, ry, rz, pal.rgb.brassHi, 'brass');
    put(rx, ry, rz + 1, pal.rgb.brassMain, 'brass');
  }

  // Rear iron buckle clasp and dangling leather strap tail
  const buckleX = -3;
  const buckleY = 167;
  const buckleZ = -15;
  for (let dx = -2; dx <= 2; dx += 1) {
    for (let dy = -1; dy <= 2; dy += 1) {
      const border = Math.abs(dx) === 2 || dy === -1 || dy === 2;
      if (border) {
        put(buckleX + dx, buckleY + dy, buckleZ, (dx + dy) % 2 === 0 ? pal.rgb.ironMain : pal.rgb.ironDark, 'iron');
      } else if (dx === 0) {
        put(buckleX + dx, buckleY + dy, buckleZ, pal.rgb.brassMain, 'brass');
      } else {
        put(buckleX + dx, buckleY + dy, buckleZ, pal.rgb.strapDark, 'fabric');
      }
    }
  }
  // Anchor buckle flush to rear strap
  for (let dx = -2; dx <= 2; dx += 1) {
    put(buckleX + dx, buckleY, -14, pal.rgb.strapDark, 'fabric');
    put(buckleX + dx, buckleY + 1, -14, pal.rgb.strapMain, 'fabric');
  }
  // Short trailing strap tail
  for (let k = 1; k <= 4; k += 1) {
    put(buckleX + 2 + k, buckleY - (k >= 3 ? 1 : 0), buckleZ + 1, k % 2 === 0 ? pal.rgb.strapDark : pal.rgb.strapMain, 'fabric');
  }

  return [...map.values()];
}

function buildGridFromVoxels(voxels, decimate) {
  let minX = Infinity, minY = Infinity, minZ = Infinity;
  let maxX = -Infinity, maxY = -Infinity, maxZ = -Infinity;
  for (const v of voxels) {
    if (v.x < minX) minX = v.x;
    if (v.y < minY) minY = v.y;
    if (v.z < minZ) minZ = v.z;
    if (v.x > maxX) maxX = v.x;
    if (v.y > maxY) maxY = v.y;
    if (v.z > maxZ) maxZ = v.z;
  }
  const w = maxX - minX + 3;
  const h = maxY - minY + 3;
  const d = maxZ - minZ + 3;
  const grid = new VoxelCraftGrid(w, h, d, {
    voxelSizeMeters: VOXEL_M,
    materialKeys: MAT_KEYS,
  });
  for (const v of voxels) {
    if (decimate && ((v.x + v.y + v.z) & 1) !== 0) continue;
    const matIdx = Math.max(1, MAT_KEYS.indexOf(v.material) + 1);
    grid.set(v.x - minX + 1, v.y - minY + 1, v.z - minZ + 1, v.color, matIdx);
  }
  return grid;
}

export function buildVisual(opts = {}) {
  const cfg = opts && typeof opts === 'object' ? opts : {};
  const pal = resolvePalette(cfg);
  const voxels = generateEyepatchVoxels(pal);

  const wearable = {
    id: ITEM_ID,
    name: ITEM_ID,
    voxelSizeMeters: VOXEL_M,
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
  const grid = buildGridFromVoxels(voxels, lodLevel >= 1);
  const handle = buildCraftAssetHandle(ITEM_ID, grid, {
    lodLevel,
    id: ITEM_ID,
    entryId: ITEM_ID,
    slot: 'face_accessory',
    hostSlot: 'face_accessory',
    mountSlots: ['mask'],
    layer: 2,
    shellOffsetMeters: CLEARANCE_M,
    clearanceM: CLEARANCE_M,
    optTier: 'G-OPT1',
    materialId: 'fabric',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VOXEL_M },
  });

  return {
    ...handle,
    wearable,
    grid,
    materialKeys: MAT_KEYS,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VOXEL_M },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: VOXEL_M },
  };
}

export function build(opts = {}) {
  return buildVisual(opts);
}

export default ASSET_ENTRY;
