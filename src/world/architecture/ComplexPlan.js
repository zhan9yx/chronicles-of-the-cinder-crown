import { DeterministicPrngStream } from '../generation/WorldRngStreams.js';

const key=s=>typeof s==='string' && /^[a-z][a-z0-9_]{0,63}$/.test(s);
const frozen=Object.freeze;
const integer=n=>Number.isSafeInteger(n) && n>=0;
const millimetres=n=>Number.isFinite(n) && Math.abs(n)<=1e6 && Math.abs(n*1000-Math.round(n*1000))<1e-6;
const triplet=(v,test)=>Array.isArray(v) && v.length===3 && Array.from(v).every(test);
const round=m=>Math.round(m*1000)/1000;
function requireSpec(ok,field) {
  if (!ok) throw TypeError('Invalid complex '+field);
}
function fields(o,allowed) {
  requireSpec(o && Object.getPrototypeOf(o)===Object.prototype &&
    Object.keys(o).every(k=>allowed.includes(k)),'fields');
}
function rows(list,max) {
  requireSpec(Array.isArray(list) && list.length>0 && list.length<=max,'list');
  return Array.from(list);
}

function indexIn(group,index) {
  return group && triplet(index,integer) && index.every((n,i)=>n<group.repeat[i]);
}

// Half-open, axis-aligned lots. atM is the minimum corner after rotation.
// Group envelopes are dense. Leave out voids by splitting a run, never by
// generating a hidden stack of rooms. No per-instance allocation here.
export function readComplexPlan(spec) {
  fields(spec,['id','version','revision','modules','groups','streets']);
  requireSpec(spec.version===1 && key(spec.id) && integer(spec.revision) && spec.revision>0,'version');
  const modules=new Map(),groups=new Map();
  let count=0;
  for(const m of rows(spec.modules,1024)) {
    fields(m,['id','interfaceId','sizeM']);
    requireSpec(key(m.id) && !modules.has(m.id) && key(m.interfaceId) &&
      triplet(m.sizeM,n=>millimetres(n) && round(n)>0),'module');
    modules.set(m.id,frozen({...m,sizeM:frozen(m.sizeM.map(round))}));
  }
  for(const g of rows(spec.groups,2048)) {
    fields(g,['id','atM','choices','repeat','turn']);
    const {id,turn=0}=g;
    requireSpec(key(id) && !groups.has(id) && triplet(g.atM,millimetres) &&
      triplet(g.repeat,n=>integer(n) && n>0) && integer(turn) && turn<4,'group');
    const choices=rows(g.choices,128);
    requireSpec(choices.every(key),'choice id');
    choices.sort();
    const first=modules.get(choices[0]);
    requireSpec(first && new Set(choices).size===choices.length && choices.every(k=>{
      const m=modules.get(k);
      return m && m.interfaceId===first.interfaceId && m.sizeM.every((v,i)=>v===first.sizeM[i]);
    }),'incompatible choices');
    const stepM=turn%2?[...first.sizeM].reverse():first.sizeM;
    const atM=g.atM.map(round),maxM=atM.map((v,i)=>round(v+stepM[i]*g.repeat[i]));
    const total=g.repeat.reduce((a,b)=>a*b);
    count+=total;
    requireSpec(Number.isSafeInteger(count) && maxM.every(millimetres),'extent');
    for (const other of groups.values()) {
      requireSpec(atM.some((v,i)=>v>=other.maxM[i] || maxM[i]<=other.atM[i]),'overlap '+id+' '+other.id);
    }
    groups.set(id,frozen({id,turn,atM:frozen(atM),maxM:frozen(maxM),stepM:frozen(stepM),total,
      repeat:frozen([...g.repeat]),choices:frozen(choices),interfaceId:first.interfaceId}));
  }
  const seen=new Set();
  const streets=rows(spec.streets,256).map(s=>{
    fields(s,['group','index','port']);
    const address=JSON.stringify([s.group,s.index,s.port]);
    requireSpec(indexIn(groups.get(s.group),s.index) && key(s.port) && !seen.has(address),'street');
    seen.add(address);
    return frozen({...s,index:frozen([...s.index])});
  });
  const all=[...groups.values()];
  const minM=[0,1,2].map(i=>Math.min(...all.map(g=>g.atM[i])));
  const maxM=[0,1,2].map(i=>Math.max(...all.map(g=>g.maxM[i])));
  return frozen({version:1,id:spec.id,revision:spec.revision,count,groups:frozen(all),
    modules:frozen([...modules.values()]),streets:frozen(streets),minM:frozen(minM),maxM:frozen(maxM),
    sizeM:frozen(maxM.map((v,i)=>round(v-minM[i])))});
}

// Resolve one requested address. The storage key survives a choice, LOD or
// revision change. Restore only after the owning system has verified revision.
export function complexCell(plan,groupId,index,{siteId,seed,pin}={}) {
  const g=plan.groups.find(row=>row.id===groupId);
  requireSpec(indexIn(g,index) && typeof siteId==='string' && siteId.trim() &&
    (typeof seed==='string' && seed.trim() || Number.isSafeInteger(seed)),'address');
  const id=JSON.stringify([siteId,plan.id,g.id,...index]);
  requireSpec(pin===undefined || g.choices.includes(pin),'pin');
  const module=pin ?? (g.choices.length===1 ? g.choices[0] :
    new DeterministicPrngStream(JSON.stringify([seed,id,plan.revision])).pick(g.choices));
  const position=g.atM.map((v,i)=>round(v+g.stepM[i]*index[i])+ (i===1?0:g.stepM[i]/2));
  return frozen({id,group:g.id,index:frozen([...index]),module,interfaceId:g.interfaceId,
    position:frozen(position),yaw:g.turn*Math.PI/2,sizeM:g.stepM});
}
