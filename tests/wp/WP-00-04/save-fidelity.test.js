/**
 * @file tests/wp/WP-00-04/save-fidelity.test.js
 * WP-00-04 (P0 Save Fidelity & Anti-Data-Loss Hotfix) comprehensive regression suite.
 * Run with: node --test tests/wp/WP-00-04/save-fidelity.test.js
 */

import test from 'node:test';
import assert from 'node:assert/strict';

import {
  SAVE_SCHEMA_VERSION,
  CANONICAL_FOUR_VESSEL_CLASSES_V19,
  CANONICAL_EIGHT_OFFSHORE_ISLANDS_V19,
  SaveSlotManager,
  verifySaveChecksum,
  adaptLegacyCapturePayload,
  extractRuntimeRestoreBundle,
  toCanonicalSaveEnvelope,
} from '../../../src/platform/SteamPlatformAndSaves.js';
import {
  LEGACY_PLATFORM_TO_RUNTIME_ISLAND_ID,
  RUNTIME_TO_LEGACY_PLATFORM_ISLAND_ID,
  LEGACY_PLATFORM_TO_RUNTIME_VESSEL_ID,
  RUNTIME_TO_LEGACY_PLATFORM_VESSEL_ID,
  mapIslandIdToRuntime,
  mapIslandIdToLegacyPlatform,
  mapVesselIdToRuntime,
  mapVesselIdToLegacyPlatform,
} from '../../../src/save/LegacySaveAdapter.js';
import { validateSaveEnvelope } from '../../../src/contracts/validators.js';
import { WardrobeFashionAndDyeSystem3D } from '../../../src/systems/WardrobeFashionAndDyeSystem3D.js';
import {
  MaritimeSeafaringDirector3D,
  OFFSHORE_ISLANDS_AND_REEFS,
  SEAFARING_VESSEL_ARCHETYPE_INSTANCES,
} from '../../../src/systems/MaritimeSeafaringAndShips3D.js';
import {
  LeasablePremisesAndShopkeepingManager3D,
  LEASABLE_PREMISES_LIST,
} from '../../../src/systems/LeasablePremisesAndShopkeeping3D.js';

/* ============================================================================
 * Mock Storage & Environment Helpers
 * ========================================================================== */

function createMockLocalStorage(options = {}) {
  const store = new Map();
  let failSetError = options.failSetError || null;
  let failGetError = options.failGetError || null;
  let corruptNextWriteOnce = Boolean(options.corruptNextWriteOnce);

  const api = {
    get length() {
      return store.size;
    },
    key(index) {
      return Array.from(store.keys())[index] ?? null;
    },
    getItem(key) {
      if (failGetError) throw failGetError;
      if (!store.has(key)) return null;
      return store.get(key);
    },
    setItem(key, value) {
      if (failSetError) throw failSetError;
      const str = String(value);
      if (corruptNextWriteOnce) {
        corruptNextWriteOnce = false;
        store.set(String(key), str.slice(0, Math.max(0, str.length - 10)));
        return;
      }
      store.set(String(key), str);
    },
    removeItem(key) {
      store.delete(String(key));
    },
    clear() {
      store.clear();
    },
    _store: store,
    _setFailSetError(err) {
      failSetError = err;
    },
    _setFailGetError(err) {
      failGetError = err;
    },
    _setCorruptNextWriteOnce(flag) {
      corruptNextWriteOnce = Boolean(flag);
    },
  };
  return api;
}

function withGlobalMocks(mocks, fn) {
  const originals = new Map();
  for (const [key, value] of Object.entries(mocks)) {
    const hadOwn = Object.prototype.hasOwnProperty.call(globalThis, key);
    originals.set(key, { hadOwn, descriptor: Object.getOwnPropertyDescriptor(globalThis, key) });
    if (value === undefined) {
      delete globalThis[key];
    } else {
      Object.defineProperty(globalThis, key, {
        value,
        configurable: true,
        writable: true,
      });
    }
  }

  const restore = () => {
    for (const [key, orig] of originals.entries()) {
      if (orig.hadOwn && orig.descriptor) {
        Object.defineProperty(globalThis, key, orig.descriptor);
      } else {
        delete globalThis[key];
      }
    }
  };

  try {
    const res = fn();
    if (res && typeof res.then === 'function') {
      return res.finally(restore);
    }
    restore();
    return res;
  } catch (err) {
    restore();
    throw err;
  }
}

function makeBaseHero(overrides = {}) {
  return {
    id: 'hero_0',
    name: '艾尔文·星烬',
    raceId: 'elf',
    subraceId: 'high_elf',
    classId: 'wizard',
    subclassId: 'evocation',
    backgroundId: 'monastery_scribe',
    level: 4,
    xp: 2700,
    hp: 26,
    maxHp: 28,
    tempHp: 0,
    ac: 14,
    poise: 45,
    maxPoise: 45,
    abilities: { STR: 10, DEX: 14, CON: 14, INT: 17, WIS: 12, CHA: 10 },
    feats: ['war_caster'],
    knownActions: ['fire_bolt', 'shield'],
    equipped: { mainHand: 'wpn_oak_staff', offHand: null, armor: 'arm_mage_robe' },
    position: { x: 12.5, y: 4.0, z: -8.25 },
    ...overrides,
  };
}

/* ============================================================================
 * 1. 4/4 V19 Fidelity Markers Round-Trip (Legacy main.js Field Names)
 * ========================================================================== */

test('4/4 V19 fidelity markers round-trip losslessly via legacy main.js field names and stay idempotent on 2nd round-trip', async () => {
  const mockStorage = createMockLocalStorage();
  await withGlobalMocks({ localStorage: mockStorage, window: undefined }, async () => {
    const manager = new SaveSlotManager();
    const payload = {
      version: SAVE_SCHEMA_VERSION,
      schemaVersion: SAVE_SCHEMA_VERSION,
      seed: 'CINDER-7042-GORGE',
      worldSeed: 'CINDER-7042-GORGE',
      dayCount: 12,
      gold: 640,
      mithrilOre: 5,
      hero: makeBaseHero(),
      party: [makeBaseHero()],
      inventory: [{ id: 'item_healing_potion', qty: 3 }],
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
        factionId: 'faction_starfall_observatory',
        racialFeatures: {
          elfEarAngle: 0.85,
          beastEarTuft: 0,
          tailFluffiness: 0,
          dwarfBeardRings: 0,
          hornCrownStyle: 0,
        },
        fidelityMarker: 'APPEARANCE_MARKER_V19_901',
      },
      v19WardrobeState: {
        version: 'V19-R7-01',
        uidCounter: 9,
        ownedGarments: [
          {
            uid: 'fash_7_coat_starfall',
            garmentId: 'upper_common_patchwork_hemp_smock',
            slot: 'upper_outfit',
            primaryDyeId: 'dye_woad_indigo',
            accentDyeId: 'dye_custom_marker_gold',
            acquiredVia: 'tailor_bench_craft',
            acquiredTimestamp: 1765645000000,
          },
        ],
        dyeInventory: {
          dye_woad_indigo: 7,
          dye_madder_crimson: 0,
        },
        equippedByActor: {
          player: {
            headwear_hat: null,
            face_accessory: null,
            upper_outfit: 'fash_7_coat_starfall',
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
            nameZh: '星陨礼服套装',
            actorId: 'player',
            equippedPieceCount: 1,
            slots: { upper_outfit: 'fash_7_coat_starfall' },
          },
        ],
        completedMilestones: ['ms_first_dual_dye'],
        fidelityMarker: 'WARDROBE_MARKER_V19_902',
      },
      v19MaritimeState: {
        ownedVesselIds: ['coastal_wooden_skiff', 'twin_mast_armed_caravel'],
        discoveredIslandIds: [
          'island_01_cliff_lighthouse_islet',
          'island_03_sunken_golden_galleon_reef',
        ],
        navigationWindBonus: 0.08,
        sailingMode: 'anchored_offshore',
        activeRental: null,
        activeVessel: {
          instanceId: 'vessel_caravel_alpha',
          archetypeId: 'twin_mast_armed_caravel',
          mooredHarborId: null,
          anchoredIslandId: 'island_03_sunken_golden_galleon_reef',
          isAnchored: true,
          x: 180.25,
          y: 3.8,
          z: 1252.5,
          headingYaw: 1.42,
          hullHp: 195,
          freshWaterUnits: 14,
          lemonRationUnits: 11,
          steamCoalUnits: 0,
          cargoItems: [{ itemId: 'maritime_brine_gilded_spice_chest', quantity: 2 }],
          fishCatchItems: [{ fishId: 'bluefin_tuna', weightKg: 18.5 }],
          distanceSailedM: 4320.75,
        },
        fidelityMarker: 'MARITIME_MARKER_V19_903',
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
              customSignboardTitleZh: '星烬河畔炉火酒馆',
              structuralState: 'weatherproof_tiled_shopfront',
              archetypeMode: 'bustling_tavern_restaurant',
              ownerPeerId: 'local_host',
              coopAuthorizedPeers: ['local_host'],
              weeklyRentGp: 85,
              securityDepositGp: 170,
              remainingPaidDays: 14,
              totalDaysOperated: 6,
              strongboxPendingGoldGp: 134,
              cumulativeGrossRevenueGp: 512,
              cumulativeWagesPaidGp: 48,
              cumulativeRentPaidGp: 170,
              ledgerHistory: [{ day: 6, netGp: 74 }],
            },
            placements: [
              {
                placementId: 'place_hearth_01',
                archetypeId: 'oak_dining_table',
                gridX: 2.5,
                gridZ: 3.0,
                rotationDeg: 90,
                stockedMerchandise: [
                  {
                    itemId: 'dish_01_scorpion_walking_mushroom_hotpot',
                    nameZh: '巨蝎步菇锅',
                    merchCategory: 'culinary',
                    baseValueGp: 18,
                    unitPriceGp: 24,
                    quantity: 4,
                  },
                ],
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
        fidelityMarker: 'LEASE_MARKER_V19_904',
      },
    };

    const saveRes = await manager.saveSlot('slot_1', payload);
    assert.equal(saveRes.ok, true);
    assert.equal(saveRes.storageBackend, 'localStorage');

    const loaded = await manager.loadSlot('slot_1');
    assert.ok(loaded, 'loadSlot must return loaded snapshot');
    assert.equal(verifySaveChecksum(loaded).checksumVerified, true);

    // Marker 1: Appearance (both runtime and platform fields)
    assert.equal(loaded.v19AppearanceSpec.fidelityMarker, 'APPEARANCE_MARKER_V19_901');
    assert.equal(loaded.characterFaceMorphAndOrigin.fidelityMarker, 'APPEARANCE_MARKER_V19_901');
    assert.equal(loaded.v19AppearanceSpec.hairstyleId, 'hair_04_elven_cascade');
    assert.equal(loaded.characterFaceMorphAndOrigin.faceShapeId, 'face_07_noble_oval');
    assert.equal(loaded.characterFaceMorphAndOrigin.heightScale, 1.07);
    assert.equal(loaded.characterFaceMorphAndOrigin.racialFeatures.elfEarLength, 0.85);
    assert.equal(loaded.hero.v19AppearanceSpec.fidelityMarker, 'APPEARANCE_MARKER_V19_901');

    // Marker 2: Wardrobe (both runtime and platform fields, including custom dye + lookbook)
    assert.equal(loaded.v19WardrobeState.fidelityMarker, 'WARDROBE_MARKER_V19_902');
    assert.equal(loaded.wardrobeFashionAndDyes.fidelityMarker, 'WARDROBE_MARKER_V19_902');
    assert.equal(loaded.v19WardrobeState.ownedGarments.length, 1);
    assert.equal(loaded.v19WardrobeState.ownedGarments[0].accentDyeId, 'dye_custom_marker_gold');
    assert.equal(loaded.v19WardrobeState.dyeInventory.dye_madder_crimson, 0);
    assert.equal(loaded.v19WardrobeState.equippedByActor.player.upper_outfit, 'fash_7_coat_starfall');
    assert.equal(loaded.v19WardrobeState.equippedByActor.player.headwear_hat, null);
    assert.equal(loaded.v19WardrobeState.outfitLookbookPresets.length, 1);
    assert.equal(loaded.wardrobeFashionAndDyes.equippedSlots7.upper_outfit, 'fash_7_coat_starfall');

    // Marker 3: Maritime (both runtime and platform fields, including activeVessel details)
    assert.equal(loaded.v19MaritimeState.fidelityMarker, 'MARITIME_MARKER_V19_903');
    assert.equal(loaded.maritimeSeafaringState.fidelityMarker, 'MARITIME_MARKER_V19_903');
    assert.deepEqual(loaded.v19MaritimeState.ownedVesselIds, [
      'coastal_wooden_skiff',
      'twin_mast_armed_caravel',
    ]);
    assert.deepEqual(loaded.v19MaritimeState.discoveredIslandIds, [
      'island_01_cliff_lighthouse_islet',
      'island_03_sunken_golden_galleon_reef',
    ]);
    assert.equal(loaded.v19MaritimeState.sailingMode, 'anchored_offshore');
    assert.equal(loaded.maritimeSeafaringState.navigationStatus, 'anchored_off_island');
    assert.equal(loaded.v19MaritimeState.activeVessel.instanceId, 'vessel_caravel_alpha');
    assert.equal(loaded.v19MaritimeState.activeVessel.hullHp, 195);
    assert.equal(loaded.v19MaritimeState.activeVessel.steamCoalUnits, 0);
    assert.equal(loaded.v19MaritimeState.activeVessel.cargoItems.length, 1);
    assert.equal(loaded.v19MaritimeState.activeVessel.fishCatchItems.length, 1);
    assert.equal(loaded.maritimeSeafaringState.ownedOrCharteredVessels.length, 2);

    // Marker 4: Leased Premises (both runtime leases and platform leasedPremises)
    assert.equal(loaded.v19LeasedPremisesState.fidelityMarker, 'LEASE_MARKER_V19_904');
    assert.equal(loaded.leasedPremisesAndStaff.fidelityMarker, 'LEASE_MARKER_V19_904');
    assert.equal(loaded.v19LeasedPremisesState.leases.length, 1);
    assert.equal(
      loaded.v19LeasedPremisesState.leases[0].contract.customSignboardTitleZh,
      '星烬河畔炉火酒馆'
    );
    assert.equal(loaded.v19LeasedPremisesState.leases[0].placements.length, 1);
    assert.equal(loaded.v19LeasedPremisesState.leases[0].staffState.staff.length, 1);
    assert.equal(loaded.leasedPremisesAndStaff.leasedPremises.length, 1);
    assert.equal(loaded.leasedPremisesAndStaff.totalPendingCashboxGold, 134);
    assert.equal(loaded.v19Fidelity.migrationConflicts.length, 0);

    // Second round-trip: must remain 4/4 intact with zero false conflicts
    const saveRes2 = await manager.saveSlot('slot_1', loaded);
    assert.equal(saveRes2.ok, true);
    const loaded2 = await manager.loadSlot('slot_1');
    assert.equal(loaded2.v19AppearanceSpec.fidelityMarker, 'APPEARANCE_MARKER_V19_901');
    assert.equal(loaded2.v19WardrobeState.fidelityMarker, 'WARDROBE_MARKER_V19_902');
    assert.equal(loaded2.v19MaritimeState.fidelityMarker, 'MARITIME_MARKER_V19_903');
    assert.equal(loaded2.v19LeasedPremisesState.fidelityMarker, 'LEASE_MARKER_V19_904');
    assert.equal(loaded2.v19Fidelity.migrationConflicts.length, 0);
  });
});

/* ============================================================================
 * 2. 4/4 V19 Fidelity Markers Round-Trip (Canonical Platform Field Names Only)
 * ========================================================================== */

test('4/4 V19 fidelity markers round-trip losslessly from canonical platform field names and map islands/vessels semantically', async () => {
  const mockStorage = createMockLocalStorage();
  await withGlobalMocks({ localStorage: mockStorage, window: undefined }, async () => {
    const manager = new SaveSlotManager();
    const platformOnlyPayload = {
      version: 19,
      schemaVersion: 19,
      seed: 'CINDER-PLATFORM-77',
      hero: makeBaseHero(),
      characterFaceMorphAndOrigin: {
        raceId: 'dwarf',
        faceShapeId: 'face_03_resolute_square',
        hairstyleId: 'hair_08_dwarven_warbraid',
        hairColorId: 'hair_col_06_copper',
        eyeStyleId: 'eye_02_amber_gold',
        facialMarkId: 'mark_09_dwarven_twin_braid',
        skinToneId: 'skin_06_dwarven_granite',
        bodyBuild: 'sturdy',
        heightScale: 0.91,
        originId: 'origin_smith_apprentice',
        allegianceFactionId: 'faction_copperanvil_clans',
        racialFeatures: { beardRingCount: 3, elfEarLength: 0 },
        platformMarker: 'CANON_APPEARANCE_1',
      },
      wardrobeFashionAndDyes: {
        uidCounter: 4,
        ownedGarments: [
          {
            uid: 'fash_plat_1',
            garmentId: 'upper_common_tavern_bartender_vest',
            slot: 'upper_outfit',
            primaryDyeId: 'dye_madder_crimson',
            accentDyeId: 'dye_marigold_warm_yellow',
          },
        ],
        equippedSlots7: {
          headwear_hat: null,
          face_accessory: null,
          upper_outfit: 'fash_plat_1',
          lower_outfit: null,
          footwear_shoes: null,
          cloak_backpiece: null,
          waist_ornament: null,
        },
        dyePasteInventory: { dye_madder_crimson: 3 },
        platformMarker: 'CANON_WARDROBE_2',
      },
      maritimeSeafaringState: {
        ownedOrCharteredVessels: [
          {
            vesselUid: 'ship_dwarf_01',
            vesselClassId: 'dwarven_steam_paddle_ship',
            vesselNameZh: '铜砧蒸汽号',
            ownershipKind: 'owned',
            mooredHarborId: null,
            oceanCoords: {
              worldX: -1360,
              worldZ: 960,
              longitudeDeg: 112.4,
              latitudeDeg: 21.6,
              headingRad: 0.75,
            },
            holdCargoCrates: [
              { crateId: 'crate_iron_1', commodityId: 'iron_ore', quantity: 9, weightKg: 45 },
            ],
          },
        ],
        activeVesselUid: 'ship_dwarf_01',
        navigationStatus: 'at_open_sea',
        currentHarborId: null,
        discoveredOffshoreIslandIds: [
          'island_04_sunken_galleon_shoal',
          'island_03_basalt_guano_crag',
          'island_08_cinder_volcanic_caldera_isle',
        ],
        platformMarker: 'CANON_MARITIME_3',
      },
      leasedPremisesAndStaff: {
        leasedPremises: [
          {
            leaseId: 'lease_copper_forge_01',
            premisesId: 'prem_copperanvil_smithy',
            premisesArchetypeId: 'artisan_smithy_alchemy_workshop',
            premisesNameZh: '铜砧炉火铁匠铺',
            settlementId: 'copperanvil_hold',
            signedDay: 4,
            leaseExpiryDay: 34,
            weeklyRentGold: 95,
            autoRenew: true,
            placedFurnitureGrid: [
              {
                instanceId: 'furn_anvil_1',
                furnitureId: 'dwarven_runic_anvil',
                gridX: 1.5,
                gridZ: 2.0,
                elevationY: 0,
                yawRad: 0,
              },
            ],
            displayShelfStock: [
              { slotId: 'shelf_1', itemId: 'wpn_warhammer', quantity: 2, askingPriceGold: 45 },
            ],
            staffContracts: [
              {
                npcId: 'npc_bryn_apprentice',
                npcNameZh: '布林学徒',
                roleId: 'smithy_helper',
                contractKind: 'hired_wage',
                dailyWageGold: 10,
                assignedStationId: 'anvil',
                active: true,
              },
            ],
            ironCashboxPendingGold: 220,
          },
        ],
        platformMarker: 'CANON_LEASE_4',
      },
    };

    const res = await manager.saveSlot('slot_2', platformOnlyPayload);
    assert.equal(res.ok, true);

    const loaded = await manager.loadSlot('slot_2');
    assert.ok(loaded);

    // Canonical markers preserved AND bridged to runtime v19* shapes
    assert.equal(loaded.characterFaceMorphAndOrigin.platformMarker, 'CANON_APPEARANCE_1');
    assert.equal(loaded.v19AppearanceSpec.platformMarker, 'CANON_APPEARANCE_1');
    assert.equal(loaded.v19AppearanceSpec.bodyBuild, 'sturdy');
    assert.equal(loaded.v19AppearanceSpec.racialFeatures.dwarfBeardRings, 3);

    assert.equal(loaded.wardrobeFashionAndDyes.platformMarker, 'CANON_WARDROBE_2');
    assert.equal(loaded.v19WardrobeState.platformMarker, 'CANON_WARDROBE_2');
    assert.equal(loaded.v19WardrobeState.equippedByActor.player.upper_outfit, 'fash_plat_1');
    assert.equal(loaded.v19WardrobeState.dyeInventory.dye_madder_crimson, 3);

    assert.equal(loaded.maritimeSeafaringState.platformMarker, 'CANON_MARITIME_3');
    assert.equal(loaded.v19MaritimeState.platformMarker, 'CANON_MARITIME_3');
    // Semantic island mapping (NOT array index!)
    assert.deepEqual(loaded.v19MaritimeState.discoveredIslandIds, [
      'island_03_sunken_golden_galleon_reef',
      'island_06_chalk_cliff_seabird_roost',
      'island_05_volcanic_hotspring_blacksand',
    ]);
    // Semantic vessel mapping (no silent overwrite to twin_mast_caravel!)
    assert.equal(loaded.maritimeSeafaringState.ownedOrCharteredVessels[0].vesselClassId, 'dwarven_steam_paddle_ship');
    assert.equal(loaded.v19MaritimeState.activeVessel.archetypeId, 'dwarven_steam_paddle_barge');
    assert.equal(loaded.v19MaritimeState.sailingMode, 'sailing');

    assert.equal(loaded.leasedPremisesAndStaff.platformMarker, 'CANON_LEASE_4');
    assert.equal(loaded.v19LeasedPremisesState.platformMarker, 'CANON_LEASE_4');
    assert.equal(loaded.v19LeasedPremisesState.leases.length, 1);
    assert.equal(loaded.v19LeasedPremisesState.leases[0].contract.customSignboardTitleZh, '铜砧炉火铁匠铺');
    assert.equal(loaded.v19LeasedPremisesState.leases[0].contract.strongboxPendingGoldGp, 220);

    // 2nd round-trip stays idempotent (preserves vesselNameZh, leaseId, settlementId, signedDay, autoRenew)
    const res2 = await manager.saveSlot('slot_2', loaded);
    assert.equal(res2.ok, true);
    const loaded2 = await manager.loadSlot('slot_2');
    assert.equal(loaded2.maritimeSeafaringState.ownedOrCharteredVessels[0].vesselNameZh, '铜砧蒸汽号');
    assert.equal(loaded2.leasedPremisesAndStaff.leasedPremises[0].leaseId, 'lease_copper_forge_01');
    assert.equal(loaded2.leasedPremisesAndStaff.leasedPremises[0].settlementId, 'copperanvil_hold');
    assert.equal(loaded2.leasedPremisesAndStaff.leasedPremises[0].signedDay, 4);
    assert.equal(loaded2.leasedPremisesAndStaff.leasedPremises[0].autoRenew, true);
    assert.equal(loaded2.v19Fidelity.migrationConflicts.length, 0);
  });
});

/* ============================================================================
 * 3. Explicit 8-Island & 4-Vessel Semantic Bijection Verification
 * ========================================================================== */

test('explicit 8-island and 4-vessel ID tables form complete bijections with real system catalogs', () => {
  const runtimeIslandIds = new Set(OFFSHORE_ISLANDS_AND_REEFS.map((i) => i.id));
  const runtimeVesselIds = new Set(Object.keys(SEAFARING_VESSEL_ARCHETYPE_INSTANCES));

  assert.equal(Object.keys(LEGACY_PLATFORM_TO_RUNTIME_ISLAND_ID).length, 8);
  assert.equal(Object.keys(RUNTIME_TO_LEGACY_PLATFORM_ISLAND_ID).length, 8);
  for (const legacyId of CANONICAL_EIGHT_OFFSHORE_ISLANDS_V19) {
    const mappedRuntime = mapIslandIdToRuntime(legacyId);
    assert.ok(runtimeIslandIds.has(mappedRuntime), `${legacyId} -> ${mappedRuntime} must exist in runtime catalog`);
    assert.equal(mapIslandIdToLegacyPlatform(mappedRuntime), legacyId);
  }
  assert.equal(mapIslandIdToRuntime('custom_island_marker'), 'custom_island_marker');

  assert.equal(Object.keys(LEGACY_PLATFORM_TO_RUNTIME_VESSEL_ID).length, 4);
  assert.equal(Object.keys(RUNTIME_TO_LEGACY_PLATFORM_VESSEL_ID).length, 4);
  for (const legacyVessel of CANONICAL_FOUR_VESSEL_CLASSES_V19) {
    const mappedRuntime = mapVesselIdToRuntime(legacyVessel);
    assert.ok(runtimeVesselIds.has(mappedRuntime), `${legacyVessel} -> ${mappedRuntime} must exist in runtime catalog`);
    assert.equal(mapVesselIdToLegacyPlatform(mappedRuntime), legacyVessel);
  }
  assert.equal(mapVesselIdToRuntime('custom_vessel_marker'), 'custom_vessel_marker');
});

/* ============================================================================
 * 4. End-to-End Round-Trip Against Real V19 Runtime Classes
 * ========================================================================== */

test('real V19 runtime systems (Wardrobe, Maritime, LeasedPremises) round-trip cleanly through SaveSlotManager', async () => {
  const mockStorage = createMockLocalStorage();
  await withGlobalMocks({ localStorage: mockStorage, window: undefined }, async () => {
    // 1) Real WardrobeFashionAndDyeSystem3D
    const wardrobeA = new WardrobeFashionAndDyeSystem3D();
    const minted = wardrobeA._mintGarmentInstance('upper_common_patchwork_hemp_smock');
    minted.primaryDyeId = 'dye_woad_indigo';
    minted.accentDyeId = 'dye_madder_crimson';
    wardrobeA.equipGarment('player', minted.uid);
    wardrobeA.saveOutfitLookbookPreset(0, '峡谷旅行装', 'player');

    // 2) Real MaritimeSeafaringDirector3D (headless metadata mode)
    const maritimeA = new MaritimeSeafaringDirector3D({ headlessMetadataOnly: true });
    maritimeA.ownedVesselIds.add('twin_mast_armed_caravel');
    maritimeA.discoveredIslandIds.add('island_07_mist_elven_astrolabe_ruins');
    maritimeA.navigationWindBonus = 0.08;
    maritimeA.sailingMode = 'sailing';

    // 3) Real LeasablePremisesAndShopkeepingManager3D
    const leasesA = new LeasablePremisesAndShopkeepingManager3D({ headlessMetadataOnly: true });
    const firstPremises = LEASABLE_PREMISES_LIST[0];
    const leaseRes = leasesA.signLeaseAtPremises(
      firstPremises.id,
      {
        gold: 5000,
        peerId: 'local_host',
        position: { ...firstPremises.worldPos },
        floorNumber: firstPremises.worldPos.floorNumber,
      },
      { weeksPrepaid: 2, customSignboardTitleZh: '烬冠测试小店' }
    );
    assert.equal(leaseRes.ok, true);

    const mockGameApp = {
      seed: 'CINDER-REAL-SYSTEMS',
      dayCount: 5,
      gold: 1200,
      mithrilOre: 2,
      party: [
        makeBaseHero({
          v19AppearanceSpec: {
            raceId: 'elf',
            faceShapeId: 'face_02_delicate',
            hairstyleId: 'hair_05_hairpin_topknot',
            hairColorId: 'hair_col_11_lapis',
            eyeStyleId: 'eye_04_sea_sapphire',
            facialMarkId: 'mark_01_clean',
            skinToneId: 'skin_02_ivory_peach',
            bodyBuild: 'balanced',
            heightScale: 1.03,
            originId: 'origin_south_sea_sailor',
          },
        }),
      ],
      inventory: [],
      equipped: { mainHand: null, offHand: null },
      wardrobeSystem: wardrobeA,
      maritimeDirector: maritimeA,
      leasedPremisesManager: leasesA,
    };

    const manager = new SaveSlotManager();
    const captured = manager.captureSnapshotFromGame(mockGameApp, 'slot_1');
    const saveRes = await manager.saveSlot('slot_1', captured);
    assert.equal(saveRes.ok, true);

    const loaded = await manager.loadSlot('slot_1');
    assert.ok(loaded);

    // Restore into brand-new runtime instances
    const wardrobeB = new WardrobeFashionAndDyeSystem3D();
    assert.equal(wardrobeB.deserializeWardrobeState(loaded.v19WardrobeState), true);
    assert.equal(wardrobeB.ownedGarments.has(minted.uid), true);
    assert.equal(wardrobeB.ownedGarments.get(minted.uid).primaryDyeId, 'dye_woad_indigo');
    assert.equal(wardrobeB.equippedByActor.get('player').upper_outfit, minted.uid);
    assert.equal(wardrobeB.outfitLookbookPresets.size, 1);

    const maritimeB = new MaritimeSeafaringDirector3D({ headlessMetadataOnly: true });
    assert.equal(maritimeB.deserializeState(loaded.v19MaritimeState), true);
    assert.equal(maritimeB.ownedVesselIds.has('twin_mast_armed_caravel'), true);
    assert.equal(maritimeB.discoveredIslandIds.has('island_07_mist_elven_astrolabe_ruins'), true);
    assert.equal(maritimeB.navigationWindBonus, 0.08);
    assert.equal(maritimeB.sailingMode, 'sailing');

    const leasesB = new LeasablePremisesAndShopkeepingManager3D({ headlessMetadataOnly: true });
    const restoreLeaseRes = leasesB.restoreLeasedPremisesState(loaded.v19LeasedPremisesState);
    assert.equal(restoreLeaseRes.ok, true);
    assert.equal(restoreLeaseRes.restoredLeasesCount, 1);
    assert.equal(
      leasesB.leaseContracts.get(firstPremises.id).customSignboardTitleZh,
      '烬冠测试小店'
    );

    leasesA.dispose();
    leasesB.dispose();
  });
});

/* ============================================================================
 * 5. Dual-Field Conflict Detection & Raw Backup Preservation
 * ========================================================================== */

test('conflicting legacy runtime and platform fields preserve raw backups in extensions and record migrationConflicts', async () => {
  const mockStorage = createMockLocalStorage();
  await withGlobalMocks({ localStorage: mockStorage, window: undefined }, async () => {
    const manager = new SaveSlotManager();
    const conflictingPayload = {
      version: 19,
      schemaVersion: 19,
      seed: 'CINDER-CONFLICT-TEST',
      hero: makeBaseHero(),
      v19AppearanceSpec: {
        hairstyleId: 'hair_02_high_ponytail',
        skinToneId: 'skin_01_porcelain',
      },
      characterFaceMorphAndOrigin: {
        hairstyleId: 'hair_14_wild_wolf_shag',
        skinToneId: 'skin_05_deep_chestnut',
      },
      v19MaritimeState: {
        discoveredIslandIds: ['island_01_cliff_lighthouse_islet'],
        sailingMode: 'sailing',
      },
      maritimeSeafaringState: {
        discoveredOffshoreIslandIds: ['island_02_coral_siren_atoll'],
        navigationStatus: 'moored_in_port',
      },
    };

    const saveRes = await manager.saveSlot('slot_1', conflictingPayload);
    assert.equal(saveRes.ok, true);

    const loaded = await manager.loadSlot('slot_1');
    assert.ok(loaded);
    assert.equal(loaded.v19AppearanceSpec.hairstyleId, 'hair_02_high_ponytail');
    assert.equal(loaded.characterFaceMorphAndOrigin.hairstyleId, 'hair_02_high_ponytail');
    assert.ok(loaded.v19Fidelity.migrationConflicts.length >= 2);
    assert.ok(loaded.extensions._v19LegacyConflictBackups.appearance);
    assert.equal(
      loaded.extensions._v19LegacyConflictBackups.appearance.characterFaceMorphAndOrigin.hairstyleId,
      'hair_14_wild_wolf_shag'
    );
    assert.ok(loaded.extensions._v19LegacyConflictBackups.maritime);
  });
});

/* ============================================================================
 * 6. Legitimate Falsy / Empty Values Fidelity (0, false, [], null slots)
 * ========================================================================== */

test('preserves legitimate 0, false, empty arrays [], empty strings, and null equipment slots across save/load', async () => {
  const mockStorage = createMockLocalStorage();
  await withGlobalMocks({ localStorage: mockStorage, window: undefined }, async () => {
    const manager = new SaveSlotManager();
    const deadHero = makeBaseHero({
      hp: 0,
      maxHp: 24,
      xp: 0,
      tempHp: 0,
      poise: 0,
      maxPoise: 45,
      ac: 0,
      isAlive: false,
      isDead: true,
      isDowned: true,
      feats: [],
      knownActions: [],
      conditions: [],
      equipped: {
        mainHand: null,
        offHand: null,
        ranged: null,
        armor: null,
        helmet: null,
        ring1: null,
      },
      equipment: {
        mainHand: null,
        offHand: null,
        armor: null,
      },
      position: { x: 0, y: 0, z: 0 },
    });

    const falsyPayload = {
      version: 19,
      schemaVersion: 19,
      seed: 'CINDER-FALSY-ZERO',
      dayCount: 0,
      playTimeSeconds: 0,
      currentRegionIdx: 0,
      gold: 0,
      mithrilOre: 0,
      hero: deadHero,
      party: [deadHero],
      inventory: [],
      equipped: {
        mainHand: null,
        offHand: null,
        ranged: null,
        armor: null,
        helmet: null,
      },
      visitedLocations: [],
      defeatedEnemyIds: [],
      lootedChestIds: [],
      completedQuests: [],
      worldFlags: {
        bossDefeated: false,
        tutorialCompleted: false,
        bountyCount: 0,
        journalNote: '',
      },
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
        activeVessel: {
          instanceId: 'skiff_zero',
          archetypeId: 'coastal_wooden_skiff',
          mooredHarborId: null,
          anchoredIslandId: null,
          isAnchored: false,
          x: 0,
          y: 0,
          z: 0,
          headingYaw: 0,
          hullHp: 0,
          freshWaterUnits: 0,
          lemonRationUnits: 0,
          steamCoalUnits: 0,
          cargoItems: [],
          fishCatchItems: [],
          distanceSailedM: 0,
        },
      },
      v19LeasedPremisesState: {
        schemaVersion: 19,
        leasedPremisesCount: 1,
        leases: [
          {
            premisesId: 'prem_zero_rent',
            contract: {
              premisesId: 'prem_zero_rent',
              active: true,
              autoRenew: false,
              weeklyRentGp: 0,
              securityDepositGp: 0,
              remainingPaidDays: 0,
              totalDaysOperated: 0,
              strongboxPendingGoldGp: 0,
              ledgerHistory: [],
            },
            placements: [],
            staffState: { staff: [], unlockedSpecialties: [] },
          },
        ],
      },
      multiplayerSessionPrefs: {
        allowFriendDropIn: false,
        shareLeasedPremisesAccess: false,
      },
    };

    const saveRes = await manager.saveSlot('slot_1', falsyPayload);
    assert.equal(saveRes.ok, true);
    assert.equal(saveRes.summary.gold, 0);
    assert.equal(saveRes.summary.dayCount, 0);
    assert.equal(saveRes.summary.playTimeSeconds, 0);

    const loaded = await manager.loadSlot('slot_1');
    assert.ok(loaded);

    assert.equal(loaded.gold, 0);
    assert.equal(loaded.mithrilOre, 0);
    assert.equal(loaded.dayCount, 0);
    assert.equal(loaded.playTimeSeconds, 0);
    assert.equal(loaded.currentRegionIdx, 0);

    assert.equal(loaded.hero.hp, 0);
    assert.equal(loaded.hero.xp, 0);
    assert.equal(loaded.hero.tempHp, 0);
    assert.equal(loaded.hero.poise, 0);
    assert.equal(loaded.hero.ac, 0);
    assert.equal(loaded.hero.isAlive, false);
    assert.equal(loaded.hero.isDead, true);
    assert.equal(loaded.party[0].hp, 0);

    assert.deepEqual(loaded.inventory, []);
    assert.deepEqual(loaded.visitedLocations, []);
    assert.deepEqual(loaded.equipped, {
      mainHand: null,
      offHand: null,
      ranged: null,
      armor: null,
      helmet: null,
    });
    assert.equal(loaded.worldFlags.bossDefeated, false);
    assert.equal(loaded.worldFlags.tutorialCompleted, false);
    assert.equal(loaded.worldFlags.bountyCount, 0);
    assert.equal(loaded.worldFlags.journalNote, '');

    // Empty wardrobe must NOT inject starter garments or default dyes
    assert.deepEqual(loaded.v19WardrobeState.ownedGarments, []);
    assert.deepEqual(loaded.wardrobeFashionAndDyes.ownedGarments, []);
    assert.deepEqual(loaded.v19WardrobeState.dyeInventory, { dye_woad_indigo: 0 });
    assert.equal(loaded.v19WardrobeState.equippedByActor.player.upper_outfit, null);

    // Zero maritime state
    assert.deepEqual(loaded.v19MaritimeState.ownedVesselIds, []);
    assert.deepEqual(loaded.v19MaritimeState.discoveredIslandIds, []);
    assert.equal(loaded.v19MaritimeState.navigationWindBonus, 0);
    assert.equal(loaded.v19MaritimeState.activeVessel.hullHp, 0);
    assert.equal(loaded.v19MaritimeState.activeVessel.steamCoalUnits, 0);
    assert.equal(loaded.v19MaritimeState.activeVessel.freshWaterUnits, 0);
    assert.equal(loaded.v19MaritimeState.activeVessel.isAnchored, false);
    assert.equal(loaded.v19MaritimeState.activeVessel.x, 0);
    assert.equal(loaded.v19MaritimeState.activeVessel.y, 0);
    assert.deepEqual(loaded.v19MaritimeState.activeVessel.cargoItems, []);

    // Zero lease state
    assert.equal(loaded.v19LeasedPremisesState.leases[0].contract.weeklyRentGp, 0);
    assert.equal(loaded.v19LeasedPremisesState.leases[0].contract.strongboxPendingGoldGp, 0);
    assert.equal(loaded.v19LeasedPremisesState.leases[0].contract.autoRenew, false);
    assert.deepEqual(loaded.v19LeasedPremisesState.leases[0].placements, []);
    assert.equal(loaded.leasedPremisesAndStaff.totalPendingCashboxGold, 0);

    // Multiplayer false flags
    assert.equal(loaded.multiplayerSessionPrefs.allowFriendDropIn, false);
    assert.equal(loaded.multiplayerSessionPrefs.shareLeasedPremisesAccess, false);

    // I0 restore bundle preserves 0 gold, 0 HP, [] inventory, null equipped slots
    const bundle = extractRuntimeRestoreBundle(loaded);
    assert.equal(bundle.gold, 0);
    assert.equal(bundle.mithrilOre, 0);
    assert.equal(bundle.dayCount, 0);
    assert.deepEqual(bundle.inventory, []);
    assert.equal(bundle.equipped.mainHand, null);
    assert.equal(bundle.resolveMemberHp(loaded.party[0], 24, 24), 0);
  });
});

/* ============================================================================
 * 7. Storage Failure Modes — Never False-Positive Success & Never Clobber
 * ========================================================================== */

test('saveSlot returns ok:false (STORAGE_UNAVAILABLE) when localStorage is missing or disabled', async () => {
  await withGlobalMocks({ localStorage: undefined, window: undefined }, async () => {
    const manager = new SaveSlotManager();
    const res = await manager.saveSlot('slot_1', { seed: 'CINDER-NO-LS', hero: makeBaseHero() });
    assert.equal(res.ok, false);
    assert.equal(res.code, 'STORAGE_UNAVAILABLE');
    assert.equal(res.errorCode, 'STORAGE_UNAVAILABLE');
    assert.ok(typeof res.errorMessage === 'string' && res.errorMessage.length > 0);
    assert.equal(res.storageBackend, 'none');

    const loadRes = await manager.loadSlotDetailed('slot_1');
    assert.equal(loadRes.ok, false);
    assert.equal(loadRes.errorCode, 'STORAGE_UNAVAILABLE');
  });

  const secErr = Object.assign(new Error('Storage access denied'), { name: 'SecurityError' });
  const disabledStorage = createMockLocalStorage({ failSetError: secErr });
  await withGlobalMocks({ localStorage: disabledStorage, window: undefined }, async () => {
    const manager = new SaveSlotManager();
    const res = await manager.saveSlot('slot_1', { seed: 'CINDER-SEC', hero: makeBaseHero() });
    assert.equal(res.ok, false);
    assert.equal(res.errorCode, 'STORAGE_UNAVAILABLE');
  });
});

test('saveSlot returns ok:false (STORAGE_QUOTA_EXCEEDED) on QuotaExceededError without clobbering prior valid save', async () => {
  const mockStorage = createMockLocalStorage();
  await withGlobalMocks({ localStorage: mockStorage, window: undefined }, async () => {
    const manager = new SaveSlotManager();
    const initial = await manager.saveSlot('slot_1', {
      seed: 'CINDER-SAFE-PRIOR',
      gold: 555,
      hero: makeBaseHero(),
    });
    assert.equal(initial.ok, true);

    const quotaErr = Object.assign(new Error('Quota exceeded'), {
      name: 'QuotaExceededError',
      code: 22,
    });
    mockStorage._setFailSetError(quotaErr);

    const failed = await manager.saveSlot('slot_1', {
      seed: 'CINDER-NEW-OVERFLOW',
      gold: 9999,
      hero: makeBaseHero(),
    });
    assert.equal(failed.ok, false);
    assert.equal(failed.code, 'STORAGE_QUOTA_EXCEEDED');
    assert.equal(failed.errorCode, 'STORAGE_QUOTA_EXCEEDED');
    assert.equal(failed.recoverable, true);

    // Clear fault and verify original save is 100% intact
    mockStorage._setFailSetError(null);
    const reloaded = await manager.loadSlot('slot_1');
    assert.ok(reloaded);
    assert.equal(reloaded.seed, 'CINDER-SAFE-PRIOR');
    assert.equal(reloaded.gold, 555);
  });
});

test('saveSlot rejects JSON serialization failures (circular ref, BigInt, throwing toJSON, Three.js leak) without clobbering prior save', async () => {
  const mockStorage = createMockLocalStorage();
  await withGlobalMocks({ localStorage: mockStorage, window: undefined }, async () => {
    const manager = new SaveSlotManager();
    const prior = await manager.saveSlot('slot_1', {
      seed: 'CINDER-PRIOR-777',
      gold: 777,
      hero: makeBaseHero(),
    });
    assert.equal(prior.ok, true);

    // Circular reference
    const circularPayload = { seed: 'CIRC', hero: makeBaseHero(), worldFlags: {} };
    circularPayload.worldFlags.self = circularPayload;
    const resCirc = await manager.saveSlot('slot_1', circularPayload);
    assert.equal(resCirc.ok, false);
    assert.equal(resCirc.errorCode, 'VALIDATION_FAILED');

    // BigInt
    const bigIntPayload = { seed: 'BIGINT', hero: makeBaseHero(), worldFlags: { big: 12n } };
    const resBig = await manager.saveSlot('slot_1', bigIntPayload);
    assert.equal(resBig.ok, false);
    assert.equal(resBig.errorCode, 'VALIDATION_FAILED');

    // Throwing toJSON
    const throwPayload = {
      seed: 'THROW',
      hero: makeBaseHero(),
      worldFlags: {
        bad: {
          toJSON() {
            throw new Error('boom toJSON');
          },
        },
      },
    };
    const resThrow = await manager.saveSlot('slot_1', throwPayload);
    assert.equal(resThrow.ok, false);
    assert.equal(resThrow.errorCode, 'VALIDATION_FAILED');

    // Three.js runtime leak
    const meshLeakPayload = {
      seed: 'MESH',
      hero: makeBaseHero(),
      worldFlags: { leakedMesh: { isObject3D: true, isMesh: true } },
    };
    const resMesh = await manager.saveSlot('slot_1', meshLeakPayload);
    assert.equal(resMesh.ok, false);
    assert.equal(resMesh.errorCode, 'VALIDATION_FAILED');

    // Verify prior save untouched
    const reloaded = await manager.loadSlot('slot_1');
    assert.equal(reloaded.seed, 'CINDER-PRIOR-777');
    assert.equal(reloaded.gold, 777);
  });
});

test('saveSlot detects readback verification mismatch and rolls back prior valid save', async () => {
  const mockStorage = createMockLocalStorage();
  await withGlobalMocks({ localStorage: mockStorage, window: undefined }, async () => {
    const manager = new SaveSlotManager();
    const prior = await manager.saveSlot('slot_1', {
      seed: 'CINDER-ROLLBACK-PRIOR',
      gold: 333,
      hero: makeBaseHero(),
    });
    assert.equal(prior.ok, true);

    mockStorage._setCorruptNextWriteOnce(true);
    const failed = await manager.saveSlot('slot_1', {
      seed: 'CINDER-CORRUPT-WRITE',
      gold: 444,
      hero: makeBaseHero(),
    });
    assert.equal(failed.ok, false);
    assert.equal(failed.errorCode, 'READBACK_VERIFICATION_FAILED');

    const reloaded = await manager.loadSlot('slot_1');
    assert.ok(reloaded);
    assert.equal(reloaded.seed, 'CINDER-ROLLBACK-PRIOR');
    assert.equal(reloaded.gold, 333);
  });
});

test('Tauri native save failure without fallback returns ok:false, while valid fallback or native success reports accurate backend', async () => {
  // Case A: Tauri fails AND localStorage missing -> MUST return ok:false
  const failingTauriWindow = {
    __TAURI__: {
      core: {
        async invoke() {
          throw new Error('disk full on steam cloud');
        },
      },
    },
  };
  await withGlobalMocks({ localStorage: undefined, window: failingTauriWindow }, async () => {
    const manager = new SaveSlotManager();
    const res = await manager.saveSlot('slot_1', { seed: 'CINDER-TAURI-FAIL', hero: makeBaseHero() });
    assert.equal(res.ok, false);
    assert.equal(res.errorCode, 'ATOMIC_WRITE_FAILED');
    assert.equal(res.storageBackend, 'none');
  });

  // Case B: Tauri fails BUT localStorage succeeds -> succeeds explicitly noting nativeFallbackUsed
  const mockStorage = createMockLocalStorage();
  await withGlobalMocks({ localStorage: mockStorage, window: failingTauriWindow }, async () => {
    const manager = new SaveSlotManager();
    const res = await manager.saveSlot('slot_1', { seed: 'CINDER-TAURI-FALLBACK', hero: makeBaseHero() });
    assert.equal(res.ok, true);
    assert.equal(res.storageBackend, 'localStorage');
    assert.equal(res.nativeFallbackUsed, true);
    assert.ok(typeof res.nativeError === 'string' && res.nativeError.includes('disk full'));
  });

  // Case C: Tauri succeeds even when localStorage is unavailable -> ok:true on tauri_steam_cloud
  const okTauriWindow = {
    __TAURI__: {
      core: {
        async invoke(cmd) {
          if (cmd === 'save_campaign_slot') {
            return { ok: true, path: '/steam/saves/slot_1.json' };
          }
          return null;
        },
      },
    },
  };
  await withGlobalMocks({ localStorage: undefined, window: okTauriWindow }, async () => {
    const manager = new SaveSlotManager();
    const res = await manager.saveSlot('slot_1', { seed: 'CINDER-TAURI-OK', hero: makeBaseHero() });
    assert.equal(res.ok, true);
    assert.equal(res.storageBackend, 'tauri_steam_cloud');
    assert.equal(res.nativePath, '/steam/saves/slot_1.json');
  });
});

/* ============================================================================
 * 8. Corrupted / Truncated JSON, Bad Checksums & Unknown / Future Versions
 * ========================================================================== */

test('rejects corrupted/truncated JSON, tampered checksums, invalid versions, and future schema versions without clobbering existing saves', async () => {
  const mockStorage = createMockLocalStorage();
  await withGlobalMocks({ localStorage: mockStorage, window: undefined }, async () => {
    const manager = new SaveSlotManager();
    const valid = await manager.saveSlot('slot_1', {
      seed: 'CINDER-GOLDEN-SLOT',
      gold: 888,
      hero: makeBaseHero(),
    });
    assert.equal(valid.ok, true);
    const validRaw = mockStorage.getItem(manager._localKey('slot_1'));

    // Truncated & malformed JSON
    for (const badJson of [
      '',
      '   ',
      '{"version": 19, "seed": "TRUNCATED"',
      '{invalid json',
      'null',
      '[]',
      '42',
    ]) {
      const res = manager.importSaveFromJsonString(badJson, 'slot_1');
      assert.equal(res.ok, false);
      assert.equal(res.errorCode, 'CORRUPTED_JSON');
    }

    // Future schema versions (> 19)
    for (const futureObj of [
      { schemaVersion: 20, seed: 'FUTURE-20', hero: makeBaseHero() },
      { schemaVersion: 99, seed: 'FUTURE-99', hero: makeBaseHero() },
      { version: 25, seed: 'FUTURE-25', hero: makeBaseHero() },
    ]) {
      const res = manager.importSaveFromJsonString(JSON.stringify(futureObj), 'slot_1');
      assert.equal(res.ok, false);
      assert.equal(res.errorCode, 'FUTURE_SCHEMA_VERSION');
    }

    // Unsupported / invalid schema versions
    for (const badVerObj of [
      { schemaVersion: 0, seed: 'V0', hero: makeBaseHero() },
      { schemaVersion: -2, seed: 'VNEG', hero: makeBaseHero() },
      { schemaVersion: 19.5, seed: 'VFLOAT', hero: makeBaseHero() },
      { schemaVersion: 'future_vNext', seed: 'VSTR', hero: makeBaseHero() },
      { version: null, seed: 'VNULL', hero: makeBaseHero() },
    ]) {
      const res = manager.importSaveFromJsonString(JSON.stringify(badVerObj), 'slot_1');
      assert.equal(res.ok, false);
      assert.equal(res.errorCode, 'UNSUPPORTED_SAVE_VERSION');
    }

    // Tampered checksum
    const tampered = JSON.parse(validRaw);
    tampered.gold = 999999;
    const tamperRes = manager.importSaveFromJsonString(JSON.stringify(tampered), 'slot_1');
    assert.equal(tamperRes.ok, false);
    assert.equal(tamperRes.errorCode, 'CHECKSUM_MISMATCH');
    assert.equal(tamperRes.tamperDetected, true);

    // Existing valid slot_1 MUST still be 100% intact
    const reloaded = await manager.loadSlot('slot_1');
    assert.equal(reloaded.seed, 'CINDER-GOLDEN-SLOT');
    assert.equal(reloaded.gold, 888);

    // Direct corrupted JSON in slot_2 -> detected cleanly without mutating storage
    const corruptedRaw = '{"version":19,"seed":"CUT_OFF"';
    mockStorage.setItem(manager._localKey('slot_2'), corruptedRaw);
    const loadCorrupt = await manager.loadSlotDetailed('slot_2');
    assert.equal(loadCorrupt.ok, false);
    assert.equal(loadCorrupt.errorCode, 'CORRUPTED_JSON');
    assert.equal(await manager.loadSlot('slot_2'), null);
    assert.equal(manager.lastLoadError.errorCode, 'CORRUPTED_JSON');
    assert.equal(mockStorage.getItem(manager._localKey('slot_2')), corruptedRaw);

    // Direct future V25 save in slot_3 -> rejected read-only AND protected from downgrade-overwrite
    const futureV25Raw = JSON.stringify({
      schemaVersion: 25,
      seed: 'CINDER-FUTURE-25',
      hero: makeBaseHero(),
    });
    mockStorage.setItem(manager._localKey('slot_3'), futureV25Raw);

    const loadFuture = await manager.loadSlotDetailed('slot_3');
    assert.equal(loadFuture.ok, false);
    assert.equal(loadFuture.errorCode, 'FUTURE_SCHEMA_VERSION');

    const overwriteAttempt = await manager.saveSlot('slot_3', {
      seed: 'DOWNGRADE-ATTEMPT',
      hero: makeBaseHero(),
    });
    assert.equal(overwriteAttempt.ok, false);
    assert.equal(overwriteAttempt.errorCode, 'FUTURE_SCHEMA_VERSION');
    assert.equal(mockStorage.getItem(manager._localKey('slot_3')), futureV25Raw);

    // listSlots flags slot_2 and slot_3 as corrupted without destroying them
    const slots = await manager.listSlots();
    const s1 = slots.find((s) => s.slotId === 'slot_1');
    const s2 = slots.find((s) => s.slotId === 'slot_2');
    const s3 = slots.find((s) => s.slotId === 'slot_3');
    assert.equal(s1.exists, true);
    assert.equal(s1.corrupted, false);
    assert.equal(s2.exists, true);
    assert.equal(s2.corrupted, true);
    assert.equal(s2.errorCode, 'CORRUPTED_JSON');
    assert.equal(s3.exists, true);
    assert.equal(s3.corrupted, true);
    assert.equal(s3.errorCode, 'FUTURE_SCHEMA_VERSION');
  });
});

/* ============================================================================
 * 9. V1-V19 Backward Compatibility & Non-Destructive Legacy Key Protection
 * ========================================================================== */

test('supports lossless V1-V19 backward compatibility and protects legacy user key read-only', async () => {
  const mockStorage = createMockLocalStorage();
  await withGlobalMocks({ localStorage: mockStorage, window: undefined }, async () => {
    const manager = new SaveSlotManager();

    // Test every representative legacy schema version V1..V19
    const versions = [undefined, 1, 7, 10, 11, 16, 17, 18, 19];
    for (const ver of versions) {
      const legacyObj = {
        ...(ver !== undefined ? { version: ver, schemaVersion: ver } : {}),
        seed: `CINDER-LEGACY-V${ver ?? 'UNVERSIONED'}`,
        gold: 42,
        hero: makeBaseHero({ backgroundId: 'sailor' }),
        worldFlags: {
          legacyFlag: true,
          affinityScore: 95, // forbidden plain-text affinity number must be scrubbed
        },
      };
      const imp = manager.importSaveFromJsonString(JSON.stringify(legacyObj), null);
      assert.equal(imp.ok, true, `V${ver ?? 'unversioned'} must import cleanly`);
      const expectedSource = ver ?? 1;
      assert.equal(imp.migratedFromVersion, expectedSource);
      assert.equal(imp.snapshot.migratedFromLegacy, expectedSource < 19);
      assert.equal(imp.snapshot.characterFaceMorphAndOrigin.originId, 'origin_south_sea_sailor');
      assert.equal(imp.snapshot.v19AppearanceSpec.originId, 'origin_south_sea_sailor');
      assert.equal(Object.prototype.hasOwnProperty.call(imp.snapshot.worldFlags, 'affinityScore'), false);
    }

    // Legacy user save stored at cinder_crown_v7_save_slot_1 MUST be readable read-only
    // and NEVER destructively overwritten by new saves!
    const originalLegacyJson = JSON.stringify({
      version: 7,
      seed: 'REAL-USER-V7-SAVE',
      gold: 310,
      hero: makeBaseHero({ name: '老玩家勇者' }),
    });
    mockStorage.setItem('cinder_crown_v7_save_slot_1', originalLegacyJson);

    const loadedLegacy = await manager.loadSlot('slot_1');
    assert.ok(loadedLegacy);
    assert.equal(loadedLegacy.seed, 'REAL-USER-V7-SAVE');
    assert.equal(loadedLegacy.legacySourceVersion, 7);
    assert.equal(mockStorage.getItem('cinder_crown_v7_save_slot_1'), originalLegacyJson);

    // Saving new data to slot_1 and autosave must NOT overwrite cinder_crown_v7_save_slot_1
    const saveNew = await manager.saveSlot('slot_1', {
      seed: 'NEW-V19-RUN',
      gold: 99,
      hero: makeBaseHero(),
    });
    assert.equal(saveNew.ok, true);
    await manager.autoSave({ seed: 'AUTO-V19-RUN', gold: 50, hero: makeBaseHero() });

    assert.equal(
      mockStorage.getItem('cinder_crown_v7_save_slot_1'),
      originalLegacyJson,
      'Original legacy save key must never be destructively overwritten'
    );
  });
});

/* ============================================================================
 * 10. Contract Interop (validateSaveEnvelope) & Extensions Preservation
 * ========================================================================== */

test('preserves unknown extensions and converts V19 snapshots to contract-valid SaveEnvelope', async () => {
  const mockStorage = createMockLocalStorage();
  await withGlobalMocks({ localStorage: mockStorage, window: undefined }, async () => {
    const manager = new SaveSlotManager();
    const enriched = adaptLegacyCapturePayload({
      version: 19,
      schemaVersion: 19,
      seed: 'CINDER-CONTRACT-INTEROP',
      gold: 0,
      hero: makeBaseHero({ hp: 0 }),
      inventory: [],
      customExtensionBag: { modEnabled: false, visits: 0 },
      extensions: { chronicleTag: 'wp_00_04_verified' },
      v19AppearanceSpec: {
        faceShapeId: 'face_01_balanced',
        hairstyleId: 'hair_01_cropped_tidy',
        hairColorId: 'hair_col_01_raven',
        eyeStyleId: 'eye_01_dark_chestnut',
        facialMarkId: 'mark_01_clean',
        skinToneId: 'skin_03_warm_wheat',
        bodyBuild: 'balanced',
        heightScale: 1.0,
      },
    });

    const saveRes = await manager.saveSlot('slot_1', enriched);
    assert.equal(saveRes.ok, true);

    const loaded = await manager.loadSlot('slot_1');
    assert.equal(loaded.extensions.chronicleTag, 'wp_00_04_verified');
    assert.deepEqual(loaded.extensions.customExtensionBag, { modEnabled: false, visits: 0 });

    const envelope = toCanonicalSaveEnvelope(loaded, { schemaVersion: 20 });
    const validation = validateSaveEnvelope(envelope);
    assert.equal(
      validation.ok,
      true,
      `Canonical SaveEnvelope validation failed: ${JSON.stringify(validation.errors)}`
    );
    assert.equal(envelope.character.goldGp, 0);
    assert.deepEqual(envelope.character.inventory, []);
  });
});

/* ============================================================================
 * 11. Additional Edge Cases: Import Storage Faults, QuickSave/AutoSave,
 *     Explicit Memory Opt-In Flagging, and Contract-Path Input Adaptation
 * ========================================================================== */

test('importSaveFromJsonString, quickSave, autoSave, and deleteSlot report storage failures cleanly without clobbering', async () => {
  const mockStorage = createMockLocalStorage();
  await withGlobalMocks({ localStorage: mockStorage, window: undefined }, async () => {
    const manager = new SaveSlotManager();
    const initial = await manager.saveSlot('slot_1', {
      seed: 'CINDER-IMPORT-PRIOR',
      gold: 412,
      hero: makeBaseHero(),
    });
    assert.equal(initial.ok, true);

    const incomingJson = JSON.stringify({
      version: 19,
      schemaVersion: 19,
      seed: 'CINDER-IMPORT-NEW',
      gold: 999,
      hero: makeBaseHero(),
    });

    const quotaErr = Object.assign(new Error('QuotaExceeded'), {
      name: 'QuotaExceededError',
      code: 22,
    });
    mockStorage._setFailSetError(quotaErr);

    const impFail = manager.importSaveFromJsonString(incomingJson, 'slot_1');
    assert.equal(impFail.ok, false);
    assert.equal(impFail.errorCode, 'STORAGE_QUOTA_EXCEEDED');

    mockStorage._setFailSetError(null);
    const intact = await manager.loadSlot('slot_1');
    assert.equal(intact.seed, 'CINDER-IMPORT-PRIOR');
    assert.equal(intact.gold, 412);
  });

  await withGlobalMocks({ localStorage: undefined, window: undefined }, async () => {
    const manager = new SaveSlotManager();
    const qs = await manager.quickSave({ seed: 'CINDER-QS', hero: makeBaseHero() });
    const as = await manager.autoSave({ seed: 'CINDER-AS', hero: makeBaseHero() });
    const del = await manager.deleteSlot('slot_1');
    assert.equal(qs.ok, false);
    assert.equal(qs.errorCode, 'STORAGE_UNAVAILABLE');
    assert.equal(as.ok, false);
    assert.equal(as.errorCode, 'STORAGE_UNAVAILABLE');
    assert.equal(del.ok, false);
    assert.equal(del.errorCode, 'STORAGE_UNAVAILABLE');

    // Explicit opt-in allowMemoryFallback must transparently flag ephemeralMemoryOnly + warning
    const memManager = new SaveSlotManager({ allowMemoryFallback: true });
    const memSave = await memManager.saveSlot('slot_1', {
      seed: 'CINDER-EXPLICIT-MEM',
      gold: 0,
      hero: makeBaseHero({ hp: 0 }),
    });
    assert.equal(memSave.ok, true);
    assert.equal(memSave.ephemeralMemoryOnly, true);
    assert.equal(memSave.storageBackend, 'memory');
    assert.ok(typeof memSave.storageWarning === 'string' && memSave.storageWarning.length > 0);
    const memLoaded = await memManager.loadSlot('slot_1');
    assert.equal(memLoaded.seed, 'CINDER-EXPLICIT-MEM');
    assert.equal(memLoaded.gold, 0);
    assert.equal(memLoaded.hero.hp, 0);
  });
});

test('adapts V19 saves carrying canonical contract sub-paths (character.appearanceMorph & systems.*) losslessly', async () => {
  const mockStorage = createMockLocalStorage();
  await withGlobalMocks({ localStorage: mockStorage, window: undefined }, async () => {
    const manager = new SaveSlotManager();
    const contractShapedPayload = {
      version: 19,
      schemaVersion: 19,
      seed: 'CINDER-CONTRACT-PATHS',
      goldGp: 0,
      hero: makeBaseHero(),
      character: {
        raceId: 'tiefling',
        classId: 'warlock',
        originId: 'origin_street_urchin',
        goldGp: 0,
        appearanceMorph: {
          faceShapeId: 'face_11_fey_tapered',
          hairstyleId: 'hair_14_wild_wolf_shag',
          hairColorId: 'hair_col_07_cinnabar',
          eyeStyleId: 'eye_07_crimson_ember',
          facialMarkId: 'mark_04_brow_scar',
          skinToneId: 'skin_07_drow_slate',
          bodyBuildId: 'broad',
          heightScale: 1.09,
          contractMarker: 'CONTRACT_APPEARANCE_MARKER',
        },
      },
      systems: {
        wardrobe: {
          uidCounter: 3,
          ownedGarments: [
            {
              uid: 'fash_contract_1',
              garmentId: 'cloak_common_herbalist_bamboo_creel',
              slot: 'cloak_backpiece',
              primaryDyeId: 'dye_woad_indigo',
              accentDyeId: 'dye_madder_crimson',
            },
          ],
          dyeInventory: {},
          equippedByActor: { player: { cloak_backpiece: 'fash_contract_1' } },
          contractMarker: 'CONTRACT_WARDROBE_MARKER',
        },
        maritime: {
          ownedVesselIds: ['lateen_merchant_cutter'],
          discoveredIslandIds: ['island_02_coral_atoll_pearl_lagoon'],
          sailingMode: 'sailing',
          navigationWindBonus: 0,
          activeRental: null,
          activeVessel: null,
          contractMarker: 'CONTRACT_MARITIME_MARKER',
        },
        leasedPremises: {
          leases: [
            {
              premisesId: 'prem_contract_shop',
              contract: {
                premisesId: 'prem_contract_shop',
                active: true,
                customSignboardTitleZh: '契约百货铺',
                weeklyRentGp: 40,
                strongboxPendingGoldGp: 15,
                ledgerHistory: [],
              },
              placements: [],
              staffState: { staff: [], unlockedSpecialties: [] },
            },
          ],
          contractMarker: 'CONTRACT_LEASE_MARKER',
        },
      },
    };

    const res = await manager.saveSlot('slot_1', contractShapedPayload);
    assert.equal(res.ok, true);
    const loaded = await manager.loadSlot('slot_1');
    assert.equal(loaded.gold, 0);
    assert.equal(loaded.v19AppearanceSpec.contractMarker, 'CONTRACT_APPEARANCE_MARKER');
    assert.equal(loaded.v19AppearanceSpec.bodyBuild, 'sturdy');
    assert.equal(loaded.v19AppearanceSpec.bodyBuildId, 'broad');
    assert.equal(loaded.v19WardrobeState.contractMarker, 'CONTRACT_WARDROBE_MARKER');
    assert.deepEqual(loaded.v19WardrobeState.dyeInventory, {});
    assert.equal(loaded.v19MaritimeState.contractMarker, 'CONTRACT_MARITIME_MARKER');
    assert.deepEqual(loaded.v19MaritimeState.discoveredIslandIds, ['island_02_coral_atoll_pearl_lagoon']);
    assert.equal(loaded.v19LeasedPremisesState.contractMarker, 'CONTRACT_LEASE_MARKER');
    assert.equal(loaded.v19LeasedPremisesState.leases[0].contract.customSignboardTitleZh, '契约百货铺');
  });
});
