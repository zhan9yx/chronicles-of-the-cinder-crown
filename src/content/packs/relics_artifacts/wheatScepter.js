import {grid,paint,lathe,strand,relief,finish} from '../../../core/VoxelV3SurfaceCraft.js';

export function wheatScepter(id,ctx){
  const g=grid(48,163,42,.006),gold=paint('metal',0xe5a437), ivory=paint('endgrain',0xffe7bc);
  const wood=paint('timber',0x4b2732);
  for(let h=0;h<3;h++)g.box(2*h,3*h,2*h,47-2*h,3*h+2,41-2*h,h===1?gold:wood);
  g.box(5,9,5,42,10,36,paint('silk',0x781834));
  for(const x of [2,42])for(const z of [2,36])g.box(x,2,z,x+3,10,z+3,gold);
  g.box(13,2,39,34,8,41,gold);
  for(let j=16;j<=31;j+=3)strand(g,[[j,4,41],[j+1,6,41],[j+2,4,41]],0x744121);
  relief(g,12,1,40,23,7,0xf8d276);
  lathe(g,24,20,[[11,11],[14,11],[16,7],[19,6],[22,4],[89,3],[98,6],[100,9],[105,6]],ivory);
  for(const y of [12,17,22,39,42,78,81,94,100,104]){
    const r=y<20?10:y>90?8:5;
    lathe(g,24,20,[[y,r],[y+1,r+1],[y+2,r]],gold,'chased_gold');
  }
  for(let i=0;i<6;i++){
    const a=i*Math.PI/3;
    const p=(r,y)=>[24+Math.cos(a)*r,y,20+Math.sin(a)*r];
    strand(g,[p(4,22),p(3,92)],gold,1);
    strand(g,[p(4,98),p(11,106),p(15,118),p(11,124),p(6,121)],gold,1);
    for(let j=0;j<6;j++){
      const y=116+j*6+(i%2)*3,r=8-j*.8;
      strand(g,[p(1,y),p(r,y+5),p(r+2,y+10)],j%2?gold:0xffdb67,1);
      g.ellipsoid(...p(r*.76,y+5),2.5,4,2.5,i%2?0xf6c150:gold);
    }
  }
  lathe(g,24,20,[[102,2],[112,3],[152,1],[161,.5]],gold);
  lathe(g,24,20,[[104,3],[111,8],[115,8],[123,2]],paint('metal',0xb21539));
  strand(g,[[22,110,27],[23,114,28],[24,116,27]],0xff9496);
  return finish(id,g,ctx);
}
