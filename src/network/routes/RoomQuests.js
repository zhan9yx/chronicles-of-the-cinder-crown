// The injected QuestService also owns the offline journal. A room checkpoint
// replaces only the shared part, including on reconnect. No second quest ledger.
function personalIds(snapshot) {
  const ids=new Set();
  for (const [id,state] of Object.entries(snapshot.quests??{})) if (state?.personal) ids.add(id);
  // Legacy saves carry the instance on their discovery/archive row.
  for (const list of [snapshot.journal?.rows,snapshot.journal?.archive])
    for (const row of list??[]) if (row.instance) ids.add(row.instance);
  return ids;
}

function partition(snapshot,ids,personal) {
  const belongs=id=>ids.has(id)===personal;
  const select=(rows,predicate)=>Object.fromEntries(Object.entries(rows??{}).filter(predicate));
  const flags=new Set([...ids].flatMap(id=>snapshot.quests?.[id]?.personalFlags??[]));
  const journal=snapshot.journal??{};
  const include=row=>belongs(row.instance);
  const rows=(journal.rows??[]).filter(include);
  const trackedQuestId=rows.some(row=>row.questId===journal.trackedQuestId)?journal.trackedQuestId:null;
  const lock=([,row])=>belongs(row.questId);
  return {...snapshot,
    quests:select(snapshot.quests,([id])=>belongs(id)),
    journal:{rows,archive:(journal.archive??[]).filter(include),trackedQuestId},
    worldFlags:select(snapshot.worldFlags,([key])=>flags.has(key)===personal),
    claimedRewardLocks:select(snapshot.claimedRewardLocks,lock),
    scopedClaimKeyLocks:select(snapshot.scopedClaimKeyLocks,lock),
    rewardGrantLedger:(snapshot.rewardGrantLedger??[]).filter(row=>belongs(row.questId)),
    processedEventIds:(snapshot.processedEventIds??[]).filter(id=>belongs(id.replace(/_\d+$/,'')))};
}

export function roomQuests(service) {
  const snapshot=service.serialize();
  const ids=personalIds(snapshot);
  return ids.size ? partition(snapshot,ids,false) : snapshot;
}

export function applyRoomQuests(service,packet) {
  const current=service.serialize?.()??{};
  const local=personalIds(current);
  const omit=new Set([...local,...personalIds(packet)]);
  if (!omit.size) return service.restore?.(packet);
  const merged=partition(packet,omit,false);
  const kept=partition(current,local,true);
  for (const key of ['quests','worldFlags','claimedRewardLocks','scopedClaimKeyLocks'])
    merged[key]={...merged[key],...kept[key]};
  for (const key of ['rewardGrantLedger','processedEventIds']) merged[key].push(...kept[key]);
  merged.journal.rows.push(...kept.journal.rows);
  merged.journal.archive.push(...kept.journal.archive);
  merged.journal.trackedQuestId=kept.journal.trackedQuestId??merged.journal.trackedQuestId;
  return service.restore?.(merged);
}

export function personalCommand(service,payload={}) {
  if (String(payload.eventType??payload.type??'').trim().startsWith('seed/')) return true;
  const ids=[payload.questId,payload.quest?.id,payload.quest?.questId,
    payload.questDefinition?.id,payload.questDefinition?.questId,payload.eventPayload?.questId];
  return ids.some(id=>typeof id==='string' && service.isPersonalQuest?.(id.trim()));
}
