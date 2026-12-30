import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'furn_univ_rough_coat_peg_rail';
export const VOXEL_SIZE = 0.015625;

function hash3(x, y, z, seed = 827) {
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

function buildPegRailGrid() {
  const dimX = 78;
  const dimY = 34;
  const dimZ = 36;
  const g = grid(dimX, dimY, dimZ, VOXEL_SIZE);

  const woodBase = 0x9b6e42;
  const woodDark = 0x704c2b;
  const woodLight = 0xb88c5d;
  const egBase = 0x865d36;
  const egRing = 0x624224;
  const ironBase = 0x4c525a;
  const ironBright = 0x707882;
  const ironDark = 0x30353b;

  // Freestanding cottage entryway peg-rail frame (stands cleanly on minY === 0)
  // 1. Two splayed corbelled end-uprights (x = 4..7 and x = 70..73)
  for (const [ux0, ux1] of [[4, 7], [70, 73]]) {
    // Splayed base feet (y = 0..3, z = 4..29)
    for (let x = ux0; x <= ux1; x++) {
      for (let z = 4; z <= 29; z++) {
        for (let y = 0; y <= 3; y++) {
          if (y === 3 && (z <= 6 || z >= 27)) continue;
          if (y === 2 && (z === 4 || z === 29)) continue;
          const h = hash3(x, y, z, 11);
          const d = Math.round((h - 0.5) * 20);
          const isEnd = z === 4 || z === 29;
          g.set(x, y, z, jitterHex(isEnd ? egBase : woodDark, d), isEnd ? 'endgrain' : 'timber');
        }
      }
    }
    // Vertical rear upright post (y = 3..29, z = 8..13)
    for (let x = ux0; x <= ux1; x++) {
      for (let z = 8; z <= 13; z++) {
        for (let y = 3; y <= 29; y++) {
          const h = hash3(x, y, z, 19);
          const d = Math.round((h - 0.5) * 20);
          const isTop = y === 29;
          g.set(x, y, z, jitterHex(isTop ? egBase : woodBase, d), isTop ? 'endgrain' : 'timber');
        }
      }
    }
    // Curved corbel bracket supporting peg rail forward (y = 14..21, z = 14..18)
    for (let z = 14; z <= 18; z++) {
      const yMin = 14 + (z - 14) * 1.4;
      for (let y = Math.floor(yMin); y <= 21; y++) {
        for (let x = ux0 + 1; x <= ux1 - 1; x++) {
          const h = hash3(x, y, z, 23);
          g.set(x, y, z, jitterHex(woodDark, Math.round((h - 0.5) * 18)), 'timber');
        }
      }
    }
  }

  // 2. Lower boot/umbrella drip rail (y = 2..4, x = 8..69, z = 10..23)
  for (let x = 8; x <= 69; x++) {
    for (const z of [10, 11, 22, 23]) {
      for (let y = 2; y <= 3; y++) {
        const h = hash3(x, y, z, 31);
        g.set(x, y, z, jitterHex(woodDark, Math.round((h - 0.5) * 20)), 'timber');
      }
    }
    if (x % 6 === 0 || x % 6 === 1) {
      for (let z = 12; z <= 21; z++) {
        const h = hash3(x, 2, z, 37);
        g.set(x, 2, z, jitterHex(woodBase, Math.round((h - 0.5) * 20)), 'timber');
      }
    }
  }

  // 3. Chamfered main backboard coat-peg rail (x = 3..74, y = 19..28, z = 12..15)
  for (let x = 3; x <= 74; x++) {
    for (let y = 19; y <= 28; y++) {
      for (let z = 12; z <= 15; z++) {
        if ((y === 19 || y === 28) && z === 15) continue; // chamfered front edge
        if ((x === 3 || x === 74) && z === 15) continue;
        const h = hash3(x, y, z, 43);
        const d = Math.round((h - 0.5) * 22);
        const isEnd = (x === 3 || x === 74);
        const base = y >= 27 ? woodLight : (y <= 20 ? woodDark : woodBase);
        g.set(x, y, z, jitterHex(isEnd ? egBase : base, d), isEnd ? 'endgrain' : 'timber');
      }
    }
  }

  // 4. Five turned wooden coat pegs protruding +Z with endgrain rounded tips
  const pegXs = [13, 26, 39, 52, 65];
  for (const px of pegXs) {
    for (let z = 15; z <= 24; z++) {
      const yLift = z >= 21 ? 1 : 0;
      const py = 24 + yLift;
      const isTip = z >= 23;
      const isCollar = z === 16;
      for (let dx = -1; dx <= 1; dx++) {
        for (let dy = -1; dy <= 1; dy++) {
          if (Math.abs(dx) === 1 && Math.abs(dy) === 1 && !isCollar) continue;
          const h = hash3(px + dx, py + dy, z, 59);
          const d = Math.round((h - 0.5) * 18);
          if (isTip) {
            g.set(px + dx, py + dy, z, jitterHex(dx === 0 && dy === 0 ? egRing : egBase, d), 'endgrain');
          } else {
            g.set(px + dx, py + dy, z, jitterHex(isCollar ? woodDark : woodLight, d), 'timber');
          }
        }
      }
    }
  }

  // 5. Four forged iron double coat hooks mounted between the wooden pegs
  const hookXs = [19, 32, 45, 58];
  for (const hx of hookXs) {
    // Mounting plate
    for (let y = 20; y <= 23; y++) {
      g.set(hx, y, 16, jitterHex(ironDark, 0), 'iron');
    }
    // Lower hook arm curving outward & upward
    g.set(hx, 20, 17, jitterHex(ironBase, 4), 'iron');
    g.set(hx, 20, 18, jitterHex(ironBase, 6), 'iron');
    g.set(hx, 21, 19, jitterHex(ironBright, 10), 'iron');
    g.set(hx, 22, 19, jitterHex(ironBright, 12), 'iron');
    // Upper short hook prong
    g.set(hx, 23, 17, jitterHex(ironBase, 4), 'iron');
    g.set(hx, 24, 18, jitterHex(ironBright, 8), 'iron');
  }

  g.pruneFloatingVoxels();
  return g;
}

export const furnishingMeta = {
  role: 'wall_fixture',
  mountType: 'ground',
  surfaceTags: ['entryway', 'hallway', 'wall_back', 'floor'],
  voxelSizeMeters: VOXEL_SIZE,
  interactionSockets: [
    {
      id: 'hang_front',
      action: 'hang',
      approachLocal: [0, 0, 0.58],
      contactLocal: [0, 0.42, 0.25],
      exitLocal: [0, 0, 0.62],
    },
  ],
};

export const atomicSpec = {
  item: {
    mounts: ['ground', 'wall'],
    tags: ['furnishing', 'coat_rack', 'peg_rail', 'entryway', 'timber', 'common_everyday'],
  },
};

export function build(idOrOpts = {}, maybeOpts = {}, maybeCtx = {}) {
  const opts = typeof idOrOpts === 'string' ? maybeOpts : (idOrOpts || {});
  const ctx = typeof idOrOpts === 'string' ? (opts || maybeCtx || {}) : (maybeCtx || {});
  const lodLevel = opts.lodLevel ?? ctx.lodLevel ?? 0;

  let outGrid = buildPegRailGrid();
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
  subKind: 'wall_fixture',
  displayNameZh: '粗木墙钉挂衣排',
  displayNameEn: 'Rough Coat Peg Rail',
  voxelSizeMeters: VOXEL_SIZE,
  materialKeys: ['timber', 'endgrain', 'iron'],
  furnishingMeta,
  atomicSpec,
  build,
  buildVisual,
  createInstance,
};

export const ENTRIES = [entry];
export default entry;
