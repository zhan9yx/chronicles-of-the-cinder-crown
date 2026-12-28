/**
 * @file src/content/packs/biomes/coastal_and_alpine_landforms/landformsB.js
 * Pure-data micro-voxel sculptors for the final two sculptural macro-terrain outcrops
 * (vs = 0.05m, 20 voxels = 1.0m):
 *   4. `geo_woodland_mossy_fallen_giant_log` (~5.80 x 2.60 x 3.20m)
 *   5. `geo_volcanic_hexagonal_basalt_cluster` (~4.60 x 4.80 x 4.40m)
 *
 * Pure data only: zero Three.js imports, explicit canonical semantic materials,
 * zero static fluids, zero fallback solid types, zero spaced middots, zero emoji.
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import {
  BLOCK_Q,
  VOXEL_SIZE_METERS,
  buildLandformHandle,
  clamp,
  clampInt,
  drawCrystalSpire,
  drawGroundedApron,
  drawHexPrism,
  drawTube,
  findSurfaceY,
  isSolidAt,
  lerp,
  matAt,
  pick,
  qHash2,
  qHash3,
  safeSet,
  stampEllipsoid,
} from './landformsA.js';

export const ID_FALLEN_LOG = 'geo_woodland_mossy_fallen_giant_log';
export const ID_BASALT_CLUSTER = 'geo_volcanic_hexagonal_basalt_cluster';

// ============================================================================
// 4. geo_woodland_mossy_fallen_giant_log (~5.80 x 2.60 x 3.20m, VS = 0.05m)
//    Target biome: ancient_dense_pinewood
// ============================================================================

function stampShelfFungus(g, bx, by, bz, dirAngle, rad, thick, topPal, underPal, seed) {
  const dirX = Math.cos(dirAngle);
  const dirZ = Math.sin(dirAngle);
  const ir = Math.ceil(rad + 2);
  for (let dy = -1; dy <= thick; dy += 1) {
    const vy = Math.round(by + dy);
    if (vy < 1 || vy >= g.dimY) continue;
    for (let dz = -ir; dz <= ir; dz += 1) {
      for (let dx = -ir; dx <= ir; dx += 1) {
        const u = dx * dirX + dz * dirZ;
        const v = -dx * dirZ + dz * dirX;
        // Anchor 3 vox deep into OUTER bark wall so shelf never floats
        if (u < -3.0) continue;
        const a = Math.atan2(v, Math.max(0.2, u + 1.0));
        if (Math.abs(a) > 1.28) continue;
        const scallop = 1.0 + Math.sin(a * 5 + seed) * 0.13 + Math.cos(a * 9 - seed) * 0.06;
        const lim = rad * scallop * (dy === thick ? 0.88 : (dy < 0 ? 0.82 : 1.0));
        const d = Math.hypot(u * 0.86, v * 0.96);
        if (d > lim) continue;
        if (dy < 0 && d > lim * 0.72) continue;
        const vx = Math.round(bx + dx);
        const vz = Math.round(bz + dz);
        if (!g.inBounds(vx, vy, vz)) continue;
        const ring = clamp(d / Math.max(1, lim), 0, 1);
        if (dy < 0) {
          g.set(vx, vy, vz, pick(underPal, clamp(0.32 + (1 - ring) * 0.55, 0, 0.99)), 'plaster');
        } else if (ring > 0.80 && dy === 0) {
          g.set(vx, vy, vz, pick(underPal, 0.78), 'endgrain');
        } else {
          const band = Math.floor(ring * 4) / 4;
          g.set(vx, vy, vz, pick(topPal, clamp(0.2 + band * 0.68 + (dy === thick ? 0.1 : 0), 0, 0.99)), 'timber');
        }
      }
    }
  }
}

export function buildWoodlandMossyFallenGiantLog(ctx = {}) {
  const dimX = 124;
  const dimY = 60;
  const dimZ = 72;
  const cx = 62;
  const cz = 36;
  const matKeys = ['timber', 'endgrain', 'foliage', 'soil', 'stone', 'plaster'];
  const g = new VoxelCraftGrid(dimX, dimY, dimZ, {
    voxelSizeMeters: VOXEL_SIZE_METERS,
    materialKeys: matKeys,
  });

  const barkPal = [0x2a1d15, 0x3b2a1e, 0x4e3827, 0x624732, 0x77573d];
  const innerWoodPal = [0x241710, 0x352216, 0x4a3120, 0x63432b];
  const endgrainRingPal = [0x704f2f, 0x946e43, 0xb58f5c, 0xd4b47e, 0xe8d0a0];
  const mossPal = [0x1f4722, 0x2d612b, 0x3f7d34, 0x56993e, 0x73b349, 0x90c658];
  const fernPal = [0x234c24, 0x346a2f, 0x4a893a, 0x64a546];
  const leafDuffPal = [0x2d2118, 0x3e2c1e, 0x543822, 0x6d4728, 0x85562e];
  const granitePal = [0x454b47, 0x59605b, 0x6f7770, 0x868f86];
  const shelfTopPal = [0x7d4220, 0xa35c2a, 0xc77d38, 0xe2a252];
  const shelfGillPal = [0xd2c7a8, 0xe2d9be, 0xefe7d1];

  // Grounded forest leaf-duff & humus mound (5.80m x 3.20m footprint)
  drawGroundedApron(g, cx, cz, 56.5, 30.0, 7, (x, y, z, isTop, edge, radN) => {
    const q = qHash2(x, z, 5003, BLOCK_Q);
    if (y <= 1) return { color: leafDuffPal[0], mat: 'soil' };
    if (isTop) {
      if (q > 0.52 && radN < 0.92) {
        return { color: pick(mossPal, clamp(0.24 + (q - 0.5) * 1.4, 0, 0.99)), mat: 'foliage' };
      }
      if (q < 0.16 && edge > 0.25) {
        return { color: pick(granitePal, 0.3 + q * 3.0), mat: 'stone' };
      }
      return { color: pick(leafDuffPal, clamp(0.2 + q * 0.72, 0, 0.99)), mat: 'soil' };
    }
    return { color: pick(y < 3 ? granitePal : leafDuffPal, clamp(0.22 + (y / 7) * 0.45 + q * 0.2, 0, 0.99)), mat: y < 3 && q < 0.35 ? 'stone' : 'soil' };
  }, { lobeA: 2, lobeB: 5, lobeAmp: 0.08, seed: 71 });

  const boulders = [
    [cx - 32, 6, cz + 17, 9.5, 6.2, 7.2],
    [cx + 18, 5, cz - 18, 8.8, 5.6, 6.8],
    [cx + 38, 5, cz + 14, 7.6, 5.0, 6.2],
  ];
  for (const [bx, by, bz, rx, ry, rz] of boulders) {
    stampEllipsoid(g, bx, by, bz, rx, ry, rz, (vx, vy, vz, nx, ny) => {
      const q = qHash3(vx, vy, vz, 5021, BLOCK_Q);
      if (ny > 0.38 && q > 0.28) return { color: pick(mossPal, clamp(0.32 + ny * 0.42, 0, 0.99)), mat: 'foliage' };
      return { color: pick(granitePal, clamp(0.24 + ny * 0.3 + q * 0.32, 0, 0.99)), mat: 'stone' };
    });
  }

  // Monumental ancient hollow oak trunk lying along X (x = 10..110)
  const logX0 = 10;
  const logX1 = 109;
  const logCenter = (x) => {
    const t = clamp((x - logX0) / (logX1 - logX0), 0, 1);
    const yC = 19.2 + Math.sin(t * Math.PI) * 1.4 - t * 1.5;
    const zC = cz + Math.sin((t - 0.35) * Math.PI * 0.9) * 3.4;
    const flare = t < 0.22 ? Math.pow(1.0 - t / 0.22, 1.8) * 6.0 : 0;
    const rOuter = 17.5 - t * 2.2 + flare;
    const rInner = 10.6 - t * 0.8 + flare * 0.16;
    return { t, yC, zC, rOuter, rInner };
  };

  for (let x = logX0; x <= logX1; x += 1) {
    const { t, yC, zC, rOuter, rInner } = logCenter(x);
    const isCutFace = x >= logX1 - 2;
    const ir = Math.ceil(rOuter + 5);

    for (let dy = -ir; dy <= ir; dy += 1) {
      const wy = Math.round(yC + dy);
      if (wy < 1 || wy >= dimY - 10) continue;
      for (let dz = -ir; dz <= ir; dz += 1) {
        const wz = Math.round(zC + dz);
        if (wz < 2 || wz >= dimZ - 2) continue;

        const ang = Math.atan2(dy, dz);
        const fluteAmt = t < 0.28 ? lerp(2.8, 0.9, t / 0.28) : 0.95;
        const barkRidge = Math.cos(ang * 9 + x * 0.06) * fluteAmt + Math.sin(ang * 15 - x * 0.1) * 0.55;
        if (x < logX0 + 8) {
          const jag = Math.sin(ang * 5 + 0.7) * 3.2 + Math.cos(ang * 8) * 2.0;
          if (x < logX0 + 3.5 + jag) continue;
        }
        const dist = Math.hypot(dy, dz);
        if (dist > rOuter + barkRidge) continue;
        const innerMod = Math.sin(ang * 4 + x * 0.08) * 0.7;
        if (dist < rInner + innerMod) continue;

        const radial01 = clamp((dist - rInner) / Math.max(1, rOuter - rInner), 0, 1);
        const q = qHash3(x, wy, wz, 5059, BLOCK_Q);

        if (isCutFace) {
          // Crisp concentric pale growth rings wrapping around hollow open core!
          const ringWave = Math.sin(dist * 1.85);
          const radialCrack = Math.abs(Math.sin(ang * 3 + 0.4)) < 0.06 && radial01 > 0.35;
          const ringIdx = radialCrack ? 0.08 : clamp(radial01 * 0.55 + (ringWave * 0.5 + 0.5) * 0.45, 0, 0.99);
          g.set(x, wy, wz, pick(endgrainRingPal, ringIdx), 'endgrain');
        } else if (dist < rInner + 2.2) {
          g.set(x, wy, wz, pick(innerWoodPal, clamp(0.2 + q * 0.65, 0, 0.99)), radial01 < 0.2 ? 'endgrain' : 'timber');
        } else if (x < logX0 + 9 && radial01 < 0.72) {
          const ringWave = Math.sin(dist * 1.5);
          g.set(x, wy, wz, pick(endgrainRingPal, clamp(0.3 + ringWave * 0.25 + q * 0.2, 0, 0.99)), 'endgrain');
        } else {
          const ridgeTone = clamp(0.42 + (barkRidge / 3.0) * 0.35 + (q - 0.5) * 0.22 + (dy > 0 ? 0.1 : -0.08), 0, 0.99);
          g.set(x, wy, wz, pick(barkPal, ridgeTone), 'timber');
        }
      }
    }
  }

  // Clear open core tunnel straight through BOTH ends (zero dark internal plugs!)
  for (let x = logX0 - 4; x <= logX1 + 4; x += 1) {
    const { yC, zC, rInner } = logCenter(x);
    const clearR = rInner - 0.5;
    for (let dy = -Math.ceil(clearR); dy <= Math.ceil(clearR); dy += 1) {
      for (let dz = -Math.ceil(clearR); dz <= Math.ceil(clearR); dz += 1) {
        if (Math.hypot(dy, dz) <= clearR) {
          const wy = Math.round(yC + dy);
          const wz = Math.round(zC + dz);
          if (g.inBounds(x, wy, wz)) g.clear(x, wy, wz);
        }
      }
    }
  }

  // Ground underside saddle beneath trunk cleanly down to y = 0
  for (let x = logX0 + 2; x <= logX1 - 1; x += 1) {
    const { yC, zC, rOuter } = logCenter(x);
    for (let z = Math.round(zC - rOuter * 0.72); z <= Math.round(zC + rOuter * 0.72); z += 1) {
      const botY = Math.round(yC - Math.sqrt(Math.max(0, rOuter * rOuter - (z - zC) * (z - zC))));
      if (botY <= 1 || Math.abs(z - zC) > 10) continue;
      for (let y = 0; y <= botY + 1; y += 1) {
        if (g.inBounds(x, y, z) && !isSolidAt(g, x, y, z)) {
          g.set(x, y, z, pick(leafDuffPal, clamp(0.15 + (y / 8) * 0.45, 0, 0.99)), 'soil');
        }
      }
    }
  }

  // Organic S-curved buttress root flares hugging mossy boulders down to y = 1..2 (no straight ramp!)
  const rootArcs = [
    [[logX0 + 13, 25, cz - 14], [logX0 + 7, 17, cz - 19], [logX0 + 2, 7, cz - 23], [logX0 - 3, 2, cz - 24]],
    [[logX0 + 13, 23, cz + 14], [logX0 + 7, 15, cz + 19], [logX0 + 2, 6, cz + 22], [logX0 - 3, 2, cz + 23]],
    [[logX0 + 9, 13, cz - 15], [logX0 + 3, 8, cz - 18], [logX0 - 2, 3, cz - 19], [logX0 - 5, 1, cz - 19]],
    [[logX0 + 9, 12, cz + 15], [logX0 + 3, 7, cz + 18], [logX0 - 2, 3, cz + 19], [logX0 - 5, 1, cz + 19]],
  ];
  for (const pts of rootArcs) {
    drawTube(g, pts, 4.4, 2.0, (vx, vy, vz, t) => ({
      color: pick(barkPal, clamp(0.28 + t * 0.42, 0, 0.99)),
      mat: 'timber',
    }), { steps: 22, fluteAmp: 0.65, fluteFreq: 5, minThick2: true });
  }

  // Broken monumental upward branch stub pushing silhouette to ~2.60m (y = 51)
  drawTube(g, [
    [cx - 12, 33, cz - 5],
    [cx - 16, 41, cz - 9],
    [cx - 20, 48, cz - 11],
  ], 5.6, 3.0, (vx, vy, vz, t) => {
    if (t > 0.90) return { color: pick(endgrainRingPal, 0.72), mat: 'endgrain' };
    return { color: pick(barkPal, clamp(0.32 + t * 0.35, 0, 0.99)), mat: 'timber' };
  }, { steps: 18, fluteAmp: 0.6, fluteFreq: 5, minThick2: true });

  // Lush emerald moss carpet broken organically so furrowed dark bark ridges peek through!
  for (let x = logX0 + 4; x <= logX1 - 3; x += 1) {
    const { yC, zC, rOuter } = logCenter(x);
    for (let z = Math.round(zC - rOuter - 2); z <= Math.round(zC + rOuter + 2); z += 1) {
      const topY = findSurfaceY(g, x, z, dimY - 8, Math.round(yC + 4));
      if (topY < Math.round(yC + 5)) continue;
      if (matAt(g, x, topY, z) !== 'timber') continue;
      const distSide = Math.abs(z - zC) / rOuter;
      const wave = Math.sin(x * 0.14 + z * 0.18) * 0.28 + Math.cos(x * 0.08 - z * 0.22) * 0.20;
      const q = qHash2(x, z, 5113, BLOCK_Q);
      // Organic sunlit openings along crown showing dark oak bark character
      if (distSide > 0.85 + wave * 0.45 && q < 0.48) continue;
      if (distSide < 0.22 && wave < -0.25) continue;
      const thick = clampInt(Math.round(2.4 - distSide * 1.4 + wave * 1.6 + q), 1, 3);
      for (let dy = 1; dy <= thick; dy += 1) {
        const shade = clamp(0.28 + (dy / 3) * 0.44 + (1 - distSide) * 0.2 + (q - 0.5) * 0.16, 0, 0.99);
        safeSet(g, x, topY + dy, z, pick(mossPal, shade), 'foliage');
      }
      if (distSide > 0.62 && distSide < 0.92 && wave > 0.14 && x % 2 === 0) {
        const drop = 3 + Math.round(wave * 9);
        const dirZ = z >= zC ? 1 : -1;
        for (let d = 1; d <= drop; d += 1) {
          const sy = topY - d;
          if (sy < 6) break;
          let az = z;
          while (Math.abs(az - z) < 5 && isSolidAt(g, x, sy, az)) az += dirZ;
          safeSet(g, x, sy, az, pick(mossPal, clamp(0.22 + (1 - d / drop) * 0.35, 0, 0.99)), 'foliage');
          safeSet(g, x + 1, sy, az, pick(mossPal, 0.2), 'foliage');
        }
      }
    }
  }

  // Tiered overlapping shelf bracket fungi — SCAN INWARD from OUTSIDE so 100% mount on OUTER bark!
  const shelves = [
    [cx - 26, 22, 1, 6.4, 1.8, 11],
    [cx - 19, 17, 1, 5.4, 1.6, 19],
    [cx + 6, 24, 1, 6.8, 2.0, 29],
    [cx + 15, 19, 1, 5.4, 1.6, 37],
    [cx + 28, 23, 1, 5.0, 1.5, 43],
    [cx - 16, 23, -1, 6.4, 1.8, 53],
    [cx + 18, 22, -1, 6.2, 1.8, 61],
    [cx + 33, 18, -1, 5.0, 1.5, 71],
  ];
  for (const [sx, sy, sideZ, rad, thick, seed] of shelves) {
    const { zC } = logCenter(sx);
    let wallZ = -1;
    for (let step = 28; step >= 10; step -= 1) {
      const tz = Math.round(zC + sideZ * step);
      if (isSolidAt(g, sx, sy, tz)) {
        wallZ = tz;
        break;
      }
    }
    if (wallZ < 0) continue;
    stampShelfFungus(g, sx, sy, wallZ, sideZ > 0 ? Math.PI * 0.5 : -Math.PI * 0.5, rad, thick, shelfTopPal, shelfGillPal, seed);
  }

  // Lush sweeping woodland arch ferns springing from forest floor around trunk & boulder pockets
  const fernSites = [
    [cx - 22, cz + 23, 1.15],
    [cx + 8, cz + 22, 1.05],
    [cx + 32, cz + 20, 0.95],
    [cx - 8, cz - 23, 1.1],
    [cx + 26, cz - 21, 1.0],
    [cx - 38, cz - 14, 0.9],
  ];
  for (let fi = 0; fi < fernSites.length; fi += 1) {
    const [fx, fz, scale] = fernSites[fi];
    const fy = findSurfaceY(g, fx, fz, 18, 1);
    if (fy < 1) continue;
    const fronds = 6;
    for (let b = 0; b < fronds; b += 1) {
      const a = (b / fronds) * Math.PI * 2 + fi * 0.55;
      const len = (8.0 + (b % 2) * 2.4) * scale;
      const pts = [
        [fx, fy - 0.5, fz],
        [fx + Math.cos(a) * len * 0.48, fy + len * 0.58, fz + Math.sin(a) * len * 0.48],
        [fx + Math.cos(a) * len, fy + len * 0.25, fz + Math.sin(a) * len],
      ];
      drawTube(g, pts, 1.05, 0.72, (vx, vy, vz, t) => ({
        color: pick(fernPal, clamp(0.2 + t * 0.72, 0, 0.99)),
        mat: 'foliage',
      }), { steps: 10, minThick2: true });
    }
  }

  return buildLandformHandle(ID_FALLEN_LOG, g, ctx, {
    subBiomeId: 'ancient_dense_pinewood',
  });
}

// ============================================================================
// 5. geo_volcanic_hexagonal_basalt_cluster (~4.60 x 4.80 x 4.40m, VS = 0.05m)
//    Target biome: cinder_charred_thicket
//    ZERO static molten fluid! Uses emissive_rune + glaze obsidian + sand sulfur!
// ============================================================================

export function buildVolcanicHexagonalBasaltCluster(ctx = {}) {
  const dimX = 100;
  const dimY = 104;
  const dimZ = 96;
  const cx = 50;
  const cz = 48;
  const matKeys = ['stone', 'ashlar', 'glaze', 'emissive_rune', 'sand', 'soil'];
  const g = new VoxelCraftGrid(dimX, dimY, dimZ, {
    voxelSizeMeters: VOXEL_SIZE_METERS,
    materialKeys: matKeys,
  });

  const basaltCorePal = [0x171b22, 0x222732, 0x2e3542, 0x3b4352, 0x4b5364];
  const rimAshlarPal = [0x484f5c, 0x5c6371, 0x707786, 0x848b99];
  const obsidianPal = [0x101624, 0x1a243d, 0x29395b, 0x3e527d];
  const emberRunePal = [0xa82606, 0xd94d0c, 0xf78618, 0xffb936, 0xffe478];
  const sulfurPal = [0x8c7220, 0xb08f2a, 0xcfad3a, 0xdfc65c];
  const ashSoilPal = [0x2a2523, 0x3a322f, 0x4b413d, 0x5c504b];

  // Grounded volcanic cinder, ash & dark scoria base apron (4.60m x 4.40m footprint)
  drawGroundedApron(g, cx, cz, 45.5, 43.5, 8, (x, y, z, isTop, edge) => {
    const q = qHash2(x, z, 6007, BLOCK_Q);
    const riftDist = Math.abs((x - cx) * 0.72 + (z - cz) * 0.69 - Math.sin((z - cz) * 0.08) * 4.0);
    if (y <= 1) return { color: basaltCorePal[0], mat: 'stone' };
    if (isTop && riftDist < 4.4 && edge > 0.22) {
      return { color: pick(emberRunePal, clamp(0.4 + (1 - riftDist / 4.4) * 0.56, 0, 0.99)), mat: 'emissive_rune' };
    }
    if (isTop && riftDist < 9.0 && edge > 0.2 && q > 0.36) {
      return { color: pick(sulfurPal, clamp(0.28 + q * 0.65, 0, 0.99)), mat: 'sand' };
    }
    if (isTop && q > 0.45) {
      return { color: pick(ashSoilPal, clamp(0.2 + q * 0.72, 0, 0.99)), mat: 'soil' };
    }
    return { color: pick(basaltCorePal, clamp(0.18 + edge * 0.45, 0, 0.99)), mat: 'stone' };
  }, { lobeA: 5, lobeB: 6, lobeAmp: 0.08, seed: 83 });

  // Stepped Giant's-Causeway hexagonal columnar basalt cluster parted around central fracture rift!
  const columns = [
    // Towering hero core pillars on NW side of rift (peaks y = 94 = 4.70m!)
    [-12, -11, 92, 7.6, -2.5, -2.0, 2.2, -1.5, true],
    [-23, -4, 82, 7.2, -3.0, 0.5, -1.8, 1.4, false],
    [-5, -23, 78, 7.0, -0.5, -2.5, 1.6, -2.0, true],
    [-20, -18, 68, 6.8, -2.2, -1.8, -1.4, -1.0, false],
    [-31, 8, 56, 6.6, -2.5, 1.2, 1.0, 1.2, false],
    [-16, 12, 46, 6.5, -1.5, 1.5, 1.8, 1.0, true],
    [-31, -15, 44, 6.3, -2.0, -1.0, -1.0, -0.8, false],
    [-9, 25, 34, 6.4, -0.6, 1.8, 1.2, 0.8, false],
    // Secondary tall opposing pillars on SE side of fracture rift
    [14, 11, 86, 7.6, 2.6, 1.8, -2.4, 1.5, true],
    [25, 3, 72, 7.0, 2.8, 0.6, 1.8, -1.2, false],
    [9, 23, 64, 6.8, 1.2, 2.4, -1.5, 1.6, false],
    [23, 18, 54, 6.6, 2.2, 1.8, 1.2, 1.0, true],
    [32, -8, 48, 6.5, 2.4, -0.8, -1.2, -0.8, false],
    [17, -15, 42, 6.4, 1.6, -1.4, 1.4, -1.2, false],
    [31, 14, 36, 6.2, 1.8, 1.2, 1.0, 0.6, false],
    [5, -29, 32, 6.2, 0.5, -1.6, -1.0, -1.0, false],
    // Stepped outer Giant's-Causeway plinth rings
    [-38, -2, 24, 6.0, 0, 0, 0.8, -0.4, false],
    [-26, 23, 22, 6.0, 0, 0, 0.6, 0.8, false],
    [-16, -29, 26, 6.0, 0, 0, -0.8, -0.6, false],
    [37, 2, 24, 6.0, 0, 0, -0.6, 0.4, false],
    [28, -22, 22, 6.0, 0, 0, 0.8, -0.6, false],
    [16, 31, 20, 6.0, 0, 0, -0.6, 0.8, false],
    [-4, 33, 18, 5.8, 0, 0, 0.5, 0.6, false],
    [4, -10, 28, 5.8, 0.8, -0.5, 1.2, -0.8, true],
    [-5, 6, 30, 5.8, -0.8, 0.6, -1.0, 0.9, true],
    // Outer low basalt step-stones
    [-39, 14, 12, 5.6, 0, 0, 0.4, 0.4, false],
    [-34, -24, 13, 5.6, 0, 0, -0.4, -0.4, false],
    [36, 22, 13, 5.6, 0, 0, 0.4, 0.4, false],
    [36, -20, 12, 5.6, 0, 0, 0.4, -0.4, false],
    [-18, 33, 11, 5.5, 0, 0, -0.4, 0.4, false],
    [21, -31, 12, 5.5, 0, 0, 0.4, -0.4, false],
  ];

  for (let i = 0; i < columns.length; i += 1) {
    const [dx, dz, h, r, lx, lz, sx, sz, hasObs] = columns[i];
    drawHexPrism(g, cx + dx, cz + dz, 0, h, r, (wx, wy, wz, t, isTop, isRim, isCorner) => {
      const q = qHash3(wx, wy, wz, 6043 + i * 7, BLOCK_Q);
      const riftDist = Math.abs((wx - cx) * 0.72 + (wz - cz) * 0.69 - Math.sin((wz - cz) * 0.08) * 4.0);
      if (isTop) {
        if (riftDist < 11.5 && isRim && q > 0.45) {
          return { color: pick(sulfurPal, clamp(0.32 + q * 0.62, 0, 0.99)), mat: 'sand' };
        }
        return { color: pick(rimAshlarPal, clamp(0.28 + q * 0.65, 0, 0.99)), mat: 'ashlar' };
      }
      // Glowing molten-amber fracture cracks visible on rift faces AND lower outer pillar joints!
      const onRiftCrack = riftDist < 8.5 && wy > 4 && wy < h - 6 && (Math.sin(wy * 0.24 + i) > 0.14);
      const onBaseCrack = wy >= 5 && wy <= 20 && Math.abs(Math.sin(wy * 0.35 + wx * 0.14 - wz * 0.11)) < 0.16 && q > 0.45;
      if (onRiftCrack || onBaseCrack) {
        return { color: pick(emberRunePal, clamp(0.22 + (1 - Math.min(1, riftDist / 16)) * 0.74, 0, 0.99)), mat: 'emissive_rune' };
      }
      if (hasObs && (isCorner || (riftDist < 13 && q > 0.58 && wy > 12))) {
        return { color: pick(obsidianPal, clamp(0.2 + t * 0.65 + (isCorner ? 0.18 : 0), 0, 0.99)), mat: 'glaze' };
      }
      const band = Math.floor(wy / 6) % 3;
      const shade = clamp(0.16 + t * 0.48 + band * 0.08 + (q - 0.5) * 0.16 + (isCorner ? 0.12 : 0), 0, 0.99);
      return {
        color: pick(isCorner && wy > 16 ? rimAshlarPal : basaltCorePal, shade),
        mat: isCorner && wy > 16 ? 'ashlar' : 'stone',
      };
    }, {
      rot: Math.PI / 6,
      leanX: lx,
      leanZ: lz,
      topSlopeX: sx,
      topSlopeZ: sz,
    });
  }

  // Dramatic molten-amber & glossy obsidian crystal blades erupting along full diagonal rift (360-deg visible!)
  const crystalVeins = [
    [[cx, 4, cz], [cx - 4, 58, cz + 4], 3.9, 0.25],
    [[cx + 6, 4, cz - 7], [cx + 14, 48, cz - 17], 3.6, 0.7],
    [[cx - 7, 4, cz + 7], [cx - 15, 44, cz + 17], 3.4, 1.15],
    [[cx + 2, 6, cz - 2], [cx + 11, 70, cz + 3], 3.1, 0.45],
    [[cx - 3, 6, cz + 1], [cx - 11, 66, cz - 4], 3.0, 0.9],
    [[cx - 14, 4, cz + 15], [cx - 24, 34, cz + 25], 2.9, 0.15],
    [[cx + 15, 4, cz - 15], [cx + 25, 36, cz - 25], 2.9, 0.6],
  ];
  for (const [bPt, tPt, rad, rot] of crystalVeins) {
    drawCrystalSpire(g, bPt, tPt, rad, {
      sides: 6,
      rot,
      tipStart: 0.60,
      sampleFn: (x, y, z, t, sector, isEdge, isCore) => {
        if (isCore || t > 0.56 || ((sector === 1 || sector === 4) && t > 0.18)) {
          return {
            color: pick(emberRunePal, clamp(0.18 + t * 0.8 + (isCore ? 0.12 : 0), 0, 0.99)),
            mat: 'emissive_rune',
          };
        }
        return {
          color: pick(obsidianPal, clamp(0.2 + (sector % 2 === 0 ? 0.2 : 0.55) + (isEdge ? 0.2 : 0), 0, 0.99)),
          mat: 'glaze',
        };
      },
    });
  }

  // Ochre-mustard sulfur fumarole crust collars ringing upward ledges near central glowing cleft
  for (let z = 12; z < dimZ - 12; z += 1) {
    for (let x = 12; x < dimX - 12; x += 1) {
      const riftDist = Math.abs((x - cx) * 0.72 + (z - cz) * 0.69 - Math.sin((z - cz) * 0.08) * 4.0);
      if (riftDist > 13.0) continue;
      const topY = findSurfaceY(g, x, z, 52, 4);
      if (topY < 4 || topY > 48) continue;
      const mk = matAt(g, x, topY, z);
      if (mk !== 'stone' && mk !== 'ashlar' && mk !== 'soil') continue;
      const q = qHash2(x, z, 6113, BLOCK_Q);
      if (q > 0.44 && !isSolidAt(g, x, topY + 1, z)) {
        safeSet(g, x, topY + 1, z, pick(sulfurPal, clamp(0.28 + q * 0.65, 0, 0.99)), 'sand');
      }
    }
  }

  return buildLandformHandle(ID_BASALT_CLUSTER, g, ctx, {
    subBiomeId: 'cinder_charred_thicket',
  });
}
