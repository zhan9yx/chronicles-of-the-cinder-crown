import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'wpn_univ_bow_frame_handsaw';
export const VOXEL_SIZE = 0.008;

function hash3(x, y, z, seed = 733) {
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

function buildBowSawGrid() {
  const dimX = 40;
  const dimY = 88;
  const dimZ = 10;
  const g = grid(dimX, dimY, dimZ, VOXEL_SIZE);

  const woodBase = 0xa67c4d;
  const woodDark = 0x7b5832;
  const woodLight = 0xc09665;
  const ironBase = 0x5c626a;
  const ironBright = 0x858d96;
  const ironDark = 0x3b4047;
  const ropeBase = 0xb8a37c;
  const ropeDark = 0x937e58;

  const cz = 5;

  // 1. Turned wooden grip handle at bottom cheek (y = 0..11, x = 18..20)
  // Total height y = 0..84 = 85 voxels * 0.008m = 0.680m exact
  for (let y = 0; y <= 11; y++) {
    const hw = (y <= 1 || y >= 10) ? 2 : 1;
    for (let x = 19 - hw; x <= 19 + hw; x++) {
      for (let z = cz - 1; z <= cz + 1; z++) {
        const h = hash3(x, y, z, 11);
        const d = Math.round((h - 0.5) * 22);
        g.set(x, y, z, jitterHex(y <= 2 ? woodDark : woodBase, d), 'timber');
      }
    }
  }

  // 2. Bottom timber end cheek (y = 11..16, x = 5..34) & Top timber end cheek (y = 77..82, x = 5..34)
  for (const [yStart, yEnd] of [[11, 16], [77, 82]]) {
    for (let x = 5; x <= 34; x++) {
      const distCenter = Math.abs(x - 19.5);
      const tH = distCenter > 11 ? 2 : 3;
      const yMid = Math.floor((yStart + yEnd) / 2);
      for (let y = yMid - tH + 1; y <= yMid + tH - 1; y++) {
        for (let z = cz - 1; z <= cz + 1; z++) {
          // Rounded end horns
          if ((x === 5 || x === 34) && (y === yMid - tH + 1 || y === yMid + tH - 1)) continue;
          const h = hash3(x, y, z, 23);
          const d = Math.round((h - 0.5) * 22);
          const base = y > yMid ? woodLight : (y < yMid ? woodDark : woodBase);
          g.set(x, y, z, jitterHex(base, d), 'timber');
        }
      }
    }
    // Small top knob at very tip of top cheek so height hits y=84 (0.680m exact)
    if (yStart === 77) {
      for (let y = 83; y <= 84; y++) {
        for (let x = 18; x <= 20; x++) {
          const h = hash3(x, y, cz, 31);
          g.set(x, y, cz, jitterHex(woodLight, Math.round((h - 0.5) * 20)), 'timber');
        }
      }
    }
  }

  // 3. Central mortised timber stretcher bar (x = 18..21, y = 16..77)
  for (let y = 16; y <= 77; y++) {
    for (let x = 18; x <= 21; x++) {
      for (let z = cz - 1; z <= cz + 1; z++) {
        if ((x === 18 || x === 21) && z !== cz) continue;
        const h = hash3(x, y, z, 43);
        const d = Math.round((h - 0.5) * 22);
        const base = (y <= 18 || y >= 75) ? woodDark : (h > 0.65 ? woodLight : woodBase);
        g.set(x, y, z, jitterHex(base, d), 'timber');
      }
    }
  }

  // 4. Serrated iron saw blade (-X side, x = 5..8, y = 14..79)
  for (let y = 14; y <= 79; y++) {
    const h = hash3(7, y, cz, 59);
    const d = Math.round((h - 0.5) * 20);
    g.set(7, y, cz, jitterHex(ironBase, d), 'iron');
    g.set(8, y, cz, jitterHex(ironDark, d), 'iron');
    // Alternating rip teeth along outer -X edge
    if (y % 2 === 0 && y >= 18 && y <= 75) {
      g.set(6, y, cz, jitterHex(ironBright, d + 10), 'iron');
      if (y % 4 === 0) g.set(5, y, cz, jitterHex(ironBright, d + 14), 'iron');
    }
  }
  // Iron pinning rivets holding blade ends inside wooden cheeks
  for (const py of [14, 79]) {
    g.set(7, py, cz - 1, jitterHex(ironBright, 12), 'iron');
    g.set(7, py, cz + 1, jitterHex(ironBright, 12), 'iron');
  }

  // 5. Twisted hemp fabric tension cord (+X side, x = 31..33, y = 15..78) + wooden windlass toggle stick
  for (let y = 15; y <= 78; y++) {
    const twist = (y % 4 < 2) ? 0 : 1;
    const h = hash3(32, y, cz, 71);
    const d = Math.round((h - 0.5) * 22);
    g.set(31 + twist, y, cz, jitterHex(ropeBase, d), 'fabric');
    g.set(32 - twist, y, cz, jitterHex(ropeDark, d), 'fabric');
  }
  // Cord tie wraps around both end cheeks
  for (const wy of [15, 78]) {
    for (let z = cz - 1; z <= cz + 1; z++) {
      g.set(31, wy, z, jitterHex(ropeBase, 6), 'fabric');
      g.set(32, wy, z, jitterHex(ropeDark, -4), 'fabric');
    }
  }
  // Wooden windlass toggle lever bridging cord to stretcher bar (y = 45..47, x = 21..33)
  for (let x = 21; x <= 33; x++) {
    const h = hash3(x, 46, cz, 89);
    const d = Math.round((h - 0.5) * 20);
    g.set(x, 46, cz, jitterHex(woodLight, d), 'timber');
    if (x >= 28 && x <= 33) g.set(x, 45, cz, jitterHex(woodDark, d), 'timber');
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
  gripDiameterMeters: 0.036,
  gripSocket: { parentBoneId: 'grip.R', position: [0, 0.048, 0], rotation: [0, 0, 0, 1] },
  toolActionPoint: [-0.10, 0.38, 0],
  tipPoint: [0, 0.68, 0],
};

export const furnishingMeta = {
  mountType: 'wall_or_ground',
  surfaceTags: ['workbench', 'tool_rack', 'wall'],
  voxelSizeMeters: VOXEL_SIZE,
};

export const atomicSpec = {
  item: {
    mounts: ['hand_R', 'back', 'workbench'],
    tags: ['weapon_tool', 'tool_craft', 'saw', 'bow_saw', 'carpenter', 'common_everyday'],
  },
};

export function build(idOrOpts = {}, maybeOpts = {}, maybeCtx = {}) {
  const opts = typeof idOrOpts === 'string' ? maybeOpts : (idOrOpts || {});
  const ctx = typeof idOrOpts === 'string' ? (opts || maybeCtx || {}) : (maybeCtx || {});
  const lodLevel = opts.lodLevel ?? ctx.lodLevel ?? 0;

  let outGrid = buildBowSawGrid();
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
  displayNameZh: '木架拉绳手锯',
  displayNameEn: 'Bow-Frame Hand Saw',
  voxelSizeMeters: VOXEL_SIZE,
  materialKeys: ['timber', 'iron', 'fabric'],
  weaponMeta,
  furnishingMeta,
  atomicSpec,
  build,
  buildVisual,
  createInstance,
};

export const ENTRIES = [entry];
export default entry;
