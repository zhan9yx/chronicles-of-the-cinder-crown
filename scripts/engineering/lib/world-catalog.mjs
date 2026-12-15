import { createHash } from 'node:crypto';
import { readdirSync,readFileSync } from 'node:fs';
import { families } from '../../../src/ai/ecology/FamilyCatalog.js';
import { worldRegistry,worldLayers } from '../../../src/content/world_registry/index.js';
import { biomes,regions } from '../../../src/domain/quests/seed/SeedQuestSchema.js';
import { scanSourceForCopyAndIp } from '../check-copy-and-ip.mjs';
import { items,publicCopy } from '../../../src/domain/quests/seed/QuestVoice.js';
import { seedRewardCatalog } from '../../../src/domain/quests/seed/SeedRewards.js';
import { collectQuestRequests } from '../../../src/domain/quests/seed/QuestAssets.js';
import { replacementSystem } from '../../../src/core/asset_runtime/WorldAssetPolicy.js';
import { auditTerms,storyCatalog,scriptCatalog } from './story-world.mjs';
import legacy from './legacy-world-quests.json' with {type:'json'};

const layers=['00_foundation/common','10_habitats/terrain','20_ecology/species','30_goods/materials',
  '30_goods/supplies','40_local/places','40_local/quests'];
function verifyFiles() {
  const dir=new URL('../../../src/content/world_registry/',import.meta.url);
  const files=readdirSync(dir,{recursive:true}).filter(f=>f.endsWith('.json')).sort();
  if (files.join()!==layers.map(n=>n+'.json').sort().join()) throw Error('Unindexed world layer '+files);
  for (const name of layers) {
    const rows=JSON.parse(readFileSync(new URL(name+'.json',dir),'utf8'));
    if (JSON.stringify(rows)!==JSON.stringify(worldLayers[name.split('/')[1]])) throw Error('Layer mismatch '+name);
  }
}

export function auditBindings(registry,quests,assets,requests=collectQuestRequests(quests,assets)) {
  const active = new Map(quests.map(q=>[q.id,q]));
  const checks = new Map(), custom = new Map();
  for (const row of registry.all()) {
    const fail=reason=>{throw Error(row.id+' '+reason);};
    const text=[row.nameZh,...(row.aliases??[]),row.summaryZh,...(row.sources??[]).map(s=>s.howZh)].join('\n');
    publicCopy(text);
    if (/[;\uFF1B]/u.test(text) || scanSourceForCopyAndIp(text,row.id).length) fail('invalid public copy');
    if (row.asset) {
      const [pack,id]=row.asset;
      if (assets.get(id)!==pack || replacementSystem(pack,{id})) fail('unknown live asset '+id);
    }
    if (row.request) {
      const request=requests.find(r=>r.assetId===row.request);
      if (!request || custom.has(row.request) || request.nameZh!==row.nameZh) fail('invalid asset request');
      if (!request.uses.some(use=>row.sources?.some(s=>s.via==='scene' &&
        s.from.includes(use.questId+'/'+use.sceneId)))) fail('request scene mismatch');
      custom.set(row.request,row.id);
    }
    if (row.species && families.byCard[row.id]?.speciesId!==row.species) fail('unknown species');
    if (row.region && !regions.includes(row.region)) fail('unknown region');
    if (row.biome && !biomes.includes(row.biome)) fail('unknown biome');
    if (row.checkKey) {
      if (checks.has(row.checkKey) || items[row.checkKey]!==row.nameZh) fail('invalid check item');
      checks.set(row.checkKey,row.id);
    }
    for (const s of row.sources??[]) {
      const [key]=s.from;
      if (s.via==='scene') {
        const [qid,scene]=key.split('/');
        const q=active.get(qid);
        if (!q?.scenes.some(r=>r.id===scene) || !q.worldRefs?.includes(row.id)) fail('unknown or unbound scene '+key);
      }
      if (s.via==='reward' && (seedRewardCatalog.get(key)?.nameZh!==row.nameZh ||
        !quests.some(q=>q.worldRefs?.includes(row.id) && q.stages.some(t=>t.kind==='ending' && t.reward===key))))
        fail('unobtainable reward '+key);
    }
  }
  for (const key of Object.keys(items)) if (!checks.has(key)) throw Error('Missing check item '+key);
  return {checks,custom};
}

export function auditWorld({quests,assets,stories=storyCatalog(),scripts=scriptCatalog()}) {
  verifyFiles();
  const requests=collectQuestRequests(quests,assets);
  const {checks,custom}=auditBindings(worldRegistry,quests,assets,requests);
  const byId=new Map(quests.map(q=>[q.id,q]));
  const covered=new Set();
  function requireRefs(q,ids,where) {
    for (const id of ids) if (!q.worldRefs?.includes(id)) throw Error(q.id+' 漏引 '+id+' '+where);
  }
  for (const story of stories) {
    const adopted=new Set();
    for (const key of story.questIds) {
      const q=byId.get(key);
      if (!q || covered.has(key)) throw Error('未知或重复移交任务 '+key);
      covered.add(key);
      for (const id of q.worldRefs??[]) adopted.add(id);
    }
    if (story.questIds.length) for (const id of story.ids) {
      if (!adopted.has(id)) throw Error(story.file+' 入包漏引 '+id);
    }
  }
  for (const script of scripts) {
    const q=quests.find(q=>q.title===script.title);
    if (q) requireRefs(q,script.ids,script.file);
  }
  let frozen=0;
  for (const q of quests) {
    const unchanged=legacy[q.id]===createHash('sha256').update(JSON.stringify(q)).digest('hex');
    if (!q.worldRefs && unchanged) {
      frozen++;
      continue;
    }
    try { auditTerms(JSON.stringify(q),q.worldRefs); } catch (e) { throw Error(q.id+' '+e.message); }
    if (!unchanged && !covered.has(q.id)) throw Error(q.id+' 缺少故事移交记录');
    for (const request of q.customAssetRequests??[]) requireRefs(q,[custom.get(request.assetId)],request.assetId);
    for (const d of q.dialogues) for (const c of d.choices) {
      if (c.check?.type==='item') requireRefs(q,[checks.get(c.check.key)],'item check');
    }
    for (const stage of q.stages) {
      if (!stage.combat) continue;
      const creature=worldRegistry.get(stage.combat.nameZh);
      if (creature?.kind!=='creature') throw Error(q.id+' 未登记遭遇生物 '+stage.combat.nameZh);
      requireRefs(q,[creature.id],'combat');
      if (creature.asset && !q.scenes.find(s=>s.id===stage.scene)?.props.some(p=>
        p.kind==='encounter' && p.packId===creature.asset[0] && p.assetId===creature.asset[1]))
        throw Error(q.id+' 遭遇模型与生物卡不一致');
    }
  }
  return {cards:worldRegistry.all().length,stories:stories.length,scripts:scripts.length,
    linked:quests.length-frozen,frozen,checks:checks.size,requests:custom.size};
}
