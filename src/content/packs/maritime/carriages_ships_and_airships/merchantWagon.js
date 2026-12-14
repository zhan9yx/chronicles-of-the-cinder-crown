import {rig} from '../../../../core/VoxelV3RigKernel.js';
import {paint,strand,drape,lathe} from '../../../../core/VoxelV3SurfaceCraft.js';

export function merchantWagon(id,ctx){
  const {bone,complete}=rig(id,.032,'wagon',ctx);
  const oak=paint('timber',0x854727),iron=paint('metal',0x343241),brass=paint('metal',0xd69636);
  bone('root',null,[0,0,0],[68,84,120],[34,0,60],(g,x,y,z)=>{
    for(const dz of [-37,36]){
      g.box(3,13,z+dz-2,65,16,z+dz+2,iron);
      for(const u of [16,49])g.box(u,16,0,u+4,21,119,oak);
    }
    g.box(9,21,2,59,24,117,oak);
    for(const u of [9,57]){
      g.box(u,24,2,u+2,38,96,oak);
      for(let w=3;w<=95;w+=15)g.box(u-1,22,w,u+3,41,w+2,brass);
    }
    const cloth=paint('silk',0xe0c28e);
    drape(g,62,94,(i,j)=>[x+25*Math.cos(i*Math.PI/62),39+38*Math.sin(i*Math.PI/62),2+j],cloth);
    for(let j=2;j<=96;j+=15){
      const arc=[];
      for(let i=0;i<=62;i++)arc.push([x+26*Math.cos(i*Math.PI/62),39+39*Math.sin(i*Math.PI/62),j]);
      strand(g,arc,oak,1);
      for(let i=3;i<62;i+=3)g.set(...arc[i],0xffe4b8);
    }
    for(const s of [-1,1]){
      drape(g,16,38,(i,j)=>[x+s*(i+4+j*.11),65-j+Math.sin(i*.3)*3,3+Math.cos(i)],cloth);
      g.box(x+s*18,25,99,x+s*18+2,34,113,oak);
    }
    g.box(11,34,99,57,36,115,oak);
    g.box(11,37,98,57,44,100,0x633023);
    for(let i=0;i<3;i++){
      const w=12+i*25;
      g.box(12,25,w,32,42,w+20,paint('timber',0xb77c48));
      strand(g,[[12,25,w+21],[32,42,w+21]],oak,1);
      lathe(g,45,w+9,[[25,7],[35,9],[45,7]],oak);
      for(const h of [29,41])g.ellipsoid(45,h,w+9,9,.9,9,iron);
    }
    strand(g,[[56,35,109],[56,55,109],[63,55,109],[63,51,109]],iron,1);
    g.box(60,44,106,66,50,112,0xffb932,'emissive_lantern');
    for(const h of [43,51])g.box(59,h,105,67,h+1,113,brass);
  });
  for(const s of [-1,1])for(const dz of [-37,36]){
    bone('wheel_'+s+'_'+dz,'root',[s*30,15,dz],[9,31,31],[4,15,15],(g,x,y,z)=>{
      for(let i=0;i<12;i++){
        const a=i*Math.PI/6;
        strand(g,[[x,y,z],[x,y+14*Math.sin(a),z+14*Math.cos(a)]],oak,1);
      }
      for(let v=-15;v<=15;v++)for(let w=-15;w<=15;w++){
        const r=Math.hypot(v,w);
        if(r>=12.5&&r<15.5)g.box(2,y+v,z+w,6,y+v,z+w,r>14?iron:oak);
      }
      g.ellipsoid(x,y,z,4,4,4,brass);
    });
  }
  return complete();
}
