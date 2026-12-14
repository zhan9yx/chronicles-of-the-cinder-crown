import {paint,strand} from './VoxelV3SurfaceCraft.js';
import {rig} from './VoxelV3RigKernel.js';

// Shared four-legged skeleton. Sizes are in bind-pose lattice cells, +Z faces forward.
export function ungulateOrDrake(id,ctx,dragon){
  const {bone,complete}=rig(id,dragon?.032:.016,dragon?'winged_drake':'quadruped',ctx);
  const fur=paint(dragon?'scale':'fur',dragon?0x336688:0xad592b);
  const light=dragon?0x93e4ff:0xffe3ba,dark=dragon?0x173754:0x482421;
  const Y=dragon?44:48,Z=dragon?32:20,R=dragon?18:11;
  bone('root',null,[0,0,0]);
  function body(name,parent,z,rz){
    bone(name,parent,[0,Y,z],[2*R+5,2*R+26,2*rz+3],[R+2,R+3,rz+1],(g,x,y,w)=>{
      g.ellipsoid(x,y,w,R,R+2,rz,(u,v,q)=>v<y-R*.62?light:fur(u,v,q));
      if(dragon){
        for(let j=-rz+6;j<rz-3;j+=8)
          strand(g,[[x,y+11,w+j],[x,y+R+10,w+j-5],[x,y+16,w+j-2]],light,2);
      }else for(const s of [-1,1])for(let j=-12;j<=12;j+=5)for(const k of [1,6]){
        const offset=Math.sqrt(Math.max(0,1-(j/rz)**2-(k/(R+2))**2))*R;
        g.ellipsoid(x+s*(offset-.6),y+k,w+j,1.4,1.4,1.6,light);
      }
    });
  }
  body('pelvis','root',-Z,dragon?25:17);
  body('torso','pelvis',Z-5,dragon?43:27);
  const neckZ=Z+8, headZ=neckZ+(dragon?43:18), headY=Y+(dragon?13:24);
  for(let i=0;i<2;i++){
    const length=dragon?22:10,r=dragon?11:6;
    bone('neck_'+i,i?'neck_0':'torso',[0,Y+i*12,neckZ+i*length],[29,43,49],[14,13,13],(g,x,y,z)=>{
      strand(g,[[x,y,z],[x,y+(dragon?(i?1:12):12),z+length]],fur,r);
      if(dragon)strand(g,[[x,y+8,z],[x,y+24,z-6]],light,2);
    });
  }
  bone('head','neck_1',[0,headY,headZ],[57,62,67],[28,14,29],(g,x,y,z)=>{
    const r=dragon?13:8;
    g.ellipsoid(x,y,z+4,r,r,dragon?17:11,fur);
    g.ellipsoid(x,y-3,z+r+5,r-2,dragon?7:5,r,fur);
    g.ellipsoid(x,y-2,z+2*r+3,r-3,3,3,dark);
    for(const s of [-1,1]){
      g.ellipsoid(x+s*(r-1),y+2,z+8,2,2.5,3,dragon?0x29f7ff:0x231c1b);
      g.set(x+s*r,y+3,z+9,0xffffff);
      if(dragon){
        strand(g,[[x+s*8,y+6,z],[x+s*15,y+15,z-11],[x+s*21,y+21,z-25]],light,3);
        strand(g,[[x+s*10,y+5,z+14],[x+s*15,y+9,z-4]],dark,2);
        for(let i=0;i<4;i++) strand(g,[[x+s*8,y-6,z+14+i*4],[x+s*8,y-12,z+14+i*4]],0xeafaff,1);
      }else{
        strand(g,[[x+s*4,y+5,z],[x+s*12,y+17,z-6],[x+s*16,y+27,z-14],[x+s*14,y+38,z-17]],0xb28a5d,1.6);
        for(let j=0;j<3;j++)strand(g,[[x+s*(9+3*j),y+13+j*6,z-4-j*4],[x+s*(13+4*j),y+22+7*j,z+5-j*4]],0xd1b17f,1);
      }
    }
  });
  bone('jaw','head',[0,headY-(dragon?9:6),headZ+5],[25,13,38],[12,6,4],(g,x,y,z)=>{
    g.ellipsoid(x,y,z+(dragon?12:7),dragon?10:5,4,dragon?15:9,light);
  });
  for(const s of [-1,1]){
    const side=s<0?'L':'R';
    bone('ear_'+side,'head',[s*6,headY+4,headZ],[19,19,17],[9,3,10],(g,x,y,z)=>{
      strand(g,[[x,y,z],[x+6*s,y+10,z-5]],fur,2);
      strand(g,[[x,y,z+2],[x+5*s,y+8,z-2]],light);
    });
    for(const front of [true,false]){
      const key='leg_'+(front?'F':'B')+side,hx=s*(R-2),hz=front?Z:-Z;
      const bend=(front?-1:1)*(dragon?12:5);
      for(const upper of [true,false]){
        bone(key+(upper?'_upper':'_lower'),upper?(front?'torso':'pelvis'):key+'_upper',
          [hx,upper?Y:24,hz+(upper?0:bend)],[25,42,49],[12,31,24],(g,x,y,z)=>{
            const length=upper?Y-24:20,dir=upper?1:-1,r=dragon?(upper?9:5):(upper?5:2);
            strand(g,[[x,y,z],[x,y-length,z+dir*bend]],fur,r);
            if(upper)g.ellipsoid(x,y-4,z,r+2,r+5,r+1,fur);
          });
      }
      bone((dragon?'paw_':'hoof_')+key.slice(4),key+'_lower',[hx,4,hz],[21,11,23],[10,4,6],(g,x,y,z)=>{
        g.ellipsoid(x,y,z+2,dragon?8:3,4,dragon?8:5,dark);
        if(dragon)for(let i=-1;i<=1;i++)strand(g,[[x+i*5,y,z+5],[x+i*5,1,z+14]],light,2);
      });
    }
    if(dragon)for(const outer of [false,true]){
      const key='wing_'+side, span=outer?66:55;
      bone(key+(outer?'_outer':'_inner'),outer?key+'_inner':'torso',[s*(outer?67:12),outer?82:53,outer?22:18],
        [141,53,99],[70,outer?25:8,70],(g,x,y,z)=>{
          for(let i=0;i<=span;i++){
            const h=y+Math.round(outer?-i*.28:29*i/span),u=x+s*i,w=z+Math.round(outer?-i*.33:i*4/span);
            const width=Math.round((outer?59*(1-i/span):38+i*.38)-6*Math.abs(Math.sin(i*.15)));
            g.box(u,h-1,w-Math.max(0,width),u,h,w,paintWeb,'frost_web');
            if(i%18===0)strand(g,[[u,h,w],[u,h,w-Math.max(0,width)]],light,1);
            g.ellipsoid(u,h,w,2,3,3,fur);
          }
        });
    }
  }
  for(let j=0;j<3;j++){
    const len=dragon?30:4,r=dragon?10-3*j:3;
    bone('tail_'+j,j?'tail_'+(j-1):'pelvis',[0,Y-j*(dragon?6:2),-Z-(dragon?16:11)-len*j],
      [27,38,56],[13,18,43],(g,x,y,z)=>{
        strand(g,[[x,y,z],[x,y-(dragon?6:2),z-len]],dragon?fur:light,r);
        if(dragon)strand(g,[[x,y,z-9],[x,y+r+6,z-17]],light,2);
      });
  }
  return complete();
}
const paintWeb=paint('feather',0x73b6d4);
