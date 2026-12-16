import { complexCell } from '../architecture/ComplexPlan.js';

// Bound one allocation, not the size of the plan. Large views must be tiled.
const MAX_QUERY_CELLS = 16384;
const point = p => Array.isArray(p) && p.length===3 && Array.from(p).every(Number.isFinite);

// Compare exact millimetre boundaries against the original, possibly sub-mm
// query. Dividing a floating point delta by stepM can add an extra touching lot.
function range(group,axis,lo,hi) {
  const start=Math.round(group.atM[axis]*1000), step=Math.round(group.stepM[axis]*1000);
  const count=group.repeat[axis];
  function lowerBound(test) {
    let a=0,b=count;
    while (a<b) {
      const mid=Math.floor((a+b)/2);
      if (test((start+mid*step)/1000)) b=mid;
      else a=mid+1;
    }
    return a;
  }
  return [Math.max(0,lowerBound(at=>at>lo)-1),lowerBound(at=>at>=hi)];
}

export function indexComplex(plan,{siteId,seed,pins={}}={}) {
  const first=plan.streets[0];
  complexCell(plan,first.group,first.index,{siteId,seed});
  if (!pins || ![Object.prototype,null].includes(Object.getPrototypeOf(pins)))
    throw TypeError('Invalid site pins');
  const selected=new Map();
  for (const [id,pin] of Object.entries(pins)) {
    let address;
    try { address=JSON.parse(id); } catch { throw TypeError('Invalid pinned address'); }
    if (!Array.isArray(address) || address.length!==6 || typeof pin!=='string' ||
        complexCell(plan,address[2],address.slice(3),{siteId,seed,pin}).id!==id)
      throw TypeError('Invalid pinned address');
    selected.set(id,pin);
  }

  function get(group,index) {
    const pin=selected.size ? selected.get(JSON.stringify([siteId,plan.id,group,...index])) : undefined;
    return complexCell(plan,group,index,{siteId,seed,pin});
  }

  function query({minM,maxM}) {
    if (!point(minM) || !point(maxM) || minM.some((v,i)=>v>=maxM[i]))
      throw TypeError('Invalid site query');
    const cells=[];
    for (const g of plan.groups) {
      if (g.atM.some((v,i)=>v>=maxM[i] || g.maxM[i]<=minM[i])) continue;
      const [[x0,x1],[y0,y1],[z0,z1]]=minM.map((v,i)=>range(g,i,v,maxM[i]));
      if ((x1-x0)*(y1-y0)*(z1-z0)+cells.length>MAX_QUERY_CELLS)
        throw RangeError('Site query too large, request a smaller region');
      for (let x=x0;x<x1;x++) for (let y=y0;y<y1;y++) for (let z=z0;z<z1;z++)
        cells.push(get(g.id,[x,y,z]));
    }
    return cells.sort((a,b)=>a.id<b.id?-1:a.id>b.id?1:0);
  }
  return Object.freeze({get,query});
}
