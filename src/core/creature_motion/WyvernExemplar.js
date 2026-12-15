import { rig } from '../VoxelV3RigKernel.js';
import { oralSculpt } from './OralSculpt.js';
import { axialProfile, sculptor, loftSocketPlug } from './AnatomyLoft.js';

const red=0x9d3328,dark=0x50202a,rust=0xbe4a2b,ivory=0xe1c095,gold=0xd28d4b;
const sections=axialProfile([
  [-154,49,1,1],[-115,44,4,5],[-80,45,7,7],[-52,50,10,11],[-26,54,17,16],
  [0,56,18,18],[24,61,22,24],[40,69,16,18],[59,86,10,12],
  [75,101,10,10],[88,106,13,12],[100,105,12,10],[119,102,8,6],[122,102,4,3],
]);
function scales(x,y,z,v) {
  if(v<-.5) return Math.floor(z/5)%3===0?0xb46a3e:gold;
  if(v>.78) return z<0?0x672830:dark;
  return Math.floor((y+z*.4)/6)%4===0?rust:red;
}

function wing(part,s,side) {
  const names=['shoulder','inner','wrist','tip'];
  const cuts=[16,38,64,88,116];
  const chordAt=(u,along)=>Math.floor(Math.min(12+1.25*(u-16),
    4+(1-(u-16)/100)**.6*(50-10*Math.sin(Math.PI*along))));
  for(let i=0;i<4;i++) {
    const start=cuts[i],end=cuts[i+1];
    const bone='wing_'+side+'_';
    const ridge=u=>73+Math.round(9*Math.sin((u-16)*.038));
    const edge=u=>23+Math.round(7*Math.sin((u-16)*.042)-.22*(u-16));
    part(bone+names[i],i?bone+names[i-1]:'torso',[s*start,ridge(start),edge(start)],
      [s<0?-end:start-1,48,-45],[s<0?1-start:end,90,36],({point,rod})=>{
        // Fill every chord, connect depth changes, then raise the leading spar and finger ribs.
        for(let u=start-1;u<=end;u++) {
          const along=(u-start)/(end-start);
          const chord=chordAt(u,along);
          const top=ridge(u),front=edge(u);
          let previous=top;
          for(let z=0;z<=chord;z++) {
            // Only the shoulder sweeps. Each shared chord lies on its Z hinge,
            // so the two panels meet through the entire fold, even at the trailing edge.
            const camber=Math.max(0,Math.sin(Math.PI*along));
            const y=top-camber*(5*z/chord+3*Math.sin(Math.PI*z/chord));
            const tint=z<3?rust:z>chord-3?dark:z<chord*.38?0x993238:0x712334;
            const next=Math.round(y);
            for(let j=Math.min(previous,next)-1;j<=Math.max(previous,next);j++) point(s*u,j,front-z,tint);
            previous=next;
          }
        }
        rod([[s*start,ridge(start),edge(start),3],[s*end,ridge(end),edge(end),1.6]],red);
        const reach=chordAt(start,0);
        rod([[s*start,ridge(start),edge(start),2],[s*(start+3),ridge(start)-1,edge(start)-reach+4,1]],dark);
        if(i===2) rod([[s*start,ridge(start),edge(start),2.5],[s*(start+4),ridge(start)+7,edge(start)+5,1]],ivory);
      });
  }
}

function limb(part,s,side,front) {
  const name='leg_'+(front?'F':'B')+side,z=front?24:-23;
  const hip=[s*14,front?57:52,z],knee=[s*21,31,z+(front?-9:9)],ankle=[s*20,8,z+(front?0:-7)];
  const from=s<0?-32:4,to=s<0?-4:32;
  part(name+'_upper',front?'torso':'pelvis',hip,[from,20,z-20],[to,68,z+20],({rod})=>{
    rod([[...hip,front?8:10],[...knee,6]],red);
    rod([[s*20,47,z,5],[...knee,4]],rust);
  });
  part(name+'_lower',name+'_upper',knee,[from,2,z-18],[to,38,z+18],({rod})=>{
    rod([[...knee,5],[...ankle,4]],dark);
    rod([[...knee,3],[s*23,22,z,3]],red);
  });
  part('paw_'+(front?'F':'B')+side,name+'_lower',ankle,[from,0,z-16],[to,14,z+24],({rod})=>{
    rod([[...ankle,4],[s*20,5,ankle[2]+6,5]],dark);
    for(const dx of [-4,0,4]) rod([[s*20+dx,5,ankle[2]+6,2.5],[s*20+dx*1.35,1,ankle[2]+14-Math.abs(dx),1.5]],ivory);
  });
}

export function buildFourFoldWyvernExemplar(ctx={}) {
  const hinge=[0,99,85];
  const mouth=oralSculpt(sections,{hinge,lip:()=>100,tip:122,baleen:false,
    skin:scales,gum:0x682331,palate:0x813442,tongue:0xda6570});
  const r=rig('exemplar_fourfold_wyvern',.025,'winged_drake',ctx,{
    oral:mouth.meta,lodStep:3, motionProfile:{archetype:'avian_winged',strideHz:1.17,wingLag:.67,glideRatio:.47,curiosity:.08,
      tailLag:.74,windup:.64,strike:.22,recovery:.68},
    availableActions:['prowl','backstep','takeoff','fly_flap','fly_glide','land','attack_bite',
      'attack_claw_l','attack_claw_r','attack_tail_sweep','attack_charge','attack_pounce',
      'attack_wing_gust','attack_breath','attack_stomp','hit_flinch','stagger','roar','sleep','death'],
  });
  const part=sculptor(r);
  const chain=[
    ['pelvis','root',-42,-1,-20],['torso','pelvis',0,39,0],
    ['neck_0','torso',40,58,40],['neck_1','neck_0',59,77,59],
    ['tail_0','pelvis',-70,-43,-43],['tail_1','tail_0',-97,-71,-71],
    ['tail_2','tail_1',-124,-98,-98],['tail_3','tail_2',-154,-125,-125],
  ];
  for(const [name,parent,from,to,pivot] of chain) {
    const tail=name.startsWith('tail');
    const plug=parent==='root'?null:loftSocketPlug(sections,pivot,tail?1:-1,tail?.42:name==='torso'?.24:.36);
    part(name,parent,[0,Math.round(sections(pivot)[0]),pivot],
      [-24,24,Math.min(from-7,plug?.from??from)],[24,129,Math.max(to,plug?.to??to)],({loft,rod})=>{
      plug?.draw(loft,(x,y,z,v)=>v<-.5?0xb46a3e:dark);
      if(tail) {
        const [cy,w,h]=sections(pivot),radius=Math.min(w,h)-.5;
        rod([[0,cy,pivot,radius],[0,cy,pivot+1,radius-.25]],dark);
      }
      loft(sections,from,to,scales);
      for(let z=from+6;z<to;z+=10) {
        const [cy,,ry]=sections(z),y=cy+ry-1;
        rod([[0,y-1,z,2.6],[0,y+Math.min(11,ry*.75),z-7,1]],rust);
      }
    });
  }
  part('head','neck_1',[0,103,78],[-22,88,54],[22,137,122],({loft,rod,point})=>{
    loftSocketPlug(sections,78,-1,.45).draw(loft,dark);
    rod([[0,103,78,10],[0,102,77,9]],dark);
    loft(sections,78,122,mouth.upper);
    mouth.dentition({point},true);
    for(const s of [-1,1]) {
      rod([[s*8,112,92,4],[s*14,125,78,2.6],[s*18,135,60,1]],ivory);
      rod([[s*9,108,102,3],[s*14,110,87,3],[s*19,112,72,1]],dark);
      rod([[s*11,106,102,2],[s*13,107,96,1.5]],0xf4c953);
      rod([[s*5,105,115,2.5],[s*6,110,117,1]],dark);
    }
  });
  part('jaw','head',hinge,[-15,87,79],[15,105,122],({loft,rod,point})=>{
    mouth.condyle({rod});
    const mandible=z=>{
      const [cy,w,h]=sections(z);
      return [cy-2,w,h+2];
    };
    loft(mandible,88,122,mouth.lower);
    mouth.dentition({point},false);
  });
  for(const s of [-1,1]) {
    const side=s<0?'L':'R';
    part('ear_'+side,'head',[s*11,109,88],[s<0?-24:6,100,69],[s<0?-6:24,121,96],({rod})=>{
      rod([[s*10,109,88,3],[s*18,114,81,2.8],[s*21,115,73,1]],0x62242a);
      rod([[s*12,110,90,2],[s*18,115,81,1.5]],0xcf7751);
    });
    wing(part,s,side);
    limb(part,s,side,true);
    limb(part,s,side,false);
  }
  return r.complete();
}
