/**
 * @file src/content/packs/fauna/voxelFaunaMesher.js
 * Isomorphic stepped micro-voxel anatomical creature sculptor, 6-neighbor BFS
 * grounding verifier, and 6-face 2D greedy quad mesher for Track C C5-05 (`fauna`, 26 species).
 *
 * Enforces:
 * - Zero top-level geometry or rendering allocations (100% lazy inside buildVisual).
 * - Zero smooth geometry primitives (100% stepped micro-voxel boxes & greedy quads).
 * - Feet / ventral bottom-center grounded at local y = 0 (+Y up, +Z head-forward).
 * - Rich multi-layer anatomical detail (>= 5 distinct anatomical shades per species).
 */

export const CHANNEL_EMPTY = 0;
export const CHANNEL_COAT = 1;
export const CHANNEL_DETAIL = 2;

export const SHARED_FAUNA_COAT_MATERIAL_KEY = 'voxel_fauna_coat_shared';
export const SHARED_FAUNA_DETAIL_MATERIAL_KEY = 'voxel_fauna_detail_shared';

let _faunaVisualUid = 1;

function clampInt(v, lo, hi) {
  const n = Math.trunc(v);
  return n < lo ? lo : n > hi ? hi : n;
}

function normalizeLodIndex(lodInput) {
  if (lodInput === 'low' || lodInput === 2) return 2;
  if (lodInput === 'medium' || lodInput === 1) return 1;
  return 0;
}

function normalizeLodStep(lodIdx) {
  if (lodIdx === 2) return 3;
  if (lodIdx === 1) return 2;
  return 1;
}

/**
 * Creates a stepped 3D micro-voxel volume centered on X and Z with grounded bottom at Y = 0.
 * +Z points toward the animal's head/anterior; -Z points toward the tail/posterior.
 */
export function createFaunaVoxelGrid(nx, ny, nz, voxelSizeMeters) {
  const sx = Math.max(4, nx | 0);
  const sy = Math.max(4, ny | 0);
  const sz = Math.max(4, nz | 0);
  const total = sx * sy * sz;
  const channels = new Uint8Array(total);
  const colors = new Uint32Array(total);
  let steppedPrimitives = 0;

  function indexOf(ix, iy, iz) {
    return (iy * sz + iz) * sx + ix;
  }

  function setVoxel(ix, iy, iz, colorHex, channel = CHANNEL_COAT) {
    if (ix < 0 || ix >= sx || iy < 0 || iy >= sy || iz < 0 || iz >= sz) return;
    const idx = (iy * sz + iz) * sx + ix;
    channels[idx] = channel;
    colors[idx] = colorHex >>> 0;
  }

  function fillSteppedBox(x0, y0, z0, x1, y1, z1, colorHex, channel = CHANNEL_COAT) {
    const ax0 = clampInt(Math.min(x0, x1), 0, sx - 1);
    const ax1 = clampInt(Math.max(x0, x1), 0, sx - 1);
    const ay0 = clampInt(Math.min(y0, y1), 0, sy - 1);
    const ay1 = clampInt(Math.max(y0, y1), 0, sy - 1);
    const az0 = clampInt(Math.min(z0, z1), 0, sz - 1);
    const az1 = clampInt(Math.max(z0, z1), 0, sz - 1);
    if (ax0 > ax1 || ay0 > ay1 || az0 > az1) return;

    steppedPrimitives += 1;
    const hex = colorHex >>> 0;
    for (let iy = ay0; iy <= ay1; iy += 1) {
      for (let iz = az0; iz <= az1; iz += 1) {
        let rowIdx = (iy * sz + iz) * sx + ax0;
        for (let ix = ax0; ix <= ax1; ix += 1) {
          channels[rowIdx] = channel;
          colors[rowIdx] = hex;
          rowIdx += 1;
        }
      }
    }
  }

  function fillMirroredBoxPair(xLeft0, y0, z0, xLeft1, y1, z1, colorHex, channel = CHANNEL_COAT) {
    fillSteppedBox(xLeft0, y0, z0, xLeft1, y1, z1, colorHex, channel);
    const mx0 = sx - 1 - Math.max(xLeft0, xLeft1);
    const mx1 = sx - 1 - Math.min(xLeft0, xLeft1);
    if (mx0 !== Math.min(xLeft0, xLeft1) || mx1 !== Math.max(xLeft0, xLeft1)) {
      fillSteppedBox(mx0, y0, z0, mx1, y1, z1, colorHex, channel);
    }
  }

  return {
    nx: sx,
    ny: sy,
    nz: sz,
    voxelSizeMeters,
    channels,
    colors,
    indexOf,
    setVoxel,
    fillSteppedBox,
    fillMirroredBoxPair,
    getSteppedPrimitives() {
      return steppedPrimitives;
    },
  };
}

/**
 * Sculpts an articulated quadruped body with distinct hooves/claws, hock/knee joints,
 * underbelly, dorsal spine marking, neck ruff/mane, dual-tone eyes, 3D inner/outer ear pinnae,
 * and layered multi-segment tail.
 */
export function sculptQuadrupedCore(grid, spec) {
  const {
    legX0,
    legX1,
    hindZ0,
    hindZ1,
    foreZ0,
    foreZ1,
    hoofHeight = 1,
    legTopY,
    hoofHex,
    legHex,
    jointHex = null,
    torsoX0,
    torsoX1,
    torsoY0,
    torsoY1,
    torsoZ0,
    torsoZ1,
    coatHex,
    bellyHex = null,
    backHex = null,
    maneHex = null,
    neckX0,
    neckX1,
    neckY0,
    neckY1,
    neckZ0,
    neckZ1,
    headX0,
    headX1,
    headY0,
    headY1,
    headZ0,
    headZ1,
    headHex = null,
    snoutX0 = null,
    snoutX1 = null,
    snoutY0 = null,
    snoutY1 = null,
    snoutZ0 = null,
    snoutZ1 = null,
    snoutHex = null,
    noseTipHex = 0x18181b,
    eyeY,
    eyeZ,
    eyeXLeft,
    eyeHex = 0x18181b,
    eyeHighlightHex = 0xfef3c7,
    innerEarHex = null,
  } = spec;

  // Grounded hooves / claws with slightly wider anterior toe pad at y = 0
  const toeZFore = Math.min(grid.nz - 1, foreZ1 + 1);
  const toeZHind = Math.min(grid.nz - 1, hindZ1 + 1);
  if (hoofHeight > 0) {
    grid.fillMirroredBoxPair(legX0, 0, hindZ0, legX1, hoofHeight - 1, toeZHind, hoofHex, CHANNEL_DETAIL);
    grid.fillMirroredBoxPair(legX0, 0, foreZ0, legX1, hoofHeight - 1, toeZFore, hoofHex, CHANNEL_DETAIL);
  }

  // Lower shank + articulated hock/knee joint + upper thigh/shoulder
  if (legTopY >= hoofHeight) {
    const midJointY = Math.max(hoofHeight, Math.floor((hoofHeight + legTopY) * 0.5));
    grid.fillMirroredBoxPair(legX0, hoofHeight, hindZ0, legX1, midJointY, hindZ1, legHex, CHANNEL_COAT);
    grid.fillMirroredBoxPair(legX0, hoofHeight, foreZ0, legX1, midJointY, foreZ1, legHex, CHANNEL_COAT);

    // Stepped hock (shifted -Z) & fore-knee/shoulder joint thickening
    const hockZ0 = Math.max(0, hindZ0 - 1);
    const jHex = jointHex ?? (backHex ?? legHex);
    grid.fillMirroredBoxPair(legX0, midJointY, hockZ0, legX1, legTopY, hindZ1, jHex, CHANNEL_COAT);
    grid.fillMirroredBoxPair(legX0, midJointY, foreZ0, legX1, legTopY, foreZ1, legHex, CHANNEL_COAT);
    if (midJointY + 1 <= legTopY) {
      grid.fillMirroredBoxPair(legX0, midJointY, foreZ1, legX1, midJointY, Math.min(grid.nz - 1, foreZ1 + 1), jHex, CHANNEL_COAT);
    }
  }

  // Main torso + contoured underbelly + dorsal saddle/spine ridge
  grid.fillSteppedBox(torsoX0, torsoY0, torsoZ0, torsoX1, torsoY1, torsoZ1, coatHex, CHANNEL_COAT);
  if (bellyHex !== null) {
    grid.fillSteppedBox(torsoX0 + 1, torsoY0, torsoZ0 + 1, torsoX1 - 1, Math.min(torsoY1, torsoY0 + 1), torsoZ1 - 1, bellyHex, CHANNEL_COAT);
  }
  if (backHex !== null) {
    grid.fillSteppedBox(torsoX0 + 1, torsoY1, torsoZ0 + 1, torsoX1 - 1, torsoY1, torsoZ1 - 1, backHex, CHANNEL_COAT);
  }

  // Neck + dorsal mane / chest ruff
  grid.fillSteppedBox(neckX0, neckY0, neckZ0, neckX1, neckY1, neckZ1, coatHex, CHANNEL_COAT);
  if (maneHex !== null) {
    const midX0 = Math.floor((neckX0 + neckX1) * 0.5);
    const midX1 = Math.ceil((neckX0 + neckX1) * 0.5);
    grid.fillSteppedBox(midX0, neckY0 + 1, Math.max(0, neckZ0 - 1), midX1, neckY1, neckZ0, maneHex, CHANNEL_COAT);
  } else if (bellyHex !== null) {
    grid.fillSteppedBox(neckX0 + 1, neckY0, neckZ1, neckX1 - 1, Math.max(neckY0, neckY1 - 1), neckZ1, bellyHex, CHANNEL_COAT);
  }

  // Head & tapered snout + wet nose tip
  grid.fillSteppedBox(headX0, headY0, headZ0, headX1, headY1, headZ1, headHex ?? coatHex, CHANNEL_COAT);
  if (snoutX0 !== null) {
    grid.fillSteppedBox(snoutX0, snoutY0, snoutZ0, snoutX1, snoutY1, snoutZ1, snoutHex ?? coatHex, CHANNEL_COAT);
    const noseMidX0 = Math.floor((snoutX0 + snoutX1) * 0.5);
    const noseMidX1 = Math.ceil((snoutX0 + snoutX1) * 0.5);
    grid.fillSteppedBox(noseMidX0, snoutY1, snoutZ1, noseMidX1, snoutY1, snoutZ1, noseTipHex, CHANNEL_DETAIL);
  }

  // Dual-tone eyes (pupil/iris + upper/posterior brow highlight)
  grid.fillMirroredBoxPair(eyeXLeft, eyeY, eyeZ, eyeXLeft, eyeY, eyeZ, eyeHex, CHANNEL_DETAIL);
  if (eyeZ - 1 >= headZ0) {
    grid.fillMirroredBoxPair(eyeXLeft, eyeY, eyeZ - 1, eyeXLeft, eyeY, eyeZ - 1, eyeHighlightHex, CHANNEL_DETAIL);
  }

  // Optional 3D inner ear pinna highlight when innerEarHex is supplied
  if (innerEarHex !== null) {
    grid.fillMirroredBoxPair(headX0, headY1, headZ0 + 1, headX0, headY1, headZ0 + 1, innerEarHex, CHANNEL_DETAIL);
  }
}

/**
 * Sculpts an articulated avian body with 3-toed talons, tarsus shank + feathered hock,
 * underbelly, layered wing covert bars, crown/crest plumage, dual-tone eyes, stepped beak,
 * and graduated multi-tier tail feathers.
 */
export function sculptAvianCore(grid, spec) {
  const {
    legXLeft,
    footZ0,
    footZ1,
    shankTopY = 2,
    footHex = 0xd97706,
    torsoX0,
    torsoX1,
    torsoY0,
    torsoY1,
    torsoZ0,
    torsoZ1,
    plumageHex,
    breastHex,
    mantleHex,
    wingCovertHex,
    wingBarHex,
    neckX0,
    neckX1,
    neckY0,
    neckY1,
    neckZ0,
    neckZ1,
    collarHex = null,
    headX0,
    headX1,
    headY0,
    headY1,
    headZ0,
    headZ1,
    headHex,
    crestHex = null,
    eyeXLeft,
    eyeY,
    eyeZ,
    eyeHex = 0x18181b,
    eyeRingHex = 0xfef3c7,
    beakX0,
    beakX1,
    beakY0,
    beakY1,
    beakZ0,
    beakZ1,
    beakHex = 0xeab308,
    tailRootY,
    tailZ0 = 0,
    tailZ1 = 2,
    tailBaseHex,
    tailTipHex,
  } = spec;

  // Grounded talons + rear hallux & tarsus shanks + feathered hock cuff
  grid.fillMirroredBoxPair(legXLeft, 0, footZ0, legXLeft, 0, footZ1, footHex, CHANNEL_DETAIL);
  const midFootZ = Math.floor((footZ0 + footZ1) * 0.5);
  if (shankTopY >= 1) {
    grid.fillMirroredBoxPair(legXLeft, 1, midFootZ, legXLeft, shankTopY, midFootZ, footHex, CHANNEL_DETAIL);
  }
  grid.fillMirroredBoxPair(legXLeft, shankTopY, midFootZ, legXLeft, shankTopY + 1, midFootZ, breastHex, CHANNEL_COAT);

  // Breast, torso & dorsal mantle
  grid.fillSteppedBox(torsoX0, torsoY0, torsoZ0, torsoX1, torsoY1, torsoZ1, plumageHex, CHANNEL_COAT);
  grid.fillSteppedBox(torsoX0, torsoY0, torsoZ1 - 2, torsoX1, torsoY1 - 1, torsoZ1, breastHex, CHANNEL_COAT);
  grid.fillSteppedBox(torsoX0, torsoY1, torsoZ0 + 1, torsoX1, torsoY1, torsoZ1 - 1, mantleHex, CHANNEL_COAT);

  // Folded bilateral wings with layered covert bar & primary flight-feather tips
  const wingX = Math.max(0, torsoX0 - 1);
  grid.fillMirroredBoxPair(wingX, torsoY0 + 1, torsoZ0, wingX, torsoY1, torsoZ1 - 1, wingCovertHex, CHANNEL_COAT);
  const midWingZ = Math.floor((torsoZ0 + torsoZ1) * 0.5);
  grid.fillMirroredBoxPair(wingX, torsoY0 + 1, midWingZ, wingX, torsoY1 - 1, midWingZ + 1, wingBarHex, CHANNEL_DETAIL);

  // Neck & optional neck collar ring
  grid.fillSteppedBox(neckX0, neckY0, neckZ0, neckX1, neckY1, neckZ1, headHex, CHANNEL_COAT);
  if (collarHex !== null) {
    grid.fillSteppedBox(neckX0, neckY0, neckZ0, neckX1, neckY0, neckZ1, collarHex, CHANNEL_COAT);
  }

  // Head, crown crest, dual-tone eyes & stepped beak
  grid.fillSteppedBox(headX0, headY0, headZ0, headX1, headY1, headZ1, headHex, CHANNEL_COAT);
  if (crestHex !== null) {
    const cx0 = Math.floor((headX0 + headX1) * 0.5);
    const cx1 = Math.ceil((headX0 + headX1) * 0.5);
    grid.fillSteppedBox(cx0, headY1 + 1, headZ0, cx1, headY1 + 1, headZ1 - 1, crestHex, CHANNEL_DETAIL);
  }
  grid.fillMirroredBoxPair(eyeXLeft, eyeY, eyeZ, eyeXLeft, eyeY, eyeZ, eyeHex, CHANNEL_DETAIL);
  if (eyeZ - 1 >= headZ0) {
    grid.fillMirroredBoxPair(eyeXLeft, eyeY, eyeZ - 1, eyeXLeft, eyeY, eyeZ - 1, eyeRingHex, CHANNEL_DETAIL);
  }
  grid.fillSteppedBox(beakX0, beakY0, beakZ0, beakX1, beakY1, beakZ1, beakHex, CHANNEL_DETAIL);

  // Layered graduated tail feathers (base coverts + contrasting tip band)
  const tx0 = torsoX0 + 1;
  const tx1 = torsoX1 - 1;
  const midTailZ = Math.floor((tailZ0 + tailZ1) * 0.5);
  grid.fillSteppedBox(tx0, tailRootY, midTailZ, tx1, tailRootY + 1, tailZ1, tailBaseHex, CHANNEL_COAT);
  grid.fillSteppedBox(tx0, tailRootY, tailZ0, tx1, tailRootY, midTailZ, tailTipHex, CHANNEL_DETAIL);
}

/**
 * 6-neighbor BFS check verifying all solid voxels connect cleanly to ground `iy = 0`.
 */
export function verifyFauna6BfsGrounding(grid) {
  const { nx, ny, nz, channels } = grid;
  const total = nx * ny * nz;
  const visited = new Uint8Array(total);
  const queue = new Int32Array(total);
  let head = 0;
  let tail = 0;
  let solidCount = 0;

  for (let i = 0; i < total; i += 1) {
    if (channels[i] !== CHANNEL_EMPTY) solidCount += 1;
  }

  for (let iz = 0; iz < nz; iz += 1) {
    for (let ix = 0; ix < nx; ix += 1) {
      const idx = iz * nx + ix;
      if (channels[idx] !== CHANNEL_EMPTY) {
        visited[idx] = 1;
        queue[tail++] = idx;
      }
    }
  }

  const strideZ = nx;
  const strideY = nx * nz;
  while (head < tail) {
    const curr = queue[head++];
    const iy = (curr / strideY) | 0;
    const rem = curr - iy * strideY;
    const iz = (rem / strideZ) | 0;
    const ix = rem - iz * strideZ;

    if (ix > 0 && channels[curr - 1] !== CHANNEL_EMPTY && !visited[curr - 1]) {
      visited[curr - 1] = 1;
      queue[tail++] = curr - 1;
    }
    if (ix + 1 < nx && channels[curr + 1] !== CHANNEL_EMPTY && !visited[curr + 1]) {
      visited[curr + 1] = 1;
      queue[tail++] = curr + 1;
    }
    if (iy > 0 && channels[curr - strideY] !== CHANNEL_EMPTY && !visited[curr - strideY]) {
      visited[curr - strideY] = 1;
      queue[tail++] = curr - strideY;
    }
    if (iy + 1 < ny && channels[curr + strideY] !== CHANNEL_EMPTY && !visited[curr + strideY]) {
      visited[curr + strideY] = 1;
      queue[tail++] = curr + strideY;
    }
    if (iz > 0 && channels[curr - strideZ] !== CHANNEL_EMPTY && !visited[curr - strideZ]) {
      visited[curr - strideZ] = 1;
      queue[tail++] = curr - strideZ;
    }
    if (iz + 1 < nz && channels[curr + strideZ] !== CHANNEL_EMPTY && !visited[curr + strideZ]) {
      visited[curr + strideZ] = 1;
      queue[tail++] = curr + strideZ;
    }
  }

  return {
    solidCount,
    groundedCount: tail,
    floatingCount: solidCount - tail,
  };
}

/**
 * Modal (majority-vote) LOD downsampler that preserves dominant coat shading and y = 0 grounding.
 */
function downsampleFaunaGrid(grid, step) {
  if (step <= 1) return grid;
  const cnx = Math.max(3, Math.ceil(grid.nx / step));
  const cny = Math.max(3, Math.ceil(grid.ny / step));
  const cnz = Math.max(3, Math.ceil(grid.nz / step));
  const coarse = createFaunaVoxelGrid(cnx, cny, cnz, grid.voxelSizeMeters * step);

  for (let cy = 0; cy < cny; cy += 1) {
    const y0 = cy * step;
    const y1 = Math.min(grid.ny, y0 + step);
    for (let cz = 0; cz < cnz; cz += 1) {
      const z0 = cz * step;
      const z1 = Math.min(grid.nz, z0 + step);
      for (let cx = 0; cx < cnx; cx += 1) {
        const x0 = cx * step;
        const x1 = Math.min(grid.nx, x0 + step);

        const counts = new Map();
        let bestKey = null;
        let bestCount = 0;
        let bestCh = CHANNEL_EMPTY;
        let bestHex = 0;

        for (let iy = y0; iy < y1; iy += 1) {
          for (let iz = z0; iz < z1; iz += 1) {
            for (let ix = x0; ix < x1; ix += 1) {
              const idx = grid.indexOf(ix, iy, iz);
              const ch = grid.channels[idx];
              if (ch === CHANNEL_EMPTY) continue;
              const hex = grid.colors[idx] >>> 0;
              const key = ch * 0x1000000 + hex;
              const next = (counts.get(key) || 0) + 1;
              counts.set(key, next);
              if (next > bestCount || (next === bestCount && ch === CHANNEL_COAT && bestCh !== CHANNEL_COAT)) {
                bestCount = next;
                bestKey = key;
                bestCh = ch;
                bestHex = hex;
              }
            }
          }
        }

        if (bestKey !== null) {
          coarse.setVoxel(cx, cy, cz, bestHex, bestCh);
        }
      }
    }
  }
  return coarse;
}

/**
 * 6-face 2D greedy quad mesher for a single fauna material channel.
 */
export function greedyMeshFaunaChannel(grid, targetChannel, geometryName) {
  const { nx, ny, nz, voxelSizeMeters: cv, channels, colors } = grid;
  const originX = -(nx * cv) * 0.5;
  const originY = 0.0;
  const originZ = -(nz * cv) * 0.5;

  const positions = [];
  const normals = [];
  const vertColors = [];
  const indices = [];

  let minX = Infinity;
  let minY = Infinity;
  let minZ = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  let maxZ = -Infinity;
  let quadCount = 0;

  function emitQuad(p0, p1, p2, p3, norm, hex) {
    const baseVert = (positions.length / 3) | 0;
    const r = ((hex >>> 16) & 0xff) / 255;
    const g = ((hex >>> 8) & 0xff) / 255;
    const b = (hex & 0xff) / 255;

    const pts = [p0, p1, p2, p3];
    for (let i = 0; i < 4; i += 1) {
      const pt = pts[i];
      const px = Math.round(pt[0] * 10000) / 10000;
      const py = Math.round(pt[1] * 10000) / 10000;
      const pz = Math.round(pt[2] * 10000) / 10000;
      positions.push(px, py, pz);
      normals.push(norm[0], norm[1], norm[2]);
      vertColors.push(r, g, b);
      if (px < minX) minX = px;
      if (py < minY) minY = py;
      if (pz < minZ) minZ = pz;
      if (px > maxX) maxX = px;
      if (py > maxY) maxY = py;
      if (pz > maxZ) maxZ = pz;
    }

    indices.push(baseVert, baseVert + 1, baseVert + 2, baseVert, baseVert + 2, baseVert + 3);
    quadCount += 1;
  }

  const dims = [nx, ny, nz];
  const origins = [originX, originY, originZ];
  const faceSpecs = [
    [0, 1, 2, 1, [1, 0, 0]],
    [0, -1, 2, 1, [-1, 0, 0]],
    [1, 1, 0, 2, [0, 1, 0]],
    [1, -1, 0, 2, [0, -1, 0]],
    [2, 1, 0, 1, [0, 0, 1]],
    [2, -1, 0, 1, [0, 0, -1]],
  ];

  for (let f = 0; f < faceSpecs.length; f += 1) {
    const [dAxis, dir, uAxis, vAxis, norm] = faceSpecs[f];
    const dimD = dims[dAxis];
    const dimU = dims[uAxis];
    const dimV = dims[vAxis];
    const mask = new Uint32Array(dimU * dimV);
    const coord = [0, 0, 0];
    const nCoord = [0, 0, 0];

    for (let slice = 0; slice < dimD; slice += 1) {
      mask.fill(0);
      let hasFace = false;

      for (let iv = 0; iv < dimV; iv += 1) {
        for (let iu = 0; iu < dimU; iu += 1) {
          coord[dAxis] = slice;
          coord[uAxis] = iu;
          coord[vAxis] = iv;
          const idx = (coord[1] * nz + coord[2]) * nx + coord[0];
          if (channels[idx] !== targetChannel) continue;

          nCoord[0] = coord[0];
          nCoord[1] = coord[1];
          nCoord[2] = coord[2];
          nCoord[dAxis] = slice + dir;

          let occluded = false;
          if (
            nCoord[0] >= 0 &&
            nCoord[0] < nx &&
            nCoord[1] >= 0 &&
            nCoord[1] < ny &&
            nCoord[2] >= 0 &&
            nCoord[2] < nz
          ) {
            const nIdx = (nCoord[1] * nz + nCoord[2]) * nx + nCoord[0];
            occluded = channels[nIdx] !== CHANNEL_EMPTY;
          }

          if (!occluded) {
            mask[iv * dimU + iu] = (colors[idx] >>> 0) + 1;
            hasFace = true;
          }
        }
      }

      if (!hasFace) continue;

      const planePos = origins[dAxis] + (dir > 0 ? slice + 1 : slice) * cv;

      for (let iv = 0; iv < dimV; iv += 1) {
        for (let iu = 0; iu < dimU; iu += 1) {
          const val = mask[iv * dimU + iu];
          if (val === 0) continue;

          let w = 1;
          while (iu + w < dimU && mask[iv * dimU + iu + w] === val) {
            w += 1;
          }

          let h = 1;
          outerH: while (iv + h < dimV) {
            const rowBase = (iv + h) * dimU + iu;
            for (let k = 0; k < w; k += 1) {
              if (mask[rowBase + k] !== val) break outerH;
            }
            h += 1;
          }

          for (let r = 0; r < h; r += 1) {
            const rowBase = (iv + r) * dimU + iu;
            for (let k = 0; k < w; k += 1) {
              mask[rowBase + k] = 0;
            }
          }

          const u0 = origins[uAxis] + iu * cv;
          const u1 = origins[uAxis] + (iu + w) * cv;
          const v0 = origins[vAxis] + iv * cv;
          const v1 = origins[vAxis] + (iv + h) * cv;
          const hex = (val - 1) >>> 0;

          if (dAxis === 0 && dir > 0) {
            emitQuad([planePos, v0, u1], [planePos, v0, u0], [planePos, v1, u0], [planePos, v1, u1], norm, hex);
          } else if (dAxis === 0 && dir < 0) {
            emitQuad([planePos, v0, u0], [planePos, v0, u1], [planePos, v1, u1], [planePos, v1, u0], norm, hex);
          } else if (dAxis === 1 && dir > 0) {
            emitQuad([u0, planePos, v1], [u1, planePos, v1], [u1, planePos, v0], [u0, planePos, v0], norm, hex);
          } else if (dAxis === 1 && dir < 0) {
            emitQuad([u0, planePos, v0], [u1, planePos, v0], [u1, planePos, v1], [u0, planePos, v1], norm, hex);
          } else if (dAxis === 2 && dir > 0) {
            emitQuad([u0, v0, planePos], [u1, v0, planePos], [u1, v1, planePos], [u0, v1, planePos], norm, hex);
          } else {
            emitQuad([u1, v0, planePos], [u0, v0, planePos], [u0, v1, planePos], [u1, v1, planePos], norm, hex);
          }
        }
      }
    }
  }

  const vertexCount = (positions.length / 3) | 0;
  const posArray = new Float32Array(positions);
  const normArray = new Float32Array(normals);
  const colArray = new Float32Array(vertColors);
  const idxArray = vertexCount > 65535 ? new Uint32Array(indices) : new Uint16Array(indices);

  const boundingBox =
    vertexCount > 0
      ? {
          min: { x: minX, y: minY, z: minZ },
          max: { x: maxX, y: maxY, z: maxZ },
        }
      : {
          min: { x: 0, y: 0, z: 0 },
          max: { x: 0, y: 0, z: 0 },
        };

  let geometryDisposed = false;
  return {
    isBufferGeometry: true,
    type: 'BufferGeometry',
    name: geometryName,
    geometryMode: 'greedy_micro_voxel',
    usesSmoothPrimitives: false,
    quadCount,
    vertexCount,
    triangleCount: quadCount * 2,
    boundingBox,
    attributes: {
      position: { itemSize: 3, count: vertexCount, array: posArray },
      normal: { itemSize: 3, count: vertexCount, array: normArray },
      color: { itemSize: 3, count: vertexCount, array: colArray },
    },
    index: { itemSize: 1, count: idxArray.length, array: idxArray },
    get disposed() {
      return geometryDisposed;
    },
    dispose() {
      if (geometryDisposed) return;
      geometryDisposed = true;
      this.attributes = {};
      this.index = null;
    },
  };
}

function createFaunaMaterialDescriptor(sharedKey, isDetail) {
  let matDisposed = false;
  return {
    isMaterial: true,
    type: 'VoxelSharedMaterial',
    name: sharedKey,
    sharedMaterialKey: sharedKey,
    vertexColors: true,
    roughness: isDetail ? 0.42 : 0.86,
    metalness: isDetail ? 0.12 : 0.04,
    get disposed() {
      return matDisposed;
    },
    dispose() {
      matDisposed = true;
    },
  };
}

/**
 * Lazily builds the grounded micro-voxel visual handle for a natural fauna species,
 * exposing anatomical color hierarchy metrics, 6-BFS grounding verification, LOD switching, and clean disposal.
 */
export function buildNaturalFaunaVisual(spec, ctx = {}) {
  const scope = ctx && typeof ctx === 'object' ? ctx.scope || null : null;
  const variantSeed = Number(ctx?.variantSeed ?? 0);
  const uid = _faunaVisualUid++;

  const baseGrid = createFaunaVoxelGrid(
    spec.gridDims[0],
    spec.gridDims[1],
    spec.gridDims[2],
    spec.voxelSizeMeters
  );
  spec.sculptFauna(baseGrid, variantSeed);

  const bfsCheck = verifyFauna6BfsGrounding(baseGrid);

  let coatVoxelCount = 0;
  let detailVoxelCount = 0;
  const distinctColorSet = new Set();
  for (let i = 0; i < baseGrid.channels.length; i += 1) {
    const ch = baseGrid.channels[i];
    if (ch === CHANNEL_COAT) {
      coatVoxelCount += 1;
      distinctColorSet.add(baseGrid.colors[i] >>> 0);
    } else if (ch === CHANNEL_DETAIL) {
      detailVoxelCount += 1;
      distinctColorSet.add(baseGrid.colors[i] >>> 0);
    }
  }

  let disposed = false;
  let currentLod = normalizeLodIndex(ctx?.lod ?? 0);

  const ownedScopeHandles = [];
  const ownedStandaloneDisposables = [];

  let coatMaterial = ctx?.sharedMaterials?.[SHARED_FAUNA_COAT_MATERIAL_KEY] || null;
  if (!coatMaterial) {
    const created = createFaunaMaterialDescriptor(SHARED_FAUNA_COAT_MATERIAL_KEY, false);
    if (scope && typeof scope.retain === 'function') {
      const h = scope.retain(created, { kind: 'material', sharedKey: SHARED_FAUNA_COAT_MATERIAL_KEY });
      ownedScopeHandles.push(h);
      coatMaterial = h.value || created;
    } else {
      coatMaterial = created;
      ownedStandaloneDisposables.push(created);
    }
  }

  let detailMaterial = ctx?.sharedMaterials?.[SHARED_FAUNA_DETAIL_MATERIAL_KEY] || null;
  if (!detailMaterial) {
    const created = createFaunaMaterialDescriptor(SHARED_FAUNA_DETAIL_MATERIAL_KEY, true);
    if (scope && typeof scope.retain === 'function') {
      const h = scope.retain(created, { kind: 'material', sharedKey: SHARED_FAUNA_DETAIL_MATERIAL_KEY });
      ownedScopeHandles.push(h);
      detailMaterial = h.value || created;
    } else {
      detailMaterial = created;
      ownedStandaloneDisposables.push(created);
    }
  }

  let activeLodGeoHandles = [];
  let activeLodStandaloneGeos = [];

  const rootGroup = {
    isObject3D: true,
    isGroup: true,
    type: 'Group',
    name: spec.id,
    assetId: spec.id,
    sizeTier: spec.sizeTier,
    rigCategory: spec.rigCategory,
    upAxis: '+Y',
    forwardAxis: '+Z',
    pivot: { x: 0, y: 0, z: 0 },
    position: { x: 0, y: 0, z: 0 },
    rotation: { x: 0, y: 0, z: 0 },
    scale: { x: 1, y: 1, z: 1 },
    children: [],
    bounds: { min: { x: 0, y: 0, z: 0 }, max: { x: 0, y: 0, z: 0 } },
    userData: {
      assetId: spec.id,
      sizeTier: spec.sizeTier,
      bodySizeM: spec.bodySizeM,
      habitatMedium: spec.habitatMedium,
      rigCategory: spec.rigCategory,
      lodLevel: currentLod,
      distinctColorCount: distinctColorSet.size,
      floatingVoxelCount: bfsCheck.floatingCount,
      usesSmoothPrimitives: false,
    },
    disposed: false,
    dispose() {
      this.disposed = true;
      this.children.length = 0;
    },
  };

  if (scope && typeof scope.retain === 'function') {
    ownedScopeHandles.push(
      scope.retain(rootGroup, {
        id: `${spec.id}_root_${uid}`,
        kind: 'mesh',
      })
    );
  } else {
    ownedStandaloneDisposables.push(rootGroup);
  }

  let currentStats = null;

  function releaseActiveLodGeos() {
    for (let i = 0; i < activeLodGeoHandles.length; i += 1) {
      activeLodGeoHandles[i].release();
    }
    activeLodGeoHandles = [];
    for (let i = 0; i < activeLodStandaloneGeos.length; i += 1) {
      activeLodStandaloneGeos[i].dispose();
    }
    activeLodStandaloneGeos = [];
    rootGroup.children.length = 0;
  }

  function rebuildLod(lodIdx) {
    if (disposed) {
      throw new Error(`Cannot rebuild LOD on disposed fauna handle "${spec.id}"`);
    }
    releaseActiveLodGeos();

    const step = normalizeLodStep(lodIdx);
    const lodGrid = downsampleFaunaGrid(baseGrid, step);

    const coatGeo = greedyMeshFaunaChannel(
      lodGrid,
      CHANNEL_COAT,
      `${spec.id}_coat_lod${lodIdx}_${uid}`
    );
    const detailGeo = greedyMeshFaunaChannel(
      lodGrid,
      CHANNEL_DETAIL,
      `${spec.id}_detail_lod${lodIdx}_${uid}`
    );

    if (scope && typeof scope.trackGeometry === 'function') {
      activeLodGeoHandles.push(
        scope.trackGeometry(coatGeo, {
          id: `${spec.id}_coat_geo_lod${lodIdx}_${uid}_${Math.random().toString(36).slice(2, 6)}`,
          estimatedGpuBytes: coatGeo.vertexCount * 36 + coatGeo.index.count * 4,
        }),
        scope.trackGeometry(detailGeo, {
          id: `${spec.id}_detail_geo_lod${lodIdx}_${uid}_${Math.random().toString(36).slice(2, 6)}`,
          estimatedGpuBytes: detailGeo.vertexCount * 36 + detailGeo.index.count * 4,
        })
      );
    } else {
      activeLodStandaloneGeos.push(coatGeo, detailGeo);
    }

    const meshes = [];
    if (coatGeo.vertexCount > 0) {
      meshes.push({
        isObject3D: true,
        isMesh: true,
        type: 'Mesh',
        name: `${spec.id}_coat_mesh`,
        layer: 'fauna_coat',
        sharedMaterialKey: SHARED_FAUNA_COAT_MATERIAL_KEY,
        geometry: coatGeo,
        material: coatMaterial,
        castShadow: true,
        receiveShadow: true,
      });
    }
    if (detailGeo.vertexCount > 0) {
      meshes.push({
        isObject3D: true,
        isMesh: true,
        type: 'Mesh',
        name: `${spec.id}_detail_mesh`,
        layer: 'fauna_anatomical_detail',
        sharedMaterialKey: SHARED_FAUNA_DETAIL_MATERIAL_KEY,
        geometry: detailGeo,
        material: detailMaterial,
        castShadow: true,
        receiveShadow: true,
      });
    }

    rootGroup.children.push(...meshes);
    rootGroup.userData.lodLevel = lodIdx;

    let bMinX = Infinity;
    let bMinY = Infinity;
    let bMinZ = Infinity;
    let bMaxX = -Infinity;
    let bMaxY = -Infinity;
    let bMaxZ = -Infinity;
    for (const m of meshes) {
      const bb = m.geometry.boundingBox;
      if (bb.min.x < bMinX) bMinX = bb.min.x;
      if (bb.min.y < bMinY) bMinY = bb.min.y;
      if (bb.min.z < bMinZ) bMinZ = bb.min.z;
      if (bb.max.x > bMaxX) bMaxX = bb.max.x;
      if (bb.max.y > bMaxY) bMaxY = bb.max.y;
      if (bb.max.z > bMaxZ) bMaxZ = bb.max.z;
    }

    const combinedBounds =
      meshes.length > 0
        ? {
            min: { x: bMinX, y: bMinY, z: bMinZ },
            max: { x: bMaxX, y: bMaxY, z: bMaxZ },
          }
        : {
            min: { x: 0, y: 0, z: 0 },
            max: { x: 0, y: 0, z: 0 },
          };

    rootGroup.bounds = combinedBounds;

    currentStats = Object.freeze({
      lodLevel: lodIdx,
      voxelSizeMeters: spec.voxelSizeMeters,
      effectiveVoxelSizeMeters: Math.round(spec.voxelSizeMeters * step * 10000) / 10000,
      solidVoxelCount: coatVoxelCount + detailVoxelCount,
      coatVoxelCount,
      detailVoxelCount,
      distinctColorCount: distinctColorSet.size,
      floatingVoxelCount: bfsCheck.floatingCount,
      steppedPrimitives: baseGrid.getSteppedPrimitives(),
      quadCount: coatGeo.quadCount + detailGeo.quadCount,
      vertexCount: coatGeo.vertexCount + detailGeo.vertexCount,
      triangleCount: coatGeo.triangleCount + detailGeo.triangleCount,
      drawCalls: meshes.length,
      bounds: combinedBounds,
    });

    rootGroup.userData.stats = currentStats;
    return currentStats;
  }

  rebuildLod(currentLod);

  return {
    assetId: spec.id,
    object3D: rootGroup,
    get lodLevel() {
      return currentLod;
    },
    get stats() {
      return currentStats;
    },
    setLod(nextLod) {
      const nextIdx = normalizeLodIndex(nextLod);
      currentLod = nextIdx;
      return rebuildLod(nextIdx);
    },
    isDisposed() {
      return disposed;
    },
    dispose() {
      if (disposed) return;
      disposed = true;
      releaseActiveLodGeos();
      for (let i = ownedScopeHandles.length - 1; i >= 0; i -= 1) {
        ownedScopeHandles[i].release();
      }
      ownedScopeHandles.length = 0;
      for (let i = ownedStandaloneDisposables.length - 1; i >= 0; i -= 1) {
        ownedStandaloneDisposables[i].dispose();
      }
      ownedStandaloneDisposables.length = 0;
      rootGroup.dispose();
    },
  };
}
