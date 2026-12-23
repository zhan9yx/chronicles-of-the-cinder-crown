/**
 * @file src/content/packs/wardrobe/wave17b_v2/c2_ward_hat_morningstar_plumed_beret.js
 * Wave-27C Hero Wearable v3 (Headwear, L2): Morningstar White-Plumed Velvet Court Beret.
 * Asymmetrically tilted crimson velvet beret disc with gold braid headband, brass starburst brooch,
 * and tall curved ivory ostrich plume. Zero three imports. Lazy build export. Zero U+00B7/emoji.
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

const BERET_ID = 'c2_ward_hat_morningstar_plumed_beret';
const VX = 0.01;
const OFF_M = 0.023;
const BERET_MATS = Object.freeze(['silk', 'brass', 'feather', 'fabric']);
const GUARD = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: BERET_ID,
  entryId: BERET_ID,
  label: 'Morningstar White-Plumed Velvet Court Beret',
  labelZh: '晨星白羽天鹅绒宫廷贝雷帽',
  hostSlot: 'headwear_hat',
  slot: 'headwear_hat',
  mountSlot: 'hat',
  mountSlots: Object.freeze(['hat']),
  layer: 2,
  layerToken: 'L2',
  shellOffsetMeters: OFF_M,
  clearanceM: OFF_M,
  optTier: 'G-OPT1',
  hasSplitSkirt: false,
  hasDynamicCloth: false,
  voxelSizeMeters: VX,
  materialId: 'silk',
  rigSchema: 'voxel_v3_wearable',
  cageId: 'body_cage_8head_v1',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['head']),
  requiredSockets: Object.freeze([]),
  occludesBodyRegions: Object.freeze([]),
  coverageMask: Object.freeze([]),
  preserveMask: GUARD,
  declaredOpenings: Object.freeze(['head_socket']),
  hairCoexistence: Object.freeze({ supportedVariants: Object.freeze(['hair.under_hat']) }),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal', 'trim']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/wardrobe/mastercraftPart1.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function courtColors(opts) {
  const src = opts?.dyePalette && typeof opts.dyePalette === 'object' ? opts.dyePalette : {};
  const velvet = normalizeHexNumber(src.primary, 0x7b1e30);
  const plume = normalizeHexNumber(src.secondary, 0xf2efe6);
  const gold = normalizeHexNumber(src.metal, 0xe3b852);
  return {
    primary: hexNumberToString(velvet),
    secondary: hexNumberToString(plume),
    accent: hexNumberToString(gold),
    metal: hexNumberToString(gold),
    trim: hexNumberToString(scaleLinearHex(velvet, 0.55)),
    raw: {
      velvet,
      velDk: scaleLinearHex(velvet, 0.62),
      velHi: scaleLinearHex(velvet, 1.28),
      plume,
      plSh: scaleLinearHex(plume, 0.84),
      gold,
      goldDk: scaleLinearHex(gold, 0.72),
    },
  };
}

function createBeretVoxels(pal) {
  const map = new Map();
  const cVel = makeScaledPaint('silk', pal.raw.velvet, VX, { blendBase: 0.44 });
  const cDk = makeScaledPaint('silk', pal.raw.velDk, VX, { blendBase: 0.48 });
  const cHi = makeScaledPaint('silk', pal.raw.velHi, VX, { blendBase: 0.40 });
  const cBand = makeScaledPaint('silk', pal.raw.velDk, VX, { blendBase: 0.45 });
  const cPl = makeScaledPaint('fur', pal.raw.plume, VX, { blendBase: 0.36 });
  const cPlS = makeScaledPaint('fur', pal.raw.plSh, VX, { blendBase: 0.44 });
  const cGold = makeScaledPaint('metal', pal.raw.gold, VX, { blendBase: 0.22 });
  const cGoldDk = makeScaledPaint('metal', pal.raw.goldDk, VX, { blendBase: 0.28 });

  const headCx = -0.5;
  const headCz = -1.0;

  const put = (x, y, z, color, material) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    map.set(`${ix},${iy},${iz}`, {
      x: ix,
      y: iy,
      z: iz,
      color: color & 0xffffff,
      material,
      bone: 'head',
      region: 'HEAD',
    });
  };

  // Hollow gold-braided velvet headband around brow/temple (y=173..176)
  for (let y = 173; y <= 176; y += 1) {
    const rx = 12.6;
    const rz = 14.8;
    const inRx = 11.4;
    const inRz = 13.4;
    for (let z = Math.floor(headCz - rz - 1); z <= Math.ceil(headCz + rz + 1); z += 1) {
      for (let x = Math.floor(headCx - rx - 1); x <= Math.ceil(headCx + rx + 1); x += 1) {
        const dx = x - headCx;
        const dz = z - headCz;
        if ((dx / rx) ** 2 + (dz / rz) ** 2 > 1.0) continue;
        if ((dx / inRx) ** 2 + (dz / inRz) ** 2 < 1.0) continue;
        const isTrim = y === 173 || y === 176;
        if (isTrim) {
          const weave = (x + z) % 3 === 0;
          put(x, y, z, weave ? cGoldDk(x, y, z) : cGold(x, y, z), 'brass');
        } else {
          put(x, y, z, cBand(x, y, z), 'fabric');
        }
      }
    }
  }

  // Asymmetric tilted crimson velvet beret puff sloping toward +X (y=177..188)
  for (let y = 177; y <= 188; y += 1) {
    const f = (y - 177) / 11;
    const tiltX = f * 3.8;
    const tiltZ = -f * 0.6;
    const swell = Math.sin(Math.min(1, f * 1.15) * Math.PI * 0.85) * 5.6;
    const topPinch = f > 0.66 ? Math.sqrt(Math.max(0.12, 1 - ((f - 0.66) / 0.34) ** 2)) : 1.0;
    const rx = (12.8 + swell) * topPinch;
    const rz = (14.8 + swell * 0.88) * topPinch;
    const closedCap = y >= 184;
    for (let z = Math.floor(headCz + tiltZ - rz - 1); z <= Math.ceil(headCz + tiltZ + rz + 1); z += 1) {
      for (let x = Math.floor(headCx + tiltX - rx - 1); x <= Math.ceil(headCx + tiltX + rx + 1); x += 1) {
        const dx = x - (headCx + tiltX);
        const dz = z - (headCz + tiltZ);
        if ((dx / rx) ** 2 + (dz / rz) ** 2 > 1.0) continue;
        if (!closedCap) {
          const innerRx = Math.max(1.5, Math.min(rx - 1.8, y <= 180 ? 11.4 : 10.2));
          const innerRz = Math.max(1.5, Math.min(rz - 1.8, y <= 180 ? 13.4 : 12.2));
          if ((dx / innerRx) ** 2 + (dz / innerRz) ** 2 < 1.0) continue;
        }
        const pleat = Math.abs(Math.sin(Math.atan2(dz, dx) * 5)) < 0.16;
        const col = pleat ? cDk(x, y, z) : (y >= 185 ? cHi(x, y, z) : cVel(x, y, z));
        put(x, y, z, col, 'silk');
      }
    }
  }

  // Top crimson velvet beret nub button at center of sloped crown
  for (let dx = -1; dx <= 1; dx += 1) {
    for (let dz = -1; dz <= 1; dz += 1) {
      if (Math.abs(dx) + Math.abs(dz) <= 1) {
        put(headCx + 3.4 + dx, 189, headCz - 0.6 + dz, cGold(dx, 189, dz), 'brass');
      }
    }
  }

  // Sculpted brass starburst brooch on left temple (-X) anchoring the sweeping plume
  const broochX = -12;
  const broochY = 176;
  const broochZ = 2;
  for (let dy = -2; dy <= 2; dy += 1) {
    for (let dz = -2; dz <= 2; dz += 1) {
      const m = Math.abs(dy) + Math.abs(dz);
      if (m <= 2) {
        put(broochX, broochY + dy, broochZ + dz, m === 0 ? cGoldDk(broochX, broochY + dy, broochZ + dz) : cGold(broochX, broochY + dy, broochZ + dz), 'brass');
        if (m <= 1) {
          put(broochX + 1, broochY + dy, broochZ + dz, cGold(broochX + 1, broochY + dy, broochZ + dz), 'brass');
        }
      }
    }
  }

  // Sweeping white ostrich court plume arcing up and backward from brooch
  for (let t = 0; t <= 26; t += 1) {
    const f = t / 26;
    const px = broochX - 0.5 - Math.sin(f * Math.PI * 0.78) * 3.2;
    const py = broochY + 1.0 + f * 20.5 - f * f * 2.5;
    const pz = broochZ - f * 20.0;
    const span = 1.4 + Math.sin(f * Math.PI) * 2.3;
    for (let dy = -1; dy <= 1; dy += 1) {
      for (let dw = -Math.ceil(span); dw <= Math.ceil(span); dw += 1) {
        if (Math.abs(dw) > span) continue;
        const isSpine = dw === 0 && dy === 0 && f < 0.72;
        const col = isSpine ? cGoldDk(px, py, pz) : (dy < 0 || Math.abs(dw) > span * 0.65 ? cPlS(px + dw, py + dy, pz) : cPl(px + dw, py + dy, pz));
        put(px + dw * 0.35, py + dy, pz - dw * 0.45, col, isSpine ? 'brass' : 'feather');
      }
    }
  }

  return [...map.values()];
}

function buildGridFromVoxels(voxels, lodLevel) {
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
  const pad = 2;
  const matIdx = (m) => {
    const i = BERET_MATS.indexOf(m);
    return i >= 0 ? i + 1 : 1;
  };
  if (lodLevel >= 1) {
    const sx = Math.max(4, Math.ceil((maxX - minX + 1) / 2) + pad * 2);
    const sy = Math.max(4, Math.ceil((maxY - minY + 1) / 2) + pad * 2);
    const sz = Math.max(4, Math.ceil((maxZ - minZ + 1) / 2) + pad * 2);
    const grid = new VoxelCraftGrid(sx, sy, sz, { voxelSizeMeters: VX * 2, materialKeys: BERET_MATS });
    for (const v of voxels) {
      const lx = Math.floor((v.x - minX) / 2) + pad;
      const ly = Math.floor((v.y - minY) / 2) + pad;
      const lz = Math.floor((v.z - minZ) / 2) + pad;
      grid.set(lx, ly, lz, v.color, matIdx(v.material));
    }
    return grid;
  }
  const sx = maxX - minX + 1 + pad * 2;
  const sy = maxY - minY + 1 + pad * 2;
  const sz = maxZ - minZ + 1 + pad * 2;
  const grid = new VoxelCraftGrid(sx, sy, sz, { voxelSizeMeters: VX, materialKeys: BERET_MATS });
  for (const v of voxels) {
    grid.set(v.x - minX + pad, v.y - minY + pad, v.z - minZ + pad, v.color, matIdx(v.material));
  }
  return grid;
}

function makeWearable(voxels) {
  return {
    id: BERET_ID,
    name: BERET_ID,
    voxelSizeMeters: VX,
    hostSlot: 'headwear_hat',
    rigSchema: 'voxel_v3_wearable',
    cageId: 'body_cage_8head_v1',
    mountSlot: 'hat',
    layer: 2,
    occludesBodyRegions: [],
    wearableParts: [{ bone: 'head', voxels }],
  };
}

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const lodLevel = o.lodLevel ?? o.lod ?? 0;
  const pal = courtColors(o);
  const voxels = createBeretVoxels(pal);
  const wearable = makeWearable(voxels);

  if (o.mode === 'wearable') {
    return wearable;
  }

  const g = buildGridFromVoxels(voxels, lodLevel);
  const res = buildCraftAssetHandle(BERET_ID, g, {
    lodLevel,
    id: BERET_ID,
    entryId: BERET_ID,
    slot: 'headwear_hat',
    hostSlot: 'headwear_hat',
    mountSlots: ['hat'],
    layer: 2,
    shellOffsetMeters: OFF_M,
    clearanceM: OFF_M,
    optTier: 'G-OPT1',
    materialId: 'silk',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VX },
  });

  return {
    ...res,
    wearable,
    grid: g,
    materialKeys: BERET_MATS,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VX },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: VX },
  };
}

export function buildVisual(options = {}) {
  return build(options);
}

export default ASSET_ENTRY;
