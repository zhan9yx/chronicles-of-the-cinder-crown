/**
 * @file src/content/packs/biomes/random_biome_landmarks/standalone/w7_wonder_c8_lnd_collapsed_beacon_mound.js
 * Wave S2W7B-W12 Seat 2 standalone micro-voxel biome landmark wonder:
 * `c8_lnd_collapsed_beacon_mound` (Collapsed Rammed-Earth Beacon Mound).
 *
 * Tags: W-DRY
 * Ref motif: landmarkSpecs.js (`c8_lnd_collapsed_beacon_mound`, redstone_badland).
 * Zero `three` imports, zero top-level eager `build()`/`grid()`, zero static water voxels.
 */

import { grid, paint, strand, finish } from '../../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c8_lnd_collapsed_beacon_mound';
export const VOXEL_SIZE = 0.05;

const W = 148;
const H = 144;
const D = 148;

export const atmosphereProfile = Object.freeze({
  biome: 'redstone_badland_frontier',
  mood: 'windswept_beacon_ruin',
  ambientTint: 0x7c5a44,
  keyLightWarmth: 0.72,
  hazeDensity: 0.24,
  dustMotes: true,
  emissiveAccentHex: 0xd9753b,
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'beacon_mound_inspect',
    role: 'inspect_wonder',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.35, z: 3.1 }), yaw: 3.1416 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.9, z: 2.1 }), yaw: 3.1416 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.35, z: 3.4 }), yaw: 3.1416 }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'beacon_mound_clue',
      kind: 'clue',
      socket: 'beacon_mound_inspect',
      at: Object.freeze([0, 0.9, 2.1]),
    }),
  ]),
});

function hash2i(x, z, seed = 109) {
  let h = (Math.imul(x, 374761393) + Math.imul(z, 668265263) + Math.imul(seed, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177) | 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}

function hash3i(x, y, z, seed = 263) {
  let h = (Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 2147483647) + Math.imul(seed, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177) | 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}

function smooth(t) {
  return t * t * (3 - 2 * t);
}

function fbm2(x, z, scale, seed = 37) {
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

  const paintEarthDark = paint('ashlar', 0x6b4730);
  const paintEarthMid = paint('ashlar', 0x8a5d3e);
  const paintEarthLight = paint('plaster', 0xa87852);
  const paintBrick = paint('ashlar', 0x7c4434);
  const paintChar = paint('ashlar', 0x2a2725);
  const paintAsh = paint('plaster', 0x57524d);
  const paintIron = paint('metal', 0x45494f);
  const paintDryGrass = paint('thatch', 0x7a7640);
  const paintEmber = paint('glaze', 0xd9753b);

  // 1. Grounded badland ridge skirt (y = 0..10)
  for (let z = 4; z < D - 4; z++) {
    for (let x = 4; x < W - 4; x++) {
      const dx = (x - cx) / 68;
      const dz = (z - cz) / 68;
      const d = Math.hypot(dx, dz);
      const warp = fbm2(x, z, 15, 19) * 0.2 - 0.1;
      if (d + warp > 1.0) continue;
      const h = Math.max(3, Math.round(4 + (1 - d) * 8 + fbm2(x, z, 10, 41) * 3));
      for (let y = 0; y <= h; y++) {
        const topGrass = y === h && d > 0.62 && hash2i(x, z, 73) > 0.62;
        g.set(x, y, z, topGrass ? paintDryGrass(x, y, z) : (y === h ? paintEarthLight(x, y, z) : paintEarthDark(x, y, z)), 'leaf');
      }
    }
  }

  // 2. Tapered rammed-earth beacon tower with collapsed NE corner and lower vaulted shelter arch
  const towerH = 104;
  for (let y = 6; y <= towerH; y++) {
    const t = (y - 6) / (towerH - 6);
    const halfW = Math.round(42 - t * 14);
    for (let z = Math.round(cz - halfW); z <= Math.round(cz + halfW); z++) {
      for (let x = Math.round(cx - halfW); x <= Math.round(cx + halfW); x++) {
        const lx = x - cx;
        const lz = z - cz;

        // Collapse notch on NE (+x, -z) corner above y = 34
        const neCollapse = lx > 2 && lz < -2 && y > 34 + (24 - lx) * 1.1 + (lz + 24) * 0.9;
        if (neCollapse && hash3i(x, y, z, 89) > 0.12) continue;

        // Hollow vaulted windbreak chamber entering from South (+z)
        const inArchX = Math.abs(lx) <= 13;
        const archRoof = 34 - Math.floor((lx * lx) / 14);
        const inShelter = inArchX && lz >= -8 && lz <= halfW + 1 && y >= 9 && y <= archRoof;
        if (inShelter) continue;

        const isOuter = Math.abs(lx) >= halfW - 3 || Math.abs(lz) >= halfW - 3;
        const band = Math.sin(y * 0.34 + fbm2(x, z, 9, 101) * 1.5);
        let col;
        let mat = 'stone';
        if (y >= towerH - 4 && isOuter) {
          col = hash3i(x, y, z, 131) > 0.4 ? paintBrick(x, y, z) : paintEarthLight(x, y, z);
        } else if (isOuter && band > 0.42) {
          col = paintBrick(x, y, z);
        } else if (neCollapse) {
          col = paintEarthDark(x, y, z);
        } else if (isOuter) {
          col = hash3i(x, y, z, 173) > 0.55 ? paintEarthLight(x, y, z) : paintEarthMid(x, y, z);
        } else {
          col = paintEarthDark(x, y, z);
        }
        g.set(x, y, z, col, mat);
      }
    }
  }

  // 3. Charred stone signal brazier basin on the surviving summit terrace
  const bY = towerH + 1;
  for (let z = Math.round(cz - 15); z <= Math.round(cz + 11); z++) {
    for (let x = Math.round(cx - 15); x <= Math.round(cx + 11); x++) {
      const d = Math.hypot(x - (cx - 2), z - (cz - 2));
      if (d <= 12 && d >= 8.5) {
        for (let y = bY; y <= bY + 9; y++) {
          g.set(x, y, z, y === bY + 9 ? paintIron(x, y, z) : paintChar(x, y, z), y === bY + 9 ? 'metal' : 'metal');
        }
      } else if (d < 8.5) {
        const ashH = bY + 2 + Math.round(hash2i(x, z, 211) * 3);
        for (let y = bY; y <= ashH; y++) {
          const isEmber = y === ashH && hash2i(x, z, 251) > 0.86;
          g.set(x, y, z, isEmber ? paintEmber(x, y, z) : (y === ashH ? paintAsh(x, y, z) : paintChar(x, y, z)), isEmber ? 'emissive_lamp' : 'emissive_lamp');
        }
      }
    }
  }

  // 4. Stepped rubble talus cascading off the collapsed NE corner
  for (let i = 0; i < 65; i++) {
    const rx = Math.round(cx + 12 + hash2i(i, 1, 311) * 38);
    const rz = Math.round(cz - 12 - hash2i(i, 2, 311) * 38);
    const r = 2 + Math.round(hash2i(i, 3, 311) * 3);
    const baseY = 6 + Math.round((1 - Math.hypot(rx - cx, rz - cz) / 65) * 14);
    for (let dz = -r; dz <= r; dz++) {
      for (let dx = -r; dx <= r; dx++) {
        if (Math.hypot(dx, dz) <= r) {
          for (let y = baseY - 2; y <= baseY + r - 1; y++) {
            if (y >= 0 && y < H) {
              g.set(rx + dx, y, rz + dz, hash3i(rx + dx, y, rz + dz, 331) > 0.55 ? paintBrick(rx + dx, y, rz + dz) : paintEarthMid(rx + dx, y, rz + dz), 'soil');
            }
          }
        }
      }
    }
  }

  // 5. Iron signal banner pole leaning from west parapet
  strand(
    g,
    [
      [Math.round(cx - 22), towerH, Math.round(cz + 18)],
      [Math.round(cx - 26), towerH + 18, Math.round(cz + 20)],
      [Math.round(cx - 29), towerH + 30, Math.round(cz + 21)],
    ],
    0x45494f,
    1,
    'metal'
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
    tags: Object.freeze(['W-DRY', 'landmark', 'collapsed_beacon_mound']),
    atomicSpec,
    interactionSockets,
    atmosphereProfile,
    fluidContainers: Object.freeze([]),
    fluidSources: Object.freeze([]),
  });
}

export default build;
