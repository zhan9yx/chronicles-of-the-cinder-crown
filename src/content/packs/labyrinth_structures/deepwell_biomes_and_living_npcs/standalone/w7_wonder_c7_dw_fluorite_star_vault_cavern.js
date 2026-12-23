import { grid, finish } from '../../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c7_dw_fluorite_star_vault_cavern';
export const VOXEL_SIZE = 0.05;
const W = 124;
const H = 120;
const D = 124;

const PAL = Object.freeze({
  rockDark: 0x3f4c5e,
  rockMid: 0x56677d,
  rockPale: 0x73869e,
  rockWarm: 0x6d7582,
  rimSlate: 0x8fa3ba,
  fluoTeal: 0x2ec2b4,
  fluoCyan: 0x5ef2e3,
  fluoViolet: 0x9468f2,
  fluoBlue: 0x5c9eff,
  starCore: 0xe6fffc,
});

function hash3i(x, y, z, seed = 9403) {
  let h = (x * 374761393 + y * 668265263 + z * 2147483647 + seed * 1597334677) | 0;
  h = ((h ^ (h >> 13)) * 1274126177) | 0;
  return ((h ^ (h >> 16)) >>> 0) / 4294967295;
}

function hash2i(x, z, seed = 9403) {
  return hash3i(x, 0, z, seed);
}

function smoothNoise2(x, z, scale, seed = 9403) {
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

function fbm2(x, z, baseScale, seed = 9403) {
  return (
    smoothNoise2(x, z, baseScale, seed) * 0.56 +
    smoothNoise2(x, z, baseScale * 0.5, seed + 43) * 0.28 +
    smoothNoise2(x, z, baseScale * 0.25, seed + 97) * 0.16
  );
}

function addTaperedCrystal(g, x0, y0, z0, dx, dy, dz, rStart, rEnd, violet) {
  const dist = Math.hypot(dx, dy, dz);
  const steps = Math.max(1, Math.ceil(dist * 1.8));
  for (let s = 0; s <= steps; s++) {
    const t = s / steps;
    const px = x0 + dx * t;
    const py = y0 + dy * t;
    const pz = z0 + dz * t;
    const r = rStart + (rEnd - rStart) * Math.pow(t, 1.15);
    const ir = Math.ceil(r + 0.5);
    for (let ox = -ir; ox <= ir; ox++) {
      for (let oy = -ir; oy <= ir; oy++) {
        for (let oz = -ir; oz <= ir; oz++) {
          const m = Math.max(Math.abs(ox), Math.abs(oy), Math.abs(oz));
          const l1 = (Math.abs(ox) + Math.abs(oy) + Math.abs(oz)) * 0.55;
          if (m <= r && l1 <= r * 1.05) {
            const vx = Math.round(px + ox);
            const vy = Math.round(py + oy);
            const vz = Math.round(pz + oz);
            if (vx >= 0 && vx < W && vy >= 0 && vy < H && vz >= 0 && vz < D) {
              const col = t > 0.78
                ? PAL.starCore
                : violet
                  ? (t > 0.42 ? PAL.fluoBlue : PAL.fluoViolet)
                  : (t > 0.42 ? PAL.fluoCyan : PAL.fluoTeal);
              g.set(vx, vy, vz, col, t > 0.75 ? 'emissive_lamp' : 'mineral');
            }
          }
        }
      }
    }
  }
}

export const fluidContainers = Object.freeze([]);
export const fluidSources = Object.freeze([]);

export const anomalyOverrideSpec = Object.freeze({
  eventGated: true,
  defaultActive: false,
  anomalyId: 'fluorite_star_vault_alignment',
  triggerHint: 'deepwell_astral_echo',
  paletteShiftTint: 0x52ebdb,
});

export const atmosphereProfile = Object.freeze({
  biome: 'deepwell_fluorite_vault',
  ambientTint: 0x76b8c4,
  fogColor: 0x151e2b,
  fogDensity: 0.02,
  emissiveAccent: 0x52ebdb,
  starShimmer: true,
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'inspect_vault',
    label: 'Inspect Star Vault',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.0, z: 2.95 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 1.0, z: 0.75 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.0, z: 2.95 }) }),
  }),
  Object.freeze({
    id: 'harvest_fluorite',
    label: 'Gather Fluorite Prism',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 2.05, y: 0.0, z: 1.8 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 1.25, y: 1.1, z: 0.9 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 2.05, y: 0.0, z: 1.8 }) }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'inspect',
      kind: 'clue',
      socket: 'inspect_vault',
      at: Object.freeze([0.0, 1.05, 0.7]),
    }),
    Object.freeze({
      id: 'prism',
      kind: 'resource',
      socket: 'harvest_fluorite',
      at: Object.freeze([1.2, 1.15, 0.85]),
    }),
  ]),
});

function buildGrid() {
  const g = grid(W, H, D, VOXEL_SIZE);
  const cx = W * 0.5;
  const cz = D * 0.5;

  // 1. Stepped circular cavern floor with readable rock strata & glowing fluorite rim veins
  for (let x = 4; x < W - 4; x++) {
    for (let z = 4; z < D - 4; z++) {
      const r = Math.hypot(x - cx, z - cz);
      const n = fbm2(x, z, 15, 9419);
      if (r > 54 + (n - 0.5) * 10) continue;
      const edgeTaper = r > 44 ? Math.max(0.3, 1 - (r - 44) / 14) : 1;
      const topY = Math.round((6 + Math.max(0, 1.0 - r / 48) * 7 + n * 4.5) * edgeTaper);
      for (let y = 0; y <= topY; y++) {
        const d = topY - y;
        const c = d === 0
          ? (n > 0.64 ? PAL.rimSlate : PAL.rockPale)
          : y <= 2
            ? PAL.rockDark
            : (n > 0.52 ? PAL.rockMid : PAL.rockDark);
        g.set(x, y, z, c, 'mineral');
      }
    }
  }

  // 2. Open-front rocky vaulted cavern dome with readable strata, exterior fluorite veins,
  //    and widened arch opening revealing interior star nodes and crystal spires
  for (let x = 6; x < W - 6; x++) {
    for (let z = 6; z < cz + 22; z++) {
      for (let y = 8; y < H - 8; y++) {
        const dx = x - cx;
        const dy = y - 34;
        const dz = z - cz;
        const strata = fbm2(x * 0.45, y * 0.75 + z * 0.15, 10, 9511);
        const ridge = Math.sin(Math.atan2(dz, dx) * 5 + strata * 2.4) * 0.06;
        const dist = Math.hypot(dx / 46, dy / 66, dz / 44);
        const outerBound = 1.06 + (strata - 0.5) * 0.16 + ridge;
        const innerBound = 0.78 + (strata - 0.5) * 0.08;
        if (dist > outerBound || dist < innerBound) continue;

        // Smooth rounded elliptical front arch opening so interior fluorite spires & stalactites frame cleanly
        if (z > cz + 2) {
          const archR = Math.hypot(dx / 27, Math.max(0, y - 16) / 60);
          if (archR < 1.0 && y < 78) continue;
        }

        const star = hash3i(x, y, z, 9601);
        const onCeiling = dy > 18 && dist < 0.92;
        const veinBand = Math.abs(Math.sin(y * 0.14 + dx * 0.09 + strata * 3.2));
        const onExteriorVein = veinBand < 0.18 && strata > 0.44 && y > 16;

        let c = strata > 0.6 ? PAL.rimSlate : strata > 0.38 ? PAL.rockPale : strata > 0.22 ? PAL.rockMid : PAL.rockDark;
        if (strata > 0.48 && (y % 9 < 2)) c = PAL.rockWarm;

        let mat = 'mineral';
        if (onCeiling && star > 0.92) {
          c = PAL.starCore;
          mat = 'emissive_lamp';
        } else if (onCeiling && star > 0.84) {
          c = hash2i(x, z, 9613) > 0.5 ? PAL.fluoCyan : PAL.fluoViolet;
          mat = 'emissive_lamp';
        } else if (onExteriorVein) {
          c = hash2i(x, y, 9629) > 0.45 ? PAL.fluoTeal : PAL.fluoViolet;
          if (star > 0.82) {
            c = PAL.fluoCyan;
            mat = 'emissive_lamp';
          }
        }
        g.set(x, y, z, c, mat);
      }
    }
  }

  // 3. Thick erupting floor fluorite prism clusters around the cavern rim & arch entrance
  const spires = [
    { x: cx - 22, z: cz + 14, dx: 5, dy: 28, dz: -4, r: 3.6, violet: true },
    { x: cx - 10, z: cz + 10, dx: -3, dy: 21, dz: 3, r: 2.9, violet: false },
    { x: cx + 22, z: cz + 12, dx: -5, dy: 32, dz: -3, r: 3.9, violet: false },
    { x: cx + 14, z: cz - 6, dx: -6, dy: 34, dz: 4, r: 3.4, violet: true },
    { x: cx - 18, z: cz - 10, dx: 6, dy: 26, dz: 5, r: 3.2, violet: false },
    // Exterior flank crystal clusters for 360-degree silhouette interest
    { x: cx - 34, z: cz + 10, dx: -8, dy: 19, dz: 6, r: 2.7, violet: false },
    { x: cx + 34, z: cz + 8, dx: 8, dy: 20, dz: 6, r: 2.8, violet: true },
  ];
  for (const sp of spires) {
    addTaperedCrystal(g, sp.x, 9, sp.z, sp.dx, sp.dy, sp.dz, sp.r, 0.7, sp.violet);
  }

  // 4. Hanging ceiling fluorite stalactite star clusters anchored solidly into dome ceiling
  for (let i = 0; i < 6; i++) {
    const a = -Math.PI * 0.85 + (i / 5) * Math.PI * 0.7;
    const sx = cx + Math.cos(a) * 22;
    const sz = cz + Math.sin(a) * 16;
    const len = 18 + Math.round(hash2i(i, 7, 9719) * 12);
    addTaperedCrystal(g, sx, 88, sz, 0, -len, 0, 2.5, 0.6, hash2i(i, 19, 9719) <= 0.5);
  }

  g.pruneFloatingVoxels?.({ policy: 'ground' });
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
