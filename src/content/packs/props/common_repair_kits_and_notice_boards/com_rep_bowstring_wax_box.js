/**
 * @file src/content/packs/props/common_12_repair_kits_and_notice_boards/com_rep_bowstring_wax_box.js
 * Wave COMMON-12 Slice 1: Pine Bowstring Waxing & Fletch Box (弓弦上蜡修箭盒)
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'com_rep_bowstring_wax_box';
export const VOXEL_SIZE = 0.03125;
export const CATEGORY = 'prop';
export const MATERIAL_KEYS = Object.freeze(['timber', 'brass', 'glaze', 'feather', 'fabric', 'thatch']);

export const furnishingMeta = Object.freeze({
  id: ITEM_ID,
  name: '弓弦上蜡修箭盒',
  nameEn: 'Pine Bowstring Waxing & Fletch Box',
  category: CATEGORY,
  semanticArchetype: 'common_everyday',
  voxelSizeMeters: VOXEL_SIZE,
  materialKeys: MATERIAL_KEYS,
});

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    mounts: Object.freeze(['tabletop', 'floor']),
    tags: Object.freeze(['common_12', 'fletching', 'prop', 'common_everyday']),
  }),
});

function shade(hex, d) {
  const r = Math.max(0, Math.min(255, ((hex >>> 16) & 0xff) + d));
  const g = Math.max(0, Math.min(255, ((hex >>> 8) & 0xff) + Math.round(d * 0.94)));
  const b = Math.max(0, Math.min(255, (hex & 0xff) + Math.round(d * 0.88)));
  return (r << 16) | (g << 8) | b;
}

function downsampleLod1(src, pitch) {
  const dX = Math.max(1, Math.ceil(src.dimX / 2));
  const dY = Math.max(1, Math.ceil(src.dimY / 2));
  const dZ = Math.max(1, Math.ceil(src.dimZ / 2));
  const out = grid(dX, dY, dZ, pitch);
  for (let y = 0; y < dY; y += 1) {
    for (let z = 0; z < dZ; z += 1) {
      for (let x = 0; x < dX; x += 1) {
        let picked = 0;
        let mat = null;
        for (let dy = 0; dy < 2 && !picked; dy += 1) {
          for (let dz = 0; dz < 2 && !picked; dz += 1) {
            for (let dx = 0; dx < 2 && !picked; dx += 1) {
              const sx = x * 2 + dx;
              const sy = y * 2 + dy;
              const sz = z * 2 + dz;
              if (sx < src.dimX && sy < src.dimY && sz < src.dimZ) {
                const v = src.cells[sx + sy * src._strideY + sz * src._strideZ];
                if (v) {
                  picked = v & 0xffffff;
                  mat = src.materialKeys[(v >>> 24) - 1] || 'timber';
                }
              }
            }
          }
        }
        if (mat) out.set(x, y, z, picked, mat);
      }
    }
  }
  return out;
}

function buildGrid() {
  const W = 24;
  const H = 16;
  const D = 18;
  const g = grid(W, H, D, VOXEL_SIZE);

  const PINE = 0xa77f52;
  const PINE_DARK = 0x7e5d38;
  const BRASS = 0xc59a45;
  const WAX_AMBER = 0xd99b26;
  const FEATHER_CREAM = 0xded9cf;
  const FEATHER_BAR = 0x8f4e38;
  const CORD_LINEN = 0xc9bc9e;
  const TWINE = 0xa48c5f;

  // 1) Lower open pine box base (x=2..21, y=0..5, z=5..15)
  for (let y = 0; y <= 5; y += 1) {
    for (let z = 5; z <= 15; z += 1) {
      for (let x = 2; x <= 21; x += 1) {
        const isFloor = y === 0;
        const isWall = x === 2 || x === 21 || z === 5 || z === 15;
        if (!isFloor && !isWall) continue;
        // Internal divider at x=10 and cross divider at z=10 on right half
        const grain = Math.round(Math.sin(x * 0.65) * 6 + y * 2 - 4);
        g.set(x, y, z, shade(isWall && y === 5 ? PINE_DARK : PINE, grain), 'timber');
      }
    }
  }
  // Internal dividers
  for (let y = 1; y <= 4; y += 1) {
    for (let z = 6; z <= 14; z += 1) {
      g.set(10, y, z, shade(PINE_DARK, y * 2 - 6), 'timber');
    }
    for (let x = 11; x <= 20; x += 1) {
      g.set(x, y, 10, shade(PINE_DARK, y * 2 - 6), 'timber');
    }
  }

  // Proud brass front clasp receiver plate on z=16
  for (const cx of [10, 11, 12, 13]) {
    g.set(cx, 3, 16, shade(BRASS, cx === 11 || cx === 12 ? 12 : -4), 'brass');
    g.set(cx, 4, 16, shade(BRASS, 8), 'brass');
  }
  g.set(11, 5, 16, shade(BRASS, 18), 'brass');
  g.set(12, 5, 16, shade(BRASS, 18), 'brass');

  // 2) Hinged open pine lid angled backward at ~75 deg along z=2..5, y=5..14
  for (let y = 5; y <= 14; y += 1) {
    const lz = 5 - Math.floor((y - 5) / 3.4);
    for (let x = 2; x <= 21; x += 1) {
      const isBorder = x === 2 || x === 21 || y === 5 || y === 14;
      const grain = Math.round(Math.cos(x * 0.7) * 5 + (y - 9) * 1.5);
      g.set(x, y, lz, shade(isBorder ? PINE_DARK : PINE, grain), 'timber');
      // Raised rim molding on inside face of lid
      if (isBorder && y < 14 && y > 5) {
        g.set(x, y, lz + 1, shade(PINE_DARK, grain + 6), 'timber');
      }
    }
  }
  // Upper brass hinges connecting box to lid
  for (const hx of [5, 6, 17, 18]) {
    g.set(hx, 5, 4, shade(BRASS, 12), 'brass');
    g.set(hx, 6, 4, shade(BRASS, 6), 'brass');
  }
  // Brass clasp tongue at top center of open lid
  g.set(11, 14, 4, shade(BRASS, 14), 'brass');
  g.set(12, 14, 4, shade(BRASS, 14), 'brass');
  g.set(11, 13, 4, shade(BRASS, 4), 'brass');
  g.set(12, 13, 4, shade(BRASS, 4), 'brass');

  // 3) Left compartment (x=3..9, z=6..14): honey-amber glazed beeswax cake
  for (let y = 1; y <= 3; y += 1) {
    for (let z = 7; z <= 13; z += 1) {
      for (let x = 4; x <= 8; x += 1) {
        const d = Math.hypot((x - 6) / 2.6, (z - 10) / 3.4);
        if (d > 1.0) continue;
        // Slight scalloped rounded top edge
        if (y === 3 && d > 0.78) continue;
        g.set(x, y, z, shade(WAX_AMBER, Math.round((y - 1) * 10 - d * 12)), 'glaze');
      }
    }
  }

  // 4) Right-rear compartment (x=11..20, z=6..9): layered feather fletching vanes
  for (let f = 0; f < 3; f += 1) {
    const fz = 6 + f;
    for (let x = 12; x <= 19; x += 1) {
      const tipTaper = x >= 18 ? 1 : 0;
      const isBar = (x === 14 || x === 17);
      const col = isBar ? shade(FEATHER_BAR, f * 6) : shade(FEATHER_CREAM, (x - 15) * 3 - f * 5);
      g.set(x, 2 + f % 2, fz, col, 'feather');
      if (!tipTaper) {
        g.set(x, 3 + f % 2, fz, shade(isBar ? FEATHER_BAR : FEATHER_CREAM, 10), 'feather');
      }
    }
  }
  // Base support strip inside compartment so fletching vanes sit securely connected
  for (let x = 11; x <= 20; x += 1) {
    for (let z = 6; z <= 9; z += 1) {
      g.set(x, 1, z, shade(PINE_DARK, -6), 'timber');
    }
  }

  // 5) Right-front compartment (x=11..20, z=11..14): two bowstring spools (fabric & thatch)
  // Spool A (fabric linen bowstring) at x=13
  for (let y = 1; y <= 5; y += 1) {
    const isFlange = y === 1 || y === 5;
    for (let z = 11; z <= 14; z += 1) {
      for (let x = 11; x <= 15; x += 1) {
        const d = Math.hypot(x - 13, z - 12.5);
        if (isFlange ? d > 2.05 : d > 1.45) continue;
        g.set(x, y, z, shade(isFlange ? PINE_DARK : CORD_LINEN, y * 3 - 6), isFlange ? 'timber' : 'fabric');
      }
    }
  }
  // Spool B (thatch twine bowstring) at x=18
  for (let y = 1; y <= 5; y += 1) {
    const isFlange = y === 1 || y === 5;
    for (let z = 11; z <= 14; z += 1) {
      for (let x = 16; x <= 20; x += 1) {
        const d = Math.hypot(x - 18, z - 12.5);
        if (isFlange ? d > 2.05 : d > 1.45) continue;
        g.set(x, y, z, shade(isFlange ? PINE_DARK : TWINE, y * 3 - 4), isFlange ? 'timber' : 'thatch');
      }
    }
  }

  g.pruneFloatingVoxels?.();
  return g;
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

export function buildVisual(opts = {}, ctx = {}) {
  return build(ITEM_ID, opts, ctx);
}

export function createInstance(opts = {}) {
  return buildVisual(opts);
}

export const ASSET_ENTRY = Object.freeze({
  ...furnishingMeta,
  furnishingMeta,
  atomicSpec,
  build,
  buildVisual,
  createInstance,
});

export const entry = ASSET_ENTRY;
export const ENTRIES = Object.freeze([entry]);
export default entry;
