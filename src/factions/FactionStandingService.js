/**
 * @file src/factions/FactionStandingService.js
 * Unified authoritative Faction & Polity Standing Ledger converging the Four Polities,
 * Five Core Factions, Sword-Coast regional factions, and 15-Power diplomatic relations
 * (contractVersion = 1).
 *
 * Architectural guarantees:
 * - Converges the 4 Polities (kingdom_morningstar, commonwealth_copperanvil,
 *   concord_emerald_bough, marches_ironthorn) and 5 Core Factions (wayfarer_guild,
 *   sunken_bell_abbey, border_wardens, silver_dawn_inquisition, cinder_crown_cabal)
 *   plus extended regional/subterranean factions and alias resolution.
 * - Strictly idempotent by commandId (direct API & CommandBus): re-submitting the
 *   same commandId 100 times mutates standings ONCE and returns idempotentReplay = true.
 * - Deterministic ally/rival spillover (+0.25x allies, -0.35x rivals, +0.40x parent polity)
 *   clamped to [-100, +100].
 * - Monotonic price discount tiers upholding sellMultiplier <= 0.75 * buyMultiplier
 *   anti-arbitrage invariant, plus hostile/allied threshold crossing DomainEvents.
 * - Zero numeric standing/affinity leakage in player-facing UI payloads.
 * - Lossless serialize() / restore() roundtrip preserving standings, treaties, and receipts.
 *
 * Hygiene: ZERO Unicode emojis, ZERO spaced middle dots (U+00B7).
 */

import {
  CONTRACT_VERSION,
  validateCommandResult,
  validateDomainEvent,
  validateTextHygiene,
} from '../contracts/validators.js';
import {
  DIPLOMATIC_SPILLOVER_RATES,
  FACTION_RANK_TIERS,
  FIFTEEN_POWER_DIPLOMACY_CATALOG,
  FOUR_POLITY_CULTURAL_PALETTES,
  QUALITATIVE_RAPPORT_TIERS_4,
  SWORD_COAST_FACTIONS,
  assertZeroHiddenStandingLeakInUiPayload,
} from './FactionTerritoriesAndDiplomacy.js';

export const CANONICAL_FOUR_POLITY_IDS = Object.freeze([
  'kingdom_morningstar',
  'commonwealth_copperanvil',
  'concord_emerald_bough',
  'marches_ironthorn',
]);

export const CANONICAL_FIVE_CORE_FACTION_IDS = Object.freeze([
  'wayfarer_guild',
  'sunken_bell_abbey',
  'border_wardens',
  'silver_dawn_inquisition',
  'cinder_crown_cabal',
]);

export const STANDING_PRICE_DISCOUNT_TIERS = Object.freeze([
  Object.freeze({
    tierId: 'hostile_embargo',
    relationBand: 'hostile',
    titleZh: '敌视戒严',
    etiquetteLabelZh: '城防盘查与柜台禁售',
    discountSummaryZh: '商号拒售或溢价戒备',
    minScore: -100,
    maxScore: -36,
    buyMultiplier: 1.42,
    sellMultiplier: 0.26,
    refusesStandardTrade: true,
    unlocksFactionVault: false,
  }),
  Object.freeze({
    tierId: 'wary_stranger',
    relationBand: 'wary',
    titleZh: '冷淡疏离',
    etiquetteLabelZh: '公事公办且多留心眼',
    discountSummaryZh: '行市溢价无优待',
    minScore: -35,
    maxScore: -6,
    buyMultiplier: 1.24,
    sellMultiplier: 0.36,
    refusesStandardTrade: false,
    unlocksFactionVault: false,
  }),
  Object.freeze({
    tierId: 'neutral_wayfarer',
    relationBand: 'neutral',
    titleZh: '中立行客',
    etiquetteLabelZh: '按城邦常例明码交割',
    discountSummaryZh: '标准牌价通商',
    minScore: -5,
    maxScore: 24,
    buyMultiplier: 1.12,
    sellMultiplier: 0.44,
    refusesStandardTrade: false,
    unlocksFactionVault: false,
  }),
  Object.freeze({
    tierId: 'cordial_factor',
    relationBand: 'friendly',
    titleZh: '友善通商',
    etiquetteLabelZh: '街坊熟识寒暄礼遇',
    discountSummaryZh: '熟客九八折优待与内柜开锁',
    minScore: 25,
    maxScore: 54,
    buyMultiplier: 0.98,
    sellMultiplier: 0.52,
    refusesStandardTrade: false,
    unlocksFactionVault: true,
  }),
  Object.freeze({
    tierId: 'honored_ally',
    relationBand: 'allied',
    titleZh: '崇敬盟友',
    etiquetteLabelZh: '城门抚胸致敬贵宾席',
    discountSummaryZh: '盟友八八折与通行铁券',
    minScore: 55,
    maxScore: 79,
    buyMultiplier: 0.88,
    sellMultiplier: 0.58,
    refusesStandardTrade: false,
    unlocksFactionVault: true,
  }),
  Object.freeze({
    tierId: 'sworn_covenant',
    relationBand: 'sworn',
    titleZh: '生死契盟',
    etiquetteLabelZh: '休戚与共柱石盟友',
    discountSummaryZh: '最高契盟七八折与终局援军',
    minScore: 80,
    maxScore: 100,
    buyMultiplier: 0.78,
    sellMultiplier: 0.58,
    refusesStandardTrade: false,
    unlocksFactionVault: true,
  }),
]);

export const FACTION_AND_POLITY_ALIASES = Object.freeze({
  morningstar: 'kingdom_morningstar',
  crownlands_morningstar: 'kingdom_morningstar',
  copperanvil_commonwealth: 'commonwealth_copperanvil',
  emerald_bough: 'concord_emerald_bough',
  ironthorn_marches: 'marches_ironthorn',
  silverwatch_order: 'silver_dawn_inquisition',
  myconid_spore_circle: 'myconid_spore_choir',
  myconid_spore_grove_commune: 'myconid_spore_choir',
  blackwake_freebooters: 'blackwake_syndicate',
  enclave_greyharbor_freeport: 'kingdom_greyharbor_south',
  enclave_dune_caravan: 'neutral_steppe_nomad_khanate',
  enclave_frostspine_hunters: 'kingdom_frostspine_north',
  enclave_starfall_observatory: 'starfall_arcanists',
  enclave_ashen_alchemists: 'neutral_clockwork_relic_expedition',
});

const POLITY_DEFINITIONS = Object.freeze({
  kingdom_morningstar: Object.freeze({
    id: 'kingdom_morningstar',
    kind: 'polity',
    nameZh: FOUR_POLITY_CULTURAL_PALETTES.kingdom_morningstar?.polityNameZh || '晨星王冠领',
    linkedFactionIds: Object.freeze(['wayfarer_guild', 'sunken_bell_abbey', 'starfall_arcanists']),
    linkedMacroPowerId: 'kingdom_crowncrag_east',
    allies: Object.freeze(['commonwealth_copperanvil']),
    rivals: Object.freeze(['cinder_crown_cabal']),
    defaultStanding: 10,
  }),
  commonwealth_copperanvil: Object.freeze({
    id: 'commonwealth_copperanvil',
    kind: 'polity',
    nameZh: FOUR_POLITY_CULTURAL_PALETTES.commonwealth_copperanvil?.polityNameZh || '铜砧矮人山岳联邦',
    linkedFactionIds: Object.freeze(['copperanvil_dwarves', 'border_wardens']),
    linkedMacroPowerId: 'kingdom_copperanvil_west',
    allies: Object.freeze(['kingdom_morningstar', 'marches_ironthorn']),
    rivals: Object.freeze(['blackwake_syndicate', 'cinder_crown_cabal']),
    defaultStanding: 12,
  }),
  concord_emerald_bough: Object.freeze({
    id: 'concord_emerald_bough',
    kind: 'polity',
    nameZh: FOUR_POLITY_CULTURAL_PALETTES.concord_emerald_bough?.polityNameZh || '翠环精灵林间古盟',
    linkedFactionIds: Object.freeze(['emerald_circle_druids', 'myconid_spore_choir']),
    linkedMacroPowerId: 'neutral_druidic_grove_circle',
    allies: Object.freeze(['sunken_bell_abbey']),
    rivals: Object.freeze(['cinder_crown_cabal']),
    defaultStanding: 10,
  }),
  marches_ironthorn: Object.freeze({
    id: 'marches_ironthorn',
    kind: 'polity',
    nameZh: '铁棘北境边疆军镇',
    linkedFactionIds: Object.freeze(['border_wardens', 'silver_dawn_inquisition']),
    linkedMacroPowerId: 'kingdom_frostspine_north',
    allies: Object.freeze(['commonwealth_copperanvil']),
    rivals: Object.freeze(['faction_redfang_orc_legion', 'faction_frostbone_troll_clan', 'cinder_crown_cabal']),
    defaultStanding: 8,
  }),
});

function isPlainObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function isNonEmptyString(value) {
  return typeof value === 'string' && value.trim().length > 0;
}

function sanitizeText(raw, fallback = '声望变动') {
  if (typeof raw !== 'string') return fallback;
  const cleaned = raw
    .replace(/\s\u00b7|\u00b7\s/g, ' - ')
    .replace(/(?:\p{Extended_Pictographic}|[\u{1F1E6}-\u{1F1FF}]|\uFE0F|\u20E3)/gu, '')
    .trim();
  return cleaned || fallback;
}

function clampStanding(score) {
  const n = Number(score);
  if (!Number.isFinite(n)) return 0;
  const clamped = Math.max(
    DIPLOMATIC_SPILLOVER_RATES.MIN_STANDING,
    Math.min(DIPLOMATIC_SPILLOVER_RATES.MAX_STANDING, n)
  );
  const rounded = Number(clamped.toFixed(2));
  return Object.is(rounded, -0) ? 0 : rounded;
}

function deepClonePlain(value) {
  return JSON.parse(JSON.stringify(value));
}

function deepFreeze(value, seen = new WeakSet()) {
  if (value === null || typeof value !== 'object' || seen.has(value)) return value;
  seen.add(value);
  if (Array.isArray(value)) {
    for (let i = 0; i < value.length; i += 1) deepFreeze(value[i], seen);
    return Object.freeze(value);
  }
  for (const k of Object.keys(value)) deepFreeze(value[k], seen);
  return Object.freeze(value);
}

export function normalizeFactionOrPolityId(rawId) {
  const key = String(rawId || '').trim();
  if (!key) return '';
  return FACTION_AND_POLITY_ALIASES[key] || key;
}

export function resolveStandingDiscountTier(score) {
  const s = clampStanding(score);
  for (const tier of STANDING_PRICE_DISCOUNT_TIERS) {
    if (s >= tier.minScore && s <= tier.maxScore) {
      return tier;
    }
  }
  return s < 0
    ? STANDING_PRICE_DISCOUNT_TIERS[0]
    : STANDING_PRICE_DISCOUNT_TIERS[STANDING_PRICE_DISCOUNT_TIERS.length - 1];
}

export function resolveQualitativeRapportTier(score) {
  const s = clampStanding(score);
  const tiers = QUALITATIVE_RAPPORT_TIERS_4;
  if (s >= 70) return tiers[3];
  if (s >= 40) return tiers[2];
  if (s >= 15) return tiers[1];
  return tiers[0];
}

export function resolveFactionRankUnlockTier(score) {
  const s = clampStanding(score);
  let unlocked = 0;
  let activeMeta = null;
  for (const r of FACTION_RANK_TIERS) {
    if (s >= r.threshold) {
      unlocked = r.tier;
      activeMeta = r;
    }
  }
  return { rankTier: unlocked, rankMeta: activeMeta };
}

function buildCanonicalEntityCatalog() {
  const map = new Map();

  for (const [pid, def] of Object.entries(POLITY_DEFINITIONS)) {
    map.set(pid, def);
  }

  const factionToPolity = {
    wayfarer_guild: 'kingdom_morningstar',
    sunken_bell_abbey: 'kingdom_morningstar',
    starfall_arcanists: 'kingdom_morningstar',
    copperanvil_dwarves: 'commonwealth_copperanvil',
    border_wardens: 'marches_ironthorn',
    silver_dawn_inquisition: 'marches_ironthorn',
    emerald_circle_druids: 'concord_emerald_bough',
    myconid_spore_choir: 'concord_emerald_bough',
    blackwake_syndicate: null,
    cinder_crown_cabal: null,
  };

  for (const fac of SWORD_COAST_FACTIONS) {
    const isCoreFive = CANONICAL_FIVE_CORE_FACTION_IDS.includes(fac.id);
    map.set(
      fac.id,
      Object.freeze({
        id: fac.id,
        kind: isCoreFive ? 'core_faction' : 'regional_faction',
        nameZh: sanitizeText(fac.name || fac.nameZh || fac.id, fac.id),
        parentPolityId: factionToPolity[fac.id] || null,
        allies: Object.freeze([...(fac.allies || [])]),
        rivals: Object.freeze([...(fac.rivals || [])]),
        defaultStanding: clampStanding(
          fac.id === 'cinder_crown_cabal' ? -20 : (fac.initialStanding ?? 10)
        ),
      })
    );
  }

  for (const p of FIFTEEN_POWER_DIPLOMACY_CATALOG) {
    if (map.has(p.id)) continue;
    const isHostile = p.id.startsWith('faction_');
    map.set(
      p.id,
      Object.freeze({
        id: p.id,
        kind: isHostile ? 'hostile_legion' : 'macro_power',
        nameZh: sanitizeText(p.nameZh || p.name || p.id, p.id),
        parentPolityId:
          p.id === 'kingdom_crowncrag_east'
            ? 'kingdom_morningstar'
            : p.id === 'kingdom_copperanvil_west'
              ? 'commonwealth_copperanvil'
              : p.id === 'neutral_druidic_grove_circle'
                ? 'concord_emerald_bough'
                : p.id === 'kingdom_frostspine_north'
                  ? 'marches_ironthorn'
                  : null,
        allies: Object.freeze([...(p.allies || [])]),
        rivals: Object.freeze([...(p.rivals || [])]),
        defaultStanding: clampStanding(isHostile ? -35 : (p.initialStanding ?? 5)),
      })
    );
  }

  const minorQuestFactions = [
    { id: 'goblin_raiders', nameZh: '断桥劫掠地精部族', defaultStanding: -40, rivals: ['border_wardens', 'wayfarer_guild'] },
    { id: 'duergar_deepforge_clan', nameZh: '灰矮人深炉氏族', defaultStanding: -10, rivals: ['copperanvil_dwarves'] },
    { id: 'githyanki_astral_vanguard', nameZh: '吉斯洋基星界先遣队', defaultStanding: 0, rivals: [] },
  ];
  for (const mf of minorQuestFactions) {
    if (!map.has(mf.id)) {
      map.set(
        mf.id,
        Object.freeze({
          id: mf.id,
          kind: 'minor_faction',
          nameZh: mf.nameZh,
          parentPolityId: null,
          allies: Object.freeze([]),
          rivals: Object.freeze(mf.rivals),
          defaultStanding: mf.defaultStanding,
        })
      );
    }
  }

  return map;
}

const CANONICAL_ENTITY_CATALOG = buildCanonicalEntityCatalog();

export class FactionStandingService {
  /**
   * @param {object} [options]
   * @param {string} [options.sessionId='default']
   * @param {import('../core/CommandBus.js').CommandBus | null} [options.commandBus=null]
   * @param {import('../core/EventBus.js').EventBus | null} [options.eventBus=null]
   * @param {Record<string, number>} [options.initialStandings={}]
   * @param {number} [options.initialRevision=0]
   * @param {object | null} [options.factionSimulator=null]
   * @param {string} [options.ownerTag='FactionStandingService']
   */
  constructor(options = {}) {
    this._sessionId = isNonEmptyString(options.sessionId)
      ? options.sessionId.trim()
      : (options.commandBus?.sessionId || options.eventBus?.sessionId || 'default');
    this._commandBus = options.commandBus ?? null;
    this._eventBus = options.eventBus ?? null;
    this._factionSimulator = options.factionSimulator ?? null;
    this._ownerTag = isNonEmptyString(options.ownerTag)
      ? options.ownerTag.trim()
      : 'FactionStandingService';
    this._revision =
      typeof options.initialRevision === 'number' &&
      Number.isInteger(options.initialRevision) &&
      options.initialRevision >= 0
        ? options.initialRevision
        : 0;
    this._eventSeq = 0;
    this._disposed = false;

    /** @type {Map<string, number>} */
    this._standings = new Map();
    /** @type {Map<string, Readonly<object>>} */
    this._receipts = new Map();
    /** @type {Array<object>} */
    this._history = [];
    /** @type {Set<string>} */
    this._signedTreaties = new Set();

    this._seedDefaultStandings();
    if (isPlainObject(options.initialStandings)) {
      for (const [rawId, val] of Object.entries(options.initialStandings)) {
        const id = normalizeFactionOrPolityId(rawId);
        if (id && Number.isFinite(Number(val))) {
          this._ensureEntityRegistered(id);
          this._standings.set(id, clampStanding(val));
        }
      }
    }

    if (this._commandBus) {
      this._registerCommandHandlers(this._commandBus);
    }
  }

  get sessionId() {
    return this._sessionId;
  }

  get disposed() {
    return this._disposed;
  }

  getRevision() {
    if (this._commandBus && typeof this._commandBus.getRevision === 'function') {
      this._revision = Math.max(this._revision, this._commandBus.getRevision());
    }
    return this._revision;
  }

  _seedDefaultStandings() {
    for (const [id, def] of CANONICAL_ENTITY_CATALOG.entries()) {
      this._standings.set(id, def.defaultStanding);
    }
  }

  _ensureEntityRegistered(id) {
    if (!this._standings.has(id)) {
      const def = CANONICAL_ENTITY_CATALOG.get(id);
      this._standings.set(id, def ? def.defaultStanding : 0);
    }
  }

  _registerCommandHandlers(bus) {
    const reg = (type, fn) => {
      if (typeof bus.hasHandler === 'function' && bus.hasHandler(type)) return;
      bus.registerHandler(type, fn, this._ownerTag);
    };
    reg('faction/adjust-standing', (cmd) =>
      this._applyDeltasInternal(
        {
          commandId: cmd.commandId,
          actorId: cmd.actorId,
          expectedRevision: cmd.expectedRevision,
          ...(isPlainObject(cmd.payload) ? cmd.payload : {}),
        },
        { viaCommandBus: true }
      )
    );
    reg('faction/apply-deltas', (cmd) =>
      this._applyDeltasInternal(
        {
          commandId: cmd.commandId,
          actorId: cmd.actorId,
          expectedRevision: cmd.expectedRevision,
          ...(isPlainObject(cmd.payload) ? cmd.payload : {}),
        },
        { viaCommandBus: true }
      )
    );
  }

  _nextSequence() {
    const busSeq =
      this._eventBus && typeof this._eventBus.getLastSequence === 'function'
        ? this._eventBus.getLastSequence()
        : 0;
    this._eventSeq = Math.max(this._eventSeq, busSeq) + 1;
    return this._eventSeq;
  }

  _createEvent(type, payload, meta = {}) {
    const sequence = this._nextSequence();
    const cmdTag = isNonEmptyString(meta.commandId) ? meta.commandId : 'direct';
    const ev = {
      eventId: `evt_faction_${this._sessionId}_${cmdTag}_${sequence}`,
      type,
      category: 'quest',
      sessionId: this._sessionId,
      sequence,
      revision: meta.revision,
      timestampMs: Date.now(),
      causedByCommandId: isNonEmptyString(meta.commandId) ? meta.commandId : null,
      actorId: isNonEmptyString(meta.actorId) ? meta.actorId : 'player',
      payload,
    };
    const check = validateDomainEvent(ev);
    if (!check.ok) {
      throw new Error(`Invalid faction DomainEvent: ${check.errors[0].message}`);
    }
    return ev;
  }

  getInternalStandingScore(factionOrPolityId) {
    const id = normalizeFactionOrPolityId(factionOrPolityId);
    if (!id) return 0;
    return this._standings.get(id) ?? 0;
  }

  getInternalStandingsMap() {
    const out = {};
    for (const [id, score] of this._standings.entries()) {
      out[id] = score;
    }
    return Object.freeze(out);
  }

  /**
   * Returns player-safe qualitative standing view with ZERO raw numeric standing or percentage leakage.
   */
  getPublicStandingView(factionOrPolityId) {
    const id = normalizeFactionOrPolityId(factionOrPolityId);
    const def = CANONICAL_ENTITY_CATALOG.get(id) || {
      id,
      kind: 'regional_faction',
      nameZh: id || '未知势力',
      parentPolityId: null,
    };
    const score = this.getInternalStandingScore(id);
    const discountTier = resolveStandingDiscountTier(score);
    const rapportTier = resolveQualitativeRapportTier(score);
    const { rankMeta } = resolveFactionRankUnlockTier(score);

    const view = Object.freeze({
      entityId: def.id,
      entityKind: def.kind,
      nameZh: def.nameZh,
      parentPolityId: def.parentPolityId || null,
      relationBand: discountTier.relationBand,
      standingTitleZh: discountTier.titleZh,
      rapportTitleZh: rapportTier.evaluationZh,
      etiquetteToneZh: rapportTier.townsfolkToneZh,
      tradePrivilegeZh: discountTier.discountSummaryZh,
      rankPrivilegeTitleZh: rankMeta ? rankMeta.titleZh : '行旅常态通商',
      refusesStandardTrade: discountTier.refusesStandardTrade,
      unlocksFactionVault: discountTier.unlocksFactionVault,
    });

    assertZeroHiddenStandingLeakInUiPayload(view, `FactionStandingService.publicView.${def.id}`);
    const hygiene = validateTextHygiene(view, `FactionStandingService.publicView.${def.id}`);
    if (!hygiene.ok) {
      throw new Error(`Public standing view failed text hygiene: ${hygiene.errors[0].message}`);
    }
    return view;
  }

  getFourPolitiesPublicViews() {
    return Object.freeze(CANONICAL_FOUR_POLITY_IDS.map((id) => this.getPublicStandingView(id)));
  }

  getFiveCoreFactionsPublicViews() {
    return Object.freeze(CANONICAL_FIVE_CORE_FACTION_IDS.map((id) => this.getPublicStandingView(id)));
  }

  computeTradePriceWithStanding(basePriceGp, factionOrPolityId, { isBuying = true } = {}) {
    const base = Math.max(1, Number(basePriceGp) || 10);
    const score = this.getInternalStandingScore(factionOrPolityId);
    const tier = resolveStandingDiscountTier(score);

    const buyPrice = base === 1 ? 1 : Math.max(2, Math.round(base * tier.buyMultiplier));
    if (isBuying) {
      return buyPrice;
    }
    if (buyPrice <= 1) return 0.5;
    const hardAntiArbitrageCap = Math.max(1, Math.floor(buyPrice * 0.75));
    const rawSell = Math.max(1, Math.round(base * tier.sellMultiplier));
    return Math.min(hardAntiArbitrageCap, rawSell);
  }

  getPriceModifiersForFaction(factionOrPolityId) {
    const score = this.getInternalStandingScore(factionOrPolityId);
    const tier = resolveStandingDiscountTier(score);
    return Object.freeze({
      tierId: tier.tierId,
      relationBand: tier.relationBand,
      titleZh: tier.titleZh,
      buyMultiplier: tier.buyMultiplier,
      sellMultiplier: tier.sellMultiplier,
      refusesStandardTrade: tier.refusesStandardTrade,
      unlocksFactionVault: tier.unlocksFactionVault,
    });
  }

  applyStandingDelta(request = {}) {
    const factionId = request.factionId || request.polityId;
    const delta = Number(request.delta ?? 0);
    return this._applyDeltasInternal(
      {
        commandId: request.commandId,
        actorId: request.actorId,
        expectedRevision: request.expectedRevision,
        deltas: isNonEmptyString(factionId) ? { [factionId]: delta } : {},
        applySpillover: request.applySpillover !== false,
        reason: request.reason,
      },
      { viaCommandBus: false }
    );
  }

  applyStandingDeltas(request = {}) {
    return this._applyDeltasInternal(request, { viaCommandBus: false });
  }

  _applyDeltasInternal(request = {}, { viaCommandBus = false } = {}) {
    if (this._disposed) {
      return this._makeFailure(request?.commandId, 'SESSION_DISPOSED', '势力声望服务已销毁。');
    }
    if (!isPlainObject(request)) {
      return this._makeFailure(undefined, 'INVALID_COMMAND', '声望变更请求必须为对象。');
    }

    const commandId = isNonEmptyString(request.commandId) ? request.commandId.trim() : null;
    if (commandId && this._receipts.has(commandId)) {
      const prior = this._receipts.get(commandId);
      return deepFreeze({
        ...prior,
        events: [],
        idempotentReplay: true,
      });
    }

    if (
      request.expectedRevision !== undefined &&
      request.expectedRevision !== null &&
      request.expectedRevision !== this.getRevision()
    ) {
      return this._makeFailure(
        commandId,
        'CONFLICT_REVISION',
        `声望账本版本冲突：期望 ${request.expectedRevision}，当前 ${this.getRevision()}。`
      );
    }

    const rawDeltas = isPlainObject(request.deltas)
      ? request.deltas
      : isNonEmptyString(request.factionId)
        ? { [request.factionId]: Number(request.delta ?? 0) }
        : {};

    const directEntries = Object.entries(rawDeltas)
      .map(([k, v]) => [normalizeFactionOrPolityId(k), Number(v)])
      .filter(([k, v]) => isNonEmptyString(k) && Number.isFinite(v) && v !== 0);

    if (directEntries.length === 0) {
      const rev = this.getRevision();
      const noopRes = deepFreeze({
        contractVersion: CONTRACT_VERSION,
        commandId: commandId || `cmd_faction_noop_${rev}`,
        ok: true,
        committedRevision: rev,
        events: [],
        data: {
          appliedChanges: [],
          thresholdCrossings: [],
        },
      });
      if (commandId) this._receipts.set(commandId, noopRes);
      return noopRes;
    }

    const effectiveDeltas = new Map();
    const addAcc = (id, d) => {
      if (!id || !Number.isFinite(d) || Math.abs(d) < 0.01) return;
      effectiveDeltas.set(id, (effectiveDeltas.get(id) || 0) + d);
    };

    const applySpillover = request.applySpillover !== false;
    for (const [targetId, d] of directEntries) {
      addAcc(targetId, d);
      if (!applySpillover) continue;

      const def = CANONICAL_ENTITY_CATALOG.get(targetId);
      if (!def) continue;

      for (const allyId of def.allies || []) {
        addAcc(normalizeFactionOrPolityId(allyId), d * DIPLOMATIC_SPILLOVER_RATES.ALLY_BONUS_RATIO);
      }
      for (const rivalId of def.rivals || []) {
        addAcc(normalizeFactionOrPolityId(rivalId), d * DIPLOMATIC_SPILLOVER_RATES.RIVAL_PENALTY_RATIO);
      }
      if (def.parentPolityId) {
        addAcc(def.parentPolityId, d * 0.4);
      }
      if (def.kind === 'polity' && Array.isArray(def.linkedFactionIds)) {
        for (const lfId of def.linkedFactionIds) {
          addAcc(lfId, d * 0.3);
        }
      }
    }

    this._revision = this.getRevision() + 1;
    const committedRevision = this._revision;
    const reason = sanitizeText(request.reason, '完成委托与邦交抉择');
    const actorId = isNonEmptyString(request.actorId) ? request.actorId.trim() : 'player';

    const appliedChanges = [];
    const thresholdCrossings = [];
    const events = [];

    for (const [entityId, rawDelta] of effectiveDeltas.entries()) {
      this._ensureEntityRegistered(entityId);
      const beforeScore = this._standings.get(entityId);
      const afterScore = clampStanding(beforeScore + rawDelta);
      if (afterScore === beforeScore) continue;

      const beforeTier = resolveStandingDiscountTier(beforeScore);
      const afterTier = resolveStandingDiscountTier(afterScore);
      const beforeRank = resolveFactionRankUnlockTier(beforeScore).rankTier;
      const afterRank = resolveFactionRankUnlockTier(afterScore).rankTier;

      this._standings.set(entityId, afterScore);

      if (this._factionSimulator && typeof this._factionSimulator.adjustStanding === 'function') {
        try {
          if (this._factionSimulator.factions?.has?.(entityId)) {
            this._factionSimulator.factions.get(entityId).standing = afterScore;
          }
        } catch (_err) {
          // Non-fatal mirror sync
        }
      }

      const def = CANONICAL_ENTITY_CATALOG.get(entityId);
      const changeRec = {
        entityId,
        entityKind: def?.kind || 'regional_faction',
        nameZh: def?.nameZh || entityId,
        previousBand: beforeTier.relationBand,
        currentBand: afterTier.relationBand,
        previousTierId: beforeTier.tierId,
        currentTierId: afterTier.tierId,
        standingTitleZh: afterTier.titleZh,
        direction: afterScore > beforeScore ? 'improved' : 'declined',
      };
      appliedChanges.push(changeRec);

      events.push(
        this._createEvent(
          'faction/standing_changed',
          {
            entityId,
            nameZh: changeRec.nameZh,
            previousTierId: beforeTier.tierId,
            currentTierId: afterTier.tierId,
            previousBand: beforeTier.relationBand,
            currentBand: afterTier.relationBand,
            standingTitleZh: afterTier.titleZh,
            direction: changeRec.direction,
            reason,
          },
          { commandId, actorId, revision: committedRevision }
        )
      );

      if (beforeTier.tierId !== afterTier.tierId || beforeRank !== afterRank) {
        const crossing = {
          entityId,
          nameZh: changeRec.nameZh,
          fromTierId: beforeTier.tierId,
          toTierId: afterTier.tierId,
          fromBand: beforeTier.relationBand,
          toBand: afterTier.relationBand,
          fromRankTier: beforeRank,
          toRankTier: afterRank,
          becameHostile: beforeTier.relationBand !== 'hostile' && afterTier.relationBand === 'hostile',
          becameAllied:
            !['friendly', 'allied', 'sworn'].includes(beforeTier.relationBand) &&
            ['friendly', 'allied', 'sworn'].includes(afterTier.relationBand),
          standingTitleZh: afterTier.titleZh,
          reason,
        };
        thresholdCrossings.push(crossing);
        events.push(
          this._createEvent('faction/threshold_crossed', crossing, {
            commandId,
            actorId,
            revision: committedRevision,
          })
        );
      }
    }

    this._history.push({
      revision: committedRevision,
      commandId: commandId || null,
      reason,
      changesCount: appliedChanges.length,
      thresholdCrossingsCount: thresholdCrossings.length,
    });

    if (!viaCommandBus && this._eventBus && !this._eventBus.disposed && events.length > 0) {
      if (typeof this._eventBus.publishBatch === 'function') {
        this._eventBus.publishBatch(events);
      } else if (typeof this._eventBus.publish === 'function') {
        for (const ev of events) this._eventBus.publish(ev);
      }
    }

    const result = deepFreeze({
      contractVersion: CONTRACT_VERSION,
      commandId: commandId || `cmd_faction_${committedRevision}`,
      ok: true,
      committedRevision,
      events,
      data: {
        appliedChanges,
        thresholdCrossings,
      },
    });

    const validation = validateCommandResult(result);
    if (!validation.ok) {
      throw new Error(`FactionStandingService CommandResult invalid: ${validation.errors[0].message}`);
    }

    if (commandId) {
      this._receipts.set(commandId, result);
    }
    return result;
  }

  recordTreatySigned(powerOrPolityId, treatyType) {
    const id = normalizeFactionOrPolityId(powerOrPolityId);
    if (!id || !isNonEmptyString(treatyType)) return false;
    this._signedTreaties.add(`${id}::${treatyType.trim()}`);
    return true;
  }

  hasTreaty(powerOrPolityId, treatyType) {
    const id = normalizeFactionOrPolityId(powerOrPolityId);
    if (!id || !isNonEmptyString(treatyType)) return false;
    return this._signedTreaties.has(`${id}::${treatyType.trim()}`);
  }

  _makeFailure(commandId, code, message) {
    return deepFreeze({
      contractVersion: CONTRACT_VERSION,
      commandId: isNonEmptyString(commandId) ? commandId.trim() : 'cmd_faction_rejected',
      ok: false,
      code,
      message: sanitizeText(message, '势力声望更新失败。'),
      recoverable: true,
      committedRevision: this.getRevision(),
      events: [],
    });
  }

  serialize() {
    const standings = {};
    for (const [id, val] of this._standings.entries()) {
      standings[id] = val;
    }
    return {
      contractVersion: CONTRACT_VERSION,
      sessionId: this._sessionId,
      revision: this.getRevision(),
      standings,
      signedTreaties: Array.from(this._signedTreaties),
      processedCommands: Array.from(this._receipts.entries()).map(([cmdId, res]) => ({
        commandId: cmdId,
        committedRevision: res.committedRevision,
        data: deepClonePlain(res.data),
      })),
      history: deepClonePlain(this._history),
    };
  }

  restore(snapshot) {
    if (!isPlainObject(snapshot)) {
      throw new TypeError('FactionStandingService.restore requires a plain snapshot object');
    }
    if (snapshot.contractVersion !== undefined && snapshot.contractVersion !== CONTRACT_VERSION) {
      throw new Error(
        `Unsupported FactionStandingService contractVersion: ${snapshot.contractVersion}`
      );
    }

    const nextStandings = new Map();
    for (const [id, def] of CANONICAL_ENTITY_CATALOG.entries()) {
      nextStandings.set(id, def.defaultStanding);
    }
    if (isPlainObject(snapshot.standings)) {
      for (const [rawId, score] of Object.entries(snapshot.standings)) {
        const id = normalizeFactionOrPolityId(rawId);
        if (!id) continue;
        const num = Number(score);
        if (!Number.isFinite(num)) {
          throw new RangeError(`Invalid standing value for "${rawId}" in FactionStandingService.restore`);
        }
        nextStandings.set(id, clampStanding(num));
      }
    }

    const nextTreaties = new Set(
      Array.isArray(snapshot.signedTreaties)
        ? snapshot.signedTreaties.filter(isNonEmptyString)
        : []
    );

    const nextReceipts = new Map();
    if (Array.isArray(snapshot.processedCommands)) {
      for (const entry of snapshot.processedCommands) {
        if (isPlainObject(entry) && isNonEmptyString(entry.commandId)) {
          nextReceipts.set(
            entry.commandId,
            deepFreeze({
              contractVersion: CONTRACT_VERSION,
              commandId: entry.commandId,
              ok: true,
              committedRevision: Number.isInteger(entry.committedRevision)
                ? entry.committedRevision
                : 0,
              events: [],
              data: isPlainObject(entry.data)
                ? deepClonePlain(entry.data)
                : { appliedChanges: [], thresholdCrossings: [] },
            })
          );
        }
      }
    }

    this._standings = nextStandings;
    this._signedTreaties = nextTreaties;
    this._receipts = nextReceipts;
    this._history = Array.isArray(snapshot.history) ? deepClonePlain(snapshot.history) : [];
    if (Number.isInteger(snapshot.revision) && snapshot.revision >= 0) {
      this._revision = snapshot.revision;
    }
    return true;
  }

  dispose() {
    if (this._disposed) return;
    this._disposed = true;
    if (this._commandBus && typeof this._commandBus.unregisterByOwner === 'function') {
      this._commandBus.unregisterByOwner(this._ownerTag);
    }
    if (this._eventBus && typeof this._eventBus.unsubscribeByOwner === 'function') {
      this._eventBus.unsubscribeByOwner(this._ownerTag);
    }
  }
}

export function createFactionStandingService(options = {}) {
  return new FactionStandingService(options);
}

export default FactionStandingService;
