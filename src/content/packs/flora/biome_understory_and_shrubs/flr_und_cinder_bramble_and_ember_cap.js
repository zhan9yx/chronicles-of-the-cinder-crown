/**
 * @file src/content/packs/flora/biome_understory_and_shrubs/flr_und_cinder_bramble_and_ember_cap.js
 * Sub-biome understory ground cluster (`flr_und_cinder_bramble_and_ember_cap`):
 * Gnarled soot-blackened volcanic ash-thorn brambles (~2.6m x 2.4m x 1.5m) coiling over
 * fractured dark basalt boulders, bristling with sharp hooked thorns, sparse scorched rust
 * leaves, and small recessed glowing amber cinder-cap mushrooms (`emissive_rune`)
 * (for `cinder_charred_thicket`).
 * Zero Three.js imports, zero fluid placeholders, zero non-canonical materials, grounded at y = 0.
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'flr_und_cinder_bramble_and_ember_cap';
export const entryId = ITEM_ID;

const VOXEL_SIZE = 0.03125; // 32 voxels = 1.0 m
const DIM_X = 94;
const DIM_Y = 56;
const DIM_Z = 88;
const CX = 47;
const CZ = 44;

const CANONICAL_MATS = ['stone', 'soil', 'sand', 'timber', 'endgrain', 'foliage', 'emissive_rune'];

// Fractured cool slate-charcoal basalt vs warm volcanic ash pumice
const BASALT_TONES = [0x1c1e24, 0x262931, 0x333742, 0x434754, 0x555966];
const ASH_SOIL = [0x262323, 0x322e2d, 0x3f3a38, 0x4c4643];
const PUMICE_SAND = [0x675e56, 0x786e64, 0x897f74];

// Gnarled soot-blackened bramble wood with readable cool silver-ash dorsal contrast
const CHAR_WOOD = [0x1c191b, 0x2a2528, 0x3b3538, 0x50494b];
const ASH_RIM_WOOD = [0x6a6360, 0x827a75];
const THORN_TIP = [0x8b786a, 0xa89280, 0x544740];
const ENDGRAIN_SCORCH = [0x6e4930, 0x885b3b];

// Sparse curled scorched rust-amber & ash-olive leaves clinging near cane forks
const SCORCH_LEAF = [0x543222, 0x6c3d24, 0x854925, 0x504c3b];

// Glowing amber cinder-cap mushrooms (canonical 'emissive_rune', NOT fluid 'magma')
const EMBER_GLOW = [0xd44e14, 0xf07a1d, 0xffa633, 0xffcf5e];
const CAP_CRUST = [0x2c2424, 0x3d302e, 0x4f3d36];
const STEM_ASH = [0x685d56, 0x7d7067, 0x564c46];

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

function hash2(x, z, seed = 19) {
  let h = (Math.imul(x | 0, 374761393) ^ Math.imul(z | 0, 668265263) ^ Math.imul(seed | 0, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function hash3(x, y, z, seed = 31) {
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

function buildBasaltAndAshMound(g) {
  // Compacted volcanic ash & pumice grit mound (solid y = 0..1 base)
  for (let z = 6; z < DIM_Z - 6; z += 1) {
    for (let x = 6; x < DIM_X - 6; x += 1) {
      const nx = (x - CX) / 37;
      const nz = (z - CZ) / 34;
      const ang = Math.atan2(nz, nx);
      const lobe = 1.0 + Math.sin(ang * 3 - 0.6) * 0.12 + Math.cos(ang * 5 + 0.4) * 0.08;
      const d2 = (nx * nx + nz * nz) / (lobe * lobe);
      if (d2 > 0.96) continue;
      const edge = clamp(1.0 - d2 / 0.96, 0, 1);
      const h = Math.max(0, Math.round(edge * 3.8 + Math.sin(x * 0.25 + z * 0.21) * 0.7 * edge));
      for (let y = 0; y <= h; y += 1) {
        if (y === h) {
          const drift = Math.sin(x * 0.14 - z * 0.17) * 0.45 + Math.cos(x * 0.08 + z * 0.13) * 0.35;
          const n = hash3(x, y, z, 151);
          if (drift > 0.16) {
            g.set(x, y, z, PUMICE_SAND[clamp(Math.floor((0.2 + n * 0.8) * PUMICE_SAND.length), 0, PUMICE_SAND.length - 1)], 'sand');
          } else {
            g.set(x, y, z, ASH_SOIL[Math.floor(n * ASH_SOIL.length)], 'soil');
          }
        } else {
          g.set(x, y, z, ASH_SOIL[Math.floor(hash3(x, y, z, 61) * ASH_SOIL.length)], 'soil');
        }
      }
    }
  }

  // Fractured angular dark hexagonal columnar basalt prisms rising at tilted angles
  const columns = [
    { bx: CX - 8, bz: CZ - 5, r: 8.8, h: 25, tx: -0.22, tz: -0.14, seed: 13 },
    { bx: CX + 7, bz: CZ - 8, r: 7.4, h: 20, tx: 0.26, tz: -0.18, seed: 29 },
    { bx: CX - 16, bz: CZ + 8, r: 6.8, h: 15, tx: -0.28, tz: 0.20, seed: 47 },
    { bx: CX + 14, bz: CZ + 7, r: 7.2, h: 17, tx: 0.24, tz: 0.22, seed: 67 },
    { bx: CX - 1, bz: CZ + 12, r: 5.8, h: 11, tx: 0.08, tz: 0.28, seed: 83 },
    { bx: CX + 1, bz: CZ - 16, r: 6.2, h: 14, tx: -0.10, tz: -0.26, seed: 101 },
  ];

  for (const col of columns) {
    for (let y = 0; y <= col.h; y += 1) {
      const cx = col.bx + y * col.tx;
      const cz = col.bz + y * col.tz;
      const topSlope = (col.h - y) < 4;
      const ir = Math.ceil(col.r + 1.5);
      for (let dz = -ir; dz <= ir; dz += 1) {
        for (let dx = -ir; dx <= ir; dx += 1) {
          // Sharp hexagonal basalt prism silhouette
          const ax = Math.abs(dx);
          const az = Math.abs(dz);
          const hexDist = Math.max(ax * 0.866 + az * 0.5, az);
          const jag = Math.sin(Math.atan2(dz, dx) * 3 + col.seed) * 0.45;
          if (hexDist > col.r + jag) continue;
          if (topSlope && (dx * col.tx + dz * col.tz) > col.r * 0.35 && y > col.h - 2) continue;

          const vx = Math.round(cx + dx);
          const vz = Math.round(cz + dz);
          if (!g.inBounds(vx, y, vz)) continue;
          const isEdge = hexDist > col.r + jag - 1.2;
          const isAshTop = y >= col.h - 1 && hash2(Math.floor(vx / 2), Math.floor(vz / 2), col.seed) > 0.65;
          if (isAshTop) {
            g.set(vx, y, vz, PUMICE_SAND[0], 'sand');
          } else {
            const bi = clamp(
              Math.floor((0.20 + (y / col.h) * 0.45 + (isEdge ? 0.25 : 0) + (dx > 0 ? 0.08 : -0.06)) * BASALT_TONES.length),
              0,
              BASALT_TONES.length - 1
            );
            g.set(vx, y, vz, BASALT_TONES[bi], 'stone');
          }
        }
      }
    }
  }
}

function surfaceY(g, x, z) {
  for (let y = 32; y >= 1; y -= 1) {
    if (g.isSolid(x, y, z)) return y;
  }
  return 2;
}

// Coiled ash-thorn bramble cane bristling with sharp projecting hooked thorns & sparse scorched leaves
function addAshThornCane(g, pts, r0, r1, seed, hasScorchedLeaves = true) {
  const steps = 64;
  const samples = [];
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const p = evalCatmullRom(pts, t);
    const r = r0 + (r1 - r0) * Math.pow(t, 0.85);
    samples.push([p[0], p[1], p[2], r, t]);
  }

  for (let i = 0; i < samples.length; i += 1) {
    const [cx, cy, cz, r, t] = samples[i];
    const ir = Math.ceil(r + 0.35);
    for (let ox = -ir; ox <= ir; ox += 1) {
      for (let oy = -ir; oy <= ir; oy += 1) {
        for (let oz = -ir; oz <= ir; oz += 1) {
          if (ox * ox + oy * oy + oz * oz <= r * r + 0.2) {
            const vx = Math.round(cx + ox);
            const vy = Math.max(0, Math.round(cy + oy));
            const vz = Math.round(cz + oz);
            if (!g.inBounds(vx, vy, vz)) continue;
            const ashTop = oy > r * 0.42 && hash3(vx, vy, vz, seed) > 0.38;
            const col = ashTop
              ? ASH_RIM_WOOD[hash3(vx, vy, vz, seed + 5) > 0.5 ? 1 : 0]
              : CHAR_WOOD[clamp(Math.floor((0.35 + oy * 0.2 + Math.sin(t * 20 + seed) * 0.25) * CHAR_WOOD.length), 0, CHAR_WOOD.length - 1)];
            g.set(vx, vy, vz, col, 'timber');
          }
        }
      }
    }
    if (i > 0) {
      bridgeLine(g, samples[i - 1], samples[i], () => ({ color: CHAR_WOOD[1], mat: 'timber' }));
    }

    // Crisp hooked thorns erupting alternately along the arching cane silhouette
    if (i >= 6 && i < steps - 4 && i % 6 === 0) {
      const prev = samples[i - 1];
      const next = samples[i + 1];
      let tx = next[0] - prev[0];
      let ty = next[1] - prev[1];
      let tz = next[2] - prev[2];
      const tl = Math.hypot(tx, ty, tz) || 1;
      tx /= tl; ty /= tl; tz /= tl;

      const phase = (i / 6) * 2.15 + seed;
      const sx = Math.cos(phase);
      const sy = Math.sin(phase) * 0.7 + 0.35;
      const sz = Math.sin(phase + 1.2);
      const sl = Math.hypot(sx, sy, sz) || 1;
      const len = 3.2 + (t < 0.6 ? 1.1 : 0.2);

      // Sharp backward-hooked volcanic thorn spur (bolder base for crisp silhouette)
      const mid = [
        cx + (sx / sl) * (r + len * 0.55),
        cy + (sy / sl) * (r + len * 0.55),
        cz + (sz / sl) * (r + len * 0.55),
      ];
      const tip = [
        cx + (sx / sl) * (r + len + 0.5) - tx * 1.6,
        cy + (sy / sl) * (r + len + 0.5) - ty * 1.6 + 0.6,
        cz + (sz / sl) * (r + len + 0.5) - tz * 1.6,
      ];
      bridgeLine(g, [cx, cy, cz], mid, () => ({ color: THORN_TIP[2], mat: 'timber' }));
      bridgeLine(g, [cx + tx, cy + ty, cz + tz], mid, () => ({ color: THORN_TIP[2], mat: 'timber' }));
      bridgeLine(g, mid, tip, () => ({ color: THORN_TIP[1], mat: 'timber' }));
      g.set(Math.round(tip[0]), Math.round(tip[1]), Math.round(tip[2]), THORN_TIP[0], 'endgrain');
    }

    // Sparse curled scorched rust-amber bramble leaflets near lower-mid forks
    if (hasScorchedLeaves && i > 10 && i < steps - 14 && i % 15 === 4) {
      const la = seed + i * 1.7;
      const lx = cx + Math.cos(la) * (r + 1.8);
      const ly = cy + 0.6;
      const lz = cz + Math.sin(la) * (r + 1.8);
      bridgeLine(g, [cx, cy, cz], [lx, ly, lz], () => ({ color: SCORCH_LEAF[0], mat: 'foliage' }));
      const tipL = [lx + Math.cos(la) * 2.1, ly - 0.8, lz + Math.sin(la) * 2.1];
      bridgeLine(g, [lx, ly, lz], tipL, () => ({ color: SCORCH_LEAF[i % 3 + 1], mat: 'foliage' }));
      const px = -Math.sin(la);
      const pz = Math.cos(la);
      if (g.inBounds(Math.round(lx + px), Math.round(ly), Math.round(lz + pz))) {
        g.set(Math.round(lx + px), Math.round(ly), Math.round(lz + pz), SCORCH_LEAF[2], 'foliage');
      }
      if (g.inBounds(Math.round(lx - px), Math.round(ly), Math.round(lz - pz))) {
        g.set(Math.round(lx - px), Math.round(ly), Math.round(lz - pz), SCORCH_LEAF[1], 'foliage');
      }
    }
  }

  // Snapped ember-brown endgrain tip on bramble cane
  const end = samples[samples.length - 1];
  if (g.inBounds(Math.round(end[0]), Math.round(end[1]), Math.round(end[2]))) {
    g.set(Math.round(end[0]), Math.round(end[1]), Math.round(end[2]), ENDGRAIN_SCORCH[1], 'endgrain');
  }
}

// Recessed glowing amber cinder-cap mushroom tucked into dark basalt crevices
function addEmberCapMushroom(g, ox, oz, stemH, capR, leanX, leanZ, seed) {
  const by = surfaceY(g, ox, oz);
  // Solid root anchor straight into basalt/ash
  const p0 = [ox, Math.max(1, by - 1), oz];
  const p1 = [ox + leanX * 0.45, by + stemH * 0.55, oz + leanZ * 0.45];
  const p2 = [ox + leanX, by + stemH, oz + leanZ];

  let prev = p0;
  for (let s = 1; s <= 12; s += 1) {
    const f = s / 12;
    const cur = evalCatmullRom([p0, p1, p2], f);
    bridgeLine(g, prev, cur, () => ({
      color: STEM_ASH[Math.floor((f * 0.6 + 0.2) * STEM_ASH.length) % STEM_ASH.length],
      mat: 'sand',
    }));
    if (capR >= 3.2 && f < 0.72) {
      g.set(Math.round(cur[0] + 1), Math.round(cur[1]), Math.round(cur[2]), STEM_ASH[2], 'sand');
    }
    prev = cur;
  }

  const cx = Math.round(p2[0]);
  const cy = Math.round(p2[1]);
  const cz = Math.round(p2[2]);
  const capH = Math.max(2.0, capR * 0.68);
  const ir = Math.ceil(capR + 0.5);

  for (let dy = -1; dy <= Math.ceil(capH); dy += 1) {
    const ny = dy / capH;
    for (let dz = -ir; dz <= ir; dz += 1) {
      for (let dx = -ir; dx <= ir; dx += 1) {
        const rad = Math.hypot(dx, dz) / capR;
        if (dy < 0) {
          // Recessed glowing amber underside gills
          if (rad <= 0.84) {
            const vx = cx + dx;
            const vy = cy + dy;
            const vz = cz + dz;
            if (!g.inBounds(vx, vy, vz)) continue;
            const gIdx = rad < 0.38 ? 3 : rad < 0.64 ? 2 : 1;
            g.set(vx, vy, vz, EMBER_GLOW[gIdx], 'emissive_rune');
          }
          continue;
        }
        const domeR = Math.sqrt(Math.max(0, 1 - ny * ny * 0.92));
        if (rad > domeR) continue;
        const vx = cx + dx;
        const vy = cy + dy;
        const vz = cz + dz;
        if (!g.inBounds(vx, vy, vz)) continue;

        const isOuterLip = rad > domeR * 0.78 && dy === 0;
        const fissure = Math.sin(Math.atan2(dz, dx) * 4 + seed + ny * 2.5) > 0.58 && rad > 0.32 && rad < 0.88;
        if (isOuterLip || dy === 0) {
          // Warm glowing edge rim & gills clearly legible from 3/4 angles
          g.set(vx, vy, vz, EMBER_GLOW[isOuterLip ? 1 : 2], 'emissive_rune');
        } else if (fissure) {
          g.set(vx, vy, vz, EMBER_GLOW[rad > 0.6 ? 2 : 1], 'emissive_rune');
        } else {
          const ci = clamp(Math.floor((0.2 + ny * 0.65 + (hash3(vx, vy, vz, seed) - 0.5) * 0.2) * CAP_CRUST.length), 0, CAP_CRUST.length - 1);
          g.set(vx, vy, vz, CAP_CRUST[ci], 'timber');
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

  buildBasaltAndAshMound(g);

  // Place ALL glowing amber cinder-cap mushrooms FIRST directly onto basalt/ash crevices
  // (before arching bramble canes, guaranteeing zero mushrooms perch on mid-air vines!)
  // Cluster 1: front-center sheltered hollow under the main bramble arch
  addEmberCapMushroom(g, CX + 3, CZ + 18, 7.5, 4.4, 1.8, 1.5, 11);
  addEmberCapMushroom(g, CX + 8, CZ + 20, 5.2, 3.2, 2.2, 0.8, 23);
  addEmberCapMushroom(g, CX - 2, CZ + 20, 4.2, 2.5, -1.2, 1.4, 37);

  // Cluster 2: right basalt cleft
  addEmberCapMushroom(g, CX + 22, CZ + 2, 6.8, 4.0, 1.6, -0.9, 53);
  addEmberCapMushroom(g, CX + 25, CZ - 2, 4.5, 2.8, 1.4, -1.5, 67);
  addEmberCapMushroom(g, CX + 21, CZ + 7, 3.8, 2.4, 0.8, 1.2, 79);

  // Cluster 3: left-rear shaded basalt pocket
  addEmberCapMushroom(g, CX - 20, CZ - 3, 6.6, 3.8, -1.5, -1.0, 97);
  addEmberCapMushroom(g, CX - 16, CZ - 10, 4.8, 2.9, -1.2, -1.4, 113);
  addEmberCapMushroom(g, CX - 23, CZ + 2, 3.8, 2.3, -1.4, 0.6, 127);

  // Cluster 4: back-side glowing buttons for full 360-degree richness
  addEmberCapMushroom(g, CX + 9, CZ - 19, 5.8, 3.4, 1.0, -1.5, 149);
  addEmberCapMushroom(g, CX + 4, CZ - 21, 4.0, 2.4, -0.8, -1.2, 163);

  // Coiling soot-blackened volcanic ash-thorn bramble canes arching over basalt & mushrooms
  addAshThornCane(g, [
    [CX - 26, 2, CZ - 10],
    [CX - 15, 22, CZ - 12],
    [CX - 2, 34, CZ - 4],
    [CX + 14, 30, CZ + 6],
    [CX + 27, 13, CZ + 14],
    [CX + 32, 2, CZ + 10],
  ], 2.2, 1.35, 17, true);

  addAshThornCane(g, [
    [CX - 19, 2, CZ + 22],
    [CX - 11, 20, CZ + 14],
    [CX + 2, 42, CZ + 2],
    [CX + 17, 36, CZ - 11],
    [CX + 29, 18, CZ - 16],
    [CX + 24, 3, CZ - 22],
  ], 2.1, 1.15, 37, true);

  addAshThornCane(g, [
    [CX + 25, 2, CZ + 2],
    [CX + 16, 24, CZ + 12],
    [CX - 1, 27, CZ + 18],
    [CX - 21, 19, CZ + 10],
    [CX - 29, 12, CZ - 2],
  ], 1.85, 0.95, 59, true);

  addAshThornCane(g, [
    [CX - 6, 3, CZ - 24],
    [CX - 12, 24, CZ - 14],
    [CX - 18, 39, CZ + 0],
    [CX - 9, 44, CZ + 8],
    [CX + 4, 38, CZ + 11],
  ], 1.8, 0.9, 83, false);

  addAshThornCane(g, [
    [CX + 10, 2, CZ + 24],
    [CX + 6, 18, CZ + 14],
    [CX + 11, 29, CZ - 1],
    [CX + 3, 35, CZ - 13],
    [CX - 9, 28, CZ - 19],
  ], 1.6, 0.85, 107, true);

  // Low curling basal runner canes locking the thicket across the ash mound
  addAshThornCane(g, [
    [CX - 22, 2, CZ - 2],
    [CX - 12, 11, CZ + 6],
    [CX + 1, 13, CZ + 15],
    [CX + 14, 10, CZ + 18],
  ], 1.45, 0.85, 131, false);

  addAshThornCane(g, [
    [CX + 18, 2, CZ - 4],
    [CX + 24, 13, CZ + 4],
    [CX + 20, 20, CZ + 15],
  ], 1.35, 0.8, 151, false);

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
  name: 'Cinder Bramble and Ember Cap',
  nameZh: '焦烬棘蔓与余烬菇',
  category: 'flora',
  subGroup: 'cinder_charred_thicket',
  voxelSizeMeters: VOXEL_SIZE,
  dryShell: true,
  fluidContainers: [],
  fluidSources: [],
  build,
};

export default entry;
