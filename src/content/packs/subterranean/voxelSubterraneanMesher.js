/**
 * @file src/content/packs/subterranean/voxelSubterraneanMesher.js
 * Isomorphic stepped micro-voxel volume builder and 6-face 2D greedy quad mesher
 * for Track C Subterranean Six Strata biome wonder assets (C1-03).
 *
 * Enforces:
 * - Zero top-level geometry or rendering allocations (100% lazy inside buildVisual).
 * - Zero smooth geometry primitives (100% stepped micro-voxel boxes & greedy quads).
 * - Grounded bottom-center pivot at y = 0 (bounds.min.y === 0).
 * - Dual shared material channels (rock + emissive) with LOD coarsening & clean disposal.
 */

import {
  deterministicRoll01,
  hashSeedString32,
  sampleDeterministicFbm2D,
} from '../../../registry/PolymorphicBaseClasses.js';

export const SUBTERRANEAN_VOXEL_SIZE_M = 0.22;

export const CHANNEL_EMPTY = 0;
export const CHANNEL_ROCK = 1;
export const CHANNEL_EMISSIVE = 2;

export const SHARED_ROCK_MATERIAL_KEY = 'voxel_subterranean_rock_shared';
export const SHARED_EMISSIVE_MATERIAL_KEY = 'voxel_subterranean_emissive_shared';

let _visualInstanceCounter = 1;

function clampInt(v, lo, hi) {
  const n = Math.trunc(v);
  return n < lo ? lo : n > hi ? hi : n;
}

function normalizeLodStep(lodInput) {
  if (lodInput === 'low' || lodInput === 2) return 3;
  if (lodInput === 'medium' || lodInput === 1) return 2;
  return 1;
}

function normalizeLodIndex(lodInput) {
  if (lodInput === 'low' || lodInput === 2) return 2;
  if (lodInput === 'medium' || lodInput === 1) return 1;
  return 0;
}

/**
 * Creates a stepped 3D micro-voxel volume anchored at local bottom-center (0, 0, 0).
 */
export function createSteppedVoxelGrid(nx, ny, nz, voxelSizeMeters = SUBTERRANEAN_VOXEL_SIZE_M) {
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

  function setVoxel(ix, iy, iz, colorHex, channel = CHANNEL_ROCK) {
    if (ix < 0 || ix >= sx || iy < 0 || iy >= sy || iz < 0 || iz >= sz) return;
    const idx = (iy * sz + iz) * sx + ix;
    channels[idx] = channel;
    colors[idx] = colorHex >>> 0;
  }

  function clearVoxel(ix, iy, iz) {
    if (ix < 0 || ix >= sx || iy < 0 || iy >= sy || iz < 0 || iz >= sz) return;
    const idx = (iy * sz + iz) * sx + ix;
    channels[idx] = CHANNEL_EMPTY;
    colors[idx] = 0;
  }

  function getChannel(ix, iy, iz) {
    if (ix < 0 || ix >= sx || iy < 0 || iy >= sy || iz < 0 || iz >= sz) return CHANNEL_EMPTY;
    return channels[(iy * sz + iz) * sx + ix];
  }

  /**
   * Fills an axis-aligned stepped micro-voxel box [x0..x1, y0..y1, z0..z1] inclusive
   * and increments the stepped primitive counter for budget tracking.
   */
  function fillSteppedBox(x0, y0, z0, x1, y1, z1, colorHex, channel = CHANNEL_ROCK) {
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

  /**
   * Carves an empty box region [x0..x1, y0..y1, z0..z1] inclusive while preserving y = 0 floor if needed.
   */
  function carveSteppedBox(x0, y0, z0, x1, y1, z1) {
    const ax0 = clampInt(Math.min(x0, x1), 0, sx - 1);
    const ax1 = clampInt(Math.max(x0, x1), 0, sx - 1);
    const ay0 = clampInt(Math.min(y0, y1), 0, sy - 1);
    const ay1 = clampInt(Math.max(y0, y1), 0, sy - 1);
    const az0 = clampInt(Math.min(z0, z1), 0, sz - 1);
    const az1 = clampInt(Math.max(z0, z1), 0, sz - 1);
    for (let iy = ay0; iy <= ay1; iy += 1) {
      for (let iz = az0; iz <= az1; iz += 1) {
        let rowIdx = (iy * sz + iz) * sx + ax0;
        for (let ix = ax0; ix <= ax1; ix += 1) {
          channels[rowIdx] = CHANNEL_EMPTY;
          colors[rowIdx] = 0;
          rowIdx += 1;
        }
      }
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
    clearVoxel,
    getChannel,
    fillSteppedBox,
    carveSteppedBox,
    getSteppedPrimitives() {
      return steppedPrimitives;
    },
  };
}

/**
 * Sculpts a continuous grounded subterranean terrace slab from y = 0 upward,
 * optionally carving a meandering underground river or molten magma rift channel.
 */
export function sculptKarstTerraceBase(grid, options = {}) {
  const {
    seed = 1,
    baseVoxels = 4,
    terraceAmplitudeVoxels = 5,
    terraceStepVoxels = 2,
    rockPalette = [0x58534e, 0x6b655e, 0x7a736b],
    topPalette = [0x4f772d, 0x5c8a28, 0x6a994e],
    channelMode = 'none', // 'none' | 'river' | 'lake' | 'lava'
    channelHalfWidth = 4,
    fluidLevelVoxel = 2,
    fluidPalette = [0x38bdf8, 0x22d3ee],
    fluidChannel = CHANNEL_EMISSIVE,
  } = options;

  const seedInt = hashSeedString32(String(seed));
  // Grounded bedrock plinth slab at y = 0..1 (counts as 1 stepped primitive)
  grid.fillSteppedBox(0, 0, 0, grid.nx - 1, 1, grid.nz - 1, rockPalette[0], CHANNEL_ROCK);

  // Quartered terrace blocks & heightfield modulation
  const bandStep = 3;
  for (let bz = 0; bz < grid.nz; bz += bandStep) {
    for (let bx = 0; bx < grid.nx; bx += bandStep) {
      const cx = bx + 1;
      const cz = bz + 1;
      const n = sampleDeterministicFbm2D(cx, cz, seedInt, 3, 0.065);
      const rawH = baseVoxels + Math.round(((n + 1) * 0.5) * terraceAmplitudeVoxels);
      const steppedH = Math.max(
        2,
        Math.round(rawH / Math.max(1, terraceStepVoxels)) * Math.max(1, terraceStepVoxels)
      );

      let spineX = Math.floor(grid.nx * 0.5 + Math.sin(cz * 0.14 + (seedInt & 15) * 0.2) * 4.2);
      const distRiver = Math.abs(cx - spineX);
      const radCenter = Math.max(Math.abs(cx - grid.nx * 0.5), Math.abs(cz - grid.nz * 0.5));

      let localTop = steppedH;
      let inFluid = false;
      if ((channelMode === 'river' || channelMode === 'lava') && distRiver <= channelHalfWidth) {
        localTop = Math.max(1, fluidLevelVoxel - 1);
        inFluid = true;
      } else if (channelMode === 'lake' && radCenter >= 7 && radCenter <= 16) {
        localTop = Math.max(1, fluidLevelVoxel - 1);
        inFluid = true;
      } else if (channelMode === 'lake' && radCenter < 7) {
        localTop = Math.max(baseVoxels + 2, steppedH + 1);
      }

      const xEnd = Math.min(grid.nx - 1, bx + bandStep - 1);
      const zEnd = Math.min(grid.nz - 1, bz + bandStep - 1);
      const rockHex = rockPalette[(bx + bz) % rockPalette.length];

      if (localTop >= 2) {
        for (let iy = 2; iy < localTop; iy += 1) {
          for (let iz = bz; iz <= zEnd; iz += 1) {
            for (let ix = bx; ix <= xEnd; ix += 1) {
              grid.setVoxel(ix, iy, iz, rockHex, CHANNEL_ROCK);
            }
          }
        }
      }

      if (inFluid) {
        const fluidHex = fluidPalette[(bx + bz) % fluidPalette.length];
        for (let iy = 1; iy <= fluidLevelVoxel; iy += 1) {
          for (let iz = bz; iz <= zEnd; iz += 1) {
            for (let ix = bx; ix <= xEnd; ix += 1) {
              grid.setVoxel(ix, iy, iz, fluidHex, fluidChannel);
            }
          }
        }
      } else {
        const topHex = topPalette[(bx * 3 + bz) % topPalette.length];
        for (let iz = bz; iz <= zEnd; iz += 1) {
          for (let ix = bx; ix <= xEnd; ix += 1) {
            grid.setVoxel(ix, localTop, iz, topHex, CHANNEL_ROCK);
          }
        }
      }
    }
  }
}

/**
 * Sculpts a stepped square/cruciform stalagmite rising upward from baseY.
 */
export function sculptSteppedStalagmite(grid, cx, baseY, cz, heightVoxels, baseHalfSpan, palette, tipEmissiveHex = null) {
  const tiers = Math.max(2, Math.min(5, baseHalfSpan + 1));
  const segH = Math.max(1, Math.floor(heightVoxels / tiers));
  let curY = baseY;
  for (let t = 0; t < tiers; t += 1) {
    const span = Math.max(0, baseHalfSpan - t);
    const nextY = t === tiers - 1 ? baseY + heightVoxels - 1 : curY + segH - 1;
    const hex = palette[t % palette.length];
    grid.fillSteppedBox(cx - span, curY, cz - span, cx + span, nextY, cz + span, hex, CHANNEL_ROCK);
    curY = nextY + 1;
  }
  if (tipEmissiveHex !== null) {
    grid.fillSteppedBox(cx, baseY + heightVoxels, cz, cx, baseY + heightVoxels + 1, cz, tipEmissiveHex, CHANNEL_EMISSIVE);
  }
}

/**
 * Sculpts a grounded karst arch or cavern rib with hanging stepped stalactites or glowworm threads
 * so zero voxels float disconnected from y = 0.
 */
export function sculptGroundedCavernArchWithStalactites(grid, options = {}) {
  const {
    zCenter = 4,
    zHalfThickness = 2,
    archTopY = 27,
    pillarWidth = 4,
    rockPalette = [0x57534e, 0x6b6661, 0x44403c],
    stalactiteCount = 5,
    curtainEmissiveHex = null,
    curtainDropVoxels = 7,
    seed = 7,
  } = options;

  const z0 = Math.max(0, zCenter - zHalfThickness);
  const z1 = Math.min(grid.nz - 1, zCenter + zHalfThickness);
  const topY = Math.min(grid.ny - 2, archTopY);

  // Left & right grounded buttress pillars from y = 1..topY
  grid.fillSteppedBox(1, 1, z0, 1 + pillarWidth, topY - 4, z1, rockPalette[0], CHANNEL_ROCK);
  grid.fillSteppedBox(grid.nx - 2 - pillarWidth, 1, z0, grid.nx - 2, topY - 4, z1, rockPalette[0], CHANNEL_ROCK);

  // Stepped corbel shoulders
  grid.fillSteppedBox(1, topY - 6, z0, 4 + pillarWidth, topY - 2, z1, rockPalette[1], CHANNEL_ROCK);
  grid.fillSteppedBox(grid.nx - 5 - pillarWidth, topY - 6, z0, grid.nx - 2, topY - 2, z1, rockPalette[1], CHANNEL_ROCK);

  // Top karst arch beam spanning across
  grid.fillSteppedBox(2, topY - 3, z0, grid.nx - 3, topY, z1, rockPalette[2 % rockPalette.length], CHANNEL_ROCK);

  // Hanging stepped stalactites anchored directly under the top arch beam
  const usableSpan = grid.nx - 10;
  for (let i = 0; i < stalactiteCount; i += 1) {
    const t = stalactiteCount <= 1 ? 0.5 : i / (stalactiteCount - 1);
    const sx = Math.round(5 + t * usableSpan);
    const drop = 3 + Math.round(deterministicRoll01(seed, i + 19) * 4);
    grid.fillSteppedBox(sx - 1, topY - 3 - Math.floor(drop * 0.5), zCenter - 1, sx + 1, topY - 3, zCenter + 1, rockPalette[1], CHANNEL_ROCK);
    grid.fillSteppedBox(sx, topY - 3 - drop, zCenter, sx, topY - 3 - Math.floor(drop * 0.5), zCenter, rockPalette[0], CHANNEL_ROCK);

    if (curtainEmissiveHex !== null) {
      const threadLen = Math.max(2, curtainDropVoxels - (i % 3));
      const yBottom = Math.max(4, topY - 3 - drop - threadLen);
      grid.fillSteppedBox(sx, yBottom, zCenter, sx, topY - 4 - drop, zCenter, curtainEmissiveHex, CHANNEL_EMISSIVE);
    }
  }
}

/**
 * Sculpts a stepped giant bioluminescent umbrella mushroom with grounded stipe,
 * glowing gill layer, and multi-stepped terraced cap.
 */
export function sculptSteppedGiantMushroom(grid, options = {}) {
  const {
    cx,
    cz,
    baseY = 3,
    stemHeight = 14,
    stemHalfW = 1,
    capHalfSpan = 6,
    stemHex = 0xd6d3c9,
    gillEmissiveHex = 0x3ef0b9,
    capPrimaryHex = 0x3b4d7a,
    capAccentHex = 0x6ee7b7,
  } = options;

  const topStemY = Math.min(grid.ny - 6, baseY + stemHeight);
  // Root buttress & main stepped stipe
  grid.fillSteppedBox(cx - stemHalfW - 1, baseY, cz - stemHalfW - 1, cx + stemHalfW + 1, baseY + 2, cz + stemHalfW + 1, stemHex, CHANNEL_ROCK);
  grid.fillSteppedBox(cx - stemHalfW, baseY + 2, cz - stemHalfW, cx + stemHalfW, topStemY, cz + stemHalfW, stemHex, CHANNEL_ROCK);

  // Bioluminescent gill underside plate
  grid.fillSteppedBox(
    cx - capHalfSpan + 1,
    topStemY,
    cz - capHalfSpan + 1,
    cx + capHalfSpan - 1,
    topStemY,
    cz + capHalfSpan - 1,
    gillEmissiveHex,
    CHANNEL_EMISSIVE
  );

  // Three stepped umbrella cap tiers + glowing spore spots
  grid.fillSteppedBox(
    cx - capHalfSpan,
    topStemY + 1,
    cz - capHalfSpan,
    cx + capHalfSpan,
    topStemY + 2,
    cz + capHalfSpan,
    capPrimaryHex,
    CHANNEL_ROCK
  );
  const midSpan = Math.max(2, capHalfSpan - 2);
  grid.fillSteppedBox(
    cx - midSpan,
    topStemY + 3,
    cz - midSpan,
    cx + midSpan,
    topStemY + 3,
    cz + midSpan,
    capPrimaryHex,
    CHANNEL_ROCK
  );
  const crownSpan = Math.max(1, capHalfSpan - 4);
  grid.fillSteppedBox(
    cx - crownSpan,
    topStemY + 4,
    cz - crownSpan,
    cx + crownSpan,
    topStemY + 4,
    cz + crownSpan,
    capAccentHex,
    CHANNEL_EMISSIVE
  );
}

/**
 * Sculpts an angular stepped prismatic crystal spire (100% stepped boxes) rising diagonally.
 */
export function sculptSteppedPrismaticCrystal(grid, options = {}) {
  const {
    baseX,
    baseY = 2,
    baseZ,
    segments = 6,
    segHeight = 3,
    leanX = 1,
    leanZ = 0,
    halfSpan = 2,
    outerIceHex = 0x93c5fd,
    coreEmissiveHex = 0x67e8f9,
  } = options;

  for (let s = 0; s < segments; s += 1) {
    const cx = baseX + Math.round(s * leanX * 0.65);
    const cz = baseZ + Math.round(s * leanZ * 0.65);
    const y0 = baseY + s * segHeight;
    const y1 = Math.min(grid.ny - 2, y0 + segHeight - 1);
    const span = s >= segments - 2 ? Math.max(0, halfSpan - 1) : halfSpan;
    if (s < segments - 1) {
      grid.fillSteppedBox(cx - span, y0, cz - span, cx + span, y1, cz + span, outerIceHex, CHANNEL_ROCK);
    }
    grid.fillSteppedBox(
      cx - Math.max(0, span - 1),
      y0,
      cz - Math.max(0, span - 1),
      cx + Math.max(0, span - 1),
      Math.min(grid.ny - 1, y1 + (s === segments - 1 ? 1 : 0)),
      cz + Math.max(0, span - 1),
      coreEmissiveHex,
      CHANNEL_EMISSIVE
    );
  }
}

/**
 * Sculpts a stepped volcanic hydrothermal vent chimney with glowing magma throat.
 */
export function sculptHydrothermalChimney(grid, options = {}) {
  const {
    cx,
    baseY = 2,
    cz,
    heightVoxels = 14,
    baseHalfW = 3,
    basaltHex = 0x292524,
    obsidianHex = 0x1c1917,
    sulfurRimHex = 0xd97706,
    magmaEmissiveHex = 0xff5a1f,
  } = options;

  const midH = Math.floor(heightVoxels * 0.55);
  const topY = Math.min(grid.ny - 2, baseY + heightVoxels);
  grid.fillSteppedBox(cx - baseHalfW, baseY, cz - baseHalfW, cx + baseHalfW, baseY + midH, cz + baseHalfW, basaltHex, CHANNEL_ROCK);
  const upperW = Math.max(2, baseHalfW - 1);
  grid.fillSteppedBox(cx - upperW, baseY + midH + 1, cz - upperW, cx + upperW, topY - 1, cz + upperW, obsidianHex, CHANNEL_ROCK);
  grid.fillSteppedBox(cx - upperW, topY, cz - upperW, cx + upperW, topY, cz + upperW, sulfurRimHex, CHANNEL_ROCK);
  // Glowing internal magma throat & vent crown
  grid.fillSteppedBox(cx - 1, baseY + 2, cz - 1, cx + 1, topY + 1, cz + 1, magmaEmissiveHex, CHANNEL_EMISSIVE);
}

/**
 * Downsamples a stepped voxel grid for LOD 1 / LOD 2 while strictly preserving y = 0 grounding.
 */
function downsampleVoxelGrid(grid, step) {
  if (step <= 1) return grid;
  const cnx = Math.max(4, Math.ceil(grid.nx / step));
  const cny = Math.max(4, Math.ceil(grid.ny / step));
  const cnz = Math.max(4, Math.ceil(grid.nz / step));
  const coarse = createSteppedVoxelGrid(cnx, cny, cnz, grid.voxelSizeMeters * step);

  for (let cy = 0; cy < cny; cy += 1) {
    const yStart = cy * step;
    const yEnd = Math.min(grid.ny, yStart + step);
    for (let cz = 0; cz < cnz; cz += 1) {
      const zStart = cz * step;
      const zEnd = Math.min(grid.nz, zStart + step);
      for (let cx = 0; cx < cnx; cx += 1) {
        const xStart = cx * step;
        const xEnd = Math.min(grid.nx, xStart + step);

        let rockCount = 0;
        let emissiveCount = 0;
        let rockColor = 0;
        let emissiveColor = 0;

        for (let iy = yStart; iy < yEnd; iy += 1) {
          for (let iz = zStart; iz < zEnd; iz += 1) {
            for (let ix = xStart; ix < xEnd; ix += 1) {
              const idx = grid.indexOf(ix, iy, iz);
              const ch = grid.channels[idx];
              if (ch === CHANNEL_EMISSIVE) {
                emissiveCount += 1;
                emissiveColor = grid.colors[idx];
              } else if (ch === CHANNEL_ROCK) {
                rockCount += 1;
                rockColor = grid.colors[idx];
              }
            }
          }
        }

        if (emissiveCount > 0 && cy > 0) {
          coarse.setVoxel(cx, cy, cz, emissiveColor, CHANNEL_EMISSIVE);
        } else if (rockCount > 0) {
          coarse.setVoxel(cx, cy, cz, rockColor, CHANNEL_ROCK);
        } else if (emissiveCount > 0) {
          coarse.setVoxel(cx, cy, cz, emissiveColor, CHANNEL_EMISSIVE);
        }
      }
    }
  }

  return coarse;
}

/**
 * Runs 6-face 2D greedy quad merging for a single channel of a stepped micro-voxel grid.
 * Returns BufferGeometry-compatible typed-array buffers and exact quad/vertex metrics.
 */
export function greedyMeshVoxelChannel(grid, targetChannel, geometryName) {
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

  // 6 axis-aligned face directions: [axis, sign, uAxis, vAxis, normal]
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
      let hasFaceInSlice = false;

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

          let neighborOccupied = false;
          if (
            nCoord[0] >= 0 &&
            nCoord[0] < nx &&
            nCoord[1] >= 0 &&
            nCoord[1] < ny &&
            nCoord[2] >= 0 &&
            nCoord[2] < nz
          ) {
            const nIdx = (nCoord[1] * nz + nCoord[2]) * nx + nCoord[0];
            // Cull internal co-material faces and rock faces completely buried behind emissive blocks
            neighborOccupied = channels[nIdx] !== CHANNEL_EMPTY && (channels[nIdx] === targetChannel || targetChannel === CHANNEL_ROCK);
          }

          if (!neighborOccupied) {
            mask[iv * dimU + iu] = (colors[idx] >>> 0) + 1;
            hasFaceInSlice = true;
          }
        }
      }

      if (!hasFaceInSlice) continue;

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
          outerHeight: while (iv + h < dimV) {
            const rowOffset = (iv + h) * dimU + iu;
            for (let k = 0; k < w; k += 1) {
              if (mask[rowOffset + k] !== val) break outerHeight;
            }
            h += 1;
          }

          for (let r = 0; r < h; r += 1) {
            const rowOffset = (iv + r) * dimU + iu;
            for (let k = 0; k < w; k += 1) {
              mask[rowOffset + k] = 0;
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
  const geometry = {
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

  return geometry;
}

function createScopedMaterialDescriptor(key, isEmissive, dominantHex) {
  let matDisposed = false;
  return {
    isMaterial: true,
    type: 'VoxelSharedMaterial',
    name: key,
    sharedMaterialKey: key,
    vertexColors: true,
    roughness: isEmissive ? 0.28 : 0.88,
    metalness: isEmissive ? 0.08 : 0.06,
    emissiveHex: isEmissive ? dominantHex : 0x000000,
    emissiveIntensity: isEmissive ? 0.92 : 0.0,
    get disposed() {
      return matDisposed;
    },
    dispose() {
      matDisposed = true;
    },
  };
}

/**
 * Builds the lazy 3D greedy micro-voxel visual handle for a subterranean wonder entry,
 * with full LOD switching (`0`/`'high'`, `1`/`'medium'`, `2`/`'low'`) and ResourceScope cleanup.
 */
export function buildSubterraneanWonderVisual(entrySpec, ctx = {}) {
  const scope = ctx && typeof ctx === 'object' ? ctx.scope || null : null;
  const variantSeed = Number(ctx?.variantSeed ?? 0);
  const uid = _visualInstanceCounter++;

  // Lazily sculpt base micro-voxel grid once inside buildVisual
  const baseGrid = createSteppedVoxelGrid(
    entrySpec.gridDims[0],
    entrySpec.gridDims[1],
    entrySpec.gridDims[2],
    SUBTERRANEAN_VOXEL_SIZE_M
  );
  entrySpec.sculptWonderVolume(baseGrid, variantSeed);

  let rockVoxelCount = 0;
  let emissiveVoxelCount = 0;
  for (let i = 0; i < baseGrid.channels.length; i += 1) {
    if (baseGrid.channels[i] === CHANNEL_ROCK) rockVoxelCount += 1;
    else if (baseGrid.channels[i] === CHANNEL_EMISSIVE) emissiveVoxelCount += 1;
  }

  let disposed = false;
  let currentLod = normalizeLodIndex(ctx?.lod ?? 0);

  // Resolve materials (external sharedMaterials take priority and are not owned/disposed by this handle)
  const externalRockMat = ctx?.sharedMaterials?.[SHARED_ROCK_MATERIAL_KEY] || null;
  const externalEmissiveMat = ctx?.sharedMaterials?.[SHARED_EMISSIVE_MATERIAL_KEY] || null;

  const ownedScopeHandles = [];
  const ownedStandaloneDisposables = [];

  let rockMaterial = externalRockMat;
  if (!rockMaterial) {
    const createdRockMat = createScopedMaterialDescriptor(SHARED_ROCK_MATERIAL_KEY, false, 0x000000);
    if (scope && typeof scope.retain === 'function') {
      const h = scope.retain(createdRockMat, {
        kind: 'material',
        sharedKey: SHARED_ROCK_MATERIAL_KEY,
      });
      ownedScopeHandles.push(h);
      rockMaterial = h.value || createdRockMat;
    } else {
      rockMaterial = createdRockMat;
      ownedStandaloneDisposables.push(createdRockMat);
    }
  }

  let emissiveMaterial = externalEmissiveMat;
  if (!emissiveMaterial) {
    const dominantGlow = entrySpec.lightingProfile?.magmaUpglowHex && entrySpec.lightingProfile?.mode === 'magma_upglow'
      ? entrySpec.lightingProfile.magmaUpglowHex
      : (entrySpec.lightingProfile?.bioColdPrimaryHex ?? 0x4fd1c5);
    const createdEmissiveMat = createScopedMaterialDescriptor(SHARED_EMISSIVE_MATERIAL_KEY, true, dominantGlow);
    if (scope && typeof scope.retain === 'function') {
      const h = scope.retain(createdEmissiveMat, {
        kind: 'material',
        sharedKey: SHARED_EMISSIVE_MATERIAL_KEY,
      });
      ownedScopeHandles.push(h);
      emissiveMaterial = h.value || createdEmissiveMat;
    } else {
      emissiveMaterial = createdEmissiveMat;
      ownedStandaloneDisposables.push(createdEmissiveMat);
    }
  }

  let activeLodGeometryHandles = [];
  let activeLodStandaloneGeometries = [];

  const rootGroup = {
    isObject3D: true,
    isGroup: true,
    type: 'Group',
    name: entrySpec.id,
    assetId: entrySpec.id,
    stratumIndex: entrySpec.stratumIndex,
    upAxis: '+Y',
    forwardAxis: '+Z',
    pivot: { x: 0, y: 0, z: 0 },
    position: { x: 0, y: 0, z: 0 },
    rotation: { x: 0, y: 0, z: 0 },
    scale: { x: 1, y: 1, z: 1 },
    children: [],
    bounds: { min: { x: 0, y: 0, z: 0 }, max: { x: 0, y: 0, z: 0 } },
    userData: {
      assetId: entrySpec.id,
      stratumIndex: entrySpec.stratumIndex,
      hasLavaRift: Boolean(entrySpec.terrainMorphology?.hasLavaRift),
      lodLevel: currentLod,
      lodLevelsSupported: [0, 1, 2],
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
        id: `${entrySpec.id}_root_${uid}`,
        kind: 'mesh',
      })
    );
  } else {
    ownedStandaloneDisposables.push(rootGroup);
  }

  let currentStats = null;

  function releaseActiveLodGeometries() {
    for (let i = 0; i < activeLodGeometryHandles.length; i += 1) {
      activeLodGeometryHandles[i].release();
    }
    activeLodGeometryHandles = [];
    for (let i = 0; i < activeLodStandaloneGeometries.length; i += 1) {
      activeLodStandaloneGeometries[i].dispose();
    }
    activeLodStandaloneGeometries = [];
    rootGroup.children.length = 0;
  }

  function rebuildLodMeshes(lodIdx) {
    if (disposed) {
      throw new Error(`Cannot rebuild LOD on disposed asset handle "${entrySpec.id}"`);
    }
    releaseActiveLodGeometries();

    const step = normalizeLodStep(lodIdx);
    const lodGrid = downsampleVoxelGrid(baseGrid, step);

    const rockGeo = greedyMeshVoxelChannel(
      lodGrid,
      CHANNEL_ROCK,
      `${entrySpec.id}_rock_lod${lodIdx}_${uid}`
    );
    const emissiveGeo = greedyMeshVoxelChannel(
      lodGrid,
      CHANNEL_EMISSIVE,
      `${entrySpec.id}_emissive_lod${lodIdx}_${uid}`
    );

    if (scope && typeof scope.trackGeometry === 'function') {
      activeLodGeometryHandles.push(
        scope.trackGeometry(rockGeo, {
          id: `${entrySpec.id}_rock_geo_lod${lodIdx}_${uid}_${Math.random().toString(36).slice(2, 6)}`,
          estimatedGpuBytes: rockGeo.vertexCount * 36 + rockGeo.index.count * 4,
        })
      );
      activeLodGeometryHandles.push(
        scope.trackGeometry(emissiveGeo, {
          id: `${entrySpec.id}_emissive_geo_lod${lodIdx}_${uid}_${Math.random().toString(36).slice(2, 6)}`,
          estimatedGpuBytes: emissiveGeo.vertexCount * 36 + emissiveGeo.index.count * 4,
        })
      );
    } else {
      activeLodStandaloneGeometries.push(rockGeo, emissiveGeo);
    }

    const meshes = [];
    if (rockGeo.vertexCount > 0) {
      meshes.push({
        isObject3D: true,
        isMesh: true,
        type: 'Mesh',
        name: `${entrySpec.id}_rock_mesh`,
        layer: 'rock_strata',
        sharedMaterialKey: SHARED_ROCK_MATERIAL_KEY,
        geometry: rockGeo,
        material: rockMaterial,
        castShadow: true,
        receiveShadow: true,
      });
    }
    if (emissiveGeo.vertexCount > 0) {
      meshes.push({
        isObject3D: true,
        isMesh: true,
        type: 'Mesh',
        name: `${entrySpec.id}_emissive_mesh`,
        layer: 'biolum_or_thermal_emissive',
        sharedMaterialKey: SHARED_EMISSIVE_MATERIAL_KEY,
        geometry: emissiveGeo,
        material: emissiveMaterial,
        castShadow: false,
        receiveShadow: false,
      });
    }

    rootGroup.children.push(...meshes);
    rootGroup.userData.lodLevel = lodIdx;

    // Compute exact combined bounds from greedy meshes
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
      voxelSizeMeters: SUBTERRANEAN_VOXEL_SIZE_M,
      effectiveVoxelSizeMeters: Math.round(SUBTERRANEAN_VOXEL_SIZE_M * step * 1000) / 1000,
      solidVoxelCount: rockVoxelCount + emissiveVoxelCount,
      rockVoxelCount,
      emissiveVoxelCount,
      steppedPrimitives: baseGrid.getSteppedPrimitives(),
      quadCount: rockGeo.quadCount + emissiveGeo.quadCount,
      vertexCount: rockGeo.vertexCount + emissiveGeo.vertexCount,
      triangleCount: rockGeo.triangleCount + emissiveGeo.triangleCount,
      drawCalls: meshes.length,
      bounds: combinedBounds,
    });

    rootGroup.userData.stats = currentStats;
    return currentStats;
  }

  rebuildLodMeshes(currentLod);

  return {
    assetId: entrySpec.id,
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
      return rebuildLodMeshes(nextIdx);
    },
    isDisposed() {
      return disposed;
    },
    dispose() {
      if (disposed) return;
      disposed = true;
      releaseActiveLodGeometries();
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

/**
 * Creates a deterministic world-painter wonder stamper (`stampWonderFn`) compatible
 * with `SubterraneanStratumBiomeBase.stampGeologicalWonder(painter, wx, wy, wz, variantSeed)`.
 */
export function createSubterraneanWonderStamper(entrySpec) {
  return function stampWonderFn(painter, wx = 0, wy = 0, wz = 0, variantSeed = 0) {
    if (!painter) return 0;
    const grid = createSteppedVoxelGrid(
      entrySpec.gridDims[0],
      entrySpec.gridDims[1],
      entrySpec.gridDims[2],
      SUBTERRANEAN_VOXEL_SIZE_M
    );
    entrySpec.sculptWonderVolume(grid, variantSeed);

    const v = grid.voxelSizeMeters;
    const ox = Number(wx) - (grid.nx * v) * 0.5;
    const oy = Number(wy);
    const oz = Number(wz) - (grid.nz * v) * 0.5;
    let stamped = 0;

    // Sample surface/emissive voxels into world painter
    for (let iy = 0; iy < grid.ny; iy += 2) {
      for (let iz = 0; iz < grid.nz; iz += 2) {
        for (let ix = 0; ix < grid.nx; ix += 2) {
          const idx = grid.indexOf(ix, iy, iz);
          const ch = grid.channels[idx];
          if (ch === CHANNEL_EMPTY) continue;
          const hex = grid.colors[idx];
          const px = Math.round((ox + ix * v) * 100) / 100;
          const py = Math.round((oy + iy * v) * 100) / 100;
          const pz = Math.round((oz + iz * v) * 100) / 100;
          if (typeof painter.setVoxel === 'function') {
            painter.setVoxel(px, py, pz, hex, {
              emissive: ch === CHANNEL_EMISSIVE,
              stratumIndex: entrySpec.stratumIndex,
              wonderId: entrySpec.id,
            });
            stamped += 1;
          } else if (typeof painter.put === 'function') {
            painter.put(px, py, pz, hex);
            stamped += 1;
          } else if (Array.isArray(painter)) {
            painter.push({ x: px, y: py, z: pz, hex, emissive: ch === CHANNEL_EMISSIVE });
            stamped += 1;
          }
        }
      }
    }
    return stamped;
  };
}
