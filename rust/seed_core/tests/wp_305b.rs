//! Acceptance test suite for M3 Wave 305 Seat 305B:
//! 24-Seat Party, Raid Seats, Companion Single-Identity Binding & Idempotent Settlement.

use seed_core::companion::{
    CompanionError, CompanionOrder, CompanionRegistry, ResidentHealthState, ResidentPresence,
    WorldResidentRecord,
};
use seed_core::party::{
    MAX_RAID_SEATS, MAX_RAID_TEAMS, MAX_SEATS_PER_TEAM, PartyError, RaidRoster, ResidentPartyPort,
    SeatState,
};
use seed_core::raid_seats::{
    MAX_SEATS, MemberKind, RaidPartySeats, SEATS_PER_SQUAD, SQUAD_COUNT, SeatError, SeatLifecycle,
    SeatMember, reserve_slot,
};
use seed_core::session_tx::CompanionSeatPort;
use seed_core::{INSTALLED_TICKETS, REGISTERED_CORE_MODULES};

#[test]
fn ticket_305b_is_auto_registered_by_build_rs() {
    assert!(
        INSTALLED_TICKETS.contains(&"305B"),
        "build.rs must auto-register 305B when raid_seats.rs and companion.rs exist"
    );
    assert!(
        REGISTERED_CORE_MODULES.contains(&("raid_seats", "305B")),
        "raid_seats must be registered under 305B"
    );
    assert!(
        REGISTERED_CORE_MODULES.contains(&("companion", "305B")),
        "companion must be registered under 305B"
    );
}

#[test]
fn party_rs_backward_compatibility_and_commander_authorization() {
    assert_eq!(MAX_RAID_TEAMS, 4);
    assert_eq!(MAX_SEATS_PER_TEAM, 6);
    assert_eq!(MAX_RAID_SEATS, 24);
    assert_eq!(RaidRoster::squad_of_seat(0), Some((0, 0)));
    assert_eq!(RaidRoster::squad_of_seat(23), Some((3, 5)));
    assert_eq!(RaidRoster::squad_of_seat(24), None);

    let mut roster = RaidRoster::new();
    let seat_0 = match roster.reserve_seat(0, "hero_lead", 10, 20) {
        Ok(idx) => idx,
        Err(err) => panic!("reserve_seat failed: {err}"),
    };
    if let Err(err) = roster.confirm_seat(seat_0, "hero_lead", false, 12) {
        panic!("confirm_seat failed: {err}");
    }

    // Commander must be authorized from a real occupied seat.
    assert_eq!(roster.assign_commander("ghost_leader"), Err(PartyError::MemberNotFound("ghost_leader".to_string())));
    assert_eq!(roster.assign_commander("hero_lead"), Ok(seat_0));
    assert_eq!(roster.commander_seat(), Some(seat_0));
    assert_eq!(roster.commander_id(), Some("hero_lead"));

    // Disconnecting revokes active command until re-authorized.
    if let Err(err) = roster.mark_disconnected("hero_lead", 20, 30) {
        panic!("mark_disconnected failed: {err}");
    }
    assert_eq!(roster.commander_id(), None);
    assert_eq!(roster.reconnect_member("hero_lead", 40), Ok(seat_0));

    // Legacy JSON without commander_seat_idx still deserializes cleanly.
    let legacy_json = r#"{"seats":["Empty","Empty","Empty","Empty","Empty","Empty","Empty","Empty","Empty","Empty","Empty","Empty","Empty","Empty","Empty","Empty","Empty","Empty","Empty","Empty","Empty","Empty","Empty","Empty"],"settlements":{}}"#;
    let decoded: RaidRoster = match serde_json::from_str(legacy_json) {
        Ok(r) => r,
        Err(err) => panic!("legacy RaidRoster deserialization failed: {err}"),
    };
    assert_eq!(decoded.empty_count(), 24);
    assert_eq!(decoded.commander_seat(), None);
    assert_eq!(decoded.seat(0), Some(&SeatState::Empty));

    // ResidentPartyPort trait object compatibility remains intact.
    let port: &mut dyn ResidentPartyPort = &mut roster;
    let receipt = match port.settle_raid_once("legacy_raid_01", 100) {
        Ok(r) => r,
        Err(err) => panic!("settle_raid_once failed: {err}"),
    };
    assert_eq!(receipt.active_count, 1);
    assert_eq!(
        port.settle_raid_once("legacy_raid_01", 101),
        Err(PartyError::AlreadySettled("legacy_raid_01".to_string()))
    );
}

#[test]
fn four_squads_times_six_shared_seats_and_25th_rejected() {
    assert_eq!(SQUAD_COUNT, 4);
    assert_eq!(SEATS_PER_SQUAD, 6);
    assert_eq!(MAX_SEATS, 24);

    let mut seats = RaidPartySeats::new("raid_cinder_gate");
    seats.set_current_tick(100);

    // Fill all 24 seats with a single-player-complete mix: 1 player + 23 NPC companions/mercenaries.
    for idx in 0..MAX_SEATS {
        let squad = idx / SEATS_PER_SQUAD;
        let member = if idx == 0 {
            SeatMember::player("player_warden", Some(squad))
        } else if idx % 2 == 0 {
            SeatMember::npc_companion(format!("npc_comp_{idx:02}"), Some(squad), true)
        } else {
            SeatMember::npc_mercenary(format!("npc_merc_{idx:02}"), Some(squad), true)
        };
        let ticket = match reserve_slot(&mut seats, member, 50) {
            Ok(t) => t,
            Err(err) => panic!("reserve_slot failed at idx {idx}: {err}"),
        };
        assert_eq!(ticket.squad_index, squad);
        assert_eq!(ticket.slot_in_squad, idx % SEATS_PER_SQUAD);
        assert_eq!(ticket.seat_index, idx);
        if let Err(err) = seats.accept_invite(&ticket.ticket_id, true, idx != 0, 105) {
            panic!("accept_invite failed at idx {idx}: {err}");
        }
    }

    assert_eq!(seats.occupied_or_reserved_count(), 24);
    assert_eq!(seats.vacant_count(), 0);
    for squad in 0..SQUAD_COUNT {
        assert_eq!(seats.squad_occupied_count(squad), 6);
    }

    // 25th reservation MUST be strictly rejected with SeatError::RaidFull.
    let overflow = reserve_slot(
        &mut seats,
        SeatMember::npc_mercenary("npc_overflow_25", None, true),
        50,
    );
    assert_eq!(overflow, Err(SeatError::RaidFull));
}

#[test]
fn full_member_lifecycle_invite_decline_follow_downed_dead_leave() {
    let mut seats = RaidPartySeats::new("raid_lifecycle");
    seats.set_current_tick(10);

    // 1. Free invite and decline releases seat cleanly.
    let declined_ticket = match reserve_slot(
        &mut seats,
        SeatMember::npc_companion("npc_reluctant", Some(0), true),
        20,
    ) {
        Ok(t) => t,
        Err(err) => panic!("reserve failed: {err}"),
    };
    assert_eq!(seats.decline_invite(&declined_ticket.ticket_id, 12), Ok(0));
    assert_eq!(seats.occupied_or_reserved_count(), 0);

    // 2. Recruitment cannot bypass individual consent (willing = false).
    let refused_ticket = match reserve_slot(
        &mut seats,
        SeatMember::npc_companion("npc_unwilling", Some(0), false),
        20,
    ) {
        Ok(t) => t,
        Err(err) => panic!("reserve failed: {err}"),
    };
    assert_eq!(
        seats.accept_invite(&refused_ticket.ticket_id, false, true, 15),
        Err(SeatError::ConsentRefused {
            member_id: "npc_unwilling".to_string()
        })
    );
    assert_eq!(seats.occupied_or_reserved_count(), 0);

    // 3. Invite -> Following -> Active -> Downed -> Injured Return -> Dead -> Leave.
    let ticket = match reserve_slot(
        &mut seats,
        SeatMember::npc_companion("npc_lyra", Some(1), true),
        30,
    ) {
        Ok(t) => t,
        Err(err) => panic!("reserve npc_lyra failed: {err}"),
    };
    let lyra_seat = match seats.accept_invite(&ticket.ticket_id, true, true, 18) {
        Ok(s) => s,
        Err(err) => panic!("accept npc_lyra failed: {err}"),
    };
    assert_eq!(lyra_seat, 6);
    assert_eq!(
        seats.find_member("npc_lyra").map(|o| &o.lifecycle),
        Some(&SeatLifecycle::Following)
    );

    assert_eq!(seats.authorize_commander("npc_lyra"), Ok(lyra_seat));
    assert_eq!(seats.commander_id(), Some("npc_lyra"));

    assert_eq!(seats.set_active("npc_lyra", 20), Ok(()));
    assert_eq!(seats.mark_downed("npc_lyra", true, 25), Ok(()));
    assert_eq!(seats.commander_id(), None);
    assert_eq!(
        seats.find_member("npc_lyra").map(|o| &o.lifecycle),
        Some(&SeatLifecycle::Downed { injured: true })
    );

    // Injured return (revive from Downed with injured flag preserved).
    assert_eq!(seats.revive_member("npc_lyra", true, 30), Ok(()));
    assert_eq!(
        seats.find_member("npc_lyra").map(|o| (&o.lifecycle, o.injured)),
        Some((&SeatLifecycle::Active, true))
    );

    // Mark Dead -> cannot revive via field recovery.
    assert_eq!(seats.mark_dead("npc_lyra", 35), Ok(()));
    assert!(matches!(
        seats.revive_member("npc_lyra", false, 36),
        Err(SeatError::InvalidTransition { .. })
    ));

    // Clean leave vacates seat and logs Left.
    assert_eq!(seats.leave_party("npc_lyra", 40), Ok(lyra_seat));
    assert_eq!(seats.find_member("npc_lyra"), None);
    assert!(
        seats
            .transition_log()
            .last()
            .map(|r| r.to_state.as_str())
            == Some("Left")
    );
}

#[test]
fn short_disconnect_hold_prevents_duplicate_recruit_and_sweeps_on_ttl_expiry() {
    let mut seats = RaidPartySeats::new("raid_hold");
    seats.set_current_tick(200);

    let t_a = match reserve_slot(&mut seats, SeatMember::player("player_a", Some(0)), 20) {
        Ok(t) => t,
        Err(err) => panic!("reserve player_a failed: {err}"),
    };
    let seat_a = match seats.accept_invite(&t_a.ticket_id, true, false, 202) {
        Ok(s) => s,
        Err(err) => panic!("accept player_a failed: {err}"),
    };

    let t_b = match reserve_slot(&mut seats, SeatMember::player("player_b", Some(0)), 20) {
        Ok(t) => t,
        Err(err) => panic!("reserve player_b failed: {err}"),
    };
    let seat_b = match seats.accept_invite(&t_b.ticket_id, true, false, 202) {
        Ok(s) => s,
        Err(err) => panic!("accept player_b failed: {err}"),
    };

    // Both enter short-disconnect hold for 60 ticks (expires at tick 270).
    assert_eq!(seats.begin_disconnect_hold("player_a", 210, 60), Ok(270));
    assert_eq!(seats.begin_disconnect_hold("player_b", 210, 60), Ok(270));

    // Duplicate recruitment while disconnected MUST be rejected.
    let dup = seats.reserve_slot_at(SeatMember::player("player_a", Some(1)), 220, 20);
    assert_eq!(
        dup,
        Err(SeatError::MemberAlreadySeated {
            member_id: "player_a".to_string(),
            seat_index: seat_a,
        })
    );

    // player_a reconnects before expiry -> retains exact seat.
    assert_eq!(seats.reconnect_from_hold("player_a", 250), Ok(seat_a));
    assert_eq!(
        seats.find_member("player_a").map(|o| &o.lifecycle),
        Some(&SeatLifecycle::Active)
    );

    // Sweep before expiry releases nothing.
    assert!(seats.sweep_expired(269).is_empty());

    // Sweep at expiry releases player_b cleanly while keeping player_a.
    let released = seats.sweep_expired(270);
    assert_eq!(released.len(), 1);
    assert_eq!(released[0].seat_index, seat_b);
    assert_eq!(released[0].member_id, "player_b");
    assert_eq!(seats.find_member("player_b"), None);
    assert_eq!(seats.find_member_seat("player_a"), Some(seat_a));
}

#[test]
fn idempotent_raid_reward_settlement_double_settlement_zero_payout() {
    let mut seats = RaidPartySeats::new("raid_reward");
    seats.set_current_tick(500);

    for (id, kind) in [
        ("player_lead", MemberKind::Player),
        ("npc_archer", MemberKind::NpcCompanion),
        ("npc_shield", MemberKind::NpcMercenary),
    ] {
        let member = SeatMember {
            member_id: id.to_string(),
            kind,
            squad_hint: Some(0),
            willing: true,
            injured: false,
        };
        let ticket = match reserve_slot(&mut seats, member, 20) {
            Ok(t) => t,
            Err(err) => panic!("reserve {id} failed: {err}"),
        };
        if let Err(err) = seats.accept_invite(&ticket.ticket_id, true, false, 505) {
            panic!("accept {id} failed: {err}");
        }
    }

    // First settlement pays 1000 units across 3 participants (334, 333, 333).
    let first = match seats.settle_raid_reward("boss_cinder_drake_01", 1000, 600) {
        Ok(p) => p,
        Err(err) => panic!("first settlement failed: {err}"),
    };
    assert!(!first.was_duplicate);
    assert_eq!(first.total_awarded_units, 1000);
    assert_eq!(first.recipient_ids.len(), 3);
    assert_eq!(first.per_member_units.values().sum::<u64>(), 1000);
    assert_eq!(seats.cumulative_awarded_units(), 1000);

    // Second settlement with the exact same settlement_id produces 0 additional payout.
    let second = match seats.settle_raid_reward("boss_cinder_drake_01", 1000, 605) {
        Ok(p) => p,
        Err(err) => panic!("second settlement failed: {err}"),
    };
    assert!(second.was_duplicate);
    assert_eq!(second.total_awarded_units, 0);
    assert!(second.per_member_units.is_empty());
    assert_eq!(seats.cumulative_awarded_units(), 1000);
}

#[test]
fn companion_single_world_resident_identity_zero_clone_and_clean_return() {
    let mut seats = RaidPartySeats::new("raid_companion_identity");
    let mut registry = CompanionRegistry::new();

    assert_eq!(
        registry.register_resident(WorldResidentRecord::new(
            "res_blacksmith_kain",
            "Kain",
            "region_ash_harbor",
            true
        )),
        Ok(())
    );
    assert_eq!(
        registry.register_resident(WorldResidentRecord::new(
            "res_hermit_sol",
            "Sol",
            "region_ash_harbor",
            false
        )),
        Ok(())
    );

    // Duplicate world resident registration is forbidden.
    assert_eq!(
        registry.register_resident(WorldResidentRecord::new(
            "res_blacksmith_kain",
            "Kain Clone",
            "region_ash_harbor",
            true
        )),
        Err(CompanionError::DuplicateResidentId(
            "res_blacksmith_kain".to_string()
        ))
    );

    // Unwilling resident cannot be recruited.
    assert_eq!(
        registry.recruit_companion("res_hermit_sol", &mut seats, Some(0), 100, 20),
        Err(CompanionError::ConsentRefused("res_hermit_sol".to_string()))
    );
    assert_eq!(seats.occupied_or_reserved_count(), 0);

    // Recruiting binds exact resident_id in-place with zero clone creation.
    let binding = match registry.recruit_companion("res_blacksmith_kain", &mut seats, Some(0), 100, 20)
    {
        Ok(b) => b,
        Err(err) => panic!("recruit_companion failed: {err}"),
    };
    assert_eq!(binding.resident_id, "res_blacksmith_kain");
    assert_eq!(registry.total_residents(), 2);
    assert_eq!(registry.party_bound_ids(), vec!["res_blacksmith_kain".to_string()]);
    assert_eq!(registry.world_pool_ids(), vec!["res_hermit_sol".to_string()]);
    assert_eq!(
        seats.find_member_seat("res_blacksmith_kain"),
        Some(binding.seat_index)
    );

    let audit = match registry.verify_single_identity_invariant() {
        Ok(a) => a,
        Err(err) => panic!("identity audit failed: {err}"),
    };
    assert_eq!(audit.total_unique_residents, 2);
    assert_eq!(audit.world_pool_count, 1);
    assert_eq!(audit.party_bound_count, 1);
    assert_eq!(audit.duplicate_clone_count, 0);

    // Hold position order updates region and seat state.
    assert_eq!(
        registry.issue_order(
            "res_blacksmith_kain",
            CompanionOrder::HoldPosition {
                region_id: "region_cinder_bridge".to_string()
            },
            &mut seats,
            110
        ),
        Ok(())
    );
    assert_eq!(
        registry
            .resident("res_blacksmith_kain")
            .map(|r| r.current_region_id.as_str()),
        Some("region_cinder_bridge")
    );

    // Health sync: Downed -> Injured (带伤归队) synchronizes both world record and raid seat.
    assert_eq!(
        registry.sync_health_state("res_blacksmith_kain", ResidentHealthState::Downed, &mut seats, 120),
        Ok(())
    );
    assert_eq!(
        seats.find_member("res_blacksmith_kain").map(|o| &o.lifecycle),
        Some(&SeatLifecycle::Downed { injured: true })
    );
    assert_eq!(
        registry.sync_health_state("res_blacksmith_kain", ResidentHealthState::Injured, &mut seats, 130),
        Ok(())
    );
    assert_eq!(
        seats.find_member("res_blacksmith_kain").map(|o| (&o.lifecycle, o.injured)),
        Some((&SeatLifecycle::Active, true))
    );

    // Dismiss returns the exact same resident_id to WorldPool with injured state preserved.
    let dismissed = match registry.dismiss_companion(
        "res_blacksmith_kain",
        &mut seats,
        Some("region_ash_harbor"),
        140,
    ) {
        Ok(d) => d,
        Err(err) => panic!("dismiss_companion failed: {err}"),
    };
    assert_eq!(dismissed.resident_id, "res_blacksmith_kain");
    assert_eq!(dismissed.vacated_seat_index, binding.seat_index);
    assert_eq!(dismissed.health_state, ResidentHealthState::Injured);
    assert_eq!(seats.occupied_or_reserved_count(), 0);
    assert_eq!(registry.total_residents(), 2);
    assert_eq!(
        registry.resident("res_blacksmith_kain").map(|r| &r.presence),
        Some(&ResidentPresence::WorldPool)
    );
}

#[test]
fn companion_seat_port_reserve_commit_release_contract() {
    let mut seats = RaidPartySeats::new("party_port_01");
    let port: &mut dyn CompanionSeatPort = &mut seats;

    let res = match port.reserve("party_port_01", "npc_scout_01", 3, 1, 50, 20) {
        Ok(r) => r,
        Err(err) => panic!("CompanionSeatPort::reserve failed: {err}"),
    };
    assert_eq!(res.seat_index, 3);
    let receipt = match port.commit(&res.reservation_id, 0) {
        Ok(r) => r,
        Err(err) => panic!("CompanionSeatPort::commit failed: {err}"),
    };
    assert_eq!(receipt.committed_rev, 1);
    assert_eq!(receipt.companion_id, "npc_scout_01");

    // Reserve and release another slot cleanly.
    let res2 = match port.reserve("party_port_01", "npc_scout_02", 4, 1, 55, 20) {
        Ok(r) => r,
        Err(err) => panic!("second reserve failed: {err}"),
    };
    assert!(port.release(&res2.reservation_id).is_ok());
    assert_eq!(seats.occupied_or_reserved_count(), 1);
}
