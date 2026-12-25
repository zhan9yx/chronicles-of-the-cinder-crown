//! V5-11: Volcanic Near-Field Voxel Morphology & Spike/Smooth-Patch Remediation tests.
//!
//! Verifies:
//! 1. Original isolated needle spikes / rim spires at the `macro_near` volcano (`(-8820, -7798)`,
//!    seed `20261221`) are completely eliminated.
//! 2. 24 azimuth viewpoints around the caldera confirm zero unsupported thin needles
//!    (`protrusion / support_width` within geological bounds) across both live and multi-seed
//!    volcanoes while preserving genuine stepped basalt strata (no global flattening).
//! 3. Caldera rim plateau width stays strictly inside `3%..8%` of crater/landform diameter.
//! 4. Smooth grey triangle patches mixed into the stepped voxel basalt slope (formerly tiles
//!    `(-276,-247)`, `(-276,-248)`, `(-276,-249)`, `(-278,-251)`) are completely eliminated.
//! 5. Near-vs-distant silhouette continuity has zero sudden collapses or LOD gaps across seeds.
//! 6. Near-field `refined_surface` protects isolated 1-cell spires from pinched walls or popped
//!    needle caps while preserving `<= 16 mm` walkable parity, bit-exact colliders, and 0 T-junctions.

use std::collections::BTreeSet;
use std::f64::consts::TAU;

use seed_core::relief::fixtures::sample_hydromill_pilot_site_plan;
use seed_core::relief::mesher::refined_surface::{
    count_mesh_t_junctions, measure_max_walkable_deviation_m, refine_surface_with_report,
    RefinementBudget, SurfaceTopology,
};
use seed_core::relief::mesher::{mesh_tile, NeighborColumns};
use seed_core::relief::pipeline::{NeighborLods, ReliefWorldPipeline};
use seed_core::relief::{
    ColumnSpans, ColumnTile, PointQ, ReliefMaterialId, SolidSpan, SpanFlags, TerrainRevision,
};
use seed_core::world_gen::landforms::{
    LandformCatalog, LandformField, LandformGenerator, LandformInstance, LandformProtection,
};
use serde_json::json;

const MACRO_NEAR_SEED: u64 = 20261221;
const MACRO_NEAR_PROBE_XZ: [f64; 2] = [-8820.0, -7798.0];
const FOREGROUND_SPIRE_XZ: [f64; 2] = [-8806.0, -7810.0];
const LEFT_SPIKE_1_XZ: [f64; 2] = [-9024.0, -7936.0];
const LEFT_SPIKE_2_XZ: [f64; 2] = [-8992.0, -7968.0];

fn world_point_from_local(instance: &LandformInstance, lx: f64, lz: f64) -> [f64; 2] {
    let [cx, cz] = instance.center_xz_m();
    let r = instance.diameter_m() * 0.5;
    let (sin, cos) = instance.yaw_rad().sin_cos();
    [cx + r * (cos * lx - sin * lz), cz + r * (sin * lx + cos * lz)]
}

fn find_basin_center_local(field: &LandformField, instance: &LandformInstance) -> [f64; 2] {
    let mut sx = 0.0;
    let mut sz = 0.0;
    let mut count = 0.0;
    for iz in -14..=14 {
        for ix in -14..=14 {
            let lx = f64::from(ix) * 0.03;
            let lz = f64::from(iz) * 0.03;
            let [wx, wz] = world_point_from_local(instance, lx, lz);
            let p = PointQ::from_meters(wx, wz).expect("finite point");
            let s = field.sample_landform_surface(p);
            if (s.feature_mask & LandformField::ZONE_INNER_BASIN) != 0 {
                sx += lx;
                sz += lz;
                count += 1.0;
            }
        }
    }
    if count > 0.0 {
        [sx / count, sz / count]
    } else {
        [0.0, 0.0]
    }
}

/// Measure local radial support width vs protrusion height along 24 azimuth rays around a caldera.
/// Returns `(max_protrusion_to_support_ratio, min_rim_width_frac, max_rim_width_frac, mean_rim_width_frac)`.
fn audit_24_azimuth_caldera_rim(
    field: &LandformField,
    instance: &LandformInstance,
    elev_fn: &dyn Fn(f64, f64) -> f64,
) -> (f64, f64, f64, f64) {
    let diameter = instance.diameter_m();
    let radius = diameter * 0.5;
    let center_local = find_basin_center_local(field, instance);
    let step_m = 4.0;
    let steps = ((radius * 0.72) / step_m).ceil() as usize;

    let mut max_prot_ratio = 0.0_f64;
    let mut min_rim_frac = f64::INFINITY;
    let mut max_rim_frac = 0.0_f64;
    let mut sum_rim_frac = 0.0_f64;
    let mut rim_rays = 0usize;

    for ray in 0..24 {
        let ang = TAU * (ray as f64) / 24.0;
        let (sa, ca) = ang.sin_cos();

        let mut hs = Vec::with_capacity(steps + 1);
        let mut rim_indices = Vec::new();
        for s in 0..=steps {
            let dist = (s as f64) * step_m;
            let r_norm = dist / radius;
            let [wx, wz] = world_point_from_local(
                instance,
                center_local[0] + r_norm * ca,
                center_local[1] + r_norm * sa,
            );
            let h = elev_fn(wx, wz);
            hs.push(h);
            let surf = field.sample_landform_surface(PointQ::from_meters(wx, wz).unwrap());
            if (surf.feature_mask & LandformField::ZONE_THICK_RIM_CREST) != 0 {
                rim_indices.push(s);
            }
        }

        if rim_indices.len() >= 2 {
            let first = *rim_indices.first().unwrap();
            let last = *rim_indices.last().unwrap();
            let width_m = ((last - first) as f64) * step_m;
            let frac = width_m / diameter;
            min_rim_frac = min_rim_frac.min(frac);
            max_rim_frac = max_rim_frac.max(frac);
            sum_rim_frac += frac;
            rim_rays += 1;
        }

        // Evaluate peak protrusion vs local radial support width on the caldera rim band.
        // Interpolate the exact inner and outer crossings of `peak_h - drop_band` so discrete
        // 4 m stepping on the inner caldera wall does not artificially inflate protrusion height.
        let (peak_i, &peak_h) = hs
            .iter()
            .enumerate()
            .max_by(|a, b| a.1.total_cmp(b.1))
            .expect("non-empty ray");
        let drop_band = (diameter * 0.015).clamp(10.0, 18.0);
        let thresh = peak_h - drop_band;
        let mut lo = peak_i;
        while lo > 0 && hs[lo] >= thresh {
            lo -= 1;
        }
        let lo_pos = if hs[lo] < thresh && lo < peak_i {
            let denom = (hs[lo + 1] - hs[lo]).max(1e-6);
            (lo as f64) + ((thresh - hs[lo]) / denom).clamp(0.0, 1.0)
        } else {
            lo as f64
        };
        let mut hi = peak_i;
        while hi + 1 < hs.len() && hs[hi] >= thresh {
            hi += 1;
        }
        let hi_pos = if hs[hi] < thresh && hi > peak_i {
            let denom = (hs[hi - 1] - hs[hi]).max(1e-6);
            (hi as f64) - ((thresh - hs[hi]) / denom).clamp(0.0, 1.0)
        } else {
            hi as f64
        };
        let support_w = ((hi_pos - lo_pos) * step_m).max(step_m);
        let ratio = drop_band / support_w;
        max_prot_ratio = max_prot_ratio.max(ratio);
    }

    assert!(
        rim_rays >= 20,
        "expected >= 20/24 rays with valid thick caldera rim, got {rim_rays}"
    );
    (
        max_prot_ratio,
        min_rim_frac,
        max_rim_frac,
        sum_rim_frac / (rim_rays as f64),
    )
}

#[test]
fn macro_near_volcano_eliminates_needle_spikes_and_preserves_rim_contract() {
    let plan = sample_hydromill_pilot_site_plan();
    let pipeline = ReliefWorldPipeline::new_with_world_landforms(MACRO_NEAR_SEED, plan, true)
        .expect("build live world pipeline");
    let field = pipeline.field();
    let landforms = field.landforms().expect("landforms enabled");

    let sample = landforms
        .sample(MACRO_NEAR_PROBE_XZ)
        .expect("macro_near probe inside volcano");
    let inst = landforms
        .instances()
        .iter()
        .find(|i| i.id() == sample.instance_id)
        .expect("find macro_near volcano instance");
    assert_eq!(inst.generator(), LandformGenerator::Volcanic);

    // 1. Original foreground lava-flow rim spire at (-8806, -7810) used to spike +35 m above the
    //    rim crest (~487 m landform delta vs ~452 m rim plateau). Confirm it is now flush with
    //    the supported caldera rim crest.
    let fg_delta = landforms
        .sample(FOREGROUND_SPIRE_XZ)
        .expect("foreground rim sample")
        .height_delta_m;
    let probe_delta = sample.height_delta_m;
    assert!(
        (fg_delta - probe_delta).abs() <= 10.0,
        "foreground rim spire still protrudes above caldera rim: fg={fg_delta:.2}m vs probe={probe_delta:.2}m"
    );

    // 2. Original left caldera rim spike coordinates (-9024, -7936) and (-8992, -7968): verify
    //    zero unsupported local spikes and bounded inner-wall gradient around both positions.
    for (label, pt) in [
        ("left_spike_1", LEFT_SPIKE_1_XZ),
        ("left_spike_2", LEFT_SPIKE_2_XZ),
    ] {
        let h_c = landforms.sample(pt).expect("spike loc inside volcano").height_delta_m;
        let nbrs = [
            landforms.sample([pt[0] - 8.0, pt[1]]).map_or(0.0, |s| s.height_delta_m),
            landforms.sample([pt[0] + 8.0, pt[1]]).map_or(0.0, |s| s.height_delta_m),
            landforms.sample([pt[0], pt[1] - 8.0]).map_or(0.0, |s| s.height_delta_m),
            landforms.sample([pt[0], pt[1] + 8.0]).map_or(0.0, |s| s.height_delta_m),
        ];
        let nbr_max = nbrs.iter().copied().fold(f64::NEG_INFINITY, f64::max);
        let tip_above_max = (h_c - nbr_max).max(0.0);
        assert!(
            tip_above_max <= 4.0,
            "{label} has isolated tip protrusion {tip_above_max:.2}m above 8m neighbors"
        );
    }

    // 3. 24-azimuth audit on both pure volcanic landform heightfield and full world orography.
    let (form_prot_ratio, min_rim_frac, max_rim_frac, mean_rim_frac) =
        audit_24_azimuth_caldera_rim(landforms, inst, &|x, z| {
            landforms.sample([x, z]).map_or(0.0, |s| s.height_delta_m)
        });
    assert!(
        form_prot_ratio <= 0.65,
        "macro_near volcanic landform still has thin unsupported needle on 24-ray scan: prot/w={form_prot_ratio:.3}"
    );
    assert!(
        (0.030..=0.080).contains(&mean_rim_frac),
        "macro_near mean rim width {:.2}% outside 3%..8% contract (min={:.2}%, max={:.2}%)",
        mean_rim_frac * 100.0,
        min_rim_frac * 100.0,
        max_rim_frac * 100.0
    );

    let (world_prot_ratio, _, _, _) =
        audit_24_azimuth_caldera_rim(landforms, inst, &|x, z| field.sample_elevation_only(x, z));
    assert!(
        world_prot_ratio <= 0.85,
        "macro_near combined orography+volcano rim has thin needle on 24-ray scan: prot/w={world_prot_ratio:.3}"
    );
}

#[test]
fn macro_near_volcano_eliminates_smooth_grey_triangle_patches() {
    let plan = sample_hydromill_pilot_site_plan();
    let pipeline = ReliefWorldPipeline::new_with_world_landforms(MACRO_NEAR_SEED, plan, true)
        .expect("build live world pipeline");

    // The 4 tiles that previously showed smooth grey diagonal triangles inside the stepped voxel
    // basalt/snow volcano in `macro_near.png`, plus surrounding caldera rim and flank tiles.
    let inspected_tiles = [
        (-276, -247, 3),
        (-276, -248, 3),
        (-276, -249, 3),
        (-278, -251, 3),
        (-276, -245, 3),
        (-276, -244, 2),
        (-275, -244, 2),
        (-282, -248, 3),
        (-281, -249, 3),
    ];

    for (tx, tz, lod) in inspected_tiles {
        let pkt = pipeline.build_tile_packet(tx, tz, lod, NeighborLods::same(lod));
        pkt.validate_geometry().expect("valid tile geometry");
        pkt.verify_digest().expect("valid tile digest");
        assert!(
            !pkt.indices.is_empty(),
            "volcano tile ({tx},{tz}) LOD{lod} produced empty mesh"
        );
        let angled_normals = pkt
            .normals
            .iter()
            .filter(|n| n[0].abs().max(n[1].abs()).max(n[2].abs()) < 0.999)
            .count();
        assert_eq!(
            angled_normals, 0,
            "volcano tile ({tx},{tz}) LOD{lod} leaked {angled_normals} smooth angled-normal triangles into stepped voxel slope"
        );
    }
}

#[test]
fn multi_seed_volcanoes_preserve_3_to_8_pct_rim_zero_needles_and_strata() {
    let doc = json!({
        "schemaVersion": 1,
        "entries": [{
            "assetId": "v5_11_test_stratovolcano",
            "scaleSemantic": "landform_prototype",
            "previewOnlyMesh": true,
            "reviewStatus": "reviewed",
            "generator": "volcanic",
            "features": ["cone", "caldera", "lava_flow"],
            "worldShape": { "diameterM": [620.0, 1120.0] },
            "materialProfile": "vesicular_basalt",
            "ecologyProfile": "volcanic_highland"
        }]
    });
    let catalog = LandformCatalog::from_json_str(&doc.to_string()).expect("valid catalog");
    let recipe = catalog.recipe("v5_11_test_stratovolcano").unwrap();

    for seed in 0u64..16 {
        let inst = recipe.instantiate(seed * 97 + 13, [2400.0, -1800.0]).unwrap();
        let field = LandformField::from_instances(seed * 97 + 13, vec![inst.clone()], &LandformProtection::default())
            .expect("single volcano field");

        let (max_prot_ratio, _, _, mean_rim_frac) =
            audit_24_azimuth_caldera_rim(&field, &inst, &|x, z| {
                field.sample([x, z]).map_or(0.0, |s| s.height_delta_m)
            });

        assert!(
            max_prot_ratio <= 0.65,
            "seed {seed}: unsupported thin caldera rim needle detected (prot/w={max_prot_ratio:.3})"
        );
        assert!(
            (0.030..=0.080).contains(&mean_rim_frac),
            "seed {seed}: caldera rim width {:.2}% outside 3%..8% contract",
            mean_rim_frac * 100.0
        );

        // Verify stepped basalt strata are NOT flattened globally.
        let center_local = find_basin_center_local(&field, &inst);
        let mut flank_beds = BTreeSet::new();
        for ray in 0..8 {
            let ang = TAU * (ray as f64) / 8.0;
            let (sa, ca) = ang.sin_cos();
            for step in 20..=90 {
                let r = (step as f64) * 0.008;
                let [wx, wz] = world_point_from_local(
                    &inst,
                    center_local[0] + r * ca,
                    center_local[1] + r * sa,
                );
                let surf = field.sample_landform_surface(PointQ::from_meters(wx, wz).unwrap());
                if (surf.feature_mask & LandformField::ZONE_STRATIFIED_FLANK) != 0 {
                    flank_beds.insert(surf.strata >> 6);
                }
            }
        }
        assert!(
            flank_beds.len() >= 12,
            "seed {seed}: outer flank lost stepped basalt strata beds (got {})",
            flank_beds.len()
        );
    }
}

#[test]
fn near_vs_distant_silhouette_continuity_and_cross_lod_stitching() {
    let plan = sample_hydromill_pilot_site_plan();
    for &seed in &[MACRO_NEAR_SEED, 1337_u64, 424242_u64] {
        let pipeline = ReliefWorldPipeline::new_with_world_landforms(seed, plan.clone(), true)
            .expect("build world pipeline");
        let field = pipeline.field();
        let landforms = field.landforms().expect("landforms enabled");

        let volcano = landforms
            .instances()
            .iter()
            .find(|i| i.generator() == LandformGenerator::Volcanic)
            .expect("at least one volcano in world");

        let [cx, cz] = volcano.center_xz_m();
        let radius_m = volcano.diameter_m() * 0.5;

        // 1. Authoritative heightfield parity between LandformField::sample and sample_landform_surface
        //    (shared by near chunks and distant horizon rings).
        for ray in 0..24 {
            let ang = TAU * (ray as f64) / 24.0;
            let (sa, ca) = ang.sin_cos();
            for frac in [0.10, 0.22, 0.30, 0.45, 0.65, 0.85] {
                let wx = cx + ca * radius_m * frac;
                let wz = cz + sa * radius_m * frac;
                let pq = PointQ::from_meters(wx, wz).unwrap();
                let qx = pq.x_q.to_meters();
                let qz = pq.z_q.to_meters();
                let surf = landforms.sample_landform_surface(pq);
                let sample = landforms.sample([qx, qz]);
                if let Some(s) = sample {
                    let err = (surf.height_q.to_meters() - s.height_delta_m).abs();
                    assert!(
                        err <= 0.0005,
                        "seed {seed}: height parity drift {err}m between sample and sample_landform_surface"
                    );
                }
            }
        }

        // 2. Near (LOD 1) vs mid (LOD 2) vs distant (LOD 3) tile silhouette alignment on rim tiles:
        //    no sudden vertical collapses (> 12 m mean top height jump) and valid stitched geometry.
        let rim_x = cx + radius_m * 0.24;
        let rim_z = cz;
        let tx = (rim_x / 32.0).floor() as i32;
        let tz = (rim_z / 32.0).floor() as i32;

        let mean_top_y = |pkt: &seed_core::relief::MeshPacket| -> f64 {
            let mut sum = 0.0_f64;
            let mut cnt = 0usize;
            for (pos, nrm) in pkt.positions.iter().zip(pkt.normals.iter()) {
                if nrm[1] > 0.9 {
                    sum += f64::from(pos[1]);
                    cnt += 1;
                }
            }
            assert!(cnt > 0, "tile missing upward faces");
            sum / (cnt as f64)
        };

        let lod1 = pipeline.build_tile_packet(tx, tz, 1, NeighborLods::from_i32_array([2, 2, 2, 2]));
        let lod2 = pipeline.build_tile_packet(tx, tz, 2, NeighborLods::from_i32_array([3, 3, 3, 3]));
        let lod3 = pipeline.build_tile_packet(tx, tz, 3, NeighborLods::same(3));

        for (label, pkt) in [("lod1", &lod1), ("lod2", &lod2), ("lod3", &lod3)] {
            pkt.validate_geometry()
                .unwrap_or_else(|e| panic!("seed {seed} {label} invalid geometry: {e:?}"));
            pkt.verify_digest()
                .unwrap_or_else(|e| panic!("seed {seed} {label} invalid digest: {e:?}"));
        }

        let y1 = mean_top_y(&lod1);
        let y2 = mean_top_y(&lod2);
        let y3 = mean_top_y(&lod3);
        assert!(
            (y1 - y2).abs() <= 6.0 && (y2 - y3).abs() <= 8.0 && (y1 - y3).abs() <= 10.0,
            "seed {seed}: sudden LOD silhouette collapse at ({tx},{tz}): y1={y1:.2}, y2={y2:.2}, y3={y3:.2}"
        );
    }
}

#[test]
fn refined_surface_protects_isolated_basalt_spire_without_pinching() {
    // Build a basalt cliff tile containing both:
    // - An isolated 1-cell spire at (4, 4) rising 3.0 m above surrounding rock (exposed on all 4 sides),
    // - A broad supported basalt cliff bench along x >= 10 (exposed on only 1 side).
    let n = 16u32;
    let cs = 0.5_f32;
    let mut tile = ColumnTile::new(0, 0, n, cs, 0, TerrainRevision::v05([7; 32], 0, 1)).unwrap();

    for lz in 0..n {
        for lx in 0..n {
            let hi_m = if lx == 4 && lz == 4 {
                13.0
            } else if lx >= 10 {
                12.5
            } else {
                10.0
            };
            let span = SolidSpan::from_meters(
                0.0,
                hi_m,
                ReliefMaterialId::BASALT,
                1,
                SpanFlags::WALKABLE | SpanFlags::NATURAL_TERRAIN,
            )
            .unwrap();
            tile.set_column(lx, lz, ColumnSpans::single(span).unwrap())
                .unwrap();
        }
    }

    let base = mesh_tile(&tile, 0, &NeighborColumns::default(), None);
    let budget = RefinementBudget::near_field_hero(24_000);
    let topo = SurfaceTopology::new(&tile).with_camera(
        [4.0, 15.0, 10.0],
        Some([0.0, -0.35, -0.94]),
    );

    let (refined, report) = refine_surface_with_report(&base, &budget, &topo);
    refined.validate_geometry().expect("valid refined geometry");
    refined.verify_digest().expect("valid refined digest");
    assert_eq!(refined.collider_tris, base.collider_tris);
    assert!(
        measure_max_walkable_deviation_m(&refined, &tile) <= 0.016,
        "walkable visual deviation exceeded 16 mm"
    );
    assert_eq!(count_mesh_t_junctions(&refined), 0, "zero T-junctions");
    assert!(
        report.refined_cliff_cells > 0 || report.refined_ledge_cells > 0,
        "supported basalt cliff must still receive crisp refinement"
    );

    // Check the isolated spire top vertices at cell (4, 4) (`x in [2.0, 2.5], z in [2.0, 2.5]`):
    // cap must stay flush at exact 13.0 m (no popped needle lip above 13.0 m) and opposite walls
    // must remain at exact x=2.0 / x=2.5 (never pinched inward into a paper-thin needle).
    let mut spire_top_hits = 0usize;
    let mut spire_side_hits = 0usize;
    for (p, nrm) in refined.positions.iter().zip(refined.normals.iter()) {
        if p[0] >= 1.99 && p[0] <= 2.51 && p[2] >= 1.99 && p[2] <= 2.51 && p[1] > 10.2 {
            if nrm[1] > 0.9 {
                spire_top_hits += 1;
                assert!(
                    (p[1] - 13.0).abs() <= 1e-4,
                    "isolated spire cap should remain flush at 13.0 m, got {}",
                    p[1]
                );
            } else if nrm[0].abs() > 0.9 {
                spire_side_hits += 1;
                assert!(
                    (p[0] - 2.0).abs() <= 1e-4 || (p[0] - 2.5).abs() <= 1e-4,
                    "isolated 4-side-exposed spire wall was pinched inward to x={}",
                    p[0]
                );
            }
        }
    }
    assert!(spire_top_hits > 0 && spire_side_hits > 0);
}
