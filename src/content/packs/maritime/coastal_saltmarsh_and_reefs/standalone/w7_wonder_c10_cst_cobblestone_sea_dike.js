import { grid, paint, strand, finish } from '../../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c10_cst_cobblestone_sea_dike';
export const VOXEL_SIZE = 0.05;
export const W = 148;
export const H = 84;
export const D = 104;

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
    noise2(x * 2.05 + 5.3, z * 2.05 - 6.1, seed + 17) * 0.30 +
    noise2(x * 4.13 - 3.7, z * 4.13 + 8.9, seed + 43) * 0.15
  );
}

function pickPalette(val, arr) {
  return arr[Math.max(0, Math.min(arr.length - 1, Math.floor(val * arr.length)))];
}

export const fluidContainers = Object.freeze([]);
export const fluidSources = Object.freeze([]);

export const atmosphereProfile = Object.freeze({
  id: 'cobblestone_sea_dike_calm',
  mood: 'everyday_calm',
  ambientTintHex: 0xebe8dc,
  fogHex: 0xc9d7db,
  fogDensity: 0.0046,
  particleHint: 'sea_salt_motes',
  windStrength: 0.28,
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'inspect_sea_dike',
    kind: 'inspect',
    portId: 'inspect',
    label: 'Inspect salt-crusted cobblestone sea dike coping',
    approachLocal: Object.freeze({
      position: Object.freeze({ x: 0.0, y: 0, z: 2.15 }),
      yaw: Math.PI,
    }),
    contactLocal: Object.freeze({
      position: Object.freeze({ x: 0.0, y: 1.55, z: 0.95 }),
      yaw: Math.PI,
    }),
    exitLocal: Object.freeze({
      position: Object.freeze({ x: 0.0, y: 0, z: 2.45 }),
      yaw: Math.PI,
    }),
  }),
  Object.freeze({
    id: 'rest_dike_crest',
    kind: 'rest',
    portId: 'rest',
    label: 'Rest beside the iron mooring bollard on the dike crest',
    approachLocal: Object.freeze({
      position: Object.freeze({ x: -1.65, y: 0, z: 1.45 }),
      yaw: Math.PI * 0.15,
    }),
    contactLocal: Object.freeze({
      position: Object.freeze({ x: -1.15, y: 1.45, z: 0.45 }),
      yaw: Math.PI * 0.15,
    }),
    exitLocal: Object.freeze({
      position: Object.freeze({ x: -1.95, y: 0, z: 1.75 }),
      yaw: Math.PI * 0.15,
    }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'inspect',
      kind: 'clue',
      socket: 'inspect_sea_dike',
      at: Object.freeze([0.0, 1.55, 0.95]),
    }),
    Object.freeze({
      id: 'rest',
      kind: 'rest',
      socket: 'rest_dike_crest',
      at: Object.freeze([-1.15, 1.45, 0.45]),
    }),
  ]),
});

export function build(id = entryId, ctx = {}) {
  const g = grid(W, H, D, VOXEL_SIZE);

  const sandWet = [0x7d6f58, 0x8f7e63, 0x6f624d];
  const sandDry = [0xbfb093, 0xc9b896, 0xb2a182];
  const saltCrust = [0xdce4ed, 0xe8e4d8, 0xc5ced6];
  const cobble = paint('ashlar', 0x636b75);
  const cobbleDark = paint('ashlar', 0x454c54);
  const timber = paint('timber', 0x4a3220);
  const iron = paint('metal', 0x3b3f46);
  const marshGrass = [0x487544, 0x527d46, 0x3d6338];

  const cx = W * 0.5;
  const cz = D * 0.5;

  // 1. Grounded coastal shingle & sandbank apron (y = 0)
  for (let z = 4; z < D - 4; z++) {
    for (let x = 4; x < W - 4; x++) {
      const dx = (x - cx) / 68;
      const dz = (z - cz) / 46;
      const r = Math.hypot(dx, dz) + (fbm2(x * 0.05, z * 0.05, 101) - 0.5) * 0.22;
      if (r > 1.0) continue;
      const h = Math.max(2, Math.round(3 + fbm2(x * 0.07, z * 0.07, 211) * 2.5));
      for (let y = 0; y <= h; y++) {
        const n = hash3i(x, y, z, 307);
        const col = y === h ? (z < cz ? pickPalette(n, sandWet) : pickPalette(n, sandDry)) : pickPalette(n, sandWet);
        g.set(x, y, z, col, 'sand');
      }
    }
  }

  // 2. Curved battered cobblestone sea dike wall spanning east-west
  for (let x = 12; x <= W - 12; x++) {
    const curveZ = cz + Math.sin(((x - cx) / (W * 0.45)) * 1.1) * 7.0;
    const baseHalf = 22;
    const crestHalf = 9;
    const crestH = 38;

    for (let y = 2; y <= crestH; y++) {
      const t = (y - 2) / (crestH - 2);
      const half = baseHalf * (1 - t) + crestHalf * t;
      const z0 = Math.round(curveZ - half);
      const z1 = Math.round(curveZ + half);
      for (let z = z0; z <= z1; z++) {
        const n3 = hash3i(x, y, z, 409);
        const isSaltLine = y >= 10 && y <= 14 && z < curveZ - half + 3 && fbm2(x * 0.14, y * 0.14, 431) > 0.38;
        const isTurf = z > curveZ + half - 4 && y < crestH - 2 && fbm2(x * 0.12, z * 0.12, 461) > 0.4;
        const col = isSaltLine
          ? pickPalette(n3, saltCrust)
          : isTurf
            ? pickPalette(n3, marshGrass)
            : y <= 10
              ? cobbleDark(x, y, z)
              : cobble(x, y, z);
        g.set(x, y, z, col, 'sand');
      }
    }
    // Coping cap stones along dike crest
    const czRound = Math.round(curveZ);
    g.box(x, crestH + 1, czRound - crestHalf, x, crestH + 3, czRound - crestHalf + 2, cobble(x, crestH + 2, czRound), 'stone');
    g.box(x, crestH + 1, czRound + crestHalf - 2, x, crestH + 3, czRound + crestHalf, cobble(x, crestH + 2, czRound), 'stone');
  }

  // 3. Timber wave-breaker fender pilings on seaward face
  const pilingXs = [26, 48, 74, 100, 122];
  for (const px of pilingXs) {
    const pz = Math.round(cz + Math.sin(((px - cx) / (W * 0.45)) * 1.1) * 7.0 - 22);
    const ph = 34 + Math.floor(hash2i(px, pz, 509) * 8);
    strand(g, [[px, 2, pz], [px, ph, pz]], timber, 2, 'wood');
    // Horizontal cross-wale timber
    if (px < 120) {
      strand(g, [[px, 20, pz], [px + 24, 20, pz]], timber, 1, 'wood');
    }
  }

  // 4. Cast-iron mooring bollard on crest + salt-marsh grass tufts
  g.box(cx - 18, 39, cz - 3, cx - 12, 41, cz + 3, iron(cx - 15, 40, cz), 'metal');
  g.ellipsoid(cx - 15, 46, cz, 2.2, 5, 2.2, iron(cx - 15, 46, cz), 'metal');
  g.ellipsoid(cx - 15, 51, cz, 3.2, 1.5, 3.2, iron(cx - 15, 51, cz), 'metal');

  for (const [gx, gz] of [[32, 74], [52, 78], [88, 76], [110, 72]]) {
    const gh = 5 + Math.floor(hash2i(gx, gz, 607) * 5);
    strand(g, [[gx, 4, gz], [gx + 1, 4 + gh, gz]], pickPalette(hash2i(gx, gz, 619), marshGrass), 0, 'leaf');
  }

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
