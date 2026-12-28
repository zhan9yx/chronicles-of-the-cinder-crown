/**
 * Courtyard Hotel Luxury Suite Span (庭院旅馆豪华套房跨)
 * Skill 19 Complex Prototype — 8m x 4m x 8m stackable room_bay module.
 *
 * Architectural features:
 * - Herringbone/basketweave oak-and-walnut parquet floor with woven sitting-area rug and tiled wet-zone corner
 * - Exterior +Z floor-to-ceiling arched window with carved stone mullions and projecting wrought-iron Juliet balcony
 * - Interior -Z corridor wall with unobstructed 1.2m x 2.3m corridor_door portal and walnut surround
 * - West sleeping alcove with four-poster canopied bed and draped silk curtains
 * - East sitting parlor with carved walnut low table and plush velvet armchairs
 * - Northwest wet-zone folding lattice privacy screen with stone washbasin vanity
 * - True 3-tier LODs (0.10m / 0.20m / 0.25m) preserving exact 8x4x8m outer envelope
 */

import { paint } from '../../../core/VoxelV3SurfaceCraft.js';
import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../core/VoxelCraftKernel.js';
import { wallFrame, steppedPier } from '../../../core/ArchitecturalRelief.js';

const ENTRY_ID = 'cx_courtyard_hotel_suite';

const COMPLEX_META = Object.freeze({
  planId: 'courtyard_hotel',
  revision: 1,
  moduleId: 'suite',
  interfaceId: 'room_bay',
  sizeM: Object.freeze([8, 4, 8]),
  portals: Object.freeze([
    Object.freeze({
      face: '-Z',
      centerM: Object.freeze([0, 1.2, -4]),
      widthM: 1.2,
      heightM: 2.3,
      role: 'corridor_door',
    }),
  ]),
  walkSurfaces: Object.freeze(['suite_parquet_floor']),
});

function clampVoxel(v, maxIdx) {
  return Math.max(0, Math.min(maxIdx, v));
}

function makeMeterHelpers(g, vs, dimX, dimY, dimZ) {
  const toVX = (mx) => Math.round((mx + 4.0) / vs);
  const toVY = (my) => Math.round(my / vs);
  const toVZ = (mz) => Math.round((mz + 4.0) / vs);

  function boxM(x0, y0, z0, x1, y1, z1, brush, mat = 'ashlar') {
    const vx0 = clampVoxel(toVX(Math.min(x0, x1)), dimX - 1);
    const vx1 = clampVoxel(toVX(Math.max(x0, x1)) - 1, dimX - 1);
    const vy0 = clampVoxel(toVY(Math.min(y0, y1)), dimY - 1);
    const vy1 = clampVoxel(toVY(Math.max(y0, y1)) - 1, dimY - 1);
    const vz0 = clampVoxel(toVZ(Math.min(z0, z1)), dimZ - 1);
    const vz1 = clampVoxel(toVZ(Math.max(z0, z1)) - 1, dimZ - 1);
    if (vx1 < vx0 || vy1 < vy0 || vz1 < vz0) return;
    g.box(vx0, vy0, vz0, vx1, vy1, vz1, brush, mat);
  }

  function clearM(x0, y0, z0, x1, y1, z1) {
    const vx0 = clampVoxel(toVX(Math.min(x0, x1)), dimX - 1);
    const vx1 = clampVoxel(toVX(Math.max(x0, x1)) - 1, dimX - 1);
    const vy0 = clampVoxel(toVY(Math.min(y0, y1)), dimY - 1);
    const vy1 = clampVoxel(toVY(Math.max(y0, y1)) - 1, dimY - 1);
    const vz0 = clampVoxel(toVZ(Math.min(z0, z1)), dimZ - 1);
    const vz1 = clampVoxel(toVZ(Math.max(z0, z1)) - 1, dimZ - 1);
    if (vx1 < vx0 || vy1 < vy0 || vz1 < vz0) return;
    g.clearBox(vx0, vy0, vz0, vx1, vy1, vz1);
  }

  return { boxM, clearM };
}

function buildParquetFloorAndRugs(m, pal, lod) {
  const { boxM } = m;

  // Full 8m x 8m subfloor slab (y = 0..0.2)
  boxM(-4.0, 0.0, -4.0, 4.0, 0.2, 4.0, pal.graniteDark, 'stone');

  // Interior parquet floor (basketweave oak & walnut panels, y = 0.2..0.3)
  boxM(-3.6, 0.2, -3.6, 3.6, 0.3, 3.2, (x, y, z) => {
    const bx = Math.floor(x / 3);
    const bz = Math.floor(z / 3);
    const alt = ((bx + bz) & 1) === 0;
    const seam = x % 3 === 0 && z % 3 === 0;
    if (seam) return pal.walnutDark(x, y, z);
    return alt ? pal.oakParquet(x, y, z) : pal.walnutFloor(x, y, z);
  }, 'timber');

  // Exterior +Z Juliet balcony stone deck (y = 0.2..0.35, z = 3.2..4.0)
  boxM(-4.0, 0.2, 3.2, 4.0, 0.35, 4.0, pal.limestoneLight, 'ashlar');

  // Tiled wet-zone corner floor
  boxM(-3.6, 0.2, -3.6, -1.3, 0.3, -1.7, (x, y, z) => {
    const chk = ((Math.floor(x / 2) + Math.floor(z / 2)) & 1) === 0;
    return chk ? pal.floorTileWarm(x, y, z) : pal.floorSlate(x, y, z);
  }, 'tile');

  // Parlor area rug
  boxM(0.8, 0.2, -1.6, 3.3, 0.3, 1.5, pal.velvetBurgundy, 'silk');
  boxM(0.9, 0.2, -1.5, 3.2, 0.3, -1.35, pal.rugGold, 'fabric');
  boxM(0.9, 0.2, 1.35, 3.2, 0.3, 1.5, pal.rugGold, 'fabric');
  boxM(0.8, 0.2, -1.5, 0.95, 0.3, 1.4, pal.rugGold, 'fabric');
  boxM(3.15, 0.2, -1.5, 3.3, 0.3, 1.4, pal.rugGold, 'fabric');

  // Bedside runner rug
  boxM(-3.3, 0.2, -0.8, -0.7, 0.3, 2.0, pal.velvetSage, 'silk');
  if (lod <= 1) {
    boxM(-0.8, 0.2, -0.8, -0.7, 0.3, 2.0, pal.rugGold, 'fabric');
  }
}

function buildShellWindowAndBalcony(m, pal, lod) {
  const { boxM, clearM } = m;

  // 1. Four corner structural ashlar piers spanning full [8, 4, 8] footprint
  const corners = [
    [-4.0, -3.3, -4.0, -3.3],
    [3.3, 4.0, -4.0, -3.3],
    [-4.0, -3.3, 3.2, 4.0],
    [3.3, 4.0, 3.2, 4.0],
  ];
  for (const [x0, x1, z0, z1] of corners) {
    boxM(x0, 0.2, z0, x1, 4.0, z1, pal.pierStone, 'ashlar');
    boxM(x0, 0.2, z0, x1, 0.6, z1, pal.graniteDark, 'stone');
    if (lod === 0) {
      for (const yq of [1.1, 1.8, 2.5, 3.2]) {
        boxM(x0, yq, z0, x1, yq + 0.25, z1, pal.graniteDark, 'stone');
      }
    }
  }

  // 2. West & East party walls
  boxM(-4.0, 0.3, -3.5, -3.55, 3.7, 3.3, pal.plasterWall, 'plaster');
  boxM(3.55, 0.3, -3.5, 4.0, 3.7, 3.3, pal.plasterWall, 'plaster');
  boxM(-3.6, 0.3, -3.4, -3.5, 1.1, 3.0, pal.oakParquet, 'timber');
  boxM(3.5, 0.3, -3.4, 3.6, 1.1, 3.0, pal.oakParquet, 'timber');
  boxM(-3.6, 1.1, -3.4, -3.45, 1.2, 3.0, pal.walnutDark, 'timber');
  boxM(3.45, 1.1, -3.4, 3.6, 1.2, 3.0, pal.walnutDark, 'timber');

  // 3. Back (-Z) corridor wall with standard 1.2m x 2.3m corridor_door portal
  boxM(-3.5, 0.3, -4.0, 3.5, 3.7, -3.5, pal.plasterWall, 'plaster');
  boxM(-3.5, 0.3, -3.55, 3.5, 1.1, -3.45, pal.oakParquet, 'timber');
  boxM(-0.8, 0.3, -3.7, -0.6, 2.75, -3.35, pal.walnutDark, 'timber');
  boxM(0.6, 0.3, -3.7, 0.8, 2.75, -3.35, pal.walnutDark, 'timber');
  boxM(-0.9, 2.6, -3.75, 0.9, 2.9, -3.3, pal.limestoneLight, 'ashlar');
  boxM(-0.6, 0.2, -3.9, 0.6, 0.3, -3.5, pal.brassTrim, 'bronze');
  clearM(-0.6, 0.3, -4.0, 0.6, 2.6, -3.3);

  // 4. Exterior (+Z) facade wall with grand floor-to-ceiling arched window
  boxM(-3.5, 0.3, 2.8, 3.5, 3.7, 3.3, pal.ashlarWall, 'ashlar');
  const winHalfW = 2.4;
  const springY = 2.2;
  const archH = 1.25;
  clearM(-winHalfW, 0.35, 2.7, winHalfW, springY, 3.4);

  const archSteps = lod === 0 ? 12 : 8;
  for (let i = 0; i < archSteps; i += 1) {
    const t0 = i / archSteps;
    const t1 = (i + 1) / archSteps;
    const yA = springY + t0 * archH;
    const yB = springY + t1 * archH;
    const normY = Math.min(0.98, ((yA + yB) * 0.5 - springY) / archH);
    const halfW = winHalfW * Math.sqrt(Math.max(0.02, 1 - normY * normY));
    clearM(-halfW, yA, 2.7, halfW, yB, 3.4);
  }

  boxM(-2.6, 0.3, 2.7, -2.4, 2.4, 3.4, pal.limestoneLight, 'ashlar');
  boxM(2.4, 0.3, 2.7, 2.6, 2.4, 3.4, pal.limestoneLight, 'ashlar');
  boxM(-0.2, 3.35, 2.7, 0.2, 3.7, 3.4, pal.limestoneLight, 'ashlar');
  boxM(-0.9, 0.35, 2.9, -0.7, 3.3, 3.2, pal.limestoneLight, 'ashlar');
  boxM(0.7, 0.35, 2.9, 0.9, 3.3, 3.2, pal.limestoneLight, 'ashlar');
  boxM(-2.4, 2.1, 2.9, 2.4, 2.3, 3.2, pal.limestoneLight, 'ashlar');
  if (lod === 0) {
    boxM(-0.1, 2.3, 2.95, 0.1, 3.4, 3.15, pal.limestoneLight, 'ashlar');
    // Exterior cornice dentils above the +Z balcony bay
    for (let dx = -3.4; dx <= 3.4; dx += 0.6) {
      boxM(dx - 0.1, 3.55, 3.25, dx + 0.1, 3.7, 3.45, pal.limestoneLight, 'ashlar');
    }
  }

  // 5. Projecting Juliet balcony (+Z, z = 3.3..4.0)
  boxM(-3.3, 0.35, 3.8, 3.3, 0.5, 4.0, pal.pierStone, 'stone');
  boxM(-3.3, 1.15, 3.8, 3.3, 1.25, 4.0, pal.ironRail, 'blackiron');
  const railPickets = 13;
  for (let i = 0; i < railPickets; i += 1) {
    const px = -3.0 + (i / (railPickets - 1)) * 6.0;
    boxM(px - 0.06, 0.5, 3.85, px + 0.06, 1.15, 3.98, pal.ironRail, 'blackiron');
  }
  for (const fx of [-3.1, -0.8, 0.8, 3.1]) {
    boxM(fx - 0.1, 1.25, 3.82, fx + 0.1, 1.4, 4.0, pal.brassTrim, 'bronze');
  }

  // 6. Full 8m x 8m top ceiling slab & coffered walnut ceiling beams
  boxM(-4.0, 3.7, -4.0, 4.0, 4.0, 4.0, pal.deckStone, 'ashlar');
  boxM(-3.6, 3.5, -3.5, 3.6, 3.7, -3.1, pal.walnutDark, 'timber');
  boxM(-3.6, 3.5, 2.5, 3.6, 3.7, 2.9, pal.walnutDark, 'timber');
  boxM(-0.2, 3.5, -3.5, 0.2, 3.7, 2.9, pal.walnutDark, 'timber');
  boxM(-3.6, 3.5, -0.2, 3.6, 3.7, 0.2, pal.walnutDark, 'timber');

  boxM(-0.1, 3.15, -0.1, 0.1, 3.65, 0.1, pal.ironRail, 'blackiron');
  boxM(-0.55, 3.05, -0.55, 0.55, 3.18, 0.55, pal.brassTrim, 'bronze');
  clearM(-0.35, 3.05, -0.35, 0.35, 3.18, 0.35);
}

function buildFourPosterBed(m, pal, lod) {
  const { boxM } = m;

  boxM(-3.4, 0.3, -0.3, -1.0, 0.7, 1.7, pal.walnutDark, 'timber');
  boxM(-3.5, 0.3, -0.3, -3.3, 1.9, 1.7, pal.walnutDark, 'timber');
  boxM(-3.35, 0.9, 0.0, -3.25, 1.7, 1.4, pal.oakParquet, 'timber');

  boxM(-3.3, 0.7, -0.2, -1.1, 0.98, 1.6, pal.linenCream, 'fabric');
  boxM(-2.7, 0.92, -0.22, -1.08, 1.12, 1.62, pal.velvetBurgundy, 'silk');
  boxM(-2.9, 0.95, -0.15, -2.65, 1.1, 1.55, pal.linenCream, 'fabric');
  boxM(-3.3, 0.98, 0.0, -2.9, 1.25, 0.65, pal.linenCream, 'fabric');
  boxM(-3.3, 0.98, 0.75, -2.9, 1.25, 1.4, pal.linenCream, 'fabric');

  const posts = [
    [-3.4, -0.3],
    [-3.4, 1.55],
    [-1.15, -0.3],
    [-1.15, 1.55],
  ];
  for (const [px, pz] of posts) {
    boxM(px, 0.3, pz, px + 0.16, 2.7, pz + 0.16, pal.walnutDark, 'timber');
    boxM(px, 2.7, pz, px + 0.16, 2.85, pz + 0.16, pal.brassTrim, 'bronze');
  }
  boxM(-3.4, 2.55, -0.3, -1.0, 2.72, -0.14, pal.walnutDark, 'timber');
  boxM(-3.4, 2.55, 1.54, -1.0, 2.72, 1.7, pal.walnutDark, 'timber');
  boxM(-3.4, 2.55, -0.3, -3.24, 2.72, 1.7, pal.walnutDark, 'timber');
  boxM(-1.16, 2.55, -0.3, -1.0, 2.72, 1.7, pal.walnutDark, 'timber');

  boxM(-3.35, 2.38, -0.25, -1.05, 2.55, 1.65, pal.velvetSage, 'silk');
  for (const [px, pz] of posts) {
    boxM(px - 0.02, 1.1, pz - 0.02, px + 0.24, 2.55, pz + 0.24, pal.linenCream, 'fabric');
    if (lod === 0) {
      boxM(px - 0.04, 1.35, pz - 0.04, px + 0.26, 1.45, pz + 0.26, pal.rugGold, 'fabric');
    }
  }

  boxM(-3.4, 0.3, 1.9, -2.8, 0.85, 2.5, pal.walnutDark, 'timber');
  boxM(-3.2, 0.85, 2.1, -3.0, 1.15, 2.3, pal.brassTrim, 'bronze');
}

function buildSittingParlor(m, pal, lod) {
  const { boxM } = m;

  boxM(1.4, 0.65, -0.5, 2.4, 0.76, 0.7, pal.walnutDark, 'timber');
  for (const [lx, lz] of [
    [1.45, -0.45],
    [2.25, -0.45],
    [1.45, 0.55],
    [2.25, 0.55],
  ]) {
    boxM(lx, 0.3, lz, lx + 0.12, 0.65, lz + 0.12, pal.walnutDark, 'timber');
  }
  boxM(1.6, 0.76, -0.2, 2.2, 0.82, 0.4, pal.brassTrim, 'bronze');
  boxM(1.8, 0.82, 0.0, 2.0, 1.0, 0.2, pal.linenCream, 'glaze');

  boxM(2.6, 0.3, -0.4, 3.4, 0.62, 0.6, pal.walnutDark, 'timber');
  boxM(2.65, 0.62, -0.3, 3.3, 0.82, 0.5, pal.velvetEmerald, 'silk');
  boxM(3.15, 0.62, -0.4, 3.4, 1.35, 0.6, pal.velvetEmerald, 'silk');
  boxM(2.6, 0.62, -0.4, 3.35, 0.98, -0.25, pal.walnutDark, 'timber');
  boxM(2.6, 0.62, 0.45, 3.35, 0.98, 0.6, pal.walnutDark, 'timber');

  boxM(1.4, 0.3, -1.7, 2.4, 0.62, -0.9, pal.walnutDark, 'timber');
  boxM(1.5, 0.62, -1.6, 2.3, 0.82, -0.95, pal.velvetEmerald, 'silk');
  boxM(1.4, 0.62, -1.7, 2.4, 1.35, -1.45, pal.velvetEmerald, 'silk');
  boxM(1.4, 0.62, -1.65, 1.55, 0.98, -0.9, pal.walnutDark, 'timber');
  boxM(2.25, 0.62, -1.65, 2.4, 0.98, -0.9, pal.walnutDark, 'timber');

  boxM(2.95, 0.3, 1.2, 3.5, 1.1, 2.5, pal.walnutDark, 'timber');
  if (lod === 0) {
    boxM(2.92, 0.6, 1.4, 3.0, 0.72, 1.6, pal.brassTrim, 'bronze');
    boxM(2.92, 0.6, 2.1, 3.0, 0.72, 2.3, pal.brassTrim, 'bronze');
  }
}

function buildWetZoneScreenAndVanity(m, pal) {
  const { boxM } = m;

  const leaves = [
    [-3.5, -2.85, -1.75],
    [-2.85, -2.15, -1.6],
    [-2.15, -1.45, -1.75],
  ];
  for (const [lx0, lx1, lz] of leaves) {
    boxM(lx0, 0.3, lz, lx1, 0.85, lz + 0.14, pal.walnutDark, 'timber');
    boxM(lx0, 0.85, lz, lx0 + 0.1, 2.35, lz + 0.14, pal.walnutDark, 'timber');
    boxM(lx1 - 0.1, 0.85, lz, lx1, 2.35, lz + 0.14, pal.walnutDark, 'timber');
    boxM(lx0, 2.25, lz, lx1, 2.38, lz + 0.14, pal.walnutDark, 'timber');
    boxM(lx0 + 0.1, 0.85, lz + 0.03, lx1 - 0.1, 2.25, lz + 0.11, (x, y, z) => {
      const bar = x % 2 === 0 || y % 3 === 0;
      return bar ? pal.oakParquet(x, y, z) : pal.linenCream(x, y, z);
    }, 'fabric');
  }

  boxM(-3.3, 0.3, -3.45, -1.8, 0.95, -2.75, pal.walnutDark, 'timber');
  boxM(-3.35, 0.95, -3.48, -1.75, 1.08, -2.7, pal.limestoneLight, 'glaze');
  boxM(-2.62, 1.08, -3.35, -2.48, 1.32, -3.15, pal.brassTrim, 'bronze');
  boxM(-3.1, 1.4, -3.48, -2.0, 2.3, -3.38, pal.brassTrim, 'bronze');
  boxM(-3.0, 1.5, -3.44, -2.1, 2.2, -3.36, pal.floorSlate, 'glaze');
}

function buildLod2Shell(m) {
  const { boxM, clearM } = m;
  // Clean single-channel LOD2 architectural shell (0.25m grid, 32x16x32 -> exact 8m x 4m x 8m)
  boxM(-4.0, 0.0, -4.0, 4.0, 0.25, 4.0, 0x7a4e2a, 'timber');
  boxM(-4.0, 0.0, 3.25, 4.0, 0.25, 4.0, 0xd6ccb8, 'ashlar');
  // Perimeter walls (0.50m thick, aligned to 0.25m cells)
  boxM(-4.0, 0.25, -4.0, -3.5, 3.75, 3.25, 0xcfc5b0, 'plaster');
  boxM(3.5, 0.25, -4.0, 4.0, 3.75, 3.25, 0xcfc5b0, 'plaster');
  boxM(-4.0, 0.25, -4.0, 4.0, 3.75, -3.5, 0xcfc5b0, 'plaster');
  boxM(-4.0, 0.25, 2.75, 4.0, 3.75, 3.25, 0xb8ad9b, 'ashlar');
  // Four corner stone piers to full 4.0m (0.75m x 0.75m)
  for (const [x0, x1] of [[-4.0, -3.25], [3.25, 4.0]]) {
    for (const [z0, z1] of [[-4.0, -3.25], [3.25, 4.0]]) {
      boxM(x0, 0.25, z0, x1, 4.0, z1, 0x9c9180, 'ashlar');
    }
  }
  // Solid ceiling slab (y = 3.75..4.0)
  boxM(-4.0, 3.75, -4.0, 4.0, 4.0, 4.0, 0xb8ad9b, 'ashlar');
  // Simplified Juliet balcony curb & rail on +Z (single-channel opaque)
  boxM(-3.25, 0.25, 3.75, 3.25, 0.5, 4.0, 0x9c9180, 'stone');
  boxM(-3.25, 0.5, 3.75, 3.25, 1.25, 4.0, 0x2b2e33, 'blackiron');
  // Clear -Z corridor_door (1.50m x 2.50m, cleanly enclosing declared 1.2m x 2.3m portal)
  clearM(-0.75, 0.25, -4.0, 0.75, 2.75, -3.5);
  boxM(-1.0, 0.25, -4.0, -0.75, 2.75, -3.5, 0x4b2c19, 'timber');
  boxM(0.75, 0.25, -4.0, 1.0, 2.75, -3.5, 0x4b2c19, 'timber');
  boxM(-1.0, 2.75, -4.0, 1.0, 3.0, -3.5, 0xd6ccb8, 'ashlar');
  // Clear +Z grand window (5.00m x 3.00m)
  clearM(-2.5, 0.25, 2.75, 2.5, 3.25, 3.25);
}

function build(options = {}) {
  const lod = Math.max(0, Math.min(2, Math.round(options?.lod ?? options?.lodLevel ?? 0)));
  const vs = lod === 0 ? 0.1 : lod === 1 ? 0.2 : 0.25;
  const dimX = Math.round(8.0 / vs);
  const dimY = Math.round(4.0 / vs);
  const dimZ = Math.round(8.0 / vs);

  const g = new VoxelCraftGrid(dimX, dimY, dimZ, { voxelSizeMeters: vs, materialKeys: ['ashlar'] });

  const m = makeMeterHelpers(g, vs, dimX, dimY, dimZ);

  if (lod === 2) {
    buildLod2Shell(m);
  } else {
    const pal = {
      ashlarWall: paint('ashlar', 0xb8ad9b, { plane: 'xy', courseH: 4, blockW: 10 }),
      pierStone: paint('ashlar', 0x9c9180, { plane: 'xy', courseH: 4, blockW: 8 }),
      deckStone: paint('ashlar', 0xb6aa96, { plane: 'xz', blockW: 8, blockD: 8 }),
      limestoneLight: paint('plaster', 0xd6ccb8, { plane: 'xy' }),
      plasterWall: paint('plaster', 0xcfc5b0, { plane: 'xy' }),
      graniteDark: paint('ashlar', 0x5c5852, { plane: 'xy', courseH: 3, blockW: 8 }),

      floorSlate: paint('tile', 0x6b6d70, { plane: 'xz' }),
      floorTileWarm: paint('tile', 0xb09f84, { plane: 'xz' }),

      oakParquet: paint('timber', 0xa67442, { plane: 'xz' }),
      walnutFloor: paint('timber', 0x7a4e2a, { plane: 'xz' }),
      walnutDark: paint('timber', 0x4b2c19, { plane: 'xy' }),

      velvetBurgundy: paint('silk', 0x7d2128),
      velvetEmerald: paint('silk', 0x245947),
      velvetSage: paint('silk', 0x6c806a),
      linenCream: paint('silk', 0xe6decb),
      rugGold: paint('silk', 0xc99c3c),

      ironRail: paint('metal', 0x2b2e33),
      brassTrim: paint('metal', 0xd6ab48),
    };

    buildParquetFloorAndRugs(m, pal, lod);
    buildShellWindowAndBalcony(m, pal, lod);
    buildFourPosterBed(m, pal, lod);
    buildSittingParlor(m, pal, lod);
    buildWetZoneScreenAndVanity(m, pal);
    if (lod === 0) {
      const rawFront = wallFrame(g, 'front', 70);
      const frontRelief = (u0, v0, d0, u1, v1, d1, col, mat) => rawFront(u0, v0, d0, u1, v1, d1, col, mat || 'ashlar');
      steppedPier(frontRelief, { center: 11, base: 4, spring: 22, half: 2, stone: pal.pierStone, trim: pal.limestoneLight });
      steppedPier(frontRelief, { center: 69, base: 4, spring: 22, half: 2, stone: pal.pierStone, trim: pal.limestoneLight });
    }
  }

  options?.inspectGrid?.(g, 'root');

  const handle = buildCraftAssetHandle(ENTRY_ID, g, { lodLevel: 0 });
  handle.groundOffsetY = 0;
  handle.complexMeta = COMPLEX_META;
  handle.kineticParts = [];
  handle.interactionSockets = interactionSockets;
  handle.atomicSpec = atomicSpec;
  handle.roomKit = roomKit;
  if (handle.object3D) {
    handle.object3D.name = ENTRY_ID;
  }
  return handle;
}

const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_suite_corridor_door',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.3, z: -4.5 }), yaw: 0 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.3, z: -4.0 }), yaw: 0 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.3, z: -3.1 }), yaw: 0 }),
  }),
  Object.freeze({
    id: 'sock_suite_canopy_bed',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -0.6, y: 0.3, z: 0.7 }), yaw: -Math.PI / 2 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -2.2, y: 0.98, z: 0.7 }), yaw: -Math.PI / 2 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -0.4, y: 0.3, z: 0.7 }), yaw: Math.PI / 2 }),
  }),
  Object.freeze({
    id: 'sock_suite_parlor_chair',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 2.1, y: 0.3, z: 0.1 }), yaw: Math.PI / 2 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 3.0, y: 0.62, z: 0.1 }), yaw: Math.PI / 2 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 2.0, y: 0.3, z: 0.1 }), yaw: -Math.PI / 2 }),
  }),
  Object.freeze({
    id: 'sock_suite_washbasin_water',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -2.55, y: 0.3, z: -2.2 }), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -2.55, y: 1.08, z: -3.1 }), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -2.55, y: 0.3, z: -2.0 }), yaw: 0 }),
  }),
]);

const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({ id: 'suite_corridor_door', kind: 'door', socket: 'sock_suite_corridor_door', at: Object.freeze([0.0, 0.3, -4.0]) }),
    Object.freeze({ id: 'suite_canopy_bed', kind: 'rest', socket: 'sock_suite_canopy_bed', at: Object.freeze([-2.2, 0.98, 0.7]) }),
    Object.freeze({ id: 'suite_parlor_chair', kind: 'seat', socket: 'sock_suite_parlor_chair', at: Object.freeze([3.0, 0.62, 0.1]) }),
    Object.freeze({ id: 'suite_washbasin_water', kind: 'water', socket: 'sock_suite_washbasin_water', at: Object.freeze([-2.55, 1.08, -3.1]) }),
  ]),
});

const roomKit = Object.freeze({
  slots: Object.freeze([
    Object.freeze({ id: 'plan', kind: 'plan', at: Object.freeze([0, 0, 0]), yaw: 0, sizeM: Object.freeze([8, 4, 8]), options: Object.freeze(['primary_plan']) }),
    Object.freeze({ id: 'finish_trim', kind: 'wall', at: Object.freeze([0, 0, 0]), yaw: 0, sizeM: Object.freeze([2, 2, 0.25]), options: Object.freeze(['trim_standard', 'trim_weathered']) }),
  ]),
  variants: Object.freeze([
    Object.freeze({
      id: 'primary_plan',
      kind: 'plan',
      use: 'landmark',
      rooms: Object.freeze([
        Object.freeze({ roomId: 'suite_zone', floorId: 0, kind: 'bedroom', x: 0, z: 0, hx: 3.5, hz: 3.5, floorY: 0, ceiling: 3.7 }),
      ]),
      connectors: Object.freeze([]),
      targets: Object.freeze([
        Object.freeze({ id: 'primary_focus', kind: 'room', at: Object.freeze([0, 0, 0]) }),
      ]),
      parts: Object.freeze([
        Object.freeze({ id: 'finish_trim', roomId: 'suite_zone' }),
      ]),
    }),
    Object.freeze({ id: 'trim_standard', kind: 'wall', material: 'ashlar_stone' }),
    Object.freeze({ id: 'trim_weathered', kind: 'wall', material: 'weathered_stone' }),
  ]),
});

export default Object.freeze({
  id: ENTRY_ID,
  name: '庭院旅馆豪华套房跨',
  pack: 'pack_cx_complex_prototypes',
  category: 'complex_prototype',
  groundOffsetY: 0,
  complexMeta: COMPLEX_META,
  interactionSockets,
  atomicSpec,
  roomKit,
  build,
});
