import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';
import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'mc_urb_canal_balustrade_4m';
const VS = 0.020;

const MATERIAL_KEYS = [
  'stone',
  'ashlar',
  'brass',
  'iron',
];

const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);

function hash2(x, z, seed = 11) {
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

function buildGrid() {
  // 4.00 m span at VS = 0.020 -> 200 voxels along X
  const W = 200;
  const H = 64;
  const D = 30;
  const cz = 14.5;

  const grid = new VoxelCraftGrid(W, H, D, {
    voxelSizeMeters: VS,
    materialKeys: MATERIAL_KEYS,
  });

  // Gentle, broad stone palettes without high-contrast striping
  const travertineXY = paint('ashlar', 0xc8bfa8, { plane: 'xy', courseH: 6, blockW: 16, mortar: true, variance: 0.05 });
  const travertineZY = paint('ashlar', 0xc6bda6, { plane: 'zy', courseH: 6, blockW: 14, mortar: true, variance: 0.05 });
  const travertineXZ = paint('ashlar', 0xcfc7b2, { plane: 'xz', blockW: 16, blockD: 12, mortar: true, variance: 0.04 });
  const trimStone = paint('ashlar', 0xd5cdb9, { mortar: false, variance: 0.03 });
  const darkStone = paint('ashlar', 0x9b9484, { mortar: false, variance: 0.04 });
  const balusterBaseColor = paint('ashlar', 0xd4cbb5, { mortar: false, variance: 0.035 });
  const brassPaint = paint('metal', 0xc8a34c, { variance: 0.05 });

  const mossColor = 0x5f6e4b;

  const weatheredStone = (baseFn, x, y, z, maxMossY = 7, strength = 0.52) => {
    let c = baseFn(x, y, z);
    if (y <= maxMossY) {
      const n = hash2(Math.floor(x / 3), Math.floor(z / 3), 29) * 0.65 +
        hash2(Math.floor(x / 7), Math.floor(z / 7), 73) * 0.35;
      const hFactor = 1 - y / (maxMossY + 1);
      const t = clamp01(hFactor * (0.35 + n * 0.85) * strength);
      if (t > 0.12) {
        c = mixHex(c, mossColor, t);
      }
    }
    return c;
  };

  // End piers span X = [0..23] and [176..199] (0.48 m each)
  // Central span between piers: X = [24..175] (3.04 m clear opening)
  const pierRanges = [
    [0, 23],
    [176, 199],
  ];

  // ---------------------------------------------------------------------------
  // 1. Continuous Stepped Chamfered Base Plinth (central bay)
  //    Avoid overlapping box faces by writing cleanly by vertical strata.
  // ---------------------------------------------------------------------------
  // Bottom footing course: y = 0..2, Z width = 20 (5..24)
  for (let y = 0; y <= 2; y += 1) {
    for (let z = 5; z <= 24; z += 1) {
      for (let x = 24; x <= 175; x += 1) {
        const c = y === 2
          ? weatheredStone(travertineXZ, x, y, z, 6, 0.32)
          : weatheredStone(travertineXY, x, y, z, 6, 0.58);
        grid.set(x, y, z, c, y === 2 ? 'stone' : 'ashlar');
      }
    }
  }
  // Chamfer step 1: y = 3..4, Z width = 18 (6..23)
  for (let y = 3; y <= 4; y += 1) {
    for (let z = 6; z <= 23; z += 1) {
      for (let x = 24; x <= 175; x += 1) {
        const isEdge = z === 6 || z === 23;
        const c = isEdge
          ? weatheredStone(darkStone, x, y, z, 6, 0.30)
          : weatheredStone(travertineXY, x, y, z, 6, 0.35);
        grid.set(x, y, z, c, 'ashlar');
      }
    }
  }
  // Chamfer step 2 (plinth body): y = 5..8, Z width = 14 (8..21)
  for (let y = 5; y <= 8; y += 1) {
    for (let z = 8; z <= 21; z += 1) {
      for (let x = 24; x <= 175; x += 1) {
        const isTop = y === 8;
        const c = isTop
          ? travertineXZ(x, y, z)
          : weatheredStone(travertineXY, x, y, z, 7, 0.25);
        grid.set(x, y, z, c, isTop ? 'stone' : 'ashlar');
      }
    }
  }
  // Lower rail cap molding: y = 9..10, Z width = 16 (7..22), chamfered at y=9
  for (let y = 9; y <= 10; y += 1) {
    const zMin = y === 9 ? 7 : 8;
    const zMax = y === 9 ? 22 : 21;
    for (let z = zMin; z <= zMax; z += 1) {
      for (let x = 24; x <= 175; x += 1) {
        const isEdge = (z === zMin || z === zMax) && y === 10;
        const c = isEdge ? darkStone(x, y, z) : trimStone(x, y, z);
        grid.set(x, y, z, c, 'stone');
      }
    }
  }
  // Top seating bed for balusters: y = 11, Z width = 12 (9..20)
  for (let z = 9; z <= 20; z += 1) {
    for (let x = 24; x <= 175; x += 1) {
      grid.set(x, 11, z, trimStone(x, 11, z), 'stone');
    }
  }

  // ---------------------------------------------------------------------------
  // 2. Paneled Masonry End Piers with Beveled Pyramidal Caps & Brass Corner Studs
  // ---------------------------------------------------------------------------
  for (const [x0, x1] of pierRanges) {
    const pcx = (x0 + x1) * 0.5;
    // Footing base: y = 0..4, full depth 2..27
    for (let y = 0; y <= 4; y += 1) {
      const inset = y >= 4 ? 1 : 0;
      for (let z = 2 + inset; z <= 27 - inset; z += 1) {
        for (let x = x0; x <= x1; x += 1) {
          if (y === 4 && (x === x0 || x === x1) && (z === 2 || z === 27)) continue;
          const isSideFace = x === x0 || x === x1;
          const fn = isSideFace ? travertineZY : travertineXY;
          const c = weatheredStone(fn, x, y, z, 8, y <= 2 ? 0.62 : 0.38);
          grid.set(x, y, z, c, 'ashlar');
        }
      }
    }
    // Pier plinth collar: y = 5..9, inset 1 from footing
    for (let y = 5; y <= 9; y += 1) {
      const inset = y === 9 ? 2 : 1;
      for (let z = 2 + inset; z <= 27 - inset; z += 1) {
        for (let x = x0 + (y === 9 ? 1 : 0); x <= x1 - (y === 9 ? 1 : 0); x += 1) {
          const c = y === 9 ? trimStone(x, y, z) : weatheredStone(travertineXY, x, y, z, 8, 0.24);
          grid.set(x, y, z, c, y === 9 ? 'stone' : 'ashlar');
        }
      }
    }
    // Main pier shaft: y = 10..46, inset X by 1, Z = 4..25
    const sx0 = x0 + 1;
    const sx1 = x1 - 1;
    const sz0 = 4;
    const sz1 = 25;
    for (let y = 10; y <= 46; y += 1) {
      for (let z = sz0; z <= sz1; z += 1) {
        for (let x = sx0; x <= sx1; x += 1) {
          // Recessed decorative panels on all 4 vertical faces (y = 14..42)
          const inPanelY = y >= 15 && y <= 41;
          const onFront = z === sz1;
          const onBack = z === sz0;
          const onLeft = x === sx0;
          const onRight = x === sx1;
          const inPanelX = x >= sx0 + 4 && x <= sx1 - 4;
          const inPanelZ = z >= sz0 + 4 && z <= sz1 - 4;

          if (inPanelY && ((onFront || onBack) && inPanelX)) continue;
          if (inPanelY && ((onLeft || onRight) && inPanelZ)) continue;

          // Subtle chamfered vertical corners on the pier shaft
          const isCornerXZ = (x === sx0 || x === sx1) && (z === sz0 || z === sz1);
          if (isCornerXZ && y >= 11 && y <= 45) continue;

          const fn = (onLeft || onRight) ? travertineZY : travertineXY;
          const isRecessWall = inPanelY && (
            ((z === sz1 - 1 || z === sz0 + 1) && inPanelX) ||
            ((x === sx0 + 1 || x === sx1 - 1) && inPanelZ)
          );
          const c = isRecessWall
            ? mixHex(darkStone(x, y, z), 0xb8af99, 0.35)
            : fn(x, y, z);
          grid.set(x, y, z, c, isRecessWall ? 'stone' : 'ashlar');
        }
      }
    }

    // Inner molded panel frame accent line inside the recessed pier panels
    for (let y = 16; y <= 40; y += 1) {
      for (const z of [sz0 + 1, sz1 - 1]) {
        for (let x = sx0 + 5; x <= sx1 - 5; x += 1) {
          const isBorder = y === 16 || y === 40 || x === sx0 + 5 || x === sx1 - 5;
          if (isBorder) {
            grid.set(x, y, z === sz0 + 1 ? sz0 + 1 : sz1 - 1, trimStone(x, y, z), 'stone');
          }
        }
      }
    }

    // Pier cornice necking: y = 47..48
    for (let y = 47; y <= 48; y += 1) {
      const expand = y === 48 ? 1 : 0;
      for (let z = 3 - expand; z <= 26 + expand; z += 1) {
        for (let x = x0 + (y === 47 ? 1 : 0); x <= x1 - (y === 47 ? 1 : 0); x += 1) {
          grid.set(x, y, z, y === 48 ? trimStone(x, y, z) : darkStone(x, y, z), 'stone');
        }
      }
    }
    // Overhanging pier cap slab: y = 49..52
    for (let y = 49; y <= 52; y += 1) {
      const inset = y === 52 ? 1 : 0;
      for (let z = 1 + inset; z <= 28 - inset; z += 1) {
        for (let x = x0 + inset; x <= x1 - inset; x += 1) {
          const c = y === 52 ? travertineXZ(x, y, z) : trimStone(x, y, z);
          grid.set(x, y, z, c, 'stone');
        }
      }
    }
    // Beveled pyramidal cap: y = 53..59
    for (let layer = 0; layer < 7; layer += 1) {
      const y = 53 + layer;
      const inX = 2 + layer * 1.25;
      const inZ = 2 + layer * 1.45;
      const lx0 = Math.round(x0 + inX);
      const lx1 = Math.round(x1 - inX);
      const lz0 = Math.round(1 + inZ);
      const lz1 = Math.round(28 - inZ);
      if (lx0 > lx1 || lz0 > lz1) break;
      for (let z = lz0; z <= lz1; z += 1) {
        for (let x = lx0; x <= lx1; x += 1) {
          const isTop = layer >= 5;
          grid.set(x, y, z, isTop ? trimStone(x, y, z) : travertineXZ(x, y, z), 'stone');
        }
      }
    }
    // Small brass finial knob crowning the pyramidal cap
    const fcx = Math.round(pcx);
    const fcz = Math.round(cz);
    grid.box(fcx - 1, 59, fcz - 1, fcx + 1, 60, fcz + 1, brassPaint, 'brass');
    grid.set(fcx, 61, fcz, 0xe2c268, 'brass');

    // Brass corner studs on the overhanging cap corners (4 corners per pier)
    const studXs = [x0 + 1, x1 - 1];
    const studZs = [2, 27];
    for (const sx of studXs) {
      for (const sz of studZs) {
        grid.box(sx, 52, sz, sx, 53, sz, 0xd8b454, 'brass');
        // Lower decorative stud on upper shaft frieze
        const shaftX = sx === x0 + 1 ? sx0 + 1 : sx1 - 1;
        const shaftZ = sz === 2 ? sz0 : sz1;
        grid.set(shaftX, 45, shaftZ, 0xd4ae4f, 'brass');
      }
    }
  }

  // ---------------------------------------------------------------------------
  // 3. Sculpted Turned / Lathed Classical Vase Balusters (9 evenly spaced)
  //    Between X = 24 and X = 175 (152 voxels span)
  // ---------------------------------------------------------------------------
  // Lathe profile radius by height y (12..41)
  const balusterProfile = (y) => {
    const t = (y - 12) / 29; // 0..1
    if (y <= 13) return { r: 4.5, square: true };   // bottom square plinth collar
    if (y === 14) return { r: 4.1, square: false }; // lower torus bead
    if (y === 15) return { r: 3.1, square: false }; // lower scotia neck
    if (y === 16) return { r: 3.6, square: false }; // ring fillet
    if (y <= 25) {
      // Swelling classical vase belly
      const u = (y - 16) / 9;
      return { r: 3.4 + Math.sin(u * Math.PI * 0.72) * 2.15, square: false };
    }
    if (y <= 32) {
      // Graceful taper upward into waist
      const u = (y - 25) / 7;
      return { r: 5.15 - Math.sin(u * Math.PI * 0.5) * 2.35, square: false };
    }
    if (y === 33) return { r: 2.55, square: false }; // narrowest waist
    if (y === 34) return { r: 3.55, square: false }; // astragal collar ring
    if (y === 35) return { r: 2.85, square: false }; // upper neck
    if (y <= 38) {
      // Flaring capital bell
      const u = (y - 35) / 3;
      return { r: 2.85 + u * 1.45, square: false };
    }
    if (t >= 0.92) return { r: 4.5, square: true };  // top square abacus collar
    return { r: 4.2, square: false };
  };

  const numBalusters = 9;
  const firstCx = 32;
  const lastCx = 167;
  const spacing = (lastCx - firstCx) / (numBalusters - 1);

  for (let i = 0; i < numBalusters; i += 1) {
    const bcx = Math.round(firstCx + i * spacing);
    const bcz = Math.round(cz);
    for (let y = 12; y <= 41; y += 1) {
      const { r, square } = balusterProfile(y);
      const half = Math.floor(r);
      const r2 = r * r;
      for (let dz = -half - 1; dz <= half + 1; dz += 1) {
        for (let dx = -half - 1; dx <= half + 1; dx += 1) {
          const hit = square
            ? (Math.abs(dx) <= 4 && Math.abs(dz) <= 4)
            : (dx * dx + dz * dz <= r2 + 0.15);
          if (!hit) continue;
          const dist = Math.hypot(dx, dz);
          const shade = square
            ? trimStone(bcx + dx, y, bcz + dz)
            : mixHex(
              balusterBaseColor(bcx + dx, y, bcz + dz),
              0x9d9584,
              clamp01((y === 15 || y === 33 ? 0.35 : 0) + (dist / (r + 1)) * 0.14)
            );
          grid.set(bcx + dx, y, bcz + dz, shade, 'stone');
        }
      }
    }
  }

  // ---------------------------------------------------------------------------
  // 4. Molded Overhanging Stone Handrail Cap (y = 42..49, between piers)
  // ---------------------------------------------------------------------------
  // Lower sub-rail soffit: y = 42..43, Z = 9..20
  for (let y = 42; y <= 43; y += 1) {
    for (let z = 9; z <= 20; z += 1) {
      for (let x = 24; x <= 175; x += 1) {
        const isEdge = z === 9 || z === 20;
        grid.set(x, y, z, isEdge ? darkStone(x, y, z) : trimStone(x, y, z), 'stone');
      }
    }
  }
  // Cove / drip flare: y = 44..45, Z = 7..22
  for (let y = 44; y <= 45; y += 1) {
    const zMin = y === 44 ? 8 : 7;
    const zMax = y === 44 ? 21 : 22;
    for (let z = zMin; z <= zMax; z += 1) {
      for (let x = 24; x <= 175; x += 1) {
        grid.set(x, y, z, y === 44 ? darkStone(x, y, z) : trimStone(x, y, z), 'stone');
      }
    }
  }
  // Main overhanging handrail fascia: y = 46..47, Z = 6..23
  for (let y = 46; y <= 47; y += 1) {
    for (let z = 6; z <= 23; z += 1) {
      for (let x = 24; x <= 175; x += 1) {
        grid.set(x, y, z, travertineXY(x, y, z), 'ashlar');
      }
    }
  }
  // Chamfered crown top of handrail: y = 48..49
  for (let z = 7; z <= 22; z += 1) {
    for (let x = 24; x <= 175; x += 1) {
      grid.set(x, 48, z, travertineXZ(x, 48, z), 'stone');
    }
  }
  for (let z = 9; z <= 20; z += 1) {
    for (let x = 24; x <= 175; x += 1) {
      grid.set(x, 49, z, travertineXZ(x, 49, z), 'stone');
    }
  }

  grid.pruneFloatingVoxels();
  return grid;
}

export function build(ctx = {}) {
  const grid = buildGrid();
  return buildCraftAssetHandle(entryId, grid, {
    lodLevel: ctx.lodLevel ?? 0,
    aoStrength: 0.95,
    heightGroundShade: 0.08,
    pivotOrigin: 'feet_bottom_center',
  });
}

export const buildVisual = build;

export const entry = {
  id: entryId,
  name: 'Canal Stone Balustrade 4m',
  category: 'props_civic',
  voxelSizeMeters: VS,
  buildVisual: build,
  build,
  atomicSpec: {
    spanMeters: 4.0,
    heightMeters: 1.24,
    depthMeters: 0.56,
    closedShell: true,
    balusterCount: 9,
    pierCount: 2,
    materials: MATERIAL_KEYS,
  },
};

export const entries = [entry];
export default build;
