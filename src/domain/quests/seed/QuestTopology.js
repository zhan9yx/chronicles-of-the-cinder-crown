/** Chapter dependencies refer to authored IDs, never generated instance IDs. */
export function outcomes(q) {
  const options=q.stages.filter(s=>s.kind==='ending')
    .map(s=>({endingId:s.id,hook:s.aftermath.spawnFollowupHook}));
  if(q.timeLimitSpec) options.push({endingId:'expired',hook:q.timeLimitSpec.expiredAftermath.spawnFollowupHook});
  return options;
}

function requirements(spec) {
  return new Set([...(spec.prereqQuestIds??[]),...(spec.prereqEndings??[]).map(e=>e.questId)]);
}

/** AND between prior quests, OR between admitted endings for a given quest. */
export function chapterReady(q,history,hour) {
  const spec=q.seriesSpec;
  if(!spec || spec.chapterIndex===1) return true;
  const previous=Object.values(history).find(row=>row.seriesId===spec.seriesId &&
    row.chapterIndex===spec.chapterIndex-1);
  if(!previous || hour-previous.hour<(spec.minDelayHours??0)) return false;
  if(spec.afterHook && previous.hook!==spec.afterHook) return false;
  for(const key of requirements(spec)) {
    const row=history[key];
    if(!row || row.seriesId!==spec.seriesId) return false;
    const choices=spec.prereqEndings?.filter(e=>e.questId===key);
    if(choices?.length && !choices.some(e=>e.endingId===row.endingId)) return false;
    if(!choices?.length && row.endingId==='expired' && !(spec.afterHook && previous===row)) return false;
  }
  return !Object.values(history).some(row=>row.seriesId===spec.seriesId && row.chapterIndex===spec.chapterIndex);
}

function validateSeries(group) {
  const first=group.find(q=>q.seriesSpec.chapterIndex===1);
  const {seriesId,seriesTitleZh,totalChapters}=group[0].seriesSpec;
  const fail=why=>{throw Error('Invalid series '+seriesId+': '+why);};
  if(!first || group.filter(q=>q.seriesSpec.chapterIndex===1).length!==1 || totalChapters>group.length)
    fail('missing or duplicate root or chapter');
  const byId=new Map(group.map(q=>[q.id,q]));
  for(const q of group) {
    const spec=q.seriesSpec,refs=requirements(spec);
    if(spec.seriesTitleZh!==seriesTitleZh || spec.totalChapters!==totalChapters) fail('inconsistent chapter metadata');
    if(spec.chapterIndex===1 && (refs.size || spec.afterHook || spec.minDelayHours)) fail('root prerequisites');
    if(spec.chapterIndex>1 && !spec.afterHook &&
      ![...refs].some(id=>byId.get(id)?.seriesSpec.chapterIndex===spec.chapterIndex-1)) fail('orphan '+q.id);
    for(const id of refs) {
      const parent=byId.get(id);
      if(!parent || parent.seriesSpec.chapterIndex>=spec.chapterIndex) fail('missing prerequisite or cycle '+id);
    }
    for(const {questId,endingId} of spec.prereqEndings??[]) {
      if(!outcomes(byId.get(questId)).some(o=>o.endingId===endingId)) fail('unknown ending '+endingId);
    }
  }
  // Check reachable branches with the same predicate as the director. Carry only
  // ancestor outcomes future chapters actually test, to avoid Cartesian growth.
  let paths=[{}];
  for(let index=1;index<=totalChapters;index++) {
    const candidates=group.filter(q=>q.seriesSpec.chapterIndex===index);
    const reached=new Set(),next=new Map();
    const needed=new Set(group.filter(q=>q.seriesSpec.chapterIndex>index).flatMap(q=>[...requirements(q.seriesSpec)]));
    for(const path of paths) {
      const eligible=candidates.filter(q=>chapterReady(q,path,Infinity));
      if(eligible.length>1) fail('ambiguous sibling chapters '+eligible.map(q=>q.id));
      for(const q of eligible) {
        reached.add(q);
        if(index===totalChapters) continue;
        const rest=Object.fromEntries(Object.entries(path).filter(([id])=>needed.has(id)));
        for(const outcome of outcomes(q)) {
          const history={...rest,[q.id]:{...outcome,seriesId,chapterIndex:index,hour:0}};
          next.set(JSON.stringify(history),history);
        }
      }
    }
    if(!candidates.length || reached.size!==candidates.length) fail('unreachable chapter '+index);
    paths=[...next.values()];
  }
}

/** Check hooks across packs, including the alternate route created by a timeout. */
export function validateTopology(quests) {
  const groups=new Map(),consumers=new Set();
  for(const q of quests) {
    const spec=q.seriesSpec;
    if(spec) {
      if(!groups.has(spec.seriesId)) groups.set(spec.seriesId,[]);
      groups.get(spec.seriesId).push(q);
    }
    for(const key of [spec?.afterHook,q.triggerSpec.afterHook]) if(key) consumers.add(key);
  }
  for(const group of groups.values()) validateSeries(group);
  const pending=new Set(quests),produced=new Set(),seen=new Set();
  while(pending.size) {
    const before=pending.size;
    for(const q of pending) {
      const hook=q.seriesSpec?.afterHook??q.triggerSpec.afterHook;
      if(hook && !produced.has(hook)) continue;
      if(q.seriesSpec && [...requirements(q.seriesSpec)].some(key=>!seen.has(key))) continue;
      const late=q.timeLimitSpec?.expiredAftermath.spawnFollowupHook;
      if(late && !consumers.has(late)) throw Error('Unknown expiry follow-up hook '+late);
      pending.delete(q);
      seen.add(q.id);
      for(const row of outcomes(q)) if(row.hook) produced.add(row.hook);
    }
    if(pending.size===before) throw Error('Unknown follow-up hook or circular dependency '+[...pending].map(q=>q.id));
  }
  return quests;
}

export function deadlineAt(spec,hour) {
  if(!spec) return null;
  const duration=spec.durationHours?hour+spec.durationHours:Infinity;
  const dawn=Math.floor((hour-5)/24)*24+29;
  const end=spec.deadlineWindow==='dawn'?Math.min(dawn,duration):duration;
  return Number.isFinite(end)?end:null;
}

export function hasExpired(a,ctx) {
  return (a.deadlineHour!=null && ctx.hour>=a.deadlineHour) ||
    (a.q.timeLimitSpec?.deadlineWindow==='storm_clears' && !!ctx.weather && ctx.weather!=='storm');
}

/** Only discovered chapter identity and the current deadline enter UI payloads. */
export function questHeading(q,deadlineHour) {
  const out={topology:q.seriesSpec?'series':'standalone'};
  if(q.seriesSpec) {
    const {seriesId,seriesTitleZh,chapterIndex,totalChapters}=q.seriesSpec;
    Object.assign(out,{seriesId,seriesTitleZh,chapterIndex,totalChapters});
  }
  if(q.timeLimitSpec) Object.assign(out,{deadlineHour,urgencyLabelZh:q.timeLimitSpec.urgencyLabelZh});
  return out;
}
