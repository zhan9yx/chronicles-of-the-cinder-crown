/**
 * @file src/content/packs/biomes/rare_encounter_clue_sites/standalone/w7_wonder_c9_clu_bell_hung_withered_altar.js
 * Wave S2W7B-W13 Seat 2 standalone micro-voxel clue-site wonder:
 * `c9_clu_bell_hung_withered_altar` (Bell Hung Withered Tree Altar).
 *
 * Tags: W-DRY
 * Ref motif: clueCatalogSpecs.js (`c9_clu_bell_hung_withered_altar`).
 * Zero `three` imports, zero top-level eager `build()`/`grid()`, zero static water voxels.
 */

import { grid, paint, strand, finish } from '../../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c9_clu_bell_hung_withered_altar';
export const VOXEL_SIZE = 0.05;

const W = 136;
const H = 152;
const D = 136;

export const atmosphereProfile = Object.freeze({
  biome: 'mist_hill_folk_shrine',
  mood: 'still_taboo_reverence',
  ambientTint: 0x6f7378,
  keyLightWarmth: 0.4,
  hazeDensity: 0.34,
  dustMotes: true,
  emissiveAccentHex: 0xc99c42,
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'bell_altar_inspect',
    role: 'inspect_wonder',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.35, z: 2.75 }), yaw: 3.1416 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.85, z: 1.85 }), yaw: 3.1416 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.35, z: 3.05 }), yaw: 3.1416 }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'bell_altar_clue',
      kind: 'clue',
      socket: 'bell_altar_inspect',
      at: Object.freeze([0, 0.85, 1.85]),
    }),
  ]),
});

function hash2i(x, z, seed = 127) {
  let h = (Math.imul(x, 374761393) + Math.imul(z, 668265263) + Math.imul(seed, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177) | 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}

function hash3i(x, y, z, seed = 269) {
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

  const paintEarth = paint('ashlar', 0x453b31);
  const paintMoss = paint('thatch', 0x455c3c);
  const paintStoneDark = paint('ashlar', 0x52504c);
  const paintStoneMid = paint('ashlar', 0x6f6c66);
  const paintStoneLight = paint('ashlar', 0x8d8880);
  const paintDeadwood = paint('timber', 0xd6cfc2);
  const paintDeadShade = paint('timber', 0xb3ab9e);
  const paintCord = paint('silk', 0xb82e2e);
  const paintBrass = paint('metal', 0xc99c42);
  const paintPorcelain = paint('plaster', 0xe8e5dc);
  const paintAsh = paint('plaster', 0x63615c);

  // 1. Grounded mossy hillock (y = 0..8)
  for (let z = 6; z < D - 6; z++) {
    for (let x = 6; x < W - 6; x++) {
      const dx = (x - cx) / 58;
      const dz = (z - cz) / 58;
      const d = Math.hypot(dx, dz);
      const warp = fbm2(x, z, 13, 19) * 0.16 - 0.08;
      if (d + warp > 1.0) continue;
      const h = Math.max(3, Math.round(3 + (1 - d) * 5 + fbm2(x, z, 9, 43) * 2));
      for (let y = 0; y <= h; y++) {
        g.set(x, y, z, y === h && hash2i(x, z, 67) > 0.42 ? paintMoss(x, y, z) : paintEarth(x, y, z), 'moss');
      }
    }
  }

  // 2. Stepped dry-stone circular altar cairn (y = 6..26)
  const tiers = [
    { r: 42, y0: 5, y1: 12 },
    { r: 34, y0: 13, y1: 19 },
    { r: 26, y0: 20, y1: 26 },
  ];
  for (const tier of tiers) {
    for (let z = Math.round(cz - tier.r); z <= Math.round(cz + tier.r); z++) {
      for (let x = Math.round(cx - tier.r); x <= Math.round(cx + tier.r); x++) {
        const d = Math.hypot(x - cx, z - cz);
        if (d > tier.r) continue;
        for (let y = tier.y0; y <= tier.y1; y++) {
          const isEdge = d > tier.r - 2.2;
          const v = hash3i(x, y, z, 97);
          const col = y === tier.y1 && isEdge
            ? paintStoneLight(x, y, z)
            : (v > 0.62 ? paintStoneLight(x, y, z) : (v > 0.28 ? paintStoneMid(x, y, z) : paintStoneDark(x, y, z)));
          g.set(x, y, z, col, 'metal');
        }
      }
    }
  }

  // 3. Bleached gnarled withered deadwood trunk & twisting branches
  strand(
    g,
    [
      [Math.round(cx), 26, Math.round(cz - 2)],
      [Math.round(cx - 4), 56, Math.round(cz - 4)],
      [Math.round(cx + 3), 86, Math.round(cz - 2)],
      [Math.round(cx - 2), 116, Math.round(cz)],
    ],
    0xd6cfc2,
    4,
    'metal'
  );

  // Sacred red cord wrapped around trunk
  for (let y = 44; y <= 50; y++) {
    for (let a = 0; a < 24; a++) {
      const ang = (a / 24) * Math.PI * 2;
      const rx = Math.round(cx - 3 + Math.cos(ang) * 5.2);
      const rz = Math.round(cz - 3 + Math.sin(ang) * 5.2);
      g.set(rx, y, rz, paintCord(rx, y, rz), 'cloth');
    }
  }

  const branches = [
    { pts: [[cx + 2, 78, cz - 2], [cx + 22, 96, cz + 4], [cx + 38, 108, cz + 8]], bell: [cx + 34, 96, cz + 7] },
    { pts: [[cx - 2, 84, cz - 2], [cx - 24, 102, cz - 8], [cx - 38, 114, cz - 12]], bell: [cx - 32, 100, cz - 10] },
    { pts: [[cx + 1, 98, cz - 1], [cx + 16, 122, cz - 16], [cx + 26, 134, cz - 22]], bell: [cx + 20, 116, cz - 18] },
    { pts: [[cx - 2, 104, cz], [cx - 18, 126, cz + 14], [cx - 28, 138, cz + 18]], bell: [cx - 22, 120, cz + 16] },
  ];

  for (const b of branches) {
    strand(g, b.pts, 0xd6cfc2, 2, 'metal');
    // Subtle dark shade accent underside
    g.set(Math.round(b.pts[1][0]), Math.round(b.pts[1][1] - 2), Math.round(b.pts[1][2]), paintDeadShade(0, 0, 0), 'metal');

    // Vermilion hanging cord + brass ritual bell
    const [bx, by, bz] = b.bell;
    for (let y = by + 10; y >= by + 3; y--) {
      g.set(Math.round(bx), y, Math.round(bz), paintCord(bx, y, bz), 'cloth');
    }
    for (let dy = 0; dy <= 5; dy++) {
      const r = dy < 2 ? 3.2 : (dy < 4 ? 2.4 : 1.5);
      for (let dz = -3; dz <= 3; dz++) {
        for (let dx = -3; dx <= 3; dx++) {
          if (Math.hypot(dx, dz) <= r) {
            g.set(Math.round(bx + dx), Math.round(by - 3 + dy), Math.round(bz + dz), paintBrass(bx + dx, by - 3 + dy, bz + dz), 'metal');
          }
        }
      }
    }
  }

  // 4. Porcelain ash offering bowl resting on the front altar ledge
  const ax = Math.round(cx);
  const az = Math.round(cz + 18);
  const ay = 27;
  for (let dz = -6; dz <= 6; dz++) {
    for (let dx = -6; dx <= 6; dx++) {
      const d = Math.hypot(dx, dz);
      if (d <= 6 && d >= 4.2) {
        for (let dy = 0; dy <= 5; dy++) {
          g.set(ax + dx, ay + dy, az + dz, paintPorcelain(ax + dx, ay + dy, az + dz), 'metal');
        }
      } else if (d < 4.2) {
        g.set(ax + dx, ay, az + dz, paintPorcelain(ax + dx, ay, az + dz), 'metal');
        g.set(ax + dx, ay + 1, az + dz, paintAsh(ax + dx, ay + 1, az + dz), 'metal');
        g.set(ax + dx, ay + 2, az + dz, paintAsh(ax + dx, ay + 2, az + dz), 'metal');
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
    tags: Object.freeze(['W-DRY', 'clue_site', 'bell_hung_withered_altar']),
    atomicSpec,
    interactionSockets,
    atmosphereProfile,
    fluidContainers: Object.freeze([]),
    fluidSources: Object.freeze([]),
  });
}

export default build;
