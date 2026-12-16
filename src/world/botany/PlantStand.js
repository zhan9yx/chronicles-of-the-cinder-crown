import { computeDeterministicHash128 } from '../../core/IdentityIds.js';
import { createRegionRngStreams } from '../generation/WorldRngStreams.js';
import { BOTANICAL_TREE_SPECIES_IDS, sampleBotanicalTreeGenome } from '../ProceduralBotanicalTrees3D.js';
import { BIOMES, CHUNK_SIZE_M } from '../MacroWorldGraph.js';
import { samplePlantHabit } from './PlantHabit.js';
import { buildBranchSkeleton } from './BranchSkeleton.js';
import { fitPlantRoots } from './RootContact.js';
import { plantWindBinding } from './PlantWind.js';
import { plantColliders } from './PlantCollision.js';

export const plantVersion = 1;
const hour = 3600000;
const crop = (itemId,from,durability,regrowMs,requiresCut=false) =>
  ({itemId,from:[from],durability,regrowMs,requiresCut,portions:1});
const patch = (form,heightM,radiusM,branchCount,leafDensity,flex) =>
  ({form,stages:[{minAge:0,heightM,radiusM,branchCount,leafDensity,flex}]});

// Material card, growth habit and inventory ID are separate. A fallen log
// offers wood. Taking resin or berries must leave the supporting plant intact.
const kinds = {
  yarrow:{profile:patch('shrub',[.31,.66],[.22,.38],[5,10],[.58,.92],[.5,.9]),
    colors:[0x497233,0x8cab51,0xfff3cc],policy:'passable',yield:crop('herb','grove',1,hour)},
  bramble:{profile:patch('shrub',[.72,1.4],[.6,.98],[8,13],[.64,.97],[.24,.54]),
    colors:[0x604327,0x467537,0x532044],policy:{mode:'slow',speedScale:.6},perennial:true,
    yield:{...crop('sweet_forest_berry','grove',1,2*hour),conditions:['fruit_ripe']}},
  cattail:{profile:patch('reed',[.75,1.8],[.43,.77],[9,17],[.75,1],[.62,.95]),
    colors:[0x86934c,0x58752d,0x713a23],policy:'passable',
    yield:{...crop('bog_reed_pollen_dust','marsh',2,hour,true),conditions:['pollen_ready']}},
  lily:{profile:patch('floating',[.045,.16],[.29,.7],[3,7],[.6,.94],[.16,.42]),
    colors:[0x315929,0x599434,0xf7d9dc],policy:'passable'},
  stump:{profile:patch('stump',[.33,.83],[.24,.56],[2,6],[.2,.85],[0,0]),
    colors:[0x643f25,0xb77538,0xdba755],policy:'solid'},
  log:{profile:patch('log',[.46,.85],[1.1,2],[3,8],[.5,.92],[0,0]),
    colors:[0x674126,0xc7904e,0x8e4d23],policy:'solid',yield:crop('timber','grove',2,12*hour,true)},
  maple:{tree:BOTANICAL_TREE_SPECIES_IDS.CRIMSON_AUTUMN_MAPLE,policy:'solid',
    yield:crop('timber','grove',3,24*hour,true)},
  spruce:{tree:BOTANICAL_TREE_SPECIES_IDS.TOWERING_ALPINE_SPRUCE,policy:'solid',perennial:true,
    yield:crop('resin','deep_forest',1,4*hour)},
};

export function plantSite(worldId,regionId,placementId,species) {
  if (![worldId,regionId,placementId].every(s=>typeof s==='string' && s.trim()===s && s && s.length<=128) ||
      !Object.hasOwn(kinds,species)) throw Error('Unknown plant placement');
  const id='flora/'+computeDeterministicHash128(JSON.stringify([worldId,plantVersion,regionId,placementId]));
  const kind=kinds[species];
  const site=kind.yield && {worldId,regionId,generatorVersion:plantVersion,placementId,hostId:id,
    portId:'crop',...kind.yield};
  return {id,site,species,kind};
}

// The standing forest's existing age and palette sampler also drives the
// harvestable trees. A low skirt is allowed on open-grown conifers.
function treeProfile(kind,age,rng) {
  const successionRole=age<1?'sapling':age<2?'mature':'mother_elder';
  const g=sampleBotanicalTreeGenome(kind.tree,rng.nextUint32(),{successionRole});
  const {heightM:h,crownRadiusM:r,branchCount:n}=g;
  const pine=kind===kinds.spruce;
  // Convert the existing spruce stamper's 7 to 14 whorls into individual
  // arms. Its nominal skirt starts one fifth of the way up the trunk.
  const whorls=Math.max(7,Math.min(14,Math.round(.8*h/1.05)));
  const branches=pine?4*whorls:Math.max(8,Math.round(n*1.4));
  return {colors:[g.barkHex,g.midCrownHex,g.sunlitCrownHex],
    profile:{form:'tree',stages:[{minAge:0,heightM:[h,h],radiusM:[r,r],branchCount:[branches,branches+3],
      firstBranchM:pine?[.08*h,.35*h]:[.29*h,.5*h],leafDensity:[.66,.98],flex:[.1,.22]}]}};
}

function rngFor(seed,regionId) {
  return createRegionRngStreams({worldSeed:seed,generatorVersion:plantVersion,regionId}).ecology;
}

const woodland=['yarrow','bramble','maple','spruce','log','stump','yarrow','bramble'];
const dryStands=new Map([
  [BIOMES.ALPINE_PINE_RIDGE,['spruce','log','stump','spruce','yarrow']],
  [BIOMES.HIGHLAND_MEADOW,['yarrow','bramble','maple','yarrow']],
  [BIOMES.SUNKEN_MARSH_RUINS,['stump','bramble','log','yarrow']],
  [BIOMES.BROKEN_BADLANDS,['stump','yarrow']],
  [BIOMES.ABYSSAL_CRAG,[]],[BIOMES.WALLED_TOWN,[]],[BIOMES.SILVER_CITADEL,[]],
]);

// One candidate per terrain chunk. Never retry at another location because
// a neighbour, road, biome boundary or exclusion is unavailable this frame.
export function planPlant(seed,chunk,sample) {
  const {cx,cz}=chunk;
  const regionId=cx+','+cz;
  const rng=rngFor(seed,regionId).fork('plants/stand');
  const x=cx*CHUNK_SIZE_M+rng.range(3,CHUNK_SIZE_M-3);
  const z=cz*CHUNK_SIZE_M+rng.range(3,CHUNK_SIZE_M-3);
  const surface=sample(x,z);
  if (!surface || !(surface.normal?.[1]>.78)) return null;
  const depth=surface.waterY===null?-Infinity:surface.waterY-surface.groundY;
  const dry=dryStands.get(surface.material)??woodland;
  if (!dry.length || depth>.35) return null;
  const species=depth<-.105?dry[rng.nextInt(0,dry.length-1)]:
    depth>.28 || (depth>=.04 && rng.nextFloat()<.5)?'lily':'cattail';
  const nearTrunk=chunk.treeStats?.trees?.some(tree=>Math.hypot(tree.wx-x,tree.wz-z)<(kinds[species].tree?3:1));
  const nearDebris=chunk.forestDebrisStats?.items?.some(d=>
    Math.hypot(d.wx-x,d.wz-z)<Math.max(d.radiusM??0,(d.lengthM??0)*.5)+.65);
  if (nearTrunk || nearDebris) return null;
  return {regionId,placementId:'stand/'+species,species,at:[x,surface.groundY,z],
    yaw:rng.range(-Math.PI,Math.PI),age:rng.nextInt(0,2),
    habitat:{competition:rng.nextFloat(),exposure:1-surface.normal[1],moisture:depth>=-.105?1:.5}};
}

export function buildPlant(seed,worldId,placement,sample) {
  const {regionId,placementId,species,at,yaw=0,age=1,habitat={}}=placement;
  const info=plantSite(worldId,regionId,placementId,species);
  const {kind,id}=info;
  const rng=rngFor(seed,regionId).fork('plants/'+placementId);
  const {profile,colors}=kind.tree?treeProfile(kind,age,rng.fork('genome')):kind;
  const habit=samplePlantHabit(profile,{id,age,habitat,rng});
  if (habit.ok===false) return habit;
  const fit=fitPlantRoots(habit,{at,yaw,sample});
  if (!fit.ok) return fit;
  const skeleton=lod=>buildBranchSkeleton(habit,{rng,lod,contacts:fit.contacts});
  const permanent=skeleton(1);
  const shape=plantColliders(habit,permanent,{at:fit.at,yaw,policy:kind.policy});
  const wind=plantWindBinding(habit,fit);
  return {ok:true,...info,fit,habit,yaw,colors,shape,wind,permanent,
    skeleton:lod=>lod===0?skeleton(0):permanent};
}
