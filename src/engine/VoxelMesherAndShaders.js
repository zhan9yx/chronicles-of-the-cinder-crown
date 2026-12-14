import { bakeLampAnchors, bindLanternReceiver, collectLampMesh, patchLanternReceiver } from './WarmLightPool.js';
import * as THREE from 'three';

/**
 * Coordinate & Scale Convention:
 * - Right-handed Three.js 3D world space: +Y is UP, +X is East, +Z is South.
 * - Default micro-voxel scale: 1 world unit = 1 meter = 4 micro-voxels (voxelSize = 0.25m).
 *
 * Packed Uint32 Voxel Encoding:
 * - 0x00000000 : Empty air
 * - 0x00RRGGBB : Standard matte micro-voxel (stone, timber, plaster, glazed tile, soil, foliage)
 * - 0x01RRGGBB : Metallic micro-voxel (armor, blades, anvils, iron lanterns, bronze, gilded trim)
 * - 0x02RRGGBB : Emissive HDR micro-voxel (forge hearth embers, glowing windows, runes, torches)
 */

export const MAT_MATTE = 0;
export const MAT_METAL = 1;
export const MAT_EMISSIVE = 2;

export const DEFAULT_VOXEL_SIZE = 0.25;

export const SEASON_IDS = Object.freeze(['spring', 'summer', 'autumn', 'winter']);

export const SEASON_INDEX_MAP = Object.freeze({
  spring: 0,
  summer: 1,
  autumn: 2,
  winter: 3,
});

/**
 * Global Zero-Remesh Season & Dynamic Weather Shader Uniform Registry.
 * Every `createVoxelPBRMaterial` and `createWaterfallAndRiverMaterial` instance binds directly
 * to these shared uniform object references, allowing 0.00ms 60FPS full-world seasonal foliage
 * transitions, real-time 3D snow accumulation, rain wetness gloss, and winter river frost
 * without rebuilding a single chunk mesh.
 */
export const GLOBAL_SEASON_SHADER_UNIFORMS = {
  // 0.0 = Spring (-), 1.0 = Summer (-), 2.0 = Autumn (-), 3.0 = Winter (-)
  uSeasonId: { value: 2.0 },
  // Normalized 4-season blend weights: x = Spring, y = Summer, z = Autumn, w = Winter
  uSeasonWeights: { value: new THREE.Vector4(0.0, 0.0, 1.0, 0.0) },
  // 0.0 ~ 1.0 real-time snow blanket thickness on upward surfaces (worldNormal.y > 0.52)
  uSnowAccumulation: { value: 0.0 },
  // 0.0 ~ 1.0 rain / thunderstorm surface darkening, specular gloss & puddle ripples
  uWetnessGloss: { value: 0.0 },
  // V18 0.0 ~ 1.0 horizontal micro-voxel rain puddle specular & concentric raindrop ripples (synced with uWetnessGloss)
  uSurfaceWetness: { value: 0.0 },
  // 0.0 ~ 1.0 winter shoreline ice crystal frost & foliage hoarfrost intensity
  uFrostRimIntensity: { value: 0.0 },
  // 0.0 ~ 1.0 thunderstorm pale sky lightning illumination boost
  uLightningFlash: { value: 0.0 },
  // 0.0 ~ 1.0 spring sakura cherry-blossom tree canopy bloom ratio
  uSakuraBloomRatio: { value: 0.52 },
  // V18 0.0 ~ 1.0 Otherworld Mana Aurora Tide & underground giant mushroom spore bioluminescent rim glow
  uManaSporeRim: { value: 0.0 },
  // V18 0.0 ~ 1.0 Demon-King Solar Eclipse crimson atmospheric corona tint
  uEclipseTint: { value: 0.0 },
  // V18 Bioluminescent spore primary azure-emerald tint & Eclipse crimson corona tint
  uManaSporeColor: { value: new THREE.Color('#3cf0d0') },
  uEclipseCrimsonColor: { value: new THREE.Color('#c82838') },
  // V18 R5-03 Subterranean Delicious-in-Dungeon Warm Hearth Contrast & Bioluminescent Mycelium Normal-Edge Rim
  uSubterraneanWarmHearthBoost: { value: 0.0 },
  uSubterraneanBiolumRim: { value: 0.0 },
  uSubterraneanBiolumColor: { value: new THREE.Color('#3cf2d0') },
  uSubterraneanHearthColor: { value: new THREE.Color('#ff9a3c') },
  // Shared continuous simulation time (seconds) for rain puddle ripples, mana spores & ice sparkles
  uTime: { value: 0.0 },
};

const DEFAULT_VOXEL_SUN_DIRECTION = new THREE.Vector3(0.54, 0.64, 0.55).normalize();

/**
 * Global Physical Chiaroscuro Lighting & Procedural 3D Micro-Texture Uniform Registry.
 * Shared across all voxel PBR materials and synchronized in-place with every compiled
 * `material.userData.shader.uniforms` entry via `setVoxelLightingAndMaterialParams`.
 */
export const GLOBAL_VOXEL_LIGHTING_UNIFORMS = {
  uShadowContrast: { value: 1.0 },
  uMicroTextureStrength: { value: 1.0 },
  uAmbientShadowFloor: { value: 0.24 },
  uSunDirection: { value: DEFAULT_VOXEL_SUN_DIRECTION.clone() },
  uHasCustomSunDir: { value: 0.0 },
  uHostileSurfaceGloom: { value: 0.0 },
  // V17/V18 Multi-Azimuth Sky-Horizon Bounce, Warm Ground Albedo Uplift & Shadowed Albedo Floor Uniforms
  uSkyBounceColor: { value: new THREE.Color('#8cb8e8') },
  uGroundBounceColor: { value: new THREE.Color('#4a3a2c') },
  uHemiWrapStrength: { value: 1.0 },
  uHorizonBounceStrength: { value: 1.0 },
  uGroundBounceStrength: { value: 1.0 },
  uShadowedAlbedoFloor: { value: 0.22 },
  uHeightFogColor: { value: new THREE.Color('#7a9ec2') },
  // x: valleyBaseY (m), y: heightFalloff (1/m), z: heightMistStrength (0..1), w: effectiveFogDensity
  uHeightFogParams: { value: new THREE.Vector4(2.2, 0.036, 0.24, 0.00064) },
};

// Live registry of created voxel PBR materials & animated shader materials so uniforms stay synced in real time
const registeredVoxelPBRMaterials = new Set();
const animatedShaderMaterials = new Set();

function clamp01(v) {
  const n = Number(v);
  if (!Number.isFinite(n)) return 0.0;
  return n <= 0.0 ? 0.0 : n >= 1.0 ? 1.0 : n;
}

function clampRange(v, minVal, maxVal, fallback) {
  const n = Number(v);
  if (!Number.isFinite(n)) return fallback;
  return n <= minVal ? minVal : n >= maxVal ? maxVal : n;
}

function copyNormalizedSunDirection(targetVec, input) {
  if (!input) return false;
  let sx = NaN;
  let sy = NaN;
  let sz = NaN;
  if (Array.isArray(input)) {
    sx = Number(input[0]);
    sy = Number(input[1]);
    sz = Number(input[2]);
  } else if (typeof input === 'object') {
    sx = Number(input.x);
    sy = Number(input.y);
    sz = Number(input.z);
  }
  if (!Number.isFinite(sx) || !Number.isFinite(sy) || !Number.isFinite(sz)) {
    return false;
  }
  const len = Math.hypot(sx, sy, sz);
  if (len <= 1e-6) return false;
  targetVec.set(sx / len, sy / len, sz / len);
  return true;
}

function syncRegisteredVoxelMaterialShaderUniforms() {
  const shadowContrast = GLOBAL_VOXEL_LIGHTING_UNIFORMS.uShadowContrast.value;
  const microTextureStrength = GLOBAL_VOXEL_LIGHTING_UNIFORMS.uMicroTextureStrength.value;
  const ambientShadowFloor = GLOBAL_VOXEL_LIGHTING_UNIFORMS.uAmbientShadowFloor.value;
  const sunDir = GLOBAL_VOXEL_LIGHTING_UNIFORMS.uSunDirection.value;
  const hasCustomSun = GLOBAL_VOXEL_LIGHTING_UNIFORMS.uHasCustomSunDir.value;
  const hostileSurfaceGloom = GLOBAL_VOXEL_LIGHTING_UNIFORMS.uHostileSurfaceGloom.value;
  const skyBounceCol = GLOBAL_VOXEL_LIGHTING_UNIFORMS.uSkyBounceColor.value;
  const groundBounceCol = GLOBAL_VOXEL_LIGHTING_UNIFORMS.uGroundBounceColor.value;
  const hemiWrapStrength = GLOBAL_VOXEL_LIGHTING_UNIFORMS.uHemiWrapStrength.value;
  const horizonBounceStrength = GLOBAL_VOXEL_LIGHTING_UNIFORMS.uHorizonBounceStrength.value;
  const groundBounceStrength = GLOBAL_VOXEL_LIGHTING_UNIFORMS.uGroundBounceStrength.value;
  const shadowedAlbedoFloor = GLOBAL_VOXEL_LIGHTING_UNIFORMS.uShadowedAlbedoFloor.value;
  const heightFogCol = GLOBAL_VOXEL_LIGHTING_UNIFORMS.uHeightFogColor.value;
  const heightFogParams = GLOBAL_VOXEL_LIGHTING_UNIFORMS.uHeightFogParams.value;
  const surfaceWetness = GLOBAL_SEASON_SHADER_UNIFORMS.uSurfaceWetness.value;
  const manaSporeRim = GLOBAL_SEASON_SHADER_UNIFORMS.uManaSporeRim.value;
  const eclipseTint = GLOBAL_SEASON_SHADER_UNIFORMS.uEclipseTint.value;
  const manaSporeCol = GLOBAL_SEASON_SHADER_UNIFORMS.uManaSporeColor.value;
  const eclipseCol = GLOBAL_SEASON_SHADER_UNIFORMS.uEclipseCrimsonColor.value;
  const subWarmHearth = GLOBAL_SEASON_SHADER_UNIFORMS.uSubterraneanWarmHearthBoost.value;
  const subBiolumRim = GLOBAL_SEASON_SHADER_UNIFORMS.uSubterraneanBiolumRim.value;
  const subBiolumCol = GLOBAL_SEASON_SHADER_UNIFORMS.uSubterraneanBiolumColor.value;
  const subHearthCol = GLOBAL_SEASON_SHADER_UNIFORMS.uSubterraneanHearthColor.value;

  for (const mat of registeredVoxelPBRMaterials) {
    const u = mat?.userData?.shader?.uniforms;
    if (!u) continue;
    if (u.uShadowContrast) u.uShadowContrast.value = shadowContrast;
    if (u.uMicroTextureStrength) u.uMicroTextureStrength.value = microTextureStrength;
    if (u.uAmbientShadowFloor) u.uAmbientShadowFloor.value = ambientShadowFloor;
    if (u.uSunDirection?.value?.copy && u.uSunDirection.value !== sunDir) {
      u.uSunDirection.value.copy(sunDir);
    }
    if (u.uHasCustomSunDir) u.uHasCustomSunDir.value = hasCustomSun;
    if (u.uHostileSurfaceGloom) u.uHostileSurfaceGloom.value = hostileSurfaceGloom;
    if (u.uSkyBounceColor?.value?.copy && u.uSkyBounceColor.value !== skyBounceCol) {
      u.uSkyBounceColor.value.copy(skyBounceCol);
    }
    if (u.uGroundBounceColor?.value?.copy && u.uGroundBounceColor.value !== groundBounceCol) {
      u.uGroundBounceColor.value.copy(groundBounceCol);
    }
    if (u.uHemiWrapStrength) u.uHemiWrapStrength.value = hemiWrapStrength;
    if (u.uHorizonBounceStrength) u.uHorizonBounceStrength.value = horizonBounceStrength;
    if (u.uGroundBounceStrength) u.uGroundBounceStrength.value = groundBounceStrength;
    if (u.uShadowedAlbedoFloor) u.uShadowedAlbedoFloor.value = shadowedAlbedoFloor;
    if (u.uHeightFogColor?.value?.copy && u.uHeightFogColor.value !== heightFogCol) {
      u.uHeightFogColor.value.copy(heightFogCol);
    }
    if (u.uHeightFogParams?.value?.copy && u.uHeightFogParams.value !== heightFogParams) {
      u.uHeightFogParams.value.copy(heightFogParams);
    }
    if (u.uSurfaceWetness) u.uSurfaceWetness.value = surfaceWetness;
    if (u.uManaSporeRim) u.uManaSporeRim.value = manaSporeRim;
    if (u.uEclipseTint) u.uEclipseTint.value = eclipseTint;
    if (u.uManaSporeColor?.value?.copy && u.uManaSporeColor.value !== manaSporeCol) {
      u.uManaSporeColor.value.copy(manaSporeCol);
    }
    if (u.uEclipseCrimsonColor?.value?.copy && u.uEclipseCrimsonColor.value !== eclipseCol) {
      u.uEclipseCrimsonColor.value.copy(eclipseCol);
    }
    if (u.uSubterraneanWarmHearthBoost) {
      u.uSubterraneanWarmHearthBoost.value = subWarmHearth;
    }
    if (u.uSubterraneanBiolumRim) {
      u.uSubterraneanBiolumRim.value = subBiolumRim;
    }
    if (u.uSubterraneanBiolumColor?.value?.copy && u.uSubterraneanBiolumColor.value !== subBiolumCol) {
      u.uSubterraneanBiolumColor.value.copy(subBiolumCol);
    }
    if (u.uSubterraneanHearthColor?.value?.copy && u.uSubterraneanHearthColor.value !== subHearthCol) {
      u.uSubterraneanHearthColor.value.copy(subHearthCol);
    }
  }

  for (const mat of animatedShaderMaterials) {
    const u = mat?.uniforms;
    if (!u) continue;
    if (u.uHostileSurfaceGloom) {
      u.uHostileSurfaceGloom.value = hostileSurfaceGloom;
    }
    if (u.uSubterraneanWarmHearthBoost) {
      u.uSubterraneanWarmHearthBoost.value = subWarmHearth;
    }
    if (u.uSubterraneanBiolumRim) {
      u.uSubterraneanBiolumRim.value = subBiolumRim;
    }
    if (u.uSubterraneanBiolumColor?.value?.copy && u.uSubterraneanBiolumColor.value !== subBiolumCol) {
      u.uSubterraneanBiolumColor.value.copy(subBiolumCol);
    }
    if (u.uSubterraneanHearthColor?.value?.copy && u.uSubterraneanHearthColor.value !== subHearthCol) {
      u.uSubterraneanHearthColor.value.copy(subHearthCol);
    }
    if (u.uHeightFogColor?.value?.copy && u.uHeightFogColor.value !== heightFogCol) {
      u.uHeightFogColor.value.copy(heightFogCol);
    }
    if (u.uHeightFogParams?.value?.copy && u.uHeightFogParams.value !== heightFogParams) {
      u.uHeightFogParams.value.copy(heightFogParams);
    }
  }
}

/**
 * Updates global high-contrast Chiaroscuro lighting & 3D procedural PBR micro-texture uniforms
 * and synchronizes `material.userData.shader.uniforms` across all active voxel materials in real time.
 *
 * Calling with no arguments applies/preserves the high-contrast physical default preset:
 * `{ shadowContrast: 1.0, microTextureStrength: 1.0, ambientShadowFloor: 0.24 }`.
 * Calling with a partial parameter object updates only the provided fields so renderer per-frame
 * `sunDirection` updates and Settings UI sliders compose cleanly without overwriting each other.
 *
 * @param {{
 *   shadowContrast?: number,
 *   microTextureStrength?: number,
 *   ambientShadowFloor?: number,
 *   sunDirection?: THREE.Vector3 | { x: number, y: number, z: number } | number[] | null
 * }} [params]
 */
export function setVoxelLightingAndMaterialParams(params, snapshot = true) {
  if (params === undefined) {
    GLOBAL_VOXEL_LIGHTING_UNIFORMS.uShadowContrast.value = 1.0;
    GLOBAL_VOXEL_LIGHTING_UNIFORMS.uMicroTextureStrength.value = 1.0;
    GLOBAL_VOXEL_LIGHTING_UNIFORMS.uAmbientShadowFloor.value = 0.24;
    GLOBAL_VOXEL_LIGHTING_UNIFORMS.uHostileSurfaceGloom.value = 0.0;
    GLOBAL_VOXEL_LIGHTING_UNIFORMS.uHorizonBounceStrength.value = 1.0;
    GLOBAL_VOXEL_LIGHTING_UNIFORMS.uGroundBounceStrength.value = 1.0;
    GLOBAL_VOXEL_LIGHTING_UNIFORMS.uShadowedAlbedoFloor.value = 0.22;
    syncRegisteredVoxelMaterialShaderUniforms();
    return getVoxelLightingAndMaterialParams();
  }

  if (!params || typeof params !== 'object') {
    return getVoxelLightingAndMaterialParams();
  }

  if (params.shadowContrast !== undefined) {
    GLOBAL_VOXEL_LIGHTING_UNIFORMS.uShadowContrast.value = clampRange(
      params.shadowContrast,
      0.0,
      2.5,
      1.0
    );
  }

  if (params.microTextureStrength !== undefined) {
    GLOBAL_VOXEL_LIGHTING_UNIFORMS.uMicroTextureStrength.value = clampRange(
      params.microTextureStrength,
      0.0,
      2.5,
      1.0
    );
  }

  if (params.ambientShadowFloor !== undefined) {
    GLOBAL_VOXEL_LIGHTING_UNIFORMS.uAmbientShadowFloor.value = clampRange(
      params.ambientShadowFloor,
      0.08,
      0.65,
      0.24
    );
  }

  const gloomIn =
    params.hostileSurfaceGloom !== undefined
      ? params.hostileSurfaceGloom
      : params.uHostileSurfaceGloom;
  if (gloomIn !== undefined) {
    GLOBAL_VOXEL_LIGHTING_UNIFORMS.uHostileSurfaceGloom.value = clamp01(gloomIn);
  }

  if (params.skyBounceColor?.isColor) {
    GLOBAL_VOXEL_LIGHTING_UNIFORMS.uSkyBounceColor.value.copy(params.skyBounceColor);
  }
  if (params.groundBounceColor?.isColor) {
    GLOBAL_VOXEL_LIGHTING_UNIFORMS.uGroundBounceColor.value.copy(params.groundBounceColor);
  }
  if (params.hemiWrapStrength !== undefined) {
    GLOBAL_VOXEL_LIGHTING_UNIFORMS.uHemiWrapStrength.value = clampRange(
      params.hemiWrapStrength,
      0.0,
      2.2,
      1.0
    );
  }
  if (params.horizonBounceStrength !== undefined) {
    GLOBAL_VOXEL_LIGHTING_UNIFORMS.uHorizonBounceStrength.value = clampRange(
      params.horizonBounceStrength,
      0.0,
      2.5,
      1.0
    );
  }
  if (params.groundBounceStrength !== undefined) {
    GLOBAL_VOXEL_LIGHTING_UNIFORMS.uGroundBounceStrength.value = clampRange(
      params.groundBounceStrength,
      0.0,
      2.5,
      1.0
    );
  }
  if (params.shadowedAlbedoFloor !== undefined) {
    GLOBAL_VOXEL_LIGHTING_UNIFORMS.uShadowedAlbedoFloor.value = clampRange(
      params.shadowedAlbedoFloor,
      0.04,
      0.55,
      0.22
    );
  }
  if (params.heightFogColor?.isColor) {
    GLOBAL_VOXEL_LIGHTING_UNIFORMS.uHeightFogColor.value.copy(params.heightFogColor);
  }
  if (params.heightFogParams && typeof params.heightFogParams === 'object') {
    const hp = params.heightFogParams;
    const dst = GLOBAL_VOXEL_LIGHTING_UNIFORMS.uHeightFogParams.value;
    if (typeof hp.x === 'number') dst.x = hp.x;
    if (typeof hp.y === 'number') dst.y = clampRange(hp.y, 0.004, 0.25, 0.036);
    if (typeof hp.z === 'number') dst.z = clampRange(hp.z, 0.0, 0.85, 0.24);
    if (typeof hp.w === 'number') dst.w = clampRange(hp.w, 0.0001, 0.02, 0.00064);
  }

  const direction = params.sunDirection === undefined ? params.sunDir : params.sunDirection;
  if (direction === null) {
    GLOBAL_VOXEL_LIGHTING_UNIFORMS.uSunDirection.value.copy(DEFAULT_VOXEL_SUN_DIRECTION);
    GLOBAL_VOXEL_LIGHTING_UNIFORMS.uHasCustomSunDir.value = 0.0;
  } else if (direction !== undefined) {
    if (
      copyNormalizedSunDirection(
        GLOBAL_VOXEL_LIGHTING_UNIFORMS.uSunDirection.value,
        direction
      )
    ) {
      GLOBAL_VOXEL_LIGHTING_UNIFORMS.uHasCustomSunDir.value = 1.0;
    }
  }

  // Live PBR uniforms alias the slots above. Only explicit public snapshots
  // need to synchronize foreign material copies and allocate telemetry.
  if (!snapshot) return;
  syncRegisteredVoxelMaterialShaderUniforms();
  return getVoxelLightingAndMaterialParams();
}

/**
 * Returns a snapshot of current physical voxel lighting & procedural micro-texture parameters.
 */
export function getVoxelLightingAndMaterialParams() {
  const sun = GLOBAL_VOXEL_LIGHTING_UNIFORMS.uSunDirection.value;
  const gloomVal = Number(GLOBAL_VOXEL_LIGHTING_UNIFORMS.uHostileSurfaceGloom.value.toFixed(4));
  return {
    shadowContrast: Number(GLOBAL_VOXEL_LIGHTING_UNIFORMS.uShadowContrast.value.toFixed(4)),
    microTextureStrength: Number(
      GLOBAL_VOXEL_LIGHTING_UNIFORMS.uMicroTextureStrength.value.toFixed(4)
    ),
    ambientShadowFloor: Number(GLOBAL_VOXEL_LIGHTING_UNIFORMS.uAmbientShadowFloor.value.toFixed(4)),
    hostileSurfaceGloom: gloomVal,
    uHostileSurfaceGloom: gloomVal,
    sunDirection: new THREE.Vector3(
      Number(sun.x.toFixed(4)),
      Number(sun.y.toFixed(4)),
      Number(sun.z.toFixed(4))
    ),
    hemiWrapStrength: Number(GLOBAL_VOXEL_LIGHTING_UNIFORMS.uHemiWrapStrength.value.toFixed(4)),
    horizonBounceStrength: Number(
      GLOBAL_VOXEL_LIGHTING_UNIFORMS.uHorizonBounceStrength.value.toFixed(4)
    ),
    groundBounceStrength: Number(
      GLOBAL_VOXEL_LIGHTING_UNIFORMS.uGroundBounceStrength.value.toFixed(4)
    ),
    shadowedAlbedoFloor: Number(
      GLOBAL_VOXEL_LIGHTING_UNIFORMS.uShadowedAlbedoFloor.value.toFixed(4)
    ),
    skyBounceColorHex: '#' + GLOBAL_VOXEL_LIGHTING_UNIFORMS.uSkyBounceColor.value.getHexString(),
    groundBounceColorHex: '#' + GLOBAL_VOXEL_LIGHTING_UNIFORMS.uGroundBounceColor.value.getHexString(),
    heightFogColorHex: '#' + GLOBAL_VOXEL_LIGHTING_UNIFORMS.uHeightFogColor.value.getHexString(),
    heightMistStrength: Number(GLOBAL_VOXEL_LIGHTING_UNIFORMS.uHeightFogParams.value.z.toFixed(4)),
    hasCustomSunDirection: GLOBAL_VOXEL_LIGHTING_UNIFORMS.uHasCustomSunDir.value > 0.5,
    registeredMaterialCount: registeredVoxelPBRMaterials.size,
  };
}

/**
 * Synchronizes `GLOBAL_SEASON_SHADER_UNIFORMS` in-place for zero-GC 60FPS GPU updates across
 * all terrain chunks, architectural buildings, trees, horizon props, and river/waterfall meshes.
 *
 * @param {{
 *   season?: 'spring'|'summer'|'autumn'|'winter'|number,
 *   seasonId?: 'spring'|'summer'|'autumn'|'winter'|number,
 *   seasonWeights?: THREE.Vector4 | number[] | { spring?: number, summer?: number, autumn?: number, winter?: number },
 *   snowAccumulation?: number,
 *   uSnowAccumulation?: number,
 *   wetnessGloss?: number,
 *   uWetnessGloss?: number,
 *   frostRimIntensity?: number,
 *   uFrostRimIntensity?: number,
 *   lightningFlash?: number,
 *   uLightningFlash?: number,
 *   sakuraBloomRatio?: number,
 *   uSakuraBloomRatio?: number,
 *   time?: number,
 *   uTime?: number,
 * }} [state={}]
 */
export function syncGlobalSeasonShaderUniforms(state = {}, snapshot = true) {
  if (!state || typeof state !== 'object') {
    return getGlobalSeasonShaderSnapshot();
  }

  const weightsVec = GLOBAL_SEASON_SHADER_UNIFORMS.uSeasonWeights.value;
  let explicitWeightsApplied = false;

  if (state.seasonWeights) {
    const sw = state.seasonWeights;
    let wx = 0;
    let wy = 0;
    let wz = 0;
    let ww = 0;
    if (Array.isArray(sw)) {
      wx = Math.max(0, Number(sw[0]) || 0);
      wy = Math.max(0, Number(sw[1]) || 0);
      wz = Math.max(0, Number(sw[2]) || 0);
      ww = Math.max(0, Number(sw[3]) || 0);
      explicitWeightsApplied = true;
    } else if (typeof sw.x === 'number' && typeof sw.y === 'number') {
      wx = Math.max(0, Number(sw.x) || 0);
      wy = Math.max(0, Number(sw.y) || 0);
      wz = Math.max(0, Number(sw.z) || 0);
      ww = Math.max(0, Number(sw.w) || 0);
      explicitWeightsApplied = true;
    } else if (typeof sw === 'object') {
      wx = Math.max(0, Number(sw.spring) || 0);
      wy = Math.max(0, Number(sw.summer) || 0);
      wz = Math.max(0, Number(sw.autumn) || 0);
      ww = Math.max(0, Number(sw.winter) || 0);
      explicitWeightsApplied = true;
    }

    if (explicitWeightsApplied) {
      const sum = wx + wy + wz + ww;
      if (sum > 1e-6) {
        weightsVec.set(wx / sum, wy / sum, wz / sum, ww / sum);
      } else {
        weightsVec.set(0, 0, 1, 0);
      }
    }
  }

  const rawSeason = state.season !== undefined ? state.season : state.seasonId;
  if (rawSeason !== undefined) {
    if (typeof rawSeason === 'string') {
      const key = rawSeason.toLowerCase().trim();
      if (Object.prototype.hasOwnProperty.call(SEASON_INDEX_MAP, key)) {
        const idx = SEASON_INDEX_MAP[key];
        GLOBAL_SEASON_SHADER_UNIFORMS.uSeasonId.value = idx;
        if (!explicitWeightsApplied) {
          weightsVec.set(
            idx === 0 ? 1 : 0,
            idx === 1 ? 1 : 0,
            idx === 2 ? 1 : 0,
            idx === 3 ? 1 : 0
          );
        }
      }
    } else if (typeof rawSeason === 'number' && Number.isFinite(rawSeason)) {
      const wrapped = ((rawSeason % 4) + 4) % 4;
      GLOBAL_SEASON_SHADER_UNIFORMS.uSeasonId.value = wrapped;
      if (!explicitWeightsApplied) {
        const idxA = Math.floor(wrapped) % 4;
        const idxB = (idxA + 1) % 4;
        const frac = wrapped - Math.floor(wrapped);
        weightsVec.set(0, 0, 0, 0);
        weightsVec.setComponent(idxA, 1 - frac);
        weightsVec.setComponent(idxB, frac);
      }
    }
  } else if (explicitWeightsApplied) {
    // Derive dominant season index if only weights were supplied
    let bestIdx = 2;
    let bestW = -1;
    for (let i = 0; i < 4; i++) {
      const weight = weightsVec.getComponent(i);
      if (weight > bestW) {
        bestW = weight;
        bestIdx = i;
      }
    }
    GLOBAL_SEASON_SHADER_UNIFORMS.uSeasonId.value = bestIdx;
  }

  const snowIn =
    state.snowAccumulation !== undefined ? state.snowAccumulation : state.uSnowAccumulation;
  if (snowIn !== undefined) {
    GLOBAL_SEASON_SHADER_UNIFORMS.uSnowAccumulation.value = clamp01(snowIn);
  }

  const wetIn =
    state.wetness !== undefined
      ? state.wetness
      : state.surfaceWetness !== undefined
        ? state.surfaceWetness
        : state.uSurfaceWetness !== undefined
          ? state.uSurfaceWetness
          : state.wetnessGloss !== undefined
            ? state.wetnessGloss
            : state.uWetnessGloss;
  if (wetIn !== undefined) {
    const clampedWet = clamp01(wetIn);
    GLOBAL_SEASON_SHADER_UNIFORMS.uWetnessGloss.value = clampedWet;
    GLOBAL_SEASON_SHADER_UNIFORMS.uSurfaceWetness.value = clampedWet;
  }

  const frostIn =
    state.frostRimIntensity !== undefined ? state.frostRimIntensity : state.uFrostRimIntensity;
  if (frostIn !== undefined) {
    GLOBAL_SEASON_SHADER_UNIFORMS.uFrostRimIntensity.value = clamp01(frostIn);
  }

  const flashIn =
    state.lightningFlash !== undefined ? state.lightningFlash : state.uLightningFlash;
  if (flashIn !== undefined) {
    GLOBAL_SEASON_SHADER_UNIFORMS.uLightningFlash.value = clamp01(flashIn);
  }

  const sakuraIn =
    state.sakuraBloomRatio !== undefined ? state.sakuraBloomRatio : state.uSakuraBloomRatio;
  if (sakuraIn !== undefined) {
    GLOBAL_SEASON_SHADER_UNIFORMS.uSakuraBloomRatio.value = clamp01(sakuraIn);
  }

  const sporeIn =
    state.manaSporeGlow !== undefined
      ? state.manaSporeGlow
      : state.manaSporeRim !== undefined
        ? state.manaSporeRim
        : state.uManaSporeRim;
  let needMatSync = false;
  if (sporeIn !== undefined) {
    GLOBAL_SEASON_SHADER_UNIFORMS.uManaSporeRim.value = clamp01(sporeIn);
    needMatSync = true;
  }

  const eclipseIn =
    state.eclipseCrimsonTint !== undefined
      ? state.eclipseCrimsonTint
      : state.eclipseTint !== undefined
        ? state.eclipseTint
        : state.uEclipseTint;
  if (eclipseIn !== undefined) {
    GLOBAL_SEASON_SHADER_UNIFORMS.uEclipseTint.value = clamp01(eclipseIn);
    needMatSync = true;
  }

  if (state.manaSporeColor !== undefined) {
    if (state.manaSporeColor?.isColor) {
      GLOBAL_SEASON_SHADER_UNIFORMS.uManaSporeColor.value.copy(state.manaSporeColor);
    } else if (typeof state.manaSporeColor === 'string' || typeof state.manaSporeColor === 'number') {
      GLOBAL_SEASON_SHADER_UNIFORMS.uManaSporeColor.value.set(state.manaSporeColor);
    }
    needMatSync = true;
  }

  if (state.eclipseCrimsonColor !== undefined) {
    if (state.eclipseCrimsonColor?.isColor) {
      GLOBAL_SEASON_SHADER_UNIFORMS.uEclipseCrimsonColor.value.copy(state.eclipseCrimsonColor);
    } else if (
      typeof state.eclipseCrimsonColor === 'string' ||
      typeof state.eclipseCrimsonColor === 'number'
    ) {
      GLOBAL_SEASON_SHADER_UNIFORMS.uEclipseCrimsonColor.value.set(state.eclipseCrimsonColor);
    }
    needMatSync = true;
  }

  const timeIn = state.time !== undefined ? state.time : state.uTime;
  if (typeof timeIn === 'number' && Number.isFinite(timeIn)) {
    GLOBAL_SEASON_SHADER_UNIFORMS.uTime.value = timeIn;
  }

  const subHearthIn =
    state.uSubterraneanWarmHearthBoost !== undefined
      ? state.uSubterraneanWarmHearthBoost
      : state.subterraneanWarmHearthBoost !== undefined
        ? state.subterraneanWarmHearthBoost
        : state.warmHearthBoost;
  if (subHearthIn !== undefined) {
    GLOBAL_SEASON_SHADER_UNIFORMS.uSubterraneanWarmHearthBoost.value = clampRange(
      subHearthIn,
      0.0,
      1.6,
      0.0
    );
    needMatSync = true;
  }

  const subBiolumIn =
    state.uSubterraneanBiolumRim !== undefined
      ? state.uSubterraneanBiolumRim
      : state.subterraneanBiolumRim !== undefined
        ? state.subterraneanBiolumRim
        : state.biolumRim;
  if (subBiolumIn !== undefined) {
    GLOBAL_SEASON_SHADER_UNIFORMS.uSubterraneanBiolumRim.value = clampRange(
      subBiolumIn,
      0.0,
      1.5,
      0.0
    );
    needMatSync = true;
  }

  const subBioColIn =
    state.uSubterraneanBiolumColor !== undefined
      ? state.uSubterraneanBiolumColor
      : state.subterraneanBiolumColor;
  if (subBioColIn !== undefined) {
    if (subBioColIn?.isColor) {
      GLOBAL_SEASON_SHADER_UNIFORMS.uSubterraneanBiolumColor.value.copy(subBioColIn);
    } else if (typeof subBioColIn === 'string' || typeof subBioColIn === 'number') {
      GLOBAL_SEASON_SHADER_UNIFORMS.uSubterraneanBiolumColor.value.set(subBioColIn);
    }
    needMatSync = true;
  }

  const subHearthColIn =
    state.uSubterraneanHearthColor !== undefined
      ? state.uSubterraneanHearthColor
      : state.subterraneanHearthColor;
  if (subHearthColIn !== undefined) {
    if (subHearthColIn?.isColor) {
      GLOBAL_SEASON_SHADER_UNIFORMS.uSubterraneanHearthColor.value.copy(subHearthColIn);
    } else if (typeof subHearthColIn === 'string' || typeof subHearthColIn === 'number') {
      GLOBAL_SEASON_SHADER_UNIFORMS.uSubterraneanHearthColor.value.set(subHearthColIn);
    }
    needMatSync = true;
  }

  const gloomIn =
    state.hostileSurfaceGloom !== undefined
      ? state.hostileSurfaceGloom
      : state.uHostileSurfaceGloom;
  if (gloomIn !== undefined) {
    GLOBAL_VOXEL_LIGHTING_UNIFORMS.uHostileSurfaceGloom.value = clamp01(gloomIn);
    needMatSync = true;
  }

  if (!snapshot) return;
  if (needMatSync || wetIn !== undefined) {
    syncRegisteredVoxelMaterialShaderUniforms();
  }

  return getGlobalSeasonShaderSnapshot();
}

/**
 * V18 Real-Time 12-State Otherworld Weather Micro-Voxel Surface Uniform Driver.
 * Synchronizes rain puddle specular ripples (`uSurfaceWetness` / `uWetnessGloss`),
 * upward-normal snow blanket (`uSnowAccumulation`, `N.y > 0.55`),
 * Otherworld mana-aurora / giant mushroom spore bioluminescence (`uManaSporeRim`),
 * and Demon-King Solar Eclipse crimson atmospheric tint (`uEclipseTint`) in-place across all voxel materials.
 *
 * @param {{
 *   wetness?: number,
 *   surfaceWetness?: number,
 *   uSurfaceWetness?: number,
 *   wetnessGloss?: number,
 *   snowAccumulation?: number,
 *   uSnowAccumulation?: number,
 *   manaSporeGlow?: number,
 *   manaSporeRim?: number,
 *   uManaSporeRim?: number,
 *   manaSporeColor?: THREE.Color | string | number,
 *   eclipseCrimsonTint?: number,
 *   eclipseTint?: number,
 *   uEclipseTint?: number,
 *   eclipseCrimsonColor?: THREE.Color | string | number,
 *   frostRimIntensity?: number,
 *   lightningFlash?: number,
 *   time?: number,
 *   uTime?: number,
 *   season?: 'spring'|'summer'|'autumn'|'winter'|number,
 *   seasonWeights?: THREE.Vector4 | number[] | object
 * }} [weatherParams={}]
 */
export function updateVoxelWeatherShaderUniforms(weatherParams = {}) {
  if (!weatherParams || typeof weatherParams !== 'object') {
    return getVoxelWeatherShaderUniforms();
  }
  syncGlobalSeasonShaderUniforms(weatherParams);
  return getVoxelWeatherShaderUniforms();
}

/**
 * Returns a snapshot of V18 dynamic weather surface uniforms.
 */
export function getVoxelWeatherShaderUniforms() {
  const wetVal = Number(GLOBAL_SEASON_SHADER_UNIFORMS.uSurfaceWetness.value.toFixed(4));
  const snowVal = Number(GLOBAL_SEASON_SHADER_UNIFORMS.uSnowAccumulation.value.toFixed(4));
  const sporeVal = Number(GLOBAL_SEASON_SHADER_UNIFORMS.uManaSporeRim.value.toFixed(4));
  const eclipseVal = Number(GLOBAL_SEASON_SHADER_UNIFORMS.uEclipseTint.value.toFixed(4));
  return {
    wetness: wetVal,
    surfaceWetness: wetVal,
    uSurfaceWetness: wetVal,
    wetnessGloss: Number(GLOBAL_SEASON_SHADER_UNIFORMS.uWetnessGloss.value.toFixed(4)),
    snowAccumulation: snowVal,
    uSnowAccumulation: snowVal,
    manaSporeGlow: sporeVal,
    manaSporeRim: sporeVal,
    uManaSporeRim: sporeVal,
    eclipseCrimsonTint: eclipseVal,
    eclipseTint: eclipseVal,
    uEclipseTint: eclipseVal,
    frostRimIntensity: Number(GLOBAL_SEASON_SHADER_UNIFORMS.uFrostRimIntensity.value.toFixed(4)),
    lightningFlash: Number(GLOBAL_SEASON_SHADER_UNIFORMS.uLightningFlash.value.toFixed(4)),
    manaSporeColorHex: '#' + GLOBAL_SEASON_SHADER_UNIFORMS.uManaSporeColor.value.getHexString(),
    eclipseCrimsonColorHex:
      '#' + GLOBAL_SEASON_SHADER_UNIFORMS.uEclipseCrimsonColor.value.getHexString(),
    subterraneanWarmHearthBoost: Number(
      GLOBAL_SEASON_SHADER_UNIFORMS.uSubterraneanWarmHearthBoost.value.toFixed(4)
    ),
    uSubterraneanWarmHearthBoost: Number(
      GLOBAL_SEASON_SHADER_UNIFORMS.uSubterraneanWarmHearthBoost.value.toFixed(4)
    ),
    subterraneanBiolumRim: Number(
      GLOBAL_SEASON_SHADER_UNIFORMS.uSubterraneanBiolumRim.value.toFixed(4)
    ),
    uSubterraneanBiolumRim: Number(
      GLOBAL_SEASON_SHADER_UNIFORMS.uSubterraneanBiolumRim.value.toFixed(4)
    ),
    subterraneanBiolumColorHex:
      '#' + GLOBAL_SEASON_SHADER_UNIFORMS.uSubterraneanBiolumColor.value.getHexString(),
    subterraneanHearthColorHex:
      '#' + GLOBAL_SEASON_SHADER_UNIFORMS.uSubterraneanHearthColor.value.getHexString(),
    time: Number(GLOBAL_SEASON_SHADER_UNIFORMS.uTime.value.toFixed(4)),
  };
}

/**
 * Returns a plain-object snapshot of current `GLOBAL_SEASON_SHADER_UNIFORMS` values.
 */
export function getGlobalSeasonShaderSnapshot() {
  const w = GLOBAL_SEASON_SHADER_UNIFORMS.uSeasonWeights.value;
  const sId = GLOBAL_SEASON_SHADER_UNIFORMS.uSeasonId.value;
  const nearestIdx = ((Math.round(sId) % 4) + 4) % 4;
  const wetVal = Number(GLOBAL_SEASON_SHADER_UNIFORMS.uWetnessGloss.value.toFixed(4));
  const sporeVal = Number(GLOBAL_SEASON_SHADER_UNIFORMS.uManaSporeRim.value.toFixed(4));
  const eclipseVal = Number(GLOBAL_SEASON_SHADER_UNIFORMS.uEclipseTint.value.toFixed(4));
  return {
    seasonId: Number(sId.toFixed(4)),
    seasonKey: SEASON_IDS[nearestIdx] || 'autumn',
    seasonWeights: {
      spring: Number(w.x.toFixed(4)),
      summer: Number(w.y.toFixed(4)),
      autumn: Number(w.z.toFixed(4)),
      winter: Number(w.w.toFixed(4)),
    },
    snowAccumulation: Number(GLOBAL_SEASON_SHADER_UNIFORMS.uSnowAccumulation.value.toFixed(4)),
    wetnessGloss: wetVal,
    surfaceWetness: Number(GLOBAL_SEASON_SHADER_UNIFORMS.uSurfaceWetness.value.toFixed(4)),
    frostRimIntensity: Number(GLOBAL_SEASON_SHADER_UNIFORMS.uFrostRimIntensity.value.toFixed(4)),
    lightningFlash: Number(GLOBAL_SEASON_SHADER_UNIFORMS.uLightningFlash.value.toFixed(4)),
    sakuraBloomRatio: Number(GLOBAL_SEASON_SHADER_UNIFORMS.uSakuraBloomRatio.value.toFixed(4)),
    manaSporeGlow: sporeVal,
    manaSporeRim: sporeVal,
    eclipseCrimsonTint: eclipseVal,
    eclipseTint: eclipseVal,
    subterraneanWarmHearthBoost: Number(
      GLOBAL_SEASON_SHADER_UNIFORMS.uSubterraneanWarmHearthBoost.value.toFixed(4)
    ),
    uSubterraneanWarmHearthBoost: Number(
      GLOBAL_SEASON_SHADER_UNIFORMS.uSubterraneanWarmHearthBoost.value.toFixed(4)
    ),
    subterraneanBiolumRim: Number(
      GLOBAL_SEASON_SHADER_UNIFORMS.uSubterraneanBiolumRim.value.toFixed(4)
    ),
    uSubterraneanBiolumRim: Number(
      GLOBAL_SEASON_SHADER_UNIFORMS.uSubterraneanBiolumRim.value.toFixed(4)
    ),
    time: Number(GLOBAL_SEASON_SHADER_UNIFORMS.uTime.value.toFixed(4)),
  };
}

// Linear-stepped base AO curve [0..3 neighbors] -> exact monotonic linear mapping with aCavity [0..1]
// so the fragment shader recovers pure linear albedo and applies `pow(clamp(vAO, 0.0, 1.0), 1.85)` cleanly.
const AO_CURVE = new Float32Array([1.0, 0.7666667, 0.5333333, 0.30]);

// Subtle object-space face separation; primary high-contrast Chiaroscuro shadow & cool sky bounce
// are computed dynamically in world space (`vWorldNormal` vs `sunDirection`) inside the fragment shader.
const FACE_DIRECTIONAL_BOUNCE = [
  [0.98, 0.95, 0.91], // +X (East)
  [0.84, 0.88, 0.94], // -X (West)
  [1.00, 0.99, 0.96], // +Y (Up - safely capped below 0.93 bloom threshold)
  [0.78, 0.80, 0.84], // -Y (Down - floating-island underbelly / eave / bridge soffit base)
  [0.95, 0.93, 0.90], // +Z (South)
  [0.82, 0.86, 0.93], // -Z (North)
];

/**
 * Six canonical face definitions chosen so that U x V === +N for EVERY face.
 * This guarantees identical right-handed outward CCW winding and identical
 * 4-corner AO indexing + diagonal flipping across all 6 directions.
 */
const FACE_DEFS = [
  { name: '+X', dAxis: 0, uAxis: 1, vAxis: 2, step: 1, planeOffset: 1, normal: [1, 0, 0] },
  { name: '-X', dAxis: 0, uAxis: 2, vAxis: 1, step: -1, planeOffset: 0, normal: [-1, 0, 0] },
  { name: '+Y', dAxis: 1, uAxis: 2, vAxis: 0, step: 1, planeOffset: 1, normal: [0, 1, 0] },
  { name: '-Y', dAxis: 1, uAxis: 0, vAxis: 2, step: -1, planeOffset: 0, normal: [0, -1, 0] },
  { name: '+Z', dAxis: 2, uAxis: 0, vAxis: 1, step: 1, planeOffset: 1, normal: [0, 0, 1] },
  { name: '-Z', dAxis: 2, uAxis: 1, vAxis: 0, step: -1, planeOffset: 0, normal: [0, 0, -1] },
];

// Fast 256-entry sRGB [0..255] -> Linear-sRGB [0..1] lookup table for accurate Three.js r178 color management
const SRGB_TO_LINEAR_LUT = new Float32Array(256);
for (let i = 0; i < 256; i++) {
  const c = i / 255;
  SRGB_TO_LINEAR_LUT[i] = c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
}

// Animated custom shaders updated each frame via updateShaderUniforms(timeSec)

function forgetAnimatedMaterial(event) {
  unregisterAnimatedShaderMaterial(event.target);
}

export function registerAnimatedShaderMaterial(material) {
  if (material && material.uniforms && material.uniforms.uTime) {
    animatedShaderMaterials.add(material);
    material.addEventListener?.('dispose', forgetAnimatedMaterial);
  }
  return material;
}

export function unregisterAnimatedShaderMaterial(material) {
  animatedShaderMaterials.delete(material);
  material?.removeEventListener?.('dispose', forgetAnimatedMaterial);
}

/**
 * Advances uTime (and optional live lighting/fog/season uniforms) on all registered river,
 * waterfall, lantern candlewick, and global seasonal/chiaroscuro PBR shaders.
 * @param {number} timeSec Elapsed simulation time in seconds
 * @param {{
 *   sunDir?: THREE.Vector3,
 *   sunDirection?: THREE.Vector3,
 *   sunColor?: THREE.Color,
 *   fogColor?: THREE.Color,
 *   fogDensity?: number,
 *   shadowContrast?: number,
 *   microTextureStrength?: number,
 *   ambientShadowFloor?: number
 * }} [envState]
 */
export function updateShaderUniforms(timeSec, envState) {
  if (typeof timeSec === 'number' && Number.isFinite(timeSec)) {
    GLOBAL_SEASON_SHADER_UNIFORMS.uTime.value = timeSec;
    if (typeof GLOBAL_WATER_SHADER_UNIFORMS !== 'undefined' && GLOBAL_WATER_SHADER_UNIFORMS.uTime) {
      GLOBAL_WATER_SHADER_UNIFORMS.uTime.value = timeSec;
    }
  }
  if (envState && typeof GLOBAL_WATER_SHADER_UNIFORMS !== 'undefined') {
    const sDirGlobal = envState.sunDir || envState.sunDirection;
    const mDirGlobal = envState.moonDir || envState.moonDirection;
    if (mDirGlobal && GLOBAL_WATER_SHADER_UNIFORMS.uMoonDir?.value?.copy) {
      GLOBAL_WATER_SHADER_UNIFORMS.uMoonDir.value.copy(mDirGlobal).normalize();
    } else if (sDirGlobal && GLOBAL_WATER_SHADER_UNIFORMS.uMoonDir?.value?.set) {
      GLOBAL_WATER_SHADER_UNIFORMS.uMoonDir.value
        .set(-sDirGlobal.x, Math.max(0.26, -sDirGlobal.y), -sDirGlobal.z)
        .normalize();
    }
    if (envState.moonColor && GLOBAL_WATER_SHADER_UNIFORMS.uMoonColor?.value?.copy) {
      GLOBAL_WATER_SHADER_UNIFORMS.uMoonColor.value.copy(envState.moonColor);
    }
    if (typeof envState.sunGlintIntensity === 'number' && Number.isFinite(envState.sunGlintIntensity)) {
      GLOBAL_WATER_SHADER_UNIFORMS.uSunGlintIntensity.value = clampRange(
        envState.sunGlintIntensity,
        0.0,
        2.5,
        1.0
      );
    }
  }
  if (envState && (envState.waterParams || envState.causticsIntensity !== undefined || envState.shoreFoamDepthThresholdM !== undefined || envState.subsurfaceOffsetM !== undefined || envState.waveAmplitudeScale !== undefined)) {
    updateVoxelWaterShaderUniforms(envState.waterParams || envState, false);
  }
  if (envState) {
    if (
      envState.season !== undefined ||
      envState.seasonId !== undefined ||
      envState.seasonWeights !== undefined ||
      envState.snowAccumulation !== undefined ||
      envState.wetness !== undefined ||
      envState.surfaceWetness !== undefined ||
      envState.uSurfaceWetness !== undefined ||
      envState.wetnessGloss !== undefined ||
      envState.frostRimIntensity !== undefined ||
      envState.lightningFlash !== undefined ||
      envState.manaSporeGlow !== undefined ||
      envState.manaSporeRim !== undefined ||
      envState.uManaSporeRim !== undefined ||
      envState.eclipseCrimsonTint !== undefined ||
      envState.eclipseTint !== undefined ||
      envState.uEclipseTint !== undefined ||
      envState.uSubterraneanWarmHearthBoost !== undefined ||
      envState.subterraneanWarmHearthBoost !== undefined ||
      envState.warmHearthBoost !== undefined ||
      envState.uSubterraneanBiolumRim !== undefined ||
      envState.subterraneanBiolumRim !== undefined ||
      envState.biolumRim !== undefined ||
      envState.uSubterraneanBiolumColor !== undefined ||
      envState.subterraneanBiolumColor !== undefined ||
      envState.uSubterraneanHearthColor !== undefined ||
      envState.subterraneanHearthColor !== undefined
    ) {
      syncGlobalSeasonShaderUniforms(envState, false);
    }

    const incomingSun = envState.sunDirection || envState.sunDir;
    const incomingGloom =
      envState.hostileSurfaceGloom !== undefined
        ? envState.hostileSurfaceGloom
        : envState.uHostileSurfaceGloom;
    if (
      incomingSun !== undefined ||
      envState.shadowContrast !== undefined ||
      envState.microTextureStrength !== undefined ||
      envState.ambientShadowFloor !== undefined ||
      incomingGloom !== undefined ||
      envState.skyBounceColor !== undefined ||
      envState.groundBounceColor !== undefined ||
      envState.hemiWrapStrength !== undefined ||
      envState.horizonBounceStrength !== undefined ||
      envState.groundBounceStrength !== undefined ||
      envState.shadowedAlbedoFloor !== undefined ||
      envState.heightFogColor !== undefined ||
      envState.heightFogParams !== undefined
    ) {
      setVoxelLightingAndMaterialParams(envState, false);
    }
  }

  for (const mat of animatedShaderMaterials) {
    const u = mat.uniforms;
    if (!u) continue;
    if (u.uTime) {
      u.uTime.value = timeSec;
    }
    if (u.uHostileSurfaceGloom) {
      u.uHostileSurfaceGloom.value = GLOBAL_VOXEL_LIGHTING_UNIFORMS.uHostileSurfaceGloom.value;
    }
    if (u.uHeightFogColor?.value?.copy) {
      u.uHeightFogColor.value.copy(GLOBAL_VOXEL_LIGHTING_UNIFORMS.uHeightFogColor.value);
    }
    if (u.uHeightFogParams?.value?.copy) {
      u.uHeightFogParams.value.copy(GLOBAL_VOXEL_LIGHTING_UNIFORMS.uHeightFogParams.value);
    }
    if (envState) {
      const sDir = envState.sunDir || envState.sunDirection;
      if (sDir && u.uSunDir?.value?.copy) {
        u.uSunDir.value.copy(sDir);
      }
      const mDir = envState.moonDir || envState.moonDirection;
      if (mDir && u.uMoonDir?.value?.copy) {
        u.uMoonDir.value.copy(mDir).normalize();
      } else if (sDir && u.uMoonDir?.value?.set) {
        u.uMoonDir.value.set(-sDir.x, Math.max(0.26, -sDir.y), -sDir.z).normalize();
      }
      if (envState.sunColor && u.uSunColor?.value?.copy) {
        u.uSunColor.value.copy(envState.sunColor);
      }
      if (envState.moonColor && u.uMoonColor?.value?.copy) {
        u.uMoonColor.value.copy(envState.moonColor);
      }
      if (envState.skyBounceColor && u.uSkyColor?.value?.copy) {
        u.uSkyColor.value.copy(envState.skyBounceColor);
      }
      if (envState.fogColor && u.uFogColor?.value?.copy) {
        u.uFogColor.value.copy(envState.fogColor);
      }
      if (typeof envState.fogDensity === 'number' && u.uFogDensity) {
        u.uFogDensity.value = envState.fogDensity;
      }
      if (typeof envState.sunGlintIntensity === 'number' && u.uSunGlintIntensity) {
        u.uSunGlintIntensity.value = envState.sunGlintIntensity;
      }
      if (typeof envState.shoreSwashStrength === 'number' && u.uShoreSwashStrength) {
        u.uShoreSwashStrength.value = envState.shoreSwashStrength;
      }
    }
  }
}

function parseHexColorInt(val) {
  if (typeof val === 'number') {
    return val;
  }
  if (typeof val === 'string') {
    const clean = val.startsWith('#') ? val.slice(1) : val.startsWith('0x') ? val.slice(2) : val;
    const parsed = parseInt(clean, 16);
    return Number.isNaN(parsed) ? 0 : parsed;
  }
  if (val && typeof val === 'object') {
    if (typeof val.isColor === 'boolean' && val.isColor) {
      return val.getHex();
    }
    if (typeof val.color !== 'undefined') {
      const rgb = parseHexColorInt(val.color) & 0xffffff;
      const flag = (val.mat ?? val.matFlag ?? 0) & 0xff;
      return ((flag << 24) | (rgb || 0x010101)) >>> 0;
    }
  }
  return 0;
}

function packVoxelValue(rgbOrPacked, matFlag) {
  if (rgbOrPacked === null || rgbOrPacked === undefined || rgbOrPacked === false) {
    return null;
  }
  if (typeof rgbOrPacked === 'number' && rgbOrPacked < 0) {
    return null;
  }
  const raw = parseHexColorInt(rgbOrPacked);
  if (raw === 0 && !matFlag) {
    return 0; // Explicit air carve
  }
  let flag = matFlag;
  let rgb = raw & 0xffffff;
  if (flag === undefined) {
    flag = (raw >>> 24) & 0xff;
  } else {
    flag = flag & 0xff;
  }
  // Prevent near-black solid voxels (e.g. 0x000000 iron/soot with matFlag=0) from colliding with 0 (air)
  if (rgb === 0 && (flag > 0 || matFlag !== undefined)) {
    rgb = 0x020203;
  }
  return (((flag & 0xff) << 24) | rgb) >>> 0;
}

/**
 * 3D Micro-Voxel Volume Grid (`sx` East/X, `sy` Up/Y, `sz` South/Z).
 * Stores packed `Uint32Array` values (`0` air, `0x00RRGGBB` matte, `0x01RRGGBB` metallic, `0x02RRGGBB` emissive).
 */
export class MicroVoxelVolume {
  /**
   * @param {number} sx Width along +X (East)
   * @param {number} sy Height along +Y (Up)
   * @param {number} sz Depth along +Z (South)
   */
  constructor(sx, sy, sz) {
    this.sx = Math.max(1, sx | 0);
    this.sy = Math.max(1, sy | 0);
    this.sz = Math.max(1, sz | 0);
    this.strideZ = this.sx;
    this.strideY = this.sx * this.sz;
    this.data = new Uint32Array(this.sx * this.sy * this.sz);
  }

  inBounds(x, y, z) {
    return x >= 0 && x < this.sx && y >= 0 && y < this.sy && z >= 0 && z < this.sz;
  }

  index(x, y, z) {
    return x + this.strideZ * z + this.strideY * y;
  }

  clearAll() {
    this.data.fill(0);
    return this;
  }

  clone() {
    const copy = new MicroVoxelVolume(this.sx, this.sy, this.sz);
    copy.data.set(this.data);
    return copy;
  }

  /**
   * Sets a single micro-voxel at integer coordinates (x, y, z).
   * Pass `rgbInt = 0` (with no `matFlag`) to carve empty air.
   */
  set(x, y, z, rgbInt, matFlag) {
    const ix = x | 0;
    const iy = y | 0;
    const iz = z | 0;
    if (ix < 0 || ix >= this.sx || iy < 0 || iy >= this.sy || iz < 0 || iz >= this.sz) {
      return this;
    }
    const packed = packVoxelValue(rgbInt, matFlag);
    if (packed !== null) {
      this.data[ix + this.strideZ * iz + this.strideY * iy] = packed;
    }
    return this;
  }

  /**
   * Returns packed Uint32 voxel value at (x, y, z), or 0 if out-of-bounds / air.
   */
  get(x, y, z) {
    const ix = x | 0;
    const iy = y | 0;
    const iz = z | 0;
    if (ix < 0 || ix >= this.sx || iy < 0 || iy >= this.sy || iz < 0 || iz >= this.sz) {
      return 0;
    }
    return this.data[ix + this.strideZ * iz + this.strideY * iy];
  }

  _applyAt(ix, iy, iz, colOrFn, matFlag, extraArg) {
    const rawVal = typeof colOrFn === 'function' ? colOrFn(ix, iy, iz, extraArg) : colOrFn;
    const packed = packVoxelValue(rawVal, matFlag);
    if (packed !== null) {
      this.data[ix + this.strideZ * iz + this.strideY * iy] = packed;
    }
  }

  /**
   * Fills (or carves when colOrFn === 0) an inclusive axis-aligned box [x0..x1, y0..y1, z0..z1].
   */
  box(x0, y0, z0, x1, y1, z1, colOrFn, matFlag) {
    const minX = Math.max(0, Math.floor(Math.min(x0, x1)));
    const maxX = Math.min(this.sx - 1, Math.floor(Math.max(x0, x1)));
    const minY = Math.max(0, Math.floor(Math.min(y0, y1)));
    const maxY = Math.min(this.sy - 1, Math.floor(Math.max(y0, y1)));
    const minZ = Math.max(0, Math.floor(Math.min(z0, z1)));
    const maxZ = Math.min(this.sz - 1, Math.floor(Math.max(z0, z1)));

    if (minX > maxX || minY > maxY || minZ > maxZ) return this;

    if (typeof colOrFn !== 'function') {
      const packed = packVoxelValue(colOrFn, matFlag);
      if (packed === null) return this;
      for (let y = minY; y <= maxY; y++) {
        const yOff = this.strideY * y;
        for (let z = minZ; z <= maxZ; z++) {
          let idx = yOff + this.strideZ * z + minX;
          for (let x = minX; x <= maxX; x++, idx++) {
            this.data[idx] = packed;
          }
        }
      }
      return this;
    }

    for (let y = minY; y <= maxY; y++) {
      for (let z = minZ; z <= maxZ; z++) {
        for (let x = minX; x <= maxX; x++) {
          this._applyAt(x, y, z, colOrFn, matFlag);
        }
      }
    }
    return this;
  }

  /**
   * Fills a solid sphere centered at (cx, cy, cz) with radius r.
   */
  sphere(cx, cy, cz, r, colOrFn, matFlag) {
    if (r <= 0) return this;
    const rSq = r * r;
    const minX = Math.max(0, Math.floor(cx - r));
    const maxX = Math.min(this.sx - 1, Math.ceil(cx + r));
    const minY = Math.max(0, Math.floor(cy - r));
    const maxY = Math.min(this.sy - 1, Math.ceil(cy + r));
    const minZ = Math.max(0, Math.floor(cz - r));
    const maxZ = Math.min(this.sz - 1, Math.ceil(cz + r));

    for (let y = minY; y <= maxY; y++) {
      const dy = y - cy;
      const dy2 = dy * dy;
      for (let z = minZ; z <= maxZ; z++) {
        const dz = z - cz;
        const dyz2 = dy2 + dz * dz;
        if (dyz2 > rSq) continue;
        for (let x = minX; x <= maxX; x++) {
          const dx = x - cx;
          if (dx * dx + dyz2 <= rSq) {
            this._applyAt(x, y, z, colOrFn, matFlag);
          }
        }
      }
    }
    return this;
  }

  /**
   * Fills a 3D ellipsoid centered at (cx, cy, cz) with radii (rx, ry, rz).
   */
  ellipsoid(cx, cy, cz, rx, ry, rz, colOrFn, matFlag) {
    const invRx = 1 / Math.max(0.001, Math.abs(rx));
    const invRy = 1 / Math.max(0.001, Math.abs(ry));
    const invRz = 1 / Math.max(0.001, Math.abs(rz));

    const minX = Math.max(0, Math.floor(cx - Math.abs(rx)));
    const maxX = Math.min(this.sx - 1, Math.ceil(cx + Math.abs(rx)));
    const minY = Math.max(0, Math.floor(cy - Math.abs(ry)));
    const maxY = Math.min(this.sy - 1, Math.ceil(cy + Math.abs(ry)));
    const minZ = Math.max(0, Math.floor(cz - Math.abs(rz)));
    const maxZ = Math.min(this.sz - 1, Math.ceil(cz + Math.abs(rz)));

    for (let y = minY; y <= maxY; y++) {
      const ny = (y - cy) * invRy;
      const ny2 = ny * ny;
      if (ny2 > 1.0) continue;
      for (let z = minZ; z <= maxZ; z++) {
        const nz = (z - cz) * invRz;
        const nyz2 = ny2 + nz * nz;
        if (nyz2 > 1.0) continue;
        for (let x = minX; x <= maxX; x++) {
          const nx = (x - cx) * invRx;
          if (nx * nx + nyz2 <= 1.0) {
            this._applyAt(x, y, z, colOrFn, matFlag);
          }
        }
      }
    }
    return this;
  }

  /**
   * Fills a vertical cylinder or tapered frustum around (cx, cz) from y0 to y1,
   * interpolating radius from r0 (at y0) to r1 (at y1).
   */
  cylinder(cx, cz, y0, y1, r0, r1, colOrFn, matFlag) {
    let rad0 = r0;
    let rad1 = r1;
    let colorArg = colOrFn;
    let flagArg = matFlag;

    // Gracefully support 6-arg shorthand cylinder(cx, cz, y0, y1, r, colOrFn, matFlag)
    if (typeof r1 !== 'number') {
      rad1 = r0;
      colorArg = r1;
      flagArg = colOrFn;
    }

    const startY = Math.min(y0, y1);
    const endY = Math.max(y0, y1);
    const radAtStart = y0 <= y1 ? rad0 : rad1;
    const radAtEnd = y0 <= y1 ? rad1 : rad0;

    const minY = Math.max(0, Math.floor(startY));
    const maxY = Math.min(this.sy - 1, Math.floor(endY));
    const maxR = Math.max(radAtStart, radAtEnd);
    if (maxR < 0 || minY > maxY) return this;

    const spanY = Math.max(1e-5, endY - startY);
    for (let y = minY; y <= maxY; y++) {
      const t = Math.min(1, Math.max(0, (y - startY) / spanY));
      const r = radAtStart + (radAtEnd - radAtStart) * t;
      if (r < 0) continue;
      const rSq = r * r;
      const minX = Math.max(0, Math.floor(cx - r));
      const maxX = Math.min(this.sx - 1, Math.ceil(cx + r));
      const minZ = Math.max(0, Math.floor(cz - r));
      const maxZ = Math.min(this.sz - 1, Math.ceil(cz + r));

      for (let z = minZ; z <= maxZ; z++) {
        const dz = z - cz;
        const dz2 = dz * dz;
        if (dz2 > rSq) continue;
        for (let x = minX; x <= maxX; x++) {
          const dx = x - cx;
          if (dx * dx + dz2 <= rSq) {
            this._applyAt(x, y, z, colorArg, flagArg);
          }
        }
      }
    }
    return this;
  }

  /**
   * Fills a vertical cone or tapered frustum around (cx, cz) from y0 (radius r0) to y1 (radius r1, default 0).
   */
  cone(cx, cz, y0, y1, r0, r1, colOrFn, matFlag) {
    if (typeof r1 !== 'number') {
      return this.cylinder(cx, cz, y0, y1, r0, 0, r1, colOrFn);
    }
    return this.cylinder(cx, cz, y0, y1, r0, r1, colOrFn, matFlag);
  }

  /**
   * Carves empty air inside [x0..x1, y0..y1, z0..z1].
   */
  carve(x0, y0, z0, x1, y1, z1) {
    return this.box(x0, y0, z0, x1, y1, z1, 0);
  }

  /**
   * Builds a vaulted stone arch bridge spanning the footprint [x0..x1, z0..z1]
   * from foundation yBase up to roadway yDeck with semicircular arch cutout(s),
   * voussoir arch ring stones, and crenellated side parapets.
   */
  archBridge(x0, z0, x1, z1, yBase, yDeck, archRadius, stoneFn) {
    let minX = Math.floor(Math.min(x0, x1));
    let maxX = Math.floor(Math.max(x0, x1));
    let minZ = Math.floor(Math.min(z0, z1));
    let maxZ = Math.floor(Math.max(z0, z1));

    // If caller passed a 1D centerline (e.g. z0 === z1), expand bridge width automatically
    if (maxX - minX < 3 && maxZ - minZ >= 3) {
      minX -= 3;
      maxX += 3;
    } else if (maxZ - minZ < 3) {
      minZ -= 3;
      maxZ += 3;
    }

    const spanAlongX = maxX - minX >= maxZ - minZ;
    const uMin = spanAlongX ? minX : minZ;
    const uMax = spanAlongX ? maxX : maxZ;
    const vMin = spanAlongX ? minZ : minX;
    const vMax = spanAlongX ? maxZ : maxX;

    const uMid = 0.5 * (uMin + uMax);
    const base = Math.max(0, Math.floor(Math.min(yBase, yDeck)));
    const deck = Math.min(this.sy - 1, Math.floor(Math.max(yBase, yDeck)));
    const parapetTop = Math.min(this.sy - 1, deck + 3);
    const postTop = Math.min(this.sy - 1, deck + 4);

    const effRadius = Math.max(1.5, Math.min(archRadius, 0.44 * (uMax - uMin)));
    const yCrown = Math.max(base + 1, deck - 2);
    const yArchCenter = yCrown - effRadius;
    const innerRSq = effRadius * effRadius;
    const voussoirRSq = (effRadius + 1.75) * (effRadius + 1.75);

    const defaultStone = (x, y, z, part) => {
      const h = ((x * 73856093) ^ (y * 19349663) ^ (z * 83492791)) & 0xff;
      if (part === 'voussoir') return h > 128 ? 0x8d8880 : 0x7d7870;
      if (part === 'deck') return h > 150 ? 0x76726b : 0x69655e;
      if (part === 'parapet') return h > 120 ? 0x848078 : 0x736f68;
      return h > 128 ? 0x6e6a63 : 0x605c56;
    };
    const resolver = stoneFn !== undefined ? stoneFn : defaultStone;

    const clampedUMin = Math.max(0, uMin);
    const clampedUMax = Math.min((spanAlongX ? this.sx : this.sz) - 1, uMax);
    const clampedVMin = Math.max(0, vMin);
    const clampedVMax = Math.min((spanAlongX ? this.sz : this.sx) - 1, vMax);

    for (let u = clampedUMin; u <= clampedUMax; u++) {
      const du = u - uMid;
      const du2 = du * du;
      const isPostU = (u - uMin) % 6 === 0 || u === uMax;

      for (let v = clampedVMin; v <= clampedVMax; v++) {
        const isEdgeV = v === vMin || v === vMax;
        const x = spanAlongX ? u : v;
        const z = spanAlongX ? v : u;

        // Masonry piers, arch spandrels, and roadway deck
        for (let y = base; y <= deck; y++) {
          const dy = y - yArchCenter;
          const distSq = du2 + dy * dy;

          // Carve open arch waterway / passage underneath the semicircular vault
          const insideUpperVault = y >= yArchCenter && distSq < innerRSq;
          const insideLowerOpening = y < yArchCenter && Math.abs(du) < effRadius;
          if (insideUpperVault || insideLowerOpening) {
            continue;
          }

          let part = 'pier';
          if (y === deck) {
            part = 'deck';
          } else if (y >= yArchCenter - 1 && distSq <= voussoirRSq && Math.abs(du) <= effRadius + 1.8) {
            part = 'voussoir';
          }
          this._applyAt(x, y, z, resolver, undefined, part);
        }

        // Low crenellated stone parapets and pillar posts along outer edges of the bridge
        if (isEdgeV) {
          const topY = isPostU ? postTop : parapetTop;
          for (let y = deck + 1; y <= topY; y++) {
            // Subtle embrasure dips midway between posts
            if (!isPostU && y === parapetTop && ((u - uMin) % 3 === 1)) {
              continue;
            }
            this._applyAt(x, y, z, resolver, undefined, 'parapet');
          }
        }
      }
    }
    return this;
  }

  /**
   * Draws a 3D line or cylindrical capsule segment from (x0, y0, z0) to (x1, y1, z1) with radius r.
   */
  line(x0, y0, z0, x1, y1, z1, r = 0.5, colOrFn, matFlag) {
    const dx = x1 - x0;
    const dy = y1 - y0;
    const dz = z1 - z0;
    const segLenSq = dx * dx + dy * dy + dz * dz;

    if (r <= 0.65 || segLenSq < 1e-6) {
      const steps = Math.max(1, Math.ceil(Math.sqrt(segLenSq) * 2.5));
      for (let i = 0; i <= steps; i++) {
        const t = i / steps;
        const px = Math.round(x0 + dx * t);
        const py = Math.round(y0 + dy * t);
        const pz = Math.round(z0 + dz * t);
        if (this.inBounds(px, py, pz)) {
          this._applyAt(px, py, pz, colOrFn, matFlag);
        }
      }
      return this;
    }

    const rSq = r * r;
    const pad = Math.ceil(r);
    const minX = Math.max(0, Math.floor(Math.min(x0, x1) - pad));
    const maxX = Math.min(this.sx - 1, Math.ceil(Math.max(x0, x1) + pad));
    const minY = Math.max(0, Math.floor(Math.min(y0, y1) - pad));
    const maxY = Math.min(this.sy - 1, Math.ceil(Math.max(y0, y1) + pad));
    const minZ = Math.max(0, Math.floor(Math.min(z0, z1) - pad));
    const maxZ = Math.min(this.sz - 1, Math.ceil(Math.max(z0, z1) + pad));

    const invLenSq = 1 / segLenSq;
    for (let y = minY; y <= maxY; y++) {
      const vy = y - y0;
      for (let z = minZ; z <= maxZ; z++) {
        const vz = z - z0;
        for (let x = minX; x <= maxX; x++) {
          const vx = x - x0;
          let t = (vx * dx + vy * dy + vz * dz) * invLenSq;
          if (t < 0) t = 0;
          else if (t > 1) t = 1;
          const cx = vx - dx * t;
          const cy = vy - dy * t;
          const cz = vz - dz * t;
          if (cx * cx + cy * cy + cz * cz <= rSq) {
            this._applyAt(x, y, z, colOrFn, matFlag);
          }
        }
      }
    }
    return this;
  }
}

class DynamicMeshBuffers {
  constructor(initialQuads = 1024) {
    this.quadCount = 0;
    this.capacityQuads = Math.max(64, initialQuads);
    this.positions = new Float32Array(this.capacityQuads * 12);
    this.normals = new Float32Array(this.capacityQuads * 12);
    this.colors = new Float32Array(this.capacityQuads * 12);
    this.uvs = new Float32Array(this.capacityQuads * 8);
    this.metals = new Float32Array(this.capacityQuads * 4);
    this.cavities = new Float32Array(this.capacityQuads * 4);
    this.indices = new Uint32Array(this.capacityQuads * 6);
  }

  reset() {
    this.quadCount = 0;
  }

  _ensureCapacity(nextQuads) {
    if (nextQuads <= this.capacityQuads) return;
    let nextCap = this.capacityQuads * 2;
    while (nextCap < nextQuads) nextCap *= 2;

    const usedQuads = this.quadCount;
    const grow = (OldType, oldArr, perQuad) => {
      const next = new OldType(nextCap * perQuad);
      if (usedQuads > 0) {
        next.set(oldArr.subarray(0, usedQuads * perQuad));
      }
      return next;
    };

    this.positions = grow(Float32Array, this.positions, 12);
    this.normals = grow(Float32Array, this.normals, 12);
    this.colors = grow(Float32Array, this.colors, 12);
    this.uvs = grow(Float32Array, this.uvs, 8);
    this.metals = grow(Float32Array, this.metals, 4);
    this.cavities = grow(Float32Array, this.cavities, 4);
    this.indices = grow(Uint32Array, this.indices, 6);
    this.capacityQuads = nextCap;
  }

  pushQuad(p0, p1, p2, p3, nx, ny, nz, baseR, baseG, baseB, ao00, ao10, ao11, ao01, wWorld, hWorld, metalVal, isEmissive) {
    const q = this.quadCount;
    if (q + 1 > this.capacityQuads) {
      this._ensureCapacity(q + 1);
    }

    const vBase = q * 4;
    const pOff = q * 12;
    const uvOff = q * 8;
    const iOff = q * 6;

    const positions = this.positions;
    const normals = this.normals;
    const colors = this.colors;
    const uvs = this.uvs;
    const metals = this.metals;
    const cavities = this.cavities;
    const indices = this.indices;

    // 4 quad corner positions in 3D world space (c00, c10, c11, c01)
    positions[pOff] = p0[0];
    positions[pOff + 1] = p0[1];
    positions[pOff + 2] = p0[2];
    positions[pOff + 3] = p1[0];
    positions[pOff + 4] = p1[1];
    positions[pOff + 5] = p1[2];
    positions[pOff + 6] = p2[0];
    positions[pOff + 7] = p2[1];
    positions[pOff + 8] = p2[2];
    positions[pOff + 9] = p3[0];
    positions[pOff + 10] = p3[1];
    positions[pOff + 11] = p3[2];

    normals[pOff] = nx;
    normals[pOff + 1] = ny;
    normals[pOff + 2] = nz;
    normals[pOff + 3] = nx;
    normals[pOff + 4] = ny;
    normals[pOff + 5] = nz;
    normals[pOff + 6] = nx;
    normals[pOff + 7] = ny;
    normals[pOff + 8] = nz;
    normals[pOff + 9] = nx;
    normals[pOff + 10] = ny;
    normals[pOff + 11] = nz;

    metals[vBase] = metalVal;
    metals[vBase + 1] = metalVal;
    metals[vBase + 2] = metalVal;
    metals[vBase + 3] = metalVal;

    // Encode normalized cavity occlusion [0..1] (0 = open air, 1 = deep 3-neighbor corner).
    // Matches AO_CURVE [1.0 .. 0.30] linearly so WebGL unbound attributes (default 0.0 -> vAO = 1.0) remain seamless.
    if (isEmissive) {
      cavities[vBase] = 0.0;
      cavities[vBase + 1] = 0.0;
      cavities[vBase + 2] = 0.0;
      cavities[vBase + 3] = 0.0;
    } else {
      const invSpan = 1.0 / 0.70;
      const c0 = (1.0 - ao00) * invSpan;
      const c1 = (1.0 - ao10) * invSpan;
      const c2 = (1.0 - ao11) * invSpan;
      const c3 = (1.0 - ao01) * invSpan;
      cavities[vBase] = c0 <= 0.0 ? 0.0 : c0 >= 1.0 ? 1.0 : c0;
      cavities[vBase + 1] = c1 <= 0.0 ? 0.0 : c1 >= 1.0 ? 1.0 : c1;
      cavities[vBase + 2] = c2 <= 0.0 ? 0.0 : c2 >= 1.0 ? 1.0 : c2;
      cavities[vBase + 3] = c3 <= 0.0 ? 0.0 : c3 >= 1.0 ? 1.0 : c3;
    }

    const f00 = isEmissive ? 0.84 + 0.16 * ao00 : ao00;
    const f10 = isEmissive ? 0.84 + 0.16 * ao10 : ao10;
    const f11 = isEmissive ? 0.84 + 0.16 * ao11 : ao11;
    const f01 = isEmissive ? 0.84 + 0.16 * ao01 : ao01;

    colors[pOff] = baseR * f00;
    colors[pOff + 1] = baseG * f00;
    colors[pOff + 2] = baseB * f00;

    colors[pOff + 3] = baseR * f10;
    colors[pOff + 4] = baseG * f10;
    colors[pOff + 5] = baseB * f10;

    colors[pOff + 6] = baseR * f11;
    colors[pOff + 7] = baseG * f11;
    colors[pOff + 8] = baseB * f11;

    colors[pOff + 9] = baseR * f01;
    colors[pOff + 10] = baseG * f01;
    colors[pOff + 11] = baseB * f01;

    uvs[uvOff] = 0;
    uvs[uvOff + 1] = 0;
    uvs[uvOff + 2] = wWorld;
    uvs[uvOff + 3] = 0;
    uvs[uvOff + 4] = wWorld;
    uvs[uvOff + 5] = hWorld;
    uvs[uvOff + 6] = 0;
    uvs[uvOff + 7] = hWorld;

    // Flip quad triangulation diagonal when (ao00 + ao11 < ao10 + ao01) to eliminate AO anisotropy artifacts
    if (ao00 + ao11 < ao10 + ao01) {
      indices[iOff] = vBase;
      indices[iOff + 1] = vBase + 1;
      indices[iOff + 2] = vBase + 3;
      indices[iOff + 3] = vBase + 1;
      indices[iOff + 4] = vBase + 2;
      indices[iOff + 5] = vBase + 3;
    } else {
      indices[iOff] = vBase;
      indices[iOff + 1] = vBase + 1;
      indices[iOff + 2] = vBase + 2;
      indices[iOff + 3] = vBase;
      indices[iOff + 4] = vBase + 2;
      indices[iOff + 5] = vBase + 3;
    }

    this.quadCount = q + 1;
  }

  toBufferGeometry() {
    const geom = new THREE.BufferGeometry();
    const vCount = this.quadCount * 4;
    const iCount = this.quadCount * 6;

    // Slice exact-sized standalone ArrayBuffers for GPU upload so pooled scratch buffers are never retained
    geom.setAttribute('position', new THREE.BufferAttribute(this.positions.slice(0, vCount * 3), 3));
    geom.setAttribute('normal', new THREE.BufferAttribute(this.normals.slice(0, vCount * 3), 3));
    geom.setAttribute('color', new THREE.BufferAttribute(this.colors.slice(0, vCount * 3), 3));
    geom.setAttribute('uv', new THREE.BufferAttribute(this.uvs.slice(0, vCount * 2), 2));
    geom.setAttribute('aMetal', new THREE.BufferAttribute(this.metals.slice(0, vCount), 1));
    geom.setAttribute('aCavity', new THREE.BufferAttribute(this.cavities.slice(0, vCount), 1));

    if (vCount <= 65535) {
      const idx16 = new Uint16Array(iCount);
      const srcIdx = this.indices;
      for (let i = 0; i < iCount; i++) idx16[i] = srcIdx[i];
      geom.setIndex(new THREE.BufferAttribute(idx16, 1));
    } else {
      geom.setIndex(new THREE.BufferAttribute(this.indices.slice(0, iCount), 1));
    }

    geom.computeBoundingBox();
    geom.computeBoundingSphere();
    return geom;
  }
}

/**
 * Zero-GC Reusable TypedArray Scratch Buffer Pool for Greedy Voxel Meshing.
 * Eliminates temporary large TypedArray & vector allocations across hundreds of micro-voxel
 * actors, wildlife, roadside props, and 16m x 16m terrain chunks.
 */
class GreedyMesherScratchWorkspace {
  constructor(initialSliceCells = 4096, initialSolidQuads = 4096, initialEmissiveQuads = 512) {
    this.solidBuf = new DynamicMeshBuffers(initialSolidQuads);
    this.emissiveBuf = new DynamicMeshBuffers(initialEmissiveQuads);
    this.sliceCapacity = Math.max(256, initialSliceCells);
    this.maskKey = new Uint32Array(this.sliceCapacity);
    this.maskAO = new Uint8Array(this.sliceCapacity);
    this.maskRawRGB = new Uint32Array(this.sliceCapacity);

    this.dims = new Int32Array(3);
    this.pos = new Int32Array(3);
    this.air = new Int32Array(3);
    this.p0 = new Float64Array(3);
    this.p1 = new Float64Array(3);
    this.p2 = new Float64Array(3);
    this.p3 = new Float64Array(3);
  }

  prepare(requiredSliceCells) {
    this.solidBuf.reset();
    this.emissiveBuf.reset();
    if (requiredSliceCells > this.sliceCapacity) {
      let nextCap = this.sliceCapacity * 2;
      while (nextCap < requiredSliceCells) nextCap *= 2;
      this.maskKey = new Uint32Array(nextCap);
      this.maskAO = new Uint8Array(nextCap);
      this.maskRawRGB = new Uint32Array(nextCap);
      this.sliceCapacity = nextCap;
    } else {
      this.maskKey.fill(0, 0, requiredSliceCells);
    }
  }
}

const MAX_POOLED_WORKSPACES = 4;
const scratchWorkspacePool = [];
let scratchPoolHits = 0;
let scratchPoolAllocations = 0;
let _mesherMicroKernelWarmed = false;

function acquireScratchWorkspace(requiredSliceCells) {
  let ws;
  if (scratchWorkspacePool.length > 0) {
    ws = scratchWorkspacePool.pop();
    scratchPoolHits++;
  } else {
    ws = new GreedyMesherScratchWorkspace(Math.max(256, requiredSliceCells), 1024, 128);
    scratchPoolAllocations++;
  }
  ws.prepare(requiredSliceCells);
  return ws;
}

/**
 * Ultra-lightweight optional single-pass 4x4x4 micro-voxel mesher JIT warmup (< 1 ms).
 * Immediately disposes temporary BufferGeometries and never runs 64^3 chunk pre-baking.
 */
export function _microWarmMesherKernel() {
  if (_mesherMicroKernelWarmed) return false;
  _mesherMicroKernelWarmed = true;
  const vol = new MicroVoxelVolume(4, 4, 4);
  vol.box(1, 1, 1, 2, 2, 2, 0x8a7d6b, MAT_MATTE);
  const res = buildGreedyVoxelGeometry(vol, 0.25, { x: 0, y: 0, z: 0 });
  if (res.geometry) res.geometry.dispose();
  if (res.emissiveGeometry) res.emissiveGeometry.dispose();
  return true;
}

function releaseScratchWorkspace(ws) {
  if (!ws) return;
  ws.solidBuf.reset();
  ws.emissiveBuf.reset();
  if (scratchWorkspacePool.length < MAX_POOLED_WORKSPACES) {
    scratchWorkspacePool.push(ws);
  }
}

/**
 * Returns diagnostic metrics for the reusable greedy-mesher TypedArray scratch buffer pool.
 */
export function getVoxelMesherPoolStats() {
  let pooledBytes = 0;
  for (let i = 0; i < scratchWorkspacePool.length; i++) {
    const ws = scratchWorkspacePool[i];
    pooledBytes +=
      ws.maskKey.byteLength +
      ws.maskAO.byteLength +
      ws.maskRawRGB.byteLength +
      ws.solidBuf.positions.byteLength * 3 +
      ws.solidBuf.uvs.byteLength +
      ws.solidBuf.metals.byteLength * 2 +
      ws.solidBuf.indices.byteLength +
      ws.emissiveBuf.positions.byteLength * 3 +
      ws.emissiveBuf.uvs.byteLength +
      ws.emissiveBuf.metals.byteLength * 2 +
      ws.emissiveBuf.indices.byteLength;
  }
  return {
    availableWorkspaces: scratchWorkspacePool.length,
    poolHits: scratchPoolHits,
    totalAllocatedWorkspaces: scratchPoolAllocations,
    retainedScratchBytes: pooledBytes,
  };
}

function computeCornerAOIndex(s1, s2, c) {
  return s1 && s2 ? 3 : s1 + s2 + c;
}

/**
 * True 2D-Slice Greedy Mesher across all 6 face directions (+X, -X, +Y, -Y, +Z, -Z)
 * with Teardown-grade per-vertex 3D neighbor Ambient Occlusion, diagonal anisotropy flipping,
 * directional hemisphere face bounce, zero-GC pooled TypedArray scratch buffers, and
 * automatic separation of HDR emissive geometry.
 *
 * @param {MicroVoxelVolume} volume
 * @param {number} [voxelSize=0.25] World meters per micro-voxel (0.25m = 4 micro-voxels per meter)
 * @param {{x?: number, y?: number, z?: number}} [originOffset={x:0, y:0, z:0}] World-space offset applied to vertices
 * @returns {{
 *   geometry: THREE.BufferGeometry,
 *   emissiveGeometry: THREE.BufferGeometry | undefined,
 *   hasEmissive: boolean,
 *   stats: { solidQuads: number, emissiveQuads: number, rawExposedFaces: number, reductionRatio: number }
 * }}
 */
export function buildGreedyVoxelGeometry(volume, voxelSize = DEFAULT_VOXEL_SIZE, originOffset = { x: 0, y: 0, z: 0 }) {
  const sx = volume.sx | 0;
  const sy = volume.sy | 0;
  const sz = volume.sz | 0;
  const strideZ = volume.strideZ | 0;
  const strideY = volume.strideY | 0;
  const vData = volume.data;
  const useDirectData = vData instanceof Uint32Array && strideZ === sx && strideY === sx * sz;

  const offX = originOffset?.x ?? 0;
  const offY = originOffset?.y ?? 0;
  const offZ = originOffset?.z ?? 0;

  const maxSliceCells = Math.max(sx * sy, sy * sz, sx * sz);
  const ws = acquireScratchWorkspace(maxSliceCells);

  try {
    const solidBuf = ws.solidBuf;
    const emissiveBuf = ws.emissiveBuf;
    const maskKey = ws.maskKey;
    const maskAO = ws.maskAO;
    const maskRawRGB = ws.maskRawRGB;

    const dims = ws.dims;
    dims[0] = sx;
    dims[1] = sy;
    dims[2] = sz;

    const p0 = ws.p0;
    const p1 = ws.p1;
    const p2 = ws.p2;
    const p3 = ws.p3;
    const pos = ws.pos;
    const air = ws.air;

    let rawExposedFaces = 0;

    for (let f = 0; f < 6; f++) {
      const face = FACE_DEFS[f];
      const dAxis = face.dAxis;
      const uAxis = face.uAxis;
      const vAxis = face.vAxis;
      const step = face.step;
      const planeOffset = face.planeOffset;
      const normal = face.normal;
      const nx = normal[0];
      const ny = normal[1];
      const nz = normal[2];
      const bounce = FACE_DIRECTIONAL_BOUNCE[f];
      const bR = bounce[0];
      const bG = bounce[1];
      const bB = bounce[2];

      const dimD = dims[dAxis];
      const dimU = dims[uAxis];
      const dimV = dims[vAxis];
      const sliceSize = dimU * dimV;

      // Unit tangent step vectors in (x, y, z)
      const ux = uAxis === 0 ? 1 : 0;
      const uy = uAxis === 1 ? 1 : 0;
      const uz = uAxis === 2 ? 1 : 0;
      const vx = vAxis === 0 ? 1 : 0;
      const vy = vAxis === 1 ? 1 : 0;
      const vz = vAxis === 2 ? 1 : 0;

      for (let d = 0; d < dimD; d++) {
        let anyFaceInSlice = false;

        // 1. Populate 2D slice mask & 4-corner 3D Ambient Occlusion
        for (let v = 0; v < dimV; v++) {
          const rowOff = v * dimU;
          for (let u = 0; u < dimU; u++) {
            const cell = rowOff + u;
            pos[dAxis] = d;
            pos[uAxis] = u;
            pos[vAxis] = v;

            const px = pos[0];
            const py = pos[1];
            const pz = pos[2];

            const vox = useDirectData
              ? vData[px + strideZ * pz + strideY * py]
              : volume.get(px, py, pz);

            if (vox === 0) {
              maskKey[cell] = 0;
              continue;
            }

            air[0] = px;
            air[1] = py;
            air[2] = pz;
            air[dAxis] = d + step;

            const ax = air[0];
            const ay = air[1];
            const az = air[2];

            const airVox = useDirectData
              ? ax >= 0 && ax < sx && ay >= 0 && ay < sy && az >= 0 && az < sz
                ? vData[ax + strideZ * az + strideY * ay]
                : 0
              : volume.get(ax, ay, az);

            // Cull interior hidden faces
            if (airVox !== 0) {
              maskKey[cell] = 0;
              continue;
            }

            anyFaceInSlice = true;
            rawExposedFaces++;

            let nMinusU = 0;
            let nPlusU = 0;
            let nMinusV = 0;
            let nPlusV = 0;
            let c00 = 0;
            let c10 = 0;
            let c11 = 0;
            let c01 = 0;

            // Sample the 8 coplanar neighbor cells in the air slice around (ax, ay, az)
            if (useDirectData) {
              if (ax >= 0 && ax < sx && ay >= 0 && ay < sy && az >= 0 && az < sz) {
                let qx = ax - ux;
                let qy = ay - uy;
                let qz = az - uz;
                if (qx >= 0 && qx < sx && qy >= 0 && qy < sy && qz >= 0 && qz < sz) {
                  nMinusU = vData[qx + strideZ * qz + strideY * qy] !== 0 ? 1 : 0;
                }
                qx = ax + ux;
                qy = ay + uy;
                qz = az + uz;
                if (qx >= 0 && qx < sx && qy >= 0 && qy < sy && qz >= 0 && qz < sz) {
                  nPlusU = vData[qx + strideZ * qz + strideY * qy] !== 0 ? 1 : 0;
                }
                qx = ax - vx;
                qy = ay - vy;
                qz = az - vz;
                if (qx >= 0 && qx < sx && qy >= 0 && qy < sy && qz >= 0 && qz < sz) {
                  nMinusV = vData[qx + strideZ * qz + strideY * qy] !== 0 ? 1 : 0;
                }
                qx = ax + vx;
                qy = ay + vy;
                qz = az + vz;
                if (qx >= 0 && qx < sx && qy >= 0 && qy < sy && qz >= 0 && qz < sz) {
                  nPlusV = vData[qx + strideZ * qz + strideY * qy] !== 0 ? 1 : 0;
                }
                qx = ax - ux - vx;
                qy = ay - uy - vy;
                qz = az - uz - vz;
                if (qx >= 0 && qx < sx && qy >= 0 && qy < sy && qz >= 0 && qz < sz) {
                  c00 = vData[qx + strideZ * qz + strideY * qy] !== 0 ? 1 : 0;
                }
                qx = ax + ux - vx;
                qy = ay + uy - vy;
                qz = az + uz - vz;
                if (qx >= 0 && qx < sx && qy >= 0 && qy < sy && qz >= 0 && qz < sz) {
                  c10 = vData[qx + strideZ * qz + strideY * qy] !== 0 ? 1 : 0;
                }
                qx = ax + ux + vx;
                qy = ay + uy + vy;
                qz = az + uz + vz;
                if (qx >= 0 && qx < sx && qy >= 0 && qy < sy && qz >= 0 && qz < sz) {
                  c11 = vData[qx + strideZ * qz + strideY * qy] !== 0 ? 1 : 0;
                }
                qx = ax - ux + vx;
                qy = ay - uy + vy;
                qz = az - uz + vz;
                if (qx >= 0 && qx < sx && qy >= 0 && qy < sy && qz >= 0 && qz < sz) {
                  c01 = vData[qx + strideZ * qz + strideY * qy] !== 0 ? 1 : 0;
                }
              }
            } else {
              nMinusU = volume.get(ax - ux, ay - uy, az - uz) !== 0 ? 1 : 0;
              nPlusU = volume.get(ax + ux, ay + uy, az + uz) !== 0 ? 1 : 0;
              nMinusV = volume.get(ax - vx, ay - vy, az - vz) !== 0 ? 1 : 0;
              nPlusV = volume.get(ax + vx, ay + vy, az + vz) !== 0 ? 1 : 0;
              c00 = volume.get(ax - ux - vx, ay - uy - vy, az - uz - vz) !== 0 ? 1 : 0;
              c10 = volume.get(ax + ux - vx, ay + uy - vy, az + uz - vz) !== 0 ? 1 : 0;
              c11 = volume.get(ax + ux + vx, ay + uy + vy, az + uz + vz) !== 0 ? 1 : 0;
              c01 = volume.get(ax - ux + vx, ay - uy + vy, az - uz + vz) !== 0 ? 1 : 0;
            }

            const ao00Idx = computeCornerAOIndex(nMinusU, nMinusV, c00);
            const ao10Idx = computeCornerAOIndex(nPlusU, nMinusV, c10);
            const ao11Idx = computeCornerAOIndex(nPlusU, nPlusV, c11);
            const ao01Idx = computeCornerAOIndex(nMinusU, nPlusV, c01);

            const matFlag = (vox >>> 24) & 0x03;
            const r8 = (vox >>> 16) & 0xff;
            const g8 = (vox >>> 8) & 0xff;
            const b8 = vox & 0xff;

            // Quantize RGB to 6 bits/channel (4/255 step) for greedy merge comparison while keeping crisp palette edges
            maskKey[cell] =
              (0x40000000 |
                (matFlag << 24) |
                ((r8 & 0xfc) << 16) |
                ((g8 & 0xfc) << 8) |
                (b8 & 0xfc)) >>>
              0;
            maskAO[cell] = ao00Idx | (ao10Idx << 2) | (ao11Idx << 4) | (ao01Idx << 6);
            maskRawRGB[cell] = vox;
          }
        }

        if (!anyFaceInSlice) continue;

        // 2. Greedy 2D rectangle expansion over (u, v)
        const planeCoord = d + planeOffset;

        for (let v = 0; v < dimV; v++) {
          for (let u = 0; u < dimU; ) {
            const cell = v * dimU + u;
            const key = maskKey[cell];
            if (key === 0) {
              u++;
              continue;
            }

            const aoPacked = maskAO[cell];
            const rawVox = maskRawRGB[cell];

            // Expand width along +U while color/material key and 4-corner AO match identically
            let w = 1;
            while (
              u + w < dimU &&
              maskKey[cell + w] === key &&
              maskAO[cell + w] === aoPacked
            ) {
              w++;
            }

            // Expand height along +V
            let h = 1;
            outerHeight: while (v + h < dimV) {
              const nextRow = (v + h) * dimU + u;
              for (let ku = 0; ku < w; ku++) {
                if (maskKey[nextRow + ku] !== key || maskAO[nextRow + ku] !== aoPacked) {
                  break outerHeight;
                }
              }
              h++;
            }

            // Clear consumed cells in mask
            for (let dh = 0; dh < h; dh++) {
              const rOff = (v + dh) * dimU + u;
              for (let dw = 0; dw < w; dw++) {
                maskKey[rOff + dw] = 0;
              }
            }

            // Emit merged world-space quad (c00, c10, c11, c01)
            p0[dAxis] = planeCoord;
            p0[uAxis] = u;
            p0[vAxis] = v;

            p1[dAxis] = planeCoord;
            p1[uAxis] = u + w;
            p1[vAxis] = v;

            p2[dAxis] = planeCoord;
            p2[uAxis] = u + w;
            p2[vAxis] = v + h;

            p3[dAxis] = planeCoord;
            p3[uAxis] = u;
            p3[vAxis] = v + h;

            p0[0] = p0[0] * voxelSize + offX;
            p0[1] = p0[1] * voxelSize + offY;
            p0[2] = p0[2] * voxelSize + offZ;

            p1[0] = p1[0] * voxelSize + offX;
            p1[1] = p1[1] * voxelSize + offY;
            p1[2] = p1[2] * voxelSize + offZ;

            p2[0] = p2[0] * voxelSize + offX;
            p2[1] = p2[1] * voxelSize + offY;
            p2[2] = p2[2] * voxelSize + offZ;

            p3[0] = p3[0] * voxelSize + offX;
            p3[1] = p3[1] * voxelSize + offY;
            p3[2] = p3[2] * voxelSize + offZ;

            const matFlag = (rawVox >>> 24) & 0x03;
            const rLin = SRGB_TO_LINEAR_LUT[(rawVox >>> 16) & 0xff];
            const gLin = SRGB_TO_LINEAR_LUT[(rawVox >>> 8) & 0xff];
            const bLin = SRGB_TO_LINEAR_LUT[rawVox & 0xff];

            const ao00 = AO_CURVE[aoPacked & 0x03];
            const ao10 = AO_CURVE[(aoPacked >>> 2) & 0x03];
            const ao11 = AO_CURVE[(aoPacked >>> 4) & 0x03];
            const ao01 = AO_CURVE[(aoPacked >>> 6) & 0x03];

            const wWorld = w * voxelSize;
            const hWorld = h * voxelSize;

            if (matFlag === MAT_EMISSIVE) {
              emissiveBuf.pushQuad(
                p0,
                p1,
                p2,
                p3,
                nx,
                ny,
                nz,
                rLin * 1.25,
                gLin * 1.22,
                bLin * 1.15,
                ao00,
                ao10,
                ao11,
                ao01,
                wWorld,
                hWorld,
                0.0,
                true
              );
            } else {
              const metalVal = matFlag === MAT_METAL ? 1.0 : 0.0;
              solidBuf.pushQuad(
                p0,
                p1,
                p2,
                p3,
                nx,
                ny,
                nz,
                rLin * bR,
                gLin * bG,
                bLin * bB,
                ao00,
                ao10,
                ao11,
                ao01,
                wWorld,
                hWorld,
                metalVal,
                false
              );
            }

            u += w;
          }
        }

        // Fast TypedArray memset reset for slice mask
        maskKey.fill(0, 0, sliceSize);
      }
    }

    const solidQuads = solidBuf.quadCount;
    const emissiveQuads = emissiveBuf.quadCount;
    const geometry = solidBuf.toBufferGeometry();
    const hasEmissive = emissiveQuads > 0;
    const emissiveGeometry = hasEmissive ? emissiveBuf.toBufferGeometry() : undefined;
    if (emissiveGeometry) bakeLampAnchors(emissiveGeometry);
    const totalMergedQuads = solidQuads + emissiveQuads;

    return {
      geometry,
      emissiveGeometry,
      hasEmissive,
      stats: {
        solidQuads,
        emissiveQuads,
        rawExposedFaces,
        reductionRatio: rawExposedFaces > 0 ? 1 - totalMergedQuads / rawExposedFaces : 0,
      },
    };
  } finally {
    releaseScratchWorkspace(ws);
  }
}

/**
 * V14 Physical Chiaroscuro Backlight Shadow, Deep Cavity AO & Procedural 3D Triplanar Micro-Texture PBR Material:
 * 1. Eliminates flat ambient washout on dark/shaded sides:
 *    - Enforces `pow(clamp(vAO, 0.0, 1.0), 1.85)` contact cavity AO down to `0.18 ~ 0.24` inside wall corners,
 *      eave soffits, stair riser roots, and mortar joints so ambient light never bleaches dark crevices.
 *    - Downward-facing undersides (`vWorldNormal.y < -0.1`, roof eaves, overhanging bridges, canopy bottoms)
 *      automatically apply `0.38 ~ 0.48` deep overhang shade attenuation.
 *    - Backlit & side-shaded faces (`dot(N, sunDir) <= 0.0`) and shadowmap-occluded regions suppress flat fill
 *      and shift naturally into cool cerulean sky-bounce shadow (`vec3(0.74, 0.82, 0.96)`), while sunlit faces
 *      retain warm golden sunlight diffuse and crisp edge-bevel catchlights.
 * 2. Procedural 3D World-Space Triplanar Micro-Surface Grain & PBR Roughness/Metalness Differentiation:
 *    - Stone / Curtain Walls / Plaza Flagstones: staggered ashlar & paver blocks with recessed mortar grooves,
 *      granite/sandstone mineral speckle, micro-normal relief, dynamic `roughness` in `0.74 ~ 0.88`.
 *    - Timber / Beams / Wood Shingles: directional wood-fiber grain, growth-ring streaks, plank/shingle joints,
 *      `roughness` in `0.62 ~ 0.75` with warm oiled-wood edge sheen.
 *    - Metals / Wrought Iron / Bronze / Glazed Roof Tiles: brushed metal & barrel-ribbed ceramic glazed tiles
 *      with low `roughness` (`0.28 ~ 0.46`), elevated `metalness` / Schlick Fresnel cold & golden sun highlights.
 *    - Meadow Grass / Soil / Tree Canopy Foliage: soft velvety scatter (`roughness 0.88 ~ 0.96`) + canopy-edge
 *      transmitted warm-green subsurface wrap glow (`Subsurface Wrap`).
 * 3. Live `userData.shader.uniforms` binding for real-time renderer & UI Settings control via
 *    `setVoxelLightingAndMaterialParams` and `getVoxelLightingAndMaterialParams`.
 */
export function createVoxelPBRMaterial(overrides = {}) {
  const material = new THREE.MeshStandardMaterial({
    vertexColors: true,
    roughness: 0.80,
    metalness: 0.05,
    flatShading: false,
    ...overrides,
  });

  material.userData = material.userData || {};
  material.userData.seasonUniforms = GLOBAL_SEASON_SHADER_UNIFORMS;
  material.userData.lightingUniforms = GLOBAL_VOXEL_LIGHTING_UNIFORMS;

  registeredVoxelPBRMaterials.add(material);
  material.addEventListener('dispose', () => {
    registeredVoxelPBRMaterials.delete(material);
  });

  const fires = bindLanternReceiver(material);
  material.customProgramCacheKey = () => 'cinder-voxel-pbr-lantern-1';
  material.onBeforeCompile = (shader) => {
    shader.uniforms.uSeasonId = GLOBAL_SEASON_SHADER_UNIFORMS.uSeasonId;
    shader.uniforms.uSeasonWeights = GLOBAL_SEASON_SHADER_UNIFORMS.uSeasonWeights;
    shader.uniforms.uSnowAccumulation = GLOBAL_SEASON_SHADER_UNIFORMS.uSnowAccumulation;
    shader.uniforms.uWetnessGloss = GLOBAL_SEASON_SHADER_UNIFORMS.uWetnessGloss;
    shader.uniforms.uSurfaceWetness = GLOBAL_SEASON_SHADER_UNIFORMS.uSurfaceWetness;
    shader.uniforms.uFrostRimIntensity = GLOBAL_SEASON_SHADER_UNIFORMS.uFrostRimIntensity;
    shader.uniforms.uLightningFlash = GLOBAL_SEASON_SHADER_UNIFORMS.uLightningFlash;
    shader.uniforms.uSakuraBloomRatio = GLOBAL_SEASON_SHADER_UNIFORMS.uSakuraBloomRatio;
    shader.uniforms.uManaSporeRim = GLOBAL_SEASON_SHADER_UNIFORMS.uManaSporeRim;
    shader.uniforms.uEclipseTint = GLOBAL_SEASON_SHADER_UNIFORMS.uEclipseTint;
    shader.uniforms.uManaSporeColor = GLOBAL_SEASON_SHADER_UNIFORMS.uManaSporeColor;
    shader.uniforms.uEclipseCrimsonColor = GLOBAL_SEASON_SHADER_UNIFORMS.uEclipseCrimsonColor;
    shader.uniforms.uSubterraneanWarmHearthBoost =
      GLOBAL_SEASON_SHADER_UNIFORMS.uSubterraneanWarmHearthBoost;
    shader.uniforms.uSubterraneanBiolumRim =
      GLOBAL_SEASON_SHADER_UNIFORMS.uSubterraneanBiolumRim;
    shader.uniforms.uSubterraneanBiolumColor =
      GLOBAL_SEASON_SHADER_UNIFORMS.uSubterraneanBiolumColor;
    shader.uniforms.uSubterraneanHearthColor =
      GLOBAL_SEASON_SHADER_UNIFORMS.uSubterraneanHearthColor;
    shader.uniforms.uSeasonTime = GLOBAL_SEASON_SHADER_UNIFORMS.uTime;

    shader.uniforms.uShadowContrast = GLOBAL_VOXEL_LIGHTING_UNIFORMS.uShadowContrast;
    shader.uniforms.uMicroTextureStrength = GLOBAL_VOXEL_LIGHTING_UNIFORMS.uMicroTextureStrength;
    shader.uniforms.uAmbientShadowFloor = GLOBAL_VOXEL_LIGHTING_UNIFORMS.uAmbientShadowFloor;
    shader.uniforms.uSunDirection = GLOBAL_VOXEL_LIGHTING_UNIFORMS.uSunDirection;
    shader.uniforms.uHasCustomSunDir = GLOBAL_VOXEL_LIGHTING_UNIFORMS.uHasCustomSunDir;
    shader.uniforms.uHostileSurfaceGloom = GLOBAL_VOXEL_LIGHTING_UNIFORMS.uHostileSurfaceGloom;
    shader.uniforms.uSkyBounceColor = GLOBAL_VOXEL_LIGHTING_UNIFORMS.uSkyBounceColor;
    shader.uniforms.uGroundBounceColor = GLOBAL_VOXEL_LIGHTING_UNIFORMS.uGroundBounceColor;
    shader.uniforms.uHemiWrapStrength = GLOBAL_VOXEL_LIGHTING_UNIFORMS.uHemiWrapStrength;
    shader.uniforms.uHorizonBounceStrength = GLOBAL_VOXEL_LIGHTING_UNIFORMS.uHorizonBounceStrength;
    shader.uniforms.uGroundBounceStrength = GLOBAL_VOXEL_LIGHTING_UNIFORMS.uGroundBounceStrength;
    shader.uniforms.uShadowedAlbedoFloor = GLOBAL_VOXEL_LIGHTING_UNIFORMS.uShadowedAlbedoFloor;
    shader.uniforms.uHeightFogColor = GLOBAL_VOXEL_LIGHTING_UNIFORMS.uHeightFogColor;
    shader.uniforms.uHeightFogParams = GLOBAL_VOXEL_LIGHTING_UNIFORMS.uHeightFogParams;

    material.userData.shader = shader;

    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        `#include <common>
attribute float aMetal;
attribute float aCavity;
varying float vVoxelMetal;
varying float vMatKind;
varying float vAO;
varying vec3 vWorldPos;
varying vec3 vWorldNormal;
varying vec3 vLocalPos;
varying vec3 vLocalNormal;`
      )
      .replace(
        '#include <project_vertex>',
        `#include <project_vertex>
vec4 mvxWorld = vec4( transformed, 1.0 );
vec3 mvxNorm = objectNormal;
#ifdef USE_INSTANCING
  mvxWorld = instanceMatrix * mvxWorld;
  mvxNorm = mat3( instanceMatrix ) * mvxNorm;
#endif
vWorldPos = ( modelMatrix * mvxWorld ).xyz;
vWorldNormal = normalize( mat3( modelMatrix ) * mvxNorm );
vLocalPos = transformed;
vLocalNormal = normalize( objectNormal );
vVoxelMetal = aMetal;
vMatKind = aMetal;
vAO = clamp( 1.0 - aCavity, 0.0, 1.0 );`
      );

    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
uniform float uSeasonId;
uniform vec4 uSeasonWeights;
uniform float uSnowAccumulation;
uniform float uWetnessGloss;
uniform float uSurfaceWetness;
uniform float uFrostRimIntensity;
uniform float uLightningFlash;
uniform float uSakuraBloomRatio;
uniform float uManaSporeRim;
uniform float uEclipseTint;
uniform vec3 uManaSporeColor;
uniform vec3 uEclipseCrimsonColor;
uniform float uSubterraneanWarmHearthBoost;
uniform float uSubterraneanBiolumRim;
uniform vec3 uSubterraneanBiolumColor;
uniform vec3 uSubterraneanHearthColor;
uniform float uSeasonTime;

uniform float uShadowContrast;
uniform float uMicroTextureStrength;
uniform float uAmbientShadowFloor;
uniform vec3 uSunDirection;
uniform float uHasCustomSunDir;
uniform float uHostileSurfaceGloom;
uniform vec3 uSkyBounceColor;
uniform vec3 uGroundBounceColor;
uniform float uHemiWrapStrength;
uniform float uHorizonBounceStrength;
uniform float uGroundBounceStrength;
uniform float uShadowedAlbedoFloor;
uniform vec3 uHeightFogColor;
uniform vec4 uHeightFogParams;

varying float vVoxelMetal;
varying float vMatKind;
varying float vAO;
varying vec3 vWorldPos;
varying vec3 vWorldNormal;
varying vec3 vLocalPos;
varying vec3 vLocalNormal;

float mvxHash21( vec2 p ) {
  vec3 p3 = fract( vec3( p.xyx ) * vec3( 0.1031, 0.1030, 0.0973 ) );
  p3 += dot( p3, p3.yzx + 33.33 );
  return fract( ( p3.x + p3.y ) * p3.z );
}

float mvxHash31( vec3 p3 ) {
  p3 = fract( p3 * vec3( 0.1031, 0.1030, 0.0973 ) );
  p3 += dot( p3, p3.yxz + 33.33 );
  return fract( ( p3.x + p3.y ) * p3.z );
}

float mvxNoise2( vec2 p ) {
  vec2 i = floor( p );
  vec2 f = fract( p );
  f = f * f * ( 3.0 - 2.0 * f );
  float a = mvxHash21( i );
  float b = mvxHash21( i + vec2( 1.0, 0.0 ) );
  float c = mvxHash21( i + vec2( 0.0, 1.0 ) );
  float d = mvxHash21( i + vec2( 1.0, 1.0 ) );
  return mix( mix( a, b, f.x ), mix( c, d, f.x ), f.y );
}

float mvxNoise3( vec3 p ) {
  vec3 i = floor( p );
  vec3 f = fract( p );
  f = f * f * ( 3.0 - 2.0 * f );
  float n000 = mvxHash31( i );
  float n100 = mvxHash31( i + vec3( 1.0, 0.0, 0.0 ) );
  float n010 = mvxHash31( i + vec3( 0.0, 1.0, 0.0 ) );
  float n110 = mvxHash31( i + vec3( 1.0, 1.0, 0.0 ) );
  float n001 = mvxHash31( i + vec3( 0.0, 0.0, 1.0 ) );
  float n101 = mvxHash31( i + vec3( 1.0, 0.0, 1.0 ) );
  float n011 = mvxHash31( i + vec3( 0.0, 1.0, 1.0 ) );
  float n111 = mvxHash31( i + vec3( 1.0, 1.0, 1.0 ) );
  vec4 nz = mix(
    vec4( n000, n100, n010, n110 ),
    vec4( n001, n101, n011, n111 ),
    f.z
  );
  vec2 ny = mix( nz.xy, nz.zw, f.y );
  return mix( ny.x, ny.y, f.x );
}

// 2D Hexagonal Columnar Basalt Grid Helper:
// Returns vec2(edgeDistInHexUnits [0..0.5], perColumnHash [0..1])
vec2 mvxHexGridDist( vec2 p ) {
  const vec2 s = vec2( 1.0, 1.7320508 );
  vec4 hC = floor( vec4( p, p - vec2( 0.5, 1.0 ) ) / s.xyxy ) + 0.5;
  vec4 h = vec4( p - hC.xy * s, p - ( hC.zw + 0.5 ) * s );
  vec4 chosen = ( dot( h.xy, h.xy ) < dot( h.zw, h.zw ) )
    ? vec4( h.xy, hC.xy )
    : vec4( h.zw, hC.zw + 0.5 );
  vec2 a = abs( chosen.xy );
  float hexCenterDist = max( dot( a, s * 0.5 ), a.x );
  float edgeDist = max( 0.5 - hexCenterDist, 0.0 );
  return vec2( edgeDist, mvxHash21( chosen.zw ) );
}

// V17 Zero-Texture True 3-Plane Tri-Planar Micro-Grain Sampler (eliminates 45-deg bevel UV stretching)
float mvxTriplanarNoise2( vec3 pos, vec3 triW, vec2 freq ) {
  float nX = mvxNoise2( pos.zy * freq );
  float nY = mvxNoise2( pos.xz * freq );
  float nZ = mvxNoise2( pos.xy * freq );
  return nX * triW.x + nY * triW.y + nZ * triW.z;
}`
      )
      .replace(
        '#include <color_fragment>',
        `#include <color_fragment>
float mvxRawAO = clamp( vAO, 0.0, 1.0 );
// Unbake linear vertex AO factor [0.30..1.0] when aCavity > 0 (exact 1.0 identity when aCavity == 0)
// so material hue classification is pure and final outgoing light obeys the power-1.85 cavity AO curve.
float mvxVertexBakedAO = mix( 0.30, 1.0, mvxRawAO );
diffuseColor.rgb /= max( mvxVertexBakedAO, 0.22 );

float mvxMetal = clamp( vMatKind, 0.0, 1.0 );
float mvxMatte = 1.0 - mvxMetal;
float mvxTargetRough = 0.82;
float mvxTargetMetal = mix( 0.04, 0.86, mvxMetal );
float mvxReliefH = 0.0;
float mvxSnowMask = 0.0;
float mvxWetEff = 0.0;
float mvxWetRippleSpec = 0.0;
float mvxPuddleMask = 0.0;
float mvxSubsurfaceMask = 0.0;
float mvxSlopeSpecMask = 0.0;
float mvxGlazeFresnelMask = 0.0;
float mvxWoodSheenMask = 0.0;
float mvxSurfaceCrevice = 0.0;
float mvxArchCreviceWeight = 0.78;
float mvxFoliageWeight = 0.0;
float mvxNaturalSurfaceWeight = 0.0;

vec3 mvxWN = normalize( vWorldNormal );

// Multi-Band Procedural Mipmap LOD (keeps stone plaza masonry & roof tiles crisp across Royal Capital views):
float mvxTexStr = clamp( uMicroTextureStrength, 0.0, 2.5 );
float mvxCamDist = distance( cameraPosition, vWorldPos );
float mvxMacroLod = ( 1.0 - smoothstep( 68.0, 125.0, mvxCamDist ) ) * mvxTexStr;
float mvxMidLod = ( 1.0 - smoothstep( 32.0, 72.0, mvxCamDist ) ) * mvxTexStr;
float mvxDistLod = ( 1.0 - smoothstep( 18.0, 44.0, mvxCamDist ) ) * mvxTexStr;
float mvxVoxelKerf = 0.0;

// Lock static world terrain, walls, plazas & buildings to vWorldPos (seamless Triplanar 3D world projection),
// while locking rotating props/characters (waterwheels, articulated limbs) to local space.
float mvxAxisAlign = smoothstep( 0.90, 0.992, max( abs( mvxWN.x ), max( abs( mvxWN.y ), abs( mvxWN.z ) ) ) );
vec3 mvxPos = mix( vLocalPos, vWorldPos, mvxAxisAlign );
vec3 mvxN = normalize( mix( vLocalNormal, mvxWN, mvxAxisAlign ) );
vec3 mvxAbsN = abs( mvxN );

// Seamless 3D Triplanar Blend Weights & Orthogonal World Planes (zero UV stretching on any face or slope)
vec3 mvxTriW = pow( max( mvxAbsN, vec3( 0.0001 ) ), vec3( 4.0 ) );
mvxTriW /= max( mvxTriW.x + mvxTriW.y + mvxTriW.z, 0.0001 );
vec2 mvxPlaneM = mvxPos.zy * mvxTriW.x + mvxPos.xz * mvxTriW.y + mvxPos.xy * mvxTriW.z;
float mvxFootprintM = clamp( max( length( dFdx( mvxPlaneM ) ), length( dFdy( mvxPlaneM ) ) ), 0.0005, 0.35 );
float mvxMacroFade = ( 1.0 - smoothstep( 0.11, 0.28, mvxFootprintM ) ) * clamp( mvxMacroLod, 0.0, 1.6 );
float mvxMidFade = ( 1.0 - smoothstep( 0.045, 0.125, mvxFootprintM ) ) * clamp( mvxMidLod, 0.0, 1.6 );
float mvxMicroFade = ( 1.0 - smoothstep( 0.020, 0.068, mvxFootprintM ) ) * clamp( mvxDistLod, 0.0, 1.6 );

// =========================================================================
// V14-1. ZERO-REMESH FOUR-SEASON ADAPTIVE VEGETATION COLORATION
// =========================================================================
vec3 mvxBaseSrgb = pow( max( diffuseColor.rgb, vec3( 0.0001 ) ), vec3( 0.4545 ) );
float mvxBaseMaxC = max( mvxBaseSrgb.r, max( mvxBaseSrgb.g, mvxBaseSrgb.b ) );
float mvxBaseMinC = min( mvxBaseSrgb.r, min( mvxBaseSrgb.g, mvxBaseSrgb.b ) );
float mvxBaseSat = ( mvxBaseMaxC - mvxBaseMinC ) / max( mvxBaseMaxC, 0.001 );

float mvxSeasonSum = max( uSeasonWeights.x + uSeasonWeights.y + uSeasonWeights.z + uSeasonWeights.w, 0.0001 );
vec4 mvxSW = uSeasonWeights / mvxSeasonSum; // x: Spring, y: Summer, z: Autumn, w: Winter

// Separate Elven Emerald-Jade Glazed Roof Tiles (high cyan-blue vs low red) from Chlorophyll Green Foliage
float mvxEmeraldCeramicPre = smoothstep( 1.95, 2.75, mvxBaseSrgb.b / max( mvxBaseSrgb.r, 0.004 ) )
  * step( mvxBaseSrgb.r * 1.45, mvxBaseSrgb.g )
  * smoothstep( 0.56, 0.72, mvxBaseSat )
  * mvxMatte;

// Detect Green Foliage (Meadow Turf / Moss / Ferns / Conifer Pine / Elder Canopy)
float mvxGreenVeg = step( mvxBaseSrgb.r * 1.04, mvxBaseSrgb.g )
  * step( mvxBaseSrgb.b * 1.14, mvxBaseSrgb.g )
  * ( 1.0 - mvxEmeraldCeramicPre )
  * mvxMatte;
float mvxEvergreenPine = mvxGreenVeg * ( 1.0 - smoothstep( 0.50, 0.62, mvxBaseSrgb.r / max( mvxBaseSrgb.g, 0.001 ) ) );
float mvxGreenBroadOrTurf = mvxGreenVeg * ( 1.0 - mvxEvergreenPine );
float mvxElevatedGreenCrown = mvxGreenBroadOrTurf
  * smoothstep( 4.2, 6.4, vWorldPos.y )
  * smoothstep( 0.35, 0.52, mvxBaseSat );
float mvxMeadowTurf = mvxGreenBroadOrTurf * ( 1.0 - mvxElevatedGreenCrown );

// Detect Golden-Amber / Crimson-Maple Broadleaf Tree Canopies
float mvxAutumnOakCanopy = smoothstep( 0.78, 0.86, mvxBaseSat )
  * smoothstep( 1.02, 1.12, mvxBaseSrgb.r / max( mvxBaseSrgb.g, 0.001 ) )
  * smoothstep( 2.48, 2.88, mvxBaseSrgb.g / max( mvxBaseSrgb.b, 0.003 ) )
  * smoothstep( 0.18, 0.28, mvxBaseMaxC )
  * ( 1.0 - smoothstep( 0.88, 0.96, mvxBaseSrgb.r ) )
  * ( 1.0 - mvxGreenVeg )
  * mvxMatte;

float mvxBroadleafCanopy = clamp( max( mvxAutumnOakCanopy, mvxElevatedGreenCrown ), 0.0, 1.0 );

if ( mvxBroadleafCanopy > 0.005 ) {
  float treeCrownHash = mvxNoise3( vWorldPos * 0.14 + vec3( 4.1, 1.7, 6.3 ) );
  float boughPuff = mvxNoise3( vWorldPos * 1.65 );
  float canopyTier = clamp( ( mvxBaseMaxC - 0.18 ) / 0.68, 0.0, 1.0 );
  float aoShadeScale = clamp( mvxBaseMaxC / max( mix( 0.32, 0.86, canopyTier ), 0.08 ), 0.36, 1.16 );

  float sakuraMask = smoothstep(
    1.0 - uSakuraBloomRatio - 0.12,
    1.0 - uSakuraBloomRatio + 0.12,
    treeCrownHash + ( boughPuff - 0.5 ) * 0.24
  );
  vec3 springSproutSrgb = mix(
    vec3( 0.24, 0.52, 0.18 ),
    vec3( 0.54, 0.82, 0.32 ),
    clamp( canopyTier * 0.82 + boughPuff * 0.22, 0.0, 1.0 )
  );
  vec3 springSakuraSrgb = mix(
    vec3( 0.78, 0.45, 0.57 ),
    vec3( 0.95, 0.84, 0.89 ),
    clamp( canopyTier * 0.78 + boughPuff * 0.28, 0.0, 1.0 )
  );
  vec3 springCanopySrgb = mix( springSproutSrgb, springSakuraSrgb, sakuraMask );

  vec3 summerCanopySrgb = mix(
    vec3( 0.14, 0.36, 0.16 ),
    vec3( 0.32, 0.61, 0.23 ),
    clamp( canopyTier * 0.84 + boughPuff * 0.18, 0.0, 1.0 )
  );

  vec3 autumnMapleSrgb = mix(
    vec3( 0.62, 0.19, 0.09 ),
    vec3( 0.90, 0.66, 0.09 ),
    clamp( canopyTier * 0.76 + treeCrownHash * 0.28, 0.0, 1.0 )
  );
  vec3 autumnCanopySrgb = mix( autumnMapleSrgb, mvxBaseSrgb, mvxAutumnOakCanopy * 0.82 );

  vec3 winterCanopySrgb = mix(
    vec3( 0.18, 0.29, 0.28 ),
    vec3( 0.42, 0.54, 0.55 ),
    clamp( canopyTier * 0.76 + boughPuff * 0.24, 0.0, 1.0 )
  );

  vec3 blendedCanopySrgb = (
    springCanopySrgb * mvxSW.x +
    summerCanopySrgb * mvxSW.y +
    autumnCanopySrgb * mvxSW.z +
    winterCanopySrgb * mvxSW.w
  ) * mix( aoShadeScale, 1.0, 0.28 );

  vec3 blendedCanopyLin = pow( max( blendedCanopySrgb, vec3( 0.001 ) ), vec3( 2.2 ) );
  diffuseColor.rgb = mix( diffuseColor.rgb, blendedCanopyLin, mvxBroadleafCanopy );
}

if ( mvxMeadowTurf > 0.005 ) {
  vec3 turfSpring = diffuseColor.rgb * vec3( 0.78, 1.22, 0.76 );
  vec3 turfSummer = diffuseColor.rgb * vec3( 0.70, 1.12, 0.66 );
  vec3 turfAutumn = diffuseColor.rgb;
  float turfLuma = dot( diffuseColor.rgb, vec3( 0.2126, 0.7152, 0.0722 ) );
  vec3 turfWinter = mix( diffuseColor.rgb * vec3( 0.68, 0.86, 0.96 ), vec3( turfLuma ) * vec3( 0.74, 0.86, 0.92 ), 0.48 );

  if ( mvxSW.x > 0.15 && mvxDistLod > 0.1 && mvxWN.y > 0.65 ) {
    float fallenPetal = step( 0.968, mvxHash31( floor( mvxPos / 0.065 ) ) ) * clamp( mvxDistLod, 0.0, 1.0 );
    turfSpring = mix( turfSpring, vec3( 0.82, 0.52, 0.64 ), fallenPetal * 0.72 );
  }

  vec3 seasonalTurf = turfSpring * mvxSW.x + turfSummer * mvxSW.y + turfAutumn * mvxSW.z + turfWinter * mvxSW.w;
  diffuseColor.rgb = mix( diffuseColor.rgb, seasonalTurf, mvxMeadowTurf );
}

if ( mvxEvergreenPine > 0.005 ) {
  vec3 pineTint =
    vec3( 0.90, 1.14, 0.88 ) * mvxSW.x +
    vec3( 0.85, 1.05, 0.85 ) * mvxSW.y +
    vec3( 1.00, 1.00, 1.00 ) * mvxSW.z +
    vec3( 0.80, 0.96, 1.16 ) * mvxSW.w;
  vec3 pineCol = diffuseColor.rgb * pineTint + vec3( 0.032, 0.048, 0.065 ) * ( mvxSW.w * uFrostRimIntensity * clamp( mvxWN.y * 0.5 + 0.5, 0.0, 1.0 ) );
  diffuseColor.rgb = mix( diffuseColor.rgb, pineCol, mvxEvergreenPine );
}

// =========================================================================
// V14-2. PROCEDURAL 3D TRIPLANAR PBR MICRO-GRAIN & ROUGHNESS/METALNESS SPLIT
// =========================================================================
{
  vec3 mvxSrgb = pow( max( diffuseColor.rgb, vec3( 0.0001 ) ), vec3( 0.4545 ) );
  float mvxMaxC = max( mvxSrgb.r, max( mvxSrgb.g, mvxSrgb.b ) );
  float mvxMinC = min( mvxSrgb.r, min( mvxSrgb.g, mvxSrgb.b ) );
  float mvxSat = ( mvxMaxC - mvxMinC ) / max( mvxMaxC, 0.001 );

  // 1) Grass, Moss & Tree Canopy Foliage -> High Roughness (0.88 ~ 0.96) + Subsurface Canopy Wrap
  float mvxIsGrass = step( mvxSrgb.r * 1.05, mvxSrgb.g )
    * step( mvxSrgb.b * 1.13, mvxSrgb.g )
    * ( 1.0 - mvxEmeraldCeramicPre )
    * mvxMatte;
  float mvxIsFoliage = clamp( max( mvxIsGrass, max( mvxBroadleafCanopy, mvxEvergreenPine ) ), 0.0, 1.0 );

  // 2) Gilded Brass / Bronze Architectural Finials & Forged Metal -> Low Roughness (0.28 ~ 0.44) + High Metalness
  float mvxGildedBrass = smoothstep( 0.68, 0.84, mvxSat )
    * smoothstep( 0.72, 0.88, mvxSrgb.r )
    * smoothstep( 1.14, 1.48, mvxSrgb.r / max( mvxSrgb.g, 0.002 ) )
    * smoothstep( 2.40, 3.60, mvxSrgb.g / max( mvxSrgb.b, 0.002 ) )
    * ( 1.0 - mvxIsFoliage )
    * mvxMatte;
  float mvxEffMetal = clamp( max( mvxMetal, mvxGildedBrass * 0.82 ), 0.0, 1.0 );

  // 3) Glazed Ceramic Roof Tiles (Cobalt Blue, Sapphire, Crimson, Emerald Glaze, Copper-Terracotta) -> Roughness 0.30 ~ 0.46
  float mvxCobaltGlaze = smoothstep( 1.28, 1.52, mvxSrgb.b / max( mvxSrgb.r, 0.004 ) )
    * smoothstep( 1.12, 1.32, mvxSrgb.b / max( mvxSrgb.g, 0.004 ) )
    * smoothstep( 0.42, 0.60, mvxSat );
  float mvxCrimsonGlaze = smoothstep( 1.92, 2.45, mvxSrgb.r / max( mvxSrgb.g, 0.004 ) )
    * smoothstep( 1.45, 1.95, mvxSrgb.r / max( mvxSrgb.b, 0.004 ) )
    * smoothstep( 0.56, 0.74, mvxSat );
  float mvxTerracottaGlaze = step( 0.34, mvxAbsN.y )
    * smoothstep( 0.54, 0.68, mvxSat )
    * smoothstep( 1.62, 2.08, mvxSrgb.r / max( mvxSrgb.g, 0.003 ) )
    * smoothstep( 1.45, 1.95, mvxSrgb.g / max( mvxSrgb.b, 0.003 ) );
  float mvxIsGlazedTile = clamp(
    max( max( mvxCobaltGlaze, mvxCrimsonGlaze ), max( mvxEmeraldCeramicPre, mvxTerracottaGlaze ) ),
    0.0,
    1.0
  ) * ( 1.0 - mvxIsFoliage ) * ( 1.0 - mvxEffMetal );

  // 4) Loamy Soil & Dirt Paths -> High Roughness (0.88 ~ 0.95)
  float mvxIsSoil = smoothstep( 0.10, 0.18, mvxSat )
    * ( 1.0 - smoothstep( 0.32, 0.42, mvxSat ) )
    * smoothstep( 1.04, 1.16, mvxSrgb.r / max( mvxSrgb.g, 0.002 ) )
    * smoothstep( 1.06, 1.22, mvxSrgb.g / max( mvxSrgb.b, 0.002 ) )
    * ( 1.0 - smoothstep( 0.50, 0.62, mvxMaxC ) )
    * ( 1.0 - mvxIsFoliage )
    * ( 1.0 - mvxIsGlazedTile )
    * ( 1.0 - mvxEffMetal );

  // 4B) V17 Matte Terracotta Tiles & Weathered Slate Shingles (low-saturation harmonized medieval roofs)
  float mvxPitchedRoofGate = smoothstep( 0.28, 0.56, mvxAbsN.y ) * smoothstep( 2.2, 3.8, vWorldPos.y );
  float mvxMatteTerracottaTile = mvxPitchedRoofGate
    * smoothstep( 0.18, 0.30, mvxSat )
    * ( 1.0 - smoothstep( 0.54, 0.66, mvxSat ) )
    * smoothstep( 1.26, 1.48, mvxSrgb.r / max( mvxSrgb.g, 0.003 ) )
    * smoothstep( 1.10, 1.30, mvxSrgb.g / max( mvxSrgb.b, 0.003 ) )
    * smoothstep( 0.22, 0.32, mvxMaxC );
  float mvxWeatheredSlateRoof = mvxPitchedRoofGate
    * ( 1.0 - smoothstep( 0.22, 0.34, mvxSat ) )
    * smoothstep( 0.98, 1.09, mvxSrgb.b / max( mvxSrgb.r, 0.003 ) )
    * smoothstep( 0.18, 0.26, mvxMaxC )
    * ( 1.0 - smoothstep( 0.46, 0.56, mvxMaxC ) );
  float mvxIsRoofTileSlate = clamp( max( mvxMatteTerracottaTile, mvxWeatheredSlateRoof ), 0.0, 1.0 )
    * ( 1.0 - mvxIsFoliage )
    * ( 1.0 - mvxIsGlazedTile )
    * ( 1.0 - mvxEffMetal );

  // 5) Timber / Half-Timber Dark Oak Beams / Planks / Wood Shingles -> Roughness (0.62 ~ 0.75) + Warm Wax Sheen
  float mvxWarmTimber = smoothstep( 0.24, 0.38, mvxSat )
    * ( 1.0 - smoothstep( 0.74, 0.88, mvxSat ) )
    * smoothstep( 1.12, 1.28, mvxSrgb.r / max( mvxSrgb.g, 0.002 ) )
    * ( 1.0 - smoothstep( 2.15, 2.55, mvxSrgb.r / max( mvxSrgb.g, 0.002 ) ) )
    * smoothstep( 1.14, 1.32, mvxSrgb.g / max( mvxSrgb.b, 0.002 ) )
    * smoothstep( 0.08, 0.15, mvxMaxC )
    * ( 1.0 - smoothstep( 0.68, 0.80, mvxMaxC ) );
  float mvxIsWood = clamp( mvxWarmTimber, 0.0, 1.0 )
    * ( 1.0 - mvxIsFoliage )
    * ( 1.0 - mvxIsGlazedTile )
    * ( 1.0 - mvxIsRoofTileSlate * 0.90 )
    * ( 1.0 - mvxEffMetal )
    * ( 1.0 - mvxIsSoil * 0.75 );

  // 6) Cut Stone / Curtain Walls / Plaza Flagstones & Pale Dressed Limestone/Plaster -> Roughness (0.74 ~ 0.88)
  float mvxLowSatMineral = ( 1.0 - smoothstep( 0.24, 0.38, mvxSat ) )
    * ( 1.0 - mvxIsFoliage )
    * ( 1.0 - mvxIsWood )
    * ( 1.0 - mvxIsGlazedTile )
    * ( 1.0 - mvxIsRoofTileSlate * 0.88 )
    * ( 1.0 - mvxEffMetal )
    * ( 1.0 - mvxIsSoil * 0.80 );
  float mvxIsPlaster = mvxLowSatMineral * smoothstep( 0.80, 0.90, mvxMaxC );
  float mvxIsStone = mvxLowSatMineral * ( 1.0 - mvxIsPlaster * 0.72 );

  // Temper overly bright pale stone/plaster (> 0.60 sRGB) against bloom threshold while preserving mineral depth
  float mvxBrightStoneDamp = smoothstep( 0.58, 0.88, mvxMaxC ) * max( mvxIsStone, mvxIsPlaster );
  diffuseColor.rgb *= ( 1.0 - mvxBrightStoneDamp * 0.14 );

  // Establish baseline physical PBR Roughness & Metalness per classified material family
  mvxTargetRough = 0.81;
  mvxTargetRough = mix( mvxTargetRough, 0.81, mvxIsStone );
  mvxTargetRough = mix( mvxTargetRough, 0.85, mvxIsPlaster );
  mvxTargetRough = mix( mvxTargetRough, 0.91, mvxIsSoil );
  mvxTargetRough = mix( mvxTargetRough, 0.92, mvxIsFoliage );
  mvxTargetRough = mix( mvxTargetRough, 0.68, mvxIsWood );
  mvxTargetRough = mix( mvxTargetRough, 0.36, mvxIsGlazedTile );
  mvxTargetRough = mix( mvxTargetRough, 0.33, mvxEffMetal );

  mvxTargetMetal = mix( 0.03, 0.18, mvxIsGlazedTile );
  mvxTargetMetal = mix( mvxTargetMetal, 0.84, mvxEffMetal );

  // Shared multi-scale 3D world-space mineral / organic noise fields
  float mvxFineW = smoothstep( 0.15, 0.55, mvxMicroFade );
  float mvxGrain2cm = ( mvxFineW > 0.01 )
    ? ( mvxNoise3( mvxPos * 48.0 ) - 0.5 ) * mvxFineW
    : 0.0;
  float mvxGrain6cm = ( mvxMidFade > 0.01 )
    ? ( mvxNoise3( mvxPos * 16.5 ) - 0.5 ) * clamp( mvxMidFade, 0.0, 1.3 )
    : 0.0;
  float mvxMacroNoise = ( mvxMacroFade > 0.01 )
    ? ( mvxNoise3( mvxPos * 3.1 ) - 0.5 )
    : 0.0;

  // --- A. Stone / Curtain Walls / Plaza Flagstones: Staggered Mortar Grooves & Granite Mineral Grain ---
  if ( mvxIsStone > 0.01 && mvxMacroFade > 0.002 ) {
    float isHorizPlaza = mvxTriW.y;
    // Differentiate dressed architectural masonry / Tier-1 imperial ashlar flagstones from dark wild rock & crushed-gravel roads
    float gravelSuppress = step( 0.72, mvxWN.y )
      * smoothstep( 0.08, 0.15, mvxSat )
      * ( 1.0 - smoothstep( 0.54, 0.62, mvxMaxC ) )
      * smoothstep( 1.03, 1.11, mvxSrgb.r / max( mvxSrgb.b, 0.002 ) );
    float archMasonryW = smoothstep( 0.28, 0.46, mvxMaxC ) * ( 1.0 - gravelSuppress * 0.86 );

    // Triplanar Staggered Running-Bond Stone Blocks:
    // Horizontal plazas & terraces: 0.68m x 0.44m flagstones; Vertical walls & risers: 0.62m x 0.31m ashlar courses
    vec2 blockScale = mix( vec2( 0.62, 0.31 ), vec2( 0.68, 0.44 ), step( 0.5, isHorizPlaza ) );
    float courseRow = floor( mvxPlaneM.y / blockScale.y );
    float courseStagger = mod( courseRow, 2.0 ) * 0.5 * blockScale.x;
    vec2 stoneUV = vec2( ( mvxPlaneM.x + courseStagger ) / blockScale.x, mvxPlaneM.y / blockScale.y );
    vec2 stoneCell = floor( stoneUV );
    vec2 stoneFrac = fract( stoneUV );

    // Subtle hand-dressed stone edge chatter + derivative-filtered anti-aliased mortar groove (0.024m width)
    float edgeChatter = mvxGrain6cm * 0.012;
    vec2 edgeDistM = min( stoneFrac, 1.0 - stoneFrac ) * blockScale + edgeChatter;
    float minJointM = min( edgeDistM.x, edgeDistM.y );
    float aaWidth = clamp( mvxFootprintM * 0.85, 0.004, 0.042 );
    float mortarGroove = ( 1.0 - smoothstep( 0.011, 0.022 + aaWidth, minJointM ) )
      * archMasonryW
      * clamp( mvxMacroFade, 0.0, 1.25 );
    float stoneChiselLip = smoothstep( 0.016, 0.036 + aaWidth * 0.5, minJointM )
      * ( 1.0 - smoothstep( 0.038, 0.072 + aaWidth, minJointM ) )
      * archMasonryW
      * clamp( mvxMidFade, 0.0, 1.2 );

    // Per-block subtle quarry tone variation + granite mineral speckle & cliff sedimentary strata
    float blockHash = mvxHash21( stoneCell + vec2( courseRow * 0.37, 11.3 ) );
    float blockTone = ( blockHash - 0.5 ) * 0.11 * archMasonryW * clamp( mvxMacroFade, 0.0, 1.2 );
    float strataBand = ( mvxNoise3( vec3( mvxPos.x * 2.4, mvxPos.y * 9.5 + mvxGrain6cm * 1.2, mvxPos.z * 2.4 ) ) - 0.5 )
      * ( 1.0 - isHorizPlaza ) * ( 1.0 - archMasonryW * 0.45 );
    float triSandPore = mvxMidFade < .01 ? 0. : ( mvxTriplanarNoise2( mvxPos, mvxTriW, vec2( 26.0, 26.0 ) ) - 0.5 ) * clamp( mvxMidFade, 0.0, 1.25 );
    float graniteSpeck = mvxGrain2cm * 0.78 + mvxGrain6cm * 0.52 + triSandPore * 0.42 + mvxMacroNoise * 0.22 * clamp( mvxMacroFade, 0.0, 1.0 );

    float stoneAlbedoMod = 1.0
      + blockTone
      + graniteSpeck * 0.135
      + strataBand * 0.10 * clamp( mvxMidFade, 0.0, 1.2 )
      + stoneChiselLip * 0.045
      - mortarGroove * 0.235;
    vec3 mortarCoolTint = mix( vec3( 1.0 ), vec3( 0.92, 0.94, 0.98 ), mortarGroove * 0.55 );
    diffuseColor.rgb *= mix( vec3( 1.0 ), clamp( stoneAlbedoMod, 0.68, 1.15 ) * mortarCoolTint, mvxIsStone );

    // Dynamic Stone Roughness tightly distributed in [0.74 ~ 0.88]
    float mineralGlint = smoothstep( 0.18, 0.44, graniteSpeck ) * ( 1.0 - mortarGroove );
    float stoneRough = clamp(
      0.81 + mortarGroove * 0.07 - mineralGlint * 0.07 - stoneChiselLip * 0.03 + ( 0.5 - blockHash ) * 0.03,
      0.74,
      0.88
    );
    mvxTargetRough = mix( mvxTargetRough, stoneRough, mvxIsStone );

    mvxReliefH += mvxIsStone * (
      graniteSpeck * 0.0135
      + strataBand * 0.0085 * clamp( mvxMidFade, 0.0, 1.2 )
      + stoneChiselLip * 0.0038
      - mortarGroove * 0.0095
      + blockTone * 0.0030
    );
    mvxSurfaceCrevice = max( mvxSurfaceCrevice, mvxIsStone * mortarGroove * 0.85 );
    mvxSlopeSpecMask = max( mvxSlopeSpecMask, mvxIsStone * ( 0.34 + 0.38 * stoneChiselLip ) * ( 1.0 - mortarGroove ) );
  }

  // --- B. Hand-Troweled Lime Plaster & Dressed Pale Limestone Upper Walls ---
  if ( mvxIsPlaster > 0.01 && mvxMacroFade > 0.002 ) {
    float plasterStucco = ( mvxNoise3( mvxPos * 19.0 ) - 0.5 ) * clamp( mvxMidFade, 0.0, 1.2 )
      + mvxGrain2cm * 0.48
      + mvxMacroNoise * 0.24 * clamp( mvxMacroFade, 0.0, 1.0 );
    diffuseColor.rgb *= 1.0 + plasterStucco * 0.085 * mvxIsPlaster;
    float plasterRough = clamp( 0.84 - plasterStucco * 0.05, 0.78, 0.88 );
    mvxTargetRough = mix( mvxTargetRough, plasterRough, mvxIsPlaster );
    mvxReliefH += mvxIsPlaster * plasterStucco * 0.0075;
    mvxSubsurfaceMask = max( mvxSubsurfaceMask, mvxIsPlaster * 0.18 );
  }

  // --- C. Timber / Half-Timber Beams / Wood Shingles: Anisotropic Wood Fibers & Oiled Edge Sheen ---
  if ( mvxIsWood > 0.01 && mvxMacroFade > 0.002 ) {
    float isRoofOrDeck = step( 0.42, mvxAbsN.y );
    // Choose fiber orientation: vertical posts vs horizontal beams/planks
    vec2 woodUv = mvxPlaneM;
    float ringWarp = ( mvxNoise2( woodUv * vec2( 1.8, 6.5 ) ) - 0.5 ) * 0.85;
    float fiberPhase = woodUv.y / 0.042 + ringWarp;
    float fiberWave = sin( fiberPhase * 6.2831853 ) * 0.5 + 0.5;
    float fineFiber = ( mvxMidFade > 0.01 )
      ? mvxNoise2( vec2( woodUv.x * 4.5, woodUv.y * 28.0 ) )
      : 0.5;
    float woodGrain = ( fiberWave * 0.56 + fineFiber * 0.44 - 0.5 ) * clamp( mvxMidFade, 0.35 * mvxMacroFade, 1.35 );

    // Plank / Shingle course seams (visible from overview & close-up)
    float plankPitch = mix( 0.25, 0.16, isRoofOrDeck );
    float plankRow = floor( woodUv.y / plankPitch );
    float plankStagger = mod( plankRow, 2.0 ) * 0.22;
    vec2 shingleUV = vec2( ( woodUv.x + plankStagger ) / 0.36, woodUv.y / plankPitch );
    vec2 shingleF = fract( shingleUV );
    float woodAa = clamp( mvxFootprintM * 0.75, 0.005, 0.045 );
    float plankGroove = ( 1.0 - smoothstep( 0.006, 0.022 + woodAa, min( shingleF.y, 1.0 - shingleF.y ) * plankPitch ) )
      * clamp( mvxMacroFade, 0.0, 1.2 );
    float lapShadow = ( 1.0 - smoothstep( 0.0, 0.18, shingleF.y ) ) * isRoofOrDeck * clamp( mvxMidFade, 0.0, 1.2 );
    float lapWaxLip = smoothstep( 0.12, 0.24, shingleF.y )
      * ( 1.0 - smoothstep( 0.25, 0.40, shingleF.y ) )
      * isRoofOrDeck
      * clamp( mvxMidFade, 0.0, 1.2 );
    float boardTone = ( mvxHash21( floor( shingleUV ) ) - 0.5 ) * 0.09 * clamp( mvxMacroFade, 0.0, 1.15 );

    float woodMod = 1.0
      + woodGrain * 0.165
      + boardTone
      + lapWaxLip * 0.065
      - plankGroove * 0.165
      - lapShadow * 0.185;
    diffuseColor.rgb *= mix( 1.0, clamp( woodMod, 0.68, 1.15 ), mvxIsWood );

    // Dynamic Timber Roughness in [0.62 ~ 0.75] with warm oiled-wood sheen on fiber crests
    float woodRough = clamp(
      0.69 - fiberWave * 0.05 - lapWaxLip * 0.04 + plankGroove * 0.05 + lapShadow * 0.04,
      0.62,
      0.75
    );
    mvxTargetRough = mix( mvxTargetRough, woodRough, mvxIsWood );
    mvxReliefH += mvxIsWood * (
      woodGrain * 0.0155
      + lapWaxLip * 0.0028
      - plankGroove * 0.0060
      - lapShadow * 0.0055
    );
    mvxWoodSheenMask = max( mvxWoodSheenMask, mvxIsWood * ( 0.65 + 0.35 * fiberWave ) * ( 1.0 - plankGroove ) );
    mvxSurfaceCrevice = max( mvxSurfaceCrevice, mvxIsWood * max( plankGroove, lapShadow ) * 0.72 );
    mvxSlopeSpecMask = max( mvxSlopeSpecMask, mvxIsWood * 0.58 * ( 1.0 - plankGroove ) );
  }

  // --- C2. V17 Matte Terracotta Tiles & Weathered Slate Shingles: Imbricated Overlap & Weathering ---
  if ( mvxIsRoofTileSlate > 0.01 && mvxMacroFade > 0.002 ) {
    float tileCoursePitch = 0.22;
    float tileWidthPitch = 0.19;
    float tRow = floor( mvxPlaneM.y / tileCoursePitch );
    float tStagger = mod( tRow, 2.0 ) * 0.5 * tileWidthPitch;
    vec2 roofUv = vec2( ( mvxPlaneM.x + tStagger ) / tileWidthPitch, mvxPlaneM.y / tileCoursePitch );
    vec2 roofF = fract( roofUv );
    float roofAa = clamp( mvxFootprintM * 0.72, 0.005, 0.048 );

    float sideGap = ( 1.0 - smoothstep( 0.004, 0.018 + roofAa, min( roofF.x, 1.0 - roofF.x ) * tileWidthPitch ) )
      * clamp( mvxMacroFade, 0.0, 1.2 );
    float courseLapShadow = ( 1.0 - smoothstep( 0.0, 0.22 + roofAa, roofF.y ) )
      * clamp( mvxMacroFade, 0.0, 1.25 );
    float courseLipHighlight = smoothstep( 0.16, 0.28, roofF.y )
      * ( 1.0 - smoothstep( 0.30, 0.46, roofF.y ) )
      * clamp( mvxMidFade, 0.35 * mvxMacroFade, 1.2 );

    // Tri-planar laminar slate cleavage striations & weathered kiln grain
    float slateStriation = ( mvxTriplanarNoise2( mvxPos, mvxTriW, vec2( 11.0, 36.0 ) ) - 0.5 )
      * clamp( mvxMidFade, 0.25 * mvxMacroFade, 1.25 );
    float tileVar = ( mvxHash21( floor( roofUv ) ) - 0.5 ) * 0.10 * clamp( mvxMacroFade, 0.0, 1.15 );

    float roofAlbedoMod = 1.0
      + tileVar
      + slateStriation * 0.125
      + mvxGrain2cm * 0.085
      + courseLipHighlight * 0.070
      - sideGap * 0.185
      - courseLapShadow * 0.225;
    diffuseColor.rgb *= mix( 1.0, clamp( roofAlbedoMod, 0.64, 1.16 ), mvxIsRoofTileSlate );

    float slateOrTerraRough = mix( 0.72, 0.60, mvxWeatheredSlateRoof );
    float roofTileRough = clamp(
      slateOrTerraRough - courseLipHighlight * 0.08 + courseLapShadow * 0.10 + slateStriation * 0.05,
      0.50,
      0.84
    );
    mvxTargetRough = mix( mvxTargetRough, roofTileRough, mvxIsRoofTileSlate );
    mvxReliefH += mvxIsRoofTileSlate * (
      slateStriation * 0.0115
      + courseLipHighlight * 0.0042
      - sideGap * 0.0068
      - courseLapShadow * 0.0082
    );
    mvxSurfaceCrevice = max( mvxSurfaceCrevice, mvxIsRoofTileSlate * max( sideGap * 0.75, courseLapShadow * 0.88 ) );
    mvxSlopeSpecMask = max( mvxSlopeSpecMask, mvxIsRoofTileSlate * ( 0.44 + 0.36 * courseLipHighlight ) );
    mvxGlazeFresnelMask = max( mvxGlazeFresnelMask, mvxWeatheredSlateRoof * 0.28 * ( 1.0 - courseLapShadow ) );
  }

  // --- D. Glazed Ceramic Roof Tiles (Cobalt, Crimson, Emerald, Copper-Terracotta): Barrel Ribs & Fresnel Glaze ---
  if ( mvxIsGlazedTile > 0.01 && mvxMacroFade > 0.002 ) {
    // Barrel-tile (-/-) lateral sinusoidal ribs (0.20m pitch) + overlapped 0.25m horizontal courses
    float ribPhase = fract( mvxPlaneM.x / 0.20 );
    float barrelArch = sin( ribPhase * 3.14159265 ); // 0 at tile valley, 1 at rounded glazed crown
    float courseF = fract( mvxPlaneM.y / 0.25 );
    float tileAa = clamp( mvxFootprintM * 0.65, 0.006, 0.050 );
    float valleySeam = ( 1.0 - smoothstep( 0.0, 0.16 + tileAa, min( ribPhase, 1.0 - ribPhase ) ) )
      * clamp( mvxMacroFade, 0.0, 1.2 );
    float courseUnderShadow = ( 1.0 - smoothstep( 0.0, 0.19 + tileAa, courseF ) )
      * clamp( mvxMacroFade, 0.0, 1.2 );
    float glazeLipCatch = smoothstep( 0.14, 0.26, courseF )
      * ( 1.0 - smoothstep( 0.27, 0.42, courseF ) )
      * clamp( mvxMidFade, 0.35 * mvxMacroFade, 1.2 );
    float kilnVar = ( mvxHash21( floor( vec2( mvxPlaneM.x / 0.20, mvxPlaneM.y / 0.25 ) ) ) - 0.5 )
      * 0.085 * clamp( mvxMacroFade, 0.0, 1.15 );

    float glazeMod = 1.0
      + ( barrelArch - 0.55 ) * 0.13 * clamp( mvxMidFade, 0.45 * mvxMacroFade, 1.2 )
      + kilnVar
      + glazeLipCatch * 0.075
      - valleySeam * 0.175
      - courseUnderShadow * 0.215;
    diffuseColor.rgb *= mix( 1.0, clamp( glazeMod, 0.66, 1.16 ), mvxIsGlazedTile );

    // Glazed Roof Tile Roughness in [0.28 ~ 0.46]
    float glazeRough = clamp(
      0.34 - barrelArch * 0.06 + valleySeam * 0.08 + courseUnderShadow * 0.07,
      0.28,
      0.46
    );
    mvxTargetRough = mix( mvxTargetRough, glazeRough, mvxIsGlazedTile );
    mvxReliefH += mvxIsGlazedTile * (
      ( barrelArch - 0.5 ) * 0.0115 * clamp( mvxMidFade, 0.40 * mvxMacroFade, 1.2 )
      + glazeLipCatch * 0.0032
      - valleySeam * 0.0062
      - courseUnderShadow * 0.0068
    );
    mvxGlazeFresnelMask = max( mvxGlazeFresnelMask, mvxIsGlazedTile * ( 0.45 + 0.55 * barrelArch ) * ( 1.0 - courseUnderShadow * 0.7 ) );
    mvxSurfaceCrevice = max( mvxSurfaceCrevice, mvxIsGlazedTile * max( valleySeam, courseUnderShadow ) * 0.80 );
    mvxSlopeSpecMask = max( mvxSlopeSpecMask, mvxIsGlazedTile * 0.92 );
  }

  // --- E. Forged Iron / Steel / Bronze / Gilded Finials: Brushed Hammered Metal & Cold/Gold Specular ---
  if ( mvxEffMetal > 0.01 ) {
    float brushedAniso = ( mvxNoise3( mvxPos * vec3( 34.0, 14.0, 34.0 ) ) - 0.5 ) * clamp( mvxMidFade, 0.0, 1.3 );
    float hammerFacet = ( mvxNoise3( mvxPos * 9.5 ) - 0.5 ) * clamp( mvxMacroFade, 0.0, 1.15 );
    float metalMod = 1.0 + brushedAniso * 0.085 + hammerFacet * 0.055;
    diffuseColor.rgb *= mix( 1.0, clamp( metalMod, 0.84, 1.14 ), mvxEffMetal );

    // Forged Metal Roughness tightly in [0.28 ~ 0.46]
    float metalRough = clamp( 0.34 + brushedAniso * 0.09 - hammerFacet * 0.04, 0.28, 0.46 );
    mvxTargetRough = mix( mvxTargetRough, metalRough, mvxEffMetal );
    mvxReliefH += mvxEffMetal * ( brushedAniso * 0.0055 + hammerFacet * 0.0042 );
    mvxGlazeFresnelMask = max( mvxGlazeFresnelMask, mvxEffMetal * 0.96 );
    mvxSlopeSpecMask = max( mvxSlopeSpecMask, mvxEffMetal * 0.96 );
  }

  // --- F. Grass / Foliage / Canopy Leaves: Soft Velvety Matte (Roughness 0.88 ~ 0.96) + Subsurface Wrap ---
  if ( mvxIsFoliage > 0.01 ) {
    float tuftCluster = ( mvxNoise3( mvxPos * 10.5 ) - 0.5 ) * clamp( mvxMidFade, 0.25 * mvxMacroFade, 1.25 );
    float macroPatch = ( mvxNoise3( mvxPos * 1.95 ) - 0.5 ) * clamp( mvxMacroFade, 0.0, 1.15 );
    float triBladeMicro = ( mvxTriplanarNoise2( mvxPos, mvxTriW, vec2( 24.0, 24.0 ) ) - 0.5 ) * clamp( mvxMidFade, 0.0, 1.25 );
    float leafVelvet = mvxGrain2cm * 0.55 + mvxGrain6cm * 0.45 + tuftCluster * 0.45 + triBladeMicro * 0.38;

    vec3 lushTint = mix(
      vec3( 0.92, 0.96, 0.93 ),
      vec3( 1.08, 1.06, 0.90 ),
      clamp( 0.5 + leafVelvet * 0.85 + macroPatch * 0.48, 0.0, 1.0 )
    );
    diffuseColor.rgb *= mix( vec3( 1.0 ), lushTint * ( 1.0 + macroPatch * 0.11 ), mvxIsFoliage );

    float foliageRough = clamp( 0.92 - leafVelvet * 0.04, 0.88, 0.96 );
    mvxTargetRough = mix( mvxTargetRough, foliageRough, mvxIsFoliage );
    mvxReliefH += mvxIsFoliage * ( leafVelvet * 0.0110 + tuftCluster * 0.0048 );
    mvxSubsurfaceMask = max( mvxSubsurfaceMask, mvxIsFoliage * 0.95 );
  }

  // --- G. Loamy Soil / Underdeveloped Tier-4 Mud Tracks & Crushed-Gravel Tier-2/3 Wagon Roads ---
  float mvxHorizGround = smoothstep( 0.68, 0.90, mvxWN.y );
  float mvxIsCoastalSand = ( 1.0 - smoothstep( 3.95, 5.65, vWorldPos.y ) )
    * smoothstep( 0.44, 0.72, mvxWN.y )
    * smoothstep( 0.13, 0.23, mvxSat )
    * ( 1.0 - smoothstep( 0.54, 0.66, mvxSat ) )
    * smoothstep( 0.48, 0.62, mvxMaxC )
    * smoothstep( 1.03, 1.12, mvxSrgb.r / max( mvxSrgb.g, 0.002 ) )
    * ( 1.0 - smoothstep( 1.40, 1.56, mvxSrgb.r / max( mvxSrgb.g, 0.002 ) ) )
    * smoothstep( 1.12, 1.28, mvxSrgb.g / max( mvxSrgb.b, 0.002 ) )
    * ( 1.0 - mvxIsFoliage )
    * ( 1.0 - mvxIsGlazedTile )
    * ( 1.0 - mvxEffMetal );

  // Tier-2/3 Crushed-Gravel Wagon Road vs Tier-1 Dressed Imperial Ashlar Avenue
  float mvxIsGravelRoad = mvxHorizGround
    * smoothstep( 0.07, 0.13, mvxSat )
    * ( 1.0 - smoothstep( 0.25, 0.33, mvxSat ) )
    * smoothstep( 0.26, 0.34, mvxMaxC )
    * ( 1.0 - smoothstep( 0.56, 0.64, mvxMaxC ) )
    * smoothstep( 1.02, 1.10, mvxSrgb.r / max( mvxSrgb.b, 0.002 ) )
    * ( 1.0 - mvxIsFoliage )
    * ( 1.0 - mvxIsCoastalSand )
    * ( 1.0 - mvxIsGlazedTile )
    * ( 1.0 - mvxEffMetal );

  if ( mvxIsSoil > 0.01 && mvxIsCoastalSand < 0.65 ) {
    float effSoil = mvxIsSoil * ( 1.0 - mvxIsCoastalSand );
    float soilClod = ( mvxNoise3( mvxPos * 7.8 + vec3( 2.3, 5.1, 1.7 ) ) - 0.5 ) * clamp( mvxMidFade, 0.3 * mvxMacroFade, 1.25 );
    float soilPebble = smoothstep( 0.26, 0.45, mvxGrain2cm * 0.68 + mvxGrain6cm * 0.55 );

    // Underdeveloped Tier-4 Mud Track Wheel Ruts & Churned Hoof Micro-Troughs (derivative-filtered)
    float rutAaFade = ( 1.0 - smoothstep( 0.045, 0.135, mvxFootprintM ) ) * mvxHorizGround;
    float rutWarp = ( mvxNoise2( vWorldPos.xz * 0.85 ) - 0.5 ) * 0.55;
    float wheelRutWave = sin( ( mvxPlaneM.x + mvxPlaneM.y * 0.35 + rutWarp ) * 8.4 );
    float mudTrough = smoothstep( 0.42, 0.92, wheelRutWave ) * rutAaFade * clamp( mvxMidFade, 0.0, 1.15 );
    float soilSignal = mvxGrain2cm * 0.58 + mvxGrain6cm * 0.48 + soilClod * 0.42 - mudTrough * 0.16;

    float soilMod = 1.0 + soilSignal * 0.155 + soilPebble * 0.065 - mudTrough * 0.125;
    diffuseColor.rgb *= mix( 1.0, clamp( soilMod, 0.74, 1.15 ), effSoil );

    // Damp compacted mud-rut troughs have lower roughness (0.58~0.72) contrasting crumbly clod crests (0.90~0.96)
    float soilRough = clamp( 0.93 - soilPebble * 0.05 - mudTrough * 0.24 + soilClod * 0.04, 0.58, 0.96 );
    mvxTargetRough = mix( mvxTargetRough, soilRough, effSoil );
    mvxReliefH += effSoil * ( soilSignal * 0.0130 + soilPebble * 0.0045 - mudTrough * 0.0085 );
    mvxSurfaceCrevice = max( mvxSurfaceCrevice, effSoil * mudTrough * 0.52 );
    mvxSlopeSpecMask = max( mvxSlopeSpecMask, effSoil * mudTrough * 0.44 );
  }

  if ( mvxIsGravelRoad > 0.01 && mvxMacroFade > 0.002 ) {
    // Crushed Macadam & Angular Wagon-Road Gravel Aggregate (contrasts clean cut ashlar street flagstones)
    float gravelFineFade = 1.0 - smoothstep( 0.025, 0.085, mvxFootprintM );
    float gravelCoarse = ( mvxNoise3( mvxPos * 22.0 + vec3( 4.1, 1.3, 2.9 ) ) - 0.5 ) * clamp( mvxMidFade, 0.0, 1.25 );
    float gravelGrit = ( mvxNoise3( mvxPos * 56.0 ) - 0.5 ) * gravelFineFade * clamp( mvxMicroFade, 0.0, 1.25 );
    float angularChip = smoothstep( 0.14, 0.36, gravelCoarse * 0.65 + gravelGrit * 0.55 );
    float wagonCompactBand = smoothstep( 0.35, 0.85, sin( ( mvxPlaneM.x + mvxMacroNoise * 0.35 ) * 5.2 ) )
      * ( 1.0 - smoothstep( 0.05, 0.15, mvxFootprintM ) );

    float gravelMod = 1.0 + gravelCoarse * 0.15 + gravelGrit * 0.11 + angularChip * 0.065 - wagonCompactBand * 0.055;
    diffuseColor.rgb *= mix( 1.0, clamp( gravelMod, 0.78, 1.16 ), mvxIsGravelRoad * 0.85 );
    float gravelRough = clamp( 0.91 - wagonCompactBand * 0.11 - angularChip * 0.04 + abs( gravelCoarse ) * 0.05, 0.76, 0.95 );
    mvxTargetRough = mix( mvxTargetRough, gravelRough, mvxIsGravelRoad * 0.88 );
    mvxReliefH += mvxIsGravelRoad * ( gravelCoarse * 0.0105 + gravelGrit * 0.0065 + angularChip * 0.0035 - wagonCompactBand * 0.0038 );
    mvxSurfaceCrevice = max( mvxSurfaceCrevice, mvxIsGravelRoad * clamp( -gravelCoarse * 0.75, 0.0, 0.48 ) );
  }

  // --- G2. Coastal Golden Sand & Wet Intertidal Swash Grit (Wave Sand Ripples & Waterline Micro-Specular) ---
  if ( mvxIsCoastalSand > 0.01 ) {
    float sandRippleFade = ( 1.0 - smoothstep( 0.028, 0.095, mvxFootprintM ) ) * clamp( mvxMidFade, 0.0, 1.25 );
    float shoreSwashNoise = ( mvxNoise2( vWorldPos.xz * 0.68 + vec2( 3.4, 1.9 ) ) - 0.5 ) * 0.34;
    float rippleCoord = ( vWorldPos.x * 0.64 + vWorldPos.z * 0.77 ) * 14.5
      + ( mvxNoise2( vWorldPos.xz * 2.15 ) - 0.5 ) * 2.6;
    float sandWaveRipple = sin( rippleCoord ) * sandRippleFade;
    float sandCrest = smoothstep( 0.25, 0.92, sandWaveRipple ) * sandRippleFade;
    float shellQuartzGrit = ( mvxGrain2cm * 0.72 + mvxGrain6cm * 0.48 );

    // Intertidal Wet Zone near WATER_LEVEL_Y (2.00m ~ 2.86m)
    float tidalElev = vWorldPos.y + shoreSwashNoise;
    float intertidalWet = 1.0 - smoothstep( 2.02, 2.84, tidalElev );
    float waterlineLip = smoothstep( 2.02, 2.30, tidalElev ) * ( 1.0 - smoothstep( 2.32, 2.78, tidalElev ) );

    float sandAlbedoMod = 1.0
      + sandWaveRipple * 0.065 * ( 1.0 - intertidalWet * 0.45 )
      + sandCrest * 0.042
      + shellQuartzGrit * 0.105;
    vec3 sandTinted = diffuseColor.rgb * clamp( sandAlbedoMod, 0.84, 1.14 );
    // Wet tidal sand darkens & shifts slightly warm-amber with crisp sky-water specular film
    sandTinted *= mix( vec3( 1.0 ), vec3( 0.62, 0.60, 0.58 ), intertidalWet * 0.88 );
    diffuseColor.rgb = mix( diffuseColor.rgb, sandTinted, mvxIsCoastalSand );

    float drySandRough = clamp( 0.87 - shellQuartzGrit * 0.06 - sandCrest * 0.03, 0.78, 0.92 );
    float wetSandRough = clamp( 0.21 + ( 1.0 - waterlineLip ) * 0.11 + abs( shellQuartzGrit ) * 0.05, 0.16, 0.36 );
    mvxTargetRough = mix( mvxTargetRough, mix( drySandRough, wetSandRough, intertidalWet ), mvxIsCoastalSand );
    mvxReliefH += mvxIsCoastalSand * (
      sandWaveRipple * 0.0068 * ( 1.0 - intertidalWet * 0.52 )
      + shellQuartzGrit * 0.0052
    );
    mvxGlazeFresnelMask = max( mvxGlazeFresnelMask, mvxIsCoastalSand * clamp( intertidalWet * 0.78 + waterlineLip * 0.35, 0.0, 1.0 ) );
    mvxSlopeSpecMask = max( mvxSlopeSpecMask, mvxIsCoastalSand * ( 0.22 + intertidalWet * 0.74 ) );
  }

  // --- G3. Active Volcanic Basalt & Scorched Obsidian (Physical Hexagonal Columnar Jointing, Zero Fake Emissive Honeycomb) ---
  float mvxScorchedCharcoal = ( 1.0 - smoothstep( 0.20, 0.31, mvxMaxC ) )
    * ( 1.0 - smoothstep( 0.28, 0.42, mvxSat ) )
    * ( 1.0 - mvxIsFoliage )
    * ( 1.0 - mvxIsSoil * 0.85 )
    * ( 1.0 - mvxIsGlazedTile )
    * ( 1.0 - mvxEffMetal )
    * ( 1.0 - mvxIsCoastalSand );
  float mvxIsVolcanicBasalt = clamp( mvxScorchedCharcoal, 0.0, 1.0 );

  if ( mvxIsVolcanicBasalt > 0.01 && mvxMacroFade > 0.002 ) {
    // Project hexagonal columnar joints onto world horizontal/triplanar coordinates (0.48m prism diameter)
    vec2 hexDomain = ( mix( mvxPlaneM, vWorldPos.xz, step( 0.38, mvxAbsN.y ) ) + vec2( mvxGrain6cm * 0.028 ) ) / 0.48;
    vec2 hexInfo = mvxHexGridDist( hexDomain );
    float hexEdgeM = hexInfo.x * 0.48;
    float hexColHash = hexInfo.y;
    float hexAa = clamp( mvxFootprintM * 0.92, 0.005, 0.052 );

    float hexSeam = ( 1.0 - smoothstep( 0.008, 0.024 + hexAa, hexEdgeM ) )
      * clamp( mvxMacroFade, 0.0, 1.25 );
    float hexPrismLip = smoothstep( 0.014, 0.036 + hexAa * 0.5, hexEdgeM )
      * ( 1.0 - smoothstep( 0.038, 0.076 + hexAa, hexEdgeM ) )
      * clamp( mvxMidFade, 0.0, 1.20 );
    float basaltVesicle = ( mvxGrain2cm * 0.80 + mvxGrain6cm * 0.50 );

    float basaltTone = 1.0
      + ( hexColHash - 0.5 ) * 0.14 * clamp( mvxMacroFade, 0.0, 1.15 )
      + hexPrismLip * 0.095
      + basaltVesicle * 0.115
      - hexSeam * 0.28;
    diffuseColor.rgb *= mix( 1.0, clamp( basaltTone, 0.62, 1.20 ), mvxIsVolcanicBasalt );

    // Subtle non-emissive warm iron-oxide mineral tint strictly inside warm volcanic charcoal seams
    float warmCharBias = smoothstep( 1.08, 1.34, mvxSrgb.r / max( mvxSrgb.b, 0.004 ) );
    diffuseColor.rgb = mix(
      diffuseColor.rgb,
      vec3( 0.075, 0.024, 0.016 ),
      clamp( hexSeam * warmCharBias * mvxIsVolcanicBasalt * 0.35, 0.0, 0.45 )
    );

    float basaltRough = clamp( 0.80 - hexPrismLip * 0.10 + hexSeam * 0.10 - basaltVesicle * 0.05, 0.64, 0.94 );
    mvxTargetRough = mix( mvxTargetRough, basaltRough, mvxIsVolcanicBasalt );
    mvxReliefH += mvxIsVolcanicBasalt * (
      hexPrismLip * 0.0054
      + basaltVesicle * 0.0085
      - hexSeam * 0.0115
      + ( hexColHash - 0.5 ) * 0.0040
    );
    mvxSurfaceCrevice = max( mvxSurfaceCrevice, mvxIsVolcanicBasalt * hexSeam * 0.85 );
  }

  // --- G4. High-Altitude Glacial Snow-Rock (Snow-Crystal Micro-Glint & Cold-Blue Ice Crevasse Tones) ---
  float mvxHighAlpineGate = smoothstep( 8.2, 12.6, vWorldPos.y );
  float mvxColdRockOrIce = smoothstep( 0.94, 1.08, mvxSrgb.b / max( mvxSrgb.r, 0.003 ) )
    * ( 1.0 - smoothstep( 0.34, 0.48, mvxSat ) );
  float mvxIsGlacialSnowRock = mvxHighAlpineGate
    * mvxColdRockOrIce
    * ( 1.0 - mvxIsFoliage )
    * ( 1.0 - mvxIsWood )
    * ( 1.0 - mvxIsGlazedTile )
    * ( 1.0 - mvxEffMetal );

  if ( mvxIsGlacialSnowRock > 0.01 && mvxMacroFade > 0.002 ) {
    float iceFractureField = abs( mvxNoise3( mvxPos * 4.2 + vec3( 1.3, 2.7, 0.8 ) ) - 0.5 );
    float iceAa = clamp( mvxFootprintM * 1.15, 0.008, 0.065 );
    float glacialCrevasse = ( 1.0 - smoothstep( 0.018, 0.075 + iceAa, iceFractureField ) )
      * clamp( mvxMidFade, 0.35 * mvxMacroFade, 1.2 );
    float coldPocket = clamp( glacialCrevasse * 0.75 + ( 1.0 - mvxRawAO ) * 0.45, 0.0, 1.0 );

    // Deep cold-blue glacial crevasse shadow tinting
    vec3 glacialBlueTint = mix( vec3( 1.0 ), vec3( 0.62, 0.78, 0.98 ), coldPocket * 0.72 );
    diffuseColor.rgb *= mix( vec3( 1.0 ), glacialBlueTint, mvxIsGlacialSnowRock );

    // Derivative-filtered snow/ice crystal micro-glint
    float glacialSparkle = 0.0;
    if ( mvxMicroFade > 0.06 ) {
      vec3 gViewBin = floor( normalize( cameraPosition - vWorldPos ) * 15.0 );
      float gHash = mvxHash31( floor( mvxPos / 0.034 ) + gViewBin * 0.41 );
      glacialSparkle = smoothstep( 0.958, 0.996, gHash )
        * mvxMicroFade
        * smoothstep( 0.42, 0.85, mvxMaxC );
    }

    float glacialRough = clamp( 0.68 - glacialSparkle * 0.34 - glacialCrevasse * 0.14, 0.24, 0.82 );
    mvxTargetRough = mix( mvxTargetRough, glacialRough, mvxIsGlacialSnowRock * 0.78 );
    mvxReliefH += mvxIsGlacialSnowRock * ( -glacialCrevasse * 0.0092 + mvxGrain2cm * 0.0055 );
    mvxSurfaceCrevice = max( mvxSurfaceCrevice, mvxIsGlacialSnowRock * glacialCrevasse * 0.78 );
    mvxGlazeFresnelMask = max( mvxGlazeFresnelMask, mvxIsGlacialSnowRock * ( 0.24 + glacialSparkle * 0.68 ) );
    totalEmissiveRadiance += vec3( 0.14, 0.19, 0.27 ) * ( glacialSparkle * mvxIsGlacialSnowRock );
  }

  // --- H. Smart Material-Aware Micro-Bevel Edge Catchlight (Suppresses Natural Grass/Soil/Sand/Gravel Grid Seams by 88%) ---
  float mvxNaturalTerrain = clamp(
    max( max( mvxIsFoliage, mvxIsSoil ), max( mvxIsCoastalSand, max( mvxIsGravelRoad * 0.9, mvxIsVolcanicBasalt * 0.85 ) ) ),
    0.0,
    1.0
  );
  mvxArchCreviceWeight = clamp( 1.0 - mvxNaturalTerrain * 0.84, 0.16, 1.0 );
  float mvxCliffRockSuppress = mvxIsStone * ( 1.0 - step( 0.55, mvxAbsN.y ) * 0.45 ) * ( 1.0 - smoothstep( 0.32, 0.52, mvxMaxC ) );
  float mvxSeamAllow = clamp( 1.0 - mvxNaturalTerrain * 0.88 - mvxCliffRockSuppress * 0.68, 0.08, 1.0 );
  float mvxBevelFade = ( 1.0 - smoothstep( 0.018, 0.058, mvxFootprintM ) ) * mvxSeamAllow * clamp( mvxMidLod, 0.0, 1.35 );

  if ( mvxBevelFade > 0.002 ) {
    vec2 mvxVoxGrid = mvxPlaneM / 0.25;
    vec2 mvxVoxFrac = fract( mvxVoxGrid );
    vec2 mvxEdgeM = min( mvxVoxFrac, 1.0 - mvxVoxFrac ) * 0.25;
    float mvxMinEdgeM = min( mvxEdgeM.x, mvxEdgeM.y );

    mvxVoxelKerf = ( 1.0 - smoothstep( 0.001, 0.0058 + mvxFootprintM * 0.26, mvxMinEdgeM ) ) * mvxBevelFade;
    float mvxBevelCatch = smoothstep( 0.0030, 0.0135, mvxMinEdgeM )
      * ( 1.0 - smoothstep( 0.014, 0.028, mvxMinEdgeM ) )
      * mvxBevelFade;

    diffuseColor.rgb *= ( 1.0 - mvxVoxelKerf * 0.095 );
    mvxTargetRough = clamp( mvxTargetRough - mvxBevelCatch * ( 0.04 + 0.06 * mvxEffMetal ), 0.14, 0.97 );
    mvxReliefH += ( smoothstep( 0.0, 0.016, mvxMinEdgeM ) - 1.0 ) * 0.0052 * mvxBevelFade;
    mvxSlopeSpecMask = max( mvxSlopeSpecMask, mvxBevelCatch * 0.90 );
  }

  mvxFoliageWeight = mvxIsFoliage;
  mvxNaturalSurfaceWeight = mvxNaturalTerrain;
  mvxMetal = mvxEffMetal;
  mvxMatte = 1.0 - mvxMetal;
}

// Detect pre-baked dark terrain crevices (for external chunk geometries where aCavity == 0)
float mvxLuma = dot( diffuseColor.rgb, vec3( 0.2126, 0.7152, 0.0722 ) );
float mvxDarkRockToe = ( 1.0 - smoothstep( 0.008, 0.055, mvxLuma ) ) * mvxMatte;
diffuseColor.rgb += vec3( 0.006, 0.008, 0.012 ) * mvxDarkRockToe;

float mvxGradCrease = clamp( fwidth( mvxLuma ) / max( mvxLuma, 0.045 ) * 1.85, 0.0, 1.0 )
  * ( 1.0 - smoothstep( 0.10, 0.34, mvxLuma ) );
mvxSurfaceCrevice = max( mvxSurfaceCrevice, mvxGradCrease * 0.65 );

// =========================================================================
// V18-3. REAL-TIME UPWARD-NORMAL SNOW BLANKET & SPARKLE CRYSTALS (N.y > 0.55)
// =========================================================================
if ( uSnowAccumulation > 0.001 ) {
  float snowDriftMacro = mvxNoise3( vWorldPos * 0.72 + vec3( 1.7, 0.9, 3.1 ) );
  float snowGranuleMid = mvxNoise3( mvxPos * 8.8 );
  float snowLod = clamp( mvxDistLod, 0.0, 1.0 );
  float snowFluffFine = ( snowLod > 0.04 )
    ? mix( 0.5, mvxHash31( floor( mvxPos / 0.034 ) ), snowLod )
    : 0.5;
  float snowElevBonus = smoothstep( 1.5, 24.0, vWorldPos.y ) * 0.065;
  float snowEdgeNoise = ( snowDriftMacro - 0.5 ) * 0.14
    + ( snowGranuleMid - 0.5 ) * 0.12
    + ( snowFluffFine - 0.5 ) * 0.12 * snowLod;

  // Center snow blanket threshold cleanly around upward surfaces N.y > 0.55 (roof ridges, tree crowns, rock steps)
  float snowSlopeGate = smoothstep( 0.49, 0.61, mvxWN.y + snowEdgeNoise + snowElevBonus * 0.55 );
  float snowCoverageField = 0.35 + mvxWN.y * 0.42 + snowElevBonus + snowDriftMacro * 0.20 + snowGranuleMid * 0.12
    - ( 1.0 - mvxRawAO ) * 0.14 * ( 1.0 - uSnowAccumulation * 0.68 );
  float snowDepthFill = smoothstep(
    1.0 - clamp( uSnowAccumulation * 1.20, 0.0, 1.06 ),
    1.04 - clamp( uSnowAccumulation * 0.94, 0.0, 0.96 ),
    snowCoverageField
  );
  mvxSnowMask = clamp( snowSlopeGate * snowDepthFill * smoothstep( 0.0, 0.10, uSnowAccumulation ), 0.0, 1.0 );

  if ( mvxSnowMask > 0.002 ) {
    float snowPillow = mvxNoise3( mvxPos * 5.0 ) * 0.62 + snowGranuleMid * 0.38;
    mvxReliefH = mix( mvxReliefH, ( snowPillow - 0.45 ) * 0.0105 * snowLod, mvxSnowMask * 0.80 );
    mvxReliefH += mvxSnowMask * ( 1.0 - mvxSnowMask ) * 0.0145 * snowLod;

    float snowLightMix = clamp( mvxRawAO * 0.64 + mvxWN.y * 0.36 - mvxGradCrease * 0.18, 0.0, 1.0 );
    vec3 snowSkyShadow = vec3( 0.55, 0.68, 0.86 );
    vec3 snowSunWhite = vec3( 0.82, 0.86, 0.91 );
    vec3 snowAlbedo = mix( snowSkyShadow, snowSunWhite, snowLightMix );

    float snowCrystalSparkle = 0.0;
    if ( snowLod > 0.06 ) {
      vec3 quantView = floor( normalize( cameraPosition - vWorldPos ) * 16.0 );
      float sparklePhase = floor( uSeasonTime * 2.4 ) * 0.013;
      float sparkleHash = mvxHash31( floor( mvxPos / 0.030 ) + quantView * 0.37 + vec3( sparklePhase ) );
      snowCrystalSparkle = smoothstep( 0.958, 0.997, sparkleHash ) * mvxSnowMask * snowLod;
    }

    diffuseColor.rgb = mix( diffuseColor.rgb, snowAlbedo, mvxSnowMask );
    mvxMetal *= ( 1.0 - mvxSnowMask * 0.92 );
    mvxTargetMetal *= ( 1.0 - mvxSnowMask * 0.92 );
    mvxTargetRough = mix( mvxTargetRough, clamp( 0.70 - snowCrystalSparkle * 0.36, 0.20, 0.82 ), mvxSnowMask );
    mvxSurfaceCrevice *= ( 1.0 - mvxSnowMask * 0.76 );
    mvxSubsurfaceMask = mix( mvxSubsurfaceMask, 0.68, mvxSnowMask );
    mvxSlopeSpecMask = max( mvxSlopeSpecMask, snowCrystalSparkle * 0.85 );
    totalEmissiveRadiance += vec3( 0.014, 0.022, 0.035 ) * mvxSnowMask + vec3( 0.24, 0.29, 0.38 ) * snowCrystalSparkle;
  }
}

// Windward vertical rock & timber hoarfrost rime crystals during heavy winter snow / alpine blizzard
if ( uFrostRimIntensity > 0.22 && mvxSnowMask < 0.72 && mvxMatte > 0.15 ) {
  float mvxWindwardSide = clamp( ( mvxWN.x * 0.62 - mvxWN.z * 0.54 ) * 0.5 + 0.5, 0.0, 1.0 );
  float mvxVertWallFrost = ( 1.0 - smoothstep( 0.38, 0.74, abs( mvxWN.y ) ) ) * mvxWindwardSide;
  float mvxRimeNoise = mvxNoise3( mvxPos * 12.5 + vec3( 1.9, 0.4, 2.7 ) );
  float mvxRimeDust = smoothstep( 0.52, 0.86, mvxRimeNoise + uFrostRimIntensity * 0.18 )
    * mvxVertWallFrost
    * clamp( uFrostRimIntensity, 0.0, 1.0 )
    * ( 1.0 - mvxSnowMask )
    * smoothstep( 0.30, 0.92, mvxRawAO );
  if ( mvxRimeDust > 0.004 ) {
    diffuseColor.rgb = mix( diffuseColor.rgb, vec3( 0.68, 0.78, 0.89 ), mvxRimeDust * 0.54 );
    mvxTargetRough = mix( mvxTargetRough, 0.48, mvxRimeDust * 0.55 );
    mvxGlazeFresnelMask = max( mvxGlazeFresnelMask, mvxRimeDust * 0.42 );
  }
}

// =========================================================================
// V18-4. RAIN PUDDLE SPECULAR GLOSS, VERTICAL WET CLIFF STREAKS & RIPPLES (uSurfaceWetness)
// =========================================================================
float mvxRawWetInput = clamp( max( uSurfaceWetness, uWetnessGloss ), 0.0, 1.0 );
mvxWetEff = clamp( mvxRawWetInput * ( 1.0 - mvxSnowMask * 0.88 ), 0.0, 1.0 );
if ( mvxWetEff > 0.002 ) {
  float upwardWetExposure = smoothstep( 0.25, 0.95, mvxWN.y );
  // Vertical monsoon rain runoff streaks along rock cliffs & dressed masonry walls
  float vertCliffMask = ( 1.0 - smoothstep( 0.32, 0.72, abs( mvxWN.y ) ) ) * mvxMatte;
  float runoffWave = mvxNoise2( vec2( ( vWorldPos.x + vWorldPos.z ) * 3.4, vWorldPos.y * 0.85 - uSeasonTime * 0.55 ) );
  float vertWetRunoff = smoothstep( 0.36, 0.78, runoffWave ) * vertCliffMask * mvxWetEff;
  // Wet porous stone, slate roofs, timber & soil darken richly while preserving a clean dark-stone readability toe
  float wetDarken = mix( 1.0, mix( 0.73, 0.61, upwardWetExposure ), mvxWetEff * mvxMatte * 0.86 );
  vec3 wetRichCol = pow( max( diffuseColor.rgb, vec3( 0.0001 ) ), vec3( 1.07 ) ) * 1.06;
  vec3 darkenedWetCol = mix( diffuseColor.rgb, wetRichCol, mvxWetEff * mvxMatte * 0.42 ) * wetDarken;
  // Prevent monsoon wet darkening from crushing low-albedo basalt/slate below readable mineral floor
  vec3 wetMineralToe = vec3( 0.016, 0.020, 0.026 ) * ( mvxWetEff * mvxMatte );
  diffuseColor.rgb = max( darkenedWetCol, min( diffuseColor.rgb, wetMineralToe ) );
  mvxGlazeFresnelMask = max( mvxGlazeFresnelMask, vertWetRunoff * 0.62 );
  mvxSlopeSpecMask = max( mvxSlopeSpecMask, vertWetRunoff * 0.54 );

  // Upward horizontal micro-voxel surfaces (street flagstones, pitched roof tiles, rock ledges)
  float horizWetSurface = smoothstep( 0.54, 0.94, mvxWN.y ) * mvxMatte;
  float flatPuddleZone = smoothstep( 0.84, 0.98, mvxWN.y ) * mvxMatte;
  float puddleField = mvxNoise2( vWorldPos.xz * 0.54 + vec2( 2.3, 4.9 ) ) * 0.68
    + mvxNoise2( vWorldPos.xz * 1.65 + vec2( 6.1, 1.7 ) ) * 0.32;
  mvxPuddleMask = smoothstep( 0.44, 0.70, puddleField ) * flatPuddleZone * mvxWetEff;
  float rainImpactMask = clamp( max( mvxPuddleMask, horizWetSurface * mvxWetEff * 0.68 ), 0.0, 1.0 );

  if ( rainImpactMask > 0.01 && mvxMidLod > 0.05 ) {
    // Layer A: Primary concentric raindrop impact rings (0.52m cells)
    vec2 pCellA = floor( vWorldPos.xz * 1.92 );
    vec2 pLocalA = fract( vWorldPos.xz * 1.92 ) - 0.5;
    float rSeedA = mvxHash21( pCellA );
    float ringAgeA = fract( uSeasonTime * ( 1.38 + rSeedA * 0.78 ) + rSeedA * 7.13 );
    vec2 dropCenterA = ( vec2( rSeedA, fract( rSeedA * 13.7 ) ) - 0.5 ) * 0.34;
    float rDistA = length( pLocalA - dropCenterA );
    float ringDeltaA = rDistA - ringAgeA * 0.45;
    float rippleWaveA = sin( ringDeltaA * 54.0 )
      * exp( -abs( ringDeltaA ) * 21.0 )
      * ( 1.0 - ringAgeA );
    float crestRingA = ( 1.0 - smoothstep( 0.0, 0.036, abs( ringDeltaA ) ) ) * ( 1.0 - ringAgeA );

    // Layer B: Secondary offset raindrop micro-rings (0.31m cells) for dense downpour liveliness
    vec2 pCellB = floor( vWorldPos.xz * 3.25 + vec2( 0.41, 0.63 ) );
    vec2 pLocalB = fract( vWorldPos.xz * 3.25 + vec2( 0.41, 0.63 ) ) - 0.5;
    float rSeedB = mvxHash21( pCellB + vec2( 19.3, 7.7 ) );
    float ringAgeB = fract( uSeasonTime * ( 1.72 + rSeedB * 0.85 ) + rSeedB * 11.4 );
    vec2 dropCenterB = ( vec2( rSeedB, fract( rSeedB * 17.3 ) ) - 0.5 ) * 0.30;
    float rDistB = length( pLocalB - dropCenterB );
    float ringDeltaB = rDistB - ringAgeB * 0.42;
    float rippleWaveB = sin( ringDeltaB * 58.0 )
      * exp( -abs( ringDeltaB ) * 24.0 )
      * ( 1.0 - ringAgeB ) * 0.72;
    float crestRingB = ( 1.0 - smoothstep( 0.0, 0.042, abs( ringDeltaB ) ) ) * ( 1.0 - ringAgeB ) * 0.75;

    float combinedWave = rippleWaveA + rippleWaveB;
    float rainFade = clamp( mvxMidLod, 0.0, 1.0 );
    mvxReliefH += combinedWave * 0.0056 * rainImpactMask * rainFade;
    mvxWetRippleSpec = clamp( max( crestRingA, crestRingB ) * rainImpactMask * rainFade, 0.0, 1.0 );
  }

  vec3 puddleSkySheen = mix( uSkyBounceColor * 0.24, vec3( 0.14, 0.20, 0.28 ), 0.55 )
    + vec3( 0.26, 0.32, 0.44 ) * uLightningFlash;
  diffuseColor.rgb = mix( diffuseColor.rgb, puddleSkySheen, mvxPuddleMask * 0.36 );
  mvxTargetRough = clamp(
    mvxTargetRough - mvxWetEff * ( 0.30 + 0.22 * upwardWetExposure ) - mvxPuddleMask * 0.24 - mvxWetRippleSpec * 0.12,
    0.08,
    0.96
  );
  mvxTargetMetal = clamp( mvxTargetMetal + mvxWetEff * 0.13 * ( 1.0 - mvxMetal ), 0.0, 0.95 );
  mvxGlazeFresnelMask = max( mvxGlazeFresnelMask, clamp( horizWetSurface * mvxWetEff * 0.58 + mvxPuddleMask * 0.86, 0.0, 1.0 ) );
  mvxSlopeSpecMask = max( mvxSlopeSpecMask, mvxWetRippleSpec * 0.95 );
}

if ( uLightningFlash > 0.002 ) {
  float skyExpose = clamp( mvxWN.y * 0.55 + 0.45, 0.0, 1.0 );
  totalEmissiveRadiance += vec3( 0.055, 0.078, 0.12 ) * ( uLightningFlash * skyExpose * ( 0.45 + 0.55 * mvxWetEff ) );
}

// V15. HOSTILE TERRITORY SURFACE GLOOM: WITHERED COLD FOLIAGE SUPPRESSION & CARVED MASONRY CLARITY (exact no-op at 0.0)
// Note: True magma rivers, altar braziers & undead soul-crystals render exclusively via createVoxelEmissiveMaterial (chunk_emissive).
// Solid terrain/foliage/stone meshes NEVER promote yellow/orange/green voxels into fake self-emissive glow.
if ( uHostileSurfaceGloom > 0.001 ) {
  float mvxGloomRaw = clamp( uHostileSurfaceGloom, 0.0, 1.0 );
  vec3 mvxChkSrgb = pow( max( diffuseColor.rgb, vec3( 0.0001 ) ), vec3( 0.4545 ) );
  float mvxChkMax = max( mvxChkSrgb.r, max( mvxChkSrgb.g, mvxChkSrgb.b ) );
  float mvxChkMin = min( mvxChkSrgb.r, min( mvxChkSrgb.g, mvxChkSrgb.b ) );
  float mvxChkSat = ( mvxChkMax - mvxChkMin ) / max( mvxChkMax, 0.001 );

  // 1) Detect all solid foliage (autumn yellow/orange crowns, green willow tendrils, conifers, turf) & warm light bark
  float mvxWarmTreeCrownOrBark = smoothstep( 0.34, 0.62, mvxChkSat )
    * smoothstep( 1.25, 2.05, mvxChkSrgb.r / max( mvxChkSrgb.b, 0.01 ) )
    * smoothstep( 2.2, 4.5, vWorldPos.y )
    * mvxMatte
    * ( 1.0 - mvxSnowMask );
  float mvxHostileVegMask = clamp(
    max( max( mvxFoliageWeight, mvxBroadleafCanopy ), max( mvxGreenVeg, mvxWarmTreeCrownOrBark ) ),
    0.0,
    1.0
  ) * mvxMatte;

  // Desaturate & cool-darken background trees into brooding low-luminance haunted woods so they never outshine dark citadels
  float mvxPreGloomLum = dot( diffuseColor.rgb, vec3( 0.2126, 0.7152, 0.0722 ) );
  vec3 mvxWitheredAshWood = vec3( mvxPreGloomLum ) * vec3( 0.70, 0.77, 0.89 );
  diffuseColor.rgb = mix( diffuseColor.rgb, mvxWitheredAshWood, mvxGloomRaw * mvxHostileVegMask * 0.70 );
  diffuseColor.rgb *= mix( 1.0, 0.46, mvxGloomRaw * mvxHostileVegMask );
  mvxSubsurfaceMask *= ( 1.0 - mvxGloomRaw * 0.86 );

  // 2) Moderate cold-slate desaturation on corrupted non-vegetated soil & natural ground
  float mvxHostileSoilMask = clamp( mvxNaturalSurfaceWeight - mvxHostileVegMask, 0.0, 1.0 ) * mvxMatte * ( 1.0 - mvxSnowMask * 0.75 );
  vec3 mvxCorruptedSlate = vec3( mvxPreGloomLum ) * vec3( 0.80, 0.85, 0.96 );
  diffuseColor.rgb = mix( diffuseColor.rgb, mvxCorruptedSlate, mvxGloomRaw * mvxHostileSoilMask * 0.42 );
  diffuseColor.rgb *= mix( 1.0, 0.84, mvxGloomRaw * mvxHostileSoilMask );

  // 3) Architectural Carved Masonry, Gothic Arches, Obsidian Battlements & Ironwork Readability Lift:
  // Prevent near-black authored obsidian/slate stone (sRGB < 0.22) from multiplying into pitch-black silhouettes,
  // while keeping mortar kerfs & deep joints crisp so every stone block, arch & iron bar reads clearly in gloom.
  float mvxArchSolidMask = clamp( 1.0 - max( mvxNaturalSurfaceWeight, mvxHostileVegMask ), 0.0, 1.0 );
  float mvxDarkMasonryMask = ( 1.0 - smoothstep( 0.006, 0.058, mvxPreGloomLum ) )
    * mvxArchSolidMask
    * ( 1.0 - mvxVoxelKerf * 0.88 );
  vec3 mvxCarvedSlateFloor = mix(
    vec3( 0.038, 0.042, 0.050 ),
    diffuseColor.rgb * 2.25 + vec3( 0.026, 0.030, 0.038 ),
    0.52
  );
  diffuseColor.rgb = mix(
    diffuseColor.rgb,
    max( diffuseColor.rgb, mvxCarvedSlateFloor ),
    mvxDarkMasonryMask * mvxGloomRaw * 0.88
  );
  mvxSlopeSpecMask = max( mvxSlopeSpecMask, mvxArchSolidMask * mvxGloomRaw * 0.34 );
}`
      )
      .replace(
        '#include <roughnessmap_fragment>',
        `#include <roughnessmap_fragment>
roughnessFactor = clamp( mvxTargetRough * ( roughness / 0.80 ), 0.10, 0.98 );`
      )
      .replace(
        '#include <metalnessmap_fragment>',
        `#include <metalnessmap_fragment>
metalnessFactor = clamp( max( metalnessFactor, mvxTargetMetal ), 0.0, 0.95 );`
      )
      .replace(
        '#include <normal_fragment_maps>',
        `#include <normal_fragment_maps>
vec3 mvxDpdx = dFdx( vViewPosition );
vec3 mvxDpdy = dFdy( vViewPosition );
float mvxDhdX = dFdx( mvxReliefH );
float mvxDhdY = dFdy( mvxReliefH );
if ( mvxMacroLod > 0.002 && ( abs( mvxDhdX ) + abs( mvxDhdY ) ) > 1e-7 ) {
  vec3 mvxR1 = cross( mvxDpdy, normal );
  vec3 mvxR2 = cross( normal, mvxDpdx );
  float mvxDet = dot( mvxDpdx, mvxR1 );
  if ( abs( mvxDet ) > 1e-7 ) {
    vec3 mvxSurfGrad = sign( mvxDet ) * ( mvxDhdX * mvxR1 + mvxDhdY * mvxR2 );
    normal = normalize( abs( mvxDet ) * normal - mvxSurfGrad );
  }
}`
      )
      .replace(
        '#include <aomap_fragment>',
        `#include <aomap_fragment>
// =========================================================================
// V14-5. DEEP CHIAROSCURO, POWER-1.85 CAVITY AO, DOWNWARD SOFFIT SHADE,
//        COOL CERULEAN BACK-SHADOW SPLIT & MATERIAL FRESNEL / SSS OPTICS
// =========================================================================
{
  float mvxGloom = clamp( uHostileSurfaceGloom, 0.0, 1.0 );
  float mvxContrast = clamp( uShadowContrast, 0.0, 2.5 );
  float mvxAmbFloor = clamp( uAmbientShadowFloor * mix( 1.0, 1.24, mvxGloom ), 0.08, 0.65 );

  // 1) Deep Contact & Crevice Cavity AO: pow(clamp(vAO, 0.0, 1.0), 1.85) preserving crisp mortar/corner crevices
  float mvxAoExponent = mix( 1.0, 1.85, clamp( mvxContrast, 0.0, 1.6 ) );
  float mvxCurvedAO = pow( mvxRawAO, mvxAoExponent );
  float mvxArchCornerFloor = clamp( mvxAmbFloor * mix( 0.83, 1.02, mvxGloom ), 0.14, 0.46 );
  float mvxOrganicCornerFloor = clamp( mvxAmbFloor * 1.00, 0.16, 0.48 );
  float mvxCornerFloor = mix( mvxOrganicCornerFloor, mvxArchCornerFloor, mvxArchCreviceWeight );
  float mvxVertexCavityAO = mix( mvxCornerFloor, 1.0, mvxCurvedAO );
  float mvxCreviceOcc = 1.0 - clamp( mvxSurfaceCrevice * 0.34 * clamp( mvxContrast, 0.0, 1.45 ), 0.0, 0.46 );
  float mvxFinalAO = clamp( mvxVertexCavityAO * mvxCreviceOcc, mix( 0.18, 0.24, mvxGloom * mvxArchCreviceWeight ), 1.0 );

  // 2) Resolve World-Space Primary Sun Direction
  vec3 mvxPerturbedWN = normalize( inverseTransformDirection( normal, viewMatrix ) );
  vec3 mvxSunDirW = normalize( uSunDirection );
  #if NUM_DIR_LIGHTS > 0
    if ( uHasCustomSunDir < 0.5 ) {
      mvxSunDirW = normalize( inverseTransformDirection( directionalLights[ 0 ].direction, viewMatrix ) );
    }
  #endif

  float mvxGeoNdotSun = dot( mvxWN, mvxSunDirW );
  float mvxPertNdotSun = dot( mvxPerturbedWN, mvxSunDirW );

  // 3) Downward-Facing Floating-Island Underbelly / Roof Eave / Bridge Soffit Shading (gentle volumetric turn, zero black crush)
  float mvxDownMask = smoothstep( -0.10, -0.58, mvxWN.y );
  float mvxDownTarget = mix( 0.78, 0.66, smoothstep( -0.25, -0.96, mvxWN.y ) );
  float mvxSoffitAtten = mix( 1.0, mvxDownTarget, mvxDownMask * clamp( mvxContrast, 0.0, 1.35 ) );

  // 4) Backlit Cliff Risers, Canyon Steps & Curtain Walls (dot(N, sunDir) <= 0.0) -> Translucent Cerulean Sky Shadow
  float mvxAlbedoLum = max( dot( diffuseColor.rgb, vec3( 0.2126, 0.7152, 0.0722 ) ), 0.025 );
  float mvxDirectLum = dot( reflectedLight.directDiffuse, vec3( 0.2126, 0.7152, 0.0722 ) );
  float mvxDirectRatio = mvxDirectLum / mvxAlbedoLum;

  // Differentiate grazing lateral cliffs (dot ~ -0.15) from anti-solar back cliffs (dot <= -0.55) for crisp 3D volume turn
  float mvxBackSideT = smoothstep( 0.06, -0.56, mvxGeoNdotSun );
  float mvxCastShadowT = smoothstep( 0.03, 0.22, mvxGeoNdotSun )
    * ( 1.0 - smoothstep( 0.08, 0.38, mvxDirectRatio ) );
  float mvxShadeDepth = clamp( max( mvxBackSideT, mvxCastShadowT * 0.88 ), 0.0, 1.0 );

  // Preserve full sky-dome indirect luminance in shadow while shifting chroma cool-cerulean (never crushing indirect fill!)
  float mvxBaseShadeTarget = clamp( mix( 0.90, 0.76, mvxBackSideT ) * ( uAmbientShadowFloor / 0.24 ), 0.56, 0.98 );
  float mvxHostileShadeTarget = mix( 0.88, 0.74, mvxBackSideT );
  float mvxShadeIndirectTarget = mix( mvxBaseShadeTarget, mvxHostileShadeTarget, mvxGloom );
  float mvxShadeIndirectScale = mix( 1.0, mvxShadeIndirectTarget, mvxShadeDepth * clamp( mvxContrast, 0.0, 1.35 ) );

  float mvxEclipseW = clamp( uEclipseTint, 0.0, 1.0 );
  vec3 mvxEclipseCoronalHue = mix( vec3( 0.96, 0.42, 0.48 ), uEclipseCrimsonColor * 1.18, 0.55 );
  vec3 mvxTargetColdShadowCol = mix( vec3( 0.78, 0.87, 1.03 ), vec3( 0.82, 0.90, 1.05 ), mvxGloom * 0.75 );
  mvxTargetColdShadowCol = mix( mvxTargetColdShadowCol, mvxEclipseCoronalHue, mvxEclipseW * 0.62 );
  vec3 mvxCoolSkyShadowTint = mix(
    vec3( 1.0 ),
    mvxTargetColdShadowCol,
    clamp( mvxShadeDepth * clamp( 0.84 * mvxContrast, 0.0, 1.0 ), 0.0, 1.0 )
  );

  // V18 Multi-Azimuth Horizontal Sky-Horizon Bounce + Warm Ground Albedo Indirect Fill + Shadowed Albedo Floor:
  float mvxSkyFacing = smoothstep( -0.82, 0.96, mvxPerturbedWN.y );
  float mvxUnderBellyMask = smoothstep( 0.22, -0.88, mvxPerturbedWN.y );
  float mvxAntiSunWrap = smoothstep( 0.36, -0.78, mvxPertNdotSun );
  vec3 mvxHemiSplitTint = mix( vec3( 0.94, 0.91, 0.90 ), vec3( 0.97, 1.00, 1.05 ), mvxSkyFacing );

  reflectedLight.indirectDiffuse *= mvxFinalAO * mvxSoffitAtten * mvxShadeIndirectScale * mvxCoolSkyShadowTint * mvxHemiSplitTint;

  // 4A) Horizontal Sky-Horizon Bounce (abs(N.x) + abs(N.z) Vertical Rock Cliff, Canyon Riser & Fortress Wall Compensation):
  // Differentiates orthogonal lateral cliff planes via cross-sun azimuth warm/cool scatter so 90-deg shadow corners stay crisp
  float mvxWrapStr = clamp( uHemiWrapStrength, 0.0, 2.2 );
  float mvxHorizStr = clamp( uHorizonBounceStrength, 0.0, 2.5 );
  float mvxGroundStr = clamp( uGroundBounceStrength, 0.0, 2.5 );

  float mvxVertWallWeight = clamp( ( abs( mvxPerturbedWN.x ) + abs( mvxPerturbedWN.z ) ) * 0.78, 0.0, 1.0 )
    * ( 1.0 - smoothstep( 0.64, 0.96, abs( mvxPerturbedWN.y ) ) );
  vec3 mvxSunRightXZ = normalize( vec3( -mvxSunDirW.z, 0.0, mvxSunDirW.x ) + vec3( 1e-4, 0.0, 0.0 ) );
  float mvxLateralAzimuth = dot( mvxPerturbedWN, mvxSunRightXZ ) * 0.5 + 0.5;
  vec3 mvxAzimuthTempSplit = mix( vec3( 0.89, 0.97, 1.08 ), vec3( 1.06, 0.99, 0.91 ), mvxLateralAzimuth );
  vec3 mvxEffSkyBounceCol = mix( max( uSkyBounceColor, vec3( 0.32, 0.42, 0.56 ) ), vec3( 0.64, 0.79, 0.96 ), 0.34 );
  mvxEffSkyBounceCol = mix( mvxEffSkyBounceCol, mvxEclipseCoronalHue, mvxEclipseW * 0.65 );

  vec3 mvxZenithSkyWrap = mvxEffSkyBounceCol
    * ( ( 0.062 + 0.072 * mvxAntiSunWrap ) * ( 0.38 + 0.62 * mvxSkyFacing ) * mvxWrapStr );
  vec3 mvxHorizCliffWrap = mvxEffSkyBounceCol * mvxAzimuthTempSplit
    * ( ( 0.125 + 0.115 * mvxAntiSunWrap ) * mvxVertWallWeight * mvxHorizStr );

  // 4B) Warm Ground Albedo Indirect Uplift (Floating-Island Underbellies N.y < 0, Bridge Vaults & Deep Roof Eaves):
  float mvxHighIslandScatter = smoothstep( 16.0, 58.0, vWorldPos.y );
  vec3 mvxWarmEarthAlbedo = max( uGroundBounceColor * 2.40, vec3( 0.28, 0.22, 0.17 ) );
  vec3 mvxGroundUpliftCol = mix(
    mvxWarmEarthAlbedo,
    mix( mvxWarmEarthAlbedo, mvxEffSkyBounceCol * 0.76, 0.40 ),
    mvxHighIslandScatter
  );
  mvxGroundUpliftCol = mix( mvxGroundUpliftCol, uEclipseCrimsonColor * 0.58, mvxEclipseW * 0.48 );
  vec3 mvxGroundWrapEnergy = mvxGroundUpliftCol
    * ( ( 0.155 + 0.115 * smoothstep( -0.04, -0.92, mvxWN.y ) ) * mvxUnderBellyMask * mvxGroundStr );

  reflectedLight.indirectDiffuse += diffuseColor.rgb
    * ( mvxZenithSkyWrap + mvxHorizCliffWrap + mvxGroundWrapEnergy )
    * mvxFinalAO;

  // 4C) Allow Non-Shadow-Casting Backlight Cool-Blue Sky Fill DirectionalLight to Sculpt Backlit Cliffs & Walls:
  if ( mvxGeoNdotSun <= 0.04 ) {
    vec3 mvxViewCheck = normalize( vViewPosition );
    float mvxEdgeFres = pow( 1.0 - clamp( dot( normal, mvxViewCheck ), 0.0, 1.0 ), 2.3 );
    float mvxArchRidgeMask = clamp(
      ( mvxEdgeFres * 1.12 + smoothstep( 0.72, 0.99, mvxRawAO ) * 0.42 ) * mvxArchCreviceWeight,
      0.0,
      1.0
    );
    float mvxCoolFillRatio = smoothstep(
      0.86,
      1.12,
      reflectedLight.directDiffuse.b / max( reflectedLight.directDiffuse.r, 0.0001 )
    );
    float mvxBackFillFloor = mix( 0.80, mix( 0.86, 1.0, mvxArchRidgeMask ), mvxGloom );
    float mvxBackRimDamp = mix(
      1.0,
      mvxBackFillFloor,
      smoothstep( 0.04, -0.32, mvxGeoNdotSun ) * mvxCoolFillRatio * ( 1.0 - mvxGloom * 0.70 )
    );
    reflectedLight.directDiffuse *= mix( mvxSoffitAtten, 1.0, 0.45 + mvxGloom * 0.35 ) * mvxBackRimDamp;
    vec3 mvxBackFillTint = mix( vec3( 0.84, 0.92, 1.04 ), mvxEclipseCoronalHue, mvxEclipseW * 0.65 );
    reflectedLight.directDiffuse *= mix( vec3( 1.0 ), mvxBackFillTint, mvxCoolFillRatio * ( 0.55 - 0.35 * mvxGloom ) );
  }

  // 4D) Universal Shadowed Albedo Floor & Backlit Micro-Voxel Bevel / Sedimentary Strata Readability Guarantee:
  // Guarantees non-emissive rock cliffs, dirt risers, fortress masonry & floating-island undersides NEVER crush
  // into #000000~#080808 black blocks, while preserving pow(vAO, 1.85) contact crevices & mortar joints!
  {
    float mvxFloorParam = clamp( uShadowedAlbedoFloor, 0.04, 0.55 );
    float mvxCavityPreserve = mix( 0.28, 1.0, mvxFinalAO )
      * ( 1.0 - mvxSurfaceCrevice * 0.52 )
      * ( 1.0 - mvxVoxelKerf * 0.58 );
    vec3 mvxShadowFloorTint = mix(
      mvxEffSkyBounceCol * mvxAzimuthTempSplit * 1.08,
      mvxGroundUpliftCol * 1.95,
      mvxUnderBellyMask * 0.56
    );
    vec3 mvxChromaNorm = diffuseColor.rgb / max( max( diffuseColor.r, max( diffuseColor.g, diffuseColor.b ) ), 0.035 );
    vec3 mvxDarkMineralToe = mix( vec3( 0.015, 0.018, 0.024 ), mvxChromaNorm * 0.022, 0.55 ) * mvxMatte;
    vec3 mvxMinShadowDiffuse = (
      diffuseColor.rgb * ( 0.24 + 0.74 * mvxFloorParam )
      + mvxDarkMineralToe
    ) * mvxShadowFloorTint * mvxCavityPreserve;

    // Subtle sky-rim catchlight along backlit micro-voxel cliff ledges, stone chisel lips & strata bands
    if ( mvxShadeDepth > 0.12 ) {
      vec3 mvxViewSh = normalize( vViewPosition );
      float mvxShFres = pow( 1.0 - clamp( dot( normal, mvxViewSh ), 0.0, 1.0 ), 2.35 );
      float mvxStrataCatch = ( mvxSlopeSpecMask * 0.48 + mvxShFres * 0.52 )
        * smoothstep( 0.42, 0.95, mvxFinalAO )
        * mvxShadeDepth;
      reflectedLight.indirectSpecular += mvxEffSkyBounceCol * ( 0.038 * mvxStrataCatch * mvxWrapStr );
    }

    vec3 mvxPreFloorDiff = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
    reflectedLight.indirectDiffuse += max( vec3( 0.0 ), mvxMinShadowDiffuse - mvxPreFloorDiff );
  }

  // Deepen direct diffuse inside tight contact crevices & mortar grooves even on sunlit faces
  float mvxDirectCavity = mix( 0.28, 1.0, smoothstep( 0.16, 0.82, mvxFinalAO ) );
  reflectedLight.directDiffuse *= mvxDirectCavity;

  float mvxSpecCavityOcc = mix( 0.18, 1.0, smoothstep( 0.18, 0.86, mvxFinalAO ) )
    * ( 1.0 - mvxVoxelKerf * 0.65 )
    * mvxSoffitAtten;
  reflectedLight.indirectSpecular *= mvxSpecCavityOcc * mix( 1.0, 0.48, mvxShadeDepth );
  reflectedLight.directSpecular *= mvxSpecCavityOcc;

  // 5) Warm Golden Sunlit Key, Canopy Subsurface Wrap & Material-Specific Fresnel Specular Highlights
  float mvxSunLitMask = smoothstep( 0.03, 0.26, mvxPertNdotSun ) * ( 1.0 - mvxCastShadowT * 0.88 );
  float mvxSunHeadroom = 1.0 - smoothstep( 0.48, 0.80, mvxDirectLum );

  // Warm sunlit diffuse richness on unshadowed sun-facing surfaces
  vec3 mvxWarmKeyBoost = diffuseColor.rgb * vec3( 0.088, 0.064, 0.028 )
    * ( mvxSunLitMask * mvxSunHeadroom * smoothstep( 0.25, 0.95, mvxFinalAO ) * ( 1.0 - mvxSnowMask * 0.70 ) );
  reflectedLight.directDiffuse += mvxWarmKeyBoost;

  #if NUM_DIR_LIGHTS > 0
    vec3 mvxViewDir = normalize( vViewPosition );
    vec3 mvxSunDirV = normalize( directionalLights[ 0 ].direction );
    vec3 mvxSunCol = directionalLights[ 0 ].color;

    float mvxNdotV = clamp( dot( normal, mvxViewDir ), 0.0, 1.0 );
    float mvxFresnel = pow( 1.0 - mvxNdotV, 3.2 );
    float mvxRidgeExposure = smoothstep( 0.42, 0.94, mvxFinalAO );

    // Canopy-edge & meadow turf Subsurface Wrap (warm-green transmitted sunlight glow)
    if ( mvxSubsurfaceMask > 0.01 ) {
      float mvxWrapTerm = clamp( ( mvxPertNdotSun + 0.38 ) / 1.38, 0.0, 1.0 );
      float mvxBackTransmit = pow( clamp( dot( -mvxViewDir, mvxSunDirV ) * 0.5 + 0.5, 0.0, 1.0 ), 2.1 );
      float mvxCanopyEdge = pow( 1.0 - mvxNdotV, 2.2 );
      float mvxSssEnergy = mvxSubsurfaceMask
        * ( 0.055 * mvxBackTransmit + 0.045 * mvxCanopyEdge * mvxWrapTerm )
        * ( 1.0 - mvxCastShadowT * 0.65 )
        * mvxRidgeExposure
        * mvxSunHeadroom;
      vec3 mvxWarmGreenSss = mix( diffuseColor.rgb * vec3( 1.15, 1.28, 0.72 ), vec3( 0.62, 0.90, 0.30 ), 0.34 );
      reflectedLight.directDiffuse += mvxWarmGreenSss * mvxSunCol * mvxSssEnergy;
    }

    // Bevel catchlights, oiled-timber warm sheen, glazed ceramic tile & forged-metal Fresnel reflections
    vec3 mvxHalfV = normalize( mvxSunDirV + mvxViewDir );
    float mvxNdotH = max( dot( normal, mvxHalfV ), 0.0 );
    float mvxSpecPower = mix( 18.0, 118.0, clamp( 1.0 - roughnessFactor, 0.0, 1.0 ) );
    float mvxSpecWeight = 0.012 * mvxSlopeSpecMask
      + 0.036 * mvxWoodSheenMask
      + ( 0.095 + 0.14 * mvxFresnel ) * mvxGlazeFresnelMask;
    float mvxMicroSpec = pow( mvxNdotH, mvxSpecPower )
      * mvxSpecWeight
      * mvxSunLitMask
      * mvxRidgeExposure
      * mvxSpecCavityOcc;

    vec3 mvxSpecTint = mix(
      vec3( 1.0, 0.93, 0.80 ),
      mix( vec3( 0.90, 0.95, 1.0 ), diffuseColor.rgb + vec3( 0.35 ), mvxMetal * 0.65 ),
      mvxGlazeFresnelMask
    );
    reflectedLight.directSpecular += mix( mvxSpecTint, mvxSunCol, 0.38 ) * mvxMicroSpec;

    // Subtle cool sky Fresnel rim sheen on glossy glazed roof tiles & forged metal
    if ( mvxGlazeFresnelMask > 0.02 ) {
      vec3 mvxSkyFresnelCol = vec3( 0.74, 0.84, 0.98 ) * ( 0.038 * mvxFresnel * mvxGlazeFresnelMask * mvxSpecCavityOcc );
      reflectedLight.indirectSpecular += mvxSkyFresnelCol * clamp( mvxPerturbedWN.y * 0.5 + 0.6, 0.15, 1.0 );
    }

    // Crisp 3D architectural normal-relief & grazing contour rim catchlight in somber hostile domains
    // Brings out Gothic flying buttresses, pointed stone arches, obsidian battlements & iron cages without flattening crevices
    if ( mvxGloom > 0.005 ) {
      float mvxArchMask = clamp( 1.0 - mvxNaturalSurfaceWeight, 0.0, 1.0 );
      float mvxGrazingRim = pow( 1.0 - mvxNdotV, 2.2 );
      float mvxUpwardChamfer = clamp( mvxPerturbedWN.y * 0.5 + 0.5, 0.0, 1.0 );
      float mvxSharpRidge = smoothstep( 0.56, 0.96, mvxRawAO )
        * ( mvxGrazingRim * 0.74 + 0.26 * mvxUpwardChamfer + 0.24 * mvxSlopeSpecMask )
        * mix( 0.22, 1.0, mvxArchMask )
        * mvxSpecCavityOcc;
      vec3 mvxColdIronContour = mix(
        vec3( 0.62, 0.74, 0.90 ),
        normalize( max( mvxSunCol, vec3( 0.08 ) ) ) * 0.78 + vec3( 0.24, 0.30, 0.38 ),
        0.48
      );
      reflectedLight.indirectSpecular += mvxColdIronContour * ( 0.115 * mvxGloom * mvxSharpRidge );
      reflectedLight.indirectDiffuse += diffuseColor.rgb * mvxColdIronContour * ( 0.32 * mvxGloom * mvxArchMask * mvxUpwardChamfer * smoothstep( 0.45, 0.95, mvxFinalAO ) );
    }
  #endif

  // 6) V18 Raindrop Concentric Micro-Ripple Specular Glints (visible under both sunlit showers & overcast downpours)
  if ( mvxWetRippleSpec > 0.004 ) {
    vec3 mvxViewWet = normalize( vViewPosition );
    float mvxWetFres = 0.25 + 0.75 * pow( 1.0 - clamp( dot( normal, mvxViewWet ), 0.0, 1.0 ), 2.2 );
    vec3 mvxRippleSkyHighlight = mix( max( uSkyBounceColor, vec3( 0.46, 0.60, 0.78 ) ), vec3( 0.88, 0.94, 1.0 ), 0.48 );
    reflectedLight.indirectSpecular += mvxRippleSkyHighlight * ( mvxWetRippleSpec * ( 0.16 + 0.14 * mvxWetFres ) * mvxSpecCavityOcc );
  }

  // 7) V18 Otherworld Mana Aurora Tide & Underground Giant Mushroom Spore Bioluminescent Micro-Rim (uManaSporeRim)
  if ( uManaSporeRim > 0.002 ) {
    float mvxSporeAmt = clamp( uManaSporeRim, 0.0, 1.0 );
    vec3 mvxViewSpore = normalize( vViewPosition );
    float mvxSporeNdotV = clamp( dot( normal, mvxViewSpore ), 0.0, 1.0 );
    float mvxSporeFresnel = pow( 1.0 - mvxSporeNdotV, 2.35 );

    // Drifting 3D bioluminescent aurora-spore phase + fine settled spore speckles on rims, foliage & overhang gills
    float mvxSporeWave = mvxNoise3(
      vWorldPos * 0.42 + vec3( sin( uSeasonTime * 0.32 ) * 0.45, -uSeasonTime * 0.24, cos( uSeasonTime * 0.27 ) * 0.45 )
    );
    float mvxSporeMicro = mvxNoise3( mvxPos * 11.5 + vec3( 0.0, -uSeasonTime * 0.18, 0.0 ) );
    float mvxSporeMote = smoothstep( 0.74, 0.96, mvxSporeMicro ) * clamp( mvxMidLod, 0.25, 1.0 );
    float mvxOverhangGill = smoothstep( 0.10, -0.72, mvxWN.y ) * 0.34;
    float mvxOrganicAffinity = mix( 0.56, 1.18, clamp( mvxFoliageWeight + mvxOverhangGill, 0.0, 1.0 ) );

    float mvxSporeEdgeMask = (
      mvxSporeFresnel * 0.68
      + smoothstep( 0.68, 0.98, mvxRawAO ) * mvxSlopeSpecMask * 0.32
      + mvxSporeMote * 0.42
    ) * mvxOrganicAffinity * smoothstep( 0.26, 0.90, mvxFinalAO ) * ( 1.0 - mvxVoxelKerf * 0.75 );

    // Smoothly shift between deep cerulean-azure (#2ec4ff), luminous mana-aqua (uManaSporeColor), and emerald-gold (#b6f264)
    vec3 mvxAzureSpore = vec3( 0.16, 0.72, 1.00 );
    vec3 mvxEmeraldGoldSpore = vec3( 0.52, 0.96, 0.44 );
    vec3 mvxBioPalette = mix(
      mix( mvxAzureSpore, uManaSporeColor, 0.58 ),
      mvxEmeraldGoldSpore,
      smoothstep( 0.32, 0.76, mvxSporeWave )
    );
    totalEmissiveRadiance += mvxBioPalette * ( mvxSporeAmt * mvxSporeEdgeMask * ( 0.14 + 0.10 * mvxShadeDepth ) );
  }

  // 8) V18 Demon-King Solar Eclipse Crimson Atmospheric Cast & Carved Stone Rim Clarity (uEclipseTint)
  if ( uEclipseTint > 0.002 ) {
    float mvxEcl = clamp( uEclipseTint, 0.0, 1.0 );
    vec3 mvxViewEcl = normalize( vViewPosition );
    float mvxEclRim = pow( 1.0 - clamp( dot( normal, mvxViewEcl ), 0.0, 1.0 ), 2.35 );
    vec3 mvxCoronaCol = mix( uEclipseCrimsonColor, vec3( 0.96, 0.32, 0.24 ), 0.35 );
    reflectedLight.directDiffuse = mix(
      reflectedLight.directDiffuse,
      reflectedLight.directDiffuse * mix( vec3( 1.0 ), vec3( 1.18, 0.58, 0.54 ), 0.76 ),
      mvxEcl
    );
    float mvxEclRidge = ( mvxEclRim * 0.72 + mvxSlopeSpecMask * 0.36 ) * smoothstep( 0.32, 0.95, mvxFinalAO );
    reflectedLight.indirectSpecular += mvxCoronaCol * ( 0.095 * mvxEcl * mvxEclRidge );
    reflectedLight.indirectDiffuse += diffuseColor.rgb * mvxCoronaCol * ( 0.14 * mvxEcl * mvxEclRim * smoothstep( 0.35, 0.92, mvxFinalAO ) );
  }

  // 9) V18 R5-03 Subterranean Delicious-in-Dungeon Bioluminescent Mycelium Normal-Edge Micro-Rim (uSubterraneanBiolumRim)
  //    & Cottage/Forge Warm Hearth Chiaroscuro Uplift (uSubterraneanWarmHearthBoost)
  if ( uSubterraneanBiolumRim > 0.002 || uSubterraneanWarmHearthBoost > 0.002 ) {
    vec3 mvxSubView = normalize( vViewPosition );
    float mvxSubNdotV = clamp( dot( normal, mvxSubView ), 0.0, 1.0 );
    float mvxSubFresnel = pow( 1.0 - mvxSubNdotV, 2.25 );
    float mvxTerraceLip = smoothstep( 0.62, 0.98, mvxRawAO )
      * ( mvxSlopeSpecMask * 0.68 + smoothstep( 0.25, 0.88, mvxPerturbedWN.y ) * ( 1.0 - smoothstep( 0.92, 0.995, mvxPerturbedWN.y ) ) * 0.55 );
    float mvxCavityGate = smoothstep( 0.24, 0.88, mvxFinalAO ) * ( 1.0 - mvxVoxelKerf * 0.82 );

    if ( uSubterraneanBiolumRim > 0.002 ) {
      float mvxBioAmt = clamp( uSubterraneanBiolumRim, 0.0, 1.4 );
      // Organic 3D filamentous mycelium veins clinging to damp cavern rock terrace edges & overhang gills
      float mvxHyphaeMacro = mvxNoise3( vWorldPos * 0.65 + vec3( 2.1, 0.7, 4.3 ) );
      float mvxHyphaeFine = mvxNoise3( mvxPos * 7.8 + vec3( 0.0, sin( uSeasonTime * 0.45 ) * 0.08, 0.0 ) );
      float mvxMyceliumVein = smoothstep( 0.36, 0.82, mvxHyphaeMacro * 0.58 + mvxHyphaeFine * 0.52 );
      float mvxOverhangSpore = smoothstep( 0.12, -0.75, mvxWN.y ) * 0.42;

      float mvxMyceliumRimMask = clamp(
        ( mvxSubFresnel * 0.58 + mvxTerraceLip * 0.54 + mvxOverhangSpore * 0.38 )
          * ( 0.42 + 0.72 * mvxMyceliumVein )
          * mvxCavityGate,
        0.0,
        1.0
      );

      vec3 mvxBioSecondary = mix( uSubterraneanBiolumColor, vec3( 0.46, 0.96, 0.68 ), 0.32 );
      vec3 mvxMyceliumTint = mix( uSubterraneanBiolumColor, mvxBioSecondary, smoothstep( 0.30, 0.78, mvxHyphaeMacro ) );
      // Strictly bounded below 0.93 bloom threshold so rock terraces stay crisp & never whiteout
      vec3 mvxBioRimRadiance = min(
        mvxMyceliumTint * ( mvxBioAmt * mvxMyceliumRimMask * ( 0.125 + 0.085 * mvxShadeDepth ) ),
        vec3( 0.26 )
      );
      totalEmissiveRadiance += mvxBioRimRadiance;
      reflectedLight.indirectSpecular += mvxMyceliumTint * ( 0.048 * mvxBioAmt * mvxMyceliumRimMask * mvxSpecCavityOcc );
    }

    if ( uSubterraneanWarmHearthBoost > 0.002 ) {
      float mvxHearthAmt = clamp( uSubterraneanWarmHearthBoost, 0.0, 1.5 );
      // Warm amber hearth radiance embraces timber beams, cottage walls & lower-hemisphere step risers,
      // contrasting cleanly against cool skylight/bioluminescent cavern tops without washing out dark crevices
      float mvxWarmAffinity = clamp(
        mvxWoodSheenMask * 0.85
          + ( 1.0 - mvxNaturalSurfaceWeight ) * 0.55
          + smoothstep( 0.45, -0.65, mvxPerturbedWN.y ) * 0.42,
        0.18,
        1.15
      );
      float mvxHearthPulse = 0.96 + 0.04 * sin( uSeasonTime * 2.3 + vWorldPos.x * 0.35 + vWorldPos.z * 0.29 );
      vec3 mvxHearthBounce = uSubterraneanHearthColor
        * ( 0.135 * mvxHearthAmt * mvxWarmAffinity * mvxHearthPulse * mvxCavityGate );
      reflectedLight.indirectDiffuse += diffuseColor.rgb * mvxHearthBounce;
      reflectedLight.indirectSpecular += uSubterraneanHearthColor
        * ( 0.032 * mvxHearthAmt * mvxWoodSheenMask * mvxSubFresnel * mvxSpecCavityOcc );
    }
  }
}`
      )
      .replace(
        '#include <fog_fragment>',
        `#ifdef USE_FOG
  float mvxBaseFogF = 0.0;
  #ifdef FOG_EXP2
    mvxBaseFogF = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
  #else
    mvxBaseFogF = smoothstep( fogNear, fogFar, vFogDepth );
  #endif
  float mvxValleyBand = exp( -max( vWorldPos.y - uHeightFogParams.x, 0.0 ) * uHeightFogParams.y );
  float mvxDistGate = smoothstep( 32.0, 155.0, vFogDepth ) * ( 1.0 - mvxBaseFogF * 0.84 );
  float mvxHeightMistF = clamp( mvxValleyBand * mvxDistGate * uHeightFogParams.z, 0.0, 0.56 );
  vec3 mvxEclFogTint = mix( uHeightFogColor, uEclipseCrimsonColor * 0.42, clamp( uEclipseTint, 0.0, 1.0 ) * 0.65 );
  vec3 mvxMistTint = mix( fogColor, mvxEclFogTint, clamp( ( 1.0 - mvxBaseFogF ) * 0.70, 0.0, 0.70 ) );
  float mvxCombinedFogF = clamp( mvxBaseFogF + mvxHeightMistF * ( 1.0 - mvxBaseFogF ), 0.0, 1.0 );
  vec3 mvxFinalFogCol = mix( mvxMistTint, fogColor, smoothstep( 0.52, 0.96, mvxBaseFogF ) );
  gl_FragColor.rgb = mix( gl_FragColor.rgb, mvxFinalFogCol, mvxCombinedFogF );
#endif`
      );
    patchLanternReceiver(shader, fires);
  };

  return material;
}

/**
 * Alias for `createVoxelPBRMaterial` supporting callers referencing `createVoxelStandardMaterial`.
 */
export const createVoxelStandardMaterial = createVoxelPBRMaterial;
export const createVoxelSolidMaterial = createVoxelPBRMaterial;

/**
 * V12 Wrought-Iron Lantern Warm Candle-Wick & Stained-Glass Soft-Glow Material (`ShaderMaterial`):
 * - Replaces flat 1.82x `MeshBasicMaterial` blocks with a physical lantern & leaded casement glass shader
 *   supporting `vertexColors: true` and `fog: true`.
 * - Uses local face coordinates and world normals to construct a compact warm amber candlewick core
 *   (peak HDR ~ 1.18, delicately grazing the 0.93 bloom threshold only at the tiny center wick),
 *   smooth radial attenuation across warm honey-amber stained glass toward deep copper-brown edges
 *   and dark wrought-iron frames/mullions, subtle desynchronized candle breathing, and distance fog.
 */
export function createVoxelEmissiveMaterial(overrides = {}) {
  const baseTint =
    overrides.color instanceof THREE.Color
      ? overrides.color.clone()
      : overrides.color !== undefined
        ? new THREE.Color(overrides.color)
        : new THREE.Color(1.0, 1.0, 1.0);
  const baseOpacity = typeof overrides.opacity === 'number' ? overrides.opacity : 1.0;
  const peakHdr = typeof overrides.peakHdr === 'number' ? overrides.peakHdr : 1.18;

  const uniforms = THREE.UniformsUtils.merge([
    THREE.UniformsLib.fog,
    {
      uTint: { value: baseTint },
      uOpacity: { value: baseOpacity },
      uPeakHdr: { value: peakHdr },
    },
  ]);
  // Preserve direct live uniform references after UniformsUtils.merge deep-clone
  uniforms.uTime = GLOBAL_SEASON_SHADER_UNIFORMS.uTime;
  uniforms.uHostileSurfaceGloom = GLOBAL_VOXEL_LIGHTING_UNIFORMS.uHostileSurfaceGloom;
  uniforms.uSubterraneanWarmHearthBoost =
    GLOBAL_SEASON_SHADER_UNIFORMS.uSubterraneanWarmHearthBoost;

  const material = new THREE.ShaderMaterial({
    uniforms,
    vertexColors: overrides.vertexColors ?? true,
    fog: overrides.fog ?? true,
    transparent: overrides.transparent ?? baseOpacity < 1.0,
    depthWrite: overrides.depthWrite ?? true,
    side: overrides.side ?? THREE.FrontSide,
    toneMapped: overrides.toneMapped ?? true,
    vertexShader: /* glsl */ `
      #include <common>
      #include <color_pars_vertex>
      #include <fog_pars_vertex>

      varying vec3 vWorldPos;
      varying vec3 vWorldNormal;
      varying vec3 vLocalPos;
      varying vec3 vLocalNormal;
      varying vec2 vFaceUv;

      void main() {
        #include <color_vertex>
        #include <beginnormal_vertex>
        #include <defaultnormal_vertex>
        #include <begin_vertex>
        #include <project_vertex>
        #include <fog_vertex>

        vec4 emWorld = vec4( transformed, 1.0 );
        vec3 emNorm = objectNormal;
        #ifdef USE_INSTANCING
          emWorld = instanceMatrix * emWorld;
          emNorm = mat3( instanceMatrix ) * emNorm;
        #endif
        vWorldPos = ( modelMatrix * emWorld ).xyz;
        vWorldNormal = normalize( mat3( modelMatrix ) * emNorm );
        vLocalPos = transformed;
        vLocalNormal = normalize( objectNormal );
        vFaceUv = uv;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      uniform float uHostileSurfaceGloom;
      uniform float uSubterraneanWarmHearthBoost;
      uniform vec3 uTint;
      uniform float uOpacity;
      uniform float uPeakHdr;

      #include <common>
      #include <color_pars_fragment>
      #include <fog_pars_fragment>

      varying vec3 vWorldPos;
      varying vec3 vWorldNormal;
      varying vec3 vLocalPos;
      varying vec3 vLocalNormal;
      varying vec2 vFaceUv;

      float emHash21( vec2 p ) {
        vec3 p3 = fract( vec3( p.xyx ) * vec3( 0.1031, 0.1030, 0.0973 ) );
        p3 += dot( p3, p3.yzx + 33.33 );
        return fract( ( p3.x + p3.y ) * p3.z );
      }

      float emHash31( vec3 p3 ) {
        p3 = fract( p3 * vec3( 0.1031, 0.1030, 0.0973 ) );
        p3 += dot( p3, p3.yxz + 33.33 );
        return fract( ( p3.x + p3.y ) * p3.z );
      }

      float emNoise2( vec2 p ) {
        vec2 i = floor( p );
        vec2 f = fract( p );
        f = f * f * ( 3.0 - 2.0 * f );
        float a = emHash21( i );
        float b = emHash21( i + vec2( 1.0, 0.0 ) );
        float c = emHash21( i + vec2( 0.0, 1.0 ) );
        float d = emHash21( i + vec2( 1.0, 1.0 ) );
        return mix( mix( a, b, f.x ), mix( c, d, f.x ), f.y );
      }

      void main() {
        vec3 rawIn = vec3( 1.0, 0.62, 0.22 );
        #if defined( USE_COLOR_ALPHA )
          rawIn = vColor.rgb;
        #elif defined( USE_COLOR )
          rawIn = vColor;
        #endif
        rawIn = max( rawIn * uTint, vec3( 0.001 ) );

        // Recover normalized chroma hue (undoing pre-baked 1.25x~1.28x vertex boost) while preserving corner AO
        float peakIn = max( rawIn.r, max( rawIn.g, rawIn.b ) );
        vec3 baseHue = rawIn / max( peakIn, 0.001 );
        float cornerShade = clamp( peakIn / 1.20, 0.68, 1.02 );

        vec3 N = normalize( vWorldNormal );
        vec3 locN = normalize( vLocalNormal );
        vec3 absLocN = abs( locN );
        vec3 V = normalize( cameraPosition - vWorldPos );
        float camDist = distance( cameraPosition, vWorldPos );
        float detailLod = 1.0 - smoothstep( 45.0, 95.0, camDist );

        // Resolve local in-face meter coordinates (greedy quad UVs are exact meter multiples 0..w*0.25)
        vec2 fallbackPlaneM = ( absLocN.y >= absLocN.x && absLocN.y >= absLocN.z )
          ? vLocalPos.xz
          : ( ( absLocN.x >= absLocN.z ) ? vLocalPos.zy : vLocalPos.xy );
        float uvDeriv = abs( dFdx( vFaceUv.x ) ) + abs( dFdy( vFaceUv.y ) ) + abs( dFdx( vFaceUv.y ) ) + abs( dFdy( vFaceUv.x ) );
        vec2 faceM = ( uvDeriv > 1e-6 ) ? vFaceUv : fallbackPlaneM;

        // Dual-scale wrought-iron lantern chamber (0.50m) + leaded stained-glass casement pane (0.25m)
        vec2 cell50 = fract( faceM / 0.50 );
        vec2 cell25 = fract( faceM / 0.25 );
        float edgeDist50 = min( min( cell50.x, 1.0 - cell50.x ), min( cell50.y, 1.0 - cell50.y ) ) * 0.50;
        float edgeDist25 = min( min( cell25.x, 1.0 - cell25.x ), min( cell25.y, 1.0 - cell25.y ) ) * 0.25;

        float footprintM = clamp( max( length( dFdx( faceM ) ), length( dFdy( faceM ) ) ), 0.001, 0.16 );
        float ironBezel50 = ( 1.0 - smoothstep( 0.005, 0.036 + footprintM * 0.35, edgeDist50 ) );
        float leadMullion25 = ( 1.0 - smoothstep( 0.0015, 0.012 + footprintM * 0.25, edgeDist25 ) ) * detailLod;
        float frameMask = clamp( max( ironBezel50, leadMullion25 * 0.68 ), 0.0, 1.0 );

        // Desynchronized per-fixture gentle candlewick breathing flicker
        vec3 fixtureId = floor( vWorldPos * 1.25 + vec3( 0.17 ) );
        float lampPhase = emHash31( fixtureId );
        float paneVar = emHash21( floor( faceM / 0.25 ) + fixtureId.xz * 0.41 );
        float candleBreathe = 1.0
          + 0.048 * sin( uTime * ( 3.0 + lampPhase * 1.5 ) + lampPhase * 6.28318 )
          + 0.024 * sin( uTime * ( 7.1 + lampPhase * 2.1 ) + paneVar * 6.28318 );

        // Lower-center warm amber candlewick hotspot (only compact center core touches 0.93 bloom threshold)
        vec2 wickVec50 = ( cell50 - vec2( 0.50, 0.43 ) ) * vec2( 1.0, 0.86 );
        vec2 wickVec25 = ( cell25 - vec2( 0.50, 0.45 ) ) * vec2( 1.0, 0.88 );
        float r50 = length( wickVec50 );
        float r25 = length( wickVec25 );

        float wickHot50 = exp( -r50 * r50 * 28.0 );
        float wickHot25 = exp( -r25 * r25 * 22.0 ) * ( 0.48 + 0.24 * paneVar );
        float wickCore = clamp( max( wickHot50, wickHot25 ) * ( 1.0 - frameMask * 0.90 ), 0.0, 1.0 );

        // Smooth glass radial falloff from warm honey center toward deep copper-brown perimeter
        float glassGlow50 = 1.0 - smoothstep( 0.05, 0.52, r50 );
        float glassGlow25 = 1.0 - smoothstep( 0.04, 0.54, r25 );
        float glassRadial = clamp( mix( glassGlow50, glassGlow25, 0.36 ), 0.0, 1.0 );

        // Subtle frosted stained-glass ripple texture & warm rose-honey pane variation
        float frostGrain = ( detailLod > 0.05 )
          ? ( emNoise2( faceM * 28.0 + vec2( paneVar * 4.7 ) ) - 0.5 ) * 0.075 * detailLod
          : 0.0;
        // Preserve eerie spectral phosgene-green / ice-cyan soul-fire hue without shifting green flames orange
        float spectralFlameMask = clamp(
          max(
            smoothstep( 1.08, 1.48, baseHue.g / max( baseHue.r, 0.04 ) ),
            smoothstep( 1.12, 1.52, baseHue.b / max( baseHue.r, 0.04 ) )
          ),
          0.0,
          1.0
        );
        vec3 warmPaneTarget = mix(
          baseHue * vec3( 1.03, 0.86, 0.70 ),
          mix( baseHue, vec3( 1.0, 0.74, 0.36 ), 0.24 ),
          paneVar
        );
        vec3 spectralPaneTarget = mix(
          baseHue * vec3( 0.72, 1.05, 0.96 ),
          mix( baseHue, vec3( 0.46, 1.0, 0.86 ), 0.28 ),
          paneVar
        );
        vec3 paneHue = mix( warmPaneTarget, spectralPaneTarget, spectralFlameMask );

        float hearthWarmLift = 1.0 + 0.20 * clamp( uSubterraneanWarmHearthBoost, 0.0, 1.4 ) * ( 1.0 - spectralFlameMask * 0.65 );
        float gloomHdrLift = mix( 1.0, 1.32, clamp( uHostileSurfaceGloom, 0.0, 1.0 ) ) * hearthWarmLift;
        vec3 wroughtIronCol = mix( vec3( 0.042, 0.025, 0.018 ), baseHue * 0.095, 0.42 );
        vec3 deepCopperEdge = mix(
          baseHue * vec3( 0.26, 0.135, 0.072 ) + vec3( 0.032, 0.015, 0.008 ),
          baseHue * vec3( 0.10, 0.28, 0.24 ) + vec3( 0.008, 0.028, 0.024 ),
          spectralFlameMask
        );
        vec3 stainedGlassBody = paneHue * ( 0.38 + 0.32 * glassRadial + frostGrain ) * mix( 1.0, 1.18, clamp( uHostileSurfaceGloom, 0.0, 1.0 ) );
        vec3 coreTarget = mix( vec3( 1.0, 0.91, 0.68 ), vec3( 0.74, 1.0, 0.92 ), spectralFlameMask );
        vec3 warmWickCore = mix( baseHue, coreTarget, 0.38 ) * ( uPeakHdr * gloomHdrLift );

        // 3D normal & grazing-angle Fresnel glass thickness attenuation (eliminates flat 3D yellow box look)
        float ndotv = clamp( abs( dot( N, V ) ), 0.0, 1.0 );
        float grazingFalloff = mix( 0.54, 1.0, pow( ndotv, 0.68 ) );
        float capDim = mix( 1.0, 0.66, smoothstep( 0.68, 0.95, abs( N.y ) ) * ( 1.0 - wickCore * 0.35 ) );

        vec3 lanternCol = mix( deepCopperEdge, stainedGlassBody, glassRadial );
        lanternCol = mix( lanternCol, warmWickCore, wickCore );
        lanternCol *= candleBreathe * cornerShade * grazingFalloff * capDim;
        lanternCol = mix( lanternCol, wroughtIronCol, frameMask * 0.88 );

        gl_FragColor = vec4( lanternCol, uOpacity );
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
        #include <fog_fragment>
      }
    `,
  });

  // All animated uniforms here already reference shared slots, no per-lamp update.
  material.onBeforeRender = collectLampMesh;
  return material;
}

/**
 * Convenience helper to assemble a ready-to-add THREE.Group (with shadow-casting PBR mesh
 * and optional glowing emissive child mesh) directly from a MicroVoxelVolume.
 */
export function buildVoxelMeshGroup(
  volume,
  voxelSize = DEFAULT_VOXEL_SIZE,
  originOffset = { x: 0, y: 0, z: 0 },
  materials = {}
) {
  const { geometry, emissiveGeometry, stats } = buildGreedyVoxelGeometry(volume, voxelSize, originOffset);
  const group = new THREE.Group();
  const pbrMat = materials.pbrMaterial || createVoxelPBRMaterial();
  const solidMesh = new THREE.Mesh(geometry, pbrMat);
  solidMesh.castShadow = true;
  solidMesh.receiveShadow = true;
  solidMesh.name = 'voxel_solid';
  group.add(solidMesh);

  if (emissiveGeometry) {
    const emMat = materials.emissiveMaterial || createVoxelEmissiveMaterial();
    const emissiveMesh = new THREE.Mesh(emissiveGeometry, emMat);
    emissiveMesh.castShadow = false;
    emissiveMesh.receiveShadow = false;
    emissiveMesh.name = 'voxel_emissive';
    group.add(emissiveMesh);
  }

  group.userData.voxelStats = stats;
  return group;
}

/**
 * V13 High-Subdivision 3D Wave & Parabolic Waterfall Physical Water ShaderMaterial:
 * - True Sampled Riverbed Depth (`attribute float aWaterDepth = max(0.05, waterY - groundHeight)`),
 *   with automatic seamless fallback to transverse `bankDist` channel estimation for distant horizon meshes.
 * - Crystal-Clear Shallow Refraction (`depth < 0.35m`, `alpha 0.26 ~ 0.42`) projecting warm, shimmering
 *   dual-wave sunlight underwater caustics dapples onto wet riverbed cobbles (zero Voronoi grid lines).
 * - Smooth Beer-Lambert Spectral Absorption transitioning from sunlit crystal shallows into clear jade
 *   (`#1e6b68`) and deep sapphire-emerald (`#0c3542`).
 * - Crisp Layered Ripple Foam Lace along shorelines and waterfall plunge pools (replacing muddy white blobs),
 *   paired with drifting sky-cloud Fresnel reflections and pinpoint golden sun-glint sparkles.
 * - Rich silky 3D parabolic waterfall curtain strands with `0.91 ~ 0.97` aerated jade-whitewater opacity
 *   so zero blocky terrain ever bleeds through from behind.
 */
export function createWaterfallAndRiverMaterial(options = {}) {
  const deepCol = new THREE.Color(options.deepColor || '#0d3b56');
  const midCol = new THREE.Color(options.midColor || '#1f7a8c');
  const shallowCol = new THREE.Color(options.shallowColor || '#4fb8b0');
  const shallowJadeCol = new THREE.Color(options.shallowJadeColor || '#389ea0');
  const foamCol = new THREE.Color(options.foamColor || '#f4fcff');
  const sunCol = new THREE.Color(options.sunColor || '#fff3dc');
  const skyReflCol = new THREE.Color(options.skyColor || '#a8d5f7');
  const fogCol = new THREE.Color(options.fogColor || '#324552');

  const flowDir = options.flowDir
    ? new THREE.Vector2(options.flowDir.x, options.flowDir.y).normalize()
    : new THREE.Vector2(0.05, 1.0).normalize();

  const sunDir = options.sunDirection
    ? options.sunDirection.clone().normalize()
    : new THREE.Vector3(24.0, 26.5, 21.0).normalize();

  const material = new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0.0 },
      uDeepColor: { value: deepCol },
      uMidColor: { value: midCol },
      uShallowColor: { value: shallowCol },
      uShallowJadeColor: { value: shallowJadeCol },
      uFoamColor: { value: foamCol },
      uSunColor: { value: sunCol },
      uSkyColor: { value: skyReflCol },
      uSunDir: { value: sunDir },
      uMoonDir: GLOBAL_WATER_SHADER_UNIFORMS.uMoonDir,
      uMoonColor: GLOBAL_WATER_SHADER_UNIFORMS.uMoonColor,
      uDynamicRipples: GLOBAL_WATER_SHADER_UNIFORMS.uDynamicRipples,
      uDynamicRippleParams: GLOBAL_WATER_SHADER_UNIFORMS.uDynamicRippleParams,
      uFlowDir: { value: flowDir },
      uFlowSpeed: { value: options.flowSpeed ?? 1.15 },
      uOpacity: { value: options.opacity ?? 0.84 },
      uFogColor: { value: fogCol },
      uFogDensity: { value: options.fogDensity ?? 0.0052 },
      uShoreSwashStrength: { value: options.shoreSwashStrength ?? 1.0 },
      uSunGlintIntensity: { value: options.sunGlintIntensity ?? 1.0 },
      uHostileSurfaceGloom: GLOBAL_VOXEL_LIGHTING_UNIFORMS.uHostileSurfaceGloom,
      uHeightFogColor: GLOBAL_VOXEL_LIGHTING_UNIFORMS.uHeightFogColor,
      uHeightFogParams: GLOBAL_VOXEL_LIGHTING_UNIFORMS.uHeightFogParams,
      // Shared Global Zero-Remesh Season & Dynamic Weather Uniforms
      uSeasonId: GLOBAL_SEASON_SHADER_UNIFORMS.uSeasonId,
      uSeasonWeights: GLOBAL_SEASON_SHADER_UNIFORMS.uSeasonWeights,
      uSnowAccumulation: GLOBAL_SEASON_SHADER_UNIFORMS.uSnowAccumulation,
      uWetnessGloss: GLOBAL_SEASON_SHADER_UNIFORMS.uWetnessGloss,
      uSurfaceWetness: GLOBAL_SEASON_SHADER_UNIFORMS.uSurfaceWetness,
      uFrostRimIntensity: GLOBAL_SEASON_SHADER_UNIFORMS.uFrostRimIntensity,
      uLightningFlash: GLOBAL_SEASON_SHADER_UNIFORMS.uLightningFlash,
      uManaSporeRim: GLOBAL_SEASON_SHADER_UNIFORMS.uManaSporeRim,
      uEclipseTint: GLOBAL_SEASON_SHADER_UNIFORMS.uEclipseTint,
      uManaSporeColor: GLOBAL_SEASON_SHADER_UNIFORMS.uManaSporeColor,
      uEclipseCrimsonColor: GLOBAL_SEASON_SHADER_UNIFORMS.uEclipseCrimsonColor,
      uSubterraneanBiolumRim: GLOBAL_SEASON_SHADER_UNIFORMS.uSubterraneanBiolumRim,
      uSubterraneanBiolumColor: GLOBAL_SEASON_SHADER_UNIFORMS.uSubterraneanBiolumColor,
    },
    vertexShader: /* glsl */ `
      attribute float aWaterDepth;

      uniform float uTime;
      uniform float uFlowSpeed;
      uniform float uSnowAccumulation;
      uniform float uFrostRimIntensity;

      varying vec3 vWorldPos;
      varying vec3 vWorldNormal;
      varying vec2 vUv;
      varying float vWaveSwell;
      varying float vWaterDepth;

      void main() {
        vUv = uv;
        vWaterDepth = aWaterDepth;
        vec4 worldPos = modelMatrix * vec4(position, 1.0);
        vec3 wNormal = normalize(mat3(modelMatrix) * normal);

        // Smooth 3D Gerstner-like surface waves across 0.5m subdivided river & lake vertices
        float horiz = smoothstep(0.52, 0.88, abs(wNormal.y));
        float bankDistV = clamp(min(uv.x, 1.0 - uv.x), 0.0, 0.5);
        float hasAttrDepth = step(0.01, aWaterDepth);
        float bankCalm = mix(
          smoothstep(0.0, 0.14, bankDistV),
          smoothstep(0.05, 0.38, aWaterDepth),
          hasAttrDepth
        );
        float freezeSignal = clamp(max(uSnowAccumulation, uFrostRimIntensity), 0.0, 1.0);
        float shoreFreezeZone = mix(
          1.0 - smoothstep(0.02, 0.22, bankDistV),
          1.0 - smoothstep(0.06, 0.42, aWaterDepth),
          hasAttrDepth
        );
        float edgeFreezeDamp = 1.0 - freezeSignal * shoreFreezeZone * 0.80;

        float t = uTime * uFlowSpeed;
        float ph1 = worldPos.x * 1.92 + worldPos.z * 1.34 - t * 2.15;
        float ph2 = worldPos.x * 2.68 - worldPos.z * 2.05 - t * 1.62;
        float ph3 = (worldPos.x * 0.88 - worldPos.z * 1.18) * 3.25 + t * 2.55;

        float w1 = sin(ph1);
        float w2 = cos(ph2);
        float w3 = sin(ph3);
        float waveEnv = bankCalm * edgeFreezeDamp * horiz;
        float swell = (w1 * 0.46 + w2 * 0.34 + w3 * 0.20) * bankCalm * edgeFreezeDamp;
        float amp = 0.022 * waveEnv;

        worldPos.y += (w1 * 0.46 + w2 * 0.34 + w3 * 0.20) * amp;

        // Analytical 3D vertex wave slope normal perturbation for dynamic wave refraction
        float dHdx = (cos(ph1) * (1.92 * 0.46) - sin(ph2) * (2.68 * 0.34) + cos(ph3) * (0.88 * 3.25 * 0.20)) * amp;
        float dHdz = (cos(ph1) * (1.34 * 0.46) + sin(ph2) * (2.05 * 0.34) - cos(ph3) * (1.18 * 3.25 * 0.20)) * amp;
        wNormal = normalize(wNormal + vec3(-dHdx * 1.35, 0.0, -dHdz * 1.35));

        vWaveSwell = swell;
        vWorldPos = worldPos.xyz;
        vWorldNormal = wNormal;

        gl_Position = projectionMatrix * viewMatrix * worldPos;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      uniform vec3 uDeepColor;
      uniform vec3 uMidColor;
      uniform vec3 uShallowColor;
      uniform vec3 uShallowJadeColor;
      uniform vec3 uFoamColor;
      uniform vec3 uSunColor;
      uniform vec3 uSkyColor;
      uniform vec3 uSunDir;
      uniform vec3 uMoonDir;
      uniform vec3 uMoonColor;
      uniform vec4 uDynamicRipples[8];
      uniform vec4 uDynamicRippleParams[8];
      uniform vec2 uFlowDir;
      uniform float uFlowSpeed;
      uniform float uOpacity;
      uniform vec3 uFogColor;
      uniform float uFogDensity;
      uniform float uShoreSwashStrength;
      uniform float uSunGlintIntensity;
      uniform float uHostileSurfaceGloom;
      uniform vec3 uHeightFogColor;
      uniform vec4 uHeightFogParams;

      uniform float uSeasonId;
      uniform vec4 uSeasonWeights;
      uniform float uSnowAccumulation;
      uniform float uWetnessGloss;
      uniform float uSurfaceWetness;
      uniform float uFrostRimIntensity;
      uniform float uLightningFlash;
      uniform float uManaSporeRim;
      uniform float uEclipseTint;
      uniform vec3 uManaSporeColor;
      uniform vec3 uEclipseCrimsonColor;
      uniform float uSubterraneanBiolumRim;
      uniform vec3 uSubterraneanBiolumColor;

      varying vec3 vWorldPos;
      varying vec3 vWorldNormal;
      varying vec2 vUv;
      varying float vWaveSwell;
      varying float vWaterDepth;

      #include <common>

      float hash21(vec2 p) {
        vec3 p3 = fract(vec3(p.xyx) * 0.1031);
        p3 += dot(p3, p3.yzx + 33.33);
        return fract((p3.x + p3.y) * p3.z);
      }

      float valueNoise(vec2 p) {
        vec2 i = floor(p);
        vec2 f = fract(p);
        f = f * f * (3.0 - 2.0 * f);
        float a = hash21(i);
        float b = hash21(i + vec2(1.0, 0.0));
        float c = hash21(i + vec2(0.0, 1.0));
        float d = hash21(i + vec2(1.0, 1.0));
        return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
      }

      // Rotated 4-octave continuous 2D FBM (smooth, crease-free, zero polygon grid lines)
      float fbm2(vec2 p) {
        const mat2 rot = mat2(0.80, -0.60, 0.60, 0.80);
        float sum = 0.0;
        float amp = 0.52;
        for (int i = 0; i < 4; i++) {
          sum += amp * valueNoise(p);
          p = rot * p * 2.05 + vec2(3.17, 1.83);
          amp *= 0.48;
        }
        return sum;
      }

      // V17 Dual-Layer Gravity Swell + Counter-Propagating Capillary Wave Interference Field
      float evalDualWaterRipple(vec2 xz, vec2 flow, float t, float detailWeight) {
        vec2 perp = vec2(-flow.y, flow.x);

        // Layer 1: Primary directional swell train & organic eddy FBM
        vec2 uv1 = xz * 1.82 - flow * (t * 0.94) + perp * (t * 0.26);
        float g1 = sin(dot(xz, flow * 3.15 + perp * 1.28) - t * 2.28) * 0.38
                 + cos(dot(xz, flow * 2.02 - perp * 2.45) - t * 1.76) * 0.26;
        float f1 = fbm2(uv1) - 0.5;

        // Layer 2: Cross-wind capillary interference wavelets creating shimmering sun-glint scale facets
        vec2 uv2 = xz * 4.45 - flow * (t * 0.40) - perp * (t * 0.62) + vec2(4.7, 2.3);
        float g2 = sin(dot(xz, -flow * 4.60 + perp * 5.35) + t * 2.82) * 0.21
                 + sin(dot(xz, flow * 5.85 + perp * 3.90) - t * 3.35) * 0.14;
        float f2 = (fbm2(uv2) - 0.5) * 0.70;

        float primaryLayer = g1 * 0.40 + f1 * 0.60;
        float capillaryLayer = g2 * 0.42 + f2 * 0.58;
        return primaryLayer + capillaryLayer * 0.64 * detailWeight;
      }

      // Crisp Layered Ripple Foam Lace evaluator around a waterfall plunge or splash focus
      float evalPlungeRippleLace(
        vec2 worldXz,
        vec2 centerXz,
        vec2 radScale,
        float minZGate,
        float t,
        float laceField,
        float warp
      ) {
        vec2 d = (worldXz - centerXz) * radScale;
        float r = length(d);
        float downstreamGate = smoothstep(minZGate - 0.45, minZGate + 0.35, worldXz.y + warp * 0.25);
        if (r > 2.65 || downstreamGate <= 0.001) return 0.0;

        // Layer 1: Tight aerated filigree impact collar right at the asymptotic waterfall toe
        float toeCollar = (1.0 - smoothstep(0.18, 0.62, r - warp * 0.16))
          * smoothstep(0.36, 0.72, laceField * 0.82 + 0.24);

        // Layer 2: Outward-propagating dual-frequency concentric lace ripple rings
        // Leaves clear emerald-jade water visible between every crisp ripple ring!
        float ringEnv = smoothstep(0.20, 0.52, r) * (1.0 - smoothstep(1.05, 2.45, r));
        float phaseA = fract(r * 2.35 - t * 0.78 + warp * 0.38);
        float phaseB = fract(r * 4.10 - t * 1.12 - warp * 0.28 + 0.37);
        float crestA = 1.0 - smoothstep(0.0, 0.115, abs(phaseA - 0.5));
        float crestB = (1.0 - smoothstep(0.0, 0.085, abs(phaseB - 0.5))) * 0.72;
        float lacePerforation = smoothstep(0.38, 0.74, laceField);
        float concentricLace = max(crestA, crestB) * ringEnv * lacePerforation * 0.92;

        return clamp(max(toeCollar * 0.88, concentricLace) * downstreamGate, 0.0, 0.92);
      }

      void main() {
        vec3 N = normalize(vWorldNormal);
        vec3 toCam = cameraPosition - vWorldPos;
        float camDist = length(toCam);
        vec3 V = toCam / max(camDist, 1e-5);
        vec3 L = normalize(uSunDir);

        float absNy = abs(N.y);
        // Parabolic waterfall meshes encode vUv.y >= 10.0 so curved weir lips & asymptotic toes blend seamlessly
        float isCurvedWaterfallUv = step(9.5, vUv.y);
        float fallCurvParam = clamp(vUv.y - 10.0, 0.0, 1.0);
        float normalRiverMask = smoothstep(0.56, 0.82, absNy);
        float curvedEndBlend = isCurvedWaterfallUv * (
          (1.0 - smoothstep(0.0, 0.14, fallCurvParam)) +
          smoothstep(0.84, 1.0, fallCurvParam)
        );
        float isRiver = mix(normalRiverMask, clamp(curvedEndBlend, 0.0, 1.0), isCurvedWaterfallUv);
        float isFall = 1.0 - isRiver;

        float t = uTime * uFlowSpeed;
        vec2 flow = normalize(uFlowDir + vec2(1e-5, 0.0));
        vec2 perpFlow = vec2(-flow.y, flow.x);

        float microRippleFade = 1.0 - smoothstep(48.0, 92.0, camDist);

        // Transverse river cross-section distance [0.0 at shoreline -> 0.5 at channel center]
        float bankDist = clamp(min(vUv.x, 1.0 - vUv.x), 0.0, 0.5);

        float winterWeight = clamp(uSeasonWeights.w, 0.0, 1.0);
        float winterFreeze = clamp(max(winterWeight * 0.78 + uSnowAccumulation * 0.52, uFrostRimIntensity), 0.0, 1.0);

        // Physical Water Depth: read real per-vertex aWaterDepth (> 0.01), or auto-fallback to bankDist
        float bedMacro = fbm2(vWorldPos.xz * 0.38 + vec2(3.1, 7.4));
        float bedPebble = valueNoise(vWorldPos.xz * 2.85 + vec2(1.4, 5.2));
        float channelNorm = clamp(bankDist / 0.47, 0.0, 1.0);
        float channelCurve = pow(smoothstep(0.0, 1.0, channelNorm), 1.15);
        float fallbackDepthM = clamp(
          mix(0.10, 2.35, channelCurve)
            + (bedMacro - 0.5) * mix(0.05, 0.34, channelNorm)
            + (bedPebble - 0.5) * 0.03,
          0.08,
          2.55
        );
        bool hasRealDepth = (vWaterDepth > 0.01) && (isCurvedWaterfallUv < 0.5);
        float waterDepthM = hasRealDepth
          ? clamp(vWaterDepth + (bedPebble - 0.5) * 0.025 * smoothstep(0.10, 0.45, vWaterDepth), 0.05, 3.20)
          : fallbackDepthM;

        // Dual Micro-Normals computed early so shallow caustics & Fresnel share exact wave slope
        vec3 shadingN = N;
        vec2 rippleSlopeXz = vec2(0.0);
        if (isRiver > 0.002) {
          float eps = 0.065;
          float hC = evalDualWaterRipple(vWorldPos.xz, flow, t, microRippleFade);
          float hX = evalDualWaterRipple(vWorldPos.xz + vec2(eps, 0.0), flow, t, microRippleFade);
          float hZ = evalDualWaterRipple(vWorldPos.xz + vec2(0.0, eps), flow, t, microRippleFade);
          float shallowCalm = mix(0.62, 1.0, smoothstep(0.08, 0.52, waterDepthM));
          rippleSlopeXz = vec2(hC - hX, hC - hZ) * (1.85 * shallowCalm);
        }

        // Physical Beer-Lambert Spectral Absorption (absorbs red first -> jade #1e6b68 -> sapphire-emerald #0c3542)
        vec3 beerTransmittance = exp(-vec3(1.68, 0.56, 0.38) * waterDepthM);

        vec3 riverBase = uMidColor;
        float riverFoamMask = 0.0;
        float iceRimMask = 0.0;
        float iceCrystalGrain = 0.0;
        float rainSplashGlint = 0.0;

        // =====================================================================
        // 1. HORIZONTAL RIVER & LAKE: REAL DEPTH REFRACTION, CAUSTICS & LACE
        // =====================================================================
        if (isRiver > 0.002) {
          float shallowToJadeT = smoothstep(0.08, 0.62, waterDepthM);
          vec3 crystalShallowCol = mix(uShallowColor, uShallowJadeColor, shallowToJadeT);
          float jadeToDeepT = smoothstep(0.45, 1.95, waterDepthM);
          vec3 deepVolumeCol = mix(uMidColor, uDeepColor, jadeToDeepT);

          // Subtle winter glacial cooling
          crystalShallowCol = mix(crystalShallowCol, vec3(0.22, 0.40, 0.46), winterFreeze * 0.34);
          deepVolumeCol = mix(deepVolumeCol, vec3(0.04, 0.15, 0.22), winterFreeze * 0.40);

          riverBase = crystalShallowCol * beerTransmittance * mix(0.98, 0.40, jadeToDeepT)
                    + deepVolumeCol * (vec3(1.0) - beerTransmittance);

          // Warm Sunlit Underwater Wave-Focusing Caustics Dapples (vivid in depth < 0.35m..0.75m, zero Voronoi lines)
          float sunDayVis = smoothstep(0.02, 0.30, L.y);
          float causticDepthMask = (1.0 - smoothstep(0.18, 0.95, waterDepthM))
            * (0.65 + 0.35 * (1.0 - smoothstep(0.05, 0.35, waterDepthM)))
            * sunDayVis
            * (1.0 - winterFreeze * 0.72);
          if (causticDepthMask > 0.004) {
            vec2 refrXz = vWorldPos.xz + rippleSlopeXz * (0.12 + 0.18 * clamp(waterDepthM, 0.05, 0.65));
            float cWarpA = fbm2(refrXz * 1.85 - flow * (t * 0.48));
            float cWarpB = fbm2(refrXz * 2.15 + perpFlow * (t * 0.36) + vec2(2.9, 5.1));
            float cw1 = sin(dot(refrXz, vec2(4.4, 2.6)) - t * 1.62 + cWarpA * 3.6);
            float cw2 = sin(dot(refrXz, vec2(-3.3, 4.7)) + t * 1.34 + cWarpB * 3.4);
            float cw3 = cos(dot(refrXz, vec2(2.2, -5.1)) - t * 1.88 + (cWarpA - cWarpB) * 2.2);
            float causticFocus = pow(clamp((cw1 * 0.42 + cw2 * 0.40 + cw3 * 0.18) * 0.5 + 0.5, 0.0, 1.0), 3.1);
            vec3 warmCausticGold = mix(vec3(1.0, 0.88, 0.58), uSunColor, 0.45);
            riverBase += warmCausticGold * beerTransmittance * (causticFocus * 0.24 * causticDepthMask);
          }

          // Winter Crystalline Shoreline Thin-Ice & Frost Shelf
          float shoreMetric = hasRealDepth ? clamp(waterDepthM * 0.42, 0.0, 0.5) : bankDist;
          if (winterFreeze > 0.01) {
            float iceMacro = fbm2(vWorldPos.xz * 2.4 + vec2(2.7, 6.1));
            float iceFine = valueNoise(vWorldPos.xz * 8.5 + vec2(1.3, 4.9));
            float iceReach = mix(0.035, 0.20, winterFreeze) + (iceMacro - 0.5) * 0.10 + (iceFine - 0.5) * 0.04;
            iceRimMask = (1.0 - smoothstep(iceReach - 0.042, iceReach + 0.026, shoreMetric)) * winterFreeze;
            iceCrystalGrain = smoothstep(0.42, 0.82, iceMacro * 0.55 + iceFine * 0.55) * iceRimMask;
          }

          // Raindrop water-surface concentric dimples during rain / thunderstorm
          float waterRainWet = max(uSurfaceWetness, uWetnessGloss);
          if (waterRainWet > 0.04 && microRippleFade > 0.05) {
            vec2 rainCell = floor(vWorldPos.xz * 3.2);
            float rHash = hash21(rainCell);
            float rPhase = fract(uTime * (2.1 + rHash * 1.3) + rHash * 11.3);
            float rRad = length(fract(vWorldPos.xz * 3.2) - 0.5);
            rainSplashGlint = (1.0 - smoothstep(0.0, 0.05, abs(rRad - rPhase * 0.44))) * (1.0 - rPhase) * waterRainWet * microRippleFade;
          }

          // Crisp Layered Ripple Foam Lace (Shoreline Dual-Ripple Lace + Plunge-Pool Concentric Ripple Lace)
          float laceNoiseA = fbm2(vWorldPos.xz * 5.2 - flow * (t * 0.68));
          float laceNoiseB = valueNoise(vWorldPos.xz * 14.5 + perpFlow * (t * 0.42));
          float laceField = laceNoiseA * 0.56 + laceNoiseB * 0.48;
          float shoreDepthDist = hasRealDepth ? waterDepthM : (bankDist * 2.6);

          // V17 Dynamic Shoreward-Advancing Surf Swash & Multi-Band Cellular Foam Lace (Rivers, Lakes & Ocean Coasts)
          float swashStr = clamp(uShoreSwashStrength, 0.0, 2.0);
          // Layer 1: Animated shore-contact swash surge oscillating gently along wet beach/cobbles (depth < 0.18m)
          float swashTide = 0.035 * sin(uTime * 1.45 + laceNoiseA * 4.2);
          float effShoreDist = max(0.0, shoreDepthDist + swashTide);
          float shoreContactLace = (1.0 - smoothstep(0.035, 0.185, effShoreDist))
            * smoothstep(0.46, 0.76, laceField + 0.08)
            * 0.84;

          // Layer 2: Shoreward-rolling asymmetric surf crests (steep whitecap front + trailing lacy bubble wake, depth 0.08m .. 0.54m)
          float surfTrainA = fract(shoreDepthDist * 4.85 + uTime * 0.62 + (laceNoiseA - 0.5) * 0.48);
          float surfCrestA = smoothstep(0.36, 0.52, surfTrainA) * (1.0 - smoothstep(0.53, 0.63, surfTrainA));
          float surfWakeA = smoothstep(0.18, 0.50, surfTrainA) * (1.0 - smoothstep(0.50, 0.56, surfTrainA))
            * smoothstep(0.52, 0.80, laceNoiseB) * 0.52;

          float surfTrainB = fract(shoreDepthDist * 8.20 + uTime * 0.88 - (laceNoiseA - 0.5) * 0.36 + 0.43);
          float surfCrestB = (1.0 - smoothstep(0.0, 0.095, abs(surfTrainB - 0.5))) * 0.68;

          float shoalEnvelope = smoothstep(0.04, 0.12, shoreDepthDist) * (1.0 - smoothstep(0.28, 0.56, shoreDepthDist));
          float shoreSecondLace = max(surfCrestA + surfWakeA, surfCrestB)
            * shoalEnvelope
            * smoothstep(0.40, 0.74, laceField)
            * 0.72;
          vec2 steppedPixXz = floor(vWorldPos.xz * 8.0) / 8.0;
          float steppedFoamCell = hash21(steppedPixXz + floor(uTime * 2.2) * 0.13);
          float shallowPixelBand = (1.0 - smoothstep(0.24, 0.42, shoreDepthDist))
            * step(0.38, fract(shoreDepthDist * 5.6 + uTime * 0.72 + steppedFoamCell * 0.35))
            * 0.78;
          float shoreFoam = clamp(max(max(shoreContactLace, shoreSecondLace), shallowPixelBand) * swashStr, 0.0, 0.93);

          // Plunge-Pool Concentric Ripple Foam Lace below Lower Waterfall, Upper Waterfall & Waterwheel
          float plungeWarp = (fbm2(vWorldPos.xz * 2.4 - flow * (t * 1.15)) - 0.5) * 1.25;
          float lowerToeX = sin(-9.95 * 0.055) * 1.25;
          float upperToeX = sin(-20.05 * 0.055) * 1.25;

          float lowerLace = evalPlungeRippleLace(
            vWorldPos.xz,
            vec2(lowerToeX, -9.85),
            vec2(0.42, 0.78),
            -10.35,
            t,
            laceField,
            plungeWarp
          ) * (1.0 - smoothstep(0.5, 1.4, abs(vWorldPos.y - 2.0)));

          float upperLace = evalPlungeRippleLace(
            vWorldPos.xz,
            vec2(upperToeX, -20.05),
            vec2(0.45, 0.82),
            -20.55,
            t,
            laceField,
            plungeWarp
          ) * (1.0 - smoothstep(0.5, 1.4, abs(vWorldPos.y - 5.6)));

          float wheelLace = evalPlungeRippleLace(
            vWorldPos.xz,
            vec2(-6.3, -4.25),
            vec2(0.85, 0.85),
            -5.6,
            t * 0.9,
            laceField,
            plungeWarp * 0.6
          ) * (1.0 - smoothstep(0.5, 1.4, abs(vWorldPos.y - 2.0))) * 0.82;

          riverFoamMask = clamp(max(shoreFoam, max(max(lowerLace, upperLace), wheelLace)), 0.0, 0.88);
        }

        // =====================================================================
        // 2. 3D PARABOLIC ROUNDED-WEIR WATERFALL CURTAIN (Opacity 0.91 ~ 0.97)
        // =====================================================================
        vec3 fallWaterCol = uMidColor;
        float fallFoamMask = 0.0;
        float fallMistGlint = 0.0;

        if (isFall > 0.002) {
          float lateral = abs(N.x) > abs(N.z) ? vWorldPos.z : vWorldPos.x;
          float streamCoord = isCurvedWaterfallUv > 0.5
            ? (fallCurvParam * 4.6)
            : (-vWorldPos.y * 0.72);

          float silkWarp = (fbm2(vec2(lateral * 1.75, streamCoord * 0.65 - t * 2.25)) - 0.5) * 0.30;
          vec2 curtainUv1 = vec2((lateral + silkWarp) * 4.4, streamCoord * 0.92 - t * 3.9);
          vec2 curtainUv2 = vec2((lateral - silkWarp * 0.55) * 8.8 + 2.7, streamCoord * 1.45 - t * 5.4);
          vec2 curtainUv3 = vec2(lateral * 15.5 - 1.3, streamCoord * 2.20 - t * 6.8);

          float silkA = fbm2(curtainUv1);
          float silkB = (microRippleFade > 0.04) ? fbm2(curtainUv2) : silkA;
          float silkC = (microRippleFade > 0.15) ? valueNoise(curtainUv3) : silkB;
          float silkStrands = smoothstep(0.32, 0.76, silkA * 0.48 + silkB * 0.36 + silkC * 0.22);
          float fineRibbons = smoothstep(0.56, 0.86, silkB * 0.55 + silkC * 0.48);

          if (microRippleFade > 0.05) {
            float fineSpray = valueNoise(vec2(lateral * 16.0, streamCoord * 4.2 - t * 7.8));
            fallMistGlint = smoothstep(0.76, 0.95, fineSpray) * silkStrands * microRippleFade;
          }

          // Aerated rounded weir rollover crest, mid-cascade rock bulges & asymptotic plunge lace
          float crestAndPlunge = 0.0;
          if (isCurvedWaterfallUv > 0.5) {
            float weirCrest = smoothstep(0.03, 0.17, fallCurvParam) * (1.0 - smoothstep(0.19, 0.42, fallCurvParam));
            float midRockCascade = exp(-pow((fallCurvParam - 0.50) / 0.16, 2.0)) * smoothstep(0.45, 0.78, silkA);
            float toeApronLace = smoothstep(0.68, 0.92, fallCurvParam);
            crestAndPlunge = clamp(max(weirCrest * 0.90, max(midRockCascade * 0.68, toeApronLace * 0.95)), 0.0, 1.0);
          } else {
            float nearY92 = 1.0 - smoothstep(0.0, 0.75, abs(vWorldPos.y - 9.2));
            float nearY80 = 1.0 - smoothstep(0.0, 0.55, abs(vWorldPos.y - 8.0));
            float nearY56 = 1.0 - smoothstep(0.0, 0.85, abs(vWorldPos.y - 5.6));
            float nearY20 = 1.0 - smoothstep(0.0, 0.95, abs(vWorldPos.y - 2.0));
            crestAndPlunge = clamp(max(max(nearY92, nearY80), max(nearY56, nearY20)), 0.0, 1.0);
          }

          float mistBillow = fbm2(vec2(lateral * 3.4, streamCoord * 1.5 - t * 3.3));
          float aerateLace = smoothstep(0.30, 0.76, crestAndPlunge * (0.48 + mistBillow * 0.64));
          float edgeVeil = (1.0 - smoothstep(0.008, 0.09, bankDist)) * smoothstep(0.36, 0.74, silkA) * 0.68;

          // Rich emerald-jade body (#1e6b68 -> #33998e) woven with bright aerated whitewater strands
          vec3 deepJadeCore = mix(uDeepColor, uMidColor, 0.68);
          vec3 sunlitJadeBody = mix(uMidColor, uShallowJadeColor, clamp(silkA * 0.78 + 0.24, 0.0, 1.0));
          fallWaterCol = mix(deepJadeCore, sunlitJadeBody, clamp(0.35 + silkStrands * 0.65, 0.0, 1.0));
          fallFoamMask = clamp(
            max(silkStrands * 0.58 + fineRibbons * 0.24, max(aerateLace * 0.86, edgeVeil)),
            0.0,
            0.90
          );
        }

        // =====================================================================
        // 3. FRESNEL SKY-CLOUD REFLECTION & PINPOINT SUNLIGHT GOLD SPARKLES
        // =====================================================================
        vec3 baseWater = mix(fallWaterCol, riverBase, isRiver);
        float foamMask = mix(fallFoamMask, riverFoamMask, isRiver);

        if (isRiver > 0.002) {
          float iceDamp = 1.0 - iceRimMask * 0.85;
          vec3 rippleGrad = vec3(rippleSlopeXz.x, 0.0, rippleSlopeXz.y) * (isRiver * iceDamp);
          shadingN = normalize(N + rippleGrad);
        } else {
          // Subtle 3D normal fluting along waterfall silk strands for lively specular catchlights
          float latFlute = sin(vWorldPos.x * 9.5 + uTime * 3.2) * 0.08;
          shadingN = normalize(N + vec3(latFlute, 0.06, 0.0));
        }

        // Physical Schlick Fresnel
        float fresnel = 0.03 + 0.97 * pow(1.0 - max(dot(shadingN, V), 0.0), 4.0);

        // Luminous sky dome + drifting soft cumulus cloud reflections
        vec3 R = reflect(-V, shadingN);
        float reflElev = clamp(R.y, 0.0, 1.0);
        float sunElevVis = smoothstep(-0.04, 0.22, L.y);
        float sunAzimuthGlow = pow(max(dot(normalize(vec3(R.x, max(R.y, 0.04), R.z)), L), 0.0), 4.0) * sunElevVis;
        vec3 skyHorizonCol = mix(uSkyColor * vec3(0.88, 0.93, 0.98), uSunColor * 0.72, (0.22 + 0.30 * sunAzimuthGlow) * sunElevVis);
        vec3 skyZenithCol = uSkyColor * vec3(0.54, 0.74, 0.96);
        vec3 skyReflection = mix(skyHorizonCol, skyZenithCol, smoothstep(0.03, 0.68, reflElev));

        // Soft drifting sky clouds reflected across calm & rippled water
        vec2 skyCloudUv = R.xz / max(R.y + 0.28, 0.22) * 0.85 + vec2(uTime * 0.018, -uTime * 0.012);
        float cloudWisp = smoothstep(0.48, 0.78, fbm2(skyCloudUv));
        vec3 cloudCol = mix(vec3(0.86, 0.92, 0.98), uSunColor * 0.92, 0.28 * sunElevVis);
        skyReflection = mix(skyReflection, cloudCol, cloudWisp * 0.34 * smoothstep(0.02, 0.45, reflElev));

        // V17 Three-Tier Sun-Glint Specular Scales (Broad Solar Path + Interference Wave-Scale Glints + Diamond Sparkles)
        float gloomWater = clamp(uHostileSurfaceGloom, 0.0, 1.0);
        skyReflection = mix(skyReflection, mix(uFogColor * 1.12, vec3(0.16, 0.22, 0.28), 0.45), gloomWater * 0.62);
        skyReflection = mix(skyReflection, uEclipseCrimsonColor * 0.72, clamp(uEclipseTint, 0.0, 1.0) * 0.58);
        skyReflection += uManaSporeColor * (clamp(uManaSporeRim, 0.0, 1.0) * 0.16 * fresnel);
        skyReflection += uSubterraneanBiolumColor * (clamp(uSubterraneanBiolumRim, 0.0, 1.2) * 0.18 * fresnel);

        // Dynamic vessel-wake & frog/otter splash rings on single-pass river surface
        if (isRiver > 0.01) {
          for (int i = 0; i < 8; i++) {
            vec4 rip = uDynamicRipples[i];
            if (abs(rip.w) > 1e-4) {
              vec4 rp = uDynamicRippleParams[i];
              float age = uTime - rip.z;
              float maxLife = rp.y / max(0.45, rp.x) + 1.8;
              if (age >= 0.0 && age <= maxLife) {
                float rD = length(vWorldPos.xz - rip.xy);
                if (rD <= rp.y + 1.0) {
                  float dR = abs(rD - age * rp.x);
                  float band = (1.0 - smoothstep(0.0, 0.34, dR)) * exp(-age * 0.42) * (1.0 - smoothstep(rp.y * 0.72, rp.y, rD));
                  foamMask = clamp(max(foamMask, band * 0.82 * isRiver), 0.0, 0.92);
                }
              }
            }
          }
        }

        vec3 M = normalize(uMoonDir.y > 0.03 ? uMoonDir : vec3(-L.x, max(0.28, -L.y), -L.z));
        float moonElevVis = (1.0 - smoothstep(-0.06, 0.12, L.y)) * smoothstep(0.02, 0.25, M.y);
        vec3 H = normalize(L + V);
        float NdotH = max(dot(shadingN, H), 0.0);
        float glintScaleA = valueNoise(vWorldPos.xz * 8.6 + vec2(t * 1.35, -t * 1.05));
        float glintScaleB = valueNoise(vWorldPos.xz * 15.2 + vec2(-t * 1.15, t * 1.48) + vec2(3.7, 6.1));
        float scaleInterference = smoothstep(0.46, 0.84, glintScaleA * 0.55 + glintScaleB * 0.55);
        float diamondFacet = smoothstep(0.74, 0.95, glintScaleA * glintScaleB * 1.45) * microRippleFade;

        // Anisotropic horizontal solar/lunar glint ribbon stretching toward low dawn/dusk/moon horizon
        vec3 sunAzAxis = normalize(vec3(L.x, 0.0, L.z) + vec3(1e-4, 0.0, 0.0));
        vec3 T_sun = normalize(sunAzAxis - shadingN * dot(sunAzAxis, shadingN) + vec3(1e-4, 0.0, 0.0));
        vec3 B_sun = normalize(cross(shadingN, T_sun));
        float aLongS = mix(0.28, 0.09, smoothstep(0.04, 0.60, L.y));
        float aTranS = mix(0.06, 0.038, smoothstep(0.04, 0.60, L.y));
        float ggxDenS = (dot(T_sun, H) * dot(T_sun, H)) / (aLongS * aLongS) + (dot(B_sun, H) * dot(B_sun, H)) / (aTranS * aTranS) + NdotH * NdotH;
        float anisoSunD = 1.0 / max(3.14159 * aLongS * aTranS * ggxDenS * ggxDenS, 1e-3);
        float anisoSunRibbon = (anisoSunD * 0.045) / (1.0 + anisoSunD * 0.038);

        vec3 Hm = normalize(M + V);
        vec3 moonAzAxis = normalize(vec3(M.x, 0.0, M.z) + vec3(1e-4, 0.0, 0.0));
        vec3 T_moon = normalize(moonAzAxis - shadingN * dot(moonAzAxis, shadingN) + vec3(1e-4, 0.0, 0.0));
        vec3 B_moon = normalize(cross(shadingN, T_moon));
        float NdotHm = max(dot(shadingN, Hm), 0.0);
        float ggxDenM = (dot(T_moon, Hm) * dot(T_moon, Hm)) / 0.048 + (dot(B_moon, Hm) * dot(B_moon, Hm)) / 0.0028 + NdotHm * NdotHm;
        float anisoMoonD = 1.0 / max(3.14159 * 0.22 * 0.053 * ggxDenM * ggxDenM, 1e-3);
        float moonSilverRibbon = ((anisoMoonD * 0.038) / (1.0 + anisoMoonD * 0.035)) * (0.65 + 0.65 * scaleInterference) * moonElevVis;

        float glintBoost = clamp(uSunGlintIntensity, 0.0, 2.2) * mix(1.0, 0.32, gloomWater);
        float sunPinpointGlint = (
          anisoSunRibbon * (0.72 + diamondFacet * 0.85)
          + pow(NdotH, 320.0) * (0.55 + diamondFacet * 0.95)
          + pow(NdotH, 105.0) * scaleInterference * 0.38
        ) * sunElevVis * glintBoost;
        float sunWarmSheen = pow(NdotH, 34.0) * (0.65 + 0.35 * scaleInterference) * sunElevVis * glintBoost;

        // Clean, crisp pearlescent white-aqua surf foam (tempered cleanly in dark hostile domains)
        float sunLitFoam = clamp(dot(N, L) * 0.34 + 0.68, 0.56, 0.98);
        vec3 shadedFoam = uFoamColor * mix(vec3(0.78, 0.89, 0.94), vec3(0.96, 0.98, 0.99), sunLitFoam);
        shadedFoam *= mix(1.0, 0.72, gloomWater);

        vec3 finalCol = mix(baseWater * mix(1.0, 0.78, gloomWater), shadedFoam, foamMask);

        // Translucent winter riverbank thin-ice shelf
        if (iceRimMask > 0.002) {
          vec3 glacialIceCol = mix(
            vec3(0.58, 0.75, 0.86),
            vec3(0.80, 0.88, 0.94),
            clamp(iceCrystalGrain * 0.72 + (1.0 - bankDist * 4.5) * 0.35, 0.0, 1.0)
          );
          finalCol = mix(finalCol, glacialIceCol, clamp(iceRimMask * 0.78, 0.0, 0.88));
        }

        float reflWeight = clamp(fresnel * 0.66 * (1.0 - foamMask * 0.76), 0.0, 0.72);
        finalCol = mix(finalCol, skyReflection, reflWeight);

        vec3 gildedSunCol = mix(uSunColor, vec3(1.0, 0.76, 0.36), (1.0 - smoothstep(0.04, 0.42, L.y)) * 0.55);
        vec3 sunSparkleTerm = gildedSunCol * (
          (sunPinpointGlint * (0.88 + iceRimMask * 0.25) + sunWarmSheen * 0.048) * (1.0 - foamMask * 0.56)
          + fallMistGlint * isFall * 0.22 * sunElevVis
        ) + uMoonColor * (moonSilverRibbon * glintBoost * (1.0 - foamMask * 0.56));
        finalCol += sunSparkleTerm;
        finalCol += vec3(0.64, 0.78, 0.90) * (rainSplashGlint * 0.26)
                  + vec3(0.32, 0.42, 0.56) * (uLightningFlash * (0.20 + fresnel * 0.32));

        // Crystal-clear shallow shore (depth < 0.35m -> alpha 0.26 ~ 0.42) -> deep sapphire-emerald core (0.84 ~ 0.90)
        // Parabolic 3D waterfall curtain has rich silky body opacity (0.91 ~ 0.97) so zero terrain blocks show through!
        float opacityScale = clamp(uOpacity / 0.84, 0.74, 1.12);
        float shallowAlphaT = smoothstep(0.05, 0.35, waterDepthM);
        float deepAlphaT = smoothstep(0.35, 1.95, waterDepthM);
        float beerDepthAlpha = mix(
          mix(0.24, 0.38, shallowAlphaT),
          0.85,
          deepAlphaT
        );
        float riverAlpha = clamp(
          beerDepthAlpha * opacityScale + fresnel * 0.14 + foamMask * 0.34 + iceRimMask * 0.26,
          0.26,
          0.92
        );
        float fallAlpha = clamp(
          0.91 + fallFoamMask * 0.055 + fresnel * 0.015,
          0.91,
          0.97
        );
        float alpha = mix(fallAlpha, riverAlpha, isRiver);

        // V17 Exponential Rayleigh + Diurnal Valley Height-Fog Aerial Perspective
        float baseFogF = 1.0 - exp(-uFogDensity * uFogDensity * camDist * camDist);
        float valleyBand = exp(-max(vWorldPos.y - uHeightFogParams.x, 0.0) * uHeightFogParams.y);
        float distGate = smoothstep(20.0, 175.0, camDist) * (1.0 - baseFogF * 0.84);
        float heightMistF = clamp(valleyBand * distGate * uHeightFogParams.z * 0.85, 0.0, 0.52);
        vec3 mistTint = mix(uFogColor, uHeightFogColor, clamp((1.0 - baseFogF) * 0.68, 0.0, 0.68));
        float combinedFogF = clamp(baseFogF + heightMistF * (1.0 - baseFogF), 0.0, 1.0);
        vec3 resolvedFogCol = mix(mistTint, uFogColor, smoothstep(0.52, 0.96, baseFogF));
        finalCol = mix(finalCol, resolvedFogCol, combinedFogF);

        gl_FragColor = vec4(finalCol, alpha);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `,
    transparent: true,
    depthWrite: options.depthWrite ?? false,
    side: options.side ?? THREE.DoubleSide,
  });

  registerAnimatedShaderMaterial(material);
  return material;
}

/* ============================================================================
 * V19 R1-03: Four-Layer Physical-Depth Volumetric Water & Continuous Cascade Engine
 *   Layer 1 (bedY, -0.75m ~ -4.80m): Stepped micro-voxel riverbed/seabed (wet sand, dark cobbles,
 *           submerged reefs, swaying aquatic weeds) + Beer-Lambert spectral absorption
 *           (#4fb8b0 shallow jade -> #1f7a8c mid teal -> #0d3b56 deep indigo) + uShadowedAlbedoFloor.
 *   Layer 2 (subsurfaceY, -0.28m ~ -0.55m): Translucent Dual-Scrolling Voxel Caustics Lattice
 *           + downstream drifting micro-bubble ribbons.
 *   Layer 3 (surfaceY): 3 orthogonal frequency bands of Gerstner stepped waves (ocean / lake / river /
 *           waterfall_plunge), view-angle Schlick Fresnel sky specular reflection, and stepped pixel
 *           shoreline white foam automatically surging in shallow zones (depth < 0.42m).
 *   Layer 4 (crestFoamY): Continuous 3D volumetric waterfall column (thick core water curtain +
 *           outer splashing droplet voxel sheath + cliff-top overflow crest lip + cliff-base churning
 *           plunge foam cluster + rising translucent mist voxel cloud + downstream expanding concentric
 *           ripple rings), strictly ordered bedY < subsurfaceY < surfaceY < crestFoamY with zero Z-fighting.
 * ========================================================================== */

export const WATER_DOMAIN_PROFILES = Object.freeze({
  ocean: Object.freeze({
    id: 0,
    key: 'ocean',
    defaultMinDepthM: 1.65,
    defaultMaxDepthM: 4.80,
    subsurfaceRatio: 0.42,
    flowDir: Object.freeze([0.28, 0.96]),
    flowSpeed: 1.24,
    currentSpeedMps: 0.94,
    bands: Object.freeze([
      // Band 1: Primary open-ocean swell
      Object.freeze({ dirX: 0.30, dirZ: 0.953939, k: 0.62, omega: 1.48, amp: 0.135, steepness: 0.40 }),
      // Band 2: Orthogonal cross-swell (90 deg to Band 1)
      Object.freeze({ dirX: 0.953939, dirZ: -0.30, k: 1.18, omega: 2.05, amp: 0.064, steepness: 0.32 }),
      // Band 3: Oblique capillary chop
      Object.freeze({ dirX: -0.46, dirZ: 0.887919, k: 2.45, omega: 3.15, amp: 0.028, steepness: 0.24 }),
    ]),
  }),
  lake: Object.freeze({
    id: 1,
    key: 'lake',
    defaultMinDepthM: 1.05,
    defaultMaxDepthM: 3.40,
    subsurfaceRatio: 0.38,
    flowDir: Object.freeze([0.16, 0.987117]),
    flowSpeed: 0.74,
    currentSpeedMps: 0.24,
    bands: Object.freeze([
      Object.freeze({ dirX: 0.22, dirZ: 0.9755, k: 1.26, omega: 1.38, amp: 0.032, steepness: 0.24 }),
      Object.freeze({ dirX: 0.9755, dirZ: -0.22, k: 1.96, omega: 1.84, amp: 0.020, steepness: 0.20 }),
      Object.freeze({ dirX: -0.62, dirZ: 0.784602, k: 3.28, omega: 2.46, amp: 0.010, steepness: 0.16 }),
    ]),
  }),
  river: Object.freeze({
    id: 2,
    key: 'river',
    defaultMinDepthM: 0.75,
    defaultMaxDepthM: 2.85,
    subsurfaceRatio: 0.40,
    flowDir: Object.freeze([0.06, 0.998198]),
    flowSpeed: 1.34,
    currentSpeedMps: 1.48,
    bands: Object.freeze([
      // Band 1: Downstream directional current wave
      Object.freeze({ dirX: 0.06, dirZ: 0.998198, k: 1.86, omega: 2.45, amp: 0.040, steepness: 0.30 }),
      // Band 2: Orthogonal bank-reflection cross wave
      Object.freeze({ dirX: 0.998198, dirZ: -0.06, k: 2.64, omega: 1.96, amp: 0.019, steepness: 0.22 }),
      // Band 3: Diagonal eddy wavelet
      Object.freeze({ dirX: -0.58, dirZ: 0.814616, k: 4.10, omega: 3.35, amp: 0.012, steepness: 0.18 }),
    ]),
  }),
  waterfall_plunge: Object.freeze({
    id: 3,
    key: 'waterfall_plunge',
    defaultMinDepthM: 1.35,
    defaultMaxDepthM: 4.55,
    subsurfaceRatio: 0.44,
    flowDir: Object.freeze([0.0, 1.0]),
    flowSpeed: 1.68,
    currentSpeedMps: 1.96,
    bands: Object.freeze([
      Object.freeze({ dirX: 0.0, dirZ: 1.0, k: 2.12, omega: 3.12, amp: 0.062, steepness: 0.36 }),
      Object.freeze({ dirX: 1.0, dirZ: 0.0, k: 2.42, omega: 2.86, amp: 0.040, steepness: 0.28 }),
      Object.freeze({ dirX: 0.707107, dirZ: 0.707107, k: 3.85, omega: 4.18, amp: 0.024, steepness: 0.22 }),
    ]),
  }),
});

export const MAX_DYNAMIC_WATER_RIPPLES = 8;
export const WET_CANYON_ROCK_MIN_CIE_LSTAR = 0.185;

/**
 * Computes normalized CIE 1976 L* in [0, 1] (where 0.185 == L* 18.5 on [0, 100])
 * from linear-sRGB components (rLin, gLin, bLin) in [0, 1].
 */
export function computeLinearRgbCieLStar01(rLin, gLin, bLin) {
  const r = Number.isFinite(Number(rLin)) ? Math.max(0.0, Number(rLin)) : 0.0;
  const g = Number.isFinite(Number(gLin)) ? Math.max(0.0, Number(gLin)) : 0.0;
  const b = Number.isFinite(Number(bLin)) ? Math.max(0.0, Number(bLin)) : 0.0;
  const y = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  const eps = 216.0 / 24389.0;
  const kappa = 24389.0 / 27.0;
  const l100 = y > eps ? 116.0 * Math.cbrt(y) - 16.0 : kappa * y;
  return clamp01(l100 / 100.0);
}

function srgbChanToLinear01(c01) {
  const c = clamp01(c01);
  return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
}

function linearChanToSrgb01(cLin) {
  const c = clamp01(cLin);
  return c <= 0.0031308 ? c * 12.92 : 1.055 * Math.pow(c, 1.0 / 2.4) - 0.055;
}

/**
 * Computes normalized CIE 1976 L* in [0, 1] from a 24-bit sRGB hex integer or CSS hex string.
 */
export function computeHexCieLStar01(hexVal) {
  const rgb = parseHexColorInt(hexVal) & 0xffffff;
  const rLin = srgbChanToLinear01(((rgb >>> 16) & 0xff) / 255.0);
  const gLin = srgbChanToLinear01(((rgb >>> 8) & 0xff) / 255.0);
  const bLin = srgbChanToLinear01((rgb & 0xff) / 255.0);
  return computeLinearRgbCieLStar01(rLin, gLin, bLin);
}

/**
 * Lifts overly crushed dark wet canyon / cliff / basalt rock colors so normalized CIE L*
 * never drops below minCieLStar01 (default 0.192 >= 0.185), while preserving cool mineral hue.
 */
export function enforceWetCanyonRockLuminanceFloorHex(
  hexVal,
  minCieLStar01 = 0.192
) {
  const rgb = parseHexColorInt(hexVal) & 0xffffff;
  const floorL = clampRange(minCieLStar01, WET_CANYON_ROCK_MIN_CIE_LSTAR, 0.45, 0.192);
  let rLin = srgbChanToLinear01(((rgb >>> 16) & 0xff) / 255.0);
  let gLin = srgbChanToLinear01(((rgb >>> 8) & 0xff) / 255.0);
  let bLin = srgbChanToLinear01((rgb & 0xff) / 255.0);
  if (computeLinearRgbCieLStar01(rLin, gLin, bLin) >= floorL) {
    return rgb;
  }

  const targetL100 = floorL * 100.0;
  const targetY = Math.pow((targetL100 + 16.0) / 116.0, 3.0);
  // Seed near-zero pure blacks with subtle cool mineral-slate chroma before proportional lift
  const curY = 0.2126 * rLin + 0.7152 * gLin + 0.0722 * bLin;
  if (curY < 1e-4) {
    rLin = 0.0235;
    gLin = 0.0272;
    bLin = 0.0335;
  } else {
    const scale = (targetY * 1.035) / curY;
    rLin = Math.min(0.92, rLin * scale);
    gLin = Math.min(0.92, gLin * scale);
    bLin = Math.min(0.95, bLin * scale);
  }

  let ir = Math.min(255, Math.max(0, Math.round(linearChanToSrgb01(rLin) * 255.0)));
  let ig = Math.min(255, Math.max(0, Math.round(linearChanToSrgb01(gLin) * 255.0)));
  let ib = Math.min(255, Math.max(0, Math.round(linearChanToSrgb01(bLin) * 255.0)));
  let candidate = (ir << 16) | (ig << 8) | ib;
  let guard = 0;
  while (computeHexCieLStar01(candidate) < floorL && guard < 8) {
    ir = Math.min(255, ir + 1);
    ig = Math.min(255, ig + 1);
    ib = Math.min(255, ib + 1);
    candidate = (ir << 16) | (ig << 8) | ib;
    guard++;
  }
  return candidate;
}

export const ESTUARY_SPECTRAL_PALETTE = Object.freeze({
  streamShallowHex: '#4fb8b0',
  canyonJadeHex: '#2f9b9b',
  estuaryBrackishHex: '#1f7a8c',
  pelagicOceanHex: '#0d3b56',
  streamShallowRgb: Object.freeze([0x4f / 255, 0xb8 / 255, 0xb0 / 255]),
  canyonJadeRgb: Object.freeze([0x2f / 255, 0x9b / 255, 0x9b / 255]),
  estuaryBrackishRgb: Object.freeze([0x1f / 255, 0x7a / 255, 0x8c / 255]),
  pelagicOceanRgb: Object.freeze([0x0d / 255, 0x3b / 255, 0x56 / 255]),
});

export const GLOBAL_WATER_SHADER_UNIFORMS = {
  uTime: { value: 0.0 },
  uWaterShallowColor: { value: new THREE.Color('#4fb8b0') },
  uWaterMidColor: { value: new THREE.Color('#1f7a8c') },
  uWaterDeepColor: { value: new THREE.Color('#0d3b56') },
  uWaterFoamColor: { value: new THREE.Color('#f4fcff') },
  uBeerExtinction: { value: new THREE.Vector3(1.42, 0.54, 0.33) },
  uShallowClarityDepthM: { value: 1.2 },
  uPseudoRefractionStrength: { value: 0.055 },
  uCausticsIntensity: { value: 1.12 },
  uCausticsScrollSpeed: { value: 1.15 },
  uSubsurfaceOffsetM: { value: 0.38 },
  uShoreFoamDepthThresholdM: { value: 0.42 },
  uWaveAmplitudeScale: { value: 1.0 },
  uWaterFlowDir: { value: new THREE.Vector2(0.06, 0.998198) },
  uWaterFlowSpeed: { value: 1.18 },
  uFresnelStrength: { value: 1.0 },
  uSunGlintIntensity: { value: 1.05 },
  uMoonDir: { value: new THREE.Vector3(-0.42, 0.54, -0.73).normalize() },
  uMoonColor: { value: new THREE.Color('#cadcff') },
  uCascadeMistOpacity: { value: 0.58 },
  uWaterfallRainbowStrength: { value: 0.86 },
  uPlungeRippleOrigin: { value: new THREE.Vector3(0.0, 0.0, 0.0) },
  uPlungeRippleStrength: { value: 1.0 },
  uDynamicRipples: {
    value: Array.from({ length: MAX_DYNAMIC_WATER_RIPPLES }, () => new THREE.Vector4(0, 0, -1e4, 0)),
  },
  uDynamicRippleParams: {
    value: Array.from({ length: MAX_DYNAMIC_WATER_RIPPLES }, () => new THREE.Vector4(2.35, 7.5, 0, 0)),
  },
};

const dynamicWaterRippleRingState = Array.from({ length: MAX_DYNAMIC_WATER_RIPPLES }, (_, idx) => ({
  slotIndex: idx,
  active: false,
  x: 0.0,
  z: 0.0,
  startTimeSec: -1e4,
  amplitude: 0.0,
  speedMps: 2.35,
  maxRadiusM: 7.5,
  dirX: 0.0,
  dirZ: 0.0,
  kind: 'idle',
}));
let dynamicWaterRippleWriteCursor = 0;

/**
 * Injects a live physical water ripple / vessel bow-wake / creature splash impulse into the 8-slot
 * ring buffer, immediately driving both GPU 4-layer water shaders (uDynamicRipples / uDynamicRippleParams)
 * and CPU wave/buoyancy queries (sampleMultiLayerWaterSurfaceAt).
 *
 * Supported kinds:
 *   - 'ship_wake' | 'vessel_bow': Broad Kelvin bow/stern wake + trailing foam lace
 *   - 'otter_swim' | 'waterfowl_swim': Gentle directional V-wake ripples
 *   - 'frog_dive' | 'fish_jump' | 'character_dive' | 'splash': Concentric expanding splash rings
 */
export function injectDynamicWaterRippleImpulse(impulseSpec = {}) {
  const kindRaw = String(impulseSpec.kind || impulseSpec.type || 'splash').trim().toLowerCase();
  const isShipWake = kindRaw.includes('ship') || kindRaw.includes('vessel') || kindRaw.includes('boat');
  const isSwimWake = kindRaw.includes('otter') || kindRaw.includes('swim') || kindRaw.includes('duck');

  const pos = impulseSpec.position || impulseSpec;
  const x = Number.isFinite(Number(pos?.x)) ? Number(pos.x) : 0.0;
  const z = Number.isFinite(Number(pos?.z)) ? Number(pos.z) : 0.0;
  const nowSec = Number.isFinite(Number(impulseSpec.timeSec ?? impulseSpec.time))
    ? Number(impulseSpec.timeSec ?? impulseSpec.time)
    : Number(GLOBAL_WATER_SHADER_UNIFORMS.uTime.value) || 0.0;

  const defaultAmp = isShipWake ? 0.092 : isSwimWake ? 0.038 : 0.056;
  const defaultRadius = isShipWake ? 18.5 : isSwimWake ? 6.8 : 8.2;
  const defaultSpeed = isShipWake ? 3.35 : isSwimWake ? 1.92 : 2.38;

  const amplitude = clampRange(impulseSpec.amplitude, -0.35, 0.35, defaultAmp);
  const maxRadiusM = clampRange(impulseSpec.radiusM ?? impulseSpec.maxRadiusM, 1.2, 42.0, defaultRadius);
  const speedMps = clampRange(impulseSpec.speedMps ?? impulseSpec.waveSpeedMps, 0.45, 9.0, defaultSpeed);

  const dirObj = impulseSpec.direction || impulseSpec.dir || null;
  let dirX = Number(impulseSpec.dirX ?? dirObj?.x ?? 0.0);
  let dirZ = Number(impulseSpec.dirZ ?? dirObj?.z ?? dirObj?.y ?? 0.0);
  const dirLen = Math.hypot(dirX, dirZ);
  if (Number.isFinite(dirLen) && dirLen > 1e-4) {
    dirX /= dirLen;
    dirZ /= dirLen;
  } else if (isShipWake || isSwimWake) {
    dirX = 0.0;
    dirZ = 1.0;
  } else {
    dirX = 0.0;
    dirZ = 0.0;
  }

  // Pick oldest/expired slot first, otherwise advance ring cursor deterministically
  let chosenSlot = -1;
  for (let i = 0; i < MAX_DYNAMIC_WATER_RIPPLES; i++) {
    const idx = (dynamicWaterRippleWriteCursor + i) % MAX_DYNAMIC_WATER_RIPPLES;
    const st = dynamicWaterRippleRingState[idx];
    const maxLife = st.maxRadiusM / Math.max(0.45, st.speedMps) + 1.8;
    if (!st.active || nowSec - st.startTimeSec > maxLife || nowSec < st.startTimeSec - 0.01) {
      chosenSlot = idx;
      break;
    }
  }
  if (chosenSlot < 0) {
    chosenSlot = dynamicWaterRippleWriteCursor % MAX_DYNAMIC_WATER_RIPPLES;
  }
  dynamicWaterRippleWriteCursor = (chosenSlot + 1) % MAX_DYNAMIC_WATER_RIPPLES;

  const slotState = dynamicWaterRippleRingState[chosenSlot];
  slotState.active = Math.abs(amplitude) > 1e-5;
  slotState.x = x;
  slotState.z = z;
  slotState.startTimeSec = nowSec;
  slotState.amplitude = amplitude;
  slotState.speedMps = speedMps;
  slotState.maxRadiusM = maxRadiusM;
  slotState.dirX = dirX;
  slotState.dirZ = dirZ;
  slotState.kind = kindRaw || 'splash';

  GLOBAL_WATER_SHADER_UNIFORMS.uDynamicRipples.value[chosenSlot].set(x, z, nowSec, amplitude);
  GLOBAL_WATER_SHADER_UNIFORMS.uDynamicRippleParams.value[chosenSlot].set(
    speedMps,
    maxRadiusM,
    dirX,
    dirZ
  );

  return {
    slotIndex: chosenSlot,
    x: Number(x.toFixed(4)),
    z: Number(z.toFixed(4)),
    startTimeSec: Number(nowSec.toFixed(4)),
    amplitude: Number(amplitude.toFixed(5)),
    speedMps: Number(speedMps.toFixed(4)),
    maxRadiusM: Number(maxRadiusM.toFixed(4)),
    dirX: Number(dirX.toFixed(4)),
    dirZ: Number(dirZ.toFixed(4)),
    kind: slotState.kind,
  };
}

export function clearDynamicWaterRipples() {
  for (let i = 0; i < MAX_DYNAMIC_WATER_RIPPLES; i++) {
    const st = dynamicWaterRippleRingState[i];
    st.active = false;
    st.startTimeSec = -1e4;
    st.amplitude = 0.0;
    GLOBAL_WATER_SHADER_UNIFORMS.uDynamicRipples.value[i].set(0, 0, -1e4, 0);
    GLOBAL_WATER_SHADER_UNIFORMS.uDynamicRippleParams.value[i].set(2.35, 7.5, 0, 0);
  }
  dynamicWaterRippleWriteCursor = 0;
}

export function getActiveWaterRippleImpulses(currentTimeSec = null) {
  const nowSec = Number.isFinite(Number(currentTimeSec))
    ? Number(currentTimeSec)
    : Number(GLOBAL_WATER_SHADER_UNIFORMS.uTime.value) || 0.0;
  const active = [];
  for (let i = 0; i < MAX_DYNAMIC_WATER_RIPPLES; i++) {
    const st = dynamicWaterRippleRingState[i];
    if (!st.active || Math.abs(st.amplitude) <= 1e-5) continue;
    const age = nowSec - st.startTimeSec;
    const maxLife = st.maxRadiusM / Math.max(0.45, st.speedMps) + 1.8;
    if (age >= -1e-4 && age <= maxLife) {
      active.push({
        slotIndex: st.slotIndex,
        x: st.x,
        z: st.z,
        startTimeSec: st.startTimeSec,
        ageSec: Number(Math.max(0.0, age).toFixed(4)),
        wavefrontRadiusM: Number((Math.max(0.0, age) * st.speedMps).toFixed(4)),
        amplitude: st.amplitude,
        speedMps: st.speedMps,
        maxRadiusM: st.maxRadiusM,
        dirX: st.dirX,
        dirZ: st.dirZ,
        kind: st.kind,
      });
    }
  }
  return active;
}

const registeredMultiLayerWaterMaterialSets = new Set();

function resolveWaterDomainProfile(waterDomain) {
  if (typeof waterDomain === 'string') {
    const key = waterDomain.trim().toLowerCase();
    if (key.includes('ocean') || key.includes('sea') || key.includes('coast')) {
      return WATER_DOMAIN_PROFILES.ocean;
    }
    if (key.includes('lake') || key.includes('tianchi') || key.includes('pond')) {
      return WATER_DOMAIN_PROFILES.lake;
    }
    if (key.includes('plunge') || key.includes('waterfall') || key.includes('cascade')) {
      return WATER_DOMAIN_PROFILES.waterfall_plunge;
    }
    if (key.includes('estuary') || key.includes('delta')) {
      return WATER_DOMAIN_PROFILES.river;
    }
    return WATER_DOMAIN_PROFILES[key] || WATER_DOMAIN_PROFILES.river;
  }
  if (waterDomain && typeof waterDomain === 'object') {
    return resolveWaterDomainProfile(waterDomain.domain || waterDomain.waterDomain || 'river');
  }
  return WATER_DOMAIN_PROFILES.river;
}

function smoothstepJS(edge0, edge1, x) {
  const span = edge1 - edge0;
  if (Math.abs(span) <= 1e-8) return x >= edge1 ? 1.0 : 0.0;
  const t = clamp01((x - edge0) / span);
  return t * t * (3.0 - 2.0 * t);
}

/**
 * C2-continuous quintic Hermite smootherstep: f(0)=0, f(1)=1, f'(0)=f'(1)=0, f''(0)=f''(1)=0.
 * Eliminates both height jumps AND derivative slope kinks across river-lake-estuary-ocean junctions.
 */
function smootherstepC2JS(edge0, edge1, x) {
  const span = edge1 - edge0;
  if (Math.abs(span) <= 1e-8) return x >= edge1 ? 1.0 : 0.0;
  const u = clamp01((x - edge0) / span);
  return u * u * u * (10.0 + u * (-15.0 + 6.0 * u));
}

function hash2DWaterJS(ix, iz) {
  let h = (Math.imul(ix | 0, 374761393) ^ Math.imul(iz | 0, 668265263)) >>> 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295.0;
}

function valueNoise2DWaterJS(x, z) {
  const ix = Math.floor(x);
  const iz = Math.floor(z);
  const fx = x - ix;
  const fz = z - iz;
  const ux = fx * fx * (3.0 - 2.0 * fx);
  const uz = fz * fz * (3.0 - 2.0 * fz);
  const a = hash2DWaterJS(ix, iz);
  const b = hash2DWaterJS(ix + 1, iz);
  const c = hash2DWaterJS(ix, iz + 1);
  const d = hash2DWaterJS(ix + 1, iz + 1);
  return (a + (b - a) * ux) + ((c + (d - c) * ux) - (a + (b - a) * ux)) * uz;
}

function sampleBathymetricDepthM(x, z, profile, domainConfig = null) {
  if (domainConfig && typeof domainConfig === 'object') {
    if (Number.isFinite(Number(domainConfig.depthM))) {
      return Math.max(0.08, Number(domainConfig.depthM));
    }
    if (
      Number.isFinite(Number(domainConfig.baseSurfaceY)) &&
      Number.isFinite(Number(domainConfig.bedY))
    ) {
      return Math.max(0.08, Number(domainConfig.baseSurfaceY) - Number(domainConfig.bedY));
    }
  }

  const minD = Number.isFinite(Number(domainConfig?.minDepthM))
    ? Number(domainConfig.minDepthM)
    : profile.defaultMinDepthM;
  const maxD = Number.isFinite(Number(domainConfig?.maxDepthM))
    ? Number(domainConfig.maxDepthM)
    : profile.defaultMaxDepthM;

  const continuousBathymetry = domainConfig?.continuousBathymetry === true;
  const macro = valueNoise2DWaterJS(x * 0.045 + 3.7, z * 0.045 + 7.1);
  const meso = valueNoise2DWaterJS(x * 0.16 - 5.3, z * 0.16 + 2.9);
  const channelFactor = clamp01(0.62 * macro + 0.38 * meso);

  if (
    domainConfig &&
    typeof domainConfig === 'object' &&
    Number.isFinite(Number(domainConfig.channelHalfWidthM)) &&
    Number(domainConfig.channelHalfWidthM) > 0.25
  ) {
    const centerX = Number.isFinite(Number(domainConfig.channelCenterX))
      ? Number(domainConfig.channelCenterX)
      : 0.0;
    const halfW = Number(domainConfig.channelHalfWidthM);
    const bankNorm = clamp01(1.0 - Math.abs(x - centerX) / halfW);
    const allowShallowBanks = domainConfig.allowShallowBanks === true;
    const floorD = allowShallowBanks ? 0.18 : minD;
    const rawD =
      floorD +
      (maxD - floorD) *
        Math.pow(smoothstepJS(0.0, 1.0, bankNorm), 1.15) *
        (0.78 + 0.22 * channelFactor);
    return Math.max(0.08, continuousBathymetry ? rawD : Math.round(rawD * 4.0) * 0.25);
  }

  const rawDepth = minD + (maxD - minD) * channelFactor;
  if (continuousBathymetry) {
    return clampRange(rawDepth, Math.min(minD, 0.45), Math.max(maxD, 4.80), minD);
  }
  const steppedDepth = Math.round(rawDepth * 4.0) * 0.25;
  return clampRange(steppedDepth, Math.min(minD, 0.75), Math.max(maxD, 4.80), minD);
}

/**
 * Synchronizes global & per-material 4-layer volumetric water shader uniforms in real time.
 */
export function updateVoxelWaterShaderUniforms(waterParams = {}, snapshot = true) {
  if (waterParams && typeof waterParams === 'object') {
    const tVal = waterParams.time ?? waterParams.timeSec ?? waterParams.uTime;
    if (typeof tVal === 'number' && Number.isFinite(tVal)) {
      GLOBAL_WATER_SHADER_UNIFORMS.uTime.value = tVal;
      GLOBAL_SEASON_SHADER_UNIFORMS.uTime.value = tVal;
    }
    if (waterParams.shallowColor !== undefined) {
      GLOBAL_WATER_SHADER_UNIFORMS.uWaterShallowColor.value.set(waterParams.shallowColor);
    }
    if (waterParams.midColor !== undefined) {
      GLOBAL_WATER_SHADER_UNIFORMS.uWaterMidColor.value.set(waterParams.midColor);
    }
    if (waterParams.deepColor !== undefined) {
      GLOBAL_WATER_SHADER_UNIFORMS.uWaterDeepColor.value.set(waterParams.deepColor);
    }
    if (waterParams.foamColor !== undefined) {
      GLOBAL_WATER_SHADER_UNIFORMS.uWaterFoamColor.value.set(waterParams.foamColor);
    }
    if (waterParams.beerExtinction && typeof waterParams.beerExtinction === 'object') {
      const bx = Number(waterParams.beerExtinction.x ?? waterParams.beerExtinction[0]);
      const by = Number(waterParams.beerExtinction.y ?? waterParams.beerExtinction[1]);
      const bz = Number(waterParams.beerExtinction.z ?? waterParams.beerExtinction[2]);
      if (Number.isFinite(bx) && Number.isFinite(by) && Number.isFinite(bz)) {
        GLOBAL_WATER_SHADER_UNIFORMS.uBeerExtinction.value.set(
          Math.max(0.05, bx),
          Math.max(0.05, by),
          Math.max(0.05, bz)
        );
      }
    }
    if (waterParams.shallowClarityDepthM !== undefined) {
      GLOBAL_WATER_SHADER_UNIFORMS.uShallowClarityDepthM.value = clampRange(
        waterParams.shallowClarityDepthM,
        0.35,
        2.50,
        1.20
      );
    }
    if (waterParams.pseudoRefractionStrength !== undefined) {
      GLOBAL_WATER_SHADER_UNIFORMS.uPseudoRefractionStrength.value = clampRange(
        waterParams.pseudoRefractionStrength,
        0.0,
        0.25,
        0.055
      );
    }
    if (waterParams.causticsIntensity !== undefined) {
      GLOBAL_WATER_SHADER_UNIFORMS.uCausticsIntensity.value = clampRange(
        waterParams.causticsIntensity,
        0.0,
        3.0,
        1.12
      );
    }
    if (waterParams.causticsScrollSpeed !== undefined) {
      GLOBAL_WATER_SHADER_UNIFORMS.uCausticsScrollSpeed.value = clampRange(
        waterParams.causticsScrollSpeed,
        0.05,
        5.0,
        1.15
      );
    }
    if (waterParams.subsurfaceOffsetM !== undefined) {
      GLOBAL_WATER_SHADER_UNIFORMS.uSubsurfaceOffsetM.value = clampRange(
        waterParams.subsurfaceOffsetM,
        0.28,
        0.55,
        0.38
      );
    }
    if (waterParams.shoreFoamDepthThresholdM !== undefined) {
      GLOBAL_WATER_SHADER_UNIFORMS.uShoreFoamDepthThresholdM.value = clampRange(
        waterParams.shoreFoamDepthThresholdM,
        0.12,
        1.20,
        0.42
      );
    }
    if (waterParams.waveAmplitudeScale !== undefined) {
      GLOBAL_WATER_SHADER_UNIFORMS.uWaveAmplitudeScale.value = clampRange(
        waterParams.waveAmplitudeScale,
        0.0,
        3.0,
        1.0
      );
    }
    const fDir = waterParams.flowDir || waterParams.flowDirection;
    if (fDir && typeof fDir === 'object') {
      const fx = Number(fDir.x ?? fDir[0]);
      const fz = Number(fDir.z ?? fDir.y ?? fDir[1]);
      const fl = Math.hypot(fx, fz);
      if (Number.isFinite(fl) && fl > 1e-6) {
        GLOBAL_WATER_SHADER_UNIFORMS.uWaterFlowDir.value.set(fx / fl, fz / fl);
      }
    }
    if (waterParams.flowSpeed !== undefined) {
      GLOBAL_WATER_SHADER_UNIFORMS.uWaterFlowSpeed.value = clampRange(
        waterParams.flowSpeed,
        0.0,
        6.0,
        1.18
      );
    }
    if (waterParams.fresnelStrength !== undefined) {
      GLOBAL_WATER_SHADER_UNIFORMS.uFresnelStrength.value = clampRange(
        waterParams.fresnelStrength,
        0.0,
        2.5,
        1.0
      );
    }
    if (waterParams.sunGlintIntensity !== undefined) {
      GLOBAL_WATER_SHADER_UNIFORMS.uSunGlintIntensity.value = clampRange(
        waterParams.sunGlintIntensity,
        0.0,
        2.5,
        1.05
      );
    }
    const mDir = waterParams.moonDir || waterParams.moonDirection;
    if (mDir && typeof mDir === 'object') {
      const mx = Number(mDir.x ?? mDir[0]);
      const my = Number(mDir.y ?? mDir[1]);
      const mz = Number(mDir.z ?? mDir[2]);
      const ml = Math.hypot(mx, my, mz);
      if (Number.isFinite(ml) && ml > 1e-6) {
        GLOBAL_WATER_SHADER_UNIFORMS.uMoonDir.value.set(mx / ml, my / ml, mz / ml);
      }
    }
    if (waterParams.moonColor !== undefined) {
      GLOBAL_WATER_SHADER_UNIFORMS.uMoonColor.value.set(waterParams.moonColor);
    }
    if (waterParams.cascadeMistOpacity !== undefined) {
      GLOBAL_WATER_SHADER_UNIFORMS.uCascadeMistOpacity.value = clampRange(
        waterParams.cascadeMistOpacity,
        0.05,
        0.95,
        0.58
      );
    }
    if (waterParams.waterfallRainbowStrength !== undefined) {
      GLOBAL_WATER_SHADER_UNIFORMS.uWaterfallRainbowStrength.value = clampRange(
        waterParams.waterfallRainbowStrength,
        0.0,
        1.5,
        0.86
      );
    }
    if (waterParams.plungeRippleOrigin && typeof waterParams.plungeRippleOrigin === 'object') {
      const px = Number(waterParams.plungeRippleOrigin.x ?? 0);
      const py = Number(waterParams.plungeRippleOrigin.y ?? 0);
      const pz = Number(waterParams.plungeRippleOrigin.z ?? 0);
      if (Number.isFinite(px) && Number.isFinite(py) && Number.isFinite(pz)) {
        GLOBAL_WATER_SHADER_UNIFORMS.uPlungeRippleOrigin.value.set(px, py, pz);
      }
    }
    if (waterParams.plungeRippleStrength !== undefined) {
      GLOBAL_WATER_SHADER_UNIFORMS.uPlungeRippleStrength.value = clampRange(
        waterParams.plungeRippleStrength,
        0.0,
        3.0,
        1.0
      );
    }

    for (const matSet of registeredMultiLayerWaterMaterialSets) {
      if (waterParams.waterDomain !== undefined && typeof matSet.setWaterDomain === 'function') {
        matSet.setWaterDomain(waterParams.waterDomain);
      }
    }
  }
  if (snapshot) return getVoxelWaterShaderUniforms();
}

export function getVoxelWaterShaderUniforms() {
  return {
    time: Number(GLOBAL_WATER_SHADER_UNIFORMS.uTime.value.toFixed(4)),
    shallowColorHex: '#' + GLOBAL_WATER_SHADER_UNIFORMS.uWaterShallowColor.value.getHexString(),
    midColorHex: '#' + GLOBAL_WATER_SHADER_UNIFORMS.uWaterMidColor.value.getHexString(),
    deepColorHex: '#' + GLOBAL_WATER_SHADER_UNIFORMS.uWaterDeepColor.value.getHexString(),
    foamColorHex: '#' + GLOBAL_WATER_SHADER_UNIFORMS.uWaterFoamColor.value.getHexString(),
    moonColorHex: '#' + GLOBAL_WATER_SHADER_UNIFORMS.uMoonColor.value.getHexString(),
    shallowClarityDepthM: Number(GLOBAL_WATER_SHADER_UNIFORMS.uShallowClarityDepthM.value.toFixed(4)),
    pseudoRefractionStrength: Number(
      GLOBAL_WATER_SHADER_UNIFORMS.uPseudoRefractionStrength.value.toFixed(4)
    ),
    causticsIntensity: Number(GLOBAL_WATER_SHADER_UNIFORMS.uCausticsIntensity.value.toFixed(4)),
    causticsScrollSpeed: Number(GLOBAL_WATER_SHADER_UNIFORMS.uCausticsScrollSpeed.value.toFixed(4)),
    subsurfaceOffsetM: Number(GLOBAL_WATER_SHADER_UNIFORMS.uSubsurfaceOffsetM.value.toFixed(4)),
    shoreFoamDepthThresholdM: Number(
      GLOBAL_WATER_SHADER_UNIFORMS.uShoreFoamDepthThresholdM.value.toFixed(4)
    ),
    waveAmplitudeScale: Number(GLOBAL_WATER_SHADER_UNIFORMS.uWaveAmplitudeScale.value.toFixed(4)),
    flowSpeed: Number(GLOBAL_WATER_SHADER_UNIFORMS.uWaterFlowSpeed.value.toFixed(4)),
    fresnelStrength: Number(GLOBAL_WATER_SHADER_UNIFORMS.uFresnelStrength.value.toFixed(4)),
    sunGlintIntensity: Number(GLOBAL_WATER_SHADER_UNIFORMS.uSunGlintIntensity.value.toFixed(4)),
    cascadeMistOpacity: Number(GLOBAL_WATER_SHADER_UNIFORMS.uCascadeMistOpacity.value.toFixed(4)),
    waterfallRainbowStrength: Number(
      GLOBAL_WATER_SHADER_UNIFORMS.uWaterfallRainbowStrength.value.toFixed(4)
    ),
    activeDynamicRippleCount: getActiveWaterRippleImpulses().length,
  };
}

function resolveDomainBlendWeightsJS(waterDomain, domainCfg, wz) {
  // 1) Explicit 4-domain partition of unity weights: { ocean, lake, river, waterfall_plunge }
  if (domainCfg?.domainWeights && typeof domainCfg.domainWeights === 'object') {
    const dw = domainCfg.domainWeights;
    const wO = Math.max(0.0, Number(dw.ocean) || 0.0);
    const wL = Math.max(0.0, Number(dw.lake) || 0.0);
    const wR = Math.max(0.0, Number(dw.river) || 0.0);
    const wP = Math.max(0.0, Number(dw.waterfall_plunge ?? dw.plunge) || 0.0);
    const sum = wO + wL + wR + wP;
    if (sum > 1e-6) {
      return {
        ocean: wO / sum,
        lake: wL / sum,
        river: wR / sum,
        waterfall_plunge: wP / sum,
      };
    }
  }

  // 2) Continuous C2 Hermite river -> brackish estuary -> ocean blend parameter estuaryBlendT in [0, 1]
  const isEstuaryStr =
    typeof waterDomain === 'string' &&
    (waterDomain.toLowerCase().includes('estuary') || waterDomain.toLowerCase().includes('delta'));
  if (domainCfg?.estuaryBlendT !== undefined || isEstuaryStr) {
    let rawT = 0.5;
    if (Number.isFinite(Number(domainCfg?.estuaryBlendT))) {
      rawT = clamp01(Number(domainCfg.estuaryBlendT));
    } else if (
      Number.isFinite(Number(domainCfg?.estuaryStartZ)) &&
      Number.isFinite(Number(domainCfg?.oceanStartZ))
    ) {
      rawT = clamp01(
        (wz - Number(domainCfg.estuaryStartZ)) /
          Math.max(1.0, Number(domainCfg.oceanStartZ) - Number(domainCfg.estuaryStartZ))
      );
    }
    const c2 = smootherstepC2JS(0.0, 1.0, rawT);
    // Smooth intermediate brackish delta-bay swell component peaking gently inside the estuary mouth
    const brackishLakeBell = Math.sin(c2 * Math.PI) * 0.24;
    const wO = c2 * (1.0 - brackishLakeBell);
    const wR = (1.0 - c2) * (1.0 - brackishLakeBell);
    const wL = brackishLakeBell;
    return { ocean: wO, lake: wL, river: wR, waterfall_plunge: 0.0 };
  }

  // 3) Pure single domain
  const single = resolveWaterDomainProfile(waterDomain);
  return {
    ocean: single.key === 'ocean' ? 1.0 : 0.0,
    lake: single.key === 'lake' ? 1.0 : 0.0,
    river: single.key === 'river' ? 1.0 : 0.0,
    waterfall_plunge: single.key === 'waterfall_plunge' ? 1.0 : 0.0,
  };
}

function evalGerstnerProfileBandsJS(wx, wz, t, profile, effScale) {
  let dispY = 0.0;
  let dHdx = 0.0;
  let dHdz = 0.0;
  let orbVx = 0.0;
  let orbVz = 0.0;
  let crestAccum = 0.0;

  for (let i = 0; i < profile.bands.length; i++) {
    const b = profile.bands[i];
    const amp = b.amp * effScale;
    const phase = (wx * b.dirX + wz * b.dirZ) * b.k - t * b.omega;
    const s = Math.sin(phase);
    const c = Math.cos(phase);
    // C-infinity smooth micro-facet wave shaping (eliminates Math.round staircase faults across C1 junctions)
    const smoothFacetS = s - Math.sin(s * 6.0 * Math.PI) / (10.5 * Math.PI);
    const blendedWave = s * 0.84 + smoothFacetS * 0.16;
    const steepSharp = 1.0 + b.steepness * 0.28 * c;

    dispY += amp * blendedWave * steepSharp;
    dHdx += amp * b.k * b.dirX * c * 0.92;
    dHdz += amp * b.k * b.dirZ * c * 0.92;
    orbVx += amp * b.omega * b.dirX * s * 0.45;
    orbVz += amp * b.omega * b.dirZ * s * 0.45;
    crestAccum += Math.max(0.0, s) * (amp / Math.max(0.01, profile.bands[0].amp));
  }
  return { dispY, dHdx, dHdz, orbVx, orbVz, crestAccum };
}

function evalDynamicRippleFieldAtJS(wx, wz, t, waveAmpScale) {
  let dispY = 0.0;
  let dHdx = 0.0;
  let dHdz = 0.0;
  let orbVx = 0.0;
  let orbVz = 0.0;
  let rippleFoam = 0.0;

  for (let i = 0; i < MAX_DYNAMIC_WATER_RIPPLES; i++) {
    const st = dynamicWaterRippleRingState[i];
    if (!st.active || Math.abs(st.amplitude) <= 1e-5) continue;
    const age = t - st.startTimeSec;
    const maxLife = st.maxRadiusM / Math.max(0.45, st.speedMps) + 1.8;
    if (age < 0.0 || age > maxLife) continue;

    const dx = wx - st.x;
    const dz = wz - st.z;
    const r = Math.hypot(dx, dz);
    if (r > st.maxRadiusM + 1.6) continue;

    const rFront = age * st.speedMps;
    const packetSigma = 0.55 + 0.14 * Math.min(age, 4.0);
    const deltaR = r - rFront;
    const packetEnv = Math.exp(-(deltaR * deltaR) / (2.0 * packetSigma * packetSigma));
    const radialFade = 1.0 - smoothstepJS(st.maxRadiusM * 0.70, st.maxRadiusM + 0.8, r);
    const timeFade = Math.exp(-age * 0.40);

    let wakeLobe = 1.0;
    const dirLen = Math.hypot(st.dirX, st.dirZ);
    if (dirLen > 0.05 && r > 0.08) {
      const ux = st.dirX / dirLen;
      const uz = st.dirZ / dirLen;
      const along = (dx * ux + dz * uz) / r;
      // Kelvin trailing V-wake enrichment + bow pressure wave
      const trailingArm = Math.exp(-Math.pow(along + 0.58, 2.0) / 0.18);
      const bowCrest = Math.max(0.0, along) * 0.55;
      wakeLobe = 0.44 + 0.72 * trailingArm + bowCrest;
    }

    const kRing = 5.4;
    const phase = deltaR * kRing;
    const s = Math.sin(phase);
    const c = Math.cos(phase);
    const smoothFacetS = s - Math.sin(s * 6.0 * Math.PI) / (10.5 * Math.PI);
    // Use cos-centered wave packet so wavefront peak (deltaR == 0) immediately lifts surfaceY & foam
    const packetWave = c * 0.76 + (s * 0.82 + smoothFacetS * 0.18) * 0.24;
    const dPacketWave = -s * 0.76 + c * 0.24;

    const env = st.amplitude * waveAmpScale * packetEnv * radialFade * timeFade * wakeLobe;
    dispY += env * packetWave;

    if (r > 1e-3) {
      const dWaveDr = env * kRing * dPacketWave;
      const rx = dx / r;
      const rz = dz / r;
      dHdx += dWaveDr * rx;
      dHdz += dWaveDr * rz;
      orbVx += env * st.speedMps * rx * c * 0.55;
      orbVz += env * st.speedMps * rz * c * 0.55;
    }

    const ringStrength =
      packetEnv * radialFade * timeFade * wakeLobe * (0.48 + 0.52 * Math.max(0.0, c));
    if (ringStrength * 0.86 > rippleFoam) {
      rippleFoam = clamp01(ringStrength * 0.86);
    }
  }

  return { dispY, dHdx, dHdz, orbVx, orbVz, rippleFoam };
}

function interpolateEstuaryWaterColorRgb(weights, depthM) {
  const shallow = ESTUARY_SPECTRAL_PALETTE.streamShallowRgb;
  const jade = ESTUARY_SPECTRAL_PALETTE.canyonJadeRgb;
  const brackish = ESTUARY_SPECTRAL_PALETTE.estuaryBrackishRgb;
  const pelagic = ESTUARY_SPECTRAL_PALETTE.pelagicOceanRgb;

  const oceanProgress = clamp01(weights.ocean + weights.lake * 0.42);
  const depthProgress = smoothstepJS(0.35, 3.25, depthM);
  const tMid = clamp01(oceanProgress * 0.68 + depthProgress * 0.48);
  const tDeep = clamp01(weights.ocean * 0.72 + smoothstepJS(1.35, 4.2, depthM) * 0.55);

  const r1 = shallow[0] + (jade[0] - shallow[0]) * smoothstepJS(0.0, 0.55, tMid);
  const g1 = shallow[1] + (jade[1] - shallow[1]) * smoothstepJS(0.0, 0.55, tMid);
  const b1 = shallow[2] + (jade[2] - shallow[2]) * smoothstepJS(0.0, 0.55, tMid);

  const brkT = smoothstepJS(0.25, 0.85, tMid);
  const r2 = r1 + (brackish[0] - r1) * brkT;
  const g2 = g1 + (brackish[1] - g1) * brkT;
  const b2 = b1 + (brackish[2] - b1) * brkT;

  const r3 = clamp01(r2 + (pelagic[0] - r2) * tDeep);
  const g3 = clamp01(g2 + (pelagic[1] - g2) * tDeep);
  const b3 = clamp01(b2 + (pelagic[2] - b2) * tDeep);

  const hexInt =
    (Math.round(r3 * 255) << 16) | (Math.round(g3 * 255) << 8) | Math.round(b3 * 255);
  return {
    r: Number(r3.toFixed(5)),
    g: Number(g3.toFixed(5)),
    b: Number(b3.toFixed(5)),
    hex: '#' + hexInt.toString(16).padStart(6, '0'),
  };
}

/**
 * High-precision real-time wave height, bathymetric depth, surface normal, current velocity,
 * dynamic vessel/creature ripple field & C2-continuous estuary spectral sampler.
 * Guarantees strict vertical ordering: bedY < subsurfaceY < surfaceY < crestFoamY and zero NaN.
 *
 * @param {number} x World X coordinate (meters)
 * @param {number} z World Z coordinate (meters)
 * @param {number} [timeSec=0] Simulation elapsed time (seconds)
 * @param {string|object} [waterDomain='ocean'] 'ocean' | 'lake' | 'river' | 'estuary' | 'waterfall_plunge' or config
 */
export function sampleMultiLayerWaterSurfaceAt(x, z, timeSec = 0, waterDomain = 'ocean') {
  const wx = Number.isFinite(Number(x)) ? Number(x) : 0.0;
  const wz = Number.isFinite(Number(z)) ? Number(z) : 0.0;
  const t = Number.isFinite(Number(timeSec)) ? Number(timeSec) : 0.0;
  const domainCfg = waterDomain && typeof waterDomain === 'object' ? waterDomain : null;
  const weights = resolveDomainBlendWeightsJS(waterDomain, domainCfg, wz);

  // Dominant profile label for telemetry backward compatibility
  let dominantProfile = WATER_DOMAIN_PROFILES.river;
  let bestW = -1.0;
  for (const key of ['ocean', 'lake', 'river', 'waterfall_plunge']) {
    if (weights[key] > bestW) {
      bestW = weights[key];
      dominantProfile = WATER_DOMAIN_PROFILES[key];
    }
  }

  const baseSurfaceY = Number.isFinite(Number(domainCfg?.baseSurfaceY))
    ? Number(domainCfg.baseSurfaceY)
    : 0.0;

  let nominalDepthM = 0.0;
  if (
    domainCfg &&
    (Number.isFinite(Number(domainCfg.depthM)) ||
      (Number.isFinite(Number(domainCfg.baseSurfaceY)) && Number.isFinite(Number(domainCfg.bedY))))
  ) {
    nominalDepthM = sampleBathymetricDepthM(wx, wz, dominantProfile, domainCfg);
  } else {
    for (const key of ['ocean', 'lake', 'river', 'waterfall_plunge']) {
      const w = weights[key];
      if (w <= 1e-6) continue;
      nominalDepthM += w * sampleBathymetricDepthM(wx, wz, WATER_DOMAIN_PROFILES[key], domainCfg);
    }
  }

  const bedY = Number.isFinite(Number(domainCfg?.bedY))
    ? Number(domainCfg.bedY)
    : baseSurfaceY - nominalDepthM;

  const waveAmpScale = clampRange(
    domainCfg?.waveScale ?? GLOBAL_WATER_SHADER_UNIFORMS.uWaveAmplitudeScale.value,
    0.0,
    3.0,
    1.0
  );
  const freezeDamp =
    1.0 -
    0.72 *
      clamp01(
        Math.max(
          GLOBAL_SEASON_SHADER_UNIFORMS.uSnowAccumulation.value,
          GLOBAL_SEASON_SHADER_UNIFORMS.uFrostRimIntensity.value
        )
      ) *
      (1.0 - smoothstepJS(0.12, 0.55, nominalDepthM));
  const shoalDamp = 0.25 + 0.75 * smoothstepJS(0.06, 0.52, nominalDepthM);
  const effScale = waveAmpScale * shoalDamp * freezeDamp;

  let dispY = 0.0;
  let dHdx = 0.0;
  let dHdz = 0.0;
  let orbVx = 0.0;
  let orbVz = 0.0;
  let crestAccum = 0.0;
  let blendedSubRatio = 0.0;
  let blendedFlowX = 0.0;
  let blendedFlowZ = 0.0;
  let blendedCurrentSpeed = 0.0;

  // Evaluate C2-weighted domain Gerstner wave fields without frequency-chirp phase tearing
  for (const key of ['ocean', 'lake', 'river', 'waterfall_plunge']) {
    const w = weights[key];
    if (w <= 1e-6) continue;
    const prof = WATER_DOMAIN_PROFILES[key];
    const evalRes = evalGerstnerProfileBandsJS(wx, wz, t, prof, effScale);
    dispY += w * evalRes.dispY;
    dHdx += w * evalRes.dHdx;
    dHdz += w * evalRes.dHdz;
    orbVx += w * evalRes.orbVx;
    orbVz += w * evalRes.orbVz;
    crestAccum += w * evalRes.crestAccum;
    blendedSubRatio += w * prof.subsurfaceRatio;
    blendedFlowX += w * prof.flowDir[0];
    blendedFlowZ += w * prof.flowDir[1];
    blendedCurrentSpeed += w * prof.currentSpeedMps;
  }

  // Optional radial concentric plunge-pool wave rings weighted smoothly by plunge weight
  let plungeFoam = 0.0;
  const plungeWeight = domainCfg?.plungeCenter ? 1.0 : weights.waterfall_plunge;
  if (plungeWeight > 1e-4) {
    const pc = domainCfg?.plungeCenter || GLOBAL_WATER_SHADER_UNIFORMS.uPlungeRippleOrigin.value;
    const px = Number.isFinite(Number(pc?.x)) ? Number(pc.x) : 0.0;
    const pz = Number.isFinite(Number(pc?.z)) ? Number(pc.z) : 0.0;
    const rx = wx - px;
    const rz = wz - pz;
    const r = Math.hypot(rx, rz);
    const radialDecay = Math.exp(-r * 0.14);
    const ringPhase = r * 2.85 - t * 4.20;
    const ringS = Math.sin(ringPhase);
    const ringC = Math.cos(ringPhase);
    const ringAmp = 0.048 * radialDecay * waveAmpScale * plungeWeight;
    dispY += ringAmp * ringS;
    if (r > 1e-4) {
      dHdx += (ringAmp * 2.85 * ringC * rx) / r;
      dHdz += (ringAmp * 2.85 * ringC * rz) / r;
    }
    plungeFoam = clamp01(plungeWeight * radialDecay * (0.45 + 0.55 * Math.max(0.0, ringS)));
  }

  // Dynamic vessel bow-wake & frog/otter splash impulses from 8-slot ring buffer
  const dynRip = evalDynamicRippleFieldAtJS(wx, wz, t, Math.max(0.35, waveAmpScale));
  dispY += dynRip.dispY;
  dHdx += dynRip.dHdx;
  dHdz += dynRip.dHdz;
  orbVx += dynRip.orbVx;
  orbVz += dynRip.orbVz;

  // Clamp dispY so surfaceY ALWAYS stays strictly above bedY + 0.12m
  const minSurfaceY = bedY + 0.12;
  const surfaceY = Math.max(minSurfaceY, baseSurfaceY + dispY);
  const depthM = Math.max(0.12, surfaceY - bedY);

  // Layer 2 subsurfaceY: -0.28m ~ -0.55m below surfaceY in normal channels, strictly > bedY
  const targetSubOffset = clampRange(
    domainCfg?.subsurfaceOffsetM ??
      Math.max(GLOBAL_WATER_SHADER_UNIFORMS.uSubsurfaceOffsetM.value, depthM * blendedSubRatio),
    0.28,
    0.55,
    0.38
  );
  const safeSubOffset = depthM >= 0.68 ? Math.min(targetSubOffset, depthM - 0.12) : depthM * 0.48;
  const subsurfaceY = surfaceY - safeSubOffset;

  // Analytical unit surface normal (+Y up)
  const nLen = Math.hypot(-dHdx, 1.0, -dHdz) || 1.0;
  const normal = {
    x: Number((-dHdx / nLen).toFixed(6)),
    y: Number((1.0 / nLen).toFixed(6)),
    z: Number((-dHdz / nLen).toFixed(6)),
  };

  // Flow direction + current velocity vector (m/s)
  let flowX = blendedFlowX;
  let flowZ = blendedFlowZ;
  const fNorm = Math.hypot(flowX, flowZ);
  if (fNorm > 1e-6) {
    flowX /= fNorm;
    flowZ /= fNorm;
  } else {
    flowX = 0.0;
    flowZ = 1.0;
  }
  if (domainCfg?.flowDir && typeof domainCfg.flowDir === 'object') {
    const fx = Number(domainCfg.flowDir.x ?? domainCfg.flowDir[0]);
    const fz = Number(domainCfg.flowDir.z ?? domainCfg.flowDir.y ?? domainCfg.flowDir[1]);
    const fl = Math.hypot(fx, fz);
    if (Number.isFinite(fl) && fl > 1e-6) {
      flowX = fx / fl;
      flowZ = fz / fl;
    }
  }
  const baseSpeed =
    blendedCurrentSpeed *
    clampRange(GLOBAL_WATER_SHADER_UNIFORMS.uWaterFlowSpeed.value / 1.18, 0.15, 3.0, 1.0);
  const currentVec = {
    x: Number((flowX * baseSpeed + orbVx).toFixed(5)),
    y: Number((dispY * 0.35).toFixed(5)),
    z: Number((flowZ * baseSpeed + orbVz).toFixed(5)),
  };

  // Stepped shoreline white foam (< 0.42m), ocean whitecaps, plunge foam & dynamic wake/splash foam
  const foamThresh = GLOBAL_WATER_SHADER_UNIFORMS.uShoreFoamDepthThresholdM.value;
  const shallowFoam = depthM < foamThresh ? 1.0 - smoothstepJS(0.08, foamThresh, depthM) : 0.0;
  const whitecapFoam = clamp01((crestAccum - 0.82) * 0.65);
  const foamIntensity = Number(
    clamp01(
      Math.max(shallowFoam * 0.92, Math.max(whitecapFoam, Math.max(plungeFoam, dynRip.rippleFoam)))
    ).toFixed(5)
  );

  // Layer 4 crestFoamY: strictly > surfaceY
  const crestFoamY = surfaceY + 0.065 + 0.135 * foamIntensity;
  const calmBathymetricDepthM = Math.max(0.12, baseSurfaceY - bedY);
  const spectralTint = interpolateEstuaryWaterColorRgb(weights, calmBathymetricDepthM);

  return {
    surfaceY: Number(surfaceY.toFixed(5)),
    bedY: Number(bedY.toFixed(5)),
    depthM: Number(depthM.toFixed(5)),
    normal,
    currentVec,
    foamIntensity,
    dynamicRippleDispM: Number(dynRip.dispY.toFixed(5)),
    dynamicRippleFoam: Number(dynRip.rippleFoam.toFixed(5)),
    subsurfaceY: Number(subsurfaceY.toFixed(5)),
    crestFoamY: Number(crestFoamY.toFixed(5)),
    waterTintHex: spectralTint.hex,
    waterTintRgb: spectralTint,
    domainWeights: {
      ocean: Number(weights.ocean.toFixed(5)),
      lake: Number(weights.lake.toFixed(5)),
      river: Number(weights.river.toFixed(5)),
      waterfall_plunge: Number(weights.waterfall_plunge.toFixed(5)),
    },
    domain: dominantProfile.key,
  };
}

/**
 * Evaluates a C2-continuous longitudinal 4-layer watershed sample at normalized progress u in [0, 1]
 * spanning the 4 canonical hydrological reaches:
 *   - Stage 0 [0.00 .. 0.22]: Upstream Waterfall Plunge Basin (上游瀑布深潭)
 *   - Stage 1 [0.22 .. 0.56]: Emerald Canyon Stream & Shoals (峡谷清透浅滩溪流, includes < 1.2m cobble shoals)
 *   - Stage 2 [0.56 .. 0.80]: Braided Sandbar Estuary Delta (河口三角洲咸淡水交汇带, seaLevel 0.000m asymptotic lock)
 *   - Stage 3 [0.80 .. 1.00]: Southern Pelagic Open Ocean (南部远洋深海)
 */
export function sampleContinuousWaterLongitudinalProfileAt(
  progressU,
  timeSec = 0,
  options = {}
) {
  const u = clamp01(Number.isFinite(Number(progressU)) ? Number(progressU) : 0.0);
  const seaLevelY = Number.isFinite(Number(options.seaLevelY)) ? Number(options.seaLevelY) : 0.0;
  const headwaterDropM = Number.isFinite(Number(options.headwaterDropM))
    ? Math.max(0.0, Number(options.headwaterDropM))
    : 0.44;
  const startZ = Number.isFinite(Number(options.startZ)) ? Number(options.startZ) : -120.0;
  const endZ = Number.isFinite(Number(options.endZ)) ? Number(options.endZ) : 960.0;

  const wz = startZ + (endZ - startZ) * u;
  const meanderAmp = 18.0 * (1.0 - smootherstepC2JS(0.62, 0.92, u));
  const wx = Number(options.centerX ?? 225.0) + Math.sin(u * Math.PI * 3.5) * meanderAmp;

  // C2-continuous hydraulic elevation curve reaching exact seaLevelY at u = 0.56 (estuary entry)
  // so the entire river-mouth -> delta estuary -> southern ocean junction has 0.000000 m base fault!
  const upstreamFallT = 1.0 - smootherstepC2JS(0.0, 0.56, u);
  const baseSurfaceY = seaLevelY + headwaterDropM * upstreamFallT;

  // C2-continuous bathymetric thalweg depth profile (includes < 1.2m crystal cobble shoal reach around u in [0.24, 0.44])
  const plungeToShoal = smootherstepC2JS(0.0, 0.24, u);
  const shoalToEstuary = smootherstepC2JS(0.42, 0.72, u);
  const estuaryToPelagic = smootherstepC2JS(0.70, 0.98, u);
  const shoalRipple = 0.12 * Math.sin(u * Math.PI * 8.0) * (1.0 - estuaryToPelagic);
  const baseDepthM =
    2.15 * (1.0 - plungeToShoal) +
    0.86 * plungeToShoal * (1.0 - shoalToEstuary) +
    1.85 * shoalToEstuary * (1.0 - estuaryToPelagic) +
    3.95 * estuaryToPelagic +
    shoalRipple;
  const cleanDepthM = Math.max(0.42, baseDepthM);

  // Smooth C2 partition-of-unity weights across waterfall_plunge -> river -> brackish lake/delta -> ocean
  const tPlungeOut = smootherstepC2JS(0.08, 0.26, u);
  const tEstuaryIn = smootherstepC2JS(0.52, 0.84, u);
  const wPlunge = 1.0 - tPlungeOut;
  const postPlunge = tPlungeOut;
  const brackishBell = Math.sin(tEstuaryIn * Math.PI) * 0.26;
  const wRiver = postPlunge * (1.0 - tEstuaryIn) * (1.0 - brackishBell);
  const wLake = postPlunge * brackishBell;
  const wOcean = postPlunge * tEstuaryIn * (1.0 - brackishBell);

  const stageLabel =
    u < 0.22
      ? 'upstream_waterfall_plunge'
      : u < 0.56
        ? 'canyon_clear_stream'
        : u < 0.80
          ? 'estuary_sandbar_delta'
          : 'southern_pelagic_ocean';

  const sample = sampleMultiLayerWaterSurfaceAt(wx, wz, timeSec, {
    baseSurfaceY,
    bedY: baseSurfaceY - cleanDepthM,
    continuousBathymetry: true,
    plungeCenter: { x: Number(options.centerX ?? 225.0), y: seaLevelY + headwaterDropM, z: startZ },
    domainWeights: {
      ocean: wOcean,
      lake: wLake,
      river: wRiver,
      waterfall_plunge: wPlunge,
    },
  });

  return {
    progressU: Number(u.toFixed(6)),
    stage: stageLabel,
    x: Number(wx.toFixed(4)),
    z: Number(wz.toFixed(4)),
    baseSurfaceY: Number(baseSurfaceY.toFixed(6)),
    ...sample,
  };
}

/**
 * Continuously audits 1,000 longitudinal points from Upstream Waterfall -> Canyon Stream ->
 * Delta Estuary -> Southern Ocean, certifying strict 4-layer ordering (bedY < subsurfaceY < surfaceY < crestFoamY),
 * < 0.001m (0.000m zero-fault) junction elevation continuity, and smooth C1 spectral color transition.
 */
export function verifyContinuousEstuaryWaterJunction(options = {}) {
  const sampleCount = Math.max(100, Math.round(Number(options.sampleCount) || 1000));
  const timeSec = Number.isFinite(Number(options.timeSec)) ? Number(options.timeSec) : 2.4;

  let strictOrderPassCount = 0;
  let nanCount = 0;
  let maxEstuaryAdjacentSurfaceStepM = 0.0;
  let maxLongitudinalColorStep = 0.0;
  let shallowShoalSampleCount = 0;
  let prev = null;

  for (let i = 0; i < sampleCount; i++) {
    const u = i / (sampleCount - 1);
    const cur = sampleContinuousWaterLongitudinalProfileAt(u, timeSec, options);
    const vals = [
      cur.bedY,
      cur.subsurfaceY,
      cur.surfaceY,
      cur.crestFoamY,
      cur.depthM,
      cur.normal.x,
      cur.normal.y,
      cur.normal.z,
      cur.waterTintRgb.r,
      cur.waterTintRgb.g,
      cur.waterTintRgb.b,
    ];
    if (vals.some((v) => !Number.isFinite(v) || Number.isNaN(v))) {
      nanCount++;
    }
    if (
      cur.bedY < cur.subsurfaceY &&
      cur.subsurfaceY < cur.surfaceY &&
      cur.surfaceY < cur.crestFoamY
    ) {
      strictOrderPassCount++;
    }
    if (cur.depthM < 1.2) {
      shallowShoalSampleCount++;
    }
    if (prev) {
      if (u >= 0.56) {
        const dSurf = Math.abs(cur.baseSurfaceY - prev.baseSurfaceY);
        if (dSurf > maxEstuaryAdjacentSurfaceStepM) {
          maxEstuaryAdjacentSurfaceStepM = dSurf;
        }
      }
      const dCol = Math.hypot(
        cur.waterTintRgb.r - prev.waterTintRgb.r,
        cur.waterTintRgb.g - prev.waterTintRgb.g,
        cur.waterTintRgb.b - prev.waterTintRgb.b
      );
      if (dCol > maxLongitudinalColorStep) {
        maxLongitudinalColorStep = dCol;
      }
    }
    prev = cur;
  }

  // Exact infinitesimal left/right limit check across the 3 domain junctions (u = 0.22, 0.56, 0.80)
  const junctionUs = [0.22, 0.56, 0.80];
  let maxJunctionSurfaceFaultM = 0.0;
  let maxJunctionColorFault = 0.0;
  const epsU = 1e-6;
  for (const ju of junctionUs) {
    const left = sampleContinuousWaterLongitudinalProfileAt(ju - epsU, timeSec, options);
    const right = sampleContinuousWaterLongitudinalProfileAt(ju + epsU, timeSec, options);
    const surfFault = Math.abs(right.surfaceY - left.surfaceY);
    const colFault = Math.hypot(
      right.waterTintRgb.r - left.waterTintRgb.r,
      right.waterTintRgb.g - left.waterTintRgb.g,
      right.waterTintRgb.b - left.waterTintRgb.b
    );
    if (surfFault > maxJunctionSurfaceFaultM) maxJunctionSurfaceFaultM = surfFault;
    if (colFault > maxJunctionColorFault) maxJunctionColorFault = colFault;
  }

  const upstreamHead = sampleContinuousWaterLongitudinalProfileAt(0.28, timeSec, options);
  const estuaryMid = sampleContinuousWaterLongitudinalProfileAt(0.68, timeSec, options);
  const southernOcean = sampleContinuousWaterLongitudinalProfileAt(1.0, timeSec, options);

  const passed =
    nanCount === 0 &&
    strictOrderPassCount === sampleCount &&
    maxJunctionSurfaceFaultM < 0.001 &&
    maxEstuaryAdjacentSurfaceStepM < 0.001 &&
    maxLongitudinalColorStep < 0.025;

  return {
    passed,
    sampleCount,
    strictOrderPassCount,
    nanCount,
    shallowShoalSampleCount,
    maxJunctionSurfaceFaultM: Number(maxJunctionSurfaceFaultM.toFixed(6)),
    maxEstuaryAdjacentSurfaceStepM: Number(maxEstuaryAdjacentSurfaceStepM.toFixed(6)),
    maxJunctionColorFault: Number(maxJunctionColorFault.toFixed(6)),
    maxLongitudinalColorStep: Number(maxLongitudinalColorStep.toFixed(6)),
    spectralCheckpoints: {
      canyonStreamHex: upstreamHead.waterTintHex,
      estuaryDeltaHex: estuaryMid.waterTintHex,
      southernOceanHex: southernOcean.waterTintHex,
    },
  };
}

/**
 * Constructs the V19 R8-01 4-Layer Volumetric Voxel Water ShaderMaterial Set with strict depth-buffer
 * and renderOrder separation (zero Z-fighting):
 *   1) layer1RiverbedMaterial (renderOrder 10, depthWrite: true): Stepped riverbed/seabed + swaying weeds
 *      + <1.2m shallow-crystal Beer-Lambert absorption & wave pseudo-refraction + wet rock luminance floor.
 *   2) layer2SubsurfaceCausticsMaterial (renderOrder 20, depthWrite: false, polygonOffset -1):
 *      View-parallax Dual-Scrolling Voxel Caustics Lattice & downstream drifting micro-bubble ribbons (-0.28m ~ -0.55m).
 *   3) layer3SurfaceWaveMaterial (renderOrder 30, depthWrite: false, polygonOffset -2):
 *      C2-blended 3-band orthogonal Gerstner stepped waves, anisotropic microfacet GGX Sun (warm gold) & Moon
 *      (cool silver) glint path, 8-slot dynamic vessel-wake / splash ripple field & <0.42m stepped shoreline foam.
 *   4) layer4CascadeFoamMaterial (renderOrder 40, depthWrite: false, polygonOffset -3):
 *      Thick volumetric waterfall core curtain, outer splash droplet voxel sheath, cliff-top crest lip,
 *      churning plunge foam cluster, continuous toroidal mist cloud, continuous C2 mist-rainbow ribbon & ripple rings.
 */
export function createMultiLayerWaterMaterialSet(options = {}) {
  const profile = resolveWaterDomainProfile(options.waterDomain || options.domain || 'river');
  const baseSurfaceY = Number.isFinite(Number(options.baseSurfaceY))
    ? Number(options.baseSurfaceY)
    : 0.0;
  const sunDir = options.sunDirection
    ? options.sunDirection.clone().normalize()
    : GLOBAL_VOXEL_LIGHTING_UNIFORMS.uSunDirection.value.clone().normalize();
  const skyCol = new THREE.Color(options.skyColor || '#a8d6f8');
  const sunCol = new THREE.Color(options.sunColor || '#fff4de');
  const fogCol = new THREE.Color(options.fogColor || '#324552');
  const fogDensity = options.fogDensity ?? 0.0050;

  const domainIdUniform = { value: profile.id };
  const baseSurfaceYUniform = { value: baseSurfaceY };

  const makeSharedWaterUniforms = () => ({
    uTime: GLOBAL_WATER_SHADER_UNIFORMS.uTime,
    uWaterDomainId: domainIdUniform,
    uBaseSurfaceY: baseSurfaceYUniform,
    uShallowColor: GLOBAL_WATER_SHADER_UNIFORMS.uWaterShallowColor,
    uMidColor: GLOBAL_WATER_SHADER_UNIFORMS.uWaterMidColor,
    uDeepColor: GLOBAL_WATER_SHADER_UNIFORMS.uWaterDeepColor,
    uFoamColor: GLOBAL_WATER_SHADER_UNIFORMS.uWaterFoamColor,
    uBeerExtinction: GLOBAL_WATER_SHADER_UNIFORMS.uBeerExtinction,
    uShallowClarityDepthM: GLOBAL_WATER_SHADER_UNIFORMS.uShallowClarityDepthM,
    uPseudoRefractionStrength: GLOBAL_WATER_SHADER_UNIFORMS.uPseudoRefractionStrength,
    uCausticsIntensity: GLOBAL_WATER_SHADER_UNIFORMS.uCausticsIntensity,
    uCausticsScrollSpeed: GLOBAL_WATER_SHADER_UNIFORMS.uCausticsScrollSpeed,
    uSubsurfaceOffsetM: GLOBAL_WATER_SHADER_UNIFORMS.uSubsurfaceOffsetM,
    uShoreFoamDepthThresholdM: GLOBAL_WATER_SHADER_UNIFORMS.uShoreFoamDepthThresholdM,
    uWaveAmplitudeScale: GLOBAL_WATER_SHADER_UNIFORMS.uWaveAmplitudeScale,
    uFlowDir: GLOBAL_WATER_SHADER_UNIFORMS.uWaterFlowDir,
    uFlowSpeed: GLOBAL_WATER_SHADER_UNIFORMS.uWaterFlowSpeed,
    uFresnelStrength: GLOBAL_WATER_SHADER_UNIFORMS.uFresnelStrength,
    uSunGlintIntensity: GLOBAL_WATER_SHADER_UNIFORMS.uSunGlintIntensity,
    uMoonDir: GLOBAL_WATER_SHADER_UNIFORMS.uMoonDir,
    uMoonColor: GLOBAL_WATER_SHADER_UNIFORMS.uMoonColor,
    uCascadeMistOpacity: GLOBAL_WATER_SHADER_UNIFORMS.uCascadeMistOpacity,
    uWaterfallRainbowStrength: GLOBAL_WATER_SHADER_UNIFORMS.uWaterfallRainbowStrength,
    uPlungeRippleOrigin: GLOBAL_WATER_SHADER_UNIFORMS.uPlungeRippleOrigin,
    uPlungeRippleStrength: GLOBAL_WATER_SHADER_UNIFORMS.uPlungeRippleStrength,
    uDynamicRipples: GLOBAL_WATER_SHADER_UNIFORMS.uDynamicRipples,
    uDynamicRippleParams: GLOBAL_WATER_SHADER_UNIFORMS.uDynamicRippleParams,
    uSunDir: { value: sunDir.clone() },
    uSunColor: { value: sunCol.clone() },
    uSkyColor: { value: skyCol.clone() },
    uFogColor: { value: fogCol.clone() },
    uFogDensity: { value: fogDensity },
    uShadowedAlbedoFloor: GLOBAL_VOXEL_LIGHTING_UNIFORMS.uShadowedAlbedoFloor,
    uSkyBounceColor: GLOBAL_VOXEL_LIGHTING_UNIFORMS.uSkyBounceColor,
    uHostileSurfaceGloom: GLOBAL_VOXEL_LIGHTING_UNIFORMS.uHostileSurfaceGloom,
    uHeightFogColor: GLOBAL_VOXEL_LIGHTING_UNIFORMS.uHeightFogColor,
    uHeightFogParams: GLOBAL_VOXEL_LIGHTING_UNIFORMS.uHeightFogParams,
    uSeasonWeights: GLOBAL_SEASON_SHADER_UNIFORMS.uSeasonWeights,
    uSnowAccumulation: GLOBAL_SEASON_SHADER_UNIFORMS.uSnowAccumulation,
    uSurfaceWetness: GLOBAL_SEASON_SHADER_UNIFORMS.uSurfaceWetness,
    uFrostRimIntensity: GLOBAL_SEASON_SHADER_UNIFORMS.uFrostRimIntensity,
    uLightningFlash: GLOBAL_SEASON_SHADER_UNIFORMS.uLightningFlash,
    uManaSporeRim: GLOBAL_SEASON_SHADER_UNIFORMS.uManaSporeRim,
    uManaSporeColor: GLOBAL_SEASON_SHADER_UNIFORMS.uManaSporeColor,
    uEclipseTint: GLOBAL_SEASON_SHADER_UNIFORMS.uEclipseTint,
    uEclipseCrimsonColor: GLOBAL_SEASON_SHADER_UNIFORMS.uEclipseCrimsonColor,
    uSubterraneanBiolumRim: GLOBAL_SEASON_SHADER_UNIFORMS.uSubterraneanBiolumRim,
    uSubterraneanBiolumColor: GLOBAL_SEASON_SHADER_UNIFORMS.uSubterraneanBiolumColor,
  });

  // --------------------------------------------------------------------------
  // LAYER 1: Stepped Bathymetric Riverbed / Seabed, Pseudo-Refraction & <1.2m Crystal Transmittance
  // --------------------------------------------------------------------------
  const layer1RiverbedMaterial = new THREE.ShaderMaterial({
    name: 'V19WaterLayer1_BathymetricRiverbed',
    vertexColors: true,
    transparent: false,
    depthWrite: true,
    depthTest: true,
    side: THREE.FrontSide,
    uniforms: makeSharedWaterUniforms(),
    vertexShader: /* glsl */ `
      attribute float aWaterDepth;
      attribute float aAquaticWeedMask;
      attribute float aCavity;

      uniform float uTime;
      uniform float uBaseSurfaceY;
      uniform vec2 uFlowDir;
      uniform float uFlowSpeed;

      #include <common>
      #include <color_pars_vertex>

      varying vec3 vWorldPos;
      varying vec3 vWorldNormal;
      varying float vWaterDepth;
      varying float vCavity;
      varying float vWeedMask;

      void main() {
        #include <color_vertex>
        vec3 localPos = position;
        float weed = clamp(aAquaticWeedMask, 0.0, 1.0);
        if (weed > 0.01) {
          vec2 flow = normalize(uFlowDir + vec2(1e-5, 0.0));
          float swayPhase = uTime * (1.85 * uFlowSpeed) + position.x * 2.3 + position.z * 1.9;
          float sway = sin(swayPhase) * 0.075 + 0.035;
          localPos.x += flow.x * sway * weed;
          localPos.z += flow.y * sway * weed;
        }
        vec4 worldPos = modelMatrix * vec4(localPos, 1.0);
        vWorldPos = worldPos.xyz;
        vWorldNormal = normalize(mat3(modelMatrix) * normal);
        float inferredDepth = max(0.05, uBaseSurfaceY - worldPos.y);
        vWaterDepth = aWaterDepth > 0.01 ? aWaterDepth : inferredDepth;
        vCavity = clamp(aCavity, 0.0, 1.0);
        vWeedMask = weed;
        gl_Position = projectionMatrix * viewMatrix * worldPos;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      uniform vec3 uShallowColor;
      uniform vec3 uMidColor;
      uniform vec3 uDeepColor;
      uniform vec3 uBeerExtinction;
      uniform float uShallowClarityDepthM;
      uniform float uPseudoRefractionStrength;
      uniform float uCausticsIntensity;
      uniform float uCausticsScrollSpeed;
      uniform vec2 uFlowDir;
      uniform float uFlowSpeed;
      uniform vec3 uSunDir;
      uniform vec3 uSunColor;
      uniform vec3 uMoonDir;
      uniform vec3 uMoonColor;
      uniform vec3 uSkyBounceColor;
      uniform float uShadowedAlbedoFloor;
      uniform float uHostileSurfaceGloom;
      uniform vec3 uFogColor;
      uniform float uFogDensity;
      uniform vec3 uHeightFogColor;
      uniform vec4 uHeightFogParams;

      #include <common>
      #include <color_pars_fragment>

      varying vec3 vWorldPos;
      varying vec3 vWorldNormal;
      varying float vWaterDepth;
      varying float vCavity;
      varying float vWeedMask;

      float bedHash21(vec2 p) {
        vec3 p3 = fract(vec3(p.xyx) * 0.1031);
        p3 += dot(p3, p3.yzx + 33.33);
        return fract((p3.x + p3.y) * p3.z);
      }

      void main() {
        vec3 bedAlbedo = vec3(0.32, 0.34, 0.30);
        #if defined( USE_COLOR_ALPHA )
          bedAlbedo = vColor.rgb;
        #elif defined( USE_COLOR )
          bedAlbedo = vColor;
        #endif

        float depthM = clamp(vWaterDepth, 0.05, 5.20);
        vec2 flow = normalize(uFlowDir + vec2(1e-5, 0.0));
        vec2 perp = vec2(-flow.y, flow.x);
        float wt = uTime * uFlowSpeed;

        // Wave-coupled underwater pseudo-refraction world-offset shimmer on cobbles, sand & aquatic weeds
        float refrAmp = uPseudoRefractionStrength * smoothstep(0.06, 0.75, depthM) * (1.0 - smoothstep(2.2, 4.5, depthM) * 0.55);
        vec2 refrOffset = vec2(
          sin(vWorldPos.x * 3.1 + vWorldPos.z * 2.4 - wt * 2.35),
          cos(vWorldPos.x * 2.6 - vWorldPos.z * 3.3 - wt * 1.95)
        ) * refrAmp;
        vec2 refrWorldXz = vWorldPos.xz + refrOffset;

        // Stepped micro-voxel wet cobble & riparian sand grain with refractive micro-shimmer
        vec2 voxCell = floor(refrWorldXz * 4.5);
        float grain = (bedHash21(voxCell) - 0.5) * 0.11;
        bedAlbedo = clamp(bedAlbedo * (1.0 + grain), vec3(0.032), vec3(0.96));

        // Enforce wet shadowed rock/cobble linear luminance floor (CIE L* >= 0.185 -> Y >= 0.028)
        float bedLum = dot(bedAlbedo, vec3(0.2126, 0.7152, 0.0722));
        if (bedLum < 0.0285) {
          bedAlbedo = max(bedAlbedo, vec3(0.024, 0.028, 0.034)) * (0.0285 / max(bedLum, 0.008));
        }

        vec3 N = normalize(vWorldNormal);
        vec3 L = normalize(uSunDir);
        vec3 M = normalize(uMoonDir);
        float dayVis = smoothstep(-0.04, 0.22, L.y);
        float nightVis = 1.0 - dayVis;
        float ndotl = max(dot(N, L), 0.0) * dayVis;
        float ndotm = max(dot(N, M), 0.0) * nightVis;
        float ao = mix(1.0, 0.48, vCavity);
        float floorLit = max(uShadowedAlbedoFloor, 0.25);
        vec3 skyBounce = mix(vec3(1.0), uSkyBounceColor * 1.15, 0.35) * floorLit;
        vec3 litBed = bedAlbedo * (skyBounce + uSunColor * ndotl * 0.82 + uMoonColor * ndotm * 0.28) * ao;

        // Projected dual-scrolling underwater caustics lattice dancing on refracted riverbed cobbles & weeds
        float ct = uTime * uCausticsScrollSpeed;
        vec2 cGridA = floor((refrWorldXz - flow * (ct * 0.52) + perp * (ct * 0.21)) * 6.0) / 6.0;
        vec2 cGridB = floor((refrWorldXz + flow * (ct * 0.34) - perp * (ct * 0.44)) * 6.0) / 6.0;
        float latA = sin(cGridA.x * 7.4 + cGridA.y * 5.2 - ct * 2.1);
        float latB = cos(cGridB.x * 6.1 - cGridB.y * 7.8 + ct * 1.8);
        float causticWeb = pow(clamp((latA * 0.5 + latB * 0.5) * 0.5 + 0.5, 0.0, 1.0), 3.1);
        float celestialCausticGate = mix(0.26 * smoothstep(0.05, 0.40, M.y), smoothstep(0.02, 0.28, L.y), dayVis);
        float causticFade = exp(-depthM * 0.52) * celestialCausticGate * uCausticsIntensity;
        vec3 causticTint = mix(mix(uShallowColor, uMoonColor, 0.5), mix(uShallowColor, uSunColor, 0.58), dayVis);
        litBed += causticTint * (causticWeb * 0.38 * causticFade);

        // Two-stage shallow-crystal Beer-Lambert absorption:
        // Below uShallowClarityDepthM (1.2m), water stays crystal-clear so cobbles, weeds & trout pop in 3D!
        float clarityKnee = max(0.45, uShallowClarityDepthM);
        float shallowClearScale = mix(0.26, 1.0, smoothstep(0.18, clarityKnee * 1.18, depthM));
        vec3 transmittance = exp(-uBeerExtinction * (depthM * shallowClearScale));
        float midT = smoothstep(clarityKnee * 0.45, clarityKnee * 1.55, depthM);
        float deepT = smoothstep(clarityKnee * 1.15, 3.85, depthM);
        vec3 columnScatter = mix(mix(uShallowColor, uMidColor, midT), uDeepColor, deepT);
        vec3 finalCol = litBed * transmittance + columnScatter * (vec3(1.0) - transmittance) * 0.86;
        finalCol *= mix(1.0, 0.78, clamp(uHostileSurfaceGloom, 0.0, 1.0));

        float camDist = distance(cameraPosition, vWorldPos);
        float baseFogF = 1.0 - exp(-uFogDensity * uFogDensity * camDist * camDist);
        finalCol = mix(finalCol, mix(uFogColor, uHeightFogColor, 0.35), clamp(baseFogF, 0.0, 1.0));

        gl_FragColor = vec4(finalCol, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `,
  });

  // --------------------------------------------------------------------------
  // LAYER 2: Subsurface Parallax Voxel Caustics Lattice & Suspended Bubble Ribbons
  //          (Positioned -0.28m ~ -0.55m below surfaceY for unmistakable multi-layer 3D depth)
  // --------------------------------------------------------------------------
  const layer2SubsurfaceCausticsMaterial = new THREE.ShaderMaterial({
    name: 'V19WaterLayer2_SubsurfaceCausticsAndCurrent',
    vertexColors: true,
    transparent: true,
    depthWrite: false,
    depthTest: true,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
    side: THREE.DoubleSide,
    uniforms: makeSharedWaterUniforms(),
    vertexShader: /* glsl */ `
      attribute float aWaterDepth;

      uniform float uTime;
      uniform float uWaveAmplitudeScale;
      uniform vec2 uFlowDir;
      uniform float uFlowSpeed;

      varying vec3 vWorldPos;
      varying vec2 vUv;
      varying float vWaterDepth;

      void main() {
        vUv = uv;
        vWaterDepth = aWaterDepth;
        vec4 worldPos = modelMatrix * vec4(position, 1.0);
        float t = uTime * uFlowSpeed;
        float internalWave = sin(worldPos.x * 1.65 + worldPos.z * 1.42 - t * 1.85) * 0.014 * uWaveAmplitudeScale;
        worldPos.y += internalWave * smoothstep(0.35, 0.95, max(aWaterDepth, 0.65));
        vWorldPos = worldPos.xyz;
        gl_Position = projectionMatrix * viewMatrix * worldPos;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      uniform vec3 uShallowColor;
      uniform vec3 uMidColor;
      uniform vec3 uDeepColor;
      uniform vec3 uFoamColor;
      uniform float uCausticsIntensity;
      uniform float uCausticsScrollSpeed;
      uniform vec2 uFlowDir;
      uniform float uFlowSpeed;
      uniform vec3 uSunDir;
      uniform vec3 uSunColor;
      uniform vec3 uMoonDir;
      uniform vec3 uMoonColor;
      uniform float uHostileSurfaceGloom;
      uniform vec3 uFogColor;
      uniform float uFogDensity;

      varying vec3 vWorldPos;
      varying vec2 vUv;
      varying float vWaterDepth;

      float subHash21(vec2 p) {
        vec3 p3 = fract(vec3(p.xyx) * 0.1031);
        p3 += dot(p3, p3.yzx + 33.33);
        return fract((p3.x + p3.y) * p3.z);
      }

      void main() {
        vec2 flow = normalize(uFlowDir + vec2(1e-5, 0.0));
        vec2 perp = vec2(-flow.y, flow.x);
        float ct = uTime * uCausticsScrollSpeed;
        float ft = uTime * uFlowSpeed;
        float depthM = max(0.35, vWaterDepth);

        // View-ray Snell parallax shift so Layer 2 visibly floats between Layer 1 cobbles and Layer 3 waves
        vec3 toCam = cameraPosition - vWorldPos;
        float camDist = length(toCam);
        vec3 V = toCam / max(camDist, 1e-5);
        vec2 parallaxXz = vWorldPos.xz - (V.xz / max(abs(V.y), 0.32)) * 0.14;

        // Dual-Scrolling Voxel Caustics Lattice (0.125m & 0.25m counter-scrolling micro-voxel grids)
        vec2 pA = floor((parallaxXz * 8.0) - flow * (ct * 3.6) + perp * (ct * 1.4));
        vec2 pB = floor((parallaxXz * 6.0) + flow * (ct * 2.5) - perp * (ct * 2.1));
        float cellA = sin(pA.x * 0.85 + pA.y * 0.68) * cos(pA.x * 0.52 - pA.y * 0.91);
        float cellB = cos(pB.x * 0.76 - pB.y * 0.82) * sin(pB.x * 0.64 + pB.y * 0.73);
        float lattice = smoothstep(0.28, 0.76, (cellA + cellB) * 0.5 + 0.5);

        // Downstream drifting micro-bubble ribbons & suspended emerald current threads
        float along = dot(parallaxXz, flow);
        float across = dot(parallaxXz, perp);
        vec2 bubbleCell = vec2(floor(across * 6.0), floor(along * 3.5 - ft * 4.2));
        float bSeed = subHash21(bubbleCell);
        float ribbonLane = smoothstep(0.64, 0.94, sin(across * 3.2 + sin(along * 0.55 - ft * 0.8) * 1.4) * 0.5 + 0.5);
        float microBubbles = step(0.74, bSeed) * ribbonLane;

        vec3 L = normalize(uSunDir);
        vec3 M = normalize(uMoonDir);
        float dayVis = smoothstep(-0.05, 0.26, L.y);
        float celestialGate = mix(0.32 + 0.38 * smoothstep(0.0, 0.45, M.y), 0.42 + 0.58 * dayVis, dayVis);
        vec3 lightTint = mix(uMoonColor, uSunColor, dayVis);

        float depthVis = smoothstep(0.30, 0.72, depthM) * (1.0 - smoothstep(3.4, 5.4, depthM) * 0.40);
        vec3 subTint = mix(uShallowColor, uMidColor, smoothstep(0.55, 2.35, depthM));
        vec3 latticeCol = mix(subTint, mix(uShallowColor, lightTint, 0.52), lattice * 0.86);
        latticeCol = mix(latticeCol, uFoamColor, microBubbles * 0.78);
        latticeCol *= mix(1.0, 0.74, clamp(uHostileSurfaceGloom, 0.0, 1.0));

        float alpha = clamp(
          (0.10 + lattice * 0.24 * uCausticsIntensity * celestialGate + microBubbles * 0.28) * depthVis,
          0.06,
          0.48
        );

        float fogF = 1.0 - exp(-uFogDensity * uFogDensity * camDist * camDist);
        latticeCol = mix(latticeCol, uFogColor, clamp(fogF, 0.0, 1.0));

        gl_FragColor = vec4(latticeCol, alpha);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `,
  });

  // --------------------------------------------------------------------------
  // LAYER 3: C2-Continuous Multi-Domain Gerstner Surface, Anisotropic Sun/Moon GGX Glint Path,
  //          8-Slot Dynamic Vessel-Wake / Splash Ripple Field & <1.2m Crystal Window
  // --------------------------------------------------------------------------
  const layer3SurfaceWaveMaterial = new THREE.ShaderMaterial({
    name: 'V19WaterLayer3_FresnelGerstnerSurface',
    vertexColors: true,
    transparent: true,
    depthWrite: false,
    depthTest: true,
    polygonOffset: true,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -2,
    side: THREE.DoubleSide,
    uniforms: makeSharedWaterUniforms(),
    vertexShader: /* glsl */ `
      attribute float aWaterDepth;
      attribute vec4 aWaterDomainWeights;

      uniform float uTime;
      uniform float uWaterDomainId;
      uniform float uWaveAmplitudeScale;
      uniform vec2 uFlowDir;
      uniform float uFlowSpeed;
      uniform float uSnowAccumulation;
      uniform float uFrostRimIntensity;
      uniform vec4 uDynamicRipples[8];
      uniform vec4 uDynamicRippleParams[8];

      #include <common>
      #include <color_pars_vertex>

      varying vec3 vWorldPos;
      varying vec3 vWorldNormal;
      varying vec2 vUv;
      varying float vWaterDepth;
      varying float vWaveCrest;
      varying float vDynamicRippleFoam;
      varying vec4 vDomainWeights;

      vec3 evalDomainWave3(
        vec2 xz,
        vec2 flow,
        vec2 ortho,
        vec2 diag,
        float amp1,
        float amp2,
        float amp3,
        float k1,
        float k2,
        float k3,
        float w1Spd,
        float w2Spd,
        float w3Spd,
        float scale,
        out float crestOut
      ) {
        float ph1 = dot(xz, flow) * k1 - uTime * w1Spd;
        float ph2 = dot(xz, ortho) * k2 - uTime * w2Spd;
        float ph3 = dot(xz, diag) * k3 - uTime * w3Spd;

        float s1 = sin(ph1); float c1 = cos(ph1);
        float s2 = sin(ph2); float c2 = cos(ph2);
        float s3 = sin(ph3); float c3 = cos(ph3);

        float stepS1 = s1 - sin(s1 * 18.849556) * 0.0303;
        float h = ((s1 * 0.84 + stepS1 * 0.16) * amp1 + s2 * amp2 + s3 * amp3) * scale;
        vec2 grad = (
          flow * (c1 * k1 * amp1) +
          ortho * (c2 * k2 * amp2) +
          diag * (c3 * k3 * amp3)
        ) * scale;
        crestOut = clamp((s1 * 0.55 + s2 * 0.30 + s3 * 0.15) * 0.5 + 0.5, 0.0, 1.0);
        return vec3(h, grad.x, grad.y);
      }

      void main() {
        #include <color_vertex>
        vUv = uv;
        float depthM = aWaterDepth > 0.01 ? aWaterDepth : 1.35;
        vWaterDepth = depthM;

        vec4 worldPos = modelMatrix * vec4(position, 1.0);
        vec3 wNormal = normalize(mat3(modelMatrix) * normal);

        // Resolve C1/C2 continuous 4-domain partition of unity (x=ocean, y=lake, z=river, w=plunge)
        float attrSum = aWaterDomainWeights.x + aWaterDomainWeights.y + aWaterDomainWeights.z + aWaterDomainWeights.w;
        vec4 domW;
        if (attrSum > 0.001) {
          domW = aWaterDomainWeights / attrSum;
        } else {
          domW = vec4(
            clamp(1.0 - abs(uWaterDomainId - 0.0), 0.0, 1.0),
            clamp(1.0 - abs(uWaterDomainId - 1.0), 0.0, 1.0),
            clamp(1.0 - abs(uWaterDomainId - 2.0), 0.0, 1.0),
            clamp(1.0 - abs(uWaterDomainId - 3.0), 0.0, 1.0)
          );
          domW /= max(1e-4, domW.x + domW.y + domW.z + domW.w);
        }
        vDomainWeights = domW;

        vec2 flow = normalize(uFlowDir + vec2(1e-5, 0.0));
        vec2 ortho = vec2(flow.y, -flow.x);
        vec2 diag = normalize(flow * 0.62 - ortho * 0.78);

        float shoalDamp = 0.25 + 0.75 * smoothstep(0.06, 0.52, depthM);
        float freezeDamp = 1.0 - 0.72 * clamp(max(uSnowAccumulation, uFrostRimIntensity), 0.0, 1.0)
          * (1.0 - smoothstep(0.12, 0.55, depthM));
        float horiz = smoothstep(0.55, 0.90, abs(wNormal.y));
        float scale = uWaveAmplitudeScale * shoalDamp * freezeDamp * horiz;

        vec3 waveSum = vec3(0.0);
        float crestSum = 0.0;
        float cTmp = 0.0;

        if (domW.x > 0.001) {
          waveSum += domW.x * evalDomainWave3(worldPos.xz, flow, ortho, diag, 0.135, 0.064, 0.028, 0.62, 1.18, 2.45, 1.48, 2.05, 3.15, scale, cTmp);
          crestSum += domW.x * cTmp;
        }
        if (domW.y > 0.001) {
          waveSum += domW.y * evalDomainWave3(worldPos.xz, flow, ortho, diag, 0.032, 0.020, 0.010, 1.26, 1.96, 3.28, 1.38, 1.84, 2.46, scale, cTmp);
          crestSum += domW.y * cTmp;
        }
        if (domW.z > 0.001) {
          waveSum += domW.z * evalDomainWave3(worldPos.xz, flow, ortho, diag, 0.040, 0.019, 0.012, 1.86, 2.64, 4.10, 2.45, 1.96, 3.35, scale, cTmp);
          crestSum += domW.z * cTmp;
        }
        if (domW.w > 0.001) {
          waveSum += domW.w * evalDomainWave3(worldPos.xz, flow, ortho, diag, 0.062, 0.040, 0.024, 2.12, 2.42, 3.85, 3.12, 2.86, 4.18, scale, cTmp);
          crestSum += domW.w * cTmp;
        }

        // Dynamic 8-slot vessel bow-wake & frog/otter splash wave displacement
        float dynH = 0.0;
        vec2 dynGrad = vec2(0.0);
        float dynFoam = 0.0;
        for (int i = 0; i < 8; i++) {
          vec4 rip = uDynamicRipples[i];
          if (abs(rip.w) > 1e-4) {
            vec4 rp = uDynamicRippleParams[i];
            float age = uTime - rip.z;
            float maxLife = rp.y / max(0.45, rp.x) + 1.8;
            if (age >= 0.0 && age <= maxLife) {
              vec2 dXz = worldPos.xz - rip.xy;
              float r = length(dXz);
              if (r <= rp.y + 1.6) {
                float rFront = age * rp.x;
                float sig = 0.55 + 0.14 * min(age, 4.0);
                float dR = r - rFront;
                float pEnv = exp(-(dR * dR) / (2.0 * sig * sig));
                float rFade = 1.0 - smoothstep(rp.y * 0.70, rp.y + 0.8, r);
                float tFade = exp(-age * 0.40);
                float wakeLobe = 1.0;
                float dLen = length(rp.zw);
                if (dLen > 0.05 && r > 0.08) {
                  float along = dot(dXz / r, rp.zw / dLen);
                  wakeLobe = 0.44 + 0.72 * exp(-((along + 0.58) * (along + 0.58)) / 0.18) + max(0.0, along) * 0.55;
                }
                float ph = dR * 5.4;
                float sR = sin(ph);
                float cR = cos(ph);
                float env = rip.w * max(0.35, uWaveAmplitudeScale) * pEnv * rFade * tFade * wakeLobe * horiz;
                dynH += env * (cR * 0.76 + sR * 0.24);
                if (r > 1e-3) {
                  dynGrad += (dXz / r) * (env * 5.4 * (-sR * 0.76 + cR * 0.24));
                }
                dynFoam = max(dynFoam, pEnv * rFade * tFade * wakeLobe * (0.48 + 0.52 * max(0.0, cR)) * 0.86);
              }
            }
          }
        }

        worldPos.y += waveSum.x + dynH;
        vec2 totalGrad = waveSum.yz + dynGrad;
        wNormal = normalize(wNormal + vec3(-totalGrad.x * 1.25, 0.0, -totalGrad.y * 1.25));

        vWaveCrest = crestSum;
        vDynamicRippleFoam = clamp(dynFoam, 0.0, 0.95);
        vWorldPos = worldPos.xyz;
        vWorldNormal = wNormal;
        gl_Position = projectionMatrix * viewMatrix * worldPos;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      uniform vec3 uShallowColor;
      uniform vec3 uMidColor;
      uniform vec3 uDeepColor;
      uniform vec3 uFoamColor;
      uniform vec3 uBeerExtinction;
      uniform float uShallowClarityDepthM;
      uniform float uShoreFoamDepthThresholdM;
      uniform float uFresnelStrength;
      uniform float uSunGlintIntensity;
      uniform vec2 uFlowDir;
      uniform float uFlowSpeed;
      uniform vec3 uPlungeRippleOrigin;
      uniform float uPlungeRippleStrength;
      uniform vec4 uDynamicRipples[8];
      uniform vec4 uDynamicRippleParams[8];
      uniform vec3 uSunDir;
      uniform vec3 uSunColor;
      uniform vec3 uMoonDir;
      uniform vec3 uMoonColor;
      uniform vec3 uSkyColor;
      uniform float uHostileSurfaceGloom;
      uniform vec3 uFogColor;
      uniform float uFogDensity;
      uniform vec3 uHeightFogColor;
      uniform vec4 uHeightFogParams;
      uniform float uSnowAccumulation;
      uniform float uSurfaceWetness;
      uniform float uFrostRimIntensity;
      uniform float uLightningFlash;
      uniform float uManaSporeRim;
      uniform vec3 uManaSporeColor;
      uniform float uEclipseTint;
      uniform vec3 uEclipseCrimsonColor;
      uniform float uSubterraneanBiolumRim;
      uniform vec3 uSubterraneanBiolumColor;

      #include <common>
      #include <color_pars_fragment>

      varying vec3 vWorldPos;
      varying vec3 vWorldNormal;
      varying vec2 vUv;
      varying float vWaterDepth;
      varying float vWaveCrest;
      varying float vDynamicRippleFoam;
      varying vec4 vDomainWeights;

      float surfHash21(vec2 p) {
        vec3 p3 = fract(vec3(p.xyx) * 0.1031);
        p3 += dot(p3, p3.yzx + 33.33);
        return fract((p3.x + p3.y) * p3.z);
      }

      float surfNoise2(vec2 p) {
        vec2 i = floor(p);
        vec2 f = fract(p);
        f = f * f * (3.0 - 2.0 * f);
        return mix(
          mix(surfHash21(i), surfHash21(i + vec2(1.0, 0.0)), f.x),
          mix(surfHash21(i + vec2(0.0, 1.0)), surfHash21(i + vec2(1.0, 1.0)), f.x),
          f.y
        );
      }

      // Elevation-responsive Anisotropic Microfacet GGX Sun/Moon Glint Path Evaluator
      float evalAnisotropicWaterGGX(vec3 N, vec3 V, vec3 celDir, float facetSparkle) {
        float NdotL = max(dot(N, celDir), 0.0);
        float NdotV = max(dot(N, V), 0.02);
        if (NdotL <= 0.0005) return 0.0;

        vec3 H = normalize(celDir + V);
        float NdotH = max(dot(N, H), 0.0);

        // Align tangent along horizontal celestial azimuth to stretch golden/silver shimmer ribbon toward horizon
        vec3 azimAxis = vec3(celDir.x, 0.0, celDir.z);
        float azLen = length(azimAxis);
        azimAxis = azLen > 1e-4 ? (azimAxis / azLen) : vec3(0.0, 0.0, 1.0);
        vec3 T = normalize(azimAxis - N * dot(azimAxis, N) + vec3(1e-5, 0.0, 0.0));
        vec3 B = normalize(cross(N, T));

        float TdotH = dot(T, H);
        float BdotH = dot(B, H);

        float highElev = smoothstep(0.05, 0.62, celDir.y);
        float alphaLong = mix(0.28, 0.092, highElev);
        float alphaTrans = mix(0.062, 0.038, highElev);

        float anisoTerm = (TdotH * TdotH) / (alphaLong * alphaLong)
                        + (BdotH * BdotH) / (alphaTrans * alphaTrans)
                        + (NdotH * NdotH);
        float D = 1.0 / max(3.14159265 * alphaLong * alphaTrans * anisoTerm * anisoTerm, 1e-4);

        float aAvg = sqrt(alphaLong * alphaTrans);
        float kG = (aAvg + 1.0) * (aAvg + 1.0) * 0.125;
        float G1V = NdotV / (NdotV * (1.0 - kG) + kG);
        float G1L = NdotL / (NdotL * (1.0 - kG) + kG);
        float F = 0.028 + 0.972 * pow(1.0 - clamp(dot(V, H), 0.0, 1.0), 5.0);

        float rawSpec = (D * G1V * G1L * F) / max(4.0 * NdotV, 0.08);
        float scaled = rawSpec * (0.68 + 0.85 * facetSparkle);
        // Soft shoulder compression so gilded/silver glint ribbons sparkle vividly without flat-white clipping
        return scaled / (1.0 + scaled * 0.68);
      }

      void main() {
        vec3 N = normalize(vWorldNormal);
        vec3 toCam = cameraPosition - vWorldPos;
        float camDist = length(toCam);
        vec3 V = toCam / max(camDist, 1e-5);
        vec3 L = normalize(uSunDir);
        vec3 M = normalize(uMoonDir.y > 0.03 ? uMoonDir : vec3(-L.x, max(0.28, -L.y), -L.z));
        vec2 flow = normalize(uFlowDir + vec2(1e-5, 0.0));
        vec2 perp = vec2(-flow.y, flow.x);
        float t = uTime * uFlowSpeed;

        float depthM = clamp(vWaterDepth, 0.06, 5.20);

        // Dual-scale micro-capillary normal perturbation for crisp sun/moon glint scales
        float nA = surfNoise2(vWorldPos.xz * 3.8 - flow * (t * 1.15));
        float nB = surfNoise2(vWorldPos.xz * 7.6 + perp * (t * 0.88));
        float nC = surfNoise2(vWorldPos.xz * 13.5 - flow * (t * 1.52) + vec2(2.3, 4.7));
        float facetSparkle = smoothstep(0.56, 0.90, nB * 0.55 + nC * 0.55);
        vec3 shadingN = normalize(N + vec3((nA - 0.5) * 0.17 + (nC - 0.5) * 0.07, 0.0, (nB - 0.5) * 0.17));

        // C2-continuous estuary spectral gradient (#4fb8b0 shallow stream -> #1f7a8c brackish estuary -> #0d3b56 pelagic ocean)
        float oceanEstuaryBias = clamp(vDomainWeights.x + vDomainWeights.y * 0.42, 0.0, 1.0);
        float clarityKnee = max(0.45, uShallowClarityDepthM);
        vec3 beerT = exp(-uBeerExtinction * depthM * mix(0.32, 1.0, smoothstep(0.18, clarityKnee * 1.15, depthM)));
        float midT = clamp(smoothstep(0.35, 1.65, depthM) * 0.72 + oceanEstuaryBias * 0.42, 0.0, 1.0);
        float deepT = clamp(smoothstep(1.35, 3.85, depthM) * 0.68 + vDomainWeights.x * 0.46, 0.0, 1.0);
        vec3 waterBodyCol = mix(mix(uShallowColor, uMidColor, midT), uDeepColor, deepT);
        #if defined( USE_COLOR_ALPHA )
          waterBodyCol = mix(waterBodyCol, vColor.rgb, 0.24);
        #elif defined( USE_COLOR )
          waterBodyCol = mix(waterBodyCol, vColor, 0.24);
        #endif
        waterBodyCol = mix(uShallowColor, waterBodyCol, 1.0 - beerT.g * 0.58);

        // Stepped Pixel Shoreline White Foam in shallow water (depth < 0.42m)
        float thresh = max(0.14, uShoreFoamDepthThresholdM);
        vec2 pixCell = floor(vWorldPos.xz * 8.0) / 8.0;
        float cellJitter = surfHash21(pixCell * 8.0);
        float shallowMask = 1.0 - smoothstep(thresh * 0.35, thresh, depthM);
        float swashPulse = fract(depthM * 5.2 + uTime * 0.82 + cellJitter * 0.28);
        float steppedBandA = step(0.42, swashPulse) * (1.0 - smoothstep(thresh * 0.55, thresh, depthM));
        float contactLip = 1.0 - smoothstep(0.05, 0.19, depthM + 0.025 * sin(uTime * 1.7 + pixCell.x * 3.0 + pixCell.y * 3.0));
        float shorelineFoam = clamp(max(contactLip * 0.90, steppedBandA * 0.78) * shallowMask * 1.25, 0.0, 0.94);

        // Continuous outward-expanding concentric plunge ripple lace on surface around uPlungeRippleOrigin
        float rPlunge = length(vWorldPos.xz - uPlungeRippleOrigin.xz);
        float plungeGate = uPlungeRippleStrength * (1.0 - smoothstep(1.2, 11.5, rPlunge))
          * (1.0 - smoothstep(0.8, 2.5, abs(vWorldPos.y - uPlungeRippleOrigin.y)));
        float ringWave = 1.0 - smoothstep(0.0, 0.14, abs(fract(rPlunge * 1.65 - uTime * 1.15 + (nA - 0.5) * 0.22) - 0.5));
        float plungeRippleFoam = ringWave * plungeGate * smoothstep(0.35, 0.75, nB) * 0.72;

        // Per-pixel dynamic vessel-wake & frog/otter splash micro-voxel foam lace
        float dynLace = vDynamicRippleFoam * (0.58 + 0.42 * step(0.34, surfHash21(pixCell * 8.0 + floor(uTime * 3.0) * 0.17)));
        for (int i = 0; i < 8; i++) {
          vec4 rip = uDynamicRipples[i];
          if (abs(rip.w) > 1e-4) {
            vec4 rp = uDynamicRippleParams[i];
            float age = uTime - rip.z;
            float maxLife = rp.y / max(0.45, rp.x) + 1.8;
            if (age >= 0.0 && age <= maxLife) {
              float rD = length(pixCell - rip.xy);
              if (rD <= rp.y + 1.0) {
                float dR = abs(rD - age * rp.x);
                float ringBand = (1.0 - smoothstep(0.0, 0.34, dR)) * exp(-age * 0.42) * (1.0 - smoothstep(rp.y * 0.72, rp.y, rD));
                dynLace = max(dynLace, ringBand * smoothstep(0.30, 0.75, nB) * 0.82);
              }
            }
          }
        }

        float crestWhitecap = smoothstep(0.82, 0.97, vWaveCrest) * smoothstep(0.85, 2.2, depthM) * 0.36;
        float foamMask = clamp(max(max(shorelineFoam, dynLace), max(plungeRippleFoam, crestWhitecap)), 0.0, 0.94);

        // View-dependent Schlick Fresnel sky & nocturnal starlight reflection
        float fresnel = (0.03 + 0.97 * pow(1.0 - max(dot(shadingN, V), 0.0), 4.0)) * clamp(uFresnelStrength, 0.0, 2.0);
        vec3 R = reflect(-V, shadingN);
        float sunVis = smoothstep(-0.04, 0.22, L.y);
        float moonVis = (1.0 - smoothstep(-0.06, 0.12, L.y)) * smoothstep(0.02, 0.25, M.y);

        vec3 daySkyRefl = mix(uSkyColor * 0.94, uSkyColor * vec3(0.56, 0.76, 0.98), smoothstep(0.02, 0.72, clamp(R.y, 0.0, 1.0)));
        vec3 nightSkyRefl = mix(vec3(0.08, 0.13, 0.22), uMoonColor * 0.36, smoothstep(0.0, 0.65, clamp(R.y, 0.0, 1.0)));
        vec3 skyRefl = mix(nightSkyRefl, daySkyRefl, sunVis);
        skyRefl = mix(skyRefl, uEclipseCrimsonColor * 0.72, clamp(uEclipseTint, 0.0, 1.0) * 0.55);
        skyRefl += uManaSporeColor * (clamp(uManaSporeRim, 0.0, 1.0) * 0.16 * fresnel);
        skyRefl += uSubterraneanBiolumColor * (clamp(uSubterraneanBiolumRim, 0.0, 1.2) * 0.18 * fresnel);

        // Dual-Celestial Anisotropic GGX Glint Path: warm gilded gold at dawn/day/dusk, cool silver scales under moonlight
        float glintStrength = clamp(uSunGlintIntensity, 0.0, 2.5);
        float sunAnisoGlint = evalAnisotropicWaterGGX(shadingN, V, L, facetSparkle) * sunVis * glintStrength;
        float moonAnisoGlint = evalAnisotropicWaterGGX(shadingN, V, M, facetSparkle) * moonVis * glintStrength * 0.68;
        float lowSunWarmth = 1.0 - smoothstep(0.04, 0.42, L.y);
        vec3 gildedSunTint = mix(uSunColor, vec3(1.0, 0.76, 0.36), lowSunWarmth * 0.58);

        float gloom = clamp(uHostileSurfaceGloom, 0.0, 1.0);
        vec3 finalCol = mix(waterBodyCol * mix(1.0, 0.78, gloom), uFoamColor * mix(1.0, 0.75, gloom), foamMask);
        finalCol = mix(finalCol, skyRefl * mix(1.0, 0.64, gloom), clamp(fresnel * 0.62 * (1.0 - foamMask * 0.75), 0.0, 0.74));
        finalCol += (gildedSunTint * sunAnisoGlint + uMoonColor * moonAnisoGlint) * (1.0 - foamMask * 0.52) * mix(1.0, 0.42, gloom);
        finalCol += vec3(0.32, 0.42, 0.56) * (uLightningFlash * 0.26);

        // Extra-clear < 1.2m shallow crystal window (0.16 ~ 0.32) so Layer 1 refracted cobbles/weeds & Layer 2 caustics read in true 4-layer 3D!
        float shallowWindowT = smoothstep(0.08, clarityKnee, depthM);
        float deepBodyT = smoothstep(clarityKnee, 2.85, depthM);
        float depthAlpha = mix(mix(0.16, 0.33, shallowWindowT), 0.83, deepBodyT);
        float alpha = clamp(depthAlpha + fresnel * 0.16 + foamMask * 0.42 + (sunAnisoGlint + moonAnisoGlint) * 0.14, 0.16, 0.94);

        float baseFogF = 1.0 - exp(-uFogDensity * uFogDensity * camDist * camDist);
        finalCol = mix(finalCol, mix(uFogColor, uHeightFogColor, 0.35), clamp(baseFogF, 0.0, 1.0));

        gl_FragColor = vec4(finalCol, alpha);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `,
  });

  // --------------------------------------------------------------------------
  // LAYER 4: Continuous Volumetric Cascade, Splash Sheath, Crest Lip, Plunge Foam Cluster,
  //          Continuous Toroidal Mist Cloud, Continuous Mist-Rainbow Arc & Dynamic Ripple Rings
  // --------------------------------------------------------------------------
  const layer4CascadeFoamMaterial = new THREE.ShaderMaterial({
    name: 'V19WaterLayer4_ContinuousVolumetricCascadeAndFoam',
    vertexColors: true,
    transparent: true,
    depthWrite: false,
    depthTest: true,
    polygonOffset: true,
    polygonOffsetFactor: -3,
    polygonOffsetUnits: -4,
    side: THREE.DoubleSide,
    uniforms: makeSharedWaterUniforms(),
    vertexShader: /* glsl */ `
      attribute float aCascadeRole;

      uniform float uTime;
      uniform vec2 uFlowDir;
      uniform float uFlowSpeed;

      #include <common>
      #include <color_pars_vertex>

      varying vec3 vWorldPos;
      varying vec3 vWorldNormal;
      varying vec2 vUv;
      varying float vRole;

      void main() {
        #include <color_vertex>
        vUv = uv;
        float role = aCascadeRole;
        vRole = role;

        vec3 localPos = position;
        float t = uTime * uFlowSpeed;

        if (abs(role - 1.0) < 0.4) {
          // Outer splashing droplet voxel sheath: lively downward pulse & micro-spray vibration
          float dropJitter = sin(t * 7.5 + position.x * 5.2 + position.y * 3.8 + position.z * 4.4);
          localPos.y += dropJitter * 0.045;
          localPos.x += cos(t * 5.4 + position.y * 4.1) * 0.022;
        } else if (abs(role - 3.0) < 0.4) {
          // Cliff-base churning plunge foam cluster: boiling upward heave
          float boil = sin(t * 5.8 + position.x * 3.6 + position.z * 3.9) * 0.055;
          localPos.y += max(-0.02, boil);
        } else if (abs(role - 4.0) < 0.4) {
          // Continuous rising water-mist cloud: coherent smooth breathing without tearing adjacent cells
          float breath = sin(uTime * 1.15 + position.x * 0.55 + position.z * 0.55);
          localPos.y += (breath * 0.5 + 0.5) * 0.22;
          localPos.x += sin(uTime * 0.85 + position.y * 1.2) * 0.05;
          localPos.z += cos(uTime * 0.75 + position.x * 1.1) * 0.05;
        } else if (abs(role - 6.0) < 0.4) {
          // Role 6: Welded continuous waterfall spray-rainbow arc (subtle coherent mist breath, zero seam split)
          localPos.y += sin(uTime * 0.9 + uv.x * 3.14159265) * 0.025;
        }

        vec4 worldPos = modelMatrix * vec4(localPos, 1.0);
        vWorldPos = worldPos.xyz;
        vWorldNormal = normalize(mat3(modelMatrix) * normal);
        gl_Position = projectionMatrix * viewMatrix * worldPos;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      uniform vec3 uShallowColor;
      uniform vec3 uMidColor;
      uniform vec3 uDeepColor;
      uniform vec3 uFoamColor;
      uniform float uFlowSpeed;
      uniform vec2 uFlowDir;
      uniform float uCascadeMistOpacity;
      uniform float uWaterfallRainbowStrength;
      uniform vec3 uPlungeRippleOrigin;
      uniform vec4 uDynamicRipples[8];
      uniform vec4 uDynamicRippleParams[8];
      uniform vec3 uSunDir;
      uniform vec3 uSunColor;
      uniform vec3 uMoonDir;
      uniform vec3 uMoonColor;
      uniform float uHostileSurfaceGloom;
      uniform vec3 uFogColor;
      uniform float uFogDensity;

      #include <common>
      #include <color_pars_fragment>

      varying vec3 vWorldPos;
      varying vec3 vWorldNormal;
      varying vec2 vUv;
      varying float vRole;

      float casHash21(vec2 p) {
        vec3 p3 = fract(vec3(p.xyx) * 0.1031);
        p3 += dot(p3, p3.yzx + 33.33);
        return fract((p3.x + p3.y) * p3.z);
      }

      float casSmoothNoise2(vec2 p) {
        vec2 i = floor(p);
        vec2 f = fract(p);
        f = f * f * (3.0 - 2.0 * f);
        return mix(
          mix(casHash21(i), casHash21(i + vec2(1.0, 0.0)), f.x),
          mix(casHash21(i + vec2(0.0, 1.0)), casHash21(i + vec2(1.0, 1.0)), f.x),
          f.y
        );
      }

      // Smooth C2 continuous 7-band optical dispersion spectrum for waterfall mist-rainbow (Role 6)
      vec3 evalContinuousMistRainbowSpectrum(float bandU) {
        float s = clamp(bandU, 0.0, 1.0);
        // Smooth physical dispersion from outer warm red-amber -> emerald-cyan -> inner violet-indigo
        vec3 c = 0.56 + 0.44 * cos(6.2831853 * (vec3(0.00, 0.33, 0.67) + s * 0.80));
        return clamp(c, vec3(0.05), vec3(1.0));
      }

      void main() {
        vec3 vtxCol = uShallowColor;
        #if defined( USE_COLOR_ALPHA )
          vtxCol = vColor.rgb;
        #elif defined( USE_COLOR )
          vtxCol = vColor;
        #endif

        float t = uTime * uFlowSpeed;
        vec3 N = normalize(vWorldNormal);
        vec3 L = normalize(uSunDir);
        float dayVis = smoothstep(-0.02, 0.24, L.y);
        float sunLit = mix(0.46, clamp(dot(N, L) * 0.35 + 0.72, 0.52, 1.04), dayVis);
        float gloom = clamp(uHostileSurfaceGloom, 0.0, 1.0);

        float lateral = abs(N.x) > 0.65 ? vWorldPos.z : vWorldPos.x;
        vec2 fallPix = vec2(floor(lateral * 8.0), floor(vWorldPos.y * 6.0 + t * 14.0));
        float strandNoise = casHash21(fallPix);
        float coarseRibbon = sin(lateral * 5.8 + sin(vWorldPos.y * 1.8 + t * 5.5) * 0.8) * 0.5 + 0.5;

        vec3 outCol = vtxCol;
        float outAlpha = 0.92;

        if (vRole < 0.5) {
          // Role 0: Primary thick core waterfall curtain (rich jade core + bright whitewater strands, zero gap)
          float foamThread = smoothstep(0.42, 0.86, coarseRibbon * 0.58 + strandNoise * 0.52);
          vec3 coreJade = mix(uMidColor, uShallowColor, 0.62);
          outCol = mix(coreJade, uFoamColor, foamThread * 0.82) * sunLit;
          outAlpha = clamp(0.91 + foamThread * 0.06, 0.91, 0.97);
        } else if (vRole < 1.5) {
          // Role 1: Outer splashing droplet voxel sheath
          float dropletCell = step(0.32, strandNoise * 0.65 + coarseRibbon * 0.45);
          outCol = mix(uShallowColor, uFoamColor, 0.74 + 0.22 * strandNoise) * sunLit;
          outAlpha = clamp(0.48 + dropletCell * 0.38, 0.42, 0.88);
        } else if (vRole < 2.5) {
          // Role 2: Cliff-top overflow crest lip (accelerating rollover whitewater)
          vec2 lipPix = vec2(floor(vWorldPos.x * 8.0), floor(vWorldPos.z * 8.0 - t * 9.5));
          float lipFoam = smoothstep(0.28, 0.80, casHash21(lipPix) * 0.55 + 0.45);
          outCol = mix(uShallowColor, uFoamColor, 0.68 + lipFoam * 0.28) * sunLit;
          outAlpha = clamp(0.89 + lipFoam * 0.07, 0.89, 0.96);
        } else if (vRole < 3.5) {
          // Role 3: Cliff-base churning plunge foam cluster (crestFoamY)
          vec2 boilPix = floor(vWorldPos.xz * 8.0 + vec2(sin(t * 2.4), -t * 3.2));
          float boilCell = casHash21(boilPix);
          outCol = mix(mix(uShallowColor, uFoamColor, 0.76), uFoamColor, boilCell * 0.24) * sunLit;
          outAlpha = clamp(0.78 + boilCell * 0.17, 0.76, 0.95);
        } else if (vRole < 4.5) {
          // Role 4: Continuous rising translucent water-mist cloud (smooth C1 cloud density, zero broken blocks)
          float mistWispA = casSmoothNoise2(vWorldPos.xz * 1.45 + vec2(uTime * 0.32, -uTime * 0.26));
          float mistWispB = casSmoothNoise2(vWorldPos.xy * 1.85 - vec2(uTime * 0.22, uTime * 0.42));
          float mistDensity = 0.58 + 0.42 * (mistWispA * 0.55 + mistWispB * 0.45);
          vec3 mistBase = mix(vec3(0.74, 0.86, 0.96), vec3(0.86, 0.95, 0.99), dayVis);
          outCol = mix(mistBase, uSunColor, 0.24 * clamp(L.y, 0.0, 1.0));
          outAlpha = clamp(uCascadeMistOpacity * 0.52 * mistDensity, 0.14, 0.46);
        } else if (vRole < 5.5) {
          // Role 5: Downstream continuous expanding concentric plunge + dynamic wake/splash ripple rings
          vec2 dXz = vWorldPos.xz - uPlungeRippleOrigin.xz;
          float r = length(dXz);
          vec2 stepXz = floor(vWorldPos.xz * 8.0) / 8.0;
          float rStep = length(stepXz - uPlungeRippleOrigin.xz);
          float phaseA = fract(rStep * 1.45 - t * 0.95);
          float phaseB = fract(rStep * 2.65 - t * 1.35 + 0.35);
          float ringA = 1.0 - smoothstep(0.0, 0.15, abs(phaseA - 0.5));
          float ringB = (1.0 - smoothstep(0.0, 0.11, abs(phaseB - 0.5))) * 0.72;
          float cellMask = 0.45 + 0.55 * casSmoothNoise2(vWorldPos.xz * 4.5 - vec2(0.0, t * 0.8));
          float distFade = 1.0 - smoothstep(1.5, 16.0, r);
          float ringStrength = max(ringA, ringB) * (0.28 + 0.72 * distFade) * cellMask;

          // Overlay dynamic 8-slot vessel wake & splash rings onto Layer 4 crest sheet
          float dynRing = 0.0;
          for (int i = 0; i < 8; i++) {
            vec4 rip = uDynamicRipples[i];
            if (abs(rip.w) > 1e-4) {
              vec4 rp = uDynamicRippleParams[i];
              float age = uTime - rip.z;
              float maxLife = rp.y / max(0.45, rp.x) + 1.8;
              if (age >= 0.0 && age <= maxLife) {
                float rDyn = length(stepXz - rip.xy);
                if (rDyn <= rp.y + 0.8) {
                  float dR = abs(rDyn - age * rp.x);
                  float band = (1.0 - smoothstep(0.0, 0.30, dR)) * exp(-age * 0.42) * (1.0 - smoothstep(rp.y * 0.72, rp.y, rDyn));
                  dynRing = max(dynRing, band * 0.85);
                }
              }
            }
          }
          float totalRing = max(ringStrength, dynRing);
          outCol = mix(uShallowColor, uFoamColor, 0.74 + 0.24 * max(ringA, dynRing)) * sunLit;
          outAlpha = clamp(0.04 + totalRing * 0.68, 0.03, 0.80);
        } else {
          // Role 6: Welded Continuous Waterfall Mist-Rainbow Optical Veil (C2 seamless arc & radial Gaussian bell)
          float arcFeather = smoothstep(0.0, 0.18, vUv.x) * (1.0 - smoothstep(0.82, 1.0, vUv.x));
          float radialBell = sin(clamp(vUv.y, 0.0, 1.0) * 3.14159265);
          radialBell = radialBell * radialBell;
          float mistShimmer = 0.86 + 0.14 * sin(vUv.x * 16.0 - uTime * 0.85 + vUv.y * 4.0);
          vec3 rainbowCol = evalContinuousMistRainbowSpectrum(vUv.y);
          rainbowCol = mix(rainbowCol, mix(rainbowCol, uSunColor, 0.28), 0.35);
          float solarRainbowGate = smoothstep(0.03, 0.24, L.y) * (1.0 - gloom * 0.85) * clamp(uWaterfallRainbowStrength, 0.0, 1.5);
          outCol = rainbowCol;
          outAlpha = clamp(arcFeather * radialBell * mistShimmer * solarRainbowGate * 0.30, 0.0, 0.36);
        }

        outCol *= mix(1.0, 0.75, gloom);
        float camDist = distance(cameraPosition, vWorldPos);
        float fogF = 1.0 - exp(-uFogDensity * uFogDensity * camDist * camDist);
        outCol = mix(outCol, uFogColor, clamp(fogF, 0.0, 1.0));

        gl_FragColor = vec4(outCol, outAlpha);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `,
  });

  registerAnimatedShaderMaterial(layer1RiverbedMaterial);
  registerAnimatedShaderMaterial(layer2SubsurfaceCausticsMaterial);
  registerAnimatedShaderMaterial(layer3SurfaceWaveMaterial);
  registerAnimatedShaderMaterial(layer4CascadeFoamMaterial);

  const matSet = {
    domain: profile.key,
    domainId: profile.id,
    layerOrder: Object.freeze([
      'layer1_bathymetric_riverbed',
      'layer2_subsurface_caustics',
      'layer3_fresnel_gerstner_surface',
      'layer4_volumetric_cascade_foam',
    ]),
    renderOrders: Object.freeze([10, 20, 30, 40]),
    layer1RiverbedMaterial,
    layer2SubsurfaceCausticsMaterial,
    layer3SurfaceWaveMaterial,
    layer4CascadeFoamMaterial,
    riverbedMaterial: layer1RiverbedMaterial,
    subsurfaceCausticsMaterial: layer2SubsurfaceCausticsMaterial,
    surfaceWaveMaterial: layer3SurfaceWaveMaterial,
    cascadeFoamMaterial: layer4CascadeFoamMaterial,
    materialsByLayer: [
      layer1RiverbedMaterial,
      layer2SubsurfaceCausticsMaterial,
      layer3SurfaceWaveMaterial,
      layer4CascadeFoamMaterial,
    ],
    setWaterDomain(nextDomain) {
      if (typeof nextDomain === 'number' && Number.isFinite(nextDomain)) {
        domainIdUniform.value = clampRange(nextDomain, 0.0, 3.0, 2.0);
        return WATER_DOMAIN_PROFILES.river;
      }
      const nextProf = resolveWaterDomainProfile(nextDomain);
      domainIdUniform.value = nextProf.id;
      this.domain = nextProf.key;
      this.domainId = nextProf.id;
      return nextProf;
    },
    setBaseSurfaceY(nextY) {
      if (Number.isFinite(Number(nextY))) {
        baseSurfaceYUniform.value = Number(nextY);
      }
    },
    dispose() {
      registeredMultiLayerWaterMaterialSets.delete(matSet);
      for (const m of this.materialsByLayer) {
        unregisterAnimatedShaderMaterial(m);
        m.dispose();
      }
    },
  };

  registeredMultiLayerWaterMaterialSets.add(matSet);
  return matSet;
}

/**
 * Helper to build a subdivided stepped micro-voxel horizontal quad sheet BufferGeometry
 * (0 smooth primitives) with per-vertex aWaterDepth, color, optional aWaterDomainWeights, and optional aCascadeRole.
 */
function buildSteppedWaterQuadGridGeometry({
  minX,
  maxX,
  minZ,
  maxZ,
  cellSizeM = 0.5,
  evalVertexFn,
  cascadeRole = null,
  includeDomainWeights = false,
}) {
  const step = Math.max(0.25, Number(cellSizeM) || 0.5);
  const nx = Math.max(1, Math.round((maxX - minX) / step));
  const nz = Math.max(1, Math.round((maxZ - minZ) / step));
  const dx = (maxX - minX) / nx;
  const dz = (maxZ - minZ) / nz;

  const positions = [];
  const normals = [];
  const uvs = [];
  const colors = [];
  const depths = [];
  const roles = [];
  const domWeights = [];
  const indices = [];

  let vCount = 0;
  for (let iz = 0; iz < nz; iz++) {
    const z0 = minZ + iz * dz;
    const z1 = z0 + dz;
    const zm = 0.5 * (z0 + z1);
    for (let ix = 0; ix < nx; ix++) {
      const x0 = minX + ix * dx;
      const x1 = x0 + dx;
      const xm = 0.5 * (x0 + x1);

      const cellSample = evalVertexFn(xm, zm);
      if (!cellSample || cellSample.skip) continue;

      const s00 = evalVertexFn(x0, z0) || cellSample;
      const s10 = evalVertexFn(x1, z0) || cellSample;
      const s11 = evalVertexFn(x1, z1) || cellSample;
      const s01 = evalVertexFn(x0, z1) || cellSample;

      const corners = [
        [x0, s00.y ?? cellSample.y, z0, s00],
        [x1, s10.y ?? cellSample.y, z0, s10],
        [x1, s11.y ?? cellSample.y, z1, s11],
        [x0, s01.y ?? cellSample.y, z1, s01],
      ];

      for (let c = 0; c < 4; c++) {
        const [cx, cy, cz, cs] = corners[c];
        positions.push(cx, cy, cz);
        normals.push(0, 1, 0);
        uvs.push((cx - minX) / Math.max(0.25, maxX - minX), (cz - minZ) / Math.max(0.25, maxZ - minZ));
        colors.push(cs.r ?? 0.31, cs.g ?? 0.72, cs.b ?? 0.69);
        depths.push(Math.max(0.05, cs.depthM ?? cellSample.depthM ?? 1.0));
        if (cascadeRole !== null) {
          roles.push(cs.role ?? cascadeRole);
        }
        if (includeDomainWeights) {
          const dw = cs.domainWeights || cellSample.domainWeights;
          domWeights.push(
            dw?.ocean ?? 0.0,
            dw?.lake ?? 0.0,
            dw?.river ?? 1.0,
            dw?.waterfall_plunge ?? 0.0
          );
        }
      }

      // Outward +Y CCW winding: (0, 3, 2), (0, 2, 1)
      indices.push(vCount, vCount + 3, vCount + 2, vCount, vCount + 2, vCount + 1);
      vCount += 4;
    }
  }

  const geom = new THREE.BufferGeometry();
  geom.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geom.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
  geom.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geom.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  geom.setAttribute('aWaterDepth', new THREE.Float32BufferAttribute(depths, 1));
  if (cascadeRole !== null) {
    geom.setAttribute('aCascadeRole', new THREE.Float32BufferAttribute(roles, 1));
  }
  if (includeDomainWeights) {
    geom.setAttribute('aWaterDomainWeights', new THREE.Float32BufferAttribute(domWeights, 4));
  }
  geom.setIndex(indices);
  geom.computeBoundingBox();
  geom.computeBoundingSphere();
  return geom;
}

/**
 * Builds a complete 4-layer physical-depth volumetric micro-voxel river / lake / estuary / ocean channel
 * THREE.Group (0 smooth geometric primitives, strict bedY < subsurfaceY < surfaceY < crestFoamY):
 *   - Supports longitudinal C2 estuary transition (options.estuaryTransition = true or options.downstreamSurfaceY)
 *     so river -> brackish estuary -> southern ocean meshes join at 0.000m with seamless spectral & wave continuity.
 */
export function buildMultiLayerWaterChannelMesh3D(options = {}) {
  const widthM = clampRange(options.widthM, 3.0, 120.0, 12.0);
  const lengthM = clampRange(options.lengthM, 4.0, 160.0, 18.0);
  const voxelSize = DEFAULT_VOXEL_SIZE; // 0.25m
  const surfaceY = Number.isFinite(Number(options.surfaceY)) ? Number(options.surfaceY) : 0.0;
  const downstreamSurfaceY = Number.isFinite(Number(options.downstreamSurfaceY))
    ? Number(options.downstreamSurfaceY)
    : surfaceY;
  const estuaryTransition =
    options.estuaryTransition === true ||
    String(options.waterDomain || '').toLowerCase().includes('estuary');
  const maxExcavationM = clampRange(options.maxDepthM, 0.85, 4.80, 2.25);
  const minChannelDepthM = clampRange(options.minChannelDepthM, 0.75, maxExcavationM, 0.85);
  const waterDomain = options.waterDomain || 'river';
  const seed = (Number(options.seed) || 1337) >>> 0;

  const matSet =
    options.materialSet ||
    createMultiLayerWaterMaterialSet({
      waterDomain,
      baseSurfaceY: surfaceY,
      flowDir: options.flowDir,
    });
  matSet.setBaseSurfaceY?.(surfaceY);

  const sx = Math.max(12, Math.round(widthM / voxelSize));
  const sz = Math.max(16, Math.round(lengthM / voxelSize));
  const bedFloorMarginVoxels = 3;
  const maxDropVoxels = Math.ceil(Math.abs(surfaceY - downstreamSurfaceY) / voxelSize);
  const maxDepthVoxels = Math.ceil(maxExcavationM / voxelSize) + maxDropVoxels;
  const sy = maxDepthVoxels + bedFloorMarginVoxels + 4;
  const surfaceVoxY = bedFloorMarginVoxels + maxDepthVoxels;
  const topRefY = Math.max(surfaceY, downstreamSurfaceY);
  const originOffset = {
    x: -0.5 * sx * voxelSize,
    y: topRefY - surfaceVoxY * voxelSize,
    z: -0.5 * sz * voxelSize,
  };

  const minZ = originOffset.z;
  const maxZ = originOffset.z + sz * voxelSize;
  const evalLocalSurfaceYAtZ = (wz) => {
    const zNorm = clamp01((wz - minZ) / Math.max(0.25, maxZ - minZ));
    // Lock final 25% of estuary channel to exact downstreamSurfaceY with C2 zero-slope tangent
    const c2 = estuaryTransition ? smootherstepC2JS(0.0, 0.75, zNorm) : smootherstepC2JS(0.0, 1.0, zNorm);
    return surfaceY + (downstreamSurfaceY - surfaceY) * c2;
  };
  const evalDomainWeightsAtZ = (wz) => {
    if (!estuaryTransition) {
      return resolveDomainBlendWeightsJS(waterDomain, null, wz);
    }
    const zNorm = clamp01((wz - minZ) / Math.max(0.25, maxZ - minZ));
    return resolveDomainBlendWeightsJS('estuary', { estuaryBlendT: zNorm }, wz);
  };

  const vol = new MicroVoxelVolume(sx, sy, sz);
  const wetSandCols = [0xbba582, 0xa89270, 0xc7b290];
  const darkCobbleCols = [0x38434d, 0x45515c, 0x313b45, 0x525e6b].map((c) =>
    enforceWetCanyonRockLuminanceFloorHex(c, 0.195)
  );
  const reefRockCols = [0x303a44, 0x384450].map((c) =>
    enforceWetCanyonRockLuminanceFloorHex(c, 0.195)
  );
  const aquaticWeedCols = [0x237a57, 0x2e946b, 0x1d6649];

  const bedElevGrid = new Float32Array(sx * sz);
  const weedTopGrid = new Float32Array(sx * sz);
  weedTopGrid.fill(-1e9);

  let thalwegMinBedY = Infinity;
  let thalwegMaxBedY = -Infinity;

  for (let vz = 0; vz < sz; vz++) {
    const wz = originOffset.z + (vz + 0.5) * voxelSize;
    const localSurfY = evalLocalSurfaceYAtZ(wz);
    const localSurfVoxY = Math.round((localSurfY - originOffset.y) / voxelSize);
    const meanderShift = Math.sin(wz * 0.18 + (seed & 15) * 0.4) * (sx * 0.08);
    for (let vx = 0; vx < sx; vx++) {
      const centerVx = sx * 0.5 + meanderShift;
      const normBank = clamp01(Math.abs(vx + 0.5 - centerVx) / (sx * 0.48));
      const h = (Math.imul(vx * 73856093, 1) ^ Math.imul(vz * 83492791, 1) ^ seed) >>> 0;
      const cobbleJitter = ((h & 3) - 1) * 0.08;

      let targetDepthM;
      if (normBank > 0.84) {
        const shoalT = (1.0 - normBank) / 0.16;
        targetDepthM = 0.25 + shoalT * 0.25;
      } else {
        const thalwegT = 1.0 - normBank / 0.84;
        targetDepthM =
          minChannelDepthM +
          (maxExcavationM - minChannelDepthM) * Math.pow(thalwegT, 0.85) +
          cobbleJitter;
      }
      targetDepthM = clampRange(targetDepthM, 0.25, maxExcavationM, minChannelDepthM);
      const depthVoxels = Math.max(1, Math.min(maxDepthVoxels, Math.round(targetDepthM / voxelSize)));
      const topBedVoxY = Math.max(0, localSurfVoxY - depthVoxels);

      const isWetSand = depthVoxels <= 2 || normBank > 0.78;
      const isReef = !isWetSand && (h >>> 4) % 29 === 0 && depthVoxels >= 5;
      const reefBump = isReef ? Math.min(2, depthVoxels - 3) : 0;
      const finalBedVoxY = Math.min(sy - 2, topBedVoxY + reefBump);

      for (let vy = 0; vy <= finalBedVoxY; vy++) {
        let col;
        if (isReef && vy >= finalBedVoxY - 1) {
          col = reefRockCols[(h >>> 2) % reefRockCols.length];
        } else if (isWetSand && vy === finalBedVoxY) {
          col = wetSandCols[h % wetSandCols.length];
        } else {
          col = darkCobbleCols[(vx + vz + vy + (h & 3)) % darkCobbleCols.length];
        }
        vol.set(vx, vy, vz, col, MAT_MATTE);
      }

      const colBedWorldY = originOffset.y + (finalBedVoxY + 1) * voxelSize;
      bedElevGrid[vz * sx + vx] = colBedWorldY;
      if (normBank <= 0.78) {
        if (colBedWorldY < thalwegMinBedY) thalwegMinBedY = colBedWorldY;
        if (colBedWorldY > thalwegMaxBedY) thalwegMaxBedY = colBedWorldY;
      }

      if (!isWetSand && !isReef && depthVoxels >= 5 && (h >>> 8) % 13 === 0) {
        const maxWeedVoxels = Math.min(3, depthVoxels - 3);
        if (maxWeedVoxels >= 1) {
          for (let wy = 1; wy <= maxWeedVoxels; wy++) {
            if (finalBedVoxY + wy < sy) {
              vol.set(
                vx,
                finalBedVoxY + wy,
                vz,
                aquaticWeedCols[(wy + (h & 1)) % aquaticWeedCols.length],
                MAT_MATTE
              );
            }
          }
          weedTopGrid[vz * sx + vx] = originOffset.y + (finalBedVoxY + 1) * voxelSize;
        }
      }
    }
  }

  const { geometry: bedGeom } = buildGreedyVoxelGeometry(vol, voxelSize, originOffset);
  const bedPos = bedGeom.getAttribute('position');
  const bedVCount = bedPos ? bedPos.count : 0;
  const bedDepthAttr = new Float32Array(bedVCount);
  const bedWeedAttr = new Float32Array(bedVCount);
  for (let i = 0; i < bedVCount; i++) {
    const vxPos = bedPos.getX(i);
    const vyPos = bedPos.getY(i);
    const vzPos = bedPos.getZ(i);
    bedDepthAttr[i] = Math.max(0.05, evalLocalSurfaceYAtZ(vzPos) - vyPos);
    const gx = Math.max(0, Math.min(sx - 1, Math.floor((vxPos - originOffset.x) / voxelSize)));
    const gz = Math.max(0, Math.min(sz - 1, Math.floor((vzPos - originOffset.z) / voxelSize)));
    const weedBase = weedTopGrid[gz * sx + gx];
    bedWeedAttr[i] = vyPos > weedBase + 0.02 ? clamp01((vyPos - weedBase) / 0.75) : 0.0;
  }
  bedGeom.setAttribute('aWaterDepth', new THREE.BufferAttribute(bedDepthAttr, 1));
  bedGeom.setAttribute('aAquaticWeedMask', new THREE.BufferAttribute(bedWeedAttr, 1));

  const sampleBedAtWorld = (wx, wz) => {
    const gx = Math.max(0, Math.min(sx - 1, Math.floor((wx - originOffset.x) / voxelSize)));
    const gz = Math.max(0, Math.min(sz - 1, Math.floor((wz - originOffset.z) / voxelSize)));
    return bedElevGrid[gz * sx + gx];
  };

  const minX = originOffset.x;
  const maxX = originOffset.x + sx * voxelSize;

  const targetSubDrop = clampRange(
    options.subsurfaceOffsetM ?? GLOBAL_WATER_SHADER_UNIFORMS.uSubsurfaceOffsetM.value,
    0.28,
    0.55,
    0.38
  );
  const subsurfacePlaneY = downstreamSurfaceY - targetSubDrop;
  const subsurfaceGeom = buildSteppedWaterQuadGridGeometry({
    minX,
    maxX,
    minZ,
    maxZ,
    cellSizeM: 0.5,
    evalVertexFn: (wx, wz) => {
      const locSurfY = evalLocalSurfaceYAtZ(wz);
      const locSubY = locSurfY - targetSubDrop;
      const bY = sampleBedAtWorld(wx, wz);
      const dM = locSurfY - bY;
      if (bY + 0.16 >= locSubY) {
        return { skip: true };
      }
      const tint = interpolateEstuaryWaterColorRgb(evalDomainWeightsAtZ(wz), dM);
      return { y: locSubY, depthM: dM, r: tint.r, g: tint.g, b: tint.b };
    },
  });

  const surfaceGeom = buildSteppedWaterQuadGridGeometry({
    minX,
    maxX,
    minZ,
    maxZ,
    cellSizeM: 0.5,
    includeDomainWeights: true,
    evalVertexFn: (wx, wz) => {
      const locSurfY = evalLocalSurfaceYAtZ(wz);
      const bY = sampleBedAtWorld(wx, wz);
      const dM = Math.max(0.08, locSurfY - bY);
      const dw = evalDomainWeightsAtZ(wz);
      const tint = interpolateEstuaryWaterColorRgb(dw, dM);
      return {
        y: locSurfY,
        depthM: dM,
        r: tint.r,
        g: tint.g,
        b: tint.b,
        domainWeights: dw,
      };
    },
  });

  const crestFoamPlaneY = downstreamSurfaceY + 0.085;
  const crestRippleGeom = buildSteppedWaterQuadGridGeometry({
    minX,
    maxX,
    minZ,
    maxZ,
    cellSizeM: 0.5,
    cascadeRole: 5.0,
    evalVertexFn: (wx, wz) => {
      const locSurfY = evalLocalSurfaceYAtZ(wz);
      const bY = sampleBedAtWorld(wx, wz);
      const dM = Math.max(0.08, locSurfY - bY);
      return { y: locSurfY + 0.085, depthM: dM, role: 5.0, r: 0.94, g: 0.99, b: 1.0 };
    },
  });

  const group = new THREE.Group();
  group.name = options.name || `multilayer_volumetric_water_${waterDomain}`;

  const meshL1 = new THREE.Mesh(bedGeom, matSet.layer1RiverbedMaterial);
  meshL1.name = 'water_layer1_riverbed';
  meshL1.renderOrder = 10;
  meshL1.receiveShadow = true;
  meshL1.userData.waterLayerIndex = 1;
  group.add(meshL1);

  const meshL2 = new THREE.Mesh(subsurfaceGeom, matSet.layer2SubsurfaceCausticsMaterial);
  meshL2.name = 'water_layer2_subsurface_caustics';
  meshL2.renderOrder = 20;
  meshL2.userData.waterLayerIndex = 2;
  group.add(meshL2);

  const meshL3 = new THREE.Mesh(surfaceGeom, matSet.layer3SurfaceWaveMaterial);
  meshL3.name = 'water_layer3_fresnel_surface';
  meshL3.renderOrder = 30;
  meshL3.userData.waterLayerIndex = 3;
  group.add(meshL3);

  const meshL4 = new THREE.Mesh(crestRippleGeom, matSet.layer4CascadeFoamMaterial);
  meshL4.name = 'water_layer4_crest_foam_ripples';
  meshL4.renderOrder = 40;
  meshL4.userData.waterLayerIndex = 4;
  group.add(meshL4);

  const resolvedBedY = Number.isFinite(thalwegMinBedY)
    ? thalwegMinBedY
    : downstreamSurfaceY - minChannelDepthM;
  group.userData.materialSet = matSet;
  group.userData.waterLayers = {
    layerCount: 4,
    domain: matSet.domain,
    estuaryTransition,
    bedY: Number(resolvedBedY.toFixed(4)),
    thalwegMaxBedY: Number(
      (Number.isFinite(thalwegMaxBedY) ? thalwegMaxBedY : downstreamSurfaceY - minChannelDepthM).toFixed(4)
    ),
    subsurfaceY: Number(subsurfacePlaneY.toFixed(4)),
    surfaceY: Number(downstreamSurfaceY.toFixed(4)),
    upstreamSurfaceY: Number(surfaceY.toFixed(4)),
    crestFoamY: Number(crestFoamPlaneY.toFixed(4)),
    strictOrdering:
      resolvedBedY < subsurfacePlaneY &&
      subsurfacePlaneY < downstreamSurfaceY &&
      downstreamSurfaceY < crestFoamPlaneY,
  };

  return group;
}
