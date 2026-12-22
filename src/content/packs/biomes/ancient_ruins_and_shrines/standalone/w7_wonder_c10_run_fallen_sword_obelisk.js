import { grid, paint, strand, finish } from '../../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c10_run_fallen_sword_obelisk';
export const VOXEL_SIZE = 0.05;
export const W = 148;
export const H = 128;
export const D = 148;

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
    noise2(x * 2.05 + 7.7, z * 2.05 - 3.3, seed + 19) * 0.30 +
    noise2(x * 4.13 - 4.1, z * 4.13 + 9.1, seed + 47) * 0.15
  );
}

function pickPalette(val, arr) {
  return arr[Math.max(0, Math.min(arr.length - 1, Math.floor(val * arr.length)))];
}

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'sword_obelisk_crater_basin',
    closedShell: true,
    initialMass: 0,
    boundsLocal: Object.freeze({
      min: Object.freeze([-1.95, 0.25, -1.95]),
      max: Object.freeze([1.95, 0.90, 1.95]),
    }),
    maxDepthM: 0.65,
  }),
]);

export const fluidSources = Object.freeze([
  Object.freeze({
    id: "sword_obelisk_fracture_seep",
    kind: "spring",
    fluidKind: "water",
    targetContainerId: "sword_obelisk_crater_basin",
    position: Object.freeze([-0.55, 0.98, -0.45]),
    normal: Object.freeze([0.3245, -0.904, 0.2782]),
    thicknessM: 0.62,
    aeratedCore: true,
    flowVelocityMps: 0.8628,
    causticDepthAbsorption: 0.36,
    plungePoolFoamAnchors: Object.freeze([
      Object.freeze({ position: Object.freeze([0, 0.65, 0]), radiusM: 0.85 }),
    ]),
  }),
]);

export const anomalyOverrideSpec = Object.freeze({
  id: 'fallen_sword_obelisk_resonance',
  eventGated: true,
  defaultActive: false,
  triggerKind: 'world_event',
  intensityCap: 0.65,
  note: 'Dormant pale rune pulse activates only during gated anomaly events.',
});

export const atmosphereProfile = Object.freeze({
  id: 'fallen_sword_obelisk_calm',
  mood: 'everyday_calm',
  ambientTintHex: 0xebe6d9,
  fogHex: 0xcbd2cc,
  fogDensity: 0.0048,
  particleHint: 'drifting_dust_motes',
  windStrength: 0.19,
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'water_draw_crater_spring',
    kind: 'water_draw',
    portId: 'water',
    label: 'Draw spring water from the fractured obelisk crater',
    approachLocal: Object.freeze({
      position: Object.freeze({ x: 0.0, y: 0, z: 2.95 }),
      yaw: Math.PI,
    }),
    contactLocal: Object.freeze({
      position: Object.freeze({ x: 0.0, y: 0.82, z: 2.05 }),
      yaw: Math.PI,
    }),
    exitLocal: Object.freeze({
      position: Object.freeze({ x: 0.0, y: 0, z: 3.25 }),
      yaw: Math.PI,
    }),
  }),
  Object.freeze({
    id: 'inspect_obelisk_blade',
    kind: 'inspect',
    portId: 'inspect',
    label: 'Inspect the inscription along the fallen sword obelisk',
    approachLocal: Object.freeze({
      position: Object.freeze({ x: 2.15, y: 0, z: 0.85 }),
      yaw: -Math.PI * 0.5,
    }),
    contactLocal: Object.freeze({
      position: Object.freeze({ x: 1.25, y: 1.35, z: 0.25 }),
      yaw: -Math.PI * 0.5,
    }),
    exitLocal: Object.freeze({
      position: Object.freeze({ x: 2.45, y: 0, z: 0.95 }),
      yaw: -Math.PI * 0.5,
    }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'water',
      kind: 'water',
      socket: 'water_draw_crater_spring',
      at: Object.freeze([0.0, 0.82, 2.05]),
    }),
    Object.freeze({
      id: 'inspect',
      kind: 'clue',
      socket: 'inspect_obelisk_blade',
      at: Object.freeze([1.25, 1.35, 0.25]),
    }),
  ]),
});

export function build(id = entryId, ctx = {}) {
  const g = grid(W, H, D, VOXEL_SIZE);

  const rockPalette = [0x58544d, 0x6b665d, 0x47433d, 0x7c766b];
  const dampFloor = [0x4c4a44, 0x5c5952, 0x3e3c37];
  const mossPalette = [0x4e7532, 0x608a3f, 0x3e5e27];
  const ashlar = paint('ashlar', 0x827d73);
  const ashlarPale = paint('ashlar', 0xa69f92);
  const bronze = paint('metal', 0x54786e);

  const cx = W * 0.5;
  const cz = D * 0.5;

  // 1. Grounded crater mound with 100% DRY hollow fractured spring basin (ZERO baked blue water voxels!)
  for (let z = 6; z < D - 6; z++) {
    for (let x = 6; x < W - 6; x++) {
      const dx = x - cx;
      const dz = z - cz;
      const dist = Math.hypot(dx, dz);
      const warp = (fbm2(x * 0.055, z * 0.055, 127) - 0.5) * 9.0;
      const dw = dist + warp;
      if (dw > 66) continue;

      let topY;
      if (dw < 34) {
        // Hollow dry crater basin floor
        topY = Math.round(5 + fbm2(x * 0.1, z * 0.1, 229) * 2);
      } else if (dw < 46) {
        // Upheaved fractured rim lip enclosing the basin
        const rimT = Math.sin(((dw - 34) / 12) * Math.PI);
        topY = Math.round(18 + rimT * 10 + fbm2(x * 0.08, z * 0.08, 307) * 5);
      } else {
        // Outer descending scree slope
        const slopeT = (dw - 46) / 20;
        topY = Math.max(2, Math.round(18 * (1 - slopeT) + fbm2(x * 0.07, z * 0.07, 409) * 3));
      }

      for (let y = 0; y <= topY; y++) {
        const n3 = hash3i(x, y, z, 503);
        if (dw < 34 && y === topY) {
          g.set(x, y, z, pickPalette(n3, dampFloor), 'metal');
        } else if (y === topY && dw > 42 && fbm2(x * 0.11, z * 0.11, 577) > 0.45) {
          g.set(x, y, z, pickPalette(n3, mossPalette), 'moss');
        } else {
          g.set(x, y, z, pickPalette(n3, rockPalette), 'stone');
        }
      }
    }
  }

  // 2. Monumental fallen sword-shaped obelisk plunged diagonally across the crater
  const steps = 110;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const ox = Math.round(cx - 24 + t * 48);
    const oy = Math.round(4 + t * 94);
    const oz = Math.round(cz - 18 + t * 34);

    if (t < 0.72) {
      // Tapered bevelled stone sword blade
      const bladeW = Math.round(4 + t * 6);
      const bladeT = Math.round(2 + t * 2);
      for (let dy = -bladeT; dy <= bladeT; dy++) {
        for (let dx = -bladeW; dx <= bladeW; dx++) {
          const isEdge = Math.abs(dx) >= bladeW - 1;
          const col = isEdge ? ashlarPale(ox + dx, oy + dy, oz) : ashlar(ox + dx, oy + dy, oz);
          g.set(ox + dx, oy + dy, oz, col, 'metal');
        }
      }
      // Subtle dormant rune seam down the blade fuller
      if (t > 0.25 && t < 0.65 && hash2i(i, 7, 631) > 0.65) {
        g.set(ox, oy, oz + bladeT, 0x93c5fd, 'emissive_glass');
      }
    } else if (t < 0.79) {
      // Verdigris bronze crossguard
      g.box(ox - 16, oy - 3, oz - 4, ox + 16, oy + 3, oz + 4, bronze(ox, oy, oz), 'metal');
    } else if (t < 0.94) {
      // Fluted hilt grip
      g.ellipsoid(ox, oy, oz, 3.5, 2.5, 3.5, bronze(ox, oy, oz), 'metal');
    } else {
      // Faceted stone pommel
      g.ellipsoid(ox, oy, oz, 5.5, 4.5, 5.5, ashlarPale(ox, oy, oz), 'stone');
    }
  }

  // Trailing moss vines draped off the crossguard & rim boulders
  strand(g, [[cx + 4, 74, cz + 6], [cx + 6, 56, cz + 8], [cx + 5, 40, cz + 9]], mossPalette[1], 1, 'moss');
  strand(g, [[cx + 22, 76, cz + 10], [cx + 24, 60, cz + 11]], mossPalette[0], 1, 'moss');

  return finish(id, g, ctx, {
    fluidContainers,
    fluidSources,
    anomalyOverrideSpec,
    atmosphereProfile,
    interactionSockets,
    atomicSpec,
  });
}

export function buildVisual(ctx = {}) {
  return build(entryId, ctx);
}

export default build;
