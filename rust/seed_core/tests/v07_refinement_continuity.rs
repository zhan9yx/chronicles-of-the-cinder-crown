//! WP-070-O comprehensive integration test suite: view-error-driven refinement priority scoring,
//! flat paved/plaza micro-detail, seating/road/shoreline weighting, `<= 16 mm` walkable visual
//! deviation parity, strict net triangle delta budgeting, zero-crack/zero-T-junction/zero-duplicate
//! cross-LOD border locking (`0.5m <-> 0.125m`, `0.25m <-> 0.0625m`), and `WP-070-H` canonical
//! `encode_surface` channel consistency.

use std::f32::consts::FRAC_PI_2;

use seed_core::relief::fixtures::{
    MultiLayerTestFixture, OWNER_NATURAL_TERRAIN, OWNER_STONE_BRIDGE,
};
use seed_core::relief::mesher::refined_surface::{
    BoundaryFeatureKind, FeatureEdgeHint, MAX_AUTHORITATIVE_WALKABLE_DEVIATION_M,
    RefinementBudget, RefinementCamera, RefinementView, SurfaceCell, SurfaceTopology,
    V07_MAX_WALKABLE_VISUAL_DEVIATION_M, count_mesh_t_junctions, evaluate_surface_error_field,
    measure_max_walkable_deviation_m, refine_surface, refine_surface_with_report,
    score_refinement,
};
use seed_core::relief::mesher::{NeighborColumns, mesh_tile};
use seed_core::relief::site_contract::{
    BearingHit, BearingProbe, BearingSourceKind, SiteError, SiteSample, SiteSurface, SurfaceClass,
    SurfaceLayer, V07_WALKABLE_VISUAL_ERROR_MAX_Q,
};
use seed_core::relief::stitch::{
    TileEdge, audit_tile_seam_cracks, count_duplicate_overlapping_faces,
    generate_border_skirt_strips, stitch_lod_border_with_report, stitch_refined_border,
    stitch_refined_tile_pair,
};
use seed_core::relief::surface::{
    SURFACE_WEIGHT_SUM_TOLERANCE, SurfaceWeightChannel, decode_surface, default_surface_sample,
    encode_surface, validate_packed_channels,
};
use seed_core::relief::{
    ColumnSpans, ColumnTile, LithologyId, MeshPacket, Q, ReliefMaterialId, SolidSpan, SpanFlags,
    SurfaceMaterialSample, TerrainRevision, meters_to_q,
};

// ---------------------------------------------------------------------------
// Shared Verification Helpers
// ---------------------------------------------------------------------------

fn cross3(a: [f32; 3], b: [f32; 3]) -> [f32; 3] {
    [
        a[1] * b[2] - a[2] * b[1],
        a[2] * b[0] - a[0] * b[2],
        a[0] * b[1] - a[1] * b[0],
    ]
}

fn sub3(a: [f32; 3], b: [f32; 3]) -> [f32; 3] {
    [a[0] - b[0], a[1] - b[1], a[2] - b[2]]
}

fn dot3(a: [f32; 3], b: [f32; 3]) -> f32 {
    a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
}

fn assert_valid_cw_watertight_packet(pkt: &MeshPacket, label: &str) {
    pkt.validate_geometry()
        .unwrap_or_else(|e| panic!("[{label}] validate_geometry failed: {e:?}"));
    pkt.verify_digest()
        .unwrap_or_else(|e| panic!("[{label}] verify_digest failed: {e:?}"));

    for (vi, p) in pkt.positions.iter().enumerate() {
        assert!(
            p.iter().all(|c| c.is_finite()),
            "[{label}] vertex {vi} non-finite position: {p:?}"
        );
    }
    for (vi, n) in pkt.normals.iter().enumerate() {
        assert!(
            n.iter().all(|c| c.is_finite()),
            "[{label}] vertex {vi} non-finite normal: {n:?}"
        );
    }

    for (ti, tri) in pkt.indices.chunks_exact(3).enumerate() {
        let p0 = pkt.positions[tri[0] as usize];
        let p1 = pkt.positions[tri[1] as usize];
        let p2 = pkt.positions[tri[2] as usize];
        let n0 = pkt.normals[tri[0] as usize];
        let cw_n = cross3(sub3(p2, p0), sub3(p1, p0));
        let len_sq = dot3(cw_n, cw_n);
        assert!(
            len_sq > 1e-10,
            "[{label}] triangle {ti} is degenerate (len_sq={len_sq}): {p0:?}, {p1:?}, {p2:?}"
        );
        assert!(
            dot3(cw_n, n0) > 0.0,
            "[{label}] triangle {ti} violates Godot CW winding"
        );
    }
}

fn assert_hard_edged_voxel_facets(pkt: &MeshPacket, label: &str) {
    for (ti, tri) in pkt.indices.chunks_exact(3).enumerate() {
        let n0 = pkt.normals[tri[0] as usize];
        let n1 = pkt.normals[tri[1] as usize];
        let n2 = pkt.normals[tri[2] as usize];
        assert!(
            dot3(n0, n1) > 0.9999 && dot3(n0, n2) > 0.9999,
            "[{label}] triangle {ti} has smoothed vertex normals"
        );
        let max_axis = n0[0].abs().max(n0[1].abs()).max(n0[2].abs());
        assert!(
            max_axis > 0.9995,
            "[{label}] triangle {ti} normal {n0:?} is not axis-aligned hard-edged voxel facet"
        );
    }
}

fn assert_canonical_surface_channels(pkt: &MeshPacket, label: &str) {
    assert_eq!(pkt.positions.len(), pkt.custom0.len());
    assert_eq!(pkt.positions.len(), pkt.custom1.len());
    for (vi, (&c0, &c1)) in pkt.custom0.iter().zip(pkt.custom1.iter()).enumerate() {
        validate_packed_channels(c0, c1).unwrap_or_else(|e| {
            panic!("[{label}] vertex {vi} failed canonical surface validation: {e} (c0={c0:?}, c1={c1:?})")
        });
        let sum = c1[0] + c1[1] + c1[2] + c1[3];
        assert!(
            (sum - 1.0).abs() < SURFACE_WEIGHT_SUM_TOLERANCE,
            "[{label}] vertex {vi} custom1 sum={sum} deviates from 1.0 by >= 1e-5"
        );
    }
}

fn intersect_vertical_tri(x: f32, z: f32, a: [f32; 3], b: [f32; 3], c: [f32; 3]) -> Option<(f32, f32)> {
    let v0x = b[0] - a[0];
    let v0z = b[2] - a[2];
    let v1x = c[0] - a[0];
    let v1z = c[2] - a[2];
    let denom = v0x * v1z - v1x * v0z;
    if denom.abs() <= 1e-8 {
        return None;
    }
    let px = x - a[0];
    let pz = z - a[2];
    let u = (px * v1z - v1x * pz) / denom;
    let v = (v0x * pz - px * v0z) / denom;
    let w = 1.0 - u - v;
    if u >= -1e-5 && v >= -1e-5 && w >= -1e-5 {
        let y = w * a[1] + u * b[1] + v * c[1];
        let cw_n = cross3(sub3(c, a), sub3(b, a));
        Some((y, cw_n[1]))
    } else {
        None
    }
}

fn build_flat_tile(
    tile_x: i64,
    tile_z: i64,
    tile_cells: u32,
    cell_size_m: f32,
    top_y: f64,
    mat: ReliefMaterialId,
    flags: u32,
    rev: TerrainRevision,
) -> ColumnTile {
    let mut tile = ColumnTile::new(tile_x, tile_z, tile_cells, cell_size_m, 0, rev).unwrap();
    let span = SolidSpan::from_meters(top_y - 4.0, top_y, mat, OWNER_NATURAL_TERRAIN, flags).unwrap();
    let col = ColumnSpans::single(span).unwrap();
    for lz in 0..tile_cells {
        for lx in 0..tile_cells {
            tile.set_column(lx, lz, col.clone()).unwrap();
        }
    }
    tile
}

/// Deterministic synthetic `SiteSurface` stub verifying `SurfaceCell::from_site_sample` and
/// `SurfaceTopology::with_site_surface` integration with `WP-070-A` contracts.
struct SyntheticUrbanSiteSurface {
    road_x_m: f64,
    shore_z_m: f64,
    base_y_m: f64,
}

impl SiteSurface for SyntheticUrbanSiteSurface {
    fn sample(&self, x_q: Q, z_q: Q, _layer: SurfaceLayer) -> Result<SiteSample, SiteError> {
        let x = x_q.to_meters();
        let z = z_q.to_meters();
        let road_dist = ((x - self.road_x_m).abs() - 1.5) as f32;
        let shore_dist = (z - self.shore_z_m) as f32;
        let mat = if road_dist <= 0.0 {
            SurfaceClass::CobblePaving
        } else if shore_dist.abs() <= 1.5 {
            SurfaceClass::Sand
        } else {
            SurfaceClass::MeadowGrass
        };
        let y_q = meters_to_q(self.base_y_m)?;
        Ok(SiteSample {
            natural_y_q: y_q,
            engineered_y_q: y_q,
            normal: [0.0, 1.0, 0.0],
            slope: 0.0,
            curvature: 0.0,
            moisture: if shore_dist < 2.0 { 0.8 } else { 0.25 },
            road_distance_m: road_dist,
            shore_distance_m: shore_dist,
            material: mat,
            owner_id: 1,
            revision: 1,
        })
    }

    fn bearing_below(&self, probe: BearingProbe) -> Result<BearingHit, SiteError> {
        probe.validate()?;
        let y_q = meters_to_q(self.base_y_m)?;
        Ok(BearingHit {
            y_q,
            normal: [0.0, 1.0, 0.0],
            material: SurfaceClass::CobblePaving,
            hit_source: BearingSourceKind::EngineeredColumn,
            layer: SurfaceLayer::Bearing,
            owner_id: 1,
            span_index: 0,
            solid_thickness_q: Q(8_000),
            clearance_above_q: Q::MAX,
            revision: 1,
        })
    }
}

// ---------------------------------------------------------------------------
// 1. Canonical `score_refinement`: Astra §5.3 Priority Formula & Flat Paving
// ---------------------------------------------------------------------------

#[test]
fn score_refinement_ranks_seating_road_shore_and_edges_above_interior_and_supports_flat_paving() {
    let budget = RefinementBudget::v07_focus_hero(48_000, 250_000);
    let view = RefinementView {
        camera_pos_m: [0.0, 2.0, 0.0],
        forward_xyz: None,
        viewport_height_px: 1080.0,
        fov_y_deg: 60.0,
        focal_length_px: Some(1000.0),
        projected_total_tris: 40_000,
        old_tile_tris: 1_200,
    };

    // Equal distance d = 10.0 m and equal delta_h = 0.25 m -> exact E_px = 1000 * 0.25 / 10 = 25.0 px.
    let generic_interior = SurfaceCell::new([10.0, 2.0, 0.0], 0.5, 0.25);
    let edge_cell = SurfaceCell::new([10.0, 2.0, 0.0], 0.5, 0.25).with_importance(1.0, 0.0, 0.0, 0.0);
    let seating_cell = SurfaceCell::new([10.0, 2.0, 0.0], 0.5, 0.25).with_importance(0.0, 1.0, 0.0, 0.0);
    let road_cell = SurfaceCell::new([10.0, 2.0, 0.0], 0.5, 0.25).with_importance(0.0, 0.0, 1.0, 0.0);
    let shore_cell = SurfaceCell::new([10.0, 2.0, 0.0], 0.5, 0.25).with_importance(0.0, 0.0, 0.0, 1.0);
    let combined_cell =
        SurfaceCell::new([10.0, 2.0, 0.0], 0.5, 0.25).with_importance(1.0, 1.0, 1.0, 1.0);

    let p_generic = score_refinement(&generic_interior, &view, &budget);
    let p_edge = score_refinement(&edge_cell, &view, &budget);
    let p_seating = score_refinement(&seating_cell, &view, &budget);
    let p_road = score_refinement(&road_cell, &view, &budget);
    let p_shore = score_refinement(&shore_cell, &view, &budget);
    let p_combined = score_refinement(&combined_cell, &view, &budget);

    // Exact closed-form Astra Plan §5.3 verification:
    //   E_px = f_y * |delta_h| / max(d, 1)
    //   P = E_px * (1 + 2*C_edge + 1.5*C_contact + C_road + C_shore)
    assert!((p_generic.screen_error_px - 25.0).abs() < 1e-4);
    assert!((p_generic.importance_multiplier - 1.0).abs() < 1e-5);
    assert!((p_generic.priority_score - 25.0).abs() < 1e-4);

    assert!((p_edge.importance_multiplier - 3.0).abs() < 1e-5);
    assert!((p_edge.priority_score - 75.0).abs() < 1e-4);

    assert!((p_seating.importance_multiplier - 2.5).abs() < 1e-5);
    assert!((p_seating.priority_score - 62.5).abs() < 1e-4);

    assert!((p_road.importance_multiplier - 2.0).abs() < 1e-5);
    assert!((p_road.priority_score - 50.0).abs() < 1e-4);

    assert!((p_shore.importance_multiplier - 2.0).abs() < 1e-5);
    assert!((p_shore.priority_score - 50.0).abs() < 1e-4);

    assert!((p_combined.importance_multiplier - 6.5).abs() < 1e-5);
    assert!((p_combined.priority_score - 162.5).abs() < 1e-4);

    // Strict ranking hierarchy.
    assert!(p_combined.priority_score > p_edge.priority_score);
    assert!(p_edge.priority_score > p_seating.priority_score);
    assert!(p_seating.priority_score > p_road.priority_score);
    assert!(p_road.priority_score > p_generic.priority_score);
    assert!(p_shore.priority_score > p_generic.priority_score);

    // Distance clamp `max(d, 1.0)` prevents singularity at d < 1 m.
    let underfoot = SurfaceCell::new([0.2, 2.0, 0.0], 0.5, 0.10);
    let p_underfoot = score_refinement(&underfoot, &view, &budget);
    assert!((p_underfoot.screen_error_px - 100.0).abs() < 1e-3);
    assert!(p_underfoot.priority_score.is_finite());

    // Flat paved plaza cell (`delta_h == 0.0`) inside near-field focus band MUST receive bounded
    // non-zero priority and micro-detail eligibility!
    let flat_plaza_near = SurfaceCell::new([8.0, 2.0, 0.0], 0.5, 0.0)
        .with_surface_class(SurfaceClass::CobblePaving)
        .with_paved(true);
    let p_plaza_near = score_refinement(&flat_plaza_near, &view, &budget);
    assert!(p_plaza_near.flat_paving_candidate);
    assert!(p_plaza_near.eligible, "near-field flat paved plaza must be eligible for micro-detail");
    assert!(
        p_plaza_near.priority_score > 0.0 && p_plaza_near.priority_score < p_generic.priority_score,
        "flat paving priority ({}) must be strictly > 0 and bounded below high-error steps ({})",
        p_plaza_near.priority_score,
        p_generic.priority_score
    );
    assert!(p_plaza_near.desired_subdiv >= 2 && p_plaza_near.desired_subdiv <= 4);
    assert!(p_plaza_near.max_allowed_deviation_m <= V07_MAX_WALKABLE_VISUAL_DEVIATION_M);

    // Generic flat grass interior (`delta_h == 0.0`, non-paved, zero contact/road/shore) -> 0.0!
    let flat_grass_near = SurfaceCell::new([8.0, 2.0, 0.0], 0.5, 0.0)
        .with_surface_class(SurfaceClass::MeadowGrass);
    let p_grass_near = score_refinement(&flat_grass_near, &view, &budget);
    assert!(!p_grass_near.flat_paving_candidate);
    assert!(!p_grass_near.eligible);
    assert_eq!(p_grass_near.priority_score, 0.0);

    // Distant flat paved plaza (`d = 80 m > flat_paving_max_distance_m`) -> bounded out, 0.0!
    let flat_plaza_far = SurfaceCell::new([80.0, 2.0, 0.0], 0.5, 0.0)
        .with_surface_class(SurfaceClass::CobblePaving)
        .with_paved(true);
    let p_plaza_far = score_refinement(&flat_plaza_far, &view, &budget);
    assert!(!p_plaza_far.flat_paving_candidate);
    assert!(!p_plaza_far.eligible);
    assert_eq!(p_plaza_far.priority_score, 0.0);

    // Bridge from WP-070-A `SiteSample` via `SurfaceCell::from_site_sample`.
    let site = SyntheticUrbanSiteSurface {
        road_x_m: 6.0,
        shore_z_m: 12.0,
        base_y_m: 2.0,
    };
    let s_road = site
        .sample(meters_to_q(7.5).unwrap(), meters_to_q(0.0).unwrap(), SurfaceLayer::Engineered)
        .unwrap();
    let cell_from_site = SurfaceCell::from_site_sample(7.5, 0.0, 0.5, 0.0, &s_road, Some(0.4));
    let p_site = score_refinement(&cell_from_site, &view, &budget);
    assert!(p_site.eligible, "SiteSample at road + building contact must be eligible");
    assert!(p_site.priority_score > p_plaza_near.priority_score);

    // Also verify `RefinementView::from_camera` produces identical scoring to manual view setup.
    let cam_view = RefinementView::from_camera(
        RefinementCamera {
            position_xyz: [0.0, 2.0, 0.0],
            forward_xyz: None,
        },
        &budget,
    )
    .with_budget_context(40_000, 1_200);
    let p_cam = score_refinement(&seating_cell, &cam_view, &budget);
    assert!(p_cam.eligible && p_cam.priority_score > 0.0);

    // Protected cell & NaN hardening.
    let mut protected_cell = seating_cell;
    protected_cell.protected = true;
    let p_prot = score_refinement(&protected_cell, &view, &budget);
    assert!(!p_prot.eligible);
    assert_eq!(p_prot.priority_score, 0.0);
    assert_eq!(p_prot.max_allowed_deviation_m, 0.0);

    let nan_cell = SurfaceCell {
        world_pos_m: [f64::NAN, 0.0, 0.0],
        delta_h_m: f32::INFINITY,
        edge_importance: f32::NAN,
        ..SurfaceCell::default()
    };
    let p_nan = score_refinement(&nan_cell, &view, &budget);
    assert!(!p_nan.eligible);
    assert!(p_nan.priority_score.is_finite());
}

// ---------------------------------------------------------------------------
// 2. Flat Paved/Plaza Bounded Micro-Detail & World-Coordinate Determinism
// ---------------------------------------------------------------------------

#[test]
fn flat_paved_plaza_receives_bounded_micro_detail_while_flat_meadow_stays_coarse() {
    let rev = TerrainRevision::v05([201u8; 32], 0, 1);

    // 2A. Completely flat paved plaza (16x16 @ 0.5 m -> 8 m x 8 m, y = 2.0 m everywhere, delta_h = 0).
    let plaza_tile = build_flat_tile(
        0,
        0,
        16,
        0.5,
        2.0,
        ReliefMaterialId::COBBLE,
        SpanFlags::WALKABLE | SpanFlags::STREET_DECK | SpanFlags::PARCEL_PAD,
        rev,
    );
    let plaza_base = mesh_tile(&plaza_tile, 0, &NeighborColumns::none(), None);
    assert_valid_cw_watertight_packet(&plaza_base, "plaza_base");

    let budget = RefinementBudget::v07_focus_hero(48_000, 250_000);
    let topo = SurfaceTopology::new(&plaza_tile)
        .with_camera([4.0, 3.6, 4.0], None)
        .with_seed(707);
    let (plaza_ref, plaza_rep) = refine_surface_with_report(&plaza_base, &budget, &topo);

    assert_valid_cw_watertight_packet(&plaza_ref, "plaza_refined");
    assert_hard_edged_voxel_facets(&plaza_ref, "plaza_refined");
    assert_canonical_surface_channels(&plaza_ref, "plaza_refined");

    assert!(
        plaza_rep.refined_flat_paving_cells > 0,
        "completely flat near-field paved plaza must refine flat paving candidates"
    );
    assert!(
        plaza_rep.emitted_step_riser_quads > 0,
        "flat paved plaza must emit crisp flagstone/drainage micro-step risers"
    );
    assert!(
        plaza_rep.output_visual_triangles > plaza_rep.input_visual_triangles,
        "refined flat plaza must have finer geometry than coarse greedy quad"
    );
    assert_eq!(count_mesh_t_junctions(&plaza_ref), 0);
    assert_eq!(count_duplicate_overlapping_faces(&plaza_ref), 0);
    assert_eq!(plaza_ref.collider_tris, plaza_base.collider_tris);

    let max_dev = measure_max_walkable_deviation_m(&plaza_ref, &plaza_tile);
    assert!(
        max_dev <= V07_MAX_WALKABLE_VISUAL_DEVIATION_M,
        "flat plaza walkable deviation {max_dev} m exceeds 16 mm"
    );
    assert!(plaza_rep.max_walkable_deviation_m <= V07_MAX_WALKABLE_VISUAL_DEVIATION_M);

    // 2B. Adjacent flat paved plaza tiles (tile (0,0) <-> tile (1,0)) stay seamless with 0 cracks,
    //     0 T-junctions, and 0 duplicate faces!
    let plaza_east = build_flat_tile(
        1,
        0,
        16,
        0.5,
        2.0,
        ReliefMaterialId::COBBLE,
        SpanFlags::WALKABLE | SpanFlags::STREET_DECK | SpanFlags::PARCEL_PAD,
        rev,
    );
    let nbr_w = NeighborColumns::cardinal(None, Some(&plaza_east), None, None);
    let nbr_e = NeighborColumns::cardinal(Some(&plaza_tile), None, None, None);
    let base_w = mesh_tile(&plaza_tile, 0, &nbr_w, None);
    let base_e = mesh_tile(&plaza_east, 0, &nbr_e, None);
    let mut ref_w = refine_surface(
        &base_w,
        &budget,
        &SurfaceTopology::new(&plaza_tile)
            .with_neighbors(nbr_w)
            .with_camera([8.0, 3.6, 4.0], None)
            .with_seed(707),
    );
    let mut ref_e = refine_surface(
        &base_e,
        &budget,
        &SurfaceTopology::new(&plaza_east)
            .with_neighbors(nbr_e)
            .with_camera([8.0, 3.6, 4.0], None)
            .with_seed(707),
    );
    let _ = stitch_refined_tile_pair(&mut ref_w, &plaza_tile, &mut ref_e, &plaza_east, TileEdge::East);
    let seam = audit_tile_seam_cracks(&ref_w, &plaza_tile, &ref_e, &plaza_east, TileEdge::East);
    assert_eq!(seam.vertical_crack_count, 0);
    assert_eq!(seam.t_junction_count, 0);
    assert_eq!(seam.duplicate_face_count, 0);
    assert_eq!(seam.degenerate_border_triangles, 0);
    assert_eq!(seam.non_finite_vertices, 0);

    // 2C. Completely flat non-paved grass meadow stays greedy-merged coarse (0 cells refined).
    let meadow_tile = build_flat_tile(
        0,
        0,
        16,
        0.5,
        2.0,
        ReliefMaterialId::GRASS_MEADOW,
        SpanFlags::WALKABLE | SpanFlags::NATURAL_TERRAIN,
        rev,
    );
    let meadow_base = mesh_tile(&meadow_tile, 0, &NeighborColumns::none(), None);
    let (meadow_ref, meadow_rep) = refine_surface_with_report(
        &meadow_base,
        &budget,
        &SurfaceTopology::new(&meadow_tile).with_camera([4.0, 3.6, 4.0], None),
    );
    assert_eq!(meadow_rep.refined_cells, 0, "flat natural meadow must stay unrefined");
    assert_eq!(meadow_ref.indices.len(), meadow_base.indices.len());
}

// ---------------------------------------------------------------------------
// 3. Seating, Road-Border & Shoreline Priority Under Competing Budgets
// ---------------------------------------------------------------------------

#[test]
fn seating_road_and_shoreline_features_outrank_generic_interior_in_mesh_refinement() {
    let rev = TerrainRevision::v05([202u8; 32], 0, 1);
    let mut tile = ColumnTile::new(0, 0, 24, 0.5, 0, rev).unwrap();

    // Place 4 symmetric 0.25 m terrace bumps at EQUAL distance from tile center (6.0, 6.0):
    // - West (lx=4..6, lz=10..14): Building seating footprint (`C_contact`)
    // - East (lx=18..20, lz=10..14): Generic unannotated natural step
    // - North (lx=10..14, lz=4..6): Road curb (`C_road`)
    // - South (lx=10..14, lz=18..20): Shoreline edge (`C_shore`)
    for lz in 0..24u32 {
        for lx in 0..24u32 {
            let is_west_bump = (4..6).contains(&lx) && (10..14).contains(&lz);
            let is_east_bump = (18..20).contains(&lx) && (10..14).contains(&lz);
            let is_north_bump = (10..14).contains(&lx) && (4..6).contains(&lz);
            let is_south_bump = (10..14).contains(&lx) && (18..20).contains(&lz);

            let (top, mat, flags) = if is_west_bump {
                (2.25, ReliefMaterialId::ASHLAR, SpanFlags::WALKABLE | SpanFlags::PARCEL_PAD)
            } else if is_east_bump {
                (2.25, ReliefMaterialId::GRASS_MEADOW, SpanFlags::WALKABLE | SpanFlags::NATURAL_TERRAIN)
            } else if is_north_bump {
                (2.25, ReliefMaterialId::COBBLE, SpanFlags::WALKABLE | SpanFlags::STREET_DECK)
            } else if is_south_bump {
                (2.25, ReliefMaterialId::SAND, SpanFlags::WALKABLE | SpanFlags::NATURAL_TERRAIN)
            } else {
                (2.0, ReliefMaterialId::GRASS_MEADOW, SpanFlags::WALKABLE | SpanFlags::NATURAL_TERRAIN)
            };
            let span = SolidSpan::from_meters(-2.0, top, mat, OWNER_NATURAL_TERRAIN, flags).unwrap();
            tile.set_column(lx, lz, ColumnSpans::single(span).unwrap()).unwrap();
        }
    }

    let building_fp = vec![vec![[2.0, 5.0], [3.0, 5.0], [3.0, 7.0], [2.0, 7.0]]];
    let road_line = vec![vec![[5.0, 2.5], [7.0, 2.5]]];
    let shore_line = vec![vec![[5.0, 9.5], [7.0, 9.5]]];

    let budget = RefinementBudget::near_field_hero(64_000);
    let topo = SurfaceTopology::new(&tile)
        .with_camera([6.0, 4.0, 6.0], None)
        .with_building_footprints(&building_fp)
        .with_road_polylines(&road_line)
        .with_shoreline_polylines(&shore_line)
        .with_seed(17);

    let err_field = evaluate_surface_error_field(&budget, &topo);
    let max_err_in = |xs: std::ops::Range<u32>, zs: std::ops::Range<u32>| -> f32 {
        err_field
            .iter()
            .filter(|s| xs.contains(&s.lx) && zs.contains(&s.lz))
            .map(|s| s.screen_error_px)
            .fold(0.0_f32, f32::max)
    };

    let err_seating = max_err_in(4..6, 10..14);
    let err_road = max_err_in(10..14, 4..6);
    let err_shore = max_err_in(10..14, 18..20);
    let err_generic = max_err_in(18..20, 10..14);

    assert!(
        err_seating > err_generic,
        "seating ({err_seating}) must outrank generic interior ({err_generic})"
    );
    assert!(
        err_road > err_generic,
        "road curb ({err_road}) must outrank generic interior ({err_generic})"
    );
    assert!(
        err_shore > err_generic,
        "shoreline ({err_shore}) must outrank generic interior ({err_generic})"
    );

    let base = mesh_tile(&tile, 0, &NeighborColumns::none(), None);
    let (refined, report) = refine_surface_with_report(&base, &budget, &topo);
    assert_valid_cw_watertight_packet(&refined, "seating_road_shore");
    assert_hard_edged_voxel_facets(&refined, "seating_road_shore");
    assert_canonical_surface_channels(&refined, "seating_road_shore");
    assert!(report.refined_seating_cells > 0);
    assert!(report.refined_curb_cells > 0);
    assert!(report.refined_shore_cells > 0);
    assert_eq!(count_mesh_t_junctions(&refined), 0);
    assert_eq!(count_duplicate_overlapping_faces(&refined), 0);
    assert!(measure_max_walkable_deviation_m(&refined, &tile) <= V07_MAX_WALKABLE_VISUAL_DEVIATION_M);

    // Also verify `SurfaceTopology::with_site_surface` works seamlessly on a flat tile.
    let flat_site_tile = build_flat_tile(
        0,
        0,
        16,
        0.5,
        2.0,
        ReliefMaterialId::GRASS_MEADOW,
        SpanFlags::WALKABLE | SpanFlags::NATURAL_TERRAIN,
        rev,
    );
    let site = SyntheticUrbanSiteSurface {
        road_x_m: 4.0,
        shore_z_m: 6.5,
        base_y_m: 2.0,
    };
    let site_base = mesh_tile(&flat_site_tile, 0, &NeighborColumns::none(), None);
    let (site_ref, site_rep) = refine_surface_with_report(
        &site_base,
        &budget,
        &SurfaceTopology::new(&flat_site_tile)
            .with_site_surface(&site)
            .with_camera([4.0, 4.0, 4.0], None),
    );
    assert_valid_cw_watertight_packet(&site_ref, "site_surface_integrated");
    assert!(
        site_rep.refined_curb_cells > 0 || site_rep.refined_shore_cells > 0 || site_rep.refined_flat_paving_cells > 0,
        "SiteSurface road/shore/paving signals must drive refinement even on flat columns"
    );
    assert!(measure_max_walkable_deviation_m(&site_ref, &flat_site_tile) <= V07_MAX_WALKABLE_VISUAL_DEVIATION_M);
}

// ---------------------------------------------------------------------------
// 4. Walkable Visual Deviation Strictly <= 16 mm (0.016 m) Across High Terrain
// ---------------------------------------------------------------------------

#[test]
fn walkable_visual_deviation_strictly_bounded_to_16mm_at_high_elevation_and_multi_span() {
    assert_eq!(
        V07_MAX_WALKABLE_VISUAL_DEVIATION_M,
        V07_WALKABLE_VISUAL_ERROR_MAX_Q.to_meters_f32()
    );
    assert!((MAX_AUTHORITATIVE_WALKABLE_DEVIATION_M - 0.016).abs() < 1e-6);

    // Test at high elevation (y = 140..146 m) where f32 precision is coarser, AND with an
    // intentionally excessive requested deviation (0.75 m) to prove the hard <= 16 mm clamp!
    let rev = TerrainRevision::v05([203u8; 32], 0, 1);
    let mut high_tile = ColumnTile::new(0, 0, 16, 0.5, 0, rev).unwrap();
    for lz in 0..16u32 {
        for lx in 0..16u32 {
            let (top, mat, flags) = if lz >= 10 {
                (146.0, ReliefMaterialId::LIMESTONE, SpanFlags::WALKABLE | SpanFlags::NATURAL_TERRAIN)
            } else if lz >= 7 {
                (141.5, ReliefMaterialId::SANDSTONE, SpanFlags::WALKABLE | SpanFlags::NATURAL_TERRAIN)
            } else if (4..12).contains(&lx) && (1..6).contains(&lz) {
                (140.25, ReliefMaterialId::COBBLE, SpanFlags::WALKABLE | SpanFlags::STREET_DECK)
            } else {
                (140.0, ReliefMaterialId::GRASS_MEADOW, SpanFlags::WALKABLE | SpanFlags::NATURAL_TERRAIN)
            };
            let span = SolidSpan::from_meters(132.0, top, mat, OWNER_NATURAL_TERRAIN, flags).unwrap();
            high_tile.set_column(lx, lz, ColumnSpans::single(span).unwrap()).unwrap();
        }
    }

    let mut aggressive_budget = RefinementBudget::v07_focus_hero(96_000, 250_000);
    aggressive_budget.max_walkable_deviation_m = 0.75;
    assert!(aggressive_budget.effective_max_walkable_deviation_m() <= 0.016);

    let base = mesh_tile(&high_tile, 0, &NeighborColumns::none(), None);
    let seating_hint = FeatureEdgeHint {
        kind: BoundaryFeatureKind::BuildingSeating,
        polyline_xz: vec![[2.0, 1.0], [6.0, 1.0]],
        influence_radius_m: 1.0,
        salience_boost_m: 0.4,
    };
    let topo = SurfaceTopology::new(&high_tile)
        .with_camera([4.0, 143.0, 4.0], None)
        .with_feature_hints(std::slice::from_ref(&seating_hint))
        .with_seed(91);

    let (refined, rep) = refine_surface_with_report(&base, &aggressive_budget, &topo);
    assert_valid_cw_watertight_packet(&refined, "high_elev_16mm");
    assert!(rep.refined_cells > 0);
    assert_eq!(refined.collider_tris, base.collider_tris);

    let measured = measure_max_walkable_deviation_m(&refined, &high_tile);
    assert!(
        measured <= 0.016,
        "high-elevation measured walkable deviation {measured} m exceeds 16 mm"
    );
    assert!(
        rep.max_walkable_deviation_m <= 0.016,
        "reported walkable deviation {} m exceeds 16 mm",
        rep.max_walkable_deviation_m
    );

    // Independent vertical raycast sweep across the 8 m x 8 m tile at 0.25 m pitch.
    for iz in 0..32u32 {
        let z = (iz as f32 + 0.5) * 0.25;
        let lz = (iz / 2).min(15);
        for ix in 0..32u32 {
            let x = (ix as f32 + 0.5) * 0.25;
            let lx = (ix / 2).min(15);
            let auth_y = high_tile
                .get_column(lx, lz)
                .unwrap()
                .spans()
                .last()
                .unwrap()
                .hi_q
                .to_meters_f32();
            let mut top_hit: Option<f32> = None;
            for tri in refined.indices.chunks_exact(3) {
                let a = refined.positions[tri[0] as usize];
                let b = refined.positions[tri[1] as usize];
                let c = refined.positions[tri[2] as usize];
                if let Some((y, ny)) = intersect_vertical_tri(x, z, a, b, c) {
                    if ny > 0.0 {
                        top_hit = Some(top_hit.map_or(y, |prev| prev.max(y)));
                    }
                }
            }
            let vis_y = top_hit.expect("walkable raycast must hit top surface");
            let dev = (vis_y - auth_y).abs();
            assert!(
                dev <= 0.016,
                "raycast at ({x}, {z}) deviated by {dev} m > 0.016 m (vis={vis_y}, auth={auth_y})"
            );
        }
    }

    // Also verify MultiLayerTestFixture (natural arch + bridge + protected flume) <= 16 mm!
    let fixture = MultiLayerTestFixture::build();
    let multi_base = mesh_tile(&fixture.mesher_tile, 1, &NeighborColumns::none(), None);
    let (multi_ref, multi_rep) = refine_surface_with_report(
        &multi_base,
        &aggressive_budget,
        &SurfaceTopology::new(&fixture.mesher_tile)
            .with_camera([12.0, 10.0, 14.0], None)
            .with_seed(11),
    );
    assert_valid_cw_watertight_packet(&multi_ref, "multi_span_16mm");
    assert_eq!(multi_ref.collider_tris, multi_base.collider_tris);
    assert!(measure_max_walkable_deviation_m(&multi_ref, &fixture.mesher_tile) <= 0.016);
    assert!(multi_rep.max_walkable_deviation_m <= 0.016);
}

// ---------------------------------------------------------------------------
// 5. Cross-LOD Border Locking: 0.5m <-> 0.125m & 0.25m <-> 0.0625m Zero Cracks,
//    Zero T-Junctions, Zero Duplicate Faces
// ---------------------------------------------------------------------------

#[test]
fn cross_lod_border_locking_05m_0125m_and_025m_00625m_zero_cracks_tjunctions_duplicates() {
    let rev = TerrainRevision::v05([204u8; 32], 0, 1);

    // 5A. Direct 4x Cross-LOD: 0.125 m fine tile (32x32, 4 m span) <-> 0.5 m coarse tile (8x8, 4 m span)
    //     WITH neighbor culling enabled AND cliffs going BOTH directions (fine > coarse AND coarse > fine)
    //     plus a multi-span bridge crossing the seam!
    let mut fine_0125 = ColumnTile::new(0, 0, 32, 0.125, 0, rev).unwrap();
    let mut coarse_05 = ColumnTile::new(1, 0, 8, 0.5, 2, rev).unwrap();

    for lz in 0..32u32 {
        let wz = (lz as f64 + 0.5) * 0.125;
        // lz < 8: fine higher than coarse (6.0 vs 2.5 -> 3.5 m cliff)
        // lz in 8..16: sub-cell drop where coarse is higher than part of fine (2.0 vs 5.0!)
        // lz >= 16: gentle continuous slope across seam
        let top = if lz < 8 {
            6.0
        } else if lz < 12 {
            2.0
        } else if lz < 16 {
            5.0
        } else {
            2.0 + 0.35 * wz
        };
        for lx in 0..32u32 {
            let mut col = ColumnSpans::single(
                SolidSpan::from_meters(
                    -2.0,
                    top,
                    ReliefMaterialId::LIMESTONE,
                    OWNER_NATURAL_TERRAIN,
                    SpanFlags::WALKABLE | SpanFlags::NATURAL_TERRAIN,
                )
                .unwrap(),
            )
            .unwrap();
            if lx >= 24 && (20..28).contains(&lz) {
                let deck = SolidSpan::from_meters(
                    top + 3.5,
                    top + 4.5,
                    ReliefMaterialId::BRIDGE_MASONRY,
                    OWNER_STONE_BRIDGE,
                    SpanFlags::WALKABLE | SpanFlags::BRIDGE_DECK,
                )
                .unwrap();
                col.insert_overwrite(deck).unwrap();
            }
            fine_0125.set_column(lx, lz, col).unwrap();
        }
    }

    for lz in 0..8u32 {
        let wz = (lz as f64 + 0.5) * 0.5;
        let top = if lz < 2 {
            2.5
        } else if lz < 4 {
            5.0
        } else {
            2.0 + 0.35 * wz
        };
        for lx in 0..8u32 {
            let mut col = ColumnSpans::single(
                SolidSpan::from_meters(
                    -2.0,
                    top,
                    ReliefMaterialId::LIMESTONE,
                    OWNER_NATURAL_TERRAIN,
                    SpanFlags::WALKABLE | SpanFlags::NATURAL_TERRAIN,
                )
                .unwrap(),
            )
            .unwrap();
            if lx < 2 && (5..7).contains(&lz) {
                let deck = SolidSpan::from_meters(
                    top + 3.5,
                    top + 4.5,
                    ReliefMaterialId::BRIDGE_MASONRY,
                    OWNER_STONE_BRIDGE,
                    SpanFlags::WALKABLE | SpanFlags::BRIDGE_DECK,
                )
                .unwrap();
                col.insert_overwrite(deck).unwrap();
            }
            coarse_05.set_column(lx, lz, col).unwrap();
        }
    }

    // Mesh BOTH tiles with neighbor culling active (hardest real-world streaming case!).
    let mut pkt_fine_0125 = mesh_tile(
        &fine_0125,
        0,
        &NeighborColumns::cardinal(None, Some(&coarse_05), None, None),
        None,
    );
    let mut pkt_coarse_05 = mesh_tile(
        &coarse_05,
        2,
        &NeighborColumns::cardinal(Some(&fine_0125), None, None, None),
        None,
    );
    let fine_col_before = pkt_fine_0125.collider_tris.clone();
    let coarse_col_before = pkt_coarse_05.collider_tris.clone();

    let (_ra, _rb) = stitch_refined_tile_pair(
        &mut pkt_fine_0125,
        &fine_0125,
        &mut pkt_coarse_05,
        &coarse_05,
        TileEdge::East,
    );
    assert_valid_cw_watertight_packet(&pkt_fine_0125, "cross_0125_fine");
    assert_valid_cw_watertight_packet(&pkt_coarse_05, "cross_05_coarse");
    assert_canonical_surface_channels(&pkt_fine_0125, "cross_0125_fine");
    assert_canonical_surface_channels(&pkt_coarse_05, "cross_05_coarse");
    assert_eq!(pkt_fine_0125.collider_tris, fine_col_before);
    assert_eq!(pkt_coarse_05.collider_tris, coarse_col_before);

    let audit_05_0125 = audit_tile_seam_cracks(
        &pkt_fine_0125,
        &fine_0125,
        &pkt_coarse_05,
        &coarse_05,
        TileEdge::East,
    );
    assert_eq!(audit_05_0125.vertical_crack_count, 0, "0.5m<->0.125m vertical cracks");
    assert_eq!(audit_05_0125.t_junction_count, 0, "0.5m<->0.125m T-junctions");
    assert_eq!(audit_05_0125.duplicate_face_count, 0, "0.5m<->0.125m duplicate faces");
    assert_eq!(audit_05_0125.degenerate_border_triangles, 0);
    assert_eq!(audit_05_0125.non_finite_vertices, 0);

    // 5B. Focus-band `0.25 m -> 0.0625 m` refined tile meeting BOTH an unrefined `0.25 m` neighbor
    //     AND a `0.5 m` coarse neighbor, plus direct `0.0625 m <-> 0.25 m` 4x cross-LOD columns!
    let mut tile_025_a = ColumnTile::new(0, 0, 16, 0.25, 0, rev).unwrap();
    let mut tile_025_b = ColumnTile::new(1, 0, 16, 0.25, 0, rev).unwrap();
    for lz in 0..16u32 {
        let h = if lz < 6 { 5.0 } else if lz < 10 { 2.5 } else { 2.0 };
        let mat = if lz >= 10 {
            ReliefMaterialId::COBBLE
        } else {
            ReliefMaterialId::LIMESTONE
        };
        let flags = if lz >= 10 {
            SpanFlags::WALKABLE | SpanFlags::STREET_DECK
        } else {
            SpanFlags::WALKABLE | SpanFlags::NATURAL_TERRAIN
        };
        for lx in 0..16u32 {
            let span = SolidSpan::from_meters(0.0, h, mat, OWNER_NATURAL_TERRAIN, flags).unwrap();
            tile_025_a.set_column(lx, lz, ColumnSpans::single(span).unwrap()).unwrap();
            tile_025_b.set_column(lx, lz, ColumnSpans::single(span).unwrap()).unwrap();
        }
    }

    let focus_budget = RefinementBudget::v07_focus_hero(96_000, 250_000);
    let base_025_a = mesh_tile(
        &tile_025_a,
        0,
        &NeighborColumns::cardinal(None, Some(&tile_025_b), None, None),
        None,
    );
    let mut pkt_025_b = mesh_tile(
        &tile_025_b,
        0,
        &NeighborColumns::cardinal(Some(&tile_025_a), None, None, None),
        None,
    );
    let (mut pkt_00625_a, rep_00625) = refine_surface_with_report(
        &base_025_a,
        &focus_budget,
        &SurfaceTopology::new(&tile_025_a)
            .with_neighbors(NeighborColumns::cardinal(None, Some(&tile_025_b), None, None))
            .with_camera([2.0, 3.0, 2.0], None)
            .with_seed(42),
    );
    assert!(
        (rep_00625.finest_voxel_size_m - 0.0625).abs() <= 1e-4,
        "0.25 m focus-band tile must refine to 0.0625 m, got {}",
        rep_00625.finest_voxel_size_m
    );
    assert_eq!(count_mesh_t_junctions(&pkt_00625_a), 0);
    assert_eq!(count_duplicate_overlapping_faces(&pkt_00625_a), 0);
    assert!(measure_max_walkable_deviation_m(&pkt_00625_a, &tile_025_a) <= 0.016);

    let _ = stitch_refined_tile_pair(
        &mut pkt_00625_a,
        &tile_025_a,
        &mut pkt_025_b,
        &tile_025_b,
        TileEdge::East,
    );
    let audit_025_00625 = audit_tile_seam_cracks(
        &pkt_00625_a,
        &tile_025_a,
        &pkt_025_b,
        &tile_025_b,
        TileEdge::East,
    );
    assert_eq!(audit_025_00625.vertical_crack_count, 0, "0.25m<->0.0625m vertical cracks");
    assert_eq!(audit_025_00625.t_junction_count, 0, "0.25m<->0.0625m T-junctions");
    assert_eq!(audit_025_00625.duplicate_face_count, 0, "0.25m<->0.0625m duplicate faces");
    assert_eq!(audit_025_00625.degenerate_border_triangles, 0);
    assert_eq!(audit_025_00625.non_finite_vertices, 0);

    // 5C. Direct 4x `0.0625 m <-> 0.25 m` column tiles across all 4 cardinal edges!
    let mut center_00625 = ColumnTile::new(0, 0, 16, 0.0625, 0, rev).unwrap();
    for lz in 0..16u32 {
        for lx in 0..16u32 {
            let h = if lx >= 8 && lz >= 8 {
                3.5
            } else {
                1.0 + 0.08 * f64::from(lx) + 0.06 * f64::from(lz)
            };
            let span = SolidSpan::from_meters(
                0.0,
                h,
                ReliefMaterialId::LIMESTONE,
                OWNER_NATURAL_TERRAIN,
                SpanFlags::WALKABLE | SpanFlags::NATURAL_TERRAIN,
            )
            .unwrap();
            center_00625.set_column(lx, lz, ColumnSpans::single(span).unwrap()).unwrap();
        }
    }

    for (edge, tx, tz) in [
        (TileEdge::West, -1i64, 0i64),
        (TileEdge::East, 1i64, 0i64),
        (TileEdge::North, 0i64, -1i64),
        (TileEdge::South, 0i64, 1i64),
    ] {
        let mut nbr_025 = ColumnTile::new(tx, tz, 4, 0.25, 1, rev).unwrap();
        let (ox, oz) = nbr_025.origin_q().unwrap();
        for lz in 0..4u32 {
            for lx in 0..4u32 {
                let wx = (ox.to_meters() + (f64::from(lx) + 0.5) * 0.25).clamp(0.0, 1.0);
                let wz = (oz.to_meters() + (f64::from(lz) + 0.5) * 0.25).clamp(0.0, 1.0);
                let h = 1.0 + 1.2 * wx + 0.9 * wz;
                let span = SolidSpan::from_meters(
                    0.0,
                    h,
                    ReliefMaterialId::LIMESTONE,
                    OWNER_NATURAL_TERRAIN,
                    SpanFlags::WALKABLE | SpanFlags::NATURAL_TERRAIN,
                )
                .unwrap();
                nbr_025.set_column(lx, lz, ColumnSpans::single(span).unwrap()).unwrap();
            }
        }
        let mut pkt_c = mesh_tile(&center_00625, 0, &NeighborColumns::none(), None);
        let mut pkt_n = mesh_tile(&nbr_025, 1, &NeighborColumns::none(), None);
        let _ = stitch_refined_tile_pair(&mut pkt_c, &center_00625, &mut pkt_n, &nbr_025, edge);

        // Run a SECOND idempotent stitch pass to prove zero duplicate faces on re-stitch!
        let _ = stitch_refined_border(&mut pkt_c, &center_00625, Some(&pkt_n), &nbr_025, edge);

        assert_valid_cw_watertight_packet(&pkt_c, "center_00625_edge");
        assert_valid_cw_watertight_packet(&pkt_n, "nbr_025_edge");
        let audit = audit_tile_seam_cracks(&pkt_c, &center_00625, &pkt_n, &nbr_025, edge);
        assert_eq!(audit.vertical_crack_count, 0, "0.0625<->0.25 edge {edge:?} cracks");
        assert_eq!(audit.t_junction_count, 0, "0.0625<->0.25 edge {edge:?} T-junctions");
        assert_eq!(audit.duplicate_face_count, 0, "0.0625<->0.25 edge {edge:?} duplicate faces");
        assert_eq!(audit.degenerate_border_triangles, 0);
        assert_eq!(audit.non_finite_vertices, 0);
    }
}

// ---------------------------------------------------------------------------
// 6. Strict Net Triangle Delta Budget Enforcement (Never Unbounded Overflow)
// ---------------------------------------------------------------------------

#[test]
fn strict_net_triangle_delta_budget_never_overflows_max_total_tris() {
    let rev = TerrainRevision::v05([205u8; 32], 0, 1);

    // Build a rich tile with cliffs, curbs, and flat paving.
    let mut tile = ColumnTile::new(0, 0, 16, 0.5, 0, rev).unwrap();
    for lz in 0..16u32 {
        for lx in 0..16u32 {
            let (top, mat, flags) = if lz >= 10 {
                (6.0, ReliefMaterialId::LIMESTONE, SpanFlags::WALKABLE | SpanFlags::NATURAL_TERRAIN)
            } else if lz >= 7 {
                (3.0, ReliefMaterialId::SANDSTONE, SpanFlags::WALKABLE | SpanFlags::NATURAL_TERRAIN)
            } else {
                (2.0, ReliefMaterialId::COBBLE, SpanFlags::WALKABLE | SpanFlags::STREET_DECK)
            };
            let span = SolidSpan::from_meters(-2.0, top, mat, OWNER_NATURAL_TERRAIN, flags).unwrap();
            tile.set_column(lx, lz, ColumnSpans::single(span).unwrap()).unwrap();
        }
    }
    let coarse_east = build_flat_tile(
        1,
        0,
        8,
        1.0,
        2.5,
        ReliefMaterialId::LIMESTONE,
        SpanFlags::WALKABLE | SpanFlags::NATURAL_TERRAIN,
        rev,
    );
    let base = mesh_tile(&tile, 0, &NeighborColumns::none(), None);
    let old_tile_tris = base.indices.len() / 3;

    // 6A. Sweep exact net global headroom values, verifying:
    //     projected_total - old_tile_tris + new_tile_tris <= budget.max_total_tris
    let max_total = 20_000usize;
    for remaining_net in [0usize, 120, 600, 2_400, 8_000] {
        let projected_total = max_total - remaining_net;
        let budget = RefinementBudget::v07_focus_hero(48_000, max_total)
            .with_net_delta_budget(max_total, projected_total);
        let topo = SurfaceTopology::new(&tile)
            .with_camera([4.0, 4.0, 4.0], None)
            .with_coarse_neighbor(TileEdge::East, &coarse_east)
            .with_seed(5);

        let (pkt, rep) = refine_surface_with_report(&base, &budget, &topo);
        assert_valid_cw_watertight_packet(&pkt, "net_delta_sweep");
        assert_canonical_surface_channels(&pkt, "net_delta_sweep");

        let new_tile_tris = pkt.indices.len() / 3;
        if rep.refined_cells > 0 {
            let projected_after = projected_total - old_tile_tris + new_tile_tris;
            assert!(
                projected_after <= budget.max_total_tris,
                "net delta overflow for remaining_net={remaining_net}: projected_after={projected_after} > max_total_tris={}",
                budget.max_total_tris
            );
            assert_eq!(rep.projected_total_tris_after, projected_after);
            assert_eq!(
                rep.net_triangle_delta,
                new_tile_tris as isize - old_tile_tris as isize
            );
        } else if remaining_net == 0 {
            // Exhausted budget must add ZERO refinement cells!
            assert_eq!(rep.refined_cells, 0);
        }
    }

    // 6B. Over-budget global state (`projected_total > max_total_tris`) -> 0 refinement cells added!
    let over_budget = RefinementBudget::v07_focus_hero(48_000, 10_000)
        .with_net_delta_budget(10_000, 12_500);
    let (over_pkt, over_rep) = refine_surface_with_report(
        &base,
        &over_budget,
        &SurfaceTopology::new(&tile).with_camera([4.0, 4.0, 4.0], None),
    );
    assert_eq!(over_rep.refined_cells, 0);
    assert_eq!(over_pkt.indices.len() / 3, old_tile_tris);
    assert_eq!(over_rep.net_triangle_delta, 0);

    // 6C. `score_refinement` itself respects exhausted net triangle delta budget!
    let exhausted_view = RefinementView::default().with_budget_context(10_000, 400);
    let exhausted_budget = RefinementBudget::v07_focus_hero(48_000, 10_000);
    let cliff_cell = SurfaceCell::new([6.0, 2.0, 0.0], 0.5, 2.0).with_importance(1.0, 0.0, 0.0, 0.0);
    let scored = score_refinement(&cliff_cell, &exhausted_view, &exhausted_budget);
    assert!(!scored.budget_allowed);
    assert!(!scored.eligible);
    assert_eq!(scored.remaining_net_budget_tris, 0);

    // 6D. Multi-tile sequential refinement simulation: 6 tiles sharing one strict global budget.
    let global_cap = old_tile_tris * 6 + 3_500;
    let mut running_total = old_tile_tris * 6;
    let mut total_refined_tiles = 0usize;
    for idx in 0..6usize {
        let step_budget = RefinementBudget::v07_focus_hero(48_000, global_cap)
            .with_net_delta_budget(global_cap, running_total);
        let (pkt, rep) = refine_surface_with_report(
            &base,
            &step_budget,
            &SurfaceTopology::new(&tile)
                .with_camera([4.0, 4.0, 4.0], None)
                .with_seed(idx as u64),
        );
        let new_tris = pkt.indices.len() / 3;
        running_total = running_total - old_tile_tris + new_tris;
        assert!(
            running_total <= global_cap,
            "multi-tile step {idx} exceeded global cap: {running_total} > {global_cap}"
        );
        if rep.refined_cells > 0 {
            total_refined_tiles += 1;
        }
    }
    assert!(total_refined_tiles >= 1, "at least one tile must refine within global cap");
}

// ---------------------------------------------------------------------------
// 7. Canonical `WP-070-H` `encode_surface` Channel Consistency Across Base,
//    Refined, Corrupted-Inherited, and Stitched Skirts
// ---------------------------------------------------------------------------

#[test]
fn canonical_encode_surface_channels_consistent_across_base_refined_and_stitched_skirts() {
    let rev = TerrainRevision::v05([206u8; 32], 0, 1);

    let materials = [
        ("limestone", ReliefMaterialId::LIMESTONE, SurfaceWeightChannel::RockStrata),
        ("basalt", ReliefMaterialId::BASALT, SurfaceWeightChannel::RockStrata),
        ("grass", ReliefMaterialId::GRASS_MEADOW, SurfaceWeightChannel::GrassTurf),
        ("duff", ReliefMaterialId::FOREST_DUFF, SurfaceWeightChannel::DampEarthMoss),
        ("cobble", ReliefMaterialId::COBBLE, SurfaceWeightChannel::CobbleSandSnow),
        ("sand", ReliefMaterialId::SAND, SurfaceWeightChannel::CobbleSandSnow),
        ("snow", ReliefMaterialId::SNOW, SurfaceWeightChannel::CobbleSandSnow),
    ];

    let budget = RefinementBudget::v07_focus_hero(48_000, 250_000);

    for (label, mat, expected_top_channel) in materials {
        let mut fine = ColumnTile::new(0, 0, 16, 0.25, 0, rev).unwrap();
        let mut coarse = ColumnTile::new(1, 0, 8, 0.5, 1, rev).unwrap();
        for lz in 0..16u32 {
            let h = if lz < 8 { 5.0 } else { 2.0 };
            for lx in 0..16u32 {
                let span = SolidSpan::from_meters(
                    -2.0,
                    h,
                    mat,
                    OWNER_NATURAL_TERRAIN,
                    SpanFlags::WALKABLE,
                )
                .unwrap();
                fine.set_column(lx, lz, ColumnSpans::single(span).unwrap()).unwrap();
            }
        }
        for lz in 0..8u32 {
            let h = if lz < 4 { 2.5 } else { 1.5 };
            for lx in 0..8u32 {
                let span = SolidSpan::from_meters(
                    -2.0,
                    h,
                    mat,
                    OWNER_NATURAL_TERRAIN,
                    SpanFlags::WALKABLE,
                )
                .unwrap();
                coarse.set_column(lx, lz, ColumnSpans::single(span).unwrap()).unwrap();
            }
        }

        let base = mesh_tile(&fine, 0, &NeighborColumns::none(), None);
        assert_canonical_surface_channels(&base, &format!("{label}/base"));

        // Corrupt a copy of `base` with non-normalized / NaN custom channels to verify
        // `refined_surface` + `stitch` strictly re-canonicalize through `encode_surface`!
        let mut dirty_base = base.clone();
        for c1 in &mut dirty_base.custom1 {
            c1[0] *= 2.5;
            c1[1] *= 2.5;
            c1[2] *= 2.5;
            c1[3] *= 2.5;
        }
        if let Some(first) = dirty_base.custom0.first_mut() {
            first[1] = f32::NAN;
        }
        dirty_base.seal();

        let (mut refined, rep) = refine_surface_with_report(
            &dirty_base,
            &budget,
            &SurfaceTopology::new(&fine)
                .with_camera([2.0, 4.0, 2.0], None)
                .with_seed(3),
        );
        assert!(rep.refined_cells > 0);
        assert_valid_cw_watertight_packet(&refined, &format!("{label}/refined"));
        assert_canonical_surface_channels(&refined, &format!("{label}/refined"));

        let mut coarse_pkt = mesh_tile(&coarse, 1, &NeighborColumns::none(), None);
        let _ = stitch_lod_border_with_report(&mut refined, &fine, &coarse, TileEdge::East);
        assert_valid_cw_watertight_packet(&refined, &format!("{label}/lod_stitched"));
        assert_canonical_surface_channels(&refined, &format!("{label}/lod_stitched"));

        let _ = stitch_refined_tile_pair(&mut refined, &fine, &mut coarse_pkt, &coarse, TileEdge::East);
        assert_canonical_surface_channels(&refined, &format!("{label}/pair_stitched_fine"));
        assert_canonical_surface_channels(&coarse_pkt, &format!("{label}/pair_stitched_coarse"));

        // Verify standalone skirt strips also emit exact `encode_surface` channels.
        let mut skirt_only = base.clone();
        let skirt_q = generate_border_skirt_strips(&mut skirt_only, &fine, &coarse, TileEdge::East);
        assert!(skirt_q > 0);
        assert_canonical_surface_channels(&skirt_only, &format!("{label}/skirt_only"));

        // Verify top plateaus decode to the exact expected canonical `SurfaceWeightChannel` matching
        // `encode_surface(&default_surface_sample(mat, [0, 1, 0], 0.0))`.
        let expected_top = encode_surface(&default_surface_sample(mat, [0.0, 1.0, 0.0], 0.0)).decode();
        assert_eq!(expected_top.dominant_channel(), expected_top_channel);

        let expected_wall = encode_surface(&default_surface_sample(mat, [1.0, 0.0, 0.0], FRAC_PI_2)).decode();
        let mut checked_top = false;
        let mut checked_skirt = false;
        for (vi, &n) in refined.normals.iter().enumerate() {
            let p = refined.positions[vi];
            let dec = decode_surface(refined.custom0[vi], refined.custom1[vi]);
            if n[1] > 0.9 && p[0] < 3.0 && (p[2] < 1.5 || p[2] > 2.5) {
                assert_eq!(
                    dec.dominant_channel(),
                    expected_top_channel,
                    "[{label}] refined top channel mismatch at {p:?}"
                );
                checked_top = true;
            }
            if n[0] > 0.9 && (p[0] - 4.0).abs() < 1e-3 && p[1] > 2.6 && p[1] < 4.9 {
                assert_eq!(
                    dec.dominant_channel(),
                    expected_wall.dominant_channel(),
                    "[{label}] stitched skirt channel mismatch at {p:?}"
                );
                checked_skirt = true;
            }
        }
        assert!(checked_top, "[{label}] expected to inspect refined top vertices");
        assert!(checked_skirt, "[{label}] expected to inspect stitched skirt vertices");
    }

    // Explicit `material_fn` parity across base and refined packets.
    let tile = build_flat_tile(
        0,
        0,
        8,
        0.5,
        2.0,
        ReliefMaterialId::COBBLE,
        SpanFlags::WALKABLE | SpanFlags::STREET_DECK,
        rev,
    );
    let custom_cb = |_wx: f64, _wy: f64, _wz: f64, _mat: ReliefMaterialId| SurfaceMaterialSample {
        lithology: LithologyId::Sandstone,
        wetness: 0.44,
        macro_slope_rad: 0.25,
        soil_depth_m: 0.60,
        exposure: 0.5,
        curvature: 0.0,
        strata_phase: 0.1,
        weights: [0.15, 0.25, 0.10, 0.50],
        custom0: [0.0; 4],
        custom1: [0.0; 4],
    };
    let expected = encode_surface(&custom_cb(0.0, 2.0, 0.0, ReliefMaterialId::COBBLE));
    let base_cb = mesh_tile(&tile, 0, &NeighborColumns::none(), Some(&custom_cb));
    let refined_cb = refine_surface(
        &base_cb,
        &budget,
        &SurfaceTopology::new(&tile)
            .with_camera([2.0, 3.0, 2.0], None)
            .with_material_fn(&custom_cb),
    );
    assert_canonical_surface_channels(&base_cb, "explicit_cb/base");
    assert_canonical_surface_channels(&refined_cb, "explicit_cb/refined");
    for (vi, (&c0, &c1)) in refined_cb.custom0.iter().zip(refined_cb.custom1.iter()).enumerate() {
        for ch in 0..4 {
            assert!(
                (c0[ch] - expected.custom0[ch]).abs() < 1e-5,
                "vertex {vi} custom0[{ch}] mismatch: {} vs {}",
                c0[ch],
                expected.custom0[ch]
            );
            assert!(
                (c1[ch] - expected.custom1[ch]).abs() < 1e-5,
                "vertex {vi} custom1[{ch}] mismatch: {} vs {}",
                c1[ch],
                expected.custom1[ch]
            );
        }
    }
}
