import { grid, paint, strand, finish } from '../../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c8_lnd_shipwreck_reef_cove';
export const VOXEL_SIZE = 0.05;
const W = 132;
const H = 104;
const D = 128;

const PAL = Object.freeze({
  rockDark: 0x2b3036,
  rockMid: 0x454c54,
  rockPale: 0x6b747d,
  sandDark: 0x6e5f49,
  sandLight: 0xa89474,
  hullDark: 0x3b281c,
  hullMid: 0x5e412c,
  hullLite: 0x855e40,
  coralWarm: 0xc26953,
  iron: 0x383d42,
  kelp: 0x385e47,
});

function hash3i(x, y, z, seed = 11701) {
  let h = (x * 374761393 + y * 668265263 + z * 2147483647 + seed * 1597334677) | 0;
  h = ((h ^ (h >> 13)) * 1274126177) | 0;
  return ((h ^ (h >> 16)) >>> 0) / 4294967295;
}

function hash2i(x, z, seed = 11701) {
  return hash3i(x, 0, z, seed);
}

function smoothNoise2(x, z, scale, seed = 11701) {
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

function fbm2(x, z, baseScale, seed = 11701) {
  return (
    smoothNoise2(x, z, baseScale, seed) * 0.56 +
    smoothNoise2(x, z, baseScale * 0.5, seed + 43) * 0.28 +
    smoothNoise2(x, z, baseScale * 0.25, seed + 89) * 0.16
  );
}

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'shipwreck_reef_cove_basin',
    closedShell: true,
    initialMass: 0,
    capacityL: 6800,
    localCenter: Object.freeze([0.0, 0.35, 0.45]),
    localSize: Object.freeze([4.1, 0.68, 3.4]),
  }),
]);

export const fluidSources = Object.freeze([
  Object.freeze({
    id: "cove_tidal_surge_inflow",
    kind: "tidal_surge",
    fluidKind: "water",
    targetContainerId: "shipwreck_reef_cove_basin",
    position: Object.freeze([0, 0.85, 1.85]),
    normal: Object.freeze([0, -0.25, -0.9682]),
    thicknessM: 0.78,
    aeratedCore: true,
    flowVelocityMps: 1.9,
    causticDepthAbsorption: 0.64,
    plungePoolFoamAnchors: Object.freeze([
      Object.freeze({ position: Object.freeze([-0.9, 0.4, 0.6]), radiusM: 0.55 }),
      Object.freeze({ position: Object.freeze([0.95, 0.4, 0.25]), radiusM: 0.55 }),
    ]),
  }),
]);

export const atmosphereProfile = Object.freeze({
  biome: 'coastal_reef_cove',
  ambientTint: 0xa6c4cf,
  fogColor: 0x7b98a6,
  fogDensity: 0.015,
  emissiveAccent: 0xc26953,
  surfEcho: true,
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'inspect_wreck',
    label: 'Inspect Shipwreck',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.0, z: 3.15 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -0.25, y: 0.9, z: 0.65 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.0, z: 3.15 }) }),
  }),
  Object.freeze({
    id: 'draw_water',
    label: 'Draw Cove Water',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 2.1, y: 0.0, z: 2.75 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 1.15, y: 0.45, z: 1.45 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 2.1, y: 0.0, z: 2.75 }) }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'inspect',
      kind: 'clue',
      socket: 'inspect_wreck',
      at: Object.freeze([-0.2, 0.95, 0.55]),
    }),
    Object.freeze({
      id: 'water',
      kind: 'water',
      socket: 'draw_water',
      at: Object.freeze([1.1, 0.4, 1.35]),
    }),
  ]),
});

function buildGrid() {
  const g = grid(W, H, D, VOXEL_SIZE);
  const cx = W * 0.5;
  const cz = D * 0.5;

  const paintRockDark = paint('ashlar', PAL.rockDark);
  const paintRockMid = paint('ashlar', PAL.rockMid);
  const paintRockPale = paint('ashlar', PAL.rockPale);
  const paintSandDark = paint('plaster', PAL.sandDark);
  const paintSandLight = paint('plaster', PAL.sandLight);
  const paintHullDark = paint('timber', PAL.hullDark);
  const paintHullMid = paint('timber', PAL.hullMid);
  const paintHullLite = paint('timber', PAL.hullLite);
  const paintCoral = paint('plaster', PAL.coralWarm);
  const paintKelp = paint('thatch', PAL.kelp);
  const paintIron = paint('metal', PAL.iron);

  // 1. Irregular eroded horseshoe coastal reef enclosing a 100% DRY stepped sandy/rocky tidal basin
  const hMap = new Int16Array(W * D);
  const zoneMap = new Uint8Array(W * D); // 1 = basin floor, 2 = low reef lip, 3 = craggy back cliff
  for (let z = 3; z < D - 3; z++) {
    for (let x = 3; x < W - 3; x++) {
      const dx = x - cx;
      const dz = z - cz;
      const r = Math.hypot(dx, dz);
      const ang = Math.atan2(dz, dx);
      const nCoarse = fbm2(x, z, 18, 11719);
      const nMid = fbm2(x, z, 9, 11743);
      const nFine = fbm2(x, z, 4.5, 11777);

      // Multi-lobed organic coastal headland boundary (breaks up cylindrical cookie-cutter wall!)
      const headlandMod =
        7.5 * Math.sin(ang * 2 + 0.55) +
        5.5 * Math.cos(ang * 3 - 0.8) +
        3.5 * Math.sin(ang * 5 + 1.1) +
        (nCoarse - 0.5) * 16.0;
      const outerR = 52 + headlandMod;
      if (r > outerR) continue;

      // Irregular inner cove shoreline (breaks up flat circular green disk!)
      const innerMod = 4.5 * Math.sin(ang * 3 + 0.3) + (nMid - 0.5) * 10.0;
      const innerR = 36 + innerMod;

      // Taper outer rock face naturally in stepped coastal ledges toward sea level
      const outerFalloff = Math.max(0, Math.min(1, (outerR - r) / 15.0));
      const inBackArc = Math.sin(ang) < 0.38;

      let topY = 4;
      let zone = 1;
      if (r >= innerR) {
        const rimT = Math.min(1, (r - innerR) / Math.max(4, outerR - innerR));
        const crestEnv = Math.sin(Math.min(1, rimT) * Math.PI * 0.85);
        if (inBackArc) {
          zone = 3;
          // Craggy, multi-stepped headland cliff rising irregularly around the north/west/east arc
          const arcStrength = Math.max(0, Math.min(1, (0.38 - Math.sin(ang)) / 0.65));
          const cragPeak = 14 + arcStrength * 34 + (nCoarse - 0.3) * 18 + (nMid - 0.5) * 9;
          const shaped = cragPeak * Math.pow(outerFalloff, 0.55) * (0.55 + 0.45 * crestEnv);
          // Terrace into natural stepped sea-cliff shelves
          topY = Math.max(4, Math.round(shaped / 4) * 4 + Math.round((nFine - 0.5) * 2));
        } else {
          zone = 2;
          // Eroded stepped tidal reef lip closing the front dry shell with natural rock variations
          const lipH = (9 + (nMid - 0.4) * 7) * Math.pow(outerFalloff, 0.48);
          topY = Math.max(5, Math.round(lipH));
        }
      } else {
        zone = 1;
        // Organic contoured cove floor: gentle sandbars, tidal ripple steps, and low reef shoal rise near walls
        const edgeRise = Math.max(0, (r - (innerR - 11)) / 11);
        const ripple = Math.sin((x * 0.32 + z * 0.22) + nMid * 3.2) * 0.9;
        topY = Math.max(2, Math.round(3 + edgeRise * 4.5 + (nCoarse - 0.35) * 4.0 + ripple));
      }
      hMap[z * W + x] = topY;
      zoneMap[z * W + x] = zone;
    }
  }

  for (let z = 3; z < D - 3; z++) {
    for (let x = 3; x < W - 3; x++) {
      const topY = hMap[z * W + x];
      if (topY <= 0) continue;
      const zone = zoneMap[z * W + x];
      const nCoarse = fbm2(x, z, 15, 11731);
      const nDetail = fbm2(x, z, 5.5, 11789);
      const maxSlope = Math.max(
        Math.abs(topY - hMap[z * W + Math.max(0, x - 1)]),
        Math.abs(topY - hMap[z * W + Math.min(W - 1, x + 1)]),
        Math.abs(topY - hMap[Math.max(0, z - 1) * W + x]),
        Math.abs(topY - hMap[Math.min(D - 1, z + 1) * W + x])
      );

      for (let y = 0; y <= topY; y++) {
        const d = topY - y;
        if (zone === 1) {
          if (d === 0) {
            if (nCoarse < 0.26 && topY <= 4) {
              g.set(x, y, z, paintKelp(x, y, z), 'moss');
            } else if (topY >= 7 || nDetail > 0.72) {
              g.set(x, y, z, paintRockMid(x, y, z), 'stone');
            } else if (nCoarse > 0.56) {
              g.set(x, y, z, paintSandLight(x, y, z), 'sand');
            } else {
              g.set(x, y, z, paintSandDark(x, y, z), 'sand');
            }
          } else {
            g.set(x, y, z, d <= 2 ? paintSandDark(x, y, z) : paintRockDark(x, y, z), d <= 2 ? 'sand' : 'basalt');
          }
        } else {
          // Layered coastal cliff rock strata + coral/barnacle shelf accents on low ledges
          const strata = Math.sin((y + nCoarse * 5.0) * 0.45);
          if (d === 0 && maxSlope <= 2 && y <= 14 && nDetail > 0.68) {
            g.set(x, y, z, paintCoral(x, y, z), 'coral');
          } else if (d === 0 && maxSlope <= 2 && y >= 22 && nDetail > 0.62) {
            g.set(x, y, z, paintKelp(x, y, z), 'moss');
          } else if (y < 6 || strata < -0.4) {
            g.set(x, y, z, paintRockDark(x, y, z), 'basalt');
          } else if (strata > 0.48 || (d <= 1 && maxSlope <= 2)) {
            g.set(x, y, z, paintRockPale(x, y, z), 'stone');
          } else {
            g.set(x, y, z, paintRockMid(x, y, z), 'stone');
          }
        }
      }
    }
  }

  // Scattered jagged reef boulders & sea-stacks breaking up the cove floor & headland outline
  const boulders = [
    [cx - 32, 7, cz + 22, 6.5, 5.5, 5.5],
    [cx + 34, 8, cz + 18, 7.0, 6.5, 6.0],
    [cx - 24, 6, cz - 26, 7.5, 8.0, 6.5],
    [cx + 26, 6, cz - 22, 6.0, 7.0, 5.5],
    [cx + 16, 5, cz + 14, 4.5, 3.2, 4.0],
    [cx - 18, 5, cz + 10, 4.0, 2.8, 3.8],
  ];
  for (const [bx, by, bz, rx, ry, rz] of boulders) {
    g.ellipsoid(bx, by, bz, rx, ry, rz, paintRockMid, 'stone');
    g.ellipsoid(bx, by + ry * 0.45, bz, rx * 0.65, ry * 0.45, rz * 0.65, paintRockPale, 'stone');
  }

  // 2. Canted shipwreck hull keel, partial starboard planking, and curved timber ribs (proper strand args)
  const wCx = cx - 4;
  const wCz = cz - 2;
  for (let u = -26; u <= 26; u++) {
    const halfBeam = Math.round(13 * Math.cos((u / 30) * Math.PI * 0.5));
    const keelX = Math.round(wCx + u * 0.92);
    const keelZ = Math.round(wCz + u * 0.38);
    const keelY = 7 + Math.round(Math.abs(u) * 0.08);
    // Heavy oak keel spine grounded cleanly into the cove sandbar
    for (let ky = 3; ky <= keelY + 1; ky++) {
      g.set(keelX, ky, keelZ, ky > keelY - 1 ? paintHullMid(keelX, ky, keelZ) : paintHullDark(keelX, ky, keelZ), 'wood');
    }

    // Curved timber ribs every 5 voxels
    if (Math.abs(u) % 5 === 0) {
      for (let side = -1; side <= 1; side += 2) {
        const pts = [];
        for (let s = 0; s <= 5; s++) {
          const t = s / 5;
          const beam = halfBeam * Math.sin(t * Math.PI * 0.55);
          const height = t * (side < 0 ? 19 : 14);
          pts.push([
            wCx + u * 0.92 - side * beam * 0.38,
            keelY + height,
            wCz + u * 0.38 + side * beam * 0.92,
          ]);
        }
        strand(g, pts, side < 0 ? paintHullLite : paintHullMid, 1.0, 'wood');
      }
    }
  }

  // Partial broken gunwale strakes tying the starboard ribs together
  for (const hOff of [5, 9]) {
    const strakePts = [];
    for (let u = -20; u <= 14; u += 4) {
      const halfBeam = Math.round(13 * Math.cos((u / 30) * Math.PI * 0.5));
      const beam = halfBeam * 0.78;
      strakePts.push([
        wCx + u * 0.92 + beam * 0.38,
        7 + Math.round(Math.abs(u) * 0.08) + hOff,
        wCz + u * 0.38 - beam * 0.92,
      ]);
    }
    strand(g, strakePts, paintHullDark, 0.85, 'wood');
  }

  // 3. Snapped main mast leaning over the dry cove basin
  strand(
    g,
    [
      [wCx, 7, wCz],
      [wCx + 6, 36, wCz + 4],
      [wCx + 12, 58, wCz + 8],
    ],
    paintHullMid,
    1.8,
    'wood'
  );
  // Broken yardarm crossbar with iron mast band
  strand(
    g,
    [
      [wCx + 2, 42, wCz - 10],
      [wCx + 14, 34, wCz + 16],
    ],
    paintHullDark,
    1.0,
    'wood'
  );
  g.ellipsoid(wCx + 8, 38, wCz + 4, 2.2, 1.4, 2.2, paintIron, 'metal');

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
