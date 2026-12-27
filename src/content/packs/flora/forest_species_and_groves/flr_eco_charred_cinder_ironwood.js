/**
 * @file src/content/packs/flora/forest_species_and_groves/flr_eco_charred_cinder_ironwood.js
 * Signature ecological tree species (`flr_eco_charred_cinder_ironwood`):
 * Petrified volcanic deadwood monolith tree (~5.6m x 5.2m x 8.2m tall) with split
 * charcoal-black fluted trunk, dramatic reaching skeletal forked dead-branches,
 * subtle glowing molten-amber resin fissures deep inside a hollow knot, and volcanic
 * ash-crusted roots over fractured basalt (for `cinder_charred_thicket`).
 * Zero Three.js imports, zero fluid placeholders, zero non-canonical materials, grounded at y = 0.
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'flr_eco_charred_cinder_ironwood';
export const entryId = ITEM_ID;

const VOXEL_SIZE = 0.0625; // 16 voxels = 1.0 m
const DIM_X = 102;
const DIM_Y = 138;
const DIM_Z = 100;
const CX = 51;
const CZ = 50;

const CANONICAL_MATS = ['timber', 'endgrain', 'stone', 'soil', 'sand', 'emissive_rune'];

// Charcoal-black petrified ironwood bark with cool silver-ash rim contrast
const CHAR_DEEP = [0x151416, 0x1e1c1f, 0x282528, 0x332f32];
const CHAR_SLATE = [0x423e40, 0x524c4e, 0x625c5c];
const ASH_CRUST = [0x6e6865, 0x807974, 0x948c84];
const ENDGRAIN_SCORCH = [0x503627, 0x68452e, 0x3d281c];

// Subtle glowing molten-amber resin tones (strictly canonical 'emissive_rune', NOT fluid 'magma')
const RESIN_GLOW = [0xd95614, 0xf27d1c, 0xffa630, 0xffcc5a];

const BASALT_TONES = [0x1f2126, 0x2a2d34, 0x363942, 0x454952];
const ASH_SOIL = [0x2a2726, 0x363230, 0x433e3c, 0x504a47];
const PUMICE_SAND = [0x6d645b, 0x7f756a, 0x91867a];

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

function hash2(x, z, seed = 29) {
  let h = (Math.imul(x | 0, 374761393) ^ Math.imul(z | 0, 668265263) ^ Math.imul(seed | 0, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function hash3(x, y, z, seed = 37) {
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

// Coherent ash-dusted fluted obsidian-charcoal bark for crisp readable 3D lighting
function charredBarkSample(x, y, z, cx, cz, topFactor = 0, isRoot = false) {
  const theta = Math.atan2(z - cz, x - cx);
  const flute = Math.cos(theta * 8.0 + y * 0.14);
  const charCheck = Math.sin(y * 0.55 + theta * 2.0);
  const band = hash2(Math.floor((x + z) / 2), Math.floor(y / 3), 223);

  if ((isRoot && topFactor > 0.25 && band > 0.32) || (topFactor > 0.45 && band > 0.38)) {
    return {
      color: ASH_CRUST[clamp(Math.floor(band * ASH_CRUST.length), 0, ASH_CRUST.length - 1)],
      mat: 'timber',
    };
  }
  if (flute > 0.18 && charCheck > -0.35) {
    return {
      color: CHAR_SLATE[clamp(Math.floor((0.42 + flute * 0.32 + (band - 0.5) * 0.25) * 3), 0, 2)],
      mat: 'timber',
    };
  }
  return {
    color: CHAR_DEEP[clamp(Math.floor((0.38 + flute * 0.28 + charCheck * 0.14 + (band - 0.5) * 0.2) * 4), 0, 3)],
    mat: 'timber',
  };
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
    const s = sampleFn(x, y, z);
    if (g.inBounds(x, y, z)) g.set(x, y, z, s.color, s.mat);
  }
}

function drawFlutedLimb(g, pts, r0, r1, opts = {}) {
  const steps = opts.steps ?? 34;
  const fluteAmp = opts.fluteAmp ?? 0;
  const fluteFreq = opts.fluteFreq ?? 8;
  const isRoot = opts.isRoot ?? false;
  const samples = [];

  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const p = evalCatmullRom(pts, t);
    const r = r0 + (r1 - r0) * Math.pow(t, opts.taperPow ?? 0.9);
    samples.push([p[0], p[1], p[2], r, t]);
  }
  for (let i = 0; i < samples.length; i += 1) {
    const [cx, cy, cz, r, t] = samples[i];
    if (r <= 0.62) {
      const ix = Math.round(cx);
      const iy = Math.round(cy);
      const iz = Math.round(cz);
      const s = charredBarkSample(ix, iy, iz, cx, cz, 0.56, isRoot);
      if (g.inBounds(ix, iy, iz)) g.set(ix, iy, iz, s.color, s.mat);
    } else {
      const ir = Math.ceil(r + fluteAmp + 0.45);
      for (let dy = -ir; dy <= ir; dy += 1) {
        for (let dz = -ir; dz <= ir; dz += 1) {
          for (let dx = -ir; dx <= ir; dx += 1) {
            const ang = Math.atan2(dz, dx);
            const flute = fluteAmp > 0 ? Math.cos(ang * fluteFreq + cy * 0.14) * fluteAmp * (1 - t * 0.42) : 0;
            if (Math.hypot(dx, dy, dz) <= r + flute + 0.22) {
              const ix = Math.round(cx + dx);
              const iy = Math.round(cy + dy);
              const iz = Math.round(cz + dz);
              if (g.inBounds(ix, iy, iz) && iy >= 0) {
                const topFactor = dy / Math.max(1, r);
                const s = charredBarkSample(ix, iy, iz, cx, cz, topFactor, isRoot);
                g.set(ix, iy, iz, s.color, s.mat);
              }
            }
          }
        }
      }
    }
    if (i > 0) {
      const prev = samples[i - 1];
      bridgeLine(g, prev, [cx, cy, cz], (x, y, z) => charredBarkSample(x, y, z, cx, cz, 0.50, isRoot));
    }
  }
  return samples;
}

function buildVolcanicAshMound(g) {
  for (let z = 14; z < DIM_Z - 14; z += 1) {
    for (let x = 14; x < DIM_X - 14; x += 1) {
      const nx = (x - CX) / 32;
      const nz = (z - CZ) / 31;
      const ang = Math.atan2(nz, nx);
      const lobe = 1.0 + Math.sin(ang * 4 + 0.7) * 0.14 + Math.cos(ang * 7 - 0.5) * 0.08;
      const radial = (nx * nx + nz * nz) / (lobe * lobe);
      if (radial > 0.96) continue;
      const edge = clamp(1 - radial / 0.96, 0, 1);
      const bump = Math.sin(x * 0.26 - z * 0.22) * 1.1;
      const h = Math.max(0, Math.round(edge * 6.5 + bump * edge));

      for (let y = 0; y <= Math.min(9, h); y += 1) {
        const patch = hash2(Math.floor(x / 3), Math.floor(z / 3), 331);
        if (y === h) {
          if (patch > 0.68) {
            g.set(x, y, z, PUMICE_SAND[Math.floor(patch * 19) % PUMICE_SAND.length], 'sand');
          } else if (patch > 0.34) {
            g.set(x, y, z, ASH_SOIL[Math.floor(patch * 17) % ASH_SOIL.length], 'soil');
          } else {
            g.set(x, y, z, BASALT_TONES[clamp(Math.floor(y * 0.45 + patch * 2), 0, 3)], 'stone');
          }
        } else {
          g.set(x, y, z, BASALT_TONES[Math.floor(patch * 3)], 'stone');
        }
      }
    }
  }

  // Stepped hexagonal volcanic basalt column outcrops erupting through the ash
  const slabs = [
    [CX - 17, 3, CZ + 9, 5.6, 5.0, 4.8],
    [CX + 18, 3, CZ - 10, 5.2, 4.5, 4.4],
    [CX + 12, 2, CZ + 16, 4.6, 3.8, 4.2],
    [CX - 12, 2, CZ - 15, 4.8, 4.2, 4.2],
    [CX - 2, 2, CZ - 20, 4.0, 3.2, 3.6],
  ];
  for (let i = 0; i < slabs.length; i += 1) {
    const [rx, ry, rz, sx, sy, sz] = slabs[i];
    for (let dy = -Math.ceil(sy); dy <= Math.ceil(sy); dy += 1) {
      for (let dz = -Math.ceil(sz); dz <= Math.ceil(sz); dz += 1) {
        for (let dx = -Math.ceil(sx); dx <= Math.ceil(sx); dx += 1) {
          const ax = Math.abs(dx / sx);
          const az = Math.abs(dz / sz);
          const hex = Math.max(ax * 0.866 + az * 0.5, az);
          if (hex <= 0.96 && Math.abs(dy / sy) <= 0.96) {
            const x = Math.round(rx + dx);
            const y = Math.max(0, Math.round(ry + dy));
            const z = Math.round(rz + dz);
            if (!g.inBounds(x, y, z)) continue;
            if (dy >= Math.floor(sy * 0.72) && hash2(Math.floor(x / 2), Math.floor(z / 2), 401 + i) > 0.42) {
              g.set(x, y, z, PUMICE_SAND[i % PUMICE_SAND.length], 'sand');
            } else {
              const ti = clamp(Math.floor(((dy + sy) / (sy * 2)) * 4), 0, 3);
              g.set(x, y, z, BASALT_TONES[ti], 'stone');
            }
          }
        }
      }
    }
  }
}

function addSkeletalBough(g, anchor, pts, r0, forks, seed) {
  const fullPts = [[anchor[0], anchor[1], anchor[2]], ...pts];
  const primarySamples = drawFlutedLimb(g, fullPts, r0, 0.55, { steps: 28, fluteAmp: r0 * 0.14, fluteFreq: 5 });

  for (let i = 0; i < forks.length; i += 1) {
    const f = forks[i];
    const sIdx = clamp(Math.round(f.at * (primarySamples.length - 1)), 4, primarySamples.length - 2);
    const base = primarySamples[sIdx];
    const fPts = [
      [base[0], base[1], base[2]],
      [base[0] + f.dx * 0.55, base[1] + f.dy * 0.52 - 1.2, base[2] + f.dz * 0.55],
      [base[0] + f.dx, base[1] + f.dy, base[2] + f.dz],
    ];
    const fSamples = drawFlutedLimb(g, fPts, Math.max(0.9, base[3] * 0.74), 0.48, { steps: 18 });

    if (f.twig) {
      const tStart = fSamples[Math.floor(fSamples.length * 0.55)];
      const tPts = [
        [tStart[0], tStart[1], tStart[2]],
        [tStart[0] + f.twig[0] * 0.55, tStart[1] + f.twig[1] * 0.75, tStart[2] + f.twig[2] * 0.55],
        [tStart[0] + f.twig[0], tStart[1] + f.twig[1], tStart[2] + f.twig[2]],
      ];
      drawFlutedLimb(g, tPts, 0.65, 0.44, { steps: 12 });
    }
    if (hash2(i, seed, 59) > 0.45) {
      const end = fPts[2].map(Math.round);
      if (g.inBounds(end[0], end[1], end[2])) {
        g.set(end[0], end[1], end[2], ENDGRAIN_SCORCH[0], 'endgrain');
      }
    }
  }
}

export function build(opts = {}) {
  const g = new VoxelCraftGrid(DIM_X, DIM_Y, DIM_Z, {
    voxelSizeMeters: VOXEL_SIZE,
    materialKeys: CANONICAL_MATS,
  });

  buildVolcanicAshMound(g);

  // 1. Seven volcanic ash-crusted claw roots gripping basalt slabs down to y = 0
  const rootAngles = [0.15, 1.05, 1.92, 2.75, 3.62, 4.55, 5.42];
  for (let i = 0; i < rootAngles.length; i += 1) {
    const a = rootAngles[i];
    const reach = 26 + (i % 3) * 4;
    const pts = [
      [CX + Math.cos(a) * 3, 19, CZ + Math.sin(a) * 3],
      [CX + Math.cos(a + 0.1) * 11, 13, CZ + Math.sin(a + 0.1) * 11],
      [CX + Math.cos(a - 0.08) * (reach * 0.72), 6, CZ + Math.sin(a - 0.08) * (reach * 0.72)],
      [CX + Math.cos(a) * reach, 0, CZ + Math.sin(a) * reach],
    ];
    drawFlutedLimb(g, pts, 3.2, 1.0, { steps: 24, fluteAmp: 0.42, fluteFreq: 5, isRoot: true });
  }

  // 2. Monumental fluted charcoal-black trunk splitting into twin jagged monolith forks (~8.2m tall!)
  const baseTrunkPts = [
    [CX, 0, CZ],
    [CX - 1, 18, CZ + 1],
    [CX + 1, 36, CZ - 1],
    [CX + 2, 52, CZ],
  ];
  drawFlutedLimb(g, baseTrunkPts, 6.8, 5.0, { steps: 42, fluteAmp: 1.25, fluteFreq: 8 });

  const spireA = drawFlutedLimb(
    g,
    [[CX, 50, CZ - 2], [CX - 5, 74, CZ - 5], [CX - 2, 98, CZ - 2], [CX + 3, 116, CZ - 6], [CX + 5, 126, CZ - 7]],
    4.0,
    0.85,
    { steps: 46, fluteAmp: 0.9, fluteFreq: 6 }
  );

  const spireB = drawFlutedLimb(
    g,
    [[CX + 4, 50, CZ + 2], [CX + 12, 70, CZ + 7], [CX + 17, 90, CZ + 10], [CX + 20, 104, CZ + 12]],
    3.5,
    0.72,
    { steps: 36, fluteAmp: 0.72, fluteFreq: 6 }
  );

  // 3. Recessed hollow knot cavity (+Z front face) with subtle glowing molten-amber resin fissures
  const kCenterX = CX + 1;
  const kCenterY = 33;
  const kFrontZ = CZ + 6;
  for (let dy = -10; dy <= 11; dy += 1) {
    const tY = dy / 11;
    const halfW = Math.round(3.8 * (1 - tY * tY * 0.62));
    for (let dx = -halfW; dx <= halfW; dx += 1) {
      const x = kCenterX + dx;
      const y = kCenterY + dy;
      const depth = Math.abs(dx) <= 1 ? 5 : 3;
      for (let d = 0; d < depth; d += 1) {
        g.clear(x, y, kFrontZ - d);
      }
      if (Math.abs(dx) === halfW || Math.abs(dy) >= 9) {
        if (g.inBounds(x, y, kFrontZ)) {
          g.set(x, y, kFrontZ, ENDGRAIN_SCORCH[(Math.abs(dx) + Math.abs(dy)) % ENDGRAIN_SCORCH.length], 'endgrain');
        }
      }
      const backZ = kFrontZ - depth;
      if (g.inBounds(x, y, backZ)) {
        const fissureWave = Math.sin(dy * 0.45) * 0.9;
        if (Math.abs(dx - fissureWave) <= 0.85 && dy >= -7 && dy <= 8) {
          const core = Math.abs(dx - fissureWave) < 0.35 && dy > -3 && dy < 4 ? 3 : 2;
          g.set(x, y, backZ, RESIN_GLOW[dy > 4 || dy < -4 ? 1 : core], 'emissive_rune');
        } else {
          g.set(x, y, backZ, ENDGRAIN_SCORCH[2], 'endgrain');
        }
      }
    }
  }
  // Hairline amber resin crack climbing into the monolith bifurcation
  for (let y = 44; y <= 55; y += 1) {
    const rx = kCenterX + Math.round(Math.sin(y * 0.48) * 0.8);
    if (g.inBounds(rx, y, kFrontZ - 1)) {
      g.set(rx, y, kFrontZ - 1, RESIN_GLOW[y % 3 === 0 ? 0 : 1], 'emissive_rune');
    }
  }
  // Subtle lower glowing ember seep tucked inside root-split crevice on +X flank
  for (let y = 14; y <= 21; y += 1) {
    const rz = CZ + Math.round(Math.cos(y * 0.6) * 0.7);
    if (g.inBounds(CX + 5, y, rz)) {
      g.set(CX + 5, y, rz, RESIN_GLOW[y % 2 === 0 ? 0 : 2], 'emissive_rune');
    }
  }

  // Sparse burnt shelf conks along shaded side bark
  for (const [cy, dx, dz, rad] of [[19, -6, 1, 2.3], [23, -7, 0, 1.9], [41, 6, -2, 2.1]]) {
    for (let ox = -Math.ceil(rad); ox <= Math.ceil(rad); ox += 1) {
      for (let oz = -Math.ceil(rad); oz <= Math.ceil(rad); oz += 1) {
        if (Math.hypot(ox, oz) <= rad) {
          const x = CX + dx + ox;
          const z = CZ + dz + oz;
          if (g.inBounds(x, cy, z)) g.set(x, cy, z, ENDGRAIN_SCORCH[Math.abs(ox + oz) % 3], 'endgrain');
        }
      }
    }
    bridgeLine(g, [CX, cy, CZ], [CX + dx, cy, CZ + dz], () => ({ color: CHAR_DEEP[1], mat: 'timber' }));
  }

  // 4. Broad 360-degree reaching skeletal forked dead-branches (~5.6m x 5.2m x 8.2m!)
  addSkeletalBough(
    g,
    spireA[Math.floor(spireA.length * 0.16)],
    [[CX - 18, 68, CZ - 16], [CX - 34, 80, CZ - 26], [CX - 42, 90, CZ - 30]],
    2.4,
    [
      { at: 0.42, dx: -8, dy: 18, dz: 16, twig: [-6, 11, 10] },
      { at: 0.68, dx: -7, dy: 13, dz: -12, twig: [3, 9, -8] },
    ],
    11
  );
  addSkeletalBough(
    g,
    spireA[Math.floor(spireA.length * 0.44)],
    [[CX - 17, 92, CZ + 18], [CX - 30, 106, CZ + 30], [CX - 35, 116, CZ + 36]],
    2.0,
    [
      { at: 0.48, dx: 9, dy: 15, dz: 11, twig: [5, 9, 6] },
      { at: 0.72, dx: -11, dy: 11, dz: -7 },
    ],
    23
  );
  addSkeletalBough(
    g,
    spireA[Math.floor(spireA.length * 0.66)],
    [[CX + 12, 108, CZ - 18], [CX + 23, 119, CZ - 30], [CX + 27, 126, CZ - 36]],
    1.65,
    [
      { at: 0.50, dx: 11, dy: 8, dz: -4, twig: [6, 8, 4] },
      { at: 0.74, dx: -7, dy: 10, dz: -8 },
    ],
    37
  );
  addSkeletalBough(
    g,
    spireA[Math.floor(spireA.length * 0.80)],
    [[CX - 9, 119, CZ - 15], [CX - 16, 128, CZ - 24]],
    1.2,
    [{ at: 0.52, dx: -8, dy: 6, dz: 6 }],
    53
  );

  // Secondary monolith fork reaching broadly across +X/+Z
  addSkeletalBough(
    g,
    spireB[Math.floor(spireB.length * 0.24)],
    [[CX + 26, 72, CZ + 16], [CX + 39, 82, CZ + 25], [CX + 44, 93, CZ + 28]],
    2.1,
    [
      { at: 0.46, dx: 8, dy: 16, dz: -13, twig: [4, 10, -8] },
      { at: 0.72, dx: 5, dy: 12, dz: 12, twig: [2, 8, 6] },
    ],
    67
  );
  addSkeletalBough(
    g,
    spireB[Math.floor(spireB.length * 0.58)],
    [[CX + 25, 95, CZ - 12], [CX + 35, 108, CZ - 20], [CX + 39, 117, CZ - 22]],
    1.6,
    [
      { at: 0.50, dx: 8, dy: 11, dz: 10 },
      { at: 0.74, dx: -5, dy: 10, dz: -7 },
    ],
    83
  );
  addSkeletalBough(
    g,
    spireB[Math.floor(spireB.length * 0.80)],
    [[CX + 23, 110, CZ + 20], [CX + 28, 120, CZ + 30]],
    1.15,
    [{ at: 0.50, dx: -6, dy: 9, dz: 8 }],
    97
  );

  // Low gnarled broken stub projecting out-back (-Z) for rich 360 silhouette
  addSkeletalBough(
    g,
    [CX - 1, 44, CZ - 2],
    [[CX - 4, 49, CZ - 18], [CX - 9, 58, CZ - 31]],
    1.95,
    [{ at: 0.54, dx: -10, dy: 8, dz: -7 }],
    109
  );

  g.pruneFloatingVoxels({ policy: 'largest_component' });

  return finish(ITEM_ID, g, opts, {
    category: 'flora',
    subGroup: 'cinder_charred_thicket',
    dryShell: true,
    fluidContainers: [],
    fluidSources: [],
  });
}

export const entry = {
  id: ITEM_ID,
  name: 'Charred Cinder Ironwood',
  nameZh: '焦烬熔脉铁木枯树',
  category: 'flora',
  subGroup: 'cinder_charred_thicket',
  voxelSizeMeters: VOXEL_SIZE,
  dryShell: true,
  fluidContainers: [],
  fluidSources: [],
  build,
};

export default entry;
