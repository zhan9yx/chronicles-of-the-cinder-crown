import { grid, paint, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const id = 'fnd_edge_stacked_firewood_eave_rack';
export const entryId = id;
export const nameZh = '屋檐下码放劈柴木架';
export const subGroup = 'artisan_spill';
export const voxelSizeMeters = 0.05;

export const spec = Object.freeze({
  id,
  nameZh,
  subGroup,
  footprintM: Object.freeze([1.8, 1.3, 0.7]),
  worldRole: 'foundation_edge',
  zones: Object.freeze(['village', 'town', 'wilderness']),
  voxelSizeMeters: 0.05,
  backAlignedZ: 0,
  flushBackFace: true,
  dryShell: true,
});

const DIM_X = 36;
const DIM_Y = 26;
const DIM_Z = 14;

function hash3(x, y, z, seed = 43) {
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
  const stonePad = paint('ashlar', 0x72716c, { plane: 'xz', blockW: 6, blockD: 4, variance: 0.1 });
  const stoneDark = paint('ashlar', 0x52514c, { variance: 0.09 });
  const frameOak = paint('timber', 0x62462d, { plane: 'xy', plankW: 3, plankLen: 14, variance: 0.09 });
  const frameDark = paint('timber', 0x4b3522, { plane: 'zy', plankW: 3, plankLen: 12, variance: 0.09 });
  const barkColors = [0x4c3624, 0x3f2d1e, 0x5a412b, 0x362619, 0x664b33];
  const endgrainColors = [0xc29e70, 0xb38c5c, 0xcca97b, 0xa17b4e, 0x936d44];
  const tileRoof = paint('tile', 0x6d4234, { plane: 'xz', courseH: 3, blockW: 5, variance: 0.11 });
  const ironBracket = paint('metal', 0x3a3e42, { variance: 0.08 });
  const chipPaint = paint('plaster', 0xa8865c, { variance: 0.12 });
  const mossPaint = (x, y, z) => (hash3(x, y, z, 71) < 0.5 ? 0x395732 : 0x4b6b3e);

  // 1. Grounded stone paving pad (y = 0, x = 0..35, z = 0..12)
  for (let x = 0; x < DIM_X; x += 1) {
    for (let z = 0; z <= 12; z += 1) {
      if (z === 12 && (x === 0 || x === DIM_X - 1)) continue;
      const isJoint = x % 6 === 0 || z % 4 === 0;
      const col = isJoint ? stoneDark(x, 0, z) : stonePad(x, 0, z);
      g.set(x, 0, z, col, isJoint ? 'stone' : 'ashlar');
    }
  }
  // Low rear stone plinth curb flush at z = 0..1 (y = 1..2)
  for (let x = 0; x < DIM_X; x += 1) {
    g.set(x, 1, 0, stoneDark(x, 1, 0), 'stone');
    g.set(x, 1, 1, stonePad(x, 1, 1), 'ashlar');
    g.set(x, 2, 0, stoneDark(x, 2, 0), 'stone');
  }

  // 2. Sturdy timber firewood rack frame (rear flush at z = 0)
  const postXs = [2, 32]; // 2-voxel-wide vertical posts (2..3, 32..33)
  for (const px of postXs) {
    // Rear tall posts (z = 0..1, y = 1..23)
    for (let y = 1; y <= 23; y += 1) {
      for (let dx = 0; dx <= 1; dx += 1) {
        g.set(px + dx, y, 0, frameDark(px + dx, y, 0), 'timber');
        g.set(px + dx, y, 1, frameOak(px + dx, y, 1), 'timber');
      }
    }
    // Front shorter posts (z = 8..9, y = 1..19)
    for (let y = 1; y <= 19; y += 1) {
      for (let dx = 0; dx <= 1; dx += 1) {
        g.set(px + dx, y, 8, frameOak(px + dx, y, 8), 'timber');
        g.set(px + dx, y, 9, frameDark(px + dx, y, 9), 'timber');
      }
    }
    // Side cross-ties connecting rear & front posts at y = 3..4 and y = 18..19
    for (let z = 2; z <= 7; z += 1) {
      for (let dx = 0; dx <= 1; dx += 1) {
        g.set(px + dx, 3, z, frameDark(px + dx, 3, z), 'timber');
        g.set(px + dx, 4, z, frameOak(px + dx, 4, z), 'timber');
        // Sloped side rafter beam from z=0 (y=23) to z=11 (y=19)
        const ry = Math.round(23 - (z / 11) * 4);
        g.set(px + dx, ry, z, frameOak(px + dx, ry, z), 'timber');
        g.set(px + dx, ry - 1, z, frameDark(px + dx, ry - 1, z), 'timber');
      }
    }
    // Mid-height side keeper rails preventing logs from spilling sideways
    for (let z = 2; z <= 7; z += 1) {
      g.set(px, 10, z, frameDark(px, 10, z), 'timber');
      g.set(px + 1, 10, z, frameOak(px + 1, 10, z), 'timber');
      g.set(px, 15, z, frameDark(px, 15, z), 'timber');
      g.set(px + 1, 15, z, frameOak(px + 1, 15, z), 'timber');
    }
  }

  // Horizontal bottom bearer rails (y = 3..4) keeping logs off the stone pad
  for (let x = 2; x <= 33; x += 1) {
    for (const z of [2, 3, 6, 7]) {
      g.set(x, 3, z, frameDark(x, 3, z), 'timber');
      g.set(x, 4, z, frameOak(x, 4, z), 'timber');
    }
  }
  // Center vertical divider cleat (x = 17..18, rear z = 0..1)
  for (let y = 1; y <= 22; y += 1) {
    g.set(17, y, 0, frameDark(17, y, 0), 'timber');
    g.set(18, y, 0, frameDark(18, y, 0), 'timber');
    if (y <= 18) {
      g.set(17, y, 1, frameOak(17, y, 1), 'timber');
    }
  }
  // Forged-iron corner straps on front posts
  for (const px of [2, 32]) {
    for (const iy of [4, 18]) {
      g.set(px, iy, 9, ironBracket(px, iy, 9), 'forged_metal');
      g.set(px + 1, iy, 9, ironBracket(px + 1, iy, 9), 'forged_metal');
    }
  }

  // 3. Dense organic stack of split oak logs (x = 4..31, y = 5..17, z = 1..9)
  // Build deterministic irregular rows of logs with bark sides & pale endgrain front/back
  const rowDefs = [
    { y0: 5, h: 3 },
    { y0: 8, h: 3 },
    { y0: 11, h: 3 },
    { y0: 14, h: 3 },
    { y0: 17, h: 2 },
  ];
  for (const row of rowDefs) {
    let curX = 4;
    while (curX <= 30) {
      const h = hash3(curX, row.y0, 5, 109);
      const w = Math.min(31 - curX + 1, h < 0.35 ? 2 : h < 0.8 ? 3 : 4);
      if (w < 2) break;
      const logH = row.y0 === 17 ? (h > 0.45 ? 2 : 1) : row.h;
      const zFront = h > 0.65 ? 9 : 8;
      const barkCol = barkColors[Math.floor(hash3(curX, row.y0, 1, 127) * barkColors.length)];
      const endCol = endgrainColors[Math.floor(hash3(curX, row.y0, 2, 131) * endgrainColors.length)];
      // Leave a natural gap on top row right side for realism
      if (row.y0 === 17 && curX >= 23 && curX <= 26) {
        curX += w;
        continue;
      }
      for (let dy = 0; dy < logH; dy += 1) {
        for (let dx = 0; dx < w; dx += 1) {
          const vx = curX + dx;
          const vy = row.y0 + dy;
          // Chamfer corners on wider logs to read as split round/wedge logs
          if (w >= 3 && logH >= 3 && (dx === 0 || dx === w - 1) && dy === logH - 1 && h > 0.3) {
            continue;
          }
          for (let z = 1; z <= zFront; z += 1) {
            if (z === zFront) {
              // Dark split crack line down the center of occasional logs
              const isSplit = w >= 3 && dx === 1 && dy === 1 && h > 0.52;
              g.set(vx, vy, z, isSplit ? 0x5c3e24 : endCol, 'endgrain');
            } else {
              const barkShade = (dx + dy + z) % 3 === 0 ? barkCol - 0x050302 : barkCol;
              g.set(vx, vy, z, Math.max(0, barkShade), 'timber');
            }
          }
        }
      }
      curX += w;
    }
  }

  // 4. Sloped terracotta/slate tile lean-to eave roof (z = 0..11, sloping from y=24 at rear to y=20 at front)
  for (let z = 0; z <= 11; z += 1) {
    const ry = Math.round(24 - (z / 11) * 4);
    for (let x = 0; x < DIM_X; x += 1) {
      // Timber soffit/sheathing board under tiles
      g.set(x, ry - 1, z, frameDark(x, ry - 1, z), 'timber');
      // Overlapping clay shingle tile course
      const overlap = (z % 2 === 0 && x % 5 !== 0) ? 1 : 0;
      g.set(x, ry, z, tileRoof(x, ry, z), 'tile');
      if (overlap && ry + 1 < DIM_Y && z < 11) {
        g.set(x, ry + 1, z, tileRoof(x, ry + 1, z), 'tile');
      }
      // Subtle moss flecks along lower rear/front tile joints
      if (z >= 7 && hash3(x, ry, z, 149) > 0.86) {
        g.set(x, ry, z, mossPaint(x, ry, z), 'foliage');
      }
    }
  }
  // Front roof fascia board
  for (let x = 0; x < DIM_X; x += 1) {
    g.set(x, 19, 11, frameOak(x, 19, 11), 'timber');
  }

  // 5. Small grounded spill of 2 loose split logs & wood chips on front stone pad (z = 10..12, y = 1..2)
  const spillLogs = [
    { x0: 8, x1: 12, z: 11, y: 1 },
    { x0: 21, x1: 24, z: 11, y: 1 },
  ];
  for (const sl of spillLogs) {
    for (let x = sl.x0; x <= sl.x1; x += 1) {
      const isEnd = x === sl.x0 || x === sl.x1;
      g.set(x, sl.y, sl.z, isEnd ? endgrainColors[0] : barkColors[1], isEnd ? 'endgrain' : 'timber');
      if (x >= sl.x0 + 1 && x <= sl.x1 - 1) {
        g.set(x, sl.y + 1, sl.z, barkColors[0], 'timber');
      }
    }
  }
  // Fine sawdust & bark chips scattered around loose logs
  for (let x = 6; x <= 28; x += 1) {
    for (const z of [10, 11, 12]) {
      if (!g.isSolid(x, 1, z) && g.isSolid(x, 0, z) && hash3(x, 1, z, 173) > 0.78) {
        g.set(x, 1, z, chipPaint(x, 1, z), 'sand');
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
