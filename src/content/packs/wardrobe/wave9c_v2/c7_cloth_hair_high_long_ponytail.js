/**
 * @file src/content/packs/wardrobe/wave9c_v2/c7_cloth_hair_high_long_ponytail.js
 * Hero Wearable v3 Hair: Sweeping High Long Ponytail (c7_cloth_hair_high_long_ponytail).
 * Midnight ink-indigo slicked-back tension cap gathered into a high occipital
 * brass-and-crimson cuff clasp, erupting into a dynamic high S-curve ponytail
 * with separated tapered wisps. Pure-data v3 wearable schema, zero three imports.
 */

import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
  clamp,
} from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import {
  normalizeHexNumber,
  scaleLinearHex,
  hexNumberToString,
} from '../../../../avatar/HumanoidBodyCage.js';

const ASSET_KEY = 'c7_cloth_hair_high_long_ponytail';
const UNIT_M = 0.01;
const MAT_LIST = Object.freeze(['silk', 'brass', 'fabric']);
const LOCKED_REGIONS = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);
const MODE_SET = Object.freeze(['hair.default', 'hair.under_hat', 'hair.under_helmet']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: ASSET_KEY,
  entryId: ASSET_KEY,
  label: 'High Sweeping Long Ponytail',
  labelZh: '高扎飘逸长马尾',
  hostSlot: 'hair',
  slot: 'hair',
  mountSlot: 'hair',
  mountSlots: Object.freeze(['hair']),
  layer: 1,
  layerToken: 'L1',
  rigSchema: 'voxel_v3_wearable',
  cageId: 'body_cage_8head_v1',
  voxelSizeMeters: UNIT_M,
  materialId: 'silk',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['head']),
  requiredSockets: Object.freeze(['head.crown']),
  occludesBodyRegions: Object.freeze([]),
  coverageMask: Object.freeze([]),
  preserveMask: LOCKED_REGIONS,
  declaredOpenings: Object.freeze(['head', 'neck']),
  hairCoexistence: Object.freeze({
    supportedVariants: MODE_SET,
    neverCulls: Object.freeze(['HEAD']),
  }),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal']),
  expectedConnectedComponents: 1,
  sourceRefPath: 'src/content/packs/wardrobe/wave9c_v2/c7_cloth_hair_high_long_ponytail.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function lerpTone(fromHex, toHex, weight) {
  const w = clamp(weight, 0, 1);
  const r = Math.round(((fromHex >> 16) & 255) + (((toHex >> 16) & 255) - ((fromHex >> 16) & 255)) * w);
  const g = Math.round(((fromHex >> 8) & 255) + (((toHex >> 8) & 255) - ((fromHex >> 8) & 255)) * w);
  const b = Math.round((fromHex & 255) + ((toHex & 255) - (fromHex & 255)) * w);
  return ((r & 255) << 16) | ((g & 255) << 8) | (b & 255);
}

function resolvePonytailDye(opts) {
  const p = opts?.dyePalette && typeof opts.dyePalette === 'object' ? opts.dyePalette : {};
  const indigo = normalizeHexNumber(p.primary, 0x1a2231);
  const steel = normalizeHexNumber(p.secondary, 0x4b5f7d);
  const tieRed = normalizeHexNumber(p.accent, 0xa93833);
  const cuffGold = normalizeHexNumber(p.metal, 0xe0b95e);
  const shadow = scaleLinearHex(indigo, 0.56);

  const inkTones = [
    shadow,
    lerpTone(shadow, indigo, 0.5),
    indigo,
    lerpTone(indigo, steel, 0.25),
    lerpTone(indigo, steel, 0.52),
    lerpTone(indigo, steel, 0.78),
    steel,
    lerpTone(steel, 0x7b96bd, 0.45),
  ];
  const cuffTones = [
    scaleLinearHex(cuffGold, 0.65),
    cuffGold,
    lerpTone(cuffGold, 0xf7e3a8, 0.5),
    scaleLinearHex(cuffGold, 0.85),
  ];
  const tieTones = [
    scaleLinearHex(tieRed, 0.64),
    tieRed,
    lerpTone(tieRed, 0xd86259, 0.45),
  ];

  return {
    primary: hexNumberToString(indigo),
    secondary: hexNumberToString(steel),
    accent: hexNumberToString(tieRed),
    metal: hexNumberToString(cuffGold),
    inkTones,
    cuffTones,
    tieTones,
  };
}

function insideBodyMask(x, y, z) {
  if (y >= 157 && y <= 183) {
    const dx = (x + 0.5) / 11.7;
    const dy = (y - 170.2) / 13.7;
    const dz = (z + 0.9) / 13.8;
    if (dx * dx + dy * dy + dz * dz < 1.0) return true;
    const fx = (x + 0.5) / 11.2;
    const fy = (y - 173.0) / 11.2;
    const fz = (z + 1.0) / 13.4;
    if (fx * fx + fy * fy + fz * fz < 1.12) return true;
    if (y === 181 && x >= -2 && x <= 0 && z >= 7 && z <= 9) return true;
  }
  if (y >= 172 && y <= 189 && x >= -15 && x <= 14 && z >= -6 && z <= 2 && Math.abs(x + 0.5) >= (y >= 179 ? 6.0 : 9.0)) return true;
  if (y >= 144 && y <= 159) {
    const tx = (x + 0.5) / 6.7;
    const tz = (z + 2.5) / 5.7;
    if (tx * tx + tz * tz < 1.0) return true;
  }
  if (y >= 115 && y <= 149 && x >= -19 && x <= 18 && z >= -11.5 && z <= 10.5) return true;
  if (y >= 98 && y <= 115 && x >= -16 && x <= 15 && z >= -10.5 && z <= 8.5) return true;
  return false;
}

function assignBone(_y) {
  return { bone: 'head', region: 'HEAD' };
}

function sculptHighPonytail(dye, lowVariant) {
  const map = new Map();
  const plot = (x, y, z, color, material) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (iy < 134 || insideBodyMask(ix, iy, iz)) return;
    const { bone, region } = assignBone(iy);
    map.set(`${ix},${iy},${iz}`, { x: ix, y: iy, z: iz, color, material, bone, region });
  };

  const cx = -0.5;
  const cy = 171.2;
  const cz = -1.2;
  const topRy = lowVariant ? 14.3 : 15.4;

  // 1. Slicked-back taut tension skull cap
  for (let y = 161; y <= Math.ceil(cy + topRy + 1); y += 1) {
    for (let z = -17; z <= 15; z += 1) {
      for (let x = -15; x <= 14; x += 1) {
        const dx = x - cx;
        const dy = y - cy;
        const dz = z - cz;
        if ((dx / 10.8) ** 2 + (dy / 12.6) ** 2 + (dz / 12.4) ** 2 < 1.0) continue;
        if ((dx / 13.9) ** 2 + (dy / topRy) ** 2 + (dz / 15.2) ** 2 > 1.0) continue;
        // High forehead hairline so brows & full face are crisp
        if (dz > 2.0 && dy < 7.6 - 0.044 * dx * dx) continue;
        if (y < 164 && z > -2) continue;

        const groove = Math.abs(Math.floor(dx / 2)) % 2;
        const hBand = Math.round(clamp((y - 161) / 22, 0, 1) * 5);
        const shade = dye.inkTones[clamp(hBand + groove, 0, dye.inkTones.length - 1)];
        plot(x, y, z, shade, 'silk');
      }
    }
  }

  // 2. High occipital gathered root cone + toroidal brass/crimson cuff clasp
  const claspY = lowVariant ? 174.5 : 180.5;
  const claspZ = -13.2;
  for (let s = 0; s <= 12; s += 1) {
    const f = s / 12;
    const zPos = -10.8 - f * 3.8;
    const yPos = (claspY - 2.0) + f * 2.0;
    const rad = 4.2 - f * 0.9;
    for (let ox = -Math.ceil(rad); ox <= Math.ceil(rad); ox += 1) {
      for (let oy = -Math.ceil(rad); oy <= Math.ceil(rad); oy += 1) {
        if ((ox / rad) ** 2 + (oy / rad) ** 2 <= 1.0) {
          plot(cx + ox, yPos + oy, zPos, dye.inkTones[clamp(2 + Math.round(f * 3), 0, dye.inkTones.length - 1)], 'silk');
        }
      }
    }
  }

  for (let w = -2; w <= 2; w += 1) {
    const isTrim = Math.abs(w) === 2;
    for (let a = 0; a < 36; a += 1) {
      const phi = (a / 36) * Math.PI * 2;
      const rx = cx + Math.cos(phi) * 3.9;
      const ry = claspY + Math.sin(phi) * 3.7;
      if (isTrim) {
        const ti = clamp(Math.round((Math.sin(phi) + 1)), 0, dye.tieTones.length - 1);
        plot(rx, ry, claspZ + w, dye.tieTones[ti], 'fabric');
      } else {
        const ci = clamp(Math.round((Math.sin(phi) + 1) * 1.5), 0, dye.cuffTones.length - 1);
        plot(rx, ry, claspZ + w, dye.cuffTones[ci], 'brass');
      }
    }
  }

  // Short crimson knot tails fluttering behind the clasp
  for (const sgn of [-1, 1]) {
    for (let i = 0; i <= 14; i += 1) {
      const t = i / 14;
      const tx = cx + sgn * (2.8 + t * 3.2);
      const ty = claspY - 2.6 - t * 9.5;
      const tz = claspZ - 1.5 - t * 4.5;
      plot(tx, ty, tz, dye.tieTones[t > 0.6 ? 2 : 1], 'fabric');
      plot(tx + sgn * 0.6, ty, tz, dye.tieTones[0], 'fabric');
    }
  }

  // 3. Dynamic sweeping high S-curve ponytail arching UP then cascading DOWN
  const steps = lowVariant ? 62 : 108;
  const totalDrop = lowVariant ? 34 : 62;
  for (let i = 0; i <= steps; i += 1) {
    const u = i / steps;
    const archUp = Math.sin(Math.min(1, u * 3.4) * Math.PI * 0.5) * (lowVariant ? 4.5 : 8.5);
    const py = claspY + archUp - (u ** 1.32) * totalDrop;
    const pz = claspZ - 1.2 - Math.sin(Math.min(1, u * 1.65) * Math.PI * 0.5) * 10.5 - u * 2.4 + Math.sin(u * Math.PI * 2.1) * 1.8;
    const px = cx + Math.sin(u * Math.PI * 2.0) * 1.5;

    const rx = Math.max(0.9, (3.6 + Math.sin(u * Math.PI * 0.72) * 2.6) * (1 - u ** 1.9));
    const rz = Math.max(0.8, (2.8 + Math.sin(u * Math.PI * 0.72) * 1.8) * (1 - u ** 1.9));

    for (let ox = -Math.ceil(rx); ox <= Math.ceil(rx); ox += 1) {
      for (let oz = -Math.ceil(rz); oz <= Math.ceil(rz); oz += 1) {
        if ((ox / rx) ** 2 + (oz / rz) ** 2 > 1.02) continue;
        const streak = (Math.floor((ox + 20) / 2) % 2) + (oz > 0.4 ? 2 : 0);
        const shadeIdx = clamp(1 + Math.round((1 - u) * 3) + streak, 0, dye.inkTones.length - 1);
        plot(px + ox, py, pz + oz, dye.inkTones[shadeIdx], 'silk');
      }
    }
  }

  return [...map.values()];
}

function makeWearablePayload(voxels) {
  const groups = new Map();
  for (const v of voxels) {
    if (!groups.has(v.bone)) groups.set(v.bone, []);
    groups.get(v.bone).push(v);
  }
  const wearableParts = [];
  for (const bone of ['head', 'neck', 'chest']) {
    const arr = groups.get(bone);
    if (arr && arr.length > 0) wearableParts.push({ bone, voxels: arr });
  }
  return {
    id: ASSET_KEY,
    name: ASSET_KEY,
    voxelSizeMeters: UNIT_M,
    hostSlot: 'hair',
    rigSchema: 'voxel_v3_wearable',
    cageId: 'body_cage_8head_v1',
    mountSlot: 'hair',
    layer: 1,
    occludesBodyRegions: [],
    wearableParts,
  };
}

function voxelsToGrid(voxels, lodLevel) {
  let minX = Infinity, minY = Infinity, minZ = Infinity;
  let maxX = -Infinity, maxY = -Infinity, maxZ = -Infinity;
  for (const v of voxels) {
    minX = Math.min(minX, v.x);
    minY = Math.min(minY, v.y);
    minZ = Math.min(minZ, v.z);
    maxX = Math.max(maxX, v.x);
    maxY = Math.max(maxY, v.y);
    maxZ = Math.max(maxZ, v.z);
  }
  const stride = lodLevel >= 1 ? 2 : 1;
  const grid = new VoxelCraftGrid(
    Math.max(4, Math.ceil((maxX - minX + 1) / stride) + 2),
    Math.max(4, Math.ceil((maxY - minY + 1) / stride) + 2),
    Math.max(4, Math.ceil((maxZ - minZ + 1) / stride) + 2),
    { voxelSizeMeters: UNIT_M * stride, materialKeys: MAT_LIST }
  );
  for (const v of voxels) {
    const matIdx = MAT_LIST.indexOf(v.material) + 1;
    if (matIdx >= 1) {
      grid.set(
        Math.floor((v.x - minX) / stride) + 1,
        Math.floor((v.y - minY) / stride) + 1,
        Math.floor((v.z - minZ) / stride) + 1,
        v.color,
        matIdx
      );
    }
  }
  return grid;
}

export function build(options = {}) {
  const input = options && typeof options === 'object' ? options : {};
  const variant = MODE_SET.includes(input.hairVariant) ? input.hairVariant : 'hair.default';
  const lowVariant = variant !== 'hair.default';
  const dye = resolvePonytailDye(input);
  const voxels = sculptHighPonytail(dye, lowVariant);
  const wearable = makeWearablePayload(voxels);

  if (input.mode === 'wearable') {
    return wearable;
  }

  const lodLevel = input.lodLevel >= 1 || input.lod >= 1 ? 1 : 0;
  const grid = voxelsToGrid(voxels, lodLevel);
  const handle = buildCraftAssetHandle(ASSET_KEY, grid, {
    lodLevel,
    id: ASSET_KEY,
    entryId: ASSET_KEY,
    slot: 'hair',
    hostSlot: 'hair',
    mountSlot: 'hair',
    mountSlots: ['hair'],
    layer: 1,
    hairVariant: variant,
    materialId: 'silk',
    garmentMeta: { ...ASSET_ENTRY, hairVariant: variant, voxelSizeMeters: UNIT_M },
  });

  return {
    ...handle,
    stats: {
      ...(handle.stats || {}),
      drawBatches: Math.max(1, Math.min(4, handle.stats?.drawCalls || MAT_LIST.length)),
    },
    wearable,
    grid,
    materialKeys: MAT_LIST,
    dyePalette: dye,
    garmentMeta: { ...ASSET_ENTRY, hairVariant: variant, voxelSizeMeters: UNIT_M },
    meta: { ...ASSET_ENTRY, hairVariant: variant, voxelSizeMeters: UNIT_M },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
