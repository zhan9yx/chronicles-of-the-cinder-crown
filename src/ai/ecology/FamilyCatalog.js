import { worldRegistry } from '../../content/world_registry/index.js';
import { SPECIES } from './SpeciesEcology.js';
import { buildHostileFamilies, hostileDefinitions } from './families/HostileFamilies.js';
import { buildWildFamilies, wildDefinitions } from './families/WildFamilies.js';
import { buildDomesticFamilies, domesticDefinitions } from './families/DomesticFamilies.js';
import { buildExpansionFamilies, expansionDefinitions } from './families/ExpansionFamilies.js';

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
  const camps=build(buildHostileFamilies),wild=build(buildWildFamilies),domestic=build(buildDomesticFamilies);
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
