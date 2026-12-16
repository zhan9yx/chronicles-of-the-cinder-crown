import { gameHour, questHudTelemetry, weatherAt } from './SeedQuestTelemetry.js';

/** Supply actions to the HUD without exposing undiscovered quest graphs or world telemetry. */
export function connectQuestJournal(game, director) {
  const {binder} = director;
  let closed = false;
  function refresh() {
    if (!closed) game.hud.updateQuestTracker?.(questHudTelemetry(binder));
  }
  function act(operation) {
    if (closed || !binder.context || game.combat?.inCombat || game.multiplayerRuntime?.session?.roomId) return false;
    const ctx = {...binder.context,hour:gameHour(game),weather:weatherAt(game)};
    director.advanceClock(ctx);
    const result = operation(ctx);
    refresh();
    return result;
  }
  const actions = {
    acceptQuest:id=>act(ctx=>binder.acceptQuest(id,ctx)),
    declineQuest:id=>act(ctx=>binder.declineQuest(id,ctx)),
    deferQuest:id=>act(()=>binder.deferQuest(id)),
    promoteLeadToActive:id=>act(ctx=>binder.promoteLeadToActive(id,ctx)),
    trackQuest:id=>act(ctx=>binder.trackQuest(id,ctx)),
    untrackQuest:()=>act(()=>binder.untrackQuest()),
    cycleTrackedQuest:()=>act(ctx=>binder.cycleTrackedQuest(ctx)),
  };
  const listJournalByCategory = () => binder.listJournalByCategory();
  const detach = game.hud.bindQuestJournal?.({actions,listJournalByCategory});
  return {
    api:{
      ...actions,listJournalByCategory,
      recordLead:(id,summary)=>act(ctx=>director.recordLead(id,summary,ctx)),
      offerQuest:id=>act(ctx=>director.offerQuest(id,ctx)),
      inspectObject:id=>act(ctx=>director.inspectObject(id,ctx)),
      getTrackedQuestHud:()=>questHudTelemetry(binder),
      assetDiagnostics:()=>binder.assetDiagnostics(),
    },
    refresh,
    dispose() { closed = true; detach?.(); },
  };
}
