import { rig } from '../VoxelV3RigKernel.js';
import { axialProfile, sculptor } from './AnatomyLoft.js';

const slate=0x344e63,deep=0x23394d,ivory=0xe5e7dc,groove=0x91a4ad;
const sections=axialProfile([
  [-181,44,6,5],[-150,44,8,8],[-107,42,13,14],[-47,39,23,25],[10,39,33,34],
  [66,40,40,38],[107,41,39,34],[155,44,34,24],[194,46,26,15],[211,46,15,10],[218,46,4,4],
]);

function skin(x,y,z,v,u,fromBelly) {
  if(v<-.27+.09*Math.sin(.047*z)) {
    // Fan out from the chin along the underside. Avoid transverse rings across the spine.
    if(z>42 && Math.abs(u)<.94 && Math.floor(Math.abs(u)*10)%3===1)
      return fromBelly<1?null:groove;
    return v<-.7?ivory:z<0?0xa6babf:0xc1ced0;
  }
  if(v>.72) return z>128?0x2b445a:deep;
  return v>.27?slate:z<-62?0x476373:0x516a79;
}

/** +Z faces forward. 458 cells along the body including the trailing flukes, 35 mm per cell. */
export function buildColossalHumpbackWhaleExemplar(ctx={}) {
  const r=rig('exemplar_humpback',.035,'serpentine_aquatic',ctx,{
    lodStep:3, motionProfile:{archetype:'aquatic',strideHz:.29,tailLag:.79,sway:.04,curiosity:.018,
      breath:.008,windup:1.04,strike:.42,recovery:1.2},
    availableActions:['swim','dive','surface','bank','attack_breach_slam','attack_tail_sweep','attack_charge',
      'roar','hit_flinch','stagger','sleep','death'],
  });
  const part=sculptor(r);
  const cuts=[114,55,-6,-66,-123,-178];
  for(let i=0;i<5;i++) {
    const from=cuts[i+1]-3,to=cuts[i]+2;
    part('spine_'+i,i?'spine_'+(i-1):'root',[0,Math.round(sections(cuts[i])[0]),cuts[i]],
      [-41,0,from],[41,82,to],({loft,rod})=>{
        loft(sections,from,to,skin);
        if(i===2) {
          rod([[0,62,-33,4],[0,70,-43,3],[0,74,-50,1]],deep);
          rod([[0,65,-21,2],[0,67,-34,2],[0,63,-55,1]],slate);
        }
      });
  }
  part('head','spine_0',[0,42,114],[-41,3,111],[41,82,218],({loft,rod,point})=>{
    loft(sections,111,218,(x,y,z,v,u)=>{
      if(y<41+(z-111)*.047) return null;
      if(Math.abs(x)>33 && (z-131)**2+(y-47)**2<16) return null;
      return skin(x,y,z,v,u);
    });
    for(const s of [-1,1]) {
      rod([[s*32,47,131,2.4],[s*35,47,131,2.1]],0x101b23);
      point(s*37,48,131,0xd7dfda);
      for(let z=157;z<=207;z+=10) {
        const [cy,rx,ry]=sections(z);
        rod([[s*rx*.55,cy+ry*.8,z,1.75],[s*rx*.55,cy+ry*.86,z,1.2]],0x879aa0);
      }
    }
    rod([[0,71,116,2],[0,62,164,1.5],[0,55,207,1]],0x496373);
  });
  part('jaw','head',[0,41,114],[-40,3,111],[40,48,218],({loft})=>{
    loft(sections,111,218,(x,y,z,v,u,depth)=>{
      const lip=41+(z-111)*.047;
      if(y>=lip) return null;
      return y>=lip-1?deep:skin(x,y,z,v,u,depth);
    });
  });
  for(const s of [-1,1]) {
    part(s<0?'fin_L':'fin_R','spine_0',[s*31,32,83],[s<0?-158:26,1,-15],
      [s<0?-26:158,46,104],({point})=>{
        for(let i=0;i<=127;i++) {
          const t=i/127,cy=30-Math.round(15*Math.sin(t*2.7)),axis=81-68*t**1.4;
          const width=3+15*(1-t)**.65,scallop=1.8*Math.sin(i*.46);
          for(let z=Math.ceil(axis-width);z<=axis+width*.65+scallop;z++) {
            const h=1+Math.round(3*(1-t));
            for(let y=-h;y<=h;y++) point(s*(27+i),cy+y,z,y<0?0xd4dedb:z>axis+width*.38?ivory:slate);
          }
        }
      });
  }
  part('tail_5','spine_4',[0,44,-176],[-83,28,-243],[83,66,-162],({point})=>{
    for(let x=-81;x<=81;x++) {
      const t=Math.abs(x)/81,lead=-167-65*t**1.45;
      const chord=6+33*(1-t)**.6-14*Math.max(0,1-t*8);
      for(let j=0;j<=chord;j++) {
        const thick=1+Math.round(3*(1-t)*Math.sin(Math.PI*j/chord));
        for(let y=-thick;y<=thick;y++) point(x,44+y+Math.round(6*t*t),lead-j,
          j>chord-2?ivory:y<0?0x758e99:deep);
      }
    }
  });
  return r.complete();
}
