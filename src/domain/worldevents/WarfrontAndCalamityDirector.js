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

import {
  assertValidIdentityId,
  computeDeterministicHash128,
  computeRewardClaimKey,
  createEncounterId,
} from '../../core/IdentityIds.js';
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

function assertPureLogicalSetpieceState(obj) {
  if (!obj || typeof obj !== 'object') return;
  if (obj.isObject3D || obj.isMesh || obj.geometry || obj.material || obj.mesh) {
    throw new Error('Three.js scene objects must never be stored in WarfrontAndCalamityDirector domain state');
  }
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
  /**
   * @param {object} options
   * @param {string} options.worldId Canonical `world_*` identity
   * @param {number} [options.domainId=1]
   * @param {number} [options.floorId=0]
   * @param {number} [options.epoch=1]
   * @param {number} [options.stageGoalProgress=100]
   * @param {object} [options.worldLootAvailability=null]
   */
  constructor(options = {}) {
    if (!isPlainObject(options)) {
      throw new TypeError('WarfrontAndCalamityDirector requires an options object');
    }
    this._worldId = assertValidIdentityId(options.worldId, 'world', 'worldId');
    this._domainId = Number.isInteger(options.domainId) ? options.domainId : 1;
    this._floorId = Number.isInteger(options.floorId) ? options.floorId : 0;
    this._epoch = Number.isInteger(options.epoch) && options.epoch >= 1 ? options.epoch : 1;
    this._defaultStageGoal =
      Number.isFinite(options.stageGoalProgress) && options.stageGoalProgress > 0
        ? Math.floor(options.stageGoalProgress)
        : 100;
    this._worldLootAvailability = options.worldLootAvailability || null;

    /** @type {Map<string, object>} campaignId -> mutable internal campaign record */
    this._campaigns = new Map();
    /** @type {Map<string, { revision: number, stateHash: string }>} regionId -> revision tracker */
    this._regionRevisions = new Map();
    /** @type {Array<object>} Ordered RegionDeltaPatch log */
    this._deltaPatchHistory = [];
    /** @type {Map<string, Array<object>>} passportId -> experienced journal records */
    this._journalByPassport = new Map();
    this._opCounter = 0;
  }

  get worldId() {
    return this._worldId;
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

  _ensureRegionRevisionState(regionId) {
    if (!this._regionRevisions.has(regionId)) {
      const initialHash = computeDeterministicHash128(
        `cinder:region_base:v1:${this._worldId}:${this._domainId}:${this._floorId}:${regionId}:rev0`
      );
      this._regionRevisions.set(regionId, {
        revision: 0,
        stateHash: initialHash,
      });
    }
    return this._regionRevisions.get(regionId);
  }

  _emitRegionDeltaPatch({ regionId, gameSeconds = 0, actorId = null, passportId = null, operationsSpec = [] }) {
    const revState = this._ensureRegionRevisionState(regionId);
    const fromRevision = revState.revision;
    const baseHash = revState.stateHash;

    let runningRevision = fromRevision;
    const operations = operationsSpec.map((spec) => {
      runningRevision += 1;
      this._opCounter += 1;
      return Object.freeze({
        opId: `op_wf_${this._opCounter}_${runningRevision}`,
        kind: spec.kind,
        entityId: spec.entityId,
        actorId: actorId || null,
        passportId: passportId || null,
        revision: runningRevision,
        gameSeconds: Math.max(0, Number(gameSeconds) || 0),
        payload: deepFreeze({ ...(spec.payload || {}) }),
        redactedForNonParticipants: false,
      });
    });

    const opDigestInput = operations
      .map((op) => `${op.revision}:${op.kind}:${op.entityId}:${JSON.stringify(op.payload)}`)
      .join('|');
    const resultHash = computeDeterministicHash128(
      `cinder:region_delta:v1:${baseHash}:${fromRevision}->${runningRevision}:${opDigestInput}`
    );

    revState.revision = runningRevision;
    revState.stateHash = resultHash;

    const patch = Object.freeze({
      worldId: this._worldId,
      domainId: this._domainId,
      floorId: this._floorId,
      regionId,
      epoch: this._epoch,
      baseHash,
      fromRevision,
      toRevision: runningRevision,
      operations: Object.freeze(operations),
      resultHash,
    });
    this._deltaPatchHistory.push(patch);
    return patch;
  }

  /**
   * Starts a new 4-stage outer-world warfront or calamity tide campaign at `omen_warning`.
   * Strictly refuses targeting any of the 5 L0 shared public hubs or `plot_local` personal plots.
   */
  startCampaignEvent(params = {}) {
    const regionId = isNonEmptyString(params.regionId) ? params.regionId.trim() : '';
    if (!regionId) {
      return Object.freeze({ ok: false, code: 'MISSING_REGION_ID', message: 'regionId is required' });
    }
    if (
      isSharedPublicHubId(regionId) ||
      params.zoneScope === 'plot_local' ||
      params.isInsidePersonalPlot === true ||
      SHARED_PUBLIC_HUB_IDS.includes(regionId)
    ) {
      return Object.freeze({
        ok: false,
        code: 'SANCTUARY_REGION_PROTECTED',
        message: 'L0 shared public hubs and plot_local personal estates are strictly exempt from warfront or calamity raids',
      });
    }

    const campaignKind = WARFRONT_CAMPAIGN_KINDS.includes(params.campaignKind)
      ? params.campaignKind
      : 'calamity_tide';
    const gameDay = Math.max(1, Math.floor(Number(params.gameDay) || 1));
    const gameSeconds = Math.max(0, Number(params.gameSeconds) || gameDay * 86400);
    const regionNameZh = isNonEmptyString(params.regionNameZh) ? params.regionNameZh.trim() : '外域边境';
    const titleZh = isNonEmptyString(params.titleZh)
      ? params.titleZh.trim()
      : campaignKind === 'realm_war'
        ? '边关烽燧战线'
        : '紫晶裂隙灾潮';

    const campaignId =
      isNonEmptyString(params.campaignId)
        ? params.campaignId.trim()
        : createEncounterId({
            deterministicSeed: `warfront:${this._worldId}:${regionId}:${campaignKind}:day${gameDay}`,
          });

    const initialStage = 'omen_warning';
    const stageSetpieces = this.getSetpiecesForStage(initialStage, campaignKind);
    const activeSetpieceIds = stageSetpieces.map((s) => s.assetId);

    const ops = [
      {
        kind: 'world.flag.set',
        entityId: `flag_warfront_${campaignId}_stage`,
        payload: {
          campaignId,
          campaignKind,
          stage: initialStage,
          stageLabelZh: WARFRONT_STAGE_LABELS_ZH[initialStage],
        },
      },
      ...stageSetpieces.map((sp) => ({
        kind: 'plot.object.placed',
        entityId: `${campaignId}_${sp.assetId}`,
        payload: {
          packId: WARFRONT_SETPIECE_PACK_ID,
          assetId: sp.assetId,
          nameZh: sp.nameZh,
          stage: initialStage,
          nonCombatHook: sp.nonCombatHook,
        },
      })),
    ];

    const deltaPatch = this._emitRegionDeltaPatch({
      regionId,
      gameSeconds,
      operationsSpec: ops,
    });

    const campaign = {
      campaignId,
      worldId: this._worldId,
      regionId,
      regionNameZh,
      campaignKind,
      titleZh,
      stage: initialStage,
      stageIndex: 0,
      stageProgress: 0,
      stageGoalProgress:
        Number.isFinite(params.stageGoalProgress) && params.stageGoalProgress > 0
          ? Math.floor(params.stageGoalProgress)
          : this._defaultStageGoal,
      startedAtGameDay: gameDay,
      updatedAtGameDay: gameDay,
      activeSetpieceIds,
      everPlacedSetpieceIds: [...activeSetpieceIds],
      contributions: [],
      stageHistory: [initialStage],
    };
    assertPureLogicalSetpieceState(campaign);
    this._campaigns.set(campaignId, campaign);

    return Object.freeze({
      ok: true,
      campaign: this.getCampaignSnapshot(campaignId),
      deltaPatch,
    });
  }

  /**
   * Advances a campaign to the next stage in:
   * `omen_warning -> frontline_advance -> relief_pacification -> postwar_rebuild -> completed_peaceful`
   * emitting `plot.object.removed`, `plot.object.placed`, `settlement.prosperity.changed`, and `world.flag.set`
   * operations inside a verifiable `RegionDeltaPatch`.
   */
  advanceCampaignStage(params = {}) {
    const campaign = this._campaigns.get(String(params.campaignId || '').trim());
    if (!campaign) {
      return Object.freeze({ ok: false, code: 'UNKNOWN_CAMPAIGN', message: 'Campaign not found' });
    }
    if (campaign.stage === 'completed_peaceful') {
      return Object.freeze({
        ok: true,
        alreadyCompleted: true,
        campaign: this.getCampaignSnapshot(campaign.campaignId),
        deltaPatch: null,
      });
    }

    const gameDay = Math.max(campaign.updatedAtGameDay, Math.floor(Number(params.gameDay) || campaign.updatedAtGameDay));
    const gameSeconds = Math.max(0, Number(params.gameSeconds) || gameDay * 86400);
    const previousStage = campaign.stage;
    const nextIndex = campaign.stageIndex + 1;
    const nextStage =
      nextIndex < WARFRONT_EVOLUTION_STAGES.length
        ? WARFRONT_EVOLUTION_STAGES[nextIndex]
        : 'completed_peaceful';

    const prevSet = new Set(campaign.activeSetpieceIds);
    const nextSetpieces =
      nextStage === 'completed_peaceful'
        ? C8_WARFRONT_SETPIECE_MANIFEST.filter(
            (s) =>
              s.assetId === 'c8_war_fallen_heroes_memorial' ||
              s.assetId === 'c8_war_homecoming_waypost'
          )
        : this.getSetpiecesForStage(nextStage, campaign.campaignKind);
    const nextIds = nextSetpieces.map((s) => s.assetId);
    const nextSet = new Set(nextIds);

    const removedIds = campaign.activeSetpieceIds.filter((id) => !nextSet.has(id));
    const addedSetpieces = nextSetpieces.filter((s) => !prevSet.has(s.assetId));

    const ops = [
      ...removedIds.map((assetId) => ({
        kind: 'plot.object.removed',
        entityId: `${campaign.campaignId}_${assetId}`,
        payload: {
          packId: WARFRONT_SETPIECE_PACK_ID,
          assetId,
          removedFromStage: previousStage,
        },
      })),
      ...addedSetpieces.map((sp) => ({
        kind: 'plot.object.placed',
        entityId: `${campaign.campaignId}_${sp.assetId}`,
        payload: {
          packId: WARFRONT_SETPIECE_PACK_ID,
          assetId: sp.assetId,
          nameZh: sp.nameZh,
          stage: nextStage,
          nonCombatHook: sp.nonCombatHook,
        },
      })),
      {
        kind: 'world.flag.set',
        entityId: `flag_warfront_${campaign.campaignId}_stage`,
        payload: {
          campaignId: campaign.campaignId,
          previousStage,
          stage: nextStage,
          stageLabelZh: WARFRONT_STAGE_LABELS_ZH[nextStage],
        },
      },
    ];

    if (nextStage === 'relief_pacification' || nextStage === 'postwar_rebuild' || nextStage === 'completed_peaceful') {
      ops.push({
        kind: 'settlement.prosperity.changed',
        entityId: `settlement_${campaign.regionId}`,
        payload: {
          campaignId: campaign.campaignId,
          stage: nextStage,
          prosperityState:
            nextStage === 'completed_peaceful'
              ? 'flourishing'
              : nextStage === 'postwar_rebuild'
                ? 'rebuilding'
                : 'stabilizing',
        },
      });
    }

    const deltaPatch = this._emitRegionDeltaPatch({
      regionId: campaign.regionId,
      gameSeconds,
      actorId: params.actorId || null,
      passportId: params.passportId || null,
      operationsSpec: ops,
    });

    campaign.stage = nextStage;
    campaign.stageIndex = nextIndex;
    campaign.stageProgress = 0;
    campaign.updatedAtGameDay = gameDay;
    campaign.activeSetpieceIds = nextIds;
    for (const id of nextIds) {
      if (!campaign.everPlacedSetpieceIds.includes(id)) {
        campaign.everPlacedSetpieceIds.push(id);
      }
    }
    campaign.stageHistory.push(nextStage);

    return Object.freeze({
      ok: true,
      previousStage,
      currentStage: nextStage,
      campaign: this.getCampaignSnapshot(campaign.campaignId),
      deltaPatch,
    });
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
   * Zero-combat civilian participation loop: players deliver hot porridge, herbal bandages,
   * warm cloaks, lamp oil, or seasoned timber & cut masonry to C8 setpieces (`施粥大锅棚`,
   * `难民救济棚`, `战后脚手架`, `野战包扎棚`, `募捐物资站`) to advance world recovery,
   * earn non-combat reward requests, and record a checklist-free personal travel journal entry.
   */
  contributeReliefOrRebuild(params = {}) {
    const campaign = this._campaigns.get(String(params.campaignId || '').trim());
    if (!campaign) {
      return Object.freeze({ ok: false, code: 'UNKNOWN_CAMPAIGN', message: 'Campaign not found' });
    }
    const passportId = assertValidIdentityId(params.passportId, 'passport', 'passportId');
    const actorId = isNonEmptyString(params.actorId) ? params.actorId.trim() : null;
    const supplySpec =
      NON_COMBAT_CONTRIBUTION_CATALOG[params.supplyKind] ||
      NON_COMBAT_CONTRIBUTION_CATALOG.hot_porridge;
    const quantity = Math.max(1, Math.min(10, Math.floor(Number(params.quantity) || 1)));
    const gameDay = Math.max(campaign.updatedAtGameDay, Math.floor(Number(params.gameDay) || campaign.updatedAtGameDay));
    const gameSeconds = Math.max(0, Number(params.gameSeconds) || gameDay * 86400);

    const requestedSetpieceId = isNonEmptyString(params.targetSetpieceId)
      ? params.targetSetpieceId.trim()
      : supplySpec.preferredSetpieceIds[0];
    const targetSetpiece =
      SETPIECE_BY_ID.get(requestedSetpieceId) ||
      SETPIECE_BY_ID.get(supplySpec.preferredSetpieceIds[0]);

    const gainedProgress = supplySpec.progressPoints * quantity;
    campaign.stageProgress += gainedProgress;
    campaign.updatedAtGameDay = gameDay;

    if (!campaign.activeSetpieceIds.includes(targetSetpiece.assetId)) {
      campaign.activeSetpieceIds.push(targetSetpiece.assetId);
    }
    if (!campaign.everPlacedSetpieceIds.includes(targetSetpiece.assetId)) {
      campaign.everPlacedSetpieceIds.push(targetSetpiece.assetId);
    }

    const contributionIndex = campaign.contributions.length + 1;
    const contributionRecord = Object.freeze({
      contributionId: `contrib_${campaign.campaignId}_${contributionIndex}`,
      passportId,
      supplyKind: supplySpec.supplyKind,
      quantity,
      targetSetpieceId: targetSetpiece.assetId,
      targetSetpieceNameZh: targetSetpiece.nameZh,
      gainedProgress,
      zeroCombatRoute: true,
      gameDay,
    });
    campaign.contributions.push(contributionRecord);

    const ops = [
      {
        kind: 'merchant.stock.changed',
        entityId: `${campaign.campaignId}_${targetSetpiece.assetId}`,
        payload: {
          packId: WARFRONT_SETPIECE_PACK_ID,
          targetSetpieceId: targetSetpiece.assetId,
          supplyKind: supplySpec.supplyKind,
          quantity,
          stageProgress: campaign.stageProgress,
          zeroCombatContribution: true,
        },
      },
      {
        kind: 'quest.branch.resolved',
        entityId: `relief_${campaign.campaignId}_${supplySpec.supplyKind}`,
        payload: {
          branchId: `zero_combat_${supplySpec.supplyKind}`,
          targetSetpieceNameZh: targetSetpiece.nameZh,
        },
      },
    ];

    const contributionPatch = this._emitRegionDeltaPatch({
      regionId: campaign.regionId,
      gameSeconds,
      actorId,
      passportId,
      operationsSpec: ops,
    });

    const patches = [contributionPatch];
    let stageAdvanced = false;
    let stageAfter = campaign.stage;

    if (
      params.autoAdvanceOnGoal !== false &&
      campaign.stage !== 'completed_peaceful' &&
      campaign.stageProgress >= campaign.stageGoalProgress
    ) {
      const adv = this.advanceCampaignStage({
        campaignId: campaign.campaignId,
        gameDay,
        gameSeconds: gameSeconds + 1,
        actorId,
        passportId,
      });
      if (adv.ok && adv.deltaPatch) {
        patches.push(adv.deltaPatch);
        stageAdvanced = true;
        stageAfter = adv.currentStage;
      }
    }

    const rewardAvailable =
      !this._worldLootAvailability ||
      isRewardAvailableInWorld(this._worldLootAvailability, supplySpec.rewardDefinitionId);
    const effectiveRewardId = rewardAvailable
      ? supplySpec.rewardDefinitionId
      : 'rew_skl_t1_river_channel_masonry';

    const claimKey = computeRewardClaimKey({
      worldId: this._worldId,
      opportunityId: campaign.campaignId,
      stageId: `relief_${stageAfter}_${supplySpec.supplyKind}`,
      rewardSlotId: 'slot_relief_honor',
      beneficiaryId: passportId,
      scope: 'per_player',
    });

    const rewardRequest = Object.freeze({
      claimKey,
      worldId: this._worldId,
      opportunityId: campaign.campaignId,
      recipientPassportId: passportId,
      rewardDefinitionId: effectiveRewardId,
      category: supplySpec.rewardCategory,
      tradeEligibility: TRADE_ELIGIBILITY.TRADEABLE_FUTURE,
      zeroCombatEligible: true,
      targetSetpieceId: targetSetpiece.assetId,
    });

    const journalEntry = Object.freeze({
      entryId: `jrn_wf_${campaign.campaignId}_${contributionIndex}`,
      category: 'world_changes_witnessed',
      experienced: true,
      titleZh: `${targetSetpiece.nameZh}善举`,
      noteZh: supplySpec.journalNoteZh,
      regionNameZh: campaign.regionNameZh,
      recordedAtGameDay: gameDay,
      outcomeLabelZh: WARFRONT_STAGE_LABELS_ZH[stageAfter],
    });
    if (!this._journalByPassport.has(passportId)) {
      this._journalByPassport.set(passportId, []);
    }
    this._journalByPassport.get(passportId).push(journalEntry);

    return Object.freeze({
      ok: true,
      zeroCombatRoute: true,
      forcedCombatPull: false,
      enemyRaidCount: 0,
      contribution: contributionRecord,
      stageAdvanced,
      currentStage: stageAfter,
      deltaPatches: Object.freeze(patches),
      rewardRequests: Object.freeze([rewardRequest]),
      journalEntry,
      campaign: this.getCampaignSnapshot(campaign.campaignId),
    });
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
      contributionCount: c.contributions.length,
      stageHistory: [...c.stageHistory],
    });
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
