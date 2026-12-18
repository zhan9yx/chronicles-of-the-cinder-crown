//! Acceptance test suite for M3 Wave 305 Seat 305A:
//! Resident Protocol (`admit` & M1/M2 backward compatibility),
//! Resident Authority (lifecycle, immediate recruited cache invalidation on
//! disconnect/death/sweep_expired, and private receipt isolation),
//! and Resident Actions (all 5 core verbs + strict quote-vs-accept split).

use seed_core::INSTALLED_TICKETS;
use seed_core::resident_actions::{
    ActionError, InteractionOutcome, InteractionView, commit_interaction, prepare_interaction,
};
use seed_core::resident_authority::{
    AuthorityError, ResidentAuthority as AuthorityRegistry, ResidentLifecycle, ResidentRecord,
};
use seed_core::resident_protocol::{
    AdmissionError, AuthenticatedPeer, ResidentAuthority as LegacyResidentAuthority,
    ResidentEnvelope, ResidentInteractionKind, ResidentPosition, admit, admit_and_advance,
    read_resident_intent,
};
use serde_json::json;
use std::collections::BTreeMap;
use std::fmt::Debug;

fn must_ok<T, E: Debug>(res: Result<T, E>, ctx: &str) -> T {
    match res {
        Ok(val) => val,
        Err(err) => panic!("{ctx}: unexpected Err({err:?})"),
    }
}

fn origin_pos() -> ResidentPosition {
    ResidentPosition {
        x: 0.0,
        y: 0.0,
        z: 0.0,
    }
}

fn nearby_pos() -> ResidentPosition {
    ResidentPosition {
        x: 2.0,
        y: 0.0,
        z: 1.0,
    }
}

fn make_merchant(npc_id: &str) -> ResidentRecord {
    ResidentRecord::new(npc_id, "harbor_guild", nearby_pos())
        .with_stock("item_bread", 5, 12)
        .with_stock("item_lantern", 2, 40)
}

#[test]
fn ticket_305a_is_registered_by_build_rs() {
    assert!(
        INSTALLED_TICKETS.contains(&"305A"),
        "build.rs must auto-register 305A when resident_authority.rs and resident_actions.rs exist"
    );
}

#[test]
fn resident_protocol_preserves_m1_m2_backward_compatibility() {
    let raw = json!({
        "v": 1,
        "npcId": "npc_baker_01",
        "verb": "talk",
        "expectedRevision": 3,
        "optionId": "greet"
    });
    let intent = must_ok(read_resident_intent(&raw), "legacy read_resident_intent");
    assert_eq!(intent.verb, "talk");
    assert_eq!(intent.interaction_kind, ResidentInteractionKind::Chat);
    assert_eq!(intent.npc_id, "npc_baker_01");

    // Legacy M1/M2 ResidentAuthority in resident_protocol.rs remains intact.
    let mut legacy = LegacyResidentAuthority::new();
    must_ok(legacy.recruit("actor_a", "npc_baker_01", 10), "legacy recruit");
    assert_eq!(legacy.owner_of("npc_baker_01"), Some("actor_a"));
    let released = legacy.disconnect("actor_a");
    assert_eq!(released, vec!["npc_baker_01".to_string()]);
    assert!(legacy.owner_of("npc_baker_01").is_none());
}

#[test]
fn admit_rejects_spoofed_identity_non_monotonic_nonce_and_expired_quote() {
    let mut peer = AuthenticatedPeer::new("peer_alpha", "actor_alpha", 10);

    // 1. Spoofed actor identity rejected.
    let spoofed = ResidentEnvelope {
        claimed_actor_id: "actor_victim".to_string(),
        nonce: 11,
        now_tick: 100,
        quote_expires_at_tick: None,
        payload: json!({
            "v": 1,
            "npcId": "npc_merchant_01",
            "verb": "talk",
            "expectedRevision": 1
        }),
    };
    assert_eq!(
        admit(&peer, &spoofed),
        Err(AdmissionError::SpoofedIdentity {
            authenticated: "actor_alpha".to_string(),
            claimed: "actor_victim".to_string(),
        })
    );

    // 2. Non-monotonic / replayed nonce rejected.
    let replay = ResidentEnvelope {
        claimed_actor_id: "actor_alpha".to_string(),
        nonce: 10,
        now_tick: 100,
        quote_expires_at_tick: None,
        payload: json!({
            "v": 1,
            "npcId": "npc_merchant_01",
            "verb": "talk",
            "expectedRevision": 1
        }),
    };
    assert_eq!(
        admit(&peer, &replay),
        Err(AdmissionError::NonMonotonicNonce {
            last_accepted: 10,
            received: 10,
        })
    );

    // 3. Expired quote tick rejected at admission boundary.
    let expired = ResidentEnvelope {
        claimed_actor_id: "actor_alpha".to_string(),
        nonce: 11,
        now_tick: 130,
        quote_expires_at_tick: Some(130),
        payload: json!({
            "v": 1,
            "npcId": "npc_merchant_01",
            "verb": "trade",
            "expectedRevision": 1,
            "action": "accept",
            "quoteId": "q_0123456789abcdef"
        }),
    };
    assert_eq!(
        admit(&peer, &expired),
        Err(AdmissionError::QuoteExpired {
            expires_at_tick: 130,
            now_tick: 130,
        })
    );

    // 4. Valid envelope passes and advances monotonic nonce.
    let valid = ResidentEnvelope {
        claimed_actor_id: "actor_alpha".to_string(),
        nonce: 11,
        now_tick: 100,
        quote_expires_at_tick: Some(130),
        payload: json!({
            "v": 1,
            "npcId": "npc_merchant_01",
            "verb": "talk",
            "expectedRevision": 1,
            "optionId": "hello"
        }),
    };
    let intent = must_ok(admit_and_advance(&mut peer, &valid), "valid envelope must admit");
    assert_eq!(intent.verb, "talk");
    assert_eq!(peer.last_accepted_nonce, 11);
}

#[test]
fn actions_support_all_five_verbs_and_strict_quote_vs_accept_split() {
    let mut authority = AuthorityRegistry::new(120);
    must_ok(
        authority.register_resident(make_merchant("npc_merchant_01")),
        "register merchant",
    );

    let peer_a = AuthenticatedPeer::new("peer_a", "actor_a", 0);
    let mut balance_a: u64 = 100;
    let mut inv_a: BTreeMap<String, u64> = BTreeMap::new();

    // 1. talk
    let talk_intent = must_ok(
        read_resident_intent(&json!({
            "v": 1,
            "npcId": "npc_merchant_01",
            "verb": "talk",
            "expectedRevision": 1,
            "optionId": "ask_prices"
        })),
        "talk intent",
    );
    let (talk_out, talk_rcpt) = must_ok(
        commit_interaction(
            &mut authority,
            &peer_a,
            "actor_a",
            "adventurers",
            origin_pos(),
            &mut balance_a,
            &mut inv_a,
            100,
            true,
            &talk_intent,
        ),
        "commit talk",
    );
    assert!(matches!(talk_out, InteractionOutcome::TalkReady { .. }));
    assert_eq!(talk_rcpt.recipient_peer_id, "peer_a");

    // 2. trade: QuoteRequest does NOT mutate balance or inventory.
    let quote_intent = must_ok(
        read_resident_intent(&json!({
            "v": 1,
            "npcId": "npc_merchant_01",
            "verb": "trade",
            "expectedRevision": 1,
            "action": "quote",
            "itemId": "item_bread",
            "side": "buy",
            "quantity": 2
        })),
        "quote intent",
    );
    let (quote_out, quote_rcpt) = must_ok(
        commit_interaction(
            &mut authority,
            &peer_a,
            "actor_a",
            "adventurers",
            origin_pos(),
            &mut balance_a,
            &mut inv_a,
            105,
            true,
            &quote_intent,
        ),
        "commit quote",
    );
    let quote = match quote_out {
        InteractionOutcome::QuoteIssued { quote, .. } => quote,
        other => panic!("expected QuoteIssued, got {other:?}"),
    };
    assert_eq!(quote.total_price_cp, 24);
    assert_eq!(quote.expires_at_tick, 135);
    assert_eq!(balance_a, 100, "quote must not mutate actor balance");
    assert!(inv_a.is_empty(), "quote must not mutate actor inventory");
    assert_eq!(
        authority.resident("npc_merchant_01").and_then(|r| r.inventory.get("item_bread")).copied(),
        Some(5),
        "quote must not mutate merchant stock"
    );
    assert_eq!(quote_rcpt.recipient_peer_id, "peer_a");

    // Expired accept is rejected without mutating state.
    let accept_intent = must_ok(
        read_resident_intent(&json!({
            "v": 1,
            "npcId": "npc_merchant_01",
            "verb": "trade",
            "expectedRevision": 1,
            "action": "accept",
            "quoteId": quote.quote_id
        })),
        "accept intent",
    );
    let expired_view = InteractionView::new(
        &authority,
        peer_a.clone(),
        "adventurers",
        origin_pos(),
        balance_a,
        135,
    );
    assert_eq!(
        prepare_interaction(&expired_view, &accept_intent),
        Err(ActionError::QuoteExpired {
            quote_id: quote.quote_id.clone(),
            expires_at_tick: 135,
            now_tick: 135,
        })
    );

    // Non-owner cannot accept peer_a's quote.
    let peer_b = AuthenticatedPeer::new("peer_b", "actor_b", 0);
    let other_view = InteractionView::new(
        &authority,
        peer_b,
        "adventurers",
        origin_pos(),
        500,
        110,
    );
    assert_eq!(
        prepare_interaction(&other_view, &accept_intent),
        Err(ActionError::QuoteOwnerMismatch {
            quote_id: quote.quote_id.clone(),
        })
    );

    // Valid AcceptQuote commits atomically.
    let (accept_out, accept_rcpt) = must_ok(
        commit_interaction(
            &mut authority,
            &peer_a,
            "actor_a",
            "adventurers",
            origin_pos(),
            &mut balance_a,
            &mut inv_a,
            110,
            true,
            &accept_intent,
        ),
        "commit accept",
    );
    assert!(matches!(accept_out, InteractionOutcome::TradeAcceptReady { .. }));
    assert_eq!(balance_a, 76);
    assert_eq!(inv_a.get("item_bread").copied(), Some(2));
    assert_eq!(
        authority.resident("npc_merchant_01").and_then(|r| r.inventory.get("item_bread")).copied(),
        Some(3)
    );
    assert_eq!(accept_rcpt.balance_delta_cp, -24);

    // 3. recruit (revision is now 2 after trade accept)
    let recruit_intent = must_ok(
        read_resident_intent(&json!({
            "v": 1,
            "npcId": "npc_merchant_01",
            "verb": "recruit",
            "expectedRevision": 2
        })),
        "recruit intent",
    );
    let (rec_out, _) = must_ok(
        commit_interaction(
            &mut authority,
            &peer_a,
            "actor_a",
            "adventurers",
            origin_pos(),
            &mut balance_a,
            &mut inv_a,
            115,
            true,
            &recruit_intent,
        ),
        "commit recruit",
    );
    assert!(matches!(rec_out, InteractionOutcome::RecruitReady { .. }));
    assert_eq!(authority.owner_of("npc_merchant_01"), Some("actor_a"));

    // 4. leave (revision is now 3 after recruit)
    let leave_intent = must_ok(
        read_resident_intent(&json!({
            "v": 1,
            "npcId": "npc_merchant_01",
            "verb": "leave",
            "expectedRevision": 3
        })),
        "leave intent",
    );
    let (leave_out, _) = must_ok(
        commit_interaction(
            &mut authority,
            &peer_a,
            "actor_a",
            "adventurers",
            origin_pos(),
            &mut balance_a,
            &mut inv_a,
            120,
            true,
            &leave_intent,
        ),
        "commit leave",
    );
    assert!(matches!(leave_out, InteractionOutcome::LeaveReady { .. }));
    assert!(authority.owner_of("npc_merchant_01").is_none());

    // 5. fight (revision is now 4 after leave)
    let fight_intent = must_ok(
        read_resident_intent(&json!({
            "v": 1,
            "npcId": "npc_merchant_01",
            "verb": "fight",
            "expectedRevision": 4
        })),
        "fight intent",
    );
    let (fight_out, _) = must_ok(
        commit_interaction(
            &mut authority,
            &peer_a,
            "actor_a",
            "adventurers",
            origin_pos(),
            &mut balance_a,
            &mut inv_a,
            125,
            true,
            &fight_intent,
        ),
        "commit fight",
    );
    assert!(matches!(fight_out, InteractionOutcome::FightReady { .. }));
}

#[test]
fn authority_immediately_invalidates_recruited_cache_on_disconnect_death_and_sweep() {
    let mut authority = AuthorityRegistry::new(50);
    must_ok(
        authority.register_resident(make_merchant("npc_scout_1")),
        "register scout 1",
    );
    must_ok(
        authority.register_resident(make_merchant("npc_scout_2")),
        "register scout 2",
    );
    must_ok(
        authority.register_resident(make_merchant("npc_scout_3")),
        "register scout 3",
    );

    must_ok(authority.recruit("actor_1", "npc_scout_1", 10), "recruit 1");
    must_ok(authority.recruit("actor_2", "npc_scout_2", 10), "recruit 2");
    must_ok(authority.recruit("actor_3", "npc_scout_3", 10), "recruit 3");
    assert_eq!(authority.recruited_cache_len(), 3);

    // 1. Disconnect immediately invalidates recruited cache.
    let disc = authority.disconnect("actor_1");
    assert_eq!(disc.released_npcs, vec!["npc_scout_1".to_string()]);
    assert!(authority.owner_of("npc_scout_1").is_none());
    assert!(authority.recruited_for_actor("actor_1").is_empty());

    // 2. Death immediately invalidates recruited cache and blocks further interactions.
    let death = authority.death("npc_scout_2");
    assert_eq!(death.released_npcs, vec!["npc_scout_2".to_string()]);
    assert!(authority.owner_of("npc_scout_2").is_none());
    assert!(authority.recruited_for_actor("actor_2").is_empty());
    authority.heartbeat("actor_2", 30);

    let peer_2 = AuthenticatedPeer::new("peer_2", "actor_2", 0);
    let dead_talk = must_ok(
        read_resident_intent(&json!({
            "v": 1,
            "npcId": "npc_scout_2",
            "verb": "talk",
            "expectedRevision": 3
        })),
        "dead talk intent",
    );
    let dead_view = InteractionView::new(&authority, peer_2, "adventurers", origin_pos(), 50, 30);
    assert_eq!(
        prepare_interaction(&dead_view, &dead_talk),
        Err(ActionError::ResidentUnavailable {
            npc_id: "npc_scout_2".to_string(),
            lifecycle: ResidentLifecycle::Dead,
        })
    );

    // 3. sweep_expired(now_tick) immediately invalidates timed-out actor_3 recruited cache.
    let swept = authority.sweep_expired(60);
    assert_eq!(swept.expired_actors, vec!["actor_3".to_string()]);
    assert_eq!(swept.released_npcs, vec!["npc_scout_3".to_string()]);
    assert_eq!(authority.recruited_cache_len(), 0);
}

#[test]
fn private_receipts_are_strictly_isolated_to_requester_peer_only() {
    let mut authority = AuthorityRegistry::new(120);
    must_ok(
        authority.register_resident(make_merchant("npc_broker_01")),
        "register broker",
    );

    let peer_a = AuthenticatedPeer::new("peer_a", "actor_a", 0);
    let mut bal_a = 200u64;
    let mut inv_a = BTreeMap::new();
    let quote_intent = must_ok(
        read_resident_intent(&json!({
            "v": 1,
            "npcId": "npc_broker_01",
            "verb": "trade",
            "expectedRevision": 1,
            "action": "quote",
            "itemId": "item_lantern",
            "side": "buy",
            "quantity": 1
        })),
        "quote intent",
    );

    let (_, rcpt) = must_ok(
        commit_interaction(
            &mut authority,
            &peer_a,
            "actor_a",
            "adventurers",
            origin_pos(),
            &mut bal_a,
            &mut inv_a,
            200,
            true,
            &quote_intent,
        ),
        "commit quote",
    );

    assert_eq!(authority.peek_private_receipts("peer_a").len(), 1);
    assert!(
        authority.peek_private_receipts("peer_b").is_empty(),
        "private receipts must never leak to bystander peer_b"
    );

    // Resend works for owner peer_a and fails for peer_b.
    let resent = must_ok(
        authority.resend_private_receipt("peer_a", &rcpt.receipt_id),
        "owner resend must succeed",
    );
    assert_eq!(resent.receipt_id, rcpt.receipt_id);
    assert_eq!(
        authority.resend_private_receipt("peer_b", &rcpt.receipt_id),
        Err(AuthorityError::UnauthorizedReceiptAccess {
            peer_id: "peer_b".to_string(),
            receipt_id: rcpt.receipt_id,
        })
    );
}
