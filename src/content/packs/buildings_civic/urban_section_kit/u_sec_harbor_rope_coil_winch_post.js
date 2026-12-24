import { grid, paint, strand, lathe, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'u_sec_harbor_rope_coil_winch_post';

export const spec = Object.freeze({
  id: entryId,
  nameZh: '港岸盘缆木绞盘与铁链立柱',
  subGroup: 'harbor',
  footprintM: Object.freeze([1.5, 1.25, 1.3]),
  worldRole: 'harbor_prop',
  zones: Object.freeze(['harbor']),
  voxelSizeMeters: 0.05,
  dryShell: true,
});

const VOXEL_SIZE = 0.05;
const DIM_X = 30;
const DIM_Y = 25;
const DIM_Z = 26;

function hash2(x, y, z, seed = 23) {
  let h = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(z | 0, 2147483647) + Math.imul(seed | 0, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

export function build(id = entryId, ctx = {}) {
  const g = grid(DIM_X, DIM_Y, DIM_Z, VOXEL_SIZE);

  // Palettes: harbor stone plinth, oak capstan, forged iron, brass rivets, hemp rope, moss
  const stoneTop = paint('ashlar', 0x7a7f85, { plane: 'xz', blockW: 7, blockD: 6, variance: 0.08 });
  const stoneEdge = paint('ashlar', 0x61666c, { plane: 'xy', courseH: 3, blockW: 7, variance: 0.09 });
  const stoneBase = (x, y, z) => (hash2(x, y, z, 31) < 0.4 ? 0x4f5459 : 0x5c6268);
  const oakDrum = paint('timber', 0x7f5d3e, { plane: 'xy', plankW: 3, plankLen: 12, variance: 0.1 });
  const oakBar = paint('timber', 0x8e6945, { plane: 'xy', plankW: 2, plankLen: 10, variance: 0.08 });
  const oakEnd = paint('endgrain', 0x936e4b, { variance: 0.09 });
  const ironDark = paint('metal', 0x353a3f, { variance: 0.08 });
  const ironLight = paint('metal', 0x525960, { variance: 0.07 });
  const brassCol = (x, y, z) => (hash2(x, y, z, 47) < 0.5 ? 0xa38952 : 0x8d7543);
  const hempCol = (x, y, z) => {
    const twist = Math.sin(x * 1.4 + z * 1.4 + y * 1.9);
    return twist > 0.35 ? 0xb4996e : twist < -0.35 ? 0x886e49 : 0x9f855c;
  };
  const mossCol = (x, y, z) => (hash2(x, y, z, 73) < 0.5 ? 0x3c5835 : 0x4b6a40);

  // 1. Grounded harbor stone paving pad (x = 1..28, z = 1..24, y = 0..2)
  for (let y = 0; y <= 2; y += 1) {
    for (let z = 1; z <= 24; z += 1) {
      for (let x = 1; x <= 28; x += 1) {
        // Chamfer outer corners for crisp silhouette
        const cornerDist = Math.min(x - 1, 28 - x) + Math.min(z - 1, 24 - z);
        if (cornerDist === 0) continue;
        if (y === 2 && (x === 1 || x === 28 || z === 1 || z === 24)) continue;

        const col = y === 2 ? stoneTop(x, y, z) : y === 0 ? stoneBase(x, y, z) : stoneEdge(x, y, z);
        g.set(x, y, z, col, y === 2 ? 'ashlar' : 'stone');
      }
    }
  }

  // Moss accents nestled along plinth base seams
  for (let x = 2; x <= 27; x += 1) {
    for (const z of [2, 23]) {
      if (hash2(x, 2, z, 83) > 0.78) {
        g.set(x, 2, z, mossCol(x, 2, z), 'foliage');
      }
    }
  }

  // 2. Octagonal raised stone pedestal under capstan winch post (cx = 10, cz = 12)
  const cx = 10;
  const cz = 12;
  for (let y = 3; y <= 4; y += 1) {
    const r = y === 3 ? 5.2 : 4.5;
    for (let dz = -6; dz <= 6; dz += 1) {
      for (let dx = -6; dx <= 6; dx += 1) {
        if (dx * dx + dz * dz <= r * r && Math.abs(dx) + Math.abs(dz) <= Math.floor(r) + 2) {
          g.set(cx + dx, y, cz + dz, y === 4 ? stoneTop(cx + dx, y, cz + dz) : stoneEdge(cx + dx, y, cz + dz), 'ashlar');
        }
      }
    }
  }

  // 3. Iron ratchet gear collar & pawl dog (y = 5..6)
  for (let y = 5; y <= 6; y += 1) {
    for (let dz = -5; dz <= 5; dz += 1) {
      for (let dx = -5; dx <= 5; dx += 1) {
        const d = Math.hypot(dx, dz);
        const angle = Math.atan2(dz, dx);
        // 8 distinct gear teeth around perimeter on y = 5
        const isTooth = y === 5 && d > 3.6 && d <= 4.7 && Math.cos(angle * 8) > 0.3;
        if (d <= 3.7 || isTooth) {
          g.set(cx + dx, y, cz + dz, isTooth ? ironLight(cx + dx, y, cz + dz) : ironDark(cx + dx, y, cz + dz), 'forged_metal');
        }
      }
    }
  }
  // Pivoting iron pawl dog bolted on stone pedestal catching a gear tooth
  g.box(cx + 5, 3, cz + 1, cx + 6, 5, cz + 2, ironDark, 'iron');
  g.set(cx + 4, 5, cz + 1, ironLight(cx + 4, 5, cz + 1), 'forged_metal');
  g.set(cx + 5, 6, cz + 1, brassCol(cx + 5, 6, cz + 1), 'brass');

  // 4. Turned oak capstan drum (lathe profile, y = 7..22)
  lathe(g, cx, cz, [
    [7, 3.6],
    [8, 3.4],
    [9, 2.9],
    [11, 2.6],
    [14, 2.6],
    [16, 2.9],
    [17, 3.5],
    [18, 4.1],
    [20, 4.2],
    [21, 3.8],
    [22, 3.1],
  ], oakDrum, 'timber');

  // Chamfered domed endgrain cap on top of drumhead (y = 22..23)
  for (let dz = -3; dz <= 3; dz += 1) {
    for (let dx = -3; dx <= 3; dx += 1) {
      const d = dx * dx + dz * dz;
      if (d <= 8.5) g.set(cx + dx, 22, cz + dz, oakEnd(dx, 22, dz), 'endgrain');
      if (d <= 4.2) g.set(cx + dx, 23, cz + dz, oakEnd(dx, 23, dz), 'endgrain');
    }
  }
  // Central brass cap pin
  g.set(cx, 24, cz, brassCol(cx, 24, cz), 'brass');
  g.set(cx - 1, 23, cz, brassCol(cx - 1, 23, cz), 'brass');

  // Forged iron reinforcing hoops around drumhead (y = 18 and y = 21)
  for (const hy of [18, 21]) {
    const hr = hy === 18 ? 4.25 : 3.9;
    for (let dz = -5; dz <= 5; dz += 1) {
      for (let dx = -5; dx <= 5; dx += 1) {
        const d = Math.hypot(dx, dz);
        if (d >= hr - 0.7 && d <= hr + 0.25) {
          g.set(cx + dx, hy, cz + dz, ironDark(cx + dx, hy, cz + dz), 'forged_metal');
        }
      }
    }
  }

  // 5. Hemp hawser wraps coiled neatly around the capstan waist (y = 10..15)
  for (let y = 10; y <= 15; y += 1) {
    const wr = y === 10 || y === 15 ? 3.25 : 3.05;
    for (let dz = -4; dz <= 4; dz += 1) {
      for (let dx = -4; dx <= 4; dx += 1) {
        const d = Math.hypot(dx, dz);
        if (d >= wr - 0.6 && d <= wr + 0.45) {
          g.set(cx + dx, y, cz + dz, hempCol(cx + dx, y, cz + dz), 'fabric');
        }
      }
    }
  }

  // 6. Three removable oak handspikes (capstan bars) seated in drumhead sockets
  const barDirs = [
    [-1, 0],
    [0, -1],
    [0.7, 0.7],
  ];
  for (let i = 0; i < barDirs.length; i += 1) {
    const [dx, dz] = barDirs[i];
    const len = i === 2 ? 7 : 8;
    const x1 = Math.round(cx + dx * (3 + len));
    const z1 = Math.round(cz + dz * (3 + len));
    const x0 = Math.round(cx + dx * 3);
    const z0 = Math.round(cz + dz * 3);
    strand(g, [[x0, 19, z0], [x1, 19, z1]], oakBar, 0, 'timber');
    strand(g, [[x0, 20, z0], [x1, 20, z1]], oakBar, 0, 'timber');
    // Iron ferrule tip at end of bar
    g.set(x1, 19, z1, ironLight(x1, 19, z1), 'iron');
    g.set(x1, 20, z1, ironDark(x1, 20, z1), 'iron');
    // Iron socket collar on drumhead
    g.set(x0, 19, z0, ironDark(x0, 19, z0), 'forged_metal');
    g.set(x0, 20, z0, ironDark(x0, 20, z0), 'forged_metal');
  }

  // 7. Stacked thick coiled hemp hawser beside the winch post (cx = 22, cz = 16)
  const rcx = 22;
  const rcz = 16;
  for (let layer = 0; layer < 3; layer += 1) {
    const ry = 3 + layer * 2;
    const outerR = layer === 0 ? 4.9 : layer === 1 ? 4.6 : 4.1;
    const innerR = layer === 0 ? 2.1 : layer === 1 ? 1.9 : 1.7;
    for (let y = ry; y <= ry + 1; y += 1) {
      const rBoost = y === ry ? 0 : -0.25;
      for (let dz = -5; dz <= 5; dz += 1) {
        for (let dx = -5; dx <= 5; dx += 1) {
          const d = Math.hypot(dx, dz);
          if (d >= innerR && d <= outerR + rBoost) {
            const vx = rcx + dx;
            const vz = rcz + dz;
            if (g.inBounds(vx, y, vz)) {
              const col = y === ry ? 0x8b704a : hempCol(vx, y, vz);
              g.set(vx, y, vz, col, 'fabric');
            }
          }
        }
      }
    }
  }
  // Hemp hawser tail running cleanly from winch waist down to the coil stack
  strand(g, [
    [13, 10, 13],
    [15, 8, 14],
    [17, 5, 15],
    [19, 4, 15],
  ], hempCol, 0, 'fabric');

  // 8. Forged-iron mooring chain draped continuously from winch base ring bolt to front plinth edge
  // Ring bolt eye on front of stone pedestal
  g.set(cx, 3, cz + 5, ironDark(cx, 3, cz + 5), 'forged_metal');
  g.set(cx, 4, cz + 5, ironLight(cx, 4, cz + 5), 'forged_metal');
  g.set(cx, 4, cz + 4, brassCol(cx, 4, cz + 4), 'brass');

  // Continuous draped chain path resting cleanly on the stone pad
  const chainPts = [
    [10, 3, 17],
    [11, 3, 19],
    [13, 3, 21],
    [17, 3, 22],
    [21, 3, 22],
    [23, 3, 21],
  ];
  strand(g, chainPts, ironDark, 0, 'forged_metal');
  // Alternating raised/widened link nodes along the chain so links read distinctly
  const linkNodes = [
    [10, 4, 18, 'v'],
    [12, 3, 20, 'h'],
    [14, 4, 21, 'v'],
    [16, 3, 22, 'h'],
    [18, 4, 22, 'v'],
    [20, 3, 22, 'h'],
    [22, 4, 21, 'v'],
  ];
  for (const [lx, ly, lz, kind] of linkNodes) {
    if (kind === 'v') {
      g.set(lx, ly, lz, ironLight(lx, ly, lz), 'iron');
      g.set(lx, 3, lz, ironDark(lx, 3, lz), 'forged_metal');
    } else if (g.inBounds(lx, ly, lz - 1)) {
      g.set(lx, ly, lz - 1, ironLight(lx, ly, lz - 1), 'iron');
    }
  }

  // Grounding safety
  g.pruneFloatingVoxels?.({ minY: 0 });

  return finish(id, g, ctx, {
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
