import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'furn_univ_plain_wood_chest';
export const VOXEL_SIZE = 0.015625;

function hash3(x, y, z, seed = 809) {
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

function buildChestGrid() {
  const dimX = 68;
  const dimY = 42;
  const dimZ = 44;
  const g = grid(dimX, dimY, dimZ, VOXEL_SIZE);

  const woodBase = 0x8f643c;
  const woodDark = 0x674426;
  const woodLight = 0xa97c4f;
  const ironBase = 0x4b5158;
  const ironBright = 0x6d757e;
  const ironDark = 0x2f343a;

  const x0 = 6, x1 = 61;
  const z0 = 6, z1 = 37;
  const bodyTop = 25;

  // 1. Corner skid feet with clear underside shadow gap (y = 0..2)
  for (const [fx0, fx1] of [[x0, x0 + 6], [x1 - 6, x1]]) {
    for (const [fz0, fz1] of [[z0, z0 + 5], [z1 - 5, z1]]) {
      for (let x = fx0; x <= fx1; x++) {
        for (let z = fz0; z <= fz1; z++) {
          for (let y = 0; y <= 2; y++) {
            const h = hash3(x, y, z, 11);
            const d = Math.round((h - 0.5) * 20);
            const isBracket = y === 0 || (x === fx0 || x === fx1) && (z === fz0 || z === fz1);
            g.set(x, y, z, jitterHex(isBracket ? ironDark : woodDark, d), isBracket ? 'iron' : 'timber');
          }
        }
      }
    }
  }

  // 2. Hollow chest floor (y = 3..4)
  for (let x = x0; x <= x1; x++) {
    for (let z = z0; z <= z1; z++) {
      for (let y = 3; y <= 4; y++) {
        const h = hash3(x, y, z, 19);
        const d = Math.round((h - 0.5) * 18);
        g.set(x, y, z, jitterHex(woodDark, d), 'timber');
      }
    }
  }

  // 3. Hollow timber walls (y = 5..25) with 1-voxel recessed horizontal plank seams
  const seamYs = new Set([10, 16, 21]);
  for (let y = 5; y <= bodyTop; y++) {
    const isSeamY = seamYs.has(y);
    for (let x = x0; x <= x1; x++) {
      for (let z = z0; z <= z1; z++) {
        const onX = x <= x0 + 1 || x >= x1 - 1;
        const onZ = z <= z0 + 1 || z >= z1 - 1;
        if (!onX && !onZ) continue;
        const isOuterFace = (x === x0 || x === x1 || z === z0 || z === z1);
        if (isSeamY && isOuterFace) continue; // physically recessed 1-voxel plank groove

        const h = hash3(x, y, z, 29);
        const d = Math.round((h - 0.5) * 22);
        const base = (y <= 7 || y >= 23 || isSeamY) ? woodDark : (h > 0.7 ? woodLight : woodBase);
        g.set(x, y, z, jitterHex(base, d), 'timber');
      }
    }
  }

  // 3b. Additive forged iron hardware protruding +1 voxel outward beyond body timber faces
  const paintIron = (x, y, z, seed = 37) => {
    if (!g.inBounds(x, y, z)) return;
    const h = hash3(x, y, z, seed);
    const d = Math.round((h - 0.5) * 16);
    g.set(x, y, z, jitterHex(h > 0.65 ? ironBright : ironBase, d), 'iron');
  };
  // Horizontal rim/base bands (+1v proud around perimeter)
  for (const hy of [5, 24]) {
    for (let x = x0 - 1; x <= x1 + 1; x++) {
      paintIron(x, hy, z0 - 1, 31);
      paintIron(x, hy, z1 + 1, 31);
    }
    for (let z = z0; z <= z1; z++) {
      paintIron(x0 - 1, hy, z, 31);
      paintIron(x1 + 1, hy, z, 31);
    }
  }
  // Corner angle L-straps (+1v proud along all 4 vertical corners)
  for (let y = 5; y <= bodyTop; y++) {
    for (let k = 0; k <= 3; k++) {
      paintIron(x0 + k, y, z0 - 1, 33);
      paintIron(x0 + k, y, z1 + 1, 33);
      paintIron(x1 - k, y, z0 - 1, 33);
      paintIron(x1 - k, y, z1 + 1, 33);
      paintIron(x0 - 1, y, z0 + k, 33);
      paintIron(x1 + 1, y, z0 + k, 33);
      paintIron(x0 - 1, y, z1 - k, 33);
      paintIron(x1 + 1, y, z1 - k, 33);
    }
  }
  // Vertical body straps (+1v proud on front & back walls)
  for (const vx of [x0 + 14, x0 + 15, x1 - 15, x1 - 14]) {
    for (let y = 5; y <= bodyTop; y++) {
      paintIron(vx, y, z0 - 1, 35);
      paintIron(vx, y, z1 + 1, 35);
    }
  }

  // 4. Slightly overhanging arched timber lid (y = 26..35, hollow underneath)
  const lidBands = [];
  for (let y = 26; y <= 35; y++) {
    const t = Math.max(0, y - 27);
    const zIn = t >= 7 ? 8 : (t >= 5 ? 5 : (t >= 3 ? 2 : (t >= 1 ? 1 : 0)));
    const xPad = y <= 28 ? 1 : 0;
    const lx0 = x0 - xPad;
    const lx1 = x1 + xPad;
    const lz0 = z0 - xPad + zIn;
    const lz1 = z1 + xPad - zIn;
    if (lz0 >= lz1) continue;
    lidBands.push({ y, lx0, lx1, lz0, lz1 });

    for (let x = lx0; x <= lx1; x++) {
      for (let z = lz0; z <= lz1; z++) {
        const isOuter = (x <= lx0 + 1 || x >= lx1 - 1 || z <= lz0 + 1 || z >= lz1 - 1 || y >= 33);
        if (!isOuter && y > 26 && y < 34) continue; // keep lid hollow inside
        const h = hash3(x, y, z, 43);
        const d = Math.round((h - 0.5) * 20);
        const isRim = y === 26 || y === 27;
        const base = y >= 33 ? woodLight : (isRim ? woodDark : woodBase);
        g.set(x, y, z, jitterHex(base, d), 'timber');
      }
    }
  }

  // 4b. Additive arched iron lid bands protruding +1 voxel proud over lid timber shell
  for (const { y, lx0, lx1, lz0, lz1 } of lidBands) {
    const bandXs = [
      lx0, lx0 + 1, lx0 + 2,
      lx1 - 2, lx1 - 1, lx1,
      x0 + 14, x0 + 15, x1 - 15, x1 - 14,
    ];
    for (const bx of bandXs) {
      paintIron(bx, y, lz0 - 1, 47);
      paintIron(bx, y, lz1 + 1, 47);
      if (y >= 34) {
        for (let z = lz0; z <= lz1; z++) paintIron(bx, y + 1, z, 47);
      }
    }
    paintIron(lx0 - 1, y, lz0, 47);
    paintIron(lx0 - 1, y, lz1, 47);
    paintIron(lx1 + 1, y, lz0, 47);
    paintIron(lx1 + 1, y, lz1, 47);
  }

  // 4c. Two protruding iron hinge knuckles/straps on the rear lid seam (z = z0 - 1, y = 24..28)
  for (const hx of [x0 + 14, x1 - 15]) {
    for (let dx = 0; dx <= 1; dx++) {
      for (let y = 24; y <= 28; y++) {
        const isKnuckle = (y === 25 || y === 26);
        paintIron(hx + dx, y, z0 - 1, 53);
        if (isKnuckle) paintIron(hx + dx, y, z0 - 2, 53);
      }
    }
  }

  // 5. Front hinged hasp lock plate & keyhole (z = z1 + 2, centered x = 33..34)
  const midX = Math.floor((x0 + x1) / 2);
  for (let x = midX - 3; x <= midX + 4; x++) {
    for (let y = 18; y <= 27; y++) {
      const h = hash3(x, y, z1 + 2, 61);
      const isEdge = (x === midX - 3 || x === midX + 4 || y === 18 || y === 27);
      const isKeyhole = (x >= midX && x <= midX + 1 && y >= 21 && y <= 23);
      if (isKeyhole) continue;
      g.set(x, y, z1 + 1, jitterHex(ironDark, Math.round((h - 0.5) * 14)), 'iron');
      g.set(x, y, z1 + 2, jitterHex(isEdge ? ironBright : ironDark, Math.round((h - 0.5) * 18)), 'iron');
    }
  }

  // 6. Twin forged iron side bail carry handles
  const cz = Math.floor((z0 + z1) / 2);
  for (const [sx, dir] of [[x0 - 1, -1], [x1 + 1, 1]]) {
    for (let z = cz - 3; z <= cz + 4; z++) {
      g.set(sx, 19, z, jitterHex(ironBright, 8), 'iron');
      if (z === cz - 3 || z === cz + 4) {
        g.set(sx, 18, z, jitterHex(ironBase, 0), 'iron');
        g.set(sx, 17, z, jitterHex(ironBase, -4), 'iron');
        g.set(sx, 16, z, jitterHex(ironDark, -6), 'iron');
      } else {
        g.set(sx + dir, 15, z, jitterHex(ironBright, 4), 'iron');
        g.set(sx, 15, z, jitterHex(ironDark, -4), 'iron');
      }
    }
    g.set(sx, 16, cz - 2, jitterHex(ironBase, 0), 'iron');
    g.set(sx, 16, cz + 3, jitterHex(ironBase, 0), 'iron');
  }

  g.pruneFloatingVoxels();
  return g;
}

export const furnishingMeta = {
  role: 'storage',
  mountType: 'ground',
  surfaceTags: ['floor', 'wall_back', 'bedroom', 'hallway'],
  voxelSizeMeters: VOXEL_SIZE,
  interactionSockets: [
    {
      id: 'open_front',
      action: 'open',
      approachLocal: [0, 0, 0.72],
      contactLocal: [0, 0.35, 0.28],
      exitLocal: [0, 0, 0.75],
    },
  ],
};

export const atomicSpec = {
  item: {
    mounts: ['ground'],
    tags: ['furnishing', 'storage', 'chest', 'wood', 'iron', 'common_everyday'],
  },
};

export function build(idOrOpts = {}, maybeOpts = {}, maybeCtx = {}) {
  const opts = typeof idOrOpts === 'string' ? maybeOpts : (idOrOpts || {});
  const ctx = typeof idOrOpts === 'string' ? (opts || maybeCtx || {}) : (maybeCtx || {});
  const lodLevel = opts.lodLevel ?? ctx.lodLevel ?? 0;

  let outGrid = buildChestGrid();
  if (lodLevel >= 1) {
    outGrid = outGrid.downsample(2);
  }
  if (typeof opts.inspectGrid === 'function') opts.inspectGrid(outGrid);
  if (typeof ctx.inspectGrid === 'function' && ctx.inspectGrid !== opts.inspectGrid) ctx.inspectGrid(outGrid);

  const handle = finish(ITEM_ID, outGrid, { ...ctx, lodLevel });
  return { ...handle, grid: outGrid, furnishingMeta };
}

export function buildVisual(opts = {}) {
  return build(opts);
}

export function createInstance(opts = {}) {
  return build(opts);
}

export const entry = {
  id: ITEM_ID,
  category: 'furnishing',
  standardId: 'furnishing.interior',
  subKind: 'storage',
  displayNameZh: '铁皮角素木箱',
  displayNameEn: 'Plain Iron-Strapped Chest',
  voxelSizeMeters: VOXEL_SIZE,
  materialKeys: ['timber', 'iron'],
  furnishingMeta,
  atomicSpec,
  build,
  buildVisual,
  createInstance,
};

export const ENTRIES = [entry];
export default entry;
