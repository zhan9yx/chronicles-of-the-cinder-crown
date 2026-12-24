import { grid, paint, strand, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'fnd_edge_harbor_net_buoy_crate_cluster';
export const id = entryId;
export const nameZh = '港墙渔网浮标与木鱼筐堆';
export const subGroup = 'craft_storage';
export const voxelSizeMeters = 0.05;

export const spec = Object.freeze({
  id: entryId,
  nameZh,
  subGroup,
  footprintM: Object.freeze([1.6, 1.1, 1.0]),
  worldRole: 'foundation_edge_prop',
  zones: Object.freeze(['harbor', 'market', 'artisan']),
  voxelSizeMeters,
  backAlignedZ: 0,
  flushBackFace: true,
  dryShell: true,
});

const DIM_X = 32;
const DIM_Y = 22;
const DIM_Z = 20;

function hash3(x, y, z, seed = 37) {
  let h = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(z | 0, 2147483647) + Math.imul(seed | 0, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function buildSlattedCrate(g, x0, y0, z0, x1, y1, z1, slatFn, postFn, darkInnerFn, ironFn) {
  // Bottom solid deck
  g.box(x0, y0, z0, x1, y0, z1, postFn, 'timber');
  // Four corner posts
  for (const cx of [x0, x1]) {
    for (const cz of [z0, z1]) {
      g.box(cx, y0, cz, cx, y1, cz, postFn, 'timber');
      // Corner iron tie brackets at bottom and top
      g.set(cx, y0 + 1, cz, ironFn(cx, y0 + 1, cz), 'forged_metal');
      g.set(cx, y1, cz, ironFn(cx, y1, cz), 'forged_metal');
    }
  }
  // Horizontal slats with subtle recessed gaps (backed by a solid recessed dark liner so no slat floats)
  for (let y = y0 + 1; y <= y1; y += 1) {
    const isGap = (y - y0) % 3 === 2 && y < y1;
    const useFn = isGap ? darkInnerFn : slatFn;
    for (let x = x0 + 1; x <= x1 - 1; x += 1) {
      if (!isGap) {
        g.set(x, y, z0, useFn(x, y, z0), 'timber');
        g.set(x, y, z1, useFn(x, y, z1), 'timber');
      } else {
        g.set(x, y, z0 + 1, useFn(x, y, z0 + 1), 'timber');
        g.set(x, y, z1 - 1, useFn(x, y, z1 - 1), 'timber');
      }
    }
    for (let z = z0 + 1; z <= z1 - 1; z += 1) {
      if (!isGap) {
        g.set(x0, y, z, useFn(x0, y, z), 'timber');
        g.set(x1, y, z, useFn(x1, y, z), 'timber');
      } else {
        g.set(x0 + 1, y, z, useFn(x0 + 1, y, z), 'timber');
        g.set(x1 - 1, y, z, useFn(x1 - 1, y, z), 'timber');
      }
    }
    // Bridge recessed gap slats horizontally into corner posts
    if (isGap) {
      for (const [bx, bz] of [[x0 + 1, z0], [x1 - 1, z0], [x0 + 1, z1], [x1 - 1, z1], [x0, z0 + 1], [x0, z1 - 1], [x1, z0 + 1], [x1, z1 - 1]]) {
        g.set(bx, y, bz, darkInnerFn(bx, y, bz), 'timber');
      }
    }
  }
  // Dark interior floor liner
  g.box(x0 + 1, y0 + 1, z0 + 1, x1 - 1, y0 + 1, z1 - 1, darkInnerFn, 'timber');
}

function buildGlassFloat(g, cx, cy, cz, r, glassFn, netFn) {
  const ir = Math.ceil(r);
  for (let dy = -ir; dy <= ir; dy += 1) {
    for (let dz = -ir; dz <= ir; dz += 1) {
      for (let dx = -ir; dx <= ir; dx += 1) {
        const d = Math.hypot(dx, dy, dz);
        if (d <= r + 0.1) {
          const vx = Math.round(cx + dx);
          const vy = Math.round(cy + dy);
          const vz = Math.round(cz + dz);
          if (!g.inBounds(vx, vy, vz)) continue;
          const isHarness = d >= r - 0.55 && (Math.abs(dx) === 0 || Math.abs(dz) === 0 || Math.abs(dy) === 0);
          if (isHarness) {
            g.set(vx, vy, vz, netFn(vx, vy, vz), 'fabric');
          } else {
            g.set(vx, vy, vz, glassFn(vx, vy, vz), 'glass');
          }
        }
      }
    }
  }
}

export function build(buildId = entryId, ctx = {}) {
  const g = grid(DIM_X, DIM_Y, DIM_Z, voxelSizeMeters);

  const quayTop = paint('ashlar', 0x6f7479, { plane: 'xz', blockW: 6, blockD: 5, variance: 0.09 });
  const quaySide = paint('ashlar', 0x565b60, { plane: 'xy', courseH: 2, blockW: 6, variance: 0.09 });
  const crateSlatA = paint('timber', 0x8d6c47, { plane: 'xy', plankW: 2, plankLen: 10, variance: 0.11 });
  const crateSlatB = paint('timber', 0x775a3c, { plane: 'zy', plankW: 2, plankLen: 10, variance: 0.11 });
  const cratePost = paint('timber', 0x5d442b, { plane: 'xy', plankW: 2, plankLen: 12, variance: 0.09 });
  const innerDark = (x, y, z) => (hash3(x, y, z, 43) < 0.5 ? 0x2c2016 : 0x382a1e);
  const ironDark = paint('metal', 0x34393f, { variance: 0.09 });
  const ironLight = paint('metal', 0x565e67, { variance: 0.08 });
  const brassCol = (x, y, z) => (hash3(x, y, z, 61) < 0.5 ? 0xa88b4e : 0x876e3b);
  const netCol = (x, y, z) => {
    const k = Math.sin(x * 1.9 + y * 1.7 + z * 1.5);
    return k > 0.35 ? 0x8f8262 : k < -0.35 ? 0x5c533e : 0x74694f;
  };
  const ropeCol = (x, y, z) => {
    const t = Math.sin(x * 1.4 + y * 1.6 + z * 1.4);
    return t > 0.35 ? 0xbfa374 : t < -0.35 ? 0x8a7048 : 0xa5895e;
  };
  const seaGlass = (x, y, z) => {
    const r = hash3(x, y, z, 79);
    return r < 0.33 ? 0x4b8779 : r < 0.66 ? 0x5ea191 : 0x74b8a6;
  };
  const amberGlass = (x, y, z) => {
    const r = hash3(x, y, z, 83);
    return r < 0.33 ? 0x9b6e35 : r < 0.66 ? 0xb58546 : 0xc99c5b;
  };
  const corkCol = (x, y, z) => (hash3(x, y, z, 97) < 0.5 ? 0xb38a5e : 0x966e46);
  const burlapCol = (x, y, z) => (hash3(x, y, z, 109) < 0.5 ? 0x9d8a68 : 0x827053);
  const mossCol = (x, y, z) => (hash3(x, y, z, 127) < 0.5 ? 0x3b5835 : 0x4d6b41);

  // 1. Flush dry harbor quay flagstone pad (rear edge flush at z = 0)
  for (let z = 0; z <= 18; z += 1) {
    for (let x = 1; x <= 30; x += 1) {
      if (z === 18 && (x === 1 || x === 30)) continue;
      g.set(x, 0, z, quaySide(x, 0, z), 'stone');
      if (z <= 17 && !(z === 17 && (x === 1 || x === 30))) {
        g.set(x, 1, z, quayTop(x, 1, z), 'ashlar');
      }
    }
  }
  for (let x = 2; x <= 29; x += 1) {
    if (hash3(x, 1, 1, 139) > 0.74) g.set(x, 1, 1, mossCol(x, 1, 1), 'foliage');
  }

  // 2. Back leaning rail & harbor bollard post (flush against z = 0)
  g.box(2, 1, 0, 29, 2, 1, cratePost, 'timber');
  g.box(2, 13, 0, 24, 14, 1, cratePost, 'timber');
  for (const px of [2, 13, 22]) {
    g.box(px, 2, 0, px + 1, 15, 1, cratePost, 'timber');
    g.set(px, 14, 2, ironDark(px, 14, 2), 'forged_metal');
  }
  // Heavy weathered bollard post on right side
  g.box(25, 2, 1, 28, 17, 4, cratePost, 'timber');
  // Iron cap ring around bollard crown
  g.box(25, 16, 1, 28, 16, 4, ironDark, 'forged_metal');
  g.set(26, 18, 2, ironLight(26, 18, 2), 'iron');
  g.set(27, 18, 3, brassCol(27, 18, 3), 'brass');

  // 3. Three slatted harbor fishing crates
  // Tall back-left crate
  buildSlattedCrate(g, 2, 2, 2, 11, 10, 9, crateSlatA, cratePost, innerDark, ironDark);
  // Lower front-left crate with folded dry burlap liner inside
  buildSlattedCrate(g, 4, 2, 10, 13, 7, 16, crateSlatB, cratePost, innerDark, ironDark);
  g.box(5, 4, 11, 12, 5, 15, burlapCol, 'fabric');
  // Medium right-rear crate
  buildSlattedCrate(g, 13, 2, 2, 22, 9, 10, crateSlatA, cratePost, innerDark, ironDark);
  // Slight dry rope filler inside right crate (grounded on interior floor liner y=3..6)
  for (let y = 3; y <= 6; y += 1) {
    for (let z = 4; z <= 8; z += 1) {
      for (let x = 15; x <= 20; x += 1) {
        g.set(x, y, z, y === 6 ? ropeCol(x, y, z) : innerDark(x, y, z), y === 6 ? 'fabric' : 'timber');
      }
    }
  }

  // 4. Draped knotted fishing net cascading from back rail over crates down to stone quay
  const netStrands = [
    [[4, 14, 1], [4, 11, 3], [5, 10, 6], [6, 9, 9], [8, 7, 11], [10, 6, 14], [12, 4, 16], [14, 2, 16]],
    [[7, 14, 1], [7, 11, 4], [8, 10, 7], [9, 9, 9], [11, 7, 11], [13, 5, 13], [15, 2, 15]],
    [[10, 14, 1], [10, 11, 3], [11, 10, 6], [13, 9, 9], [14, 6, 11], [16, 4, 13], [18, 2, 15]],
    [[13, 14, 1], [14, 11, 3], [15, 9, 6], [17, 9, 9], [18, 6, 11], [19, 3, 13], [20, 2, 14]],
    [[17, 14, 1], [18, 11, 3], [19, 9, 6], [20, 9, 9], [22, 6, 10], [23, 3, 11], [23, 2, 13]],
    // Cross-mesh diagonal ties connecting the vertical strands into real woven netting
    [[4, 12, 2], [7, 11, 4], [10, 11, 3], [14, 11, 3], [18, 11, 3]],
    [[5, 10, 6], [8, 10, 7], [11, 10, 6], [15, 9, 6], [19, 9, 6]],
    [[6, 9, 9], [9, 9, 9], [13, 9, 9], [17, 9, 9], [20, 9, 9]],
    [[8, 7, 11], [11, 7, 11], [14, 6, 11], [18, 6, 11], [22, 6, 10]],
    [[10, 5, 14], [13, 5, 13], [16, 4, 13], [19, 3, 13], [23, 3, 11]],
    [[12, 2, 16], [15, 2, 15], [18, 2, 15], [20, 2, 14], [23, 2, 13]],
  ];
  for (const pts of netStrands) {
    strand(g, pts, netCol, 0, 'fabric');
  }
  // Cork bobber floats strung directly along the leading draped edge of the net
  const corkPositions = [
    [12, 3, 16],
    [15, 3, 15],
    [18, 3, 14],
    [22, 5, 11],
  ];
  for (const [cx, cy, cz] of corkPositions) {
    g.set(cx, cy, cz, corkCol(cx, cy, cz), 'timber');
    g.set(cx, cy - 1, cz, corkCol(cx, cy - 1, cz), 'timber');
  }

  // 5. Hand-blown sea-green & amber glass fishing floats wrapped in hemp harness
  // Large sea-green float seated inside/atop right crate valley
  buildGlassFloat(g, 18.5, 10.5, 6.5, 2.3, seaGlass, netCol);
  // Amber float resting solidly on stone quay pad nestled beside net & front crate
  buildGlassFloat(g, 16.5, 4.0, 13.5, 2.1, amberGlass, netCol);

  // 6. Coiled dry hemp mooring rope beside bollard (front-right quay)
  const rcx = 26;
  const rcz = 13;
  for (let y = 2; y <= 4; y += 1) {
    const outerR = y === 4 ? 3.2 : 3.6;
    const innerR = 1.4;
    for (let dz = -4; dz <= 4; dz += 1) {
      for (let dx = -4; dx <= 4; dx += 1) {
        const d = Math.hypot(dx, dz);
        if (d >= innerR && d <= outerR) {
          const vx = rcx + dx;
          const vz = rcz + dz;
          if (g.inBounds(vx, y, vz)) {
            g.set(vx, y, vz, ropeCol(vx, y, vz), 'fabric');
          }
        }
      }
    }
  }
  // Rope tail linking coil solidly up to bollard post
  strand(g, [[26, 4, 10], [26, 7, 7], [26, 10, 5]], ropeCol, 0, 'fabric');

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
