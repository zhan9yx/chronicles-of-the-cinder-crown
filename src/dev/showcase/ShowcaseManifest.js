/**
 * @file src/dev/showcase/ShowcaseManifest.js
 * WP-00-06 Dev-only Showcase Manifest & Isolation Registry.
 *
 * Separates all showcase-only fixtures — fake remote co-op peers, forced camera
 * vantages, staged actor/prop overrides, and HUD panel docking overrides — from
 * production gameplay modules.
 *
 * Read-only anchors audited from `src/main.js` and `src/world/UnifiedOpenWorldDirector.js`:
 * - HUD panel docking / temp-hide overrides: `src/main.js:22167-22420`
 * - 16 V19 showcase scene branches:          `src/main.js:22897-24153`
 * - Hardcoded fake remote co-op peers (#16): `src/main.js:24006-24126`
 *
 * Production code MUST NOT import this module unconditionally. Load it only
 * through `src/dev/showcase/index.js` after `isShowcaseEnabled(...) === true`.
 */

import {
  SHOWCASE_FAKE_PEER_IDS,
  SHOWCASE_STAGING_GROUP_NAMES,
  SHOWCASE_DOM_OVERRIDE_ATTRIBUTES,
  isShowcasePeerId,
  isShowcaseActorId,
  isShowcaseStagingGroupName,
  inspectProductionShowcaseContamination,
  assertProductionNoShowcase,
  ProductionShowcaseViolationError,
} from './ShowcaseGate.js';

export {
  SHOWCASE_FAKE_PEER_IDS,
  SHOWCASE_STAGING_GROUP_NAMES,
  SHOWCASE_DOM_OVERRIDE_ATTRIBUTES,
  isShowcasePeerId,
  isShowcaseActorId,
  isShowcaseStagingGroupName,
  inspectProductionShowcaseContamination,
  assertProductionNoShowcase,
  ProductionShowcaseViolationError,
};

export const SHOWCASE_MANIFEST_VERSION = 1;

function deepFreeze(value) {
  if (!value || typeof value !== 'object') return value;
  Object.freeze(value);
  for (const key of Object.keys(value)) {
    deepFreeze(value[key]);
  }
  return value;
}

function deepClone(value) {
  if (value === null || typeof value !== 'object') return value;
  if (Array.isArray(value)) return value.map((item) => deepClone(item));
  const out = {};
  for (const [k, v] of Object.entries(value)) {
    out[k] = deepClone(v);
  }
  return out;
}

/**
 * Isolated showcase-only fake remote co-op peers extracted from
 * `src/main.js:24014-24063` (Preset #16).
 *
 * Production multiplayer MUST use real `NetworkRuntime` peer snapshots from
 * `src/contracts/Multiplayer.d.ts` and NEVER inject these fake peers.
 */
export const SHOWCASE_FAKE_REMOTE_PEERS = deepFreeze({
  v19_16_multiplayer_4peer_coop_and_royal_prison: [
    {
      peerId: 'peer_lyra_02',
      displayNameZh: '莉娅·星弦',
      isShowcasePeer: true,
      origin: 'showcase',
      offsetX: -0.88,
      offsetZ: -1.45,
      yawRad: 0.08,
      instrumentId: 'celtic_harp',
      actionId: 'bard_quartet_ensemble',
      ensembleMidiOffset: 0,
      appearance: {
        skinToneHex: '#f3d5be',
        hairColorHex: '#e9c46a',
        eyeColorHex: '#2a9d8f',
        physiqueBuild: 'slender',
        heightScale: 0.96,
        primaryDyeHex: '#1d4ed8',
        secondaryDyeHex: '#fbbf24',
        cloakDyeHex: '#1e3a8a',
      },
    },
    {
      peerId: 'peer_borin_03',
      displayNameZh: '博林·铁砧',
      isShowcasePeer: true,
      origin: 'showcase',
      offsetX: 0.88,
      offsetZ: -1.45,
      yawRad: -0.08,
      instrumentId: 'silver_flute',
      actionId: 'bard_quartet_ensemble',
      ensembleMidiOffset: 4,
      appearance: {
        skinToneHex: '#d9a077',
        hairColorHex: '#9a3412',
        eyeColorHex: '#d97706',
        physiqueBuild: 'stout',
        heightScale: 0.88,
        primaryDyeHex: '#065f46',
        secondaryDyeHex: '#f59e0b',
        cloakDyeHex: '#78350f',
      },
    },
    {
      peerId: 'peer_seraph_04',
      displayNameZh: '瑟拉·绯羽',
      isShowcasePeer: true,
      origin: 'showcase',
      offsetX: 2.65,
      offsetZ: -1.15,
      yawRad: -0.22,
      instrumentId: 'bowed_fiddle',
      actionId: 'bard_quartet_ensemble',
      ensembleMidiOffset: 8,
      appearance: {
        skinToneHex: '#e6be9a',
        hairColorHex: '#f8fafc',
        eyeColorHex: '#9333ea',
        physiqueBuild: 'athletic',
        heightScale: 1.07,
        primaryDyeHex: '#881337',
        secondaryDyeHex: '#fde047',
        cloakDyeHex: '#4c0519',
      },
    },
  ],
});

/**
 * Isolated showcase-only HUD panel docking and element hiding overrides extracted
 * from `src/main.js:22216-22420`.
 */
export const SHOWCASE_LAYOUT_OVERRIDES = deepFreeze({
  v19_04_character_creation_3d_turntable_wizard: {
    dockMode: 'right_modal_left_turntable',
    hideSelectors: [
      '[data-hook="bottomLeftStackDock"]',
      '[data-hook="mountFlightHud"]',
      '[data-hook="regionalEcologyBriefingBar"]',
      '[data-hook="actionDeck"]',
      '[data-hook="combatTicker"]',
      '[data-hook="proximityContextBar"]',
    ],
    dockTargetSelector: '[data-hook="characterCreationWizardModal"]',
    leftClearanceVw: 42,
    panelMaxWidthVw: 54,
  },
  v19_05_wardrobe_7slot_fashion_and_36_dye_studio: {
    dockMode: 'right_modal_left_turntable',
    hideSelectors: [
      '[data-hook="bottomLeftStackDock"]',
      '[data-hook="mountFlightHud"]',
      '[data-hook="regionalEcologyBriefingBar"]',
      '[data-hook="actionDeck"]',
      '[data-hook="combatTicker"]',
      '[data-hook="proximityContextBar"]',
    ],
    dockTargetSelector: '[data-hook="boutiqueAndDyeModal"]',
    leftClearanceVw: 44,
    panelMaxWidthVw: 53,
  },
  v19_06_banquet_restaurant_3d_table_plating: {
    dockMode: 'right_facility_panel',
    hideSelectors: [
      '[data-hook="bottomLeftStackDock"]',
      '[data-hook="mountFlightHud"]',
      '[data-hook="regionalEcologyBriefingBar"]',
      '[data-hook="proximityContextBar"]',
      '[data-hook="combatTicker"]',
    ],
    dockTargetSelector: '[data-hook="cookingModal"]:not(.is-hidden), [data-hook="regionalTradeModal"]:not(.is-hidden)',
    leftClearanceVw: 52,
    panelMaxWidthVw: 46,
  },
  v19_07_bardic_instrument_playbar_and_crowd: {
    dockMode: 'bottom_playbar_clean',
    hideSelectors: [
      '[data-hook="bottomLeftStackDock"]',
      '[data-hook="mountFlightHud"]',
      '[data-hook="regionalEcologyBriefingBar"]',
      '[data-hook="actionDeck"]',
      '[data-hook="combatTicker"]',
      '[data-hook="proximityContextBar"]',
    ],
    dockTargetSelector: '.v19-bardic-song-pills',
    leftClearanceVw: 0,
    panelMaxWidthVw: 100,
  },
  v19_11_mining_vein_blast_furnace_and_anvil_smithing: {
    dockMode: 'right_facility_panel',
    hideSelectors: [
      '[data-hook="bottomLeftStackDock"]',
      '[data-hook="mountFlightHud"]',
      '[data-hook="regionalEcologyBriefingBar"]',
      '[data-hook="proximityContextBar"]',
      '[data-hook="combatTicker"]',
    ],
    dockTargetSelector: '[data-hook="cookingModal"]:not(.is-hidden), [data-hook="regionalTradeModal"]:not(.is-hidden)',
    leftClearanceVw: 50,
    panelMaxWidthVw: 47,
  },
  v19_12_alchemy_36_dye_and_oak_cask_brewing: {
    dockMode: 'right_facility_panel',
    hideSelectors: [
      '[data-hook="bottomLeftStackDock"]',
      '[data-hook="mountFlightHud"]',
      '[data-hook="regionalEcologyBriefingBar"]',
      '[data-hook="proximityContextBar"]',
      '[data-hook="combatTicker"]',
    ],
    dockTargetSelector: '[data-hook="cookingModal"]:not(.is-hidden), [data-hook="regionalTradeModal"]:not(.is-hidden)',
    leftClearanceVw: 50,
    panelMaxWidthVw: 47,
  },
  v19_14_over_shoulder_contextual_npc_dialogue: {
    dockMode: 'over_shoulder_clean_hud',
    hideSelectors: [
      '[data-hook="bottomLeftStackDock"]',
      '[data-hook="mountFlightHud"]',
      '[data-hook="regionalEcologyBriefingBar"]',
      '[data-hook="actionDeck"]',
      '[data-hook="combatTicker"]',
      '[data-hook="proximityContextBar"]',
    ],
    dockTargetSelector: null,
    leftClearanceVw: 0,
    panelMaxWidthVw: 100,
  },
  v19_15_bg3_tactical_combat_cutaway_and_spell_vfx: {
    dockMode: 'tactical_ticker_lift',
    hideSelectors: [
      '[data-hook="mountFlightHud"]',
      '[data-hook="proximityContextBar"]',
    ],
    dockTargetSelector: '[data-hook="combatTicker"]',
    leftClearanceVw: 0,
    panelMaxWidthVw: 100,
  },
  v19_16_multiplayer_4peer_coop_and_royal_prison: {
    dockMode: 'bottom_half_coop_lobby',
    hideSelectors: [
      '[data-hook="bottomLeftStackDock"]',
      '[data-hook="mountFlightHud"]',
      '[data-hook="regionalEcologyBriefingBar"]',
      '[data-hook="actionDeck"]',
      '[data-hook="combatTicker"]',
      '[data-hook="proximityContextBar"]',
    ],
    dockTargetSelector: '.v19-coop-lobby-modal, [data-v19-modal="coop"]',
    leftClearanceVw: 0,
    panelMaxWidthVw: 92,
  },
});

/**
 * Isolated showcase-only actor, prop, and hero override descriptors extracted
 * from `src/main.js:22897-24133`.
 */
export const SHOWCASE_ACTOR_OVERRIDES = deepFreeze({
  v19_01_four_layer_water_and_double_rainbow: [
    { id: 'showcase_01_rainbow_arc', kind: 'staged_vfx', disposable: true },
    { id: 'showcase_01_pond_critters', kind: 'staged_critter_group', count: 3, disposable: true },
  ],
  v19_02_shabby_hamlet_and_non_box_cottages: [
    { id: 'showcase_hamlet_stall', kind: 'staged_building', disposable: true },
    { id: 'showcase_02_hamlet_critters', kind: 'staged_critter_group', count: 3, disposable: true },
  ],
  v19_03_royal_capital_specialized_shops_boulevard: [
    { id: 'showcase_03_boulevard_shops', kind: 'staged_building_set', count: 4, disposable: true },
    { id: 'showcase_03_boulevard_citizens', kind: 'staged_npc_group', disposable: true },
  ],
  v19_04_character_creation_3d_turntable_wizard: [
    { id: 'V19ThreePointStudioTurntable3D', kind: 'staged_turntable', disposable: true },
    { id: 'showcase_04_hero_turntable_pose', kind: 'hero_pose_override', disposable: false },
  ],
  v19_05_wardrobe_7slot_fashion_and_36_dye_studio: [
    { id: 'V19ThreePointStudioTurntable3D', kind: 'staged_turntable', disposable: true },
    { id: 'showcase_05_dyed_ceremonial_hero', kind: 'hero_wardrobe_override', disposable: false },
  ],
  v19_06_banquet_restaurant_3d_table_plating: [
    { id: 'showcase_06_banquet', kind: 'staged_building', disposable: true },
    { id: 'v19_showcase_banquet_table', kind: 'staged_prop', disposable: true },
    { id: 'showcase_06_seated_dining_pose', kind: 'hero_pose_override', disposable: false },
  ],
  v19_07_bardic_instrument_playbar_and_crowd: [
    { id: 'showcase_07_applause_crowd', kind: 'staged_npc_group', disposable: true },
    { id: 'showcase_07_harp_hero_pose', kind: 'hero_pose_override', disposable: false },
  ],
  v19_08_leased_premises_interior_and_staff: [
    { id: 'showcase_08_leased_furniture', kind: 'staged_interior_furnishing', disposable: true },
  ],
  v19_09_maritime_caravel_sailing_and_pelagic_island: [
    { id: 'showcase_09_steering_helm_pose', kind: 'hero_pose_override', disposable: false },
    { id: 'showcase_09_seabirds', kind: 'staged_critter_group', disposable: true },
  ],
  v19_10_sparse_underground_myconid_and_lantern_bazaar: [
    { id: 'showcase_10_subterranean_lights', kind: 'staged_light_rig', disposable: true },
  ],
  v19_11_mining_vein_blast_furnace_and_anvil_smithing: [
    { id: 'showcase_11_forge', kind: 'staged_building', disposable: true },
    { id: 'showcase_11_vein_and_furnace', kind: 'staged_prop_set', disposable: true },
  ],
  v19_12_alchemy_36_dye_and_oak_cask_brewing: [
    { id: 'showcase_12_herb_shop_and_retort', kind: 'staged_building_set', disposable: true },
  ],
  v19_13_coaching_post_entourage_and_meadow_critters: [
    { id: 'showcase_13_coaching_post', kind: 'staged_building', disposable: true },
    { id: 'showcase_13_meadow_critters', kind: 'staged_critter_group', disposable: true },
  ],
  v19_14_over_shoulder_contextual_npc_dialogue: [
    { id: 'showcase_14_dialogue_plaza', kind: 'staged_building', disposable: true },
    {
      id: 'v19_showcase_master_tailor_shen',
      kind: 'staged_npc',
      seed: 'v19_showcase_master_tailor',
      role: 'silk_merchant',
      disposable: true,
    },
  ],
  v19_15_bg3_tactical_combat_cutaway_and_spell_vfx: [
    { id: 'showcase_15_grand_banquet', kind: 'staged_building', disposable: true },
    { id: 'showcase_15_pyromancer_duelists', kind: 'staged_enemy_group', count: 2, disposable: true },
    { id: 'showcase_fireball_aoe', kind: 'staged_tactical_indicator', disposable: true },
  ],
  v19_16_multiplayer_4peer_coop_and_royal_prison: [
    { id: 'showcase_16_prison', kind: 'staged_building', disposable: true },
    { id: 'peer_lyra_02', kind: 'fake_remote_peer', disposable: true },
    { id: 'peer_borin_03', kind: 'fake_remote_peer', disposable: true },
    { id: 'peer_seraph_04', kind: 'fake_remote_peer', disposable: true },
  ],
});

/**
 * Isolated showcase-only forced camera profiles extracted from
 * `src/main.js:24135-24152` and per-preset camera blocks.
 */
export const SHOWCASE_STAGED_CAMERAS = deepFreeze({
  v19_01_four_layer_water_and_double_rainbow: {
    fov: 48,
    allowExactCameraY: false,
    enforceBoulevardWallClearance: false,
    sightlineCorridorRadiusM: 9.5,
    lockCamera: true,
    keepTacticalCameraControl: false,
  },
  v19_02_shabby_hamlet_and_non_box_cottages: {
    fov: 45,
    allowExactCameraY: false,
    enforceBoulevardWallClearance: false,
    sightlineCorridorRadiusM: 9.5,
    lockCamera: true,
    keepTacticalCameraControl: false,
  },
  v19_03_royal_capital_specialized_shops_boulevard: {
    fov: 46,
    allowExactCameraY: false,
    enforceBoulevardWallClearance: true,
    sightlineCorridorRadiusM: 12.5,
    lockCamera: true,
    keepTacticalCameraControl: false,
  },
  v19_04_character_creation_3d_turntable_wizard: {
    fov: 38,
    allowExactCameraY: true,
    enforceBoulevardWallClearance: false,
    sightlineCorridorRadiusM: 9.5,
    lockCamera: true,
    keepTacticalCameraControl: false,
  },
  v19_05_wardrobe_7slot_fashion_and_36_dye_studio: {
    fov: 38,
    allowExactCameraY: true,
    enforceBoulevardWallClearance: false,
    sightlineCorridorRadiusM: 9.5,
    lockCamera: true,
    keepTacticalCameraControl: false,
  },
  v19_06_banquet_restaurant_3d_table_plating: {
    fov: 40,
    allowExactCameraY: false,
    enforceBoulevardWallClearance: false,
    sightlineCorridorRadiusM: 9.5,
    lockCamera: true,
    keepTacticalCameraControl: false,
  },
  v19_07_bardic_instrument_playbar_and_crowd: {
    fov: 43,
    allowExactCameraY: false,
    enforceBoulevardWallClearance: false,
    sightlineCorridorRadiusM: 9.5,
    lockCamera: true,
    keepTacticalCameraControl: false,
  },
  v19_08_leased_premises_interior_and_staff: {
    fov: 44,
    allowExactCameraY: false,
    enforceBoulevardWallClearance: false,
    sightlineCorridorRadiusM: 9.5,
    lockCamera: true,
    keepTacticalCameraControl: false,
  },
  v19_09_maritime_caravel_sailing_and_pelagic_island: {
    fov: 46,
    allowExactCameraY: true,
    enforceBoulevardWallClearance: false,
    sightlineCorridorRadiusM: 9.5,
    lockCamera: true,
    keepTacticalCameraControl: false,
  },
  v19_10_sparse_underground_myconid_and_lantern_bazaar: {
    fov: 46,
    allowExactCameraY: false,
    enforceBoulevardWallClearance: false,
    sightlineCorridorRadiusM: 9.5,
    lockCamera: true,
    keepTacticalCameraControl: false,
  },
  v19_11_mining_vein_blast_furnace_and_anvil_smithing: {
    fov: 42,
    allowExactCameraY: false,
    enforceBoulevardWallClearance: false,
    sightlineCorridorRadiusM: 9.5,
    lockCamera: true,
    keepTacticalCameraControl: false,
  },
  v19_12_alchemy_36_dye_and_oak_cask_brewing: {
    fov: 41,
    allowExactCameraY: false,
    enforceBoulevardWallClearance: false,
    sightlineCorridorRadiusM: 9.5,
    lockCamera: true,
    keepTacticalCameraControl: false,
  },
  v19_13_coaching_post_entourage_and_meadow_critters: {
    fov: 45,
    allowExactCameraY: false,
    enforceBoulevardWallClearance: false,
    sightlineCorridorRadiusM: 9.5,
    lockCamera: true,
    keepTacticalCameraControl: false,
  },
  v19_14_over_shoulder_contextual_npc_dialogue: {
    fov: 36,
    allowExactCameraY: true,
    enforceBoulevardWallClearance: false,
    sightlineCorridorRadiusM: 9.5,
    lockCamera: true,
    keepTacticalCameraControl: false,
  },
  v19_15_bg3_tactical_combat_cutaway_and_spell_vfx: {
    fov: 40,
    allowExactCameraY: false,
    enforceBoulevardWallClearance: false,
    sightlineCorridorRadiusM: 9.5,
    lockCamera: true,
    keepTacticalCameraControl: false,
    tacticalManualOverride: true,
  },
  v19_16_multiplayer_4peer_coop_and_royal_prison: {
    fov: 42,
    allowExactCameraY: true,
    enforceBoulevardWallClearance: false,
    sightlineCorridorRadiusM: 9.5,
    lockCamera: true,
    keepTacticalCameraControl: false,
  },
});

const RAW_SHOWCASE_PRESETS_16 = [
  {
    index: 1,
    number: '01',
    id: 'v19_01_four_layer_water_and_double_rainbow',
    domain: 'surface_continent',
    weatherId: 'summer_sunshower_rainbow_mist',
    seasonId: 'summer',
    hourOfDay: 15.6,
    fov: 48,
    expectedUiMode: 'minimal_exploration_hud',
  },
  {
    index: 2,
    number: '02',
    id: 'v19_02_shabby_hamlet_and_non_box_cottages',
    domain: 'surface_continent',
    weatherId: 'clear_radiant_breeze',
    seasonId: 'autumn',
    hourOfDay: 10.4,
    fov: 45,
    expectedUiMode: 'minimal_42char_exploration_hud',
  },
  {
    index: 3,
    number: '03',
    id: 'v19_03_royal_capital_specialized_shops_boulevard',
    domain: 'surface_continent',
    weatherId: 'clear_radiant_breeze',
    seasonId: 'spring',
    hourOfDay: 10.2,
    fov: 46,
    expectedUiMode: 'minimal_exploration_hud',
  },
  {
    index: 4,
    number: '04',
    id: 'v19_04_character_creation_3d_turntable_wizard',
    domain: 'surface_continent',
    weatherId: 'clear_radiant_breeze',
    seasonId: 'spring',
    hourOfDay: 14.2,
    fov: 38,
    expectedUiMode: 'character_creation_4step_wizard',
  },
  {
    index: 5,
    number: '05',
    id: 'v19_05_wardrobe_7slot_fashion_and_36_dye_studio',
    domain: 'surface_continent',
    weatherId: 'clear_radiant_breeze',
    seasonId: 'spring',
    hourOfDay: 14.2,
    fov: 38,
    expectedUiMode: 'wardrobe_7slot_and_36dye_modal',
  },
  {
    index: 6,
    number: '06',
    id: 'v19_06_banquet_restaurant_3d_table_plating',
    domain: 'surface_continent',
    weatherId: 'clear_radiant_breeze',
    seasonId: 'spring',
    hourOfDay: 14.6,
    fov: 40,
    expectedUiMode: 'restaurant_table_ordering_modal',
  },
  {
    index: 7,
    number: '07',
    id: 'v19_07_bardic_instrument_playbar_and_crowd',
    domain: 'surface_continent',
    weatherId: 'clear_radiant_breeze',
    seasonId: 'spring',
    hourOfDay: 14.8,
    fov: 43,
    expectedUiMode: 'bardic_21key_playbar_hud',
  },
  {
    index: 8,
    number: '08',
    id: 'v19_08_leased_premises_interior_and_staff',
    domain: 'leased_premises_interior',
    weatherId: 'monsoon_downpour_storm',
    seasonId: 'summer',
    hourOfDay: 19.0,
    fov: 44,
    expectedUiMode: 'leased_premises_furnish_and_staff_modal',
  },
  {
    index: 9,
    number: '09',
    id: 'v19_09_maritime_caravel_sailing_and_pelagic_island',
    domain: 'maritime_seafaring',
    weatherId: 'clear_radiant_breeze',
    seasonId: 'summer',
    hourOfDay: 15.2,
    fov: 46,
    expectedUiMode: 'seafaring_compass_hud',
  },
  {
    index: 10,
    number: '10',
    id: 'v19_10_sparse_underground_myconid_and_lantern_bazaar',
    domain: 'subterranean_factions',
    weatherId: 'clear_radiant_breeze',
    seasonId: 'autumn',
    hourOfDay: 12.0,
    fov: 46,
    expectedUiMode: 'minimal_subterranean_hud',
  },
  {
    index: 11,
    number: '11',
    id: 'v19_11_mining_vein_blast_furnace_and_anvil_smithing',
    domain: 'surface_continent',
    weatherId: 'clear_radiant_breeze',
    seasonId: 'autumn',
    hourOfDay: 17.1,
    fov: 42,
    expectedUiMode: 'blast_furnace_metallurgy_modal',
  },
  {
    index: 12,
    number: '12',
    id: 'v19_12_alchemy_36_dye_and_oak_cask_brewing',
    domain: 'surface_continent',
    weatherId: 'clear_radiant_breeze',
    seasonId: 'autumn',
    hourOfDay: 14.4,
    fov: 41,
    expectedUiMode: 'alchemy_and_dye_distillery_modal',
  },
  {
    index: 13,
    number: '13',
    id: 'v19_13_coaching_post_entourage_and_meadow_critters',
    domain: 'surface_continent',
    weatherId: 'clear_radiant_breeze',
    seasonId: 'spring',
    hourOfDay: 10.6,
    fov: 45,
    expectedUiMode: 'minimal_exploration_hud',
  },
  {
    index: 14,
    number: '14',
    id: 'v19_14_over_shoulder_contextual_npc_dialogue',
    domain: 'surface_continent',
    weatherId: 'clear_radiant_breeze',
    seasonId: 'spring',
    hourOfDay: 15.2,
    fov: 36,
    expectedUiMode: 'bottom_20pct_over_shoulder_dialogue_bar',
  },
  {
    index: 15,
    number: '15',
    id: 'v19_15_bg3_tactical_combat_cutaway_and_spell_vfx',
    domain: 'surface_continent',
    weatherId: 'clear_radiant_breeze',
    seasonId: 'autumn',
    hourOfDay: 15.6,
    fov: 40,
    expectedUiMode: 'bg3_tactical_combat_hud',
  },
  {
    index: 16,
    number: '16',
    id: 'v19_16_multiplayer_4peer_coop_and_royal_prison',
    domain: 'surface_continent',
    weatherId: 'clear_radiant_breeze',
    seasonId: 'spring',
    hourOfDay: 14.5,
    fov: 42,
    expectedUiMode: 'compact_multiplayer_coop_capsule',
  },
];

/**
 * Canonical 16 V19 showcase preset manifest, enriched with isolation metadata
 * and read-only reference links to the original audit screenshots.
 */
export const SHOWCASE_PRESETS_16 = deepFreeze(
  RAW_SHOWCASE_PRESETS_16.map((preset) => ({
    ...preset,
    presetId: preset.id,
    isShowcaseOnly: true,
    deterministicSeed: `v19_showcase_seed_${preset.number}`,
    referenceScreenshot: `docs/screenshots/${preset.id}.png`,
    usesFakeRemotePeers: Boolean(SHOWCASE_FAKE_REMOTE_PEERS[preset.id]?.length),
    usesLayoutOverride: Boolean(SHOWCASE_LAYOUT_OVERRIDES[preset.id]),
    usesForcedCameraLock: Boolean(SHOWCASE_STAGED_CAMERAS[preset.id]?.lockCamera),
    actorOverrideIds: (SHOWCASE_ACTOR_OVERRIDES[preset.id] || []).map((a) => a.id),
  }))
);

export const SHOWCASE_PRESET_IDS = Object.freeze(SHOWCASE_PRESETS_16.map((p) => p.id));

/**
 * Resolve a canonical showcase preset by 1-based index (`1..16`), zero-padded
 * string (`'01'..'16'`), or canonical preset ID.
 *
 * @param {number | string | null | undefined} presetIdOrNumber
 */
export function resolveShowcasePreset(presetIdOrNumber) {
  if (presetIdOrNumber === null || presetIdOrNumber === undefined) {
    return null;
  }
  if (typeof presetIdOrNumber === 'number' && Number.isFinite(presetIdOrNumber)) {
    const n = Math.trunc(presetIdOrNumber);
    if (n >= 1 && n <= SHOWCASE_PRESETS_16.length) {
      return SHOWCASE_PRESETS_16[n - 1];
    }
    return null;
  }
  const raw = String(presetIdOrNumber).trim();
  if (!raw) return null;
  if (/^\d+$/.test(raw)) {
    const n = Number(raw);
    if (n >= 1 && n <= SHOWCASE_PRESETS_16.length) {
      return SHOWCASE_PRESETS_16[n - 1];
    }
    return null;
  }
  const lower = raw.toLowerCase();
  const exact = SHOWCASE_PRESETS_16.find((p) => p.id === lower || `v19_${p.number}` === lower);
  if (exact) return exact;
  const numMatch = lower.match(/^(?:v19[_-]?)?0?([1-9]|1[0-6])$/);
  if (numMatch) {
    return SHOWCASE_PRESETS_16[Number(numMatch[1]) - 1] || null;
  }
  return null;
}

/**
 * Create an isolated dev-only Showcase Registry instance.
 * Supports repeatable scene configs and custom dev presets without mutating
 * frozen manifest constants or leaking state into production gameplay.
 */
export function createShowcaseRegistry() {
  const customPresets = new Map();
  const customFakePeers = new Map();
  const customCameras = new Map();
  const customActorOverrides = new Map();
  const customLayoutOverrides = new Map();

  function findPreset(presetIdOrNumber) {
    const canonical = resolveShowcasePreset(presetIdOrNumber);
    if (canonical) return canonical;
    if (typeof presetIdOrNumber === 'string' && customPresets.has(presetIdOrNumber.trim())) {
      return customPresets.get(presetIdOrNumber.trim());
    }
    return null;
  }

  return {
    version: SHOWCASE_MANIFEST_VERSION,

    listPresets() {
      return [
        ...SHOWCASE_PRESETS_16.map((p) => deepClone(p)),
        ...Array.from(customPresets.values()).map((p) => deepClone(p)),
      ];
    },

    hasPreset(presetIdOrNumber) {
      return Boolean(findPreset(presetIdOrNumber));
    },

    getPreset(presetIdOrNumber) {
      const preset = findPreset(presetIdOrNumber);
      return preset ? deepClone(preset) : null;
    },

    getFakeRemotePeers(presetIdOrNumber) {
      const preset = findPreset(presetIdOrNumber);
      if (!preset) return [];
      const canonical = SHOWCASE_FAKE_REMOTE_PEERS[preset.id];
      if (canonical) return deepClone(canonical);
      const custom = customFakePeers.get(preset.id);
      return custom ? deepClone(custom) : [];
    },

    getStagedCamera(presetIdOrNumber) {
      const preset = findPreset(presetIdOrNumber);
      if (!preset) return null;
      const canonical = SHOWCASE_STAGED_CAMERAS[preset.id];
      if (canonical) return deepClone(canonical);
      const custom = customCameras.get(preset.id);
      return custom ? deepClone(custom) : null;
    },

    getActorOverrides(presetIdOrNumber) {
      const preset = findPreset(presetIdOrNumber);
      if (!preset) return [];
      const canonical = SHOWCASE_ACTOR_OVERRIDES[preset.id];
      if (canonical) return deepClone(canonical);
      const custom = customActorOverrides.get(preset.id);
      return custom ? deepClone(custom) : [];
    },

    getLayoutOverride(presetIdOrNumber) {
      const preset = findPreset(presetIdOrNumber);
      if (!preset) return null;
      const canonical = SHOWCASE_LAYOUT_OVERRIDES[preset.id];
      if (canonical) return deepClone(canonical);
      const custom = customLayoutOverrides.get(preset.id);
      return custom ? deepClone(custom) : null;
    },

    /**
     * Build a deterministic, repeatable dev scene configuration bundle for a preset.
     *
     * @param {number | string} presetIdOrNumber
     * @param {Record<string, unknown>} [overrides]
     */
    buildSceneConfig(presetIdOrNumber, overrides = {}) {
      const preset = findPreset(presetIdOrNumber);
      if (!preset) return null;
      const safeOverrides = overrides && typeof overrides === 'object' ? overrides : {};
      return {
        manifestVersion: SHOWCASE_MANIFEST_VERSION,
        isShowcaseOnly: true,
        preset: deepClone(preset),
        deterministicSeed:
          typeof safeOverrides.seed === 'string' && safeOverrides.seed.trim()
            ? safeOverrides.seed.trim()
            : preset.deterministicSeed,
        fakeRemotePeers: this.getFakeRemotePeers(preset.id),
        stagedCamera: {
          ...(this.getStagedCamera(preset.id) || {}),
          ...(safeOverrides.camera && typeof safeOverrides.camera === 'object' ? safeOverrides.camera : {}),
        },
        actorOverrides: this.getActorOverrides(preset.id),
        layoutOverride: this.getLayoutOverride(preset.id),
      };
    },

    /**
     * Register a dev-only custom showcase scene preset inside this registry instance.
     * Rejects overwriting canonical V19 presets to preserve audit reproducibility.
     *
     * @param {{
     *   id: string,
     *   domain?: string,
     *   weatherId?: string,
     *   seasonId?: string,
     *   hourOfDay?: number,
     *   fov?: number,
     *   deterministicSeed?: string,
     *   fakeRemotePeers?: Array<Record<string, unknown>>,
     *   stagedCamera?: Record<string, unknown>,
     *   actorOverrides?: Array<Record<string, unknown>>,
     *   layoutOverride?: Record<string, unknown> | null
     * }} descriptor
     */
    registerCustomPreset(descriptor) {
      if (!descriptor || typeof descriptor !== 'object' || typeof descriptor.id !== 'string' || !descriptor.id.trim()) {
        throw new TypeError('Custom showcase preset requires a non-empty string id');
      }
      const id = descriptor.id.trim();
      if (SHOWCASE_PRESET_IDS.includes(id)) {
        throw new Error(`Cannot overwrite canonical showcase preset "${id}"`);
      }

      const fakeRemotePeers = Array.isArray(descriptor.fakeRemotePeers)
        ? descriptor.fakeRemotePeers.map((p) => ({ ...deepClone(p), isShowcasePeer: true, origin: 'showcase' }))
        : [];
      const actorOverrides = Array.isArray(descriptor.actorOverrides) ? deepClone(descriptor.actorOverrides) : [];
      const stagedCamera = descriptor.stagedCamera ? deepClone(descriptor.stagedCamera) : { fov: descriptor.fov || 45, lockCamera: true };
      const layoutOverride = descriptor.layoutOverride ? deepClone(descriptor.layoutOverride) : null;

      const record = deepFreeze({
        index: SHOWCASE_PRESETS_16.length + customPresets.size + 1,
        number: String(SHOWCASE_PRESETS_16.length + customPresets.size + 1).padStart(2, '0'),
        id,
        presetId: id,
        domain: descriptor.domain || 'surface_continent',
        weatherId: descriptor.weatherId || 'clear_radiant_breeze',
        seasonId: descriptor.seasonId || 'spring',
        hourOfDay: Number.isFinite(descriptor.hourOfDay) ? descriptor.hourOfDay : 12.0,
        fov: Number.isFinite(descriptor.fov) ? descriptor.fov : 45,
        expectedUiMode: descriptor.expectedUiMode || 'minimal_exploration_hud',
        isShowcaseOnly: true,
        deterministicSeed: descriptor.deterministicSeed || `custom_showcase_${id}`,
        referenceScreenshot: null,
        usesFakeRemotePeers: fakeRemotePeers.length > 0,
        usesLayoutOverride: Boolean(layoutOverride),
        usesForcedCameraLock: Boolean(stagedCamera.lockCamera),
        actorOverrideIds: actorOverrides.map((a) => String(a.id || '')).filter(Boolean),
      });

      customPresets.set(id, record);
      if (fakeRemotePeers.length > 0) customFakePeers.set(id, deepFreeze(fakeRemotePeers));
      customCameras.set(id, deepFreeze(stagedCamera));
      if (actorOverrides.length > 0) customActorOverrides.set(id, deepFreeze(actorOverrides));
      if (layoutOverride) customLayoutOverrides.set(id, deepFreeze(layoutOverride));
      return deepClone(record);
    },

    getManifestSummary() {
      return {
        version: SHOWCASE_MANIFEST_VERSION,
        canonicalPresetCount: SHOWCASE_PRESETS_16.length,
        customPresetCount: customPresets.size,
        fakePeerCount: SHOWCASE_FAKE_PEER_IDS.length,
        layoutOverridePresetCount: Object.keys(SHOWCASE_LAYOUT_OVERRIDES).length,
        stagingGroupNames: [...SHOWCASE_STAGING_GROUP_NAMES],
      };
    },
  };
}
