import common from './00_foundation/common.json' with {type:'json'};
import terrain from './10_habitats/terrain.json' with {type:'json'};
import species from './20_ecology/species.json' with {type:'json'};
import materials from './30_goods/materials.json' with {type:'json'};
import supplies from './30_goods/supplies.json' with {type:'json'};
import places from './40_local/places.json' with {type:'json'};
import quests from './40_local/quests.json' with {type:'json'};
import { createWorldRegistry } from '../../domain/world/WorldRegistry.js';

export const worldLayers = {common,terrain,species,materials,supplies,places,quests};
export const worldRegistry = createWorldRegistry(worldLayers);
