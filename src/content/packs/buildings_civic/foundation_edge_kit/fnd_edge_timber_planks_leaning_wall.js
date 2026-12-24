import { grid, paint, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const id = 'fnd_edge_timber_planks_leaning_wall';
export const entryId = id;
export const nameZh = '靠墙斜放锯切橡木板材堆';
export const subGroup = 'artisan_spill';
export const voxelSizeMeters = 0.05;

export const spec = Object.freeze({
  id,
  nameZh,
  subGroup,
  footprintM: Object.freeze([1.7, 1.5, 0.75]),
  worldRole: 'foundation_edge',
  zones: Object.freeze(['town', 'village', 'harbor']),
  voxelSizeMeters: 0.05,
  backAlignedZ: 0,
  flushBackFace: true,
  dryShell: true,
});

const DIM_X = 34;
const DIM_Y = 30;
const DIM_Z = 15;

function hash3(x, y, z, seed = 59) {
  let h = (
    Math.imul(x | 0, 374761393) +
    Math.imul(y | 0, 668265263) +
    Math.imul(z | 0, 2147483647) +
    Math.imul(seed | 0, 1442695041)
  ) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

export function build(buildId = id, ctx = {}) {
  const g = grid(DIM_X, DIM_Y, DIM_Z, voxelSizeMeters);

  // Quantized palettes
  const stoneCurb = paint('ashlar', 0x73736d, { plane: 'xy', courseH: 3, blockW: 7, variance: 0.1 });
  const stoneDark = paint('ashlar', 0x52524e, { variance: 0.09 });
  const cleatOak = paint('timber', 0x5b422c, { plane: 'xy', plankW: 3, plankLen: 16, variance: 0.09 });
  const sleeperOak = paint('timber', 0x523b27, { plane: 'xy', plankW: 2, plankLen: 14, variance: 0.1 });
  const ironBolt = paint('metal', 0x3b3f44, { variance: 0.08 });
  const sawdust = paint('plaster', 0xb39162, { variance: 0.12 });
  const plankBases = [0x9a734b, 0x8a6440, 0xa88257, 0x7b5837, 0x936e48, 0xb08a5f];
  const endgrainPaint = paint('endgrain', 0xc49f71, { variance: 0.1 });

  // 1. Rear flush stone wall-base curb (z = 0..2, y = 0..4) and horizontal oak ledger cleat (y = 20..22, z = 0..1)
  for (let x = 0; x < DIM_X; x += 1) {
    for (let y = 0; y <= 4; y += 1) {
      for (let z = 0; z <= 2; z += 1) {
        if (y === 4 && z === 2) continue; // chamfered lip
        g.set(x, y, z, y === 0 ? stoneDark(x, y, z) : stoneCurb(x, y, z), y === 0 ? 'stone' : 'ashlar');
      }
    }
    // Grounded dirt/stone pad underneath leaning planks (y = 0, z = 3..13)
    for (let z = 3; z <= 13; z += 1) {
      if (z === 13 && (x === 0 || x === DIM_X - 1)) continue;
      const isMortar = x % 6 === 0 || z === 13;
      g.set(x, 0, z, isMortar ? stoneDark(x, 0, z) : stoneCurb(x, 0, z), 'stone');
    }
  }

  // Rear oak ledger cleat (flush at z = 0) with forged-iron anchor bolts
  for (let x = 1; x <= DIM_X - 2; x += 1) {
    for (let y = 20; y <= 22; y += 1) {
      g.set(x, y, 0, cleatOak(x, y, 0), 'timber');
      g.set(x, y, 1, cleatOak(x, y, 1), 'timber');
    }
  }
  for (const bx of [3, 16, 30]) {
    g.set(bx, 21, 2, ironBolt(bx, 21, 2), 'forged_metal');
  }

  // 2. Ground foot sleeper beam & stone wedge chocks preventing plank bases from sliding forward
  for (let x = 8; x <= 32; x += 1) {
    g.set(x, 1, 11, sleeperOak(x, 1, 11), 'timber');
    g.set(x, 1, 12, sleeperOak(x, 1, 12), 'timber');
    if (x % 9 === 0 || x === 31) {
      g.set(x, 2, 12, stoneDark(x, 2, 12), 'stone');
    }
  }
  // Rear low support stanchions (z = 0..1, x = 2..3 and 30..31) connecting cleat down to curb cleanly
  for (const sx of [2, 30]) {
    for (let y = 4; y <= 20; y += 1) {
      g.set(sx, y, 0, cleatOak(sx, y, 0), 'timber');
      g.set(sx + 1, y, 0, cleatOak(sx + 1, y, 0), 'timber');
    }
  }

  // 3. Leaning seasoned sawn oak planks (front base z = 9..10 at y = 1, leaning to rear z = 1..2 at y = topY)
  const planks = [
    { x0: 9, w: 3, topY: 28, zBot: 10, thick: 2, pIdx: 0 },
    { x0: 12, w: 4, topY: 26, zBot: 10, thick: 2, pIdx: 1 },
    { x0: 16, w: 3, topY: 29, zBot: 9, thick: 2, pIdx: 2 },
    { x0: 19, w: 4, topY: 25, zBot: 10, thick: 2, pIdx: 3 },
    { x0: 23, w: 3, topY: 27, zBot: 9, thick: 2, pIdx: 4 },
    { x0: 26, w: 3, topY: 22, zBot: 10, thick: 1, pIdx: 5 },
    { x0: 29, w: 3, topY: 18, zBot: 10, thick: 2, pIdx: 1 },
  ];

  for (const p of planks) {
    const pPaint = paint('timber', plankBases[p.pIdx], { plane: 'xy', plankW: 3, plankLen: 18, variance: 0.1 });
    for (let y = 1; y <= p.topY; y += 1) {
      const t = (y - 1) / Math.max(1, p.topY - 1);
      // Lean smoothly back against rear wall cleat / plane z = 1
      const zBack = Math.round(p.zBot * (1 - t) + 1 * t);
      for (let dz = 0; dz < p.thick; dz += 1) {
        const vz = zBack + dz;
        if (!g.inBounds(p.x0, y, vz)) continue;
        for (let dx = 0; dx < p.w; dx += 1) {
          const vx = p.x0 + dx;
          const isCutEnd = y === 1 || y === p.topY;
          const col = isCutEnd ? endgrainPaint(vx, y, vz) : pPaint(vx, y, vz);
          g.set(vx, y, vz, col, isCutEnd ? 'endgrain' : 'timber');
        }
      }
    }
    // Second leaning inner layer slightly offset behind for stacked depth
    if (p.w >= 3 && p.topY >= 24) {
      const innerPaint = paint('timber', plankBases[(p.pIdx + 2) % plankBases.length], { plane: 'xy', plankW: 3, plankLen: 16, variance: 0.1 });
      const innerTop = p.topY - 3;
      for (let y = 1; y <= innerTop; y += 1) {
        const t = (y - 1) / Math.max(1, innerTop - 1);
        const zBack = Math.max(1, Math.round((p.zBot - 2) * (1 - t) + 1 * t));
        for (let dx = 0; dx < p.w; dx += 1) {
          const vx = p.x0 + dx;
          if (!g.isSolid(vx, y, zBack)) {
            const isCutEnd = y === 1 || y === innerTop;
            g.set(vx, y, zBack, isCutEnd ? endgrainPaint(vx, y, zBack) : innerPaint(vx, y, zBack), isCutEnd ? 'endgrain' : 'timber');
          }
        }
      }
    }
  }

  // 4. Flat stacked seasoned boards on timber dunnage blocks at left side (x = 1..8, z = 4..11)
  for (const dz of [5, 10]) {
    for (let x = 1; x <= 7; x += 1) {
      g.set(x, 1, dz, sleeperOak(x, 1, dz), 'timber');
    }
  }
  const flatPaintA = paint('timber', plankBases[2], { plane: 'xz', plankW: 3, plankLen: 12, variance: 0.1 });
  const flatPaintB = paint('timber', plankBases[0], { plane: 'xz', plankW: 3, plankLen: 12, variance: 0.1 });
  for (let x = 1; x <= 7; x += 1) {
    for (let z = 4; z <= 11; z += 1) {
      const isEnd = z === 4 || z === 11;
      g.set(x, 2, z, isEnd ? endgrainPaint(x, 2, z) : flatPaintA(x, 2, z), isEnd ? 'endgrain' : 'timber');
      if (x <= 6 && z >= 5 && z <= 10) {
        const isEndTop = z === 5 || z === 10;
        g.set(x, 3, z, isEndTop ? endgrainPaint(x, 3, z) : flatPaintB(x, 3, z), isEndTop ? 'endgrain' : 'timber');
      }
    }
  }

  // 5. Sawdust & wood-shaving patch scattered along front stone foot
  for (let x = 8; x <= 31; x += 1) {
    for (const z of [10, 11, 12, 13]) {
      if (!g.isSolid(x, 1, z) && g.isSolid(x, 0, z) && hash3(x, 1, z, 191) > 0.76) {
        g.set(x, 1, z, sawdust(x, 1, z), 'sand');
      }
    }
  }

  g.pruneFloatingVoxels?.({ minY: 0 });

  return finish(buildId, g, ctx, {
    entryId,
    spec,
    fluidContainers: Object.freeze([]),
    fluidSources: Object.freeze([]),
  });
}

export function buildVisual(ctx = {}) {
  return build(entryId, ctx);
}

export default build;
