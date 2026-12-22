import { grid, paint, strand, finish } from '../../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c11_mhb_trk_rollrock_slag_roost';
export const VOXEL_SIZE = 0.05;
const W = 120;
const H = 104;
const D = 120;

const PAL = Object.freeze({
  slagDark: 0x1c1817,
  slagMid: 0x2b2423,
  slagWarm: 0x3b3230,
  basaltRim: 0x4d413e,
  ashRidge: 0x5e4f4b,
  ashPale: 0x705c57,
  charred: 0x332a29,
  magmaDeep: 0xa83b1f,
  magmaMid: 0xd95326,
  magmaBright: 0xff7b29,
  emberGold: 0xffad33,
  emberCore: 0xfff078,
});

function hash3i(x, y, z, seed = 1101) {
  let h = (x * 374761393 + y * 668265263 + z * 2147483647 + seed * 1597334677) | 0;
  h = ((h ^ (h >> 13)) * 1274126177) | 0;
  return ((h ^ (h >> 16)) >>> 0) / 4294967295;
}

function hash2i(x, z, seed = 2203) {
  return hash3i(x, 0, z, seed);
}

function smoothNoise2(x, z, scale, seed = 2203) {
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

function fbm2(x, z, baseScale, seed = 2203) {
  return (
    smoothNoise2(x, z, baseScale, seed) * 0.56 +
    smoothNoise2(x, z, baseScale * 0.5, seed + 41) * 0.28 +
    smoothNoise2(x, z, baseScale * 0.25, seed + 97) * 0.16
  );
}

export const fluidContainers = Object.freeze([]);
export const fluidSources = Object.freeze([]);

export const atmosphereProfile = Object.freeze({
  biome: 'volcanic_scorch',
  ambientTint: 0x3b2622,
  fogColor: 0x261a18,
  fogDensity: 0.022,
  emissiveAccent: 0xff7b29,
  heatShimmer: true,
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'inspect_roost',
    label: 'Inspect Slag Roost',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.0, z: 3.15 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.45, z: 1.55 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.0, z: 3.15 }) }),
  }),
  Object.freeze({
    id: 'shelter_rim',
    label: 'Rest by Warm Slag',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -2.9, y: 0.0, z: 0.65 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -1.85, y: 0.65, z: 0.35 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -2.9, y: 0.0, z: 0.65 }) }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'inspect',
      kind: 'clue',
      socket: 'inspect_roost',
      at: Object.freeze([0.0, 0.55, 1.35]),
    }),
    Object.freeze({
      id: 'rest',
      kind: 'rest',
      socket: 'shelter_rim',
      at: Object.freeze([-1.8, 0.7, 0.35]),
    }),
  ]),
});

function buildGrid() {
  const g = grid(W, H, D, VOXEL_SIZE);
  const cx = W * 0.5;
  const cz = D * 0.5;

  // 1. Base volcanic mound with bowl depression and roller-tread groove
  for (let x = 2; x < W - 2; x++) {
    for (let z = 2; z < D - 2; z++) {
      const dx = x - cx;
      const dz = z - cz;
      const r = Math.hypot(dx, dz);
      const n = fbm2(x, z, 18, 3001);
      const fine = fbm2(x, z, 7, 3119);
      const angle = Math.atan2(dz, dx);

      const outerFalloff = 1.0 - Math.max(0, (r - 40) / 18);
      if (outerFalloff <= 0.04 && n < 0.45) continue;

      const rimWave = 0.8 + 0.35 * Math.sin(angle * 3.0 + 0.7) + 0.25 * Math.cos(angle * 5.0 - 0.9);
      const rimDist = Math.abs(r - 30.0);
      const rimHeight = Math.exp(-(rimDist * rimDist) / 120.0) * (15.0 + rimWave * 8.0) * (0.75 + n * 0.5);

      const baseHeight = Math.max(0, (1.0 - r / 56.0) * 14.0 + n * 6.0);
      let topY = Math.round(baseHeight + rimHeight);

      // Carve compacted bowl interior
      if (r < 25.0) {
        const bowlDrop = Math.pow(1.0 - r / 25.0, 1.45) * 12.0;
        const treadRing = Math.abs(r - 12.5) < 4.5 ? Math.sin(r * 1.4) * 1.2 : 0;
        topY = Math.round(Math.max(4, topY - bowlDrop + treadRing));
      }

      // Entry drag furrow from south-east
      if (dz > 8 && Math.abs(dx - dz * 0.28) < 7.0) {
        const furrow = (1.0 - Math.abs(dx - dz * 0.28) / 7.0) * 6.0;
        topY = Math.max(3, Math.round(topY - furrow));
      }

      topY = Math.min(H - 12, Math.max(1, topY));
      for (let y = 0; y <= topY; y++) {
        const depth = topY - y;
        let col = PAL.slagDark;
        const crackNoise = fbm2(x + y * 0.6, z - y * 0.4, 9, 4409);

        if (r < 21.0 && depth === 0 && Math.abs(crackNoise - 0.5) < 0.055) {
          col = fine > 0.62 ? PAL.emberCore : fine > 0.38 ? PAL.emberGold : PAL.magmaBright;
        } else if (r < 24.0 && depth === 0 && Math.abs(crackNoise - 0.5) < 0.09) {
          col = fine > 0.5 ? PAL.magmaMid : PAL.magmaDeep;
        } else if (depth === 0) {
          col = fine > 0.72 ? PAL.ashPale : fine > 0.46 ? PAL.ashRidge : fine > 0.24 ? PAL.basaltRim : PAL.slagWarm;
        } else if (depth < 4) {
          col = crackNoise > 0.62 ? PAL.basaltRim : crackNoise > 0.35 ? PAL.slagWarm : PAL.slagMid;
        } else {
          col = crackNoise > 0.55 ? PAL.slagMid : PAL.charred;
        }

        g.set(x, y, z, col, 'basalt');
      }
    }
  }

  // 2. Jagged cooled basalt rim fins leaning inward around the roost
  const finCount = 9;
  for (let i = 0; i < finCount; i++) {
    const a = (i / finCount) * Math.PI * 2 + (hash2i(i, 7, 5011) - 0.5) * 0.35;
    if (Math.sin(a) > 0.72 && Math.abs(Math.cos(a)) < 0.45) continue; // Keep south approach open
    const rad = 31 + hash2i(i, 13, 5011) * 7;
    const fx = cx + Math.cos(a) * rad;
    const fz = cz + Math.sin(a) * rad;
    const fh = 22 + Math.round(hash2i(i, 19, 5011) * 34);
    const lean = 4 + hash2i(i, 23, 5011) * 6;
    const baseR = 4.2 + hash2i(i, 29, 5011) * 2.8;

    for (let t = 0; t <= fh; t++) {
      const f = t / fh;
      const py = Math.min(H - 3, 10 + t);
      const px = fx - Math.cos(a) * f * lean;
      const pz = fz - Math.sin(a) * f * lean;
      const rr = baseR * (1.0 - f * 0.72);
      for (let ox = -Math.ceil(rr); ox <= Math.ceil(rr); ox++) {
        for (let oz = -Math.ceil(rr); oz <= Math.ceil(rr); oz++) {
          const dist = Math.hypot(ox, oz);
          const jag = hash3i(Math.round(px) + ox, py, Math.round(pz) + oz, 5333);
          if (dist <= rr * (0.78 + jag * 0.35)) {
            const c =
              f < 0.25 && jag > 0.82
                ? PAL.magmaDeep
                : jag > 0.68
                  ? PAL.ashRidge
                  : jag > 0.4
                    ? PAL.basaltRim
                    : PAL.slagDark;
            g.set(Math.round(px) + ox, py, Math.round(pz) + oz, c, 'basalt');
          }
        }
      }
    }
  }

  // 3. Shed iron-rich curved carapace plates resting inside the warm bowl
  const plates = [
    { x: cx - 10, z: cz - 6, r: 6, rot: 0.4, tilt: 0.25 },
    { x: cx + 9, z: cz - 9, r: 7, rot: -0.9, tilt: 0.2 },
    { x: cx + 11, z: cz + 8, r: 5, rot: 1.3, tilt: 0.3 },
    { x: cx - 13, z: cz + 7, r: 6, rot: -0.3, tilt: 0.22 },
  ];
  for (const pl of plates) {
    for (let u = -pl.r; u <= pl.r; u++) {
      for (let v = -pl.r; v <= pl.r; v++) {
        if (u * u * 0.7 + v * v > pl.r * pl.r) continue;
        const arch = Math.round(Math.cos((Math.hypot(u, v) / pl.r) * Math.PI * 0.5) * 4.5);
        const rx = u * Math.cos(pl.rot) - v * Math.sin(pl.rot);
        const rz = u * Math.sin(pl.rot) + v * Math.cos(pl.rot);
        const wx = Math.round(pl.x + rx);
        const wz = Math.round(pl.z + rz);
        const wy = Math.round(11 + arch + u * pl.tilt);
        const seam = Math.abs(u) === 1 || Math.abs(v) === 2;
        const c = seam ? PAL.emberGold : hash2i(wx, wz, 6011) > 0.55 ? PAL.ashPale : PAL.slagWarm;
        g.set(wx, wy, wz, c, 'basalt');
        g.set(wx, wy + 1, wz, seam ? PAL.magmaBright : PAL.basaltRim, 'emissive_lamp');
      }
    }
  }

  // 4. Glowing slag cooling veins radiating from bowl center
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2 + 0.3;
    const pts = [];
    for (let s = 0; s <= 5; s++) {
      const dist = 4 + s * 5.2;
      const wob = (hash2i(i, s, 7001) - 0.5) * 4.0;
      pts.push([
        cx + Math.cos(a) * dist - Math.sin(a) * wob,
        12 + s * 1.4,
        cz + Math.sin(a) * dist + Math.cos(a) * wob,
      ]);
    }
    strand(g, pts, {
      radiusStart: 1.5,
      radiusEnd: 0.7,
      colorFn: (t) => (t < 0.3 ? PAL.emberCore : t < 0.6 ? PAL.magmaBright : PAL.magmaDeep),
    }, 0, 'emissive_lamp');
  }

  paint(g, 'ashlar', { seed: 4109, strength: 0.14 });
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
