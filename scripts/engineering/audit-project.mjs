#!/usr/bin/env node
import { parseArgs } from 'node:util';
import { readFileSync,readdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { DEFAULT_REPO_ROOT,scanModules } from './scan-modules.mjs';
import { compileFeaturePlan } from '../../src/features/FeaturePlan.js';

// Existing synchronous consumers must migrate without changing item, recipe or save identities.
// No new direct dependency may hide in this allowance for an older consumer.
const legacy=new Set([
  'ai/ecology/MoveRepertoire.js -> weapons_tools/catalogSpecs.js',
  'domain/territory/TerritoryUpgradeService.js -> settlement_layouts/territory_town_building_kits/index.js',
  'systems/FarmingAndHusbandry3D.js -> flora/seasonal_crops_orchards_fish/index.js',
  'systems/FishingAndCookingSystem.js -> flora/seasonal_crops_orchards_fish/index.js',
  'systems/FishingAndCookingSystem.js -> culinary_tableware/tavern_feasts_brewing_crafts/index.js',
]);
const directory='src/content/packs/';
export function auditEdges(edges) {
  const errors=[],grandfathered=[];
  for (const {from,to} of edges) {
    if (from.startsWith(directory)) continue;
    if (to.startsWith(directory) && !['PackRegistry.js','PackLoader.js','index.js'].includes(to.slice(directory.length))) {
      const edge=from.slice(4)+' -> '+to.slice(directory.length);
      (legacy.has(edge)?grandfathered:errors).push(edge);
    }
    if (/^src\/(domain|ai|features)\//.test(from) && /^src\/(app|dev|ui)\//.test(to))
      errors.push(from+' -> '+to);
    if (to==='src/main.js') errors.push('Entry import '+from);
  }
  return {errors,grandfathered};
}

export function projectAudit(graph) {
  const {errors,grandfathered}=auditEdges(graph.staticEdges);
  const modules=Object.values(graph.modules);
  const runtime=modules.filter(m=>!m.path.startsWith('src/content/'));
  const giants=runtime.filter(m=>m.lineCount>=5000).sort((a,b)=>b.lineCount-a.lineCount)
    .map(m=>({file:m.path,lines:m.lineCount,imports:m.staticImports.length,users:m.importedBy.length}));
  const lazyCycles=graph.circularDependencies.includingDynamic.stronglyConnectedComponents;
  const ambiguous=Object.entries(graph.byBasename.ambiguous).flatMap(([name,files])=>{
    const paths=files.filter(f=>!f.startsWith('src/content/'));
    return name!=='index.js' && paths.length>1 ? [paths] : [];
  });
  const {registry,stages}=compileFeaturePlan();
  const scheduled=stages.flatMap(s=>s.featureIds);
  const fanIn=runtime.slice().sort((a,b)=>b.importedBy.length-a.importedBy.length)
    .slice(0,12).map(m=>[m.path,m.importedBy.length]);
  const support={};
  for (const folder of ['scripts','tests','src-tauri/src']) {
    const root=resolve(DEFAULT_REPO_ROOT,folder);
    const files=readdirSync(root,{recursive:true}).filter(f=>/\.(js|mjs|rs)$/.test(f));
    const counts=files.map(f=>[f,readFileSync(resolve(root,f),'utf8').split('\n').length]);
    support[folder]={files:files.length,largest:counts.sort((a,b)=>b[1]-a[1]).slice(0,4)};
  }
  if (graph.summary.circularStaticSccCount) errors.push('Static cycle');
  if (graph.unresolvedImports.length) errors.push(...graph.unresolvedImports);
  return {summary:{...graph.summary,runtimeFiles:runtime.length,over5k:giants.length,
    over10k:giants.filter(m=>m.lines>=10000).length,features:registry.list().length,
    scheduledFeatures:scheduled.length,unscheduled:registry.list().filter(d=>!scheduled.includes(d.id)).map(d=>d.id)},
    errors,grandfathered,giants,fanIn,ambiguous,lazyCycles,support};
}

if (resolve(process.argv[1]??'')===fileURLToPath(import.meta.url)) {
  const {values}=parseArgs({options:{json:{type:'boolean'}}});
  const report=projectAudit(scanModules());
  console.log(JSON.stringify(values.json?report:{...report,giants:report.giants.slice(0,7)},null,values.json?0:2));
  if (report.errors.length) process.exitCode=1;
}
