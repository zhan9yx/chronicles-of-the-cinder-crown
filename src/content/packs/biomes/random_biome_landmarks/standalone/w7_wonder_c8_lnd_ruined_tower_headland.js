import { grid, paint, strand, finish } from '../../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c8_lnd_ruined_tower_headland';
export const VOXEL_SIZE = 0.05;
const W = 120;
const H = 136;
const D = 120;

const PAL = Object.freeze({
  cliffDark: 0x2c2e33,
  cliffMid: 0x454952,
  cliffPale: 0x666b75,
  ashlar: 0x807e78,
  ashlarLite: 0xa19d92,
  turf: 0x4d6b3d,
  ivy: 0x3b5c34,
  timberDark: 0x3d2c1e,
  timberMid: 0x664932,
  roofSlate: 0x485461,
});

function hash3i(x, y, z, seed = 11311) {
  let h = (x * 374761393 + y * 668265263 + z * 2147483647 + seed * 1597334677) | 0;
  h = ((h ^ (h >> 13)) * 1274126177) | 0;
  return ((h ^ (h >> 16)) >>> 0) / 4294967295;
}

function hash2i(x, z, seed = 11311) {
  return hash3i(x, 0, z, seed);
}

function smoothNoise2(x, z, scale, seed = 11311) {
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

function fbm2(x, z, baseScale, seed = 11311) {
  return (
    smoothNoise2(x, z, baseScale, seed) * 0.56 +
    smoothNoise2(x, z, baseScale * 0.5, seed + 47) * 0.28 +
    smoothNoise2(x, z, baseScale * 0.25, seed + 97) * 0.16
  );
}

export const fluidContainers = Object.freeze([]);
export const fluidSources = Object.freeze([]);

export const atmosphereProfile = Object.freeze({
  biome: 'coastal_headland',
  ambientTint: 0xc2ccd6,
  fogColor: 0x9aa8b5,
  fogDensity: 0.013,
  emissiveAccent: 0xa19d92,
  seaWind: true,
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'inspect_tower',
    label: 'Inspect Ruined Tower',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.0, z: 2.95 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 1.55, z: 1.15 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.0, z: 2.95 }) }),
  }),
  Object.freeze({
    id: 'rest_hearth',
    label: 'Shelter Inside Tower',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 1.8, y: 0.0, z: 2.25 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.4, y: 1.6, z: 0.2 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 1.8, y: 0.0, z: 2.25 }) }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'inspect',
      kind: 'clue',
      socket: 'inspect_tower',
      at: Object.freeze([0.0, 1.6, 1.05]),
    }),
    Object.freeze({
      id: 'rest',
      kind: 'rest',
      socket: 'rest_hearth',
      at: Object.freeze([0.35, 1.65, 0.15]),
    }),
  ]),
});

function buildGrid() {
  const g = grid(W, H, D, VOXEL_SIZE);
  const cx = W * 0.5;
  const cz = D * 0.5;

  // 1. Stepped rocky headland outcrop
  for (let x = 4; x < W - 4; x++) {
    for (let z = 4; z < D - 4; z++) {
      const r = Math.hypot(x - cx, z - cz);
      const n = fbm2(x, z, 16, 11329);
      if (r > 52 + (n - 0.5) * 10) continue;
      const topY = Math.round(Math.max(2, (1.0 - r / 54) * 36 + n * 10));
      for (let y = 0; y <= topY; y++) {
        const d = topY - y;
        let c = n > 0.56 ? PAL.cliffMid : PAL.cliffDark;
        if (d === 0 && r < 34) c = n > 0.52 ? PAL.turf : PAL.cliffPale;
        else if (d < 3) c = PAL.cliffPale;
        g.set(x, y, z, c, 'stone');
      }
    }
  }

  // 2. Fractured cylindrical stone watchtower shell with jagged top collapse
  const tBase = 28;
  for (let y = tBase; y <= 118; y++) {
    const f = (y - tBase) / 90;
    const outerR = 20 - f * 2.5;
    const innerR = outerR - 4.5;
    for (let x = cx - 22; x <= cx + 22; x++) {
      for (let z = cz - 22; z <= cz + 22; z++) {
        const dx = x - cx;
        const dz = z - cz;
        const r = Math.hypot(dx, dz);
        if (r > outerR || r < innerR) continue;
        const ang = Math.atan2(dz, dx);
        const collapseY = 76 + Math.sin(ang * 1.4 - 0.6) * 28 + Math.cos(ang * 3.0) * 10;
        if (y > collapseY) continue;
        // Arched doorway on south side
        if (dz > 0 && Math.abs(dx) < 6 && y < tBase + 22) continue;
        // Narrow arrow slits
        if (y > tBase + 34 && y < tBase + 46 && (Math.abs(dx) <= 1 || Math.abs(dz) <= 1)) continue;

        const h = hash3i(x, y, z, 11383);
        const ivy = h > 0.8 && dz > -4 && y < tBase + 36;
        const c = ivy ? PAL.ivy : h > 0.52 ? PAL.ashlarLite : PAL.ashlar;
        g.set(x, y, z, c, 'stone');
      }
    }
  }

  // 3. Leaning charred timber roof rafters projecting from the intact north rim
  const rafters = [
    [[cx - 12, 92, cz - 12], [cx + 4, 116, cz - 2]],
    [[cx + 12, 88, cz - 12], [cx - 2, 112, cz + 2]],
    [[cx, 96, cz - 16], [cx, 122, cz - 2]],
  ];
  for (const pts of rafters) {
    strand(g, pts, {
      radiusStart: 1.8,
      radiusEnd: 1.1,
      colorFn: (t) => (t > 0.5 ? PAL.timberMid : PAL.timberDark),
    }, 0, 'wood');
  }

  // Fallen slate & rubble pile beside the south threshold
  for (let i = 0; i < 16; i++) {
    const rx = cx + (hash2i(i, 3, 11411) - 0.5) * 28;
    const rz = cz + 20 + hash2i(i, 7, 11411) * 14;
    const sz = 2 + Math.round(hash2i(i, 13, 11411) * 3);
    for (let ox = -sz; ox <= sz; ox++) {
      for (let oz = -sz; oz <= sz; oz++) {
        for (let oy = 0; oy <= Math.max(1, sz - 1); oy++) {
          if (Math.hypot(ox, oz) <= sz) {
            g.set(Math.round(rx + ox), 24 + oy, Math.round(rz + oz), oy === 0 ? PAL.cliffMid : PAL.roofSlate, 'basalt');
          }
        }
      }
    }
  }

  paint(g, 'ashlar', { seed: 11443, strength: 0.13 });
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
