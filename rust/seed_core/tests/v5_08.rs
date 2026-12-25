//! Integration tests for Wave 5 Package V5-08: Greyharbor Plaza & Functional Life Clusters.
//!
//! Proves all V5-08 hard acceptance criteria deterministically in `seed_core`:
//! - All 3 planned frontage arcs materialized (`frontage_arcs_realized == 3`)
//! - All 4 concentric paving rings emit valid `surface_binding.v2.json` bindings (`paving_rings_realized == 4`)
//! - At least 6 multi-role functional life clusters, each with >= 3 complementary roles
//! - `eco_canopy_clusters` full multi-voxel canopies present inside tree-pit shade groves
//! - Original 2.0-4.4m `reserved_event_ring` stays 100% clear of obstructions
//! - Building/prop overlaps == 0, grounding gap <= 0.01m (10mm)
//! - Bit-for-bit deterministic replay across repeated invocations

use seed_core::relief::street_section::{surface_kits, SurfaceZone};
use seed_core::relief::PointQ;
use seed_core::urban_grammar::plaza_plan::{
    greyharbor_market_plaza_materialization, materialize_plaza_plan, LifeClusterKind,
    PavingRingKind, PavingUvMode, ReservedEventRingSpec,
};
use seed_core::urban_grammar::{
    solve_plaza, Corridor, CorridorKind, DistrictArchetype, PlazaSolveInput,
};

#[test]
fn greyharbor_plaza_materializes_all_3_frontage_arcs_4_paving_rings_and_8_life_clusters() {
    let mat = greyharbor_market_plaza_materialization(20261224);
    let planned_arcs = vec![
        "north_arcade_arc".to_string(),
        "west_colonnade_arc".to_string(),
        "east_promenade_arc".to_string(),
    ];

    let report = mat.validate(&planned_arcs);
    assert!(
        report.ok,
        "Greyharbor plaza materialization validation failed: {:?}",
        report.errors
    );
    assert_eq!(report.frontage_arcs_planned, 3);
    assert_eq!(
        report.frontage_arcs_realized, 3,
        "all 3 planned enclosing frontage arcs must materialize"
    );
    assert!(
        report.frontage_bays_realized >= 6,
        "expected >= 6 enclosing catalog building bays across the 3 arcs, got {}",
        report.frontage_bays_realized
    );
    assert_eq!(
        report.paving_rings_realized, 4,
        "all 4 concentric paving rings must materialize"
    );
    assert!(
        report.clusters_realized >= 6,
        "expected >= 6 multi-role functional life clusters, got {}",
        report.clusters_realized
    );
    assert!(
        report.min_roles_per_cluster >= 3,
        "every life cluster must have >= 3 complementary roles, min was {}",
        report.min_roles_per_cluster
    );
    assert_eq!(
        report.event_ring_intrusions, 0,
        "2.0-4.4m reserved event ring must stay 100% clear"
    );
    assert_eq!(report.building_overlaps, 0, "zero building overlaps");
    assert_eq!(report.prop_overlaps, 0, "zero prop overlaps");
    assert!(
        report.max_grounding_gap_m <= 0.01,
        "grounding gap must stay <= 10mm (got {:.4}m)",
        report.max_grounding_gap_m
    );
    assert!(
        report.has_eco_canopy_cluster,
        "tree-pit shade grove must include eco_canopy_clusters full multi-voxel canopies"
    );

    // Verify all 4 functional life cluster archetypes are represented
    let has_merchant = mat
        .life_clusters
        .iter()
        .any(|c| c.kind == LifeClusterKind::MerchantStall);
    let has_tree_grove = mat
        .life_clusters
        .iter()
        .any(|c| c.kind == LifeClusterKind::TreeShadeGrove);
    let has_shopfront = mat
        .life_clusters
        .iter()
        .any(|c| c.kind == LifeClusterKind::ShopfrontThreshold);
    let has_central = mat
        .life_clusters
        .iter()
        .any(|c| c.kind == LifeClusterKind::CentralCivic);
    assert!(has_merchant, "must include merchant stall clusters");
    assert!(has_tree_grove, "must include tree pit + canopy shade clusters");
    assert!(has_shopfront, "must include shopfront entrance/stoop clusters");
    assert!(has_central, "must include central focal landmark + social seating cluster");
}

#[test]
fn paving_rings_align_1_to_1_with_surface_binding_v2_layers_and_polar_plaza_uvs() {
    let mat = greyharbor_market_plaza_materialization(20261224);
    assert_eq!(mat.paving_surfaces.len(), 4);

    let r0 = &mat.paving_surfaces[0];
    assert_eq!(r0.kind, PavingRingKind::FocalMedallion);
    assert_eq!(r0.uv_mode, PavingUvMode::PolarPlaza);
    assert_eq!(r0.surface_zone, SurfaceZone::Plaza);
    assert_eq!(r0.surface_zone_id, 8);
    assert_eq!(r0.kit_primary, surface_kits::KIT_PLAZA_MOSAIC_ASHLAR);
    assert_eq!(r0.kit_secondary, surface_kits::KIT_ASHLAR_CEREMONIAL);
    assert!((r0.inner_radius_m - 0.0).abs() < 1e-6);
    assert!((r0.outer_radius_m - 2.0).abs() < 1e-6);
    assert!(r0.area_m2 > 12.0);

    let r1 = &mat.paving_surfaces[1];
    assert_eq!(r1.kind, PavingRingKind::InnerPromenade);
    assert_eq!(r1.uv_mode, PavingUvMode::PolarPlaza);
    assert_eq!(r1.kit_primary, surface_kits::KIT_ASHLAR_CEREMONIAL);
    assert!((r1.inner_radius_m - 2.0).abs() < 1e-6);
    assert!((r1.outer_radius_m - 4.4).abs() < 1e-6);

    let r2 = &mat.paving_surfaces[2];
    assert_eq!(r2.kind, PavingRingKind::SeatingRing);
    assert_eq!(r2.uv_mode, PavingUvMode::RadialMosaic);
    assert_eq!(r2.kit_primary, surface_kits::KIT_PLAZA_MOSAIC_ASHLAR);
    assert_eq!(r2.kit_secondary, surface_kits::KIT_SIDEWALK_FLAGSTONE);

    let r3 = &mat.paving_surfaces[3];
    assert_eq!(r3.kind, PavingRingKind::MarketApron);
    assert_eq!(r3.uv_mode, PavingUvMode::CobbleApron);
    assert_eq!(r3.surface_zone, SurfaceZone::Frontage);
    assert_eq!(r3.surface_zone_id, 7);
    assert_eq!(r3.kit_primary, surface_kits::KIT_FRONTAGE_APRON_TILE);
    assert_eq!(r3.kit_secondary, surface_kits::KIT_COBBLE_COMMERCIAL);
    assert!(r3.area_m2 > 400.0);

    // Every ring stays within <= 10mm inlay elevation over Jolt deck datum
    for ring in &mat.paving_surfaces {
        assert!(ring.inlay_elevation_m > 0.004 && ring.inlay_elevation_m <= 0.010);
    }
}

#[test]
fn reserved_event_ring_guard_rejects_intrusions_and_allows_focal_and_outer_rings() {
    let center = PointQ::from_meters(48.5, -452.2).unwrap();
    let ring = ReservedEventRingSpec {
        center,
        inner_radius_m: 2.0,
        outer_radius_m: 4.4,
    };
    // Focal landmark safely inside 0..2.0m
    assert!(!ring.intrudes_disk(48.5, -452.2, 1.5));
    // Oversized focal spilling across 2.0m into the event ring MUST be rejected
    assert!(ring.intrudes_disk(48.5, -452.2, 2.2));
    // Obstruction placed directly inside 2.0-4.4m ring MUST be rejected
    assert!(ring.intrudes_disk(48.5 + 3.2, -452.2, 0.5));
    // Outer seating bench whose outer radius stays >= 4.4m clears the ring
    assert!(!ring.intrudes_disk(48.5 + 5.6, -452.2, 0.95));
    // Outer seating bench whose footprint clips inside 4.4m MUST be rejected
    assert!(ring.intrudes_disk(48.5 + 4.8, -452.2, 0.85));
}

#[test]
fn generic_solve_plaza_feeds_all_arcs_and_paving_rings_deterministically() {
    let center = PointQ::from_meters(57.0, -457.0).unwrap();
    let entrances = vec![Corridor::from_meters(
        "south_market_entry",
        CorridorKind::Entrance,
        &[[57.0, -441.0], [57.0, -449.0]],
        2.0,
    )];
    let input = PlazaSolveInput::rectangular(
        "generic_market_square",
        DistrictArchetype::Market,
        20261224,
        center,
        15.0,
        14.0,
        entrances,
    );
    let plan = solve_plaza(&input);
    let mat_a = materialize_plaza_plan(&plan);
    let mat_b = materialize_plaza_plan(&plan);
    assert_eq!(mat_a, mat_b, "materialization must be deterministic");
    assert_eq!(mat_a.paving_surfaces.len(), 4);
    assert_eq!(mat_a.frontage_bays.len(), plan.frontage_arcs.len());
    assert!(mat_a.frontage_bays.len() >= 3);

    // Deterministic replay of Greyharbor Market Plaza materialization
    let gh_a = greyharbor_market_plaza_materialization(20261224);
    let gh_b = greyharbor_market_plaza_materialization(20261224);
    assert_eq!(gh_a, gh_b);
}
