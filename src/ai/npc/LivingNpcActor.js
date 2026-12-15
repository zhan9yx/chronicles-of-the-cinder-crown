// The actorId is also the key into the host's private memory and combat services.
// Promotion never constructs a second resident or copies either service's records.
export function createNpc({ resident, authored, stats = {}, inventoryId }) {
  const { actorId } = resident;
  const story = authored ?? resident.authored;
  const tier = story || resident.tier === 2 ? 2 : 1;
  const requested = story?.ceiling ?? resident.ceiling ?? 'L1';
  const ceiling = requested === 'L3' && story && tier === 2 ? 'L3'
    : ['L2', 'L3'].includes(requested) ? 'L2' : 'L1';
  const npc = {
    actorId, tier, ceiling,
    factionId: resident.factionId ?? resident.polityId ?? story?.factionId ?? resident.settlementId ?? 'independent',
    inventoryId: inventoryId ?? resident.inventoryId ?? `inventory:${actorId}`,
    scheduleId: resident.scheduleId ?? story?.scheduleId ?? actorId,
    combatPresetId: stats.combatPresetId ?? resident.combatPresetId ?? story?.combatPresetId
      ?? resident.professionId ?? 'civilian',
    essentialPolicy: story?.essentialPolicy ?? resident.essentialPolicy ?? 'MORTAL',
    stance: resident.stance ?? 'NEUTRAL',
    controller: resident.controller ?? 'npc_ai',
  };
  if ([actorId, npc.factionId, npc.inventoryId, npc.scheduleId, npc.combatPresetId]
    .some(v => typeof v !== 'string' || !v.trim())
      || !['human', 'npc_ai'].includes(npc.controller)
      || !['NEUTRAL', 'HOSTILE', 'WARY', 'FLEE', 'SURRENDERED', 'ALLY', 'FRIENDLY'].includes(npc.stance)
      || !['MORTAL', 'KNOCKOUT_ONLY', 'SUCCESSOR'].includes(npc.essentialPolicy)) {
    throw new TypeError('Invalid resident identity or policy');
  }
  return npc;
}

// The event projector counts distinct, committed gifts. The public actor has no bond counters.
export function promoteNpc(npc, event) {
  const detail = event.payload ?? event;
  const kind = event.type.split('.').at(-1);
  if (npc.tier === 2 || event.ok === false || detail.ok === false || detail.success === false
      || (detail.npcId && detail.npcId !== npc.actorId)) return npc;
  const eligible = ['recruited', 'rescued', 'assaulted', 'majorCrime'].includes(kind)
    || (kind === 'crime' && detail.major === true)
    || (kind === 'gift' && detail.effective === true && detail.giftCount >= 3);
  return eligible ? { ...npc, tier: 2 } : npc;
}
