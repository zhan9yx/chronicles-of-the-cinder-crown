/**
 * @file src/content/packs/biomes/landform_local_details/lf_det_erosion_alluvial_boulder_fan.js
 * Wave BLD-LANDFORM-DETAIL-42 (Slice L03)
 * lf_det_erosion_alluvial_boulder_fan - 山前冲积砾石扇堆
 * True-scale local geological formation at voxelSizeMeters = 0.0625 (16 voxels = 1.0 m).
 * Graded dry alluvial boulder fan emerging from a rocky back apex and tapering outward
 * into cobbles, coarse gravel, and fine sandy grit with sparse hardy dry-scrub tufts.
 * Strictly dry-shell: zero water, zero floating voxels.
 */

import {
  MASTER,
  finish,
  grid,
  strand,
} from '../../../../core/VoxelV3SurfaceCraft.js';

export const id = 'lf_det_erosion_alluvial_boulder_fan';
export const name = 'Alluvial Boulder Fan';
export const nameZh = '山前冲积砾石扇堆';
export const category = 'biome_wonder';
export const subGroup = 'erosion';
export const landformFamily = 'erosion';
export const voxelSizeMeters = 0.0625;
export const dryShell = true;
export const fluidContainers = Object.freeze([]);
export const fluidSources = Object.freeze([]);

const VS = voxelSizeMeters;
const DIM_X = 94;
const DIM_Y = 42;
const DIM_Z = 78;
const APEX_X = 47;
const APEX_Z = 14;

const BOULDER_PAL = Object.freeze([0x63615c, 0x7a746a, 0x8d8170, 0x545452, 0x9c8b74, 0x6f685d]);
const PAL = Object.freeze({
  gravelDeep: 0x6e604f,
  gravelMid: 0x918068,
  sandTan: 0xb49f80,
  sandPale: 0xc8b594,
  stemWood: 0x64503c,
  scrubDark: 0x485d34,
  scrubMid: 0x617842,
  scrubDry: 0x8b8c4c,
});

function hash2(x, z, seed = 23) {
  let h = (Math.imul(x | 0, 374761393) + Math.imul(z | 0, 668265263) + Math.imul(seed | 0, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function hash3(x, y, z, seed = 43) {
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

function tint(hex, mul) {
  const r = clamp(Math.round(((hex >> 16) & 255) * mul), 0, 255);
  const g = clamp(Math.round(((hex >> 8) & 255) * mul), 0, 255);
  const b = clamp(Math.round((hex & 255) * mul), 0, 255);
  return (r << 16) | (g << 8) | b;
}

function surfaceYAt(g, x, z) {
  const cx = clamp(Math.round(x), 0, DIM_X - 1);
  const cz = clamp(Math.round(z), 0, DIM_Z - 1);
  for (let y = DIM_Y - 1; y >= 0; y--) {
    if (g.isSolid(cx, y, cz)) return y;
  }
  return 0;
}

function buildFanBody(g) {
  const maxR = 60;
  for (let x = 3; x < DIM_X - 3; x++) {
    for (let z = 3; z < DIM_Z - 3; z++) {
      const dx = x - APEX_X;
      const dz = z - APEX_Z;
      const r = Math.hypot(dx, dz);
      const ang = Math.atan2(dx, dz); // 0 along +Z

      // Wide conical fan sector emerging smoothly from a rounded rocky back mound
      const edgeAngle = 1.06 + Math.sin(r * 0.09) * 0.08;
      const angDist = Math.abs(ang) / edgeAngle;
      const rLimit = maxR + Math.sin(ang * 5) * 3.5;

      const backR = Math.hypot(dx / 17, (dz + 1) / 10);
      const inBackCollar = backR < 1.0;
      const inFanSector = dz >= -5 && angDist <= 1.0 && r <= rLimit;
      if (!inBackCollar && !inFanSector) continue;

      const t = clamp(r / maxR, 0, 1);
      // Slight braided dry rill channels radiating down the fan surface
      const rill = Math.sin(ang * 9 + r * 0.08) * 1.1 * (t > 0.15 ? 1 : 0.25);
      // Smooth angular shoulder taper so rear/side flanks slope naturally to y = 0
      const flankTaper = inFanSector ? Math.pow(clamp(1 - Math.pow(angDist, 2.2), 0, 1), 0.72) : 0;
      const coneH = inFanSector ? (25 * Math.pow(1 - t, 1.38) + 1.5) * flankTaper : 0;
      const backH = inBackCollar ? Math.pow(1 - backR * backR, 1.15) * 23.0 : 0;
      let h = Math.round(Math.max(coneH, backH) + rill * Math.max(flankTaper, inBackCollar ? 0.5 : 0));
      if (r > maxR - 5) {
        h = Math.min(h, Math.max(1, Math.round((maxR + 3 - r) * 0.45)));
      }
      if (h < 1) continue;

      for (let y = 0; y <= h; y++) {
        const n = 0.88 + hash3(x, y, z, 29) * 0.22;
        if (y === h) {
          const base =
            t > 0.72
              ? PAL.sandPale
              : t > 0.48
                ? PAL.sandTan
                : t > 0.25
                  ? PAL.gravelMid
                  : PAL.gravelDeep;
          g.set(x, y, z, tint(base, n), 'stone');
        } else {
          g.set(x, y, z, tint(PAL.gravelDeep, n * 0.88), 'stone');
        }
      }
    }
  }
}

function buildGradedBoulders(g, isLod1) {
  // Large apex boulders deeply embedded in the head of the fan
  const apexBoulders = [
    [APEX_X, 20, APEX_Z + 1, 9.8, 7.6, 8.8, 0],
    [APEX_X - 10, 14, APEX_Z + 7, 8.0, 5.8, 7.2, 1],
    [APEX_X + 10, 13, APEX_Z + 6, 7.6, 5.6, 7.0, 2],
    [APEX_X - 3, 13, APEX_Z + 13, 6.8, 5.0, 6.2, 3],
    [APEX_X + 6, 12, APEX_Z + 14, 6.2, 4.6, 5.8, 4],
  ];
  for (const [bx, by, bz, rx, ry, rz, ci] of apexBoulders) {
    const baseHex = BOULDER_PAL[ci % BOULDER_PAL.length];
    const sy = surfaceYAt(g, bx, bz);
    const seatedY = Math.max(4, Math.min(by, sy + Math.floor(ry * 0.42)));
    g.ellipsoid(
      bx,
      seatedY,
      bz,
      rx,
      ry,
      rz,
      (x, y, z) => tint(baseHex, 0.85 + hash3(Math.floor(x / 2), Math.floor(y / 2), Math.floor(z / 2), ci + 17) * 0.25),
      'stone'
    );
    // Broad grounding apron into the fan core
    g.ellipsoid(bx, Math.max(2, seatedY - 3), bz, rx * 0.92, 6.0, rz * 0.92, (x, y, z) => tint(PAL.gravelDeep, 0.85), 'stone');
  }

  // Graded mid-fan cobbles tapering smaller toward the distal sandy apron
  const count = isLod1 ? 36 : 64;
  for (let i = 0; i < count; i++) {
    const u = hash2(i, 17, 503);
    const v = hash2(i, 31, 607);
    const w = hash2(i, 47, 709);

    const r = 16 + u * 40;
    const ang = (v - 0.5) * 1.85;
    const bx = Math.round(APEX_X + Math.sin(ang) * r);
    const bz = Math.round(APEX_Z + Math.cos(ang) * r);
    if (bx < 6 || bx > DIM_X - 7 || bz < 6 || bz > DIM_Z - 7) continue;

    const sy = surfaceYAt(g, bx, bz);
    if (sy === 0) continue;

    const t = clamp((r - 16) / 40, 0, 1);
    const rad = (4.6 - t * 2.9) * (0.75 + w * 0.5);
    const rx = rad * 1.15;
    const ry = rad * 0.72;
    const rz = rad * 0.98;
    const cy = Math.max(1, sy + Math.floor(ry * 0.35));
    const baseHex = BOULDER_PAL[Math.floor(w * BOULDER_PAL.length) % BOULDER_PAL.length];

    g.ellipsoid(
      bx,
      cy,
      bz,
      rx,
      ry,
      rz,
      (x, y, z) => tint(baseHex, 0.86 + hash3(Math.floor(x / 2), y, Math.floor(z / 2), i + 3) * 0.24),
      'stone'
    );
  }
}

function buildHardyScrubTufts(g) {
  const tufts = [
    [APEX_X - 18, APEX_Z + 22, 3.8],
    [APEX_X + 16, APEX_Z + 26, 3.6],
    [APEX_X - 7, APEX_Z + 38, 3.2],
    [APEX_X + 24, APEX_Z + 40, 3.1],
    [APEX_X - 24, APEX_Z + 42, 2.9],
  ];
  for (let i = 0; i < tufts.length; i++) {
    const [tx, tz, sz] = tufts[i];
    const sy = surfaceYAt(g, tx, tz);
    if (sy < 1) continue;
    // Woody stem rooted solidly into sediment
    strand(g, [[tx, sy - 1, tz], [tx, sy + Math.round(sz * 0.8), tz]], PAL.stemWood, 0, 'timber');
    g.ellipsoid(
      tx,
      sy + Math.round(sz * 0.95),
      tz,
      sz,
      sz * 0.7,
      sz * 0.92,
      (x, y, z) => {
        const pick = hash3(x, y, z, i + 81);
        const col = pick > 0.68 ? PAL.scrubDry : pick > 0.32 ? PAL.scrubMid : PAL.scrubDark;
        return tint(col, 0.9 + pick * 0.18);
      },
      'foliage'
    );
  }
}

export function build(opts = {}) {
  const isLod1 = (opts?.lodLevel ?? 0) >= 1;
  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);

  buildFanBody(g);
  buildGradedBoulders(g, isLod1);
  buildHardyScrubTufts(g);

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
