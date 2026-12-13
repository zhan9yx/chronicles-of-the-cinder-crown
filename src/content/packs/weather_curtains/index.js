/**
 * @file src/content/packs/weather_curtains/index.js
 * Track C Subagent C1-10 (`weather_curtains`) lazy-loadable volumetric micro-voxel
 * weather curtain asset pack (`pack_c1_weather_curtains_volumetric`).
 *
 * Exports 16 3D volumetric weather curtains covering all 12 canonical weather states
 * plus 4 regional and subterranean ecological weather wonders.
 */

import { CONTRACT_VERSION } from '../../../contracts/validators.js';
import {
  NINE_CANONICAL_POLITY_IDS,
  WEATHER_CURTAIN_ENTRIES,
} from './weatherCurtainProfiles.js';

export const PACK_ID = 'pack_c1_weather_curtains_volumetric';

export const pack = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  packId: PACK_ID,
  packVersion: '1.0.0',
  domain: 'weather_curtains',
  polityIds: NINE_CANONICAL_POLITY_IDS,
  baseClassesUsed: Object.freeze(['VolumetricWeatherCurtainProfileBase']),
  lazyLoadable: true,
  entries: WEATHER_CURTAIN_ENTRIES,

  async load(scope = null) {
    const instances = Object.freeze(
      WEATHER_CURTAIN_ENTRIES.map((entry) => entry.createInstance())
    );
    let disposed = false;

    const loadedHandle = Object.freeze({
      packId: PACK_ID,
      entries: WEATHER_CURTAIN_ENTRIES,
      instances,
      get disposed() {
        return disposed;
      },
      dispose() {
        disposed = true;
      },
    });

    if (scope && !scope.disposed && typeof scope.onDispose === 'function') {
      scope.onDispose(() => {
        loadedHandle.dispose();
      });
    }

    return loadedHandle;
  },

  registerInto(registry) {
    if (!registry || typeof registry.registerVolumetricWeatherProfile !== 'function') {
      throw new TypeError(
        'WorldContentRegistry instance with registerVolumetricWeatherProfile() is required'
      );
    }
    let count = 0;
    for (let i = 0; i < WEATHER_CURTAIN_ENTRIES.length; i += 1) {
      const instance = WEATHER_CURTAIN_ENTRIES[i].createInstance();
      registry.registerVolumetricWeatherProfile(instance);
      count += 1;
    }
    return count;
  },

  dispose() {
    // Stateless descriptor; all runtime visual allocations live inside buildVisual(ctx) handles.
  },
});

export default pack;
