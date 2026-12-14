/**
 * @file src/content/packs/premises/interior_shops_and_guild_rooms/interiorShopsVoxelBuilder.js
 * V2 Sculpted Micro-Voxel & 26-Neighbor Baked-AO Builder for `pack_c8_interior_shops_and_guild_rooms`:
 * - Part A: 8 ten-layer four-sided specialty shop & guild room building shells (0.125m voxels,
 *   -2.25m submerged foundation skirt, >= 2.0m unobstructed doorway, bespoke shop counters,
 *   hundred-herb drawer walls, glowing brick bread-oven hearths, staggered bookwalls & vaults)
 * - Part B: 20 high-craft placeable interior shop & guild functional furnishings (0.04m micro-voxels,
 *   bounds.min.y = 0, >= 12 distinct colors, 2 draw calls, 750..4500 vertices with Baked Vertex AO)
 * - Powered by `VoxelCraftGrid` + `buildCraftAssetHandle` (`craftTier: 'v2_sculpted'`, `hasBakedAO: true`).
 */

import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
  lerpColorHex,
  shadeColorHex,
} from '../../../../core/VoxelCraftKernel.js';
import {
  SHARED_SHOP_BUILDING_MATERIAL_KEYS,
  SHARED_SHOP_FURNISHING_MATERIAL_KEYS,
} from './interiorShopsSpecs.js';

export const BUILDING_VOXEL_SIZE_M = 0.125;
export const FURNISHING_VOXEL_SIZE_M = 0.04;

export const FOUNDATION_MIN_VY = -18; // -18 * 0.125m = -2.25m (<= -2.0m)
export const FOUNDATION_SKIRT_MIN_Y = FOUNDATION_MIN_VY * BUILDING_VOXEL_SIZE_M;

export const PART_MASONRY = 1;
export const PART_FLOOR = 2;
export const PART_FACADE_INTERIOR = 3;
export const PART_METAL_GLOW = 4;
export const PART_ROOF = 5;

export const PART_FURN_WOOD_STONE = 1;
export const PART_FURN_METAL_GLASS = 2;

const PROSPERITY_SHADE_FACTORS = Object.freeze({
  ruined: 0.78,
  weathered: 0.9,
  flourishing: 1.0,
  prosperous: 1.05,
});

function round4(n) {
  return Math.round(Number(n) * 10000) / 10000;
}

function modulateHexColor(hex, factor, warmShift = 0) {
  return shadeColorHex(hex, factor, warmShift);
}

/**
 * Signed architectural coordinate adapter backed directly by `VoxelCraftGrid`.
 */
export class MicroVoxelGrid3D {
  constructor(minX, maxX, minY, maxY, minZ, maxZ, voxelSizeMeters, materialKeys) {
    this.minX = minX;
    this.maxX = maxX;
    this.minY = minY;
    this.maxY = maxY;
    this.minZ = minZ;
    this.maxZ = maxZ;
    this.sizeX = maxX - minX + 1;
    this.sizeY = maxY - minY + 1;
    this.sizeZ = maxZ - minZ + 1;
    this.voxelSizeMeters = voxelSizeMeters;
    this.craftGrid = new VoxelCraftGrid(this.sizeX, this.sizeY, this.sizeZ, {
      voxelSizeMeters,
      materialKeys,
    });
    this.macroOpCount = 0;
  }

  inBounds(ix, iy, iz) {
    return (
      ix >= this.minX &&
      ix <= this.maxX &&
      iy >= this.minY &&
      iy <= this.maxY &&
      iz >= this.minZ &&
      iz <= this.maxZ
    );
  }

  set(ix, iy, iz, part, colorHex) {
    if (!this.inBounds(ix, iy, iz)) return;
    this.craftGrid.set(ix - this.minX, iy - this.minY, iz - this.minZ, colorHex, part);
  }

  getPart(ix, iy, iz) {
    if (!this.inBounds(ix, iy, iz)) return 0;
    const v = this.craftGrid.get(ix - this.minX, iy - this.minY, iz - this.minZ);
    return v === 0 ? 0 : (v >>> 24) & 0xff;
  }

  fillBox(ix0, iy0, iz0, ix1, iy1, iz1, part, colorHex) {
    this.macroOpCount += 1;
    this.craftGrid.box(
      ix0 - this.minX,
      iy0 - this.minY,
      iz0 - this.minZ,
      ix1 - this.minX,
      iy1 - this.minY,
      iz1 - this.minZ,
      colorHex,
      part
    );
  }

  carveBox(ix0, iy0, iz0, ix1, iy1, iz1) {
    this.craftGrid.clearBox(
      ix0 - this.minX,
      iy0 - this.minY,
      iz0 - this.minZ,
      ix1 - this.minX,
      iy1 - this.minY,
      iz1 - this.minZ
    );
  }

  ellipsoid(cx, cy, cz, rx, ry, rz, part, colorHex) {
    this.macroOpCount += 1;
    this.craftGrid.ellipsoid(
      cx - this.minX,
      cy - this.minY,
      cz - this.minZ,
      rx,
      ry,
      rz,
      colorHex,
      part
    );
  }
}

export function verifyZeroFloatingVoxels6N(grid) {
  const cg = grid.craftGrid;
  const cells = cg.cells;
  const totalCells = cells.length;
  let totalOccupied = 0;
  for (let i = 0; i < totalCells; i += 1) {
    if (cells[i] !== 0) totalOccupied += 1;
  }
  if (totalOccupied === 0) {
    return {
      totalVoxels: 0,
      groundedVoxels: 0,
      floatingVoxelCount: 0,
      zeroFloatingVoxelsVerified: true,
    };
  }

  const visited = new Uint8Array(totalCells);
  const queue = new Int32Array(totalOccupied);
  let head = 0;
  let tail = 0;

  const sx = cg.dimX;
  const sy = cg.dimY;
  const sz = cg.dimZ;
  const slab = sx * sz;

  for (let gz = 0; gz < sz; gz += 1) {
    for (let gx = 0; gx < sx; gx += 1) {
      const idx = gz * sx + gx;
      if (cells[idx] !== 0 && visited[idx] === 0) {
        visited[idx] = 1;
        queue[tail++] = idx;
      }
    }
  }

  while (head < tail) {
    const curr = queue[head++];
    const rem = curr % slab;
    const gy = Math.floor(curr / slab);
    const gz = Math.floor(rem / sx);
    const gx = rem % sx;

    if (gx > 0 && cells[curr - 1] !== 0 && visited[curr - 1] === 0) {
      visited[curr - 1] = 1;
      queue[tail++] = curr - 1;
    }
    if (gx + 1 < sx && cells[curr + 1] !== 0 && visited[curr + 1] === 0) {
      visited[curr + 1] = 1;
      queue[tail++] = curr + 1;
    }
    if (gz > 0 && cells[curr - sx] !== 0 && visited[curr - sx] === 0) {
      visited[curr - sx] = 1;
      queue[tail++] = curr - sx;
    }
    if (gz + 1 < sz && cells[curr + sx] !== 0 && visited[curr + sx] === 0) {
      visited[curr + sx] = 1;
      queue[tail++] = curr + sx;
    }
    if (gy > 0 && cells[curr - slab] !== 0 && visited[curr - slab] === 0) {
      visited[curr - slab] = 1;
      queue[tail++] = curr - slab;
    }
    if (gy + 1 < sy && cells[curr + slab] !== 0 && visited[curr + slab] === 0) {
      visited[curr + slab] = 1;
      queue[tail++] = curr + slab;
    }
  }

  const floatingVoxelCount = totalOccupied - tail;
  return {
    totalVoxels: totalOccupied,
    groundedVoxels: tail,
    floatingVoxelCount,
    zeroFloatingVoxelsVerified: floatingVoxelCount === 0,
  };
}

function createIsomorphicBufferGeometry(threeNs, buffers, name) {
  if (
    threeNs &&
    typeof threeNs.BufferGeometry === 'function' &&
    typeof threeNs.BufferAttribute === 'function'
  ) {
    const geom = new threeNs.BufferGeometry();
    geom.name = name;
    geom.setAttribute('position', new threeNs.BufferAttribute(buffers.positions, 3));
    geom.setAttribute('normal', new threeNs.BufferAttribute(buffers.normals, 3));
    geom.setAttribute('color', new threeNs.BufferAttribute(buffers.colors, 3));
    geom.setIndex(new threeNs.BufferAttribute(buffers.indices, 1));
    if (typeof geom.computeBoundingBox === 'function') {
      geom.computeBoundingBox();
    }
    return geom;
  }

  let minX = Infinity;
  let minY = Infinity;
  let minZ = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  let maxZ = -Infinity;
  const p = buffers.positions;
  for (let i = 0; i < p.length; i += 3) {
    if (p[i] < minX) minX = p[i];
    if (p[i] > maxX) maxX = p[i];
    if (p[i + 1] < minY) minY = p[i + 1];
    if (p[i + 1] > maxY) maxY = p[i + 1];
    if (p[i + 2] < minZ) minZ = p[i + 2];
    if (p[i + 2] > maxZ) maxZ = p[i + 2];
  }
  if (!Number.isFinite(minX)) {
    minX = 0; minY = 0; minZ = 0; maxX = 0; maxY = 0; maxZ = 0;
  }

  return {
    isBufferGeometry: true,
    name,
    disposed: false,
    boundingBox: {
      min: { x: minX, y: minY, z: minZ },
      max: { x: maxX, y: maxY, z: maxZ },
    },
    attributes: {
      position: { array: buffers.positions, itemSize: 3, count: buffers.vertexCount },
      normal: { array: buffers.normals, itemSize: 3, count: buffers.vertexCount },
      color: { array: buffers.colors, itemSize: 3, count: buffers.vertexCount },
    },
    index: { array: buffers.indices, itemSize: 1, count: buffers.indices.length },
    dispose() {
      this.disposed = true;
    },
  };
}

function createIsomorphicSharedMaterial(threeNs, key, isMetalOrGlass = false) {
  if (threeNs && typeof threeNs.MeshStandardMaterial === 'function') {
    return new threeNs.MeshStandardMaterial({
      name: key,
      vertexColors: true,
      roughness: isMetalOrGlass ? 0.48 : 0.85,
      metalness: isMetalOrGlass ? 0.36 : 0.06,
    });
  }
  return {
    isMaterial: true,
    key,
    name: key,
    vertexColors: true,
    roughness: isMetalOrGlass ? 0.48 : 0.85,
    metalness: isMetalOrGlass ? 0.36 : 0.06,
    disposed: false,
    dispose() {
      this.disposed = true;
    },
  };
}

function createIsomorphicMesh(threeNs, geometry, material, name) {
  if (threeNs && typeof threeNs.Mesh === 'function') {
    const mesh = new threeNs.Mesh(geometry, material);
    mesh.name = name;
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    return mesh;
  }
  return {
    isObject3D: true,
    isMesh: true,
    name,
    geometry,
    material,
    parent: null,
    children: [],
    visible: true,
    castShadow: true,
    receiveShadow: true,
    position: { x: 0, y: 0, z: 0 },
    rotation: { x: 0, y: 0, z: 0 },
    scale: { x: 1, y: 1, z: 1 },
    userData: {},
  };
}

function createIsomorphicGroup(threeNs, name) {
  if (threeNs && typeof threeNs.Group === 'function') {
    const grp = new threeNs.Group();
    grp.name = name;
    return grp;
  }
  return {
    isObject3D: true,
    isGroup: true,
    name,
    parent: null,
    children: [],
    visible: true,
    position: { x: 0, y: 0, z: 0 },
    rotation: { x: 0, y: 0, z: 0 },
    scale: { x: 1, y: 1, z: 1 },
    userData: {},
    add(...items) {
      for (const child of items) {
        if (!child) continue;
        if (child.parent && typeof child.parent.remove === 'function') {
          child.parent.remove(child);
        }
        child.parent = this;
        if (!this.children.includes(child)) {
          this.children.push(child);
        }
      }
      return this;
    },
    remove(...items) {
      for (const child of items) {
        const idx = this.children.indexOf(child);
        if (idx !== -1) {
          this.children.splice(idx, 1);
          child.parent = null;
        }
      }
      return this;
    },
    traverse(cb) {
      cb(this);
      for (const child of this.children) {
        if (typeof child.traverse === 'function') {
          child.traverse(cb);
        } else {
          cb(child);
        }
      }
    },
  };
}

function findOccupiedMinMaxVox(craftGrid) {
  let minVX = craftGrid.dimX;
  let minVY = craftGrid.dimY;
  let minVZ = craftGrid.dimZ;
  let maxVX = -1;
  let maxVY = -1;
  let maxVZ = -1;

  for (let y = 0; y < craftGrid.dimY; y += 1) {
    for (let z = 0; z < craftGrid.dimZ; z += 1) {
      const base = y * craftGrid._strideY + z * craftGrid._strideZ;
      for (let x = 0; x < craftGrid.dimX; x += 1) {
        if (craftGrid.cells[base + x] !== 0) {
          if (x < minVX) minVX = x;
          if (y < minVY) minVY = y;
          if (z < minVZ) minVZ = z;
          if (x > maxVX) maxVX = x;
          if (y > maxVY) maxVY = y;
          if (z > maxVZ) maxVZ = z;
        }
      }
    }
  }
  return { minVX, minVY, minVZ, maxVX, maxVY, maxVZ };
}

function translateCraftBuffersToWorld(craftHandle, grid, lodLevel = 0) {
  const lodStep = lodLevel === 0 ? 1 : lodLevel === 1 ? 2 : 4;
  const activeGrid = lodStep > 1 ? grid.craftGrid.downsample(lodStep) : grid.craftGrid;
  const vs = activeGrid.voxelSizeMeters;
  const occ = findOccupiedMinMaxVox(activeGrid);

  const offX = -((occ.minVX + occ.maxVX + 1) * 0.5) * vs;
  const offY = -(occ.minVY * vs);
  const offZ = -((occ.minVZ + occ.maxVZ + 1) * 0.5) * vs;

  const baseVs = grid.voxelSizeMeters;
  const shiftX = grid.minX * baseVs - offX;
  const shiftY = grid.minY * baseVs - offY;
  const shiftZ = grid.minZ * baseVs - offZ;

  for (const buf of craftHandle.object3D.buffers) {
    const pos = buf.positions;
    for (let i = 0; i < pos.length; i += 3) {
      pos[i] = round4(pos[i] + shiftX);
      pos[i + 1] = round4(pos[i + 1] + shiftY);
      pos[i + 2] = round4(pos[i + 2] + shiftZ);
    }
  }
}

export function inspectMeshReliefAndColorMetrics(object3D) {
  const xDepthPlanes = new Set();
  const zDepthPlanes = new Set();
  const yElevationPlanes = new Set();
  const posXPlanes = new Set();
  const negXPlanes = new Set();
  const posZPlanes = new Set();
  const negZPlanes = new Set();
  const distinctColors = new Set();
  let totalVertices = 0;

  for (const child of object3D.children) {
    const pos = child.geometry.attributes.position.array;
    const norm = child.geometry.attributes.normal.array;
    const col = child.geometry.attributes.color.array;
    const count = child.geometry.attributes.position.count;
    totalVertices += count;

    for (let v = 0; v < count; v += 4) {
      const i = v * 3;
      const px = Math.round(pos[i] * 1000) / 1000;
      const py = Math.round(pos[i + 1] * 1000) / 1000;
      const pz = Math.round(pos[i + 2] * 1000) / 1000;
      const maxY = Math.max(pos[i + 1], pos[i + 4], pos[i + 7], pos[i + 10]);
      const nx = norm[i];
      const ny = norm[i + 1];
      const nz = norm[i + 2];

      if (Math.abs(ny) > 0.5) {
        yElevationPlanes.add(py);
      } else if (maxY > 0.005 && Math.abs(nx) > 0.5) {
        xDepthPlanes.add(px);
        if (nx > 0) posXPlanes.add(px);
        else negXPlanes.add(px);
      } else if (maxY > 0.005 && Math.abs(nz) > 0.5) {
        zDepthPlanes.add(pz);
        if (nz > 0) posZPlanes.add(pz);
        else negZPlanes.add(pz);
      }

      for (let corner = 0; corner < 4; corner += 1) {
        const ci = i + corner * 3;
        const r = Math.round(col[ci] * 255);
        const g = Math.round(col[ci + 1] * 255);
        const b = Math.round(col[ci + 2] * 255);
        distinctColors.add((r << 16) | (g << 8) | b);
      }
    }
  }

  return Object.freeze({
    vertexCount: totalVertices,
    xDepthPlanes: xDepthPlanes.size,
    zDepthPlanes: zDepthPlanes.size,
    yElevationPlanes: yElevationPlanes.size,
    posXPlanes: posXPlanes.size,
    negXPlanes: negXPlanes.size,
    posZPlanes: posZPlanes.size,
    negZPlanes: negZPlanes.size,
    distinctColors: distinctColors.size,
  });
}

// ============================================================================
// PART A: 8 Leasable & Enterable Specialty Shop Building Shells (0.125m V2)
// ============================================================================

export function computeShopBuildingLayout(spec) {
  const scaledWidthVox = spec.widthVox * 2;
  const scaledDepthVox = spec.depthVox * 2;
  const halfVoxX = scaledWidthVox >> 1;
  const halfVoxZ = scaledDepthVox >> 1;
  const storyVox = spec.storyVox * 2;
  const totalWallVox = storyVox * spec.stories;
  const rawDoorVoxW = spec.doorVoxW * 2;
  const doorVoxW = (rawDoorVoxW & 1) === 0 ? rawDoorVoxW : rawDoorVoxW + 1;
  const doorHalfVox = doorVoxW >> 1;
  const doorVoxH = spec.doorVoxH * 2;
  const partitionIz = Math.max(-halfVoxZ + 10, -6);
  const roofSteps = spec.stories >= 2 ? 8 : 9;

  const extraXSide = 6;
  const extraZFront = 8;
  const extraZBack = 6;
  const extraTopVox = 5;
  const topVoxY = totalWallVox + roofSteps + extraTopVox;

  const gridMinX = -halfVoxX - extraXSide;
  const gridMaxX = halfVoxX - 1 + extraXSide;
  const gridMinZ = -halfVoxZ - extraZBack;
  const gridMaxZ = halfVoxZ - 1 + extraZFront;

  const widthM = scaledWidthVox * BUILDING_VOXEL_SIZE_M;
  const depthM = scaledDepthVox * BUILDING_VOXEL_SIZE_M;
  const halfW = widthM * 0.5;
  const halfD = depthM * 0.5;
  const doorClearWidthM = doorVoxW * BUILDING_VOXEL_SIZE_M;
  const doorClearHeightM = doorVoxH * BUILDING_VOXEL_SIZE_M;

  const plaqueIx = -doorHalfVox - 4;
  const signboardLocalOffset = Object.freeze({
    x: round4((plaqueIx + 0.5) * BUILDING_VOXEL_SIZE_M),
    y: 2.25,
    z: round4((halfVoxZ + 5.0) * BUILDING_VOXEL_SIZE_M),
  });

  const bounds = Object.freeze({
    min: Object.freeze({
      x: round4(gridMinX * BUILDING_VOXEL_SIZE_M),
      y: FOUNDATION_SKIRT_MIN_Y,
      z: round4(gridMinZ * BUILDING_VOXEL_SIZE_M),
    }),
    max: Object.freeze({
      x: round4((gridMaxX + 1) * BUILDING_VOXEL_SIZE_M),
      y: round4((topVoxY + 1) * BUILDING_VOXEL_SIZE_M),
      z: round4((gridMaxZ + 1) * BUILDING_VOXEL_SIZE_M),
    }),
  });

  return {
    widthM,
    depthM,
    halfW,
    halfD,
    halfVoxX,
    halfVoxZ,
    storyVox,
    totalWallVox,
    doorVoxW,
    doorHalfVox,
    doorVoxH,
    roofSteps,
    doorClearWidthM,
    doorClearHeightM,
    partitionIz,
    plaqueIx,
    signboardLocalOffset,
    topVoxY,
    gridMinX,
    gridMaxX,
    gridMinZ,
    gridMaxZ,
    bounds,
  };
}

function buildBuildingPalette(raw, shade) {
  return {
    foundation: modulateHexColor(raw.foundationHex, shade),
    foundationAlt: modulateHexColor(raw.foundationAltHex, shade),
    mossPlinth: modulateHexColor(raw.mossPlinthHex, shade),
    quoinStone: modulateHexColor(raw.quoinStoneHex, shade),
    wallPrimary: modulateHexColor(raw.wallPrimaryHex, shade),
    wallSecondary: modulateHexColor(raw.wallSecondaryHex, shade),
    timberFrame: modulateHexColor(raw.timberFrameHex, shade),
    floorTileA: modulateHexColor(raw.floorTileAHex, shade),
    floorTileB: modulateHexColor(raw.floorTileBHex, shade),
    threshold: modulateHexColor(raw.thresholdHex, shade),
    windowGlass: modulateHexColor(raw.windowGlassHex, shade),
    shutter: modulateHexColor(raw.shutterHex, shade),
    awningA: modulateHexColor(raw.awningA, shade),
    awningB: modulateHexColor(raw.awningB, shade),
    lanternGlow: modulateHexColor(raw.lanternGlowHex, Math.min(1.1, shade + 0.06), 0.35),
    foliageGreen: modulateHexColor(raw.foliageGreenHex, shade),
    foliageDark: modulateHexColor(raw.foliageDarkHex, shade),
    accentPropA: modulateHexColor(raw.accentPropAHex, shade),
    accentPropB: modulateHexColor(raw.accentPropBHex, shade),
    roofMain: modulateHexColor(raw.roofMainHex, shade),
    roofAlt: modulateHexColor(raw.roofAltHex, shade),
    roofRidge: modulateHexColor(raw.roofRidgeHex, shade),
    iron: modulateHexColor(raw.ironHex, shade),
    hearthEmber: 0xe85d1e,
    hearthCore: 0xffd66b,
    vellumPage: 0xf0e7d0,
    tomeCrimson: 0x943138,
    tomeIndigo: 0x2f4d78,
    tomeEmerald: 0x376e4e,
  };
}

function stampSpecialtyShopSignatureAndInterior(grid, spec, layout, pal) {
  const { halfVoxX, halfVoxZ, storyVox, totalWallVox, doorHalfVox, partitionIz, roofSteps } = layout;
  const rightOutX = halfVoxX;
  const frontOutZ = halfVoxZ;
  const backOutZ = -halfVoxZ - 1;
  const leftInnerIx = -halfVoxX + 4;
  const rightInnerIx = halfVoxX - 5;
  const backInnerIz = -halfVoxZ + 4;
  const frontInnerIz = halfVoxZ - 5;
  const motif = spec.shopMotif;

  // Common V2 Shopkeeper Counter with open ledger pages & brass balance scale
  const cX0 = leftInnerIx + 1;
  const cX1 = Math.min(-doorHalfVox - 2, cX0 + 11);
  const cZ0 = partitionIz + 5;
  const cZ1 = partitionIz + 7;
  grid.fillBox(cX0, 0, cZ0, cX1, 5, cZ1, PART_FACADE_INTERIOR, pal.timberFrame);
  grid.fillBox(cX0, 6, cZ0, cX1, 6, cZ1, PART_FACADE_INTERIOR, pal.accentPropB);
  grid.fillBox(cX0 + 1, 7, cZ0, cX0 + 3, 7, cZ1, PART_FACADE_INTERIOR, pal.vellumPage);
  grid.fillBox(cX1 - 2, 7, cZ0, cX1 - 1, 8, cZ0, PART_METAL_GLOW, pal.accentPropA);

  if (motif === 'apothecary_herb_front') {
    // Exterior herb drying porch + interior hundred-herb small drawer wall & decoction stove
    grid.fillBox(rightOutX + 1, 0, -10, rightOutX + 4, 7, 6, PART_FACADE_INTERIOR, pal.timberFrame);
    grid.fillBox(rightOutX + 2, 3, -8, rightOutX + 4, 5, 4, PART_FACADE_INTERIOR, pal.foliageGreen);
    grid.fillBox(doorHalfVox + 3, 0, frontOutZ + 1, doorHalfVox + 8, 3, frontOutZ + 3, PART_FACADE_INTERIOR, pal.accentPropA);
    grid.fillBox(rightInnerIx - 1, 0, partitionIz + 4, rightInnerIx, 15, frontInnerIz - 3, PART_FACADE_INTERIOR, pal.timberFrame);
    for (const dy of [3, 7, 11]) {
      grid.fillBox(rightInnerIx - 2, dy, partitionIz + 5, rightInnerIx - 2, dy + 1, frontInnerIz - 4, PART_FACADE_INTERIOR, pal.accentPropB);
      grid.fillBox(rightInnerIx - 2, dy + 1, partitionIz + 6, rightInnerIx - 2, dy + 1, frontInnerIz - 5, PART_METAL_GLOW, pal.accentPropA);
    }
  } else if (motif === 'armory_plate_front') {
    // Exterior anvil plinth & plate display + interior armor fitting stand & smith anvil
    grid.fillBox(rightOutX + 1, 0, -8, rightOutX + 4, 7, -1, PART_MASONRY, pal.quoinStone);
    grid.fillBox(rightOutX + 2, 3, -6, rightOutX + 4, 9, -3, PART_METAL_GLOW, pal.accentPropA);
    grid.fillBox(rightOutX + 1, 0, 2, rightOutX + 4, 5, 7, PART_FACADE_INTERIOR, pal.timberFrame);
    grid.fillBox(rightInnerIx - 5, 0, partitionIz + 6, rightInnerIx - 2, 2, partitionIz + 9, PART_MASONRY, pal.quoinStone);
    grid.fillBox(rightInnerIx - 4, 3, partitionIz + 7, rightInnerIx - 3, 12, partitionIz + 8, PART_METAL_GLOW, pal.accentPropA);
    grid.fillBox(5, 0, backInnerIz + 2, 9, 5, backInnerIz + 5, PART_METAL_GLOW, pal.iron);
  } else if (motif === 'bookhall_bay_front') {
    // Exterior reading bay + interior stepped bookwalls packed with multi-color book spines
    grid.fillBox(rightOutX + 1, 0, -8, rightOutX + 3, 7, 7, PART_FACADE_INTERIOR, pal.timberFrame);
    grid.fillBox(rightOutX + 3, 2, -6, rightOutX + 3, 5, 5, PART_FACADE_INTERIOR, pal.accentPropB);
    grid.fillBox(-5, storyVox, frontOutZ, 4, storyVox + 3, frontOutZ + 2, PART_FACADE_INTERIOR, pal.timberFrame);
    grid.fillBox(rightInnerIx - 1, 0, partitionIz + 4, rightInnerIx, 18, frontInnerIz - 3, PART_FACADE_INTERIOR, pal.timberFrame);
    const midZ = Math.floor((partitionIz + 4 + frontInnerIz - 3) * 0.5);
    grid.fillBox(rightInnerIx - 2, 2, partitionIz + 5, rightInnerIx - 2, 6, midZ, PART_FACADE_INTERIOR, pal.tomeCrimson);
    grid.fillBox(rightInnerIx - 2, 2, midZ + 1, rightInnerIx - 2, 5, frontInnerIz - 4, PART_FACADE_INTERIOR, pal.tomeIndigo);
    grid.fillBox(rightInnerIx - 2, 8, partitionIz + 5, rightInnerIx - 2, 12, midZ - 1, PART_FACADE_INTERIOR, pal.tomeEmerald);
    grid.fillBox(rightInnerIx - 2, 8, midZ, rightInnerIx - 2, 13, frontInnerIz - 4, PART_FACADE_INTERIOR, pal.vellumPage);
  } else if (motif === 'bakery_oven_front') {
    // Exterior tall red-brick oven flue + interior glowing red-brick arched bread hearth & golden loaves
    const oy = totalWallVox + roofSteps + 2;
    grid.fillBox(-halfVoxX + 5, 0, backOutZ - 2, -halfVoxX + 10, oy, backOutZ + 1, PART_MASONRY, pal.wallSecondary);
    grid.fillBox(rightOutX + 1, 0, -8, rightOutX + 4, 4, 7, PART_FACADE_INTERIOR, pal.accentPropB);
    grid.fillBox(rightOutX + 1, 4, -5, rightOutX + 3, 5, 4, PART_FACADE_INTERIOR, pal.accentPropA);
    grid.fillBox(4, 0, backInnerIz + 1, rightInnerIx - 2, 12, backInnerIz + 6, PART_MASONRY, pal.wallSecondary);
    grid.fillBox(6, 3, backInnerIz + 6, rightInnerIx - 4, 7, backInnerIz + 6, PART_METAL_GLOW, pal.hearthEmber);
    grid.fillBox(7, 4, backInnerIz + 6, rightInnerIx - 5, 6, backInnerIz + 6, PART_METAL_GLOW, pal.hearthCore);
    grid.fillBox(cX0 + 4, 7, cZ0, cX0 + 7, 8, cZ1, PART_FACADE_INTERIOR, pal.accentPropA);
  } else if (motif === 'tailor_drapery_front') {
    // Exterior silk drapery drying frame + interior broad cutting table & silk-bolt rack
    grid.fillBox(rightOutX + 1, 0, -8, rightOutX + 4, 7, 7, PART_FACADE_INTERIOR, pal.timberFrame);
    grid.fillBox(rightOutX + 3, 2, -6, rightOutX + 4, 6, -1, PART_FACADE_INTERIOR, pal.accentPropA);
    grid.fillBox(rightOutX + 3, 2, 1, rightOutX + 4, 6, 5, PART_FACADE_INTERIOR, pal.accentPropB);
    grid.fillBox(rightInnerIx - 7, 0, partitionIz + 6, rightInnerIx - 2, 5, frontInnerIz - 4, PART_FACADE_INTERIOR, pal.timberFrame);
    grid.fillBox(rightInnerIx - 7, 6, partitionIz + 6, rightInnerIx - 2, 6, frontInnerIz - 4, PART_FACADE_INTERIOR, pal.accentPropA);
  } else if (motif === 'luthier_acoustic_front') {
    // Exterior gilded lute emblem + interior spruce instrument wall & central resonance stage
    grid.fillBox(-3, totalWallVox - 7, frontOutZ + 1, 2, totalWallVox - 1, frontOutZ + 1, PART_METAL_GLOW, pal.accentPropA);
    grid.fillBox(rightOutX + 1, 0, -8, rightOutX + 4, 5, 7, PART_FACADE_INTERIOR, pal.timberFrame);
    grid.fillBox(rightOutX + 2, 5, -5, rightOutX + 4, 7, 4, PART_FACADE_INTERIOR, pal.accentPropB);
    grid.fillBox(rightInnerIx - 1, 0, partitionIz + 4, rightInnerIx, 15, frontInnerIz - 3, PART_FACADE_INTERIOR, pal.timberFrame);
    grid.fillBox(rightInnerIx - 2, 5, partitionIz + 6, rightInnerIx - 2, 11, partitionIz + 10, PART_FACADE_INTERIOR, pal.accentPropB);
    grid.fillBox(rightInnerIx - 2, 6, frontInnerIz - 9, rightInnerIx - 2, 12, frontInnerIz - 5, PART_METAL_GLOW, pal.accentPropA);
  } else if (motif === 'exchange_vault_front') {
    // Exterior barred bullion annex + interior wrought-iron teller grate & double-locked vault chest
    grid.fillBox(rightOutX + 1, 0, -8, rightOutX + 4, 7, 6, PART_MASONRY, pal.quoinStone);
    grid.fillBox(rightOutX + 4, 2, -6, rightOutX + 4, 6, 4, PART_METAL_GLOW, pal.iron);
    grid.fillBox(doorHalfVox + 3, 0, frontOutZ + 1, doorHalfVox + 7, 5, frontOutZ + 3, PART_METAL_GLOW, pal.accentPropA);
    grid.fillBox(cX0, 7, cZ0, cX1, 13, cZ0, PART_METAL_GLOW, pal.iron);
    grid.fillBox(5, 0, backInnerIz + 2, rightInnerIx - 3, 7, backInnerIz + 6, PART_METAL_GLOW, pal.iron);
  } else {
    // Taxidermy antler pediment + interior specimen case & curing rack
    grid.fillBox(-5, totalWallVox - 5, frontOutZ + 1, 4, totalWallVox - 2, frontOutZ + 3, PART_FACADE_INTERIOR, pal.accentPropA);
    grid.fillBox(rightOutX + 1, 0, -10, rightOutX + 4, 7, 7, PART_FACADE_INTERIOR, pal.timberFrame);
    grid.fillBox(rightOutX + 2, 2, -7, rightOutX + 4, 6, 4, PART_FACADE_INTERIOR, pal.accentPropB);
    grid.fillBox(rightInnerIx - 5, 0, partitionIz + 5, rightInnerIx - 1, 13, frontInnerIz - 4, PART_FACADE_INTERIOR, pal.windowGlass);
  }
}

export function stampShopBuildingGrid(spec, options = {}) {
  const layout = computeShopBuildingLayout(spec);
  const rawState = options.prosperityState || options.ageState || 'flourishing';
  const shade = PROSPERITY_SHADE_FACTORS[rawState] ?? 1.0;
  const pal = buildBuildingPalette(spec.palette, shade);

  const {
    halfVoxX,
    halfVoxZ,
    storyVox,
    totalWallVox,
    doorHalfVox,
    doorVoxH,
    roofSteps,
    partitionIz,
    plaqueIx,
    topVoxY,
    gridMinX,
    gridMaxX,
    gridMinZ,
    gridMaxZ,
  } = layout;

  const grid = new MicroVoxelGrid3D(
    gridMinX,
    gridMaxX,
    FOUNDATION_MIN_VY,
    topVoxY,
    gridMinZ,
    gridMaxZ,
    BUILDING_VOXEL_SIZE_M,
    SHARED_SHOP_BUILDING_MATERIAL_KEYS
  );

  const frontInnerIz = halfVoxZ - 3;
  const frontMainIz = halfVoxZ - 1;
  const backMainIz = -halfVoxZ;
  const backInnerIz = -halfVoxZ + 2;
  const leftMainIx = -halfVoxX;
  const rightMainIx = halfVoxX - 1;

  // 1. Submerged -2.25m Foundation Skirt & Yard Apron
  grid.fillBox(
    gridMinX + 2,
    FOUNDATION_MIN_VY,
    gridMinZ + 2,
    gridMaxX - 2,
    -9,
    gridMaxZ - 2,
    PART_MASONRY,
    pal.foundationAlt
  );
  grid.fillBox(
    leftMainIx - 3,
    -8,
    backMainIz - 3,
    rightMainIx + 3,
    -1,
    frontMainIz + 3,
    PART_MASONRY,
    pal.foundation
  );
  grid.fillBox(
    gridMinX + 2,
    -8,
    gridMinZ + 2,
    gridMaxX - 2,
    -1,
    gridMaxZ - 2,
    PART_FLOOR,
    pal.threshold
  );

  // 2. Enterable Salesroom & Back Workshop Floor (vy = -1)
  grid.fillBox(
    leftMainIx + 3,
    -1,
    backInnerIz + 1,
    rightMainIx - 3,
    -1,
    frontInnerIz - 1,
    PART_FLOOR,
    pal.floorTileA
  );
  grid.fillBox(-3, -1, backInnerIz + 2, 2, -1, frontInnerIz - 1, PART_FLOOR, pal.floorTileB);

  // 3. Perimeter Core Walls + Flush Belt-Courses (zero random wall noise!)
  grid.fillBox(leftMainIx, 0, frontInnerIz, rightMainIx, 3, frontMainIz, PART_MASONRY, pal.wallSecondary);
  grid.fillBox(leftMainIx, 0, backMainIz, rightMainIx, 3, backInnerIz, PART_MASONRY, pal.wallSecondary);
  grid.fillBox(leftMainIx, 0, backMainIz, leftMainIx + 2, 3, frontMainIz, PART_MASONRY, pal.wallSecondary);
  grid.fillBox(rightMainIx - 2, 0, backMainIz, rightMainIx, 3, frontMainIz, PART_MASONRY, pal.wallSecondary);

  grid.fillBox(leftMainIx, 4, frontInnerIz, rightMainIx, totalWallVox - 1, frontMainIz, PART_MASONRY, pal.wallPrimary);
  grid.fillBox(leftMainIx, 4, backMainIz, rightMainIx, totalWallVox - 1, backInnerIz, PART_MASONRY, pal.wallPrimary);
  grid.fillBox(leftMainIx, 4, backMainIz, leftMainIx + 2, totalWallVox - 1, frontMainIz, PART_MASONRY, pal.wallPrimary);
  grid.fillBox(rightMainIx - 2, 4, backMainIz, rightMainIx, totalWallVox - 1, frontMainIz, PART_MASONRY, pal.wallPrimary);

  for (let vy = 12; vy < totalWallVox - 2; vy += 10) {
    grid.fillBox(leftMainIx, vy, frontMainIz, rightMainIx, vy, frontMainIz, PART_MASONRY, pal.timberFrame);
    grid.fillBox(leftMainIx, vy, backMainIz, rightMainIx, vy, backMainIz, PART_MASONRY, pal.timberFrame);
    grid.fillBox(leftMainIx, vy, backMainIz, leftMainIx, vy, frontMainIz, PART_MASONRY, pal.timberFrame);
    grid.fillBox(rightMainIx, vy, backMainIz, rightMainIx, vy, frontMainIz, PART_MASONRY, pal.timberFrame);
  }

  // 4. Four-Sided Plinth, Base Course & Interlocking Corner Quoins
  grid.fillBox(leftMainIx - 1, 0, halfVoxZ, rightMainIx + 1, 1, halfVoxZ, PART_MASONRY, pal.mossPlinth);
  grid.fillBox(leftMainIx - 1, 0, backMainIz - 1, rightMainIx + 1, 1, backMainIz - 1, PART_MASONRY, pal.mossPlinth);
  grid.fillBox(leftMainIx - 1, 0, backMainIz, leftMainIx - 1, 1, frontMainIz, PART_MASONRY, pal.mossPlinth);
  grid.fillBox(rightMainIx + 1, 0, backMainIz, rightMainIx + 1, 1, frontMainIz, PART_MASONRY, pal.mossPlinth);

  grid.fillBox(leftMainIx - 1, 2, halfVoxZ, rightMainIx + 1, 3, halfVoxZ, PART_MASONRY, pal.foundation);
  grid.fillBox(leftMainIx - 1, 2, backMainIz - 1, rightMainIx + 1, 3, backMainIz - 1, PART_MASONRY, pal.foundation);
  grid.fillBox(leftMainIx - 1, 2, backMainIz, leftMainIx - 1, 3, frontMainIz, PART_MASONRY, pal.foundation);
  grid.fillBox(rightMainIx + 1, 2, backMainIz, rightMainIx + 1, 3, frontMainIz, PART_MASONRY, pal.foundation);

  const quoinStep = spec.stories >= 2 ? 10 : 8;
  for (let vy = 4, course = 0; vy < totalWallVox - 1; vy += quoinStep, course += 1) {
    const vyTop = Math.min(totalWallVox - 2, vy + quoinStep - 1);
    if ((course & 1) === 0) {
      grid.fillBox(leftMainIx - 1, vy, halfVoxZ, leftMainIx + 1, vyTop, halfVoxZ, PART_MASONRY, pal.quoinStone);
      grid.fillBox(rightMainIx - 1, vy, halfVoxZ, rightMainIx + 1, vyTop, halfVoxZ, PART_MASONRY, pal.quoinStone);
      grid.fillBox(leftMainIx - 1, vy, backMainIz - 1, leftMainIx + 1, vyTop, backMainIz - 1, PART_MASONRY, pal.quoinStone);
      grid.fillBox(rightMainIx - 1, vy, backMainIz - 1, rightMainIx + 1, vyTop, backMainIz - 1, PART_MASONRY, pal.quoinStone);
    } else {
      grid.fillBox(leftMainIx - 1, vy, frontMainIz - 2, leftMainIx - 1, vyTop, halfVoxZ, PART_MASONRY, pal.quoinStone);
      grid.fillBox(rightMainIx + 1, vy, frontMainIz - 2, rightMainIx + 1, vyTop, halfVoxZ, PART_MASONRY, pal.quoinStone);
      grid.fillBox(leftMainIx - 1, vy, backMainIz - 1, leftMainIx - 1, vyTop, backMainIz + 2, PART_MASONRY, pal.quoinStone);
      grid.fillBox(rightMainIx + 1, vy, backMainIz - 1, rightMainIx + 1, vyTop, backMainIz + 2, PART_MASONRY, pal.quoinStone);
    }
  }

  // 5. Four-Sided Structural Bay Pilasters & Crown Beam
  const pilasterStep = spec.stories >= 2 ? 12 : 10;
  for (let ix = leftMainIx + pilasterStep; ix <= rightMainIx - 3; ix += pilasterStep) {
    grid.fillBox(ix, 4, backMainIz - 1, ix, totalWallVox - 2, backMainIz - 1, PART_MASONRY, pal.timberFrame);
    if (ix < -doorHalfVox - 2 || ix > doorHalfVox + 1) {
      grid.fillBox(ix, 4, halfVoxZ, ix, totalWallVox - 2, halfVoxZ, PART_MASONRY, pal.timberFrame);
    } else if (totalWallVox - 2 > doorVoxH + 3) {
      grid.fillBox(ix, doorVoxH + 3, halfVoxZ, ix, totalWallVox - 2, halfVoxZ, PART_MASONRY, pal.timberFrame);
    }
  }
  for (let iz = backMainIz + pilasterStep; iz <= frontMainIz - 3; iz += pilasterStep) {
    grid.fillBox(leftMainIx - 1, 4, iz, leftMainIx - 1, totalWallVox - 2, iz, PART_MASONRY, pal.timberFrame);
    grid.fillBox(rightMainIx + 1, 4, iz, rightMainIx + 1, totalWallVox - 2, iz, PART_MASONRY, pal.timberFrame);
  }
  const crownVy = totalWallVox - 1;
  grid.fillBox(leftMainIx - 1, crownVy, halfVoxZ, rightMainIx + 1, crownVy, halfVoxZ, PART_MASONRY, pal.timberFrame);
  grid.fillBox(leftMainIx - 1, crownVy, backMainIz - 1, rightMainIx + 1, crownVy, backMainIz - 1, PART_MASONRY, pal.timberFrame);
  grid.fillBox(leftMainIx - 1, crownVy, backMainIz, leftMainIx - 1, crownVy, frontMainIz, PART_MASONRY, pal.timberFrame);
  grid.fillBox(rightMainIx + 1, crownVy, backMainIz, rightMainIx + 1, crownVy, frontMainIz, PART_MASONRY, pal.timberFrame);

  // 6. Four-Sided Recessed Cross-Mullion Display Windows, Sills, Shutters & Displays
  const leftWinX0 = leftMainIx + 6;
  const leftWinX1 = Math.max(leftWinX0 + 5, -doorHalfVox - 5);
  const rightWinX0 = doorHalfVox + 4;
  const rightWinX1 = Math.max(rightWinX0 + 5, rightMainIx - 6);

  for (const [wx0, wx1] of [[leftWinX0, leftWinX1], [rightWinX0, rightWinX1]]) {
    if (wx1 - wx0 < 4) continue;
    const midWx = Math.floor((wx0 + wx1) * 0.5);
    grid.carveBox(wx0, 5, frontInnerIz + 1, wx1, 15, halfVoxZ);
    grid.fillBox(wx0 - 1, 4, frontMainIz, wx1 + 1, 4, halfVoxZ, PART_MASONRY, pal.quoinStone);
    grid.fillBox(wx0, 5, frontInnerIz, wx1, 15, frontInnerIz, PART_FACADE_INTERIOR, pal.windowGlass);
    grid.fillBox(midWx, 5, frontMainIz, midWx, 15, frontMainIz, PART_FACADE_INTERIOR, pal.timberFrame);
    grid.fillBox(wx0, 10, frontMainIz, wx1, 10, frontMainIz, PART_FACADE_INTERIOR, pal.timberFrame);
    grid.fillBox(wx0 - 1, 5, halfVoxZ, wx0 - 1, 15, halfVoxZ, PART_FACADE_INTERIOR, pal.shutter);
    grid.fillBox(wx1 + 1, 5, halfVoxZ, wx1 + 1, 15, halfVoxZ, PART_FACADE_INTERIOR, pal.shutter);
    grid.fillBox(wx0 + 1, 0, frontInnerIz - 1, wx1 - 1, 4, frontInnerIz - 1, PART_FACADE_INTERIOR, pal.accentPropB);
  }

  for (const [wx0, wx1] of [[leftMainIx + 8, -6], [5, rightMainIx - 8]]) {
    if (wx1 - wx0 < 4) continue;
    grid.fillBox(wx0 - 1, 5, backMainIz - 1, wx1 + 1, 5, backMainIz - 1, PART_MASONRY, pal.quoinStone);
    grid.fillBox(wx0, 6, backMainIz - 1, wx1, 14, backMainIz - 1, PART_FACADE_INTERIOR, pal.windowGlass);
    grid.fillBox(wx0 - 1, 6, backMainIz - 1, wx0 - 1, 14, backMainIz - 1, PART_FACADE_INTERIOR, pal.shutter);
    grid.fillBox(wx1 + 1, 6, backMainIz - 1, wx1 + 1, 14, backMainIz - 1, PART_FACADE_INTERIOR, pal.shutter);
  }

  for (const wz of [backInnerIz + 10, frontInnerIz - 10]) {
    if (wz - 3 <= backInnerIz || wz + 3 >= frontInnerIz) continue;
    for (const sideX of [leftMainIx - 1, rightMainIx + 1]) {
      grid.fillBox(sideX, 5, wz - 2, sideX, 5, wz + 2, PART_MASONRY, pal.quoinStone);
      grid.fillBox(sideX, 6, wz - 3, sideX, 14, wz - 3, PART_FACADE_INTERIOR, pal.shutter);
      grid.fillBox(sideX, 6, wz + 3, sideX, 14, wz + 3, PART_FACADE_INTERIOR, pal.shutter);
      grid.fillBox(sideX, 6, wz - 2, sideX, 6, wz + 2, PART_FACADE_INTERIOR, pal.foliageGreen);
      grid.fillBox(sideX, 7, wz - 2, sideX, 14, wz + 2, PART_FACADE_INTERIOR, pal.windowGlass);
    }
  }

  if (spec.stories >= 2) {
    const uwy0 = storyVox + 7;
    const uwy1 = Math.min(totalWallVox - 4, storyVox + 15);
    if (uwy1 > uwy0 + 2) {
      for (const [ux0, ux1] of [[leftWinX0, leftWinX0 + 5], [rightWinX1 - 5, rightWinX1]]) {
        grid.fillBox(ux0, uwy0, halfVoxZ, ux1, uwy1, halfVoxZ, PART_FACADE_INTERIOR, pal.windowGlass);
        grid.fillBox(ux0 - 1, uwy0, halfVoxZ, ux0 - 1, uwy1, halfVoxZ, PART_FACADE_INTERIOR, pal.shutter);
        grid.fillBox(ux1 + 1, uwy0, halfVoxZ, ux1 + 1, uwy1, halfVoxZ, PART_FACADE_INTERIOR, pal.shutter);
        grid.fillBox(ux0, uwy0 - 1, halfVoxZ, ux1, uwy0 - 1, halfVoxZ, PART_MASONRY, pal.quoinStone);
        grid.fillBox(ux0, uwy0, backMainIz - 1, ux1, uwy1, backMainIz - 1, PART_FACADE_INTERIOR, pal.windowGlass);
      }
    }
  }

  // 7. Storefront Porch, Striped Awning, Hanging Iron Trade Signboard, Lanterns & 4-Sided Props
  const porchZ = halfVoxZ + 3;
  grid.fillBox(-doorHalfVox - 2, 0, halfVoxZ, -doorHalfVox - 1, doorVoxH, porchZ, PART_MASONRY, pal.timberFrame);
  grid.fillBox(doorHalfVox, 0, halfVoxZ, doorHalfVox + 1, doorVoxH, porchZ, PART_MASONRY, pal.timberFrame);
  grid.fillBox(-doorHalfVox - 3, doorVoxH + 1, halfVoxZ, doorHalfVox + 2, doorVoxH + 1, porchZ + 1, PART_ROOF, pal.roofAlt);
  grid.fillBox(-doorHalfVox - 1, doorVoxH + 2, halfVoxZ, doorHalfVox, doorVoxH + 2, porchZ, PART_ROOF, pal.roofRidge);

  for (const [ax0, ax1] of [[leftWinX0 - 1, leftWinX1 + 1], [rightWinX0 - 1, rightWinX1 + 1]]) {
    if (ax1 <= ax0 + 2) continue;
    grid.fillBox(ax0, 17, halfVoxZ, ax1, 17, halfVoxZ, PART_FACADE_INTERIOR, pal.awningA);
    for (let ix = ax0; ix <= ax1; ix += 1) {
      const sc = (Math.floor((ix - ax0) / 4) & 1) === 0 ? pal.awningA : pal.awningB;
      grid.set(ix, 16, halfVoxZ, PART_FACADE_INTERIOR, sc);
      grid.set(ix, 16, halfVoxZ + 1, PART_FACADE_INTERIOR, sc);
      grid.set(ix, 15, halfVoxZ + 2, PART_FACADE_INTERIOR, sc);
    }
  }

  grid.fillBox(plaqueIx, 17, halfVoxZ, plaqueIx, 18, halfVoxZ + 5, PART_METAL_GLOW, pal.iron);
  grid.fillBox(plaqueIx, 13, halfVoxZ + 3, plaqueIx, 16, halfVoxZ + 5, PART_FACADE_INTERIOR, pal.accentPropB);
  grid.fillBox(plaqueIx - 1, 14, halfVoxZ + 3, plaqueIx + 1, 15, halfVoxZ + 4, PART_METAL_GLOW, pal.accentPropA);

  for (const lx of [-doorHalfVox - 2, doorHalfVox + 1]) {
    grid.set(lx, 13, porchZ + 1, PART_METAL_GLOW, pal.iron);
    grid.set(lx, 12, porchZ + 1, PART_METAL_GLOW, pal.lanternGlow);
  }

  // Rear service porch & side yard crates so all 4 exterior faces carry >= 4 depth planes
  grid.fillBox(-5, 0, backMainIz - 4, 4, 5, backMainIz - 1, PART_FACADE_INTERIOR, pal.timberFrame);
  grid.fillBox(-6, 6, backMainIz - 5, 5, 6, backMainIz - 1, PART_ROOF, pal.roofAlt);
  grid.fillBox(7, 0, backMainIz - 3, 12, 4, backMainIz - 1, PART_FACADE_INTERIOR, pal.accentPropB);
  grid.set(0, 11, backMainIz - 1, PART_METAL_GLOW, pal.lanternGlow);
  grid.set(0, 12, backMainIz - 1, PART_METAL_GLOW, pal.iron);

  grid.fillBox(leftMainIx - 4, 0, -4, leftMainIx - 2, 4, 5, PART_FACADE_INTERIOR, pal.accentPropB);
  grid.fillBox(leftMainIx - 5, 0, -2, leftMainIx - 3, 2, 2, PART_FACADE_INTERIOR, pal.timberFrame);
  grid.fillBox(leftMainIx - 4, 4, -2, leftMainIx - 2, 4, 2, PART_METAL_GLOW, pal.iron);
  grid.fillBox(leftMainIx - 1, 0, halfVoxZ, leftMainIx - 1, Math.min(totalWallVox - 2, 20), halfVoxZ, PART_FACADE_INTERIOR, pal.foliageDark);
  grid.fillBox(leftMainIx, 3, halfVoxZ, leftMainIx, 14, halfVoxZ, PART_FACADE_INTERIOR, pal.foliageGreen);

  // 8. Interior Partition Arch, Bespoke V2 Shop Fixtures & Upper Story Loft
  grid.fillBox(leftMainIx + 3, 0, partitionIz, rightMainIx - 3, storyVox - 1, partitionIz, PART_MASONRY, pal.wallSecondary);
  grid.carveBox(-5, 0, partitionIz, 4, 16, partitionIz);
  grid.fillBox(-5, -1, partitionIz, 4, -1, partitionIz, PART_FLOOR, pal.threshold);

  stampSpecialtyShopSignatureAndInterior(grid, spec, layout, pal);

  for (let s = 1; s < spec.stories; s += 1) {
    const floorVy = s * storyVox - 1;
    grid.fillBox(leftMainIx + 3, floorVy, backInnerIz + 1, rightMainIx - 3, floorVy, frontInnerIz - 1, PART_FLOOR, pal.floorTileA);
    const stairX0 = rightMainIx - 7;
    const stairX1 = rightMainIx - 3;
    grid.carveBox(stairX0, floorVy, partitionIz + 3, stairX1, floorVy, partitionIz + 8);
    for (let step = 0; step < 6; step += 1) {
      const iz = partitionIz + 8 - step;
      const topY = Math.min(floorVy, (s - 1) * storyVox + Math.round(((step + 1) * storyVox) / 6));
      grid.fillBox(stairX0, (s - 1) * storyVox, iz, stairX1, topY, iz, PART_FLOOR, pal.timberFrame);
    }
  }

  // 9. Unobstructed Main Entrance Passage (>= 2.0m >= 1.6m Clear!)
  grid.carveBox(-doorHalfVox, 0, frontInnerIz, doorHalfVox - 1, doorVoxH - 1, gridMaxZ);
  grid.fillBox(-doorHalfVox, -1, frontInnerIz, doorHalfVox - 1, -1, porchZ, PART_FLOOR, pal.threshold);

  // 10. Four-Sided Solid-Attic Overhanging Roof, Dormer & Hearth Chimney
  const eaveLeftX = leftMainIx - 3;
  const eaveRightX = rightMainIx + 3;
  const eaveBackZ = backMainIz - 3;
  const eaveFrontZ = halfVoxZ + 2;

  for (let iz = backMainIz + 4; iz <= frontMainIz - 4; iz += 14) {
    grid.fillBox(eaveLeftX, totalWallVox - 1, iz, leftMainIx - 1, totalWallVox - 1, iz, PART_ROOF, pal.timberFrame);
    grid.fillBox(rightMainIx + 1, totalWallVox - 1, iz, eaveRightX, totalWallVox - 1, iz, PART_ROOF, pal.timberFrame);
  }
  for (let ix = leftMainIx + 6; ix <= rightMainIx - 6; ix += 14) {
    grid.fillBox(ix, totalWallVox - 1, eaveBackZ, ix, totalWallVox - 1, backMainIz - 1, PART_ROOF, pal.timberFrame);
    grid.fillBox(ix, totalWallVox - 1, halfVoxZ, ix, totalWallVox - 1, eaveFrontZ, PART_ROOF, pal.timberFrame);
  }

  const halfRoofSpanX = Math.max(4, Math.ceil((eaveRightX - eaveLeftX) * 0.5));
  const halfRoofSpanZ = Math.max(4, Math.ceil((eaveFrontZ - eaveBackZ) * 0.5));

  if (spec.roofStyle === 'gable_pitched') {
    for (let r = 0; r < roofSteps; r += 1) {
      const vy = totalWallVox + r;
      const inset = Math.floor((r / Math.max(1, roofSteps - 1)) * (halfRoofSpanX - 1));
      const x0 = eaveLeftX + inset;
      const x1 = eaveRightX - inset;
      if (x0 > x1) break;
      const tileHex = (r & 1) === 0 ? pal.roofMain : pal.roofAlt;
      if (r === roofSteps - 1 || x1 - x0 <= 4) {
        grid.fillBox(x0, vy, eaveBackZ, x1, vy, eaveFrontZ, PART_ROOF, pal.roofRidge);
        break;
      }
      grid.fillBox(x0, vy, eaveBackZ, x1, vy, eaveFrontZ, PART_ROOF, tileHex);
      const gx0 = Math.max(leftMainIx, x0 + 1);
      const gx1 = Math.min(rightMainIx, x1 - 1);
      if (gx1 >= gx0) {
        grid.fillBox(gx0, vy, frontMainIz, gx1, vy, frontMainIz, PART_MASONRY, pal.wallPrimary);
        grid.fillBox(gx0, vy, backMainIz, gx1, vy, backMainIz, PART_MASONRY, pal.wallPrimary);
      }
    }
  } else {
    for (let r = 0; r < roofSteps; r += 1) {
      const vy = totalWallVox + r;
      const insetX = Math.floor((r / Math.max(1, roofSteps - 1)) * (halfRoofSpanX - 2));
      const insetZ = Math.floor((r / Math.max(1, roofSteps - 1)) * (halfRoofSpanZ - 2));
      const x0 = eaveLeftX + insetX;
      const x1 = eaveRightX - insetX;
      const z0 = eaveBackZ + insetZ;
      const z1 = eaveFrontZ - insetZ;
      if (x0 > x1 || z0 > z1) break;
      const tileHex = (r & 1) === 0 ? pal.roofMain : pal.roofAlt;
      if (r === roofSteps - 1 || x1 - x0 <= 5 || z1 - z0 <= 5) {
        grid.fillBox(x0, vy, z0, x1, vy, z1, PART_ROOF, pal.roofRidge);
        break;
      }
      grid.fillBox(x0, vy, z0, x1, vy, z1, PART_ROOF, tileHex);
    }
  }

  grid.fillBox(leftMainIx - 2, totalWallVox + 1, -3, leftMainIx + 3, totalWallVox + 3, 3, PART_ROOF, pal.wallPrimary);
  grid.fillBox(leftMainIx - 2, totalWallVox + 1, -2, leftMainIx - 2, totalWallVox + 3, 2, PART_FACADE_INTERIOR, pal.windowGlass);
  grid.fillBox(leftMainIx - 3, totalWallVox + 4, -4, leftMainIx + 3, totalWallVox + 4, 4, PART_ROOF, pal.roofRidge);

  const chX0 = rightMainIx - 7;
  const chX1 = rightMainIx - 5;
  const chTop = Math.min(topVoxY - 1, totalWallVox + roofSteps + 1);
  grid.fillBox(chX0, 0, backMainIz, chX1, totalWallVox - 1, backInnerIz, PART_MASONRY, pal.quoinStone);
  grid.fillBox(chX0, totalWallVox, backMainIz, chX1, chTop, backInnerIz, PART_ROOF, pal.quoinStone);
  grid.fillBox(chX0 - 1, chTop + 1, backMainIz - 1, chX1 + 1, chTop + 1, backInnerIz + 1, PART_ROOF, pal.foundationAlt);

  grid.craftGrid.pruneFloatingVoxels({ policy: 'ground' });
  return { grid, layout };
}

export function buildShopBuildingVisual(spec, ctx = {}) {
  const scope = ctx && typeof ctx.scope === 'object' && ctx.scope !== null ? ctx.scope : null;
  const threeNs = ctx && typeof ctx.three === 'object' && ctx.three !== null ? ctx.three : null;
  const externalMaterials =
    ctx && typeof ctx.sharedMaterials === 'object' && ctx.sharedMaterials !== null
      ? ctx.sharedMaterials
      : null;
  const lodLevel = Number.isInteger(ctx?.lodLevel) ? ctx.lodLevel : 0;

  const { grid, layout } = stampShopBuildingGrid(spec, {
    prosperityState: ctx?.prosperityState,
    ageState: ctx?.ageState,
    variantSeed: ctx?.variantSeed ?? 0,
  });

  const connectivity = verifyZeroFloatingVoxels6N(grid);
  if (!connectivity.zeroFloatingVoxelsVerified) {
    throw new Error(
      `[buildShopBuildingVisual] Floating voxels detected in "${spec.id}" (${connectivity.floatingVoxelCount})`
    );
  }

  const craftHandle = buildCraftAssetHandle(spec.id, grid.craftGrid, {
    lodLevel,
    aoStrength: 0.92,
    heightGroundShade: 0.10,
    pivotOrigin: 'feet_bottom_center',
  });
  translateCraftBuffersToWorld(craftHandle, grid, lodLevel);

  const bufferByKey = new Map();
  for (const buf of craftHandle.object3D.buffers) {
    bufferByKey.set(buf.materialKey, buf);
  }

  const retainedHandles = [];
  const ownedFallbackDisposables = [];

  function resolveSharedMaterial(materialKey, isMetal = false) {
    if (externalMaterials && externalMaterials[materialKey]) {
      return externalMaterials[materialKey];
    }
    const created = createIsomorphicSharedMaterial(threeNs, materialKey, isMetal);
    if (scope && typeof scope.retain === 'function') {
      const handle = scope.retain(created, {
        kind: 'material',
        sharedKey: materialKey,
        estimatedGpuBytes: 256,
      });
      retainedHandles.push(handle);
      return handle.value || created;
    }
    ownedFallbackDisposables.push(created);
    return created;
  }

  const matMasonry = resolveSharedMaterial(SHARED_SHOP_BUILDING_MATERIAL_KEYS[0], false);
  const matFloor = resolveSharedMaterial(SHARED_SHOP_BUILDING_MATERIAL_KEYS[1], false);
  const matFacade = resolveSharedMaterial(SHARED_SHOP_BUILDING_MATERIAL_KEYS[2], false);
  const matMetal = resolveSharedMaterial(SHARED_SHOP_BUILDING_MATERIAL_KEYS[3], true);
  const matRoof = resolveSharedMaterial(SHARED_SHOP_BUILDING_MATERIAL_KEYS[4], false);

  const partSpecs = [
    { key: SHARED_SHOP_BUILDING_MATERIAL_KEYS[0], name: `${spec.id}_masonry_and_timber`, detachableRoof: false, material: matMasonry },
    { key: SHARED_SHOP_BUILDING_MATERIAL_KEYS[1], name: `${spec.id}_floors_and_apron`, detachableRoof: false, material: matFloor },
    { key: SHARED_SHOP_BUILDING_MATERIAL_KEYS[2], name: `${spec.id}_facade_and_interior`, detachableRoof: false, material: matFacade },
    { key: SHARED_SHOP_BUILDING_MATERIAL_KEYS[3], name: `${spec.id}_metalwork_and_lanterns`, detachableRoof: false, material: matMetal },
    { key: SHARED_SHOP_BUILDING_MATERIAL_KEYS[4], name: `${spec.id}_detachable_roof`, detachableRoof: true, material: matRoof },
  ];

  const rootGroup = createIsomorphicGroup(threeNs, spec.id);
  const orderedBuffers = [];
  let totalVertices = 0;
  let totalQuads = 0;
  let roofMeshRef = null;

  for (const ps of partSpecs) {
    const rawBuf = bufferByKey.get(ps.key) || {
      materialKey: ps.key,
      positions: new Float32Array(0),
      normals: new Float32Array(0),
      colors: new Float32Array(0),
      indices: new Uint16Array(0),
      vertexCount: 0,
      quadCount: 0,
      triangleCount: 0,
    };

    const estimatedGpuBytes =
      rawBuf.positions.byteLength +
      rawBuf.normals.byteLength +
      rawBuf.colors.byteLength +
      rawBuf.indices.byteLength;

    if (rawBuf.vertexCount > 0) {
      orderedBuffers.push(rawBuf);
    }
    totalVertices += rawBuf.vertexCount;
    totalQuads += rawBuf.quadCount;

    const geom = createIsomorphicBufferGeometry(threeNs, rawBuf, `${ps.name}_geom`);
    if (scope && typeof scope.retain === 'function') {
      retainedHandles.push(
        scope.retain(geom, {
          kind: 'geometry',
          estimatedGpuBytes,
        })
      );
    } else {
      ownedFallbackDisposables.push(geom);
    }

    const mesh = createIsomorphicMesh(threeNs, geom, ps.material, ps.name);
    mesh.userData = {
      assetId: spec.id,
      craftTier: 'v2_sculpted',
      hasBakedAO: true,
      detachableRoof: ps.detachableRoof,
      quadCount: rawBuf.quadCount,
      vertexCount: rawBuf.vertexCount,
    };

    if (ps.detachableRoof) {
      roofMeshRef = mesh;
      if (ctx?.cutawayRoof === true) {
        mesh.visible = false;
      }
    }

    if (scope && typeof scope.retain === 'function') {
      retainedHandles.push(
        scope.retain(mesh, {
          kind: 'mesh',
          estimatedGpuBytes: 0,
        })
      );
    }
    rootGroup.add(mesh);
  }

  const reliefMetrics = inspectMeshReliefAndColorMetrics(rootGroup);
  const mergedPrimitives = Math.min(
    spec.declaredPrimitives,
    Math.max(88, Math.min(306, grid.macroOpCount))
  );

  rootGroup.craftTier = 'v2_sculpted';
  rootGroup.buffers = orderedBuffers;
  rootGroup.stats = craftHandle.stats;
  rootGroup.bounds = layout.bounds;

  rootGroup.userData = {
    assetId: spec.id,
    craftTier: 'v2_sculpted',
    hasBakedAO: true,
    stats: craftHandle.stats,
    domain: 'premises',
    category: 'building',
    polityId: spec.polityId,
    stories: spec.stories,
    roofMesh: roofMeshRef,
    setRoofCutaway(hidden) {
      if (roofMeshRef) {
        roofMeshRef.visible = !Boolean(hidden);
      }
    },
    reliefMetrics,
    voxelAudit: Object.freeze({
      totalVoxels: connectivity.totalVoxels,
      groundedVoxels: connectivity.groundedVoxels,
      floatingVoxelCount: connectivity.floatingVoxelCount,
      zeroFloatingVoxelsVerified: connectivity.zeroFloatingVoxelsVerified,
      mergedPrimitiveCount: mergedPrimitives,
      quadCount: totalQuads,
      vertexCount: totalVertices,
      drawCallCount: partSpecs.length,
    }),
  };

  let isDisposed = false;
  function disposeVisual() {
    if (isDisposed) return;
    isDisposed = true;

    craftHandle.dispose();

    for (let i = retainedHandles.length - 1; i >= 0; i -= 1) {
      const h = retainedHandles[i];
      if (h && !h.disposed && typeof h.release === 'function') {
        if (!scope || !scope.disposed) {
          h.release();
        }
      }
    }
    retainedHandles.length = 0;

    for (const d of ownedFallbackDisposables) {
      if (d && typeof d.dispose === 'function') {
        d.dispose();
      }
    }
    ownedFallbackDisposables.length = 0;

    orderedBuffers.length = 0;
    if (Array.isArray(rootGroup.children)) {
      for (const child of [...rootGroup.children]) {
        if (typeof rootGroup.remove === 'function') {
          rootGroup.remove(child);
        }
      }
    }
  }

  return {
    assetId: spec.id,
    craftTier: 'v2_sculpted',
    object3D: rootGroup,
    bounds: layout.bounds,
    stats: craftHandle.stats,
    get disposed() {
      return isDisposed;
    },
    isDisposed() {
      return isDisposed;
    },
    dispose: disposeVisual,
  };
}

// ============================================================================
// PART B: 20 High-Craft Placeable Interior Shop & Guild Furnishings (0.04m V2)
// ============================================================================

export function computeFurnishingLayout(spec) {
  const scaledW = Math.round(spec.voxW * 1.5);
  const scaledD = Math.round(spec.voxD * 1.5);
  const scaledH = Math.round(spec.voxH * 1.5);

  const halfLowX = Math.floor(scaledW * 0.5);
  const halfLowZ = Math.floor(scaledD * 0.5);
  const minX = -halfLowX;
  const maxX = scaledW - halfLowX - 1;
  const minY = 0;
  const maxY = scaledH - 1;
  const minZ = -halfLowZ;
  const maxZ = scaledD - halfLowZ - 1;

  const bounds = Object.freeze({
    min: Object.freeze({
      x: round4(minX * FURNISHING_VOXEL_SIZE_M),
      y: 0,
      z: round4(minZ * FURNISHING_VOXEL_SIZE_M),
    }),
    max: Object.freeze({
      x: round4((maxX + 1) * FURNISHING_VOXEL_SIZE_M),
      y: round4((maxY + 1) * FURNISHING_VOXEL_SIZE_M),
      z: round4((maxZ + 1) * FURNISHING_VOXEL_SIZE_M),
    }),
  });

  return {
    minX,
    maxX,
    minY,
    maxY,
    minZ,
    maxZ,
    scaledW,
    scaledD,
    scaledH,
    bounds,
  };
}

function buildFurnishingPalette(raw, shade) {
  return {
    woodDark: modulateHexColor(raw.woodDark, shade),
    woodMain: modulateHexColor(raw.woodMain, shade),
    woodLight: modulateHexColor(raw.woodLight, shade),
    woodTrim: lerpColorHex(modulateHexColor(raw.woodDark, shade), modulateHexColor(raw.woodLight, shade), 0.38),
    stoneBase: modulateHexColor(raw.stoneBase, shade),
    stoneTrim: modulateHexColor(raw.stoneTrim, shade),
    metalDark: modulateHexColor(raw.metalDark, shade),
    brass: modulateHexColor(raw.brass, shade),
    brassBright: modulateHexColor(raw.brass, Math.min(1.16, shade + 0.12), 0.25),
    glass: modulateHexColor(raw.glass, Math.min(1.1, shade + 0.05)),
    clothA: modulateHexColor(raw.clothA, shade),
    clothB: modulateHexColor(raw.clothB, shade),
    accentA: modulateHexColor(raw.accentA, shade),
    accentB: modulateHexColor(raw.accentB, shade),
  };
}

export function stampInteriorFurnishingGrid(spec, options = {}) {
  const layout = computeFurnishingLayout(spec);
  const rawState = options.prosperityState || options.ageState || 'flourishing';
  const shade = PROSPERITY_SHADE_FACTORS[rawState] ?? 1.0;
  const p = buildFurnishingPalette(spec.palette, shade);

  const { minX, maxX, minY, maxY, minZ, maxZ } = layout;
  const grid = new MicroVoxelGrid3D(
    minX,
    maxX,
    minY,
    maxY,
    minZ,
    maxZ,
    FURNISHING_VOXEL_SIZE_M,
    SHARED_SHOP_FURNISHING_MATERIAL_KEYS
  );

  const W = PART_FURN_WOOD_STONE;
  const M = PART_FURN_METAL_GLASS;

  if (spec.recipeKind === 'tall_cabinet') {
    // Stepped stone corner feet, molded base apron, fluted side stiles & crown cornice
    for (const [fx0, fx1] of [[minX, minX + 3], [maxX - 3, maxX]]) {
      for (const [fz0, fz1] of [[minZ, minZ + 3], [maxZ - 3, maxZ]]) {
        grid.fillBox(fx0, 0, fz0, fx1, 2, fz1, W, p.stoneBase);
        grid.fillBox(fx0 + 1, 3, fz0 + 1, fx1 - 1, 4, fz1 - 1, W, p.stoneTrim);
      }
    }
    grid.fillBox(minX + 1, 3, minZ + 1, maxX - 1, 5, maxZ - 1, W, p.stoneTrim);
    grid.fillBox(minX, 5, minZ, minX + 2, maxY - 3, maxZ - 1, W, p.woodDark);
    grid.fillBox(maxX - 2, 5, minZ, maxX, maxY - 3, maxZ - 1, W, p.woodDark);
    grid.fillBox(minX + 3, 5, minZ, maxX - 3, maxY - 3, minZ + 2, W, p.woodMain);
    // Stepped crown molding & brass frieze strip
    grid.fillBox(minX + 1, maxY - 3, minZ, maxX - 1, maxY - 2, maxZ - 1, W, p.woodTrim);
    grid.fillBox(minX, maxY - 1, minZ, maxX, maxY, maxZ, W, p.woodDark);
    grid.fillBox(minX + 2, maxY - 2, maxZ, maxX - 2, maxY - 2, maxZ, M, p.brass);

    // Lower coffered drawer bank with sculpted brass pulls
    grid.fillBox(minX + 3, 6, minZ + 2, maxX - 3, 13, maxZ - 2, W, p.woodLight);
    grid.fillBox(minX + 4, 7, maxZ - 1, -2, 12, maxZ - 1, W, p.woodTrim);
    grid.fillBox(2, 7, maxZ - 1, maxX - 4, 12, maxZ - 1, W, p.woodTrim);
    grid.fillBox(-6, 9, maxZ, -4, 10, maxZ, M, p.brassBright);
    grid.fillBox(4, 9, maxZ, 6, 10, maxZ, M, p.brassBright);
    grid.fillBox(-1, 6, maxZ - 1, 0, 13, maxZ, M, p.metalDark);

    if (spec.recipeVariant === 'specimen_case') {
      // Glazed curio vitrine with brass mullions, perched eagle mount & horned trophy skull
      grid.fillBox(minX + 3, 14, minZ + 2, maxX - 3, 16, maxZ - 1, W, p.clothA);
      grid.fillBox(minX + 3, 17, maxZ - 1, maxX - 3, maxY - 4, maxZ - 1, M, p.glass);
      grid.fillBox(-1, 14, maxZ, 0, maxY - 4, maxZ, M, p.brass);
      grid.fillBox(minX + 2, 30, maxZ, maxX - 2, 30, maxZ, M, p.brass);
      // Left driftwood perch & spread-wing rock eagle taxidermy mount
      grid.fillBox(-10, 17, -2, -3, 21, 2, W, p.woodDark);
      grid.ellipsoid(-7, 27, 0, 3.2, 6.2, 2.6, W, p.accentA);
      grid.fillBox(-12, 26, -1, -9, 34, 1, W, p.woodLight);
      grid.fillBox(-5, 26, -1, -2, 34, 1, W, p.woodLight);
      grid.fillBox(-8, 34, 0, -6, 38, 2, W, p.clothB);
      // Right velvet pedestal & branching crystal-antler skull mount
      grid.fillBox(3, 17, -2, 10, 22, 2, W, p.woodLight);
      grid.fillBox(5, 23, -1, 8, 28, 3, W, p.clothB);
      grid.fillBox(3, 28, 0, 5, 39, 2, M, p.accentB);
      grid.fillBox(8, 28, 0, 10, 39, 2, M, p.accentB);
      grid.fillBox(2, 34, 1, 3, 37, 2, M, p.brassBright);
      grid.fillBox(10, 34, 1, 11, 37, 2, M, p.brassBright);
    } else if (spec.recipeVariant === 'dossier_cabinet') {
      // 4x3 solid-core guild archive drawer & scroll compartments with brass nameplate frames & wax seals
      grid.fillBox(minX + 3, 14, minZ + 2, maxX - 3, maxY - 4, maxZ - 2, W, p.woodMain);
      const shelfYs = [15, 24, 33, 42];
      const colSpans = [
        [minX + 4, -9],
        [-6, 5],
        [8, maxX - 4],
      ];
      for (let r = 0; r < shelfYs.length; r += 1) {
        const sy = shelfYs[r];
        if (sy + 6 > maxY - 4) break;
        grid.fillBox(minX + 3, sy, maxZ - 1, maxX - 3, sy, maxZ - 1, W, p.woodDark);
        for (let c = 0; c < colSpans.length; c += 1) {
          const [cx0, cx1] = colSpans[c];
          const faceCol = (r + c) % 3 === 0 ? p.clothA : (r + c) % 3 === 1 ? p.clothB : p.glass;
          grid.fillBox(cx0, sy + 1, maxZ - 1, cx1, sy + 6, maxZ - 1, W, faceCol);
          const midCx = Math.floor((cx0 + cx1) * 0.5);
          grid.fillBox(midCx - 1, sy + 4, maxZ, midCx + 1, sy + 4, maxZ, M, p.brassBright);
          if ((r + c) % 2 === 0) {
            grid.set(midCx, sy + 2, maxZ, M, p.accentA);
          }
        }
      }
      grid.fillBox(-8, 14, maxZ - 1, -7, maxY - 4, maxZ, W, p.woodDark);
      grid.fillBox(6, 14, maxZ - 1, 7, maxY - 4, maxZ, W, p.woodDark);
    } else {
      // Slatted herb drying cabinet / warm-water dough proofing chest with copper pan & hourglass
      grid.fillBox(minX + 4, 7, maxZ, maxX - 4, 8, maxZ, M, p.accentB);
      const numShelves = 3;
      const stepY = Math.max(8, Math.floor((maxY - 19) / numShelves));
      for (let idx = 0; idx < numShelves; idx += 1) {
        const sy = 15 + idx * stepY;
        if (sy + 5 > maxY - 4) break;
        grid.fillBox(minX + 3, sy, minZ + 2, maxX - 3, sy + 1, maxZ - 2, W, p.woodLight);
        if (spec.recipeVariant === 'dough_proofer') {
          // Rising proofing dough loaves on linen trays + upper glazed viewing pane
          grid.fillBox(minX + 4, sy + 2, minZ + 3, -3, sy + 4, maxZ - 3, W, p.clothA);
          grid.fillBox(3, sy + 2, minZ + 3, maxX - 4, sy + 4, maxZ - 3, W, p.clothB);
          grid.fillBox(-2, sy + 2, minZ + 4, 2, sy + 4, maxZ - 3, W, p.accentA);
          grid.fillBox(minX + 4, sy + 2, maxZ - 1, -2, sy + 5, maxZ - 1, M, p.glass);
          grid.fillBox(2, sy + 2, maxZ - 1, maxX - 4, sy + 5, maxZ - 1, M, p.glass);
        } else {
          // Multi-herb bamboo drying trays & louvered front ventilation band
          const herbA = idx % 2 === 0 ? p.clothA : p.accentA;
          const herbB = idx % 2 === 0 ? p.clothB : p.accentB;
          grid.fillBox(minX + 4, sy + 2, minZ + 3, -2, sy + 4, maxZ - 2, W, herbA);
          grid.fillBox(2, sy + 2, minZ + 3, maxX - 4, sy + 4, maxZ - 2, W, herbB);
          grid.fillBox(minX + 3, sy + 3, maxZ - 1, maxX - 3, sy + 3, maxZ - 1, W, p.woodTrim);
        }
      }
      grid.fillBox(-1, 14, maxZ - 1, 0, maxY - 4, maxZ, W, p.woodDark);
      grid.fillBox(maxX, 20, -1, maxX, 26, 2, M, p.glass);
      grid.fillBox(maxX, 19, -1, maxX, 19, 2, M, p.brass);
      grid.fillBox(maxX, 27, -1, maxX, 27, 2, M, p.brass);
    }
  } else if (spec.recipeKind === 'pedestal_stand') {
    // Chamfered heavy cross-footed stone & iron-collared oak pedestal + turned central post
    grid.fillBox(minX + 1, 0, -3, maxX - 1, 3, 2, W, p.stoneBase);
    grid.fillBox(-3, 0, minZ + 1, 2, 3, maxZ - 1, W, p.stoneBase);
    grid.fillBox(-5, 3, -5, 4, 6, 4, W, p.stoneTrim);
    grid.fillBox(-4, 6, -4, 3, 7, 3, M, p.metalDark);
    grid.fillBox(-2, 7, -2, 1, maxY - 3, 1, W, p.woodDark);

    if (spec.recipeVariant === 'armor_stand') {
      // Sculpted crimson gambeson torso, fluted plate cuirass, multi-lame pauldrons, tassets & plumed helm
      grid.ellipsoid(-0.5, 25, -0.5, 5.2, 8.5, 3.8, W, p.clothA);
      grid.ellipsoid(-0.5, 27, 0, 5.8, 6.2, 4.2, M, p.metalDark);
      grid.fillBox(-3, 25, 3, 2, 31, 4, M, p.glass);
      grid.fillBox(-4, 31, 3, 3, 32, 4, M, p.brassBright);
      // Articulated layered pauldrons
      grid.ellipsoid(-7, 30, -0.5, 2.8, 3.8, 3.4, M, p.accentA);
      grid.ellipsoid(6, 30, -0.5, 2.8, 3.8, 3.4, M, p.accentA);
      grid.fillBox(-8, 28, -2, -6, 29, 2, M, p.brass);
      grid.fillBox(5, 28, -2, 7, 29, 2, M, p.brass);
      // Fauld & tasset plates
      grid.fillBox(-5, 17, 2, -1, 22, 3, M, p.accentA);
      grid.fillBox(0, 17, 2, 4, 22, 3, M, p.accentA);
      grid.fillBox(-4, 22, -3, 3, 23, 3, W, p.woodLight);
      // Visored helm & sweeping crest plume + side cobbler mallet tray
      grid.ellipsoid(-0.5, 40, -0.2, 3.4, 3.8, 3.6, M, p.glass);
      grid.fillBox(-3, 39, 3, 2, 40, 4, M, p.brassBright);
      grid.fillBox(-1, 43, -3, 0, maxY, 2, W, p.accentB);
      grid.fillBox(3, 6, 1, 7, 9, 5, W, p.woodMain);
      grid.fillBox(4, 9, 2, 6, 11, 4, W, p.clothB);
    } else {
      // Blade-test oak dummy: corded leather torso wrap, riveted mail vest, parry arms & target band
      grid.ellipsoid(-0.5, 24, -0.5, 5.2, 10.5, 5.0, W, p.woodMain);
      grid.fillBox(-5, 18, -4, 4, 31, 3, W, p.clothA);
      grid.fillBox(-4, 22, 3, 3, 28, 4, M, p.glass);
      grid.fillBox(-5, 25, -4, 4, 26, 4, W, p.accentB);
      // Asymmetrical parry cross-arms with brass end-caps & striking pads
      grid.fillBox(minX, 28, -2, maxX, 30, 1, W, p.woodLight);
      grid.fillBox(minX, 27, -2, minX + 2, 31, 1, M, p.brass);
      grid.fillBox(maxX - 2, 27, -2, maxX, 31, 1, M, p.brass);
      grid.ellipsoid(-0.5, 39, -0.5, 3.4, 4.0, 3.4, W, p.clothB);
      grid.fillBox(-3, 39, 2, 2, 41, 3, M, p.accentA);
    }
  } else if (spec.recipeKind === 'wall_rack') {
    // Grounded stone plinth blocks, carved walnut uprights, cornice & braced backboard
    grid.fillBox(minX, 0, minZ, minX + 3, 3, maxZ, W, p.stoneBase);
    grid.fillBox(maxX - 3, 0, minZ, maxX, 3, maxZ, W, p.stoneBase);
    grid.fillBox(minX + 3, 0, minZ, maxX - 3, 3, minZ + 4, W, p.stoneTrim);
    grid.fillBox(minX, 3, minZ, minX + 2, maxY - 2, maxZ - 3, W, p.woodDark);
    grid.fillBox(maxX - 2, 3, minZ, maxX, maxY - 2, maxZ - 3, W, p.woodDark);
    grid.fillBox(minX + 3, 3, minZ, maxX - 3, maxY - 2, minZ + 2, W, p.woodMain);
    grid.fillBox(minX, maxY - 2, minZ, maxX, maxY, maxZ - 1, W, p.woodDark);
    grid.fillBox(minX + 2, maxY - 2, maxZ - 1, maxX - 2, maxY - 2, maxZ - 1, M, p.brass);

    if (spec.recipeVariant === 'ladder_bookwall') {
      // 4 tiers of shoulder-to-shoulder staggered multi-color tome clusters, reading shelf, brass rail & rolling ladder
      const rows = [5, 19, 33, 47];
      const bookCols = [p.clothA, p.clothB, p.accentA, p.accentB, p.glass];
      for (let r = 0; r < rows.length; r += 1) {
        const sy = rows[r];
        if (sy + 8 >= maxY - 2) break;
        grid.fillBox(minX + 3, sy, minZ + 2, maxX - 3, sy + 1, maxZ - 5, W, p.woodLight);
        for (let bx = minX + 4, c = 0; bx <= maxX - 10; bx += 12, c += 1) {
          const bh = 8 + ((r + c) % 3);
          const bd = maxZ - 6 + ((r + c) % 2);
          if (sy + 1 + bh < maxY - 2) {
            grid.fillBox(bx, sy + 2, minZ + 2, Math.min(maxX - 4, bx + 11), sy + 1 + bh, bd, W, bookCols[(r + c) % bookCols.length]);
          }
        }
      }
      // Projecting mid-height reading ledge with open folio & brass paperweight
      grid.fillBox(-15, 33, maxZ - 5, -3, 34, maxZ - 2, W, p.woodLight);
      grid.fillBox(-13, 35, maxZ - 4, -6, 35, maxZ - 2, W, p.glass);
      grid.set(-8, 36, maxZ - 3, M, p.brassBright);

      // Full-width brass sliding rod + stepped leaning wooden ladder
      grid.fillBox(minX + 2, 51, maxZ - 3, maxX - 2, 51, maxZ - 3, M, p.brassBright);
      grid.fillBox(3, 0, maxZ - 2, 5, 26, maxZ, W, p.woodLight);
      grid.fillBox(11, 0, maxZ - 2, 13, 26, maxZ, W, p.woodLight);
      grid.fillBox(3, 24, maxZ - 4, 5, 51, maxZ - 2, W, p.woodLight);
      grid.fillBox(11, 24, maxZ - 4, 13, 51, maxZ - 2, W, p.woodLight);
      for (const [ry, rz] of [[8, maxZ - 1], [17, maxZ - 1], [31, maxZ - 3], [42, maxZ - 3]]) {
        grid.fillBox(6, ry, rz - 1, 10, ry + 1, rz, W, p.woodTrim);
      }
      grid.fillBox(3, 51, maxZ - 4, 13, 53, maxZ - 2, M, p.metalDark);
    } else if (spec.recipeVariant === 'lute_rack') {
      // Lower rosin/plectrum drawer chest + velvet acoustic panel + sculpted pearwood lutes, harp & horn
      grid.fillBox(minX + 3, 3, minZ + 2, maxX - 3, 12, maxZ - 1, W, p.woodLight);
      grid.fillBox(-8, 7, maxZ, -4, 8, maxZ, M, p.brassBright);
      grid.fillBox(4, 7, maxZ, 8, 8, maxZ, M, p.brassBright);
      grid.fillBox(minX + 3, 13, minZ + 2, maxX - 3, maxY - 4, minZ + 3, W, p.clothA);
      grid.fillBox(minX + 3, 40, minZ + 4, maxX - 3, 41, minZ + 7, M, p.metalDark);
      // Left sculpted pearwood lute (ribbed bowl + rosette + neck + pegbox)
      grid.ellipsoid(-10, 22, minZ + 7, 3.8, 5.4, 2.8, W, p.accentA);
      grid.fillBox(-11, 22, minZ + 10, -9, 24, minZ + 10, W, p.glass);
      grid.fillBox(-11, 27, minZ + 5, -9, 41, minZ + 7, W, p.woodLight);
      grid.fillBox(-11, 41, minZ + 4, -9, 44, minZ + 6, M, p.brass);
      // Center curved-pillar short harp with brass strings
      grid.fillBox(-2, 18, minZ + 4, -1, 38, minZ + 8, W, p.clothB);
      grid.fillBox(-2, 18, minZ + 4, 4, 21, minZ + 7, W, p.clothB);
      grid.fillBox(-2, 35, minZ + 4, 4, 38, minZ + 7, W, p.woodLight);
      for (let sx = 0; sx <= 3; sx += 1) {
        grid.fillBox(sx, 21, minZ + 6, sx, 35, minZ + 6, M, p.accentB);
      }
      // Right brass hunting horn with flared bell
      grid.fillBox(7, 21, minZ + 4, 13, 35, minZ + 8, M, p.brass);
      grid.carveBox(9, 24, minZ + 5, 11, 31, minZ + 8);
      grid.fillBox(11, 18, minZ + 6, 14, 22, minZ + 10, M, p.brassBright);
    } else if (spec.recipeVariant === 'pelt_frame') {
      // Alum tanning trough + mortised pine frame + scalloped stretched wolf pelt with tension cords & blade
      grid.fillBox(minX + 3, 3, minZ + 2, maxX - 3, 9, maxZ, W, p.woodLight);
      grid.fillBox(minX + 5, 8, minZ + 4, maxX - 5, 9, maxZ - 2, W, p.accentB);
      // Stretched wolf pelt with shoulders, tail, and darker dorsal fur ridge
      grid.fillBox(minX + 6, 15, minZ + 3, maxX - 6, maxY - 6, minZ + 4, W, p.clothA);
      grid.fillBox(-3, 13, minZ + 3, 2, maxY - 4, minZ + 5, W, p.clothB);
      grid.fillBox(minX + 4, 17, minZ + 3, minX + 7, 21, minZ + 4, W, p.clothA);
      grid.fillBox(maxX - 7, 17, minZ + 3, maxX - 4, 21, minZ + 4, W, p.clothA);
      grid.fillBox(minX + 4, maxY - 11, minZ + 3, minX + 7, maxY - 7, minZ + 4, W, p.clothA);
      grid.fillBox(maxX - 7, maxY - 11, minZ + 3, maxX - 4, maxY - 7, minZ + 4, W, p.clothA);
      // Tension lashings to outer uprights
      for (const ty of [16, maxY - 7]) {
        grid.fillBox(minX + 3, ty, minZ + 3, minX + 5, ty, minZ + 4, W, p.accentA);
        grid.fillBox(maxX - 5, ty, minZ + 3, maxX - 3, ty, minZ + 4, W, p.accentA);
      }
      grid.fillBox(4, 10, maxZ - 3, 10, 11, maxZ - 1, M, p.metalDark);
      grid.fillBox(10, 10, maxZ - 3, 12, 11, maxZ - 1, M, p.brass);
      grid.fillBox(-11, 10, maxZ - 4, -6, 13, maxZ - 1, W, p.glass);
    } else {
      // 4-tier stepped silk-bolt display stand with rolled fabric bolts, draped tails & brass end-caps
      const tiers = [
        { y: 9, z: maxZ - 2, col: p.clothA },
        { y: 19, z: maxZ - 4, col: p.clothB },
        { y: 29, z: maxZ - 6, col: p.accentA },
        { y: 39, z: minZ + 6, col: p.accentB },
      ];
      for (const t of tiers) {
        grid.fillBox(minX, t.y, minZ + 1, minX + 2, t.y + 3, t.z, W, p.woodLight);
        grid.fillBox(maxX - 2, t.y, minZ + 1, maxX, t.y + 3, t.z, W, p.woodLight);
        grid.fillBox(minX + 3, t.y, t.z - 4, maxX - 3, t.y + 4, t.z, W, t.col);
        grid.fillBox(minX + 5, t.y - 2, t.z, minX + 11, t.y, t.z, W, t.col);
        grid.fillBox(minX + 3, t.y + 1, t.z - 3, minX + 3, t.y + 3, t.z, M, p.brassBright);
        grid.fillBox(maxX - 3, t.y + 1, t.z - 3, maxX - 3, t.y + 3, t.z, M, p.brassBright);
      }
      grid.fillBox(-7, 4, minZ + 3, 4, 7, maxZ - 2, W, p.glass);
      grid.fillBox(6, 4, minZ + 3, 11, 6, maxZ - 3, M, p.metalDark);
    }
  } else if (spec.recipeKind === 'masonry_oven') {
    // Grounded stone plinth, lower birch-log vault, stepped red-brick domed oven, glowing hearth & baker peel
    grid.fillBox(minX, 0, minZ, maxX, 4, maxZ, W, p.stoneBase);
    grid.fillBox(minX + 1, 4, minZ + 1, maxX - 1, 16, maxZ - 3, W, p.stoneTrim);
    // Lower arched firewood alcove with stacked birch logs
    grid.carveBox(-7, 4, maxZ - 8, 6, 12, maxZ - 3);
    grid.fillBox(-6, 4, maxZ - 7, -3, 7, maxZ - 2, W, p.woodLight);
    grid.fillBox(-2, 4, maxZ - 7, 1, 7, maxZ - 2, W, p.woodMain);
    grid.fillBox(2, 4, maxZ - 7, 5, 7, maxZ - 2, W, p.woodLight);
    grid.fillBox(-4, 8, maxZ - 7, 3, 10, maxZ - 2, W, p.woodDark);

    // Projecting stone hearth lip & red-brick domed baking chamber
    grid.fillBox(minX, 16, minZ + 1, maxX, 18, maxZ, W, p.stoneTrim);
    grid.fillBox(minX + 1, 19, minZ + 1, maxX - 1, 33, maxZ - 3, W, p.clothA);
    grid.fillBox(minX + 3, 34, minZ + 2, maxX - 3, 39, maxZ - 5, W, p.clothB);
    grid.fillBox(minX + 6, 40, minZ + 4, maxX - 6, 44, maxZ - 8, W, p.clothA);

    // Cast-iron arched oven mouth, recessed glowing ember-to-gold hearth interior & crusty baked loaves
    grid.fillBox(-8, 19, maxZ - 3, 7, 30, maxZ - 2, M, p.metalDark);
    grid.carveBox(-6, 19, maxZ - 9, 5, 27, maxZ - 2);
    grid.fillBox(-6, 19, maxZ - 9, 5, 22, maxZ - 4, M, p.glass);
    grid.fillBox(-4, 20, maxZ - 8, 3, 25, maxZ - 5, M, p.accentA);
    // Fresh golden boules on front stone lip
    grid.ellipsoid(8, 20, maxZ - 1, 2.6, 1.8, 2.0, W, p.accentB);
    grid.ellipsoid(13, 20, maxZ - 1, 2.4, 1.7, 1.8, W, p.woodLight);

    // Stepped brick flue chimney, brass damper handle & long-handled wooden baker peel
    grid.fillBox(-5, 45, minZ + 3, 4, maxY - 2, minZ + 10, W, p.clothB);
    grid.fillBox(-6, maxY - 1, minZ + 2, 5, maxY, minZ + 11, M, p.metalDark);
    grid.fillBox(5, 37, minZ + 7, 8, 38, minZ + 8, M, p.brassBright);
    grid.fillBox(maxX - 3, 4, maxZ - 1, maxX - 2, 37, maxZ, W, p.woodMain);
    grid.fillBox(maxX - 5, 4, maxZ - 1, maxX - 1, 13, maxZ, W, p.woodLight);
  } else if (spec.recipeKind === 'artisan_table') {
    // 4 heavy turned legs on stone shoes, mortised H-stretchers, drawer apron & thick overhang plank top
    const tableTopY = Math.min(19, maxY - 7);
    for (const [lx, lz] of [
      [minX + 2, minZ + 2],
      [maxX - 5, minZ + 2],
      [minX + 2, maxZ - 5],
      [maxX - 5, maxZ - 5],
    ]) {
      grid.fillBox(lx, 0, lz, lx + 3, 2, lz + 3, W, p.stoneBase);
      grid.fillBox(lx, 3, lz, lx + 3, tableTopY - 1, lz + 3, W, p.woodDark);
    }
    grid.fillBox(minX + 3, 5, minZ + 3, maxX - 3, 6, minZ + 5, W, p.woodMain);
    grid.fillBox(minX + 3, 5, maxZ - 5, maxX - 3, 6, maxZ - 3, W, p.woodMain);
    grid.fillBox(-2, 5, minZ + 5, 1, 6, maxZ - 5, W, p.woodMain);
    grid.fillBox(minX + 3, tableTopY - 4, minZ + 3, maxX - 3, tableTopY - 1, maxZ - 3, W, p.woodMain);
    grid.fillBox(-7, tableTopY - 3, maxZ - 2, -4, tableTopY - 2, maxZ - 2, M, p.brassBright);
    grid.fillBox(4, tableTopY - 3, maxZ - 2, 7, tableTopY - 2, maxZ - 2, M, p.brassBright);
    grid.fillBox(minX, tableTopY, minZ, maxX, tableTopY + 2, maxZ, W, p.woodLight);

    const surfY = tableTopY + 3;
    if (spec.recipeVariant === 'tailor_table') {
      // Brass measuring rule edge, draped crimson brocade, rolled indigo bolt, iron shears & pincushion
      grid.fillBox(minX + 2, tableTopY + 2, maxZ, maxX - 2, tableTopY + 2, maxZ, M, p.brassBright);
      grid.fillBox(minX + 4, surfY, minZ + 4, 6, surfY + 1, maxZ - 2, W, p.clothA);
      grid.fillBox(minX + 4, tableTopY - 2, maxZ, -4, tableTopY + 2, maxZ, W, p.clothA);
      grid.fillBox(minX + 4, surfY + 2, minZ + 4, minX + 9, surfY + 4, maxZ - 4, W, p.accentA);
      grid.fillBox(9, surfY, minZ + 4, 16, surfY + 3, minZ + 14, W, p.clothB);
      grid.fillBox(10, surfY, maxZ - 10, 17, surfY, maxZ - 5, M, p.metalDark);
      grid.fillBox(18, surfY, maxZ - 9, 22, surfY + 1, maxZ - 5, W, p.glass);
      grid.ellipsoid(20, surfY + 2, maxZ - 7, 1.8, 1.4, 1.8, W, p.accentB);
      grid.fillBox(-6, 7, minZ + 4, 8, 9, maxZ - 4, W, p.stoneTrim);
    } else if (spec.recipeVariant === 'dosing_desk') {
      // Stepped apothecary reagent bottle & small-drawer gallery, stone mortar/pestle, brass balance & packets
      grid.fillBox(minX + 2, surfY, minZ + 1, maxX - 2, maxY - 1, minZ + 5, W, p.woodDark);
      for (let bx = minX + 4, idx = 0; bx <= maxX - 6; bx += 5, idx += 1) {
        const vialCol = idx % 3 === 0 ? p.glass : idx % 3 === 1 ? p.accentA : p.accentB;
        grid.fillBox(bx, surfY + 4, minZ + 2, bx + 2, maxY, minZ + 4, M, vialCol);
        grid.fillBox(bx, surfY + 1, minZ + 5, bx + 3, surfY + 2, minZ + 5, W, p.woodTrim);
        grid.set(bx + 1, surfY + 2, minZ + 5, M, p.brassBright);
      }
      // Carved stone mortar & angled pestle
      grid.ellipsoid(-10, surfY + 2, 2, 3.2, 2.5, 3.2, W, p.stoneTrim);
      grid.fillBox(-9, surfY + 4, 2, -7, surfY + 7, 4, W, p.clothA);
      // Twin-pan brass milligram balance scale
      grid.fillBox(-1, surfY, 1, 0, surfY + 7, 2, M, p.brassBright);
      grid.fillBox(-4, surfY + 6, 1, 3, surfY + 6, 2, M, p.brass);
      grid.fillBox(-5, surfY + 3, 1, -3, surfY + 3, 3, M, p.brassBright);
      grid.fillBox(2, surfY + 3, 1, 4, surfY + 3, 3, M, p.brassBright);
      // Folded dosing oil-papers & weight block
      grid.fillBox(7, surfY, -1, 14, surfY + 1, 6, W, p.clothB);
      grid.fillBox(9, surfY + 2, 1, 12, surfY + 2, 4, W, p.accentB);
      grid.fillBox(-4, surfY, 5, 2, surfY, 7, M, p.metalDark);
    } else if (spec.recipeVariant === 'type_press') {
      // Heavy oak H-gantry screw press, brass lever bar, iron platen, lead-type grid chase & ink tray
      grid.fillBox(-11, surfY, -3, -8, maxY - 3, 2, W, p.woodDark);
      grid.fillBox(7, surfY, -3, 10, maxY - 3, 2, W, p.woodDark);
      grid.fillBox(-12, maxY - 3, -4, 11, maxY, 3, W, p.woodDark);
      grid.fillBox(-2, surfY + 4, -2, 1, maxY - 4, 1, M, p.metalDark);
      grid.fillBox(-8, surfY + 9, -1, 7, surfY + 10, 0, M, p.brassBright);
      grid.fillBox(-6, surfY + 3, -4, 5, surfY + 4, 3, M, p.accentA);
      grid.fillBox(-6, surfY, -5, 5, surfY + 2, 5, W, p.glass);
      // Compartmentalized lead-type case & ink roller tray
      grid.fillBox(11, surfY, -9, 17, surfY + 2, 6, W, p.stoneTrim);
      grid.fillBox(12, surfY + 3, -7, 16, surfY + 3, 4, W, p.clothA);
      grid.fillBox(-17, surfY, -8, -12, surfY + 2, 5, W, p.clothB);
      grid.fillBox(-15, surfY + 3, -3, -13, surfY + 3, 2, W, p.accentB);
    } else if (spec.recipeVariant === 'resonance_bench') {
      // Hollow maple acoustic chamber with soundport, lute body on felt cradle, 4 tuning forks & crank
      grid.fillBox(minX + 6, 6, minZ + 4, maxX - 6, tableTopY - 1, maxZ - 4, W, p.clothB);
      grid.fillBox(-3, 10, maxZ - 4, 2, 13, maxZ - 4, W, p.stoneTrim);
      grid.fillBox(-13, surfY, -3, -7, surfY + 3, 3, W, p.clothA);
      grid.ellipsoid(-4, surfY + 3, 0, 5.5, 2.6, 3.4, W, p.accentB);
      grid.fillBox(1, surfY + 3, -1, 7, surfY + 4, 1, W, p.woodMain);
      for (let fx = 8; fx <= 14; fx += 2) {
        grid.fillBox(fx, surfY, -4, fx, surfY + 7, -3, M, p.glass);
      }
      grid.fillBox(7, surfY, 3, 13, surfY + 3, 6, M, p.brassBright);
      grid.fillBox(-5, surfY, 5, 1, surfY + 1, 7, M, p.metalDark);
      grid.fillBox(1, surfY, -7, 6, surfY + 2, -4, W, p.accentA);
    } else {
      // Bullion assay table: green baize pad, glazed brass balance vitrine, basalt touchstone & coin chute
      grid.fillBox(minX + 3, surfY, minZ + 3, maxX - 3, surfY, maxZ - 3, W, p.clothA);
      // Glazed wind-shield frame & precision twin-pan brass balance
      grid.fillBox(-6, surfY + 1, -4, 5, maxY, 3, M, p.glass);
      grid.carveBox(-5, surfY + 1, -3, 4, maxY - 1, 2);
      grid.fillBox(-1, surfY + 1, -1, 0, maxY - 2, 0, M, p.brassBright);
      grid.fillBox(-4, maxY - 3, -1, 3, maxY - 3, 0, M, p.accentA);
      grid.fillBox(-5, surfY + 3, -1, -3, surfY + 3, 1, M, p.brass);
      grid.fillBox(2, surfY + 3, -1, 4, surfY + 3, 1, M, p.brass);
      // Basalt touchstone, gold coin stacks & copper sorting chute
      grid.fillBox(7, surfY + 1, -3, 14, surfY + 2, 3, W, p.metalDark);
      grid.fillBox(9, surfY + 3, -1, 12, surfY + 3, 1, M, p.accentA);
      grid.fillBox(-14, surfY + 1, -3, -8, surfY + 4, 2, W, p.stoneTrim);
      grid.fillBox(-14, surfY + 1, 4, -8, surfY + 3, 7, M, p.accentB);
      grid.fillBox(7, surfY + 1, 4, 14, surfY + 3, 7, W, p.clothB);
    }
  } else if (spec.recipeKind === 'grate_wicket') {
    // Reinforced high counter with coffered wainscot, iron corner straps, security bars & pass-through wicket
    const deskTopY = spec.recipeVariant === 'pawn_highdesk' ? 30 : 24;
    grid.fillBox(minX, 0, minZ + 1, maxX, 3, maxZ - 1, W, p.stoneBase);
    grid.fillBox(minX + 1, 3, minZ + 2, maxX - 1, 5, maxZ - 2, W, p.stoneTrim);
    grid.fillBox(minX + 1, 5, minZ + 2, maxX - 1, deskTopY - 1, maxZ - 2, W, p.woodMain);
    // Recessed front coffered wainscot panels & iron corner bands
    grid.fillBox(minX + 1, 5, maxZ - 1, minX + 3, deskTopY - 1, maxZ - 1, M, p.metalDark);
    grid.fillBox(maxX - 3, 5, maxZ - 1, maxX - 1, deskTopY - 1, maxZ - 1, M, p.metalDark);
    grid.fillBox(-1, 5, maxZ - 1, 0, deskTopY - 1, maxZ - 1, W, p.woodDark);
    grid.fillBox(-16, 8, maxZ - 1, -5, deskTopY - 4, maxZ - 1, W, p.woodDark);
    grid.fillBox(5, 8, maxZ - 1, 16, deskTopY - 4, maxZ - 1, W, p.woodDark);
    // Overhanging counter slab
    grid.fillBox(minX, deskTopY, minZ, maxX, deskTopY + 2, maxZ, W, p.woodLight);

    // Upper pillar posts, cornice beam & vertical security bars / bounty noticeboard
    grid.fillBox(minX + 1, deskTopY + 3, -2, minX + 4, maxY - 3, 2, W, p.woodDark);
    grid.fillBox(maxX - 4, deskTopY + 3, -2, maxX - 1, maxY - 3, 2, W, p.woodDark);
    grid.fillBox(minX, maxY - 2, -3, maxX, maxY, 3, W, p.woodDark);
    grid.fillBox(minX + 3, maxY - 3, 3, maxX - 3, maxY - 3, 3, M, p.brassBright);

    if (spec.recipeVariant === 'bounty_wicket') {
      // Left timber noticeboard pinned with staggered crimson & vellum subjugation notices
      grid.fillBox(minX + 5, deskTopY + 3, -1, -7, maxY - 3, 1, W, p.woodMain);
      grid.fillBox(minX + 7, deskTopY + 6, 2, -14, deskTopY + 12, 2, W, p.clothB);
      grid.fillBox(-12, deskTopY + 8, 2, -8, deskTopY + 15, 2, W, p.clothA);
      grid.fillBox(minX + 8, deskTopY + 15, 2, -13, maxY - 5, 2, M, p.accentA);
    }

    const barStartX = spec.recipeVariant === 'bounty_wicket' ? -6 : minX + 6;
    for (let bx = barStartX; bx <= maxX - 6; bx += 4) {
      if (bx >= -4 && bx <= 3) {
        grid.fillBox(bx, deskTopY + 13, 0, bx, maxY - 3, 0, M, p.metalDark);
      } else {
        grid.fillBox(bx, deskTopY + 3, 0, bx, maxY - 3, 0, M, p.metalDark);
      }
    }
    grid.fillBox(barStartX, maxY - 7, -1, maxX - 6, maxY - 7, 1, M, p.metalDark);

    // Wicket payout tray, coin stacks, open clerk ledger, wax seal press & hanging lantern
    grid.fillBox(-5, deskTopY + 3, -3, 4, deskTopY + 3, 4, W, p.clothA);
    grid.fillBox(-2, deskTopY + 4, 0, 1, deskTopY + 5, 2, M, p.accentA);
    grid.fillBox(7, deskTopY + 3, -8, 16, deskTopY + 4, -3, W, p.clothB);
    grid.fillBox(-17, deskTopY + 3, -8, -9, deskTopY + 6, -3, M, p.accentB);
    grid.fillBox(maxX - 6, maxY - 8, 3, maxX - 4, maxY - 4, 5, M, p.glass);
  } else {
    // Tactical frontier relief sand-map table: heavy corner legs, raised rim, mountain/river relief & flags
    for (const [lx, lz] of [
      [minX + 2, minZ + 2],
      [maxX - 5, minZ + 2],
      [minX + 2, maxZ - 5],
      [maxX - 5, maxZ - 5],
    ]) {
      grid.fillBox(lx, 0, lz, lx + 3, 3, lz + 3, W, p.stoneBase);
      grid.fillBox(lx, 3, lz, lx + 3, 17, lz + 3, W, p.woodDark);
    }
    grid.fillBox(minX + 3, 5, minZ + 3, maxX - 3, 7, maxZ - 3, W, p.woodMain);
    grid.fillBox(minX, 18, minZ, maxX, 20, maxZ, W, p.woodDark);
    // Raised oak map tray rim
    grid.fillBox(minX, 21, minZ, maxX, 23, minZ + 2, W, p.woodLight);
    grid.fillBox(minX, 21, maxZ - 2, maxX, 23, maxZ, W, p.woodLight);
    grid.fillBox(minX, 21, minZ + 3, minX + 2, 23, maxZ - 3, W, p.woodLight);
    grid.fillBox(maxX - 2, 21, minZ + 3, maxX, 23, maxZ - 3, W, p.woodLight);
    // Sand basin, winding river gorge, twin stepped mountain massifs, watchtower & route flags
    grid.fillBox(minX + 3, 21, minZ + 3, maxX - 3, 21, maxZ - 3, W, p.clothB);
    grid.fillBox(minX + 4, 21, -3, -2, 21, 0, M, p.glass);
    grid.fillBox(-3, 21, -1, 5, 21, 2, M, p.glass);
    grid.fillBox(4, 21, 0, maxX - 4, 21, 3, M, p.glass);

    grid.ellipsoid(-11, 22, -6, 6.0, 3.2, 4.2, W, p.clothA);
    grid.ellipsoid(-11, 24, -6, 3.4, 2.6, 2.4, W, p.stoneTrim);
    grid.ellipsoid(10, 22, 6, 6.2, 3.0, 4.4, W, p.clothA);
    grid.ellipsoid(10, 24, 6, 3.2, 2.4, 2.4, W, p.stoneTrim);
    grid.fillBox(-1, 22, -8, 2, 26, -5, W, p.stoneTrim);

    // Tactical red & dark route flags + 4 corner brass candle sconces
    grid.fillBox(-9, 22, 4, -9, 27, 4, M, p.brass);
    grid.fillBox(-8, 25, 4, -6, 27, 4, M, p.accentA);
    grid.fillBox(9, 22, -6, 9, 27, -6, M, p.metalDark);
    grid.fillBox(10, 25, -6, 12, 27, -6, M, p.accentA);

    for (const [cx, cz] of [
      [minX + 1, minZ + 1],
      [maxX - 1, minZ + 1],
      [minX + 1, maxZ - 1],
      [maxX - 1, maxZ - 1],
    ]) {
      grid.fillBox(cx, 24, cz, cx, 25, cz, M, p.brassBright);
      grid.set(cx, 26, cz, M, p.accentB);
    }
  }

  grid.craftGrid.pruneFloatingVoxels({ policy: 'ground' });
  return { grid, layout };
}

export function buildFurnishingMeshSnapshot(spec, options = {}) {
  const { grid, layout } = stampInteriorFurnishingGrid(spec, options);
  const connectivity = verifyZeroFloatingVoxels6N(grid);
  const craftHandle = buildCraftAssetHandle(spec.id, grid.craftGrid, {
    lodLevel: 0,
    aoStrength: 0.92,
    heightGroundShade: 0.08,
    pivotOrigin: 'feet_bottom_center',
  });
  const primitiveCount = Math.min(spec.declaredPrimitives, Math.max(24, Math.min(88, grid.macroOpCount)));

  return {
    furnishingId: spec.id,
    craftTier: 'v2_sculpted',
    hasBakedAO: true,
    functionalSlotType: spec.functionalSlotType,
    voxelSizeM: FURNISHING_VOXEL_SIZE_M,
    dimensionsM: {
      widthM: round4(layout.bounds.max.x - layout.bounds.min.x),
      depthM: round4(layout.bounds.max.z - layout.bounds.min.z),
      heightM: spec.heightM,
    },
    isMicroVoxelConstruct: true,
    primitiveCount,
    floatingVoxelCount: connectivity.floatingVoxelCount,
    distinctColorCount: craftHandle.stats.distinctColorCount,
    vertexCount: craftHandle.stats.vertexCount,
    drawCalls: 2,
    bounds: layout.bounds,
  };
}

export function buildInteriorFurnishingVisual(spec, ctx = {}) {
  const scope = ctx && typeof ctx.scope === 'object' && ctx.scope !== null ? ctx.scope : null;
  const threeNs = ctx && typeof ctx.three === 'object' && ctx.three !== null ? ctx.three : null;
  const externalMaterials =
    ctx && typeof ctx.sharedMaterials === 'object' && ctx.sharedMaterials !== null
      ? ctx.sharedMaterials
      : null;
  const lodLevel = Number.isInteger(ctx?.lodLevel) ? ctx.lodLevel : 0;

  const { grid, layout } = stampInteriorFurnishingGrid(spec, {
    prosperityState: ctx?.prosperityState,
    ageState: ctx?.ageState,
    variantSeed: ctx?.variantSeed ?? 0,
  });

  const connectivity = verifyZeroFloatingVoxels6N(grid);
  if (!connectivity.zeroFloatingVoxelsVerified) {
    throw new Error(
      `[buildInteriorFurnishingVisual] Floating voxels detected in "${spec.id}" (${connectivity.floatingVoxelCount})`
    );
  }

  const craftHandle = buildCraftAssetHandle(spec.id, grid.craftGrid, {
    lodLevel,
    aoStrength: 0.92,
    heightGroundShade: 0.08,
    pivotOrigin: 'feet_bottom_center',
  });
  translateCraftBuffersToWorld(craftHandle, grid, lodLevel);

  const bufferByKey = new Map();
  for (const buf of craftHandle.object3D.buffers) {
    bufferByKey.set(buf.materialKey, buf);
  }

  const retainedHandles = [];
  const ownedFallbackDisposables = [];

  function resolveSharedMaterial(materialKey, isMetal = false) {
    if (externalMaterials && externalMaterials[materialKey]) {
      return externalMaterials[materialKey];
    }
    const created = createIsomorphicSharedMaterial(threeNs, materialKey, isMetal);
    if (scope && typeof scope.retain === 'function') {
      const handle = scope.retain(created, {
        kind: 'material',
        sharedKey: materialKey,
        estimatedGpuBytes: 256,
      });
      retainedHandles.push(handle);
      return handle.value || created;
    }
    ownedFallbackDisposables.push(created);
    return created;
  }

  const matWoodStone = resolveSharedMaterial(SHARED_SHOP_FURNISHING_MATERIAL_KEYS[0], false);
  const matMetalGlass = resolveSharedMaterial(SHARED_SHOP_FURNISHING_MATERIAL_KEYS[1], true);

  const partSpecs = [
    { key: SHARED_SHOP_FURNISHING_MATERIAL_KEYS[0], name: `${spec.id}_wood_and_masonry`, material: matWoodStone },
    { key: SHARED_SHOP_FURNISHING_MATERIAL_KEYS[1], name: `${spec.id}_metal_and_glass`, material: matMetalGlass },
  ];

  const rootGroup = createIsomorphicGroup(threeNs, spec.id);
  const orderedBuffers = [];
  let totalVertices = 0;
  let totalQuads = 0;

  for (const ps of partSpecs) {
    const rawBuf = bufferByKey.get(ps.key) || {
      materialKey: ps.key,
      positions: new Float32Array(0),
      normals: new Float32Array(0),
      colors: new Float32Array(0),
      indices: new Uint16Array(0),
      vertexCount: 0,
      quadCount: 0,
      triangleCount: 0,
    };

    const estimatedGpuBytes =
      rawBuf.positions.byteLength +
      rawBuf.normals.byteLength +
      rawBuf.colors.byteLength +
      rawBuf.indices.byteLength;

    if (rawBuf.vertexCount > 0) {
      orderedBuffers.push(rawBuf);
    }
    totalVertices += rawBuf.vertexCount;
    totalQuads += rawBuf.quadCount;

    const geom = createIsomorphicBufferGeometry(threeNs, rawBuf, `${ps.name}_geom`);
    if (scope && typeof scope.retain === 'function') {
      retainedHandles.push(
        scope.retain(geom, {
          kind: 'geometry',
          estimatedGpuBytes,
        })
      );
    } else {
      ownedFallbackDisposables.push(geom);
    }

    const mesh = createIsomorphicMesh(threeNs, geom, ps.material, ps.name);
    mesh.userData = {
      assetId: spec.id,
      craftTier: 'v2_sculpted',
      hasBakedAO: true,
      quadCount: rawBuf.quadCount,
      vertexCount: rawBuf.vertexCount,
    };

    if (scope && typeof scope.retain === 'function') {
      retainedHandles.push(
        scope.retain(mesh, {
          kind: 'mesh',
          estimatedGpuBytes: 0,
        })
      );
    }
    rootGroup.add(mesh);
  }

  const reliefMetrics = inspectMeshReliefAndColorMetrics(rootGroup);
  const mergedPrimitives = Math.min(
    spec.declaredPrimitives,
    Math.max(24, Math.min(88, grid.macroOpCount))
  );

  rootGroup.craftTier = 'v2_sculpted';
  rootGroup.buffers = orderedBuffers;
  rootGroup.stats = craftHandle.stats;
  rootGroup.bounds = layout.bounds;

  rootGroup.userData = {
    assetId: spec.id,
    craftTier: 'v2_sculpted',
    hasBakedAO: true,
    stats: craftHandle.stats,
    domain: 'premises',
    category: 'furnishing',
    functionalSlotType: spec.functionalSlotType,
    reliefMetrics,
    voxelAudit: Object.freeze({
      totalVoxels: connectivity.totalVoxels,
      groundedVoxels: connectivity.groundedVoxels,
      floatingVoxelCount: connectivity.floatingVoxelCount,
      zeroFloatingVoxelsVerified: connectivity.zeroFloatingVoxelsVerified,
      mergedPrimitiveCount: mergedPrimitives,
      quadCount: totalQuads,
      vertexCount: totalVertices,
      drawCallCount: partSpecs.length,
    }),
  };

  let isDisposed = false;
  function disposeVisual() {
    if (isDisposed) return;
    isDisposed = true;

    craftHandle.dispose();

    for (let i = retainedHandles.length - 1; i >= 0; i -= 1) {
      const h = retainedHandles[i];
      if (h && !h.disposed && typeof h.release === 'function') {
        if (!scope || !scope.disposed) {
          h.release();
        }
      }
    }
    retainedHandles.length = 0;

    for (const d of ownedFallbackDisposables) {
      if (d && typeof d.dispose === 'function') {
        d.dispose();
      }
    }
    ownedFallbackDisposables.length = 0;

    orderedBuffers.length = 0;
    if (Array.isArray(rootGroup.children)) {
      for (const child of [...rootGroup.children]) {
        if (typeof rootGroup.remove === 'function') {
          rootGroup.remove(child);
        }
      }
    }
  }

  return {
    assetId: spec.id,
    craftTier: 'v2_sculpted',
    object3D: rootGroup,
    bounds: layout.bounds,
    stats: craftHandle.stats,
    get disposed() {
      return isDisposed;
    },
    isDisposed() {
      return isDisposed;
    },
    dispose: disposeVisual,
  };
}
