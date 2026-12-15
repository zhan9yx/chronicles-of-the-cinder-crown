#!/usr/bin/env node
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { resolve, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { scriptWorldRefs } from './lib/story-world.mjs';
import { groundedTitle, publicCopy, slapstick } from '../../src/domain/quests/seed/QuestVoice.js';
import { validDimensions } from '../../src/domain/quests/seed/QuestAssets.js';
import { scanSourceForCopyAndIp } from './check-copy-and-ip.mjs';

const field = (body,name) => body.split('\n').map(s=>s.trim()).find(s=>s.startsWith('- '+name+'：'))
  ?.slice(name.length+3).trim();
const parts = (body,depth) => body.split(new RegExp('^'+'#'.repeat(depth)+' +','m')).slice(1)
  .map(part=>{const [name,...lines]=part.split('\n');return {name:name.trim(),body:lines.join('\n')};});
const count = (s,ch) => s.split(ch).length-1;

/** Deliberately inspect the manuscript only. No IDs, loot tables or graph compilation here. */
export function validateQuestScript(source, file='story.md') {
  const text = source.replaceAll('\r','').trim();
  const errors = [];
  const fail = message => errors.push(message);
  const sections = new Map();
  for (const {name,body} of parts(text,2)) {
    if (sections.has(name)) fail('重复章节 '+name);
    sections.set(name,body);
  }
  function section(name) {
    const body = sections.get(name);
    if (!body?.trim()) fail('缺少章节 '+name);
    return body ?? '';
  }
  function fields(body,names,where) {
    for (const name of names) if (!field(body,name)) fail(where+' 缺少'+name);
  }
  function cards(name) {
    const result = parts(section(name),3);
    if (!result.length || result.some(card=>!card.name) || new Set(result.map(c=>c.name)).size!==result.length)
      fail(name+' 需要不重复的三级标题');
    return result;
  }
  try { groundedTitle(text.match(/^# +(.+)/)?.[1] ?? ''); } catch { fail('标题须为清楚的四至十二字任务名'); }
  fields(section('故事提要'),['地区','分量','篇章','发现','指引'],'故事提要');
  try { scriptWorldRefs(text); } catch (error) { fail(error.message); }
  const cast = cards('角色声纹');
  for (const {name,body} of cast) fields(body,['处境压力','说话节奏','常用词域','回避禁区'],name);
  if (section('三句话').split('\n').filter(line=>/^- +\S/.test(line)).length!==3) fail('三句话须有三条，末条写无人干预的结果');
  const beats = cards('场景'), endings = cards('结局');
  const lines = [];
  function speech(body,key,name) {
    const line = field(body,key)?.match(/^(.+?)「(.+)」$/);
    if (!line || !cast.some(c=>c.name===line[1])) fail(name+' 缺少对应声纹卡或'+key);
    else lines.push(line[2]);
  }
  for (const {body,name} of beats) {
    fields(body,['处境','目标','手札'],name);
    if (field(body,'交锋')) {
      if (!/胜/.test(field(body,'交锋')) || !/败|失利|撤/.test(field(body,'交锋'))) fail(name+' 须交代胜负');
    } else {
      speech(body,'对白',name);
      const options = [...body.matchAll(/^- 选择：「(.+)」\s*→\s*(.+)$/gm)];
      if (options.length<2 || options.length>3) fail(name+' 需要两至三个有去向的选择');
      for (const [,,route] of options) if (route.includes('成功')&&!route.includes('失败')) fail(name+' 检定缺少失败后果');
    }
  }
  if (endings.length<2) fail('至少写两种结局');
  for (const {body,name} of endings) {
    fields(body,['余波','得失'],name);
    if (name!=='错过') speech(body,'回应',name);
  }
  if (field(sections.get('故事提要')??'','限时') && !endings.some(e=>e.name==='错过')) fail('限时稿须有错过结局');
  if (sections.has('专属素材申请')) for (const {name,body} of cards('专属素材申请')) {
    fields(body,['类别','尺寸','落点','外观','替代'],name);
    if (!['建筑','道具','家具','生物','地貌','衣装工具','载具','巨构'].includes(field(body,'类别'))) fail(name+' 类别不明');
    const values = field(body,'尺寸')?.replace(/\s*米$/,'').split(/[×xX*]/).map(Number);
    if (!validDimensions(values)) fail(name+' 尺寸须为宽、高、深三项，单位米');
  }
  if (/[;\uFF1B]/u.test(text)) fail('正文不能含分号');
  try { publicCopy(text); } catch { fail('泄露私有触发条件'); }
  if (slapstick.test(text)) fail('出现低龄或闹剧式表达');
  for (const issue of scanSourceForCopyAndIp(text,file)) fail(issue.line+' '+issue.ruleId);
  const spoken = lines.join('\n');
  const stops = count(spoken,'。'), commas = count(spoken,'，');
  const ratio = stops/(commas || 1);
  if (ratio>1.8 || lines.some(line=>count(line,'。')>=3 && count(line,'。')>1.8*count(line,'，')))
    fail('对白句号过密，请朗读复核节奏');
  return {ok:!errors.length,errors,beats:beats.length,endings:endings.length,stops,commas,ratio};
}

function findScripts(path) {
  if (statSync(path).isFile()) return path.endsWith('.story.md')?[path]:[];
  return readdirSync(path,{withFileTypes:true}).filter(e=>!e.isSymbolicLink())
    .flatMap(e=>findScripts(join(path,e.name))).sort();
}

if (process.argv[1] && resolve(process.argv[1])===fileURLToPath(import.meta.url)) {
  const targets = process.argv.slice(2);
  const files = (targets.length ? targets : [fileURLToPath(new URL('../../docs/quest_scripts/',import.meta.url))])
    .flatMap(findScripts);
  if (!files.length) throw Error('No .story.md scripts');
  for (const file of files) {
    const result = validateQuestScript(readFileSync(file,'utf8'),file);
    console.log(result.ok?'PASS':'FAIL',relative(process.cwd(),file),result.beats,'beats,',result.endings,
      'endings, stops/commas',result.stops+'/'+result.commas);
    if (!result.ok) {
      console.error(result.errors.join('\n'));
      process.exitCode=1;
    }
  }
}
