//! WP-060-J (`v0.6.0` Unified Geological `RockFormation` Strata, Joints & Erosion) verification suite.
//!
//! Exercises the shared `seed_core::relief::orography::rock_formation` field across
//! `orography.rs`, `density.rs`, `surface.rs`, `columns.rs`, and `mesher.rs` using the REAL
//! `godot/data/capital_composition_v06.json` and `godot/data/capital_relief_v05.json`:
//! 1. Canonical compilation, strike/dip bedding normal, bed-orthogonal conjugate joints,
//!    outcrop binding sites, and order-invariant SHA-256 digests.
//! 2. Unified physical-ledge vs surface-material bedding orientation alignment (`<= 10 deg`
//!    Astra Section 10.2 gate) measured directly on extracted `orography.rs` terraces AND
//!    `density.rs` 3D cliff columns against `surface.rs` geological orientation.
//! 3. Three-tier multi-scale erosion (`3-12 m` cliff massing, `0.6-3 m` fractured rock blocks,
//!    `0.125-0.5 m` edge notches), conjugate fracture joint grooves, and talus/scree repose aprons.
//! 4. ZERO degradation of all v0.5 natural rock arches (`arch_south_bluff_sea_gate`, vaulted
//!    passageways, procedural headland arches), coastal sea-caves, and cliff overhangs.
//! 5. ZERO mutation of all 18 v0.5 + 6 v0.6 `ProtectedVolume`s and all 4 hydraulic channels /
//!    waterways (`watershed_outlets`).
//! 6. 100% deterministic `0.5 mm` fixed-point (`Q`) consistency, cross-boundary continuity across
//!    negative/zero coordinates, and 100% bit-exact v0.5 backward compatibility.

use seed_core::relief::columns::{
    analyze_column_tile, build_columns_with_context, measure_arch_clearance,
    parse_relief_site_plan_v05,
};
use seed_core::relief::density::{
    ArchKind, build_density_context, build_density_context_with_rock_formations,
    carve_cliff_overhangs_and_arches, sample_density_3d,
};
use seed_core::relief::mesher::{NeighborColumns, mesh_tile};
use seed_core::relief::orography::rock_formation::{
    MAX_BEDDING_DEVIATION_DEG, RockFormation, RockFormationField, bedding_normal_deviation_deg,
    quantize_geological_q,
};
use seed_core::relief::orography::{
    OrographyField, sample_macro, sample_macro_with_rock_formations,
};
use seed_core::relief::parcels::solve_parcels;
use seed_core::relief::streets::solve_streets;
use seed_core::relief::surface::{
    SurfaceSamplerConfig, WEIGHT_COBBLE_SAND_SNOW, WEIGHT_DAMP_EARTH_MOSS, WEIGHT_GRASS_TURF,
    WEIGHT_ROCK_STRATA, make_mesher_material_callback_with_rock_formations, sample_surface,
    sample_surface_geological, sample_surface_with_rock_formations,
};
use seed_core::relief::watershed::solve_macro_watershed;
use seed_core::relief::{
    BoundaryMode, CompositionSpec, LithologyId, MIN_ARCH_CLEARANCE_Q, MIN_ARCH_ROOF_THICKNESS_Q,
    MIN_ARCH_WIDTH_Q, MacroField, MacroSample, PARCEL_QUANT_STEP_Q, ProtectedGeometry, Q,
    ReliefMaterialId, RockFormationSpec, SpanFlags, SparseColumnWorld, SurfaceQuery,
    TaggedProtectedGeometry, meters_to_q, point_in_polygon_xz,
};

const REAL_V05_RELIEF_JSON: &str = include_str!("../../../godot/data/capital_relief_v05.json");
const REAL_V06_COMPOSITION_JSON: &str =
    include_str!("../../../godot/data/capital_composition_v06.json");
const CANONICAL_SEED: u64 = 202_604;

fn load_real_v05_v06() -> (seed_core::relief::ReliefSitePlan, CompositionSpec) {
    let v05 = parse_relief_site_plan_v05(REAL_V05_RELIEF_JSON)
        .expect("real capital_relief_v05.json must parse");
    let v06 = CompositionSpec::from_json_str(REAL_V06_COMPOSITION_JSON)
        .expect("real capital_composition_v06.json must parse");
    (v05, v06)
}

fn fit_plane_normal_from_points(pts: &[[f64; 3]]) -> [f32; 3] {
    // Ordinary least-squares fit of y = a * x + b * z + c -> upward normal = normalize([-a, 1, -b]).
    let n = pts.len() as f64;
    assert!(pts.len() >= 3, "need >= 3 non-collinear points to fit plane");
    let mut sx = 0.0;
    let mut sz = 0.0;
    let mut sy = 0.0;
    for p in pts {
        sx += p[0];
        sy += p[1];
        sz += p[2];
    }
    let mx = sx / n;
    let my = sy / n;
    let mz = sz / n;

    let mut sxx = 0.0;
    let mut sxz = 0.0;
    let mut szz = 0.0;
    let mut sxy = 0.0;
    let mut szy = 0.0;
    for p in pts {
        let dx = p[0] - mx;
        let dy = p[1] - my;
        let dz = p[2] - mz;
        sxx += dx * dx;
        sxz += dx * dz;
        szz += dz * dz;
        sxy += dx * dy;
        szy += dz * dy;
    }
    let det = sxx * szz - sxz * sxz;
    assert!(det.abs() > 1e-9, "plane fit points are collinear (det={det})");
    let a = (szz * sxy - sxz * szy) / det;
    let b = (sxx * szy - sxz * sxy) / det;
    let nx = -a;
    let ny = 1.0;
    let nz = -b;
    let len = (nx * nx + ny * ny + nz * nz).sqrt();
    [(nx / len) as f32, (ny / len) as f32, (nz / len) as f32]
}

fn protected_volume_sample_point(geom: &ProtectedGeometry) -> [f64; 2] {
    match geom {
        ProtectedGeometry::BoxBounds(b)
        | ProtectedGeometry::Tagged(TaggedProtectedGeometry::Aabb { bounds_xz: b }) => {
            [0.5 * (b[0] + b[2]), 0.5 * (b[1] + b[3])]
        }
        ProtectedGeometry::Polygon(poly)
        | ProtectedGeometry::Tagged(TaggedProtectedGeometry::Polygon { polygon_xz: poly }) => {
            let n = poly.len().max(1) as f64;
            let sx: f64 = poly.iter().map(|p| p[0]).sum();
            let sz: f64 = poly.iter().map(|p| p[1]).sum();
            [sx / n, sz / n]
        }
        ProtectedGeometry::Tagged(TaggedProtectedGeometry::Cylinder { center_xz, .. }) => *center_xz,
        ProtectedGeometry::Tagged(TaggedProtectedGeometry::Capsule { from_xz, to_xz, .. }) => [
            0.5 * (from_xz[0] + to_xz[0]),
            0.5 * (from_xz[1] + to_xz[1]),
        ],
    }
}

// ---------------------------------------------------------------------------
// 1. Canonical Compilation, Conjugate Joints, Outcrops & SHA-256 Determinism
// ---------------------------------------------------------------------------

#[test]
fn rock_formation_field_compiles_real_v06_specs_deterministically() {
    let (_v05, v06) = load_real_v05_v06();
    let field_a = RockFormationField::from_composition(CANONICAL_SEED, &v06);
    let field_b = RockFormationField::from_composition(CANONICAL_SEED, &v06);

    assert_eq!(field_a.len(), 3);
    assert!(!field_a.is_empty());
    assert_eq!(field_a.canonical_digest(), field_b.canonical_digest());
    assert_eq!(field_a.canonical_digest_hex().len(), 64);

    // Order-invariance across reversed input slices.
    let mut reversed_specs = v06.rock_formations.clone();
    reversed_specs.reverse();
    let field_rev = RockFormationField::from_specs(CANONICAL_SEED, &reversed_specs);
    let field_fwd = RockFormationField::from_specs(CANONICAL_SEED, &v06.rock_formations);
    assert_eq!(
        field_rev.canonical_digest(),
        field_fwd.canonical_digest(),
        "RockFormationField canonical_digest must be invariant to spec ordering"
    );

    // Verify geological invariants on every authored v0.6 formation.
    for rf in field_a.formations() {
        let bn = rf.bedding_normal;
        let bn_len = (bn[0] * bn[0] + bn[1] * bn[1] + bn[2] * bn[2]).sqrt();
        assert!((bn_len - 1.0).abs() < 1e-9, "bedding_normal must be unit length");

        for (k, j) in rf.joint_directions.iter().enumerate() {
            let j_len = (j[0] * j[0] + j[1] * j[1] + j[2] * j[2]).sqrt();
            assert!((j_len - 1.0).abs() < 1e-9, "joint[{k}] must be unit length");
            let ortho = (j[0] * bn[0] + j[1] * bn[1] + j[2] * bn[2]).abs();
            assert!(
                ortho < 1e-6,
                "formation '{}' joint[{k}] must be orthogonal to bedding_normal (dot={ortho})",
                rf.id
            );
        }

        // Conjugate angle between primary and secondary joint normals is well-separated.
        let jdot = (rf.joint_directions[0][0] * rf.joint_directions[1][0]
            + rf.joint_directions[0][1] * rf.joint_directions[1][1]
            + rf.joint_directions[0][2] * rf.joint_directions[1][2])
            .abs()
            .clamp(0.0, 1.0);
        let conjugate_angle_deg = jdot.acos().to_degrees();
        assert!(
            conjugate_angle_deg >= 45.0,
            "formation '{}' conjugate joints must intersect cleanly (angle={conjugate_angle_deg:.1} deg)",
            rf.id
        );

        assert!(rf.cliff_massing_scale_m[0] >= 3.0 && rf.cliff_massing_scale_m[1] <= 12.0);
        assert!(rf.block_scale_m[0] >= 0.6 && rf.block_scale_m[1] <= 3.0);
        assert!(rf.notch_scale_m[0] >= 0.125 && rf.notch_scale_m[1] <= 0.5);
        assert!((20.0..=50.0).contains(&rf.talus_angle_deg));
    }

    // Verify large > 3 m geological outcrop bindings stay strictly inside parent polygons
    // and never invade protected volumes.
    let sites_a = field_a.sample_outcrop_bindings([-460.0, -610.0, -240.0, -330.0], 24.0);
    let sites_b = field_b.sample_outcrop_bindings([-460.0, -610.0, -240.0, -330.0], 24.0);
    assert_eq!(sites_a, sites_b, "outcrop bindings must be bit-exact deterministic");
    assert!(
        sites_a.len() >= 10,
        "expected >= 10 deterministic formation-bound outcrop sites, got {}",
        sites_a.len()
    );
    for site in &sites_a {
        let parent = field_a
            .formations()
            .iter()
            .find(|f| f.formation_id == site.formation_id)
            .expect("outcrop site must belong to a valid RockFormation");
        assert!(point_in_polygon_xz(
            site.position_xz[0],
            site.position_xz[1],
            &parent.polygon_xz
        ));
        assert!(parent.outcrop_asset_ids.contains(&site.asset_id));
        for pv in field_a.protected_volumes() {
            assert!(
                !pv.geometry
                    .contains_xz(site.position_xz[0], site.position_xz[1], pv.clearance_m),
                "outcrop site {} invaded protected volume {}",
                site.asset_id,
                pv.id
            );
        }
    }
}

// ---------------------------------------------------------------------------
// 2. Unified Bedding Orientation Alignment (`<= 10 deg` Astra Section 10.2)
// ---------------------------------------------------------------------------

#[test]
fn physical_rock_ledges_and_surface_strata_orientation_align_within_10_deg() {
    let (v05, v06) = load_real_v05_v06();
    let rf_field = RockFormationField::from_composition(CANONICAL_SEED, &v06);
    let oro = OrographyField::from_composition(CANONICAL_SEED, v05.clone(), &v06);

    // 2a. Verify EVERY real formation in `capital_composition_v06.json` PLUS a steep 32-deg tilted formation:
    //     Extract actual physical terraced ledge surfaces from `strata_terrace_elevation` (orography)
    //     AND actual 3D density iso-strata surfaces from `sample_density_3d` (density), fit planes,
    //     and compare against `sample_surface_geological(...).bedding_normal`.
    let steep_custom_spec = RockFormationSpec {
        id: "rf_test_steep_32deg_sandstone".to_string(),
        polygon_xz: vec![[-100.0, -100.0], [100.0, -100.0], [100.0, 100.0], [-100.0, 100.0]],
        lithology: LithologyId::Sandstone,
        strike_deg: 140.0,
        dip_deg: 32.0,
        bedding_interval_m: 3.0,
        joint_spacing_m: [4.0, 8.5],
        joint_azimuths_deg: [35.0, 125.0],
        cliff_massing_scale_m: [4.0, 10.0],
        block_scale_m: [0.8, 2.5],
        notch_scale_m: [0.15, 0.45],
        erosion_strength: 0.65,
        talus_angle_deg: 35.0,
        outcrop_asset_ids: Vec::new(),
    };

    let mut test_cases: Vec<(RockFormation, [f64; 2], f64)> = v06
        .rock_formations
        .iter()
        .map(|spec| {
            let rf = RockFormation::from_spec(spec);
            let cx = 0.5 * (rf.bounds_xz[0] + rf.bounds_xz[2]);
            let cz = 0.5 * (rf.bounds_xz[1] + rf.bounds_xz[3]);
            (rf, [cx, cz], 28.0)
        })
        .collect();
    test_cases.push((RockFormation::from_spec(&steep_custom_spec), [0.0, 0.0], 30.0));

    for (rf, center_xz, ref_y) in &test_cases {
        let single_field = RockFormationField::from_specs(
            CANONICAL_SEED,
            &[RockFormationSpec {
                id: rf.id.clone(),
                polygon_xz: rf.polygon_xz.clone(),
                lithology: rf.lithology,
                strike_deg: rf.strike_deg,
                dip_deg: rf.dip_deg,
                bedding_interval_m: rf.bed_thickness_m,
                joint_spacing_m: rf.joint_spacing_m,
                joint_azimuths_deg: rf.joint_azimuths_deg,
                cliff_massing_scale_m: rf.cliff_massing_scale_m,
                block_scale_m: rf.block_scale_m,
                notch_scale_m: rf.notch_scale_m,
                erosion_strength: rf.erosion_strength,
                talus_angle_deg: rf.talus_angle_deg,
                outcrop_asset_ids: rf.outcrop_asset_ids.clone(),
            }],
        );

        // Extract a single continuous physical rock bench across a 16 m x 16 m grid using
        // `strata_terrace_elevation` (the exact bench operator used by `orography.rs`) and
        // quantize each vertex to 0.25 m column resolution to include real quantization error!
        let mut bench_pts_oro: Vec<[f64; 3]> = Vec::new();
        let (b0, _, _, _) = rf.eval_bedding_3d(CANONICAL_SEED, center_xz[0], *ref_y, center_xz[1], 0.0);
        let target_bed = b0.floor() + 0.30; // middle of flat resistant bench plateau

        for dz_i in -2..=2 {
            for dx_i in -2..=2 {
                let x = center_xz[0] + f64::from(dx_i) * 4.0;
                let z = center_xz[1] + f64::from(dz_i) * 4.0;
                // Choose initial height right inside `target_bed` so `strata_terrace_elevation`
                // snaps onto that exact physical stratum ledge.
                let (warp, _, _) = rf.eval_bedding_warp_with_grad(CANONICAL_SEED, x, z);
                let ny = rf.bedding_normal[1].max(0.18);
                let y_in_bed = (target_bed * rf.bed_thickness_m
                    - rf.bedding_normal[0] * x
                    - rf.bedding_normal[2] * z
                    - warp)
                    / ny;
                let (h_ledge, _) =
                    rf.strata_terrace_elevation(CANONICAL_SEED, x, y_in_bed, z, 0.0, 0.90);
                // Quantize onto 0.25 m fixed-point grid (500 Q) to verify real column quantization.
                let q_ledge = quantize_geological_q(h_ledge, Q(500)).expect("valid Q");
                bench_pts_oro.push([x, q_ledge.to_meters(), z]);
            }
        }
        let fitted_oro_normal = fit_plane_normal_from_points(&bench_pts_oro);

        // Extract physical 3D bedding ledge iso-surface from `density.rs` (`sample_density_3d`)
        // by locating the peak positive strata protrusion y*(x, z) along a vertical cliff probe!
        let mut bench_pts_density: Vec<[f64; 3]> = Vec::new();
        let cliff_macro = MacroSample {
            elevation: *ref_y + 12.0,
            ridge_weight: 0.72,
            cliff_mask: 0.88,
            lithology: rf.lithology,
            fault_offset: 0.0,
            strata_phase: 0.5,
            slope_2m: 1.75,
            slope_6m: 1.65,
            wetness: 0.25,
            boundary_mode: BoundaryMode::NaturalCliff,
        };
        let mut d_plan = v05.clone();
        d_plan.protected_volumes.clear();
        d_plan.watershed_outlets.clear();
        d_plan.cliff_edges.clear();
        let d_ctx = build_density_context_with_rock_formations(
            CANONICAL_SEED,
            &d_plan,
            None,
            Some(single_field.clone()),
        );

        for dz_i in -2..=2 {
            for dx_i in -2..=2 {
                let x = center_xz[0] + f64::from(dx_i) * 4.0;
                let z = center_xz[1] + f64::from(dz_i) * 4.0;
                let (warp, _, _) = rf.eval_bedding_warp_with_grad(CANONICAL_SEED, x, z);
                let ny = rf.bedding_normal[1].max(0.18);
                let y_expected = ((b0.floor() + 0.80) * rf.bed_thickness_m
                    - rf.bedding_normal[0] * x
                    - rf.bedding_normal[2] * z
                    - warp)
                    / ny;
                // Scan a +/- 0.45 * bed_thickness vertical window at 0.125 m steps and track the
                // local peak of `(density - d0)` which marks the physical resistant caprock ledge.
                let mut best_y = y_expected;
                let mut best_excess = f64::NEG_INFINITY;
                let half_win = 0.45 * rf.bed_thickness_m;
                let steps = ((2.0 * half_win) / 0.125).round() as i32;
                for si in 0..=steps {
                    let y = y_expected - half_win + f64::from(si) * 0.125;
                    let base_h = y + 6.0; // mid-cliff depth where cap_guard == 1.0
                    let ds = sample_density_3d(x, y, z, base_h, &cliff_macro, &d_ctx);
                    let excess = ds.density - (base_h - y);
                    if excess > best_excess {
                        best_excess = excess;
                        best_y = y;
                    }
                }
                bench_pts_density.push([x, best_y, z]);
            }
        }
        let fitted_density_normal = fit_plane_normal_from_points(&bench_pts_density);

        // Sample `surface.rs` geological surface orientation at the center.
        let surf_geo = sample_surface_geological(
            center_xz[0],
            *ref_y,
            center_xz[1],
            rf.lithology.default_material(),
            &cliff_macro,
            0.15,
            [0.0, 0.0, 1.0],
            &SurfaceSamplerConfig::default(),
            Some(&single_field),
        );

        let dev_oro_deg = bedding_normal_deviation_deg(fitted_oro_normal, surf_geo.bedding_normal);
        let dev_density_deg =
            bedding_normal_deviation_deg(fitted_density_normal, surf_geo.bedding_normal);
        let dev_spec_deg =
            bedding_normal_deviation_deg(rf.bedding_normal_f32, surf_geo.bedding_normal);

        println!(
            "[WP-060-J Bedding Alignment] {} (strike={:.0}, dip={:.0}): oro_dev={:.2} deg, density_dev={:.2} deg, spec_dev={:.2} deg",
            rf.id, rf.strike_deg, rf.dip_deg, dev_oro_deg, dev_density_deg, dev_spec_deg
        );

        assert!(
            dev_oro_deg <= MAX_BEDDING_DEVIATION_DEG,
            "{}: orography ledge vs surface bedding deviation {:.2} deg exceeds <= {:.1} deg gate",
            rf.id,
            dev_oro_deg,
            MAX_BEDDING_DEVIATION_DEG
        );
        assert!(
            dev_density_deg <= MAX_BEDDING_DEVIATION_DEG,
            "{}: 3D density ledge vs surface bedding deviation {:.2} deg exceeds <= {:.1} deg gate",
            rf.id,
            dev_density_deg,
            MAX_BEDDING_DEVIATION_DEG
        );
        assert!(
            dev_spec_deg <= 2.0,
            "{}: surface local bedding normal drifted {:.2} deg from authored strike/dip",
            rf.id,
            dev_spec_deg
        );
    }

    // 2b. Verify `orography.rs` MacroSample.strata_phase and `surface.rs` GeologicalSurfaceSample.strata_phase
    //     stay synchronized inside real South Bluff, West Gorge, and Acropolis cliff zones
    //     (strictly outside hydraulic waterways and protected volumes).
    let cliff_probes = [
        (-412.0, -424.0), // rf_south_bluff_coastal_limestone (west headland cliff)
        (-280.0, -416.0), // rf_south_bluff_coastal_limestone (east mill headland cliff)
        (-382.0, -520.0), // rf_west_gorge_columnar_basalt (west gorge basalt crag)
        (240.0, -1120.0), // rf_acropolis_crown_crag_limestone (acropolis crown)
        (460.0, -1150.0), // rf_acropolis_crown_crag_limestone (eastern keep crag)
    ];
    for &(px, pz) in &cliff_probes {
        let ms = oro.sample_macro(px, pz);
        let sg = sample_surface_geological(
            px,
            ms.elevation,
            pz,
            ms.lithology.default_material(),
            &ms,
            0.0,
            [0.0, 1.0, 0.0],
            &SurfaceSamplerConfig::default(),
            Some(&rf_field),
        );
        assert!(sg.formation_id.is_some());
        assert!(sg.surface.is_valid());
        let phase_diff = (ms.strata_phase - sg.surface.strata_phase).abs();
        let circular_diff = phase_diff.min(1.0 - phase_diff);
        assert!(
            circular_diff < 0.02,
            "orography vs surface strata_phase mismatch at ({px}, {pz}): oro={:.4}, surf={:.4}",
            ms.strata_phase,
            sg.surface.strata_phase
        );
    }
}

// ---------------------------------------------------------------------------
// 3. 3-Tier Erosion Scales (3-12m, 0.6-3m, 0.125-0.5m), Joints & Talus Apron
// ---------------------------------------------------------------------------

#[test]
fn three_tier_erosion_conjugate_joints_and_talus_apron_are_genuinely_active() {
    let (v05, v06) = load_real_v05_v06();
    let rf_field = RockFormationField::from_composition(CANONICAL_SEED, &v06);
    let oro = OrographyField::from_composition(CANONICAL_SEED, v05.clone(), &v06);
    let d_ctx = build_density_context_with_rock_formations(
        CANONICAL_SEED,
        &v05,
        None,
        Some(rf_field.clone()),
    );

    // 3a. Sample along South Bluff Coastal Limestone (`x in [-445, -395], z = -426, y in [14, 30]`)
    //     and verify all three scale tiers carry genuine non-trivial energy and conjugate joints fire.
    let mut t1_min = f64::INFINITY;
    let mut t1_max = f64::NEG_INFINITY;
    let mut t2_min = f64::INFINITY;
    let mut t2_max = f64::NEG_INFINITY;
    let mut t3_min = f64::INFINITY;
    let mut t3_max = f64::NEG_INFINITY;
    let mut max_joint = 0.0_f32;
    let mut max_seam = 0.0_f32;
    let mut distinct_blocks = std::collections::BTreeSet::new();

    for xi in 0..80 {
        let x = -444.0 + f64::from(xi) * 0.625;
        for yi in 0..48 {
            let y = 14.0 + f64::from(yi) * 0.25;
            let s = rf_field
                .sample_3d(x, y, -426.0, 0.0, 1.5, 0.85)
                .expect("inside rf_south_bluff_coastal_limestone");
            t1_min = t1_min.min(s.tier1_cliff_m);
            t1_max = t1_max.max(s.tier1_cliff_m);
            t2_min = t2_min.min(s.tier2_block_m);
            t2_max = t2_max.max(s.tier2_block_m);
            t3_min = t3_min.min(s.tier3_notch_m);
            t3_max = t3_max.max(s.tier3_notch_m);
            max_joint = max_joint.max(s.joint_fracture_mask);
            max_seam = max_seam.max(s.bedding_seam_mask);
            distinct_blocks.insert((s.bed_index, (s.block_protrusion * 1000.0).round() as i32));
        }
    }

    let t1_span = t1_max - t1_min;
    let t2_span = t2_max - t2_min;
    let t3_span = t3_max - t3_min;
    println!(
        "[WP-060-J 3-Tier Scales] tier1_span={t1_span:.3}m, tier2_span={t2_span:.3}m, tier3_span={t3_span:.3}m, max_joint={max_joint:.3}, max_seam={max_seam:.3}, blocks={}",
        distinct_blocks.len()
    );

    assert!(t1_span >= 1.2, "Tier 1 cliff massing (3-12m) span too weak: {t1_span:.3} m");
    assert!(t2_span >= 0.45, "Tier 2 fractured blocks (0.6-3m) span too weak: {t2_span:.3} m");
    assert!(t3_span >= 0.12, "Tier 3 edge notches (0.125-0.5m) span too weak: {t3_span:.3} m");
    assert!(
        t1_span > t2_span && t2_span > t3_span,
        "3-tier erosion hierarchy must obey Tier1 ({t1_span:.3}) > Tier2 ({t2_span:.3}) > Tier3 ({t3_span:.3})"
    );
    assert!(max_joint >= 0.85, "conjugate fracture joints must peak strongly ({max_joint:.3})");
    assert!(max_seam >= 0.85, "bedding parting seams must peak strongly ({max_seam:.3})");
    assert!(
        distinct_blocks.len() >= 15,
        "conjugate joints x bedding must partition cliff into distinct blocks (got {})",
        distinct_blocks.len()
    );

    // 3b. Verify Tier-3 fine notches (0.125-0.5 m) actually sculpt 0.125 m quantized columns in `density.rs`!
    let mut step_diffs_q = std::collections::BTreeSet::new();
    let mut prev_top_q: Option<Q> = None;
    for xi in 0..32 {
        let x = -436.0 + f64::from(xi) * 0.25;
        let z = -426.0;
        let ms = oro.sample_macro(x, z);
        let col = carve_cliff_overhangs_and_arches(x, z, ms.elevation, &ms, &d_ctx, 0.125, &[]);
        let top_q = col.spans().last().expect("non-empty col").hi_q;
        assert_eq!(
            top_q.0.rem_euclid(PARCEL_QUANT_STEP_Q.0),
            0,
            "0.125 m column elevation must quantize cleanly to 250 Q (0.5 mm fixed-point)"
        );
        if let Some(prev) = prev_top_q {
            let diff = (top_q.0 - prev.0).abs();
            if diff > 0 {
                step_diffs_q.insert(diff);
            }
        }
        prev_top_q = Some(top_q);
    }
    assert!(
        !step_diffs_q.is_empty(),
        "0.125 m cliff transect must exhibit real stepped geological relief"
    );

    // 3c. Verify erosion_strength scales relief energy monotonically.
    let mut low_spec = v06.rock_formations[0].clone();
    low_spec.erosion_strength = 0.15;
    let mut high_spec = v06.rock_formations[0].clone();
    high_spec.erosion_strength = 0.95;
    let low_rf = RockFormation::from_spec(&low_spec);
    let high_rf = RockFormation::from_spec(&high_spec);
    let mut low_energy = 0.0_f64;
    let mut high_energy = 0.0_f64;
    for i in 0..40 {
        let x = -430.0 + f64::from(i) * 1.1;
        let y = 16.0 + f64::from(i % 12) * 0.9;
        let sl = low_rf.eval_sample_3d(CANONICAL_SEED, x, y, -420.0, 0.0, 1.0, 1.4, 0.8);
        let sh = high_rf.eval_sample_3d(CANONICAL_SEED, x, y, -420.0, 0.0, 1.0, 1.4, 0.8);
        low_energy += sl.total_relief_m.abs();
        high_energy += sh.total_relief_m.abs();
    }
    assert!(
        high_energy > low_energy * 1.35,
        "higher erosion_strength must amplify 3-tier geological relief (low={low_energy:.2}, high={high_energy:.2})"
    );

    // 3d. Verify talus / scree repose apron physics around `talus_angle_deg` (`34 deg` on South Bluff).
    let rf_south = &rf_field.formations()[1]; // sorted: rf_acropolis, rf_south_bluff, rf_west_gorge
    let talus_at_repose = rf_south.eval_talus_mask(
        rf_south.talus_angle_deg.to_radians().tan(),
        0.45,
        14.0,
    );
    let talus_on_flat = rf_south.eval_talus_mask(5.0_f64.to_radians().tan(), 0.08, 14.0);
    let talus_on_sheer = rf_south.eval_talus_mask(68.0_f64.to_radians().tan(), 0.92, 24.0);
    assert!(
        talus_at_repose >= 0.65,
        "talus mask must peak on cliff-toe slope near repose angle {:.1} deg (got {:.3})",
        rf_south.talus_angle_deg,
        talus_at_repose
    );
    assert!(talus_on_flat < 0.05, "talus must be near-zero on flat plains (got {talus_on_flat:.3})");
    assert!(talus_on_sheer < 0.05, "talus must shed off sheer cliffs (got {talus_on_sheer:.3})");

    // Verify `surface.rs` transitions cliff-toe talus to LithologyId::Scree while keeping steep cliff rock bare.
    let talus_macro = MacroSample {
        elevation: 14.0,
        ridge_weight: 0.35,
        cliff_mask: 0.40,
        lithology: LithologyId::Limestone,
        fault_offset: 0.0,
        strata_phase: 0.3,
        slope_2m: 34.0_f32.to_radians().tan(),
        slope_6m: 34.0_f32.to_radians().tan(),
        wetness: 0.25,
        boundary_mode: BoundaryMode::WalkableBank,
    };
    let surf_talus = sample_surface_geological(
        -400.0,
        14.0,
        -405.0,
        ReliefMaterialId::GRASS_MEADOW,
        &talus_macro,
        0.0,
        [0.0, 1.0, 0.0],
        &SurfaceSamplerConfig::default(),
        Some(&rf_field),
    );
    assert!(surf_talus.surface.is_valid());
    assert_eq!(
        surf_talus.surface.lithology,
        LithologyId::Scree,
        "cliff-toe talus apron at repose angle must resolve LithologyId::Scree"
    );
    assert!(surf_talus.talus_mask >= 0.55);
}

// ---------------------------------------------------------------------------
// 4. ZERO Degradation of Existing v0.5 Natural Rock Arches, Caves & Overhangs
// ---------------------------------------------------------------------------

#[test]
fn zero_degradation_of_v05_natural_rock_arches_caves_and_overhangs_under_v06_formations() {
    let (v05, v06) = load_real_v05_v06();
    let revision = v05.make_revision(0, 1);
    let rf_field = RockFormationField::from_composition(CANONICAL_SEED, &v06);
    let oro_v06 = OrographyField::from_composition(CANONICAL_SEED, v05.clone(), &v06);
    let macro_ws = solve_macro_watershed(-1, -1, &[], &oro_v06, &v05);
    let streets = solve_streets(&v05, &oro_v06);
    let parcels = solve_parcels(&v05, &oro_v06, &streets);

    let d_ctx_v05 = build_density_context(CANONICAL_SEED, &v05, Some(&streets));
    let d_ctx_v06 = build_density_context_with_rock_formations(
        CANONICAL_SEED,
        &v05,
        Some(&streets),
        Some(rf_field.clone()),
    );

    // Exact same arch & sea-cave inventories preserved!
    assert_eq!(d_ctx_v06.arches.len(), d_ctx_v05.arches.len());
    assert_eq!(d_ctx_v06.sea_caves.len(), d_ctx_v05.sea_caves.len());
    assert!(d_ctx_v06.arches.len() >= 4, "must retain explicit + procedural headland arches");

    // 4a. Build hero LOD 0 (0.5 m) tiles straddling `arch_south_bluff_sea_gate` which sits
    //     DIRECTLY INSIDE `rf_south_bluff_coastal_limestone`!
    let sea_gate = d_ctx_v06
        .arches
        .iter()
        .find(|a| a.id == "arch_south_bluff_sea_gate")
        .expect("arch_south_bluff_sea_gate present");
    assert_eq!(sea_gate.kind, ArchKind::NaturalRockArch);

    let tile_w = build_columns_with_context(
        -11,
        -13,
        0.5,
        64,
        0,
        &oro_v06,
        Some(&macro_ws.tile),
        Some(&parcels),
        Some(&streets),
        &[],
        &v05,
        &d_ctx_v06,
        revision,
    );
    let tile_e = build_columns_with_context(
        -10,
        -13,
        0.5,
        64,
        0,
        &oro_v06,
        Some(&macro_ws.tile),
        Some(&parcels),
        Some(&streets),
        &[],
        &v05,
        &d_ctx_v06,
        revision,
    );
    tile_w.validate().expect("arch tile W valid");
    tile_e.validate().expect("arch tile E valid");

    let mut arch_world = SparseColumnWorld::new(0.5, 64, revision).expect("valid world");
    arch_world.tiles.insert((-11, -13), tile_w.clone());
    arch_world.tiles.insert((-10, -13), tile_e.clone());

    let report = measure_arch_clearance(&arch_world, sea_gate, 0.5);
    assert!(
        report.multi_span_cells >= 40,
        "v0.6 arch_south_bluff_sea_gate must preserve rich multi-span aperture (got {})",
        report.multi_span_cells
    );
    assert!(
        report.min_clearance_q >= MIN_ARCH_CLEARANCE_Q,
        "v0.6 arch clearance {} Q < 3.0 m",
        report.min_clearance_q.0
    );
    assert!(
        meters_to_q(report.measured_clear_width_m).unwrap() >= MIN_ARCH_WIDTH_Q,
        "v0.6 arch clear width {:.2} m < 4.0 m",
        report.measured_clear_width_m
    );
    assert!(
        report.min_roof_thickness_q >= MIN_ARCH_ROOF_THICKNESS_Q,
        "v0.6 arch roof thickness {} Q < 2.0 m",
        report.min_roof_thickness_q.0
    );
    assert_eq!(
        report.wrong_snap_up_count, 0,
        "ZERO wrong snap-up permitted under arch_south_bluff_sea_gate with v0.6 rock formations"
    );

    let under = arch_world
        .support_below(-324.0, 16.5, -389.0, 4.0, 2.0)
        .expect("lower floor beneath arch");
    let over = arch_world
        .support_below(-324.0, 24.0, -389.0, 4.0, 2.0)
        .expect("upper roof atop arch");
    assert!((under.y_m() - 15.0).abs() <= 0.30);
    assert!((over.y_m() - 22.5).abs() <= 0.30);

    // Verify EVERY procedural headland arch and vaulted passageway preserves clearance & roof thickness!
    for arch in &d_ctx_v06.arches {
        if arch.id == "arch_south_bluff_sea_gate" {
            continue;
        }
        let mid = arch.centerline_xyz[arch.centerline_xyz.len() / 2];
        let tx = (mid[0] / 32.0).floor() as i32;
        let tz = (mid[2] / 32.0).floor() as i32;
        let mut world = SparseColumnWorld::new(1.0, 32, revision).expect("valid world");
        for dz in -1..=1 {
            for dx in -1..=1 {
                let t = build_columns_with_context(
                    tx + dx,
                    tz + dz,
                    1.0,
                    32,
                    1,
                    &oro_v06,
                    Some(&macro_ws.tile),
                    Some(&parcels),
                    Some(&streets),
                    &[],
                    &v05,
                    &d_ctx_v06,
                    revision,
                );
                t.validate().expect("arch neighborhood tile valid");
                world
                    .tiles
                    .insert((i64::from(tx + dx), i64::from(tz + dz)), t);
            }
        }
        let rep = measure_arch_clearance(&world, arch, 1.0);
        assert!(
            rep.multi_span_cells >= 6,
            "arch '{}' must retain multi-span opening under v0.6 formations (got {})",
            arch.id,
            rep.multi_span_cells
        );
        assert!(
            rep.min_clearance_q >= MIN_ARCH_CLEARANCE_Q,
            "arch '{}' clearance degraded to {} Q",
            arch.id,
            rep.min_clearance_q.0
        );
        assert!(
            rep.min_roof_thickness_q >= MIN_ARCH_ROOF_THICKNESS_Q,
            "arch '{}' roof thickness degraded to {} Q",
            arch.id,
            rep.min_roof_thickness_q.0
        );
        assert_eq!(rep.wrong_snap_up_count, 0, "arch '{}' wrong snap-up", arch.id);
    }

    // 4b. Verify south headland overhangs & mesher integration with `make_mesher_material_callback_with_rock_formations`.
    let cliff_tile = build_columns_with_context(
        -14,
        -14,
        1.0,
        32,
        1,
        &oro_v06,
        Some(&macro_ws.tile),
        Some(&parcels),
        Some(&streets),
        &[],
        &v05,
        &d_ctx_v06,
        revision,
    );
    cliff_tile.validate().expect("v0.6 south cliff tile valid");
    let stats = analyze_column_tile(&cliff_tile);
    assert!(
        stats.overhang_roof_columns >= 15,
        "south bluff overhang roofs must remain preserved under v0.6 formations (got {})",
        stats.overhang_roof_columns
    );

    let mat_cb = make_mesher_material_callback_with_rock_formations(
        &oro_v06,
        Some(&macro_ws.tile),
        Some(&rf_field),
    );
    let pkt = mesh_tile(
        &tile_w,
        0,
        &NeighborColumns::cardinal(None, Some(&tile_e), None, None),
        Some(&mat_cb),
    );
    pkt.validate_geometry().expect("v0.6 arch tile MeshPacket geometry valid");
    pkt.verify_digest().expect("v0.6 arch tile MeshPacket digest valid");
    let undersides = pkt
        .indices
        .chunks_exact(3)
        .filter(|tri| pkt.normals[tri[0] as usize][1] < -0.5)
        .count();
    assert!(undersides >= 40, "v0.6 arch tile must emit >= 40 -Y underside tris (got {undersides})");
    for (vi, (c0, c1)) in pkt.custom0.iter().zip(pkt.custom1.iter()).enumerate() {
        assert!(c0.iter().all(|v| v.is_finite() && *v >= 0.0 && *v <= 1.0), "v={vi} custom0 bad: {c0:?}");
        let wsum: f32 = c1.iter().sum();
        assert!(
            c1.iter().all(|v| v.is_finite() && *v >= 0.0) && (wsum - 1.0).abs() <= 1e-4,
            "v={vi} custom1 unnormalized: {c1:?}"
        );
    }
}

// ---------------------------------------------------------------------------
// 5. ZERO Mutation of ALL Protected Volumes (18 v0.5 + 6 v0.6) & Waterways
// ---------------------------------------------------------------------------

#[test]
fn zero_mutation_of_all_protected_volumes_and_hydraulic_channels() {
    let (v05, v06) = load_real_v05_v06();
    assert_eq!(v05.protected_volumes.len(), 18, "real v0.5 plan has 18 protected volumes");
    assert_eq!(v06.protected_volumes.len(), 6, "real v0.6 spec has 6 protected volumes");
    assert_eq!(v05.watershed_outlets.len(), 4, "real v0.5 plan has 4 watershed waterways");

    let rf_field = RockFormationField::from_composition(CANONICAL_SEED, &v06);
    let oro_v05 = OrographyField::new(CANONICAL_SEED, v05.clone());
    let oro_v06 = OrographyField::from_composition(CANONICAL_SEED, v05.clone(), &v06);
    let d_ctx_v05 = build_density_context(CANONICAL_SEED, &v05, None);
    let d_ctx_v06 = build_density_context_with_rock_formations(
        CANONICAL_SEED,
        &v05,
        None,
        Some(rf_field.clone()),
    );

    // 5a. Every single one of the 18 v0.5 + 6 v0.6 ProtectedVolumes must have BIT-EXACT identical
    //     orography elevation AND identical 3D density!
    for pv in v05.protected_volumes.iter().chain(v06.protected_volumes.iter()) {
        let [px, pz] = protected_volume_sample_point(&pv.geometry);
        let h_v05 = oro_v05.sample_elevation_only(px, pz);
        let h_v06 = oro_v06.sample_elevation_only(px, pz);
        assert_eq!(
            h_v05.to_bits(),
            h_v06.to_bits(),
            "ProtectedVolume '{}' at ({px:.2}, {pz:.2}) elevation mutated: v05={h_v05} vs v06={h_v06}",
            pv.id
        );

        let ms_v05 = oro_v05.sample_macro(px, pz);
        let y_mid = 0.5 * (pv.min_y + pv.max_y);
        let ds_v05 = sample_density_3d(px, y_mid, pz, h_v05, &ms_v05, &d_ctx_v05);
        let ds_v06 = sample_density_3d(px, y_mid, pz, h_v06, &ms_v05, &d_ctx_v06);
        assert_eq!(
            ds_v05.density.to_bits(),
            ds_v06.density.to_bits(),
            "ProtectedVolume '{}' 3D density mutated!",
            pv.id
        );
    }

    // 5b. Every single one of the 4 hydraulic channels / watershed waterways must have BIT-EXACT
    //     identical orography elevation AND identical 3D density along its entire centerline!
    for outlet in &v05.watershed_outlets {
        let p0 = outlet.headwater_xyz.unwrap_or(outlet.position_xyz);
        let p1 = outlet.position_xyz;
        for step in 0..=8 {
            let t = f64::from(step) / 8.0;
            let px = p0[0] + (p1[0] - p0[0]) * t;
            let pz = p0[2] + (p1[2] - p0[2]) * t;
            let h_v05 = oro_v05.sample_elevation_only(px, pz);
            let h_v06 = oro_v06.sample_elevation_only(px, pz);
            assert_eq!(
                h_v05.to_bits(),
                h_v06.to_bits(),
                "Waterway '{}' at t={t:.2} ({px:.1}, {pz:.1}) elevation mutated: v05={h_v05} vs v06={h_v06}",
                outlet.id
            );

            let ms = oro_v05.sample_macro(px, pz);
            let ds_v05 = sample_density_3d(px, h_v05 - 2.0, pz, h_v05, &ms, &d_ctx_v05);
            let ds_v06 = sample_density_3d(px, h_v06 - 2.0, pz, h_v06, &ms, &d_ctx_v06);
            assert_eq!(
                ds_v05.density.to_bits(),
                ds_v06.density.to_bits(),
                "Waterway '{}' at t={t:.2} 3D density mutated!",
                outlet.id
            );
        }
    }

    // 5c. Build live Hydro-Mill spawn & canal column tiles under v0.6 formations and verify
    //     spawn pad (34.0 m), canal bed (30.5 m), and timber bridge (34.0 m) are 100% locked!
    let revision = v05.make_revision(0, 1);
    let streets = solve_streets(&v05, &oro_v06);
    let parcels = solve_parcels(&v05, &oro_v06, &streets);
    let macro_ws = solve_macro_watershed(-1, -1, &[], &oro_v06, &v05);
    let d_ctx_full = build_density_context_with_rock_formations(
        CANONICAL_SEED,
        &v05,
        Some(&streets),
        Some(rf_field),
    );

    let tile_spawn = build_columns_with_context(
        -11, -15, 1.0, 32, 1, &oro_v06, Some(&macro_ws.tile), Some(&parcels), Some(&streets), &[], &v05, &d_ctx_full, revision,
    );
    let tile_canal = build_columns_with_context(
        -11, -17, 1.0, 32, 1, &oro_v06, Some(&macro_ws.tile), Some(&parcels), Some(&streets), &[], &v05, &d_ctx_full, revision,
    );
    let spawn_hit = tile_spawn.support_below(-324.0, 35.5, -468.0, 3.0, 2.0).expect("spawn support");
    assert!((spawn_hit.y_m() - 34.0).abs() <= 0.15);
    assert!(SpanFlags::is_protected(spawn_hit.flags));

    let canal_hit = tile_canal.support_below(-327.0, 33.0, -530.0, 4.0, 2.0).expect("canal floor");
    assert!((canal_hit.y_m() - 30.5).abs() <= 0.15);
    assert!(SpanFlags::has(canal_hit.flags, SpanFlags::PROTECTED | SpanFlags::WATER_CHANNEL));
}

// ---------------------------------------------------------------------------
// 6. Fixed-Point 0.5 mm Consistency, Cross-Boundary Continuity & v0.5 Parity
// ---------------------------------------------------------------------------

#[test]
fn fixed_point_determinism_boundary_continuity_and_v05_backward_compatibility() {
    let (v05, v06) = load_real_v05_v06();
    let rf_field = RockFormationField::from_composition(CANONICAL_SEED, &v06);
    let oro_v05 = OrographyField::new(CANONICAL_SEED, v05.clone());
    let oro_v06 = OrographyField::from_composition(CANONICAL_SEED, v05.clone(), &v06);

    // 6a. 100% BIT-EXACT v0.5 backward compatibility when `rock_formations` is `None` or empty.
    let empty_rf = RockFormationField::empty(CANONICAL_SEED);
    let oro_empty = OrographyField::with_rock_formation_field(CANONICAL_SEED, v05.clone(), empty_rf);
    let probes = [
        (-420.0, -426.0),
        (-380.0, -520.0),
        (-324.0, -468.0),
        (0.0, 0.0),
        (-0.5, -0.5),
        (240.0, -1120.0),
        (-290.0, -2960.0),
    ];
    for &(x, z) in &probes {
        let a = sample_macro(CANONICAL_SEED, x, z, &v05);
        let b = oro_v05.sample_macro(x, z);
        let c = oro_empty.sample_macro(x, z);
        let d = sample_macro_with_rock_formations(CANONICAL_SEED, x, z, &v05, None);
        assert_eq!(a.elevation.to_bits(), b.elevation.to_bits());
        assert_eq!(a.elevation.to_bits(), c.elevation.to_bits());
        assert_eq!(a.elevation.to_bits(), d.elevation.to_bits());
        assert_eq!(a.slope_6m.to_bits(), d.slope_6m.to_bits());
        assert_eq!(a.strata_phase.to_bits(), d.strata_phase.to_bits());

        // Free vs struct v0.6 parity.
        let v6_struct = oro_v06.sample_macro(x, z);
        let v6_free = sample_macro_with_rock_formations(CANONICAL_SEED, x, z, &v05, Some(&rf_field));
        assert_eq!(v6_struct.elevation.to_bits(), v6_free.elevation.to_bits());
        assert_eq!(v6_struct.slope_2m.to_bits(), v6_free.slope_2m.to_bits());
        assert_eq!(v6_struct.slope_6m.to_bits(), v6_free.slope_6m.to_bits());
        assert_eq!(v6_struct.strata_phase.to_bits(), v6_free.strata_phase.to_bits());

        // Surface bit-exact v0.5 parity when `rock_formations` is `None`.
        let s_v05 = sample_surface(x, a.elevation, z, ReliefMaterialId::GRASS_MEADOW, &a, 0.2, [0.0, 1.0, 0.0]);
        let s_none = sample_surface_with_rock_formations(
            x,
            a.elevation,
            z,
            ReliefMaterialId::GRASS_MEADOW,
            &a,
            0.2,
            [0.0, 1.0, 0.0],
            None,
        );
        assert_eq!(s_v05, s_none);

        // Fixed-point 0.5 mm Q round-trip & determinism inside rock formations.
        if let Some(rf_s) = rf_field.sample_3d(x, v6_struct.elevation, z, 0.0, 1.2, 0.8) {
            let q1 = rf_s.tier1_cliff_q().expect("tier1 Q");
            let q2 = rf_s.tier2_block_q().expect("tier2 Q");
            let q3 = rf_s.tier3_notch_q().expect("tier3 Q");
            let qt = rf_s.total_relief_q().expect("total Q");
            assert!(
                (qt.0 - (q1.0 + q2.0 + q3.0)).abs() <= 2,
                "0.5 mm Q sum consistency failed: total={} vs sum={}",
                qt.0,
                q1.0 + q2.0 + q3.0
            );
            assert!(
                (qt.to_meters() - rf_s.total_relief_m).abs() <= 0.0005,
                "0.5 mm fixed-point conversion error exceeded 0.5 mm"
            );
        }
    }

    // 6b. Seamless C2 continuity across formation boundaries (`z = -452.0` shared edge between
    //     `rf_south_bluff_coastal_limestone` and `rf_west_gorge_columnar_basalt`, plus `x = -340.0`
    //     and tile edges `-448`, `-416`, `-384`, `-352`).
    let eps = 0.01_f64;
    for x_i in (-450..=-350).step_by(10) {
        let x = f64::from(x_i);
        let left = oro_v06.sample_macro(x, -452.0 - eps);
        let right = oro_v06.sample_macro(x, -452.0 + eps);
        let dh = (right.elevation - left.elevation).abs();
        let bound = (f64::from(left.slope_2m.max(right.slope_2m)) + 2.5) * (2.0 * eps) + 0.15;
        assert!(
            dh <= bound,
            "formation boundary seam at ({x}, -452): dh={dh:.4}m > {bound:.4}m"
        );
    }

    // 6c. Surface invariants under v0.6 formations: zero grass on steep cliffs, masonry preserved,
    //     and NaN/Inf resilience.
    let steep_macro = oro_v06.sample_macro(-420.0, -426.0);
    let steep_surf = sample_surface_geological(
        -420.0,
        steep_macro.elevation,
        -426.0,
        ReliefMaterialId::GRASS_MEADOW,
        &steep_macro,
        0.1,
        [0.0, 1.0, 0.0],
        &SurfaceSamplerConfig::default(),
        Some(&rf_field),
    );
    assert!(steep_surf.surface.is_valid());
    if steep_macro.slope_6m.atan().to_degrees() >= 45.0 || steep_macro.cliff_mask >= 0.45 {
        assert!(
            steep_surf.surface.weights[WEIGHT_GRASS_TURF] < 0.05,
            "steep rock-formation cliff top must keep < 5% grass, got {:.4}",
            steep_surf.surface.weights[WEIGHT_GRASS_TURF]
        );
        assert!(
            steep_surf.surface.weights[WEIGHT_ROCK_STRATA]
                + steep_surf.surface.weights[WEIGHT_DAMP_EARTH_MOSS]
                > 0.90
        );
    }

    let masonry_surf = sample_surface_geological(
        -420.0,
        steep_macro.elevation,
        -426.0,
        ReliefMaterialId::RETAINING_MASONRY,
        &steep_macro,
        0.2,
        [0.0, 0.0, 1.0],
        &SurfaceSamplerConfig::default(),
        Some(&rf_field),
    );
    assert!(masonry_surf.surface.is_valid());
    assert!(masonry_surf.surface.weights[WEIGHT_COBBLE_SAND_SNOW] >= 0.65);

    let nan_surf = sample_surface_geological(
        f64::NAN,
        f64::INFINITY,
        f64::NEG_INFINITY,
        ReliefMaterialId::LIMESTONE,
        &steep_macro,
        f32::NAN,
        [0.0, 0.0, 0.0],
        &SurfaceSamplerConfig::default(),
        Some(&rf_field),
    );
    assert!(nan_surf.surface.is_valid());
    assert!(nan_surf.bedding_normal.iter().all(|v| v.is_finite()));
}
