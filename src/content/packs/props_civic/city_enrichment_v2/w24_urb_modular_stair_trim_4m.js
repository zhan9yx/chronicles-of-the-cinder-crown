/**
 * @file src/content/packs/props_civic/city_enrichment_v2/w24_urb_modular_stair_trim_4m.js
 * Modular civic stone stair flight (4.0m wide) with projecting chamfered bullnose treads,
 * recessed riser shadow lines, stepped ashlar cheek walls with beveled coping caps,
 * and brass/iron wall-end newel medallions.
 * Wave-25C2 rebuild at VS = 0.025.
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';
import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'mc_urb_modular_stair_trim_4m';

const VS = 0.025;
const DIM_X = 160; // 4.00 m
const DIM_Y = 56;  // 1.40 m
const DIM_Z = 88;  // 2.20 m

// Integer hex palette ONLY
const C_TREAD_LIGHT = 0xc1b8a7;
const C_TREAD_MID = 0xaba292;
const C_TREAD_WARM = 0xb5aa97;
const C_TREAD_DARK = 0x7e786d;
const C_ASHLAR_WALL = 0xa39b8d;
const C_ASHLAR_ALT = 0x948d80;
const C_COPING_STONE = 0xc8c0b0;
const C_COPING_EDGE = 0x9f9788;
const C_MORTAR_DARK = 0x3b3a38;
const C_RISER_SHADOW = 0x625d55;
const C_IRON_PLAQUE = 0x383d44;
const C_IRON_RIM = 0x4f555f;
const C_BRASS_MAIN = 0xc89d4c;
const C_BRASS_BRIGHT = 0xdfb968;
const C_BRASS_DARK = 0x8f6b2c;

function hash2(a, b, seed = 37) {
  let h = (Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263) + Math.imul(seed | 0, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

function mixHex(a, b, t) {
  const k = clamp(t, 0, 1);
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

export function build(ctx = {}) {
  const grid = new VoxelCraftGrid(DIM_X, DIM_Y, DIM_Z, {
    voxelSizeMeters: VS,
    materialKeys: ['stone', 'ashlar', 'brass', 'iron'],
  });

  const paintWallXY = paint('ashlar', C_ASHLAR_WALL, {
    plane: 'xy',
    courseH: 6,
    blockW: 14,
    mortar: false,
    variance: 0.06,
  });
  const paintWallZY = paint('ashlar', C_ASHLAR_WALL, {
    plane: 'zy',
    courseH: 6,
    blockD: 14,
    mortar: false,
    variance: 0.06,
  });
  const paintTread = paint('ashlar', C_TREAD_MID, {
    plane: 'xz',
    variance: 0.05,
  });

  const CHEEK_W = 18;           // 0.45 m wide cheek wall body
  const INNER_X0 = CHEEK_W;     // 18
  const INNER_X1 = DIM_X - CHEEK_W - 1; // 141 (124 voxels = 3.10 m clear width)

  const STEP_COUNT = 5;
  const RISER_H = 7;            // 0.175 m per riser
  const TREAD_RUN = 13;         // 0.325 m per tread
  const FLIGHT_Z0 = 10;         // bottom riser front starts at z = 10 (front apron z = 0..9)
  const TREAD_OVERHANG = 2;     // bullnose projects 2 voxels (5 cm) forward

  // 1) Low front stone apron threshold across center stair opening
  for (let z = 2; z < FLIGHT_Z0; z += 1) {
    for (let x = INNER_X0; x <= INNER_X1; x += 1) {
      const slabIdx = Math.floor((x - INNER_X0) / 25);
      const isJoint = ((x - INNER_X0) % 25) === 0 && x > INNER_X0;
      const col = isJoint ? C_MORTAR_DARK : mixHex(C_TREAD_DARK, C_ASHLAR_ALT, 0.35);
      grid.set(x, 0, z, C_MORTAR_DARK, 'stone');
      grid.set(x, 1, z, col, isJoint ? 'stone' : 'ashlar');
    }
  }

  // 2) Modular stair flight: projecting chamfered bullnose treads + recessed riser shadow lines
  for (let s = 0; s < STEP_COUNT; s += 1) {
    const treadTopY = (s + 1) * RISER_H;     // 7, 14, 21, 28, 35
    const riserBotY = s * RISER_H;           // 0, 7, 14, 21, 28
    const riserZ = FLIGHT_Z0 + s * TREAD_RUN;
    const isLast = s === STEP_COUNT - 1;
    const backZ = isLast ? DIM_Z - 1 : FLIGHT_Z0 + (s + 1) * TREAD_RUN - 1;

    // Solid structural backing core beneath each step down to y = 0
    for (let y = 0; y <= treadTopY - 2; y += 1) {
      for (let z = riserZ; z <= DIM_Z - 1; z += 1) {
        if (y >= riserBotY && z === riserZ) continue; // handled by detailed riser below
        for (let x = INNER_X0; x <= INNER_X1; x += 1) {
          grid.set(x, y, z, C_ASHLAR_ALT, 'ashlar');
        }
      }
    }

    // Detailed recessed riser face (orthogonal ashlar courses with mortar lines)
    for (let y = riserBotY; y <= treadTopY - 2; y += 1) {
      const isUnderShadow = y === treadTopY - 2;
      for (let x = INNER_X0; x <= INNER_X1; x += 1) {
        const localX = x - INNER_X0 + (s & 1) * 10;
        const isVJoint = (localX % 20) === 0;
        if (isUnderShadow) {
          grid.set(x, y, riserZ, C_RISER_SHADOW, 'stone');
        } else if (isVJoint) {
          grid.set(x, y, riserZ, C_MORTAR_DARK, 'stone');
        } else {
          const base = paintWallXY(x, y, riserZ);
          grid.set(x, y, riserZ, mixHex(base, C_ASHLAR_WALL, 0.25), 'ashlar');
        }
      }
    }

    // Projecting chamfered bullnose tread slab (2 voxels thick: treadTopY-1 and treadTopY)
    const treadStartZ = riserZ - TREAD_OVERHANG;
    for (let x = INNER_X0; x <= INNER_X1; x += 1) {
      const localX = x - INNER_X0 + (s & 1) * 15;
      const slabIdx = Math.floor(localX / 31);
      const inSlabX = localX % 31;
      const isSlabJoint = inSlabX === 0 && x > INNER_X0;
      const sRand = hash2(slabIdx, s, 71);
      const slabTone = sRand < 0.35 ? C_TREAD_LIGHT : sRand < 0.72 ? C_TREAD_WARM : C_TREAD_MID;

      for (let z = treadStartZ; z <= backZ; z += 1) {
        // Lower lip of projecting bullnose
        const isBullnoseTip = z === treadStartZ;
        const isTopChamfer = z === treadStartZ;
        const baseCol = mixHex(slabTone, paintTread(x, treadTopY, z), 0.25);

        if (isSlabJoint) {
          grid.set(x, treadTopY - 1, z, C_MORTAR_DARK, 'stone');
          if (z > treadStartZ + 1) {
            grid.set(x, treadTopY, z, C_MORTAR_DARK, 'stone');
          }
        } else {
          grid.set(x, treadTopY - 1, z, mixHex(baseCol, C_TREAD_DARK, isBullnoseTip ? 0.22 : 0.14), 'stone');
          if (!isTopChamfer) {
            grid.set(x, treadTopY, z, baseCol, 'stone');
          } else {
            // 1-voxel recessed chamfer on very front top nose edge
            grid.set(x, treadTopY - 1, z, mixHex(baseCol, C_TREAD_LIGHT, 0.12), 'stone');
          }
        }
      }
    }

    // Back landing stone paving for top step
    if (isLast) {
      for (let z = riserZ + TREAD_RUN; z < DIM_Z; z += 1) {
        const pRow = Math.floor((z - (riserZ + TREAD_RUN)) / 10);
        for (let x = INNER_X0; x <= INNER_X1; x += 1) {
          const shiftX = x + (pRow & 1) * 12;
          const isJ = (shiftX % 24) === 0 || ((z - (riserZ + TREAD_RUN)) % 10) === 0;
          if (isJ) {
            grid.set(x, treadTopY, z, C_MORTAR_DARK, 'stone');
          } else {
            const pRand = hash2(Math.floor(shiftX / 24), pRow, 193);
            const col = mixHex(paintTread(x, treadTopY, z), pRand > 0.5 ? C_TREAD_LIGHT : C_TREAD_WARM, 0.30);
            grid.set(x, treadTopY, z, col, 'stone');
          }
        }
      }
    }
  }

  // 3) Stepped ashlar cheek walls with beveled coping caps
  // Profile height along Z for both left & right walls:
  // Front newel pier (z=2..17): wall height 24 (0.625 m)
  // Step tier 1 (z=18..33): wall height 30
  // Step tier 2 (z=34..49): wall height 37
  // Step tier 3 (z=50..65): wall height 44
  // Upper pier (z=66..87): wall height 50 (1.275 m)
  function cheekWallTopY(z) {
    if (z <= 17) return 24;
    if (z <= 33) return 30;
    if (z <= 49) return 37;
    if (z <= 65) return 44;
    return 50;
  }

  const sides = [
    { x0: 2, x1: CHEEK_W - 1, outDir: -1 },
    { x0: DIM_X - CHEEK_W, x1: DIM_X - 3, outDir: 1 },
  ];

  for (const side of sides) {
    for (let z = 2; z < DIM_Z; z += 1) {
      const topY = cheekWallTopY(z);
      const isPierFront = z <= 17;
      const isUpperPier = z >= 66;
      const copingBaseY = topY - 2;

      // Orthogonal ashlar cheek wall masonry body
      for (let y = 0; y <= copingBaseY; y += 1) {
        const course = Math.floor(y / 6);
        const isHJoint = (y % 6) === 0 && y > 0;
        // Base plinth flares outward 1 voxel at bottom courses y=0..4
        const plinthExtra = y <= 4 ? 1 : 0;
        const bx0 = side.outDir === -1 ? side.x0 - plinthExtra : side.x0;
        const bx1 = side.outDir === 1 ? side.x1 + plinthExtra : side.x1;

        for (let x = bx0; x <= bx1; x += 1) {
          const isOuterSide = x === bx0 || x === bx1;
          const isFrontFace = z === 2;
          const isBackFace = z === DIM_Z - 1;
          const isJointZ = ((z + (course & 1) * 7) % 14) === 0;
          const isJointX = ((x + (course & 1) * 5) % 10) === 0;

          let col = isOuterSide
            ? paintWallZY(x, y, z)
            : isFrontFace || isBackFace
              ? paintWallXY(x, y, z)
              : C_ASHLAR_WALL;

          if (isHJoint && (isOuterSide || isFrontFace || isBackFace)) {
            col = C_MORTAR_DARK;
            // Subtle 1-voxel recessed mortar seam on outer faces
            if (y > 0 && !isUpperPier && !isPierFront && (x === bx0 && side.outDir === -1)) {
              grid.set(x + 1, y, z, C_MORTAR_DARK, 'stone');
              continue;
            }
            if (y > 0 && !isUpperPier && !isPierFront && (x === bx1 && side.outDir === 1)) {
              grid.set(x - 1, y, z, C_MORTAR_DARK, 'stone');
              continue;
            }
          } else if ((isJointZ && isOuterSide) || (isJointX && (isFrontFace || isBackFace))) {
            col = C_MORTAR_DARK;
          } else if (y <= 4) {
            col = mixHex(col, C_TREAD_DARK, 0.25);
          }

          grid.set(x, y, z, col, isHJoint ? 'stone' : 'ashlar');
        }
      }

      // Beveled projecting stone coping cap (projects 2 voxels laterally & at pier front)
      const capX0 = Math.max(0, side.x0 - 2);
      const capX1 = Math.min(DIM_X - 1, side.x1 + 2);
      for (let x = capX0; x <= capX1; x += 1) {
        const isEdgeX = x === capX0 || x === capX1;
        const isBevelX = x === capX0 + 1 || x === capX1 - 1;
        const isFrontLip = z === 2;
        const isTierEdge =
          z === 17 || z === 18 || z === 33 || z === 34 || z === 49 || z === 50 || z === 65 || z === 66;

        // Lower overhanging course of coping cap
        grid.set(x, topY - 2, z, isEdgeX || isFrontLip ? C_COPING_EDGE : C_COPING_STONE, 'stone');
        // Upper coping course
        if (!isEdgeX) {
          grid.set(x, topY - 1, z, isBevelX || isTierEdge ? C_COPING_EDGE : C_COPING_STONE, 'stone');
        }
        // Central beveled crown ridge on piers and mid tiers
        if (!isEdgeX && !isBevelX && x >= side.x0 + 1 && x <= side.x1 - 1) {
          grid.set(x, topY, z, C_COPING_STONE, 'stone');
        }
      }
    }

    // Subtle front lip overhang for front newel pier coping cap (z = 1)
    const capX0 = Math.max(0, side.x0 - 2);
    const capX1 = Math.min(DIM_X - 1, side.x1 + 2);
    for (let x = capX0; x <= capX1; x += 1) {
      grid.set(x, 22, 1, C_COPING_EDGE, 'stone');
      if (x > capX0 && x < capX1) {
        grid.set(x, 23, 1, C_COPING_STONE, 'stone');
      }
    }

    // Brass/iron wall-end newel medallions on front face (z=1) of both lower newel piers
    const midX = Math.round((side.x0 + side.x1) * 0.5);
    const midY = 13;
    for (let dy = -5; dy <= 5; dy += 1) {
      for (let dx = -5; dx <= 5; dx += 1) {
        const d = Math.hypot(dx, dy);
        if (d <= 5.2) {
          // Iron backing plaque
          grid.set(midX + dx, midY + dy, 1, d >= 4.2 ? C_IRON_RIM : C_IRON_PLAQUE, 'iron');
        }
        if (d <= 3.7) {
          // Raised brass rosette medallion ring + central boss
          const isOuterRing = d >= 2.6 && d <= 3.6;
          const isBoss = d <= 1.25;
          const isCross = (Math.abs(dx) <= 0 || Math.abs(dy) <= 0) && d <= 2.9;
          if (isOuterRing || isBoss || isCross) {
            const col = isBoss ? C_BRASS_BRIGHT : isOuterRing ? C_BRASS_MAIN : C_BRASS_DARK;
            grid.set(midX + dx, midY + dy, 0, col, 'brass');
          }
        }
      }
    }

    // Matching side medallion on outward cheek face of each lower newel pier
    const sideFaceX = side.outDir === -1 ? side.x0 - 1 : side.x1 + 1;
    const sideBossX = side.outDir === -1 ? side.x0 - 2 : side.x1 + 2;
    const midZ = 10;
    for (let dy = -4; dy <= 4; dy += 1) {
      for (let dz = -4; dz <= 4; dz += 1) {
        const d = Math.hypot(dz, dy);
        if (d <= 4.3 && sideFaceX >= 0 && sideFaceX < DIM_X) {
          grid.set(sideFaceX, midY + dy, midZ + dz, d >= 3.4 ? C_IRON_RIM : C_IRON_PLAQUE, 'iron');
        }
        if (d <= 2.9 && sideBossX >= 0 && sideBossX < DIM_X) {
          const isRing = d >= 2.0;
          const isCenter = d <= 1.05;
          if (isRing || isCenter) {
            grid.set(sideBossX, midY + dy, midZ + dz, isCenter ? C_BRASS_BRIGHT : C_BRASS_MAIN, 'brass');
          }
        }
      }
    }

    // Seated stepped brass-capped iron newel finial seated cleanly on top of lower pier
    const fx = midX;
    const fz = 9;
    const fBaseY = 25;
    for (let dz = -3; dz <= 3; dz += 1) {
      for (let dx = -3; dx <= 3; dx += 1) {
        if (Math.abs(dx) <= 3 && Math.abs(dz) <= 3) {
          grid.set(fx + dx, fBaseY, fz + dz, C_IRON_PLAQUE, 'iron');
        }
        if (Math.abs(dx) <= 2 && Math.abs(dz) <= 2) {
          grid.set(fx + dx, fBaseY + 1, fz + dz, C_IRON_RIM, 'iron');
        }
        if (Math.abs(dx) <= 1 && Math.abs(dz) <= 1) {
          grid.set(fx + dx, fBaseY + 2, fz + dz, C_BRASS_MAIN, 'brass');
        }
      }
    }
    grid.set(fx, fBaseY + 3, fz, C_BRASS_BRIGHT, 'brass');
  }

  // 4) Detail the rear backing wall (z = DIM_Z - 1) in orthogonal ashlar masonry with recessed mortar seams
  const rearZ = DIM_Z - 1;
  const maxRearY = STEP_COUNT * RISER_H - 1;
  for (let y = 0; y <= maxRearY; y += 1) {
    const course = Math.floor(y / 6);
    const isHJoint = (y % 6) === 0 && y > 0;
    for (let x = INNER_X0; x <= INNER_X1; x += 1) {
      const shiftX = x + (course & 1) * 8;
      const isVJoint = (shiftX % 16) === 0;
      const col = isHJoint || isVJoint
        ? C_MORTAR_DARK
        : y <= 4
          ? mixHex(paintWallXY(x, y, rearZ), C_TREAD_DARK, 0.24)
          : paintWallXY(x, y, rearZ);
      grid.set(x, y, rearZ, col, isHJoint || isVJoint ? 'stone' : 'ashlar');
    }
  }

  // 5) Subtle anti-slip dressed chiseling grooves on each stair tread surface for tactile civic detail
  for (let s = 0; s < STEP_COUNT; s += 1) {
    const treadTopY = (s + 1) * RISER_H;
    const riserZ = FLIGHT_Z0 + s * TREAD_RUN;
    for (let x = INNER_X0; x <= INNER_X1; x += 1) {
      const localX = x - INNER_X0 + (s & 1) * 15;
      const isSlabJoint = (localX % 31) === 0 && x > INNER_X0;
      if (!isSlabJoint && (x % 2) === 0) {
        const gZ = riserZ + 1;
        if (grid.isSolid(x, treadTopY, gZ)) {
          grid.set(x, treadTopY, gZ, mixHex(C_TREAD_DARK, C_TREAD_MID, 0.35), 'stone');
        }
      }
    }
  }

  // 6) Mirror along Z so the descending stair flight, bullnose treads, and brass newel medallions face +Z (FRONT)
  for (let y = 0; y < DIM_Y; y += 1) {
    for (let z = 0; z < Math.floor(DIM_Z / 2); z += 1) {
      const mz = DIM_Z - 1 - z;
      const aBase = y * grid._strideY + z * grid._strideZ;
      const bBase = y * grid._strideY + mz * grid._strideZ;
      for (let x = 0; x < DIM_X; x += 1) {
        const tmp = grid.cells[aBase + x];
        grid.cells[aBase + x] = grid.cells[bBase + x];
        grid.cells[bBase + x] = tmp;
      }
    }
  }

  grid.pruneFloatingVoxels();

  const handle = buildCraftAssetHandle(entryId, grid, {
    lodLevel: ctx.lodLevel ?? 0,
    aoStrength: 1.0,
    heightGroundShade: 0.08,
    pivotOrigin: 'feet_bottom_center',
  });
  return handle;
}

export const buildVisual = build;

export const entry = {
  id: entryId,
  name: 'Modular Civic Stone Stair Trim (4m)',
  category: 'props_civic',
  voxelSizeMeters: VS,
  buildVisual: build,
  build,
  atomicSpec: {
    footprintMeters: [4.0, 2.2],
    heightMeters: 1.28,
    materials: ['stone', 'ashlar', 'brass', 'iron'],
    features: [
      'projecting_chamfered_bullnose_treads',
      'recessed_riser_shadow_lines',
      'stepped_ashlar_cheek_walls',
      'beveled_stone_coping_caps',
      'brass_iron_wall_end_newel_medallions',
    ],
  },
};

export const entries = [entry];

export default build;
