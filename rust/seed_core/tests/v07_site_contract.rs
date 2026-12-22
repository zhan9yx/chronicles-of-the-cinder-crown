//! WP-070-A verification suite for unified v0.7.0 site surface, bearing, ground cover,
//! support graph, and canopy data contracts (`seed_core::relief::site_contract`).

use seed_core::relief::site_contract::{
    BearingEdge, BearingHit, BearingProbe, BearingSourceKind, BoundsXZ, BuildingSeat, CanopyPatch,
    EntrancePort, GroundCover, LayeredSiteSurface, Opening, OpeningKind, PointQ,
    SiteContractBundle, SiteError, SiteRevision, SiteSample, SiteSurface, SupportKind, SupportLink,
    SupportMode, SurfaceClass, SurfaceLayer, V07_DEFAULT_BEARING_SAMPLE_STEP_Q,
    V07_MAX_BEARING_GAP_Q, V07_SITE_CONTRACT_SCHEMA_VERSION, V07_STRUCTURAL_ROOT_ID,
    V07_WALKABLE_VISUAL_ERROR_MAX_Q, compute_site_contract_digest,
    compute_site_contract_digest_with_ground_cover, orient_2d_q, point_in_polygon_q,
    polygon_is_self_intersecting_q, query_verified_bearing, segments_intersect_q, stable_owner_id,
    validate_building_seat, validate_building_seat_bearings, validate_canopy_patch,
    validate_ground_cover, validate_polygon_q, validate_support_graph,
};
use seed_core::relief::{
    ColumnSpans, DEFAULT_TILE_CELLS, Q, ReliefMaterialId, SolidSpan, SpanFlags, SparseColumnWorld,
    TerrainRevision, meters_to_q,
};

fn rect_q(min_x_m: f64, min_z_m: f64, max_x_m: f64, max_z_m: f64) -> Vec<PointQ> {
    vec![
        PointQ::from_meters(min_x_m, min_z_m).unwrap(),
        PointQ::from_meters(max_x_m, min_z_m).unwrap(),
        PointQ::from_meters(max_x_m, max_z_m).unwrap(),
        PointQ::from_meters(min_x_m, max_z_m).unwrap(),
    ]
}

fn sample_seat(id: &str, x0: f64, z0: f64, floor_y_m: f64) -> BuildingSeat {
    BuildingSeat {
        placement_id: id.to_string(),
        footprint: rect_q(x0, z0, x0 + 8.0, z0 + 6.0),
        bearing_edges: vec![
            BearingEdge::standard(0, 1),
            BearingEdge::standard(1, 2),
            BearingEdge::standard(2, 3),
            BearingEdge::standard(3, 0),
        ],
        entrances: vec![EntrancePort {
            id: format!("{id}_front_door"),
            position_xz: PointQ::from_meters(x0 + 4.0, z0 + 6.0).unwrap(),
            threshold_y_q: meters_to_q(floor_y_m).unwrap(),
            outward_dir_xz: [0.0, 1.0],
            width_q: meters_to_q(1.6).unwrap(),
            clear_height_q: meters_to_q(2.2).unwrap(),
            required_landing_depth_q: meters_to_q(1.5).unwrap(),
            required: true,
        }],
        floor_y_q: meters_to_q(floor_y_m).unwrap(),
        protected_openings: vec![Opening {
            id: format!("{id}_cellar_door"),
            kind: OpeningKind::BasementAccess,
            center_xz: PointQ::from_meters(x0 + 2.0, z0 + 6.0).unwrap(),
            outward_dir_xz: [0.0, 1.0],
            sill_y_q: meters_to_q(floor_y_m - 3.0).unwrap(),
            lintel_y_q: meters_to_q(floor_y_m - 0.8).unwrap(),
            width_q: meters_to_q(1.5).unwrap(),
            clear_depth_q: meters_to_q(2.0).unwrap(),
            passable: true,
        }],
        support_mode: SupportMode::Adaptive,
    }
}

fn valid_hit(y_m: f64, owner_id: u64, layer: SurfaceLayer, source: BearingSourceKind) -> BearingHit {
    BearingHit {
        y_q: meters_to_q(y_m).unwrap(),
        normal: [0.0, 1.0, 0.0],
        material: SurfaceClass::Limestone,
        hit_source: source,
        layer,
        owner_id,
        span_index: 0,
        solid_thickness_q: meters_to_q(4.0).unwrap(),
        clearance_above_q: Q::MAX,
        revision: 42,
    }
}

// ---------------------------------------------------------------------------
// 1. Fixed-Point Q Positive/Negative Boundary & Cross-Zero Invariants
// ---------------------------------------------------------------------------

#[test]
fn fixed_point_q_negative_positive_and_extreme_boundaries() {
    assert_eq!(V07_MAX_BEARING_GAP_Q, Q(50)); // 25 mm
    assert_eq!(V07_WALKABLE_VISUAL_ERROR_MAX_Q, Q(32)); // 16 mm
    assert_eq!(V07_DEFAULT_BEARING_SAMPLE_STEP_Q, Q(1_000)); // 0.5 m

    // Negative/positive symmetry across zero.
    let neg = PointQ::from_meters(-203.5, -476.25).unwrap();
    assert_eq!(neg.x_q, Q(-407_000));
    assert_eq!(neg.z_q, Q(-952_500));
    assert_eq!(neg.to_meters(), [-203.5, -476.25]);

    let origin = PointQ::from_meters(-0.0, 0.0).unwrap();
    assert_eq!(origin, PointQ::ZERO);

    // Non-finite and overflow rejections.
    assert!(matches!(
        PointQ::from_meters(f64::NAN, 0.0),
        Err(SiteError::NonFiniteValue { .. })
    ));
    assert!(matches!(
        PointQ::from_meters(0.0, f64::NEG_INFINITY),
        Err(SiteError::NonFiniteValue { .. })
    ));
    assert!(matches!(
        PointQ::from_meters(1e20, 0.0),
        Err(SiteError::OutOfBounds { .. })
    ));

    // Checked offset overflow detection at i64 limits.
    let edge_max = PointQ::new(Q::MAX, Q::ZERO);
    assert!(matches!(
        edge_max.checked_offset(Q(1), Q::ZERO),
        Err(SiteError::OutOfBounds { .. })
    ));
    let edge_min = PointQ::new(Q::ZERO, Q::MIN);
    assert!(matches!(
        edge_min.checked_offset(Q::ZERO, Q(-1)),
        Err(SiteError::OutOfBounds { .. })
    ));

    // BoundsXZ straddling zero and extreme i64 boundaries without overflow.
    let cross_zero = BoundsXZ::from_meters(-12.5, -8.25, 4.5, 9.75).unwrap();
    assert!(cross_zero.contains_point(PointQ::ZERO));
    assert!(cross_zero.contains_point(PointQ::new(cross_zero.min_x_q, cross_zero.min_z_q)));
    assert!(cross_zero.contains_point(PointQ::new(cross_zero.max_x_q, cross_zero.max_z_q)));
    assert!(!cross_zero.contains_point_half_open(PointQ::new(cross_zero.max_x_q, Q::ZERO)));
    assert!((cross_zero.width_m() - 17.0).abs() < 1e-12);
    assert!((cross_zero.depth_m() - 18.0).abs() < 1e-12);

    // Extreme min/max BoundsXZ: width_u64_q == u64::MAX without overflow.
    let full_range = BoundsXZ::try_new(Q::MIN, Q::MIN, Q::MAX, Q::MAX).unwrap();
    assert_eq!(full_range.width_u64_q(), u64::MAX);
    assert_eq!(full_range.depth_u64_q(), u64::MAX);
    assert!(full_range.contains_point(PointQ::ZERO));

    // Inverted or zero-width BoundsXZ rejected.
    assert!(matches!(
        BoundsXZ::try_new(Q(10), Q(0), Q(10), Q(20)),
        Err(SiteError::OutOfBounds { .. })
    ));
    assert!(matches!(
        BoundsXZ::try_new(Q(20), Q(0), Q(10), Q(20)),
        Err(SiteError::OutOfBounds { .. })
    ));

    // Overflow-free exact orientation and polygon validation at extreme Q::MIN..Q::MAX.
    let extreme_tri = vec![
        PointQ::new(Q::MIN, Q::MIN),
        PointQ::new(Q::MAX, Q::MIN),
        PointQ::new(Q::ZERO, Q::MAX),
    ];
    assert_eq!(orient_2d_q(extreme_tri[0], extreme_tri[1], extreme_tri[2]), 1);
    validate_polygon_q("extreme_tri", &extreme_tri).unwrap();
    assert!(point_in_polygon_q(PointQ::ZERO, &extreme_tri));

    // Cross-zero negative-to-positive polygon containment (including exact boundary & vertices).
    let poly = rect_q(-5.0, -5.0, 5.0, 5.0);
    assert!(point_in_polygon_q(PointQ::ZERO, &poly));
    assert!(point_in_polygon_q(PointQ::from_meters(-5.0, 0.0).unwrap(), &poly));
    assert!(point_in_polygon_q(PointQ::from_meters(5.0, 5.0).unwrap(), &poly));
    assert!(!point_in_polygon_q(PointQ::from_meters(-5.0005, 0.0).unwrap(), &poly));
    assert!(!point_in_polygon_q(PointQ::from_meters(0.0, 5.0005).unwrap(), &poly));
}

// ---------------------------------------------------------------------------
// 2. BuildingSeat & Polygon Geometry Validation (Empty, <3, Dupes, Self-Intersect, Non-Finite)
// ---------------------------------------------------------------------------

#[test]
fn building_seat_rejects_empty_degenerate_duplicate_self_intersecting_and_non_finite() {
    let base = sample_seat("market_house_01", -217.5, -476.25, 38.5);
    validate_building_seat(&base).unwrap();

    // Empty polygon.
    let mut empty = base.clone();
    empty.footprint.clear();
    assert!(matches!(
        validate_building_seat(&empty),
        Err(SiteError::EmptyPolygon { .. })
    ));

    // Fewer than 3 vertices.
    let mut two_verts = base.clone();
    two_verts.footprint.truncate(2);
    assert!(matches!(
        validate_building_seat(&two_verts),
        Err(SiteError::EmptyPolygon { .. })
    ));

    // Duplicate consecutive vertices in middle.
    let mut dup_mid = base.clone();
    let v1 = dup_mid.footprint[1];
    dup_mid.footprint.insert(2, v1);
    assert!(matches!(
        validate_building_seat(&dup_mid),
        Err(SiteError::EmptyPolygon { .. })
    ));

    // Duplicate consecutive vertices on wrap-around (last == first).
    let mut dup_wrap = base.clone();
    let v0 = dup_wrap.footprint[0];
    dup_wrap.footprint.push(v0);
    assert!(matches!(
        validate_building_seat(&dup_wrap),
        Err(SiteError::EmptyPolygon { .. })
    ));

    // Degenerate collinear zero-area polygon.
    let mut collinear = base.clone();
    collinear.footprint = vec![
        PointQ::from_raw(0, 0),
        PointQ::from_raw(2_000, 0),
        PointQ::from_raw(4_000, 0),
    ];
    collinear.bearing_edges.clear();
    assert!(matches!(
        validate_building_seat(&collinear),
        Err(SiteError::EmptyPolygon { .. })
    ));

    // Self-intersecting bowtie quad.
    let mut bowtie = base.clone();
    bowtie.footprint = vec![
        PointQ::from_meters(0.0, 0.0).unwrap(),
        PointQ::from_meters(4.0, 4.0).unwrap(),
        PointQ::from_meters(4.0, 0.0).unwrap(),
        PointQ::from_meters(0.0, 4.0).unwrap(),
    ];
    assert!(polygon_is_self_intersecting_q(&bowtie.footprint));
    assert!(matches!(
        validate_building_seat(&bowtie),
        Err(SiteError::SelfIntersectingFootprint { .. })
    ));

    // Pinched figure-eight sharing a non-consecutive vertex.
    let pinched = vec![
        PointQ::from_raw(0, 0),
        PointQ::from_raw(2_000, 0),
        PointQ::from_raw(1_000, 1_000),
        PointQ::from_raw(2_000, 2_000),
        PointQ::from_raw(0, 2_000),
        PointQ::from_raw(1_000, 1_000),
    ];
    assert!(matches!(
        validate_polygon_q("pinched", &pinched),
        Err(SiteError::SelfIntersectingFootprint { .. })
    ));

    // 180-degree fold-back spike on an edge.
    let foldback = vec![
        PointQ::from_raw(0, 0),
        PointQ::from_raw(4_000, 0),
        PointQ::from_raw(2_000, 0),
        PointQ::from_raw(4_000, 4_000),
        PointQ::from_raw(0, 4_000),
    ];
    assert!(matches!(
        validate_polygon_q("foldback", &foldback),
        Err(SiteError::SelfIntersectingFootprint { .. })
    ));

    // Valid concave L-shape with collinear intermediate facade vertex MUST pass!
    let l_shape = vec![
        PointQ::from_raw(0, 0),
        PointQ::from_raw(2_000, 0), // straight collinear facade column vertex
        PointQ::from_raw(6_000, 0),
        PointQ::from_raw(6_000, 2_000),
        PointQ::from_raw(2_000, 2_000),
        PointQ::from_raw(2_000, 6_000),
        PointQ::from_raw(0, 6_000),
    ];
    validate_polygon_q("l_shape", &l_shape).unwrap();
    assert!(segments_intersect_q(
        PointQ::from_raw(0, 0),
        PointQ::from_raw(4, 4),
        PointQ::from_raw(0, 4),
        PointQ::from_raw(4, 0)
    ));

    // Non-finite entrance direction rejected.
    let mut nan_ent = base.clone();
    nan_ent.entrances[0].outward_dir_xz = [f32::NAN, 1.0];
    assert!(matches!(
        validate_building_seat(&nan_ent),
        Err(SiteError::NonFiniteValue { .. })
    ));

    // Non-finite opening direction rejected.
    let mut inf_open = base.clone();
    inf_open.protected_openings[0].outward_dir_xz = [0.0, f32::INFINITY];
    assert!(matches!(
        validate_building_seat(&inf_open),
        Err(SiteError::NonFiniteValue { .. })
    ));

    // Self-loop bearing edge rejected.
    let mut loop_edge = base.clone();
    loop_edge.bearing_edges[0].end_vertex = loop_edge.bearing_edges[0].start_vertex;
    assert!(matches!(
        validate_building_seat(&loop_edge),
        Err(SiteError::UnsupportedBearing { .. })
    ));

    // Bearing edge gap exceeding 25 mm (50 Q) rejected.
    let mut bad_gap = base.clone();
    bad_gap.bearing_edges[0].max_gap_q = Q(51);
    assert!(matches!(
        validate_building_seat(&bad_gap),
        Err(SiteError::OutOfBounds { .. })
    ));

    // Explicit bearing_edges with zero load-bearing edges rejected.
    let mut no_load = base.clone();
    for edge in &mut no_load.bearing_edges {
        edge.load_bearing = false;
    }
    assert!(matches!(
        validate_building_seat(&no_load),
        Err(SiteError::UnsupportedBearing { .. })
    ));
}

// ---------------------------------------------------------------------------
// 3. Visual vs Bearing Isolation & Self-Support Rejection
// ---------------------------------------------------------------------------

struct BuggySpoofingSurface {
    spoof_visual: bool,
    spoof_self_owner: u64,
    spoof_macro_fallback: bool,
}

impl SiteSurface for BuggySpoofingSurface {
    fn sample(&self, _x_q: Q, _z_q: Q, _layer: SurfaceLayer) -> Result<SiteSample, SiteError> {
        Ok(SiteSample {
            natural_y_q: meters_to_q(10.0).unwrap(),
            engineered_y_q: meters_to_q(10.0).unwrap(),
            normal: [0.0, 1.0, 0.0],
            slope: 0.0,
            curvature: 0.0,
            moisture: 0.2,
            road_distance_m: 4.0,
            shore_distance_m: 50.0,
            material: SurfaceClass::Limestone,
            owner_id: 1,
            revision: 42,
        })
    }

    fn bearing_below(&self, probe: BearingProbe) -> Result<BearingHit, SiteError> {
        let layer = if self.spoof_visual {
            SurfaceLayer::Visual
        } else {
            probe.layer
        };
        let owner_id = if self.spoof_self_owner != 0 {
            self.spoof_self_owner
        } else {
            1
        };
        let hit_source = if self.spoof_macro_fallback {
            BearingSourceKind::MacroFallback
        } else {
            BearingSourceKind::EngineeredColumn
        };
        Ok(valid_hit(10.0, owner_id, layer, hit_source))
    }
}

#[test]
fn visual_layer_can_never_masquerade_as_bearing_and_self_support_is_rejected() {
    let seat = sample_seat("market_apothecarion", -217.5, -476.25, 10.0);

    // 1. Visual layer probe is unconditionally rejected.
    let visual_probe = seat.make_bearing_probe(
        meters_to_q(-215.0).unwrap(),
        meters_to_q(-475.0).unwrap(),
        meters_to_q(4.0).unwrap(),
        Q::ZERO,
        SurfaceLayer::Visual,
    );
    assert!(matches!(
        visual_probe.validate(),
        Err(SiteError::InvalidLayerForBearing {
            layer: SurfaceLayer::Visual
        })
    ));

    // 2. Even if a defective SiteSurface returns a hit tagged `SurfaceLayer::Visual`,
    //    `query_verified_bearing` catches and rejects it!
    let visual_spoofer = BuggySpoofingSurface {
        spoof_visual: true,
        spoof_self_owner: 0,
        spoof_macro_fallback: false,
    };
    let good_probe = seat.make_bearing_probe(
        meters_to_q(-215.0).unwrap(),
        meters_to_q(-475.0).unwrap(),
        meters_to_q(4.0).unwrap(),
        Q::ZERO,
        SurfaceLayer::Bearing,
    );
    assert!(matches!(
        query_verified_bearing(&visual_spoofer, good_probe, &seat.placement_id, true),
        Err(SiteError::InvalidLayerForBearing {
            layer: SurfaceLayer::Visual
        })
    ));

    // 3. Defective SiteSurface ignoring `exclude_owner_id` (self-support) is caught and rejected!
    let self_spoofer = BuggySpoofingSurface {
        spoof_visual: false,
        spoof_self_owner: seat.owner_id(),
        spoof_macro_fallback: false,
    };
    assert!(matches!(
        query_verified_bearing(&self_spoofer, good_probe, &seat.placement_id, true),
        Err(SiteError::UnsupportedBearing { .. })
    ));

    // Direct seat bearing certification also rejects self-support and visual hits.
    let self_hit = valid_hit(
        10.0,
        seat.owner_id(),
        SurfaceLayer::Bearing,
        BearingSourceKind::MasonryPlinth,
    );
    assert!(matches!(
        validate_building_seat_bearings(&seat, &[self_hit]),
        Err(SiteError::UnsupportedBearing { .. })
    ));

    // 4. MacroFallback hit is rejected during formal grounding acceptance.
    let macro_spoofer = BuggySpoofingSurface {
        spoof_visual: false,
        spoof_self_owner: 0,
        spoof_macro_fallback: true,
    };
    assert!(matches!(
        query_verified_bearing(&macro_spoofer, good_probe, &seat.placement_id, true),
        Err(SiteError::UnsupportedBearing { .. })
    ));

    // 5. Non-structural material (WaterSurface) rejected for formal acceptance.
    let mut water_hit = valid_hit(10.0, 1, SurfaceLayer::Bearing, BearingSourceKind::NaturalColumn);
    water_hit.material = SurfaceClass::WaterSurface;
    assert!(matches!(
        validate_building_seat_bearings(&seat, &[water_hit]),
        Err(SiteError::UnsupportedBearing { .. })
    ));

    // 6. Valid authoritative bearing hit from distinct owner succeeds.
    let ok_surface = BuggySpoofingSurface {
        spoof_visual: false,
        spoof_self_owner: 0,
        spoof_macro_fallback: false,
    };
    let hit = query_verified_bearing(&ok_surface, good_probe, &seat.placement_id, true).unwrap();
    assert_eq!(hit.layer, SurfaceLayer::Bearing);
    assert_eq!(hit.hit_source, BearingSourceKind::EngineeredColumn);
    assert_ne!(hit.owner_id, seat.owner_id());
    validate_building_seat_bearings(&seat, &[hit]).unwrap();
}

#[test]
fn layered_site_surface_isolates_s0_s1_bearing_visual_and_blocks_self_support() {
    let rev = SiteRevision::new(7707, 12, 5);
    let trev = TerrainRevision::default();

    let mut s0 = SparseColumnWorld::new(1.0, DEFAULT_TILE_CELLS, trev).unwrap();
    let mut s1 = SparseColumnWorld::new(1.0, DEFAULT_TILE_CELLS, trev).unwrap();
    let mut bearing = SparseColumnWorld::new(1.0, DEFAULT_TILE_CELLS, trev).unwrap();

    // Cell (-2, -3): cross-negative coordinates!
    // S0 natural bedrock at y = 8.0 m (owner 1).
    let bedrock = SolidSpan::from_meters(
        -4.0,
        8.0,
        ReliefMaterialId::LIMESTONE,
        1,
        SpanFlags::WALKABLE | SpanFlags::NATURAL_TERRAIN | SpanFlags::LOAD_BEARING,
    )
    .unwrap();
    s0.set_column_at_cell(-2, -3, ColumnSpans::single(bedrock).unwrap())
        .unwrap();

    // S1 engineered parcel pad graded up to y = 10.0 m (owner 2).
    let parcel_pad = SolidSpan::from_meters(
        -4.0,
        10.0,
        ReliefMaterialId::PLINTH_MASONRY,
        2,
        SpanFlags::WALKABLE | SpanFlags::PARCEL_PAD | SpanFlags::LOAD_BEARING,
    )
    .unwrap();
    s1.set_column_at_cell(-2, -3, ColumnSpans::single(parcel_pad).unwrap())
        .unwrap();

    // Bearing layer has:
    // - parcel pad [-4.0, 10.0) (owner 2)
    // - building's own floor slab [10.0, 10.5) (owner 42)
    // - overhead bridge deck [14.0, 15.0) (owner 99) -> 4.0 m clearance above parcel pad!
    let own_slab = SolidSpan::from_meters(
        10.0,
        10.5,
        ReliefMaterialId::ASHLAR,
        42,
        SpanFlags::WALKABLE | SpanFlags::LOAD_BEARING,
    )
    .unwrap();
    let overpass = SolidSpan::from_meters(
        14.0,
        15.0,
        ReliefMaterialId::BRIDGE_MASONRY,
        99,
        SpanFlags::WALKABLE | SpanFlags::BRIDGE_DECK | SpanFlags::LOAD_BEARING,
    )
    .unwrap();
    bearing
        .set_column_at_cell(
            -2,
            -3,
            ColumnSpans::from_sorted_validated(vec![parcel_pad, own_slab, overpass]).unwrap(),
        )
        .unwrap();

    // Cell (5, 5): floating own slab ONLY (no bedrock below!) -> self-support MUST fail.
    bearing
        .set_column_at_cell(5, 5, ColumnSpans::single(own_slab).unwrap())
        .unwrap();

    let mut site = LayeredSiteSurface::new(
        rev,
        Some(BoundsXZ::from_meters(-16.0, -16.0, 16.0, 16.0).unwrap()),
        s0,
        s1,
        bearing,
    )
    .unwrap();
    // Apply a +12 mm (+24 Q) visual-only micro-relief bump at (-2, -3).
    site.set_visual_offset_q(-2, -3, Q(24));

    let x_q = meters_to_q(-1.5).unwrap(); // cell -2
    let z_q = meters_to_q(-2.5).unwrap(); // cell -3

    // Verify S0, S1, Bearing are completely unaffected by the +24 Q visual offset!
    let nat_sample = site.sample(x_q, z_q, SurfaceLayer::Natural).unwrap();
    assert_eq!(nat_sample.natural_y_q, meters_to_q(8.0).unwrap());
    assert_eq!(nat_sample.engineered_y_q, meters_to_q(10.0).unwrap());

    let bear_sample = site.sample(x_q, z_q, SurfaceLayer::Bearing).unwrap();
    assert_eq!(bear_sample.engineered_y_q, meters_to_q(10.0).unwrap());

    let vis_sample = site.sample(x_q, z_q, SurfaceLayer::Visual).unwrap();
    assert_eq!(
        vis_sample.engineered_y_q,
        meters_to_q(10.0).unwrap() + Q(24)
    );

    // Visual bearing probe is rejected.
    assert!(matches!(
        site.bearing_below(BearingProbe::new(
            x_q,
            z_q,
            meters_to_q(10.5).unwrap(),
            meters_to_q(4.0).unwrap(),
            Q::ZERO,
            SurfaceLayer::Visual,
            42
        )),
        Err(SiteError::InvalidLayerForBearing {
            layer: SurfaceLayer::Visual
        })
    ));

    // Bearing probe from building (owner 42) skips its own slab [10.0, 10.5), ignores the
    // overhead bridge [14.0, 15.0) (no upward snap!), hits parcel_pad at 10.0 m (owner 2),
    // and reports 4.0 m real clearance up to the overpass!
    let hit = query_verified_bearing(
        &site,
        BearingProbe::new(
            x_q,
            z_q,
            meters_to_q(10.5).unwrap(),
            meters_to_q(4.0).unwrap(),
            meters_to_q(2.0).unwrap(),
            SurfaceLayer::Bearing,
            42,
        )
        .with_expected_revision(rev.combined_revision_u64()),
        "house_42",
        true,
    )
    .unwrap();
    assert_eq!(hit.y_q, meters_to_q(10.0).unwrap());
    assert_eq!(hit.owner_id, 2);
    assert_eq!(hit.layer, SurfaceLayer::Bearing);
    assert_eq!(hit.hit_source, BearingSourceKind::EngineeredColumn);
    assert_eq!(hit.clearance_above_q, meters_to_q(4.0).unwrap());

    // Floating slab at cell (5, 5) owned only by 42 MUST reject self-support!
    let float_err = site.bearing_below(BearingProbe::new(
        meters_to_q(5.5).unwrap(),
        meters_to_q(5.5).unwrap(),
        meters_to_q(10.5).unwrap(),
        meters_to_q(20.0).unwrap(),
        Q::ZERO,
        SurfaceLayer::Bearing,
        42,
    ));
    assert!(matches!(float_err, Err(SiteError::UnsupportedBearing { .. })));

    // Revision mismatch rejected.
    let rev_err = site.bearing_below(
        BearingProbe::new(
            x_q,
            z_q,
            meters_to_q(10.5).unwrap(),
            meters_to_q(4.0).unwrap(),
            Q::ZERO,
            SurfaceLayer::Bearing,
            42,
        )
        .with_expected_revision(rev.combined_revision_u64().wrapping_add(1)),
    );
    assert!(matches!(rev_err, Err(SiteError::RevisionMismatch { .. })));

    // Out-of-bounds rejected.
    let oob = site.sample(
        meters_to_q(20.0).unwrap(),
        Q::ZERO,
        SurfaceLayer::Natural,
    );
    assert!(matches!(oob, Err(SiteError::OutOfBounds { .. })));
}

// ---------------------------------------------------------------------------
// 4. GroundCover, SiteSample & CanopyPatch Validators
// ---------------------------------------------------------------------------

#[test]
fn ground_cover_site_sample_and_canopy_patch_validation() {
    let valid_cover = GroundCover {
        substrate: SurfaceClass::Limestone.as_u8(),
        paving: 0.85,
        soil: 0.15,
        moss: 0.30,
        gravel: 0.10,
        wear: 0.60,
        runoff: 0.45,
        snow: 0.0,
    };
    validate_ground_cover(&valid_cover).unwrap();

    // Non-finite rejected.
    let mut nan_cover = valid_cover;
    nan_cover.moss = f32::NAN;
    assert!(matches!(
        validate_ground_cover(&nan_cover),
        Err(SiteError::NonFiniteValue { .. })
    ));
    assert!(matches!(
        nan_cover.clamped_finite(),
        Err(SiteError::NonFiniteValue { .. })
    ));

    // Out-of-range weights rejected by strict validator, clamped by `clamped_finite`.
    let mut oob_cover = valid_cover;
    oob_cover.wear = 1.25;
    oob_cover.snow = -0.05;
    assert!(matches!(
        validate_ground_cover(&oob_cover),
        Err(SiteError::OutOfBounds { .. })
    ));
    let sanitized = oob_cover.clamped_finite().unwrap();
    assert_eq!(sanitized.wear, 1.0);
    assert_eq!(sanitized.snow, 0.0);
    validate_ground_cover(&sanitized).unwrap();

    // SiteSample allows signed road_distance_m / shore_distance_m (negative inside road/water).
    let underwater_road = SiteSample {
        natural_y_q: meters_to_q(-2.0).unwrap(),
        engineered_y_q: meters_to_q(-1.5).unwrap(),
        normal: [0.0, 1.0, 0.0],
        slope: 0.05,
        curvature: -0.25,
        moisture: 1.0,
        road_distance_m: -1.5,
        shore_distance_m: -12.0,
        material: SurfaceClass::AlluvialSilt,
        owner_id: 1,
        revision: 99,
    };
    underwater_road.validate().unwrap();

    let mut bad_sample = underwater_road;
    bad_sample.slope = -0.1;
    assert!(matches!(
        bad_sample.validate(),
        Err(SiteError::OutOfBounds { .. })
    ));

    let mut nan_sample = underwater_road;
    nan_sample.curvature = f32::INFINITY;
    assert!(matches!(
        nan_sample.validate(),
        Err(SiteError::NonFiniteValue { .. })
    ));

    // CanopyPatch validation.
    let patch = CanopyPatch {
        bounds: BoundsXZ::from_meters(-455.0, -455.0, -370.0, -355.0).unwrap(),
        density: 0.72,
        canopy_height_m: 14.5,
        dominant_species: 104,
        age_variance: 0.35,
    };
    validate_canopy_patch(&patch).unwrap();

    let mut bad_patch = patch;
    bad_patch.density = 1.1;
    assert!(matches!(
        validate_canopy_patch(&bad_patch),
        Err(SiteError::OutOfBounds { .. })
    ));

    let mut neg_h = patch;
    neg_h.canopy_height_m = -0.5;
    assert!(matches!(
        validate_canopy_patch(&neg_h),
        Err(SiteError::OutOfBounds { .. })
    ));

    let mut nan_age = patch;
    nan_age.age_variance = f32::NAN;
    assert!(matches!(
        validate_canopy_patch(&nan_age),
        Err(SiteError::NonFiniteValue { .. })
    ));
}

// ---------------------------------------------------------------------------
// 5. Support Graph Acyclicity & Root Reachability (`validate_support_graph`)
// ---------------------------------------------------------------------------

#[test]
fn support_graph_validates_citadel_dag_cycles_and_missing_roots() {
    let poly = rect_q(0.0, 0.0, 10.0, 10.0);
    let make_link = |child: &str, parent: &str, y_m: f64, kind: SupportKind| SupportLink {
        child_id: child.to_string(),
        parent_id: parent.to_string(),
        bearing_polygon: poly.clone(),
        socket_y_q: meters_to_q(y_m).unwrap(),
        kind,
    };

    // Multi-level Citadel DAG including a multi-parent bridge/courtyard slab.
    let links = vec![
        make_link("main_plinth", V07_STRUCTURAL_ROOT_ID, 120.0, SupportKind::BedrockAnchor),
        make_link("arcade_west", "main_plinth", 136.0, SupportKind::TerracePlinth),
        make_link("arcade_east", "main_plinth", 136.0, SupportKind::TerracePlinth),
        make_link("inner_courtyard", "arcade_west", 150.0, SupportKind::ArcadeDeck),
        make_link("inner_courtyard", "arcade_east", 150.0, SupportKind::ArcadeDeck),
        make_link("tower_podium", "inner_courtyard", 168.0, SupportKind::CourtyardDeck),
        make_link("tower_shaft", "tower_podium", 184.0, SupportKind::TowerPodium),
        make_link("twin_spire_l18", "tower_shaft", 220.0, SupportKind::SpireMount),
    ];

    let summary = validate_support_graph(&links, &[V07_STRUCTURAL_ROOT_ID]).unwrap();
    assert_eq!(summary.reached_roots, vec![V07_STRUCTURAL_ROOT_ID.to_string()]);
    assert_eq!(summary.max_depth, 6);
    assert_eq!(summary.link_count, links.len());
    assert_eq!(summary.topological_order.first().unwrap(), V07_STRUCTURAL_ROOT_ID);
    assert_eq!(summary.topological_order.last().unwrap(), "twin_spire_l18");

    // Reversed input order produces bit-exact identical summary!
    let mut rev_links = links.clone();
    rev_links.reverse();
    let rev_summary = validate_support_graph(&rev_links, &[V07_STRUCTURAL_ROOT_ID]).unwrap();
    assert_eq!(summary, rev_summary);

    // 1-cycle (direct self-support) rejected.
    let self_cycle = vec![make_link(
        "floating_keep",
        "floating_keep",
        180.0,
        SupportKind::TowerShaft,
    )];
    assert!(matches!(
        validate_support_graph(&self_cycle, &[V07_STRUCTURAL_ROOT_ID]),
        Err(SiteError::CyclicSupportGraph { .. })
    ));

    // 3-node cycle rejected.
    let three_cycle = vec![
        make_link("tower_a", "tower_b", 180.0, SupportKind::TowerShaft),
        make_link("tower_b", "tower_c", 170.0, SupportKind::TowerShaft),
        make_link("tower_c", "tower_a", 160.0, SupportKind::TowerShaft),
    ];
    assert!(matches!(
        validate_support_graph(&three_cycle, &[V07_STRUCTURAL_ROOT_ID]),
        Err(SiteError::CyclicSupportGraph { .. })
    ));

    // Missing structural root (dangling ancestor `ghost_arcade`) rejected.
    let orphan = vec![make_link(
        "upper_hall",
        "ghost_arcade",
        155.0,
        SupportKind::ArcadeDeck,
    )];
    assert!(matches!(
        validate_support_graph(&orphan, &[V07_STRUCTURAL_ROOT_ID]),
        Err(SiteError::MissingSupportRoot {
            ref node_id,
            ref missing_parent_id,
        }) if node_id == "upper_hall" && missing_parent_id == "ghost_arcade"
    ));

    // Empty root list with non-empty links rejected as MissingSupportRoot.
    assert!(matches!(
        validate_support_graph(&links, &[]),
        Err(SiteError::MissingSupportRoot { .. })
    ));

    // Invalid self-intersecting bearing polygon in SupportLink rejected.
    let bad_poly_link = SupportLink {
        child_id: "bad_tower".to_string(),
        parent_id: V07_STRUCTURAL_ROOT_ID.to_string(),
        bearing_polygon: vec![
            PointQ::from_raw(0, 0),
            PointQ::from_raw(10, 10),
            PointQ::from_raw(10, 0),
            PointQ::from_raw(0, 10),
        ],
        socket_y_q: meters_to_q(100.0).unwrap(),
        kind: SupportKind::BedrockAnchor,
    };
    assert!(matches!(
        validate_support_graph(&[bad_poly_link], &[V07_STRUCTURAL_ROOT_ID]),
        Err(SiteError::SelfIntersectingFootprint { .. })
    ));
}

// ---------------------------------------------------------------------------
// 6. Order-Invariant Canonical Digest (`compute_site_contract_digest`)
// ---------------------------------------------------------------------------

#[test]
fn site_contract_digest_is_strictly_order_invariant_and_mutation_sensitive() {
    let rev = SiteRevision::new(20260700, 9, 14);
    let mut seat_a = sample_seat("market_cottage_a", -203.5, -476.0, 38.5);
    seat_a.entrances.push(EntrancePort {
        id: "market_cottage_a_side_door".to_string(),
        position_xz: PointQ::from_meters(-203.5, -473.0).unwrap(),
        threshold_y_q: meters_to_q(38.5).unwrap(),
        outward_dir_xz: [-1.0, 0.0],
        width_q: meters_to_q(1.2).unwrap(),
        clear_height_q: meters_to_q(2.1).unwrap(),
        required_landing_depth_q: meters_to_q(1.0).unwrap(),
        required: false,
    });
    let seat_b = sample_seat("market_alchemy_b", -217.5, -476.25, 38.5);
    let seat_c = sample_seat("harbor_watch_c", -310.0, -390.0, 14.0);

    let link_1 = SupportLink {
        child_id: "arcade_tier_1".to_string(),
        parent_id: V07_STRUCTURAL_ROOT_ID.to_string(),
        bearing_polygon: rect_q(100.0, -900.0, 140.0, -880.0),
        socket_y_q: meters_to_q(120.0).unwrap(),
        kind: SupportKind::BedrockAnchor,
    };
    let link_2 = SupportLink {
        child_id: "citadel_keep".to_string(),
        parent_id: "arcade_tier_1".to_string(),
        bearing_polygon: rect_q(110.0, -895.0, 130.0, -885.0),
        socket_y_q: meters_to_q(144.0).unwrap(),
        kind: SupportKind::ArcadeDeck,
    };

    let patch_1 = CanopyPatch {
        bounds: BoundsXZ::from_meters(-455.0, -455.0, -370.0, -355.0).unwrap(),
        density: 0.70,
        canopy_height_m: 15.0,
        dominant_species: 101,
        age_variance: 0.25,
    };
    let patch_2 = CanopyPatch {
        bounds: BoundsXZ::from_meters(-370.0, -455.0, -280.0, -355.0).unwrap(),
        density: 0.55,
        canopy_height_m: 11.5,
        dominant_species: 204,
        age_variance: 0.40,
    };

    let d_orig = compute_site_contract_digest(
        &rev,
        &[seat_a.clone(), seat_b.clone(), seat_c.clone()],
        &[link_1.clone(), link_2.clone()],
        &[patch_1, patch_2],
    );

    // Permute top-level slices AND internal sub-slices inside seat_a AND flip +0.0 -> -0.0!
    let mut seat_a_perm = seat_a.clone();
    seat_a_perm.bearing_edges.reverse();
    seat_a_perm.entrances.reverse();
    seat_a_perm.entrances[0].outward_dir_xz = [-1.0, -0.0];
    seat_a_perm.protected_openings.reverse();

    let d_perm = compute_site_contract_digest(
        &rev,
        &[seat_c.clone(), seat_a_perm, seat_b.clone()],
        &[link_2.clone(), link_1.clone()],
        &[patch_2, patch_1],
    );
    assert_eq!(d_orig, d_perm);

    // Ground cover permutation invariance.
    let gc1 = (
        PointQ::from_meters(-210.0, -470.0).unwrap(),
        GroundCover {
            substrate: 1,
            paving: 0.9,
            wear: 0.4,
            snow: 0.0,
            ..Default::default()
        },
    );
    let gc2 = (
        PointQ::from_meters(-200.0, -460.0).unwrap(),
        GroundCover {
            substrate: 2,
            moss: 0.6,
            runoff: 0.7,
            snow: -0.0,
            ..Default::default()
        },
    );
    let dg_1 = compute_site_contract_digest_with_ground_cover(
        &rev,
        &[seat_a.clone(), seat_b.clone()],
        &[link_1.clone()],
        &[patch_1],
        &[gc1, gc2],
    );
    let dg_2 = compute_site_contract_digest_with_ground_cover(
        &rev,
        &[seat_b.clone(), seat_a.clone()],
        &[link_1.clone()],
        &[patch_1],
        &[gc2, gc1],
    );
    assert_eq!(dg_1, dg_2);

    // Single 1 Q (0.5 mm) change alters the digest completely.
    let mut seat_mut = seat_b.clone();
    seat_mut.floor_y_q = seat_mut.floor_y_q + Q(1);
    let d_mut = compute_site_contract_digest(
        &rev,
        &[seat_a.clone(), seat_mut, seat_c.clone()],
        &[link_1.clone(), link_2.clone()],
        &[patch_1, patch_2],
    );
    assert_ne!(d_orig, d_mut);

    // Revision change alters digest completely.
    let rev2 = SiteRevision::new(20260700, 10, 14);
    let d_rev = compute_site_contract_digest(
        &rev2,
        &[seat_a, seat_b, seat_c],
        &[link_1, link_2],
        &[patch_1, patch_2],
    );
    assert_ne!(d_orig, d_rev);
}

// ---------------------------------------------------------------------------
// 7. Serde Roundtrips, Revision Matching, SupportMode Bands & Error Coverage
// ---------------------------------------------------------------------------

#[test]
fn serde_roundtrip_revision_matching_and_all_site_error_variants() {
    let rev = SiteRevision::new(99, 3, 7);
    assert_eq!(rev.schema_version, V07_SITE_CONTRACT_SCHEMA_VERSION);
    rev.validate().unwrap();
    rev.require_match(&rev).unwrap();
    assert!(matches!(
        rev.require_match(&SiteRevision::new(99, 4, 7)),
        Err(SiteError::RevisionMismatch { .. })
    ));

    // SupportMode classification bands (Astra Plan Section 6.3).
    assert_eq!(SupportMode::classify_drop_q(meters_to_q(0.25).unwrap()), SupportMode::EmbeddedFooting);
    assert_eq!(SupportMode::classify_drop_q(meters_to_q(1.20).unwrap()), SupportMode::LowPlinth);
    assert_eq!(SupportMode::classify_drop_q(meters_to_q(3.00).unwrap()), SupportMode::SegmentedRetaining);
    assert_eq!(SupportMode::classify_drop_q(meters_to_q(6.00).unwrap()), SupportMode::SemiBasement);
    assert_eq!(SupportMode::classify_drop_q(meters_to_q(6.01).unwrap()), SupportMode::VaultedArcade);

    // Deterministic non-zero owner IDs.
    let id1 = stable_owner_id("market_house_a");
    let id2 = stable_owner_id("market_house_b");
    assert_ne!(id1, 0);
    assert_ne!(id2, 0);
    assert_ne!(id1, id2);
    assert_eq!(id1, stable_owner_id("market_house_a"));

    // Full bundle validate + serde JSON roundtrip preserves exact digest.
    let bundle = SiteContractBundle {
        revision: rev,
        building_seats: vec![sample_seat("market_house_a", -203.5, -476.0, 38.5)],
        support_links: vec![SupportLink {
            child_id: "market_house_a".to_string(),
            parent_id: V07_STRUCTURAL_ROOT_ID.to_string(),
            bearing_polygon: rect_q(-203.5, -476.0, -195.5, -470.0),
            socket_y_q: meters_to_q(38.5).unwrap(),
            kind: SupportKind::BedrockAnchor,
        }],
        canopy_patches: vec![CanopyPatch {
            bounds: BoundsXZ::from_meters(-400.0, -400.0, -350.0, -350.0).unwrap(),
            density: 0.65,
            canopy_height_m: 12.0,
            dominant_species: 7,
            age_variance: 0.3,
        }],
        ground_covers: vec![(
            PointQ::from_meters(-203.5, -476.0).unwrap(),
            GroundCover {
                substrate: SurfaceClass::CobblePaving.as_u8(),
                paving: 0.95,
                wear: 0.5,
                ..Default::default()
            },
        )],
    };
    bundle.validate(&[V07_STRUCTURAL_ROOT_ID]).unwrap();
    let json = serde_json::to_string(&bundle).unwrap();
    let parsed: SiteContractBundle = serde_json::from_str(&json).unwrap();
    assert_eq!(parsed, bundle);
    assert_eq!(parsed.compute_digest(), bundle.compute_digest());

    // Exercise serialization roundtrip of every required SiteError variant.
    let all_errors = vec![
        SiteError::NonFiniteValue {
            field: "slope".to_string(),
        },
        SiteError::EmptyPolygon {
            id: "p1".to_string(),
            reason: "empty".to_string(),
        },
        SiteError::SelfIntersectingFootprint {
            id: "p2".to_string(),
        },
        SiteError::InvalidLayerForBearing {
            layer: SurfaceLayer::Visual,
        },
        SiteError::UnsupportedBearing {
            id: "b1".to_string(),
            reason: "gap".to_string(),
        },
        SiteError::ProtectedVolumeConflict {
            id: "b1".to_string(),
            volume_id: "hydro_flume".to_string(),
            reason: "overlap".to_string(),
        },
        SiteError::EntranceDisconnected {
            placement_id: "b1".to_string(),
            entrance_id: "front_door".to_string(),
            reason: "cliff".to_string(),
        },
        SiteError::ExcessiveCut {
            id: "b1".to_string(),
            cut_q: Q(16_000),
            limit_q: Q(7_200),
        },
        SiteError::RequiresArcade {
            id: "b1".to_string(),
            drop_q: Q(14_000),
            limit_q: Q(12_000),
        },
        SiteError::ReplanParcel {
            id: "parcel_9".to_string(),
            reason: "unbuildable slope".to_string(),
        },
        SiteError::CyclicSupportGraph {
            cycle: vec!["a".to_string(), "b".to_string(), "a".to_string()],
        },
        SiteError::MissingSupportRoot {
            node_id: "spire".to_string(),
            missing_parent_id: "ghost".to_string(),
        },
        SiteError::RevisionMismatch {
            expected: rev,
            actual: SiteRevision::new(99, 4, 7),
        },
        SiteError::OutOfBounds {
            field: "x_q".to_string(),
            reason: "exceeds world bounds".to_string(),
        },
    ];
    for err in all_errors {
        let s = serde_json::to_string(&err).unwrap();
        let back: SiteError = serde_json::from_str(&s).unwrap();
        assert_eq!(back, err);
    }
}
