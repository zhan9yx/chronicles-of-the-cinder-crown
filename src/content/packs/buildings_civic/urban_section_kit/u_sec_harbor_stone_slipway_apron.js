import { grid, paint, strand, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'u_sec_harbor_stone_slipway_apron';

export const spec = Object.freeze({
  id: entryId,
  nameZh: '防滑刻槽港口斜坡下水石台',
  subGroup: 'harbor',
  footprintM: Object.freeze([3.0, 0.85, 2.4]),
  worldRole: 'harbor_prop',
  zones: Object.freeze(['harbor']),
  voxelSizeMeters: 0.05,
  dryShell: true,
});

const VOXEL_SIZE = 0.05;
const DIM_X = 60;
const DIM_Y = 17;
const DIM_Z = 48;

function hash2(x, y, z, seed = 17) {
  let h = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(z | 0, 2147483647) + Math.imul(seed | 0, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function rampSurfaceY(z) {
  if (z <= 5) return 13;
  if (z >= 45) return 2;
  const t = (z - 5) / 40;
  return Math.round(13 - t * 11);
}

export function build(id = entryId, ctx = {}) {
  const g = grid(DIM_X, DIM_Y, DIM_Z, VOXEL_SIZE);

  // Granite slope, curb coping, damp tidal stone, iron, and dry algae palettes
  const graniteTop = paint('ashlar', 0x7d8287, { plane: 'xz', blockW: 9, blockD: 6, variance: 0.08 });
  const graniteSide = paint('ashlar', 0x62676d, { plane: 'zy', courseH: 3, blockD: 8, variance: 0.09 });
  const graniteBack = paint('ashlar', 0x5c6167, { plane: 'xy', courseH: 3, blockW: 9, variance: 0.08 });
  const graniteWet = paint('ashlar', 0x444b50, { plane: 'xz', blockW: 9, blockD: 6, variance: 0.09 });
  const curbDry = paint('ashlar', 0x898e93, { plane: 'xz', blockW: 8, blockD: 7, variance: 0.07 });
  const curbWet = paint('ashlar', 0x4d5459, { plane: 'xz', blockW: 8, blockD: 7, variance: 0.08 });
  const ironForged = paint('metal', 0x35393e, { variance: 0.08 });
  const ironEdge = paint('metal', 0x50565d, { variance: 0.07 });
  const algaePaint = (x, y, z) => {
    const h = hash2(x, y, z, 67);
    return h < 0.35 ? 0x314a2d : h < 0.7 ? 0x3f5b37 : 0x4e6b41;
  };
  const siltPaint = (x, y, z) => (hash2(x, y, z, 91) < 0.5 ? 0x56544b : 0x48463e);

  // 1. Solid grounded sloped granite ramp body (x = 0..59, z = 0..47, y = 0..surfaceY)
  for (let z = 0; z <= 47; z += 1) {
    const topY = rampSurfaceY(z);
    const wetZone = z >= 30;
    const veryWet = z >= 40;

    for (let x = 0; x <= 59; x += 1) {
      const isCurb = x <= 4 || x >= 55;
      // Transverse anti-slip carved grooves on main ramp (z = 8..43, every 4 voxels)
      const isGroove = !isCurb && z >= 8 && z <= 43 && (z - 8) % 4 === 0 && x >= 6 && x <= 53;
      const surfaceY = isGroove ? Math.max(1, topY - 1) : topY;

      for (let y = 0; y <= surfaceY; y += 1) {
        let col;
        let mat = 'stone';

        if (y === surfaceY) {
          if (isGroove) {
            // Darker carved shadow line inside anti-slip groove
            if (veryWet) {
              col = hash2(x, y, z, 37) > 0.45 ? algaePaint(x, y, z) : 0x2e3539;
              mat = hash2(x, y, z, 37) > 0.45 ? 'foliage' : 'stone';
            } else if (wetZone) {
              col = hash2(x, y, z, 43) > 0.65 ? algaePaint(x, y, z) : 0x383f44;
              mat = hash2(x, y, z, 43) > 0.65 ? 'foliage' : 'stone';
            } else {
              col = 0x4a4f55;
            }
          } else {
            // Exposed granite deck face
            if (veryWet) {
              const h = hash2(x, y, z, 59);
              if (h > 0.72) {
                col = algaePaint(x, y, z);
                mat = 'foliage';
              } else if (h < 0.2) {
                col = siltPaint(x, y, z);
                mat = 'sand';
              } else {
                col = 0x3b4247;
                mat = 'ashlar';
              }
            } else if (wetZone) {
              col = graniteWet(x, y, z);
              mat = 'ashlar';
              // Longitudinal algae streaks from keel drag
              if (((x >= 16 && x <= 20) || (x >= 39 && x <= 43)) && hash2(x, y, z, 79) > 0.74) {
                col = algaePaint(x, y, z);
                mat = 'foliage';
              }
            } else {
              col = graniteTop(x, y, z);
              mat = 'ashlar';
              // Slight dry wear paths along wheel/keel tracks
              if (z >= 6 && ((x >= 17 && x <= 21) || (x >= 38 && x <= 42)) && hash2(x, y, z, 83) > 0.5) {
                col = 0x6f7479;
              }
            }
          }
        } else if (x === 0 || x === 59) {
          col = veryWet ? 0x383f44 : wetZone ? 0x4b5157 : graniteSide(x, y, z);
        } else if (z === 0) {
          col = graniteBack(x, y, z);
        } else {
          col = 0x52575c;
        }

        g.set(x, y, z, col, mat);
      }
    }
  }

  // 2. Low chamfered side curb rails (x = 0..4 and x = 55..59) rising above ramp slope
  for (let z = 0; z <= 46; z += 1) {
    const baseTop = rampSurfaceY(z);
    const curbTop = Math.min(16, baseTop + 3);
    const wetZone = z >= 31;
    const veryWet = z >= 41;

    for (const [xStart, xEnd] of [[0, 4], [55, 59]]) {
      for (let x = xStart; x <= xEnd; x += 1) {
        const isOuterEdge = x === xStart || x === xEnd;
        for (let y = baseTop + 1; y <= curbTop; y += 1) {
          // Chamfer top outer/inner edges of curb
          if (y === curbTop && isOuterEdge) continue;
          if (z === 46 && y === curbTop) continue;
          if (z === 0 && y === curbTop) continue;

          let col;
          let mat = 'ashlar';
          if (y === curbTop) {
            col = veryWet ? curbWet(x, y, z) : wetZone ? 0x5c6268 : curbDry(x, y, z);
          } else {
            col = veryWet ? 0x3d4449 : graniteSide(x, y, z);
            mat = 'stone';
          }
          // Subtle algae tufts at lower curb foot
          if (wetZone && y === baseTop + 1 && (x === 4 || x === 55) && hash2(x, y, z, 107) > 0.66) {
            col = algaePaint(x, y, z);
            mat = 'foliage';
          }
          g.set(x, y, z, col, mat);
        }
      }
    }
  }

  // 3. Beveled front toe apron detailing (z = 46..47) with scattered wet silt stones
  for (let x = 2; x <= 57; x += 1) {
    if (x % 5 === 0) {
      g.set(x, 1, 47, 0x353c41, 'stone');
    }
    if (hash2(x, 0, 47, 127) > 0.62) {
      g.set(x, 0, 47, siltPaint(x, 0, 47), 'sand');
    }
  }

  // 4. Embedded forged-iron mooring ring eyes on upper quay landing (left & right)
  for (const rcx of [10, 49]) {
    const rcz = 3;
    const ry = 13;
    // Recessed square stone boss plate around ring
    for (let dz = -1; dz <= 1; dz += 1) {
      for (let dx = -1; dx <= 1; dx += 1) {
        g.set(rcx + dx, ry, rcz + dz, ironForged(rcx + dx, ry, rcz + dz), 'forged_metal');
      }
    }
    // Raised iron eye staple + brass rivet accent
    g.set(rcx, ry + 1, rcz, ironEdge(rcx, ry + 1, rcz), 'iron');
    g.set(rcx - 1, ry + 1, rcz, 0x99804d, 'brass');
    // Iron mooring ring lying flat forward
    strand(g, [
      [rcx - 1, ry + 1, rcz + 1],
      [rcx - 1, ry + 1, rcz + 2],
      [rcx, ry + 1, rcz + 2],
      [rcx + 1, ry + 1, rcz + 2],
      [rcx + 1, ry + 1, rcz + 1],
    ], ironEdge, 0, 'iron');
  }

  // 5. Recessed center iron drainage/guide rail strip at upper deck lip
  for (let x = 18; x <= 41; x += 1) {
    if (x % 6 === 0) {
      g.set(x, 13, 5, ironForged(x, 13, 5), 'iron');
    }
  }

  // 6. Moss/algae pockets nestled along upper curb inner corner joints
  for (let z = 2; z <= 35; z += 1) {
    const baseTop = rampSurfaceY(z);
    for (const mx of [5, 54]) {
      if (hash2(mx, baseTop + 1, z, 149) > 0.78) {
        g.set(mx, baseTop + 1, z, algaePaint(mx, baseTop + 1, z), 'foliage');
      }
    }
  }

  // Grounding safety
  g.pruneFloatingVoxels?.({ minY: 0 });

  return finish(id, g, ctx, {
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
