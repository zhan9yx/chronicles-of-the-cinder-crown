import { grid, paint, strand, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'fnd_edge_empty_casks_chock_rack';
export const id = entryId;
export const nameZh = '酒馆外墙木楔垫架空橡木桶';
export const subGroup = 'craft_storage';
export const voxelSizeMeters = 0.05;

export const spec = Object.freeze({
  id: entryId,
  nameZh,
  subGroup,
  footprintM: Object.freeze([1.6, 1.1, 1.0]),
  worldRole: 'foundation_edge_prop',
  zones: Object.freeze(['tavern', 'artisan', 'market', 'harbor']),
  voxelSizeMeters,
  backAlignedZ: 0,
  flushBackFace: true,
  dryShell: true,
});

const DIM_X = 32;
const DIM_Y = 22;
const DIM_Z = 20;

function hash3(x, y, z, seed = 29) {
  let h = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(z | 0, 2147483647) + Math.imul(seed | 0, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function addHorizontalCask(g, cx, cy, zStart, zEnd, rEnd, rMid, palettes) {
  const { staveA, staveB, endWood, ironDark, ironLight, brassCol, emptyInterior } = palettes;
  const zLen = Math.max(1, zEnd - zStart);
  const hoopZs = [
    zStart + 1,
    zStart + Math.round(zLen * 0.28),
    zEnd - Math.round(zLen * 0.28),
    zEnd - 1,
  ];

  for (let z = zStart; z <= zEnd; z += 1) {
    const t = (z - zStart) / zLen;
    const bulge = Math.sin(t * Math.PI);
    const r = rEnd + (rMid - rEnd) * bulge;
    const isHoop = hoopZs.includes(z);
    const isChime = z === zStart || z === zEnd;
    const isHead = z === zStart + 1 || z === zEnd - 1;
    const maxR = Math.ceil(r + 0.5);

    for (let dy = -maxR; dy <= maxR; dy += 1) {
      for (let dx = -maxR; dx <= maxR; dx += 1) {
        const d = Math.hypot(dx, dy);
        if (d > r + 0.35) continue;

        const vx = Math.round(cx + dx);
        const vy = Math.round(cy + dy);
        if (!g.inBounds(vx, vy, z)) continue;

        const angle = Math.atan2(dy, dx);
        const staveIdx = Math.floor(((angle + Math.PI) / (Math.PI * 2)) * 14);
        const isSeam = Math.abs(Math.sin(angle * 7)) < 0.14;

        if (isChime) {
          // Hollow chime rim around recessed flat cask head
          if (d >= r - 0.85) {
            const col = staveIdx % 2 === 0 ? staveA(vx, vy, z) : staveB(vx, vy, z);
            g.set(vx, vy, z, col, 'timber');
          }
        } else if (isHead) {
          // Recessed circular dry oak head with plank seams
          if (d >= r - 0.65) {
            g.set(vx, vy, z, ironDark(vx, vy, z), 'forged_metal');
          } else {
            const isPlankGap = dy !== 0 && Math.abs(dy) % 3 === 0 && hash3(vx, vy, z, 53) > 0.2;
            const col = isPlankGap ? staveB(vx, vy, z) : endWood(vx, vy, z);
            g.set(vx, vy, z, col, isPlankGap ? 'timber' : 'endgrain');
          }
        } else if (d >= r - 1.15) {
          // Curved barrel stave shell
          if (isHoop) {
            const useLight = hash3(vx, vy, z, 67) > 0.65;
            g.set(vx, vy, z, useLight ? ironLight(vx, vy, z) : ironDark(vx, vy, z), useLight ? 'iron' : 'forged_metal');
          } else {
            const col = isSeam
              ? staveB(vx, vy, z)
              : (staveIdx % 2 === 0 ? staveA(vx, vy, z) : staveB(vx, vy, z));
            g.set(vx, vy, z, col, 'timber');
          }
        } else if (d >= r - 1.65 && Math.abs(z - (zStart + zLen * 0.5)) <= 1.2 && dy > 0) {
          // Dark hollow dry interior visible right under top bunghole
          g.set(vx, vy, z, emptyInterior, 'timber');
        }
      }
    }

    // Iron hoop rivet dots along outer mid-sides
    if (isHoop) {
      const rx = Math.round(cx + r);
      const ry = Math.round(cy);
      if (g.inBounds(rx, ry, z)) g.set(rx, ry, z, brassCol(rx, ry, z), 'brass');
    }
  }
}

export function build(buildId = entryId, ctx = {}) {
  const g = grid(DIM_X, DIM_Y, DIM_Z, voxelSizeMeters);

  const stoneTop = paint('ashlar', 0x76787c, { plane: 'xz', blockW: 6, blockD: 5, variance: 0.08 });
  const stoneEdge = paint('ashlar', 0x5c5f63, { plane: 'xy', courseH: 2, blockW: 6, variance: 0.09 });
  const rackOak = paint('timber', 0x5a3e28, { plane: 'xy', plankW: 3, plankLen: 14, variance: 0.09 });
  const chockOak = paint('timber', 0x6f4f33, { plane: 'zy', plankW: 2, plankLen: 10, variance: 0.1 });
  const caskOakA = paint('timber', 0x8f6239, { plane: 'zy', plankW: 2, plankLen: 14, variance: 0.1 });
  const caskOakB = paint('timber', 0x734b2a, { plane: 'zy', plankW: 2, plankLen: 14, variance: 0.11 });
  const kegOakA = paint('timber', 0x9c6e42, { plane: 'zy', plankW: 2, plankLen: 10, variance: 0.09 });
  const kegOakB = paint('timber', 0x805731, { plane: 'zy', plankW: 2, plankLen: 10, variance: 0.1 });
  const endWood = paint('endgrain', 0xa67a4e, { variance: 0.1 });
  const ironDark = paint('metal', 0x30353a, { variance: 0.09 });
  const ironLight = paint('metal', 0x545b63, { variance: 0.08 });
  const brassCol = (x, y, z) => (hash3(x, y, z, 89) < 0.5 ? 0xb5914f : 0x8f703a);
  const hempCol = (x, y, z) => (hash3(x, y, z, 107) < 0.5 ? 0xb3976b : 0x8d724a);
  const chalkTag = (x, y, z) => (hash3(x, y, z, 131) < 0.5 ? 0xe5dfd0 : 0xd2cab8);
  const mossCol = (x, y, z) => (hash3(x, y, z, 149) < 0.5 ? 0x3d5935 : 0x4f6e42);

  // 1. Flush wall-base dry stone apron (rear edge flush at z = 0)
  for (let z = 0; z <= 18; z += 1) {
    for (let x = 1; x <= 30; x += 1) {
      if (z === 18 && (x === 1 || x === 30)) continue;
      g.set(x, 0, z, stoneEdge(x, 0, z), 'stone');
      if (z <= 17 && !(z === 17 && (x === 1 || x === 30))) {
        g.set(x, 1, z, stoneTop(x, 1, z), 'ashlar');
      }
    }
  }
  // Low stone wall curb flush at z = 0
  g.box(1, 1, 0, 30, 2, 1, stoneEdge, 'ashlar');
  for (let x = 3; x <= 28; x += 1) {
    if (hash3(x, 2, 1, 163) > 0.78) g.set(x, 2, 1, mossCol(x, 2, 1), 'foliage');
  }

  // 2. Heavy notched timber chock rack (stillage)
  // Cross-bearers grounded on stone pad (y = 2)
  for (const bx of [3, 15, 27]) {
    g.box(bx, 2, 2, bx + 1, 2, 16, rackOak, 'timber');
  }
  // Longitudinal thick sleeper beams (y = 3..4)
  g.box(2, 3, 4, 29, 4, 6, rackOak, 'timber');
  g.box(2, 3, 12, 29, 4, 14, rackOak, 'timber');
  // Forged iron tie-straps pinning sleeper beams to cross-bearers
  for (const bx of [3, 15, 27]) {
    g.set(bx, 4, 6, ironDark(bx, 4, 6), 'forged_metal');
    g.set(bx, 4, 14, ironDark(bx, 4, 14), 'forged_metal');
  }

  // Triangular notched oak chock wedges cradling both casks snugly
  const wedgePositions = [
    { x0: 2, x1: 5, dir: 1 },
    { x0: 13, x1: 15, dir: -1 },
    { x0: 16, x1: 18, dir: 1 },
    { x0: 26, x1: 29, dir: -1 },
  ];
  for (const w of wedgePositions) {
    for (const wz of [4, 5, 6, 12, 13, 14]) {
      for (let x = w.x0; x <= w.x1; x += 1) {
        const distFromOuter = w.dir === 1 ? (x - w.x0) : (w.x1 - x);
        const h = distFromOuter === 0 ? 7 : distFromOuter === 1 ? 6 : 5;
        for (let y = 4; y <= h; y += 1) {
          g.set(x, y, wz, chockOak(x, y, wz), 'timber');
        }
      }
    }
  }

  // 3. Twin horizontal dry empty oak casks resting on the chock rack
  const lowerPalettes = {
    staveA: caskOakA,
    staveB: caskOakB,
    endWood,
    ironDark,
    ironLight,
    brassCol,
    emptyInterior: 0x1a120d,
  };
  addHorizontalCask(g, 9.0, 9.2, 2, 16, 4.1, 5.2, lowerPalettes);
  addHorizontalCask(g, 22.0, 9.2, 2, 16, 4.1, 5.2, lowerPalettes);

  // Left cask: carved empty open bunghole on top + wooden bung stopper resting nearby
  g.set(9, 14, 9, 0x140e0a, 'timber');
  g.set(9, 14, 8, endWood(9, 14, 8), 'endgrain');
  g.set(9, 15, 7, endWood(9, 15, 7), 'endgrain'); // removed bung plug
  // Small chalk label mark on left front head (empty dry mark)
  g.set(8, 10, 15, chalkTag(8, 10, 15), 'plaster');
  g.set(9, 10, 15, chalkTag(9, 10, 15), 'plaster');
  g.set(10, 10, 15, chalkTag(10, 10, 15), 'plaster');

  // Right cask: dry brass spigot tap plugged into front head
  g.box(22, 6, 15, 22, 7, 17, brassCol, 'brass');
  g.set(22, 6, 18, brassCol(22, 6, 18), 'brass');
  g.set(22, 8, 17, brassCol(22, 8, 17), 'brass'); // T-handle valve
  g.set(21, 8, 17, brassCol(21, 8, 17), 'brass');
  g.set(23, 8, 17, brassCol(23, 8, 17), 'brass');

  // 4. Third smaller empty dry keg nestled solidly in the upper valley between both casks
  const kegPalettes = {
    staveA: kegOakA,
    staveB: kegOakB,
    endWood,
    ironDark,
    ironLight,
    brassCol,
    emptyInterior: 0x1a120d,
  };
  addHorizontalCask(g, 15.5, 16.0, 4, 14, 3.0, 3.8, kegPalettes);
  // Subtle wood wedge shims securing upper keg into lower cask valley
  g.set(12, 13, 6, chockOak(12, 13, 6), 'timber');
  g.set(19, 13, 6, chockOak(19, 13, 6), 'timber');
  g.set(12, 13, 12, chockOak(12, 13, 12), 'timber');
  g.set(19, 13, 12, chockOak(19, 13, 12), 'timber');

  // Rope loop tying keg steadiness down to front center bearer
  strand(g, [[15, 12, 13], [15, 8, 14], [15, 4, 14]], hempCol, 0, 'fabric');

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
