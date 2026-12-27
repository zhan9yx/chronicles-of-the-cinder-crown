/**
 * @file src/content/packs/flora/biome_understory_and_shrubs/flr_und_alpine_krummholz_juniper_mat.js
 * Sub-biome understory ground cluster (`flr_und_alpine_krummholz_juniper_mat`):
 * Wind-sculpted prostrate dwarf alpine juniper (~2.8m x 2.4m x 1.3m) hugging frost-crusted
 * granite outcrops, with gnarled silvery-russet boughs swept from -X to +X, layered deep-green
 * needle pads, pale sky-blue berry clusters, and smooth drifted leeward snow pockets
 * (for `alpine_frost_ridge` / `highland_windswept_larch`).
 * Zero Three.js imports, zero non-canonical materials, grounded cleanly at y = 0.
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'flr_und_alpine_krummholz_juniper_mat';
export const entryId = ITEM_ID;

const VOXEL_SIZE = 0.03125; // 32 voxels = 1.0 m
const DIM_X = 98;
const DIM_Y = 48;
const DIM_Z = 86;
const CX = 49;
const CZ = 43;

const CANONICAL_MATS = ['stone', 'soil', 'sand', 'timber', 'endgrain', 'foliage', 'snow'];

// Cool frost-crusted alpine granite palette
const GRANITE_TONES = [0x3d434a, 0x4d545c, 0x5f6770, 0x727a84, 0x868e98];
const SCREE_SAND = [0x6e6a63, 0x807c74, 0x5d5953];
const ALPINE_SOIL = [0x362d24, 0x44392d, 0x2b241d];

// Bleached silvery-windward & russet-leeward krummholz juniper wood
const JUNIPER_BARK = [0x4c372a, 0x5e4535, 0x705440, 0x87837e, 0x9b9792];
const ENDGRAIN_BLEACH = [0xa89b87, 0x91836e];

// Layered deep-evergreen alpine juniper needle pads & dusty sky-blue berries
const NEEDLE_DEEP = [0x173124, 0x1f3e2d, 0x274c36];
const NEEDLE_MID = [0x305b40, 0x3b6c4a, 0x487e55];
const NEEDLE_LIT = [0x588f62, 0x6ba070, 0x7eb081];
const BERRY_BLUE = [0x5f92bd, 0x7bb0d8, 0x9ac8eb];

// Smooth drifted alpine snow pockets (avoid pure white clipping under FACE_SHADE.py)
const SNOW_TONES = [0xc2d4e6, 0xd4e2f0, 0xe2ebf5];

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

function hash2(x, z, seed = 13) {
  let h = (Math.imul(x | 0, 374761393) ^ Math.imul(z | 0, 668265263) ^ Math.imul(seed | 0, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function hash3(x, y, z, seed = 29) {
  let h = (
    Math.imul(x | 0, 374761393) ^
    Math.imul(y | 0, 668265263) ^
    Math.imul(z | 0, 2147483647) ^
    Math.imul(seed | 0, 1442695041)
  ) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function evalCatmullRom(pts, t) {
  const n = pts.length - 1;
  const s = clamp(t * n, 0, n - 0.0001);
  const i = Math.floor(s);
  const f = s - i;
  const p0 = pts[Math.max(0, i - 1)];
  const p1 = pts[i];
  const p2 = pts[Math.min(n, i + 1)];
  const p3 = pts[Math.min(n, i + 2)];
  const f2 = f * f;
  const f3 = f2 * f;
  return [0, 1, 2].map((k) =>
    0.5 * (
      2 * p1[k] +
      (-p0[k] + p2[k]) * f +
      (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * f2 +
      (-p0[k] + 3 * p1[k] - 3 * p2[k] + p3[k]) * f3
    )
  );
}

function bridgeLine(g, p0, p1, sampleFn) {
  let x = Math.round(p0[0]);
  let y = Math.round(p0[1]);
  let z = Math.round(p0[2]);
  const tx = Math.round(p1[0]);
  const ty = Math.round(p1[1]);
  const tz = Math.round(p1[2]);
  const s0 = sampleFn(x, y, z);
  if (g.inBounds(x, y, z)) g.set(x, y, z, s0.color, s0.mat);
  while (x !== tx || y !== ty || z !== tz) {
    const dx = Math.abs(tx - x);
    const dy = Math.abs(ty - y);
    const dz = Math.abs(tz - z);
    if (dx >= dy && dx >= dz) x += Math.sign(tx - x);
    else if (dy >= dz) y += Math.sign(ty - y);
    else z += Math.sign(tz - z);
    if (g.inBounds(x, y, z)) {
      const s = sampleFn(x, y, z);
      g.set(x, y, z, s.color, s.mat);
    }
  }
}

function buildGraniteOutcropAndScree(g) {
  // Alpine scree & frozen moss-soil base (solid y = 0..1)
  for (let z = 6; z < DIM_Z - 6; z += 1) {
    for (let x = 6; x < DIM_X - 6; x += 1) {
      const nx = (x - CX) / 39;
      const nz = (z - CZ) / 33;
      const ang = Math.atan2(nz, nx);
      const lobe = 1.0 + Math.sin(ang * 3 + 0.5) * 0.12 + Math.cos(ang * 5 - 0.7) * 0.08;
      const d2 = (nx * nx + nz * nz) / (lobe * lobe);
      if (d2 > 0.96) continue;
      const edge = clamp(1.0 - d2 / 0.96, 0, 1);
      const h = Math.max(0, Math.round(edge * 3.8 + Math.sin(x * 0.24 - z * 0.17) * 0.8 * edge));
      for (let y = 0; y <= h; y += 1) {
        if (y === h) {
          const drift = Math.sin(x * 0.15 + z * 0.18) * 0.45 + Math.cos(z * 0.12 - x * 0.11) * 0.3;
          const n = hash3(x, y, z, 113);
          if (drift > -0.05) {
            g.set(x, y, z, SCREE_SAND[clamp(Math.floor((0.35 + drift * 0.4 + n * 0.25) * SCREE_SAND.length), 0, SCREE_SAND.length - 1)], 'sand');
          } else {
            g.set(x, y, z, ALPINE_SOIL[Math.floor(n * ALPINE_SOIL.length)], 'soil');
          }
        } else {
          g.set(x, y, z, ALPINE_SOIL[Math.floor(hash3(x, y, z, 41) * ALPINE_SOIL.length)], 'soil');
        }
      }
    }
  }

  // Faceted angular frost-crusted granite boulders climbing toward windward ridge
  const boulders = [
    { cx: CX - 14, cz: CZ - 5, rx: 16, rz: 13, h: 21, tiltX: 0.22, tiltZ: -0.10, seed: 17 },
    { cx: CX + 1, cz: CZ + 9, rx: 14, rz: 11, h: 14, tiltX: -0.12, tiltZ: 0.18, seed: 37 },
    { cx: CX + 19, cz: CZ - 6, rx: 11, rz: 10, h: 11, tiltX: -0.18, tiltZ: -0.12, seed: 61 },
    { cx: CX - 24, cz: CZ + 11, rx: 9, rz: 8, h: 9, tiltX: 0.15, tiltZ: 0.14, seed: 89 },
  ];

  for (const b of boulders) {
    const rMax = Math.ceil(Math.max(b.rx, b.rz) + 3);
    for (let dz = -rMax; dz <= rMax; dz += 1) {
      for (let dx = -rMax; dx <= rMax; dx += 1) {
        const ang = Math.atan2(dz, dx);
        const facet = 1.0 + Math.cos(ang * 4 + b.seed) * 0.16 + Math.sin(ang * 3 - b.seed * 0.8) * 0.12;
        const n = (dx / (b.rx * facet)) ** 2 + (dz / (b.rz * facet)) ** 2;
        if (n > 1.0) continue;
        // Sharp angular tilted granite slab cap (never smooth domes!)
        const roof = 1.0 - Math.pow(n, 1.35);
        const slope = dx * b.tiltX + dz * b.tiltZ;
        const strata = Math.floor((roof * b.h + slope) / 3) * 0.35;
        const colH = Math.max(2, Math.round(b.h * (0.28 + roof * 0.72) + slope + strata));
        const vx = Math.round(b.cx + dx);
        const vz = Math.round(b.cz + dz);
        for (let y = 0; y <= colH; y += 1) {
          if (!g.inBounds(vx, y, vz)) continue;
          const crag = Math.sin(vx * 0.35 + y * 0.25 + b.seed) * 0.18;
          const isFrostFace = y >= colH - 1 && dx < -1 && hash2(Math.floor(vx / 2), Math.floor(vz / 2), b.seed + 7) > 0.42;
          if (isFrostFace) {
            g.set(vx, y, vz, SNOW_TONES[y === colH ? 1 : 0], 'snow');
          } else {
            const gi = clamp(Math.floor((0.18 + (y / b.h) * 0.62 + crag + (dx > 0 ? 0.08 : -0.06)) * GRANITE_TONES.length), 0, GRANITE_TONES.length - 1);
            g.set(vx, y, vz, GRANITE_TONES[gi], 'stone');
          }
        }
      }
    }
  }
}

function surfaceY(g, x, z) {
  for (let y = 36; y >= 1; y -= 1) {
    if (g.isSolid(x, y, z)) return y;
  }
  return 2;
}

// Sculpt layered wind-combed krummholz juniper needle pad hugging terrain contours
function addJuniperNeedlePad(g, cx, cy, cz, rx, ry, rz, seed) {
  // Ground pad firmly to anchor branch/boulder beneath
  for (let ox = -1; ox <= 1; ox += 1) {
    for (let oz = -1; oz <= 1; oz += 1) {
      if (g.inBounds(Math.round(cx + ox), Math.round(cy - 1), Math.round(cz + oz))) {
        g.set(Math.round(cx + ox), Math.round(cy - 1), Math.round(cz + oz), NEEDLE_DEEP[0], 'foliage');
      }
    }
  }

  const maxX = Math.ceil(rx + 2);
  const maxY = Math.ceil(ry + 2);
  const maxZ = Math.ceil(rz + 2);
  for (let dy = -maxY; dy <= maxY; dy += 1) {
    const ny = dy / Math.max(1, ry);
    for (let dz = -maxZ; dz <= maxZ; dz += 1) {
      for (let dx = -maxX; dx <= maxX; dx += 1) {
        const ang = Math.atan2(dz, dx);
        // Wind-sheared asymmetric elongation toward +X leeward side
        const windStretch = dx > 0 ? 1.18 : 0.85;
        const lobe = 1.0 + Math.sin(ang * 3 + seed) * 0.22 + Math.cos(ang * 5 - seed * 0.6) * 0.12;
        const nx = dx / Math.max(1, rx * windStretch * lobe);
        const nz = dz / Math.max(1, rz * lobe);
        const d2 = nx * nx + ny * ny * 1.15 + nz * nz;
        if (d2 > 0.96) continue;

        const vx = Math.round(cx + dx);
        const vy = Math.round(cy + dy);
        const vz = Math.round(cz + dz);
        if (!g.inBounds(vx, vy, vz) || vy < 1) continue;

        const radial = Math.hypot(nx, nz);
        if (radial > 0.78 && hash3(vx, vy, vz, seed + 29) > 0.70) continue;

        // Distinct chalky sky-blue juniper berry pairs nestled along sunlit green edges
        const isBerry = dy >= -1 && dy <= 1 && radial > 0.52 && radial < 0.90 &&
          hash3(Math.floor(vx / 2), Math.floor(vy / 2), Math.floor(vz / 2), seed + 91) > 0.87 &&
          (vx + vz) % 2 === 0;
        if (isBerry) {
          g.set(vx, vy, vz, BERRY_BLUE[hash3(vx, vy, vz, seed + 101) > 0.45 ? 2 : 1], 'foliage');
          if (g.inBounds(vx, vy, vz + 1) && dy <= 0) {
            g.set(vx, vy, vz + 1, BERRY_BLUE[0], 'foliage');
          }
          continue;
        }

        // Shallow tufted snow pillow resting on windward-sheltered top pockets
        const snowCap = dy >= ry * 0.48 && radial < 0.62 &&
          (Math.sin(vx * 0.25 + vz * 0.22 + seed) > 0.34);
        if (snowCap) {
          g.set(vx, vy, vz, SNOW_TONES[dy >= ry * 0.75 ? 2 : 1], 'snow');
          continue;
        }

        // Layered needle color gradient: deep pine-blue shadows -> bright emerald-sage tips
        const shade = clamp(0.18 + (ny + 1) * 0.32 + (dx > 0 ? 0.12 : -0.04) + (hash3(vx, vy, vz, seed + 43) - 0.5) * 0.18, 0, 0.99);
        const col = shade < 0.32
          ? NEEDLE_DEEP[clamp(Math.floor((shade / 0.32) * 3), 0, 2)]
          : shade < 0.68
            ? NEEDLE_MID[clamp(Math.floor(((shade - 0.32) / 0.36) * 3), 0, 2)]
            : NEEDLE_LIT[clamp(Math.floor(((shade - 0.68) / 0.32) * 3), 0, 2)];
        g.set(vx, vy, vz, col, 'foliage');
      }
    }
  }
  // Subtle wind-combed drooping evergreen tufts breaking horizontal underside flatness
  for (let t = 0; t < 6; t += 1) {
    const a = (t / 6) * Math.PI * 2 + seed * 0.5;
    const tx = Math.round(cx + Math.cos(a) * rx * 0.72);
    const tz = Math.round(cz + Math.sin(a) * rz * 0.72);
    const ty = Math.round(cy - ry * 0.45);
    if (g.inBounds(tx, ty - 1, tz) && g.isSolid(tx, ty + 1, tz)) {
      g.set(tx, ty, tz, NEEDLE_DEEP[1], 'foliage');
      g.set(tx, ty - 1, tz, NEEDLE_MID[0], 'foliage');
    }
  }
}

function buildWoodyLimb(g, pts, r0, r1, seed, windwardBleach = true) {
  const steps = 42;
  const samples = [];
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const p = evalCatmullRom(pts, t);
    const r = r0 + (r1 - r0) * t;
    samples.push([p[0], p[1], p[2], r, t]);
  }
  for (let i = 0; i < samples.length; i += 1) {
    const [cx, cy, cz, r, t] = samples[i];
    const ir = Math.ceil(r + 0.3);
    for (let ox = -ir; ox <= ir; ox += 1) {
      for (let oy = -ir; oy <= ir; oy += 1) {
        for (let oz = -ir; oz <= ir; oz += 1) {
          if (ox * ox + oy * oy + oz * oz <= r * r + 0.25) {
            const vx = Math.round(cx + ox);
            const vy = Math.max(0, Math.round(cy + oy));
            const vz = Math.round(cz + oz);
            if (!g.inBounds(vx, vy, vz)) continue;
            const twist = Math.sin(t * 14 + Math.atan2(oz, ox) * 3 + seed);
            const bleached = windwardBleach && (ox < 0 || oy > r * 0.45) && twist > 0.12;
            const col = bleached
              ? JUNIPER_BARK[hash3(vx, vy, vz, seed) > 0.5 ? 4 : 3]
              : JUNIPER_BARK[clamp(Math.floor((0.35 + twist * 0.3 + oy * 0.15) * 3), 0, 2)];
            g.set(vx, vy, vz, col, 'timber');
          }
        }
      }
    }
    if (i > 0) {
      bridgeLine(g, samples[i - 1], samples[i], () => ({ color: JUNIPER_BARK[1], mat: 'timber' }));
    }
  }
  return samples;
}

// Smooth wind-packed snow drifts pooling in rock saddles and leeward hollows
function buildDriftedSnowPockets(g) {
  const drifts = [
    { cx: CX - 5, cz: CZ - 8, rx: 14, rz: 10, depth: 5.5 },
    { cx: CX + 13, cz: CZ + 10, rx: 13, rz: 10, depth: 4.8 },
    { cx: CX - 20, cz: CZ + 2, rx: 11, rz: 9, depth: 4.4 },
    { cx: CX + 25, cz: CZ - 1, rx: 10, rz: 8, depth: 3.8 },
  ];
  for (const d of drifts) {
    const rMax = Math.ceil(Math.max(d.rx, d.rz));
    for (let dz = -rMax; dz <= rMax; dz += 1) {
      for (let dx = -rMax; dx <= rMax; dx += 1) {
        const dist2 = (dx / d.rx) ** 2 + (dz / d.rz) ** 2;
        if (dist2 > 0.96) continue;
        const vx = Math.round(d.cx + dx);
        const vz = Math.round(d.cz + dz);
        if (!g.inBounds(vx, 1, vz)) continue;
        const base = surfaceY(g, vx, vz);
        // Pool only on low/moderate shelves so vibrant green pads & granite peaks stand proud
        if (base > 19) continue;
        const soft = Math.pow(1 - dist2 / 0.96, 1.3);
        const thick = Math.round(soft * d.depth);
        if (thick <= 0) continue;
        for (let k = 1; k <= thick; k += 1) {
          const vy = base + k;
          if (!g.inBounds(vx, vy, vz)) break;
          const frac = k / thick;
          g.set(vx, vy, vz, SNOW_TONES[frac > 0.72 ? 2 : frac > 0.35 ? 1 : 0], 'snow');
        }
      }
    }
  }
}

export function build(opts = {}) {
  const g = new VoxelCraftGrid(DIM_X, DIM_Y, DIM_Z, {
    voxelSizeMeters: VOXEL_SIZE,
    materialKeys: CANONICAL_MATS,
  });

  buildGraniteOutcropAndScree(g);

  // Wind-sculpted forked bleached snag rising defiantly on windward -X rock shoulder
  const snagPts = [
    [CX - 17, 11, CZ - 5],
    [CX - 22, 21, CZ - 7],
    [CX - 19, 29, CZ - 8],
    [CX - 13, 35, CZ - 9],
  ];
  const snagSamples = buildWoodyLimb(g, snagPts, 2.7, 1.1, 13, true);
  const snagTip = snagSamples[snagSamples.length - 1];
  for (let ox = -1; ox <= 1; ox += 1) {
    for (let oy = -1; oy <= 0; oy += 1) {
      g.set(Math.round(snagTip[0] + ox), Math.round(snagTip[1] + oy), Math.round(snagTip[2]), ENDGRAIN_BLEACH[0], 'endgrain');
    }
  }
  const snagFork = buildWoodyLimb(g, [[CX - 20, 25, CZ - 7], [CX - 25, 29, CZ - 2], [CX - 21, 32, CZ + 2]], 1.4, 0.75, 23, true);
  const forkTip = snagFork[snagFork.length - 1];
  g.set(Math.round(forkTip[0]), Math.round(forkTip[1]), Math.round(forkTip[2]), ENDGRAIN_BLEACH[1], 'endgrain');

  // Main prostrate krummholz juniper trunk hugging granite crest from -X to +X
  const trunkPts = [
    [CX - 17, 15, CZ - 4],
    [CX - 7, 23, CZ - 1],
    [CX + 5, 22, CZ + 3],
    [CX + 18, 19, CZ + 1],
    [CX + 29, 17, CZ - 2],
  ];
  buildWoodyLimb(g, trunkPts, 3.1, 1.2, 29, true);

  // Exposed muscular gnarled front limb curving dramatically over the +Z granite lip
  const southLimb = [
    [CX - 11, 19, CZ + 1],
    [CX - 6, 17, CZ + 11],
    [CX + 4, 16, CZ + 18],
    [CX + 17, 14, CZ + 21],
  ];
  buildWoodyLimb(g, southLimb, 2.5, 1.05, 53, true);

  // North-curving hugging limb wrapping behind main rock
  const northLimb = [
    [CX - 5, 21, CZ - 3],
    [CX + 3, 21, CZ - 14],
    [CX + 14, 17, CZ - 19],
    [CX + 24, 14, CZ - 17],
  ];
  buildWoodyLimb(g, northLimb, 2.1, 0.9, 71, true);

  // Grounded wind-clinging western low limb
  const westLimb = [
    [CX - 15, 14, CZ - 2],
    [CX - 22, 13, CZ + 8],
    [CX - 16, 12, CZ + 17],
  ];
  buildWoodyLimb(g, westLimb, 1.9, 0.85, 97, true);

  // Layered evergreen juniper needle pads cascading leeward (with breathing gap over front woody limb!)
  const pads = [
    // Upper crest hero tier
    [CX - 5, 26.8, CZ - 2, 10.2, 4.8, 8.6, 17],
    [CX + 7, 25.4, CZ + 2, 11.8, 5.2, 9.2, 29],
    [CX + 20, 21.8, CZ + 0, 11.0, 4.8, 8.6, 43],
    [CX + 30, 18.8, CZ - 2, 8.6, 3.8, 7.2, 59],
    // Front boulder cascading drape (offset slightly so muscular brown limb reads clearly!)
    [CX + 10, 18.8, CZ + 17, 9.8, 4.2, 7.8, 83],
    [CX + 21, 15.6, CZ + 19, 8.0, 3.4, 6.4, 97],
    // Rear northern leeward shelves
    [CX + 4, 22.8, CZ - 13, 9.8, 4.2, 7.8, 113],
    [CX + 16, 18.6, CZ - 18, 9.4, 4.0, 7.6, 131],
    [CX + 26, 15.6, CZ - 16, 7.2, 3.2, 6.0, 149],
    // Windward low hugging skirt
    [CX - 21, 15.2, CZ + 8, 8.4, 3.8, 7.0, 163],
    [CX - 14, 13.8, CZ + 18, 7.4, 3.2, 6.2, 179],
  ];
  for (const [px, py, pz, rx, ry, rz, seed] of pads) {
    addJuniperNeedlePad(g, px, py, pz, rx, ry, rz, seed);
  }

  // Smooth drifted snow pockets resting in granite saddles & leeward hollows
  buildDriftedSnowPockets(g);

  g.pruneFloatingVoxels({ policy: 'largest_component' });

  return finish(ITEM_ID, g, opts, {
    category: 'flora',
    subGroup: 'alpine_frost_ridge',
    dryShell: true,
    fluidContainers: [],
    fluidSources: [],
  });
}

export const entry = {
  id: ITEM_ID,
  name: 'Alpine Krummholz Juniper Mat',
  nameZh: '高山风雕偃柏雪丛',
  category: 'flora',
  subGroup: 'alpine_frost_ridge',
  voxelSizeMeters: VOXEL_SIZE,
  dryShell: true,
  fluidContainers: [],
  fluidSources: [],
  build,
};

export default entry;
