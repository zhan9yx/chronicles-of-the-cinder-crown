import { creatureVocabulary } from './CreatureVocabulary.js';
import { motionDNA } from './CreatureMotionDNA.js';

const fields = ['familyId', 'rank', 'specialty', 'form', 'regional'];
const subset = (list, allowed) => Array.isArray(list) && list.length > 0 &&
  new Set(list).size === list.length && Array.from(list).every(key => allowed.includes(key));
const hasOwn = (obj, key) => obj != null && Object.prototype.hasOwnProperty.call(obj, key);
const tupleKey = look => JSON.stringify(fields.map(key => look[key]));
const isPlainTuple = row => row != null && typeof row === 'object' && !Array.isArray(row) &&
  fields.every(key => hasOwn(row, key));
const isValidId = value => typeof value === 'string' && /^[a-z][a-z0-9_]*$/.test(value);

function getLookTable(spec) {
  const table = spec?.family?.lookTable;
  if (!table || typeof table !== 'object' || table.version !== 1 ||
      table.familyId !== spec.family.id || !Array.isArray(table.tiers) ||
      table.tiers.length !== 5 || !Array.isArray(table.looks) || !table.looks.length) {
    return null;
  }
  return table;
}

function regions(spec) {
  const { regional } = spec.family;
  return [...new Set(spec.biomes.map(id => hasOwn(regional, id) ? regional[id] : null))];
}

// Only tier 2 draws a role in specialtyFor. A third growth stage need not have roles.
function specialties(spec, rank) {
  return rank === spec.family.ranks[2] && spec.specialistRoles.length ? spec.specialistRoles : [null];
}

function checkModelSide(table, ranks, forms, looks) {
  const base = table.models?.base;
  const elite = table.models?.elite;
  if (!base || !elite) return { ok: true };
  const baseRanks = new Set(base.ranks);
  const eliteRanks = new Set(elite.ranks);
  const hasBase = ranks.some(r => baseRanks.has(r));
  const hasElite = ranks.some(r => eliteRanks.has(r));
  if (hasBase && hasElite) {
    return { ok: false, reason: 'cross_model_rank_mix', actual: { ranks, forms } };
  }
  const side = hasBase ? base : hasElite ? elite : null;
  if (!side) return { ok: false, reason: 'unsupported_rank', actual: ranks };
  const sideForms = new Set(side.forms);
  if (!forms.every(form => sideForms.has(form))) {
    return { ok: false, reason: 'cross_model_form', actual: { model: side.model, forms } };
  }
  const sideKeys = new Set(side.looks.map(tupleKey));
  const badRow = looks.find(row => !isPlainTuple(row) || !sideKeys.has(tupleKey(row)));
  if (badRow) {
    return { ok: false, reason: 'unreachable_look_tuple', actual: badRow };
  }
  return { ok: true };
}

function checkDeclaredActions(spec, entry) {
  const actions = entry?.availableActions;
  if (!Array.isArray(actions) || !actions.length || !actions.every(isValidId)) {
    return { ok: false, reason: 'invalid_declared_actions', actual: actions ?? null };
  }
  const part = creatureVocabulary.partitionActions(actions);
  if (!part.ok) {
    return {
      ok: false,
      reason: 'unknown_or_duplicate_action',
      actual: { unknown: part.unknown, duplicates: part.duplicates, invalid: part.invalid },
    };
  }
  if (part.aliases.length > 0 || part.primitives.length > 0) {
    return {
      ok: false,
      reason: 'disallowed_action_category',
      actual: { aliases: part.aliases, primitives: part.primitives },
    };
  }
  const baseSet = new Set(part.base);
  const missingSlots = creatureVocabulary.legacySlots.filter(
    key => spec.availableActions.includes(key) && !baseSet.has(key)
  );
  if (missingSlots.length > 0) {
    return { ok: false, reason: 'missing_legacy_slot', actual: missingSlots };
  }
  const missingBase = spec.availableActions.filter(key => !baseSet.has(key));
  if (missingBase.length > 0) {
    return { ok: false, reason: 'missing_required_base_clip', actual: missingBase };
  }
  // Conditional actions and motion variants are validated separately from the 31-key base floor.
  // An extra variant such as alert never rejects a valid entry and never substitutes for a missing clip.
  for (const key of [...part.conditional, ...part.variants]) {
    const meta = creatureVocabulary.get(key);
    if (!meta || !baseSet.has(meta.baseClip)) {
      return { ok: false, reason: 'missing_extra_base_clip', actual: { key, baseClip: meta?.baseClip ?? null } };
    }
  }
  for (const key of part.legacyWrappers) {
    const wrapper = creatureVocabulary.legacyWrappers[key];
    const target = typeof entry.id === 'string' && hasOwn(wrapper?.allowedEntries, entry.id)
      ? wrapper.allowedEntries[entry.id]
      : null;
    if (!target || !baseSet.has(target)) {
      return { ok: false, reason: 'unproven_legacy_wrapper', actual: { key, entryId: entry.id ?? null } };
    }
    const proof = hasOwn(entry.legacyWrappers, key) ? entry.legacyWrappers[key] : null;
    if (proof !== null && (typeof proof !== 'object' || proof.verified !== true || proof.target !== target)) {
      return { ok: false, reason: 'unproven_legacy_wrapper', actual: { key, proof } };
    }
  }
  return { ok: true, part };
}

/**
 * Internal selection rule shared by the catalog and the live resolver. Ordinary, uncoated
 * legacy looks use ranks x forms; when spec.family.lookTable is bound, exact complete tuples
 * from that reachable table govern matching and cross-model pairings are rejected.
 * Explicit nulls matter. Never combine a specialty from one row with a coat from another.
 */
export function declaredLooks(spec, entry) {
  const f = spec.family, binding = entry?.creatureFamily;
  if (binding?.version !== 1 || binding.id !== f.id) throw TypeError('Model family mismatch');
  const { ranks, forms, looks = [] } = binding;
  const table = getLookTable(spec);
  if (table) {
    if (!subset(ranks, table.ranks) || !subset(forms, table.forms)) {
      throw TypeError('Unsupported form or rank');
    }
    if (!Array.isArray(looks)) throw TypeError('Invalid creatureFamily.looks');
    const side = checkModelSide(table, ranks, forms, looks);
    if (!side.ok) {
      const error = TypeError('Unreachable creatureFamily.looks tuple: ' + side.reason);
      error.reason = side.reason;
      error.actual = side.actual;
      throw error;
    }
    const reachableKeys = new Set(table.looks.map(tupleKey));
    for (const row of looks) {
      if (!isPlainTuple(row) || row.familyId !== f.id ||
          !ranks.includes(row.rank) || !forms.includes(row.form) ||
          !reachableKeys.has(tupleKey(row))) {
        throw TypeError('Unreachable creatureFamily.looks tuple');
      }
    }
    return look => isPlainTuple(look) && look.familyId === f.id &&
      ranks.includes(look.rank) && forms.includes(look.form) &&
      reachableKeys.has(tupleKey(look)) &&
      ((look.specialty === null && look.regional === null) ||
        looks.some(row => fields.every(key => row[key] === look[key])));
  }
  if (!subset(ranks, f.ranks) || !subset(forms, f.forms)) throw TypeError('Unsupported form or rank');
  const coats = regions(spec);
  if (!Array.isArray(looks)) throw TypeError('Invalid creatureFamily.looks');
  for (const row of looks) {
    if (!isPlainTuple(row) || row.familyId !== f.id ||
        !ranks.includes(row.rank) || !forms.includes(row.form) ||
        !specialties(spec, row.rank).includes(row.specialty) || !coats.includes(row.regional)) {
      throw TypeError('Unreachable creatureFamily.looks tuple');
    }
  }
  return look => look.familyId === f.id && ranks.includes(look.rank) && forms.includes(look.form) &&
    ((look.specialty === null && look.regional === null) ||
      looks.some(row => fields.every(key => row[key] === look[key])));
}

// Catalog inspection is read-only. Do not construct models or invent handles to certify clips.
// FamilyVisuals checks the actual handle, including the requested LOD, after selection.
function inspectCatalogModel(spec, entry) {
  if (entry?.creatureFamily?.id !== spec.family.id) {
    return { ok: false, reason: 'family_mismatch', actual: entry?.creatureFamily?.id ?? null };
  }
  if (typeof entry.buildVisual !== 'function') {
    return { ok: false, reason: 'missing_build_visual', actual: null };
  }
  if (entry.motionProfile?.archetype !== spec.family.archetype) {
    return { ok: false, reason: 'archetype_mismatch', actual: entry.motionProfile?.archetype ?? null };
  }
  const checkedActions = checkDeclaredActions(spec, entry);
  if (!checkedActions.ok) return checkedActions;
  try {
    motionDNA(entry.motionProfile);
    return { ok: true, matches: declaredLooks(spec, entry) };
  } catch (error) {
    if (error instanceof TypeError || error instanceof RangeError) {
      return { ok: false, reason: error.reason ?? 'invalid_model_metadata', actual: error.actual ?? error.message };
    }
    throw error;
  }
}

function catalogModel(spec, entry) {
  const checked = inspectCatalogModel(spec, entry);
  return checked.ok ? checked.matches : null;
}

/** Report exact declarations only. Runtime degradation never closes a catalog gap. */
export function familyCoverage(spec, entries) {
  const table = getLookTable(spec);
  if (table) {
    const models = [];
    const gaps = [];
    for (const entry of Array.from(entries)) {
      if (entry?.creatureFamily?.id !== spec.family.id) continue;
      const checked = inspectCatalogModel(spec, entry);
      if (checked.ok) {
        models.push(checked.matches);
      } else {
        gaps.push({
          requested: entry.id ?? spec.family.id,
          actual: checked.actual ?? null,
          reason: checked.reason,
        });
      }
    }
    const covered = [];
    const missing = [];
    for (const row of table.looks) {
      const look = {
        familyId: row.familyId,
        rank: row.rank,
        specialty: row.specialty,
        form: row.form,
        regional: row.regional,
      };
      if (models.some(matches => matches(look))) {
        covered.push(look);
      } else {
        missing.push(look);
        gaps.push({ requested: look, actual: null, reason: 'missing_model' });
      }
    }
    return { covered, missing, gaps };
  }
  const models = Array.from(entries, entry => catalogModel(spec, entry)).filter(Boolean);
  const { id: familyId, ranks, forms } = spec.family;
  const coats = regions(spec);
  const covered = [], missing = [];
  for (const rank of ranks) {
    for (const specialty of specialties(spec, rank)) {
      for (const form of forms) {
        for (const regional of coats) {
          const look = { familyId, rank, specialty, form, regional };
          const rows = models.some(matches => matches(look)) ? covered : missing;
          rows.push(look);
        }
      }
    }
  }
  return { covered, missing };
}
