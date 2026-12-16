import { complexCell } from '../../../src/world/architecture/ComplexPlan.js';
import { desktopProfiles } from '../../../src/core/asset_runtime/DesktopRenderBudgetManager.js';

const text=s=>typeof s==='string' && !!s.trim();
const digest=s=>typeof s==='string' && /^[0-9a-f]{64}$/.test(s);
const array=a=>Array.isArray(a)?a:[];
const key=(...parts)=>JSON.stringify(parts);
const passed=row=>row?.status==='passed';
const mm=v=>Math.round(v*1000);
const positive=v=>Number.isFinite(v) && v>0;

function decode(s,n) {
  if (typeof s!=='string') return [];
  try {
    const parts=JSON.parse(s);
    if (Array.isArray(parts) && parts.length===n && JSON.stringify(parts)===s) return parts;
  } catch { /* Handled as a mismatched address below. */ }
  return [];
}

// The coverage proof is sparse. Validate each supplied address against the
// plan, then compare unique counts. Never expand a missing tower into cells.
function placements(plan,rows,siteId,report) {
  const cells=new Map(),modules=new Map();
  for (const r of rows) {
    const {cellId,moduleId,lod}=r;
    const [site,pid,group,...index]=decode(cellId,6);
    let cell;
    try { cell=complexCell(plan,group,index,{siteId,seed:1,pin:moduleId}); }
    catch { report('invalid_address',cellId,true); continue; }
    if (site!==siteId || pid!==plan.id || cell.id!==cellId || cell.module!==moduleId ||
        r.interfaceId!==cell.interfaceId || ![0,1].includes(lod) || !digest(r.digest) || !text(r.sourcePath)) {
      report('wrong_binding',cellId,true);
      continue;
    }
    const binding=key(r.digest,r.sourcePath);
    if (modules.has(moduleId) && modules.get(moduleId)!==binding) report('changed_module',moduleId,true);
    modules.set(moduleId,binding);
    if (!cells.has(cellId)) {
      const min=cell.position.map((v,i)=>mm(v-(i===1?0:cell.sizeM[i]/2)));
      const max=min.map((v,i)=>v+mm(cell.sizeM[i]));
      cells.set(cellId,{min,max,cell,lods:new Map(),neighbors:new Map()});
    }
    const record=cells.get(cellId);
    if (record.lods.has(lod) || record.cell.module!==moduleId) report('conflicting_cell',cellId,true);
    record.lods.set(lod,r);
    if (r.status!==undefined && !passed(r) || !passed(r.walk) || !passed(r.access) ||
        !array(r.attachments).length || !r.attachments.every(passed)) {
      report('missing_survey',cellId,[r,r.walk,r.access,...array(r.attachments)].some(a=>a?.status==='failed'),{lod});
    }
  }
  if (cells.size!==plan.count) report('missing_cells',plan.id,false,{required:plan.count,observed:cells.size});
  else for (const {id} of plan.modules) if (!modules.has(id)) report('missing_module_survey',id);
  for (const {cell,lods} of cells.values()) {
    if (lods.size!==2) report('missing_lod',cell.id);
    else if (lods.get(0).solid!==lods.get(1).solid ||
      key(...array(lods.get(0).targets).slice().sort())!==key(...array(lods.get(1).targets).slice().sort())) {
      report('changed_targets',cell.id,true);
    }
  }
  return cells;
}

// Match opposite planes in integer millimetres, requiring positive overlap on
// both other axes. A coincident corner can never justify an inter-cell route.
function checkSeams(cells,report) {
  for (let axis=0;axis<3;axis++) {
    const starts=new Map();
    for (const c of cells.values()) {
      const plane=c.min[axis];
      if (!starts.has(plane)) starts.set(plane,[]);
      starts.get(plane).push(c);
    }
    for (const a of cells.values()) for (const b of starts.get(a.max[axis])??[]) {
      if (a.min.some((v,i)=>i!==axis && (v>=b.max[i] || b.min[i]>=a.max[i]))) continue;
      a.neighbors.set(b.cell.id,axis);
      b.neighbors.set(a.cell.id,axis);
    }
  }
  for (const {cell,neighbors,lods} of cells.values()) for (const [lod,row] of lods) {
    const missing=new Map(neighbors);
    for (const seam of array(row.seams)) {
      if (!missing.has(seam.other) || missing.get(seam.other)!==seam.axis) report('wrong_seam',cell.id,true,{lod});
      else {
        missing.delete(seam.other);
        if (!passed(seam)) report('unverified_seam',cell.id,seam.status==='failed',{lod,axis:seam.axis});
      }
    }
    if (missing.size) report('missing_seam',cell.id,false,{lod,count:missing.size});
  }
}

function checkRoutes(plan,cells,siteId,journeys,report) {
  const streets=new Set(plan.streets.map(({group,index,port})=>key(key(siteId,plan.id,group,...index),port)));
  for (const lod of [0,1]) {
    const entries=journeys.filter(j=>j.lod===lod);
    if (entries.length!==1) {
      report('missing_or_duplicate_journey',plan.id,entries.length>1,{lod});
      continue;
    }
    const [j]=entries;
    if (!passed(j)) report('journey',plan.id,j.status==='failed',{lod});
    const targets=new Set(),edges=new Set(),portals=new Set();
    for (const {cell,lods} of cells.values()) {
      const r=lods.get(lod);
      if (!r) continue;
      const ports=array(r.targets);
      if (r.solid===true) {
        if (ports.length || [...streets].some(k=>decode(k,2)[0]===cell.id)) report('blocked_target',cell.id,true);
        continue;
      }
      if (!ports.length || !ports.every(text)) report('missing_targets',cell.id);
      for (const port of ports) targets.add(key(cell.id,port));
    }
    function endpoint(value) {
      const [id,port]=decode(value,2);
      return text(port) && cells.has(id) && cells.get(id).lods.get(lod)?.solid!==true ? id : null;
    }
    // ComplexSite.travel emits bare directed edge pairs and one measured
    // proof for both directions through an opening. Interior edges are
    // covered by the cell's own access survey.
    for (const proof of array(j.proofs)) {
      const {from,to}=proof.edge??{};
      if (!passed(proof) || !endpoint(from) || !endpoint(to)) {
        report('invalid_portal',plan.id,proof.status!=='unverified',{lod});
        continue;
      }
      portals.add(key(from,to));
      portals.add(key(to,from));
    }
    for (const edge of array(j.edges)) {
      const a=endpoint(edge.from),b=endpoint(edge.to);
      if (edge.status!==undefined && !passed(edge) || !a || !b || a!==b &&
          (!cells.get(a).neighbors.has(b) || !portals.has(key(edge.from,edge.to)))) {
        report('invalid_edge',edge.from,true,{lod});
      } else edges.add(key(edge.from,edge.to));
    }
    function connected(steps) {
      return steps.length>=2 && steps.every((v,i)=>!i || edges.has(key(steps[i-1],v)));
    }
    for (const {target,outbound,returning} of array(j.paths)) {
      if (!targets.delete(target) || !connected(array(outbound)) || !connected(array(returning)) ||
          !streets.has(outbound[0]) || outbound.at(-1)!==target ||
          returning[0]!==target || !streets.has(returning.at(-1))) report('broken_route',target,true,{lod});
    }
    if (!array(j.paths).length || targets.size) report('missing_paths',plan.id,false,{lod,count:targets.size});
    if (!array(j.transitions).length || j.transitions.some(t=>!passed(t) || !edges.has(key(t.from,t.to)))) {
      report('missing_residency',plan.id,array(j.transitions).some(t=>t.status==='failed'),{lod});
    }
    const save=j.restore;
    if (!passed(save) || !cells.has(save.before) || save.before!==save.after) {
      report('wrong_restore',plan.id,!!save && save.status!=='unverified',{lod});
    }
  }
}

function checkCosts(plan,costs,report) {
  for (const profile of ['low','balanced']) {
    const rows=costs.filter(c=>c.profile===profile);
    if (rows.length!==1) {
      report('missing_or_duplicate_profile:'+profile,plan.id,rows.length>1);
      continue;
    }
    const [r]=rows;
    if (r.scope!=='frame' || r.cells!==plan.count) report('not_whole_frame',profile,true);
    if (r.status!==undefined && !passed(r)) report('cost_trace',profile,r.status==='failed');
    if (!text(r.hardware) || array(r.resolution).length!==2 ||
        !r.resolution.every(v=>Number.isSafeInteger(v) && v>0) || !positive(r.entryPeakMs) ||
        !Number.isSafeInteger(r.residentDeltaBytes) ||
        ![r.cpuMs,r.gpuMs,r.frameMs].every(t=>positive(t?.p50) && positive(t.p95) && t.p95>=t.p50)) {
      report('missing_device_trace',profile);
    }
    for (const k of ['vertices','triangles','calls','shadows','rigs','bytes']) {
      const cap=r.caps?.[k], observed=r.peak?.[k];
      if (![cap,observed].every(v=>Number.isSafeInteger(v) && v>=0) ||
          (observed===0 && !['shadows','rigs'].includes(k))) report('missing_peak:'+k,profile);
      else if (cap>desktopProfiles[profile][k] || observed>cap) report('over_budget:'+k,profile,true,{cap,observed});
    }
    if (r.frameMs?.p95>16.7) report('frame_time',profile,true,{p95:r.frameMs.p95});
  }
}

function checkViews(plan,captures,report) {
  const seen=new Set(),sessions=new Map();
  for (const c of captures) {
    if (!digest(c.sha256) || ![0,1].includes(c.lod) || ![c.path,c.scene,c.device,c.view].every(text) ||
        !array(c.subjects).includes(plan.id)) {
      report('invalid_view',plan.id,true);
      continue;
    }
    if (seen.has(c.sha256)) report('reused_capture',plan.id,true);
    seen.add(c.sha256);
    const session=key(c.scene,c.device);
    if (!sessions.has(session)) sessions.set(session,new Set());
    sessions.get(session).add(c.view+'_'+c.lod);
  }
  const needed=['overview_0','section_0','near_0','near_1','backlight_0','night_0'];
  if (![...sessions.values()].some(views=>needed.every(v=>views.has(v)))) report('missing_views',plan.id);
}

/** One survey per cell and LOD, one journey per LOD and one cost trace per
 * profile. All rows carry planId/revision/siteId. A seam is {other,axis,status},
 * a target is a local port. Paths use JSON [cellId, port] endpoint keys.
 * The CLI additionally checks actual artifact bytes and independent signoff.
 */
export function checkComplexEvidence({plan,surveys=[],journeys=[],costs=[],captures=[]}) {
  if (![surveys,journeys,costs,captures].every(Array.isArray)) throw TypeError('Expected evidence lists');
  const findings=[];
  let status='passed';
  function report(code,subjectId,failed=false,measured) {
    findings.push({code,subjectId:subjectId??plan.id,...(measured?{measured}:{})});
    if (status!=='failed') status=failed?'failed':'unverified';
  }
  const siteId=surveys[0]?.siteId;
  for (const r of [...surveys,...journeys,...costs]) {
    if (!text(siteId) || r.siteId!==siteId || r.planId!==plan.id || r.revision!==plan.revision) {
      report('wrong_site_or_revision',r.cellId??plan.id,true);
    }
  }
  const cells=placements(plan,surveys,siteId,report);
  checkSeams(cells,report);
  checkRoutes(plan,cells,siteId,journeys,report);
  checkCosts(plan,costs,report);
  checkViews(plan,captures,report);
  return {status,findings};
}
