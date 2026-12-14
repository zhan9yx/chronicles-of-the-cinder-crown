/**
 * @file src/worldgen/birth/BirthplaceResolver.js
 * Deterministic seed-driven birthplace resolver & WeakMap draft-seed bridge (W6-B6).
 *
 * Responsibilities:
 * - Resolves `(seed, raceId, subraceId, classId, originId, allegianceFactionId, birthMode, homelandId)`
 *   against the live `MacroWorldGraph` for `seed`, selecting an authentic cultural
 *   settlement or safe free-roam settlement across the continent and verifying its
 *   standing coordinates via `SpawnSafetyValidator`.
 * - Caches per-seed candidate site indices on top of `getSharedMacroWorldGraph(seed)`
 *   so repeated queries on the same seed complete in sub-millisecond time.
 * - Provides `previewHomelandChoice(...)` for instant (< 0.05ms, zero graph build)
 *   Creator Step 4 UI feedback.
 * - Provides `registerDraftWorldContext` / `getDraftWorldContext` (`WeakMap`) so
 *   `CampaignDraft.getSnapshot()` -> `CharacterFactory.create(snap.character)` in
 *   read-only `src/main.js` carries the campaign `seed` without polluting `CharacterDraft`.
 */

import { getSharedMacroWorldGraph } from '../../world/MacroWorldGraph.js';
import {
  BIRTH_MODES,
  DEFAULT_BIRTH_MODE,
  HOMELAND_CATALOG,
  getHomelandById,
  listSelectableHomelands,
  normalizeBirthMode,
  resolveCanonicalRaceDisplayZh,
  resolveOriginTitleZh,
  resolveRecommendedHomelandProfile,
} from './HomelandRegistry.js';
import { findSafeSettlementSpawn, validateSpawnCandidate } from './SpawnSafetyValidator.js';
import { generateStartingOpportunities } from './StartingOpportunityGenerator.js';
import { createStartingRegionContext } from './StartingRegionContext.js';

export const DEFAULT_BIRTH_RESOLVER_SEED = 'CINDER-2026-HORIZON';

/**
 * Zero-pollution WeakMap linking a `CharacterDraft` snapshot object emitted by
 * `CampaignDraft.getSnapshot()` / `CampaignDraft.toCharacterDraft()` back to its
 * owning campaign `{ seed, generatorVersion, worldPresetId, difficultyId }`.
 */
const _DRAFT_WORLD_CONTEXT = new WeakMap();

/**
 * Zero-pollution WeakMap linking a finalized `CharacterRecord` to its resolved
 * `BirthplaceResolution` (`startingRegionContext`, `homeland`, `safetyReport`).
 */
const _CHARACTER_BIRTH_CONTEXT = new WeakMap();

/**
 * Bounded LRU cache of pre-indexed candidate sites per normalized seed string.
 */
const _SEED_CANDIDATE_CACHE = new Map();
const MAX_CACHED_BIRTH_SEEDS = 8;

export function registerDraftWorldContext(characterDraftObj, worldContext = {}) {
  if (!characterDraftObj || typeof characterDraftObj !== 'object') {
    return characterDraftObj;
  }
  if (typeof worldContext.seed === 'string' && worldContext.seed.trim()) {
    _DRAFT_WORLD_CONTEXT.set(characterDraftObj, {
      seed: worldContext.seed.trim(),
      generatorVersion: Number.isInteger(worldContext.generatorVersion)
        ? worldContext.generatorVersion
        : 2,
      worldPresetId: worldContext.worldPresetId || 'standard_continent',
      difficultyId: worldContext.difficultyId || 'balanced',
    });
  }
  return characterDraftObj;
}

export function getDraftWorldContext(characterDraftObj) {
  if (!characterDraftObj || typeof characterDraftObj !== 'object') {
    return null;
  }
  return _DRAFT_WORLD_CONTEXT.get(characterDraftObj) || null;
}

export function registerCharacterBirthContext(characterRecord, birthResolution) {
  if (characterRecord && typeof characterRecord === 'object' && birthResolution) {
    _CHARACTER_BIRTH_CONTEXT.set(characterRecord, birthResolution);
  }
  return characterRecord;
}

export function getCharacterBirthContext(characterRecord) {
  if (!characterRecord || typeof characterRecord !== 'object') {
    return null;
  }
  return _CHARACTER_BIRTH_CONTEXT.get(characterRecord) || null;
}

function hashUint32(text) {
  let h = 0x811c9dc5;
  const s = String(text || '');
  for (let i = 0; i < s.length; i += 1) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}

function getOrBuildSeedSiteIndex(seed) {
  const cleanSeed =
    typeof seed === 'string' && seed.trim() ? seed.trim() : DEFAULT_BIRTH_RESOLVER_SEED;

  if (_SEED_CANDIDATE_CACHE.has(cleanSeed)) {
    const cached = _SEED_CANDIDATE_CACHE.get(cleanSeed);
    _SEED_CANDIDATE_CACHE.delete(cleanSeed);
    _SEED_CANDIDATE_CACHE.set(cleanSeed, cached);
    return cached;
  }

  const graph = getSharedMacroWorldGraph(cleanSeed);
  const rawSites = [
    ...(Array.isArray(graph.macroSettlementPlacements) ? graph.macroSettlementPlacements : []),
    ...(Array.isArray(graph.neutralFactionEnclaves) ? graph.neutralFactionEnclaves : []),
  ];

  // Also include safe walled town anchor_high_town (and anchor_mill_gorge ONLY for explicit custom opt-in)
  if (Array.isArray(graph.anchors)) {
    for (const anc of graph.anchors) {
      if (anc.id === 'anchor_high_town') {
        rawSites.push({
          id: anc.id,
          nameZh: anc.nameZh,
          tier: 'walled_town',
          subtype: 'walled_town',
          polityId: 'polity_emeraldbough',
          kingdomId: 'kingdom_crowncrag_east',
          macroZone: 'rolling_hills',
          x: anc.x,
          y: anc.baseY ?? 7,
          z: anc.z,
          radius: anc.radius || 52,
        });
      } else if (anc.id === 'anchor_mill_gorge') {
        rawSites.push({
          id: anc.id,
          nameZh: anc.nameZh,
          tier: 'waystation',
          subtype: 'waystation',
          polityId: 'polity_morningstar',
          kingdomId: 'kingdom_greyharbor_south',
          macroZone: 'river_network',
          x: anc.x,
          y: anc.baseY ?? 6,
          z: anc.z,
          radius: anc.radius || 40,
          isLegacyMillGorge: true,
        });
      }
    }
  }

  // Pre-verify safe Lv.1 sites once per seed so 17x8 lookups are O(1)!
  const verifiedSafeSites = [];
  let legacyMillGorgeSite = null;

  for (const site of rawSites) {
    if (site.isLegacyMillGorge || site.id === 'anchor_mill_gorge') {
      const customCheck = findSafeSettlementSpawn(graph, site, {
        seed: cleanSeed,
        salt: 'mill_gorge_custom',
        allowMillGorgeCustom: true,
      });
      if (customCheck.ok) {
        legacyMillGorgeSite = { site, baseSpawn: customCheck };
      }
      continue;
    }

    const probe = findSafeSettlementSpawn(graph, site, {
      seed: cleanSeed,
      salt: 'site_baseline',
      allowMillGorgeCustom: false,
    });
    if (probe.ok) {
      verifiedSafeSites.push({
        site,
        baseSpawn: probe,
      });
    }
  }

  const labyrinths = Array.isArray(graph.labyrinthSurfaceEntrances)
    ? graph.labyrinthSurfaceEntrances
    : [];

  const entry = {
    seed: cleanSeed,
    graph,
    verifiedSafeSites,
    legacyMillGorgeSite,
    labyrinths,
  };

  while (_SEED_CANDIDATE_CACHE.size >= MAX_CACHED_BIRTH_SEEDS) {
    const oldest = _SEED_CANDIDATE_CACHE.keys().next().value;
    _SEED_CANDIDATE_CACHE.delete(oldest);
  }
  _SEED_CANDIDATE_CACHE.set(cleanSeed, entry);
  return entry;
}

function findNearestLabyrinthGateId(labyrinths, pos) {
  if (!Array.isArray(labyrinths) || labyrinths.length === 0 || !pos) return null;
  let bestId = null;
  let bestDist = Infinity;
  for (const lab of labyrinths) {
    const d = Math.hypot((pos.x || 0) - (lab.x || 0), (pos.z || 0) - (lab.z || 0));
    if (d < bestDist) {
      bestDist = d;
      bestId = lab.id;
    }
  }
  return bestId;
}

/**
 * Scores a verified settlement against the target homeland & character origin
 * following V20 Blueprint Section 3.4:
 *   score = culturalFit*30 + originFit*20 + localOpportunity*18 + transportAccess*12 + scenicQuality*10 + seedVariation*10
 */
function scoreSettlementForHomeland(candidate, homeland, preferredTiers, variationKey) {
  const { site, baseSpawn } = candidate;
  let culturalFit = 0;
  const preferredIdIndex = homeland.preferredSettlementIds.indexOf(site.id);
  if (preferredIdIndex !== -1) {
    culturalFit = 1.0 - preferredIdIndex * 0.08;
  } else if (site.polityId && site.polityId === homeland.polityId) {
    culturalFit = 0.78;
  } else if (site.kingdomId && site.kingdomId === homeland.macroKingdomId) {
    culturalFit = 0.62;
  }

  let originFit = 0.35;
  const siteArchetypes = [site.tier, site.subtype, site.settlementType].filter(Boolean);
  if (Array.isArray(preferredTiers) && siteArchetypes.some((t) => preferredTiers.includes(t))) {
    originFit = 1.0;
  } else if (siteArchetypes.some((t) => homeland.preferredSettlementArchetypes.includes(t))) {
    originFit = 0.72;
  }

  const localOpportunity =
    site.tier === 'royal_capital' ? 0.95 : site.tier === 'medium_town' ? 0.9 : 0.82;
  const transportAccess = Math.min(1.0, 0.55 + Number(baseSpawn.report?.roadFactor || 0) * 0.45);
  const scenicQuality = homeland.preferredBiomes.includes(site.macroZone) ? 0.95 : 0.65;
  const seedVariation = (hashUint32(`${variationKey}:${site.id}`) % 1000) / 1000;

  return (
    culturalFit * 30 +
    originFit * 20 +
    localOpportunity * 18 +
    transportAccess * 12 +
    scenicQuality * 10 +
    seedVariation * 10
  );
}

/**
 * Fast, zero-world-build preview of homeland recommendation and selectable homelands
 * for Creator UI Step 4 (`CampaignDraft.getBirthplacePreview()`).
 */
export function previewHomelandChoice({
  seed = DEFAULT_BIRTH_RESOLVER_SEED,
  raceId = 'human',
  subraceId = null,
  classId = 'fighter',
  originId = 'origin_border_hunter',
  allegianceFactionId = null,
  birthMode = DEFAULT_BIRTH_MODE,
  homelandId = null,
  resolveExactCoordinates = false,
} = {}) {
  const normalizedMode = normalizeBirthMode(birthMode);
  const rec = resolveRecommendedHomelandProfile({
    raceId,
    subraceId,
    originId,
    allegianceFactionId,
  });

  let activeHomeland = rec.homeland;
  if (normalizedMode === 'custom_homeland' && homelandId) {
    activeHomeland = getHomelandById(homelandId) || rec.homeland;
  } else if (normalizedMode === 'random_anywhere') {
    const pool = HOMELAND_CATALOG.filter((h) => h.allowInRandomAnywhere);
    const idx =
      hashUint32(`${seed}:${raceId}:${subraceId || ''}:${originId}:${classId}:random`) %
      pool.length;
    activeHomeland = pool[idx];
  }

  const previewOps = generateStartingOpportunities({
    homelandId: activeHomeland.homelandId,
    settlementId: activeHomeland.preferredSettlementIds[0] || activeHomeland.homelandId,
    settlementNameZh: activeHomeland.nameZh,
    originId: rec.originId,
    classId,
  });

  if (resolveExactCoordinates) {
    const full = resolveBirthplace({
      seed,
      raceId,
      subraceId,
      classId,
      originId,
      allegianceFactionId,
      birthMode: normalizedMode,
      homelandId,
    });
    return {
      birthMode: normalizedMode,
      availableBirthModes: BIRTH_MODES,
      recommendedHomelandId: rec.homelandId,
      recommendedHomelandNameZh: rec.homeland.nameZh,
      recommendedRegionNameZh: rec.homeland.regionNameZh,
      recommendedPolityNameZh: rec.homeland.polityNameZh,
      activeHomelandId: full.homeland.homelandId,
      activeHomelandNameZh: full.homeland.nameZh,
      activePolityNameZh: full.homeland.polityNameZh,
      activeRegionNameZh: full.homeland.regionNameZh,
      settlementNameZh: full.startingRegionContext.settlementNameZh,
      spawnWorldPos: full.spawnWorldPos,
      culturalReasonZh: rec.culturalReasonZh,
      summaryZh: full.homeland.summaryZh,
      startingOpportunities: full.startingRegionContext.startingOpportunities,
      selectableHomelands: listSelectableHomelands().map((h) => ({
        homelandId: h.homelandId,
        nameZh: h.nameZh,
        polityId: h.polityId,
        polityNameZh: h.polityNameZh,
        regionNameZh: h.regionNameZh,
        summaryZh: h.summaryZh,
      })),
    };
  }

  return {
    birthMode: normalizedMode,
    availableBirthModes: BIRTH_MODES,
    recommendedHomelandId: rec.homelandId,
    recommendedHomelandNameZh: rec.homeland.nameZh,
    recommendedRegionNameZh: rec.homeland.regionNameZh,
    recommendedPolityNameZh: rec.homeland.polityNameZh,
    activeHomelandId: activeHomeland.homelandId,
    activeHomelandNameZh: activeHomeland.nameZh,
    activePolityNameZh: activeHomeland.polityNameZh,
    activeRegionNameZh: activeHomeland.regionNameZh,
    culturalReasonZh: rec.culturalReasonZh,
    summaryZh: activeHomeland.summaryZh,
    startingOpportunities: previewOps.startingOpportunities,
    selectableHomelands: listSelectableHomelands().map((h) => ({
      homelandId: h.homelandId,
      nameZh: h.nameZh,
      polityId: h.polityId,
      polityNameZh: h.polityNameZh,
      regionNameZh: h.regionNameZh,
      summaryZh: h.summaryZh,
    })),
  };
}

/**
 * Authoritative seed-driven birthplace & StartingRegionContext resolver.
 */
export function resolveBirthplace({
  seed,
  worldSeed = null,
  generatorVersion = 2,
  raceId = 'human',
  subraceId = null,
  classId = 'fighter',
  originId = 'origin_border_hunter',
  allegianceFactionId = null,
  birthMode = DEFAULT_BIRTH_MODE,
  homelandId = null,
  homelandChoice = null,
  exclusionBoxes = null,
} = {}) {
  const rawSeed =
    typeof seed === 'string' && seed.trim()
      ? seed.trim()
      : typeof worldSeed === 'string' && worldSeed.trim()
        ? worldSeed.trim()
        : DEFAULT_BIRTH_RESOLVER_SEED;
  const cleanSeed = rawSeed;
  const effectiveBirthMode =
    homelandChoice && typeof homelandChoice === 'object' && homelandChoice.mode
      ? homelandChoice.mode
      : birthMode;
  const effectiveHomelandId =
    homelandChoice && typeof homelandChoice === 'object' && homelandChoice.homelandId
      ? homelandChoice.homelandId
      : homelandId;
  const normalizedMode = normalizeBirthMode(effectiveBirthMode);
  homelandId = effectiveHomelandId;
  const rec = resolveRecommendedHomelandProfile({
    raceId,
    subraceId,
    originId,
    allegianceFactionId,
  });

  const index = getOrBuildSeedSiteIndex(cleanSeed);
  const allowMillGorgeCustom =
    normalizedMode === 'custom_homeland' && homelandId === 'homeland_mill_gorge_inn';

  let chosenHomeland = rec.homeland;
  let chosenSiteEntry = null;

  if (allowMillGorgeCustom && index.legacyMillGorgeSite) {
    chosenHomeland = getHomelandById('homeland_mill_gorge_inn');
    chosenSiteEntry = index.legacyMillGorgeSite;
  } else if (normalizedMode === 'random_anywhere') {
    const safePool = index.verifiedSafeSites;
    const hash = hashUint32(
      `${cleanSeed}:random_anywhere:${raceId}:${subraceId || ''}:${originId}:${classId}:${allegianceFactionId || ''}`
    );
    chosenSiteEntry = safePool[hash % safePool.length];
    // Match the chosen random settlement back to its closest cultural homeland descriptor
    chosenHomeland =
      HOMELAND_CATALOG.find(
        (h) =>
          h.allowInRandomAnywhere &&
          h.preferredSettlementIds.includes(chosenSiteEntry.site.id)
      ) ||
      HOMELAND_CATALOG.find(
        (h) =>
          h.allowInRandomAnywhere &&
          (h.polityId === chosenSiteEntry.site.polityId ||
            h.macroKingdomId === chosenSiteEntry.site.kingdomId)
      ) ||
      rec.homeland;
  } else {
    if (normalizedMode === 'custom_homeland' && homelandId) {
      const explicit = getHomelandById(homelandId);
      if (explicit && explicit.homelandId !== 'homeland_mill_gorge_inn') {
        chosenHomeland = explicit;
      }
    }

    const variationKey = `${cleanSeed}:${chosenHomeland.homelandId}:${raceId}:${subraceId || ''}:${originId}`;
    let bestScore = -Infinity;
    for (const candidate of index.verifiedSafeSites) {
      const s = scoreSettlementForHomeland(
        candidate,
        chosenHomeland,
        rec.preferredSettlementArchetypes,
        variationKey
      );
      if (s > bestScore) {
        bestScore = s;
        chosenSiteEntry = candidate;
      }
    }
  }

  // Refine exact character-specific plaza/street spawn around the chosen settlement
  const fineSpawn = findSafeSettlementSpawn(index.graph, chosenSiteEntry.site, {
    seed: cleanSeed,
    salt: `${raceId}:${subraceId || ''}:${originId}:${classId}:${normalizedMode}`,
    allowMillGorgeCustom,
    exclusionBoxes,
  });

  const finalSpawn = fineSpawn.ok ? fineSpawn : chosenSiteEntry.baseSpawn;
  const safetyCheck = validateSpawnCandidate(
    index.graph,
    finalSpawn.position.x,
    finalSpawn.position.z,
    { allowMillGorgeCustom, exclusionBoxes }
  );

  const raceDisplayZh = resolveCanonicalRaceDisplayZh(raceId, subraceId);
  const originTitleZh = resolveOriginTitleZh(originId);
  const { acquaintance, startingOpportunities } = generateStartingOpportunities({
    homelandId: chosenHomeland.homelandId,
    settlementId: chosenSiteEntry.site.id,
    settlementNameZh: chosenSiteEntry.site.nameZh,
    originId: rec.originId,
    classId,
  });

  const nearestDungeonGateId = findNearestLabyrinthGateId(index.labyrinths, finalSpawn.position);

  const startingRegionContext = createStartingRegionContext({
    homeland: chosenHomeland,
    birthMode: normalizedMode,
    settlement: chosenSiteEntry.site,
    spawnWorldPos: finalSpawn.position,
    facingYaw: finalSpawn.facingYaw,
    nearestDungeonGateId,
    raceDisplayZh,
    originTitleZh,
    acquaintance,
    startingOpportunities,
  });

  const plazaCenterX = Number((chosenSiteEntry.site.x ?? finalSpawn.position.x).toFixed(2));
  const plazaCenterZ = Number((chosenSiteEntry.site.z ?? finalSpawn.position.z).toFixed(2));
  const plazaCenterY = Number((chosenSiteEntry.site.y ?? finalSpawn.position.y).toFixed(2));
  const distanceFromPlazaCenterM = Number(
    Math.hypot(finalSpawn.position.x - plazaCenterX, finalSpawn.position.z - plazaCenterZ).toFixed(2)
  );
  if (startingRegionContext && startingRegionContext.spawn) {
    startingRegionContext.plazaCenterWorldPos = { x: plazaCenterX, y: plazaCenterY, z: plazaCenterZ };
    startingRegionContext.distanceFromPlazaCenterM = distanceFromPlazaCenterM;
  }

  return {
    seed: cleanSeed,
    generatorVersion,
    birthMode: normalizedMode,
    homelandId: chosenHomeland.homelandId,
    homeland: chosenHomeland,
    settlement: chosenSiteEntry.site,
    plazaCenterWorldPos: { x: plazaCenterX, y: plazaCenterY, z: plazaCenterZ },
    distanceFromPlazaCenterM,
    spawnWorldPos: { ...finalSpawn.position },
    facingYaw: finalSpawn.facingYaw,
    safetyReport: safetyCheck,
    startingRegionContext,
  };
}

export function clearBirthplaceResolverCache() {
  _SEED_CANDIDATE_CACHE.clear();
}
