import {grid,paint,strand,lathe,drape,relief,finish} from '../../../../core/VoxelV3SurfaceCraft.js';

export function wisteria(id,ctx){
  const g=grid(104,133,138,.018), oak=paint('timber',0x613829),gold=paint('metal',0xdca155);
  const silk=paint('silk',0xa78bc5),sage=paint('silk',0x589382);
  g.box(8,7,9,95,22,128,oak);
  g.box(7,22,8,96,24,129,gold);
  g.box(9,25,10,94,34,127,sage);
  for(let i=0;i<7;i++)for(let j=0;j<8;j++){
    g.ellipsoid(16+12*i,34,18+j*14,8,3,9,(i+j)%2?0x8dbda1:0x79ac93);
    g.set(16+12*i,37,18+j*14,0x4e8064);
  }
  for(const x of [31,72]){
    g.ellipsoid(x,39,29,20,7,14,paint('silk',0xffebc1));
    for(const i of [-14,14])g.ellipsoid(x+i,39,29,1,6,11,0xe5b779);
    g.box(x-18,9,129,x+18,20,130,paint('timber',0x955633));
    relief(g,x-17,9,130,34,11,0xc1834e);
    strand(g,[[x,17,131],[x-3,15,133],[x-2,12,134],[x+2,12,134],[x+3,15,133],[x,17,131]],gold,1);
  }
  for(let z=91;z<120;z++)for(let x=8;x<96;x++){
    const h=39+Math.round(Math.sin(x*.27))+(z<99?3:0);
    g.box(x,35,z,x,h,z,z%21===10?gold:0xf1d6a7);
  }
  for(const z of [9,128]){
    for(let x=8;x<=95;x++){
      const arch=Math.round(9*Math.sin((x-8)*Math.PI/87));
      g.box(x,105,z-2,x,110+arch,z+2,oak);
      g.box(x,109+arch,z-3,x,111+arch,z+3,gold);
      if(z===9)g.box(x,23,8,x,48+arch,12,oak);
    }
    for(const x of [8,95]){
      lathe(g,x,z,[[0,5],[5,4],[9,5],[24,4],[30,3],[98,3],[105,5],[112,3],[120,1]],oak);
      for(const y of [6,26,99,112])g.ellipsoid(x,y,z,5,2,5,gold);
      for(const s of [-1,1])strand(g,[[x,114,z],[x+s*4,121,z],[x,129,z]],0x409475,2);
      const sign=x===8?1:-1, back=z===9?1:-1;
      drape(g,26,87,(i,j)=>[x+sign*(2+i*(.34+.64*Math.pow((j-55)/55,2))),106-j+2*Math.sin(i*.4),z+back*(4+2*Math.cos(i))],silk);
      const vine=[];
      for(let y=35;y<=115;y++)vine.push([x+4*Math.cos(y*.2),y,z+4*Math.sin(y*.2)]);
      strand(g,vine,0x35592d,1);
    }
    for(let x=9;x<=95;x++){
      const y=105-Math.round(11*Math.abs(Math.sin((x-9)/86*Math.PI*2)));
      g.box(x,y,z-2,x,106,z+2,sage);
      if(x%5===0){
        const depth=5+(x*7)%13;
        strand(g,[[x,y,z],[x-2,y-depth,z+1]],0x34582f,1);
        for(let k=0;k<depth;k+=3) g.ellipsoid(x-2*k/depth,y-k,z+2,2.5-k/depth,3,2,k%2?0xaf71cb:0x78559e);
        g.ellipsoid(x,y,z+3,4,2,2,0x5a9147);
      }
    }
  }
  for(const x of [8,95])g.box(x-2,103,9,x+2,110,128,oak);
  drape(g,87,119,(x,z)=>[8+x,109+9*Math.sin(Math.PI*x/87)-5*Math.sin(Math.PI*z/119),9+z],sage);
  return finish(id,g,ctx);
}
