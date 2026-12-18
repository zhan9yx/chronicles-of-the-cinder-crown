//! Acceptance test suite for Seat 207A: bidirectional SWE <-> MPM exchange,
//! frozen 48B+64B binary contract, CPU reference fallback, epoch fencing,
//! deduplication, gate-close conservation, and paused no-valid-solver semantics.

use seed_core::fluid_boundary::BoundaryFaceKind;
use seed_core::fluid_exchange::{
    decode_exchange_buffer, encode_exchange_buffer, exchange, CouplingPort, DomainEndpoint,
    ExchangeCoordinator, ExchangeHeader, ExchangePlan, ExchangeRecord, SimAvailability,
    EXCHANGE_HEADER_BYTES, EXCHANGE_LAYOUT_VER, EXCHANGE_RECORD_STRIDE_BYTES,
    EXCHANGE_UNIT_CODE_SI, HEADER_FLAG_GPU_READBACK, RECORD_FLAG_CUT_IN, RECORD_FLAG_CUT_OUT,
};
use seed_core::fluid_reference::{step_cpu_reference, ReferenceChannelSpec, ReferenceStepInput};
use seed_core::fluid_tiles::{TileKey, TilePlan, TileState};
use seed_core::kernel::{Draft, RejectCode, Scope};
use seed_core::shallow_water::SweGrid;

fn make_grid_with_depth(depth_m: f64) -> SweGrid {
    let mut grid = SweGrid::new(4, 4, 1.0, 0.0).expect("valid grid");
    for c in &mut grid.cells {
        c.h = depth_m;
    }
    grid
}

fn make_draft(epoch: u64, tick: u64) -> Draft {
    Draft::new(Scope::new("world", 1, 0, "mill", epoch), tick)
}

fn make_tile_plan(key: TileKey, revision: u64) -> TilePlan {
    TilePlan::new(key, TileState::Active, 16, 2, 16_384, 1, revision)
}

#[test]
fn binary_encode_decode_byte_offset_exactness() {
    let epoch: u64 = 0x0000_0005_1234_5678;
    let tick: u64 = 0x0000_0002_9ABC_DEF0;
    let seq: u32 = 17;
    let substep: u32 = 3;
    let body_key: u64 = 0xCAFE_BABE_DEAD_BEEF;
    let boundary_id: u32 = 42;
    let flags: u32 = RECORD_FLAG_CUT_OUT;

    let header = ExchangeHeader::new(epoch, tick, seq, substep, 1, HEADER_FLAG_GPU_READBACK);
    let rec = ExchangeRecord::new(
        body_key,
        boundary_id,
        flags,
        [1.25, 2.5, -3.75],
        12.5,
        [4.0, -6.0, 2.0],
        0.016,
        [0.5, -0.25, 1.0],
        88.5,
    );

    let buf = encode_exchange_buffer(&header, &[rec]).expect("encode ok");
    assert_eq!(
        buf.len(),
        EXCHANGE_HEADER_BYTES + (EXCHANGE_RECORD_STRIDE_BYTES as usize)
    );
    assert_eq!(buf.len(), 48 + 64);

    let u32_at = |off: usize| -> u32 {
        u32::from_le_bytes(buf[off..off + 4].try_into().expect("4 bytes"))
    };
    let f32_at = |off: usize| -> f32 {
        f32::from_le_bytes(buf[off..off + 4].try_into().expect("4 bytes"))
    };

    // Header exact offsets (48 bytes = 3 x 16B)
    assert_eq!(u32_at(0), EXCHANGE_LAYOUT_VER);
    assert_eq!(u32_at(4), (epoch & 0xFFFF_FFFF) as u32);
    assert_eq!(u32_at(8), (epoch >> 32) as u32);
    assert_eq!(u32_at(12), (tick & 0xFFFF_FFFF) as u32);
    assert_eq!(u32_at(16), (tick >> 32) as u32);
    assert_eq!(u32_at(20), seq);
    assert_eq!(u32_at(24), substep);
    assert_eq!(u32_at(28), 1);
    assert_eq!(u32_at(32), EXCHANGE_RECORD_STRIDE_BYTES);
    assert_eq!(u32_at(36), 1);
    assert_eq!(u32_at(40), HEADER_FLAG_GPU_READBACK);
    assert_eq!(u32_at(44), EXCHANGE_UNIT_CODE_SI);

    // Record 0 exact offsets (64 bytes starting at byte 48)
    let r = 48;
    assert_eq!(u32_at(r), 0xDEAD_BEEF);
    assert_eq!(u32_at(r + 4), 0xCAFE_BABE);
    assert_eq!(u32_at(r + 8), boundary_id);
    assert_eq!(u32_at(r + 12), flags);
    assert_eq!(f32_at(r + 16), 1.25);
    assert_eq!(f32_at(r + 20), 2.5);
    assert_eq!(f32_at(r + 24), -3.75);
    assert_eq!(f32_at(r + 28), 12.5);
    assert_eq!(f32_at(r + 32), 4.0);
    assert_eq!(f32_at(r + 36), -6.0);
    assert_eq!(f32_at(r + 40), 2.0);
    assert_eq!(f32_at(r + 44), 0.016);
    assert_eq!(f32_at(r + 48), 0.5);
    assert_eq!(f32_at(r + 52), -0.25);
    assert_eq!(f32_at(r + 56), 1.0);
    assert_eq!(f32_at(r + 60), 88.5);

    let (dec_header, dec_recs) = decode_exchange_buffer(&buf).expect("decode ok");
    assert_eq!(dec_header, header);
    assert_eq!(dec_header.epoch(), epoch);
    assert_eq!(dec_header.tick(), tick);
    assert_eq!(dec_recs.len(), 1);
    assert_eq!(dec_recs[0], rec);
    assert_eq!(dec_recs[0].body_key(), body_key);
    assert_eq!(dec_recs[0].boundary_id(), boundary_id);
}

#[test]
fn cut_in_deducts_once_and_double_counting_is_rejected() {
    let mut swe = make_grid_with_depth(1.0);
    let initial_mass_mg = swe.total_mass_mg();
    let tile = TileKey::new(1, 0, 0, 0, 0);
    let port = CouplingPort::new(10, (1, 1), tile, BoundaryFaceKind::FluxInlet, false);

    let header = ExchangeHeader::new(2, 100, 1, 0, 1, HEADER_FLAG_GPU_READBACK);
    let rec = ExchangeRecord::new(
        77,
        10,
        RECORD_FLAG_CUT_IN,
        [1.0, 0.5, 1.0],
        250.0, // 250 kg = 250_000_000 mg
        [500.0, 0.0, 0.0],
        0.016,
        [0.0, 0.0, 0.0],
        500.0,
    );
    let bytes = encode_exchange_buffer(&header, &[rec]).expect("encode ok");

    let plan = ExchangePlan {
        domain: 1,
        epoch: 2,
        tick: 100,
        seq: 1,
        substep: 0,
        dt_s: 0.016,
        active_tiles: vec![make_tile_plan(tile, 1)],
        ports: vec![port],
        gpu_readback_bytes: Some(bytes),
        availability: SimAvailability::GpuActive,
        allow_cpu_fallback: true,
    };

    let mut coord = ExchangeCoordinator::new(2);
    let mut draft = make_draft(2, 100);

    let packets = exchange(&mut coord, &plan, &mut swe, &mut draft).expect("first exchange ok");
    assert_eq!(packets.len(), 1);
    assert_eq!(packets[0].mass_mg, 250_000_000);
    assert_eq!(packets[0].from, DomainEndpoint::SweCell { x: 1, y: 1 });
    assert_eq!(packets[0].to, DomainEndpoint::MpmTile(tile));
    assert_eq!(swe.total_mass_mg(), initial_mass_mg - 250_000_000);
    assert_eq!(draft.patches.len(), 1);

    // Replay exact same (epoch, tick, seq): MUST be rejected without mutating SWE or Draft.
    let swe_before_replay = swe.total_mass_mg();
    let patches_before_replay = draft.patches.len();
    let err = exchange(&mut coord, &plan, &mut swe, &mut draft).expect_err("duplicate rejected");
    assert_eq!(err.code, RejectCode::PayloadConflict);
    assert_eq!(swe.total_mass_mg(), swe_before_replay);
    assert_eq!(draft.patches.len(), patches_before_replay);
}

#[test]
fn late_readback_rejection_preserves_swe_and_draft() {
    let mut swe = make_grid_with_depth(1.0);
    let initial_mass_mg = swe.total_mass_mg();
    let tile = TileKey::new(1, 0, 0, 0, 0);
    let port = CouplingPort::new(11, (2, 1), tile, BoundaryFaceKind::FluxInlet, false);

    // GPU readback arrives late from tick 98 when plan is at tick 100.
    let late_header = ExchangeHeader::new(3, 98, 1, 0, 1, HEADER_FLAG_GPU_READBACK);
    let rec = ExchangeRecord::new(
        1,
        11,
        RECORD_FLAG_CUT_IN,
        [2.0, 0.5, 1.0],
        100.0,
        [100.0, 0.0, 0.0],
        0.016,
        [0.0, 0.0, 0.0],
        50.0,
    );
    let late_bytes = encode_exchange_buffer(&late_header, &[rec]).expect("encode ok");

    let plan = ExchangePlan {
        domain: 1,
        epoch: 3,
        tick: 100,
        seq: 1,
        substep: 0,
        dt_s: 0.016,
        active_tiles: vec![make_tile_plan(tile, 1)],
        ports: vec![port],
        gpu_readback_bytes: Some(late_bytes),
        availability: SimAvailability::GpuActive,
        allow_cpu_fallback: true,
    };

    let mut coord = ExchangeCoordinator::new(3);
    let mut draft = make_draft(3, 100);
    let err = exchange(&mut coord, &plan, &mut swe, &mut draft).expect_err("late readback rejected");
    assert_eq!(err.code, RejectCode::StaleRevision);
    assert_eq!(swe.total_mass_mg(), initial_mass_mg);
    assert!(draft.patches.is_empty());
}

#[test]
fn reverse_flux_cut_out_conserves_mass_horizontal_momentum_and_dissipates_vertical_ke() {
    let mut swe = make_grid_with_depth(0.5);
    let initial_mass_mg = swe.total_mass_mg();
    let tile = TileKey::new(1, 0, 1, 0, 1);
    let port = CouplingPort::new(20, (2, 2), tile, BoundaryFaceKind::FluxOutlet, true);

    // Landing splash: 100 kg, horizontal impulse (300, *, -200) N*s, vertical impulse -400 N*s.
    // Horizontal KE = 0.5 * (300^2 + 200^2) / 100 = 650 J.
    // Vertical KE = 0.5 * 400^2 / 100 = 800 J.
    // Total incoming energy = 1450 J.
    let header = ExchangeHeader::new(4, 10, 1, 0, 1, HEADER_FLAG_GPU_READBACK);
    let rec = ExchangeRecord::new(
        99,
        20,
        RECORD_FLAG_CUT_OUT,
        [2.0, 0.5, 2.0],
        100.0,
        [300.0, -400.0, -200.0],
        0.016,
        [0.0, 0.0, 0.0],
        1450.0,
    );
    let bytes = encode_exchange_buffer(&header, &[rec]).expect("encode ok");

    let plan = ExchangePlan {
        domain: 1,
        epoch: 4,
        tick: 10,
        seq: 1,
        substep: 0,
        dt_s: 0.016,
        active_tiles: vec![make_tile_plan(tile, 1)],
        ports: vec![port],
        gpu_readback_bytes: Some(bytes),
        availability: SimAvailability::GpuActive,
        allow_cpu_fallback: true,
    };

    let mut coord = ExchangeCoordinator::new(4);
    let mut draft = make_draft(4, 10);
    let packets = exchange(&mut coord, &plan, &mut swe, &mut draft).expect("cut-out ok");
    assert_eq!(packets.len(), 1);
    assert_eq!(packets[0].from, DomainEndpoint::MpmTile(tile));
    assert_eq!(packets[0].to, DomainEndpoint::SweCell { x: 2, y: 2 });
    assert_eq!(packets[0].mass_mg, 100_000_000);
    assert_eq!(swe.total_mass_mg(), initial_mass_mg + 100_000_000);

    // Horizontal momentum conservation: rho * dx^2 * hu == jx (300 N*s), rho * dx^2 * hv == jz (-200 N*s).
    let cell = swe.cell(2, 2).expect("cell exists");
    let deposited_px = 1000.0 * swe.dx * swe.dx * cell.hu;
    let deposited_pz = 1000.0 * swe.dx * swe.dx * cell.hv;
    assert!((deposited_px - 300.0).abs() < 1e-6);
    assert!((deposited_pz - (-200.0)).abs() < 1e-6);

    // Vertical kinetic energy explicitly converted to residual_j (800 J).
    assert!((packets[0].energy_j - 650.0).abs() < 1e-5);
    assert!((packets[0].residual_j - 800.0).abs() < 1e-5);
}

#[test]
fn gate_close_instant_conserves_exact_mass_with_zero_leak() {
    let mut swe = make_grid_with_depth(1.2);
    let initial_mass_mg = swe.total_mass_mg();
    let tile = TileKey::new(1, 0, 0, 0, 0);
    let mut port = CouplingPort::new(30, (1, 1), tile, BoundaryFaceKind::FluxInlet, false);
    port.gate_opening_01 = 0.0; // Gate slams shut at this instant.

    // Even if a fallback or GPU step runs at gate-close instant, zero mass crosses.
    let plan = ExchangePlan {
        domain: 1,
        epoch: 1,
        tick: 50,
        seq: 1,
        substep: 0,
        dt_s: 0.016,
        active_tiles: vec![make_tile_plan(tile, 1)],
        ports: vec![port],
        gpu_readback_bytes: None,
        availability: SimAvailability::GpuActive,
        allow_cpu_fallback: true,
    };

    let mut coord = ExchangeCoordinator::new(1);
    let mut draft = make_draft(1, 50);
    let packets = exchange(&mut coord, &plan, &mut swe, &mut draft).expect("gate close ok");
    assert_eq!(packets.len(), 1);
    assert_eq!(packets[0].mass_mg, 0);
    assert_eq!(swe.total_mass_mg(), initial_mass_mg);
}

#[test]
fn packet_loss_falls_back_to_cpu_reference_with_identical_accounting() {
    let mut swe_fallback = make_grid_with_depth(1.5);
    let mut swe_direct = swe_fallback.clone();
    let tile = TileKey::new(1, 0, 0, 0, 0);
    let mut port = CouplingPort::new(40, (1, 2), tile, BoundaryFaceKind::FluxInlet, false);
    port.mpm_depth_m = 0.2;
    port.normal = [1.0, 0.0, 0.0];

    // Path A: GPU readback packet lost (`gpu_readback_bytes: None`) -> automatic CPU reference fallback.
    let plan_fallback = ExchangePlan {
        domain: 1,
        epoch: 5,
        tick: 20,
        seq: 1,
        substep: 0,
        dt_s: 0.02,
        active_tiles: vec![make_tile_plan(tile, 1)],
        ports: vec![port.clone()],
        gpu_readback_bytes: None,
        availability: SimAvailability::GpuActive,
        allow_cpu_fallback: true,
    };
    let mut coord_a = ExchangeCoordinator::new(5);
    let mut draft_a = make_draft(5, 20);
    let packets_a =
        exchange(&mut coord_a, &plan_fallback, &mut swe_fallback, &mut draft_a).expect("fallback ok");
    assert!(matches!(
        coord_a.availability(),
        SimAvailability::CpuReferenceFallback { .. }
    ));
    assert!(packets_a[0].mass_mg > 0);

    // Path B: Run CPU reference directly to get frozen binary payload, then feed through GPU readback path.
    let ref_out = step_cpu_reference(&ReferenceStepInput {
        epoch: 5,
        tick: 20,
        seq: 1,
        substep: 0,
        dt_s: 0.02,
        channels: vec![ReferenceChannelSpec {
            boundary_id: 40,
            body_key: 0,
            swe_cell: (1, 2),
            tile_key: tile,
            density_kg_m3: 1000.0,
            gravity_m_s2: swe_direct.gravity,
            cell_dx_m: swe_direct.dx,
            upstream_depth_m: 1.5,
            downstream_depth_m: 0.2,
            bed_drop_m: 0.0,
            gate_opening_01: 1.0,
            normal: [1.0, 0.0, 0.0],
            contact_point_m: [0.0, 0.0, 0.0],
            pivot_point_m: [0.0, 0.0, 0.0],
            available_mass_mg: 1_500_000_000,
            cut_out: false,
        }],
    })
    .expect("reference step ok");

    // Verify hydrostatic pressure P = rho * g * h = 1000 * 9.81 * 1.5 = 14715 Pa.
    assert!((ref_out.hydrostatic_pressures_pa[0] - 14_715.0).abs() < 1e-6);

    let plan_direct = ExchangePlan {
        domain: 1,
        epoch: 5,
        tick: 20,
        seq: 1,
        substep: 0,
        dt_s: 0.02,
        active_tiles: vec![make_tile_plan(tile, 1)],
        ports: vec![port],
        gpu_readback_bytes: Some(ref_out.readback_bytes),
        availability: SimAvailability::GpuActive,
        allow_cpu_fallback: true,
    };
    let mut coord_b = ExchangeCoordinator::new(5);
    let mut draft_b = make_draft(5, 20);
    let packets_b =
        exchange(&mut coord_b, &plan_direct, &mut swe_direct, &mut draft_b).expect("direct ok");

    // Identical mass, momentum, and SWE state across fallback and direct binary readback!
    assert_eq!(packets_a[0].mass_mg, packets_b[0].mass_mg);
    assert_eq!(swe_fallback.total_mass_mg(), swe_direct.total_mass_mg());
    assert_eq!(draft_a.patches, draft_b.patches);
}

#[test]
fn cross_zone_reload_fences_old_epoch_and_accepts_new_epoch() {
    let mut swe = make_grid_with_depth(1.0);
    let tile = TileKey::new(2, 0, 0, 0, 0);
    let port = CouplingPort::new(50, (0, 0), tile, BoundaryFaceKind::FluxInlet, false);

    let mut coord = ExchangeCoordinator::new(10);
    // Cross-zone reload advances epoch from 10 to 11.
    coord.advance_epoch(11).expect("advance epoch ok");

    // Stale readback from epoch 10 must be rejected.
    let stale_header = ExchangeHeader::new(10, 5, 1, 0, 1, HEADER_FLAG_GPU_READBACK);
    let rec = ExchangeRecord::new(
        5,
        50,
        RECORD_FLAG_CUT_IN,
        [0.0, 0.0, 0.0],
        50.0,
        [10.0, 0.0, 0.0],
        0.016,
        [0.0, 0.0, 0.0],
        1.0,
    );
    let stale_bytes = encode_exchange_buffer(&stale_header, &[rec]).expect("encode ok");
    let stale_plan = ExchangePlan {
        domain: 2,
        epoch: 10,
        tick: 5,
        seq: 1,
        substep: 0,
        dt_s: 0.016,
        active_tiles: vec![make_tile_plan(tile, 1)],
        ports: vec![port.clone()],
        gpu_readback_bytes: Some(stale_bytes),
        availability: SimAvailability::GpuActive,
        allow_cpu_fallback: true,
    };
    let mut draft = make_draft(11, 5);
    let mass_before = swe.total_mass_mg();
    let err = exchange(&mut coord, &stale_plan, &mut swe, &mut draft).expect_err("stale epoch");
    assert_eq!(err.code, RejectCode::StaleEpoch);
    assert_eq!(swe.total_mass_mg(), mass_before);
    assert!(draft.patches.is_empty());

    // Fresh epoch 11 readback succeeds cleanly.
    let fresh_header = ExchangeHeader::new(11, 1, 1, 0, 1, HEADER_FLAG_GPU_READBACK);
    let fresh_bytes = encode_exchange_buffer(&fresh_header, &[rec]).expect("encode ok");
    let fresh_plan = ExchangePlan {
        domain: 2,
        epoch: 11,
        tick: 1,
        seq: 1,
        substep: 0,
        dt_s: 0.016,
        active_tiles: vec![make_tile_plan(tile, 2)],
        ports: vec![port],
        gpu_readback_bytes: Some(fresh_bytes),
        availability: SimAvailability::GpuActive,
        allow_cpu_fallback: true,
    };
    let packets = exchange(&mut coord, &fresh_plan, &mut swe, &mut draft).expect("fresh epoch ok");
    assert_eq!(packets.len(), 1);
    assert_eq!(packets[0].mass_mg, 50_000_000);
    assert_eq!(swe.total_mass_mg(), mass_before - 50_000_000);
}

#[test]
fn no_valid_solver_pauses_domain_and_emits_zero_resource_patches() {
    let mut swe = make_grid_with_depth(1.0);
    let initial_mass_mg = swe.total_mass_mg();
    let tile = TileKey::new(3, 0, 0, 0, 0);
    let port = CouplingPort::new(60, (1, 1), tile, BoundaryFaceKind::FluxInlet, false);

    // GPU readback missing AND CPU fallback disabled -> domain pauses with zero patches.
    let plan = ExchangePlan {
        domain: 3,
        epoch: 1,
        tick: 12,
        seq: 1,
        substep: 0,
        dt_s: 0.016,
        active_tiles: vec![make_tile_plan(tile, 1)],
        ports: vec![port],
        gpu_readback_bytes: None,
        availability: SimAvailability::GpuActive,
        allow_cpu_fallback: false,
    };

    let mut coord = ExchangeCoordinator::new(1);
    let mut draft = make_draft(1, 12);
    let packets = exchange(&mut coord, &plan, &mut swe, &mut draft).expect("paused cleanly");
    assert!(packets.is_empty());
    assert!(draft.patches.is_empty());
    assert!(draft.events.is_empty());
    assert_eq!(swe.total_mass_mg(), initial_mass_mg);
    assert!(matches!(
        coord.domain_availability(3),
        Some(SimAvailability::PausedNoValidSolver { domain: 3, .. })
    ));
}
