import test from 'node:test';
import assert from 'node:assert/strict';

import { actionNames } from '../src/core/creature_motion/CreatureActions.js';
import { createActorId, createWorldId } from '../src/core/IdentityIds.js';
import { SECONDS_PER_HOUR } from '../src/time/CalendarRules.js';
import { WorldClock } from '../src/time/WorldClock.js';
import { SpatialDomainId } from '../src/physics/SurfaceTypes.js';
import { subject, subjectKey } from '../src/domain/world/WorldContext.js';
import { compileStatuses } from '../src/domain/world/StatusEffects.js';
import { InventoryService } from '../src/domain/inventory/InventoryService.js';
import { ALL_ITEMS_CATALOG } from '../src/rules/UnifiedRulesAndNarrativeBridge.js';
import { siteSubject } from '../src/world/placement/SiteSubjects.js';
import { WildernessStream } from '../src/app/WildernessStream.js';
import { SPECIES } from '../src/ai/ecology/SpeciesEcology.js';
import { families } from '../src/ai/ecology/FamilyCatalog.js';
import { rollCamp } from '../src/ai/ecology/VariantSpawner.js';
import { allocateSight, cadenceHz, sense } from '../src/ai/ecology/CampPerception.js';
import { decideMonster, resolveMonsterSelf } from '../src/ai/ecology/MonsterTactics.js';
import { openParley, resolveParley } from '../src/ai/ecology/MonsterParley.js';
import { CampSimulation } from '../src/ai/ecology/CampSimulation.js';

const WORLD_ID = createWorldId({ deterministicSeed: 'turn20k-camp-world' });
const OTHER_WORLD_ID = createWorldId({ deterministicSeed: 'turn20k-other-world' });
const HERO_ID = createActorId({ deterministicSeed: 'turn20k-hero' });
const PRIVATE_LEAK_RE = /private|memory|bluff|cunning|secret|hidden|seed|weight|suspicion|deceptionDC|insightMet/i;

const pos = (x = 0, z = 0, y = 0) => ({ x, y, z });
const anchor = (id, kind, x, z = 0, slots = 2, roofed = false) => ({ id, kind, pos: pos(x, z), slots, roofed });
const roundTrip = value => JSON.parse(JSON.stringify(value));

function keyedRoll(seed) {
  return key => {
    let h = 2166136261;
    const text = `${seed}/${key}`;
    for (let i = 0; i < text.length; i += 1) {
      h = Math.imul(h ^ text.charCodeAt(i), 16777619);
    }
    h = Math.imul(h ^ (h >>> 16), 0x7feb352d);
    return ((h ^ (h >>> 15)) >>> 0) / 4294967296;
  };
}

function makeFrame(simMs, dtMs = 50, { hour = 14, day = 0, tick, weather = 'clear', patch = {} } = {}) {
  const gameSec = day * 86400 + Math.floor(hour * SECONDS_PER_HOUR);
  const clock = new WorldClock({ totalGameSeconds: gameSec });
  return {
    simMs,
    dtMs,
    tick: tick ?? Math.max(1, Math.floor(simMs / 50)),
    revision: 3,
    interval: null,
    date: clock.getCalendarDate(),
    weather,
    gameSec,
    gameSeconds: gameSec,
    worldId: WORLD_ID,
    authority: 'solo',
    domainId: SpatialDomainId.OVERWORLD,
    floorId: 0,
    spatialRevision: 1,
    ...patch,
  };
}

function makeGoblinSpawn(campId = 'ridge_watch', capacity = 6, extraAnchors = []) {
  return {
    regionId: 'north',
    campId,
    biomeId: 'frost',
    capacity,
    ring: 'R3',
    allowedTiers: [0, 3],
    center: pos(0, 0),
    radiusM: 35,
    anchors: [
      anchor('post', 'lookout', 2, 0, 1),
      anchor('command', 'command', 0, 0, 1),
      anchor('embers', 'fire', 3, 2, 4),
      anchor('beds', 'bed', -3, 0, 4),
      anchor('roof', 'shelter', -2, -3, 4, true),
      anchor('path', 'route', 6, 0, 2),
      anchor('escape_route', 'escape', -10, 0, 2),
      ...extraAnchors,
    ],
  };
}

function assertRegisteredClips(decisions, actors) {
  const byActor = new Map(actors.map(a => [a.actorId, a]));
  for (const d of decisions) {
    const a = byActor.get(d.actorId);
    if (d.clip === null) {
      assert.equal(a.availableActions.includes('idle'), false);
    } else {
      assert.ok(Object.hasOwn(actionNames, d.clip), `unregistered clip: ${d.clip}`);
      assert.ok(a.availableActions.includes(d.clip), `actor ${d.actorId} lacks clip ${d.clip}`);
    }
  }
}

test('reference exemplar: leader dispatches sentry to sound, timid guards retreat, relief holds watch, reload matches, and silenced leader cannot dispatch', () => {
  const spawn = makeGoblinSpawn('exemplar_camp', 5);
  const roll = keyedRoll('t20k-exemplar');
  const roster = rollCamp(spawn, { species: SPECIES.goblin_scavenger, roll: () => 0.999 });
  assert.equal(roster.appearances[0].tier, 3);
  const [chief, sentry, timid, relief, distant] = roster.actors;
  chief.pos = pos(0, 0);
  sentry.pos = pos(2, 0);
  timid.pos = pos(-1, 1);
  relief.pos = pos(1, -2);
  distant.pos = pos(30, 0);
  roster.records = [
    { actorId: chief.actorId, morale: 90, values: { boldness: 0.7, sociability: 0.65 } },
    { actorId: sentry.actorId, morale: 85, values: { boldness: 0.65, sociability: 0.5 } },
    { actorId: timid.actorId, morale: 55, values: { boldness: 0.2, sociability: 0.4 } },
    { actorId: relief.actorId, morale: 80, values: { boldness: 0.55, sociability: 0.5 } },
    { actorId: distant.actorId, morale: 80, values: { boldness: 0.6, sociability: 0.5 } },
  ];

  const soundOrigin = pos(10, 4);
  const hiddenPlayer = pos(22, 12);
  let emitSound = true;
  let reachSound = true;
  const ports = {
    worldId: WORLD_ID,
    roll,
    species: SPECIES,
    reachable: (_actorId, target) => {
      if (!reachSound && target.x === soundOrigin.x && target.z === soundOrigin.z) return false;
      return true;
    },
    observe: actorId => {
      if (emitSound && actorId === chief.actorId) {
        return [{ kind: 'sound', sourceId: HERO_ID, origin: soundOrigin, simMs: 50, strength: 45, occlusion: 0 }];
      }
      return [];
    },
  };

  const sim = new CampSimulation(ports);
  sim.mount(spawn, roster);
  const players = [{ actorId: HERO_ID, alive: true, pos: hiddenPlayer }];
  const out = sim.step(makeFrame(50, 50, { tick: 1 }), players);
  const byId = new Map(out.decisions.map(d => [d.actorId, d]));

  assertRegisteredClips(out.decisions, roster.actors);
  assert.doesNotMatch(JSON.stringify(out), PRIVATE_LEAK_RE);
  assert.doesNotMatch(JSON.stringify(sim.actors()), PRIVATE_LEAK_RE);

  assert.equal(byId.get(chief.actorId).kind, 'signal');
  assert.equal(byId.get(chief.actorId).duty, 'dispatch');
  assert.equal(byId.get(chief.actorId).action, null);

  assert.equal(byId.get(sentry.actorId).kind, 'move');
  assert.equal(byId.get(sentry.actorId).duty, 'investigate_sound');
  assert.deepEqual(byId.get(sentry.actorId).destination, soundOrigin);
  assert.notDeepEqual(byId.get(sentry.actorId).destination, hiddenPlayer);
  assert.equal(byId.get(sentry.actorId).action, null);

  assert.equal(byId.get(timid.actorId).kind, 'move');
  assert.equal(byId.get(timid.actorId).duty, 'guard_retreat');
  assert.equal(byId.get(timid.actorId).anchorId, 'escape_route');
  assert.equal(byId.get(timid.actorId).action, null);

  assert.equal(byId.get(relief.actorId).duty, undefined);
  assert.equal(byId.get(distant.actorId).duty, undefined);

  // When the watch sentry (index 1 at night) is dispatched, relief steps into hold_watch at lookout.
  const nightSim = new CampSimulation(ports);
  nightSim.mount(spawn, roster);
  const nightOut = nightSim.step(makeFrame(50, 50, { hour: 22, tick: 1 }), players);
  const nightById = new Map(nightOut.decisions.map(d => [d.actorId, d]));
  assert.equal(nightById.get(chief.actorId).duty, 'dispatch');
  assert.equal(nightById.get(sentry.actorId).duty, 'investigate_sound');
  assert.equal(nightById.get(timid.actorId).duty, 'guard_retreat');
  assert.equal(nightById.get(relief.actorId).duty, 'hold_watch');
  assert.equal(nightById.get(relief.actorId).anchorId, 'post');
  nightSim.dispose();

  // Mid-alert save/restore reproduces identical directives deterministically.
  emitSound = false;
  const saved = roundTrip(sim.serialize());
  const copy = new CampSimulation(ports);
  copy.restore(saved);
  assert.deepEqual(copy.step(makeFrame(100, 50, { tick: 2 }), players), sim.step(makeFrame(100, 50, { tick: 2 }), players));

  // Unreachable sound origin triggers explicit fallback without crashing or inventing a lock.
  reachSound = false;
  const blocked = copy.step(makeFrame(150, 50, { tick: 3 }), players);
  const blockedChief = blocked.decisions.find(d => d.actorId === chief.actorId);
  assert.equal(blockedChief.kind, 'idle');
  assert.equal(blockedChief.fallbackReason, 'unreachable');

  // No reachable retreat anchor gives timid an explicit no_retreat_anchor fallback.
  reachSound = true;
  const bareSpawn = makeGoblinSpawn('bare_retreat', 3);
  bareSpawn.anchors = [anchor('post', 'lookout', 2, 0, 1)];
  const bareRoster = rollCamp(bareSpawn, { species: SPECIES.goblin_scavenger, roll: () => 0.999 });
  bareRoster.records = [
    { actorId: bareRoster.actors[0].actorId, values: { boldness: 0.7 } },
    { actorId: bareRoster.actors[1].actorId, values: { boldness: 0.65 } },
    { actorId: bareRoster.actors[2].actorId, values: { boldness: 0.15 } },
  ];
  const bareSim = new CampSimulation({
    worldId: WORLD_ID,
    roll,
    species: SPECIES,
    observe: id => id === bareRoster.actors[0].actorId
      ? [{ kind: 'sound', sourceId: HERO_ID, origin: soundOrigin, simMs: 50, strength: 45, occlusion: 0 }]
      : [],
  });
  bareSim.mount(bareSpawn, bareRoster);
  const bareOut = bareSim.step(makeFrame(50, 50, { tick: 1 }), players);
  const bareTimid = bareOut.decisions.find(d => d.actorId === bareRoster.actors[2].actorId);
  assert.equal(bareTimid.kind, 'idle');
  assert.equal(bareTimid.fallbackReason, 'no_retreat_anchor');

  // Throat-broken leader cannot dispatch others and must investigate alone.
  const muteRoster = roundTrip(roster);
  muteRoster.actors[0].brokenParts = ['throat'];
  emitSound = true;
  const muteSim = new CampSimulation(ports);
  muteSim.mount(spawn, muteRoster);
  const muteOut = muteSim.step(makeFrame(50, 50, { tick: 1 }), players);
  const muteById = new Map(muteOut.decisions.map(d => [d.actorId, d]));
  assert.equal(muteById.get(chief.actorId).duty, 'investigate_sound');
  assert.deepEqual(muteById.get(chief.actorId).destination, soundOrigin);
  assert.equal(muteById.get(sentry.actorId).duty, undefined);
  assert.equal(muteById.get(timid.actorId).duty, undefined);

  sim.dispose();
  copy.dispose();
  bareSim.dispose();
  muteSim.dispose();
});

test('perception gates: distinct rejection reasons, LKP-only search, tracks and sounds never grant lock or overwrite confirmed targets', () => {
  const baseMem = { pos: pos(0, 0), yaw: 0 };
  const sightAt = (z, patch = {}) => ({ kind: 'sight', sourceId: HERO_ID, origin: pos(0, z), simMs: 50, strength: 1, occlusion: 0, ...patch });
  const ctx = { domainId: 0, floorId: 0, spatialRevision: 5, gameSec: 100 };

  assert.equal(sense(baseMem, [sightAt(4, { domainId: 1 })], 500, ctx).sightReason, 'cross_domain');
  assert.equal(sense(baseMem, [sightAt(4, { floorId: 1 })], 500, ctx).sightReason, 'cross_floor');
  assert.equal(sense(baseMem, [sightAt(4, { spatialRevision: 4 })], 500, ctx).sightReason, 'stale_revision');
  assert.equal(sense(baseMem, [sightAt(4, { authorized: false })], 500, ctx).sightReason, 'unauthorized');
  assert.equal(sense(baseMem, [sightAt(4, { sightStatus: 'probe_failed' })], 500, ctx).sightReason, 'probe_failed');
  assert.equal(sense(baseMem, [sightAt(4, { sightEvidence: false })], 500, ctx).sightReason, 'missing_sight_evidence');
  assert.equal(sense(baseMem, [sightAt(4, { hidden: true })], 500, ctx).sightReason, 'hidden');
  assert.equal(sense(baseMem, [sightAt(4, { occlusion: 1 })], 500, ctx).sightReason, 'occluded');
  assert.equal(sense(baseMem, [sightAt(40)], 500, ctx).sightReason, 'out_of_range');
  assert.equal(sense({ ...baseMem, skippedSight: true }, [], 500, ctx).sightReason, 'ray_budget_skipped');

  // Probe throwing maps cleanly to probe_failed without mutating state into COMBAT.
  const thrown = sense(baseMem, [sightAt(4)], 500, { ...ctx, sightProbe: () => { throw new Error('boom'); } });
  assert.equal(thrown.state, 'ROUTINE');
  assert.equal(thrown.sightReason, 'probe_failed');

  // Confirmed target remains at LKP when next sample is occluded/cross-floor; sound never overwrites it.
  const locked = sense(baseMem, [sightAt(5)], 4000, ctx);
  assert.equal(locked.state, 'COMBAT');
  assert.deepEqual(locked.lastKnown, pos(0, 5));
  const lost = sense(locked.memory, [
    sightAt(12, { floorId: 2 }),
    { kind: 'sound', sourceId: 'decoy', origin: pos(9, 0), simMs: 100, strength: 45, occlusion: 0 },
  ], 200, ctx);
  assert.equal(lost.state, 'SEARCH_LKP');
  assert.equal(lost.sightReason, 'cross_floor');
  assert.deepEqual(lost.lastKnown, pos(0, 5));
  assert.equal(lost.memory.targetId, HERO_ID);

  // Confirmed curious disguise target is not wiped by a sound.
  const curious = sense(baseMem, [{ kind: 'disguise', sourceId: HERO_ID, origin: pos(0, 2), simMs: 50, strength: 1 }], 500, ctx);
  assert.equal(curious.state, 'CURIOUS');
  const afterNoise = sense(curious.memory, [{ kind: 'sound', sourceId: 'decoy', origin: pos(8, 0), simMs: 100, strength: 45 }], 50, ctx);
  assert.equal(afterNoise.memory.targetId, HERO_ID);
  assert.deepEqual(afterNoise.lastKnown, pos(0, 2));

  // Visible fresh track yields INVESTIGATE without target lock; occluded/expired tracks are ignored.
  const occludedTrack = sense(baseMem, [{ kind: 'track', sourceId: 'tr1', origin: pos(0, 3), simMs: 50, occlusion: 1 }], 50, ctx);
  assert.equal(occludedTrack.state, 'ROUTINE');
  const expiredTrack = sense(baseMem, [{ kind: 'track', sourceId: 'tr2', origin: pos(0, 3), simMs: 50, observedAt: 10, expiresAt: 50 }], 50, ctx);
  assert.equal(expiredTrack.state, 'ROUTINE');
  const seenTrack = sense(baseMem, [{ kind: 'track', sourceId: 'tr3', origin: pos(0, 4), simMs: 50, observedAt: 90, expiresAt: 200 }], 50, ctx);
  assert.equal(seenTrack.state, 'INVESTIGATE');
  assert.equal(seenTrack.memory.targetId, null);
  assert.equal(seenTrack.memory.evidenceKind, 'track');
  assert.deepEqual(seenTrack.lastKnown, pos(0, 4));

  // CampSimulation routes visible track through sightProbe into investigate_track directive with no combat action.
  const spawn = makeGoblinSpawn('track_camp', 1);
  spawn.allowedTiers = [0];
  const roster = rollCamp(spawn, { species: SPECIES.goblin_scavenger, roll: keyedRoll('tr') });
  let allowProbe = false;
  const sim = new CampSimulation({
    worldId: WORLD_ID,
    roll: keyedRoll('tr'),
    sightProbe: () => (allowProbe ? { ok: true, visible: true } : { ok: false, reason: 'unverified' }),
    observe: () => [{ kind: 'territory', sourceId: 'scuff_1', origin: pos(0, 5), simMs: 50, observedAt: 50400, expiresAt: 52000 }],
  });
  sim.mount(spawn, roster);
  const blocked = sim.step(makeFrame(50, 50, { tick: 1 }), [{ actorId: HERO_ID, alive: true, pos: pos(0, 15) }]);
  assert.equal(blocked.decisions[0].duty, undefined);
  allowProbe = true;
  const opened = sim.step(makeFrame(100, 50, { tick: 2 }), [{ actorId: HERO_ID, alive: true, pos: pos(0, 15) }]);
  assert.equal(opened.decisions[0].duty, 'investigate_track');
  assert.deepEqual(opened.decisions[0].destination, pos(0, 5));
  assert.equal(opened.decisions[0].action, null);

  // Paused and guest frames make zero mutations.
  const snap = sim.serialize();
  assert.deepEqual(sim.step(makeFrame(150, 50, { tick: 3, patch: { paused: true } }), []), { decisions: [], sounds: [], appearances: [] });
  assert.deepEqual(sim.step(makeFrame(200, 50, { tick: 4, patch: { authority: 'guest' } }), []), { decisions: [], sounds: [], appearances: [] });
  assert.deepEqual(sim.serialize(), snap);

  // Cadence & allocateSight cap remain intact.
  assert.equal(cadenceHz(20, false), 20);
  assert.equal(cadenceHz(50, false), 5);
  assert.equal(cadenceHz(100, false), 0.5);
  assert.equal(cadenceHz(200, false), 0);
  assert.equal(allocateSight(['e', 'd', 'c', 'b', 'a'], 0).ids.length, 4);

  sim.dispose();
});

test('reference exemplar: companions contend for the last food, loser disputes or yields without unauthorized damage or fabricated drops', () => {
  const ration = anchor('last_ration', 'food', 0, 2, 1);
  const spawn = {
    regionId: 'north',
    campId: 'ration_camp',
    biomeId: 'frost',
    capacity: 4,
    ring: 'R1',
    allowedTiers: [0],
    center: pos(0, 0),
    radiusM: 20,
    anchors: [ration, anchor('den', 'den', -5, 0, 4, true), anchor('escape', 'escape', -8, 0, 2)],
  };
  const roll = keyedRoll('t20k-food');
  const roster = rollCamp(spawn, { species: SPECIES.mossback_bear, roll });
  const [boldWinner, boldLoser, timidLoser, sharer] = roster.actors;
  boldWinner.pos = pos(0, 1);
  boldLoser.pos = pos(2, 1);
  timidLoser.pos = pos(-2, 1);
  sharer.pos = pos(0, -1);
  roster.records = [
    { actorId: boldWinner.actorId, hungry: true, morale: 80, values: { intelligence: 8, hunger: 0.95, boldness: 0.85, sociability: 0.2 } },
    { actorId: boldLoser.actorId, hungry: true, morale: 80, values: { intelligence: 8, hunger: 0.95, boldness: 0.8, sociability: 0.2 } },
    { actorId: timidLoser.actorId, hungry: true, morale: 40, values: { intelligence: 8, hunger: 0.9, boldness: 0.15, sociability: 0.2 } },
    { actorId: sharer.actorId, hungry: false, morale: 70, values: { intelligence: 8, hunger: 0.1, boldness: 0.5, sociability: 0.9 } },
  ];

  const sim = new CampSimulation({
    worldId: WORLD_ID,
    roll,
    species: SPECIES,
    observe: id => id === sharer.actorId
      ? [{ kind: 'food', sourceId: 'last_ration', origin: pos(0, 2), simMs: 50, owned: true, ownerId: boldWinner.actorId }]
      : [],
  });
  sim.mount(spawn, roster);
  const out = sim.step(makeFrame(50, 50, { hour: 22, tick: 1 }), [{ actorId: HERO_ID, alive: true, pos: pos(12, 0) }]);
  const byId = new Map(out.decisions.map(d => [d.actorId, d]));

  assertRegisteredClips(out.decisions, roster.actors);
  assert.ok(out.decisions.every(d => d.action === null));

  // Only one bear reserves the last ration.
  assert.equal(out.decisions.filter(d => d.anchorId === 'last_ration').length, 1);
  assert.equal(byId.get(boldWinner.actorId).anchorId, 'last_ration');
  assert.equal(byId.get(boldWinner.actorId).activity, 'contest_food');

  // Losing bold contender moves toward holder in a visible dispute.
  const loserDec = byId.get(boldLoser.actorId);
  assert.equal(loserDec.activity, 'dispute');
  assert.equal(loserDec.kind, 'move');
  assert.deepEqual(loserDec.destination, boldWinner.pos);
  assert.equal(loserDec.action, null);

  // Losing timid contender yields instead of grabbing.
  const timidDec = byId.get(timidLoser.actorId);
  assert.equal(timidDec.activity, 'yield');
  assert.equal(timidDec.anchorId, null);

  // Sated sociable sharer offers to share without fabricating inventory or taken drops.
  const sharerDec = byId.get(sharer.actorId);
  assert.equal(sharerDec.intent?.verb, 'share_food');
  assert.equal(sharerDec.action, null);
  const campState = sim.serialize().data.camps[0];
  assert.deepEqual(campState.taken, []);
  assert.ok(campState.actors.every(a => a.equippedIds.length === 0));

  // Same-position bold contender roars instead of emitting a zero-distance walk.
  sim.updatePose(boldLoser.actorId, boldWinner.pos);
  const closeOut = sim.step(makeFrame(100, 50, { hour: 22, tick: 2 }), [{ actorId: HERO_ID, alive: true, pos: pos(12, 0) }]);
  const closeLoser = closeOut.decisions.find(d => d.actorId === boldLoser.actorId);
  assert.equal(closeLoser.kind, 'signal');
  assert.equal(closeLoser.clip, 'roar');
  assert.equal(closeLoser.activity, 'dispute');

  // Cross-world and guest consume events are ignored cleanly.
  sim.consume({ eventId: 'xw', worldId: OTHER_WORLD_ID, type: 'ration.shared', actorId: boldWinner.actorId, payload: { campId: 'ration_camp', giverId: boldWinner.actorId, recipientId: boldLoser.actorId } });
  sim.consume({ eventId: 'guest-ev', authority: 'guest', type: 'ration.shared', actorId: boldWinner.actorId, payload: { campId: 'ration_camp', giverId: boldWinner.actorId, recipientId: boldLoser.actorId } });
  assert.ok(sim.serialize().data.camps[0].records.every(r => r.known === undefined));

  // Direct share_food decision expresses willingness without fabricating drops; empty availableActions gives explicit fallback.
  const sharerSubj = subject({
    worldId: WORLD_ID, kind: 'actor', id: 's1', tags: ['nocturnal'],
    values: { intelligence: 8, morale: 0.7, hunger: 0.1, boldness: 0.5, sociability: 0.95 },
  });
  const shareDec = decideMonster(
    { actorId: 's1', pos: pos(0, 0), alive: true, hpRatio: 1, int: 8, availableActions: ['idle', 'walk', 'backstep'] },
    {
      frame: makeFrame(50, 50, { hour: 22 }),
      worldId: WORLD_ID,
      self: sharerSubj,
      item: { id: 'last_ration', kind: 'food', pos: pos(1, 0), owned: true, ownerId: 'owner_1' },
      allyCount: 1,
      home: pos(-3, 0),
    },
  );
  assert.equal(shareDec.intent.verb, 'share_food');
  assert.equal(shareDec.activity, 'offer_share');
  assert.equal(shareDec.action, null);

  const noClipDec = decideMonster(
    { actorId: 'mute_1', pos: pos(0, 0), alive: true, hpRatio: 1, int: 8, availableActions: [] },
    { frame: makeFrame(50), directive: { kind: 'investigate_sound', destination: null } },
  );
  assert.equal(noClipDec.clip, null);
  assert.equal(noClipDec.fallbackReason, 'unreachable');

  sim.dispose();
});

test('decisionSelf integration: effective status projection is overlaid once without double-application and rejects getters/mismatches', () => {
  const spawn = makeGoblinSpawn('status_camp', 2);
  spawn.allowedTiers = [0];
  const roll = keyedRoll('t20k-eff');
  const roster = rollCamp(spawn, { species: SPECIES.goblin_scavenger, roll });
  const [coldActor, warmActor] = roster.actors;

  const statuses = compileStatuses([{
    id: 'actor.warmth',
    targets: ['actor'],
    unit: 'gameSec',
    policy: 'refresh',
    maxStacks: 1,
    modifiers: [{ field: 'coldExposure', op: 'mul', value: 0.5 }],
    tags: ['warmth'],
  }]);
  const f = makeFrame(50, 50, { hour: 14, tick: 1 });
  const coldBase = subject({ worldId: WORLD_ID, kind: 'actor', id: coldActor.actorId, tags: ['diurnal'], values: { coldExposure: 0.8 } });
  const warmBase = subject({ worldId: WORLD_ID, kind: 'actor', id: warmActor.actorId, tags: ['diurnal'], values: { coldExposure: 0.8 } });
  const applied = statuses.reduce([], [{
    op: 'apply', targetKey: warmBase.key, targetKind: 'actor', effectId: 'actor.warmth',
    sourceKey: subjectKey({ worldId: WORLD_ID, kind: 'item', id: 'soup_1' }), durationSec: 600,
  }], f);
  assert.equal(applied.ok, true);
  const warmProj = statuses.query(warmBase, applied.rows, f);
  assert.equal(warmProj.values.coldExposure, 0.4);

  const sim = new CampSimulation({
    worldId: WORLD_ID,
    roll,
    species: SPECIES,
    effective: id => {
      if (id === coldActor.actorId) return coldBase;
      if (id === warmActor.actorId) return { key: warmBase.key, kind: 'actor', tags: warmProj.tags, values: warmProj.values };
      return null;
    },
  });
  sim.mount(spawn, roster);
  const out = sim.step(f, [{ actorId: HERO_ID, alive: true, pos: pos(10, 0) }]);
  const byId = new Map(out.decisions.map(d => [d.actorId, d]));
  assert.equal(byId.get(coldActor.actorId).anchorId, 'roof');
  assert.notEqual(byId.get(warmActor.actorId).anchorId, 'roof');

  // Verify resolveMonsterSelf does not double-apply effective values and is idempotent with known facts.
  const known = [{
    key: subjectKey({ worldId: WORLD_ID, kind: 'actor', id: HERO_ID }),
    observedAt: f.gameSec - 60,
    expiresAt: f.gameSec + 600,
    kind: 'theft',
    eventId: 'ev-t',
    role: 'loser',
    outcome: 'lost',
    relation: 'hostile',
    weight: 1,
  }];
  const once = resolveMonsterSelf(warmActor, { worldId: WORLD_ID, effective: { key: warmBase.key, kind: 'actor', tags: warmProj.tags, values: warmProj.values }, known, frame: f }, WORLD_ID, 80);
  const twice = resolveMonsterSelf(warmActor, { worldId: WORLD_ID, self: once, known, frame: f }, WORLD_ID, 80);
  assert.equal(once.values.coldExposure, 0.4);
  assert.deepEqual(twice, once);

  // Getter on effective projection is never invoked and yields an explicit idle fallback.
  let getterRan = false;
  const badEff = { key: coldBase.key, kind: 'actor', tags: [] };
  Object.defineProperty(badEff, 'values', { enumerable: true, get() { getterRan = true; return {}; } });
  const badSim = new CampSimulation({
    worldId: WORLD_ID,
    roll,
    species: SPECIES,
    effective: id => (id === coldActor.actorId ? badEff : { key: subjectKey({ worldId: OTHER_WORLD_ID, kind: 'actor', id }), kind: 'actor', tags: [], values: {} }),
  });
  badSim.mount(spawn, roster);
  const badOut = badSim.step(f, [{ actorId: HERO_ID, alive: true, pos: pos(10, 0) }]);
  assert.equal(getterRan, false);
  const badCold = badOut.decisions.find(d => d.actorId === coldActor.actorId);
  const badWarm = badOut.decisions.find(d => d.actorId === warmActor.actorId);
  assert.equal(badCold.kind, 'idle');
  assert.equal(badCold.fallbackReason, 'invalid_effective');
  assert.equal(badWarm.kind, 'idle');
  assert.equal(badWarm.fallbackReason, 'cross_world_identity');

  sim.dispose();
  badSim.dispose();
});

test('reference exemplar: parley gates, grounded scene clues, spotted vs unspotted bluff, and all closure outcomes', () => {
  const baseCtx = { simMs: 100, firstContact: true, expectedLoot: 100, roll: () => 0.1 };
  const chief = { actorId: 'chief_1', int: 12, hpRatio: 1, cunning: 0.8, tier: 3, canParley: true };

  // Language, voice, intelligence, and leadership gates.
  assert.equal(openParley({ ...chief, canParley: false }, baseCtx), null);
  assert.equal(openParley({ ...chief, silenced: true }, baseCtx), null);
  assert.equal(openParley({ ...chief, brokenParts: ['throat'] }, baseCtx), null);
  assert.equal(openParley({ ...chief, int: 11 }, baseCtx), null);

  // Non-leader (tier 0) with high int/cunning cannot bluff.
  const gruntOffer = openParley({ ...chief, tier: 0 }, baseCtx);
  assert.ok(gruntOffer);
  assert.equal(gruntOffer.privateState.bluff, false);
  assert.equal(gruntOffer.dialogue.tellZh, null);

  // Grounded sceneEvidence: empty arena fabricates no side-path or footsteps without insight.
  const bareBluff = openParley(chief, { ...baseCtx, sceneEvidence: [] });
  assert.equal(bareBluff.dialogue.tellZh, null);
  const bareInsight = openParley(chief, { ...baseCtx, sceneEvidence: [], insight: 18 });
  assert.ok(bareInsight.dialogue.tellZh && !bareInsight.dialogue.tellZh.includes('石墙'));
  const flankedInsight = openParley(chief, { ...baseCtx, sceneEvidence: [{ kind: 'side_route' }, { kind: 'flanking_ally' }], insight: 18 });
  assert.ok(flankedInsight.dialogue.tellZh.includes('回望'));
  assert.ok(flankedInsight.dialogue.tellZh.includes('绕行'));

  // Helper to spin up a camp mid-offer (either bluffing or honest).
  const spawn = makeGoblinSpawn('parley_camp', 2);
  function setupOffer({ bluff }) {
    const simRoll = () => (bluff ? 0.05 : 0.99);
    const roster = rollCamp(spawn, { species: SPECIES.goblin_scavenger, roll: () => 0.999 });
    roster.actors[0].pos = pos(0, 0);
    roster.actors[1].pos = pos(4, 0);
    roster.records = [
      { actorId: roster.actors[0].actorId, morale: 45, expectedLoot: 100 },
      { actorId: roster.actors[1].actorId, morale: 38 },
    ];
    let seeEnemy = true;
    const sim = new CampSimulation({
      worldId: WORLD_ID,
      roll: simRoll,
      species: SPECIES,
      observe: id => (seeEnemy && id === roster.actors[0].actorId
        ? [{ kind: 'sight', sourceId: HERO_ID, origin: pos(0, 2), simMs: 2500, strength: 1, occlusion: 0 }]
        : []),
    });
    sim.mount(spawn, roster);
    const out = sim.step(makeFrame(2500, 2500, { tick: 1 }), [{ actorId: HERO_ID, alive: true, pos: pos(0, 2) }]);
    const talk = out.decisions.find(d => d.actorId === roster.actors[0].actorId);
    assert.equal(talk.kind, 'talk');
    assert.deepEqual(Object.keys(talk.dialogue).sort(), ['actorId', 'expiresAtMs', 'lineZh', 'optionIds', 'tellZh']);
    assert.doesNotMatch(JSON.stringify(talk.dialogue), PRIVATE_LEAK_RE);
    return { sim, chiefId: roster.actors[0].actorId, allyId: roster.actors[1].actorId, dialogue: talk.dialogue, setSee: v => { seeEnemy = v; } };
  }

  // Honest and bluffing offers share identical optionIds (no answer leakage).
  const bluffCase = setupOffer({ bluff: true });
  const honestCase = setupOffer({ bluff: false });
  assert.deepEqual(bluffCase.dialogue.optionIds, honestCase.dialogue.optionIds);

  // 1. Unspotted bluff: ambush, ZERO gold charged, ally alerted only to leader position.
  let charges = 0;
  const ambushAns = bluffCase.sim.answer(bluffCase.chiefId, 'ACCEPT_TOLL_TRUCE', { simMs: 3000, day: 0, insight: 4 }, () => { charges += 1; return true; });
  assert.equal(charges, 0);
  assert.equal(ambushAns.outcome, 'combat');
  assert.equal(ambushAns.consequence, 'ambush');
  assert.doesNotMatch(JSON.stringify(ambushAns), PRIVATE_LEAK_RE);
  const ambushCamp = bluffCase.sim.serialize().data.camps[0];
  assert.equal(ambushCamp.alarmed, true);
  assert.equal(ambushCamp.passageUntil, null);
  const allyMem = ambushCamp.records.find(r => r.actorId === bluffCase.allyId).memory;
  assert.deepEqual(allyMem.lastKnown, pos(0, 0));
  assert.equal(allyMem.targetId, null);
  assert.equal(bluffCase.sim.parleyOutcome('parley_camp').paidGp, 0);
  bluffCase.sim.dispose();

  // 2. Spotted bluff: exposed, ZERO gold charged, NOT alarmed, morale drops, ally regroups.
  const spottedCase = setupOffer({ bluff: true });
  charges = 0;
  const exposedAns = spottedCase.sim.answer(spottedCase.chiefId, 'ACCEPT_TOLL_TRUCE', { simMs: 3000, day: 0, insight: 18 }, () => { charges += 1; return true; });
  assert.equal(charges, 0);
  assert.equal(exposedAns.outcome, 'exposed');
  assert.equal(exposedAns.consequence, 'ruse_exposed');
  assert.doesNotMatch(JSON.stringify(exposedAns), PRIVATE_LEAK_RE);
  const exposedCamp = spottedCase.sim.serialize().data.camps[0];
  assert.equal(exposedCamp.alarmed, false);
  assert.equal(exposedCamp.records.find(r => r.actorId === spottedCase.chiefId).morale, 20);
  assert.equal(exposedCamp.records.find(r => r.actorId === spottedCase.allyId).morale, 26);
  // Weakened + spotted bluff with DEMAND_SURRENDER -> free surrender.
  const weakOffer = openParley({ ...chief, hpRatio: 0.2 }, { ...baseCtx, firstContact: false });
  const weakRes = resolveParley(weakOffer.privateState, 'DEMAND_SURRENDER', { simMs: 100, insight: 18 });
  assert.equal(weakRes.outcome, 'surrender');
  assert.equal(weakRes.consequence, 'ruse_exposed');
  assert.equal(weakRes.proposal.goldGp, 0);
  // Spotted bluff lowers INTIMIDATE DC by 4 (12 -> 8).
  assert.equal(resolveParley(weakOffer.privateState, 'INTIMIDATE', { simMs: 100, insight: 18, intimidation: 9 }).outcome, 'truce');
  assert.equal(resolveParley(weakOffer.privateState, 'INTIMIDATE', { simMs: 100, insight: 4, intimidation: 9 }).outcome, 'refused');
  // False accusation on honest offer -> refused.
  const honestDirect = openParley(chief, { ...baseCtx, roll: () => 0.99 });
  assert.equal(resolveParley(honestDirect.privateState, 'ACCEPT_TOLL_TRUCE', { simMs: 100, challenge: true }).consequence, 'false_accusation');
  spottedCase.sim.dispose();

  // 3. Honest paid truce -> charge called once, grants passage, duplicate answer ignored, expires next day.
  let paidTotal = 0;
  const paidAns = honestCase.sim.answer(honestCase.chiefId, 'ACCEPT_TOLL_TRUCE', { simMs: 3000, day: 0 }, gp => { paidTotal += gp; return true; });
  assert.equal(paidAns.outcome, 'truce');
  assert.equal(paidTotal, 65);
  assert.equal(honestCase.sim.answer(honestCase.chiefId, 'ACCEPT_TOLL_TRUCE', { simMs: 3001, day: 0 }, gp => { paidTotal += gp; return true; }), null);
  assert.equal(paidTotal, 65);
  assert.equal(honestCase.sim.serialize().data.camps[0].passageUntil, 1);
  assert.equal(honestCase.sim.parleyOutcome('parley_camp').paidGp, 65);
  // Re-contact on same day is suppressed; next day re-engages perception.
  honestCase.sim.step(makeFrame(4000, 1000, { day: 0, tick: 2 }), [{ actorId: HERO_ID, alive: true, pos: pos(0, 2) }]);
  assert.equal(honestCase.sim.serialize().data.camps[0].records[0].memory.suspicion, 0);
  honestCase.sim.step(makeFrame(5000, 1000, { day: 1, tick: 3 }), [{ actorId: HERO_ID, alive: true, pos: pos(0, 2) }]);
  assert.ok(honestCase.sim.serialize().data.camps[0].records[0].memory.suspicion > 0);
  honestCase.sim.dispose();

  // 4. Payment refused -> offer closed, no passage, alarmed, outcome persisted.
  const denyCase = setupOffer({ bluff: false });
  const denyAns = denyCase.sim.answer(denyCase.chiefId, 'ACCEPT_TOLL_TRUCE', { simMs: 3000, day: 0 }, () => false);
  assert.equal(denyAns.outcome, 'payment_refused');
  assert.equal(denyCase.sim.serialize().data.camps[0].offer, null);
  assert.equal(denyCase.sim.serialize().data.camps[0].passageUntil, null);
  assert.equal(denyCase.sim.serialize().data.camps[0].alarmed, true);
  assert.equal(denyCase.sim.answer(denyCase.chiefId, 'ACCEPT_TOLL_TRUCE', { simMs: 3010, day: 0 }, () => true), null);
  denyCase.sim.dispose();

  // 5. LEAVE -> cautious disengage without alarm or immediate attack.
  const leaveCase = setupOffer({ bluff: false });
  leaveCase.setSee(false);
  const leaveAns = leaveCase.sim.answer(leaveCase.chiefId, 'LEAVE', { simMs: 3000, day: 0 });
  assert.equal(leaveAns.outcome, 'leave');
  const leaveCamp = leaveCase.sim.serialize().data.camps[0];
  assert.equal(leaveCamp.alarmed, false);
  assert.equal(leaveCamp.records[0].memory.state, 'INVESTIGATE');
  assert.equal(leaveCamp.records[0].memory.targetId, null);
  leaveCase.sim.dispose();

  // 6. Attack interruption during active offer -> closed, alarmed, persisted across save/restore.
  const hitCase = setupOffer({ bluff: false });
  hitCase.sim.consume({ eventId: 'atk-1', type: 'combat.damage', payload: { targetId: hitCase.chiefId, sourceId: HERO_ID, origin: pos(0, 2), hpRatio: 0.6, simMs: 3100 } });
  const hitSaved = roundTrip(hitCase.sim.serialize());
  const hitRestored = new CampSimulation({ worldId: WORLD_ID, roll: keyedRoll('hit') });
  hitRestored.restore(hitSaved);
  assert.equal(hitRestored.parleyOutcome('parley_camp').outcome, 'interrupted');
  assert.equal(hitRestored.serialize().data.camps[0].alarmed, true);
  assert.equal(hitRestored.serialize().data.camps[0].offer, null);
  hitCase.sim.dispose();
  hitRestored.dispose();

  // 7. Timeout expiry -> closed, alarmed, outcome persisted.
  const expCase = setupOffer({ bluff: false });
  expCase.setSee(false);
  expCase.sim.step(makeFrame(10500, 8000, { tick: 2 }), [{ actorId: HERO_ID, alive: true, pos: pos(0, 2) }]);
  assert.equal(expCase.sim.parleyOutcome('parley_camp').outcome, 'expired');
  assert.equal(expCase.sim.serialize().data.camps[0].alarmed, true);
  assert.equal(expCase.sim.serialize().data.camps[0].offer, null);
  expCase.sim.dispose();

  // 8. Guest answer rejected without calling charge.
  const guestCase = setupOffer({ bluff: false });
  charges = 0;
  assert.equal(guestCase.sim.answer(guestCase.chiefId, 'ACCEPT_TOLL_TRUCE', { simMs: 3000, day: 0, authority: 'guest' }, () => { charges += 1; return true; }), null);
  assert.equal(charges, 0);
  guestCase.sim.dispose();

  // 9. Species without language cannot open parley inside CampSimulation.
  const bearSpawn = makeGoblinSpawn('bear_parley', 1);
  bearSpawn.allowedTiers = [0];
  const bearRoster = rollCamp(bearSpawn, { species: SPECIES.mossback_bear, roll: keyedRoll('bp') });
  bearRoster.records = [{ actorId: bearRoster.actors[0].actorId, int: 16, cunning: 0.9 }];
  const bearSim = new CampSimulation({
    worldId: WORLD_ID,
    roll: keyedRoll('bp'),
    observe: () => [{ kind: 'sight', sourceId: HERO_ID, origin: pos(0, 2), simMs: 2500, strength: 1 }],
  });
  bearSim.mount(bearSpawn, bearRoster);
  const bearOut = bearSim.step(makeFrame(2500, 2500, { tick: 1 }), [{ actorId: HERO_ID, alive: true, pos: pos(0, 2) }]);
  assert.notEqual(bearOut.decisions[0].kind, 'talk');
  bearSim.dispose();
});

test('two habit classes (diurnal vs nocturnal), load-order invariance, dormant hunger helpers, atomic save guards, and WildernessStream consumer', t => {
  const goblinSpawn = makeGoblinSpawn('diurnal_goblin', 3);
  goblinSpawn.allowedTiers = [0];
  const bearSpawn = {
    regionId: 'north',
    campId: 'nocturnal_bear',
    biomeId: 'frost',
    capacity: 2,
    ring: 'R1',
    allowedTiers: [0],
    center: pos(12, 0),
    radiusM: 20,
    anchors: [
      anchor('b_den', 'den', 10, 0, 2, true),
      anchor('b_grove', 'grove', 14, 0, 2),
      anchor('b_route', 'route', 16, 0, 2),
      anchor('b_spring', 'spring', 12, 3, 2),
    ],
  };
  const roll = keyedRoll('t20k-habits');
  const goblinRoster = rollCamp(goblinSpawn, { species: SPECIES.goblin_scavenger, roll });
  const bearRoster = rollCamp(bearSpawn, { species: SPECIES.mossback_bear, roll });

  // Confirm bound FamilyCatalog also exposes diurnal/nocturnal camp families without special-casing names.
  assert.equal(families.camps.goblin_scavenger.diurnalType, 'diurnal');
  assert.equal(families.camps.kobold.diurnalType, 'nocturnal');

  const runOrder = reverse => {
    const sim = new CampSimulation({ worldId: WORLD_ID, roll });
    const pairs = reverse ? [[bearSpawn, bearRoster], [goblinSpawn, goblinRoster]] : [[goblinSpawn, goblinRoster], [bearSpawn, bearRoster]];
    for (const [s, r] of pairs) sim.mount(s, r);
    const noon = sim.step(makeFrame(50, 50, { hour: 12, tick: 1 }), [{ actorId: HERO_ID, alive: true, pos: pos(6, 0) }]);
    const rain = sim.step(makeFrame(100, 50, { hour: 12, tick: 2, weather: 'rain' }), [{ actorId: HERO_ID, alive: true, pos: pos(6, 0) }]);
    const night = sim.step(makeFrame(150, 50, { hour: 22, tick: 3 }), [{ actorId: HERO_ID, alive: true, pos: pos(6, 0) }]);
    const snap = sim.serialize();
    sim.dispose();
    return { noon, rain, night, snap };
  };

  const fwd = runOrder(false);
  const rev = runOrder(true);
  assert.deepEqual(fwd, rev);

  const nonCombatClips = new Set();
  for (const stepOut of [fwd.noon, fwd.rain, fwd.night]) {
    for (const d of stepOut.decisions) {
      assert.equal(d.action, null);
      nonCombatClips.add(d.clip);
    }
  }
  assert.ok(nonCombatClips.size >= 3);

  // At noon, bears sleep in den while goblins are active; at night, non-watch goblins sleep while bears hunt/prowl.
  const bearNoon = fwd.noon.decisions.filter(d => bearRoster.actors.some(a => a.actorId === d.actorId));
  assert.ok(bearNoon.every(d => d.clip === 'sleep' && d.anchorId === 'b_den'));
  const goblinNight = fwd.night.decisions.filter(d => goblinRoster.actors.some(a => a.actorId === d.actorId));
  assert.ok(goblinNight.some(d => d.clip === 'sleep'));
  const bearNight = fwd.night.decisions.filter(d => bearRoster.actors.some(a => a.actorId === d.actorId));
  assert.ok(bearNight.every(d => d.clip !== 'sleep'));

  // campSummary & applyCampHunger skip non-eating species and reject invalid input.
  const skelSpawn = { ...bearSpawn, campId: 'silent_crypt' };
  const skelRoster = rollCamp(skelSpawn, { species: SPECIES.skeleton_warden, roll });
  const sim = new CampSimulation({ worldId: WORLD_ID, roll });
  sim.mount(goblinSpawn, goblinRoster);
  sim.mount(skelSpawn, skelRoster);
  assert.equal(sim.campSummary('diurnal_goblin').eaterCount, 3);
  assert.equal(sim.campSummary('silent_crypt').eaterCount, 0);
  assert.deepEqual(sim.applyCampHunger('diurnal_goblin', 0.8), { ok: true, updated: 3 });
  assert.deepEqual(sim.applyCampHunger('silent_crypt', 0.8), { ok: true, updated: 0 });
  assert.deepEqual(sim.applyCampHunger('diurnal_goblin', 1.5), { ok: false, reason: 'invalid_hunger' });
  assert.deepEqual(sim.applyCampHunger('missing', 0.5), { ok: false, reason: 'unknown_camp' });
  assert.equal(sim.campSummary('diurnal_goblin').hungryCount, 3);
  assert.equal(sim.campSummary('silent_crypt').hungryCount, 0);

  // Atomic restore rejects malformed fields, oversized known (>32), dangerous keys, and getters without invoking getters.
  const good = roundTrip(sim.serialize());
  let getterCalled = false;
  const getterSave = roundTrip(good);
  Object.defineProperty(getterSave.data.camps[0], 'trap', { enumerable: true, get() { getterCalled = true; return 1; } });
  assert.throws(() => sim.restore(getterSave));
  assert.equal(getterCalled, false);

  const badOutcome = roundTrip(good);
  badOutcome.data.camps[0].lastParleyOutcome = { actorId: 'x', outcome: 'bogus', simMs: 1, paidGp: 0 };
  assert.throws(() => sim.restore(badOutcome));

  const badEvidence = roundTrip(good);
  badEvidence.data.camps[0].records[0].memory.evidenceKind = 'telepathy';
  assert.throws(() => sim.restore(badEvidence));

  const tooManyKnown = roundTrip(good);
  tooManyKnown.data.camps[0].records[0].known = Array.from({ length: 33 }, (_, i) => ({
    key: subjectKey({ worldId: WORLD_ID, kind: 'actor', id: `a_${i}` }),
    observedAt: i,
    expiresAt: i + 100,
    eventId: `e_${i}`,
  }));
  assert.throws(() => sim.restore(tooManyKnown));
  assert.deepEqual(sim.serialize(), good);
  sim.dispose();

  // Real consumer: WildernessStream steps CampSimulation, drains forage requests, and applies feedback.
  const inv = new InventoryService({ itemCatalog: ALL_ITEMS_CATALOG });
  const berry = siteSubject({
    siteId: 'flora/t20k_berry', regionId: 'north', domainId: 0, floorId: 0, generatorVersion: 2,
    use: 'forage', species: 'bramble', hostId: 'flora/t20k_berry', portId: 'crop',
    itemId: 'sweet_forest_berry', cardId: 'sweet_forest_berry', edible: true,
    center: pos(13, 0), capabilities: ['forage'],
  }, { worldId: WORLD_ID, domainId: 0, floorId: 0, bound: true, stage: 'ready', state: { remaining: 1, durability: 1, generation: 0 } });
  const game = {
    seed: 't20k-ws',
    activeWorldId: WORLD_ID,
    worldEntities: [],
    combat: { inCombat: false },
    inventoryService: inv,
    party: [{ id: HERO_ID, position: pos(12, 6), hp: 20 }],
    _spawnUnitEntity(unit) {
      const ent = {
        id: unit.id, unit,
        mesh: { children: [], rotation: { y: 0 }, position: { copy(p) { Object.assign(this, p); } }, add() {}, removeFromParent() {} },
        ringMesh: { geometry: { dispose() {} }, material: { dispose() {} } },
      };
      this.worldEntities.push(ent);
      return ent;
    },
    _rebuildInteractableCache() {},
  };
  const ws = new WildernessStream(game, {
    worldId: WORLD_ID,
    domainId: 0,
    floorId: 0,
    roll,
    species: SPECIES,
    densityByRing: { R1: 0, R2: 0, R3: 0 },
    siteFoodSource: () => [{ subject: berry, position: pos(13, 0) }],
  });
  t.after(() => { ws.dispose(); inv.dispose(); });
  ws.camps.mount(bearSpawn, bearRoster);
  ws.mounted.add(bearSpawn.campId);
  ws.camps.applyCampHunger(bearSpawn.campId, 0.9);
  ws.step(makeFrame(50, 50, { hour: 22, tick: 1 }), [{ actorId: HERO_ID, alive: true, pos: pos(12, 6) }]);
  const reqs = ws.drainForageRequests();
  assert.ok(reqs.length >= 1);
  assert.equal(reqs[0].siteKey, berry.key);
  const receipt = ws.reportForageResult(reqs[0].commandId, { ok: false, reason: 'already_claimed', winnerId: HERO_ID });
  assert.deepEqual(receipt, { ok: true, applied: true, replay: false, outcome: 'rejected' });
});
