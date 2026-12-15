import { getFixedHubSitePlan } from '../../../world/FixedHubSitePlans.js';
import { questHeading } from './QuestTopology.js';
import { requireText } from './QuestVoice.js';

const initial = new Map([
  ['board_notice','offered'], ['rumor_overhear','lead'], ['npc_hail','offered'],
  ['object_inspect','lead'], ['ambush_encounter','active'], ['environmental_event','active'],
  ['hidden_unique_trigger','active'], ['courier_followup','offered'],
]);
const guidance = ['exact_anchor','region_hint','fuzzy_mystery'];
const labels = {wilderness:'荒野', deepwell:'深井'};
export const regionLabel = id => getFixedHubSitePlan(id)?.nameZh ?? labels[id] ?? '附近';

export function validateDiscovery(spec, {shape,check,prose,bounded}) {
  if (spec === undefined) return;
  shape(spec, 'mode', 'guidanceMode canDecline sourceSummaryZh reofferHours onInspect previewMode');
  check(initial.has(spec.mode), 'Unknown discovery mode');
  const result = discoveryPolicy({discoverySpec:spec});
  check(spec.guidanceMode === undefined || guidance.includes(spec.guidanceMode), 'Invalid guidanceMode');
  check(spec.mode !== 'hidden_unique_trigger' || result.guidanceMode === 'fuzzy_mystery', 'Hidden guidance must be fuzzy');
  check(spec.canDecline === undefined || typeof spec.canDecline === 'boolean', 'Invalid canDecline');
  check(!spec.canDecline || result.status !== 'active', 'Cannot decline automatic events');
  if (spec.onInspect !== undefined)
    check(spec.mode === 'object_inspect' && ['active','lead'].includes(spec.onInspect), 'Invalid inspection');
  if (spec.previewMode !== undefined)
    check(spec.mode === 'object_inspect' && ['board_notice','npc_hail','courier_followup','rumor_overhear'].includes(spec.previewMode),
      'Invalid preview source');
  if (spec.sourceSummaryZh !== undefined) {
    prose(spec.sourceSummaryZh);
    requireText(spec.sourceSummaryZh,4,120,'sourceSummaryZh');
  }
  if (spec.reofferHours !== undefined) {
    check(result.canDecline, 'Reoffer requires a declinable offer');
    bounded(spec.reofferHours,1,8760);
  }
}

/** Old callers report a completed world trigger. Exploration can first report
 * a notice about an inspectable object, before the player chooses to pursue it. */
export function discoveryPolicy(q, {previewDiscovery=false}={}) {
  const spec = q.discoverySpec ?? {};
  const scarce = ['unique_scenario','mythic_omen'].includes(q.tier);
  const mode = (previewDiscovery && spec.previewMode) || spec.mode ||
    (scarce ? 'hidden_unique_trigger' : 'environmental_event');
  const status = mode === 'object_inspect' ? spec.onInspect ?? 'lead' : initial.get(mode);
  const guidanceMode = spec.guidanceMode ?? (mode === 'hidden_unique_trigger' ? 'fuzzy_mystery' :
    mode === 'board_notice' ? 'exact_anchor' : 'region_hint');
  return {mode,status,guidanceMode,canDecline:spec.canDecline ?? (status === 'offered')};
}

/** The source is fixed when discovered. Accepting in a different town must not move the NPC. */
export function discoveryRecord(q, instance, ctx, sourceSummaryZh) {
  const {mode,status,guidanceMode,canDecline} = discoveryPolicy(q,ctx);
  const summary = sourceSummaryZh ?? q.discoverySpec?.sourceSummaryZh ?? q.title;
  requireText(summary,1,160,'sourceSummaryZh');
  return {questId:q.id,instance,title:q.title,status,discoveryMode:mode,guidanceMode,canDecline,
    sourceSummaryZh:summary,discoveredHour:ctx.hour,regionId:ctx.regionId,
    ...questHeading(q,null)};
}

export function stageRegion(run, stage) {
  const anchor = run.q.scenes.find(s=>s.id===stage.scene)?.anchor;
  return ['glade','private_trail'].includes(anchor) ? 'wilderness' : run.region;
}

/** Project the current step only. Exact directions require a known anchor in this region. */
export function projectTracker(row, run, ctx) {
  const {questId,title,status,discoveryMode,guidanceMode,urgencyLabelZh,deadlineHour} = row;
  const stage = run.q.stages.find(s=>s.id===run.stage);
  const regionId = stageRegion(run,stage), regionLabelZh = regionLabel(regionId);
  const anchor = run.anchors[stage.scene];
  let compassHintZh = '前往'+regionLabelZh;
  if (guidanceMode === 'fuzzy_mystery') compassHintZh = '循着已找到的线索继续调查';
  else if (guidanceMode === 'exact_anchor' && anchor && regionId === ctx.regionId) {
    const {x,z} = anchor;
    compassHintZh = regionLabelZh+' '+Math.round(x)+'，'+Math.round(z);
    if (ctx.position) compassHintZh += '　距此'+Math.round(Math.hypot(ctx.position.x-x,ctx.position.z-z))+' 米';
  }
  const hud = {questId,title,status,discoveryMode,objectiveZh:stage.objectiveZh ?? title,
    guidanceMode,regionId,regionLabelZh,compassHintZh};
  if (row.seriesId) hud.seriesBadgeZh = row.seriesTitleZh+' '+row.chapterIndex+'/'+row.totalChapters;
  if (urgencyLabelZh) hud.urgencyLabelZh = urgencyLabelZh;
  if (Number.isFinite(deadlineHour)) hud.remainingHours = Math.max(0,deadlineHour-ctx.hour);
  return hud;
}
