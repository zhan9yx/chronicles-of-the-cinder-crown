import { worldRegistry } from '../../../content/world_registry/index.js';

/** The only check information projected onto a player-facing button. */
export const skills=Object.freeze({perception:'察觉',persuasion:'游说',stealth:'潜行',nature:'自然',
  intimidation:'威吓',deception:'欺瞒',insight:'洞察',arcana:'奥术',might:'体魄'});
export const items=Object.freeze(Object.fromEntries(worldRegistry.all()
  .filter(row=>row.checkKey).map(row=>[row.checkKey,row.nameZh])));
export function checkTag(check) {
  if(!check) return '';
  if(check.type==='luck') return '[冒险]'; // Historical snapshots only.
  const names=check.type==='item' ? items : skills;
  const name=Object.hasOwn(names,check.key) ? names[check.key] : null;
  if(!name) return '';
  return check.type==='item' ? '[物品：'+name+']' : '['+name+']';
}

const privateTerms=/hidden[ _-]?luck|\bluck\b|luckWeightCurve|world[ _-]?seed|probability|triggerMultiplier|allocationMultiplier|triggerSpec|隐(?:藏|性)?幸运|幸运(?:值|点数|权重|检定|门槛|属性|等级|[+＋\d])|世界种子|种子分配|抽取权重|触发率|掉率|百分之|概率|几率|[0-9０-９]\s*[%％]/i;
const filler=/^(?:好吧?|知道了|同意|继续|下一页|下一个|确认|确定|听下去|再听听|然后呢|说下去|点此继续|结束对话|我继续听下去|点击下一页|继续下一页|我再听听看)$/;
export function publicCopy(s) {
  if(privateTerms.test(s.normalize('NFKC').replace(/[\s\u200B-\u200D\uFEFF]+/g,''))) throw TypeError('Private trigger in public copy');
}
export function requireText(s,min,max,field) {
  if(typeof s!=='string' || s!==s.trim() || !/[\u3400-\u9fff]/.test(s) ||
    [...s].length<min || [...s].length>max) throw TypeError('Invalid '+field);
  publicCopy(s);
}

const adjectives='永恒|神秘|古老|无尽|深邃|苍茫|璀璨|幽邃|终焉|暗黑|漆黑|破碎|失落|寂静|诡秘|伟大|宿命|禁忌|深渊|远古|沉睡|史诗|黑暗|神圣';
const stacked=new RegExp('(?:'+adjectives+')(?:的|之|而|且|又)?(?:'+adjectives+')');
const whimsical=/闹脾气|打喷嚏|打嗝|长腿了|慢半拍|朝里看|变方|别拔塞|系着缆|家徽一辆|先跑了|会唱歌|唱跑调|咳出了|冒汗|打呼噜|今天也|借走了|(?:锅里|壶里)下雪|池塘搬家|(?:怎么|谁把).+了$/;
export const slapstick=/羞得直往|没扣好衣裳|小家伙|闹脾气|起床气|鹿先生|小坝主|噗哈哈|蹭蹭|(?:弹|跳|蹦|飞)进.{0,3}嘴里|翻跟头|打了个嗝|[！!]{2,}/;
const eastern=/掌柜|客官|大侠|师娘|老夫|在下(?=[，。！、姓乃愿有是])|江湖|武林|衙门|县官|小二|少侠|拜堂|铜板|门派|镖局/;

export function groundedTitle(title) {
  requireText(title,4,12,'title');
  if(stacked.test(title)||whimsical.test(title)||/的.+的|[？！!?～~]|\s/.test(title))
    throw TypeError('Unclear or inflated RPG title '+title);
}

function inspectTone(q) {
  groundedTitle(q.title);
  if(q.seriesSpec) groundedTitle(q.seriesSpec.seriesTitleZh);
  const text=JSON.stringify(q);
  if(slapstick.test(text) || (q.setting!=='eastern_enclave' && q.setting!=='eastern_traveler' && eastern.test(text)))
    throw TypeError('Out of register '+q.id);
  if(new Set(q.dialogues.map(d=>d.text)).size!==q.dialogues.length) throw TypeError('Repeated spoken line');
}

/** Legacy dialogue rows remain readable at their original upper bound. */
export function validateVoice(q,catalog) {
  const strict=q.voiceVersion===3 || q.schemaVersion>=3;
  if(!strict && q.voiceVersion!==2) throw TypeError('Unknown voice version');
  if(strict) inspectTone(q);
  const dialogue=new Map(q.dialogues.map(d=>[d.id,d]));
  for(const s of q.stages) {
    if(s.kind==='ending') {
      requireText(s.reactionZh,8,120,'reactionZh');
      if(s.reactionZh===s.text) throw TypeError('Reaction repeats epilogue');
      continue;
    }
    requireText(s.objectiveZh,4,22,'objectiveZh');
    requireText(s.journalZh,12,160,'journalZh');
    if(s.clueFlavorZh!==undefined || (!strict && !s.combat)) requireText(s.clueFlavorZh,8,120,'clueFlavorZh');
    const d=dialogue.get(s.dialogue);
    const registers=[d?.text,s.objectiveZh,s.journalZh,s.clueFlavorZh].filter(v=>v!==undefined);
    if(new Set(registers).size!==registers.length) throw TypeError('Repeated register');
    if(s.combat) continue;
    requireText(d.text,12,strict?95:120,'spoken line');
    if(d.choices.length<2 || d.choices.length>3) throw TypeError('Expected two or three playable choices');
    const lines=new Set(),destinations=new Set();
    for(const c of d.choices) {
      requireText(c.text,strict?4:5,strict?34:55,'choice');
      const label=c.text.normalize('NFKC').replace(/[\p{P}\s]/gu,'');
      if(filler.test(label) || /^(?:玩家|主角|冒险者|他把|她把|请点击|返回菜单|\[)/.test(c.text)) throw TypeError('Unplayable choice');
      if(c.check && (c.check.type==='luck' || !checkTag(c.check))) throw TypeError('Unsupported public check');
      if(strict && c.check?.type==='item' && (!Number.isInteger(c.check.value)||c.check.value<1)) throw TypeError('Invalid item count');
      lines.add(label);
      destinations.add(c.to);
    }
    if(lines.size!==d.choices.length || (s.kind==='choice' && destinations.size<2)) throw TypeError('Duplicate choice');
  }
  for(const id of q.rewards) requireText(catalog.get(id)?.flavorZh,8,120,'flavorZh '+id);
  return q;
}
