import { grid, paint, strand, finish } from '../../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c6_lab_broken_bridge_springpad';
export const VOXEL_SIZE = 0.05;
const W = 136;
const H = 96;
const D = 96;

const PAL = Object.freeze({
  slateDark: 0x262b33,
  slateMid: 0x383f4a,
  slateLight: 0x4e5766,
  ashlar: 0x67707e,
  ashlarPale: 0x828c9c,
  moss: 0x426143,
  mossBright: 0x5d8255,
  bronzeDark: 0x5c4223,
  bronzeMid: 0x8f6734,
  brassBright: 0xcfa04a,
  coilSteel: 0x7b8999,
  padRune: 0x5cd6e8,
});

function hash3i(x, y, z, seed = 5101) {
  let h = (x * 374761393 + y * 668265263 + z * 2147483647 + seed * 1597334677) | 0;
  h = ((h ^ (h >> 13)) * 1274126177) | 0;
  return ((h ^ (h >> 16)) >>> 0) / 4294967295;
}

function hash2i(x, z, seed = 5101) {
  return hash3i(x, 0, z, seed);
}

function smoothNoise2(x, z, scale, seed = 5101) {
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

function fbm2(x, z, baseScale, seed = 5101) {
  return (
    smoothNoise2(x, z, baseScale, seed) * 0.56 +
    smoothNoise2(x, z, baseScale * 0.5, seed + 43) * 0.28 +
    smoothNoise2(x, z, baseScale * 0.25, seed + 89) * 0.16
  );
}

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'broken_bridge_chasm_channel',
    closedShell: true,
    initialMass: 0,
    capacityL: 6400,
    localCenter: Object.freeze([0.0, 0.35, 0.0]),
    localSize: Object.freeze([2.2, 0.7, 4.1]),
  }),
]);

export const fluidSources = Object.freeze([
  Object.freeze({
    id: "chasm_spring_inflow",
    kind: "spring",
    fluidKind: "water",
    targetContainerId: "broken_bridge_chasm_channel",
    position: Object.freeze([0, 0.9, -1.65]),
    normal: Object.freeze([0, -1, 0]),
    thicknessM: 0.72,
    aeratedCore: true,
    flowVelocityMps: 1.85,
    causticDepthAbsorption: 0.62,
    plungePoolFoamAnchors: Object.freeze([
      Object.freeze({ position: Object.freeze([0, 0.4, -0.85]), radiusM: 0.48 }),
      Object.freeze({ position: Object.freeze([0.35, 0.4, 0.55]), radiusM: 0.48 }),
    ]),
  }),
]);

export const atmosphereProfile = Object.freeze({
  biome: 'labyrinth_chasm',
  ambientTint: 0x9ab0bd,
  fogColor: 0x202830,
  fogDensity: 0.018,
  emissiveAccent: 0x5cd6e8,
  dampEcho: true,
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'inspect_bridge',
    label: 'Inspect Broken Span',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -2.4, y: 0.0, z: 2.35 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -1.6, y: 1.9, z: 0.0 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -2.4, y: 0.0, z: 2.35 }) }),
  }),
  Object.freeze({
    id: 'springpad_control',
    label: 'Activate Springpad',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -1.8, y: 1.85, z: 1.1 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -1.2, y: 2.1, z: 0.0 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -1.8, y: 1.85, z: 1.1 }) }),
  }),
  Object.freeze({
    id: 'draw_springwater',
    label: 'Draw Chasm Water',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.0, z: 2.6 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.55, z: 1.25 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.0, z: 2.6 }) }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'inspect',
      kind: 'clue',
      socket: 'inspect_bridge',
      at: Object.freeze([-1.55, 1.95, 0.0]),
    }),
    Object.freeze({
      id: 'pad',
      kind: 'control',
      socket: 'springpad_control',
      at: Object.freeze([-1.2, 2.15, 0.0]),
    }),
    Object.freeze({
      id: 'water',
      kind: 'water',
      socket: 'draw_springwater',
      at: Object.freeze([0.0, 0.45, 1.0]),
    }),
  ]),
});

function buildGrid() {
  const g = grid(W, H, D, VOXEL_SIZE);
  const cx = W * 0.5;
  const cz = D * 0.5;

  // 1. Dry closed-wall chasm spring channel floor & raised abutment banks (zero blue water voxels)
  for (let x = 2; x < W - 2; x++) {
    for (let z = 4; z < D - 4; z++) {
      const dx = Math.abs(x - cx);
      const n = fbm2(x, z, 14, 5209);
      const fine = fbm2(x, z, 6, 5303);
      const inChannel = dx < 22 + (n - 0.5) * 6;
      const wallEdge = z <= 6 || z >= D - 7;
      let topY = 0;
      if (wallEdge) {
        topY = inChannel ? 14 : 34;
      } else if (inChannel) {
        topY = Math.round(4 + n * 3.5);
      } else {
        const rise = Math.min(1, (dx - 20) / 14);
        topY = Math.round(12 + rise * 22 + n * 4.0);
      }

      for (let y = 0; y <= topY; y++) {
        const d = topY - y;
        let col = PAL.slateDark;
        if (inChannel && d === 0) {
          col = fine > 0.68 ? PAL.ashlar : fine > 0.36 ? PAL.slateLight : PAL.slateMid;
        } else if (d === 0 && !inChannel) {
          col = fine > 0.72 ? PAL.mossBright : fine > 0.5 ? PAL.moss : PAL.ashlarPale;
        } else if (d < 4) {
          col = fine > 0.5 ? PAL.slateLight : PAL.slateMid;
        }
        g.set(x, y, z, col, 'mineral');
      }
    }
  }

  // 2. Broken bridge masonry piers & fractured cantilevered deck stubs
  for (let side = -1; side <= 1; side += 2) {
    const stubStart = side < 0 ? 12 : W - 12;
    const stubEnd = side < 0 ? Math.round(cx - 10) : Math.round(cx + 15);
    const xMin = Math.min(stubStart, stubEnd);
    const xMax = Math.max(stubStart, stubEnd);

    for (let x = xMin; x <= xMax; x++) {
      const distFromGap = side < 0 ? xMax - x : x - xMin;
      for (let z = cz - 14; z <= cz + 14; z++) {
        const edge = Math.abs(z - cz) >= 11;
        const n = fbm2(x, z, 7, 5413);
        if (distFromGap < 6 && n < 0.42 + (6 - distFromGap) * 0.08) continue;

        const deckY = 36;
        for (let y = deckY - 3; y <= deckY; y++) {
          g.set(x, y, z, y === deckY ? (n > 0.6 ? PAL.ashlarPale : PAL.ashlar) : PAL.slateMid, 'basalt');
        }
        // Parapet stones along north/south sides
        if (edge && distFromGap > 3 && n > 0.32) {
          const paraH = n > 0.62 ? 5 : 3;
          for (let py = 1; py <= paraH; py++) {
            g.set(x, deckY + py, z, py === paraH && n > 0.72 ? PAL.moss : PAL.ashlar, 'moss');
          }
        }
      }
    }

    // Broken arch rib underneath deck stub
    const archPts = [];
    for (let s = 0; s <= 5; s++) {
      const t = s / 5;
      archPts.push([
        side < 0 ? 28 + t * 24 : W - 28 - t * 20,
        14 + Math.sin(t * Math.PI * 0.55) * 19,
        cz,
      ]);
    }
    strand(g, archPts, {
      radiusStart: 3.4,
      radiusEnd: 2.0,
      colorFn: (t) => (t > 0.6 ? PAL.ashlar : PAL.slateLight),
    }, 0, 'basalt');
  }

  // 3. Coiled bronze & brass springpad mounted on the west landing deck
  const px = Math.round(cx - 24);
  const pz = Math.round(cz);
  const baseDeck = 37;
  // Base housing ring
  for (let ox = -8; ox <= 8; ox++) {
    for (let oz = -8; oz <= 8; oz++) {
      const r = Math.hypot(ox, oz);
      if (r <= 8.2) {
        g.set(px + ox, baseDeck, pz + oz, r > 6.5 ? PAL.bronzeDark : PAL.slateDark, 'basalt');
      }
    }
  }
  // Spiral coil
  const coilPts = [];
  for (let i = 0; i <= 20; i++) {
    const t = i / 20;
    const ang = t * Math.PI * 4.5;
    coilPts.push([px + Math.cos(ang) * 4.2, baseDeck + 1 + t * 6.5, pz + Math.sin(ang) * 4.2]);
  }
  strand(g, coilPts, {
    radiusStart: 1.0,
    radiusEnd: 0.9,
    colorFn: () => PAL.coilSteel,
  }, 0, 'metal');
  // Launch plate with glowing cyan rune ring
  const topY = baseDeck + 8;
  for (let ox = -7; ox <= 7; ox++) {
    for (let oz = -7; oz <= 7; oz++) {
      const r = Math.hypot(ox, oz);
      if (r <= 7.2) {
        const rune = r > 3.2 && r < 4.5;
        g.set(px + ox, topY, pz + oz, rune ? PAL.padRune : r > 5.8 ? PAL.brassBright : PAL.bronzeMid, 'emissive_lamp');
        g.set(px + ox, topY + 1, pz + oz, rune ? PAL.padRune : PAL.brassBright, 'emissive_lamp');
      }
    }
  }

  paint(g, 'ashlar', { seed: 5507, strength: 0.12 });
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
