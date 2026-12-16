// Integer cells in the built grid. The two anchors identify the firebox and
// the mouth of the stack. Only the declared void may carry the draft.
const faces = [[1,0,0],[-1,0,0],[0,0,1],[0,0,-1],[0,1,0],[0,-1,0]];
const key = p => p.join(',');
const point = (p,test) => Array.isArray(p) && p.length===3 && Array.from(p).every(test);
const positive = n => Number.isFinite(n) && n>0;
const order = (a,b) => b[1]-a[1] || b[2]-a[2] || b[0]-a[0];

function check(ok,reason) {
  if (!ok) throw TypeError('Flue: '+reason);
}

function flood(cells,starts,steps=faces) {
  const queue = [...starts];
  const seen = new Set(queue.map(key));
  for (const [x,y,z] of queue) {
    for (const [dx,dy,dz] of steps) {
      const k = key([x+dx,y+dy,z+dz]);
      if (cells.has(k) && !seen.has(k)) {
        seen.add(k);
        queue.push(cells.get(k));
      }
    }
  }
  return seen;
}

// Sparse box erosion. Descending order puts each positive neighbour before
// its predecessor. Three runs give every possible lower corner, including
// both alignments of an even-width opening, without scanning a whole house.
function erode(cells,axis,length) {
  if (length===1) return cells;
  const runs = new Map(), result = new Map();
  for (const [k,p] of cells) {
    const next = [...p];
    next[axis]++;
    const run = 1+(runs.get(key(next))??0);
    runs.set(k,run);
    if (run>=length) result.set(k,p);
  }
  return result;
}

function covers([x,,z],anchor,width) {
  return x<=anchor[0] && anchor[0]<x+width && z<=anchor[2] && anchor[2]<z+width;
}

// Move the entire clear section by one face at a time. Checking only the
// width of individual floors would accept pinched offsets and thin elbows.
function clearance(open,sky,inlet,outlet,width) {
  const depth = Math.min(width,outlet[1]-inlet[1]+1);
  const squares = cells => erode(erode(cells,0,width),2,width);
  const corners = erode(squares(open),1,depth);
  const starts = Array.from(corners.values()).filter(p=>p[1]===inlet[1] && covers(p,inlet,width));
  const reached = flood(corners,starts);
  for (const p of squares(sky).values()) {
    if (covers(p,outlet,width) && reached.has(key([p[0],p[1]-depth+1,p[2]]))) return null;
  }
  if (!starts.length) return inlet;
  let highest = inlet;
  for (const k of reached) {
    const [x,y,z] = corners.get(k);
    if (y+depth-1===outlet[1]) return outlet;
    if (y+depth>highest[1] && y+depth<=outlet[1]) highest = [x,y+depth,z];
  }
  return highest;
}

/** Survey one placement and one LOD. Findings use local metres and retain
 * the exact grid sample. A missing observation can never certify an outlet. */
export function surveyFlue(grid,spec) {
  const {id,inlet,outlet,passageCells,minWidthM} = spec??{};
  const findings = [], sections = [];
  let status = 'passed', fireAt = null;
  const result = () => ({id,status,findings,sections,fireAt,
    smokeAt:status==='passed'?centre(outlet):null});
  function report(code,cell,measured={},unknown=false) {
    if (!unknown) status = 'failed';
    else if (status==='passed') status = 'unverified';
    if (findings.some(row=>row.code===code)) return;
    const sample = {};
    if (cell) {
      const at = centre(cell);
      if (at.every(Number.isFinite)) sample.at = at;
      sample.measured = {cell:[...cell],...measured};
    }
    findings.push({code,subjectId:id,...sample});
  }
  check(typeof id==='string' && id.length>0 && id===id.trim(),'id');
  if (!grid || !inlet || !outlet || passageCells==null || minWidthM==null) {
    report('missing_survey_data',null,{},true);
    return result();
  }
  const {dimX,dimY,dimZ,cellM,origin} = grid;
  const dims = [dimX,dimY,dimZ];
  check(dims.every(n=>Number.isSafeInteger(n) && n>0) && positive(cellM) &&
    point(origin,Number.isFinite) && dims.every((d,i)=>Number.isFinite(origin[i]+d*cellM)),'grid');
  check(positive(minWidthM) && Array.isArray(passageCells) &&
    point(inlet,Number.isSafeInteger) && point(outlet,Number.isSafeInteger),'layout');
  function centre(p) {
    return p.map((n,i)=>origin[i]+(n+0.5)*cellM);
  }
  const inside = p => p.every((n,i)=>n>=0 && n<dims[i]);
  const cells = Array.from(passageCells,p=>{
    check(point(p,Number.isSafeInteger),'passage cell');
    return [...p];
  }).sort(order);
  const declared = new Map(cells.map(p=>[key(p),p]));
  check(declared.size===cells.length,'duplicate passage cell');
  if (!inside(inlet) || !inside(outlet) || outlet[1]<=inlet[1]) {
    report('invalid_endpoints',inside(inlet)?outlet:inlet);
    return result();
  }
  fireAt = centre(inlet);
  if (!cells.length || grid.solid==null) {
    report('missing_samples',inlet,{},true);
    return result();
  }
  check(typeof grid.solid==='function','solid probe');
  for (const p of [inlet,outlet]) if (!declared.has(key(p))) report('undeclared_endpoint',p);
  for (const p of cells) {
    if (!inside(p) || p[1]<inlet[1] || p[1]>outlet[1]) report('outside_passage',p);
  }
  if (status==='failed') return result();

  const readings = new Map(), open = new Map();
  function sample(p) {
    const k = key(p);
    if (!readings.has(k)) {
      try {
        const value = grid.solid(...p);
        if (typeof value!=='boolean') report('unknown_occupancy',p,{},true);
        readings.set(k,value);
      } catch {
        report('probe_error',p,{},true);
        readings.set(k,null);
      }
    }
    return readings.get(k);
  }
  for (const p of cells) {
    const y = p[1];
    if (sections.at(-1)?.y!==y) sections.push({y,open:0,solid:0,unknown:0});
    const section = sections.at(-1);
    const solid = sample(p);
    if (solid===false) {
      open.set(key(p),p);
      section.open++;
    } else if (solid===true) section.solid++;
    else section.unknown++;
  }
  sections.reverse();
  if (sample(inlet)===true) report('blocked_inlet',inlet);
  if (sample(outlet)===true) report('capped_outlet',outlet);
  if (status==='failed') return result();
  const reached = flood(declared,[inlet]);
  if (reached.size!==cells.length) {
    report('disconnected_passage',cells.findLast(p=>!reached.has(key(p))));
    return result();
  }
  // Even treating all unknown cells as air, a known plug still disproves
  // connectivity. Unknown cells can never count toward a passing width.
  const possible = status==='passed'?open:new Map([...declared].filter(([k])=>readings.get(k)!==true));
  const air = possible.size===declared.size?reached:flood(possible,[inlet]);
  if (!air.has(key(outlet))) {
    const barrier = cells.findLast(([x,y,z])=>readings.get(key([x,y,z]))===true &&
      faces.some(([dx,dy,dz])=>air.has(key([x+dx,y+dy,z+dz]))));
    report('blocked_passage',barrier);
    return result();
  }
  if (status!=='passed') return result();

  // A firebox can open into the room and a stack can end in free air.
  // Exempt only the mouth patches, never an intermediate door or window.
  const bottom = flood(open,[inlet],faces.slice(0,4));
  const top = flood(open,[outlet],faces.slice(0,4));
  const sky = new Map();
  for (const [k,p] of open) {
    if (!air.has(k)) continue;
    const [x,y,z] = p;
    for (const [dx,dy,dz] of faces) {
      if ((bottom.has(k) && dy<=0) || (top.has(k) && dy>=0)) continue;
      const side = [x+dx,y+dy,z+dz];
      if (!declared.has(key(side)) && (!inside(side) || sample(side)===false))
        report('side_leak',side,{from:p});
    }
    if (!top.has(k)) continue;
    let clear = true;
    for (let h=y+1;h<dimY;h++) {
      const above = [x,h,z];
      const solid = sample(above);
      if (solid!==false) {
        if (k===key(outlet) && solid===true) report('capped_outlet',above);
        clear = false;
        break;
      }
    }
    if (clear) sky.set(k,p);
  }
  if (status!=='passed') return result();
  const ratio = minWidthM/cellM;
  const width = Math.max(1,Math.ceil(ratio*(1-Number.EPSILON)));
  const pinch = clearance(open,sky,inlet,outlet,width);
  if (pinch) report('insufficient_width',pinch,{minWidthM,cellM});
  return result();
}
