/**
 * @file src/content/packs/wardrobe/wave9c_v2/c6_rc_hair_wavy_short.js
 * Wave-27F Hero Wearable v3 Hair: Short Tousled S-Wave Cut (c6_rc_hair_wavy_short).
 * Layered undulating fur-textured wave crown with sculpted brow curls and a brass temple clip.
 * Zero three imports. Lazy build export. Zero U+00B7/emoji.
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

const ENTRY_ID = 'c6_rc_hair_wavy_short';
const GRID_UNIT = 0.01;
const OFFSET_CLEARANCE = 0.012;
const MAT_LIST = Object.freeze(['fur', 'silk', 'brass']);
const MAT_INDEX = { fur: 1, silk: 2, brass: 3 };
const PRESERVE_REGIONS = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);
const VARIANT_MODES = Object.freeze(['hair.default', 'hair.under_hat', 'hair.under_helmet']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: ENTRY_ID,
  entryId: ENTRY_ID,
  label: 'Short Tousled S-Wave Cut',
  labelZh: 'Wavy Short',
  hostSlot: 'hair',
  slot: 'hair',
  mountSlot: 'hair',
  mountSlots: Object.freeze(['hair']),
  layer: 1,
  layerToken: 'L1',
  shellOffsetMeters: OFFSET_CLEARANCE,
  clearanceM: OFFSET_CLEARANCE,
  optTier: 'G-OPT1',
  hasSplitSkirt: false,
  hasDynamicCloth: false,
  voxelSizeMeters: GRID_UNIT,
  materialId: 'fur',
  rigSchema: 'voxel_v3_wearable',
  cageId: 'body_cage_8head_v1',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['head']),
  requiredSockets: Object.freeze(['head.crown']),
  coverageMask: Object.freeze([]),
  occludesBodyRegions: Object.freeze([]),
  preserveMask: PRESERVE_REGIONS,
  declaredOpenings: Object.freeze(['head', 'neck']),
  hairCoexistence: Object.freeze({
    supportedVariants: VARIANT_MODES,
    neverCulls: Object.freeze(['HEAD']),
  }),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/wardrobe/route_c_cloaks_hair_expressions/mastercraftPart2.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function buildChestnutShades(rawOpts) {
  const src = rawOpts?.dyePalette && typeof rawOpts.dyePalette === 'object' ? rawOpts.dyePalette : {};
  const core = normalizeHexNumber(src.primary, 0x563526);
  const crest = normalizeHexNumber(src.secondary, 0x8f5f47);
  const sheen = normalizeHexNumber(src.accent, 0xb07c5e);
  const clip = normalizeHexNumber(src.metal, 0xd8b25a);
  const waveTones = [
    scaleLinearHex(core, 0.55),
    scaleLinearHex(core, 0.67),
    scaleLinearHex(core, 0.79),
    scaleLinearHex(core, 0.90),
    core,
    scaleLinearHex(core, 1.14),
    scaleLinearHex(crest, 0.85),
    scaleLinearHex(crest, 0.94),
    crest,
    scaleLinearHex(crest, 1.09),
  ];
  const sheenTones = [scaleLinearHex(sheen, 0.86), sheen, scaleLinearHex(sheen, 1.12)];
  const clipTones = [scaleLinearHex(clip, 0.80), clip, scaleLinearHex(clip, 1.15)];
  return {
    primary: hexNumberToString(core),
    secondary: hexNumberToString(crest),
    accent: hexNumberToString(sheen),
    metal: hexNumberToString(clip),
    waveTones,
    sheenTones,
    clipTones,
  };
}

function hitsBodyClearance(px, py, pz) {
  if (py >= 144 && py <= 158 && px >= -6 && px <= 5 && pz >= -7 && pz <= 2) return true;
  if (py >= 116 && py <= 149 && px >= -19 && px <= 18 && pz >= -11 && pz <= 10) return true;
  if (py >= 156 && py <= 183) {
    const nx = (px + 0.5) / 10.9;
    const ny = (py - 170.0) / 14.3;
    const nz = (pz + 1.0) / 13.2;
    if (nx * nx + ny * ny + nz * nz <= 1.0) return true;
    if (py >= 156 && py <= 162 && px >= -6 && px <= 5 && pz >= 3 && pz <= 10) return true;
    if (py >= 165 && py <= 178 && px >= -10 && px <= 9 && pz >= -13 && pz <= 11) return true;
    if (py === 179 && px >= -8 && px <= 7 && pz >= -10 && pz <= 10) return true;
    if (py === 180 && px >= -7 && px <= 6 && pz >= -9 && pz <= 10) return true;
    if (py === 181 && px >= -5 && px <= 3 && pz >= -9 && pz <= 8) return true;
    if (py === 182 && px >= -4 && px <= 1 && pz >= -6 && pz <= 3) return true;
    if (py === 183 && px >= -1 && px <= 1 && pz >= -4 && pz <= 0) return true;
  }
  // Feline ear clearance envelope (y=173..188)
  if (py >= 173 && py <= 188 && pz >= -6 && pz <= 3) {
    const ax = Math.abs(px + 0.5);
    const inner = Math.max(1.5, (py <= 174 ? 1.5 : py <= 176 ? 2.5 : py <= 177 ? 3.5 : py <= 179 ? 4.5 : py <= 180 ? 5.5 : py <= 182 ? 6.5 : py === 183 ? 7.5 : py === 184 ? 8.5 : py === 185 ? 9.5 : py === 186 ? 10.5 : py === 187 ? 11.5 : 12.5) - 0.5);
    const outer = (py <= 179 ? 12.5 : py <= 184 ? 13.5 : 14.5);
    if (ax >= inner && ax <= outer) return true;
  }
  return false;
}

function sculptWaveCutVoxels(cfg) {
  const mode = VARIANT_MODES.includes(cfg.hairVariant) ? cfg.hairVariant : 'hair.default';
  const tucked = mode !== 'hair.default';
  const palette = buildChestnutShades(cfg);
  const cells = new Map();

  const stamp = (x, y, z, hex, matName) => {
    const xi = Math.round(x);
    const yi = Math.round(y);
    const zi = Math.round(z);
    if (yi < 148 || hitsBodyClearance(xi, yi, zi)) return;
    // Keep eyes, brows, nose, cheeks clear
    if (zi >= 5 && yi < 173 && Math.abs(xi + 0.5) <= 9.6) return;
    if (zi >= 8 && yi < 172 && Math.abs(xi + 0.5) <= 10.5) return;
    const bone = 'head';
    const region = 'HEAD';
    cells.set(`${xi},${yi},${zi}`, { x: xi, y: yi, z: zi, color: hex >>> 0, material: matName, bone, region });
  };

  const ox = -0.5;
  const oy = 170.0;
  const oz = -1.0;

  // Main tousled wave dome with 2-4cm block color quantization
  for (let y = 154; y <= (tucked ? 186 : 189); y += 1) {
    for (let z = -17; z <= 14; z += 1) {
      for (let x = -15; x <= 14; x += 1) {
        const dx = x - ox;
        const dy = y - oy;
        const dz = z - oz;
        const waveVal = Math.sin(dx * 0.42 + Math.sin(dz * 0.34) * 1.5) * Math.cos(dy * 0.24);
        const bulge = tucked ? 0.5 : 1.9;
        const amp = Math.max(-0.25, waveVal) * bulge;
        const rx = 14.4 + amp * 0.85;
        const ry = (tucked ? 16.0 : 18.2) + amp * 0.75;
        const rz = 16.6 + amp * 0.85;
        if ((dx / rx) ** 2 + (dy / ry) ** 2 + (dz / rz) ** 2 > 1.0) continue;

        // Open face and taper sideburns cleanly behind ears
        if (dz > 5.0 && dy < 3.6 - 0.02 * dx * dx) continue;
        if (Math.abs(dx) > 10.8 && dy < -3.0 && dz > -1.0 && dz < 5.0) continue;
        if (dy < -11.5 && dz < -2.0) continue;
        if (dy < -8.0 && dz >= -2.0) continue;

        const qx = Math.floor(dx / 2);
        const qy = Math.floor(dy / 2);
        const qz = Math.floor(dz / 2);
        const qSwirl = Math.sin(qx * 0.82 + Math.sin(qz * 0.65) * 1.1);
        const tone = clamp(0.45 + qSwirl * 0.32 + qy * 0.04, 0, 1);
        const isSilkCrest = waveVal > 0.62 && dy > 2;
        if (isSilkCrest) {
          const sIdx = clamp(Math.floor((dy / 16 + 0.5) * palette.sheenTones.length), 0, palette.sheenTones.length - 1);
          stamp(x, y, z, palette.sheenTones[sIdx], 'silk');
        } else {
          const wIdx = clamp(Math.floor(tone * (palette.waveTones.length - 0.01)), 0, palette.waveTones.length - 1);
          stamp(x, y, z, palette.waveTones[wIdx], 'fur');
        }
      }
    }
  }

  // Four sculpted S-wave brow locks sweeping organically across the forehead
  const ridges = [
    { startX: -7.5, swing: -2.0, drop: 7.2, rad: 2.0 },
    { startX: -2.0, swing: 2.2, drop: 6.4, rad: 2.2 },
    { startX: 3.5, swing: -2.1, drop: 7.0, rad: 2.1 },
    { startX: 8.0, swing: 1.7, drop: 8.2, rad: 1.9 },
  ];
  for (const r of ridges) {
    for (let u = 0; u <= 20; u += 1) {
      const f = u / 20;
      const wx = ox + r.startX + Math.sin(f * Math.PI * 1.65) * r.swing;
      const wy = 183.0 - f * r.drop;
      const wz = 4.0 + Math.sin(f * Math.PI * 0.68) * 8.0;
      const rad = Math.max(1.0, r.rad * (1.0 - f * 0.38));
      for (let ax = -2; ax <= 2; ax += 1) {
        for (let ay = -2; ay <= 2; ay += 1) {
          for (let az = -1; az <= 1; az += 1) {
            if (ax * ax + ay * ay + az * az <= rad * rad) {
              const col = ay > 0
                ? palette.sheenTones[clamp(Math.floor((1 - f) * 2.5), 0, 2)]
                : palette.waveTones[clamp(Math.floor((0.35 + (1 - f) * 0.45) * 9.5), 0, 9)];
              stamp(wx + ax, wy + ay, wz + az, col, ay > 0 ? 'silk' : 'fur');
            }
          }
        }
      }
    }
  }

  // Sculpted nape flip curls hugging the upper neck back
  for (let lane = -3; lane <= 3; lane += 1) {
    for (let k = 0; k <= 10; k += 1) {
      const t = k / 10;
      const nx = ox + lane * 2.7 + Math.sin(t * 2.5 + lane) * 0.6;
      const ny = 161.5 - t * 6.5;
      const nz = -12.6 - Math.sin(t * Math.PI * 0.7) * 2.2;
      for (let ex = -1; ex <= 1; ex += 1) {
        for (let ez = -1; ez <= 1; ez += 1) {
          if (ex * ex + ez * ez <= 1.2) {
            const cIdx = clamp(Math.floor((0.25 + (lane + 3) * 0.08 + t * 0.2) * 9.2), 0, 9);
            stamp(nx + ex, ny, nz + ez, palette.waveTones[cIdx], 'fur');
          }
        }
      }
    }
  }

  // Small brass barrette hair clip pinned visibly on the left temple wave
  for (let cx = -1; cx <= 1; cx += 1) {
    for (let cz = -2; cz <= 1; cz += 1) {
      stamp(-13.8 + cx * 0.4, 173.5, 1.5 + cz, palette.clipTones[Math.abs(cz) % 3], 'brass');
    }
  }

  return { voxels: [...cells.values()], palette, mode };
}

function packWearable(voxels) {
  const grouped = new Map();
  for (const vx of voxels) {
    if (!grouped.has(vx.bone)) grouped.set(vx.bone, []);
    grouped.get(vx.bone).push(vx);
  }
  const wearableParts = [];
  for (const b of ['head', 'neck']) {
    const arr = grouped.get(b);
    if (arr && arr.length) wearableParts.push({ bone: b, voxels: arr });
  }
  return {
    id: ENTRY_ID,
    name: ENTRY_ID,
    voxelSizeMeters: GRID_UNIT,
    hostSlot: 'hair',
    rigSchema: 'voxel_v3_wearable',
    cageId: 'body_cage_8head_v1',
    mountSlot: 'hair',
    layer: 1,
    occludesBodyRegions: [],
    wearableParts,
  };
}

function rasterizeGrid(voxels, lod) {
  let loX = 9999, loY = 9999, loZ = 9999;
  let hiX = -9999, hiY = -9999, hiZ = -9999;
  for (const vx of voxels) {
    if (vx.x < loX) loX = vx.x;
    if (vx.y < loY) loY = vx.y;
    if (vx.z < loZ) loZ = vx.z;
    if (vx.x > hiX) hiX = vx.x;
    if (vx.y > hiY) hiY = vx.y;
    if (vx.z > hiZ) hiZ = vx.z;
  }
  const factor = lod >= 1 ? 2 : 1;
  const g = new VoxelCraftGrid(
    Math.ceil((hiX - loX + 1) / factor) + 2,
    Math.ceil((hiY - loY + 1) / factor) + 2,
    Math.ceil((hiZ - loZ + 1) / factor) + 2,
    { voxelSizeMeters: GRID_UNIT * factor, materialKeys: MAT_LIST },
  );
  for (const vx of voxels) {
    g.set(
      Math.floor((vx.x - loX) / factor) + 1,
      Math.floor((vx.y - loY) / factor) + 1,
      Math.floor((vx.z - loZ) / factor) + 1,
      vx.color,
      MAT_INDEX[vx.material] || 1,
    );
  }
  return g;
}

export function build(options = {}) {
  const opts = options && typeof options === 'object' ? options : {};
  const { voxels, palette, mode } = sculptWaveCutVoxels(opts);
  const wearable = packWearable(voxels);
  if (opts.mode === 'wearable') return wearable;

  const lodLevel = opts.lodLevel >= 1 || opts.lod === 1 ? 1 : 0;
  const grid = rasterizeGrid(voxels, lodLevel);
  const handle = buildCraftAssetHandle(ENTRY_ID, grid, {
    lodLevel,
    id: ENTRY_ID,
    entryId: ENTRY_ID,
    slot: 'hair',
    hostSlot: 'hair',
    mountSlot: 'hair',
    mountSlots: ['hair'],
    layer: 1,
    shellOffsetMeters: OFFSET_CLEARANCE,
    clearanceM: OFFSET_CLEARANCE,
    optTier: 'G-OPT1',
    hairVariant: mode,
    materialId: 'fur',
    garmentMeta: { ...ASSET_ENTRY, hairVariant: mode, voxelSizeMeters: GRID_UNIT },
  });
  return {
    ...handle,
    stats: { ...handle.stats, drawBatches: handle.stats?.drawCalls ?? MAT_LIST.length },
    wearable,
    grid,
    materialKeys: MAT_LIST,
    dyePalette: palette,
    garmentMeta: { ...ASSET_ENTRY, hairVariant: mode, voxelSizeMeters: GRID_UNIT },
    meta: { ...ASSET_ENTRY, hairVariant: mode, voxelSizeMeters: GRID_UNIT },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
