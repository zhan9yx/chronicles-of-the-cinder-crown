import { computeDeterministicHash128 } from '../../core/IdentityIds.js';
import { createRegionRngStreams } from '../generation/WorldRngStreams.js';
import { BOTANICAL_TREE_SPECIES_IDS, sampleBotanicalTreeGenome } from '../ProceduralBotanicalTrees3D.js';
import { BIOMES, CHUNK_SIZE_M } from '../MacroWorldGraph.js';
import { samplePlantHabit, validatePlantHabitat } from './PlantHabit.js';
import { compilePlantProfile } from './PlantDevelopment.js';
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

const DEV_KEYS=new Set(['age','stageIndex','nextGameSec','shapeSeed','profile']);
const DANGEROUS_KEYS=new Set(['__proto__','constructor','prototype']);
const MAX_STAGES=64;
const MAX_SHAPE_SEED_LENGTH=256;
const cleanZero=n=>n===0?0:n;
const fail=reason=>Object.freeze({ok:false,reason});
const isNonNegativeFinite=n=>typeof n==='number' && Number.isFinite(n) && n>=0;

function stageIndexForAge(stages,age) {
  let lo=0,hi=stages.length-1;
  while (lo<hi) {
    const mid=(lo+hi+1)>>1;
    if (age>=stages[mid].minAge) lo=mid;
    else hi=mid-1;
  }
  return lo;
}

function parseDevelopment(raw,expectedForm) {
  if (!raw || typeof raw!=='object' || Array.isArray(raw)) return fail('invalid_development');
  const proto=Object.getPrototypeOf(raw);
  if (proto!==Object.prototype && proto!==null) return fail('invalid_development');
  const own=Object.create(null);
  for (const key of Reflect.ownKeys(raw)) {
    if (typeof key!=='string') return fail('invalid_field_key');
    if (DANGEROUS_KEYS.has(key)) return fail('dangerous_property');
    const desc=Object.getOwnPropertyDescriptor(raw,key);
    if (!desc) return fail('invalid_development');
    if (!Object.hasOwn(desc,'value')) return fail('accessor_property');
    if (!desc.enumerable) return fail('non_enumerable_property');
    own[key]=desc.value;
  }
  if (own.ok===false) {
    const reason=typeof own.reason==='string' && own.reason.trim().length>0 ? own.reason : 'invalid_development';
    return fail(reason);
  }
  for (const key of Object.keys(own)) {
    if (!DEV_KEYS.has(key)) return fail('unknown_field');
  }
  if (!isNonNegativeFinite(own.age)) return fail('invalid_development_age');
  if (typeof own.stageIndex!=='number' || !Number.isSafeInteger(own.stageIndex) ||
      own.stageIndex<0 || own.stageIndex>=MAX_STAGES) return fail('invalid_development_stage');
  if (own.nextGameSec!==null && !isNonNegativeFinite(own.nextGameSec)) {
    return fail('invalid_development_next_game_sec');
  }
  if (typeof own.shapeSeed!=='string' || !own.shapeSeed.length ||
      own.shapeSeed.trim()!==own.shapeSeed || own.shapeSeed.length>MAX_SHAPE_SEED_LENGTH) {
    return fail('invalid_shape_seed');
  }
  const age=cleanZero(own.age);
  const stageIndex=cleanZero(own.stageIndex);
  const nextGameSec=own.nextGameSec===null?null:cleanZero(own.nextGameSec);
  const shapeSeed=own.shapeSeed;
  let compiled=null;
  if (own.profile!==undefined) {
    const checked=compilePlantProfile(own.profile);
    if (checked.ok===false) return checked;
    if (checked.form!==expectedForm) return fail('profile_form_mismatch');
    if (stageIndexForAge(checked.stages,age)!==stageIndex) return fail('development_stage_mismatch');
    const isLast=stageIndex===checked.stages.length-1;
    if (isLast ? nextGameSec!==null : nextGameSec===null) return fail('development_next_game_sec_mismatch');
    compiled=checked;
  }
  const value={age,stageIndex,nextGameSec,shapeSeed};
  if (compiled) value.profile=compiled;
  return {ok:true,value:Object.freeze(value)};
}

function treeColors(kind,rng) {
  const g=sampleBotanicalTreeGenome(kind.tree,rng.nextUint32(),{successionRole:'mature'});
  return [g.barkHex,g.midCrownHex,g.sunlitCrownHex];
}

function buildDevelopedPlant(info,baseRng,at,yaw,habitat,rawDevelopment,sample) {
  const {kind,id}=info;
  const expectedForm=kind.tree?'tree':kind.profile.form;
  const parsed=parseDevelopment(rawDevelopment,expectedForm);
  if (!parsed.ok) return parsed;
  const env=validatePlantHabitat(habitat,true);
  if (!env.ok) return fail(env.reason);
  const development=parsed.value;
  const devRng=baseRng.fork('development/'+development.shapeSeed);
  const {profile,colors}=development.profile
    ? {profile:{form:development.profile.form,stages:development.profile.stages},
      colors:kind.tree?treeColors(kind,devRng.fork('palette')):[...kind.colors]}
    : kind.tree?treeProfile(kind,development.age,devRng.fork('genome')):kind;
  let habit;
  try {
    habit=samplePlantHabit(profile,{id,age:development.age,habitat:env.value,rng:devRng.fork('habit')});
  } catch {
    return fail('invalid_habit');
  }
  if (habit.ok===false) return fail(habit.reason);
  let fit;
  try {
    fit=fitPlantRoots(habit,{at,yaw,sample});
  } catch {
    return fail('invalid_root_fit');
  }
  if (!fit.ok) return fit;
  const skeletonRng=devRng.fork('skeleton');
  const skeleton=lod=>buildBranchSkeleton(habit,{rng:skeletonRng,lod,contacts:fit.contacts});
  let permanent;
  try {
    permanent=skeleton(1);
  } catch {
    return fail('invalid_skeleton');
  }
  if (permanent.ok===false) return fail(permanent.reason);
  let shape;
  try {
    shape=plantColliders(habit,permanent,{at:fit.at,yaw,policy:kind.policy});
  } catch {
    return fail('invalid_collider');
  }
  let wind;
  try {
    wind=plantWindBinding(habit,fit);
  } catch {
    return fail('invalid_wind');
  }
  return {ok:true,...info,fit,habit,yaw,colors,shape,wind,permanent,development,
    skeleton:lod=>lod===0 || lod==='near'?skeleton(0):permanent};
}

export function buildPlant(seed,worldId,placement,sample) {
  const {regionId,placementId,species,at,yaw=0,age=1,habitat={}}=placement;
  const info=plantSite(worldId,regionId,placementId,species);
  const {kind,id}=info;
  const rng=rngFor(seed,regionId).fork('plants/'+placementId);
  if (Object.hasOwn(placement,'development')) {
    const devDesc=Object.getOwnPropertyDescriptor(placement,'development');
    if (!devDesc || !Object.hasOwn(devDesc,'value')) return fail('accessor_property');
    if (!devDesc.enumerable) return fail('non_enumerable_property');
    if (devDesc.value!==undefined) {
      return buildDevelopedPlant(info,rng,at,yaw,habitat,devDesc.value,sample);
    }
  }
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
