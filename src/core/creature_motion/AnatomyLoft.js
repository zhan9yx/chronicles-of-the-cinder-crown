/** Sections [z, centreY, horizontal radius, vertical radius] in the common bind lattice.
 * Sample the same table on either side of a joint. Hermite tangents vanish at extrema. */
export function axialProfile(sections) {
  if(sections.length<2 || sections.some((s,i)=>s.length!==4 || !s.every(Number.isFinite) ||
    s[2]<=0 || s[3]<=0 || (i && s[0]<=sections[i-1][0]))) throw RangeError('Invalid body sections');
  const slope=(a,b,k)=>(b[k]-a[k])/(b[0]-a[0]);
  const tangents=sections.map((s,i)=>[1,2,3].map(k=>{
    const next=sections[i+1],prev=sections[i-1];
    if(!next) return slope(prev,s,k);
    if(!prev) return slope(s,next,k);
    const a=slope(prev,s,k),b=slope(s,next,k);
    return a*b>0?2*a*b/(a+b):0;
  }));
  return z=>{
    if(z<sections[0][0] || z>sections.at(-1)[0]) throw RangeError('Outside body sections');
    let i=0;
    while(z>sections[i+1][0]) i++;
    const a=sections[i],b=sections[i+1],span=b[0]-a[0],t=(z-a[0])/span,u=1-t;
    return [1,2,3].map(k=>a[k]*u*u*(1+2*t)+b[k]*t*t*(1+2*u)+
      span*u*t*(u*tangents[i][k-1]-t*tangents[i+1][k-1]));
  };
}

/** A bounded local grid per bone with common coordinates for all sculpt callbacks. */
export function sculptor({bone}) {
  bone('root',null,[0,0,0]);
  return (name,parent,pivot,lo,hi,draw)=>{
    const dims=lo.map((n,i)=>hi[i]-n+1);
    if(dims.some(n=>n<2 || n>256)) throw RangeError('Split oversized bone '+name);
    bone(name,parent,pivot,dims,pivot.map((v,i)=>v-lo[i]),g=>{
      const [a,b,c]=lo;
      const point=(x,y,z,color)=>g.set(x-a,y-b,z-c,color);
      const rod=(nodes,color)=>g.sculptTaperedSpine(nodes.map(([x,y,z,r])=>({x:x-a,y:y-b,z:z-c,r})),
        {color,stepsPerSeg:44});
      function loft(profile,start,end,shade) {
        for(let z=start;z<=end;z++) {
          const [cy,rx,ry]=profile(z);
          for(let x=-Math.floor(rx);x<=rx;x++) {
            const dy=ry*Math.sqrt(Math.max(0,1-(x/rx)**2));
            for(let y=Math.ceil(cy-dy);y<=cy+dy;y++) {
              const color=shade(x,y,z,(y-cy)/ry,x/rx,y-(cy-dy));
              if(color!=null) point(x,y,z,color);
            }
          }
        }
      }
      draw({point,rod,loft});
    });
  };
}
