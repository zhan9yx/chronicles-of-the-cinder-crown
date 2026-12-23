import { grid, finish } from '../../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c6_lab_broken_bridge_springpad';
export const VOXEL_SIZE = 0.05;
const W = 136;
const H = 96;
const D = 96;

const PAL = Object.freeze({
  slateDark: 0x3b4452,
  slateMid: 0x525d6e,
  slateLight: 0x6b778a,
  ashlar: 0x8792a3,
  ashlarPale: 0xa2adbd,
  mortar: 0x2f3642,
  moss: 0x4b704c,
  mossBright: 0x678f5f,
  bronzeDark: 0x694c29,
  bronzeMid: 0x9c723b,
  brassBright: 0xd9ab52,
  coilSteel: 0x96a4b5,
  padRune: 0x5cd6e8,
});

function hash3i(x, y, z, seed = 5101) {
  let h = (x * 374761393 + y * 668265263 + z * 2147483647 + seed * 1597334677) | 0;
  h = ((h ^ (h >> 13)) * 1274126177) | 0;
  return ((h ^ (h >> 16)) >>> 0) / 4294967295;
}

function hash2i(x, z, seed = 5101) {
  return hash3i(x, 0, z, seed);
}

function smoothNoise2(x, z, scale, seed = 5101) {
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

function fbm2(x, z, baseScale, seed = 5101) {
  return (
    smoothNoise2(x, z, baseScale, seed) * 0.56 +
    smoothNoise2(x, z, baseScale * 0.5, seed + 43) * 0.28 +
    smoothNoise2(x, z, baseScale * 0.25, seed + 89) * 0.16
  );
}

function addTube(g, pts, radiusStart, radiusEnd, colorFn, mat = 'basalt') {
  for (let i = 0; i < pts.length - 1; i++) {
    const a = pts[i];
    const b = pts[i + 1];
    const dist = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
    const steps = Math.max(1, Math.ceil(dist * 2));
    for (let s = 0; s <= steps; s++) {
      const u = s / steps;
      const t = (i + u) / (pts.length - 1);
      const px = a[0] + (b[0] - a[0]) * u;
      const py = a[1] + (b[1] - a[1]) * u;
      const pz = a[2] + (b[2] - a[2]) * u;
      const r = radiusStart + (radiusEnd - radiusStart) * t;
      const ir = Math.ceil(r);
      const col = colorFn(t);
      for (let ox = -ir; ox <= ir; ox++) {
        for (let oy = -ir; oy <= ir; oy++) {
          for (let oz = -ir; oz <= ir; oz++) {
            if (Math.hypot(ox, oy, oz) <= r) {
              const vx = Math.round(px + ox);
              const vy = Math.round(py + oy);
              const vz = Math.round(pz + oz);
              if (vx >= 0 && vx < W && vy >= 0 && vy < H && vz >= 0 && vz < D) {
                g.set(vx, vy, vz, col, mat);
              }
            }
          }
        }
      }
    }
  }
}

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'broken_bridge_chasm_channel',
    closedShell: true,
    initialMass: 0,
    capacityL: 6400,
    localCenter: Object.freeze([0.0, 0.35, 0.0]),
    localSize: Object.freeze([2.2, 0.7, 4.1]),
  }),
]);

export const fluidSources = Object.freeze([
  Object.freeze({
    id: "chasm_spring_inflow",
    kind: "spring",
    fluidKind: "water",
    targetContainerId: "broken_bridge_chasm_channel",
    position: Object.freeze([0, 0.9, -1.65]),
    normal: Object.freeze([0, -1, 0]),
    thicknessM: 0.72,
    aeratedCore: true,
    flowVelocityMps: 1.85,
    causticDepthAbsorption: 0.62,
    plungePoolFoamAnchors: Object.freeze([
      Object.freeze({ position: Object.freeze([0, 0.4, -0.85]), radiusM: 0.48 }),
      Object.freeze({ position: Object.freeze([0.35, 0.4, 0.55]), radiusM: 0.48 }),
    ]),
  }),
]);

export const atmosphereProfile = Object.freeze({
  biome: 'labyrinth_chasm',
  ambientTint: 0x9ab0bd,
  fogColor: 0x202830,
  fogDensity: 0.018,
  emissiveAccent: 0x5cd6e8,
  dampEcho: true,
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'inspect_bridge',
    label: 'Inspect Broken Span',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -2.4, y: 0.0, z: 2.35 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -1.6, y: 1.9, z: 0.0 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -2.4, y: 0.0, z: 2.35 }) }),
  }),
  Object.freeze({
    id: 'springpad_control',
    label: 'Activate Springpad',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -1.8, y: 1.85, z: 1.1 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -1.2, y: 2.1, z: 0.0 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -1.8, y: 1.85, z: 1.1 }) }),
  }),
  Object.freeze({
    id: 'draw_springwater',
    label: 'Draw Chasm Water',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.0, z: 2.6 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.55, z: 1.25 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.0, z: 2.6 }) }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'inspect',
      kind: 'clue',
      socket: 'inspect_bridge',
      at: Object.freeze([-1.55, 1.95, 0.0]),
    }),
    Object.freeze({
      id: 'pad',
      kind: 'control',
      socket: 'springpad_control',
      at: Object.freeze([-1.2, 2.15, 0.0]),
    }),
    Object.freeze({
      id: 'water',
      kind: 'water',
      socket: 'draw_springwater',
      at: Object.freeze([0.0, 0.45, 1.0]),
    }),
  ]),
});

function pickMasonry(x, y, z, fine) {
  const course = Math.floor(y / 5);
  const mortarY = y % 5 === 0;
  const mortarX = ((x + (course % 2) * 5) % 10 === 0);
  const mortarZ = ((z + (course % 2) * 5) % 10 === 0);
  if (mortarY || (mortarX && mortarZ)) return PAL.mortar;
  const blk = hash3i(Math.floor((x + (course % 2) * 5) / 10), course, Math.floor((z + (course % 2) * 5) / 10), 5903);
  if (fine > 0.78 && y > 6) return PAL.moss;
  return blk > 0.68 ? PAL.ashlar : blk > 0.35 ? PAL.slateLight : PAL.slateMid;
}

function buildGrid() {
  const g = grid(W, H, D, VOXEL_SIZE);
  const cx = W * 0.5;
  const cz = D * 0.5;

  // 1. Dry closed-wall chasm spring channel floor & beveled masonry abutment banks
  //    with tapered battered stone skirts (zero flat box walls, zero blue water voxels).
  for (let x = 2; x < W - 2; x++) {
    for (let z = 4; z < D - 4; z++) {
      const dx = Math.abs(x - cx);
      const dz = Math.abs(z - cz);
      // Chamfer outer corners so the base isn't a hard 90-degree box
      const cornerCut = Math.max(0, dx - 48) + Math.max(0, dz - 28);
      const n = fbm2(x, z, 14, 5209);
      const fine = fbm2(x, z, 6, 5303);
      if (cornerCut > 16 + n * 4) continue;

      const inChannel = dx < 21 + (n - 0.5) * 5;
      const nearFrontBack = dz >= 35;
      const nearLeftRight = dx >= 56;
      const wallEdge = z <= 7 || z >= D - 8;

      let topY = 0;
      if (wallEdge) {
        topY = inChannel ? 12 : 31;
      } else if (inChannel) {
        topY = Math.round(4 + n * 3.5);
      } else {
        const rise = Math.min(1, (dx - 19) / 13);
        topY = Math.round(12 + rise * 22 + n * 3.5);
      }

      // Batter/taper outer perimeter into a stepped stone plinth skirt
      const outerDist = Math.max(0, Math.max(dx - 55, dz - 33));
      if (outerDist > 0) {
        const batter = Math.max(0.28, 1 - outerDist / 13);
        topY = Math.max(3, Math.round(topY * batter + (fine - 0.5) * 2.5));
      }

      for (let y = 0; y <= topY; y++) {
        const d = topY - y;
        const onOuterFace = outerDist > 0 || nearFrontBack || nearLeftRight || wallEdge;
        let col = PAL.slateMid;
        let mat = 'mineral';

        if (inChannel && d === 0) {
          col = fine > 0.68 ? PAL.ashlar : fine > 0.36 ? PAL.slateLight : PAL.slateMid;
        } else if (d === 0 && !inChannel) {
          col = fine > 0.72 ? PAL.mossBright : fine > 0.48 ? PAL.moss : PAL.ashlarPale;
          if (fine > 0.48) mat = 'moss';
        } else if (onOuterFace && y > 2) {
          // Carved coursed masonry relief on outer retaining walls
          col = pickMasonry(x, y, z, fine);
          mat = col === PAL.moss ? 'moss' : 'basalt';
          // Inset mortar joints by skipping outer-most voxel sporadically for 3D relief
          if (d > 1 && col === PAL.mortar && (outerDist > 4 || z === 4 || z === D - 5 || x === 2 || x === W - 3)) {
            continue;
          }
        } else if (y <= 2) {
          col = PAL.slateDark;
        } else if (d < 4) {
          col = fine > 0.5 ? PAL.ashlar : PAL.slateLight;
        }
        g.set(x, y, z, col, mat);
      }
    }
  }

  // 2. Stepped masonry buttresses & ruined corner quoins along outer retaining walls
  const buttresses = [
    { x: cx - 42, z: 6, dz: -1 },
    { x: cx - 42, z: D - 7, dz: 1 },
    { x: cx + 42, z: 6, dz: -1 },
    { x: cx + 42, z: D - 7, dz: 1 },
  ];
  for (const b of buttresses) {
    for (let y = 0; y <= 30; y++) {
      const taper = Math.max(0, 1 - y / 30);
      const depth = Math.max(2, Math.round(2 + taper * 4));
      for (let ox = -4; ox <= 4; ox++) {
        for (let k = 0; k < depth; k++) {
          const vx = Math.round(b.x + ox);
          const vz = Math.round(b.z + b.dz * k);
          if (vx >= 1 && vx < W - 1 && vz >= 1 && vz < D - 1) {
            const isCap = k === depth - 1 || y % 6 === 0;
            g.set(vx, y, vz, isCap ? PAL.ashlarPale : pickMasonry(vx, y, vz, 0.3), 'basalt');
          }
        }
      }
    }
  }

  // 3. Grounded rubble / fallen stone scree around outer corners & dry channel base
  const rubbleSpots = [
    { x: 18, z: 10, r: 6 },
    { x: W - 18, z: 12, r: 5 },
    { x: 20, z: D - 10, r: 6 },
    { x: W - 20, z: D - 11, r: 6 },
    { x: cx - 16, z: cz + 18, r: 4 },
    { x: cx + 16, z: cz - 14, r: 4 },
  ];
  for (const rs of rubbleSpots) {
    for (let ox = -rs.r; ox <= rs.r; ox++) {
      for (let oz = -rs.r; oz <= rs.r; oz++) {
        const d = Math.hypot(ox, oz);
        const h = Math.round((rs.r - d) * 0.9 + hash2i(rs.x + ox, rs.z + oz, 5711) * 2.2);
        if (d <= rs.r && h >= 1) {
          for (let y = 0; y <= h; y++) {
            const vx = Math.round(rs.x + ox);
            const vz = Math.round(rs.z + oz);
            if (vx >= 0 && vx < W && vz >= 0 && vz < D) {
              g.set(vx, y, vz, y === h ? PAL.ashlarPale : PAL.slateLight, 'basalt');
            }
          }
        }
      }
    }
  }

  // 4. Broken bridge masonry piers & fractured cantilevered deck stubs
  for (let side = -1; side <= 1; side += 2) {
    const stubStart = side < 0 ? 12 : W - 12;
    const stubEnd = side < 0 ? Math.round(cx - 10) : Math.round(cx + 15);
    const xMin = Math.min(stubStart, stubEnd);
    const xMax = Math.max(stubStart, stubEnd);

    for (let x = xMin; x <= xMax; x++) {
      const distFromGap = side < 0 ? xMax - x : x - xMin;
      for (let z = cz - 14; z <= cz + 14; z++) {
        const edge = Math.abs(z - cz) >= 11;
        const n = fbm2(x, z, 7, 5413);
        if (distFromGap < 6 && n < 0.42 + (6 - distFromGap) * 0.08) continue;

        const deckY = 36;
        for (let y = deckY - 3; y <= deckY; y++) {
          g.set(x, y, z, y === deckY ? (n > 0.6 ? PAL.ashlarPale : PAL.ashlar) : PAL.slateMid, 'basalt');
        }
        // Parapet stones along north/south sides
        if (edge && distFromGap > 3 && n > 0.32) {
          const paraH = n > 0.62 ? 5 : 3;
          for (let py = 1; py <= paraH; py++) {
            g.set(x, deckY + py, z, py === paraH && n > 0.72 ? PAL.moss : PAL.ashlar, py === paraH && n > 0.72 ? 'moss' : 'basalt');
          }
        }
      }
    }

    // Solid broken arch rib underneath deck stub (proper thick tube, zero floating sticks)
    const archPts = [];
    for (let s = 0; s <= 6; s++) {
      const t = s / 6;
      archPts.push([
        side < 0 ? 28 + t * 24 : W - 28 - t * 20,
        14 + Math.sin(t * Math.PI * 0.55) * 19,
        cz,
      ]);
    }
    addTube(g, archPts, 3.3, 1.9, (t) => (t > 0.6 ? PAL.ashlar : PAL.slateLight), 'basalt');
  }

  // 5. Coiled bronze & brass springpad mounted on the west landing deck
  const px = Math.round(cx - 24);
  const pz = Math.round(cz);
  const baseDeck = 37;
  // Base housing ring
  for (let ox = -8; ox <= 8; ox++) {
    for (let oz = -8; oz <= 8; oz++) {
      const r = Math.hypot(ox, oz);
      if (r <= 8.4) {
        const bolt = r > 6.8 && r < 7.9 && (Math.abs(ox) <= 1 || Math.abs(oz) <= 1);
        g.set(px + ox, baseDeck, pz + oz, bolt ? PAL.brassBright : r > 6.3 ? PAL.bronzeDark : PAL.slateDark, 'metal');
        if (r > 6.5) {
          g.set(px + ox, baseDeck + 1, pz + oz, PAL.bronzeMid, 'metal');
        }
      }
    }
  }
  // Spiral coil (proper thick steel coil tube)
  const coilPts = [];
  for (let i = 0; i <= 24; i++) {
    const t = i / 24;
    const ang = t * Math.PI * 4.5;
    coilPts.push([px + Math.cos(ang) * 4.2, baseDeck + 1 + t * 6.5, pz + Math.sin(ang) * 4.2]);
  }
  addTube(g, coilPts, 1.15, 1.05, () => PAL.coilSteel, 'metal');
  // Launch plate with glowing cyan rune ring
  const topY = baseDeck + 8;
  for (let ox = -7; ox <= 7; ox++) {
    for (let oz = -7; oz <= 7; oz++) {
      const r = Math.hypot(ox, oz);
      if (r <= 7.2) {
        const rune = r > 3.2 && r < 4.5;
        g.set(px + ox, topY, pz + oz, rune ? PAL.padRune : r > 5.8 ? PAL.brassBright : PAL.bronzeMid, rune ? 'emissive_lamp' : 'metal');
        g.set(px + ox, topY + 1, pz + oz, rune ? PAL.padRune : PAL.brassBright, rune ? 'emissive_lamp' : 'metal');
      }
    }
  }

  g.pruneFloatingVoxels?.({ policy: 'ground' });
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
