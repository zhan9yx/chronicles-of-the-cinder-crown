//! Acceptance test suite for M3 Wave 306 Seat 306A:
//! - `build.rs` auto-registration of `growth` under ticket `"306A"`
//! - M1/M2 backward compatibility across `taxonomy`, `species_registry`, and `evolution`
//! - `resolve_role` temporary injury permanence invariant and mixed-camp coexistence
//! - Acyclic evolution DAG validation and T4 unique-seat / body-fit / naming-rights metadata
//! - `preview_evolution` pure read-only dry-run vs `commit_evolution` atomic 6-gate commit
//! - T4 unique-seat contention (single winner, loser cleanly rejected with zero catalyst loss)
//! - `growth::TemporaryFormOverlay` exact expiry restore, maturity curves, and injury-safe growth

use seed_core::evolution::{
    AllowListNamingAuthority, BodyFitGateSpec, CatalystGateSpec, EvidenceGateSpec,
    EvolutionCondition, EvolutionContext, EvolutionEdge, EvolutionError, EvolutionGraph,
    EvolutionRequest, EvolutionTarget, EvolutionTransaction, EvolutionWorldState, NamingGateSpec,
    ProximityGateSpec, TemporaryForm, UniqueSeatGateSpec, commit_evolution, preview_evolution,
};
use seed_core::growth::{
    CreatureGrowthState, GrowthCurve, GrowthError, GrowthInjuryRecord, MaturityStage,
};
use seed_core::species_registry::{
    BodySizeClass, NamingRightsTier, SpeciesDagError, SpeciesEvolutionEdgeSpec,
    SpeciesEvolutionMeta, SpeciesMetadataTable, SpeciesRegistry, validate_evolution_dag,
};
use seed_core::taxonomy::{
    CampMemberSpec, CombatRole, EffectiveRoleState, Rank, RoleTier, SubTag, TaxonomyError,
    UnitCapabilities, UnitTaxonomy, resolve_mixed_camp, resolve_role,
};
use seed_core::{INSTALLED_TICKETS, REGISTERED_CORE_MODULES};
use std::fmt::Debug;

fn must_ok<T, E: Debug>(res: Result<T, E>, ctx: &str) -> T {
    match res {
        Ok(val) => val,
        Err(err) => panic!("{ctx}: unexpected Err({err:?})"),
    }
}

fn build_cinder_graph() -> EvolutionGraph {
    let mut graph = EvolutionGraph::new();
    graph.add_edge(EvolutionEdge {
        from_species: "lizardfolk".to_string(),
        to_species: "dragonkin".to_string(),
        condition: EvolutionCondition {
            min_level: Some(10),
            min_kills: Some(5),
            required_biome: Some("cinder_basalt".to_string()),
            required_item: Some("ember_core".to_string()),
            requires_naming: true,
        },
        reversible: false,
    });
    graph.add_edge(EvolutionEdge {
        from_species: "dragonkin".to_string(),
        to_species: "cinder_sovereign".to_string(),
        condition: EvolutionCondition {
            min_level: Some(30),
            min_kills: Some(20),
            required_biome: Some("cinder_caldera".to_string()),
            required_item: Some("crown_shard".to_string()),
            requires_naming: true,
        },
        reversible: false,
    });
    graph
}

fn make_t4_request(entity_id: &str, assigned_name: &str, day_index: u64, tick: u64) -> EvolutionRequest {
    EvolutionRequest {
        entity_id: entity_id.to_string(),
        from_species: "dragonkin".to_string(),
        to_species: "cinder_sovereign".to_string(),
        day_index,
        tick,
        naming: NamingGateSpec {
            namer_id: "archon_valen".to_string(),
            namer_tier: 4,
            required_tier: 3,
            namer_jurisdiction: "cinder_march".to_string(),
            required_jurisdiction: "cinder_march".to_string(),
            assigned_name: Some(assigned_name.to_string()),
        },
        proximity: ProximityGateSpec {
            distance_mm: 2400,
            max_distance_mm: 5000,
        },
        evidence: EvidenceGateSpec {
            required_witness_count: 2,
            witness_ids: vec!["witness_kael".to_string(), "witness_lyra".to_string()],
            required_evidence_ids: vec!["ev_caldera_oath".to_string()],
            presented_evidence_ids: vec!["ev_caldera_oath".to_string(), "ev_ember_seal".to_string()],
        },
        catalyst: CatalystGateSpec {
            catalyst_id: "crown_shard".to_string(),
            required_qty: 1,
        },
        unique_seat: UniqueSeatGateSpec {
            seat_key: Some("seat_t4_cinder_sovereign".to_string()),
        },
        body_fit: BodyFitGateSpec {
            required_clearance_mm: 5000,
            available_clearance_mm: 6400,
            required_habitats: vec!["cinder_caldera".to_string(), "obsidian_spire".to_string()],
            current_habitat: "cinder_caldera".to_string(),
        },
    }
}

#[test]
fn ticket_306a_is_registered_by_build_rs() {
    assert!(
        INSTALLED_TICKETS.contains(&"306A"),
        "build.rs must auto-register 306A when growth.rs exists"
    );
    assert!(
        REGISTERED_CORE_MODULES.contains(&("growth", "306A")),
        "build.rs must register (\"growth\", \"306A\")"
    );
}

#[test]
fn m1_m2_backward_compatibility_preserved_across_taxonomy_species_evolution() {
    // Taxonomy M1 invariant: Rank::Minion cannot have a combat role.
    let err = UnitTaxonomy::new("goblin", Rank::Minion, CombatRole::Warrior, vec![]);
    assert_eq!(err, Err(TaxonomyError::MinionCannotHaveCombatRole));

    let boss = must_ok(
        UnitTaxonomy::new(
            "dragonkin",
            Rank::Boss,
            CombatRole::Mage,
            vec![SubTag::Commander],
        ),
        "valid boss taxonomy",
    );
    assert!(boss.has_sub_tag(&SubTag::Commander));

    // SpeciesRegistry M1 JSON loader.
    let reg = must_ok(
        SpeciesRegistry::from_json_str(
            r#"[
                {"id": "lizardfolk", "nameZh": "蜥蜴人", "kind": "creature", "habitats": ["cinder_basalt"]},
                {"id": "dragonkin", "nameZh": "龙人", "kind": "creature", "habitats": ["cinder_caldera"], "tier": 3}
            ]"#,
        ),
        "parse species json",
    );
    assert_eq!(reg.len(), 2);
    assert!(reg.contains("dragonkin"));

    // EvolutionTransaction M1 LIFO apply + rollback.
    let graph = build_cinder_graph();
    let mut auth = AllowListNamingAuthority::new();
    auth.allow_namer("archon_valen");
    let mut target = EvolutionTarget::new("ent_lizard_01", "lizardfolk");
    target.temporary_form = Some(TemporaryForm::new("ash_veil", 400, "lizardfolk"));
    let ctx = EvolutionContext {
        level: 12,
        kills: 6,
        current_biome: Some("cinder_basalt".to_string()),
        held_items: vec!["ember_core".to_string()],
        namer_id: Some("archon_valen".to_string()),
        assigned_name: Some("Ignis".to_string()),
    };
    let mut tx = EvolutionTransaction::new();
    must_ok(
        tx.apply_evolution(&graph, &auth, &mut target, "dragonkin", &ctx),
        "M1 apply_evolution",
    );
    assert_eq!(target.current_species, "dragonkin");
    let rolled = must_ok(tx.rollback(&mut target), "M1 rollback");
    assert_eq!(rolled.len(), 1);
    assert_eq!(target.current_species, "lizardfolk");
}

#[test]
fn resolve_role_injury_permanence_and_mixed_camp_coexistence() {
    // 1. Healthy archer gets permanent Ranger role.
    let healthy_archer = UnitCapabilities {
        can_wield_ranged: true,
        can_wield_melee: true,
        preferred_role: Some(CombatRole::Ranger),
        camp_id: Some("camp_ashwatch".to_string()),
        ..UnitCapabilities::default()
    };
    let baseline = resolve_role(RoleTier::Tier2, &healthy_archer, None);
    assert_eq!(baseline.permanent_role, CombatRole::Ranger);
    assert_eq!(baseline.effective_role, CombatRole::Ranger);
    assert_eq!(baseline.effective_state, EffectiveRoleState::FullCapacity);
    assert!(!baseline.is_injured_or_debuffed);

    // 2. Temporary arm fracture impairs ranged combat, falls back effectively to Warrior,
    //    but NEVER alters permanent_role (remains Ranger).
    let mut injured_archer = healthy_archer
        .clone()
        .with_injury("bow_arm_fracture")
        .with_debuff("fatigue");
    injured_archer.impaired_ranged = true;
    let injured_res = resolve_role(
        RoleTier::Tier2,
        &injured_archer,
        Some(&baseline.permanent_role),
    );
    assert_eq!(injured_res.permanent_role, CombatRole::Ranger);
    assert!(injured_res.permanent_role_preserved);
    assert_eq!(injured_res.effective_role, CombatRole::Warrior);
    assert!(injured_res.is_injured_or_debuffed);
    assert!(matches!(
        injured_res.effective_state,
        EffectiveRoleState::Impaired {
            active_role: CombatRole::Warrior,
            ..
        }
    ));

    // 3. Severe incapacitation still preserves permanent_role verbatim.
    let mut incapacitated = injured_archer.clone();
    incapacitated.impaired_melee = true;
    let incap_res = resolve_role(
        RoleTier::Tier2,
        &incapacitated,
        Some(&baseline.permanent_role),
    );
    assert_eq!(incap_res.permanent_role, CombatRole::Ranger);
    assert_eq!(incap_res.effective_role, CombatRole::None);
    assert!(matches!(
        incap_res.effective_state,
        EffectiveRoleState::Incapacitated { .. }
    ));

    // 4. Tier0 (Minion) always resolves to CombatRole::None.
    let minion_res = resolve_role(RoleTier::Tier0, &healthy_archer, None);
    assert_eq!(minion_res.permanent_role, CombatRole::None);
    assert_eq!(minion_res.effective_role, CombatRole::None);

    // 5. Mixed-camp role coexistence across species, tiers, and injury states.
    let camp = resolve_mixed_camp(
        "camp_ashwatch",
        &[
            CampMemberSpec {
                unit_id: "u_boar_tank".to_string(),
                species_id: "boarfolk".to_string(),
                tier: RoleTier::Tier2,
                capabilities: UnitCapabilities {
                    can_tank: true,
                    can_wield_melee: true,
                    ..UnitCapabilities::default()
                },
                previous_role: None,
            },
            CampMemberSpec {
                unit_id: "u_elf_archer".to_string(),
                species_id: "dryad".to_string(),
                tier: RoleTier::Tier2,
                capabilities: injured_archer,
                previous_role: Some(CombatRole::Ranger),
            },
            CampMemberSpec {
                unit_id: "u_goblin_minion".to_string(),
                species_id: "goblin".to_string(),
                tier: RoleTier::Tier0,
                capabilities: UnitCapabilities {
                    can_wield_melee: true,
                    ..UnitCapabilities::default()
                },
                previous_role: None,
            },
        ],
    );
    assert_eq!(camp.species_present.len(), 3);
    assert!(camp.distinct_permanent_roles.contains(&CombatRole::Tank));
    assert!(camp.distinct_permanent_roles.contains(&CombatRole::Ranger));
    assert_eq!(camp.injured_member_ids, vec!["u_elf_archer".to_string()]);
    assert_eq!(
        camp.member_roles["u_elf_archer"].permanent_role,
        CombatRole::Ranger
    );
    assert_eq!(
        camp.member_roles["u_goblin_minion"].permanent_role,
        CombatRole::None
    );
}

#[test]
fn species_registry_acyclic_evolution_dag_and_t4_metadata() {
    let valid_edges = vec![
        SpeciesEvolutionEdgeSpec::new("lizardfolk", "dragonkin"),
        SpeciesEvolutionEdgeSpec::new("dragonkin", "cinder_sovereign"),
    ];
    let topo = must_ok(validate_evolution_dag(&valid_edges), "valid DAG");
    assert_eq!(
        topo,
        vec![
            "lizardfolk".to_string(),
            "dragonkin".to_string(),
            "cinder_sovereign".to_string()
        ]
    );

    // Cycle rejection (3-node cycle).
    let cyclic_edges = vec![
        SpeciesEvolutionEdgeSpec::new("lizardfolk", "dragonkin"),
        SpeciesEvolutionEdgeSpec::new("dragonkin", "cinder_sovereign"),
        SpeciesEvolutionEdgeSpec::new("cinder_sovereign", "lizardfolk"),
    ];
    assert!(matches!(
        validate_evolution_dag(&cyclic_edges),
        Err(SpeciesDagError::CycleDetected { .. })
    ));

    // Self-loop rejection.
    let self_loop = vec![SpeciesEvolutionEdgeSpec::new("slime", "slime")];
    assert!(matches!(
        validate_evolution_dag(&self_loop),
        Err(SpeciesDagError::CycleDetected { .. })
    ));

    // T4 unique-seat metadata validation.
    let mut table = SpeciesMetadataTable::new();
    let invalid_t4 = SpeciesEvolutionMeta {
        species_id: "cinder_sovereign".to_string(),
        tier: 4,
        is_t4_unique_seat: true,
        unique_seat_key: None,
        body_size: BodySizeClass::Huge,
        min_clearance_mm: 5000,
        required_habitats: vec!["cinder_caldera".to_string()],
        required_naming_tier: NamingRightsTier::HighTierSovereign,
        required_jurisdiction: Some("cinder_march".to_string()),
    };
    assert!(matches!(
        table.insert(invalid_t4),
        Err(SpeciesDagError::InvalidT4UniqueSeat { .. })
    ));

    let valid_t4 = SpeciesEvolutionMeta {
        species_id: "cinder_sovereign".to_string(),
        tier: 4,
        is_t4_unique_seat: true,
        unique_seat_key: Some("seat_t4_cinder_sovereign".to_string()),
        body_size: BodySizeClass::Huge,
        min_clearance_mm: 5000,
        required_habitats: vec!["cinder_caldera".to_string()],
        required_naming_tier: NamingRightsTier::HighTierSovereign,
        required_jurisdiction: Some("cinder_march".to_string()),
    };
    must_ok(table.insert(valid_t4), "insert valid T4 metadata");
    assert!(table.is_t4_unique_seat("cinder_sovereign"));
}

#[test]
fn preview_evolution_zero_mutation_and_commit_evolution_six_gates() {
    let graph = build_cinder_graph();
    let mut auth = AllowListNamingAuthority::new();
    auth.allow_namer("archon_valen");

    let mut state = EvolutionWorldState::new();
    state.register_target(EvolutionTarget::new("ent_drake_a", "dragonkin"));
    state.grant_catalyst("ent_drake_a", "crown_shard", 1);

    let base_req = make_t4_request("ent_drake_a", "Pyraxis", 12, 500);

    // 1. preview_evolution is strictly read-only (zero mutation).
    let before = state.clone();
    let preview = must_ok(
        preview_evolution(&graph, &auth, &state, &base_req),
        "valid preview",
    );
    assert_eq!(preview.validated_gates.len(), 6);
    assert_eq!(preview.catalyst_to_consume, 1);
    assert_eq!(
        preview.seat_to_claim.as_deref(),
        Some("seat_t4_cinder_sovereign")
    );
    assert_eq!(state, before, "preview_evolution must not mutate state");

    // 2. Gate (a): wrong jurisdiction rejected with zero mutation.
    let mut bad_jur = base_req.clone();
    bad_jur.naming.namer_jurisdiction = "harbor_ward".to_string();
    assert!(matches!(
        commit_evolution(&graph, &auth, &mut state, &bad_jur),
        Err(EvolutionError::NamingJurisdictionDenied { .. })
    ));
    assert_eq!(state, before);

    // 3. Gate (b): out of range rejected with zero mutation.
    let mut bad_dist = base_req.clone();
    bad_dist.proximity.distance_mm = 7500;
    assert!(matches!(
        commit_evolution(&graph, &auth, &mut state, &bad_dist),
        Err(EvolutionError::OutOfRange { .. })
    ));
    assert_eq!(state, before);

    // 4. Gate (c): missing witness/evidence rejected with zero mutation.
    let mut bad_ev = base_req.clone();
    bad_ev.evidence.witness_ids = vec!["witness_kael".to_string()];
    assert!(matches!(
        commit_evolution(&graph, &auth, &mut state, &bad_ev),
        Err(EvolutionError::InsufficientEvidence { .. })
    ));
    assert_eq!(state, before);

    // 5. Gate (d): insufficient catalyst rejected with zero mutation.
    let mut bad_cat = base_req.clone();
    bad_cat.catalyst.required_qty = 2;
    assert!(matches!(
        commit_evolution(&graph, &auth, &mut state, &bad_cat),
        Err(EvolutionError::CatalystUnavailable { .. })
    ));
    assert_eq!(state, before);

    // 6. Gate (f): body-fit clearance denied with zero mutation.
    let mut bad_fit = base_req.clone();
    bad_fit.body_fit.available_clearance_mm = 2200;
    assert!(matches!(
        commit_evolution(&graph, &auth, &mut state, &bad_fit),
        Err(EvolutionError::BodyFitClearanceDenied { .. })
    ));
    assert_eq!(state, before);

    // 7. Valid atomic commit succeeds, consumes catalyst, claims T4 seat, updates species.
    let receipt = must_ok(
        commit_evolution(&graph, &auth, &mut state, &base_req),
        "valid atomic commit",
    );
    assert_eq!(receipt.new_species, "cinder_sovereign");
    assert_eq!(receipt.consumed_catalyst_qty, 1);
    assert_eq!(
        receipt.claimed_unique_seat.as_deref(),
        Some("seat_t4_cinder_sovereign")
    );
    assert_eq!(state.catalyst_qty("ent_drake_a", "crown_shard"), 0);
    assert_eq!(state.seat_holder("seat_t4_cinder_sovereign"), Some("ent_drake_a"));
    assert_eq!(
        state.targets["ent_drake_a"].current_species,
        "cinder_sovereign"
    );
}

#[test]
fn t4_unique_seat_contention_single_winner_loser_keeps_catalyst() {
    let graph = build_cinder_graph();
    let mut auth = AllowListNamingAuthority::new();
    auth.allow_namer("archon_valen");

    let mut state = EvolutionWorldState::new();
    state.register_target(EvolutionTarget::new("contender_a", "dragonkin"));
    state.register_target(EvolutionTarget::new("contender_b", "dragonkin"));
    state.grant_catalyst("contender_a", "crown_shard", 1);
    state.grant_catalyst("contender_b", "crown_shard", 1);

    let req_a = make_t4_request("contender_a", "IgnisRex", 20, 900);
    let req_b = make_t4_request("contender_b", "CinderVex", 20, 901);

    let win = must_ok(
        commit_evolution(&graph, &auth, &mut state, &req_a),
        "contender_a wins unique seat",
    );
    assert_eq!(win.entity_id, "contender_a");
    assert_eq!(state.catalyst_qty("contender_a", "crown_shard"), 0);

    // Contender B loses cleanly with zero catalyst loss and unchanged species.
    let lose = commit_evolution(&graph, &auth, &mut state, &req_b);
    assert_eq!(
        lose,
        Err(EvolutionError::UniqueSeatOccupied {
            seat_key: "seat_t4_cinder_sovereign".to_string(),
            holder_entity_id: "contender_a".to_string(),
        })
    );
    assert_eq!(state.catalyst_qty("contender_b", "crown_shard"), 1);
    assert_eq!(state.targets["contender_b"].current_species, "dragonkin");
    assert_eq!(
        state.seat_holder("seat_t4_cinder_sovereign"),
        Some("contender_a")
    );
}

#[test]
fn growth_curves_temporary_form_overlay_expiry_restore_and_injury_safety() {
    let curve = GrowthCurve::standard("wolf");
    let mut creature = must_ok(
        CreatureGrowthState::new("wild_wolf_07", "wolf", CombatRole::Ranger, 100),
        "create growth state",
    );

    // Apply temporary lunar overlay (active on ticks 100..250).
    must_ok(
        creature.apply_temporary_overlay("lunar_berserk", 100, 250, 1250),
        "apply temporary form overlay",
    );
    assert_eq!(creature.effective_form_id(200), "lunar_berserk");
    assert_eq!(creature.base_species_id, "wolf");

    // Apply temporary injury (50% XP attenuation until tick 300).
    must_ok(
        creature.apply_injury(GrowthInjuryRecord {
            injury_id: "leg_sprain".to_string(),
            severity_bps: 5_000,
            expires_at_tick: Some(300),
        }),
        "apply injury",
    );

    // Advance to tick 200 (overlay still active, injury halves 200 raw XP -> 100 XP).
    let r1 = must_ok(creature.advance_to_tick(&curve, 200, 200), "advance to 200");
    assert_eq!(r1.active_form_id, "lunar_berserk");
    assert_eq!(r1.xp_gained, 100);
    assert_eq!(r1.stage, MaturityStage::Adolescent);
    assert_eq!(r1.permanent_role, CombatRole::Ranger);
    assert_eq!(r1.base_species_id, "wolf");
    assert!(r1.restored_from_overlay.is_none());

    // Advance to tick 250 (exact overlay expiry restores base_species_id == "wolf").
    let r2 = must_ok(creature.advance_to_tick(&curve, 250, 100), "advance to 250");
    assert_eq!(r2.active_form_id, "wolf");
    assert_eq!(r2.base_species_id, "wolf");
    assert_eq!(r2.restored_from_overlay.as_deref(), Some("lunar_berserk"));
    assert!(creature.temporary_overlay.is_none());
    assert_eq!(r2.permanent_role, CombatRole::Ranger);

    // Advance to tick 300 (injury clears, full XP gained, reaches Adult).
    let r3 = must_ok(creature.advance_to_tick(&curve, 300, 200), "advance to 300");
    assert_eq!(r3.cleared_injuries, vec!["leg_sprain".to_string()]);
    assert_eq!(r3.xp_gained, 200);
    assert_eq!(r3.total_xp, 350);
    assert_eq!(r3.stage, MaturityStage::Adult);
    assert_eq!(r3.permanent_role, CombatRole::Ranger);

    // Non-monotonic tick rejected cleanly.
    assert!(matches!(
        creature.advance_to_tick(&curve, 299, 10),
        Err(GrowthError::NonMonotonicTick { .. })
    ));

    // Dormant 0-day advance is idempotent.
    let before_dormant = creature.clone();
    let r4 = must_ok(
        creature.advance_dormant_days(&curve, 0, 50, 1440),
        "zero-day dormant advance",
    );
    assert_eq!(r4.xp_gained, 0);
    assert_eq!(creature, before_dormant);
}
