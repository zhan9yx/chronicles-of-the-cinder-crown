import { bindFamily } from './FamilyProfile.js';
import { SPECIES } from './SpeciesEcology.js';

// Opt-in profiles for testing the handoff. They do not replace the campaign's persisted camp roster.
export function familyExamples(registry) {
  function example(id,speciesId,biomes,definition) {
    return bindFamily({...SPECIES[speciesId],biomes},{id,...definition},registry);
  }
  return Object.freeze({
    goblin:example('goblin','goblin_scavenger',['forest','ruin'],{
      relation:'hostile',social:'camp',archetype:'biped',habitats:['grove','ruin'],
      ranks:['common','veteran','specialist','chief','lord'],forms:['base','short_ear'],
      regional:{ruin:'dust_coat'},
    }),
    skeleton:example('skeleton','skeleton_warden',['ruin','subterranean'],{
      relation:'hostile',social:'camp',archetype:'biped',habitats:['ruin','mine'],
      ranks:['common','veteran','specialist','warden'],forms:['base','broken_rib'],
      regional:{subterranean:'mineral_crust'},
    }),
    lizardfolk:example('lizardfolk','lizardfolk_stalker',['swamp','river'],{
      relation:'hostile',social:'camp',archetype:'biped',habitats:['marsh','river'],
      ranks:['common','veteran','specialist','chief'],forms:['base','broad_crest'],
      regional:{swamp:'reed_frill'},
    }),
    slime:example('slime','mire_slime',['swamp'],{
      relation:'hostile',social:'colony',archetype:'floating_ethereal',habitats:['marsh'],
      ranks:['small','mature','massive'],forms:['base','double_lobe'],regional:{},
    }),
    bear:example('bear','mossback_bear',['forest'],{
      relation:'neutral',social:'solitary',archetype:'quadruped',habitats:['grove'],
      ranks:['adult','elder'],forms:['base','broad_back'],regional:{},
    }),
  });
}
