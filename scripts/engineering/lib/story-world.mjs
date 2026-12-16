import { createHash } from 'node:crypto';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { worldRegistry } from '../../../src/content/world_registry/index.js';
import { publicCopy,slapstick } from '../../../src/domain/quests/seed/QuestVoice.js';
import { scanSourceForCopyAndIp } from '../check-copy-and-ip.mjs';

const han = text=>(text.match(/\p{Script=Han}/gu)??[]).length;
const unique = a=>Array.isArray(a) && a.length>0 && new Set(a).size===a.length;
const root = fileURLToPath(new URL('../../../docs/',import.meta.url));
const clean = s=>typeof s==='string' && s.length>0 && s===s.trim();
const fields = (obj,keys)=>obj && typeof obj==='object' && !Array.isArray(obj) &&
  Object.keys(obj).every(k=>keys.includes(k));
const comparisonKey = s=>s.normalize('NFKC').replace(/[\p{P}\s]/gu,'');

// Titles and comments are neither prose nor evidence. The part before the
// first section is shared, including for earlier drafts with alternate endings.
function readRoute(text,route=[],assessing=false) {
  if (!Array.isArray(route) || (route.length && !unique(route))) throw Error('路线不能重复计算场景');
  const chapters=new Map([['',[]]]);
  let current='';
  for (const line of text.replace(/<!--[\s\S]*?-->/g,'').split(/\r?\n/)) {
    if (/^##\s+/.test(line)) {
      current=line.slice(2).trim();
      if (!current || chapters.has(current)) throw Error('空白或重复场景 '+current);
      chapters.set(current,[]);
    } else if (!/^\s*#/.test(line)) chapters.get(current).push(line);
  }
  if (assessing && chapters.size>1 && !route.length) throw Error('分节稿请注明一条代表路线');
  for (const key of route) {
    if (!key || !chapters.has(key) || !han(chapters.get(key).join(''))) throw Error('路线场景不存在或为空 '+key);
  }
  const prose=keys=>keys.map(key=>chapters.get(key).join('\n')).join('\n');
  const full=prose([...chapters.keys()]);
  return {full,path:route.length?prose(['',...route]):full};
}

function playScale(actions,depth) {
  if (actions>=5 && depth>=3) return 'long';
  if (actions>=3 && depth>=2) return 'medium';
  if (actions>=2) return 'short';
  return 'micro';
}

// Each row is an editor's claim about a playable intervention on ONE path.
// Only explicit dependencies count as consequences that shape later play.
function assessPlay(path,play) {
  if (play===undefined) return {scale:null,choices:0,challenges:0,depth:0};
  if (!Array.isArray(play) || !play.length) throw Error('请为体量提供可玩行动');
  const depths=[],actions=new Set(),outcomes=new Set();
  let next=0,choices=0,depth=0;
  for (const [i,row] of play.entries()) {
    const fail=why=>{throw Error('行动 '+(i+1)+' '+why);};
    if (!fields(row,['kind','quote','action','alternative','outcome','dependsOn']) ||
        !['choice','challenge'].includes(row.kind) ||
        ![row.quote,row.action,row.alternative,row.outcome].every(s=>clean(s) && han(s)))
      fail('请写原文、行动、另一可能和实际后果');
    const {quote,action,alternative,outcome,dependsOn}=row;
    const pos=path.indexOf(quote);
    if (pos<0 || path.lastIndexOf(quote)!==pos || pos<next) fail('引文须在代表路线中唯一出现，按顺序且互不重叠');
    next=pos+quote.length;
    const keys=[action,alternative,outcome].map(comparisonKey);
    if (actions.has(keys[0]) || outcomes.has(keys[2]) || !unique(keys)) fail('重复行动、后果或相同去向');
    actions.add(keys[0]);
    outcomes.add(keys[2]);
    if (dependsOn!==undefined && (!Number.isInteger(dependsOn) || dependsOn<1 || dependsOn>i))
      fail('只能承接前面已发生的行动，序号从 1 开始');
    depths.push(dependsOn===undefined?1:depths[dependsOn-1]+1);
    depth=Math.max(depth,depths[i]);
    if (row.kind==='choice') choices++;
  }
  return {scale:playScale(play.length,depth),choices,challenges:play.length-choices,depth};
}

function measure({full,path},play) {
  return {total:han(full),path:han(path),...assessPlay(path,play)};
}

export function measureStory(text,route,play) {
  return measure(readRoute(text,route,play!==undefined),play);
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

function checkSelection(review,full,sha256) {
  if (!fields(review,['author','editor','quote','reason','sha256']) ||
      ![review.author,review.editor,review.quote,review.reason].every(clean) ||
      review.author.normalize('NFKC').toLowerCase()===review.editor.normalize('NFKC').toLowerCase() ||
      !han(review.quote) || !full.includes(review.quote) || !han(review.reason))
    throw Error('独立选稿须有不同的作者与编辑、正文引文和录用理由');
  if (review.sha256!==sha256) throw Error('选稿记录与正文版本不符，请复审 '+sha256);
}

export function checkStory(text,meta,file='story.md') {
  if (!fields(meta,['scale','route','terms','questIds','play','selection']) ||
      !unique(meta.terms) || !meta.terms.every(clean) || !Array.isArray(meta.questIds) ||
      (meta.questIds.length && (!unique(meta.questIds) || !meta.questIds.every(clean)))) throw Error('故事旁单格式错误');
  publicCopy(text);
  if (/[;\uFF1B]/u.test(text) || slapstick.test(text) || scanSourceForCopyAndIp(text,file).length)
    throw Error('正文含分号、低龄闹剧或不合规文案');
  const ids=meta.terms.map(name=>{
    const card=worldRegistry.get(name);
    if (!card || name===card.id) throw Error('须先登记中文设定 '+name);
    return card.id;
  });
  auditTerms(text,ids);
  const prose=readRoute(text,meta.route,meta.play!==undefined);
  const metrics=measure(prose,meta.play);
  if (!metrics.total || !/^#[ \t]+\S/.test(text)) throw Error('请补齐标题与正文');
  if (meta.scale!==(metrics.scale??undefined))
    throw Error(metrics.scale?'按单线行动应标为 '+metrics.scale:'请补 play 行动依据，未评估的稿件先移除 scale');
  const sha256=createHash('sha256').update(text.replace(/\r\n/g,'\n')).digest('hex');
  const selected=meta.selection!==undefined;
  if (selected) checkSelection(meta.selection,prose.full,sha256);
  if (meta.questIds.length && (!selected || !metrics.scale)) throw Error('任务移交需要独立选稿记录和行动体量');
  return {...metrics,ids,questIds:meta.questIds,selected,sha256,file};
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
