/**
 * @file src/content/packs/complex_prototypes/cx_palace_precinct_corner.js
 * Session 4 Phase 2 Bonus Wave CX03 (seat neon04):
 * Palace Precinct corner defensive arrow-tower shaft bay (8m x 4m x 8m complex
 * prototype, corner interface, stackable up to 7 tiers / 28m) with three true
 * voxel LOD tiers (0.1m / 0.2m / 0.25m).
 * Features heavy grey-white ashlar masonry, alternating warm sandstone corner
 * quoins and stringcourses, splayed arrow-slit embrasures on exterior -X/-Z
 * faces, arched +X/+Z rampart-link portals, +Y central stair hatch, L-shaped
 * interior corner stone staircase, oak guard-post balustrades, weapon rack,
 * arrow chest, and duty bench.
 */

import { grid, paint } from '../../../core/VoxelV3SurfaceCraft.js';
import { buildCraftAssetHandle } from '../../../core/VoxelCraftKernel.js';
import { wallFrame, archRing } from '../../../core/ArchitecturalRelief.js';

const ENTRY_ID = 'cx_palace_precinct_corner';

const complexMeta = Object.freeze({
  planId: 'palace_precinct',
  revision: 1,
  moduleId: 'corner',
  interfaceId: 'corner',
  sizeM: Object.freeze([8, 4, 8]),
  portals: Object.freeze([
    Object.freeze({
      face: '+X',
      centerM: Object.freeze([4, 1.4, 0]),
      widthM: 2.2,
      heightM: 2.6,
      role: 'rampart_link',
    }),
    Object.freeze({
      face: '+Z',
      centerM: Object.freeze([0, 1.4, 4]),
      widthM: 2.2,
      heightM: 2.6,
      role: 'rampart_link',
    }),
    Object.freeze({
      face: '+Y',
      centerM: Object.freeze([0, 4, 0]),
      widthM: 2.2,
      heightM: 0.4,
      role: 'tower_stair',
    }),
  ]),
  walkSurfaces: Object.freeze(['corner_tower_guard_floor']),
});

function boxM(g, vs, x0, y0, z0, x1, y1, z1, col) {
  const ix0 = Math.max(0, Math.min(g.dimX - 1, Math.floor(x0 / vs + 1e-6)));
  const iy0 = Math.max(0, Math.min(g.dimY - 1, Math.floor(y0 / vs + 1e-6)));
  const iz0 = Math.max(0, Math.min(g.dimZ - 1, Math.floor(z0 / vs + 1e-6)));
  const ix1 = Math.max(ix0, Math.min(g.dimX - 1, Math.ceil(x1 / vs - 1e-6) - 1));
  const iy1 = Math.max(iy0, Math.min(g.dimY - 1, Math.ceil(y1 / vs - 1e-6) - 1));
  const iz1 = Math.max(iz0, Math.min(g.dimZ - 1, Math.ceil(z1 / vs - 1e-6) - 1));
  g.box(ix0, iy0, iz0, ix1, iy1, iz1, col);
}

function clearBoxM(g, vs, x0, y0, z0, x1, y1, z1) {
  const ix0 = Math.max(0, Math.min(g.dimX - 1, Math.floor(x0 / vs + 1e-6)));
  const iy0 = Math.max(0, Math.min(g.dimY - 1, Math.floor(y0 / vs + 1e-6)));
  const iz0 = Math.max(0, Math.min(g.dimZ - 1, Math.floor(z0 / vs + 1e-6)));
  const ix1 = Math.max(ix0, Math.min(g.dimX - 1, Math.ceil(x1 / vs - 1e-6) - 1));
  const iy1 = Math.max(iy0, Math.min(g.dimY - 1, Math.ceil(y1 / vs - 1e-6) - 1));
  const iz1 = Math.max(iz0, Math.min(g.dimZ - 1, Math.ceil(z1 / vs - 1e-6) - 1));
  g.clearBox(ix0, iy0, iz0, ix1, iy1, iz1);
}

function makePalette() {
  return {
    ashlarPale: paint('ashlar', 0xc9c6be),
    ashlarMid: paint('ashlar', 0xb0aca2),
    ashlarDark: paint('ashlar', 0x8f8b82),
    plinthStone: paint('ashlar', 0x726f68),
    sandstoneWarm: paint('ashlar', 0xcfa978),
    sandstoneDeep: paint('ashlar', 0xb38a59),
    sandstoneLight: paint('ashlar', 0xdfbe90),
    flagstoneMid: paint('ashlar', 0x8d8a83),
    slateDark: paint('ashlar', 0x5d6166),
    stairTread: paint('ashlar', 0xa69c8e),
    stairRiser: paint('ashlar', 0x80796f),
    oakDark: paint('timber', 0x593d26),
    oakMid: paint('timber', 0x7a5536),
    oakLight: paint('timber', 0x996d46),
    ironMatte: paint('metal', 0x45494f),
    ironLight: paint('metal', 0x676d75),
    brassMuted: paint('metal', 0xb58f48),
    bannerCrimson: paint('silk', 0x942f2d),
    bannerGold: paint('silk', 0xc99c47),
    leatherBrown: paint('fur', 0x694228),
  };
}

function buildCornerTowerGrid(lod) {
  const vs = lod === 0 ? 0.1 : lod === 1 ? 0.2 : 0.25;
  const dimX = Math.round(8 / vs);
  const dimY = Math.round(4 / vs);
  const dimZ = Math.round(8 / vs);
  const g = grid(dimX, dimY, dimZ, vs);
  const pal = makePalette();

  if (lod === 2) {
    // Lean LOD2 corner tower shell on 32x16x32 @ 0.25m (exact 8x4x8m, bufMinY === 0, single material).
    // Floor sits at y = 0.25m (within 0.05m of LOD0/1 0.20m and flush with wall LOD2 0.25m).
    boxM(g, vs, 0, 0, 0, 8, 0.25, 8, 0x8d8a83);
    boxM(g, vs, 0, 0.25, 0, 0.75, 3.5, 8, 0xb0aca2);
    boxM(g, vs, 0, 0.25, 0, 8, 3.5, 0.75, 0xb0aca2);
    boxM(g, vs, 7.25, 0.25, 0, 8, 3.5, 8, 0xc9c6be);
    boxM(g, vs, 0, 0.25, 7.25, 8, 3.5, 8, 0xc9c6be);
    boxM(g, vs, 0, 3.5, 0, 8, 4.0, 8, 0xcfa978);
    // Corner sandstone quoins aligned to 0.25m grid
    for (const [qx, qz] of [[0, 0], [7.25, 0], [0, 7.25], [7.25, 7.25]]) {
      boxM(g, vs, qx, 0.25, qz, qx + 0.75, 3.5, qz + 0.75, 0xcfa978);
    }
    // Simplified solid-backed L-shaped corner stone staircase aligned to 0.25m steps (<= 0.30m maxStepUp)
    for (let s = 0; s < 6; s += 1) {
      const sz1 = 4.75 - s * 0.5;
      const sz0 = Math.max(2.25, sz1 - 0.5);
      const syTop = 0.5 + s * 0.25;
      boxM(g, vs, 0.75, 0.25, sz0, 2.0, syTop, sz1, 0xa69c8e);
    }
    boxM(g, vs, 0.75, 0.25, 0.75, 2.25, 2.0, 2.25, 0xa69c8e);
    for (let s = 0; s < 6; s += 1) {
      const sx0 = 2.25 + s * 0.5;
      const sx1 = Math.min(4.75, sx0 + 0.5);
      const syTop = 2.25 + s * 0.25;
      boxM(g, vs, sx0, 0.25, 0.75, sx1, syTop, 2.0, 0xa69c8e);
    }
    // Clear +X, +Z rampart_link portals (2.50m x 2.50m) & +Y tower_stair hatch (2.50m x 2.50m)
    clearBoxM(g, vs, 7.25, 0.25, 2.75, 8.0, 2.75, 5.25);
    clearBoxM(g, vs, 2.75, 0.25, 7.25, 5.25, 2.75, 8.0);
    clearBoxM(g, vs, 2.75, 3.5, 2.75, 5.25, 4.0, 5.25);
    return g;
  }

  // 1. Guardroom flagstone floor slab (y = 0..0.2, guarantees bufMinY === 0)
  boxM(g, vs, 0, 0, 0, 8, 0.2, 8, pal.flagstoneMid);
  // Inlaid sandstone border and central dark slate pavers
  boxM(g, vs, 1.0, 0.1, 1.0, 7.2, 0.2, 7.2, pal.sandstoneDeep);
  boxM(g, vs, 1.3, 0.1, 1.3, 6.9, 0.2, 6.9, pal.flagstoneMid);
  boxM(g, vs, 2.6, 0.1, 2.6, 5.6, 0.2, 5.6, pal.slateDark);
  if (lod === 0) {
    for (let x = 2.8; x < 5.4; x += 0.6) {
      for (let z = 2.8; z < 5.4; z += 0.6) {
        if ((Math.round(x * 10) + Math.round(z * 10)) % 12 === 0) {
          boxM(g, vs, x, 0.1, z, x + 0.3, 0.2, z + 0.3, pal.ashlarMid);
        }
      }
    }
  }

  // 2. Heavy ashlar stone perimeter walls (exterior -X/-Z = 0.9m thick, interior +X/+Z = 0.7m thick)
  // Base plinth course (y = 0.2..0.6)
  boxM(g, vs, 0, 0.2, 0, 0.9, 0.6, 8.0, pal.plinthStone);
  boxM(g, vs, 0, 0.2, 0, 8.0, 0.6, 0.9, pal.plinthStone);
  boxM(g, vs, 7.3, 0.2, 0, 8.0, 0.6, 8.0, pal.plinthStone);
  boxM(g, vs, 0, 0.2, 7.3, 8.0, 0.6, 8.0, pal.plinthStone);

  // Main grey-white ashlar shaft courses (y = 0.6..3.6) with alternating masonry tone bands
  const courses = [
    [0.6, 1.2, pal.ashlarMid],
    [1.2, 1.8, pal.ashlarPale],
    [1.8, 2.4, pal.ashlarMid],
    [2.4, 3.0, pal.ashlarPale],
    [3.0, 3.6, pal.ashlarDark],
  ];
  for (const [cy0, cy1, cCol] of courses) {
    boxM(g, vs, 0, cy0, 0, 0.9, cy1, 8.0, cCol);
    boxM(g, vs, 0, cy0, 0, 8.0, cy1, 0.9, cCol);
    boxM(g, vs, 7.3, cy0, 0, 8.0, cy1, 8.0, cCol);
    boxM(g, vs, 0, cy0, 7.3, 8.0, cy1, 8.0, cCol);
  }

  // Warm sandstone lower stringcourse (y = 0.2..0.4) & upper cornice belt (y = 3.6..4.0)
  boxM(g, vs, 0, 0.2, 0, 0.2, 0.4, 8.0, pal.sandstoneDeep);
  boxM(g, vs, 0, 0.2, 0, 8.0, 0.4, 0.2, pal.sandstoneDeep);
  boxM(g, vs, 7.8, 0.2, 0, 8.0, 0.4, 8.0, pal.sandstoneDeep);
  boxM(g, vs, 0, 0.2, 7.8, 8.0, 0.4, 8.0, pal.sandstoneDeep);

  // Upper ceiling slab (y = 3.6..4.0) with sandstone cornice edge
  boxM(g, vs, 0, 3.6, 0, 8.0, 4.0, 8.0, pal.ashlarMid);
  boxM(g, vs, 0, 3.6, 0, 0.3, 4.0, 8.0, pal.sandstoneWarm);
  boxM(g, vs, 0, 3.6, 0, 8.0, 4.0, 0.3, pal.sandstoneWarm);
  boxM(g, vs, 7.7, 3.6, 0, 8.0, 4.0, 8.0, pal.sandstoneWarm);
  boxM(g, vs, 0, 3.6, 7.7, 8.0, 4.0, 8.0, pal.sandstoneWarm);

  // 3. Alternating warm sandstone corner quoins (all four outer corners)
  const quoinSteps = [0.4, 0.8, 1.2, 1.6, 2.0, 2.4, 2.8, 3.2];
  for (let idx = 0; idx < quoinSteps.length; idx++) {
    const qy0 = quoinSteps[idx];
    const qy1 = qy0 + 0.4;
    const isLong = idx % 2 === 0;
    const qCol = isLong ? pal.sandstoneWarm : pal.sandstoneLight;
    const extA = isLong ? 1.2 : 0.8;
    const extB = isLong ? 0.8 : 1.2;

    // Outer defensive corner (-X, -Z)
    boxM(g, vs, 0, qy0, 0, extA, qy1, 0.3, qCol);
    boxM(g, vs, 0, qy0, 0, 0.3, qy1, extB, qCol);
    // Corner (+X, -Z)
    boxM(g, vs, 8.0 - extA, qy0, 0, 8.0, qy1, 0.3, qCol);
    boxM(g, vs, 7.7, qy0, 0, 8.0, qy1, extB, qCol);
    // Corner (-X, +Z)
    boxM(g, vs, 0, qy0, 7.7, extA, qy1, 8.0, qCol);
    boxM(g, vs, 0, qy0, 8.0 - extB, 0.3, qy1, 8.0, qCol);
    // Interior corner (+X, +Z)
    boxM(g, vs, 8.0 - extA, qy0, 7.7, 8.0, qy1, 8.0, qCol);
    boxM(g, vs, 7.7, qy0, 8.0 - extB, 8.0, qy1, 8.0, qCol);
  }

  // Exterior cornice corbel teeth on -X and -Z faces (lod <= 1)
  if (lod <= 1) {
    for (let pos = 1.4; pos <= 6.6; pos += 0.8) {
      boxM(g, vs, 0, 3.4, pos - 0.15, 0.25, 3.6, pos + 0.15, pal.sandstoneDeep);
      boxM(g, vs, pos - 0.15, 3.4, 0, pos + 0.15, 3.6, 0.25, pal.sandstoneDeep);
    }
  }

  // 4. Exterior arrow-slit embrasures on -X and -Z defensive walls
  const slitCenters = [2.5, 5.5];
  for (const sc of slitCenters) {
    // -X wall arrow slit (interior splayed niche + narrow exterior vertical slit)
    boxM(g, vs, 0, 0.9, sc - 0.5, 0.9, 1.1, sc + 0.5, pal.sandstoneDeep);
    boxM(g, vs, 0, 2.6, sc - 0.5, 0.9, 2.8, sc + 0.5, pal.sandstoneWarm);
    clearBoxM(g, vs, 0.35, 1.1, sc - 0.45, 0.95, 2.6, sc + 0.45);
    clearBoxM(g, vs, 0, 1.2, sc - 0.1, 0.4, 2.55, sc + 0.1);
    if (lod <= 1) {
      // Crosslet horizontal sighting notch
      clearBoxM(g, vs, 0, 1.8, sc - 0.25, 0.4, 2.0, sc + 0.25);
    }

    // -Z wall arrow slit (interior splayed niche + narrow exterior vertical slit)
    boxM(g, vs, sc - 0.5, 0.9, 0, sc + 0.5, 1.1, 0.9, pal.sandstoneDeep);
    boxM(g, vs, sc - 0.5, 2.6, 0, sc + 0.5, 2.8, 0.9, pal.sandstoneWarm);
    clearBoxM(g, vs, sc - 0.45, 1.1, 0.35, sc + 0.45, 2.6, 0.95);
    clearBoxM(g, vs, sc - 0.1, 1.2, 0, sc + 0.1, 2.55, 0.4);
    if (lod <= 1) {
      clearBoxM(g, vs, sc - 0.25, 1.8, 0, sc + 0.25, 2.0, 0.4);
    }
  }

  // 5. Interior rampart-link portals (+X and +Z, aligned to centerM [4,1.4,0] & [0,1.4,4], 2.2m x 2.6m)
  // +X portal (z = 2.9..5.1, y = 0.2..2.8)
  boxM(g, vs, 7.2, 0.2, 2.6, 8.0, 2.9, 2.9, pal.sandstoneWarm);
  boxM(g, vs, 7.2, 0.2, 5.1, 8.0, 2.9, 5.4, pal.sandstoneWarm);
  boxM(g, vs, 7.2, 2.8, 2.6, 8.0, 3.1, 5.4, pal.sandstoneLight);
  clearBoxM(g, vs, 7.15, 0.2, 2.9, 8.0, 2.6, 5.1);
  clearBoxM(g, vs, 7.15, 2.6, 3.1, 8.0, 2.8, 4.9);

  // +Z portal (x = 2.9..5.1, y = 0.2..2.8)
  boxM(g, vs, 2.6, 0.2, 7.2, 2.9, 2.9, 8.0, pal.sandstoneWarm);
  boxM(g, vs, 5.1, 0.2, 7.2, 5.4, 2.9, 8.0, pal.sandstoneWarm);
  boxM(g, vs, 2.6, 2.8, 7.2, 5.4, 3.1, 8.0, pal.sandstoneLight);
  clearBoxM(g, vs, 2.9, 0.2, 7.15, 5.1, 2.6, 8.0);
  clearBoxM(g, vs, 3.1, 2.6, 7.15, 4.9, 2.8, 8.0);

  // 6. Heavy oak ceiling joists & +Y central stair hatch (centerM [0, 4, 0], width 2.2m -> 2.9..5.1)
  for (const jz of [1.4, 2.7, 5.3, 6.6]) {
    boxM(g, vs, 0.9, 3.35, jz - 0.12, 7.3, 3.6, jz + 0.12, pal.oakDark);
  }
  for (const jx of [2.7, 5.3]) {
    boxM(g, vs, jx - 0.12, 3.35, 0.9, jx + 0.12, 3.6, 7.3, pal.oakDark);
  }
  // Sandstone curb collar framing the +Y stair hatch
  boxM(g, vs, 2.7, 3.6, 2.7, 5.3, 4.0, 5.3, pal.sandstoneWarm);
  clearBoxM(g, vs, 2.9, 3.3, 2.9, 5.1, 4.0, 5.1);

  // 7. Interior L-shaped corner stone staircase (guard floor -> -X/-Z landing -> +Y hatch)
  // Lower flight along -X wall (x = 0.9..2.2, z from 4.8 down to 2.4, y from 0.2 to 1.8)
  const lowerSteps = 8;
  for (let s = 0; s < lowerSteps; s++) {
    const sz1 = 4.8 - s * 0.3;
    const sz0 = sz1 - 0.3;
    const syTop = 0.4 + s * 0.2;
    boxM(g, vs, 0.9, 0.2, sz0, 2.2, Math.max(0.2, syTop - 0.1), sz1, pal.stairRiser);
    boxM(g, vs, 0.9, Math.max(0.2, syTop - 0.1), sz0, 2.2, syTop, sz1, pal.stairTread);
  }
  // Corner stone landing at (-X, -Z) (x = 0.9..2.4, z = 0.9..2.4, y = 0.2..1.9)
  boxM(g, vs, 0.9, 0.2, 0.9, 2.4, 1.8, 2.4, pal.ashlarDark);
  boxM(g, vs, 0.9, 1.8, 0.9, 2.4, 1.95, 2.4, pal.sandstoneWarm);
  // Recessed storage alcove carved under the corner landing (keeps interior dynamic)
  clearBoxM(g, vs, 1.2, 0.2, 1.2, 2.4, 1.4, 2.1);

  // Upper flight along -Z wall (z = 0.9..2.2, x from 2.4 to 4.8, y from 1.95 to 3.55)
  const upperSteps = 8;
  for (let s = 0; s < upperSteps; s++) {
    const sx0 = 2.4 + s * 0.3;
    const sx1 = sx0 + 0.3;
    const syTop = 2.15 + s * 0.2;
    const syBot = Math.max(1.5, syTop - 0.45);
    boxM(g, vs, sx0, syBot, 0.9, sx1, syTop - 0.1, 2.2, pal.stairRiser);
    boxM(g, vs, sx0, syTop - 0.1, 0.9, sx1, syTop, 2.2, pal.stairTread);
  }
  // Stone support pier under upper flight end
  boxM(g, vs, 4.4, 0.2, 0.9, 4.9, 3.2, 2.2, pal.ashlarDark);
  // Short upper stone landing connecting into +Y hatch lip (x = 4.6..5.3, z = 0.9..2.8)
  boxM(g, vs, 4.5, 3.25, 0.9, 5.2, 3.6, 2.9, pal.stairTread);

  // 8. Guard post wooden balustrades (along stair edges & rampart watch station)
  // Lower flight oak rail & posts (x = 2.2..2.35)
  boxM(g, vs, 2.15, 0.2, 4.65, 2.35, 1.25, 4.85, pal.oakDark);
  boxM(g, vs, 2.15, 1.8, 2.2, 2.35, 2.85, 2.4, pal.oakDark);
  for (let s = 0; s < lowerSteps; s++) {
    const sz = 4.65 - s * 0.3;
    const sy = 0.4 + s * 0.2;
    boxM(g, vs, 2.2, sy + 0.75, sz - 0.15, 2.35, sy + 0.9, sz + 0.15, pal.oakMid);
    if (lod === 0 && s % 2 === 1) {
      boxM(g, vs, 2.22, sy, sz - 0.05, 2.32, sy + 0.75, sz + 0.05, pal.oakLight);
    }
  }
  // Upper flight oak handrail (z = 2.15..2.35)
  for (let s = 0; s < upperSteps; s++) {
    const sx = 2.55 + s * 0.3;
    const sy = 2.15 + s * 0.2;
    boxM(g, vs, sx - 0.15, sy + 0.75, 2.15, sx + 0.15, sy + 0.9, 2.3, pal.oakMid);
    if (lod === 0 && s % 2 === 0) {
      boxM(g, vs, sx - 0.05, sy, 2.18, sx + 0.05, sy + 0.75, 2.28, pal.oakLight);
    }
  }

  // Guard post wooden barrier rail in southeast corner framing the watch station
  boxM(g, vs, 5.5, 0.2, 5.4, 5.7, 1.2, 5.6, pal.oakDark);
  boxM(g, vs, 7.0, 0.2, 5.4, 7.2, 1.2, 5.6, pal.oakDark);
  boxM(g, vs, 5.5, 0.2, 7.0, 5.7, 1.2, 7.2, pal.oakDark);
  boxM(g, vs, 5.5, 1.0, 5.42, 7.2, 1.15, 5.58, pal.oakMid);
  boxM(g, vs, 5.5, 0.55, 5.44, 7.2, 0.65, 5.56, pal.oakLight);
  boxM(g, vs, 5.52, 1.0, 5.5, 5.68, 1.15, 7.2, pal.oakMid);
  if (lod <= 1) {
    for (let bx = 5.9; bx <= 6.8; bx += 0.3) {
      boxM(g, vs, bx, 0.2, 5.45, bx + 0.1, 1.0, 5.55, pal.oakLight);
    }
    for (let bz = 5.9; bz <= 6.8; bz += 0.3) {
      boxM(g, vs, 5.55, 0.2, bz, 5.65, 1.0, bz + 0.1, pal.oakLight);
    }
  }

  // 9. Garrison interior furnishings (weapon rack, arrow chest, duty bench, heraldic shields)
  // Guard duty bench along northeast wall (x = 5.4..6.9, z = 1.0..1.6)
  boxM(g, vs, 5.4, 0.2, 1.05, 5.6, 0.55, 1.55, pal.oakDark);
  boxM(g, vs, 6.7, 0.2, 1.05, 6.9, 0.55, 1.55, pal.oakDark);
  boxM(g, vs, 5.35, 0.55, 1.0, 6.95, 0.68, 1.6, pal.oakMid);

  // Weapon rack against +X interior pier (x = 6.9..7.3, z = 1.5..2.5)
  boxM(g, vs, 6.95, 0.2, 1.5, 7.25, 1.9, 1.65, pal.oakDark);
  boxM(g, vs, 6.95, 0.2, 2.35, 7.25, 1.9, 2.5, pal.oakDark);
  boxM(g, vs, 6.95, 0.8, 1.5, 7.2, 0.95, 2.5, pal.oakMid);
  boxM(g, vs, 6.95, 1.6, 1.5, 7.2, 1.75, 2.5, pal.oakMid);
  if (lod <= 1) {
    // Three standing halberds / spears with matte iron blades
    for (const pz of [1.75, 2.0, 2.25]) {
      boxM(g, vs, 7.05, 0.2, pz - 0.04, 7.13, 2.1, pz + 0.04, pal.oakLight);
      boxM(g, vs, 7.03, 2.1, pz - 0.06, 7.15, 2.55, pz + 0.06, pal.ironLight);
    }
  }

  // Iron-banded wooden arrow & supply chest in southwest alcove (x = 1.1..2.2, z = 5.9..6.7)
  boxM(g, vs, 1.1, 0.2, 5.9, 2.2, 0.85, 6.7, pal.oakMid);
  boxM(g, vs, 1.08, 0.72, 5.88, 2.22, 0.88, 6.72, pal.oakDark);
  boxM(g, vs, 1.25, 0.2, 5.88, 1.38, 0.88, 6.72, pal.ironMatte);
  boxM(g, vs, 1.92, 0.2, 5.88, 2.05, 0.88, 6.72, pal.ironMatte);
  boxM(g, vs, 1.58, 0.6, 5.85, 1.72, 0.78, 5.95, pal.brassMuted);

  // Standing leather quiver barrel with crimson-fletched arrows beside chest (lod <= 1)
  if (lod <= 1) {
    boxM(g, vs, 2.35, 0.2, 6.1, 2.7, 0.85, 6.45, pal.leatherBrown);
    boxM(g, vs, 2.4, 0.85, 6.15, 2.65, 1.15, 6.4, pal.bannerCrimson);
    boxM(g, vs, 2.45, 0.85, 6.2, 2.6, 1.2, 6.35, pal.bannerGold);
  }

  // Heraldic wall shield & palace crimson banner mounted on +X/+Z interior corner piers (lod <= 1)
  if (lod <= 1) {
    // Crimson/gold banner on +X pier (z = 5.7..6.5)
    boxM(g, vs, 7.18, 1.5, 5.7, 7.3, 2.9, 6.5, pal.bannerCrimson);
    boxM(g, vs, 7.16, 1.9, 5.9, 7.28, 2.5, 6.3, pal.bannerGold);
    boxM(g, vs, 7.15, 2.85, 5.6, 7.3, 3.0, 6.6, pal.ironMatte);
    // Round iron-rimmed guard shield on +Z pier (x = 5.8..6.6)
    boxM(g, vs, 5.85, 1.7, 7.18, 6.55, 2.4, 7.3, pal.ironMatte);
    boxM(g, vs, 6.0, 1.85, 7.15, 6.4, 2.25, 7.26, pal.bannerCrimson);
    boxM(g, vs, 6.12, 1.97, 7.12, 6.28, 2.13, 7.22, pal.brassMuted);
  }

  // LOD0 portal-safe ArchitecturalRelief framing +X and +Z rampart-link portals (mat = 1)
  if (lod === 0) {
    const eastStamp = wallFrame(g, 'right', 75);
    archRing(eastStamp, {
      center: 40,
      spring: 18,
      radius: 11,
      thickness: 2,
      depth: 2,
      stone: pal.sandstoneWarm,
      joint: pal.ashlarDark,
      key: pal.sandstoneLight,
    });
    const southStamp = wallFrame(g, 'front', 75);
    archRing(southStamp, {
      center: 40,
      spring: 18,
      radius: 11,
      thickness: 2,
      depth: 2,
      stone: pal.sandstoneWarm,
      joint: pal.ashlarDark,
      key: pal.sandstoneLight,
    });
  }

  return g;
}

const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_rampart_link_east',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 2.2, y: 0.2, z: 0.0 }), yaw: Math.PI / 2 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 3.6, y: 0.2, z: 0.0 }), yaw: Math.PI / 2 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 1.8, y: 0.2, z: 0.0 }), yaw: -Math.PI / 2 }),
  }),
  Object.freeze({
    id: 'sock_rampart_link_south',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.2, z: 2.2 }), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.2, z: 3.6 }), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.2, z: 1.8 }), yaw: 0 }),
  }),
  Object.freeze({
    id: 'sock_guard_duty_bench',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 2.15, y: 0.2, z: -1.6 }), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 2.15, y: 0.2, z: -2.7 }), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 2.15, y: 0.2, z: -1.4 }), yaw: 0 }),
  }),
  Object.freeze({
    id: 'sock_arrow_supply_chest',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -1.4, y: 0.2, z: 2.3 }), yaw: -Math.PI / 2 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -2.35, y: 0.2, z: 2.3 }), yaw: -Math.PI / 2 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -1.2, y: 0.2, z: 2.3 }), yaw: Math.PI / 2 }),
  }),
]);

const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({ id: 'rampart_link_east', kind: 'door', socket: 'sock_rampart_link_east', at: Object.freeze([3.6, 0.2, 0.0]) }),
    Object.freeze({ id: 'rampart_link_south', kind: 'door', socket: 'sock_rampart_link_south', at: Object.freeze([0.0, 0.2, 3.6]) }),
    Object.freeze({ id: 'guard_duty_bench', kind: 'seat', socket: 'sock_guard_duty_bench', at: Object.freeze([2.15, 0.2, -2.7]) }),
    Object.freeze({ id: 'arrow_supply_chest', kind: 'storage', socket: 'sock_arrow_supply_chest', at: Object.freeze([-2.35, 0.2, 2.3]), accepts: Object.freeze(['weapon', 'tool']), slots: 4 }),
  ]),
});

const roomKit = Object.freeze({
  slots: Object.freeze([
    Object.freeze({ id: 'plan', kind: 'plan', at: Object.freeze([0, 0, 0]), yaw: 0, sizeM: Object.freeze([8, 4, 8]), options: Object.freeze(['corner_tower_plan']) }),
    Object.freeze({ id: 'corner_wall_trim', kind: 'wall', at: Object.freeze([0, 0, 0]), yaw: 0, sizeM: Object.freeze([2, 2, 0.25]), options: Object.freeze(['ashlar_stone', 'sandstone_quoin']) }),
  ]),
  variants: Object.freeze([
    Object.freeze({
      id: 'corner_tower_plan',
      kind: 'plan',
      use: 'landmark',
      rooms: Object.freeze([
        Object.freeze({ roomId: 'guard_room', floorId: 0, kind: 'tower', x: 0, z: 0, hx: 3.5, hz: 3.5, floorY: 0, ceiling: 3.6 }),
      ]),
      connectors: Object.freeze([]),
      targets: Object.freeze([
        Object.freeze({ id: 'target_guard_room', kind: 'tower', at: Object.freeze([0, 0, 0]) }),
      ]),
      parts: Object.freeze([
        Object.freeze({ id: 'corner_wall_trim', roomId: 'guard_room' }),
      ]),
    }),
    Object.freeze({ id: 'ashlar_stone', kind: 'wall', material: 'ashlar_stone' }),
    Object.freeze({ id: 'sandstone_quoin', kind: 'wall', material: 'sandstone_quoin' }),
  ]),
});

export default Object.freeze({
  id: ENTRY_ID,
  name: '宫城四角箭塔塔身跨',
  pack: 'pack_cx_complex_prototypes',
  category: 'complex_prototype',
  groundOffsetY: 0,
  complexMeta,
  interactionSockets,
  atomicSpec,
  roomKit,
  build(options = {}) {
    const rawLod = options?.lod ?? options?.lodLevel ?? 0;
    const lod = rawLod === 1 ? 1 : rawLod >= 2 ? 2 : 0;
    const g = buildCornerTowerGrid(lod);
    options?.inspectGrid?.(g, 'root');
    const handle = buildCraftAssetHandle(`${ENTRY_ID}_lod${lod}`, g, { lodLevel: 0 });
    handle.groundOffsetY = 0;
    handle.complexMeta = complexMeta;
    handle.kineticParts = Object.freeze([]);
    handle.interactionSockets = interactionSockets;
    handle.atomicSpec = atomicSpec;
    handle.roomKit = roomKit;
    return handle;
  },
});
