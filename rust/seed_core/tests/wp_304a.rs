//! Acceptance test suite for M3 Wave 304 Seat 304A:
//! NPC Personality (backward compatibility), Episodic Memory & Witness Gating,
//! Rumor Evidence Chains (loop deduplication, hop attenuation, firsthand correction),
//! and Directional Relationships with Nested LIFO Savepoints.

use seed_core::INSTALLED_TICKETS;
use seed_core::memory::{
    Evidence, EvidenceVisibility, MemoryKey, MemorySavepointError, MemoryStore, WitnessContext,
    WitnessRejectReason,
};
use seed_core::personality::{
    AffinityStore, HabitFlags, NpcPersonalityRecord, PersonalityProfile,
};
use seed_core::relationships::{RelationshipEdge, RelationshipError, RelationshipGraph};
use seed_core::rumor::{RumorError, RumorNetwork, RumorRelayOutcome};
use std::fmt::Debug;

fn must_ok<T, E: Debug>(res: Result<T, E>, ctx: &str) -> T {
    match res {
        Ok(val) => val,
        Err(err) => panic!("{ctx}: unexpected Err({err:?})"),
    }
}

fn must_some<T>(opt: Option<T>, ctx: &str) -> T {
    match opt {
        Some(val) => val,
        None => panic!("{ctx}: expected Some, got None"),
    }
}

fn direct_evidence(origin: &str, observer: &str, place: &str, tick: u64, confidence: f64) -> Evidence {
    Evidence {
        origin: origin.to_string(),
        observer: observer.to_string(),
        place: place.to_string(),
        tick,
        visibility: EvidenceVisibility::DirectSight,
        confidence,
        hop: 0,
        parent: None,
    }
}

fn valid_ctx(world: &str) -> WitnessContext {
    WitnessContext {
        observer_world: world.to_string(),
        event_world: world.to_string(),
        observer_alive: true,
        line_of_sight_clear: true,
        source_secret: false,
    }
}

#[test]
fn ticket_304a_is_registered_by_build_rs() {
    assert!(
        INSTALLED_TICKETS.contains(&"304A"),
        "build.rs must auto-register 304A when memory.rs, rumor.rs, and relationships.rs exist"
    );
}

#[test]
fn personality_preserves_existing_api_and_adds_304a_extensions() {
    let profile = PersonalityProfile::new(0.2, 0.8, 0.6, 0.7, 0.3, 0.9, 0.85);
    assert!(profile.is_valid());
    assert!(profile.rumor_skepticism() > 0.5);
    assert!(profile.gossip_propensity() > 0.5);
    assert!(profile.memory_retention_factor() > 0.9);

    let mut record = NpcPersonalityRecord::new(
        "world_cinder",
        "npc_warden_01",
        profile,
        HabitFlags {
            diurnal: true,
            ..HabitFlags::default()
        },
    );
    record.push_trait_tag("watchful");
    record.push_trait_tag("watchful");
    assert_eq!(record.trait_tags, vec!["watchful".to_string()]);

    let mut legacy_store = AffinityStore::new();
    let sp = legacy_store.create_savepoint();
    must_ok(
        legacy_store.adjust("npc_warden_01", "player_1", 0.4, 0.0, 0.5, 10, Some("helped")),
        "legacy AffinityStore::adjust must remain intact",
    );
    must_ok(
        legacy_store.rollback_to_savepoint(sp),
        "legacy AffinityStore::rollback_to_savepoint must remain intact",
    );
    assert!(legacy_store.is_empty());
}

#[test]
fn memory_store_rejects_wall_cross_world_secret_dead_and_invalid_confidence() {
    let mut store = MemoryStore::new();
    let key = MemoryKey::new("world_cinder", "npc_guard", "actor_thief", "vault_theft");
    let ev = direct_evidence("npc_guard", "npc_guard", "vault_hall", 100, 0.95);

    // 1. Behind wall (occluded line of sight).
    let mut wall_ctx = valid_ctx("world_cinder");
    wall_ctx.line_of_sight_clear = false;
    assert_eq!(
        store.record_witness(key.clone(), ev.clone(), &wall_ctx),
        Err(WitnessRejectReason::OccludedWall)
    );
    let mut wall_ev = ev.clone();
    wall_ev.visibility = EvidenceVisibility::OccludedBehindWall;
    assert_eq!(
        store.record_witness(key.clone(), wall_ev, &valid_ctx("world_cinder")),
        Err(WitnessRejectReason::OccludedWall)
    );

    // 2. Cross-world observer.
    let mut cross_ctx = valid_ctx("world_cinder");
    cross_ctx.observer_world = "world_ashen_echo".to_string();
    assert_eq!(
        store.record_witness(key.clone(), ev.clone(), &cross_ctx),
        Err(WitnessRejectReason::CrossWorld)
    );

    // 3. Secret source.
    let mut secret_ctx = valid_ctx("world_cinder");
    secret_ctx.source_secret = true;
    assert_eq!(
        store.record_witness(key.clone(), ev.clone(), &secret_ctx),
        Err(WitnessRejectReason::SecretSource)
    );

    // 4. Dead observer.
    let mut dead_ctx = valid_ctx("world_cinder");
    dead_ctx.observer_alive = false;
    assert_eq!(
        store.record_witness(key.clone(), ev.clone(), &dead_ctx),
        Err(WitnessRejectReason::DeadObserver)
    );

    // 5. Invalid confidence.
    let mut bad_conf_ev = ev.clone();
    bad_conf_ev.confidence = 0.0;
    assert_eq!(
        store.record_witness(key.clone(), bad_conf_ev, &valid_ctx("world_cinder")),
        Err(WitnessRejectReason::InvalidConfidence)
    );

    // Zero fabricated witnesses stored.
    assert!(store.is_empty());
    assert!(store.verify_index_integrity());

    // Valid witness succeeds.
    must_ok(
        store.record_witness(key.clone(), ev, &valid_ctx("world_cinder")),
        "valid witness must succeed",
    );
    assert_eq!(store.len(), 1);
    assert!(store.verify_index_integrity());
}

#[test]
fn memory_store_decay_forgetting_and_lifo_savepoint_rollback() {
    let mut store = MemoryStore::new();
    let k1 = MemoryKey::new("world_cinder", "npc_baker", "player_1", "bought_bread");
    let k2 = MemoryKey::new("world_cinder", "npc_baker", "player_1", "saved_bakery");
    must_ok(
        store.record_witness(
            k1.clone(),
            direct_evidence("npc_baker", "npc_baker", "market", 0, 0.20),
            &valid_ctx("world_cinder"),
        ),
        "record k1",
    );
    must_ok(
        store.record_witness(
            k2.clone(),
            direct_evidence("npc_baker", "npc_baker", "market", 0, 0.90),
            &valid_ctx("world_cinder"),
        ),
        "record k2",
    );

    let baseline_json = must_ok(store.canonical_state_json(), "baseline canonical json");
    store.push_savepoint();

    // After 100 ticks with half-life 100, confidences halve to 0.10 and 0.45.
    // Threshold 0.15 forgets k1 while keeping k2.
    let forgotten = store.decay_and_forget(100, 100, 0.15);
    assert_eq!(forgotten, 1);
    assert!(store.get(&k1).is_none());
    let kept = must_some(store.get(&k2), "k2 must remain");
    assert!((kept.confidence - 0.45).abs() < 1e-9);
    assert!(store.verify_index_integrity());

    // Roll back restores both memories and all secondary indices bit-for-bit.
    must_ok(store.rollback_savepoint(), "rollback memory savepoint");
    let restored_json = must_ok(store.canonical_state_json(), "restored canonical json");
    assert_eq!(restored_json, baseline_json);
    assert!(store.verify_index_integrity());
    assert_eq!(
        store.rollback_savepoint(),
        Err(MemorySavepointError::NoActiveSavepoint)
    );
}

#[test]
fn rumor_abc_feedback_loop_never_self_amplifies_and_attenuates_per_hop() {
    let mut net = must_ok(RumorNetwork::with_decay_factor(0.75), "create RumorNetwork");
    let ev_a = direct_evidence("actor_a", "actor_a", "north_gate", 10, 0.875);
    must_ok(
        net.seed_firsthand("world_cinder", "gate_sabotage", ev_a),
        "seed firsthand for A",
    );

    // A -> B (hop 1, 0.875 * 0.75 = 0.65625)
    let r_ab = must_ok(
        net.relay("world_cinder", "actor_a", "actor_b", "actor_a", "gate_sabotage", "tavern", 20),
        "relay A -> B",
    );
    assert_eq!(
        r_ab,
        RumorRelayOutcome::Propagated {
            hop: 1,
            confidence: 0.65625
        }
    );

    // B -> C (hop 2, 0.65625 * 0.75 = 0.4921875)
    let r_bc = must_ok(
        net.relay("world_cinder", "actor_b", "actor_c", "actor_a", "gate_sabotage", "plaza", 30),
        "relay B -> C",
    );
    assert_eq!(
        r_bc,
        RumorRelayOutcome::Propagated {
            hop: 2,
            confidence: 0.4921875
        }
    );

    // C -> A feedback loop: strictly deduplicated by (origin, event), zero self-amplification.
    let r_ca = must_ok(
        net.relay("world_cinder", "actor_c", "actor_a", "actor_a", "gate_sabotage", "north_gate", 40),
        "relay C -> A",
    );
    assert_eq!(r_ca, RumorRelayOutcome::DeduplicatedSameRoot);

    // C -> B echo: also strictly deduplicated, B does not self-amplify.
    let r_cb = must_ok(
        net.relay("world_cinder", "actor_c", "actor_b", "actor_a", "gate_sabotage", "tavern", 45),
        "relay C -> B",
    );
    assert_eq!(r_cb, RumorRelayOutcome::DeduplicatedSameRoot);

    assert!((net.effective_confidence("world_cinder", "actor_a", "gate_sabotage") - 0.875).abs() < 1e-12);
    assert!((net.effective_confidence("world_cinder", "actor_b", "gate_sabotage") - 0.65625).abs() < 1e-12);
    assert!((net.effective_confidence("world_cinder", "actor_c", "gate_sabotage") - 0.4921875).abs() < 1e-12);

    // Verify hop chain metadata on C.
    let ev_c = must_some(
        net.get("world_cinder", "actor_c", "actor_a", "gate_sabotage"),
        "C evidence must exist",
    );
    assert_eq!(ev_c.hop, 2);
    assert_eq!(ev_c.parent.as_deref(), Some("actor_b"));
    assert_eq!(ev_c.visibility, EvidenceVisibility::SecondhandRumor);
}

#[test]
fn rumor_firsthand_eyewitness_correction_overrides_distorted_secondhand() {
    let mut net = must_ok(RumorNetwork::with_decay_factor(0.75), "create RumorNetwork");

    // B hears a distorted secondhand rumor originating from gossip_x.
    let false_rumor = Evidence {
        origin: "gossip_x".to_string(),
        observer: "actor_b".to_string(),
        place: "dock_tavern".to_string(),
        tick: 50,
        visibility: EvidenceVisibility::SecondhandRumor,
        confidence: 0.60,
        hop: 2,
        parent: Some("gossip_y".to_string()),
    };
    must_ok(
        net.seed_secondhand("world_cinder", "actor_b", "merchant_theft", false_rumor.clone()),
        "seed distorted rumor",
    );

    // Attempting to correct with another secondhand rumor is rejected.
    let bad_correction = net.correct_with_firsthand(
        "world_cinder",
        "actor_b",
        "merchant_theft",
        false_rumor,
    );
    assert_eq!(bad_correction, Err(RumorError::NotFirsthandEvidence));

    // B witnesses the truth firsthand -> overrides the false secondhand rumor.
    let truth = direct_evidence("actor_b", "actor_b", "dock_warehouse", 75, 0.98);
    let outcome = must_ok(
        net.correct_with_firsthand("world_cinder", "actor_b", "merchant_theft", truth),
        "firsthand correction must succeed",
    );
    assert_eq!(outcome.overridden_secondhand_count, 1);
    assert_eq!(outcome.active_evidence.visibility, EvidenceVisibility::DirectSight);
    assert_eq!(outcome.active_evidence.hop, 0);
    assert!(net.get("world_cinder", "actor_b", "gossip_x", "merchant_theft").is_none());
    assert_eq!(
        net.evidence_for_event("world_cinder", "actor_b", "merchant_theft").len(),
        1
    );
    assert!((net.effective_confidence("world_cinder", "actor_b", "merchant_theft") - 0.98).abs() < 1e-12);
}

#[test]
fn relationships_directional_asymmetry_and_nested_lifo_savepoint_rollback() {
    let mut graph = RelationshipGraph::new();

    // Directional asymmetry: (world_cinder, A) -> B != (world_cinder, B) -> A.
    must_ok(
        graph.apply_delta(
            "world_cinder",
            "npc_a",
            "npc_b",
            0.65,
            0.80,
            0.05,
            Some("ev:npc_a:rescue:npc_a:0"),
            100,
        ),
        "apply A -> B",
    );
    must_ok(
        graph.apply_delta(
            "world_cinder",
            "npc_b",
            "npc_a",
            -0.30,
            0.15,
            0.70,
            Some("ev:npc_b:intimidate:npc_b:0"),
            101,
        ),
        "apply B -> A",
    );

    let ab = must_some(graph.get("world_cinder", "npc_a", "npc_b"), "A -> B");
    let ba = must_some(graph.get("world_cinder", "npc_b", "npc_a"), "B -> A");
    assert_ne!(ab, ba);
    assert!((ab.affinity - 0.65).abs() < 1e-12);
    assert!((ba.affinity - (-0.30)).abs() < 1e-12);
    assert!((ba.fear - 0.70).abs() < 1e-12);
    assert!(graph.get("world_other", "npc_a", "npc_b").is_none());
    assert!(graph.verify_index_integrity());

    // Capture exact bit-for-bit state before outer savepoint sp0.
    let snap0_graph = graph.clone();
    let snap0_json = must_ok(graph.canonical_state_json(), "snap0 json");
    let sp0 = graph.push_savepoint();
    assert_eq!(sp0, 0);

    // Mutate inside sp0: modify A -> B and add A -> C.
    must_ok(
        graph.apply_delta(
            "world_cinder",
            "npc_a",
            "npc_b",
            -0.50,
            -0.40,
            0.30,
            Some("ev:rumor:betrayal:npc_a:1"),
            200,
        ),
        "mutate A -> B in sp0",
    );
    must_ok(
        graph.set_edge(
            "world_cinder",
            "npc_a",
            "npc_c",
            RelationshipEdge {
                affinity: 0.40,
                trust: 0.50,
                fear: 0.10,
                evidence_ids: vec!["ev:shared:patrol:npc_a:0".to_string()],
                last_updated_tick: 205,
            },
        ),
        "insert A -> C in sp0",
    );
    assert!(graph.verify_index_integrity());

    // Capture exact state before nested savepoint sp1.
    let snap1_graph = graph.clone();
    let snap1_json = must_ok(graph.canonical_state_json(), "snap1 json");
    let sp1 = graph.push_savepoint();
    assert_eq!(sp1, 1);
    assert_eq!(graph.savepoint_depth(), 2);

    // Mutate inside sp1: remove B -> A and add C -> B.
    let removed = graph.remove_edge("world_cinder", "npc_b", "npc_a");
    assert!(removed.is_some());
    must_ok(
        graph.apply_delta(
            "world_cinder",
            "npc_c",
            "npc_b",
            0.25,
            0.35,
            0.0,
            Some("ev:shared:patrol:npc_c:0"),
            300,
        ),
        "insert C -> B in sp1",
    );
    assert!(graph.verify_index_integrity());

    // Roll back sp1 -> restores snap1 bit-for-bit across primary + all secondary indices.
    must_ok(graph.rollback_savepoint(), "rollback sp1");
    assert_eq!(graph.savepoint_depth(), 1);
    assert_eq!(graph, snap1_graph);
    assert_eq!(
        must_ok(graph.canonical_state_json(), "post-sp1 json"),
        snap1_json
    );
    assert!(graph.verify_index_integrity());
    assert_eq!(graph.outgoing_targets("world_cinder", "npc_a"), vec!["npc_b", "npc_c"]);
    assert_eq!(graph.incoming_owners("world_cinder", "npc_a"), vec!["npc_b"]);

    // Roll back sp0 -> restores snap0 bit-for-bit across primary + all secondary indices.
    must_ok(graph.rollback_savepoint(), "rollback sp0");
    assert_eq!(graph.savepoint_depth(), 0);
    assert_eq!(graph, snap0_graph);
    assert_eq!(
        must_ok(graph.canonical_state_json(), "post-sp0 json"),
        snap0_json
    );
    assert!(graph.verify_index_integrity());
    assert_eq!(graph.outgoing_targets("world_cinder", "npc_a"), vec!["npc_b"]);
    assert!(graph.edges_citing_evidence("ev:rumor:betrayal:npc_a:1").is_empty());
    assert!(graph.edges_citing_evidence("ev:shared:patrol:npc_a:0").is_empty());

    // Underflow on empty savepoint stack returns NoActiveSavepoint.
    assert_eq!(graph.rollback_savepoint(), Err(RelationshipError::NoActiveSavepoint));
    assert_eq!(graph.commit_savepoint(), Err(RelationshipError::NoActiveSavepoint));

    // Commit savepoint retains mutations cleanly.
    graph.push_savepoint();
    must_ok(
        graph.apply_delta("world_cinder", "npc_a", "npc_d", 0.2, 0.3, 0.0, Some("ev:trade:1"), 400),
        "insert A -> D",
    );
    must_ok(graph.commit_savepoint(), "commit sp");
    assert_eq!(graph.savepoint_depth(), 0);
    assert!(graph.get("world_cinder", "npc_a", "npc_d").is_some());
    assert!(graph.verify_index_integrity());
}
