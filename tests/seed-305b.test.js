import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, '..');
const FIXTURE_PATH = path.join(REPO_ROOT, 'rust', 'seed_core', 'fixtures', 'native', '305b.json');
const BASELINE_SHA = '65783083a067b7a82284d7e97d939f4ccb3e4e38';

const SQUAD_COUNT = 4;
const SEATS_PER_SQUAD = 6;
const MAX_SEATS = SQUAD_COUNT * SEATS_PER_SQUAD;

function sha256Hex(text) {
  return crypto.createHash('sha256').update(text, 'utf8').digest('hex');
}

// --- Mirrors rust/seed_core/src/raid_seats.rs ---

function createRaidPartySeats(partyId) {
  return {
    party_id: partyId,
    rev: 0,
    current_tick: 0,
    next_ticket_seq: 1,
    next_transition_seq: 1,
    seats: Array.from({ length: MAX_SEATS }, () => null),
    commander_seat: null,
    settlements: new Map(),
    cumulative_awarded_units: 0,
    transition_log: [],
  };
}

function recordTransition(party, tick, memberId, seatIndex, fromState, toState) {
  const seq = party.next_transition_seq;
  party.next_transition_seq += 1;
  party.transition_log.push({
    seq,
    tick,
    member_id: memberId,
    seat_index: seatIndex,
    from_state: fromState,
    to_state: toState,
  });
}

function findMemberSeat(party, memberId) {
  return party.seats.findIndex((s) => s !== null && s.member_id === memberId);
}

function findTicketSeat(party, ticketId) {
  return party.seats.findIndex((s) => s !== null && s.ticket_id === ticketId);
}

function sweepExpired(party, nowTick) {
  party.current_tick = nowTick;
  const released = [];
  for (let idx = 0; idx < MAX_SEATS; idx += 1) {
    const occ = party.seats[idx];
    if (!occ) continue;
    if (
      (occ.lifecycle === 'Invited' || occ.lifecycle === 'DisconnectedHold') &&
      nowTick >= occ.expires_at_tick
    ) {
      const priorState = occ.lifecycle;
      const expiredAt = occ.expires_at_tick;
      const memberId = occ.member_id;
      party.seats[idx] = null;
      if (party.commander_seat === idx) party.commander_seat = null;
      recordTransition(party, nowTick, memberId, idx, priorState, 'Left');
      released.push({
        seat_index: idx,
        member_id: memberId,
        prior_state: priorState,
        expired_at_tick: expiredAt,
      });
    }
  }
  return released;
}

function reserveSlot(party, member, ttlTicks, nowTick = party.current_tick) {
  if (!member.member_id || !member.member_id.trim()) {
    return { ok: false, error: 'EmptyIdentifier' };
  }
  if (member.squad_hint != null && (member.squad_hint < 0 || member.squad_hint >= SQUAD_COUNT)) {
    return { ok: false, error: 'InvalidSquad' };
  }

  party.current_tick = nowTick;
  sweepExpired(party, nowTick);

  const existingSeat = findMemberSeat(party, member.member_id);
  if (existingSeat !== -1) {
    return { ok: false, error: 'MemberAlreadySeated', seat_index: existingSeat };
  }

  const vacant = party.seats.filter((s) => s === null).length;
  if (vacant === 0) {
    return { ok: false, error: 'RaidFull' };
  }

  let targetSeat = -1;
  if (member.squad_hint != null) {
    const start = member.squad_hint * SEATS_PER_SQUAD;
    const end = start + SEATS_PER_SQUAD;
    for (let i = start; i < end; i += 1) {
      if (party.seats[i] === null) {
        targetSeat = i;
        break;
      }
    }
    if (targetSeat === -1) {
      return { ok: false, error: 'SquadFull', squad_index: member.squad_hint };
    }
  } else {
    targetSeat = party.seats.findIndex((s) => s === null);
    if (targetSeat === -1) {
      return { ok: false, error: 'RaidFull' };
    }
  }

  const squadIndex = Math.floor(targetSeat / SEATS_PER_SQUAD);
  const slotInSquad = targetSeat % SEATS_PER_SQUAD;
  const seq = party.next_ticket_seq;
  party.next_ticket_seq += 1;
  const ticketId = `ticket:${party.party_id}:${targetSeat}:${seq}`;
  const expiresAt = nowTick + Math.max(1, ttlTicks);

  party.seats[targetSeat] = {
    seat_index: targetSeat,
    squad_index: squadIndex,
    slot_in_squad: slotInSquad,
    ticket_id: ticketId,
    member_id: member.member_id,
    kind: member.kind,
    lifecycle: 'Invited',
    expires_at_tick: expiresAt,
    prior_following: false,
    injured: Boolean(member.injured),
  };
  recordTransition(party, nowTick, member.member_id, targetSeat, 'Vacant', 'Invited');

  return {
    ok: true,
    ticket: {
      ticket_id: ticketId,
      party_id: party.party_id,
      squad_index: squadIndex,
      slot_in_squad: slotInSquad,
      seat_index: targetSeat,
      member_id: member.member_id,
      kind: member.kind,
      expires_at_tick: expiresAt,
    },
  };
}

function acceptInvite(party, ticketId, willing, asFollowing, nowTick) {
  party.current_tick = nowTick;
  const idx = findTicketSeat(party, ticketId);
  if (idx === -1) return { ok: false, error: 'TicketMismatch' };
  const occ = party.seats[idx];
  if (occ.lifecycle !== 'Invited') return { ok: false, error: 'InvalidTransition' };

  if (nowTick >= occ.expires_at_tick) {
    party.seats[idx] = null;
    recordTransition(party, nowTick, occ.member_id, idx, 'Invited', 'Left');
    return { ok: false, error: 'ReservationExpired' };
  }
  if (!willing) {
    party.seats[idx] = null;
    recordTransition(party, nowTick, occ.member_id, idx, 'Invited', 'Left');
    return { ok: false, error: 'ConsentRefused' };
  }

  const nextState = asFollowing ? 'Following' : 'Active';
  occ.lifecycle = nextState;
  occ.expires_at_tick = null;
  party.rev += 1;
  recordTransition(party, nowTick, occ.member_id, idx, 'Invited', nextState);
  return { ok: true, seat_index: idx };
}

function declineInvite(party, ticketId, nowTick) {
  party.current_tick = nowTick;
  const idx = findTicketSeat(party, ticketId);
  if (idx === -1) return { ok: false, error: 'TicketMismatch' };
  const occ = party.seats[idx];
  if (occ.lifecycle !== 'Invited') return { ok: false, error: 'InvalidTransition' };
  party.seats[idx] = null;
  recordTransition(party, nowTick, occ.member_id, idx, 'Invited', 'Left');
  return { ok: true, seat_index: idx };
}

function markDowned(party, memberId, injured, nowTick) {
  party.current_tick = nowTick;
  const idx = findMemberSeat(party, memberId);
  if (idx === -1) return { ok: false, error: 'MemberNotFound' };
  const occ = party.seats[idx];
  if (!['Active', 'Following', 'Downed'].includes(occ.lifecycle)) {
    return { ok: false, error: 'InvalidTransition' };
  }
  const prior = occ.lifecycle;
  occ.lifecycle = 'Downed';
  if (injured) occ.injured = true;
  if (party.commander_seat === idx) party.commander_seat = null;
  recordTransition(party, nowTick, memberId, idx, prior, 'Downed');
  return { ok: true };
}

function reviveMember(party, memberId, injuredReturn, nowTick) {
  party.current_tick = nowTick;
  const idx = findMemberSeat(party, memberId);
  if (idx === -1) return { ok: false, error: 'MemberNotFound' };
  const occ = party.seats[idx];
  if (occ.lifecycle !== 'Downed') return { ok: false, error: 'InvalidTransition' };
  occ.lifecycle = 'Active';
  occ.injured = injuredReturn;
  recordTransition(party, nowTick, memberId, idx, 'Downed', 'Active');
  return { ok: true };
}

function markDead(party, memberId, nowTick) {
  party.current_tick = nowTick;
  const idx = findMemberSeat(party, memberId);
  if (idx === -1) return { ok: false, error: 'MemberNotFound' };
  const occ = party.seats[idx];
  if (occ.lifecycle === 'Invited') return { ok: false, error: 'InvalidTransition' };
  const prior = occ.lifecycle;
  occ.lifecycle = 'Dead';
  if (party.commander_seat === idx) party.commander_seat = null;
  recordTransition(party, nowTick, memberId, idx, prior, 'Dead');
  return { ok: true };
}

function leaveParty(party, memberId, nowTick) {
  party.current_tick = nowTick;
  const idx = findMemberSeat(party, memberId);
  if (idx === -1) return { ok: false, error: 'MemberNotFound' };
  const prior = party.seats[idx].lifecycle;
  party.seats[idx] = null;
  if (party.commander_seat === idx) party.commander_seat = null;
  party.rev += 1;
  recordTransition(party, nowTick, memberId, idx, prior, 'Left');
  return { ok: true, seat_index: idx };
}

function beginDisconnectHold(party, memberId, nowTick, holdTtl) {
  party.current_tick = nowTick;
  const idx = findMemberSeat(party, memberId);
  if (idx === -1) return { ok: false, error: 'MemberNotFound' };
  const occ = party.seats[idx];
  if (!['Active', 'Following', 'Downed'].includes(occ.lifecycle)) {
    return { ok: false, error: 'InvalidTransition' };
  }
  const prior = occ.lifecycle;
  const expiresAt = nowTick + Math.max(1, holdTtl);
  occ.prior_following = prior === 'Following';
  occ.lifecycle = 'DisconnectedHold';
  occ.expires_at_tick = expiresAt;
  if (party.commander_seat === idx) party.commander_seat = null;
  recordTransition(party, nowTick, memberId, idx, prior, 'DisconnectedHold');
  return { ok: true, expires_at_tick: expiresAt };
}

function reconnectFromHold(party, memberId, nowTick) {
  party.current_tick = nowTick;
  const idx = findMemberSeat(party, memberId);
  if (idx === -1) return { ok: false, error: 'MemberNotFound' };
  const occ = party.seats[idx];
  if (occ.lifecycle !== 'DisconnectedHold') return { ok: false, error: 'InvalidTransition' };
  if (nowTick >= occ.expires_at_tick) {
    party.seats[idx] = null;
    recordTransition(party, nowTick, memberId, idx, 'DisconnectedHold', 'Left');
    return { ok: false, error: 'ReservationExpired' };
  }
  const restored = occ.prior_following ? 'Following' : 'Active';
  occ.lifecycle = restored;
  occ.expires_at_tick = null;
  recordTransition(party, nowTick, memberId, idx, 'DisconnectedHold', restored);
  return { ok: true, seat_index: idx, lifecycle: restored };
}

function authorizeCommander(party, memberId) {
  const idx = findMemberSeat(party, memberId);
  if (idx === -1) return { ok: false, error: 'NotAuthorizedCommander' };
  const occ = party.seats[idx];
  if (!['Active', 'Following'].includes(occ.lifecycle)) {
    return { ok: false, error: 'NotAuthorizedCommander' };
  }
  party.commander_seat = idx;
  return { ok: true, seat_index: idx };
}

function getCommanderId(party) {
  if (party.commander_seat === null) return null;
  const occ = party.seats[party.commander_seat];
  if (!occ || !['Active', 'Following'].includes(occ.lifecycle)) return null;
  return occ.member_id;
}

function settleRaidReward(party, settlementId, totalRewardUnits, nowTick) {
  if (!settlementId || !settlementId.trim()) {
    return { ok: false, error: 'EmptyIdentifier' };
  }
  if (party.settlements.has(settlementId)) {
    const existing = party.settlements.get(settlementId);
    return {
      ok: true,
      payout: {
        settlement_id: existing.settlement_id,
        settled_tick: existing.settled_tick,
        recipient_ids: [],
        total_awarded_units: 0,
        per_member_units: {},
        was_duplicate: true,
      },
    };
  }

  party.current_tick = nowTick;
  sweepExpired(party, nowTick);

  const recipientIds = [];
  for (const occ of party.seats) {
    if (occ && occ.lifecycle !== 'Invited' && occ.lifecycle !== 'Left') {
      recipientIds.push(occ.member_id);
    }
  }

  const perMember = {};
  let awardedTotal = 0;
  if (recipientIds.length > 0) {
    const base = Math.floor(totalRewardUnits / recipientIds.length);
    const rem = totalRewardUnits % recipientIds.length;
    for (let i = 0; i < recipientIds.length; i += 1) {
      perMember[recipientIds[i]] = base + (i < rem ? 1 : 0);
    }
    awardedTotal = totalRewardUnits;
  }

  party.cumulative_awarded_units += awardedTotal;
  const payout = {
    settlement_id: settlementId,
    settled_tick: nowTick,
    recipient_ids: recipientIds,
    total_awarded_units: awardedTotal,
    per_member_units: perMember,
    was_duplicate: false,
  };
  party.settlements.set(settlementId, payout);
  return { ok: true, payout };
}

// --- Mirrors rust/seed_core/src/companion.rs ---

function createCompanionRegistry() {
  return { residents: new Map() };
}

function registerResident(reg, residentId, displayName, homeRegionId, willingToJoin) {
  if (reg.residents.has(residentId)) return { ok: false, error: 'DuplicateResidentId' };
  reg.residents.set(residentId, {
    resident_id: residentId,
    display_name: displayName,
    home_region_id: homeRegionId,
    current_region_id: homeRegionId,
    health_state: 'Healthy',
    willing_to_join: willingToJoin,
    presence: { kind: 'WorldPool' },
  });
  return { ok: true };
}

function recruitCompanion(reg, residentId, party, squadHint, nowTick, ttlTicks) {
  const rec = reg.residents.get(residentId);
  if (!rec) return { ok: false, error: 'ResidentNotFound' };
  if (rec.presence.kind === 'PartyBound') return { ok: false, error: 'AlreadyRecruited' };
  if (rec.health_state === 'Dead') return { ok: false, error: 'ResidentDead' };
  if (!rec.willing_to_join) return { ok: false, error: 'ConsentRefused' };

  const res = reserveSlot(
    party,
    {
      member_id: residentId,
      kind: 'NpcCompanion',
      squad_hint: squadHint,
      willing: true,
      injured: rec.health_state === 'Injured',
    },
    ttlTicks,
    nowTick,
  );
  if (!res.ok) return res;
  const acc = acceptInvite(party, res.ticket.ticket_id, true, true, nowTick);
  if (!acc.ok) return acc;

  rec.presence = {
    kind: 'PartyBound',
    party_id: party.party_id,
    seat_index: acc.seat_index,
    order: 'Follow',
  };
  return {
    ok: true,
    binding: {
      resident_id: residentId,
      party_id: party.party_id,
      seat_index: acc.seat_index,
      order: 'Follow',
      health_state: rec.health_state,
    },
  };
}

function syncCompanionHealth(reg, residentId, newState, party, nowTick) {
  const rec = reg.residents.get(residentId);
  if (!rec) return { ok: false, error: 'ResidentNotFound' };
  if (rec.health_state === 'Dead' && newState !== 'Dead') {
    return { ok: false, error: 'ResidentDead' };
  }
  const prior = rec.health_state;
  if (rec.presence.kind === 'PartyBound') {
    if (newState === 'Downed') {
      const r = markDowned(party, residentId, true, nowTick);
      if (!r.ok) return r;
    } else if (newState === 'Dead') {
      const r = markDead(party, residentId, nowTick);
      if (!r.ok) return r;
    } else if (newState === 'Injured' && prior === 'Downed') {
      const r = reviveMember(party, residentId, true, nowTick);
      if (!r.ok) return r;
    } else if (newState === 'Healthy' && prior === 'Downed') {
      const r = reviveMember(party, residentId, false, nowTick);
      if (!r.ok) return r;
    }
  }
  rec.health_state = newState;
  return { ok: true };
}

function dismissCompanion(reg, residentId, party, returnRegionId, nowTick) {
  const rec = reg.residents.get(residentId);
  if (!rec) return { ok: false, error: 'ResidentNotFound' };
  if (rec.presence.kind !== 'PartyBound') return { ok: false, error: 'NotRecruited' };
  const vacatedSeat = rec.presence.seat_index;
  if (findMemberSeat(party, residentId) !== -1) {
    leaveParty(party, residentId, nowTick);
  }
  rec.presence = { kind: 'WorldPool' };
  if (returnRegionId) rec.current_region_id = returnRegionId;
  return {
    ok: true,
    receipt: {
      resident_id: residentId,
      vacated_seat_index: vacatedSeat,
      return_region_id: rec.current_region_id,
      health_state: rec.health_state,
    },
  };
}

function auditSingleIdentity(reg) {
  let worldPoolCount = 0;
  let partyBoundCount = 0;
  const boundSeats = new Set();
  for (const [key, rec] of reg.residents.entries()) {
    if (key !== rec.resident_id) return { ok: false, duplicate_clone_count: 1 };
    if (rec.presence.kind === 'WorldPool') {
      worldPoolCount += 1;
    } else {
      const seatKey = `${rec.presence.party_id}:${rec.presence.seat_index}`;
      if (boundSeats.has(seatKey)) return { ok: false, duplicate_clone_count: 1 };
      boundSeats.add(seatKey);
      partyBoundCount += 1;
    }
  }
  return {
    ok: true,
    total_unique_residents: reg.residents.size,
    world_pool_count: worldPoolCount,
    party_bound_count: partyBoundCount,
    duplicate_clone_count: 0,
  };
}

export function record305bFixture() {
  const cases = [];

  // 1. 4 squads x 6 seats = 24 shared NPC/player seats & 25th seat strict rejection
  const fullParty = createRaidPartySeats('raid_cinder_gate');
  let npcCount = 0;
  let playerCount = 0;
  for (let i = 0; i < MAX_SEATS; i += 1) {
    const squad = Math.floor(i / SEATS_PER_SQUAD);
    const kind = i === 0 ? 'Player' : i % 2 === 0 ? 'NpcCompanion' : 'NpcMercenary';
    const memberId = i === 0 ? 'player_warden' : `npc_unit_${String(i).padStart(2, '0')}`;
    const res = reserveSlot(fullParty, { member_id: memberId, kind, squad_hint: squad, willing: true }, 50, 100);
    acceptInvite(fullParty, res.ticket.ticket_id, true, i !== 0, 105);
    if (kind === 'Player') playerCount += 1;
    else npcCount += 1;
  }
  const overflow25 = reserveSlot(
    fullParty,
    { member_id: 'npc_overflow_25', kind: 'NpcMercenary', squad_hint: null, willing: true },
    50,
    110,
  );
  cases.push({
    caseId: 'raid_24_shared_seats_and_25th_rejected',
    input: { squad_count: SQUAD_COUNT, seats_per_squad: SEATS_PER_SQUAD, attempted_members: 25 },
    expected: {
      occupied_seats: fullParty.seats.filter((s) => s !== null).length,
      vacant_seats: fullParty.seats.filter((s) => s === null).length,
      player_count: playerCount,
      npc_count: npcCount,
      overflow_25th_ok: overflow25.ok,
      overflow_25th_error: overflow25.error,
    },
  });

  // 2. Full lifecycle: invite/decline, consent refusal, following/downed/injured-return/dead/leave
  const lifeParty = createRaidPartySeats('raid_lifecycle');
  const declinedTicket = reserveSlot(
    lifeParty,
    { member_id: 'npc_reluctant', kind: 'NpcCompanion', squad_hint: 0, willing: true },
    20,
    10,
  ).ticket;
  const declineRes = declineInvite(lifeParty, declinedTicket.ticket_id, 12);

  const refusedTicket = reserveSlot(
    lifeParty,
    { member_id: 'npc_unwilling', kind: 'NpcCompanion', squad_hint: 0, willing: false },
    20,
    14,
  ).ticket;
  const consentRes = acceptInvite(lifeParty, refusedTicket.ticket_id, false, true, 15);

  const lyraTicket = reserveSlot(
    lifeParty,
    { member_id: 'npc_lyra', kind: 'NpcCompanion', squad_hint: 1, willing: true },
    30,
    16,
  ).ticket;
  const lyraAccept = acceptInvite(lifeParty, lyraTicket.ticket_id, true, true, 18);
  authorizeCommander(lifeParty, 'npc_lyra');
  const commanderBeforeDowned = getCommanderId(lifeParty);
  markDowned(lifeParty, 'npc_lyra', true, 25);
  const commanderAfterDowned = getCommanderId(lifeParty);
  reviveMember(lifeParty, 'npc_lyra', true, 30);
  const injuredAfterRevive = lifeParty.seats[lyraAccept.seat_index].injured;
  markDead(lifeParty, 'npc_lyra', 35);
  const reviveDeadRes = reviveMember(lifeParty, 'npc_lyra', false, 36);
  const leaveRes = leaveParty(lifeParty, 'npc_lyra', 40);

  cases.push({
    caseId: 'lifecycle_invite_decline_consent_downed_injured_dead_leave',
    input: { member_id: 'npc_lyra', squad_hint: 1 },
    expected: {
      declined_seat_released: declineRes.ok && declineRes.seat_index === 0,
      consent_refused_error: consentRes.error,
      lyra_seat_index: lyraAccept.seat_index,
      commander_before_downed: commanderBeforeDowned,
      commander_after_downed: commanderAfterDowned,
      injured_after_revive: injuredAfterRevive,
      revive_dead_error: reviveDeadRes.error,
      left_seat_index: leaveRes.seat_index,
      remaining_occupied: lifeParty.seats.filter((s) => s !== null).length,
    },
  });

  // 3. Short-disconnect hold: duplicate recruit rejected, reconnect preserves seat, sweep releases expired
  const holdParty = createRaidPartySeats('raid_disconnect_hold');
  const ta = reserveSlot(holdParty, { member_id: 'player_a', kind: 'Player', squad_hint: 0, willing: true }, 20, 200).ticket;
  const seatA = acceptInvite(holdParty, ta.ticket_id, true, false, 202).seat_index;
  const tb = reserveSlot(holdParty, { member_id: 'player_b', kind: 'Player', squad_hint: 0, willing: true }, 20, 200).ticket;
  const seatB = acceptInvite(holdParty, tb.ticket_id, true, false, 202).seat_index;

  const holdA = beginDisconnectHold(holdParty, 'player_a', 210, 60);
  const holdB = beginDisconnectHold(holdParty, 'player_b', 210, 60);
  const dupWhileHold = reserveSlot(
    holdParty,
    { member_id: 'player_a', kind: 'Player', squad_hint: 1, willing: true },
    20,
    220,
  );
  const reconnectA = reconnectFromHold(holdParty, 'player_a', 250);
  const sweepBefore = sweepExpired(holdParty, 269);
  const sweepAtExpiry = sweepExpired(holdParty, 270);

  cases.push({
    caseId: 'short_disconnect_hold_and_ttl_expiry_sweep',
    input: { hold_ttl: 60, disconnect_tick: 210, expires_at_tick: 270 },
    expected: {
      hold_a_expires: holdA.expires_at_tick,
      hold_b_expires: holdB.expires_at_tick,
      duplicate_recruit_during_hold_error: dupWhileHold.error,
      reconnected_a_seat: reconnectA.seat_index,
      reconnected_a_preserved_exact_seat: reconnectA.seat_index === seatA,
      swept_before_expiry_count: sweepBefore.length,
      swept_at_expiry_member: sweepAtExpiry[0].member_id,
      swept_at_expiry_seat: sweepAtExpiry[0].seat_index,
      swept_seat_matches_b: sweepAtExpiry[0].seat_index === seatB,
      player_b_present_after_sweep: findMemberSeat(holdParty, 'player_b') !== -1,
    },
  });

  // 4. Companion single world resident identity (zero clone, health sync, clean return to WorldPool)
  const compParty = createRaidPartySeats('raid_companion_single_id');
  const reg = createCompanionRegistry();
  registerResident(reg, 'res_blacksmith_kain', 'Kain', 'region_ash_harbor', true);
  registerResident(reg, 'res_hermit_sol', 'Sol', 'region_ash_harbor', false);
  const dupReg = registerResident(reg, 'res_blacksmith_kain', 'Kain Clone', 'region_ash_harbor', true);
  const unwillingRecruit = recruitCompanion(reg, 'res_hermit_sol', compParty, 0, 100, 20);
  const recruited = recruitCompanion(reg, 'res_blacksmith_kain', compParty, 0, 100, 20);
  const auditBound = auditSingleIdentity(reg);
  syncCompanionHealth(reg, 'res_blacksmith_kain', 'Downed', compParty, 120);
  syncCompanionHealth(reg, 'res_blacksmith_kain', 'Injured', compParty, 130);
  const dismissed = dismissCompanion(reg, 'res_blacksmith_kain', compParty, 'region_ash_harbor', 140);
  const auditReturned = auditSingleIdentity(reg);

  cases.push({
    caseId: 'companion_single_world_resident_identity',
    input: { resident_id: 'res_blacksmith_kain', return_region_id: 'region_ash_harbor' },
    expected: {
      duplicate_register_error: dupReg.error,
      unwilling_recruit_error: unwillingRecruit.error,
      bound_resident_id: recruited.binding.resident_id,
      bound_seat_index: recruited.binding.seat_index,
      audit_bound_total_unique: auditBound.total_unique_residents,
      audit_bound_party_count: auditBound.party_bound_count,
      audit_bound_duplicate_clones: auditBound.duplicate_clone_count,
      dismissed_health_state: dismissed.receipt.health_state,
      audit_returned_world_pool_count: auditReturned.world_pool_count,
      audit_returned_party_count: auditReturned.party_bound_count,
      audit_returned_duplicate_clones: auditReturned.duplicate_clone_count,
    },
  });

  // 5. Idempotent reward settlement: double-settlement produces 0 additional payout
  const rewardParty = createRaidPartySeats('raid_idempotent_reward');
  for (const [id, kind] of [
    ['player_lead', 'Player'],
    ['npc_archer', 'NpcCompanion'],
    ['npc_shield', 'NpcMercenary'],
  ]) {
    const t = reserveSlot(rewardParty, { member_id: id, kind, squad_hint: 0, willing: true }, 20, 500).ticket;
    acceptInvite(rewardParty, t.ticket_id, true, false, 505);
  }
  const firstPay = settleRaidReward(rewardParty, 'boss_cinder_drake_01', 1000, 600).payout;
  const secondPay = settleRaidReward(rewardParty, 'boss_cinder_drake_01', 1000, 605).payout;

  cases.push({
    caseId: 'idempotent_raid_reward_double_settlement_zero_payout',
    input: { settlement_id: 'boss_cinder_drake_01', reward_units: 1000, participants: 3 },
    expected: {
      first_was_duplicate: firstPay.was_duplicate,
      first_total_awarded: firstPay.total_awarded_units,
      first_per_member_units: firstPay.per_member_units,
      second_was_duplicate: secondPay.was_duplicate,
      second_total_awarded: secondPay.total_awarded_units,
      cumulative_awarded_units: rewardParty.cumulative_awarded_units,
    },
  });

  const body = {
    baselineSha: BASELINE_SHA,
    module: 'party_raid_seats_companion_305b',
    status: 'recorded',
    version: 1,
    cases,
  };
  return {
    ...body,
    sha256: sha256Hex(JSON.stringify(body)),
  };
}

export function verify305bFixture(fixtureObj) {
  const fresh = record305bFixture();
  assert.equal(fixtureObj.baselineSha, BASELINE_SHA);
  assert.equal(fixtureObj.module, 'party_raid_seats_companion_305b');
  assert.equal(fixtureObj.status, 'recorded');
  assert.equal(fixtureObj.version, 1);
  assert.equal(fixtureObj.cases.length, fresh.cases.length);

  const { sha256: declaredSha, ...rest } = fixtureObj;
  assert.equal(declaredSha, sha256Hex(JSON.stringify(rest)), 'embedded sha256 must match payload');
  assert.equal(declaredSha, fresh.sha256, 'fixture sha256 must match fresh deterministic recording');

  for (let i = 0; i < fresh.cases.length; i += 1) {
    assert.equal(fixtureObj.cases[i].caseId, fresh.cases[i].caseId);
    assert.deepEqual(fixtureObj.cases[i].expected, fresh.cases[i].expected);
  }
}

if (process.env.SEED_RECORD_305B === '1') {
  const payload = `${JSON.stringify(record305bFixture(), null, 2)}\n`;
  fs.mkdirSync(path.dirname(FIXTURE_PATH), { recursive: true });
  fs.writeFileSync(FIXTURE_PATH, payload, 'utf8');
}

test('305B fixture schema, double-record SHA-256 determinism, and committed parity', () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'seed-305b-'));
  try {
    const rec1 = `${JSON.stringify(record305bFixture(), null, 2)}\n`;
    const rec2 = `${JSON.stringify(record305bFixture(), null, 2)}\n`;
    const p1 = path.join(tmpDir, 'rec1.json');
    const p2 = path.join(tmpDir, 'rec2.json');
    fs.writeFileSync(p1, rec1, 'utf8');
    fs.writeFileSync(p2, rec2, 'utf8');

    const h1 = sha256Hex(fs.readFileSync(p1, 'utf8'));
    const h2 = sha256Hex(fs.readFileSync(p2, 'utf8'));
    assert.equal(h1, h2, 'double-record file SHA-256 must match 100%');

    assert.equal(fs.existsSync(FIXTURE_PATH), true, 'fixtures/native/305b.json must exist');
    const committedText = fs.readFileSync(FIXTURE_PATH, 'utf8');
    assert.equal(sha256Hex(committedText), h1, 'committed 305b.json must match fresh oracle');

    const parsed = JSON.parse(committedText);
    verify305bFixture(parsed);
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});

test('305B 24-seat party, lifecycle, disconnect hold TTL, single-identity companion, and idempotent settlement invariants', () => {
  const fixture = record305bFixture();
  const byId = new Map(fixture.cases.map((c) => [c.caseId, c.expected]));

  const full = byId.get('raid_24_shared_seats_and_25th_rejected');
  assert.equal(full.occupied_seats, 24);
  assert.equal(full.vacant_seats, 0);
  assert.equal(full.player_count, 1);
  assert.equal(full.npc_count, 23);
  assert.equal(full.overflow_25th_ok, false);
  assert.equal(full.overflow_25th_error, 'RaidFull');

  const life = byId.get('lifecycle_invite_decline_consent_downed_injured_dead_leave');
  assert.equal(life.declined_seat_released, true);
  assert.equal(life.consent_refused_error, 'ConsentRefused');
  assert.equal(life.lyra_seat_index, 6);
  assert.equal(life.commander_before_downed, 'npc_lyra');
  assert.equal(life.commander_after_downed, null);
  assert.equal(life.injured_after_revive, true);
  assert.equal(life.revive_dead_error, 'InvalidTransition');
  assert.equal(life.left_seat_index, 6);
  assert.equal(life.remaining_occupied, 0);

  const hold = byId.get('short_disconnect_hold_and_ttl_expiry_sweep');
  assert.equal(hold.duplicate_recruit_during_hold_error, 'MemberAlreadySeated');
  assert.equal(hold.reconnected_a_preserved_exact_seat, true);
  assert.equal(hold.swept_before_expiry_count, 0);
  assert.equal(hold.swept_at_expiry_member, 'player_b');
  assert.equal(hold.swept_seat_matches_b, true);
  assert.equal(hold.player_b_present_after_sweep, false);

  const comp = byId.get('companion_single_world_resident_identity');
  assert.equal(comp.duplicate_register_error, 'DuplicateResidentId');
  assert.equal(comp.unwilling_recruit_error, 'ConsentRefused');
  assert.equal(comp.bound_resident_id, 'res_blacksmith_kain');
  assert.equal(comp.audit_bound_total_unique, 2);
  assert.equal(comp.audit_bound_duplicate_clones, 0);
  assert.equal(comp.dismissed_health_state, 'Injured');
  assert.equal(comp.audit_returned_world_pool_count, 2);
  assert.equal(comp.audit_returned_party_count, 0);
  assert.equal(comp.audit_returned_duplicate_clones, 0);

  const reward = byId.get('idempotent_raid_reward_double_settlement_zero_payout');
  assert.equal(reward.first_was_duplicate, false);
  assert.equal(reward.first_total_awarded, 1000);
  assert.equal(reward.second_was_duplicate, true);
  assert.equal(reward.second_total_awarded, 0);
  assert.equal(reward.cumulative_awarded_units, 1000);
});

test('305B negative tamper detection: mutating an expected value fails verification', () => {
  const tampered = record305bFixture();
  const target = tampered.cases.find(
    (c) => c.caseId === 'idempotent_raid_reward_double_settlement_zero_payout',
  );
  assert.ok(target, 'expected idempotent_raid_reward_double_settlement_zero_payout case');
  target.expected.second_total_awarded = 1000;
  assert.throws(() => verify305bFixture(tampered));
});
