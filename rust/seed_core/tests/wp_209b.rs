//! Acceptance tests for Seat 209B (Hydro Magic & Fluid Injection, M2 Wave 209).

use seed_core::hydro_magic::{
    CasterState, OcclusionWall, OpenFireVolume, SpellKind, SpellShape, SpellSource,
    SpellTargetBox, cancel_or_interrupt_spell, prepare_spell, step_spell_injection,
    sweep_spell_impact,
};
use seed_core::kernel::RejectCode;
use seed_core::water_budget::{LiquidKind, WaterBudgetLedger, WaterStore};
use std::collections::BTreeSet;

fn make_caster(mana: f32) -> CasterState {
    CasterState {
        caster_id: 7,
        position: [0.0, 1.5, 0.0],
        aim_dir: [1.0, 0.0, 0.0],
        mana,
        cooldown_remaining_s: 0.0,
        active_cast_seq: 0,
    }
}

fn make_ledger_with_basin(mass_mg: i64) -> WaterBudgetLedger {
    let mut ledger = WaterBudgetLedger::new();
    let basin = WaterStore::new("basin", LiquidKind::Water, 50_000_000)
        .with_initial_mass_mg(mass_mg);
    let res = ledger.register_store(basin);
    assert!(res.is_ok());
    ledger
}

#[test]
fn wall_blocks_push_behind_wall_zero_impulse() {
    let wall = OcclusionWall {
        id: 10,
        min: [2.0, -2.0, -2.0],
        max: [2.5, 4.0, 2.0],
    };
    let target_box = SpellTargetBox {
        body_id: 42,
        center: [5.0, 1.0, 0.0],
        half_extents: [0.5, 0.5, 0.5],
        mass_kg: 10.0,
        restitution: 0.2,
    };

    // Occluded by wall between origin (0, 1, 0) and target (6, 1, 0)
    let occluded_report = sweep_spell_impact(
        [0.0, 1.0, 0.0],
        [6.0, 1.0, 0.0],
        0.1,
        2_000_000,
        [10.0, 0.0, 0.0],
        &[wall],
        &[target_box],
        &[],
    );
    assert!(occluded_report.occluded);
    assert_eq!(occluded_report.blocking_wall_id, Some(10));
    assert_eq!(occluded_report.target_impulses.len(), 1);
    let imp = occluded_report.target_impulses[0];
    assert!(!imp.hit);
    assert_eq!(imp.occluded_by_wall_id, Some(10));
    assert_eq!(imp.linear_impulse_ns, [0.0, 0.0, 0.0]);
    assert_eq!(imp.angular_impulse_nms, [0.0, 0.0, 0.0]);

    // Unoccluded control: same geometry without wall produces real linear impulse
    let clear_report = sweep_spell_impact(
        [0.0, 1.0, 0.0],
        [6.0, 1.0, 0.0],
        0.1,
        2_000_000,
        [10.0, 0.0, 0.0],
        &[],
        &[target_box],
        &[],
    );
    assert!(!clear_report.occluded);
    assert!(clear_report.target_impulses[0].hit);
    assert!(clear_report.target_impulses[0].linear_impulse_ns[0] > 10.0);
}

#[test]
fn oblique_hit_produces_angular_impulse_r_cross_j() {
    let target_box = SpellTargetBox {
        body_id: 99,
        center: [5.0, 1.0, 0.0],
        half_extents: [0.5, 0.5, 0.5],
        mass_kg: 8.0,
        restitution: 0.0,
    };

    // Strike top edge off-center (+Y offset = +0.4 m) with +X velocity
    let report = sweep_spell_impact(
        [0.0, 1.4, 0.0],
        [6.0, 1.4, 0.0],
        0.05,
        1_500_000, // 1.5 kg
        [12.0, 0.0, 0.0],
        &[],
        &[target_box],
        &[],
    );

    assert!(!report.occluded);
    assert_eq!(report.target_impulses.len(), 1);
    let imp = report.target_impulses[0];
    assert!(imp.hit);
    assert!((imp.linear_impulse_ns[0] - 18.0).abs() < 1e-6);

    // r x J for r = (-0.5, +0.4, 0), J = (18, 0, 0) => (0, 0, -0.4 * 18) = (0, 0, -7.2)
    let r = imp.lever_arm_r;
    let j = imp.linear_impulse_ns;
    let expected_cross = [
        r[1] * j[2] - r[2] * j[1],
        r[2] * j[0] - r[0] * j[2],
        r[0] * j[1] - r[1] * j[0],
    ];
    for axis in 0..3 {
        assert!((imp.angular_impulse_nms[axis] - expected_cross[axis]).abs() < 1e-6);
    }
    assert!(
        imp.angular_impulse_nms[2].abs() > 1.0,
        "oblique hit must produce non-zero angular impulse"
    );
}

#[test]
fn open_fire_extinguishes_and_consumes_water_mass() {
    let fire = OpenFireVolume {
        fire_id: 501,
        center: [3.0, 1.0, 0.0],
        radius_m: 0.6,
        intensity: 1.0,
        water_to_extinguish_mg: 600_000, // 0.6 kg to extinguish
    };

    let report = sweep_spell_impact(
        [0.0, 1.0, 0.0],
        [6.0, 1.0, 0.0],
        0.1,
        1_000_000, // 1.0 kg water
        [8.0, 0.0, 0.0],
        &[],
        &[],
        &[fire],
    );

    assert_eq!(report.fire_results.len(), 1);
    let fr = report.fire_results[0];
    assert!(fr.hit);
    assert!(fr.extinguished);
    assert_eq!(fr.remaining_intensity, 0.0);
    assert_eq!(fr.evaporated_mass_mg, 600_000);
    assert_eq!(report.evaporated_mass_mg, 600_000);
    assert_eq!(report.remaining_mass_mg, 400_000);
    assert_eq!(
        report.initial_mass_mg,
        report.evaporated_mass_mg + report.remaining_mass_mg
    );

    // Partial extinguish when water mass is insufficient (zero phantom water)
    let partial = sweep_spell_impact(
        [0.0, 1.0, 0.0],
        [6.0, 1.0, 0.0],
        0.1,
        300_000, // 0.3 kg = half needed
        [8.0, 0.0, 0.0],
        &[],
        &[],
        &[fire],
    );
    let pfr = partial.fire_results[0];
    assert!(pfr.hit);
    assert!(!pfr.extinguished);
    assert!((pfr.remaining_intensity - 0.5).abs() < 1e-6);
    assert_eq!(pfr.evaporated_mass_mg, 300_000);
    assert_eq!(partial.remaining_mass_mg, 0);
}

#[test]
fn duplicate_cast_id_does_not_double_deduct() {
    let mut ledger = make_ledger_with_basin(10_000_000);
    let mut caster = make_caster(100.0);
    let mut seen = BTreeSet::new();

    let source = SpellSource::WaterStoreSource {
        store_id: "basin".to_string(),
    };
    let shape = SpellShape::Orb {
        radius_m: 0.08,
        speed_mps: 10.0,
    };

    let first = prepare_spell(
        &mut ledger,
        &mut caster,
        &source,
        SpellKind::WaterOrb,
        shape,
        120.0,
        777,
        &mut seen,
    );
    assert!(first.is_ok());
    let inj = first.unwrap();
    let basin_after_first = ledger.get_store("basin").unwrap().mass_mg;
    assert_eq!(basin_after_first, 10_000_000 - inj.total_mass_mg);
    assert_eq!(ledger.conservation_error_mg(), 0);

    // Replay same cast_id 777: MUST reject without double-deducting water or mana
    let dup = prepare_spell(
        &mut ledger,
        &mut caster,
        &source,
        SpellKind::WaterOrb,
        shape,
        120.0,
        777,
        &mut seen,
    );
    assert!(dup.is_err());
    assert_eq!(dup.unwrap_err().code, RejectCode::PayloadConflict);
    assert_eq!(ledger.get_store("basin").unwrap().mass_mg, basin_after_first);
    assert_eq!(ledger.conservation_error_mg(), 0);

    // Also test duplicate cast_id on ExplicitConjure (must not double-deduct mana)
    let conjure = SpellSource::ExplicitConjure {
        mana_cost: 25.0,
        cooldown_s: 2.0,
        max_mass_mg: 1_000_000,
    };
    let c1 = prepare_spell(
        &mut ledger,
        &mut caster,
        &conjure,
        SpellKind::WaterOrb,
        shape,
        50.0,
        888,
        &mut seen,
    );
    assert!(c1.is_ok());
    assert!((caster.mana - 75.0).abs() < 1e-5);

    caster.cooldown_remaining_s = 0.0;
    let c2 = prepare_spell(
        &mut ledger,
        &mut caster,
        &conjure,
        SpellKind::WaterOrb,
        shape,
        50.0,
        888,
        &mut seen,
    );
    assert!(c2.is_err());
    assert_eq!(c2.unwrap_err().code, RejectCode::PayloadConflict);
    assert!((caster.mana - 75.0).abs() < 1e-5);
    assert_eq!(ledger.conservation_error_mg(), 0);
}

#[test]
fn cancel_or_interrupt_refunds_unexecuted_mass_to_ledger() {
    let mut ledger = make_ledger_with_basin(10_000_000);
    let mut caster = make_caster(100.0);
    let mut seen = BTreeSet::new();

    let source = SpellSource::WaterStoreSource {
        store_id: "basin".to_string(),
    };
    let shape = SpellShape::Jet {
        nozzle_radius_m: 0.02,
        speed_mps: 2.0,
        duration_s: 1.0,
    };

    let mut inj = prepare_spell(
        &mut ledger,
        &mut caster,
        &source,
        SpellKind::RedirectStream,
        shape,
        80.0,
        301,
        &mut seen,
    )
    .unwrap();

    let total_reserved = inj.total_mass_mg;
    let basin_after_reserve = ledger.get_store("basin").unwrap().mass_mg;
    assert_eq!(basin_after_reserve, 10_000_000 - total_reserved);

    // Execute 25% of the spell duration, then interrupt
    let executed = step_spell_injection(&mut inj, 0.25, 1.0);
    let expected_refund = total_reserved - executed;
    assert_eq!(inj.remaining_mass_mg, expected_refund);

    let refunded = cancel_or_interrupt_spell(&mut ledger, &mut inj, Some("basin"));
    assert_eq!(refunded, expected_refund);
    assert!(inj.cancelled);
    assert_eq!(inj.remaining_mass_mg, 0);
    assert_eq!(
        ledger.get_store("basin").unwrap().mass_mg,
        basin_after_reserve + expected_refund
    );
    assert_eq!(ledger.conservation_error_mg(), 0);

    // Second cancel is idempotent and refunds 0
    assert_eq!(cancel_or_interrupt_spell(&mut ledger, &mut inj, Some("basin")), 0);
    assert_eq!(ledger.conservation_error_mg(), 0);
}

#[test]
fn framerate_invariant_30_60_120_hz_exact_mass() {
    let shape = SpellShape::Jet {
        nozzle_radius_m: 0.025,
        speed_mps: 3.0,
        duration_s: 1.0,
    };
    let source = SpellSource::WaterStoreSource {
        store_id: "basin".to_string(),
    };

    let mut totals = Vec::new();
    let mut expected_total = 0_i64;

    for &hz in &[30_usize, 60_usize, 120_usize] {
        let mut ledger = make_ledger_with_basin(20_000_000);
        let mut caster = make_caster(100.0);
        let mut seen = BTreeSet::new();

        let mut inj = prepare_spell(
            &mut ledger,
            &mut caster,
            &source,
            SpellKind::RedirectStream,
            shape,
            100.0,
            hz as u64,
            &mut seen,
        )
        .unwrap();

        expected_total = inj.total_mass_mg;
        let dt = 1.0 / (hz as f64);
        let mut sum_mg = 0_i64;
        for _ in 0..hz {
            sum_mg += step_spell_injection(&mut inj, dt, 1.0);
        }
        assert_eq!(inj.remaining_mass_mg, 0);
        assert_eq!(inj.injected_mass_mg, expected_total);
        assert_eq!(sum_mg, expected_total);
        totals.push(sum_mg);
    }

    assert_eq!(totals[0], totals[1]);
    assert_eq!(totals[1], totals[2]);
    assert_eq!(totals[0], expected_total);
}

#[test]
fn freeze_and_thaw_share_205a_accounting() {
    let mut ledger = make_ledger_with_basin(5_000_000);
    let mut caster = make_caster(100.0);
    let mut seen = BTreeSet::new();

    let source = SpellSource::WaterStoreSource {
        store_id: "basin".to_string(),
    };
    let zone = SpellShape::Zone {
        center: [0.0, 0.0, 0.0],
        radius_m: 0.08, // ~2.14 kg
    };

    let freeze_inj = prepare_spell(
        &mut ledger,
        &mut caster,
        &source,
        SpellKind::Freeze,
        zone,
        50.0,
        901,
        &mut seen,
    )
    .unwrap();

    let frozen_mg = freeze_inj.total_mass_mg;
    assert!(frozen_mg > 0);
    {
        let st = ledger.get_store("basin").unwrap();
        assert_eq!(st.ice_mg, frozen_mg);
        assert_eq!(st.mass_mg, 5_000_000 - frozen_mg);
    }
    assert_eq!(ledger.conservation_error_mg(), 0);

    let thaw_inj = prepare_spell(
        &mut ledger,
        &mut caster,
        &source,
        SpellKind::Thaw,
        zone,
        50.0,
        902,
        &mut seen,
    )
    .unwrap();
    assert_eq!(thaw_inj.total_mass_mg, frozen_mg);
    {
        let st = ledger.get_store("basin").unwrap();
        assert_eq!(st.ice_mg, 0);
        assert_eq!(st.mass_mg, 5_000_000);
    }
    assert_eq!(ledger.conservation_error_mg(), 0);
}

#[test]
fn explicit_conjure_rejects_free_water_and_enforces_mana_cooldown() {
    let mut ledger = make_ledger_with_basin(5_000_000);
    let mut caster = make_caster(20.0);
    let mut seen = BTreeSet::new();
    let orb = SpellShape::Orb {
        radius_m: 0.05,
        speed_mps: 8.0,
    };

    // Free water (mana_cost = 0) must be rejected
    let free_src = SpellSource::ExplicitConjure {
        mana_cost: 0.0,
        cooldown_s: 1.0,
        max_mass_mg: 500_000,
    };
    let err_free = prepare_spell(
        &mut ledger,
        &mut caster,
        &free_src,
        SpellKind::WaterOrb,
        orb,
        10.0,
        1001,
        &mut seen,
    );
    assert_eq!(err_free.unwrap_err().code, RejectCode::NotAuthorized);
    assert_eq!(ledger.approved_conjure_mg(), 0);

    // Insufficient mana must be rejected
    let expensive_src = SpellSource::ExplicitConjure {
        mana_cost: 50.0,
        cooldown_s: 1.0,
        max_mass_mg: 500_000,
    };
    let err_mana = prepare_spell(
        &mut ledger,
        &mut caster,
        &expensive_src,
        SpellKind::WaterOrb,
        orb,
        10.0,
        1002,
        &mut seen,
    );
    assert_eq!(err_mana.unwrap_err().code, RejectCode::BudgetExceeded);
    assert_eq!(ledger.conservation_error_mg(), 0);
}
