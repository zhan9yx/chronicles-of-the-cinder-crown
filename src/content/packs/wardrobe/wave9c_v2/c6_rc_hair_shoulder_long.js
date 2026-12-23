/**
 * @file src/content/packs/wardrobe/wave9c_v2/c6_rc_hair_shoulder_long.js
 * Wave-27F Hero Wearable v3 Hair: Center-Parted Shoulder-Length Locks (c6_rc_hair_shoulder_long).
 * Cascading tapered locks with glazed jade temple beads and woven headband accent.
 * Zero three imports, zero U+00B7, zero emoji.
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

const MODEL_ID = 'c6_rc_hair_shoulder_long';
const UNIT_M = 0.01;
const MATERIAL_LIST = Object.freeze(['silk', 'fabric', 'glaze']);
const SAFE_ZONES = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);
const HAIR_MODES = Object.freeze(['hair.default', 'hair.under_hat', 'hair.under_helmet']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: MODEL_ID,
  entryId: MODEL_ID,
  label: 'Center-Parted Shoulder-Length Locks',
  labelZh: '中分及肩披发',
  hostSlot: 'hair',
  slot: 'hair',
  mountSlot: 'hair',
  mountSlots: Object.freeze(['hair']),
  rigSchema: 'voxel_v3_wearable',
  cageId: 'body_cage_8head_v1',
  layer: 1,
  layerToken: 'L1',
  shellOffsetMeters: 0.01,
  clearanceM: 0.01,
  optTier: 'G-OPT1',
  hasSplitSkirt: false,
  hasDynamicCloth: false,
  voxelSizeMeters: UNIT_M,
  materialId: 'silk',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['head', 'neck']),
  requiredSockets: Object.freeze(['head.crown']),
  coverageMask: Object.freeze([]),
  occludesBodyRegions: Object.freeze([]),
  preserveMask: SAFE_ZONES,
  declaredOpenings: Object.freeze(['head', 'neck']),
  hairCoexistence: Object.freeze({
    supportedVariants: HAIR_MODES,
    neverCulls: Object.freeze(['HEAD']),
  }),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'glaze']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/wardrobe/route_c_cloaks_hair_expressions/mastercraftPart2.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function buildAuburnPalette(raw) {
  const src = raw && typeof raw === 'object' ? raw : {};
  const main = normalizeHexNumber(src.primary, 0x6c3c22);
  const tip = normalizeHexNumber(src.secondary, 0xa8693c);
  const cord = normalizeHexNumber(src.accent, 0x3b4d37);
  const jade = normalizeHexNumber(src.glaze, 0x4ca69e);
  const grad = [];
  for (let i = 0; i < 14; i += 1) {
    const t = i / 13;
    const scale = 0.62 + t * 0.64;
    const baseHex = t < 0.55 ? main : tip;
    grad.push(scaleLinearHex(baseHex, t < 0.55 ? scale : 0.85 + (t - 0.55) * 0.9));
  }
  return {
    primary: hexNumberToString(main),
    secondary: hexNumberToString(tip),
    accent: hexNumberToString(cord),
    glaze: hexNumberToString(jade),
    grad,
    cordSet: [scaleLinearHex(cord, 0.78), cord, scaleLinearHex(cord, 1.24)],
    jadeSet: [scaleLinearHex(jade, 0.78), jade, scaleLinearHex(jade, 1.28)],
  };
}

function overlapsUpperBody(x, y, z) {
  if (y >= 156 && y <= 184) {
    const dx = Math.abs(x + 0.5);
    const dy = Math.abs(y - 170.5);
    const dz = z + 0.8;
    const rx = y >= 182 ? 5.6 : y >= 180 ? 8.2 : y >= 178 ? 10.2 : y >= 163 ? 11.1 : y >= 161 ? 8.8 : 7.0;
    const rz = dz < 0
      ? (y >= 182 ? 8.2 : y >= 178 ? 12.2 : y >= 166 ? 14.0 : y >= 160 ? 11.6 : 8.6)
      : (y >= 182 ? 5.8 : y >= 174 ? 12.8 : y >= 162 ? 11.8 : 10.4);
    if ((dx / rx) ** 2.8 + (dy / 14.4) ** 2.8 + (Math.abs(dz) / rz) ** 2.8 < 1.0) return true;
  }
  if (y >= 144 && y <= 158 && x >= -6 && x <= 5 && z >= -7 && z <= 2) return true;
  if (y >= 138 && y <= 149 && x >= -20 && x <= 19 && z >= -11 && z <= 9) return true;
  return false;
}

function lockColor(pal, x, y, z, tFrac, strandIdx) {
  const blockY = Math.floor(y / 3);
  const wave = ((strandIdx % 3) - 1) * 0.08 + Math.sin(blockY * 0.8 + x * 0.3) * 0.07;
  const idx = Math.floor(clamp(tFrac * 0.82 + 0.12 + wave, 0, 1) * (pal.grad.length - 1));
  return pal.grad[idx];
}

function sculptShoulderLocks(pal, flatCrown) {
  const store = new Map();
  const plot = (x, y, z, col, mat) => {
    const xi = Math.round(x);
    const yi = Math.round(y);
    const zi = Math.round(z);
    if (yi < 0 || overlapsUpperBody(xi, yi, zi)) return;
    store.set(`${xi},${yi},${zi}`, { x: xi, y: yi, z: zi, color: col, material: mat, bone: 'head', region: 'HEAD' });
  };

  const hx = -0.5;
  const hy = 171.2;
  const hz = -1.0;

  // Center-parted dome with subtle vertical part valley
  for (let y = 164; y <= 187; y += 1) {
    for (let z = -17; z <= 13; z += 1) {
      for (let x = -15; x <= 14; x += 1) {
        const dx = x - hx;
        const dy = y - hy;
        const dz = z - hz;
        const partNotch = Math.abs(dx) < 2.2 && dy > 7 ? (2.2 - Math.abs(dx)) * 0.52 : 0;
        const inside = (dx / 10.6) ** 2 + (dy / 13.0) ** 2 + (dz / 13.0) ** 2;
        const outside = (dx / 14.2) ** 2 + (dy / ((flatCrown ? 14.9 : 16.2) - partNotch)) ** 2 + (dz / 15.6) ** 2;
        if (inside < 0.96 || outside > 1.0) continue;
        if (dz > 1.2 && y < 176.8 - 0.036 * dx * dx) continue;
        const shade = clamp((y - 165) / 22, 0, 1);
        plot(x, y, z, lockColor(pal, x, y, z, shade, Math.round(Math.abs(dx))), 'silk');
      }
    }
  }

  // Thin woven olive headband cord seated across the upper crown arch
  for (let a = -72; a <= 72; a += 3) {
    const rad = (a * Math.PI) / 180;
    const bx = hx + Math.sin(rad) * 13.2;
    const bz = hz + Math.cos(rad) * 13.4;
    const by = 179.2 + Math.cos(rad) * 1.4;
    if (bz > 4) {
      plot(bx, by, bz, pal.cordSet[Math.abs(a) % 3], 'fabric');
      plot(bx, by - 1, bz, pal.cordSet[0], 'fabric');
    }
  }

  // 20 cascading shoulder-length locks sweeping around back and behind cheeks
  const count = 20;
  for (let i = 0; i < count; i += 1) {
    const frac = i / (count - 1);
    const theta = -Math.PI * 0.66 + frac * Math.PI * 1.32;
    const sideLock = Math.abs(theta) > Math.PI * 0.48;
    const dropLen = sideLock ? 27 : 31 + Math.sin(frac * Math.PI) * 5.0;
    const baseThick = sideLock ? 2.1 : 2.6;

    for (let s = 0; s <= 36; s += 1) {
      const t = s / 36;
      const flare = 1.0 + t * 0.25 - (t ** 2) * 0.08;
      const radius = 12.6 + Math.sin(t * Math.PI) * 1.8;
      const lx = hx + Math.sin(theta) * radius * flare;
      const lz = hz - Math.cos(theta) * radius * flare - (sideLock ? 0.5 : t * 2.2);
      const ly = 175.0 - t * dropLen;
      const rLocal = Math.max(0.95, baseThick * (1 - (t ** 2.1) * 0.62));
      const rCeil = Math.ceil(rLocal);
      for (let ox = -rCeil; ox <= rCeil; ox += 1) {
        for (let oz = -rCeil; oz <= rCeil; oz += 1) {
          if (ox * ox + oz * oz <= rLocal * rLocal) {
            const c = lockColor(pal, lx + ox, ly, lz + oz, t, i);
            plot(lx + ox, ly, lz + oz, c, 'silk');
          }
        }
      }
    }
  }

  // Long cheekbone-framing curtain bangs with glazed jade bead accents
  for (const sgn of [-1, 1]) {
    for (let k = 0; k <= 26; k += 1) {
      const u = k / 26;
      const cx = hx + sgn * (2.2 + u * 10.6 + Math.sin(u * Math.PI) * 0.8);
      const cy = 179.0 - u * 21.5;
      const cz = 11.6 - u * 6.8;
      const r = 1.95 - u * 0.55;
      const ir = Math.ceil(r);
      for (let ox = -ir; ox <= ir; ox += 1) {
        for (let oy = -ir; oy <= ir; oy += 1) {
          if (ox * ox + oy * oy <= r * r + 0.3) {
            plot(cx + ox, cy + oy, cz, lockColor(pal, cx + ox, cy + oy, cz, u * 0.85, sgn > 0 ? 1 : 2), 'silk');
            if (u < 0.72) {
              plot(cx + ox, cy + oy, cz - 1, lockColor(pal, cx + ox, cy + oy, cz - 1, u * 0.7, 0), 'silk');
            }
          }
        }
      }
    }
    // Glazed jade temple bead tucked into side curtain
    const gx = hx + sgn * 11.6;
    const gy = 169.5;
    const gz = 6.2;
    for (let dy = -1; dy <= 1; dy += 1) {
      for (let dx = -1; dx <= 1; dx += 1) {
        if (Math.abs(dx) + Math.abs(dy) <= 1) {
          plot(gx + dx, gy + dy, gz, pal.jadeSet[(dx + dy + 4) % 3], 'glaze');
        }
      }
    }
  }

  return Array.from(store.values());
}

function packCraftGrid(voxels) {
  let x0 = Infinity, y0 = Infinity, z0 = Infinity;
  let x1 = -Infinity, y1 = -Infinity, z1 = -Infinity;
  for (const v of voxels) {
    if (v.x < x0) x0 = v.x;
    if (v.y < y0) y0 = v.y;
    if (v.z < z0) z0 = v.z;
    if (v.x > x1) x1 = v.x;
    if (v.y > y1) y1 = v.y;
    if (v.z > z1) z1 = v.z;
  }
  const grid = new VoxelCraftGrid(x1 - x0 + 5, y1 - y0 + 5, z1 - z0 + 5, {
    voxelSizeMeters: UNIT_M,
    materialKeys: MATERIAL_LIST,
  });
  for (const v of voxels) {
    grid.set(v.x - x0 + 2, v.y - y0 + 2, v.z - z0 + 2, v.color, MATERIAL_LIST.indexOf(v.material) + 1);
  }
  return grid;
}

export function buildVisual(options = {}) {
  const opt = options && typeof options === 'object' ? options : {};
  const hairVariant = HAIR_MODES.includes(opt.hairVariant) ? opt.hairVariant : 'hair.default';
  const pal = buildAuburnPalette(opt.dyePalette);
  const voxels = sculptShoulderLocks(pal, hairVariant !== 'hair.default');
  const wearable = {
    id: MODEL_ID,
    name: MODEL_ID,
    voxelSizeMeters: UNIT_M,
    hostSlot: 'hair',
    rigSchema: 'voxel_v3_wearable',
    cageId: 'body_cage_8head_v1',
    mountSlot: 'hair',
    layer: 1,
    occludesBodyRegions: [],
    wearableParts: [{ bone: 'head', voxels }],
  };

  if (opt.mode === 'wearable') return wearable;

  const lodLevel = Number(opt.lodLevel ?? opt.lod ?? 0) >= 1 ? 1 : 0;
  const grid = packCraftGrid(voxels);
  const handle = buildCraftAssetHandle(MODEL_ID, grid, {
    lodLevel,
    id: MODEL_ID,
    entryId: MODEL_ID,
    slot: 'hair',
    hostSlot: 'hair',
    mountSlots: ['hair'],
    layer: 1,
    shellOffsetMeters: 0.01,
    clearanceM: 0.01,
    optTier: 'G-OPT1',
    hairVariant,
    materialId: 'silk',
    garmentMeta: { ...ASSET_ENTRY, hairVariant, voxelSizeMeters: UNIT_M },
  });
  const numBatches = new Set(voxels.map((v) => v.material)).size;
  const meta = { ...ASSET_ENTRY, hairVariant, voxelSizeMeters: UNIT_M };
  return {
    ...handle,
    stats: { ...handle.stats, drawBatches: numBatches },
    wearable,
    grid,
    materialKeys: MATERIAL_LIST,
    dyePalette: pal,
    garmentMeta: meta,
    meta,
  };
}

export const build = buildVisual;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
