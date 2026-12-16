import { readAtomicSpec } from '../world/interaction/AtomicSpec.js';
import { FacilityActions } from '../world/interaction/FacilityActions.js';
import { approved } from '../world/interaction/OccupantActions.js';
import { surveyFlue } from '../world/hearth/FlueSurvey.js';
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
const measured = (id,row)=>({...surveyFlue(row.grid,row.flue),id});
const fail = reason=>({ok:false,reason});

function readBindings(host,{hearths=[],actuators=[]}) {
  const ports = readAtomicSpec(host.entry).ports;
  const local = {host,hearths:new Map(),controls:new Map()};
  const flues = new Set();
  for (const row of hearths) {
    const {portId,flue,burnMs,radiusM,deltaC} = row;
    if (!ports.some(p=>p.id===portId && p.kind==='light') || local.hearths.has(portId) ||
        flues.has(flue.id) || !Number.isFinite(burnMs) || burnMs<=0 || burnMs>Number.MAX_SAFE_INTEGER ||
        (radiusM!==undefined && (!Number.isFinite(radiusM) || radiusM<=0)) ||
        (deltaC!==undefined && (!Number.isFinite(deltaC) || deltaC<0)))
      throw Error('Invalid hearth binding');
    flues.add(flue.id);
    const survey = ()=>measured(key(host.id,portId),row);
    const fuel=row.fuel;
    if (fuel && (!ports.some(p=>p.kind==='fuel' && p.id===fuel.portId) ||
        !Number.isSafeInteger(fuel.quantity) || fuel.quantity<1 ||
        typeof fuel.itemId!=='string' || !fuel.itemId.trim())) throw Error('Invalid hearth fuel route');
    local.hearths.set(portId,{survey,flue:survey(),burnMs,radiusM,deltaC,
      fuel:fuel && Object.freeze({portId:fuel.portId,itemId:fuel.itemId,quantity:fuel.quantity})});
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
  return local;
}

function permission(bound,policy,cmd,ctx) {
  const {hostId,portId,verb} = cmd;
  const row = bound.get(hostId);
  const hearth = row?.hearths.get(portId);
  const control = row?.controls.get(portId);
  const check = policy ? policy(cmd,ctx) : !!(hearth || control);
  if (!approved(check)) return false;
  if (hearth) {
    if (verb==='light') {
      hearth.flue = hearth.survey();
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
  }

  bind(host) {
    const spec = this.facilitiesFor?.(host) ?? host.facilities;
    if (!spec) return;
    if (this.#bound.has(host.id)) throw Error('Duplicate facility host');
    const row = readBindings(host,spec);
    this.#view.bind(row);
    this.#bound.set(host.id,row);
    if (!this.#guest) for (const portId of row.hearths.keys()) this.bindHearth(host.id,portId);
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
    for (const {fuel} of this.#bound.get(hostId)?.hearths.values()??[]) {
      if (fuel?.portId===portId) items.add(fuel.itemId);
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
      }));
    }
    return Object.freeze(rows);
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
        if (!this.#guest) fires.push(this.hearth(id,portId,source));
        else {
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
