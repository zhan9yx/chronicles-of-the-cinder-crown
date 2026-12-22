/**
 * @file src/content/packs/buildings_civic/warfront_and_calamity_setpieces/standalone/w7_wonder_c8_war_amethyst_erosion_cluster.js
 * Wave S2W7B-W13 Seat 2 standalone micro-voxel warfront wonder:
 * `c8_war_amethyst_erosion_cluster` (Amethyst Calamity Erosion Cluster).
 *
 * Tags: W-DRY, W-ANOM
 * Ref palette: warfrontSetpieceProps.js (`c8_war_amethyst_erosion_cluster`).
 * Zero `three` imports, zero top-level eager `build()`/`grid()`, zero static water voxels.
 */

import { grid, paint, strand, finish } from '../../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c8_war_amethyst_erosion_cluster';
export const VOXEL_SIZE = 0.05;

const W = 136;
const H = 136;
const D = 132;

export const anomalyOverrideSpec = Object.freeze({
  id: 'amethyst_calamity_resonance_pulse',
  label: 'Amethyst Calamity Erosion Resonance Pulse',
  eventGated: true,
  defaultActive: false,
  triggerTag: 'calamity_tide_escalation',
  intensityRange: Object.freeze([0, 1]),
  visualChannels: Object.freeze(['crystal_tip_emissive', 'fissure_violet_bloom', 'spore_ash_drift']),
  audioCue: 'amethyst_harmonic_crack',
});

export const atmosphereProfile = Object.freeze({
  biome: 'warfront_calamity_fissure',
  mood: 'ominous_violet_crystal_breach',
  ambientTint: 0x4b3f5e,
  keyLightWarmth: 0.3,
  hazeDensity: 0.32,
  dustMotes: true,
  emissiveAccentHex: 0xc98fff,
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'amethyst_cluster_inspect',
    role: 'inspect_wonder',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.6, y: 0.35, z: 2.75 }), yaw: -2.9 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.4, y: 0.85, z: 1.85 }), yaw: -2.9 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.8, y: 0.35, z: 3.05 }), yaw: -2.9 }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'amethyst_cluster_clue',
      kind: 'clue',
      socket: 'amethyst_cluster_inspect',
      at: Object.freeze([0.4, 0.85, 1.85]),
    }),
  ]),
});

function hash2i(x, z, seed = 113) {
  let h = (Math.imul(x, 374761393) + Math.imul(z, 668265263) + Math.imul(seed, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177) | 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}

function hash3i(x, y, z, seed = 239) {
  let h = (Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 2147483647) + Math.imul(seed, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177) | 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}

function smooth(t) {
  return t * t * (3 - 2 * t);
}

function fbm2(x, z, scale, seed = 41) {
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

  // Palette from warfrontSetpieceProps.js (`c8_war_amethyst_erosion_cluster`)
  const paintAshDark = paint('ashlar', 0x32303a);
  const paintAshMid = paint('ashlar', 0x454250);
  const paintWall = paint('ashlar', 0x857e73);
  const paintQuoin = paint('ashlar', 0x6b655c);
  const paintAmyDeep = paint('glaze', 0x5c22ad);
  const paintAmyBody = paint('glaze', 0x7b38d8);
  const paintAmyGlow = paint('glaze', 0xc98fff);
  const paintCyanTip = paint('glaze', 0x5ceeff);
  const paintChalk = paint('plaster', 0xebe6dc);
  const paintTimber = paint('timber', 0x634832);

  // 1. Stepped dark ash base slab (y = 0..10)
  for (let z = 8; z < D - 8; z++) {
    for (let x = 8; x < W - 8; x++) {
      const dx = (x - cx) / 58;
      const dz = (z - cz) / 56;
      const d = Math.hypot(dx, dz);
      const warp = fbm2(x, z, 14, 17) * 0.16 - 0.08;
      if (d + warp > 1.0) continue;
      const topY = d < 0.72 ? 8 : 5;
      for (let y = 0; y <= topY; y++) {
        g.set(x, y, z, y === topY && d < 0.72 ? paintAshMid(x, y, z) : paintAshDark(x, y, z), 'mineral');
      }
    }
  }

  // 2. Broken corner stone wall half-engulfed by amethyst crystals
  for (let y = 8; y <= 58; y++) {
    for (let z = Math.round(cz - 34); z <= Math.round(cz + 18); z++) {
      for (let x = Math.round(cx - 38); x <= Math.round(cx + 20); x++) {
        const onNorthWall = z <= cz - 24;
        const onWestWall = x <= cx - 28;
        if (!onNorthWall && !onWestWall) continue;
        // Ruined diagonal upper silhouette
        const crumble = onNorthWall
          ? 52 - Math.max(0, (x - (cx - 10))) * 0.85
          : 48 - Math.max(0, (z - (cz - 10))) * 0.9;
        if (y > crumble + (hash2i(x, z, 71) - 0.5) * 6) continue;
        const isQuoin = (x <= cx - 34 && z <= cz - 30) || y === 8 || y === 24;
        g.set(x, y, z, isQuoin ? paintQuoin(x, y, z) : paintWall(x, y, z), 'stone');
      }
    }
  }

  // 3. Erupting stepped amethyst crystal prism cluster
  const prisms = [
    { ox: -4, oz: -6, h: 108, r: 9.5, leanX: 0.14, leanZ: 0.1 },
    { ox: 14, oz: -10, h: 86, r: 7.5, leanX: 0.24, leanZ: 0.08 },
    { ox: -18, oz: 6, h: 78, r: 7.0, leanX: -0.18, leanZ: 0.16 },
    { ox: 6, oz: 12, h: 66, r: 6.5, leanX: 0.16, leanZ: 0.22 },
    { ox: -22, oz: -18, h: 62, r: 6.0, leanX: -0.22, leanZ: -0.1 },
    { ox: 26, oz: 4, h: 54, r: 5.5, leanX: 0.28, leanZ: 0.14 },
    { ox: -6, oz: 24, h: 44, r: 4.8, leanX: 0.08, leanZ: 0.26 },
  ];

  for (let i = 0; i < prisms.length; i++) {
    const p = prisms[i];
    const bx = cx + p.ox;
    const bz = cz + p.oz;
    const baseY = 7;

    for (let dy = 0; dy <= p.h; dy++) {
      const t = dy / p.h;
      const sx = bx + dy * p.leanX;
      const sz = bz + dy * p.leanZ;
      const taper = t < 0.72 ? (1 - t * 0.18) : Math.max(0.08, (1 - 0.72 * 0.18) * (1 - (t - 0.72) / 0.29));
      const rad = Math.max(0.9, p.r * taper);
      const rCeil = Math.ceil(rad + 1);
      const y = Math.min(H - 2, baseY + dy);

      for (let dz = -rCeil; dz <= rCeil; dz++) {
        for (let dx = -rCeil; dx <= rCeil; dx++) {
          const hexDist = Math.max(Math.abs(dx) * 0.866 + Math.abs(dz) * 0.5, Math.abs(dz));
          if (hexDist > rad) continue;
          const isEdge = hexDist > rad - 1.3;
          let col;
          if (t > 0.86) {
            col = paintCyanTip(sx + dx, y, sz + dz);
          } else if (t > 0.66 || isEdge) {
            col = paintAmyGlow(sx + dx, y, sz + dz);
          } else if (hash3i(Math.round(sx + dx), y, Math.round(sz + dz), 311 + i) > 0.45) {
            col = paintAmyBody(sx + dx, y, sz + dz);
          } else {
            col = paintAmyDeep(sx + dx, y, sz + dz);
          }
          const wx = Math.round(sx + dx), wz = Math.round(sz + dz);
          if (wx >= 0 && wx < W && wz >= 0 && wz < D) {
            g.set(wx, y, wz, col, 'mineral');
          }
        }
      }
    }
  }

  // 4. Miner's chalk quarantine perimeter stakes & white chalk rope
  const stakes = [
    [Math.round(cx - 38), Math.round(cz + 32)],
    [Math.round(cx - 10), Math.round(cz + 42)],
    [Math.round(cx + 22), Math.round(cz + 38)],
    [Math.round(cx + 42), Math.round(cz + 16)],
    [Math.round(cx + 38), Math.round(cz - 22)],
  ];
  for (let i = 0; i < stakes.length; i++) {
    const [sx, sz] = stakes[i];
    for (let y = 5; y <= 20; y++) {
      g.set(sx, y, sz, y >= 18 ? paintChalk(sx, y, sz) : paintTimber(sx, y, sz), 'wood');
      g.set(sx + 1, y, sz, y >= 18 ? paintChalk(sx + 1, y, sz) : paintTimber(sx + 1, y, sz), 'wood');
    }
    if (i < stakes.length - 1) {
      const [nx, nz] = stakes[i + 1];
      strand(
        g,
        [
          [sx, 17, sz],
          [Math.round((sx + nx) * 0.5), 14, Math.round((sz + nz) * 0.5)],
          [nx, 17, nz],
        ],
        0xebe6dc,
        0,
        'mineral'
      );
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
    tags: Object.freeze(['W-DRY', 'W-ANOM', 'warfront', 'amethyst_erosion_cluster']),
    atomicSpec,
    interactionSockets,
    atmosphereProfile,
    anomalyOverrideSpec,
    fluidContainers: Object.freeze([]),
    fluidSources: Object.freeze([]),
  });
}

export default build;
