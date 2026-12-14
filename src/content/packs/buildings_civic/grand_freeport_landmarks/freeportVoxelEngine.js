/**
 * @file src/content/packs/buildings_civic/grand_freeport_landmarks/freeportVoxelEngine.js
 * Wave 8 Track C Round C9 Subagent 1 (`pack_c9_grand_freeport_landmarks`):
 * Self-Contained Micro-Voxel Grid, 6-Connected BFS Ground-Support Pruner, 2D Greedy Quad
 * Mesher, and 10-Layer 4-Facade Monumental Freeport Architectural Sculptor.
 */

export const FREEPORT_VOXEL_M = 0.3;
export const PLINTH_TOP_VY = 7;
export const FREEPORT_FOUNDATION_MIN_Y = -2.4; // -(7 + 1) * 0.30m = -2.40m (strictly in [-2.5m, -2.25m])
const BAY_STEP_VOX = 4; // 4 * 0.30m = 1.20m structural pilaster & bay cadence

export const FREEPORT_SHARED_MATERIALS = Object.freeze([
  'voxel_masonry_matte_shared',
  'voxel_timber_matte_shared',
  'voxel_metal_bronze_shared',
  'voxel_window_emissive_shared',
]);

const MAT_STONE = 0;
const MAT_TIMBER = 1;
const MAT_BRONZE = 2;
const MAT_GLOW = 3;

const FACE_AXES = Object.freeze([
  Object.freeze({ d: 0, u: 2, v: 1, nx: 1, ny: 0, nz: 0, offset: 1, flipWinding: true }),
  Object.freeze({ d: 0, u: 2, v: 1, nx: -1, ny: 0, nz: 0, offset: 0, flipWinding: false }),
  Object.freeze({ d: 1, u: 0, v: 2, nx: 0, ny: 1, nz: 0, offset: 1, flipWinding: true }),
  Object.freeze({ d: 1, u: 0, v: 2, nx: 0, ny: -1, nz: 0, offset: 0, flipWinding: false }),
  Object.freeze({ d: 2, u: 0, v: 1, nx: 0, ny: 0, nz: 1, offset: 1, flipWinding: false }),
  Object.freeze({ d: 2, u: 0, v: 1, nx: 0, ny: 0, nz: -1, offset: 0, flipWinding: true }),
]);

export function hashVoxel3(x, y, z, seed = 0) {
  let h = (Math.imul(x | 0, 73856093) ^ Math.imul(y | 0, 19349663) ^ Math.imul(z | 0, 83492791) ^ Math.imul(seed | 0, 2654435761)) >>> 0;
  h ^= h >>> 13;
  h = Math.imul(h, 1274126177) >>> 0;
  h ^= h >>> 16;
  return (h >>> 0) / 4294967295;
}

export class FreeportVoxelVolume {
  constructor(sx, sy, sz) {
    this.sx = Math.max(12, sx | 0);
    this.sy = Math.max(12, sy | 0);
    this.sz = Math.max(12, sz | 0);
    this.strideZ = this.sx;
    this.strideY = this.sx * this.sz;
    const total = this.sx * this.sy * this.sz;
    this.data = new Uint32Array(total);
    this.mat = new Uint8Array(total);
  }

  get(vx, vy, vz) {
    const ix = Math.trunc(vx);
    const iy = Math.trunc(vy);
    const iz = Math.trunc(vz);
    if (ix < 0 || ix >= this.sx || iy < 0 || iy >= this.sy || iz < 0 || iz >= this.sz) return 0;
    return this.data[iy * this.strideY + iz * this.strideZ + ix];
  }

  getMat(vx, vy, vz) {
    const ix = Math.trunc(vx);
    const iy = Math.trunc(vy);
    const iz = Math.trunc(vz);
    if (ix < 0 || ix >= this.sx || iy < 0 || iy >= this.sy || iz < 0 || iz >= this.sz) return 0;
    return this.mat[iy * this.strideY + iz * this.strideZ + ix];
  }

  set(vx, vy, vz, colorHex, matIdx = 0) {
    const ix = Math.trunc(vx);
    const iy = Math.trunc(vy);
    const iz = Math.trunc(vz);
    if (ix < 0 || ix >= this.sx || iy < 0 || iy >= this.sy || iz < 0 || iz >= this.sz) return;
    const idx = iy * this.strideY + iz * this.strideZ + ix;
    const c = Number(colorHex) >>> 0;
    if (c === 0) {
      this.data[idx] = 0;
      this.mat[idx] = 0;
    } else {
      this.data[idx] = c;
      this.mat[idx] = matIdx & 0xff;
    }
  }

  box(x0, y0, z0, x1, y1, z1, colorOrFn, matIdx = 0) {
    const minX = Math.max(0, Math.trunc(Math.min(x0, x1)));
    const maxX = Math.min(this.sx - 1, Math.trunc(Math.max(x0, x1)));
    const minY = Math.max(0, Math.trunc(Math.min(y0, y1)));
    const maxY = Math.min(this.sy - 1, Math.trunc(Math.max(y0, y1)));
    const minZ = Math.max(0, Math.trunc(Math.min(z0, z1)));
    const maxZ = Math.min(this.sz - 1, Math.trunc(Math.max(z0, z1)));
    if (minX > maxX || minY > maxY || minZ > maxZ) return;

    const isFn = typeof colorOrFn === 'function';
    const fixedCol = isFn ? 0 : (Number(colorOrFn) >>> 0);
    const m = matIdx & 0xff;

    for (let vy = minY; vy <= maxY; vy += 1) {
      for (let vz = minZ; vz <= maxZ; vz += 1) {
        const base = vy * this.strideY + vz * this.strideZ;
        for (let vx = minX; vx <= maxX; vx += 1) {
          const col = isFn ? (Number(colorOrFn(vx, vy, vz)) >>> 0) : fixedCol;
          this.data[base + vx] = col;
          this.mat[base + vx] = col === 0 ? 0 : m;
        }
      }
    }
  }

  countSolidVoxels() {
    let n = 0;
    for (let i = 0; i < this.data.length; i += 1) {
      if (this.data[i] !== 0) n += 1;
    }
    return n;
  }
}

/**
 * 6-connected BFS ground-support filter seeded at slice vy === 0.
 */
export function sweepFreeportFloatingVoxels(vol, pruneInPlace = true) {
  const { sx, sy, sz, strideZ, strideY, data, mat } = vol;
  const total = sx * sy * sz;
  const visited = new Uint8Array(total);
  const queue = new Int32Array(total);
  let head = 0;
  let tail = 0;

  const groundLimit = sx * sz;
  for (let idx = 0; idx < groundLimit; idx += 1) {
    if (data[idx] !== 0) {
      visited[idx] = 1;
      queue[tail++] = idx;
    }
  }

  while (head < tail) {
    const curr = queue[head++];
    const y = (curr / strideY) | 0;
    const rem = curr - y * strideY;
    const z = (rem / strideZ) | 0;
    const x = rem - z * strideZ;

    if (x > 0 && !visited[curr - 1] && data[curr - 1] !== 0) {
      visited[curr - 1] = 1;
      queue[tail++] = curr - 1;
    }
    if (x + 1 < sx && !visited[curr + 1] && data[curr + 1] !== 0) {
      visited[curr + 1] = 1;
      queue[tail++] = curr + 1;
    }
    if (z > 0 && !visited[curr - strideZ] && data[curr - strideZ] !== 0) {
      visited[curr - strideZ] = 1;
      queue[tail++] = curr - strideZ;
    }
    if (z + 1 < sz && !visited[curr + strideZ] && data[curr + strideZ] !== 0) {
      visited[curr + strideZ] = 1;
      queue[tail++] = curr + strideZ;
    }
    if (y > 0 && !visited[curr - strideY] && data[curr - strideY] !== 0) {
      visited[curr - strideY] = 1;
      queue[tail++] = curr - strideY;
    }
    if (y + 1 < sy && !visited[curr + strideY] && data[curr + strideY] !== 0) {
      visited[curr + strideY] = 1;
      queue[tail++] = curr + strideY;
    }
  }

  let floating = 0;
  for (let i = 0; i < total; i += 1) {
    if (data[i] !== 0 && !visited[i]) {
      floating += 1;
      if (pruneInPlace) {
        data[i] = 0;
        mat[i] = 0;
      }
    }
  }
  return floating;
}

/* ============================================================================
 * 10-Layer 4-Facade Monumental Freeport Sculpting Pipeline
 * ========================================================================== */

function stampSubmergedFoundationAndHollowBlock(vol, boxSpec, pal, includeSubmerged) {
  const { x0, x1, z0, z1, y0, wallTopVy } = boxSpec;
  if (includeSubmerged) {
    vol.box(x0 - 1, 0, z0 - 1, x1 + 1, PLINTH_TOP_VY - 1, z1 + 1, (vx, vy, vz) =>
      (((vx >> 2) + (vy >> 1) + (vz >> 2)) & 1 ? pal.foundationA : pal.foundationB), MAT_STONE
    );
    vol.box(x0 - 1, PLINTH_TOP_VY, z0 - 1, x1 + 1, PLINTH_TOP_VY, z1 + 1, pal.foundationTrim, MAT_STONE);
  }
  vol.box(x0, y0, z0, x1, wallTopVy, z1, pal.wallSecondary, MAT_STONE);
  if (x1 - x0 > 5 && z1 - z0 > 5) {
    vol.box(x0 + 2, y0, z0 + 2, x1 - 2, wallTopVy, z1 - 2, 0, 0);
  }
}

function stampMoldedPlinthTideMossAndQuoins(vol, boxSpec, pal, seed) {
  const { x0, x1, z0, z1, wallTopVy } = boxSpec;
  const yBase = PLINTH_TOP_VY + 1;
  const yMolding = Math.min(wallTopVy - 2, yBase + 1);

  const plinthFn = (vx, vy, vz) => {
    const h = hashVoxel3(vx >> 1, vy, vz >> 1, seed + 19);
    if (vy === yBase && h < 0.24) return pal.tideMossA;
    if (vy === yBase && h < 0.4) return pal.tideMossB;
    return vy === yMolding ? pal.foundationTrim : pal.foundationB;
  };

  vol.box(x0 - 1, yBase, z0 - 1, x1 + 1, yMolding, z0, plinthFn, MAT_STONE);
  vol.box(x0 - 1, yBase, z1, x1 + 1, yMolding, z1 + 1, plinthFn, MAT_STONE);
  vol.box(x0 - 1, yBase, z0, x0, yMolding, z1, plinthFn, MAT_STONE);
  vol.box(x1, yBase, z0, x1 + 1, yMolding, z1, plinthFn, MAT_STONE);

  // Interlocking alternating ashlar corner quoins on all 4 corners
  for (let vy = yMolding + 1; vy <= wallTopVy; vy += 1) {
    const course = (vy - yBase) >> 1;
    const even = (course & 1) === 0;
    const qCol = even ? pal.quoinDark : pal.quoinLight;
    const rx = even ? 1 : 0;
    const rz = even ? 0 : 1;

    vol.box(x0 - 1, vy, z0 - 1, x0 + rx, vy, z0, qCol, MAT_STONE);
    vol.box(x0 - 1, vy, z0 - 1, x0, vy, z0 + rz, qCol, MAT_STONE);
    vol.box(x1 - rx, vy, z0 - 1, x1 + 1, vy, z0, qCol, MAT_STONE);
    vol.box(x1, vy, z0 - 1, x1 + 1, vy, z0 + rz, qCol, MAT_STONE);
    vol.box(x0 - 1, vy, z1, x0 + rx, vy, z1 + 1, qCol, MAT_STONE);
    vol.box(x0 - 1, vy, z1 - rz, x0, vy, z1 + 1, qCol, MAT_STONE);
    vol.box(x1 - rx, vy, z1, x1 + 1, vy, z1 + 1, qCol, MAT_STONE);
    vol.box(x1, vy, z1 - rz, x1 + 1, vy, z1 + 1, qCol, MAT_STONE);
  }
}

function stampFourFacadePilastersCornicesAndInfill(vol, boxSpec, pal, seed) {
  const { x0, x1, z0, z1, y0, wallTopVy } = boxSpec;

  const ashlarFn = (vx, vy, vz) => {
    const h = hashVoxel3(Math.floor(vx / 3), vy >> 1, Math.floor(vz / 3), seed + 43);
    if (h < 0.28) return pal.wallPrimary;
    if (h < 0.56) return pal.wallSecondary;
    if (h < 0.82) return pal.wallTertiary;
    return pal.wallShadow;
  };

  vol.box(x0, y0, z0, x1, wallTopVy, z0, ashlarFn, MAT_STONE);
  vol.box(x0, y0, z1, x1, wallTopVy, z1, ashlarFn, MAT_STONE);
  vol.box(x0, y0, z0, x0, wallTopVy, z1, ashlarFn, MAT_STONE);
  vol.box(x1, y0, z0, x1, wallTopVy, z1, ashlarFn, MAT_STONE);

  // Horizontal entablature cornices & timber stringcourses every 6 voxels (1.80m)
  let bandIdx = 0;
  for (let vy = y0 + 5; vy <= wallTopVy; vy += 6) {
    const col = (bandIdx & 1) === 0 ? pal.corniceTrim : pal.timberFrame;
    const mat = (bandIdx & 1) === 0 ? MAT_STONE : MAT_TIMBER;
    vol.box(x0 - 1, vy, z0 - 1, x1 + 1, vy, z0, col, mat);
    vol.box(x0 - 1, vy, z1, x1 + 1, vy, z1 + 1, col, mat);
    vol.box(x0 - 1, vy, z0, x0, vy, z1, col, mat);
    vol.box(x1, vy, z0, x1 + 1, vy, z1, col, mat);
    bandIdx += 1;
  }

  // Engaged stone pilasters & timber braces along Z0 / Z1 facades
  let idxX = 0;
  for (let vx = x0 + BAY_STEP_VOX; vx <= x1 - 3; vx += BAY_STEP_VOX) {
    const isStone = (idxX & 1) === 0;
    const pCol = isStone ? pal.pilasterStone : pal.timberFrame;
    const pMat = isStone ? MAT_STONE : MAT_TIMBER;
    const proud = isStone ? 1 : 0;
    vol.box(vx, y0, z0 - proud, vx, wallTopVy, z0, pCol, pMat);
    vol.box(vx, y0, z1, vx, wallTopVy, z1 + proud, pCol, pMat);
    if (isStone) {
      vol.set(vx, wallTopVy, z0 - 1, pal.bronzeMid, MAT_BRONZE);
      vol.set(vx, wallTopVy, z1 + 1, pal.bronzeMid, MAT_BRONZE);
    } else if (vx - 2 >= x0 + 1 && y0 + 3 < wallTopVy) {
      vol.set(vx - 1, y0 + 2, z0, pal.timberPlank, MAT_TIMBER);
      vol.set(vx - 2, y0 + 3, z0, pal.timberLight, MAT_TIMBER);
      vol.set(vx - 1, y0 + 2, z1, pal.timberPlank, MAT_TIMBER);
      vol.set(vx - 2, y0 + 3, z1, pal.timberLight, MAT_TIMBER);
    }
    idxX += 1;
  }

  // Engaged stone pilasters & timber braces along X0 / X1 facades
  let idxZ = 0;
  for (let vz = z0 + BAY_STEP_VOX; vz <= z1 - 3; vz += BAY_STEP_VOX) {
    const isStone = (idxZ & 1) === 0;
    const pCol = isStone ? pal.pilasterStone : pal.timberFrame;
    const pMat = isStone ? MAT_STONE : MAT_TIMBER;
    const proud = isStone ? 1 : 0;
    vol.box(x0 - proud, y0, vz, x0, wallTopVy, vz, pCol, pMat);
    vol.box(x1, y0, vz, x1 + proud, wallTopVy, vz, pCol, pMat);
    if (isStone) {
      vol.set(x0 - 1, wallTopVy, vz, pal.bronzeMid, MAT_BRONZE);
      vol.set(x1 + 1, wallTopVy, vz, pal.bronzeMid, MAT_BRONZE);
    } else if (vz - 2 >= z0 + 1 && y0 + 3 < wallTopVy) {
      vol.set(x0, y0 + 2, vz - 1, pal.timberPlank, MAT_TIMBER);
      vol.set(x0, y0 + 3, vz - 2, pal.timberLight, MAT_TIMBER);
      vol.set(x1, y0 + 2, vz - 1, pal.timberPlank, MAT_TIMBER);
      vol.set(x1, y0 + 3, vz - 2, pal.timberLight, MAT_TIMBER);
    }
    idxZ += 1;
  }
}

function stampFourFacadeRecessedArchedWindows(vol, boxSpec, pal, doorKeepout, stories) {
  const { x0, x1, z0, z1, y0, wallTopVy } = boxSpec;
  const storySpan = Math.max(7, Math.floor((wallTopVy - y0) / Math.max(1, stories)));

  for (let st = 0; st < stories; st += 1) {
    const wy0 = y0 + 3 + st * storySpan;
    const wy1 = Math.min(wallTopVy - 2, wy0 + 3);
    if (wy1 <= wy0 + 1) continue;

    // Front (+Z) and Rear (-Z) window bays
    for (let wx = x0 + 3; wx <= x1 - 6; wx += 7) {
      // Rear (-Z)
      vol.box(wx, wy0, z0, wx + 2, wy1, z0, 0, 0);
      vol.box(wx, wy0, z0 + 1, wx + 2, wy1, z0 + 1, pal.windowGlow, MAT_GLOW);
      vol.box(wx + 1, wy0, z0 + 1, wx + 1, wy1, z0 + 1, pal.bronzeMid, MAT_BRONZE);
      vol.box(wx - 1, wy1 + 1, z0 - 1, wx + 3, wy1 + 1, z0, pal.corniceTrim, MAT_STONE);
      vol.box(wx - 1, wy0 - 1, z0 - 1, wx + 3, wy0 - 1, z0, pal.foundationTrim, MAT_STONE);
      vol.box(wx - 1, wy0, z0 - 1, wx - 1, wy1, z0, pal.shutterHex, MAT_TIMBER);
      vol.box(wx + 3, wy0, z0 - 1, wx + 3, wy1, z0, pal.shutterHex, MAT_TIMBER);
      vol.set(wx, wy0, z0 - 1, pal.flowerA, MAT_STONE);
      vol.set(wx + 1, wy0, z0 - 1, pal.tideMossB, MAT_STONE);
      vol.set(wx + 2, wy0, z0 - 1, pal.flowerB, MAT_STONE);

      // Front (+Z) if clear of portal arch
      const hitsPortal =
        doorKeepout &&
        z1 >= doorKeepout.vz - 2 &&
        wx + 3 >= doorKeepout.minVx &&
        wx - 1 <= doorKeepout.maxVx &&
        wy0 <= doorKeepout.maxVy + 2;

      if (!hitsPortal) {
        vol.box(wx, wy0, z1, wx + 2, wy1, z1, 0, 0);
        vol.box(wx, wy0, z1 - 1, wx + 2, wy1, z1 - 1, pal.windowGlow, MAT_GLOW);
        vol.box(wx + 1, wy0, z1 - 1, wx + 1, wy1, z1 - 1, pal.bronzeMid, MAT_BRONZE);
        vol.box(wx - 1, wy1 + 1, z1, wx + 3, wy1 + 1, z1 + 1, pal.corniceTrim, MAT_STONE);
        vol.box(wx - 1, wy0 - 1, z1, wx + 3, wy0 - 1, z1 + 1, pal.foundationTrim, MAT_STONE);
        vol.box(wx - 1, wy0, z1, wx - 1, wy1, z1 + 1, pal.shutterHex, MAT_TIMBER);
        vol.box(wx + 3, wy0, z1, wx + 3, wy1, z1 + 1, pal.shutterHex, MAT_TIMBER);
        vol.set(wx, wy0, z1 + 1, pal.flowerB, MAT_STONE);
        vol.set(wx + 1, wy0, z1 + 1, pal.tideMossA, MAT_STONE);
        vol.set(wx + 2, wy0, z1 + 1, pal.flowerA, MAT_STONE);
      }
    }

    // West (-X) and East (+X) window bays
    for (let wz = z0 + 3; wz <= z1 - 6; wz += 7) {
      for (const [wallX, inX, outX] of [
        [x0, x0 + 1, x0 - 1],
        [x1, x1 - 1, x1 + 1],
      ]) {
        vol.box(wallX, wy0, wz, wallX, wy1, wz + 2, 0, 0);
        vol.box(inX, wy0, wz, inX, wy1, wz + 2, pal.windowGlow, MAT_GLOW);
        vol.box(inX, wy0, wz + 1, inX, wy1, wz + 1, pal.bronzeMid, MAT_BRONZE);
        vol.box(Math.min(wallX, outX), wy1 + 1, wz - 1, Math.max(wallX, outX), wy1 + 1, wz + 3, pal.corniceTrim, MAT_STONE);
        vol.box(Math.min(wallX, outX), wy0 - 1, wz - 1, Math.max(wallX, outX), wy0 - 1, wz + 3, pal.foundationTrim, MAT_STONE);
        vol.box(Math.min(wallX, outX), wy0, wz - 1, Math.max(wallX, outX), wy1, wz - 1, pal.shutterHex, MAT_TIMBER);
        vol.box(Math.min(wallX, outX), wy0, wz + 3, Math.max(wallX, outX), wy1, wz + 3, pal.shutterHex, MAT_TIMBER);
        vol.set(outX, wy0, wz, pal.flowerA, MAT_STONE);
        vol.set(outX, wy0, wz + 1, pal.tideMossB, MAT_STONE);
        vol.set(outX, wy0, wz + 2, pal.flowerB, MAT_STONE);
      }
    }
  }
}

function stampRoofDentilEavesAndDormers(vol, boxSpec, pal, seed) {
  const { x0, x1, z0, z1, wallTopVy, ridgeAlongZ } = boxSpec;
  const roofBaseVy = wallTopVy + 1;
  const overhang = 2;
  const roofTones = [pal.roofPrimary, pal.roofSecondary, pal.roofLight, pal.roofDark];

  const tileFn = (vx, vy, vz) => {
    const h = Math.floor(hashVoxel3(vx >> 2, vy, vz >> 2, seed + 71) * 16);
    return roofTones[(h + vy) & 3];
  };

  // All 4 overhanging dentil eaves & exposed corbel brackets
  vol.box(x0 - overhang, roofBaseVy, z0 - overhang, x1 + overhang, roofBaseVy, z0, pal.corniceTrim, MAT_STONE);
  vol.box(x0 - overhang, roofBaseVy, z1, x1 + overhang, roofBaseVy, z1 + overhang, pal.corniceTrim, MAT_STONE);
  vol.box(x0 - overhang, roofBaseVy, z0, x0, roofBaseVy, z1, pal.corniceTrim, MAT_STONE);
  vol.box(x1, roofBaseVy, z0, x1 + overhang, roofBaseVy, z1, pal.corniceTrim, MAT_STONE);

  for (let vx = x0; vx <= x1; vx += 3) {
    vol.set(vx, roofBaseVy - 1, z0 - 1, pal.timberPlank, MAT_TIMBER);
    vol.set(vx, roofBaseVy - 1, z1 + 1, pal.timberPlank, MAT_TIMBER);
  }
  for (let vz = z0; vz <= z1; vz += 3) {
    vol.set(x0 - 1, roofBaseVy - 1, vz, pal.timberPlank, MAT_TIMBER);
    vol.set(x1 + 1, roofBaseVy - 1, vz, pal.timberPlank, MAT_TIMBER);
  }

  let peakVy = roofBaseVy + 5;
  if (!ridgeAlongZ) {
    const midZ = (z0 + z1) * 0.5;
    const halfSpan = Math.min(10, (z1 - z0) * 0.5 + overhang);
    const steps = Math.max(4, Math.min(8, Math.round(halfSpan * 0.62)));
    let prevA = Math.round(midZ - halfSpan);
    let prevB = Math.round(midZ + halfSpan);

    for (let i = 0; i <= steps; i += 1) {
      const curHalf = Math.max(0.5, halfSpan * (1 - i / steps));
      const vzA = Math.round(midZ - curHalf);
      const vzB = Math.round(midZ + curHalf);
      const vy = roofBaseVy + i;
      if (vy >= vol.sy - 3) break;

      if (vzB - vzA >= 2) {
        vol.box(x0, vy, Math.max(z0, vzA + 1), x0 + 1, vy, Math.min(z1, vzB - 1), pal.wallPrimary, MAT_STONE);
        vol.box(x1 - 1, vy, Math.max(z0, vzA + 1), x1, vy, Math.min(z1, vzB - 1), pal.wallPrimary, MAT_STONE);
      }
      vol.box(x0 - overhang, vy, Math.min(prevA, vzA), x1 + overhang, vy, Math.max(prevA, vzA + 1), tileFn, MAT_STONE);
      vol.box(x0 - overhang, vy, Math.min(prevB - 1, vzB), x1 + overhang, vy, Math.max(prevB, vzB), tileFn, MAT_STONE);

      if (i === steps) {
        const midZi = Math.round(midZ);
        vol.box(x0 - overhang, vy, Math.min(vzA, vzB), x1 + overhang, vy + 1, Math.max(vzA, vzB), pal.roofRidge, MAT_BRONZE);
        vol.set(x0 - overhang, vy + 2, midZi, pal.bronzeBright, MAT_BRONZE);
        vol.set(x1 + overhang, vy + 2, midZi, pal.bronzeBright, MAT_BRONZE);
        peakVy = vy + 2;
      }
      prevA = vzA;
      prevB = vzB;
    }
  } else {
    const midX = (x0 + x1) * 0.5;
    const halfSpan = Math.min(10, (x1 - x0) * 0.5 + overhang);
    const steps = Math.max(4, Math.min(8, Math.round(halfSpan * 0.62)));
    let prevA = Math.round(midX - halfSpan);
    let prevB = Math.round(midX + halfSpan);

    for (let i = 0; i <= steps; i += 1) {
      const curHalf = Math.max(0.5, halfSpan * (1 - i / steps));
      const vxA = Math.round(midX - curHalf);
      const vxB = Math.round(midX + curHalf);
      const vy = roofBaseVy + i;
      if (vy >= vol.sy - 3) break;

      if (vxB - vxA >= 2) {
        vol.box(Math.max(x0, vxA + 1), vy, z0, Math.min(x1, vxB - 1), vy, z0 + 1, pal.wallPrimary, MAT_STONE);
        vol.box(Math.max(x0, vxA + 1), vy, z1 - 1, Math.min(x1, vxB - 1), vy, z1, pal.wallPrimary, MAT_STONE);
      }
      vol.box(Math.min(prevA, vxA), vy, z0 - overhang, Math.max(prevA, vxA + 1), vy, z1 + overhang, tileFn, MAT_STONE);
      vol.box(Math.min(prevB - 1, vxB), vy, z0 - overhang, Math.max(prevB, vxB), vy, z1 + overhang, tileFn, MAT_STONE);

      if (i === steps) {
        const midXi = Math.round(midX);
        vol.box(Math.min(vxA, vxB), vy, z0 - overhang, Math.max(vxA, vxB), vy + 1, z1 + overhang, pal.roofRidge, MAT_BRONZE);
        vol.set(midXi, vy + 2, z0 - overhang, pal.bronzeBright, MAT_BRONZE);
        vol.set(midXi, vy + 2, z1 + overhang, pal.bronzeBright, MAT_BRONZE);
        peakVy = vy + 2;
      }
      prevA = vxA;
      prevB = vxB;
    }
  }

  // Clerestory dormer + verdigris finial
  const mx = (x0 + x1) >> 1;
  const dy = Math.min(vol.sy - 6, roofBaseVy + 1);
  if (x1 - x0 >= 10) {
    vol.box(mx - 2, dy, z1 - 3, mx + 2, dy + 2, z1, pal.pilasterStone, MAT_STONE);
    vol.box(mx - 1, dy + 1, z1 - 1, mx + 1, dy + 2, z1 - 1, pal.lanternCore, MAT_GLOW);
    vol.box(mx - 3, dy + 3, z1 - 3, mx + 3, dy + 3, z1 + 1, pal.verdigrisHex, MAT_BRONZE);
  }

  return peakVy;
}

function stampMonumentalPortalPorticoAwningsAndVignettes(
  vol,
  spec,
  mainBox,
  doorCenterVx,
  halfClearVx,
  doorTopVy,
  pal
) {
  const { x0, x1, z0, z1, wallTopVy } = mainBox;
  const minDoorX = doorCenterVx - halfClearVx;
  const maxDoorX = doorCenterVx + halfClearVx;

  // Grand colonnaded portico with stepped threshold & upper balcony balustrade
  const portZ1 = Math.min(vol.sz - 2, z1 + 3);
  const pLeft = Math.max(2, minDoorX - 2);
  const pRight = Math.min(vol.sx - 3, maxDoorX + 2);

  vol.box(pLeft, 0, z1, pRight, PLINTH_TOP_VY, portZ1, pal.foundationB, MAT_STONE);
  vol.box(pLeft, PLINTH_TOP_VY, z1, pRight, PLINTH_TOP_VY, portZ1, pal.foundationTrim, MAT_STONE);
  vol.box(pLeft, PLINTH_TOP_VY + 1, portZ1, pLeft, doorTopVy + 1, portZ1, pal.pilasterStone, MAT_STONE);
  vol.box(pRight, PLINTH_TOP_VY + 1, portZ1, pRight, doorTopVy + 1, portZ1, pal.pilasterStone, MAT_STONE);
  vol.box(pLeft, doorTopVy + 1, z1, pRight, doorTopVy + 2, portZ1, pal.corniceTrim, MAT_STONE);
  // Balcony handrail & heraldic crest above portico
  vol.box(pLeft, doorTopVy + 3, portZ1, pRight, doorTopVy + 3, portZ1, pal.bronzeMid, MAT_BRONZE);
  vol.box(doorCenterVx - 1, doorTopVy + 3, portZ1, doorCenterVx + 1, doorTopVy + 4, portZ1, pal.bannerAccent, MAT_TIMBER);

  // Striped silk harbor awnings flanking portico on front (+Z) and rear (-Z)
  if (pLeft - 5 >= x0) {
    vol.box(pLeft - 5, PLINTH_TOP_VY + 6, z1 + 1, pLeft - 1, PLINTH_TOP_VY + 6, z1 + 2, (vx) =>
      ((vx & 1) ? pal.awningA : pal.awningB), MAT_TIMBER
    );
  }
  if (pRight + 5 <= x1) {
    vol.box(pRight + 1, PLINTH_TOP_VY + 6, z1 + 1, pRight + 5, PLINTH_TOP_VY + 6, z1 + 2, (vx) =>
      ((vx & 1) ? pal.awningA : pal.awningB), MAT_TIMBER
    );
  }
  vol.box(doorCenterVx - 4, PLINTH_TOP_VY + 6, Math.max(1, z0 - 2), doorCenterVx + 4, PLINTH_TOP_VY + 6, z0 - 1, (vx) =>
    ((vx & 1) ? pal.awningA : pal.awningB), MAT_TIMBER
  );

  // Wrought-iron & gilded hanging guild signboard + twin glowing harbor lanterns
  vol.box(pLeft, doorTopVy, portZ1, pLeft, doorTopVy, Math.min(vol.sz - 2, portZ1 + 1), pal.metalDark, MAT_BRONZE);
  vol.box(pLeft, doorTopVy - 2, portZ1, pLeft, doorTopVy - 1, Math.min(vol.sz - 2, portZ1 + 1), pal.bronzeBright, MAT_BRONZE);
  vol.set(pLeft + 1, PLINTH_TOP_VY + 5, portZ1, pal.lanternCore, MAT_GLOW);
  vol.set(pRight - 1, PLINTH_TOP_VY + 5, portZ1, pal.lanternCore, MAT_GLOW);

  // All-4-side plaza vignettes (mooring bollards, banded casks, crates, lamp posts)
  if (x0 - 2 >= 1) {
    vol.box(x0 - 2, 0, z0 + 3, x0, PLINTH_TOP_VY, z0 + 7, pal.foundationA, MAT_STONE);
    vol.box(x0 - 2, PLINTH_TOP_VY + 1, z0 + 3, x0 - 1, PLINTH_TOP_VY + 3, z0 + 4, pal.timberPlank, MAT_TIMBER);
    vol.set(x0 - 2, PLINTH_TOP_VY + 2, z0 + 3, pal.metalDark, MAT_BRONZE);
    vol.box(x0 - 2, PLINTH_TOP_VY + 1, z0 + 6, x0 - 1, PLINTH_TOP_VY + 5, z0 + 6, pal.metalDark, MAT_BRONZE);
    vol.set(x0 - 2, PLINTH_TOP_VY + 6, z0 + 6, pal.lanternCore, MAT_GLOW);
  }
  if (x1 + 2 < vol.sx - 1) {
    vol.box(x1, 0, z0 + 3, x1 + 2, PLINTH_TOP_VY, z0 + 7, pal.foundationA, MAT_STONE);
    vol.box(x1 + 1, PLINTH_TOP_VY + 1, z0 + 3, x1 + 2, PLINTH_TOP_VY + 3, z0 + 5, pal.timberLight, MAT_TIMBER);
    vol.box(x1 + 1, PLINTH_TOP_VY + 1, z0 + 6, x1 + 2, PLINTH_TOP_VY + 3, z0 + 7, pal.verdigrisHex, MAT_BRONZE);
  }

  // Bespoke monumental crown & silhouette landmark features
  const cx = (x0 + x1) >> 1;
  const cz = (z0 + z1) >> 1;
  const topY = Math.min(vol.sy - 8, wallTopVy + 3);

  if (spec.silhouetteType === 'lighthouse_tower') {
    vol.box(cx - 4, wallTopVy - 2, cz - 4, cx + 4, Math.min(vol.sy - 6, wallTopVy + 6), cz + 4, pal.pilasterStone, MAT_STONE);
    vol.box(cx - 3, Math.min(vol.sy - 5, wallTopVy + 6), cz - 3, cx + 3, Math.min(vol.sy - 3, wallTopVy + 8), cz + 3, pal.lanternCore, MAT_GLOW);
    vol.box(cx - 4, Math.min(vol.sy - 2, wallTopVy + 9), cz - 4, cx + 4, Math.min(vol.sy - 2, wallTopVy + 9), cz + 4, pal.verdigrisHex, MAT_BRONZE);
  } else if (spec.silhouetteType === 'gantry_bridge') {
    vol.box(x0 - 2, wallTopVy + 1, cz - 2, x1 + 2, wallTopVy + 2, cz + 2, pal.timberFrame, MAT_TIMBER);
    vol.box(cx - 1, wallTopVy + 2, cz, cx + 1, Math.min(vol.sy - 2, wallTopVy + 8), Math.min(vol.sz - 2, z1 + 3), pal.metalDark, MAT_BRONZE);
    vol.box(cx + 2, wallTopVy + 4, cz, cx + 5, wallTopVy + 6, cz, pal.bannerAccent, MAT_TIMBER);
  } else if (spec.silhouetteType === 'clock_archway') {
    vol.box(cx - 3, topY, z1 - 1, cx + 3, Math.min(vol.sy - 2, topY + 5), z1 + 1, pal.bronzeMid, MAT_BRONZE);
    vol.box(cx - 2, topY + 1, z1 + 1, cx + 2, Math.min(vol.sy - 3, topY + 4), z1 + 1, pal.bronzeBright, MAT_BRONZE);
    vol.set(cx, topY + 2, z1 + 1, pal.metalDark, MAT_BRONZE);
  } else if (spec.silhouetteType === 'octagonal_rotunda') {
    vol.box(cx - 5, topY, cz - 5, cx + 5, Math.min(vol.sy - 4, topY + 4), cz + 5, pal.pilasterStone, MAT_STONE);
    vol.box(cx - 4, Math.min(vol.sy - 3, topY + 4), cz - 4, cx + 4, Math.min(vol.sy - 2, topY + 5), cz + 4, pal.verdigrisHex, MAT_BRONZE);
    vol.set(cx, Math.min(vol.sy - 1, topY + 6), cz, pal.bronzeBright, MAT_BRONZE);
  } else if (spec.silhouetteType === 'deepwell_collar') {
    // Stepped basalt wellhead collar & 4 record obelisks
    vol.box(cx - 5, topY, cz - 5, cx + 5, topY + 2, cz + 5, pal.quoinDark, MAT_STONE);
    vol.box(cx - 3, PLINTH_TOP_VY + 2, cz - 3, cx + 3, topY + 2, cz + 3, 0, 0);
    for (const [ox, oz] of [[x0 + 2, z0 + 2], [x1 - 2, z0 + 2], [x0 + 2, z1 - 2], [x1 - 2, z1 - 2]]) {
      vol.box(ox, topY, oz, ox + 1, Math.min(vol.sy - 2, topY + 5), oz + 1, pal.quoinLight, MAT_STONE);
    }
  } else if (spec.silhouetteType === 'winch_gear_tower') {
    vol.box(cx - 4, topY, cz - 1, cx + 4, Math.min(vol.sy - 2, topY + 5), cz + 1, pal.timberFrame, MAT_TIMBER);
    vol.box(cx - 1, topY + 1, cz - 2, cx + 1, Math.min(vol.sy - 2, topY + 4), cz + 2, pal.metalDark, MAT_BRONZE);
  } else if (spec.silhouetteType === 'waterwheel_forge') {
    if (x1 + 2 < vol.sx - 1) {
      vol.box(x1 + 1, PLINTH_TOP_VY + 2, cz - 4, x1 + 2, PLINTH_TOP_VY + 11, cz + 4, pal.timberFrame, MAT_TIMBER);
      vol.box(x1 + 1, PLINTH_TOP_VY + 4, cz - 2, x1 + 2, PLINTH_TOP_VY + 9, cz + 2, 0, 0);
      vol.box(x1, PLINTH_TOP_VY + 6, cz - 1, x1 + 2, PLINTH_TOP_VY + 7, cz + 1, pal.metalDark, MAT_BRONZE);
    }
  } else if (spec.silhouetteType === 'glazed_orangery') {
    vol.box(cx - 5, topY, cz - 4, cx + 5, Math.min(vol.sy - 2, topY + 3), cz + 4, pal.verdigrisHex, MAT_BRONZE);
    vol.box(cx - 4, topY + 1, cz - 3, cx + 4, Math.min(vol.sy - 2, topY + 3), cz + 3, pal.windowGlow, MAT_GLOW);
  } else if (spec.silhouetteType === 'fountain_pergola') {
    vol.box(cx - 3, PLINTH_TOP_VY + 1, z1 + 1, cx + 3, PLINTH_TOP_VY + 2, Math.min(vol.sz - 2, portZ1), pal.verdigrisHex, MAT_BRONZE);
    vol.set(cx, PLINTH_TOP_VY + 3, Math.min(vol.sz - 2, z1 + 2), pal.bronzeBright, MAT_BRONZE);
  }

  // Final carve ensuring the entire >= 2.4m x >= 3.2m portal corridor is 100% clear
  vol.box(minDoorX, PLINTH_TOP_VY + 1, z1 - 3, maxDoorX, doorTopVy, portZ1, 0, 0);
}

/**
 * Sculpts a complete 10-layer 4-facade monumental Freeport landmark volume.
 */
export function sculptFreeportLandmarkVolume(spec, pal, bounds, variantSeed = 901) {
  const bMin = bounds.min;
  const bMax = bounds.max;
  const sx = Math.max(28, Math.ceil((bMax.x - bMin.x) / FREEPORT_VOXEL_M));
  const sy = Math.max(28, Math.ceil((bMax.y - bMin.y) / FREEPORT_VOXEL_M));
  const sz = Math.max(26, Math.ceil((bMax.z - bMin.z) / FREEPORT_VOXEL_M));

  const vol = new FreeportVoxelVolume(sx, sy, sz);
  const cx = sx >> 1;
  const cz = sz >> 1;

  const halfBodyW = Math.max(9, Math.min((sx >> 1) - 6, Math.round((spec.footprintW * 0.42) / FREEPORT_VOXEL_M)));
  const halfBodyD = Math.max(8, Math.min((sz >> 1) - 6, Math.round((spec.footprintD * 0.4) / FREEPORT_VOXEL_M)));
  const wallTopVy = Math.max(
    PLINTH_TOP_VY + 15,
    Math.min(sy - 10, PLINTH_TOP_VY + Math.round(spec.wallHeightM / FREEPORT_VOXEL_M))
  );

  const halfClearVx = Math.max(4, Math.ceil((spec.doorClearWidthM * 0.5) / FREEPORT_VOXEL_M));
  const doorTopVy = Math.min(wallTopVy - 2, PLINTH_TOP_VY + Math.ceil(spec.doorClearHeightM / FREEPORT_VOXEL_M));

  const mainBox = {
    x0: cx - halfBodyW,
    x1: cx + halfBodyW,
    z0: cz - halfBodyD,
    z1: cz + halfBodyD,
    y0: PLINTH_TOP_VY + 1,
    wallTopVy,
    ridgeAlongZ: false,
  };

  // Asymmetric / stepped flanking cross-wings so no landmark is ever a single rectangular box
  const leftWing = {
    x0: Math.max(4, mainBox.x0 - 4),
    x1: mainBox.x0 + 3,
    z0: mainBox.z0 + 2,
    z1: mainBox.z1 - 2,
    y0: PLINTH_TOP_VY + 1,
    wallTopVy: Math.max(PLINTH_TOP_VY + 11, wallTopVy - 4),
    ridgeAlongZ: true,
  };
  const rightWing = {
    x0: mainBox.x1 - 3,
    x1: Math.min(sx - 5, mainBox.x1 + 4),
    z0: mainBox.z0 + 2,
    z1: mainBox.z1 - 2,
    y0: PLINTH_TOP_VY + 1,
    wallTopVy: Math.max(PLINTH_TOP_VY + 11, wallTopVy - 4),
    ridgeAlongZ: true,
  };

  const doorKeepout = {
    vz: mainBox.z1,
    minVx: cx - halfClearVx - 2,
    maxVx: cx + halfClearVx + 2,
    maxVy: doorTopVy + 2,
  };

  for (const [idx, subBox] of [
    [0, leftWing],
    [1, rightWing],
    [2, mainBox],
  ]) {
    const subStories = idx === 2 ? Math.min(3, spec.stories) : Math.max(1, Math.min(2, spec.stories - 1));
    stampSubmergedFoundationAndHollowBlock(vol, subBox, pal, true);
    stampMoldedPlinthTideMossAndQuoins(vol, subBox, pal, variantSeed + idx * 13);
    stampFourFacadePilastersCornicesAndInfill(vol, subBox, pal, variantSeed + idx * 29);
    stampFourFacadeRecessedArchedWindows(vol, subBox, pal, idx === 2 ? doorKeepout : null, subStories);
    stampRoofDentilEavesAndDormers(vol, subBox, pal, variantSeed + idx * 41);
  }

  stampMonumentalPortalPorticoAwningsAndVignettes(
    vol,
    spec,
    mainBox,
    cx,
    halfClearVx,
    doorTopVy,
    pal
  );

  return vol;
}

/**
 * 2D Greedy Micro-Voxel Quad Mesher with above-ground vertical wall span cap (<= 1.48m)
 * and 4-facade relief / pigment telemetry.
 */
export function greedyMeshFreeportVolume(vol, voxelSizeMeters = FREEPORT_VOXEL_M) {
  const vs = Number(voxelSizeMeters);
  const ox = -(vol.sx * vs) * 0.5;
  const oy = FREEPORT_FOUNDATION_MIN_Y;
  const oz = -(vol.sz * vs) * 0.5;
  const maxWallQuadVox = Math.max(2, Math.floor(1.48 / vs));
  const dims = [vol.sx, vol.sy, vol.sz];

  const buckets = FREEPORT_SHARED_MATERIALS.map((materialKey, bucketIdx) => ({
    materialKey,
    bucketIdx,
    positions: [],
    normals: [],
    colors: [],
    indices: [],
    quadCount: 0,
  }));

  const distinctColors = new Set();
  const xDepthPlanes = new Set();
  const zDepthPlanes = new Set();
  const yElevationPlanes = new Set();
  let oversizedFlatWallQuads = 0;

  const coord = [0, 0, 0];
  const nCoord = [0, 0, 0];

  for (let f = 0; f < FACE_AXES.length; f += 1) {
    const face = FACE_AXES[f];
    const isVertical = face.ny === 0;
    const dLen = dims[face.d];
    const uLen = dims[face.u];
    const vLen = dims[face.v];
    const maskCol = new Uint32Array(uLen * vLen);
    const maskMat = new Uint8Array(uLen * vLen);

    for (let d = 0; d < dLen; d += 1) {
      maskCol.fill(0);
      maskMat.fill(0);
      let hasFace = false;

      for (let v = 0; v < vLen; v += 1) {
        for (let u = 0; u < uLen; u += 1) {
          coord[face.d] = d;
          coord[face.u] = u;
          coord[face.v] = v;
          const col = vol.get(coord[0], coord[1], coord[2]);
          if (col === 0) continue;

          nCoord[0] = coord[0] + face.nx;
          nCoord[1] = coord[1] + face.ny;
          nCoord[2] = coord[2] + face.nz;
          if (vol.get(nCoord[0], nCoord[1], nCoord[2]) !== 0) continue;

          const idx = v * uLen + u;
          maskCol[idx] = col;
          maskMat[idx] = Math.min(3, vol.getMat(coord[0], coord[1], coord[2]));
          distinctColors.add(col);
          hasFace = true;
        }
      }

      if (!hasFace) continue;
      const planeD = d + face.offset;

      for (let v = 0; v < vLen; v += 1) {
        for (let u = 0; u < uLen; ) {
          const mIdx = v * uLen + u;
          const col = maskCol[mIdx];
          if (col === 0) {
            u += 1;
            continue;
          }
          const matBucket = maskMat[mIdx];
          const aboveGround = isVertical ? (oy + (v + 1) * vs > -0.04) : false;
          const uCap = aboveGround ? Math.min(uLen - u, maxWallQuadVox) : (uLen - u);
          const vCap = aboveGround ? Math.min(vLen - v, maxWallQuadVox) : (vLen - v);

          let w = 1;
          while (w < uCap && maskCol[mIdx + w] === col && maskMat[mIdx + w] === matBucket) {
            w += 1;
          }
          let h = 1;
          let canExpand = true;
          while (h < vCap && canExpand) {
            const rowOffset = (v + h) * uLen + u;
            for (let k = 0; k < w; k += 1) {
              if (maskCol[rowOffset + k] !== col || maskMat[rowOffset + k] !== matBucket) {
                canExpand = false;
                break;
              }
            }
            if (canExpand) h += 1;
          }

          for (let dv = 0; dv < h; dv += 1) {
            const clearBase = (v + dv) * uLen + u;
            for (let du = 0; du < w; du += 1) {
              maskCol[clearBase + du] = 0;
            }
          }

          if (isVertical) {
            const topY = oy + (v + h) * vs;
            if (topY > 0.04) {
              if (w * vs > 1.505 && h * vs > 1.505) oversizedFlatWallQuads += 1;
              if (face.nx !== 0) xDepthPlanes.add(Math.round((ox + planeD * vs) * 100));
              if (face.nz !== 0) zDepthPlanes.add(Math.round((oz + planeD * vs) * 100));
            }
          } else {
            const wy = oy + planeD * vs;
            if (wy >= -0.02) yElevationPlanes.add(Math.round(wy * 100));
          }

          const corners = [
            [0, 0, 0],
            [0, 0, 0],
            [0, 0, 0],
            [0, 0, 0],
          ];
          corners[0][face.d] = planeD;
          corners[0][face.u] = u;
          corners[0][face.v] = v;

          corners[1][face.d] = planeD;
          corners[1][face.u] = u + w;
          corners[1][face.v] = v;

          corners[2][face.d] = planeD;
          corners[2][face.u] = u + w;
          corners[2][face.v] = v + h;

          corners[3][face.d] = planeD;
          corners[3][face.u] = u;
          corners[3][face.v] = v + h;

          const bucket = buckets[matBucket];
          const baseVert = bucket.positions.length / 3;
          const r = ((col >>> 16) & 0xff) / 255;
          const g = ((col >>> 8) & 0xff) / 255;
          const b = (col & 0xff) / 255;

          for (let c = 0; c < 4; c += 1) {
            bucket.positions.push(
              ox + corners[c][0] * vs,
              oy + corners[c][1] * vs,
              oz + corners[c][2] * vs
            );
            bucket.normals.push(face.nx, face.ny, face.nz);
            bucket.colors.push(r, g, b);
          }

          if (face.flipWinding) {
            bucket.indices.push(baseVert, baseVert + 2, baseVert + 1, baseVert, baseVert + 3, baseVert + 2);
          } else {
            bucket.indices.push(baseVert, baseVert + 1, baseVert + 2, baseVert, baseVert + 2, baseVert + 3);
          }
          bucket.quadCount += 1;
          u += w;
        }
      }
    }
  }

  const subMeshes = [];
  let totalQuads = 0;
  let totalVertices = 0;
  for (const b of buckets) {
    if (b.quadCount === 0) continue;
    const vertexCount = b.positions.length / 3;
    totalQuads += b.quadCount;
    totalVertices += vertexCount;
    subMeshes.push({
      materialKey: b.materialKey,
      quadCount: b.quadCount,
      vertexCount,
      triangleCount: b.indices.length / 3,
      positions: new Float32Array(b.positions),
      normals: new Float32Array(b.normals),
      colors: new Float32Array(b.colors),
      indices: vertexCount > 65535 ? new Uint32Array(b.indices) : new Uint16Array(b.indices),
    });
  }

  return {
    geometryMode: 'greedy_micro_voxel',
    usesSmoothPrimitives: false,
    subMeshes,
    drawCallCount: subMeshes.length,
    totalQuads,
    totalVertices,
    vertexCount: totalVertices,
    distinctColors: distinctColors.size,
    xDepthPlanes: xDepthPlanes.size,
    zDepthPlanes: zDepthPlanes.size,
    yElevationPlanes: yElevationPlanes.size,
    oversizedFlatWallQuads,
  };
}
