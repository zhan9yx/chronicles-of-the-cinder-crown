/**
 * @file src/content/packs/furnishings/common_13_tavern_beds_carts_livestock/com_pen_chicken_coop_hutch.js
 * Wave COMMON-13 Slice 5: A-Frame Timber Chicken Coop Hutch (人字木棚鸡舍)
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'com_pen_chicken_coop_hutch';
export const VOXEL_SIZE = 0.0625;
export const CATEGORY = 'building';
export const MATERIAL_KEYS = Object.freeze(['timber', 'endgrain', 'thatch', 'iron']);

export const civicStructureMeta = Object.freeze({
  archetype: 'plaza_pavilion_stall',
  openAir: true,
});

export const furnishingMeta = Object.freeze({
  id: ITEM_ID,
  name: '人字木棚鸡舍',
  nameEn: 'A-Frame Timber Chicken Coop Hutch',
  category: CATEGORY,
  semanticArchetype: 'common_everyday',
  voxelSizeMeters: VOXEL_SIZE,
  materialKeys: MATERIAL_KEYS,
  civicStructureMeta,
});

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    mounts: Object.freeze(['floor']),
    tags: Object.freeze(['common_13', 'livestock', 'building', 'common_everyday']),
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
  const W = 30;
  const H = 28;
  const D = 26;
  const g = grid(W, H, D, VOXEL_SIZE);

  const PINE = 0x8f663e;
  const PINE_DARK = 0x674729;
  const ENDGRAIN = 0xb58d60;
  const THATCH = 0xbca05e;
  const THATCH_DARK = 0x997f45;
  const IRON = 0x4b5158;

  // 1) Four short stilt posts grounded at y=0 (x=4..20, z=4..18)
  for (const [px, pz] of [[4, 4], [20, 4], [4, 18], [20, 18]]) {
    for (let y = 0; y <= 14; y += 1) {
      g.set(px, y, pz, shade(PINE_DARK, y - 6), 'timber');
      g.set(px + 1, y, pz, shade(PINE, y - 8), 'timber');
      g.set(px, y, pz + 1, shade(PINE, y - 7), 'timber');
      g.set(px + 1, y, pz + 1, shade(PINE_DARK, y - 6), 'timber');
    }
  }

  // Lower run perimeter sill rails & iron wire-mesh lattice under coop (y=0..6)
  for (let x = 4; x <= 21; x += 1) {
    g.set(x, 0, 4, shade(PINE_DARK, (x % 3) * 3 - 4), 'timber');
    g.set(x, 0, 19, shade(PINE_DARK, (x % 3) * 3 - 4), 'timber');
    g.set(x, 6, 4, shade(PINE, (x % 4) * 3 - 4), 'timber');
    g.set(x, 6, 19, shade(PINE, (x % 4) * 3 - 4), 'timber');
    // Strictly 6-connected orthogonal iron wire-mesh lattice on back & front run walls
    for (let y = 1; y <= 5; y += 1) {
      if (!(x >= 9 && x <= 14) && (x % 2 === 0 || y === 3)) {
        g.set(x, y, 4, shade(IRON, (y - 3) * 4), 'iron');
        g.set(x, y, 19, shade(IRON, (y - 3) * 4), 'iron');
      }
    }
  }
  for (let z = 4; z <= 19; z += 1) {
    g.set(4, 0, z, shade(PINE_DARK, (z % 3) * 3 - 4), 'timber');
    g.set(21, 0, z, shade(PINE_DARK, (z % 3) * 3 - 4), 'timber');
    g.set(4, 6, z, shade(PINE, (z % 4) * 3 - 4), 'timber');
    g.set(21, 6, z, shade(PINE, (z % 4) * 3 - 4), 'timber');
    for (let y = 1; y <= 5; y += 1) {
      if (z % 2 === 0 || y === 3) {
        g.set(4, y, z, shade(IRON, (y - 3) * 4), 'iron');
        g.set(21, y, z, shade(IRON, (y - 3) * 4), 'iron');
      }
    }
  }

  // Lower perch bar spanning the under-run at y=3, z=11..12
  for (let x = 5; x <= 20; x += 1) {
    g.set(x, 3, 11, shade(ENDGRAIN, (x % 4) * 3 - 4), 'endgrain');
    g.set(x, 3, 12, shade(PINE, (x % 4) * 3 - 6), 'timber');
  }

  // 2) Raised timber coop cabin floor (y=7, x=4..21, z=4..19)
  for (let z = 4; z <= 19; z += 1) {
    for (let x = 4; x <= 21; x += 1) {
      const grain = Math.round(Math.sin(z * 1.1) * 6 + (x % 3) * 2);
      g.set(x, 7, z, shade(PINE, grain), 'timber');
    }
  }

  // Coop walls (y=8..14) with front hen pop-door (x=10..13, y=8..11, z=19)
  for (let y = 8; y <= 14; y += 1) {
    for (let z = 4; z <= 19; z += 1) {
      for (let x = 4; x <= 21; x += 1) {
        const onWall = x === 4 || x === 21 || z === 4 || z === 19;
        if (!onWall) continue;
        // Front pop-door opening
        if (z === 19 && x >= 10 && x <= 13 && y <= 11) continue;
        // Side screened ventilation window on -X wall (strictly 6-connected orthogonal lattice)
        if (x === 4 && z >= 9 && z <= 14 && y >= 10 && y <= 12) {
          if (z % 2 === 0 || y === 11) g.set(x, y, z, shade(IRON, 6), 'iron');
          continue;
        }
        // Horizontal lap-siding relief tones
        const lap = Math.round(Math.sin(y * 1.9) * 8 + ((x + z) % 3) * 2);
        g.set(x, y, z, shade(PINE, lap), 'timber');
      }
    }
  }
  // Coop door trim & perched timber interior roost bar
  for (let y = 8; y <= 12; y += 1) {
    g.set(9, y, 20, shade(PINE_DARK, 4), 'timber');
    g.set(14, y, 20, shade(PINE_DARK, 4), 'timber');
  }
  for (let x = 9; x <= 14; x += 1) {
    g.set(x, 12, 20, shade(ENDGRAIN, 6), 'endgrain');
  }
  for (let x = 5; x <= 20; x += 1) {
    g.set(x, 10, 8, shade(ENDGRAIN, (x % 3) * 4), 'endgrain');
  }

  // 3) Grooved cleated wooden hen ramp touching ground (x=10..13, z=19..25, y=7..0)
  for (let step = 0; step <= 6; step += 1) {
    const rz = 19 + step;
    const ry = 7 - step;
    for (let x = 10; x <= 13; x += 1) {
      g.set(x, ry, rz, shade(PINE, (step % 2) * 5), 'timber');
      if (step > 0 && step < 6) {
        g.set(x, ry - 1, rz, shade(PINE_DARK, -4), 'timber');
      }
    }
    // Proud traction cleats every 2 steps
    if (step % 2 === 1 && rz < 25) {
      for (let x = 10; x <= 13; x += 1) {
        g.set(x, ry + 1, rz, shade(ENDGRAIN, 10), 'endgrain');
      }
    }
  }
  // Grounded ramp toe lip at y=0
  for (let x = 10; x <= 13; x += 1) {
    g.set(x, 0, 25, shade(PINE_DARK, -6), 'timber');
  }

  // 4) Side egg-collection nesting box with hinged lid (x=22..27, z=7..16, y=7..12)
  for (let y = 7; y <= 11; y += 1) {
    for (let z = 7; z <= 16; z += 1) {
      for (let x = 22; x <= 27; x += 1) {
        const isFloor = y === 7;
        const isWall = x === 27 || z === 7 || z === 16;
        if (!isFloor && !isWall) continue;
        g.set(x, y, z, shade(PINE_DARK, (y - 7) * 4 + (z % 2) * 3), 'timber');
      }
    }
  }
  // Diagonal timber support knee braces under egg box
  for (let b = 0; b <= 3; b += 1) {
    g.set(22 + b, 3 + b, 8, shade(PINE_DARK, b * 3), 'timber');
    g.set(22 + b, 3 + b, 15, shade(PINE_DARK, b * 3), 'timber');
  }
  // Nesting box bedding straw glimpse inside
  for (let z = 8; z <= 15; z += 1) {
    for (let x = 22; x <= 26; x += 1) {
      g.set(x, 8, z, shade(THATCH, ((x * 3 + z * 5) % 4) * 5 - 6), 'thatch');
    }
  }
  // Sloped hinged lid with iron hinge straps on top of nesting box
  for (let x = 22; x <= 28; x += 1) {
    const ly = x <= 24 ? 12 : 11;
    for (let z = 6; z <= 17; z += 1) {
      g.set(x, ly, z, shade(PINE, (x - 25) * -3 + (z % 3) * 3), 'timber');
    }
  }
  for (const hz of [9, 14]) {
    g.set(21, 13, hz, shade(IRON, 10), 'iron');
    g.set(22, 13, hz, shade(IRON, 14), 'iron');
  }

  // 5) Gable A-frame timber roof trusses & layered thatch roof (y=14..26)
  for (let ry = 14; ry <= 25; ry += 1) {
    const t = (ry - 14) / 11;
    const halfSpan = Math.round((1 - t) * 10.5);
    const leftX = 12 - halfSpan;
    const rightX = 13 + halfSpan;
    for (let z = 2; z <= 21; z += 1) {
      const wave = Math.round(Math.sin(z * 1.4 + ry * 0.9) * 8);
      const isGableWall = (z === 4 || z === 19) && ry <= 23;
      if (isGableWall) {
        for (let gx = Math.max(4, leftX + 1); gx <= Math.min(21, rightX - 1); gx += 1) {
          g.set(gx, ry, z, shade(PINE, (ry - 14) * 2 + (gx % 3) * 2 - 4), 'timber');
        }
      }
      // Thick thatch roof slope
      const mat = (ry % 2 === 0 && (z % 3 === 0)) ? 'thatch' : 'thatch';
      const base = ry % 2 === 0 ? THATCH : THATCH_DARK;
      if (leftX >= 1) {
        g.set(leftX, ry, z, shade(base, wave), mat);
        if (leftX + 1 < W) g.set(leftX + 1, ry, z, shade(THATCH_DARK, wave - 6), mat);
      }
      if (rightX < W) {
        g.set(rightX, ry, z, shade(base, wave), mat);
        if (rightX - 1 >= 0) g.set(rightX - 1, ry, z, shade(THATCH_DARK, wave - 6), mat);
      }
    }
  }
  // Proud ridge beam cap running along roof crest (y=26, z=1..22)
  for (let z = 1; z <= 22; z += 1) {
    g.set(12, 26, z, shade(ENDGRAIN, (z % 3) * 5 - 4), 'endgrain');
    g.set(13, 26, z, shade(PINE_DARK, (z % 3) * 4 - 4), 'timber');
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
    civicStructureMeta,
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
  civicStructureMeta,
  atomicSpec,
  build,
  buildVisual,
  createInstance,
});

export const entry = ASSET_ENTRY;
export const ENTRIES = Object.freeze([entry]);
export default entry;
