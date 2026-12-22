/**
 * @file src/content/packs/biomes/random_biome_landmarks/standalone/w7_wonder_c8_lnd_crevasse_blue_ice_cave.js
 * Wave S2W7B-W12 Seat 2 standalone micro-voxel biome landmark wonder:
 * `c8_lnd_crevasse_blue_ice_cave` (Crevasse Translucent Blue-Ice Cave).
 *
 * Tags: W-HYD
 * Ref motif: landmarkSpecs.js (`c8_lnd_crevasse_blue_ice_cave`, glacier_alpine).
 * Strictly 100% DRY closed-shell glacial meltwater basin inside the blue-ice crevasse.
 * Zero `three` imports, zero top-level eager `build()`/`grid()`, zero static water voxels.
 */

import { grid, paint, strand, finish } from '../../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c8_lnd_crevasse_blue_ice_cave';
export const VOXEL_SIZE = 0.05;

const W = 156;
const H = 136;
const D = 148;

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'blue_ice_melt_basin',
    closedShell: true,
    initialMass: 0,
    boundsLocal: Object.freeze({
      min: Object.freeze([-2.2, 0.25, -1.9]),
      max: Object.freeze([2.2, 0.95, 1.9]),
    }),
    maxDepthM: 0.7,
    capacityL: 11200,
    fluidKind: 'glacial_meltwater',
    temperatureC: 1,
  }),
]);

export const fluidSources = Object.freeze([
  Object.freeze({
    id: "blue_ice_drip_channel",
    kind: "glacial_seep",
    fluidKind: "water",
    targetContainerId: "blue_ice_melt_basin",
    position: Object.freeze([-0.9, 1.15, -1.1]),
    normal: Object.freeze([0.4529, -0.785, 0.4227]),
    thicknessM: 0.66,
    aeratedCore: true,
    flowVelocityMps: 1.35,
    causticDepthAbsorption: 0.45,
    plungePoolFoamAnchors: Object.freeze([
      Object.freeze({ position: Object.freeze([-0.4, 0.36, -0.5]), radiusM: 0.48 }),
      Object.freeze({ position: Object.freeze([0.35, 0.35, 0.15]), radiusM: 0.45 }),
      Object.freeze({ position: Object.freeze([1, 0.35, 0.65]), radiusM: 0.42 }),
    ]),
  }),
]);

export const atmosphereProfile = Object.freeze({
  biome: 'glacier_ice_crevasse',
  mood: 'translucent_polar_grotto',
  ambientTint: 0x7cb8d9,
  keyLightWarmth: 0.18,
  hazeDensity: 0.28,
  dustMotes: true,
  emissiveAccentHex: 0x8ce8ff,
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'ice_cave_inspect',
    role: 'inspect_wonder',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 1.4, y: 0.5, z: 2.75 }), yaw: -2.7 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.85, y: 0.85, z: 1.85 }), yaw: -2.7 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 1.65, y: 0.5, z: 3.05 }), yaw: -2.7 }),
  }),
  Object.freeze({
    id: 'water_draw',
    role: 'water_draw',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.45, z: 2.5 }), yaw: 3.1416 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.58, z: 1.75 }), yaw: 3.1416 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.45, z: 2.8 }), yaw: 3.1416 }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'ice_cave_clue',
      kind: 'clue',
      socket: 'ice_cave_inspect',
      at: Object.freeze([0.85, 0.85, 1.85]),
    }),
    Object.freeze({
      id: 'ice_cave_water_port',
      kind: 'water',
      socket: 'water_draw',
      at: Object.freeze([0, 0.58, 1.75]),
    }),
  ]),
});

function hash2i(x, z, seed = 139) {
  let h = (Math.imul(x, 374761393) + Math.imul(z, 668265263) + Math.imul(seed, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177) | 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}

function hash3i(x, y, z, seed = 277) {
  let h = (Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 2147483647) + Math.imul(seed, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177) | 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}

function smooth(t) {
  return t * t * (3 - 2 * t);
}

function fbm2(x, z, scale, seed = 53) {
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

  const paintIceDeep = paint('glaze', 0x2b6e94);
  const paintIceMid = paint('glaze', 0x4ca6d4);
  const paintIceBright = paint('glaze', 0x8ce8ff);
  const paintSnow = paint('plaster', 0xf0f6fa);
  const paintSnowShade = paint('plaster', 0xcadce8);
  const paintRock = paint('ashlar', 0x434d57);
  const paintBirch = paint('timber', 0xc9b08b);
  const paintLantern = paint('glaze', 0xffbe55);
  const paintIron = paint('metal', 0x3b424a);

  // 1. Grounded dry closed-shell glacial meltwater basin floor & irregular snow/rock rim
  for (let z = 6; z < D - 6; z++) {
    for (let x = 6; x < W - 6; x++) {
      const dx = (x - cx) / 68;
      const dz = (z - cz) / 64;
      const d = Math.hypot(dx, dz);
      const n = fbm2(x, z, 13, 19);
      const edgeWarp = (n - 0.5) * 0.16;
      if (d + edgeWarp > 1.0) continue;

      if (d >= 0.72) {
        // Closed snowbank + glacial slate rim sealing the dry basin
        const rimH = Math.round(14 + n * 6 + (z < cz ? 10 : 0));
        for (let y = 0; y <= rimH; y++) {
          const isTop = y >= rimH - 2;
          const col = isTop ? paintSnow(x, y, z) : (y < 6 ? paintRock(x, y, z) : paintSnowShade(x, y, z));
          g.set(x, y, z, col, y < 6 ? 'stone' : 'snow');
        }
      } else {
        // Strictly dry hollow glacial basin floor (zero static water voxels)
        const floorY = Math.max(2, Math.round(4 + n * 2.5));
        for (let y = 0; y <= floorY; y++) {
          g.set(x, y, z, y === floorY ? paintIceDeep(x, y, z) : paintRock(x, y, z), y === floorY ? 'ice' : 'stone');
        }
      }
    }
  }

  // Helper for organic glacial ice shading (crystalline facets & depth gradient, zero zebra striping!)
  const sampleGlacialIce = (x, y, z, outerH, isInner) => {
    const f1 = fbm2(x + z * 0.35, y * 0.85, 13, 149);
    const f2 = fbm2(x * 1.4 - y * 0.5, z + y * 0.3, 6.5, 229);
    const heightRatio = y / Math.max(20, outerH);
    const facet = f1 * 0.65 + f2 * 0.35 + (isInner ? 0.14 : 0) + (heightRatio - 0.45) * 0.25;
    if (facet > 0.66) return paintIceBright(x, y, z);
    if (facet > 0.38) return paintIceMid(x, y, z);
    return paintIceDeep(x, y, z);
  };

  // 2. Sculpted stepped blue-ice crevasse arch dome with faceted glacial rear crag (zero sheared back wall!)
  for (let z = 6; z <= D - 32; z++) {
    const zNorm = Math.max(0, (z - 16) / (D - 48)); // 0 rear .. 1 open front mouth
    const archPeakY = Math.round(112 - zNorm * 24 + Math.sin(z * 0.11) * 5);
    const archHalfW = Math.round(52 - (1 - zNorm) * 10);

    for (let x = Math.round(cx - archHalfW - 14); x <= Math.round(cx + archHalfW + 14); x++) {
      if (x < 4 || x >= W - 4) continue;
      const dx = (x - cx) / archHalfW;
      if (Math.abs(dx) > 1.25) continue;

      // Sculpted rear boundary: irregular jagged glacial fin buttresses & stepped slope toward z = 6
      const rearFacet = fbm2(x, z, 11, 181);
      const rearButtress = 10 + Math.abs(dx) * 14 + Math.sin(x * 0.17) * 5 + (rearFacet - 0.5) * 12;
      if (z < rearButtress) continue;

      const rearTaper = z < 44 ? Math.max(0.18, Math.min(1, (z - rearButtress) / Math.max(10, 44 - rearButtress))) : 1.0;
      const vaultBase = archPeakY * Math.sqrt(Math.max(0, 1 - Math.min(1, dx * dx)));
      const rawOuterH = (vaultBase + 14 + fbm2(x, z, 11, 61) * 10) * Math.pow(rearTaper, 0.55);
      // Stepped glacial serac ledges on the rear slope
      const outerH = Math.min(
        H - 2,
        z < 42 ? Math.max(12, Math.round(rawOuterH / 5) * 5 + Math.round((rearFacet - 0.5) * 3)) : Math.round(rawOuterH)
      );
      const vaultY = Math.round(vaultBase);

      // Recessed, stepped interior back wall (irregular crevasse depth instead of flat slab)
      const innerBackZ = 34 + Math.round((fbm2(x, 12, 9, 241) - 0.5) * 10 + Math.abs(dx) * 8);
      const isBackMass = z < innerBackZ;

      if (isBackMass) {
        // Carve natural vertical crevasse crevices into the rear glacier buttresses
        const creviceWave = fbm2(x, z, 7, 311);
        const startY = z > innerBackZ - 6 && creviceWave < 0.32 ? 12 : 4;
        for (let y = startY; y <= outerH; y++) {
          const isSnowCap = y >= outerH - 5 && rearTaper > 0.45;
          const isInnerFace = z >= innerBackZ - 3;
          if (isSnowCap) {
            g.set(x, y, z, y >= outerH - 2 ? paintSnow(x, y, z) : paintSnowShade(x, y, z), 'snow');
          } else {
            g.set(x, y, z, sampleGlacialIce(x, y, z, outerH, isInnerFace), 'ice');
          }
        }
      } else {
        const shellStart = Math.max(12, vaultY - 8);
        for (let y = shellStart; y <= outerH; y++) {
          if (y > H - 2) continue;
          const isSnowCap = y >= outerH - 5;
          const isInner = y <= shellStart + 3;
          if (isSnowCap) {
            g.set(x, y, z, y >= outerH - 2 ? paintSnow(x, y, z) : paintSnowShade(x, y, z), 'snow');
          } else {
            g.set(x, y, z, sampleGlacialIce(x, y, z, outerH, isInner), 'ice');
          }
        }
      }
    }
  }

  // 3. Hanging crystalline icicles along the cave mouth rim
  for (let i = -9; i <= 9; i++) {
    const ix = Math.round(cx + i * 5);
    const iz = Math.round(D - 34 - Math.abs(i) * 1.4);
    const dx = (ix - cx) / 52;
    const topY = Math.round(88 * Math.sqrt(Math.max(0.08, 1 - dx * dx)));
    const len = 10 + Math.round(hash2i(ix, iz, 409) * 18);
    for (let dy = 0; dy <= len; dy++) {
      if (topY - dy < 16) break;
      const r = Math.max(0.6, 2.0 * (1 - dy / len));
      for (let dz = -2; dz <= 2; dz++) {
        for (let dx2 = -2; dx2 <= 2; dx2++) {
          if (Math.hypot(dx2, dz) <= r) {
            g.set(
              ix + dx2,
              topY - dy,
              iz + dz,
              dy > len - 4 ? paintIceBright(ix + dx2, topY - dy, iz + dz) : paintIceMid(ix + dx2, topY - dy, iz + dz),
              'ice'
            );
          }
        }
      }
    }
  }

  // 4. Abandoned birch sled plank and warm windproof oil lantern on right snow ledge
  strand(
    g,
    [
      [Math.round(cx + 22), 18, Math.round(cz + 30)],
      [Math.round(cx + 30), 20, Math.round(cz + 16)],
      [Math.round(cx + 36), 23, Math.round(cz + 6)],
    ],
    paintBirch,
    2,
    'wood'
  );
  const lx = Math.round(cx + 20);
  const lz = Math.round(cz + 26);
  for (let y = 18; y <= 26; y++) {
    const isLamp = y >= 21 && y <= 24;
    g.set(lx, y, lz, isLamp ? paintLantern(lx, y, lz) : paintIron(lx, y, lz), isLamp ? 'emissive_lamp' : 'metal');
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
    tags: Object.freeze(['W-HYD', 'landmark', 'crevasse_blue_ice_cave']),
    atomicSpec,
    interactionSockets,
    atmosphereProfile,
    fluidContainers,
    fluidSources,
  });
}

export default build;
