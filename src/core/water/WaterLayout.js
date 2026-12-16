// Local metres, +Y up. A horizontal footprint belongs to the receiving pool.
// The landing height is derived, never independently rounded by the author.
const EPS=1e-8;
const finite=Number.isFinite;
const vector=(v,n)=>Array.isArray(v) && v.length===n && Array.from(v).every(finite);
const key=s=>typeof s==='string' && /^[a-z][a-z0-9_]*$/.test(s);

function requireWater(condition,label) {
  if (!condition) throw new TypeError('Water layout: '+label);
}

function record(data,fields) {
  requireWater(data && Object.getPrototypeOf(data)===Object.prototype &&
    Object.keys(data).every(k=>fields.includes(k)),'unexpected fields');
}

function side([x,z],[u,v],[a,b]) {
  return (u-x)*(b-z)-(v-z)*(a-x);
}

// Each patch is convex. A concave basin can use contiguous patches at one level.
// Check every other point against every edge to reject star paths and duplicate corners.
function corners(outline) {
  requireWater(Array.isArray(outline) && outline.length>=3 &&
    Array.from(outline).every(p=>vector(p,2)),'outline');
  const points=Array.from(outline,p=>Object.freeze([...p]));
  const winding=Math.sign(side(points[0],points[1],points[2]));
  for (const [i,a] of points.entries()) {
    const j=(i+1)%points.length;
    for (const [k,c] of points.entries()) {
      if (k!==i && k!==j) requireWater(winding*side(a,points[j],c)>EPS,'convex outline');
    }
  }
  return Object.freeze(winding<0?points.reverse():points);
}

function readPool(p) {
  record(p,['id','outlineXZ','bottomY','levelY','rimY','waveM']);
  const {id,bottomY,levelY,rimY,waveM=0}=p;
  requireWater(key(id) && [bottomY,levelY,rimY,waveM].every(finite) && waveM>=0 &&
    bottomY<levelY-waveM && levelY+waveM<rimY,'pool depth or freeboard');
  return Object.freeze({id,bottomY,levelY,rimY,waveM,outlineXZ:corners(p.outlineXZ)});
}

function readFlow(f,pools) {
  const {id,kind,source,receiver,landingXZ,widthM,apexY,spanXZ}=f;
  const extra=kind==='jet'?['apexY']:kind==='cascade'?['spanXZ']:[];
  record(f,['id','kind','source','receiver','landingXZ','widthM',...extra]);
  const pool=pools.get(receiver);
  requireWater(key(id) && pool && ['jet','pour','cascade'].includes(kind) &&
    vector(source,3) && vector(landingXZ,2) && finite(widthM) && widthM>0,'flow or receiver');
  const fall=source[1]-pool.levelY;
  if (kind==='jet') requireWater(finite(apexY) && apexY>Math.max(source[1],pool.levelY),'jet apex');
  else requireWater(fall>pool.waveM,'fall direction');
  const sheet=kind==='cascade';
  if (sheet) requireWater(vector(spanXZ,2) && Math.abs(Math.hypot(...spanXZ)-1)<EPS,'unit span');
  // Test the full mouth of the sheet or the radius of a round stream.
  const ring=pool.outlineXZ;
  for (const [i,a] of ring.entries()) {
    const b=ring[(i+1)%ring.length];
    const scale=sheet?Math.abs(side([0,0],[b[0]-a[0],b[1]-a[1]],spanXZ)):Math.hypot(b[0]-a[0],b[1]-a[1]);
    requireWater(side(a,b,landingXZ)+EPS>=widthM*0.5*scale,'landing outside pool');
  }
  const target=Object.freeze([landingXZ[0],pool.levelY,landingXZ[1]]);
  return Object.freeze({id,kind,source:Object.freeze([...source]),receiver,widthM,target,
    ...(sheet?{spanXZ:Object.freeze([...spanXZ])}:{}),...(kind==='jet'?{apexY}:{})});
}

export function readWaterLayout(spec) {
  record(spec,['version','pools','flows']);
  requireWater(spec.version===2 && Array.isArray(spec.pools) && spec.pools.length &&
    Array.isArray(spec.flows),'expected v2 pools and flows');
  const pools=Array.from(spec.pools,readPool);
  const byId=new Map(pools.map(p=>[p.id,p]));
  const flows=Array.from(spec.flows,f=>readFlow(f,byId));
  const ids=[...byId.keys(),...flows.map(f=>f.id)];
  requireWater(new Set(ids).size===pools.length+flows.length,'duplicate id');
  return Object.freeze({version:2,pools:Object.freeze(pools),flows:Object.freeze(flows)});
}
