/**
 * @file src/content/packs/biomes/random_biome_landmarks/landmarkVoxelMesher.js
 * V2 Sculpted Wilderness Landmark Builder powered by `src/core/VoxelCraftKernel.js`
 * (`VoxelCraftGrid` + `buildCraftAssetHandle`, 26-neighbor Baked Vertex AO, directional
 * shading, zero random wall noise, fine 0.034m-0.050m micro-voxel sculpting).
 *
 * Strict hygiene: zero smooth words, zero external IP terms, zero emoji, zero middle-dot chars.
 */

import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
  lerpColorHex,
  shadeColorHex,
} from '../../../../core/VoxelCraftKernel.js';

export const WONDER_VOXEL_M = 0.05;
export const PROP_VOXEL_M = 0.034;

export const WONDER_SHARED_MATERIALS = Object.freeze([
  'voxel_biome_stone_shared',
  'voxel_biome_turf_shared',
  'voxel_biome_water_emissive_shared',
]);

export const PROP_SHARED_MATERIALS = Object.freeze([
  'voxel_biome_stone_shared',
  'voxel_biome_turf_shared',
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

/**
 * Wrapper around VoxelCraftGrid exposing 3x fine-scale helpers while keeping
 * `sx`, `sy`, `sz`, `countSolidVoxels()` and `get()` compatible with callers.
 */
export class LandmarkVoxelGrid extends VoxelCraftGrid {
  constructor(sx, sy, sz, voxelSizeMeters = WONDER_VOXEL_M, materialKeys = WONDER_SHARED_MATERIALS) {
    super(sx, sy, sz, { voxelSizeMeters, materialKeys });
    this.sx = this.dimX;
    this.sy = this.dimY;
    this.sz = this.dimZ;
  }

  boxMat(x0, y0, z0, x1, y1, z1, colorHex, matIdx = 0) {
    if (!colorHex) {
      this.clearBox(x0, y0, z0, x1, y1, z1);
      return;
    }
    this.box(x0, y0, z0, x1, y1, z1, colorHex, matIdx + 1);
  }

  setMat(x, y, z, colorHex, matIdx = 0) {
    if (!colorHex) {
      this.clear(x, y, z);
      return;
    }
    this.set(x, y, z, colorHex, matIdx + 1);
  }

  countSolidVoxels() {
    let n = 0;
    for (let i = 0; i < this.cells.length; i += 1) {
      if (this.cells[i] !== 0) n += 1;
    }
    return n;
  }
}

export function sweepLandmarkFloatingVoxels(vol, pruneInPlace = true) {
  const { dimX, dimY, dimZ, cells } = vol;
  const strideZ = dimX;
  const strideY = dimX * dimZ;
  const total = cells.length;
  const visited = new Uint8Array(total);
  const queue = new Int32Array(total);
  let head = 0;
  let tail = 0;

  for (let idx = 0; idx < strideY; idx += 1) {
    if (cells[idx] !== 0) {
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

    if (x > 0 && !visited[curr - 1] && cells[curr - 1] !== 0) {
      visited[curr - 1] = 1;
      queue[tail++] = curr - 1;
    }
    if (x + 1 < dimX && !visited[curr + 1] && cells[curr + 1] !== 0) {
      visited[curr + 1] = 1;
      queue[tail++] = curr + 1;
    }
    if (z > 0 && !visited[curr - strideZ] && cells[curr - strideZ] !== 0) {
      visited[curr - strideZ] = 1;
      queue[tail++] = curr - strideZ;
    }
    if (z + 1 < dimZ && !visited[curr + strideZ] && cells[curr + strideZ] !== 0) {
      visited[curr + strideZ] = 1;
      queue[tail++] = curr + strideZ;
    }
    if (y > 0 && !visited[curr - strideY] && cells[curr - strideY] !== 0) {
      visited[curr - strideY] = 1;
      queue[tail++] = curr - strideY;
    }
    if (y + 1 < dimY && !visited[curr + strideY] && cells[curr + strideY] !== 0) {
      visited[curr + strideY] = 1;
      queue[tail++] = curr + strideY;
    }
  }

  let floating = 0;
  for (let i = 0; i < total; i += 1) {
    if (cells[i] !== 0 && !visited[i]) {
      floating += 1;
      if (pruneInPlace) cells[i] = 0;
    }
  }
  return floating;
}

/**
 * Clean, zero-noise stratified geological base plinth + stepped turf shoulder + weathered boulders
 * + traveler hearth and pack (exposes >= 12 distinct palette colors while keeping faces clean for AO merge).
 */
function stampCleanLandmarkPlinth(vol, pal, isProp, fluidMat) {
  const { sx, sz } = vol;
  const pad = isProp ? 5 : 6;

  // 4 clean stepped geological & turf layers (zero per-voxel hash noise!)
  vol.boxMat(pad, 0, pad, sx - 1 - pad, 1, sz - 1 - pad, pal.bedrockDark, 0);
  vol.boxMat(pad + 1, 2, pad + 1, sx - 2 - pad, 3, sz - 2 - pad, pal.bedrockMid, 0);
  vol.boxMat(pad + 2, 4, pad + 2, sx - 3 - pad, 4, sz - 3 - pad, pal.soilDark, 0);
  vol.boxMat(pad + 3, 5, pad + 3, sx - 4 - pad, 5, sz - 4 - pad, pal.soilLoam, 1);
  vol.boxMat(pad + 4, 6, pad + 4, (sx >> 1), 6, sz - 5 - pad, pal.turfDark, 1);
  vol.boxMat((sx >> 1) + 1, 6, pad + 4, sx - 5 - pad, 6, (sz >> 1), pal.turfMid, 1);
  vol.boxMat((sx >> 1) + 1, 6, (sz >> 1) + 1, sx - 5 - pad, 6, sz - 5 - pad, pal.turfLight, 1);

  // Corner stepped erratic boulders
  vol.boxMat(pad + 4, 7, pad + 4, pad + 10, 10, pad + 10, pal.rockLight, 0);
  vol.boxMat(pad + 6, 11, pad + 6, pad + 9, 13, pad + 9, pal.rockTrim, 0);

  // Traveler stone campfire hearth + glowing embers + oak crate & Supply roll
  const tx = sx - pad - 13;
  const tz = sz - pad - 13;
  vol.boxMat(tx, 7, tz, tx + 6, 8, tz + 6, pal.rockTrim, 0);
  vol.boxMat(tx + 2, 8, tz + 2, tx + 4, 9, tz + 4, pal.fluidOrGlow, fluidMat);
  vol.boxMat(tx - 8, 7, tz + 1, tx - 3, 10, tz + 5, pal.timberPlank, 0);
  vol.boxMat(tx - 8, 9, tz + 1, tx - 3, 9, tz + 5, pal.timberDark, 0);
  vol.boxMat(tx - 7, 11, tz + 2, tx - 5, 12, tz + 4, pal.accentA, 1);
  vol.boxMat(tx - 4, 11, tz + 2, tx - 3, 12, tz + 4, pal.accentB, 1);
}

/**
 * Sculpts all 32 wilderness landmarks at 3x fine micro-voxel scale (0.034m prop / 0.050m wonder)
 * with stepped rock veins, waterfall white-foam ribbons, recessed stele grooves, gnarled roots,
 * `sculptLayeredCanopy` crowns, and fissure crystal clusters.
 */
export function sculptWildernessLandmarkVolume(spec, pal, variantSeed = 0) {
  const isProp = spec.category === 'prop';
  const k = isProp ? 2 : 3; // 52x48x52 for props (<= 2900v), 102x84x96 for wonders (1500-5600v)
  const sx = (isProp ? 26 : 34) * k;
  const sy = (isProp ? 24 : 28) * k;
  const sz = (isProp ? 26 : 32) * k;
  const vs = isProp ? PROP_VOXEL_M : WONDER_VOXEL_M;
  const matKeys = isProp ? PROP_SHARED_MATERIALS : WONDER_SHARED_MATERIALS;
  const vol = new LandmarkVoxelGrid(sx, sy, sz, vs, matKeys);
  const fluidMat = isProp ? 1 : 2;
  const cx = sx >> 1;
  const cz = sz >> 1;
  const foamHex = lerpColorHex(pal.fluidOrGlow, 0xf2fbff, 0.65);
  const veinHex = shadeColorHex(pal.rockTrim, 1.18, 0.2);

  stampCleanLandmarkPlinth(vol, pal, isProp, fluidMat);

  // Scaled coordinate box helper mapping coarse design coords -> fine 2x/3x craft grid (y base = 7)
  const sb = (x0, y0, z0, x1, y1, z1, col, m = 0) => {
    const ay0 = y0 <= 2 ? y0 * 2 + 2 : 6 + (y0 - 2) * k;
    const ay1 = y1 <= 2 ? y1 * 2 + 3 : 6 + (y1 - 2) * k + (k - 1);
    vol.boxMat(x0 * k, ay0, z0 * k, x1 * k + (k - 1), ay1, z1 * k + (k - 1), col, m);
  };

  switch (spec.motif) {
    case 'broken_bridge': {
      sb(12, 2, 3, 21, 2, 28, pal.fluidOrGlow, fluidMat);
      vol.boxMat(cx - 4, 6, 12, cx + 4, 6, sz - 14, foamHex, fluidMat);
      sb(4, 3, 12, 12, 8, 19, pal.bedrockMid, 0);
      sb(12, 7, 13, 15, 10, 18, pal.rockLight, 0);
      sb(14, 10, 13, 17, 11, 18, pal.rockTrim, 0);
      sb(4, 9, 12, 14, 10, 12, veinHex, 0);
      sb(4, 9, 19, 14, 10, 19, pal.turfMid, 1);
      sb(22, 3, 13, 29, 6, 18, pal.bedrockDark, 0);
      sb(22, 7, 14, 25, 8, 17, pal.turfDark, 1);
      sb(8, 3, 21, 9, 8, 22, pal.timberDark, 0);
      sb(7, 3, 23, 9, 4, 24, pal.accentA, 1);
      break;
    }

    case 'shipwreck_reef': {
      sb(4, 2, 4, 29, 2, 27, pal.fluidOrGlow, fluidMat);
      sb(6, 3, 7, 13, 10, 14, pal.bedrockDark, 0);
      sb(7, 6, 7, 13, 7, 14, veinHex, 0);
      sb(8, 11, 9, 12, 14, 12, pal.bedrockMid, 0);
      sb(11, 3, 10, 27, 5, 20, pal.timberDark, 0);
      for (let rx = 12; rx <= 26; rx += 3) {
        sb(rx, 5, 9, rx, 10, 10, pal.timberPlank, 0);
        sb(rx, 5, 20, rx, 9, 21, pal.timberPlank, 0);
      }
      sb(18, 5, 16, 19, 18, 17, pal.timberDark, 0);
      // 1-voxel thin tattered sail membrane hanging from broken mainmast
      vol.sculptThinMembrane(
        { x: 19 * k, y: 6 + 15 * k, z: 16 * k },
        { x: 24 * k, y: 6 + 13 * k, z: 13 * k },
        { x: 20 * k, y: 6 + 9 * k, z: 18 * k },
        { color: pal.rockTrim, edgeColor: veinHex, matKey: 2, thickness: 1, steps: 22 }
      );
      sb(15, 5, 17, 17, 7, 19, pal.accentA, 1);
      break;
    }

    case 'hotspring_pool': {
      sb(6, 3, 6, 27, 5, 25, pal.rockLight, 0);
      sb(7, 6, 7, 26, 6, 24, pal.rockTrim, 0);
      sb(9, 4, 9, 24, 6, 22, pal.fluidOrGlow, fluidMat);
      vol.boxMat(cx - 6, 6 + 4 * k, cz - 4, cx + 6, 6 + 4 * k, cz + 4, foamHex, fluidMat);
      sb(7, 7, 7, 13, 7, 11, pal.turfMid, 1);
      sb(21, 7, 20, 26, 7, 24, pal.turfLight, 1);
      sb(12, 6, 5, 21, 13, 9, pal.bedrockMid, 0);
      sb(12, 9, 5, 21, 10, 9, veinHex, 0);
      sb(14, 14, 6, 19, 16, 8, pal.turfDark, 1);
      sb(8, 7, 22, 10, 7, 23, pal.timberPlank, 0);
      break;
    }

    case 'reed_shoal': {
      sb(4, 2, 4, 29, 2, 27, pal.fluidOrGlow, fluidMat);
      sb(7, 3, 8, 26, 4, 24, pal.soilLoam, 1);
      sb(11, 4, 14, 22, 6, 19, pal.timberDark, 0);
      sb(13, 5, 15, 20, 6, 18, pal.soilDark, 0);
      sb(15, 6, 16, 17, 7, 17, pal.timberPlank, 0);
      for (const [rx, rz] of [[8, 9], [10, 12], [9, 18], [22, 10], [24, 15], [21, 20], [14, 8]]) {
        vol.boxMat(rx * k, 6 + 2 * k, rz * k, rx * k + 1, 6 + 10 * k, rz * k + 1, pal.turfMid, 1);
        vol.boxMat(rx * k, 6 + 11 * k, rz * k, rx * k + 1, 6 + 13 * k, rz * k + 1, pal.accentA, 1);
      }
      break;
    }

    case 'twin_falls': {
      // Stratified cliff + behind-falls cave + twin stepped white-foam waterfall ribbons + plunge pool
      sb(5, 3, 4, 28, 19, 13, pal.bedrockMid, 0);
      sb(5, 8, 4, 28, 9, 13, pal.bedrockDark, 0);
      sb(5, 14, 4, 28, 15, 13, veinHex, 0);
      sb(7, 20, 5, 26, 22, 11, pal.turfDark, 1);
      sb(12, 4, 9, 21, 10, 13, 0, 0);
      sb(15, 4, 10, 18, 5, 11, pal.accentA, 0);
      // Twin cascades with bright white-foam core streams & splash aprons
      sb(11, 4, 13, 14, 20, 14, pal.fluidOrGlow, fluidMat);
      vol.boxMat(12 * k, 6 + 2 * k, 14 * k + 1, 13 * k + 1, 6 + 18 * k, 14 * k + 2, foamHex, fluidMat);
      sb(19, 4, 13, 22, 20, 14, pal.fluidOrGlow, fluidMat);
      vol.boxMat(20 * k, 6 + 2 * k, 14 * k + 1, 21 * k + 1, 6 + 18 * k, 14 * k + 2, foamHex, fluidMat);
      sb(7, 2, 14, 26, 3, 25, pal.fluidOrGlow, fluidMat);
      vol.boxMat(11 * k, 6 + 2 * k, 15 * k, 22 * k, 6 + 2 * k, 17 * k, foamHex, fluidMat);
      sb(6, 3, 14, 8, 6, 20, pal.rockLight, 0);
      break;
    }

    case 'salt_pan': {
      sb(6, 3, 6, 27, 3, 25, pal.rockTrim, 0);
      sb(9, 4, 9, 14, 7, 14, pal.rockLight, 0);
      sb(10, 8, 10, 13, 10, 13, veinHex, 0);
      sb(19, 4, 17, 24, 6, 21, pal.rockLight, 0);
      sb(14, 3, 14, 18, 3, 18, pal.fluidOrGlow, fluidMat);
      sb(8, 4, 21, 12, 5, 22, pal.timberPlank, 0);
      sb(13, 4, 21, 14, 6, 22, pal.accentA, 0);
      break;
    }

    case 'tower_headland': {
      sb(4, 2, 24, 29, 2, 28, pal.fluidOrGlow, fluidMat);
      sb(7, 3, 6, 26, 8, 23, pal.bedrockDark, 0);
      sb(7, 6, 6, 26, 6, 23, veinHex, 0);
      sb(12, 9, 8, 21, 21, 17, pal.bedrockMid, 0);
      sb(14, 10, 10, 19, 21, 15, 0, 0);
      sb(17, 16, 8, 21, 21, 13, 0, 0);
      sb(14, 9, 10, 16, 12, 12, pal.rockLight, 0);
      sb(17, 9, 13, 18, 10, 14, pal.accentA, 1);
      break;
    }

    case 'dam_waterwheel': {
      sb(5, 3, 14, 19, 8, 17, pal.timberDark, 0);
      sb(6, 2, 5, 27, 3, 13, pal.fluidOrGlow, fluidMat);
      sb(20, 4, 11, 22, 15, 20, pal.timberPlank, 0);
      sb(20, 6, 13, 22, 13, 18, 0, 0);
      sb(19, 9, 15, 23, 10, 16, pal.timberDark, 0);
      sb(16, 14, 6, 21, 15, 16, pal.timberPlank, 0);
      vol.boxMat(20 * k, 6 + 3 * k, 15 * k, 21 * k, 6 + 13 * k, 16 * k, foamHex, fluidMat);
      sb(16, 3, 6, 17, 13, 7, pal.bedrockMid, 0);
      break;
    }

    case 'stele_grove': {
      // Prop (2x): 5 weathered battle steles with carved vertical inscription grooves & broken spear
      const steles = [
        [6, 6, 9, 8, 16, pal.rockLight],
        [12, 5, 15, 7, 19, pal.bedrockMid],
        [17, 8, 20, 10, 14, pal.rockTrim],
        [8, 14, 11, 16, 13, pal.bedrockMid],
        [15, 15, 18, 17, 17, pal.rockLight],
      ];
      for (const [x0, z0, x1, z1, topY, col] of steles) {
        sb(x0, 3, z0, x1, topY, z1, col, 0);
        // Carved recessed inscription groove on front face
        const gx = x0 * k + 2;
        const gz = z1 * k + (k - 1);
        vol.clearBox(gx, 6 + 4 * k, gz, gx + 1, 6 + (topY - 4) * k, gz);
        vol.boxMat(gx, 6 + 4 * k, gz - 1, gx + 1, 6 + (topY - 4) * k, gz - 1, pal.bedrockDark, 0);
        sb(x0, topY - 1, z0, x0, topY, z0, pal.turfLight, 1);
      }
      sb(12, 3, 11, 14, 4, 12, pal.accentA, 1);
      break;
    }

    case 'quarry_pit': {
      sb(5, 3, 5, 28, 14, 11, pal.rockLight, 0);
      sb(5, 8, 5, 28, 9, 11, veinHex, 0);
      sb(5, 3, 12, 11, 10, 25, pal.rockTrim, 0);
      sb(22, 3, 12, 28, 9, 25, pal.bedrockMid, 0);
      sb(12, 2, 13, 21, 2, 22, pal.fluidOrGlow, fluidMat);
      sb(9, 11, 14, 10, 21, 15, pal.timberDark, 0);
      sb(10, 18, 15, 16, 19, 16, pal.timberPlank, 0);
      break;
    }

    case 'pillar_altar': {
      sb(7, 3, 7, 26, 6, 24, pal.bedrockMid, 0);
      sb(9, 7, 9, 24, 7, 22, pal.rockTrim, 0);
      sb(15, 8, 14, 18, 9, 17, pal.rockLight, 0);
      // Standing fluted pillars with vertical corner flutes
      for (const [px0, pz0, px1, pz1, py] of [
        [10, 10, 12, 12, 19],
        [21, 10, 23, 12, 15],
        [10, 19, 12, 21, 12],
      ]) {
        sb(px0, 8, pz0, px1, py, pz1, pal.rockLight, 0);
        sb(px0, py, pz0, px1, py, pz1, veinHex, 0);
      }
      sb(19, 8, 17, 26, 10, 19, pal.rockLight, 0);
      break;
    }

    case 'siege_frame': {
      sb(6, 3, 7, 8, 8, 11, pal.timberDark, 0);
      sb(17, 3, 7, 19, 8, 11, pal.timberDark, 0);
      sb(6, 3, 15, 8, 7, 19, pal.timberDark, 0);
      sb(7, 3, 9, 9, 16, 10, pal.timberPlank, 0);
      sb(16, 3, 9, 18, 16, 10, pal.timberPlank, 0);
      sb(7, 15, 9, 18, 17, 17, pal.timberDark, 0);
      sb(12, 3, 17, 14, 15, 18, pal.timberDark, 0);
      sb(11, 7, 8, 14, 9, 19, pal.timberPlank, 0);
      sb(8, 17, 10, 12, 18, 14, pal.turfMid, 1);
      break;
    }

    case 'beacon_mound': {
      sb(7, 3, 7, 26, 10, 24, pal.soilLoam, 0);
      sb(9, 11, 9, 24, 18, 22, pal.bedrockMid, 0);
      sb(9, 14, 9, 24, 15, 22, veinHex, 0);
      sb(14, 3, 15, 19, 8, 24, 0, 0);
      sb(18, 14, 9, 24, 18, 16, 0, 0);
      sb(14, 19, 14, 17, 20, 17, pal.bedrockDark, 0);
      sb(15, 20, 15, 16, 21, 16, pal.fluidOrGlow, fluidMat);
      break;
    }

    case 'stone_colossus': {
      sb(8, 3, 7, 25, 12, 17, pal.bedrockMid, 0);
      sb(11, 7, 17, 22, 11, 18, veinHex, 0); // carved breastplate relief band
      sb(6, 8, 8, 10, 14, 15, pal.rockLight, 0);
      sb(23, 8, 8, 27, 14, 15, pal.rockLight, 0);
      sb(13, 13, 8, 20, 22, 15, pal.rockTrim, 0);
      sb(14, 17, 15, 19, 18, 15, pal.bedrockDark, 0);
      sb(13, 22, 8, 20, 23, 14, pal.turfMid, 1);
      sb(20, 3, 16, 25, 6, 25, pal.rockLight, 0);
      sb(21, 7, 22, 24, 7, 24, pal.accentA, 1);
      break;
    }

    case 'boundary_kiosk': {
      sb(7, 3, 7, 26, 4, 24, pal.bedrockMid, 0);
      for (const [px, pz] of [[8, 8], [24, 8], [8, 22], [24, 22]]) {
        sb(px, 5, pz, px + 1, 14, pz + 1, pal.rockLight, 0);
      }
      sb(8, 5, 11, 9, 6, 20, pal.rockTrim, 0);
      sb(15, 5, 15, 18, 12, 16, pal.bedrockDark, 0);
      vol.clearBox(16 * k, 6 + 5 * k, 16 * k + 2, 17 * k, 6 + 9 * k, 16 * k + 2);
      sb(6, 15, 6, 27, 16, 25, pal.bedrockMid, 0);
      sb(9, 17, 9, 24, 18, 22, pal.rockLight, 0);
      sb(10, 19, 10, 14, 20, 13, pal.turfLight, 1);
      break;
    }

    case 'bronze_bell': {
      sb(7, 3, 7, 18, 9, 18, pal.accentA, 0);
      sb(7, 6, 7, 18, 6, 18, veinHex, 0);
      sb(8, 10, 8, 17, 15, 17, pal.turfDark, 0);
      sb(10, 16, 10, 15, 18, 15, pal.accentA, 0);
      sb(11, 19, 12, 14, 21, 13, pal.bedrockDark, 0);
      sb(10, 3, 13, 15, 7, 18, 0, 0);
      sb(12, 3, 14, 13, 4, 15, pal.accentB, 1);
      break;
    }

    case 'natural_arch': {
      // Wind-carved red sandstone arch with stratified veins & glowing fissure crystal cluster
      sb(4, 3, 11, 11, 16, 20, pal.bedrockDark, 0);
      sb(22, 3, 11, 29, 16, 20, pal.bedrockDark, 0);
      sb(7, 14, 12, 14, 19, 19, pal.bedrockMid, 0);
      sb(19, 14, 12, 26, 19, 19, pal.bedrockMid, 0);
      sb(11, 18, 13, 22, 22, 18, pal.rockLight, 0);
      sb(13, 23, 14, 20, 23, 17, pal.rockTrim, 0);
      // Fissure glimmering crystal cluster under west arch abutment
      sb(10, 7, 15, 12, 10, 17, pal.fluidOrGlow, fluidMat);
      sb(21, 8, 14, 22, 11, 16, foamHex, fluidMat);
      break;
    }

    case 'crow_roost_tree': {
      // Gnarled bleached oak snag with stepped buttress roots, hollow knot, crooked limbs & twig crow nests
      sb(9, 3, 9, 16, 7, 16, pal.rockTrim, 0);
      sb(7, 3, 11, 9, 5, 14, pal.timberDark, 0);
      sb(16, 3, 11, 18, 5, 14, pal.timberDark, 0);
      sb(10, 7, 10, 15, 15, 15, pal.rockLight, 0);
      sb(11, 10, 15, 13, 13, 15, pal.bedrockDark, 0);
      sb(11, 15, 11, 14, 21, 14, pal.rockTrim, 0);
      sb(6, 16, 11, 11, 18, 13, pal.rockLight, 0);
      sb(4, 18, 10, 7, 20, 13, pal.rockTrim, 0);
      sb(14, 15, 12, 19, 17, 14, pal.rockLight, 0);
      sb(18, 17, 12, 21, 19, 15, pal.rockTrim, 0);
      sb(3, 20, 9, 7, 22, 13, pal.timberDark, 1);
      sb(18, 19, 11, 22, 21, 15, pal.timberDark, 1);
      sb(12, 4, 16, 13, 5, 17, pal.fluidOrGlow, 1);
      break;
    }

    case 'hunter_lean_to': {
      sb(8, 3, 8, 9, 14, 9, pal.timberDark, 0);
      sb(24, 3, 8, 25, 14, 9, pal.timberDark, 0);
      sb(8, 3, 21, 9, 7, 22, pal.timberDark, 0);
      sb(24, 3, 21, 25, 7, 22, pal.timberDark, 0);
      for (let step = 0; step <= 7; step += 1) {
        const ry = 14 - step;
        const rz = 8 + step * 2;
        sb(7, ry, rz, 26, ry + 1, Math.min(24, rz + 2), pal.timberPlank, 0);
      }
      sb(10, 3, 10, 14, 6, 12, pal.accentB, 0);
      sb(17, 3, 14, 19, 5, 16, pal.accentA, 1);
      break;
    }

    case 'megabeast_ribs': {
      // Half-buried fossilized megabeast spine vertebrae + 4 stepped ivory rib arches
      sb(15, 3, 6, 18, 5, 25, pal.rockTrim, 0);
      for (let r = 0; r < 4; r += 1) {
        const z0 = 7 + r * 5;
        const z1 = z0 + 1;
        sb(7, 3, z0, 9, 10, z1, pal.accentA, 0);
        sb(9, 9, z0, 12, 15, z1, pal.accentA, 0);
        sb(12, 14, z0, 21, 17, z1, pal.rockLight, 0);
        sb(21, 9, z0, 24, 15, z1, pal.accentA, 0);
        sb(24, 3, z0, 26, 10, z1, pal.accentA, 0);
        sb(15, 5, z0, 18, 7, z1, pal.accentB, 1);
      }
      sb(11, 3, 13, 14, 5, 16, pal.fluidOrGlow, fluidMat);
      break;
    }

    case 'cliff_beehive': {
      sb(5, 3, 4, 20, 18, 11, pal.rockLight, 0);
      sb(6, 16, 11, 19, 20, 17, pal.rockTrim, 0);
      sb(10, 11, 13, 15, 15, 16, pal.accentA, 1);
      sb(11, 9, 14, 14, 10, 15, pal.fluidOrGlow, 1);
      sb(8, 6, 12, 8, 6, 12, pal.timberDark, 0);
      sb(9, 9, 12, 9, 9, 12, pal.timberDark, 0);
      break;
    }

    case 'hollow_camphor': {
      // Split hollow ancient camphor trunk + charred lightning scar + airy `sculptLayeredCanopy` crown
      sb(8, 3, 8, 25, 18, 23, pal.timberPlank, 0);
      sb(11, 3, 11, 22, 18, 25, 0, 0);
      sb(10, 3, 10, 11, 17, 13, pal.bedrockDark, 0);
      sb(6, 15, 7, 12, 19, 12, pal.timberDark, 0);
      vol.sculptLayeredCanopy(11 * k, 6 + 21 * k, 11 * k, 20, 10, 18, {
        matKey: 2,
        baseColor: pal.turfMid,
        highlightColor: pal.turfLight,
        shadowColor: pal.turfDark,
        clusters: 6,
        seed: 2201,
      });
      break;
    }

    case 'hermit_grotto': {
      sb(5, 3, 5, 28, 18, 23, pal.bedrockMid, 0);
      sb(5, 10, 5, 28, 11, 23, veinHex, 0);
      sb(7, 19, 6, 26, 20, 21, pal.turfDark, 1);
      sb(9, 3, 10, 24, 13, 23, 0, 0);
      for (let vx = 10; vx <= 23; vx += 3) {
        sb(vx, 10, 23, vx, 15, 23, pal.turfLight, 1);
      }
      sb(11, 3, 12, 16, 6, 14, pal.rockLight, 0);
      sb(12, 7, 13, 12, 7, 13, pal.accentA, 1);
      sb(15, 7, 13, 15, 7, 13, pal.fluidOrGlow, fluidMat);
      break;
    }

    case 'boulder_hollow': {
      sb(5, 3, 5, 15, 15, 13, pal.bedrockDark, 0);
      sb(15, 3, 6, 28, 17, 14, pal.bedrockMid, 0);
      sb(5, 3, 14, 11, 13, 25, pal.rockLight, 0);
      sb(22, 3, 14, 28, 12, 24, pal.bedrockMid, 0);
      sb(10, 14, 9, 20, 18, 16, pal.rockTrim, 0);
      sb(13, 5, 15, 15, 8, 17, pal.fluidOrGlow, fluidMat);
      break;
    }

    case 'blue_ice_cave': {
      sb(5, 3, 5, 28, 19, 23, pal.fluidOrGlow, fluidMat);
      sb(5, 11, 5, 28, 12, 23, foamHex, fluidMat);
      sb(6, 19, 6, 27, 22, 22, pal.turfLight, 1);
      sb(10, 3, 10, 23, 14, 23, 0, 0);
      sb(8, 3, 23, 9, 10, 24, pal.timberPlank, 0);
      break;
    }

    case 'basalt_pillars': {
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
        sb(x0, 3, z0, x1, topY - 1, z1, (i & 1) ? pal.bedrockDark : pal.bedrockMid, 0);
        sb(x0 + 1, topY, z0 + 1, x1 - 1, topY, z1 - 1, pal.rockTrim, 1);
      }
      break;
    }

    case 'sulfur_vent': {
      sb(7, 3, 7, 18, 8, 18, pal.bedrockMid, 0);
      sb(9, 9, 9, 16, 13, 16, pal.rockLight, 0);
      sb(10, 13, 10, 15, 15, 15, pal.accentA, 1);
      sb(11, 10, 11, 14, 16, 14, pal.fluidOrGlow, fluidMat);
      break;
    }

    case 'snow_cairn': {
      sb(7, 3, 7, 18, 6, 18, pal.bedrockMid, 0);
      sb(9, 7, 9, 16, 11, 16, pal.rockLight, 0);
      sb(10, 12, 10, 15, 14, 15, pal.rockTrim, 0);
      sb(12, 15, 12, 13, 22, 13, pal.timberDark, 0);
      sb(14, 19, 12, 18, 21, 12, pal.accentA, 1);
      break;
    }

    case 'frozen_ice_hole': {
      sb(4, 3, 4, 29, 4, 27, pal.turfLight, 1);
      sb(13, 3, 12, 20, 4, 19, pal.turfMid, 1);
      sb(15, 2, 14, 18, 3, 17, pal.fluidOrGlow, fluidMat);
      sb(6, 5, 15, 8, 6, 17, pal.timberPlank, 0);
      sb(6, 5, 19, 7, 9, 19, pal.timberDark, 0);
      break;
    }

    case 'obsidian_scree': {
      for (let step = 0; step < 6; step += 1) {
        sb(5, 3 + step * 2, 5, 28, 4 + step * 2, 25 - step * 3, pal.bedrockDark, 0);
      }
      sb(9, 13, 7, 14, 19, 11, pal.bedrockMid, 0);
      sb(17, 11, 9, 23, 17, 13, pal.rockLight, 0);
      sb(12, 7, 16, 16, 11, 19, pal.fluidOrGlow, fluidMat);
      break;
    }

    case 'shepherd_fold': {
      sb(5, 3, 5, 28, 9, 7, pal.bedrockMid, 0);
      sb(5, 3, 7, 7, 8, 26, pal.rockLight, 0);
      sb(26, 3, 7, 28, 8, 23, pal.bedrockMid, 0);
      sb(8, 3, 8, 13, 4, 12, pal.accentB, 1);
      sb(22, 3, 8, 25, 5, 11, pal.bedrockDark, 0);
      break;
    }

    case 'meteor_crater':
    default: {
      sb(5, 3, 5, 28, 7, 9, pal.bedrockMid, 0);
      sb(5, 3, 22, 28, 6, 26, pal.bedrockMid, 0);
      sb(5, 3, 9, 9, 7, 22, pal.bedrockDark, 0);
      sb(24, 3, 9, 28, 7, 22, pal.bedrockDark, 0);
      sb(14, 3, 13, 19, 9, 18, pal.rockTrim, 0);
      sb(16, 9, 15, 17, 11, 16, pal.fluidOrGlow, fluidMat);
      break;
    }
  }

  return vol;
}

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
        const raw = vol.get(vx, vy, vz);
        if (raw !== 0) {
          setFn(ox + vx, oy + vy, oz + vz, raw & 0x00ffffff);
        }
      }
    }
  }
}

/**
 * Meshes a LandmarkVoxelGrid through `buildCraftAssetHandle` (`VoxelCraftKernel` 26-neighbor
 * Baked AO + directional shading) and returns both V2 craft buffers and legacy `subMeshes`.
 */
export function greedyMeshLandmarkGrid(vol, _voxelSizeMeters, _materialKeys, assetId = 'c8_landmark', lodLevel = 0) {
  const craftHandle = buildCraftAssetHandle(assetId, vol, {
    lodLevel,
    pivotOrigin: 'feet_bottom_center',
  });
  const subMeshes = [...craftHandle.object3D.buffers];
  return {
    geometryMode: 'greedy_micro_voxel',
    usesSmoothPrimitives: false,
    craftHandle,
    subMeshes,
    drawCallCount: subMeshes.length,
    totalQuads: craftHandle.stats.quadCount,
    totalVertices: craftHandle.stats.vertexCount,
    vertexCount: craftHandle.stats.vertexCount,
    distinctColors: craftHandle.stats.distinctColorCount,
  };
}
