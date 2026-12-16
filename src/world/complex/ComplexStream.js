import { planResidency } from './Residency.js';
import { cellBounds } from './BoundaryPairs.js';
import { createCellLeases } from './CellLeases.js';
import { assembleSector } from '../../core/asset_runtime/MonumentalModularAssembler.js';
import { planComplexBatches } from '../../core/asset_runtime/complex/BatchPlan.js';
import { measureProxyCost } from '../../core/asset_runtime/complex/ProxyCost.js';
import { desktopProfiles } from '../../core/asset_runtime/DesktopRenderBudgetManager.js';

function distance(cell,focus) {
  const {minM,maxM}=cellBounds(cell);
  return Math.hypot(...minM.map((v,i)=>Math.max(v-focus[i],focus[i]-maxM[i],0)));
}

// The view provider supplies a bounded local interest box. Collision and
// dynamic objects use individual leases; static surfaces share sector leases.
// A failed admission or a slow import never opens a partially loaded door.
export function createComplexStream(site,ports) {
  const {library,materials,scene,acquire,sectorM,caps}=ports;
  const frameCaps={...desktopProfiles.balanced,...ports.frameCaps};
  if (!scene?.isObject3D || !materials?.get || typeof acquire!=='function' || !(library instanceof Map))
    throw TypeError('Missing complex scene ports');
  const revision=site.plan.revision;
  let previous=[],jobs,disposed=false,epoch=0;
  const leases=createCellLeases({acquire:request=>jobs.get(request.id)(request)});
  const current=()=>previous.map(row=>({...row}));

  function invalidate() {
    epoch++;
    leases.cancel();
  }

  async function update(view) {
    if (disposed) return {ok:false,reason:'disposed'};
    const generation=++epoch;
    const {box,focus,visible,occupied,pinned}=view;
    if (!Array.isArray(focus) || focus.length!==3 || !focus.every(Number.isFinite))
      throw TypeError('Missing world focus');
    const cells=box?site.query(box).map(site.worldCell):[];
    const distances=new Map(cells.map(cell=>[cell.id,distance(cell,focus)]));
    const {requests,blocked}=planResidency({cells,distances,visible,occupied,pinned,previous,caps});
    if (blocked.length) {
      // Supersede any in-flight move without evicting the previous safe set.
      leases.cancel();
      return {ok:false,reason:'blocked',blocked};
    }
    const selected=new Map(requests.map(r=>[r.id,r.lod]));
    const {batches,dynamic}=planComplexBatches({cells,lodById:selected,library,sectorM,revision});
    const byId=new Map(cells.map(c=>[c.id,c]));
    const moving=new Map(dynamic.map(d=>[d.id,d]));
    const load=[];
    jobs=new Map();
    for (const batch of batches) {
      const {module,lod,digest,channel}=batch;
      const id='sector/'+batch.key;
      load.push({id,module,lod,digest,channel,revision,interior:false});
      jobs.set(id,()=>assembleSector(batch,library,materials));
    }
    for (const r of requests) {
      if (!r.interior && !moving.has(r.id)) continue;
      const {digest,channel}=library.get(r.module)[r.lod];
      const cell=byId.get(r.id),parts=moving.get(r.id);
      load.push({...r,revision,digest,channel});
      jobs.set(r.id,request=>acquire({request,cell,parts}));
    }
    let report;
    const job=leases.sync(load,entries=>{
      if (generation!==epoch) return false;
      const roots=entries.map(e=>e.root);
      if (new Set(roots).size!==roots.length || roots.some(r=>!r?.isObject3D || (r.parent && r.parent!==scene)))
        throw TypeError('Invalid leased root');
      const background=ports.otherRoots();
      report=measureProxyCost({roots:[...background,...roots],
        caps:{residentBytes:frameCaps.bytes,...frameCaps}});
      if (entries.length && report.exceeded.length) return false;
      // Publish in the same synchronous turn as the lease swap. An awaiting
      // caller can be superseded before its continuation gets to run.
      for (const root of roots) if (root.parent!==scene) scene.add(root);
      previous=requests;
      return true;
    });
    jobs=null;
    const result=await job;
    if (generation!==epoch) return {ok:false,reason:'superseded'};
    if (!result.ok) return {...result,report};
    return {ok:true,requests:current(),report};
  }

  function dispose() {
    if (disposed) return;
    disposed=true;
    epoch++;
    previous=[];
    jobs=null;
    leases.dispose();
  }
  return {update,current,invalidate,dispose};
}
