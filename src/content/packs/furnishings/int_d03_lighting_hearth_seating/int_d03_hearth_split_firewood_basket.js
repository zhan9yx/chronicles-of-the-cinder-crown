import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

const ID = 'int_d03_hearth_split_firewood_basket';
const PACK_ID = 'pack_furnishings_int_d03_lighting_hearth_seating';
const PITCH = 0.03125;
const MATERIAL_KEYS = Object.freeze(['thatch', 'timber', 'endgrain', 'iron']);
const MAT_PRIORITY = Object.freeze({ iron: 4, endgrain: 3, timber: 2, thatch: 1 });

function hash3(x, y, z, s = 0) {
  let h = (x * 374761393 + y * 668265263 + z * 2147483647 + s * 1274126177) | 0;
  h = ((h ^ (h >>> 13)) * 1274126177) | 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function shade(hex, k) {
  const r = Math.max(0, Math.min(255, Math.round(((hex >> 16) & 255) * k)));
  const g = Math.max(0, Math.min(255, Math.round(((hex >> 8) & 255) * k)));
  const b = Math.max(0, Math.min(255, Math.round((hex & 255) * k)));
  return (r << 16) | (g << 8) | b;
}

function mixHex(a, b, t) {
  const u = Math.max(0, Math.min(1, t));
  const ar = (a >> 16) & 255, ag = (a >> 8) & 255, ab = a & 255;
  const br = (b >> 16) & 255, bg = (b >> 8) & 255, bb = b & 255;
  const r = Math.round(ar + (br - ar) * u);
  const g = Math.round(ag + (bg - ag) * u);
  const bl = Math.round(ab + (bb - ab) * u);
  return (r << 16) | (g << 8) | bl;
}

function downsampleLod1(g0) {
  const W = Math.max(1, Math.ceil(g0.dimX / 2));
  const H = Math.max(1, Math.ceil(g0.dimY / 2));
  const D = Math.max(1, Math.ceil(g0.dimZ / 2));
  const g1 = grid(W, H, D, g0.voxelSizeMeters * 2);
  for (let y = 0; y < H; y += 1) {
    for (let z = 0; z < D; z += 1) {
      for (let x = 0; x < W; x += 1) {
        let bestPri = -1;
        let bestCol = 0;
        let bestMat = null;
        for (let dy = 0; dy < 2; dy += 1) {
          for (let dz = 0; dz < 2; dz += 1) {
            for (let dx = 0; dx < 2; dx += 1) {
              const sx = x * 2 + dx;
              const sy = y * 2 + dy;
              const sz = z * 2 + dz;
              if (sx < g0.dimX && sy < g0.dimY && sz < g0.dimZ) {
                const v = g0.get(sx, sy, sz);
                if (v !== 0) {
                  const mk = g0.materialKeys[((v >>> 24) & 0xff) - 1] || null;
                  const pri = MAT_PRIORITY[mk] || 0;
                  if (pri > bestPri) {
                    bestPri = pri;
                    bestCol = v & 0xffffff;
                    bestMat = mk;
                  }
                }
              }
            }
          }
        }
        if (bestMat) g1.set(x, y, z, bestCol, bestMat);
      }
    }
  }
  g1.pruneFloatingVoxels();
  return g1;
}

export const VOXEL_SIZE = PITCH;
export const CATEGORY = 'furnishing';

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    mounts: Object.freeze(['floor']),
    tags: Object.freeze(['furnishing', 'interior', 'floor']),
  }),
});

export const furnishingMeta = Object.freeze({
  id: ID,
  packId: PACK_ID,
  displayNameZh: '壁炉劈柴藤编木柴筐',
  displayNameEn: 'Hearth Wicker Split Firewood Basket',
  worldRole: 'storage',
  voxelPitchM: PITCH,
  dryShell: true,
  dryShellOnly: true,
  materialKeys: MATERIAL_KEYS,
  interiorPlacement: Object.freeze({
    mountType: 'floor_flat',
    wallClearanceM: 0.1,
    roomTypes: Object.freeze(['tavern', 'cottage', 'lodge']),
    cultures: Object.freeze(['universal']),
    wealthTiers: Object.freeze([1, 2]),
    roomCustomizerKind: null,
    surfaceSlots: Object.freeze(['floor_hearth_apron', 'floor_center']),
  }),
  worldTags: Object.freeze(['furnishing', 'storage', 'interior', 'hearth_accessory', 'universal', 'floor']),
});

function buildGrid() {
  const sx = 22, sy = 18, sz = 16;
  const g = grid(sx, sy, sz, PITCH);
  const cx = 10.5;
  const cz = 7.5;

  const setWicker = (x, y, z, baseHex, seed = 1) => {
    const weave = ((x + z) % 2 === 0 ? 0.92 : 1.07) * (y % 2 === 0 ? 0.96 : 1.05);
    const n = 0.93 + hash3(x, y, z, seed) * 0.14;
    g.set(x, y, z, shade(baseHex, weave * n), 'thatch');
  };

  const setIron = (x, y, z, baseHex = 0x3b4046) => {
    const n = 0.9 + hash3(x, y, z, 11) * 0.2;
    g.set(x, y, z, shade(baseHex, n), 'iron');
  };

  // Solid woven wicker cradle base resting flat at y=0..1
  for (let y = 0; y <= 1; y += 1) {
    for (let z = 1; z < sz - 1; z += 1) {
      for (let x = 2; x < sx - 2; x += 1) {
        const dx = (x - cx) / 8.5;
        const dz = (z - cz) / 6.2;
        const r = Math.hypot(dx, dz);
        if (r <= 0.94 + y * 0.08) {
          const isRim = r > 0.72;
          const col = y === 0 ? 0x5c4327 : (isRim ? 0x8f6b3e : 0x765630);
          setWicker(x, y, z, col, 2 + y);
        }
      }
    }
  }

  // Open-ribbed cradle sidewalls (y=2..9) flaring outward along X
  for (let y = 2; y <= 9; y += 1) {
    const t = (y - 2) / 7;
    const rx = 8.4 + t * 1.9;
    const rz = 5.8 + t * 1.4;
    const rimIron = y === 8 || y === 5;
    for (let z = 0; z < sz; z += 1) {
      for (let x = 0; x < sx; x += 1) {
        const dx = (x - cx) / rx;
        const dz = (z - cz) / rz;
        const r = Math.hypot(dx, dz);
        if (r >= 0.82 && r <= 1.02) {
          const ang = Math.atan2(dz, dx);
          // U-shaped dip along front & back edges for classic cradle silhouette
          const dip = Math.abs(Math.sin(ang));
          if (y === 9 && dip > 0.65) continue;
          const isRib = Math.abs(Math.sin(ang * 6)) > 0.82;
          const isHorizontalBand = y === 2 || y === 5 || y === 8 || (y === 9 && dip <= 0.65);
          if (isRib || isHorizontalBand) {
            if (rimIron && (Math.abs(Math.cos(ang * 2)) > 0.88 || y === 8)) {
              setIron(x, y, z, y === 8 ? 0x454b52 : 0x33373c);
            } else {
              const col = y >= 7 ? 0x9c7644 : mixHex(0x6e4f2b, 0x8b673b, t);
              setWicker(x, y, z, col, 5 + y);
            }
          }
        }
      }
    }
  }

  // Iron rim corner clasps & rivets linking lower bands to top rim
  const claspXs = [2, 19];
  for (const x of claspXs) {
    for (let y = 2; y <= 8; y += 1) {
      for (let z = 6; z <= 9; z += 1) {
        if (Math.abs(z - cz) <= 1.6) {
          setIron(x, y, z, y % 3 === 0 ? 0x5c646d : 0x3b4046);
        }
      }
    }
  }

  // Arched twisted wicker carry handle spanning across X (y=8..16)
  let prevHx = null;
  let prevHy = null;
  for (let i = 0; i <= 48; i += 1) {
    const u = i / 48;
    const ang = Math.PI * (1 - u);
    const fx = cx + Math.cos(ang) * 9.5;
    const fy = 8.2 + Math.sin(ang) * 7.6;
    const twist = Math.sin(u * Math.PI * 10) * 0.5;
    const x = Math.round(fx);
    const y = Math.round(fy);
    const col = (i % 3 === 0) ? 0x73522b : ((i % 3 === 1) ? 0x9b7442 : 0xb28a53);
    if (prevHx !== null && prevHx !== x && prevHy !== y) {
      setWicker(prevHx, y, Math.round(cz), col, 30);
    }
    if (x >= 0 && x < sx && y >= 0 && y < sy) {
      setWicker(x, y, Math.round(cz), col, 30);
      if (i % 2 === 0) {
        const zt = Math.round(cz + (twist >= 0 ? 1 : -1));
        if (zt >= 0 && zt < sz) setWicker(x, y, zt, col, 31);
      }
    }
    prevHx = x;
    prevHy = y;
  }
  // Iron handle ferrule wraps at left & right attachment points
  for (const hx of [1, 20]) {
    for (let dy = 7; dy <= 9; dy += 1) {
      for (let dz = 6; dz <= 9; dz += 1) {
        if (Math.abs(dz - cz) <= 1.2) setIron(hx, dy, dz, 0x4c525a);
      }
    }
  }

  // 6 stacked split firewood logs lying along X (oak & pale birch bark) with cut endgrain faces
  const logs = [
    { y0: 2, z0: 4.3, r: 1.75, x0: 2, x1: 19, birch: false },
    { y0: 2, z0: 7.5, r: 1.85, x0: 3, x1: 19, birch: true },
    { y0: 2, z0: 10.7, r: 1.75, x0: 2, x1: 18, birch: false },
    { y0: 5, z0: 5.8, r: 1.7, x0: 3, x1: 18, birch: true },
    { y0: 5, z0: 9.2, r: 1.75, x0: 2, x1: 19, birch: false },
    { y0: 8, z0: 7.5, r: 1.7, x0: 4, x1: 18, birch: false },
  ];

  for (let li = 0; li < logs.length; li += 1) {
    const log = logs[li];
    for (let x = log.x0; x <= log.x1; x += 1) {
      const isEnd = x === log.x0 || x === log.x1;
      for (let y = Math.floor(log.y0 - 0.5); y <= Math.ceil(log.y0 + log.r + 1); y += 1) {
        for (let z = Math.floor(log.z0 - log.r - 1); z <= Math.ceil(log.z0 + log.r + 1); z += 1) {
          if (x < 0 || x >= sx || y < 1 || y >= sy || z < 0 || z >= sz) continue;
          const dy = y - (log.y0 + log.r * 0.55);
          const dz = z - log.z0;
          const d = Math.hypot(dy, dz);
          // Split half/wedge cross-section flattened slightly on underside
          if (d <= log.r && dy >= -log.r * 0.72) {
            if (isEnd) {
              const ring = d / log.r;
              const base = ring < 0.35 ? 0xb58d5c : (ring < 0.72 ? 0xd2ad7c : 0xe0be8d);
              const n = 0.92 + hash3(x, y, z, 50 + li) * 0.16;
              g.set(x, y, z, shade(base, n), 'endgrain');
            } else if (dy < -log.r * 0.52) {
              // Split inner heartwood face visible on flat side
              const base = 0xc9a06b;
              const n = 0.92 + hash3(x, y, z, 70 + li) * 0.16;
              g.set(x, y, z, shade(base, n), 'endgrain');
            } else if (log.birch) {
              const stripe = hash3(x, y, 3, 90 + li) > 0.74;
              const base = stripe ? 0x5c5347 : (hash3(x, y, z, 91 + li) > 0.5 ? 0xd4cbc0 : 0xc0b5a5);
              g.set(x, y, z, shade(base, 0.94 + hash3(x, y, z, 95) * 0.12), 'timber');
            } else {
              const bark = hash3(Math.floor(x / 2), y, z, 110 + li);
              const base = bark > 0.65 ? 0x4b3523 : (bark > 0.3 ? 0x5e422b : 0x6f4e33);
              g.set(x, y, z, shade(base, 0.9 + hash3(x, y, z, 112) * 0.2), 'timber');
            }
          }
        }
      }
    }
  }

  // Ensure bottom row support so everything stays 6-connected at y=0
  g.pruneFloatingVoxels();
  return g;
}

export function build(idOrOpts = ID, maybeOpts = {}, maybeCtx = {}) {
  const id = typeof idOrOpts === 'string' ? idOrOpts : ID;
  const opts = typeof idOrOpts === 'string' ? (maybeOpts || {}) : (idOrOpts || {});
  const ctx = typeof idOrOpts === 'string' ? (maybeCtx || opts) : (maybeOpts || opts);
  const lodLevel = opts?.lodLevel ?? opts?.lod ?? ctx?.lodLevel ?? 0;
  const g0 = buildGrid();
  const g = lodLevel >= 1 ? downsampleLod1(g0) : g0;
  if (typeof opts?.inspectGrid === 'function') opts.inspectGrid(g);
  if (typeof ctx?.inspectGrid === 'function' && ctx.inspectGrid !== opts?.inspectGrid) ctx.inspectGrid(g);
  const handle = finish(id, g, { ...opts, lodLevel: 0, lod: 0 }, {
    category: CATEGORY,
    voxelSizeMeters: g.voxelSizeMeters,
    materialKeys: MATERIAL_KEYS,
    atomicSpec,
    furnishingMeta,
  });
  return { ...handle, grid: g, furnishingMeta };
}

export const buildVisual = build;
export const createInstance = build;

export const entry = Object.freeze({
  ...furnishingMeta,
  atomicSpec,
  furnishingMeta,
  build,
  buildVisual,
  createInstance,
});

export const ASSET_ENTRY = entry;
export const ENTRIES = Object.freeze([entry]);
export default entry;
