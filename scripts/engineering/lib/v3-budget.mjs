import { desktopProfiles } from '../../../src/core/asset_runtime/DesktopRenderBudgetManager.js';

// Evidence thresholds for this corpus, distinct from the gallery admission ceilings.
// Triples are exclusive P2 / P1 / P0 limits. Near P1 needs a second signal.
export const budgets={
  major_landmark: [[260000,310000,340000],[120000,150000,180000],[4,5,6],[4,5,6]],
  medium_building:[[260000,310000,340000],[120000,150000,180000],[4,5,6],[4,5,6]],
  small_building: [[190000,235000,275000],[85000,105000,125000],[4,5,6],[4,5,6]],
  small_prop:     [[60000,74000,80000],[21000,27000,33000],[2,3,3],[2,3,3]],
  furniture:      [[95000,145000,210000],[35000,48000,70000],[3,4,4],[3,4,4]],
  creature:       [[135000,210000,300000],[43000,65000,95000],[24,30,36],[24,30,36]],
  flora:          [[160000,265000,360000],[50000,82000,115000],[2,3,4],[2,3,4]],
  equipment:      [[69000,84000,90000],[19000,23000,28000],[3,4,4],[3,4,4]],
  vehicle:        [[145000,170000,180000],[47000,57000,70000],[6,8,10],[6,8,10]],
};

const frame=desktopProfiles.balanced.vertices;
const shells=[[frame/18,frame/15,frame/10],[frame/150,frame/112.5,frame/90]];
const band=(v,limits)=>limits.filter(limit=>v>limit).length;

export function cost(row,tier,add) {
  // Compared with a three-link wing, each real fourth distal joint adds one
  // independently driven mesh. Keep the 36-call hard cap and count both tips.
  const base=budgets[tier];
  const tips=tier==='creature' && row.rig?.wings?.length===2 && Math.min(...row.rig.wings)>=4;
  const caps=tips?[base[0],base[1],[24,32,36],[24,32,36]]:base;
  const {lod0,lod1,shell}=row;
  const values=[lod0.vertices,lod1?.vertices,lod0.draws,lod1?.draws];
  const risk=values.map((v,i)=>band(v,caps[i]));
  if(shell) risk.push(...shell.map((s,i)=>band(s.vertices,shells[i])));
  // A single expensive gallery build is advisory until the distant mesh is also heavy.
  // Never infer a healthy second level in the fast pass. Extreme near meshes still block.
  if(risk[0]===2 && !(risk[1]>0 || risk[4]>0 || risk[5]>0)) risk[0]=1;
  const level=Math.max(...risk);
  if(level) {
    const code=row.kind===0?'hub_vertex_budget_bloat':tier+'_vertex_budget_bloat';
    add(code,3-level,{tier,lod0,lod1:lod1??null,shell,risk},
      {lod0:caps[0],lod1:caps[1],draws0:caps[2],draws1:caps[3],shell:shell?shells:undefined,pairedNearP1:true},
      row.kind===0?'先复测外壳与街区，同材质合面，远档去室内与密缝，保留入口与剪影。':'复测常用同屏数量和远档成本，合并碎面，保留近景识别点。',true);
  }
  if(lod1 && (!(lod1.vertices>0) || lod1.vertices>=lod0.vertices)) {
    add('invalid_lod1',0,lod1,{min:1,below:lod0.vertices},'修复空网格或重复的远景模型。',true);
  }
  if(row.density>450 && row.boxes>4000) add('stamp_density_outlier',2,
    {boxes:row.boxes,perSquareMeter:row.density},{boxes:4000,perSquareMeter:450},
    '复核密集逐格盖印与重叠面，先合并不可见层，再比较近景。',true);
}
