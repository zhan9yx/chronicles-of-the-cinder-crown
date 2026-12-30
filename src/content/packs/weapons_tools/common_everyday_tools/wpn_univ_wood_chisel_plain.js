import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'wpn_univ_wood_chisel_plain';
export const VOXEL_SIZE = 0.005;

function hash3(x, y, z, seed = 739) {
  let n = (Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 2147483647) + Math.imul(seed, 1274126177)) | 0;
  n = (n ^ (n >>> 13)) | 0;
  n = Math.imul(n, 1274126177) | 0;
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}

function jitterHex(base, d) {
  const r = Math.max(0, Math.min(255, ((base >>> 16) & 255) + d));
  const g = Math.max(0, Math.min(255, ((base >>> 8) & 255) + Math.round(d * 0.88)));
  const b = Math.max(0, Math.min(255, (base & 255) + Math.round(d * 0.78)));
  return (r << 16) | (g << 8) | b;
}

function buildChiselGrid() {
  const dimX = 14;
  const dimY = 60;
  const dimZ = 14;
  const g = grid(dimX, dimY, dimZ, VOXEL_SIZE);

  const woodBase = 0xa87643;
  const woodDark = 0x7a5029;
  const woodLight = 0xc3925c;
  const brassBase = 0xc8a148;
  const brassBright = 0xdfc06c;
  const brassDark = 0x99762a;
  const ironBase = 0x626972;
  const ironBright = 0x8b949f;
  const ironDark = 0x3d434a;

  const cx = 7;
  const cz = 7;

  // 1. Octagonal swelled timber handle (y = 0..27)
  // Total height y = 0..55 = 56 voxels * 0.005m = 0.280m exact
  for (let y = 0; y <= 27; y++) {
    let r = 3.0;
    if (y === 0) r = 1.9;
    else if (y <= 2) r = 2.6;
    else if (y <= 6) r = 3.1;
    else if (y <= 15) r = 3.35; // comfortable palm swell
    else if (y <= 22) r = 2.9;
    else r = 2.4;

    for (let x = cx - 4; x <= cx + 4; x++) {
      for (let z = cz - 4; z <= cz + 4; z++) {
        const dx = Math.abs(x - cx);
        const dz = Math.abs(z - cz);
        // Octagonal norm: max(|dx|,|dz|) + 0.45*min(|dx|,|dz|)
        const oct = Math.max(dx, dz) + 0.45 * Math.min(dx, dz);
        if (oct > r) continue;

        const h = hash3(x, y, z, 17);
        const d = Math.round((h - 0.5) * 24);
        const isFacet = (dx === dz && dx >= 1);
        const base = y <= 2 ? woodDark : (isFacet ? woodLight : woodBase);
        g.set(x, y, z, jitterHex(base, d), 'timber');
      }
    }
  }

  // 2. Turned brass bolster ferrule collar (y = 27..31)
  for (let y = 27; y <= 31; y++) {
    const r = y === 31 ? 2.1 : (y === 27 ? 2.65 : 2.55);
    for (let x = cx - 3; x <= cx + 3; x++) {
      for (let z = cz - 3; z <= cz + 3; z++) {
        const dx = x - cx;
        const dz = z - cz;
        if (dx * dx + dz * dz > r * r) continue;
        const h = hash3(x, y, z, 29);
        const d = Math.round((h - 0.5) * 20);
        const base = (y === 27 || y === 30) ? brassBright : (y === 31 ? brassDark : brassBase);
        g.set(x, y, z, jitterHex(base, d), 'brass');
      }
    }
  }

  // 3. Shouldered iron neck & beveled flat bench-chisel blade (y = 32..55)
  for (let y = 32; y <= 55; y++) {
    if (y <= 34) {
      // Narrow forged bolster neck
      for (let x = cx - 1; x <= cx + 1; x++) {
        for (let z = cz - 1; z <= cz + 1; z++) {
          const h = hash3(x, y, z, 41);
          g.set(x, y, z, jitterHex(ironDark, Math.round((h - 0.5) * 18)), 'iron');
        }
      }
    } else if (y <= 51) {
      // Flat bench chisel blade with slight side bevels
      const hw = y <= 37 ? 2 : 3;
      for (let x = cx - hw; x <= cx + hw; x++) {
        for (let z = cz - 1; z <= cz; z++) {
          if (Math.abs(x - cx) === hw && z === cz) continue; // chamfered bevel edge
          const h = hash3(x, y, z, 53);
          const d = Math.round((h - 0.5) * 20);
          const isEdge = Math.abs(x - cx) === hw;
          g.set(x, y, z, jitterHex(isEdge ? ironBright : (z === cz - 1 ? ironBase : ironDark), d), 'iron');
        }
      }
    } else {
      // 25-degree ground bevel tapering to crisp cutting edge at y=55
      const zMin = cz - 1;
      const zMax = y <= 53 ? cz : cz - 1;
      for (let x = cx - 3; x <= cx + 3; x++) {
        for (let z = zMin; z <= zMax; z++) {
          const h = hash3(x, y, z, 67);
          const d = Math.round((h - 0.5) * 16);
          g.set(x, y, z, jitterHex(y >= 54 ? ironBright : ironBase, d), 'iron');
        }
      }
    }
  }

  g.pruneFloatingVoxels();
  return g;
}

export const weaponMeta = {
  standardId: 'weapon.tool',
  weaponClass: 'tool_craft',
  attackClass: 'tool_craft',
  gripMode: 'one_hand',
  delivery: 'physical',
  gripDiameterMeters: 0.030,
  gripSocket: { parentBoneId: 'grip.R', position: [0, 0.075, 0], rotation: [0, 0, 0, 1] },
  toolActionPoint: [0, 0.28, 0],
  tipPoint: [0, 0.28, 0],
};

export const furnishingMeta = {
  mountType: 'wall_or_ground',
  surfaceTags: ['workbench', 'tool_rack', 'wall'],
  voxelSizeMeters: VOXEL_SIZE,
};

export const atomicSpec = {
  item: {
    mounts: ['hand_R', 'belt', 'workbench'],
    tags: ['weapon_tool', 'tool_craft', 'chisel', 'carpenter', 'common_everyday'],
  },
};

export function build(idOrOpts = {}, maybeOpts = {}, maybeCtx = {}) {
  const opts = typeof idOrOpts === 'string' ? maybeOpts : (idOrOpts || {});
  const ctx = typeof idOrOpts === 'string' ? (opts || maybeCtx || {}) : (maybeCtx || {});
  const lodLevel = opts.lodLevel ?? ctx.lodLevel ?? 0;

  let outGrid = buildChiselGrid();
  if (lodLevel >= 1) {
    outGrid = outGrid.downsample(2);
  }
  if (typeof opts.inspectGrid === 'function') opts.inspectGrid(outGrid);
  if (typeof ctx.inspectGrid === 'function' && ctx.inspectGrid !== opts.inspectGrid) ctx.inspectGrid(outGrid);

  const handle = finish(ITEM_ID, outGrid, { ...ctx, lodLevel });
  return { ...handle, grid: outGrid, weaponMeta };
}

export function buildVisual(opts = {}) {
  return build(opts);
}

export function createInstance(opts = {}) {
  return build(opts);
}

export const entry = {
  id: ITEM_ID,
  category: 'weapon_tool',
  standardId: 'weapon.tool',
  subKind: 'tool_craft',
  weaponClass: 'tool_craft',
  gripMode: 'one_hand',
  delivery: 'physical',
  displayNameZh: '木柄平口凿子',
  displayNameEn: 'Plain Iron Wood Chisel',
  voxelSizeMeters: VOXEL_SIZE,
  materialKeys: ['iron', 'timber', 'brass'],
  weaponMeta,
  furnishingMeta,
  atomicSpec,
  build,
  buildVisual,
  createInstance,
};

export const ENTRIES = [entry];
export default entry;
