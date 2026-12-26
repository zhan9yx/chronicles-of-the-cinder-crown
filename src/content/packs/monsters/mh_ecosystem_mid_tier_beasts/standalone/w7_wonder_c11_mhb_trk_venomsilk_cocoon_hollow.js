/**
 * @file src/content/packs/monsters/mh_ecosystem_mid_tier_beasts/standalone/w7_wonder_c11_mhb_trk_venomsilk_cocoon_hollow.js
 * Standalone V3 micro-voxel wonder: Biolume Spider Glowing Silk Hollow (W-DRY).
 * Deterministic hash FBM noise, legal VoxelV3SurfaceCraft presets, zero Three.js imports.
 */

import { grid, paint, strand, finish } from '../../../../../core/VoxelV3SurfaceCraft.js';

const VOXEL_SIZE = 0.05;
const W = 120;
const H = 96;
const D = 116;
const CX = W / 2;
const CZ = D / 2;

export const entryId = 'c11_mhb_trk_venomsilk_cocoon_hollow';

export const spec = Object.freeze({
  id: entryId,
  name: 'Biolume Spider Glowing Silk Hollow',
  category: 'biome_wonder',
  tags: Object.freeze(['W-DRY', 'underworld_deep_cavern', 'silk_hollow', 'monster_lair_nest']),
  voxelSizeMeters: VOXEL_SIZE,
  gridSize: Object.freeze({ width: W, height: H, depth: D }),
  groundedAtZero: true,
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'inspect_front',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 3.3 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.9, z: 2.1 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 3.7 }) }),
  }),
  Object.freeze({
    id: 'harvest_cocoons',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.6, y: 0, z: 1.8 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.4, y: 1.35, z: 0.7 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.8, y: 0, z: 2.4 }) }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'inspect_wonder',
      kind: 'clue',
      socket: 'inspect_front',
      at: Object.freeze([0, 0.9, 2.1]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'harvest_venomsilk',
      kind: 'resource',
      socket: 'harvest_cocoons',
      at: Object.freeze([0.4, 1.35, 0.7]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
  ]),
});

export const atmosphereProfile = Object.freeze({
  mood: 'underworld_silk_cavern',
  sunElevationDeg: 18,
  sunColor: 0xaadfe8,
  ambientColor: 0x3b525c,
  ambientIntensity: 0.58,
  fogColor: 0x1a262c,
  fogDensity: 0.012,
  mistLayerHeightM: 0.45,
});

function hash2i(x, z, seed = 2111) {
  let h = Math.imul(x | 0, 374761393) ^ Math.imul(z | 0, 668265263) ^ Math.imul(seed | 0, 1442695041);
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}

function hash3i(x, y, z, seed = 2113) {
  let h = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263) ^ Math.imul(z | 0, 2147483647) ^ Math.imul(seed | 0, 1442695041);
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}

function smooth(t) {
  return t * t * (3 - 2 * t);
}

function noise2(x, z, seed = 2111) {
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

function fbm2(x, z, seed = 2111) {
  let sum = 0;
  let amp = 0.5;
  let freq = 1;
  for (let i = 0; i < 4; i++) {
    sum += amp * (noise2(x * freq, z * freq, seed + i * 31) * 2 - 1);
    freq *= 2.02;
    amp *= 0.5;
  }
  return sum;
}

function noise3(x, y, z, seed = 2113) {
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

  const slateDark = paint('ashlar', 0x283039, { courseH: 6, blockW: 12, variance: 0.08 });
  const slateMid = paint('ashlar', 0x3b4653, { courseH: 6, blockW: 12, variance: 0.08 });
  const slatePale = paint('ashlar', 0x52606e, { courseH: 6, blockW: 12, variance: 0.06 });
  const dampMoss = paint('plaster', 0x2b594f, { variance: 0.09 });
  const rootBark = paint('timber', 0x3c2e28, { variance: 0.08 });
  const rootLight = paint('timber', 0x58463c, { variance: 0.07 });
  const silkPale = paint('silk', 0xd6eceb, { variance: 0.05 });
  const silkCream = paint('silk', 0xb6d3d1, { variance: 0.06 });
  const silkWeb = paint('silk', 0xc7e2e0, { variance: 0.05 });
  const silkGlow = paint('glaze', 0x62f0e2, { variance: 0.05 });
  const huskChitin = paint('scale', 0x3c2d3a, { variance: 0.08 });
  const venomAmber = paint('glaze', 0x8ef5ba, { variance: 0.06 });
  const eggGlow = paint('glaze', 0x4ee6c8, { variance: 0.05 });

  // 1. Irregular eroded subterranean hollow floor grounded at y = 0 (footprint ~104x102)
  for (let z = 7; z < D - 7; z++) {
    for (let x = 8; x < W - 8; x++) {
      const dx = x - CX;
      const dz = z - CZ;
      const dist = Math.hypot(dx / 50, dz / 48);
      const warpA = fbm2(x * 0.045, z * 0.045, 2129);
      const warpB = fbm2(x * 0.09, z * 0.09, 2141);
      if (dist + warpA * 0.13 > 1.0) continue;

      const edgeT = clamp(1 - (dist + warpA * 0.13 - 0.72) / 0.28, 0, 1);
      const bowl = Math.pow(clamp(dist, 0, 1), 1.6) * 5;
      const baseH = 5 + bowl + warpB * 2.1;
      const topY = clamp(Math.round(baseH * Math.pow(edgeT, 0.7)), 1, 13);

      for (let y = 0; y <= topY; y++) {
        const wY = y + 2.2 * fbm2(x * 0.09, z * 0.09, 2153);
        const n = noise3(x * 0.15, wY * 0.2, z * 0.15, 2161);
        if (y === topY) {
          if (n > 0.62 && dist < 0.76) {
            g.set(x, y, z, silkPale(x, y, z), 'silk');
          } else if (n > 0.42) {
            g.set(x, y, z, dampMoss(x, y, z), 'foliage');
          } else {
            g.set(x, y, z, n > 0.25 ? slateMid(x, y, z) : slatePale(x, y, z), 'stone');
          }
        } else {
          g.set(x, y, z, n > 0.52 ? slateMid(x, y, z) : slateDark(x, y, z), 'stone');
        }
      }
    }
  }

  // 2. Continuous hooded cavern dome enclosing rear & sides, rounding smoothly into an organic peak (no flat top!)
  const domeCX = CX;
  const domeCZ = CZ - 12;
  const domeBaseY = 4;
  const domeH = 77;
  for (let y = domeBaseY; y <= domeBaseY + domeH; y++) {
    const hT = (y - domeBaseY) / domeH;
    // Smooth organic ellipsoidal dome profile closing cleanly at the crown
    const archCurve = Math.sqrt(Math.max(0.02, 1 - Math.pow(hT, 1.85)));
    const rxOuter = 47 * archCurve + 4;
    const rzOuter = 38 * archCurve + 3;
    const thickness = 8.5 + (1 - hT) * 3.5;
    const rxInner = Math.max(0, rxOuter - thickness);
    const rzInner = Math.max(0, rzOuter - thickness);
    const zMin = Math.max(8, Math.floor(domeCZ - rzOuter - 5));
    const zMax = Math.min(78, Math.ceil(domeCZ + rzOuter * 0.72));
    const xMin = Math.max(9, Math.floor(domeCX - rxOuter - 5));
    const xMax = Math.min(W - 9, Math.ceil(domeCX + rxOuter + 5));
    for (let z = zMin; z <= zMax; z++) {
      for (let x = xMin; x <= xMax; x++) {
        const dx = x - domeCX;
        const dz = z - domeCZ;
        const ang = Math.atan2(dz, dx);
        // Open wide arched mouth facing +Z, narrowing gracefully toward overhanging brow
        const mouthHalf = hT > 0.78 ? 0 : Math.pow(1 - hT / 0.78, 0.7) * 1.18;
        if (mouthHalf > 0 && ang > (Math.PI * 0.5 - mouthHalf) && ang < (Math.PI * 0.5 + mouthHalf)) continue;
        const warp = fbm2(x * 0.08 + y * 0.05, z * 0.08 - y * 0.04, 2179) * 0.14;
        const crag = hT > 0.72 ? Math.sin(x * 0.18 + z * 0.15) * 0.08 : 0;
        const rOut = Math.hypot(dx / rxOuter, dz / rzOuter) + warp + crag;
        if (rOut > 1.0) continue;
        const rIn = rxInner > 2 && rzInner > 2 ? Math.hypot(dx / rxInner, dz / rzInner) + warp : -1;
        if (hT < 0.80 && rIn < 1.0) continue;

        const strata = noise3(x * 0.14, y * 0.24, z * 0.14, 2213);
        const isRimMoss = y > 18 && rOut > 0.80 && strata > 0.52;
        if (isRimMoss) {
          g.set(x, y, z, dampMoss(x, y, z), 'foliage');
        } else {
          const col = strata > 0.68 ? slatePale(x, y, z) : strata > 0.36 ? slateMid(x, y, z) : slateDark(x, y, z);
          g.set(x, y, z, col, 'stone');
        }
      }
    }
  }
  // Cap crown seam with mossy rocky ridge stones & drape stalactite fangs beneath brow
  for (let i = 0; i <= 18; i++) {
    const t = i / 18;
    const rx = CX - 26 + t * 52;
    const rz = 32 + Math.sin(t * Math.PI) * 20;
    const ry = 67 + Math.sin(t * Math.PI) * 11;
    g.ellipsoid(rx, ry, rz, 6.2, 5.2, 7.2, slateDark, 'stone');
    if (i % 3 === 1) {
      const hangLen = 6 + (i % 5) * 2;
      for (let dy = 0; dy <= hangLen; dy++) {
        const rad = Math.max(0.7, 2.2 * (1 - dy / (hangLen + 1)));
        g.ellipsoid(rx, ry - 4 - dy, rz + 3, rad, 1.0, rad, dy > hangLen - 2 ? slatePale : slateMid, 'stone');
      }
    }
  }

  // 3. Tangled gnarled deadwood hollow arch & clutching roots visibly proud of the rocky mouth rim
  const deadwoodRoots = [
    [[CX - 43, 6, 68], [CX - 43, 24, 62], [CX - 37, 46, 57], [CX - 22, 66, 52], [CX - 3, 76, 48]],
    [[CX + 42, 6, 67], [CX + 42, 26, 61], [CX + 36, 48, 56], [CX + 20, 67, 52], [CX + 4, 77, 49]],
    [[CX - 45, 7, 52], [CX - 40, 22, 55], [CX - 32, 38, 52]],
    [[CX + 44, 8, 50], [CX + 39, 23, 54], [CX + 31, 40, 51]],
    [[CX - 39, 6, 72], [CX - 30, 9, 77], [CX - 22, 6, 80]],
    [[CX + 38, 6, 71], [CX + 29, 9, 76], [CX + 21, 6, 79]],
    // Branching deadwood claw tendrils over the crown arch
    [[CX - 18, 69, 51], [CX - 8, 79, 44], [CX + 6, 82, 38]],
    [[CX + 16, 70, 51], [CX + 7, 78, 43], [CX - 5, 80, 37]],
  ];
  for (let ri = 0; ri < deadwoodRoots.length; ri++) {
    const pts = deadwoodRoots[ri];
    strand(g, pts, ri % 2 === 0 ? rootBark : rootLight, ri < 2 ? 2.6 : 1.8, 'timber');
  }

  // 4. Layered glistening silk web sheets (catenary radial spokes + draped web arcs)
  const webCorners = [
    { origin: [CX - 32, 60, 46], ends: [[CX - 14, 68, 52], [CX - 10, 48, 54], [CX - 30, 32, 54]] },
    { origin: [CX + 32, 60, 46], ends: [[CX + 14, 68, 52], [CX + 10, 48, 54], [CX + 30, 32, 54]] },
  ];
  for (const wc of webCorners) {
    for (const end of wc.ends) {
      const mid = [
        (wc.origin[0] + end[0]) * 0.5,
        (wc.origin[1] + end[1]) * 0.5 - 3,
        (wc.origin[2] + end[2]) * 0.5,
      ];
      strand(g, [wc.origin, mid, end], silkPale, 0.75, 'silk');
    }
    // Concentric silk arcs across each corner web
    for (const f of [0.35, 0.62, 0.88]) {
      const pA = wc.ends[0].map((v, i) => wc.origin[i] + (v - wc.origin[i]) * f);
      const pB = wc.ends[1].map((v, i) => wc.origin[i] + (v - wc.origin[i]) * f);
      const pC = wc.ends[2].map((v, i) => wc.origin[i] + (v - wc.origin[i]) * f);
      const mAB = pA.map((v, i) => (v + pB[i]) * 0.5 + (i === 1 ? -2.2 : 0));
      const mBC = pB.map((v, i) => (v + pC[i]) * 0.5 + (i === 1 ? -2.2 : 0));
      strand(g, [pA, mAB, pB], silkWeb, 0.55, 'silk');
      strand(g, [pB, mBC, pC], silkWeb, 0.55, 'silk');
    }
  }

  // Graceful catenary load-bearing silk anchor strands stretching across hollow
  const anchorStrands = [
    [[CX - 34, 54, 38], [CX - 12, 48, 49], [CX + 8, 51, 51], [CX + 32, 59, 40]],
    [[CX - 30, 38, 40], [CX - 8, 32, 50], [CX + 14, 35, 51], [CX + 33, 44, 39]],
    [[CX - 18, 66, 38], [CX - 14, 38, 44], [CX - 11, 7, 54]],
    [[CX + 17, 68, 38], [CX + 14, 38, 47], [CX + 11, 7, 56]],
    [[CX - 28, 12, 60], [CX - 10, 8, 58], [CX + 10, 9, 63], [CX + 26, 15, 55]],
  ];
  for (const pts of anchorStrands) {
    strand(g, pts, silkPale, 0.9, 'silk');
  }

  // 5. Suspended pear-shaped bioluminescent venomsilk prey cocoons (wrapped helical ribs!)
  const cocoons = [
    { x: CX - 13, y: 40, z: 46, rx: 4.8, ry: 9.2, rz: 4.8, glow: true, roofZ: 40 },
    { x: CX + 11, y: 44, z: 48, rx: 5.5, ry: 10.6, rz: 5.4, glow: true, roofZ: 41 },
    { x: CX + 1, y: 29, z: 52, rx: 4.0, ry: 7.4, rz: 4.0, glow: true, roofZ: 45 },
    { x: CX - 22, y: 27, z: 47, rx: 3.4, ry: 6.2, rz: 3.4, glow: false, roofZ: 42 },
    { x: CX + 21, y: 31, z: 45, rx: 3.8, ry: 7.0, rz: 3.8, glow: true, roofZ: 40 },
  ];
  for (const c of cocoons) {
    // Anchor thread reaches cleanly up into the arched cavern ceiling vault
    strand(g, [[c.x, c.y + c.ry - 1, c.z], [c.x, 71, c.roofZ]], silkCream, 0.65, 'silk');
    // Pear-shaped wrapped cocoon body + crisp helical wrap bindings
    for (let dy = -Math.ceil(c.ry); dy <= Math.ceil(c.ry); dy++) {
      const t = dy / c.ry; // -1 bottom .. +1 top
      const pearScale = Math.sqrt(Math.max(0, 1 - t * t)) * (t < 0 ? 1.0 - t * 0.16 : 1.0 - t * 0.34);
      const rx = c.rx * pearScale;
      const rz = c.rz * pearScale;
      if (rx < 0.6) continue;
      for (let dz = -Math.ceil(rz); dz <= Math.ceil(rz); dz++) {
        for (let dx = -Math.ceil(rx); dx <= Math.ceil(rx); dx++) {
          const d = Math.hypot(dx / rx, dz / rz);
          if (d > 1.0) continue;
          const wrap = Math.sin(dy * 1.15 + Math.atan2(dz, dx) * 2.0);
          const isGlowCore = c.glow && dz > rz * 0.25 && Math.abs(t) < 0.45 && Math.abs(dx) < rx * 0.55 && wrap > 0.25;
          if (isGlowCore) {
            g.set(Math.round(c.x + dx), Math.round(c.y + dy), Math.round(c.z + dz), c.glow ? silkGlow(c.x + dx, c.y + dy, c.z + dz) : venomAmber(c.x + dx, c.y + dy, c.z + dz), 'emissive_rune');
          } else {
            const colFn = wrap > 0 ? silkPale : silkCream;
            g.set(Math.round(c.x + dx), Math.round(c.y + dy), Math.round(c.z + dz), colFn(c.x + dx, c.y + dy, c.z + dz), 'silk');
          }
        }
      }
    }
  }

  // 6. Eerie bioluminescent spore-egg clusters nestled inside the shadowed cavern floor pockets
  const eggClusters = [
    { cx: CX - 16, cz: 36, count: 6, rad: 3.1 },
    { cx: CX + 14, cz: 34, count: 5, rad: 2.9 },
    { cx: CX - 3, cz: 29, count: 4, rad: 2.6 },
  ];
  for (const cl of eggClusters) {
    // Silk bed cushion anchoring eggs at y = 6..8
    g.ellipsoid(cl.cx, 6.5, cl.cz, cl.rad * 2.8, 2.2, cl.rad * 2.4, silkCream, 'silk');
    for (let e = 0; e < cl.count; e++) {
      const ang = (e / cl.count) * Math.PI * 2;
      const rr = e === 0 ? 0 : cl.rad * 1.45;
      const ex = cl.cx + Math.cos(ang) * rr;
      const ez = cl.cz + Math.sin(ang) * rr;
      const er = 1.9 + (e % 2) * 0.55;
      g.ellipsoid(ex, 8.8, ez, er, er * 1.25, er, e % 2 === 0 ? venomAmber : eggGlow, 'emissive_rune');
      g.ellipsoid(ex, 7.6, ez, er * 1.15, 1.0, er * 1.15, silkPale, 'silk');
    }
  }

  // 7. Discarded mineral-beetle husks wrapped in floor silk webbing
  const husks = [
    { x: CX - 10, y: 8, z: 68, r: 4.0 },
    { x: CX + 16, y: 8, z: 64, r: 3.6 },
    { x: CX + 3, y: 7, z: 74, r: 3.0 },
  ];
  for (const hk of husks) {
    g.ellipsoid(hk.x, hk.y, hk.z, hk.r, hk.r * 0.55, hk.r * 0.8, huskChitin, 'scale');
    g.ellipsoid(hk.x, hk.y - 0.5, hk.z, hk.r * 1.25, 1.2, hk.r * 1.15, silkPale, 'silk');
  }

  g.pruneFloatingVoxels({ policy: 'ground' });
  return finish(id, g, ctx, {
    atomicSpec,
    interactionSockets,
    atmosphereProfile,
    spec,
  });
}

export function buildVisual(ctx = {}) {
  return build(entryId, ctx);
}

export default build;
