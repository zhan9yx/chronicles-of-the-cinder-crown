const id=value=>typeof value==='string' && /^[a-z][a-z0-9_]{0,95}$/.test(value);
function check(ok,why) {
  if (!ok) throw new TypeError('Storyline allocation: '+why);
}

function ids(values,label) {
  check(Array.isArray(values),label+' must be an array');
  const result=new Set();
  for (const value of values) {
    check(id(value) && !result.has(value),'invalid or duplicate ID in '+label);
    result.add(value);
  }
  return result;
}

// Claim ownership before examining the draw. Even a line absent in this world
// must keep its later quests out of the director's independent lottery.
function reserve(plans) {
  check(Array.isArray(plans),'expected plans');
  const owners=new Map(),roots=new Map(),lines=new Set(),groups=new Map();
  for (const plan of plans) {
    check(plan && Object.isFrozen(plan) && Object.hasOwn(plan,'exclusiveGroups') &&
      id(plan.spec?.id) && id(plan.rootQuestId) && plan.nodes?.[0]?.entryQuestId===plan.rootQuestId,
      'expected a compiled host plan, recompile from the catalog');
    const {spec,rootQuestId,nodes,exclusiveGroups}=plan;
    check(!lines.has(spec.id),'duplicate storyline '+spec.id);
    lines.add(spec.id);
    const questIds=nodes.flatMap(node=>node.questIds);
    for (const questId of questIds) {
      check(!owners.has(questId),'duplicate control of '+questId+' by '+owners.get(questId)+' and '+spec.id);
      owners.set(questId,spec.id);
    }
    for (const [questId,group] of Object.entries(exclusiveGroups)) {
      check(!groups.has(questId) || groups.get(questId)===group,'inconsistent group for '+questId);
      groups.set(questId,group);
    }
    roots.set(rootQuestId,{storylineId:spec.id,rootQuestId,questIds});
  }
  return {owners,roots,groups};
}

function inspect(questIds,available,groups,occupied) {
  const missingIds=questIds.filter(id=>!available.has(id));
  if (missingIds.length) return {reason:'missing_quests',missingIds};
  const staged=new Map();
  for (const questId of questIds) {
    const group=groups.get(questId);
    if (!group) continue;
    const occupiedBy=occupied.get(group)??staged.get(group);
    if (occupiedBy) return {reason:'exclusive_group',group,questId,occupiedBy};
    staged.set(group,questId);
  }
  for (const [group,questId] of staged) occupied.set(group,questId);
  return null;
}

/**
 * selectedRoots is the director's draw order, including any independent winners.
 * included contains only storyline quest IDs in draw, dependency and chapter
 * order. reserved covers every owned ID. A skipped line has one audit row.
 * No probabilities, tier caps or RNG streams are evaluated a second time.
 */
export function allocateStorylines(plans,{selectedRoots,availableIds,unavailable}) {
  const {owners,roots,groups}=reserve(plans);
  const selected=ids(selectedRoots,'selectedRoots'),available=ids(availableIds,'availableIds');
  const occupied=new Map(),included=[],skipped=[];
  for (const questId of selected) {
    if (owners.has(questId) || !available.has(questId)) continue;
    const group=groups.get(questId);
    if (!group) continue;
    check(!occupied.has(group),'independent winners share exclusive group '+group);
    occupied.set(group,questId);
  }
  for (const rootQuestId of selected) {
    const line=roots.get(rootQuestId);
    if (!line) continue;
    const {storylineId,questIds}=line;
    const rejection=unavailable?.get(rootQuestId) ?? inspect(questIds,available,groups,occupied);
    if (rejection) skipped.push({storylineId,rootQuestId,...rejection});
    else for (const id of questIds) included.push(id);
  }
  for (const rootQuestId of [...roots.keys()].sort()) {
    if (!selected.has(rootQuestId)) {
      skipped.push({storylineId:roots.get(rootQuestId).storylineId,rootQuestId,reason:'not_selected'});
    }
  }
  return {included,reserved:[...owners.keys()].sort(),skipped};
}
