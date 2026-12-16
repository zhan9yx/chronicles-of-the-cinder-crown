function key(value) {
  if (typeof value!=='string') throw TypeError('Invalid endpoint key');
  let parts;
  try { parts=JSON.parse(value); } catch { throw TypeError('Invalid endpoint encoding'); }
  if (!Array.isArray(parts) || parts.length!==2 || JSON.stringify(parts)!==value ||
      parts.some(p=>typeof p!=='string' || !p.trim())) throw TypeError('Invalid endpoint key');
  return value;
}

// Two multi-source searches suffice for all targets, including cycles and
// a return via a different exterior door. Edges remain strictly directed.
function search(graph,starts) {
  const prev=new Map(starts.map(s=>[s,null]));
  for (const p of prev.keys()) {
    for (const next of [...(graph.get(p) ?? [])].sort()) if (!prev.has(next)) prev.set(next,p);
  }
  return target=>{
    if (!prev.has(target)) return null;
    const path=[];
    for (let p=target;p!==null;p=prev.get(p)) path.push(p);
    return path;
  };
}

function link(graph,a,b) {
  if (!graph.has(a)) graph.set(a,new Set());
  graph.get(a).add(b);
}

export function traceComplex({streets,targets,edges,closed=[]}) {
  if (![streets,targets,edges].every(Array.isArray) || !(Array.isArray(closed) || closed instanceof Set))
    throw TypeError('Invalid route evidence');
  const unavailable=new Set(),barriers=new Set();
  for (const item of closed) {
    if (typeof item==='string') unavailable.add(key(item));
    else barriers.add(JSON.stringify([key(item.from),key(item.to)]));
  }
  const roots=[...new Set(Array.from(streets,key))].filter(p=>!unavailable.has(p)).sort();
  const goals=[...new Set(Array.from(targets,key))].sort();
  const forward=new Map(),reverse=new Map(),findings=[];
  for (const {from,to,status,findings:issues=[]} of edges) {
    key(from);
    key(to);
    if (!Array.isArray(issues)) throw TypeError('Invalid edge findings');
    if (from===to || (status!==undefined && status!=='passed') || issues.length) {
      findings.push({code:'invalid_edge_evidence',subjectId:from});
      continue;
    }
    if (unavailable.has(from) || unavailable.has(to) || barriers.has(JSON.stringify([from,to]))) continue;
    link(forward,from,to);
    link(reverse,to,from);
  }
  if (!streets.length || !goals.length) return {status:'unverified',paths:[],
    findings:[{code:streets.length?'missing_targets':'missing_streets',subjectId:'site'}]};
  const outboundPath=search(forward,roots),returnPath=search(reverse,roots);
  const paths=goals.map(target=>{
    if (roots.includes(target)) {
      findings.push({code:'street_as_target',subjectId:target});
      return {target,outbound:null,returning:null};
    }
    const outbound=outboundPath(target)?.reverse() ?? null,returning=returnPath(target);
    if (!outbound) findings.push({code:'unreachable',subjectId:target});
    if (!returning) findings.push({code:'no_return',subjectId:target});
    return {target,outbound,returning};
  });
  return {status:findings.length?'failed':'passed',paths,findings};
}
