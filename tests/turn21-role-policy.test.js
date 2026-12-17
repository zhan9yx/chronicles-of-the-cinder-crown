import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as rolePolicyModule from '../src/ai/ecology/RolePolicy.js';
import { createRolePolicy } from '../src/ai/ecology/RolePolicy.js';
import { SPECIES } from '../src/ai/ecology/SpeciesEcology.js';

function hashRoll(seed = 'world_seed') {
  return key => {
    const text = `${seed}|${key}`;
    let h = 2166136261;
    for (let i = 0; i < text.length; i += 1) {
      h = Math.imul(h ^ text.charCodeAt(i), 16777619);
    }
    return (h >>> 0) / 4294967296;
  };
}

function spyRoll(base = hashRoll()) {
  const keys = [];
  const fn = key => {
    keys.push(key);
    return base(key);
  };
  return { roll: fn, keys };
}

function baseRoles() {
  return [
    { id: 'none', legacyRole: 'DPS' },
    {
      id: 'warrior',
      legacyRole: 'DPS',
      requires: { parts: ['arm_r'], anyWeaponClasses: ['sword', 'axe', 'spear', 'dagger', 'unarmed'] },
    },
    {
      id: 'tank',
      legacyRole: 'TANK',
      requires: {
        anyOf: [
          { parts: ['arm_l'], weaponClasses: ['shield'] },
          { skills: ['guard_parry'] },
        ],
      },
    },
    {
      id: 'archer',
      legacyRole: 'DPS',
      requires: { parts: ['arm_l', 'arm_r'], weaponClasses: ['bow'] },
    },
    {
      id: 'assassin',
      legacyRole: 'DPS',
      requires: { parts: ['arm_r'], skills: ['stealth_approach', 'quick_strike'] },
    },
    {
      id: 'mage',
      legacyRole: 'CC',
      minTier: 1,
      requires: { parts: ['arm_r'], minInt: 8, anySkills: ['frost_bind', 'ember_bolt'] },
    },
    {
      id: 'healer',
      legacyRole: 'HEALER',
      minTier: 1,
      requires: { minInt: 8, skills: ['mend_ally'] },
    },
  ];
}

function baseTags() {
  return [
    {
      id: 'tactician',
      minTier: 2,
      requires: { minInt: 10, traits: ['group_tactics'], forbidsRoles: ['none'] },
    },
    {
      id: 'commander',
      minTier: 3,
      requires: {
        minInt: 10,
        groupPermit: true,
        canSignal: true,
        social: ['camp', 'colony'],
        tags: ['tactician'],
      },
    },
  ];
}

function boarfolkCaps(overrides = {}) {
  return {
    parts: ['arm_l', 'arm_r', 'throat'],
    weaponClasses: ['unarmed', 'axe', 'spear', 'shield', 'bow', 'dagger', 'sword'],
    skills: ['guard_parry', 'stealth_approach', 'quick_strike', 'frost_bind', 'mend_ally'],
    actions: ['idle', 'walk', 'attack', 'roar', 'attack_charge'],
    traits: ['group_tactics'],
    int: 12,
    social: 'camp',
    groupPermit: true,
    canSignal: true,
    canParley: true,
    ...overrides,
  };
}

function baseConfig() {
  return {
    version: 1,
    roles: baseRoles(),
    tags: baseTags(),
    pools: [
      {
        speciesId: 'boarfolk',
        allowedCapabilities: {
          parts: ['arm_l', 'arm_r', 'throat'],
          weaponClasses: ['unarmed', 'axe', 'spear', 'shield', 'bow', 'dagger', 'sword'],
          skills: ['guard_parry', 'stealth_approach', 'quick_strike', 'frost_bind', 'mend_ally'],
          actions: ['idle', 'walk', 'attack', 'roar', 'attack_charge'],
          traits: ['group_tactics'],
          social: ['camp'],
          maxInt: 14,
          groupPermit: true,
          canSignal: true,
          canParley: true,
        },
        entries: [
          { roleId: 'warrior', minTier: 1, weight: 50 },
          { roleId: 'archer', minTier: 1, weight: 50 },
        ],
        tags: [
          { tagId: 'tactician', minTier: 3, chance: 1 },
          { tagId: 'commander', minTier: 3, chance: 1 },
        ],
        fallback: 'none',
      },
      {
        speciesId: 'mossback_bear',
        allowedCapabilities: {
          parts: ['jaw', 'claw', 'leg'],
          weaponClasses: ['claw', 'bite'],
          actions: ['attack_bite', 'attack_claw_r', 'roar'],
          social: ['solitary'],
          maxInt: 4,
        },
        entries: [{ roleId: 'none', weight: 1 }],
        fallback: 'none',
      },
    ],
  };
}

function assertCompileError(config, expectedCode, pathPattern) {
  assert.throws(
    () => createRolePolicy(config),
    err => {
      assert.ok(err instanceof TypeError, `expected TypeError, got ${err?.constructor?.name}: ${err?.message}`);
      assert.ok(Array.isArray(err.issues) && err.issues.length > 0, 'expected structured issues array');
      assert.ok(Object.isFrozen(err.issues), 'issues array must be frozen');
      const matched = err.issues.find(
        issue => issue.code === expectedCode && (!pathPattern || pathPattern.test(issue.path))
      );
      assert.ok(
        matched,
        `expected issue { code: ${expectedCode}, path: ${pathPattern} }, got: ${JSON.stringify(err.issues)}`
      );
      return true;
    }
  );
}

test('module exports only createRolePolicy and stays pure with zero imports', () => {
  assert.deepEqual(Object.keys(rolePolicyModule), ['createRolePolicy']);
  const source = fs.readFileSync(new URL('../src/ai/ecology/RolePolicy.js', import.meta.url), 'utf8');
  const code = source.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
  assert.equal(/^\s*import\s/m.test(code), false, 'RolePolicy.js must not import catalogs or other modules');
  assert.equal(/\brequire\s*\(/.test(code), false);
  assert.equal(/\bMath\.random\b|\bDate\.now\b|\bperformance\.now\b/.test(code), false);
  assert.equal(/\s\u00b7|\u00b7\s/.test(source), false);
});

test('exemplar: same species T1 rolls archer and warrior, T3 archer stacks tactician and commander, bear stays none', () => {
  const policy = createRolePolicy(baseConfig());
  const caps = boarfolkCaps();

  // T0 defaults to none via fallback because entries start at minTier 1.
  const t0 = policy.resolve({
    speciesId: 'boarfolk',
    tier: 0,
    actorId: 'mob/["outer","boar"]/00000000',
    capabilities: caps,
    roll: () => 0.1,
  });
  assert.deepEqual(t0, { ok: true, roleId: 'none', tags: [], legacyRole: 'DPS' });

  // T1 yields both archer and warrior for distinct rolls/actors.
  const t1Archer = policy.resolve({
    speciesId: 'boarfolk',
    tier: 1,
    actorId: 'mob/["outer","boar"]/00000001',
    capabilities: caps,
    roll: () => 0.1,
  });
  const t1Warrior = policy.resolve({
    speciesId: 'boarfolk',
    tier: 1,
    actorId: 'mob/["outer","boar"]/00000002',
    capabilities: caps,
    roll: () => 0.9,
  });
  assert.deepEqual(t1Archer, { ok: true, roleId: 'archer', tags: [], legacyRole: 'DPS' });
  assert.deepEqual(t1Warrior, { ok: true, roleId: 'warrior', tags: [], legacyRole: 'DPS' });

  // Also verify with a real deterministic hashRoll across multiple actors.
  const seenT1 = new Set();
  for (let i = 0; i < 16; i += 1) {
    const res = policy.resolve({
      speciesId: 'boarfolk',
      tier: 1,
      actorId: `mob/["outer","boar"]/${String(i).padStart(8, '0')}`,
      capabilities: caps,
      roll: hashRoll('boar_camp'),
    });
    assert.equal(res.ok, true);
    seenT1.add(res.roleId);
  }
  assert.deepEqual([...seenT1].sort(), ['archer', 'warrior']);

  // T3 archer simultaneously carries commander and tactician when prerequisites hold.
  const t3Chief = policy.resolve({
    speciesId: 'boarfolk',
    tier: 3,
    actorId: 'mob/["outer","boar"]/00000003',
    capabilities: caps,
    roll: () => 0.1,
  });
  assert.deepEqual(t3Chief, {
    ok: true,
    roleId: 'archer',
    tags: ['commander', 'tactician'],
    legacyRole: 'DPS',
  });

  // Missing groupPermit keeps tactician only.
  const t3NoPermit = policy.resolve({
    speciesId: 'boarfolk',
    tier: 3,
    actorId: 'mob/["outer","boar"]/00000003',
    capabilities: boarfolkCaps({ groupPermit: false }),
    roll: () => 0.1,
  });
  assert.deepEqual(t3NoPermit.tags, ['tactician']);

  // Low intelligence blocks tactician and therefore blocks commander too.
  const t3LowInt = policy.resolve({
    speciesId: 'boarfolk',
    tier: 3,
    actorId: 'mob/["outer","boar"]/00000003',
    capabilities: boarfolkCaps({ int: 8 }),
    roll: () => 0.1,
  });
  assert.deepEqual(t3LowInt.tags, []);

  // Bear stays none at every tier 0..4, even if caller attempts to smuggle extra capabilities.
  for (let tier = 0; tier <= 4; tier += 1) {
    const bear = policy.resolve({
      speciesId: 'mossback_bear',
      tier,
      actorId: `mob/["forest","den"]/${tier}`,
      capabilities: {
        parts: ['jaw', 'claw', 'leg', 'arm_l', 'arm_r'],
        weaponClasses: ['claw', 'bite', 'bow'],
        int: 20,
        groupPermit: true,
        canSignal: true,
        social: 'camp',
      },
      roll: hashRoll('bear'),
    });
    assert.deepEqual(bear, { ok: true, roleId: 'none', tags: [], legacyRole: 'DPS' });
  }
});

test('all seven initial roles project cleanly to legacy roles and custom roles/tags extend purely via data', () => {
  const cfg = baseConfig();
  cfg.roles.push({
    id: 'banner_bearer',
    legacyRole: 'SUPPORT',
    minTier: 1,
    requires: { parts: ['arm_r'], equipment: ['war_banner'], canSignal: true },
  });
  cfg.tags.push({
    id: 'vanguard',
    minTier: 1,
    requires: { roles: ['warrior', 'tank', 'banner_bearer'] },
  });
  cfg.pools[0].allowedCapabilities.equipment = ['war_banner'];
  cfg.pools[0].entries = [
    { roleId: 'none', minTier: 0, weight: 1 },
    { roleId: 'warrior', minTier: 0, weight: 1 },
    { roleId: 'tank', minTier: 0, weight: 1 },
    { roleId: 'archer', minTier: 0, weight: 1 },
    { roleId: 'assassin', minTier: 0, weight: 1 },
    { roleId: 'mage', minTier: 1, weight: 1 },
    { roleId: 'healer', minTier: 1, weight: 1 },
    { roleId: 'banner_bearer', minTier: 1, weight: 1 },
  ];
  cfg.pools[0].tags.push({ tagId: 'vanguard', chance: 1 });

  const policy = createRolePolicy(cfg);
  const expected = [
    ['none', 'DPS'],
    ['warrior', 'DPS'],
    ['tank', 'TANK'],
    ['archer', 'DPS'],
    ['assassin', 'DPS'],
    ['mage', 'CC'],
    ['healer', 'HEALER'],
    ['banner_bearer', 'SUPPORT'],
  ];
  for (const [roleId, legacyRole] of expected) {
    assert.equal(policy.legacyRoleFor(roleId), legacyRole);
    const others = expected.map(([id]) => id).filter(id => id !== roleId);
    const res = policy.resolve({
      speciesId: 'boarfolk',
      tier: 1,
      actorId: `actor_${roleId}`,
      capabilities: boarfolkCaps({ equipment: ['war_banner'] }),
      excludeRoles: others,
      roll: () => 0.5,
    });
    assert.equal(res.ok, true);
    assert.equal(res.roleId, roleId);
    assert.equal(res.legacyRole, legacyRole);
    const expectVanguard = ['warrior', 'tank', 'banner_bearer'].includes(roleId);
    assert.deepEqual(res.tags, expectVanguard ? ['vanguard'] : []);
  }
  assert.equal(policy.legacyRoleFor('missing_role'), null);
});

test('capability filtering, anyOf branches, raw forbids/maxInt checks, and default T0 -> none behavior', () => {
  const policy = createRolePolicy({
    roles: [
      { id: 'none', legacyRole: 'DPS' },
      { id: 'warrior', legacyRole: 'DPS', requires: { parts: ['arm_r'], anyWeaponClasses: ['sword', 'axe'] } },
      {
        id: 'tank',
        legacyRole: 'TANK',
        requires: { anyOf: [{ parts: ['arm_l'], weaponClasses: ['shield'] }, { skills: ['guard_parry'] }] },
      },
      { id: 'berserker', legacyRole: 'DPS', requires: { maxInt: 6, forbidsTraits: ['calm'] } },
      { id: 'archer', legacyRole: 'DPS', requires: { parts: ['arm_l', 'arm_r'], weaponClasses: ['bow'] } },
    ],
    tags: [],
    pools: [
      {
        speciesId: 'goblin',
        allowedCapabilities: {
          parts: ['arm_l', 'arm_r'],
          weaponClasses: ['sword', 'shield', 'bow'],
          skills: ['guard_parry'],
          maxInt: 4,
        },
        entries: [
          { roleId: 'warrior', weight: 10 },
          { roleId: 'tank', weight: 10 },
          { roleId: 'archer', weight: 10 },
          { roleId: 'berserker', weight: 10 },
        ],
        fallback: 'none',
      },
    ],
  });

  // Omitted minTier on non-none roles defaults to 1, so T0 resolves to fallback none.
  assert.equal(
    policy.resolve({ speciesId: 'goblin', tier: 0, actorId: 'g0', capabilities: { parts: ['arm_r'], weaponClasses: ['sword'] }, roll: () => 0.2 }).roleId,
    'none'
  );

  // Tank succeeds via guard_parry even without arm_l or shield.
  assert.equal(
    policy.resolve({ speciesId: 'goblin', tier: 1, actorId: 'g1', capabilities: { skills: ['guard_parry'], int: 8 }, roll: () => 0.2 }).roleId,
    'tank'
  );

  // Raw maxInt and forbidsTraits cannot be bypassed by pool allowedCapabilities clamping.
  assert.equal(
    policy.resolve({ speciesId: 'goblin', tier: 1, actorId: 'g2', capabilities: { int: 10 }, roll: () => 0.2 }).roleId,
    'none'
  );
  assert.equal(
    policy.resolve({ speciesId: 'goblin', tier: 1, actorId: 'g3', capabilities: { int: 4, traits: ['calm'] }, roll: () => 0.2 }).roleId,
    'none'
  );
  assert.equal(
    policy.resolve({ speciesId: 'goblin', tier: 1, actorId: 'g4', capabilities: { int: 4 }, roll: () => 0.2 }).roleId,
    'berserker'
  );

  // Archer skipped when arm_l missing; falls through to warrior before none.
  assert.equal(
    policy.resolve({
      speciesId: 'goblin',
      tier: 1,
      actorId: 'g5',
      capabilities: { parts: ['arm_r'], weaponClasses: ['bow', 'sword'], int: 10 },
      roll: () => 0.0,
    }).roleId,
    'warrior'
  );
});

test('fallback exhaustion, null fallback, ineligible fallback, excludeRoles, and non-executable entries', () => {
  const policy = createRolePolicy({
    roles: [
      { id: 'none', legacyRole: 'DPS' },
      { id: 'warrior', legacyRole: 'DPS', requires: { parts: ['arm_r'] } },
      { id: 'archer', legacyRole: 'DPS', requires: { parts: ['arm_l', 'arm_r'], weaponClasses: ['bow'] } },
      { id: 'bard', legacyRole: 'SUPPORT', executable: false },
    ],
    tags: [{ id: 'unimplemented_tag', executable: false }],
    pools: [
      {
        speciesId: 'strict_clan',
        allowedCapabilities: { parts: ['arm_l', 'arm_r'], weaponClasses: ['bow'] },
        entries: [{ roleId: 'archer', minTier: 1, weight: 10 }],
        fallback: null,
      },
      {
        speciesId: 'armed_fallback_clan',
        allowedCapabilities: { parts: ['arm_l', 'arm_r'], weaponClasses: ['bow'] },
        entries: [{ roleId: 'archer', minTier: 1, weight: 10 }],
        fallback: 'warrior',
      },
      {
        speciesId: 'mixed_exec',
        allowedCapabilities: { parts: ['arm_l', 'arm_r'], weaponClasses: ['bow'] },
        entries: [
          { roleId: 'bard', minTier: 1, weight: 1000 },
          { roleId: 'warrior', minTier: 1, weight: 1 },
          { roleId: 'archer', minTier: 1, weight: 1 },
        ],
        tags: [{ tagId: 'unimplemented_tag', chance: 1 }],
        fallback: 'none',
      },
    ],
  });

  assert.deepEqual(
    policy.resolve({ speciesId: 'strict_clan', tier: 1, actorId: 's1', capabilities: { parts: ['arm_r'] }, roll: () => 0.5 }),
    { ok: false, reason: 'no_eligible_role' }
  );

  assert.deepEqual(
    policy.resolve({ speciesId: 'armed_fallback_clan', tier: 1, actorId: 'a1', capabilities: { parts: [] }, roll: () => 0.5 }),
    { ok: false, reason: 'fallback_ineligible' }
  );

  // Non-executable role and tag never get drawn or retained.
  for (const u of [0, 0.25, 0.5, 0.99]) {
    const res = policy.resolve({
      speciesId: 'mixed_exec',
      tier: 1,
      actorId: 'm1',
      capabilities: { parts: ['arm_l', 'arm_r'], weaponClasses: ['bow'] },
      previous: { roleId: 'bard', tags: ['unimplemented_tag'] },
      roll: () => u,
    });
    assert.equal(res.ok, true);
    assert.notEqual(res.roleId, 'bard');
    assert.deepEqual(res.tags, []);
  }

  // Iterative excludeRoles exhausts candidates -> fallback -> rejection.
  const p1 = policy.resolve({
    speciesId: 'mixed_exec',
    tier: 1,
    actorId: 'm2',
    capabilities: { parts: ['arm_l', 'arm_r'], weaponClasses: ['bow'] },
    roll: () => 0.0,
  });
  assert.equal(p1.roleId, 'archer');
  const p2 = policy.resolve({
    speciesId: 'mixed_exec',
    tier: 1,
    actorId: 'm2',
    capabilities: { parts: ['arm_l', 'arm_r'], weaponClasses: ['bow'] },
    excludeRoles: ['archer'],
    roll: () => 0.0,
  });
  assert.equal(p2.roleId, 'warrior');
  const p3 = policy.resolve({
    speciesId: 'mixed_exec',
    tier: 1,
    actorId: 'm2',
    capabilities: { parts: ['arm_l', 'arm_r'], weaponClasses: ['bow'] },
    excludeRoles: ['archer', 'warrior'],
    roll: () => 0.0,
  });
  assert.equal(p3.roleId, 'none');
  const p4 = policy.resolve({
    speciesId: 'mixed_exec',
    tier: 1,
    actorId: 'm2',
    capabilities: { parts: ['arm_l', 'arm_r'], weaponClasses: ['bow'] },
    excludeRoles: ['archer', 'warrior', 'none'],
    roll: () => 0.0,
  });
  assert.deepEqual(p4, { ok: false, reason: 'no_eligible_role' });
});

test('legacy specialty mapping requires explicit source and never infers from DPS/TANK/SUPPORT', () => {
  const cfg = baseConfig();
  cfg.pools[0].entries.push(
    { roleId: 'tank', minTier: 1, weight: 10 },
    { roleId: 'mage', minTier: 1, weight: 10 },
    { roleId: 'healer', minTier: 1, weight: 10 }
  );
  const policy = createRolePolicy(cfg);
  const caps = boarfolkCaps();

  assert.deepEqual(policy.legacySpecialties, {
    archer: 'archer',
    heavy: 'tank',
    mage: 'mage',
    shaman: 'healer',
  });
  assert.equal(policy.mapLegacySpecialty('heavy', 'legacy_specialty'), 'tank');
  assert.equal(policy.mapLegacySpecialty('shaman', 'legacy_specialty'), 'healer');
  assert.equal(policy.mapLegacySpecialty('heavy'), null);
  assert.equal(policy.mapLegacySpecialty('heavy', 'guessed'), null);
  assert.equal(policy.mapLegacySpecialty('DPS', 'legacy_specialty'), null);
  assert.equal(policy.mapLegacySpecialty('SUPPORT', 'legacy_specialty'), null);

  // Promoting a legacy T2 heavy goblin/boarfolk to T3 keeps tank (TANK), not forced SUPPORT.
  const promoted = policy.resolve({
    speciesId: 'boarfolk',
    tier: 3,
    actorId: 'legacy_1',
    capabilities: boarfolkCaps({ int: 6 }),
    previous: { source: 'legacy_specialty', specialty: 'heavy' },
    roll: () => 0.0,
  });
  assert.deepEqual(promoted, { ok: true, roleId: 'tank', tags: [], legacyRole: 'TANK' });

  // Null legacy specialty runs a normal fresh draw.
  const fresh = policy.resolve({
    speciesId: 'boarfolk',
    tier: 1,
    actorId: 'legacy_2',
    capabilities: caps,
    previous: { source: 'legacy_specialty', specialty: null },
    roll: () => 0.0,
  });
  assert.equal(fresh.ok, true);
  assert.equal(fresh.roleId, 'archer');

  // Missing explicit source rejected.
  assert.deepEqual(
    policy.resolve({ speciesId: 'boarfolk', tier: 2, actorId: 'x', capabilities: caps, previous: { specialty: 'heavy' }, roll: () => 0.5 }),
    { ok: false, reason: 'missing_legacy_source' }
  );
  // Guessing from legacy combat roles rejected.
  for (const legacy of ['DPS', 'TANK', 'HEALER', 'CC', 'SUPPORT']) {
    assert.deepEqual(
      policy.resolve({ speciesId: 'boarfolk', tier: 2, actorId: 'x', capabilities: caps, previous: { source: 'legacy_role', role: legacy }, roll: () => 0.5 }),
      { ok: false, reason: 'cannot_infer_role_from_legacy_role' }
    );
    assert.deepEqual(
      policy.resolve({ speciesId: 'boarfolk', tier: 2, actorId: 'x', capabilities: caps, previous: { roleId: legacy }, roll: () => 0.5 }),
      { ok: false, reason: 'cannot_infer_role_from_legacy_role' }
    );
    assert.deepEqual(
      policy.resolve({ speciesId: 'boarfolk', tier: 2, actorId: 'x', capabilities: caps, previous: { source: 'legacy_specialty', specialty: legacy }, roll: () => 0.5 }),
      { ok: false, reason: 'cannot_infer_role_from_legacy_role' }
    );
  }
  assert.deepEqual(
    policy.resolve({ speciesId: 'boarfolk', tier: 2, actorId: 'x', capabilities: caps, previous: { source: 'legacy_specialty', specialty: 'knight' }, roll: () => 0.5 }),
    { ok: false, reason: 'unmapped_legacy_specialty' }
  );
  assert.deepEqual(
    policy.resolve({ speciesId: 'boarfolk', tier: 2, actorId: 'x', capabilities: caps, previous: { source: 'legacy_specialty', specialty: 'heavy', roleId: 'tank' }, roll: () => 0.5 }),
    { ok: false, reason: 'ambiguous_previous_selection' }
  );

  // Minimal policy without tank/healer does not map heavy/shaman; explicit empty legacySpecialties clears defaults.
  const minimal = createRolePolicy({
    roles: [{ id: 'none', legacyRole: 'DPS' }, { id: 'warrior', legacyRole: 'DPS' }],
    tags: [],
    pools: [{ speciesId: 'orc', allowedCapabilities: {}, entries: [{ roleId: 'warrior', weight: 1 }], fallback: 'none' }],
  });
  assert.deepEqual(minimal.legacySpecialties, {});
  assert.equal(minimal.mapLegacySpecialty('heavy', 'legacy_specialty'), null);
});

test('promotion retains valid roles and tags ahead of mutually exclusive newly unlocked tags', () => {
  const policy = createRolePolicy({
    roles: [
      { id: 'none', legacyRole: 'DPS' },
      { id: 'warrior', legacyRole: 'DPS' },
      { id: 'archer', legacyRole: 'DPS' },
      { id: 'scout', legacyRole: 'DPS', maxTier: 1 },
    ],
    tags: [
      { id: 'alpha_tag', minTier: 2, requires: { forbidsTags: ['zeta_tag'] } },
      { id: 'zeta_tag', minTier: 1 },
    ],
    pools: [
      {
        speciesId: 'clan',
        allowedCapabilities: {},
        entries: [
          { roleId: 'warrior', minTier: 1, weight: 90 },
          { roleId: 'archer', minTier: 1, weight: 10 },
          { roleId: 'scout', minTier: 1, maxTier: 1, weight: 10 },
        ],
        tags: [
          { tagId: 'alpha_tag', chance: 1 },
          { tagId: 'zeta_tag', chance: 0.1 },
        ],
        fallback: 'none',
      },
      {
        speciesId: 'bear',
        allowedCapabilities: {},
        entries: [{ roleId: 'none', weight: 1 }],
        fallback: 'none',
      },
    ],
  });

  // Retained role and tag survive promotion without re-rolling role, even though alpha_tag sorts earlier and forbids zeta_tag.
  const { roll, keys } = spyRoll(() => 0.99);
  const kept = policy.resolve({
    speciesId: 'clan',
    tier: 2,
    actorId: 'c1',
    previous: { roleId: 'archer', tags: ['zeta_tag'] },
    roll,
  });
  assert.deepEqual(kept, { ok: true, roleId: 'archer', tags: ['zeta_tag'], legacyRole: 'DPS' });
  assert.equal(keys.length, 0);

  // T0 fallback none graduates on promotion to T1 because none is not a T1 pool entry.
  const grad = policy.resolve({
    speciesId: 'clan',
    tier: 1,
    actorId: 'c2',
    previous: { roleId: 'none', tags: [] },
    roll: () => 0.99,
  });
  assert.equal(grad.roleId, 'warrior');

  // Role exceeding maxTier on promotion is re-rolled cleanly.
  const expired = policy.resolve({
    speciesId: 'clan',
    tier: 2,
    actorId: 'c3',
    previous: { roleId: 'scout' },
    roll: () => 0.99,
  });
  assert.equal(expired.roleId, 'warrior');

  // Species change drops incompatible role and tags.
  const shifted = policy.resolve({
    speciesId: 'bear',
    tier: 2,
    actorId: 'c1',
    previous: { roleId: 'archer', tags: ['zeta_tag'] },
    roll: () => 0.5,
  });
  assert.deepEqual(shifted, { ok: true, roleId: 'none', tags: [], legacyRole: 'DPS' });

  // Globally conflicting previous tags are rejected.
  assert.deepEqual(
    policy.resolve({ speciesId: 'clan', tier: 2, actorId: 'c4', previous: { roleId: 'warrior', tags: ['alpha_tag', 'zeta_tag'] }, roll: () => 0.5 }),
    { ok: false, reason: 'conflicting_previous_tags' }
  );

  // Explicit zero-weight entry can be retained from previous, never newly rolled.
  const zeroWeightPolicy = createRolePolicy({
    roles: [{ id: 'none', legacyRole: 'DPS' }, { id: 'warrior', legacyRole: 'DPS' }],
    tags: [],
    pools: [{
      speciesId: 'tribe',
      allowedCapabilities: {},
      entries: [
        { roleId: 'warrior', minTier: 1, weight: 10 },
        { roleId: 'none', minTier: 0, maxTier: 4, weight: 0 },
      ],
      fallback: 'none',
    }],
  });
  assert.equal(
    zeroWeightPolicy.resolve({ speciesId: 'tribe', tier: 1, actorId: 't1', previous: { roleId: 'none' }, roll: () => 0.5 }).roleId,
    'none'
  );
  assert.equal(
    zeroWeightPolicy.resolve({ speciesId: 'tribe', tier: 1, actorId: 't1', roll: () => 0.0 }).roleId,
    'warrior'
  );
});

test('isolated seed keys vary by version, worldId, actorId, speciesId, axis, and tag name; never reuse legacy keys', () => {
  const cfg1 = baseConfig();
  cfg1.pools[0].tags = [
    { tagId: 'tactician', minTier: 3, chance: 0.5 },
    { tagId: 'commander', minTier: 3, chance: 0.5 },
  ];
  const cfg2 = { ...cfg1, version: 2 };
  const p1 = createRolePolicy(cfg1);
  const p2 = createRolePolicy(cfg2);
  const actorId = 'mob/["outer","pit"]/00000000';
  const legacyKeys = new Set([
    `${actorId}/tier`,
    `${actorId}/morph`,
    `${actorId}/ruin/loadout`,
    '["outer","pit"]/species',
  ]);

  const s1 = spyRoll(() => 0.1);
  p1.resolve({ speciesId: 'boarfolk', tier: 3, actorId, worldId: 'world_a', capabilities: boarfolkCaps(), roll: s1.roll });
  assert.equal(s1.keys.length, 3);
  assert.equal(new Set(s1.keys).size, 3);
  for (const key of s1.keys) {
    assert.equal(legacyKeys.has(key), false);
    assert.ok(key.startsWith('["role_policy",'));
  }

  const s2 = spyRoll(() => 0.1);
  p2.resolve({ speciesId: 'boarfolk', tier: 3, actorId, worldId: 'world_a', capabilities: boarfolkCaps(), roll: s2.roll });
  const s3 = spyRoll(() => 0.1);
  p1.resolve({ speciesId: 'boarfolk', tier: 3, actorId, worldId: 'world_b', capabilities: boarfolkCaps(), roll: s3.roll });
  const s4 = spyRoll(() => 0.1);
  p1.resolve({ speciesId: 'boarfolk', tier: 3, actorId: 'mob/["outer","pit"]/00000001', worldId: 'world_a', capabilities: boarfolkCaps(), roll: s4.roll });

  const all = [...s1.keys, ...s2.keys, ...s3.keys, ...s4.keys];
  assert.equal(new Set(all).size, all.length, 'every version/world/actor/axis/tag key must be distinct');
});

test('shuffled config, shuffled batches, unrelated additions, and float boundary rolls yield identical outcomes', () => {
  const cfgA = baseConfig();
  cfgA.pools[0].entries.push({ roleId: 'tank', minTier: 1, weight: 0.1 }, { roleId: 'mage', minTier: 1, weight: 0.2 }, { roleId: 'healer', minTier: 1, weight: 0.3 });
  cfgA.pools[0].tags = [
    { tagId: 'tactician', minTier: 2, chance: 0.5 },
    { tagId: 'commander', minTier: 3, chance: 0.5 },
  ];

  const cfgB = {
    version: 1,
    roles: [...cfgA.roles].reverse(),
    tags: [...cfgA.tags].reverse(),
    pools: [...cfgA.pools].reverse().map(pool => ({
      ...pool,
      allowedCapabilities: {
        ...pool.allowedCapabilities,
        parts: [...(pool.allowedCapabilities.parts ?? [])].reverse(),
        weaponClasses: [...(pool.allowedCapabilities.weaponClasses ?? [])].reverse(),
      },
      entries: [...pool.entries].reverse(),
      ...(pool.tags ? { tags: [...pool.tags].reverse() } : {}),
    })),
  };

  const pA = createRolePolicy(cfgA);
  const pB = createRolePolicy(cfgB);
  assert.deepEqual(pA.roles, pB.roles);
  assert.deepEqual(pA.tags, pB.tags);
  assert.deepEqual(pA.pools, pB.pools);

  // Adding an unrelated species and unrelated tag leaves boarfolk untouched.
  const cfgC = structuredClone(cfgA);
  cfgC.tags.push({ id: 'extra_banner', minTier: 1 });
  cfgC.pools.push({
    speciesId: 'mire_slime',
    allowedCapabilities: { parts: ['core'] },
    entries: [{ roleId: 'none', weight: 1 }],
    fallback: 'none',
  });
  const pC = createRolePolicy(cfgC);

  const actors = ['a1', 'a2', 'a3', 'a4', 'a5', 'a6'];
  const roll = hashRoll('determinism');
  const caps = boarfolkCaps();
  const forward = new Map(actors.map(actorId => [actorId, pA.resolve({ speciesId: 'boarfolk', tier: 3, actorId, capabilities: caps, roll })]));
  const reversed = new Map([...actors].reverse().map(actorId => [actorId, pB.resolve({ speciesId: 'boarfolk', tier: 3, actorId, capabilities: { ...caps, parts: [...caps.parts].reverse() }, roll })]));
  for (const actorId of actors) {
    assert.deepEqual(reversed.get(actorId), forward.get(actorId));
    assert.deepEqual(pC.resolve({ speciesId: 'boarfolk', tier: 3, actorId, capabilities: caps, roll }), forward.get(actorId));
  }

  // Float boundary rolls: 0, -0, and 1 - Number.EPSILON.
  const rZero = pA.resolve({ speciesId: 'boarfolk', tier: 1, actorId: 'f0', capabilities: caps, roll: () => 0 });
  const rNegZero = pA.resolve({ speciesId: 'boarfolk', tier: 1, actorId: 'f0', capabilities: caps, roll: () => -0 });
  const rMax = pA.resolve({ speciesId: 'boarfolk', tier: 1, actorId: 'f1', capabilities: caps, roll: () => 1 - Number.EPSILON / 2 });
  assert.deepEqual(rZero, rNegZero);
  assert.equal(rMax.ok, true);
  assert.equal(rMax.roleId, 'warrior');
});

test('deep immutability, exact return shapes, input isolation, null-prototype objects, and descriptor safety', () => {
  const sharedReq = { parts: ['arm_r'] };
  const cfg = {
    roles: [
      { id: 'none', legacyRole: 'DPS' },
      { id: 'warrior', legacyRole: 'DPS', requires: sharedReq },
      { id: 'brawler', legacyRole: 'DPS', requires: sharedReq },
    ],
    tags: [],
    pools: [{
      speciesId: 'orc',
      allowedCapabilities: { parts: ['arm_r'] },
      entries: [{ roleId: 'warrior', minTier: 1, weight: 10 }],
      fallback: 'none',
    }],
  };
  const policy = createRolePolicy(cfg);
  assert.ok(Object.isFrozen(policy));
  assert.ok(Object.isFrozen(policy.roles));
  assert.ok(Object.isFrozen(policy.roles.warrior));
  assert.ok(Object.isFrozen(policy.pools.orc.entries));
  assert.ok(Object.isFrozen(policy.legacySpecialties));

  // Mutating caller config does not alter compiled policy.
  cfg.pools[0].entries[0].weight = 0;
  cfg.pools[0].allowedCapabilities.parts.length = 0;
  sharedReq.parts.push('missing_limb');
  const okRes = policy.resolve({ speciesId: 'orc', tier: 1, actorId: 'o1', capabilities: { parts: ['arm_r'] }, roll: () => 0.1 });
  assert.deepEqual(Object.keys(okRes), ['ok', 'roleId', 'tags', 'legacyRole']);
  assert.ok(Object.isFrozen(okRes));
  assert.ok(Object.isFrozen(okRes.tags));
  assert.equal(okRes.roleId, 'warrior');

  const errRes = policy.resolve({ speciesId: 'unknown', tier: 1, actorId: 'o1', roll: () => 0.1 });
  assert.deepEqual(Object.keys(errRes), ['ok', 'reason']);
  assert.ok(Object.isFrozen(errRes));

  // Null-prototype objects are accepted.
  const nullProto = Object.assign(Object.create(null), {
    roles: [{ id: 'none', legacyRole: 'DPS' }],
    tags: [],
    pools: [{ speciesId: 'slime', allowedCapabilities: Object.create(null), entries: [{ roleId: 'none', weight: 1 }], fallback: 'none' }],
  });
  assert.equal(createRolePolicy(nullProto).resolve({ speciesId: 'slime', tier: 0, actorId: 's', roll: () => 0 }).roleId, 'none');

  // Getter is never invoked at compile time or runtime.
  let getterCalled = 0;
  const withGetter = { roles: [{ id: 'none', legacyRole: 'DPS' }], tags: [], pools: [] };
  Object.defineProperty(withGetter, 'version', { enumerable: true, get() { getterCalled += 1; return 1; } });
  assertCompileError(withGetter, 'invalid_descriptor', /^version$/);
  assert.equal(getterCalled, 0);

  const reqWithGetter = { speciesId: 'orc', tier: 1, actorId: 'o1', roll: () => 0 };
  Object.defineProperty(reqWithGetter, 'worldId', { enumerable: true, get() { getterCalled += 1; return 'w'; } });
  assert.deepEqual(policy.resolve(reqWithGetter), { ok: false, reason: 'invalid_request' });
  assert.equal(getterCalled, 0);

  // Dangerous keys, symbol keys, non-enumerable keys, custom prototypes, sparse arrays, cycles, functions.
  const protoPoison = JSON.parse('{"__proto__":{"polluted":true},"roles":[{"id":"none","legacyRole":"DPS"}],"tags":[],"pools":[]}');
  assertCompileError(protoPoison, 'dangerous_key', /__proto__/);
  assert.equal({}.polluted, undefined);

  const withSym = { ...baseConfig(), [Symbol('x')]: 1 };
  assertCompileError(withSym, 'symbol_key', /^\$$/);

  const withNonEnum = baseConfig();
  Object.defineProperty(withNonEnum, 'hidden', { enumerable: false, value: 1 });
  assertCompileError(withNonEnum, 'invalid_descriptor', /^hidden$/);

  assertCompileError(new Map(), 'invalid_prototype', /^\$$/);

  const sparse = baseConfig();
  sparse.tags = new Array(2);
  assertCompileError(sparse, 'invalid_array_shape', /^tags$/);

  const extraArr = baseConfig();
  extraArr.tags.extra = true;
  assertCompileError(extraArr, 'invalid_array_shape', /^tags$/);

  const cyclic = baseConfig();
  const loopReq = {};
  loopReq.anyOf = [loopReq];
  cyclic.roles[1].requires = loopReq;
  assertCompileError(cyclic, 'cyclic_reference', /roles\[1\]\.requires\.anyOf\[0\]/);

  const withFn = baseConfig();
  withFn.version = () => 1;
  assertCompileError(withFn, 'function_value', /^version$/);
});

test('compile-time rejects unknown keys, duplicates, empty sets, bad weights/tiers, cycles, and contradictions with paths', () => {
  const mutate = fn => {
    const cfg = baseConfig();
    fn(cfg);
    return cfg;
  };

  assertCompileError(mutate(c => { c.extra = 1; }), 'unknown_key', /^extra$/);
  assertCompileError(mutate(c => { c.roles[0].extra = 1; }), 'unknown_key', /^roles\[0\]\.extra$/);
  assertCompileError(mutate(c => { c.pools[0].extra = 1; }), 'unknown_key', /^pools\[0\]\.extra$/);
  assertCompileError(mutate(c => { c.pools[0].entries[0].extra = 1; }), 'unknown_key', /^pools\[0\]\.entries\[0\]\.extra$/);
  assertCompileError(mutate(c => { c.version = 0; }), 'invalid_version', /^version$/);
  assertCompileError(mutate(c => { delete c.roles; }), 'missing_field', /^roles$/);
  assertCompileError(mutate(c => { delete c.pools[0].allowedCapabilities; }), 'missing_field', /^pools\[0\]\.allowedCapabilities$/);
  assertCompileError(mutate(c => { delete c.pools[0].fallback; }), 'missing_fallback', /^pools\[0\]\.fallback$/);

  assertCompileError(mutate(c => { c.roles = []; }), 'empty_set', /^roles$/);
  assertCompileError(mutate(c => { c.pools = []; }), 'empty_set', /^pools$/);
  assertCompileError(mutate(c => { c.pools[0].entries = []; }), 'empty_set', /^pools\[0\]\.entries$/);
  assertCompileError(mutate(c => { c.roles[1].requires.parts = []; }), 'empty_set', /^roles\[1\]\.requires\.parts$/);
  assertCompileError(mutate(c => { c.roles[2].requires.anyOf = []; }), 'empty_set', /^roles\[2\]\.requires\.anyOf$/);

  assertCompileError(mutate(c => { c.roles.push({ id: 'warrior', legacyRole: 'DPS' }); }), 'duplicate_id', /^roles\[7\]\.id$/);
  assertCompileError(mutate(c => { c.tags.push({ id: 'tactician' }); }), 'duplicate_id', /^tags\[2\]\.id$/);
  assertCompileError(mutate(c => { c.pools.push(structuredClone(c.pools[0])); }), 'duplicate_id', /^pools\[2\]\.speciesId$/);
  assertCompileError(mutate(c => { c.pools[0].entries.push({ roleId: 'warrior', weight: 1 }); }), 'duplicate_id', /^pools\[0\]\.entries\[2\]\.roleId$/);
  assertCompileError(mutate(c => { c.pools[0].tags.push({ tagId: 'tactician', chance: 0.5 }); }), 'duplicate_id', /^pools\[0\]\.tags\[2\]\.tagId$/);
  assertCompileError(mutate(c => { c.roles[1].requires.parts = ['arm_r', 'arm_r']; }), 'duplicate_id', /^roles\[1\]\.requires\.parts\[1\]$/);

  assertCompileError(mutate(c => { c.pools[0].entries[0].weight = -1; }), 'invalid_weight', /^pools\[0\]\.entries\[0\]\.weight$/);
  assertCompileError(mutate(c => { c.pools[0].entries[0].weight = Number.NaN; }), 'invalid_weight', /^pools\[0\]\.entries\[0\]\.weight$/);
  assertCompileError(mutate(c => { c.pools[0].entries[0].weight = Number.POSITIVE_INFINITY; }), 'invalid_weight', /^pools\[0\]\.entries\[0\]\.weight$/);
  assertCompileError(mutate(c => { c.pools[0].entries[0].weight = 0; c.pools[0].entries[1].weight = 0; }), 'zero_total_weight', /^pools\[0\]\.entries$/);
  assertCompileError(mutate(c => { c.pools[0].entries[0].weight = Number.MAX_VALUE; c.pools[0].entries[1].weight = Number.MAX_VALUE; }), 'weight_overflow', /^pools\[0\]\.entries$/);
  assertCompileError(mutate(c => { c.pools[0].tags[0].chance = 1.5; }), 'invalid_chance', /^pools\[0\]\.tags\[0\]\.chance$/);
  assertCompileError(mutate(c => { c.pools[0].tags[0].chance = -0.1; }), 'invalid_chance', /^pools\[0\]\.tags\[0\]\.chance$/);

  assertCompileError(mutate(c => { c.roles[0].legacyRole = 'TANK'; }), 'invalid_none_legacy_role', /^roles\[0\]\.legacyRole$/);
  assertCompileError(mutate(c => { c.roles[1].legacyRole = 'BRUISER'; }), 'invalid_legacy_role', /^roles\[1\]\.legacyRole$/);
  assertCompileError(mutate(c => { c.roles[1].minTier = 3; c.roles[1].maxTier = 1; }), 'contradictory_tier', /^roles\[1\]$/);
  assertCompileError(mutate(c => { c.roles[1].minTier = 5; }), 'invalid_tier', /^roles\[1\]\.minTier$/);
  assertCompileError(mutate(c => { c.roles[5].minTier = 2; c.pools[0].entries.push({ roleId: 'mage', minTier: 1, weight: 5 }); }), 'tier_below_role_floor', /^pools\[0\]\.entries\[2\]\.minTier$/);
  assertCompileError(mutate(c => { c.pools[0].maxTier = 1; c.pools[0].entries.push({ roleId: 'mage', minTier: 3, weight: 5 }); }), 'entry_tier_unreachable', /^pools\[0\]\.entries\[2\]$/);

  // Direct and transitive contradictions.
  assertCompileError(mutate(c => { c.roles[1].requires.forbidsParts = ['arm_r']; }), 'contradictory_requirement', /^roles\[1\]\.requires$/);
  assertCompileError(mutate(c => { c.roles[1].requires.forbidsWeaponClasses = ['sword', 'axe', 'spear', 'dagger', 'unarmed']; }), 'contradictory_requirement', /^roles\[1\]\.requires$/);
  assertCompileError(mutate(c => { c.roles[1].requires.minInt = 10; c.roles[1].requires.maxInt = 5; }), 'contradictory_requirement', /^roles\[1\]\.requires$/);
  assertCompileError(mutate(c => { c.roles[2].requires.anyOf[0].forbidsParts = ['arm_l']; }), 'contradictory_requirement', /^roles\[2\]\.requires\.anyOf\[0\]$/);
  assertCompileError(mutate(c => { c.tags[0].requires.tags = ['tactician']; }), 'self_dependency', /^tags\[0\]\.requires\.tags$/);
  assertCompileError(mutate(c => { c.tags[0].requires.tags = ['commander']; }), 'tag_dependency_cycle', /^tags\[/);
  assertCompileError(mutate(c => { c.tags[0].requires.forbidsTags = ['commander']; }), 'contradictory_requirement', /^tags\[1\]$/);
  assertCompileError(mutate(c => { c.tags[0].requires.groupPermit = false; }), 'contradictory_requirement', /^tags\[1\]$/);
  assertCompileError(mutate(c => { c.tags[0].maxTier = 2; }), 'contradictory_requirement', /^tags\[1\]$/);
  assertCompileError(mutate(c => { c.tags[0].requires.roles = ['warrior']; c.tags[1].requires.roles = ['archer']; }), 'contradictory_requirement', /^tags\[1\]$/);
  assertCompileError(mutate(c => { c.tags.push({ id: 'bad_role_tag', requires: { roles: ['ghost'] } }); }), 'unknown_role', /^tags\[2\]\.requires\.roles$/);
  assertCompileError(mutate(c => { c.roles[1].requires.roles = ['warrior']; }), 'unknown_key', /^roles\[1\]\.requires\.roles$/);

  // Pool capability & reachability rejections (e.g. bear cannot receive archer).
  assertCompileError(mutate(c => { c.pools[1].entries.push({ roleId: 'archer', weight: 1 }); }), 'capability_not_allowed', /^pools\[1\]\.entries\[1\]$/);
  assertCompileError(mutate(c => { c.pools[0].tags = [{ tagId: 'commander', minTier: 3, chance: 1 }]; }), 'missing_required_tag_in_pool', /^pools\[0\]\.tags\[0\]$/);
  assertCompileError(mutate(c => { c.pools[0].allowedCapabilities.groupPermit = false; }), 'capability_not_allowed', /^pools\[0\]\.tags\[1\]$/);
  assertCompileError(mutate(c => { c.pools[0].tags.push({ tagId: 'tactician_only', chance: 1 }); c.tags.push({ id: 'tactician_only', requires: { roles: ['mage'] } }); }), 'tag_role_unreachable_in_pool', /^pools\[0\]\.tags\[2\]$/);
  assertCompileError(mutate(c => { c.roles.push({ id: 'bard', legacyRole: 'SUPPORT', executable: false }); c.pools[0].fallback = 'bard'; }), 'non_executable_fallback', /^pools\[0\]\.fallback$/);
  assertCompileError(mutate(c => { c.roles.push({ id: 'bard', legacyRole: 'SUPPORT', executable: false }); c.pools[1].entries = [{ roleId: 'bard', weight: 10 }]; }), 'zero_total_weight', /^pools\[1\]\.entries$/);
  assertCompileError(mutate(c => { c.legacySpecialties = { heavy: 'missing' }; }), 'unknown_role', /^legacySpecialties\.heavy$/);

  // Depth cap on anyOf.
  assertCompileError(mutate(c => {
    c.roles[1].requires.anyOf = [{ anyOf: [{ anyOf: [{ parts: ['arm_r'] }] }] }];
  }), 'max_depth_exceeded', /anyOf/);
});

test('runtime resolve rejects malformed arguments and bad roll outputs cleanly without throwing', () => {
  const policy = createRolePolicy(baseConfig());
  const valid = { speciesId: 'boarfolk', tier: 1, actorId: 'a1', capabilities: boarfolkCaps(), roll: () => 0.5 };

  assert.deepEqual(policy.resolve(null), { ok: false, reason: 'invalid_request' });
  assert.deepEqual(policy.resolve({ ...valid, extra: 1 }), { ok: false, reason: 'invalid_request' });
  assert.deepEqual(policy.resolve({ ...valid, speciesId: 'BAD' }), { ok: false, reason: 'invalid_species_id' });
  assert.deepEqual(policy.resolve({ ...valid, speciesId: 'dragonkin' }), { ok: false, reason: 'unknown_species' });
  assert.deepEqual(policy.resolve({ ...valid, tier: 5 }), { ok: false, reason: 'invalid_tier' });
  assert.deepEqual(policy.resolve({ ...valid, tier: 1.5 }), { ok: false, reason: 'invalid_tier' });
  assert.deepEqual(policy.resolve({ ...valid, actorId: '   ' }), { ok: false, reason: 'invalid_actor_id' });
  assert.deepEqual(policy.resolve({ ...valid, actorId: 'a\n1' }), { ok: false, reason: 'invalid_actor_id' });
  assert.deepEqual(policy.resolve({ ...valid, worldId: '' }), { ok: false, reason: 'invalid_world_id' });
  assert.deepEqual(policy.resolve({ ...valid, roll: 0.5 }), { ok: false, reason: 'invalid_roll' });
  assert.deepEqual(policy.resolve({ ...valid, roll: () => { throw new Error('boom'); } }), { ok: false, reason: 'roll_failed' });
  for (const bad of [-0.01, 1, 2, Number.NaN, Number.POSITIVE_INFINITY, '0.2']) {
    assert.deepEqual(policy.resolve({ ...valid, roll: () => bad }), { ok: false, reason: 'invalid_roll_value' });
  }
  assert.deepEqual(policy.resolve({ ...valid, capabilities: { unknown: 1 } }), { ok: false, reason: 'invalid_capabilities' });
  assert.deepEqual(policy.resolve({ ...valid, capabilities: { int: -1 } }), { ok: false, reason: 'invalid_capabilities' });
  assert.deepEqual(policy.resolve({ ...valid, excludeRoles: ['missing'] }), { ok: false, reason: 'unknown_excluded_role' });
  assert.deepEqual(policy.resolve({ ...valid, excludeRoles: ['archer', 'archer'] }), { ok: false, reason: 'invalid_exclude_roles' });
  assert.deepEqual(policy.resolve({ ...valid, previous: { roleId: 'missing' } }), { ok: false, reason: 'unknown_previous_role' });
  assert.deepEqual(policy.resolve({ ...valid, previous: { tags: ['missing'] } }), { ok: false, reason: 'unknown_previous_tag' });
  assert.deepEqual(policy.resolve({ ...valid, previous: { tags: ['tactician', 'tactician'] } }), { ok: false, reason: 'invalid_previous_tags' });
});

test('real SPECIES fixture snapshots integrate cleanly via caller-supplied capabilities', () => {
  const fromSpec = (spec, social, extra = {}) => ({
    parts: [...spec.parts],
    weaponClasses: [...spec.weaponClasses],
    actions: [...spec.availableActions],
    int: spec.int,
    canSignal: spec.canSignal,
    canParley: Boolean(spec.canParley),
    social,
    ...extra,
  });
  const goblin = SPECIES.goblin_scavenger;
  const bear = SPECIES.mossback_bear;

  const policy = createRolePolicy({
    roles: baseRoles(),
    tags: baseTags(),
    pools: [
      {
        speciesId: goblin.speciesId,
        allowedCapabilities: {
          parts: [...goblin.parts],
          weaponClasses: [...goblin.weaponClasses],
          actions: [...goblin.availableActions],
          social: ['camp'],
          maxInt: 12,
          canSignal: goblin.canSignal,
          canParley: goblin.canParley,
          groupPermit: true,
          traits: ['group_tactics'],
        },
        entries: [
          { roleId: 'warrior', minTier: 1, weight: 1 },
          { roleId: 'archer', minTier: 1, weight: 1 },
          { roleId: 'tank', minTier: 1, weight: 1 },
        ],
        tags: [
          { tagId: 'tactician', minTier: 3, chance: 1 },
          { tagId: 'commander', minTier: 3, chance: 1 },
        ],
        fallback: 'none',
      },
      {
        speciesId: bear.speciesId,
        allowedCapabilities: {
          parts: [...bear.parts],
          weaponClasses: [...bear.weaponClasses],
          actions: [...bear.availableActions],
          social: ['solitary'],
          maxInt: bear.int,
        },
        entries: [{ roleId: 'none', weight: 1 }],
        fallback: 'none',
      },
    ],
  });

  const goblinChief = policy.resolve({
    speciesId: goblin.speciesId,
    tier: 3,
    actorId: 'mob/["outer","pit"]/00000000',
    capabilities: fromSpec(goblin, 'camp', { int: 12, groupPermit: true, traits: ['group_tactics'] }),
    roll: () => 0.0,
  });
  assert.deepEqual(goblinChief, { ok: true, roleId: 'archer', tags: ['commander', 'tactician'], legacyRole: 'DPS' });

  const bearRes = policy.resolve({
    speciesId: bear.speciesId,
    tier: 4,
    actorId: 'mob/["forest","den"]/00000000',
    capabilities: fromSpec(bear, 'solitary'),
    roll: () => 0.0,
  });
  assert.deepEqual(bearRes, { ok: true, roleId: 'none', tags: [], legacyRole: 'DPS' });
});

test('edge cases: pool tier range, anyTags cycle/match, forbidsSocial, legacy override, species/retry keys, multi-pool errors', () => {
  const policy = createRolePolicy({
    roles: [
      { id: 'none', legacyRole: 'DPS' },
      { id: 'warrior', legacyRole: 'DPS', requires: { forbidsSocial: ['domestic'] } },
      { id: 'archer', legacyRole: 'DPS' },
    ],
    tags: [
      { id: 'scout_a', minTier: 1 },
      { id: 'scout_b', minTier: 1 },
      { id: 'veteran_eye', minTier: 1, requires: { anyTags: ['scout_a', 'scout_b'] } },
    ],
    legacySpecialties: {},
    pools: [
      {
        speciesId: 'clan_a',
        minTier: 1,
        maxTier: 2,
        allowedCapabilities: { social: ['camp', 'domestic'] },
        entries: [{ roleId: 'warrior', minTier: 1, weight: 1 }, { roleId: 'archer', minTier: 1, weight: 1 }],
        tags: [
          { tagId: 'scout_a', chance: 0 },
          { tagId: 'scout_b', chance: 1 },
          { tagId: 'veteran_eye', chance: 1 },
        ],
        fallback: 'none',
      },
      {
        speciesId: 'clan_b',
        allowedCapabilities: {},
        entries: [{ roleId: 'warrior', minTier: 1, weight: 1 }],
        fallback: 'none',
      },
    ],
  });

  assert.deepEqual(policy.legacySpecialties, {});
  assert.deepEqual(
    policy.resolve({ speciesId: 'clan_a', tier: 0, actorId: 'a', roll: () => 0.5 }),
    { ok: false, reason: 'tier_out_of_pool_range' }
  );
  assert.deepEqual(
    policy.resolve({ speciesId: 'clan_a', tier: 3, actorId: 'a', roll: () => 0.5 }),
    { ok: false, reason: 'tier_out_of_pool_range' }
  );

  // anyTags matches via scout_b alone; forbidsSocial blocks warrior for domestic.
  const dom = policy.resolve({
    speciesId: 'clan_a',
    tier: 1,
    actorId: 'a',
    capabilities: { social: 'domestic' },
    roll: () => 0.99,
  });
  assert.deepEqual(dom, { ok: true, roleId: 'archer', tags: ['scout_b', 'veteran_eye'], legacyRole: 'DPS' });

  // speciesId and excludeRoles produce distinct seed keys.
  const sA = spyRoll(() => 0.1);
  policy.resolve({ speciesId: 'clan_a', tier: 1, actorId: 'same', roll: sA.roll });
  const sB = spyRoll(() => 0.1);
  policy.resolve({ speciesId: 'clan_b', tier: 1, actorId: 'same', roll: sB.roll });
  const sRetry = spyRoll(() => 0.1);
  policy.resolve({ speciesId: 'clan_a', tier: 1, actorId: 'same', excludeRoles: ['archer'], roll: sRetry.roll });
  assert.equal(new Set([sA.keys[0], sB.keys[0], sRetry.keys[0]]).size, 3);

  // anyTags cycle and non-executable legacy target rejected.
  assertCompileError({
    roles: [{ id: 'none', legacyRole: 'DPS' }],
    tags: [
      { id: 'x', requires: { anyTags: ['y'] } },
      { id: 'y', requires: { anyTags: ['x'] } },
    ],
    pools: [{ speciesId: 's', allowedCapabilities: {}, entries: [{ roleId: 'none', weight: 1 }], fallback: 'none' }],
  }, 'tag_dependency_cycle', /^tags\[/);

  assertCompileError({
    roles: [{ id: 'none', legacyRole: 'DPS' }, { id: 'bard', legacyRole: 'SUPPORT', executable: false }],
    tags: [],
    legacySpecialties: { heavy: 'bard' },
    pools: [{ speciesId: 's', allowedCapabilities: {}, entries: [{ roleId: 'none', weight: 1 }], fallback: 'none' }],
  }, 'non_executable_legacy_target', /^legacySpecialties\.heavy$/);

  // Independent errors across multiple pools are both collected.
  assert.throws(
    () => createRolePolicy({
      roles: [{ id: 'none', legacyRole: 'DPS' }, { id: 'warrior', legacyRole: 'DPS', requires: { parts: ['arm_r'] } }],
      tags: [],
      pools: [
        { speciesId: 'p0', allowedCapabilities: {}, entries: [{ roleId: 'warrior', weight: 1 }], fallback: 'none' },
        { speciesId: 'p1', allowedCapabilities: {}, entries: [{ roleId: 'none', weight: -5 }], fallback: 'none' },
      ],
    }),
    err => err.issues.some(i => i.path === 'pools[0].entries[0]') && err.issues.some(i => i.path === 'pools[1].entries[0].weight')
  );
});
