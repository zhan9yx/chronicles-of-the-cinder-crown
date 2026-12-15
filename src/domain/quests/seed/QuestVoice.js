/** The only check information projected onto a player-facing button. */
const skills={perception:'察觉',persuasion:'游说',stealth:'潜行',nature:'自然'};
const items={chisel:'铁凿'};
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

/** New content is strict at admission, versionless historical saves still load. */
export function validateVoice(q,catalog) {
  if(q.voiceVersion!==2) throw TypeError('Expected voiceVersion 2');
  const dialogue=new Map(q.dialogues.map(d=>[d.id,d]));
  for(const s of q.stages) {
    if(s.kind==='ending') {
      requireText(s.reactionZh,8,120,'reactionZh');
      if(s.reactionZh===s.text) throw TypeError('Reaction repeats epilogue');
      continue;
    }
    requireText(s.objectiveZh,4,22,'objectiveZh');
    requireText(s.journalZh,12,160,'journalZh');
    requireText(s.clueFlavorZh,8,120,'clueFlavorZh');
    const d=dialogue.get(s.dialogue);
    requireText(d.text,50,120,'spoken line');
    if(new Set([d.text,s.objectiveZh,s.journalZh,s.clueFlavorZh]).size!==4) throw TypeError('Repeated register');
    if(d.choices.length<2 || d.choices.length>3) throw TypeError('Expected two or three playable choices');
    const lines=new Set(),destinations=new Set();
    for(const c of d.choices) {
      requireText(c.text,5,55,'choice');
      const label=c.text.normalize('NFKC').replace(/[\p{P}\s]/gu,'');
      if(filler.test(label) || /^(?:玩家|主角|冒险者|他把|她把|请点击|返回菜单|\[)/.test(c.text)) throw TypeError('Unplayable choice');
      if(c.check && (c.check.type==='luck' || !checkTag(c.check))) throw TypeError('Unsupported public check');
      lines.add(label);
      destinations.add(c.to);
    }
    if(lines.size!==d.choices.length || (s.kind==='choice' && destinations.size<2)) throw TypeError('Duplicate choice');
  }
  for(const id of q.rewards) requireText(catalog.get(id)?.flavorZh,8,120,'flavorZh '+id);
  return q;
}
