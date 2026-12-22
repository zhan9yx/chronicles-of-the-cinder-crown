/**
 * @file src/content/packs/biomes/random_biome_landmarks/standalone/w7_wonder_c8_lnd_megabeast_rib_slope.js
 * Wave S2W7B-W12 Seat 2 standalone micro-voxel biome landmark wonder:
 * `c8_lnd_megabeast_rib_slope` (Sun-Bleached Megabeast Rib Slope).
 *
 * Tags: W-DRY
 * Ref motif: landmarkSpecs.js (`c8_lnd_megabeast_rib_slope`, redstone_badland).
 * Zero `three` imports, zero top-level eager `build()`/`grid()`, zero static water voxels.
 */

import { grid, paint, strand, finish } from '../../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c8_lnd_megabeast_rib_slope';
export const VOXEL_SIZE = 0.05;

const W = 156;
const H = 136;
const D = 148;

export const atmosphereProfile = Object.freeze({
  biome: 'steppe_bone_valley',
  mood: 'sun_bleached_colossus',
  ambientTint: 0x99886e,
  keyLightWarmth: 0.76,
  hazeDensity: 0.22,
  dustMotes: true,
  emissiveAccentHex: 0xded6c1,
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'megabeast_rib_inspect',
    role: 'inspect_wonder',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.4, z: 2.9 }), yaw: 3.1416 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.9, z: 1.95 }), yaw: 3.1416 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.4, z: 3.2 }), yaw: 3.1416 }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'megabeast_rib_clue',
      kind: 'clue',
      socket: 'megabeast_rib_inspect',
      at: Object.freeze([0, 0.9, 1.95]),
    }),
  ]),
});

function hash2i(x, z, seed = 167) {
  let h = (Math.imul(x, 374761393) + Math.imul(z, 668265263) + Math.imul(seed, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177) | 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}

function hash3i(x, y, z, seed = 313) {
  let h = (Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 2147483647) + Math.imul(seed, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177) | 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}

function smooth(t) {
  return t * t * (3 - 2 * t);
}

function fbm2(x, z, scale, seed = 47) {
  const sx = x / scale;
  const sz = z / scale;
  const xi = Math.floor(sx);
  const zi = Math.floor(sz);
  const xf = smooth(sx - xi);
  const zf = smooth(sz - zi);
  const n00 = hash2i(xi, zi, seed);
  const n10 = hash2i(xi + 1, zi, seed);
  const n01 = hash2i(xi, zi + 1, seed);
  const n11 = hash2i(xi + 1, zi + 1, seed);
  const nx0 = n00 + (n10 - n00) * xf;
  const nx1 = n01 + (n11 - n01) * xf;
  return nx0 + (nx1 - nx0) * zf;
}

function buildGrid() {
  const g = grid(W, H, D, VOXEL_SIZE);
  const cx = W * 0.5;
  const cz = D * 0.5;

  const paintSoilDark = paint('ashlar', 0x694c37);
  const paintSoilMid = paint('ashlar', 0x8a6549);
  const paintGrass = paint('thatch', 0x6e7540);
  const paintBonePale = paint('plaster', 0xebe6d8);
  const paintBoneMid = paint('plaster', 0xd1c7b0);
  const paintBoneShade = paint('ashlar', 0xa89b82);
  const paintMoss = paint('thatch', 0x557343);
  const paintAsh = paint('plaster', 0x59544e);
  const paintStone = paint('ashlar', 0x615a50);

  // 1. Sloped badland hillside rising toward -Z (y = 0..24)
  for (let z = 6; z < D - 6; z++) {
    for (let x = 6; x < W - 6; x++) {
      const dx = (x - cx) / 70;
      const dz = (z - cz) / 66;
      const d = Math.hypot(dx, dz);
      const warp = fbm2(x, z, 15, 23) * 0.18 - 0.09;
      if (d + warp > 1.0) continue;

      const slope = Math.max(0, (D - 10 - z) / (D - 20));
      const topY = Math.max(3, Math.round(5 + slope * 18 + fbm2(x, z, 10, 53) * 4));
      for (let y = 0; y <= topY; y++) {
        const isTop = y === topY;
        const grass = isTop && fbm2(x, z, 7, 89) > 0.54;
        g.set(x, y, z, grass ? paintGrass(x, y, z) : (isTop ? paintSoilMid(x, y, z) : paintSoilDark(x, y, z)), 'leaf');
      }
    }
  }

  // 2. Half-buried colossal vertebral spine ridge along the central slope
  for (let i = -4; i <= 4; i++) {
    const vz = Math.round(cz + i * 11);
    const slope = Math.max(0, (D - 10 - vz) / (D - 20));
    const vy = Math.round(9 + slope * 18);
    for (let dz = -4; dz <= 4; dz++) {
      for (let dx = -6; dx <= 6; dx++) {
        for (let dy = -3; dy <= 5; dy++) {
          if (Math.hypot(dx / 6, dy / 4.5, dz / 4) <= 1.0) {
            const c = dy > 2 ? paintBonePale(cx + dx, vy + dy, vz + dz) : paintBoneMid(cx + dx, vy + dy, vz + dz);
            g.set(Math.round(cx + dx), vy + dy, vz + dz, c, 'stone');
          }
        }
      }
    }
  }

  // 3. Five pairs of towering sun-bleached megabeast ribs arcing like a colonnade
  const ribZOffsets = [-40, -20, 0, 20, 40];
  for (let ri = 0; ri < ribZOffsets.length; ri++) {
    const rzBase = Math.round(cz + ribZOffsets[ri]);
    const slope = Math.max(0, (D - 10 - rzBase) / (D - 20));
    const baseY = Math.round(10 + slope * 18);
    const spanScale = 1 - Math.abs(ri - 2) * 0.14;
    const ribHalfSpan = Math.round(44 * spanScale);
    const ribHeight = Math.round(82 * spanScale);

    for (const side of [-1, 1]) {
      const broken = (ri === 0 && side === 1) || (ri === 4 && side === -1);
      const tMax = broken ? 0.68 : 0.94;
      const steps = 42;
      for (let s = 0; s <= steps; s++) {
        const t = (s / steps) * tMax;
        // Graceful curved rib sweeping outward then arching inward near apex
        const xOff = side * Math.round(Math.sin(t * Math.PI * 0.85) * ribHalfSpan);
        const yOff = Math.round(Math.sin(t * Math.PI * 0.56) * ribHeight);
        const zOff = Math.round(Math.sin(t * Math.PI) * 6 * (ri - 2) * 0.25);
        const rad = Math.max(2.0, (4.8 - t * 2.2) * (0.85 + 0.15 * spanScale));

        const px = Math.round(cx + xOff);
        const py = baseY + yOff;
        const pz = rzBase + zOff;

        const rCeil = Math.ceil(rad);
        for (let dy = -rCeil; dy <= rCeil; dy++) {
          for (let dz = -rCeil; dz <= rCeil; dz++) {
            for (let dx = -rCeil; dx <= rCeil; dx++) {
              if (Math.hypot(dx, dy, dz) > rad) continue;
              const wx = px + dx, wy = py + dy, wz = pz + dz;
              if (wx < 0 || wx >= W || wy < 0 || wy >= H || wz < 0 || wz >= D) continue;
              const mossSpot = t < 0.28 && hash3i(wx, wy, wz, 421 + ri) > 0.82;
              const col = mossSpot
                ? paintMoss(wx, wy, wz)
                : (dy > 0 ? paintBonePale(wx, wy, wz) : (hash3i(wx, wy, wz, 331) > 0.45 ? paintBoneMid(wx, wy, wz) : paintBoneShade(wx, wy, wz)));
              g.set(wx, wy, wz, col, 'stone');
            }
          }
        }
      }
    }
  }

  // 4. Cold herbalist ash campfire ring tucked beneath the rib shade
  const fx = Math.round(cx + 8);
  const fz = Math.round(cz + 8);
  const fy = 14;
  for (let dz = -6; dz <= 6; dz++) {
    for (let dx = -6; dx <= 6; dx++) {
      const d = Math.hypot(dx, dz);
      if (d <= 6 && d >= 4.2) {
        g.set(fx + dx, fy, fz + dz, paintStone(fx + dx, fy, fz + dz), 'stone');
        g.set(fx + dx, fy + 1, fz + dz, paintStone(fx + dx, fy + 1, fz + dz), 'stone');
      } else if (d < 4.2) {
        g.set(fx + dx, fy, fz + dz, paintAsh(fx + dx, fy, fz + dz), 'stone');
      }
    }
  }

  // Small weathered bone rib fragment resting beside the ash ring
  strand(
    g,
    [
      [fx - 12, fy + 1, fz - 4],
      [fx - 8, fy + 3, fz + 2],
      [fx - 4, fy + 1, fz + 8],
    ],
    0xebe6d8,
    1,
    'stone'
  );

  return g;
}

export function buildVisual(ctx = {}) {
  return build(entryId, ctx);
}

export function build(id = entryId, ctx = {}) {
  const g = buildGrid();
  return finish(id, g, ctx, {
    entryId,
    tags: Object.freeze(['W-DRY', 'landmark', 'megabeast_rib_slope']),
    atomicSpec,
    interactionSockets,
    atmosphereProfile,
    fluidContainers: Object.freeze([]),
    fluidSources: Object.freeze([]),
  });
}

export default build;
