import { readComplexPlan } from '../world/architecture/ComplexPlan.js';
import { createComplexSite } from '../world/complex/ComplexSite.js';
import { createComplexStream } from '../world/complex/ComplexStream.js';
import { readDormantSite, restoreSiteChanges } from '../world/complex/SiteChanges.js';
import { computeCanonicalStateHash } from '../network/WireProtocol.js';

// Only trusted session ports supply pre-reviewed modules and measured grids.
// Neither a layout study nor a saved room reference can authorise a building.
function open(config,seed,snapshot) {
  const {spec,siteId,transform,sample,protectedAreas,review,measure,interest}=config;
  const plan=readComplexPlan(spec);
  const result=createComplexSite({siteId,seed,plan,transform,sample,protectedAreas,snapshot});
  if (!result.ok) throw Error('Complex site '+siteId+': '+result.reason);
  const {site}=result;
  const verified=site.survey.status==='passed' && review?.status==='passed' &&
    /^[0-9a-f]{64}$/.test(review.reviewDigest) && Array.isArray(review.findings) && !review.findings.length &&
    review.planId===plan.id && review.siteId===siteId && review.revision===plan.revision &&
    review.planDigest===computeCanonicalStateHash(plan) &&
    plan.modules.every(({id})=>{
      const levels=config.library?.get(id),digests=review.digests?.[id];
      return Array.isArray(levels) && levels.length===3 && Array.isArray(digests) && digests.length===3 &&
        [0,1,2].every(i=>/^[0-9a-f]{64}$/.test(levels[i]?.digest) &&
          levels[i].digest===digests[i] && digests[i]===digests[0]);
    });
  if (!verified || typeof measure!=='function' || typeof interest!=='function' ||
      typeof config.otherRoots!=='function')
    throw Error('Unverified complex '+siteId);
  const routes=site.travel(measure(site));
  if (routes.status!=='passed' || routes.findings.length || !routes.paths.length)
    throw Error('Unverified complex routes '+siteId);
  // Pin this generation. A hot-replaced library must re-enter through restore
  // with its own review instead of borrowing the previous site's approval.
  const library=new Map(plan.modules.map(({id})=>[id,config.library.get(id).map(l=>({...l}))]));
  const stream=createComplexStream(site,{...config,library});
  return {site,stream,config,token:null};
}

function savedSites(rows) {
  const map=new Map();
  if (!Array.isArray(rows)) throw TypeError('Invalid complex snapshots');
  for (const row of rows) {
    const checked=readDormantSite(row);
    if (!checked.ok || map.has(row.siteId))
      throw TypeError('Invalid saved site');
    map.set(row.siteId,{...row,changes:checked.changes});
  }
  return map;
}

// The outer save coordinator calls this before it applies inventory or tears
// down the current world. Scene sampling is deferred to the real world mount.
export function validateComplexSnapshots(game,rows) {
  if (rows===undefined) return;
  const saved=savedSites(rows);
  for (const {siteId,spec} of game.worldPorts?.complexes??[]) {
    const snapshot=saved.get(siteId);
    if (!snapshot) continue;
    const plan=readComplexPlan(spec);
    const result=restoreSiteChanges({plan,siteId,seed:game.seed,snapshot});
    if (!result.ok) throw TypeError('Invalid complex save '+result.reason);
  }
}

// One activation per interest revision (camera sector, door state, occupied
// landing or budget change). No geometry, callbacks or lease IDs enter saves.
export class ComplexWorld {
  constructor(game) {
    this.game=game;
    this.active=new Map();
    this.dormant=new Map();
  }

  restore(rows=[]) {
    const pending=savedSites(rows),next=new Map();
    try {
      for (const config of this.game.worldPorts?.complexes??[]) {
        const {siteId}=config;
        if (next.has(siteId)) throw Error('Duplicate complex site');
        const entry=open(config,this.game.seed,pending.get(siteId));
        next.set(siteId,entry);
        pending.delete(siteId);
      }
    } catch (error) {
      for (const item of next.values()) item.stream.dispose();
      throw error;
    }
    this.dispose();
    this.initialized=true;
    this.active=next;
    this.dormant=pending;
  }

  serialize() {
    return [...this.dormant.values(),...Array.from(this.active.values(),a=>a.site.snapshot())]
      .sort((a,b)=>a.siteId<b.siteId?-1:1).map(r=>structuredClone(r));
  }

  change(siteId,change) {
    const session=this.game.multiplayerRuntime?.session;
    if (session?.roomId && session.role!=='host') return {ok:false,reason:'not_host'};
    const row=this.active.get(siteId);
    if (!row) return {ok:false,reason:'unknown_site'};
    const {site,config}=row;
    const before=site.snapshot(),result=site.apply(change);
    if (!result.ok || !result.changed) return result;
    try {
      const proof=site.travel(config.measure(site));
      if (proof.status!=='passed' || proof.findings.length || !proof.paths.length)
        throw Error('Updated room is unreachable');
      row.stream.invalidate();
      row.token=null;
      return result;
    } catch {
      site.restore(before);
      return {ok:false,reason:'unverified_routes'};
    }
  }

  step(position,underground) {
    for (const row of this.active.values()) {
      const {config,site,stream}=row;
      const view=underground?null:config.interest(site,position);
      const token=view==null?'hidden':view.revision;
      if (view!=null && (!Number.isSafeInteger(token) || token<0))
        throw TypeError('Invalid complex interest revision');
      if (row.token===token) continue;
      row.token=token;
      const job=stream.update(view??{focus:[0,0,0]});
      const pending=job.catch(error=>({ok:false,reason:'load_failed',error})).then(result=>{
        if (this.active.get(site.siteId)===row && row.token===token && row.pending===pending) {
          row.result=result;
          try { config.onTransition?.(site.siteId,result); }
          catch (error) { row.observerError=error; }
        }
        return result;
      });
      row.pending=pending;
    }
  }

  dispose() {
    for (const {stream} of this.active.values()) stream.dispose();
    this.active.clear();
    this.dormant.clear();
  }
}
