import { round } from './v3-evidence.mjs';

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
  return {archetype:h.archetype,wings,pinches};
}

export function checkAnatomy(row,label,add) {
  const {wings=[0,0],pinches=[]}=row.rig??{};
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
