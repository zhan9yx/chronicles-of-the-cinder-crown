import { rig } from '../VoxelV3RigKernel.js';
import { oralSculpt } from './OralSculpt.js';
import { axialProfile, sculptor, loftSocketPlug } from './AnatomyLoft.js';

const slate=0x344e63,deep=0x23394d,ivory=0xe5e7dc,groove=0x91a4ad;
const sleeve=(x,y,z,v)=>v<-.28?groove:slate;
const contour=axialProfile([
  [-181,44,6,5],[-150,44,8,8],[-107,42,13,14],[-47,39,23,25],[10,39,33,34],
  [66,40,40,38],[107,41,39,34],[155,44,34,24],[194,46,26,15],[211,46,15,10],[218,46,4,4],
]);

// The nearly parallel flanks use short runs. Retain single slices at the rostrum and flukes.
const sections=z=>contour(z>=-145 && z<194?Math.floor(z/4)*4:z);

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
  const distant=ctx.lodLevel>=1;
  const hinge=[0,35,128];
  const mouth=oralSculpt(sections,{hinge,lip:z=>Math.round(42+(z-128)*.047),tip:218,baleen:true,
    skin:distant?(x,y,z,v)=>v<-.3?ivory:slate:skin,gum:0x694354,palate:0x5b3642,tongue:0xb47681});
  const r=rig('exemplar_humpback',.035,'serpentine_aquatic',ctx,{
    limits:{jaw:{rx:[0,.58]},head:{bend:.13}},oral:mouth.meta,
    lodStep:3, motionProfile:{archetype:'aquatic',strideHz:.29,tailLag:.79,sway:.04,curiosity:.018,
      breath:.008,windup:1.04,strike:.42,recovery:1.2},
    availableActions:['swim','dive','surface','bank','attack_breach_slam','attack_tail_sweep','attack_charge',
      'roar','hit_flinch','stagger','sleep','death'],
  });
  const part=sculptor(r);
  const cuts=[114,55,-6,-66,-123,-178];
  for(let i=0;i<5;i++) {
    const from=i===4?-181:cuts[i+1]+1,to=i?cuts[i]:113;
    const plug=i?loftSocketPlug(sections,to,1,.26):null;
    part('spine_'+i,i?'spine_'+(i-1):'root',[0,Math.round(sections(cuts[i])[0]),cuts[i]],
      [-41,0,from],[41,82,plug?.to??to],({loft,rod})=>{
        plug?.draw(loft,sleeve);
        loft(sections,from,to,skin);
        if(i===2) {
          rod([[0,62,-33,4],[0,70,-43,3],[0,74,-50,1]],deep);
          rod([[0,65,-21,2],[0,67,-34,2],[0,63,-55,1]],slate);
        }
      });
  }
  const plug=loftSocketPlug(sections,114,-1,.13);
  part('head','spine_0',[0,42,114],[-41,3,plug.from],[41,82,218],({loft,rod,point})=>{
    plug.draw(loft,sleeve);
    loft(sections,114,218,(x,y,z,...rest)=>{
      if(Math.abs(x)>33 && (z-131)**2+(y-47)**2<16) return null;
      return mouth.upper(x,y,z,...rest);
    });
    mouth.dentition({point},true);
    for(const s of [-1,1]) {
      rod([[s*32,47,131,2.4],[s*35,47,131,2.1]],0x101b23);
      point(s*37,48,131,0xd7dfda);
      if(!distant) for(let z=157;z<=207;z+=10) {
        const [cy,rx,ry]=sections(z);
        rod([[s*rx*.55,cy+ry*.8,z,1.75],[s*rx*.55,cy+ry*.86,z,1.2]],0x879aa0);
      }
    }
    rod([[0,71,116,2],[0,62,164,1.5],[0,55,207,1]],0x496373);
  });
  part('jaw','head',hinge,[-40,3,114],[40,49,218],({loft,rod})=>{
    mouth.condyle({rod});
    loft(sections,128,218,(x,y,z,v,u,depth)=>{
      if(z<=mouth.meta.back && (v<-.43 || Math.abs(u)>.88)) return null;
      return mouth.lower(x,y,z,v,u,depth);
    });
  });
  for(const s of [-1,1]) {
    part(s<0?'fin_L':'fin_R','spine_0',[s*31,32,83],[s<0?-158:26,1,-15],
      [s<0?-26:158,46,104],({point})=>{
        for(let i=0;i<=127;i++) {
          const t=i/127,cy=30-Math.round(15*Math.sin(t*2.7)),axis=81-68*t**1.4;
          const width=3+15*(1-t)**.65,scallop=distant?0:1.8*Math.sin(i*.46);
          for(let z=Math.ceil(axis-width);z<=axis+width*.65+scallop;z++) {
            const h=1+Math.round(3*(1-t));
            for(let y=-h;y<=h;y++) point(s*(27+i),cy+y,z,y<0?0xd4dedb:z>axis+width*.38?ivory:slate);
          }
        }
      });
  }
  part('tail_5','spine_4',[0,44,-176],[-83,28,-243],[83,66,-162],({point})=>{
    for(let x=-81;x<=81;x++) {
      const t=Math.min(1,Math.round(Math.abs(x)/2)*2/81),lead=-167-65*t**1.45;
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
