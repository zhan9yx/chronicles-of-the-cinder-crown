const mm=m=>Math.round(m*1000)/1000;
const vector=v=>Array.isArray(v) && v.length===3 && Array.from(v).every(Number.isFinite);
const compare=(a,b)=>a<b?-1:a>b?1:0;

// Cell.position is the bottom centre. Round the reconstructed corners,
// never the centre (half-millimetres occur for odd module dimensions).
export function cellBounds({position,sizeM}) {
  if (!vector(position) || !vector(sizeM) || sizeM.some(v=>v<=0))
    throw TypeError('Invalid cell dimensions');
  const minM=position.map((v,i)=>mm(v-(i===1?0:sizeM[i]/2)));
  const maxM=minM.map((v,i)=>mm(v+sizeM[i]));
  if (maxM.some((n,i)=>!Number.isFinite(n) || n<=minM[i])) throw RangeError('Invalid cell extent');
  return {minM,maxM};
}

// Sweep faces on each shared plane. End events precede starts, so a line
// or corner shared by two cells cannot supply a doorway.
function match(plane,axis,atM,pairs) {
  const active=[new Set(),new Set()];
  const rows=new Set(),columns=new Set();
  for (const {face} of plane) {
    rows.add(face.u[0]);
    columns.add(face.v[0]);
  }
  // On a single long facade the first transverse axis can be constant.
  const axisKey=rows.size>=columns.size?'u':'v';
  const x=event=>event.face[axisKey][1-event.start];
  plane.sort((a,b)=>x(a)-x(b) || a.start-b.start);
  for (const {face,start} of plane) {
    const {side,id,u,v}=face;
    if (!start) {
      active[side].delete(face);
      continue;
    }
    for (const other of active[1-side]) {
      const spanM=[[Math.max(u[0],other.u[0]),Math.min(u[1],other.u[1])],
        [Math.max(v[0],other.v[0]),Math.min(v[1],other.v[1])]];
      if (spanM.some(([a,b])=>a>=b)) continue;
      pairs.push({a:side?id:other.id,b:side?other.id:id,axis,atM,spanM});
    }
    active[side].add(face);
  }
}

export function pairBoundaries(cells) {
  if (!Array.isArray(cells)) throw TypeError('Invalid cell list');
  const ids=new Set(),pairs=[];
  const boxes=cells.map(cell=>{
    if (typeof cell?.id!=='string' || !cell.id.trim() || ids.has(cell.id))
      throw TypeError('Invalid or duplicate cell');
    ids.add(cell.id);
    return {id:cell.id,...cellBounds(cell)};
  });
  for (const axis of [0,1,2]) {
    const planes=new Map(),[i,j]=[0,1,2].filter(k=>k!==axis);
    for (const {id,minM,maxM} of boxes) for (const side of [0,1]) {
      const at=(side?maxM:minM)[axis];
      if (!planes.has(at)) planes.set(at,[]);
      const face={side,id,u:[minM[i],maxM[i]],v:[minM[j],maxM[j]]};
      planes.get(at).push({face,start:1},{face,start:0});
    }
    for (const [at,plane] of planes) match(plane,axis,at,pairs);
  }
  return pairs.sort((u,v)=>compare(u.a,v.a) || compare(u.b,v.b) || u.axis-v.axis);
}
