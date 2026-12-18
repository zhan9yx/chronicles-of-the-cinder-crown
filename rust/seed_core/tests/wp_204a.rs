//! Acceptance tests for Session 0 M2 Wave 204 Seat A (`204A`):
//! - Unified session transaction engine (`session_tx.rs`, `Slice`, `TxCoordinator`)
//! - `SeedSession::prepare`, `commit`, `restore_candidate`
//! - Rejection invariants (cross-world, stale epoch, bad revision, payload conflict, save reentrancy)
//! - Duplicate command replay returning original private receipt
//! - `StatusStore` per-source serial updates/stacking/replace-stronger/independent expiry,
//!   post-restore idempotent watermark (zero double-expiry), and pure chemistry proposals
//! - `WorldEventBus` deterministic ordering & `WorldDelta` chained hash + `Audience` strict isolation
//! - Pre-frozen `EditSet` and `CompanionSeatPort` contracts

use seed_core::chemistry::{ChemistryEvent, ElementState};
use seed_core::entity::{EntityId, TargetRef};
use seed_core::event_bus::{Audience, WorldEventBus};
use seed_core::kernel::{Reject, RejectCode, Scope};
use seed_core::seed_session::SeedSession;
use seed_core::session_tx::{
    ColliderChange, Command, CompanionSeatPort, CompanionSeatReceipt, CompanionSeatReservation,
    EditBrick, EditSet, PortalChange, Principal, SessionLifecycle, Slice, StagedSlice,
    TxCoordinator,
};
use seed_core::status::{
    StackPolicy, StatusApplyOutcome, StatusDefinition, StatusRegistry, StatusStore,
    propose_statuses_from_chemistry, propose_statuses_from_chemistry_event,
};
use seed_core::world_delta::{DeltaPatch, Projection, WorldDeltaLog};
use serde_json::json;
use std::cell::RefCell;
use std::collections::BTreeMap;
use std::rc::Rc;

fn host_principal(epoch: u64) -> Principal {
    Principal::new("actor_host", "host", epoch, vec!["*".to_string()])
}

fn player_principal(actor_id: &str, epoch: u64, caps: &[&str]) -> Principal {
    Principal::new(
        actor_id,
        "player",
        epoch,
        caps.iter().map(|s| (*s).to_string()).collect(),
    )
}

fn guest_principal(actor_id: &str, epoch: u64) -> Principal {
    Principal::new(actor_id, "guest", epoch, Vec::new())
}

#[test]
fn prepare_commit_duplicate_private_receipt_and_payload_conflict() {
    let mut session = SeedSession::new_from_seed(0x204A_0001);
    let alice = player_principal("actor_alice", session.scope.epoch, &["apply_status"]);

    let cmd = Command {
        v: 1,
        scope: session.scope.clone(),
        command_id: "cmd_204a_status_01".to_string(),
        expected_rev: 0,
        kind: "apply_status".to_string(),
        body: json!({
            "entity_id": 42,
            "status_id": "warm_meal",
            "duration_ticks": 120,
            "potency": 1.0,
            "source_key": "hearth_stew"
        }),
    };

    let prepared = session
        .prepare(&alice, &cmd)
        .expect("valid command should prepare");
    assert_eq!(prepared.expected_rev, 0);
    assert_eq!(prepared.actor_id, "actor_alice");
    assert!(!prepared.read_set.is_empty());

    let receipt = session
        .commit(prepared)
        .expect("prepared command should commit");
    assert_eq!(receipt.id, "cmd_204a_status_01");
    assert_eq!(receipt.before_rev, 0);
    assert_eq!(receipt.after_rev, 1);
    assert_eq!(receipt.code, "ok");
    assert!(receipt.private_payload.is_some());
    assert_eq!(session.revision, 1);
    assert!(session
        .status_store
        .has_status(&TargetRef::Entity(EntityId(42)), "warm_meal"));

    // Duplicate command with identical (actor_id, command_id, digest) returns original private receipt.
    let prepared_dup = session
        .prepare(&alice, &cmd)
        .expect("duplicate command with same payload should prepare for replay");
    let receipt_dup = session
        .commit(prepared_dup)
        .expect("duplicate commit should return original private receipt");
    assert_eq!(receipt_dup, receipt);
    assert_eq!(session.revision, 1);

    // Same command_id with mutated payload must be rejected with PayloadConflict.
    let mut conflict_cmd = cmd.clone();
    conflict_cmd.body = json!({
        "entity_id": 42,
        "status_id": "wet",
        "duration_ticks": 60,
        "potency": 1.0,
        "source_key": "rain"
    });
    let conflict_err = session
        .prepare(&alice, &conflict_cmd)
        .expect_err("same command_id with different body must fail");
    assert_eq!(conflict_err.code, RejectCode::PayloadConflict);

    // Another actor attempting to replay Alice's command_id is rejected without leaking receipt.
    let bob = player_principal("actor_bob", session.scope.epoch, &["apply_status"]);
    let steal_err = session
        .prepare(&bob, &cmd)
        .expect_err("different actor cannot replay another actor's command_id");
    assert_eq!(steal_err.code, RejectCode::NotAuthorized);
}

#[test]
fn rejections_leave_rng_leases_world_and_events_untouched() {
    let mut session = SeedSession::new_from_seed(0x204A_0002);
    let snap_before = session
        .snapshot_json()
        .expect("baseline snapshot should serialize");

    let host = host_principal(session.scope.epoch);
    let guest = guest_principal("actor_guest", session.scope.epoch);

    // 1. Cross-world malicious command -> ScopeMismatch
    let mut cross_world_scope = session.scope.clone();
    cross_world_scope.world = "evil_other_world".to_string();
    let cross_world_cmd = Command {
        v: 1,
        scope: cross_world_scope,
        command_id: "cmd_cross_world".to_string(),
        expected_rev: 0,
        kind: "apply_status".to_string(),
        body: json!({ "entity_id": 1, "status_id": "wet" }),
    };
    assert_eq!(
        session.prepare(&host, &cross_world_cmd).unwrap_err().code,
        RejectCode::ScopeMismatch
    );

    // 2. Stale epoch -> StaleEpoch
    let stale_host = host_principal(session.scope.epoch + 99);
    let epoch_cmd = Command {
        v: 1,
        scope: session.scope.clone(),
        command_id: "cmd_stale_epoch".to_string(),
        expected_rev: 0,
        kind: "apply_status".to_string(),
        body: json!({ "entity_id": 1, "status_id": "wet" }),
    };
    assert_eq!(
        session.prepare(&stale_host, &epoch_cmd).unwrap_err().code,
        RejectCode::StaleEpoch
    );

    // 3. Bad revision -> StaleRevision
    let bad_rev_cmd = Command {
        v: 1,
        scope: session.scope.clone(),
        command_id: "cmd_bad_rev".to_string(),
        expected_rev: 7,
        kind: "apply_status".to_string(),
        body: json!({ "entity_id": 1, "status_id": "wet" }),
    };
    assert_eq!(
        session.prepare(&host, &bad_rev_cmd).unwrap_err().code,
        RejectCode::StaleRevision
    );

    // 4. Guest authority write -> NotAuthorized
    let guest_cmd = Command {
        v: 1,
        scope: session.scope.clone(),
        command_id: "cmd_guest_write".to_string(),
        expected_rev: 0,
        kind: "apply_status".to_string(),
        body: json!({ "entity_id": 1, "status_id": "wet" }),
    };
    assert_eq!(
        session.prepare(&guest, &guest_cmd).unwrap_err().code,
        RejectCode::NotAuthorized
    );

    // 5. Save-in-progress reentrancy -> Unavailable
    session
        .begin_save_guard()
        .expect("enter save guard should succeed");
    assert_eq!(
        session.prepare(&host, &bad_rev_cmd).unwrap_err().code,
        RejectCode::Unavailable
    );
    assert_eq!(
        session.restore_candidate(&snap_before).unwrap_err().code,
        RejectCode::Unavailable
    );
    session.end_save_guard();

    // 6. Mid-commit Nth step failure -> byte-for-byte identical state
    let fail_cmd = Command {
        v: 1,
        scope: session.scope.clone(),
        command_id: "cmd_mid_fail".to_string(),
        expected_rev: 0,
        kind: "atomic_multi_step_test".to_string(),
        body: json!({
            "entity_id": 1,
            "status_id": "burning",
            "fail_after_status": true
        }),
    };
    let prepared_fail = session
        .prepare(&host, &fail_cmd)
        .expect("multi-step test command should prepare");
    let commit_err = session
        .commit(prepared_fail)
        .expect_err("injected failure on step 2 must roll back");
    assert_eq!(commit_err.code, RejectCode::Unavailable);

    // Verify full snapshot is byte-for-byte identical after all rejections and rollback!
    let snap_after = session
        .snapshot_json()
        .expect("post-rejection snapshot should serialize");
    assert_eq!(snap_after, snap_before);
    assert_eq!(session.revision, 0);
    assert!(session.event_bus.is_empty());
    assert!(session.status_store.is_empty());
}

#[test]
fn restore_candidate_failure_preserves_live_session() {
    let mut live = SeedSession::new_from_seed(0x204A_0003);
    let host = host_principal(live.scope.epoch);
    let cmd = Command {
        v: 1,
        scope: live.scope.clone(),
        command_id: "cmd_before_restore".to_string(),
        expected_rev: 0,
        kind: "apply_status".to_string(),
        body: json!({ "entity_id": 9, "status_id": "wet", "duration_ticks": 50 }),
    };
    let prepared = live.prepare(&host, &cmd).expect("prepare");
    live.commit(prepared).expect("commit");
    let live_snap = live.snapshot_json().expect("live snapshot");

    // Corrupted JSON and corrupted digest must be rejected without touching `live`.
    let bad_json_err = live
        .restore_candidate("{not valid json")
        .expect_err("invalid json must fail");
    assert_eq!(bad_json_err.code, RejectCode::InvalidSchema);

    let tampered_snap = live_snap.replace("default_region", "tampered_region");
    let bad_crc_err = live
        .restore_candidate(&tampered_snap)
        .expect_err("tampered crc32 must fail");
    assert_eq!(bad_crc_err.code, RejectCode::InvalidSchema);

    // Live session remains completely intact.
    assert_eq!(live.revision, 1);
    assert_eq!(live.snapshot_json().expect("snapshot"), live_snap);

    // Valid candidate succeeds and preserves dedup + world_delta chain.
    let candidate = live
        .restore_candidate(&live_snap)
        .expect("valid snapshot should produce candidate");
    assert_eq!(candidate.revision, 1);
    assert!(candidate.world_deltas.verify_chain());
}

struct MockSlice {
    name: &'static str,
    live_bytes: Vec<u8>,
    staged_bytes: Option<Vec<u8>>,
    backup_bytes: Option<Vec<u8>>,
    fail_stage: bool,
    fail_apply: bool,
    log: Rc<RefCell<Vec<String>>>,
}

impl MockSlice {
    fn new(
        name: &'static str,
        initial: &[u8],
        fail_stage: bool,
        fail_apply: bool,
        log: Rc<RefCell<Vec<String>>>,
    ) -> Self {
        Self {
            name,
            live_bytes: initial.to_vec(),
            staged_bytes: None,
            backup_bytes: None,
            fail_stage,
            fail_apply,
            log,
        }
    }
}

impl Slice for MockSlice {
    fn name(&self) -> &'static str {
        self.name
    }

    fn capture(&self) -> Result<Vec<u8>, Reject> {
        Ok(self.live_bytes.clone())
    }

    fn validate(&self, raw: &[u8], _versions: &BTreeMap<String, u32>) -> Result<(), Reject> {
        if raw.is_empty() {
            return Err(Reject::new(RejectCode::InvalidSchema, self.name, 0, false));
        }
        Ok(())
    }

    fn stage(&mut self, raw: &[u8], _versions: &BTreeMap<String, u32>) -> Result<StagedSlice, Reject> {
        if self.fail_stage {
            return Err(Reject::new(RejectCode::Unavailable, self.name, 0, true));
        }
        self.staged_bytes = Some(raw.to_vec());
        self.log.borrow_mut().push(format!("stage:{}", self.name));
        Ok(StagedSlice {
            slice_name: self.name.to_string(),
            version: self.version(),
            raw: raw.to_vec(),
        })
    }

    fn abort(&mut self) -> Result<(), Reject> {
        self.staged_bytes = None;
        self.backup_bytes = None;
        self.log.borrow_mut().push(format!("abort:{}", self.name));
        Ok(())
    }

    fn apply(&mut self) -> Result<(), Reject> {
        if self.fail_apply {
            return Err(Reject::new(RejectCode::Unavailable, self.name, 0, true));
        }
        let next = self
            .staged_bytes
            .take()
            .ok_or_else(|| Reject::new(RejectCode::InvalidSchema, self.name, 0, false))?;
        self.backup_bytes = Some(std::mem::replace(&mut self.live_bytes, next));
        self.log.borrow_mut().push(format!("apply:{}", self.name));
        Ok(())
    }

    fn rollback(&mut self) -> Result<(), Reject> {
        if let Some(prev) = self.backup_bytes.take() {
            self.live_bytes = prev;
        }
        self.staged_bytes = None;
        self.log.borrow_mut().push(format!("rollback:{}", self.name));
        Ok(())
    }
}

#[test]
fn tx_coordinator_nth_step_failure_rolls_back_in_strict_reverse_order() {
    let log = Rc::new(RefCell::new(Vec::<String>::new()));
    let mut s1 = MockSlice::new("s1", b"orig_1", false, false, Rc::clone(&log));
    let mut s2 = MockSlice::new("s2", b"orig_2", false, false, Rc::clone(&log));
    let mut s3 = MockSlice::new("s3", b"orig_3", false, true, Rc::clone(&log));
    let mut s4 = MockSlice::new("s4", b"orig_4", false, false, Rc::clone(&log));

    let mut payloads = BTreeMap::new();
    payloads.insert("s1".to_string(), b"new_1".to_vec());
    payloads.insert("s2".to_string(), b"new_2".to_vec());
    payloads.insert("s3".to_string(), b"new_3".to_vec());
    payloads.insert("s4".to_string(), b"new_4".to_vec());
    let versions = BTreeMap::new();

    let mut coord = TxCoordinator::new();
    let mut slices: [&mut dyn Slice; 4] = [&mut s1, &mut s2, &mut s3, &mut s4];
    let err = coord
        .execute_slices(&mut slices, &payloads, &versions)
        .expect_err("step 3 apply failure must fail transaction");
    assert_eq!(err.code, RejectCode::Unavailable);
    assert!(!coord.is_busy());

    // Exact byte-for-byte restoration and zero lingering staged buffers.
    assert_eq!(s1.live_bytes, b"orig_1");
    assert_eq!(s2.live_bytes, b"orig_2");
    assert_eq!(s3.live_bytes, b"orig_3");
    assert_eq!(s4.live_bytes, b"orig_4");
    assert!(s1.staged_bytes.is_none());
    assert!(s2.staged_bytes.is_none());
    assert!(s3.staged_bytes.is_none());
    assert!(s4.staged_bytes.is_none());

    // Strict reverse-order rollback of applied (s2, s1) and reverse-order abort of unapplied (s4, s3).
    assert_eq!(
        *log.borrow(),
        vec![
            "stage:s1",
            "stage:s2",
            "stage:s3",
            "stage:s4",
            "apply:s1",
            "apply:s2",
            "rollback:s2",
            "rollback:s1",
            "abort:s4",
            "abort:s3",
        ]
    );
}

#[test]
fn status_per_source_serial_no_double_expiry_after_restore_and_chemistry_proposals() {
    let mut registry = StatusRegistry::with_builtin_rules();
    registry.register(StatusDefinition {
        id: "focus_buff".to_string(),
        stack_policy: StackPolicy::ReplaceStronger,
        max_stacks: 1,
        default_duration_ticks: 40,
        stat_mods: Vec::new(),
        tick_effects: Vec::new(),
        ambient_temp_delta_c: 0.0,
        vfx_cues: Vec::new(),
        tags: vec!["buff".to_string()],
        cancels_tags: Vec::new(),
        blocked_by_tags: Vec::new(),
    });

    let mut store = StatusStore::new();
    let hero = TargetRef::Entity(EntityId(42));

    // Per-source stacking & independent expiry
    store
        .apply_with_source(
            &registry,
            hero.clone(),
            "burning",
            10,
            Some(40),
            1.0,
            None,
            Some("src_torch".to_string()),
        )
        .expect("apply torch burning");
    store
        .apply_with_source(
            &registry,
            hero.clone(),
            "burning",
            10,
            Some(90),
            1.0,
            None,
            Some("src_brazier".to_string()),
        )
        .expect("apply brazier burning");
    // Re-applying from src_torch stacks and never shortens expires_tick (10+40=50 > 10+20=30).
    store
        .apply_with_source(
            &registry,
            hero.clone(),
            "burning",
            10,
            Some(20),
            1.0,
            None,
            Some("src_torch".to_string()),
        )
        .expect("stack torch burning");

    let active = store.query_target(&hero);
    assert_eq!(active.len(), 2);
    let torch_inst = active
        .iter()
        .find(|i| i.source_key.as_deref() == Some("src_torch"))
        .expect("torch instance");
    assert_eq!(torch_inst.stacks, 2);
    assert_eq!(torch_inst.expires_tick, 50);

    // ReplaceStronger per source
    store
        .apply_with_source(
            &registry,
            hero.clone(),
            "focus_buff",
            10,
            Some(50),
            2.0,
            None,
            Some("src_scroll".to_string()),
        )
        .expect("stronger focus");
    let weaker = store
        .apply_with_source(
            &registry,
            hero.clone(),
            "focus_buff",
            12,
            Some(50),
            1.0,
            None,
            Some("src_scroll".to_string()),
        )
        .expect("weaker focus ignored");
    assert!(matches!(weaker, StatusApplyOutcome::IgnoredWeaker { .. }));

    // Step at tick 50: src_torch expires, src_brazier survives.
    let tick50 = store.step(&registry, 50);
    assert_eq!(tick50.iter().filter(|o| o.expired).count(), 1);
    assert_eq!(store.last_step_tick(), Some(50));

    // Snapshot & restore at tick 50 -> stepping at tick 50 again must emit ZERO events (no double-expiry).
    let snap = serde_json::to_string(&store).expect("serialize status store");
    let mut restored: StatusStore = serde_json::from_str(&snap).expect("deserialize status store");
    let tick50_again = restored.step(&registry, 50);
    assert!(tick50_again.is_empty());

    // Legacy chemistry produces pure proposals without mutating StatusStore.
    let elem = ElementState {
        wet01: 0.8,
        temp_c: 20.0,
        burning: false,
        frozen: false,
        electrified: true,
    };
    let proposals = propose_statuses_from_chemistry(hero.clone(), &elem, "chem_env");
    assert_eq!(proposals.len(), 2);
    let event_props = propose_statuses_from_chemistry_event(
        hero.clone(),
        &ChemistryEvent::Frozen {
            node_id: "n1".to_string(),
        },
        "chem_event",
    );
    assert_eq!(event_props.len(), 1);
    assert_eq!(event_props[0].status_id, "frozen");
}

#[test]
fn event_bus_deterministic_ordering_and_audience_strict_isolation() {
    let mut bus = WorldEventBus::new();
    bus.push_with_meta(
        10,
        20,
        "combat",
        "hit",
        None,
        "entity:2",
        Audience::Public,
        "{}",
    );
    bus.push_with_meta(
        10,
        5,
        "status",
        "tick",
        None,
        "entity:1",
        Audience::Public,
        "{}",
    );
    bus.push_with_meta(
        10,
        5,
        "combat",
        "start",
        None,
        "entity:1",
        Audience::Private("actor_alice".to_string()),
        "{\"secret\":\"alice_only\"}",
    );
    bus.push_with_meta(
        10,
        5,
        "audit",
        "host_log",
        None,
        "host",
        Audience::Host,
        "{\"internal\":true}",
    );

    let ordered = bus.ordered_events();
    assert_eq!(ordered[0].domain, "audit");
    assert_eq!(ordered[1].domain, "combat");
    assert_eq!(ordered[2].domain, "status");
    assert_eq!(ordered[3].priority, 20);

    // Audience projection on SeedSession / WorldDeltaLog strictly isolates Public, Private(A), Private(B), Host.
    let mut session = SeedSession::new_from_seed(0x204A_0004);
    let alice = player_principal("actor_alice", session.scope.epoch, &["apply_status"]);
    let bob = player_principal("actor_bob", session.scope.epoch, &["apply_status"]);

    let cmd_a = Command {
        v: 1,
        scope: session.scope.clone(),
        command_id: "cmd_alice_1".to_string(),
        expected_rev: 0,
        kind: "apply_status".to_string(),
        body: json!({ "entity_id": 10, "status_id": "wet" }),
    };
    let p_a = session.prepare(&alice, &cmd_a).expect("prepare alice");
    session.commit(p_a).expect("commit alice");

    let cmd_b = Command {
        v: 1,
        scope: session.scope.clone(),
        command_id: "cmd_bob_1".to_string(),
        expected_rev: 1,
        kind: "apply_status".to_string(),
        body: json!({ "entity_id": 11, "status_id": "burning" }),
    };
    let p_b = session.prepare(&bob, &cmd_b).expect("prepare bob");
    session.commit(p_b).expect("commit bob");

    assert!(session.world_deltas.verify_chain());

    let pub_page = session
        .project(Audience::Public, 0)
        .expect("public projection");
    assert_eq!(pub_page.deltas.len(), 2);
    for d in &pub_page.deltas {
        assert!(d.events.iter().all(|e| e.audience == Audience::Public));
        assert!(d.patches.iter().all(|p| p.audience == Audience::Public));
    }

    let alice_page = session
        .project(Audience::Private("actor_alice".to_string()), 0)
        .expect("alice projection");
    assert_eq!(
        alice_page
            .deltas
            .iter()
            .flat_map(|d| d.events.iter())
            .count(),
        1
    );
    assert!(alice_page
        .deltas
        .iter()
        .flat_map(|d| d.events.iter())
        .all(|e| e.audience == Audience::Private("actor_alice".to_string())));

    let bob_page = session
        .project(Audience::Private("actor_bob".to_string()), 0)
        .expect("bob projection");
    assert_eq!(
        bob_page
            .deltas
            .iter()
            .flat_map(|d| d.events.iter())
            .count(),
        1
    );

    let host_page = session
        .project(Audience::Host, 0)
        .expect("host projection");
    assert_eq!(
        host_page
            .deltas
            .iter()
            .flat_map(|d| d.events.iter())
            .count(),
        2
    );
    assert!(host_page
        .deltas
        .iter()
        .flat_map(|d| d.events.iter())
        .all(|e| e.audience == Audience::Host));

    // Cursor beyond last_seq triggers ResyncRequired.
    let resync_err = session
        .project(Audience::Public, 999)
        .expect_err("future cursor must require resync");
    assert_eq!(resync_err.code, RejectCode::ResyncRequired);

    // WorldDeltaLog rejects credential leaks in public patches.
    let mut raw_log = WorldDeltaLog::new();
    let leak_err = raw_log
        .append(
            1,
            Vec::new(),
            vec![DeltaPatch {
                domain: "campaign".to_string(),
                key: "k".to_string(),
                value_json: "{\"passportId\":\"pass_123\"}".to_string(),
                audience: Audience::Public,
            }],
        )
        .expect_err("public credential leak must be rejected");
    assert_eq!(leak_err.code, RejectCode::InvalidSchema);
}

struct DummyCompanionPort {
    next_id: u64,
    active: BTreeMap<String, CompanionSeatReservation>,
}

impl CompanionSeatPort for DummyCompanionPort {
    fn reserve(
        &mut self,
        party_id: &str,
        companion_id: &str,
        seat_index: u32,
        epoch: u64,
        now_tick: u64,
        ttl_ticks: u64,
    ) -> Result<CompanionSeatReservation, Reject> {
        self.next_id += 1;
        let id = format!("cseat_{}", self.next_id);
        let res = CompanionSeatReservation {
            reservation_id: id.clone(),
            party_id: party_id.to_string(),
            companion_id: companion_id.to_string(),
            seat_index,
            epoch,
            expires_tick: now_tick.saturating_add(ttl_ticks),
        };
        self.active.insert(id, res.clone());
        Ok(res)
    }

    fn commit(
        &mut self,
        reservation_id: &str,
        expected_rev: u64,
    ) -> Result<CompanionSeatReceipt, Reject> {
        let res = self
            .active
            .remove(reservation_id)
            .ok_or_else(|| Reject::new(RejectCode::Unavailable, "companion_seat", expected_rev, false))?;
        Ok(CompanionSeatReceipt {
            reservation_id: res.reservation_id,
            party_id: res.party_id,
            companion_id: res.companion_id,
            seat_index: res.seat_index,
            committed_rev: expected_rev.saturating_add(1),
        })
    }

    fn release(&mut self, reservation_id: &str) -> Result<(), Reject> {
        self.active.remove(reservation_id);
        Ok(())
    }
}

#[test]
fn frozen_edit_set_lifecycle_and_companion_seat_port_contracts() {
    assert!(SessionLifecycle::Cold.can_transition_to(SessionLifecycle::Checking));
    assert!(SessionLifecycle::Checking.can_transition_to(SessionLifecycle::Prepared));
    assert!(SessionLifecycle::Prepared.can_transition_to(SessionLifecycle::Running));
    assert!(SessionLifecycle::Running.can_transition_to(SessionLifecycle::Quiescing));
    assert!(SessionLifecycle::Quiescing.can_transition_to(SessionLifecycle::Closed));
    assert!(!SessionLifecycle::Closed.can_transition_to(SessionLifecycle::Running));

    let edit = EditSet {
        scope: Scope::new("world_01", 0, 0, "ash_harbor", 1),
        base_rev: 4,
        rev: 5,
        bricks: vec![EditBrick {
            coord: [1, 2, 3],
            revision: 5,
            dirty_mask: 0xFF,
        }],
        collider_changes: vec![ColliderChange {
            brick: [1, 2, 3],
            change_kind: "rebuild".to_string(),
            box_count: 2,
        }],
        portal_changes: vec![PortalChange {
            portal_id: "portal_hearth_door".to_string(),
            open_state: true,
            room_a: "hall".to_string(),
            room_b: "courtyard".to_string(),
        }],
        water_revision: 12,
    };
    assert!(edit.validate().is_ok());

    let mut stale_edit = edit.clone();
    stale_edit.rev = 4;
    assert_eq!(stale_edit.validate().unwrap_err().code, RejectCode::StaleRevision);

    let mut port = DummyCompanionPort {
        next_id: 0,
        active: BTreeMap::new(),
    };
    let res = port
        .reserve("party_1", "comp_lyra", 1, 1, 100, 30)
        .expect("reserve companion seat");
    let receipt = port
        .commit(&res.reservation_id, 0)
        .expect("commit companion seat");
    assert_eq!(receipt.committed_rev, 1);
    assert!(port.release("nonexistent").is_ok());
}
