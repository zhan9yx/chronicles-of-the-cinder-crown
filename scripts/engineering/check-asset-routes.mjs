#!/usr/bin/env node
import { parseArgs } from 'node:util';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadAssetCatalog } from './lib/asset-catalog.mjs';
import { loadQuestCatalog } from './lib/quest-catalog.mjs';
import { registerQuestPacks } from '../../src/content/quest_packs/index.js';
import { worldRegistry } from '../../src/content/world_registry/index.js';
import { listFixedHubSitePlans } from '../../src/world/FixedHubSitePlans.js';
import { indexInteriorAssets } from '../../src/world/interior/InteriorAssetCatalogIndex.js';

export function traceRoutes({routes,descriptors},cards,quests,hubs) {
  const errors=[], links=new Map(), counts={},channels={},systems={};
  function link(kind,source,packId,id) {
    if (!routes.exact(packId,id)) {
      errors.push({kind,source,packId,id});
      return;
    }
    counts[kind]=(counts[kind]??0)+1;
    if (!links.has(id)) links.set(id,[]);
    links.get(id).push({kind,source});
  }
  for (const c of cards) if (c.asset) link('card',c.id,...c.asset);
  for (const q of quests) {
    for (const a of q.cast) link('cast',q.id+'/'+a.id,a.packId,a.assetId);
    for (const s of q.scenes) for (const p of s.props) {
      link('scene',q.id+'/'+s.id,p.packId,p.assetId);
      if (p.customAssetRef) {
        const r=q.customAssetRequests.find(x=>x.assetId===p.customAssetRef);
        if (routes.exact(r.targetPackId,r.assetId,'gallery'))
          link('bespoke',q.id+'/'+s.id,r.targetPackId,r.assetId);
      }
    }
  }
  for (const h of hubs) {
    for (const p of [h.centerpiece,...h.buildings,...h.streetFurniture,...h.streetTrees,...h.npcs])
      if (p?.assetId) link('hub',h.hubId+'/'+p.placementId,p.packId,p.assetId);
  }
  // Reuse the interior catalog index directly for pool eligibility and role provenance.
  const roles=new Map();
  for (const d of descriptors) {
    const entries=d.entries.filter(e=>routes.exact(d.packId,e.assetId??e.id));
    for (const [role,items] of indexInteriorAssets(entries,{packId:d.packId,filterByPack:true})) for (const item of items)
      roles.set(item.assetId,{role,inPool:item.inPool===true,roleSource:item.roleSource??null});
  }
  const rows=routes.all.map(row=>{
    if (row.system) systems[row.system]=(systems[row.system]??0)+1;
    for (const key of row.channels) channels[key]=(channels[key]??0)+1;
    const url=new URLSearchParams({onlyPack:row.packId,asset:row.assetId,craft:'v3',spin:'0'});
    return {...row,interior:roles.get(row.assetId)??null,links:links.get(row.assetId)??[],
      preview:'asset-viewer.html?'+url};
  });
  const uses=Object.fromEntries(['world','gallery','furnishing','host','item','family']
    .map(key=>[key,routes.select(key).length]));
  const summary={packs:descriptors.length,assets:rows.length,uses,systems,channels,links:counts,
    linkedAssets:links.size,interiorCandidates:roles.size,interiorPool:rows.filter(r=>r.interior?.inPool).length};
  return {summary,errors,rows};
}

async function main() {
  const {values:v}=parseArgs({options:{json:{type:'boolean'},entry:{type:'string'}}});
  const assets=await loadAssetCatalog();
  const {packs,refs}=await loadQuestCatalog(assets);
  const report=traceRoutes(assets,worldRegistry.all(),registerQuestPacks(packs,refs),listFixedHubSitePlans());
  const row=v.entry && report.rows.find(x=>x.assetId===v.entry);
  if (v.entry && !row) throw Error('Unknown asset '+v.entry);
  if (report.errors.length) {
    console.error('Invalid world references',report.errors.length,report.errors.slice(0,10));
    process.exitCode=1;
  }
  console.log(JSON.stringify(row || (v.json ? report : report.summary),null,v.json?0:2));
}
if (resolve(process.argv[1]??'')===fileURLToPath(import.meta.url)) await main();
