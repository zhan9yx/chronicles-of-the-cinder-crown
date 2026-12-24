import { grid, paint, strand, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'fnd_edge_cooper_stave_hoop_bundle';
export const id = entryId;
export const nameZh = '箍桶匠墙脚桶板与铁箍捆';
export const subGroup = 'craft_storage';
export const voxelSizeMeters = 0.05;

export const spec = Object.freeze({
  id: entryId,
  nameZh,
  subGroup,
  footprintM: Object.freeze([1.4, 1.3, 0.9]),
  worldRole: 'foundation_edge_prop',
  zones: Object.freeze(['artisan', 'tavern', 'harbor', 'market']),
  voxelSizeMeters,
  backAlignedZ: 0,
  flushBackFace: true,
  dryShell: true,
});

const DIM_X = 28;
const DIM_Y = 26;
const DIM_Z = 18;

function hash3(x, y, z, seed = 19) {
  let h = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(z | 0, 2147483647) + Math.imul(seed | 0, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

export function build(buildId = entryId, ctx = {}) {
  const g = grid(DIM_X, DIM_Y, DIM_Z, voxelSizeMeters);

  // Rich tonal palettes (quantized surface craft)
  const stoneTop = paint('ashlar', 0x7b7d80, { plane: 'xz', blockW: 6, blockD: 5, variance: 0.09 });
  const stoneSide = paint('ashlar', 0x626569, { plane: 'xy', courseH: 2, blockW: 6, variance: 0.09 });
  const rackOak = paint('timber', 0x684a31, { plane: 'xy', plankW: 3, plankLen: 14, variance: 0.1 });
  const staveOakA = paint('timber', 0x8f663e, { plane: 'zy', plankW: 2, plankLen: 14, variance: 0.11 });
  const staveOakB = paint('timber', 0x7d5634, { plane: 'zy', plankW: 2, plankLen: 12, variance: 0.11 });
  const staveOakC = paint('timber', 0xa0754a, { plane: 'zy', plankW: 2, plankLen: 14, variance: 0.09 });
  const endOak = paint('endgrain', 0xb28759, { variance: 0.1 });
  const ironDark = paint('metal', 0x33383d, { variance: 0.09 });
  const ironEdge = paint('metal', 0x565d66, { variance: 0.08 });
  const brassCol = (x, y, z) => (hash3(x, y, z, 41) < 0.5 ? 0xb49152 : 0x947540);
  const ropeCol = (x, y, z) => {
    const t = Math.sin(x * 1.6 + y * 1.8 + z * 1.3);
    return t > 0.35 ? 0xbfa373 : t < -0.35 ? 0x856b44 : 0xa3875a;
  };
  const shavingCol = (x, y, z) => {
    const r = hash3(x, y, z, 77);
    return r < 0.33 ? 0xcba673 : r < 0.66 ? 0xb8905c : 0xd6b888;
  };
  const mossCol = (x, y, z) => (hash3(x, y, z, 97) < 0.5 ? 0x3c5934 : 0x4d6e41);

  // 1. Flush wall-base cobble apron (rear edge flush at z = 0)
  for (let z = 0; z <= 16; z += 1) {
    for (let x = 1; x <= 26; x += 1) {
      const frontCorner = z === 16 && (x === 1 || x === 26);
      if (frontCorner) continue;
      g.set(x, 0, z, stoneSide(x, 0, z), 'stone');
      if (z <= 15 && !(z === 15 && (x === 1 || x === 26))) {
        g.set(x, 1, z, stoneTop(x, 1, z), 'ashlar');
      }
    }
  }
  // Subtle wall-base moss tufts along rear seam
  for (let x = 2; x <= 25; x += 1) {
    if (hash3(x, 1, 0, 103) > 0.72) {
      g.set(x, 1, 1, mossCol(x, 1, 1), 'foliage');
    }
  }

  // 2. Back timber rack flush against facade plane (z = 0..1)
  // Vertical oak uprights
  g.box(3, 1, 0, 4, 21, 1, rackOak, 'timber');
  g.box(13, 1, 0, 14, 21, 1, rackOak, 'timber');
  g.box(23, 1, 0, 24, 21, 1, rackOak, 'timber');
  // Top & bottom notched horizontal cross-rails
  g.box(2, 5, 0, 25, 6, 1, rackOak, 'timber');
  g.box(2, 16, 0, 25, 17, 1, rackOak, 'timber');
  // Iron wall-mount straps and rivets on uprights
  for (const ux of [3, 13, 23]) {
    g.set(ux, 5, 2, ironDark(ux, 5, 2), 'forged_metal');
    g.set(ux, 16, 2, ironDark(ux, 16, 2), 'forged_metal');
    g.set(ux + 1, 16, 2, ironEdge(ux + 1, 16, 2), 'iron');
  }
  // Staggered oak endgrain tops on uprights
  for (const ux of [3, 13, 23]) {
    g.set(ux, 22, 0, endOak(ux, 22, 0), 'endgrain');
    g.set(ux + 1, 22, 0, endOak(ux + 1, 22, 0), 'endgrain');
  }
  // Forward peg bar for hanging iron hoops (right section)
  g.box(19, 16, 1, 20, 17, 4, rackOak, 'timber');
  g.set(19, 17, 5, brassCol(19, 17, 5), 'brass');
  g.set(20, 17, 5, ironDark(20, 17, 5), 'forged_metal');

  // 3. Leaning bundle of curved oak barrel staves (left-center, x = 4..12)
  const staveSpecs = [
    { x: 4, topY: 21, zBase: 10, zTop: 2, bow: 1.2, fn: staveOakA },
    { x: 5, topY: 22, zBase: 10, zTop: 2, bow: 1.5, fn: staveOakC },
    { x: 6, topY: 23, zBase: 11, zTop: 2, bow: 1.6, fn: staveOakB },
    { x: 7, topY: 23, zBase: 11, zTop: 2, bow: 1.7, fn: staveOakA },
    { x: 8, topY: 22, zBase: 11, zTop: 2, bow: 1.6, fn: staveOakC },
    { x: 9, topY: 21, zBase: 10, zTop: 2, bow: 1.4, fn: staveOakB },
    { x: 10, topY: 20, zBase: 10, zTop: 2, bow: 1.3, fn: staveOakA },
    { x: 11, topY: 19, zBase: 9, zTop: 2, bow: 1.0, fn: staveOakC },
  ];
  for (let i = 0; i < staveSpecs.length; i += 1) {
    const s = staveSpecs[i];
    const span = s.topY - 2;
    for (let y = 2; y <= s.topY; y += 1) {
      const t = (y - 2) / Math.max(1, span);
      // Slight belly curve characteristic of coopered oak staves
      const bowOff = Math.sin(t * Math.PI) * s.bow;
      const zCenter = Math.round(s.zBase + (s.zTop - s.zBase) * t + bowOff);
      const col = y === s.topY ? endOak(s.x, y, zCenter) : s.fn(s.x, y, zCenter);
      const mat = y === s.topY ? 'endgrain' : 'timber';
      g.set(s.x, y, Math.max(1, Math.min(15, zCenter)), col, mat);
      // Back stave thickness
      const zInner = Math.max(1, Math.min(14, zCenter - 1));
      g.set(s.x, y, zInner, s.fn(s.x, y, zInner), 'timber');
    }
    // Second stave layered slightly forward for bundle volume (inner columns)
    if (i >= 1 && i <= 5) {
      const top2 = s.topY - 2;
      let prevZ2 = null;
      for (let y = 2; y <= top2; y += 1) {
        const t = (y - 2) / Math.max(1, top2 - 2);
        const bowOff = Math.sin(t * Math.PI) * (s.bow + 0.5);
        const zCenter = Math.max(2, Math.min(15, Math.round(s.zBase + 2 + (s.zTop + 1 - (s.zBase + 2)) * t + bowOff)));
        g.set(s.x, y, zCenter, y === top2 ? endOak(s.x, y, zCenter) : staveOakB(s.x, y, zCenter), y === top2 ? 'endgrain' : 'timber');
        if (prevZ2 !== null && zCenter !== prevZ2) {
          const zLo = Math.min(zCenter, prevZ2);
          const zHi = Math.max(zCenter, prevZ2);
          for (let bz = zLo; bz <= zHi; bz += 1) {
            g.set(s.x, y, bz, staveOakB(s.x, y, bz), 'timber');
          }
        }
        prevZ2 = zCenter;
      }
    }
  }

  // Grounding block under bottom of stave bundle
  g.box(4, 1, 9, 11, 2, 12, rackOak, 'timber');

  // Braided hemp rope & iron strap lashings tying the stave bundle
  const bindHeights = [
    { y: 7, zFront: 12, zBack: 6, isIron: false },
    { y: 13, zFront: 9, zBack: 3, isIron: true },
  ];
  for (const b of bindHeights) {
    for (let x = 3; x <= 12; x += 1) {
      const colFn = b.isIron ? ironDark : ropeCol;
      const mat = b.isIron ? 'forged_metal' : 'fabric';
      g.set(x, b.y, b.zFront, colFn(x, b.y, b.zFront), mat);
      if (!b.isIron) {
        g.set(x, b.y + 1, b.zFront, ropeCol(x, b.y + 1, b.zFront), 'fabric');
      }
      g.set(x, b.y, b.zBack, colFn(x, b.y, b.zBack), mat);
    }
    for (let z = b.zBack; z <= b.zFront; z += 1) {
      const colFn = b.isIron ? ironDark : ropeCol;
      const mat = b.isIron ? 'forged_metal' : 'fabric';
      g.set(3, b.y, z, colFn(3, b.y, z), mat);
      g.set(12, b.y, z, colFn(12, b.y, z), mat);
    }
    if (b.isIron) {
      g.set(7, b.y, b.zFront + 1, brassCol(7, b.y, b.zFront + 1), 'brass');
    } else {
      // Knotted rope tail hanging down
      strand(g, [[8, b.y, b.zFront + 1], [8, b.y - 2, b.zFront + 1], [9, b.y - 3, b.zFront + 1]], ropeCol, 0, 'fabric');
    }
  }

  // 4. Graduated forged iron barrel hoops hanging on rack peg (right side, x = 14..25)
  const hoopSpecs = [
    { cx: 19.5, cy: 11, rx: 5.5, ry: 6.2, z: 2, dark: true },
    { cx: 19.5, cy: 10.5, rx: 4.8, ry: 5.6, z: 3, dark: false },
    { cx: 19.5, cy: 11.2, rx: 4.0, ry: 5.0, z: 4, dark: true },
  ];
  for (const h of hoopSpecs) {
    const steps = 64;
    let prevHx = null;
    let prevHy = null;
    for (let s = 0; s <= steps; s += 1) {
      const a = (s / steps) * Math.PI * 2;
      const hx = Math.round(h.cx + Math.cos(a) * h.rx);
      const hy = Math.round(h.cy + Math.sin(a) * h.ry);
      if (hy >= 2 && g.inBounds(hx, hy, h.z)) {
        const useEdge = !h.dark && (s % 4 === 0);
        const col = useEdge ? ironEdge(hx, hy, h.z) : ironDark(hx, hy, h.z);
        const mat = useEdge ? 'iron' : 'forged_metal';
        g.set(hx, hy, h.z, col, mat);
        // 6-connected L-bridge for diagonal steps
        if (prevHx !== null && prevHy !== null && hx !== prevHx && hy !== prevHy && g.inBounds(prevHx, hy, h.z)) {
          g.set(prevHx, hy, h.z, col, mat);
        }
      }
      prevHx = hx;
      prevHy = hy;
    }
    // Rivet lap joint near bottom right of hoop
    const rx = Math.round(h.cx + h.rx * 0.72);
    const ry = Math.round(h.cy - h.ry * 0.65);
    if (ry >= 2 && g.inBounds(rx, ry, h.z)) {
      g.set(rx, ry, h.z, brassCol(rx, ry, h.z), 'brass');
    }
  }
  // Connect top hoop arc firmly to peg & ground pad with timber saddle block
  g.box(16, 1, 2, 23, 2, 4, rackOak, 'timber');
  g.box(19, 16, 1, 20, 17, 5, rackOak, 'timber');

  // Additional flat forged iron hoop leaning forward on right side grounded on apron
  const leanSteps = 64;
  let prevLx = null;
  let prevLy = null;
  let prevLz = null;
  for (let s = 0; s <= leanSteps; s += 1) {
    const a = (s / leanSteps) * Math.PI * 2;
    const lx = Math.round(21.5 + Math.cos(a) * 3.8);
    const ly = Math.round(6.0 + Math.sin(a) * 4.2);
    const lz = Math.round(9.5 - ((ly - 2) / 8.5) * 4.5);
    if (ly >= 2 && g.inBounds(lx, ly, lz)) {
      const col = s % 5 === 0 ? ironEdge(lx, ly, lz) : ironDark(lx, ly, lz);
      g.set(lx, ly, lz, col, 'forged_metal');
      // 6-connected Manhattan bridge between consecutive ring voxels
      if (prevLx !== null && prevLy !== null && prevLz !== null) {
        let bx = prevLx;
        let by = prevLy;
        let bz = prevLz;
        while (bx !== lx) {
          bx += bx < lx ? 1 : -1;
          if (by >= 2 && g.inBounds(bx, by, bz)) g.set(bx, by, bz, col, 'forged_metal');
        }
        while (by !== ly) {
          by += by < ly ? 1 : -1;
          if (by >= 2 && g.inBounds(bx, by, bz)) g.set(bx, by, bz, col, 'forged_metal');
        }
        while (bz !== lz) {
          bz += bz < lz ? 1 : -1;
          if (by >= 2 && g.inBounds(bx, by, bz)) g.set(bx, by, bz, col, 'forged_metal');
        }
      }
      prevLx = lx;
      prevLy = ly;
      prevLz = lz;
    }
  }
  // Small timber wedge holding leaning hoop base
  g.box(18, 1, 8, 24, 2, 10, staveOakB, 'timber');

  // 5. Stacked circular oak cask-head planks & cooper's mallet (front apron)
  const lidCenterX = 16;
  const lidCenterZ = 12;
  for (let ly = 2; ly <= 4; ly += 1) {
    const rad = ly === 4 ? 2.6 : 3.0;
    const ox = ly === 4 ? 1 : 0;
    for (let dz = -3; dz <= 3; dz += 1) {
      for (let dx = -3; dx <= 3; dx += 1) {
        if (dx * dx + dz * dz <= rad * rad) {
          const vx = lidCenterX + dx + ox;
          const vz = lidCenterZ + dz;
          if (g.inBounds(vx, ly, vz)) {
            g.set(vx, ly, vz, ly === 4 ? endOak(vx, ly, vz) : staveOakC(vx, ly, vz), ly === 4 ? 'endgrain' : 'timber');
          }
        }
      }
    }
  }

  // Cooper's wooden mallet resting solidly on front-left stone apron
  g.box(5, 2, 13, 7, 4, 14, staveOakB, 'timber');
  g.set(5, 3, 13, ironDark(5, 3, 13), 'forged_metal');
  g.set(7, 3, 14, ironDark(7, 3, 14), 'forged_metal');
  strand(g, [[7, 2, 13], [11, 2, 13], [12, 2, 14]], endOak, 0, 'endgrain');

  // Dry wood shavings tucked around apron seams
  const shavings = [
    [12, 2, 13], [13, 2, 14], [14, 2, 12], [9, 2, 14], [22, 2, 12], [23, 2, 11], [24, 2, 13],
    [18, 2, 7], [15, 2, 6], [6, 2, 12],
  ];
  for (const [sx, sy, sz] of shavings) {
    if (g.inBounds(sx, sy, sz)) {
      g.set(sx, sy, sz, shavingCol(sx, sy, sz), 'timber');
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
