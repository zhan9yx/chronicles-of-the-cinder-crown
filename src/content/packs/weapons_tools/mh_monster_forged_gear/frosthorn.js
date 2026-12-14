import {grid,paint,lathe,strand,finish} from '../../../../core/VoxelV3SurfaceCraft.js';

export function frosthorn(id,ctx){
  const g=grid(70,213,22,.008),steel=paint('metal',0x7eabc6),iron=paint('metal',0x324455);
  lathe(g,34,10,[[0,2],[5,7],[11,4],[13,3],[47,3],[51,7]],iron);
  for(let y=14;y<46;y++)for(let i=0;i<28;i++){
    const a=i*Math.PI/14;
    g.set(34+3.5*Math.cos(a),y,10+3.5*Math.sin(a),(y+Math.round(a*.8))%5?0x754238:0xc48a5b);
  }
  for(let y=50;y<=210;y++){
    const w=Math.ceil(y>170?(211-y)*.31:16-(y-50)*.035);
    for(let j=-w;j<=w;j++){
      const t=Math.abs(j),edge=w-t,h=Math.min(5,edge+1,t<=2?3:6);
      g.box(34+j,y,10-h,34+j,y,10+h,edge<2?0xe0ffff:t<3?iron:steel);
    }
  }
  for(const s of [-1,1]){
    for(let i=0;i<29;i++){
      const x=34+s*i,y=52+Math.round((s>0?1:-.65)*i*i/32),r=7-i*.21;
      g.ellipsoid(x,y,10,r,r,r,i<10?iron:i<18?steel:0xdffafa);
    }
    for(let j=0;j<3;j++){
      const y=65+15*j;
      strand(g,[[34,y,14],[34+s*4,y+6,16],[34,y+12,14]],0x50deff,0,'emissive_ice');
    }
  }
  lathe(g,34,15,[[47,1],[55,6],[65,1]],0x30cfed,'emissive_ice');
  return finish(id,g,ctx);
}
