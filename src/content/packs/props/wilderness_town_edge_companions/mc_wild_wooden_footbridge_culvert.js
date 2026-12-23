/**
 * @file src/content/packs/props/wilderness_town_edge_companions/mc_wild_wooden_footbridge_culvert.js
 * 4.2m gracefully arched rural timber creek footbridge with grounded stone abutment piers,
 * arched heavy stringer beams, individual weathered deck planks, and braced timber guardrails.
 */

import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
  shadeColorHex,
} from '../../../../core/VoxelCraftKernel.js';

export const id = 'mc_wild_wooden_footbridge_culvert';
export const entryId = id;
export const category = 'prop';
export const voxelSizeMeters = 0.04;
export const mountMode = 'ground_minY_0';
export const lightSockets = Object.freeze([]);
export const vfxAnchors = Object.freeze([]);

const MATERIALS = [
  'soil',
  'stone',
  'ashlar',
  'timber',
  'forged_metal',
  'iron',
  'foliage',
];

function rng(x, y, z, seed) {
  let v = ((x * 73856093) ^ (y * 19349663) ^ (z * 83492791) ^ (seed * 2654435761)) >>> 0;
  v = Math.imul(v ^ (v >>> 15), 2246822519) >>> 0;
  return ((v ^ (v >>> 16)) >>> 0) / 4294967296;
}

function deckHeightAt(x, x0, x1) {
  const u = (x - x0) / Math.max(1, x1 - x0);
  const clamped = u < 0 ? 0 : u > 1 ? 1 : u;
  // Parabolic arch peaking at +9 voxels in center
  return 11 + Math.round(4 * clamped * (1 - clamped) * 9);
}

function buildStoneAbutment(grid, x0, x1, cz, sideSign) {
  const halfZ = 18;
  const stonePalette = [0x747672, 0x82817a, 0x676a6c, 0x8d897e];
  const dampMoss = 0x456830;
  const earth = 0x4e3c2b;

  for (let x = x0; x <= x1; x += 1) {
    const isOuter = sideSign < 0 ? x < x0 + 6 : x > x1 - 6;
    const topY = isOuter ? 10 : 12;

    for (let z = cz - halfZ; z <= cz + halfZ; z += 1) {
      const distZ = Math.abs(z - cz);
      const isWing = distZ > 13;
      const localTop = isWing ? Math.max(5, topY - Math.round((distZ - 13) * 1.1)) : topY;

      for (let y = 0; y <= localTop; y += 1) {
        if (y === 0 && (isOuter || distZ > 15)) {
          grid.set(x, y, z, shadeColorHex(earth, 0.88 + rng(x, y, z, 3) * 0.22), 'soil');
          continue;
        }
        const isDamp = y <= 3 && rng(x, y, z, 41) > 0.56;
        if (isDamp) {
          grid.set(x, y, z, shadeColorHex(dampMoss, 0.86 + rng(x, y, z, 11) * 0.26), 'foliage');
        } else {
          const course = Math.floor(y / 3);
          const idx = Math.floor(rng(Math.floor(x / 4), course, Math.floor(z / 4), 17) * stonePalette.length);
          const col = shadeColorHex(stonePalette[idx], 0.88 + rng(x, y, z, 29) * 0.2);
          const mat = (course % 2 === 0 && y >= 5) ? 'ashlar' : 'stone';
          grid.set(x, y, z, col, mat);
        }
      }
    }
  }

  // Earth embankment apron sloping outward on bank side
  const bankStart = sideSign < 0 ? Math.max(1, x0 - 4) : x1 + 1;
  const bankEnd = sideSign < 0 ? x0 - 1 : Math.min(grid.dimX - 2, x1 + 4);
  for (let x = bankStart; x <= bankEnd; x += 1) {
    const t = sideSign < 0 ? (x - bankStart) / Math.max(1, bankEnd - bankStart + 1) : (bankEnd - x) / Math.max(1, bankEnd - bankStart + 1);
    const maxY = Math.round(1 + t * 5);
    for (let z = cz - halfZ; z <= cz + halfZ; z += 1) {
      for (let y = 0; y <= maxY; y += 1) {
        const isTurf = y === maxY && Math.abs(z - cz) > 10;
        grid.set(
          x,
          y,
          z,
          isTurf ? shadeColorHex(0x527535, 0.9 + rng(x, y, z, 7) * 0.22) : shadeColorHex(earth, 0.86 + rng(x, y, z, 13) * 0.24),
          isTurf ? 'foliage' : 'soil'
        );
      }
    }
  }
}

function drawBrace(grid, x0, y0, x1, y1, z, thickness, col) {
  const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const bx = Math.round(x0 + (x1 - x0) * t);
    const by = Math.round(y0 + (y1 - y0) * t);
    for (let dz = 0; dz < thickness; dz += 1) {
      grid.set(bx, by, z + dz, shadeColorHex(col, 0.9 + rng(bx, by, z + dz, 71) * 0.18), 'timber');
      grid.set(bx, by - 1, z + dz, shadeColorHex(col, 0.82), 'timber');
    }
  }
}

export function buildVisual(ctx = {}) {
  const dimX = 110;
  const dimY = 52;
  const dimZ = 44;
  const cz = 22;

  const grid = new VoxelCraftGrid(dimX, dimY, dimZ, {
    voxelSizeMeters,
    materialKeys: MATERIALS,
  });

  const deckX0 = 14;
  const deckX1 = 95;
  const deckHalfZ = 14;

  // 1. Grounded stone abutment piers at both ends
  buildStoneAbutment(grid, 5, 22, cz, -1);
  buildStoneAbutment(grid, 87, 104, cz, 1);

  // 2. Arched heavy timber stringer beams (4 longitudinal arches under deck)
  const stringerZ = [cz - 12, cz - 4, cz + 4, cz + 12];
  const beamDark = 0x5c4128;
  const beamMid = 0x6f5032;

  for (let x = deckX0 - 4; x <= deckX1 + 4; x += 1) {
    const dy = deckHeightAt(x, deckX0, deckX1);
    for (const sz of stringerZ) {
      for (let dz = -1; dz <= 1; dz += 1) {
        for (let y = dy - 4; y <= dy - 1; y += 1) {
          const isOuter = Math.abs(sz - cz) > 8;
          const col = y === dy - 4 ? beamDark : beamMid;
          grid.set(x, y, sz + dz, shadeColorHex(col, 0.88 + rng(x, y, sz + dz, 53) * 0.2), 'timber');
          // Secondary lower arch rib on outer stringers
          if (isOuter && y === dy - 4) {
            grid.set(x, y - 1, sz + dz, shadeColorHex(beamDark, 0.82), 'timber');
          }
        }
      }
    }
    // Cross tie beams every 16 voxels
    if ((x - deckX0) % 16 === 0 && x >= deckX0 && x <= deckX1) {
      for (let z = cz - 13; z <= cz + 13; z += 1) {
        grid.set(x, dy - 3, z, shadeColorHex(beamDark, 0.86), 'timber');
        grid.set(x, dy - 2, z, shadeColorHex(beamMid, 0.9), 'timber');
      }
    }
  }

  // 3. Individual weathered deck planks with subtle color/seam variation
  const plankPalette = [0x886744, 0x7b5c3b, 0x94734e, 0x705334];
  let px = deckX0 - 2;
  let plankIdx = 0;
  while (px <= deckX1 + 2) {
    const plankW = 3;
    const baseCol = plankPalette[plankIdx % plankPalette.length];
    const extraEdge = (plankIdx % 3 === 0) ? 1 : 0;

    for (let dx = 0; dx < plankW; dx += 1) {
      const wx = px + dx;
      if (wx > deckX1 + 2) break;
      const dy = deckHeightAt(wx, deckX0, deckX1);
      for (let z = cz - deckHalfZ - extraEdge; z <= cz + deckHalfZ + extraEdge; z += 1) {
        const edgeWear = Math.abs(z - cz) >= deckHalfZ ? 0.86 : 1.0;
        const grain = 0.92 + rng(wx, dy, z, 97 + plankIdx) * 0.16;
        const isSeamDark = dx === plankW - 1;
        grid.set(
          wx,
          dy,
          z,
          shadeColorHex(baseCol, grain * edgeWear * (isSeamDark ? 0.8 : 1.0)),
          'timber'
        );
        // Solid plank underside skirt on outer plank ends so planks connect tightly to stringers
        if (Math.abs(z - cz) <= deckHalfZ) {
          grid.set(wx, dy - 1, z, shadeColorHex(beamMid, 0.86), 'timber');
        }
      }
      // Iron nail heads on plank edges
      if (dx === 1) {
        grid.set(wx, dy + 1, cz - 12, 0x3b3f44, 'iron');
        grid.set(wx, dy + 1, cz + 12, 0x3b3f44, 'iron');
      }
    }
    px += plankW;
    plankIdx += 1;
  }

  // 4. Sturdy timber guardrail posts, curved handrails, and diagonal braces
  const postXs = [14, 34, 54, 75, 95];
  const postOak = 0x6e4f31;
  const railOak = 0x856340;
  const ironCap = 0x454a50;

  for (const side of [-1, 1]) {
    const rz = cz + side * 13;

    for (let i = 0; i < postXs.length; i += 1) {
      const gx = postXs[i];
      const baseDeckY = deckHeightAt(gx, deckX0, deckX1);
      const isTerminal = i === 0 || i === postXs.length - 1;
      const postH = isTerminal ? 21 : 18;

      for (let y = baseDeckY - 2; y <= baseDeckY + postH; y += 1) {
        const half = isTerminal ? 1 : 1;
        for (let dx = -half; dx <= half; dx += 1) {
          for (let dz = -half; dz <= half; dz += 1) {
            if (isTerminal && y === baseDeckY + postH && Math.abs(dx) === 1 && Math.abs(dz) === 1) continue;
            const col = shadeColorHex(postOak, 0.88 + rng(gx + dx, y, rz + dz, 61) * 0.2);
            grid.set(gx + dx, y, rz + dz, col, 'timber');
          }
        }
      }
      // Iron collar cap on terminal newel posts
      if (isTerminal) {
        grid.box(gx - 1, baseDeckY + postH + 1, rz - 1, gx + 1, baseDeckY + postH + 1, rz + 1, ironCap, 'forged_metal');
        grid.set(gx, baseDeckY + postH + 2, rz, 0x575d64, 'forged_metal');
      }
    }

    // Continuous curved top handrail and mid rail
    for (let x = postXs[0]; x <= postXs[postXs.length - 1]; x += 1) {
      const dy = deckHeightAt(x, deckX0, deckX1);
      // Top rail (3x2 profile)
      for (let dz = -1; dz <= 1; dz += 1) {
        grid.set(x, dy + 16, rz + dz, shadeColorHex(railOak, 0.92 + rng(x, dy, rz + dz, 79) * 0.16), 'timber');
        grid.set(x, dy + 15, rz + dz, shadeColorHex(beamDark, 0.9), 'timber');
      }
      // Lower mid rail
      grid.set(x, dy + 8, rz, shadeColorHex(railOak, 0.9), 'timber');
      grid.set(x, dy + 7, rz, shadeColorHex(beamDark, 0.86), 'timber');
    }

    // Diagonal cross-braces between each pair of posts
    for (let i = 0; i < postXs.length - 1; i += 1) {
      const xA = postXs[i] + 1;
      const xB = postXs[i + 1] - 1;
      const yA = deckHeightAt(xA, deckX0, deckX1);
      const yB = deckHeightAt(xB, deckX0, deckX1);
      drawBrace(grid, xA, yA + 2, xB, yB + 14, rz, 1, beamMid);
      drawBrace(grid, xA, yA + 14, xB, yB + 2, rz, 1, beamDark);
    }
  }

  // Moss patches tucked onto stone piers and lower outer beam shoulders
  const mossSpots = [
    [10, 13, cz - 14], [12, 13, cz + 14], [98, 13, cz - 14], [95, 13, cz + 14],
    [19, 13, cz - 15], [89, 13, cz + 15],
  ];
  for (const [mx, my, mz] of mossSpots) {
    grid.box(mx - 1, my - 1, mz - 1, mx + 1, my, mz + 1, shadeColorHex(0x527a36, 0.94), 'foliage');
  }

  grid.pruneFloatingVoxels();

  const handle = buildCraftAssetHandle(id, grid, {
    lodLevel: ctx?.lodLevel ?? 0,
    pivotOrigin: 'feet_bottom_center',
    aoStrength: 0.95,
    heightGroundShade: 0.12,
  });

  handle.entryId = id;
  handle.mountMode = mountMode;
  handle.lightSockets = lightSockets;
  handle.vfxAnchors = vfxAnchors;
  return handle;
}

export const build = buildVisual;
export const entry = Object.freeze({
  id,
  entryId,
  category,
  voxelSizeMeters,
  mountMode,
  lightSockets,
  vfxAnchors,
  buildVisual,
  build,
});

export default buildVisual;
