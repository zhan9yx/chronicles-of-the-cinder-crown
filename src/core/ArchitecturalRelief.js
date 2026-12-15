// Reusable masonry in a wall's local grid. U runs parallel to the wall,
// V is absolute height and positive D points outdoors. Nothing is stamped at runtime.
export function wallFrame(grid, face, plane) {
  if (!['front','rear','left','right'].includes(face) || !Number.isInteger(plane))
    throw RangeError('Invalid wall frame');
  const side = face==='left' || face==='right';
  const sign = face==='left' || face==='rear' ? -1 : 1;
  const point = (u,v,d) => side ? [plane+sign*d,v,u] : [u,v,plane+sign*d];
  return (u0,v0,d0,u1,v1,d1,color,key) => {
    const a=point(u0,v0,d0), b=point(u1,v1,d1);
    const dims=[grid.dimX,grid.dimY,grid.dimZ];
    for (const p of [a,b]) if (p.some((v,i)=>!Number.isInteger(v) || v<0 || v>=dims[i]))
      throw RangeError('Relief outside grid '+face+' '+p);
    grid.box(...a,...b,color,key);
  };
}

// Open underneath. Each radial course bears on the impost below, with a deeper key at the crown.
export function archRing(stamp,{center,spring,radius,thickness,depth,stone,joint,key}) {
  if (![center,spring,radius,thickness,depth].every(Number.isInteger) ||
      radius<5 || thickness<2 || depth<2) throw RangeError('Invalid arch dimensions');
  const outer = radius+thickness;
  for (let x=-outer;x<=outer;x++) {
    const bottom = Math.ceil(Math.sqrt(Math.max(0,radius**2-x*x)));
    const top = Math.round(Math.sqrt(outer**2-x*x));
    stamp(center+x,spring+bottom,1-depth,center+x,spring+top,1,stone);
    for (let y=bottom;y<=top;y++) {
      const angle = Math.atan2(x,y);
      const crown = Math.abs(angle)<.10;
      const mortar = Math.abs(Math.cos(angle*9))<.18;
      const offset = crown ? 4 : mortar ? 1 : 2;
      stamp(center+x,spring+y,1,center+x,spring+y,offset,crown?key:mortar?joint:stone);
    }
  }
}

export function steppedPier(stamp,{center,base,spring,half,stone,trim}) {
  if (![center,base,spring,half].every(Number.isInteger) || half<2 || spring-base<14)
    throw RangeError('Invalid pier dimensions');
  const course=(lo,hi,w,d,color)=>stamp(center-w,base+lo,-half,center+w,base+hi,d,color);
  const height=spring-base;
  course(0,2,half+2,half+2,trim);
  course(3,4,half+1,half+1,stone);
  course(5,height-5,half,half,stone);
  course(height-4,height-4,half+1,half+1,trim);
  course(height-3,height-2,half,half,stone);
  course(height-1,height,half+2,half+2,trim);
}
