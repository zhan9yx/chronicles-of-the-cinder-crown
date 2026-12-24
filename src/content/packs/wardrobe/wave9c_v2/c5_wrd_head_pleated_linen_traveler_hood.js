/**
 * @file src/content/packs/wardrobe/wave9c_v2/c5_wrd_head_pleated_linen_traveler_hood.js
 * Wave-27C V3 Hero Wearable Headwear (L2): Pleated Linen Traveler Hood.
 * Hollow domed traveler hood with deep folded cowl rim, pleated shoulder capelet, and brass throat clasp.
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

const HOOD_ID = 'c5_wrd_head_pleated_linen_traveler_hood';
const VOX_M = 0.01;
const GAP_M = 0.024;
const HOOD_MATS = Object.freeze(['fabric', 'silk', 'brass']);
const KEEP_ZONES = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: HOOD_ID,
  entryId: HOOD_ID,
  label: 'Pleated Linen Traveler Hood',
  labelZh: '百褶亚麻旅人兜帽',
  hostSlot: 'headwear_hat',
  slot: 'headwear_hat',
  mountSlot: 'hat',
  mountSlots: Object.freeze(['hat']),
  layer: 2,
  layerToken: 'L2',
  shellOffsetMeters: GAP_M,
  clearanceM: GAP_M,
  optTier: 'G-OPT1',
  hasSplitSkirt: false,
  hasDynamicCloth: false,
  voxelSizeMeters: VOX_M,
  materialId: 'fabric',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['head']),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze([]),
  occludesBodyRegions: Object.freeze([]),
  preserveMask: KEEP_ZONES,
  declaredOpenings: Object.freeze(['face_window', 'neck_base']),
  hairCoexistence: Object.freeze({
    supportedVariants: Object.freeze(['hair.under_hat']),
  }),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/wardrobe/mastercraftPart2.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function computeTravelerColors(opts) {
  const s = opts?.dyePalette && typeof opts.dyePalette === 'object' ? opts.dyePalette : {};
  const linen = normalizeHexNumber(s.primary, 0x766953);
  const umber = normalizeHexNumber(s.secondary ?? s.leather, 0x453122);
  const brass = normalizeHexNumber(s.metal ?? s.accent, 0xcfa049);
  return {
    primary: hexNumberToString(linen),
    secondary: hexNumberToString(umber),
    accent: hexNumberToString(brass),
    metal: hexNumberToString(brass),
    linenSet: [
      scaleLinearHex(linen, 0.64),
      scaleLinearHex(linen, 0.76),
      scaleLinearHex(linen, 0.88),
      linen,
      scaleLinearHex(linen, 1.12),
      scaleLinearHex(linen, 1.24),
    ],
    umberSet: [
      scaleLinearHex(umber, 0.70),
      scaleLinearHex(umber, 0.86),
      umber,
      scaleLinearHex(umber, 1.20),
    ],
    brassSet: [
      scaleLinearHex(brass, 0.72),
      scaleLinearHex(brass, 0.88),
      brass,
      scaleLinearHex(brass, 1.18),
    ],
  };
}

function generatePleatedHoodVoxels(colors) {
  const gridMap = new Map();
  const stamp = (x, y, z, color, material) => {
    const xi = Math.round(x);
    const yi = Math.round(y);
    const zi = Math.round(z);
    if (yi >= 157 && yi <= 183) {
      const sdx = (xi + 0.5) / 11.8;
      const sdz = (zi + 1.0) / 13.8;
      if (sdx * sdx + sdz * sdz < 1.0) return;
    }
    if (yi >= 149 && yi <= 156 && xi >= -6 && xi <= 5 && zi >= -8 && zi <= 3) return;
    // Clear feline ear tips so ears emerge cleanly without bind conflicts
    if (yi >= 179 && yi <= 187 && zi >= -6 && zi <= 0 && xi >= -14 && xi <= 13 && Math.abs(xi + 0.5) >= 5.5) return;
    const bone = 'head';
    const region = 'HEAD';
    gridMap.set(`${xi},${yi},${zi}`, { x: xi, y: yi, z: zi, color, material, bone, region });
  };
  const cx = -0.5;
  const cz = -1.2;

  // Compact accordion-pleated shoulder capelet (y=149..159) clearing neck and chest top
  for (let y = 149; y <= 159; y += 1) {
    const spread = (159 - y) / 10;
    const rx = 11.4 + spread * 4.4;
    const rz = 11.2 + spread * 3.8;
    for (let z = -17; z <= 15; z += 1) {
      for (let x = -17; x <= 16; x += 1) {
        const dx = x - cx;
        const dz = z - cz;
        const ang = Math.atan2(dz, dx);
        const pleatRipple = Math.sin(ang * 12) * 0.65;
        const qOut = (dx / (rx + pleatRipple)) ** 2 + (dz / (rz + pleatRipple)) ** 2;
        const qIn = (dx / Math.max(8.2, rx - 2.6)) ** 2 + (dz / Math.max(8.0, rz - 2.6)) ** 2;
        if (qOut > 1.0 || qIn < 1.0) continue;
        const isHem = y <= 150;
        const isTrough = pleatRipple < -0.25;
        if (isHem) {
          stamp(x, y, z, colors.umberSet[Math.abs(x + z) % colors.umberSet.length], 'silk');
        } else if (isTrough) {
          stamp(x, y, z, colors.linenSet[0], 'fabric');
        } else {
          const idx = 2 + (Math.abs(x * 3 + y * 2 + z) % 3);
          stamp(x, y, z, colors.linenSet[idx], 'fabric');
        }
      }
    }
  }

  // Round hammered brass cloak clasp at front throat anchored to capelet front edge
  for (let dy = 0; dy <= 3; dy += 1) {
    for (let dx = -2; dx <= 2; dx += 1) {
      const d = Math.hypot(dx, dy - 1.5);
      if (d <= 2.2) {
        const bx = cx + dx;
        const by = 152 + dy;
        stamp(bx, by, 10, colors.brassSet[0], 'brass');
        stamp(bx, by, 11, colors.brassSet[d < 1.2 ? 2 : 1], 'brass');
        if (d < 1.2) stamp(bx, by, 12, colors.brassSet[2], 'brass');
      }
    }
  }

  // Roomy rounded hollow traveler hood shell (y=157..190) clearing HeroBody skull with folded cowl rim
  for (let y = 157; y <= 190; y += 1) {
    const f = (y - 157) / 33;
    const rx = 14.8 * Math.sqrt(Math.max(0.14, 1 - Math.pow(f * 0.90, 3.6)));
    const rz = 16.4 * Math.sqrt(Math.max(0.16, 1 - Math.pow(f * 0.88, 3.6)));
    const backTilt = f * 2.0;
    const zCtr = cz - backTilt;
    const solidApex = y >= 184;
    for (let z = -20; z <= 17; z += 1) {
      for (let x = -17; x <= 16; x += 1) {
        const dx = x - cx;
        const dz = z - zCtr;
        const qOut = (dx / rx) ** 2 + (dz / rz) ** 2;
        if (qOut > 1.0) continue;
        if (!solidApex) {
          const qIn = (dx / Math.max(1.2, rx - 2.6)) ** 2 + (dz / Math.max(1.2, rz - 2.6)) ** 2;
          if (qIn < 1.0) continue;
        }
        // Wide open front face window leaving eyes, brow, and jaw clear
        if (z > 2 && y <= 176 && Math.abs(dx) < 8.8) continue;
        // Softly rounded brow arch opening (no disconnected corner specks)
        if (z > 7 && y <= 178 && Math.abs(dx) < 8.8) continue;

        const isFoldedRim = z > 1 && y <= 180 && (
          Math.abs(Math.abs(dx) - 9.4) <= 1.3 || (z > 6 && y >= 176 && y <= 179 && Math.abs(dx) <= 9.8)
        );
        const isCenterSeam = Math.abs(dx) <= 0.8 && z < -3 && y >= 165;
        const ribPleat = Math.sin(Math.atan2(dz, dx) * 14) > 0.55;

        if (isFoldedRim) {
          stamp(x, y, z, colors.umberSet[Math.abs(x + y) % colors.umberSet.length], 'silk');
        } else if (isCenterSeam) {
          stamp(x, y, z, colors.umberSet[1], 'silk');
        } else if (ribPleat) {
          stamp(x, y, z, colors.linenSet[1], 'fabric');
        } else {
          stamp(x, y, z, colors.linenSet[2 + (Math.abs(x + y * 3 + z) % 3)], 'fabric');
        }
      }
    }
  }

  return [...gridMap.values()];
}

function packIntoGrid(voxels, lodLevel) {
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
  const dec = lodLevel >= 1 ? 2 : 1;
  const g = new VoxelCraftGrid(
    Math.max(4, Math.ceil((maxX - minX + 1) / dec) + 2),
    Math.max(4, Math.ceil((maxY - minY + 1) / dec) + 2),
    Math.max(4, Math.ceil((maxZ - minZ + 1) / dec) + 2),
    { voxelSizeMeters: VOX_M * dec, materialKeys: HOOD_MATS },
  );
  for (const v of voxels) {
    const k = HOOD_MATS.indexOf(v.material) + 1;
    g.set(
      Math.floor((v.x - minX) / dec) + 1,
      Math.floor((v.y - minY) / dec) + 1,
      Math.floor((v.z - minZ) / dec) + 1,
      v.color,
      k > 0 ? k : 1,
    );
  }
  return g;
}

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const colors = computeTravelerColors(o);
  const vox = generatePleatedHoodVoxels(colors);
  const headPart = [];
  const neckPart = [];
  for (const v of vox) {
    if (v.bone === 'neck') neckPart.push(v);
    else headPart.push(v);
  }
  const wearableParts = [];
  if (headPart.length > 0) wearableParts.push({ bone: 'head', voxels: headPart });
  if (neckPart.length > 0) wearableParts.push({ bone: 'neck', voxels: neckPart });
  const wearable = {
    id: HOOD_ID,
    name: HOOD_ID,
    voxelSizeMeters: VOX_M,
    hostSlot: 'headwear_hat',
    rigSchema: 'voxel_v3_wearable',
    cageId: 'body_cage_8head_v1',
    mountSlot: 'hat',
    layer: 2,
    occludesBodyRegions: [],
    wearableParts,
  };
  if (o.mode === 'wearable') return wearable;

  const lodLevel = (o.lodLevel ?? o.lod ?? 0) >= 1 ? 1 : 0;
  const grid = packIntoGrid(vox, lodLevel);
  const metaCopy = { ...ASSET_ENTRY, voxelSizeMeters: VOX_M };
  const handle = buildCraftAssetHandle(HOOD_ID, grid, {
    lodLevel,
    id: HOOD_ID,
    entryId: HOOD_ID,
    slot: 'headwear_hat',
    hostSlot: 'headwear_hat',
    mountSlots: ['hat'],
    layer: 2,
    shellOffsetMeters: GAP_M,
    clearanceM: GAP_M,
    optTier: 'G-OPT1',
    materialId: 'fabric',
    garmentMeta: metaCopy,
  });

  return {
    ...handle,
    wearable,
    grid,
    materialKeys: HOOD_MATS,
    dyePalette: {
      primary: colors.primary,
      secondary: colors.secondary,
      accent: colors.accent,
      metal: colors.metal,
    },
    garmentMeta: metaCopy,
    meta: metaCopy,
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
