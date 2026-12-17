import { readComplexPlan } from '../world/architecture/ComplexPlan.js';
import { createComplexSite } from '../world/complex/ComplexSite.js';
import { createComplexStream } from '../world/complex/ComplexStream.js';
import { readDormantSite, restoreSiteChanges } from '../world/complex/SiteChanges.js';
import { PrototypeLibrary, reviewComplexCompatibility } from '../world/complex/PrototypeLibrary.js';
import { sitePoint } from '../world/complex/SiteFit.js';
import { walkProfile } from '../world/complex/PortalProof.js';
import { parsePlacementTransform } from './SpatialEvidence.js';
import { computeCanonicalStateHash } from '../network/WireProtocol.js';

function rejection(message,details={}) {
  const error=Error(message);
  if (details.compatibility!==undefined) error.compatibility=details.compatibility;
  if (details.findings!==undefined) error.findings=details.findings;
  return error;
}

function readPlainField(obj,key) {
  if (!obj || typeof obj!=='object') return undefined;
  const desc=Object.getOwnPropertyDescriptor(obj,key);
  return desc && Object.prototype.hasOwnProperty.call(desc,'value') && desc.enumerable ? desc.value : undefined;
}

function deriveWorldContext(config,game,seed) {
  if (config.world!==undefined) return config.world;
  const out={};
  const gen=game?.worldInstance?.generation ?? game?.generation;
  if (gen && typeof gen==='object' && !Array.isArray(gen)) {
    for (const k of ['generatorVersion','hubTopologyVersion','locationVersion','plantProfileVersion','rarityPlanVersion']) {
      const v=readPlainField(gen,k);
      if (v!==undefined) out[k]=v;
    }
  }
  if (typeof seed==='string' && seed.trim().length>0) out.worldSeed=seed.trim();
  else if (Number.isSafeInteger(seed)) out.worldSeed=String(seed);
  return out;
}

function normalizeTurn(yaw) {
  return ((Math.round(yaw/(Math.PI/2))%4)+4)%4;
}

function toLocalPoint(wCell,point) {
  const invTurn=(4-normalizeTurn(wCell.yaw))%4;
  return sitePoint({at:[0,0,0],turn:invTurn},point.map((v,i)=>v-wCell.position[i]));
}

function verifySpatialEvidence(site,measured,spatialEvidence,spatialOptions={}) {
  if (!spatialEvidence || typeof spatialEvidence.createSweepProbe!=='function') {
    return {ok:false,reason:'invalid_spatial_evidence',revision:null};
  }
  const profile=walkProfile(measured?.profile);
  const domainId=spatialOptions?.domainId ?? 0;
  const floorId=spatialOptions?.floorId ?? 0;
  const ignoreOwnerIds=spatialOptions?.ignoreOwnerIds;
  const ignoreColliderIds=spatialOptions?.ignoreColliderIds;
  const cells=Array.isArray(measured?.cells)?measured.cells:[];
  const worldById=new Map();
  const probes=new Map();
  let revision=null;

  for (const cell of cells) {
    const wCell=site.worldCell(cell);
    worldById.set(cell.id,wCell);
    const placement=parsePlacementTransform({
      position:wCell.position,yaw:wCell.yaw,scale:1,domainId,floorId,
      ...(ignoreOwnerIds!==undefined?{ignoreOwnerIds}:{}),
      ...(ignoreColliderIds!==undefined?{ignoreColliderIds}:{}),
    });
    if (!placement.present || !placement.valid) {
      return {ok:false,reason:placement.reason ?? 'invalid_placement',revision};
    }
    const probeEntry=spatialEvidence.createSweepProbe(placement);
    if (!probeEntry) return {ok:false,reason:'missing_spatial_probe',revision};
    if (revision===null) revision=probeEntry.revision;
    else if (probeEntry.revision!==revision) return {ok:false,reason:'spatial_revision_changed',revision};
    probes.set(cell.id,probeEntry);
  }

  let checked=0;
  for (const pair of measured?.portals ?? []) {
    for (const side of [pair?.left,pair?.right]) {
      if (!side) continue;
      const wCell=worldById.get(side.cellId),probeEntry=probes.get(side.cellId);
      if (!wCell || !probeEntry) return {ok:false,reason:'missing_spatial_probe',revision};
      const localAt=toLocalPoint(wCell,side.at);
      const localNormal=sitePoint({at:[0,0,0],turn:(4-normalizeTurn(wCell.yaw))%4},side.normal);
      const halfW=Math.max(profile.radiusM,side.widthM/2-0.05);
      const halfX=Math.abs(localNormal[0])>0.5?profile.radiusM:halfW;
      const halfZ=Math.abs(localNormal[2])>0.5?profile.radiusM:halfW;
      const y0=localAt[1]+0.05,y1=localAt[1]+Math.max(profile.heightM,side.clearHeightM)-0.05;
      if (y0>y1) continue;
      const hit=probeEntry.probe({
        min:[localAt[0]-halfX,y0,localAt[2]-halfZ],
        max:[localAt[0]+halfX,y1,localAt[2]+halfZ],
        id:`${side.cellId}:${side.port}`,
      });
      checked++;
      if (hit===true) return {ok:false,reason:'spatial_sweep_blocked',revision};
      if (hit===null) return {ok:false,reason:'spatial_sweep_unverified',revision};
    }
  }

  if (checked===0) {
    for (const room of measured?.interiors ?? []) {
      const wCell=worldById.get(room.cellId),probeEntry=probes.get(room.cellId);
      if (!wCell || !probeEntry) continue;
      for (const p of room.ports ?? []) {
        const localAt=toLocalPoint(wCell,p.at);
        const r=profile.radiusM;
        const hit=probeEntry.probe({
          min:[localAt[0]-r,localAt[1]+0.05,localAt[2]-r],
          max:[localAt[0]+r,localAt[1]+profile.heightM-0.05,localAt[2]+r],
          id:`${room.cellId}:${p.port}`,
        });
        checked++;
        if (hit===true) return {ok:false,reason:'spatial_sweep_blocked',revision};
        if (hit===null) return {ok:false,reason:'spatial_sweep_unverified',revision};
      }
    }
  }

  if (checked===0) return {ok:false,reason:'missing_spatial_probe',revision};
  if (typeof spatialEvidence.getRevision==='function' && spatialEvidence.getRevision()!==revision) {
    return {ok:false,reason:'spatial_revision_changed',revision};
  }
  return {ok:true,reason:null,revision};
}

// Only trusted session ports supply pre-reviewed modules and measured grids.
// Neither a layout study nor a saved room reference can authorise a building.
function open(config,seed,snapshot,game,preparedLibraries) {
  const {spec,siteId,transform,sample,protectedAreas,review,measure,interest}=config;
  const plan=readComplexPlan(spec);
  if (config.prototypeLibrary!==undefined && !(config.prototypeLibrary instanceof PrototypeLibrary)) {
    throw TypeError('Invalid complex prototype library '+siteId);
  }
  const protoLib=config.prototypeLibrary ??
    (config.library instanceof PrototypeLibrary ? config.library : null) ??
    preparedLibraries?.get(siteId) ?? null;
  const result=createComplexSite({siteId,seed,plan,transform,sample,protectedAreas,snapshot});
  if (!result.ok) throw rejection('Complex site '+siteId+': '+result.reason);
  const {site}=result;
  let sourceLibrary=config.library;
  if (protoLib) {
    if (!protoLib.loaded || protoLib.disposed) {
      throw rejection('Unprepared complex prototype library '+siteId);
    }
    const exported=protoLib.toRenderLibrary(plan,{requireDigest:true,requireVerified:true});
    if (!exported.ok) {
      const compat=reviewComplexCompatibility({
        mode:'restore',plan,siteId,world:deriveWorldContext(config,game,seed),
        supported:config.supported,review,prototypeLibrary:protoLib,measurements:config.measurements,
      });
      throw rejection('Unverified complex prototypes '+siteId+': '+(exported.findings[0]?.code ?? 'incomplete'),
        {compatibility:compat,findings:exported.findings});
    }
    sourceLibrary=exported.library;
  } else if (config.loadPrototypes===true) {
    throw rejection('Unprepared complex prototype library '+siteId);
  }
  const usesCompatibilityGate=Boolean(protoLib || config.world!==undefined ||
    config.supported!==undefined || config.requireCompatibility===true ||
    review?.reviewer!==undefined || config.measurements!==undefined);
  const verified=site.survey.status==='passed' && review?.status==='passed' &&
    /^[0-9a-f]{64}$/.test(review.reviewDigest) && Array.isArray(review.findings) && !review.findings.length &&
    review.planId===plan.id && review.siteId===siteId && review.revision===plan.revision &&
    review.planDigest===computeCanonicalStateHash(plan) &&
    plan.modules.every(({id})=>{
      const levels=sourceLibrary?.get(id),digests=review.digests?.[id];
      return Array.isArray(levels) && levels.length===3 && Array.isArray(digests) && digests.length===3 &&
        [0,1,2].every(i=>/^[0-9a-f]{64}$/.test(levels[i]?.digest) &&
          levels[i].digest===digests[i] && digests[i]===digests[0]);
    });
  if (!verified || typeof measure!=='function' || typeof interest!=='function' ||
      typeof config.otherRoots!=='function') {
    const compat=usesCompatibilityGate ? reviewComplexCompatibility({
      mode:'restore',plan,siteId,world:deriveWorldContext(config,game,seed),
      supported:config.supported,review,library:sourceLibrary instanceof Map?sourceLibrary:null,
      prototypeLibrary:protoLib,measurements:config.measurements,
    }) : undefined;
    throw rejection('Unverified complex '+siteId,{compatibility:compat,findings:compat?.gaps});
  }
  let compatibility=null;
  if (usesCompatibilityGate) {
    compatibility=reviewComplexCompatibility({
      mode:'restore',plan,siteId,world:deriveWorldContext(config,game,seed),
      supported:config.supported,review,library:sourceLibrary,
      prototypeLibrary:protoLib,measurements:config.measurements,
    });
    if (!compatibility.ok) {
      throw rejection('Unverified complex '+siteId+': '+compatibility.reason,
        {compatibility,findings:compatibility.gaps});
    }
  }
  const measured=measure(site);
  const routes=site.travel(measured);
  if (routes.status!=='passed' || routes.findings.length || !routes.paths.length)
    throw rejection('Unverified complex routes '+siteId,{findings:routes.findings});
  let spatialRevision=null;
  if (config.spatialEvidence!==undefined) {
    const spatial=verifySpatialEvidence(site,measured,config.spatialEvidence,config.spatialOptions);
    if (!spatial.ok) throw rejection('Unverified complex spatial '+siteId+': '+spatial.reason);
    spatialRevision=spatial.revision;
  }
  // Pin this generation. A hot-replaced library must re-enter through restore
  // with its own review instead of borrowing the previous site's approval.
  const library=new Map(plan.modules.map(({id})=>[id,sourceLibrary.get(id).map(l=>({...l}))]));
  const stream=createComplexStream(site,{...config,library});
  return {site,stream,config,token:null,compatibility,spatialRevision,spatialStale:false};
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
    this.preparedLibraries=new Map();
    this.compatibility=new Map();
    this.lastRejection=null;
  }

  #clearActive() {
    for (const {stream} of this.active.values()) stream.dispose();
    this.active.clear();
    this.dormant.clear();
    this.compatibility.clear();
  }

  async prepare(options={}) {
    const buildModules=options?.buildModules===true;
    const sites=[];
    let allOk=true;
    for (const config of this.game.worldPorts?.complexes??[]) {
      const {siteId,spec}=config;
      const plan=readComplexPlan(spec);
      let lib=config.prototypeLibrary ?? (config.library instanceof PrototypeLibrary ? config.library : null);
      if (!lib && config.loadPrototypes===true) {
        const previous=this.preparedLibraries.get(siteId);
        if (previous) {
          previous.dispose();
          this.preparedLibraries.delete(siteId);
        }
        lib=new PrototypeLibrary({
          ...(config.prototypeDigests!==undefined?{digests:config.prototypeDigests}:{}),
          ...(config.loadEntries!==undefined?{loadEntries:config.loadEntries}:{}),
          ...(config.profile!==undefined?{profile:config.profile}:{}),
        });
        this.preparedLibraries.set(siteId,lib);
      } else if (!lib) {
        lib=this.preparedLibraries.get(siteId) ?? null;
      }
      if (!lib) {
        const compat=this.review(config);
        sites.push(Object.freeze({siteId,planId:plan.id,revision:plan.revision,loaded:false,inspection:null,compatibility:compat}));
        continue;
      }
      const loaded=await lib.load();
      if (!loaded.ok) {
        allOk=false;
        sites.push(Object.freeze({siteId,planId:plan.id,revision:plan.revision,loaded:false,reason:loaded.reason,inspection:null,compatibility:null}));
        continue;
      }
      if (buildModules) {
        for (const m of plan.modules) lib.buildModule(plan,m.id);
      }
      const inspection=lib.inspectPlan(plan);
      const compatibility=reviewComplexCompatibility({
        mode:'restore',plan,siteId,world:deriveWorldContext(config,this.game,this.game.seed),
        supported:config.supported,review:config.review,prototypeLibrary:lib,measurements:config.measurements,
      });
      if (!compatibility.ok) allOk=false;
      sites.push(Object.freeze({siteId,planId:plan.id,revision:plan.revision,loaded:true,inspection,compatibility}));
    }
    return Object.freeze({ok:allOk,sites:Object.freeze(sites)});
  }

  review(config,options={}) {
    const plan=readComplexPlan(config.spec);
    const protoLib=config.prototypeLibrary ??
      (config.library instanceof PrototypeLibrary ? config.library : null) ??
      this.preparedLibraries.get(config.siteId) ?? null;
    return reviewComplexCompatibility({
      mode:options.mode ?? 'restore',
      plan,
      siteId:config.siteId,
      world:options.world ?? deriveWorldContext(config,this.game,this.game.seed),
      supported:options.supported ?? config.supported,
      review:options.review ?? config.review,
      library:config.library instanceof Map ? config.library : null,
      prototypeLibrary:protoLib,
      measurements:options.measurements ?? config.measurements,
    });
  }

  restore(rows=[]) {
    const pending=savedSites(rows),next=new Map();
    let currentSiteId=null;
    try {
      for (const config of this.game.worldPorts?.complexes??[]) {
        const {siteId}=config;
        currentSiteId=siteId;
        if (next.has(siteId)) throw Error('Duplicate complex site');
        const entry=open(config,this.game.seed,pending.get(siteId),this.game,this.preparedLibraries);
        next.set(siteId,entry);
        pending.delete(siteId);
      }
    } catch (error) {
      for (const item of next.values()) item.stream.dispose();
      this.lastRejection=Object.freeze({
        siteId:currentSiteId,
        reason:error instanceof Error?error.message:String(error),
        compatibility:error?.compatibility ?? null,
        findings:error?.findings ?? Object.freeze([]),
      });
      throw error;
    }
    this.#clearActive();
    this.initialized=true;
    this.lastRejection=null;
    this.active=next;
    this.dormant=pending;
    for (const [siteId,entry] of next.entries()) {
      if (entry.compatibility) this.compatibility.set(siteId,entry.compatibility);
    }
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
      const measured=config.measure(site);
      const proof=site.travel(measured);
      if (proof.status!=='passed' || proof.findings.length || !proof.paths.length)
        throw Error('Updated room is unreachable');
      if (config.spatialEvidence!==undefined) {
        const spatial=verifySpatialEvidence(site,measured,config.spatialEvidence,config.spatialOptions);
        if (!spatial.ok) {
          site.restore(before);
          return {ok:false,reason:'unverified_spatial'};
        }
        row.spatialRevision=spatial.revision;
        row.spatialStale=false;
      }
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
      if (config.spatialEvidence!==undefined && row.spatialRevision!==null &&
          typeof config.spatialEvidence.getRevision==='function') {
        const liveRev=config.spatialEvidence.getRevision();
        if (liveRev!==row.spatialRevision) {
          row.spatialStale=true;
          row.spatialRevision=liveRev;
          stream.invalidate();
          row.token=null;
        }
      }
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
    this.#clearActive();
    for (const lib of this.preparedLibraries.values()) lib.dispose();
    this.preparedLibraries.clear();
  }
}
