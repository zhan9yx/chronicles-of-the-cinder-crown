import { actionNames } from './CreatureActions.js';
import { motionDNA } from './CreatureMotionDNA.js';

const fields = ['familyId', 'rank', 'specialty', 'form', 'regional'];
const subset = (list, allowed) => Array.isArray(list) && list.length > 0 &&
  new Set(list).size === list.length && Array.from(list).every(key => allowed.includes(key));

function regions(spec) {
  const { regional } = spec.family;
  return [...new Set(spec.biomes.map(id => Object.hasOwn(regional, id) ? regional[id] : null))];
}

// Only tier 2 draws a role in specialtyFor. A third growth stage need not have roles.
function specialties(spec, rank) {
  return rank === spec.family.ranks[2] && spec.specialistRoles.length ? spec.specialistRoles : [null];
}

/**
 * Internal selection rule shared by the catalog and the live resolver. Ordinary, uncoated
 * looks use ranks x forms. Each additional look is a complete familyLook result, e.g.
 * {familyId:'goblin', rank:'specialist', specialty:'mage', form:'base', regional:'dust_coat'}.
 * Explicit nulls matter. Never combine a specialty from one row with a coat from another.
 */
export function declaredLooks(spec, entry) {
  const f = spec.family, binding = entry?.creatureFamily;
  if (binding?.version !== 1 || binding.id !== f.id) throw TypeError('Model family mismatch');
  const { ranks, forms, looks = [] } = binding;
  if (!subset(ranks, f.ranks) || !subset(forms, f.forms)) throw TypeError('Unsupported form or rank');
  const coats = regions(spec);
  if (!Array.isArray(looks)) throw TypeError('Invalid creatureFamily.looks');
  for (const row of looks) {
    if (row?.familyId !== f.id || !fields.every(key => Object.hasOwn(row, key)) ||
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
function catalogModel(spec, entry) {
  if (entry?.creatureFamily?.id !== spec.family.id || typeof entry.buildVisual !== 'function' ||
      entry.motionProfile?.archetype !== spec.family.archetype ||
      !subset(entry.availableActions, Object.keys(actionNames)) ||
      !spec.availableActions.every(key => entry.availableActions.includes(key))) return null;
  try {
    motionDNA(entry.motionProfile);
    return declaredLooks(spec, entry);
  } catch (error) {
    if (error instanceof TypeError || error instanceof RangeError) return null;
    throw error;
  }
}

/** Report exact declarations only. Runtime degradation never closes a catalog gap. */
export function familyCoverage(spec, entries) {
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
