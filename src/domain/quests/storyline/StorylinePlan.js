import { discoveryPolicy } from '../seed/QuestDiscovery.js';
import { chapterReady, outcomes, validateTopology } from '../seed/QuestTopology.js';
import { seedRewardCatalog } from '../seed/SeedRewards.js';
import { validateBlueprint } from '../seed/SeedQuestSchema.js';
import { readStorylineSpec } from './StorylineSpec.js';

const compare=(a,b)=>a<b?-1:a>b?1:0;
const byId=(a,b)=>compare(a.id,b.id);
const fact=({questId,endingId})=>questId+'/'+endingId;
const chapter=q=>q.seriesSpec?.chapterIndex??1;
function readonly(value) {
  if (value && typeof value==='object') {
    for (const part of Object.values(value)) readonly(part);
    Object.freeze(value);
  }
  return value;
}
function check(ok,why) {
  if (!ok) throw new TypeError('Storyline plan: '+why);
}

// A preview can expose an offer even when inspecting the object starts it
// immediately. A reoffer, however, keeps the original opportunity alive.
function alternatives(q,resolveReward=id=>seedRewardCatalog.get(id)) {
  const rewards=new Map();
  for (const stage of q.stages) if (stage.kind==='ending') {
    check(stage.id!=='declined','reserved ending '+q.id+'/declined');
    const reward=resolveReward(stage.reward);
    if (!reward) throw Object.assign(new TypeError('Missing world reward '+stage.reward),
      {code:'MISSING_WORLD_REWARD',rewardId:stage.reward,questId:q.id});
    if (reward.uniqueScope!=='none') rewards.set(stage.id,reward.rewardId);
  }
  const options=outcomes(q);
  if (q.discoverySpec?.reofferHours===undefined &&
      (discoveryPolicy(q).canDecline || discoveryPolicy(q,{previewDiscovery:true}).canDecline)) {
    options.push({endingId:'declined'});
  }
  return options.map(({endingId,hook})=>{
    const exit=Object.freeze({questId:q.id,endingId});
    const reward=rewards.get(endingId);
    return {exit,hook,claims:new Map(reward?[[reward,exit]]:[])};
  });
}

function accumulate(earlier,additional) {
  const combined=new Map(earlier);
  for (const [reward,exit] of additional) {
    if (earlier.has(reward)) {
      const first=earlier.get(reward);
      const scope=seedRewardCatalog.get(reward).uniqueScope;
      const message='Storyline plan: unique reward conflict '+reward+' ('+scope+') at '+fact(first)+' and '+fact(exit);
      throw Object.assign(new TypeError(message),{code:'UNIQUE_REWARD_CONFLICT',rewardId:reward,scope,first,second:exit});
    }
    combined.set(reward,exit);
  }
  return combined;
}

// Equal continuations need just one witness per possible prior reward. Union
// across alternatives never counts as claiming both rewards on the same run.
function merge(paths,key,row) {
  const prior=paths.get(key);
  if (!prior) paths.set(key,row);
  else for (const [id,exit] of row.claims) prior.claims.set(id,exit);
}

// Preserve the immediately preceding chapter for the hook and only the older
// rows that a later chapter still reads. A refusal never enters chapterReady.
function seriesExits(quests,resolveReward) {
  const chapters=new Map(),lastRead=new Map(),terminals=new Map();
  for (const q of quests) {
    const index=chapter(q);
    if (!chapters.has(index)) chapters.set(index,[]);
    chapters.get(index).push({q,options:alternatives(q,resolveReward)});
    const {prereqQuestIds=[],prereqEndings=[]}=q.seriesSpec;
    for (const id of [...prereqQuestIds,...prereqEndings.map(t=>t.questId)]) lastRead.set(id,index);
  }
  let paths=[{history:{},claims:new Map()}];
  for (const [index,candidates] of chapters) {
    const next=new Map();
    for (const {history,claims,exit} of paths) {
      // Any finite chapter delay can ultimately elapse. The director still
      // checks the actual absolute game hour when discovering the chapter.
      const eligible=candidates.filter(({q})=>chapterReady(q,history,Infinity));
      if (!eligible.length) {
        merge(terminals,fact(exit),{exit,claims});
        continue;
      }
      const [{q,options}]=eligible; // validateTopology guarantees sibling exclusion.
      const retained=Object.entries(history).filter(([id])=>lastRead.get(id)>index);
      for (const option of options) {
        const {exit,hook}=option;
        const combined=accumulate(claims,option.claims);
        if (index===chapters.size || exit.endingId==='declined') {
          merge(terminals,fact(exit),{exit,claims:combined});
          continue;
        }
        const row={seriesId:q.seriesSpec.seriesId,chapterIndex:index,hour:0,endingId:exit.endingId,hook};
        const history={...Object.fromEntries(retained),[q.id]:row};
        merge(next,JSON.stringify(history),{history,claims:combined,exit});
      }
    }
    paths=next.values();
  }
  return [...terminals.values()];
}

function resolveNodes(spec,blueprints) {
  check(Array.isArray(blueprints),'expected a blueprint array');
  const catalog=new Map(),series=new Map(),groups=[];
  for (const q of blueprints) {
    check(!catalog.has(q.id),'duplicate blueprint '+q.id);
    validateBlueprint(q);
    catalog.set(q.id,q);
    if (q.seriesSpec) {
      const id=q.seriesSpec.seriesId;
      if (!series.has(id)) series.set(id,[]);
      series.get(id).push(q);
    }
    groups.push([q.id,q.worldSeedAllocation.exclusiveGroup??null]);
  }
  validateTopology(blueprints);
  const owners=new Map(),options=new Map(),nodes=[];
  for (const arc of spec.arcs) for (const source of arc.nodes) {
    const quests=source.questId?[catalog.get(source.questId)]:series.get(source.seriesId);
    check(quests?.[0],'missing target '+(source.questId??source.seriesId));
    check(!source.questId || !quests[0].seriesSpec,'cannot split series at '+source.questId);
    quests.sort((a,b)=>chapter(a)-chapter(b)||byId(a,b));
    for (const q of quests) {
      check(!owners.has(q.id),'duplicate control of '+q.id);
      check(!q.triggerSpec.repeatable,'repeatable quest '+q.id);
    }
    const routes=source.seriesId?seriesExits(quests):alternatives(quests[0]);
    const node={...source,arcId:arc.id,entryQuestId:quests[0].id,
      questIds:Object.freeze(quests.map(q=>q.id)),exits:Object.freeze(routes.map(r=>r.exit))};
    // A series can visit the same ending on two routes but continue on only
    // one. Keep the actual predicates on the host without serializing scripts.
    if (source.seriesId) Object.defineProperty(node,'chapters',{value:readonly(quests.map(q=>({
      id:q.id,seriesSpec:structuredClone(q.seriesSpec),options:outcomes(q),
    })))});
    Object.freeze(node);
    nodes.push(node);
    options.set(node,routes);
    for (const id of node.questIds) owners.set(id,node);
  }
  return {nodes,owners,options,groups:Object.freeze(Object.fromEntries(groups))};
}

// Sort whole dependency levels together. Arc order is editorial and cannot
// unlock a node. Even a dependency in an alternate clause is a real edge.
function orderNodes({nodes,owners}) {
  const children=new Map(nodes.map(node=>[node,[]])),degree=new Map();
  for (const node of nodes) {
    const parents=new Set();
    for (const term of node.requiresAny?.flat()??[]) {
      const parent=owners.get(term.questId);
      check(parent,'uncontrolled prerequisite '+fact(term));
      parents.add(parent);
    }
    degree.set(node,parents.size);
    for (const parent of parents) children.get(parent).push(node);
  }
  let level=nodes.filter(node=>!degree.get(node));
  const ordered=[];
  while (level.length) {
    const next=[];
    for (const node of level.sort(byId)) {
      ordered.push(node);
      for (const child of children.get(node)) {
        degree.set(child,degree.get(child)-1);
        if (!degree.get(child)) next.push(child);
      }
    }
    level=next;
  }
  check(ordered.length===nodes.length,'dependency cycle '+nodes.filter(n=>degree.get(n)).map(n=>n.id));
  return ordered;
}

// Feed each conjunction one term at a time in producer order. A mismatch
// discards the entire partial match. No unrelated history survives a join.
function indexClauses(nodes,finishes,owners) {
  const rank=new Map(nodes.map((node,i)=>[node,i]));
  const checks=new Map(nodes.map(node=>[node,[]])),clauses=[];
  const exits=new Set(nodes.flatMap(n=>n.exits.map(fact)));
  function add(consumer,finish) {
    for (const group of consumer.requiresAny??[]) {
      const clause={index:clauses.length,target:consumer.id,group,finish,reached:false};
      clauses.push(clause);
      const terms=group.map(term=>{
        check(exits.has(fact(term)),'unknown or nonterminal exit '+fact(term)+' for '+consumer.id);
        return {parent:owners.get(term.questId),key:fact(term)};
      }).sort((a,b)=>rank.get(a.parent)-rank.get(b.parent));
      for (const [i,{parent,key}] of terms.entries()) {
        check(parent!==terms[i-1]?.parent,'mutually exclusive exits for '+consumer.id+' '+group.map(fact));
        checks.get(parent).push({clause,key,first:i===0,last:i===terms.length-1});
      }
    }
  }
  for (const node of nodes) add(node,false);
  for (const finish of finishes) add(finish,true);
  return {checks,clauses};
}

function follow(path,node,option,hour,checks) {
  // Numeric slots are partial AND groups. String slots are ready node IDs.
  // Collapse completed alternatives immediately, even for a very wide join.
  const live=new Map(path.live),matched=[];
  live.delete(node.id);
  let finish=path.finish;
  const selected=option && fact(option.exit);
  for (const {clause,key,first,last} of checks) {
    const {index,target}=clause;
    if (!first && !live.has(index)) continue;
    const prior=live.get(index)??0;
    live.delete(index);
    if (key!==selected) continue;
    const latest=Math.max(prior,hour);
    if (!last) live.set(index,latest);
    else if (clause.finish) {
      check(!finish || finish===target,'overlapping finishes '+finish+' and '+target+' at '+selected);
      finish=target;
      clause.reached=true;
    } else {
      live.set(target,Math.min(live.get(target)??Infinity,latest));
      matched.push(clause);
    }
  }
  // A terminal fact cannot simultaneously open a new task.
  if (!finish) for (const clause of matched) clause.reached=true;
  return {live,finish,partial:path.partial || (hour!==null && !option),
    claims:option?accumulate(path.claims,option.claims):new Map(path.claims),
    trace:selected?{selected,previous:path.trace}:path.trace};
}

function verifyPaths(nodes,finishes,{owners,options}) {
  const {checks,clauses}=indexClauses(nodes,finishes,owners);
  let paths=[{live:new Map(),finish:null,partial:false,claims:new Map()}];
  for (const node of nodes) {
    const next=new Map(),tests=checks.get(node);
    const canClose=tests.some(t=>t.clause.finish);
    for (const path of paths) {
      // Relative earliest hours only. The intact OR-of-AND groups in the
      // exported plan let progress use actual recorded hours on every load.
      const start=node.requiresAny?path.live.get(node.id):0;
      const hour=start===undefined?null:start+node.delayHours;
      check(hour===null || Number.isFinite(hour),'delay overflow at '+node.id);
      const choices=hour===null?[null]:options.get(node);
      // A parallel task can be played before an earlier-sorted closing task.
      // Postpone that producer to witness such entrances. Only maximal runs
      // must close. Keep checking parallel completions for a second finish.
      const defer=hour!==null && !path.finish && canClose;
      for (const option of defer?[...choices,null]:choices) {
        const row=follow(path,node,option,hour,tests);
        // Retain the timing of live gates so a shorter alternative cannot
        // mask an overflowing delay on another branch with the same gates.
        const active=[...row.live].sort(([a],[b])=>compare(String(a),String(b)));
        merge(next,JSON.stringify([active,row.finish,row.partial]),row);
      }
    }
    paths=next.values();
  }
  for (const {group,target,finish,reached} of clauses) {
    check(reached,'unreachable '+(finish?'finish ':'prerequisite ')+target+' '+group.map(fact));
  }
  for (const path of paths) if (!path.partial && !path.finish) {
    const trace=[];
    for (let t=path.trace;t;t=t.previous) trace.push(t.selected);
    throw new TypeError('Storyline plan: no continuation or finish after '+trace.reverse().join(', '));
  }
}

/**
 * Compile against the director's catalog, including independent group rivals.
 * Series exits are the union of reachable terminals. For a later chapter gated
 * by a distant ancestor, the host must check the current series history before
 * treating an intermediate ending as terminal on this particular playthrough.
 */
export function compileStoryline(spec,blueprints) {
  spec=readStorylineSpec(spec);
  const resolved=resolveNodes(spec,blueprints);
  const nodes=orderNodes(resolved);
  verifyPaths(nodes,spec.finishes,resolved);
  const plan={spec,rootQuestId:nodes[0].entryQuestId,nodes:Object.freeze(nodes)};
  // The host needs the catalog's exclusive groups, including unrelated roots.
  // Keep this index out of the serializable N -> O handoff. Recompile on load.
  Object.defineProperty(plan,'exclusiveGroups',{value:resolved.groups});
  return Object.freeze(plan);
}

// World loot availability may map a repeatable definition to a unique one.
// Reuse the compiler's path analysis on the exact definitions settle() uses.
export function verifyWorldRewards(plan,catalog,resolveReward) {
  const owners=new Map(),options=new Map();
  for (const node of plan.nodes) {
    const quests=node.questIds.map(id=>catalog.get(id));
    for (const id of node.questIds) owners.set(id,node);
    options.set(node,node.seriesId?seriesExits(quests,resolveReward):alternatives(quests[0],resolveReward));
  }
  verifyPaths(plan.nodes,plan.spec.finishes,{owners,options});
}
