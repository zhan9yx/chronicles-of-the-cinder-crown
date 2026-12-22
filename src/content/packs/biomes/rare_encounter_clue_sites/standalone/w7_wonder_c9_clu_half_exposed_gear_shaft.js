import { grid, paint, strand, finish } from '../../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c9_clu_half_exposed_gear_shaft';
export const VOXEL_SIZE = 0.05;
const W = 120;
const H = 104;
const D = 120;

const PAL = Object.freeze({
  earthDark: 0x3d2f22,
  earthMid: 0x5c4734,
  grass: 0x4d6b3d,
  rockDark: 0x2b2e33,
  rockMid: 0x474c54,
  ironDark: 0x292d33,
  ironMid: 0x464e59,
  bronzeDark: 0x594020,
  brass: 0xcfa049,
  brassBright: 0xf0ca6e,
  timber: 0x6b4d32,
});

function hash3i(x, y, z, seed = 12211) {
  let h = (x * 374761393 + y * 668265263 + z * 2147483647 + seed * 1597334677) | 0;
  h = ((h ^ (h >> 13)) * 1274126177) | 0;
  return ((h ^ (h >> 16)) >>> 0) / 4294967295;
}

function hash2i(x, z, seed = 12211) {
  return hash3i(x, 0, z, seed);
}

function smoothNoise2(x, z, scale, seed = 12211) {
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

function fbm2(x, z, baseScale, seed = 12211) {
  return (
    smoothNoise2(x, z, baseScale, seed) * 0.56 +
    smoothNoise2(x, z, baseScale * 0.5, seed + 41) * 0.28 +
    smoothNoise2(x, z, baseScale * 0.25, seed + 83) * 0.16
  );
}

export const fluidContainers = Object.freeze([]);
export const fluidSources = Object.freeze([]);

export const atmosphereProfile = Object.freeze({
  biome: 'rare_clue_site',
  ambientTint: 0xc2b8a3,
  fogColor: 0x999180,
  fogDensity: 0.013,
  emissiveAccent: 0xcfa049,
  dustMotes: true,
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'inspect_shaft',
    label: 'Inspect Exposed Shaft',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.0, z: 2.85 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 1.0, z: 0.95 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.0, z: 2.85 }) }),
  }),
  Object.freeze({
    id: 'turn_gear',
    label: 'Test Drive Gear',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 1.9, y: 0.0, z: 2.0 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.95, y: 1.15, z: 0.7 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 1.9, y: 0.0, z: 2.0 }) }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'inspect',
      kind: 'clue',
      socket: 'inspect_shaft',
      at: Object.freeze([0.0, 1.05, 0.9]),
    }),
    Object.freeze({
      id: 'gear',
      kind: 'control',
      socket: 'turn_gear',
      at: Object.freeze([0.9, 1.2, 0.65]),
    }),
  ]),
});

function addGear(g, gx, gy, gz, rad, thick, teeth) {
  for (let u = -rad - 3; u <= rad + 3; u++) {
    for (let v = -rad - 3; v <= rad + 3; v++) {
      const r = Math.hypot(u, v);
      const a = Math.atan2(v, u);
      const tooth = Math.cos(a * teeth) > 0.25 ? 2.5 : 0;
      if (r < 3 || (r > 5 && r < rad - 3.5 && Math.abs(Math.sin(a * 2.5)) > 0.35)) continue;
      if (r <= rad + tooth) {
        for (let t = -thick; t <= thick; t++) {
          g.set(Math.round(gx + u), Math.round(gy + v), Math.round(gz + t), r > rad - 1.5 ? PAL.bronzeDark : PAL.brass, 'metal');
        }
      }
    }
  }
}

function buildGrid() {
  const g = grid(W, H, D, VOXEL_SIZE);
  const cx = W * 0.5;
  const cz = D * 0.5;

  // 1. Cutaway earth-and-stone hillside cradling the exposed shaft
  for (let x = 6; x < W - 6; x++) {
    for (let z = 6; z < D - 6; z++) {
      const r = Math.hypot(x - cx, z - cz);
      const n = fbm2(x, z, 15, 12227);
      if (r > 50 + (n - 0.5) * 8) continue;

      const back = Math.max(0, Math.min(1, (cz + 12 - z) / 42));
      const inPit = r < 22 && z > cz - 14;
      let topY = inPit ? 6 : Math.round(10 + back * 38 + n * 6.0);
      for (let y = 0; y <= topY; y++) {
        const d = topY - y;
        let c = PAL.rockDark;
        if (d === 0 && !inPit) c = n > 0.45 ? PAL.grass : PAL.earthMid;
        else if (d < 4) c = PAL.earthDark;
        else c = hash3i(x, y, z, 12251) > 0.52 ? PAL.rockMid : PAL.rockDark;
        g.set(x, y, z, c, 'metal');
      }
    }
  }

  // 2. Central vertical iron drive shaft rising from the pit
  for (let y = 6; y <= 84; y++) {
    const collar = y % 16 < 2;
    for (let ox = -4; ox <= 4; ox++) {
      for (let oz = -4; oz <= 4; oz++) {
        if (Math.hypot(ox, oz) <= 4.1) {
          g.set(cx + ox, y, cz + oz, collar ? PAL.brassBright : PAL.ironMid, 'metal');
        }
      }
    }
  }

  // 3. Interlocking exposed brass drive gears mounted at canted depths
  addGear(g, cx - 10, 34, cz + 4, 15, 2, 12);
  addGear(g, cx + 12, 48, cz - 2, 13, 2, 10);
  addGear(g, cx, 22, cz + 6, 17, 2, 14);

  // 4. Timber excavation shoring frames bracing the earth cut
  const frames = [
    [[cx - 22, 6, cz + 14], [cx - 22, 44, cz + 14]],
    [[cx + 22, 6, cz + 14], [cx + 22, 44, cz + 14]],
    [[cx - 22, 42, cz + 14], [cx + 22, 42, cz + 14]],
  ];
  for (const pts of frames) {
    strand(g, pts, {
      radiusStart: 2.2,
      radiusEnd: 2.2,
      colorFn: () => PAL.timber,
    }, 0, 'wood');
  }

  paint(g, 'metal', { seed: 12281, strength: 0.13 });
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
