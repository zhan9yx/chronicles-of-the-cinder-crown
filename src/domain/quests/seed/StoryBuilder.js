/** Data-only author helpers. A row is one playable node or one explicit consequence. */
export const port='hub_grand_freeport';
export const people='pack_c2_races_classes_builds';
export const relics='pack_c2_relics_artifacts_curios';
export const human='c2_rc_race_morningstar_human';
export const ledger='c5_rel_smuggler_false_bottom_ledger_box';

export function actor(id,name,role,traits,anchor,entry,assetId=human,schedule=[]) {
  return {id,name,role,traits,packId:people,assetId,anchor,entry,schedule};
}
export function scene(id,anchor,assetId,placement='dry',packId=relics,kind='clue') {
  return {id,anchor,placement,props:[{assetId,packId,kind,x:1.2,z:.6}]};
}
/** A plain prop also usable in combat scenery. Legacy readers see its verified fallback. */
export function requestedProp(request,x,z,kind='prop') {
  return {packId:request.fallbackPackId,assetId:request.fallbackAssetId,customAssetRef:request.assetId,kind,x,z};
}
/** v2 keeps the compact v1 tuple prefix for saved blueprints and old authors. */
export function beat(key,kind,where,speaker,objectiveZh,journalZh,clueFlavorZh,text,choices,requires=[]) {
  return [key,kind,where,speaker,text,choices,requires,{objectiveZh,journalZh,...(clueFlavorZh==null?{}:{clueFlavorZh})}];
}
/** A tactical stage has no dialogue or synthetic victory button. */
export function combatBeat(id,scene,objectiveZh,journalZh,combat,requires=[]) {
  return {id,kind:'combat',scene,objectiveZh,journalZh,combat,requires};
}
export function ending(key,reactionZh,text,reward,faction,delta,price=0,follow) {
  return [key,text,reward,faction,delta,price,follow,reactionZh];
}
export function story({id,title,tier,probability=1,exclusiveGroup,trigger={},cast,scenes,beats,endings,
  voiceVersion,schemaVersion,seriesSpec,timeLimitSpec,discoverySpec,customAssetRequests,worldRefs,topology=seriesSpec?'series':'standalone',setting}) {
  const triggerSpec={minHiddenLuck:0,luckWeightCurve:{base:1,gain:0,exponent:1},regions:[],biomes:[],
    timeOfDay:[],weather:[],behavioralHooks:[],worldStatePredicates:[],cooldownHours:0,repeatable:false,...trigger};
  const worldSeedAllocation={probability,cap:triggerSpec.repeatable?365:1,regions:triggerSpec.regions,
    ...(exclusiveGroup?{exclusiveGroup}:{})};
  const dialogues=[],stages=[];
  for(const row of beats) {
    if(row.kind==='combat') { stages.push(row); continue; }
    const [key,kind,where,speaker,text,choices,requires=[],registers]=row;
    const textKey=id+'_'+key;
    stages.push({id:key,kind,scene:where,dialogue:key,requires,...registers});
    dialogues.push({id:key,speaker,textKey,text,choices:choices.map(([choice,text,to,check,failTo])=>({
      id:choice,textKey:textKey+'_'+choice,text,to,...(check?{check,failTo}:{})
    }))});
  }
  const rewards=new Set();
  for(const [key,text,reward,faction,delta,tradePriceDelta=0,follow,reactionZh] of endings) {
    rewards.add(reward);
    const textKey=id+'_'+key;
    stages.push({id:key,kind:'ending',textKey,text,reward,...(reactionZh?{reactionZh}:{}),aftermath:{unlockFlag:textKey,
      factionDelta:{id:faction,delta},tradePriceDelta,...(follow?{spawnFollowupHook:follow}:{})}});
  }
  const voice={voiceVersion:voiceVersion??(schemaVersion>=3?3:beats.some(row=>row[7])?2:undefined)};
  if(voice.voiceVersion===undefined) delete voice.voiceVersion;
  const specs=Object.fromEntries(Object.entries({topology,seriesSpec,timeLimitSpec,schemaVersion,setting,discoverySpec,customAssetRequests,worldRefs})
    .filter(([,value])=>value!==undefined));
  return {id,title,tier,...voice,...specs,triggerSpec,worldSeedAllocation,cast,scenes,start:beats[0].id??beats[0][0],stages,dialogues,rewards:[...rewards]};
}
