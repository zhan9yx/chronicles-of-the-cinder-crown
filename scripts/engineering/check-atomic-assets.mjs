#!/usr/bin/env node
import { parseArgs } from 'node:util';
import { loadAssetCatalog } from './lib/asset-catalog.mjs';
import { worldRegistry } from '../../src/content/world_registry/index.js';
import { families as catalogFamilies } from '../../src/ai/ecology/FamilyCatalog.js';
import { declaredLooks, familyCoverage } from '../../src/core/creature_motion/FamilyCoverage.js';
import { checkFamilyModel } from '../../src/ai/ecology/FamilyProfile.js';
import { familyBacklog } from './lib/family-backlog.mjs';
import { probeEntry, auditCatalog } from './lib/atomic-audit.mjs';

const flag={type:'boolean'},value={type:'string'};
const {values:v}=parseArgs({options:{json:flag,entry:value,require:value,strict:flag}});
if (v.require && (!v.entry || !['host','item','family'].includes(v.require))) throw Error('Use --entry ID --require host|item|family');
const profiles=catalogFamilies.byCard;
const models=[];
const rows=[];
let familyModels=0;
function validateFamily(entry,row) {
  if (entry.creatureFamily===undefined) return;
  if (!row.creature) throw Error('Not a world creature');
  const spec=profiles[entry.creatureFamily.id];
  if (!spec?.family) throw Error('Unregistered family '+entry.creatureFamily.id);
  for (const lodLevel of [0,1]) {
    const h=entry.buildVisual({lodLevel,motionProfile:entry.motionProfile,availableActions:entry.availableActions});
    try { checkFamilyModel(spec,entry,h); }
    finally { h.dispose?.(); }
  }
  declaredLooks(spec,entry);
  models.push(entry);
  row.family=entry.creatureFamily;
  familyModels++;
}
const {descriptors}=await loadAssetCatalog();
for (const p of descriptors) {
  for (const entry of p.entries) {
    try {
      const row=probeEntry(p.packId,entry);
      validateFamily(entry,row);
      rows.push(row);
    }
    catch (e) { throw Error(p.packId+'/'+entry.id+' '+e.message); }
  }
}
rows.sort((a,b)=>a.id<b.id?-1:a.id>b.id?1:0);
const {catalog,summary,unmatched}=auditCatalog(rows,{requireFit:false});
const families=familyBacklog(catalog,worldRegistry,catalogFamilies.profiles);
const selected=catalog.get(v.entry);
if (v.entry && !selected) throw Error('Unknown asset '+v.entry);
if (v.require) {
  const binding=v.require==='family'?selected.family:selected.spec?.[v.require==='host'?'ports':'item'];
  if (!binding) throw Error('Missing '+v.require+' declaration '+v.entry);
}
const coverage=Object.fromEntries(Object.entries(profiles).map(([id,spec])=>[id,familyCoverage(spec,models)]));
const missingLooks=Object.values(coverage).reduce((n,v)=>n+v.missing.length,0);
summary.families={familyModels,missingLooks,targets:families.length,cards:families.filter(r=>r.card).length,
  species:families.filter(r=>r.species).length,references:families.filter(r=>r.reference).length,
  linkedModels:families.filter(r=>r.model).length};
const gaps=unmatched.filter(p=>!selected || p.id===selected.id);
if (gaps.length && (v.strict || v.require==='host')) process.exitCode=1;
if (v.json || selected) console.log(JSON.stringify(selected?{...selected,unmatched:gaps}:{summary,families,rows,coverage,unmatched}));
else {
  console.log('Metadata audit, compatibility gaps listed separately',summary);
  for (const p of gaps) console.log('No compatible asset',p.id+'/'+p.portId,p.accepts.join(','));
}
