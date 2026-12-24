/**
 * @file src/content/packs/biomes/landform_local_details/lf_det_impact_radial_fissure_marker_rock.js
 * Wave BLD-LANDFORM-DETAIL-42 (Slice L03)
 * lf_det_impact_radial_fissure_marker_rock - 放射裂隙玄岩标石
 * True-scale local geological formation at voxelSizeMeters = 0.0625 (16 voxels = 1.0 m).
 * Split radial-fracture basalt marker monolith rising from a grounded cracked apron
 * with vitreous fused impact veins and angular scree collar.
 * Strictly dry-shell: zero water, zero floating voxels.
 */

import {
  MASTER,
  finish,
  grid,
  paint,
  strand,
} from '../../../../core/VoxelV3SurfaceCraft.js';

export const id = 'lf_det_impact_radial_fissure_marker_rock';
export const name = 'Radial-Fissure Impact Marker Rock';
export const nameZh = '放射裂隙玄岩标石';
export const category = 'biome_wonder';
export const subGroup = 'impact';
export const landformFamily = 'impact';
export const voxelSizeMeters = 0.0625;
export const dryShell = true;
export const fluidContainers = Object.freeze([]);
export const fluidSources = Object.freeze([]);

const VS = voxelSizeMeters;
const DIM_X = 72;
const DIM_Y = 66;
const DIM_Z = 72;
const CX = 36;
const CZ = 36;

const PAL = Object.freeze({
  basaltDeep: 0x252a30,
  basaltDark: 0x323842,
  basaltMid: 0x414954,
  basaltLight: 0x56606d,
  basaltDust: 0x6b6f73,
  scorch: 0x1c1f24,
  rustAsh: 0x5f4a3d,
  vitreousCore: 0x46c8d8,
  vitreousEdge: 0x286f8c,
  amberGlass: 0xd98a36,
});

function hash2(x, z, seed = 11) {
  let h = (Math.imul(x | 0, 374761393) + Math.imul(z | 0, 668265263) + Math.imul(seed | 0, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function hash3(x, y, z, seed = 29) {
  let h = (
    Math.imul(x | 0, 374761393) +
    Math.imul(y | 0, 668265263) +
    Math.imul(z | 0, 2147483647) +
    Math.imul(seed | 0, 1442695041)
  ) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function fbm2(x, z) {
  return (
    Math.sin(x * 0.14 + z * 0.09) * 0.5 +
    Math.cos(x * 0.27 - z * 0.21) * 0.3 +
    Math.sin((x + z) * 0.41) * 0.2
  );
}

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

function rockColor(baseHex, x, y, z, dustWeight = 0) {
  const n = hash3(Math.floor(x / 2), Math.floor(y / 2), Math.floor(z / 2), 43);
  const band = Math.sin(y * 0.31 + Math.sin(x * 0.19) * 1.4) * 0.06;
  const f = 0.88 + n * 0.22 + band;
  let r = ((baseHex >> 16) & 255) * f;
  let g = ((baseHex >> 8) & 255) * f;
  let b = (baseHex & 255) * f;
  if (dustWeight > 0) {
    const k = clamp(dustWeight, 0, 1);
    r = r * (1 - k) + ((PAL.basaltDust >> 16) & 255) * k;
    g = g * (1 - k) + ((PAL.basaltDust >> 8) & 255) * k;
    b = b * (1 - k) + (PAL.basaltDust & 255) * k;
  }
  const ri = clamp(Math.round(r), 0, 255);
  const gi = clamp(Math.round(g), 0, 255);
  const bi = clamp(Math.round(b), 0, 255);
  return (ri << 16) | (gi << 8) | bi;
}

function buildImpactApronAndScree(g, isLod1) {
  const rayAngles = [0.22, 1.18, 2.08, 3.02, 4.18, 5.26];
  for (let x = 2; x < DIM_X - 2; x++) {
    for (let z = 2; z < DIM_Z - 2; z++) {
      const dx = x - CX;
      const dz = z - CZ;
      const dist = Math.hypot(dx, dz);
      const ang = Math.atan2(dz, dx);
      const normAng = ang < 0 ? ang + Math.PI * 2 : ang;

      const edgeWarp = 29 + fbm2(x, z) * 4.2 + Math.sin(normAng * 5) * 2.2;
      if (dist > edgeWarp) continue;

      let minRayDist = 99;
      for (const ra of rayAngles) {
        let dAng = Math.abs(normAng - ra);
        if (dAng > Math.PI) dAng = Math.PI * 2 - dAng;
        const arcDist = dAng * Math.max(dist, 3);
        if (arcDist < minRayDist) minRayDist = arcDist;
      }

      const falloff = clamp(1 - dist / edgeWarp, 0, 1);
      const rimLift = dist > 11 && dist < 21 ? Math.sin(((dist - 11) / 10) * Math.PI) * 3.4 : 0;
      const coreMound = Math.exp(-(dist * dist) / 160) * 8.0;
      let h = Math.round(1.5 + falloff * 5.2 + coreMound + rimLift + fbm2(x * 1.4, z * 1.4) * 1.3);

      const isCrack = dist > 4 && minRayDist < 1.35 + (dist < 14 ? 0.55 : 0);
      if (isCrack) {
        h = Math.max(1, h - 3);
      }
      h = clamp(h, 1, 14);

      for (let y = 0; y <= h; y++) {
        if (y === h && isCrack && dist < 23) {
          const isHot = dist < 13 || hash2(x, z, 77) > 0.38;
          g.set(
            x,
            y,
            z,
            isHot ? (hash2(x, z, 19) > 0.3 ? PAL.vitreousCore : PAL.amberGlass) : PAL.vitreousEdge,
            isHot ? 'emissive_rune' : 'glass'
          );
        } else if (y <= 1) {
          g.set(x, y, z, rockColor(PAL.basaltDeep, x, y, z, 0), 'stone');
        } else if (isCrack && y === h - 1) {
          g.set(x, y, z, rockColor(PAL.scorch, x, y, z, 0), 'stone');
        } else {
          const dust = y === h ? clamp((dist - 12) / 18, 0, 0.35) : 0;
          const base = dist < 11 ? PAL.basaltDark : y === h ? PAL.basaltMid : PAL.basaltDark;
          const tint = hash2(Math.floor(x / 3), Math.floor(z / 3), 5) > 0.82 ? PAL.rustAsh : base;
          g.set(x, y, z, rockColor(tint, x, y, z, dust), 'stone');
        }
      }
    }
  }

  // Grounded angular ejecta scree collar seated deeply into the apron
  const scree = [
    [CX + 18, 3, CZ + 8, 5.2, 3.6, 4.1, PAL.basaltMid],
    [CX - 19, 3, CZ + 10, 4.8, 3.2, 4.5, PAL.basaltDark],
    [CX + 7, 3, CZ - 20, 5.5, 3.8, 3.9, PAL.basaltLight],
    [CX - 12, 2, CZ - 17, 4.2, 2.9, 4.0, PAL.basaltMid],
    [CX + 15, 2, CZ - 13, 3.8, 2.8, 3.2, PAL.basaltDark],
    [CX - 7, 3, CZ + 20, 5.0, 3.5, 4.2, PAL.basaltLight],
    [CX + 21, 2, CZ - 3, 3.5, 2.5, 3.0, PAL.rustAsh],
    [CX - 22, 2, CZ - 4, 3.6, 2.6, 3.4, PAL.basaltMid],
  ];
  for (const [bx, by, bz, rx, ry, rz, base] of scree) {
    g.ellipsoid(bx, by, bz, rx, ry, rz, (x, y, z) => rockColor(base, x, y, z, y > by ? 0.18 : 0), 'stone');
    // Grounding skirt so every ejecta block connects solidly down to y = 0
    g.ellipsoid(bx, 1, bz, rx * 0.85, 2.2, rz * 0.85, (x, y, z) => rockColor(PAL.basaltDeep, x, y, z, 0), 'stone');
  }

  if (!isLod1) {
    const pebbles = [
      [CX + 24, 1, CZ + 14, 2.4, 1.8, 2.1],
      [CX - 25, 1, CZ + 5, 2.3, 1.7, 2.0],
      [CX + 12, 1, CZ + 24, 2.5, 1.9, 2.2],
      [CX - 16, 1, CZ - 23, 2.2, 1.6, 2.4],
      [CX + 3, 1, CZ - 26, 2.6, 1.8, 1.9],
      [CX - 2, 1, CZ + 26, 2.1, 1.6, 2.3],
    ];
    for (const [px, py, pz, rx, ry, rz] of pebbles) {
      g.ellipsoid(px, py, pz, rx, ry, rz, (x, y, z) => rockColor(PAL.basaltLight, x, y, z, 0.25), 'stone');
    }
  }
}

function buildSplitMonolith(g, basaltPaint) {
  const height = 58;
  for (let y = 3; y <= height; y++) {
    const t = (y - 3) / (height - 3);
    const leanX = Math.sin(t * Math.PI * 0.65) * 1.8;
    const leanZ = -t * 1.4;
    const baseRx = 13.5 * (1 - t * 0.56) + (t > 0.12 && t < 0.28 ? 1.6 : 0);
    const baseRz = 12.0 * (1 - t * 0.52) + (t > 0.4 && t < 0.58 ? 1.2 : 0);

    // Chisel top bevel
    if (t > 0.88) {
      const capScale = 1 - (t - 0.88) * 3.8;
      if (capScale <= 0.15) continue;
    }

    const rMax = Math.ceil(Math.max(baseRx, baseRz)) + 3;
    for (let dx = -rMax; dx <= rMax; dx++) {
      for (let dz = -rMax; dz <= rMax; dz++) {
        const ang = Math.atan2(dz, dx);
        const facet =
          Math.cos(ang * 3 + 0.4) * 1.15 +
          Math.sin(ang * 5 - t * 1.8) * 0.72 +
          Math.cos(ang * 7 + y * 0.08) * 0.35;
        const nx = dx / Math.max(2, baseRx + facet * 0.45);
        const nz = dz / Math.max(2, baseRz + facet * 0.45);
        const d2 = nx * nx + nz * nz;
        if (d2 > 1.0) continue;

        // Slanted top fracture plane
        const slopeLimit = height - 4 + dx * 0.22 - dz * 0.16 + Math.sin(ang * 3) * 1.8;
        if (y > slopeLimit) continue;

        const wx = Math.round(CX + leanX + dx);
        const wz = Math.round(CZ + leanZ + dz);
        if (!g.inBounds(wx, y, wz)) continue;

        // Carve 3 deep radial vertical fissures splitting the monolith into three wedges
        const f1 = Math.abs(Math.sin(ang - 0.35 + t * 0.16)) * Math.hypot(dx, dz);
        const f2 = Math.abs(Math.sin(ang - 2.42 - t * 0.14)) * Math.hypot(dx, dz);
        const f3 = Math.abs(Math.sin(ang - 4.48 + t * 0.11)) * Math.hypot(dx, dz);
        const isInSector =
          (Math.cos(ang - 0.35) > 0 && f1 < 1.15 + (1 - t) * 0.45) ||
          (Math.cos(ang - 2.42) > 0 && f2 < 1.05 + (1 - t) * 0.4) ||
          (Math.cos(ang - 4.48) > 0 && f3 < 1.0 + (1 - t) * 0.35);

        if (isInSector && Math.hypot(dx, dz) > 1.8 && y > 8 && y < height - 6) {
          g.clear(wx, y, wz);
          continue;
        }

        const isNearFissure =
          Math.hypot(dx, dz) > 1.5 &&
          (
            (Math.cos(ang - 0.35) > 0 && f1 < 2.2) ||
            (Math.cos(ang - 2.42) > 0 && f2 < 2.1) ||
            (Math.cos(ang - 4.48) > 0 && f3 < 2.0)
          );

        if (isNearFissure && y > 10 && y < height - 8 && (y % 4 !== 0 || t < 0.45)) {
          const glowing = d2 < 0.68 || hash3(wx, y, wz, 91) > 0.42;
          g.set(
            wx,
            y,
            wz,
            glowing ? PAL.vitreousCore : PAL.vitreousEdge,
            glowing ? 'emissive_rune' : 'glass'
          );
        } else {
          const edgeLight = d2 > 0.72 && y > slopeLimit - 6;
          const paintCol = basaltPaint(wx, y, wz);
          const col = edgeLight
            ? rockColor(PAL.basaltLight, wx, y, wz, 0.22)
            : y < 12
              ? rockColor(PAL.basaltDeep, wx, y, wz, 0.05)
              : rockColor(paintCol, wx, y, wz, t * 0.14);
          g.set(wx, y, wz, col, 'stone');
        }
      }
    }
  }

  // Secondary leaning companion basalt shard wedged solidly against base
  for (let y = 2; y <= 34; y++) {
    const t = (y - 2) / 32;
    const sx = CX - 11 - t * 5.2;
    const sz = CZ + 7 + t * 2.5;
    const rx = 5.4 * (1 - t * 0.72);
    const rz = 4.6 * (1 - t * 0.68);
    g.ellipsoid(
      sx,
      y,
      sz,
      rx,
      1.1,
      rz,
      (x, yy, z) => rockColor(yy > 24 ? PAL.basaltLight : PAL.basaltDark, x, yy, z, t * 0.16),
      'stone'
    );
  }

  // Glowing impact vitreous veins threading down the outer apron cracks
  const veins = [
    [[CX + 4, 14, CZ + 2], [CX + 12, 7, CZ + 5], [CX + 21, 3, CZ + 8]],
    [[CX - 4, 13, CZ + 3], [CX - 11, 7, CZ + 8], [CX - 19, 3, CZ + 15]],
    [[CX + 1, 15, CZ - 4], [CX - 3, 7, CZ - 13], [CX - 6, 3, CZ - 22]],
  ];
  for (const pts of veins) {
    strand(g, pts, (x, y, z) => (hash3(x, y, z, 63) > 0.35 ? PAL.vitreousCore : PAL.amberGlass), 0, 'emissive_rune');
  }
}

export function build(opts = {}) {
  const isLod1 = (opts?.lodLevel ?? 0) >= 1;
  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);
  const basaltPaint = paint('ashlar', PAL.basaltMid, { blockW: 10, courseH: 6, blockD: 10, mortar: false, variance: 0.08 });

  buildImpactApronAndScree(g, isLod1);
  buildSplitMonolith(g, basaltPaint);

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
