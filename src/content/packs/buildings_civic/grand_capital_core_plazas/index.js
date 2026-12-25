/**
 * @file src/content/packs/buildings_civic/grand_capital_core_plazas/index.js
 * Wave 8 Track C Round C9 Isolated Lazy Asset Pack:
 * `pack_c9_grand_capital_core_plazas` (`domain: 'buildings_civic'`)
 *
 * 24 Handcrafted Monumental Grand Capital Core Plaza Architectural Kits (6 per Capital):
 * 1. Dawncrest Royal Capital (`capital_morningstar_dawncrest`, `polity_morningstar`, 6 kits)
 * 2. Whitebirch Sylvan Capital (`capital_emeraldbough_whitebirch`, `polity_emeraldbough`, 6 kits)
 * 3. Ironvein Royal Hold (`capital_copperanvil_ironvein`, `polity_copperanvil`, 6 kits)
 * 4. Frostgate Citadel (`capital_ironthorn_frostgate`, `polity_ironthorn`, 6 kits)
 *
 * Strict isolation & hygiene compliance:
 * - Zero Unicode emoji, zero middle-dot characters, zero Mithril (uses Veinsilver), zero external IP.
 * - Zero smooth Three.js primitives (100% stepped micro-voxel greedy quad meshes).
 * - Zero top-level Three.js instantiation.
 */

import { CONTRACT_VERSION } from '../../../../contracts/validators.js';
import { CAPITAL_HUB_CONFIGS, CAPITAL_PALETTES } from './capitalPalettesAndHubSpecs.js';
import { countUnsupportedFloatingVoxels } from './capitalVoxelEngine.js';
import { DAWNCREST_AND_WHITEBIRCH_ENTRIES } from './dawncrestAndWhitebirchPlazas.js';
import { IRONVEIN_AND_FROSTGATE_ENTRIES } from './ironveinAndFrostgatePlazas.js';
import { applyPhase2Pack } from '../../phase2Wire.js';
import * as _p2Mod0 from './r18_c9_cap_dc_knights_concord_keep.js';
import * as _p2Mod1 from './r18_c9_cap_dc_sun_crown_chancery.js';
import * as _p2Mod2 from './r18_c9_cap_wb_rootwoven_council_spire.js';
import * as _p45Mod0 from './p4s2_sundial_obelisk_fountain.js';
import * as _p45Mod1 from './p4s2_beast_hunt_monument.js';
import * as _p45Mod2 from './p4s2_brass_gear_clocktower.js';
import * as _p45Mod3 from './p4s2_stone_vault_alehall.js';
import * as _p45Mod4 from './p4s2_waterwheel_furnace_arch.js';
import * as _p45Mod5 from './p4s2_canopy_lantern_bridge.js';
import * as _p45Mod6 from './p4s2_silvermirror_moon_pavilion.js';
import * as _p45Mod7 from './p4s2_spring_lyric_stage.js';
import * as _p4bMod0 from './p4b_dc_belfry_tapestry_atelier.js';
import * as _p4bMod1 from './p4b_dc_twin_arch_rivergate.js';
import * as _p4bMod2 from './p4b_dc_vaulted_grain_arcade.js';
import * as _p4bMod3 from './p4b_fg_basalt_muster_platform.js';
import * as _p4bMod4 from './p4b_fg_heated_stone_stables.js';
import * as _p4bMod5 from './p4b_fg_heavy_timber_hunters_hall.js';
import * as _p4bMod6 from './p4b_fg_thickwall_supply_armory.js';
import * as _p4bMod7 from './p4b_fg_three_tier_beacon_keep.js';
import * as _p4bMod8 from './p4b_iv_granite_twin_causeway.js';
import * as _p4bMod9 from './p4b_iv_redanvil_prime_forge.js';
import * as _p4bMod10 from './p4b_iv_veinsilver_assay_vault.js';
import * as _p4bMod11 from './p4b_wb_lattice_flora_conservatory.js';
import * as _p4bMod12 from './p4b_wb_living_bough_gatehouse.js';

export const PACK_ID = 'pack_c9_grand_capital_core_plazas';
export const PACK_VERSION = '1.0.0';
export const PACK_DOMAIN = 'buildings_civic';

export const PACK_POLITY_IDS = Object.freeze([
  'polity_morningstar',
  'polity_emeraldbough',
  'polity_copperanvil',
  'polity_ironthorn',
]);

export const PACK_BASE_CLASSES_USED = Object.freeze([
  'ArchitecturalComplexBase',
  'ArchitecturalBuildingBase',
  'ArchitecturalMassingAndDecayBase',
]);

export const GRAND_CAPITAL_PLAZA_ENTRIES = Object.freeze([
  ...DAWNCREST_AND_WHITEBIRCH_ENTRIES,
  ...IRONVEIN_AND_FROSTGATE_ENTRIES,
]);

export const entries = GRAND_CAPITAL_PLAZA_ENTRIES;

const _phase2BasePack = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  packId: PACK_ID,
  packVersion: PACK_VERSION,
  domain: PACK_DOMAIN,
  polityIds: PACK_POLITY_IDS,
  baseClassesUsed: PACK_BASE_CLASSES_USED,
  lazyLoadable: true,
  entries: GRAND_CAPITAL_PLAZA_ENTRIES,

  async load(scope = null) {
    let disposed = false;
    const instances = Object.freeze(
      GRAND_CAPITAL_PLAZA_ENTRIES.map((entry) => entry.createInstance())
    );
    const disposeLoaded = () => {
      if (disposed) return;
      disposed = true;
    };
    if (scope && typeof scope.onDispose === 'function') {
      scope.onDispose(disposeLoaded);
    }
    return Object.freeze({
      packId: PACK_ID,
      entries: GRAND_CAPITAL_PLAZA_ENTRIES,
      instances,
      dispose: disposeLoaded,
    });
  },

  dispose() {},
});

export {
  CAPITAL_HUB_CONFIGS,
  CAPITAL_PALETTES,
  DAWNCREST_AND_WHITEBIRCH_ENTRIES,
  IRONVEIN_AND_FROSTGATE_ENTRIES,
  countUnsupportedFloatingVoxels,
};

const _PHASE2_OVERRIDES = Object.freeze({
  c9_cap_dc_knights_concord_keep: Object.freeze({ mod: _p2Mod0, vs: 0.0625, span: Object.freeze([208, 196, 172]), bounds: Object.freeze({ min: Object.freeze({ x: -6.8359, y: 0.0, z: -5.4688 }), max: Object.freeze({ x: 6.8359, y: 15.0781, z: 5.4688 }) }), kineticParts: [{"node": "concord_keep_portcullis", "mode": "slide", "axis": "y"}, {"node": "concord_keep_war_bell", "mode": "hinge", "axis": "x"}], furnishingMeta: {"entryId": "c9_cap_dc_knights_concord_keep", "interactionSockets": [{"id": "socket_concord_keep_portal", "actionId": "enter_knights_concord_keep", "role": "door", "actorAnchor": "feet", "contactLocal": {"position": {"x": 0, "y": 0.1563, "z": 4.375}, "yawRad": 3.141592653589793}, "approachLocal": {"position": {"x": 0, "y": 0, "z": 5.7813}, "yawRad": 3.141592653589793}, "exitLocal": {"position": {"x": 0, "y": 0, "z": 5.7813}, "yawRad": 3.141592653589793}}, {"id": "socket_concord_portcullis_winch", "actionId": "operate_concord_portcullis", "role": "control", "actorAnchor": "feet", "contactLocal": {"position": {"x": -1.7187, "y": 0.1563, "z": 3.4375}, "yawRad": 0}, "approachLocal": {"position": {"x": -1.0937, "y": 0.1563, "z": 2.9688}, "yawRad": 0}, "exitLocal": {"position": {"x": -1.0937, "y": 0.1563, "z": 2.9688}, "yawRad": 0}}, {"id": "socket_concord_war_bell_rope", "actionId": "ring_concord_war_bell", "role": "control", "actorAnchor": "feet", "contactLocal": {"position": {"x": 0, "y": 6.875, "z": -0.2344}, "yawRad": 3.141592653589793}, "approachLocal": {"position": {"x": 0, "y": 6.875, "z": 0.7031}, "yawRad": 3.141592653589793}, "exitLocal": {"position": {"x": 0, "y": 6.875, "z": 0.7031}, "yawRad": 3.141592653589793}}, {"id": "socket_concord_oath_stele", "actionId": "read_knights_concord_oath", "role": "text", "actorAnchor": "feet", "contactLocal": {"position": {"x": 1.875, "y": 0.1563, "z": 4.6875}, "yawRad": 3.141592653589793}, "approachLocal": {"position": {"x": 1.875, "y": 0, "z": 5.7813}, "yawRad": 3.141592653589793}, "exitLocal": {"position": {"x": 1.875, "y": 0, "z": 5.7813}, "yawRad": 3.141592653589793}}]} }),
  c9_cap_dc_sun_crown_chancery: Object.freeze({ mod: _p2Mod1, vs: 0.0625, span: Object.freeze([184, 196, 188]), bounds: Object.freeze({ min: Object.freeze({ x: -5.1563, y: 0, z: -5.5 }), max: Object.freeze({ x: 5.1563, y: 12.25, z: 5.5 }) }), kineticParts: [{"node": "sun_crown_chancery_finial", "mode": "spin", "axis": [0, 1, 0]}, {"node": "sun_crown_chancery_bell", "mode": "pendulum", "axis": [1, 0, 0]}, {"node": "sun_crown_chancery_front_door", "mode": "hinge", "axis": [0, 1, 0]}] }),
  c9_cap_wb_rootwoven_council_spire: Object.freeze({ mod: _p2Mod2, vs: 0.0625, span: Object.freeze([124, 152, 124]), bounds: Object.freeze({ min: Object.freeze({ x: -5.125, y: 0.0, z: -5.4375 }), max: Object.freeze({ x: 5.125, y: 19.0, z: 5.4375 }) }), kineticParts: [{"node": "rootwoven_spire_crown_vane", "mode": "rotate", "axis": [0, 1, 0]}, {"node": "rootwoven_spire_chime_bell", "mode": "rotate", "axis": [1, 0, 0]}] }),
  c9_cap_dc_sundial_obelisk_fountain: Object.freeze({ mod: _p45Mod0, vs: 0.0625, span: Object.freeze([192, 208, 192]), bounds: Object.freeze({ min: Object.freeze({ x: -5.4688, y: -0.875, z: -5.4688 }), max: Object.freeze({ x: 5.4688, y: 11.5625, z: 5.4688 }) }) }),
  c9_cap_fg_beast_hunt_monument: Object.freeze({ mod: _p45Mod1, vs: 0.0625, span: Object.freeze([168, 176, 168]), bounds: Object.freeze({ min: Object.freeze({ x: -4.5313, y: -0.875, z: -4.5313 }), max: Object.freeze({ x: 4.5313, y: 10.0, z: 4.5313 }) }) }),
  c9_cap_iv_brass_gear_clocktower: Object.freeze({ mod: _p45Mod2, vs: 0.0625, span: Object.freeze([124, 204, 124]), bounds: Object.freeze({ min: Object.freeze({ x: -4.64, y: 0.0, z: -4.64 }), max: Object.freeze({ x: 4.64, y: 15.76, z: 4.64 }) }) }),
  c9_cap_iv_stone_vault_alehall: Object.freeze({ mod: _p45Mod3, vs: 0.0625, span: Object.freeze([184, 160, 152]), bounds: Object.freeze({ min: Object.freeze({ x: -5.4063, y: -0.875, z: -4.1875 }), max: Object.freeze({ x: 5.4063, y: 8.875, z: 4.1875 }) }) }),
  c9_cap_iv_waterwheel_furnace_arch: Object.freeze({ mod: _p45Mod4, vs: 0.0625, span: Object.freeze([248, 220, 180]), bounds: Object.freeze({ min: Object.freeze({ x: -7.3438, y: -1.0, z: -4.8438 }), max: Object.freeze({ x: 7.3438, y: 12.4375, z: 4.8438 }) }) }),
  c9_cap_wb_canopy_lantern_bridge: Object.freeze({ mod: _p45Mod5, vs: 0.0625, span: Object.freeze([224, 148, 124]), bounds: Object.freeze({ min: Object.freeze({ x: -6.2813, y: -0.875, z: -2.2813 }), max: Object.freeze({ x: 6.2813, y: 7.4375, z: 2.2813 }) }) }),
  c9_cap_wb_silvermirror_moon_pavilion: Object.freeze({ mod: _p45Mod6, vs: 0.0625, span: Object.freeze([128, 136, 128]), bounds: Object.freeze({ min: Object.freeze({ x: -5.45, y: 0.0, z: -5.65 }), max: Object.freeze({ x: 5.45, y: 11.5, z: 5.65 }) }) }),
  c9_cap_wb_spring_lyric_stage: Object.freeze({ mod: _p45Mod7, vs: 0.0625, span: Object.freeze([176, 156, 168]), bounds: Object.freeze({ min: Object.freeze({ x: -5.1563, y: -0.875, z: -4.4688 }), max: Object.freeze({ x: 5.1563, y: 8.625, z: 4.4688 }) }) }),
  c9_cap_dc_belfry_tapestry_atelier: Object.freeze({ mod: _p4bMod0, vs: 0.0625, span: Object.freeze([200, 244, 156]), bounds: Object.freeze({ min: Object.freeze({ x: -5.5313, y: 0, z: -4.3125 }), max: Object.freeze({ x: 5.5313, y: 15.125, z: 4.3125 }) }) }),
  c9_cap_dc_twin_arch_rivergate: Object.freeze({ mod: _p4bMod1, vs: 0.0625, span: Object.freeze([240, 220, 160]), bounds: Object.freeze({ min: Object.freeze({ x: -8.7891, y: -1.0938, z: -5.6641 }), max: Object.freeze({ x: 8.7891, y: 16.0157, z: 5.6641 }) }) }),
  c9_cap_dc_vaulted_grain_arcade: Object.freeze({ mod: _p4bMod2, vs: 0.0625, span: Object.freeze([206, 160, 152]), bounds: Object.freeze({ min: Object.freeze({ x: -5.3438, y: -0.875, z: -4.125 }), max: Object.freeze({ x: 5.3438, y: 8.3125, z: 4.125 }) }) }),
  c9_cap_fg_basalt_muster_platform: Object.freeze({ mod: _p4bMod3, vs: 0.0625, span: Object.freeze([196, 176, 188]), bounds: Object.freeze({ min: Object.freeze({ x: -5.4063, y: -0.875, z: -4.9688 }), max: Object.freeze({ x: 5.4063, y: 9.9375, z: 4.9688 }) }) }),
  c9_cap_fg_heated_stone_stables: Object.freeze({ mod: _p4bMod4, vs: 0.0625, span: Object.freeze([188, 160, 148]), bounds: Object.freeze({ min: Object.freeze({ x: -5.2188, y: -0.875, z: -3.9063 }), max: Object.freeze({ x: 5.2188, y: 9.0625, z: 3.9063 }) }) }),
  c9_cap_fg_heavy_timber_hunters_hall: Object.freeze({ mod: _p4bMod5, vs: 0.0625, span: Object.freeze([204, 182, 168]), bounds: Object.freeze({ min: Object.freeze({ x: -5.75, y: -0.875, z: -4.5938 }), max: Object.freeze({ x: 5.75, y: 10.4375, z: 4.5938 }) }) }),
  c9_cap_fg_thickwall_supply_armory: Object.freeze({ mod: _p4bMod6, vs: 0.0625, span: Object.freeze([224, 186, 204]), bounds: Object.freeze({ min: Object.freeze({ x: -6.1563, y: -0.875, z: -4.7188 }), max: Object.freeze({ x: 6.1563, y: 10.875, z: 4.7188 }) }) }),
  c9_cap_fg_three_tier_beacon_keep: Object.freeze({ mod: _p4bMod7, vs: 0.0625, span: Object.freeze([196, 236, 188]), bounds: Object.freeze({ min: Object.freeze({ x: -5.3438, y: -1, z: -5.125 }), max: Object.freeze({ x: 5.3438, y: 13.5, z: 5.125 }) }) }),
  c9_cap_iv_granite_twin_causeway: Object.freeze({ mod: _p4bMod8, vs: 0.0625, span: Object.freeze([196, 166, 140]), bounds: Object.freeze({ min: Object.freeze({ x: -5.2813, y: -0.875, z: -3.3438 }), max: Object.freeze({ x: 5.2813, y: 9.1875, z: 3.3438 }) }) }),
  c9_cap_iv_redanvil_prime_forge: Object.freeze({ mod: _p4bMod9, vs: 0.0625, span: Object.freeze([208, 192, 168]), bounds: Object.freeze({ min: Object.freeze({ x: -5.9063, y: -0.875, z: -4.4063 }), max: Object.freeze({ x: 5.9063, y: 10.875, z: 4.4063 }) }) }),
  c9_cap_iv_veinsilver_assay_vault: Object.freeze({ mod: _p4bMod10, vs: 0.0625, span: Object.freeze([192, 172, 166]), bounds: Object.freeze({ min: Object.freeze({ x: -4.8438, y: -0.875, z: -4.1563 }), max: Object.freeze({ x: 4.8438, y: 9.25, z: 4.1563 }) }) }),
  c9_cap_wb_lattice_flora_conservatory: Object.freeze({ mod: _p4bMod11, vs: 0.0625, span: Object.freeze([200, 224, 160]), bounds: Object.freeze({ min: Object.freeze({ x: -5.1875, y: -0.8125, z: -4.0313 }), max: Object.freeze({ x: 5.1875, y: 11.875, z: 4.0313 }) }) }),
  c9_cap_wb_living_bough_gatehouse: Object.freeze({ mod: _p4bMod12, vs: 0.0625, span: Object.freeze([204, 188, 152]), bounds: Object.freeze({ min: Object.freeze({ x: -5.2188, y: 0, z: -3.6563 }), max: Object.freeze({ x: 5.2188, y: 11.3125, z: 3.6563 }) }) }),
});
export const pack = applyPhase2Pack(_phase2BasePack, _PHASE2_OVERRIDES);

export default pack;
