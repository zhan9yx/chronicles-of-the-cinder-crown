import { grid, paint, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const id = 'fnd_edge_stepped_boulder_foundation_shim';
export const entryId = id;
export const nameZh = '荒野木石屋基块石垫脚组';
export const subGroup = 'weathering';
export const voxelSizeMeters = 0.05;

export const spec = Object.freeze({
  id,
  nameZh,
  subGroup,
  footprintM: Object.freeze([1.9, 0.9, 0.7]),
  worldRole: 'foundation_edge',
  zones: Object.freeze(['wilderness', 'village', 'highland']),
  voxelSizeMeters: 0.05,
  backAlignedZ: 0,
  flushBackFace: true,
  dryShell: true,
});

const DIM_X = 38;
const DIM_Y = 18;
const DIM_Z = 14;

function hash3(x, y, z, seed = 31) {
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

  // Palettes
  const soilDark = paint('plaster', 0x4b3b2c, { variance: 0.12 });
  const soilLight = paint('plaster', 0x624f3a, { variance: 0.1 });
  const fieldstone = paint('ashlar', 0x6f6e68, { variance: 0.11 });
  const fieldstoneDark = paint('ashlar', 0x52514d, { variance: 0.1 });
  const slateShim = paint('ashlar', 0x4b4f53, { plane: 'xz', blockW: 5, blockD: 4, variance: 0.09 });
  const oakBeam = paint('timber', 0x745539, { plane: 'xy', plankW: 3, plankLen: 16, variance: 0.1 });
  const oakEnd = paint('endgrain', 0x91704d, { variance: 0.1 });
  const oakWedge = paint('timber', 0x876442, { plane: 'xy', plankW: 2, plankLen: 6, variance: 0.08 });
  const ironStrap = paint('metal', 0x3b3f44, { variance: 0.08 });
  const mossPaint = (x, y, z) => {
    const h = hash3(x, y, z, 53);
    if (h < 0.34) return 0x324f2b;
    if (h < 0.7) return 0x446539;
    return 0x567746;
  };

  // 1. Sloped earth bank & compacted subsoil pad rising from left (x=0) to right (x=37)
  for (let x = 0; x < DIM_X; x += 1) {
    const slopeBase = Math.round((x / (DIM_X - 1)) * 5.2);
    for (let z = 0; z < DIM_Z; z += 1) {
      const zTaper = z <= 5 ? 1 : Math.max(0, 1 - (z - 5) / 8.0);
      const bankH = Math.max(0, Math.floor(slopeBase * zTaper));
      for (let y = 0; y <= bankH; y += 1) {
        if (y === 0 && z >= 12 && hash3(x, 0, z, 11) > 0.6) continue;
        const h = hash3(x, y, z, 17);
        const isStone = h > 0.84;
        const col = isStone ? fieldstoneDark(x, y, z) : (y === bankH ? soilLight(x, y, z) : soilDark(x, y, z));
        g.set(x, y, z, col, isStone ? 'stone' : 'soil');
      }
      // Always ground front base under boulders
      if (z <= 9 && !g.isSolid(x, 0, z)) {
        g.set(x, 0, z, soilDark(x, 0, z), 'soil');
      }
    }
  }

  // Helper to stamp a faceted fieldstone boulder anchored straight down
  function stampBoulder(cx, cz, y0, y1, rx, rz, seed, flatTop = false) {
    for (let y = y0; y <= y1; y += 1) {
      const t = (y - y0) / Math.max(1, y1 - y0);
      const bulge = flatTop
        ? (y === y1 ? 0.86 : 1.0 - Math.pow(Math.max(0, t - 0.5), 2) * 0.45)
        : Math.sin(Math.min(1, t * 0.9 + 0.15) * Math.PI) * 0.25 + 0.82;
      for (let dz = -Math.ceil(rz) - 1; dz <= Math.ceil(rz) + 1; dz += 1) {
        for (let dx = -Math.ceil(rx) - 1; dx <= Math.ceil(rx) + 1; dx += 1) {
          const vx = Math.round(cx + dx);
          const vz = Math.round(cz + dz);
          if (!g.inBounds(vx, y, vz)) continue;
          const jitter = (hash3(vx, y, vz, seed) - 0.5) * 0.22;
          const nd = (dx * dx) / ((rx * bulge) ** 2) + (dz * dz) / ((rz * bulge) ** 2);
          if (nd > 1.0 + jitter) continue;
          const col = y <= y0 + 2 ? fieldstoneDark(vx, y, vz) : fieldstone(vx, y, vz);
          g.set(vx, y, vz, col, 'stone');
        }
      }
    }
  }

  // 2. Three stepped boulder foundation piers bridging the slope up to flat top y = 11
  // Left tall stacked pier (x = 2..11)
  stampBoulder(6.5, 4.5, 0, 5, 5.2, 4.6, 101, true);
  stampBoulder(6.2, 4.2, 6, 10, 4.3, 3.8, 107, true);
  // Center broad anchor pier (x = 13..24)
  stampBoulder(18.5, 4.8, 0, 6, 6.0, 5.0, 113, true);
  stampBoulder(18.2, 4.0, 7, 10, 4.8, 3.8, 127, true);
  // Right shorter seated boulder pier (x = 26..35)
  stampBoulder(30.5, 4.5, 2, 7, 5.0, 4.5, 131, true);
  stampBoulder(30.5, 4.0, 8, 10, 4.2, 3.6, 137, true);

  // Rear vertical stone backing under piers so z = 0 is flush & solid
  for (const [x0, x1] of [[2, 10], [13, 23], [26, 34]]) {
    for (let x = x0; x <= x1; x += 1) {
      for (let y = 0; y <= 10; y += 1) {
        g.set(x, y, 0, y <= 3 ? fieldstoneDark(x, y, 0) : fieldstone(x, y, 0), 'stone');
        g.set(x, y, 1, y <= 3 ? fieldstoneDark(x, y, 1) : fieldstone(x, y, 1), 'stone');
      }
    }
  }

  // 3. Flat slate shim leveling plates & oak leveling wedges at y = 11
  const shimSpans = [
    { x0: 3, x1: 9, z0: 0, z1: 6, isOak: false },
    { x0: 14, x1: 22, z0: 0, z1: 6, isOak: false },
    { x0: 27, x1: 33, z0: 0, z1: 6, isOak: true },
  ];
  for (const s of shimSpans) {
    for (let x = s.x0; x <= s.x1; x += 1) {
      for (let z = s.z0; z <= s.z1; z += 1) {
        if (s.isOak) {
          g.set(x, 11, z, oakWedge(x, 11, z), 'timber');
        } else {
          g.set(x, 11, z, slateShim(x, 11, z), 'ashlar');
        }
      }
    }
  }
  // Small tapered wooden wedge ears sticking out at z = 7 on front side
  for (const wx of [5, 6, 17, 18, 29, 30]) {
    g.set(wx, 11, 7, oakWedge(wx, 11, 7), 'timber');
  }

  // 4. Heavy chamfered oak sill-beam spanning flat across the leveled boulder piers (y = 12..15, z = 0..5)
  for (let x = 0; x < DIM_X; x += 1) {
    for (let y = 12; y <= 15; y += 1) {
      for (let z = 0; z <= 5; z += 1) {
        // Chamfer front top/bottom edges slightly
        if (z === 5 && (y === 12 || y === 15) && (x > 0 && x < DIM_X - 1)) continue;
        const isCutEnd = x === 0 || x === DIM_X - 1;
        const col = isCutEnd ? oakEnd(x, y, z) : oakBeam(x, y, z);
        g.set(x, y, z, col, isCutEnd ? 'endgrain' : 'timber');
      }
    }
  }

  // Forged-iron tie straps clamping the sill-beam at two pier joints
  for (const sx of [10, 25]) {
    for (let y = 12; y <= 15; y += 1) {
      for (let z = 0; z <= 5; z += 1) {
        if (z === 5 && (y === 12 || y === 15)) continue;
        if (y === 15 || z === 5) {
          g.set(sx, y, z, ironStrap(sx, y, z), 'forged_metal');
        }
      }
    }
    g.set(sx, 13, 5, 0x626970, 'iron');
    g.set(sx, 14, 5, 0x565c62, 'iron');
  }

  // 5. Moss cushions tucked into boulder ledges & rear crevices
  for (let x = 0; x < DIM_X; x += 1) {
    for (let z = 2; z <= 10; z += 1) {
      for (let y = 1; y <= 10; y += 1) {
        if (!g.isSolid(x, y, z) && g.isSolid(x, y - 1, z)) {
          const h = hash3(x, y, z, 151);
          if (h > 0.72 && (y === 1 || y === 6 || y === 7 || y === 11)) {
            g.set(x, y, z, mossPaint(x, y, z), 'foliage');
          }
        }
      }
    }
  }

  // 6. Grounded scree pebbles & scattered cobbles at the front toe (z = 8..12)
  for (let x = 1; x < DIM_X - 1; x += 1) {
    for (let z = 8; z <= 12; z += 1) {
      if (g.isSolid(x, 1, z)) continue;
      const h = hash3(x, 1, z, 163);
      if (h > 0.8 && g.isSolid(x, 0, z)) {
        g.set(x, 1, z, h > 0.9 ? fieldstone(x, 1, z) : fieldstoneDark(x, 1, z), 'stone');
      }
    }
  }

  // Guarantee continuous grounding to y = 0 under every solid voxel
  for (let x = 0; x < DIM_X; x += 1) {
    for (let z = 0; z < DIM_Z; z += 1) {
      // Only fill beneath soil/boulder zone (leave under-beam spans between piers open!)
      let minSupport = -1;
      for (let y = 0; y <= 10; y += 1) {
        if (g.isSolid(x, y, z)) {
          minSupport = y;
          break;
        }
      }
      if (minSupport > 0) {
        for (let y = minSupport - 1; y >= 0; y -= 1) {
          g.set(x, y, z, soilDark(x, y, z), 'soil');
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
