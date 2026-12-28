import { worldRegistry } from '../../content/world_registry/index.js';
import { SPECIES } from './SpeciesEcology.js';
import { bindFamily } from './FamilyProfile.js';
import { buildHostileFamilies, hostileDefinitions } from './families/HostileFamilies.js';
import { buildWildFamilies, wildDefinitions } from './families/WildFamilies.js';
import { buildDomesticFamilies, domesticDefinitions } from './families/DomesticFamilies.js';
import { buildExpansionFamilies, expansionDefinitions } from './families/ExpansionFamilies.js';

function freezeDeep(value) {
  if (value && typeof value === 'object' && !Object.isFrozen(value)) {
    Object.values(value).forEach(freezeDeep);
    Object.freeze(value);
  }
  return value;
}

function buildCanonicalLookTable({ familyId, archetype, assetIds, tiers, forms: explicitForms }) {
  const tierSlots = tiers.map((slot, tierIdx) => {
    if (!slot) return null;
    const forms = [...slot.forms];
    const specialties = [...slot.specialties];
    const regionals = [...slot.regionals];
    const defaultForm = slot.defaultForm ?? forms[0];
    const defaultSpecialty = slot.defaultSpecialty !== undefined ? slot.defaultSpecialty : specialties[0];
    const defaultRegional = slot.defaultRegional !== undefined
      ? slot.defaultRegional
      : (regionals.includes(null) ? null : regionals[0]);
    const looks = [];
    for (const specialty of specialties) {
      for (const form of forms) {
        for (const regional of regionals) {
          looks.push({ familyId, rank: slot.rank, specialty, form, regional });
        }
      }
    }
    return {
      tier: tierIdx,
      rank: slot.rank,
      model: slot.model,
      assetId: assetIds[slot.model],
      rollable: true,
      requiresUniqueApproval: tierIdx === 4,
      forms,
      defaultForm,
      specialties,
      defaultSpecialty,
      regionals,
      defaultRegional,
      roleOutfits: {},
      defaultLook: { familyId, rank: slot.rank, specialty: defaultSpecialty, form: defaultForm, regional: defaultRegional },
      looks,
    };
  });
  const active = tierSlots.filter(Boolean);
  const baseTiers = active.filter((t) => t.model === 'base');
  const eliteTiers = active.filter((t) => t.model === 'elite');
  const makeModel = (side, list) => {
    if (!list.length) return null;
    const forms = [...new Set(list.flatMap((t) => t.forms))];
    const ranks = list.map((t) => t.rank);
    const specialties = [...new Set(list.flatMap((t) => t.specialties).filter((v) => v !== null))];
    const regionals = [...new Set(list.flatMap((t) => t.regionals))];
    const looks = list.flatMap((t) => t.looks);
    return {
      assetId: assetIds[side],
      model: side,
      tiers: list.map((t) => t.tier),
      ranks,
      forms,
      defaultForm: list[0].defaultForm,
      specialties,
      regionals,
      defaultLook: list[0].defaultLook,
      explicitLookCount: looks.length,
      looks,
    };
  };
  const allLooks = active.flatMap((t) => t.looks);
  return freezeDeep({
    version: 1,
    familyId,
    archetype,
    ranks: active.map((t) => t.rank),
    rankByTier: tierSlots.map((t) => (t ? t.rank : null)),
    tierByRank: Object.fromEntries(active.map((t) => [t.rank, t.tier])),
    allowedTiers: active.map((t) => t.tier),
    forms: explicitForms ? [...explicitForms] : [...new Set(active.flatMap((t) => t.forms))],
    legacySpecialties: [...new Set(active.flatMap((t) => t.specialties).filter((v) => v !== null))],
    regionals: [...new Set(active.flatMap((t) => t.regionals))],
    defaultRegional: active[0].defaultRegional,
    defaultLook: active[0].defaultLook,
    tiers: tierSlots,
    models: {
      base: makeModel('base', baseTiers),
      elite: makeModel('elite', eliteTiers),
    },
    looks: allLooks,
  });
}

// Canonical high-tier & regional look expansions for the 6 thin monster families.
// Preserves every existing rank, form, specialty, regional coat, and tier slot index.
const THIN_FAMILY_LOOK_EXTENSIONS = freezeDeep({
  zombie: buildCanonicalLookTable({
    familyId: 'zombie',
    archetype: 'biped',
    assetIds: { base: 'cfam_zombie_crypt_shambler' },
    tiers: [
      { model: 'base', rank: 'common', specialties: [null], forms: ['base', 'sunken_jaw'], regionals: [null, 'reed_tangles'] },
      { model: 'base', rank: 'veteran', specialties: [null], forms: ['base', 'sunken_jaw'], regionals: [null, 'reed_tangles'] },
      { model: 'base', rank: 'elite', specialties: [null], forms: ['plague_bearer', 'crypt_knight'], regionals: [null, 'reed_tangles'] },
      null,
      null,
    ],
  }),
  ogre: buildCanonicalLookTable({
    familyId: 'ogre',
    archetype: 'biped',
    assetIds: { base: 'cfam_ogre_crag_brute' },
    tiers: [
      { model: 'base', rank: 'common', specialties: [null], forms: ['base', 'broad_shoulders'], regionals: [null, 'thick_ruff'] },
      { model: 'base', rank: 'veteran', specialties: [null], forms: ['base', 'broad_shoulders'], regionals: [null, 'thick_ruff'] },
      { model: 'base', rank: 'elite', specialties: [null], forms: ['warchief', 'frostcrag'], regionals: [null, 'thick_ruff'] },
      null,
      null,
    ],
  }),
  cave_spider: buildCanonicalLookTable({
    familyId: 'cave_spider',
    archetype: 'crustacean_arachnid',
    assetIds: { base: 'cfam_spider_cave_weaver' },
    forms: ['base', 'long_spinneret', 'frostsilk', 'cinderweb', 'broodmother'],
    tiers: [
      { model: 'base', rank: 'adult', specialties: [null], forms: ['base', 'long_spinneret', 'frostsilk', 'cinderweb'], regionals: [null] },
      { model: 'base', rank: 'young', specialties: [null], forms: ['base', 'long_spinneret'], regionals: [null] },
      { model: 'base', rank: 'elite', specialties: [null], forms: ['broodmother', 'cinderweb'], regionals: [null] },
      null,
      null,
    ],
  }),
  giant_bat: buildCanonicalLookTable({
    familyId: 'giant_bat',
    archetype: 'avian_winged',
    assetIds: { base: 'cfam_bat_echo_giant' },
    forms: ['base', 'long_ear', 'ashwing', 'echo_lord', 'bloodwing'],
    tiers: [
      { model: 'base', rank: 'adult', specialties: [null], forms: ['base', 'long_ear', 'ashwing'], regionals: [null] },
      { model: 'base', rank: 'young', specialties: [null], forms: ['base', 'long_ear'], regionals: [null] },
      { model: 'base', rank: 'elite', specialties: [null], forms: ['bloodwing', 'echo_lord'], regionals: [null] },
      null,
      null,
    ],
  }),
  kobold: buildCanonicalLookTable({
    familyId: 'kobold',
    archetype: 'biped',
    assetIds: { base: 'cfam_kobold_tunnel_scout', elite: 'cfam_kobold_warren_hierarchy' },
    tiers: [
      { model: 'base', rank: 'common', specialties: [null], forms: ['base', 'split_ear'], regionals: [null, 'large_ears'] },
      { model: 'base', rank: 'veteran', specialties: [null], forms: ['base', 'split_ear'], regionals: [null, 'large_ears'] },
      { model: 'elite', rank: 'specialist', specialties: ['archer', 'heavy'], forms: ['base', 'split_ear', 'sapper_alchemist', 'crystal_delver'], regionals: [null, 'large_ears'] },
      { model: 'elite', rank: 'chief', specialties: [null], forms: ['base', 'split_ear', 'sapper_alchemist', 'crystal_delver'], regionals: [null, 'large_ears'] },
      null,
    ],
  }),
  skeleton: buildCanonicalLookTable({
    familyId: 'skeleton',
    archetype: 'biped',
    assetIds: { base: 'cfam_skeleton_crypt_warden' },
    tiers: [
      { model: 'base', rank: 'common', specialties: [null], forms: ['base', 'broken_rib'], regionals: [null, 'mineral_crust'] },
      { model: 'base', rank: 'veteran', specialties: [null], forms: ['base', 'broken_rib', 'bell_chanter', 'ash_archer'], regionals: [null, 'mineral_crust'] },
      { model: 'base', rank: 'specialist', specialties: ['archer', 'heavy'], forms: ['base', 'broken_rib', 'bell_chanter', 'ash_archer'], regionals: [null, 'mineral_crust'] },
      { model: 'base', rank: 'warden', specialties: [null], forms: ['base', 'broken_rib', 'bell_chanter', 'ash_archer'], regionals: [null, 'mineral_crust'] },
      null,
    ],
  }),
});

function extendGroupProfiles(group, registry) {
  let changed = false;
  const next = {};
  for (const [speciesId, profile] of Object.entries(group)) {
    const ext = THIN_FAMILY_LOOK_EXTENSIONS[profile.family.id];
    if (!ext) {
      next[speciesId] = profile;
      continue;
    }
    changed = true;
    const { family, ...specOnly } = profile;
    next[speciesId] = bindFamily(
      structuredClone(specOnly),
      {
        id: family.id,
        relation: family.relation,
        social: family.social,
        archetype: family.archetype,
        habitats: [...family.habitats],
        ranks: [...ext.ranks],
        forms: [...ext.forms],
        regional: { ...family.regional },
        lookTable: ext,
      },
      registry
    );
  }
  return changed ? Object.freeze(next) : group;
}

// A card id, a behaviour key and an appearance are three different identities.
export function compileFamilies(registry) {
  const definitions=[...hostileDefinitions,...wildDefinitions,...domesticDefinitions,...expansionDefinitions];
  const species=Object.fromEntries(definitions.map(({spec})=>[spec.speciesId,spec]));
  if (Object.keys(species).length!==definitions.length) throw Error('Duplicate species behaviour');
  const build=fn=>{
    const {profiles,missing}=fn({registry,species});
    if (missing.length) throw Error('Unbound species '+JSON.stringify(missing));
    return Object.freeze(profiles);
  };
  const camps=extendGroupProfiles(build(buildHostileFamilies),registry);
  const wild=extendGroupProfiles(build(buildWildFamilies),registry);
  const domestic=build(buildDomesticFamilies);
  const builtExpansion=buildExpansionFamilies({registry,species});
  if (builtExpansion.missing.length) throw Error('Unbound species '+JSON.stringify(builtExpansion.missing));
  const expansionCamps=builtExpansion.camps;
  const expansionWild=builtExpansion.wild;
  const expansionProfiles=builtExpansion.profiles;
  const expansionByCard=Object.freeze(Object.fromEntries(Object.values(expansionProfiles).map(p=>[p.family.id,p])));
  const expansion=Object.freeze({
    camps:expansionCamps,
    wild:expansionWild,
    profiles:expansionProfiles,
    byCard:expansionByCard,
    definitions:expansionDefinitions,
    campDefinitions:Object.freeze(expansionDefinitions.filter(row=>row.definition.social==='camp')),
    wildDefinitions:Object.freeze(expansionDefinitions.filter(row=>row.definition.social!=='camp')),
  });
  const profiles=Object.freeze({...camps,...wild,...domestic,...expansionProfiles});
  const byCard=Object.freeze(Object.fromEntries(Object.values(profiles).map(p=>[p.family.id,p])));
  if (Object.keys(byCard).length!==definitions.length) throw Error('Duplicate family card');
  // Old worlds may hold bears, slimes and ranks outside today's recruitment table.
  // Validate them against their original rules. Only new rolls use camps.
  const residents=Object.freeze({...camps,...SPECIES});
  return Object.freeze({camps,wild,domestic,expansion,profiles,byCard,residents});
}

export const families=compileFamilies(worldRegistry);
