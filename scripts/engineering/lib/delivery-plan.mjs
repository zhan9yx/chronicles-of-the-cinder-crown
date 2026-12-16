import { sha } from './intake-catalog.mjs';
import { seatLimit } from './production-load.mjs';

const key=s=>typeof s==='string' && /^[A-Za-z0-9_-]+$/.test(s);
const distinct=a=>Array.isArray(a) && a.length && a.every(key) && a.length===new Set(a).size;

// One per-session plan, not a list of candidates. A partial shipment can
// contain only a complete prefix of waves. Never carry over a stray entry.
export function shipment(plan,manifest) {
  const waves=plan?.waves, actual=manifest?.waves;
  if (!key(plan?.session) || plan.session!==manifest?.session || !Array.isArray(waves) || !waves.length ||
      !Array.isArray(actual) || !actual.length || actual.length>waves.length)
    throw Error('Invalid session or wave count');
  const seen=new Set(), names=new Set(), selection=[];
  for (const [i,w] of waves.entries()) {
    if (!key(w.id) || names.has(w.id) || !Array.isArray(w.entries) || !distinct(w.entries.map(e=>e.id)))
      throw Error('Invalid or repeated wave '+w.id);
    names.add(w.id);
    if (new Set(w.entries.map(e=>e.owner)).size>4) throw Error('Too many writers in '+w.id);
    for (const e of w.entries) {
      if (!key(e.owner) || seen.has(e.id) || !key(e.packId)) throw Error('Missing owner or duplicate assignment '+e.id);
      seen.add(e.id);
    }
    if (i>=actual.length) continue;
    const a=actual[i];
    if (a.id!==w.id || !distinct(a.ids) || a.ids.length!==w.entries.length || w.entries.some(e=>!a.ids.includes(e.id)))
      throw Error('Manifest drift '+w.id);
    selection.push(...w.entries.map(e=>({...e,wave:w.id})));
  }
  return selection;
}

export function deliveryPlan(plan,manifest,inventory,jobs=[]) {
  const selection=shipment(plan,manifest), packets=[], blockers=[], items=[];
  const entries=new Map(inventory.assets.map(a=>[a.id,a])), owners=new Map();
  for (const {id,owner,packId,wave} of selection) {
    const row=entries.get(id);
    if (!row || row.packId!==packId || row.system) throw Error('Unknown, misrouted or nonphysical asset '+id);
    const job=jobs.find(j=>j.targetId===id);
    const complexWork=!!job || row.failed || row.ports?.length ||
      row.builds.some(l=>l.channels?.length || l.motion?.length || l.water || !l.vertices);
    const tier=row.kind===1?'small_prop':row.category==='flora'?'flora':'complex';
    const limit=seatLimit({id,tier,complexWork,defects:[],lod0:row.builds[0]});
    const seat=wave+'/'+owner;
    const load=owners.get(seat) ?? {count:0,packId,tier,limit};
    load.limit=Math.min(load.limit,limit);
    if (++load.count>load.limit || packId!==load.packId || tier!==load.tier)
      throw Error('Seat overloaded or mixed '+seat);
    owners.set(seat,load);
    if (row.failed || row.builds.length!==2 || !row.builds.every((l,i)=>l.lod===i && l.digest))
      blockers.push({id,findings:row.findings});
    const checks=['ground_contact','functional_inventory','material_fit','lod_consistency'];
    if (row.kind===0) checks.push('apertures','street_return','balcony_reach','attachment_contact');
    if (row.kind===3) checks.push('stance','species_actions','joint_clearance');
    if (row.kind===5) checks.push('mount_fit');
    const requiredChecks=[...new Set([...checks,...(job?.requiredChecks??[]),
      ...(row.ports ?? []).map(p=>'use_'+p.id),
      ...row.findings.filter(f=>f.severity==='inspect').map(f=>f.code)])];
    const requiredSequences=[...new Set([...(job?.requiredSequences??[]),
      ...(row.kind===3?['idle','walk','attack']:[]),
      ...(row.builds.some(l=>l.water)?['water']:[]),
      ...(row.builds.some(l=>l.channels?.includes('clothParts'))?['wind']:[]),
      ...row.builds.flatMap(l=>l.motion?.map(p=>p.node)??[])])];
    const packet=JSON.stringify({id,packId,wave,fingerprint:row.fingerprint,builds:row.builds})+'\n';
    const assetDigest=sha(packet);
    packets.push({id,packet});
    const seats=[...new Set(['hydrogen',...(job?.seats??[]),...(row.kind===0?['WP-13K']:[])])];
    items.push({annotationId:job?.annotationId ?? 'intake_'+id,targetId:id,packId,owner,assetDigest,
      preReview:'local_hydrogen',seats,requiredChecks,
      ...(row.architecture?{architectureDigest:sha(JSON.stringify(row.architecture))}:{}),...(requiredSequences.length?{requiredSequences}:{}),
      verify:job?.verify ?? '核对双档、接地、用途与交互清单，每项实测并附同场截图。'});
  }
  return {queue:{version:3,batchId:plan.session,sourceSha256:sha(JSON.stringify([plan,manifest])),items},packets,blockers};
}
