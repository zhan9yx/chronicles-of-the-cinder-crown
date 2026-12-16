import { readAtomicSpec } from '../world/interaction/AtomicSpec.js';
import { FacilityActions } from '../world/interaction/FacilityActions.js';
import { approved } from '../world/interaction/OccupantActions.js';
import { surveyFlue } from '../world/hearth/FlueSurvey.js';
import {
  hearthGap,
  inspectHearthFlue,
  inspectHearthGrid,
  sortFacilityGaps,
} from '../world/hearth/BuiltFacilities.js';
import { checkActuatorSweep } from '../world/machinery/ActuatorSweep.js';
import { FacilitiesView } from './FacilitiesView.js';

const key = (hostId,portId)=>JSON.stringify([hostId,portId]);
const compareCodePoint = (a,b)=>{
  if (a===b) return 0;
  let i = 0;
  while (i<a.length && i<b.length) {
    const ca = a.codePointAt(i), cb = b.codePointAt(i);
    if (ca!==cb) return ca<cb ? -1 : 1;
    i += ca>0xffff ? 2 : 1;
  }
  return a.length<b.length ? -1 : 1;
};
const EMPTY_GAPS = Object.freeze([]);
const isValidBurnMs = value => typeof value==='number' && Number.isFinite(value) &&
  value>0 && value<=Number.MAX_SAFE_INTEGER;
const isValidFuelRoute = (fuel,ports) => ports.some(p=>p.kind==='fuel' && p.id===fuel.portId) &&
  Number.isSafeInteger(fuel.quantity) && fuel.quantity>=1 &&
  typeof fuel.itemId==='string' && Boolean(fuel.itemId.trim());
const assetIdOf = entry => (typeof entry?.assetId==='string' && entry.assetId.trim()) ? entry.assetId.trim() :
  ((typeof entry?.id==='string' && entry.id.trim()) ? entry.id.trim() : null);
const unverifiedFlue = (id,code) => ({
  id,
  status:'unverified',
  findings:[{code,subjectId:id}],
  sections:[],
  fireAt:null,
  smokeAt:null,
});
function collectHostGaps(row) {
  const all = [...row.baseGaps];
  for (const hearth of row.hearths.values()) {
    if (hearth.gaps.length) all.push(...hearth.gaps);
  }
  return sortFacilityGaps(all);
}
function sameGaps(a,b) {
  if (a===b) return true;
  if (a.length!==b.length) return false;
  for (let i=0;i<a.length;i+=1) {
    if (a[i].reason!==b[i].reason || a[i].target!==b[i].target ||
        a[i].portId!==b[i].portId || a[i].assetId!==b[i].assetId ||
        a[i].detail!==b[i].detail) return false;
  }
  return true;
}
function surveyHearthRow(id,meta,row) {
  const flueCheck = inspectHearthFlue(row?.flue);
  const gridCheck = inspectHearthGrid(row?.grid);
  const gaps = [];
  if (!flueCheck.ok || flueCheck.incomplete) {
    gaps.push(hearthGap({...meta,flueId:row?.flue?.id,reason:flueCheck.reason,detail:flueCheck.detail}));
  }
  if (!gridCheck.ok) {
    gaps.push(hearthGap({...meta,flueId:row?.flue?.id,reason:gridCheck.reason,detail:gridCheck.detail}));
  }
  const sorted = gaps.length ? sortFacilityGaps(gaps) : EMPTY_GAPS;
  if (!flueCheck.ok) return {report:unverifiedFlue(id,flueCheck.reason),gaps:sorted};
  if (!gridCheck.ok && gridCheck.reason==='invalid_grid') {
    return {report:unverifiedFlue(id,gridCheck.reason),gaps:sorted};
  }
  return {report:{...surveyFlue(row.grid,row.flue),id},gaps:sorted};
}
const fail = reason=>({ok:false,reason});

function readBindings(host,spec) {
  const hearths = spec?.hearths==null ? [] : spec.hearths;
  const actuators = spec?.actuators==null ? [] : spec.actuators;
  if (!Array.isArray(hearths)) throw Error('Invalid hearth binding');
  if (!Array.isArray(actuators)) throw Error('Invalid actuator binding');
  const ports = readAtomicSpec(host.entry).ports;
  const assetId = assetIdOf(host.entry);
  const local = {host,hearths:new Map(),controls:new Map(),blockedHearths:new Map(),baseGaps:[],gaps:EMPTY_GAPS};
  const flues = new Set();
  for (const row of hearths) {
    if (!row || typeof row!=='object' || Array.isArray(row)) {
      local.baseGaps.push(hearthGap({hostId:host.id,assetId,reason:'invalid_hearth',
        detail:'hearth entry must be an object'}));
      continue;
    }
    const {portId,flue,burnMs,radiusM,deltaC,fuel} = row;
    const meta = {hostId:host.id,assetId,portId,hearthId:row.id};
    const hasLightPort = typeof portId==='string' && ports.some(p=>p.id===portId && p.kind==='light');
    const duplicatePort = hasLightPort && (local.hearths.has(portId) || local.blockedHearths.has(portId));
    const flueCheck = inspectHearthFlue(flue);
    if (!flueCheck.ok) {
      if (duplicatePort ||
          (burnMs!==undefined && !isValidBurnMs(burnMs)) ||
          (radiusM!==undefined && (!Number.isFinite(radiusM) || radiusM<=0)) ||
          (deltaC!==undefined && (!Number.isFinite(deltaC) || deltaC<0)))
        throw Error('Invalid hearth binding');
      if (fuel && hasLightPort && !isValidFuelRoute(fuel,ports)) throw Error('Invalid hearth fuel route');
      const gridCheck = inspectHearthGrid(row.grid);
      const flueGap = hearthGap({...meta,flueId:flue?.id,reason:flueCheck.reason,detail:flueCheck.detail});
      const rowGaps = [flueGap];
      if (!gridCheck.ok) {
        rowGaps.push(hearthGap({...meta,flueId:flue?.id,reason:gridCheck.reason,detail:gridCheck.detail}));
      }
      if (!hasLightPort) {
        rowGaps.push(hearthGap({...meta,flueId:flue?.id,
          reason:portId==null ? 'missing_hearth_port' : 'unknown_hearth_port',
          detail:portId==null ? 'hearth lacks a bound light portId' : 'hearth portId does not match a light port'}));
        local.baseGaps.push(...rowGaps);
        continue;
      }
      if (burnMs===undefined) {
        rowGaps.push(hearthGap({...meta,flueId:flue?.id,reason:'missing_burn_ms',
          detail:'hearth lacks a positive burnMs duration'}));
        local.baseGaps.push(...rowGaps);
        local.blockedHearths.set(portId,flueGap);
        continue;
      }
      const id = key(host.id,portId);
      const frozen = Object.freeze({report:unverifiedFlue(id,flueCheck.reason),gaps:sortFacilityGaps(rowGaps)});
      local.hearths.set(portId,{
        survey:()=>frozen,
        flue:frozen.report,
        gaps:frozen.gaps,
        blocked:true,
        burnMs,
        radiusM,
        deltaC,
        fuel:fuel && Object.freeze({portId:fuel.portId,itemId:fuel.itemId,quantity:fuel.quantity}),
      });
      continue;
    }
    if (!hasLightPort || duplicatePort || flues.has(flueCheck.id) || !isValidBurnMs(burnMs) ||
        (radiusM!==undefined && (!Number.isFinite(radiusM) || radiusM<=0)) ||
        (deltaC!==undefined && (!Number.isFinite(deltaC) || deltaC<0)))
      throw Error('Invalid hearth binding');
    flues.add(flueCheck.id);
    if (fuel && !isValidFuelRoute(fuel,ports)) throw Error('Invalid hearth fuel route');
    const id = key(host.id,portId);
    const survey = ()=>surveyHearthRow(id,meta,row);
    const initial = survey();
    local.hearths.set(portId,{
      survey,
      flue:initial.report,
      gaps:initial.gaps,
      blocked:false,
      burnMs,
      radiusM,
      deltaC,
      fuel:fuel && Object.freeze({portId:fuel.portId,itemId:fuel.itemId,quantity:fuel.quantity}),
    });
  }
  for (const {portId,binding=host.binding,bounds,blocked} of actuators) {
    const node = ports.find(p=>p.id===portId && p.kind==='control')?.node;
    const state = binding?.nodes?.get(node);
    let root = binding?.root;
    while (root && root!==host.root) root = root.parent;
    const part = state?.motion ?? host.entry.kineticParts?.find(p=>p.node===node);
    if (!node || local.controls.has(portId) || !root || !state || state.mode!=='actuator' ||
        part?.node!==node || part.mode!=='actuator') throw Error('Invalid actuator binding');
    local.controls.set(portId,{part,binding,bounds,blocked});
  }
  local.gaps = collectHostGaps(local);
  return local;
}

function permission(bound,policy,cmd,ctx) {
  const {hostId,portId,verb} = cmd;
  const row = bound.get(hostId);
  if (row?.blockedHearths.has(portId)) return false;
  const hearth = row?.hearths.get(portId);
  const control = row?.controls.get(portId);
  const check = policy ? policy(cmd,ctx) : !!(hearth || control);
  if (!approved(check)) return false;
  if (hearth) {
    if (verb==='light') {
      const next = hearth.survey();
      hearth.flue = next.report;
      if (!sameGaps(hearth.gaps,next.gaps)) {
        hearth.gaps = next.gaps;
        row.gaps = collectHostGaps(row);
      }
      if (hearth.flue.status!=='passed') return false;
    }
    return {ok:true,hearth:{flue:hearth.flue,burnMs:hearth.burnMs}};
  }
  if (control) {
    const {part,bounds,blocked,binding} = control;
    if (binding.nodes.get(part.node)?.mode!=='actuator') return false;
    const to = verb==='activate';
    const report = checkActuatorSweep(part,{from:!to,to,bounds,blocked});
    return {ok:report.status==='passed',actuator:true,requiresFuel:check.requiresFuel===true};
  }
  // Old lamps and generic switches retain their host policy. A declared
  // actuator can never bypass the sweep by omitting a physical binding.
  if (ctx.port.kind==='control' && (ctx.host.binding?.nodes.get(ctx.port.node)?.mode==='actuator' ||
      ctx.host.entry.kineticParts?.some(p=>p.node===ctx.port.node && p.mode==='actuator'))) return false;
  return {ok:true,requiresFuel:check.requiresFuel===true};
}

// Snapshots may precede local geometry. Keep only visible, public facts and
// never accept anchors, actuator references or fuel amounts from the network.
function publicFact(row) {
  const {hostId,portId,hearth} = row ?? {};
  if (typeof hostId!=='string' || typeof portId!=='string') return null;
  const {revision} = hearth ?? row;
  if (!Number.isSafeInteger(revision) || revision<0) return null;
  if (!hearth) return typeof row.active==='boolean' ? {hostId,portId,revision,active:row.active} : null;
  const {id,phase,heat} = hearth;
  if (id!==key(hostId,portId) || !['flame','embers','cold'].includes(phase) ||
      !Number.isFinite(heat) || heat<0 || heat>1 || (phase==='cold')!==(heat===0)) return null;
  return {hostId,portId,revision,active:phase==='flame',phase,heat,vented:hearth.smokeAt!=null};
}

/**
 * Trusted facilitiesFor(host) supplies hearths [{portId,grid,flue,burnMs}]
 * and actuators [{portId,binding,bounds,blocked}]. All probes are local to
 * this build. ResourceActions obtains the actual fuel route from readSource.
 * Neither the client nor the asset can select an inventory account.
 */
export class WorldFacilities extends FacilityActions {
  #remote = new Map();
  #frame = {};
  #guest = false;
  #bound;
  #view;

  constructor(options={}) {
    const bound = new Map();
    super({...options,transition:(cmd,ctx)=>permission(bound,options.transition,cmd,ctx)});
    this.#bound = bound;
    this.#view = new FacilitiesView(options.game,options.hearthMaterialFor);
    this.facilitiesFor = options.facilitiesFor;
    this.canSee = options.canSeeFacility;
    this.onFacilityGap = typeof options.onFacilityGap==='function' ? options.onFacilityGap : null;
  }

  bind(host) {
    const spec = this.facilitiesFor?.(host) ?? host.facilities;
    if (!spec) return;
    if (this.#bound.has(host.id)) throw Error('Duplicate facility host');
    const row = readBindings(host,spec);
    this.#view.bind(row);
    this.#bound.set(host.id,row);
    if (!this.#guest) {
      for (const portId of row.hearths.keys()) this.bindHearth(host.id,portId);
      for (const portId of row.blockedHearths.keys()) this.bindHearth(host.id,portId);
    }
    if (row.gaps.length && this.onFacilityGap) {
      for (const gap of row.gaps) {
        try { this.onFacilityGap(gap); }
        catch (error) { this.lastProjectionError = error.message; }
      }
    }
    this.#project(row);
  }

  unbind(id) {
    this.#bound.delete(id);
    this.#view.unbind(id);
  }

  resetRoom(guest) {
    this.#guest = guest;
    this.#remote.clear();
    this.#frame = {};
  }

  source(hostId,portId) {
    const fuel=this.#bound.get(hostId)?.hearths.get(portId)?.fuel;
    return fuel ? {fuel} : null;
  }

  fuelItem(hostId,portId) {
    const items=new Set();
    for (const {fuel,blocked} of this.#bound.get(hostId)?.hearths.values()??[]) {
      if (!blocked && fuel?.portId===portId) items.add(fuel.itemId);
    }
    return items.size===1 ? [...items][0] : null;
  }

  active(hostId,portId) {
    return this.#guest ? this.#remote.get(key(hostId,portId))?.active===true : super.active(hostId,portId);
  }

  handle(cmd,ctx) {
    if (this.#guest) return fail('unavailable');
    const row = this.#bound.get(cmd.hostId);
    if (row && !this.#visible(cmd.actorId,row.host,cmd.portId)) return fail('denied');
    const result = super.handle(cmd,ctx);
    if (result.ok && result.events?.length) this.#project(row);
    return result;
  }

  extinguishByContact(params) {
    if (this.#guest) return fail('unavailable');
    const row = this.#bound.get(params?.hostId);
    const hearth = row?.hearths.get(params?.portId);
    const result = super.extinguishByContact({
      ...params,
      ...(hearth ? {hearth:{flue:hearth.flue,burnMs:hearth.burnMs}} : {}),
    });
    if (result.ok && result.changed) this.#project(row);
    return result;
  }

  inspectBindings() {
    if (this.#guest) return Object.freeze([]);
    const rows = [];
    const hostIds = Array.from(this.#bound.keys()).sort(compareCodePoint);
    for (let i = 0; i < hostIds.length; i += 1) {
      const row = this.#bound.get(hostIds[i]);
      const hearths = [];
      const hearthIds = Array.from(row.hearths.keys()).sort(compareCodePoint);
      for (let j = 0; j < hearthIds.length; j += 1) {
        const portId = hearthIds[j];
        const source = row.hearths.get(portId);
        hearths.push(Object.freeze({
          portId,
          burnMs:source.burnMs,
          radiusM:source.radiusM,
          deltaC:source.deltaC,
          fuel:source.fuel ?? null,
          flue:Object.freeze({
            id:source.flue.id,
            status:source.flue.status,
            fireAt:source.flue.fireAt ? Object.freeze([...source.flue.fireAt]) : null,
            smokeAt:source.flue.smokeAt ? Object.freeze([...source.flue.smokeAt]) : null,
          }),
          state:this.hearthState(row.host.id,portId),
        }));
      }
      const controls = [];
      const controlIds = Array.from(row.controls.keys()).sort(compareCodePoint);
      for (let j = 0; j < controlIds.length; j += 1) {
        const portId = controlIds[j];
        const ctrl = row.controls.get(portId);
        controls.push(Object.freeze({
          portId,
          node:ctrl.part.node,
          state:Object.freeze(this.control(row.host.id,portId)),
        }));
      }
      rows.push(Object.freeze({
        hostId:row.host.id,
        host:row.host,
        hearths:Object.freeze(hearths),
        controls:Object.freeze(controls),
        gaps:row.gaps,
      }));
    }
    return Object.freeze(rows);
  }

  inspectGaps(hostId) {
    if (hostId!==undefined) return this.#bound.get(hostId)?.gaps ?? EMPTY_GAPS;
    const all = [];
    for (const row of this.#bound.values()) {
      if (row.gaps.length) all.push(...row.gaps);
    }
    return all.length ? sortFacilityGaps(all) : EMPTY_GAPS;
  }

  update(frame) {
    this.#frame = frame;
    const events = this.#guest || frame.guest ? [] : this.settle(frame.simMs);
    for (const row of this.#bound.values()) if (row.hearths.size || row.retry) this.#project(row);
    return events;
  }

  #visible(actorId,host,portId) {
    try { return !this.canSee || this.canSee(actorId,host,portId)===true; }
    catch { return false; }
  }

  scene(actorId) {
    const rows = [];
    if (this.#guest) return rows;
    for (const {host,hearths,controls} of this.#bound.values()) {
      if (host.private) continue;
      const hostId = host.id;
      const visible = portId=>this.#visible(actorId,host,portId);
      for (const portId of controls.keys()) if (visible(portId)) rows.push(this.control(hostId,portId));
      for (const [portId,source] of hearths) if (visible(portId))
        rows.push({hostId,portId,hearth:this.hearth(hostId,portId,source)});
    }
    return rows;
  }

  receive(rows) {
    if (!this.#guest || !Array.isArray(rows)) return;
    const next = new Map();
    for (const item of rows) {
      const row = publicFact(item);
      if (!row) continue;
      const target = key(row.hostId,row.portId);
      const prior = this.#remote.get(target);
      // Cooling updates share a revision, but can never restore lost heat.
      if (prior && (row.revision<prior.revision || (row.revision===prior.revision &&
          (prior.active!==row.active || row.heat>prior.heat)))) next.set(target,prior);
      else next.set(target,row);
    }
    this.#remote = next;
    for (const row of this.#bound.values()) this.#project(row);
  }

  #project(row) {
    if (!row) return;
    const {host:{id,private:hidden},controls,hearths} = row;
    try {
      const remote = portId=>!hidden && this.#remote.get(key(id,portId));
      const targets = new Map(), fires = [];
      for (const portId of controls.keys()) {
        const target = this.#guest ? remote(portId) : this.control(id,portId);
        if (target && !target.phase) targets.set(portId,target);
      }
      for (const [portId,source] of hearths) {
        if (!this.#guest) {
          const projection = this.hearth(id,portId,source);
          if (projection.phase==='cold' || projection.fireAt) fires.push(projection);
        } else {
          const fact = remote(portId);
          const {id:flueId,fireAt,smokeAt} = source.flue;
          if (fact?.phase && fireAt) fires.push({id:flueId,revision:fact.revision,
            phase:fact.phase,heat:fact.heat,fireAt,smokeAt:fact.vented?smokeAt:null});
        }
      }
      this.#view.sync(id,targets,fires,this.#frame);
      row.retry = false;
    } catch (error) {
      // Rendering can be retried without changing the committed transaction.
      row.retry = true;
      this.lastProjectionError = error.message;
    }
  }

  dispose() {
    this.#view.dispose();
    this.#bound.clear();
    this.#remote.clear();
    super.dispose();
  }
}
