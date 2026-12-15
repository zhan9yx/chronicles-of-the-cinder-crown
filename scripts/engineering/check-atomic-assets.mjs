#!/usr/bin/env node
import { parseArgs } from 'node:util';
import manifest from '../../src/content/packs/manifest.json' with {type:'json'};
import { worldRegistry } from '../../src/content/world_registry/index.js';
import { SPECIES } from '../../src/ai/ecology/SpeciesEcology.js';
import { familyExamples } from '../../src/ai/ecology/FamilyExamples.js';
import { checkFamilyModel } from '../../src/ai/ecology/FamilyProfile.js';
import { familyBacklog } from './lib/family-backlog.mjs';
import { probeEntry, auditCatalog } from './lib/atomic-audit.mjs';

const flag={type:'boolean'},value={type:'string'};
const {values:v}=parseArgs({options:{json:flag,entry:value,require:value}});
if (v.require && (!v.entry || !['host','item','family'].includes(v.require))) throw Error('Use --entry ID --require host|item|family');
const profiles=familyExamples(worldRegistry);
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
  row.family=entry.creatureFamily;
  familyModels++;
}
for (const p of manifest.packs) {
  if (p.enabled===false) continue;
  const m=await import(new URL('../../src/content/packs/'+p.modulePath,import.meta.url));
  for (const entry of (m.pack??m.default).entries) {
    try {
      const row=probeEntry(p.packId,entry);
      validateFamily(entry,row);
      rows.push(row);
    }
    catch (e) { throw Error(p.packId+'/'+entry.id+' '+e.message); }
  }
}
rows.sort((a,b)=>a.id<b.id?-1:a.id>b.id?1:0);
const {catalog,summary}=auditCatalog(rows);
const families=familyBacklog(catalog,worldRegistry,SPECIES);
const selected=catalog.get(v.entry);
if (v.entry && !selected) throw Error('Unknown asset '+v.entry);
if (v.require) {
  const binding=v.require==='family'?selected.family:selected.spec?.[v.require==='host'?'ports':'item'];
  if (!binding) throw Error('Missing '+v.require+' declaration '+v.entry);
}
summary.families={familyModels,targets:families.length,cards:families.filter(r=>r.card).length,
  species:families.filter(r=>r.species).length,references:families.filter(r=>r.reference).length,
  linkedModels:families.filter(r=>r.model).length};
if (v.json || selected) console.log(JSON.stringify(selected??{summary,families,rows}));
else console.log('PASS metadata only, review signals overlap',summary);
