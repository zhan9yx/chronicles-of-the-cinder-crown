/**
 * @file src/content/packs/wardrobe/wave9c_v2/c7_cloth_hair_wavy_flowing_locks.js
 * Hero Wearable v3 Hair: Asymmetric Cascading Wavy Flowing Locks.
 * Voluminous copper-bronze waves with soft fur/silk contrast, diagonal crown
 * ripples, woven linen headband, and eleven staggered S-wave cascading ringlets.
 * Zero three imports. Zero U+00B7. Zero emoji. Zero top-level build().
 */

import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
} from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import {
  normalizeHexNumber,
  hexNumberToString,
  scaleLinearHex,
} from '../../../../avatar/HumanoidBodyCage.js';

const MODULE_ID = 'c7_cloth_hair_wavy_flowing_locks';
const VOX_M = 0.01;
const MATERIAL_SET = Object.freeze(['fur', 'silk', 'fabric']);
const HAIR_STYLES = Object.freeze(['hair.default', 'hair.under_hat', 'hair.under_helmet']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: MODULE_ID,
  entryId: MODULE_ID,
  name: MODULE_ID,
  label: 'Wavy Flowing Cascade Locks',
  labelZh: '波浪流苏长卷发',
  hostSlot: 'hair',
  slot: 'hair',
  mountSlot: 'hair',
  mountSlots: Object.freeze(['hair']),
  rigSchema: 'voxel_v3_wearable',
  cageId: 'body_cage_8head_v1',
  layer: 1,
  layerToken: 'L1',
  voxelSizeMeters: VOX_M,
  materialId: 'fur',
  occludesBodyRegions: Object.freeze([]),
  requiredBones: Object.freeze(['head']),
  preserveMask: Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']),
  hairCoexistence: Object.freeze({
    supportedVariants: HAIR_STYLES,
    neverCulls: Object.freeze(['HEAD']),
  }),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent']),
  expectedConnectedComponents: 1,
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function mixHex24(u, v, ratio) {
  const f = Math.max(0, Math.min(1, ratio));
  const r = Math.round(((u >> 16) & 255) * (1 - f) + ((v >> 16) & 255) * f);
  const g = Math.round(((u >> 8) & 255) + (((v >> 8) & 255) - ((u >> 8) & 255)) * f);
  const b = Math.round((u & 255) * (1 - f) + (v & 255) * f);
  return (r << 16) | (g << 8) | b;
}

function buildCopperPalette(cfg) {
  const src = cfg?.dyePalette && typeof cfg.dyePalette === 'object' ? cfg.dyePalette : {};
  const deepBase = normalizeHexNumber(src.primary, 0x613829);
  const sunlitCrest = normalizeHexNumber(src.secondary, 0xd49663);
  const linenBand = normalizeHexNumber(src.accent, 0xc7baa2);

  const waveShades = [
    scaleLinearHex(deepBase, 0.45),
    scaleLinearHex(deepBase, 0.62),
    scaleLinearHex(deepBase, 0.80),
    deepBase,
    mixHex24(deepBase, sunlitCrest, 0.20),
    mixHex24(deepBase, sunlitCrest, 0.38),
    mixHex24(deepBase, sunlitCrest, 0.56),
    mixHex24(deepBase, sunlitCrest, 0.74),
    mixHex24(deepBase, sunlitCrest, 0.90),
    sunlitCrest,
  ];
  const bandShades = [
    scaleLinearHex(linenBand, 0.74),
    linenBand,
    mixHex24(linenBand, 0xe8dfd0, 0.50),
  ];

  return {
    primary: hexNumberToString(deepBase),
    secondary: hexNumberToString(sunlitCrest),
    accent: hexNumberToString(linenBand),
    waveShades,
    bandShades,
  };
}

function synthesizeWavyHair(opts) {
  const pal = buildCopperPalette(opts);
  const variant = HAIR_STYLES.includes(opts?.hairVariant) ? opts.hairVariant : 'hair.default';
  const pressed = variant !== 'hair.default';
  const cells = new Map();

  const plot = (x, y, z, color, material) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (iy < 135 || iy > 192) return;
    // Carve clean openings for feline ears
    if (iy >= 173 && iy <= 188 && iz >= -5 && iz <= 2 && ((ix >= -14 && ix <= -7) || (ix >= 5 && ix <= 13))) return;
    const bone = 'head';
    const region = 'HEAD';
    cells.set(`${ix},${iy},${iz}`, { x: ix, y: iy, z: iz, color, material, bone, region });
  };

  const sampleWaveColor = (x, y, z, shift = 0) => {
    const bx = Math.floor(x / 2);
    const by = Math.floor(y / 3);
    const ripple = Math.sin(bx * 0.95 + by * 0.85) * 0.16;
    const lift = Math.max(0, Math.min(1, (y - 120) / 62)) * 0.28;
    const idx = Math.floor(Math.max(0, Math.min(0.999, 0.30 + lift + ripple + shift)) * pal.waveShades.length);
    return pal.waveShades[idx];
  };

  const hX = -0.5;
  const hY = 171.0;
  const hZ = -1.0;

  // Voluminous undulating crown shell leaving face completely clear
  for (let y = 160; y <= (pressed ? 185 : 188); y += 1) {
    for (let z = -19; z <= 11; z += 1) {
      for (let x = -16; x <= 15; x += 1) {
        const dx = x - hX;
        const dy = y - hY;
        const dz = z - hZ;
        if ((dx / 11.4) ** 2 + (dy / 13.7) ** 2 + (dz / 13.9) ** 2 < 1.0) continue;
        if (y >= 175 && y <= 181 && (dx / 12.1) ** 2 + (dy / 14.1) ** 2 + (dz / 14.1) ** 2 < 1.0) continue;
        if (y >= 175 && y <= 181 && z >= 10 && Math.abs(dx) <= 8.0) continue;
        if (z === -13 && y >= 165 && y <= 178 && Math.abs(dx) <= 9.5) continue;

        const ripple = Math.sin(dx * 0.42 + dz * 0.30) * (pressed ? 0.25 : 0.9);
        const rx = 14.4 + ripple * 0.55;
        const ry = (pressed ? 14.6 : 16.4) + ripple * 0.35;
        const rz = 16.4 + ripple * 0.55;
        if ((dx / rx) ** 2 + (dy / ry) ** 2 + (dz / rz) ** 2 > 1.0) continue;

        const hairline = 173.4 + 0.04 * dx * dx;
        if (dz > 2.8 && y < hairline) continue;
        if (dz > 0.8 && y < 166.5 && Math.abs(dx) < 11.4) continue;

        const isBand = !pressed && Math.abs((y - 177.2) + dz * 0.18) < 1.05 && dz > -12;
        if (isBand) {
          const bi = ((Math.floor(x / 2) + Math.floor(z / 2)) & 1) ? 2 : 1;
          plot(x, y, z, pal.bandShades[bi], 'fabric');
        } else {
          const mat = ripple > 0.38 ? 'silk' : 'fur';
          const shift = ripple > 0.38 ? 0.24 : (dy < -3 ? -0.18 : 0);
          plot(x, y, z, sampleWaveColor(x, y, z, shift), mat);
        }
      }
    }
  }

  // Solid occiput shelf joining crown seamlessly to all eleven cascading locks
  for (let y = 160; y <= 169; y += 1) {
    for (let ox = -12; ox <= 12; ox += 1) {
      const zEnd = -16.8 + (Math.abs(ox) / 14) * 3.8;
      for (let z = -14; z >= Math.floor(zEnd); z -= 1) {
        plot(hX + ox, y, z, sampleWaveColor(hX + ox, y, z, -0.1), 'fur');
      }
    }
  }

  // Eleven staggered asymmetric S-wave / spiral locks flowing down the back
  const anchors = [-12.0, -9.6, -7.2, -4.8, -2.4, 0, 2.4, 4.8, 7.2, 9.6, 12.0];
  for (let i = 0; i < anchors.length; i += 1) {
    const baseOffX = anchors[i];
    const phase = i * 0.85;
    const dropLen = 36 + (i % 3) * 4.5 + (baseOffX < 0 ? 3.5 : 0);
    const totalSteps = 44;

    for (let step = 0; step <= totalSteps; step += 1) {
      const u = step / totalSteps;
      const swayX = hX + baseOffX * (1.0 - u * 0.08) + Math.sin(u * Math.PI * 3.4 + phase) * (1.6 + u * 0.7);
      const baseZ = -15.4 + (Math.abs(baseOffX) / 13.0) * 3.6;
      const swayZ = baseZ - u * 2.2 + Math.cos(u * Math.PI * 3.4 + phase) * 1.45;
      const wy = 164.0 - u * dropLen;
      const rad = Math.max(1.05, 2.55 * (1.0 - Math.pow(u, 2.0) * 0.56));

      for (let dx = -3; dx <= 3; dx += 1) {
        for (let dz = -3; dz <= 3; dz += 1) {
          if (dx * dx + dz * dz <= rad * rad) {
            const px = Math.round(swayX + dx);
            const py = Math.round(wy);
            const pz = Math.round(swayZ + dz);
            // Strictly clear hero back / shoulders
            if (py < 146 && pz > -12.0) continue;
            if (py >= 146 && py <= 157 && pz > -9.0 && Math.abs(px + 0.5) < 7.5) continue;

            const onCrest = dz <= -1 || Math.cos(u * Math.PI * 3.4 + phase) < -0.35;
            plot(px, py, pz, sampleWaveColor(px, py, pz, onCrest ? 0.22 : -0.12), onCrest ? 'silk' : 'fur');
          }
        }
      }
    }
  }

  return { voxels: [...cells.values()], palette: pal, variant };
}

function asWearable(voxels) {
  const perBone = new Map();
  for (const v of voxels) {
    if (!perBone.has(v.bone)) perBone.set(v.bone, []);
    perBone.get(v.bone).push(v);
  }
  return {
    id: MODULE_ID,
    name: MODULE_ID,
    voxelSizeMeters: VOX_M,
    hostSlot: 'hair',
    rigSchema: 'voxel_v3_wearable',
    cageId: 'body_cage_8head_v1',
    mountSlot: 'hair',
    layer: 1,
    occludesBodyRegions: [],
    wearableParts: [...perBone.entries()].map(([bone, list]) => ({ bone, voxels: list })),
  };
}

function buildCraftGrid(voxels, lodLevel) {
  let minX = Infinity;
  let minY = Infinity;
  let minZ = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  let maxZ = -Infinity;
  for (const v of voxels) {
    if (v.x < minX) minX = v.x;
    if (v.y < minY) minY = v.y;
    if (v.z < minZ) minZ = v.z;
    if (v.x > maxX) maxX = v.x;
    if (v.y > maxY) maxY = v.y;
    if (v.z > maxZ) maxZ = v.z;
  }
  const decimate = lodLevel >= 1 ? 2 : 1;
  const pad = 2;
  const grid = new VoxelCraftGrid(
    Math.ceil((maxX - minX + 1) / decimate) + pad * 2,
    Math.ceil((maxY - minY + 1) / decimate) + pad * 2,
    Math.ceil((maxZ - minZ + 1) / decimate) + pad * 2,
    { voxelSizeMeters: VOX_M * decimate, materialKeys: MATERIAL_SET }
  );
  for (const v of voxels) {
    grid.set(
      Math.floor((v.x - minX) / decimate) + pad,
      Math.floor((v.y - minY) / decimate) + pad,
      Math.floor((v.z - minZ) / decimate) + pad,
      v.color,
      v.material
    );
  }
  return grid;
}

export function buildVisual(options = {}) {
  const opts = options && typeof options === 'object' ? options : {};
  const result = synthesizeWavyHair(opts);
  const wearable = asWearable(result.voxels);
  if (opts.mode === 'wearable') return wearable;

  const lodLevel = opts.lodLevel >= 1 || opts.lod === 1 ? 1 : 0;
  const grid = buildCraftGrid(result.voxels, lodLevel);
  const handle = buildCraftAssetHandle(MODULE_ID, grid, {
    lodLevel: 0,
    id: MODULE_ID,
    entryId: MODULE_ID,
    slot: 'hair',
    hostSlot: 'hair',
    mountSlots: ['hair'],
    layer: 1,
    materialId: 'fur',
    hairVariant: result.variant,
    garmentMeta: { ...ASSET_ENTRY, hairVariant: result.variant },
  });

  const meta = { ...ASSET_ENTRY, hairVariant: result.variant };
  return {
    ...handle,
    stats: { ...handle.stats, drawBatches: handle.stats.drawCalls },
    wearable,
    grid,
    materialKeys: MATERIAL_SET,
    dyePalette: {
      primary: result.palette.primary,
      secondary: result.palette.secondary,
      accent: result.palette.accent,
    },
    garmentMeta: meta,
    meta,
  };
}

export const build = buildVisual;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
