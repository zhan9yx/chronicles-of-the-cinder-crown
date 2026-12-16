import { Box3, BufferAttribute, Group, Mesh, PlaneGeometry, Vector3 } from 'three';
import { createHeightFogAtmosphereController } from '../../engine/hybrid/HeightFogAndAtmosphereUpgrade.js';
import { createRouteCPackAdapter } from '../../engine/hybrid/RouteCPackAdapter.js';
import {
  WEATHER_PARTICLE_SHAPES,
  hasLiveWeatherAdapter,
} from './PreviewCapabilities.js';

// Shared morphology map lives in PreviewCapabilities.js so build-time indexing
// and the runtime shader adapter always agree.
const shapes = new Map(Object.entries(WEATHER_PARTICLE_SHAPES));

export function supportsWeatherPreview(entry, packId = '') {
  if (!entry || typeof entry !== 'object') return false;
  return hasLiveWeatherAdapter(packId ? { ...entry, packId } : entry, null);
}

function curtain(profile, tier) {
  const p = profile?.particleCurtainSpec, w = profile?.windVectorSpec;
  const modes = shapes.get(p?.morphology);
  if (!modes || !w || !(p.maxParticleCount > 0)) throw new Error('缺少可用的气象粒子和风场配置');
  const rising = ['mana_aurora_spores', 'subterranean_glow_spores'].includes(p.morphology);
  const fall = (p.fallSpeedRangeMps[0] + p.fallSpeedRangeMps[1]) * 0.5 * (rising ? -0.45 : 1);
  const size = (p.particleScaleRangeM[0] + p.particleScaleRangeM[1]) * 0.5;
  const controllers = modes.map((weatherMode, index) => {
    const c = createHeightFogAtmosphereController({ tier, weatherMode, seed: 4207 + index });
    const u = c.weatherMaterial.uniforms;
    u.uParticleColorA.value.setHex(p.primaryHex);
    u.uParticleColorB.value.setHex(p.secondaryHex);
    u.uParticleOpacity.value = p.opacity;
    u.uFallSpeed.value = fall;
    u.uDriftAmp.value = p.flutterAmplitudeM;
    u.uQuadWidth.value = weatherMode === 'rain' ? size * 0.3 : size;
    const stretch = Number.isFinite(p.stretchAlongVelocityFactor) ? p.stretchAlongVelocityFactor : 1;
    u.uQuadHeight.value = index ? size : size * stretch;
    const share = modes.length === 1 ? 1 : index ? 0.25 : 0.75;
    c.weatherFieldMesh.count = Math.floor(Math.min(p.maxParticleCount, c.weatherFieldMesh.count) * share);
    return c;
  });
  // The shader multiplies wind by absolute time. Use the integrated gust
  // displacement divided by time so gusts never accelerate with session age.
  const windVec = new Vector3();
  const rate = Math.PI * 2 * w.gustFrequencyHz;
  return {
    controllers,
    label: modes.length === 2 ? '雨幕与冰雹' : '气象粒子',
    wind(t) {
      const phase = rate * t;
      const speed = w.baseWindSpeedMps + (phase ? w.gustAmplitudeMps * (1 - Math.cos(phase)) / phase : 0);
      return windVec.set(w.dirX, w.dirY, w.dirZ).multiplyScalar(speed);
    },
    dispose() { controllers.forEach(c => c.dispose()); },
  };
}

function field(group, source) {
  // The engine locates billboards in world metres, independently of the
  // placeholder quad. Frame a local sample of the weather, not the whole sky.
  const bounds = new Box3(new Vector3(-4, 0, -4), new Vector3(4, 5, 4));
  const state = { focusPos: bounds.getCenter(new Vector3()), windVec: null };
  for (const c of source.controllers) {
    c.weatherMaterial.uniforms.uVolumeExtent.value.set(8, 5, 8);
    group.add(c.root);
  }
  return {
    bounds, label: source.label,
    update(t) {
      state.windVec = source.wind(t);
      for (const c of source.controllers) {
        c.update(0, t, state);
        c.sunShaftGroup.visible = false;
      }
    },
    dispose() {
      for (const c of source.controllers) c.weatherFieldMesh.dispose();
      source.dispose();
    },
  };
}

async function curtainPreview(group, entry, tier) {
  const profile = entry.createInstance?.();
  const tempest = profile?.weatherStateKey === 'thunder_tempest_deluge' &&
    profile.particleCurtainSpec?.morphology === 'thunder_storm_hail';
  // Keep the world sky shader out of all other selections, including C7.
  const skyModule = tempest ? await import('../../engine/CelestialSkyAndAuroraDome3D.js') : null;
  const effect = field(group, curtain(profile, tier));
  if (!skyModule) return effect;
  const sky = new skyModule.CelestialSkyAndAuroraDome3D({ weatherId: 'thunder_tempest_lightning' });
  sky.update(0, null, { far: 900 });
  group.add(sky.mesh);
  return {
    bounds: effect.bounds, label: effect.label,
    alignSky(camera) {
      sky.mesh.position.copy(camera.position);
      group.worldToLocal(sky.mesh.position);
      sky.mesh.scale.setScalar(camera.far * 0.935);
    },
    update(t) {
      effect.update(t);
      sky.uniforms.uTime.value = t;
    },
    dispose() { sky.dispose(); effect.dispose(); },
  };
}

async function recipePreview(group, entry, tier) {
  const adapter = createRouteCPackAdapter();
  let recipe;
  try {
    recipe = await adapter.applyWaterAndAtmosphereRecipe(entry, { tier });
    if (recipe.waterMaterial) {
      const geometry = new PlaneGeometry(6, 4, 40, 28).rotateX(-Math.PI / 2);
      const pos = geometry.attributes.position, depths = new Float32Array(pos.count);
      const maxDepth = entry.waterFlowRecipe.waterOpticalDepthM;
      for (let i = 0; i < pos.count; i++) {
        const shore = Math.min(3 - Math.abs(pos.getX(i)), 2 - Math.abs(pos.getZ(i)));
        depths[i] = 0.02 + Math.max(0, shore) * maxDepth / 2;
      }
      geometry.setAttribute('aWaterDepth', new BufferAttribute(depths, 1));
      group.add(new Mesh(geometry, recipe.waterMaterial));
      // The plane is displaced only in the vertex shader. Reserve the
      // trough so waves never pass through the gallery floor or its grid.
      const amplitude = recipe.waterOptions.waveAmplitude;
      return {
        label: '流动水面',
        bounds: new Box3(new Vector3(-3, -amplitude - 0.01, -2), new Vector3(3, amplitude, 2)),
        surface: true,
        update(t) { recipe.waterMaterial.update(0, t); },
        dispose() { geometry.dispose(); recipe.dispose(); },
      };
    }
    if (recipe.cascadeMesh) {
      group.add(recipe.cascadeMesh);
      return {
        label: '瀑布与水雾',
        update(t) { recipe.cascadeMesh.update(0, t); },
        dispose() { recipe.dispose(); },
      };
    }
    return field(group, {
      controllers: [recipe.atmosphereController], label: '气象粒子',
      wind: () => recipe.windVec, dispose: () => recipe.dispose(),
    });
  } catch (error) {
    recipe?.dispose();
    throw error;
  } finally {
    adapter.dispose();
  }
}

export async function buildWeatherPreview(entry, options = {}) {
  const { lodLevel = 0, isMobile = false, packId = '' } = options || {};
  if (!supportsWeatherPreview(entry, packId)) {
    const error = new Error('缺少可用的气象粒子和风场配置');
    error.reason = 'unsupported_weather_preview';
    throw error;
  }
  const tier = isMobile || lodLevel > 0 ? 'LOW' : 'MEDIUM';
  const group = new Group();
  const effect = entry.recipeFamily ? await recipePreview(group, entry, tier) :
    await curtainPreview(group, entry, tier);
  let elapsed = 0, speed = 1, disposed = false;
  const stage = {
    active: true,
    alignSky: effect.alignSky,
    surface: effect.surface,
    choices: [
      [effect.label, () => { speed = 1; }],
      ['四分之一速', () => { speed = 0.25; }],
    ],
    reset() { elapsed = 0; speed = 1; effect.update(0); },
    advance(dt) {
      if (disposed) return;
      elapsed += dt * speed;
      effect.update(elapsed);
    },
  };
  stage.reset();
  return {
    note: '引擎动态预览，展示' + effect.label + '。' +
      (effect.alignSky ? '雷暴云层由天空着色器绘制。' :
        effect.bounds && !effect.surface ? '取局部粒子场，未模拟整片天空。' : ''),
    handle: {
      assetId: entry.id, nativePreview: true, craftTier: entry.craftTier, engineEffect: effect.label,
      group, stage, previewBounds: effect.bounds,
      dispose() {
        if (disposed) return;
        disposed = true;
        effect.dispose();
        group.clear();
      },
    },
  };
}
