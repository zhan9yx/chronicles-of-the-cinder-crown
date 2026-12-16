import { publicCopy } from '../seed/QuestVoice.js';

// External manifest. A node owns one standalone quest or an entire existing
// series. Prerequisites describe terminal facts, never imperative actions.
function check(ok,why) {
  if (!ok) throw new TypeError('Storyline: '+why);
}
function shape(obj,keys) {
  check(obj && Object.getPrototypeOf(obj)===Object.prototype &&
    Object.keys(obj).every(k=>keys.includes(k)),'unexpected fields');
}
function id(value) {
  check(typeof value==='string' && /^[a-z][a-z0-9_]{0,95}$/.test(value),'id');
  return value;
}
function title(value) {
  check(typeof value==='string' && value===value.trim() && /[\u3400-\u9fff]/.test(value) &&
    !/[;\uFF1B\r\n]/.test(value),'title');
  publicCopy(value);
  return value;
}
function list(rows,read) {
  check(Array.isArray(rows) && rows.length,'nonempty list');
  return Object.freeze(Array.from(rows,read));
}
function claim(seen,key) {
  check(!seen.has(key),'duplicate '+key);
  seen.add(key);
  return key;
}

// OR of AND clauses. Keys are concrete quest IDs even when the producer is
// a series. Catalog resolution, reachability and branch exclusivity need the
// actual quest pack and are intentionally left to the plan compiler.
function clauses(rows) {
  const seen=new Set();
  return list(rows,group=>{
    const quests=new Set();
    const terms=list(group,term=>{
      shape(term,['questId','endingId']);
      return Object.freeze({questId:claim(quests,id(term.questId)),endingId:id(term.endingId)});
    });
    claim(seen,terms.map(t=>t.questId+'/'+t.endingId).sort().join(','));
    return terms;
  });
}

export function readStorylineSpec(spec) {
  shape(spec,['version','id','titleZh','arcs','finishes']);
  check(spec.version===1,'version');
  const arcIds=new Set(),nodeIds=new Set(),targets=new Set(),finishIds=new Set();
  let roots=0;
  const arcs=list(spec.arcs,a=>{
    shape(a,['id','titleZh','nodes']);
    const nodes=list(a.nodes,n=>{
      shape(n,['id','questId','seriesId','requiresAny','delayHours']);
      const field=Object.hasOwn(n,'questId')?'questId':'seriesId';
      check(Object.hasOwn(n,'questId')!==Object.hasOwn(n,'seriesId'),'one target');
      const target=id(n[field]);
      claim(targets,field+'/'+target);
      const delayHours=Object.hasOwn(n,'delayHours')?n.delayHours:0;
      check(Number.isFinite(delayHours) && delayHours>=0,'delay');
      const root=!Object.hasOwn(n,'requiresAny');
      if (root) {
        roots++;
        check(delayHours===0,'root delay');
      }
      return Object.freeze({id:claim(nodeIds,id(n.id)),[field]:target,delayHours,
        ...(root?{}:{requiresAny:clauses(n.requiresAny)})});
    });
    return Object.freeze({id:claim(arcIds,id(a.id)),titleZh:title(a.titleZh),nodes});
  });
  check(roots===1,'one root');
  const finishes=list(spec.finishes,f=>{
    shape(f,['id','requiresAny']);
    return Object.freeze({id:claim(finishIds,id(f.id)),requiresAny:clauses(f.requiresAny)});
  });
  return Object.freeze({version:1,id:id(spec.id),titleZh:title(spec.titleZh),arcs,finishes});
}
