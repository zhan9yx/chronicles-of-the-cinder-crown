/** Pure gate. No raw luck or undiscovered candidates leave the director through the journal. */
export function evaluateTrigger(q,context,config={}) {
  const {triggerSpec:t,worldSeedAllocation:a}=q;
  const luck=Math.max(0,Math.min(1,context.playerProfile?.hiddenLuck ?? 0));
  const behaviors=new Set(context.recentBehaviors);
  if(q.timeLimitSpec?.deadlineWindow==='storm_clears' && context.weather!=='storm') return 0;
  if (t.afterHook && !context.followupHooks?.includes(t.afterHook)) return 0;
  const allowed=(list,value)=>!list.length||list.includes(value);
  if(!allowed(a.regions,context.regionId)||!allowed(t.regions,context.regionId)||
    !allowed(t.biomes,context.biome)||!allowed(t.weather,context.weather)||
    !allowed(t.timeOfDay,context.timeOfDay)||luck<t.minHiddenLuck) return 0;
  if(t.behavioralHooks.some(h=>h==='carried_item_tag' ? !context.itemTags?.includes(t.itemTag) : !behaviors.has(h))) return 0;
  for(const {key,op,value} of t.worldStatePredicates) {
    const n=context.worldState?.[key];
    if(!Number.isFinite(n) || !(op==='gte'?n>=value:op==='lte'?n<=value:n===value)) return 0;
  }
  const {base,gain,exponent}=t.luckWeightCurve;
  return Math.min(1,Math.max(0,(base+gain*luck**exponent)*(config.triggerMultiplier??1)));
}

export function stageAvailable(stage,context) {
  return (stage.requires||[]).every(r=>r==='lowTide'?context.worldState?.lowTide===1:
    r==='privateWorld'?context.privateWorld===true:context.timeOfDay==='night');
}

export function resolveChoice(c,context) {
  const t=c.check;
  if(!t) return c.to;
  const actual=t.type==='luck'?context.playerProfile?.hiddenLuck:t.type==='skill'?
    context.skills?.[t.key]:context.items?.[t.key];
  return Number.isFinite(actual) && actual>=t.value?c.to:c.failTo;
}
