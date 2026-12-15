/** Projections use occupied spans. Padding cannot make a solid facade look porous. */
export const round=n=>+n.toFixed(5);
const sum=a=>a.reduce((n,v)=>n+v,0);

function envelope(mask,w,d) {
  let area=0,left=w,right=-1,first=d,last=-1;
  for(let z=0;z<d;z++) {
    let a=0,b=w-1;
    while(a<w && !mask[z*w+a]) a++;
    if(a===w) continue;
    while(!mask[z*w+b]) b--;
    area+=b-a+1;
    left=Math.min(left,a); right=Math.max(right,b);
    first=Math.min(first,z); last=z;
  }
  return area ? round(area/((right-left+1)*(last-first+1))) : 0;
}

// Compare freestanding assemblies forward of the wall, excluding paving and
// connected rooflines. Equality means identical occupancy regardless of tint.
function exteriorTwins(g,plan) {
  const {dimX:w,dimZ:d,dimY:h,cells:c,voxelSizeMeters:p}=g,s=w*d;
  const {grade,mid,d:wall}=plan,z0=wall+Math.ceil(.35/p);
  const top=Math.min(h,grade+Math.ceil(3.5/p));
  if(!(z0<d && grade>=0 && Number.isFinite(mid))) return [];
  const seen=new Set(),byShape=new Map(),matches=[];
  for(let z=z0;z<d;z++) for(let x=0;x<w;x++) {
    const seed=grade*s+z*w+x;
    if(!c[seed] || seen.has(seed)) continue;
    const queue=[seed];
    seen.add(seed);
    let a=w,b=-1,lo=d,hi=0,maxY=0;
    const add=i=>{if(c[i] && !seen.has(i)){seen.add(i);queue.push(i);}};
    for(const i of queue) {
      const u=i%w,v=Math.floor(i/w)%d,y=Math.floor(i/s);
      a=Math.min(a,u); b=Math.max(b,u);
      lo=Math.min(lo,v); hi=Math.max(hi,v); maxY=Math.max(maxY,y);
      if(u) add(i-1);
      if(u+1<w) add(i+1);
      if(v>z0) add(i-w);
      if(v+1<d) add(i+w);
      if(y>grade) add(i-s);
      if(y+1<top) add(i+s);
    }
    if(lo===z0 || maxY===top-1 || (b-a+1)*p<.6 || (maxY-grade+1)*p<.6 || queue.length<120) continue;
    const key=queue.map(i=>i-a).join(','),center=(a+b)/2;
    const twin=byShape.get(key);
    if(twin!=null && Math.abs(twin+center-2*mid)<=1) {
      matches.push({centersX:[twin,center],z:[lo,hi],voxels:queue.length});
    }
    byShape.set(key,center);
  }
  return matches;
}

export function project(g,plan,kind) {
  const {cells:c,dimX:w,dimZ:d,dimY:h,voxelSizeMeters:p}=g,s=w*d;
  const front=new Uint8Array(w*h),side=new Uint8Array(d*h),foot=new Uint8Array(s);
  const lower=new Uint8Array(s),upper=new Uint8Array(s),colors=new Map();
  let visible=0,x0=w,x1=-1,y0=h,y1=-1,z0=d,z1=-1;
  const start=(plan?.grade??0)+Math.ceil(.5/p),end=start+Math.ceil(1.5/p);
  for(let y=0,i=0;y<h;y++) for(let z=0;z<d;z++) for(let x=0;x<w;x++,i++) {
    if(!c[i]) continue;
    x0=Math.min(x0,x); x1=Math.max(x1,x);
    y0=Math.min(y0,y); y1=Math.max(y1,y);
    z0=Math.min(z0,z); z1=Math.max(z1,z);
    front[y*w+x]=side[y*d+z]=foot[z*w+x]=1;
    if(y>=start && y<end && (!plan || (x>=plan.a && x<=plan.b && z>=plan.c && z<=plan.d))) lower[z*w+x]=1;
    if(kind===1 && (!x || x===w-1 || !z || z===d-1 || !c[i+1] || !c[i-1] ||
      !c[i+w] || !c[i-w] || !c[i+s] || !c[i-s])) {
      const color=c[i]&0xffffff;
      colors.set(color,(colors.get(color)||0)+1);
      visible++;
    }
  }
  if(y1<0) throw Error('Empty inspection grid');
  const X=x1-x0+1,Y=y1-y0+1,Z=z1-z0+1;
  if(kind===0) for(let y=y0+Math.floor(Y*.76);y<=y1;y++) {
    for(let k=0;k<s;k++) if(c[y*s+k]) upper[k]=1;
  }
  const counts=[...colors.values()];
  const crown=y0+Math.floor(Y*.4),trunk=y0+Math.floor(Y*.25);
  return {bounds:{X,Y,Z,y0,y1},front:round(sum(front)/(X*Y)),side:round(sum(side)/(Z*Y)),plan:round(sum(foot)/(X*Z)),
    ...(kind===0 ? {street:envelope(lower,w,d),roof:envelope(upper,w,d),twins:plan?exteriorTwins(g,plan):[]} : {}),
    ...(kind===1 ? {tones:counts.filter(n=>n>=Math.max(3,visible*.0003)).length,
      dominant:round(counts.reduce((a,b)=>Math.max(a,b),0)/visible)} : {}),
    ...(kind===4 ? {crownVoid:round(1-sum(front.subarray(crown*w))/(X*(y1-crown+1))),
      trunkFill:round(sum(front.subarray(trunk*w,(trunk+1)*w))/X)} : {})};
}

/** Verify the supporting layer and free space above each declared tabletop rectangle. */
export function surfaceClear(g,meta,minY) {
  if(!Array.isArray(meta?.supportRects) || !Number.isFinite(meta.surfaceTopY)) return false;
  const {dimX:w,dimZ:d,voxelSizeMeters:p,cells:c}=g;
  let ax=w,bx=-1,az=d,bz=-1,ay=g.dimY;
  for(let i=0;i<c.length;i++) if(c[i]) {
    const x=i%w,z=Math.floor(i/w)%d;
    ax=Math.min(ax,x); bx=Math.max(bx,x);
    az=Math.min(az,z); bz=Math.max(bz,z);
    ay=Math.min(ay,Math.floor(i/(w*d)));
  }
  const cx=(ax+bx+1)/2,cz=(az+bz+1)/2,yy=ay+(meta.surfaceTopY-minY)/p;
  if(Math.abs(Math.round(yy)-yy)>.01) return false;
  return meta.supportRects.every(r=>{
    if(!r || ![r.x,r.z,r.hx,r.hz].every(Number.isFinite)) return false;
    for(let x=Math.floor(cx+(r.x-r.hx)/p+1e-6);x<cx+(r.x+r.hx)/p-1e-6;x++) {
      for(let z=Math.floor(cz+(r.z-r.hz)/p+1e-6);z<cz+(r.z+r.hz)/p-1e-6;z++) {
        const y=Math.round(yy);
        if(!g.get(x,y-1,z)) return false;
        for(let j=0;j<Math.ceil(.25/p);j++) if(g.get(x,y+j,z)) return false;
      }
    }
    return true;
  });
}
