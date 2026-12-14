/**
 * @file src/content/packs/biomes/random_biome_landmarks/landmarkVoxelMesher.js
 * Wave 8 Round C8 Agent 1 (`pack_c8_random_biome_landmarks`):
 * Self-Contained Micro-Voxel Grid, 6-Connected BFS Ground-Support Pruner, 2D Greedy Quad
 * Mesher, Deterministic Elevation Sampler, and 32 Bespoke Wilderness Landmark Sculptors.
 */

export const WONDER_VOXEL_M = 0.24;
export const PROP_VOXEL_M = 0.12;

export const WONDER_SHARED_MATERIALS = Object.freeze([
  'voxel_biome_stone_shared',
  'voxel_biome_turf_shared',
  'voxel_biome_water_emissive_shared',
]);

export const PROP_SHARED_MATERIALS = Object.freeze([
  'voxel_biome_stone_shared',
  'voxel_biome_turf_shared',
]);

const FACE_AXES = Object.freeze([
  Object.freeze({ d: 0, u: 2, v: 1, nx: 1, ny: 0, nz: 0, offset: 1, flipWinding: true }),
  Object.freeze({ d: 0, u: 2, v: 1, nx: -1, ny: 0, nz: 0, offset: 0, flipWinding: false }),
  Object.freeze({ d: 1, u: 0, v: 2, nx: 0, ny: 1, nz: 0, offset: 1, flipWinding: true }),
  Object.freeze({ d: 1, u: 0, v: 2, nx: 0, ny: -1, nz: 0, offset: 0, flipWinding: false }),
  Object.freeze({ d: 2, u: 0, v: 1, nx: 0, ny: 0, nz: 1, offset: 1, flipWinding: false }),
  Object.freeze({ d: 2, u: 0, v: 1, nx: 0, ny: 0, nz: -1, offset: 0, flipWinding: true }),
]);

export function hashCell3(x, y, z, seed = 0) {
  let h = (Math.imul(x | 0, 73856093) ^ Math.imul(y | 0, 19349663) ^ Math.imul(z | 0, 83492791) ^ Math.imul(seed | 0, 2654435761)) >>> 0;
  h ^= h >>> 13;
  h = Math.imul(h, 1274126177) >>> 0;
  h ^= h >>> 16;
  return (h >>> 0) / 4294967295;
}

export function sampleLandmarkElevationDelta(spec, wx, wz, noise = 0) {
  const seedNum = typeof noise === 'number' ? noise : 17;
  const kx = Math.floor(wx * 0.25);
  const kz = Math.floor(wz * 0.25);
  const n1 = hashCell3(kx, 3, kz, seedNum + spec.id.length * 31) * 2 - 1;
  const n2 = hashCell3(kx >> 1, 7, kz >> 1, seedNum + 97) * 2 - 1;
  const amp = spec.category === 'prop' ? 0.9 : 2.6;
  const raw = (n1 * 0.55 + n2 * 0.45) * amp + amp * 0.65;
  return Math.round(raw * 4) / 4;
}

export class LandmarkVoxelGrid {
  constructor(sx, sy, sz) {
    this.sx = Math.max(8, sx | 0);
    this.sy = Math.max(8, sy | 0);
    this.sz = Math.max(8, sz | 0);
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

export function sweepLandmarkFloatingVoxels(vol, pruneInPlace = true) {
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

/**
 * Stamps organic ground strata + traveler trace accents ensuring rich material layering
 * (>= 12 distinct colors) and 100% ground-connected support from vy === 0.
 */
function stampOrganicBaseApronAndTravelerTraces(vol, pal, isProp, seed) {
  const { sx, sz } = vol;
  const pad = 2;

  // Ground bedrock & loam plinth (vy = 0..2) with coarse 3-voxel rock strata patches
  vol.box(pad, 0, pad, sx - 1 - pad, 1, sz - 1 - pad, (vx, vy, vz) => {
    const h = hashCell3(vx >> 2, vy, vz >> 2, seed + 11);
    if (h < 0.34) return pal.bedrockDark;
    if (h < 0.68) return pal.bedrockMid;
    return pal.soilDark;
  }, 0);

  // Stepped soil & turf shoulder (vy = 2)
  vol.box(pad + 1, 2, pad + 1, sx - 2 - pad, 2, sz - 2 - pad, (vx, _vy, vz) => {
    const h = hashCell3(vx >> 2, 2, vz >> 2, seed + 29);
    if (h < 0.28) return pal.soilLoam;
    if (h < 0.56) return pal.turfDark;
    if (h < 0.82) return pal.turfMid;
    return pal.turfLight;
  }, 1);

  // Corner weathered boulders & traveler resting hearth / supply pack at front-right corner
  const tx = sx - pad - 4;
  const tz = sz - pad - 4;
  vol.box(pad + 1, 3, pad + 1, pad + 3, 4, pad + 3, pal.rockLight, 0);
  vol.set(pad + 2, 5, pad + 2, pal.rockTrim, 0);

  // Traveler campfire stone hearth + pack/crate + marker post
  vol.box(tx, 3, tz, tx + 2, 3, tz + 2, pal.rockTrim, 0);
  vol.set(tx + 1, 3, tz + 1, pal.fluidOrGlow, isProp ? 1 : 2);
  vol.box(tx - 3, 3, tz + 1, tx - 2, 4, tz + 2, pal.timberPlank, 0);
  vol.set(tx - 3, 4, tz + 1, pal.timberDark, 0);
  vol.set(tx - 2, 5, tz + 2, pal.accentA, 1);
  vol.set(tx - 3, 5, tz + 2, pal.accentB, 1);
}

/**
 * Sculpts all 32 distinct wilderness landmark silhouettes in stepped micro-voxels.
 */
export function sculptWildernessLandmarkVolume(spec, pal, variantSeed = 0) {
  const isProp = spec.category === 'prop';
  const sx = isProp ? 26 : 34;
  const sy = isProp ? 24 : 28;
  const sz = isProp ? 26 : 32;
  const vol = new LandmarkVoxelGrid(sx, sy, sz);
  const fluidMat = isProp ? 1 : 2;
  const cx = sx >> 1;
  const cz = sz >> 1;

  stampOrganicBaseApronAndTravelerTraces(vol, pal, isProp, variantSeed);

  switch (spec.motif) {
    case 'broken_bridge': {
      // River channel + west stone abutment + broken arch cantilevers + mooring post
      vol.box(cx - 5, 2, 3, cx + 5, 2, sz - 4, pal.fluidOrGlow, fluidMat);
      vol.box(4, 3, cz - 4, cx - 4, 8, cz + 3, pal.bedrockMid, 0);
      vol.box(cx - 4, 7, cz - 3, cx - 1, 10, cz + 2, pal.rockLight, 0);
      vol.box(cx - 2, 10, cz - 3, cx + 1, 11, cz + 2, pal.rockTrim, 0);
      vol.box(4, 9, cz - 4, cx - 2, 10, cz - 4, pal.rockTrim, 0);
      vol.box(4, 9, cz + 3, cx - 2, 10, cz + 3, pal.turfMid, 1);
      // East isolated broken pier
      vol.box(cx + 5, 3, cz - 3, sx - 5, 6, cz + 2, pal.bedrockDark, 0);
      vol.box(cx + 5, 7, cz - 2, cx + 8, 8, cz + 1, pal.turfDark, 1);
      // Mooring timber post & rope coil
      vol.box(8, 3, cz + 5, 9, 8, cz + 6, pal.timberDark, 0);
      vol.box(7, 3, cz + 7, 9, 4, cz + 8, pal.accentA, 1);
      break;
    }

    case 'shipwreck_reef': {
      // Jagged reef spurs + tilted broken timber hull ribs + snapped mast + cargo chest
      vol.box(4, 2, 4, sx - 5, 2, sz - 5, pal.fluidOrGlow, fluidMat);
      vol.box(6, 3, 7, 13, 10, 14, pal.bedrockDark, 0);
      vol.box(8, 11, 9, 12, 14, 12, pal.bedrockMid, 0);
      // Tilted ship keel & ribs
      vol.box(11, 3, 10, sx - 7, 5, cz + 4, pal.timberDark, 0);
      for (let rx = 12; rx <= sx - 8; rx += 3) {
        vol.box(rx, 5, 9, rx + 1, 10, 10, pal.timberPlank, 0);
        vol.box(rx, 5, cz + 4, rx + 1, 9, cz + 5, pal.timberPlank, 0);
      }
      // Snapped mainmast & tattered canvas + sunken chest
      vol.box(cx + 1, 5, cz, cx + 2, 18, cz + 1, pal.timberDark, 0);
      vol.box(cx + 2, 13, cz - 3, cx + 5, 16, cz + 2, pal.rockTrim, 1);
      vol.box(cx - 2, 5, cz + 1, cx, 7, cz + 3, pal.accentA, 1);
      break;
    }

    case 'hotspring_pool': {
      // Multi-tiered travertine rim + steaming turquoise basin + mossy boulders + wooden dipper
      vol.box(6, 3, 6, sx - 7, 5, sz - 7, pal.rockLight, 0);
      vol.box(7, 6, 7, sx - 8, 6, sz - 8, pal.rockTrim, 0);
      vol.box(9, 4, 9, sx - 10, 6, sz - 10, pal.fluidOrGlow, fluidMat);
      vol.box(7, 7, 7, 13, 7, 11, pal.turfMid, 1);
      vol.box(sx - 13, 7, sz - 11, sx - 8, 7, sz - 8, pal.turfLight, 1);
      // Rear steaming springhead rock stack
      vol.box(cx - 5, 6, 5, cx + 4, 13, 9, pal.bedrockMid, 0);
      vol.box(cx - 3, 14, 6, cx + 2, 16, 8, pal.turfDark, 1);
      vol.box(8, 7, sz - 9, 10, 7, sz - 8, pal.timberPlank, 0);
      break;
    }

    case 'reed_shoal': {
      // Shallow water channels + mudflat hummocks + tall reed stalks + half-buried skiff
      vol.box(4, 2, 4, sx - 5, 2, sz - 5, pal.fluidOrGlow, fluidMat);
      vol.box(7, 3, 8, sx - 8, 4, sz - 8, pal.soilLoam, 1);
      // Stranded wooden skiff hull
      vol.box(cx - 6, 4, cz - 2, cx + 5, 6, cz + 3, pal.timberDark, 0);
      vol.box(cx - 4, 5, cz - 1, cx + 3, 6, cz + 2, pal.soilDark, 0);
      vol.box(cx - 2, 6, cz, cx, 7, cz + 1, pal.timberPlank, 0);
      // Tall reed clusters with golden plumes
      for (const [rx, rz] of [[8, 9], [10, 12], [9, 18], [22, 10], [24, 15], [21, 20], [14, 8]]) {
        vol.box(rx, 4, rz, rx, 11, rz, pal.turfMid, 1);
        vol.box(rx, 12, rz, rx, 13, rz, pal.accentA, 1);
      }
      break;
    }

    case 'twin_falls': {
      // High stepped cliff + behind-falls dry cave alcove + twin vertical cascades + plunge pool
      vol.box(5, 3, 4, sx - 6, 19, 13, pal.bedrockMid, 0);
      vol.box(7, 20, 5, sx - 8, 22, 11, pal.turfDark, 1);
      // Carve dry shelter alcove behind falls
      vol.box(cx - 5, 4, 9, cx + 4, 10, 13, 0, 0);
      vol.box(cx - 2, 4, 10, cx + 1, 5, 11, pal.accentA, 0);
      // Twin cascades & plunge pool
      vol.box(cx - 6, 4, 13, cx - 3, 20, 14, pal.fluidOrGlow, fluidMat);
      vol.box(cx + 2, 4, 13, cx + 5, 20, 14, pal.fluidOrGlow, fluidMat);
      vol.box(7, 2, 14, sx - 8, 3, sz - 6, pal.fluidOrGlow, fluidMat);
      vol.box(6, 3, 14, 8, 6, 20, pal.rockLight, 0);
      break;
    }

    case 'salt_pan': {
      // Cracked white salt basin + crystalline salt mounds + wooden scraper & clay salt jars
      vol.box(6, 3, 6, sx - 7, 3, sz - 7, (vx, _vy, vz) =>
        (((vx + vz) % 5 === 0) ? pal.soilLoam : pal.rockTrim), 0
      );
      vol.box(9, 4, 9, 14, 7, 14, pal.rockLight, 0);
      vol.box(10, 8, 10, 13, 9, 13, pal.rockTrim, 0);
      vol.box(cx + 2, 4, cz + 1, cx + 7, 6, cz + 5, pal.rockLight, 0);
      // Brine puddle + wooden rake & salt jars
      vol.box(cx - 3, 3, cz - 2, cx + 1, 3, cz + 2, pal.fluidOrGlow, fluidMat);
      vol.box(8, 4, sz - 10, 12, 5, sz - 9, pal.timberPlank, 0);
      vol.box(13, 4, sz - 10, 14, 6, sz - 9, pal.accentA, 0);
      break;
    }

    case 'tower_headland': {
      // Steep sea headland + half-collapsed stone watchtower + spiral stair stub + iron chart box
      vol.box(4, 2, sz - 8, sx - 5, 2, sz - 4, pal.fluidOrGlow, fluidMat);
      vol.box(7, 3, 6, sx - 8, 8, sz - 9, pal.bedrockDark, 0);
      vol.box(cx - 5, 9, 8, cx + 4, 21, 17, pal.bedrockMid, 0);
      vol.box(cx - 3, 10, 10, cx + 2, 21, 15, 0, 0);
      // Collapsed northeast breach
      vol.box(cx, 16, 8, cx + 4, 21, 13, 0, 0);
      // Spiral stone steps & rusted chart chest
      vol.box(cx - 3, 9, 10, cx - 1, 12, 12, pal.rockLight, 0);
      vol.box(cx, 9, 13, cx + 1, 10, 14, pal.accentA, 1);
      break;
    }

    case 'dam_waterwheel': {
      // Timber crib dam + millrace flume + stepped square waterwheel + angler stone platform
      vol.box(5, 3, cz - 2, cx + 2, 8, cz + 1, pal.timberDark, 0);
      vol.box(6, 2, 5, sx - 7, 3, cz - 3, pal.fluidOrGlow, fluidMat);
      // Stepped rectangular paddle wheel on east side of dam
      vol.box(cx + 3, 4, cz - 5, cx + 5, 15, cz + 4, pal.timberPlank, 0);
      vol.box(cx + 3, 6, cz - 3, cx + 5, 13, cz + 2, 0, 0);
      vol.box(cx + 2, 9, cz - 1, cx + 6, 10, cz, pal.timberDark, 0);
      // Overhead leaky flume
      vol.box(cx - 1, 14, 6, cx + 4, 15, cz, pal.timberPlank, 0);
      vol.box(cx - 1, 3, 6, cx, 13, 7, pal.bedrockMid, 0);
      break;
    }

    case 'stele_grove': {
      // Cluster of tilted battle-scarred steles + lichen patches + broken bronze spearhead
      const steles = [
        [6, 6, 9, 8, 16, pal.rockLight],
        [12, 5, 15, 7, 19, pal.bedrockMid],
        [17, 8, 20, 10, 14, pal.rockTrim],
        [8, 14, 11, 16, 13, pal.bedrockMid],
        [15, 15, 18, 17, 17, pal.rockLight],
      ];
      for (const [x0, z0, x1, z1, topY, col] of steles) {
        vol.box(x0, 3, z0, x1, topY, z1, col, 0);
        vol.box(x0, topY - 2, z0, x0, topY, z0, pal.turfLight, 1);
      }
      vol.box(12, 3, 11, 14, 4, 12, pal.accentA, 1);
      break;
    }

    case 'quarry_pit': {
      // Stepped limestone quarry amphitheater + rainwater sump + wooden derrick boom
      vol.box(5, 3, 5, sx - 6, 14, 11, pal.rockLight, 0);
      vol.box(5, 3, 12, 11, 10, sz - 7, pal.rockTrim, 0);
      vol.box(sx - 12, 3, 12, sx - 6, 9, sz - 7, pal.bedrockMid, 0);
      vol.box(12, 2, 13, sx - 13, 2, sz - 10, pal.fluidOrGlow, fluidMat);
      // Wooden crane mast & diagonal boom
      vol.box(9, 11, 14, 10, 21, 15, pal.timberDark, 0);
      vol.box(10, 18, 15, 16, 19, 16, pal.timberPlank, 0);
      break;
    }

    case 'pillar_altar': {
      // Raised dressed-stone podium + intact & fallen carved pillars + central offering basin
      vol.box(7, 3, 7, sx - 8, 6, sz - 8, pal.bedrockMid, 0);
      vol.box(9, 7, 9, sx - 10, 7, sz - 10, pal.rockTrim, 0);
      vol.box(cx - 2, 8, cz - 2, cx + 1, 9, cz + 1, pal.rockLight, 0);
      // Standing pillars
      vol.box(10, 8, 10, 12, 19, 12, pal.rockLight, 0);
      vol.box(sx - 13, 8, 10, sx - 11, 15, 12, pal.rockTrim, 0);
      vol.box(10, 8, sz - 13, 12, 12, sz - 11, pal.bedrockMid, 0);
      // Fallen broken pillar across east side
      vol.box(cx + 2, 8, cz + 1, sx - 8, 10, cz + 3, pal.rockLight, 0);
      break;
    }

    case 'siege_frame': {
      // A-frame timber siege ram + half-sunken square iron-rimmed wheels + suspended ram log
      vol.box(6, 3, 7, 8, 8, 11, pal.timberDark, 0);
      vol.box(sx - 9, 3, 7, sx - 7, 8, 11, pal.timberDark, 0);
      vol.box(6, 3, sz - 11, 8, 7, sz - 7, pal.timberDark, 0);
      // Timber gantry beams
      vol.box(7, 3, 9, 9, 16, 10, pal.timberPlank, 0);
      vol.box(sx - 10, 3, 9, sx - 8, 16, 10, pal.timberPlank, 0);
      vol.box(7, 15, 9, sx - 8, 17, sz - 9, pal.timberDark, 0);
      // Hanging battering beam connected via front post + vine drape
      vol.box(cx - 1, 3, sz - 9, cx + 1, 15, sz - 8, pal.timberDark, 0);
      vol.box(cx - 2, 7, 8, cx + 1, 9, sz - 7, pal.timberPlank, 0);
      vol.box(8, 17, 10, 12, 18, 14, pal.turfMid, 1);
      break;
    }

    case 'beacon_mound': {
      // Battered rammed-earth & brick tower mound + ground vault shelter + charred top brazier
      vol.box(7, 3, 7, sx - 8, 10, sz - 8, pal.soilLoam, 0);
      vol.box(9, 11, 9, sx - 10, 18, sz - 10, pal.bedrockMid, 0);
      // Carve ground shelter vault opening on +Z
      vol.box(cx - 3, 3, cz - 1, cx + 2, 8, sz - 8, 0, 0);
      // Collapsed NE corner
      vol.box(cx + 1, 14, 9, sx - 10, 18, cz, 0, 0);
      // Signal brazier basin atop mound
      vol.box(cx - 3, 19, cz - 2, cx, 20, cz + 1, pal.bedrockDark, 0);
      vol.box(cx - 2, 20, cz - 1, cx - 1, 21, cz, pal.fluidOrGlow, fluidMat);
      break;
    }

    case 'stone_colossus': {
      // Half-buried mossy guardian torso, helmeted head, broad pauldrons & open stone palm
      vol.box(8, 3, 7, sx - 9, 12, 17, pal.bedrockMid, 0);
      vol.box(6, 8, 8, 10, 14, 15, pal.rockLight, 0);
      vol.box(sx - 11, 8, 8, sx - 7, 14, 15, pal.rockLight, 0);
      // Helmeted colossal head
      vol.box(cx - 4, 13, 8, cx + 3, 22, 15, pal.rockTrim, 0);
      vol.box(cx - 3, 17, 15, cx + 2, 18, 15, pal.bedrockDark, 0);
      vol.box(cx - 4, 22, 8, cx + 3, 23, 14, pal.turfMid, 1);
      // Outstretched forearm & open upturned palm on ground
      vol.box(cx + 3, 3, 16, cx + 8, 6, sz - 7, pal.rockLight, 0);
      vol.box(cx + 4, 7, sz - 10, cx + 7, 7, sz - 8, pal.accentA, 1);
      break;
    }

    case 'boundary_kiosk': {
      // 4-column stone-roofed roadside pavilion + central stele + stone benches + grass tufts
      vol.box(7, 3, 7, sx - 8, 4, sz - 8, pal.bedrockMid, 0);
      for (const [px, pz] of [[8, 8], [sx - 10, 8], [8, sz - 10], [sx - 10, sz - 10]]) {
        vol.box(px, 5, pz, px + 1, 14, pz + 1, pal.rockLight, 0);
      }
      // Stone benches & central boundary tablet
      vol.box(8, 5, 11, 9, 6, sz - 12, pal.rockTrim, 0);
      vol.box(cx - 2, 5, cz - 1, cx + 1, 12, cz, pal.bedrockDark, 0);
      // Overhanging stepped stone roof with wild grass tufts
      vol.box(6, 15, 6, sx - 7, 16, sz - 7, pal.bedrockMid, 0);
      vol.box(9, 17, 9, sx - 10, 18, sz - 10, pal.rockLight, 0);
      vol.box(10, 19, 10, 13, 20, 12, pal.turfLight, 1);
      break;
    }

    case 'bronze_bell': {
      // Tilted half-buried patinated bronze temple bell + top suspension yoke + oilcloth bundle
      vol.box(7, 3, 7, sx - 8, 9, sz - 8, pal.accentA, 0);
      vol.box(8, 10, 8, sx - 9, 15, sz - 9, pal.turfDark, 0);
      vol.box(10, 16, 10, sx - 11, 18, sz - 11, pal.accentA, 0);
      vol.box(cx - 2, 19, cz - 1, cx + 1, 21, cz, pal.bedrockDark, 0);
      // Carve dry hollow mouth on +Z revealing oilcloth packet
      vol.box(cx - 3, 3, cz, cx + 2, 7, sz - 8, 0, 0);
      vol.box(cx - 1, 3, cz + 1, cx, 4, cz + 2, pal.accentB, 1);
      break;
    }

    case 'natural_arch': {
      // Twin red-sandstone canyon buttresses + sweeping wind-carved natural rock bridge
      vol.box(4, 3, cz - 5, 11, 16, cz + 4, pal.bedrockDark, 0);
      vol.box(sx - 12, 3, cz - 5, sx - 5, 16, cz + 4, pal.bedrockDark, 0);
      vol.box(7, 14, cz - 4, 14, 19, cz + 3, pal.bedrockMid, 0);
      vol.box(sx - 15, 14, cz - 4, sx - 8, 19, cz + 3, pal.bedrockMid, 0);
      vol.box(11, 18, cz - 3, sx - 12, 22, cz + 2, pal.rockLight, 0);
      vol.box(13, 23, cz - 2, sx - 14, 23, cz + 1, pal.rockTrim, 0);
      break;
    }

    case 'crow_roost_tree': {
      // Gnarled bleached oak snag + root hollow with shiny trinket + 3 twig crow nests
      vol.box(cx - 3, 3, cz - 3, cx + 2, 7, cz + 2, pal.rockTrim, 0);
      vol.box(cx - 1, 3, cz + 2, cx, 5, cz + 2, 0, 0);
      vol.set(cx - 1, 3, cz + 1, pal.fluidOrGlow, 1);
      vol.box(cx - 2, 8, cz - 2, cx + 1, 16, cz + 1, pal.rockLight, 0);
      // Crooked limbs & dark twig nests
      vol.box(cx - 7, 15, cz - 1, cx - 2, 16, cz, pal.rockTrim, 0);
      vol.box(cx - 8, 17, cz - 2, cx - 5, 18, cz + 1, pal.timberDark, 1);
      vol.box(cx + 1, 14, cz, cx + 6, 15, cz + 1, pal.rockTrim, 0);
      vol.box(cx + 4, 16, cz - 1, cx + 7, 17, cz + 2, pal.timberDark, 1);
      break;
    }

    case 'hunter_lean_to': {
      // Forked pine-pole lean-to shelter + slanted birch-bark roof + firewood stack & hanging pot
      vol.box(8, 3, 8, 9, 14, 9, pal.timberDark, 0);
      vol.box(sx - 10, 3, 8, sx - 9, 14, 9, pal.timberDark, 0);
      vol.box(8, 3, sz - 11, 9, 7, sz - 10, pal.timberDark, 0);
      vol.box(sx - 10, 3, sz - 11, sx - 9, 7, sz - 10, pal.timberDark, 0);
      for (let step = 0; step <= 7; step += 1) {
        const ry = 14 - step;
        const rz = 8 + step * 2;
        vol.box(7, ry, rz, sx - 8, ry + 1, Math.min(sz - 8, rz + 2), pal.timberPlank, 0);
      }
      vol.box(10, 3, 10, 14, 6, 12, pal.accentB, 0);
      vol.box(cx, 3, 14, cx + 2, 5, 16, pal.accentA, 1);
      break;
    }

    case 'megabeast_ribs': {
      // Sun-bleached rib-cage arcade rising from grassy slope
      for (let r = 0; r < 4; r += 1) {
        const rz = 7 + r * 5;
        vol.box(7, 3, rz, 9, 12, rz + 1, pal.accentA, 0);
        vol.box(sx - 10, 3, rz, sx - 8, 12, rz + 1, pal.accentA, 0);
        vol.box(9, 12, rz, 12, 17, rz + 1, pal.accentA, 0);
        vol.box(sx - 13, 12, rz, sx - 10, 17, rz + 1, pal.accentA, 0);
        vol.box(12, 17, rz, sx - 13, 18, rz + 1, pal.rockTrim, 0);
      }
      break;
    }

    case 'cliff_beehive': {
      // Limestone crag overhang + tiered golden wild honeycomb + climbing pegs
      vol.box(5, 3, 4, sx - 6, 18, 11, pal.rockLight, 0);
      vol.box(6, 16, 11, sx - 7, 20, 17, pal.rockTrim, 0);
      // Hanging golden wax combs anchored under overhang
      vol.box(cx - 3, 11, 13, cx + 2, 15, 16, pal.accentA, 1);
      vol.box(cx - 2, 9, 14, cx + 1, 10, 15, pal.fluidOrGlow, 1);
      // Wooden climbing pegs hammered into rock face
      vol.set(8, 6, 12, pal.timberDark, 0);
      vol.set(9, 9, 12, pal.timberDark, 0);
      break;
    }

    case 'hollow_camphor': {
      // Massive split hollow camphor trunk + charred lightning scar + sprouting green canopy bough
      vol.box(8, 3, 8, sx - 9, 18, sz - 9, pal.timberPlank, 0);
      vol.box(11, 3, 11, sx - 12, 18, sz - 7, 0, 0);
      vol.box(10, 3, 10, 11, 17, 13, pal.bedrockDark, 0);
      // Living side branch & lush green foliage crown
      vol.box(6, 15, 7, 12, 19, 12, pal.timberDark, 0);
      vol.box(4, 19, 5, 17, 24, 16, pal.turfMid, 1);
      vol.box(6, 25, 7, 14, 25, 14, pal.turfLight, 1);
      break;
    }

    case 'hermit_grotto': {
      // Sandstone bluff grotto + hanging ivy curtain + stone apothecary table & mortar
      vol.box(5, 3, 5, sx - 6, 18, sz - 9, pal.bedrockMid, 0);
      vol.box(7, 19, 6, sx - 8, 20, sz - 11, pal.turfDark, 1);
      vol.box(9, 3, 10, sx - 10, 13, sz - 9, 0, 0);
      // Hanging vine strands at cave mouth
      for (let vx = 10; vx <= sx - 11; vx += 3) {
        vol.box(vx, 10, sz - 9, vx, 15, sz - 9, pal.turfLight, 1);
      }
      // Interior stone bench, herb jars & candle
      vol.box(11, 3, 12, 16, 6, 14, pal.rockLight, 0);
      vol.set(12, 7, 13, pal.accentA, 1);
      vol.set(15, 7, 13, pal.fluidOrGlow, fluidMat);
      break;
    }

    case 'boulder_hollow': {
      // Cluster of leaning giant boulders creating a sheltered windbreak hollow
      vol.box(5, 3, 5, 15, 15, 13, pal.bedrockDark, 0);
      vol.box(15, 3, 6, sx - 6, 17, 14, pal.bedrockMid, 0);
      vol.box(5, 3, 14, 11, 13, sz - 7, pal.rockLight, 0);
      vol.box(sx - 12, 3, 14, sx - 6, 12, sz - 8, pal.bedrockMid, 0);
      vol.box(10, 14, 9, 20, 18, 16, pal.rockTrim, 0);
      break;
    }

    case 'blue_ice_cave': {
      // Translucent stepped blue-ice glacier wall + snow roof + birch sled lean
      vol.box(5, 3, 5, sx - 6, 19, sz - 9, pal.fluidOrGlow, fluidMat);
      vol.box(6, 19, 6, sx - 7, 22, sz - 10, pal.turfLight, 1);
      vol.box(10, 3, 10, sx - 11, 14, sz - 9, 0, 0);
      vol.box(8, 3, sz - 9, 9, 10, sz - 8, pal.timberPlank, 0);
      break;
    }

    case 'basalt_pillars': {
      // Cluster of stepped multi-height dark basalt columns with frost caps
      const cols = [
        [6, 6, 11, 11, 14],
        [12, 5, 18, 11, 23],
        [19, 7, 25, 13, 18],
        [7, 13, 13, 19, 19],
        [14, 13, 20, 19, 12],
        [21, 15, 27, 21, 15],
      ];
      for (let i = 0; i < cols.length; i += 1) {
        const [x0, z0, x1, z1, topY] = cols[i];
        vol.box(x0, 3, z0, x1, topY - 1, z1, (i & 1) ? pal.bedrockDark : pal.bedrockMid, 0);
        vol.box(x0 + 1, topY, z0 + 1, x1 - 1, topY, z1 - 1, pal.rockTrim, 1);
      }
      break;
    }

    case 'sulfur_vent': {
      // Volcanic cinder mound + yellow sulfur crust throat + glowing thermal fissure
      vol.box(7, 3, 7, sx - 8, 8, sz - 8, pal.bedrockMid, 0);
      vol.box(10, 9, 10, sx - 11, 13, sz - 11, pal.rockLight, 0);
      vol.box(12, 13, 12, sx - 13, 15, sz - 13, pal.accentA, 1);
      vol.box(cx - 2, 10, cz - 2, cx + 1, 15, cz + 1, pal.fluidOrGlow, fluidMat);
      break;
    }

    case 'snow_cairn': {
      // Stacked slate cairn + larch marker pole + red cloth pennant
      vol.box(7, 3, 7, sx - 8, 6, sz - 8, pal.bedrockMid, 0);
      vol.box(9, 7, 9, sx - 10, 11, sz - 10, pal.rockLight, 0);
      vol.box(11, 12, 11, sx - 12, 14, sz - 12, pal.rockTrim, 0);
      vol.box(cx, 15, cz, cx, 22, cz, pal.timberDark, 0);
      vol.box(cx + 1, 19, cz, cx + 5, 21, cz, pal.accentA, 1);
      break;
    }

    case 'frozen_ice_hole': {
      // Thick snow-rimmed ice sheet + square dark-blue water hole + ice chisel & creel stool
      vol.box(4, 3, 4, sx - 5, 4, sz - 5, pal.turfLight, 1);
      vol.box(cx - 4, 3, cz - 4, cx + 3, 4, cz + 3, pal.turfMid, 1);
      vol.box(cx - 2, 2, cz - 2, cx + 1, 3, cz + 1, pal.fluidOrGlow, fluidMat);
      // Angler wooden stool, basket & upright chisel
      vol.box(6, 5, cz - 1, 8, 6, cz + 1, pal.timberPlank, 0);
      vol.box(6, 5, cz + 3, 7, 9, cz + 3, pal.timberDark, 0);
      break;
    }

    case 'obsidian_scree': {
      // Diagonal talus slope of glossy dark obsidian slabs & fractured glass shards
      for (let step = 0; step < 6; step += 1) {
        vol.box(5, 3 + step * 2, 5, sx - 6, 4 + step * 2, sz - 7 - step * 3, pal.bedrockDark, 0);
      }
      vol.box(9, 13, 7, 14, 19, 11, pal.bedrockMid, 0);
      vol.box(17, 11, 9, 23, 17, 13, pal.rockLight, 0);
      vol.box(12, 7, 16, 16, 11, 19, pal.rockTrim, 0);
      break;
    }

    case 'shepherd_fold': {
      // U-shaped dry-stone alpine sheepfold wall + corner slate stove & straw bunk
      vol.box(5, 3, 5, sx - 6, 9, 7, pal.bedrockMid, 0);
      vol.box(5, 3, 7, 7, 8, sz - 6, pal.rockLight, 0);
      vol.box(sx - 8, 3, 7, sx - 6, 8, sz - 9, pal.bedrockMid, 0);
      vol.box(8, 3, 8, 13, 4, 12, pal.accentB, 1);
      vol.box(sx - 12, 3, 8, sx - 9, 5, 11, pal.bedrockDark, 0);
      break;
    }

    case 'meteor_crater':
    default: {
      // Turned-up scorched impact rim + sunken pit + glowing metallic star-iron core
      vol.box(5, 3, 5, sx - 6, 7, 9, pal.bedrockMid, 0);
      vol.box(5, 3, sz - 10, sx - 6, 6, sz - 6, pal.bedrockMid, 0);
      vol.box(5, 3, 9, 9, 7, sz - 10, pal.bedrockDark, 0);
      vol.box(sx - 10, 3, 9, sx - 6, 7, sz - 10, pal.bedrockDark, 0);
      // Central metallic meteor core with warm fissure glow
      vol.box(cx - 3, 3, cz - 3, cx + 2, 9, cz + 2, pal.rockTrim, 0);
      vol.box(cx - 1, 9, cz - 1, cx, 10, cz, pal.fluidOrGlow, fluidMat);
      break;
    }
  }

  return vol;
}

/**
 * Adapter allowing `BiomeAndLandformBase.stampGeologicalWonder(painter, wx, wy, wz, seed)`
 * to stamp the landmark directly onto any external `{ setVoxel(x,y,z,hex) }` or `{ box(...) }` painter.
 */
export function stampLandmarkOntoPainter(spec, pal, painter, wx, wy, wz, variantSeed = 0) {
  if (!painter) return;
  const vol = sculptWildernessLandmarkVolume(spec, pal, variantSeed);
  sweepLandmarkFloatingVoxels(vol, true);
  const ox = Math.trunc(wx) - (vol.sx >> 1);
  const oy = Math.trunc(wy);
  const oz = Math.trunc(wz) - (vol.sz >> 1);

  const setFn =
    typeof painter.setVoxel === 'function'
      ? (x, y, z, col) => painter.setVoxel(x, y, z, col)
      : typeof painter.set === 'function'
        ? (x, y, z, col) => painter.set(x, y, z, col)
        : null;

  if (!setFn) return;
  for (let vy = 0; vy < vol.sy; vy += 1) {
    for (let vz = 0; vz < vol.sz; vz += 1) {
      for (let vx = 0; vx < vol.sx; vx += 1) {
        const col = vol.get(vx, vy, vz);
        if (col !== 0) {
          setFn(ox + vx, oy + vy, oz + vz, col);
        }
      }
    }
  }
}

export function greedyMeshLandmarkGrid(vol, voxelSizeMeters, materialKeys) {
  const vs = Number(voxelSizeMeters);
  const ox = -(vol.sx * vs) * 0.5;
  const oy = 0;
  const oz = -(vol.sz * vs) * 0.5;
  const maxMat = materialKeys.length - 1;
  const dims = [vol.sx, vol.sy, vol.sz];

  const buckets = materialKeys.map((materialKey, bucketIdx) => ({
    materialKey,
    bucketIdx,
    positions: [],
    normals: [],
    colors: [],
    indices: [],
    quadCount: 0,
  }));

  const distinctColors = new Set();
  const coord = [0, 0, 0];
  const nCoord = [0, 0, 0];

  for (let f = 0; f < FACE_AXES.length; f += 1) {
    const face = FACE_AXES[f];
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
          maskMat[idx] = Math.min(maxMat, vol.getMat(coord[0], coord[1], coord[2]));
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
          let w = 1;
          while (u + w < uLen && maskCol[mIdx + w] === col && maskMat[mIdx + w] === matBucket) {
            w += 1;
          }
          let h = 1;
          let canExpand = true;
          while (v + h < vLen && canExpand) {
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
            const clearRow = (v + dv) * uLen + u;
            for (let du = 0; du < w; du += 1) {
              maskCol[clearRow + du] = 0;
            }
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
  };
}
