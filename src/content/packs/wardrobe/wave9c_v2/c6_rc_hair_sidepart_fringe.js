/**
 * @file src/content/packs/wardrobe/wave9c_v2/c6_rc_hair_sidepart_fringe.js
 * Wave-27F Hero Wearable v3 Hair: Asymmetric 7:3 Side-Parted Short Fringe (c6_rc_hair_sidepart_fringe).
 * Layered charcoal-graphite short cut with sweeping diagonal fringe and brass bar clip.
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

const ASSET_ID = 'c6_rc_hair_sidepart_fringe';
const SCALE_M = 0.01;
const MAT_NAMES = Object.freeze(['fur', 'brass', 'silk']);
const MASK_KEEP = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);
const HAIR_VAR = Object.freeze(['hair.default', 'hair.under_hat', 'hair.under_helmet']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: ASSET_ID,
  entryId: ASSET_ID,
  label: 'Side-Parted Asymmetric Fringe',
  labelZh: '三七分斜刘海短发',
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
  voxelSizeMeters: SCALE_M,
  materialId: 'fur',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['head', 'neck']),
  requiredSockets: Object.freeze(['head.crown']),
  coverageMask: Object.freeze([]),
  occludesBodyRegions: Object.freeze([]),
  preserveMask: MASK_KEEP,
  declaredOpenings: Object.freeze(['head', 'neck']),
  hairCoexistence: Object.freeze({
    supportedVariants: HAIR_VAR,
    neverCulls: Object.freeze(['HEAD']),
  }),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/wardrobe/route_c_cloaks_hair_expressions/mastercraftPart2.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function createGraphiteSwatches(override) {
  const src = override && typeof override === 'object' ? override : {};
  const core = normalizeHexNumber(src.primary, 0x2f2b33);
  const silverTip = normalizeHexNumber(src.secondary, 0x625d69);
  const trim = normalizeHexNumber(src.accent, 0x7d3a3f);
  const clip = normalizeHexNumber(src.metal, 0xcda456);
  const tones = [
    scaleLinearHex(core, 0.58),
    scaleLinearHex(core, 0.70),
    scaleLinearHex(core, 0.84),
    core,
    scaleLinearHex(core, 1.14),
    scaleLinearHex(core, 1.28),
    scaleLinearHex(silverTip, 0.76),
    scaleLinearHex(silverTip, 0.88),
    silverTip,
    scaleLinearHex(silverTip, 1.12),
    scaleLinearHex(silverTip, 1.24),
    scaleLinearHex(silverTip, 1.38),
  ];
  return {
    primary: hexNumberToString(core),
    secondary: hexNumberToString(silverTip),
    accent: hexNumberToString(trim),
    metal: hexNumberToString(clip),
    tones,
    trimTones: [scaleLinearHex(trim, 0.76), trim, scaleLinearHex(trim, 1.22)],
    clipTones: [scaleLinearHex(clip, 0.78), clip, scaleLinearHex(clip, 1.22)],
  };
}

function insideBodyMask(x, y, z) {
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
  return false;
}

function packKey(x, y, z) {
  return ((x + 64) & 0xff) | (((y + 0) & 0x1ff) << 8) | (((z + 64) & 0xff) << 17);
}

function computeShade(sw, x, y, z, boost) {
  const bx = Math.floor(x / 2);
  const by = Math.floor(y / 2);
  const bz = Math.floor(z / 2);
  const texture = Math.sin(bx * 1.1 - bz * 0.7) * 0.14 + Math.cos(by * 0.9 + bx * 0.4) * 0.10;
  const v = clamp((y - 160) / 27 + texture + boost, 0, 1);
  return sw.tones[Math.min(sw.tones.length - 1, Math.floor(v * sw.tones.length))];
}

function generateSidepartVoxels(sw, flatMode) {
  const bucket = new Map();
  const emit = (x, y, z, color, material) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (iy < 0 || insideBodyMask(ix, iy, iz)) return;
    bucket.set(packKey(ix, iy, iz), { x: ix, y: iy, z: iz, color, material, bone: 'head', region: 'HEAD' });
  };

  const hx = -0.5;
  const hy = 171.2;
  const hz = -1.0;
  const partX = -4.2;

  // Asymmetric 7:3 dome higher on the heavy (+X) right side, sleek on light (-X) side
  for (let y = 158; y <= 188; y += 1) {
    for (let z = -18; z <= 14; z += 1) {
      for (let x = -15; x <= 15; x += 1) {
        const dx = x - hx;
        const dy = y - hy;
        const dz = z - hz;
        const inner = (dx / 10.6) ** 2 + (dy / 13.0) ** 2 + (dz / 13.0) ** 2;
        const heavyLift = dx > partX ? clamp((dx - partX) / 10.0, 0, 1) * (flatMode ? 0.6 : 2.1) : 0;
        const partValley = Math.abs(dx - partX) < 1.2 && dy > 7 ? 0.95 : 0;
        const tuftBump = (dz < -6 && !flatMode) ? 0.55 * Math.sin(y * 0.85 + x * 0.5) : 0;
        const rxOut = 13.9 + (dx > 0 ? 0.9 : -0.2) + tuftBump * 0.4;
        const ryOut = 15.3 + heavyLift - partValley;
        const rzOut = 15.4 + (dz < 0 ? 0.8 : 0) + tuftBump * 0.6;
        const outer = (dx / rxOut) ** 2 + (dy / ryOut) ** 2 + (dz / rzOut) ** 2;
        if (inner < 0.96 || outer > 1.0) continue;

        // Taper nape neatly above collar
        if (y < 161 && dz > -7) continue;
        // Tuck light side (-X) above left ear for crisp asymmetric ear reveal
        if (x < -10.5 && y < 173 && y > 165 && z > -2 && z < 4) continue;
        // Keep eyes/nose/mouth fully open below diagonal brow line
        if (dz > 0.8 && y < 176.2 - dx * 0.16) continue;

        const b = dx > partX ? 0.08 : -0.06;
        emit(x, y, z, computeShade(sw, x, y, z, b), 'fur');
      }
    }
  }

  // Sculpted nape feather tufts curving down back of skull
  for (let t = -4; t <= 4; t += 1) {
    const baseAngle = t * 0.24;
    const len = 6 + (4 - Math.abs(t)) * 1.1;
    for (let s = 0; s <= 12; s += 1) {
      const f = s / 12;
      const fx = hx + Math.sin(baseAngle) * 10.6;
      const fz = hz - Math.cos(baseAngle) * (13.4 + Math.sin(f * Math.PI) * 1.2) + f * 1.8;
      const fy = 165.0 - f * len;
      emit(fx, fy, fz, computeShade(sw, fx, fy, fz, f * 0.14 - 0.1), 'fur');
      emit(fx + (t < 0 ? -1 : 1), fy, fz, computeShade(sw, fx, fy, fz, -0.05), 'fur');
    }
  }

  // Sweeping diagonal 7:3 fringe blade arching from left part across right brow
  for (let i = 0; i <= 36; i += 1) {
    const u = i / 36;
    const fx = hx + (-4.0 + u * 15.2);
    const fy = 179.6 - u * 6.8 + Math.sin(u * Math.PI) * 1.0;
    const fz = 11.4 - Math.max(0, u - 0.48) * 9.5;
    const halfH = 1.9 - (u ** 1.8) * 0.85;
    const hCeil = Math.ceil(halfH);
    for (let oy = -hCeil; oy <= hCeil; oy += 1) {
      for (let oz = -1; oz <= 1; oz += 1) {
        const col = computeShade(sw, fx, fy + oy, fz + oz, oy > 0 ? 0.18 : 0.04);
        emit(fx, fy + oy, fz + oz, col, 'fur');
      }
    }
  }

  // Sleek sideburn wisps anchored on the right (heavy) cheek side
  for (let s = 0; s <= 16; s += 1) {
    const f = s / 16;
    const sx = hx + 11.4 - f * 0.8;
    const sy = 173.0 - f * 10.5;
    const sz = 4.0 + f * 2.4;
    emit(sx, sy, sz, computeShade(sw, sx, sy, sz, f * 0.12), 'fur');
    emit(sx + 1, sy, sz, sw.tones[3], 'fur');
    if (s <= 12) emit(sx, sy, sz - 1, sw.tones[2], 'fur');
  }

  // Minimalist matte-brass bar clip pinning the light (-X) temple side
  for (let c = 0; c <= 6; c += 1) {
    const cx = -13.0;
    const cy = 175.0;
    const cz = -2.0 + c * 0.85;
    emit(cx, cy, cz, sw.clipTones[c % 3], 'brass');
    emit(cx, cy + 1, cz, sw.clipTones[(c + 1) % 3], 'brass');
    emit(cx + 1, cy, cz, sw.clipTones[0], 'brass');
    emit(cx + 1, cy + 1, cz, sw.clipTones[1], 'brass');
  }
  // Subtle muted burgundy silk ribbon accent tucked beside the clip
  for (let r = 0; r <= 4; r += 1) {
    emit(-13.0, 176.5, -1.8 + r * 0.85, sw.trimTones[r % 3], 'silk');
    emit(-12.0, 176.5, -1.8 + r * 0.85, sw.trimTones[(r + 1) % 3], 'silk');
  }

  return Array.from(bucket.values());
}

function buildVoxelGrid(voxels) {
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
  const g = new VoxelCraftGrid(maxX - minX + 5, maxY - minY + 5, maxZ - minZ + 5, {
    voxelSizeMeters: SCALE_M,
    materialKeys: MAT_NAMES,
  });
  for (const v of voxels) {
    g.set(v.x - minX + 2, v.y - minY + 2, v.z - minZ + 2, v.color, MAT_NAMES.indexOf(v.material) + 1);
  }
  return g;
}

export function buildVisual(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const hairVariant = HAIR_VAR.includes(o.hairVariant) ? o.hairVariant : 'hair.default';
  const sw = createGraphiteSwatches(o.dyePalette);
  const voxels = generateSidepartVoxels(sw, hairVariant !== 'hair.default');
  const wearable = {
    id: ASSET_ID,
    name: ASSET_ID,
    voxelSizeMeters: SCALE_M,
    hostSlot: 'hair',
    rigSchema: 'voxel_v3_wearable',
    cageId: 'body_cage_8head_v1',
    mountSlot: 'hair',
    layer: 1,
    occludesBodyRegions: [],
    wearableParts: [{ bone: 'head', voxels }],
  };

  if (o.mode === 'wearable') return wearable;

  const lodLevel = Number(o.lodLevel ?? o.lod ?? 0) >= 1 ? 1 : 0;
  const grid = buildVoxelGrid(voxels);
  const handle = buildCraftAssetHandle(ASSET_ID, grid, {
    lodLevel,
    id: ASSET_ID,
    entryId: ASSET_ID,
    slot: 'hair',
    hostSlot: 'hair',
    mountSlots: ['hair'],
    layer: 1,
    shellOffsetMeters: 0.01,
    clearanceM: 0.01,
    optTier: 'G-OPT1',
    hairVariant,
    materialId: 'fur',
    garmentMeta: { ...ASSET_ENTRY, hairVariant, voxelSizeMeters: SCALE_M },
  });
  const matBatches = new Set(voxels.map((v) => v.material)).size;
  const m = { ...ASSET_ENTRY, hairVariant, voxelSizeMeters: SCALE_M };
  return {
    ...handle,
    stats: { ...handle.stats, drawBatches: matBatches },
    wearable,
    grid,
    materialKeys: MAT_NAMES,
    dyePalette: sw,
    garmentMeta: m,
    meta: m,
  };
}

export const build = buildVisual;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
