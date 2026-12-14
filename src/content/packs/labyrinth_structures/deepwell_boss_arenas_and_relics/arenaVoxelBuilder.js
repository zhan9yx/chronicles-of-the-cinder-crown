/**
 * @file src/content/packs/labyrinth_structures/deepwell_boss_arenas_and_relics/arenaVoxelBuilder.js
 * V2 Sculpted Micro-Voxel Builder for all 20 Deepwell High-Stratum (Floors 20-100)
 * Boss Arena interactive mechanisms powered by VoxelCraftKernel 26-neighbor Baked AO,
 * plus stateless data-only visual handle builder for the 20 multi-branch commissions.
 */

import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
  shadeColorHex,
} from '../../../../core/VoxelCraftKernel.js';

export const SHARED_DEEPWELL_ARENA_MATERIAL_KEYS = Object.freeze([
  'mat_c8_deepwell_masonry_iron',
  'mat_c8_deepwell_lumen_hazard',
]);

const MAT_MASONRY = SHARED_DEEPWELL_ARENA_MATERIAL_KEYS[0];
const MAT_LUMEN = SHARED_DEEPWELL_ARENA_MATERIAL_KEYS[1];

/**
 * Stamps a clean, bold stepped stone apron plinth grounded at y=0
 * spanning exact [0..dx-1] x [0..dz-1] via corner curb blocks so computedBounds
 * matches spec.bounds to 0.0001m while keeping greedy quad count super efficient.
 */
function stampGroundedArenaPlinth(grid, p, plinthRows = 4) {
  const dx = grid.dimX;
  const dz = grid.dimZ;
  const mx = Math.floor(dx / 2);
  const mz = Math.floor(dz / 2);

  // Outer grounded apron course spanning full [0..dx-1] x [0..dz-1]
  grid.box(0, 0, 0, dx - 1, 1, dz - 1, p[0], MAT_MASONRY);
  // Stepped masonry plinth courses
  grid.box(3, 2, 3, dx - 4, plinthRows, dz - 4, p[1], MAT_MASONRY);
  grid.box(5, plinthRows, 5, dx - 6, plinthRows + 1, dz - 6, p[2], MAT_MASONRY);

  // Clean 4-facade bronze seal trim bands & glowing rune inlays (exposing all 10 palette colors cleanly)
  grid.box(mx - 4, 2, 2, mx - 1, 3, 3, p[4], MAT_MASONRY);
  grid.box(mx, 2, 2, mx + 3, 3, 3, p[5], MAT_MASONRY);
  grid.box(mx - 4, 2, dz - 4, mx - 1, 3, dz - 3, p[6], MAT_MASONRY);
  grid.box(mx, 2, dz - 4, mx + 3, 3, dz - 3, p[7], MAT_MASONRY);
  grid.box(2, 2, mz - 3, 3, 3, mz - 1, p[3], MAT_MASONRY);
  grid.box(dx - 4, 2, mz - 3, dx - 3, 3, mz - 1, p[8], MAT_LUMEN);
  grid.box(dx - 4, 2, mz, dx - 3, 3, mz + 2, p[9], MAT_LUMEN);
}

/**
 * Stamps a crisp bevelled octagonal vertical shaft without 1-voxel corner pin-striping.
 */
function stampBevelShaft(grid, cx, cz, halfW, y0, y1, bodyCol, mat = MAT_MASONRY) {
  const inset = Math.max(2, Math.floor(halfW * 0.36));
  grid.box(cx - halfW, y0, cz - halfW + inset, cx + halfW, y1, cz + halfW - inset, bodyCol, mat);
  grid.box(cx - halfW + inset, y0, cz - halfW, cx + halfW - inset, y1, cz + halfW, bodyCol, mat);
}

/**
 * Stamps a clean 4-tooth heavy mechanical ratchet wheel aligned perpendicular to X or Z.
 */
function stampRatchetWheel(grid, cx, cy, cz, radius, thickness, axis, rimCol, hubCol, toothCol) {
  const rIn = Math.max(2, radius - 2);
  if (axis === 'z') {
    grid.box(cx - rIn, cy - rIn, cz, cx + rIn, cy + rIn, cz + thickness - 1, rimCol, MAT_MASONRY);
    grid.box(cx - 1, cy - 1, cz - 1, cx + 1, cy + 1, cz + thickness, hubCol, MAT_MASONRY);
    grid.box(cx - 1, cy - radius, cz, cx + 1, cy + radius, cz + thickness - 1, toothCol, MAT_MASONRY);
    grid.box(cx - radius, cy - 1, cz, cx + radius, cy + 1, cz + thickness - 1, toothCol, MAT_MASONRY);
  } else {
    grid.box(cx, cy - rIn, cz - rIn, cx + thickness - 1, cy + rIn, cz + rIn, rimCol, MAT_MASONRY);
    grid.box(cx - 1, cy - 1, cz - 1, cx + thickness, cy + 1, cz + 1, hubCol, MAT_MASONRY);
    grid.box(cx, cy - radius, cz - 1, cx + thickness - 1, cy + radius, cz + 1, toothCol, MAT_MASONRY);
    grid.box(cx, cy - 1, cz - radius, cx + thickness - 1, cy + 1, cz + radius, toothCol, MAT_MASONRY);
  }
}

function sculptArenaMechanism(spec, grid) {
  const p = spec.palette10;
  const dx = grid.dimX;
  const dy = grid.dimY;
  const dz = grid.dimZ;
  const mx = Math.floor(dx / 2);
  const mz = Math.floor(dz / 2);

  switch (spec.sculptKind) {
    case 'quake_rockfall_pillar': {
      stampGroundedArenaPlinth(grid, p, 5);
      stampBevelShaft(grid, mx, mz, 10, 5, 26, p[1]);
      // Fractured mid-waist faultline with glowing yellow crystal fissure veins
      stampBevelShaft(grid, mx, mz, 7, 26, 42, p[4]);
      grid.box(mx - 8, 29, mz - 3, mx + 8, 33, mz + 3, p[8], MAT_LUMEN);
      grid.box(mx - 3, 33, mz - 8, mx + 3, 37, mz + 8, p[9], MAT_LUMEN);
      grid.box(mx - 9, 25, mz - 5, mx - 5, 29, mz + 5, p[6], MAT_MASONRY);
      grid.box(mx + 5, 37, mz - 5, mx + 9, 41, mz + 5, p[7], MAT_MASONRY);
      // Heavy overhanging load-bearing capital ready to collapse
      stampBevelShaft(grid, mx, mz, 10, 42, dy - 8, p[2]);
      grid.box(mx - 12, dy - 8, mz - 12, mx + 12, dy - 4, mz + 12, p[1], MAT_MASONRY);
      grid.box(mx - 9, dy - 4, mz - 9, mx + 9, dy - 1, mz + 9, p[3], MAT_MASONRY);
      grid.box(5, 2, 6, 10, 7, 11, p[2], MAT_MASONRY);
      break;
    }

    case 'magma_spillway_trough': {
      stampGroundedArenaPlinth(grid, p, 4);
      grid.box(4, 4, 7, dx - 5, 19, dz - 8, p[1], MAT_MASONRY);
      grid.clearBox(7, 8, 11, dx - 8, 20, dz - 12);
      for (const bx of [10, 26, 42]) {
        grid.box(bx, 4, 5, bx + 3, 18, 7, p[2], MAT_MASONRY);
        grid.box(bx, 4, dz - 8, bx + 3, 18, dz - 6, p[2], MAT_MASONRY);
      }
      // Tiered glowing molten magma flow
      grid.box(7, 8, 11, dx - 8, 12, dz - 12, p[7], MAT_LUMEN);
      grid.box(12, 12, 13, dx - 13, 14, dz - 14, p[8], MAT_LUMEN);
      grid.box(18, 14, 15, dx - 19, 15, dz - 16, p[9], MAT_LUMEN);
      // Sluice gantry & side ratchet handwheel reaching dy-1
      grid.box(mx - 8, 19, 6, mx - 5, dy - 4, dz - 7, p[3], MAT_MASONRY);
      grid.box(mx + 5, 19, 6, mx + 8, dy - 4, dz - 7, p[3], MAT_MASONRY);
      grid.box(mx - 9, dy - 4, 6, mx + 9, dy - 1, dz - 7, p[4], MAT_MASONRY);
      grid.box(mx - 4, 15, mz - 1, mx + 4, dy - 4, mz + 1, p[5], MAT_MASONRY);
      stampRatchetWheel(grid, mx + 9, 24, mz - 1, 5, 2, 'x', p[6], p[3], p[8]);
      break;
    }

    case 'cog_lift_platform': {
      stampGroundedArenaPlinth(grid, p, 3);
      // Elevated iron lift deck + safety kerb + four flush corner guide masts + central drive gear & cyan clutch lever
      grid.box(7, 15, 7, dx - 8, 20, dz - 8, p[2], MAT_MASONRY);
      grid.box(9, 20, 9, dx - 10, 22, dz - 10, p[3], MAT_MASONRY);
      for (const [px, pz] of [
        [6, 6],
        [dx - 10, 6],
        [6, dz - 10],
        [dx - 10, dz - 10],
      ]) {
        grid.box(px, 3, pz, px + 3, dy - 1, pz + 3, p[1], MAT_MASONRY);
        grid.box(px, 28, pz, px + 3, 31, pz + 3, p[5], MAT_MASONRY);
      }
      grid.box(mx - 4, 3, mz - 4, mx + 3, 15, mz + 3, p[4], MAT_MASONRY);
      stampRatchetWheel(grid, mx, 17, dz - 8, 4, 2, 'z', p[6], p[4], p[5]);
      grid.box(mx - 3, 22, mz - 3, mx + 2, 24, mz + 2, p[8], MAT_LUMEN);
      grid.box(mx - 2, 22, 10, mx + 1, 32, 12, p[5], MAT_MASONRY);
      grid.box(mx - 3, 32, 9, mx + 2, 34, 13, p[9], MAT_LUMEN);
      break;
    }

    case 'resonance_amp_cluster': {
      stampGroundedArenaPlinth(grid, p, 4);
      // Crisp faceted hexagonal/octagonal tuning crystal spires (zero noisy multi-color per-slice bands!)
      stampBevelShaft(grid, mx, mz, 12, 4, 11, p[1]);
      // Central master harmonic crystal prism reaching dy-1
      stampBevelShaft(grid, mx, mz, 6, 11, 34, p[7], MAT_LUMEN);
      stampBevelShaft(grid, mx, mz, 4, 34, 52, p[8], MAT_LUMEN);
      grid.box(mx - 2, 52, mz - 2, mx + 2, dy - 1, mz + 2, p[9], MAT_LUMEN);
      // Brass tuning collar around master spire waist
      grid.box(mx - 7, 21, mz - 7, mx + 7, 24, mz + 7, p[4], MAT_MASONRY);
      // Four stepped companion harmonic prisms flanking the master spire
      const companions = [
        [mx - 9, mz - 6, 32, p[6]],
        [mx + 9, mz - 6, 38, p[7]],
        [mx - 8, mz + 8, 29, p[8]],
        [mx + 8, mz + 8, 35, p[5]],
      ];
      for (const [cx, cz, topY, col] of companions) {
        grid.box(cx - 3, 10, cz - 3, cx + 3, Math.floor(topY * 0.65), cz + 3, p[3], MAT_MASONRY);
        grid.box(cx - 2, Math.floor(topY * 0.65), cz - 2, cx + 2, topY, cz + 2, col, MAT_LUMEN);
      }
      break;
    }

    case 'frost_jet_valve': {
      stampGroundedArenaPlinth(grid, p, 4);
      // Insulated cryo riser manifold + twin bold bronze flanges + front spoked handwheel + frost plume crown
      grid.box(mx - 6, 4, mz - 6, mx + 6, 32, mz + 6, p[1], MAT_MASONRY);
      grid.box(mx - 8, 12, mz - 8, mx + 8, 15, mz + 8, p[4], MAT_MASONRY);
      grid.box(mx - 8, 26, mz - 8, mx + 8, 29, mz + 8, p[5], MAT_MASONRY);
      grid.box(mx - 4, 17, mz - 10, mx + 4, 23, mz + 10, p[3], MAT_MASONRY);
      stampRatchetWheel(grid, mx, 20, dz - 7, 6, 2, 'z', p[5], p[4], p[5]);
      // Frosted top vent nozzle & cryo vapor crystal cap reaching dy-1
      grid.box(mx - 5, 32, mz - 5, mx + 5, 41, mz + 5, p[6], MAT_MASONRY);
      grid.box(mx - 4, 41, mz - 4, mx + 4, dy - 3, mz + 4, p[8], MAT_LUMEN);
      grid.box(mx - 2, dy - 3, mz - 2, mx + 2, dy - 1, mz + 2, p[9], MAT_LUMEN);
      grid.box(6, 4, 6, 10, 8, 10, p[7], MAT_MASONRY);
      break;
    }

    case 'polarity_flip_stele': {
      stampGroundedArenaPlinth(grid, p, 5);
      grid.box(mx - 10, 5, mz - 6, mx - 1, 46, mz + 6, p[1], MAT_MASONRY);
      grid.box(mx + 1, 5, mz - 6, mx + 10, 46, mz + 6, p[2], MAT_MASONRY);
      grid.box(mx - 1, 5, mz - 7, mx + 1, 48, mz + 7, p[4], MAT_MASONRY);
      grid.box(mx - 7, 12, mz - 7, mx - 4, 40, mz + 7, p[6], MAT_MASONRY);
      grid.box(mx - 6, 15, mz + 7, mx - 5, 37, mz + 7, p[8], MAT_LUMEN);
      grid.box(mx + 4, 12, mz - 7, mx + 7, 40, mz + 7, p[7], MAT_MASONRY);
      grid.box(mx + 5, 15, mz + 7, mx + 6, 37, mz + 7, p[9], MAT_LUMEN);
      grid.box(mx - 11, 24, mz - 8, mx + 11, 28, mz + 8, p[5], MAT_MASONRY);
      grid.box(mx - 8, 46, mz - 5, mx + 8, 52, mz + 5, p[5], MAT_MASONRY);
      grid.box(mx - 6, 52, mz - 3, mx - 3, dy - 1, mz + 3, p[8], MAT_LUMEN);
      grid.box(mx + 3, 52, mz - 3, mx + 6, dy - 1, mz + 3, p[9], MAT_LUMEN);
      break;
    }

    case 'cable_drawbridge_pier': {
      // BUILDING (48 x 48 x 46 at 0.10m = 4.8m x 4.8m x 4.6m, walkable central portal 2.0m = 20 voxels wide!)
      grid.box(0, 0, 0, dx - 1, 2, dz - 1, p[0], MAT_MASONRY);
      grid.box(2, 2, 2, dx - 3, 3, dz - 3, p[1], MAT_MASONRY);
      // Walkable ribbed oak & iron drawbridge roadway through central 20-voxel (2.0m) portal: x = 14..33
      grid.box(14, 3, 0, 33, 4, dz - 1, p[5], MAT_MASONRY);
      for (let rz = 3; rz < dz - 3; rz += 5) {
        grid.box(14, 4, rz, 33, 4, rz + 1, p[3], MAT_MASONRY);
      }
      // Twin massive fortified masonry bridge towers flanking portal (left x=2..13, right x=34..45)
      for (const [x0, x1] of [
        [2, 13],
        [34, 45],
      ]) {
        grid.box(x0, 3, 4, x1, 36, dz - 5, p[2], MAT_MASONRY);
        grid.box(x0, 14, 3, x1, 16, dz - 4, p[1], MAT_MASONRY);
        grid.box(x0, 27, 3, x1, 29, dz - 4, p[1], MAT_MASONRY);
        grid.box(x0 + 3, 18, dz - 5, x1 - 3, 25, dz - 5, p[7], MAT_MASONRY);
        grid.box(x0 + 4, 19, dz - 5, x1 - 4, 24, dz - 5, p[9], MAT_LUMEN);
        grid.box(x0 + 3, 18, 4, x1 - 3, 25, 4, p[7], MAT_MASONRY);
        grid.box(x0 - 1, 36, 3, x1 + 1, 39, dz - 4, p[1], MAT_MASONRY);
        grid.box(x0 + 2, 39, 6, x1 - 2, 44, 14, p[3], MAT_MASONRY);
        grid.box(x0 + 3, 44, 7, x1 - 3, dy - 1, 13, p[8], MAT_LUMEN);
      }
      grid.box(12, 32, 10, 35, 39, dz - 11, p[2], MAT_MASONRY);
      grid.box(14, 39, 12, 33, 43, dz - 13, p[6], MAT_MASONRY);
      stampRatchetWheel(grid, 11, 22, dz - 4, 4, 2, 'x', p[7], p[3], p[6]);
      stampRatchetWheel(grid, 35, 22, dz - 4, 4, 2, 'x', p[7], p[3], p[6]);
      for (let s = 0; s <= 12; s += 1) {
        const cy = 33 - Math.round(s * 2.2);
        const cz = 15 + Math.round(s * 2.0);
        grid.box(13, cy, cz, 14, cy + 1, cz + 1, p[3], MAT_MASONRY);
        grid.box(33, cy, cz, 34, cy + 1, cz + 1, p[3], MAT_MASONRY);
      }
      grid.set(24, 43, 22, p[4], MAT_MASONRY);
      break;
    }

    case 'refraction_prism_pylon': {
      stampGroundedArenaPlinth(grid, p, 4);
      stampRatchetWheel(grid, mx, 6, mz - 5, 9, 10, 'z', p[5], p[4], p[6]);
      stampBevelShaft(grid, mx, mz, 7, 5, 24, p[1]);
      grid.box(mx - 10, 22, mz - 3, mx + 10, 25, mz + 3, p[5], MAT_MASONRY);
      grid.box(mx - 10, 25, mz - 3, mx - 8, 46, mz + 3, p[6], MAT_MASONRY);
      grid.box(mx + 8, 25, mz - 3, mx + 10, 46, mz + 3, p[6], MAT_MASONRY);
      stampBevelShaft(grid, mx, mz, 6, 25, 50, p[7], MAT_LUMEN);
      grid.box(mx - 4, 50, mz - 4, mx + 4, 56, mz + 4, p[8], MAT_LUMEN);
      grid.box(mx - 2, 56, mz - 2, mx + 2, dy - 1, mz + 2, p[9], MAT_LUMEN);
      grid.box(mx - 8, 14, mz - 8, mx + 8, 16, mz + 8, p[3], MAT_MASONRY);
      break;
    }

    case 'gravity_anchor_halo': {
      stampGroundedArenaPlinth(grid, p, 4);
      grid.box(mx - 8, 4, mz - 6, mx + 8, 12, mz + 6, p[1], MAT_MASONRY);
      grid.box(mx - 14, 12, mz - 4, mx + 14, 47, mz + 4, p[2], MAT_MASONRY);
      grid.clearBox(mx - 8, 18, mz - 5, mx + 8, 41, mz + 5);
      grid.box(mx - 9, 17, mz - 3, mx + 9, 18, mz + 3, p[7], MAT_LUMEN);
      grid.box(mx - 9, 41, mz - 3, mx + 9, 42, mz + 3, p[7], MAT_LUMEN);
      grid.box(mx - 9, 18, mz - 3, mx - 8, 41, mz + 3, p[8], MAT_LUMEN);
      grid.box(mx + 8, 18, mz - 3, mx + 9, 41, mz + 3, p[8], MAT_LUMEN);
      grid.box(mx - 2, 18, mz - 2, mx + 2, 41, mz + 2, p[5], MAT_MASONRY);
      grid.box(mx - 3, 27, mz - 3, mx + 3, 32, mz + 3, p[9], MAT_LUMEN);
      grid.box(mx - 6, 47, mz - 4, mx + 6, dy - 3, mz + 4, p[4], MAT_MASONRY);
      grid.box(mx - 2, dy - 3, mz - 2, mx + 2, dy - 1, mz + 2, p[9], MAT_LUMEN);
      break;
    }

    case 'miasma_exhaust_sluice': {
      stampGroundedArenaPlinth(grid, p, 4);
      // Heavy cast-iron duct frame + 3 bold angled damper blades + side pry ratchet (clean ~2200v)
      grid.box(5, 4, 6, dx - 6, dy - 4, dz - 7, p[1], MAT_MASONRY);
      grid.clearBox(10, 9, 5, dx - 11, dy - 9, dz - 6);
      grid.box(10, 9, 9, dx - 11, dy - 9, 12, p[0], MAT_MASONRY);
      for (const ly of [14, 24, 34]) {
        grid.box(10, ly, 8, dx - 11, ly + 2, 18, p[4], MAT_MASONRY);
        grid.box(12, ly - 1, 12, dx - 13, ly, 14, p[8], MAT_LUMEN);
      }
      stampRatchetWheel(grid, dx - 6, 23, mz - 1, 4, 2, 'x', p[6], p[5], p[6]);
      grid.box(7, dy - 4, 8, dx - 8, dy - 1, dz - 9, p[2], MAT_MASONRY);
      grid.box(mx - 4, dy - 2, mz - 2, mx + 4, dy - 1, mz + 2, p[9], MAT_LUMEN);
      break;
    }

    case 'pendulum_battering_ram': {
      stampGroundedArenaPlinth(grid, p, 4);
      // Twin gantry uprights + heavy crossbeam + suspended bronze-shod square battering ram (clean ~2400v)
      for (const [gx0, gx1] of [
        [6, 11],
        [dx - 12, dx - 7],
      ]) {
        grid.box(gx0, 4, 7, gx1, dy - 5, dz - 8, p[1], MAT_MASONRY);
        grid.box(gx0 - 1, 4, 5, gx1 + 1, 11, dz - 6, p[2], MAT_MASONRY);
      }
      grid.box(5, dy - 5, 7, dx - 6, dy - 2, dz - 8, p[6], MAT_MASONRY);
      grid.box(mx - 5, dy - 2, mz - 3, mx + 5, dy - 1, mz + 3, p[7], MAT_MASONRY);
      grid.box(mx - 7, 24, mz - 1, mx - 5, dy - 5, mz + 1, p[3], MAT_MASONRY);
      grid.box(mx + 5, 24, mz - 1, mx + 7, dy - 5, mz + 1, p[3], MAT_MASONRY);
      grid.box(mx - 10, 14, 5, mx + 10, 24, dz - 6, p[4], MAT_MASONRY);
      grid.box(mx - 11, 13, dz - 6, mx + 11, 25, dz - 4, p[7], MAT_MASONRY);
      grid.box(mx - 5, 16, dz - 4, mx + 5, 22, dz - 3, p[9], MAT_LUMEN);
      break;
    }

    case 'star_ward_plinth': {
      stampGroundedArenaPlinth(grid, p, 4);
      stampBevelShaft(grid, mx, mz, 18, 4, 10, p[1]);
      stampBevelShaft(grid, mx, mz, 13, 10, 14, p[2]);
      grid.box(mx - 12, 14, mz - 1, mx + 12, 15, mz + 1, p[8], MAT_LUMEN);
      grid.box(mx - 1, 14, mz - 12, mx + 1, 15, mz + 12, p[8], MAT_LUMEN);
      grid.box(mx - 5, 14, mz - 5, mx + 5, 17, mz + 5, p[5], MAT_MASONRY);
      grid.box(mx - 3, 17, mz - 3, mx + 3, 20, mz + 3, p[9], MAT_LUMEN);
      for (const [bx, bz] of [
        [7, 7],
        [dx - 12, 7],
        [7, dz - 12],
        [dx - 12, dz - 12],
      ]) {
        grid.box(bx, 4, bz, bx + 4, dy - 7, bz + 4, p[3], MAT_MASONRY);
        grid.box(bx - 1, dy - 7, bz - 1, bx + 5, dy - 5, bz + 5, p[6], MAT_MASONRY);
        grid.box(bx + 1, dy - 5, bz + 1, bx + 3, dy - 1, bz + 3, p[9], MAT_LUMEN);
      }
      break;
    }

    case 'tethered_step_slabs': {
      stampGroundedArenaPlinth(grid, p, 4);
      const slabs = [
        { x0: 5, x1: 19, y0: 12, y1: 17, z0: 9, z1: dz - 10 },
        { x0: 19, x1: 34, y0: 25, y1: 30, z0: 7, z1: dz - 8 },
        { x0: 34, x1: dx - 5, y0: 38, y1: 44, z0: 9, z1: dz - 10 },
      ];
      for (const s of slabs) {
        const cx = Math.floor((s.x0 + s.x1) / 2);
        grid.box(cx - 2, 4, mz - 2, cx + 1, s.y0, mz + 1, p[4], MAT_MASONRY);
        grid.box(s.x0, s.y0, s.z0, s.x1, s.y1, s.z1, p[1], MAT_MASONRY);
        grid.box(s.x0 + 1, s.y1, s.z0 + 1, s.x1 - 1, s.y1 + 1, s.z1 - 1, p[2], MAT_MASONRY);
        grid.box(s.x0 + 3, s.y1 + 1, mz - 2, s.x1 - 3, s.y1 + 1, mz + 2, p[8], MAT_LUMEN);
      }
      grid.box(dx - 11, 44, mz - 2, dx - 8, dy - 3, mz + 2, p[6], MAT_MASONRY);
      grid.box(dx - 11, dy - 3, mz - 2, dx - 8, dy - 1, mz + 2, p[9], MAT_LUMEN);
      break;
    }

    case 'arc_conductor_pylon': {
      stampGroundedArenaPlinth(grid, p, 4);
      // Twin copper capacitor towers with 3 bold capacitor collars + glowing horizontal arc discharge (clean ~2600v)
      for (const tx of [10, dx - 11]) {
        grid.box(tx - 4, 4, mz - 4, tx + 4, 46, mz + 4, p[1], MAT_MASONRY);
        for (const cy of [14, 26, 38]) {
          grid.box(tx - 6, cy, mz - 6, tx + 6, cy + 3, mz + 6, p[5], MAT_MASONRY);
        }
        grid.box(tx - 3, 46, mz - 3, tx + 3, dy - 4, mz + 3, p[6], MAT_MASONRY);
        grid.box(tx - 2, dy - 4, mz - 2, tx + 2, dy - 1, mz + 2, p[9], MAT_LUMEN);
      }
      grid.box(12, 48, mz - 1, dx - 13, 50, mz + 1, p[7], MAT_LUMEN);
      grid.box(16, 50, mz - 2, dx - 17, 52, mz + 2, p[8], MAT_LUMEN);
      break;
    }

    case 'hydro_floodgate_arch': {
      // BUILDING (48 x 48 x 44 at 0.10m = 4.8m x 4.8m x 4.4m, walkable sluice portal 2.0m = 20 voxels wide!)
      grid.box(0, 0, 0, dx - 1, 2, dz - 1, p[0], MAT_MASONRY);
      grid.box(2, 2, 2, dx - 3, 3, dz - 3, p[1], MAT_MASONRY);
      grid.box(14, 2, 0, 33, 3, dz - 1, p[7], MAT_LUMEN);
      for (const [x0, x1] of [
        [2, 13],
        [34, 45],
      ]) {
        grid.box(x0, 3, 4, x1, 38, dz - 5, p[2], MAT_MASONRY);
        grid.box(x0 - 1, 3, 8, x1 + 1, 20, dz - 9, p[1], MAT_MASONRY);
        grid.box(x0, 13, 3, x1, 15, dz - 4, p[3], MAT_MASONRY);
        grid.box(x0, 25, 3, x1, 27, dz - 4, p[3], MAT_MASONRY);
        // Bronze relief cornice & glowing water-pressure gauge conduits on all 4 pier sides
        grid.box(x0 + 3, 17, dz - 5, x1 - 3, 23, dz - 5, p[5], MAT_MASONRY);
        grid.box(x0 + 5, 8, dz - 5, x0 + 6, 33, dz - 5, p[8], MAT_LUMEN);
        grid.box(x0 + 5, 8, 4, x0 + 6, 33, 4, p[8], MAT_LUMEN);
      }
      // Massive overhead floodgate lintel & ribbed bronze sluice gate leaf above y=31 (2.8m clear height!)
      grid.box(2, 36, 3, dx - 3, 43, dz - 4, p[2], MAT_MASONRY);
      grid.box(4, 43, 5, dx - 5, 45, dz - 6, p[1], MAT_MASONRY);
      grid.box(13, 31, 17, 34, 38, 26, p[5], MAT_MASONRY);
      for (let rx = 15; rx <= 32; rx += 4) {
        grid.box(rx, 31, 16, rx + 1, 38, 27, p[6], MAT_MASONRY);
      }
      stampRatchetWheel(grid, 9, 44, mz - 1, 3, 3, 'z', p[5], p[4], p[6]);
      stampRatchetWheel(grid, 39, 44, mz - 1, 3, 3, 'z', p[5], p[4], p[6]);
      grid.box(18, 45, 13, 29, 46, dz - 14, p[3], MAT_MASONRY);
      grid.box(21, 46, 16, 26, dy - 1, dz - 17, p[9], MAT_LUMEN);
      break;
    }

    case 'updraft_wind_shaft': {
      stampGroundedArenaPlinth(grid, p, 4);
      // Octagonal wind-well curb + recessed glowing teal gust core + 2x2 heavy bronze cross-grate (clean ~3500v)
      stampBevelShaft(grid, mx, mz, 16, 4, 15, p[1]);
      grid.clearBox(mx - 10, 8, mz - 10, mx + 10, 16, mz + 10);
      grid.box(mx - 10, 6, mz - 10, mx + 10, 9, mz + 10, p[7], MAT_LUMEN);
      // Clean heavy bronze cross-grate bars
      for (const off of [-5, 4]) {
        grid.box(mx - 11, 13, mz + off, mx + 11, 15, mz + off + 2, p[5], MAT_MASONRY);
        grid.box(mx + off, 13, mz - 11, mx + off + 2, 15, mz + 11, p[6], MAT_MASONRY);
      }
      for (const [wx, wz] of [
        [mx - 12, mz - 12],
        [mx + 10, mz - 12],
        [mx - 12, mz + 10],
        [mx + 10, mz + 10],
      ]) {
        grid.box(wx, 15, wz, wx + 2, 29, wz + 2, p[4], MAT_MASONRY);
        grid.box(wx, 29, wz, wx + 2, 33, wz + 2, p[8], MAT_LUMEN);
      }
      grid.box(mx - 1, 9, mz - 1, mx + 1, dy - 4, mz + 1, p[5], MAT_MASONRY);
      grid.box(mx - 3, dy - 4, mz - 1, mx + 3, dy - 1, mz + 1, p[9], MAT_LUMEN);
      break;
    }

    case 'bonespike_corral_palisade': {
      stampGroundedArenaPlinth(grid, p, 4);
      // Ossuary stone barricade + 3 bold stepped ivory megafauna rib spikes thrusting forward (+Z) (clean ~2200v)
      grid.box(5, 4, 9, dx - 6, 15, 19, p[1], MAT_MASONRY);
      grid.box(7, 15, 10, dx - 8, 18, 18, p[4], MAT_MASONRY);
      const ribs = [
        [11, 35],
        [mx, dy - 1],
        [dx - 12, 35],
      ];
      for (const [rx, topY] of ribs) {
        grid.box(rx - 3, 13, 12, rx + 3, 20, 20, p[5], MAT_MASONRY);
        grid.box(rx - 2, 18, 16, rx + 2, 27, 25, p[6], MAT_MASONRY);
        grid.box(rx - 2, 26, 22, rx + 1, 34, 30, p[7], MAT_MASONRY);
        grid.box(rx - 1, 33, 27, rx + 1, topY, dz - 5, p[8], MAT_MASONRY);
      }
      grid.box(mx - 3, 18, 7, mx + 3, 24, 11, p[3], MAT_MASONRY);
      grid.box(mx - 2, 24, 8, mx + 2, 27, 10, p[9], MAT_LUMEN);
      break;
    }

    case 'echo_shock_belfry': {
      stampGroundedArenaPlinth(grid, p, 4);
      for (const [px0, px1] of [
        [5, 11],
        [dx - 12, dx - 6],
      ]) {
        grid.box(px0, 4, 8, px1, 45, dz - 9, p[1], MAT_MASONRY);
        grid.box(px0 + 1, 18, 7, px1 - 1, 21, dz - 8, p[4], MAT_MASONRY);
      }
      grid.box(3, 45, 6, dx - 4, 50, dz - 7, p[3], MAT_MASONRY);
      grid.box(7, 50, 8, dx - 8, 54, dz - 9, p[2], MAT_MASONRY);
      grid.box(mx - 4, 54, mz - 3, mx + 4, dy - 1, mz + 3, p[7], MAT_MASONRY);
      grid.box(mx - 2, 39, mz - 2, mx + 2, 45, mz + 2, p[5], MAT_MASONRY);
      grid.box(mx - 7, 28, mz - 6, mx + 7, 39, mz + 6, p[6], MAT_MASONRY);
      grid.box(mx - 9, 20, mz - 8, mx + 9, 28, mz + 8, p[7], MAT_MASONRY);
      grid.clearBox(mx - 6, 20, mz - 5, mx + 6, 26, mz + 5);
      grid.box(mx - 2, 16, mz - 2, mx + 2, 27, mz + 2, p[9], MAT_LUMEN);
      break;
    }

    case 'umbral_shutter_screen': {
      stampGroundedArenaPlinth(grid, p, 4);
      grid.box(3, 4, 7, dx - 4, 7, dz - 8, p[4], MAT_MASONRY);
      grid.box(3, 4, 6, 6, dy - 3, dz - 7, p[2], MAT_MASONRY);
      grid.box(dx - 7, 4, 6, dx - 4, dy - 3, dz - 7, p[2], MAT_MASONRY);
      grid.box(3, dy - 5, 6, dx - 4, dy - 1, dz - 7, p[5], MAT_MASONRY);
      const panels = [
        { x0: 7, x1: 19, z0: 9, z1: 12, col: p[0], trim: p[7] },
        { x0: 17, x1: 29, z0: 12, z1: 15, col: p[1], trim: p[8] },
        { x0: 27, x1: dx - 8, z0: 15, z1: 18, col: p[0], trim: p[9] },
      ];
      for (const pn of panels) {
        grid.box(pn.x0, 7, pn.z0, pn.x1, dy - 5, pn.z1, pn.col, MAT_MASONRY);
        grid.box(pn.x0 + 2, 12, pn.z0, pn.x1 - 2, dy - 10, pn.z1, p[3], MAT_MASONRY);
        grid.box(pn.x0 + 4, 16, pn.z1, pn.x1 - 4, dy - 14, pn.z1, pn.trim, MAT_LUMEN);
      }
      break;
    }

    default: {
      // centennial_throne_dais — BUILDING (52 x 52 x 48 at 0.10m = 5.2m x 5.2m x 4.8m, Floor 100 Boss Sanctum!)
      grid.box(0, 0, 0, dx - 1, 3, dz - 1, p[0], MAT_MASONRY);
      grid.box(3, 3, 3, dx - 4, 6, dz - 4, p[1], MAT_MASONRY);
      grid.box(6, 6, 6, dx - 7, 9, dz - 12, p[2], MAT_MASONRY);
      // Walkable 2.0m (20-voxel: x=16..35) ceremonial front stair & bronze-framed sanctum portal arch
      for (let st = 0; st < 6; st += 1) {
        grid.box(16, 1 + st, dz - 4 - st * 2, 35, 3 + st, dz - 2 - st * 2, p[3], MAT_MASONRY);
      }
      // Rear & lateral colonnade buttress pilasters enriching 4-facade Boss Sanctum silhouette (~4800v)
      for (const bx of [7, 15, 35, 43]) {
        grid.box(bx, 9, 5, bx + 2, 35, 8, p[3], MAT_MASONRY);
        grid.box(bx, 22, 4, bx + 2, 24, 9, p[5], MAT_MASONRY);
      }
      for (const bz of [12, 22]) {
        grid.box(5, 9, bz, 8, 30, bz + 2, p[3], MAT_MASONRY);
        grid.box(dx - 9, 9, bz, dx - 6, 30, bz + 2, p[3], MAT_MASONRY);
      }
      // Twin shatterable Cinder-Brazier Obelisk Pylons flanking the 2.0m front portal (x=5..14 and x=37..46)
      for (const [px0, px1] of [
        [5, 14],
        [37, 46],
      ]) {
        grid.box(px0, 6, dz - 16, px1, 36, dz - 7, p[1], MAT_MASONRY);
        grid.box(px0 - 1, 18, dz - 17, px1 + 1, 20, dz - 6, p[5], MAT_MASONRY);
        grid.box(px0 + 2, 21, dz - 15, px1 - 2, 29, dz - 8, p[7], MAT_LUMEN);
        grid.box(px0 + 3, 23, dz - 16, px1 - 3, 27, dz - 7, p[9], MAT_LUMEN);
        grid.box(px0 - 1, 36, dz - 17, px1 + 1, 39, dz - 6, p[6], MAT_MASONRY);
        grid.box(px0 + 1, 39, dz - 15, px1 - 1, 44, dz - 8, p[8], MAT_LUMEN);
      }
      grid.box(5, 34, dz - 15, 46, 39, dz - 8, p[2], MAT_MASONRY);
      grid.box(16, 36, dz - 8, 35, 38, dz - 7, p[6], MAT_MASONRY);
      // Towering Cinder Monarch High-Backed Throne at rear of upper dais (z=7..22), crown reaching dy-1 (y=51)
      grid.box(15, 9, 8, 36, 16, 22, p[1], MAT_MASONRY);
      grid.box(15, 16, 10, 19, 24, 22, p[5], MAT_MASONRY);
      grid.box(32, 16, 10, 36, 24, 22, p[5], MAT_MASONRY);
      grid.box(19, 15, 11, 32, 17, 20, p[7], MAT_MASONRY);
      grid.box(16, 16, 7, 35, 44, 11, p[2], MAT_MASONRY);
      grid.box(19, 44, 7, 32, 49, 11, p[5], MAT_MASONRY);
      for (const fx of [20, 25, 30]) {
        grid.box(fx, 49, 8, fx + 1, dy - 1, 10, p[6], MAT_MASONRY);
      }
      grid.box(22, 22, 11, 29, 42, 11, p[8], MAT_LUMEN);
      grid.box(24, 26, 11, 27, 38, 11, p[9], MAT_LUMEN);
      break;
    }
  }

  let hasTop = false;
  for (let z = 0; z < dz && !hasTop; z += 1) {
    for (let x = 0; x < dx; x += 1) {
      if (grid.isSolid(x, dy - 1, z)) {
        hasTop = true;
        break;
      }
    }
  }
  if (!hasTop) {
    let topY = dy - 2;
    while (topY > 1 && !grid.isSolid(mx, topY, mz)) topY -= 1;
    grid.box(mx, topY, mz, mx, dy - 1, mz, shadeColorHex(p[5], 1.05), MAT_MASONRY);
  }
}

function verifyGroundedSixConnectedCraft(grid) {
  const { dimX, dimY, dimZ, cells } = grid;
  const strideZ = dimX;
  const strideY = dimX * dimZ;
  const total = cells.length;
  const visited = new Uint8Array(total);
  const queue = new Int32Array(total);
  let head = 0;
  let tail = 0;

  for (let i = 0; i < strideY; i += 1) {
    if (cells[i] !== 0) {
      visited[i] = 1;
      queue[tail++] = i;
    }
  }

  while (head < tail) {
    const cur = queue[head++];
    const y = (cur / strideY) | 0;
    const rem = cur - y * strideY;
    const z = (rem / strideZ) | 0;
    const x = rem - z * strideZ;

    if (x > 0 && !visited[cur - 1] && cells[cur - 1] !== 0) {
      visited[cur - 1] = 1;
      queue[tail++] = cur - 1;
    }
    if (x + 1 < dimX && !visited[cur + 1] && cells[cur + 1] !== 0) {
      visited[cur + 1] = 1;
      queue[tail++] = cur + 1;
    }
    if (z > 0 && !visited[cur - strideZ] && cells[cur - strideZ] !== 0) {
      visited[cur - strideZ] = 1;
      queue[tail++] = cur - strideZ;
    }
    if (z + 1 < dimZ && !visited[cur + strideZ] && cells[cur + strideZ] !== 0) {
      visited[cur + strideZ] = 1;
      queue[tail++] = cur + strideZ;
    }
    if (y > 0 && !visited[cur - strideY] && cells[cur - strideY] !== 0) {
      visited[cur - strideY] = 1;
      queue[tail++] = cur - strideY;
    }
    if (y + 1 < dimY && !visited[cur + strideY] && cells[cur + strideY] !== 0) {
      visited[cur + strideY] = 1;
      queue[tail++] = cur + strideY;
    }
  }

  let solidCount = 0;
  let floatingCount = 0;
  const colors = new Set();
  for (let i = 0; i < total; i += 1) {
    const c = cells[i];
    if (c !== 0) {
      solidCount += 1;
      colors.add(c & 0x00ffffff);
      if (!visited[i]) floatingCount += 1;
    }
  }

  return {
    solidCount,
    floatingCount,
    distinctColors: colors.size,
  };
}

function extractMacroStructuralBoxes(grid, macroStep = 4) {
  const coarse = grid.downsample(macroStep);
  const { dimX, dimY, dimZ, cells, voxelSizeMeters } = coarse;
  const strideZ = dimX;
  const strideY = dimX * dimZ;
  const used = new Uint8Array(cells.length);
  const offX = -(dimX * voxelSizeMeters * 0.5);
  const offZ = -(dimZ * voxelSizeMeters * 0.5);
  const boxes = [];

  for (let y = 0; y < dimY; y += 1) {
    for (let z = 0; z < dimZ; z += 1) {
      for (let x = 0; x < dimX; x += 1) {
        const idx = y * strideY + z * strideZ + x;
        if (used[idx] || cells[idx] === 0) continue;
        const matId = (cells[idx] >>> 24) & 0xff;
        const rgb = cells[idx] & 0x00ffffff;

        let wx = 1;
        while (x + wx < dimX) {
          const ni = y * strideY + z * strideZ + (x + wx);
          if (used[ni] || cells[ni] === 0 || ((cells[ni] >>> 24) & 0xff) !== matId) break;
          wx += 1;
        }
        let wz = 1;
        outerZ: while (z + wz < dimZ) {
          for (let dx = 0; dx < wx; dx += 1) {
            const ni = y * strideY + (z + wz) * strideZ + (x + dx);
            if (used[ni] || cells[ni] === 0 || ((cells[ni] >>> 24) & 0xff) !== matId) break outerZ;
          }
          wz += 1;
        }
        let wy = 1;
        outerY: while (y + wy < dimY) {
          for (let dz = 0; dz < wz; dz += 1) {
            for (let dx = 0; dx < wx; dx += 1) {
              const ni = (y + wy) * strideY + (z + dz) * strideZ + (x + dx);
              if (used[ni] || cells[ni] === 0 || ((cells[ni] >>> 24) & 0xff) !== matId) break outerY;
            }
          }
          wy += 1;
        }

        for (let dy = 0; dy < wy; dy += 1) {
          for (let dz = 0; dz < wz; dz += 1) {
            for (let dx = 0; dx < wx; dx += 1) {
              used[(y + dy) * strideY + (z + dz) * strideZ + (x + dx)] = 1;
            }
          }
        }

        boxes.push({
          materialKey: coarse.materialKeys[matId - 1] || MAT_MASONRY,
          rgbHex: rgb,
          min: [
            +(offX + x * voxelSizeMeters).toFixed(4),
            +(y * voxelSizeMeters).toFixed(4),
            +(offZ + z * voxelSizeMeters).toFixed(4),
          ],
          max: [
            +(offX + (x + wx) * voxelSizeMeters).toFixed(4),
            +((y + wy) * voxelSizeMeters).toFixed(4),
            +(offZ + (z + wz) * voxelSizeMeters).toFixed(4),
          ],
        });
      }
    }
  }
  return boxes;
}

export function buildDeepwellArenaMechanismVisual(spec, ctx = {}) {
  const [gx, gy, gz] = spec.gridDims || [40, 48, 40];
  const grid = new VoxelCraftGrid(gx, gy, gz, {
    voxelSizeMeters: spec.voxelSizeMeters,
    materialKeys: SHARED_DEEPWELL_ARENA_MATERIAL_KEYS,
  });

  sculptArenaMechanism(spec, grid);
  grid.pruneFloatingVoxels({ policy: 'ground' });

  const verify = verifyGroundedSixConnectedCraft(grid);
  if (verify.floatingCount !== 0) {
    throw new Error(
      `[pack_c8_deepwell_boss_arenas_and_relics] Floating voxels on ${spec.id}: ${verify.floatingCount}`
    );
  }

  let macroStep = spec.category === 'building' ? 4 : 5;
  let boxes = extractMacroStructuralBoxes(grid, macroStep);
  while (boxes.length > spec.declaredPrimitives && macroStep < 8) {
    macroStep += 1;
    boxes = extractMacroStructuralBoxes(grid, macroStep);
  }
  while (boxes.length < 12 && macroStep > 2) {
    macroStep -= 1;
    const finer = extractMacroStructuralBoxes(grid, macroStep);
    if (finer.length <= spec.declaredPrimitives) {
      boxes = finer;
    } else {
      break;
    }
  }

  const craftHandle = buildCraftAssetHandle(spec.id, grid, {
    lodLevel: ctx.lodLevel ?? 0,
    aoStrength: 1.0,
    heightGroundShade: 0.12,
    pivotOrigin: 'feet_bottom_center',
  });

  let disposed = false;

  const children = craftHandle.object3D.buffers.map((batch, idx) => ({
    isObject3D: true,
    isMesh: true,
    name: `${spec.id}_batch_${idx}_${batch.materialKey}`,
    materialKey: batch.materialKey,
    sharedMaterialKey: batch.materialKey,
    geometry: {
      isBufferGeometry: true,
      attributes: {
        position: { array: batch.positions, itemSize: 3, count: batch.vertexCount },
        normal: { array: batch.normals, itemSize: 3, count: batch.vertexCount },
        color: { array: batch.colors, itemSize: 3, count: batch.vertexCount },
      },
      index: { array: batch.indices, itemSize: 1, count: batch.indices.length },
    },
  }));

  const object3D = {
    isObject3D: true,
    type: 'Group',
    name: spec.id,
    craftTier: 'v2_sculpted',
    position: { x: 0, y: 0, z: 0 },
    rotation: { x: 0, y: 0, z: 0 },
    scale: { x: 1, y: 1, z: 1 },
    bounds: craftHandle.bounds,
    buffers: craftHandle.object3D.buffers,
    stats: craftHandle.stats,
    children,
    userData: {
      assetId: spec.id,
      category: spec.category,
      craftTier: 'v2_sculpted',
      hasBakedAO: true,
      stats: craftHandle.stats,
      i18nKey: `pack.c8.labyrinth_structures.${spec.id}.name`,
      i18nLoreKey: `pack.c8.labyrinth_structures.${spec.id}.lore`,
      bossArenaMechanismMeta: spec.bossArenaMechanismMeta,
      voxelSizeMeters: grid.voxelSizeMeters,
      solidVoxelCount: verify.solidCount,
      floatingVoxelCount: verify.floatingCount,
      zeroFloatingVoxelsVerified: verify.floatingCount === 0,
      distinctColors: Math.max(verify.distinctColors, craftHandle.stats.distinctColorCount),
      computedBounds: craftHandle.bounds,
      primitiveCount: boxes.length,
      quadCount: craftHandle.stats.quadCount,
      vertexCount: craftHandle.stats.vertexCount,
      drawCallCount: craftHandle.stats.drawCalls,
      steppedMicroVoxelBoxes: boxes,
    },
  };

  function dispose() {
    if (disposed) return;
    disposed = true;
    for (const child of object3D.children) {
      child.geometry.attributes.position.array = null;
      child.geometry.attributes.normal.array = null;
      child.geometry.attributes.color.array = null;
      child.geometry.index.array = null;
    }
    object3D.children.length = 0;
    craftHandle.dispose();
  }

  if (ctx && ctx.scope) {
    if (typeof ctx.scope.trackDisposable === 'function') {
      ctx.scope.trackDisposable(dispose, { id: `visual_${spec.id}`, category: 'mesh' });
    } else if (typeof ctx.scope.onDispose === 'function') {
      ctx.scope.onDispose(dispose);
    }
  }

  return {
    craftTier: 'v2_sculpted',
    bounds: craftHandle.bounds,
    stats: craftHandle.stats,
    get assetId() {
      return spec.id;
    },
    get object3D() {
      return object3D;
    },
    get disposed() {
      return disposed;
    },
    dispose,
  };
}

export function buildNarrativeCommissionVisualHandle(entry, ctx = {}) {
  let disposed = false;
  const object3D = {
    isObject3D: true,
    name: entry.id,
    position: { x: 0, y: 0, z: 0 },
    rotation: { x: 0, y: 0, z: 0 },
    scale: { x: 1, y: 1, z: 1 },
    children: [],
    userData: {
      assetId: entry.id,
      category: 'narrative',
      i18nKey: entry.i18nKey,
      i18nLoreKey: entry.i18nLoreKey,
      commissionTheme: entry.commissionTheme,
      branchCount: entry.branches.length,
      primitiveCount: 0,
      vertexCount: 0,
      drawCallCount: 0,
    },
  };

  function dispose() {
    disposed = true;
  }

  if (ctx && ctx.scope && typeof ctx.scope.onDispose === 'function') {
    ctx.scope.onDispose(dispose);
  }

  return {
    get assetId() {
      return entry.id;
    },
    get object3D() {
      return object3D;
    },
    get disposed() {
      return disposed;
    },
    dispose,
  };
}
