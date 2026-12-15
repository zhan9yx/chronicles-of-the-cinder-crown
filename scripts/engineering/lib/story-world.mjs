import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { worldRegistry } from '../../../src/content/world_registry/index.js';
import { publicCopy,slapstick } from '../../../src/domain/quests/seed/QuestVoice.js';
import { scanSourceForCopyAndIp } from '../check-copy-and-ip.mjs';

const scales = [
  ['micro',0,0,0], ['short',1800,900,2], ['medium',4500,2400,4], ['long',10000,5200,7],
];
const han = text=>(text.match(/\p{Script=Han}/gu)??[]).length;
const unique = a=>Array.isArray(a) && a.length>0 && new Set(a).size===a.length;
const root = fileURLToPath(new URL('../../../docs/',import.meta.url));

export function measureStory(text,route=[]) {
  const chapters=new Map();
  let current='';
  const lines=text.replace(/<!--[\s\S]*?-->/g,'').split(/\r?\n/);
  for (const line of lines) {
    if (/^##\s+/.test(line)) {
      current=line.slice(2).trim();
      if (chapters.has(current)) throw Error('重复场景 '+current);
      chapters.set(current,0);
    } else if (!/^\s*#/.test(line)) chapters.set(current,(chapters.get(current)??0)+han(line));
  }
  if (!Array.isArray(route) || (route.length && !unique(route))) throw Error('路线不能重复计算场景');
  const total=[...chapters.values()].reduce((a,b)=>a+b,0);
  let path=chapters.get('')??0;
  for (const key of route) {
    if (!key || !chapters.has(key) || !chapters.get(key)) throw Error('路线场景不存在或为空 '+key);
    path+=chapters.get(key);
  }
  const qualified=scales.filter(([,min,single,beats])=>total>=min && path>=single && route.length>=beats);
  return {total,path,scale:qualified.at(-1)[0],byLength:scales.filter(([,min])=>total>=min).at(-1)[0]};
}

// Free prose stays free. Explicit coinages and distinctive registered names are hard gates.
// An unmarked new noun in ordinary Chinese still needs a human continuity read.
export function auditTerms(text,ids,registry=worldRegistry) {
  if (!unique(ids)) throw Error('设定清单缺失或重复');
  const refs = new Set();
  for (const id of ids) {
    const row=registry.get(id);
    if (!row || row.id!==id) throw Error('未登记设定 '+id);
    for (const dep of registry.trace(id)) refs.add(dep.id);
  }
  for (const m of text.matchAll(/〔([^〔〕\n]+)〕/gu)) {
    const card=registry.get(m[1]);
    if (!card || !refs.has(card.id)) throw Error('未登记或漏引标注 '+m[1]);
  }
  const body=text.normalize('NFKC').replace(/[\s\u200B-\u200D\uFEFF*]/gu,'');
  for (const card of registry.all()) {
    if (!card.tracked || refs.has(card.id)) continue;
    if ([card.nameZh,...(card.aliases??[])].some(name=>body.includes(name)))
      throw Error('专名漏引 '+card.nameZh);
  }
  return refs;
}

export function checkStory(text,meta,file='story.md') {
  if (!meta || !unique(meta.terms) || !Array.isArray(meta.questIds) ||
      (meta.questIds.length && !unique(meta.questIds)) ||
      Object.keys(meta).some(k=>!['scale','route','terms','questIds'].includes(k))) throw Error('故事旁单格式错误');
  publicCopy(text);
  if (/[;\uFF1B]/u.test(text) || slapstick.test(text) || scanSourceForCopyAndIp(text,file).length)
    throw Error('正文含分号、低龄闹剧或不合规文案');
  const ids=meta.terms.map(name=>{
    const card=worldRegistry.get(name);
    if (!card || name===card.id) throw Error('须先登记中文设定 '+name);
    return card.id;
  });
  auditTerms(text,ids);
  const metrics=measureStory(text,meta.route);
  if (metrics.byLength!=='micro' && !meta.route?.length) throw Error('请注明一条代表路线');
  if (!metrics.total || !/^#\s+\S/.test(text) || meta.scale!==metrics.scale)
    throw Error('核对标题与体量 '+JSON.stringify(metrics));
  return {...metrics,ids,questIds:meta.questIds,file};
}

function files(path) {
  return readdirSync(path,{withFileTypes:true}).flatMap(f=>f.isDirectory()?files(join(path,f.name)):
    f.isFile()?[join(path,f.name)]:[]).sort();
}

export function storyCatalog(dir=join(root,'quest_stories')) {
  const rows=[];
  for (const file of files(dir)) {
    if (file.endsWith('.world.json') && !existsSync(file.slice(0,-11)+'.md')) throw Error('缺少正文 '+file);
    if (!file.endsWith('.md')) continue;
    const sidecar=file.slice(0,-3)+'.world.json';
    if (!existsSync(sidecar)) throw Error('缺少设定旁单 '+sidecar);
    try {
      rows.push(checkStory(readFileSync(file,'utf8'),JSON.parse(readFileSync(sidecar,'utf8')),file));
    } catch (error) { throw Error(file+' '+error.message); }
  }
  if (!rows.length) throw Error('未找到故事');
  return rows;
}

export function scriptWorldRefs(text) {
  const line=text.match(/^- 设定：(.+)$/m);
  const ids=line?.[1].split('、').map(s=>{
    const card=worldRegistry.get(s.trim());
    if (!card || card.id===s.trim()) throw Error('请用已登记的中文设定 '+s);
    return card.id;
  });
  auditTerms(text,ids);
  return ids;
}

export function scriptCatalog() {
  return files(join(root,'quest_scripts')).filter(file=>file.endsWith('.story.md')).map(file=>{
    const text=readFileSync(file,'utf8');
    return {title:text.match(/^# +(.+)/)?.[1]?.trim(),ids:scriptWorldRefs(text),file};
  });
}
