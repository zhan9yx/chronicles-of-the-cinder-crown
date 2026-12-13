/**
 * @file src/content/packs/weather_curtains/voxelParticlePrototypes.js
 * Lazy instanced micro-voxel particle prototype mesher and deterministic 3D curtain
 * field sampler for Track C domain `weather_curtains` (C1-10).
 *
 * Enforces:
 * - Zero top-level geometry or mesh instantiation (all work happens lazily inside buildWeatherCurtainVisual).
 * - 100% stepped axis-aligned micro-voxel boxes meshed into greedy coplanar voxel quads.
 * - Zero smooth analytic primitives, zero external asset loaders, castShadow strictly false.
 * - Deterministic ResourceScope registration and idempotent dispose().
 */

import {
  VOLUMETRIC_WEATHER_PARTICLE_MORPHOLOGIES,
  deterministicRoll01,
} from '../../../registry/PolymorphicBaseClasses.js';

export const WEATHER_VOXEL_SIZE_METERS = 0.04;
export const SHARED_WEATHER_PARTICLE_MATERIAL_KEY = 'voxel_weather_particle_instanced';

/**
 * Stepped micro-voxel box prototype blueprints keyed by morphology / variant key.
 * Each box tuple is [x0, y0, z0, w, h, d, role] in integer micro-voxel grid units,
 * with zero overlapping voxels inside each layer.
 */
const PROTOTYPE_BLUEPRINTS = Object.freeze({
  [VOLUMETRIC_WEATHER_PARTICLE_MORPHOLOGIES.SAKURA_PETALS]: Object.freeze([
    Object.freeze({
      layerId: 'petal_lamina',
      emissive: false,
      boxes: Object.freeze([
        Object.freeze([0, -2, 0, 1, 1, 1, 'secondary']),
        Object.freeze([-1, -1, 0, 3, 1, 1, 'primary']),
        Object.freeze([-2, 0, 0, 5, 1, 1, 'primary']),
        Object.freeze([-2, 1, 0, 2, 2, 1, 'primary']),
        Object.freeze([1, 1, 0, 2, 2, 1, 'secondary']),
        Object.freeze([0, 0, 1, 1, 2, 1, 'secondary']),
      ]),
    }),
  ]),

  [VOLUMETRIC_WEATHER_PARTICLE_MORPHOLOGIES.GOLDEN_MEADOW_POLLEN]: Object.freeze([
    Object.freeze({
      layerId: 'pollen_pappus',
      emissive: false,
      boxes: Object.freeze([
        Object.freeze([0, -2, 0, 1, 2, 1, 'primary']),
        Object.freeze([0, 0, 0, 1, 1, 1, 'secondary']),
        Object.freeze([1, 0, 0, 2, 1, 1, 'secondary']),
        Object.freeze([-2, 0, 0, 2, 1, 1, 'secondary']),
        Object.freeze([0, 0, 1, 1, 1, 2, 'secondary']),
        Object.freeze([0, 0, -2, 1, 1, 2, 'secondary']),
        Object.freeze([0, 1, 0, 1, 1, 1, 'primary']),
      ]),
    }),
  ]),

  [VOLUMETRIC_WEATHER_PARTICLE_MORPHOLOGIES.AUTUMN_MAPLE_LEAVES]: Object.freeze([
    Object.freeze({
      layerId: 'maple_blade',
      emissive: false,
      boxes: Object.freeze([
        Object.freeze([0, -3, 0, 1, 2, 1, 'secondary']),
        Object.freeze([-1, -1, 0, 3, 2, 1, 'primary']),
        Object.freeze([0, 1, 0, 1, 3, 1, 'primary']),
        Object.freeze([-2, 1, 0, 2, 1, 1, 'primary']),
        Object.freeze([1, 1, 0, 2, 1, 1, 'secondary']),
        Object.freeze([-3, -1, 0, 2, 1, 1, 'secondary']),
        Object.freeze([2, -1, 0, 2, 1, 1, 'primary']),
        Object.freeze([0, 0, 1, 1, 2, 1, 'secondary']),
      ]),
    }),
  ]),

  [VOLUMETRIC_WEATHER_PARTICLE_MORPHOLOGIES.SLANTED_RAIN_STREAKS]: Object.freeze([
    Object.freeze({
      layerId: 'rain_streak_prism',
      emissive: false,
      boxes: Object.freeze([
        Object.freeze([-1, -4, 0, 1, 2, 1, 'primary']),
        Object.freeze([0, -2, 0, 1, 3, 1, 'primary']),
        Object.freeze([1, 1, 0, 1, 3, 1, 'secondary']),
        Object.freeze([2, 4, 0, 1, 2, 1, 'secondary']),
        Object.freeze([-1, 1, 1, 1, 2, 1, 'secondary']),
      ]),
    }),
  ]),

  [VOLUMETRIC_WEATHER_PARTICLE_MORPHOLOGIES.THUNDER_STORM_HAIL]: Object.freeze([
    Object.freeze({
      layerId: 'hailstone_core',
      emissive: false,
      boxes: Object.freeze([
        Object.freeze([-1, -1, -1, 2, 2, 2, 'primary']),
        Object.freeze([-1, 1, 0, 2, 1, 1, 'secondary']),
        Object.freeze([0, -2, -1, 1, 1, 2, 'primary']),
        Object.freeze([1, -1, 0, 1, 2, 1, 'secondary']),
        Object.freeze([-2, 0, -1, 1, 1, 2, 'secondary']),
        Object.freeze([0, 0, 1, 1, 1, 1, 'primary']),
      ]),
    }),
    Object.freeze({
      layerId: 'tempest_rain_wake',
      emissive: false,
      boxes: Object.freeze([
        Object.freeze([0, 2, 0, 1, 3, 1, 'secondary']),
        Object.freeze([1, 4, 0, 1, 3, 1, 'secondary']),
        Object.freeze([-2, 2, 1, 1, 2, 1, 'primary']),
        Object.freeze([2, 1, -1, 1, 2, 1, 'primary']),
      ]),
    }),
  ]),

  [VOLUMETRIC_WEATHER_PARTICLE_MORPHOLOGIES.COASTAL_SEA_MIST_SPRAY]: Object.freeze([
    Object.freeze({
      layerId: 'mist_spray_cluster',
      emissive: false,
      boxes: Object.freeze([
        Object.freeze([-1, 0, -1, 3, 1, 2, 'primary']),
        Object.freeze([0, 1, 0, 2, 1, 1, 'secondary']),
        Object.freeze([-2, 0, 0, 1, 1, 2, 'secondary']),
        Object.freeze([0, -1, -1, 2, 1, 1, 'primary']),
        Object.freeze([2, 1, 1, 1, 1, 1, 'secondary']),
        Object.freeze([-2, -1, -1, 1, 1, 1, 'secondary']),
      ]),
    }),
  ]),

  [VOLUMETRIC_WEATHER_PARTICLE_MORPHOLOGIES.CRYSTALLINE_SNOWFLAKES]: Object.freeze([
    Object.freeze({
      layerId: 'snow_star_dendrite',
      emissive: false,
      boxes: Object.freeze([
        Object.freeze([0, 0, 0, 1, 1, 1, 'secondary']),
        Object.freeze([1, 0, 0, 2, 1, 1, 'primary']),
        Object.freeze([-2, 0, 0, 2, 1, 1, 'primary']),
        Object.freeze([0, 1, 0, 1, 2, 1, 'primary']),
        Object.freeze([0, -2, 0, 1, 2, 1, 'primary']),
        Object.freeze([1, 1, 0, 1, 1, 1, 'secondary']),
        Object.freeze([-1, 1, 0, 1, 1, 1, 'secondary']),
        Object.freeze([1, -1, 0, 1, 1, 1, 'secondary']),
        Object.freeze([0, 0, 1, 1, 1, 1, 'secondary']),
        Object.freeze([0, 0, -1, 1, 1, 1, 'secondary']),
      ]),
    }),
  ]),

  glacier_diamond_dust_halo_special: Object.freeze([
    Object.freeze({
      layerId: 'ice_prism_cross',
      emissive: false,
      boxes: Object.freeze([
        Object.freeze([0, 0, 0, 1, 1, 1, 'secondary']),
        Object.freeze([1, 0, 0, 2, 1, 1, 'primary']),
        Object.freeze([-2, 0, 0, 2, 1, 1, 'primary']),
        Object.freeze([0, 1, 0, 1, 2, 1, 'primary']),
        Object.freeze([0, -2, 0, 1, 2, 1, 'primary']),
        Object.freeze([0, 0, 1, 1, 1, 1, 'secondary']),
        Object.freeze([0, 0, -1, 1, 1, 1, 'secondary']),
      ]),
    }),
    Object.freeze({
      layerId: 'halo_refraction_glints',
      emissive: true,
      boxes: Object.freeze([
        Object.freeze([2, 2, 1, 1, 1, 1, 'secondary']),
        Object.freeze([-2, 2, -1, 1, 1, 1, 'secondary']),
        Object.freeze([2, -2, -1, 1, 1, 1, 'primary']),
        Object.freeze([-2, -2, 1, 1, 1, 1, 'primary']),
      ]),
    }),
  ]),

  [VOLUMETRIC_WEATHER_PARTICLE_MORPHOLOGIES.VOLCANIC_CINDER_ASH]: Object.freeze([
    Object.freeze({
      layerId: 'basalt_ash_flake',
      emissive: false,
      boxes: Object.freeze([
        Object.freeze([-1, 0, -1, 3, 1, 2, 'primary']),
        Object.freeze([-1, 1, 0, 2, 1, 1, 'primary']),
        Object.freeze([0, -1, -1, 2, 1, 1, 'secondary']),
        Object.freeze([2, 0, 0, 1, 1, 1, 'secondary']),
        Object.freeze([-2, -1, 1, 1, 1, 1, 'secondary']),
      ]),
    }),
    Object.freeze({
      layerId: 'cinder_ember_core',
      emissive: true,
      boxes: Object.freeze([
        Object.freeze([0, 0, 1, 1, 1, 1, 'secondary']),
        Object.freeze([1, 2, 0, 1, 1, 1, 'secondary']),
        Object.freeze([-1, -2, 0, 1, 1, 1, 'primary']),
      ]),
    }),
  ]),

  [VOLUMETRIC_WEATHER_PARTICLE_MORPHOLOGIES.BADLAND_OCHRE_SAND]: Object.freeze([
    Object.freeze({
      layerId: 'ochre_grit_cluster',
      emissive: false,
      boxes: Object.freeze([
        Object.freeze([-1, 0, 0, 2, 1, 2, 'primary']),
        Object.freeze([0, 1, 0, 1, 1, 1, 'secondary']),
        Object.freeze([1, 0, -1, 2, 1, 1, 'primary']),
        Object.freeze([-2, 1, 1, 1, 1, 1, 'secondary']),
        Object.freeze([2, -1, 1, 1, 1, 1, 'primary']),
        Object.freeze([-2, -1, -1, 1, 1, 1, 'secondary']),
        Object.freeze([0, -2, 0, 1, 1, 1, 'primary']),
      ]),
    }),
  ]),

  [VOLUMETRIC_WEATHER_PARTICLE_MORPHOLOGIES.MANA_AURORA_SPORES]: Object.freeze([
    Object.freeze({
      layerId: 'aurora_spore_crown',
      emissive: false,
      boxes: Object.freeze([
        Object.freeze([-1, 1, -1, 3, 1, 3, 'primary']),
        Object.freeze([0, 2, 0, 1, 1, 1, 'secondary']),
        Object.freeze([2, 0, 0, 1, 1, 1, 'primary']),
        Object.freeze([-2, 0, 0, 1, 1, 1, 'primary']),
        Object.freeze([0, 0, 2, 1, 1, 1, 'secondary']),
        Object.freeze([0, 0, -2, 1, 1, 1, 'secondary']),
      ]),
    }),
    Object.freeze({
      layerId: 'aurora_luminous_filaments',
      emissive: true,
      boxes: Object.freeze([
        Object.freeze([0, -1, 0, 1, 2, 1, 'secondary']),
        Object.freeze([0, -3, 0, 1, 2, 1, 'primary']),
        Object.freeze([2, 2, 1, 1, 1, 1, 'secondary']),
        Object.freeze([-2, -2, -1, 1, 1, 1, 'primary']),
      ]),
    }),
  ]),

  [VOLUMETRIC_WEATHER_PARTICLE_MORPHOLOGIES.CRIMSON_MIASMA_WISP]: Object.freeze([
    Object.freeze({
      layerId: 'crimson_miasma_shroud',
      emissive: false,
      boxes: Object.freeze([
        Object.freeze([-2, 0, -1, 4, 1, 2, 'primary']),
        Object.freeze([-1, 1, 0, 3, 1, 1, 'secondary']),
        Object.freeze([0, -1, -1, 3, 1, 1, 'primary']),
        Object.freeze([2, 0, 0, 2, 1, 1, 'secondary']),
        Object.freeze([-3, -1, 0, 1, 1, 2, 'primary']),
        Object.freeze([-1, 0, 1, 2, 1, 1, 'secondary']),
      ]),
    }),
    Object.freeze({
      layerId: 'crimson_blight_spores',
      emissive: true,
      boxes: Object.freeze([
        Object.freeze([0, 1, 1, 1, 1, 1, 'secondary']),
        Object.freeze([-2, 0, -2, 1, 1, 1, 'primary']),
        Object.freeze([2, -1, 1, 1, 1, 1, 'secondary']),
      ]),
    }),
  ]),

  [VOLUMETRIC_WEATHER_PARTICLE_MORPHOLOGIES.SUBTERRANEAN_GLOW_SPORES]: Object.freeze([
    Object.freeze({
      layerId: 'fungal_spore_umbrella',
      emissive: false,
      boxes: Object.freeze([
        Object.freeze([-1, 1, -1, 3, 1, 3, 'primary']),
        Object.freeze([0, 2, 0, 1, 1, 1, 'secondary']),
        Object.freeze([2, 0, -1, 1, 1, 2, 'primary']),
        Object.freeze([-2, 0, 0, 1, 1, 2, 'primary']),
        Object.freeze([-1, 0, 2, 2, 1, 1, 'secondary']),
        Object.freeze([0, 0, -2, 2, 1, 1, 'secondary']),
        Object.freeze([0, 0, 0, 1, 1, 1, 'primary']),
      ]),
    }),
    Object.freeze({
      layerId: 'biolum_hyphae_motes',
      emissive: true,
      boxes: Object.freeze([
        Object.freeze([0, -2, 0, 1, 2, 1, 'secondary']),
        Object.freeze([1, -2, 1, 1, 1, 1, 'primary']),
        Object.freeze([-2, 2, 1, 1, 1, 1, 'secondary']),
        Object.freeze([2, 2, -1, 1, 1, 1, 'primary']),
      ]),
    }),
  ]),
});

export function resolvePrototypeLayers(morphology, blueprintOverrideKey = null) {
  if (blueprintOverrideKey && PROTOTYPE_BLUEPRINTS[blueprintOverrideKey]) {
    return PROTOTYPE_BLUEPRINTS[blueprintOverrideKey];
  }
  return (
    PROTOTYPE_BLUEPRINTS[morphology] ||
    PROTOTYPE_BLUEPRINTS[VOLUMETRIC_WEATHER_PARTICLE_MORPHOLOGIES.SAKURA_PETALS]
  );
}

function hexToRgb01(hexValue) {
  const clean = Number(hexValue ?? 0xffffff) >>> 0;
  return [
    ((clean >> 16) & 0xff) / 255,
    ((clean >> 8) & 0xff) / 255,
    (clean & 0xff) / 255,
  ];
}

/**
 * Greedy 2D slice quad mesher over a stepped 3D micro-voxel box list.
 * Produces indexed position, normal, and vertex-color buffers with outward right-handed normals.
 */
export function buildGreedyMicroVoxelLayerGeometry({
  geometryName,
  boxes,
  voxelSizeMeters = WEATHER_VOXEL_SIZE_METERS,
  primaryHex = 0xdfb8be,
  secondaryHex = 0xece0df,
  stretchY = 1.0,
}) {
  let minX = Infinity;
  let minY = Infinity;
  let minZ = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  let maxZ = -Infinity;

  for (let i = 0; i < boxes.length; i += 1) {
    const [x0, y0, z0, w, h, d] = boxes[i];
    if (x0 < minX) minX = x0;
    if (y0 < minY) minY = y0;
    if (z0 < minZ) minZ = z0;
    if (x0 + w > maxX) maxX = x0 + w;
    if (y0 + h > maxY) maxY = y0 + h;
    if (z0 + d > maxZ) maxZ = z0 + d;
  }

  const dimX = maxX - minX;
  const dimY = maxY - minY;
  const dimZ = maxZ - minZ;
  const grid = new Uint8Array(dimX * dimY * dimZ);

  const cellIndex = (gx, gy, gz) => (gx * dimY + gy) * dimZ + gz;
  const getCell = (gx, gy, gz) => {
    if (gx < 0 || gx >= dimX || gy < 0 || gy >= dimY || gz < 0 || gz >= dimZ) {
      return 0;
    }
    return grid[cellIndex(gx, gy, gz)];
  };

  for (let i = 0; i < boxes.length; i += 1) {
    const [x0, y0, z0, w, h, d, role] = boxes[i];
    const code = role === 'secondary' ? 2 : 1;
    for (let dx = 0; dx < w; dx += 1) {
      for (let dy = 0; dy < h; dy += 1) {
        for (let dz = 0; dz < d; dz += 1) {
          grid[cellIndex(x0 - minX + dx, y0 - minY + dy, z0 - minZ + dz)] = code;
        }
      }
    }
  }

  const primaryRgb = hexToRgb01(primaryHex);
  const secondaryRgb = hexToRgb01(secondaryHex);

  const positions = [];
  const normals = [];
  const colors = [];
  const indices = [];
  let quadCount = 0;

  const sy = voxelSizeMeters * Math.max(1.0, Number(stretchY || 1.0));
  const sx = voxelSizeMeters;
  const sz = voxelSizeMeters;

  let boundMinX = Infinity;
  let boundMinY = Infinity;
  let boundMinZ = Infinity;
  let boundMaxX = -Infinity;
  let boundMaxY = -Infinity;
  let boundMaxZ = -Infinity;

  function emitQuad(corners, nx, ny, nz, roleCode) {
    const baseVertex = positions.length / 3;
    const rgb = roleCode === 2 ? secondaryRgb : primaryRgb;
    for (let c = 0; c < 4; c += 1) {
      const vx = corners[c][0] * sx;
      const vy = corners[c][1] * sy;
      const vz = corners[c][2] * sz;
      positions.push(vx, vy, vz);
      normals.push(nx, ny, nz);
      colors.push(rgb[0], rgb[1], rgb[2]);
      if (vx < boundMinX) boundMinX = vx;
      if (vy < boundMinY) boundMinY = vy;
      if (vz < boundMinZ) boundMinZ = vz;
      if (vx > boundMaxX) boundMaxX = vx;
      if (vy > boundMaxY) boundMaxY = vy;
      if (vz > boundMaxZ) boundMaxZ = vz;
    }
    indices.push(
      baseVertex,
      baseVertex + 1,
      baseVertex + 2,
      baseVertex,
      baseVertex + 2,
      baseVertex + 3
    );
    quadCount += 1;
  }

  function greedyMerge2D(mask, uSize, vSize, emitRect) {
    for (let v = 0; v < vSize; v += 1) {
      for (let u = 0; u < uSize; u += 1) {
        const role = mask[v * uSize + u];
        if (role === 0) continue;

        let rw = 1;
        while (u + rw < uSize && mask[v * uSize + u + rw] === role) {
          rw += 1;
        }

        let rh = 1;
        let canGrow = true;
        while (v + rh < vSize && canGrow) {
          for (let k = 0; k < rw; k += 1) {
            if (mask[(v + rh) * uSize + u + k] !== role) {
              canGrow = false;
              break;
            }
          }
          if (canGrow) rh += 1;
        }

        for (let dv = 0; dv < rh; dv += 1) {
          for (let du = 0; du < rw; du += 1) {
            mask[(v + dv) * uSize + u + du] = 0;
          }
        }

        emitRect(u, v, rw, rh, role);
      }
    }
  }

  // +Z and -Z faces (u = x, v = y)
  {
    const maskPosZ = new Uint8Array(dimX * dimY);
    const maskNegZ = new Uint8Array(dimX * dimY);
    for (let gz = 0; gz < dimZ; gz += 1) {
      maskPosZ.fill(0);
      maskNegZ.fill(0);
      for (let gy = 0; gy < dimY; gy += 1) {
        for (let gx = 0; gx < dimX; gx += 1) {
          const c = getCell(gx, gy, gz);
          if (c === 0) continue;
          if (getCell(gx, gy, gz + 1) === 0) maskPosZ[gy * dimX + gx] = c;
          if (getCell(gx, gy, gz - 1) === 0) maskNegZ[gy * dimX + gx] = c;
        }
      }
      const zFront = minZ + gz + 1;
      const zBack = minZ + gz;
      greedyMerge2D(maskPosZ, dimX, dimY, (u, v, rw, rh, role) => {
        const x0 = minX + u;
        const x1 = x0 + rw;
        const y0 = minY + v;
        const y1 = y0 + rh;
        emitQuad(
          [
            [x0, y0, zFront],
            [x1, y0, zFront],
            [x1, y1, zFront],
            [x0, y1, zFront],
          ],
          0,
          0,
          1,
          role
        );
      });
      greedyMerge2D(maskNegZ, dimX, dimY, (u, v, rw, rh, role) => {
        const x0 = minX + u;
        const x1 = x0 + rw;
        const y0 = minY + v;
        const y1 = y0 + rh;
        emitQuad(
          [
            [x1, y0, zBack],
            [x0, y0, zBack],
            [x0, y1, zBack],
            [x1, y1, zBack],
          ],
          0,
          0,
          -1,
          role
        );
      });
    }
  }

  // +X and -X faces (u = z, v = y)
  {
    const maskPosX = new Uint8Array(dimZ * dimY);
    const maskNegX = new Uint8Array(dimZ * dimY);
    for (let gx = 0; gx < dimX; gx += 1) {
      maskPosX.fill(0);
      maskNegX.fill(0);
      for (let gy = 0; gy < dimY; gy += 1) {
        for (let gz = 0; gz < dimZ; gz += 1) {
          const c = getCell(gx, gy, gz);
          if (c === 0) continue;
          if (getCell(gx + 1, gy, gz) === 0) maskPosX[gy * dimZ + gz] = c;
          if (getCell(gx - 1, gy, gz) === 0) maskNegX[gy * dimZ + gz] = c;
        }
      }
      const xRight = minX + gx + 1;
      const xLeft = minX + gx;
      greedyMerge2D(maskPosX, dimZ, dimY, (u, v, rw, rh, role) => {
        const z0 = minZ + u;
        const z1 = z0 + rw;
        const y0 = minY + v;
        const y1 = y0 + rh;
        emitQuad(
          [
            [xRight, y0, z1],
            [xRight, y0, z0],
            [xRight, y1, z0],
            [xRight, y1, z1],
          ],
          1,
          0,
          0,
          role
        );
      });
      greedyMerge2D(maskNegX, dimZ, dimY, (u, v, rw, rh, role) => {
        const z0 = minZ + u;
        const z1 = z0 + rw;
        const y0 = minY + v;
        const y1 = y0 + rh;
        emitQuad(
          [
            [xLeft, y0, z0],
            [xLeft, y0, z1],
            [xLeft, y1, z1],
            [xLeft, y1, z0],
          ],
          -1,
          0,
          0,
          role
        );
      });
    }
  }

  // +Y and -Y faces (u = x, v = z)
  {
    const maskPosY = new Uint8Array(dimX * dimZ);
    const maskNegY = new Uint8Array(dimX * dimZ);
    for (let gy = 0; gy < dimY; gy += 1) {
      maskPosY.fill(0);
      maskNegY.fill(0);
      for (let gz = 0; gz < dimZ; gz += 1) {
        for (let gx = 0; gx < dimX; gx += 1) {
          const c = getCell(gx, gy, gz);
          if (c === 0) continue;
          if (getCell(gx, gy + 1, gz) === 0) maskPosY[gz * dimX + gx] = c;
          if (getCell(gx, gy - 1, gz) === 0) maskNegY[gz * dimX + gx] = c;
        }
      }
      const yTop = minY + gy + 1;
      const yBottom = minY + gy;
      greedyMerge2D(maskPosY, dimX, dimZ, (u, v, rw, rh, role) => {
        const x0 = minX + u;
        const x1 = x0 + rw;
        const z0 = minZ + v;
        const z1 = z0 + rh;
        emitQuad(
          [
            [x0, yTop, z1],
            [x1, yTop, z1],
            [x1, yTop, z0],
            [x0, yTop, z0],
          ],
          0,
          1,
          0,
          role
        );
      });
      greedyMerge2D(maskNegY, dimX, dimZ, (u, v, rw, rh, role) => {
        const x0 = minX + u;
        const x1 = x0 + rw;
        const z0 = minZ + v;
        const z1 = z0 + rh;
        emitQuad(
          [
            [x0, yBottom, z0],
            [x1, yBottom, z0],
            [x1, yBottom, z1],
            [x0, yBottom, z1],
          ],
          0,
          -1,
          0,
          role
        );
      });
    }
  }

  const posArray = new Float32Array(positions);
  const normArray = new Float32Array(normals);
  const colArray = new Float32Array(colors);
  const idxArray = new Uint16Array(indices);
  const vertexCount = posArray.length / 3;

  let geometryDisposed = false;
  const geometry = {
    isBufferGeometry: true,
    type: 'BufferGeometry',
    name: geometryName,
    attributes: {
      position: { array: posArray, itemSize: 3, count: vertexCount },
      normal: { array: normArray, itemSize: 3, count: vertexCount },
      color: { array: colArray, itemSize: 3, count: vertexCount },
    },
    index: { array: idxArray, itemSize: 1, count: idxArray.length },
    boundingBox: {
      min: { x: boundMinX, y: boundMinY, z: boundMinZ },
      max: { x: boundMaxX, y: boundMaxY, z: boundMaxZ },
    },
    userData: {
      geometryMode: 'instanced_micro_voxel',
      geometryPrimitives: ['greedy_voxel_quads', 'stepped_micro_voxel_boxes'],
      steppedBoxCount: boxes.length,
      greedyQuadCount: quadCount,
      vertexCount,
      triangleCount: quadCount * 2,
    },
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

/**
 * Deterministically samples initial 3D particle positions, velocities, scales, colors,
 * and column-major 4x4 instance matrices inside the entry's grounded local bounds (min.y = 0).
 */
export function sampleDeterministicCurtainField({
  profile,
  bounds,
  sampleCount = 64,
  variantSeed = 0,
  layerSalt = 0,
}) {
  const count = Math.max(8, Math.min(256, Math.round(Number(sampleCount || 64))));
  const positions = new Float32Array(count * 3);
  const velocities = new Float32Array(count * 3);
  const scales = new Float32Array(count);
  const colorsRgb = new Float32Array(count * 3);
  const colorsHex = new Uint32Array(count);
  const matrices = new Float32Array(count * 16);

  const spanX = bounds.max.x - bounds.min.x;
  const spanY = bounds.max.y - bounds.min.y;
  const spanZ = bounds.max.z - bounds.min.z;
  const padX = Math.min(0.4, spanX * 0.04);
  const padY = Math.min(0.25, spanY * 0.02);
  const padZ = Math.min(0.4, spanZ * 0.04);

  const slantRad = profile.windVectorSpec.slantAngleRad;
  const cosSlant = Math.cos(slantRad);
  const sinSlant = Math.sin(slantRad);
  const seedKey = `${profile.id}:${variantSeed | 0}:${layerSalt | 0}`;

  for (let i = 0; i < count; i += 1) {
    const rx = deterministicRoll01(seedKey, i * 19 + 5);
    const ry = deterministicRoll01(seedKey, i * 29 + 13);
    const rz = deterministicRoll01(seedKey, i * 37 + 23);
    const rYaw = deterministicRoll01(seedKey, i * 43 + 31);

    const px = bounds.min.x + padX + rx * Math.max(0.1, spanX - padX * 2);
    const py = bounds.min.y + padY + ry * Math.max(0.1, spanY - padY * 2);
    const pz = bounds.min.z + padZ + rz * Math.max(0.1, spanZ - padZ * 2);

    const traj = profile.sampleParticleTrajectoryOffset(i + layerSalt * 97, (variantSeed % 17) * 0.35);
    const s = Math.max(0.5, traj.scaleM / WEATHER_VOXEL_SIZE_METERS);
    const rgb = hexToRgb01(traj.colorHex);

    positions[i * 3] = px;
    positions[i * 3 + 1] = py;
    positions[i * 3 + 2] = pz;

    velocities[i * 3] = traj.vx;
    velocities[i * 3 + 1] = traj.vy;
    velocities[i * 3 + 2] = traj.vz;

    scales[i] = traj.scaleM;
    colorsHex[i] = traj.colorHex >>> 0;
    colorsRgb[i * 3] = rgb[0];
    colorsRgb[i * 3 + 1] = rgb[1];
    colorsRgb[i * 3 + 2] = rgb[2];

    const yaw = rYaw * Math.PI * 2;
    const cy = Math.cos(yaw);
    const sy = Math.sin(yaw);

    // Column-major 4x4 transform combining yaw, wind-slant tilt, uniform voxel scale, and translation
    const mOffset = i * 16;
    matrices[mOffset + 0] = cy * cosSlant * s;
    matrices[mOffset + 1] = sinSlant * s;
    matrices[mOffset + 2] = -sy * cosSlant * s;
    matrices[mOffset + 3] = 0;

    matrices[mOffset + 4] = -cy * sinSlant * s;
    matrices[mOffset + 5] = cosSlant * s;
    matrices[mOffset + 6] = sy * sinSlant * s;
    matrices[mOffset + 7] = 0;

    matrices[mOffset + 8] = sy * s;
    matrices[mOffset + 9] = 0;
    matrices[mOffset + 10] = cy * s;
    matrices[mOffset + 11] = 0;

    matrices[mOffset + 12] = px;
    matrices[mOffset + 13] = py;
    matrices[mOffset + 14] = pz;
    matrices[mOffset + 15] = 1;
  }

  return Object.freeze({
    sampleCount: count,
    positions,
    velocities,
    scales,
    colorsRgb,
    colorsHex,
    matrices,
  });
}

function createOwnedParticleMaterial(profile, layer) {
  let matDisposed = false;
  const pc = profile.particleCurtainSpec;
  return {
    isMaterial: true,
    type: 'VoxelWeatherInstancedMaterial',
    name: `${SHARED_WEATHER_PARTICLE_MATERIAL_KEY}_${layer.layerId}`,
    sharedMaterialKey: SHARED_WEATHER_PARTICLE_MATERIAL_KEY,
    vertexColors: true,
    transparent: pc.opacity < 1.0 || layer.emissive === true,
    opacity: pc.opacity,
    depthWrite: pc.opacity >= 0.95 && !layer.emissive,
    emissiveHex: layer.emissive ? pc.secondaryHex : 0x000000,
    emissiveIntensity: layer.emissive ? Math.max(0.25, pc.emissiveStrength) : pc.emissiveStrength,
    roughness: 0.78,
    metalness: 0.04,
    get disposed() {
      return matDisposed;
    },
    dispose() {
      matDisposed = true;
    },
  };
}

/**
 * Lazily builds the complete low-poly instanced micro-voxel prototype scene graph
 * and deterministic initial particle field for a weather curtain entry.
 */
export function buildWeatherCurtainVisual(entry, profile, ctx = {}, blueprintOverrideKey = null) {
  const scope = ctx && typeof ctx === 'object' ? ctx.scope || null : null;
  const variantSeed = Number(ctx?.variantSeed ?? 0);
  const polityId = typeof ctx?.polityId === 'string' ? ctx.polityId : 'kingdom_morningstar';
  const sampleCount = Number(ctx?.sampleCount ?? 64);

  const layers = resolvePrototypeLayers(profile.particleCurtainSpec.morphology, blueprintOverrideKey);
  const pc = profile.particleCurtainSpec;

  const scopeHandles = [];
  const ownedGeometries = [];
  const ownedMaterials = [];
  const instancedChildren = [];

  let totalPrimitives = 0;
  let totalVertices = 0;
  let totalGreedyQuads = 0;
  let totalTriangles = 0;

  const sharedMat =
    ctx?.sharedMaterials && typeof ctx.sharedMaterials === 'object'
      ? ctx.sharedMaterials[SHARED_WEATHER_PARTICLE_MATERIAL_KEY] || null
      : null;

  for (let layerIdx = 0; layerIdx < layers.length; layerIdx += 1) {
    const layer = layers[layerIdx];
    const geometry = buildGreedyMicroVoxelLayerGeometry({
      geometryName: `${entry.iconRecipe.geometryId}_${layer.layerId}`,
      boxes: layer.boxes,
      voxelSizeMeters: entry.budget.voxelSizeMeters,
      primaryHex: pc.primaryHex,
      secondaryHex: pc.secondaryHex,
      stretchY: pc.stretchAlongVelocityFactor,
    });
    ownedGeometries.push(geometry);

    if (scope && !scope.disposed) {
      if (typeof scope.trackGeometry === 'function') {
        scopeHandles.push(scope.trackGeometry(geometry, { id: `${entry.id}_geo_${layer.layerId}` }));
      } else if (typeof scope.retain === 'function') {
        scopeHandles.push(scope.retain(geometry, { kind: 'geometry' }));
      }
    }

    let material = sharedMat;
    if (!material) {
      material = createOwnedParticleMaterial(profile, layer);
      ownedMaterials.push(material);
      if (scope && !scope.disposed) {
        if (typeof scope.trackMaterial === 'function') {
          scopeHandles.push(scope.trackMaterial(material, { id: `${entry.id}_mat_${layer.layerId}` }));
        } else if (typeof scope.retain === 'function') {
          scopeHandles.push(scope.retain(material, { kind: 'material' }));
        }
      }
    }

    const layerSampleCount = layerIdx === 0 ? sampleCount : Math.max(16, Math.round(sampleCount * 0.5));
    const field = sampleDeterministicCurtainField({
      profile,
      bounds: entry.bounds,
      sampleCount: layerSampleCount,
      variantSeed,
      layerSalt: layerIdx,
    });

    const instancedNode = {
      isObject3D: true,
      isMesh: true,
      isInstancedMesh: true,
      type: 'InstancedMesh',
      name: `${entry.id}_${layer.layerId}`,
      castShadow: false,
      receiveShadow: false,
      frustumCulled: false,
      count: field.sampleCount,
      geometry,
      material,
      instanceMatrix: {
        array: field.matrices,
        itemSize: 16,
        count: field.sampleCount,
        needsUpdate: true,
      },
      instanceColor: {
        array: field.colorsRgb,
        itemSize: 3,
        count: field.sampleCount,
        needsUpdate: true,
      },
      particleField: field,
      userData: {
        layerId: layer.layerId,
        emissive: layer.emissive,
        castShadow: false,
      },
    };

    instancedChildren.push(instancedNode);
    totalPrimitives += layer.boxes.length;
    totalVertices += geometry.userData.vertexCount;
    totalGreedyQuads += geometry.userData.greedyQuadCount;
    totalTriangles += geometry.userData.triangleCount;
  }

  const rootObject3D = {
    isObject3D: true,
    type: 'Group',
    name: entry.id,
    castShadow: false,
    receiveShadow: false,
    position: { x: entry.pivot.x, y: entry.pivot.y, z: entry.pivot.z },
    up: { x: 0, y: 1, z: 0 },
    bounds: {
      min: { ...entry.bounds.min },
      max: { ...entry.bounds.max },
    },
    children: instancedChildren,
    userData: {
      assetId: entry.id,
      weatherStateKey: profile.weatherStateKey,
      seasonAffinity: profile.seasonAffinity,
      morphology: pc.morphology,
      polityId,
      variantSeed,
      surfaceNormalOverlaySpec: profile.surfaceNormalOverlaySpec,
      windVectorSpec: profile.windVectorSpec,
      explorationAndCombatModifiers: profile.getExplorationAndCombatModifierBundle(),
      stats: Object.freeze({
        primitiveCount: totalPrimitives,
        greedyQuadCount: totalGreedyQuads,
        vertexCount: totalVertices,
        triangleCount: totalTriangles,
        drawCallCount: instancedChildren.length,
        totalSampledInstances: instancedChildren.reduce((acc, ch) => acc + ch.count, 0),
      }),
    },
  };

  let handleDisposed = false;

  function disposeVisual() {
    if (handleDisposed) return;
    handleDisposed = true;

    for (let i = scopeHandles.length - 1; i >= 0; i -= 1) {
      const h = scopeHandles[i];
      if (h && !h.disposed && typeof h.release === 'function') {
        h.release();
      }
    }
    scopeHandles.length = 0;

    for (let i = 0; i < ownedGeometries.length; i += 1) {
      if (!ownedGeometries[i].disposed) {
        ownedGeometries[i].dispose();
      }
    }
    for (let i = 0; i < ownedMaterials.length; i += 1) {
      if (!ownedMaterials[i].disposed) {
        ownedMaterials[i].dispose();
      }
    }
    ownedGeometries.length = 0;
    ownedMaterials.length = 0;

    for (let i = 0; i < instancedChildren.length; i += 1) {
      instancedChildren[i].instanceMatrix = null;
      instancedChildren[i].instanceColor = null;
      instancedChildren[i].particleField = null;
    }
    rootObject3D.children = [];
  }

  return Object.freeze({
    assetId: entry.id,
    object3D: rootObject3D,
    get disposed() {
      return handleDisposed;
    },
    dispose: disposeVisual,
  });
}
