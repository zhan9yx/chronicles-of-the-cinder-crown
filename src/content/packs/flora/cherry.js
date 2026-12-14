import {grid,paint,strand,finish} from '../../../core/VoxelV3SurfaceCraft.js';

export function cherry(id,ctx){
  const g=grid(181,157,159,.04),bark=paint('timber',0x492b30);
  for(let i=0;i<11;i++){
    const a=i*2.4, p=(r,y)=>[90+r*Math.cos(a),y,79+r*Math.sin(a)];
    strand(g,[p(38,1),p(20,4),p(7,14),p(3,27)],bark,3);
    for(let j=0;j<9;j++){
      const [x,,z]=p(19+j*4,0);
      g.ellipsoid(x,0,z,2+j%3,.6,1+j%2,j%2?0xf891ad:0xffd8cd);
    }
  }
  strand(g,[[90,6,79],[84,28,80],[93,52,82],[87,70,78]],bark,7);
  for(let i=0;i<10;i++){
    const a=i*2.4,r=61-i*3,y=79+i*5;
    const p=(k,h,t=0)=>[88+k*Math.cos(a)-t*Math.sin(a),h,79+k*Math.sin(a)+t*Math.cos(a)];
    strand(g,[[90,46+i*2,80],p(r*.45,y-27,-6),p(r*.8,y-21,5),p(r,y)],bark,3);
    for(const s of [-1,0,1]){
      const tip=p(r+s*5,y+7*s,s*15);
      strand(g,[p(r*.8,y-21,5),tip],bark,1.5);
      for(let j=0;j<5;j++){
        const x=tip[0]+Math.sin(j*2+i)*9,z=tip[2]+Math.cos(j*2+i)*8;
        g.ellipsoid(x,tip[1]+j*2,z,12,6,10,(u,v,w)=>{
          const k=Math.floor(u/4)+Math.floor(w/5)+Math.floor(v/3);
          return [0xbe5674,0xe77893,0xf794ad,0xffb7bf,0xffd2c9][Math.min(4,Math.max(0,Math.floor((v-tip[1]+5)/5)+k%3-1))];
        });
      }
    }
  }
  return finish(id,g,ctx);
}
