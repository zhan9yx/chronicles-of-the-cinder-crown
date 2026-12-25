/**
 * @file src/ai/ecology/families/ExpansionLooks.js
 * Pure, deeply frozen reachability table for the 21 expansion creature families
 * authored in `pack_fauna_creature_families_expansion` (40 modules: 19 base + elite pairs, 2 base-only).
 *
 * Production AI never imports asset packs directly. Each family entry enumerates
 * exact, complete 5-tuples `{ familyId, rank, specialty, form, regional }` with
 * explicit `null` values, verified against:
 * - each descriptor's `creatureFamily` (`ranks`, `forms`, `looks`),
 * - `FamilyCoverage.declaredLooks` matching semantics, and
 * - each model's `resolveLook` / `normalizeLook` function.
 *
 * Rules:
 * - Never take a cross-model (`base` x `elite`) or cross-tier cartesian product.
 *   `models.*.regionals` and `models.*.specialties` are unions across that model's
 *   tiers; always resolve exact rows from `tiers[tier].looks` or `looks`.
 * - Tuples present only in `variantMatrix.looks` and omitted from `creatureFamily.looks`
 *   (rejected by `declaredLooks`) are excluded and reported in `gaps`.
 * - On elite `specialist` ranks that declare explicit legacy specialties, implicit
 *   `specialty: null` ordinary rows are excluded (absent from both `creatureFamily.looks`
 *   and `variantMatrix.looks`) and reported in `gaps`.
 * - `roleOutfits` stays empty until verified role-to-outfit bindings exist; never
 *   infer outfits from weapon or form names.
 *
 * Consumers: WP-21K (VariantSpawner, FamilyProfile, FamilyCoverage),
 * WP-21T (ExpansionFamilies, FamilyCatalog), WP-21Z (EvolutionTransaction),
 * WP-21AB (FamilyVisuals, FamilyRuntime), WP-21AC/AD/AE.
 */

const PACK_ID = 'pack_fauna_creature_families_expansion';
const TUPLE_FIELDS = Object.freeze(['familyId', 'rank', 'specialty', 'form', 'regional']);
const IDENT = /^[a-z][a-z0-9_]*$/;
const EMPTY_OBJECT = Object.freeze({});

function freeze(value) {
  if (value && typeof value === 'object' && !Object.isFrozen(value)) {
    Object.values(value).forEach(freeze);
    Object.freeze(value);
  }
  return value;
}

function check(ok, message) {
  if (!ok) throw new TypeError('ExpansionLooks: ' + message);
}

function unique(list) {
  return [...new Set(list)];
}

function tupleKey(look) {
  return JSON.stringify(TUPLE_FIELDS.map((field) => look[field]));
}

function makeTuple(familyId, rank, specialty, form, regional) {
  check(IDENT.test(familyId), 'invalid familyId ' + String(familyId));
  check(IDENT.test(rank), 'invalid rank ' + String(rank));
  check(specialty === null || IDENT.test(specialty), 'invalid specialty ' + String(specialty));
  check(IDENT.test(form), 'invalid form ' + String(form));
  check(regional === null || IDENT.test(regional), 'invalid regional ' + String(regional));
  return Object.freeze({ familyId, rank, specialty, form, regional });
}

function buildTierLooks(familyId, rank, specialties, forms, regionals) {
  const rows = [];
  for (const specialty of specialties) {
    for (const form of forms) {
      for (const regional of regionals) {
        rows.push(makeTuple(familyId, rank, specialty, form, regional));
      }
    }
  }
  return rows;
}

function buildModel(familyId, side, rawModel, tierEntries) {
  const assetId = `cfam_${familyId}_${side}`;
  const tiers = tierEntries.map((entry) => entry.tier);
  const ranks = tierEntries.map((entry) => entry.rank);
  const forms = [...rawModel.forms];
  const defaultForm = rawModel.defaultForm ?? forms[0];
  check(forms.includes(defaultForm), `${assetId} defaultForm not in forms`);
  const specialties = unique(tierEntries.flatMap((entry) => entry.specialties).filter((v) => v !== null));
  const regionals = unique(tierEntries.flatMap((entry) => entry.regionals));
  const defaultRank = rawModel.defaultRank ?? ranks[0];
  const defaultTier = tierEntries.find((entry) => entry.rank === defaultRank);
  check(Boolean(defaultTier), `${assetId} defaultRank not in ranks`);
  const defaultSpecialty = defaultTier.specialties.includes(null) ? null : defaultTier.specialties[0];
  const defaultRegional = defaultTier.regionals.includes(null) ? null : defaultTier.regionals[0];
  const defaultLook = makeTuple(familyId, defaultRank, defaultSpecialty, defaultForm, defaultRegional);
  const looks = tierEntries.flatMap((entry) => entry.looks);
  check(
    looks.some((row) => tupleKey(row) === tupleKey(defaultLook)),
    `${assetId} defaultLook must be reachable`
  );
  return {
    assetId,
    model: side,
    tiers,
    ranks,
    forms,
    defaultForm,
    specialties,
    regionals,
    defaultLook,
    explicitLookCount: rawModel.explicitLookCount,
    looks,
  };
}

function makeGap(assetId, code, requested, actual, detail) {
  check(assetId === null || typeof assetId === 'string', 'invalid gap assetId');
  check(IDENT.test(code), 'invalid gap code ' + String(code));
  check(requested !== undefined && actual !== undefined, 'gap requested/actual must not be undefined');
  check(typeof detail === 'string' && detail.length > 0, 'gap detail required');
  return { assetId, code, requested, actual, detail };
}

function defineFamily({ familyId, archetype, commonActions, base, elite = null, tierSpecs, extraGaps = [] }) {
  check(IDENT.test(familyId), 'invalid familyId ' + String(familyId));
  check(Array.isArray(tierSpecs) && tierSpecs.length === 5, `${familyId} requires 5 tier slots`);

  const sortedActions = unique([...commonActions]).sort();
  check(sortedActions.length === commonActions.length, `${familyId} duplicate commonActions`);

  const tiers = tierSpecs.map((slot, tier) => {
    if (slot === null) return null;
    check(slot.model === 'base' || slot.model === 'elite', `${familyId} tier ${tier} invalid model`);
    const rawModel = slot.model === 'base' ? base : elite;
    check(Boolean(rawModel), `${familyId} tier ${tier} references absent ${slot.model} model`);
    const forms = [...rawModel.forms];
    const defaultForm = rawModel.defaultForm ?? forms[0];
    const specialties = [...slot.specialties];
    const regionals = [...slot.regionals];
    check(specialties.length > 0 && unique(specialties).length === specialties.length, `${familyId} tier ${tier} specialties`);
    check(regionals.length > 0 && unique(regionals).length === regionals.length, `${familyId} tier ${tier} regionals`);
    const looks = buildTierLooks(familyId, slot.rank, specialties, forms, regionals);
    const defaultSpecialty = specialties[0];
    const defaultRegional = regionals.includes(null) ? null : regionals[0];
    const defaultLook = makeTuple(familyId, slot.rank, defaultSpecialty, defaultForm, defaultRegional);
    check(looks.some((row) => tupleKey(row) === tupleKey(defaultLook)), `${familyId} tier ${tier} defaultLook`);
    return {
      tier,
      rank: slot.rank,
      model: slot.model,
      assetId: `cfam_${familyId}_${slot.model}`,
      rollable: true,
      requiresUniqueApproval: tier === 4,
      forms,
      defaultForm,
      specialties,
      defaultSpecialty,
      regionals,
      defaultRegional,
      roleOutfits: EMPTY_OBJECT,
      defaultLook,
      looks,
    };
  });

  const activeTiers = tiers.filter(Boolean);
  const baseTiers = activeTiers.filter((entry) => entry.model === 'base');
  const eliteTiers = activeTiers.filter((entry) => entry.model === 'elite');
  check(baseTiers.length > 0, `${familyId} needs base tiers`);
  if (elite !== null) {
    check(eliteTiers.length > 0, `${familyId} needs elite tiers`);
  } else {
    check(eliteTiers.length === 0, `${familyId} elite tiers without elite model`);
  }

  const baseModel = buildModel(familyId, 'base', base, baseTiers);
  const eliteModel = elite !== null ? buildModel(familyId, 'elite', elite, eliteTiers) : null;

  const sharedRanks = eliteModel ? baseModel.ranks.filter((rank) => eliteModel.ranks.includes(rank)) : [];
  check(sharedRanks.length === 0, `${familyId} base and elite ranks must be disjoint`);

  const eliteForms = eliteModel ? eliteModel.forms : [];
  const sharedForms = baseModel.forms.filter((form) => eliteForms.includes(form));
  const baseOnlyForms = baseModel.forms.filter((form) => !eliteForms.includes(form));
  const eliteOnlyForms = eliteForms.filter((form) => !baseModel.forms.includes(form));
  const baseCoats = baseModel.regionals.filter((coat) => coat !== null);
  const eliteCoats = eliteModel ? eliteModel.regionals.filter((coat) => coat !== null) : [];
  const sharedRegionals = baseCoats.filter((coat) => eliteCoats.includes(coat));
  const baseOnlyRegionals = baseCoats.filter((coat) => !eliteCoats.includes(coat));
  const eliteOnlyRegionals = eliteCoats.filter((coat) => !baseCoats.includes(coat));
  const gapTiers = tiers.flatMap((entry, index) => (entry === null ? [index] : []));

  const boundary = {
    baseMaxTier: baseTiers[baseTiers.length - 1].tier,
    eliteMinTier: eliteTiers.length ? eliteTiers[0].tier : null,
    gapTiers,
    sharedRanks,
    sharedForms,
    baseOnlyForms,
    eliteOnlyForms,
    sharedRegionals,
    baseOnlyRegionals,
    eliteOnlyRegionals,
    baseHasDefaultBaseForm: baseModel.forms.includes('base'),
  };

  const looks = eliteModel ? [...baseModel.looks, ...eliteModel.looks] : [...baseModel.looks];
  check(unique(looks.map(tupleKey)).length === looks.length, `${familyId} duplicate reachable looks`);

  const ranks = activeTiers.map((entry) => entry.rank);
  const rankByTier = tiers.map((entry) => (entry ? entry.rank : null));
  const tierByRank = Object.fromEntries(activeTiers.map((entry) => [entry.rank, entry.tier]));
  const allowedTiers = activeTiers.map((entry) => entry.tier);
  const forms = unique([...baseModel.forms, ...eliteForms]);
  check(forms.includes('base'), `${familyId} union forms must include base for bindFamily`);
  const legacySpecialties = unique([...baseModel.specialties, ...(eliteModel ? eliteModel.specialties : [])]);
  const regionals = unique([...baseModel.regionals, ...(eliteModel ? eliteModel.regionals : [])]);
  const defaultRegional = regionals.includes(null) ? null : regionals[0];

  return {
    version: 1,
    familyId,
    packId: PACK_ID,
    archetype,
    commonActions: sortedActions,
    ranks,
    rankByTier,
    tierByRank,
    allowedTiers,
    forms,
    legacySpecialties,
    regionals,
    defaultRegional,
    defaultLook: baseModel.defaultLook,
    boundary,
    tiers,
    models: {
      base: baseModel,
      elite: eliteModel,
    },
    looks,
    gaps: [...extraGaps],
  };
}

function groupAGaps(familyId, baseForms, baseCoat, extras = []) {
  const baseId = `cfam_${familyId}_base`;
  const omitted = baseForms.map((form) => makeTuple(familyId, 'common', null, form, baseCoat));
  return [
    makeGap(
      baseId,
      'undeclared_variant_matrix_looks',
      omitted,
      [],
      'variantMatrix.looks includes coated common tuples omitted from creatureFamily.looks; excluded because declaredLooks rejects them.'
    ),
    ...extras,
  ];
}

function groupBGaps(familyId, t1Rank, baseForms, eliteForms, specialties, extras = []) {
  const baseId = `cfam_${familyId}_base`;
  const eliteId = `cfam_${familyId}_elite`;
  const implicitBase = baseForms.map((form) => makeTuple(familyId, t1Rank, null, form, null));
  const excludedSpec = eliteForms.map((form) => makeTuple(familyId, 'specialist', null, form, null));
  return [
    makeGap(
      baseId,
      'implicit_ordinary_omitted_from_variant_matrix',
      implicitBase,
      [],
      'Uncoated tier 1 tuples are accepted implicitly by declaredLooks and resolveLook, though omitted from both creatureFamily.looks and variantMatrix.looks.'
    ),
    makeGap(
      eliteId,
      'implicit_null_specialty_excluded',
      excludedSpec,
      specialties,
      'declaredLooks implicitly matches uncoated specialist tuples with specialty null, omitted from creatureFamily.looks and variantMatrix.looks; excluded because specialist declares explicit legacy specialties.'
    ),
    makeGap(
      eliteId,
      'specialty_unbranched_in_builder',
      specialties,
      null,
      'buildVisual does not branch geometry or shading on look.specialty; all legacy specialties share the same mesh unless rank, form or regional differs.'
    ),
    makeGap(
      eliteId,
      'extraneous_motion_profile_actions',
      null,
      'motionProfile.availableActions',
      'motionProfile duplicates entry.availableActions as an extra field; accepted by motionDNA but non-standard.'
    ),
    ...extras,
  ];
}

function baseOnlyGaps(familyId, t1Rank, baseForms, extras = []) {
  const baseId = `cfam_${familyId}_base`;
  const implicitBase = baseForms.map((form) => makeTuple(familyId, t1Rank, null, form, null));
  return [
    makeGap(
      baseId,
      'implicit_ordinary_omitted_from_variant_matrix',
      implicitBase,
      [],
      'Uncoated tier 1 tuples are accepted implicitly by declaredLooks and resolveLook, though omitted from both creatureFamily.looks and variantMatrix.looks.'
    ),
    makeGap(
      baseId,
      'extraneous_motion_profile_actions',
      null,
      'motionProfile.availableActions',
      'motionProfile duplicates entry.availableActions as an extra field; accepted by motionDNA but non-standard.'
    ),
    makeGap(
      null,
      'missing_tier_slot',
      [2, 3, 4],
      null,
      'Base-only expansion family with two ranks (tiers 0 and 1); tiers 2 through 4 have no elite model and remain unrollable.'
    ),
    ...extras,
  ];
}

function standardFiveTiers(t0Rank, t0Coats, t1Rank, t1Coats, eRanks, eSpecs, eCoats) {
  const baseNull = [null];
  const specList = eSpecs.length ? eSpecs : baseNull;
  return [
    { model: 'base', rank: t0Rank, specialties: baseNull, regionals: t0Coats },
    { model: 'base', rank: t1Rank, specialties: baseNull, regionals: t1Coats },
    { model: 'elite', rank: eRanks[0], specialties: specList, regionals: eCoats },
    { model: 'elite', rank: eRanks[1], specialties: baseNull, regionals: eCoats },
    { model: 'elite', rank: eRanks[2], specialties: baseNull, regionals: eCoats },
  ];
}

const CORE_COMMON = ['attack', 'backstep', 'death', 'hit_flinch', 'idle', 'roar', 'run', 'special', 'stagger', 'walk'];
const actions = (...extra) => [...CORE_COMMON, ...extra];

export const expansionLooks = freeze({
  antfolk: defineFamily({
    familyId: 'antfolk',
    archetype: 'biped',
    commonActions: actions('attack_bite', 'attack_charge', 'attack_claw_l', 'attack_claw_r', 'attack_stomp', 'prowl', 'sleep'),
    base: { forms: ['base', 'soldier_mandibles'], explicitLookCount: 4 },
    elite: { forms: ['base', 'spiked_crest'], defaultRank: 'elite', explicitLookCount: 17 },
    tierSpecs: standardFiveTiers(
      'common', [null],
      'veteran', [null, 'sand_chitin'],
      ['elite', 'nestguard', 'broodwarden'], [],
      [null, 'canyon_ochre', 'mine_soot']
    ),
    extraGaps: groupAGaps('antfolk', ['base', 'soldier_mandibles'], 'sand_chitin'),
  }),

  bandit: defineFamily({
    familyId: 'bandit',
    archetype: 'biped',
    commonActions: actions('attack_charge', 'attack_claw_l', 'attack_claw_r', 'prowl', 'sleep'),
    base: { forms: ['hooded_dagger', 'masked_axe'], defaultForm: 'hooded_dagger', explicitLookCount: 4 },
    elite: { forms: ['base', 'plumed_tricorne'], defaultRank: 'elite', explicitLookCount: 17 },
    tierSpecs: standardFiveTiers(
      'common', [null],
      'veteran', [null, 'canyon_raider'],
      ['elite', 'raider_captain', 'highway_king'], [],
      [null, 'canyon_dust', 'night_cloak']
    ),
    extraGaps: [
      makeGap(
        'cfam_bandit_base',
        'missing_base_form',
        'base',
        ['hooded_dagger', 'masked_axe'],
        'Base model omits the base form and only accepts hooded_dagger or masked_axe; callers must use tier defaultForm hooded_dagger instead of hardcoding base.'
      ),
      ...groupAGaps('bandit', ['hooded_dagger', 'masked_axe'], 'canyon_raider'),
    ],
  }),

  boarfolk: defineFamily({
    familyId: 'boarfolk',
    archetype: 'biped',
    commonActions: actions('attack_bite', 'attack_charge', 'attack_stomp', 'prowl', 'sleep'),
    base: { forms: ['base', 'long_tusks'], explicitLookCount: 4 },
    elite: { forms: ['base', 'broad_tusks'], defaultRank: 'chief', explicitLookCount: 16 },
    tierSpecs: standardFiveTiers(
      'common', [null],
      'veteran', [null, 'mud_bristle'],
      ['specialist', 'chief', 'lord'], ['tuskguard', 'ramcharger', 'bristle_warden'],
      [null, 'mud_bristle']
    ),
    extraGaps: groupBGaps(
      'boarfolk', 'veteran', ['base', 'long_tusks'], ['base', 'broad_tusks'],
      ['tuskguard', 'ramcharger', 'bristle_warden']
    ),
  }),

  crow: defineFamily({
    familyId: 'crow',
    archetype: 'avian_winged',
    commonActions: actions('attack_bite', 'attack_wing_gust', 'prowl', 'sleep'),
    base: { forms: ['base', 'ruffled'], explicitLookCount: 4 },
    elite: null,
    tierSpecs: [
      { model: 'base', rank: 'common', specialties: [null], regionals: [null] },
      { model: 'base', rank: 'flock_elder', specialties: [null], regionals: [null, 'frost_carrion'] },
      null,
      null,
      null,
    ],
    extraGaps: baseOnlyGaps('crow', 'flock_elder', ['base', 'ruffled']),
  }),

  dragonkin: defineFamily({
    familyId: 'dragonkin',
    archetype: 'biped',
    commonActions: actions(
      'attack_bite', 'attack_charge', 'attack_claw_l', 'attack_claw_r',
      'attack_stomp', 'attack_tail_sweep', 'prowl', 'sleep'
    ),
    base: { forms: ['base', 'crested_horns'], explicitLookCount: 4 },
    elite: { forms: ['base', 'crowned_horns'], defaultRank: 'elite', explicitLookCount: 11 },
    tierSpecs: standardFiveTiers(
      'common', [null],
      'veteran', [null, 'ash_scale'],
      ['elite', 'drakelord', 'pyroarch'], [],
      [null, 'caldera_ash']
    ),
    extraGaps: groupAGaps('dragonkin', ['base', 'crested_horns'], 'ash_scale'),
  }),

  dryad: defineFamily({
    familyId: 'dryad',
    archetype: 'biped',
    commonActions: actions('attack_claw_l', 'attack_claw_r', 'prowl', 'sleep'),
    base: { forms: ['base', 'blooming'], explicitLookCount: 4 },
    elite: { forms: ['base', 'blossom_antlers'], defaultRank: 'elite', explicitLookCount: 17 },
    tierSpecs: standardFiveTiers(
      'common', [null],
      'veteran', [null, 'autumn_grove'],
      ['elite', 'sanctum_keeper', 'elder_dryad'], [],
      [null, 'autumn_amber', 'river_moss']
    ),
    extraGaps: groupAGaps('dryad', ['base', 'blooming'], 'autumn_grove'),
  }),

  fire_elemental: defineFamily({
    familyId: 'fire_elemental',
    archetype: 'floating_ethereal',
    commonActions: actions('attack_charge', 'attack_claw_l', 'attack_claw_r'),
    base: { forms: ['base', 'solar_flare'], explicitLookCount: 4 },
    elite: { forms: ['base', 'solar_corona'], defaultRank: 'elite', explicitLookCount: 17 },
    tierSpecs: standardFiveTiers(
      'common', [null],
      'veteran', [null, 'blue_sulfur'],
      ['elite', 'cinder_warden', 'solar_lord'], [],
      [null, 'blue_plasma', 'ash_caldera']
    ),
    extraGaps: groupAGaps('fire_elemental', ['base', 'solar_flare'], 'blue_sulfur', [
      makeGap(
        'cfam_fire_elemental_base',
        'missing_sleep_action',
        'sleep',
        null,
        'Base fire elemental omits sleep (present only on elite); commonActions excludes sleep.'
      ),
      makeGap(
        'cfam_fire_elemental_elite',
        'extraneous_motion_profile_actions',
        null,
        'motionProfile.availableActions',
        'motionProfile duplicates entry.availableActions as an extra field; accepted by motionDNA but non-standard.'
      ),
    ]),
  }),

  ghost: defineFamily({
    familyId: 'ghost',
    archetype: 'floating_ethereal',
    commonActions: actions('attack_charge', 'sleep'),
    base: { forms: ['base', 'shackled'], explicitLookCount: 4 },
    elite: { forms: ['base', 'crowned_shroud'], defaultRank: 'chief', explicitLookCount: 16 },
    tierSpecs: standardFiveTiers(
      'common', [null],
      'wraith', [null, 'pale_frost'],
      ['specialist', 'chief', 'lord'], ['crypt_warden', 'soul_lantern_keeper', 'chain_sovereign'],
      [null, 'dungeon_violet']
    ),
    extraGaps: groupBGaps(
      'ghost', 'wraith', ['base', 'shackled'], ['base', 'crowned_shroud'],
      ['crypt_warden', 'soul_lantern_keeper', 'chain_sovereign']
    ),
  }),

  ghoul: defineFamily({
    familyId: 'ghoul',
    archetype: 'biped',
    commonActions: actions('attack_bite', 'attack_claw_l', 'attack_claw_r', 'prowl', 'sleep'),
    base: { forms: ['base', 'rabid_frenzy'], explicitLookCount: 4 },
    elite: { forms: ['base', 'bone_crest'], defaultRank: 'elite', explicitLookCount: 17 },
    tierSpecs: standardFiveTiers(
      'common', [null],
      'veteran', [null, 'bog_rot'],
      ['elite', 'crypt_ravager', 'blight_lord'], [],
      [null, 'crypt_ash', 'plague_mire']
    ),
    extraGaps: groupAGaps('ghoul', ['base', 'rabid_frenzy'], 'bog_rot'),
  }),

  giant_rat: defineFamily({
    familyId: 'giant_rat',
    archetype: 'quadruped',
    commonActions: actions('attack_bite', 'attack_charge', 'attack_claw_l', 'attack_claw_r', 'attack_pounce', 'prowl', 'sleep'),
    base: { forms: ['base', 'gnawfang'], explicitLookCount: 4 },
    elite: { forms: ['base', 'spined_hump'], defaultRank: 'elite', explicitLookCount: 17 },
    tierSpecs: standardFiveTiers(
      'common', [null],
      'veteran', [null, 'sewer_soot'],
      ['elite', 'sewer_tyrant', 'plague_king'], [],
      [null, 'sewer_soot', 'blight_brindle']
    ),
    extraGaps: groupAGaps('giant_rat', ['base', 'gnawfang'], 'sewer_soot'),
  }),

  goatman: defineFamily({
    familyId: 'goatman',
    archetype: 'biped',
    commonActions: actions('attack_charge', 'attack_stomp', 'prowl', 'sleep'),
    base: { forms: ['base', 'great_horns'], explicitLookCount: 4 },
    elite: { forms: ['base', 'quad_horns'], defaultRank: 'chief', explicitLookCount: 16 },
    tierSpecs: standardFiveTiers(
      'common', [null],
      'veteran', [null, 'crag_ash'],
      ['specialist', 'chief', 'lord'], ['hex_shaman', 'crag_stalker', 'hornlord'],
      [null, 'ash_crag']
    ),
    extraGaps: groupBGaps(
      'goatman', 'veteran', ['base', 'great_horns'], ['base', 'quad_horns'],
      ['hex_shaman', 'crag_stalker', 'hornlord']
    ),
  }),

  griffin: defineFamily({
    familyId: 'griffin',
    archetype: 'quadruped',
    commonActions: actions('attack_bite', 'attack_charge', 'attack_claw_l', 'attack_claw_r', 'attack_pounce', 'prowl', 'sleep'),
    base: { forms: ['base', 'crested_plume'], explicitLookCount: 4 },
    elite: { forms: ['base', 'royal_crest'], defaultRank: 'elite', explicitLookCount: 17 },
    tierSpecs: standardFiveTiers(
      'common', [null],
      'veteran', [null, 'alpine_peak'],
      ['elite', 'sky_marshal', 'griffin_king'], [],
      [null, 'sun_aegis', 'canyon_bronze']
    ),
    extraGaps: groupAGaps('griffin', ['base', 'crested_plume'], 'alpine_peak'),
  }),

  harpy: defineFamily({
    familyId: 'harpy',
    archetype: 'avian_winged',
    commonActions: actions('attack_charge', 'sleep'),
    base: { forms: ['base', 'crested'], explicitLookCount: 4 },
    elite: { forms: ['base', 'storm_crest'], defaultRank: 'chief', explicitLookCount: 16 },
    tierSpecs: standardFiveTiers(
      'common', [null],
      'matriarch', [null, 'storm_plumage'],
      ['specialist', 'chief', 'lord'], ['gale_matriarch', 'cliff_reaver', 'thunder_siren'],
      [null, 'canyon_amber']
    ),
    extraGaps: groupBGaps(
      'harpy', 'matriarch', ['base', 'crested'], ['base', 'storm_crest'],
      ['gale_matriarch', 'cliff_reaver', 'thunder_siren'],
      [
        makeGap(
          'cfam_harpy_base',
          'missing_flight_actions',
          ['fly_flap', 'fly_glide', 'attack_wing_gust', 'attack_claw_l', 'attack_claw_r'],
          [],
          'Base harpy omits flight and claw clips declared on elite; commonActions excludes them.'
        ),
      ]
    ),
  }),

  ice_elemental: defineFamily({
    familyId: 'ice_elemental',
    archetype: 'floating_ethereal',
    commonActions: actions('attack_charge', 'attack_claw_l', 'attack_claw_r', 'attack_stomp'),
    base: { forms: ['base', 'crystal_crown'], explicitLookCount: 4 },
    elite: { forms: ['base', 'glacier_spire'], defaultRank: 'chief', explicitLookCount: 16 },
    tierSpecs: standardFiveTiers(
      'common', [null],
      'glacial', [null, 'aurora_violet'],
      ['specialist', 'chief', 'lord'], ['permafrost_warden', 'glacier_reaver', 'rime_archon'],
      [null, 'abyssal_glacier']
    ),
    extraGaps: groupBGaps(
      'ice_elemental', 'glacial', ['base', 'crystal_crown'], ['base', 'glacier_spire'],
      ['permafrost_warden', 'glacier_reaver', 'rime_archon'],
      [
        makeGap(
          'cfam_ice_elemental_base',
          'missing_sleep_action',
          'sleep',
          null,
          'Base ice elemental omits sleep (present only on elite); commonActions excludes sleep.'
        ),
      ]
    ),
  }),

  man_eating_plant: defineFamily({
    familyId: 'man_eating_plant',
    archetype: 'serpentine',
    commonActions: actions('attack_bite', 'sleep'),
    base: { forms: ['base', 'thorny_vines'], explicitLookCount: 4 },
    elite: { forms: ['base', 'bloom_sovereign'], defaultRank: 'chief', explicitLookCount: 16 },
    tierSpecs: standardFiveTiers(
      'common', [null],
      'blooming', [null, 'nightshade_violet'],
      ['specialist', 'chief', 'lord'], ['mire_strangler', 'spore_lurer', 'thorn_devourer'],
      [null, 'deep_forest_crimson']
    ),
    extraGaps: groupBGaps(
      'man_eating_plant', 'blooming', ['base', 'thorny_vines'], ['base', 'bloom_sovereign'],
      ['mire_strangler', 'spore_lurer', 'thorn_devourer']
    ),
  }),

  snow_leopard: defineFamily({
    familyId: 'snow_leopard',
    archetype: 'quadruped',
    commonActions: actions('attack_bite', 'attack_charge', 'attack_claw_l', 'attack_claw_r', 'attack_pounce', 'prowl', 'sleep'),
    base: { forms: ['base', 'winter_ruff'], explicitLookCount: 8 },
    elite: { forms: ['base', 'rime_crest'], defaultRank: 'chief', explicitLookCount: 7 },
    tierSpecs: [
      { model: 'base', rank: 'common', specialties: [null], regionals: [null, 'pale_glacier'] },
      { model: 'base', rank: 'stalker', specialties: [null], regionals: [null, 'pale_glacier'] },
      null,
      { model: 'elite', rank: 'chief', specialties: [null], regionals: [null, 'glacier_silver'] },
      { model: 'elite', rank: 'lord', specialties: [null], regionals: [null, 'glacier_silver'] },
    ],
    extraGaps: [
      makeGap(
        null,
        'missing_tier_slot',
        2,
        null,
        'Snow leopard has only four ranks (common/stalker/chief/lord -> tiers 0/1/3/4); tier 2 is unrollable and tier 4 still requires unique approval.'
      ),
      makeGap(
        'cfam_snow_leopard_elite',
        'extraneous_motion_profile_actions',
        null,
        'motionProfile.availableActions',
        'motionProfile duplicates entry.availableActions as an extra field; accepted by motionDNA but non-standard.'
      ),
    ],
  }),

  treant: defineFamily({
    familyId: 'treant',
    archetype: 'biped',
    commonActions: actions('attack_charge', 'attack_stomp', 'sleep'),
    base: { forms: ['base', 'wide_canopy'], explicitLookCount: 4 },
    elite: { forms: ['base', 'antler_canopy'], defaultRank: 'chief', explicitLookCount: 16 },
    tierSpecs: standardFiveTiers(
      'common', [null],
      'elder', [null, 'autumn_moss'],
      ['specialist', 'chief', 'lord'], ['ironburl_warden', 'moss_caller', 'amber_heart'],
      [null, 'autumn_amber']
    ),
    extraGaps: groupBGaps(
      'treant', 'elder', ['base', 'wide_canopy'], ['base', 'antler_canopy'],
      ['ironburl_warden', 'moss_caller', 'amber_heart']
    ),
  }),

  troll: defineFamily({
    familyId: 'troll',
    archetype: 'biped',
    commonActions: actions('attack_bite', 'attack_charge', 'attack_stomp', 'sleep'),
    base: { forms: ['base', 'mossback'], explicitLookCount: 4 },
    elite: { forms: ['base', 'crag_spines'], defaultRank: 'chief', explicitLookCount: 16 },
    tierSpecs: standardFiveTiers(
      'common', [null],
      'brute', [null, 'frost_troll'],
      ['specialist', 'chief', 'lord'], ['frostscar_brute', 'bog_regenerator', 'chain_breaker'],
      [null, 'cavern_slate']
    ),
    extraGaps: groupBGaps(
      'troll', 'brute', ['base', 'mossback'], ['base', 'crag_spines'],
      ['frostscar_brute', 'bog_regenerator', 'chain_breaker']
    ),
  }),

  vampire: defineFamily({
    familyId: 'vampire',
    archetype: 'biped',
    commonActions: actions('attack_bite', 'attack_claw_l', 'attack_claw_r', 'prowl', 'sleep'),
    base: { forms: ['base', 'feral_fangs'], explicitLookCount: 4 },
    elite: { forms: ['base', 'bone_diadem'], defaultRank: 'elite', explicitLookCount: 17 },
    tierSpecs: standardFiveTiers(
      'common', [null],
      'veteran', [null, 'ashen_court'],
      ['elite', 'crimson_lord', 'blood_archon'], [],
      [null, 'crypt_violet', 'ashen_noble']
    ),
    extraGaps: groupAGaps('vampire', ['base', 'feral_fangs'], 'ashen_court'),
  }),

  werewolf: defineFamily({
    familyId: 'werewolf',
    archetype: 'biped',
    commonActions: actions('attack_bite', 'attack_pounce', 'prowl', 'sleep'),
    base: { forms: ['base', 'heavy_mane'], explicitLookCount: 4 },
    elite: { forms: ['base', 'bloodmoon_mane'], defaultRank: 'chief', explicitLookCount: 16 },
    tierSpecs: standardFiveTiers(
      'common', [null],
      'alpha', [null, 'frost_pelt'],
      ['specialist', 'chief', 'lord'], ['pack_alpha', 'frost_stalker', 'chainbreaker'],
      [null, 'snow_pass']
    ),
    extraGaps: groupBGaps(
      'werewolf', 'alpha', ['base', 'heavy_mane'], ['base', 'bloodmoon_mane'],
      ['pack_alpha', 'frost_stalker', 'chainbreaker'],
      [
        makeGap(
          'cfam_werewolf_elite',
          'regional_coat_matches_habitat_id',
          'snow_pass',
          'habitat:snow_pass',
          'Elite regional coat key snow_pass shares its string with habitat card snow_pass; keep look coat keys separate from runtime biomeId.'
        ),
        makeGap(
          'cfam_werewolf_elite',
          'rank_unbranched_in_builder',
          ['specialist', 'chief', 'lord'],
          null,
          'buildWerewolfEliteRig does not read look.rank; only form and regional coat branch geometry or shading.'
        ),
      ]
    ),
  }),

  wind_sprite: defineFamily({
    familyId: 'wind_sprite',
    archetype: 'floating_ethereal',
    commonActions: actions('prowl', 'sleep'),
    base: { forms: ['base', 'gilded_plume'], explicitLookCount: 4 },
    elite: null,
    tierSpecs: [
      { model: 'base', rank: 'common', specialties: [null], regionals: [null] },
      { model: 'base', rank: 'zephyr_guide', specialties: [null], regionals: [null, 'oasis_mist'] },
      null,
      null,
      null,
    ],
    extraGaps: baseOnlyGaps('wind_sprite', 'zephyr_guide', ['base', 'gilded_plume']),
  }),
});
