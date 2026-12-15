const id = value => typeof value === 'string' && !!value.trim();
const hidden = /亲密度|好感度|幸运值|隐藏幸运|仇恨值|affinity|hiddenBond|luck(?:y)?(?:Value)?/iu;
const safe = text => id(text) && !hidden.test(text);
const greetings = ['你想打听什么？', '有话就在这儿说吧。'];
const hasFlags = (required, flags) => Array.isArray(required) && required.every(key =>
  id(key) && (flags instanceof Set ? flags.has(key) : Array.isArray(flags)
    ? flags.includes(key) : Object.hasOwn(flags, key) && flags[key] === true));

export function publicFacts(npc, facts = [], flags = {}) {
  const levels = ['L1', 'L2', 'L3'];
  const cap = Math.min(levels.indexOf(npc.ceiling), npc.tier === 2 ? 2 : 1);
  const result = [];
  for (const fact of facts) {
    const level = levels.indexOf(fact?.layer);
    if (level < 0 || level > cap || !id(fact.id) || !safe(fact.lineZh)
        || !Array.isArray(fact.knownBy) || !fact.knownBy.includes(npc.actorId)
        || !hasFlags(fact.requiredFlags, flags)) continue;
    // Only certify the speaker. Other holders and the unlocking conditions are private.
    result.push({ id: fact.id, layer: fact.layer, lineZh: fact.lineZh, knownBy: [npc.actorId], requiredFlags: [] });
  }
  return result.sort((a, b) => a.id < b.id ? -1 : a.id > b.id ? 1 : 0);
}

export function composeDialogue(npc, context = {}) {
  const facts = publicFacts(npc, context.facts, context.flags);
  const known = new Map(facts.map(fact => [fact.id, fact.lineZh]));
  const options = (context.options ?? context.optionIds ?? []).map(option =>
    typeof option === 'string' ? { id: option } : option
  ).filter(option => id(option?.id) && option.enabled !== false
    && hasFlags(option.requiredFlags ?? [], context.flags ?? {})
    && (option.factId == null || known.has(option.factId)));
  const chosen = options.find(option => option.id === context.optionId);
  // Branch text comes verbatim from the referenced, unlocked author fact.
  const lineZh = known.get(chosen?.factId ?? context.factId)
    ?? (context.optionId || context.factId ? null : facts[0]?.lineZh)
    ?? greetings[npc.stance === 'WARY' ? 1 : 0];
  return {
    actorId: npc.actorId, lineZh, optionIds: [...new Set(options.map(o => o.id))].sort(),
    tellZh: null, expiresAtMs: null,
  };
}

export function makeFlavorRequest(npc, dialogue, context = {}) {
  const facts = publicFacts(npc, context.facts, context.flags);
  const spoken = dialogue.actorId === npc.actorId && facts.find(f => f.lineZh === dialogue.lineZh);
  const slice = facts.slice(0, 4);
  if (spoken && !slice.includes(spoken)) slice[3] = spoken;
  const memories = (context.recentMemories ?? []).filter(m =>
    m?.public === true && m.private !== true && m.actorId === npc.actorId && safe(m.lineZh)
    && (m.factId == null || facts.some(f => f.id === m.factId && f.lineZh === m.lineZh))
    && (m.layer == null || publicFacts(npc, [m], context.flags).length > 0));
  const style = context.styleTag;
  const request = {
    actorId: npc.actorId,
    styleTag: typeof style === 'string' && /^[a-z_]{1,40}$/u.test(style) ? style : 'plain',
    allowedFacts: slice.map(f => f.lineZh),
    recentMemories: memories.slice(-2).map(m => m.lineZh),
    fallbackZh: spoken || (dialogue.actorId === npc.actorId && greetings.includes(dialogue.lineZh))
      ? dialogue.lineZh : greetings[0],
  };
  if (safe(context.playerText)) request.playerText = [...context.playerText].slice(0, 80).join('');
  return request;
}
