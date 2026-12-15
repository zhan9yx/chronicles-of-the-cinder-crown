import { occupancy, posedJointGapAudit } from './v3-posed.mjs';
import { round } from './v3-evidence.mjs';

export { posedJointGapAudit };

/** Union the vertical envelope of the axial bones in bind space, excluding fins and appendages. */
export function axialPinches(grids) {
  const slices=new Map();
  for(const [name,{g,origin}] of grids) {
    if(!/^(head|jaw|body|torso|pelvis|spine|segment|tail|neck)(_|$)/.test(name)) continue;
    const {dimX:w,dimY:h,dimZ:d,cells}=g;
    for(let z=0;z<d;z++) {
      const key=z+origin[2];
      let lo=h,hi=-1;
      for(let y=0;y<h;y++) {
        const line=(y*d+z)*w;
        for(let x=0;x<w;x++) if(cells[line+x]) {lo=Math.min(lo,y);hi=y;break;}
      }
      if(hi<0) continue;
      const old=slices.get(key);
      slices.set(key,[Math.min(old?.[0]??Infinity,lo+origin[1]),Math.max(old?.[1]??-Infinity,hi+origin[1])]);
    }
  }
  if(slices.size<48) return [];
  const start=Math.min(...slices.keys()),end=Math.max(...slices.keys());
  const heights=Array.from({length:end-start+1},(_,i)=>{
    const q=slices.get(start+i);
    return q?q[1]-q[0]+1:0;
  });
  const radius=Math.floor(heights.length*.14),min=Math.max(6,.22*Math.max(...heights));
  const pinches=[];
  for(let i=3;i<heights.length-3;i++) {
    const n=heights[i];
    if(!n || n>heights[i-1] || n>=heights[i+1]) continue;
    const a=Math.max(...heights.slice(Math.max(0,i-radius),i));
    const b=Math.max(...heights.slice(i+1,i+1+radius));
    const ratio=n/Math.min(a,b);
    if(Math.min(a,b)<min || ratio>.8) continue;
    const last=pinches.at(-1);
    if(last && start+i-last.z<radius*.55) {
      if(last.ratio<=ratio) continue;
      pinches.pop();
    }
    pinches.push({z:start+i,depth:n,peaks:[a,b],ratio:round(ratio)});
  }
  return pinches;
}

/** Follow parent edges, not the number of feather meshes or fingers on a wrist. */
export function anatomy(h,grids) {
  const chain=(node,side,seen=new Set())=>{
    if(!node || seen.has(node) || !node.name.toLowerCase().startsWith('wing_'+side+'_')) return 0;
    seen.add(node);
    return 1+chain(h.joints[node.parentId],side,seen);
  };
  const wings=['l','r'].map(side=>Math.max(0,...Object.values(h.joints??{}).map(n=>chain(n,side))));
  const pinches=h.archetype==='serpentine_aquatic'?axialPinches(grids):[];
  const posed=posedJointGapAudit(h,grids);
  const oral=oralCavityIntegrityAudit(h,grids);
  return {archetype:h.archetype,wings,pinches,posed,oral,articulatedProfile:!!h.motionProfile};
}

export function checkAnatomy(row,label,add) {
  const {wings=[0,0],pinches=[]}=row.rig??{};
  const rig=row.rig??{};
  const findings=[...(rig.posed?.issues??[]),...(rig.distant?.issues??[]),...(rig.oral?.issues??[])];
  for(const [code,instances] of Object.entries(Object.groupBy(findings,i=>i.code))) {
    const mouth=/mouth|jaw/.test(code);
    // A legacy jaw may be a beak, facing a different axis. Retain raw measurements
    // in JSON but don't schedule uncalibrated oral or socket heuristics as repairs.
    if(!rig.articulatedProfile && code!=='rig_child_joint_dislocation') continue;
    add(code,0,{instances},
      mouth?{minRelief:.85,maxLeaks:0,maxExposed:0}:{maxChildTranslationVoxels:rig.articulatedProfile?0:.5,maxSplits:0},
      mouth?'复核张颌咽壁、上下颌内侧起伏与后髁包覆，见技能 04。':'复核根骨位移、末端角限位和双档关节套芯，见技能 04 与 11。');
  }
  const [span,height,length]=row.size;
  const adult=!/calf|juvenile|hatchling|miniature|chick|幼|雏/.test(label);
  const whale=/humpback|座头鲸/.test(label);
  const drake=/wyvern|drake|飞龙/.test(label) && Math.max(...wings)>0;
  if(adult && ((whale && (length<14 || length>24)) || (drake && (span<4.5 || span>9)))) {
    add('creature_scale_mismatch',1,{span,height,length},whale?{length:[14,24]}:{span:[4.5,9]},
      '用 1.8 m 人像校对成年体长或展翼，按骨段重建尺度，同步碰撞体和枢轴。');
  }
  if(pinches.length>=2) add('ellipsoid_sausage_segmentation',1,{pinches},
    {maxNeckRatio:.8,minValleys:2,windowFraction:.14},
    '用统一纵向截面放样，跨关节共享半径和切线，去掉重复收腰，复核游动侧影。');
  if(Math.max(...wings)>0 && Math.min(...wings)<3 && !/butterfl|firefl|moth|dragonfly|mantis|honeybee|wasp|蜻蜓|蝴蝶|萤火|蜂群/.test(label)) add('stiff_two_fold_wing',1,{wings},
    {minPerSide:3,target:4},'拆肩、内翼、腕与翼尖，检查收翼、滑翔、延迟振翅和翼膜接缝。');
}

/** Interior relief uses only exposed surfaces facing the opposite jaw, excluding outer skin. */
function oralSurface(part,hinge,top,back,tip) {
  const [cx,,cz]=hinge,{g,origin}=part;
  const heights=[],colors=new Set();
  const half=Math.max(2,Math.floor((tip-cz)*.19));
  const cell=occupancy(part);
  for(let z=back+2;z<=tip-3;z++) for(let x=cx-half;x<=cx+half;x++) {
    for(let j=0;j<g.dimY;j++) {
      const y=origin[1]+(top?j:g.dimY-1-j),v=cell(x,y,z);
      if(v) {heights.push(y);colors.add(v&0xffffff);break;}
    }
  }
  const mean=heights.reduce((a,b)=>a+b,0)/heights.length;
  const sigma=Math.sqrt(heights.reduce((a,v)=>a+(v-mean)**2,0)/heights.length);
  return {sigma:round(sigma||0),colors};
}

/** Probe the open maw in head-local space. The wall must seal the mouth even without the jaw. */
export function oralCavityIntegrityAudit(h,grids) {
  const {jaw}=h.joints;
  if(!jaw) return {issues:[]};
  const head=grids.get(jaw.parentId),lower=grids.get(jaw.name);
  if(!head || !lower) return {issues:[{code:'hollow_mouth_see_through'}]};
  const spec=h.oral,[cx,cy,cz]=jaw.origin;
  const back=spec?.back??cz+3,tip=spec?.tip??lower.origin[2]+lower.g.dimZ-1;
  const a=oralSurface(head,jaw.origin,true,back,tip),b=oralSurface(lower,jaw.origin,false,back,tip);
  const issues=[];
  if(Math.min(a.sigma,b.sigma)<.85 || new Set([...a.colors,...b.colors]).size<2 ||
      (spec && (!a.colors.has(spec.palate)||!b.colors.has(spec.tongue)))) {
    issues.push({code:'flat_unsculpted_mouth_interior',roof:a.sigma,trough:b.sigma});
  }
  const roof=occupancy(head),mandible=occupancy(lower);
  const angle=jaw.limits?.rx[1]??.58,c=Math.cos(angle),s=Math.sin(angle);
  let leaks=0,exposed=0,openRays=0;
  for(let i=-2;i<=2;i++) for(let j=-2;j<=2;j++) {
    const x=cx+i*Math.max(1,Math.floor((tip-cz)/12)),y=cy+j;
    let sealed=false,open=true;
    for(let z=tip;z>=cz;z--) {
      const v=roof(x,y,z);
      const dy=y+.5-cy,dz=z+.5-cz;
      // Inverse hinge transform from the aperture into the lower jaw's bind grid.
      if(z>(tip+cz)/2 && (v || mandible(x,cy+dy*c+dz*s,cz+dz*c-dy*s))) open=false;
      if(z<=back && v && (!spec || (v&0xffffff)===spec.throat)) {sealed=true;break;}
    }
    if(open) openRays++;
    if(!sealed) leaks++;
  }
  if(!openRays && !issues.length) issues.push({code:'flat_unsculpted_mouth_interior',openRays});
  if(leaks) issues.push({code:'hollow_mouth_see_through',leaks});
  // Rotate actual rear condyle cells about the hinge and compare to the fixed cheek/throat.
  const [ox,oy,oz]=lower.origin;
  for(let z=oz;z<=cz;z++) for(let x=ox;x<ox+lower.g.dimX;x++) for(let y=oy;y<oy+lower.g.dimY;y++) {
    if(!mandible(x,y,z)) continue;
    const dy=y+.5-cy,dz=z+.5-cz,Y=cy+dy*c-dz*s,Z=cz+dy*s+dz*c;
    if(Z<cz && !roof(x,Y,Z) && !roof(x,Y+2,Z) && !roof(x,Y,Z+2)) exposed++;
  }
  if(exposed) issues.push({code:'jaw_hinge_throat_tear',exposed});
  return {issues,roof:a.sigma,trough:b.sigma,leaks,exposed,openRays};
}
