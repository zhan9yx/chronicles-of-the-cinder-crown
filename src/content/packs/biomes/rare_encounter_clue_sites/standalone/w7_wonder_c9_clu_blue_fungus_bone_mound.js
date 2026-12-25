/**
 * @file src/content/packs/biomes/rare_encounter_clue_sites/standalone/w7_wonder_c9_clu_blue_fungus_bone_mound.js
 * Wave S2W7B-W13 Seat 2 standalone micro-voxel clue-site wonder:
 * `c9_clu_blue_fungus_bone_mound` (Bioluminescent Fungus Behemoth Bones).
 *
 * Tags: W-DRY
 * Ref motif: clueCatalogSpecs.js (`c9_clu_blue_fungus_bone_mound`).
 * Zero `three` imports, zero top-level eager `build()`/`grid()`, zero static water voxels.
 */

import { grid, paint, strand, finish } from '../../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c9_clu_blue_fungus_bone_mound';
export const VOXEL_SIZE = 0.05;

const W = 148;
const H = 120;
const D = 140;

export const atmosphereProfile = Object.freeze({
  biome: 'damp_mire_bone_hollow',
  mood: 'cobalt_spore_quietude',
  ambientTint: 0x2f4961,
  keyLightWarmth: 0.25,
  hazeDensity: 0.34,
  dustMotes: true,
  emissiveAccentHex: 0x5ccfff,
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'fungus_bone_inspect',
    role: 'inspect_wonder',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.35, z: 2.9 }), yaw: 3.1416 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.85, z: 1.9 }), yaw: 3.1416 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.35, z: 3.2 }), yaw: 3.1416 }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'fungus_bone_clue',
      kind: 'clue',
      socket: 'fungus_bone_inspect',
      at: Object.freeze([0, 0.85, 1.9]),
    }),
  ]),
});

function hash2i(x, z, seed = 157) {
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

function fbm2(x, z, scale, seed = 59) {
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

  const paintMire = paint('ashlar', 0x2e2a26);
  const paintMoss = paint('thatch', 0x355442);
  const paintBonePale = paint('plaster', 0xe5dfd0);
  const paintBoneShade = paint('ashlar', 0xb0a793);
  const paintFungiDeep = paint('glaze', 0x2b7de9);
  const paintFungiGlow = paint('glaze', 0x5ccfff);
  const paintFungiCore = paint('glaze', 0xa8f0ff);
  const paintRust = paint('metal', 0x6e432c);
  const paintWood = paint('timber', 0x5c422c);

  // 1. Damp mire mound dusted with glowing blue spore patches (y = 0..10)
  for (let z = 6; z < D - 6; z++) {
    for (let x = 6; x < W - 6; x++) {
      const dx = (x - cx) / 64;
      const dz = (z - cz) / 60;
      const d = Math.hypot(dx, dz);
      const warp = fbm2(x, z, 14, 23) * 0.18 - 0.09;
      if (d + warp > 1.0) continue;
      const h = Math.max(3, Math.round(4 + (1 - d) * 6 + fbm2(x, z, 9, 43) * 3));
      for (let y = 0; y <= h; y++) {
        let col;
        let mat = 'soil';
        if (y === h) {
          const sp = fbm2(x, z, 6, 131);
          if (sp > 0.72 && d < 0.78) {
            col = paintFungiGlow(x, y, z);
            mat = 'emissive_rune';
          } else if (sp > 0.52) {
            col = paintMoss(x, y, z);
            mat = 'foliage';
          } else {
            col = paintMire(x, y, z);
          }
        } else {
          col = paintMire(x, y, z);
        }
        g.set(x, y, z, col, mat);
      }
    }
  }

  // 2. Horned behemoth skull resting on the mound front-left
  const sx = Math.round(cx - 24);
  const sz = Math.round(cz + 6);
  const sy = 18;
  for (let dy = -10; dy <= 14; dy++) {
    for (let dz = -14; dz <= 14; dz++) {
      for (let dx = -16; dx <= 16; dx++) {
        const d = Math.hypot(dx / 15, dy / 11, dz / 12);
        if (d > 1.0) continue;
        // Hollow eye sockets
        const inEye = dx > 1 && dx < 9 && dy > 0 && dy < 7 && Math.abs(dz) > 6;
        if (inEye) continue;
        const c = dy > 2 ? paintBonePale(sx + dx, sy + dy, sz + dz) : paintBoneShade(sx + dx, sy + dy, sz + dz);
        g.set(sx + dx, sy + dy, sz + dz, c, 'stone');
      }
    }
  }
  // Curved horns sweeping backward
  for (const side of [-1, 1]) {
    strand(
      g,
      [
        [sx - 4, sy + 10, sz + side * 9],
        [sx - 20, sy + 24, sz + side * 20],
        [sx - 34, sy + 32, sz + side * 24],
      ],
      0xe5dfd0,
      3,
      'stone'
    );
  }

  // 3. Arched white ribs curving up from the mound
  for (let ri = 0; ri < 4; ri++) {
    const rxBase = Math.round(cx + 2 + ri * 13);
    const ribH = 62 - ri * 6;
    const ribSpan = 34 - ri * 3;
    for (const side of [-1, 1]) {
      strand(
        g,
        [
          [rxBase, 10, Math.round(cz + side * ribSpan)],
          [rxBase + 2, 10 + Math.round(ribH * 0.72), Math.round(cz + side * ribSpan * 0.85)],
          [rxBase + 4, 10 + ribH, Math.round(cz + side * 6)],
        ],
        0xe5dfd0,
        3,
        'stone'
      );
    }
  }

  // 4. Layered glowing cobalt/cyan bracket fungi clusters on skull & ribs
  const caps = [
    { x: cx - 18, y: 31, z: cz + 2, r: 9 },
    { x: cx + 4, y: 44, z: cz - 14, r: 10 },
    { x: cx + 18, y: 52, z: cz + 12, r: 11 },
    { x: cx + 30, y: 36, z: cz - 6, r: 8 },
    { x: cx - 4, y: 18, z: cz + 22, r: 7 },
    { x: cx + 22, y: 20, z: cz + 26, r: 7.5 },
  ];
  for (let ci = 0; ci < caps.length; ci++) {
    const c = caps[ci];
    const rCeil = Math.ceil(c.r);
    for (let dy = -2; dy <= 3; dy++) {
      const layerR = dy > 1 ? c.r * 0.65 : (dy < 0 ? c.r * 0.72 : c.r);
      for (let dz = -rCeil; dz <= rCeil; dz++) {
        for (let dx = -rCeil; dx <= rCeil; dx++) {
          const d = Math.hypot(dx, dz);
          if (d > layerR) continue;
          const col = d > layerR - 1.5
            ? paintFungiCore(c.x + dx, c.y + dy, c.z + dz)
            : (hash3i(Math.round(c.x + dx), Math.round(c.y + dy), Math.round(c.z + dz), 317 + ci) > 0.4 ? paintFungiGlow(c.x + dx, c.y + dy, c.z + dz) : paintFungiDeep(c.x + dx, c.y + dy, c.z + dz));
          const wx = Math.round(c.x + dx), wy = Math.round(c.y + dy), wz = Math.round(c.z + dz);
          if (wx >= 0 && wx < W && wy >= 0 && wy < H && wz >= 0 && wz < D) {
            g.set(wx, wy, wz, col, 'foliage');
          }
        }
      }
    }
  }

  // 5. Broken rusted spear wedged under the ribcage
  strand(
    g,
    [
      [Math.round(cx + 6), 12, Math.round(cz + 4)],
      [Math.round(cx + 16), 24, Math.round(cz + 18)],
      [Math.round(cx + 26), 34, Math.round(cz + 30)],
    ],
    0x5c422c,
    1,
    'timber'
  );
  g.set(Math.round(cx + 5), 11, Math.round(cz + 3), paintRust(0, 0, 0), 'metal');
  g.set(Math.round(cx + 6), 11, Math.round(cz + 3), paintRust(0, 0, 0), 'metal');

  return g;
}

export function buildVisual(ctx = {}) {
  return build(entryId, ctx);
}

export function build(id = entryId, ctx = {}) {
  const g = buildGrid();
  return finish(id, g, ctx, {
    entryId,
    tags: Object.freeze(['W-DRY', 'clue_site', 'blue_fungus_bone_mound']),
    atomicSpec,
    interactionSockets,
    atmosphereProfile,
    fluidContainers: Object.freeze([]),
    fluidSources: Object.freeze([]),
  });
}

export default build;
