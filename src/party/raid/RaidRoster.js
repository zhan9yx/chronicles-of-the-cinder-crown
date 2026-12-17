const roles = ['TANK', 'HEALER', 'DPS', 'SUPPORT', 'CC'];
const stances = ['ENGAGE', 'HOLD_FLAG', 'DEFENSIVE', 'CONSERVE', 'DISENGAGE'];
const dangerousKeys = new Set(['__proto__', 'constructor', 'prototype']);
const hasOwn = (obj, key) => Object.prototype.hasOwnProperty.call(obj, key);
const id = value => typeof value === 'string' && value.trim().length > 0 && !dangerousKeys.has(value);
const squad = value => Number.isInteger(value) && value >= 0 && value < 4;
const success = value => ({ ok: true, value: structuredClone(value) });
const fail = (code, reasonZh) => ({ ok: false, code, reasonZh });
const compare = (a, b) => a < b ? -1 : a > b ? 1 : 0;

function readPlainRecord(value) {
  if (value === null || typeof value !== 'object' || Array.isArray(value)) return null;
  const proto = Object.getPrototypeOf(value);
  if (proto !== Object.prototype && proto !== null) return null;
  const keys = Reflect.ownKeys(value);
  const out = Object.create(null);
  for (let i = 0; i < keys.length; i += 1) {
    const key = keys[i];
    if (typeof key !== 'string' || dangerousKeys.has(key)) return null;
    const desc = Object.getOwnPropertyDescriptor(value, key);
    if (!desc || !desc.enumerable || !hasOwn(desc, 'value')) return null;
    out[key] = desc.value;
  }
  return out;
}

// Saves may pass through a JSON store which reorders object properties.
function sortedCopy(value) {
  if (Array.isArray(value)) return value.map(sortedCopy);
  if (value === null || typeof value !== 'object') return value;
  return Object.fromEntries(Object.keys(value).sort().map(key => [key, sortedCopy(value[key])]));
}
const sameFields = (a, b) => JSON.stringify(sortedCopy(a)) === JSON.stringify(sortedCopy(b));

function validJoin(r) {
  return id(r.actorId) && roles.includes(r.role) && squad(r.squadIndex)
    && Number.isSafeInteger(r.expectedRevision) && r.expectedRevision >= 0
    && (r.controller === 'human' ? id(r.peerId) && r.companionId === null
      : r.controller === 'npc_ai' && r.peerId === null && id(r.companionId));
}

function validOrder(r) {
  return Array.isArray(r.targetSquads) && r.targetSquads.length > 0
    && r.targetSquads.every(squad) && new Set(r.targetSquads).size === r.targetSquads.length
    && stances.includes(r.stance) && (r.focusTargetId === null || id(r.focusTargetId))
    && (r.flagPos === null ? r.stance !== 'HOLD_FLAG'
      : [r.flagPos?.x, r.flagPos?.y, r.flagPos?.z].every(Number.isFinite));
}

// Copy only the wire fields, in a stable order. A client cannot assign
// itself a slot, change leadership or inject fields into a replay receipt.
function joinFields({ commandId, actorId, controller, peerId, companionId, role, squadIndex, expectedRevision }) {
  return { commandId, actorId, controller, peerId, companionId, role, squadIndex, expectedRevision };
}

function orderFields({ commandId, targetSquads, stance, flagPos, focusTargetId }) {
  return {
    commandId, targetSquads: [...targetSquads].sort(), stance,
    flagPos: flagPos && { x: flagPos.x, y: flagPos.y, z: flagPos.z }, focusTargetId,
  };
}

export class RaidRoster {
  #slots = new Map();
  #owners = new Map();
  #receipts = new Map();
  #reservations = new Map();
  #reservationSeq = 0;
  #revision = 0;

  constructor({ raidId, commanderId }) {
    if (!id(raidId) || !id(commanderId)) throw new TypeError('Invalid raid identity');
    this.raidId = raidId;
    this.commanderId = commanderId;
  }

  get revision() { return this.#revision; }

  list() {
    return structuredClone([...this.#slots.values()].sort((a, b) => compare(a.slotId, b.slotId)));
  }

  listReservations() {
    return structuredClone([...this.#reservations.values()].map(entry => ({
      reservationId: entry.reservationId,
      slotId: entry.slotId,
      squadIndex: entry.request.squadIndex,
      actorId: entry.request.actorId,
      controller: entry.request.controller,
      peerId: entry.request.peerId,
      companionId: entry.request.companionId,
      role: entry.request.role,
      commandId: entry.request.commandId,
    })).sort((a, b) => compare(a.slotId, b.slotId)));
  }

  #findReservationConflict(r) {
    for (const entry of this.#reservations.values()) {
      if (entry.request.commandId === r.commandId) return fail('COMMAND_CONFLICT', '指令编号已有待提交预留');
      if (entry.request.actorId === r.actorId) return fail('DUPLICATE_ACTOR', '该成员席位已预留');
      if (r.peerId && entry.request.peerId === r.peerId) return fail('DUPLICATE_PEER', '该玩家席位已预留');
      if (r.companionId && entry.request.companionId === r.companionId) {
        return fail('DUPLICATE_COMPANION', '该同伴席位已预留');
      }
    }
    return null;
  }

  #pickFreeSlot(squadIndex, slots) {
    const prefix = 'ABCD'[squadIndex];
    return [0, 1, 2, 3, 4, 5].map(i => prefix + i).find(key => {
      if (slots.some(s => s.slotId === key)) return false;
      for (const entry of this.#reservations.values()) {
        if (entry.slotId === key) return false;
      }
      return true;
    }) ?? null;
  }

  #repeat(request, issuerId) {
    const receipt = this.#receipts.get(request.commandId);
    if (!receipt) return null;
    return receipt.issuerId === issuerId && sameFields(request, receipt.request)
      ? success(receipt.value) : fail('COMMAND_CONFLICT', '指令编号已用于其他请求');
  }

  #commit(request, issuerId, value) {
    this.#receipts.set(request.commandId, { request, issuerId, value });
    this.#revision++;
    return success(value);
  }

  join(request) {
    if (!id(request?.commandId) || !validJoin(request)) return fail('INVALID_JOIN', '入队信息无效');
    const r = joinFields(request);
    const repeat = this.#repeat(r, null);
    if (repeat) return repeat;
    if (r.expectedRevision !== this.revision) return fail('STALE_REVISION', '队伍状态已变化');
    if (this.#slots.has(r.actorId)) return fail('DUPLICATE_ACTOR', '该成员已入队');
    if (r.peerId && [...this.#owners.values()].includes(r.peerId)) {
      return fail('DUPLICATE_PEER', '该玩家已有席位');
    }
    if (this.#reservations.size > 0) {
      const reservedErr = this.#findReservationConflict(r);
      if (reservedErr) return reservedErr;
    }
    const slots = this.list();
    if (r.companionId && slots.some(s => s.companionId === r.companionId)) {
      return fail('DUPLICATE_COMPANION', '该同伴已有席位');
    }
    if (slots.length + this.#reservations.size >= 24) return fail('RAID_FULL', '团队已满');
    const slotId = this.#pickFreeSlot(r.squadIndex, slots);
    if (!slotId) return fail('SQUAD_FULL', '小队已满');
    const { squadIndex, actorId, controller, peerId, companionId, role } = r;
    const slot = { slotId, squadIndex, actorId, controller, peerId, companionId, role };
    this.#slots.set(actorId, slot);
    if (peerId) this.#owners.set(actorId, peerId);
    return this.#commit(r, null, slot);
  }

  reserve(request) {
    const raw = readPlainRecord(request);
    if (!raw) return fail('INVALID_JOIN', '入队预留信息无效');
    const expectedRevision = raw.expectedRevision === undefined ? this.#revision : raw.expectedRevision;
    const candidate = { ...raw, expectedRevision };
    if (!id(candidate.commandId) || !validJoin(candidate)) return fail('INVALID_JOIN', '入队预留信息无效');
    const r = joinFields(candidate);
    if (this.#receipts.has(r.commandId)) return fail('COMMAND_CONFLICT', '指令编号已用于其他请求');
    const reservedErr = this.#findReservationConflict(r);
    if (reservedErr) return reservedErr;
    if (r.expectedRevision !== this.revision) return fail('STALE_REVISION', '队伍状态已变化');
    if (this.#slots.has(r.actorId)) return fail('DUPLICATE_ACTOR', '该成员已入队');
    if (r.peerId && [...this.#owners.values()].includes(r.peerId)) {
      return fail('DUPLICATE_PEER', '该玩家已有席位');
    }
    const slots = [...this.#slots.values()];
    if (r.companionId && slots.some(s => s.companionId === r.companionId)) {
      return fail('DUPLICATE_COMPANION', '该同伴已有席位');
    }
    if (slots.length + this.#reservations.size >= 24) return fail('RAID_FULL', '团队已满');
    const slotId = this.#pickFreeSlot(r.squadIndex, slots);
    if (!slotId) return fail('SQUAD_FULL', '小队已满');
    this.#reservationSeq += 1;
    const reservationId = 'res_' + this.#reservationSeq;
    this.#reservations.set(reservationId, { reservationId, slotId, request: r });
    return success({
      reservationId,
      slotId,
      squadIndex: r.squadIndex,
      actorId: r.actorId,
      controller: r.controller,
      peerId: r.peerId,
      companionId: r.companionId,
      role: r.role,
      baseRevision: this.#revision,
    });
  }

  commitReservation(reservationId) {
    if (typeof reservationId !== 'string' || !this.#reservations.has(reservationId)) {
      return fail('INVALID_RESERVATION', '预留席位不存在或已失效');
    }
    const entry = this.#reservations.get(reservationId);
    const { slotId, request: r } = entry;
    this.#reservations.delete(reservationId);
    if (this.#receipts.has(r.commandId)) return fail('COMMAND_CONFLICT', '指令编号已用于其他请求');
    if (this.#slots.has(r.actorId)) return fail('DUPLICATE_ACTOR', '该成员已入队');
    if (r.peerId && [...this.#owners.values()].includes(r.peerId)) {
      return fail('DUPLICATE_PEER', '该玩家已有席位');
    }
    const slots = [...this.#slots.values()];
    if (r.companionId && slots.some(s => s.companionId === r.companionId)) {
      return fail('DUPLICATE_COMPANION', '该同伴已有席位');
    }
    if (slots.some(s => s.slotId === slotId)) return fail('SLOT_OCCUPIED', '预留席位已被占用');
    if (slots.length >= 24) return fail('RAID_FULL', '团队已满');
    const { squadIndex, actorId, controller, peerId, companionId, role } = r;
    const slot = { slotId, squadIndex, actorId, controller, peerId, companionId, role };
    const committedRequest = { ...r, expectedRevision: this.#revision };
    this.#slots.set(actorId, slot);
    if (peerId) this.#owners.set(actorId, peerId);
    return this.#commit(committedRequest, null, slot);
  }

  releaseReservation(reservationId) {
    if (typeof reservationId !== 'string') return fail('INVALID_RESERVATION', '预留编号无效');
    const released = this.#reservations.delete(reservationId);
    return success({ reservationId, released });
  }

  leave(actorId) {
    const slot = this.#slots.get(actorId);
    if (!slot) return fail('NOT_MEMBER', '成员不在队中');
    this.#slots.delete(actorId);
    this.#owners.delete(actorId);
    this.#revision++;
    return success(slot);
  }

  handoff(actorId, controller, peerId) {
    const slot = this.#slots.get(actorId);
    if (!slot) return fail('NOT_MEMBER', '成员不在队中');
    const owner = this.#owners.get(actorId);
    if (!owner || !(controller === 'human' && peerId === owner || controller === 'npc_ai' && peerId === null)) {
      return fail('INVALID_OWNER', '控制权与原归属不符');
    }
    if (slot.controller === controller) return success(slot);
    const next = { ...slot, controller, peerId };
    this.#slots.set(actorId, next);
    this.#revision++;
    return success(next);
  }

  order(issuerId, order) {
    if (!id(issuerId) || !id(order?.commandId) || !validOrder(order)) {
      return fail('INVALID_ORDER', '小队指令无效');
    }
    const r = orderFields(order);
    const repeat = this.#repeat(r, issuerId);
    if (repeat) return repeat;
    const issuer = this.#slots.get(issuerId);
    // The host binds issuerId. Each squad's seat zero leads only that squad.
    const leader = issuer?.slotId.endsWith('0') && r.targetSquads.every(i => i === issuer.squadIndex);
    if (!issuer || (issuerId !== this.commanderId && !leader)) return fail('FORBIDDEN', '无权指挥目标小队');
    return this.#commit(r, issuerId, r);
  }

  serialize() {
    const receipts = [...this.#receipts.values()].sort((a, b) => compare(a.request.commandId, b.request.commandId));
    const owners = [...this.#owners].sort(([a], [b]) => compare(a, b));
    return { schemaVersion: 1, data: sortedCopy({
      raidId: this.raidId, commanderId: this.commanderId, revision: this.revision,
      slots: this.list(), owners, receipts,
    }) };
  }

  restore(save, options = undefined) {
    const d = save?.data;
    const invalid = () => { throw new TypeError('Invalid raid snapshot'); };
    let preserveReservations = false;
    if (options !== undefined) {
      const opts = readPlainRecord(options);
      if (!opts) invalid();
      const optKeys = Object.keys(opts);
      for (let i = 0; i < optKeys.length; i += 1) {
        if (optKeys[i] !== 'preserveReservations') invalid();
      }
      if (hasOwn(opts, 'preserveReservations') && typeof opts.preserveReservations !== 'boolean') invalid();
      preserveReservations = opts.preserveReservations === true;
    }
    if (save?.schemaVersion !== 1 || d?.raidId !== this.raidId || d.commanderId !== this.commanderId
      || !Number.isSafeInteger(d.revision) || !Array.isArray(d.slots) || !Array.isArray(d.receipts)
      || !Array.isArray(d.owners) || d.revision < d.receipts.length) invalid();
    const next = new RaidRoster(d);
    const joins = new Map();
    for (const { request, issuerId, value } of d.receipts) {
      if (!id(request.commandId) || next.#receipts.has(request.commandId)) invalid();
      if (issuerId === null) {
        if (!validJoin(request) || request.expectedRevision >= d.revision
          || !/^[A-D][0-5]$/.test(value.slotId) || value.slotId[0] !== 'ABCD'[request.squadIndex]) invalid();
        const r = joinFields(request);
        const { actorId, squadIndex, controller, peerId, companionId, role } = r;
        const slot = { slotId: value.slotId, squadIndex, actorId, controller, peerId, companionId, role };
        if (!sameFields(slot, value)) invalid();
        if ((joins.get(actorId)?.expectedRevision ?? -1) < r.expectedRevision) {
          joins.set(actorId, { ...slot, expectedRevision: r.expectedRevision });
        }
        next.#receipts.set(r.commandId, { request: r, issuerId, value: slot });
      } else {
        if (!id(issuerId) || !validOrder(request)) invalid();
        const r = orderFields(request);
        if (!sameFields(r, value)) invalid();
        next.#receipts.set(r.commandId, { request: r, issuerId, value: r });
      }
    }
    const occupied = new Set();
    const companions = new Set();
    const peers = new Set();
    for (const s of d.slots) {
      const joined = joins.get(s.actorId);
      if (!joined || next.#slots.has(s.actorId) || occupied.has(s.slotId)) invalid();
      const { expectedRevision, ...slot } = joined;
      if (slot.peerId) {
        if (peers.has(slot.peerId)) invalid();
        peers.add(slot.peerId);
        next.#owners.set(slot.actorId, slot.peerId);
        if (s.controller === 'npc_ai') Object.assign(slot, { controller: 'npc_ai', peerId: null });
      } else {
        if (companions.has(slot.companionId)) invalid();
        companions.add(slot.companionId);
      }
      if (!sameFields(slot, s)) invalid();
      occupied.add(s.slotId);
      next.#slots.set(slot.actorId, slot);
    }
    if (!sameFields([...next.#owners].sort(([a], [b]) => compare(a, b)), d.owners)) invalid();
    if (preserveReservations && this.#reservations.size > 0) {
      const kept = new Map();
      const nextSlots = [...next.#slots.values()];
      for (const [resId, entry] of this.#reservations) {
        const r = entry.request;
        const collides = next.#receipts.has(r.commandId)
          || next.#slots.has(r.actorId)
          || (r.peerId && [...next.#owners.values()].includes(r.peerId))
          || (r.companionId && nextSlots.some(s => s.companionId === r.companionId))
          || nextSlots.some(s => s.slotId === entry.slotId)
          || nextSlots.length + kept.size >= 24;
        if (!collides) kept.set(resId, entry);
      }
      this.#reservations = kept;
    } else {
      this.#reservations.clear();
    }
    this.#slots = next.#slots;
    this.#owners = next.#owners;
    this.#receipts = next.#receipts;
    this.#revision = d.revision;
  }
}
