import { grid, paint, strand, finish } from '../../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c9_clu_overturned_gilded_coach';
export const VOXEL_SIZE = 0.05;
const W = 120;
const H = 88;
const D = 112;

const PAL = Object.freeze({
  dirtDark: 0x453526,
  dirtMid: 0x6b523b,
  dustLight: 0x9e8260,
  grass: 0x526b3e,
  mahogDark: 0x3d1c16,
  mahogMid: 0x662e24,
  velvet: 0x8f242c,
  goldDark: 0x8f6b29,
  goldBright: 0xe3b84f,
  iron: 0x363b42,
  leather: 0x523926,
});

function hash3i(x, y, z, seed = 12401) {
  let h = (x * 374761393 + y * 668265263 + z * 2147483647 + seed * 1597334677) | 0;
  h = ((h ^ (h >> 13)) * 1274126177) | 0;
  return ((h ^ (h >> 16)) >>> 0) / 4294967295;
}

function hash2i(x, z, seed = 12401) {
  return hash3i(x, 0, z, seed);
}

function smoothNoise2(x, z, scale, seed = 12401) {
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

function fbm2(x, z, baseScale, seed = 12401) {
  return (
    smoothNoise2(x, z, baseScale, seed) * 0.56 +
    smoothNoise2(x, z, baseScale * 0.5, seed + 47) * 0.28 +
    smoothNoise2(x, z, baseScale * 0.25, seed + 97) * 0.16
  );
}

export const fluidContainers = Object.freeze([]);
export const fluidSources = Object.freeze([]);

export const atmosphereProfile = Object.freeze({
  biome: 'rare_clue_site',
  ambientTint: 0xd9c7ad,
  fogColor: 0xb59e7d,
  fogDensity: 0.013,
  emissiveAccent: 0xe3b84f,
  dustDrift: true,
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'inspect_coach',
    label: 'Inspect Gilded Coach',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.0, z: 2.65 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.95, z: 0.9 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.0, z: 2.65 }) }),
  }),
  Object.freeze({
    id: 'open_chest',
    label: 'Search Spilled Chest',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 2.1, y: 0.0, z: 1.55 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 1.35, y: 0.65, z: 0.85 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 2.1, y: 0.0, z: 1.55 }) }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'inspect',
      kind: 'clue',
      socket: 'inspect_coach',
      at: Object.freeze([0.0, 1.0, 0.85]),
    }),
    Object.freeze({
      id: 'chest',
      kind: 'storage',
      socket: 'open_chest',
      at: Object.freeze([1.3, 0.7, 0.8]),
      accepts: Object.freeze(['relic', 'container', 'loot']),
      slots: 4,
    }),
  ]),
});

function addSpokedWheel(g, wx, wy, wz, r) {
  // Heavy solid wooden/iron hub housing seated downward onto the coach axle frame
  for (let y = wy - 8; y <= wy + 3; y++) {
    const hr = y >= wy - 1 && y <= wy + 2 ? 2.8 : 2.1;
    for (let ox = -3; ox <= 3; ox++) {
      for (let oz = -3; oz <= 3; oz++) {
        if (Math.hypot(ox, oz) <= hr) {
          const isCap = y === wy + 3;
          g.set(Math.round(wx + ox), Math.round(y), Math.round(wz + oz), isCap ? PAL.goldBright : PAL.iron, 'metal');
        }
      }
    }
  }
  // Thickened iron tire + gilded felloe rim (>=2v thick radially and vertically)
  for (let i = 0; i < 72; i++) {
    const a = (i / 72) * Math.PI * 2;
    for (const dr of [-1.0, 0.0, 0.8]) {
      const ox = Math.round(Math.cos(a) * (r + dr));
      const oz = Math.round(Math.sin(a) * (r + dr));
      g.set(Math.round(wx + ox), Math.round(wy), Math.round(wz + oz), dr > 0.2 ? PAL.iron : PAL.goldDark, 'metal');
      g.set(Math.round(wx + ox), Math.round(wy + 1), Math.round(wz + oz), dr > 0.2 ? PAL.iron : PAL.goldBright, 'metal');
    }
  }
  // Six solid gilded spokes connecting hub cleanly to the thickened rim
  for (let s = 0; s < 6; s++) {
    const a = (s / 6) * Math.PI * 2;
    strand(
      g,
      [
        [wx, wy + 0.5, wz],
        [wx + Math.cos(a) * (r - 0.5), wy + 0.5, wz + Math.sin(a) * (r - 0.5)],
      ],
      PAL.goldBright,
      1.1,
      'metal'
    );
  }
}

function buildGrid() {
  const g = grid(W, H, D, VOXEL_SIZE);
  const cx = W * 0.5;
  const cz = D * 0.5;

  // 1. Dusty rutted roadbed mound
  for (let x = 6; x < W - 6; x++) {
    for (let z = 6; z < D - 6; z++) {
      const r = Math.hypot(x - cx, z - cz);
      const n = fbm2(x, z, 16, 12413);
      if (r > 48 + (n - 0.5) * 8) continue;
      const topY = Math.round(Math.max(2, (1.0 - r / 52) * 8 + n * 4.0));
      for (let y = 0; y <= topY; y++) {
        const d = topY - y;
        let c = PAL.dirtDark;
        if (d === 0) c = r > 32 && n > 0.45 ? PAL.grass : n > 0.52 ? PAL.dustLight : PAL.dirtMid;
        g.set(x, y, z, c, 'wood');
      }
    }
  }

  // 2. Overturned mahogany & gilded coach cabin lying canted on its side
  for (let x = cx - 26; x <= cx + 20; x++) {
    for (let y = 7; y <= 38; y++) {
      for (let z = cz - 14; z <= cz + 14; z++) {
        const dx = x - (cx - 3);
        const dy = y - 22;
        const dz = z - cz;
        const rounded = Math.hypot(dx / 24, dy / 16) > 1.08;
        if (rounded) continue;

        const isShell = Math.abs(dz) >= 12 || Math.abs(dy) >= 13 || Math.abs(dx) >= 21;
        if (!isShell) continue;
        // Open side window cutout
        if (Math.abs(dz) >= 12 && Math.abs(dx) < 9 && dy > 2 && dy < 11) continue;

        const goldTrim = Math.abs(dy) >= 13 || Math.abs(dx) >= 20 || Math.abs(y - 22) <= 1;
        const roof = dx < -18;
        const c = goldTrim
          ? PAL.goldBright
          : roof
            ? PAL.velvet
            : hash3i(x, y, z, 12457) > 0.55
              ? PAL.mahogMid
              : PAL.mahogDark;
        g.set(x, y, z, c, 'wood');
      }
    }
  }

  // Heavy iron axle crossbeam connecting both upturned wheels through the coach undercarriage
  strand(g, [[cx - 18, 33, cz - 12], [cx - 18, 33, cz + 12]], PAL.iron, 1.8, 'metal');
  strand(g, [[cx + 12, 33, cz - 12], [cx + 12, 33, cz + 12]], PAL.iron, 1.8, 'metal');

  // 3. Exposed gilded spoked wheels seated firmly onto the upturned axle housings
  addSpokedWheel(g, cx - 18, 35, cz - 2, 11);
  addSpokedWheel(g, cx + 12, 36, cz + 2, 12);

  // 4. Spilled leather-and-gold travel chest beside the coach
  const chX = cx + 26;
  const chZ = cz + 16;
  for (let ox = -6; ox <= 6; ox++) {
    for (let oy = 0; oy <= 8; oy++) {
      for (let oz = -4; oz <= 4; oz++) {
        const strap = Math.abs(ox) === 3 || oy === 8;
        g.set(chX + ox, 5 + oy, chZ + oz, strap ? PAL.goldBright : PAL.leather, 'metal');
      }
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
