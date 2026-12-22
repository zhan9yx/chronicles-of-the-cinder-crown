/**
 * @file src/content/packs/labyrinth_structures/deepwell_biomes_and_living_npcs/standalone/w7_wonder_c7_dw_sunken_hull_blackwater_cove.js
 * Wave S2W7B-W11 Seat 2 standalone micro-voxel deepwell wonder:
 * `c7_dw_sunken_hull_blackwater_cove` (Sunken Keel Blackwater Cove).
 *
 * Tags: W-HYD
 * Ref palette: deepwellBiomesAndCamps.js (`c7_dw_sunken_hull_blackwater_cove`, floors 61-66).
 * Strictly 100% DRY closed-shell cove basin framing the broken sunken timber ship keel.
 * Zero `three` imports, zero top-level eager `build()`/`grid()`, zero static water voxels.
 */

import { grid, paint, strand, finish } from '../../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c7_dw_sunken_hull_blackwater_cove';
export const VOXEL_SIZE = 0.05;

const W = 156;
const H = 112;
const D = 148;

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'blackwater_cove_basin',
    closedShell: true,
    initialMass: 0,
    boundsLocal: Object.freeze({
      min: Object.freeze([-2.9, 0.25, -2.5]),
      max: Object.freeze([2.9, 1.1, 2.5]),
    }),
    maxDepthM: 0.85,
    capacityL: 19200,
    fluidKind: 'subterranean_blackwater',
    temperatureC: 12,
  }),
]);

export const fluidSources = Object.freeze([
  Object.freeze({
    id: "blackwater_cove_seep",
    kind: "spring",
    fluidKind: "water",
    targetContainerId: "blackwater_cove_basin",
    position: Object.freeze([-2.2, 0.88, -1.6]),
    normal: Object.freeze([0.7827, -0.2208, 0.582]),
    thicknessM: 0.68,
    aeratedCore: true,
    flowVelocityMps: 1.45,
    causticDepthAbsorption: 0.42,
    plungePoolFoamAnchors: Object.freeze([
      Object.freeze({ position: Object.freeze([-1.1, 0.36, -0.8]), radiusM: 0.48 }),
      Object.freeze({ position: Object.freeze([0.2, 0.35, 0.1]), radiusM: 0.48 }),
      Object.freeze({ position: Object.freeze([1.4, 0.35, 0.9]), radiusM: 0.48 }),
    ]),
  }),
]);

export const atmosphereProfile = Object.freeze({
  biome: 'deepwell_blackwater_cove',
  mood: 'damp_wreckage_echo',
  ambientTint: 0x243b42,
  keyLightWarmth: 0.25,
  hazeDensity: 0.38,
  dustMotes: true,
  emissiveAccentHex: 0x6ce6b8,
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sunken_hull_inspect',
    role: 'inspect_wonder',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 2.35, y: 0.6, z: 2.2 }), yaw: -2.4 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 1.55, y: 1.05, z: 1.4 }), yaw: -2.4 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 2.6, y: 0.6, z: 2.45 }), yaw: -2.4 }),
  }),
  Object.freeze({
    id: 'water_draw',
    role: 'water_draw',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.4, z: 2.85 }), yaw: 3.1416 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.72, z: 2.1 }), yaw: 3.1416 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.4, z: 3.15 }), yaw: 3.1416 }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'sunken_hull_clue',
      kind: 'clue',
      socket: 'sunken_hull_inspect',
      at: Object.freeze([1.55, 1.05, 1.4]),
    }),
    Object.freeze({
      id: 'blackwater_cove_water_port',
      kind: 'water',
      socket: 'water_draw',
      at: Object.freeze([0, 0.72, 2.1]),
    }),
  ]),
});

function hash2i(x, z, seed = 163) {
  let h = (Math.imul(x, 374761393) + Math.imul(z, 668265263) + Math.imul(seed, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177) | 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}

function hash3i(x, y, z, seed = 317) {
  let h = (Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 2147483647) + Math.imul(seed, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177) | 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}

function smooth(t) {
  return t * t * (3 - 2 * t);
}

function fbm2(x, z, scale, seed = 73) {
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

  // Palette from deepwellBiomesAndCamps.js `c7_dw_sunken_hull_blackwater_cove`
  const paintRockDark = paint('ashlar', 0x242b2e);
  const paintRockMid = paint('ashlar', 0x343d42);
  const paintRockLight = paint('ashlar', 0x475359);
  const paintBallast = paint('ashlar', 0x7a8587);
  const paintMoss = paint('thatch', 0x2f5e4e);
  const paintWoodDark = paint('timber', 0x3b2b1e);
  const paintWoodMid = paint('timber', 0x523c2b);
  const paintWoodLight = paint('timber', 0x6b4f39);
  const paintBioGlow = paint('glaze', 0x6ce6b8);
  const paintBioMid = paint('glaze', 0x49b395);

  // 1. Dry closed-shell rocky blackwater cove basin (zero static water voxels)
  for (let z = 6; z < D - 6; z++) {
    for (let x = 6; x < W - 6; x++) {
      const dx = (x - cx) / 68;
      const dz = (z - cz) / 64;
      const ellip = Math.hypot(dx, dz);
      const n = fbm2(x, z, 12, 19);
      if (ellip > 1.0) continue;

      if (ellip >= 0.8) {
        // Thick closed outer cove wall sealing the dry basin
        const backBias = Math.max(0, (cz - z) / 64) * 24;
        const rimH = Math.round(22 + backBias + n * 7);
        for (let y = 0; y <= rimH; y++) {
          let col;
          let mat = 'stone';
          if (y >= rimH - 2 && n > 0.58) {
            col = paintMoss(x, y, z);
          } else if (y > 10 && y < rimH - 4 && hash3i(x, y, z, 83) > 0.96) {
            col = paintBioMid(x, y, z);
            mat = 'crystal';
          } else {
            col = hash3i(x, y, z, 41) > 0.55 ? paintRockLight(x, y, z) : (y < 6 ? paintRockDark(x, y, z) : paintRockMid(x, y, z));
          }
          g.set(x, y, z, col, mat);
        }
      } else {
        // Strictly dry hollow floor inside the cove with ballast stone shoals
        const floorY = Math.max(2, Math.round(4 + n * 3.0));
        for (let y = 0; y <= floorY; y++) {
          const isBallast = y === floorY && fbm2(x, z, 6, 131) > 0.66;
          g.set(x, y, z, isBallast ? paintBallast(x, y, z) : paintRockDark(x, y, z), 'basalt');
        }
      }
    }
  }

  // 2. Half-buried tilted wooden ship hull keel & curved ribs resting in the dry cove bed
  const shipCx = cx + 4;
  const shipCz = cz - 2;
  const halfLen = 40;
  for (let i = -halfLen; i <= halfLen; i++) {
    const t = i / halfLen; // -1 stern .. +1 bow
    const widthProfile = Math.max(2, Math.round(Math.cos(t * Math.PI * 0.5) * 18));
    const bowLift = t > 0.15 ? Math.round((t - 0.15) * 18) : Math.round((-t) * 5);

    // Keel spine beam rotated slightly in XZ
    const kx = Math.round(shipCx + i * 0.88);
    const kz = Math.round(shipCz + i * 0.42);
    const ky = 6 + bowLift;
    for (let dy = 0; dy <= 3; dy++) {
      g.set(kx, ky + dy, kz, paintWoodDark(kx, ky + dy, kz), 'wood');
      g.set(kx, ky + dy, kz + 1, paintWoodDark(kx, ky + dy, kz + 1), 'wood');
    }

    // Broken curved hull ribs and side planks
    const ribStep = Math.round(i + halfLen);
    const isMajorRib = ribStep === 0 || ribStep === 12 || ribStep === 24 || ribStep === 36 || ribStep === 48 || ribStep === 60 || ribStep === 72;
    for (const side of [-1, 1]) {
      const hullH = Math.max(6, Math.round(24 - Math.abs(t) * 10 - (side === 1 && t < 0 ? 7 : 0)));
      for (let h = 0; h <= hullH; h++) {
        const ht = h / 24;
        const spread = widthProfile * Math.sin(Math.min(1, ht * 1.1) * Math.PI * 0.5) + 1;
        const rx = Math.round(kx - side * spread * 0.42);
        const rz = Math.round(kz + side * spread * 0.88);
        const ry = ky + h;
        const rotHole = hash3i(rx, ry, rz, 223) > 0.88 && h > 8;
        if (rotHole && !isMajorRib) continue;

        const isGlowMoss = h >= 6 && h <= 16 && hash3i(rx, ry, rz, 337) > 0.91;
        const col = isGlowMoss
          ? (hash2i(rx, rz, 419) > 0.5 ? paintBioGlow(rx, ry, rz) : paintBioMid(rx, ry, rz))
          : (isMajorRib ? paintWoodLight(rx, ry, rz) : paintWoodMid(rx, ry, rz));
        g.set(rx, ry, rz, col, isGlowMoss ? 'emissive_lamp' : 'stone');
        g.set(rx + 1, ry, rz, paintWoodDark(rx + 1, ry, rz), 'wood');
      }
    }
  }

  // 3. Snapped main mast leaning out of the wreckage
  strand(
    g,
    [
      [Math.round(shipCx - 6), 12, Math.round(shipCz - 2)],
      [Math.round(shipCx - 10), 48, Math.round(shipCz - 8)],
      [Math.round(shipCx - 15), 78, Math.round(shipCz - 13)],
    ],
    0x523c2b,
    3,
    'stone'
  );
  // Broken yardarm crossbar
  strand(
    g,
    [
      [Math.round(shipCx - 28), 58, Math.round(shipCz - 14)],
      [Math.round(shipCx - 11), 54, Math.round(shipCz - 9)],
      [Math.round(shipCx + 6), 49, Math.round(shipCz - 3)],
    ],
    0x6b4f39,
    2,
    'stone'
  );

  // 4. Dry ballast stone stepping piers toward the bow
  const stones = [
    [Math.round(cx - 24), Math.round(cz + 24), 5],
    [Math.round(cx - 10), Math.round(cz + 28), 4.5],
    [Math.round(cx + 6), Math.round(cz + 26), 5],
  ];
  for (const [sx, sz, sr] of stones) {
    for (let dz = -6; dz <= 6; dz++) {
      for (let dx = -6; dx <= 6; dx++) {
        if (Math.hypot(dx, dz) <= sr) {
          for (let y = 0; y <= 9; y++) {
            g.set(sx + dx, y, sz + dz, y === 9 ? paintMoss(sx + dx, y, sz + dz) : paintBallast(sx + dx, y, sz + dz), 'moss');
          }
        }
      }
    }
  }

  return g;
}

export function buildVisual(ctx = {}) {
  return build(entryId, ctx);
}

export function build(id = entryId, ctx = {}) {
  const g = buildGrid();
  return finish(id, g, ctx, {
    entryId,
    tags: Object.freeze(['W-HYD', 'deepwell', 'sunken_hull_blackwater_cove']),
    atomicSpec,
    interactionSockets,
    atmosphereProfile,
    fluidContainers,
    fluidSources,
  });
}

export default build;
