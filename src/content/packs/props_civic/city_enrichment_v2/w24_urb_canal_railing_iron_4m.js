import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';
import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'mc_urb_canal_railing_iron_4m';
const VS = 0.020;

const MATERIAL_KEYS = [
  'stone',
  'ashlar',
  'iron',
  'forged_metal',
  'brass',
];

const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);

function hash2(x, z, seed = 17) {
  let h = (Math.imul(x | 0, 374761393) + Math.imul(z | 0, 668265263) + Math.imul(seed | 0, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function mixHex(a, b, t) {
  const k = clamp01(t);
  const ar = (a >>> 16) & 255;
  const ag = (a >>> 8) & 255;
  const ab = a & 255;
  const br = (b >>> 16) & 255;
  const bg = (b >>> 8) & 255;
  const bb = b & 255;
  const r = Math.round(ar + (br - ar) * k);
  const g = Math.round(ag + (bg - ag) * k);
  const bl = Math.round(ab + (bb - ab) * k);
  return ((r << 16) | (g << 8) | bl) >>> 0;
}

function stampSuperLine(grid, x0, y0, x1, y1, zCenter, thicknessZ, colorFn, matKey, radiusXY = 0) {
  const steps = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * 2));
  let px = Math.round(x0);
  let py = Math.round(y0);
  const drawAt = (cx, cy) => {
    for (let dz = -thicknessZ; dz <= thicknessZ; dz += 1) {
      const z = zCenter + dz;
      if (radiusXY <= 0) {
        grid.set(cx, cy, z, colorFn(cx, cy, z), matKey);
      } else {
        for (let dy = -radiusXY; dy <= radiusXY; dy += 1) {
          for (let dx = -radiusXY; dx <= radiusXY; dx += 1) {
            if (Math.abs(dx) + Math.abs(dy) <= radiusXY) {
              grid.set(cx + dx, cy + dy, z, colorFn(cx + dx, cy + dy, z), matKey);
            }
          }
        }
      }
    }
  };
  drawAt(px, py);
  for (let i = 1; i <= steps; i += 1) {
    const t = i / steps;
    const nx = Math.round(x0 + (x1 - x0) * t);
    const ny = Math.round(y0 + (y1 - y0) * t);
    if (nx !== px && ny !== py) {
      // Face-connected intermediate step so nothing is diagonal-only
      drawAt(nx, py);
    }
    px = nx;
    py = ny;
    drawAt(px, py);
  }
}

function drawRing(grid, cx, cy, zCenter, radius, colorFn, matKey, thickZ = 0) {
  const segs = Math.max(24, Math.ceil(radius * 10));
  let prevX = cx + radius;
  let prevY = cy;
  for (let i = 1; i <= segs; i += 1) {
    const a = (i / segs) * Math.PI * 2;
    const nx = cx + Math.cos(a) * radius;
    const ny = cy + Math.sin(a) * radius;
    stampSuperLine(grid, prevX, prevY, nx, ny, zCenter, thickZ, colorFn, matKey, 0);
    prevX = nx;
    prevY = ny;
  }
}

function drawSScroll(grid, x0, y0, x1, y1, zCenter, colorFn, matKey) {
  // Smooth S-curve welded between (x0, y0) and (x1, y1)
  const samples = 24;
  let prevX = x0;
  let prevY = y0;
  for (let i = 1; i <= samples; i += 1) {
    const t = i / samples;
    const u = t * Math.PI * 2;
    const x = x0 + (x1 - x0) * t;
    const y = y0 + (y1 - y0) * (0.5 - 0.5 * Math.cos(t * Math.PI)) + Math.sin(u) * 2.2;
    stampSuperLine(grid, prevX, prevY, x, y, zCenter, 0, colorFn, matKey, 0);
    prevX = x;
    prevY = y;
  }
}

function buildGrid() {
  // 4.00 m span at VS = 0.020 -> 200 voxels along X
  const W = 200;
  const H = 64;
  const D = 26;
  const cz = 12;

  const grid = new VoxelCraftGrid(W, H, D, {
    voxelSizeMeters: VS,
    materialKeys: MATERIAL_KEYS,
  });

  // Weathered cool limestone/ashlar for piers (distinct from ironwork)
  const pierXY = paint('ashlar', 0xa6a095, { plane: 'xy', courseH: 6, blockW: 12, mortar: true, variance: 0.05 });
  const pierZY = paint('ashlar', 0xa39d92, { plane: 'zy', courseH: 6, blockW: 12, mortar: true, variance: 0.05 });
  const pierXZ = paint('ashlar', 0xb3ada1, { plane: 'xz', blockW: 12, blockD: 12, mortar: true, variance: 0.04 });
  const capStone = paint('ashlar', 0xbeb7aa, { mortar: false, variance: 0.035 });
  const darkCap = paint('ashlar', 0x8d877d, { mortar: false, variance: 0.04 });
  const mossColor = 0x556444;

  // Authentic dark wrought-iron colors (strictly cool charcoal/slate, zero beige)
  const wroughtIron = paint('metal', 0x262a31, { variance: 0.05 });
  const forgedIron = paint('metal', 0x303640, { variance: 0.04 });
  const brassTip = (x, y, z) => {
    const k = ((x + y + z) % 3) * 0.05;
    return mixHex(0xc8a248, 0xe4c46a, k + 0.25);
  };

  const weatheredPier = (fn, x, y, z, maxY = 10, str = 0.5) => {
    let c = fn(x, y, z);
    if (y <= maxY) {
      const n = hash2(Math.floor(x / 3), Math.floor(z / 3), 41);
      const t = clamp01((1 - y / (maxY + 1)) * (0.3 + n * 0.85) * str);
      if (t > 0.14) c = mixHex(c, mossColor, t);
    }
    return c;
  };

  // ---------------------------------------------------------------------------
  // 1. Stone / Ashlar End Piers (X = 0..19 and 180..199) + Low Curb Base
  // ---------------------------------------------------------------------------
  const pierRanges = [
    [0, 19],
    [180, 199],
  ];

  // Continuous low granite/ashlar curb beneath the iron bays (y = 0..4, X = 20..179)
  for (let y = 0; y <= 4; y += 1) {
    const inset = y === 4 ? 1 : 0;
    for (let z = 7 + inset; z <= 17 - inset; z += 1) {
      for (let x = 20; x <= 179; x += 1) {
        const isTop = y === 4;
        const c = isTop
          ? pierXZ(x, y, z)
          : weatheredPier(pierXY, x, y, z, 5, 0.55);
        grid.set(x, y, z, c, isTop ? 'stone' : 'ashlar');
      }
    }
  }

  for (const [x0, x1] of pierRanges) {
    // Footing plinth: y = 0..6, Z = 2..22
    for (let y = 0; y <= 6; y += 1) {
      const inset = y >= 5 ? 1 : 0;
      for (let z = 2 + inset; z <= 22 - inset; z += 1) {
        for (let x = x0; x <= x1; x += 1) {
          const fn = (x === x0 || x === x1) ? pierZY : pierXY;
          const c = weatheredPier(fn, x, y, z, 9, y <= 3 ? 0.6 : 0.35);
          grid.set(x, y, z, c, 'ashlar');
        }
      }
    }
    // Shaft: y = 7..48, X inset 1, Z = 4..20
    const sx0 = x0 + 1;
    const sx1 = x1 - 1;
    for (let y = 7; y <= 48; y += 1) {
      for (let z = 4; z <= 20; z += 1) {
        for (let x = sx0; x <= sx1; x += 1) {
          const isCorner = (x === sx0 || x === sx1) && (z === 4 || z === 20);
          if (isCorner && y >= 8 && y <= 47) continue;
          const inRecessY = y >= 13 && y <= 42;
          if (inRecessY && (z === 4 || z === 20) && x >= sx0 + 4 && x <= sx1 - 4) continue;
          if (inRecessY && (x === sx0 || x === sx1) && z >= 8 && z <= 16) continue;
          const fn = (x === sx0 || x === sx1) ? pierZY : pierXY;
          grid.set(x, y, z, weatheredPier(fn, x, y, z, 10, 0.25), 'ashlar');
        }
      }
    }
    // Pier cornice necking: y = 49..50
    for (let y = 49; y <= 50; y += 1) {
      const zMin = y === 49 ? 3 : 2;
      const zMax = y === 49 ? 21 : 22;
      for (let z = zMin; z <= zMax; z += 1) {
        for (let x = x0 + (y === 49 ? 1 : 0); x <= x1 - (y === 49 ? 1 : 0); x += 1) {
          grid.set(x, y, z, y === 49 ? darkCap(x, y, z) : capStone(x, y, z), 'stone');
        }
      }
    }
    // Overhanging beveled cap: y = 51..54
    for (let y = 51; y <= 54; y += 1) {
      const inset = y >= 53 ? 1 : 0;
      for (let z = 1 + inset; z <= 23 - inset; z += 1) {
        for (let x = x0 + inset; x <= x1 - inset; x += 1) {
          grid.set(x, y, z, y === 54 ? pierXZ(x, y, z) : capStone(x, y, z), 'stone');
        }
      }
    }
    // Pyramidal top cap: y = 55..59
    for (let layer = 0; layer < 5; layer += 1) {
      const y = 55 + layer;
      const lx0 = x0 + 2 + layer;
      const lx1 = x1 - 2 - layer;
      const lz0 = 3 + layer;
      const lz1 = 21 - layer;
      for (let z = lz0; z <= lz1; z += 1) {
        for (let x = lx0; x <= lx1; x += 1) {
          grid.set(x, y, z, capStone(x, y, z), 'stone');
        }
      }
    }
    // Small brass cap button
    const pcx = Math.round((x0 + x1) * 0.5);
    grid.box(pcx - 1, 59, cz - 1, pcx + 1, 60, cz + 1, brassTip, 'brass');
  }

  // ---------------------------------------------------------------------------
  // 2. Wrought-Iron Railing Structure (X = 19..180, anchored into both piers)
  // ---------------------------------------------------------------------------
  // Horizontal iron rails:
  // - Bottom curb rail: y = 8..9 (supported by curb posts & pier walls)
  // - Lower frieze rail: y = 16..17
  // - Upper frieze rail: y = 40..41
  // - Heavy top handrail: y = 47..49 (wider Z = cz-2..cz+2)
  const drawRail = (y0, y1, zHalf, fn, matKey) => {
    for (let y = y0; y <= y1; y += 1) {
      for (let z = cz - zHalf; z <= cz + zHalf; z += 1) {
        for (let x = 18; x <= 181; x += 1) {
          grid.set(x, y, z, fn(x, y, z), matKey);
        }
      }
    }
  };
  drawRail(8, 9, 1, wroughtIron, 'iron');
  drawRail(16, 17, 1, forgedIron, 'forged_metal');
  drawRail(40, 41, 1, forgedIron, 'forged_metal');
  drawRail(47, 48, 2, wroughtIron, 'iron');
  // Rounded crown on top iron handrail
  for (let z = cz - 1; z <= cz + 1; z += 1) {
    for (let x = 18; x <= 181; x += 1) {
      grid.set(x, 49, z, forgedIron(x, 49, z), 'forged_metal');
    }
  }

  // Central heavy forged iron stanchion dividing the 4m span into 2 symmetrical bays
  const midX = 100;
  for (let y = 4; y <= 52; y += 1) {
    const hw = y <= 7 ? 2 : 1;
    const hz = y <= 7 ? 2 : 1;
    for (let z = cz - hz; z <= cz + hz; z += 1) {
      for (let x = midX - hw; x <= midX + hw; x += 1) {
        grid.set(x, y, z, forgedIron(x, y, z), 'forged_metal');
      }
    }
  }
  // Collar & brass finial on center stanchion
  grid.box(midX - 2, 50, cz - 2, midX + 2, 51, cz + 2, wroughtIron, 'iron');
  grid.box(midX - 1, 52, cz - 1, midX + 1, 54, cz + 1, brassTip, 'brass');
  grid.set(midX, 55, cz, 0xe8cc76, 'brass');

  // Anchor brackets where bottom/top rails meet the stone piers
  for (const ax of [19, 180]) {
    for (const ay of [8, 16, 40, 47]) {
      grid.box(ax - 1, ay - 1, cz - 2, ax + 1, ay + 2, cz + 2, wroughtIron, 'iron');
    }
  }

  // Vertical iron pickets with forged collars and pointed brass-tipped spear finials
  const picketXs = [];
  // Left bay: X = 28..92 (9 pickets)
  for (let i = 0; i < 9; i += 1) picketXs.push(Math.round(28 + i * 8));
  // Right bay: X = 108..172 (9 pickets)
  for (let i = 0; i < 9; i += 1) picketXs.push(Math.round(108 + i * 8));

  for (const px of picketXs) {
    // Support foot down into curb for every second picket so iron bay feels firmly bolted
    const footY = (px % 16 === 12 || px === 28 || px === 92 || px === 108 || px === 172) ? 4 : 8;
    for (let y = footY; y <= 50; y += 1) {
      grid.set(px, y, cz, wroughtIron(px, y, cz), 'iron');
      if (y === footY && footY === 4) {
        // Mounting flange on stone curb
        grid.box(px - 1, 5, cz - 1, px + 1, 5, cz + 1, forgedIron, 'forged_metal');
      }
      if (y === 16 || y === 17 || y === 40 || y === 41) {
        grid.set(px, y, cz - 1, forgedIron(px, y, cz - 1), 'forged_metal');
        grid.set(px, y, cz + 1, forgedIron(px, y, cz + 1), 'forged_metal');
      }
    }
    // Forged spear base collar at y = 50
    grid.box(px - 1, 50, cz - 1, px + 1, 50, cz + 1, forgedIron, 'forged_metal');
    // Spear blade widening at y = 51..53
    grid.box(px - 1, 51, cz, px + 1, 52, cz, wroughtIron, 'iron');
    grid.set(px, 53, cz, forgedIron(px, 53, cz), 'forged_metal');
    // Pointed brass finial tip at y = 53..56
    grid.set(px - 1, 52, cz, brassTip(px - 1, 52, cz), 'brass');
    grid.set(px + 1, 52, cz, brassTip(px + 1, 52, cz), 'brass');
    grid.set(px, 54, cz, brassTip(px, 54, cz), 'brass');
    grid.set(px, 55, cz, brassTip(px, 55, cz), 'brass');
    grid.set(px, 56, cz, 0xedd282, 'brass');
  }

  // ---------------------------------------------------------------------------
  // 3. Connected Forged Ironwork: Upper/Lower Ring Friezes & Central S-Scrolls
  // ---------------------------------------------------------------------------
  // Upper frieze rings (between y = 41 and y = 47) & lower frieze rings (y = 9 to y = 16)
  for (let i = 0; i < picketXs.length; i += 1) {
    const xA = picketXs[i];
    const xB = i + 1 < picketXs.length && Math.abs(picketXs[i + 1] - xA) <= 10 ? picketXs[i + 1] : null;
    if (xB !== null) {
      const mx = (xA + xB) * 0.5;
      // Lower frieze welded ring (diameter ~6, touches y=9 rail, y=16 rail, and both pickets)
      drawRing(grid, mx, 12.5, cz, 3.6, forgedIron, 'forged_metal', 0);
      // Upper frieze welded ring (touches y=41 rail, y=47 rail, and both pickets)
      drawRing(grid, mx, 44.0, cz, 3.1, forgedIron, 'forged_metal', 0);
      // Central bay S-scrollwork linking adjacent pickets and top/bottom frieze rails
      if (i % 2 === 0) {
        drawSScroll(grid, xA, 17, xB, 40, cz, wroughtIron, 'iron');
        drawSScroll(grid, xB, 17, xA, 40, cz, forgedIron, 'forged_metal');
        // Small central brass rosette stud where the S-scrolls cross
        const midScrollX = Math.round(mx);
        grid.set(midScrollX, 28, cz, 0xd4b054, 'brass');
        grid.set(midScrollX, 29, cz, 0xd4b054, 'brass');
      } else {
        // Vertical diamond / medallion ring welded between pickets
        drawRing(grid, mx, 28.5, cz, 3.8, wroughtIron, 'iron', 0);
        // Connecting horizontal tie-bars to left and right pickets
        stampSuperLine(grid, xA, 28.5, mx - 3.5, 28.5, cz, 0, forgedIron, 'forged_metal', 0);
        stampSuperLine(grid, mx + 3.5, 28.5, xB, 28.5, cz, 0, forgedIron, 'forged_metal', 0);
      }
    }
  }

  // End-bay scroll links from outer pickets into stone piers and center stanchion
  // Bilaterally mirrored across the center stanchion (x = 100)
  const endLinks = [
    [19, 17, 28, 40],
    [92, 17, 100, 40],
    [100, 40, 108, 17],
    [172, 40, 180, 17],
  ];
  for (const [xa, ya, xb, yb] of endLinks) {
    const mx = (xa + xb) * 0.5;
    drawRing(grid, mx, 12.5, cz, 3.6, forgedIron, 'forged_metal', 0);
    drawRing(grid, mx, 44.0, cz, 3.1, forgedIron, 'forged_metal', 0);
    drawSScroll(grid, xa, ya, xb, yb, cz, wroughtIron, 'iron');
  }

  grid.pruneFloatingVoxels();
  return grid;
}

export function build(ctx = {}) {
  const grid = buildGrid();
  return buildCraftAssetHandle(entryId, grid, {
    lodLevel: ctx.lodLevel ?? 0,
    aoStrength: 0.95,
    heightGroundShade: 0.04,
    pivotOrigin: 'feet_bottom_center',
  });
}

export const buildVisual = build;

export const entry = {
  id: entryId,
  name: 'Canal Wrought-Iron Railing 4m',
  category: 'props_civic',
  voxelSizeMeters: VS,
  buildVisual: build,
  build,
  atomicSpec: {
    spanMeters: 4.0,
    heightMeters: 1.22,
    depthMeters: 0.48,
    closedShell: true,
    pierCount: 2,
    bayCount: 2,
    materials: MATERIAL_KEYS,
  },
};

export const entries = [entry];
export default build;
