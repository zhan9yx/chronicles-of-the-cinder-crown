/**
 * @file src/content/packs/biomes/rare_encounter_clue_sites/standalone/w7_wonder_c9_clu_century_fragrant_orchard.js
 * Wave S2W7B-W13 Seat 2 standalone micro-voxel clue-site wonder:
 * `c9_clu_century_fragrant_orchard` (Fragrant Unattended Dwarf Orchard).
 *
 * Tags: W-DRY
 * Ref motif: clueCatalogSpecs.js (`c9_clu_century_fragrant_orchard`).
 * Zero `three` imports, zero top-level eager `build()`/`grid()`, zero static water voxels.
 */

import { grid, paint, strand, finish } from '../../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c9_clu_century_fragrant_orchard';
export const VOXEL_SIZE = 0.05;

const W = 140;
const H = 140;
const D = 140;

export const atmosphereProfile = Object.freeze({
  biome: 'sunny_mountain_orchard',
  mood: 'fragrant_hermit_garden',
  ambientTint: 0x7c8f68,
  keyLightWarmth: 0.78,
  hazeDensity: 0.16,
  dustMotes: true,
  emissiveAccentHex: 0xf2b138,
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'orchard_inspect',
    role: 'inspect_wonder',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.4, z: 2.95 }), yaw: 3.1416 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.85, z: 1.95 }), yaw: 3.1416 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.4, z: 3.25 }), yaw: 3.1416 }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'orchard_clue',
      kind: 'clue',
      socket: 'orchard_inspect',
      at: Object.freeze([0, 0.85, 1.95]),
    }),
  ]),
});

function hash2i(x, z, seed = 163) {
  let h = (Math.imul(x, 374761393) + Math.imul(z, 668265263) + Math.imul(seed, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177) | 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}

function hash3i(x, y, z, seed = 307) {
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

  const paintLoam = paint('ashlar', 0x2e251e);
  const paintLoamRich = paint('ashlar', 0x3f3228);
  const paintWallDark = paint('ashlar', 0x69645b);
  const paintWallMid = paint('ashlar', 0x878175);
  const paintWallLight = paint('ashlar', 0xa8a192);
  const paintWhiteStone = paint('plaster', 0xdcd9d0);
  const paintBark = paint('timber', 0x5c422e);
  const paintLeafDark = paint('thatch', 0x305e32);
  const paintLeafMid = paint('thatch', 0x4f8a42);
  const paintLeafBright = paint('thatch', 0x7cb856);
  const paintFruitGold = paint('glaze', 0xf2b138);
  const paintFruitRed = paint('glaze', 0xd95634);
  const paintCeladon = paint('glaze', 0x8ec2b5);
  const paintSteel = paint('metal', 0x9aa4ad);

  // 1. Weeded black-loam garden bed enclosed by low dry-stone wall (y = 0..22)
  for (let z = 12; z < D - 12; z++) {
    for (let x = 12; x < W - 12; x++) {
      const ax = Math.abs(x - cx);
      const az = Math.abs(z - cz);
      if (ax > 52 || az > 52) continue;

      const isWall = ax >= 44 || az >= 44;
      const inGate = z > cz && ax <= 10;

      if (isWall && !inGate) {
        const wallH = 18 + Math.round(fbm2(x, z, 8, 29) * 5);
        for (let y = 0; y <= wallH; y++) {
          const v = hash3i(x, y, z, 61);
          const col = y === wallH
            ? paintWallLight(x, y, z)
            : (v > 0.6 ? paintWallLight(x, y, z) : (v > 0.25 ? paintWallMid(x, y, z) : paintWallDark(x, y, z)));
          g.set(x, y, z, col, 'stone');
        }
      } else {
        const soilY = 6 + Math.round(fbm2(x, z, 9, 47) * 2);
        for (let y = 0; y <= soilY; y++) {
          g.set(x, y, z, y === soilY && hash2i(x, z, 97) > 0.45 ? paintLoamRich(x, y, z) : paintLoam(x, y, z), 'soil');
        }
      }
    }
  }

  // 2. Gnarled dwarf orchard tree laden with golden-crimson fruit
  strand(
    g,
    [
      [Math.round(cx - 2), 6, Math.round(cz - 4)],
      [Math.round(cx + 4), 28, Math.round(cz - 2)],
      [Math.round(cx - 2), 52, Math.round(cz - 4)],
    ],
    0x5c422e,
    4,
    'wood'
  );

  const limbs = [
    { pts: [[cx - 1, 40, cz - 3], [cx - 22, 58, cz - 14], [cx - 32, 68, cz - 18]], rx: 22, ry: 14 },
    { pts: [[cx + 2, 44, cz - 2], [cx + 24, 62, cz - 10], [cx + 32, 72, cz - 6]], rx: 21, ry: 14 },
    { pts: [[cx - 2, 48, cz - 4], [cx - 6, 74, cz + 14], [cx - 4, 84, cz + 20]], rx: 22, ry: 15 },
    { pts: [[cx, 50, cz - 4], [cx + 4, 78, cz - 20], [cx + 2, 92, cz - 24]], rx: 20, ry: 15 },
  ];

  for (let li = 0; li < limbs.length; li++) {
    const l = limbs[li];
    strand(g, l.pts, 0x5c422e, 2, 'wood');
    const [tx, ty, tz] = l.pts[2];
    for (let dy = -l.ry; dy <= l.ry; dy++) {
      for (let dz = -l.rx; dz <= l.rx; dz++) {
        for (let dx = -l.rx; dx <= l.rx; dx++) {
          const nd = Math.hypot(dx / l.rx, dy / l.ry, dz / l.rx);
          const fuzz = fbm2(tx + dx, tz + dz, 5, 409 + li) * 0.14 + hash3i((tx + dx) >> 1, (ty + dy) >> 1, (tz + dz) >> 1, 409 + li) * 0.08;
          if (nd + fuzz > 1.0) continue;
          const px = tx + dx, py = ty + dy, pz = tz + dz;
          if (px < 0 || px >= W || py < 0 || py >= H || pz < 0 || pz >= D) continue;
          const col = dy > 4 ? paintLeafBright(px, py, pz) : (dy > -4 ? paintLeafMid(px, py, pz) : paintLeafDark(px, py, pz));
          g.set(px, py, pz, col, 'foliage');
        }
      }
    }

    // Hanging golden-crimson fragrant fruits clustered around each canopy lobe
    for (let fi = 0; fi < 5; fi++) {
      const a = (fi / 5) * Math.PI * 2 + li * 0.8;
      const fx = Math.round(tx + Math.cos(a) * (l.rx * 0.65));
      const fz = Math.round(tz + Math.sin(a) * (l.rx * 0.65));
      const fy = Math.round(ty - 6 + hash2i(fx, fz, 521 + li) * 8);
      for (let dy = -2; dy <= 2; dy++) {
        for (let dz = -2; dz <= 2; dz++) {
          for (let dx = -2; dx <= 2; dx++) {
            if (Math.hypot(dx, dy, dz) <= 2.2) {
              const col = dy > 0 ? paintFruitGold(fx + dx, fy + dy, fz + dz) : paintFruitRed(fx + dx, fy + dy, fz + dz);
              g.set(fx + dx, fy + dy, fz + dz, col, 'wood');
            }
          }
        }
      }
    }
  }

  // 3. White stone stool holding steel pruning shears & celadon ceramic jar
  const stX = Math.round(cx + 24);
  const stZ = Math.round(cz + 24);
  for (let y = 7; y <= 18; y++) {
    const r = y >= 15 ? 7 : 5;
    for (let dz = -r; dz <= r; dz++) {
      for (let dx = -r; dx <= r; dx++) {
        if (Math.hypot(dx, dz) <= r) {
          g.set(stX + dx, y, stZ + dz, paintWhiteStone(stX + dx, y, stZ + dz), 'stone');
        }
      }
    }
  }
  // Celadon jar
  for (let y = 19; y <= 27; y++) {
    const r = y > 24 ? 1.8 : 2.8;
    for (let dz = -3; dz <= 3; dz++) {
      for (let dx = -3; dx <= 3; dx++) {
        if (Math.hypot(dx, dz) <= r) {
          g.set(stX - 2 + dx, y, stZ - 1 + dz, paintCeladon(stX - 2 + dx, y, stZ - 1 + dz), 'wood');
        }
      }
    }
  }
  // Steel pruning shears laid flat beside jar
  strand(
    g,
    [
      [stX + 2, 19, stZ - 2],
      [stX + 4, 19, stZ + 2],
      [stX + 3, 19, stZ + 4],
    ],
    0x9aa4ad,
    0,
    'metal'
  );

  // Suppress unused warning on paintBark while keeping clean import
  void paintBark;

  return g;
}

export function buildVisual(ctx = {}) {
  return build(entryId, ctx);
}

export function build(id = entryId, ctx = {}) {
  const g = buildGrid();
  return finish(id, g, ctx, {
    entryId,
    tags: Object.freeze(['W-DRY', 'clue_site', 'century_fragrant_orchard']),
    atomicSpec,
    interactionSockets,
    atmosphereProfile,
    fluidContainers: Object.freeze([]),
    fluidSources: Object.freeze([]),
  });
}

export default build;
