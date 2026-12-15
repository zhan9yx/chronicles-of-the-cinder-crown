import { locomotors, motionDNA } from '../../core/creature_motion/CreatureMotionDNA.js';
import { actionNames } from '../../core/creature_motion/CreatureActions.js';
import { validateSpecies } from './SpeciesEcology.js';
import { specialtyFor } from './VariantSpawner.js';

const id=v=>typeof v==='string' && /^[a-z][a-z0-9_]*$/.test(v);
const ids=a=>Array.isArray(a) && a.length && new Set(a).size===a.length && Array.from(a).every(id);
function check(ok,why) {
  if (!ok) throw TypeError('Creature family: '+why);
}

function freeze(o) {
  if (o && typeof o==='object') {
    Object.values(o).forEach(freeze);
    Object.freeze(o);
  }
  return o;
}

/** One ecological identity per registry card. A role, coat or regional form never creates a species. */
export function bindFamily(spec,definition,registry) {
  const {id:familyId,relation,social,archetype,ranks,forms,regional,habitats}=definition;
  const card=registry.get(familyId);
  check(id(familyId) && card?.id===familyId && card.kind==='creature','missing creature '+familyId);
  check(!validateSpecies(spec).length && id(spec.speciesId) && card.species===spec.speciesId,'unlinked species');
  check(['hostile','neutral','friendly'].includes(relation),'relation');
  check(['camp','pack','herd','solitary','colony','domestic'].includes(social),'social');
  check(id(archetype) && Object.hasOwn(locomotors,archetype),'archetype');
  check(ids(ranks) && ranks.length<=5 && ids(forms) && forms.includes('base'),'ranks/forms');
  check(social!=='domestic' || relation!=='hostile','domestic hostility');
  check(social==='camp' || (!spec.canParley && !spec.specialistRoles.length && ranks.length<=3),'social roles');
  check(ids(habitats) && habitats.every(h=>card.habitats.includes(h)),'unknown habitat');
  check(regional && Object.getPrototypeOf(regional)===Object.prototype &&
    Object.entries(regional).every(([biome,shape])=>id(biome) && id(shape)),'regional forms');
  check(ids(spec.biomes),'runtime biome allowlist');
  check(Object.keys(regional).every(key=>spec.biomes.includes(key)),'unreachable regional form');
  const activities=Object.values(spec.phaseSlots).map(([activity])=>activity);
  activities.push(...Object.values(spec.weatherOverrides));
  if (social==='camp') activities.push(spec.watch[0]);
  check(activities.every(a=>spec.availableActions?.includes(spec.animationMap[a])),'missing routine clip');
  return freeze(structuredClone({...spec,family:{id:familyId,relation,social,archetype,
    ranks,forms,regional,habitats}}));
}

// Host resolves visuals from the persisted appearance. The same T2 specialty drives role and model.
export function familyLook(spec,appearance) {
  const {speciesId,tier,actorId,biomeId,morphHash}=appearance;
  const f=spec.family;
  check(f && speciesId===spec.speciesId && Number.isInteger(tier) && tier>=0 &&
    tier<f.ranks.length && spec.biomes.includes(biomeId) && typeof actorId==='string' && actorId &&
    typeof morphHash==='string' && /^[a-f0-9]{8}$/.test(morphHash),'incompatible appearance');
  return {familyId:f.id,rank:f.ranks[tier],specialty:specialtyFor(spec,tier,actorId),
    form:f.forms[parseInt(morphHash,16)%f.forms.length],
    regional:Object.hasOwn(f.regional,biomeId)?f.regional[biomeId]:null};
}

// Author a single optional blueprint per pack model. Validate clips against the actual bound handle.
export function checkFamilyModel(spec,entry,handle) {
  const f=spec.family, binding=entry.creatureFamily;
  check(f && binding?.id===f.id && binding.version===1,'model family mismatch');
  check(entry.motionProfile?.archetype===f.archetype && typeof handle?.animate==='function','locomotor mismatch');
  motionDNA(entry.motionProfile);
  check(ids(binding.ranks) && binding.ranks.every(k=>f.ranks.includes(k)) &&
    ids(binding.forms) && binding.forms.every(k=>f.forms.includes(k)),'unsupported form or rank');
  const actions=entry.availableActions, clips=handle?.availableActions;
  check(ids(actions) && actions.every(k=>Object.hasOwn(actionNames,k)) &&
    spec.availableActions.every(k=>actions.includes(k)),'missing declared clip');
  check(Array.isArray(clips) && actions.every(k=>clips.includes(k)),'missing model clip');
  return true;
}
