import { posix } from 'node:path';
import { seatLimit } from './production-load.mjs';
import { levels } from './v3-rules.mjs';

const priority=row=>row.defects.reduce((p,d)=>Math.min(p,levels.indexOf(d.severity)),3);
function compare(a,b) {
  return priority(a)-priority(b) || Number(b.tier==='major_landmark')-Number(a.tier==='major_landmark') ||
    (b.lod0?.vertices??0)-(a.lod0?.vertices??0) || b.defects.length-a.defects.length || a.id.localeCompare(b.id);
}

function paths(row) {
  if(!row.writePaths?.length) throw Error('Missing write set: '+row.id);
  const result=[...new Set(row.writePaths.map(path=>posix.normalize(path.replaceAll('\\','/'))))].sort();
  if(result.some(p=>!p.startsWith('src/content/packs/') || !p.endsWith('.js'))) throw Error('Unsafe write set: '+row.id);
  return result;
}

export function summaryOf(rows) {
  const severity=Object.fromEntries(levels.map(l=>[l,{findings:0,assets:0,highest:0}]));
  const categories={},codes={};
  for(const row of rows) {
    const group=categories[row.category]??={assets:0,flagged:0,P0:0,P1:0,P2:0};
    group.assets++;
    if(!row.defects.length) continue;
    group.flagged++;
    severity[levels[priority(row)]].highest++;
    for(const l of new Set(row.defects.map(d=>d.severity))) severity[l].assets++;
    for(const d of row.defects) {
      group[d.severity.slice(0,2)]++;
      severity[d.severity].findings++;
      codes[d.code]=(codes[d.code]||0)+1;
    }
  }
  return {assets:rows.length,flagged:rows.filter(r=>r.defects.length).length,severity,categories,codes};
}

/** Reserve entire packs and shared paths, including case aliases on macOS. */
export function makeSchedule(scan,includePolish=false) {
  const groups=new Map(),queue=[],waves=[],ids=new Set();
  const selected=scan.rows.filter(row=>!row.replacement && priority(row)<(includePolish?3:2)).sort(compare);
  for(const row of selected) {
    if(ids.has(row.id)) throw Error('Duplicate job: '+row.id);
    ids.add(row.id);
    const writePaths=paths(row),key=JSON.stringify([row.packId,writePaths,priority(row),seatLimit(row)]);
    let job=groups.get(key);
    if(!job || job.entries.length>=seatLimit(row)) {
      job={packId:row.packId,writePaths,entries:[]};
      groups.set(key,job);
      queue.push(job);
    }
    const {id,name,category,tier,lod0,lod1,shell,defects}=row;
    job.entries.push({id,name,category,tier,lod0,lod1,shell,defects});
  }
  while(queue.length) {
    const occupied=new Set(),packs=new Set(),assignments=[],wave=waves.length+1;
    for(let i=0;i<queue.length && assignments.length<10;) {
      const job=queue[i],normalized=job.writePaths.map(p=>p.normalize('NFC').toLowerCase());
      if(packs.has(job.packId) || normalized.some(p=>occupied.has(p))) {i++;continue;}
      normalized.forEach(p=>occupied.add(p));
      packs.add(job.packId);
      queue.splice(i,1);
      assignments.push({wave,agent:'Carbon-'+String(assignments.length+1).padStart(2,'0'),...job});
    }
    waves.push({wave,assignments});
  }
  const replacements=scan.rows.filter(r=>r.replacement).map(r=>({id:r.id,system:r.replacement}))
    .sort((a,b)=>a.id.localeCompare(b.id));
  return {version:'3.2',replacements,mode:scan.mode,selection:scan.selection,severity:scan.severity,
    includePolish,scanned:scan.rows.length,skipped:scan.skipped.length,scheduled:ids.size,
    maxEntries:4,maxAgents:10,waves};
}

export function brief(scan,schedule,scheduleName) {
  const {rows,mode,selection}=scan,stats=summaryOf(rows);
  const lines=['# V3.2 校准扫描清单','',
    '范围 '+(selection.waves?'Wave '+selection.waves:'当前 V3')+'，'+mode+'。筛选 '+
      [...scan.severity,selection.pack,selection.entry,selection.category].filter(Boolean).join(' / ')+'。',
    '已测 '+stats.assets+' 件，未升级跳过 '+scan.skipped.length+' 件，有记录 '+stats.flagged+' 件。排入 '+schedule.scheduled+
      ' 件，共 '+schedule.waves.length+' 波。','',
    '引擎或数据分流 '+schedule.replacements.length+' 件（只记 P2 路由，任何模式均不派体素返修）。建筑 shell 为运行时中、远档候选，lod1 为画廊数据。', '',
    '每条记录只计一个最高严重度。涉及资产可跨级，按最高级归类的资产互斥。P2 单独成单'+
      (schedule.includePolish?'已开启。':'已关闭，同件附带的 P2 仍供复核。'),'',
    '| 等级 | 记录 | 涉及资产 | 按最高级归类 |','|---|---:|---:|---:|'];
  for(const [level,v] of Object.entries(stats.severity)) lines.push('| '+[level,v.findings,v.assets,v.highest].join(' | ')+' |');
  lines.push('','| 类别 | 已测 | 有记录 | P0 | P1 | P2 |','|---|---:|---:|---:|---:|');
  for(const [name,v] of Object.entries(stats.categories)) lines.push('| '+[name,...Object.values(v)].join(' | ')+' |');
  lines.push('','## 检出项','');
  for(const [code,n] of Object.entries(stats.codes).sort((a,b)=>b[1]-a[1])) lines.push('- '+code+' × '+n);
  lines.push('','## 优先复核','','| 资产 | 最高级 | LOD0 / LOD1 顶点 | 问题 |','|---|---|---:|---|');
  const flagged=rows.filter(r=>r.defects.length).sort(compare);
  const highlights=new Set([...flagged.slice(0,12),...flagged.filter(r=>
    r.defects.some(d=>d.metric?.roofOnly || d.code==='mirrored_exterior_repetition' ||
      d.code==='mechanical_detail_review' && r.tier==='major_landmark'))]);
  for(const r of highlights) lines.push('| '+[r.id,levels[priority(r)].slice(0,2),
    (r.lod0?.vertices??'缺失')+' / '+(r.lod1?.vertices??'未测'),r.defects.map(d=>d.code).join('、')].join(' | ')+' |');
  lines.push('','## 波次','');
  for(const w of schedule.waves) {
    lines.push('### 第 '+w.wave+' 波','');
    for(const a of w.assignments) lines.push('- '+a.agent+' '+a.packId+' × '+a.entries.length+'，首件 '+a.entries[0].id);
    lines.push('');
  }
  if(!Object.values(selection).some(Boolean) && !schedule.includePolish) {
    lines.push('## 交接','','以上是扫描器的基础分组，唯一执行顺序见 [Session 2 总派工](SESSION2_FINAL_POLISH_DISPATCH.md)。禁止把两份波次叠加执行。','');
    return lines.join('\n');
  }
  lines.push('## 发给 Session 2','', '~~~text',
    '读取 '+scheduleName+' 与 docs/voxel_v3_skills/00_CORE_VOXEL_V3_AND_ADMISSION_STANDARD.md，按每条 skillRef 打开分类规范。',
    '等原制作波次合并后开始。按 wave 顺序执行，波内每个 Carbon 只改自己 writePaths 内分配的 entries。共享文件跨波串行，遇到新增共用依赖先重排。',
    '逐件按 metric、threshold、fixActionZh 修正，先 P0 后 P1，附带 P2 一并复核。保留 ID、交互、预算版、原导出和 Tier A。禁止通过修改门槛或空元数据消警。',
    '每件跑 npm run eng:v3-admission -- --entry ID --strict-v3 和 npm run eng:v3-scan -- --entry ID --json。整波跑 npm run eng:packs，复测两级模型并交前后数据、三视图、剖切或动作证据。',
    '建筑、生物、整套穿戴、车辆、家具、复杂件和 P0 各自独占一席，普通植被最多两件，简单小件最多四件。按 Skill 15 交四面实拍，运行 npm run eng:architecture -- --entry ID --review captures。',
    '坡差是中心放置风险，机械项需要逐面看图。缓冲批次只估算单遍提交。复测 30 栋街区和地形接缝后再判生产通过。',
    '~~~','');
  return lines.join('\n');
}
