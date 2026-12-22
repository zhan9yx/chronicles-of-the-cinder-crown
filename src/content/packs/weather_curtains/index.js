/**
 * @file src/content/packs/weather_curtains/index.js
 * Track C Subagent C1-10 (`weather_curtains`) lazy-loadable volumetric micro-voxel
 * weather curtain asset pack (`pack_c1_weather_curtains_volumetric`), upgraded in
 * Session 2 Wave 11 (Carbon-03) to 16/16 V3 Mastercraft volumetric weather dioramas.
 *
 * Exports 16 3D volumetric weather curtains covering all 12 canonical weather states
 * plus 4 regional and subterranean ecological weather wonders.
 */

import { CONTRACT_VERSION } from '../../../contracts/validators.js';
import {
  NINE_CANONICAL_POLITY_IDS,
  WEATHER_CURTAIN_ENTRIES,
} from './weatherCurtainProfiles.js';
import { upgradeWeatherCurtainEntry } from './mastercraftPart1.js';

import { applyPhase2Pack } from '../phase2Wire.js';
import * as _w7bS2Mod0 from './standalone/w7_weather_c1_weather_astral_mana_aurora_spore.js';
import * as _w7bS2Mod1 from './standalone/w7_weather_c1_weather_autumn_maple_gust.js';
import * as _w7bS2Mod2 from './standalone/w7_weather_c1_weather_badland_dust_squall.js';
import * as _w7bS2Mod3 from './standalone/w7_weather_c1_weather_blighted_crimson_miasma.js';
import * as _w7bS2Mod4 from './standalone/w7_weather_c1_weather_coastal_tradewind_spray.js';
import * as _w7bS2Mod5 from './standalone/w7_weather_c1_weather_frostspine_polar_blizzard.js';
import * as _w7bS2Mod6 from './standalone/w7_weather_c1_weather_glacier_diamond_dust_halo.js';
import * as _w7bS2Mod7 from './standalone/w7_weather_c1_weather_mistfen_herbal_morning_fog.js';
import * as _w7bS2Mod8 from './standalone/w7_weather_c1_weather_monsoon_slanted_rain.js';
import * as _w7bS2Mod9 from './standalone/w7_weather_c1_weather_spring_sakura_breeze.js';
import * as _w7bS2Mod10 from './standalone/w7_weather_c1_weather_steppe_golden_dandelion_gale.js';
import * as _w7bS2Mod11 from './standalone/w7_weather_c1_weather_subterranean_biolum_spore_drift.js';
import * as _w7bS2Mod12 from './standalone/w7_weather_c1_weather_summer_sunlit_pollen.js';
import * as _w7bS2Mod13 from './standalone/w7_weather_c1_weather_thunder_tempest_deluge.js';
import * as _w7bS2Mod14 from './standalone/w7_weather_c1_weather_volcanic_cinder_ashfall.js';
import * as _w7bS2Mod15 from './standalone/w7_weather_c1_weather_winter_gentle_snowfall.js';
export const PACK_ID = 'pack_c1_weather_curtains_volumetric';

const UPGRADED_WEATHER_CURTAIN_ENTRIES = Object.freeze(
  WEATHER_CURTAIN_ENTRIES.map((entry) => upgradeWeatherCurtainEntry(entry))
);

const _phase2BasePack = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  packId: PACK_ID,
  packVersion: '1.0.0',
  domain: 'weather_curtains',
  polityIds: NINE_CANONICAL_POLITY_IDS,
  baseClassesUsed: Object.freeze(['VolumetricWeatherCurtainProfileBase']),
  lazyLoadable: true,
  entries: UPGRADED_WEATHER_CURTAIN_ENTRIES,

  async load(scope = null) {
    const instances = Object.freeze(
      UPGRADED_WEATHER_CURTAIN_ENTRIES.map((entry) => entry.createInstance())
    );
    let disposed = false;

    const loadedHandle = Object.freeze({
      packId: PACK_ID,
      entries: UPGRADED_WEATHER_CURTAIN_ENTRIES,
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
    for (let i = 0; i < UPGRADED_WEATHER_CURTAIN_ENTRIES.length; i += 1) {
      const instance = UPGRADED_WEATHER_CURTAIN_ENTRIES[i].createInstance();
      registry.registerVolumetricWeatherProfile(instance);
      count += 1;
    }
    return count;
  },

  dispose() {
    // Stateless descriptor; all runtime visual allocations live inside buildVisual(ctx) handles.
  },
});

const _PHASE2_OVERRIDES = Object.freeze({
  c1_weather_astral_mana_aurora_spore: Object.freeze({ mod: _w7bS2Mod0, vs: 0.05, span: Object.freeze([55, 53, 56]), bounds: Object.freeze({ min: Object.freeze({ x: -1.375, y: 0, z: -1.4 }), max: Object.freeze({ x: 1.375, y: 2.65, z: 1.4 }) }) }),
  c1_weather_autumn_maple_gust: Object.freeze({ mod: _w7bS2Mod1, vs: 0.05, span: Object.freeze([56, 56, 57]), bounds: Object.freeze({ min: Object.freeze({ x: -1.4, y: 0, z: -1.425 }), max: Object.freeze({ x: 1.4, y: 2.8, z: 1.425 }) }) }),
  c1_weather_badland_dust_squall: Object.freeze({ mod: _w7bS2Mod2, vs: 0.05, span: Object.freeze([57, 57, 57]), bounds: Object.freeze({ min: Object.freeze({ x: -1.425, y: 0, z: -1.425 }), max: Object.freeze({ x: 1.425, y: 2.85, z: 1.425 }) }) }),
  c1_weather_blighted_crimson_miasma: Object.freeze({ mod: _w7bS2Mod3, vs: 0.05, span: Object.freeze([56, 43, 56]), bounds: Object.freeze({ min: Object.freeze({ x: -1.4, y: 0, z: -1.4 }), max: Object.freeze({ x: 1.4, y: 2.15, z: 1.4 }) }) }),
  c1_weather_coastal_tradewind_spray: Object.freeze({ mod: _w7bS2Mod4, vs: 0.05, span: Object.freeze([39, 77, 35]), bounds: Object.freeze({ min: Object.freeze({ x: -0.975, y: 0, z: -0.875 }), max: Object.freeze({ x: 0.975, y: 3.85, z: 0.875 }) }) }),
  c1_weather_frostspine_polar_blizzard: Object.freeze({ mod: _w7bS2Mod5, vs: 0.05, span: Object.freeze([43, 66, 43]), bounds: Object.freeze({ min: Object.freeze({ x: -1.075, y: 0, z: -1.075 }), max: Object.freeze({ x: 1.075, y: 3.3, z: 1.075 }) }) }),
  c1_weather_glacier_diamond_dust_halo: Object.freeze({ mod: _w7bS2Mod6, vs: 0.05, span: Object.freeze([35, 75, 35]), bounds: Object.freeze({ min: Object.freeze({ x: -0.875, y: 0, z: -0.875 }), max: Object.freeze({ x: 0.875, y: 3.75, z: 0.875 }) }) }),
  c1_weather_mistfen_herbal_morning_fog: Object.freeze({ mod: _w7bS2Mod7, vs: 0.05, span: Object.freeze([35, 55, 35]), bounds: Object.freeze({ min: Object.freeze({ x: -0.875, y: 0, z: -0.875 }), max: Object.freeze({ x: 0.875, y: 2.75, z: 0.875 }) }) }),
  c1_weather_monsoon_slanted_rain: Object.freeze({ mod: _w7bS2Mod8, vs: 0.05, span: Object.freeze([51, 57, 51]), bounds: Object.freeze({ min: Object.freeze({ x: -1.275, y: 0, z: -1.275 }), max: Object.freeze({ x: 1.275, y: 2.85, z: 1.275 }) }) }),
  c1_weather_spring_sakura_breeze: Object.freeze({ mod: _w7bS2Mod9, vs: 0.05, span: Object.freeze([57, 55, 47]), bounds: Object.freeze({ min: Object.freeze({ x: -1.425, y: 0, z: -1.175 }), max: Object.freeze({ x: 1.425, y: 2.75, z: 1.175 }) }) }),
  c1_weather_steppe_golden_dandelion_gale: Object.freeze({ mod: _w7bS2Mod10, vs: 0.05, span: Object.freeze([61, 74, 61]), bounds: Object.freeze({ min: Object.freeze({ x: -1.525, y: 0, z: -1.525 }), max: Object.freeze({ x: 1.525, y: 3.7, z: 1.525 }) }) }),
  c1_weather_subterranean_biolum_spore_drift: Object.freeze({ mod: _w7bS2Mod11, vs: 0.05, span: Object.freeze([70, 59, 58]), bounds: Object.freeze({ min: Object.freeze({ x: -1.75, y: 0, z: -1.45 }), max: Object.freeze({ x: 1.75, y: 2.95, z: 1.45 }) }) }),
  c1_weather_summer_sunlit_pollen: Object.freeze({ mod: _w7bS2Mod12, vs: 0.05, span: Object.freeze([49, 55, 49]), bounds: Object.freeze({ min: Object.freeze({ x: -1.225, y: 0, z: -1.225 }), max: Object.freeze({ x: 1.225, y: 2.75, z: 1.225 }) }) }),
  c1_weather_thunder_tempest_deluge: Object.freeze({ mod: _w7bS2Mod13, vs: 0.05, span: Object.freeze([47, 85, 47]), bounds: Object.freeze({ min: Object.freeze({ x: -1.175, y: 0, z: -1.175 }), max: Object.freeze({ x: 1.175, y: 4.25, z: 1.175 }) }) }),
  c1_weather_volcanic_cinder_ashfall: Object.freeze({ mod: _w7bS2Mod14, vs: 0.05, span: Object.freeze([45, 41, 45]), bounds: Object.freeze({ min: Object.freeze({ x: -1.125, y: 0, z: -1.125 }), max: Object.freeze({ x: 1.125, y: 2.05, z: 1.125 }) }) }),
  c1_weather_winter_gentle_snowfall: Object.freeze({ mod: _w7bS2Mod15, vs: 0.05, span: Object.freeze([47, 55, 47]), bounds: Object.freeze({ min: Object.freeze({ x: -1.175, y: 0, z: -1.175 }), max: Object.freeze({ x: 1.175, y: 2.75, z: 1.175 }) }) }),
});
export const pack = applyPhase2Pack(_phase2BasePack, _PHASE2_OVERRIDES);

export default pack;
