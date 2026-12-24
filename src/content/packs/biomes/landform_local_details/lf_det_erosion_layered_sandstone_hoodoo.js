/**
 * @file src/content/packs/biomes/landform_local_details/lf_det_erosion_layered_sandstone_hoodoo.js
 * Wave BLD-LANDFORM-DETAIL-42 (Slice L03)
 * lf_det_erosion_layered_sandstone_hoodoo - 层理红砂岩风蚀石柱
 * True-scale local geological formation at voxelSizeMeters = 0.0625 (16 voxels = 1.0 m).
 * Cross-bedded red/ochre sandstone hoodoo pedestal with wider cantilevered caprock,
 * deeply wind-carved neck, secondary side buttress, and grounded talus collar.
 * Strictly dry-shell: zero water, zero floating voxels.
 */

import {
  MASTER,
  finish,
  grid,
} from '../../../../core/VoxelV3SurfaceCraft.js';

export const id = 'lf_det_erosion_layered_sandstone_hoodoo';
export const name = 'Layered Sandstone Hoodoo';
export const nameZh = '层理红砂岩风蚀石柱';
export const category = 'biome_wonder';
export const subGroup = 'erosion';
export const landformFamily = 'erosion';
export const voxelSizeMeters = 0.0625;
export const dryShell = true;
export const fluidContainers = Object.freeze([]);
export const fluidSources = Object.freeze([]);

const VS = voxelSizeMeters;
const DIM_X = 76;
const DIM_Y = 86;
const DIM_Z = 72;
const CX = 38;
const CZ = 36;

const STRATA = Object.freeze([
  0x8e3e29,
  0xb25432,
  0xc9703c,
  0xd69458,
  0xa3492c,
  0xe0ba82,
  0x6b3222,
  0xc46838,
  0xd1884d,
  0x7e3726,
]);

function hash3(x, y, z, seed = 31) {
  let h = (
    Math.imul(x | 0, 374761393) +
    Math.imul(y | 0, 668265263) +
    Math.imul(z | 0, 2147483647) +
    Math.imul(seed | 0, 1442695041)
  ) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

function strataColor(x, y, z, darken = 1.0) {
  const crossBed = Math.sin(x * 0.11 + z * 0.07) * 1.8 + Math.cos(x * 0.21 - z * 0.15) * 0.8;
  const bandCoord = Math.floor((y + crossBed) / 2.6);
  const idx = ((bandCoord % STRATA.length) + STRATA.length) % STRATA.length;
  const base = STRATA[idx];
  const grain = 0.92 + hash3(Math.floor(x / 2), y, Math.floor(z / 2), 17) * 0.16;
  const f = grain * darken;
  const r = clamp(Math.round(((base >> 16) & 255) * f), 0, 255);
  const g = clamp(Math.round(((base >> 8) & 255) * f), 0, 255);
  const b = clamp(Math.round((base & 255) * f), 0, 255);
  return (r << 16) | (g << 8) | b;
}

function hoodooRadius(y) {
  // Grounded flared plinth -> ribbed lower shaft -> deeply wind-carved neck -> wide caprock
  if (y <= 10) {
    return 24 - y * 0.78;
  }
  if (y <= 36) {
    const t = (y - 10) / 26;
    const rib = Math.sin(y * 0.58) * 1.45 + Math.cos(y * 0.29) * 0.85;
    return 16.2 - t * 6.0 + rib;
  }
  if (y <= 53) {
    const t = (y - 36) / 17;
    const pinch = Math.sin(t * Math.PI) * 3.1;
    const rib = Math.sin(y * 0.72) * 0.75;
    return 10.2 - pinch + rib;
  }
  if (y <= 76) {
    const t = (y - 53) / 23;
    if (t < 0.25) {
      return 10.5 + (t / 0.25) * 9.8;
    }
    if (t < 0.78) {
      return 20.3 - ((t - 0.25) / 0.53) * 2.1 + Math.sin(y * 0.65) * 0.9;
    }
    return 18.2 * (1 - ((t - 0.78) / 0.22) * 0.55);
  }
  return 0;
}

function buildMainHoodoo(g) {
  for (let y = 0; y <= 76; y++) {
    const baseR = hoodooRadius(y);
    if (baseR <= 0.5) continue;

    // Slight windward offset on caprock and subtle lean
    const offX = y > 52 ? Math.sin(((y - 52) / 24) * Math.PI * 0.5) * 2.2 : Math.sin(y * 0.06) * 0.8;
    const offZ = y > 52 ? -1.1 : Math.cos(y * 0.05) * 0.6;
    const rxBase = baseR * (y > 52 ? 1.08 : 1.02);
    const rzBase = baseR * (y > 52 ? 0.94 : 0.96);

    // Recessed soft siltstone bands
    const isSoftBand = y > 12 && y < 70 && ((y + 3) % 7 === 0 || (y + 3) % 7 === 1) && (y < 54 || y > 62);
    const bandMod = isSoftBand ? 0.84 : 1.0;

    const spanX = Math.ceil(rxBase) + 4;
    const spanZ = Math.ceil(rzBase) + 4;
    for (let dx = -spanX; dx <= spanX; dx++) {
      for (let dz = -spanZ; dz <= spanZ; dz++) {
        const ang = Math.atan2(dz, dx);
        const crag =
          Math.sin(ang * 4 + y * 0.07) * 0.08 +
          Math.cos(ang * 7 - y * 0.11) * 0.05 +
          Math.sin(ang * 2 + 0.5) * 0.06;
        const rx = rxBase * bandMod * (1 + crag);
        const rz = rzBase * bandMod * (1 + crag);
        const d2 = (dx * dx) / (rx * rx) + (dz * dz) / (rz * rz);
        if (d2 > 1.0) continue;

        const wx = Math.round(CX + offX + dx);
        const wz = Math.round(CZ + offZ + dz);
        if (!g.inBounds(wx, y, wz)) continue;

        // Subtle wind-eroded flat caprock bevel
        if (y > 70 && dx * 0.25 + dz * 0.18 > (76 - y) * 1.6 + 2) continue;

        const capDarken = y > 54 && y < 60 && d2 > 0.7 ? 0.76 : isSoftBand ? 0.82 : 1.0;
        const col = strataColor(wx, y, wz, capDarken);
        g.set(wx, y, wz, col, 'stone');
      }
    }
  }
}

function buildSideButtressAndTalus(g, isLod1) {
  // Grounded secondary stepped sandstone buttress on the rear-left flank
  for (let y = 0; y <= 38; y++) {
    const t = y / 38;
    const rx = (11.5 - t * 6.0) + Math.sin(y * 0.55) * 0.9;
    const rz = (9.5 - t * 4.5) + Math.cos(y * 0.45) * 0.7;
    const bx = CX - 13 + t * 2.5;
    const bz = CZ - 8 + t * 1.8;
    g.ellipsoid(
      bx,
      y,
      bz,
      Math.max(2.2, rx),
      1.0,
      Math.max(2.0, rz),
      (x, yy, z) => strataColor(x, yy, z, yy < 4 ? 0.85 : 0.97),
      'stone'
    );
  }

  // Broad grounded bedrock apron connecting base at y = 0
  for (let x = 4; x < DIM_X - 4; x++) {
    for (let z = 4; z < DIM_Z - 4; z++) {
      const dx = x - CX;
      const dz = z - CZ;
      const dist = Math.hypot(dx / 30, dz / 28);
      if (dist > 1.0) continue;
      const h = Math.max(0, Math.round((1 - dist * dist) * 5.2 + Math.sin(x * 0.25 + z * 0.19) * 1.1));
      for (let y = 0; y <= h; y++) {
        g.set(x, y, z, strataColor(x, y, z, y === h ? 1.04 : 0.86), 'stone');
      }
    }
  }

  // Fallen stratified sandstone talus blocks anchored into the plinth
  const blocks = [
    [CX + 18, 3, CZ + 10, 6.2, 3.8, 4.8],
    [CX - 19, 3, CZ + 11, 5.5, 3.3, 4.4],
    [CX + 14, 2, CZ - 15, 5.0, 3.0, 4.1],
    [CX - 8, 2, CZ + 18, 5.8, 3.2, 4.5],
  ];
  for (const [bx, by, bz, rx, ry, rz] of blocks) {
    g.ellipsoid(bx, by, bz, rx, ry, rz, (x, y, z) => strataColor(x, y, z, 0.94), 'stone');
    g.ellipsoid(bx, 1, bz, rx * 0.9, 2.0, rz * 0.9, (x, y, z) => strataColor(x, y, z, 0.8), 'stone');
  }

  if (!isLod1) {
    // Small dry desert scrub tuft anchored on a lower sunlit ledge
    g.ellipsoid(CX + 19, 6, CZ + 10, 2.1, 1.5, 1.9, 0x6c7a42, 'foliage');
    g.ellipsoid(CX - 17, 5, CZ + 12, 1.9, 1.4, 1.8, 0x7c864a, 'foliage');
  }
}

export function build(opts = {}) {
  const isLod1 = (opts?.lodLevel ?? 0) >= 1;
  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);

  buildSideButtressAndTalus(g, isLod1);
  buildMainHoodoo(g);

  g.pruneFloatingVoxels({ policy: 'ground' });

  return finish(id, g, opts, {
    category,
    subGroup,
    landformFamily,
    voxelSizeMeters: VS,
    dryShell: true,
    fluidContainers: [],
    fluidSources: [],
    groundOffsetY: 0,
  });
}

export const entry = Object.freeze({
  id,
  name,
  nameZh,
  category,
  subGroup,
  landformFamily,
  voxelSizeMeters: VS,
  dryShell: true,
  fluidContainers: [],
  fluidSources: [],
  build,
});

export default entry;
