/** Count greedy AO rectangles without allocating render buffers. Only used inside CLI workers. */
import { computeCornerAOIndex as corner, translucentMask } from '../../../src/core/VoxelCraftKernel.js';

function shade(c,i,u,v,x,y,w,h) {
  const l=x>0 && !!c[i-u], r=x+1<w && !!c[i+u];
  const a=y>0 && !!c[i-v], b=y+1<h && !!c[i+v];
  return corner(l,a,x>0 && y>0 && !!c[i-u-v]) |
    (corner(r,a,x+1<w && y>0 && !!c[i+u-v])<<2) |
    (corner(r,b,x+1<w && y+1<h && !!c[i+u+v])<<4) |
    (corner(l,b,x>0 && y+1<h && !!c[i-u+v])<<6);
}

// Each plane's U,V order matches linear storage order. Reuse one sparse
// list of exposed voxels and consume six independent face bits in that order.
export function countMesh(grid,{lodStep=1,pivotOrigin='feet_bottom_center'}={}) {
  const g=lodStep>1 ? grid.downsample(lodStep) : grid;
  const {dimX:w,dimY:h,dimZ:d,cells:c,voxelSizeMeters:p}=g,s=w*d;
  const mask=new Uint8Array(c.length);
  const clear=translucentMask(g.materialKeys);
  const opaque=clear.includes(1)?c.map(v=>clear[v>>>24]?0:v):c;
  let loX=w,loY=h,loZ=d,hiX=-1,hiY=-1,hiZ=-1,solid=0,n=0;
  let faces=new Uint32Array(Math.min(c.length,262144));
  for(let y=0,i=0;y<h;y++) for(let z=0;z<d;z++) for(let x=0;x<w;x++,i++) {
    if(!c[i]) continue;
    solid++;
    const block=opaque[i]?opaque:c;
    const bits=+(x===0 || !block[i-1]) | ((x+1===w || !block[i+1])<<1) |
      ((!block[i-s])<<2) | ((!block[i+s])<<3) | ((z===0 || !block[i-w])<<4) | ((z+1===d || !block[i+w])<<5);
    if(!bits) continue;
    loX=Math.min(loX,x); hiX=Math.max(hiX,x);
    loY=Math.min(loY,y); hiY=Math.max(hiY,y);
    loZ=Math.min(loZ,z); hiZ=Math.max(hiZ,z);
    mask[i]=bits;
    if(n===faces.length) {
      const next=new Uint32Array(n*2);
      next.set(faces);
      faces=next;
    }
    faces[n++]=i;
  }
  const materials=new Set();
  let quads=0;
  for(const [bit,step,u,v,width,height,depth] of [
    [1,-1,w,s,d,h,w],[2,1,w,s,d,h,w],[4,-s,1,w,w,d,h],
    [8,s,1,w,w,d,h],[16,-w,1,s,w,h,d],[32,w,1,s,w,h,d],
  ]) {
    for(let j=0;j<n;j++) {
      const i=faces[j];
      if(!(mask[i]&bit)) continue;
      const x=Math.floor(i/u)%width,y=Math.floor(i/v)%height;
      const slice=Math.floor(i/Math.abs(step))%depth;
      const border=step<0 ? slice===0 : slice===depth-1;
      const key=c[i],ao=border ? 255 : shade(opaque,i+step,u,v,x,y,width,height);
      let span=1;
      while(x+span<width) {
        const k=i+span*u;
        if(!(mask[k]&bit) || c[k]!==key ||
          (!border && shade(opaque,k+step,u,v,x+span,y,width,height)!==ao)) break;
        span++;
      }
      rows: for(let dy=0;y+dy<height;dy++) {
        const start=i+dy*v;
        if(dy) for(let dx=0;dx<span;dx++) {
          const k=start+dx*u;
          if(!(mask[k]&bit) || c[k]!==key ||
            (!border && shade(opaque,k+step,u,v,x+dx,y+dy,width,height)!==ao)) break rows;
        }
        for(let dx=0;dx<span;dx++) mask[start+dx*u]&=~bit;
      }
      materials.add(key>>>24);
      quads++;
    }
  }
  const hx=(hiX-loX+1)*p/2,hz=(hiZ-loZ+1)*p/2,height=(hiY-loY+1)*p;
  const y=pivotOrigin==='feet_bottom_center'?0:-height/2;
  const buffers=Array.from(materials,id=>({materialKey:g.materialKeys[id-1],positions:[]}));
  return {buffers,children:[],bounds:{min:{x:-hx,y,z:-hz},max:{x:hx,y:y+height,z:hz}},
    stats:{vertexCount:quads*4,triangleCount:quads*2,drawCalls:buffers.length,solidVoxels:solid,voxelSizeMeters:p}};
}

/** The kernel's ground policy keeps all components touching either of the first two occupied-height layers. */
export function pruneGround(g) {
  const {cells:c,dimX:w,dimZ:d}=g,s=w*d;
  let first=0;
  while(first<c.length && !c[first]) first++;
  if(first===c.length) return {kept:0,pruned:0};
  const visited=new Uint8Array(c.length),queue=new Uint32Array(c.length);
  let head=0,tail=0,pruned=0;
  const add=i=>{
    if(c[i] && !visited[i]) {
      visited[i]=1;
      queue[tail++]=i;
    }
  };
  for(let i=first;i<Math.min(c.length,(Math.floor(first/s)+2)*s);i++) add(i);
  while(head<tail) {
    const i=queue[head++],x=i%w,z=Math.floor(i/w)%d;
    if(x) add(i-1);
    if(x+1<w) add(i+1);
    if(z) add(i-w);
    if(z+1<d) add(i+w);
    add(i-s);
    add(i+s);
  }
  for(let i=first;i<c.length;i++) if(c[i] && !visited[i]) {
    c[i]=0;
    pruned++;
  }
  return {kept:tail,pruned};
}
