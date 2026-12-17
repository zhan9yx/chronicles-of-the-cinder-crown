import test from 'node:test';
import assert from 'node:assert/strict';

import * as streamModule from '../src/app/WildernessStream.js';
import * as popVisualsModule from '../src/app/PopulationVisuals.js';
import { WildernessStream } from '../src/app/WildernessStream.js';
import { PopulationVisuals } from '../src/app/PopulationVisuals.js';
import { LiveEncounter } from '../src/app/LiveEncounter.js';
import { createSeedSession } from '../src/app/SeedSession.js';
import { families } from '../src/ai/ecology/FamilyCatalog.js';
import { createRolePolicy } from '../src/ai/ecology/RolePolicy.js';
import { compileEvolution } from '../src/ai/ecology/EvolutionRules.js';
import { appearance } from '../src/ai/ecology/VariantSpawner.js';
import { createSettlementTopology } from '../src/world/topology/SettlementTopology.js';
import { siteSubject } from '../src/world/placement/SiteSubjects.js';
import { SpatialDomainId } from '../src/physics/SurfaceTypes.js';
import { resolveDayPhase, SECONDS_PER_DAY, SECONDS_PER_HOUR } from '../src/time/CalendarRules.js';
import { WEAPON_TOOL_INSTRUMENT_SPECS } from '../src/content/packs/weapons_tools/catalogSpecs.js';

const WORLD_ID = 'world_turn21aa_alpha';
const HERO_ID = 'actor_hero_1';

const pos = (x = 0, z = 0, y = 0) => ({ x, y, z });

function keyedRoll(seed) {
  return key => {
    let h = 2166136261;
    const text = seed + '/' + key;
    for (let i = 0; i < text.length; i += 1) {
      h = Math.imul(h ^ text.charCodeAt(i), 16777619);
    }
    h = Math.imul(h ^ (h >>> 16), 0x7feb352d);
    return ((h ^ (h >>> 15)) >>> 0) / 4294967296;
  };
}

function makeFrame({ tick = 1, dtMs = 50, simMs = tick * 50, day = 1, hour = 12, weather = 'clear', ...rest } = {}) {
  const gameSec = day * SECONDS_PER_DAY + hour * SECONDS_PER_HOUR;
  return {
    tick,
    dtMs,
    simMs,
    gameSec,
    gameSeconds: gameSec,
    worldId: WORLD_ID,
    domainId: 0,
    floorId: 0,
    revision: tick,
    date: { day, hour, phase: resolveDayPhase(hour * SECONDS_PER_HOUR), season: 'spring' },
    weather,
    ...rest,
  };
}

function makeGroup() {
  return {
    visible: true,
    parent: null,
    children: [],
    userData: {},
    rotation: { x: 0, y: 0, z: 0 },
    position: {
      x: 0,
      y: 0,
      z: 0,
      set(x, y, z) { this.x = x; this.y = y; this.z = z; },
      copy(p) { this.x = p.x; this.y = p.y; this.z = p.z; },
    },
    removedCount: 0,
    add(child) {
      if (!child) return;
      child.parent = this;
      if (!this.children.includes(child)) this.children.push(child);
    },
    remove(child) {
      const idx = this.children.indexOf(child);
      if (idx >= 0) this.children.splice(idx, 1);
      if (child && child.parent === this) child.parent = null;
    },
    removeFromParent() {
      this.removedCount += 1;
      if (this.parent && typeof this.parent.remove === 'function') this.parent.remove(this);
      this.parent = null;
    },
    traverse(fn) {
      fn(this);
      for (const child of this.children) child.traverse?.(fn);
    },
  };
}

function makeVisualSpy(tag, availableActions = ['idle', 'walk', 'run', 'swim', 'graze', 'attack', 'special', 'sleep', 'death', 'dive', 'roar']) {
  const group = makeGroup();
  const spy = {
    tag,
    group,
    availableActions: [...availableActions],
    calls: [],
    disposeCount: 0,
    animate(time, clip, params) {
      this.calls.push({
        time,
        clip,
        params: params ? { ...params } : undefined,
      });
      return true;
    },
    dispose() {
      this.disposeCount += 1;
    },
  };
  return spy;
}

function makeFlatGraph(biome = 'forest', extra = {}) {
  return {
    sampleMacro(x, z) {
      if (typeof extra === 'function') return extra(x, z);
      return {
        biome,
        height: 2,
        heightM: 2,
        walkableY: 2,
        slope: 0,
        isWater: false,
        isLava: false,
        cliffiness: 0,
        waterY: -100,
        ...extra,
      };
    },
  };
}

function makeTopology(fixed = []) {
  return createSettlementTopology({ fixed, secondary: [], frontier: [], roads: [] });
}

function makeMockGame({ seed = 't21aa', worldId = WORLD_ID, graph = makeFlatGraph(), day = 1, worldPorts = undefined, packWorldHydrator = undefined, seedSession = undefined } = {}) {
  let currentDay = day;
  const actorGroup = makeGroup();
  const game = {
    seed,
    activeWorldId: worldId,
    macroGraph: graph,
    actorGroup,
    worldEntities: [],
    spawnCalls: 0,
    rebuildCount: 0,
    combat: { inCombat: false, combatants: new Map() },
    party: [{ id: HERO_ID, position: pos(0, 0, 2), hp: 30, alive: true }],
    ...(worldPorts !== undefined ? { worldPorts } : {}),
    ...(seedSession !== undefined ? { seedSession } : {}),
    ...(packWorldHydrator !== undefined ? { worldDirector: { macroGraph: graph, packWorldHydrator } } : {}),
    worldClock: {
      getHourOfDayFloat: () => 12,
      getCalendarDate: () => ({ day: currentDay, phase: 'noon', season: 'spring' }),
      getTotalGameSeconds: () => currentDay * SECONDS_PER_DAY + 12 * SECONDS_PER_HOUR,
      getActivePauseReasons: () => [],
    },
    setDay(next) { currentDay = next; },
    hud: {
      banners: [],
      showRegionBanner(title, sub) { this.banners.push({ title, sub }); },
    },
    _beginCombatEncounterWithNearby() { this.combat.inCombat = true; },
    _spawnUnitEntity(unit, meta = {}) {
      this.spawnCalls += 1;
      const mesh = makeGroup();
      mesh.position.copy(unit.position);
      const placeholder = makeGroup();
      mesh.add(placeholder);
      const ringMesh = { geometry: { dispose() {} }, material: { dispose() {} } };
      mesh.add(ringMesh);
      const ent = {
        id: unit.id,
        name: unit.name,
        kind: meta.kind ?? 'camp_resident',
        archetype: meta.archetype,
        unit,
        mesh,
        ringMesh,
        placeholder,
      };
      this.worldEntities.push(ent);
      return ent;
    },
    _rebuildInteractableCache() { this.rebuildCount += 1; },
  };
  return game;
}

function makeRolePolicy() {
  const mkPool = (speciesId, parts, weaponClasses, entries) => ({
    speciesId,
    minTier: 0,
    maxTier: 4,
    allowedCapabilities: {
      parts,
      weaponClasses,
      traits: ['group_tactics'],
      groupPermit: true,
      canSignal: true,
      canParley: true,
      social: ['camp'],
    },
    entries,
    tags: [
      { tagId: 'tactician', chance: 1, minTier: 2 },
      { tagId: 'commander', chance: 1, minTier: 3 },
    ],
    fallback: 'none',
  });
  return createRolePolicy({
    version: 2,
    roles: [
      { id: 'none', legacyRole: 'DPS', minTier: 0, executable: true },
      { id: 'warrior', legacyRole: 'DPS', minTier: 1, requires: { parts: ['arm_r'] }, executable: true },
      { id: 'tank', legacyRole: 'TANK', minTier: 1, requires: { parts: ['arm_l', 'arm_r'], weaponClasses: ['shield'] }, executable: true },
      { id: 'archer', legacyRole: 'DPS', minTier: 1, requires: { parts: ['arm_l', 'arm_r'], weaponClasses: ['bow'] }, executable: true },
      { id: 'mage', legacyRole: 'CC', minTier: 1, requires: { parts: ['arm_r'], weaponClasses: ['staff'] }, executable: true },
      { id: 'healer', legacyRole: 'HEALER', minTier: 1, requires: { parts: ['arm_r'], weaponClasses: ['staff'] }, executable: true },
    ],
    tags: [
      { id: 'tactician', minTier: 2, requires: { traits: ['group_tactics'] }, executable: true },
      { id: 'commander', minTier: 3, requires: { traits: ['group_tactics'], groupPermit: true, canSignal: true }, executable: true },
    ],
    pools: [
      mkPool('boarfolk', ['arm_l', 'arm_r', 'throat'], ['unarmed', 'shield', 'bow', 'spear', 'axe', 'sword', 'dagger', 'staff'], [
        { roleId: 'archer', weight: 10, minTier: 1 },
        { roleId: 'warrior', weight: 2, minTier: 1 },
        { roleId: 'tank', weight: 2, minTier: 1 },
      ]),
      mkPool('orc', ['arm_l', 'arm_r', 'throat'], ['unarmed', 'axe', 'spear', 'shield', 'bow', 'staff'], [
        { roleId: 'tank', weight: 8, minTier: 1 },
        { roleId: 'warrior', weight: 2, minTier: 1 },
      ]),
      mkPool('goatman', ['arm_l', 'arm_r', 'throat'], ['unarmed', 'shield', 'bow', 'spear', 'axe', 'sword', 'dagger', 'staff'], [
        { roleId: 'archer', weight: 5, minTier: 1 },
        { roleId: 'warrior', weight: 5, minTier: 1 },
      ]),
      mkPool('ogre', ['arm_l', 'arm_r', 'throat'], ['unarmed'], [
        { roleId: 'warrior', weight: 5, minTier: 1 },
      ]),
      mkPool('goblin_scavenger', ['arm_l', 'arm_r', 'throat'], ['dagger', 'sword', 'spear', 'bow', 'shield', 'unarmed', 'staff', 'axe'], [
        { roleId: 'archer', weight: 5, minTier: 1 },
        { roleId: 'warrior', weight: 5, minTier: 1 },
      ]),
      mkPool('lizardfolk_stalker', ['arm_l', 'arm_r', 'tail', 'throat'], ['spear', 'bow', 'shield', 'dagger', 'unarmed', 'sword', 'axe', 'staff'], [
        { roleId: 'archer', weight: 5, minTier: 1 },
        { roleId: 'warrior', weight: 5, minTier: 1 },
      ]),
      mkPool('dragonkin', ['arm_l', 'arm_r', 'throat', 'jaw'], ['unarmed', 'shield', 'sword', 'spear', 'axe', 'bow', 'bite', 'staff', 'dagger'], [
        { roleId: 'warrior', weight: 6, minTier: 1 },
        { roleId: 'tank', weight: 4, minTier: 1 },
      ]),
    ],
  });
}

function makeEvolutionRules() {
  return compileEvolution({
    version: 1,
    nodes: [
      { id: 'lizard', speciesId: 'lizardfolk_stalker' },
      { id: 'drake', speciesId: 'dragonkin', lookBiomeId: 'volcanic', namingOnly: true },
    ],
    conditions: [
      { id: 'one_forage', source: 'facts', path: 'forageCount', op: 'gte', value: 1, reason: 'needs_forage' },
    ],
    edges: [
      {
        id: 'lizard_naming_drake',
        from: 'lizard',
        to: 'drake',
        trigger: 'naming',
        priority: 10,
        when: 'one_forage',
        cost: { evidence: [{ kind: 'forage.confirmed', count: 1 }], namingPermit: true },
        residency: true,
        targetLookBiomeId: 'volcanic',
      },
    ],
  });
}

function makeCampActor(actorId, spec, tier, biomeId, opts = {}) {
  const equippedIds = opts.equippedIds ? [...opts.equippedIds].sort() : [];
  return {
    actor: {
      actorId,
      pos: pos(opts.x ?? 0, opts.z ?? 0, opts.y ?? 2),
      alive: opts.alive ?? true,
      hpRatio: opts.hpRatio ?? 1,
      role: opts.role ?? 'DPS',
      parts: [...spec.parts].sort(),
      brokenParts: [...(opts.brokenParts ?? [])].sort(),
      equippedIds,
      availableActions: [...spec.availableActions].sort(),
    },
    look: appearance(actorId, spec.speciesId, biomeId, tier, opts.morphHash ?? '00000001', equippedIds),
  };
}

function makeResidency(actorId, campId, lookBiomeId = 'volcanic') {
  return {
    verified: true,
    actorId,
    campId,
    fromSpeciesId: 'lizardfolk_stalker',
    toSpeciesId: 'dragonkin',
    version: 1,
    receiptId: 'rcpt_res_' + actorId,
    lookBiomeId,
  };
}

const ITEM_TAGS = new Map(WEAPON_TOOL_INSTRUMENT_SPECS.map(s => [s.id, new Set(s.tags)]));

test('export budget, off-switch legacy RNG/serialize parity, and fail-closed config validation', () => {
  assert.deepEqual(Object.keys(streamModule).sort(), ['WildernessStream', 'terrainAt']);
  assert.deepEqual(Object.keys(popVisualsModule).sort(), ['PopulationVisuals']);

  const topology = makeTopology();
  const runOff = growthOpt => {
    const keys = [];
    const baseRoll = keyedRoll('parity_seed');
    const roll = k => { keys.push(k); return baseRoll(k); };
    let loadCalls = 0;
    const game = makeMockGame({
      seed: 'parity_seed',
      graph: makeFlatGraph('highland_meadow'),
      packWorldHydrator: { loadFamilyEntries: async () => { loadCalls += 1; return []; } },
    });
    const ws = new WildernessStream(game, {
      worldId: WORLD_ID,
      topology,
      roll,
      densityByRing: { R1: 8, R2: 8, R3: 8 },
      ...(growthOpt !== undefined ? { seed: { ecology: true, growth: growthOpt } } : {}),
    });
    ws.stream(pos(0, 0), makeFrame({ tick: 1 }));
    const snap = ws.serialize();
    assert.deepEqual(Object.keys(snap).sort(), ['active', 'dormant', 'population']);
    assert.equal(ws.growth.roles, false);
    assert.equal(ws.growth.expansion, false);
    assert.equal(ws.growth.evolution, false);
    assert.equal(ws.growth.motion, false);
    assert.equal(ws.populationVisuals.enabled, false);
    assert.equal(ws.getRoleSelection('missing'), null);
    assert.equal(ws.hasCommandSeat('missing'), false);
    assert.deepEqual(ws.prepareMemberChange({ campId: 'c', actorId: 'a', expectedRevision: 0, next: { roleId: 'warrior' } }), {
      ok: false,
      reason: 'growth_disabled',
    });
    // Expansion wild species is rejected when growth.expansion is off.
    const ant = families.expansion.wild.antfolk;
    assert.throws(() => ws.population.wild.mount({
      id: 'ant_test', center: pos(0, 0), radiusM: 10, capacity: 2,
      habitatId: ant.family.habitats[0], biomeId: ant.habitatBiomes[ant.family.habitats[0]][0], anchors: [],
    }, {
      actors: [{ actorId: 'a1', pos: pos(0, 0), alive: true, hpRatio: 1, parts: [...ant.parts], brokenParts: [], availableActions: [...ant.availableActions], equippedIds: [] }],
      appearances: [appearance('a1', 'antfolk', ant.habitatBiomes[ant.family.habitats[0]][0], 0, '00000001', [])],
    }), RangeError);
    // Only legacy 7 camp species rolled.
    const legacyIds = new Set(Object.keys(families.camps));
    for (const c of snap.active.data.camps) {
      for (const a of c.appearances) assert.ok(legacyIds.has(a.speciesId), `unexpected species ${a.speciesId}`);
    }
    ws.dispose();
    return { keys, snap, loadCalls };
  };

  const omitted = runOff(undefined);
  const disabled = runOff(false);
  assert.deepEqual(disabled.keys, omitted.keys);
  assert.deepEqual(disabled.snap, omitted.snap);
  assert.equal(omitted.loadCalls, 0);

  // Without seed.ecology: true, roles/expansion/evolution are disabled while motion works independently.
  const noEco = new WildernessStream(makeMockGame(), {
    worldId: WORLD_ID,
    seed: { ecology: false, growth: { version: 1, roles: true, expansion: true, evolution: true, motion: true } },
  });
  assert.equal(noEco.growth.roles, false);
  assert.equal(noEco.growth.expansion, false);
  assert.equal(noEco.growth.evolution, false);
  assert.equal(noEco.growth.motion, true);
  assert.equal(noEco.populationVisuals.enabled, true);
  assert.equal(noEco.growthDiagnostics.filter(d => d.code === 'missing_ecology_dependency').length, 3);
  noEco.dispose();

  // Getter traps and malformed growth configs fail closed without invoking getters.
  let getterTripped = false;
  const trappedGrowth = { version: 1 };
  Object.defineProperty(trappedGrowth, 'roles', {
    enumerable: true,
    get() { getterTripped = true; return true; },
  });
  const wsTrap1 = new WildernessStream(makeMockGame(), {
    worldId: WORLD_ID,
    seed: { ecology: true, growth: trappedGrowth },
  });
  assert.equal(getterTripped, false);
  assert.equal(wsTrap1.growth.roles, false);
  assert.ok(wsTrap1.growthDiagnostics.some(d => d.code === 'accessor_property'));
  wsTrap1.dispose();

  const trappedPorts = {};
  Object.defineProperty(trappedPorts, 'rolePolicy', {
    enumerable: true,
    get() { getterTripped = true; return makeRolePolicy(); },
  });
  const wsTrap2 = new WildernessStream(makeMockGame(), {
    worldId: WORLD_ID,
    seed: { ecology: true, growth: { version: 1, roles: true } },
    growthPorts: trappedPorts,
  });
  assert.equal(getterTripped, false);
  assert.ok(wsTrap2.growthDiagnostics.some(d => d.path === 'growthPorts.rolePolicy'));
  wsTrap2.dispose();

  // Unknown key / wrong version / unapproved expansion pack fail closed.
  const wsBadVer = new WildernessStream(makeMockGame(), {
    worldId: WORLD_ID,
    seed: { ecology: true, growth: { version: 99, expansion: true } },
  });
  assert.equal(wsBadVer.growth.expansion, false);
  assert.ok(wsBadVer.growthDiagnostics.some(d => d.code === 'unsupported_growth_version'));
  wsBadVer.dispose();

  const wsUnapproved = new WildernessStream(makeMockGame(), {
    worldId: WORLD_ID,
    seed: { ecology: true, growth: { version: 1, expansion: true } },
    growthPorts: { expansionPackApproved: false },
  });
  assert.equal(wsUnapproved.growth.expansion, false);
  assert.ok(wsUnapproved.growthDiagnostics.some(d => d.code === 'expansion_pack_unapproved'));
  wsUnapproved.dispose();
});

test('expansion camp pool, legacyRestoreWithoutPolicy guard, catalogLoadout selection arg, getRoleSelection, and hasCommandSeat', t => {
  const topology = makeTopology();
  const rolePolicy = makeRolePolicy();
  const seenSpecies = new Set();
  const seenRoles = new Map();
  let sawBowOnArcher = false;
  let sawShieldOnTank = false;

  for (let s = 0; s < 12; s += 1) {
    const game = makeMockGame({ seed: 'exp_camp_' + s, graph: makeFlatGraph('highland_meadow') });
    const ports = {
      worldId: WORLD_ID,
      topology,
      densityByRing: { R1: 12, R2: 12, R3: 12 },
      tierWeights: [0, 0.7, 0.15, 0.15, 0],
      seed: { ecology: true, growth: { version: 1, roles: true, expansion: true, evolution: true, motion: true } },
      growthPorts: {
        rolePolicy,
        groupPermit: true,
        capabilitiesFor: () => ({ traits: ['group_tactics'], groupPermit: true }),
      },
    };
    const ws = new WildernessStream(game, ports);
    // ports.species must remain untouched so default duties stay enabled.
    assert.equal(ports.species, undefined);
    ws.stream(pos(0, 0), makeFrame({ tick: 1 }));
    for (const a of ws.camps.actors()) {
      seenSpecies.add(a.appearance.speciesId);
      const sel = ws.getRoleSelection(a.actorId);
      if (sel) {
        assert.ok(Object.isFrozen(sel));
        seenRoles.set(a.actorId, sel);
        if (sel.roleId === 'archer' && a.equippedIds.some(id => {
          const tags = ITEM_TAGS.get(id);
          return tags && (tags.has('longbow') || tags.has('shortbow'));
        })) sawBowOnArcher = true;
        if (sel.roleId === 'tank' && a.equippedIds.some(id => ITEM_TAGS.get(id)?.has('shield'))) {
          sawShieldOnTank = true;
        }
      }
      // Selection never leaks onto public Appearance or Actor projection.
      assert.equal(Object.hasOwn(a.appearance, 'roleId'), false);
      assert.equal(Object.hasOwn(a.appearance, 'tags'), false);
      assert.equal(Object.hasOwn(a, 'roleId'), false);
    }
    ws.dispose();
  }
  assert.ok(seenSpecies.has('boarfolk') || seenSpecies.has('goatman'), `expected expansion camp species, saw ${[...seenSpecies]}`);
  assert.ok(seenRoles.size > 0);
  assert.ok(sawBowOnArcher, 'expected archer selection to receive a bow via catalogLoadout 6th arg');
  assert.ok(sawShieldOnTank, 'expected tank selection to receive a shield via catalogLoadout 6th arg');

  // Legacy restore without growth policy does NOT auto-expand unvisited camp rolls.
  const sessionGame = makeMockGame({ seed: 'legacy_restore_guard', graph: makeFlatGraph('highland_meadow') });
  sessionGame.worldPorts = {
    seed: { ecology: true, growth: { version: 1, expansion: true } },
  };
  const session = createSeedSession(sessionGame, {
    mode: 'restore',
    worldId: WORLD_ID,
    generatorVersion: 2,
    seed: { ecology: true, growth: { version: 1, expansion: true } },
    initialGrowthState: null,
    expansionPackApproved: true,
  });
  assert.equal(session.ok, true);
  assert.equal(session.growth.legacyRestoreWithoutPolicy, true);
  sessionGame.seedSession = session;
  t.after(() => session.dispose());
  const legacyCampIds = new Set(Object.keys(families.camps));
  for (let s = 0; s < 10; s += 1) {
    const ws = new WildernessStream(sessionGame, {
      ...session.composePorts({ worldId: WORLD_ID, topology, densityByRing: { R1: 12, R2: 12, R3: 12 } }),
      roll: keyedRoll('lr_' + s),
    });
    ws.stream(pos(0, 0), makeFrame({ tick: 1 }));
    for (const a of ws.camps.actors()) {
      assert.ok(legacyCampIds.has(a.appearance.speciesId), `legacy restore leaked expansion species ${a.appearance.speciesId}`);
    }
    ws.dispose();
  }

  // LiveEncounter._selectionFor reads WildernessStream.getRoleSelection, and hasCommandSeat reflects awake commander seat.
  const boarSpec = families.expansion.camps.boarfolk;
  const cmdGame = makeMockGame({ seed: 'cmd_seat', graph: makeFlatGraph('highland_meadow') });
  const dayEvents = [];
  const ws = new WildernessStream(cmdGame, {
    worldId: WORLD_ID,
    topology,
    densityByRing: { R1: 0, R2: 0, R3: 0 },
    campReachable: () => true,
    seed: { ecology: true, growth: { version: 1, roles: true, expansion: true, evolution: true, motion: true } },
    growthPorts: {
      rolePolicy,
      evolutionRules: makeEvolutionRules(),
      onDayBoundary: ctx => { dayEvents.push(ctx.day); return { holdActorIds: [] }; },
    },
  });
  t.after(() => ws.dispose());
  const spawn = {
    campId: 'boar_cmd',
    regionId: 'outer/0/0',
    biomeId: 'rolling_hills',
    center: pos(0, 0, 2),
    radiusM: 24,
    ring: 'R3',
    allowedTiers: [0, 1, 2, 3, 4],
    capacity: 6,
    anchors: [
      { id: 'cmd_post', kind: 'command', slots: 1, pos: pos(2, 0, 2), active: true },
      { id: 'bed_1', kind: 'bed', slots: 6, pos: pos(-4, 0, 2), active: true, roofed: true },
      { id: 'look_1', kind: 'lookout', slots: 1, pos: pos(6, 0, 2), active: true },
      { id: 'fire_1', kind: 'fire', slots: 4, pos: pos(0, 4, 2), active: true },
      { id: 'route_1', kind: 'route', slots: 4, pos: pos(0, -4, 2), active: true },
      { id: 'shelter_1', kind: 'shelter', slots: 6, pos: pos(-6, -2, 2), active: true, roofed: true },
    ],
  };
  const boss = makeCampActor('boar_boss', boarSpec, 3, 'rolling_hills', { x: 2, z: 0 });
  const grunt = makeCampActor('boar_grunt', boarSpec, 1, 'rolling_hills', { x: -2, z: 0 });
  const players = [{ actorId: HERO_ID, pos: pos(40, 0, 2), alive: true }];
  ws.stream(players[0].pos, makeFrame({ tick: 1, day: 1, hour: 12 }));
  ws.camps.mount(spawn, {
    actors: [boss.actor, grunt.actor],
    appearances: [boss.look, grunt.look],
    selections: [
      { actorId: 'boar_boss', roleId: 'archer', tags: ['commander', 'tactician'] },
      { actorId: 'boar_grunt', roleId: 'warrior', tags: [] },
    ],
  });
  ws.mounted.add('boar_cmd');
  ws.step(makeFrame({ tick: 1, day: 1, hour: 12 }), players);
  assert.deepEqual(ws.getRoleSelection('boar_boss'), { actorId: 'boar_boss', roleId: 'archer', tags: ['commander', 'tactician'] });
  const leSel = LiveEncounter.prototype._selectionFor.call({ world: { game: cmdGame, wild: ws } }, 'boar_boss');
  assert.deepEqual(leSel, { actorId: 'boar_boss', roleId: 'archer', tags: ['commander', 'tactician'] });
  // Ensure commander holds seat when assigned command anchor (and not when grunt).
  ws.goals.set('boar_boss', { actorId: 'boar_boss', activity: 'command', anchorId: 'cmd_post' });
  ws.goals.set('boar_grunt', { actorId: 'boar_grunt', activity: 'command', anchorId: 'cmd_post' });
  assert.equal(ws.hasCommandSeat('boar_boss'), true);
  assert.equal(ws.hasCommandSeat('boar_grunt'), false);
  // Off-shift commander loses command seat while retaining tags.
  ws.goals.set('boar_boss', { actorId: 'boar_boss', activity: 'sleep', anchorId: 'bed_1' });
  assert.equal(ws.hasCommandSeat('boar_boss'), false);
  assert.deepEqual(ws.getRoleSelection('boar_boss').tags, ['commander', 'tactician']);
  // Anchor-only detection (even when motion/activity string omitted).
  ws.goals.set('boar_boss', { actorId: 'boar_boss', anchorId: 'cmd_post' });
  assert.equal(ws.hasCommandSeat('boar_boss'), true);

  // Day boundary hook forwarded on day rollover.
  ws.step(makeFrame({ tick: 2, day: 2, hour: 12, simMs: 200 }), players);
  assert.ok(dayEvents.includes(2));

  // Hidden/non-solo disables command seat & rejects prepareMemberChange.
  ws.hide();
  assert.equal(ws.hasCommandSeat('boar_boss'), false);
  const nonSolo = ws.prepareMemberChange({ campId: 'boar_cmd', actorId: 'boar_boss', expectedRevision: 0, next: { roleId: 'warrior' } });
  // Still solo here, now switch to guest frame.
  if (nonSolo.ok) nonSolo.rollback();
  ws.lastFrame = makeFrame({ tick: 3, authority: 'guest' });
  assert.equal(
    ws.prepareMemberChange({ campId: 'boar_cmd', actorId: 'boar_boss', expectedRevision: 0, next: { roleId: 'warrior' } }).reason,
    'non_solo_authority',
  );
  ws.lastFrame = makeFrame({ tick: 3, authority: 'host' });
  assert.equal(
    ws.prepareMemberChange({ campId: 'boar_cmd', actorId: 'boar_boss', expectedRevision: 0, next: { roleId: 'warrior' } }).reason,
    'non_solo_authority',
  );
});

test('reference exemplar: first member evolves in place, peer keeps original role/visual, rollback & visual retry work', t => {
  const lizSpec = families.camps.lizardfolk_stalker;
  const game = makeMockGame({ seed: 'evo_mix', graph: makeFlatGraph('swamp') });
  const builds = [];
  let failNextDragon = false;
  const ws = new WildernessStream(game, {
    worldId: WORLD_ID,
    topology: makeTopology(),
    densityByRing: { R1: 0, R2: 0, R3: 0 },
    campReachable: () => true,
    seed: { ecology: true, growth: { version: 1, roles: true, expansion: true, evolution: true, motion: true } },
    growthPorts: { rolePolicy: makeRolePolicy() },
    buildMonster(look, selection) {
      builds.push({ actorId: look.actorId, speciesId: look.speciesId, selection });
      if (failNextDragon && look.speciesId === 'dragonkin') {
        throw new Error('temporary_model_io_error');
      }
      return makeVisualSpy(`${look.actorId}:${look.speciesId}:${builds.length}`);
    },
  });
  t.after(() => ws.dispose());

  const spawn = {
    campId: 'swamp_post',
    regionId: 'outer/0/0',
    biomeId: 'swamp',
    center: pos(0, 0, 2),
    radiusM: 24,
    ring: 'R3',
    allowedTiers: [0, 1, 2, 3, 4],
    capacity: 4,
    anchors: [
      { id: 'fire', kind: 'fire', slots: 4, pos: pos(0, 0, 2), active: true },
      { id: 'reeds', kind: 'reeds', slots: 4, pos: pos(3, 0, 2), active: true },
      { id: 'bank', kind: 'bank', slots: 4, pos: pos(-3, 0, 2), active: true },
      { id: 'route', kind: 'route', slots: 4, pos: pos(0, 5, 2), active: true },
      { id: 'lookout', kind: 'lookout', slots: 1, pos: pos(5, 0, 2), active: true },
      { id: 'shelter', kind: 'shelter', slots: 4, pos: pos(-4, -3, 2), active: true, roofed: true },
      { id: 'bed', kind: 'bed', slots: 4, pos: pos(-4, 2, 2), active: true, roofed: true },
    ],
  };
  const m1 = makeCampActor('m1', lizSpec, 1, 'swamp', { x: 1, z: 0, hpRatio: 0.6 });
  const m2 = makeCampActor('m2', lizSpec, 1, 'swamp', { x: -1, z: 0, hpRatio: 0.9 });
  const players = [{ actorId: HERO_ID, pos: pos(45, 0, 2), alive: true }];
  ws.stream(players[0].pos, makeFrame({ tick: 1, hour: 12 }));
  ws.camps.mount(spawn, {
    actors: [m1.actor, m2.actor],
    appearances: [m1.look, m2.look],
    selections: [
      { actorId: 'm1', roleId: 'warrior', tags: [] },
      { actorId: 'm2', roleId: 'archer', tags: [] },
    ],
  });
  ws.mounted.add('swamp_post');
  ws.step(makeFrame({ tick: 1, hour: 12 }), players);
  assert.equal(game.spawnCalls, 2);
  const ent1 = ws.entities.get('m1');
  const ent2 = ws.entities.get('m2');
  const v1Before = ent1.campVisual;
  const v2Before = ent2.campVisual;
  const buildCountBefore = builds.length;

  // Prepare evolution ticket for m1 -> dragonkin. Visual must NOT change before commit.
  const ticket0 = ws.prepareMemberChange({
    campId: 'swamp_post',
    actorId: 'm1',
    expectedRevision: 0,
    day: 1,
    next: {
      speciesId: 'dragonkin',
      residency: makeResidency('m1', 'swamp_post', 'volcanic'),
      lookBiomeId: 'volcanic',
      partMap: { tail: 'arm_l' },
      naming: { titleId: 'title_ember', issuerId: HERO_ID, source: 'parley', day: 1 },
    },
  });
  assert.equal(ticket0.ok, true);
  assert.equal(builds.length, buildCountBefore);
  assert.equal(ent1.campVisual, v1Before);
  assert.equal(v1Before.disposeCount, 0);

  // Rolling back an uncommitted ticket does NOT dispose or rebuild the visual.
  assert.equal(ticket0.rollback().ok, true);
  assert.equal(builds.length, buildCountBefore);
  assert.equal(ent1.campVisual, v1Before);
  assert.equal(v1Before.disposeCount, 0);

  // Commit with visual build failure: committed domain state persists; retryVisual recovers without bumping revision.
  failNextDragon = true;
  const ticket1 = ws.prepareMemberChange({
    campId: 'swamp_post',
    actorId: 'm1',
    expectedRevision: 0,
    day: 1,
    next: {
      speciesId: 'dragonkin',
      residency: makeResidency('m1', 'swamp_post', 'volcanic'),
      lookBiomeId: 'volcanic',
      partMap: { tail: 'arm_l' },
      naming: { titleId: 'title_ember', issuerId: HERO_ID, source: 'parley', day: 1 },
    },
  });
  assert.equal(ticket1.ok, true);
  const committed = ticket1.commit();
  assert.equal(committed.ok, true);
  assert.equal(committed.revision, 1);
  assert.equal(ws.readMember({ campId: 'swamp_post', actorId: 'm1' }).speciesId, 'dragonkin');
  assert.equal(ent1.campVisual, null);
  assert.equal(v1Before.disposeCount, 1);
  // Same entity instance in place (no duplicate combat unit).
  assert.equal(ws.entities.get('m1'), ent1);
  assert.equal(game.spawnCalls, 2);
  assert.equal(game.worldEntities.length, 2);
  assert.equal(ent1.unit.monsterSpeciesId, 'dragonkin');

  // Recover visual via retryVisual; revision stays 1.
  failNextDragon = false;
  assert.equal(ws.retryVisual('m1'), true);
  assert.equal(ws.readMember({ campId: 'swamp_post', actorId: 'm1' }).revision, 1);
  assert.ok(ent1.campVisual !== null);
  const v1Dragon = ent1.campVisual;
  const lastBuild = builds.at(-1);
  assert.equal(lastBuild.speciesId, 'dragonkin');
  assert.equal(lastBuild.selection.lookBiomeId, 'volcanic');
  assert.equal(lastBuild.selection.roleId, 'warrior');
  // Selection contains only allowed FamilyProfile keys.
  const allowedSelKeys = new Set(['actorId', 'roleId', 'tags', 'form', 'regional', 'lookBiomeId', 'specialty']);
  for (const k of Object.keys(lastBuild.selection)) {
    assert.ok(allowedSelKeys.has(k), `unexpected selection key ${k}`);
  }

  // Peer m2 retains original species, role, tags, entity, and visual completely untouched.
  assert.equal(ws.entities.get('m2'), ent2);
  assert.equal(ent2.campVisual, v2Before);
  assert.equal(v2Before.disposeCount, 0);
  assert.equal(ent2.unit.monsterSpeciesId, 'lizardfolk_stalker');
  assert.deepEqual(ws.getRoleSelection('m2'), { actorId: 'm2', roleId: 'archer', tags: [] });

  // Mixed-species duties step cleanly without crashing or dropping either member (advance >= 250ms past cadence).
  ws.step(makeFrame({ tick: 2, hour: 12, dtMs: 250, simMs: 1000 }), players);
  assert.equal(ws.entities.get('m1').campVisual, v1Dragon);
  assert.equal(ws.entities.get('m2').campVisual, v2Before);
  assert.ok(ws.goals.has('m1'));
  assert.ok(ws.goals.has('m2'));

  // Post-commit rollback reverts m1 visual back to lizardfolk_stalker and disposes dragonkin visual.
  const rb = ticket1.rollback();
  assert.equal(rb.ok, true);
  assert.equal(v1Dragon.disposeCount, 1);
  assert.equal(ent1.unit.monsterSpeciesId, 'lizardfolk_stalker');
  assert.ok(ent1.campVisual !== null && ent1.campVisual !== v1Dragon);
  assert.equal(ws.entities.get('m2').campVisual, v2Before);
});

test('reference exemplar: late-arriving old visual never overwrites new visual (camp and PopulationVisuals)', async t => {
  const lizSpec = families.camps.lizardfolk_stalker;
  const game = makeMockGame({ seed: 'late_vis', graph: makeFlatGraph('swamp') });
  const pending = [];
  const ws = new WildernessStream(game, {
    worldId: WORLD_ID,
    topology: makeTopology(),
    densityByRing: { R1: 0, R2: 0, R3: 0 },
    seed: { ecology: true, growth: { version: 1, roles: true, expansion: true, evolution: true, motion: true } },
    growthPorts: { rolePolicy: makeRolePolicy() },
    buildMonster(look) {
      const def = Promise.withResolvers();
      pending.push({ actorId: look.actorId, speciesId: look.speciesId, ...def });
      return def.promise;
    },
  });
  t.after(() => ws.dispose());

  const spawn = {
    campId: 'swamp_late',
    regionId: 'outer/0/0',
    biomeId: 'swamp',
    center: pos(0, 0, 2),
    radiusM: 20,
    ring: 'R3',
    allowedTiers: [0, 1, 2, 3, 4],
    capacity: 2,
    anchors: [{ id: 'fire', kind: 'fire', slots: 2, pos: pos(0, 0, 2), active: true }],
  };
  const m1 = makeCampActor('m1', lizSpec, 1, 'swamp');
  ws.stream(pos(40, 0, 2), makeFrame({ tick: 1 }));
  ws.camps.mount(spawn, { actors: [m1.actor], appearances: [m1.look] });
  ws.mounted.add('swamp_late');
  ws.step(makeFrame({ tick: 1 }), [{ actorId: HERO_ID, pos: pos(40, 0, 2), alive: true }]);
  assert.equal(pending.length, 1);

  // Evolve before p1 resolves.
  const ticket = ws.prepareMemberChange({
    campId: 'swamp_late',
    actorId: 'm1',
    expectedRevision: 0,
    day: 1,
    next: {
      speciesId: 'dragonkin',
      residency: makeResidency('m1', 'swamp_late', 'volcanic'),
      lookBiomeId: 'volcanic',
      partMap: { tail: 'arm_l' },
    },
  });
  assert.equal(ticket.commit().ok, true);
  assert.equal(pending.length, 2);

  // New dragonkin visual resolves first.
  const vOld = makeVisualSpy('old_lizard');
  const vNew = makeVisualSpy('new_dragon');
  pending[1].resolve(vNew);
  await pending[1].promise;
  assert.equal(ws.entities.get('m1').campVisual, vNew);
  assert.equal(vNew.disposeCount, 0);

  // Late old lizard visual resolves second -> disposed immediately, never overwrites vNew.
  pending[0].resolve(vOld);
  await pending[0].promise;
  assert.equal(ws.entities.get('m1').campVisual, vNew);
  assert.equal(vOld.disposeCount, 1);
  assert.ok(vOld.group.removedCount >= 1);

  // Late arrival after hide() is disposed immediately.
  const p3 = Promise.withResolvers();
  const pvPending = [];
  const pv = new PopulationVisuals({
    enabled: true,
    motion: true,
    buildVisual(app) {
      const def = Promise.withResolvers();
      pvPending.push({ hash: app.appearanceHash, ...def });
      return def.promise;
    },
    hasModels: () => true,
  });
  const appA = appearance('w1', 'frog', 'swamp', 0, '00000001', []);
  const appB = appearance('w1', 'frog', 'swamp', 0, '00000002', []);
  pv.sync(makeFrame({ tick: 1 }), { wild: { appearances: [appA], decisions: [{ actorId: 'w1', activity: 'wait', clip: 'idle' }] } }, {
    wildPosition: () => pos(1, 0, 2),
  });
  assert.equal(pvPending.length, 1);
  pv.sync(makeFrame({ tick: 2 }), { wild: { appearances: [appB], decisions: [{ actorId: 'w1', activity: 'wait', clip: 'idle' }] } }, {
    wildPosition: () => pos(1, 0, 2),
  });
  assert.equal(pvPending.length, 2);
  const pvNew = makeVisualSpy('pv_new');
  const pvOld = makeVisualSpy('pv_old');
  pvPending[1].resolve(pvNew);
  await pvPending[1].promise;
  assert.equal(pv.get('w1').visual, pvNew);
  pvPending[0].resolve(pvOld);
  await pvPending[0].promise;
  assert.equal(pv.get('w1').visual, pvNew);
  assert.equal(pvOld.disposeCount, 1);
  pv.dispose();
  assert.equal(pvNew.disposeCount, 1);

  // Also test late arrival after dispose on PopulationVisuals.
  const pv2 = new PopulationVisuals({
    enabled: true,
    buildVisual: () => p3.promise,
    hasModels: () => true,
  });
  pv2.sync(makeFrame({ tick: 1 }), { wild: { appearances: [appA], decisions: [] } }, { wildPosition: () => pos(1, 0, 2) });
  pv2.dispose();
  const pvAfterDispose = makeVisualSpy('pv_late_dispose');
  p3.resolve(pvAfterDispose);
  await p3.promise;
  assert.equal(pvAfterDispose.disposeCount, 1);
});

test('reference exemplar: real frog streams on swamp site, hops with matrix cue, and never creates combat unit or writes pos', t => {
  const game = makeMockGame({ seed: 'frog_stream', graph: makeFlatGraph('swamp') });
  let dangerActive = false;
  let sampleCalls = 0;
  const wrappedGraph = {
    sampleMacro(x, z) {
      sampleCalls += 1;
      return { biome: 'swamp', height: 1.5, walkableY: 1.5, isWater: x > 4, isLava: false, cliffiness: 0, waterY: 1.5 };
    },
  };
  game.macroGraph = wrappedGraph;
  const frogVisuals = new Map();
  const ws = new WildernessStream(game, {
    worldId: WORLD_ID,
    topology: makeTopology(),
    densityByRing: { R1: 0, R2: 0, R3: 0 },
    wildReachable: () => true,
    observeWild: () => (dangerActive ? [{ kind: 'sight', sourceId: HERO_ID, origin: pos(3, 0, 1.5) }] : []),
    seed: { ecology: true, growth: { version: 1, expansion: true, motion: true } },
    wildSiteProvider: ({ region }) => {
      if (region.regionId !== 'outer/0/0') return [];
      return [
        // Real frog marsh site
        {
          id: 'pond_1',
          center: pos(2, 0, 1.5),
          radiusM: 12,
          capacity: 2,
          habitatId: 'marsh',
          species: 'frog',
          anchors: [
            { id: 'reeds_1', kind: 'reeds', slots: 2, pos: pos(2, 0, 1.5) },
            { id: 'bank_1', kind: 'bank', slots: 2, pos: pos(1, 1, 1.5) },
            { id: 'water_1', kind: 'water', slots: 2, pos: pos(6, 0, 1.5), water: true },
          ],
        },
        // Invalid sites (missing anchors, zero capacity, mismatched habitat/biome) must stay empty.
        { id: 'empty_cap', center: pos(30, 0, 1.5), radiusM: 10, capacity: 0, habitatId: 'marsh', anchors: [{ id: 'r', kind: 'reeds', slots: 2, pos: pos(30, 0, 1.5) }] },
        { id: 'no_anchors', center: pos(60, 0, 1.5), radiusM: 10, capacity: 2, habitatId: 'marsh', anchors: [] },
        { id: 'wrong_habitat', center: pos(90, 0, 1.5), radiusM: 10, capacity: 2, habitatId: 'grove', anchors: [{ id: 'g', kind: 'grove', slots: 2, pos: pos(90, 0, 1.5) }] },
      ];
    },
  });
  t.after(() => ws.dispose());

  // Stub population.visual (contract seam matching FamilyRuntime.visual) to return a visual spy.
  ws.population.hasModels = true;
  let visualBuildCount = 0;
  ws.population.visual = app => {
    visualBuildCount += 1;
    const spy = makeVisualSpy(`wild:${app.actorId}:${visualBuildCount}`);
    frogVisuals.set(app.actorId, spy);
    return spy;
  };

  const players = [{ actorId: HERO_ID, pos: pos(8, 0, 1.5), alive: true }];
  ws.step(makeFrame({ tick: 1, simMs: 1000, hour: 8 }), players);
  assert.ok(sampleCalls > 0);
  // Only pond_1 mounted (invalid sites skipped).
  const sitesSnap = ws.population.wild.serialize().data.sites;
  assert.equal(sitesSnap.length, 1);
  assert.equal(sitesSnap[0].members.length, 1);
  const frogId = sitesSnap[0].members[0].actorId;
  assert.equal(sitesSnap[0].members[0].look.speciesId, 'frog');
  // No combat unit spawned, nothing pushed to worldEntities.
  assert.equal(game.spawnCalls, 0);
  assert.equal(game.worldEntities.length, 0);
  assert.equal(ws.populationVisuals.size, 1);
  assert.equal(visualBuildCount, 1);

  const frogPosBefore = ws.population.actorPosition(frogId);
  ws.animate(0.016, 1.0);
  const frogVis = frogVisuals.get(frogId);
  assert.equal(frogVis.calls.length, 1);
  assert.equal(frogVis.group.parent, game.actorGroup);

  // Trigger danger -> frog jumps to water anchor -> matrix cue primitive 'hop' on 'idle' base clip.
  dangerActive = true;
  ws.step(makeFrame({ tick: 2, simMs: 1050, hour: 8 }), players);
  // Visual must NOT be rebuilt when appearanceHash is unchanged.
  assert.equal(visualBuildCount, 1);
  ws.animate(0.016, 1.05);
  const jumpCall = frogVis.calls.at(-1);
  assert.equal(jumpCall.clip, 'idle');
  assert.equal(jumpCall.params.activity, 'jump');
  assert.equal(jumpCall.params.cue.primitive, 'hop');
  assert.equal(jumpCall.params.cue.anchorId, 'water_1');
  const startMs = jumpCall.params.cue.startSimMs;

  // Authoritative frog position is NEVER mutated by PopulationVisuals.
  assert.deepEqual(ws.population.actorPosition(frogId), frogPosBefore);

  // Same cue across consecutive frame keeps original startSimMs.
  ws.step(makeFrame({ tick: 3, simMs: 1100, hour: 8 }), players);
  ws.animate(0.016, 1.1);
  assert.equal(frogVis.calls.at(-1).params.cue.startSimMs, startMs);

  // Same-frame duplicate animate call is deduplicated.
  const callsBeforeDup = frogVis.calls.length;
  ws.animate(0.016, 1.1);
  assert.equal(frogVis.calls.length, callsBeforeDup);

  // Same-tick duplicate step does NOT prune the frog visual.
  ws.step(makeFrame({ tick: 3, simMs: 1100, hour: 8 }), players);
  assert.equal(ws.populationVisuals.has(frogId), true);
  assert.equal(frogVis.disposeCount, 0);
});

test('expansion wild streaming (snow_leopard), cross-region dormancy, reload, depleted-vs-unvisited, and off-switch rejection', t => {
  const snowGraph = makeFlatGraph('frost');
  const makeStream = (expansion, seed = 'snow_seed') => {
    const game = makeMockGame({ seed, graph: snowGraph });
    let facts = [];
    const ws = new WildernessStream(game, {
      worldId: WORLD_ID,
      topology: makeTopology(),
      densityByRing: { R1: 0, R2: 0, R3: 0 },
      wildReachable: () => true,
      wildFacts: () => { const out = facts; facts = []; return out; },
      wildStreaming: true,
      seed: { ecology: true, growth: { version: 1, expansion, motion: true } },
      wildSiteProvider: ({ region }) => {
        if (region.regionId !== 'outer/0/0') return [];
        return [{
          id: 'pass_1',
          center: pos(5, 5, 2),
          radiusM: 12,
          capacity: 2,
          habitatId: 'snow_pass',
          anchors: [{ id: 'ledge_1', kind: 'cliff', slots: 2, pos: pos(5, 5, 2) }, { id: 'den_1', kind: 'den', slots: 2, pos: pos(6, 5, 2) }],
        }];
      },
    });
    ws.population.hasModels = true;
    const built = new Map();
    ws.population.visual = app => {
      const spy = makeVisualSpy(app.actorId);
      built.set(app.actorId, spy);
      return spy;
    };
    return { ws, built, pushFact: f => facts.push(f) };
  };

  // With expansion disabled, snow_leopard does not spawn.
  const off = makeStream(false);
  off.ws.step(makeFrame({ tick: 1 }), [{ actorId: HERO_ID, pos: pos(5, 5, 2), alive: true }]);
  assert.equal(off.ws.population.wild.serialize().data.sites.length, 0);
  off.ws.dispose();

  // With expansion enabled, snow_leopard spawns at tier 0 (never null tier 2 or tier 4).
  const on = makeStream(true);
  t.after(() => on.ws.dispose());
  on.ws.step(makeFrame({ tick: 1, simMs: 100 }), [{ actorId: HERO_ID, pos: pos(5, 5, 2), alive: true }]);
  const s1 = on.ws.population.wild.serialize().data.sites;
  assert.equal(s1.length, 1);
  const member1 = s1[0].members[0];
  assert.equal(member1.look.speciesId, 'snow_leopard');
  assert.equal(member1.look.tier, 0);
  const vis1 = on.built.get(member1.actorId);
  assert.ok(vis1);

  // Move far away -> unmounted to dormant, visual disposed.
  on.ws.step(makeFrame({ tick: 2, simMs: 200 }), [{ actorId: HERO_ID, pos: pos(2000, 0, 2), alive: true }]);
  assert.equal(on.ws.population.wild.serialize().data.sites.length, 0);
  assert.equal(vis1.disposeCount, 1);
  assert.equal(on.ws.populationVisuals.size, 0);

  // Serialize while dormant keeps exact 3 keys and includes dormant wild site.
  const dormantSnap = JSON.parse(JSON.stringify(on.ws.serialize()));
  assert.deepEqual(Object.keys(dormantSnap).sort(), ['active', 'dormant', 'population']);
  assert.equal(dormantSnap.population.wild.data.sites.length, 1);
  assert.equal(dormantSnap.population.wild.data.sites[0].members[0].actorId, member1.actorId);

  // Restoring expansion wild site into expansion-off stream fails closed.
  const off2 = makeStream(false);
  assert.throws(() => off2.ws.restore(dormantSnap), RangeError);
  off2.ws.dispose();

  // Move back -> remounts exact same actorId & morphHash (no respawn).
  on.ws.step(makeFrame({ tick: 3, simMs: 300 }), [{ actorId: HERO_ID, pos: pos(5, 5, 2), alive: true }]);
  const s2 = on.ws.population.wild.serialize().data.sites;
  assert.equal(s2.length, 1);
  assert.equal(s2[0].members[0].actorId, member1.actorId);
  assert.equal(s2[0].members[0].look.morphHash, member1.look.morphHash);

  // Kill the snow_leopard, leave region, serialize, restore into fresh stream, return -> no respawn.
  on.pushFact({ eventId: 'kill_sl_1', type: 'combat.death', payload: { targetId: member1.actorId } });
  on.ws.step(makeFrame({ tick: 4, simMs: 400 }), [{ actorId: HERO_ID, pos: pos(5, 5, 2), alive: true }]);
  assert.equal(on.ws.population.hasWildActor(member1.actorId), false);
  on.ws.step(makeFrame({ tick: 5, simMs: 500 }), [{ actorId: HERO_ID, pos: pos(2000, 0, 2), alive: true }]);
  const deadSnap = JSON.parse(JSON.stringify(on.ws.serialize()));

  const reloaded = makeStream(true);
  t.after(() => reloaded.ws.dispose());
  reloaded.ws.restore(deadSnap);
  reloaded.ws.step(makeFrame({ tick: 6, simMs: 600 }), [{ actorId: HERO_ID, pos: pos(5, 5, 2), alive: true }]);
  const sReload = reloaded.ws.population.wild.serialize().data.sites;
  assert.equal(sReload.length, 1);
  assert.equal(sReload[0].members.length, 1);
  assert.equal(sReload[0].members[0].alive, false);
  assert.equal(reloaded.ws.population.hasWildActor(member1.actorId), false);
  assert.equal(reloaded.ws.populationVisuals.size, 0);

  // Explicitly empty (members: []) restored site is preserved as depleted rather than respawned.
  const emptySnap = JSON.parse(JSON.stringify(dormantSnap));
  emptySnap.population.wild.data.sites[0].members = [];
  const depleted = makeStream(true);
  t.after(() => depleted.ws.dispose());
  depleted.ws.restore(emptySnap);
  depleted.ws.step(makeFrame({ tick: 7, simMs: 700 }), [{ actorId: HERO_ID, pos: pos(5, 5, 2), alive: true }]);
  assert.equal(depleted.ws.population.wild.serialize().data.sites[0].members.length, 0);
});

test('PopulationVisuals borrows existing domestic handle, attaches to host mesh without moving, records gaps, and respects pause/expiry/dispose', t => {
  const game = makeMockGame({ seed: 'dom_vis', graph: makeFlatGraph('forest') });
  const houndVis = makeVisualSpy('borrowed_hound');
  const houndMesh = makeGroup();
  houndMesh.position.set(10, 2, 3);
  const houndEnt = { id: 'hound_1', kind: 'pet', mesh: houndMesh, position: { x: 10, y: 2, z: 3 }, visual: houndVis };

  const catMesh = makeGroup();
  catMesh.position.set(4, 2, -2);
  const catEnt = { id: 'cat_1', kind: 'pet', mesh: catMesh, position: { x: 4, y: 2, z: -2 } };

  game.worldEntities.push(houndEnt, catEnt);

  const catApp = appearance('cat_1', 'cat', families.domestic.cat.biomes[0], 0, '00000001', []);
  let domesticCalls = 0;
  let domesticList = [
    { actorId: 'hound_1', speciesId: 'hound', pos: { x: 12, y: 2, z: 3 }, alive: true, habitatId: 'town_village' },
    { actorId: 'cat_1', speciesId: 'cat', appearance: catApp, pos: { x: 6, y: 2, z: -2 }, alive: true, habitatId: 'town_village' },
    { actorId: 'sheep_no_app', speciesId: 'sheep', pos: { x: 3, y: 2, z: 3 }, alive: true, habitatId: 'grassland' },
  ];
  const ws = new WildernessStream(game, {
    worldId: WORLD_ID,
    topology: makeTopology(),
    densityByRing: { R1: 0, R2: 0, R3: 0 },
    seed: { growth: { version: 1, motion: true } },
    domesticActors: () => { domesticCalls += 1; return domesticList; },
    animalReachable: () => true,
  });
  t.after(() => ws.dispose());

  ws.population.hasModels = true;
  const built = [];
  ws.population.visual = app => {
    const spy = makeVisualSpy('built_' + app.actorId);
    built.push(spy);
    return spy;
  };

  ws.step(makeFrame({ tick: 1, simMs: 1000 }), [{ actorId: HERO_ID, pos: pos(0, 0, 2), alive: true }]);
  // domesticActors called once per step.
  assert.equal(domesticCalls, 1);
  // hound borrowed (not built), cat built & attached, sheep skipped with gap.
  assert.equal(ws.populationVisuals.get('hound_1').mode, 'borrowed');
  assert.equal(ws.populationVisuals.get('hound_1').ownsVisual, false);
  assert.equal(ws.populationVisuals.get('cat_1').mode, 'attached');
  assert.equal(ws.populationVisuals.get('cat_1').ownsVisual, true);
  assert.equal(ws.populationVisuals.has('sheep_no_app'), false);
  assert.equal(built.length, 1);
  assert.equal(built[0].tag, 'built_cat_1');
  assert.equal(built[0].group.parent, catMesh);
  assert.equal(game.spawnCalls, 0);
  assert.equal(game.worldEntities.length, 2);
  // Existing entity positions are NEVER mutated!
  assert.deepEqual({ x: houndMesh.position.x, y: houndMesh.position.y, z: houndMesh.position.z }, { x: 10, y: 2, z: 3 });
  assert.deepEqual({ x: catMesh.position.x, y: catMesh.position.y, z: catMesh.position.z }, { x: 4, y: 2, z: -2 });
  assert.ok(ws.populationVisuals.gaps.some(g => g.actorId === 'sheep_no_app' && g.reason === 'missing_appearance'));

  // Missing position gap.
  const pvDirect = ws.populationVisuals;
  pvDirect.sync(makeFrame({ tick: 2, simMs: 1100 }), {
    wild: { appearances: [], decisions: [{ actorId: 'wild_nopos', activity: 'wait', clip: 'idle' }] },
    domestic: {
      decisions: [
        { actorId: 'hound_1', activity: 'relax', clip: 'idle', cue: { sourceId: 'care:1', startSimMs: 1100, endSimMs: 1500, primitive: 'relax' } },
        { actorId: 'cat_1', activity: 'groom', clip: 'idle' },
      ],
    },
  }, { domesticActors: domesticList, wildPosition: () => null, viewerPos: pos(0, 0, 2) });
  assert.ok(pvDirect.gaps.some(g => g.actorId === 'wild_nopos' && g.reason === 'missing_position'));

  // Animate updates both once; duplicate same-frame skipped.
  ws.simMs = 1100;
  ws.lastFrame = makeFrame({ tick: 2, simMs: 1100 });
  ws.animate(0.016, 1.1);
  assert.equal(houndVis.calls.length, 1);
  assert.equal(houndVis.calls[0].params.cue.sourceId, 'care:1');
  assert.equal(houndVis.calls[0].params.cue.startSimMs, 1100);
  assert.equal(built[0].calls.length, 1);
  ws.animate(0.016, 1.1);
  assert.equal(houndVis.calls.length, 1);

  // Pause freezes cue without expiring it even past endSimMs.
  pvDirect.sync(makeFrame({ tick: 3, simMs: 2000, paused: true }), { wild: { decisions: [], appearances: [] }, domestic: { decisions: [] } }, { domesticActors: domesticList });
  ws.animate(0.016, 2.0);
  assert.equal(pvDirect.has('hound_1'), true);
  assert.equal(houndVis.calls.at(-1).params.paused, true);
  assert.equal(houndVis.calls.at(-1).params.cue.sourceId, 'care:1');

  // Unpause past endSimMs clears cue with clearOverlays once.
  pvDirect.sync(makeFrame({ tick: 3, simMs: 1600, paused: false }), {
    wild: { decisions: [], appearances: [] },
    domestic: { decisions: [{ actorId: 'hound_1', activity: 'relax', clip: 'idle', cue: { sourceId: 'care:1', startSimMs: 1100, endSimMs: 1500, primitive: 'relax' } }] },
  }, { domesticActors: domesticList, viewerPos: pos(0, 0, 2) });
  ws.simMs = 1600;
  ws.lastFrame = makeFrame({ tick: 3, simMs: 1600 });
  ws.animate(0.016, 2.1);
  assert.equal(houndVis.calls.at(-1).params.cue, undefined);
  assert.equal(houndVis.calls.at(-1).params.clearOverlays, true);

  // Hide/dispose releases owned cat visual ONLY; borrowed hound visual and both entities survive.
  ws.dispose();
  assert.equal(built[0].disposeCount, 1);
  assert.equal(catEnt.populationVisual, null);
  assert.equal(houndVis.disposeCount, 0);
  assert.equal(game.worldEntities.length, 2);
  // Idempotent second dispose.
  ws.dispose();
  assert.equal(built[0].disposeCount, 1);
});

test('deferred build budget (max 1 per frame across camp + wild), 95m cull, confirmed forage hook, and camp cue forwarding', async t => {
  const { promise, resolve } = Promise.withResolvers();
  const game = makeMockGame({
    seed: 'budget_1',
    graph: makeFlatGraph('swamp'),
    packWorldHydrator: { loadFamilyEntries: () => promise },
  });
  const frogA = appearance('frog_a', 'frog', 'swamp', 0, '00000001', []);
  const frogFar = appearance('frog_far', 'frog', 'swamp', 0, '00000002', []);
  const frogSite = {
    id: 'static_frogs',
    center: pos(0, 0, 2),
    radiusM: 120,
    capacity: 4,
    habitatId: 'marsh',
    biomeId: 'swamp',
    anchors: [
      { id: 'r1', kind: 'reeds', slots: 4, pos: pos(2, 0, 2) },
      { id: 'r2', kind: 'reeds', slots: 4, pos: pos(110, 0, 2) },
    ],
  };
  const confirmedForages = [];
  const berry = siteSubject({
    siteId: 'flora/b1',
    regionId: 'outer/0/0',
    domainId: SpatialDomainId.OVERWORLD,
    floorId: 0,
    generatorVersion: 2,
    use: 'forage',
    biomeId: 'swamp',
    ring: 'R3',
    center: pos(2, 0, 2),
    radiusM: 1,
    ruleIds: ['r'],
    bound: true,
    edible: true,
    itemId: 'wild_berries',
    capabilities: ['harvest'],
  }, { worldId: WORLD_ID, generatorVersion: 2, bound: true, edible: true, capabilities: ['harvest'] });

  const ws = new WildernessStream(game, {
    worldId: WORLD_ID,
    topology: makeTopology(),
    densityByRing: { R1: 0, R2: 0, R3: 0 },
    wildReachable: () => true,
    wildSites: [{
      site: frogSite,
      roster: {
        actors: [
          { actorId: 'frog_a', pos: pos(2, 0, 2), alive: true, hpRatio: 1, parts: ['leg', 'throat'], brokenParts: [], availableActions: ['idle', 'swim', 'dive', 'graze', 'walk', 'sleep', 'hit_flinch', 'death'], equippedIds: [] },
          { actorId: 'frog_far', pos: pos(110, 0, 2), alive: true, hpRatio: 1, parts: ['leg', 'throat'], brokenParts: [], availableActions: ['idle', 'swim', 'dive', 'graze', 'walk', 'sleep', 'hit_flinch', 'death'], equippedIds: [] },
        ],
        appearances: [frogA, frogFar],
      },
    }],
    seed: { ecology: true, growth: { version: 1, evolution: true, motion: true } },
    growthPorts: {
      onForageConfirmed: ev => confirmedForages.push(ev),
    },
    siteFoodSource: () => [{ subject: berry, position: pos(2, 0, 2) }],
  });
  t.after(() => ws.dispose());

  // Mount 1 camp actor (goblin) via spawn so camp + wild share deferred budget.
  const gob = families.camps.goblin_scavenger;
  const gobLook = appearance('gob_1', gob.speciesId, 'forest', 0, '00000001', []);
  ws.spawn({ actorId: 'gob_1', appearance: gobLook, pos: pos(1, 0, 2), hpRatio: 1, parts: [...gob.parts], brokenParts: [], availableActions: [...gob.availableActions], equippedIds: [] });
  ws.step(makeFrame({ tick: 1, simMs: 1000 }), [{ actorId: HERO_ID, pos: pos(0, 0, 2), alive: true }]);
  // Wait: camp actor gob_1 is not in ws.camps so step removed it; spawn it after step to test shared animate budget.
  ws.spawn({ actorId: 'gob_1', appearance: gobLook, pos: pos(1, 0, 2), hpRatio: 1, parts: [...gob.parts], brokenParts: [], availableActions: [...gob.availableActions], equippedIds: [] });

  ws.population.installVisuals = () => { ws.population.hasModels = true; };
  const builtIds = [];
  ws.population.visual = app => {
    builtIds.push(app.actorId);
    return makeVisualSpy(app.actorId);
  };
  resolve([{}]);
  await ws.loadingModels;

  // Frame 1: builds ONLY gob_1 (1 per frame total); frog_a still awaiting.
  ws.animate(0.016, 1.0);
  assert.deepEqual(builtIds, ['gob_1']);
  assert.equal(ws.populationVisuals.get('frog_a').hasVisual, false);

  // Frame 2: builds frog_a; frog_far (>= 95m) remains unbuilt/culled.
  ws.animate(0.016, 1.02);
  assert.deepEqual(builtIds, ['gob_1', 'frog_a']);
  assert.equal(ws.populationVisuals.get('frog_a').hasVisual, true);
  assert.equal(ws.populationVisuals.get('frog_far').hasVisual, false);

  // Camp cue forwarding + targetLocal + pause + expiry on gob_1.
  const gobVis = ws.entities.get('gob_1').campVisual;
  ws.goals.set('gob_1', {
    actorId: 'gob_1',
    kind: 'interact',
    activity: 'chat',
    clip: 'idle',
    cue: { sourceId: 'chat:1', startSimMs: 1000, endSimMs: 1500, anchorId: null, targetId: HERO_ID, phase: 'enter', primitive: 'speak' },
  });
  ws.simMs = 1100;
  ws.animate(0.016, 1.1);
  const cueCall = gobVis.calls.at(-1);
  assert.equal(cueCall.params.cue.primitive, 'speak');
  assert.equal(cueCall.params.nowSimMs, 1100);
  assert.ok(Array.isArray(cueCall.params.targetLocal));
  ws.simMs = 1600;
  ws.animate(0.016, 1.6);
  assert.equal(gobVis.calls.at(-1).params.clearOverlays, true);

  // Forage confirmed hook: only fires on verified non-suppressed non-zero ok grants (not replays/suppressed/zero/rejected).
  ws.forageInFlight.set('cmd_ok', { actorId: 'frog_a', siteKey: berry.key, source: 'wild', campId: null, commandId: 'cmd_ok', worldId: WORLD_ID });
  ws.forageInFlight.set('cmd_sup', { actorId: 'frog_a', siteKey: berry.key, source: 'wild', campId: null, commandId: 'cmd_sup', worldId: WORLD_ID });
  ws.forageInFlight.set('cmd_zero', { actorId: 'frog_a', siteKey: berry.key, source: 'wild', campId: null, commandId: 'cmd_zero', worldId: WORLD_ID });
  ws.forageInFlight.set('cmd_rej', { actorId: 'frog_a', siteKey: berry.key, source: 'wild', campId: null, commandId: 'cmd_rej', worldId: WORLD_ID });
  ws.forageInFlight.set('cmd_unv', { actorId: 'frog_a', siteKey: berry.key, source: 'wild', campId: null, commandId: 'cmd_unv', worldId: WORLD_ID });

  ws.reportForageResult('cmd_sup', { ok: true, suppressed: true, quantity: 1 });
  ws.reportForageResult('cmd_zero', { ok: true, quantity: 0 });
  ws.reportForageResult('cmd_unv', { ok: true, verified: false, quantity: 1 });
  ws.reportForageResult('cmd_rej', { ok: false, reason: 'denied' });
  assert.equal(confirmedForages.length, 0);

  ws.reportForageResult('cmd_ok', { ok: true, quantity: 2, receiptId: 'rcpt_f1' });
  assert.equal(confirmedForages.length, 1);
  assert.equal(confirmedForages[0].receiptId, 'rcpt_f1');
  assert.equal(confirmedForages[0].quantity, 2);

  // Replay does not fire again.
  ws.reportForageResult('cmd_ok', { ok: true, quantity: 2, receiptId: 'rcpt_f1' });
  assert.equal(confirmedForages.length, 1);

  // Prototype-call on lightweight mock remains supported (no private-field crash).
  const mockVis = makeVisualSpy('proto_mock');
  WildernessStream.prototype.animate.call(
    {
      game: { combat: { inCombat: true } },
      goals: new Map(),
      entities: new Map([['runner', { unit: { hp: 5, position: pos(0, 0) }, campVisual: mockVis }]]),
    },
    1 / 30,
    0.5,
    [{ actorId: 'runner', clip: 'attack', elapsedMs: 100 }],
  );
  assert.equal(mockVis.calls.at(-1).clip, 'attack');
});
