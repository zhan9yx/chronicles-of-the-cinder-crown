import { grid, paint, strand, finish } from '../../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c6_lab_glow_fungal_stratum';
export const VOXEL_SIZE = 0.05;
const W = 120;
const H = 112;
const D = 104;

const PAL = Object.freeze({
  rockDark: 0x1e2429,
  rockMid: 0x2f3a40,
  rockPale: 0x455459,
  mossDeep: 0x244a3f,
  mossBright: 0x38755d,
  stemDark: 0x3b4d5c,
  stemPale: 0x6b8799,
  capTeal: 0x249e96,
  capCyan: 0x4de3cf,
  capGlow: 0x9effec,
  sporeGold: 0xffe485,
});

function hash3i(x, y, z, seed = 8101) {
  let h = (x * 374761393 + y * 668265263 + z * 2147483647 + seed * 1597334677) | 0;
  h = ((h ^ (h >> 13)) * 1274126177) | 0;
  return ((h ^ (h >> 16)) >>> 0) / 4294967295;
}

function hash2i(x, z, seed = 8101) {
  return hash3i(x, 0, z, seed);
}

function smoothNoise2(x, z, scale, seed = 8101) {
  const sx = x / scale;
  const sz = z / scale;
  const ix = Math.floor(sx);
  const iz = Math.floor(sz);
  const fx = sx - ix;
  const fz = sz - iz;
  const ux = fx * fx * (3 - 2 * fx);
  const uz = fz * fz * (3 - 2 * fz);
  const a = hash2i(ix, iz, seed);
  const b = hash2i(ix + 1, iz, seed);
  const c = hash2i(ix, iz + 1, seed);
  const d = hash2i(ix + 1, iz + 1, seed);
  return a + (b - a) * ux + (c - a) * uz + (a - b - c + d) * ux * uz;
}

function fbm2(x, z, baseScale, seed = 8101) {
  return (
    smoothNoise2(x, z, baseScale, seed) * 0.56 +
    smoothNoise2(x, z, baseScale * 0.5, seed + 41) * 0.28 +
    smoothNoise2(x, z, baseScale * 0.25, seed + 83) * 0.16
  );
}

export const fluidContainers = Object.freeze([]);
export const fluidSources = Object.freeze([]);

export const anomalyOverrideSpec = Object.freeze({
  eventGated: true,
  defaultActive: false,
  anomalyId: 'fungal_stratum_spore_bloom',
  triggerHint: 'labyrinth_biolum_surge',
  paletteShiftTint: 0x4de3cf,
});

export const atmosphereProfile = Object.freeze({
  biome: 'labyrinth_fungal',
  ambientTint: 0x62b5a8,
  fogColor: 0x162426,
  fogDensity: 0.022,
  emissiveAccent: 0x9effec,
  sporeDrift: true,
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'inspect_fungi',
    label: 'Inspect Fungal Stratum',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.0, z: 2.85 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 1.0, z: 1.3 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.0, z: 2.85 }) }),
  }),
  Object.freeze({
    id: 'harvest_spores',
    label: 'Gather Luminous Caps',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -1.9, y: 0.0, z: 2.1 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -1.05, y: 1.35, z: 0.85 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -1.9, y: 0.0, z: 2.1 }) }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'inspect',
      kind: 'clue',
      socket: 'inspect_fungi',
      at: Object.freeze([0.0, 1.05, 1.2]),
    }),
    Object.freeze({
      id: 'spores',
      kind: 'resource',
      socket: 'harvest_spores',
      at: Object.freeze([-1.0, 1.4, 0.8]),
    }),
  ]),
});

function addShelfCap(g, ox, oy, oz, rad, tilt) {
  for (let x = -rad; x <= rad; x++) {
    for (let z = 0; z <= rad; z++) {
      const r = Math.hypot(x, z);
      if (r > rad) continue;
      const dome = Math.round(Math.cos((r / rad) * Math.PI * 0.5) * 4.0 + x * tilt);
      const wy = oy + dome;
      const edge = r > rad - 2.2;
      g.set(ox + x, wy, oz + z, edge ? PAL.capGlow : r > rad * 0.5 ? PAL.capCyan : PAL.capTeal, 'emissive_lamp');
      g.set(ox + x, wy - 1, oz + z, r > rad - 3 ? PAL.capGlow : PAL.stemPale, 'emissive_lamp');
    }
  }
}

function buildGrid() {
  const g = grid(W, H, D, VOXEL_SIZE);
  const cx = W * 0.5;
  const cz = D * 0.5;

  // 1. Damp terraced labyrinth limestone/slate cliff face
  for (let x = 4; x < W - 4; x++) {
    for (let z = 6; z < D - 8; z++) {
      const dx = x - cx;
      const n = fbm2(x, z, 15, 8209);
      const back = Math.max(0, Math.min(1, (cz + 20 - z) / 50));
      const sideFade = 1.0 - Math.max(0, (Math.abs(dx) - 36) / 20);
      if (sideFade <= 0.05 && n < 0.48) continue;

      let topY = Math.round((8 + back * 78 + n * 14) * sideFade);
      topY = Math.min(H - 18, Math.max(0, topY));
      if (topY < 2) continue;

      for (let y = 0; y <= topY; y++) {
        const d = topY - y;
        const fine = fbm2(x, z + y * 0.4, 7, 8317);
        let c = fine > 0.62 ? PAL.rockPale : fine > 0.35 ? PAL.rockMid : PAL.rockDark;
        if (d < 3 && fine > 0.45) c = fine > 0.72 ? PAL.mossBright : PAL.mossDeep;
        g.set(x, y, z, c, 'mineral');
      }
    }
  }

  // 2. Layered bioluminescent shelf fungi stepping up the stratum wall
  const shelves = [
    { x: cx - 22, y: 26, z: cz + 14, r: 12, tilt: 0.08 },
    { x: cx - 6, y: 42, z: cz + 6, r: 16, tilt: -0.05 },
    { x: cx + 18, y: 34, z: cz + 12, r: 13, tilt: -0.08 },
    { x: cx + 8, y: 60, z: cz - 2, r: 15, tilt: 0.06 },
    { x: cx - 18, y: 54, z: cz + 2, r: 14, tilt: 0.04 },
    { x: cx + 2, y: 74, z: cz - 10, r: 12, tilt: -0.04 },
  ];
  for (const sh of shelves) {
    addShelfCap(g, Math.round(sh.x), sh.y, Math.round(sh.z), sh.r, sh.tilt);
    // Curved glowing stem anchoring each shelf to the wall
    strand(
      g,
      [
        [sh.x, sh.y - 10, sh.z - 4],
        [sh.x, sh.y - 2, sh.z + 2],
      ],
      {
        radiusStart: 2.6,
        radiusEnd: 1.5,
        colorFn: (t) => (t > 0.6 ? PAL.stemPale : PAL.stemDark),
      }
    , 0, 'mineral');
    // Drooping golden spore tendrils
    for (let i = 0; i < 3; i++) {
      const tx = sh.x + (i - 1) * (sh.r * 0.45);
      const tz = sh.z + sh.r * 0.65;
      const len = 7 + Math.round(hash2i(Math.round(tx), sh.y + i, 8501) * 9);
      for (let t = 0; t <= len; t++) {
        g.set(Math.round(tx), sh.y - t, Math.round(tz), t === len ? PAL.sporeGold : PAL.capCyan, 'mineral');
      }
    }
  }

  // 3. Standing small glow-caps across the lower mossy apron
  const caps = [
    { x: cx - 16, z: cz + 28, h: 14, r: 6 },
    { x: cx - 2, z: cz + 26, h: 19, r: 7 },
    { x: cx + 14, z: cz + 29, h: 12, r: 5 },
    { x: cx + 26, z: cz + 24, h: 15, r: 6 },
  ];
  for (const cp of caps) {
    const base = 11;
    strand(
      g,
      [
        [cp.x, base, cp.z],
        [cp.x + (hash2i(cp.x, cp.z, 8609) - 0.5) * 4, base + cp.h, cp.z],
      ],
      {
        radiusStart: 1.8,
        radiusEnd: 1.0,
        colorFn: () => PAL.stemPale,
      }
    , 0, 'mineral');
    for (let ox = -cp.r; ox <= cp.r; ox++) {
      for (let oz = -cp.r; oz <= cp.r; oz++) {
        const rr = Math.hypot(ox, oz);
        if (rr <= cp.r) {
          const dy = Math.round(Math.cos((rr / cp.r) * Math.PI * 0.5) * 3.5);
          g.set(cp.x + ox, base + cp.h + dy, cp.z + oz, rr > cp.r - 1.5 ? PAL.capGlow : PAL.capCyan, 'emissive_lamp');
        }
      }
    }
  }

  paint(g, 'glaze', { seed: 8707, strength: 0.13 });
  return g;
}

export function build(id = entryId, ctx = {}) {
  const g = buildGrid();
  return finish(id, g, ctx, {
    fluidContainers,
    fluidSources,
    anomalyOverrideSpec,
    atmosphereProfile,
    interactionSockets,
    atomicSpec,
    groundOffsetY: 0,
  });
}

export function buildVisual(ctx = {}) {
  return build(entryId, ctx);
}

export default build;
