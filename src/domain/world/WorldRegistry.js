// Public setting cards. The graph describes provenance, never grants inventory or rolls loot.
const levels = {common:0,terrain:1,species:2,materials:3,supplies:3,places:4,quests:4};
const kinds = {
  common:['rule','group','role','place'],terrain:['habitat'],species:['creature'],
  materials:['material'],supplies:['item','prop'],places:['place'],quests:['rule','group','role','place','creature','item','prop','material'],
};
const allowed = {
  drop:['creature'], gather:['habitat'], craft:['item','material'], trade:['role','place'],
  issue:['group','role'], scene:[], reward:[],
};
const identifier = /^[a-z][a-z0-9_]{0,95}$/;
const validId = v=>typeof v==='string' && identifier.test(v);
const zh = s=>typeof s==='string' && s.trim()===s && /[\u3400-\u9fff]/.test(s);
const list = a=>Array.isArray(a) && a.length>0 && new Set(a).size===a.length;
const goods = ['material','item','prop'];
const fields = 'id nameZh aliases kind summaryZh requires tracked biome region species habitats asset request checkKey sources'.split(' ');

function check(ok,why) {
  if (!ok) throw new TypeError('World registry: '+why);
}

export function createWorldRegistry(layers) {
  const ids = new Map(), names = new Map(), edges = new Map(), rank = new Map();
  for (const [layer,rows] of Object.entries(layers)) {
    check(Object.hasOwn(levels,layer) && list(rows),'invalid layer '+layer);
    for (const raw of rows) {
      const row = structuredClone(raw);
      const {id,nameZh,kind,aliases=[],summaryZh}=row;
      check(validId(id) && !ids.has(id),'duplicate/invalid id '+id);
      check(Object.keys(row).every(k=>fields.includes(k)) && kinds[layer].includes(kind) &&
        zh(summaryZh) && summaryZh.length>=10 && Array.isArray(aliases),'invalid card '+id);
      for (const term of [nameZh,...aliases]) {
        check(zh(term) && !names.has(term),'duplicate/invalid name '+term);
        names.set(term,row);
      }
      for (const key of ['checkKey','species','biome','region','request']) {
        if (key in row) check(validId(row[key]),id+' invalid '+key);
      }
      if ('tracked' in row) check(typeof row.tracked==='boolean','invalid tracked '+id);
      if ('asset' in row) check(Array.isArray(row.asset) && row.asset.length===2 &&
        row.asset.every(validId) && !row.request,'invalid asset '+id);
      check((!row.biome || kind==='habitat') && (!row.region || kind==='place') &&
        (!row.species || kind==='creature') && (!row.checkKey || (['item','material'].includes(kind) && row.checkKey===id)),'invalid binding '+id);
      ids.set(id,row);
      rank.set(id,levels[layer]);
    }
  }

  for (const row of ids.values()) {
    const {id,kind,requires,habitats,sources}=row;
    const deps = new Set();
    function add(key,types) {
      const other = ids.get(key);
      check(other && (!types || types.includes(other.kind)),id+' invalid dependency '+key);
      check(rank.get(key)<=rank.get(id),id+' depends on narrower layer '+key);
      deps.add(key);
    }
    if (requires!==undefined) {
      check(list(requires),'invalid requires '+id);
      for (const dep of requires) add(dep);
    }
    if (kind==='creature') {
      check(list(habitats),'missing habitat '+id);
      for (const habitat of habitats) add(habitat,['habitat']);
    } else check(!('habitats' in row),'invalid habitats '+id);
    check(goods.includes(kind) ? list(sources) : !('sources' in row),'invalid or missing sources '+id);
    for (const source of sources??[]) {
      const {via,from,where,howZh,event,conditions}=source;
      if (event!==undefined) check(via==='drop' && validId(event),'invalid event '+id);
      if (event!==undefined) add(event,['rule']);
      if (conditions!==undefined) {
        check(list(conditions) && conditions.every(validId),'invalid conditions '+id);
        for (const flag of conditions) add(flag,['rule']);
      }
      check(Object.keys(source).every(k=>['via','from','where','howZh','event','conditions'].includes(k)) &&
        Object.hasOwn(allowed,via) && list(from) && zh(howZh) && howZh.length>=8,'invalid source '+id);
      if (via!=='craft') check(from.length===1,'one origin per source '+id);
      if (via==='drop') add(where,['habitat']);
      else check(!('where' in source),'unexpected habitat '+id);
      for (const ref of from) {
        if (via==='scene') check(typeof ref==='string' && ref.split('/').length===2 &&
          ref.split('/').every(validId),'invalid scene '+id);
        else if (via==='reward') check(validId(ref),'invalid reward '+id);
        else add(ref,allowed[via]);
        if (via==='drop') check(ids.get(ref).habitats.includes(where),'unreachable drop '+id);
      }
    }
    edges.set(id,deps);
  }

  const visited = new Set(), path = new Set();
  function visit(id) {
    if (visited.has(id)) return;
    check(!path.has(id),'cycle '+[...path,id].join(' -> '));
    path.add(id);
    for (const ref of edges.get(id)) visit(ref);
    path.delete(id);
    visited.add(id);
  }
  for (const id of ids.keys()) visit(id);
  function freeze(value) {
    if (!value || typeof value!=='object') return;
    Object.values(value).forEach(freeze);
    Object.freeze(value);
  }
  ids.forEach(row=>freeze(row));
  const get = term=>ids.get(term)??names.get(term);
  function trace(term) {
    const root=get(term), result=new Set();
    check(root,'unknown term '+term);
    function append(row) {
      if (result.has(row)) return;
      result.add(row);
      for (const key of edges.get(row.id)) append(ids.get(key));
    }
    append(root);
    return [...result];
  }
  return Object.freeze({get,trace,all:()=>[...ids.values()],names:()=>[...names.keys()]});
}
