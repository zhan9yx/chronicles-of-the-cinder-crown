import { grid, paint, strand, finish } from '../../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c7_dw_giant_root_trestle_span';
export const VOXEL_SIZE = 0.05;
const W = 136;
const H = 104;
const D = 96;

const PAL = Object.freeze({
  rockDark: 0x242629,
  rockMid: 0x3b3e42,
  rockPale: 0x575c61,
  barkDark: 0x38281c,
  barkMid: 0x543c29,
  barkWarm: 0x735237,
  barkLite: 0x8f6949,
  mossDark: 0x2e4d30,
  mossBright: 0x4b7843,
  rope: 0xa6895b,
  amberSap: 0xe6a83a,
});

function hash3i(x, y, z, seed = 9803) {
  let h = (x * 374761393 + y * 668265263 + z * 2147483647 + seed * 1597334677) | 0;
  h = ((h ^ (h >> 13)) * 1274126177) | 0;
  return ((h ^ (h >> 16)) >>> 0) / 4294967295;
}

function hash2i(x, z, seed = 9803) {
  return hash3i(x, 0, z, seed);
}

function smoothNoise2(x, z, scale, seed = 9803) {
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

function fbm2(x, z, baseScale, seed = 9803) {
  return (
    smoothNoise2(x, z, baseScale, seed) * 0.56 +
    smoothNoise2(x, z, baseScale * 0.5, seed + 41) * 0.28 +
    smoothNoise2(x, z, baseScale * 0.25, seed + 83) * 0.16
  );
}

export const fluidContainers = Object.freeze([]);
export const fluidSources = Object.freeze([]);

export const atmosphereProfile = Object.freeze({
  biome: 'deepwell_root_span',
  ambientTint: 0x99b38f,
  fogColor: 0x212922,
  fogDensity: 0.017,
  emissiveAccent: 0xe6a83a,
  canopyCreak: true,
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'inspect_trestle',
    label: 'Inspect Root Trestle',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.0, z: 2.35 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 2.4, z: 0.65 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.0, z: 2.35 }) }),
  }),
  Object.freeze({
    id: 'gather_sap',
    label: 'Gather Amber Sap',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -2.4, y: 0.0, z: 1.9 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -1.8, y: 1.8, z: 0.55 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -2.4, y: 0.0, z: 1.9 }) }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'inspect',
      kind: 'clue',
      socket: 'inspect_trestle',
      at: Object.freeze([0.0, 2.45, 0.5]),
    }),
    Object.freeze({
      id: 'sap',
      kind: 'resource',
      socket: 'gather_sap',
      at: Object.freeze([-1.75, 1.85, 0.5]),
    }),
  ]),
});

function buildGrid() {
  const g = grid(W, H, D, VOXEL_SIZE);
  const cx = W * 0.5;
  const cz = D * 0.5;

  const paintRockDark = paint('ashlar', 0x2c3036);
  const paintRockMid = paint('ashlar', 0x434952);
  const paintRockPale = paint('ashlar', 0x626a73);
  const paintMossDark = paint('thatch', 0x2f5233);
  const paintMossBright = paint('thatch', 0x4b7843);
  const paintBarkDark = paint('timber', 0x3b291c);
  const paintBarkMid = paint('timber', 0x593f2b);
  const paintBarkWarm = paint('timber', 0x765539);
  const paintBarkLite = paint('timber', 0x946e4c);

  // 1. Eroded, terraced natural rock crag abutments (organic ledges & horizontal strata, zero boxy vertical stripes)
  for (let side = -1; side <= 1; side += 2) {
    const bx = side < 0 ? 25 : W - 25;
    const hMap = new Int16Array(W * D);
    for (let z = 6; z < D - 6; z++) {
      for (let x = 3; x < W - 3; x++) {
        const lx = (x - bx) * (side < 0 ? 1 : -1); // positive toward chasm center
        const dz = z - cz;
        // Asymmetric eroded outcrop footprint: steeper chasm face, stepped talus outward & laterally
        const rx = lx > 0 ? 21 : 23;
        const rz = 32;
        const ang = Math.atan2(dz, lx);
        const lobe = 1.0 + 0.16 * Math.sin(ang * 3 + side * 0.9) + 0.1 * Math.cos(ang * 2 - side * 0.6);
        const warp = (fbm2(x, z, 13, 9817 + (side > 0 ? 53 : 0)) - 0.5) * 0.34;
        const dNorm = Math.hypot(lx / rx, dz / rz) / lobe + warp;
        if (dNorm > 1.0) continue;

        // Quantized geological terraces stepping down toward the flanks and base
        const shoulder = Math.max(0, 1.0 - dNorm);
        const rawH = 7 + Math.pow(shoulder, 0.58) * 44 + (fbm2(x, z, 8, 9851) - 0.5) * 7;
        // Create crisp stepped cliff ledges every ~7 voxels
        const terraced = Math.round(rawH / 6) * 6 + Math.round((fbm2(x, z, 5, 9871) - 0.5) * 3);
        const topY = Math.max(3, Math.min(54, terraced));
        hMap[z * W + x] = topY;
      }
    }

    for (let z = 6; z < D - 6; z++) {
      for (let x = 3; x < W - 3; x++) {
        const topY = hMap[z * W + x];
        if (topY <= 0) continue;
        const maxSlope = Math.max(
          Math.abs(topY - hMap[z * W + Math.max(0, x - 1)]),
          Math.abs(topY - hMap[z * W + Math.min(W - 1, x + 1)]),
          Math.abs(topY - hMap[Math.max(0, z - 1) * W + x]),
          Math.abs(topY - hMap[Math.min(D - 1, z + 1) * W + x])
        );
        const isLedgeTop = maxSlope <= 2;

        for (let y = 0; y <= topY; y++) {
          const depthFromTop = topY - y;
          // Horizontal undulating rock strata (depends on y + gentle 3D warp -> ZERO vertical stripes!)
          const strataShift = fbm2(x, z, 18, 9833) * 5.0;
          const strataPhase = Math.sin((y + strataShift) * 0.42) + (fbm2(x + y * 0.5, z - y * 0.3, 10, 9857) - 0.5) * 0.9;
          if (isLedgeTop && depthFromTop <= 1 && y >= 10 && fbm2(x, z, 7, 9889) > 0.42) {
            const mossCol = fbm2(x, z, 4, 9901) > 0.58 ? paintMossBright(x, y, z) : paintMossDark(x, y, z);
            g.set(x, y, z, mossCol, 'moss');
          } else if (y < 6 || strataPhase < -0.45) {
            g.set(x, y, z, paintRockDark(x, y, z), 'basalt');
          } else if (strataPhase > 0.52) {
            g.set(x, y, z, paintRockPale(x, y, z), 'stone');
          } else {
            g.set(x, y, z, paintRockMid(x, y, z), 'stone');
          }
        }
      }
    }
  }

  // 2. Massive braided ancient roots arching across the chasm (proper strand() signature with warm bark!)
  const rootOffsets = [-9, -3, 3, 9];
  for (let i = 0; i < rootOffsets.length; i++) {
    const zBase = cz + rootOffsets[i];
    const pts = [];
    for (let s = 0; s <= 10; s++) {
      const t = s / 10;
      const x = 16 + t * (W - 32);
      const arch = Math.sin(t * Math.PI) * (15 + (i % 2) * 3.5);
      const twist = Math.sin(t * Math.PI * 2 + i * 1.35) * 3.6;
      pts.push([x, 38 + arch, zBase + twist]);
    }
    const rootColor = i === 1 || i === 2 ? paintBarkWarm : paintBarkMid;
    strand(g, pts, rootColor, 2.7, 'wood');
    // Secondary braided root tendrils hugging the main root arch
    const tendrilPts = pts.map(([px, py, pz], idx) => [
      px,
      py - 2.2 + Math.sin(idx * 0.9 + i) * 1.4,
      pz + Math.cos(idx * 1.1 + i) * 2.2,
    ]);
    strand(g, tendrilPts, i % 2 === 0 ? paintBarkDark : paintMossDark, 1.3, i % 2 === 0 ? 'wood' : 'moss');
  }

  // 3. Lower diagonal root trestle struts anchoring firmly into the terraced crag shoulders
  const struts = [
    [[24, 20, cz - 9], [38, 36, cz - 6], [52, 49, cz - 4]],
    [[24, 20, cz + 9], [38, 36, cz + 6], [52, 49, cz + 4]],
    [[W - 24, 20, cz - 9], [W - 38, 36, cz - 6], [W - 52, 49, cz - 4]],
    [[W - 24, 20, cz + 9], [W - 38, 36, cz + 6], [W - 52, 49, cz + 4]],
  ];
  for (const pts of struts) {
    strand(g, pts, paintBarkDark, 2.2, 'wood');
  }

  // 4. Timber plank decking & rope lashings spanning the root crest
  for (let x = 28; x <= W - 28; x++) {
    const t = (x - 28) / (W - 56);
    const deckY = Math.round(52 + Math.sin(t * Math.PI) * 10);
    const isLash = x % 14 < 2;
    for (let z = cz - 12; z <= cz + 12; z++) {
      const c = isLash
        ? PAL.rope
        : hash2i(Math.floor(x / 2), Math.floor(z / 3), 9883) > 0.5
          ? paintBarkLite(x, deckY, z)
          : paintBarkWarm(x, deckY, z);
      g.set(x, deckY, z, c, isLash ? 'thatch' : 'wood');
      g.set(x, deckY - 1, z, paintBarkDark(x, deckY - 1, z), 'wood');
    }
  }

  // 5. Glowing amber sap nodes along the root flanks
  const saps = [
    [36, 46, cz + 12],
    [cx - 8, 53, cz + 13],
    [cx + 12, 51, cz - 12],
    [W - 36, 45, cz + 11],
  ];
  for (const [sx, sy, sz] of saps) {
    g.ellipsoid(sx, sy, sz, 2.2, 2.2, 2.2, PAL.amberSap, 'emissive_lamp');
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
