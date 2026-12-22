import { grid, paint, strand, finish } from '../../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c8_dwb_mech_star_ward_plinth';
export const VOXEL_SIZE = 0.05;
const W = 120;
const H = 120;
const D = 120;

const PAL = Object.freeze({
  obsDark: 0x171921,
  obsMid: 0x262b38,
  slate: 0x3b4354,
  ashlar: 0x5d677a,
  bronzeDark: 0x594020,
  bronzeMid: 0x8f6632,
  brass: 0xd4a44a,
  brassBright: 0xf2cd6d,
  wardCyan: 0x5ce3f2,
  wardCore: 0xdcfbff,
});

function hash3i(x, y, z, seed = 10103) {
  let h = (x * 374761393 + y * 668265263 + z * 2147483647 + seed * 1597334677) | 0;
  h = ((h ^ (h >> 13)) * 1274126177) | 0;
  return ((h ^ (h >> 16)) >>> 0) / 4294967295;
}

function hash2i(x, z, seed = 10103) {
  return hash3i(x, 0, z, seed);
}

export const fluidContainers = Object.freeze([]);
export const fluidSources = Object.freeze([]);

export const anomalyOverrideSpec = Object.freeze({
  eventGated: true,
  defaultActive: false,
  anomalyId: 'star_ward_plinth_resonance',
  triggerHint: 'boss_arena_phase_shift',
  paletteShiftTint: 0x5ce3f2,
});

export const atmosphereProfile = Object.freeze({
  biome: 'deepwell_boss_arena',
  ambientTint: 0x8ca6c2,
  fogColor: 0x171c26,
  fogDensity: 0.018,
  emissiveAccent: 0x5ce3f2,
  wardPulse: true,
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'activate_ward',
    label: 'Attune Star Ward',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.0, z: 2.85 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 1.45, z: 0.85 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.0, z: 2.85 }) }),
  }),
  Object.freeze({
    id: 'inspect_glyphs',
    label: 'Inspect Ward Runes',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 2.45, y: 0.0, z: 1.15 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 1.25, y: 1.1, z: 0.5 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 2.45, y: 0.0, z: 1.15 }) }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'control',
      kind: 'control',
      socket: 'activate_ward',
      at: Object.freeze([0.0, 1.5, 0.8]),
    }),
    Object.freeze({
      id: 'inspect',
      kind: 'clue',
      socket: 'inspect_glyphs',
      at: Object.freeze([1.2, 1.15, 0.45]),
    }),
  ]),
});

function buildGrid() {
  const g = grid(W, H, D, VOXEL_SIZE);
  const cx = W * 0.5;
  const cz = D * 0.5;

  // 1. Three-tier circular stepped obsidian & brass plinth
  const tiers = [
    { r: 44, h: 12 },
    { r: 34, h: 24 },
    { r: 22, h: 36 },
  ];
  for (const tier of tiers) {
    for (let x = 8; x < W - 8; x++) {
      for (let z = 8; z < D - 8; z++) {
        const r = Math.hypot(x - cx, z - cz);
        if (r > tier.r) continue;
        for (let y = 0; y <= tier.h; y++) {
          const rim = r > tier.r - 2.2;
          const runeRing = y === tier.h && Math.abs(r - (tier.r - 5)) < 1.3;
          const c = runeRing
            ? PAL.wardCyan
            : rim && y === tier.h
              ? PAL.brassBright
              : rim
                ? PAL.brass
                : hash3i(x, y, z, 10111) > 0.58
                  ? PAL.slate
                  : y < 6
                    ? PAL.obsDark
                    : PAL.obsMid;
          g.set(x, y, z, c, 'stone');
        }
      }
    }
  }

  // 2. Four diagonal obelisk ward buttresses
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + Math.PI * 0.25;
    const bx = cx + Math.cos(a) * 32;
    const bz = cz + Math.sin(a) * 32;
    for (let ty = 12; ty <= 72; ty++) {
      const f = (ty - 12) / 60;
      const rad = 5.5 * (1.0 - f * 0.55);
      for (let ox = -Math.ceil(rad); ox <= Math.ceil(rad); ox++) {
        for (let oz = -Math.ceil(rad); oz <= Math.ceil(rad); oz++) {
          if (Math.hypot(ox, oz) > rad) continue;
          const core = f > 0.65 && Math.hypot(ox, oz) < 1.5;
          g.set(Math.round(bx + ox), ty, Math.round(bz + oz), core ? PAL.wardCyan : f > 0.88 ? PAL.brassBright : PAL.obsMid, 'mineral');
        }
      }
    }
  }

  // 3. Central pedestal shaft supporting the celestial star-ward astrolabe
  for (let y = 36; y <= 62; y++) {
    const rad = y < 44 ? 10 : y > 56 ? 9 : 6.5;
    for (let ox = -10; ox <= 10; ox++) {
      for (let oz = -10; oz <= 10; oz++) {
        if (Math.hypot(ox, oz) > rad) continue;
        const c = y > 58 || y < 39 ? PAL.brass : PAL.ashlar;
        g.set(cx + ox, y, cz + oz, c, 'stone');
      }
    }
  }

  // 4. Intersecting tilted brass astrolabe rings & glowing star core
  for (let ring = 0; ring < 2; ring++) {
    const tilt = ring === 0 ? 0.55 : -0.65;
    const r = ring === 0 ? 22 : 17;
    for (let i = 0; i < 48; i++) {
      const a = (i / 48) * Math.PI * 2;
      const a2 = ((i + 1) / 48) * Math.PI * 2;
      const p1 = [cx + Math.cos(a) * r, 76 + Math.sin(a) * r * Math.cos(tilt), cz + Math.sin(a) * r * Math.sin(tilt)];
      const p2 = [cx + Math.cos(a2) * r, 76 + Math.sin(a2) * r * Math.cos(tilt), cz + Math.sin(a2) * r * Math.sin(tilt)];
      strand(g, [p1, p2], {
        radiusStart: 1.5,
        radiusEnd: 1.5,
        colorFn: () => (hash2i(i, ring, 10177) > 0.7 ? PAL.wardCyan : PAL.brassBright),
      }, 0, 'metal');
    }
  }
  for (let ox = -5; ox <= 5; ox++) {
    for (let oy = -5; oy <= 5; oy++) {
      for (let oz = -5; oz <= 5; oz++) {
        const d = Math.hypot(ox, oy, oz);
        if (d <= 5.2) {
          g.set(cx + ox, 76 + oy, cz + oz, d < 2.8 ? PAL.wardCore : PAL.wardCyan, 'mineral');
        }
      }
    }
  }

  paint(g, 'metal', { seed: 10193, strength: 0.13 });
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
