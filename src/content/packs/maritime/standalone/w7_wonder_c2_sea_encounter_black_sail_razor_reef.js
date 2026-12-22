/**
 * @file src/content/packs/maritime/standalone/w7_wonder_c2_sea_encounter_black_sail_razor_reef.js
 * Standalone V3 micro-voxel maritime wonder: Black-Sail Corsair Razor-Reef Ambush Strait (W-HYD).
 * 100% DRY hollow ambush strait basin + volumetric fluidContainers & fluidSources sidecars
 * (zero baked static blue water voxels). Deterministic hash FBM noise, zero Three.js imports.
 */

import { grid, paint, strand, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

const VOXEL_SIZE = 0.05;
const W = 120;
const H = 112;
const D = 120;
const CX = W / 2;
const CZ = D / 2;

export const entryId = 'c2_sea_encounter_black_sail_razor_reef';

export const spec = Object.freeze({
  id: entryId,
  name: 'Black-Sail Corsair Razor-Reef Ambush Strait',
  category: 'biome_wonder',
  tags: Object.freeze(['W-HYD', 'pirate_ambush_reef', 'razor_reef', 'maritime']),
  voxelSizeMeters: VOXEL_SIZE,
  gridSize: Object.freeze({ width: W, height: H, depth: D }),
  groundedAtZero: true,
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'inspect_front',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 3.4 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.9, z: 2.2 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 3.8 }) }),
  }),
  Object.freeze({
    id: 'survey_strait_water',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 2.4 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.45, z: 1.2 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 2.9 }) }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'inspect_wonder',
      kind: 'clue',
      socket: 'inspect_front',
      at: Object.freeze([0, 0.9, 2.2]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'sample_reef_strait',
      kind: 'water',
      socket: 'survey_strait_water',
      at: Object.freeze([0, 0.45, 1.2]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
  ]),
});

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'razor_reef_ambush_channel',
    closedShell: true,
    initialMass: 0,
    capacityL: 9400,
    bounds: Object.freeze({
      min: Object.freeze({ x: -1.1, y: 0.15, z: -2.2 }),
      max: Object.freeze({ x: 1.1, y: 0.85, z: 2.2 }),
    }),
  }),
]);

export const fluidSources = Object.freeze([
  Object.freeze({
    id: "razor_reef_tidal_surge",
    kind: "flow",
    fluidKind: "water",
    targetContainerId: "razor_reef_ambush_channel",
    position: Object.freeze([-0.45, 1.55, -0.9]),
    normal: Object.freeze([0, -1, 0]),
    thicknessM: 0.72,
    aeratedCore: true,
    flowVelocityMps: 2.1,
    causticDepthAbsorption: 0.38,
    plungePoolFoamAnchors: Object.freeze([
      Object.freeze({ position: Object.freeze([-0.45, 0.35, -0.6]), radiusM: 0.48 }),
      Object.freeze({ position: Object.freeze([0.45, 0.35, 0.75]), radiusM: 0.48 }),
    ]),
  }),
]);

export const atmosphereProfile = Object.freeze({
  mood: 'stormy_corsair_strait',
  sunElevationDeg: 20,
  sunColor: 0xd2dce6,
  ambientColor: 0x455362,
  ambientIntensity: 0.56,
  fogColor: 0x26313d,
  fogDensity: 0.011,
  mistLayerHeightM: 0.65,
});

function hash2i(x, z, seed = 2237) {
  let h = Math.imul(x | 0, 374761393) ^ Math.imul(z | 0, 668265263) ^ Math.imul(seed | 0, 1442695041);
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}

function hash3i(x, y, z, seed = 2239) {
  let h = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263) ^ Math.imul(z | 0, 2147483647) ^ Math.imul(seed | 0, 1442695041);
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}

function smooth(t) {
  return t * t * (3 - 2 * t);
}

function noise2(x, z, seed = 2237) {
  const ix = Math.floor(x);
  const iz = Math.floor(z);
  const fx = smooth(x - ix);
  const fz = smooth(z - iz);
  const a = hash2i(ix, iz, seed);
  const b = hash2i(ix + 1, iz, seed);
  const c = hash2i(ix, iz + 1, seed);
  const d = hash2i(ix + 1, iz + 1, seed);
  return a + (b - a) * fx + (c - a) * fz + (a - b - c + d) * fx * fz;
}

function fbm2(x, z, seed = 2237) {
  let sum = 0;
  let amp = 0.5;
  let freq = 1;
  for (let i = 0; i < 4; i++) {
    sum += amp * (noise2(x * freq, z * freq, seed + i * 29) * 2 - 1);
    freq *= 2.02;
    amp *= 0.5;
  }
  return sum;
}

function noise3(x, y, z, seed = 2239) {
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const iz = Math.floor(z);
  const fx = smooth(x - ix);
  const fy = smooth(y - iy);
  const fz = smooth(z - iz);
  const c000 = hash3i(ix, iy, iz, seed);
  const c100 = hash3i(ix + 1, iy, iz, seed);
  const c010 = hash3i(ix, iy + 1, iz, seed);
  const c110 = hash3i(ix + 1, iy + 1, iz, seed);
  const c001 = hash3i(ix, iy, iz + 1, seed);
  const c101 = hash3i(ix + 1, iy, iz + 1, seed);
  const c011 = hash3i(ix, iy + 1, iz + 1, seed);
  const c111 = hash3i(ix + 1, iy + 1, iz + 1, seed);
  const x00 = c000 + (c100 - c000) * fx;
  const x10 = c010 + (c110 - c010) * fx;
  const x01 = c001 + (c101 - c001) * fx;
  const x11 = c011 + (c111 - c011) * fx;
  const y0 = x00 + (x10 - x00) * fy;
  const y1 = x01 + (x11 - x01) * fy;
  return y0 + (y1 - y0) * fz;
}

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

export function build(id = entryId, ctx = {}) {
  const g = grid(W, H, D, VOXEL_SIZE);

  const obsidian = paint('plaster', 0x1b1f27);
  const basalt = paint('plaster', 0x2c323e);
  const reefSlate = paint('plaster', 0x3f4859);
  const timberDark = paint('timber', 0x4d3828);
  const timberWeathered = paint('timber', 0x6b4f3a);
  const ironDark = paint('metal', 0x353b45);
  const ironBolt = paint('metal', 0x8b95a3);
  const pennantBlack = paint('silk', 0x22252b);
  const decoyEmber = paint('glaze', 0xf25c22);
  const skullPale = paint('plaster', 0xd6d9de);

  // 1. DRY rocky seafloor rim with hollow central ambush strait basin grounded at y = 0
  for (let z = 0; z < D; z++) {
    for (let x = 0; x < W; x++) {
      const dx = x - CX;
      const dz = z - CZ;
      const dist = Math.hypot(dx, dz);
      const warpA = fbm2(x * 0.04, z * 0.04, 2243);
      const warpB = fbm2(x * 0.09, z * 0.09, 2251);
      const maxR = 54 + warpA * 5 + warpB * 2.2;
      if (dist + warpA * 3.5 > maxR) continue;

      const edgeT = clamp(1 - (dist + warpA * 3.5 - (maxR - 11)) / 11, 0, 1);
      const channelDist = Math.abs(dx + Math.sin(dz * 0.07) * 5.5 + warpB * 2.0);
      let baseH = 3;
      if (channelDist > 15) {
        baseH = 9 + Math.min(8, (channelDist - 15) * 0.45);
      }
      const topY = clamp(Math.round((baseH + warpB * 1.4) * Math.pow(edgeT, 0.72)), 1, 20);

      for (let y = 0; y <= topY; y++) {
        const wY = y + 2.4 * fbm2(x * 0.09, z * 0.09, 2267);
        const n = noise3(x * 0.16, wY * 0.22, z * 0.16, 2273);
        g.set(x, y, z, n > 0.58 ? reefSlate(x, y, z) : n > 0.28 ? basalt(x, y, z) : obsidian(x, y, z), 'basalt');
      }
    }
  }

  // 2. Twin knife-edged obsidian razor sea-stacks flanking the dry strait
  const stacks = [
    { cx: CX - 26, cz: CZ - 4, rx: 14, rz: 20, h: 72, leanX: 3.5 },
    { cx: CX + 26, cz: CZ + 2, rx: 13, rz: 19, h: 66, leanX: -3.2 },
    { cx: CX - 32, cz: CZ + 22, rx: 8, rz: 9, h: 42, leanX: 1.5 },
    { cx: CX + 31, cz: CZ - 22, rx: 7, rz: 9, h: 38, leanX: -1.4 },
  ];
  for (const st of stacks) {
    for (let y = 4; y <= st.h; y++) {
      const t = (y - 4) / (st.h - 4);
      const taper = Math.pow(1 - t, 0.65);
      const scx = st.cx + t * st.leanX;
      const rxh = Math.max(2, st.rx * taper);
      const rzh = Math.max(2, st.rz * taper);
      for (let z = Math.floor(st.cz - rzh - 3); z <= Math.ceil(st.cz + rzh + 3); z++) {
        for (let x = Math.floor(scx - rxh - 3); x <= Math.ceil(scx + rxh + 3); x++) {
          if (x < 2 || x >= W - 2 || z < 2 || z >= D - 2) continue;
          const warp = fbm2(x * 0.11, z * 0.11, 2281 + Math.round(st.cx));
          const d = Math.hypot((x - scx) / rxh, (z - st.cz) / rzh);
          if (d + warp * 0.22 <= 1.0) {
            const wY = y + 2.4 * fbm2(x * 0.09, z * 0.09, 2293);
            const n = noise3(x * 0.15, wY * 0.2, z * 0.15, 2297);
            g.set(x, y, z, n > 0.6 ? basalt(x, y, z) : obsidian(x, y, z), 'basalt');
          }
        }
      }
    }
  }

  // 3. Suspended timber lookout catwalk & rope cables bridging the twin stacks
  const bridgeY = 48;
  for (let x = CX - 22; x <= CX + 22; x++) {
    const sag = Math.round(Math.cos(((x - CX) / 22) * (Math.PI * 0.5)) * -3);
    const by = bridgeY + sag;
    for (let z = CZ - 4; z <= CZ + 3; z++) {
      g.set(x, by, z, timberWeathered(x, by, z), 'wood');
    }
    g.set(x, by + 1, CZ - 4, timberDark(x, by + 1, CZ - 4), 'wood');
    g.set(x, by + 1, CZ + 3, timberDark(x, by + 1, CZ + 3), 'wood');
  }
  strand(g, [[CX - 25, 58, CZ - 4], [CX, 51, CZ - 4], [CX + 25, 56, CZ - 4]], timberDark, 0.8, 'wood');
  strand(g, [[CX - 25, 58, CZ + 3], [CX, 51, CZ + 3], [CX + 25, 56, CZ + 3]], timberDark, 0.8, 'wood');

  // 4. Swivel crossbow turret on the lookout catwalk
  g.ellipsoid(CX, bridgeY + 1, CZ, 2.8, 2.2, 2.8, ironDark, 'metal');
  g.box(CX - 5, bridgeY + 3, CZ - 1, CX + 5, bridgeY + 4, CZ + 1, timberDark, 'wood');
  g.box(CX - 1, bridgeY + 3, CZ - 6, CX + 1, bridgeY + 4, CZ + 6, ironBolt, 'metal');

  // 5. Decoy fire brazier atop East Razor Stack
  const bzX = CX + 23;
  const bzZ = CZ + 2;
  g.box(bzX - 2, 65, bzZ - 2, bzX + 2, 68, bzZ + 2, ironDark, 'metal');
  g.ellipsoid(bzX, 71, bzZ, 2.4, 3.2, 2.4, decoyEmber, 'emissive_lamp');

  // 6. Pirate signal mast & tattered charcoal-black pennant atop West Stack
  const mastX = CX - 23;
  const mastZ = CZ - 4;
  for (let y = 70; y <= 104; y++) {
    g.box(mastX - 1, y, mastZ - 1, mastX, y, mastZ, timberDark, 'wood');
  }
  for (let u = 0; u <= 18; u++) {
    for (let v = 0; v < 9; v++) {
      if (u > 14 && Math.abs(v - 4) > (18 - u)) continue;
      const fx = mastX + u;
      const fz = mastZ + Math.round(Math.sin(u * 0.35) * 1.6);
      const fy = 95 + v;
      const isEmblem = u >= 6 && u <= 9 && v >= 3 && v <= 6;
      g.set(fx, fy, fz, isEmblem ? skullPale(fx, fy, fz) : pennantBlack(fx, fy, fz), isEmblem ? 'mineral' : 'silk');
    }
  }

  return finish(id, g, ctx, {
    atomicSpec,
    interactionSockets,
    fluidContainers,
    fluidSources,
    atmosphereProfile,
    spec,
  });
}

export function buildVisual(ctx = {}) {
  return build(entryId, ctx);
}

export default build;
