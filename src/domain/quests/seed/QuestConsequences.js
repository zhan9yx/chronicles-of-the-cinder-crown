import { questHeading } from './QuestTopology.js';

/** The same world ledger is updated once for an ending or an unattended deadline. */
export function applyConsequences(binder,run,endingId,hour,effects) {
  const {q,instance,region}=run;
  const {unlockFlag,spawnFollowupHook,factionId,factionRepDelta,priceDelta=0}=effects;
  const ledger=binder.aftermath;
  if(unlockFlag) {
    binder.quests.setWorldFlag(unlockFlag,true,instance);
    if(!ledger.flags.includes(unlockFlag)) ledger.flags.push(unlockFlag);
  }
  if(spawnFollowupHook && !ledger.hooks.includes(spawnFollowupHook)) ledger.hooks.push(spawnFollowupHook);
  ledger.prices[region]=Math.min(.25,Math.max(-.25,(ledger.prices[region]||0)+priceDelta));
  if(factionId) {
    ledger.standings[factionId]=(ledger.standings[factionId]||0)+factionRepDelta;
    binder.standing?.applyStandingDelta({factionId,delta:factionRepDelta,commandId:'seed_'+instance});
  }
  // Generated incidents already have bounded diary pages. Only authored history
  // can be referenced by ID in a later chapter.
  if(q.seriesSpec || q.timeLimitSpec || binder.storylines?.owns(q.id)) {
    ledger.outcomes[q.id]={...questHeading(q,run.deadlineHour),instance,region,endingId,hour,
      status:endingId==='expired'?'expired':'completed',hook:spawnFollowupHook??null};
  }
}

export function expireRun(binder,run,ctx) {
  const {q,instance}=run;
  const wasActive=binder.active===run;
  const at=Math.min(ctx.hour,run.deadlineHour??Infinity);
  if(!binder.quests.expireQuest(instance,binder.passportId,at)) throw Error('Invalid expiry '+instance);
  const effects=q.timeLimitSpec.expiredAftermath;
  if(wasActive) {
    binder.clear();
    binder.active=null;
  } else binder.background.delete(q.id);
  applyConsequences(binder,run,'expired',at,effects);
  const page={...questHeading(q,run.deadlineHour),title:q.title,status:'expired',journalZh:effects.journalZh,
    ...(effects.reactionZh?{reactionZh:effects.reactionZh}:{})};
  binder.recordPage(page,run);
  binder.notify({...page,text:page.journalZh,wasActive});
  return {ok:true,expired:true,instance,...page};
}
