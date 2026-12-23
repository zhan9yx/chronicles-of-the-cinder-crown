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
  // Uses coursed stone blocks and broader organic loam patches to stay crisp and avoid micro-noise vertex bloat.
  for (let z = 12; z < D - 12; z++) {
    for (let x = 12; x < W - 12; x++) {
      const ax = Math.abs(x - cx);
      const az = Math.abs(z - cz);
      if (ax > 52 || az > 52) continue;

      const isWall = ax >= 44 || az >= 44;
      const inGate = z > cz && ax <= 10;

      if (isWall && !inGate) {
        const wallH = 18 + Math.round(fbm2(Math.floor(x / 3) * 3, Math.floor(z / 3) * 3, 12, 29) * 4);
        const courseH = 4;
        for (let y = 0; y <= wallH; y++) {
          const course = Math.floor(y / courseH);
          const bx = Math.floor((x + (course % 2) * 3) / 6);
          const bz = Math.floor((z + (course % 2) * 3) / 6);
          const v = hash3i(bx, course, bz, 61);
          const col = y === wallH
            ? paintWallLight(x & ~1, y & ~1, z & ~1)
            : (v > 0.62 ? paintWallLight(x & ~1, y & ~1, z & ~1) : (v > 0.28 ? paintWallMid(x & ~1, y & ~1, z & ~1) : paintWallDark(x & ~1, y & ~1, z & ~1)));
          g.set(x, y, z, col, 'stone');
        }
      } else {
        const sx = Math.floor(x / 4) * 4;
        const sz = Math.floor(z / 4) * 4;
        const soilY = 6 + Math.round(fbm2(sx, sz, 14, 47) * 1.4);
        const patch = hash2i(Math.floor(x / 3), Math.floor(z / 3), 97);
        for (let y = 0; y <= soilY; y++) {
          const col = y === soilY && patch > 0.55
            ? paintLoamRich(sx, y, sz)
            : paintLoam(sx, y, sz);
          g.set(x, y, z, col, 'soil');
        }
        // Subtle scattered fallen orchard petals on loam near the tree base
        if (Math.hypot(x - cx, z - cz) < 36 && hash2i(x, z, 881) > 0.992) {
          g.set(x, soilY + 1, z, hash2i(x, z, 887) > 0.5 ? 0xf2e8d8 : 0xeec8cc, 'foliage');
        }
      }
    }
  }

  // Subtle low ground-cover tufts tucked along the interior base of the stone wall
  const tuftSpots = [
    [cx - 38, cz - 34, 4], [cx + 36, cz - 36, 4], [cx - 37, cz + 28, 3],
    [cx + 36, cz + 2, 3], [cx - 18, cz - 39, 3], [cx + 16, cz - 38, 3],
  ];
  for (const [gx, gz, gr] of tuftSpots) {
    const r = Math.round(gr);
    for (let dx = -r; dx <= r; dx++) {
      for (let dz = -r; dz <= r; dz++) {
        const d = Math.hypot(dx, dz);
        if (d > r + 0.2) continue;
        const px = Math.round(gx + dx);
        const pz = Math.round(gz + dz);
        const h = Math.max(1, Math.round(3 * (1 - d / (r + 1))));
        for (let dy = 0; dy < h; dy++) {
          g.set(px, 7 + dy, pz, dy === h - 1 ? 0x5c8c42 : 0x365c32, 'foliage');
        }
      }
    }
  }

  // 2. Gnarled dwarf orchard tree with irregular layered canopy clusters,
  //    fragrant pale-cream/blush blossoms, and visible golden-crimson fruit.
  const tx0 = Math.round(cx - 2);
  const tz0 = Math.round(cz - 3);
  strand(
    g,
    [
      [tx0, 6, tz0],
      [tx0 + 6, 26, tz0 + 2],
      [tx0 - 1, 48, tz0 - 2],
      [tx0 + 2, 62, tz0 - 5],
    ],
    0x5c422e,
    4,
    'wood'
  );
  // Subtle exposed root flares anchoring the trunk into the loam
  for (let ri = 0; ri < 5; ri++) {
    const ra = (ri / 5) * Math.PI * 2 + 0.35;
    strand(
      g,
      [
        [tx0, 12, tz0],
        [Math.round(tx0 + Math.cos(ra) * 9), 8, Math.round(tz0 + Math.sin(ra) * 9)],
        [Math.round(tx0 + Math.cos(ra) * 16), 6, Math.round(tz0 + Math.sin(ra) * 16)],
      ],
      0x4e3726,
      2,
      'wood'
    );
  }

  // Primary gnarled limbs fanning out asymmetrically across different heights
  const primaryLimbs = [
    [[tx0 + 1, 36, tz0], [cx - 20, 52, cz - 14], [cx - 34, 62, cz - 16]],
    [[tx0 + 3, 40, tz0], [cx + 22, 56, cz - 8], [cx + 35, 66, cz - 4]],
    [[tx0, 44, tz0 - 1], [cx - 10, 66, cz + 14], [cx - 12, 76, cz + 22]],
    [[tx0 + 1, 48, tz0 - 2], [cx + 6, 72, cz - 16], [cx + 4, 88, cz - 22]],
    [[tx0 + 2, 56, tz0 - 4], [cx + 16, 76, cz + 8], [cx + 20, 82, cz + 12]],
  ];
  for (const pts of primaryLimbs) {
    strand(g, pts.map(([a, b, c]) => [Math.round(a), Math.round(b), Math.round(c)]), 0x5c422e, 2, 'wood');
  }

  // Irregular layered foliage sub-clusters (main pads + flanking tufts + open sky gaps)
  const canopyClusters = [
    // West lower-mid sweeping bough
    { x: cx - 33, y: 63, z: cz - 16, rx: 16, ry: 7, rz: 14 },
    { x: cx - 22, y: 68, z: cz - 11, rx: 13, ry: 6, rz: 12 },
    { x: cx - 40, y: 60, z: cz - 8, rx: 10, ry: 5, rz: 10 },
    // East mid bough
    { x: cx + 33, y: 66, z: cz - 4, rx: 16, ry: 7, rz: 14 },
    { x: cx + 22, y: 72, z: cz - 10, rx: 13, ry: 6, rz: 12 },
    { x: cx + 39, y: 63, z: cz + 5, rx: 10, ry: 5, rz: 9 },
    // South-front overhanging terrace
    { x: cx - 10, y: 77, z: cz + 21, rx: 16, ry: 7, rz: 13 },
    { x: cx + 2, y: 82, z: cz + 13, rx: 12, ry: 6, rz: 11 },
    // North high crown tier (asymmetric peak)
    { x: cx + 4, y: 90, z: cz - 20, rx: 17, ry: 8, rz: 14 },
    { x: cx - 10, y: 86, z: cz - 15, rx: 12, ry: 6, rz: 11 },
    { x: cx + 14, y: 85, z: cz - 13, rx: 11, ry: 5, rz: 10 },
    // East-upper flanking lobe
    { x: cx + 19, y: 82, z: cz + 10, rx: 13, ry: 6, rz: 11 },
  ];

  // Clean flat-bottomed organic leaf pads (drastically reduces greedy-mesh triangle count)
  const leafDarkFlat = 0x2f5a30;
  const leafMidFlat = 0x4b8540;
  const leafBrightFlat = 0x74b052;
  const blossomCream = 0xf6efe0;
  const blossomBlush = 0xf0c7cc;

  for (let ci = 0; ci < canopyClusters.length; ci++) {
    const c = canopyClusters[ci];
    const cxR = Math.round(c.x);
    const cyR = Math.round(c.y);
    const czR = Math.round(c.z);
    for (let dy = -c.ry; dy <= c.ry; dy++) {
      // Slightly flatten undersides and dome tops like real layered orchard boughs
      const yScale = dy < 0 ? c.ry * 0.78 : c.ry;
      for (let dz = -c.rz; dz <= c.rz; dz++) {
        for (let dx = -c.rx; dx <= c.rx; dx++) {
          const nd = Math.hypot(dx / c.rx, dy / yScale, dz / c.rz);
          // Broad low-frequency harmonic undulation instead of high-frequency voxel fuzz
          const ang = Math.atan2(dz, dx);
          const wave = 0.08 * Math.sin(ang * 3 + ci * 1.7) + 0.05 * Math.cos(ang * 5 - ci * 0.9);
          if (nd + wave > 1.0) continue;
          const px = cxR + dx;
          const py = cyR + dy;
          const pz = czR + dz;
          if (px < 0 || px >= W || py < 0 || py >= H || pz < 0 || pz >= D) continue;
          let col;
          const bNoise = hash2i(Math.floor(px / 2), Math.floor(pz / 2), 311 + ci);
          if (dy >= c.ry - 2 && bNoise > 0.78) {
            col = bNoise > 0.89 ? blossomCream : blossomBlush;
          } else if (dy > 2) {
            col = leafBrightFlat;
          } else if (dy > -2) {
            col = leafMidFlat;
          } else {
            col = leafDarkFlat;
          }
          g.set(px, py, pz, col, 'foliage');
        }
      }
    }

    // Add 3-4 delicate fragrant blossom tufts perched along the outer upper rim of each pad
    for (let bi = 0; bi < 4; bi++) {
      const ba = (bi / 4) * Math.PI * 2 + ci * 1.1;
      const bx = Math.round(cxR + Math.cos(ba) * (c.rx * 0.72));
      const bz = Math.round(czR + Math.sin(ba) * (c.rz * 0.72));
      const by = cyR + Math.round(c.ry * 0.45);
      const bCol = (bi + ci) % 2 === 0 ? blossomCream : blossomBlush;
      for (let dy = 0; dy <= 1; dy++) {
        for (let dz = -1; dz <= 1; dz++) {
          for (let dx = -1; dx <= 1; dx++) {
            if (Math.abs(dx) + Math.abs(dz) + dy <= 2) {
              g.set(bx + dx, by + dy, bz + dz, bCol, 'foliage');
            }
          }
        }
      }
    }

    // Exposed hanging golden-crimson fragrant fruits dangling below the outer rim
    const fruitCount = ci % 2 === 0 ? 2 : 1;
    for (let fi = 0; fi < fruitCount; fi++) {
      const fa = (fi / fruitCount) * Math.PI * 2 + ci * 1.45;
      const fx = Math.round(cxR + Math.cos(fa) * (c.rx * 0.62));
      const fz = Math.round(czR + Math.sin(fa) * (c.rz * 0.62));
      const fy = cyR - Math.round(c.ry * 0.75) - 1;
      // Short dark twig connecting fruit cleanly to the canopy underside (no floating!)
      g.set(fx, fy + 2, fz, 0x4e3726, 'wood');
      g.set(fx, fy + 3, fz, 0x4e3726, 'wood');
      for (let dy = -2; dy <= 1; dy++) {
        for (let dz = -1; dz <= 1; dz++) {
          for (let dx = -1; dx <= 1; dx++) {
            if (Math.hypot(dx, dy, dz) <= 1.8) {
              const fCol = dy >= 0 ? 0xf2b138 : 0xd95634;
              g.set(fx + dx, fy + dy, fz + dz, fCol, 'wood');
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

  // Suppress unused paint helpers kept for reference compatibility
  void paintBark;
  void paintLeafDark;
  void paintLeafMid;
  void paintLeafBright;
  void paintFruitGold;
  void paintFruitRed;
  void paintSteel;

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
