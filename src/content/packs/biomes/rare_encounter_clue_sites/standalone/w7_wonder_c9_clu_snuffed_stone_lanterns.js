/**
 * @file src/content/packs/biomes/rare_encounter_clue_sites/standalone/w7_wonder_c9_clu_snuffed_stone_lanterns.js
 * Wave S2W7B-W14 Seat 2 standalone micro-voxel clue-site wonder:
 * `c9_clu_snuffed_stone_lanterns` (Snuffed Granite Lantern Court).
 *
 * Tags: W-DRY
 * Ref motif: clueCatalogSpecs.js (`c9_clu_snuffed_stone_lanterns`).
 * Zero `three` imports, zero top-level eager `build()`/`grid()`, zero static water voxels.
 */

import { grid, paint, strand, finish } from '../../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c9_clu_snuffed_stone_lanterns';
export const VOXEL_SIZE = 0.05;

const W = 136;
const H = 120;
const D = 136;

export const atmosphereProfile = Object.freeze({
  biome: 'abandoned_temple_path',
  mood: 'vigil_jade_flame_court',
  ambientTint: 0x3b524c,
  keyLightWarmth: 0.28,
  hazeDensity: 0.34,
  dustMotes: true,
  emissiveAccentHex: 0x4fe3a5,
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'stone_lanterns_inspect',
    role: 'inspect_wonder',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.35, z: 2.85 }), yaw: 3.1416 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.9, z: 1.75 }), yaw: 3.1416 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.35, z: 3.15 }), yaw: 3.1416 }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'stone_lanterns_clue',
      kind: 'clue',
      socket: 'stone_lanterns_inspect',
      at: Object.freeze([0, 0.9, 1.75]),
    }),
  ]),
});

function hash2i(x, z, seed = 149) {
  let h = (Math.imul(x, 374761393) + Math.imul(z, 668265263) + Math.imul(seed, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177) | 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}

function hash3i(x, y, z, seed = 271) {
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

function buildLantern(g, lx, lz, baseY, scale, isLit, paints) {
  const s = scale;
  // Stepped plinth base
  const pR = Math.round(9 * s);
  for (let y = baseY; y <= baseY + Math.round(6 * s); y++) {
    const r = y > baseY + Math.round(3 * s) ? Math.round(7 * s) : pR;
    for (let dz = -r; dz <= r; dz++) {
      for (let dx = -r; dx <= r; dx++) {
        if (Math.abs(dx) === r && Math.abs(dz) === r) continue;
        g.set(lx + dx, y, lz + dz, paints.graniteDark(lx + dx, y, lz + dz), 'stone');
      }
    }
  }

  // Carved shaft pillar
  const shaftTop = baseY + Math.round(28 * s);
  const shaftR = Math.max(3, Math.round(4.2 * s));
  for (let y = baseY + Math.round(7 * s); y <= shaftTop; y++) {
    for (let dz = -shaftR; dz <= shaftR; dz++) {
      for (let dx = -shaftR; dx <= shaftR; dx++) {
        if (Math.hypot(dx, dz) <= shaftR) {
          const m = y < baseY + Math.round(14 * s) && hash3i(lx + dx, y, lz + dz, 89) > 0.72;
          g.set(lx + dx, y, lz + dz, m ? paints.moss(lx + dx, y, lz + dz) : paints.graniteMid(lx + dx, y, lz + dz), 'moss');
        }
      }
    }
  }

  // Lantern chamber platform
  const chBot = shaftTop + 1;
  const chR = Math.round(7.5 * s);
  for (let y = chBot; y <= chBot + 3; y++) {
    for (let dz = -chR; dz <= chR; dz++) {
      for (let dx = -chR; dx <= chR; dx++) {
        if (Math.abs(dx) === chR && Math.abs(dz) === chR) continue;
        g.set(lx + dx, y, lz + dz, paints.graniteLight(lx + dx, y, lz + dz), 'stone');
      }
    }
  }

  // Firebox chamber (soot-blackened if snuffed, jade-green flame if central lit lantern)
  const fbBot = chBot + 4;
  const fbTop = fbBot + Math.round(14 * s);
  const fbR = Math.round(6 * s);
  for (let y = fbBot; y <= fbTop; y++) {
    for (let dz = -fbR; dz <= fbR; dz++) {
      for (let dx = -fbR; dx <= fbR; dx++) {
        const isCorner = Math.abs(dx) >= fbR - 1 && Math.abs(dz) >= fbR - 1;
        if (isCorner) {
          g.set(lx + dx, y, lz + dz, isLit ? paints.graniteLight(lx + dx, y, lz + dz) : paints.soot(lx + dx, y, lz + dz), 'basalt');
        } else if (isLit && Math.hypot(dx, dz) <= Math.max(1.2, 2.8 * s - Math.abs(y - (fbBot + 5)) * 0.25)) {
          g.set(lx + dx, y, lz + dz, y > fbBot + 6 ? paints.jadeCore(lx + dx, y, lz + dz) : paints.jadeFlame(lx + dx, y, lz + dz), 'emissive_lamp');
        }
      }
    }
  }

  // Swept pagoda stone cap roof + lotus finial
  const roofBot = fbTop + 1;
  const roofH = Math.round(10 * s);
  for (let dy = 0; dy <= roofH; dy++) {
    const t = dy / roofH;
    const r = Math.max(2, Math.round(11 * s * (1 - t * 0.8)));
    for (let dz = -r; dz <= r; dz++) {
      for (let dx = -r; dx <= r; dx++) {
        const m = dy >= 2 && hash3i(lx + dx, roofBot + dy, lz + dz, 173) > 0.78;
        const c = !isLit && dy < 3 && Math.hypot(dx, dz) < r * 0.6
          ? paints.soot(lx + dx, roofBot + dy, lz + dz)
          : (m ? paints.moss(lx + dx, roofBot + dy, lz + dz) : (dy > roofH - 3 ? paints.graniteLight(lx + dx, roofBot + dy, lz + dz) : paints.graniteMid(lx + dx, roofBot + dy, lz + dz)));
        g.set(lx + dx, roofBot + dy, lz + dz, c, 'stone');
      }
    }
  }
  const finTop = roofBot + roofH + Math.round(4 * s);
  for (let y = roofBot + roofH + 1; y <= finTop; y++) {
    g.set(lx, y, lz, paints.graniteLight(lx, y, lz), 'stone');
  }
}

function buildGrid() {
  const g = grid(W, H, D, VOXEL_SIZE);
  const cx = W * 0.5;
  const cz = D * 0.5;

  const paints = {
    graniteDark: paint('ashlar', 0x4b4e4f),
    graniteMid: paint('ashlar', 0x6b7070),
    graniteLight: paint('ashlar', 0x8f9491),
    moss: paint('thatch', 0x3f6342),
    soot: paint('ashlar', 0x1e2021),
    jadeFlame: paint('glaze', 0x4fe3a5),
    jadeCore: paint('glaze', 0xa8ffe0),
    salt: paint('plaster', 0xf2f4f0),
  };

  // 1. Mossy granite flagstone court (y = 0..8)
  for (let z = 12; z < D - 12; z++) {
    for (let x = 12; x < W - 12; x++) {
      const ax = Math.abs(x - cx);
      const az = Math.abs(z - cz);
      if (ax > 52 || az > 52) continue;

      const isOuter = ax >= 48 || az >= 48;
      const topY = isOuter ? 6 : 8;
      const joint = fbm2(x, z, 6, 37) > 0.78;
      for (let y = 0; y <= topY; y++) {
        let col;
        if (y === topY) {
          col = joint || isOuter ? paints.moss(x, y, z) : (hash2i(x, z, 83) > 0.5 ? paints.graniteLight(x, y, z) : paints.graniteMid(x, y, z));
        } else {
          col = paints.graniteDark(x, y, z);
        }
        g.set(x, y, z, col, 'stone');
      }
    }
  }

  // 2. Two crisp white salt ward lines flanking the central lantern plinth
  for (const offset of [-18, 18]) {
    strand(
      g,
      [
        [Math.round(cx + offset), 9, Math.round(cz - 24)],
        [Math.round(cx + offset), 9, Math.round(cz)],
        [Math.round(cx + offset), 9, Math.round(cz + 24)],
      ],
      0xf2f4f0,
      1,
      'stone'
    );
  }
  // Extra white salt dusting edge
  g.set(Math.round(cx - 18), 9, Math.round(cz + 12), paints.salt(0, 0, 0), 'stone');

  // 3. Four snuffed soot-blackened corner granite lanterns
  const corners = [
    [Math.round(cx - 34), Math.round(cz - 34)],
    [Math.round(cx + 34), Math.round(cz - 34)],
    [Math.round(cx - 34), Math.round(cz + 34)],
    [Math.round(cx + 34), Math.round(cz + 34)],
  ];
  for (const [lx, lz] of corners) {
    buildLantern(g, lx, lz, 9, 0.92, false, paints);
  }

  // 4. Central taller granite lantern burning with a cold jade-green flame
  buildLantern(g, Math.round(cx), Math.round(cz), 9, 1.25, true, paints);

  return g;
}

export function buildVisual(ctx = {}) {
  return build(entryId, ctx);
}

export function build(id = entryId, ctx = {}) {
  const g = buildGrid();
  return finish(id, g, ctx, {
    entryId,
    tags: Object.freeze(['W-DRY', 'clue_site', 'snuffed_stone_lanterns']),
    atomicSpec,
    interactionSockets,
    atmosphereProfile,
    fluidContainers: Object.freeze([]),
    fluidSources: Object.freeze([]),
  });
}

export default build;
