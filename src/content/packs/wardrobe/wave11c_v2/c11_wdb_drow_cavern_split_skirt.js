/**
 * @file src/content/packs/wardrobe/wave11c_v2/c11_wdb_drow_cavern_split_skirt.js
 * Wave-27B Hero Wearable v3 (lower_outfit, outer_bottom, L2): Drow Cavern Split Skirt.
 * Sleek obsidian-violet asymmetric cavern silk skirt with ultra-high lateral slits,
 * swallowtail back train, forged-metal web lacing, and subtle bioluminescent rune pips.
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const DROW_ID = 'c11_wdb_drow_cavern_split_skirt';
const VOX = 0.01;
const MAT_KEYS = Object.freeze(['silk', 'forged_metal', 'emissive_rune']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: DROW_ID,
  entryId: DROW_ID,
  label: 'Drow Cavern Split Skirt',
  labelZh: '卓尔幽窟高开衩丝裙',
  hostSlot: 'lower_outfit',
  slot: 'lower_outfit',
  mountSlot: 'outer_bottom',
  mountSlots: Object.freeze(['outer_bottom']),
  layer: 2,
  layerToken: 'L2',
  shellOffsetMeters: 0.024,
  clearanceM: 0.024,
  optTier: 'G-OPT12',
  hasSplitSkirt: true,
  hasDynamicCloth: false,
  voxelSizeMeters: VOX,
  materialId: 'silk',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['pelvis', 'thigh.L', 'thigh.R', 'shin.L', 'shin.R']),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze(['PELVIS', 'THIGH_L', 'THIGH_R', 'CALF_L', 'CALF_R']),
  preserveMask: Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']),
  declaredOpenings: Object.freeze(['waist_open', 'hem_open', 'side_slit_L', 'side_slit_R']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/wardrobe/civilian_wardrobe_17race_b/mastercraftPart1.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function cavernShade(baseHex, bx, by, bz, delta) {
  const hash = Math.abs((bx * 37 + by * 17 + bz * 53) % 9) - 4;
  const adj = Math.round((hash / 4) * delta);
  const r = Math.min(255, Math.max(0, ((baseHex >> 16) & 255) + adj));
  const g = Math.min(255, Math.max(0, ((baseHex >> 8) & 255) + adj));
  const b = Math.min(255, Math.max(0, (baseHex & 255) + adj));
  return (r << 16) | (g << 8) | b;
}

function loadCavernColors(opts) {
  const src = opts?.dyePalette && typeof opts.dyePalette === 'object' ? opts.dyePalette : {};
  const onyx = normalizeHexNumber(src.primary, 0x1f162b);
  const plum = normalizeHexNumber(src.secondary, 0x522e6d);
  const webSteel = normalizeHexNumber(src.metal, 0xb8c4d8);
  const runeGlow = normalizeHexNumber(src.accent, 0x9c5dff);
  return {
    primary: hexNumberToString(onyx),
    secondary: hexNumberToString(plum),
    accent: hexNumberToString(runeGlow),
    metal: hexNumberToString(webSteel),
    h: { onyx, plum, webSteel, runeGlow },
  };
}

function weaveSilkSkirt(pal) {
  const parts = {
    pelvis: [],
    'thigh.L': [],
    'thigh.R': [],
    'shin.L': [],
    'shin.R': [],
  };
  const dedup = new Set();
  const plot = (x, y, z, color, mat, bone, reg) => {
    const key = `${x}:${y}:${z}`;
    if (dedup.has(key)) return;
    dedup.add(key);
    parts[bone].push({ x, y, z, color, material: mat, bone, region: reg });
  };

  const h = pal.h;
  const cx = -0.5;
  const cz = -0.5;

  // Sculpted corset waistband with forged web trim and violet rune clasp: y=89..100
  for (let y = 89; y <= 100; y += 1) {
    const taper = (y - 89) / 11;
    const rx = 19.4 - taper * 0.8;
    const rz = (y <= 91 ? 13.8 : 11.8) - taper * 0.5;
    for (let z = -15; z <= 16; z += 1) {
      for (let x = -22; x <= 21; x += 1) {
        const dx = x - cx;
        const dz = z - cz;
        const dOut = (dx / rx) ** 2 + (dz / rz) ** 2;
        const dIn = (dx / (rx - 2.0)) ** 2 + (dz / (rz - 2.0)) ** 2;
        if (dOut > 1.0 || dIn < 1.0) continue;
        if (x >= -17 && x <= 16 && z >= -10 && z <= (y <= 91 ? 11 : 8) && y <= 98) continue;
        if (y <= 92 && x >= 3 && x <= 10 && z >= 9) continue;

        const isClaspRune = y >= 94 && y <= 96 && dz > 8.5 && Math.abs(dx) <= 1.6;
        const isWebTrim = y === 99 || y === 91 || (y >= 92 && y <= 98 && dz > 8.5 && Math.abs(dx) <= 3.5);
        const col = isClaspRune
          ? cavernShade(h.runeGlow, x >> 1, y >> 1, z >> 1, 10)
          : isWebTrim
            ? cavernShade(h.webSteel, x >> 1, y >> 1, z >> 1, 12)
            : cavernShade(y % 4 < 2 ? h.plum : h.onyx, x >> 1, y >> 1, z >> 1, 11);
        const mat = isClaspRune ? 'emissive_rune' : isWebTrim ? 'forged_metal' : 'silk';
        plot(x, y, z, col, mat, 'pelvis', 'PELVIS');
      }
    }
  }

  // Sweeping high-slit silk panels with swallowtail rear train: y=24..88
  for (let y = 24; y <= 88; y += 1) {
    const f = (88 - y) / 64;
    const isShin = y <= 44;
    const zShift = isShin ? -3.0 + ((y - 24) / 20) * 2.5 : -0.5;
    const rx = 19.6 + Math.pow(f, 1.3) * 4.4;
    const rz = 12.2 + Math.pow(f, 1.25) * 3.8;
    const wall = 2.0;

    for (let z = -19; z <= 17; z += 1) {
      for (let x = -26; x <= 25; x += 1) {
        const dx = x - cx;
        const dz = z - zShift;
        const outE = (dx / rx) ** 2 + (dz / rz) ** 2;
        const inE = (dx / (rx - wall)) ** 2 + (dz / (rz - wall)) ** 2;
        if (outE > 1.0 || inE < 1.0) continue;

        // Ultra-high lateral slits spanning y=24..83
        const slitHalfZ = 3.8 + f * 2.4;
        if (y <= 83 && Math.abs(dz) < slitHalfZ && Math.abs(dx) > 11.0) continue;
        // Front panel stops higher as a sleek chevron at y=40
        if (dz >= 0 && y < 40) continue;
        // Asymmetric swallowtail cutout on center rear hem
        if (dz < 0 && y < 34 && Math.abs(dx) < 5.0) continue;
        // Split center seam cleanly for independent leg animation
        if (y <= 85 && Math.abs(dx) < 0.7 && dz < 6.0 && dz > -6.0) continue;

        // Clearance from HeroBody
        if (isShin) {
          if (x >= -17 && x <= -7 && z >= -9 && z <= 6) continue;
          if (x >= 6 && x <= 16 && z >= -9 && z <= 6) continue;
        } else {
          if (x >= -18 && x <= 17 && z >= -10 && z <= 9) continue;
        }

        const isL = x <= -1;
        const bone = isShin ? (isL ? 'shin.L' : 'shin.R') : (isL ? 'thigh.L' : 'thigh.R');
        const reg = isShin ? (isL ? 'SHIN_L' : 'SHIN_R') : (isL ? 'THIGH_L' : 'THIGH_R');

        const nearSlitEdge = y <= 83 && Math.abs(Math.abs(dz) - slitHalfZ) <= 1.5 && Math.abs(dx) > 10.0;
        const isRunePip = (y === 40 || y === 62 || y === 28) && nearSlitEdge;
        const isWebStripe = nearSlitEdge || (y % 12 === 0 && dz > 7.5);
        const isBrocade = ((y + Math.abs(Math.round(dx))) % 9 < 3);

        const bx = x >> 1, by = y >> 1, bz = z >> 1;
        if (isRunePip) {
          plot(x, y, z, cavernShade(h.runeGlow, bx, by, bz, 12), 'emissive_rune', bone, reg);
        } else if (isWebStripe) {
          plot(x, y, z, cavernShade(h.webSteel, bx, by, bz, 14), 'forged_metal', bone, reg);
        } else if (isBrocade) {
          plot(x, y, z, cavernShade(h.plum, bx, by, bz, 12), 'silk', bone, reg);
        } else {
          plot(x, y, z, cavernShade(h.onyx, bx, by, bz, 10), 'silk', bone, reg);
        }
      }
    }
  }

  return ['pelvis', 'thigh.L', 'thigh.R', 'shin.L', 'shin.R']
    .map((bone) => ({ bone, voxels: parts[bone] }))
    .filter((p) => p.voxels.length > 0);
}

function createWearableObj(opts) {
  const pal = loadCavernColors(opts);
  return {
    id: DROW_ID,
    name: ASSET_ENTRY.label,
    voxelSizeMeters: VOX,
    hostSlot: 'lower_outfit',
    rigSchema: 'voxel_v3_wearable',
    cageId: 'body_cage_8head_v1',
    mountSlot: 'outer_bottom',
    layer: 2,
    occludesBodyRegions: [],
    wearableParts: weaveSilkSkirt(pal),
  };
}

export function build(options = {}) {
  const opts = options && typeof options === 'object' ? options : {};
  const lodLevel = opts.lodLevel === 1 || opts.lod === 1 ? 1 : 0;
  const wearable = createWearableObj(opts);
  if (opts.mode === 'wearable') {
    return wearable;
  }

  const pal = loadCavernColors(opts);
  const voxList = wearable.wearableParts.flatMap((p) => p.voxels);
  let x0 = Infinity, y0 = Infinity, z0 = Infinity;
  let x1 = -Infinity, y1 = -Infinity, z1 = -Infinity;
  for (const v of voxList) {
    if (v.x < x0) x0 = v.x;
    if (v.y < y0) y0 = v.y;
    if (v.z < z0) z0 = v.z;
    if (v.x > x1) x1 = v.x;
    if (v.y > y1) y1 = v.y;
    if (v.z > z1) z1 = v.z;
  }
  const grid = new VoxelCraftGrid(x1 - x0 + 3, y1 - y0 + 3, z1 - z0 + 3, {
    voxelSizeMeters: VOX,
    materialKeys: MAT_KEYS,
  });
  for (const v of voxList) {
    if (lodLevel >= 1 && (v.y & 1)) continue;
    grid.set(v.x - x0 + 1, v.y - y0 + 1, v.z - z0 + 1, v.color, MAT_KEYS.indexOf(v.material) + 1);
  }

  const handle = buildCraftAssetHandle(DROW_ID, grid, {
    lodLevel,
    id: DROW_ID,
    entryId: DROW_ID,
    slot: 'lower_outfit',
    hostSlot: 'lower_outfit',
    mountSlots: ['outer_bottom'],
    layer: 2,
    shellOffsetMeters: 0.024,
    clearanceM: 0.024,
    optTier: 'G-OPT12',
    materialId: 'silk',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VOX },
  });
  return {
    ...handle,
    wearable,
    grid,
    materialKeys: MAT_KEYS,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VOX },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: VOX },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
