import { grid, paint, strand, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c2_sea_wreck_sunken_treasure_galleon_shoal';
export const ITEM_ID = entryId;
export const VOXEL_SIZE = 0.05;

const W = 90;
const H = 68;
const D = 76;
const CX = 45;
const CZ = 38;

const r3 = (v) => Math.round(v * 1000) / 1000;
const localX = (vx) => r3((vx - W * 0.5) * VOXEL_SIZE);
const localY = (vy) => r3(vy * VOXEL_SIZE);
const localZ = (vz) => r3((vz - D * 0.5) * VOXEL_SIZE);
const localVec = (x, y, z) => Object.freeze({ x: localX(x), y: localY(y), z: localZ(z) });
const localNominal = (x, y, z) => Object.freeze([localX(x), localY(y), localZ(z)]);

function hash2i(x, z, seed = 6203) {
  let h = (Math.imul(x, 374761393) + Math.imul(z, 668265263) + Math.imul(seed, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function hash3i(x, y, z, seed = 9719) {
  let h = (
    Math.imul(x, 374761393) +
    Math.imul(y, 668265263) +
    Math.imul(z, 2147483647) +
    Math.imul(seed, 1442695041)
  ) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function valueNoise2(x, z, seed = 6203) {
  const ix = Math.floor(x);
  const iz = Math.floor(z);
  const fx = x - ix;
  const fz = z - iz;
  const ux = fx * fx * (3 - 2 * fx);
  const uz = fz * fz * (3 - 2 * fz);
  const a = hash2i(ix, iz, seed);
  const b = hash2i(ix + 1, iz, seed);
  const c = hash2i(ix, iz + 1, seed);
  const d = hash2i(ix + 1, iz + 1, seed);
  return (a + (b - a) * ux) + ((c - a) + (a - b - c + d) * ux) * uz;
}

function fbm2(x, z, seed = 6203) {
  return (
    valueNoise2(x, z, seed) * 0.56 +
    valueNoise2(x * 2.09 + 7.1, z * 2.09 - 5.2, seed + 17) * 0.28 +
    valueNoise2(x * 4.13 - 3.4, z * 4.13 + 12.8, seed + 37) * 0.16
  );
}

const PAL = {
  shoalSand: [0xcbc0a4, 0xbfb395, 0xd8ceba],
  reefRock: [0x6c6e68, 0x5d5f59, 0x7a7c75],
  hullOak: [0x5e442c, 0x4f3823, 0x6c4f35],
  brass: [0xb89643, 0x9e7e34],
  goldCoin: [0xf2c94c, 0xe0b438],
  coralPink: [0xcf7c72, 0xbd6b62],
  sailTatter: [0xcbbda0, 0xbbae92],
};

const PAINT_OAK = paint('timber', PAL.hullOak[0]);
const PAINT_SAND = paint('plaster', PAL.shoalSand[0]);

function pick(arr, n) {
  return arr[Math.min(arr.length - 1, Math.max(0, Math.floor(n * arr.length)))];
}

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'galleon_shoal_basin',
    kind: 'pool',
    closedShell: true,
    initialMass: 0,
    capacityL: 2450,
    bedY: localY(2),
    lipY: localY(9),
    center: localVec(CX, 5, CZ),
  }),
]);

export const fluidSources = Object.freeze([
  Object.freeze({
    id: "galleon_shoal_surge_inflow",
    kind: "seep",
    fluidKind: "water",
    targetContainerId: "galleon_shoal_basin",
    position: Object.freeze([-1.1, 0.2, 0.4]),
    normal: Object.freeze([0, -1, 0]),
    thicknessM: 0.72,
    aeratedCore: true,
    flowVelocityMps: 0.95,
    causticDepthAbsorption: 0.54,
    plungePoolFoamAnchors: Object.freeze([
      Object.freeze({ position: Object.freeze([-0.5, 0.2, 0.3]), radiusM: 0.48 }),
      Object.freeze({ position: Object.freeze([0.7, 0.2, -0.2]), radiusM: 0.48 }),
    ]),
  }),
]);

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_galleon_shoal_water',
    kind: 'water',
    label: 'Survey the shallow tidal shoal surrounding the wrecked galleon hull',
    approachLocal: Object.freeze({ position: localVec(CX, 2, CZ + 30), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: localVec(CX, 9, CZ + 20), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: localVec(CX, 2, CZ + 32), yaw: 0 }),
  }),
  Object.freeze({
    id: 'sock_galleon_chest_clue',
    kind: 'clue',
    label: 'Inspect the spilled brass-bound treasure chest inside the split oak hull',
    approachLocal: Object.freeze({ position: localVec(CX + 16, 4, CZ + 20), yaw: Math.PI * 1.2 }),
    contactLocal: Object.freeze({ position: localVec(CX + 8, 10, CZ + 6), yaw: Math.PI * 1.2 }),
    exitLocal: Object.freeze({ position: localVec(CX + 18, 4, CZ + 22), yaw: Math.PI * 0.2 }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'galleon_shoal_water_port',
      kind: 'water',
      socket: 'sock_galleon_shoal_water',
      at: localNominal(CX, 9, CZ + 20),
    }),
    Object.freeze({
      id: 'galleon_treasure_clue',
      kind: 'clue',
      socket: 'sock_galleon_chest_clue',
      at: localNominal(CX + 8, 10, CZ + 6),
    }),
  ]),
});

export const atmosphereProfile = Object.freeze({
  mode: 'everyday_calm',
  fogDensity: 0.012,
  mistLayerHeightM: 0.75,
  sprayIntensity: 0.16,
  windDriftMps: 3.0,
  ambientWarmth: 0.64,
});

function buildVoxelGrid() {
  const g = grid(W, H, D, VOXEL_SIZE);

  const setV = (x, y, z, col, mat = 'sand') => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (ix < 0 || ix >= W || iy < 0 || iy >= H || iz < 0 || iz >= D) return;
    g.set(ix, iy, iz, col, mat);
  };

  // 1. 100% DRY closed-wall coral shoal basin grounded at y = 0
  for (let x = 4; x < W - 4; x++) {
    for (let z = 4; z < D - 4; z++) {
      const dx = (x - CX) / 38;
      const dz = (z - CZ) / 31;
      const dist = Math.hypot(dx, dz);
      const n = fbm2(x * 0.09, z * 0.09, 2101);
      if (dist > 0.96 + (n - 0.5) * 0.2) continue;
      const inner = dist <= 0.64;
      const rim = dist > 0.64 && dist <= 0.82;
      const hTop = inner ? 2 : rim ? 9 + Math.round((n - 0.5) * 2.0) : Math.max(2, Math.round(8 - (dist - 0.82) * 32));
      for (let y = 0; y <= hTop; y++) {
        const hn = hash3i(x, y, z, 3119);
        const col = rim && hn > 0.72 ? pick(PAL.reefRock, hn) : PAINT_SAND(x, y, z);
        setV(x, y, z, col, 'sand');
      }
      if (rim && hash2i(x, z, 709) > 0.95) {
        setV(x, hTop + 1, z, pick(PAL.coralPink, hash2i(x, z, 719)), 'coral');
      }
    }
  }

  // 2. Half-buried listing treasure galleon oak hull & exposed ribs
  for (let s = -22; s <= 22; s++) {
    const u = s / 22;
    const beam = Math.max(2.5, (1 - Math.pow(u, 2.2)) * 10.5);
    const hullX = CX + s;
    const hullZBase = CZ - 2 + Math.round(u * 3);
    const deckH = 11 + (u > 0.45 ? Math.round((u - 0.45) * 16) : 0);
    for (let y = 3; y <= deckH; y++) {
      const t = (y - 3) / Math.max(1, deckH - 3);
      const rollOff = Math.round(t * 3.8); // listing slightly toward +Z
      const halfB = beam * (0.48 + t * 0.52);
      for (let zOff = -Math.ceil(halfB); zOff <= Math.ceil(halfB); zOff++) {
        const isWall = Math.abs(Math.abs(zOff) - halfB) < 1.5;
        const isKeel = y <= 5 && Math.abs(zOff) < 2;
        const isRib = s % 5 === 0 && isWall;
        if (!isWall && !isKeel && !isRib) continue;
        // Split breach midship on the +Z side
        if (s > -6 && s < 6 && zOff > 2 && y > 6) continue;
        const vx = hullX;
        const vz = hullZBase + zOff + rollOff;
        setV(vx, y, vz, PAINT_OAK(vx, y, vz), 'wood');
      }
    }
  }

  // 3. Snapped mainmast leaning at an angle + tattered sail cloth strip
  strand(g, [[CX - 4, 4, CZ - 1], [CX + 4, 54, CZ + 8]], PAINT_OAK, 1.55, 'wood');
  strand(g, [[CX - 10, 38, CZ + 4], [CX + 16, 42, CZ + 7]], PAINT_OAK, 0.9, 'wood');
  for (let x = CX - 8; x <= CX + 13; x++) {
    const t = (x - (CX - 8)) / 21;
    const yTop = Math.round(38 + t * 4);
    const drop = Math.round(8 + Math.sin(t * Math.PI) * 7);
    for (let y = yTop; y >= yTop - drop; y--) {
      const sway = Math.round(Math.sin((yTop - y) * 0.35 + t * 2) * 1.4);
      setV(x, y, CZ + 5 + Math.round(t * 2) + sway, pick(PAL.sailTatter, hash2i(x, y, 811)), 'cloth');
    }
  }

  // 4. Open brass-bound treasure chest spilling gold coins inside the hull breach
  for (let x = CX + 4; x <= CX + 10; x++) {
    for (let z = CZ + 2; z <= CZ + 6; z++) {
      for (let y = 3; y <= 7; y++) {
        const isEdge = x === CX + 4 || x === CX + 10 || z === CZ + 2 || z === CZ + 6;
        setV(x, y, z, isEdge && (y === 5 || y === 7) ? PAL.brass[0] : PAL.hullOak[1], 'wood');
      }
    }
  }
  for (let i = 0; i < 18; i++) {
    const gx = CX + 5 + Math.floor(hash2i(i, 3, 991) * 5);
    const gz = CZ + 3 + Math.floor(hash2i(i, 7, 997) * 6);
    setV(gx, gz <= CZ + 6 ? 8 : 3, gz, pick(PAL.goldCoin, hash2i(i, 11, 1009)), 'metal');
  }

  return g;
}

export function build(idOrCtx = entryId, maybeCtx = {}) {
  const id = typeof idOrCtx === 'string' && idOrCtx ? idOrCtx : entryId;
  const ctx = (typeof idOrCtx === 'object' && idOrCtx !== null ? idOrCtx : maybeCtx) || {};
  const g = buildVoxelGrid();
  return finish(id, g, ctx, {
    entryId,
    itemId: ITEM_ID,
    voxelSize: VOXEL_SIZE,
    groundOffsetY: 0,
    tags: Object.freeze(['W-HYD', 'maritime', 'wreck', 'biome_wonder']),
    fluidContainers,
    fluidSources,
    interactionSockets,
    atomicSpec,
    atmosphereProfile,
  });
}

export function buildVisual(ctx = {}) {
  return build(ctx);
}

export default build;
