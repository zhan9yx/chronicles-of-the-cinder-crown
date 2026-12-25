import { finish, grid, strand } from '../../../../core/VoxelV3SurfaceCraft.js';

const ID = 'eco_can_volcanic_pioneer_fern_cinder';
const NAME_ZH = '熔岩隙先锋蕨草簇';
const NAME_EN = 'Volcanic Cinder Crevice Pioneer Fern Cluster';
const SUB_GROUP = 'volcanic_flora';
const VOXEL_SIZE = 0.0625;

const DIM_X = 56; // 3.50 m
const DIM_Y = 40; // 2.50 m
const DIM_Z = 56; // 3.50 m
const CX = 28;
const CZ = 28;

// Dark basalt / cinder stone palette with oxidized iron-rust accents
const BASALT_DEEP = [0x1c1c20, 0x222227, 0x28282e];
const BASALT_MID = [0x313138, 0x393941, 0x42424a];
const BASALT_RIDGE = [0x505059, 0x5c5c66, 0x676772];
const CINDER_RUST = [0x4c3028, 0x5b382f, 0x6a4135];

const ASH_COLLAR = [0x262324, 0x2f2b2d, 0x3a3537, 0x453f41];

// Vivid chartreuse, emerald, and deep forest pioneer fern palette (>= 18 distinct tones)
const FERN_DEEP = [0x184726, 0x1e562e, 0x246435];
const FERN_EMERALD = [0x2c7838, 0x34873d, 0x3f9642, 0x4ca444];
const FERN_CHARTREUSE = [0x68b53e, 0x7bc441, 0x8fd147, 0xa2dc52, 0xb5e462];
const FERN_TIP_GOLD = [0xc7eb74, 0xd4f088];

const MOSS_DEEP = [0x244f27, 0x2c5e2d];
const MOSS_BRIGHT = [0x427c32, 0x538f36, 0x66a33b, 0x79b443];

const RACHIS_TONES = [0x3b4d27, 0x495c2e, 0x58492e];

function hash3(x, y, z, seed = 313) {
  let h = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(z | 0, 2147483647) + Math.imul(seed | 0, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function pick(arr, h) {
  return arr[Math.min(arr.length - 1, Math.max(0, Math.floor(h * arr.length)))];
}

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

function paintBasalt(x, y, z, topY) {
  const h = hash3(x, y, z, 37);
  const rel = y / Math.max(1, topY);
  const seam = Math.sin(x * 0.72 + y * 0.25) * Math.cos(z * 0.68 - y * 0.2);
  if (rel > 0.78 && h > 0.35) return pick(BASALT_RIDGE, h);
  if (rel > 0.25 && rel < 0.72 && h > 0.80) return pick(CINDER_RUST, h);
  if (seam < -0.45 || rel < 0.2) return pick(BASALT_DEEP, h);
  return pick(BASALT_MID, h);
}

function paintFernLeaf(t, sideFrac, h) {
  // t = position along frond (0 base -> 1 tip), sideFrac = outward from rachis
  const s = clamp(t * 0.68 + sideFrac * 0.22 + h * 0.22, 0, 1);
  if (s < 0.24) return pick(FERN_DEEP, h);
  if (s < 0.56) return pick(FERN_EMERALD, h);
  if (s < 0.86) return pick(FERN_CHARTREUSE, h);
  return pick(FERN_TIP_GOLD, h);
}

function paintMoss(x, y, z) {
  const h = hash3(x, y, z, 83);
  return h > 0.32 ? pick(MOSS_BRIGHT, h) : pick(MOSS_DEEP, h);
}

function buildAshCollar(g) {
  for (let z = 4; z < DIM_Z - 4; z += 1) {
    for (let x = 4; x < DIM_X - 4; x += 1) {
      const dx = (x - CX) / 23.0;
      const dz = (z - CZ) / 22.0;
      const angle = Math.atan2(dz, dx);
      const wobble = 1.0 + 0.14 * Math.sin(angle * 4.0 + 0.7) + 0.08 * Math.cos(angle * 3.0 - 0.9);
      const r = Math.hypot(dx, dz) / wobble;
      if (r > 1.0) continue;

      const hVal = Math.max(0, Math.round((1.0 - r * r) * 3.2 + 0.6 * Math.sin(x * 0.25 + z * 0.22)));
      for (let y = 0; y <= hVal; y += 1) {
        g.set(x, y, z, pick(ASH_COLLAR, hash3(x, y, z, 19)), 'soil');
      }
    }
  }
}

function buildBasaltOutcrop(g) {
  // Stepped jagged basalt slabs leaving dramatic crevices near the center
  const slabs = [
    { x: 19, z: 22, rx: 9.0, ry: 11.5, rz: 8.0, skewX: 0.22, skewZ: -0.1 },
    { x: 36, z: 23, rx: 8.5, ry: 13.0, rz: 8.2, skewX: -0.18, skewZ: 0.12 },
    { x: 22, z: 36, rx: 8.0, ry: 8.2, rz: 7.0, skewX: 0.12, skewZ: -0.2 },
    { x: 37, z: 37, rx: 7.2, ry: 6.5, rz: 6.6, skewX: -0.1, skewZ: 0.1 },
    { x: 28, z: 16, rx: 6.5, ry: 9.5, rz: 5.5, skewX: 0.0, skewZ: 0.15 },
    { x: 13, z: 31, rx: 5.2, ry: 5.5, rz: 5.0, skewX: 0.2, skewZ: 0.0 },
    { x: 44, z: 29, rx: 5.4, ry: 6.0, rz: 4.8, skewX: -0.15, skewZ: 0.05 },
  ];

  for (const s of slabs) {
    const x0 = Math.max(2, Math.floor(s.x - s.rx - 3));
    const x1 = Math.min(DIM_X - 3, Math.ceil(s.x + s.rx + 3));
    const y0 = 0;
    const y1 = Math.min(DIM_Y - 12, Math.ceil(s.ry + 2));
    const z0 = Math.max(2, Math.floor(s.z - s.rz - 3));
    const z1 = Math.min(DIM_Z - 3, Math.ceil(s.z + s.rz + 3));
    for (let y = y0; y <= y1; y += 1) {
      const t = y / Math.max(1, s.ry);
      const cx = s.x + s.skewX * y;
      const cz = s.z + s.skewZ * y;
      const taper = 1.0 - t * 0.42;
      for (let z = z0; z <= z1; z += 1) {
        for (let x = x0; x <= x1; x += 1) {
          const nx = (x - cx) / Math.max(1, s.rx * taper);
          const nz = (z - cz) / Math.max(1, s.rz * taper);
          const poly = Math.max(Math.abs(nx), Math.abs(nz)) * 0.72 + Math.hypot(nx, nz) * 0.28;
          const crag = 0.18 * Math.sin(x * 0.65 - z * 0.55) + 0.12 * Math.cos(y * 0.8 + x * 0.4);
          if (poly <= 0.92 + crag && t <= 1.0 + 0.18 * Math.sin(x * 0.5 + z * 0.6)) {
            g.set(x, y, z, paintBasalt(x, y, z, s.ry), 'stone');
          }
        }
      }
    }
  }

  // Carve a crisp diagonal crevice right through the heart of the outcrop so pioneer ferns emerge vividly
  for (let y = 4; y <= 18; y += 1) {
    for (let t = -8; t <= 8; t += 1) {
      const x = Math.round(CX + t * 0.6);
      const z = Math.round(CZ + t * 0.75);
      for (let w = -1; w <= 1; w += 1) {
        g.clear(x + w, y, z);
        g.clear(x, y, z + w);
      }
    }
  }
}

function getGroundY(g, x, z) {
  const ix = clamp(Math.round(x), 0, DIM_X - 1);
  const iz = clamp(Math.round(z), 0, DIM_Z - 1);
  for (let y = DIM_Y - 1; y >= 0; y -= 1) {
    if (g.isSolid(ix, y, iz)) return y;
  }
  return 0;
}

function buildPioneerMoss(g) {
  const patches = [
    { x: 28, z: 28, r: 5.5 },
    { x: 23, z: 31, r: 4.2 },
    { x: 33, z: 27, r: 4.5 },
    { x: 28, z: 22, r: 3.8 },
    { x: 31, z: 35, r: 3.6 },
    { x: 17, z: 26, r: 3.2 },
    { x: 39, z: 33, r: 3.0 },
  ];
  for (const p of patches) {
    for (let dz = -Math.ceil(p.r); dz <= Math.ceil(p.r); dz += 1) {
      for (let dx = -Math.ceil(p.r); dx <= Math.ceil(p.r); dx += 1) {
        const d = Math.hypot(dx, dz) / p.r;
        if (d > 1.0) continue;
        const x = p.x + dx;
        const z = p.z + dz;
        const gy = getGroundY(g, x, z);
        if (gy >= 1 && hash3(x, gy, z, 97) > 0.28 + d * 0.35) {
          g.set(x, gy + 1, z, paintMoss(x, gy + 1, z), 'foliage');
          if (d < 0.45 && hash3(x, gy + 2, z, 101) > 0.55) {
            g.set(x, gy + 2, z, paintMoss(x, gy + 2, z), 'foliage');
          }
        }
      }
    }
  }
}

function buildFernFrond(g, ox, oy, oz, azimuth, length, archHeight, maxPinnaW, seed) {
  const steps = Math.max(14, Math.ceil(length * 1.4));
  const cosA = Math.cos(azimuth);
  const sinA = Math.sin(azimuth);
  const perpX = -sinA;
  const perpZ = cosA;

  let prevX = ox;
  let prevY = oy;
  let prevZ = oz;

  for (let s = 0; s <= steps; s += 1) {
    const t = s / steps;
    const dist = length * t;
    const lift = archHeight * Math.sin(t * Math.PI * 0.72) - length * 0.18 * t * t;
    const cx = Math.round(ox + cosA * dist);
    const cy = Math.round(oy + lift);
    const cz = Math.round(oz + sinA * dist);

    if (cx < 2 || cx >= DIM_X - 2 || cy < 1 || cy >= DIM_Y - 2 || cz < 2 || cz >= DIM_Z - 2) {
      continue;
    }

    // Supercover central rachis stem so every frond stays 6-connected
    const stemCol = pick(RACHIS_TONES, hash3(cx, cy, cz, seed));
    if (cx !== prevX && cy !== prevY) g.set(prevX, cy, prevZ, stemCol, 'timber');
    if (cz !== prevZ && cy !== prevY) g.set(cx, cy, prevZ, stemCol, 'timber');
    if (cx !== prevX && cz !== prevZ) g.set(cx, prevY, prevZ, stemCol, 'timber');
    g.set(cx, cy, cz, stemCol, 'timber');

    // Alternating serrated pinnae leaflets starting past the petiole base
    if (t > 0.16 && t < 0.96) {
      const envelope = Math.sin(((t - 0.12) / 0.88) * Math.PI);
      const pw = Math.max(1, Math.round(maxPinnaW * envelope));
      for (const side of [-1, 1]) {
        const stagger = (s + (side > 0 ? 1 : 0)) % 2 === 0;
        if (!stagger && pw > 2) continue;
        for (let w = 1; w <= pw; w += 1) {
          const lx = Math.round(cx + perpX * side * w + cosA * w * 0.25);
          const lz = Math.round(cz + perpZ * side * w + sinA * w * 0.25);
          const ly = cy - (w >= 3 ? 1 : 0);
          if (lx >= 1 && lx < DIM_X - 1 && ly >= 1 && ly < DIM_Y - 1 && lz >= 1 && lz < DIM_Z - 1) {
            const col = paintFernLeaf(t, w / Math.max(1, pw), hash3(lx, ly, lz, seed + 17));
            g.set(lx, ly, lz, col, 'foliage');
            // Bridge diagonal pinna step back to the rachis for solid connectivity
            if (w === 1 && ly !== cy) {
              g.set(lx, cy, lz, col, 'foliage');
            }
          }
        }
      }
    } else if (t >= 0.96) {
      g.set(cx, cy, cz, pick(FERN_TIP_GOLD, hash3(cx, cy, cz, seed)), 'foliage');
    }

    prevX = cx;
    prevY = cy;
    prevZ = cz;
  }
}

function buildFiddlehead(g, ox, oy, oz, azimuth, height, seed) {
  const cosA = Math.cos(azimuth);
  const sinA = Math.sin(azimuth);
  const pts = [];
  for (let i = 0; i <= 6; i += 1) {
    const t = i / 6;
    const x = Math.round(ox + cosA * t * 2.5);
    const y = Math.round(oy + height * t);
    const z = Math.round(oz + sinA * t * 2.5);
    pts.push([x, y, z]);
  }
  const top = pts[pts.length - 1];
  pts.push([Math.round(top[0] + cosA * 2), top[1] + 1, Math.round(top[2] + sinA * 2)]);
  pts.push([Math.round(top[0] + cosA * 2), top[1] - 1, Math.round(top[2] + sinA * 2)]);
  pts.push([Math.round(top[0] + cosA * 1), top[1] - 1, Math.round(top[2] + sinA * 1)]);
  strand(g, pts, (x, y, z) => paintFernLeaf(0.82, 0.5, hash3(x, y, z, seed)), 0, 'foliage');
}

export function build(opts = {}) {
  const g = grid(DIM_X, DIM_Y, DIM_Z, VOXEL_SIZE);

  buildAshCollar(g);
  buildBasaltOutcrop(g);

  // Anchor a solid mossy root plug inside the central crevice at ground level
  for (let y = 0; y <= 7; y += 1) {
    for (let dz = -2; dz <= 2; dz += 1) {
      for (let dx = -2; dx <= 2; dx += 1) {
        if (dx * dx + dz * dz <= 5) {
          g.set(CX + dx, y, CZ + dz, y < 4 ? pick(ASH_COLLAR, 0.5) : paintMoss(CX + dx, y, CZ + dz), y < 4 ? 'soil' : 'foliage');
        }
      }
    }
  }

  buildPioneerMoss(g);

  // Main central crevice pioneer fern rosette (tall arching fronds)
  const mainFronds = [
    { a: 0.15, len: 19, arch: 16, w: 3.4, s: 11 },
    { a: 0.92, len: 17, arch: 18, w: 3.0, s: 13 },
    { a: 1.75, len: 18, arch: 15, w: 3.2, s: 17 },
    { a: 2.55, len: 20, arch: 17, w: 3.5, s: 19 },
    { a: 3.35, len: 16, arch: 14, w: 2.9, s: 23 },
    { a: 4.18, len: 19, arch: 19, w: 3.3, s: 29 },
    { a: 5.05, len: 17, arch: 15, w: 3.1, s: 31 },
    { a: 5.72, len: 15, arch: 13, w: 2.8, s: 37 },
  ];
  for (const f of mainFronds) {
    buildFernFrond(g, CX, 7, CZ, f.a, f.len, f.arch, f.w, f.s);
  }

  // Two unfurling fiddlehead croziers at the rosette heart
  buildFiddlehead(g, CX + 1, 7, CZ - 1, 0.6, 8, 41);
  buildFiddlehead(g, CX - 1, 7, CZ + 1, 3.8, 7, 43);

  // Secondary lower crevice pioneer fern tuft emerging between front-left slabs
  const sub1Y = Math.max(2, getGroundY(g, 23, 32));
  buildFernFrond(g, 23, sub1Y, 32, 2.2, 13, 10, 2.5, 53);
  buildFernFrond(g, 23, sub1Y, 32, 3.1, 11, 9, 2.2, 59);
  buildFernFrond(g, 23, sub1Y, 32, 1.4, 12, 11, 2.4, 61);

  // Third pioneer fern tuft wedged in the rear-right basalt cleft
  const sub2Y = Math.max(2, getGroundY(g, 35, 29));
  buildFernFrond(g, 35, sub2Y, 29, 0.4, 12, 10, 2.3, 67);
  buildFernFrond(g, 35, sub2Y, 29, -0.5, 11, 9, 2.2, 71);
  buildFernFrond(g, 35, sub2Y, 29, 1.2, 10, 8, 2.0, 73);

  g.pruneFloatingVoxels({ policy: 'ground' });
  return finish(ID, g, opts, {
    category: 'flora',
    subGroup: SUB_GROUP,
    dryShell: true,
    fluidContainers: [],
    fluidSources: [],
  });
}

export const entry = {
  id: ID,
  name: NAME_EN,
  nameZh: NAME_ZH,
  category: 'flora',
  subGroup: SUB_GROUP,
  voxelSizeMeters: VOXEL_SIZE,
  dryShell: true,
  fluidContainers: [],
  fluidSources: [],
  build,
};

export default entry;
