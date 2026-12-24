import { grid, paint, strand, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'u_sec_harbor_timber_fender_pile';

export const spec = Object.freeze({
  id: entryId,
  nameZh: '包铁橡木防撞护岸排桩',
  subGroup: 'harbor',
  footprintM: Object.freeze([1.8, 1.8, 0.75]),
  worldRole: 'harbor_prop',
  zones: Object.freeze(['harbor']),
  voxelSizeMeters: 0.05,
  dryShell: true,
});

const VOXEL_SIZE = 0.05;
const DIM_X = 36;
const DIM_Y = 36;
const DIM_Z = 15;

function hash2(x, y, z, seed = 11) {
  let h = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(z | 0, 2147483647) + Math.imul(seed | 0, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

export function build(id = entryId, ctx = {}) {
  const g = grid(DIM_X, DIM_Y, DIM_Z, VOXEL_SIZE);

  // Palettes (all quantized via paint() or discrete curated shades)
  const stoneDry = paint('ashlar', 0x6f7378, { plane: 'xy', courseH: 3, blockW: 8, variance: 0.09 });
  const stoneTop = paint('ashlar', 0x7e8388, { plane: 'xz', blockW: 7, blockD: 5, variance: 0.08 });
  const stoneWet = paint('ashlar', 0x454c50, { plane: 'xy', courseH: 3, blockW: 8, variance: 0.09 });
  const oakDry = paint('timber', 0x7d5d3f, { plane: 'xy', plankW: 3, plankLen: 14, variance: 0.1 });
  const oakWaler = paint('timber', 0x6f5136, { plane: 'xy', plankW: 3, plankLen: 16, variance: 0.09 });
  const oakWet = paint('timber', 0x3b332b, { plane: 'xy', plankW: 3, plankLen: 12, variance: 0.1 });
  const oakEnd = paint('endgrain', 0x8e6b48, { variance: 0.1 });
  const ironDark = paint('metal', 0x383d42, { variance: 0.08 });
  const ironEdge = paint('metal', 0x525960, { variance: 0.07 });
  const mossPaint = (x, y, z) => {
    const h = hash2(x, y, z, 41);
    return h < 0.35 ? 0x365031 : h < 0.7 ? 0x44613c : 0x526e45;
  };
  const barnacleColor = (x, y, z) => (hash2(x, y, z, 73) < 0.5 ? 0xa3a196 : 0x8b8a80);

  // 1. Grounded stone footing strip (y = 0..4, full width x = 0..35, z = 2..12)
  for (let y = 0; y <= 4; y += 1) {
    for (let z = 2; z <= 12; z += 1) {
      for (let x = 0; x <= 35; x += 1) {
        // Chamfer upper outer edges and slight corner bevels
        if (y === 4 && (z === 2 || z === 12)) continue;
        if (y === 4 && (x === 0 || x === 35)) continue;
        if ((x === 0 || x === 35) && (z === 2 || z === 12)) continue;

        const isWet = y <= 2;
        let col = y === 4 ? stoneTop(x, y, z) : isWet ? stoneWet(x, y, z) : stoneDry(x, y, z);
        let mat = y === 4 ? 'ashlar' : 'stone';

        // Subtle stone mortar darkening
        if (y === 2 && (x % 9 === 0 || x % 9 === 1) && z >= 11) {
          col = 0x343a3e;
        }
        g.set(x, y, z, col, mat);
      }
    }
  }

  // Footing curb end caps and lower stone toe apron
  for (let x = 2; x <= 33; x += 1) {
    const isCorner = x === 2 || x === 33;
    const h = hash2(x, 0, 13, 19);
    if (!isCorner) {
      g.set(x, 0, 13, h > 0.65 ? 0x4b5154 : 0x3b4144, 'stone');
      if (x >= 4 && x <= 31 && x % 9 === 0) {
        g.set(x, 1, 13, 0x464c4f, 'stone');
      }
    }
    if (x >= 3 && x <= 32) {
      g.set(x, 0, 1, h > 0.5 ? 0x42484c : 0x393f43, 'stone');
    }
  }

  // 2. Four heavy vertical oak fender piles with octagonal chamfered cross-section
  const piles = [
    { cx: 4, cz: 7, topY: 32, bandY: 29, r: 2.7 },
    { cx: 13, cz: 7, topY: 35, bandY: 31, r: 2.8 },
    { cx: 22, cz: 7, topY: 33, bandY: 30, r: 2.75 },
    { cx: 31, cz: 7, topY: 31, bandY: 28, r: 2.65 },
  ];

  for (const p of piles) {
    // Pile shaft from y = 2 (embedded inside footing) to topY
    for (let y = 2; y <= p.topY; y += 1) {
      // Slight taper near the very top cap
      const effR = y === p.topY ? p.r - 0.55 : y >= p.topY - 1 ? p.r - 0.2 : p.r;
      for (let dz = -3; dz <= 3; dz += 1) {
        for (let dx = -3; dx <= 3; dx += 1) {
          const d2 = dx * dx + dz * dz;
          // Octagonal crisp chamfer instead of blocky square
          const manh = Math.abs(dx) + Math.abs(dz);
          if (d2 > effR * effR || manh > Math.floor(effR) + 2) continue;

          const vx = p.cx + dx;
          const vz = p.cz + dz;
          let col;
          let mat = 'timber';

          if (y === p.topY) {
            col = oakEnd(vx - p.cx, y, vz - p.cz);
            mat = 'endgrain';
          } else if (y >= p.bandY - 1 && y <= p.bandY) {
            // Forged iron head band collar
            col = y === p.bandY ? ironEdge(vx, y, vz) : ironDark(vx, y, vz);
            mat = 'forged_metal';
          } else if (y <= 11) {
            // Tidal darkening zone
            const t = hash2(vx, y, vz, 31);
            col = y <= 7 ? (t < 0.4 ? 0x2f2a24 : 0x3b342c) : oakWet(vx, y, vz);
            if (y <= 8 && Math.abs(dz) >= 2 && t > 0.8) {
              col = barnacleColor(vx, y, vz);
              mat = 'stone';
            } else if (y >= 4 && y <= 10 && t > 0.72 && (dx === -2 || dx === 2 || dz >= 2)) {
              col = mossPaint(vx, y, vz);
              mat = 'foliage';
            }
          } else {
            // Dry weathered oak with vertical grain modulation
            const grain = Math.sin(vx * 1.9 + vz * 1.3) * 0.5 + 0.5;
            col = grain > 0.7 ? 0x8a6747 : oakDry(vx, y, vz);
            // Subtle darker weather check lines
            if (hash2(vx, Math.floor(y / 3), vz, 57) > 0.88) {
              col = 0x5c432d;
            }
          }
          g.set(vx, y, vz, col, mat);
        }
      }
    }

    // Iron band rivets on head band
    for (const [rx, rz] of [
      [p.cx, p.cz + 3],
      [p.cx, p.cz - 3],
      [p.cx - 2, p.cz + 2],
      [p.cx + 2, p.cz + 2],
    ]) {
      if (g.inBounds(rx, p.bandY, rz)) {
        g.set(rx, p.bandY, rz, 0x677078, 'iron');
      }
    }

    // Stone collar wedge around pile base on top of footing
    for (let dz = -3; dz <= 3; dz += 1) {
      for (let dx = -3; dx <= 3; dx += 1) {
        const d = Math.abs(dx) + Math.abs(dz);
        if (d >= 3 && d <= 4) {
          const vx = p.cx + dx;
          const vz = p.cz + dz;
          if (!g.isSolid(vx, 5, vz) && hash2(vx, 5, vz, 61) > 0.28) {
            g.set(vx, 4, vz, mossPaint(vx, 4, vz), 'foliage');
          }
        }
      }
    }

    // Lower forged-iron reinforcing band above footing
    for (let y = 9; y <= 10; y += 1) {
      for (let dz = -3; dz <= 3; dz += 1) {
        for (let dx = -3; dx <= 3; dx += 1) {
          const d2 = dx * dx + dz * dz;
          if (d2 >= 5.2 && d2 <= 9.2 && Math.abs(dx) + Math.abs(dz) <= 4) {
            g.set(p.cx + dx, y, p.cz + dz, y === 10 ? ironEdge(p.cx + dx, y, p.cz + dz) : ironDark(p.cx + dx, y, p.cz + dz), 'iron');
          }
        }
      }
    }
  }

  // 3. Front horizontal oak cross-walers (rubbing timbers) bolted to all 4 piles
  const walers = [
    { y0: 14, y1: 17, z0: 10, z1: 12 },
    { y0: 24, y1: 27, z0: 10, z1: 12 },
  ];
  for (const w of walers) {
    for (let y = w.y0; y <= w.y1; y += 1) {
      for (let z = w.z0; z <= w.z1; z += 1) {
        for (let x = 1; x <= 34; x += 1) {
          // Crisp chamfer on top/bottom front edges
          if (z === w.z1 && (y === w.y0 || y === w.y1)) {
            if (x === 1 || x === 34) continue;
            // Subtle bevel along front rubbing face
            g.set(x, y, z, 0x62462e, 'timber');
            continue;
          }
          if (x === 1 || x === 34) {
            g.set(x, y, z, oakEnd(x, y, z), 'endgrain');
          } else {
            const rubWear = z === w.z1 && y >= w.y0 + 1 && y <= w.y1 - 1;
            const col = rubWear ? 0x8d6c4d : oakWaler(x, y, z);
            g.set(x, y, z, col, 'timber');
          }
        }
      }
    }

    // Forged-iron strap plates & bolt heads at every pile intersection
    for (const p of piles) {
      for (let y = w.y0; y <= w.y1; y += 1) {
        for (let dx = -1; dx <= 1; dx += 1) {
          g.set(p.cx + dx, y, w.z1, ironDark(p.cx + dx, y, w.z1), 'forged_metal');
        }
      }
      // Raised square iron bolt heads protruding to z = w.z1 + 1
      g.set(p.cx, w.y0 + 1, w.z1 + 1, 0x656e76, 'iron');
      g.set(p.cx, w.y1 - 1, w.z1 + 1, 0x5c646b, 'iron');
      // Brass washer glint on upper center bolt
      if (w.y0 === 24) {
        g.set(p.cx, w.y0 + 1, w.z1 + 1, 0x9b824d, 'brass');
      }
    }
  }

  // 4. Rear horizontal bracing beam (y = 19..22, z = 2..4)
  for (let y = 19; y <= 22; y += 1) {
    for (let z = 2; z <= 4; z += 1) {
      for (let x = 2; x <= 33; x += 1) {
        if (z === 2 && (y === 19 || y === 22) && (x === 2 || x === 33)) continue;
        if (x === 2 || x === 33) {
          g.set(x, y, z, oakEnd(x, y, z), 'endgrain');
        } else {
          g.set(x, y, z, oakWaler(x, y, z), 'timber');
        }
      }
    }
  }
  // Rear iron tie plates & bolts
  for (const p of piles) {
    for (let y = 19; y <= 22; y += 1) {
      g.set(p.cx, y, 2, ironDark(p.cx, y, 2), 'forged_metal');
    }
    g.set(p.cx, 20, 1, 0x5c646b, 'iron');
    g.set(p.cx, 21, 1, 0x4f565d, 'iron');
  }

  // 5. Diagonal iron tie-rod braces spanning between outer/inner piles on rear face
  strand(g, [[5, 11, 3], [12, 19, 3]], ironDark, 0, 'iron');
  strand(g, [[23, 19, 3], [30, 11, 3]], ironDark, 0, 'iron');
  strand(g, [[14, 15, 3], [21, 22, 3]], ironEdge, 0, 'forged_metal');

  // 6. Small vertical timber chock blocks flanking inner piles under top waler
  for (const p of [piles[1], piles[2]]) {
    g.box(p.cx - 1, 18, 10, p.cx + 1, 23, 10, oakWet, 'timber');
  }

  // 7. Extra grounded moss clumps along footing joints
  for (let x = 1; x <= 34; x += 1) {
    for (const z of [10, 11]) {
      if (hash2(x, 4, z, 97) > 0.78 && !g.isSolid(x, 5, z)) {
        g.set(x, 4, z, mossPaint(x, 4, z), 'foliage');
      }
    }
  }

  // Grounding safety: ensure continuous y = 0 support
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
