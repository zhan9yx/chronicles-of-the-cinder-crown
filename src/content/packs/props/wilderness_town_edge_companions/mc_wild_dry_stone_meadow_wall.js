/**
 * @file src/content/packs/props/wilderness_town_edge_companions/mc_wild_dry_stone_meadow_wall.js
 * 3.0m layered mossy fieldstone rural low wall (~1.1m tall) with irregular interlocked courses,
 * angled coping stones, mossy crevices, and grounded soil skirt.
 */

import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
  shadeColorHex,
} from '../../../../core/VoxelCraftKernel.js';

export const id = 'mc_wild_dry_stone_meadow_wall';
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
  'foliage',
];

function hash3(x, y, z, s) {
  let h = ((x * 92837111) ^ (y * 689287499) ^ (z * 283923481) ^ (s * 15485863)) >>> 0;
  h = Math.imul(h ^ (h >>> 15), 2246822519) >>> 0;
  return ((h ^ (h >>> 13)) >>> 0) / 4294967296;
}

const STONE_SWATCHES = [
  0x7e7d78,
  0x8a877f,
  0x6f7274,
  0x918d82,
  0x747670,
  0x666865,
];

function laySoilSkirt(grid, dimX, cz) {
  const earthA = 0x52402f;
  const earthB = 0x413224;
  const turfA = 0x4e7134;
  const turfB = 0x62863e;

  for (let x = 2; x <= dimX - 3; x += 1) {
    const ripple = Math.sin(x * 0.21) * 0.8 + Math.cos(x * 0.09) * 0.6;
    const halfDepth = 7.4 + ripple;
    const z0 = Math.max(1, Math.floor(cz - halfDepth));
    const z1 = Math.min(grid.dimZ - 2, Math.ceil(cz + halfDepth));
    for (let z = z0; z <= z1; z += 1) {
      const d = Math.abs(z - cz) / halfDepth;
      const top = d < 0.72 ? 2 : 1;
      for (let y = 0; y <= top - 1; y += 1) {
        const isEdgeTurf = y === top - 1 && d > 0.56;
        if (isEdgeTurf) {
          const c = hash3(x, y, z, 21) > 0.45 ? turfA : turfB;
          grid.set(x, y, z, shadeColorHex(c, 0.88 + hash3(x, y, z, 3) * 0.24), 'foliage');
        } else {
          const c = y === 0 ? earthB : earthA;
          grid.set(x, y, z, shadeColorHex(c, 0.88 + hash3(x, y, z, 7) * 0.24), 'soil');
        }
      }
    }
  }
}

function layFieldstoneCourses(grid, xStart, xEnd, cz) {
  const courses = [
    { y0: 1, y1: 5, halfW: 6.0, minLen: 5, maxLen: 9, offset: 0 },
    { y0: 6, y1: 10, halfW: 5.5, minLen: 5, maxLen: 8, offset: 3 },
    { y0: 11, y1: 14, halfW: 5.0, minLen: 4, maxLen: 8, offset: 1 },
    { y0: 15, y1: 18, halfW: 4.5, minLen: 4, maxLen: 7, offset: 4 },
    { y0: 19, y1: 21, halfW: 4.0, minLen: 4, maxLen: 6, offset: 2 },
  ];

  const mossDark = 0x3f612b;
  const mossBright = 0x5f853b;

  for (let cIdx = 0; cIdx < courses.length; cIdx += 1) {
    const course = courses[cIdx];
    const hw = Math.round(course.halfW);

    // Core dry-stone backing so no floating stones occur around recessed joints
    for (let x = xStart; x <= xEnd; x += 1) {
      for (let y = course.y0; y <= course.y1; y += 1) {
        const coreHalf = Math.max(2, hw - 1);
        for (let z = cz - coreHalf; z <= cz + coreHalf; z += 1) {
          const isMortarMoss = (y === course.y0) && hash3(x, y, z, 300 + cIdx) > 0.72;
          if (isMortarMoss) {
            grid.set(x, y, z, shadeColorHex(mossDark, 0.92 + hash3(x, y, z, 19) * 0.2), 'foliage');
          } else {
            grid.set(x, y, z, shadeColorHex(0x4c4d49, 0.85 + hash3(x, y, z, 13) * 0.25), 'stone');
          }
        }
      }
    }

    // Build both front (+Z) and back (-Z) irregular fieldstone faces
    for (const side of [-1, 1]) {
      let x = xStart + (side > 0 ? course.offset : (course.offset + 2) % 5);
      // Fill left end cap
      if (x > xStart) {
        const blockColor = STONE_SWATCHES[Math.floor(hash3(xStart, cIdx, side + 2, 77) * STONE_SWATCHES.length)];
        const mat = hash3(xStart, cIdx, side, 41) > 0.65 ? 'ashlar' : 'stone';
        const zFace = cz + side * hw;
        grid.box(xStart, course.y0, cz, x - 1, course.y1, zFace, shadeColorHex(blockColor, 0.94), mat);
      }

      while (x <= xEnd) {
        const span = course.minLen + Math.floor(hash3(x, cIdx, side + 3, 55) * (course.maxLen - course.minLen + 1));
        const bx1 = Math.min(xEnd, x + span - 1);
        const swatch = STONE_SWATCHES[Math.floor(hash3(x, cIdx * 11, side + 5, 97) * STONE_SWATCHES.length)];
        const protrude = hash3(x, cIdx, side + 9, 123) > 0.58 ? 1 : 0;
        const zFace = cz + side * (hw + protrude);
        const mat = hash3(x, cIdx, side + 1, 199) > 0.6 ? 'ashlar' : 'stone';
        const shade = 0.86 + hash3(x, cIdx, side, 88) * 0.26;
        const localTop = course.y1;
        const localBot = course.y0;

        for (let bx = x; bx <= bx1; bx += 1) {
          for (let by = localBot; by <= localTop; by += 1) {
            const isCornerBevel = (bx === x || bx === bx1) && (by === localBot || by === localTop);
            if (isCornerBevel && protrude > 0) continue;

            const isJointSeam = bx === x && bx !== xStart && hash3(bx, by, side + 4, 211) > 0.35;
            if (isJointSeam) {
              if (hash3(bx, by, side + 8, 223) > 0.52) {
                grid.set(bx, by, cz + side * (hw - 1), shadeColorHex(mossDark, 0.9 + hash3(bx, by, cz, 9) * 0.25), 'foliage');
              }
              continue;
            }

            const zStart = Math.min(cz, zFace);
            const zEnd = Math.max(cz, zFace);
            for (let z = zStart; z <= zEnd; z += 1) {
              if (z === zFace) {
                const mossPatch = (by === localTop || by === localBot) && hash3(bx, by, z, 317) > 0.84;
                if (mossPatch) {
                  grid.set(bx, by, z, shadeColorHex(mossBright, 0.88 + hash3(bx, by, z, 15) * 0.24), 'foliage');
                } else {
                  const noise = (hash3(bx, by, z, 409) - 0.5) * 0.08;
                  grid.set(bx, by, z, shadeColorHex(swatch, shade + noise), mat);
                }
              }
            }
          }
        }
        x = bx1 + 1;
      }
    }
  }
}

function layAngledCopingStones(grid, xStart, xEnd, cz) {
  let x = xStart;
  const mossCap = 0x5d823b;
  const mossLush = 0x6f9744;

  while (x <= xEnd) {
    const thick = 2 + (hash3(x, 22, cz, 61) > 0.45 ? 1 : 0);
    const cx1 = Math.min(xEnd, x + thick - 1);
    const capH = 2 + (hash3(x, 25, cz, 73) > 0.5 ? 1 : 0);
    const swatch = STONE_SWATCHES[Math.floor(hash3(x, 29, cz, 107) * STONE_SWATCHES.length)];
    const mat = hash3(x, 31, cz, 113) > 0.55 ? 'ashlar' : 'stone';
    const lean = hash3(x, 35, cz, 131) > 0.5 ? 1 : -1;

    for (let bx = x; bx <= cx1; bx += 1) {
      for (let dz = -4; dz <= 4; dz += 1) {
        const slope = Math.round(dz * 0.18 * lean);
        const topY = 22 + capH - (Math.abs(dz) === 4 ? 1 : 0) + (Math.abs(slope) > 0 ? slope : 0);
        const clampedTop = Math.max(22, Math.min(27, topY));
        for (let y = 21; y <= clampedTop; y += 1) {
          const isMoss = y === clampedTop && hash3(bx, y, cz + dz, 491) > 0.62;
          if (isMoss) {
            const mc = dz < 0 ? mossCap : mossLush;
            grid.set(bx, y, cz + dz, shadeColorHex(mc, 0.88 + hash3(bx, y, cz + dz, 5) * 0.24), 'foliage');
          } else {
            grid.set(bx, y, cz + dz, shadeColorHex(swatch, 0.9 + hash3(bx, y, cz + dz, 29) * 0.22), mat);
          }
        }
      }
    }
    x = cx1 + 1;
  }
}

export function buildVisual(ctx = {}) {
  const dimX = 78;
  const dimY = 32;
  const dimZ = 22;
  const cz = 11;

  const grid = new VoxelCraftGrid(dimX, dimY, dimZ, {
    voxelSizeMeters,
    materialKeys: MATERIALS,
  });

  laySoilSkirt(grid, dimX, cz);
  layFieldstoneCourses(grid, 3, dimX - 4, cz);
  layAngledCopingStones(grid, 3, dimX - 4, cz);

  // Subtle vertical grass/fern clumps tucked tightly at the wall footing
  const clumps = [
    [10, cz + 6], [24, cz - 6], [39, cz + 6], [53, cz - 6], [67, cz + 6],
  ];
  for (let i = 0; i < clumps.length; i += 1) {
    const [gx, gz] = clumps[i];
    const h = 3 + (i % 3);
    for (let y = 1; y <= h; y += 1) {
      grid.set(gx, y, gz, shadeColorHex(y === h ? 0x709944 : 0x4c7031, 0.95 + i * 0.02), 'foliage');
      if (y === 2) {
        grid.set(gx + 1, y, gz, shadeColorHex(0x5c8239, 1.0), 'foliage');
      }
    }
  }

  grid.pruneFloatingVoxels();

  const handle = buildCraftAssetHandle(id, grid, {
    lodLevel: ctx?.lodLevel ?? 0,
    pivotOrigin: 'feet_bottom_center',
    aoStrength: 0.96,
    heightGroundShade: 0.14,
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
