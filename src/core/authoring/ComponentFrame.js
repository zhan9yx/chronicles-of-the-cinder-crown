// Fixed subassemblies share a grid and material buckets. Payloads and moving parts
// stay separate. Local axes are right-handed, positive yaw turns +Z toward +X.
const vector=(p,check)=>Array.isArray(p) && p.length===3 && Array.from(p).every(check);
const rotations=[[1,0],[0,1],[-1,0],[0,-1]];

export function componentFrame(grid,{origin,size,turns=0}) {
  if (!vector(origin,Number.isInteger) || !vector(size,n=>Number.isInteger(n)&&n>0) ||
      !Number.isInteger(turns) || turns<0 || turns>3) throw Error('Invalid component frame');
  const [x,y,z]=origin, [w,h,d]=size, [c,s]=rotations[turns];
  const point=(u,v,t)=>[x+c*u+s*t,y+v,z-s*u+c*t];
  if (!grid.inBounds(x,y,z) || !grid.inBounds(...point(w-1,h-1,d-1)))
    throw RangeError('Component outside grid');
  function cell(u,v,t) {
    if (![u,v,t].every(Number.isInteger) || u<0 || u>=w || v<0 || v>=h || t<0 || t>=d)
      throw RangeError('Outside component');
    return point(u,v,t);
  }
  function box(u,v,t,a,b,k,color,material) {
    const paint=typeof color==='function' ?
      (i,j,l)=>color(c*(i-x)-s*(l-z),j-y,s*(i-x)+c*(l-z)) : color;
    grid.box(...cell(u,v,t),...cell(a,b,k),paint,material);
  }
  function anchor(u,v,t) {
    if (![u,v,t].every(Number.isFinite)) throw Error('Invalid anchor');
    // Integer coordinates address cell centres. Half steps locate contact faces.
    return {center:point(u,v,t).map(n=>n+.5),yaw:turns*Math.PI/2};
  }
  return Object.freeze({box,cell,anchor});
}

// Finalize once after all stamps. This is the same occupied-cell pivot as
// VoxelCraftGrid.meshWithBakedAO, independent of unused padding on any side.
export function resolveAnchors(grid,points) {
  const {dimX:w,dimY:h,dimZ:d,voxelSizeMeters:vs}=grid;
  let left=w,right=-1,bottom=h,back=d,front=-1;
  for (let i=0;i<grid.cells.length;i++) {
    if (!grid.cells[i]) continue;
    const x=i%w,z=Math.floor(i/w)%d,y=Math.floor(i/(w*d));
    left=Math.min(left,x);
    right=Math.max(right,x);
    back=Math.min(back,z);
    front=Math.max(front,z);
    bottom=Math.min(bottom,y);
  }
  if (right<0) throw Error('Cannot anchor an empty assembly');
  const pivot=[(left+right+1)/2,bottom,(back+front+1)/2];
  return points.map(({center,yaw})=>{
    if (!vector(center,Number.isFinite) || !Number.isFinite(yaw)) throw Error('Invalid anchor');
    return {at:center.map((n,i)=>(n-pivot[i])*vs),rotation:[0,Math.sin(yaw/2),0,Math.cos(yaw/2)]};
  });
}
