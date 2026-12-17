/**
 * @file src/domain/worldevents/WarfrontAndCalamityDirector.js
 * Four-stage World Warfront & Periodic Calamity Tide Evolution Director
 * for Chronicles of the Cinder Crown (Wave 8 Track B Round B7 — W8-B7-09).
 *
 * Core architectural & experiential guarantees:
 * 1. Full 24-Asset C8 Setpiece Integration (`pack_c8_warfront_and_calamity_setpieces`):
 *    - Maps all 24 C8 setpieces across `realm_war`, `calamity_tide`, and `postwar_rebuild`
 *      into pure logical placements (ZERO Three.js Mesh / Object3D instantiation in domain state)
 *      with optional lazy verification via `PackRegistry` and `PackLoader`.
 * 2. Four-Stage Causal World Evolution + Verifiable `RegionDeltaPatch`:
 *    - `omen_warning` (征兆预警) -> `frontline_advance` (前线推进)
 *      -> `relief_pacification` (赈济安抚) -> `postwar_rebuild` (战后重建)
 *      -> `completed_peaceful` (安宁复原).
 *    - Every stage transition and relief/rebuild action emits a contract-compliant
 *      `RegionDeltaPatch` (`src/contracts/RegionDelta.d.ts`) with deterministic `baseHash`,
 *      `resultHash`, `fromRevision`, `toRevision`, and `RegionOperation[]`.
 * 3. Hard Non-Coercion & Sanctuary Redline (Zero Forced Combat Pulls):
 *    - Players inside any of the 5 L0 Shared Public Hubs (`SHARED_PUBLIC_HUB_IDS` / `isSharedPublicHubId`),
 *      inside any `plot_local` personal estate or leased shop, or with `optInCombatFrontline !== true`
 *      (including slow-life farming, fishing, cooking, trading, crafting, shopkeeping, music)
 *      strictly receive `enemyRaidCount: 0` and `forcedCombatPull: false`.
 * 4. Full Zero-Combat Relief & Rebuild Loop + Checklist-Free Personal Journal:
 *    - Delivering hot porridge, herbal bandages, or seasoned timber/masonry to C8 relief & rebuild
 *      structures advances stage recovery, grants non-combat heirloom/reputation reward requests,
 *      and records pure experienced travel journal entries validated by `DiscoveryJournalRules`.
 */

import { assertValidIdentityId } from '../../core/IdentityIds.js';
import { resolveCanonicalHubId } from '../../core/GrandHubTopologySpec.js';
import {
  SHARED_PUBLIC_HUB_IDS,
  isSharedPublicHubId,
  resolveZoneRealmPolicy,
} from '../../core/RealmVisibilityPolicy.js';
import {
  assertNoChecklistLeak,
  buildPersonalTravelJournalView,
} from '../../core/DiscoveryJournalRules.js';
import {
  TRADE_ELIGIBILITY,
  isRewardAvailableInWorld,
} from '../../core/WorldLootAvailability.js';
import { PackRegistry } from '../../content/packs/PackRegistry.js';
import { createRuntimePackLoader } from '../../core/asset_runtime/RuntimePackLoader.js';
import {
  captureWarfrontState,
  prepareWarfrontMutation,
  prepareWarfrontStateRestore,
  reconcileWarfrontAnchors,
  validateWarfrontRegionPort,
} from './WarfrontTransaction.js';

export const WARFRONT_SETPIECE_PACK_ID = 'pack_c8_warfront_and_calamity_setpieces';

export const WARFRONT_CAMPAIGN_KINDS = Object.freeze([
  'realm_war',
  'calamity_tide',
]);

export const WARFRONT_EVOLUTION_STAGES = Object.freeze([
  'omen_warning',
  'frontline_advance',
  'relief_pacification',
  'postwar_rebuild',
]);

export const WARFRONT_STAGE_LABELS_ZH = Object.freeze({
  omen_warning: '征兆预警',
  frontline_advance: '前线推进',
  relief_pacification: '赈济安抚',
  postwar_rebuild: '战后重建',
  completed_peaceful: '安宁复原',
});

export const NON_COMBAT_SLOW_LIFE_ACTIVITIES = Object.freeze([
  'farming',
  'fishing',
  'cooking',
  'shopkeeping',
  'trading',
  'crafting',
  'tailoring',
  'carpentry',
  'herbalism',
  'music',
  'homestead_decor',
  'relief_aid',
]);

const SLOW_LIFE_ACTIVITY_SET = new Set(NON_COMBAT_SLOW_LIFE_ACTIVITIES);

function deepFreeze(value) {
  if (!value || typeof value !== 'object') return value;
  Object.freeze(value);
  for (const key of Object.keys(value)) {
    deepFreeze(value[key]);
  }
  return value;
}

function isPlainObject(v) {
  return v !== null && typeof v === 'object' && !Array.isArray(v);
}

function isNonEmptyString(v) {
  return typeof v === 'string' && v.trim().length > 0;
}

/**
 * Complete authoritative manifest of all 24 C8 setpieces in `pack_c8_warfront_and_calamity_setpieces`.
 */
export const C8_WARFRONT_SETPIECE_MANIFEST = deepFreeze([
  // Track 1: realm_war (8)
  {
    assetId: 'c8_war_frontline_command_camp',
    nameZh: '前线帅帐营',
    track: 'realm_war',
    category: 'building',
    nonCombatHook: 'non_combat_aid',
    activeStages: ['frontline_advance', 'relief_pacification'],
  },
  {
    assetId: 'c8_war_beacon_signal_tower',
    nameZh: '烽火信号塔',
    track: 'realm_war',
    category: 'building',
    nonCombatHook: 'signal_fire',
    activeStages: ['omen_warning', 'frontline_advance'],
  },
  {
    assetId: 'c8_war_field_triage_pavilion',
    nameZh: '野战包扎棚',
    track: 'realm_war',
    category: 'building',
    nonCombatHook: 'herb_aid',
    activeStages: ['frontline_advance', 'relief_pacification'],
  },
  {
    assetId: 'c8_war_patrol_watch_post',
    nameZh: '巡防瞭望哨',
    track: 'realm_war',
    category: 'building',
    nonCombatHook: 'lantern_beacon',
    activeStages: ['omen_warning', 'frontline_advance'],
  },
  {
    assetId: 'c8_war_counterweight_trebuchet',
    nameZh: '配重投石车',
    track: 'realm_war',
    category: 'prop',
    nonCombatHook: 'siege_engine',
    activeStages: ['frontline_advance'],
  },
  {
    assetId: 'c8_war_iron_spike_chevaux',
    nameZh: '铁刺拒马阵',
    track: 'realm_war',
    category: 'prop',
    nonCombatHook: 'civilian_bypass',
    activeStages: ['frontline_advance'],
  },
  {
    assetId: 'c8_war_ordnance_crate_stack',
    nameZh: '军械木箱堆',
    track: 'realm_war',
    category: 'prop',
    nonCombatHook: 'logistics',
    activeStages: ['frontline_advance'],
  },
  {
    assetId: 'c8_war_defense_supply_wagon',
    nameZh: '城防补给车',
    track: 'realm_war',
    category: 'vessel',
    nonCombatHook: 'supply_wagon',
    activeStages: ['omen_warning', 'frontline_advance', 'relief_pacification'],
  },

  // Track 2: calamity_tide (8)
  {
    assetId: 'c8_war_calamity_observatory_pavilion',
    nameZh: '灾潮观测亭',
    track: 'calamity_tide',
    category: 'building',
    nonCombatHook: 'early_warning',
    activeStages: ['omen_warning', 'frontline_advance'],
  },
  {
    assetId: 'c8_war_alarm_bronze_belfry',
    nameZh: '警报铜钟台',
    track: 'calamity_tide',
    category: 'building',
    nonCombatHook: 'evacuation_alarm',
    activeStages: ['omen_warning', 'frontline_advance'],
  },
  {
    assetId: 'c8_war_calamity_rift_stele',
    nameZh: '灾潮裂隙碑',
    track: 'calamity_tide',
    category: 'relic',
    nonCombatHook: 'tide_chronicle',
    activeStages: ['omen_warning', 'frontline_advance', 'postwar_rebuild'],
  },
  {
    assetId: 'c8_war_warding_seal_pillar',
    nameZh: '镇魔封印柱',
    track: 'calamity_tide',
    category: 'relic',
    nonCombatHook: 'veinsilver_seal',
    activeStages: ['frontline_advance', 'relief_pacification'],
  },
  {
    assetId: 'c8_war_amethyst_erosion_cluster',
    nameZh: '紫晶侵蚀簇',
    track: 'calamity_tide',
    category: 'biome_wonder',
    nonCombatHook: 'amethyst_cluster',
    activeStages: ['frontline_advance'],
  },
  {
    assetId: 'c8_war_purifying_brazier_array',
    nameZh: '净界火盆阵',
    track: 'calamity_tide',
    category: 'prop',
    nonCombatHook: 'village_ward',
    activeStages: ['relief_pacification', 'postwar_rebuild'],
  },
  {
    assetId: 'c8_war_leyline_stabilizer_anchor',
    nameZh: '地脉稳压锚',
    track: 'calamity_tide',
    category: 'relic',
    nonCombatHook: 'seismic_stabilizer',
    activeStages: ['frontline_advance', 'relief_pacification'],
  },
  {
    assetId: 'c8_war_ash_quarantine_barrier',
    nameZh: '灰烬隔离栏',
    track: 'calamity_tide',
    category: 'prop',
    nonCombatHook: 'public_safety',
    activeStages: ['omen_warning', 'relief_pacification'],
  },

  // Track 3: postwar_rebuild (8)
  {
    assetId: 'c8_war_refugee_relief_shelter',
    nameZh: '难民救济棚',
    track: 'postwar_rebuild',
    category: 'building',
    nonCombatHook: 'civilian_mutual_aid',
    activeStages: ['relief_pacification', 'postwar_rebuild'],
  },
  {
    assetId: 'c8_war_postwar_repair_scaffolding',
    nameZh: '战后脚手架',
    track: 'postwar_rebuild',
    category: 'building',
    nonCombatHook: 'masonry_craft',
    activeStages: ['postwar_rebuild'],
  },
  {
    assetId: 'c8_war_porridge_cauldron_shed',
    nameZh: '施粥大锅棚',
    track: 'postwar_rebuild',
    category: 'building',
    nonCombatHook: 'slow_life_aid',
    activeStages: ['relief_pacification', 'postwar_rebuild'],
  },
  {
    assetId: 'c8_war_donation_supply_depot',
    nameZh: '募捐物资站',
    track: 'postwar_rebuild',
    category: 'building',
    nonCombatHook: 'community_rebuild',
    activeStages: ['relief_pacification', 'postwar_rebuild'],
  },
  {
    assetId: 'c8_war_wall_repair_hoist_frame',
    nameZh: '修城滑车架',
    track: 'postwar_rebuild',
    category: 'prop',
    nonCombatHook: 'masonry_lifting',
    activeStages: ['postwar_rebuild'],
  },
  {
    assetId: 'c8_war_fallen_heroes_memorial',
    nameZh: '英烈纪念碑',
    track: 'postwar_rebuild',
    category: 'prop',
    nonCombatHook: 'remembrance',
    activeStages: ['postwar_rebuild'],
  },
  {
    assetId: 'c8_war_temporary_timber_pontoon',
    nameZh: '临时木浮桥',
    track: 'postwar_rebuild',
    category: 'prop',
    nonCombatHook: 'river_crossing',
    activeStages: ['relief_pacification', 'postwar_rebuild'],
  },
  {
    assetId: 'c8_war_homecoming_waypost',
    nameZh: '归乡指路牌',
    track: 'postwar_rebuild',
    category: 'prop',
    nonCombatHook: 'family_reunion',
    activeStages: ['postwar_rebuild'],
  },
]);

const SETPIECE_BY_ID = new Map(C8_WARFRONT_SETPIECE_MANIFEST.map((entry) => [entry.assetId, entry]));

export const NON_COMBAT_CONTRIBUTION_CATALOG = deepFreeze({
  hot_porridge: {
    supplyKind: 'hot_porridge',
    labelZh: '热粥食粮赈济',
    progressPoints: 35,
    preferredSetpieceIds: ['c8_war_porridge_cauldron_shed', 'c8_war_refugee_relief_shelter'],
    rewardDefinitionId: 'rew_ttl_t3_hundred_feast_chef',
    rewardCategory: 'title',
    journalNoteZh: '在施粥大锅棚慢火熬煮热粥分赠乡邻，安抚受惊百姓平稳渡过灾期。',
  },
  herbal_bandage: {
    supplyKind: 'herbal_bandage',
    labelZh: '草药绷带救护',
    progressPoints: 35,
    preferredSetpieceIds: ['c8_war_field_triage_pavilion', 'c8_war_purifying_brazier_array'],
    rewardDefinitionId: 'rew_rel_t3_ember_surface_signet',
    rewardCategory: 'armor_relic',
    journalNoteZh: '向野战包扎棚送去洁净草药与亚麻绷带，照料伤患恢复元气。',
  },
  timber_and_masonry: {
    supplyKind: 'timber_and_masonry',
    labelZh: '木石修缮营造',
    progressPoints: 40,
    preferredSetpieceIds: [
      'c8_war_postwar_repair_scaffolding',
      'c8_war_wall_repair_hoist_frame',
      'c8_war_temporary_timber_pontoon',
      'c8_war_donation_supply_depot',
    ],
    rewardDefinitionId: 'rew_skl_t1_river_channel_masonry',
    rewardCategory: 'skill_art',
    journalNoteZh: '协力搭起战后脚手架与临时木浮桥，用干燥木材与条石修妥受损屋舍。',
  },
  warm_cloak_bundle: {
    supplyKind: 'warm_cloak_bundle',
    labelZh: '御寒披风募捐',
    progressPoints: 35,
    preferredSetpieceIds: ['c8_war_donation_supply_depot', 'c8_war_refugee_relief_shelter'],
    rewardDefinitionId: 'rew_app_t4_double_lined_travel_cloak',
    rewardCategory: 'signature_appearance',
    journalNoteZh: '将厚实耐风的御寒衣物送达募捐物资站，护佑归乡妇孺免受霜寒。',
  },
  early_warning_oil: {
    supplyKind: 'early_warning_oil',
    labelZh: '铜钟灯油预警',
    progressPoints: 35,
    preferredSetpieceIds: [
      'c8_war_calamity_observatory_pavilion',
      'c8_war_alarm_bronze_belfry',
      'c8_war_beacon_signal_tower',
    ],
    rewardDefinitionId: 'rew_ttl_t4_deepwell_pathfinder',
    rewardCategory: 'title',
    journalNoteZh: '为观测亭与铜钟台添足明灯油脂，助周边村落从容避开险情。',
  },
});

const DEFAULT_MAX_COMMAND_RECORDS = 512;
const DEFAULT_MAX_JOURNAL_ENTRIES_PER_PASSPORT = 256;
const MAX_ALLOWED_COMMAND_RECORDS = 16384;
const MAX_ALLOWED_JOURNAL_ENTRIES = 8192;
const VALID_AUTHORITIES = new Set(['solo', 'host', 'guest']);
const DANGEROUS_KEYS = new Set(['__proto__', 'constructor', 'prototype']);
const DIRECTOR_OPTIONS_FIELDS = new Set([
  'worldId',
  'domainId',
  'floorId',
  'epoch',
  'stageGoalProgress',
  'worldLootAvailability',
  'regionPort',
  'requireRegionPort',
  'allowStandalone',
  'mode',
  'authority',
  'maxCommandRecords',
  'maxJournalEntriesPerPassport',
  'readOnly',
]);

function configError(ErrorCtor, reason, message) {
  const err = new ErrorCtor(message);
  err.reason = reason;
  return err;
}

function readStrictOptions(raw) {
  if (raw === null || typeof raw !== 'object' || Array.isArray(raw)) {
    throw configError(TypeError, 'invalid_options', 'WarfrontAndCalamityDirector requires an options object');
  }
  const proto = Object.getPrototypeOf(raw);
  if (proto !== Object.prototype && proto !== null) {
    throw configError(TypeError, 'invalid_options', 'WarfrontAndCalamityDirector options must be a plain object');
  }
  const keys = Reflect.ownKeys(raw);
  const out = {};
  for (let i = 0; i < keys.length; i += 1) {
    const key = keys[i];
    if (typeof key !== 'string') {
      throw configError(TypeError, 'invalid_options', 'Options must not contain symbol keys');
    }
    if (DANGEROUS_KEYS.has(key)) {
      throw configError(TypeError, 'dangerous_property', `Options must not contain "${key}"`);
    }
    const desc = Object.getOwnPropertyDescriptor(raw, key);
    if (!desc || !desc.enumerable || !Object.prototype.hasOwnProperty.call(desc, 'value')) {
      throw configError(TypeError, 'invalid_options', `Option "${key}" must be an own enumerable data property`);
    }
    if (key === 'regionDeltaStore' || key === 'store') {
      throw configError(
        TypeError,
        'invalid_region_port',
        'Pass a narrow createWarfrontRegionPort adapter via regionPort instead of a raw store'
      );
    }
    if (!DIRECTOR_OPTIONS_FIELDS.has(key)) {
      throw configError(TypeError, 'unknown_field', `Unexpected WarfrontAndCalamityDirector option "${key}"`);
    }
    out[key] = desc.value;
  }
  return out;
}

/**
 * Evaluates non-coercion protection rules for any player context.
 *
 * Hard invariant:
 * - Any player inside one of the 5 L0 Shared Public Hubs, OR
 * - Any player inside a `plot_local` personal estate / leased shop / homestead, OR
 * - Any player who has NOT explicitly opted into frontline combat (`optInCombatFrontline !== true`)
 *   or is currently engaged in slow-life activities
 * MUST strictly receive `enemyRaidCount: 0` and `forcedCombatPull: false`.
 */
export function evaluatePlayerWarfrontProtection(playerContext = {}) {
  const ctx = isPlainObject(playerContext) ? playerContext : {};
  const candidateHubOrRegion =
    ctx.hubId || ctx.settlementId || ctx.regionId || '';
  const canonicalHubId = resolveCanonicalHubId(candidateHubOrRegion);
  const realmPolicy = resolveZoneRealmPolicy({
    hubId: ctx.hubId || null,
    settlementId: ctx.settlementId || null,
    topologyLayer: ctx.topologyLayer || null,
    worldPos: ctx.worldPos || null,
    networkOnline: Boolean(ctx.networkOnline),
  });

  const inSharedPublicHub =
    Boolean(canonicalHubId) ||
    isSharedPublicHubId(ctx.regionId) ||
    realmPolicy.realmScope === 'shared_hub_public';

  const inPersonalPlotLocal =
    ctx.zoneScope === 'plot_local' ||
    ctx.authorityScope === 'plot_local' ||
    ctx.isInsidePersonalPlot === true ||
    isNonEmptyString(ctx.plotId) ||
    isNonEmptyString(ctx.leasedShopId) ||
    isNonEmptyString(ctx.premisesId);

  const activity = isNonEmptyString(ctx.currentActivity) ? ctx.currentActivity.trim() : 'exploring';
  const inSlowLifeActivity = SLOW_LIFE_ACTIVITY_SET.has(activity);
  const optedInFrontline = ctx.optInCombatFrontline === true;

  const reasons = [];
  if (inSharedPublicHub) reasons.push('L0_SHARED_PUBLIC_HUB_SANCTUARY');
  if (inPersonalPlotLocal) reasons.push('PLOT_LOCAL_PERSONAL_ESTATE_SANCTUARY');
  if (!optedInFrontline) reasons.push('FRONTLINE_COMBAT_NOT_OPTED_IN');
  if (inSlowLifeActivity) reasons.push('SLOW_LIFE_AUTONOMY_PROTECTED');

  const isProtected =
    inSharedPublicHub || inPersonalPlotLocal || !optedInFrontline || inSlowLifeActivity;

  return Object.freeze({
    isProtected,
    inSharedPublicHub,
    canonicalHubId: canonicalHubId || realmPolicy.canonicalHubId || null,
    inPersonalPlotLocal,
    inSlowLifeActivity,
    optedInFrontline,
    enemyRaidCount: 0,
    forcedCombatPull: false,
    allowsOptionalSkirmishSpawn: !isProtected && optedInFrontline,
    protectionReasons: Object.freeze(reasons),
  });
}

export class WarfrontAndCalamityDirector {
  #regionPort = null;
  #isSharedMode = false;
  #authority = 'solo';
  #explicitEpoch = null;
  #maxCommandRecords = DEFAULT_MAX_COMMAND_RECORDS;
  #effectiveMaxCommandRecords = DEFAULT_MAX_COMMAND_RECORDS;
  #maxJournalEntriesPerPassport = DEFAULT_MAX_JOURNAL_ENTRIES_PER_PASSPORT;
  #regionAnchors = new Map();
  #commandRecords = new Map();
  #commandPatchCache = new Map();
  #commandNextSeq = 1;
  #commandWatermark = 0;
  #evictedCommandCount = 0;
  #journalEvictedByPassport = new Map();
  #sourceMode = 'standalone';
  #writeBlocked = false;
  #writeBlockedReason = null;
  #restoreEpoch = 0;
  #mutationEpoch = 0;
  #regionGenerations = new Map();
  #campaignGenerations = new Map();
  #listeners = new Set();
  #busy = false;
  #notifying = false;
  #disposed = false;
  #txHost = null;

  /**
   * @param {object} options
   * @param {string} options.worldId Canonical `world_*` identity
   * @param {number} [options.domainId] Defaults to `regionPort.domainId` in shared mode, or `1` in standalone mode
   * @param {number} [options.floorId] Defaults to `regionPort.floorId` in shared mode, or `0` in standalone mode
   * @param {number} [options.epoch] Explicit non-negative region epoch (defaults to store epoch / `0` in shared mode, `1` in standalone mode)
   * @param {number} [options.stageGoalProgress=100]
   * @param {object} [options.worldLootAvailability=null]
   * @param {object} [options.regionPort] Borrowed narrow adapter from `createWarfrontRegionPort`
   * @param {boolean} [options.requireRegionPort=false] Reject construction when `regionPort` is missing (for production wiring)
   * @param {boolean} [options.allowStandalone=true] Set `false` to prevent fallback to private counters
   * @param {'shared' | 'standalone'} [options.mode] Optional explicit mode assertion
   * @param {'solo' | 'host' | 'guest'} [options.authority='solo']
   * @param {number} [options.maxCommandRecords=512] Bounded command dedup cache cap
   * @param {number} [options.maxJournalEntriesPerPassport=256] Bounded per-passport journal cap
   * @param {boolean} [options.readOnly=false] Start in write-blocked read-only mode
   */
  constructor(options = {}) {
    const opts = readStrictOptions(options);
    this._worldId = assertValidIdentityId(opts.worldId, 'world', 'worldId');

    if (opts.authority !== undefined) {
      if (typeof opts.authority !== 'string' || !VALID_AUTHORITIES.has(opts.authority)) {
        throw configError(TypeError, 'invalid_authority', 'authority must be solo, host, or guest');
      }
      this.#authority = opts.authority;
    }

    if (opts.mode !== undefined && opts.mode !== 'shared' && opts.mode !== 'standalone') {
      throw configError(TypeError, 'invalid_options', 'mode must be "shared" or "standalone"');
    }
    if (opts.requireRegionPort !== undefined && typeof opts.requireRegionPort !== 'boolean') {
      throw configError(TypeError, 'invalid_options', 'requireRegionPort must be a boolean');
    }
    if (opts.allowStandalone !== undefined && typeof opts.allowStandalone !== 'boolean') {
      throw configError(TypeError, 'invalid_options', 'allowStandalone must be a boolean');
    }
    if (opts.readOnly !== undefined && typeof opts.readOnly !== 'boolean') {
      throw configError(TypeError, 'invalid_options', 'readOnly must be a boolean');
    }

    const hasPortField = Object.prototype.hasOwnProperty.call(opts, 'regionPort');
    const portProvided = hasPortField && opts.regionPort !== undefined;
    const explicitNullPort = hasPortField && opts.regionPort === null;
    const mustHavePort =
      opts.requireRegionPort === true ||
      opts.allowStandalone === false ||
      opts.mode === 'shared';

    if (opts.mode === 'standalone' && portProvided) {
      throw configError(TypeError, 'invalid_options', 'Standalone mode cannot be combined with regionPort');
    }
    if (explicitNullPort || (mustHavePort && !portProvided)) {
      throw configError(
        TypeError,
        'missing_region_port',
        'A valid WarfrontRegionPort is required; refusing silent fallback to private region counters'
      );
    }

    const hasDomain = opts.domainId !== undefined;
    const hasFloor = opts.floorId !== undefined;
    if (hasDomain && (typeof opts.domainId !== 'number' || !Number.isSafeInteger(opts.domainId))) {
      throw configError(TypeError, 'invalid_domain_id', 'domainId must be a safe integer');
    }
    if (hasFloor && (typeof opts.floorId !== 'number' || !Number.isSafeInteger(opts.floorId))) {
      throw configError(TypeError, 'invalid_floor_id', 'floorId must be a safe integer');
    }
    const normalizedDomain = hasDomain ? (opts.domainId === 0 ? 0 : opts.domainId) : null;
    const normalizedFloor = hasFloor ? (opts.floorId === 0 ? 0 : opts.floorId) : null;

    if (portProvided) {
      const portCheck = validateWarfrontRegionPort(opts.regionPort, {
        worldId: this._worldId,
        domainId: normalizedDomain,
        floorId: normalizedFloor,
      });
      if (!portCheck.ok) {
        const Ctor =
          portCheck.reason === 'cross_world_identity' ||
          portCheck.reason === 'region_partition_mismatch'
            ? RangeError
            : TypeError;
        throw configError(Ctor, portCheck.reason, portCheck.message || `Invalid regionPort: ${portCheck.reason}`);
      }
      this.#regionPort = opts.regionPort;
      this.#isSharedMode = true;
      this._domainId = portCheck.domainId;
      this._floorId = portCheck.floorId;
      this.#sourceMode = 'shared';
    } else {
      this._domainId = normalizedDomain !== null ? normalizedDomain : 1;
      this._floorId = normalizedFloor !== null ? normalizedFloor : 0;
      this.#sourceMode = 'standalone';
    }

    if (opts.epoch !== undefined) {
      if (typeof opts.epoch !== 'number' || !Number.isSafeInteger(opts.epoch) || opts.epoch < 0) {
        throw configError(TypeError, 'invalid_epoch', 'epoch must be a non-negative safe integer');
      }
      const cleanEpoch = opts.epoch === 0 ? 0 : opts.epoch;
      this.#explicitEpoch = cleanEpoch;
      this._epoch = cleanEpoch;
    } else {
      this._epoch = this.#regionPort ? 0 : 1;
    }

    if (opts.maxCommandRecords !== undefined) {
      if (
        typeof opts.maxCommandRecords !== 'number' ||
        !Number.isSafeInteger(opts.maxCommandRecords) ||
        opts.maxCommandRecords < 1 ||
        opts.maxCommandRecords > MAX_ALLOWED_COMMAND_RECORDS
      ) {
        throw configError(RangeError, 'invalid_options', 'maxCommandRecords out of range');
      }
      this.#maxCommandRecords = opts.maxCommandRecords;
      this.#effectiveMaxCommandRecords = opts.maxCommandRecords;
    }

    if (opts.maxJournalEntriesPerPassport !== undefined) {
      if (
        typeof opts.maxJournalEntriesPerPassport !== 'number' ||
        !Number.isSafeInteger(opts.maxJournalEntriesPerPassport) ||
        opts.maxJournalEntriesPerPassport < 1 ||
        opts.maxJournalEntriesPerPassport > MAX_ALLOWED_JOURNAL_ENTRIES
      ) {
        throw configError(RangeError, 'invalid_options', 'maxJournalEntriesPerPassport out of range');
      }
      this.#maxJournalEntriesPerPassport = opts.maxJournalEntriesPerPassport;
    }

    this._defaultStageGoal =
      Number.isFinite(opts.stageGoalProgress) && opts.stageGoalProgress > 0
        ? Math.floor(opts.stageGoalProgress)
        : 100;

    if (opts.worldLootAvailability !== undefined && opts.worldLootAvailability !== null) {
      if (typeof opts.worldLootAvailability !== 'object' || Array.isArray(opts.worldLootAvailability)) {
        throw configError(TypeError, 'invalid_loot_availability', 'worldLootAvailability must be an object or null');
      }
      const lootWorldDesc = Object.getOwnPropertyDescriptor(opts.worldLootAvailability, 'worldId');
      if (lootWorldDesc) {
        if (!lootWorldDesc.enumerable || !Object.prototype.hasOwnProperty.call(lootWorldDesc, 'value')) {
          throw configError(TypeError, 'invalid_loot_availability', 'worldLootAvailability.worldId must be a data property');
        }
        if (lootWorldDesc.value !== this._worldId) {
          throw configError(
            RangeError,
            'cross_world_identity',
            'worldLootAvailability.worldId does not match director worldId'
          );
        }
      }
      this._worldLootAvailability = opts.worldLootAvailability;
    } else {
      this._worldLootAvailability = null;
    }

    if (opts.readOnly === true) {
      this.#writeBlocked = true;
      this.#writeBlockedReason = 'warfront_write_blocked';
    }

    /** @type {Map<string, object>} campaignId -> mutable internal campaign record */
    this._campaigns = new Map();
    /** @type {Map<string, { revision: number, stateHash: string }>} regionId -> legacy standalone revision tracker */
    this._regionRevisions = new Map();
    /** @type {Array<object>} Ordered committed RegionDeltaPatch log */
    this._deltaPatchHistory = [];
    /** @type {Map<string, Array<object>>} passportId -> experienced journal records */
    this._journalByPassport = new Map();
    this._opCounter = 0;

    const self = this;
    const catalog = Object.freeze({
      packId: WARFRONT_SETPIECE_PACK_ID,
      campaignKinds: WARFRONT_CAMPAIGN_KINDS,
      evolutionStages: WARFRONT_EVOLUTION_STAGES,
      stageLabelsZh: WARFRONT_STAGE_LABELS_ZH,
      setpieceManifest: C8_WARFRONT_SETPIECE_MANIFEST,
      setpieceById: SETPIECE_BY_ID,
      contributionCatalog: NON_COMBAT_CONTRIBUTION_CATALOG,
      sharedPublicHubIds: SHARED_PUBLIC_HUB_IDS,
      isSharedPublicHubId,
      resolveCanonicalHubId,
      resolveZoneRealmPolicy,
      isRewardAvailableInWorld,
      tradeEligibility: TRADE_ELIGIBILITY,
      getSetpiecesForStage: (stageId, kind) => self.getSetpiecesForStage(stageId, kind),
    });

    this.#txHost = Object.freeze({
      catalog,
      getPort: () => self.#regionPort,
      isBusy: () => self.#busy,
      setBusy: (v) => {
        self.#busy = Boolean(v);
      },
      isNotifying: () => self.#notifying,
      isDisposed: () => self.#disposed,
      getWorldLootAvailability: () => self._worldLootAvailability,
      getConfig: () => ({
        worldId: self._worldId,
        domainId: self._domainId,
        floorId: self._floorId,
        defaultEpoch: self._epoch,
        explicitEpoch: self.#explicitEpoch,
        defaultStageGoal: self._defaultStageGoal,
        authority: self.#authority,
        maxCommandRecords: self.#maxCommandRecords,
        maxJournalEntriesPerPassport: self.#maxJournalEntriesPerPassport,
      }),
      getState: () => ({
        campaigns: self._campaigns,
        regionRevisions: self._regionRevisions,
        deltaPatchHistory: self._deltaPatchHistory,
        journalByPassport: self._journalByPassport,
        journalEvictedByPassport: self.#journalEvictedByPassport,
        opCounter: self._opCounter,
        regionAnchors: self.#regionAnchors,
        commandRecords: self.#commandRecords,
        commandPatchCache: self.#commandPatchCache,
        commandNextSeq: self.#commandNextSeq,
        commandWatermark: self.#commandWatermark,
        evictedCommandCount: self.#evictedCommandCount,
        effectiveMaxCommandRecords: self.#effectiveMaxCommandRecords,
        sourceMode: self.#sourceMode,
        writeBlocked: self.#writeBlocked,
        writeBlockedReason: self.#writeBlockedReason,
        restoreEpoch: self.#restoreEpoch,
        mutationEpoch: self.#mutationEpoch,
        regionGenerations: self.#regionGenerations,
        campaignGenerations: self.#campaignGenerations,
      }),
      commitDraftState: (delta) => self.#commitDraftState(delta),
      swapRestoredState: (next) => self.#swapRestoredState(next),
      applyReconciledAnchors: (anchors, sourceMode, writeBlocked, reason) => {
        self.#regionAnchors = anchors;
        self.#sourceMode = sourceMode;
        self.#writeBlocked = writeBlocked;
        self.#writeBlockedReason = reason;
        self.#mutationEpoch += 1;
      },
      notifySubscribers: (event) => self.#notifySubscribers(event),
    });
  }

  get worldId() {
    return this._worldId;
  }

  get domainId() {
    return this._domainId;
  }

  get floorId() {
    return this._floorId;
  }

  get mode() {
    return this.#isSharedMode ? 'shared' : 'standalone';
  }

  get authority() {
    return this.#authority;
  }

  get disposed() {
    return this.#disposed;
  }

  get writeBlocked() {
    return this.#writeBlocked;
  }

  #commitDraftState(delta) {
    if (delta.nextCampaign !== null) {
      this._campaigns.set(delta.campaignId, delta.nextCampaign);
    }
    if (delta.nextAnchor !== null) {
      this.#regionAnchors.set(delta.regionToken, delta.nextAnchor);
    }
    if (delta.standaloneNext !== null) {
      this._regionRevisions.set(delta.regionId, delta.standaloneNext.nextRevisionState);
      this._opCounter = delta.standaloneNext.nextOpCounter;
    }
    if (delta.committedPatch !== null) {
      this._deltaPatchHistory.push(delta.committedPatch);
    }
    if (delta.journalEntry !== null && delta.passportId !== null) {
      let bucket = this._journalByPassport.get(delta.passportId);
      if (!bucket) {
        bucket = [];
        this._journalByPassport.set(delta.passportId, bucket);
      }
      bucket.push(delta.journalEntry);
      if (bucket.length > this.#maxJournalEntriesPerPassport) {
        bucket.shift();
        this.#journalEvictedByPassport.set(
          delta.passportId,
          (this.#journalEvictedByPassport.get(delta.passportId) || 0) + 1
        );
      }
    }
    if (delta.commandKey !== null && delta.commandRecord !== null) {
      const seq = this.#commandNextSeq;
      this.#commandNextSeq += 1;
      const stored = { seq, ...delta.commandRecord };
      this.#commandRecords.set(delta.commandKey, stored);
      if (delta.committedPatch !== null) {
        this.#commandPatchCache.set(delta.commandKey, delta.committedPatch);
      }
      while (this.#commandRecords.size > this.#effectiveMaxCommandRecords) {
        const oldestKey = this.#commandRecords.keys().next().value;
        const oldest = this.#commandRecords.get(oldestKey);
        this.#commandRecords.delete(oldestKey);
        this.#commandPatchCache.delete(oldestKey);
        if (oldest && oldest.seq > this.#commandWatermark) {
          this.#commandWatermark = oldest.seq;
        }
        this.#evictedCommandCount += 1;
      }
    }
    this.#mutationEpoch += 1;
    this.#regionGenerations.set(
      delta.regionToken,
      (this.#regionGenerations.get(delta.regionToken) || 0) + 1
    );
    this.#campaignGenerations.set(
      delta.campaignId,
      (this.#campaignGenerations.get(delta.campaignId) || 0) + 1
    );
  }

  #swapRestoredState(next) {
    const prior = {
      campaigns: this._campaigns,
      regionAnchors: this.#regionAnchors,
      regionRevisions: this._regionRevisions,
      commandRecords: this.#commandRecords,
      commandPatchCache: this.#commandPatchCache,
      commandNextSeq: this.#commandNextSeq,
      commandWatermark: this.#commandWatermark,
      evictedCommandCount: this.#evictedCommandCount,
      effectiveMaxCommandRecords: this.#effectiveMaxCommandRecords,
      journalByPassport: this._journalByPassport,
      journalEvictedByPassport: this.#journalEvictedByPassport,
      sourceMode: this.#sourceMode,
      writeBlocked: this.#writeBlocked,
      writeBlockedReason: this.#writeBlockedReason,
      opCounter: this._opCounter,
      deltaPatchHistory: this._deltaPatchHistory,
    };
    this._campaigns = next.campaigns;
    this.#regionAnchors = next.regionAnchors;
    this._regionRevisions = next.regionRevisions;
    this.#commandRecords = next.commandRecords;
    this.#commandPatchCache = next.commandPatchCache;
    this.#commandNextSeq = next.commandNextSeq;
    this.#commandWatermark = next.commandWatermark;
    this.#evictedCommandCount = next.evictedCommandCount;
    this.#effectiveMaxCommandRecords = next.effectiveMaxCommandRecords;
    this._journalByPassport = next.journalByPassport;
    this.#journalEvictedByPassport = next.journalEvictedByPassport;
    this.#sourceMode = next.sourceMode;
    this.#writeBlocked = next.writeBlocked;
    this.#writeBlockedReason = next.writeBlockedReason;
    this._opCounter = next.opCounter;
    this._deltaPatchHistory = next.deltaPatchHistory;
    this.#restoreEpoch += 1;
    this.#regionGenerations.clear();
    this.#campaignGenerations.clear();
    return prior;
  }

  #notifySubscribers(event) {
    if (this.#listeners.size === 0) return;
    const snapshot = Array.from(this.#listeners);
    this.#notifying = true;
    try {
      for (let i = 0; i < snapshot.length; i += 1) {
        try {
          snapshot[i](event);
        } catch {
          // Subscriber failures cannot roll back or corrupt committed state.
        }
      }
    } finally {
      this.#notifying = false;
    }
  }

  listAllSetpieceDescriptors() {
    return C8_WARFRONT_SETPIECE_MANIFEST;
  }

  getSetpiecesForStage(stageId, campaignKind = null) {
    return Object.freeze(
      C8_WARFRONT_SETPIECE_MANIFEST.filter((item) => {
        if (!item.activeStages.includes(stageId)) return false;
        if (!campaignKind) return true;
        return item.track === campaignKind || item.track === 'postwar_rebuild';
      })
    );
  }

  /**
   * Lazily loads and verifies `pack_c8_warfront_and_calamity_setpieces` via `PackRegistry` & `PackLoader`
   * without instantiating any Three.js meshes into domain state.
   */
  async verifyAndHydrateSetpiecePack(options = {}) {
    const registry = options.packRegistry || new PackRegistry();
    const loader = options.packLoader || createRuntimePackLoader({ registry });
    const loaded = await loader.loadPack(WARFRONT_SETPIECE_PACK_ID);
    const descriptorEntries = Array.isArray(loaded?.descriptor?.entries)
      ? loaded.descriptor.entries
      : Array.isArray(loaded?.entries)
        ? loaded.entries
        : [];
    const loadedIds = new Set(descriptorEntries.map((e) => e.assetId || e.id));
    const missingAssetIds = C8_WARFRONT_SETPIECE_MANIFEST
      .map((m) => m.assetId)
      .filter((id) => !loadedIds.has(id));

    return Object.freeze({
      ok: missingAssetIds.length === 0,
      packId: WARFRONT_SETPIECE_PACK_ID,
      expectedCount: C8_WARFRONT_SETPIECE_MANIFEST.length,
      verifiedCount: C8_WARFRONT_SETPIECE_MANIFEST.length - missingAssetIds.length,
      missingAssetIds: Object.freeze(missingAssetIds),
    });
  }

  /**
   * Prepares a pure immutable campaign-start draft and stages its single-region
   * operations via the injected `regionPort` (in shared mode) without mutating
   * live state until `commit()` succeeds.
   */
  prepareStartCampaignEvent(params = {}) {
    return prepareWarfrontMutation(this.#txHost, 'start', params);
  }

  /**
   * Starts a new 4-stage outer-world warfront or calamity tide campaign at `omen_warning`.
   * Strictly refuses targeting any of the 5 L0 shared public hubs or `plot_local` personal plots.
   */
  startCampaignEvent(params = {}) {
    const prepared = this.prepareStartCampaignEvent(params);
    if (!prepared.ok) return prepared;
    return prepared.commit();
  }

  /**
   * Prepares a pure immutable stage-advance draft without mutating live state
   * until `commit()` succeeds.
   */
  prepareAdvanceCampaignStage(params = {}) {
    return prepareWarfrontMutation(this.#txHost, 'advance', params);
  }

  /**
   * Advances a campaign to the next stage in:
   * `omen_warning -> frontline_advance -> relief_pacification -> postwar_rebuild -> completed_peaceful`
   * emitting `plot.object.removed`, `plot.object.placed`, `settlement.prosperity.changed`, and
   * boolean `{ value: boolean }` `world.flag.set` operations inside one atomic `RegionDeltaPatch`.
   */
  advanceCampaignStage(params = {}) {
    const prepared = this.prepareAdvanceCampaignStage(params);
    if (!prepared.ok) return prepared;
    return prepared.commit();
  }

  /**
   * Evaluates encounter / raid dispatch for a specific player against an active campaign.
   * Guarantees `enemyRaidCount === 0` and `forcedCombatPull === false` for all L0 hubs,
   * `plot_local` estates, slow-life players, and anyone with `optInCombatFrontline !== true`.
   */
  evaluatePlayerEncounterDispatch(campaignId, playerContext = {}) {
    const protection = evaluatePlayerWarfrontProtection(playerContext);
    const campaign = this._campaigns.get(String(campaignId || '').trim()) || null;

    if (protection.isProtected || !campaign) {
      return Object.freeze({
        campaignId: campaign ? campaign.campaignId : null,
        stage: campaign ? campaign.stage : null,
        isProtected: true,
        enemyRaidCount: 0,
        forcedCombatPull: false,
        optionalFrontlineEncounterCount: 0,
        peacefulReliefHooksAvailable: campaign
          ? Object.freeze(
              campaign.activeSetpieceIds
                .map((id) => SETPIECE_BY_ID.get(id))
                .filter(Boolean)
                .map((s) => ({ assetId: s.assetId, nameZh: s.nameZh, nonCombatHook: s.nonCombatHook }))
            )
          : Object.freeze([]),
        protectionReasons: protection.protectionReasons,
      });
    }

    const sameRegion =
      isNonEmptyString(playerContext.regionId) &&
      playerContext.regionId.trim() === campaign.regionId;
    const optionalFrontlineEncounterCount =
      sameRegion && campaign.stage === 'frontline_advance' ? 1 : 0;

    return Object.freeze({
      campaignId: campaign.campaignId,
      stage: campaign.stage,
      isProtected: false,
      enemyRaidCount: 0, // Never involuntary raids; combat is strictly player-initiated at frontline nodes
      forcedCombatPull: false,
      optionalFrontlineEncounterCount,
      peacefulReliefHooksAvailable: Object.freeze(
        campaign.activeSetpieceIds
          .map((id) => SETPIECE_BY_ID.get(id))
          .filter(Boolean)
          .map((s) => ({ assetId: s.assetId, nameZh: s.nameZh, nonCombatHook: s.nonCombatHook }))
      ),
      protectionReasons: protection.protectionReasons,
    });
  }

  /**
   * Prepares a pure immutable zero-combat relief or rebuild contribution draft
   * (combining contribution and any goal-triggered stage advance into a single
   * atomic batch) without mutating live state until `commit()` succeeds.
   */
  prepareContributeReliefOrRebuild(params = {}) {
    return prepareWarfrontMutation(this.#txHost, 'contribute', params);
  }

  /**
   * Zero-combat civilian participation loop: players deliver hot porridge, herbal bandages,
   * warm cloaks, lamp oil, or seasoned timber & cut masonry to C8 setpieces to advance world
   * recovery, produce non-combat reward requests (never directly granted here), and record a
   * checklist-free personal travel journal entry.
   */
  contributeReliefOrRebuild(params = {}) {
    const prepared = this.prepareContributeReliefOrRebuild(params);
    if (!prepared.ok) return prepared;
    return prepared.commit();
  }

  /**
   * Builds a strictly checklist-free personal travel journal view for a player's
   * experienced relief, rebuild, and witnessed world change milestones.
   */
  getPersonalTravelJournalView(passportId, options = {}) {
    const rawEntries = this._journalByPassport.get(String(passportId || '').trim()) || [];
    const view = buildPersonalTravelJournalView(rawEntries, options);
    const leakCheck = assertNoChecklistLeak(view);
    if (!leakCheck.ok) {
      throw new Error(`Checklist leak detected in warfront journal view: ${leakCheck.violations.join('; ')}`);
    }
    return view;
  }

  getCampaignSnapshot(campaignId) {
    const c = this._campaigns.get(String(campaignId || '').trim());
    if (!c) return null;
    return deepFreeze({
      campaignId: c.campaignId,
      worldId: c.worldId,
      regionId: c.regionId,
      regionNameZh: c.regionNameZh,
      campaignKind: c.campaignKind,
      titleZh: c.titleZh,
      stage: c.stage,
      stageLabelZh: WARFRONT_STAGE_LABELS_ZH[c.stage],
      stageProgress: c.stageProgress,
      stageGoalProgress: c.stageGoalProgress,
      startedAtGameDay: c.startedAtGameDay,
      updatedAtGameDay: c.updatedAtGameDay,
      activeSetpieceIds: [...c.activeSetpieceIds],
      everPlacedSetpieceIds: [...c.everPlacedSetpieceIds],
      contributionCount:
        typeof c.contributionCount === 'number' ? c.contributionCount : c.contributions.length,
      stageHistory: [...c.stageHistory],
    });
  }

  listCampaignSnapshots() {
    const ids = Array.from(this._campaigns.keys()).sort((a, b) => (a < b ? -1 : a > b ? 1 : 0));
    return Object.freeze(ids.map((id) => this.getCampaignSnapshot(id)));
  }

  getRegionAnchor(regionId) {
    if (!isNonEmptyString(regionId)) return null;
    const token = `${this._worldId}|d:${this._domainId}|f:${this._floorId}|r:${regionId.trim()}`;
    const anchor = this.#regionAnchors.get(token);
    if (!anchor) return null;
    return Object.freeze({ ...anchor });
  }

  getRestoreStatus() {
    return reconcileWarfrontAnchors(this.#txHost, { readOnly: true });
  }

  reconcileRegionAnchors(options) {
    return reconcileWarfrontAnchors(this.#txHost, options);
  }

  /**
   * Captures a minimal, sparse, strictly JSON-serializable, deep-frozen snapshot
   * for `WarfrontSlice` (`WP-22AI`). Returns `null` when there is zero delta.
   */
  capture() {
    if (this.#disposed) {
      throw configError(Error, 'disposed', 'WarfrontAndCalamityDirector has been disposed');
    }
    if (this.#busy) {
      throw configError(Error, 'reentrant_warfront_operation', 'Re-entrant warfront capture is rejected');
    }
    return captureWarfrontState(this.#txHost.getConfig(), this.#txHost.getState());
  }

  /**
   * Validates and stages a reversible restore for `SessionSnapshots` (`WP-22AI`).
   * Returns frozen `{ ok: true, apply, rollback, abort, status }` or `{ ok: false, code, reason }`.
   */
  prepareRestore(snapshot, options) {
    return prepareWarfrontStateRestore(this.#txHost, snapshot, options);
  }

  /**
   * Subscribes a synchronous listener invoked after committed state swaps.
   * Returns a synchronous idempotent unsubscribe function.
   */
  subscribe(listener) {
    if (this.#disposed) {
      throw configError(Error, 'disposed', 'WarfrontAndCalamityDirector has been disposed');
    }
    if (typeof listener !== 'function' || listener.constructor !== Function) {
      throw configError(TypeError, 'async_callback_unsupported', 'subscribe requires a synchronous listener');
    }
    this.#listeners.add(listener);
    const listeners = this.#listeners;
    return function unsubscribe() {
      listeners.delete(listener);
    };
  }

  /**
   * Releases local subscribers and borrowed references without mutating the borrowed port/store.
   */
  dispose() {
    if (this.#disposed) return;
    this.#disposed = true;
    this.#listeners.clear();
    this.#regionPort = null;
  }

  listRegionDeltaPatches(regionId = null) {
    if (!isNonEmptyString(regionId)) {
      return Object.freeze([...this._deltaPatchHistory]);
    }
    const key = regionId.trim();
    return Object.freeze(this._deltaPatchHistory.filter((p) => p.regionId === key));
  }
}

export default WarfrontAndCalamityDirector;
