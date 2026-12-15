import {
  INTERACTION_KINDS as K, resolveCanonicalActionId, solveHeightAdaptiveContactPose,
  resolveSafeExitPoint, isValidFiniteMat4, extractRigidSE3Mat4, socketTransformToMat4,
  invertRigidMat4, multiplyMat4,
} from '../../physics/InteractionSocket.js';
import { RestAndTravelResolver } from '../../time/RestAndTravelResolver.js';
import { SECONDS_PER_HOUR } from '../../time/CalendarRules.js';
import { portVerbs } from './AtomicSpec.js';

const fields = ['actorId','hostId','portId','verb','commandId','sequence','expectedRevision','args'];
const id = s => typeof s === 'string' && !!s && s === s.trim() && s.length <= 256;
const plain = o => o && Object.getPrototypeOf(o) === Object.prototype;
const fail = reason => ({ok:false,reason});

// An asynchronous result is a refusal. A late rejection must not escape into the host.
export function approved(result) {
  if (result instanceof Promise) {
    result.catch(() => {});
    return false;
  }
  return result === true || (result?.ok === true && !result.then);
}

// Shared with facilities. A owns authorization, sequences, replay and the actual reservation.
// A can also supply an existing furniture session wrapping a live SocketReservation.
export function checkPortCommand(cmd,ctx,kinds) {
  if (!plain(cmd) || !Reflect.ownKeys(cmd).every(k => fields.includes(k)) ||
      ![cmd.actorId,cmd.hostId,cmd.portId,cmd.commandId].every(id) || cmd.actorId.startsWith('port/') ||
      !Number.isSafeInteger(cmd.sequence) || cmd.sequence < 1 ||
      !Number.isSafeInteger(cmd.expectedRevision) || cmd.expectedRevision < 0 ||
      ('args' in cmd && (!plain(cmd.args) || Reflect.ownKeys(cmd.args).length)))
    return fail('invalid_command');
  const {actor,host,port,session,inventory} = ctx;
  if (!kinds.includes(port?.kind) || !portVerbs[port.kind].includes(cmd.verb)) return fail('unsupported');
  if (cmd.actorId !== (actor?.actorId ?? actor?.id) || cmd.hostId !== host?.id || cmd.portId !== port.id)
    return fail('wrong_target');
  if (inventory.disposed || inventory.getRevision() !== cmd.expectedRevision) return fail('stale');
  if (cmd.verb !== 'leave' && actor.inCombat) return fail('in_combat');
  if (session === null && (port.kind === 'text' || port.kind === 'clue')) return {ok:true};

  const driver = session?.driver ?? (session?.getEntityWorldMatrix ? session : null);
  const lease = session?.reservation ?? driver?.reservation ?? session;
  if (!lease || (lease.actorId ?? session.actorId) !== cmd.actorId ||
      (lease.entityId ?? session.hostId ?? session.instanceId) !== host.id ||
      !(lease.socketId ?? session.socketId ?? session.portId)) return fail('no_session');
  if (driver && (driver.phase !== 'Active' || driver.reservation?.reservationId !== lease.reservationId))
    return fail('wrong_session');
  for (const s of [session,lease]) {
    if ((s.actorId != null && s.actorId !== cmd.actorId) ||
        (s.entityId != null && s.entityId !== host.id) || s.active === false ||
        (s.hostId != null && s.hostId !== host.id) || (s.instanceId != null && s.instanceId !== host.id) ||
        (s.portId != null && s.portId !== port.id) || (s.phase != null && s.phase !== 'Active') ||
        (s.socketId != null && s.socketId !== port.socket && s.socketId !== host.id+'::'+port.socket))
      return fail('wrong_session');
  }
  return {ok:true,token:lease.reservationId ?? lease,actionId:lease.actionId ?? session.actionId,driver};
}

const actions = {
  seat: ['sit_chair_relaxed','seated_table_dining_toast'],
  rest: ['sleep_in_bed'],
  passenger: ['sit_chair_relaxed','seated_table_dining_toast'],
  helm: ['ship_steer_wheel','boat_row_oars'],
};
// These are explicit legacy socket actions, never a guess from the asset name.
const legacy = new Map([
  ['passenger_seat','sit_chair_relaxed'], ['driver_helm','ship_steer_wheel'], ['helm','ship_steer_wheel'],
  ['sit_at_dining_table','seated_table_dining_toast'], ['lie','sleep_in_bed'],
  ['rest_recovery_bed','sleep_in_bed'],
]);

function contact({host,port},driver) {
  const sockets = host.entry.furnishingMeta?.interactionSockets ?? host.entry.interactionSockets;
  const socket = driver?.socket ?? sockets?.find(s => s.id === port.socket);
  if (!socket) return null;
  host.root?.updateWorldMatrix?.(true,false);
  const matrix = host.root?.matrixWorld?.elements ?? driver?.getEntityWorldMatrix?.() ??
    socketTransformToMat4(host.root);
  if (!isValidFiniteMat4(matrix)) return null;
  return {socket,world:extractRigidSE3Mat4(matrix)};
}

function solve({actor,port,simMs},{socket,world},{driver,actionId:reserved}) {
  const allowed = actions[port.kind];
  const raw = socket.poseVariantId ?? socket.actionId ?? reserved ?? allowed[0];
  const action = resolveCanonicalActionId(legacy.get(raw) ?? raw);
  if (!action.ok || !allowed.includes(action.canonicalActionId) ||
      (reserved && resolveCanonicalActionId(legacy.get(reserved) ?? reserved).canonicalActionId !== action.canonicalActionId))
    return null;
  const saddle = socket.kind === K.MOUNT_SADDLE || action.poseVariantId !== action.canonicalActionId;
  if (saddle && port.kind !== 'passenger') return null;
  const interactionKind = saddle ? K.MOUNT_SADDLE : action.spec.kind;
  const pose = solveHeightAdaptiveContactPose({
    actionId:action.poseVariantId, entityWorldMatrix:world, contactLocal:socket.contactLocal,
    heightScale:actor.heightScale ?? actor.userData?.heightScale ?? driver?.heightScale,
    bodyProfile:actor.bodyProfile ?? driver?.bodyProfile, timeSec:simMs / 1000,
    handTargetsLocal:socket.handTargets, footTargetsLocal:socket.footTargets, isMountSaddle:saddle,
  });
  if (!pose.allMatricesValid || !pose.withinTwoCmTolerance) return null;
  return {pose,actionId:pose.actionId,interactionKind};
}

function settleRest(clock,prior,cmd,value) {
  // Legacy furniture sessions have already advanced the clock and applied recovery.
  const {actorId,hostId,portId,sequence,commandId} = cmd;
  const rest = prior ? {completed:true,committedElapsedSec:prior.hoursAdvanced * SECONDS_PER_HOUR}
    : clock.longRest({actorIds:[actorId]});
  if (typeof rest?.completed !== 'boolean' || !Number.isFinite(rest.committedElapsedSec) ||
      rest.committedElapsedSec < 0) return fail('rest_denied');
  const elapsedSec = rest.committedElapsedSec;
  return {
    ok:true,value:{...value,elapsedSec,completed:rest.completed,alreadySettled:!!prior},
    events:prior ? [] : [{
      eventId:'rest/'+JSON.stringify([actorId,sequence,commandId]),
      type:rest.completed ? 'rest.completed' : 'rest.interrupted',actorId,
      payload:{hostId,portId,elapsedSec},
    }],
  };
}

/**
 * align({ ...cmd, kind, actionId, interactionKind, pose }, ctx) accepts the computed pose.
 * exit({ ...cmd, safeExit }, ctx) checks voluntary clearance. A performs the physical exit.
 * vehicle({ ...cmd, kind, localMatrix, canPilot }, ctx) binds to the moving host and returns
 * {ok:true, release(reason)}. Only these local bindings are torn down here. All hooks are sync.
 */
export class OccupantActions {
  #active = new Map();
  #pilots = new Set();
  #busy = false;
  #disposed = false;

  constructor({align,exit,clock,vehicle}) {
    this.align = align;
    this.exit = exit;
    this.clock = clock?.advanceBy ? new RestAndTravelResolver(clock) : clock;
    this.vehicle = vehicle;
  }

  handle(cmd,ctx) {
    if (this.#disposed || this.#busy) return fail('unavailable');
    this.#busy = true;
    try {
      const check = checkPortCommand(cmd,ctx,Object.keys(actions));
      if (!check.ok) return check;
      const {actorId,hostId,portId,verb} = cmd;
      const {kind} = ctx.port;
      const current = this.#active.get(actorId);
      if (current && (current.token !== check.token || current.hostId !== hostId ||
          current.portId !== portId || current.kind !== kind)) return fail('actor_busy');
      if (verb === 'leave') return current ? this.#leave(cmd,ctx,check.driver) : fail('not_active');
      if (current) return {ok:true,value:{...current.value}};
      if (kind === 'helm' && this.#pilots.has(hostId)) return fail('helm_occupied');
      const frame = contact(ctx,check.driver);
      const solved = frame && solve(ctx,frame,check);
      if (!solved) return fail('invalid_contact');
      const {pose,actionId,interactionKind} = solved;
      const value = {kind,actionId,interactionKind};
      const moving = kind === 'passenger' || kind === 'helm';
      if (moving && typeof this.vehicle !== 'function') return fail('no_vehicle');
      if (kind === 'rest' && !ctx.session.restOutcome && typeof this.clock?.longRest !== 'function')
        return fail('no_clock');
      const aligned = this.align?.({...cmd,...value,pose},ctx);
      if (!approved(aligned)) return fail('align_blocked');
      let binding;
      try {
        if (moving) {
          // Parent once in host space. Turning or translating the vehicle moves both roles.
          const localMatrix = multiplyMat4(invertRigidMat4(frame.world),pose.actorWorldMatrix);
          binding = this.vehicle({...cmd,...value,localMatrix,canPilot:kind === 'helm'},ctx);
          if (!approved(binding) || typeof binding.release !== 'function') return fail('vehicle_denied');
        }
        const result = kind === 'rest' ? settleRest(this.clock,ctx.session.restOutcome,cmd,value) : {ok:true,value};
        if (!result.ok) return result;
        this.#active.set(actorId,{token:check.token,hostId,portId,kind,aligned,binding,value:{...result.value}});
        if (kind === 'helm') this.#pilots.add(hostId);
        return result;
      } finally {
        if (!this.#active.has(actorId)) aligned.release?.('ALIGN_BLOCKED');
      }
    } catch {
      return fail('occupant_failed');
    } finally { this.#busy = false; }
  }

  #leave(cmd,ctx,driver) {
    const frame = contact(ctx,driver);
    if (!frame) return fail('invalid_contact');
    const {socket,world} = frame;
    const safeExit = resolveSafeExitPoint(world,socket.exitPoints ?? [socket.exitLocal],{
      exemptEntityId:cmd.hostId, floorId:socket.floorId, spatialWorld:driver?.spatialWorld,
      getGroundHeight:driver?.getGroundHeight, obstacles:driver?.obstacles,
    });
    if (safeExit.usedEmergencyOrigin || !approved(this.exit?.({...cmd,safeExit},ctx)))
      return fail('exit_blocked');
    return this.#detach(cmd.actorId,'NORMAL_EXIT');
  }

  #detach(actorId,reason) {
    const current = this.#active.get(actorId);
    if (!current) return {ok:true};
    this.#active.delete(actorId);
    if (current.kind === 'helm') this.#pilots.delete(current.hostId);
    try {
      try { current.binding?.release(reason); }
      finally { current.aligned.release?.(reason); }
      return {ok:true};
    } catch { return fail('detach_failed'); }
  }

  release(actorId,reason) {
    if (this.#busy) return fail('unavailable');
    this.#busy = true;
    try { return this.#detach(actorId,reason); }
    finally { this.#busy = false; }
  }

  dispose() {
    if (this.#busy) throw Error('Occupant actions busy');
    this.#disposed = true;
    for (const id of this.#active.keys()) this.release(id,'SESSION_TEARDOWN');
  }
}
