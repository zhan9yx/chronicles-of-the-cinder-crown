#!/usr/bin/env node
import {readFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {resolve} from 'node:path';
import {parseArgs} from 'node:util';
import {standard} from '../../src/core/VoxelV3Standards.js';
import {profiles} from '../../src/core/VoxelV3RigKernel.js';
import {MASTER} from '../../src/core/VoxelV3SurfaceCraft.js';

export const exemplars=[
  "c1_flora_spring_blossom_cherry_tree",
  "c1_rural_shanty_thatch_lean_to_hovel",
  "c1_rural_emeraldbough_apiary_curved_lodge",
  "c1_lab_monster_chef_ironpot_safehouse",
  "c2_dish_feast_greyharbor_seafood_paella_pan",
  "c2_relic_ss_golden_kingdom_sunken_scepter",
  "c4_eb_furn_moss_canopy_cradle_daybed",
  "c6_mhg_wep_frosthorn_greatsword",
  "c7_apex_frostwing_icedrake",
  "c10_amb_forest_sika_deer",
  "c11_veh_arched_merchant_wagon"
];
const axes=['x','y','z'];
const dir=new URL('../../src/content/packs/',import.meta.url);
const manifest=JSON.parse(readFileSync(new URL('manifest.json',dir))).packs;

function surface(g,colors,allowPetals,fail){
  const {cells,dimX:X,dimZ:Z}=g,S=X*Z;
  const visited=new Uint8Array(cells.length),queue=new Uint32Array(cells.length);
  let components=0,visible=0,similar=0;
  for(let i=0;i<cells.length;i++){
    if(!cells[i])continue;
    const x=i%X,z=Math.floor(i/X)%Z;
    if(!x||x===X-1||!z||z===Z-1||!cells[i-1]||!cells[i+1]||!cells[i-X]||!cells[i+X]||!cells[i-S]||!cells[i+S]){
      const color=cells[i]&0xffffff;
      colors.set(color,(colors.get(color)||0)+1);
      visible++;
      if(cells[i]===cells[i-1]||cells[i]===cells[i-X]||cells[i]===cells[i-S])similar++;
    }
    if(visited[i])continue;
    let head=0,end=0;
    visited[i]=1;queue[end++]=i;
    const push=j=>{if(cells[j]&&!visited[j]){visited[j]=1;queue[end++]=j;}};
    while(head<end){
      const j=queue[head++],u=j%X,v=Math.floor(j/X)%Z;
      if(u)push(j-1);
      if(u<X-1)push(j+1);
      if(v)push(j-X);
      if(v<Z-1)push(j+X);
      push(j-S);push(j+S);
    }
    if(!allowPetals||i>=S||end>180)components++;
  }
  if(components!==1)fail('DISCONNECTED('+components+')');
  return [visible,similar];
}

function house(h,g,fail,e){
  const m=h.interiorMeta;
  if(!g||!m?.plan||!m.stairwell||!(m.floors?.length>=2)||!(m.rooms?.length>=2)||!m.furnitureZones?.length||
    !m.storyHeightsMeters?.every(v=>v>=2.6)||m.storyHeightsMeters.length<2||m.floors[0]!==0||m.floors[1]<2.6){
    fail('INTERIOR_META');return;
  }
  const {a,b,c,d,grade,mid,plate}=m.plan,v=g.voxelSizeMeters;
  const hall=/hall|inn_|shop|大厅|旅店|酒馆|商铺/.test(e.id+' '+e.name);
  if((b-a-9)*v<(hall?10:7.5)||(d-c-9)*v<(hall?8:6))fail('FOOTPRINT');
  const floor=grade+Math.round(m.floors[1]/v)-1;
  let ground=0,upper=0,total=0;
  for(let x=a+5;x<=b-5;x++)for(let z=c+5;z<=d-5;z++){
    total++;
    ground+=g.isSolid(x,grade-1,z);
    upper+=g.isSolid(x,floor,z);
  }
  if(!total||Math.min(ground,upper)<total*.76||(floor-grade-5)*v<2.6||(plate-floor-1)*v<2.6)fail('FLOOR_SLAB_OR_HEIGHT');
  if(!g.roofSeams?.length)fail('MISSING_ROOF_SEAMS');
  for(const [x,z,start,end] of g.roofSeams||[]){
    for(let y=start;y<=end;y++)if(!g.get(x,y,z))fail('EAVE_GAP');
  }
  const door=m.doorClearanceMeters;
  const worldBase=h.bounds.min.y+grade*v;
  if(!door||!(door.width>=1.25&&door.height>=2.25&&m.doorBaseY<=.6&&Math.abs(m.doorBaseY-worldBase)<.01))fail('DOOR_SCALE');
  const half=Math.max(10,Math.floor((door?.width||0)/v/2));
  for(let x=mid-half;x<=mid+half;x++)for(let z=d-6;z<=d+3;z++){
    if(!g.get(x,grade-1,z))fail('MISSING_THRESHOLD');
    for(let y=0;y<Math.ceil((door?.height||2.25)/v);y++)if(g.get(x,y+grade,z))fail('BLOCKED_DOOR');
  }
  const s=m.stairwell;
  if(!(s.treads>=12&&s.width*v>=.9&&s.rise*v<=.21&&s.run*v>=.24&&s.treads*s.rise===floor-grade+1))fail('STAIR_SPEC');
  for(let i=0;i<s.treads;i++)for(let j=2;j<s.width-2;j++){
    const y=grade-1+(i+1)*s.rise,x=s.x+j,z=s.z-i*s.run-2;
    if(!g.get(x,y,z))fail('MISSING_TREAD');
    for(let k=1;k<=Math.ceil(2/v);k++)if(g.get(x,y+k,z))fail('BLOCKED_STAIRWELL');
  }
  // Every perimeter sample must bridge the actual wall, plate and roof, even if a chimney joins them elsewhere.
  for(let x=a;x<=b;x++)for(let z=c;z<=d;z++){
    if(x===a||x===b||z===c||z===d){
      for(let y=plate-2;y<=plate+1;y++)if(!g.get(x,y,z))fail('EAVE_GAP');
    }
    if(!g.get(x,plate,z)){
      let found=false;
      for(let y=plate+1;y<g.dimY;y++)if(g.get(x,y,z)){found=true;break;}
      if(!found)fail('MISSING_ROOF');
    }
  }
}

function motion(h,grids,fail){
  const {joints,archetype}=h,profile=profiles[archetype];
  if(!profile||!joints||h.rigSchema!=='voxel_v3_articulated'||typeof h.animate!=='function'){fail('RIG_SCHEMA');return;}
  const nodes=Object.values(joints),visited=new Set();
  function descend(n){
    if(!n||visited.has(n)){fail('RIG_TREE');return;}
    visited.add(n);
    if(!n.pivotLocal||!axes.every(k=>Number.isFinite(n.pivotLocal[k])))fail('PIVOT');
    if(n.name!=='root'&&(!n.buffers?.some(b=>b.positions.length>0)||!grids.has(n.name)))fail('BONE_MESH');
    const part=grids.get(n.name),parent=grids.get(n.parentId);
    if(part&&parent){
      let touches=false;
      const {g,origin:o}=part,{g:pg,origin:po}=parent;
      for(let i=0;!touches&&i<g.cells.length;i++)if(g.cells[i]){
        const x=i%g.dimX+o[0]-po[0],y=Math.floor(i/g._strideY)+o[1]-po[1],z=Math.floor(i/g.dimX)%g.dimZ+o[2]-po[2];
        touches=pg.get(x,y,z)||pg.get(x-1,y,z)||pg.get(x+1,y,z)||pg.get(x,y-1,z)||pg.get(x,y+1,z)||pg.get(x,y,z-1)||pg.get(x,y,z+1);
      }
      if(!touches)fail('DETACHED_'+n.name);
    }
    for(const ch of n.children){if(ch.parentId!==n.name)fail('PARENT');descend(ch);}
  }
  descend(h.object3D);
  if(nodes.length<profile.bones||nodes.some(n=>!visited.has(n))||visited.size!==nodes.length)fail('BONE_COUNT');
  if(['quadruped','winged_drake'].includes(archetype)){
    const required=['pelvis','torso','head','jaw','neck_0','tail_0','tail_1','tail_2','ear_L','ear_R'];
    for(const leg of ['FL','FR','BL','BR'])required.push('leg_'+leg+'_upper','leg_'+leg+'_lower');
    if(archetype==='winged_drake')required.push('wing_L_inner','wing_L_outer','wing_R_inner','wing_R_outer');
    if(required.some(k=>!joints[k]))fail('ANATOMY');
  }
  for(const clip of ['idle','walk','run','attack',profile.special]){
    const snapshot=(t,state=clip)=>{
      h.animate(t,state);
      return nodes.filter(n=>n.name!=='root').map(n=>[...axes.map(k=>n.rotation[k]),...axes.map(k=>n.position[k])]);
    };
    const a=snapshot(.13),b=snapshot(.74);
    if(clip!=='idle'&&archetype!=='wagon'){
      const idle=snapshot(.74,'idle');
      if(!b.some((row,i)=>row.some((x,j)=>Math.abs(x-idle[i][j])>1e-5)))fail('IDLE_ONLY_'+clip);
    }
    if([...a,...b].flat().some(v=>!Number.isFinite(v)))fail('NONFINITE_'+clip);
    if(!a.some((row,i)=>row.some((v,j)=>Math.abs(v-b[i][j])>1e-5)))fail('STATIC_'+clip);
    if(archetype==='wagon'&&nodes.filter(n=>n.name.startsWith('wheel')&&Math.abs(n.rotation.x)>0).length!==4)fail('WHEELS');
  }
}

export function inspect(e,{strict=true,build=e.buildVisual}={}){
  const rule=standard(e),issues=new Set(),fail=x=>issues.add(x);
  const result={id:e.id,category:rule.category,issues:[]};
  let h,lod;
  try{
    const grids=new Map();
    h=build.call(e,{lodLevel:0,inspectGrid:(g,name,origin)=>grids.set(name,{g,origin})});
    if(strict&&(e.craftTier!==MASTER||h.craftTier!==MASTER))fail('TIER');
    const v=h.stats?.voxelSizeMeters??e.budget?.voxelSizeMeters;
    if(!(v>0&&v<=rule.ceiling)||e.budget?.voxelSizeMeters>rule.ceiling)fail('COARSE');
    const lo=[Infinity,Infinity,Infinity],hi=[-Infinity,-Infinity,-Infinity];
    let vertices=0,draws=0,visible=0,similar=0;
    const colors=new Map(),renderColors=new Set();
    let drapes=0;
    function walk(n,offset){
      const at=axes.map((k,j)=>offset[j]+(n.position?.[k]??0));
      for(const buf of n.buffers||[]){
        const p=buf.positions;
        if(!p?.length||p.length!==buf.colors?.length||!buf.indices?.length){fail('MESH');continue;}
        vertices+=p.length/3;draws++;
        for(let i=0;i<p.length;i+=12){
          const rgb=buf.colors;
          renderColors.add((Math.round(rgb[i]*255)<<16)|(Math.round(rgb[i+1]*255)<<8)|Math.round(rgb[i+2]*255));
          let large=0;
          for(let j=0;j<3;j++){
            const a=p[i+j]+at[j],b=p[i+6+j]+at[j];
            if(!Number.isFinite(a+b))fail('NONFINITE_MESH');
            lo[j]=Math.min(lo[j],a,b);hi[j]=Math.max(hi[j],a,b);
            if(Math.abs(b-a)>1.5)large++;
          }
          if(large>=2&&rule.index===0)fail('FLAT_PATCH');
        }
      }
      for(const child of n.children||[])if(child.isBone||child.buffers)walk(child,at);
    }
    walk(h.object3D,[0,0,0]);
    const size=axes.map((k,i)=>+((vertices?hi[i]-lo[i]:h.bounds.max[k]-h.bounds.min[k])).toFixed(4));
    const span=size.map(x=>Math.round(x/v));
    if(span.some((x,j)=>!Number.isFinite(x)||x<rule.minGrid[j]))fail('TINY_GRID');
    if(!grids.size)fail('NO_OCCUPANCY_EVIDENCE');
    for(const {g} of grids.values()){
      if(g.voxelSizeMeters!==v)fail('GRID_PITCH');
      for(const sheet of g.drapes||[]){
        drapes++;
        if(sheet.some(i=>!g.cells[i]))fail('DRAPE_GAP');
      }
      const [a,b]=surface(g,colors,rule.index===4,fail);
      visible+=a;similar+=b;
    }
    const tones=[...colors.values()].filter(n=>n>=Math.max(3,visible*.0003)).length;
    if(/canopy.*bed/.test(e.id)&&drapes<4)fail('MISSING_DRAPES');
    if(renderColors.size<rule.colors||tones<rule.colors||Math.max(...colors.values())>visible*.82||similar<visible*.2)fail('SURFACE');
    if(!vertices||vertices>rule.maxVertices||draws>rule.maxDrawCalls||!h.stats?.hasBakedAO)fail('RENDER_BUDGET_OR_AO');
    if(e.craftTier===MASTER){
      if(h.stats.vertexCount!==vertices||h.stats.drawCalls!==draws)fail('RENDER_COUNTS');
      for(const [i,k] of axes.entries())if(Math.abs(e.bounds.min[k]-lo[i])>.001||Math.abs(e.bounds.max[k]-hi[i])>.001)fail('DECLARED_BOUNDS');
      lod=build.call(e,{lodLevel:1});
      if(!(lod.stats?.vertexCount>0&&lod.stats.vertexCount<vertices))fail('LOD1');
    }
    const [w,y,d]=size;
    if(rule.index===0)house(h,grids.get('root')?.g,fail,e);
    if(rule.index===3||/wagon|carriage/.test(e.id))motion(h,grids,fail);
    if(rule.index===1&&(Math.max(w,y,d)>1.2||Math.max(w,d)<.06||e.category==='dish_tableware'&&Math.max(w,y,d)>.9))fail('PROP_SCALE');
    if(rule.index===2&&(Math.max(w,y,d)>4||Math.max(w,y,d)<.35||/bed/.test(e.id)&&d<1.8))fail('FURNITURE_SCALE');
    if(rule.index===3&&(y<.08||Math.max(...size)>25))fail('CREATURE_SCALE');
    if(rule.index===4&&/tree|乔木/.test(e.id+e.name)&&(y<2.5||Math.min(w,d)<.6*y))fail('POLE_TREE');
    if(rule.index===5&&(Math.max(...size)<.15||Math.max(...size)>2.8))fail('EQUIPMENT_SCALE');
    if(rule.index===6&&(Math.max(...size)<1.5||/wagon|carriage/.test(e.id)&&(w<1.5||y<1.5||d<2.5)))fail('VEHICLE_SCALE');
    Object.assign(result,{v,size,span,tones,vertices,draws,lod1:lod?.stats?.vertexCount,bones:Object.keys(h.joints||{}).length});
  }catch(error){fail('BUILD: '+error.message);}
  finally{lod?.dispose?.();h?.dispose?.();}
  result.issues=[...issues];
  return result;
}

export function checkSiblings(rows){
  const houses=rows.filter(r=>r.category==='buildings_and_architecture'&&r.vertices);
  for(const [i,a] of houses.entries())for(const b of houses.slice(i+1)){
    if(a.size.every((x,k)=>Math.abs(x-b.size[k])<=.035*x)&&Math.abs(a.vertices-b.vertices)<.04*a.vertices){
      a.issues.push('CLONE:'+b.id);b.issues.push('CLONE:'+a.id);
    }
  }
}

async function main(){
  const {values:v}=parseArgs({options:{pack:{type:'string'},entry:{type:'string'},exemplars:{type:'boolean'},'strict-v3':{type:'boolean'},json:{type:'boolean'}}});
  const rows=[];
  for(const rec of manifest){
    if(v.pack&&rec.packId!==v.pack)continue;
    const mod=await import(new URL(rec.modulePath,dir)),pack=mod.pack||mod.default;
    const selected=pack.entries.filter(e=>(!v.entry||e.id===v.entry)&&(!v.exemplars||exemplars.includes(e.id)));
    if(!selected.length)continue;
    const batch=selected.map(e=>inspect(e,{strict:!!v['strict-v3']}));
    const siblings=batch.some(r=>r.category==='buildings_and_architecture')?pack.entries.filter(e=>
      !selected.includes(e)&&e.craftTier===MASTER&&standard(e).index===0).map(e=>inspect(e)):[];
    checkSiblings([...batch,...siblings]);
    rows.push(...batch);
  }
  const passed=rows.filter(r=>!r.issues.length).length;
  const ok=rows.length>0&&passed===rows.length&&(!v.exemplars||v.pack||v.entry||rows.length===exemplars.length);
  if(v.json)console.log(JSON.stringify({ok:!!ok,passed,total:rows.length,rows},null,2));
  else{
    for(const r of rows)console.log(r.issues.length?'FAIL':'PASS',r.id,r.span?.join('x'),r.v,'m',r.vertices,'v',r.draws,'DC',r.tones,'tones',r.issues.join(','));
    console.log(ok?'PASS':'FAIL',passed+'/'+rows.length);
  }
  if(!ok)process.exitCode=1;
}
if(resolve(process.argv[1]||'')===fileURLToPath(import.meta.url))await main();
