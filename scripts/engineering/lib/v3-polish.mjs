/** Session 2 handoff. Only plan from complete evidence. A feature and a repair share one owner. */
import { dedicatedBuilding } from './v3-rules.mjs';

const spotlights=[
  'c1_civic_dawn_crown_twin_belfry_sanctuary','c2_fauna_coastal_humpback_whale','c6_mhe_redscale_wyvern',
  'c6_guild_stone_windmill_gristmill','c4_gh_vessel_gilded_merchant_brigantine','c1_flora_autumn_crimson_maple_tree',
  'c10_dsv_desert_rose_gypsum_cluster','c9_blp_fountain_atrium_courtyard','c1_furn_apothecary_herb_drawer_cabinet',
  'c6_mhg_arm_magmacore_heavy_plate','c7_apex_goldplate_scorpking','c8_fest_summer_iced_fruit_stall',
];
const slices=new Map([
  ['c1_settle_landmark_twin_tower_barbican_gatehouse','宫门'],
  ['c1_civic_dawn_crown_twin_belfry_sanctuary','双塔圣殿'],
  ['c9_fpt_deepwell_collar_plaza','深井主塔'],
]);
const has=(row,code)=>row.defects.some(d=>d.code===code);

function upgrades(r) {
  const {id,tier}=r,tags=[];
  const building=tier.endsWith('building') || tier==='major_landmark';
  if(slices.has(id)) tags.push('M'+slices.get(id));
  if(/windmill|windwheel|waterwheel|watermill|paddlewheel|clocktower|drawbridge|winch_gatehouse|portcullis|gantry_drydock|counterweight_secret_lift/.test(id))
    tags.push('K');
  if(/fountain|cascade_gorge|bathhouse|siphon_sluice|waterfall/.test(id)) tags.push('W');
  if(building && (/sanctuary|guild_|tavern|inn_|chancery|auction|glasshouse|_spire|mill_|fountain_atrium|grand_headquarters/.test(id)
      || slices.has(id))) tags.push('G');
  if(has(r,'perforated_sheet_surface') || (building && /tavern|guild_|sanctuary|market|barbican|pavilion|gatehouse/.test(id))
    || (tier==='vehicle' && /sail|brig|galleon|clipper|caravel|cutter|longship|proa|trimaran|catamaran/.test(id))) tags.push('C');
  if((tier==='furniture' && /cabinet|drawer|_chest(?:_|$)|cupboard|wardrobe|coffer|locker/.test(id)) ||
    /triple_locked_iron_chest|locked_empty_bank_casket|waystation_trunk|stolen_tax_chest/.test(id)) tags.push('A');
  if(tier==='creature' && (/^c[25]_(fauna|fau|mon)_|^c[78]_(apex|end)_|^c9_dws_mon_|^c6_mhe_|^c11_mhb_mon_/.test(id)
      || r.defects.some(d=>d.severity[1]!=='2'))) tags.push('D');
  return tags;
}

function task(row) {
  const {id,packId,writePaths}=row,focus=spotlights.indexOf(id);
  const repair=row.defects.find(d=>d.severity[1]!=='2')?.severity.slice(0,2);
  const features=upgrades(row);
  if(focus<0 && !repair && !features.length) return;
  const rank=focus>=0?focus:repair==='P0'?20:features.length && repair?21:repair?22:23;
  return {id,packId,writePaths,rank,repair,features,dedicated:dedicatedBuilding(row),manual:focus===9};
}

function questTask({assetId:id,targetPackId:packId}) {
  if(!/^pack_c12_quest_bespoke_props$/.test(packId)) throw Error('Review new quest target '+packId);
  const dir='src/content/packs/quests_factions/quest_bespoke_props/';
  return {id,packId,rank:-1,features:['Q'],writePaths:[dir+'index.js',dir+'bespoke.js','src/content/packs/manifest.json']};
}

const byRank=(a,b)=>a.rank-b.rank || a.id.localeCompare(b.id);
const normalized=p=>p.normalize('NFC').toLowerCase();

function assign(tasks) {
  const groups=Object.values(Object.groupBy(tasks,t=>t.packId)).map(list=>{
    const single=list.filter(t=>t.dedicated), batch=list.filter(t=>!t.dedicated).sort(byRank);
    return {list,single,batch,count:single.length+Math.ceil(batch.length/12)};
  });
  // One queue per pack. Only split the ordinary batches when filling spare slots.
  const n=Math.max(Math.ceil(groups.reduce((sum,g)=>sum+g.count,0)/10),...groups.map(g=>g.count));
  let seats=groups.reduce((n,a)=>n+a.count,0);
  while(seats<10*n) {
    const g=groups.filter(a=>a.count<Math.min(n,a.list.length) && a.batch[0]?.rank!==-1)
      .sort((a,b)=>b.list.length/b.count-a.list.length/a.count)[0];
    if(!g) break;
    g.count++;
    seats++;
  }
  const queues=groups.map(({batch:list,single,count})=>{
    const chunks=single.map(t=>({id:t.id,packId:t.packId,rank:t.rank,entries:[t],paths:t.writePaths}));
    for(let k=count-single.length;k>0;k--) {
      const entries=list.splice(0,Math.ceil(list.length/k)),first=entries[0];
      const paths=[...new Set(entries.flatMap(t=>t.writePaths))].sort();
      chunks.push({id:first.id,packId:first.packId,rank:first.rank,entries,paths});
    }
    return chunks.sort(byRank);
  });
  const waves=[];
  while(queues.length) {
    const occupied=new Set(),jobs=[],remaining=n-waves.length;
    queues.sort((a,b)=>Number(b.length>=remaining)-Number(a.length>=remaining)||byRank(a[0],b[0]));
    for(const q of queues) {
      if(jobs.length===10) break;
      const keys=q[0].paths.map(normalized);
      if(keys.some(p=>occupied.has(p))) continue;
      keys.forEach(p=>occupied.add(p));
      jobs.push(q.shift());
    }
    for(let i=queues.length-1;i>=0;i--) if(!queues[i].length) queues.splice(i,1);
    waves.push(jobs);
  }
  return waves;
}

export function polishPlan(scan,requests) {
  if(scan.mode!=='LOD0 + LOD1' || scan.skipped.length || Object.values(scan.selection).some(Boolean) ||
    !['P0','P1','P2'].every(v=>scan.severity.includes(v)) || scan.rows.some(r=>r.error))
    throw Error('Polish dispatch requires an unfiltered, successful full scan');
  const tasks=scan.rows.filter(r=>!r.replacement).map(task).filter(Boolean);
  const additions=requests.filter(r=>r.status==='pending').map(questTask);
  const all=[...tasks,...additions];
  if(new Set(all.map(t=>t.id)).size!==all.length) throw Error('Duplicate polish ID');
  const waves=assign(all);
  if(additions.some(t=>!waves[0]?.some(job=>job.entries.includes(t)))) throw Error('Reserve quest pack in wave 1');
  const packs=Object.entries(Object.groupBy(scan.rows,r=>r.packId)).sort(([a],[b])=>a.localeCompare(b))
    .map(([packId,rows])=>{
      const work=tasks.filter(t=>t.packId===packId);
      const routes=rows.filter(r=>r.replacement);
      const features=[...new Set(work.flatMap(t=>t.features))].sort();
      const disposition=routes.length===rows.length?'ENGINE_SHADER_OR_DATA_REPLACE':
        features.length?'V32_HYBRID_UPGRADE':'KEEP_POLISH';
      return {packId,rows,routes,features,disposition,work};
    });
  return {packs,tasks,additions,waves};
}
