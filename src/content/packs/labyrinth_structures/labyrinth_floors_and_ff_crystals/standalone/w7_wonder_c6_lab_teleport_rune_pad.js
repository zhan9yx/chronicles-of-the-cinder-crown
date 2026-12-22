/**
 * @file src/content/packs/labyrinth_structures/labyrinth_floors_and_ff_crystals/standalone/w7_wonder_c6_lab_teleport_rune_pad.js
 * Wave S2W7B-W10 Seat 2 standalone micro-voxel labyrinth wonder:
 * `c6_lab_teleport_rune_pad` (Labyrinth Teleport Rune Pad).
 *
 * Tags: W-DRY, W-ANOM
 * Zero `three` imports, zero top-level eager `build()`/`grid()`, zero static water voxels.
 */

import { grid, paint, strand, finish } from '../../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c6_lab_teleport_rune_pad';
export const VOXEL_SIZE = 0.05;

const W = 128;
const H = 96;
const D = 128;

export const anomalyOverrideSpec = Object.freeze({
  id: 'teleport_rune_pad_phase_surge',
  label: 'Arcane Teleport Rune Pad Phase Surge',
  eventGated: true,
  defaultActive: false,
  triggerTag: 'labyrinth_warp_activation',
  intensityRange: Object.freeze([0, 1]),
  visualChannels: Object.freeze(['rune_channel_emissive', 'pylon_crystal_pulse', 'arcane_mote_lift']),
  audioCue: 'rune_pad_harmonic_hum',
});

export const atmosphereProfile = Object.freeze({
  biome: 'labyrinth_rune_chamber',
  mood: 'dormant_arcane_threshold',
  ambientTint: 0x3b4963,
  keyLightWarmth: 0.42,
  hazeDensity: 0.24,
  dustMotes: true,
  emissiveAccentHex: 0x58d4ff,
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'rune_pad_inspect',
    role: 'inspect_wonder',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.4, z: 2.55 }), yaw: 3.1416 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.55, z: 1.8 }), yaw: 3.1416 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.4, z: 2.85 }), yaw: 3.1416 }),
  }),
  Object.freeze({
    id: 'rune_pad_center',
    role: 'anchor',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.45, z: 1.1 }), yaw: 3.1416 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.45, z: 0 }), yaw: 0 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.45, z: 1.3 }), yaw: 0 }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'rune_pad_clue',
      kind: 'clue',
      socket: 'rune_pad_inspect',
      at: Object.freeze([0, 0.55, 1.8]),
    }),
  ]),
});

function hash2i(x, z, seed = 101) {
  let h = (Math.imul(x, 374761393) + Math.imul(z, 668265263) + Math.imul(seed, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177) | 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}

function hash3i(x, y, z, seed = 211) {
  let h = (Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 2147483647) + Math.imul(seed, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177) | 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}

function smooth(t) {
  return t * t * (3 - 2 * t);
}

function fbm2(x, z, scale, seed = 17) {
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

  const paintDark = paint('ashlar', 0x303642);
  const paintMid = paint('ashlar', 0x454d5c);
  const paintTrim = paint('ashlar', 0x626c7e);
  const paintBrass = paint('metal', 0xb8964e);
  const paintBronze = paint('metal', 0x735b30);
  const paintRune = paint('glaze', 0x4fd2ff);
  const paintRuneCore = paint('glaze', 0xa8f0ff);
  const paintViolet = paint('glaze', 0x7d5cff);

  // 1. Grounded octagonal dais base (y = 0..8)
  for (let z = 0; z < D; z++) {
    for (let x = 0; x < W; x++) {
      const dx = x - cx;
      const dz = z - cz;
      const ax = Math.abs(dx);
      const az = Math.abs(dz);
      const oct = Math.max(ax, az, (ax + az) * 0.7071);
      const rad = Math.hypot(dx, dz);
      const n = fbm2(x, z, 11, 31);
      const chip = hash2i(x, z, 97);

      if (oct <= 56) {
        for (let y = 0; y <= 3; y++) {
          const wear = n > 0.62 ? paintMid(x, y, z) : paintDark(x, y, z);
          g.set(x, y, z, y === 3 && oct > 53 && chip > 0.72 ? paintTrim(x, y, z) : wear, 'mineral');
        }
      }

      // Second stepped tier
      if (oct <= 47) {
        for (let y = 4; y <= 6; y++) {
          const edgeTrim = oct >= 44.5;
          g.set(x, y, z, edgeTrim ? paintTrim(x, y, z) : (n > 0.5 ? paintMid(x, y, z) : paintDark(x, y, z)), 'mineral');
        }
      }

      // Main circular rune deck (y = 7..8)
      if (rad <= 41) {
        const ang = Math.atan2(dz, dx);
        const outerRing = rad >= 34.5 && rad <= 37.5;
        const innerRing = rad >= 21.5 && rad <= 24.0;
        const coreRing = rad >= 9.0 && rad <= 11.2;
        const spoke = Math.abs(Math.sin(ang * 4)) < 0.095 && rad >= 11.2 && rad <= 34.5;
        const diagGlyph = Math.abs(Math.sin(ang * 8 + 0.39)) < 0.08 && rad >= 24.0 && rad <= 34.5;
        const isRuneChannel = outerRing || innerRing || coreRing || spoke;

        g.set(x, 7, z, paintDark(x, 7, z), 'mineral');

        if (isRuneChannel) {
          const glowNoise = hash3i(x, 8, z, 409);
          const col = rad < 11.5
            ? paintRuneCore(x, 8, z)
            : (glowNoise > 0.35 ? paintRune(x, 8, z) : paintViolet(x, 8, z));
          g.set(x, 8, z, col, 'mineral');
        } else if (diagGlyph) {
          g.set(x, 8, z, paintBrass(x, 8, z), 'metal');
        } else if (rad >= 39.2) {
          g.set(x, 8, z, paintBronze(x, 8, z), 'metal');
        } else {
          const stoneVar = fbm2(x, z, 7, 53);
          g.set(x, 8, z, stoneVar > 0.55 ? paintMid(x, 8, z) : paintDark(x, 8, z), 'stone');
        }
      }
    }
  }

  // 2. Central brass compass boss (flush walkable ring inlay)
  for (let z = Math.floor(cz - 8); z <= Math.ceil(cz + 8); z++) {
    for (let x = Math.floor(cx - 8); x <= Math.ceil(cx + 8); x++) {
      const r = Math.hypot(x - cx, z - cz);
      if (r <= 6.5 && r >= 4.2) {
        g.set(x, 9, z, paintBrass(x, 9, z), 'metal');
      } else if (r < 4.2) {
        g.set(x, 9, z, paintRuneCore(x, 9, z), 'emissive_lamp');
      }
    }
  }

  // 3. Four beveled corner anchor pylons with crystal conduits
  const pylonOffsets = [
    [34, 34],
    [-34, 34],
    [34, -34],
    [-34, -34],
  ];

  for (let i = 0; i < pylonOffsets.length; i++) {
    const px = Math.round(cx + pylonOffsets[i][0]);
    const pz = Math.round(cz + pylonOffsets[i][1]);
    const dirX = -Math.sign(pylonOffsets[i][0]);
    const dirZ = -Math.sign(pylonOffsets[i][1]);

    // Grounded pylon pedestal
    for (let y = 0; y <= 14; y++) {
      const hw = y <= 5 ? 7 : (y <= 11 ? 6 : 5);
      for (let dz = -hw; dz <= hw; dz++) {
        for (let dx = -hw; dx <= hw; dx++) {
          if (Math.abs(dx) + Math.abs(dz) > hw * 2 - 2) continue;
          const isBand = y === 6 || y === 12;
          g.set(
            px + dx,
            y,
            pz + dz,
            isBand ? paintBronze(px + dx, y, pz + dz) : paintDark(px + dx, y, pz + dz),
            isBand ? 'metal' : 'metal'
          );
        }
      }
    }

    // Tapered obelisk shaft (y = 15..56)
    for (let y = 15; y <= 56; y++) {
      const t = (y - 15) / 41;
      const hw = Math.max(2, Math.round(4.6 - t * 2.2));
      for (let dz = -hw; dz <= hw; dz++) {
        for (let dx = -hw; dx <= hw; dx++) {
          if (Math.abs(dx) === hw && Math.abs(dz) === hw) continue;
          const inwardFace = (dx * dirX + dz * dirZ) >= hw - 0.5 && Math.abs(dx - dz * dirX * dirZ) <= 1;
          if (inwardFace && y >= 20 && y <= 48) {
            g.set(px + dx, y, pz + dz, y > 38 ? paintRuneCore(px + dx, y, pz + dz) : paintRune(px + dx, y, pz + dz), 'emissive_lamp');
          } else if (y === 24 || y === 36 || y === 47) {
            g.set(px + dx, y, pz + dz, paintBrass(px + dx, y, pz + dz), 'metal');
          } else {
            const chip = hash3i(px + dx, y, pz + dz, 71 + i);
            g.set(px + dx, y, pz + dz, chip > 0.65 ? paintTrim(px + dx, y, pz + dz) : paintMid(px + dx, y, pz + dz), 'mineral');
          }
        }
      }
    }

    // Crown crystal shard atop each pylon (y = 57..70)
    for (let y = 57; y <= 70; y++) {
      const t = (y - 57) / 13;
      const r = t < 0.4 ? 2.4 : Math.max(0.6, 2.4 * (1 - (t - 0.4) / 0.65));
      for (let dz = -3; dz <= 3; dz++) {
        for (let dx = -3; dx <= 3; dx++) {
          if (Math.hypot(dx, dz) <= r) {
            const c = t > 0.55 ? paintRuneCore(px + dx, y, pz + dz) : paintViolet(px + dx, y, pz + dz);
            g.set(px + dx, y, pz + dz, c, 'mineral');
          }
        }
      }
    }

    // Braided brass conduit rail arcing inward along the dais rim
    strand(
      g,
      [
        [px + dirX * 4, 16, pz + dirZ * 4],
        [px + dirX * 12, 11, pz + dirZ * 12],
        [px + dirX * 20, 8, pz + dirZ * 20],
      ],
      0xb8964e,
      1,
      'metal'
    );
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
    tags: Object.freeze(['W-DRY', 'W-ANOM', 'labyrinth', 'teleport_rune_pad']),
    atomicSpec,
    interactionSockets,
    atmosphereProfile,
    anomalyOverrideSpec,
    fluidContainers: Object.freeze([]),
    fluidSources: Object.freeze([]),
  });
}

export default build;
