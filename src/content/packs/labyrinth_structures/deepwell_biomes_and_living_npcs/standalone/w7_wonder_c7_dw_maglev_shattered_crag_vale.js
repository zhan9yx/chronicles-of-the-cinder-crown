import { grid, paint, strand, finish } from '../../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c7_dw_maglev_shattered_crag_vale';
export const VOXEL_SIZE = 0.05;
const W = 128;
const H = 124;
const D = 116;

const PAL = Object.freeze({
  basaltDark: 0x191b22,
  basaltMid: 0x2b2f3b,
  cragSlate: 0x424a59,
  cragPale: 0x5f6b80,
  copperDark: 0x6b3e26,
  copperBright: 0xc9743c,
  magCyan: 0x4ce0f2,
  magCore: 0xd1fbff,
  ironDark: 0x333942,
  ironBright: 0x7b889c,
});

function hash3i(x, y, z, seed = 9901) {
  let h = (x * 374761393 + y * 668265263 + z * 2147483647 + seed * 1597334677) | 0;
  h = ((h ^ (h >> 13)) * 1274126177) | 0;
  return ((h ^ (h >> 16)) >>> 0) / 4294967295;
}

function hash2i(x, z, seed = 9901) {
  return hash3i(x, 0, z, seed);
}

function smoothNoise2(x, z, scale, seed = 9901) {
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

function fbm2(x, z, baseScale, seed = 9901) {
  return (
    smoothNoise2(x, z, baseScale, seed) * 0.56 +
    smoothNoise2(x, z, baseScale * 0.5, seed + 47) * 0.28 +
    smoothNoise2(x, z, baseScale * 0.25, seed + 89) * 0.16
  );
}

export const fluidContainers = Object.freeze([]);
export const fluidSources = Object.freeze([]);

export const atmosphereProfile = Object.freeze({
  biome: 'deepwell_maglev_vale',
  ambientTint: 0x8fb5c9,
  fogColor: 0x1a202b,
  fogDensity: 0.017,
  emissiveAccent: 0x4ce0f2,
  magneticHum: true,
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'inspect_crag',
    label: 'Inspect Maglev Conduit',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.0, z: 2.95 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.9, z: 0.95 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.0, z: 2.95 }) }),
  }),
  Object.freeze({
    id: 'toggle_coil',
    label: 'Tune Induction Ring',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 1.9, y: 0.0, z: 1.95 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 1.15, y: 1.0, z: 0.75 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 1.9, y: 0.0, z: 1.95 }) }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'inspect',
      kind: 'clue',
      socket: 'inspect_crag',
      at: Object.freeze([0.0, 0.95, 0.9]),
    }),
    Object.freeze({
      id: 'coil',
      kind: 'control',
      socket: 'toggle_coil',
      at: Object.freeze([1.1, 1.05, 0.7]),
    }),
  ]),
});

function buildGrid() {
  const g = grid(W, H, D, VOXEL_SIZE);
  const cx = W * 0.5;
  const cz = D * 0.5;

  // 1. Fractured basalt vale floor with radial rift trenches
  for (let x = 4; x < W - 4; x++) {
    for (let z = 4; z < D - 4; z++) {
      const dx = x - cx;
      const dz = z - cz;
      const r = Math.hypot(dx, dz);
      const n = fbm2(x, z, 15, 9907);
      if (r > 54 + (n - 0.5) * 10) continue;

      const rim = Math.max(0, (r - 30) / 22);
      const topY = Math.round(9 + rim * 18 + n * 7.5);
      for (let y = 0; y <= topY; y++) {
        const d = topY - y;
        const c = d === 0 ? (n > 0.62 ? PAL.cragPale : PAL.cragSlate) : n > 0.45 ? PAL.basaltMid : PAL.basaltDark;
        g.set(x, y, z, c, 'stone');
      }
    }
  }

  // 2. Grounded copper-cyan induction rings anchoring the maglev field
  const ringRadii = [18, 28];
  for (const rad of ringRadii) {
    for (let i = 0; i < 64; i++) {
      const a = (i / 64) * Math.PI * 2;
      const rx = cx + Math.cos(a) * rad;
      const rz = cz + Math.sin(a) * rad;
      const y = rad === 18 ? 14 : 17;
      for (let ox = -2; ox <= 2; ox++) {
        for (let oz = -2; oz <= 2; oz++) {
          if (Math.hypot(ox, oz) <= 2.1) {
            const c = i % 4 === 0 ? PAL.magCyan : ox === 0 && oz === 0 ? PAL.copperBright : PAL.copperDark;
            g.set(Math.round(rx + ox), y, Math.round(rz + oz), c, 'stone');
            g.set(Math.round(rx + ox), y + 1, Math.round(rz + oz), i % 4 === 0 ? PAL.magCore : PAL.copperBright, 'mineral');
          }
        }
      }
    }
  }

  // 3. Shattered magnetic crag monoliths anchored by glowing arc conduits
  const monoliths = [
    { x: cx, y: 46, z: cz, h: 42, r: 10, main: true },
    { x: cx - 26, y: 34, z: cz - 14, h: 30, r: 7, main: false },
    { x: cx + 28, y: 38, z: cz - 10, h: 34, r: 8, main: false },
    { x: cx - 22, y: 28, z: cz + 22, h: 24, r: 6, main: false },
    { x: cx + 24, y: 30, z: cz + 18, h: 26, r: 6.5, main: false },
  ];
  for (const m of monoliths) {
    for (let ty = 0; ty <= m.h; ty++) {
      const f = ty / m.h;
      const rad = m.r * (0.45 + Math.sin(f * Math.PI) * 0.65);
      for (let ox = -Math.ceil(rad); ox <= Math.ceil(rad); ox++) {
        for (let oz = -Math.ceil(rad); oz <= Math.ceil(rad); oz++) {
          if (Math.hypot(ox, oz) > rad) continue;
          const seam = Math.abs(ox) <= 1 && Math.abs(oz) >= Math.floor(rad - 1.5);
          const c = seam
            ? PAL.magCyan
            : f > 0.72
              ? PAL.ironBright
              : hash3i(Math.round(m.x) + ox, m.y + ty, Math.round(m.z) + oz, 9949) > 0.52
                ? PAL.cragSlate
                : PAL.basaltDark;
          g.set(Math.round(m.x + ox), m.y + ty, Math.round(m.z + oz), c, 'stone');
        }
      }
    }
    // Substantial anchored basalt & magnetic conduit pylon grounding each monolith to the induction floor
    const pylonH = m.y + 8;
    const baseR = m.main ? 5.6 : 4.2;
    const waistR = m.main ? 3.8 : 2.8;
    for (let py = 10; py <= pylonH; py++) {
      const f = (py - 10) / Math.max(1, pylonH - 10);
      const collar = (py <= 18) || (Math.abs(py - Math.round(pylonH * 0.55)) <= 2) || (py >= pylonH - 4);
      const rad = collar ? baseR * (1 - f * 0.18) : waistR + Math.sin(f * Math.PI) * 0.8;
      for (let ox = -Math.ceil(rad); ox <= Math.ceil(rad); ox++) {
        for (let oz = -Math.ceil(rad); oz <= Math.ceil(rad); oz++) {
          const d = Math.hypot(ox, oz);
          if (d > rad) continue;
          const isRune = d >= rad - 1.3 && (Math.abs(ox) <= 1 || Math.abs(oz) <= 1);
          const c = collar
            ? (isRune ? PAL.magCyan : py % 3 === 0 ? PAL.copperBright : PAL.ironDark)
            : isRune
              ? (f > 0.65 ? PAL.magCore : PAL.magCyan)
              : (d > rad - 1.5 ? PAL.copperDark : PAL.basaltMid);
          g.set(Math.round(m.x + ox), py, Math.round(m.z + oz), c, isRune ? 'mineral' : 'stone');
        }
      }
    }

    // Thick basalt/magnetic arch-struts bridging the monolith down into the vale induction ring
    if (m.main) {
      for (let k = 0; k < 4; k++) {
        const ang = (k / 4) * Math.PI * 2 + Math.PI * 0.25;
        const rx = cx + Math.cos(ang) * 28;
        const rz = cz + Math.sin(ang) * 28;
        strand(
          g,
          [
            [rx, 15, rz],
            [cx + Math.cos(ang) * 16, 36, cz + Math.sin(ang) * 16],
            [m.x + Math.cos(ang) * 6, m.y + 10, m.z + Math.sin(ang) * 6],
          ],
          (x, y) => (y > 32 && y < 44 ? PAL.copperBright : PAL.basaltMid),
          2.8,
          'stone'
        );
        strand(
          g,
          [
            [cx + Math.cos(ang) * 18, 16, cz + Math.sin(ang) * 18],
            [m.x + Math.cos(ang) * 7, m.y + 12, m.z + Math.sin(ang) * 7],
          ],
          PAL.magCyan,
          1.8,
          'mineral'
        );
      }
    } else {
      // Bridge arch connecting each outer monolith back toward the central anchor base
      const dx = m.x - cx;
      const dz = m.z - cz;
      const len = Math.max(1, Math.hypot(dx, dz));
      const ux = dx / len;
      const uz = dz / len;
      strand(
        g,
        [
          [cx + ux * 12, 16, cz + uz * 12],
          [cx + ux * (len * 0.55), m.y - 6, cz + uz * (len * 0.55)],
          [m.x - ux * 2, m.y + 6, m.z - uz * 2],
        ],
        (x, y) => (y % 4 === 0 ? PAL.copperBright : PAL.ironDark),
        2.5,
        'stone'
      );
    }
  }

  return g;
}

export function build(id = entryId, ctx = {}) {
  const g = buildGrid();
  return finish(id, g, ctx, {
    fluidContainers,
    fluidSources,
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
