const roles = ['TANK', 'HEALER', 'DPS', 'SUPPORT', 'CC'];
const stances = ['ENGAGE', 'HOLD_FLAG', 'DEFENSIVE', 'CONSERVE', 'DISENGAGE'];
const id = value => typeof value === 'string' && value.trim().length > 0;
const squad = value => Number.isInteger(value) && value >= 0 && value < 4;
const success = value => ({ ok: true, value: structuredClone(value) });
const fail = (code, reasonZh) => ({ ok: false, code, reasonZh });
const compare = (a, b) => a < b ? -1 : a > b ? 1 : 0;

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
    const slots = this.list();
    if (r.companionId && slots.some(s => s.companionId === r.companionId)) {
      return fail('DUPLICATE_COMPANION', '该同伴已有席位');
    }
    if (slots.length === 24) return fail('RAID_FULL', '团队已满');
    const prefix = 'ABCD'[r.squadIndex];
    const slotId = [0, 1, 2, 3, 4, 5].map(i => prefix + i).find(key => !slots.some(s => s.slotId === key));
    if (!slotId) return fail('SQUAD_FULL', '小队已满');
    const { squadIndex, actorId, controller, peerId, companionId, role } = r;
    const slot = { slotId, squadIndex, actorId, controller, peerId, companionId, role };
    this.#slots.set(actorId, slot);
    if (peerId) this.#owners.set(actorId, peerId);
    return this.#commit(r, null, slot);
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

  restore(save) {
    const d = save?.data;
    const invalid = () => { throw new TypeError('Invalid raid snapshot'); };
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
    this.#slots = next.#slots;
    this.#owners = next.#owners;
    this.#receipts = next.#receipts;
    this.#revision = d.revision;
  }
}
