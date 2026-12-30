import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'int_d02_hanging_cured_meats_sausage';
export const VOXEL_SIZE = 0.03125;
export const CATEGORY = 'furnishing';
export const displayNameZh = '梁下熏火腿与香肠串';
export const displayNameEn = 'Ceiling Hanging Cured Hams and Sausages';

const MATERIAL_KEYS = Object.freeze(['timber', 'iron', 'glaze', 'thatch']);

export const interiorPlacement = Object.freeze({
  mountType: 'ceiling_hanging',
  wallClearanceM: 0,
  roomTypes: Object.freeze(['tavern', 'kitchen', 'cellar']),
  cultures: Object.freeze(['universal']),
  wealthTiers: Object.freeze([1, 2]),
  roomCustomizerKind: null,
  surfaceSlots: Object.freeze(['ceiling_beam']),
});

export const worldTags = Object.freeze([
  'furnishing', 'decoration', 'interior', 'ceiling_hanging',
  'universal', 'ceiling',
]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    mounts: Object.freeze(['ceiling']),
    tags: worldTags,
  }),
});

export const furnishingMeta = Object.freeze({
  id: ITEM_ID,
  itemId: ITEM_ID,
  packId: 'pack_furnishings_int_d02_wall_art_shelves_hanging',
  name: displayNameZh,
  nameEn: displayNameEn,
  displayNameZh,
  displayNameEn,
  category: CATEGORY,
  worldRole: 'decoration',
  voxelPitchM: VOXEL_SIZE,
  voxelSizeMeters: VOXEL_SIZE,
  materialKeys: MATERIAL_KEYS,
  interiorPlacement,
  worldTags,
  dryShell: true,
  dryShellOnly: true,
});

function clamp(v, lo, hi) { return v < lo ? lo : (v > hi ? hi : v); }
function rgb(hex, dr, dg, db) {
  const r = clamp(((hex >>> 16) & 255) + Math.round(dr), 0, 255);
  const g = clamp(((hex >>> 8) & 255) + Math.round(dg), 0, 255);
  const b = clamp((hex & 255) + Math.round(db), 0, 255);
  return (r << 16) | (g << 8) | b;
}

function link6(g, x0, y0, z0, x1, y1, z1, col, mat) {
  let x = Math.round(x0), y = Math.round(y0), z = Math.round(z0);
  const tx = Math.round(x1), ty = Math.round(y1), tz = Math.round(z1);
  g.set(x, y, z, col, mat);
  while (x !== tx || y !== ty || z !== tz) {
    const dx = Math.abs(tx - x), dy = Math.abs(ty - y), dz = Math.abs(tz - z);
    if (dx >= dy && dx >= dz) x += Math.sign(tx - x);
    else if (dy >= dz) y += Math.sign(ty - y);
    else z += Math.sign(tz - z);
    g.set(x, y, z, col, mat);
  }
}

function buildGrid() {
  const W = 38, H = 31, D = 13;
  const g = grid(W, H, D, VOXEL_SIZE);
  g.materialKeys = [...MATERIAL_KEYS];
  g._matIndexByKey = new Map(MATERIAL_KEYS.map((k, i) => [k, i + 1]));

  const cz = 6;
  const beamY = 25;

  // Heavy iron ceiling hanger straps
  for (const bx of [6, 31]) {
    for (let y = beamY - 1; y <= 30; y++) {
      g.set(bx, y, cz, rgb(0x464a52, (y - 25) * 4, 2, 4), 'iron');
      g.set(bx, y, cz + 1, rgb(0x585e68, (y - 25) * 4, 2, 4), 'iron');
    }
    for (let dx = -1; dx <= 1; dx++) {
      for (let dz = -1; dz <= 2; dz++) {
        g.set(bx + dx, 30, cz + dz, rgb(0x3a3e44, (dx + dz) * 5, 2, 4), 'iron');
      }
    }
    for (let dy = -1; dy <= 2; dy++) {
      for (let dz = -1; dz <= 2; dz++) {
        g.set(bx, beamY + dy, cz + dz, rgb(0x5a606a, dy * 5, 2, 4), 'iron');
      }
    }
  }

  // Heavy oak smokehouse beam bar
  for (let x = 2; x <= 35; x++) {
    for (let y = beamY; y <= beamY + 1; y++) {
      for (let z = cz - 1; z <= cz + 2; z++) {
        const grain = ((x * 3 + y * 5 + z * 7) % 5 - 2) * 6;
        g.set(x, y, z, rgb(0x583924, grain, grain * 0.6, grain * 0.4), 'timber');
      }
    }
  }

  // 2 plump 3D smoked hams (left touches y=0, right slightly higher)
  const hams = [
    { cx: 9,  botY: 0, topY: 19, czOff: 0 },
    { cx: 29, botY: 3, topY: 20, czOff: 1 },
  ];
  for (const h of hams) {
    const hz = cz + h.czOff;
    // Wrought iron meat S-hook
    for (let y = h.topY; y <= beamY; y++) {
      g.set(h.cx, y, hz, rgb(0x585e68, (y % 2) * 8 - 4, 2, 4), 'iron');
    }
    g.set(h.cx + 1, h.topY + 1, hz, rgb(0x6c727c, 6, 6, 8), 'iron');

    // Twine loop collar at hock
    for (let dx = -1; dx <= 1; dx++) {
      for (let dz = -1; dz <= 1; dz++) {
        g.set(h.cx + dx, h.topY - 1, hz + dz, rgb(0xc8aa74, 6, 4, 0), 'thatch');
      }
    }

    // Teardrop smoked ham silhouette with criss-cross butcher's twine netting
    const spanY = (h.topY - 1) - h.botY;
    for (let y = h.botY; y <= h.topY - 1; y++) {
      const t = (y - h.botY) / spanY; // 0 bottom, 1 hock top
      const bulge = Math.sin(Math.pow(t, 0.72) * Math.PI);
      const rx = 1.2 + bulge * 3.1;
      const rz = 1.1 + bulge * 2.7;
      for (let dz = -Math.ceil(rz); dz <= Math.ceil(rz); dz++) {
        for (let dx = -Math.ceil(rx); dx <= Math.ceil(rx); dx++) {
          const d = Math.hypot(dx / rx, dz / rz);
          if (d > 1.0) continue;
          const isNet = d > 0.80 && ((y % 5 === 0) || (dx === 0 && dz > 0));
          const smoke = ((dx * 3 + y * 5) % 3 - 1) * 7 + (1 - d) * 14;
          if (isNet) {
            g.set(h.cx + dx, y, hz + dz, rgb(0xd0b480, 6, 4, -2), 'thatch');
          } else {
            // Smoked mahogany rind
            g.set(h.cx + dx, y, hz + dz, rgb(0x7c3422, smoke, smoke * 0.45, smoke * 0.25), 'glaze');
          }
        }
      }
    }
  }

  // Festooned catenary loops of linked smoked sausages across the middle
  const hooksX = [14, 19, 24];
  for (const hx of hooksX) {
    for (let y = 21; y <= beamY; y++) {
      g.set(hx, y, cz, rgb(0x525860, 0, 2, 4), 'iron');
    }
  }
  const loops = [
    { x0: 14, x1: 19, sag: 11, zOff: -1 },
    { x0: 19, x1: 24, sag: 12, zOff: 1 },
    { x0: 14, x1: 24, sag: 17, zOff: 0 },
  ];
  for (const lp of loops) {
    let prev = null;
    const steps = 28;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const sx = lp.x0 + (lp.x1 - lp.x0) * t;
      const sy = 21 - Math.sin(t * Math.PI) * lp.sag;
      const sz = cz + lp.zOff + Math.sin(t * Math.PI * 2) * 1.1;
      const ix = Math.round(sx), iy = Math.round(sy), iz = Math.round(sz);
      if (prev) link6(g, prev[0], prev[1], prev[2], ix, iy, iz, rgb(0xc8aa74, 4, 2, 0), 'thatch');
      prev = [ix, iy, iz];

      // Plump sausage links between pinched twine joints
      const isPinch = (i % 7 === 0);
      if (!isPinch) {
        const rad = 1.05;
        for (let dy = -1; dy <= 1; dy++) {
          for (let dz = -1; dz <= 1; dz++) {
            for (let dx = -1; dx <= 1; dx++) {
              if (Math.hypot(dx, dy, dz) > rad) continue;
              const col = ((i % 2 === 0) ? 0x8e3a28 : 0x7a2e20);
              g.set(ix + dx, iy + dy, iz + dz, rgb(col, dy * 6, 0, -2), 'glaze');
            }
          }
        }
      }
    }
  }

  g.pruneFloatingVoxels();
  return g;
}

function downsampleLod1(src, pitch) {
  const nx = Math.max(1, Math.ceil(src.dimX / 2));
  const ny = Math.max(1, Math.ceil(src.dimY / 2));
  const nz = Math.max(1, Math.ceil(src.dimZ / 2));
  const dst = grid(nx, ny, nz, pitch);
  dst.materialKeys = [...src.materialKeys];
  dst._matIndexByKey = new Map(src.materialKeys.map((k, i) => [k, i + 1]));
  const prioMap = { timber: 1, glaze: 2, thatch: 3, iron: 4 };
  for (let y = 0; y < ny; y++) {
    for (let z = 0; z < nz; z++) {
      for (let x = 0; x < nx; x++) {
        let best = 0, bestP = -1;
        for (let oy = 0; oy < 2; oy++) for (let oz = 0; oz < 2; oz++) for (let ox = 0; ox < 2; ox++) {
          const sx = x * 2 + ox, sy = y * 2 + oy, sz = z * 2 + oz;
          if (sx < src.dimX && sy < src.dimY && sz < src.dimZ) {
            const v = src.cells[sy * src.dimX * src.dimZ + sz * src.dimX + sx];
            if (v) {
              const mk = src.materialKeys[((v >>> 24) & 0xff) - 1] || 'timber';
              const p = prioMap[mk] || 1;
              if (p > bestP) { bestP = p; best = v; }
            }
          }
        }
        if (best) {
          const mk = src.materialKeys[((best >>> 24) & 0xff) - 1] || 'timber';
          dst.set(x, y, z, best & 0xffffff, mk);
        }
      }
    }
  }
  return dst;
}

export function build(idOrOpts = ITEM_ID, maybeOpts = {}, maybeCtx = {}) {
  const id = typeof idOrOpts === 'string' ? idOrOpts : ITEM_ID;
  const opts = typeof idOrOpts === 'string' ? (maybeOpts || {}) : (idOrOpts || {});
  const ctx = typeof idOrOpts === 'string' ? (maybeCtx || opts) : (maybeOpts || opts);
  const lodLevel = opts?.lodLevel ?? opts?.lod ?? ctx?.lodLevel ?? 0;
  const g0 = buildGrid();
  const g = lodLevel >= 1 ? downsampleLod1(g0, VOXEL_SIZE * 2) : g0;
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
export function buildVisual(opts = {}) { return build(ITEM_ID, opts); }
export function createInstance(opts = {}) { return build(ITEM_ID, opts); }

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
