import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'furn_univ_firewood_wicker_basket';
export const VOXEL_SIZE = 0.015625;

function hash3(x, y, z, seed = 829) {
  let n = (Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 2147483647) + Math.imul(seed, 1274126177)) | 0;
  n = (n ^ (n >>> 13)) | 0;
  n = Math.imul(n, 1274126177) | 0;
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}

function jitterHex(base, d) {
  const r = Math.max(0, Math.min(255, ((base >>> 16) & 255) + d));
  const g = Math.max(0, Math.min(255, ((base >>> 8) & 255) + Math.round(d * 0.88)));
  const b = Math.max(0, Math.min(255, (base & 255) + Math.round(d * 0.72)));
  return (r << 16) | (g << 8) | b;
}

function buildBasketGrid() {
  const dimX = 46;
  const dimY = 38;
  const dimZ = 38;
  const g = grid(dimX, dimY, dimZ, VOXEL_SIZE);

  const wickerBase = 0xb58f53;
  const wickerDark = 0x8a6734;
  const wickerLight = 0xcca86c;
  const barkDark = 0x5c3e26;
  const barkMid = 0x735032;
  const logHeart = 0xba9465;

  const cx = 22.5;
  const cz = 18.5;

  // 1. Twin low timber base skid runners (y = 0..1)
  for (const [sz0, sz1] of [[10, 12], [25, 27]]) {
    for (let x = 10; x <= 35; x++) {
      for (let z = sz0; z <= sz1; z++) {
        for (let y = 0; y <= 1; y++) {
          const h = hash3(x, y, z, 11);
          g.set(x, y, z, jitterHex(barkDark, Math.round((h - 0.5) * 18)), 'timber');
        }
      }
    }
  }

  // 2. Flared oval woven willow/reed hearth basket (y = 2..25, hollow interior!)
  for (let y = 2; y <= 25; y++) {
    const t = (y - 2) / 23;
    const rxOuter = 13.5 + t * 4.5;
    const rzOuter = 10.5 + t * 3.8;
    const rxInner = y <= 3 ? -1 : rxOuter - (y >= 24 ? 2.2 : 1.7);
    const rzInner = y <= 3 ? -1 : rzOuter - (y >= 24 ? 2.2 : 1.7);

    for (let x = 2; x < dimX - 2; x++) {
      for (let z = 2; z < dimZ - 2; z++) {
        const dx = x - cx;
        const dz = z - cz;
        const dOut = (dx * dx) / (rxOuter * rxOuter) + (dz * dz) / (rzOuter * rzOuter);
        if (dOut > 1.0) continue;

        if (y > 3) {
          const dIn = (dx * dx) / (rxInner * rxInner) + (dz * dz) / (rzInner * rzOuter);
          const dInClean = (dx * dx) / (rxInner * rxInner) + (dz * dz) / (rzInner * rzInner);
          if (dInClean < 1.0 && dIn < 1.0) continue;
        }

        const angle = Math.atan2(dz, dx);
        const weave = ((Math.round(angle * 8) + y) % 2 === 0);
        const isRim = y >= 24;
        const h = hash3(x, y, z, 29);
        const d = Math.round((h - 0.5) * 20);
        const base = isRim ? wickerLight : (weave ? wickerBase : wickerDark);
        g.set(x, y, z, jitterHex(base, d), 'thatch');
      }
    }
  }

  // 3. Twin arched wicker side carry handles (y = 25..32, strictly 6-connected)
  for (const [sideX, sign] of [[5, -1], [40, 1]]) {
    for (let z = 14; z <= 23; z++) {
      const distEnd = Math.min(z - 14, 23 - z);
      const yTop = distEnd === 0 ? 27 : (distEnd === 1 ? 29 : (distEnd === 2 ? 31 : 32));
      const yBot = distEnd === 0 ? 24 : (distEnd === 1 ? 27 : (distEnd === 2 ? 29 : 31));
      for (let y = yBot; y <= yTop; y++) {
        const h = hash3(sideX, y, z, 43);
        const d = Math.round((h - 0.5) * 18);
        g.set(sideX, y, z, jitterHex(y === yTop ? wickerLight : wickerDark, d), 'thatch');
        g.set(sideX - sign, y, z, jitterHex(y === yTop ? wickerLight : wickerBase, d), 'thatch');
      }
    }
  }

  // 4. Four split firewood logs resting inside lower cavity (y = 3..16, leaving upper cavity hollow!)
  const drawLog = (x0, y0, z0, x1, y1, z1, r) => {
    const steps = 28;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const lx = x0 + (x1 - x0) * t;
      const ly = y0 + (y1 - y0) * t;
      const lz = z0 + (z1 - z0) * t;
      const isEnd = (i <= 1 || i >= steps - 1);
      for (let ox = -r; ox <= r; ox++) {
        for (let oy = -r; oy <= r; oy++) {
          for (let oz = -r; oz <= r; oz++) {
            if (ox * ox + oy * oy + oz * oz > r * r + 0.5) continue;
            const gx = Math.round(lx + ox);
            const gy = Math.round(ly + oy);
            const gz = Math.round(lz + oz);
            if (gx < 0 || gx >= dimX || gy < 4 || gy >= dimY || gz < 0 || gz >= dimZ) continue;
            const h = hash3(gx, gy, gz, 73);
            const d = Math.round((h - 0.5) * 22);
            const col = isEnd ? logHeart : (h > 0.5 ? barkMid : barkDark);
            g.set(gx, gy, gz, jitterHex(col, d), 'timber');
          }
        }
      }
    }
  };

  drawLog(14, 6, 15, 31, 9, 17, 2);
  drawLog(13, 6, 20, 30, 11, 22, 2);
  drawLog(16, 10, 17, 32, 17, 15, 2);
  drawLog(14, 9, 22, 29, 16, 20, 2);

  g.pruneFloatingVoxels();
  return g;
}

export const furnishingMeta = {
  role: 'storage',
  mountType: 'ground',
  surfaceTags: ['floor', 'hearth', 'fireplace', 'cabin'],
  voxelSizeMeters: VOXEL_SIZE,
  interactionSockets: [
    {
      id: 'grab_wood',
      action: 'collect',
      approachLocal: [0, 0, 0.56],
      contactLocal: [0, 0.36, 0.16],
      exitLocal: [0, 0, 0.6],
    },
  ],
};

export const atomicSpec = {
  item: {
    mounts: ['ground'],
    tags: ['furnishing', 'basket', 'wicker', 'firewood', 'thatch', 'common_everyday'],
  },
};

export function build(idOrOpts = {}, maybeOpts = {}, maybeCtx = {}) {
  const opts = typeof idOrOpts === 'string' ? maybeOpts : (idOrOpts || {});
  const ctx = typeof idOrOpts === 'string' ? (opts || maybeCtx || {}) : (maybeCtx || {});
  const lodLevel = opts.lodLevel ?? ctx.lodLevel ?? 0;

  let outGrid = buildBasketGrid();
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
  displayNameZh: '粗编柴薪提篮',
  displayNameEn: 'Woven Firewood Basket',
  voxelSizeMeters: VOXEL_SIZE,
  materialKeys: ['thatch', 'timber'],
  furnishingMeta,
  atomicSpec,
  build,
  buildVisual,
  createInstance,
};

export const ENTRIES = [entry];
export default entry;
