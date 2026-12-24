import { grid, paint, strand, finish } from '../../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c8_lnd_abandoned_quarry_pit';
export const VOXEL_SIZE = 0.05;
const W = 128;
const H = 104;
const D = 128;

const PAL = Object.freeze({
  rockDark: 0x3b3833,
  rockMid: 0x575249,
  rockPale: 0x787164,
  ashlar: 0x99907f,
  ashlarLight: 0xb8ad99,
  dirt: 0x5e4a35,
  grass: 0x526b3e,
  timberDark: 0x453120,
  timberMid: 0x6b4d33,
  timberLite: 0x8f6947,
  iron: 0x3a4047,
  rope: 0xc2aa7c,
});

function hash3i(x, y, z, seed = 10427) {
  let h = (x * 374761393 + y * 668265263 + z * 2147483647 + seed * 1597334677) | 0;
  h = ((h ^ (h >> 13)) * 1274126177) | 0;
  return ((h ^ (h >> 16)) >>> 0) / 4294967295;
}

function hash2i(x, z, seed = 10427) {
  return hash3i(x, 0, z, seed);
}

function smoothNoise2(x, z, scale, seed = 10427) {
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

function fbm2(x, z, baseScale, seed = 10427) {
  return (
    smoothNoise2(x, z, baseScale, seed) * 0.56 +
    smoothNoise2(x, z, baseScale * 0.5, seed + 47) * 0.28 +
    smoothNoise2(x, z, baseScale * 0.25, seed + 97) * 0.16
  );
}

export const fluidContainers = Object.freeze([]);
export const fluidSources = Object.freeze([]);

export const atmosphereProfile = Object.freeze({
  biome: 'highland_quarry',
  ambientTint: 0xd9d2c3,
  fogColor: 0xb5ae9e,
  fogDensity: 0.012,
  emissiveAccent: 0xb8ad99,
  dustDrift: true,
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'inspect_quarry',
    label: 'Inspect Quarry Cut',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.0, z: 3.15 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.8, z: 1.5 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.0, z: 3.15 }) }),
  }),
  Object.freeze({
    id: 'gather_stone',
    label: 'Gather Cut Ashlar',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -2.5, y: 0.0, z: 2.0 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -1.45, y: 0.9, z: 1.0 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -2.5, y: 0.0, z: 2.0 }) }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'inspect',
      kind: 'clue',
      socket: 'inspect_quarry',
      at: Object.freeze([0.0, 0.85, 1.4]),
    }),
    Object.freeze({
      id: 'stone',
      kind: 'resource',
      socket: 'gather_stone',
      at: Object.freeze([-1.4, 0.95, 0.95]),
    }),
  ]),
});

function buildGrid() {
  const g = grid(W, H, D, VOXEL_SIZE);
  const cx = W * 0.5;
  const cz = D * 0.5;

  // 1. Stepped terraced quarry pit cut into a hillside rim
  for (let x = 4; x < W - 4; x++) {
    for (let z = 4; z < D - 4; z++) {
      const dx = x - cx;
      const dz = z - cz;
      const r = Math.hypot(dx, dz);
      const n = fbm2(x, z, 16, 10453);
      if (r > 56 + (n - 0.5) * 10) continue;

      let topY = 6;
      if (r > 40) topY = 34;
      else if (r > 30) topY = 24;
      else if (r > 20) topY = 14;
      else topY = 6;

      // Open access ramp along the south side
      if (dz > 12 && Math.abs(dx) < 11) {
        topY = Math.round(6 + Math.max(0, (dz - 12) / 36) * 20);
      }
      topY = Math.max(3, Math.round(topY + (n - 0.5) * 3.0));

      for (let y = 0; y <= topY; y++) {
        const d = topY - y;
        let c = n > 0.55 ? PAL.rockMid : PAL.rockDark;
        if (d === 0 && r > 44 && n > 0.42) c = PAL.grass;
        else if (d === 0 && r > 38) c = PAL.dirt;
        else if (d === 0) c = n > 0.58 ? PAL.ashlar : PAL.rockPale;
        else if (y % 8 < 2) c = PAL.rockPale;
        g.set(x, y, z, c, 'stone');
      }
    }
  }

  // 2. Stacked dressed ashlar limestone blocks inside the pit
  const stacks = [
    { x: cx - 12, z: cz + 2, h: 12 },
    { x: cx - 2, z: cz - 6, h: 9 },
    { x: cx + 10, z: cz + 4, h: 7 },
  ];
  for (const st of stacks) {
    for (let y = 6; y <= 6 + st.h; y++) {
      for (let ox = -4; ox <= 4; ox++) {
        for (let oz = -4; oz <= 4; oz++) {
          const seam = y === 6 + Math.floor(st.h * 0.5);
          g.set(st.x + ox, y, st.z + oz, seam ? PAL.rockDark : hash3i(st.x + ox, y, st.z + oz, 10477) > 0.5 ? PAL.ashlarLight : PAL.ashlar, 'basalt');
        }
      }
    }
  }

  // Helper for solid grounded timber/iron beams with guaranteed cross-section >= 2r+1
  const addBeam = (p0, p1, r, colorFn, mat = 'wood') => {
    const [x0, y0, z0] = p0;
    const [x1, y1, z1] = p1;
    const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0, z1 - z0) * 1.25));
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const bx = Math.round(x0 + (x1 - x0) * t);
      const by = Math.round(y0 + (y1 - y0) * t);
      const bz = Math.round(z0 + (z1 - z0) * t);
      const col = typeof colorFn === 'function' ? colorFn(t) : colorFn;
      for (let ox = -r; ox <= r; ox++) {
        for (let oy = -r; oy <= r; oy++) {
          for (let oz = -r; oz <= r; oz++) {
            const px = bx + ox;
            const py = by + oy;
            const pz = bz + oz;
            if (px >= 0 && px < W && py >= 0 && py < H && pz >= 0 && pz < D) {
              g.set(px, py, pz, col, mat);
            }
          }
        }
      }
    }
  };

  // 3. Heavy timber quarry derrick crane anchored solidly on the north-west bench
  const crX = Math.round(cx - 32);
  const crZ = Math.round(cz - 26);
  const crBase = 32;
  const mastTopY = crBase + 52;
  const boomHeelY = crBase + 16;
  const boomTipX = Math.round(cx - 4);
  const boomTipY = crBase + 54;
  const boomTipZ = Math.round(cz - 2);

  // Heavy cut-stone foundation plinth & timber sill frame grounded into bench rim
  for (let ox = -6; ox <= 6; ox++) {
    for (let oz = -6; oz <= 6; oz++) {
      for (let oy = 24; oy <= crBase + 2; oy++) {
        g.set(crX + ox, oy, crZ + oz, oy >= crBase + 1 ? PAL.timberDark : (hash3i(crX + ox, oy, crZ + oz, 10489) > 0.5 ? PAL.ashlar : PAL.rockMid), oy >= crBase + 1 ? 'wood' : 'stone');
      }
    }
  }
  // Iron base collar plate & winch crank housing
  g.box(crX - 4, crBase + 3, crZ - 4, crX + 4, crBase + 5, crZ + 4, PAL.iron, 'metal');
  g.box(crX - 6, crBase + 3, crZ - 2, crX - 4, crBase + 9, crZ + 2, PAL.timberDark, 'wood');
  g.box(crX - 8, crBase + 6, crZ - 1, crX - 6, crBase + 8, crZ + 1, PAL.rope, 'cloth');

  // Heavy squared vertical derrick mast (5x5 voxels -> radius 2)
  addBeam([crX, crBase + 3, crZ], [crX, mastTopY, crZ], 2, (t) => (t > 0.9 || (t > 0.25 && t < 0.31) || (t > 0.58 && t < 0.63) ? PAL.iron : PAL.timberMid), 'wood');
  // Iron collar bands at boom heel & mast cap
  g.box(crX - 3, boomHeelY - 2, crZ - 3, crX + 3, boomHeelY + 2, crZ + 3, PAL.iron, 'metal');
  g.box(crX - 3, mastTopY - 3, crZ - 3, crX + 3, mastTopY + 1, crZ + 3, PAL.iron, 'metal');

  // Angled heavy timber jib boom (3x3 voxels -> radius 1) reaching over the pit
  addBeam([crX, boomHeelY, crZ], [boomTipX, boomTipY, boomTipZ], 1, (t) => (t > 0.92 || t < 0.08 || (t > 0.48 && t < 0.53) ? PAL.iron : PAL.timberLite), 'wood');
  // Structural diagonal knee brace linking lower mast to boom underside
  addBeam([crX, crBase + 8, crZ], [Math.round((crX + boomTipX) * 0.42 + crX * 0.16), Math.round((boomHeelY + boomTipY) * 0.42), Math.round((crZ + boomTipZ) * 0.42 + crZ * 0.16)], 1, PAL.timberDark, 'wood');
  // Iron sheave pulley block at boom tip
  g.box(boomTipX - 2, boomTipY - 2, boomTipZ - 2, boomTipX + 2, boomTipY + 2, boomTipZ + 2, PAL.iron, 'metal');

  // Topping-lift stay cable from mast cap iron collar to boom tip pulley
  strand(g, [[crX, mastTopY - 1, crZ], [boomTipX, boomTipY + 1, boomTipZ]], PAL.rope, 1.0, 'cloth');

  // Two solid guy-line stay cables anchored solidly into stone deadman anchor blocks on the upper rim
  const anchors = [
    [crX - 18, 34, crZ + 22],
    [crX + 24, 34, crZ - 20],
  ];
  for (const [ax, ay, az] of anchors) {
    // Stone deadman anchor block grounded deep into upper bench
    for (let ox = -3; ox <= 3; ox++) {
      for (let oz = -3; oz <= 3; oz++) {
        for (let oy = ay - 4; oy <= ay + 4; oy++) {
          g.set(ax + ox, oy, az + oz, oy >= ay + 3 ? PAL.iron : PAL.ashlar, oy >= ay + 3 ? 'metal' : 'stone');
        }
      }
    }
    strand(g, [[crX, mastTopY - 1, crZ], [ax, ay + 4, az]], PAL.iron, 0.9, 'metal');
  }

  // Thick braided hoist rope dropping cleanly from boom tip pulley down to suspended stone block
  strand(g, [[boomTipX, boomTipY - 1, boomTipZ], [boomTipX, 24, boomTipZ]], PAL.rope, 1.0, 'cloth');
  // Suspended iron-strapped ashlar block with corner lifting straps
  for (let ox = -4; ox <= 4; ox++) {
    for (let oy = 0; oy <= 6; oy++) {
      for (let oz = -4; oz <= 4; oz++) {
        const isStrap = oy === 0 || oy === 6 || (Math.abs(ox) === 4 && Math.abs(oz) === 4);
        g.set(boomTipX + ox, 18 + oy, boomTipZ + oz, isStrap ? PAL.iron : (hash3i(boomTipX + ox, 18 + oy, boomTipZ + oz, 10499) > 0.5 ? PAL.ashlarLight : PAL.ashlar), isStrap ? 'metal' : 'stone');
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
