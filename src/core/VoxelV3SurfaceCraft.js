import { VoxelCraftGrid, buildCraftAssetHandle, shadeColorHex } from './VoxelCraftKernel.js';

export const MASTER = 'v3_mastercraft';
export const grid = (w,h,d,voxelSizeMeters) => new VoxelCraftGrid(w,h,d,{voxelSizeMeters});
const wave = Math.sin;
const bands = (x,y) => wave(Math.floor(x)*4.73 + Math.floor(y)*2.13);
const modulo = (n,m) => ((n%m)+m)%m;

// Quantise *features*, never independent RGB jitter. Direction follows the grain of each material.
export function paint(kind, base) {
  const palette = Array.from({length:17},(_,i)=>shadeColorHex(base, .72+i*.035));
  return (x,y,z) => {
    const u=x+z, course=Math.floor(y/5), seam=modulo(u+course*7,14);
    let k=8;
    switch(kind) {
      case 'ashlar': k=seam===0||y%5===0?1:8+3*bands((u+course*7)/14,course); break;
      case 'plaster': k=8+2*bands((u+3*wave(y/9))/17,y/12)-(y<18?3:0); break;
      case 'timber': {
        const knot=Math.hypot(modulo(x,47)-15, (z%31-7)*2);
        k=knot<5?3+3*wave(knot*2):8+3*bands(x/32+Math.floor(z/6)*.43,Math.floor(y/6)+Math.floor(z/6));
        break;
      }
      case 'endgrain': k=7+3*wave(Math.floor(Math.hypot(x,z))*1.7); break;
      case 'tile': case 'thatch': {
        const row=Math.floor(z/5), col=Math.floor((x+(row%2)*4)/(kind==='tile'?9:5));
        k=8+3*bands(col,row)-(z%5===0?3:0); break;
      }
      case 'metal': k=8+2*bands(u/4,y/3)+(modulo(x+2*z-y,17)<3?4:0); break;
      case 'silk': k=8+3*wave(Math.floor(x/3)*1.4+Math.floor(y/14))+(y%9===0?1:0); break;
      case 'fur': case 'feather': case 'scale':
        k=8+3*bands((u+y*.55)/4,y/3)+(kind==='scale'&&modulo(y+Math.round(1.6*wave(u)),5)===0?-3:0); break;
      case 'glaze': k=8+4*bands((x+z*.5)/2,z/2)+(y%3===0?2:-1); break;
      default: throw new Error('Unknown surface '+kind);
    }
    return palette[Math.max(0,Math.min(16,Math.round(k)))];
  };
}

// Supercover a path by visiting every intermediate axis step, even on a one-cell strand.
export function strand(g,points,color,r=0,mat=1) {
  let [x,y,z]=points[0].map(Math.round);
  function stamp(){
    if(r) g.ellipsoid(x,y,z,r,r,r,color,mat);
    else g.set(x,y,z,typeof color==='function'?color(x,y,z):color,mat);
  }
  stamp();
  for(const [a,b,c] of points.slice(1)){
    const X=x,Y=y,Z=z,n=Math.ceil(Math.max(Math.abs(a-X),Math.abs(b-Y),Math.abs(c-Z)));
    for(let i=1;i<=n;i++){
      const t=i/n;
      x=Math.round(X+(a-X)*t);stamp();
      y=Math.round(Y+(b-Y)*t);stamp();
      z=Math.round(Z+(c-Z)*t);stamp();
    }
  }
}

// Parametric cloth, both warp and weft supercovered so folds stay connected at steep slopes.
export function drape(g,width,height,point,color,mat=1){
  const last=[], samples=[];
  (g.drapes??=[]).push(samples);
  for(let y=0;y<=height;y++) for(let x=0;x<=width;x++){
    const p=point(x,y);
    samples.push(g._idx(...p.map(Math.round)));
    if(y) strand(g,[last[x],p],color,0,mat);
    if(x) strand(g,[last[x-1],p],color,0,mat);
    last[x]=p;
  }
}

export function lathe(g,x,z,profile,color,mat=1){
  for(let i=1;i<profile.length;i++){
    const [y0,r0]=profile[i-1], [y1,r1]=profile[i];
    for(let y=y0;y<=y1;y++){
      const r=r0+(r1-r0)*(y-y0)/Math.max(1,y1-y0);
      g.ellipsoid(x,y,z,r,.5,r,color,mat);
    }
  }
}

export function relief(g,x,y,z,w,h,color){
  for(let i=0;i<2;i++) strand(g,[[x+i,y+i,z+i],[x+w-i,y+i,z+i],[x+w-i,y+h-i,z+i],
    [x+i,y+h-i,z+i],[x+i,y+i,z+i]],color);
}

export function windowBay(g,x,y,z,wood,shutter,side=1){
  // Exterior at z, wall is 5 cells deep. Leave lit glass recessed behind the mullions.
  const Z=d=>z+side*d;
  for(let i=-9;i<=9;i++){
    const top=y+15+Math.round(Math.sqrt(81-i*i)*.6);
    g.clearBox(x+i,y,Z(-5),x+i,top,Z(2));
    g.box(x+i,y,Z(-4),x+i,top,Z(-4),i===0?wood:0xffcf78,'emissive_glass');
    g.box(x+i,top+1,z,x+i,top+2,Z(1),wood);
    if(i%5===0) g.box(x+i,y,Z(-3),x+i,top,Z(-3),wood);
  }
  for(const j of [6,13]) g.box(x-9,y+j,Z(-3),x+9,y+j,Z(-3),wood);
  g.box(x-12,y-2,Z(-2),x+12,y-1,Z(3),wood);
  for(const s of [-1,1]){
    g.box(x+s*10,y,z,x+s*11,y+17,Z(1),wood);
    g.box(x+s*12,y,z,x+s*17,y+16,Z(1),shutter);
    for(const h of [2,13]) g.box(x+s*11,y+h,Z(2),x+s*17,y+h,Z(2),wood);
  }
}

// Inclusive plate rectangle. Fill gables and eave closures up to each roof sample.
// Neighbour overlap is computed from actual rise, including non-linear sag and kick.
export function lockRoof(g,{x0,x1,z0,z1,plate,rise,hip=false,kick=0,sag=0,cover,wall,over=7}){
  const cx=(x0+x1)/2,cz=(z0+z1)/2;
  function at(x,z){
    const u=Math.abs(x-cx)/(x1-cx),v=Math.abs(z-cz)/(z1-cz);
    const t=hip?Math.max(u,v):v;
    return plate+2+Math.round(rise*Math.max(0,1-t)+kick*Math.pow(t,4)-sag*Math.max(0,1-u*u)*Math.max(0,1-v));
  }
  for(let z=z0-over;z<=z1+over;z++) for(let x=x0-over;x<=x1+over;x++){
    const h=at(x,z), low=Math.min(h-2,at(x-1,z),at(x,z-1));
    const edge=x>=x0&&x<=x1&&z>=z0&&z<=z1&&Math.min(x-x0,x1-x,z-z0,z1-z)<5;
    if(edge) {
      g.box(x,Math.min(plate,low),z,x,Math.max(plate,low),z,wall);
      (g.roofSeams??=[]).push([x,z,plate,h]);
    }
    g.box(x,low,z,x,h+(Math.floor(Math.abs(z-cz))%5===0?1:0),z,cover);
  }
}

export function finish(id,g,ctx={},extra={}){
  ctx.inspectGrid?.(g,'root');
  const h=buildCraftAssetHandle(id,g,{lodLevel:ctx.lodLevel});
  Object.assign(h,{craftTier:MASTER,...extra});
  Object.assign(h.object3D,{name:id,craftTier:MASTER});
  h.object3D.userData.craftTier=MASTER;
  return h;
}

// Retain the original contract-budget renderer for constrained callers and regression tests.
// Gallery dimensions are generated from the measured, occupied LOD0 cells, never nominal canvases.
export function upgrade(entry,build,vs,span,overrides={}){
  const [w,h,d]=span.map(n=>+(n*vs).toFixed(5));
  const bounds={min:{x:-w/2,y:0,z:-d/2},max:{x:w/2,y:h,z:d/2}};
  const scalePoint=p=>Object.fromEntries(['x','y','z'].map(k=>[k,
    bounds.min[k]+(p[k]-entry.bounds.min[k])*(bounds.max[k]-bounds.min[k])/(entry.bounds.max[k]-entry.bounds.min[k])]));
  const colliders=entry.colliders?.map(c=>c.bounds?{...c,bounds:{min:scalePoint(c.bounds.min),max:scalePoint(c.bounds.max)}}:c);
  return Object.freeze({...entry,craftTier:MASTER,bounds,colliders,
    ...(entry.furnishingMeta?{furnishingMeta:{...entry.furnishingMeta,colliders,heightM:h}}:{}),
    budget:{...entry.budget,voxelSizeMeters:vs},
    ...(entry.creatureMeta?{creatureMeta:{...entry.creatureMeta,colliders,voxelSizeMeters:vs}}:{}),
    budgetVariant:entry,
    buildVisual(ctx={}){
      if(ctx.contractBudget)return entry.buildVisual(ctx);
      const handle=build(entry.id,ctx);
      if(ctx.scope?.onDispose){
        const dispose=handle.dispose.bind(handle);
        const cancel=ctx.scope.onDispose(dispose);
        handle.dispose=()=>{cancel?.();dispose();};
      }
      return handle;
    },
    ...overrides});
}
