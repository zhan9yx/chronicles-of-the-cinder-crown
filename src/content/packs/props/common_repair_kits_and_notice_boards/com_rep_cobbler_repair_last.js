import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'com_rep_cobbler_repair_last';
export const VOXEL_SIZE = 0.03125;
export const CATEGORY = 'prop';
export const DISPLAY_NAME_EN = 'Iron Shoe-Last & Awl Repair Stand';
export const DISPLAY_NAME_ZH = '铁鞋楦修靴架';

const MATERIAL_KEYS = Object.freeze(['timber', 'endgrain', 'iron', 'fur', 'brass']);
const WORLD_TAGS = Object.freeze(['prop', 'common_everyday', 'repair_kit', 'cobbler', 'shoe_last']);

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    mounts: Object.freeze(['surface']),
    tags: WORLD_TAGS,
  }),
});

export const furnishingMeta = Object.freeze({
  category: CATEGORY,
  subKind: 'repair_kit',
  standardId: 'prop.medium',
});

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

function hash3(x, y, z, seed = 101) {
  let h = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(z | 0, 2147483647) + Math.imul(seed | 0, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function mixHex(a, b, t) {
  const k = clamp(t, 0, 1);
  const ar = (a >> 16) & 255, ag = (a >> 8) & 255, ab = a & 255;
  const br = (b >> 16) & 255, bg = (b >> 8) & 255, bb = b & 255;
  return (Math.round(ar + (br - ar) * k) << 16) | (Math.round(ag + (bg - ag) * k) << 8) | Math.round(ab + (bb - ab) * k);
}

function createCleanGrid(w, h, d, vs) {
  const g = grid(w, h, d, vs);
  g.materialKeys = [MATERIAL_KEYS[0]];
  g._matIndexByKey = new Map([[MATERIAL_KEYS[0], 1]]);
  return g;
}

function groundToZero(g) {
  const { dimX, dimY, dimZ, cells, _strideY, _strideZ } = g;
  let minY = dimY;
  for (let y = 0; y < dimY; y++) {
    for (let z = 0; z < dimZ; z++) {
      for (let x = 0; x < dimX; x++) {
        if (cells[x + y * _strideY + z * _strideZ] >>> 24) {
          minY = y;
          y = dimY; z = dimZ; break;
        }
      }
    }
  }
  if (minY === 0 || minY === dimY) return g;
  const out = createCleanGrid(dimX, dimY - minY, dimZ, g.voxelSizeMeters);
  for (let y = minY; y < dimY; y++) {
    for (let z = 0; z < dimZ; z++) {
      for (let x = 0; x < dimX; x++) {
        const c = cells[x + y * _strideY + z * _strideZ];
        const mid = c >>> 24;
        if (!mid) continue;
        out.set(x, y - minY, z, c & 0xffffff, g.materialKeys[mid - 1]);
      }
    }
  }
  return out;
}

function downsampleLod1(src, newVoxelSize) {
  const { dimX, dimY, dimZ, cells, _strideY, _strideZ } = src;
  const nx = Math.max(1, Math.ceil(dimX / 2));
  const ny = Math.max(1, Math.ceil(dimY / 2));
  const nz = Math.max(1, Math.ceil(dimZ / 2));
  const out = createCleanGrid(nx, ny, nz, newVoxelSize);
  for (let y = 0; y < ny; y++) {
    for (let z = 0; z < nz; z++) {
      for (let x = 0; x < nx; x++) {
        let best = 0;
        let bestMat = null;
        for (let dy = 0; dy < 2; dy++) {
          for (let dz = 0; dz < 2; dz++) {
            for (let dx = 0; dx < 2; dx++) {
              const sx = x * 2 + dx, sy = y * 2 + dy, sz = z * 2 + dz;
              if (sx >= dimX || sy >= dimY || sz >= dimZ) continue;
              const v = cells[sx + sy * _strideY + sz * _strideZ];
              if (v >>> 24) {
                best = v & 0xffffff;
                bestMat = src.materialKeys[(v >>> 24) - 1];
              }
            }
          }
        }
        if (bestMat) out.set(x, y, z, best, bestMat);
      }
    }
  }
  out.pruneFloatingVoxels();
  return out;
}

function timberCol(x, y, z) {
  const grain = 0.5 + 0.5 * Math.sin(x * 0.52 + Math.sin(z * 0.35) * 0.8 + y * 0.2);
  const n = hash3(x, y, z, 11) * 0.22;
  return mixHex(0x5d3d25, 0x9b6b42, clamp(grain * 0.72 + n, 0, 1));
}

function endgrainCol(x, y, z) {
  const ring = 0.5 + 0.5 * Math.sin(Math.hypot(z - 10, y - 2) * 1.45 + hash3(x, y, z, 23) * 0.5);
  return mixHex(0x714c30, 0xb88959, clamp(ring * 0.75 + hash3(x, y, z, 29) * 0.18, 0, 1));
}

function ironCol(x, y, z, sheen = 0) {
  const n = hash3(x, y, z, 37) * 0.24;
  return mixHex(0x2d3138, 0x626973, clamp(0.28 + n + sheen, 0, 1));
}

function leatherCol(x, y, z) {
  const n = hash3(x, y, z, 53) * 0.26;
  return mixHex(0x4b2c1a, 0x85502f, clamp(0.32 + n, 0, 1));
}

function brassCol(x, y, z) {
  const n = hash3(x, y, z, 71) * 0.24;
  return mixHex(0x9a7328, 0xe0b955, clamp(0.35 + n, 0, 1));
}

function sculpt(g) {
  const fill = (x0, x1, y0, y1, z0, z1, fn, mat) => {
    for (let y = y0; y <= y1; y++) {
      for (let z = z0; z <= z1; z++) {
        for (let x = x0; x <= x1; x++) {
          g.set(x, y, z, fn(x, y, z), mat);
        }
      }
    }
  };

  // Heavy beveled timber base block (x: 1..24, y: 0..4, z: 1..18)
  fill(1, 24, 0, 3, 1, 18, timberCol, 'timber');
  fill(2, 23, 4, 4, 2, 17, timberCol, 'timber');
  // Exposed endgrain faces on left and right edges
  for (let y = 1; y <= 3; y++) {
    for (let z = 2; z <= 17; z++) {
      g.set(1, y, z, endgrainCol(1, y, z), 'endgrain');
      g.set(24, y, z, endgrainCol(24, y, z), 'endgrain');
    }
  }
  // Corner timber feet cleats protruding down at y=0
  // Already grounded across y=0, add stepped chamfer trim corners at y=1..2
  for (const [cx, cz] of [[1, 1], [24, 1], [1, 18], [24, 18]]) {
    g.set(cx, 0, cz, endgrainCol(cx, 0, cz), 'endgrain');
    g.set(cx, 4, cz, brassCol(cx, 4, cz), 'brass');
  }
  // Small iron corner strapping pegs on front rim
  g.set(5, 3, 18, ironCol(5, 3, 18, 0.2), 'iron');
  g.set(20, 3, 18, ironCol(20, 3, 18, 0.2), 'iron');

  // Cast-iron pedestal base flange (seated solidly on timber block y=4..5)
  for (let z = 5; z <= 12; z++) {
    for (let x = 8; x <= 16; x++) {
      if (Math.hypot(x - 12, z - 8.5) <= 4.1) {
        g.set(x, 5, z, ironCol(x, 5, z, 0.1), 'iron');
      }
    }
  }
  // Flange anchor bolts in brass
  for (const [bx, bz] of [[9, 6], [15, 6], [9, 11], [15, 11]]) {
    g.set(bx, 6, bz, brassCol(bx, 6, bz), 'brass');
  }

  // Central iron anvil column rising y=6..12
  for (let y = 6; y <= 12; y++) {
    const r = y <= 7 ? 2.4 : y <= 10 ? 1.85 : 2.1;
    for (let z = 6; z <= 11; z++) {
      for (let x = 9; x <= 15; x++) {
        if (Math.hypot(x - 12, z - 8.5) <= r) {
          g.set(x, y, z, ironCol(x, y, z, y === 12 ? 0.22 : 0.05), 'iron');
        }
      }
    }
  }

  // Hub yoke at y=12..14 splitting into the 3 prongs of the cobbler shoe-last
  fill(10, 14, 12, 13, 7, 10, (x, y, z) => ironCol(x, y, z, 0.15), 'iron');

  // Prong 1: Adult curved shoe-last rising forward-up (z: 9..16, y: 13..20)
  for (let i = 0; i <= 14; i++) {
    const t = i / 14;
    const cx = 12 - t * 2.5;
    const cy = 13 + t * 5.2;
    const cz = 8.5 + t * 5.5;
    const rx = t < 0.7 ? 1.55 : 1.75 - (t - 0.7) * 2.0;
    const ry = t < 0.8 ? 1.1 : 0.85;
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let z = Math.floor(cz - 2); z <= Math.ceil(cz + 2); z++) {
        for (let x = Math.floor(cx - 2); x <= Math.ceil(cx + 2); x++) {
          const dx = (x - cx) / rx;
          const dy = (y - cy) / ry;
          const dz = (z - cz) / 1.4;
          if (dx * dx + dy * dy + dz * dz <= 1.0) {
            g.set(x, y, z, ironCol(x, y, z, 0.28 + (y >= cy ? 0.14 : 0)), 'iron');
          }
        }
      }
    }
  }
  // Flat rounded toe-crown top face
  for (let x = 8; x <= 11; x++) {
    for (let z = 13; z <= 15; z++) {
      if (Math.hypot(x - 9.5, z - 14) <= 1.8) {
        g.set(x, 19, z, ironCol(x, 19, z, 0.35), 'iron');
      }
    }
  }

  // Prong 2: Rear child/heel shoe-last angled back-left (x: 5..12, z: 3..8, y: 12..17)
  for (let i = 0; i <= 11; i++) {
    const t = i / 11;
    const cx = 11.5 - t * 5.8;
    const cy = 12.8 + t * 3.0;
    const cz = 8.0 - t * 3.5;
    const r = 1.25 + Math.sin(t * Math.PI) * 0.35;
    for (let y = Math.floor(cy - 1); y <= Math.ceil(cy + 1); y++) {
      for (let z = Math.floor(cz - 2); z <= Math.ceil(cz + 2); z++) {
        for (let x = Math.floor(cx - 2); x <= Math.ceil(cx + 2); x++) {
          if (Math.hypot(x - cx, y - cy, z - cz) <= r) {
            g.set(x, y, z, ironCol(x, y, z, 0.2 + t * 0.12), 'iron');
          }
        }
      }
    }
  }

  // Prong 3: Side narrow heel/welt horn angled right-up (x: 13..20, z: 6..9, y: 13..18)
  for (let i = 0; i <= 10; i++) {
    const t = i / 10;
    const cx = 13.0 + t * 6.2;
    const cy = 13.0 + t * 4.2;
    const cz = 8.5 - t * 1.2;
    const r = 1.2 - t * 0.32;
    for (let y = Math.floor(cy - 1); y <= Math.ceil(cy + 1); y++) {
      for (let z = Math.floor(cz - 2); z <= Math.ceil(cz + 2); z++) {
        for (let x = Math.floor(cx - 2); x <= Math.ceil(cx + 2); x++) {
          if (Math.hypot(x - cx, y - cy, z - cz) <= r) {
            g.set(x, y, z, ironCol(x, y, z, 0.24 + t * 0.16), 'iron');
          }
        }
      }
    }
  }

  // Stitched leather sole patch resting on front-left of base block (x: 3..8, z: 10..16, y: 5..6)
  for (let z = 10; z <= 16; z++) {
    for (let x = 3; x <= 8; x++) {
      const f = (z - 10) / 6;
      const halfW = f < 0.45 ? 1.8 : 2.3 - (f - 0.8) * 1.6;
      if (Math.abs(x - 5.5) <= halfW) {
        g.set(x, 5, z, leatherCol(x, 5, z), 'fur');
        // Raised heel tap at rear
        if (z <= 12) g.set(x, 6, z, mixHex(0x3a2011, 0x5c341d, hash3(x, 6, z, 88)), 'fur');
        // Stitched edge brass-like thread pips
        if ((Math.abs(x - 5.5) > halfW - 0.9 || z === 10 || z === 16) && ((x + z) % 2 === 0)) {
          g.set(x, 5, z, mixHex(0x9a7340, 0xc9a36b, hash3(x, 5, z, 97)), 'fur');
        }
      }
    }
  }

  // Wooden-handled iron awl resting in a low timber chock on front-right (x: 15..22, z: 12..15)
  fill(17, 19, 5, 6, 12, 14, timberCol, 'timber');
  // Bulbous turned awl handle
  for (let x = 15; x <= 19; x++) {
    const r = x === 17 || x === 18 ? 1.2 : 0.85;
    for (let y = 5; y <= 8; y++) {
      for (let z = 12; z <= 14; z++) {
        if (Math.hypot(y - 6.5, z - 13) <= r) {
          g.set(x, y, z, mixHex(0x8c4f2b, 0xc27b48, hash3(x, y, z, 41)), 'timber');
        }
      }
    }
  }
  // Brass ferrule collar (+1v ring)
  g.set(20, 6, 13, brassCol(20, 6, 13), 'brass');
  g.set(20, 7, 13, brassCol(20, 7, 13), 'brass');
  // Tapered iron awl needle
  g.set(21, 6, 13, ironCol(21, 6, 13, 0.35), 'iron');
  g.set(22, 6, 13, ironCol(22, 6, 13, 0.45), 'iron');
  g.set(23, 6, 13, ironCol(23, 6, 13, 0.5), 'iron');

  // Brass hobnail tray on rear-right (x: 17..22, z: 3..8, y: 5..6)
  for (let z = 3; z <= 8; z++) {
    for (let x = 17; x <= 22; x++) {
      g.set(x, 5, z, brassCol(x, 5, z), 'brass');
      const isRim = x === 17 || x === 22 || z === 3 || z === 8;
      if (isRim) {
        g.set(x, 6, z, brassCol(x, 6, z), 'brass');
      } else if ((x + z) % 2 === 0) {
        // Proud tiny hobnail domes inside tray
        g.set(x, 6, z, ironCol(x, 6, z, 0.3), 'iron');
      }
    }
  }
}

export function build(idOrOpts = ITEM_ID, maybeOpts = {}, maybeCtx = {}) {
  const id = typeof idOrOpts === 'string' ? idOrOpts : ITEM_ID;
  const opts = typeof idOrOpts === 'string' ? (maybeOpts || {}) : (idOrOpts || {});
  const ctx = typeof idOrOpts === 'string' ? (maybeCtx || opts) : (maybeOpts || opts);
  const lodLevel = opts?.lodLevel ?? opts?.lod ?? ctx?.lodLevel ?? 0;

  let g = createCleanGrid(26, 22, 20, VOXEL_SIZE);
  sculpt(g);
  g.pruneFloatingVoxels();
  g = groundToZero(g);
  g.pruneFloatingVoxels();

  if (lodLevel >= 1) {
    g = downsampleLod1(g, VOXEL_SIZE * 2);
  }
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

export const entry = Object.freeze({
  id: ITEM_ID,
  displayNameEn: DISPLAY_NAME_EN,
  displayNameZh: DISPLAY_NAME_ZH,
  category: CATEGORY,
  semanticArchetype: 'common_everyday',
  voxelSizeMeters: VOXEL_SIZE,
  materialKeys: MATERIAL_KEYS,
  atomicSpec,
  furnishingMeta,
  build,
});

export function buildVisual(opts = {}) {
  return build(ITEM_ID, opts);
}

export function createInstance(opts = {}) {
  return build(ITEM_ID, opts);
}

export const ENTRIES = Object.freeze([entry]);
export default entry;
