import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';
import * as expansionLooksModule from '../src/ai/ecology/families/ExpansionLooks.js';
import { expansionLooks } from '../src/ai/ecology/families/ExpansionLooks.js';
import { ENTRIES as ALL_ENTRIES, PACK_ID } from '../src/content/packs/fauna/creature_families_expansion/index.js';
import { actionNames } from '../src/core/creature_motion/CreatureActions.js';
import { motionDNA } from '../src/core/creature_motion/CreatureMotionDNA.js';
import { declaredLooks, familyCoverage } from '../src/core/creature_motion/FamilyCoverage.js';
import { worldRegistry } from '../src/content/world_registry/index.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '..');
const PACK_DIR = path.join(REPO_ROOT, 'src/content/packs/fauna/creature_families_expansion');
const SOURCE_PATH = path.join(REPO_ROOT, 'src/ai/ecology/families/ExpansionLooks.js');
const TUPLE_FIELDS = ['familyId', 'rank', 'specialty', 'form', 'regional'];
// All 40 expansion entries bind live to creatureFamily with matching expansionLooks rows.
const ENTRIES = ALL_ENTRIES.filter((e) => e.creatureFamily !== undefined);

const tupleKey = (look) => JSON.stringify(TUPLE_FIELDS.map((field) => look[field]));

function groupEntriesByFamily() {
  const byFamily = new Map();
  for (const entry of ENTRIES) {
    const familyId = entry.creatureFamily.id;
    const side = entry.id.endsWith('_base') ? 'base' : 'elite';
    if (!byFamily.has(familyId)) byFamily.set(familyId, {});
    byFamily.get(familyId)[side] = entry;
  }
  return byFamily;
}

function makeSpec(config, base, elite = null) {
  if (elite) assert.equal(base.motionProfile.archetype, elite.motionProfile.archetype);
  const coats = config.regionals.filter((coat) => coat !== null);
  const biomes = ['neutral_site', ...coats.map((_, index) => `coat_site_${index}`)];
  const regional = Object.fromEntries(coats.map((coat, index) => [`coat_site_${index}`, coat]));
  return {
    speciesId: config.familyId,
    specialistRoles: [...config.legacySpecialties],
    availableActions: [...config.commonActions],
    biomes,
    family: {
      id: config.familyId,
      archetype: base.motionProfile.archetype,
      ranks: [...config.ranks],
      forms: [...config.forms],
      regional,
    },
  };
}

function extractBalancedFunction(source, name) {
  const pattern = new RegExp(`function\\s+${name}\\s*\\([^)]*\\)\\s*\\{`);
  const match = pattern.exec(source);
  assert.ok(match, `expected function ${name}`);
  let index = match.index + match[0].length - 1;
  let depth = 0;
  for (; index < source.length; index += 1) {
    if (source[index] === '{') depth += 1;
    else if (source[index] === '}' && --depth === 0) break;
  }
  return source.slice(match.index, index + 1);
}

function loadModelLookFn(entry) {
  const directPath = path.join(PACK_DIR, `fam_${entry.id.slice(5)}.js`);
  const fallbackPath = path.join(PACK_DIR, `fam_${entry.creatureFamily.id}.js`);
  const filePath = fs.existsSync(directPath) ? directPath : fallbackPath;
  const source = fs.readFileSync(filePath, 'utf8');
  const fnName = entry.id.endsWith('_base') ? 'resolveLook' : 'normalizeLook';
  const fnSource = extractBalancedFunction(source, fnName);
  const takesCtx = /resolveLook\s*\(\s*ctx\b/.test(fnSource);
  const cf = entry.creatureFamily;
  const vmData = entry.variantMatrix;
  const sandbox = {
    RANKS: cf.ranks,
    FORMS: cf.forms,
    COATS: vmData.regionalCoats,
    REGIONAL_COATS: vmData.regionalCoats,
    SPECIALTIES: vmData.specialistRoles ?? [],
    DEFAULT_LOOK: vmData.defaultLook,
    VARIANT_MATRIX: vmData,
  };
  vm.createContext(sandbox);
  const fn = vm.runInContext(`(${fnSource})`, sandbox, { filename: path.basename(filePath) });
  return {
    fnName,
    takesCtx,
    apply(look) {
      const result = takesCtx ? fn({ look }) : fn(look);
      return result && typeof result === 'object' ? Object.assign({}, result) : result;
    },
  };
}

function assertDeepFrozen(value, seen = new Set(), label = 'root') {
  if (!value || typeof value !== 'object' || seen.has(value)) return;
  seen.add(value);
  assert.equal(Object.isFrozen(value), true, `${label} must be frozen`);
  for (const [key, child] of Object.entries(value)) {
    assert.notEqual(child, undefined, `${label}.${key} must not be undefined`);
    assertDeepFrozen(child, seen, `${label}.${key}`);
  }
}

test('ExpansionLooks exports only pure, frozen, JSON-safe data with zero imports', () => {
  assert.deepEqual(Object.keys(expansionLooksModule), ['expansionLooks']);
  const source = fs.readFileSync(SOURCE_PATH, 'utf8');
  assert.equal(/^\s*import\s/m.test(source), false, 'production AI module must have zero imports');
  assert.equal(/^\s*export\s+(?:\*(?:\s+as\s+\w+)?|\{[^}]*\})\s+from\s/m.test(source), false, 'must not re-export external modules');
  assert.equal(/\bimport\s*\(|\brequire\s*\(/.test(source), false, 'must not dynamically import anything');
  assert.equal(/content\/packs|world_registry|\bthree\b/.test(source), false, 'must not reference packs or runtime libs');

  assertDeepFrozen(expansionLooks);
  assert.throws(() => { expansionLooks.extra = {}; }, TypeError);
  assert.throws(() => { expansionLooks.bandit.looks.push({}); }, TypeError);
  assert.throws(() => { expansionLooks.boarfolk.tiers[1].roleOutfits.warrior = 'x'; }, TypeError);
  assert.throws(() => { expansionLooks.boarfolk.looks[0].form = 'other'; }, TypeError);
  assert.throws(() => { expansionLooks.snow_leopard.gaps.push({}); }, TypeError);

  const cloned = structuredClone(expansionLooks);
  const parsed = JSON.parse(JSON.stringify(expansionLooks));
  assert.deepEqual(cloned, parsed);

  const ids = Object.keys(expansionLooks);
  assert.equal(ids.length, 21);
  assert.deepEqual(ids, [...ids].sort());
  for (const familyId of ids) {
    const card = worldRegistry.get(familyId);
    assert.equal(card?.kind, 'creature', `worldRegistry missing creature card ${familyId}`);
    assert.equal(expansionLooks[familyId].version, 1);
    assert.equal(expansionLooks[familyId].familyId, familyId);
    assert.equal(expansionLooks[familyId].packId, PACK_ID);
  }
});

test('all 40 real expansion descriptors align 1-to-1 with expansionLooks without building meshes', () => {
  assert.equal(ENTRIES.length, 40);
  assert.deepEqual(
    ALL_ENTRIES.filter((e) => e.creatureFamily === undefined).map((e) => e.id),
    []
  );
  const byFamily = groupEntriesByFamily();
  assert.deepEqual([...byFamily.keys()].sort(), Object.keys(expansionLooks));

  const expectedArchetypes = {
    crow: 'avian_winged',
    griffin: 'quadruped',
    harpy: 'avian_winged',
    man_eating_plant: 'serpentine',
    ghost: 'floating_ethereal',
    fire_elemental: 'floating_ethereal',
    ice_elemental: 'floating_ethereal',
    giant_rat: 'quadruped',
    snow_leopard: 'quadruped',
    wind_sprite: 'floating_ethereal',
  };

  let totalReachable = 0;
  let totalBase = 0;
  let totalElite = 0;
  let totalExplicit = 0;

  for (const [familyId, config] of Object.entries(expansionLooks)) {
    const { base, elite = null } = byFamily.get(familyId);
    assert.equal(base.id, config.models.base.assetId);
    assert.equal(typeof base.buildVisual, 'function');
    assert.equal(base.creatureFamily.version, 1);
    assert.equal(base.motionProfile.archetype, config.archetype);
    assert.equal(motionDNA(base.motionProfile).archetype, config.archetype);

    if (elite) {
      assert.equal(elite.id, config.models.elite.assetId);
      assert.equal(typeof elite.buildVisual, 'function');
      assert.equal(elite.creatureFamily.version, 1);
      assert.equal(elite.motionProfile.archetype, config.archetype);
      assert.equal(motionDNA(elite.motionProfile).archetype, config.archetype);
    } else {
      assert.equal(config.models.elite, null);
    }

    if (Object.hasOwn(expectedArchetypes, familyId)) {
      assert.equal(config.archetype, expectedArchetypes[familyId]);
    } else {
      assert.equal(config.archetype, 'biped');
    }

    const expectedCommon = elite
      ? base.availableActions.filter((key) => new Set(elite.availableActions).has(key)).sort()
      : [...base.availableActions].sort();
    assert.deepEqual(config.commonActions, expectedCommon);
    for (const action of config.commonActions) {
      assert.equal(Object.hasOwn(actionNames, action), true, `${familyId} unknown action ${action}`);
    }

    assert.deepEqual(config.models.base.ranks, base.creatureFamily.ranks);
    assert.deepEqual(config.models.base.forms, base.creatureFamily.forms);
    assert.deepEqual(config.models.base.defaultLook, base.variantMatrix.defaultLook);
    assert.equal(config.models.base.explicitLookCount, base.creatureFamily.looks.length);

    if (elite) {
      assert.deepEqual(config.models.elite.ranks, elite.creatureFamily.ranks);
      assert.deepEqual(config.models.elite.forms, elite.creatureFamily.forms);
      assert.deepEqual(config.ranks, [...base.creatureFamily.ranks, ...elite.creatureFamily.ranks]);
      assert.deepEqual(config.forms, [...new Set([...base.creatureFamily.forms, ...elite.creatureFamily.forms])]);
      assert.deepEqual(config.models.elite.defaultLook, elite.variantMatrix.defaultLook);
      assert.equal(config.models.elite.explicitLookCount, elite.creatureFamily.looks.length);
    } else {
      assert.deepEqual(config.ranks, [...base.creatureFamily.ranks]);
      assert.deepEqual(config.forms, [...base.creatureFamily.forms]);
    }
    assert.equal(config.forms.includes('base'), true, `${familyId} union forms must contain base for bindFamily`);
    assert.deepEqual(config.defaultLook, base.variantMatrix.defaultLook);

    assert.equal(config.tiers.length, 5);
    const activeTiers = config.tiers.filter(Boolean);
    assert.deepEqual(config.allowedTiers, activeTiers.map((t) => t.tier));
    assert.deepEqual(config.rankByTier, config.tiers.map((t) => (t ? t.rank : null)));
    assert.deepEqual(config.tierByRank, Object.fromEntries(activeTiers.map((t) => [t.rank, t.tier])));
    for (const tier of activeTiers) {
      assert.equal(tier.rollable, true);
      assert.equal(tier.requiresUniqueApproval, tier.tier === 4);
      assert.deepEqual(tier.roleOutfits, {});
      assert.ok(tier.looks.some((row) => tupleKey(row) === tupleKey(tier.defaultLook)));
    }

    const fromTiers = activeTiers.flatMap((t) => t.looks);
    const fromModels = elite
      ? [...config.models.base.looks, ...config.models.elite.looks]
      : [...config.models.base.looks];
    assert.deepEqual(config.looks, fromTiers);
    assert.deepEqual(config.looks, fromModels);
    assert.equal(new Set(config.looks.map(tupleKey)).size, config.looks.length);
    for (const look of config.looks) {
      assert.deepEqual(Object.keys(look).sort(), [...TUPLE_FIELDS].sort());
    }

    totalReachable += config.looks.length;
    totalBase += config.models.base.looks.length;
    totalElite += elite ? config.models.elite.looks.length : 0;
    totalExplicit += base.creatureFamily.looks.length + (elite ? elite.creatureFamily.looks.length : 0);
  }

  assert.equal(totalBase, 128);
  assert.equal(totalElite, 344);
  assert.equal(totalReachable, 472);
  assert.equal(totalExplicit, 386);
});

test('declaredLooks and all 40 resolveLook/normalizeLook functions match exact reachable sets', () => {
  const byFamily = groupEntriesByFamily();
  let totalImplicitNullSpecialist = 0;

  for (const [familyId, config] of Object.entries(expansionLooks)) {
    const { base, elite = null } = byFamily.get(familyId);
    const spec = makeSpec(config, base, elite);
    const matchBase = declaredLooks(spec, base);
    const matchElite = elite ? declaredLooks(spec, elite) : () => false;
    const baseFn = loadModelLookFn(base);
    const eliteFn = elite ? loadModelLookFn(elite) : null;

    const reachableKeys = new Set(config.looks.map(tupleKey));
    const baseKeys = new Set(config.models.base.looks.map(tupleKey));
    const eliteKeys = elite ? new Set(config.models.elite.looks.map(tupleKey)) : new Set();
    const vmEliteKeys = elite
      ? new Set(elite.variantMatrix.looks.map((row) => tupleKey(row.look ?? row)))
      : new Set();
    const cfEliteKeys = elite ? new Set(elite.creatureFamily.looks.map(tupleKey)) : new Set();

    // Never drop any declared creatureFamily.looks tuple.
    for (const row of base.creatureFamily.looks) {
      assert.equal(baseKeys.has(tupleKey(row)), true, `${base.id} dropped explicit look ${tupleKey(row)}`);
    }
    if (elite) {
      for (const row of elite.creatureFamily.looks) {
        assert.equal(eliteKeys.has(tupleKey(row)), true, `${elite.id} dropped explicit look ${tupleKey(row)}`);
      }
    }

    // Check every tuple in the full naive family cartesian product.
    const allSpecs = [...new Set([null, ...config.legacySpecialties])];
    let cartesianCount = 0;
    const implicitNullSpecRows = [];

    for (const rank of config.ranks) {
      for (const specialty of allSpecs) {
        for (const form of config.forms) {
          for (const regional of config.regionals) {
            cartesianCount += 1;
            const tuple = { familyId, rank, specialty, form, regional };
            const key = tupleKey(tuple);
            const hitBase = matchBase(tuple);
            const hitElite = matchElite(tuple);

            if (reachableKeys.has(key)) {
              const tier = config.tiers[config.tierByRank[rank]];
              assert.equal(hitBase, tier.model === 'base', `${familyId} base mismatch on ${key}`);
              assert.equal(hitElite, tier.model === 'elite', `${familyId} elite mismatch on ${key}`);
              const normalized = (tier.model === 'base' ? baseFn : eliteFn).apply(tuple);
              assert.deepEqual(normalized, tuple, `${familyId} ${tier.assetId} mutated reachable ${key}`);
            } else if (
              hitElite &&
              !hitBase &&
              rank === 'specialist' &&
              specialty === null &&
              regional === null &&
              config.legacySpecialties.length > 0
            ) {
              assert.equal(cfEliteKeys.has(key), false);
              assert.equal(vmEliteKeys.has(key), false);
              implicitNullSpecRows.push(tuple);
              totalImplicitNullSpecialist += 1;
            } else {
              assert.equal(hitBase, false, `${base.id} unexpectedly matched unreachable ${key}`);
              assert.equal(hitElite, false, `${elite?.id ?? familyId} unexpectedly matched unreachable ${key}`);
            }
          }
        }
      }
    }

    assert.ok(config.looks.length < cartesianCount, `${familyId} must be strictly smaller than cartesian product`);

    const excludedGap = config.gaps.find((g) => g.code === 'implicit_null_specialty_excluded');
    if (config.legacySpecialties.length > 0) {
      assert.ok(excludedGap, `${familyId} missing implicit_null_specialty_excluded gap`);
      assert.deepEqual(
        excludedGap.requested.map(tupleKey).sort(),
        implicitNullSpecRows.map(tupleKey).sort()
      );
    } else {
      assert.equal(excludedGap, undefined);
      assert.equal(implicitNullSpecRows.length, 0);
    }

    // Naive legacy familyCoverage still exposes cross-model or coated-T0 cartesian gaps.
    const naive = familyCoverage(spec, elite ? [base, elite] : [base]);
    assert.ok(naive.missing.length > 0, `${familyId} naive cartesian coverage should have unreachable tuples`);
    assert.deepEqual(naive.covered.map(tupleKey).sort(), [...reachableKeys].sort());

    if (elite) {
      // Alternate forms never cross base/elite boundaries; model matchers rewrite cross-model forms.
      assert.ok(config.boundary.baseOnlyForms.length > 0 && config.boundary.eliteOnlyForms.length > 0);
      for (const eliteForm of config.boundary.eliteOnlyForms) {
        const clamped = baseFn.apply({ ...config.models.base.defaultLook, form: eliteForm });
        assert.equal(clamped.form, config.models.base.defaultForm, `${base.id} should rewrite ${eliteForm}`);
      }
      for (const baseForm of config.boundary.baseOnlyForms) {
        const clamped = eliteFn.apply({ ...config.models.elite.defaultLook, form: baseForm });
        assert.equal(clamped.form, config.models.elite.defaultForm, `${elite.id} should rewrite ${baseForm}`);
      }
    }
  }

  assert.equal(totalImplicitNullSpecialist, 18);
});

test('bandit exemplar allows only hooded_dagger and masked_axe on base tiers, never base form', () => {
  const bandit = expansionLooks.bandit;
  assert.deepEqual(bandit.models.base.forms, ['hooded_dagger', 'masked_axe']);
  assert.equal(bandit.models.base.defaultForm, 'hooded_dagger');
  assert.deepEqual(bandit.tiers[0].forms, ['hooded_dagger', 'masked_axe']);
  assert.deepEqual(bandit.tiers[1].forms, ['hooded_dagger', 'masked_axe']);
  assert.deepEqual(bandit.tiers[2].forms, ['base', 'plumed_tricorne']);
  assert.deepEqual(bandit.boundary.sharedForms, []);
  assert.deepEqual(bandit.boundary.baseOnlyForms, ['hooded_dagger', 'masked_axe']);
  assert.deepEqual(bandit.boundary.eliteOnlyForms, ['base', 'plumed_tricorne']);
  assert.equal(bandit.boundary.baseHasDefaultBaseForm, false);
  assert.deepEqual(bandit.defaultLook, {
    familyId: 'bandit',
    rank: 'common',
    specialty: null,
    form: 'hooded_dagger',
    regional: null,
  });

  const keys = new Set(bandit.looks.map(tupleKey));
  for (const invalid of [
    { familyId: 'bandit', rank: 'common', specialty: null, form: 'base', regional: null },
    { familyId: 'bandit', rank: 'veteran', specialty: null, form: 'base', regional: null },
    { familyId: 'bandit', rank: 'common', specialty: null, form: 'plumed_tricorne', regional: null },
    { familyId: 'bandit', rank: 'elite', specialty: null, form: 'hooded_dagger', regional: null },
    { familyId: 'bandit', rank: 'highway_king', specialty: null, form: 'masked_axe', regional: 'night_cloak' },
  ]) {
    assert.equal(keys.has(tupleKey(invalid)), false);
  }

  const baseEntry = ENTRIES.find((e) => e.id === 'cfam_bandit_base');
  const eliteEntry = ENTRIES.find((e) => e.id === 'cfam_bandit_elite');
  const spec = makeSpec(bandit, baseEntry, eliteEntry);
  assert.equal(
    declaredLooks(spec, baseEntry)({ familyId: 'bandit', rank: 'common', specialty: null, form: 'base', regional: null }),
    false
  );
  // Model resolveLook silently rewrites absent 'base' form to 'hooded_dagger' instead of preserving it.
  const rewritten = loadModelLookFn(baseEntry).apply({
    familyId: 'bandit', rank: 'common', specialty: null, form: 'base', regional: null,
  });
  assert.equal(rewritten.form, 'hooded_dagger');

  const gap = bandit.gaps.find((g) => g.code === 'missing_base_form');
  assert.equal(gap?.assetId, 'cfam_bandit_base');
  assert.equal(gap?.requested, 'base');
  assert.deepEqual(gap?.actual, ['hooded_dagger', 'masked_axe']);
});

test('boarfolk veteran reaches both long_tusks with mud_bristle and uncoated evolution pair', () => {
  const boar = expansionLooks.boarfolk;
  assert.deepEqual(boar.boundary.sharedRegionals, ['mud_bristle']);
  assert.deepEqual(boar.legacySpecialties, ['tuskguard', 'ramcharger', 'bristle_warden']);
  assert.deepEqual(boar.tiers[0].regionals, [null]);
  assert.deepEqual(boar.tiers[1].regionals, [null, 'mud_bristle']);
  assert.equal(boar.tiers[2].looks.length, 12);

  const keys = new Set(boar.looks.map(tupleKey));
  const veteranMudLong = {
    familyId: 'boarfolk', rank: 'veteran', specialty: null, form: 'long_tusks', regional: 'mud_bristle',
  };
  const veteranPlainBase = {
    familyId: 'boarfolk', rank: 'veteran', specialty: null, form: 'base', regional: null,
  };
  const veteranPlainLong = {
    familyId: 'boarfolk', rank: 'veteran', specialty: null, form: 'long_tusks', regional: null,
  };
  assert.equal(keys.has(tupleKey(veteranMudLong)), true);
  assert.equal(keys.has(tupleKey(veteranPlainBase)), true);
  assert.equal(keys.has(tupleKey(veteranPlainLong)), true);

  for (const invalid of [
    { familyId: 'boarfolk', rank: 'common', specialty: null, form: 'base', regional: 'mud_bristle' },
    { familyId: 'boarfolk', rank: 'common', specialty: null, form: 'broad_tusks', regional: null },
    { familyId: 'boarfolk', rank: 'veteran', specialty: 'tuskguard', form: 'long_tusks', regional: 'mud_bristle' },
    { familyId: 'boarfolk', rank: 'specialist', specialty: 'tuskguard', form: 'long_tusks', regional: null },
    { familyId: 'boarfolk', rank: 'specialist', specialty: null, form: 'base', regional: 'mud_bristle' },
    { familyId: 'boarfolk', rank: 'chief', specialty: 'tuskguard', form: 'broad_tusks', regional: null },
  ]) {
    assert.equal(keys.has(tupleKey(invalid)), false);
  }
});

test('snow_leopard maps common/stalker/chief/lord to T0/T1/T3/T4 with unrollable T2 and coated T0', () => {
  const leopard = expansionLooks.snow_leopard;
  assert.deepEqual(leopard.ranks, ['common', 'stalker', 'chief', 'lord']);
  assert.deepEqual(leopard.rankByTier, ['common', 'stalker', null, 'chief', 'lord']);
  assert.deepEqual(leopard.allowedTiers, [0, 1, 3, 4]);
  assert.deepEqual(leopard.tierByRank, { common: 0, stalker: 1, chief: 3, lord: 4 });
  assert.equal(leopard.tiers[2], null);
  assert.deepEqual(leopard.boundary.gapTiers, [2]);
  assert.equal(leopard.boundary.baseMaxTier, 1);
  assert.equal(leopard.boundary.eliteMinTier, 3);
  assert.equal(leopard.tiers[3].requiresUniqueApproval, false);
  assert.equal(leopard.tiers[4].requiresUniqueApproval, true);
  assert.deepEqual(leopard.tiers[0].regionals, [null, 'pale_glacier']);
  assert.deepEqual(leopard.tiers[1].regionals, [null, 'pale_glacier']);
  assert.deepEqual(leopard.tiers[3].regionals, [null, 'glacier_silver']);
  assert.deepEqual(leopard.tiers[4].regionals, [null, 'glacier_silver']);
  assert.equal(leopard.looks.length, 16);

  const keys = new Set(leopard.looks.map(tupleKey));
  assert.equal(
    keys.has(tupleKey({ familyId: 'snow_leopard', rank: 'common', specialty: null, form: 'winter_ruff', regional: 'pale_glacier' })),
    true
  );
  assert.equal(
    keys.has(tupleKey({ familyId: 'snow_leopard', rank: 'common', specialty: null, form: 'base', regional: 'glacier_silver' })),
    false
  );
  assert.equal(
    keys.has(tupleKey({ familyId: 'snow_leopard', rank: 'chief', specialty: null, form: 'winter_ruff', regional: null })),
    false
  );

  // Only expansion family with a coated T0 and zero base variantMatrix discrepancy.
  const coatedT0 = Object.keys(expansionLooks).filter((id) => expansionLooks[id].tiers[0].regionals.length > 1);
  assert.deepEqual(coatedT0, ['snow_leopard']);
  assert.equal(leopard.gaps.some((g) => g.code === 'undeclared_variant_matrix_looks'), false);
  assert.equal(leopard.gaps.some((g) => g.code === 'missing_tier_slot' && g.requested === 2 && g.actual === null), true);
});

test('shared, reversed, cross-family and habitat-colliding regional coats stay scoped', () => {
  // Within-family shared coats: boarfolk (mud_bristle) and giant_rat (sewer_soot).
  const withShared = Object.keys(expansionLooks).filter((id) => expansionLooks[id].boundary.sharedRegionals.length > 0);
  assert.deepEqual(withShared, ['boarfolk', 'giant_rat']);
  const rat = expansionLooks.giant_rat;
  assert.deepEqual(rat.boundary.sharedRegionals, ['sewer_soot']);
  assert.deepEqual(rat.boundary.eliteOnlyRegionals, ['blight_brindle']);
  const ratKeys = new Set(rat.looks.map(tupleKey));
  assert.equal(ratKeys.has(tupleKey({ familyId: 'giant_rat', rank: 'common', specialty: null, form: 'base', regional: 'sewer_soot' })), false);
  assert.equal(ratKeys.has(tupleKey({ familyId: 'giant_rat', rank: 'veteran', specialty: null, form: 'gnawfang', regional: 'sewer_soot' })), true);
  assert.equal(ratKeys.has(tupleKey({ familyId: 'giant_rat', rank: 'veteran', specialty: null, form: 'base', regional: 'blight_brindle' })), false);
  assert.equal(ratKeys.has(tupleKey({ familyId: 'giant_rat', rank: 'elite', specialty: null, form: 'spined_hump', regional: 'sewer_soot' })), true);
  assert.equal(ratKeys.has(tupleKey({ familyId: 'giant_rat', rank: 'plague_king', specialty: null, form: 'spined_hump', regional: 'blight_brindle' })), true);

  // Reversed coat names on goatman (crag_ash base vs ash_crag elite).
  const goat = expansionLooks.goatman;
  assert.deepEqual(goat.boundary.sharedRegionals, []);
  assert.deepEqual(goat.boundary.baseOnlyRegionals, ['crag_ash']);
  assert.deepEqual(goat.boundary.eliteOnlyRegionals, ['ash_crag']);
  const goatKeys = new Set(goat.looks.map(tupleKey));
  assert.equal(goatKeys.has(tupleKey({ familyId: 'goatman', rank: 'veteran', specialty: null, form: 'base', regional: 'ash_crag' })), false);
  assert.equal(goatKeys.has(tupleKey({ familyId: 'goatman', rank: 'chief', specialty: null, form: 'base', regional: 'crag_ash' })), false);

  // Cross-family shared coat name autumn_amber (dryad elite vs treant elite).
  assert.equal(expansionLooks.dryad.models.elite.regionals.includes('autumn_amber'), true);
  assert.equal(expansionLooks.treant.models.elite.regionals.includes('autumn_amber'), true);
  assert.equal(expansionLooks.dryad.models.base.regionals.includes('autumn_amber'), false);
  assert.equal(expansionLooks.treant.models.base.regionals.includes('autumn_amber'), false);
  assert.notEqual(
    tupleKey({ familyId: 'dryad', rank: 'elite', specialty: null, form: 'base', regional: 'autumn_amber' }),
    tupleKey({ familyId: 'treant', rank: 'chief', specialty: null, form: 'base', regional: 'autumn_amber' })
  );

  // Werewolf elite coat snow_pass collides with habitat card ID snow_pass.
  const wolf = expansionLooks.werewolf;
  assert.equal(worldRegistry.get('werewolf').habitats.includes('snow_pass'), true);
  assert.deepEqual(wolf.boundary.baseOnlyRegionals, ['frost_pelt']);
  assert.deepEqual(wolf.boundary.eliteOnlyRegionals, ['snow_pass']);
  assert.equal(wolf.gaps.some((g) => g.code === 'regional_coat_matches_habitat_id' && g.requested === 'snow_pass'), true);

  // Dragonkin evolution target supports uncoated null at all 5 tiers and keeps ash_scale/caldera_ash separate.
  const dragon = expansionLooks.dragonkin;
  assert.equal(dragon.looks.length, 18);
  assert.equal(dragon.defaultRegional, null);
  for (const tier of dragon.tiers) {
    assert.equal(tier.regionals.includes(null), true);
  }
  assert.deepEqual(dragon.boundary.baseOnlyRegionals, ['ash_scale']);
  assert.deepEqual(dragon.boundary.eliteOnlyRegionals, ['caldera_ash']);
});

test('elemental actions exclude sleep, harpy excludes flight on base, and all descriptor gaps match source', () => {
  assert.equal(expansionLooks.fire_elemental.commonActions.includes('sleep'), false);
  assert.equal(expansionLooks.ice_elemental.commonActions.includes('sleep'), false);
  assert.equal(expansionLooks.harpy.commonActions.includes('fly_flap'), false);
  assert.equal(expansionLooks.harpy.commonActions.includes('fly_glide'), false);

  const byFamily = groupEntriesByFamily();
  const codeCounts = new Map();

  for (const [familyId, config] of Object.entries(expansionLooks)) {
    const { base, elite = null } = byFamily.get(familyId);
    for (const gap of config.gaps) {
      assert.deepEqual(Object.keys(gap).sort(), ['actual', 'assetId', 'code', 'detail', 'requested']);
      assert.equal(typeof gap.detail === 'string' && gap.detail.length > 0, true);
      codeCounts.set(gap.code, (codeCounts.get(gap.code) ?? 0) + 1);
    }

    const vmBaseKeys = new Set(base.variantMatrix.looks.map((row) => tupleKey(row.look ?? row)));
    const cfBaseKeys = new Set(base.creatureFamily.looks.map(tupleKey));
    const reachBaseKeys = new Set(config.models.base.looks.map(tupleKey));
    const undeclaredVm = [...vmBaseKeys].filter((k) => !reachBaseKeys.has(k)).sort();
    const omittedFromVm = [...reachBaseKeys].filter((k) => !vmBaseKeys.has(k)).sort();

    const undeclaredGap = config.gaps.find((g) => g.code === 'undeclared_variant_matrix_looks');
    if (undeclaredVm.length) {
      assert.ok(undeclaredGap, `${familyId} missing undeclared_variant_matrix_looks`);
      assert.deepEqual(undeclaredGap.requested.map(tupleKey).sort(), undeclaredVm);
      for (const k of undeclaredVm) assert.equal(cfBaseKeys.has(k), false);
    } else {
      assert.equal(undeclaredGap, undefined);
    }

    const omittedGap = config.gaps.find((g) => g.code === 'implicit_ordinary_omitted_from_variant_matrix');
    if (omittedFromVm.length) {
      assert.ok(omittedGap, `${familyId} missing implicit_ordinary_omitted_from_variant_matrix`);
      assert.deepEqual(omittedGap.requested.map(tupleKey).sort(), omittedFromVm);
      for (const k of omittedFromVm) assert.equal(cfBaseKeys.has(k), false);
    } else {
      assert.equal(omittedGap, undefined);
    }

    const extraMpGap = config.gaps.find((g) => g.code === 'extraneous_motion_profile_actions');
    const mpTarget = elite ?? base;
    assert.equal(Boolean(extraMpGap), Object.hasOwn(mpTarget.motionProfile, 'availableActions'));

    if (elite) {
      const eliteSrc = fs.readFileSync(path.join(PACK_DIR, `fam_${familyId}_elite.js`), 'utf8');
      const readsSpecialty = /\blook\.specialty\b|\{[^}]*\bspecialty\b[^}]*\}\s*=\s*look\b/.test(eliteSrc);
      const readsRank = /\blook\.rank\b|\{[^}]*\brank\b[^}]*\}\s*=\s*look\b/.test(eliteSrc);
      const specGap = config.gaps.find((g) => g.code === 'specialty_unbranched_in_builder');
      assert.equal(Boolean(specGap), config.legacySpecialties.length > 0 && !readsSpecialty);
      const rankGap = config.gaps.find((g) => g.code === 'rank_unbranched_in_builder');
      assert.equal(Boolean(rankGap), !readsRank);
    }
  }

  assert.deepEqual(Object.fromEntries([...codeCounts.entries()].sort()), {
    extraneous_motion_profile_actions: 13,
    implicit_null_specialty_excluded: 9,
    implicit_ordinary_omitted_from_variant_matrix: 11,
    missing_base_form: 1,
    missing_flight_actions: 1,
    missing_sleep_action: 2,
    missing_tier_slot: 3,
    rank_unbranched_in_builder: 1,
    regional_coat_matches_habitat_id: 1,
    specialty_unbranched_in_builder: 9,
    undeclared_variant_matrix_looks: 9,
  });
});

test('declaredLooks rejects missing tuple fields, undefined values and invalid metadata on real entries', () => {
  const boar = expansionLooks.boarfolk;
  const base = ENTRIES.find((e) => e.id === 'cfam_boarfolk_base');
  const elite = ENTRIES.find((e) => e.id === 'cfam_boarfolk_elite');
  const spec = makeSpec(boar, base, elite);
  const validRow = base.creatureFamily.looks[0];

  const badBindings = [
    { version: 2 },
    { id: 'orc' },
    { ranks: ['common', 'common'] },
    { forms: ['base', 'base'] },
    { forms: ['base', 'invented_form'] },
    { looks: [{ familyId: 'boarfolk', rank: 'common', specialty: null, form: 'base' }] },
    { looks: [{ ...validRow, regional: undefined }] },
    { looks: [{ ...validRow, specialty: undefined }] },
    { looks: [{ ...validRow, specialty: 'tuskguard' }] },
    { looks: [{ ...validRow, regional: 'invented_coat' }] },
    { looks: [{ ...validRow, form: 'broad_tusks' }] },
    { looks: [{ ...validRow, rank: 'chief' }] },
    { looks: [{ ...validRow, familyId: 'orc' }] },
  ];

  for (const patch of badBindings) {
    const mutated = { ...base, creatureFamily: { ...base.creatureFamily, ...patch } };
    assert.throws(() => declaredLooks(spec, mutated), TypeError);
  }
});

test('base-only crow and wind_sprite register cleanly with two ranks, regional tier-1 coats, and null tiers 2-4', () => {
  const crow = expansionLooks.crow;
  assert.equal(crow.archetype, 'avian_winged');
  assert.deepEqual(crow.ranks, ['common', 'flock_elder']);
  assert.deepEqual(crow.rankByTier, ['common', 'flock_elder', null, null, null]);
  assert.deepEqual(crow.allowedTiers, [0, 1]);
  assert.equal(crow.models.elite, null);
  assert.equal(crow.boundary.baseMaxTier, 1);
  assert.equal(crow.boundary.eliteMinTier, null);
  assert.deepEqual(crow.boundary.gapTiers, [2, 3, 4]);
  assert.equal(crow.looks.length, 6);
  const crowKeys = new Set(crow.looks.map(tupleKey));
  assert.equal(crowKeys.has(tupleKey({ familyId: 'crow', rank: 'flock_elder', specialty: null, form: 'ruffled', regional: 'frost_carrion' })), true);
  assert.equal(crowKeys.has(tupleKey({ familyId: 'crow', rank: 'common', specialty: null, form: 'base', regional: 'frost_carrion' })), false);

  const sprite = expansionLooks.wind_sprite;
  assert.equal(sprite.archetype, 'floating_ethereal');
  assert.deepEqual(sprite.ranks, ['common', 'zephyr_guide']);
  assert.deepEqual(sprite.rankByTier, ['common', 'zephyr_guide', null, null, null]);
  assert.deepEqual(sprite.allowedTiers, [0, 1]);
  assert.equal(sprite.models.elite, null);
  assert.equal(sprite.boundary.baseMaxTier, 1);
  assert.equal(sprite.boundary.eliteMinTier, null);
  assert.deepEqual(sprite.boundary.gapTiers, [2, 3, 4]);
  assert.equal(sprite.looks.length, 6);
  const spriteKeys = new Set(sprite.looks.map(tupleKey));
  assert.equal(spriteKeys.has(tupleKey({ familyId: 'wind_sprite', rank: 'zephyr_guide', specialty: null, form: 'gilded_plume', regional: 'oasis_mist' })), true);
  assert.equal(spriteKeys.has(tupleKey({ familyId: 'wind_sprite', rank: 'common', specialty: null, form: 'base', regional: 'oasis_mist' })), false);
});
