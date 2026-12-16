const headings = {tracked:'正在追踪',active:'进行中',offered:'待接委托',leads:'线索',archive:'往事'};
const badges = {completed:'已完成',expired:'已过期',declined:'已婉拒'};
const sources = {board_notice:'告示',rumor_overhear:'传闻',npc_hail:'邀约',object_inspect:'勘查',
  ambush_encounter:'遇袭',environmental_event:'现场',hidden_unique_trigger:'见闻',courier_followup:'来信'};

function timeText(row) {
  const hours = row.remainingHours;
  return Number.isFinite(hours) ? '余 '+Math.ceil(hours*10)/10+' 小时' : row.urgencyLabelZh;
}

export function renderQuestTracker(row, escape) {
  if (!row) return '';
  const details = [row.seriesBadgeZh,timeText(row)].filter(Boolean).join('　');
  return '<strong>'+escape(row.title)+'</strong>　'+escape(row.objectiveZh)+
    '<small>'+escape([row.compassHintZh,details].filter(Boolean).join('　'))+'</small>';
}

/** Use the existing codex typography and escaping boundary, including for restored saves. */
export function renderSeedJournal(groups, escape) {
  if (!groups) return '';
  function item(row, key) {
    const actions = [];
    function action(id,label) {
      actions.push('<button type="button" class="seed-journal-action" data-seed-action="'+id+
        '" data-seed-id="'+escape(row.questId)+'">'+label+'</button>');
    }
    if (key === 'tracked') {
      action('untrackQuest','取消追踪');
      if (groups.active.length) action('cycleTrackedQuest','下一个');
    }
    if (key === 'active') action('trackQuest','追踪');
    if (key === 'offered' || key === 'leads') {
      if (key === 'offered') action('acceptQuest','接受');
      else action('promoteLeadToActive','追查线索');
      if (!row.deferred) action('deferQuest','稍后再看');
      if (row.canDecline) action('declineQuest','婉拒');
    }
    const badge = badges[row.status] || (row.deferred?'已暂缓':sources[row.discoveryMode]);
    const summary = row.journalZh || row.sourceSummaryZh;
    const detail = [row.seriesBadgeZh,row.compassHintZh || row.regionLabelZh,
      row.status === 'active' && timeText(row),row.rewardNameZh].filter(Boolean).join('　');
    return '<article class="v13-quest-clean-item"><div class="v13-quest-clean-head">'+
      '<span class="v13-quest-clean-title">'+escape(row.title)+'</span>'+
      '<span class="v13-quest-clean-badge">'+escape(badge)+'</span></div>'+
      (row.objectiveZh?'<strong>'+escape(row.objectiveZh)+'</strong>':'')+
      '<div class="seed-journal-text">'+escape(summary)+'</div>'+
      '<div class="v13-quest-clean-meta">'+escape(detail)+'</div>'+actions.join('')+'</article>';
  }
  const stories=(groups.storylines??[]).map(story=>{
    const arcs=story.arcs.map(arc=>{
      const pages=arc.rows.map(row=>{
        const note=row.journalZh || row.sourceSummaryZh || row.objectiveZh;
        return '<p><strong>'+escape(row.title??'')+'</strong>'+(note?'　'+escape(note):'')+'</p>';
      }).join('');
      return '<section><h4>'+escape(arc.titleZh)+'</h4>'+pages+'</section>';
    }).join('');
    return '<details><summary>'+escape(story.titleZh)+(story.state==='finished'?'　已完结':'　进行中')+
      '</summary>'+arcs+'</details>';
  }).join('');
  return (stories?'<section><h3 class="forge-title">剧情</h3>'+stories+'</section>':'')+Object.entries(headings).map(([key,label])=>{
    if (!groups[key].length) return '';
    const rows = groups[key].map(row=>item(row,key)).join('');
    if (key === 'archive') return '<details><summary>'+label+' ('+groups.archive.length+')</summary>'+rows+'</details>';
    return '<section><h3 class="forge-title">'+label+'</h3>'+rows+'</section>';
  }).join('');
}
