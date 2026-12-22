/**
 * @file src/content/packs/labyrinth_structures/deepwell_biomes_and_living_npcs/standalone/w7_wonder_c7_dw_boiling_spring_steam_bridge.js
 * Wave S2W7B-W10 Seat 2 standalone micro-voxel deepwell wonder:
 * `c7_dw_boiling_spring_steam_bridge` (Sulfur Boiling Spring Steam Span).
 *
 * Tags: W-HYD
 * Ref palette: deepwellBiomesAndCamps.js (`c7_dw_boiling_spring_steam_bridge`, floors 43-48).
 * Strictly 100% DRY hollow boiling spring gorge beneath the stone/timber arch bridge.
 * Runtime fluid fills the closed-shell container via `fluidContainers` + `fluidSources`.
 * Zero `three` imports, zero top-level eager `build()`/`grid()`, zero static water voxels.
 */

import { grid, paint, strand, finish } from '../../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c7_dw_boiling_spring_steam_bridge';
export const VOXEL_SIZE = 0.05;

const W = 156;
const H = 112;
const D = 136;

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'boiling_spring_gorge_basin',
    closedShell: true,
    initialMass: 0,
    boundsLocal: Object.freeze({
      min: Object.freeze([-2.8, 0.25, -2.0]),
      max: Object.freeze([2.8, 1.15, 2.0]),
    }),
    maxDepthM: 0.9,
    capacityL: 16800,
    fluidKind: 'thermal_sulfur_spring',
    temperatureC: 78,
  }),
]);

export const fluidSources = Object.freeze([
  Object.freeze({
    id: "boiling_spring_vent_jet",
    kind: "spring",
    fluidKind: "oil",
    targetContainerId: "boiling_spring_gorge_basin",
    position: Object.freeze([-1.9, 0.92, -0.6]),
    normal: Object.freeze([0.9259, -0.2516, 0.2818]),
    thicknessM: 0.72,
    aeratedCore: true,
    flowVelocityMps: 2.15,
    causticDepthAbsorption: 0.36,
    plungePoolFoamAnchors: Object.freeze([
      Object.freeze({ position: Object.freeze([-0.9, 0.42, -0.35]), radiusM: 0.48 }),
      Object.freeze({ position: Object.freeze([0.1, 0.4, 0.05]), radiusM: 0.48 }),
      Object.freeze({ position: Object.freeze([1.4, 0.38, 0.3]), radiusM: 0.48 }),
    ]),
  }),
]);

export const atmosphereProfile = Object.freeze({
  biome: 'deepwell_geothermal_spring',
  mood: 'steaming_sulfur_gorge',
  ambientTint: 0x5c5b3e,
  keyLightWarmth: 0.62,
  hazeDensity: 0.44,
  dustMotes: true,
  emissiveAccentHex: 0x48b8a0,
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'steam_bridge_inspect',
    role: 'inspect_wonder',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -3.2, y: 1.9, z: 0 }), yaw: 1.5708 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -2.4, y: 2.35, z: 0 }), yaw: 1.5708 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -3.45, y: 1.9, z: 0 }), yaw: 1.5708 }),
  }),
  Object.freeze({
    id: 'water_draw',
    role: 'water_draw',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.45, z: 2.65 }), yaw: 3.1416 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.1, z: 1.9 }), yaw: 3.1416 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.45, z: 2.95 }), yaw: 3.1416 }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'steam_bridge_clue',
      kind: 'clue',
      socket: 'steam_bridge_inspect',
      at: Object.freeze([-2.4, 2.35, 0]),
    }),
    Object.freeze({
      id: 'boiling_spring_water_port',
      kind: 'water',
      socket: 'water_draw',
      at: Object.freeze([0, 1.1, 1.9]),
    }),
  ]),
});

function hash2i(x, z, seed = 191) {
  let h = (Math.imul(x, 374761393) + Math.imul(z, 668265263) + Math.imul(seed, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177) | 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}

function hash3i(x, y, z, seed = 283) {
  let h = (Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 2147483647) + Math.imul(seed, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177) | 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}

function smooth(t) {
  return t * t * (3 - 2 * t);
}

function fbm2(x, z, scale, seed = 67) {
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

  // Palette from deepwellBiomesAndCamps.js `c7_dw_boiling_spring_steam_bridge`
  const paintBasaltDark = paint('ashlar', 0x383430);
  const paintBasaltMid = paint('ashlar', 0x4f4a45);
  const paintBasaltLight = paint('ashlar', 0x696157);
  const paintSulfur = paint('plaster', 0x7d7a3b);
  const paintSulfurBright = paint('glaze', 0xf5c84c);
  const paintSulfurAmber = paint('glaze', 0xd98236);
  const paintTimber = paint('timber', 0x634832);
  const paintIron = paint('metal', 0x495259);
  const paintIronDark = paint('metal', 0x353c42);
  const paintBrass = paint('metal', 0xb89644);
  const paintMineralTeal = paint('glaze', 0x48b8a0);

  // 1. Dry closed-wall hollow boiling-spring gorge basin + abutment banks
  // Basin floor at y = 0..4, closed outer walls at perimeter rising to y = 24
  for (let z = 8; z < D - 8; z++) {
    for (let x = 8; x < W - 8; x++) {
      const dx = (x - cx) / 68;
      const dz = (z - cz) / 58;
      const ellip = Math.hypot(dx, dz);
      const n = fbm2(x, z, 11, 23);
      if (ellip > 1.0) continue;

      const isRim = ellip >= 0.78;
      const isAbutmentBank = Math.abs(x - cx) >= 42 && Math.abs(z - cz) <= 30;
      const gorgeInner = Math.abs(x - cx) < 52 && Math.abs(z - cz) < 38;

      if (isAbutmentBank) {
        const bankY = Math.round(32 + n * 6);
        for (let y = 0; y <= bankY; y++) {
          const isSulfur = y >= bankY - 2 && n > 0.62;
          g.set(
            x,
            y,
            z,
            isSulfur ? paintSulfur(x, y, z) : (y > 22 ? paintBasaltLight(x, y, z) : paintBasaltMid(x, y, z)),
            'basalt'
          );
        }
      } else if (isRim) {
        // Thick closed outer wall sealing the dry gorge basin
        const rimH = Math.round(23 + n * 5);
        for (let y = 0; y <= rimH; y++) {
          let col;
          let mat = 'moss';
          if (y >= rimH - 2 && n > 0.56) {
            col = n > 0.76 ? paintSulfurBright(x, y, z) : paintSulfur(x, y, z);
            mat = n > 0.76 ? 'emissive_lamp' : 'moss';
          } else if (y === 12 && hash2i(x, z, 61) > 0.62) {
            col = paintMineralTeal(x, y, z);
            mat = 'crystal';
          } else {
            col = hash3i(x, y, z, 37) > 0.5 ? paintBasaltMid(x, y, z) : paintBasaltDark(x, y, z);
          }
          g.set(x, y, z, col, mat);
        }
      } else if (gorgeInner) {
        // Strictly dry hollow floor inside the gorge (zero water voxels!)
        const floorY = Math.max(2, Math.round(4 + n * 2.5));
        for (let y = 0; y <= floorY; y++) {
          const col = y === floorY && n > 0.68
            ? paintSulfur(x, y, z)
            : (y === floorY && hash2i(x, z, 113) > 0.86 ? paintMineralTeal(x, y, z) : paintBasaltDark(x, y, z));
          g.set(x, y, z, col, 'moss');
        }
      }
    }
  }

  // 2. Arched basalt & timber steam bridge spanning the hollow gorge (X axis)
  const spanHalfW = 54;
  const deckHalfD = 14;
  for (let x = Math.round(cx - spanHalfW); x <= Math.round(cx + spanHalfW); x++) {
    const nx = (x - cx) / spanHalfW;
    const archRise = Math.round((1 - nx * nx) * 14);
    const deckY = 38 + archRise;
    const archBottomY = 24 + Math.round((1 - nx * nx) * 18);

    for (let z = Math.round(cz - deckHalfD); z <= Math.round(cz + deckHalfD); z++) {
      const dz = Math.abs(z - cz);
      const isParapet = dz >= deckHalfD - 2;

      // Stone arch soffit ribs along bridge underside
      for (let y = archBottomY; y < deckY; y++) {
        if (dz >= deckHalfD - 3 || Math.abs(x - cx) > 38) {
          g.set(x, y, z, (y === archBottomY ? paintBasaltDark(x, y, z) : paintBasaltMid(x, y, z)), 'basalt');
        } else if (y >= deckY - 3) {
          g.set(x, y, z, paintBasaltDark(x, y, z), 'basalt');
        }
      }

      // Timber plank bridge deck + wet mineral patina
      if (!isParapet) {
        const plankTone = hash2i(Math.floor(x / 3), Math.floor(z / 6), 401);
        g.set(x, deckY, z, plankTone > 0.62 ? paintBasaltLight(x, deckY, z) : paintTimber(x, deckY, z), 'basalt');
      } else {
        // Low basalt parapets with brass studs
        const paraH = deckY + 6 + (Math.abs(x - cx) < 4 || Math.abs(Math.abs(x - cx) - 27) < 3 ? 2 : 0);
        for (let y = deckY; y <= paraH; y++) {
          const isCap = y === paraH;
          g.set(x, y, z, isCap ? paintBasaltLight(x, y, z) : paintBasaltMid(x, y, z), 'basalt');
        }
      }
    }
  }

  // 3. Iron heat-drying racks and stone lantern niches at both bridgeheads
  const bridgeheads = [
    Math.round(cx - 48),
    Math.round(cx + 48),
  ];
  for (let i = 0; i < bridgeheads.length; i++) {
    const bx = bridgeheads[i];
    const baseY = 38;
    for (const side of [-1, 1]) {
      const bz = Math.round(cz + side * 12);
      // Stone lantern pillar
      for (let y = baseY; y <= baseY + 26; y++) {
        for (let dz = -2; dz <= 2; dz++) {
          for (let dx = -2; dx <= 2; dx++) {
            if (Math.abs(dx) === 2 && Math.abs(dz) === 2) continue;
            const inLantern = y >= baseY + 18 && y <= baseY + 22 && Math.abs(dx) <= 1 && Math.abs(dz) <= 1;
            if (inLantern) {
              g.set(bx + dx, y, bz + dz, paintSulfurBright(bx + dx, y, bz + dz), 'crystal');
            } else if (y === baseY + 17 || y === baseY + 23) {
              g.set(bx + dx, y, bz + dz, paintBrass(bx + dx, y, bz + dz), 'metal');
            } else {
              g.set(bx + dx, y, bz + dz, paintIronDark(bx + dx, y, bz + dz), 'metal');
            }
          }
        }
      }
    }
    // Overhead iron drying frame bar connecting the two bridgehead posts
    strand(
      g,
      [
        [bx, baseY + 21, Math.round(cz - 10)],
        [bx, baseY + 23, Math.round(cz)],
        [bx, baseY + 21, Math.round(cz + 10)],
      ],
      0x495259,
      1,
      'metal'
    );
  }

  // 4. Dry sulfur vent chimney at the west end of the gorge (aligns with fluidSources originLocal)
  const vx = Math.round(cx - 38);
  const vz = Math.round(cz - 12);
  for (let y = 3; y <= 20; y++) {
    const rad = Math.max(4, 9 - (y - 3) * 0.25);
    for (let dz = -10; dz <= 10; dz++) {
      for (let dx = -10; dx <= 10; dx++) {
        const d = Math.hypot(dx, dz);
        if (d > rad || d < rad - 2.6) continue;
        const c = y > 16 ? paintSulfurAmber(vx + dx, y, vz + dz) : paintSulfur(vx + dx, y, vz + dz);
        g.set(vx + dx, y, vz + dz, c, y > 16 ? 'emissive_lamp' : 'moss');
      }
    }
  }

  // Suppress unused warning on paintIron while keeping full palette coherence
  void paintIron;

  return g;
}

export function buildVisual(ctx = {}) {
  return build(entryId, ctx);
}

export function build(id = entryId, ctx = {}) {
  const g = buildGrid();
  return finish(id, g, ctx, {
    entryId,
    tags: Object.freeze(['W-HYD', 'deepwell', 'boiling_spring_steam_bridge']),
    atomicSpec,
    interactionSockets,
    atmosphereProfile,
    fluidContainers,
    fluidSources,
  });
}

export default build;
