//! WP-070-J comprehensive verification suite for v0.7.0 foundation bearing solver,
//! signed cut-vs-fill classification, structural segmentation, adjacent shared-wall
//! terrace merging, and upper/lower support DAG verification (`seed_core::relief::foundation`
//! and `seed_core::relief::foundation::bearing_graph`).

use seed_core::relief::composition_spec::BuildingEnvelopeSpec;
use seed_core::relief::foundation::{
    BasementOpeningKind, BearingGraph, BearingGraphPolicy, BearingLimits,
    BuildingFootprintTransform, SharedWallMergePolicy, SupportNodeSpec,
    V07_EMBEDDED_FOOTING_MAX_Q, V07_LOW_PLINTH_MAX_Q, V07_SEGMENTED_RETAINING_MAX_Q,
    V07_SEMI_BASEMENT_MAX_Q, build_transformed_building_seat, building_seat_from_envelope,
    merge_adjacent_shared_wall_terraces, polygon_contained_in_polygon_q, solve_bearing_graph,
    solve_building_seat, solve_building_seats_with_shared_walls,
};
use seed_core::relief::site_contract::{
    BearingEdge, BearingHit, BearingProbe, BearingSourceKind, BoundsXZ, BuildingSeat, EntrancePort,
    LayeredSiteSurface, Opening, OpeningKind, PointQ, SiteError, SiteRevision, SiteSample,
    SiteSurface, SupportKind, SupportLink, SupportMode, SurfaceClass, SurfaceLayer,
    V07_MAX_BEARING_GAP_Q, V07_STRUCTURAL_ROOT_ID,
};
use seed_core::relief::{
    ColumnSpans, DEFAULT_TILE_CELLS, ProtectedGeometry, ProtectedVolume, Q, ReliefMaterialId,
    SolidSpan, SpanFlags, SparseColumnWorld, TerrainRevision, meters_to_q,
};

// ---------------------------------------------------------------------------
// Synthetic Analytical SiteSurface Doubles for Exact Positive & Negative Tests
// ---------------------------------------------------------------------------

struct PlaneSiteSurface {
    origin_xz_m: [f64; 2],
    origin_y_m: f64,
    slope_x: f64,
    slope_z: f64,
    material: SurfaceClass,
    source: BearingSourceKind,
    owner_id: u64,
    thickness_m: f64,
    revision: u64,
    /// Optional void box `[min_x, min_z, max_x, max_z]` where no bearing exists.
    void_box: Option<[f64; 4]>,
    /// Optional water channel strip `[min_x, min_z, max_x, max_z, bed_y_m]`.
    water_channel: Option<[f64; 5]>,
    /// Optional cliff drop south of `z >= cliff_z` by `cliff_drop_m`.
    cliff: Option<(f64, f64)>,
}

impl PlaneSiteSurface {
    fn flat(elevation_m: f64) -> Self {
        Self {
            origin_xz_m: [0.0, 0.0],
            origin_y_m: elevation_m,
            slope_x: 0.0,
            slope_z: 0.0,
            material: SurfaceClass::Limestone,
            source: BearingSourceKind::EngineeredColumn,
            owner_id: 1,
            thickness_m: 16.0,
            revision: 7,
            void_box: None,
            water_channel: None,
            cliff: None,
        }
    }

    fn sloped(origin_xz_m: [f64; 2], origin_y_m: f64, slope_x: f64, slope_z: f64) -> Self {
        Self {
            origin_xz_m,
            origin_y_m,
            slope_x,
            slope_z,
            ..Self::flat(origin_y_m)
        }
    }

    fn eval_surface(&self, x_m: f64, z_m: f64) -> Option<(f64, SurfaceClass)> {
        if let Some([x0, z0, x1, z1]) = self.void_box {
            if x_m >= x0 && x_m <= x1 && z_m >= z0 && z_m <= z1 {
                return None;
            }
        }
        if let Some([x0, z0, x1, z1, bed_y]) = self.water_channel {
            if x_m >= x0 && x_m <= x1 && z_m >= z0 && z_m <= z1 {
                return Some((bed_y, SurfaceClass::WaterChannelStone));
            }
        }
        let mut y = self.origin_y_m
            + (x_m - self.origin_xz_m[0]) * self.slope_x
            + (z_m - self.origin_xz_m[1]) * self.slope_z;
        if let Some((cliff_z, drop_m)) = self.cliff {
            if z_m >= cliff_z {
                y -= drop_m;
            }
        }
        Some((y, self.material))
    }
}

impl SiteSurface for PlaneSiteSurface {
    fn sample(&self, x_q: Q, z_q: Q, layer: SurfaceLayer) -> Result<SiteSample, SiteError> {
        let x_m = x_q.to_meters();
        let z_m = z_q.to_meters();
        let Some((y_m, mat)) = self.eval_surface(x_m, z_m) else {
            return Err(SiteError::OutOfBounds {
                field: "plane_site_surface".to_string(),
                reason: "point lies in void".to_string(),
            });
        };
        let y_q = meters_to_q(y_m)?;
        let _ = layer;
        let nx = -self.slope_x;
        let nz = -self.slope_z;
        let len = (nx * nx + 1.0 + nz * nz).sqrt();
        Ok(SiteSample {
            natural_y_q: y_q,
            engineered_y_q: y_q,
            normal: [(nx / len) as f32, (1.0 / len) as f32, (nz / len) as f32],
            slope: (self.slope_x.hypot(self.slope_z)) as f32,
            curvature: 0.0,
            moisture: if mat == SurfaceClass::WaterChannelStone {
                1.0
            } else {
                0.2
            },
            road_distance_m: 2.0,
            shore_distance_m: y_m as f32,
            material: mat,
            owner_id: self.owner_id,
            revision: self.revision,
        })
    }

    fn bearing_below(&self, probe: BearingProbe) -> Result<BearingHit, SiteError> {
        probe.validate()?;
        let x_m = probe.x_q.to_meters();
        let z_m = probe.z_q.to_meters();
        let Some((y_m, mat)) = self.eval_surface(x_m, z_m) else {
            return Err(SiteError::UnsupportedBearing {
                id: "void".to_string(),
                reason: "no solid ground beneath void".to_string(),
            });
        };
        let y_q = meters_to_q(y_m)?;
        if y_q > probe.start_y_q {
            return Err(SiteError::UnsupportedBearing {
                id: "embedded_cut".to_string(),
                reason: format!(
                    "probe start_y_q {} is embedded inside solid span top {}",
                    probe.start_y_q.0, y_q.0
                ),
            });
        }
        let drop_u64 = probe.start_y_q.abs_diff(y_q);
        if drop_u64 > (probe.max_drop_q.0 as u64) {
            return Err(SiteError::UnsupportedBearing {
                id: "too_deep".to_string(),
                reason: format!("drop {} Q exceeds max_drop_q {}", drop_u64, probe.max_drop_q.0),
            });
        }
        let nx = -self.slope_x;
        let nz = -self.slope_z;
        let len = (nx * nx + 1.0 + nz * nz).sqrt();
        Ok(BearingHit {
            y_q,
            normal: [(nx / len) as f32, (1.0 / len) as f32, (nz / len) as f32],
            material: mat,
            hit_source: self.source,
            layer: probe.layer,
            owner_id: self.owner_id,
            span_index: 0,
            solid_thickness_q: meters_to_q(self.thickness_m)?,
            clearance_above_q: Q::MAX,
            revision: self.revision,
        })
    }
}

fn rect_q(min_x: f64, min_z: f64, max_x: f64, max_z: f64) -> Vec<PointQ> {
    vec![
        PointQ::from_meters(min_x, min_z).unwrap(),
        PointQ::from_meters(max_x, min_z).unwrap(),
        PointQ::from_meters(max_x, max_z).unwrap(),
        PointQ::from_meters(min_x, max_z).unwrap(),
    ]
}

fn make_rect_seat(
    id: &str,
    min_x: f64,
    min_z: f64,
    width: f64,
    depth: f64,
    floor_y: f64,
    mode: SupportMode,
    with_entrance: bool,
) -> BuildingSeat {
    let max_x = min_x + width;
    let max_z = min_z + depth;
    let floor_y_q = meters_to_q(floor_y).unwrap();
    let entrances = if with_entrance {
        vec![EntrancePort {
            id: format!("{id}_front_door"),
            position_xz: PointQ::from_meters(min_x + 0.5 * width, max_z).unwrap(),
            threshold_y_q: floor_y_q,
            outward_dir_xz: [0.0, 1.0],
            width_q: meters_to_q(1.6).unwrap(),
            clear_height_q: meters_to_q(2.2).unwrap(),
            required_landing_depth_q: meters_to_q(1.5).unwrap(),
            required: true,
        }]
    } else {
        Vec::new()
    };
    BuildingSeat {
        placement_id: id.to_string(),
        footprint: rect_q(min_x, min_z, max_x, max_z),
        bearing_edges: vec![
            BearingEdge::standard(0, 1),
            BearingEdge::standard(1, 2),
            BearingEdge::standard(2, 3),
            BearingEdge::standard(3, 0),
        ],
        entrances,
        floor_y_q,
        protected_openings: Vec::new(),
        support_mode: mode,
    }
}

fn build_layered_surface_flat_or_hillside(
    min_cell: i64,
    max_cell: i64,
    elev_fn: impl Fn(i64, i64) -> Vec<SolidSpan>,
) -> LayeredSiteSurface {
    let rev = TerrainRevision::default();
    let mut nat = SparseColumnWorld::new(1.0, DEFAULT_TILE_CELLS, rev).unwrap();
    let mut eng = SparseColumnWorld::new(1.0, DEFAULT_TILE_CELLS, rev).unwrap();
    let mut bear = SparseColumnWorld::new(1.0, DEFAULT_TILE_CELLS, rev).unwrap();
    for cz in min_cell..=max_cell {
        for cx in min_cell..=max_cell {
            let spans = elev_fn(cx, cz);
            if !spans.is_empty() {
                let col = ColumnSpans::from_sorted_validated(spans).unwrap();
                nat.set_column_at_cell(cx, cz, col.clone()).unwrap();
                eng.set_column_at_cell(cx, cz, col.clone()).unwrap();
                bear.set_column_at_cell(cx, cz, col).unwrap();
            }
        }
    }
    let bounds = BoundsXZ::from_meters(
        min_cell as f64,
        min_cell as f64,
        (max_cell + 1) as f64,
        (max_cell + 1) as f64,
    )
    .unwrap();
    LayeredSiteSurface::new(SiteRevision::new(70, 1, 1), Some(bounds), nat, eng, bear).unwrap()
}

// ---------------------------------------------------------------------------
// 1. All 5 v0.7 Architectural Foundation Classification Bands & >3m Segmentation
// ---------------------------------------------------------------------------

#[test]
fn v07_foundation_classification_all_five_bands_and_segmentation_proof() {
    let limits = BearingLimits::default();
    assert_eq!(V07_EMBEDDED_FOOTING_MAX_Q, Q(500));
    assert_eq!(V07_LOW_PLINTH_MAX_Q, Q(2_400));
    assert_eq!(V07_SEGMENTED_RETAINING_MAX_Q, Q(6_000));
    assert_eq!(V07_SEMI_BASEMENT_MAX_Q, Q(12_000));

    // Band 1 (0..=0.25 m): EmbeddedFooting
    let surf_level = PlaneSiteSurface::flat(30.0);
    let seat_level = make_rect_seat("house_level", 0.0, 0.0, 8.0, 6.0, 30.10, SupportMode::Adaptive, true);
    let plan_level = solve_building_seat(&seat_level, &surf_level, &limits).unwrap();
    assert_eq!(plan_level.resolved_mode, SupportMode::EmbeddedFooting);
    assert_eq!(plan_level.max_air_gap_q, Q::ZERO);
    assert!(plan_level.all_sources_authoritative);
    assert!(!plan_level.used_macro_fallback);
    assert_eq!(plan_level.entrance_connections.len(), 1);
    assert!(plan_level.entrance_connections[0].connected);
    assert_eq!(plan_level.entrance_connections[0].riser_count, 0);
    assert!(!plan_level.segmentation.required_by_exposure);
    assert!(plan_level.segmentation.is_properly_segmented);
    assert!(!plan_level.collision_segments.is_empty());

    // Band 2 (0.25..=1.20 m): LowPlinth + entrance porch steps
    let surf_low = PlaneSiteSurface::flat(29.15);
    let seat_low = make_rect_seat("house_low", 0.0, 0.0, 8.0, 6.0, 30.0, SupportMode::Adaptive, true);
    let plan_low = solve_building_seat(&seat_low, &surf_low, &limits).unwrap();
    assert_eq!(plan_low.resolved_mode, SupportMode::LowPlinth);
    assert_eq!(plan_low.signed_deltas.max_fill_depth_q, meters_to_q(0.85).unwrap());
    assert_eq!(plan_low.signed_deltas.max_cut_depth_q, Q::ZERO);
    assert!(plan_low.entrance_connections[0].connected);
    assert!(plan_low.entrance_connections[0].riser_count >= 4);
    assert!(!plan_low.courses.is_empty());

    // Band 3 (1.20..=3.00 m): SegmentedRetaining + vertical pilasters
    let surf_ret = PlaneSiteSurface::flat(27.80);
    let seat_ret = make_rect_seat("house_ret", 0.0, 0.0, 10.0, 8.0, 30.0, SupportMode::Adaptive, true);
    let plan_ret = solve_building_seat(&seat_ret, &surf_ret, &limits).unwrap();
    assert_eq!(plan_ret.resolved_mode, SupportMode::SegmentedRetaining);
    assert!(plan_ret.segmentation.pilasters.len() >= 8);
    assert!(!plan_ret.stepped_footings.is_empty());
    assert!(plan_ret.max_air_gap_q <= V07_MAX_BEARING_GAP_Q);

    // Band 4 (3.00..=6.00 m): SemiBasement + mandatory >3m structural segmentation proof
    let surf_bsmt = PlaneSiteSurface::flat(25.50);
    let seat_bsmt = make_rect_seat("house_bsmt", 0.0, 0.0, 10.0, 8.0, 30.0, SupportMode::Adaptive, false);
    let plan_bsmt = solve_building_seat(&seat_bsmt, &surf_bsmt, &limits).unwrap();
    assert_eq!(plan_bsmt.resolved_mode, SupportMode::SemiBasement);
    assert!(plan_bsmt.basement_floor.is_some());
    assert!(
        plan_bsmt.basement_floor.as_ref().unwrap().headroom_q >= meters_to_q(2.0).unwrap()
    );
    assert!(
        plan_bsmt
            .basement_openings
            .iter()
            .any(|o| o.kind == BasementOpeningKind::Doorway && o.walkable_collision_cutout)
    );
    assert!(
        plan_bsmt
            .basement_openings
            .iter()
            .any(|o| o.kind == BasementOpeningKind::LightwellWindow)
    );
    assert!(plan_bsmt.segmentation.required_by_exposure);
    assert!(plan_bsmt.segmentation.is_properly_segmented);
    assert!(plan_bsmt.segmentation.vertical_tier_count >= 2);
    assert!(plan_bsmt.segmentation.pilaster_or_pier_count >= 4);
    assert!(plan_bsmt.segmentation.horizontal_bay_count >= 2);
    assert!(plan_bsmt.segmentation.opening_or_arch_bay_count >= 1);
    assert!(!plan_bsmt.segmentation.stringcourse_elevations_q.is_empty());
    assert!(plan_bsmt.segmentation.max_blank_run_q <= meters_to_q(4.0).unwrap());

    // Band 5 (> 6.00 m, <= 12.0 m) with explicit VaultedArcade: piers + passable arches + buttresses + dry culvert
    let surf_arc = PlaneSiteSurface::flat(22.0);
    let seat_arc = make_rect_seat(
        "citadel_arcade_hall",
        0.0,
        0.0,
        12.0,
        8.0,
        30.0,
        SupportMode::VaultedArcade,
        false,
    );
    let plan_arc = solve_building_seat(&seat_arc, &surf_arc, &limits).unwrap();
    assert_eq!(plan_arc.resolved_mode, SupportMode::VaultedArcade);
    assert_eq!(plan_arc.signed_deltas.max_fill_depth_q, meters_to_q(8.0).unwrap());
    assert!(plan_arc.vaulted_piers.len() >= 8);
    assert!(!plan_arc.vault_arches.is_empty());
    assert!(plan_arc.vault_arches.iter().all(|a| a.passable_under_vault));
    assert!(!plan_arc.buttresses.is_empty());
    assert!(!plan_arc.drainage_culverts.is_empty());
    assert!(plan_arc.drainage_culverts.iter().all(|c| c.dry_by_default));
    assert!(plan_arc.segmentation.required_by_exposure);
    assert!(plan_arc.segmentation.is_properly_segmented);
    assert!(plan_arc.segmentation.vertical_tier_count >= 3);
}

// ---------------------------------------------------------------------------
// 2. Real Rotated & Uniformly Scaled Footprints on Sloped Hillside
// ---------------------------------------------------------------------------

#[test]
fn rotated_and_uniformly_scaled_footprints_sample_real_world_edges_and_columns() {
    let slope_surf = PlaneSiteSurface::sloped([-200.0, -480.0], 38.5, 0.14, -0.18);
    let local_poly = [[-4.0, -3.0], [4.0, -3.0], [4.0, 3.0], [-4.0, 3.0]];
    let local_ent = vec![EntrancePort {
        id: "main_door".to_string(),
        position_xz: PointQ::from_meters(0.0, 3.0).unwrap(),
        threshold_y_q: Q::ZERO, // relative to floor_y_m
        outward_dir_xz: [0.0, 1.0],
        width_q: meters_to_q(1.6).unwrap(),
        clear_height_q: meters_to_q(2.2).unwrap(),
        required_landing_depth_q: meters_to_q(1.4).unwrap(),
        required: true,
    }];

    let limits = BearingLimits::default();
    let mut digests = Vec::new();

    for &(rot_deg, scale) in &[(0.0, 1.0), (37.0, 1.0), (125.0, 1.35), (-48.0, 0.85)] {
        let xform = BuildingFootprintTransform {
            origin_xz_m: [-200.0, -480.0],
            rotation_deg: rot_deg,
            uniform_scale: scale,
        };
        let seat = build_transformed_building_seat(
            format!("rot_{rot_deg}_s_{scale}"),
            &local_poly,
            &xform,
            40.0,
            &local_ent,
            &[],
            SupportMode::Adaptive,
            &[1, 3],
        )
        .unwrap();

        let plan = solve_building_seat(&seat, &slope_surf, &limits).unwrap();
        assert_eq!(plan.edges.len(), 4);
        assert_eq!(plan.corner_samples.len(), 4);
        assert!(!plan.interior_columns.is_empty());
        assert_eq!(plan.max_air_gap_q, Q::ZERO);
        assert!(plan.entrance_connections[0].connected);

        // Verify dense 0.25-0.50 m sampling along EVERY rotated & scaled edge.
        for edge in &plan.edges {
            let edge_len = edge.start_xz.distance_m(edge.end_xz);
            let expected_min_samples = (edge_len / 0.50).ceil() as usize + 1;
            assert!(
                edge.samples.len() >= expected_min_samples,
                "rot={rot_deg} scale={scale}: edge {} len={edge_len:.2}m got {} samples < {expected_min_samples}",
                edge.edge_index,
                edge.samples.len()
            );
            // Verify each sample matches exact analytical rotated world plane height.
            for s in &edge.samples {
                let [sx, sz] = s.point_xz.to_meters();
                let expected_y = 38.5 + (sx + 200.0) * 0.14 + (sz + 480.0) * (-0.18);
                assert!(
                    (s.bearing_y_q.to_meters() - expected_y).abs() <= 0.001,
                    "sample at rotated ({sx:.2}, {sz:.2}) expected y={expected_y:.4}, got {:.4}",
                    s.bearing_y_q.to_meters()
                );
                let expected_signed_delta = 40.0 - expected_y;
                assert!(
                    (s.signed_delta_q.to_meters() - expected_signed_delta).abs() <= 0.001
                );
            }
        }
        digests.push(plan.digest);
    }

    // Distinct rotations/scales produce distinct solved plans.
    assert_ne!(digests[0], digests[1]);
    assert_ne!(digests[1], digests[2]);

    // Invalid non-positive or NaN transform scale is rejected.
    let bad_xform = BuildingFootprintTransform {
        origin_xz_m: [0.0, 0.0],
        rotation_deg: 15.0,
        uniform_scale: -1.0,
    };
    assert!(matches!(
        build_transformed_building_seat(
            "bad_scale",
            &local_poly,
            &bad_xform,
            10.0,
            &[],
            &[],
            SupportMode::Adaptive,
            &[],
        ),
        Err(SiteError::OutOfBounds { .. })
    ));
}

// ---------------------------------------------------------------------------
// 3. Signed Cut vs Fill (Pure Cut, Mixed Cut+Fill, LayeredSiteSurface Cut, ExcessiveCut)
// ---------------------------------------------------------------------------

#[test]
fn signed_cut_vs_fill_never_collapses_direction_and_rejects_excessive_cut() {
    let limits = BearingLimits::default();

    // 3a. Pure uphill hillside cut: terrain is 2.0 m ABOVE floor_y (`Delta = -2.0 m`).
    // Under the old `|H_floor - H_natural|` bug, this falsely generated a 2.0 m downward fill plinth!
    let cut_surf = PlaneSiteSurface::flat(42.0);
    let seat_cut = make_rect_seat("uphill_cut_house", 0.0, 0.0, 8.0, 6.0, 40.0, SupportMode::Adaptive, false);
    let plan_cut = solve_building_seat(&seat_cut, &cut_surf, &limits).unwrap();
    assert_eq!(plan_cut.signed_deltas.min_signed_delta_q, meters_to_q(-2.0).unwrap());
    assert_eq!(plan_cut.signed_deltas.max_fill_depth_q, Q::ZERO);
    assert_eq!(plan_cut.signed_deltas.max_cut_depth_q, meters_to_q(2.0).unwrap());
    assert!(plan_cut.signed_deltas.has_cut);
    assert!(!plan_cut.signed_deltas.has_fill);
    assert_eq!(plan_cut.resolved_mode, SupportMode::EmbeddedFooting);
    assert!(
        !plan_cut.hillside_cuts.is_empty(),
        "uphill cut must emit HillsideCutSegmentSpec retaining walls"
    );
    assert!(
        plan_cut.base_y_q >= meters_to_q(39.70).unwrap(),
        "pure cut must NOT generate a 2 m downward fill plinth (got base_y={:.2} m)",
        plan_cut.base_y_q.to_meters()
    );

    // 3b. Mixed hillside cut+fill: uphill back wall cut -2.2 m, downhill front wall drops +3.8 m.
    // Slope along Z = -0.60 (uphill at -Z, downhill at +Z). Over 10 m depth: +3.0 m at z=-5 -> -3.0 m at z=+5.
    // With origin y = 39.2 at z = 0 and floor_y = 40.0:
    // z = -5 -> terrain = 42.2 m (Delta = -2.2 m cut), z = +5 -> terrain = 36.2 m (Delta = +3.8 m fill).
    let mixed_surf = PlaneSiteSurface::sloped([0.0, 0.0], 39.2, 0.0, -0.60);
    let seat_mixed = make_rect_seat(
        "mixed_hillside_house",
        -4.0,
        -5.0,
        8.0,
        10.0,
        40.0,
        SupportMode::Adaptive,
        false,
    );
    let plan_mixed = solve_building_seat(&seat_mixed, &mixed_surf, &limits).unwrap();
    assert!(plan_mixed.signed_deltas.is_mixed_cut_fill);
    assert_eq!(plan_mixed.signed_deltas.max_cut_depth_q, meters_to_q(2.2).unwrap());
    assert_eq!(plan_mixed.signed_deltas.max_fill_depth_q, meters_to_q(3.8).unwrap());
    assert_eq!(plan_mixed.resolved_mode, SupportMode::SemiBasement);
    assert!(!plan_mixed.hillside_cuts.is_empty());
    assert!(plan_mixed.basement_floor.is_some());
    assert!(plan_mixed.segmentation.required_by_exposure);
    assert!(plan_mixed.segmentation.is_properly_segmented);

    // 3c. Real LayeredSiteSurface with hillside cut + overhead bridge above building!
    // Verifies Case B descent cleanly bypasses overhead bridge span `[48, 49.5)` and finds
    // enclosing uphill ground `[-6, 41.8)` below `floor_y = 40.0` (Delta = -1.8 m cut)!
    let layered = build_layered_surface_flat_or_hillside(-8, 12, |_cx, cz| {
        let top_y = if cz <= 2 { 41.8 } else { 39.2 };
        let ground = SolidSpan::from_meters(
            -6.0,
            top_y,
            ReliefMaterialId::LIMESTONE,
            1,
            SpanFlags::WALKABLE | SpanFlags::NATURAL_TERRAIN | SpanFlags::LOAD_BEARING,
        )
        .unwrap();
        let overhead_bridge = SolidSpan::from_meters(
            48.0,
            49.5,
            ReliefMaterialId::BRIDGE_MASONRY,
            99,
            SpanFlags::WALKABLE | SpanFlags::BRIDGE_DECK | SpanFlags::LOAD_BEARING,
        )
        .unwrap();
        vec![ground, overhead_bridge]
    });
    let seat_layered = make_rect_seat(
        "layered_cut_under_bridge",
        0.0,
        0.0,
        6.0,
        6.0,
        40.0,
        SupportMode::Adaptive,
        false,
    );
    let plan_layered = solve_building_seat(&seat_layered, &layered, &limits).unwrap();
    assert!(plan_layered.signed_deltas.is_mixed_cut_fill);
    assert_eq!(plan_layered.signed_deltas.max_cut_depth_q, meters_to_q(1.8).unwrap());
    assert_eq!(plan_layered.signed_deltas.max_fill_depth_q, meters_to_q(0.8).unwrap());
    assert!(plan_layered.all_sources_authoritative);

    // 3d. Negative case: Excessive uphill cut (`4.5 m > 3.6 m` default cut limit) -> ExcessiveCut.
    let deep_cut_surf = PlaneSiteSurface::flat(44.5);
    let seat_excess_cut = make_rect_seat(
        "too_deep_cut_house",
        0.0,
        0.0,
        6.0,
        6.0,
        40.0,
        SupportMode::Adaptive,
        false,
    );
    let err = solve_building_seat(&seat_excess_cut, &deep_cut_surf, &limits).unwrap_err();
    match err {
        SiteError::ExcessiveCut { id, cut_q, limit_q } => {
            assert_eq!(id, "too_deep_cut_house");
            assert_eq!(cut_q, meters_to_q(4.5).unwrap());
            assert_eq!(limit_q, limits.max_cut_depth_q);
        }
        other => panic!("expected ExcessiveCut, got {other:?}"),
    }
}

// ---------------------------------------------------------------------------
// 4. Deep Foundation Anti-Clamping & Cliff-Edge Rejections (RequiresArcade / ReplanParcel)
// ---------------------------------------------------------------------------

#[test]
fn deep_foundations_forbid_silent_clamping_and_return_structured_errors() {
    let limits = BearingLimits::default();

    // 4a. Drop = 7.5 m (> 6.0 m) on Adaptive seat without arcade -> RequiresArcade (NEVER clamped!).
    let mut cliff_surf = PlaneSiteSurface::flat(30.0);
    cliff_surf.cliff = Some((4.0, 7.5));
    let seat_cliff = make_rect_seat(
        "cliff_edge_cottage",
        0.0,
        0.0,
        8.0,
        6.0,
        30.0,
        SupportMode::Adaptive,
        false,
    );
    let err = solve_building_seat(&seat_cliff, &cliff_surf, &limits).unwrap_err();
    match err {
        SiteError::RequiresArcade { id, drop_q, limit_q } => {
            assert_eq!(id, "cliff_edge_cottage");
            assert_eq!(drop_q, meters_to_q(7.5).unwrap());
            assert_eq!(limit_q, V07_SEMI_BASEMENT_MAX_Q);
        }
        other => panic!("expected RequiresArcade for 7.5 m drop without arcade, got {other:?}"),
    }

    // 4b. Drop = 14.5 m (> 12.0 m max arcade ceiling) EVEN with VaultedArcade -> ReplanParcel!
    let mut abyss_surf = PlaneSiteSurface::flat(30.0);
    abyss_surf.cliff = Some((4.0, 14.5));
    let seat_abyss = make_rect_seat(
        "cliff_over_abyss",
        0.0,
        0.0,
        10.0,
        6.0,
        30.0,
        SupportMode::VaultedArcade,
        false,
    );
    assert!(matches!(
        solve_building_seat(&seat_abyss, &abyss_surf, &limits),
        Err(SiteError::ReplanParcel { .. })
    ));

    // 4c. Drop = 2.0 m on explicit LowPlinth (`<= 1.2 m` cap) -> ReplanParcel (never clamped!).
    let low_mismatch_surf = PlaneSiteSurface::flat(28.0);
    let seat_low_only = make_rect_seat(
        "forced_low_plinth",
        0.0,
        0.0,
        8.0,
        6.0,
        30.0,
        SupportMode::LowPlinth,
        false,
    );
    assert!(matches!(
        solve_building_seat(&seat_low_only, &low_mismatch_surf, &limits),
        Err(SiteError::ReplanParcel { .. })
    ));

    // 4d. Missing bearing column / void beneath load-bearing corner -> UnsupportedBearing!
    let mut void_surf = PlaneSiteSurface::flat(30.0);
    void_surf.void_box = Some([5.0, 3.0, 12.0, 10.0]);
    let seat_over_void = make_rect_seat(
        "overhanging_cliff_house",
        0.0,
        0.0,
        8.0,
        6.0,
        30.0,
        SupportMode::Adaptive,
        false,
    );
    assert!(matches!(
        solve_building_seat(&seat_over_void, &void_surf, &limits),
        Err(SiteError::UnsupportedBearing { .. })
    ));
}

// ---------------------------------------------------------------------------
// 5. Vaulted Arch / Protected Openings / Water Channels / BridgeSpan
// ---------------------------------------------------------------------------

#[test]
fn vaulted_arch_and_protected_openings_exclude_backfill_and_block_conflicts() {
    // 5a. Positive case: VaultedArcade spanning a dry stone water channel via explicit Culvert/ArcadePassage.
    let mut canal_surf = PlaneSiteSurface::flat(26.0);
    canal_surf.water_channel = Some([3.0, -2.0, 7.0, 10.0, 24.0]);

    let mut seat_arch = make_rect_seat(
        "mill_arch_house",
        0.0,
        0.0,
        10.0,
        6.0,
        32.5,
        SupportMode::VaultedArcade,
        false,
    );
    seat_arch.protected_openings = vec![
        Opening {
            id: "canal_vault_south".to_string(),
            kind: OpeningKind::ArcadePassage,
            center_xz: PointQ::from_meters(5.0, 6.0).unwrap(),
            outward_dir_xz: [0.0, 1.0],
            sill_y_q: meters_to_q(24.0).unwrap(),
            lintel_y_q: meters_to_q(30.5).unwrap(),
            width_q: meters_to_q(4.2).unwrap(),
            clear_depth_q: meters_to_q(2.0).unwrap(),
            passable: true,
        },
        Opening {
            id: "canal_vault_north".to_string(),
            kind: OpeningKind::ArcadePassage,
            center_xz: PointQ::from_meters(5.0, 0.0).unwrap(),
            outward_dir_xz: [0.0, -1.0],
            sill_y_q: meters_to_q(24.0).unwrap(),
            lintel_y_q: meters_to_q(30.5).unwrap(),
            width_q: meters_to_q(4.2).unwrap(),
            clear_depth_q: meters_to_q(2.0).unwrap(),
            passable: true,
        },
    ];

    let mut limits_with_flume = BearingLimits::default();
    limits_with_flume.protected_volumes.push(ProtectedVolume {
        id: "canal_waterway_clearance".to_string(),
        kind: "hydro_flume".to_string(),
        geometry: ProtectedGeometry::aabb(3.2, -1.0, 6.8, 7.0),
        min_y: 24.0,
        max_y: 29.0,
        clearance_m: 0.5,
        locked: true,
    });

    let plan_arch = solve_building_seat(&seat_arch, &canal_surf, &limits_with_flume).unwrap();
    assert_eq!(plan_arch.resolved_mode, SupportMode::VaultedArcade);
    assert_eq!(plan_arch.opening_audits.len(), 2);
    assert!(plan_arch.opening_audits.iter().all(|a| a.backfill_excluded));
    assert!(
        plan_arch
            .opening_audits
            .iter()
            .all(|a| a.preserved_clear_height_q >= meters_to_q(4.0).unwrap())
    );
    // Wall segments across the vault arch MUST carry lintel cutouts so solid backfill never enters the channel!
    assert!(
        plan_arch
            .wall_segments
            .iter()
            .any(|seg| seg.lintel_cutout_lo_y_q == Some(meters_to_q(30.5).unwrap()))
    );

    // 5b. Negative case: Normal Adaptive building tries to backfill onto the WaterChannelStone channel -> ProtectedVolumeConflict!
    let seat_blocking_canal = make_rect_seat(
        "canal_blocker",
        0.0,
        0.0,
        10.0,
        6.0,
        30.0,
        SupportMode::Adaptive,
        false,
    );
    let err_canal = solve_building_seat(&seat_blocking_canal, &canal_surf, &BearingLimits::default())
        .unwrap_err();
    assert!(matches!(
        err_canal,
        SiteError::ProtectedVolumeConflict { ref volume_id, .. } if volume_id == "water_channel"
    ));

    // 5c. Negative case: Solid footing intrudes into explicit `limits.protected_volumes` -> ProtectedVolumeConflict!
    let flat_surf = PlaneSiteSurface::flat(26.0);
    let seat_flume_hit = make_rect_seat(
        "flume_intruder",
        0.0,
        0.0,
        10.0,
        6.0,
        29.5,
        SupportMode::Adaptive,
        false,
    );
    assert!(matches!(
        solve_building_seat(&seat_flume_hit, &flat_surf, &limits_with_flume),
        Err(SiteError::ProtectedVolumeConflict { ref volume_id, .. })
            if volume_id == "canal_waterway_clearance"
    ));

    // 5d. Negative case: Exterior terrain rises and blocks a passable protected opening -> ProtectedVolumeConflict!
    let buried_opening_surf = PlaneSiteSurface::flat(30.0);
    let mut seat_buried_op = make_rect_seat(
        "buried_cellar_opening",
        0.0,
        0.0,
        8.0,
        6.0,
        30.2,
        SupportMode::Adaptive,
        false,
    );
    seat_buried_op.protected_openings.push(Opening {
        id: "blocked_cellar_door".to_string(),
        kind: OpeningKind::BasementAccess,
        center_xz: PointQ::from_meters(4.0, 6.0).unwrap(),
        outward_dir_xz: [0.0, 1.0],
        sill_y_q: meters_to_q(27.5).unwrap(),
        lintel_y_q: meters_to_q(30.1).unwrap(),
        width_q: meters_to_q(1.6).unwrap(),
        clear_depth_q: meters_to_q(2.0).unwrap(),
        passable: true,
    });
    assert!(matches!(
        solve_building_seat(&seat_buried_op, &buried_opening_surf, &BearingLimits::default()),
        Err(SiteError::ProtectedVolumeConflict { ref volume_id, .. })
            if volume_id == "blocked_cellar_door"
    ));

    // 5e. Positive case: BridgeSpan with load-bearing abutments on rock banks and non-bearing span across river void.
    let mut gorge_surf = PlaneSiteSurface::flat(29.0);
    gorge_surf.void_box = Some([2.0, -2.0, 8.0, 8.0]);
    let seat_bridge = BuildingSeat {
        placement_id: "stone_bridge_span".to_string(),
        footprint: rect_q(0.0, 0.0, 10.0, 4.0),
        bearing_edges: vec![
            BearingEdge {
                load_bearing: false,
                ..BearingEdge::standard(0, 1)
            },
            BearingEdge::standard(1, 2), // East rock abutment
            BearingEdge {
                load_bearing: false,
                ..BearingEdge::standard(2, 3)
            },
            BearingEdge::standard(3, 0), // West rock abutment
        ],
        entrances: Vec::new(),
        floor_y_q: meters_to_q(30.0).unwrap(),
        protected_openings: Vec::new(),
        support_mode: SupportMode::BridgeSpan,
    };
    let plan_bridge =
        solve_building_seat(&seat_bridge, &gorge_surf, &BearingLimits::default()).unwrap();
    assert_eq!(plan_bridge.resolved_mode, SupportMode::BridgeSpan);
    assert_eq!(plan_bridge.max_air_gap_q, Q::ZERO);
}

// ---------------------------------------------------------------------------
// 6. Disconnected Entrance Negative Cases (Cliff Drop, Void, Buried Door)
// ---------------------------------------------------------------------------

#[test]
fn disconnected_entrances_are_rejected_with_entrance_disconnected() {
    let limits = BearingLimits::default();

    // 6a. Required door opens over a 4.5 m cliff drop (> 3.0 m stair limit) -> EntranceDisconnected!
    let mut drop_door_surf = PlaneSiteSurface::flat(30.0);
    drop_door_surf.cliff = Some((6.5, 4.5));
    let seat_drop_door = make_rect_seat(
        "cliff_door_house",
        0.0,
        0.0,
        8.0,
        6.0,
        30.0,
        SupportMode::Adaptive,
        true,
    );
    assert!(matches!(
        solve_building_seat(&seat_drop_door, &drop_door_surf, &limits),
        Err(SiteError::EntranceDisconnected { ref entrance_id, .. })
            if entrance_id == "cliff_door_house_front_door"
    ));

    // 6b. Required door opens directly into an unsupported void -> EntranceDisconnected!
    let mut void_door_surf = PlaneSiteSurface::flat(30.0);
    void_door_surf.void_box = Some([2.0, 6.5, 6.0, 10.0]);
    let seat_void_door = make_rect_seat(
        "void_door_house",
        0.0,
        0.0,
        8.0,
        6.0,
        30.0,
        SupportMode::Adaptive,
        true,
    );
    assert!(matches!(
        solve_building_seat(&seat_void_door, &void_door_surf, &limits),
        Err(SiteError::EntranceDisconnected { .. })
    ));

    // 6c. Required door is buried 1.2 m below uphill earth (> 0.30 m burial limit) -> EntranceDisconnected!
    let buried_door_surf = PlaneSiteSurface::flat(31.2);
    let seat_buried_door = make_rect_seat(
        "buried_door_house",
        0.0,
        0.0,
        8.0,
        6.0,
        30.0,
        SupportMode::Adaptive,
        true,
    );
    assert!(matches!(
        solve_building_seat(&seat_buried_door, &buried_door_surf, &limits),
        Err(SiteError::EntranceDisconnected { .. })
    ));
}

// ---------------------------------------------------------------------------
// 7. Air Gap (>25mm), Self-Support, Visual Layer, MacroFallback & Thin Overhang
// ---------------------------------------------------------------------------

#[test]
fn rejects_excessive_air_gap_self_support_visual_layer_and_macro_fallback() {
    let limits = BearingLimits::default();

    // 7a. StackedStructure with 20 mm air gap (<= 25 mm) -> ACCEPTED.
    let deck_surf = PlaneSiteSurface::flat(40.0);
    let seat_ok_gap = make_rect_seat(
        "stacked_20mm_ok",
        0.0,
        0.0,
        6.0,
        6.0,
        40.020,
        SupportMode::StackedStructure,
        false,
    );
    let plan_ok = solve_building_seat(&seat_ok_gap, &deck_surf, &limits).unwrap();
    assert_eq!(plan_ok.max_air_gap_q, Q(40)); // 20 mm
    assert!(plan_ok.max_air_gap_q <= V07_MAX_BEARING_GAP_Q);

    // 7b. StackedStructure with 26 mm air gap (> 25 mm) -> REJECTED!
    let seat_bad_gap = make_rect_seat(
        "stacked_26mm_fail",
        0.0,
        0.0,
        6.0,
        6.0,
        40.026,
        SupportMode::StackedStructure,
        false,
    );
    assert!(matches!(
        solve_building_seat(&seat_bad_gap, &deck_surf, &limits),
        Err(SiteError::UnsupportedBearing { .. })
    ));

    // 7c. Rigid/fixed-skirt audit leaving 40 mm (> 25 mm) floating gap -> REJECTED!
    let mut rigid_limits = BearingLimits::default();
    rigid_limits.rigid_skirt_reach_q = Some(meters_to_q(1.0).unwrap());
    let drop_surf = PlaneSiteSurface::flat(38.96); // 1.04 m drop -> 40 mm gap below 1.0 m skirt
    let seat_short_skirt = make_rect_seat(
        "short_rigid_skirt",
        0.0,
        0.0,
        6.0,
        6.0,
        40.0,
        SupportMode::Adaptive,
        false,
    );
    assert!(matches!(
        solve_building_seat(&seat_short_skirt, &drop_surf, &rigid_limits),
        Err(SiteError::UnsupportedBearing { .. })
    ));

    // 7d. Self-support rejection (`hit.owner_id == building.owner_id()`).
    let seat_self = make_rect_seat(
        "self_supporting_house",
        0.0,
        0.0,
        6.0,
        6.0,
        30.0,
        SupportMode::Adaptive,
        false,
    );
    let mut self_surf = PlaneSiteSurface::flat(29.8);
    self_surf.owner_id = seat_self.owner_id();
    assert!(matches!(
        solve_building_seat(&seat_self, &self_surf, &limits),
        Err(SiteError::UnsupportedBearing { .. })
    ));

    // 7e. MacroFallback rejection for formal acceptance.
    let mut macro_surf = PlaneSiteSurface::flat(29.8);
    macro_surf.source = BearingSourceKind::MacroFallback;
    assert!(matches!(
        solve_building_seat(&seat_self, &macro_surf, &limits),
        Err(SiteError::UnsupportedBearing { .. })
    ));

    // 7f. Visual layer rejection -> InvalidLayerForBearing.
    let mut visual_limits = BearingLimits::default();
    visual_limits.surface_layer = SurfaceLayer::Visual;
    assert!(matches!(
        solve_building_seat(&seat_self, &deck_surf, &visual_limits),
        Err(SiteError::InvalidLayerForBearing {
            layer: SurfaceLayer::Visual
        })
    ));

    // 7g. Thin natural rock overhang (< 2.0 m thick over cave) punches down to solid bedrock below!
    let cave_surface = build_layered_surface_flat_or_hillside(-4, 10, |_cx, _cz| {
        let bedrock = SolidSpan::from_meters(
            -8.0,
            27.0,
            ReliefMaterialId::LIMESTONE,
            1,
            SpanFlags::WALKABLE | SpanFlags::NATURAL_TERRAIN | SpanFlags::LOAD_BEARING,
        )
        .unwrap();
        let thin_shelf = SolidSpan::from_meters(
            29.0,
            30.0, // only 1.0 m thick (< 2.0 m min bearing thickness) over 2 m cave void!
            ReliefMaterialId::LIMESTONE,
            2,
            SpanFlags::WALKABLE | SpanFlags::NATURAL_TERRAIN | SpanFlags::OVERHANG_ROOF,
        )
        .unwrap();
        vec![bedrock, thin_shelf]
    });
    let seat_cave = make_rect_seat(
        "house_over_thin_cave_roof",
        1.0,
        1.0,
        5.0,
        5.0,
        30.0,
        SupportMode::Adaptive,
        false,
    );
    let plan_cave = solve_building_seat(&seat_cave, &cave_surface, &limits).unwrap();
    assert!(
        plan_cave
            .corner_samples
            .iter()
            .all(|c| c.penetrated_thin_overhang && c.bearing_y_q == meters_to_q(27.0).unwrap()),
        "corners must punch through <2m thin natural rock overhang down to 27.0m bedrock"
    );
    assert_eq!(plan_cave.resolved_mode, SupportMode::SegmentedRetaining);
}

// ---------------------------------------------------------------------------
// 8. Adjacent Shared-Wall Terrace Merging (Rowhouses + Order Invariance)
// ---------------------------------------------------------------------------

#[test]
fn adjacent_shared_wall_terrace_merging_unifies_rowhouses_and_preserves_order_invariance() {
    let surf = PlaneSiteSurface::sloped([0.0, 0.0], 30.0, 0.03, -0.05);
    let limits = BearingLimits::default();
    let merge_policy = SharedWallMergePolicy::default();

    let make_rowhouse = |id: &str, x0: f64, floor_y: f64| {
        let mut seat = make_rect_seat(id, x0, 0.0, 8.0, 6.0, floor_y, SupportMode::Adaptive, true);
        // Allow party-wall merging on East (edge 1) and West (edge 3) flanks.
        seat.bearing_edges[1].allow_shared_wall = true;
        seat.bearing_edges[3].allow_shared_wall = true;
        seat
    };

    // 3 adjacent rowhouses separated by 0.60 m gaps on similar terrace elevations (<= 0.75 m delta),
    // plus 1 detached building far away (4.0 m gap) and 1 steep terrace neighbor (+1.375 m higher).
    let b1 = make_rowhouse("row_01", 0.0, 31.0);
    let b2 = make_rowhouse("row_02", 8.6, 31.375);
    let b3 = make_rowhouse("row_03", 17.2, 31.625);
    let b_steep = make_rowhouse("row_04_steep_step", 25.8, 33.0); // 1.375 m jump (> 0.75 m) -> NOT merged
    let b_detached = make_rowhouse("detached_05", 40.0, 31.5); // far gap -> NOT merged

    let (plans_a, result_a) = solve_building_seats_with_shared_walls(
        &[b1.clone(), b2.clone(), b3.clone(), b_steep.clone(), b_detached.clone()],
        &surf,
        &limits,
        &merge_policy,
    )
    .unwrap();

    // Reverse input order -> must yield identical terrace groups and merges!
    let (plans_b, result_b) = solve_building_seats_with_shared_walls(
        &[b_detached, b_steep, b3, b2, b1],
        &surf,
        &limits,
        &merge_policy,
    )
    .unwrap();

    assert_eq!(result_a, result_b);
    assert_eq!(plans_a.len(), plans_b.len());
    assert_eq!(result_a.terrace_groups.len(), 1);
    assert_eq!(result_a.merges.len(), 2);
    assert_eq!(result_a.merged_building_count, 3);
    assert_eq!(
        result_a.terrace_groups[0].member_placement_ids,
        vec![
            "row_01".to_string(),
            "row_02".to_string(),
            "row_03".to_string()
        ]
    );
    assert!(result_a.terrace_groups[0].total_shared_wall_length_q >= meters_to_q(11.9).unwrap());

    // Middle rowhouse has BOTH flanks merged into continuous street-wall masonry.
    let p_mid = plans_a.iter().find(|p| p.placement_id == "row_02").unwrap();
    assert!(p_mid.edges[1].merged_shared_wall);
    assert!(p_mid.edges[3].merged_shared_wall);
    assert_eq!(p_mid.shared_wall_merges.len(), 2);
    assert!(p_mid.terrace_group_id.is_some());

    // Steep step and detached houses remain unmerged.
    let p_steep = plans_a
        .iter()
        .find(|p| p.placement_id == "row_04_steep_step")
        .unwrap();
    assert!(p_steep.shared_wall_merges.is_empty());
    assert!(p_steep.terrace_group_id.is_none());

    // Direct call to `merge_adjacent_shared_wall_terraces` is idempotent.
    let mut cloned_plans = plans_a.clone();
    let remerged = merge_adjacent_shared_wall_terraces(&mut cloned_plans, &merge_policy);
    assert_eq!(remerged, result_a);
}

// ---------------------------------------------------------------------------
// 9. Upper/Lower Support DAG (`bearing_graph.rs`) — Positive & All Negative Cases
// ---------------------------------------------------------------------------

#[test]
fn bearing_graph_validates_seven_tier_crown_and_rejects_cycles_overhangs_gaps_and_macros() {
    let bedrock_surf = PlaneSiteSurface::flat(100.0);
    let policy = BearingGraphPolicy::default();

    // 9a. Positive: Complete 7-tier Astra Section 6.5 Citadel Crown hierarchy on live SiteSurface.
    let mut graph = BearingGraph::with_bedrock_root();
    let poly_terrace = rect_q(-20.0, -20.0, 20.0, 20.0);
    let poly_arcade = rect_q(-16.0, -16.0, 16.0, 16.0);
    let poly_hall = rect_q(-12.0, -12.0, 12.0, 12.0);
    let poly_podium = rect_q(-6.0, -6.0, 6.0, 6.0);
    let poly_shaft = rect_q(-4.0, -4.0, 4.0, 4.0);
    let poly_spire = rect_q(-2.0, -2.0, 2.0, 2.0);

    let mut hall_node = SupportNodeSpec::structure(
        "citadel_inner_hall",
        poly_hall.clone(),
        meters_to_q(124.0).unwrap(),
        meters_to_q(136.0).unwrap(),
    );
    // Astra §6.5: skipped `arcade_plinth` is accepted ONLY because its parent is `SupportKind::ArcadeDeck`.
    hall_node.skips_arcade_plinth = true;

    graph
        .add_node(SupportNodeSpec::structure(
            "citadel_main_terrace",
            poly_terrace.clone(),
            meters_to_q(100.0).unwrap(),
            meters_to_q(112.0).unwrap(),
        ))
        .add_node(SupportNodeSpec::structure(
            "citadel_rampart_arcade",
            poly_arcade.clone(),
            meters_to_q(112.0).unwrap(),
            meters_to_q(124.0).unwrap(),
        ))
        .add_node(hall_node)
        .add_node(SupportNodeSpec::structure(
            "citadel_tower_podium",
            poly_podium.clone(),
            meters_to_q(136.0).unwrap(),
            meters_to_q(144.0).unwrap(),
        ))
        .add_node(SupportNodeSpec::structure(
            "citadel_tower_shaft",
            poly_shaft.clone(),
            meters_to_q(144.0).unwrap(),
            meters_to_q(164.0).unwrap(),
        ))
        .add_node(SupportNodeSpec::structure(
            "citadel_crown_spire",
            poly_spire.clone(),
            meters_to_q(164.015).unwrap(), // 15 mm gap <= 25 mm allowed
            meters_to_q(180.0).unwrap(),
        ))
        .add_link(SupportLink {
            child_id: "citadel_main_terrace".to_string(),
            parent_id: V07_STRUCTURAL_ROOT_ID.to_string(),
            bearing_polygon: poly_terrace.clone(),
            socket_y_q: meters_to_q(100.0).unwrap(),
            kind: SupportKind::BedrockAnchor,
        })
        .add_link(SupportLink {
            child_id: "citadel_rampart_arcade".to_string(),
            parent_id: "citadel_main_terrace".to_string(),
            bearing_polygon: poly_arcade.clone(),
            socket_y_q: meters_to_q(112.0).unwrap(),
            kind: SupportKind::TerracePlinth,
        })
        .add_link(SupportLink {
            child_id: "citadel_inner_hall".to_string(),
            parent_id: "citadel_rampart_arcade".to_string(),
            bearing_polygon: poly_hall.clone(),
            socket_y_q: meters_to_q(124.0).unwrap(),
            kind: SupportKind::ArcadeDeck,
        })
        .add_link(SupportLink {
            child_id: "citadel_tower_podium".to_string(),
            parent_id: "citadel_inner_hall".to_string(),
            bearing_polygon: poly_podium.clone(),
            socket_y_q: meters_to_q(136.0).unwrap(),
            kind: SupportKind::CourtyardDeck,
        })
        .add_link(SupportLink {
            child_id: "citadel_tower_shaft".to_string(),
            parent_id: "citadel_tower_podium".to_string(),
            bearing_polygon: poly_shaft.clone(),
            socket_y_q: meters_to_q(144.0).unwrap(),
            kind: SupportKind::TowerPodium,
        })
        .add_link(SupportLink {
            child_id: "citadel_crown_spire".to_string(),
            parent_id: "citadel_tower_shaft".to_string(),
            bearing_polygon: poly_spire.clone(),
            socket_y_q: meters_to_q(164.015).unwrap(),
            kind: SupportKind::SpireMount,
        });

    let report = graph.validate(Some(&bedrock_surf), &policy).unwrap();
    assert_eq!(report.summary.max_depth, 6);
    assert_eq!(report.summary.link_count, 6);
    assert_eq!(report.max_air_gap_q, Q(30)); // 15 mm
    assert!(report.all_sources_authoritative);
    assert!(report.observed_bearing_sources.contains(&BearingSourceKind::EngineeredColumn));
    assert_eq!(
        report.root_chains.get("citadel_crown_spire").unwrap(),
        &vec![
            "citadel_crown_spire".to_string(),
            "citadel_tower_shaft".to_string(),
            "citadel_tower_podium".to_string(),
            "citadel_inner_hall".to_string(),
            "citadel_rampart_arcade".to_string(),
            "citadel_main_terrace".to_string(),
            V07_STRUCTURAL_ROOT_ID.to_string(),
        ]
    );

    // Order-invariance proof: reversing nodes and links produces identical digest.
    let mut rev_nodes = graph.nodes.clone();
    let mut rev_links = graph.links.clone();
    rev_nodes.reverse();
    rev_links.reverse();
    let rev_report =
        solve_bearing_graph(&rev_nodes, &rev_links, Some(&bedrock_surf), &policy).unwrap();
    assert_eq!(report.digest, rev_report.digest);

    // 9b. Negative: Self-supporting 1-cycle -> CyclicSupportGraph.
    let mut self_cycle = graph.clone();
    self_cycle.add_link(SupportLink {
        child_id: "citadel_tower_shaft".to_string(),
        parent_id: "citadel_tower_shaft".to_string(),
        bearing_polygon: poly_shaft.clone(),
        socket_y_q: meters_to_q(144.0).unwrap(),
        kind: SupportKind::TowerShaft,
    });
    assert!(matches!(
        self_cycle.validate(Some(&bedrock_surf), &policy),
        Err(SiteError::CyclicSupportGraph { .. })
    ));

    // 9c. Negative: 3-node cycle (`podium -> shaft -> spire -> podium`) -> CyclicSupportGraph.
    let mut three_cycle = graph.clone();
    three_cycle.add_link(SupportLink {
        child_id: "citadel_tower_podium".to_string(),
        parent_id: "citadel_crown_spire".to_string(),
        bearing_polygon: poly_spire.clone(),
        socket_y_q: meters_to_q(180.0).unwrap(),
        kind: SupportKind::TowerPodium,
    });
    assert!(matches!(
        three_cycle.validate(Some(&bedrock_surf), &policy),
        Err(SiteError::CyclicSupportGraph { .. })
    ));

    // 9d. Negative: Orphaned floating non-root structure with zero support links -> MissingSupportRoot.
    let mut orphan_graph = graph.clone();
    orphan_graph.add_node(SupportNodeSpec::structure(
        "floating_orphan_pavilion",
        rect_q(30.0, 30.0, 36.0, 36.0),
        meters_to_q(150.0).unwrap(),
        meters_to_q(156.0).unwrap(),
    ));
    assert!(matches!(
        orphan_graph.validate(Some(&bedrock_surf), &policy),
        Err(SiteError::MissingSupportRoot { ref node_id, .. })
            if node_id == "floating_orphan_pavilion"
    ));

    // 9e. Negative: Child bearing polygon sticks outside parent bearing polygon -> UnsupportedBearing.
    let mut overhang_graph = graph.clone();
    let oversized_spire = rect_q(-5.0, -2.0, 5.0, 2.0); // wider than shaft `[-4..4]`!
    overhang_graph.links.last_mut().unwrap().bearing_polygon = oversized_spire;
    assert!(matches!(
        overhang_graph.validate(Some(&bedrock_surf), &policy),
        Err(SiteError::UnsupportedBearing { ref id, .. }) if id == "citadel_crown_spire"
    ));

    // 9f. Concave C-shape polygon containment check (vertices on boundary, edge bridges open notch -> FALSE!).
    let concave_c = vec![
        PointQ::from_meters(0.0, 0.0).unwrap(),
        PointQ::from_meters(10.0, 0.0).unwrap(),
        PointQ::from_meters(10.0, 3.0).unwrap(),
        PointQ::from_meters(4.0, 3.0).unwrap(),
        PointQ::from_meters(4.0, 7.0).unwrap(),
        PointQ::from_meters(10.0, 7.0).unwrap(),
        PointQ::from_meters(10.0, 10.0).unwrap(),
        PointQ::from_meters(0.0, 10.0).unwrap(),
    ];
    let bridging_notch = rect_q(5.0, 2.0, 9.0, 8.0);
    assert!(!polygon_contained_in_polygon_q(&bridging_notch, &concave_c));
    let safe_inside_arm = rect_q(1.0, 1.0, 3.5, 9.0);
    assert!(polygon_contained_in_polygon_q(&safe_inside_arm, &concave_c));

    // 9g. Negative: Air gap > 25 mm (26 mm = 52 Q) between stacked child and parent deck -> UnsupportedBearing.
    let mut gapped_graph = graph.clone();
    gapped_graph.links.last_mut().unwrap().socket_y_q = meters_to_q(164.026).unwrap();
    gapped_graph.nodes.last_mut().unwrap().floor_y_q = meters_to_q(164.026).unwrap();
    assert!(matches!(
        gapped_graph.validate(Some(&bedrock_surf), &policy),
        Err(SiteError::UnsupportedBearing { ref id, .. }) if id == "citadel_crown_spire"
    ));

    // 9h. Negative: Bedrock anchor air gap > 25 mm above live SiteSurface -> UnsupportedBearing.
    let mut floating_root = graph.clone();
    floating_root.links[0].socket_y_q = meters_to_q(100.030).unwrap(); // 30 mm above 100.0 m bedrock
    assert!(matches!(
        floating_root.validate(Some(&bedrock_surf), &policy),
        Err(SiteError::UnsupportedBearing { ref id, .. }) if id == "citadel_main_terrace"
    ));

    // 9i. Negative: MacroFallback surface hit rejected during acceptance.
    let mut macro_surf = PlaneSiteSurface::flat(100.0);
    macro_surf.source = BearingSourceKind::MacroFallback;
    assert!(matches!(
        graph.validate(Some(&macro_surf), &policy),
        Err(SiteError::UnsupportedBearing { .. })
    ));

    // 9j. Negative: Skipped `arcade_plinth` without an `ArcadeDeck` parent -> UnsupportedBearing.
    let mut bad_skip = graph.clone();
    bad_skip.links[2].kind = SupportKind::TerracePlinth; // hall skips arcade_plinth but parent isn't ArcadeDeck!
    assert!(matches!(
        bad_skip.validate(Some(&bedrock_surf), &policy),
        Err(SiteError::UnsupportedBearing { ref id, .. }) if id == "citadel_inner_hall"
    ));

    // 9k. Negative: Undeclared non-uniform scale `[1.0, 2.5, 1.0]` -> OutOfBounds.
    let mut stretched_graph = graph.clone();
    stretched_graph.nodes[5].scale_xyz = [1.0, 2.5, 1.0];
    assert!(matches!(
        stretched_graph.validate(Some(&bedrock_surf), &policy),
        Err(SiteError::OutOfBounds { .. })
    ));
}

// ---------------------------------------------------------------------------
// 10. Overlapping Multi-Tier Stacked Buildings & v0.6 Envelope Upgrade Bridge
// ---------------------------------------------------------------------------

#[test]
fn overlapping_stacked_buildings_and_envelope_upgrade_bridge_work_end_to_end() {
    let surf = PlaneSiteSurface::sloped([0.0, 0.0], 50.0, 0.08, -0.10);
    let limits = BearingLimits::default();

    // Lower terrace building solved directly on sloped terrain.
    let lower_seat = make_rect_seat(
        "lower_market_hall",
        -6.0,
        -5.0,
        12.0,
        10.0,
        51.0,
        SupportMode::Adaptive,
        true,
    );
    let lower_plan = solve_building_seat(&lower_seat, &surf, &limits).unwrap();
    assert_eq!(lower_plan.max_air_gap_q, Q::ZERO);

    // Upper belfry seated atop the lower market hall's 57.0 m masonry deck via BearingGraph.
    let upper_seat = make_rect_seat(
        "upper_market_belfry",
        -3.0,
        -2.5,
        6.0,
        5.0,
        57.0,
        SupportMode::StackedStructure,
        false,
    );

    let mut graph = BearingGraph::with_bedrock_root();
    graph
        .add_node(SupportNodeSpec::from_building_seat(
            &lower_seat,
            meters_to_q(57.0).unwrap(),
        ))
        .add_node(SupportNodeSpec::from_building_seat(
            &upper_seat,
            meters_to_q(65.0).unwrap(),
        ))
        .add_link(lower_plan.ground_support_link.clone())
        .add_link(SupportLink {
            child_id: upper_seat.placement_id.clone(),
            parent_id: lower_seat.placement_id.clone(),
            bearing_polygon: upper_seat.footprint.clone(),
            socket_y_q: upper_seat.floor_y_q,
            kind: SupportKind::TowerPodium,
        });

    let report = graph.validate(None, &BearingGraphPolicy::default()).unwrap();
    assert_eq!(report.summary.max_depth, 2);
    assert_eq!(report.max_air_gap_q, Q::ZERO);
    assert_eq!(
        report.root_chains.get("upper_market_belfry").unwrap(),
        &vec![
            "upper_market_belfry".to_string(),
            "lower_market_hall".to_string(),
            V07_STRUCTURAL_ROOT_ID.to_string(),
        ]
    );

    // Legacy v0.6 BuildingEnvelopeSpec cleanly upgrades into v0.7 BuildingSeat + FoundationPlan.
    let env = BuildingEnvelopeSpec {
        placement_id: "v06_upgraded_townhouse".to_string(),
        block_id: "blk_market".to_string(),
        footprint_xz: vec![[-4.0, -3.0], [4.0, -3.0], [4.0, 3.0], [-4.0, 3.0]],
        floor_y_m: 51.0,
        eave_y_m: 58.0,
        ridge_y_m: 61.0,
        entrance_xyz: [0.0, 51.0, 3.0],
        street_edge_id: "market_lane".to_string(),
        entry_id: "c7_town_housing_cottage_t1".to_string(),
        lod_group: 1,
    };
    let upgraded_seat = building_seat_from_envelope(&env, SupportMode::Adaptive).unwrap();
    let plan_1 = solve_building_seat(&upgraded_seat, &surf, &limits).unwrap();
    let plan_2 = solve_building_seat(&upgraded_seat, &surf, &limits).unwrap();
    assert_eq!(plan_1.digest, plan_2.digest);
    assert_eq!(plan_1.max_air_gap_q, Q::ZERO);
    assert!(!plan_1.stepped_footings.is_empty());
    assert!(plan_1.stepped_footings.iter().all(|s| s.exposed_gap_q == Q::ZERO));
    assert!(plan_1.entrance_connections[0].connected);
}
