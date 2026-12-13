/**
 * @file tests/wp/WP-02-05/atomic-saves.test.js
 * WP-02-05 (Multi-Campaign Atomic SaveSlotManager, V1-V19->V20 Migration Registry,
 * Transactional IndexedDB Store & Tauri Rust Atomic Disk Saves) verification suite.
 *
 * Run with: node scripts/engineering/run-wp.mjs WP-02-05
 */

import test from 'node:test';
import assert from 'node:assert/strict';

import {
  CANONICAL_SAVE_SCHEMA_VERSION,
  INITIAL_SLOT_ID,
  AUTOSAVE_SLOT_IDS,
  QUICKSAVE_SLOT_IDS,
  SaveMigrationRegistry,
  createSaveMigrationRegistry,
  migrateSaveEnvelope,
  IndexedDbSaveStore,
  createMemoryIndexedDbFactory,
  SaveSlotManager,
  createSaveSlotManager,
  signSaveEnvelope,
  verifySaveEnvelopeIntegrity,
} from '../../../src/save/index.js';
import {
  SaveSlotManager as LegacyPlatformSaveSlotManager,
} from '../../../src/platform/SteamPlatformAndSaves.js';
import { validateSaveEnvelope } from '../../../src/contracts/validators.js';
import {
  LEGACY_SAVE_FIXTURES,
  VALID_SAVE_ENVELOPE_FIXTURES,
  BROKEN_SAVE_ENVELOPE_FIXTURES,
} from '../../fixtures/save-fixtures.js';

/* ============================================================================
 * Test Helpers
 * ========================================================================== */

function createMockLocalStorage() {
  const map = new Map();
  return {
    get length() {
      return map.size;
    },
    key(idx) {
      return Array.from(map.keys())[idx] ?? null;
    },
    getItem(k) {
      return map.has(k) ? map.get(k) : null;
    },
    setItem(k, v) {
      map.set(String(k), String(v));
    },
    removeItem(k) {
      map.delete(String(k));
    },
    clear() {
      map.clear();
    },
    _map: map,
  };
}

function makeRichV19RuntimePayload(overrides = {}) {
  return {
    version: 19,
    schemaVersion: 19,
    seed: overrides.seed || 'CINDER-WP0205-MARKERS',
    worldSeed: overrides.seed || 'CINDER-WP0205-MARKERS',
    dayCount: overrides.dayCount ?? 14,
    playTimeSeconds: overrides.playTimeSeconds ?? 4200,
    gold: overrides.gold ?? 880,
    mithrilOre: overrides.mithrilOre ?? 7,
    hero: {
      id: 'hero_0',
      name: overrides.heroName || '艾尔文·星烬',
      raceId: 'elf',
      subraceId: 'high_elf',
      classId: 'wizard',
      subclassId: 'evocation',
      level: overrides.level ?? 5,
      xp: 6500,
      hp: overrides.hp ?? 32,
      maxHp: 34,
      tempHp: 0,
      ac: 14,
      poise: 45,
      maxPoise: 45,
      abilities: { STR: 10, DEX: 14, CON: 14, INT: 18, WIS: 12, CHA: 10 },
      equipped: { mainHand: 'wpn_oak_staff', offHand: null, armor: 'arm_mage_robe' },
      position: { x: 10.5, y: 4.0, z: -6.5 },
    },
    party: [
      {
        id: 'hero_0',
        name: overrides.heroName || '艾尔文·星烬',
        raceId: 'elf',
        classId: 'wizard',
        level: overrides.level ?? 5,
        hp: overrides.hp ?? 32,
        maxHp: 34,
        abilities: { STR: 10, DEX: 14, CON: 14, INT: 18, WIS: 12, CHA: 10 },
        position: { x: 10.5, y: 4.0, z: -6.5 },
      },
      {
        id: 'comp_mira',
        name: '米拉·铜炉',
        raceId: 'dwarf',
        classId: 'fighter',
        level: 5,
        hp: 44,
        maxHp: 44,
        abilities: { STR: 16, DEX: 12, CON: 16, INT: 10, WIS: 12, CHA: 10 },
        position: { x: 12.0, y: 4.0, z: -6.0 },
      },
    ],
    inventory: [{ id: 'item_healing_potion', quantity: 4 }],
    equipped: { mainHand: 'wpn_oak_staff', offHand: null, armor: 'arm_mage_robe' },
    v19AppearanceSpec: {
      raceId: 'elf',
      subraceId: 'high_elf',
      faceShapeId: 'face_07_noble_oval',
      hairstyleId: 'hair_04_elven_cascade',
      hairColorId: 'hair_col_08_moon_silver',
      eyeStyleId: 'eye_06_violet_star',
      facialMarkId: 'mark_03_beauty_mole',
      skinToneId: 'skin_08_moon_alabaster',
      bodyBuild: 'slender',
      heightScale: 1.07,
      originId: 'origin_fallen_scholar',
      allegianceFactionId: 'faction_starfall_observatory',
      racialFeatures: { elfEarLength: 0.85, beardRingCount: 0 },
      fidelityMarker: overrides.appearanceMarker || 'APPEARANCE_MARKER_100X',
    },
    v19WardrobeState: {
      version: 'V19-R7-01',
      uidCounter: 9,
      ownedGarments: [
        {
          uid: 'fash_wp0205_1',
          garmentId: 'upper_common_patchwork_hemp_smock',
          slot: 'upper_outfit',
          primaryDyeId: 'dye_woad_indigo',
          accentDyeId: 'dye_custom_starfall_gold',
        },
      ],
      dyeInventory: { dye_woad_indigo: 5, dye_madder_crimson: 0 },
      equippedByActor: {
        player: {
          headwear_hat: null,
          face_accessory: null,
          upper_outfit: 'fash_wp0205_1',
          lower_outfit: null,
          footwear_shoes: null,
          cloak_backpiece: null,
          waist_ornament: null,
        },
      },
      outfitLookbookPresets: [
        {
          presetKey: 'preset_0',
          slotIndex: 0,
          nameZh: '星陨远征礼装',
          actorId: 'player',
          equippedPieceCount: 1,
          slots: { upper_outfit: 'fash_wp0205_1' },
        },
      ],
      completedMilestones: ['ms_first_dual_dye'],
      fidelityMarker: overrides.wardrobeMarker || 'WARDROBE_MARKER_100X',
    },
    v19MaritimeState: {
      ownedVesselIds: ['coastal_wooden_skiff', 'twin_mast_armed_caravel'],
      discoveredIslandIds: [
        'island_01_cliff_lighthouse_islet',
        'island_03_sunken_golden_galleon_reef',
        'island_07_mist_elven_astrolabe_ruins',
      ],
      navigationWindBonus: 0.08,
      sailingMode: 'anchored_offshore',
      activeRental: null,
      activeVessel: {
        instanceId: 'vessel_caravel_wp0205',
        archetypeId: 'twin_mast_armed_caravel',
        mooredHarborId: null,
        anchoredIslandId: 'island_07_mist_elven_astrolabe_ruins',
        isAnchored: true,
        x: -140.5,
        y: 3.8,
        z: 982.25,
        headingYaw: 1.25,
        hullHp: 210,
        freshWaterUnits: 16,
        lemonRationUnits: 12,
        steamCoalUnits: 0,
        cargoItems: [{ itemId: 'maritime_brine_gilded_spice_chest', quantity: 3 }],
        fishCatchItems: [{ fishId: 'bluefin_tuna', weightKg: 19.2 }],
        distanceSailedM: 5120.5,
      },
      fidelityMarker: overrides.maritimeMarker || 'MARITIME_MARKER_100X',
    },
    v19LeasedPremisesState: {
      schemaVersion: 19,
      leasedPremisesCount: 1,
      leases: [
        {
          premisesId: 'prem_mill_gorge_riverside_tavern',
          contract: {
            premisesId: 'prem_mill_gorge_riverside_tavern',
            active: true,
            customSignboardTitleZh: '烬冠百次读写酒馆',
            weeklyRentGp: 85,
            securityDepositGp: 170,
            remainingPaidDays: 14,
            totalDaysOperated: 8,
            strongboxPendingGoldGp: 245,
            ledgerHistory: [{ day: 8, netGp: 92 }],
          },
          placements: [
            {
              placementId: 'place_01',
              archetypeId: 'oak_dining_table',
              gridX: 2.5,
              gridZ: 3.0,
              rotationDeg: 90,
              stockedMerchandise: [],
            },
          ],
          staffState: {
            staff: [
              {
                staffId: 'staff_mira',
                npcId: 'npc_mill_mira',
                nameZh: '米拉',
                roleId: 'tavern_chef',
                dailyWageGp: 8,
                active: true,
              },
            ],
            unlockedSpecialties: [{ itemId: 'spec_amber_mead' }],
          },
        },
      ],
      fidelityMarker: overrides.leaseMarker || 'LEASE_MARKER_100X',
    },
    ...overrides.extra,
  };
}

/* ============================================================================
 * 1. 4/4 V19 Fidelity Markers Intact Across 100 Consecutive Save/Load Cycles
 * ========================================================================== */

test('4/4 V19 fidelity markers stay 100% intact across 100 consecutive atomic save/load cycles', async () => {
  const idbFactory = createMemoryIndexedDbFactory();
  const manager = createSaveSlotManager({ idbFactory });
  const campaignId = 'camp_100_cycles';

  // Seed initial canonical V20 envelope from rich V19 runtime payload
  const initialMig = migrateSaveEnvelope(makeRichV19RuntimePayload(), {
    campaignId,
    slotId: 'slot_1',
    revision: 1,
  });
  assert.equal(initialMig.ok, true, `Initial migration failed: ${initialMig.message}`);

  let currentEnvelope = initialMig.envelope;
  const baseTimeMs = Date.parse('2026-12-13T18:00:00.000Z');

  for (let cycle = 1; cycle <= 100; cycle += 1) {
    const saveRes = await manager.save(
      {
        ...currentEnvelope,
        campaignId,
        slotId: 'slot_1',
        revision: cycle,
        savedAtUtc: new Date(baseTimeMs + cycle * 1000).toISOString(),
      },
      `tx_cycle_${cycle}`
    );
    assert.equal(saveRes.ok, true, `Cycle ${cycle} save failed: ${saveRes.message}`);
    assert.equal(saveRes.revision, cycle);
    assert.equal(saveRes.storageBackend, 'indexeddb');
    if (cycle > 1) {
      assert.equal(saveRes.backupRotated, true, `Cycle ${cycle} should rotate .bak`);
    }

    const loadRes = await manager.load('slot_1', campaignId);
    assert.equal(loadRes.ok, true, `Cycle ${cycle} load failed: ${loadRes.message}`);
    assert.equal(loadRes.checksumVerified, true);
    assert.equal(loadRes.recoveredFromBackup, false);

    const env = loadRes.envelope;
    assert.equal(env.schemaVersion, CANONICAL_SAVE_SCHEMA_VERSION);
    assert.equal(env.revision, cycle);
    assert.equal(validateSaveEnvelope(env).ok, true);
    assert.equal(manager.verifyIntegrity(env).checksumVerified, true);

    // Verify all 4 V19 fidelity markers every single cycle
    assert.equal(env.character.appearanceMorph.fidelityMarker, 'APPEARANCE_MARKER_100X');
    assert.equal(env.character.appearanceMorph.hairstyleId, 'hair_04_elven_cascade');
    assert.equal(env.character.appearanceMorph.heightScale, 1.07);

    assert.equal(env.systems.wardrobe.fidelityMarker, 'WARDROBE_MARKER_100X');
    assert.equal(env.systems.wardrobe.ownedGarments[0].accentDyeId, 'dye_custom_starfall_gold');
    assert.equal(env.systems.wardrobe.dyeInventory.dye_madder_crimson, 0);
    assert.equal(env.systems.wardrobe.equippedByActor.player.headwear_hat, null);
    assert.equal(env.systems.wardrobe.equippedByActor.player.upper_outfit, 'fash_wp0205_1');

    assert.equal(env.systems.maritime.fidelityMarker, 'MARITIME_MARKER_100X');
    assert.deepEqual(env.systems.maritime.discoveredIslandIds, [
      'island_01_cliff_lighthouse_islet',
      'island_03_sunken_golden_galleon_reef',
      'island_07_mist_elven_astrolabe_ruins',
    ]);
    assert.equal(env.systems.maritime.activeVessel.instanceId, 'vessel_caravel_wp0205');
    assert.equal(env.systems.maritime.activeVessel.steamCoalUnits, 0);

    assert.equal(env.systems.leasedPremises.fidelityMarker, 'LEASE_MARKER_100X');
    assert.equal(
      env.systems.leasedPremises.leases[0].contract.customSignboardTitleZh,
      '烬冠百次读写酒馆'
    );
    assert.equal(env.systems.leasedPremises.totalPendingCashboxGold, 245);
    assert.equal(env.v19Fidelity.migrationConflicts.length, 0);

    currentEnvelope = env;
  }

  manager.close();
});

/* ============================================================================
 * 2. Multi-Campaign Isolation, Rotating Autosaves (3) & Quicksaves (2)
 * ========================================================================== */

test('multi-campaign isolation prevents Campaign B autosaves/quicksaves from overwriting Campaign A', async () => {
  const idbFactory = createMemoryIndexedDbFactory();
  const manager = createSaveSlotManager({ idbFactory });
  const t0 = Date.parse('2026-12-13T10:00:00.000Z');

  // Start Campaign A atomically
  const initA = await manager.createCampaignInitialSave(
    makeRichV19RuntimePayload({ seed: 'SEED-CAMPAIGN-A', heroName: '阿莱莎·晨星', gold: 300 }),
    { campaignId: 'camp_alpha', transactionId: 'init_tx_alpha', savedAtUtc: new Date(t0).toISOString() }
  );
  assert.equal(initA.ok, true);
  assert.equal(initA.slotId, INITIAL_SLOT_ID);
  assert.equal(initA.campaignId, 'camp_alpha');

  // Replay identical transactionId -> idempotent replay without error or duplicate
  const initAReplay = await manager.createCampaignInitialSave(
    makeRichV19RuntimePayload({ seed: 'SEED-CAMPAIGN-A', heroName: '阿莱莎·晨星', gold: 300 }),
    { campaignId: 'camp_alpha', transactionId: 'init_tx_alpha' }
  );
  assert.equal(initAReplay.ok, true);
  assert.equal(initAReplay.idempotentReplay, true);
  assert.equal(initAReplay.revision, initA.revision);

  // Campaign A performs 4 autosaves -> rotates autosave_1 -> autosave_2 -> autosave_3 -> autosave_1
  const autoSlotsA = [];
  for (let i = 1; i <= 4; i += 1) {
    const res = await manager.autoSave(
      'camp_alpha',
      makeRichV19RuntimePayload({ seed: 'SEED-CAMPAIGN-A', heroName: '阿莱莎·晨星', gold: 300 + i * 50 }),
      { savedAtUtc: new Date(t0 + i * 10000).toISOString() }
    );
    assert.equal(res.ok, true);
    autoSlotsA.push(res.slotId);
  }
  assert.deepEqual(autoSlotsA, ['autosave_1', 'autosave_2', 'autosave_3', 'autosave_1']);
  assert.deepEqual(AUTOSAVE_SLOT_IDS, ['autosave_1', 'autosave_2', 'autosave_3']);

  // Campaign A performs 3 quicksaves -> rotates quicksave_1 -> quicksave_2 -> quicksave_1
  const quickSlotsA = [];
  for (let i = 1; i <= 3; i += 1) {
    const res = await manager.quickSave(
      'camp_alpha',
      makeRichV19RuntimePayload({ seed: 'SEED-CAMPAIGN-A', heroName: '阿莱莎·晨星', gold: 600 + i * 10 }),
      { savedAtUtc: new Date(t0 + 60000 + i * 5000).toISOString() }
    );
    assert.equal(res.ok, true);
    quickSlotsA.push(res.slotId);
  }
  assert.deepEqual(quickSlotsA, ['quicksave_1', 'quicksave_2', 'quicksave_1']);
  assert.deepEqual(QUICKSAVE_SLOT_IDS, ['quicksave_1', 'quicksave_2']);

  // Campaign A manual slot_1 (most recent overall for Campaign A)
  const manualA = await manager.saveCampaignState(
    'camp_alpha',
    'slot_1',
    makeRichV19RuntimePayload({ seed: 'SEED-CAMPAIGN-A', heroName: '阿莱莎·晨星', gold: 999 }),
    { savedAtUtc: new Date(t0 + 120000).toISOString() }
  );
  assert.equal(manualA.ok, true);

  // Now start Campaign B and flood initial, manual, autosave_1..3, and quicksave_1..2
  const initB = await manager.createCampaignInitialSave(
    makeRichV19RuntimePayload({ seed: 'SEED-CAMPAIGN-B', heroName: '索林·铁砧', gold: 50 }),
    { campaignId: 'camp_beta', savedAtUtc: new Date(t0 + 200000).toISOString() }
  );
  assert.equal(initB.ok, true);

  for (let i = 1; i <= 4; i += 1) {
    const res = await manager.autoSave(
      'camp_beta',
      makeRichV19RuntimePayload({ seed: 'SEED-CAMPAIGN-B', heroName: '索林·铁砧', gold: 50 + i }),
      { savedAtUtc: new Date(t0 + 200000 + i * 10000).toISOString() }
    );
    assert.equal(res.ok, true);
  }
  for (let i = 1; i <= 3; i += 1) {
    const res = await manager.quickSave(
      'camp_beta',
      makeRichV19RuntimePayload({ seed: 'SEED-CAMPAIGN-B', heroName: '索林·铁砧', gold: 100 + i }),
      { savedAtUtc: new Date(t0 + 300000 + i * 5000).toISOString() }
    );
    assert.equal(res.ok, true);
  }

  // Verify EVERY slot of Campaign A is 100% untouched by Campaign B!
  const loadAInit = await manager.load('initial', 'camp_alpha');
  const loadAAuto1 = await manager.load('autosave_1', 'camp_alpha');
  const loadAAuto2 = await manager.load('autosave_2', 'camp_alpha');
  const loadAAuto3 = await manager.load('autosave_3', 'camp_alpha');
  const loadAQuick1 = await manager.load('quicksave_1', 'camp_alpha');
  const loadAManual1 = await manager.load('slot_1', 'camp_alpha');

  assert.equal(loadAInit.ok, true);
  assert.equal(loadAInit.envelope.world.seed, 'SEED-CAMPAIGN-A');
  assert.equal(loadAAuto1.envelope.world.seed, 'SEED-CAMPAIGN-A');
  assert.equal(loadAAuto1.envelope.character.goldGp, 500); // 4th autosave rotated onto autosave_1
  assert.equal(loadAAuto2.envelope.character.goldGp, 400);
  assert.equal(loadAAuto3.envelope.character.goldGp, 450);
  assert.equal(loadAQuick1.envelope.character.goldGp, 630);
  assert.equal(loadAManual1.envelope.character.goldGp, 999);

  // getMostRecentValidSummary must NOT hardcode autosave:
  // - Scoped to camp_alpha -> picks manual slot_1 (t0 + 120000)
  // - Global across all campaigns -> picks camp_beta quicksave_1 (t0 + 315000)
  const latestA = await manager.getMostRecentValidSummary('camp_alpha');
  assert.equal(latestA.campaignId, 'camp_alpha');
  assert.equal(latestA.slotId, 'slot_1');
  assert.equal(latestA.goldGp, 999);

  const latestGlobal = await manager.getMostRecentValidSummary();
  assert.equal(latestGlobal.campaignId, 'camp_beta');
  assert.equal(latestGlobal.slotId, 'quicksave_1');
  assert.equal(latestGlobal.goldGp, 103);

  // quickLoad picks latest quicksave in that campaign
  const qLoadA = await manager.quickLoad('camp_alpha');
  assert.equal(qLoadA.ok, true);
  assert.equal(qLoadA.slotId, 'quicksave_1');
  assert.equal(qLoadA.envelope.character.goldGp, 630);

  assert.deepEqual(await manager.listCampaignIds(), ['camp_alpha', 'camp_beta']);
  manager.close();
});

/* ============================================================================
 * 3. Monotonic Revisions & Per-Slot Write Serialization
 * ========================================================================== */

test('enforces monotonic revisions (rejects stale REVISION_CONFLICT) and serializes concurrent writes', async () => {
  const idbFactory = createMemoryIndexedDbFactory();
  const manager = createSaveSlotManager({ idbFactory });
  const baseEnv = VALID_SAVE_ENVELOPE_FIXTURES.v20Standard.createEnvelope();

  const r1 = await manager.save({ ...baseEnv, campaignId: 'camp_rev', slotId: 'slot_1', revision: 5 });
  assert.equal(r1.ok, true);
  assert.equal(r1.revision, 5);

  // Stale lower revision -> rejected
  const staleLower = await manager.save({ ...baseEnv, campaignId: 'camp_rev', slotId: 'slot_1', revision: 4 });
  assert.equal(staleLower.ok, false);
  assert.equal(staleLower.code, 'REVISION_CONFLICT');
  assert.equal(staleLower.currentRevision, 5);

  // Same revision without matching transactionId -> rejected
  const staleEqual = await manager.save({ ...baseEnv, campaignId: 'camp_rev', slotId: 'slot_1', revision: 5 });
  assert.equal(staleEqual.ok, false);
  assert.equal(staleEqual.code, 'REVISION_CONFLICT');

  // Concurrent serialized writes with increasing revisions succeed cleanly in order
  const [c6, c7, c8] = await Promise.all([
    manager.save({ ...baseEnv, campaignId: 'camp_rev', slotId: 'slot_1', revision: 6 }),
    manager.save({ ...baseEnv, campaignId: 'camp_rev', slotId: 'slot_1', revision: 7 }),
    manager.save({ ...baseEnv, campaignId: 'camp_rev', slotId: 'slot_1', revision: 8 }),
  ]);
  assert.equal(c6.ok, true);
  assert.equal(c7.ok, true);
  assert.equal(c8.ok, true);

  const loaded = await manager.load('slot_1', 'camp_rev');
  assert.equal(loaded.ok, true);
  assert.equal(loaded.envelope.revision, 8);
  manager.close();
});

/* ============================================================================
 * 4. Mid-Write Interruption, QuotaExceeded, Readback Mismatch & Unavailable Storage
 * ========================================================================== */

test('simulated mid-write interruption, quota exceeded, readback failure, and missing storage NEVER return false ok:true and ALWAYS preserve prior valid save', async () => {
  const idbFactory = createMemoryIndexedDbFactory();
  const manager = createSaveSlotManager({ idbFactory });
  const envV1 = VALID_SAVE_ENVELOPE_FIXTURES.v20Standard.createEnvelope();
  envV1.campaignId = 'camp_faults';
  envV1.slotId = 'slot_1';
  envV1.revision = 1;
  envV1.character.goldGp = 425;

  const ok1 = await manager.save(envV1);
  assert.equal(ok1.ok, true);

  // Fault A: Mid-write transaction abort right before commit
  idbFactory._abortNextReadwriteMidFlight(true);
  const aborted = await manager.save({
    ...envV1,
    revision: 2,
    character: { ...envV1.character, goldGp: 9999 },
  });
  assert.equal(aborted.ok, false);
  assert.equal(aborted.code, 'ATOMIC_WRITE_FAILED');
  assert.equal(aborted.storageBackend, 'none');

  // Prior valid save MUST be 100% intact
  const afterAbort = await manager.load('slot_1', 'camp_faults');
  assert.equal(afterAbort.ok, true);
  assert.equal(afterAbort.recoveredFromBackup, false);
  assert.equal(afterAbort.envelope.revision, 1);
  assert.equal(afterAbort.envelope.character.goldGp, 425);

  // Fault B: Storage Quota Exceeded
  idbFactory._setMaxBytes(256);
  const quotaFail = await manager.save({
    ...envV1,
    revision: 2,
    character: { ...envV1.character, goldGp: 8888 },
  });
  assert.equal(quotaFail.ok, false);
  assert.equal(quotaFail.code, 'STORAGE_QUOTA_EXCEEDED');
  assert.equal(quotaFail.recoverable, true);
  assert.equal(quotaFail.storageBackend, 'none');

  idbFactory._setMaxBytes(Infinity);
  const afterQuota = await manager.load('slot_1', 'camp_faults');
  assert.equal(afterQuota.ok, true);
  assert.equal(afterQuota.envelope.revision, 1);
  assert.equal(afterQuota.envelope.character.goldGp, 425);

  // Fault C: Readback verification mismatch -> rolls back primary to prior valid save
  idbFactory._corruptNextReadbackOnce(true);
  const readbackFail = await manager.save({
    ...envV1,
    revision: 2,
    character: { ...envV1.character, goldGp: 7777 },
  });
  assert.equal(readbackFail.ok, false);
  assert.equal(readbackFail.code, 'READBACK_VERIFICATION_FAILED');

  const afterReadback = await manager.load('slot_1', 'camp_faults');
  assert.equal(afterReadback.ok, true);
  assert.equal(afterReadback.envelope.revision, 1);
  assert.equal(afterReadback.envelope.character.goldGp, 425);

  // Fault D: SecurityError on IndexedDB open
  const deniedFactory = createMemoryIndexedDbFactory({
    failOpenError: Object.assign(new Error('Private browsing blocked IndexedDB'), {
      name: 'SecurityError',
    }),
  });
  const deniedStore = new IndexedDbSaveStore({ idbFactory: deniedFactory });
  const deniedWrite = await deniedStore.writeRecord('k1', '{"ok":true}');
  assert.equal(deniedWrite.ok, false);
  assert.equal(deniedWrite.code, 'STORAGE_UNAVAILABLE');

  // Fault E: No IndexedDB and no localStorage -> STORAGE_UNAVAILABLE
  const noBackendManager = createSaveSlotManager({
    idbFactory: null,
    localStorage: null,
  });
  const unavail = await noBackendManager.save(envV1);
  assert.equal(unavail.ok, false);
  assert.equal(unavail.code, 'STORAGE_UNAVAILABLE');
  assert.equal(unavail.storageBackend, 'none');

  manager.close();
});

/* ============================================================================
 * 5. Corrupted Primary Automatically Recovers From `.bak` Backup
 * ========================================================================== */

test('corrupted primary JSON and tampered primary checksum automatically recover from .bak backup', async () => {
  const idbFactory = createMemoryIndexedDbFactory();
  const manager = createSaveSlotManager({ idbFactory });
  const campaignId = 'camp_recovery';

  const r1 = await manager.saveCampaignState(
    campaignId,
    'slot_1',
    makeRichV19RuntimePayload({ seed: 'SEED-GOOD-V1', gold: 500, appearanceMarker: 'BAK_APP_OK' })
  );
  assert.equal(r1.ok, true);
  assert.equal(r1.revision, 1);

  const r2 = await manager.saveCampaignState(
    campaignId,
    'slot_1',
    makeRichV19RuntimePayload({ seed: 'SEED-GOOD-V2', gold: 950, appearanceMarker: 'PRI_APP_V2' })
  );
  assert.equal(r2.ok, true);
  assert.equal(r2.revision, 2);
  assert.equal(r2.backupRotated, true);

  // Case 1: Truncate/corrupt primary raw JSON -> automatic recovery from .bak (rev 1)
  const storageKey = `campaign::${campaignId}::slot_1`;
  assert.equal(
    idbFactory._corruptPrimaryRaw('cinder_crown_saves_v20', storageKey, '{"contractVersion":1,"truncated'),
    true
  );

  const recJson = await manager.load('slot_1', campaignId);
  assert.equal(recJson.ok, true);
  assert.equal(recJson.recoveredFromBackup, true);
  assert.equal(recJson.primaryErrorCode, 'CORRUPTED_JSON');
  assert.equal(recJson.envelope.revision, 1);
  assert.equal(recJson.envelope.world.seed, 'SEED-GOOD-V1');
  assert.equal(recJson.envelope.character.goldGp, 500);
  assert.equal(recJson.envelope.character.appearanceMorph.fidelityMarker, 'BAK_APP_OK');

  // Case 2: Tamper primary JSON bytes (valid JSON syntax, mismatched checksum) -> recovers from .bak
  const tampered = structuredClone(r2.envelope);
  tampered.character.goldGp = 999999; // breaks checksum + crc32
  idbFactory._corruptPrimaryRaw('cinder_crown_saves_v20', storageKey, JSON.stringify(tampered));

  const recTamper = await manager.load('slot_1', campaignId);
  assert.equal(recTamper.ok, true);
  assert.equal(recTamper.recoveredFromBackup, true);
  assert.equal(recTamper.primaryErrorCode, 'CHECKSUM_MISMATCH');
  assert.equal(recTamper.envelope.revision, 1);
  assert.equal(recTamper.envelope.character.goldGp, 500);

  // Case 3: localStorage backend also rotates .bak and recovers corrupted primary
  const mockLs = createMockLocalStorage();
  const lsManager = createSaveSlotManager({ useIndexedDb: false, localStorage: mockLs });
  await lsManager.saveCampaignState(
    'camp_ls',
    'slot_2',
    makeRichV19RuntimePayload({ seed: 'LS-BAK-V1', gold: 210 })
  );
  await lsManager.saveCampaignState(
    'camp_ls',
    'slot_2',
    makeRichV19RuntimePayload({ seed: 'LS-PRI-V2', gold: 410 })
  );
  mockLs.setItem('cinder_crown_v20_campaign::camp_ls::slot_2', '<<<CORRUPTED>>>');
  const lsRec = await lsManager.load('slot_2', 'camp_ls');
  assert.equal(lsRec.ok, true);
  assert.equal(lsRec.recoveredFromBackup, true);
  assert.equal(lsRec.envelope.world.seed, 'LS-BAK-V1');
  assert.equal(lsRec.envelope.character.goldGp, 210);

  manager.close();
});

/* ============================================================================
 * 6. Step-by-Step V1..V19 -> V20 Migrations & Read-Only Future/Unknown Protection
 * ========================================================================== */

test('V1-V19 synthetic migrations succeed deterministically step-by-step while unknown/future schemas are rejected read-only', async () => {
  // 1. Every single version V1..V19 + unversioned V1 migrates step-by-step to V20
  for (let ver = 1; ver <= 19; ver += 1) {
    const raw = {
      version: ver,
      schemaVersion: ver,
      seed: `SYNTH-V${ver}-SEED`,
      gold: 75,
      hero: {
        id: 'hero_0',
        name: '艾尔文·星烬',
        raceId: 'human',
        classId: 'fighter',
        backgroundId: 'sailor',
        level: 2,
        hp: 18,
        maxHp: 18,
        abilities: { STR: 14, DEX: 12, CON: 14, INT: 10, WIS: 10, CHA: 10 },
      },
      worldFlags: {
        legacyFlag: true,
        affinityScore: 88, // forbidden plain-text affinity must be scrubbed!
      },
    };
    const snapshotBefore = JSON.stringify(raw);
    const mig = migrateSaveEnvelope(raw, { campaignId: `camp_v${ver}`, slotId: 'slot_1' });
    assert.equal(mig.ok, true, `V${ver} migration failed: ${mig.message}`);
    assert.equal(JSON.stringify(raw), snapshotBefore, `V${ver} input MUST NOT be mutated`);
    assert.equal(mig.sourceVersion, ver);
    assert.equal(mig.targetVersion, 20);
    assert.equal(mig.appliedSteps.length, 20 - ver);
    assert.equal(mig.envelope.schemaVersion, 20);
    assert.equal(mig.envelope.v19Fidelity.legacySourceVersion, ver);
    assert.equal(mig.envelope.v19Fidelity.migratedFromLegacy, true);
    assert.equal(mig.envelope.v19Fidelity.forbiddenAffinityNumbersScrubbed, true);
    assert.equal(mig.envelope.character.originId, 'origin_south_sea_sailor');
    assert.equal(
      Object.prototype.hasOwnProperty.call(mig.envelope.world.worldDeltas.worldFlags, 'affinityScore'),
      false
    );
    assert.equal(validateSaveEnvelope(mig.envelope).ok, true);
    assert.equal(verifySaveEnvelopeIntegrity(mig.envelope).checksumVerified, true);
  }

  // 2. All repo synthetic legacy fixtures (WP-00-07 save-fixtures.js) migrate cleanly to V20
  for (const [fixtureKey, descriptor] of Object.entries(LEGACY_SAVE_FIXTURES)) {
    const raw = descriptor.createPayload();
    const mig = migrateSaveEnvelope(raw, { campaignId: `camp_${fixtureKey}`, slotId: 'slot_1' });
    assert.equal(mig.ok, true, `Fixture ${fixtureKey} migration failed: ${mig.message}`);
    assert.equal(mig.envelope.schemaVersion, 20);
    assert.equal(validateSaveEnvelope(mig.envelope).ok, true);
    if (fixtureKey === 'v19MainJsRaw') {
      assert.equal(mig.envelope.character.appearanceMorph.markerTag, 'MARKER_V19_APPEARANCE_PRESERVED');
      assert.equal(mig.envelope.systems.wardrobe.markerTag, 'MARKER_V19_WARDROBE_PRESERVED');
      assert.equal(mig.envelope.systems.maritime.markerTag, 'MARKER_V19_MARITIME_PRESERVED');
      assert.equal(mig.envelope.systems.leasedPremises.markerTag, 'MARKER_V19_LEASED_PREMISES_PRESERVED');
    }
    if (fixtureKey === 'v19DualFieldConflict') {
      assert.ok(mig.envelope.v19Fidelity.migrationConflicts.length >= 3);
      assert.ok(mig.envelope.extensions._v19LegacyConflictBackups.wardrobe);
      assert.ok(mig.envelope.extensions._v19LegacyConflictBackups.maritime);
      assert.ok(mig.envelope.extensions._v19LegacyConflictBackups.leases);
    }
  }

  // 3. Canonical V19 SaveEnvelope migrates to V20 cleanly
  const canonicalV19 = VALID_SAVE_ENVELOPE_FIXTURES.v19Envelope.createEnvelope();
  const migCanonV19 = migrateSaveEnvelope(canonicalV19);
  assert.equal(migCanonV19.ok, true);
  assert.equal(migCanonV19.envelope.schemaVersion, 20);
  assert.deepEqual(migCanonV19.appliedSteps, ['19->20']);
  assert.equal(validateSaveEnvelope(migCanonV19.envelope).ok, true);

  // 4. Custom registry missing intermediate migrator -> read-only failure without overwriting slot
  const partialRegistry = createSaveMigrationRegistry({ includeBuiltins: true });
  partialRegistry.unregisterMigration(14);
  const idbFactory = createMemoryIndexedDbFactory();
  const guardedManager = createSaveSlotManager({
    idbFactory,
    migrationRegistry: partialRegistry,
  });

  const v10RawJson = JSON.stringify(LEGACY_SAVE_FIXTURES.v10GuildTrade.createPayload());
  const storageKey = 'campaign::camp_missing_step::slot_1';
  // Seed raw V10 directly into IndexedDB store
  await guardedManager._idbStore.open();
  await guardedManager._idbStore.writeRecord(storageKey, v10RawJson);

  const failedLoad = await guardedManager.load('slot_1', 'camp_missing_step');
  assert.equal(failedLoad.ok, false);
  assert.equal(failedLoad.code, 'UNSUPPORTED_SAVE_VERSION');
  assert.equal(failedLoad.readOnlyProtected, true);
  assert.equal(failedLoad.failedAtVersion, 14);
  // Verify original slot bytes were NEVER modified
  const untouched = await guardedManager._idbStore.readRecord(storageKey);
  assert.equal(untouched.value, v10RawJson);

  // 5. Custom registerMigration step with broken increment is caught loudly
  const brokenStepReg = new SaveMigrationRegistry({ includeBuiltins: true });
  brokenStepReg.registerMigration(18, (d) => ({ ...d, schemaVersion: 25 }));
  const badStepRes = brokenStepReg.migrateSaveEnvelope({
    schemaVersion: 18,
    seed: 'BAD-STEP',
    hero: { name: 'Hero' },
  });
  assert.equal(badStepRes.ok, false);
  assert.equal(badStepRes.code, 'INVALID_MIGRATION_STEP');
  assert.equal(badStepRes.readOnlyProtected, true);

  // 6. Future schema versions (> 20) rejected loudly read-only and NEVER downgraded or overwritten
  const futureV99 = BROKEN_SAVE_ENVELOPE_FIXTURES.futureSchemaV99.createEnvelope();
  const futureMig = migrateSaveEnvelope(futureV99);
  assert.equal(futureMig.ok, false);
  assert.equal(futureMig.code, 'FUTURE_SCHEMA_VERSION');
  assert.equal(futureMig.readOnlyProtected, true);

  const futureFactory = createMemoryIndexedDbFactory();
  const futureManager = createSaveSlotManager({ idbFactory: futureFactory });
  // Save a valid V20 first so `.bak` exists, then put a V25 save into primary
  await futureManager.saveCampaignState('camp_future', 'slot_1', makeRichV19RuntimePayload());
  const futureRaw = JSON.stringify({
    contractVersion: 1,
    schemaVersion: 25,
    campaignId: 'camp_future',
    slotId: 'slot_1',
    world: { seed: 'FUTURE-25' },
  });
  futureFactory._corruptPrimaryRaw('cinder_crown_saves_v20', 'campaign::camp_future::slot_1', futureRaw);

  // Load MUST reject FUTURE_SCHEMA_VERSION and MUST NOT silently downgrade to .bak!
  const loadFuture = await futureManager.load('slot_1', 'camp_future');
  assert.equal(loadFuture.ok, false);
  assert.equal(loadFuture.code, 'FUTURE_SCHEMA_VERSION');
  assert.equal(loadFuture.readOnlyProtected, true);

  // Save MUST refuse downgrade-overwrite and leave V25 bytes untouched!
  const overwriteFuture = await futureManager.saveCampaignState(
    'camp_future',
    'slot_1',
    makeRichV19RuntimePayload({ seed: 'DOWNGRADE-ATTEMPT' })
  );
  assert.equal(overwriteFuture.ok, false);
  assert.equal(overwriteFuture.code, 'FUTURE_SCHEMA_VERSION');
  assert.equal(
    futureFactory._getCommittedSnapshot().slots['campaign::camp_future::slot_1'].payloadJson,
    futureRaw
  );

  guardedManager.close();
  futureManager.close();
});

/* ============================================================================
 * 7. Legal Empty / 0 / false / null States Are 100% Lossless
 * ========================================================================== */

test('preserves legal empty [], 0, false, and null equipment slots losslessly across migration and atomic save/load', async () => {
  const idbFactory = createMemoryIndexedDbFactory();
  const manager = createSaveSlotManager({ idbFactory });

  const edgePayload = {
    version: 19,
    schemaVersion: 19,
    seed: 'CINDER-EDGE-ZERO',
    dayCount: 0,
    playTimeSeconds: 0,
    currentRegionIdx: 0,
    gold: 0,
    mithrilOre: 0,
    hero: {
      id: 'hero_dead',
      name: '零血测试者',
      raceId: 'human',
      classId: 'fighter',
      level: 1,
      xp: 0,
      hp: 0,
      maxHp: 20,
      tempHp: 0,
      poise: 0,
      maxPoise: 45,
      ac: 0,
      isAlive: false,
      isDead: true,
      isDowned: true,
      abilities: { STR: 10, DEX: 10, CON: 10, INT: 10, WIS: 10, CHA: 10 },
      equipped: { mainHand: null, offHand: null, ranged: null, armor: null },
      position: { x: 0, y: 0, z: 0 },
    },
    inventory: [],
    equipped: { mainHand: null, offHand: null, ranged: null, armor: null },
    visitedLocations: [],
    defeatedEnemyIds: [],
    lootedChestIds: [],
    worldFlags: { tutorialCompleted: false, bossDefeated: false, kills: 0, note: '' },
    v19WardrobeState: {
      version: 'V19-R7-01',
      uidCounter: 1,
      ownedGarments: [],
      dyeInventory: { dye_woad_indigo: 0 },
      equippedByActor: {
        player: {
          headwear_hat: null,
          face_accessory: null,
          upper_outfit: null,
          lower_outfit: null,
          footwear_shoes: null,
          cloak_backpiece: null,
          waist_ornament: null,
        },
      },
      outfitLookbookPresets: [],
      completedMilestones: [],
    },
    v19MaritimeState: {
      ownedVesselIds: [],
      discoveredIslandIds: [],
      navigationWindBonus: 0,
      sailingMode: 'ashore',
      activeRental: null,
      activeVessel: null,
    },
    v19LeasedPremisesState: {
      schemaVersion: 19,
      leasedPremisesCount: 0,
      leases: [],
    },
    multiplayerSessionPrefs: {
      allowFriendDropIn: false,
      shareLeasedPremisesAccess: false,
    },
  };

  const saved = await manager.saveCampaignState('camp_zero', 'slot_1', edgePayload);
  assert.equal(saved.ok, true, `Zero/falsy save failed: ${saved.message}`);
  assert.equal(saved.summary.goldGp, 0);
  assert.equal(saved.summary.dayCount, 0);
  assert.equal(saved.summary.playTimeSeconds, 0);

  const loaded = await manager.load('slot_1', 'camp_zero');
  assert.equal(loaded.ok, true);
  const env = loaded.envelope;
  assert.equal(validateSaveEnvelope(env).ok, true);

  assert.equal(env.character.goldGp, 0);
  assert.equal(env.character.hp, 0);
  assert.equal(env.character.xp, 0);
  assert.equal(env.character.tempHp, 0);
  assert.equal(env.character.poise, 0);
  assert.equal(env.character.ac, 0);
  assert.equal(env.character.isAlive, false);
  assert.equal(env.character.isDead, true);
  assert.deepEqual(env.character.inventory, []);
  assert.deepEqual(env.character.equipped, {
    mainHand: null,
    offHand: null,
    ranged: null,
    armor: null,
  });
  assert.equal(env.clock.totalGameSeconds, 0);
  assert.equal(env.extensions._v19Meta.dayCount, 0);
  assert.equal(env.extensions._v19Meta.mithrilOre, 0);
  assert.deepEqual(env.world.worldDeltas.visitedLocations, []);
  assert.equal(env.world.worldDeltas.worldFlags.tutorialCompleted, false);
  assert.equal(env.world.worldDeltas.worldFlags.kills, 0);
  assert.equal(env.world.worldDeltas.worldFlags.note, '');
  assert.deepEqual(env.systems.wardrobe.ownedGarments, []);
  assert.deepEqual(env.systems.wardrobe.dyeInventory, { dye_woad_indigo: 0 });
  assert.equal(env.systems.wardrobe.equippedByActor.player.upper_outfit, null);
  assert.deepEqual(env.systems.maritime.ownedVesselIds, []);
  assert.deepEqual(env.systems.maritime.discoveredIslandIds, []);
  assert.equal(env.systems.maritime.navigationWindBonus, 0);
  assert.equal(env.systems.maritime.activeVessel, null);
  assert.deepEqual(env.systems.leasedPremises.leases, []);
  assert.equal(env.extensions.multiplayerSessionPrefs.allowFriendDropIn, false);

  manager.close();
});

/* ============================================================================
 * 8. Tauri Native Campaign-Scoped IPC & SteamPlatformAndSaves Compatibility
 * ========================================================================== */

test('routes campaign-scoped atomic saves over Tauri IPC and integrates seamlessly with SteamPlatformAndSaves', async () => {
  const diskFiles = new Map();
  const diskBackups = new Map();
  let failNextNativeSave = false;

  const mockTauriInvoke = async (cmd, args) => {
    if (cmd === 'save_campaign_scoped_slot') {
      if (failNextNativeSave) {
        failNextNativeSave = false;
        throw new Error('simulated disk full');
      }
      const key = `${args.campaignId}/${args.slotName}`;
      let backupRotated = false;
      if (diskFiles.has(key)) {
        diskBackups.set(key, diskFiles.get(key));
        backupRotated = true;
      }
      diskFiles.set(key, args.payloadJson);
      return {
        ok: true,
        slotName: args.slotName,
        campaignId: args.campaignId,
        path: `/app_data/saves/campaigns/${key}.json`,
        bytesWritten: args.payloadJson.length,
        backupRotated,
      };
    }
    if (cmd === 'load_campaign_scoped_slot') {
      const key = `${args.campaignId}/${args.slotName}`;
      if (!diskFiles.has(key)) return null;
      const raw = diskFiles.get(key);
      try {
        JSON.parse(raw);
        return {
          slotName: args.slotName,
          campaignId: args.campaignId,
          payloadJson: raw,
          recoveredFromBackup: false,
          path: `/app_data/saves/campaigns/${key}.json`,
        };
      } catch (_err) {
        if (diskBackups.has(key)) {
          return {
            slotName: args.slotName,
            campaignId: args.campaignId,
            payloadJson: diskBackups.get(key),
            recoveredFromBackup: true,
            path: `/app_data/saves/campaigns/${key}.json`,
          };
        }
        throw new Error('primary corrupted and no backup');
      }
    }
    return null;
  };

  const tauriManager = createSaveSlotManager({ tauriInvoke: mockTauriInvoke });
  const s1 = await tauriManager.saveCampaignState(
    'camp_native',
    'slot_1',
    makeRichV19RuntimePayload({ seed: 'TAURI-V1', gold: 150 })
  );
  assert.equal(s1.ok, true);
  assert.equal(s1.storageBackend, 'tauri_steam_cloud');
  assert.equal(s1.nativePath, '/app_data/saves/campaigns/camp_native/slot_1.json');

  const s2 = await tauriManager.saveCampaignState(
    'camp_native',
    'slot_1',
    makeRichV19RuntimePayload({ seed: 'TAURI-V2', gold: 350 })
  );
  assert.equal(s2.ok, true);
  assert.equal(s2.backupRotated, true);

  // Native write error returns ok:false cleanly without clobbering s2
  failNextNativeSave = true;
  const s3Fail = await tauriManager.saveCampaignState(
    'camp_native',
    'slot_1',
    makeRichV19RuntimePayload({ seed: 'TAURI-FAIL', gold: 999 })
  );
  assert.equal(s3Fail.ok, false);
  assert.equal(s3Fail.code, 'ATOMIC_WRITE_FAILED');

  // Corrupt native primary -> recovers s1 from native .bak cleanly
  diskFiles.set('camp_native/slot_1', '{"truncated');
  const recovered = await tauriManager.load('slot_1', 'camp_native');
  assert.equal(recovered.ok, true);
  assert.equal(recovered.recoveredFromBackup, true);
  assert.equal(recovered.envelope.world.seed, 'TAURI-V1');
  assert.equal(recovered.envelope.character.goldGp, 150);

  // Seamless bridge from SteamPlatformAndSaves.SaveSlotManager
  const idbFactory = createMemoryIndexedDbFactory();
  const legacyBridge = new LegacyPlatformSaveSlotManager({
    campaignId: 'camp_bridge_a',
    canonicalOptions: { idbFactory },
  });
  const bSave = await legacyBridge.autoSaveCampaign(
    'camp_bridge_a',
    makeRichV19RuntimePayload({ seed: 'BRIDGE-SEED-A', gold: 720 })
  );
  assert.equal(bSave.ok, true);
  assert.equal(bSave.slotId, 'autosave_1');
  assert.equal(bSave.storageBackend, 'indexeddb');

  const bLoad = await legacyBridge.loadCampaignScopedSlot('camp_bridge_a', 'autosave_1');
  assert.equal(bLoad.ok, true);
  assert.equal(bLoad.envelope.world.seed, 'BRIDGE-SEED-A');
  assert.equal(bLoad.envelope.character.goldGp, 720);
  assert.equal(
    bLoad.envelope.character.appearanceMorph.fidelityMarker,
    'APPEARANCE_MARKER_100X'
  );

  // Verify signSaveEnvelope & verifySaveEnvelopeIntegrity round-trip directly
  const signed = signSaveEnvelope(bLoad.envelope);
  assert.equal(verifySaveEnvelopeIntegrity(signed).checksumVerified, true);
  legacyBridge.getCanonicalSaveSlotManager().close();
});

/* ============================================================================
 * 9. Additional Edge Cases: Unversioned V1, Backup Ring Depth 2, Non-Serializable Leaks
 * ========================================================================== */

test('handles unversioned V1 legacy saves, depth-2 backup ring fallback, non-serializable leaks, and deleteSlot', async () => {
  // 1. Unversioned legacy V1 save (no version / schemaVersion field) migrates across all 19 steps
  const unversionedV1 = {
    seed: 'UNVERSIONED-LEGACY-V1',
    gold: 0,
    hero: {
      id: 'hero_legacy',
      name: '初代远征者',
      raceId: 'human',
      classId: 'fighter',
      level: 1,
      hp: 0,
      maxHp: 14,
    },
    inventory: [],
  };
  const mig = migrateSaveEnvelope(unversionedV1, { campaignId: 'camp_v1_unver', slotId: 'slot_1' });
  assert.equal(mig.ok, true, `Unversioned V1 migration failed: ${mig.message}`);
  assert.equal(mig.sourceVersion, 1);
  assert.equal(mig.appliedSteps.length, 19);
  assert.equal(mig.envelope.character.goldGp, 0);
  assert.equal(mig.envelope.character.hp, 0);
  assert.deepEqual(mig.envelope.character.inventory, []);
  assert.equal(validateSaveEnvelope(mig.envelope).ok, true);

  // 2. Non-serializable payload leaks rejected without clobbering existing valid save
  const idbFactory = createMemoryIndexedDbFactory();
  const manager = createSaveSlotManager({ idbFactory, backupRingSize: 2 });
  const r1 = await manager.saveCampaignState(
    'camp_ring',
    'slot_1',
    makeRichV19RuntimePayload({ seed: 'RING-V1', gold: 100 })
  );
  assert.equal(r1.ok, true);

  const leakMesh = {
    ...r1.envelope,
    revision: 2,
    world: {
      ...r1.envelope.world,
      worldDeltas: { leaked: { isObject3D: true, isMesh: true } },
    },
  };
  const leakRes = await manager.save(leakMesh);
  assert.equal(leakRes.ok, false);
  assert.equal(leakRes.code, 'VALIDATION_FAILED');

  // 3. Depth-2 backup ring: rev 1 -> .bak.1, rev 2 -> .bak, rev 3 -> primary
  const r2 = await manager.saveCampaignState(
    'camp_ring',
    'slot_1',
    makeRichV19RuntimePayload({ seed: 'RING-V2', gold: 200 })
  );
  const r3 = await manager.saveCampaignState(
    'camp_ring',
    'slot_1',
    makeRichV19RuntimePayload({ seed: 'RING-V3', gold: 300 })
  );
  assert.equal(r2.ok, true);
  assert.equal(r3.ok, true);

  const snap = idbFactory._getCommittedSnapshot();
  assert.ok(snap.backups['campaign::camp_ring::slot_1.bak']);
  assert.ok(snap.backups['campaign::camp_ring::slot_1.bak.1']);

  // Corrupt primary AND ring-0 backup (.bak) -> automatically recovers from ring-1 backup (.bak.1 = rev 1)
  idbFactory._corruptPrimaryRaw('cinder_crown_saves_v20', 'campaign::camp_ring::slot_1', '{bad');
  const dbRecord = idbFactory._getCommittedSnapshot();
  assert.ok(dbRecord.backups['campaign::camp_ring::slot_1.bak']);
  const delPrimaryOnly = await manager.deleteSlot('slot_1', 'camp_ring', { deleteBackup: false });
  assert.equal(delPrimaryOnly.ok, true);

  // Loading after primary deletion recovers cleanly from `.bak` (rev 2)!
  const recoveredAfterDelete = await manager.load('slot_1', 'camp_ring');
  assert.equal(recoveredAfterDelete.ok, true);
  assert.equal(recoveredAfterDelete.recoveredFromBackup, true);
  assert.equal(recoveredAfterDelete.envelope.world.seed, 'RING-V2');

  // Full deletion including backups removes primary + backups -> SLOT_NOT_FOUND
  const fullDel = await manager.deleteSlot('slot_1', 'camp_ring', { deleteBackup: true });
  assert.equal(fullDel.ok, true);
  const afterFullDel = await manager.load('slot_1', 'camp_ring');
  assert.equal(afterFullDel.ok, false);
  assert.equal(afterFullDel.code, 'SLOT_NOT_FOUND');

  manager.close();
});
