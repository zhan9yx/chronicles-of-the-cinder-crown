import { grid, paint, strand, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const id = 'fnd_edge_fallen_leaf_gutter_drift';
export const entryId = id;
export const nameZh = '路沿墙根枯叶与苔石积堆';
export const subGroup = 'weathering';
export const voxelSizeMeters = 0.05;

export const spec = Object.freeze({
  id,
  nameZh,
  subGroup,
  footprintM: Object.freeze([1.8, 0.7, 0.7]),
  worldRole: 'foundation_edge',
  zones: Object.freeze(['town', 'village', 'harbor']),
  voxelSizeMeters: 0.05,
  backAlignedZ: 0,
  flushBackFace: true,
  dryShell: true,
});

const DIM_X = 36;
const DIM_Y = 14;
const DIM_Z = 14;

function hash3(x, y, z, seed = 17) {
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

  // Quantized palettes (all >= 16 shades total across materials)
  const plinthAshlar = paint('ashlar', 0x76746e, { plane: 'xy', courseH: 3, blockW: 7, variance: 0.1 });
  const plinthTop = paint('ashlar', 0x85827a, { plane: 'xz', blockW: 7, blockD: 4, variance: 0.09 });
  const plinthDamp = paint('ashlar', 0x52514b, { plane: 'xy', courseH: 3, blockW: 7, variance: 0.09 });
  const curbStone = paint('ashlar', 0x6c6d6b, { plane: 'xz', blockW: 6, blockD: 3, variance: 0.11 });
  const gutterStone = paint('ashlar', 0x4b4c49, { variance: 0.08 });
  const humusSoil = paint('plaster', 0x3b2e23, { variance: 0.11 });
  const twigTimber = paint('timber', 0x4e3927, { plane: 'xy', plankW: 2, plankLen: 8, variance: 0.12 });
  const twigEnd = paint('endgrain', 0x826547, { variance: 0.1 });
  const mossPaint = (x, y, z) => {
    const h = hash3(x, y, z, 43);
    if (h < 0.25) return 0x2f492a;
    if (h < 0.55) return 0x3d5c35;
    if (h < 0.82) return 0x4c6e3f;
    return 0x5d7d4a;
  };
  const leafColors = [
    0x7c4322, // deep russet
    0x935126, // burnt sienna
    0xab672c, // autumn copper
    0xc08236, // amber ochre
    0xcf9b48, // dry gold
    0x69381f, // wet chestnut
    0x855a30, // faded umber
    0x6f5a35, // olive brown
    0xa04224, // muted rust
    0x593722, // damp dark leaf
  ];
  const leafPaint = (x, y, z) => {
    const idx = Math.floor(hash3(x, y, z, 91) * leafColors.length);
    return leafColors[idx];
  };

  // 1. Rear flush wall-base plinth (z = 0..2, y = 0..10) with stepped lower footing (z = 0..3, y = 0..3)
  for (let x = 0; x < DIM_X; x += 1) {
    for (let y = 0; y <= 10; y += 1) {
      for (let z = 0; z <= 2; z += 1) {
        // Subtle chamfer on upper-front edge of plinth cap
        if (y === 10 && z === 2 && (x === 0 || x === DIM_X - 1 || hash3(x, y, z, 5) > 0.78)) {
          continue;
        }
        const isCap = y === 10;
        const isDamp = y <= 3;
        const col = isCap ? plinthTop(x, y, z) : isDamp ? plinthDamp(x, y, z) : plinthAshlar(x, y, z);
        g.set(x, y, z, col, isCap || y >= 4 ? 'ashlar' : 'stone');
      }
    }
    // Lower projecting footing apron
    for (let y = 0; y <= 3; y += 1) {
      if (y === 3 && hash3(x, y, 3, 19) > 0.85) continue;
      const col = plinthDamp(x, y, 3);
      g.set(x, y, 3, col, 'stone');
    }
    // Thin chamfered upper drip ledge course at y = 9, z = 3 (intermittent worn edge)
    if (x >= 1 && x <= DIM_X - 2) {
      const chip = hash3(x, 9, 3, 29);
      if (chip > 0.14) {
        g.set(x, 9, 3, chip > 0.7 ? plinthTop(x, 9, 3) : plinthAshlar(x, 9, 3), 'ashlar');
      }
    }
  }

  // 2. Grounded street gutter channel (y = 0, z = 4..10) and front cobble curb (z = 11..13)
  for (let x = 0; x < DIM_X; x += 1) {
    for (let z = 4; z <= 10; z += 1) {
      const isMortar = (x % 5 === 0 && z >= 6) || z === 10;
      const h = hash3(x, 0, z, 37);
      const col = isMortar ? humusSoil(x, 0, z) : (h > 0.62 ? gutterStone(x, 0, z) : plinthDamp(x, 0, z));
      g.set(x, 0, z, col, isMortar ? 'soil' : 'stone');
    }
    // Low front curb stones along z = 11..13
    for (let z = 11; z <= 13; z += 1) {
      // Slight worn dip in middle of gutter curb
      const dip = x >= 15 && x <= 21 && z === 13 && hash3(x, 1, z, 61) > 0.5;
      g.set(x, 0, z, curbStone(x, 0, z), 'ashlar');
      if (!dip && (z === 11 || z === 12)) {
        const edgeChip = z === 11 && hash3(x, 1, 11, 71) < 0.12;
        if (!edgeChip) {
          g.set(x, 1, z, curbStone(x, 1, z), 'ashlar');
        }
      }
      if (z === 12 && x % 7 !== 0 && hash3(x, 2, z, 77) > 0.35) {
        g.set(x, 2, z, curbStone(x, 2, z), 'ashlar');
      }
    }
  }

  // 3. Anchored mossy corner stones / small boulders tucked at wall base
  const mossyRocks = [
    { cx: 4, cz: 5, rx: 3.1, rz: 2.3, h: 4 },
    { cx: 29, cz: 5, rx: 3.6, rz: 2.6, h: 5 },
    { cx: 17, cz: 10, rx: 2.1, rz: 1.6, h: 2 },
  ];
  for (const r of mossyRocks) {
    for (let y = 1; y <= r.h; y += 1) {
      const shrink = 1 - (y - 1) / (r.h + 1.8);
      for (let dz = -4; dz <= 4; dz += 1) {
        for (let dx = -4; dx <= 4; dx += 1) {
          const nx = dx / (r.rx * shrink);
          const nz = dz / (r.rz * shrink);
          const d2 = nx * nx + nz * nz;
          if (d2 > 1.0 + (hash3(r.cx + dx, y, r.cz + dz, 83) - 0.5) * 0.25) continue;
          const vx = r.cx + dx;
          const vz = r.cz + dz;
          if (!g.inBounds(vx, y, vz) || vz < 2) continue;
          const onTop = y === r.h || (y >= r.h - 1 && hash3(vx, y, vz, 89) > 0.55);
          const col = onTop && hash3(vx, y, vz, 97) > 0.35
            ? mossPaint(vx, y, vz)
            : plinthAshlar(vx, y, vz);
          g.set(vx, y, vz, col, onTop && hash3(vx, y, vz, 97) > 0.35 ? 'foliage' : 'stone');
        }
      }
    }
  }

  // 4. Layered autumn leaf drift banked smoothly against the wall plinth (z = 2..11)
  for (let x = 0; x < DIM_X; x += 1) {
    // Two organic drift mounds flanking a shallower trough
    const moundA = Math.exp(-Math.pow((x - 9) / 7.5, 2)) * 4.4;
    const moundB = Math.exp(-Math.pow((x - 24) / 6.8, 2)) * 4.0;
    const moundC = Math.exp(-Math.pow((x - 33) / 4.2, 2)) * 2.4;
    const baseWallDrift = 1.6 + Math.max(moundA, moundB, moundC);

    for (let z = 3; z <= 11; z += 1) {
      const distFromWall = (z - 3) / 7.5;
      const falloff = Math.max(0, 1 - distFromWall * distFromWall * 1.15);
      const ripple = (hash3(x, 1, z, 103) - 0.5) * 1.2;
      const driftH = Math.floor(baseWallDrift * falloff + ripple);

      for (let y = 1; y <= Math.min(6, driftH); y += 1) {
        if (!g.inBounds(x, y, z)) continue;
        // Do not overwrite mossy boulders completely
        if (g.isSolid(x, y, z)) continue;
        // Leaf mold soil beneath thickest back layers
        const isBaseMold = y === 1 && z <= 6 && hash3(x, y, z, 107) > 0.4;
        const col = isBaseMold ? humusSoil(x, y, z) : leafPaint(x, y, z);
        g.set(x, y, z, col, isBaseMold ? 'soil' : 'foliage');
      }

      // Scattered thin single-voxel leaves extending into gutter channel (y = 1)
      if (z >= 7 && z <= 10 && !g.isSolid(x, 1, z) && hash3(x, 1, z, 113) > 0.58) {
        g.set(x, 1, z, leafPaint(x, 1, z), 'foliage');
      }
    }
  }

  // 5. Damp moss cushions creeping up plinth joints and base corners
  for (let x = 1; x < DIM_X - 1; x += 1) {
    for (let y = 1; y <= 6; y += 1) {
      const joint = x % 7 === 0 || x % 7 === 1 || y === 3;
      if (!joint) continue;
      if (hash3(x, y, 3, 127) > 0.52) {
        g.set(x, y, 3, mossPaint(x, y, 3), 'foliage');
        if (y <= 3 && !g.isSolid(x, y, 4) && hash3(x, y, 4, 131) > 0.6) {
          g.set(x, y, 4, mossPaint(x, y, 4), 'foliage');
        }
      }
    }
  }

  // 6. Grounded fallen twigs and dry branches resting cleanly across the leaf drift
  const twigRuns = [
    [[5, 4, 4], [10, 3, 6], [14, 1, 8]],
    [[11, 2, 5], [13, 2, 8]],
    [[20, 4, 4], [25, 3, 6], [28, 2, 8]],
    [[26, 4, 5], [31, 2, 7]],
    [[3, 2, 8], [7, 1, 9]],
  ];
  for (const pts of twigRuns) {
    strand(g, pts, twigTimber, 0, 'timber');
    const last = pts[pts.length - 1];
    if (g.inBounds(last[0], last[1], last[2])) {
      g.set(last[0], last[1], last[2], twigEnd(last[0], last[1], last[2]), 'endgrain');
    }
  }

  // Guarantee continuous grounding to y = 0 (zero floating leaves/twigs)
  for (let x = 0; x < DIM_X; x += 1) {
    for (let z = 0; z < DIM_Z; z += 1) {
      for (let y = 1; y < DIM_Y; y += 1) {
        if (g.isSolid(x, y, z) && !g.isSolid(x, y - 1, z)) {
          // Connect unsupported twig/leaf cell straight down to nearest solid
          let fy = y - 1;
          while (fy >= 0 && !g.isSolid(x, fy, z)) {
            g.set(x, fy, z, humusSoil(x, fy, z), 'soil');
            fy -= 1;
          }
        }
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
