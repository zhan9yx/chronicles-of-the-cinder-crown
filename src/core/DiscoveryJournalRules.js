/**
 * @file src/core/DiscoveryJournalRules.js
 * L9-02 Pure Personal Travel Journal Policy, View Projection & Anti-Checklist Guard.
 *
 * Product Rule:
 * - The game maintains an internal pool of encounters, creatures, flora, dishes,
 *   handicrafts, landmarks, and relics, BUT players MUST NEVER be shown a checklist
 *   encyclopedia with lit/unlit silhouettes, remaining locked slots, total catalog
 *   denominators, or completion percentages.
 * - The Personal Travel Journal (行旅手札 / 亲历纪事) records ONLY what the player's
 *   characters have actually encountered, obtained, crafted, cooked, or witnessed,
 *   preserving genuine wonder and mystery for everything unseen.
 *
 * Zero dependencies, zero circular imports, zero Unicode emoji, zero spaced middle-dots.
 */

export const PERSONAL_JOURNAL_MODE = 'personal_experienced_journal';
export const JOURNAL_EMPTY_PROMPT_ZH = '行旅伊始，尚未落笔。';

export const PERSONAL_JOURNAL_POLICY = Object.freeze({
  allowChecklistCounts: false,
  allowUnlitSlots: false,
  allowCompletionPercent: false,
  allowTotalCatalogLeak: false,
  recordOnlyExperienced: true,
});

export const JOURNAL_FORBIDDEN_CHECKLIST_KEYS = Object.freeze([
  'totalInCatalog',
  'catalogTotal',
  'remainingCount',
  'lockedCount',
  'completionPercent',
  'completionRate',
  'litCount',
  'unlitCount',
  'unlitSlots',
  'lockedSlots',
  'remainingToUnlock',
  'checklistCounts',
  'checklistProgress',
  'placeholderSlots',
  'unlitEntries',
  'lockedEntries',
]);

export const JOURNAL_FORBIDDEN_CHECKLIST_PATTERNS = Object.freeze([
  /已点亮/,
  /未点亮/,
  /未解锁/,
  /待点亮/,
  /待解锁/,
  /未(?:解锁|发现|点亮)剪影|未知剪影|神秘剪影/,
  /收集进度/,
  /收集率/,
  /点亮率/,
  /解锁进度/,
  /解锁率/,
  /图鉴进度/,
  /图鉴完成(?:度|率)/,
  /图鉴收集/,
  /全图鉴/,
  /(?:点亮|解锁)图鉴/,
  /\b\d+\s*\/\s*\d+\s*(?:已|项|个|件)?(?:点亮|解锁|收集)/,
  /(?:已|共|当前)?(?:点亮|解锁|收集)\s*[:：]?\s*\d+\s*\/\s*\d+/,
  /(?:收集|点亮|解锁|图鉴)(?:进度|完成度|率)?\s*[:：]?\s*\d+(?:\.\d+)?\s*%/,
  /(?:奇遇|生灵|生态|风物|佳肴|名菜|手作|名胜|器物)\s*[（(]\s*0\s*[)）]/,
  /\b(?:unlit|locked)\s*(?:slot|slots|entry|entries|silhouette)\b/i,
  /\bcompletion\s*(?:rate|percent|percentage|progress)\b/i,
  /\btotal\s*in\s*catalog\b/i,
  /\b\d+\s*\/\s*\d+\s*(?:unlocked|collected|discovered|lit)\b/i,
]);

export const JOURNAL_CATEGORY_LABELS_ZH = Object.freeze({
  encounter: '奇遇',
  ecology: '生灵',
  flora_craft: '风物',
  cuisine: '佳肴',
  artisan: '手作',
  landmark: '名胜',
  relic: '器物',
});

export const JOURNAL_CATEGORY_ORDER = Object.freeze([
  'encounter',
  'ecology',
  'flora_craft',
  'cuisine',
  'artisan',
  'landmark',
  'relic',
]);

const CATEGORY_ALIAS_MAP = Object.freeze({
  encounter: 'encounter',
  encounters: 'encounter',
  rare_encounter: 'encounter',
  rare_encounters: 'encounter',
  event: 'encounter',
  events: 'encounter',
  adventure: 'encounter',
  adventures: 'encounter',
  story: 'encounter',
  奇遇: 'encounter',

  ecology: 'ecology',
  fauna: 'ecology',
  wildlife: 'ecology',
  creature: 'ecology',
  creatures: 'ecology',
  beast: 'ecology',
  beasts: 'ecology',
  livestock: 'ecology',
  pet: 'ecology',
  pets: 'ecology',
  fish: 'ecology',
  aquatic: 'ecology',
  生灵: 'ecology',
  生态: 'ecology',

  flora_craft: 'flora_craft',
  flora: 'flora_craft',
  crop: 'flora_craft',
  crops: 'flora_craft',
  plant: 'flora_craft',
  plants: 'flora_craft',
  herb: 'flora_craft',
  herbs: 'flora_craft',
  botany: 'flora_craft',
  orchard: 'flora_craft',
  folk: 'flora_craft',
  scenery: 'flora_craft',
  local_specialty: 'flora_craft',
  风物: 'flora_craft',

  cuisine: 'cuisine',
  culinary: 'cuisine',
  dish: 'cuisine',
  dishes: 'cuisine',
  recipe: 'cuisine',
  recipes: 'cuisine',
  food: 'cuisine',
  cooking: 'cuisine',
  feast: 'cuisine',
  feasts: 'cuisine',
  brew: 'cuisine',
  brews: 'cuisine',
  tavern_dish: 'cuisine',
  佳肴: 'cuisine',
  名菜: 'cuisine',

  artisan: 'artisan',
  craft: 'artisan',
  crafts: 'artisan',
  handicraft: 'artisan',
  handicrafts: 'artisan',
  tailoring: 'artisan',
  forging: 'artisan',
  smithing: 'artisan',
  blueprint: 'artisan',
  blueprints: 'artisan',
  garment: 'artisan',
  garments: 'artisan',
  workshop: 'artisan',
  手作: 'artisan',
  匠造: 'artisan',

  landmark: 'landmark',
  landmarks: 'landmark',
  location: 'landmark',
  locations: 'landmark',
  biome: 'landmark',
  biomes: 'landmark',
  island: 'landmark',
  islands: 'landmark',
  maritime_island: 'landmark',
  ruin: 'landmark',
  ruins: 'landmark',
  region: 'landmark',
  regions: 'landmark',
  place: 'landmark',
  places: 'landmark',
  lore: 'landmark',
  名胜: 'landmark',

  relic: 'relic',
  relics: 'relic',
  artifact: 'relic',
  artifacts: 'relic',
  heirloom: 'relic',
  heirlooms: 'relic',
  curio: 'relic',
  curios: 'relic',
  treasure: 'relic',
  treasures: 'relic',
  unique_item: 'relic',
  weapon: 'relic',
  器物: 'relic',
});

const UNEXPERIENCED_STATUS_SET = new Set([
  'locked',
  'unlit',
  'undiscovered',
  'placeholder',
  'silhouette',
  'unknown',
  'unseen',
]);

const FORBIDDEN_KEY_SET_LOWER = new Set(
  JOURNAL_FORBIDDEN_CHECKLIST_KEYS.map((key) => key.toLowerCase())
);

const FORBIDDEN_KEY_TEXT_PATTERN =
  /\b(?:totalInCatalog|total-in-catalog|catalogTotal|catalog-total|remainingCount|remaining-count|lockedCount|locked-count|completionPercent|completion-percent|completionRate|completion-rate|litCount|lit-count|unlitCount|unlit-count|unlitSlots|unlit-slots|lockedSlots|locked-slots|remainingToUnlock|remaining-to-unlock|checklistCounts|checklist-counts|checklistProgress|checklist-progress|placeholderSlots|placeholder-slots|unlitEntries|unlit-entries|lockedEntries|locked-entries)\b/;

function isPlainObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function nonEmptyStringOr(value, fallback) {
  if (typeof value === 'string' && value.trim().length > 0) {
    return value.trim();
  }
  return fallback;
}

function hasChecklistPattern(text) {
  if (typeof text !== 'string' || text.length === 0) return false;
  for (const pattern of JOURNAL_FORBIDDEN_CHECKLIST_PATTERNS) {
    if (pattern.test(text)) return true;
  }
  return false;
}

function hasUnexperiencedFlags(obj) {
  if (!isPlainObject(obj)) return false;
  if (obj.discovered === false) return true;
  if (obj.unlocked === false) return true;
  if (obj.lit === false) return true;
  if (obj.locked === true) return true;
  if (obj.placeholder === true) return true;
  if (obj.isPlaceholder === true) return true;
  if (obj.isUnlit === true) return true;
  if (obj.isLocked === true) return true;
  if (obj.silhouette === true) return true;
  if (obj.experienced === false) return true;
  if (obj.witnessed === false) return true;

  const statusRaw = obj.status ?? obj.state;
  if (typeof statusRaw === 'string' && UNEXPERIENCED_STATUS_SET.has(statusRaw.trim().toLowerCase())) {
    return true;
  }
  if (typeof obj.occurrenceCount === 'number' && (!Number.isFinite(obj.occurrenceCount) || obj.occurrenceCount <= 0)) {
    return true;
  }
  return false;
}

/**
 * Normalizes any legacy or canonical category token into one of the 7 literary
 * personal journal categories defined in `JOURNAL_CATEGORY_LABELS_ZH`.
 */
export function normalizeJournalCategory(rawCategory, options = {}) {
  const fallback = options.fallback !== undefined ? options.fallback : 'encounter';
  if (typeof rawCategory !== 'string') return fallback;
  const trimmed = rawCategory.trim();
  if (!trimmed) return fallback;
  const normalizedKey = trimmed.toLowerCase().replace(/[\s-]+/g, '_');
  if (Object.prototype.hasOwnProperty.call(CATEGORY_ALIAS_MAP, normalizedKey)) {
    return CATEGORY_ALIAS_MAP[normalizedKey];
  }
  if (Object.prototype.hasOwnProperty.call(CATEGORY_ALIAS_MAP, trimmed)) {
    return CATEGORY_ALIAS_MAP[trimmed];
  }
  return fallback;
}

/**
 * Returns true strictly when `entry` represents an actually experienced record.
 * Rejects locked, unlit, undiscovered, silhouette, or placeholder records.
 */
export function isExperiencedJournalEntry(entry) {
  if (!isPlainObject(entry)) return false;
  if (hasUnexperiencedFlags(entry)) return false;
  if (isPlainObject(entry.metadata) && hasUnexperiencedFlags(entry.metadata)) return false;

  const hasIdentityOrTitle =
    nonEmptyStringOr(
      entry.entryId ??
        entry.discoveryId ??
        entry.id ??
        entry.titleZh ??
        entry.title ??
        entry.nameZh ??
        entry.titleKey,
      null
    ) !== null;

  return hasIdentityOrTitle;
}

/**
 * Deeply strips any forbidden checklist / total-catalog / completion-percent keys
 * from an arbitrary JSON-compatible object or array without mutating the input.
 */
export function stripChecklistFieldsDeep(value, seen = new WeakSet()) {
  if (value === null || value === undefined || typeof value !== 'object') {
    return value;
  }
  if (seen.has(value)) return undefined;
  seen.add(value);

  if (Array.isArray(value)) {
    return value.map((item) => stripChecklistFieldsDeep(item, seen));
  }

  const out = {};
  for (const [key, val] of Object.entries(value)) {
    if (FORBIDDEN_KEY_SET_LOWER.has(key.toLowerCase())) continue;
    out[key] = stripChecklistFieldsDeep(val, seen);
  }
  return out;
}

function normalizeTimestampValue(rawTs) {
  if (typeof rawTs === 'string' && rawTs.trim().length > 0) {
    return rawTs.trim();
  }
  if (typeof rawTs === 'number' && Number.isFinite(rawTs)) {
    return new Date(rawTs).toISOString();
  }
  return null;
}

function parseTimestampMs(ts) {
  if (typeof ts === 'number' && Number.isFinite(ts)) return ts;
  if (typeof ts !== 'string' || ts.trim().length === 0) return Number.NaN;
  const parsed = Date.parse(ts);
  return Number.isFinite(parsed) ? parsed : Number.NaN;
}

function extractRawEntryList(rawEntries) {
  if (Array.isArray(rawEntries)) return rawEntries;
  if (isPlainObject(rawEntries) && isPlainObject(rawEntries.entriesById)) {
    return Object.values(rawEntries.entriesById);
  }
  return [];
}

function matchesPassportScope(raw, scopePassportId) {
  if (!scopePassportId) return true;
  if (raw.witnessPassportId === scopePassportId) return true;
  if (raw.firstDiscoveredByPassportId === scopePassportId) return true;
  if (raw.discoveredByPassportId === scopePassportId) return true;
  if (raw.passportId === scopePassportId) return true;
  if (raw.provenanceStamp?.firstOwnerPassportId === scopePassportId) return true;
  if (Array.isArray(raw.discoveringPassportIds) && raw.discoveringPassportIds.includes(scopePassportId)) {
    return true;
  }
  return false;
}

function matchesWorldScope(raw, scopeWorldId) {
  if (!scopeWorldId) return true;
  if (raw.firstOriginWorldId === scopeWorldId) return true;
  if (raw.originWorldId === scopeWorldId) return true;
  if (raw.worldId === scopeWorldId) return true;
  if (raw.provenanceStamp?.originWorldId === scopeWorldId) return true;
  if (Array.isArray(raw.discoveredInWorldIds) && raw.discoveredInWorldIds.includes(scopeWorldId)) {
    return true;
  }
  return false;
}

function projectCleanJournalEntry(raw, index, worldNameById) {
  const entryId = nonEmptyStringOr(
    raw.entryId ?? raw.discoveryId ?? raw.id,
    `journal_entry_${index + 1}`
  );
  const category = normalizeJournalCategory(raw.category, { fallback: 'encounter' });
  const categoryLabelZh = JOURNAL_CATEGORY_LABELS_ZH[category];

  const meta = isPlainObject(raw.metadata) ? raw.metadata : {};
  const stamp = isPlainObject(raw.provenanceStamp) ? raw.provenanceStamp : {};

  const titleZh = nonEmptyStringOr(
    raw.titleZh ?? raw.title ?? raw.nameZh ?? meta.titleZh ?? raw.titleKey,
    entryId
  );

  const rawNote = nonEmptyStringOr(
    raw.noteZh ?? raw.summaryZh ?? raw.descriptionZh ?? meta.noteZh ?? meta.summaryZh ?? meta.descriptionZh,
    ''
  );
  const noteZh = hasChecklistPattern(rawNote) ? '' : rawNote;

  const worldId = nonEmptyStringOr(
    raw.firstOriginWorldId ?? raw.originWorldId ?? raw.worldId ?? stamp.originWorldId,
    ''
  );
  const worldLabelZh = nonEmptyStringOr(
    raw.worldLabelZh ??
      raw.originWorldName ??
      raw.worldName ??
      meta.worldLabelZh ??
      meta.originWorldName ??
      meta.worldName ??
      stamp.originWorldName ??
      (worldId && isPlainObject(worldNameById) ? worldNameById[worldId] : null) ??
      worldId,
    ''
  );

  const candidateOrigin = nonEmptyStringOr(
    raw.originLabelZh ??
      meta.originLabelZh ??
      meta.originLocationZh ??
      meta.sourceLabelZh ??
      stamp.sourceLocationFallbackName ??
      stamp.sourceQuestFallbackName ??
      raw.originNoteZh,
    ''
  );
  const cleanCandidateOrigin =
    candidateOrigin && !hasChecklistPattern(candidateOrigin) && !candidateOrigin.includes('图鉴')
      ? candidateOrigin
      : '';
  const originLabelZh =
    cleanCandidateOrigin || (worldLabelZh ? `初见于${worldLabelZh}` : '旅途亲历');

  const firstWitnessedAt = normalizeTimestampValue(
    raw.firstWitnessedAt ??
      raw.firstDiscoveredAtUtc ??
      raw.discoveredAtUtc ??
      raw.witnessedAt ??
      raw.recordedAtUtc ??
      raw.createdAtUtc ??
      raw.timestamp
  );

  const witnessPassportId = nonEmptyStringOr(
    raw.witnessPassportId ??
      raw.firstDiscoveredByPassportId ??
      raw.discoveredByPassportId ??
      raw.passportId ??
      stamp.firstOwnerPassportId ??
      (Array.isArray(raw.discoveringPassportIds) ? raw.discoveringPassportIds[0] : null),
    null
  );

  return {
    entryId,
    category,
    categoryLabelZh,
    titleZh,
    noteZh,
    originLabelZh,
    firstWitnessedAt,
    worldLabelZh,
    witnessPassportId,
  };
}

/**
 * Builds a pure Personal Travel Journal view strictly containing only experienced
 * entries, with zero checklist totals, zero unlit/locked slots, zero completion
 * percentages, and zero empty category tabs.
 */
export function buildPersonalTravelJournalView(rawEntries = [], options = {}) {
  const opts = isPlainObject(options) ? options : {};
  const worldNameById = isPlainObject(opts.worldNameById) ? opts.worldNameById : {};
  const scopePassportId = nonEmptyStringOr(opts.passportId ?? opts.witnessPassportId, null);
  const scopeWorldId = nonEmptyStringOr(opts.worldId, null);

  const sourceList = extractRawEntryList(rawEntries);
  const byEntryId = new Map();

  for (let i = 0; i < sourceList.length; i += 1) {
    const raw = sourceList[i];
    if (!isExperiencedJournalEntry(raw)) continue;
    if (!matchesPassportScope(raw, scopePassportId)) continue;
    if (!matchesWorldScope(raw, scopeWorldId)) continue;

    const projected = projectCleanJournalEntry(raw, i, worldNameById);
    const existing = byEntryId.get(projected.entryId);
    if (!existing) {
      byEntryId.set(projected.entryId, { entry: projected, order: i });
    } else {
      const prevMs = parseTimestampMs(existing.entry.firstWitnessedAt);
      const nextMs = parseTimestampMs(projected.firstWitnessedAt);
      const keepEarlierTs =
        Number.isFinite(nextMs) && (!Number.isFinite(prevMs) || nextMs < prevMs)
          ? projected.firstWitnessedAt
          : existing.entry.firstWitnessedAt;
      byEntryId.set(projected.entryId, {
        entry: {
          ...existing.entry,
          noteZh: existing.entry.noteZh || projected.noteZh,
          worldLabelZh: existing.entry.worldLabelZh || projected.worldLabelZh,
          originLabelZh:
            existing.entry.originLabelZh !== '旅途亲历'
              ? existing.entry.originLabelZh
              : projected.originLabelZh,
          firstWitnessedAt: keepEarlierTs,
          witnessPassportId: existing.entry.witnessPassportId || projected.witnessPassportId,
        },
        order: Math.max(existing.order, i),
      });
    }
  }

  const allExperienced = Array.from(byEntryId.values());
  allExperienced.sort((a, b) => {
    const aMs = parseTimestampMs(a.entry.firstWitnessedAt);
    const bMs = parseTimestampMs(b.entry.firstWitnessedAt);
    const aValid = Number.isFinite(aMs);
    const bValid = Number.isFinite(bMs);
    if (aValid && bValid && bMs !== aMs) {
      return bMs - aMs;
    }
    if (aValid !== bValid) {
      return bValid ? 1 : -1;
    }
    return b.order - a.order;
  });

  const sortedEntries = allExperienced.map((item) => item.entry);

  const presentSet = new Set();
  for (const entry of sortedEntries) {
    presentSet.add(entry.category);
  }
  const presentCategories = JOURNAL_CATEGORY_ORDER.filter((catId) => presentSet.has(catId)).map(
    (catId) =>
      Object.freeze({
        id: catId,
        category: catId,
        labelZh: JOURNAL_CATEGORY_LABELS_ZH[catId],
      })
  );

  const rawCategoryFilter = nonEmptyStringOr(opts.category, null);
  let entries = sortedEntries;
  if (rawCategoryFilter && rawCategoryFilter.toLowerCase() !== 'all' && rawCategoryFilter !== '全部') {
    const normalizedFilter = normalizeJournalCategory(rawCategoryFilter, { fallback: null });
    entries =
      normalizedFilter === null
        ? []
        : sortedEntries.filter((entry) => entry.category === normalizedFilter);
  }

  return {
    mode: PERSONAL_JOURNAL_MODE,
    policy: PERSONAL_JOURNAL_POLICY,
    entries,
    presentCategories,
    isEmpty: entries.length === 0,
    emptyPromptZh: JOURNAL_EMPTY_PROMPT_ZH,
  };
}

/**
 * Verifies that an object payload or rendered HTML/text string contains ZERO
 * checklist / lit-unlit / total-catalog / completion-percentage leaks.
 */
export function assertNoChecklistLeak(payloadOrHtml) {
  const violations = [];
  const violationSet = new Set();

  function addViolation(message) {
    if (!violationSet.has(message)) {
      violationSet.add(message);
      violations.push(message);
    }
  }

  function scanText(text, pathLabel) {
    if (typeof text !== 'string' || text.length === 0) return;
    for (const pattern of JOURNAL_FORBIDDEN_CHECKLIST_PATTERNS) {
      const match = pattern.exec(text);
      if (match) {
        addViolation(
          `forbidden_checklist_pattern at ${pathLabel}: matched "${match[0]}" (${pattern.toString()})`
        );
      }
    }
    const keyMatch = FORBIDDEN_KEY_TEXT_PATTERN.exec(text);
    if (keyMatch) {
      addViolation(`forbidden_checklist_token at ${pathLabel}: "${keyMatch[0]}"`);
    }
  }

  const seen = new WeakSet();

  function walk(node, pathLabel) {
    if (node === null || node === undefined) return;
    if (typeof node === 'string') {
      scanText(node, pathLabel);
      return;
    }
    if (typeof node !== 'object') return;
    if (seen.has(node)) return;
    seen.add(node);

    if (Array.isArray(node)) {
      for (let i = 0; i < node.length; i += 1) {
        walk(node[i], `${pathLabel}[${i}]`);
      }
      return;
    }

    for (const [key, val] of Object.entries(node)) {
      const childPath = `${pathLabel}.${key}`;
      if (FORBIDDEN_KEY_SET_LOWER.has(key.toLowerCase())) {
        addViolation(`forbidden_checklist_key at ${childPath}: "${key}"`);
      }
      if (
        (key === 'allowChecklistCounts' ||
          key === 'allowUnlitSlots' ||
          key === 'allowCompletionPercent' ||
          key === 'allowTotalCatalogLeak') &&
        val === true
      ) {
        addViolation(`forbidden_policy_override at ${childPath}: expected false`);
      }
      if (key === 'recordOnlyExperienced' && val === false) {
        addViolation(`forbidden_policy_override at ${childPath}: expected true`);
      }
      if (
        (key === 'locked' && val === true) ||
        (key === 'lit' && val === false) ||
        (key === 'discovered' && val === false) ||
        (key === 'unlocked' && val === false) ||
        (key === 'placeholder' && val === true) ||
        (key === 'isPlaceholder' && val === true) ||
        (key === 'isUnlit' && val === true) ||
        (key === 'isLocked' && val === true) ||
        (key === 'silhouette' && val === true)
      ) {
        addViolation(`forbidden_unexperienced_flag at ${childPath}: ${key}=${String(val)}`);
      }
      walk(val, childPath);
    }
  }

  if (typeof payloadOrHtml === 'string') {
    scanText(payloadOrHtml, 'text');
  } else if (payloadOrHtml && typeof payloadOrHtml === 'object') {
    walk(payloadOrHtml, 'payload');
  }

  return {
    ok: violations.length === 0,
    violations,
  };
}
