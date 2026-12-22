import { grid, paint, strand, finish } from '../../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c11_mhb_trk_tundra_wolf_iceboneden';
export const VOXEL_SIZE = 0.05;
const W = 132;
const H = 104;
const D = 120;

const PAL = Object.freeze({
  slateDark: 0x283440,
  slateMid: 0x3a4b5c,
  slateIce: 0x4e647a,
  frostRock: 0x68849e,
  iceMid: 0x85a5c2,
  iceBright: 0xb8dcff,
  snow: 0xdcf0ff,
  denShadow: 0x435669,
  boneShade: 0xd9d2c5,
  bonePure: 0xebe6dc,
  rimeGlow: 0x63d2ff,
  amberEye: 0xffcc4d,
});

function hash3i(x, y, z, seed = 4109) {
  let h = (x * 374761393 + y * 668265263 + z * 2147483647 + seed * 1597334677) | 0;
  h = ((h ^ (h >> 13)) * 1274126177) | 0;
  return ((h ^ (h >> 16)) >>> 0) / 4294967295;
}

function hash2i(x, z, seed = 4109) {
  return hash3i(x, 0, z, seed);
}

function smoothNoise2(x, z, scale, seed = 4109) {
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

function fbm2(x, z, baseScale, seed = 4109) {
  return (
    smoothNoise2(x, z, baseScale, seed) * 0.56 +
    smoothNoise2(x, z, baseScale * 0.5, seed + 61) * 0.28 +
    smoothNoise2(x, z, baseScale * 0.25, seed + 109) * 0.16
  );
}

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'wolf_den_meltwater_basin',
    closedShell: true,
    initialMass: 0,
    capacityL: 2400,
    localCenter: Object.freeze([1.45, 0.35, 0.35]),
    localSize: Object.freeze([1.9, 0.65, 1.85]),
  }),
]);

export const fluidSources = Object.freeze([
  Object.freeze({
    id: "glacial_den_melt_seep",
    kind: "spring",
    fluidKind: "water",
    targetContainerId: "wolf_den_meltwater_basin",
    position: Object.freeze([1.45, 0.85, 0.25]),
    normal: Object.freeze([0, -1, 0]),
    thicknessM: 0.65,
    aeratedCore: true,
    flowVelocityMps: 1.35,
    causticDepthAbsorption: 0.58,
    plungePoolFoamAnchors: Object.freeze([
      Object.freeze({ position: Object.freeze([1.45, 0.42, 0.35]), radiusM: 0.48 }),
      Object.freeze({ position: Object.freeze([1.72, 0.42, 0.52]), radiusM: 0.48 }),
    ]),
  }),
]);

export const atmosphereProfile = Object.freeze({
  biome: 'alpine_snowline',
  ambientTint: 0xcfe4f5,
  fogColor: 0x99b3cc,
  fogDensity: 0.016,
  emissiveAccent: 0x63d2ff,
  frostMist: true,
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'inspect_den',
    label: 'Inspect Ice-Bone Den',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -1.1, y: 0.0, z: 3.15 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -0.95, y: 0.55, z: 1.4 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -1.1, y: 0.0, z: 3.15 }) }),
  }),
  Object.freeze({
    id: 'draw_meltwater',
    label: 'Draw Meltwater',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 1.5, y: 0.0, z: 2.95 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 1.45, y: 0.5, z: 1.15 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 1.5, y: 0.0, z: 2.95 }) }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'inspect',
      kind: 'clue',
      socket: 'inspect_den',
      at: Object.freeze([-0.9, 0.6, 1.25]),
    }),
    Object.freeze({
      id: 'water',
      kind: 'water',
      socket: 'draw_meltwater',
      at: Object.freeze([1.45, 0.45, 0.35]),
    }),
  ]),
});

function buildGrid() {
  const g = grid(W, H, D, VOXEL_SIZE);
  const denCx = 46;
  const denCz = 56;
  const poolCx = 94;
  const poolCz = 66;

  // 1. Frozen ground shelf with 100% DRY closed hollow meltwater basin on the east side
  for (let x = 2; x < W - 2; x++) {
    for (let z = 2; z < D - 2; z++) {
      const denR = Math.hypot(x - denCx, z - denCz);
      const poolR = Math.hypot(x - poolCx, z - poolCz);
      const minR = Math.min(denR / 44, poolR / 30);
      const n = fbm2(x, z, 18, 8111);
      const fine = fbm2(x, z, 7, 8221);
      if (minR > 1.05 && n < 0.46) continue;

      let topY = Math.round(11 + (1.0 - Math.min(1, minR)) * 6 + n * 4.5);

      // Carve dry closed-wall hollow meltwater depression (zero blue water voxels)
      if (poolR < 19.0) {
        const bowl = Math.pow(1.0 - poolR / 19.0, 1.25) * 11.0;
        topY = Math.max(4, Math.round(topY - bowl));
      } else if (poolR < 24.0) {
        topY = Math.max(topY, 15);
      }

      topY = Math.min(H - 16, Math.max(2, topY));
      for (let y = 0; y <= topY; y++) {
        const d = topY - y;
        let col = PAL.slateDark;
        if (poolR < 18.0 && d === 0) {
          col = fine > 0.65 ? PAL.frostRock : fine > 0.35 ? PAL.slateIce : PAL.denShadow;
        } else if (d === 0) {
          col = fine > 0.62 ? PAL.snow : fine > 0.35 ? PAL.iceBright : PAL.iceMid;
        } else if (d < 4) {
          col = fine > 0.5 ? PAL.slateIce : PAL.slateMid;
        } else {
          col = PAL.slateDark;
        }
        g.set(x, y, z, col, 'ice');
      }
    }
  }

  // 2. Overhanging glacial ice-rock den arch (facing south)
  for (let y = 10; y <= 68; y++) {
    const f = (y - 10) / 58;
    for (let x = 14; x <= 78; x++) {
      for (let z = 18; z <= 78; z++) {
        const dx = x - denCx;
        const dz = z - denCz;
        const outerR = 30 * (1.0 - f * 0.42);
        const r = Math.hypot(dx, dz);
        const n = fbm2(x + y * 0.3, z - y * 0.25, 11, 8443);
        if (r > outerR + (n - 0.5) * 9.0) continue;

        // Carve hollow cave chamber facing south (+Z)
        const inChamber = r < outerR * 0.58 && y < 44 && dz > -10;
        const inMouth = Math.abs(dx) < 14 && dz > 0 && y < 38;
        if (inChamber || inMouth) continue;

        const topCap = y > 54 || r > outerR - 3;
        const c = topCap
          ? n > 0.62
            ? PAL.snow
            : n > 0.36
              ? PAL.iceBright
              : PAL.iceMid
          : n > 0.58
            ? PAL.frostRock
            : n > 0.3
              ? PAL.slateIce
              : PAL.slateDark;
        g.set(x, y, z, c, 'ice');
      }
    }
  }

  // 3. Arched ivory rib-bones framing the wolf den mouth
  for (let side = -1; side <= 1; side += 2) {
    for (let rib = 0; rib < 3; rib++) {
      const zOff = 6 + rib * 5;
      const pts = [];
      for (let s = 0; s <= 5; s++) {
        const t = s / 5;
        pts.push([
          denCx + side * (16 - Math.sin(t * Math.PI * 0.7) * 11),
          14 + t * 28,
          denCz + zOff,
        ]);
      }
      strand(g, pts, {
        radiusStart: 1.8,
        radiusEnd: 0.7,
        colorFn: (t) => (t > 0.5 ? PAL.bonePure : PAL.boneShade),
      }, 0, 'bone');
    }
  }

  // 4. Frostfang claw-gouge frost crystals flanking the den and dry meltwater rim
  const spires = [
    { x: denCx - 20, z: denCz + 18, h: 16 },
    { x: denCx + 21, z: denCz + 17, h: 14 },
    { x: poolCx + 15, z: poolCz - 10, h: 18 },
    { x: poolCx - 16, z: poolCz - 12, h: 15 },
  ];
  for (const sp of spires) {
    const pts = [
      [sp.x, 14, sp.z],
      [sp.x + (hash2i(sp.x, sp.z, 9103) - 0.5) * 4, 14 + sp.h, sp.z + (hash2i(sp.z, sp.x, 9103) - 0.5) * 4],
    ];
    strand(g, pts, {
      radiusStart: 2.2,
      radiusEnd: 0.65,
      colorFn: (t) => (t > 0.65 ? PAL.rimeGlow : t > 0.3 ? PAL.iceBright : PAL.iceMid),
    }, 0, 'emissive_lamp');
  }

  // Subtle amber lichen/eye-glint relic inside the shadowed den floor
  for (let ox = -1; ox <= 1; ox++) {
    for (let oz = -1; oz <= 1; oz++) {
      g.set(denCx + ox, 15, denCz + 4 + oz, ox === 0 && oz === 0 ? PAL.amberEye : PAL.boneShade, 'mineral');
    }
  }

  paint(g, 'ashlar', { seed: 7411, strength: 0.11 });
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
