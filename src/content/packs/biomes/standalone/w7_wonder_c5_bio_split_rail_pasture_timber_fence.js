import { grid, paint, strand, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c5_bio_split_rail_pasture_timber_fence';
export const VOXEL_SIZE = 0.05;
export const W = 140;
export const H = 76;
export const D = 96;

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
    noise2(x * 2.03 + 11.7, z * 2.03 - 5.3, seed + 17) * 0.30 +
    noise2(x * 4.11 - 3.1, z * 4.11 + 8.9, seed + 41) * 0.15
  );
}

function pickPalette(val, arr) {
  const idx = Math.max(0, Math.min(arr.length - 1, Math.floor(val * arr.length)));
  return arr[idx];
}

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'pasture_watering_trough_basin',
    closedShell: true,
    initialMass: 0,
    boundsLocal: Object.freeze({
      min: Object.freeze([-1.35, 0.25, 0.25]),
      max: Object.freeze([0.65, 0.70, 1.05]),
    }),
    maxDepthM: 0.45,
  }),
]);

export const fluidSources = Object.freeze([
  Object.freeze({
    id: "pasture_trough_spout_seep",
    kind: "spring",
    fluidKind: "water",
    targetContainerId: "pasture_watering_trough_basin",
    position: Object.freeze([-1.4, 0.96, 0.65]),
    normal: Object.freeze([0.4229, -0.9062, 0]),
    thicknessM: 0.55,
    aeratedCore: true,
    flowVelocityMps: 0.8276,
    causticDepthAbsorption: 0.3533,
    plungePoolFoamAnchors: Object.freeze([
      Object.freeze({ position: Object.freeze([-1.05, 0.58, 0.65]), radiusM: 0.45 }),
    ]),
  }),
]);

export const atmosphereProfile = Object.freeze({
  id: 'pasture_fence_calm_day',
  mood: 'everyday_calm',
  ambientTintHex: 0xf4ecd8,
  fogHex: 0xcfd9c6,
  fogDensity: 0.0045,
  particleHint: 'drifting_pollen',
  windStrength: 0.22,
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'water_draw_trough',
    kind: 'water_draw',
    portId: 'water',
    label: 'Draw water from pasture trough',
    approachLocal: Object.freeze({
      position: Object.freeze({ x: -0.35, y: 0, z: 1.85 }),
      yaw: Math.PI,
    }),
    contactLocal: Object.freeze({
      position: Object.freeze({ x: -0.35, y: 0.72, z: 1.12 }),
      yaw: Math.PI,
    }),
    exitLocal: Object.freeze({
      position: Object.freeze({ x: -0.35, y: 0, z: 2.05 }),
      yaw: Math.PI,
    }),
  }),
  Object.freeze({
    id: 'inspect_lantern_post',
    kind: 'inspect',
    portId: 'inspect',
    label: 'Inspect mortised corner post and lantern',
    approachLocal: Object.freeze({
      position: Object.freeze({ x: -2.25, y: 0, z: 1.45 }),
      yaw: -Math.PI * 0.25,
    }),
    contactLocal: Object.freeze({
      position: Object.freeze({ x: -1.75, y: 1.15, z: 0.85 }),
      yaw: -Math.PI * 0.25,
    }),
    exitLocal: Object.freeze({
      position: Object.freeze({ x: -2.45, y: 0, z: 1.65 }),
      yaw: -Math.PI * 0.25,
    }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'water',
      kind: 'water',
      socket: 'water_draw_trough',
      at: Object.freeze([-0.35, 0.72, 1.12]),
    }),
    Object.freeze({
      id: 'inspect',
      kind: 'clue',
      socket: 'inspect_lantern_post',
      at: Object.freeze([-1.75, 1.15, 0.85]),
    }),
  ]),
});

export function build(id = entryId, ctx = {}) {
  const g = grid(W, H, D, VOXEL_SIZE);

  const soilPalette = [0x4f3b2b, 0x543e2c, 0x473527, 0x5d4634];
  const turfPalette = [0x46732b, 0x4d7c2e, 0x5a8c35, 0x65993b];
  const stonePalette = [0x585d56, 0x67635c, 0x757b72, 0x83887e];

  const woodBeam = paint('timber', 0x6b4d34);
  const woodRail = paint('timber', 0x7c5a3d);
  const woodDark = paint('timber', 0x523925);
  const woodEnd = paint('endgrain', 0x8a6949);
  const ironPaint = paint('metal', 0x3b3f44);
  const stonePaint = paint('ashlar', 0x6f736b);

  // 1. Organic grounded earthen verge and pasture turf mound (y = 0 at base)
  const cx = W * 0.5;
  const cz = D * 0.5;
  for (let z = 2; z < D - 2; z++) {
    for (let x = 2; x < W - 2; x++) {
      const dx = (x - cx) / (W * 0.46);
      const dz = (z - cz) / (D * 0.44);
      const radial = Math.hypot(dx, dz);
      const edgeWarp = (fbm2(x * 0.06, z * 0.06, 101) - 0.5) * 0.34;
      if (radial + edgeWarp > 1.0) continue;

      const mound = Math.max(0, 1 - radial * 0.92);
      const hVal = fbm2(x * 0.055, z * 0.055, 211);
      const topY = Math.max(2, Math.min(7, Math.round(2 + mound * 2.4 + hVal * 2.2)));

      for (let y = 0; y <= topY; y++) {
        const n3 = hash3i(x, y, z, 307);
        if (y < topY - 1) {
          g.set(x, y, z, pickPalette(n3, soilPalette), 'soil');
        } else if (y === topY - 1) {
          g.set(x, y, z, n3 > 0.72 ? pickPalette(hVal, stonePalette) : pickPalette(n3, soilPalette), 'soil');
        } else {
          // trampled dirt path near trough, turf elsewhere
          const inPath = x >= 34 && x <= 96 && z >= 46 && z <= 84;
          if (inPath && fbm2(x * 0.11, z * 0.11, 409) > 0.32) {
            g.set(x, y, z, pickPalette(n3, soilPalette), 'soil');
          } else {
            g.set(x, y, z, pickPalette(fbm2(x * 0.09, z * 0.09, 503), turfPalette), 'leaf');
          }
        }
      }
    }
  }

  // 2. Mortise-and-tenon split-rail timber fence posts
  const posts = [
    { x: 24, z: 32, h: 36, corner: false },
    { x: 54, z: 30, h: 37, corner: false },
    { x: 38, z: 62, h: 48, corner: true }, // tall corner lantern post
    { x: 84, z: 28, h: 36, corner: false },
    { x: 114, z: 34, h: 35, corner: false },
  ];

  // Main fence line along rear (z ~ 28..34)
  for (const p of posts) {
    const rad = p.corner ? 3 : 2;
    // Footing cobbles grounded into the turf
    for (let z = p.z - rad - 2; z <= p.z + rad + 2; z++) {
      for (let x = p.x - rad - 2; x <= p.x + rad + 2; x++) {
        if (Math.hypot(x - p.x, z - p.z) <= rad + 1.8) {
          g.box(x, 1, z, x, 5, z, stonePaint(x, 3, z), 'stone');
        }
      }
    }
    // Timber shaft
    for (let y = 4; y <= p.h; y++) {
      for (let z = p.z - rad; z <= p.z + rad; z++) {
        for (let x = p.x - rad; x <= p.x + rad; x++) {
          const isCap = y === p.h;
          const color = isCap ? woodEnd(x, y, z) : woodBeam(x, y, z);
          g.set(x, y, z, color, 'wood');
        }
      }
    }
    // Cap bevel
    g.box(p.x - rad + 1, p.h + 1, p.z - rad + 1, p.x + rad - 1, p.h + 2, p.z + rad - 1, woodDark(p.x, p.h, p.z), 'wood');
  }

  // Split rails connecting rear line posts (with mortised tenon projections)
  const railSpans = [
    [posts[0], posts[1]],
    [posts[1], posts[3]],
    [posts[3], posts[4]],
    [posts[0], posts[2]], // angling forward to the corner lantern post
  ];
  for (const [a, b] of railSpans) {
    for (const ry of [13, 25]) {
      const sag = ry === 13 ? 1 : 0;
      const mx = Math.round((a.x + b.x) * 0.5);
      const mz = Math.round((a.z + b.z) * 0.5);
      strand(g, [[a.x, ry, a.z], [mx, ry - sag, mz], [b.x, ry, b.z]], woodRail, 1, 'wood');
      // Iron brace collar near post joints
      g.box(a.x - 1, ry - 1, a.z - 1, a.x + 1, ry + 1, a.z + 1, ironPaint(a.x, ry, a.z), 'metal');
    }
  }

  // Hanging iron lantern bracket on tall corner post (posts[2])
  const lp = posts[2];
  strand(g, [[lp.x, 42, lp.z], [lp.x + 10, 42, lp.z], [lp.x + 10, 38, lp.z]], ironPaint, 1, 'metal');
  // Diagonal iron brace
  strand(g, [[lp.x + 2, 34, lp.z], [lp.x + 7, 41, lp.z]], ironPaint, 0, 'metal');
  // Lantern cage + warm amber glass core
  g.box(lp.x + 8, 35, lp.z - 2, lp.x + 12, 36, lp.z + 2, ironPaint(lp.x, 35, lp.z), 'metal');
  g.box(lp.x + 9, 30, lp.z - 1, lp.x + 11, 34, lp.z + 1, 0xffd07a, 'emissive_glass');
  g.box(lp.x + 8, 28, lp.z - 2, lp.x + 12, 29, lp.z + 2, ironPaint(lp.x, 28, lp.z), 'metal');
  for (const dx of [-2, 2]) {
    for (const dz of [-2, 2]) {
      g.box(lp.x + 10 + dx, 29, lp.z + dz, lp.x + 10 + dx, 35, lp.z + dz, ironPaint(lp.x, 32, lp.z), 'metal');
    }
  }

  // 3. Dry hollow timber-and-fieldstone pasture watering trough
  // Interior bounds match fluidContainers[0].boundsLocal:
  // x: 43..83 -> (-1.35..0.65m), y: 5..14 -> (0.25..0.70m), z: 53..69 -> (0.25..1.05m)
  const tx0 = 40;
  const tx1 = 86;
  const tz0 = 50;
  const tz1 = 72;
  const ty0 = 2;
  const ty1 = 15;

  // Stone base plinth
  g.box(tx0 - 2, 0, tz0 - 2, tx1 + 2, ty0 + 2, tz1 + 2, stonePaint(tx0, 2, tz0), 'stone');
  // Outer thick timber plank trough body
  for (let y = ty0 + 2; y <= ty1; y++) {
    for (let z = tz0; z <= tz1; z++) {
      for (let x = tx0; x <= tx1; x++) {
        g.set(x, y, z, woodBeam(x, y, z), 'wood');
      }
    }
  }
  // Iron hoops binding the trough
  for (const hy of [ty0 + 5, ty1 - 2]) {
    for (let x = tx0; x <= tx1; x++) {
      g.set(x, hy, tz0, ironPaint(x, hy, tz0), 'metal');
      g.set(x, hy, tz1, ironPaint(x, hy, tz1), 'metal');
    }
    for (let z = tz0; z <= tz1; z++) {
      g.set(tx0, hy, z, ironPaint(tx0, hy, z), 'metal');
      g.set(tx1, hy, z, ironPaint(tx1, hy, z), 'metal');
    }
  }
  // Hollow out the trough interior completely (100% DRY, zero baked blue water voxels!)
  g.clearBox(43, 6, 53, 83, ty1 + 2, 69);
  // Damp darkened stone bottom floor inside trough
  for (let z = 53; z <= 69; z++) {
    for (let x = 43; x <= 83; x++) {
      const nv = hash2i(x, z, 709);
      g.set(x, 5, z, nv > 0.5 ? 0x454942 : 0x52564e, 'wood');
    }
  }
  // Dry wooden feed spout projecting from corner post over the west end of the trough
  strand(g, [[lp.x, 19, lp.z], [45, 18, 61]], woodDark, 1, 'wood');
  g.clearBox(40, 19, 60, 45, 20, 62);

  // Small patch of golden lichen & low grass tufts near the trough base
  const tuftCoords = [
    [28, 48], [32, 72], [58, 76], [78, 75], [94, 64], [102, 46], [68, 36], [46, 38],
  ];
  for (let i = 0; i < tuftCoords.length; i++) {
    const [gx, gz] = tuftCoords[i];
    const gh = 3 + Math.floor(hash2i(gx, gz, 911) * 4);
    strand(g, [[gx, 4, gz], [gx + (i > 4 ? 1 : -1), 4 + gh, gz]], pickPalette(hash2i(gx, gz, 919), turfPalette), 0, 'leaf');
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
