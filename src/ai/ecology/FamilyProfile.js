import { locomotors, motionDNA } from '../../core/creature_motion/CreatureMotionDNA.js';
import { creatureVocabulary } from '../../core/creature_motion/CreatureVocabulary.js';
import { expansionLooks } from './families/ExpansionLooks.js';
import { validateSpecies } from './SpeciesEcology.js';
import { specialtyFor } from './VariantSpawner.js';

const TUPLE_FIELDS = ['familyId', 'rank', 'specialty', 'form', 'regional'];
const DANGEROUS_KEYS = new Set(['__proto__', 'constructor', 'prototype']);
const SELECTION_KEYS = new Set(['actorId', 'roleId', 'tags', 'form', 'regional', 'lookBiomeId', 'specialty']);
const SOCIALS = ['camp', 'pack', 'herd', 'solitary', 'colony', 'domestic'];

const hasOwn = (obj, key) => obj != null && Object.prototype.hasOwnProperty.call(obj, key);
const id = v => typeof v === 'string' && /^[a-z][a-z0-9_]*$/.test(v);
const ids = a => Array.isArray(a) && a.length > 0 && new Set(a).size === a.length && Array.from(a).every(id);
const nullableId = v => v === null || id(v);
const nullableIds = a => Array.isArray(a) && a.length > 0 && new Set(a).size === a.length &&
  Array.from(a).every(nullableId);
const tupleKey = look => JSON.stringify(TUPLE_FIELDS.map(key => look[key]));
const isPlainObject = v => v !== null && typeof v === 'object' && !Array.isArray(v) &&
  (Object.getPrototypeOf(v) === Object.prototype || Object.getPrototypeOf(v) === null);
const hasDangerousOwnKey = obj => {
  for (const key of DANGEROUS_KEYS) if (hasOwn(obj, key)) return true;
  return false;
};

function check(ok, why, detail) {
  if (!ok) {
    const error = TypeError('Creature family: ' + why);
    if (detail) Object.assign(error, detail);
    throw error;
  }
}

function freeze(o) {
  if (o && typeof o === 'object' && !Object.isFrozen(o)) {
    Object.values(o).forEach(freeze);
    Object.freeze(o);
  }
  return o;
}

function isTuple(row, familyId) {
  return isPlainObject(row) && !hasDangerousOwnKey(row) &&
    TUPLE_FIELDS.every(key => hasOwn(row, key)) &&
    row.familyId === familyId && id(row.rank) && nullableId(row.specialty) &&
    id(row.form) && nullableId(row.regional);
}

function validateLookTable(table, familyId, archetype, ranks, forms, regional) {
  check(isPlainObject(table) && !hasDangerousOwnKey(table) && table.version === 1 &&
    table.familyId === familyId, 'invalid look table');
  check(table.archetype === archetype, 'look table archetype', {
    requested: archetype, actual: table.archetype ?? null, reason: 'archetype_mismatch',
  });
  check(Array.isArray(table.tiers) && table.tiers.length === 5, 'look table tiers');
  const tierLookKeys = new Set();
  const activeRanks = [];
  const unionForms = new Set();
  const unionRegionals = new Set();
  for (let i = 0; i < 5; i++) {
    const slot = table.tiers[i];
    if (slot === null) continue;
    check(isPlainObject(slot) && slot.tier === i && id(slot.rank) &&
      (slot.model === 'base' || slot.model === 'elite') &&
      typeof slot.assetId === 'string' && slot.assetId.length > 0 &&
      ids(slot.forms) && slot.forms.includes(slot.defaultForm) &&
      nullableIds(slot.specialties) && slot.specialties.includes(slot.defaultSpecialty) &&
      nullableIds(slot.regionals) && slot.regionals.includes(slot.defaultRegional) &&
      Array.isArray(slot.looks) && slot.looks.length > 0 &&
      isTuple(slot.defaultLook, familyId), 'invalid look table tier ' + i);
    if (slot.roleOutfits !== undefined) {
      check(isPlainObject(slot.roleOutfits) && !hasDangerousOwnKey(slot.roleOutfits), 'invalid roleOutfits');
    }
    const slotKeys = new Set();
    for (const row of slot.looks) {
      check(isTuple(row, familyId) && row.rank === slot.rank &&
        slot.forms.includes(row.form) && slot.specialties.includes(row.specialty) &&
        slot.regionals.includes(row.regional), 'invalid look table tuple');
      const key = tupleKey(row);
      check(!slotKeys.has(key) && !tierLookKeys.has(key), 'duplicate look table tuple');
      slotKeys.add(key);
      tierLookKeys.add(key);
    }
    check(slotKeys.has(tupleKey(slot.defaultLook)), 'unreachable default look');
    activeRanks.push(slot.rank);
    slot.forms.forEach(form => unionForms.add(form));
    slot.regionals.forEach(coat => unionRegionals.add(coat));
  }
  check(activeRanks.length > 0 && ids(activeRanks), 'look table ranks');
  check(Array.isArray(table.looks) && table.looks.length === tierLookKeys.size, 'look table looks');
  const flatKeys = new Set();
  for (const row of table.looks) {
    check(isTuple(row, familyId), 'invalid look table tuple');
    const key = tupleKey(row);
    check(tierLookKeys.has(key) && !flatKeys.has(key), 'look table mismatch');
    flatKeys.add(key);
  }
  check(ids(table.ranks) && table.ranks.length === activeRanks.length &&
    table.ranks.every(r => activeRanks.includes(r)), 'look table rank list');
  check(ids(table.forms) && table.forms.length === unionForms.size &&
    table.forms.every(form => unionForms.has(form)), 'look table form list');
  check(nullableIds(table.regionals) && table.regionals.length === unionRegionals.size &&
    table.regionals.every(coat => unionRegionals.has(coat)), 'look table regional list');
  if (hasOwn(expansionLooks, familyId)) {
    const canonical = expansionLooks[familyId];
    check(canonical.archetype === table.archetype, 'canonical look table archetype');
    check(canonical.looks.every(row => flatKeys.has(tupleKey(row))), 'narrowed expansion look table', {
      requested: canonical.looks.length, actual: flatKeys.size, reason: 'narrowed_look_table',
    });
  }
  check(ranks.length === table.ranks.length && ranks.every(r => table.ranks.includes(r)), 'look table ranks', {
    requested: ranks, actual: table.ranks, reason: 'rank_set_mismatch',
  });
  check(forms.length === table.forms.length && forms.every(form => table.forms.includes(form)), 'look table forms', {
    requested: forms, actual: table.forms, reason: 'form_set_mismatch',
  });
  check(Object.values(regional).every(shape => unionRegionals.has(shape)), 'unreachable regional form', {
    requested: Object.values(regional), actual: [...unionRegionals], reason: 'unreachable_regional',
  });
}

function getLookTable(spec) {
  const table = spec?.family?.lookTable;
  if (!table || typeof table !== 'object' || table.version !== 1 ||
      table.familyId !== spec.family.id || !Array.isArray(table.tiers) ||
      table.tiers.length !== 5 || !Array.isArray(table.looks) || !table.looks.length) {
    return null;
  }
  return table;
}

function readSelection(selection, actorId) {
  if (selection === undefined || selection === null) return null;
  check(isPlainObject(selection) && !hasDangerousOwnKey(selection), 'incompatible selection', {
    requested: selection, actual: null, reason: 'invalid_selection',
  });
  for (const key of Object.keys(selection)) {
    check(SELECTION_KEYS.has(key), 'incompatible selection', {
      requested: key, actual: [...SELECTION_KEYS], reason: 'unknown_selection_key',
    });
  }
  if (selection.actorId !== undefined) {
    check(selection.actorId === actorId, 'incompatible selection actor', {
      requested: selection.actorId, actual: actorId, reason: 'actor_mismatch',
    });
  }
  if (selection.roleId !== undefined && selection.roleId !== null) {
    check(id(selection.roleId), 'incompatible selection role', {
      requested: selection.roleId, actual: null, reason: 'invalid_role_id',
    });
  }
  if (selection.tags !== undefined) {
    check(Array.isArray(selection.tags) && new Set(selection.tags).size === selection.tags.length &&
      selection.tags.every(id), 'incompatible selection tags', {
      requested: selection.tags, actual: null, reason: 'invalid_tags',
    });
  }
  if (selection.form !== undefined && selection.form !== null) {
    check(id(selection.form), 'incompatible selection form', {
      requested: selection.form, actual: null, reason: 'invalid_form',
    });
  }
  if (selection.regional !== undefined) {
    check(nullableId(selection.regional), 'incompatible selection regional', {
      requested: selection.regional, actual: null, reason: 'invalid_regional',
    });
  }
  if (selection.lookBiomeId !== undefined) {
    check(id(selection.lookBiomeId), 'incompatible selection biome', {
      requested: selection.lookBiomeId, actual: null, reason: 'invalid_look_biome',
    });
  }
  if (selection.specialty !== undefined) {
    check(nullableId(selection.specialty), 'incompatible selection specialty', {
      requested: selection.specialty, actual: null, reason: 'invalid_specialty',
    });
  }
  return selection;
}

function readRoleOutfit(slot, roleId) {
  if (!roleId || !slot.roleOutfits || !hasOwn(slot.roleOutfits, roleId)) return null;
  const outfit = slot.roleOutfits[roleId];
  return isPlainObject(outfit) && !hasDangerousOwnKey(outfit) ? outfit : null;
}

function resolveTableLook(spec, table, tier, actorId, biomeId, morphHash, sel) {
  const f = spec.family;
  const slot = tier >= 0 && tier < 5 ? table.tiers[tier] : null;
  check(Boolean(slot), 'incompatible appearance', {
    requested: tier, actual: table.allowedTiers ?? [], reason: 'missing_tier_slot',
  });
  const effectiveBiome = sel?.lookBiomeId !== undefined ? sel.lookBiomeId : biomeId;
  check(spec.biomes.includes(effectiveBiome), 'incompatible appearance', {
    requested: effectiveBiome, actual: spec.biomes, reason: 'unsupported_biome',
  });
  const outfit = readRoleOutfit(slot, sel?.roleId ?? null);

  let specialty;
  if (sel && sel.specialty !== undefined) {
    check(slot.specialties.includes(sel.specialty), 'incompatible appearance specialty', {
      requested: sel.specialty, actual: slot.specialties, reason: 'unreachable_specialty',
    });
    specialty = sel.specialty;
  } else if (outfit && hasOwn(outfit, 'specialty')) {
    check(slot.specialties.includes(outfit.specialty), 'incompatible appearance specialty', {
      requested: outfit.specialty, actual: slot.specialties, reason: 'unreachable_specialty',
    });
    specialty = outfit.specialty;
  } else if (slot.specialties.length === 1) {
    specialty = slot.specialties[0];
  } else {
    const picked = specialtyFor({ specialistRoles: slot.specialties }, 2, actorId);
    specialty = slot.specialties.includes(picked) ? picked : slot.defaultSpecialty;
  }

  let form;
  if (sel && sel.form !== undefined && sel.form !== null) {
    check(slot.forms.includes(sel.form), 'incompatible appearance form', {
      requested: sel.form, actual: slot.forms, reason: 'unreachable_form',
    });
    form = sel.form;
  } else if (outfit && hasOwn(outfit, 'form')) {
    check(slot.forms.includes(outfit.form), 'incompatible appearance form', {
      requested: outfit.form, actual: slot.forms, reason: 'unreachable_form',
    });
    form = outfit.form;
  } else {
    form = slot.forms[parseInt(morphHash, 16) % slot.forms.length];
  }

  let regional;
  const explicitRegional = Boolean((sel && sel.regional !== undefined) || (outfit && hasOwn(outfit, 'regional')));
  if (sel && sel.regional !== undefined) {
    check(slot.regionals.includes(sel.regional), 'incompatible appearance regional', {
      requested: sel.regional, actual: slot.regionals, reason: 'unreachable_regional',
    });
    regional = sel.regional;
  } else if (outfit && hasOwn(outfit, 'regional')) {
    check(slot.regionals.includes(outfit.regional), 'incompatible appearance regional', {
      requested: outfit.regional, actual: slot.regionals, reason: 'unreachable_regional',
    });
    regional = outfit.regional;
  } else {
    const mapped = hasOwn(f.regional, effectiveBiome) ? f.regional[effectiveBiome] : null;
    regional = slot.regionals.includes(mapped) ? mapped : slot.defaultRegional;
  }

  const candidate = { familyId: f.id, rank: slot.rank, specialty, form, regional };
  const exact = slot.looks.find(row => TUPLE_FIELDS.every(key => row[key] === candidate[key]));
  if (exact) return candidate;
  if (!explicitRegional) {
    const fallback = { ...candidate, regional: slot.defaultRegional };
    if (slot.looks.some(row => TUPLE_FIELDS.every(key => row[key] === fallback[key]))) {
      return fallback;
    }
  }
  check(false, 'incompatible appearance tuple', {
    requested: candidate, actual: slot.looks, reason: 'unreachable_look_tuple',
  });
}

function checkModelSide(table, ranks, forms, looks) {
  const base = table.models?.base;
  const elite = table.models?.elite;
  if (!base || !elite) return;
  const baseRanks = new Set(base.ranks);
  const eliteRanks = new Set(elite.ranks);
  const hasBase = ranks.some(r => baseRanks.has(r));
  const hasElite = ranks.some(r => eliteRanks.has(r));
  check(!(hasBase && hasElite), 'unsupported cross-model rank mix', {
    requested: ranks, actual: { base: base.ranks, elite: elite.ranks }, reason: 'cross_model_rank_mix',
  });
  const side = hasBase ? base : hasElite ? elite : null;
  check(Boolean(side), 'unsupported form or rank');
  const sideForms = new Set(side.forms);
  check(forms.every(form => sideForms.has(form)), 'unsupported cross-model form', {
    requested: forms, actual: side.forms, reason: 'cross_model_form',
  });
  const sideKeys = new Set(side.looks.map(tupleKey));
  check(Array.isArray(looks) && looks.every(row => isTuple(row, table.familyId) && sideKeys.has(tupleKey(row))),
    'unreachable look tuple', { reason: 'unreachable_look_tuple' });
}

function buildHandleBinding(entry, handle, baseActions, extraActions) {
  const implementations = new Set(baseActions);
  for (const key of extraActions) implementations.add(key);
  if (handle?.variants?.hearing) implementations.add('hearing');
  if (handle?.variants?.handAction) implementations.add('hand_action');
  if (entry.motionFit?.preset || handle?.motionFit?.preset) {
    implementations.add('fitted_motion');
    implementations.add('posture_cycle');
  }
  if (Array.isArray(handle?.implementations) || handle?.implementations instanceof Set) {
    for (const key of handle.implementations) implementations.add(key);
  }
  return {
    entryId: entry.id,
    archetype: entry.motionProfile?.archetype,
    motionProfile: entry.motionProfile,
    motionFit: handle?.motionFit ?? entry.motionFit,
    variants: handle?.variants,
    availableActions: baseActions,
    implementations: [...implementations],
    ...(handle?.joints ? { joints: handle.joints } : {}),
    ...(handle?.legacyWrappers ? { legacyWrappers: handle.legacyWrappers } : {}),
  };
}

/** One ecological identity per registry card. A role, coat or regional form never creates a species. */
export function bindFamily(spec, definition, registry) {
  const { id: familyId, relation, social, archetype, ranks, forms, regional, habitats, lookTable: rawTable } = definition;
  const card = registry.get(familyId);
  check(id(familyId) && card?.id === familyId && card.kind === 'creature', 'missing creature ' + familyId);
  check(!validateSpecies(spec).length && id(spec.speciesId) && card.species === spec.speciesId, 'unlinked species');
  check(['hostile', 'neutral', 'friendly'].includes(relation), 'relation');
  check(SOCIALS.includes(social), 'social');
  check(id(archetype) && hasOwn(locomotors, archetype), 'archetype');
  check(ids(ranks) && ranks.length <= 5 && ids(forms) && forms.includes('base'), 'ranks/forms');
  check(spec.canParley === undefined || typeof spec.canParley === 'boolean', 'social roles');
  check(social !== 'domestic' || relation !== 'hostile', 'domestic hostility');
  check(social !== 'domestic' || (!spec.canParley && !spec.specialistRoles.length && ranks.length <= 3), 'social roles');
  check(ids(habitats) && habitats.every(h => card.habitats.includes(h)), 'unknown habitat');
  check(regional && Object.getPrototypeOf(regional) === Object.prototype &&
    Object.entries(regional).every(([biome, shape]) => id(biome) && id(shape)), 'regional forms');
  check(ids(spec.biomes), 'runtime biome allowlist');
  check(Object.keys(regional).every(key => spec.biomes.includes(key)), 'unreachable regional form');
  const activities = Object.values(spec.phaseSlots).map(([activity]) => activity);
  activities.push(...Object.values(spec.weatherOverrides));
  if (social === 'camp') activities.push(spec.watch[0]);
  check(activities.every(a => spec.availableActions?.includes(spec.animationMap[a])), 'missing routine clip');
  const lookTable = rawTable !== undefined
    ? rawTable
    : (hasOwn(expansionLooks, familyId) ? expansionLooks[familyId] : undefined);
  if (lookTable !== undefined) {
    validateLookTable(lookTable, familyId, archetype, ranks, forms, regional);
  }
  const family = {
    id: familyId, relation, social, archetype, ranks, forms, regional, habitats,
    ...(lookTable !== undefined ? { lookTable } : {}),
  };
  return freeze(structuredClone({ ...spec, family }));
}

// Host resolves visuals from the persisted appearance and optional verified selection.
export function familyLook(spec, appearance, selection) {
  const { speciesId, tier, actorId, biomeId, morphHash } = appearance ?? {};
  const f = spec?.family;
  check(f && speciesId === spec.speciesId && Number.isInteger(tier) && tier >= 0 &&
    typeof actorId === 'string' && actorId && typeof morphHash === 'string' &&
    /^[a-f0-9]{8}$/.test(morphHash), 'incompatible appearance');
  const sel = readSelection(selection, actorId);
  const table = getLookTable(spec);
  if (table) {
    return resolveTableLook(spec, table, tier, actorId, biomeId, morphHash, sel);
  }
  check(tier < f.ranks.length, 'incompatible appearance', {
    requested: tier, actual: f.ranks.length, reason: 'tier_out_of_range',
  });
  if (!sel) {
    check(spec.biomes.includes(biomeId), 'incompatible appearance', {
      requested: biomeId, actual: spec.biomes, reason: 'unsupported_biome',
    });
    return {
      familyId: f.id,
      rank: f.ranks[tier],
      specialty: specialtyFor(spec, tier, actorId),
      form: f.forms[parseInt(morphHash, 16) % f.forms.length],
      regional: hasOwn(f.regional, biomeId) ? f.regional[biomeId] : null,
    };
  }
  const effectiveBiome = sel.lookBiomeId !== undefined ? sel.lookBiomeId : biomeId;
  check(spec.biomes.includes(effectiveBiome), 'incompatible appearance', {
    requested: effectiveBiome, actual: spec.biomes, reason: 'unsupported_biome',
  });
  const allowedSpecialties = tier === 2 && spec.specialistRoles.length ? spec.specialistRoles : [null];
  const specialty = sel.specialty !== undefined ? sel.specialty : specialtyFor(spec, tier, actorId);
  check(allowedSpecialties.includes(specialty), 'incompatible appearance specialty', {
    requested: specialty, actual: allowedSpecialties, reason: 'unreachable_specialty',
  });
  const form = sel.form !== undefined && sel.form !== null
    ? sel.form
    : f.forms[parseInt(morphHash, 16) % f.forms.length];
  check(f.forms.includes(form), 'incompatible appearance form', {
    requested: form, actual: f.forms, reason: 'unreachable_form',
  });
  const knownCoats = [null, ...Object.values(f.regional)];
  const regional = sel.regional !== undefined
    ? sel.regional
    : (hasOwn(f.regional, effectiveBiome) ? f.regional[effectiveBiome] : null);
  check(knownCoats.includes(regional), 'incompatible appearance regional', {
    requested: regional, actual: knownCoats, reason: 'unreachable_regional',
  });
  return { familyId: f.id, rank: f.ranks[tier], specialty, form, regional };
}

// Author a single optional blueprint per pack model. Validate base clips separately from conditional/variant extras.
export function checkFamilyModel(spec, entry, handle) {
  const f = spec.family, binding = entry.creatureFamily;
  check(f && binding?.id === f.id && binding.version === 1, 'model family mismatch');
  check(entry.motionProfile?.archetype === f.archetype && typeof handle?.animate === 'function', 'locomotor mismatch');
  motionDNA(entry.motionProfile);
  check(ids(binding.ranks) && binding.ranks.every(k => f.ranks.includes(k)) &&
    ids(binding.forms) && binding.forms.every(k => f.forms.includes(k)), 'unsupported form or rank');
  const table = getLookTable(spec);
  if (table) {
    checkModelSide(table, binding.ranks, binding.forms, binding.looks ?? []);
  }
  const actions = entry.availableActions, clips = handle?.availableActions;
  check(ids(actions), 'missing declared clip');
  const part = creatureVocabulary.partitionActions(actions);
  check(part.ok && part.aliases.length === 0 && part.primitives.length === 0, 'missing declared clip');
  const baseSet = new Set(part.base);
  // Check legacy 5-slot floor and required species clips strictly against the 31-key base set.
  check(creatureVocabulary.legacySlots.every(k => !spec.availableActions.includes(k) || baseSet.has(k)),
    'missing declared clip');
  check(spec.availableActions.every(k => baseSet.has(k)), 'missing declared clip');
  const extras = [...part.conditional, ...part.variants];
  for (const key of extras) {
    const meta = creatureVocabulary.get(key);
    check(Boolean(meta && baseSet.has(meta.baseClip)), 'missing declared clip');
  }
  for (const key of part.legacyWrappers) {
    const wrapper = creatureVocabulary.legacyWrappers[key];
    const target = typeof entry.id === 'string' && hasOwn(wrapper?.allowedEntries, entry.id)
      ? wrapper.allowedEntries[entry.id]
      : null;
    check(Boolean(target && baseSet.has(target)), 'missing declared clip');
    const entryProof = hasOwn(entry.legacyWrappers, key) ? entry.legacyWrappers[key] : null;
    if (entryProof !== null) {
      check(isPlainObject(entryProof) && entryProof.verified === true && entryProof.target === target,
        'missing declared clip');
    }
  }
  check(Array.isArray(clips), 'missing model clip');
  const clipSet = new Set(clips);
  const declaredSlots = creatureVocabulary.legacySlots.filter(k => baseSet.has(k));
  check(declaredSlots.every(k => clipSet.has(k)), 'missing model clip');
  check(part.base.every(k => clipSet.has(k)), 'missing model clip');
  // Verify declared conditional/variant extras against the vocabulary without rejecting the model
  // when an optional extra is unsupported on this handle; keep legacy wrappers proof-checked.
  if (extras.length > 0 || part.legacyWrappers.length > 0) {
    const vocabBinding = buildHandleBinding(entry, handle, part.base, extras);
    const fatalReasons = new Set(['dangerous_key', 'override_shadows_standard', 'alias_cycle', 'unknown_action']);
    for (const key of extras) {
      const res = creatureVocabulary.resolve({ key, binding: vocabBinding });
      check(res.ok || !fatalReasons.has(res.reason), 'missing model clip');
    }
    for (const key of part.legacyWrappers) {
      if (handle?.legacyWrappers !== undefined) {
        const proof = creatureVocabulary.verifyLegacyWrapper(key, vocabBinding);
        check(proof.ok, 'missing model clip');
      }
    }
  }
  return true;
}
