import { grid, paint, strand, finish } from '../../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c10_dsv_cooled_ropy_pahoehoe_crust';
export const VOXEL_SIZE = 0.05;
export const W = 140;
export const H = 64;
export const D = 128;

function hash2i(x, z, seed = 0) {
  let h = (x * 374761393 + z * 668265263 + seed * 1442695041) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function hash3i(x, y, z, seed = 0) {
  let h = (x * 374761393 + y * 668265263 + z * 2147483647 + seed * 1442695041) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function smooth(t) {
  return t * t * (3 - 2 * t);
}

function noise2(x, z, seed = 0) {
  const xi = Math.floor(x);
  const zi = Math.floor(z);
  const xf = smooth(x - xi);
  const zf = smooth(z - zi);
  const a = hash2i(xi, zi, seed);
  const b = hash2i(xi + 1, zi, seed);
  const c = hash2i(xi, zi + 1, seed);
  const d = hash2i(xi + 1, zi + 1, seed);
  return a + (b - a) * xf + (c - a) * zf + (a - b - c + d) * xf * zf;
}

function fbm2(x, z, seed = 0) {
  return (
    noise2(x, z, seed) * 0.55 +
    noise2(x * 2.05 + 6.7, z * 2.05 - 4.1, seed + 23) * 0.30 +
    noise2(x * 4.17 - 2.3, z * 4.17 + 8.3, seed + 53) * 0.15
  );
}

function pickPalette(val, arr) {
  return arr[Math.max(0, Math.min(arr.length - 1, Math.floor(val * arr.length)))];
}

export const fluidContainers = Object.freeze([]);
export const fluidSources = Object.freeze([]);

export const atmosphereProfile = Object.freeze({
  id: 'pahoehoe_crust_calm',
  mood: 'everyday_calm',
  ambientTintHex: 0xe6e0d8,
  fogHex: 0xc2bcb5,
  fogDensity: 0.0046,
  particleHint: 'warm_dust_motes',
  windStrength: 0.2,
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'inspect_ropy_folds',
    kind: 'inspect',
    portId: 'inspect',
    label: 'Inspect cooled ropy basalt flow folds',
    approachLocal: Object.freeze({
      position: Object.freeze({ x: 0.0, y: 0, z: 2.35 }),
      yaw: Math.PI,
    }),
    contactLocal: Object.freeze({
      position: Object.freeze({ x: 0.0, y: 0.65, z: 1.05 }),
      yaw: Math.PI,
    }),
    exitLocal: Object.freeze({
      position: Object.freeze({ x: 0.0, y: 0, z: 2.65 }),
      yaw: Math.PI,
    }),
  }),
  Object.freeze({
    id: 'rest_lava_blister',
    kind: 'rest',
    portId: 'rest',
    label: 'Rest beside the collapsed basalt dome',
    approachLocal: Object.freeze({
      position: Object.freeze({ x: -1.85, y: 0, z: 0.95 }),
      yaw: Math.PI * 0.45,
    }),
    contactLocal: Object.freeze({
      position: Object.freeze({ x: -1.25, y: 0.55, z: 0.35 }),
      yaw: Math.PI * 0.45,
    }),
    exitLocal: Object.freeze({
      position: Object.freeze({ x: -2.15, y: 0, z: 1.15 }),
      yaw: Math.PI * 0.45,
    }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'inspect',
      kind: 'clue',
      socket: 'inspect_ropy_folds',
      at: Object.freeze([0.0, 0.65, 1.05]),
    }),
    Object.freeze({
      id: 'rest',
      kind: 'rest',
      socket: 'rest_lava_blister',
      at: Object.freeze([-1.25, 0.55, 0.35]),
    }),
  ]),
});

export function build(id = entryId, ctx = {}) {
  const g = grid(W, H, D, VOXEL_SIZE);

  const basaltDark = [0x2e333b, 0x3a4049, 0x454c57, 0x333840];
  const basaltMid = [0x4d535e, 0x595e68, 0x444952];
  const sheenPalette = [0x6f6e74, 0x82786e, 0x626872];
  const ashEdge = [0x8a8378, 0x9b9286, 0x76716a];
  const metalHighlight = paint('metal', 0x5b626e);

  const cx = W * 0.5;
  const cz = D * 0.5;

  // 1. Grounded multi-lobed volcanic basalt mound with stepped ropy pahoehoe ridges & skirts
  for (let z = 4; z < D - 4; z++) {
    for (let x = 4; x < W - 4; x++) {
      const dx = (x - cx) / 62;
      const dz = (z - cz) / 56;
      const ang = Math.atan2(dz, dx);
      // Organic asymmetric volcanic flow lobes (breaks circular pancake disc outline)
      const lobeMod = 0.14 * Math.cos(ang * 3 + 0.45) + 0.09 * Math.sin(ang * 5 - 0.8) + 0.05 * Math.cos(ang * 7 + 1.2);
      const r = Math.hypot(dx, dz) + (fbm2(x * 0.055, z * 0.055, 107) - 0.5) * 0.28 - lobeMod;
      if (r > 1.0) continue;

      // Flowing curved coordinate producing deep braided rope ridges
      const warp = fbm2(x * 0.06, z * 0.06, 223) * 3.6;
      const flowCoord = (x - cx) * 0.135 + Math.sin((z - cz) * 0.072) * 3.1 + warp;
      const rope = Math.pow(Math.abs(Math.sin(flowCoord)), 0.72) * 6.2;
      // Stepped cooling terraces/shelves tapering organically down to y=0 at the skirt
      const rawMound = Math.max(0, 1 - r * r) * 18.5;
      const terraceStep = Math.floor(rawMound / 3.8) * 3.8;
      const mound = rawMound * 0.62 + terraceStep * 0.38;
      const skirtFade = Math.max(0.18, Math.min(1, (1.0 - r) * 3.4));
      const topY = Math.max(1, Math.round((1.2 + mound + rope) * skirtFade));

      for (let y = 0; y <= topY; y++) {
        const n = hash3i(x, y, z, 311);
        let col;
        if (y === topY && rope > 4.2 && r < 0.84) {
          col = n > 0.68 ? metalHighlight(x, y, z) : pickPalette(n, sheenPalette);
        } else if (y >= topY - 1 && r > 0.74) {
          col = pickPalette(n, ashEdge);
        } else if (y >= topY - 2 && rope > 2.2) {
          col = pickPalette(n, basaltMid);
        } else {
          col = pickPalette(n, basaltDark);
        }
        g.set(x, y, z, col, 'basalt');
      }
    }
  }

  // 2. Sculpted collapsed pahoehoe pressure dome / hornito on west side (taller, stepped rim)
  for (let y = 4; y <= 38; y++) {
    const t = (y - 4) / 34;
    const stepLedge = (Math.floor(y / 5) % 2) * 1.1;
    const rad = 21 * Math.sqrt(Math.max(0.08, 1 - t * t * 0.92)) + stepLedge;
    for (let dz = -23; dz <= 23; dz++) {
      for (let dx = -23; dx <= 23; dx++) {
        const ang = Math.atan2(dz, dx);
        const ripple = Math.sin(ang * 5 + y * 0.18) * 1.2;
        const d = Math.hypot(dx, dz);
        if (d > rad + ripple || (y > 12 && d < rad - 4.8)) continue;
        // Breach opening on front edge revealing interior rim
        if (dz > 8 && Math.abs(dx) < 8 && y > 14 && y < 32) continue;
        const n = hash3i(dx, y, dz, 439);
        const col = y > 28 ? pickPalette(n, sheenPalette) : y > 18 ? pickPalette(n, basaltMid) : pickPalette(n, basaltDark);
        g.set(cx - 21 + dx, y, cz - 7 + dz, col, 'basalt');
      }
    }
  }

  // 3. Secondary overlapping stepped glossy lava lobe ridges curving east-south
  strand(g, [[cx + 8, 22, cz - 24], [cx + 20, 19, cz - 6], [cx + 28, 14, cz + 14], [cx + 34, 8, cz + 28]], sheenPalette[1], 4.6, 'basalt');
  strand(g, [[cx + 4, 18, cz - 28], [cx + 14, 15, cz - 10], [cx + 22, 11, cz + 8], [cx + 28, 6, cz + 24]], basaltMid[1], 3.8, 'basalt');
  strand(g, [[cx - 2, 16, cz + 14], [cx + 10, 14, cz + 22], [cx + 22, 9, cz + 28]], ashEdge[0], 3.4, 'basalt');

  return finish(id, g, ctx, {
    fluidContainers,
    fluidSources,
    atmosphereProfile,
    interactionSockets,
    atomicSpec,
  });
}

export function buildVisual(ctx = {}) {
  return build(entryId, ctx);
}

export default build;
