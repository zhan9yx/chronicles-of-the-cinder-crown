import { grid, paint, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const id = 'fnd_edge_salt_crust_harbor_plinth';
export const entryId = id;
export const nameZh = '港口盐渍藤壶石砌墙基';
export const subGroup = 'weathering';
export const voxelSizeMeters = 0.05;

export const spec = Object.freeze({
  id,
  nameZh,
  subGroup,
  footprintM: Object.freeze([1.9, 1.0, 0.6]),
  worldRole: 'foundation_edge',
  zones: Object.freeze(['harbor']),
  voxelSizeMeters: 0.05,
  backAlignedZ: 0,
  flushBackFace: true,
  dryShell: true,
});

const DIM_X = 38;
const DIM_Y = 20;
const DIM_Z = 12;

function hash3(x, y, z, seed = 23) {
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

  // Quantized masonry, salt efflorescence, barnacle & kelp palettes (strictly dry-shell)
  const dryGranite = paint('ashlar', 0x7b7f82, { plane: 'xy', courseH: 4, blockW: 8, variance: 0.1 });
  const dryCap = paint('ashlar', 0x8b8f91, { plane: 'xz', blockW: 8, blockD: 5, variance: 0.09 });
  const midGranite = paint('ashlar', 0x5c6266, { plane: 'xy', courseH: 4, blockW: 8, variance: 0.1 });
  const wetGranite = paint('ashlar', 0x3b4246, { variance: 0.09 });
  const saltPaint = (x, y, z) => {
    const h = hash3(x, y, z, 41);
    if (h < 0.35) return 0xc7cac4;
    if (h < 0.72) return 0xd7d9d2;
    return 0xe3e4dc;
  };
  const barnaclePaint = (x, y, z) => {
    const h = hash3(x, y, z, 59);
    if (h < 0.32) return 0x8e8d83;
    if (h < 0.68) return 0xa7a59a;
    return 0xbcb9ad;
  };
  const kelpMoss = (x, y, z) => {
    const h = hash3(x, y, z, 73);
    if (h < 0.34) return 0x2a4431;
    if (h < 0.68) return 0x36543b;
    return 0x456544;
  };
  const gravelPaint = paint('plaster', 0x67655d, { variance: 0.12 });
  const ironDark = paint('metal', 0x3a3d40, { variance: 0.08 });
  const ironRust = paint('metal', 0x5c4637, { variance: 0.1 });

  // 1. Stepped harbor masonry plinth (flush rear at z = 0)
  for (let x = 0; x < DIM_X; x += 1) {
    // Upper vertical wall body (y = 0..19, z = 0..4)
    for (let y = 0; y < DIM_Y; y += 1) {
      for (let z = 0; z <= 4; z += 1) {
        const isCap = y >= 18;
        let col;
        let mat = 'ashlar';
        if (isCap) {
          col = dryCap(x, y, z);
        } else if (y <= 5) {
          col = wetGranite(x, y, z);
          mat = 'stone';
        } else if (y <= 11) {
          col = midGranite(x, y, z);
        } else {
          col = dryGranite(x, y, z);
        }
        // Darkened mortar joints on front face
        const mortar = (y % 4 === 0) || ((x + (Math.floor(y / 4) & 1) * 4) % 8 === 0);
        if (mortar && z === 4 && y < 18) {
          col = y <= 6 ? 0x2c3235 : 0x484d50;
        }
        g.set(x, y, z, col, mat);
      }
    }

    // Upper drip-course coping lip (y = 18..19, z = 5)
    for (let y = 18; y <= 19; y += 1) {
      if (hash3(x, y, 5, 11) < 0.08 && y === 19) continue; // subtle weathered chip
      g.set(x, y, 5, y === 19 ? dryCap(x, y, 5) : dryGranite(x, y, 5), 'ashlar');
    }

    // Mid battered masonry step (y = 0..10, z = 5..6)
    for (let y = 0; y <= 10; y += 1) {
      const zMax = y === 10 ? 5 : 6;
      for (let z = 5; z <= zMax; z += 1) {
        if (y === 10 && hash3(x, y, z, 17) < 0.1) continue;
        const col = y <= 5 ? wetGranite(x, y, z) : (y === 10 ? dryGranite(x, y, z) : midGranite(x, y, z));
        g.set(x, y, z, col, y <= 5 ? 'stone' : 'ashlar');
      }
    }

    // Lower tidal footing apron (y = 0..4, z = 7..8)
    for (let y = 0; y <= 4; y += 1) {
      const zMax = y === 4 ? 7 : 8;
      for (let z = 7; z <= zMax; z += 1) {
        const isEnd = x === 0 || x === DIM_X - 1;
        if (isEnd && z === 8 && y >= 3) continue;
        const col = y === 4 && z === 7 ? midGranite(x, y, z) : wetGranite(x, y, z);
        g.set(x, y, z, col, 'stone');
      }
    }
  }

  // 2. Heavy corner quay bumper block at left edge (x = 0..5, y = 0..7, z = 7..10)
  for (let x = 0; x <= 5; x += 1) {
    for (let y = 0; y <= 7; y += 1) {
      for (let z = 7; z <= 10; z += 1) {
        if (y === 7 && (x === 0 || x === 5 || z === 10)) continue;
        if (x === 5 && z === 10 && y >= 5) continue;
        const col = y <= 4 ? wetGranite(x, y, z) : midGranite(x, y, z);
        g.set(x, y, z, col, 'stone');
      }
    }
  }

  // 3. Crystalline white-cream salt crust / efflorescence tide line (y = 5..12)
  for (let x = 0; x < DIM_X; x += 1) {
    const tideWave = Math.round(Math.sin(x * 0.28) * 1.4 + Math.cos(x * 0.13) * 0.8);
    const bandY = 7 + tideWave;
    for (let y = Math.max(4, bandY - 2); y <= Math.min(13, bandY + 4); y += 1) {
      const frontZ = y <= 4 ? 8 : y <= 9 ? 6 : 4;
      const prob = hash3(x, y, frontZ, 31);
      // Horizontal mineral rim strongest at tide line, dripping downward along mortar joints
      const isRim = Math.abs(y - bandY) <= 1;
      const isJoint = x % 8 === 0 || x % 8 === 1;
      if ((isRim && prob > 0.36) || (isJoint && y <= bandY + 3 && prob > 0.42) || (y > bandY && prob > 0.82)) {
        g.set(x, y, frontZ, saltPaint(x, y, frontZ), 'plaster');
        if (isRim && prob > 0.72 && frontZ + 1 < DIM_Z && !g.isSolid(x, y, frontZ + 1)) {
          g.set(x, y, frontZ + 1, saltPaint(x, y, frontZ + 1), 'plaster');
        }
      }
    }
    // Salt crust rim on flat ledge tops (y = 4, z = 8 and y = 10, z = 6)
    if (hash3(x, 4, 8, 47) > 0.48) {
      g.set(x, 4, 8, saltPaint(x, 4, 8), 'plaster');
    }
    if (hash3(x, 10, 6, 53) > 0.56) {
      g.set(x, 10, 6, saltPaint(x, 10, 6), 'plaster');
    }
  }

  // 4. Clustered barnacle colonies on lower tidal band (y = 1..5, z = 8..9 and bumper)
  const barnacleClusters = [
    { cx: 8, cy: 2, r: 2.8 },
    { cx: 15, cy: 3, r: 2.5 },
    { cx: 23, cy: 2, r: 3.1 },
    { cx: 31, cy: 3, r: 2.9 },
    { cx: 3, cy: 3, r: 2.6 },
  ];
  for (const c of barnacleClusters) {
    for (let dy = -2; dy <= 2; dy += 1) {
      for (let dx = -3; dx <= 3; dx += 1) {
        const vx = c.cx + dx;
        const vy = c.cy + dy;
        if (vx < 0 || vx >= DIM_X || vy < 1 || vy > 5) continue;
        if (dx * dx + dy * dy > c.r * c.r) continue;
        const h = hash3(vx, vy, 9, 67);
        if (h < 0.38) continue;
        const bz = vx <= 5 && vy <= 6 ? 11 : 9;
        if (bz >= DIM_Z) continue;
        g.set(vx, vy, bz, barnaclePaint(vx, vy, bz), 'stone');
      }
    }
  }

  // 5. Damp olive-emerald kelp / sea-moss skirt tufts along wet base
  for (let x = 0; x < DIM_X; x += 1) {
    for (let y = 0; y <= 4; y += 1) {
      const bz = x <= 5 ? 10 : 8;
      const h = hash3(x, y, bz, 83);
      if (y <= 2 && h > 0.62) {
        g.set(x, y, bz, kelpMoss(x, y, bz), 'foliage');
        if (bz + 1 < DIM_Z && y <= 1 && h > 0.8 && !g.isSolid(x, y, bz + 1)) {
          g.set(x, y, bz + 1, kelpMoss(x, y, bz + 1), 'foliage');
        }
      }
    }
  }

  // 6. Weathered forged-iron mooring bracket & ring bolted into upper mid masonry
  const mx = 22;
  const my = 13;
  for (let y = my; y <= my + 3; y += 1) {
    for (let x = mx; x <= mx + 2; x += 1) {
      g.set(x, y, 5, (x === mx + 1 && y === my + 1) ? ironRust(x, y, 5) : ironDark(x, y, 5), 'forged_metal');
    }
  }
  // Iron ring hanging vertically against masonry (fully supported)
  g.set(mx + 1, my + 1, 6, ironDark(mx + 1, my + 1, 6), 'iron');
  g.set(mx + 1, my, 6, ironRust(mx + 1, my, 6), 'iron');
  g.set(mx, my - 1, 6, ironDark(mx, my - 1, 6), 'iron');
  g.set(mx + 2, my - 1, 6, ironDark(mx + 2, my - 1, 6), 'iron');
  g.set(mx + 1, my - 2, 6, ironDark(mx + 1, my - 2, 6), 'iron');
  // Connect ring bottom to masonry so zero overhang
  g.set(mx + 1, my - 2, 5, ironRust(mx + 1, my - 2, 5), 'forged_metal');
  g.set(mx, my - 1, 5, ironDark(mx, my - 1, 5), 'forged_metal');
  g.set(mx + 2, my - 1, 5, ironDark(mx + 2, my - 1, 5), 'forged_metal');

  // 7. Grounded harbor gravel, shell sand, and wet pebbles skirt at y = 0 (z = 8..11)
  for (let x = 0; x < DIM_X; x += 1) {
    for (let z = 9; z < DIM_Z; z += 1) {
      if (g.isSolid(x, 0, z)) continue;
      const h = hash3(x, 0, z, 101);
      if (z === 9 || h > 0.25) {
        g.set(x, 0, z, h > 0.72 ? barnaclePaint(x, 0, z) : gravelPaint(x, 0, z), h > 0.72 ? 'stone' : 'sand');
      }
      if (z === 9 && h > 0.8 && !g.isSolid(x, 1, z)) {
        g.set(x, 1, z, wetGranite(x, 1, z), 'stone');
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
