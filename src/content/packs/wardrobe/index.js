/**
 * @file src/content/packs/wardrobe/index.js
 * Track C C2-05 / C5-10 / Voxel V3 Wave 12 Carbon-09 + Wave 13 Carbon-08 Lazy-Loadable Asset Pack:
 * `pack_c2_wardrobe_fashion_dyes`
 * 35 Cross-Civilization & Everyday Adventurer Micro-Voxel Garments (Full-Pack 35/35 V3 Mastercraft:
 * Part 1/2: 17 Six-Polity Fashion Exhibits + Part 2/2: 18 Adventurer & Polity Garments)
 * with Anti-Clipping Layered Shell Clearance, Dual-Channel Dynamic Dyeing,
 * Fixed Hardware Channels, and Orthographic Atlas IconRecipes.
 *
 * Strict isolation & hygiene compliance:
 * - Zero Unicode emoji and zero spaced middle-dot strings.
 * - Zero smooth Three.js primitives (100% stepped micro-voxel greedy quad meshes).
 * - Zero top-level Three.js instantiations (all built lazily inside buildVisual(ctx)).
 */

import { CONTRACT_VERSION } from '../../../contracts/validators.js';
import {
  SHELL_OFFSET_BY_LAYER,
  SHELL_LAYER_BANDS,
  WARDROBE_SHARED_MATERIAL_KEYS,
  parseDyeHex,
  resolveSpecShellOffset,
} from './garmentVoxelMesher.js';
import {
  WARDROBE_POLITY_IDS,
  WARDROBE_GARMENT_ENTRIES as RAW_WARDROBE_GARMENT_ENTRIES,
} from './garmentCatalog.js';
import { upgradeWardrobePart1Entry } from './mastercraftPart1.js';
import { upgradeWardrobePart2Entry } from './mastercraftPart2.js';

const PACK_ID = 'pack_c2_wardrobe_fashion_dyes';

let _wardrobeLoadScopeSeq = 0;
let _wardrobeMasterScopeSeq = 0;

function registerScopeCleanup(scope, onRelease, trackMeta) {
  if (!scope || typeof scope !== 'object' || scope.disposed) {
    return null;
  }
  if (typeof scope.onDispose === 'function') {
    const cancel = scope.onDispose(onRelease);
    return typeof cancel === 'function' ? cancel : null;
  }
  if (typeof scope.trackDisposable === 'function') {
    const tracked = scope.trackDisposable(onRelease, trackMeta);
    if (!tracked) return null;
    if (typeof tracked.release === 'function') {
      return () => tracked.release();
    }
    if (typeof tracked.dispose === 'function') {
      return () => tracked.dispose();
    }
  }
  return null;
}

function hardenUpgradedEntryScope(entry) {
  if (!entry || typeof entry.buildVisual !== 'function' || !entry.budgetVariant) {
    return entry;
  }
  const rawBuildVisual = entry.buildVisual.bind(entry);
  return Object.freeze({
    ...entry,
    buildVisual(ctx = {}) {
      const opts = ctx && typeof ctx === 'object' ? ctx : {};
      if (opts.contractBudget || !opts.scope) {
        return rawBuildVisual(opts);
      }
      const rawScope = opts.scope;
      const scope = rawScope && typeof rawScope === 'object' && !rawScope.disposed ? rawScope : null;
      const handle = rawBuildVisual({ ...opts, scope: undefined });
      if (!scope || !handle || typeof handle.dispose !== 'function') {
        return handle;
      }
      const baseDispose = handle.dispose.bind(handle);
      let cancelScope = null;
      let disposed = Boolean(handle.disposed);
      const disposeHandle = () => {
        if (disposed) return;
        disposed = true;
        const stop = cancelScope;
        cancelScope = null;
        try {
          if (typeof stop === 'function' && !scope.disposed) {
            stop();
          }
        } finally {
          baseDispose();
        }
      };
      try {
        _wardrobeMasterScopeSeq += 1;
        const cancel = registerScopeCleanup(
          scope,
          () => {
            cancelScope = null;
            disposeHandle();
          },
          {
            id: `wardrobe_v3_${entry.id}_${_wardrobeMasterScopeSeq}`,
            category: 'mesh',
          }
        );
        if (typeof cancel === 'function' && !disposed) {
          cancelScope = cancel;
        }
      } catch (err) {
        disposed = true;
        baseDispose();
        throw err;
      }
      handle.dispose = disposeHandle;
      return handle;
    },
  });
}

import { applyWave9cV2Entries } from './wave9c_v2/wire.js';
import * as _w9cMod0 from './wave9c_v2/c2_ward_upper_morningstar_brocade_doublet.js';
import * as _w9cMod1 from './wave9c_v2/c5_wrd_upper_pauldron_belted_adventurer_doublet.js';
import * as _w9cMod2 from './wave9c_v2/c2_ward_upper_copperanvil_riveted_forgecoat.js';
import * as _w9cMod3 from './wave9c_v2/c2_ward_lower_steppe_embroidered_riding_trousers.js';
import * as _w9cMod4 from './wave9c_v2/c5_wrd_lower_buckled_knee_riding_breeches.js';
import * as _w9cMod5 from './wave9c_v2/c5_wrd_lower_wrapped_puttee_artisan_trousers.js';
import * as _w9cMod6 from './wave9c_v2/c2_ward_waist_steppe_jade_falcon_belt.js';
import * as _w9cMod7 from './wave9c_v2/c5_wrd_foot_cross_strapped_calfskin_boots.js';
import * as _w9cMod8 from './wave9c_v2/c2_ward_shoe_morningstar_buckled_cavalier_boots.js';
import * as _w9cMod9 from './wave9c_v2/c5_wrd_head_pleated_linen_traveler_hood.js';
import * as _w9cMod10 from './wave9c_v2/c2_ward_cloak_greyharbor_storm_oilskin_cape.js';
import * as _w9cMod11 from './wave9c_v2/c2_ward_cloak_morningstar_heraldic_halfcape.js';
const _WAVE9C_V2_OVERRIDES = Object.freeze({
  c2_ward_upper_morningstar_brocade_doublet: _w9cMod0,
  c5_wrd_upper_pauldron_belted_adventurer_doublet: _w9cMod1,
  c2_ward_upper_copperanvil_riveted_forgecoat: _w9cMod2,
  c2_ward_lower_steppe_embroidered_riding_trousers: _w9cMod3,
  c5_wrd_lower_buckled_knee_riding_breeches: _w9cMod4,
  c5_wrd_lower_wrapped_puttee_artisan_trousers: _w9cMod5,
  c2_ward_waist_steppe_jade_falcon_belt: _w9cMod6,
  c5_wrd_foot_cross_strapped_calfskin_boots: _w9cMod7,
  c2_ward_shoe_morningstar_buckled_cavalier_boots: _w9cMod8,
  c5_wrd_head_pleated_linen_traveler_hood: _w9cMod9,
  c2_ward_cloak_greyharbor_storm_oilskin_cape: _w9cMod10,
  c2_ward_cloak_morningstar_heraldic_halfcape: _w9cMod11,
});

import { applyWave10cV2Entries } from './wave10c_v2/wire.js';
import * as _w10cMod0 from './wave10c_v2/c2_ward_cloak_astral_nebula_mantle.js';
import * as _w10cMod1 from './wave10c_v2/c2_ward_shoe_ironthorn_fur_cuffed_snowboots.js';
import * as _w10cMod2 from './wave10c_v2/c5_wrd_foot_cuffed_brass_buckle_town_shoes.js';
import * as _w10cMod3 from './wave10c_v2/c2_ward_lower_morningstar_pleated_breeches.js';
import * as _w10cMod4 from './wave10c_v2/c5_wrd_waist_alchemist_vial_scroll_utility_belt.js';
import * as _w10cMod5 from './wave10c_v2/c2_ward_waist_morningstar_signet_rapier_sash.js';
import * as _w10cMod6 from './wave10c_v2/c5_wrd_waist_embossed_buckle_brocade_sash.js';
import * as _w10cMod7 from './wave10c_v2/c2_ward_hat_astral_starlight_circlet.js';
import * as _w10cMod8 from './wave10c_v2/c2_ward_hat_greyharbor_admiral_tricorn.js';
const _WAVE10C_V2_OVERRIDES = Object.freeze({
  c2_ward_cloak_astral_nebula_mantle: _w10cMod0,
  c2_ward_shoe_ironthorn_fur_cuffed_snowboots: _w10cMod1,
  c5_wrd_foot_cuffed_brass_buckle_town_shoes: _w10cMod2,
  c2_ward_lower_morningstar_pleated_breeches: _w10cMod3,
  c5_wrd_waist_alchemist_vial_scroll_utility_belt: _w10cMod4,
  c2_ward_waist_morningstar_signet_rapier_sash: _w10cMod5,
  c5_wrd_waist_embossed_buckle_brocade_sash: _w10cMod6,
  c2_ward_hat_astral_starlight_circlet: _w10cMod7,
  c2_ward_hat_greyharbor_admiral_tricorn: _w10cMod8,
});

import { applyWave15aV2Entries } from './wave15a_v2/wire.js';
import * as _w15aMod0 from './wave15a_v2/c2_ward_face_ironthorn_windproof_goggles.js';
import * as _w15aMod1 from './wave15a_v2/c5_wrd_face_embroidered_dust_bandana_kerchief.js';
const _WAVE15A_V2_OVERRIDES = Object.freeze({
  c2_ward_face_ironthorn_windproof_goggles: _w15aMod0,
  c5_wrd_face_embroidered_dust_bandana_kerchief: _w15aMod1,
});

import { applyWave15bGarments } from './wave15b_v2/wire.js';
import * as _w15bMod0 from './wave15b_v2/c2_ward_face_emerald_moonveil_halfmask.js';
import * as _w15bMod1 from './wave15b_v2/c2_ward_waist_mistfen_apothecary_vial_girdle.js';
const _WAVE15B_V2_OVERRIDES = Object.freeze({
  c2_ward_face_emerald_moonveil_halfmask: _w15bMod0,
  c2_ward_waist_mistfen_apothecary_vial_girdle: _w15bMod1,
});

import { applyWave15cV2Entries } from './wave15c_v2/wire.js';
import * as _w15cMod0 from './wave15c_v2/c2_ward_upper_emeraldbough_leafvein_tunic.js';
import * as _w15cMod1 from './wave15c_v2/c5_wrd_cloak_bedroll_lantern_ranger_pack_cape.js';
import * as _w15cMod2 from './wave15c_v2/c5_wrd_cloak_clasped_wool_shoulder_capelet.js';
const _WAVE15C_V2_OVERRIDES = Object.freeze({
  c2_ward_upper_emeraldbough_leafvein_tunic: _w15cMod0,
  c5_wrd_cloak_bedroll_lantern_ranger_pack_cape: _w15cMod1,
  c5_wrd_cloak_clasped_wool_shoulder_capelet: _w15cMod2,
});

import { applyWave17bV2Entries } from './wave17b_v2/wire.js';
import * as _w17bMod0 from './wave17b_v2/c2_ward_face_clockwork_brass_monocle.js';
import * as _w17bMod1 from './wave17b_v2/c2_ward_hat_morningstar_plumed_beret.js';
import * as _w17bMod2 from './wave17b_v2/c2_ward_lower_astral_layered_astrologer_skirt.js';
import * as _w17bMod3 from './wave17b_v2/c2_ward_shoe_emeraldbough_vine_soft_boots.js';
import * as _w17bMod4 from './wave17b_v2/c5_wrd_face_brass_half_rim_scholar_spectacles.js';
import * as _w17bMod5 from './wave17b_v2/c5_wrd_head_plumed_felt_tricorn_hat.js';
import * as _w17bMod6 from './wave17b_v2/c5_wrd_upper_innkeeper_embroidered_apron_vest.js';
const _WAVE17B_V2_OVERRIDES = Object.freeze({
  c2_ward_face_clockwork_brass_monocle: _w17bMod0,
  c2_ward_hat_morningstar_plumed_beret: _w17bMod1,
  c2_ward_lower_astral_layered_astrologer_skirt: _w17bMod2,
  c2_ward_shoe_emeraldbough_vine_soft_boots: _w17bMod3,
  c5_wrd_face_brass_half_rim_scholar_spectacles: _w17bMod4,
  c5_wrd_head_plumed_felt_tricorn_hat: _w17bMod5,
  c5_wrd_upper_innkeeper_embroidered_apron_vest: _w17bMod6,
});

export const WARDROBE_GARMENT_ENTRIES = applyWave17bV2Entries(
  applyWave15cV2Entries(
  applyWave15bGarments(
  applyWave15aV2Entries(
  applyWave10cV2Entries(
    applyWave9cV2Entries(
      RAW_WARDROBE_GARMENT_ENTRIES.map((entry) =>
        hardenUpgradedEntryScope(upgradeWardrobePart2Entry(upgradeWardrobePart1Entry(entry)))
      ),
      _WAVE9C_V2_OVERRIDES
    ),
    _WAVE10C_V2_OVERRIDES
  ),
  _WAVE15A_V2_OVERRIDES
),
  _WAVE15B_V2_OVERRIDES
),
  _WAVE15C_V2_OVERRIDES
),
  _WAVE17B_V2_OVERRIDES
);

export {
  WARDROBE_POLITY_IDS,
  SHELL_OFFSET_BY_LAYER,
  SHELL_LAYER_BANDS,
  WARDROBE_SHARED_MATERIAL_KEYS,
  parseDyeHex,
  resolveSpecShellOffset,
};

export const BASE_CLASSES_USED = Object.freeze([
  'IsekaiRelicAndGuildArtifactBase',
]);

export const pack = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  packId: PACK_ID,
  packVersion: '1.0.0',
  domain: 'wardrobe',
  polityIds: WARDROBE_POLITY_IDS,
  baseClassesUsed: BASE_CLASSES_USED,
  lazyLoadable: true,
  entries: WARDROBE_GARMENT_ENTRIES,

  async load(scope = null) {
    const instances = Object.freeze(
      WARDROBE_GARMENT_ENTRIES.map((entry) => entry.createInstance())
    );
    const activeScope = scope && typeof scope === 'object' && !scope.disposed ? scope : null;
    let disposed = false;
    let cancelScope = null;
    const disposeLoaded = () => {
      if (disposed) return;
      disposed = true;
      const stop = cancelScope;
      cancelScope = null;
      if (typeof stop === 'function' && (!activeScope || !activeScope.disposed)) {
        stop();
      }
    };
    if (activeScope) {
      try {
        _wardrobeLoadScopeSeq += 1;
        const cancel = registerScopeCleanup(
          activeScope,
          () => {
            cancelScope = null;
            disposeLoaded();
          },
          {
            id: `wardrobe_load_${_wardrobeLoadScopeSeq}`,
            category: 'disposable',
          }
        );
        if (typeof cancel === 'function' && !disposed) {
          cancelScope = cancel;
        }
      } catch (err) {
        disposed = true;
        throw err;
      }
    }
    return Object.freeze({
      packId: PACK_ID,
      entries: WARDROBE_GARMENT_ENTRIES,
      instances,
      dispose: disposeLoaded,
      get disposed() {
        return disposed;
      },
    });
  },

  dispose() {},
});

export default pack;
