//! Wave 16 deterministic integration tests for collective NPC social group
//! and civic crowd behavior AI (`seed_core::npc_social_group`).

use seed_core::daily_jobs::{
    NpcProfession, NpcSchedulePhase, NpcSocialMood, SocietyWeather, WarAlert,
};
use seed_core::npc_social_group::{
    assign_tavern_hearth_seats, compute_caravan_convoy_slots, compute_raid_civilian_response,
    compute_shelter_migration, evaluate_social_clusters, propagate_social_mood,
    CaravanConvoyInput, CaravanMemberSpec, CaravanRole, RaidResponseInput, RaidResponseRole,
    ShelterDirective, ShelterMigrationInput, SocialAnchor, SocialAnchorKind, SocialClusterInput,
    SocialGroupError, SocialNpcMember, TavernGatheringInput, TavernSlotKind,
    DEFAULT_CONVOY_FLANK_OFFSET_M, DEFAULT_MIN_MUSTER_SPACING_M, DEFAULT_MIN_SHELTER_SPACING_M,
    MAX_GOSSIP_CLUSTER_SIZE, MIN_GOSSIP_CLUSTER_SIZE,
};
use std::collections::BTreeSet;
use std::f32::consts::FRAC_PI_2;

fn npc(id: &str, profession: NpcProfession, pos: [f32; 3]) -> SocialNpcMember {
    SocialNpcMember {
        actor_id: id.to_string(),
        profession,
        pos,
        mood: NpcSocialMood::Neutral,
        is_on_duty: false,
        is_exposed: true,
        injured: false,
        preferred_anchor_id: None,
    }
}

fn anchor(
    id: &str,
    kind: SocialAnchorKind,
    pos: [f32; 3],
    radius_m: f32,
    capacity: usize,
    is_covered: bool,
) -> SocialAnchor {
    SocialAnchor {
        anchor_id: id.to_string(),
        kind,
        pos,
        radius_m,
        capacity,
        facing_yaw_rad: 0.0,
        is_covered,
        is_indoor: false,
    }
}

fn dist_xz(a: [f32; 3], b: [f32; 3]) -> f32 {
    let dx = a[0] - b[0];
    let dz = a[2] - b[2];
    (dx * dx + dz * dz).sqrt()
}

fn assert_no_stacking(positions: &[[f32; 3]], min_sep_m: f32, label: &str) {
    for i in 0..positions.len() {
        for j in (i + 1)..positions.len() {
            let d = dist_xz(positions[i], positions[j]);
            assert!(
                d >= min_sep_m,
                "{label}: slots {i} and {j} stacked too closely ({d:.4}m < {min_sep_m:.4}m)"
            );
        }
    }
}

fn angle_diff_abs(a: f32, b: f32) -> f32 {
    let mut d = (a - b) % std::f32::consts::TAU;
    if d > std::f32::consts::PI {
        d -= std::f32::consts::TAU;
    }
    if d < -std::f32::consts::PI {
        d += std::f32::consts::TAU;
    }
    d.abs()
}

#[test]
fn gossip_rings_enforce_sizes_turn_taking_and_no_stacking() {
    let stall = anchor("stall_bread", SocialAnchorKind::MarketStall, [0.0, 0.0, 0.0], 1.5, 12, false);
    // 6 idle townsfolk split cleanly into [3, 3] (no orphan singleton) plus 1 on-duty guard excluded.
    let mut members = Vec::new();
    for i in 0..6 {
        let mut m = npc(&format!("folk_{i}"), NpcProfession::Townsfolk, [1.2 + i as f32 * 0.2, 0.0, 0.5]);
        if i == 0 {
            m.mood = NpcSocialMood::Cheerful;
        }
        members.push(m);
    }
    let mut guard = npc("guard_patrol", NpcProfession::Guard, [0.5, 0.0, 0.5]);
    guard.is_on_duty = true;
    members.push(guard);

    let mut wounded = npc("farmer_hurt", NpcProfession::Farmer, [0.6, 0.0, 0.6]);
    wounded.injured = true;
    members.push(wounded);

    let res_t0 = evaluate_social_clusters(&SocialClusterInput {
        members: members.clone(),
        anchors: vec![stall.clone()],
        schedule_phase: NpcSchedulePhase::Midday,
        weather: SocietyWeather::Clear,
        tick: 0,
        turn_duration_ticks: 100,
        ..SocialClusterInput::default()
    });

    assert_eq!(res_t0.clusters.len(), 2);
    assert!(res_t0.unassigned_actor_ids.contains(&"guard_patrol".to_string()));
    assert!(res_t0.unassigned_actor_ids.contains(&"farmer_hurt".to_string()));

    let mut all_positions = Vec::new();
    for cluster in &res_t0.clusters {
        assert!(
            (MIN_GOSSIP_CLUSTER_SIZE..=MAX_GOSSIP_CLUSTER_SIZE).contains(&cluster.slots.len()),
            "cluster size {} outside 2..=5",
            cluster.slots.len()
        );
        assert_eq!(cluster.listener_ids.len(), cluster.slots.len() - 1);
        let speakers: Vec<_> = cluster.slots.iter().filter(|s| s.is_speaker).collect();
        assert_eq!(speakers.len(), 1);
        assert_eq!(speakers[0].actor_id, cluster.speaker_id);
        for slot in &cluster.slots {
            all_positions.push(slot.world_pos);
            if !slot.is_speaker {
                let expected_yaw = (speakers[0].world_pos[0] - slot.world_pos[0])
                    .atan2(speakers[0].world_pos[2] - slot.world_pos[2]);
                assert!(angle_diff_abs(slot.facing_yaw_rad, expected_yaw) < 0.02);
            }
        }
    }
    assert_no_stacking(&all_positions, 0.85, "gossip concentric rings");

    // Advance tick by one turn: speaker must rotate deterministically inside each cluster.
    let res_t1 = evaluate_social_clusters(&SocialClusterInput {
        members,
        anchors: vec![stall],
        schedule_phase: NpcSchedulePhase::Midday,
        weather: SocietyWeather::Clear,
        tick: 100,
        turn_duration_ticks: 100,
        ..SocialClusterInput::default()
    });
    assert_ne!(res_t0.clusters[0].speaker_id, res_t1.clusters[0].speaker_id);
}

#[test]
fn gossip_bard_stage_mood_propagation_and_weather_raid_suppression() {
    let mut stage = anchor("stage_square", SocialAnchorKind::BardStage, [10.0, 0.0, 4.0], 2.0, 8, false);
    stage.facing_yaw_rad = FRAC_PI_2;

    let mut bard = npc("bard_lyra", NpcProfession::Bard, [10.2, 0.0, 4.1]);
    bard.mood = NpcSocialMood::Friendly;
    let l1 = npc("citizen_a", NpcProfession::Townsfolk, [11.0, 0.0, 4.0]);
    let mut l2 = npc("citizen_b", NpcProfession::Scholar, [11.5, 0.0, 3.8]);
    l2.mood = NpcSocialMood::Tired;

    let clear_res = evaluate_social_clusters(&SocialClusterInput {
        members: vec![bard.clone(), l1.clone(), l2.clone()],
        anchors: vec![stage.clone()],
        schedule_phase: NpcSchedulePhase::Evening,
        weather: SocietyWeather::Clear,
        ..SocialClusterInput::default()
    });
    assert_eq!(clear_res.clusters.len(), 1);
    let cluster = &clear_res.clusters[0];
    assert_eq!(cluster.speaker_id, "bard_lyra");
    assert_eq!(cluster.propagated_mood, NpcSocialMood::Cheerful);
    if let Some(bard_slot) = cluster.slots.iter().find(|s| s.actor_id == "bard_lyra") {
        assert!(angle_diff_abs(bard_slot.facing_yaw_rad, FRAC_PI_2) < 0.02);
    } else {
        panic!("missing bard slot");
    }
    if let Some(a_slot) = cluster.slots.iter().find(|s| s.actor_id == "citizen_a") {
        assert_eq!(a_slot.effective_mood, NpcSocialMood::Cheerful);
    }
    if let Some(b_slot) = cluster.slots.iter().find(|s| s.actor_id == "citizen_b") {
        assert_eq!(b_slot.effective_mood, NpcSocialMood::Friendly);
    }

    assert_eq!(
        propagate_social_mood(NpcSocialMood::Fearful, NpcSocialMood::Neutral, false, WarAlert::Peace),
        NpcSocialMood::Suspicious
    );
    assert_eq!(
        propagate_social_mood(NpcSocialMood::Fearful, NpcSocialMood::Neutral, false, WarAlert::Alert),
        NpcSocialMood::Fearful
    );
    assert_eq!(
        propagate_social_mood(NpcSocialMood::Cheerful, NpcSocialMood::Pained, true, WarAlert::Peace),
        NpcSocialMood::Pained
    );

    // Uncovered outdoor stage suppresses gossip during rain, ashfall, night, or raid.
    for (phase, weather, ashfall, alert) in [
        (NpcSchedulePhase::Midday, SocietyWeather::Rain, false, WarAlert::Peace),
        (NpcSchedulePhase::Midday, SocietyWeather::Clear, true, WarAlert::Peace),
        (NpcSchedulePhase::Night, SocietyWeather::Clear, false, WarAlert::Peace),
        (NpcSchedulePhase::Midday, SocietyWeather::Clear, false, WarAlert::Raid),
    ] {
        let suppressed = evaluate_social_clusters(&SocialClusterInput {
            members: vec![bard.clone(), l1.clone(), l2.clone()],
            anchors: vec![stage.clone()],
            schedule_phase: phase,
            weather,
            is_ashfall: ashfall,
            war_alert: alert,
            ..SocialClusterInput::default()
        });
        assert!(suppressed.clusters.is_empty());
        assert_eq!(suppressed.unassigned_actor_ids.len(), 3);
    }

    // Ad-hoc gossip rings form when idle citizens are far from any anchor.
    let adhoc = evaluate_social_clusters(&SocialClusterInput {
        members: vec![
            npc("peer_a", NpcProfession::Townsfolk, [40.0, 0.0, 40.0]),
            npc("peer_b", NpcProfession::Farmer, [41.5, 0.0, 40.4]),
            npc("peer_c", NpcProfession::Merchant, [40.8, 0.0, 41.2]),
        ],
        anchors: vec![stage],
        schedule_phase: NpcSchedulePhase::Morning,
        weather: SocietyWeather::Clear,
        ..SocialClusterInput::default()
    });
    assert_eq!(adhoc.clusters.len(), 1);
    assert!(adhoc.clusters[0].anchor_id.is_none());
    assert_eq!(adhoc.clusters[0].slots.len(), 3);
}

#[test]
fn tavern_hearth_and_bard_stage_assign_non_overlapping_seats_and_overflow() {
    let hearth = anchor("hearth_main", SocialAnchorKind::TavernHearth, [0.0, 0.0, 0.0], 1.4, 10, true);
    let mut stage = anchor("bard_stage_1", SocialAnchorKind::BardStage, [12.0, 0.0, 0.0], 2.0, 4, true);
    stage.facing_yaw_rad = 0.0;

    let mut members = Vec::new();
    let bard = npc("bard_orin", NpcProfession::Bard, [11.8, 0.0, 0.2]);
    members.push(bard);
    for i in 0..14 {
        members.push(npc(
            &format!("patron_{i:02}"),
            NpcProfession::Townsfolk,
            [i as f32 * 0.4, 0.0, 1.0],
        ));
    }
    let mut night_guard = npc("guard_night", NpcProfession::Guard, [5.0, 0.0, 5.0]);
    night_guard.is_on_duty = true;
    members.push(night_guard);

    // Inactive during clear midday.
    let daytime = assign_tavern_hearth_seats(&TavernGatheringInput {
        members: members.clone(),
        hearths: vec![hearth.clone(), stage.clone()],
        schedule_phase: NpcSchedulePhase::Midday,
        weather: SocietyWeather::Clear,
        ..TavernGatheringInput::default()
    });
    assert!(!daytime.is_active);
    assert!(daytime.assignments.is_empty());
    assert_eq!(daytime.on_duty_actor_ids, vec!["guard_night".to_string()]);

    // Active during Evening: 14 slots total (10 hearth + 4 stage including bard) -> 1 overflow.
    let evening = assign_tavern_hearth_seats(&TavernGatheringInput {
        members: members.clone(),
        hearths: vec![hearth.clone(), stage.clone()],
        schedule_phase: NpcSchedulePhase::Evening,
        weather: SocietyWeather::Clear,
        ring_radius_m: 1.4,
        min_spacing_m: 1.05,
        ..TavernGatheringInput::default()
    });
    assert!(evening.is_active);
    assert_eq!(evening.assignments.len(), 14);
    assert_eq!(evening.overflow_actor_ids.len(), 1);
    assert_eq!(evening.on_duty_actor_ids, vec!["guard_night".to_string()]);

    let hearth_slots: Vec<_> = evening
        .assignments
        .iter()
        .filter(|a| a.anchor_id == "hearth_main")
        .collect();
    assert_eq!(hearth_slots.len(), 10);
    assert!(hearth_slots.iter().any(|s| s.slot_kind == TavernSlotKind::SeatedHearth));
    assert!(hearth_slots.iter().any(|s| s.slot_kind == TavernSlotKind::StandingArc));

    let hearth_pos: Vec<[f32; 3]> = hearth_slots.iter().map(|s| s.world_pos).collect();
    assert_no_stacking(&hearth_pos, 0.95, "tavern hearth rings");

    let stage_slots: Vec<_> = evening
        .assignments
        .iter()
        .filter(|a| a.anchor_id == "bard_stage_1")
        .collect();
    assert_eq!(stage_slots.len(), 4);
    assert!(stage_slots
        .iter()
        .any(|s| s.actor_id == "bard_orin" && s.slot_kind == TavernSlotKind::StagePerformer));
    let stage_pos: Vec<[f32; 3]> = stage_slots.iter().map(|s| s.world_pos).collect();
    assert_no_stacking(&stage_pos, 0.95, "bard stage slots");

    // Rain during daytime also activates gathering, whereas Raid suppresses it.
    let rain_day = assign_tavern_hearth_seats(&TavernGatheringInput {
        members: members.clone(),
        hearths: vec![hearth.clone(), stage.clone()],
        schedule_phase: NpcSchedulePhase::Morning,
        weather: SocietyWeather::Rain,
        ..TavernGatheringInput::default()
    });
    assert!(rain_day.is_active);
    assert_eq!(rain_day.assignments.len(), 14);

    let raid = assign_tavern_hearth_seats(&TavernGatheringInput {
        members,
        hearths: vec![hearth, stage],
        schedule_phase: NpcSchedulePhase::Evening,
        weather: SocietyWeather::Storm,
        war_alert: WarAlert::Raid,
        ..TavernGatheringInput::default()
    });
    assert!(!raid.is_active);
    assert!(raid.assignments.is_empty());
}

#[test]
fn shelter_migration_protects_civilians_and_keeps_guards_on_cloak_patrol() {
    let awning = anchor("awning_west", SocialAnchorKind::Awning, [5.0, 0.0, 0.0], 2.0, 2, true);
    let inn = anchor("inn_hall", SocialAnchorKind::InnShelter, [20.0, 0.0, 0.0], 3.0, 2, true);

    let c1 = npc("civ_1", NpcProfession::Townsfolk, [4.0, 0.0, 0.0]);
    let c2 = npc("civ_2", NpcProfession::Merchant, [6.0, 0.0, 0.0]);
    let c3 = npc("civ_3", NpcProfession::Farmer, [7.0, 0.0, 0.0]);
    let c4 = npc("civ_4", NpcProfession::Scholar, [18.0, 0.0, 0.0]);
    let c5 = npc("civ_5", NpcProfession::Courier, [22.0, 0.0, 0.0]);
    let mut already_in = npc("inn_guest", NpcProfession::Cook, [20.0, 0.0, 0.0]);
    already_in.is_exposed = false;
    let guard_ok = npc("guard_duty", NpcProfession::Guard, [10.0, 0.0, 3.0]);
    let mut guard_hurt = npc("guard_wounded", NpcProfession::Guard, [6.5, 0.0, 0.2]);
    guard_hurt.injured = true;

    let members = vec![c1, c2, c3, c4, c5, already_in, guard_ok, guard_hurt];

    // Clear weather leaves everyone in ContinueRoutine.
    let clear = compute_shelter_migration(&ShelterMigrationInput {
        members: members.clone(),
        shelters: vec![awning.clone(), inn.clone()],
        weather: SocietyWeather::Clear,
        ..ShelterMigrationInput::default()
    });
    assert!(!clear.shelter_active);
    assert!(clear
        .assignments
        .iter()
        .all(|a| a.directive == ShelterDirective::ContinueRoutine));

    // Storm & ashfall redirect civilians and wounded guard; healthy guard keeps cloak patrol.
    for (weather, is_ashfall) in [
        (SocietyWeather::Rain, false),
        (SocietyWeather::Storm, false),
        (SocietyWeather::Clear, true),
    ] {
        let res = compute_shelter_migration(&ShelterMigrationInput {
            members: members.clone(),
            shelters: vec![awning.clone(), inn.clone()],
            weather,
            is_ashfall,
            min_spacing_m: DEFAULT_MIN_SHELTER_SPACING_M,
        });
        assert!(res.shelter_active);
        assert_eq!(res.guard_patrol_count, 1);
        assert_eq!(res.overflow_actor_ids.len(), 2);

        let guard_ord = res.assignments.iter().find(|a| a.actor_id == "guard_duty");
        assert!(matches!(
            guard_ord.map(|o| (o.directive, o.cloak_raised)),
            Some((ShelterDirective::PatrolInCloak, true))
        ));
        let indoor_ord = res.assignments.iter().find(|a| a.actor_id == "inn_guest");
        assert_eq!(indoor_ord.map(|o| o.directive), Some(ShelterDirective::AlreadySheltered));

        for shelter_id in ["awning_west", "inn_hall"] {
            let pts: Vec<[f32; 3]> = res
                .assignments
                .iter()
                .filter(|a| a.target_shelter_id.as_deref() == Some(shelter_id))
                .map(|a| a.target_pos)
                .collect();
            assert_eq!(pts.len(), 2);
            assert_no_stacking(&pts, DEFAULT_MIN_SHELTER_SPACING_M * 0.9, shelter_id);
        }
    }
}

#[test]
fn raid_response_splits_civilians_artisans_and_defenders_away_from_threat() {
    let keep = anchor("keep_vault", SocialAnchorKind::KeepShelter, [-20.0, 0.0, 0.0], 3.0, 2, true);
    let danger_awning = anchor("awning_east", SocialAnchorKind::Awning, [18.0, 0.0, 0.0], 2.0, 4, true);
    let north_gate = anchor("gate_north", SocialAnchorKind::GateMuster, [12.0, 0.0, 2.0], 2.0, 3, false);
    let plaza = anchor("plaza_center", SocialAnchorKind::PlazaMuster, [0.0, 0.0, 0.0], 2.0, 4, false);
    let shutter = anchor("shutter_smithy", SocialAnchorKind::ShopShutter, [-4.0, 0.0, 6.0], 1.5, 2, false);

    let threat = [30.0, 0.0, 0.0];
    let mut militia = BTreeSet::new();
    militia.insert("farmer_militia".to_string());

    let mut hurt_guard = npc("guard_hurt", NpcProfession::Guard, [-2.0, 0.0, 0.0]);
    hurt_guard.injured = true;

    let members = vec![
        npc("civ_a", NpcProfession::Townsfolk, [0.0, 0.0, 0.0]),
        npc("civ_b", NpcProfession::Merchant, [2.0, 0.0, 1.0]),
        npc("civ_c", NpcProfession::Scholar, [-1.0, 0.0, -1.0]),
        npc("smith_1", NpcProfession::Blacksmith, [-3.0, 0.0, 5.0]),
        npc("alch_1", NpcProfession::Alchemist, [-5.0, 0.0, 5.5]),
        npc("guard_1", NpcProfession::Guard, [4.0, 0.0, 0.0]),
        npc("guard_2", NpcProfession::Guard, [6.0, 0.0, 1.0]),
        npc("farmer_militia", NpcProfession::Farmer, [3.0, 0.0, -2.0]),
        hurt_guard,
    ];

    let peace = compute_raid_civilian_response(&RaidResponseInput {
        members: members.clone(),
        anchors: vec![keep.clone(), danger_awning.clone(), north_gate.clone(), plaza.clone(), shutter.clone()],
        war_alert: WarAlert::Peace,
        threat_origin: Some(threat),
        militia_actor_ids: militia.clone(),
        ..RaidResponseInput::default()
    });
    assert!(!peace.alert_active);
    assert!(!peace.bell_rung);
    assert!(peace.orders.iter().all(|o| o.response == RaidResponseRole::ContinueRoutine));

    let caution = compute_raid_civilian_response(&RaidResponseInput {
        members: members.clone(),
        anchors: vec![keep.clone(), danger_awning.clone(), north_gate.clone(), plaza.clone(), shutter.clone()],
        war_alert: WarAlert::Alert,
        threat_origin: Some(threat),
        militia_actor_ids: militia.clone(),
        ..RaidResponseInput::default()
    });
    assert!(caution.alert_active);
    assert!(!caution.bell_rung);
    assert!((caution.orders[0].urgency01 - 0.65).abs() < 1e-4);

    let raid = compute_raid_civilian_response(&RaidResponseInput {
        members,
        anchors: vec![keep, danger_awning, north_gate, plaza, shutter],
        war_alert: WarAlert::Raid,
        threat_origin: Some(threat),
        militia_actor_ids: militia,
        min_muster_spacing_m: DEFAULT_MIN_MUSTER_SPACING_M,
        min_shelter_spacing_m: DEFAULT_MIN_SHELTER_SPACING_M,
    });
    assert!(raid.alert_active);
    assert!(raid.bell_rung);
    assert_eq!(raid.defender_count, 3);
    assert_eq!(raid.barricade_count, 2);
    assert_eq!(raid.evacuee_count, 4);

    // Merchants and injured guards evacuate; blacksmiths/alchemists barricade; guards & militia muster.
    for id in ["civ_a", "civ_b", "civ_c", "guard_hurt"] {
        let ord = raid.orders.iter().find(|o| o.actor_id == id);
        assert_eq!(ord.map(|o| o.response), Some(RaidResponseRole::EvacuateShelter));
    }
    // Civilians should prefer safe west keep over exposed east awning closer to threat.
    let keep_evacs = raid
        .orders
        .iter()
        .filter(|o| o.target_anchor_id.as_deref() == Some("keep_vault"))
        .count();
    assert_eq!(keep_evacs, 2);

    for id in ["smith_1", "alch_1"] {
        let ord = raid.orders.iter().find(|o| o.actor_id == id);
        assert_eq!(ord.map(|o| o.response), Some(RaidResponseRole::BarricadeShop));
        assert_eq!(ord.and_then(|o| o.target_anchor_id.as_deref()), Some("shutter_smithy"));
    }

    let gate_positions: Vec<[f32; 3]> = raid
        .orders
        .iter()
        .filter(|o| o.response == RaidResponseRole::MusterDefense)
        .map(|o| {
            assert_eq!(o.target_anchor_id.as_deref(), Some("gate_north"));
            // Facing +X toward threat at x=30.
            assert!(o.safe_direction_xz[0] > 0.8);
            o.target_pos
        })
        .collect();
    assert_eq!(gate_positions.len(), 3);
    assert_no_stacking(&gate_positions, DEFAULT_MIN_MUSTER_SPACING_M * 0.9, "raid muster line");
}

#[test]
fn caravan_convoy_computes_longitudinal_flanks_elevation_and_endpoint_clearance() {
    let base_members = vec![
        CaravanMemberSpec {
            actor_id: "merch_lead".to_string(),
            profession: NpcProfession::Merchant,
            preferred_role: None,
            alive: true,
        },
        CaravanMemberSpec {
            actor_id: "driver_a".to_string(),
            profession: NpcProfession::Courier,
            preferred_role: None,
            alive: true,
        },
        CaravanMemberSpec {
            actor_id: "guard_1".to_string(),
            profession: NpcProfession::Guard,
            preferred_role: None,
            alive: true,
        },
        CaravanMemberSpec {
            actor_id: "guard_2".to_string(),
            profession: NpcProfession::Guard,
            preferred_role: None,
            alive: true,
        },
        CaravanMemberSpec {
            actor_id: "guard_3".to_string(),
            profession: NpcProfession::Guard,
            preferred_role: None,
            alive: true,
        },
        CaravanMemberSpec {
            actor_id: "guard_4".to_string(),
            profession: NpcProfession::Guard,
            preferred_role: None,
            alive: true,
        },
        CaravanMemberSpec {
            actor_id: "guard_fallen".to_string(),
            profession: NpcProfession::Guard,
            preferred_role: None,
            alive: false,
        },
    ];

    // Error preconditions fail cleanly without panicking.
    assert_eq!(
        compute_caravan_convoy_slots(&CaravanConvoyInput {
            caravan_id: "bad_pts".to_string(),
            corridor_points: vec![[0.0, 0.0, 0.0]],
            progress_distance_m: 0.0,
            members: base_members.clone(),
            wagon_count: 1,
            spacing_m: 4.0,
            flank_offset_m: 2.5,
            vanguard_offset_m: 6.0,
            rearguard_offset_m: 5.0,
        }),
        Err(SocialGroupError::InsufficientCorridorPoints { count: 1 })
    );
    assert_eq!(
        compute_caravan_convoy_slots(&CaravanConvoyInput {
            caravan_id: "bad_zero".to_string(),
            corridor_points: vec![[0.0, 0.0, 0.0], [0.0, 1.0, 0.0]],
            progress_distance_m: 0.0,
            members: base_members.clone(),
            wagon_count: 1,
            spacing_m: 4.0,
            flank_offset_m: 2.5,
            vanguard_offset_m: 6.0,
            rearguard_offset_m: 5.0,
        }),
        Err(SocialGroupError::DegenerateCorridor)
    );
    let bad_spacing = compute_caravan_convoy_slots(&CaravanConvoyInput {
        caravan_id: "bad_spacing".to_string(),
        corridor_points: vec![[0.0, 0.0, 0.0], [0.0, 0.0, 50.0]],
        progress_distance_m: 25.0,
        members: base_members.clone(),
        wagon_count: 1,
        spacing_m: f32::NAN,
        flank_offset_m: 2.5,
        vanguard_offset_m: 6.0,
        rearguard_offset_m: 5.0,
    });
    assert!(matches!(
        bad_spacing,
        Err(SocialGroupError::InvalidSpacing { spacing_m }) if spacing_m.is_nan()
    ));

    // Straight sloped corridor along +Z: 0 -> 50 m rising from Y=0 to Y=10.
    let corridor = vec![[0.0, 0.0, 0.0], [0.0, 10.0, 50.0]];
    let mid = match compute_caravan_convoy_slots(&CaravanConvoyInput {
        caravan_id: "convoy_iron".to_string(),
        corridor_points: corridor.clone(),
        progress_distance_m: 25.0,
        members: base_members.clone(),
        wagon_count: 2,
        spacing_m: 4.5,
        flank_offset_m: DEFAULT_CONVOY_FLANK_OFFSET_M,
        vanguard_offset_m: 6.0,
        rearguard_offset_m: 5.5,
    }) {
        Ok(layout) => layout,
        Err(e) => panic!("unexpected convoy error: {e}"),
    };

    assert_eq!(mid.wagon_slots.len(), 2);
    assert_eq!(mid.inactive_actor_ids, vec!["guard_fallen".to_string()]);
    assert!((mid.center_pos[1] - 5.0).abs() < 1e-3);

    let find_role = |r: CaravanRole| mid.member_slots.iter().find(|s| s.role == r);
    let van = find_role(CaravanRole::VanguardScout);
    let merch = find_role(CaravanRole::MerchantLead);
    let left = find_role(CaravanRole::FlankLeft);
    let right = find_role(CaravanRole::FlankRight);
    let rear = find_role(CaravanRole::Rearguard);

    assert!(van.is_some() && merch.is_some() && left.is_some() && right.is_some() && rear.is_some());
    if let (Some(v), Some(m), Some(fl), Some(fr), Some(rg)) = (van, merch, left, right, rear) {
        assert!(v.arc_distance_m > m.arc_distance_m);
        assert!(m.arc_distance_m > mid.wagon_slots[0].arc_distance_m);
        assert!(mid.wagon_slots[1].arc_distance_m > rg.arc_distance_m);
        // Right-handed basis along +Z: right = (-1, 0), left = (+1, 0).
        assert!((fl.world_pos[0] - DEFAULT_CONVOY_FLANK_OFFSET_M).abs() < 1e-3);
        assert!((fr.world_pos[0] + DEFAULT_CONVOY_FLANK_OFFSET_M).abs() < 1e-3);
    }

    let mid_pos: Vec<[f32; 3]> = mid.member_slots.iter().map(|s| s.world_pos).collect();
    assert_no_stacking(&mid_pos, 1.0, "convoy midpoint");

    // Endpoint clamping at start and end must preserve non-overlapping coordinates.
    for progress in [0.0, 50.0] {
        let end_layout = match compute_caravan_convoy_slots(&CaravanConvoyInput {
            caravan_id: "convoy_clamp".to_string(),
            corridor_points: corridor.clone(),
            progress_distance_m: progress,
            members: base_members.clone(),
            wagon_count: 2,
            spacing_m: 4.5,
            flank_offset_m: DEFAULT_CONVOY_FLANK_OFFSET_M,
            vanguard_offset_m: 6.0,
            rearguard_offset_m: 5.5,
        }) {
            Ok(layout) => layout,
            Err(e) => panic!("unexpected endpoint error: {e}"),
        };
        let end_pos: Vec<[f32; 3]> = end_layout.member_slots.iter().map(|s| s.world_pos).collect();
        assert_no_stacking(&end_pos, 0.9, "convoy endpoint clamped");
    }
}

#[test]
fn all_five_solvers_are_deterministic_and_permutation_invariant() {
    let members = vec![
        npc("npc_d", NpcProfession::Townsfolk, [2.0, 0.0, 1.0]),
        npc("npc_b", NpcProfession::Merchant, [1.0, 0.0, 2.0]),
        npc("npc_a", NpcProfession::Guard, [3.0, 0.0, 0.0]),
        npc("npc_c", NpcProfession::Blacksmith, [0.5, 0.0, 0.5]),
        npc("npc_e", NpcProfession::Bard, [1.5, 0.0, 1.5]),
    ];
    let mut rev_members = members.clone();
    rev_members.reverse();

    let anchors = vec![
        anchor("stall_1", SocialAnchorKind::MarketStall, [1.0, 0.0, 1.0], 1.5, 6, false),
        anchor("hearth_1", SocialAnchorKind::TavernHearth, [0.0, 0.0, 0.0], 2.0, 6, true),
        anchor("keep_1", SocialAnchorKind::KeepShelter, [-10.0, 0.0, 0.0], 2.0, 6, true),
        anchor("gate_1", SocialAnchorKind::GateMuster, [10.0, 0.0, 0.0], 2.0, 4, false),
        anchor("shutter_1", SocialAnchorKind::ShopShutter, [0.0, 0.0, 4.0], 1.5, 2, false),
    ];
    let mut rev_anchors = anchors.clone();
    rev_anchors.reverse();

    assert_eq!(
        evaluate_social_clusters(&SocialClusterInput {
            members: members.clone(),
            anchors: anchors.clone(),
            tick: 240,
            ..SocialClusterInput::default()
        }),
        evaluate_social_clusters(&SocialClusterInput {
            members: rev_members.clone(),
            anchors: rev_anchors.clone(),
            tick: 240,
            ..SocialClusterInput::default()
        })
    );

    assert_eq!(
        assign_tavern_hearth_seats(&TavernGatheringInput {
            members: members.clone(),
            hearths: anchors.clone(),
            schedule_phase: NpcSchedulePhase::Evening,
            weather: SocietyWeather::Rain,
            ..TavernGatheringInput::default()
        }),
        assign_tavern_hearth_seats(&TavernGatheringInput {
            members: rev_members.clone(),
            hearths: rev_anchors.clone(),
            schedule_phase: NpcSchedulePhase::Evening,
            weather: SocietyWeather::Rain,
            ..TavernGatheringInput::default()
        })
    );

    assert_eq!(
        compute_shelter_migration(&ShelterMigrationInput {
            members: members.clone(),
            shelters: anchors.clone(),
            weather: SocietyWeather::Storm,
            ..ShelterMigrationInput::default()
        }),
        compute_shelter_migration(&ShelterMigrationInput {
            members: rev_members.clone(),
            shelters: rev_anchors.clone(),
            weather: SocietyWeather::Storm,
            ..ShelterMigrationInput::default()
        })
    );

    let raid_a = compute_raid_civilian_response(&RaidResponseInput {
        members,
        anchors,
        war_alert: WarAlert::Raid,
        threat_origin: Some([20.0, 0.0, 0.0]),
        ..RaidResponseInput::default()
    });
    let raid_b = compute_raid_civilian_response(&RaidResponseInput {
        members: rev_members,
        anchors: rev_anchors,
        war_alert: WarAlert::Raid,
        threat_origin: Some([20.0, 0.0, 0.0]),
        ..RaidResponseInput::default()
    });
    assert_eq!(raid_a, raid_b);

    // Confirm serde JSON round-trip works cleanly for GDExtension bridge payloads.
    let encoded = match serde_json::to_string(&raid_a) {
        Ok(s) => s,
        Err(e) => panic!("serialize failed: {e}"),
    };
    let decoded: Result<seed_core::npc_social_group::RaidResponseResult, _> =
        serde_json::from_str(&encoded);
    assert!(matches!(decoded, Ok(ref val) if val == &raid_a));

    let cm_a = vec![
        CaravanMemberSpec {
            actor_id: "g2".to_string(),
            profession: NpcProfession::Guard,
            preferred_role: None,
            alive: true,
        },
        CaravanMemberSpec {
            actor_id: "m1".to_string(),
            profession: NpcProfession::Merchant,
            preferred_role: None,
            alive: true,
        },
        CaravanMemberSpec {
            actor_id: "g1".to_string(),
            profession: NpcProfession::Guard,
            preferred_role: None,
            alive: true,
        },
    ];
    let mut cm_b = cm_a.clone();
    cm_b.reverse();
    let cv_a = compute_caravan_convoy_slots(&CaravanConvoyInput {
        caravan_id: "det_convoy".to_string(),
        corridor_points: vec![[0.0, 0.0, 0.0], [10.0, 2.0, 10.0], [20.0, 2.0, 30.0]],
        progress_distance_m: 16.0,
        members: cm_a,
        wagon_count: 2,
        spacing_m: 4.5,
        flank_offset_m: 2.6,
        vanguard_offset_m: 6.0,
        rearguard_offset_m: 5.5,
    });
    let cv_b = compute_caravan_convoy_slots(&CaravanConvoyInput {
        caravan_id: "det_convoy".to_string(),
        corridor_points: vec![[0.0, 0.0, 0.0], [10.0, 2.0, 10.0], [20.0, 2.0, 30.0]],
        progress_distance_m: 16.0,
        members: cm_b,
        wagon_count: 2,
        spacing_m: 4.5,
        flank_offset_m: 2.6,
        vanguard_offset_m: 6.0,
        rearguard_offset_m: 5.5,
    });
    assert_eq!(cv_a, cv_b);
}
