import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

import {
  DEEPWELL_RELAY_CAMP_FLOORS,
  DEEPWELL_TOTAL_FLOORS,
  DEFAULT_OUTER_SIDE_SHAFT_BLUEPRINTS,
} from '../src/domain/deepwell/HundredFloorDeepwellService.js';
import {
  CANONICAL_BREAKABLE_PART_SLOTS,
  CANONICAL_HUNTING_BIOMES,
  CANONICAL_MIGRATION_STAGES,
  CANONICAL_TRACKING_CLUE_KINDS,
  LIMPING_RETREAT_HP_RATIO_THRESHOLD,
} from '../src/domain/hunting/ApexMonsterEcologyService.js';
import {
  DEFAULT_WORLD_SUBSET_RATIOS,
  TRADE_ELIGIBILITY,
  generateWorldLootAvailability,
} from '../src/core/WorldLootAvailability.js';
import { computeDeterministicHash128 } from '../src/core/IdentityIds.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '..');
const FIXTURE_PATH = path.join(REPO_ROOT, 'rust', 'seed_core', 'fixtures', 'native', '308a.json');
const BASELINE_SHA = 'befe693d8189ef45479a8b4b3a014020cbc8e0f8';
const EMOJI_RE = /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u;

export function canonicalJson(value) {
  if (value === null || value === undefined) return 'null';
  if (typeof value === 'boolean') return value ? 'true' : 'false';
  if (typeof value === 'number') return JSON.stringify(Object.is(value, -0) ? 0 : value);
  if (typeof value === 'string') return JSON.stringify(value);
  if (Array.isArray(value)) return `[${value.map((v) => canonicalJson(v)).join(',')}]`;
  const keys = Object.keys(value).sort();
  return `{${keys
    .filter((k) => value[k] !== undefined)
    .map((k) => `${JSON.stringify(k)}:${canonicalJson(value[k])}`)
    .join(',')}}`;
}

export function sha256Hex(text) {
  return crypto.createHash('sha256').update(text, 'utf8').digest('hex');
}

export function build308aFixturePayload() {
  const worldLoot = generateWorldLootAvailability({
    worldSeed: 'seed_cinder_308a',
    worldId: 'world_cinder_01',
  });

  const sideShafts = DEFAULT_OUTER_SIDE_SHAFT_BLUEPRINTS.map((s) => ({
    shaftId: s.shaftId,
    connectFloor: s.connectFloor,
    stratumCode: s.stratumCode,
  }));

  const encounterHash = computeDeterministicHash128(
    'seed_cinder_308a::deepwell::run_01::floor::10::seq::10'
  ).slice(0, 8);
  const sampleEncounterId = `enc_dw_f010_${encounterHash}`;

  const payload = {
    baselineSha: BASELINE_SHA,
    module: 'deepwell_apex_loot_rewards_308a',
    source:
      'src/domain/deepwell/HundredFloorDeepwellService.js + src/domain/hunting/ApexMonsterEcologyService.js + src/core/WorldLootAvailability.js',
    version: 1,
    status: 'recorded',
    generatedAt: '2026-12-18',
    deepwellSpec: {
      totalFloors: DEEPWELL_TOTAL_FLOORS,
      relayCampFloors: [...DEEPWELL_RELAY_CAMP_FLOORS],
      sideShaftCount: sideShafts.length,
      sideShafts,
    },
    apexSpec: {
      biomes: [...CANONICAL_HUNTING_BIOMES],
      migrationStages: [...CANONICAL_MIGRATION_STAGES],
      clueKinds: [...CANONICAL_TRACKING_CLUE_KINDS],
      breakablePartSlots: [...CANONICAL_BREAKABLE_PART_SLOTS],
      limpingRetreatHpRatioThreshold: LIMPING_RETREAT_HP_RATIO_THRESHOLD,
    },
    worldLootSpec: {
      worldId: worldLoot.worldId,
      originWorldDigest: worldLoot.originWorldDigest,
      isChecklistExposedToPlayer: worldLoot.isChecklistExposedToPlayer,
      subsetRatios: { ...DEFAULT_WORLD_SUBSET_RATIOS },
      tradeEligibilityValues: Object.values(TRADE_ELIGIBILITY).sort(),
      availableCount: worldLoot.availableRewardIds.length,
      availableRewardIds: [...worldLoot.availableRewardIds].sort(),
    },
    publicPrivacySpec: {
      sampleEncounterId,
      bannedIdentityPrefixes: ['player_', 'passport_', 'peer_', 'acct_', 'user_', 'raw_seed_'],
      samplePublicRecord: {
        op: 'custom.campaign.encounter.settled',
        entity: `enc_${sampleEncounterId}`,
        path: `/encounters/${sampleEncounterId}/settlement`,
        text: `Encounter ${sampleEncounterId} settled for [slot_0,slot_1] at tick 500`,
        encounter_id: sampleEncounterId,
        slot_indices: [0, 1],
        reward_ids: ['rew_t4_relic_blade', 'rew_t2_a'],
        origin_world_digest: worldLoot.originWorldDigest,
        settled_at_tick: 500,
      },
    },
    counterexamples: {
      crossFloorRetreat: {
        currentFloor: 11,
        illegalDeeperTarget: 20,
        expectedIllegalError: 'InvalidRetreatTarget',
        legalSafeCampTarget: 10,
        sealsUnbankedLoot: true,
      },
      killSameTickDisconnect: {
        encounterId: sampleEncounterId,
        killTick: 500,
        disconnectedSlot: 1,
        disconnectedAtTick: 500,
        contributionPoints: 400,
        expectedDeliveryChannel: 'claim_box_escrow',
        expectedDuplicateSettleError: 'AlreadySettled',
        expectedDuplicateEscrowClaimError: 'EscrowAlreadyClaimed',
      },
      publicPageFullFieldPrivacy: {
        auditedFields: [
          'op',
          'entity',
          'path',
          'text',
          'encounter_id',
          'reward_ids',
          'origin_world_digest',
        ],
        expectedLeakError: 'PrivacyLeak',
      },
      chestReopen: {
        chestId: 'chest_f11_bronze',
        firstOpenedTick: 110,
        reopenAttemptTick: 111,
        expectedError: 'ChestAlreadyOpened',
      },
    },
  };

  return { ...payload, sha256: sha256Hex(canonicalJson(payload)) };
}

test('308A fixture exists and passes double-record SHA-256 determinism', () => {
  assert.equal(fs.existsSync(FIXTURE_PATH), true, '308a.json fixture must exist');
  const committed = JSON.parse(fs.readFileSync(FIXTURE_PATH, 'utf8'));

  assert.equal(committed.baselineSha, BASELINE_SHA);
  assert.equal(committed.module, 'deepwell_apex_loot_rewards_308a');
  assert.equal(committed.status, 'recorded');

  const { sha256: committedSha, ...committedPayload } = committed;
  assert.equal(typeof committedSha, 'string');
  assert.equal(committedSha.length, 64);
  assert.equal(sha256Hex(canonicalJson(committedPayload)), committedSha);

  const freshA = build308aFixturePayload();
  const freshB = build308aFixturePayload();
  assert.equal(freshA.sha256, committedSha);
  assert.equal(freshB.sha256, committedSha);
  assert.equal(canonicalJson(freshA), canonicalJson(committed));
});

test('308A JS service parity for Deepwell (100 floors, 10 camps, 14 shafts), Apex, and WorldLoot', () => {
  const committed = JSON.parse(fs.readFileSync(FIXTURE_PATH, 'utf8'));

  assert.equal(committed.deepwellSpec.totalFloors, 100);
  assert.equal(committed.deepwellSpec.relayCampFloors.length, 10);
  assert.equal(committed.deepwellSpec.sideShaftCount, 14);
  assert.equal(committed.apexSpec.biomes.length, 8);
  assert.equal(committed.apexSpec.migrationStages.length, 4);
  assert.equal(committed.apexSpec.clueKinds.length, 4);
  assert.equal(committed.apexSpec.breakablePartSlots.length, 5);
  assert.equal(committed.apexSpec.limpingRetreatHpRatioThreshold, 0.25);
  assert.equal(committed.worldLootSpec.isChecklistExposedToPlayer, false);
  assert.equal(committed.worldLootSpec.originWorldDigest.length, 4);
  assert.ok(committed.worldLootSpec.availableCount >= 1);
});

test('308A public page full-field privacy audit and tamper detection', () => {
  const committed = JSON.parse(fs.readFileSync(FIXTURE_PATH, 'utf8'));
  const pub = committed.publicPrivacySpec.samplePublicRecord;
  const banned = committed.publicPrivacySpec.bannedIdentityPrefixes;

  // Every string field on samplePublicRecord must contain zero banned identity prefixes.
  for (const field of ['op', 'entity', 'path', 'text', 'encounter_id', 'origin_world_digest']) {
    const val = String(pub[field]).toLowerCase();
    for (const prefix of banned) {
      assert.equal(val.includes(prefix), false, `public field ${field} must not leak ${prefix}`);
    }
  }
  for (const rewardId of pub.reward_ids) {
    for (const prefix of banned) {
      assert.equal(rewardId.toLowerCase().includes(prefix), false);
    }
  }

  // Tamper detection: mutating any field breaks SHA-256.
  const { sha256: expectedSha, ...payload } = committed;
  const tampered = structuredClone(payload);
  tampered.deepwellSpec.totalFloors = 99;
  assert.notEqual(sha256Hex(canonicalJson(tampered)), expectedSha);
});

test('308A Rust static safety, determinism, required signatures, and formatting rules', () => {
  const rustFiles = {
    'deepwell.rs': path.join(REPO_ROOT, 'rust', 'seed_core', 'src', 'deepwell.rs'),
    'apex.rs': path.join(REPO_ROOT, 'rust', 'seed_core', 'src', 'apex.rs'),
    'loot.rs': path.join(REPO_ROOT, 'rust', 'seed_core', 'src', 'loot.rs'),
    'campaign_rewards.rs': path.join(REPO_ROOT, 'rust', 'seed_core', 'src', 'campaign_rewards.rs'),
  };
  const wp308aPath = path.join(REPO_ROOT, 'rust', 'seed_core', 'tests', 'wp_308a.rs');
  const buildRsPath = path.join(REPO_ROOT, 'rust', 'seed_core', 'build.rs');

  const sources = {};
  for (const [name, fp] of Object.entries(rustFiles)) {
    const src = fs.readFileSync(fp, 'utf8');
    sources[name] = src;

    // Zero .unwrap(), .expect(, unsafe, std::time, HashMap in non-test Rust src.
    assert.equal(src.includes('.unwrap('), false, `${name} must not call .unwrap()`);
    assert.equal(src.includes('.expect('), false, `${name} must not call .expect()`);
    assert.equal(/\bunsafe\b/.test(src), false, `${name} must not contain unsafe`);
    assert.equal(src.includes('std::time'), false, `${name} must not use std::time`);
    assert.equal(/\bHashMap\b/.test(src), false, `${name} must not use non-deterministic HashMap`);
  }

  // Required Blueprint §3.4 308A signatures & counterexample error variants.
  assert.ok(sources['deepwell.rs'].includes('pub fn enter_floor('));
  assert.ok(sources['deepwell.rs'].includes('pub fn retreat_to_safe_camp('));
  assert.ok(sources['deepwell.rs'].includes('pub fn open_floor_chest('));
  assert.ok(sources['deepwell.rs'].includes('InvalidRetreatTarget'));

  assert.ok(sources['apex.rs'].includes('pub fn step_migration('));
  assert.ok(sources['apex.rs'].includes('pub fn apply_part_damage('));
  assert.ok(sources['apex.rs'].includes('pub fn carve_node('));
  assert.ok(sources['apex.rs'].includes('LIMPING_RETREAT_HP_RATIO_BPS'));

  assert.ok(sources['loot.rs'].includes('pub fn generate_world_loot_subset('));
  assert.ok(sources['loot.rs'].includes('pub fn open_chest('));
  assert.ok(sources['loot.rs'].includes('ChestAlreadyOpened'));
  assert.ok(sources['loot.rs'].includes('WorldUniqueAlreadyMinted'));

  assert.ok(sources['campaign_rewards.rs'].includes('pub fn settle('));
  assert.ok(sources['campaign_rewards.rs'].includes('pub fn audit_public_page_privacy('));
  assert.ok(sources['campaign_rewards.rs'].includes('PrivateContributionTable'));
  assert.ok(sources['campaign_rewards.rs'].includes('ClaimBoxEscrow'));
  assert.ok(sources['campaign_rewards.rs'].includes('PrivacyLeak'));
  assert.ok(sources['campaign_rewards.rs'].includes('AlreadySettled'));

  // build.rs pre-registration & wp_308a.rs registration check.
  const buildRs = fs.readFileSync(buildRsPath, 'utf8');
  const wp308a = fs.readFileSync(wp308aPath, 'utf8');
  for (const modName of ['deepwell', 'apex', 'loot', 'campaign_rewards']) {
    assert.ok(buildRs.includes(`("${modName}", "308A")`), `build.rs must register ${modName}`);
    assert.ok(
      wp308a.includes(`("${modName}", "308A")`),
      `wp_308a.rs must verify ${modName} registration`
    );
  }

  // Hard formatting rules across all 7 Seat 308A files: zero spaced middle dot, zero emoji.
  const seatFiles = [...Object.values(rustFiles), wp308aPath, __filename, FIXTURE_PATH];
  for (const fp of seatFiles) {
    const content = fs.readFileSync(fp, 'utf8');
    assert.equal(
      content.includes(' \u00b7 '),
      false,
      `${path.relative(REPO_ROOT, fp)} must not contain spaced middle dot`
    );
    assert.equal(
      EMOJI_RE.test(content),
      false,
      `${path.relative(REPO_ROOT, fp)} must not contain Unicode emoji`
    );
  }
});
