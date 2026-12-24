/**
 * @file src/content/packs/wardrobe/wave17a_v2/c11_wda_horc_ironthorn_wind_hood.js
 * Wave-27C Hero Wearable v3 Headwear Hat (L3): Half-Orc Ironthorn Frontier Storm-Guard Wind Hood.
 * Deep pointed rear storm hood with shaggy fur visor trim, flared shoulder cowl mantle,
 * forged iron chin-guard bar, and ironthorn ridge studs.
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

const HOOD_ID = 'c11_wda_horc_ironthorn_wind_hood';
const VOXEL_M = 0.01;
const MAT_PALETTE = Object.freeze(['fabric', 'fur', 'iron', 'brass']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: HOOD_ID,
  entryId: HOOD_ID,
  label: 'Ironthorn Frontier Storm-Guard Wind Hood',
  labelZh: '铁荆巡山风帽',
  hostSlot: 'headwear_hat',
  slot: 'headwear_hat',
  mountSlots: Object.freeze(['hat']),
  layer: 3,
  layerToken: 'L3',
  shellOffsetMeters: 0.025,
  clearanceM: 0.025,
  optTier: 'G-OPT1',
  hasSplitSkirt: false,
  hasDynamicCloth: false,
  voxelSizeMeters: VOXEL_M,
  materialId: 'fabric',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['head', 'neck', 'chest']),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze([]),
  preserveMask: Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']),
  declaredOpenings: Object.freeze(['head_socket', 'face_opening']),
  hairCoexistence: Object.freeze({ supportedVariants: Object.freeze(['hair.under_hat']) }),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/wardrobe/civilian_wardrobe_17race_a/mastercraftPart2.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function resolvePalette(opts) {
  const s = opts?.dyePalette && typeof opts.dyePalette === 'object' ? opts.dyePalette : {};
  const wool = normalizeHexNumber(s.primary, 0x3a403d);
  const trim = normalizeHexNumber(s.secondary, 0x565e59);
  const fur = normalizeHexNumber(s.accent, 0xb9b09f);
  const iron = normalizeHexNumber(s.metal, 0x2d3238);
  const brass = normalizeHexNumber(s.brass, 0xba8e45);
  return {
    primary: hexNumberToString(wool),
    secondary: hexNumberToString(trim),
    accent: hexNumberToString(fur),
    metal: hexNumberToString(iron),
    raw: {
      wool,
      woolDark: scaleLinearHex(wool, 0.72),
      woolMid: scaleLinearHex(wool, 0.88),
      woolHi: scaleLinearHex(wool, 1.15),
      trim,
      fur,
      furDark: scaleLinearHex(fur, 0.76),
      furHi: scaleLinearHex(fur, 1.14),
      iron,
      ironHi: scaleLinearHex(iron, 1.32),
      brass,
    },
  };
}

function hashTone(x, y, z) {
  const n = Math.sin(x * 12.9898 + y * 78.233 + z * 37.719) * 43758.5453;
  return n - Math.floor(n);
}

function shadeHex(baseHex, factor) {
  const r = Math.max(0, Math.min(255, Math.round(((baseHex >> 16) & 255) * factor)));
  const g = Math.max(0, Math.min(255, Math.round(((baseHex >> 8) & 255) * factor)));
  const b = Math.max(0, Math.min(255, Math.round((baseHex & 255) * factor)));
  return (r << 16) | (g << 8) | b;
}

class StormVoxelShelf {
  constructor() {
    this.map = new Map();
  }

  stamp(x, y, z, color, material, bone, region) {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (iy < 0) return;
    const key = `${ix},${iy},${iz}`;
    this.map.set(key, { x: ix, y: iy, z: iz, color: color & 0xffffff, material, bone: 'head', region: 'HEAD' });
  }

  toBoneParts() {
    const buckets = new Map();
    for (const v of this.map.values()) {
      if (!buckets.has(v.bone)) buckets.set(v.bone, []);
      buckets.get(v.bone).push(v);
    }
    return [...buckets.entries()].map(([bone, voxels]) => ({ bone, voxels }));
  }

  all() {
    return [...this.map.values()];
  }
}

function generateWindHoodVoxels(opts) {
  const pal = resolvePalette(opts);
  const c = pal.raw;
  const shelf = new StormVoxelShelf();
  const cx = -0.5;
  const cz = -1.0;

  // Lower shoulder cowl mantle flaring cleanly outside neck/shoulder slope (y = 147..157)
  for (let y = 147; y <= 157; y += 1) {
    const t = (157 - y) / 10;
    const outerRx = 11.4 + t * 8.2;
    const outerRz = 10.6 + t * 4.8;
    const innerRx = outerRx - 2.4;
    const innerRz = outerRz - 2.4;
    const bone = y <= 149 ? 'chest' : 'neck';
    const region = y <= 149 ? 'CHEST' : 'NECK';

    for (let z = Math.floor(cz - outerRz - 1); z <= Math.ceil(cz + outerRz + 1); z += 1) {
      for (let x = Math.floor(cx - outerRx - 1); x <= Math.ceil(cx + outerRx + 1); x += 1) {
        const dx = x - cx;
        const dz = z - cz;
        const qO = (dx / outerRx) ** 2 + (dz / outerRz) ** 2;
        if (qO > 1.0) continue;
        const qI = (dx / innerRx) ** 2 + (dz / innerRz) ** 2;
        if (qI < 1.0) continue;

        // Avoid jaw protrusion in front at y=156..157
        if (y >= 156 && dz > 4.0 && Math.abs(dx) < 6.0) continue;

        const n = hashTone(x, y, z);
        if (y <= 148) {
          const isStud = y === 148 && Math.abs((Math.round(Math.atan2(dz, dx) * 10)) % 4) === 0;
          const col = isStud ? c.brass : shadeHex(c.iron, 0.9 + n * 0.2);
          shelf.stamp(x, y, z, col, isStud ? 'brass' : 'iron', bone, region);
        } else if (y === 149) {
          shelf.stamp(x, y, z, shadeHex(c.trim, 0.92 + n * 0.16), 'fabric', bone, region);
        } else {
          const base = dz < -3.0 ? c.woolDark : (n > 0.65 ? c.woolMid : c.wool);
          shelf.stamp(x, y, z, shadeHex(base, 0.92 + n * 0.16), 'fabric', bone, region);
        }
      }
    }
  }

  // Deep pointed rear storm hood shell (y = 158..189) clearing HeroBody head completely
  for (let y = 158; y <= 189; y += 1) {
    const u = (y - 158) / 31;
    const dome = u < 0.56 ? 1.0 : Math.sqrt(Math.max(0.08, 1.0 - ((u - 0.56) / 0.44) ** 2));
    const backSweep = -Math.pow(u, 1.5) * 7.5;
    const outerRx = 13.8 * (u < 0.56 ? 1.0 : Math.max(0.28, dome));
    const outerRz = 15.2 * (u < 0.56 ? 1.0 : Math.max(0.32, dome));
    const isApex = y >= 187;
    const innerRx = isApex ? 0 : Math.max(11.3, outerRx - 2.3);
    const innerRz = isApex ? 0 : Math.max(13.1, outerRz - 2.3);

    for (let z = Math.floor(cz + backSweep - outerRz - 1); z <= Math.ceil(cz + backSweep + outerRz + 1); z += 1) {
      for (let x = Math.floor(cx - outerRx - 1); x <= Math.ceil(cx + outerRx + 1); x += 1) {
        const dx = x - cx;
        const dz = z - (cz + backSweep);
        const qO = (dx / outerRx) ** 2 + (dz / outerRz) ** 2;
        if (qO > 1.0) continue;

        if (!isApex) {
          const qI = ((x - cx) / innerRx) ** 2 + ((z - cz) / innerRz) ** 2;
          if (y <= 183 && qI < 1.0) continue;
          const qShellI = (dx / Math.max(1.5, outerRx - 2.4)) ** 2 + (dz / Math.max(1.5, outerRz - 2.4)) ** 2;
          if (y > 183 && qShellI < 1.0) continue;
        }

        // Open front visor face aperture exposing eyes/nose/mouth (y = 159..176)
        const visorTop = 176.5 - (Math.abs(dx) / 8.5) ** 2 * 3.0;
        if (dz > 5.0 && y <= visorTop && Math.abs(dx) < 8.2) continue;
        // Open lateral ear slits so feline ears pass cleanly without bind clipping
        if (y >= 172 && y <= 189 && z >= -6 && z <= 3 && Math.abs(x + 0.5) >= 8) continue;

        const n = hashTone(x, y, z);
        const isFurEdge = dz > 4.2 && y <= visorTop + 2.0 && (Math.abs(dx) >= 6.8 || y >= visorTop - 1.2);
        const isSpineSeam = Math.abs(dx) <= 0.9 && dz < -4.0 && y >= 162;

        if (isFurEdge) {
          const fcol = n > 0.58 ? c.furHi : (n < 0.25 ? c.furDark : c.fur);
          shelf.stamp(x, y, z, shadeHex(fcol, 0.93 + n * 0.14), 'fur', 'head', 'HEAD');
        } else if (isSpineSeam) {
          const isThorn = (y % 6 === 0) && dz < -8.0;
          shelf.stamp(
            x,
            y,
            z,
            shadeHex(isThorn ? c.ironHi : c.trim, 0.94 + n * 0.12),
            isThorn ? 'iron' : 'fabric',
            'head',
            'HEAD'
          );
        } else {
          const wcol = dz < -5.0 ? c.woolDark : (y >= 182 ? c.woolHi : c.wool);
          shelf.stamp(x, y, z, shadeHex(wcol, 0.91 + n * 0.17), 'fabric', 'head', 'HEAD');
        }
      }
    }
  }

  // Ironthorn dorsal spine spikes along rear hood ridge
  const spikeRows = [
    { y: 168, z: -16, len: 2 },
    { y: 175, z: -17, len: 2 },
    { y: 182, z: -16, len: 3 },
    { y: 188, z: -12, len: 2 },
  ];
  for (const sp of spikeRows) {
    for (let k = 0; k < sp.len; k += 1) {
      const col = k === sp.len - 1 ? c.brass : c.ironHi;
      shelf.stamp(cx, sp.y + Math.floor(k / 2), sp.z - k, col, k === sp.len - 1 ? 'brass' : 'iron', 'head', 'HEAD');
    }
  }

  // Front forged-iron wind-guard chin strap bar anchoring both cowl cheeks (y = 155..157)
  for (let dx = -10; dx <= 10; dx += 1) {
    const zCurve = Math.round(11.0 - (Math.abs(dx) / 10) ** 2 * 3.0);
    const isClasp = Math.abs(dx) <= 2;
    const isRivet = Math.abs(dx) === 2 || Math.abs(dx) === 6;
    const mat = isRivet ? 'brass' : 'iron';
    const col = isRivet ? c.brass : (isClasp ? c.ironHi : c.iron);
    shelf.stamp(cx + dx, 156, zCurve, shadeHex(col, 0.95 + hashTone(dx, 156, zCurve) * 0.1), mat, 'neck', 'NECK');
    if (isClasp) {
      shelf.stamp(cx + dx, 155, zCurve, col, mat, 'neck', 'NECK');
      shelf.stamp(cx + dx, 157, zCurve, col, mat, 'neck', 'NECK');
    }
  }

  // Side cheek ironthorn buckles anchoring strap to hood wall
  for (const sgn of [-1, 1]) {
    const bx = cx + sgn * 10;
    for (let y = 155; y <= 159; y += 1) {
      shelf.stamp(bx, y, 7, y === 157 ? c.brass : c.iron, y === 157 ? 'brass' : 'iron', 'neck', 'NECK');
      shelf.stamp(bx + sgn, y, 6, c.ironHi, 'iron', 'neck', 'NECK');
    }
  }

  // Pointed rear storm hood tail tip (y = 186 -> 178)
  for (let step = 0; step <= 8; step += 1) {
    const tz = -8.0 - step * 1.4;
    const ty = 187.5 - step * 1.0;
    const rad = Math.max(0.9, 3.0 - step * 0.28);
    for (let dx = -Math.ceil(rad); dx <= Math.ceil(rad); dx += 1) {
      for (let dy = -1; dy <= 1; dy += 1) {
        if (Math.hypot(dx, dy) > rad) continue;
        const isTip = step >= 7;
        shelf.stamp(
          cx + dx,
          ty + dy,
          tz,
          isTip ? c.iron : shadeHex(c.woolDark, 0.92 + hashTone(dx, ty, tz) * 0.15),
          isTip ? 'iron' : 'fabric',
          'head',
          'HEAD'
        );
      }
    }
  }

  return { pal, shelf };
}

function buildWearableObject(shelf) {
  return {
    id: HOOD_ID,
    name: ASSET_ENTRY.label,
    voxelSizeMeters: VOXEL_M,
    hostSlot: 'headwear_hat',
    rigSchema: 'voxel_v3_wearable',
    cageId: 'body_cage_8head_v1',
    mountSlot: 'hat',
    layer: 3,
    occludesBodyRegions: [],
    wearableParts: shelf.toBoneParts(),
  };
}

function fillCraftGrid(voxels, lodLevel) {
  const matIdx = new Map();
  MAT_PALETTE.forEach((m, i) => matIdx.set(m, i + 1));

  let source = voxels;
  if (lodLevel >= 1) {
    const buckets = new Map();
    for (const v of voxels) {
      const bx = Math.floor(v.x / 2);
      const by = Math.floor(v.y / 2);
      const bz = Math.floor(v.z / 2);
      const k = `${bx},${by},${bz}`;
      if (!buckets.has(k)) buckets.set(k, { x: bx, y: by, z: bz, color: v.color, material: v.material });
    }
    source = [...buckets.values()];
  }

  let minX = Infinity, maxX = -Infinity;
  let minY = Infinity, maxY = -Infinity;
  let minZ = Infinity, maxZ = -Infinity;
  for (const v of source) {
    if (v.x < minX) minX = v.x;
    if (v.x > maxX) maxX = v.x;
    if (v.y < minY) minY = v.y;
    if (v.y > maxY) maxY = v.y;
    if (v.z < minZ) minZ = v.z;
    if (v.z > maxZ) maxZ = v.z;
  }

  const pad = 2;
  const gx = Math.max(4, maxX - minX + 1 + pad * 2);
  const gy = Math.max(4, maxY - minY + 1 + pad * 2);
  const gz = Math.max(4, maxZ - minZ + 1 + pad * 2);
  const grid = new VoxelCraftGrid(gx, gy, gz, {
    voxelSizeMeters: lodLevel >= 1 ? VOXEL_M * 2 : VOXEL_M,
    materialKeys: MAT_PALETTE,
  });

  for (const v of source) {
    grid.set(v.x - minX + pad, v.y - minY + pad, v.z - minZ + pad, v.color, matIdx.get(v.material) || 1);
  }
  return grid;
}

export function buildVisual(options = {}) {
  const cfg = options && typeof options === 'object' ? options : {};
  const { pal, shelf } = generateWindHoodVoxels(cfg);
  const wearable = buildWearableObject(shelf);
  if (cfg.mode === 'wearable') return wearable;

  const lodLevel = cfg.lodLevel >= 1 || cfg.lod >= 1 ? 1 : 0;
  const grid = fillCraftGrid(shelf.all(), lodLevel);
  const handle = buildCraftAssetHandle(HOOD_ID, grid, {
    lodLevel: 0,
    id: HOOD_ID,
    entryId: HOOD_ID,
    slot: 'headwear_hat',
    hostSlot: 'headwear_hat',
    mountSlots: ['hat'],
    layer: 3,
    shellOffsetMeters: 0.025,
    clearanceM: 0.025,
    optTier: 'G-OPT1',
    materialId: 'fabric',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VOXEL_M },
  });

  return {
    ...handle,
    wearable,
    grid,
    materialKeys: MAT_PALETTE,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VOXEL_M },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: VOXEL_M },
  };
}

export const build = buildVisual;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
