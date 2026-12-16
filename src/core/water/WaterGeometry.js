import { Vector3 } from 'three';
import { readWaterLayout } from './WaterLayout.js';

// Finer tessellation only changes sampling. All LODs keep the authored anchors.
const detail = [
  { pitch:.085, poolSteps:24, sides:16, steps:20, strips:12 },
  { pitch:.17, poolSteps:12, sides:12, steps:10, strips:6 },
  { pitch:.34, poolSteps:6, sides:8, steps:6, strips:4 },
];

function checkedLayout(layout) {
  // Reuse the v2 intake for cloned data too. A stale normalized target must
  // never override the current receiver level or silently become a new one.
  if (!Array.isArray(layout?.flows)) throw TypeError('Expected a water layout');
  const flows = Array.from(layout.flows,({target,...flow}) => {
    if ('landingXZ' in flow || !Array.isArray(target) || target.length !== 3)
      throw TypeError('Expected a resolved water target');
    return {...flow,landingXZ:[target[0],target[2]]};
  });
  const checked = readWaterLayout({...layout,flows});
  if (checked.flows.some((f,i) => f.target[1] !== layout.flows[i].target[1]))
    throw TypeError('Stale water target height');
  return checked;
}

function mesh(role) {
  const positions = [], uv = [], flow = [], indices = [];
  const groups = [], seams = new Map();
  function vertex(x,y,z,u,v,along,edge,amplitude,distance) {
    const i = positions.length/3;
    positions.push(Math.fround(x),Math.fround(y),Math.fround(z));
    uv.push(u,v);
    flow.push(along,edge,amplitude,distance);
    return i;
  }
  // A cap or narrow side wall shares the same position and displacement as
  // its neighbour, but must not pull that neighbour's normal across the lip.
  function corner(i,group) {
    groups[i] ??= group;
    if (groups[i] === group) return i;
    const key = group + '/' + i;
    if (!seams.has(key)) seams.set(key,vertex(...positions.slice(3*i,3*i+3),
      ...uv.slice(2*i,2*i+2),...flow.slice(4*i,4*i+4)));
    return seams.get(key);
  }
  function face(a,b,c,group = 0) {
    // A clipped curtain corner can reduce a quad to one triangle.
    if (a === b || b === c || c === a) return;
    if (role === 'pool') indices.push(a,b,c);
    else indices.push(corner(a,group),corner(b,group),corner(c,group));
  }
  function finish() {
    const normals = new Float32Array(positions.length);
    const a = new Vector3(), b = new Vector3(), c = new Vector3();
    for (let i = 0; i < indices.length; i += 3) {
      a.fromArray(positions,3*indices[i]);
      b.fromArray(positions,3*indices[i+1]).sub(a);
      c.fromArray(positions,3*indices[i+2]).sub(a);
      const n = b.cross(c);
      if (!n.lengthSq()) throw RangeError('Collapsed water triangle in ' + role);
      // The small facets at the crest must contribute even next to a long fall.
      n.normalize();
      for (let j = i; j < i+3; j++) {
        const k = 3*indices[j];
        normals[k] += n.x;
        normals[k+1] += n.y;
        normals[k+2] += n.z;
      }
    }
    for (let i = 0; i < normals.length; i += 3) {
      if (!a.fromArray(normals,i).lengthSq()) throw RangeError('Invalid water normal');
      a.normalize().toArray(normals,i);
    }
    const result = {role,positions:new Float32Array(positions),normals,uv:new Float32Array(uv),
      flow:new Float32Array(flow),indices:new Uint32Array(indices)};
    for (const stream of [result.positions,normals,result.uv,result.flow])
      if (!stream.every(Number.isFinite)) throw RangeError('Water geometry exceeds float precision');
    return result;
  }
  return {positions,indices,vertex,face,finish};
}

// Layout intake orients every convex patch counterclockwise in XZ.
function edgesOf(outline) {
  return outline.map(([x,z],i) => {
    const [a,b] = outline[(i+1)%outline.length];
    const length = Math.hypot(a-x,b-z);
    const nx = (z-b)/length, nz = (a-x)/length;
    return {nx,nz,distance:(u,v) => (u-x)*nx+(v-z)*nz};
  });
}

// Insert a true zero-distance vertex at every impact. Splitting both incident
// triangles when it falls on a shared edge avoids cracks under displacement.
function insertImpact(part,x,z,add) {
  const {positions:p,indices} = part;
  const side = (a,b) => (p[b*3]-p[a*3])*(z-p[a*3+2])-(p[b*3+2]-p[a*3+2])*(x-p[a*3]);
  const length = indices.length;
  let hit;
  for (let i = 0; i < length; i += 3) {
    const tri = indices.slice(i,i+3);
    const sides = tri.map((a,j) => side(a,tri[(j+1)%3]));
    if (sides.some(d => d > 0)) continue;
    if (sides.filter(d => d === 0).length >= 2) return;
    hit ??= add(x,z);
    let replace = true;
    for (let j = 0; j < 3; j++) {
      if (!sides[j]) continue;
      const a = tri[j], b = tri[(j+1)%3];
      if (replace) indices.splice(i,3,a,b,hit);
      else part.face(a,b,hit);
      replace = false;
    }
  }
}

// Distances are local to a receiver. A higher basin at the same XZ must not
// inherit the lower basin's foam. Still pools use a finite far distance.
function nearest(targets,x,y,z) {
  if (!targets.length) return 1000;
  x = Math.fround(x);
  y = Math.fround(y);
  z = Math.fround(z);
  let best = Infinity;
  for (const [u,v,w] of targets) best = Math.min(best,Math.hypot(x-u,y-v,z-w));
  return best;
}

function poolMesh(pool,targets,lod) {
  const { outlineXZ:ring, levelY, waveM } = pool;
  const part = mesh('pool');
  const edges = edgesOf(ring);
  const cx = ring.reduce((sum,p) => sum+p[0]/ring.length,0);
  const cz = ring.reduce((sum,p) => sum+p[1]/ring.length,0);
  let radius = 0;
  for (const [x,z] of ring) radius = Math.max(radius,Math.hypot(x-cx,z-cz));
  const steps = Math.min(lod.poolSteps,Math.max(3,Math.ceil(radius/lod.pitch)));
  function add(x,z,boundary = false) {
    let edge = Infinity;
    for (const plane of edges) edge = Math.min(edge,plane.distance(x,z));
    edge = boundary ? 0 : Math.max(0,edge);
    const impact = nearest(targets,x,levelY,z);
    return part.vertex(x,levelY,z,x,z,0,edge,Math.min(waveM,edge/4,impact/4),impact);
  }
  // A triangular lattice in each sector. Neighbours share their entire spoke,
  // including the centre, with exactly k intervals on ring k of each sector.
  let inner = [add(cx,cz)];
  for (let k = 1; k <= steps; k++) {
    const outer = [];
    for (const [i,[x,z]] of ring.entries()) {
      const [a,b] = ring[(i+1)%ring.length];
      for (let j = 0; j < k; j++) {
        outer.push(add(((steps-k)*cx+(k-j)*x+j*a)/steps,
          ((steps-k)*cz+(k-j)*z+j*b)/steps,k === steps));
      }
    }
    for (let i = 0; i < ring.length; i++) for (let j = 0; j < k; j++) {
      const a = i*(k-1)+j, b = i*k+j;
      const next = outer[(b+1)%outer.length];
      part.face(inner[a%inner.length],next,outer[b]);
      if (j < k-1) part.face(inner[a],inner[(a+1)%inner.length],next);
    }
    inner = outer;
  }
  for (const [x,,z] of targets) insertImpact(part,x,z,add);
  return part.finish();
}

function pathOf(flow,steps) {
  const start = new Vector3(...flow.source), end = new Vector3(...flow.target);
  const path = [];
  let length = 0;
  function sample(t,y,q) {
    const p = start.clone().lerp(end,t);
    p.y = y;
    if (t === 0) p.copy(start);
    if (t === 1) p.copy(end);
    if (path.length) length += p.distanceTo(path.at(-1).p);
    path.push({p,t,q,length});
  }
  if (flow.kind === 'jet') {
    // Constant gravity, with a separate flight time on each side of the crest.
    const up = flow.apexY-start.y, down = flow.apexY-end.y;
    const apex = Math.sqrt(up)/(Math.sqrt(up)+Math.sqrt(down));
    for (let i = -steps; i <= steps; i++) {
      const q = i/steps;
      const t = q < 0 ? apex*(1+q) : apex+(1-apex)*q;
      sample(t,flow.apexY-(q < 0 ? up : down)*q*q,q);
    }
  } else {
    // A small initial downward velocity keeps even a vertical drop regular.
    for (let i = 0; i <= steps; i++) {
      const t = i/steps;
      sample(t,start.y+(end.y-start.y)*t*(.25+.75*t),t);
    }
  }
  for (const row of path) {
    row.along = row.length/length;
    row.edge = Math.min(row.length,length-row.length);
  }
  return path;
}

function bridge(part,previous,ring,strips = 0,roundGroup = 0) {
  for (let j = 0; j < ring.length; j++) {
    const k = (j+1)%ring.length;
    const group = !strips ? roundGroup : j < strips ? 0 : j < strips+2 ? 1 : j < 2*strips+2 ? 2 : 3;
    part.face(previous[j],previous[k],ring[j],group);
    part.face(previous[k],ring[k],ring[j],group);
  }
}

function roundMesh(flow,targets,lod) {
  const { kind,source,target,widthM } = flow;
  const part = mesh(kind);
  const dx = target[0]-source[0], dz = target[2]-source[2];
  const range = Math.hypot(dx,dz);
  const hx = range ? dx/range : 1, hz = range ? dz/range : 0;
  const jet = kind === 'jet';
  const radius = widthM/2;
  // A coaxial jet has no horizontal tangent at the turn. Nest the return
  // inside the rising stream instead of normalizing a zero cross product.
  const endRadius = radius/Math.sqrt(2.5);
  const path = pathOf(flow,lod.steps);
  const apexTime = path[lod.steps].t;
  const nested = jet && (range*apexTime <= radius || range*(1-apexTime) <= endRadius);
  const crown = jet ? Math.min(radius,(flow.apexY-Math.max(source[1],target[1]))*.4) : 0;
  let previous;
  for (const {p,t,q,along,edge} of path) {
    const ring = [];
    const r = radius / Math.sqrt(1+1.5*t);
    const lift = nested ? 0 : crown*(1-q*q);
    // At the crown the cross section lies in a vertical plane. The outer
    // trajectory reaches the exact authored apex, the inner one turns below.
    const longitudinal = jet ? (nested ? -r : q*(q < 0 ? radius : endRadius)) : r;
    // The two normal groups at a coaxial turn must stay joined under animation.
    const movement = nested && q === 0 ? 0 : Math.min(edge/4,r*.15);
    const add = (x,y,z,u) => part.vertex(x,y,z,u,along,along,edge,movement,
      nearest(targets,x,y,z));
    for (let j = 0; j < lod.sides; j++) {
      const angle = j*2*Math.PI/lod.sides;
      const cos = Math.cos(angle), side = Math.sin(angle)*r;
      const forward = longitudinal*cos;
      ring.push(add(p.x+hx*forward-hz*side,p.y+lift*(cos-1),p.z+hz*forward+hx*side,(1+cos)/2));
    }
    if (previous) bridge(part,previous,ring,0,nested && q > 0 ? 2 : 0);
    if (t === 0 || t === 1) {
      const center = add(p.x,p.y,p.z,.5);
      for (let j = 0; j < ring.length; j++) {
        const a = ring[j], b = ring[(j+1)%ring.length];
        if (t === 0) part.face(center,b,a,1);
        else part.face(center,a,b,1);
      }
    }
    previous = ring;
  }
  return part.finish();
}

function sheetMesh(flow,pool,targets,lod) {
  const { spanXZ:[sx,sz], widthM, target } = flow;
  const part = mesh('cascade');
  const halfDepth = Math.min(.035,widthM*.05);
  const planes = edgesOf(pool.outlineXZ);
  const strips = lod.strips;
  // The layout validates the full, zero-depth lip. Intersect each side's
  // thickness with the receiver half planes, including a flush landing.
  function clearance(offset,sign) {
    let limit = halfDepth*.55;
    for (const plane of planes) {
      const rate = sign*(sx*plane.nz-sz*plane.nx);
      if (rate < -1e-10) limit = Math.min(limit,
        plane.distance(target[0]+sx*offset,target[2]+sz*offset)/-rate);
    }
    return Math.max(0,limit);
  }
  let previous;
  for (const {p,t,along,edge} of pathOf(flow,lod.steps)) {
    const front = [], back = [], mid = [];
    for (let i = 0; i <= strips; i++) {
      const u = i/strips, x = widthM*(u-.5);
      const margin = Math.min(edge,widthM*Math.min(u,1-u));
      const centerX = p.x+sx*x, centerZ = p.z+sz*x;
      const add = depth => {
        const a = centerX-sz*depth, b = centerZ+sx*depth;
        // A sub-ULP clearance can become exactly flush in the GPU buffer.
        if (mid[i] !== undefined && Math.fround(a) === Math.fround(centerX) &&
            Math.fround(b) === Math.fround(centerZ)) return mid[i];
        return part.vertex(a,p.y,b,u,along,along,margin,Math.min(margin/4,halfDepth*.25),
          nearest(targets,a,p.y,b));
      };
      if (i === 0 || i === strips || t === 0 || t === 1) mid[i] = add(0);
      const side = sign => {
        const depth = (1-t)*halfDepth+t*clearance(x,sign);
        return add(sign*depth);
      };
      front.push(side(-1));
      back.push(side(1));
    }
    const ring = [...front,mid[strips],...back.slice().reverse(),mid[0]];
    if (previous) bridge(part,previous,ring,strips);
    // Close both lips as well as the two narrow side walls.
    if (t === 0 || t === 1) {
      const rows = t === 0 ? [back,mid,front] : [front,mid,back];
      for (let k = 0; k < 2; k++) for (let j = 0; j < strips; j++) {
        const a = rows[k], b = rows[k+1];
        part.face(a[j],a[j+1],b[j],4);
        part.face(a[j+1],b[j+1],b[j],4);
      }
    }
    previous = ring;
  }
  return part.finish();
}

/** CPU-only indexed parts. Each call owns its arrays, with no renderer or clock state. */
export function buildWaterGeometry(layout,{lod = 0} = {}) {
  if (!Number.isInteger(lod) || !detail[lod]) throw RangeError('Invalid water LOD');
  const {pools,flows} = checkedLayout(layout);
  const byId = new Map(pools.map(pool => [pool.id,{pool,targets:[]}]));
  for (const flow of flows) byId.get(flow.receiver).targets.push(flow.target.map(Math.fround));
  const parts = pools.map(pool => poolMesh(pool,byId.get(pool.id).targets,detail[lod]));
  for (const flow of flows) {
    const {pool,targets} = byId.get(flow.receiver);
    parts.push(flow.kind === 'cascade' ? sheetMesh(flow,pool,targets,detail[lod]) : roundMesh(flow,targets,detail[lod]));
  }
  return parts;
}
