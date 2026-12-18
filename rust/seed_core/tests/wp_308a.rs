//! Acceptance test suite for M3 Wave 308 Seat 308A:
//! Hundred-Floor Deepwell (`enter_floor`, cross-floor retreat, 14 side shafts, chest reopen),
//! Apex Monster Ecology (migration, <25% limping retreat, part breaks, idempotent carving),
//! Loot & Relic Provenance (partial world subset, world_unique single-copy, ChestAlreadyOpened),
//! and Campaign Rewards (`settle(encounter, proof)`, kill-same-tick disconnect ClaimBox escrow,
//! full-field public-page privacy audit, separate PrivateContributionTable).

use seed_core::apex::{
    ApexEcologyEngine, ApexError, BreakablePartSlot, HuntingBiome, MigrationStage,
    TrackingClueKind,
};
use seed_core::campaign_rewards::{
    audit_public_page_privacy, settle, CampaignRewardError, DeliveryChannel, EncounterProof,
    EncounterSettlementState, ProofParticipant, PublicSettlementRecord,
};
use seed_core::deepwell::{
    clear_current_floor, enter_floor, open_floor_chest, retreat_to_safe_camp, unlock_side_shaft,
    DeepwellError, DeepwellParty, DeepwellRun, DeepwellStratum, PartyMemberSlot,
    DEEPWELL_OUTER_SIDE_SHAFTS, DEEPWELL_RELAY_CAMP_FLOORS, DEEPWELL_TOTAL_FLOORS,
};
use seed_core::loot::{
    generate_world_loot_subset, LootError, LootItemSpec, LootLedger, ProvenanceClass,
    RewardCategory, TradeEligibility,
};
use seed_core::{INSTALLED_TICKETS, REGISTERED_CORE_MODULES};

fn sample_party() -> DeepwellParty {
    DeepwellParty {
        party_id: "party_alpha".to_string(),
        members: vec![
            PartyMemberSlot {
                slot_index: 0,
                connected: true,
                alive: true,
                private_identity_id: "player_secret_alpha_01".to_string(),
            },
            PartyMemberSlot {
                slot_index: 1,
                connected: true,
                alive: true,
                private_identity_id: "passport_secret_beta_02".to_string(),
            },
        ],
    }
}

fn sample_catalog() -> Vec<LootItemSpec> {
    vec![
        LootItemSpec {
            reward_id: "rew_t0_torch".to_string(),
            tier: 0,
            category: RewardCategory::Material,
            provenance_class: ProvenanceClass::Mundane,
            slow_life: false,
            world_unique: false,
        },
        LootItemSpec {
            reward_id: "rew_t1_iron_pick".to_string(),
            tier: 1,
            category: RewardCategory::Weapon,
            provenance_class: ProvenanceClass::CraftedSigned,
            slow_life: false,
            world_unique: false,
        },
        LootItemSpec {
            reward_id: "rew_t2_a".to_string(),
            tier: 2,
            category: RewardCategory::ArmorRelic,
            provenance_class: ProvenanceClass::RegionalNotable,
            slow_life: false,
            world_unique: false,
        },
        LootItemSpec {
            reward_id: "rew_t2_b".to_string(),
            tier: 2,
            category: RewardCategory::Weapon,
            provenance_class: ProvenanceClass::RegionalNotable,
            slow_life: false,
            world_unique: false,
        },
        LootItemSpec {
            reward_id: "rew_t2_c".to_string(),
            tier: 2,
            category: RewardCategory::RareAffix,
            provenance_class: ProvenanceClass::RegionalNotable,
            slow_life: false,
            world_unique: false,
        },
        LootItemSpec {
            reward_id: "rew_t4_relic_blade".to_string(),
            tier: 4,
            category: RewardCategory::Weapon,
            provenance_class: ProvenanceClass::WorldUnique,
            slow_life: false,
            world_unique: true,
        },
        LootItemSpec {
            reward_id: "rew_t4_heirloom_seed".to_string(),
            tier: 4,
            category: RewardCategory::LifeMasterwork,
            provenance_class: ProvenanceClass::WorldUnique,
            slow_life: true,
            world_unique: true,
        },
        LootItemSpec {
            reward_id: "rew_t4_crown_title".to_string(),
            tier: 4,
            category: RewardCategory::Title,
            provenance_class: ProvenanceClass::WorldUnique,
            slow_life: false,
            world_unique: true,
        },
    ]
}

#[test]
fn ticket_308a_is_auto_registered_by_build_rs() {
    assert!(INSTALLED_TICKETS.contains(&"308A"));
    assert!(REGISTERED_CORE_MODULES.contains(&("deepwell", "308A")));
    assert!(REGISTERED_CORE_MODULES.contains(&("apex", "308A")));
    assert!(REGISTERED_CORE_MODULES.contains(&("loot", "308A")));
    assert!(REGISTERED_CORE_MODULES.contains(&("campaign_rewards", "308A")));
}

#[test]
fn deepwell_enter_floor_side_shafts_cross_floor_retreat_and_chest_reopen() {
    assert_eq!(DEEPWELL_TOTAL_FLOORS, 100);
    assert_eq!(DEEPWELL_RELAY_CAMP_FLOORS.len(), 10);
    assert_eq!(DEEPWELL_OUTER_SIDE_SHAFTS.len(), 14);
    assert_eq!(DeepwellStratum::for_floor(1), Ok(DeepwellStratum::F01To10));
    assert_eq!(
        DeepwellStratum::for_floor(100),
        Ok(DeepwellStratum::F91To100)
    );
    assert_eq!(
        DeepwellStratum::for_floor(101),
        Err(DeepwellError::InvalidFloor(101))
    );

    let party = sample_party();
    let mut run = match DeepwellRun::new("run_01", "world_cinder_01", "seed_cinder_308a") {
        Ok(r) => r,
        Err(e) => panic!("DeepwellRun::new failed: {e}"),
    };

    // Jumping directly to locked floor 10 from surface is rejected.
    assert_eq!(
        enter_floor(&mut run, 10, &party),
        Err(DeepwellError::FloorLocked {
            target_floor: 10,
            current_floor: 0
        })
    );

    // Descend floors 1..=10, unlocking side shaft on floor 4 and relay camp on floor 10.
    for floor in 1..=10u16 {
        let receipt = match enter_floor(&mut run, floor, &party) {
            Ok(r) => r,
            Err(e) => panic!("enter_floor({floor}) failed: {e}"),
        };
        assert_eq!(receipt.floor, floor);
        assert_eq!(receipt.active_slot_indices, vec![0, 1]);
        // Public op must never leak private_identity_id.
        assert!(!receipt.public_op.text.contains("player_secret_alpha_01"));
        assert!(!receipt.public_op.entity.contains("passport_secret_beta_02"));

        if floor == 4 {
            assert!(
                unlock_side_shaft(&mut run, "labyrinth_01_old_capital_sunken_necropolis", 40)
                    .is_ok()
            );
        }
        assert!(clear_current_floor(&mut run, u64::from(floor) * 10).is_ok());
    }
    assert!(run.unlocked_relay_camps.contains(&10));

    // Descend to floor 11, open a chest once, verify reopen fails closed (ChestAlreadyOpened).
    assert!(enter_floor(&mut run, 11, &party).is_ok());
    let catalog = sample_catalog();
    let subset = match generate_world_loot_subset("world_cinder_01", "seed_cinder_308a", &catalog) {
        Ok(s) => s,
        Err(e) => panic!("generate_world_loot_subset failed: {e}"),
    };
    let mut ledger = LootLedger::new();
    let chest_receipt = match open_floor_chest(
        &mut run,
        &mut ledger,
        &subset,
        "chest_f11_bronze",
        0,
        110,
        &catalog[1],
    ) {
        Ok(r) => r,
        Err(e) => panic!("open_floor_chest failed: {e}"),
    };
    assert_eq!(chest_receipt.drop.provenance.origin_world_digest.len(), 4);

    // Counterexample: Chest reopen MUST fail closed!
    let reopen = open_floor_chest(
        &mut run,
        &mut ledger,
        &subset,
        "chest_f11_bronze",
        1,
        111,
        &catalog[1],
    );
    assert!(matches!(
        reopen,
        Err(DeepwellError::Loot(LootError::ChestAlreadyOpened {
            first_opened_tick: 110,
            ..
        }))
    ));

    // Counterexample: Cross-floor retreat to locked/deeper floor rejected; retreat to camp 10 succeeds.
    assert!(matches!(
        retreat_to_safe_camp(&mut run, 20, 115),
        Err(DeepwellError::InvalidRetreatTarget {
            target_floor: 20,
            current_floor: 11
        })
    ));
    let retreat = match retreat_to_safe_camp(&mut run, 10, 120) {
        Ok(r) => r,
        Err(e) => panic!("retreat_to_safe_camp(10) failed: {e}"),
    };
    assert_eq!(retreat.from_floor, 11);
    assert_eq!(retreat.to_floor, 10);
    assert_eq!(retreat.sealed_unbanked_loot_count, 1);
    assert_eq!(run.current_floor, 10);
}

#[test]
fn apex_migration_limping_retreat_part_break_and_idempotent_carve() {
    let mut engine = ApexEcologyEngine::new();
    assert!(engine
        .spawn_apex(
            "enc_apex_01",
            "c11_mhb_mon_redrock_ramhorn_drake",
            HuntingBiome::DuneRedrock,
            1_000,
            10
        )
        .is_ok());

    // 3 clues reveal lair sanctuary.
    assert_eq!(
        engine.inspect_clue("enc_apex_01", "clue_1", TrackingClueKind::Footprint, 0, 11),
        Ok((1, false))
    );
    assert_eq!(
        engine.inspect_clue("enc_apex_01", "clue_2", TrackingClueKind::ClawedBark, 0, 12),
        Ok((2, false))
    );
    assert_eq!(
        engine.inspect_clue(
            "enc_apex_01",
            "clue_3",
            TrackingClueKind::CrystalSecretion,
            1,
            13
        ),
        Ok((3, true))
    );

    // Deterministic migration while healthy stays in active patrol cycle.
    let m1 = match engine.step_migration("enc_apex_01", "seed_cinder_308a", 20) {
        Ok(m) => m,
        Err(e) => panic!("step_migration failed: {e}"),
    };
    assert_ne!(m1.to_stage, MigrationStage::LairSanctuary);
    assert!(!m1.limping_retreat);

    // Deal 800 damage (HP drops to 200 < 25% of 1000) -> breaks horn + triggers limping retreat to LairSanctuary.
    let dmg = match engine.apply_part_damage(
        "enc_apex_01",
        BreakablePartSlot::Horn,
        800,
        0,
        "c11_mhb_prt_ramhorn_drake_redhorn",
        30,
    ) {
        Ok(d) => d,
        Err(e) => panic!("apply_part_damage failed: {e}"),
    };
    assert!(dmg.part_broken);
    assert!(dmg.triggered_limping_retreat);
    assert_eq!(
        engine.get("enc_apex_01").map(|e| e.stage),
        Some(MigrationStage::LairSanctuary)
    );

    let carve_id = match dmg.spawned_carve_node_id {
        Some(id) => id,
        None => panic!("expected carve node id on part break"),
    };
    assert!(engine.carve_node("enc_apex_01", &carve_id, 0, 35).is_ok());
    assert!(matches!(
        engine.carve_node("enc_apex_01", &carve_id, 0, 36),
        Err(ApexError::DuplicateCarve { slot_index: 0, .. })
    ));
}

#[test]
fn loot_world_subset_and_world_unique_single_copy_minting() {
    let catalog = sample_catalog();
    let subset_a = match generate_world_loot_subset("world_1", "seed_alpha", &catalog) {
        Ok(s) => s,
        Err(e) => panic!("subset_a failed: {e}"),
    };
    let subset_b = match generate_world_loot_subset("world_1", "seed_alpha", &catalog) {
        Ok(s) => s,
        Err(e) => panic!("subset_b failed: {e}"),
    };
    assert_eq!(subset_a, subset_b);
    assert!(subset_a.is_available("rew_t0_torch"));
    assert!(subset_a.is_available("rew_t1_iron_pick"));
    assert_eq!(catalog[7].trade_eligibility(), TradeEligibility::CharacterBound);
    assert_eq!(catalog[5].trade_eligibility(), TradeEligibility::TradeableFuture);

    let mut ledger = LootLedger::new();
    let first = ledger.mint_drop(
        &subset_a,
        "enc_boss_01",
        "enc_boss_01_apex",
        0,
        50,
        &catalog[5],
        true,
    );
    assert!(first.is_ok());
    let second = ledger.mint_drop(
        &subset_a,
        "enc_boss_01",
        "enc_boss_01_apex",
        1,
        51,
        &catalog[5],
        true,
    );
    assert!(matches!(
        second,
        Err(LootError::WorldUniqueAlreadyMinted { .. })
    ));
}

#[test]
fn campaign_settle_same_tick_disconnect_and_full_field_public_privacy() {
    let mut state = match EncounterSettlementState::new("enc_dw_f010_ab12cd34") {
        Ok(s) => s,
        Err(e) => panic!("EncounterSettlementState::new failed: {e}"),
    };

    // Slot 0 stays connected; Slot 1 disconnects on exact kill_tick 500 with contribution > 0.
    let proof = EncounterProof::new_signed(
        "enc_dw_f010_ab12cd34",
        "9F4C",
        500,
        vec![
            ProofParticipant {
                slot_index: 0,
                private_identity_id: "player_alice_991".to_string(),
                connected_at_kill_tick: true,
                disconnected_at_tick: None,
                contribution_points: 600,
                alive_at_kill_tick: true,
                reward_id: "rew_t4_relic_blade".to_string(),
            },
            ProofParticipant {
                slot_index: 1,
                private_identity_id: "passport_bob_772".to_string(),
                connected_at_kill_tick: false,
                disconnected_at_tick: Some(500),
                contribution_points: 400,
                alive_at_kill_tick: true,
                reward_id: "rew_t2_a".to_string(),
            },
        ],
    );

    let outcome = match settle(&mut state, &proof) {
        Ok(o) => o,
        Err(e) => panic!("settle failed: {e}"),
    };
    assert_eq!(outcome.direct_delivery_slots, vec![0]);
    assert_eq!(outcome.escrowed_disconnect_slots, vec![1]);
    assert_eq!(outcome.total_contribution_points, 1_000);
    assert_eq!(
        state
            .private_contributions
            .entries
            .get(&1)
            .map(|e| e.delivery_channel),
        Some(DeliveryChannel::ClaimBoxEscrow)
    );

    // Re-settling the same encounter MUST fail closed.
    assert_eq!(
        settle(&mut state, &proof),
        Err(CampaignRewardError::AlreadySettled(
            "enc_dw_f010_ab12cd34".to_string()
        ))
    );

    // Slot 1 reconnects and claims escrowed reward once; second claim rejected.
    assert_eq!(
        state.claim_escrowed_reward(1, "passport_bob_772"),
        Ok("rew_t2_a".to_string())
    );
    assert_eq!(
        state.claim_escrowed_reward(1, "passport_bob_772"),
        Err(CampaignRewardError::EscrowAlreadyClaimed {
            encounter_id: "enc_dw_f010_ab12cd34".to_string(),
            slot_index: 1,
        })
    );

    // Full-field public privacy audit passes on emitted public_record.
    assert!(audit_public_page_privacy(
        &outcome.public_record,
        &["player_alice_991", "passport_bob_772"]
    )
    .is_ok());

    // Counterexample: injecting identity into ANY field (op, entity, path, text) fails closed!
    for field in ["op", "entity", "path", "text"] {
        let mut leaked: PublicSettlementRecord = outcome.public_record.clone();
        match field {
            "op" => leaked.op = "custom.player_alice_991.settled".to_string(),
            "entity" => leaked.entity = "passport_bob_772".to_string(),
            "path" => leaked.path = "/encounters/player_alice_991/settlement".to_string(),
            _ => leaked.text = "Settled for passport_bob_772".to_string(),
        }
        assert!(matches!(
            audit_public_page_privacy(&leaked, &["player_alice_991", "passport_bob_772"]),
            Err(CampaignRewardError::PrivacyLeak { field: f, .. }) if f == field
        ));
    }
}
