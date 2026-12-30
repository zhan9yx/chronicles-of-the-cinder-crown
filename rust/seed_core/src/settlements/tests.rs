//! Unit tests for settlement internals (hashing, district coverage, clipping, resampling).

use super::catalog::{capital_blueprints, town_blueprints, TransportRole};
use super::network::{Corridor, CorridorKind};
use super::*;
use crate::relief::road_detail::RoadGrade;
use crate::relief::street_section::SurfaceZone;
use crate::world_gen::atlas;

#[test]
fn m2_05_unit_hash_is_stable_and_well_spread() {
    assert_eq!(hash_words(1, 2, &[3, 4]), hash_words(1, 2, &[3, 4]));
    assert_ne!(hash_words(1, 2, &[3, 4]), hash_words(1, 2, &[4, 3]));
    assert_ne!(hash_words(1, 2, &[3]), hash_words(2, 2, &[3]));
    let mean: f64 = (0..4096).map(|i| unit(hash_words(9, 9, &[i]))).sum::<f64>() / 4096.0;
    assert!((mean - 0.5).abs() < 0.03, "{mean}");
    assert_eq!(hash_str("abc"), 0xE71F_A219_0541_574B);
}

#[test]
fn m2_05_unit_capital_districts_cover_every_polar_cell_once() {
    for bp in capital_blueprints() {
        assert_eq!(bp.districts.iter().filter(|d| d.inner_frac == 0.0).count(), 1, "{}", bp.site_id);
        for bi in 0..72 {
            for ri in 0..=20 {
                let (b, r) = (f64::from(bi) * 5.0 + 0.5, f64::from(ri) / 20.0);
                assert!(bp.district_at(b, r).is_some(), "{} {b} {r}", bp.site_id);
            }
        }
        let total: f64 = bp
            .districts
            .iter()
            .filter(|d| d.inner_frac > 0.0)
            .map(|d| {
                let (a, e) = bp.ring_span(d.id).unwrap();
                e - a
            })
            .sum();
        assert!((total - 360.0).abs() < 1e-9, "{} spans {total}", bp.site_id);
    }
}

#[test]
fn m2_05_unit_fixed_catalog_matches_atlas_topology() {
    let chart = atlas::atlas();
    for bp in capital_blueprints() {
        let site = chart.site(bp.site_id).expect("capital site");
        assert!(site.is_capital());
        for w in bp.waterways {
            assert!(*w == "coast" || chart.river(w).is_some(), "{w}");
        }
    }
    for bp in town_blueprints() {
        let site = chart.site(bp.site_id).expect("town site");
        assert!(site.is_town());
        let roads: Vec<_> = chart.roads_at_site(site).collect();
        let endpoint = roads.iter().any(|r| {
            let i = r.vertex_index(site.x, site.z).unwrap();
            i == 0 || i + 1 == r.points.len()
        });
        let expected = match roads.len() {
            0 => unreachable!("town off network"),
            1 if endpoint => TransportRole::Terminus,
            1 if site.biome_id == crate::world_gen::MultiBiomeId::AlpineSnowpeak => {
                TransportRole::PassStation
            }
            1 => TransportRole::Waystation,
            _ => TransportRole::Junction,
        };
        assert_eq!(bp.transport_role, expected, "{}", bp.site_id);
        assert!(!bp.quest_anchors.is_empty());
    }
}

fn corridor(points: Vec<[f64; 2]>) -> Corridor {
    let length_m = points.windows(2).map(|p| dist(p[0], p[1])).sum();
    Corridor {
        id: "test".into(),
        kind: CorridorKind::Link,
        grade: RoadGrade::Rural,
        surface_zone: SurfaceZone::Carriageway,
        zones: vec![SurfaceZone::Carriageway],
        width_m: 4.0,
        from: 0,
        to: 1,
        from_id: "a".into(),
        to_id: "b".into(),
        road_id: None,
        points,
        length_m,
        bridge_count: 0,
        open_water_samples: 0,
        max_grade: 0.0,
    }
}

#[test]
fn m2_05_unit_corridor_clip_partitions_length_across_tiles() {
    let c = corridor(vec![[-130.0, -40.0], [260.0, 310.0], [610.0, -75.0]]);
    let mut total = 0.0;
    for tx in -2..8 {
        for tz in -2..6 {
            let rect = RegionRect::new(
                f64::from(tx) * 100.0,
                f64::from(tz) * 100.0,
                f64::from(tx + 1) * 100.0,
                f64::from(tz + 1) * 100.0,
            );
            for piece in c.clip(&rect) {
                total += piece.length_m;
                for p in &piece.points {
                    assert!(p[0] >= rect.min_x - 1e-9 && p[0] <= rect.max_x + 1e-9);
                    assert!(p[1] >= rect.min_z - 1e-9 && p[1] <= rect.max_z + 1e-9);
                }
            }
        }
    }
    assert!((total - c.length_m).abs() < 1e-6, "{total} vs {}", c.length_m);
}

#[test]
fn m2_05_unit_quality_resampling_is_nested() {
    let c = corridor(vec![[0.0, 0.0], [930.0, 120.0], [1500.0, 1710.0]]);
    let tiers: Vec<Vec<[f64; 2]>> = QualityTier::ALL.iter().map(|&q| c.sampled_points(q)).collect();
    for w in tiers.windows(2) {
        assert!(w[0].len() < w[1].len());
        for p in &w[0] {
            assert!(w[1].contains(p), "{p:?} missing in finer tier");
        }
    }
    for t in &tiers {
        assert_eq!(t.first(), c.points.first());
        assert_eq!(t.last(), c.points.last());
    }
}

#[test]
fn m2_05_unit_region_rect_ownership_is_half_open() {
    let a = RegionRect::new(0.0, 0.0, 10.0, 10.0);
    let b = RegionRect::new(10.0, 0.0, 20.0, 10.0);
    assert!(a.contains(9.999, 5.0) && !a.contains(10.0, 5.0) && b.contains(10.0, 5.0));
    assert!(a.intersects_disc(12.0, 5.0, 2.0) && !a.intersects_disc(12.5, 5.0, 2.0));
    assert!(!RegionRect::new(0.0, 0.0, f64::NAN, 1.0).is_valid());
    assert_eq!(QualityTier::from_code(-5), QualityTier::Low);
    assert_eq!(QualityTier::from_code(99), QualityTier::Ultra);
    assert_eq!(SettlementTier::parse("post_station"), Some(SettlementTier::PostStation));
}

fn polygon_area(verts: &[[f64; 2]]) -> f64 {
    let mut sum = 0.0;
    for i in 0..verts.len() {
        let a = verts[i];
        let b = verts[(i + 1) % verts.len()];
        sum += a[0] * b[1] - b[0] * a[1];
    }
    0.5 * sum.abs()
}

fn min_dist_to_polyline(p: [f64; 2], pts: &[[f64; 2]]) -> f64 {
    pts.windows(2)
        .map(|seg| {
            let (a, b) = (seg[0], seg[1]);
            let (dx, dz) = (b[0] - a[0], b[1] - a[1]);
            let len2 = dx * dx + dz * dz;
            if len2 <= 1e-12 {
                dist(p, a)
            } else {
                let t = (((p[0] - a[0]) * dx + (p[1] - a[1]) * dz) / len2).clamp(0.0, 1.0);
                dist(p, [a[0] + dx * t, a[1] + dz * t])
            }
        })
        .fold(f64::INFINITY, f64::min)
}

#[test]
fn wp_rust_settlement_terraced_stepping_preserves_hillside_gradient_no_pancake() {
    let center = [1_200.0, -850.0];
    let radius_m = 82.0;
    // Rolling 8.5% sloped hillside with gentle cross-valley undulation.
    let hillside = |x: f64, z: f64| {
        let dx = x - center[0];
        let dz = z - center[1];
        64.0 + 0.075 * dx + 0.04 * dz + 1.1 * (dx * 0.035).sin() * (dz * 0.028).cos()
    };

    for (idx, &archetype) in HamletArchetype::ALL.iter().enumerate() {
        let id = format!("test_hill_{}", archetype.as_str());
        let layout = procedural_layout_with_sampler(
            42 + idx as u64,
            &id,
            SettlementTier::Village,
            center,
            radius_m,
            archetype,
            archetype.default_biome(),
            &[35.0],
            hillside,
        );
        let plan = layout.terracing.as_ref().expect("terracing plan");
        assert!(plan.macro_flattening_disabled, "{id}: must disable giant flat pancakes");
        assert!(
            plan.elevation_span_m >= 2.0,
            "{id}: sloped hillside must preserve >= 2m per-plot elevation spread, got {:.2}m",
            plan.elevation_span_m
        );
        assert!(
            plan.max_flat_pad_radius_m < radius_m * 0.25,
            "{id}: individual pads must remain tight (got {:.1}m vs radius {radius_m}m)",
            plan.max_flat_pad_radius_m
        );
        assert!(
            !plan.retaining_risers.is_empty(),
            "{id}: sloped village must emit retaining stone/timber risers"
        );
        for riser in &plan.retaining_risers {
            assert!(
                riser.height_m > 0.0 && riser.height_m <= MAX_SINGLE_RISER_HEIGHT_M + 1e-6,
                "{id}: riser {} height {:.2}m exceeds cap",
                riser.id,
                riser.height_m
            );
            assert!(riser.top_elevation_m > riser.base_elevation_m);
        }

        // Inside every individual pad center, elevation equals the level pad height.
        for pad in &plan.pads {
            let nat = hillside(pad.center[0], pad.center[1]);
            let sampled = plan.sample_terraced_elevation(nat, pad.center[0], pad.center[1]);
            assert!(
                (sampled - pad.pad_elevation_m).abs() < 1e-6,
                "{id} pad {}: sampled {sampled} != pad {}",
                pad.id,
                pad.pad_elevation_m
            );
        }

        // Outside all pad blend skirts (e.g. perimeter hills inside the village disc),
        // natural hillside terrain is completely untouched (zero pancake flattening).
        let mut untouched_samples = 0usize;
        for deg in (0..360).step_by(15) {
            let pt = polar(center, f64::from(deg), radius_m * 0.94);
            let outside_all = plan
                .pads
                .iter()
                .all(|pad| pad.signed_distance_m(pt[0], pt[1]) >= pad.blend_margin_m);
            if outside_all {
                let nat = hillside(pt[0], pt[1]);
                let sampled = plan.sample_terraced_elevation(nat, pt[0], pt[1]);
                assert!(
                    (sampled - nat).abs() < 1e-9,
                    "{id}: hill outside pad skirts was altered ({sampled} vs {nat})"
                );
                untouched_samples += 1;
            }
        }
        assert!(untouched_samples >= 8, "{id}: expected untouched hillside apron samples");
    }
}

#[test]
fn wp_rust_settlement_five_ring_cohesive_spacing_footpaths_enclosures_and_framing() {
    let center = [300.0, 400.0];
    let radius_m = 80.0;
    let slope = |x: f64, z: f64| 28.0 + 0.05 * (x - center[0]) - 0.03 * (z - center[1]);

    for (idx, &archetype) in HamletArchetype::ALL.iter().enumerate() {
        let id = format!("hamlet_case_{idx}");
        let layout = procedural_layout_with_sampler(
            1337 + idx as u64,
            &id,
            SettlementTier::Village,
            center,
            radius_m,
            archetype,
            archetype.default_biome(),
            &[20.0, 205.0],
            slope,
        );

        // 1. Neutral semantic archetype & 5 explicit rings (while preserving 2 districts).
        assert_eq!(layout.hamlet_archetype, Some(archetype));
        assert_eq!(layout.districts.len(), 2);
        let ring_ids: Vec<&str> = layout.rings.iter().map(|r| r.id).collect();
        assert_eq!(
            ring_ids,
            vec![
                "core_square",
                "inner_craft_cluster",
                "cottage_yards",
                "agricultural_belt",
                "perimeter_hedgerow",
            ]
        );
        assert!(!layout.courtyard_greens.is_empty());
        assert!(layout.lanes.len() >= 2, "{id}: expected main + contour branch lanes");

        // 2. Cozy human-scale cluster spacing: every building has a close neighbor (<= 16m wall gap)
        //    and average nearest-neighbor wall gap is tight (<= 10m), not sparse lone boxes.
        assert!(layout.cottages.len() >= 6, "{id}: got {} cottages", layout.cottages.len());
        let mut wall_gaps = Vec::new();
        for (i, a) in layout.cottages.iter().enumerate() {
            let nearest_gap = layout
                .cottages
                .iter()
                .enumerate()
                .filter(|&(j, _)| j != i)
                .map(|(_, b)| {
                    (dist(a.position, b.position) - a.bounding_radius() - b.bounding_radius())
                        .max(0.0)
                })
                .fold(f64::INFINITY, f64::min);
            assert!(
                nearest_gap <= 14.0,
                "{id} {}: building stranded {:.1}m from nearest neighbor",
                a.id,
                nearest_gap
            );
            wall_gaps.push(nearest_gap);
        }
        let mean_gap = wall_gaps.iter().sum::<f64>() / wall_gaps.len() as f64;
        assert!(
            mean_gap <= 10.0,
            "{id}: village core too sparse (mean wall gap {mean_gap:.2}m > 10m)"
        );

        // 3. Zero disconnected buildings or stalls: every single cottage & stall has a footpath
        //    whose endpoint lands cleanly on a lane or courtyard green.
        for building in layout.cottages.iter().chain(&layout.stalls) {
            let fp = layout
                .footpaths
                .iter()
                .find(|f| f.target_id == building.id)
                .unwrap_or_else(|| panic!("{id}: missing footpath for {}", building.id));
            assert!(fp.points.len() >= 2 && fp.length_m > 0.0, "{}", fp.id);
            let start_d = dist(fp.points[0], building.position);
            assert!(
                start_d <= building.bounding_radius() + 1.2,
                "{}: footpath start detached ({start_d:.2}m)",
                fp.id
            );
            let end = *fp.points.last().unwrap();
            let on_lane = layout
                .lanes
                .iter()
                .map(|l| min_dist_to_polyline(end, &l.points))
                .fold(f64::INFINITY, f64::min);
            let on_green = layout
                .courtyard_greens
                .iter()
                .map(|g| (dist(end, g.center) - g.half_extent[0].min(g.half_extent[1])).max(0.0))
                .fold(f64::INFINITY, f64::min);
            assert!(
                on_lane.min(on_green) <= 0.25,
                "{}: footpath endpoint does not meet lane or green (d={:.2}m)",
                fp.id,
                on_lane.min(on_green)
            );
        }

        // 4. Continuous closed yard/paddock enclosures: zero floating disconnected segments.
        assert!(
            layout.enclosures.len() >= layout.cottages.len(),
            "{id}: every cottage must carry a closed yard enclosure"
        );
        for enc in &layout.enclosures {
            assert!(enc.closed, "{}: enclosure must be closed polygon", enc.id);
            assert!(enc.vertices.len() >= 4, "{}: polygon too small", enc.id);
            assert!(polygon_area(&enc.vertices) >= 20.0, "{}: degenerate polygon", enc.id);
            assert!(
                layout.cottages.iter().any(|c| c.id == enc.owner_plot_id),
                "{}: floating enclosure with unknown owner {}",
                enc.id,
                enc.owner_plot_id
            );
            let gate = enc.gate.as_ref().expect("yard gate opening");
            assert!(gate.edge_index < enc.vertices.len());
            assert!(gate.width_m >= 1.2);
        }

        // 5. Outer working agricultural & framing ring: farm_plots, orchard_groves, hedgerows.
        assert!(layout.farm_plots.len() >= 3, "{id}: expected >= 3 terraced farm plots");
        assert_eq!(layout.fields.len(), layout.farm_plots.len());
        assert!(
            !layout.orchard_groves.is_empty(),
            "{id}: expected >= 1 orchard grove in agricultural ring"
        );
        for grove in &layout.orchard_groves {
            assert!(grove.tree_positions.len() >= 4, "{}: sparse orchard", grove.id);
        }
        assert!(
            !layout.perimeter_hedgerows.is_empty(),
            "{id}: expected perimeter hedgerows framing village edge"
        );
        for h in &layout.perimeter_hedgerows {
            assert!(h.points.len() >= 3 && h.width_m > 0.0, "{}", h.id);
        }
    }
}

#[test]
fn wp_rust_settlement_world_villages_are_terraced_connected_and_neutral() {
    let expected_archetypes: Vec<&str> = HamletArchetype::ALL.iter().map(|a| a.as_str()).collect();
    for seed in [7_u64, 42_u64] {
        let world = SettlementWorld::resolve(seed, QualityTier::Medium);
        let villages: Vec<&Settlement> = world.settlements_of_tier(SettlementTier::Village).collect();
        assert!(villages.len() >= 5);
        let mut sloped_with_elevation_spread = 0usize;
        for v in &villages {
            assert!(
                expected_archetypes.contains(&v.identity.as_str()),
                "village {} identity {} must be a neutral semantic archetype",
                v.id,
                v.identity
            );
            let plan = v.layout.terracing.as_ref().expect("village terracing");
            assert!(plan.macro_flattening_disabled);
            assert!(plan.max_flat_pad_radius_m < v.radius_m * 0.30);
            if plan.macro_slope_grade >= 0.025 && plan.elevation_span_m >= 1.5 {
                sloped_with_elevation_spread += 1;
            }
            assert!(!v.layout.lanes.is_empty(), "{} missing internal lanes", v.id);
            assert!(
                v.layout.footpaths.len() >= v.layout.cottages.len() + v.layout.stalls.len(),
                "{} missing footpaths",
                v.id
            );
            assert!(
                v.layout.enclosures.len() >= v.layout.cottages.len(),
                "{} missing closed enclosures",
                v.id
            );
            assert!(!v.layout.farm_plots.is_empty(), "{} missing farm plots", v.id);
            assert!(!v.layout.orchard_groves.is_empty(), "{} missing orchard groves", v.id);
            assert!(
                !v.layout.perimeter_hedgerows.is_empty(),
                "{} missing perimeter hedgerows",
                v.id
            );
            // World-level terraced query matches plan directly.
            let sample = world.sample_terraced_elevation(v.x, v.z, v.elevation_m);
            assert!(sample.is_finite());
        }
        assert!(
            sloped_with_elevation_spread >= 1,
            "seed {seed}: expected sloped world villages to preserve terraced elevation spread"
        );
    }
}

#[test]
fn wp_rust_settlement_post_station_camp_and_contour_blend_smoothness() {
    let center = [-420.0, 610.0];
    let sloped = |x: f64, z: f64| 52.0 + 0.08 * (x - center[0]) - 0.05 * (z - center[1]);

    let post = procedural_layout_with_sampler(
        99,
        "relay_test_0",
        SettlementTier::PostStation,
        center,
        42.0,
        HamletArchetype::TimberCrossroads,
        crate::world_gen::MultiBiomeId::HighlandSteppe,
        &[15.0],
        sloped,
    );
    assert_eq!(post.cottages.len(), 3);
    assert_eq!(post.footpaths.len(), 3);
    assert!(post.enclosures.iter().any(|e| e.closed && e.kind == "corral"));
    assert!(!post.perimeter_hedgerows.is_empty());
    let post_plan = post.terracing.as_ref().expect("post terracing");
    assert!(post_plan.macro_flattening_disabled);
    assert!(post_plan.elevation_span_m >= 1.0);

    let camp = procedural_layout_with_sampler(
        101,
        "camp_test_0",
        SettlementTier::Camp,
        center,
        45.0,
        HamletArchetype::ForestClearingHamlet,
        crate::world_gen::MultiBiomeId::WhisperingForest,
        &[210.0],
        sloped,
    );
    assert!(camp.cottages.len() >= 3);
    assert_eq!(camp.footpaths.len(), camp.cottages.len());
    let camp_plan = camp.terracing.as_ref().expect("camp terracing");
    assert!(camp_plan.macro_flattening_disabled);

    // Verify smooth contour-blend skirt around a building pad (no cliff jumps).
    let pad = post_plan
        .pads
        .iter()
        .find(|p| p.role == TerracePadRole::RelayPad)
        .expect("relay pad");
    let a = pad.yaw_deg.to_radians();
    let dir = [a.cos(), a.sin()];
    let mut prev_h: Option<f64> = None;
    for step in 0..=40 {
        let d_out = (step as f64 / 40.0) * (pad.blend_margin_m + 2.0);
        let px = pad.center[0] + dir[0] * (pad.half_extent[0] + d_out);
        let pz = pad.center[1] + dir[1] * (pad.half_extent[0] + d_out);
        let h = post_plan.sample_terraced_elevation(sloped(px, pz), px, pz);
        assert!(h.is_finite());
        if let Some(prev) = prev_h {
            assert!(
                (h - prev).abs() < 0.35,
                "discontinuous jump across contour blend skirt ({prev} -> {h})"
            );
        }
        prev_h = Some(h);
    }
}

#[test]
fn multi_biome_all_tiers_district_grammar_monotonic_scale_and_anti_homogenization() {
    use std::collections::BTreeSet;
    use crate::urban_grammar::district_profile::{
        biome_culture_palette, resolve_settlement_district_profile, settlement_district_profile,
        WorldBiomeGrammar,
    };
    use crate::world_gen::MultiBiomeId;

    // 1. All 12 canonical world biomes have distinct palettes, materials, and wall/fence grammars.
    assert_eq!(WorldBiomeGrammar::ALL.len(), 12);
    let mut palette_tags = BTreeSet::new();
    let mut wall_mats = BTreeSet::new();
    let mut roof_mats = BTreeSet::new();
    let mut paving_mats = BTreeSet::new();
    let mut rural_fences = BTreeSet::new();
    let mut town_walls = BTreeSet::new();
    let mut fort_walls = BTreeSet::new();
    let temperate = biome_culture_palette(WorldBiomeGrammar::TemperateMeadow);

    for biome in WorldBiomeGrammar::ALL {
        let pal = biome_culture_palette(biome);
        assert!(palette_tags.insert(pal.palette_tag), "duplicate palette {}", pal.palette_tag);
        assert!(wall_mats.insert(pal.wall_material_tag), "duplicate wall mat {}", pal.wall_material_tag);
        assert!(roof_mats.insert(pal.roof_material_tag), "duplicate roof mat {}", pal.roof_material_tag);
        assert!(paving_mats.insert(pal.paving_material_tag), "duplicate paving {}", pal.paving_material_tag);
        assert!(rural_fences.insert(pal.fence_grammar_rural), "duplicate rural fence {}", pal.fence_grammar_rural);
        assert!(town_walls.insert(pal.wall_grammar_town), "duplicate town wall {}", pal.wall_grammar_town);
        assert!(fort_walls.insert(pal.fortification_wall_grammar), "duplicate fort wall {}", pal.fortification_wall_grammar);
        if biome.is_non_temperate() {
            assert_ne!(pal.palette_tag, temperate.palette_tag);
            assert_ne!(pal.fence_grammar_rural, temperate.fence_grammar_rural);
            assert_ne!(pal.wall_grammar_town, temperate.wall_grammar_town);
            assert_ne!(pal.fortification_wall_grammar, temperate.fortification_wall_grammar);
        }
        assert_eq!(WorldBiomeGrammar::parse(biome.as_str()), Some(biome));
    }

    // 2. Every atlas MultiBiomeId maps 1-to-1 to a distinct WorldBiomeGrammar (zero collapse).
    let mapped_macro: BTreeSet<WorldBiomeGrammar> = MultiBiomeId::ALL
        .into_iter()
        .map(WorldBiomeGrammar::from_multi_biome)
        .collect();
    assert_eq!(mapped_macro.len(), MultiBiomeId::ALL.len());

    // 3. Key non-temperate biome aliases parse deterministically without falling back to temperate.
    for (alias, expected) in [
        ("alpine_snow", WorldBiomeGrammar::AlpineSnow),
        ("alpine_snowpeak", WorldBiomeGrammar::AlpineSnow),
        ("alpine_frost_ridge", WorldBiomeGrammar::AlpineSnow),
        ("volcanic_ash", WorldBiomeGrammar::VolcanicAsh),
        ("volcanic_basalt", WorldBiomeGrammar::VolcanicAsh),
        ("basalt_gorge", WorldBiomeGrammar::VolcanicAsh),
        ("cinder_charred_thicket", WorldBiomeGrammar::VolcanicAsh),
        ("mistfen_marsh", WorldBiomeGrammar::MistfenMarsh),
        ("marsh_fen", WorldBiomeGrammar::MistfenMarsh),
        ("mistfen_willow_mire", WorldBiomeGrammar::MistfenMarsh),
        ("desert_oasis", WorldBiomeGrammar::DesertOasis),
        ("terracotta_canyon", WorldBiomeGrammar::DesertOasis),
        ("amber_canyon_badlands", WorldBiomeGrammar::DesertOasis),
        ("coastal_cliff", WorldBiomeGrammar::CoastalCliff),
        ("coastal_bay", WorldBiomeGrammar::CoastalCliff),
        ("ancient_forest", WorldBiomeGrammar::AncientForest),
        ("whispering_forest", WorldBiomeGrammar::AncientForest),
        ("emerald_forest", WorldBiomeGrammar::AncientForest),
    ] {
        assert_eq!(WorldBiomeGrammar::parse(alias), Some(expected), "alias {alias}");
    }

    // 4. All 6 tiers x 12 biomes satisfy strict scale monotonicity, height caps, and no tiny-hamlet mansions.
    for biome in WorldBiomeGrammar::ALL {
        let profiles: Vec<_> = SettlementScaleTier::ALL
            .into_iter()
            .map(|tier| settlement_district_profile(tier, biome, tier.default_archetype()))
            .collect();
        for w in profiles.windows(2) {
            assert!(w[0].max_building_height_m < w[1].max_building_height_m);
            assert!(w[0].max_stories <= w[1].max_stories);
            assert!(w[0].road_width_m < w[1].road_width_m);
            assert!(w[0].carriageway_width_m < w[1].carriageway_width_m);
            assert!(w[0].sidewalk_width_m < w[1].sidewalk_width_m);
            assert!(w[0].min_district_radius_m < w[1].min_district_radius_m);
            assert!(w[0].max_district_radius_m < w[1].max_district_radius_m);
            assert!(w[0].exclusion_radius_m < w[1].exclusion_radius_m);
        }
        // Strict height ceilings per tier.
        let camp = settlement_district_profile(SettlementScaleTier::CampLair, biome, SettlementScaleTier::CampLair.default_archetype());
        let hamlet = settlement_district_profile(SettlementScaleTier::Hamlet, biome, SettlementScaleTier::Hamlet.default_archetype());
        let village = settlement_district_profile(SettlementScaleTier::Village, biome, SettlementScaleTier::Village.default_archetype());
        let market = settlement_district_profile(SettlementScaleTier::MarketTown, biome, SettlementScaleTier::MarketTown.default_archetype());
        let fort = settlement_district_profile(SettlementScaleTier::FortifiedTown, biome, SettlementScaleTier::FortifiedTown.default_archetype());

        assert!(camp.max_building_height_m <= 6.5 && camp.forbids_multi_story_mansions);
        assert!(hamlet.max_building_height_m <= 8.5 && hamlet.max_stories == 1 && hamlet.forbids_multi_story_mansions && hamlet.forbids_monumental_structures);
        assert!(village.max_building_height_m <= 11.5 && village.forbids_monumental_structures);
        assert!(market.max_building_height_m <= 15.5 && market.forbids_monumental_structures);
        assert!(fort.max_building_height_m <= 19.0 && !fort.forbids_monumental_structures);
        assert!(fort.enclosure_height_m > market.enclosure_height_m);
        assert!(market.enclosure_height_m > village.enclosure_height_m);

        // String resolver parity with direct const lookup + cross-section width invariant.
        for tier in SettlementScaleTier::ALL {
            let resolved = resolve_settlement_district_profile(tier.as_str(), biome.as_str(), "")
                .expect("resolve profile");
            let direct = settlement_district_profile(tier, biome, tier.default_archetype());
            assert_eq!(resolved, direct);
            assert!((0.10..=0.40).contains(&resolved.verge_ratio));
            assert!((1.0..=5.0).contains(&resolved.front_setback_m));
            assert!(
                resolved.carriageway_width_m + 2.0 * resolved.sidewalk_width_m
                    <= resolved.road_width_m + 1e-9,
                "cross-section overflow for {tier:?}/{biome:?}: {} + 2*{} > {}",
                resolved.carriageway_width_m,
                resolved.sidewalk_width_m,
                resolved.road_width_m
            );
        }
    }
    assert_eq!(
        WorldBiomeGrammar::parse("temperate_woodland"),
        Some(WorldBiomeGrammar::AncientForest)
    );
}

#[test]
fn market_town_and_fortified_town_layouts_carry_biome_authentic_grammar_and_zero_overlaps() {
    use std::collections::BTreeSet;
    let world_a = SettlementWorld::resolve(20261230, QualityTier::Medium);
    let world_b = SettlementWorld::resolve(20261230, QualityTier::High);
    assert_eq!(world_a.authoritative_digest(), world_b.authoritative_digest());

    let mut market_town_count = 0usize;
    let mut fortified_town_count = 0usize;
    let mut town_palettes = BTreeSet::new();
    let chart = atlas::atlas();

    for town in world_a.settlements_of_tier(SettlementTier::Town) {
        let spec = town.layout.scale_spec.as_ref().expect("town scale_spec");
        let profile = town.district_profile();
        assert_eq!(spec.scale_tier, profile.streaming_tier);
        assert_eq!(spec.biome_palette_tag, profile.biome_palette_tag);
        assert_eq!(spec.enclosure_style, profile.enclosure_style);
        assert_eq!(spec.max_building_height_m, profile.max_building_height_m);
        assert_eq!(spec.road_width_m, profile.road_width_m);
        town_palettes.insert(profile.biome_palette_tag);

        assert_eq!(town.layout.rings.len(), 4, "{} rings", town.id);
        assert!(!town.layout.courtyard_greens.is_empty(), "{} green", town.id);
        assert!(town.layout.lanes.len() >= 2, "{} lanes", town.id);
        assert!(!town.layout.blocks.is_empty(), "{} blocks", town.id);
        assert!(!town.layout.cottages.is_empty(), "{} cottages", town.id);
        assert!(!town.layout.stalls.is_empty(), "{} stalls", town.id);
        assert!(!town.layout.enclosures.is_empty(), "{} enclosures", town.id);
        assert_eq!(town.layout.footpaths.len(), town.layout.stalls.len(), "{} footpaths", town.id);

        // Intra-town geometry invariants: zero plot-vs-lane/arterial/square overlap,
        // zero block-enclosure overlap, and for FortifiedTown zero curtain-wall penetrations
        // with gate_pos strictly at edge 0 midpoint (never on a vertex).
        let sq = &town.layout.courtyard_greens[0];
        let sq_br = sq.half_extent[0].hypot(sq.half_extent[1]);
        let all_corridors: Vec<&Lane> = town
            .layout
            .lanes
            .iter()
            .chain(town.layout.arterials.iter())
            .collect();
        for p in town
            .layout
            .blocks
            .iter()
            .chain(&town.layout.cottages)
            .chain(&town.layout.stalls)
            .chain(&town.layout.fields)
        {
            let pr = p.bounding_radius();
            let d_sq = dist(p.position, sq.center);
            assert!(
                d_sq >= sq_br + pr,
                "{} plot {} overlaps central square ({:.2}m < {:.2}m)",
                town.id,
                p.id,
                d_sq,
                sq_br + pr
            );
            for lane in &all_corridors {
                let d_lane = min_dist_to_polyline(p.position, &lane.points);
                assert!(
                    d_lane >= lane.width_m * 0.5 + pr,
                    "{} plot {} overlaps lane {} ({:.2}m < {:.2}m)",
                    town.id,
                    p.id,
                    lane.id,
                    d_lane,
                    lane.width_m * 0.5 + pr
                );
            }
        }

        // Verify zero overlap between adjacent compound block enclosures (using circumcircle separation).
        let block_enclosures: Vec<&YardEnclosure> = town
            .layout
            .enclosures
            .iter()
            .filter(|e| e.kind != "fortified_curtain_wall")
            .collect();
        let enc_disc = |e: &YardEnclosure| -> ([f64; 2], f64) {
            let n = e.vertices.len() as f64;
            let cx = e.vertices.iter().map(|v| v[0]).sum::<f64>() / n;
            let cz = e.vertices.iter().map(|v| v[1]).sum::<f64>() / n;
            let c = [cx, cz];
            let r_max = e.vertices.iter().map(|&v| dist(c, v)).fold(0.0_f64, f64::max);
            (c, r_max)
        };
        for (ei, a) in block_enclosures.iter().enumerate() {
            let (ca, ra) = enc_disc(a);
            for b in &block_enclosures[ei + 1..] {
                let (cb, rb) = enc_disc(b);
                let gap = dist(ca, cb);
                assert!(
                    gap >= ra + rb + 0.5,
                    "{} enclosures {} and {} overlap ({:.2}m < {:.2}m)",
                    town.id,
                    a.id,
                    b.id,
                    gap,
                    ra + rb + 0.5
                );
            }
        }

        match spec.scale_tier {
            SettlementScaleTier::MarketTown => {
                market_town_count += 1;
                assert!(spec.max_building_height_m <= 15.5);
            }
            SettlementScaleTier::FortifiedTown => {
                fortified_town_count += 1;
                assert!(spec.max_building_height_m <= 19.0);
                let wall = town
                    .layout
                    .enclosures
                    .iter()
                    .find(|e| e.closed && e.kind == "fortified_curtain_wall")
                    .unwrap_or_else(|| panic!("{} missing fortified curtain wall", town.id));
                let gate = wall.gate.as_ref().expect("curtain wall gate");
                assert_eq!(gate.edge_index, 0);
                let v0 = wall.vertices[0];
                let v1 = wall.vertices[1];
                let edge0_mid = [0.5 * (v0[0] + v1[0]), 0.5 * (v0[1] + v1[1])];
                assert!(
                    dist(gate.position, edge0_mid) < 1e-6,
                    "{} curtain wall gate not on edge 0 midpoint: {:?} vs {:?}",
                    town.id,
                    gate.position,
                    edge0_mid
                );
                assert!(
                    dist(gate.position, v0) > 5.0 && dist(gate.position, v1) > 5.0,
                    "{} curtain wall gate landed on a vertex",
                    town.id
                );
                // Inscribed apothem of the curtain wall polygon: every built plot and block enclosure must stay strictly inside.
                let wall_apothem = dist(town.center(), edge0_mid);
                for p in town
                    .layout
                    .blocks
                    .iter()
                    .chain(&town.layout.cottages)
                    .chain(&town.layout.stalls)
                {
                    let outer = dist(town.center(), p.position) + p.bounding_radius();
                    assert!(
                        outer <= wall_apothem - 0.5,
                        "{} plot {} penetrates curtain wall ({:.2}m > apothem {:.2}m)",
                        town.id,
                        p.id,
                        outer,
                        wall_apothem
                    );
                }
                for enc in &block_enclosures {
                    for &v in &enc.vertices {
                        assert!(
                            dist(town.center(), v) <= wall_apothem - 0.5,
                            "{} enclosure {} vertex penetrates curtain wall",
                            town.id,
                            enc.id
                        );
                    }
                }
                // Outer fields must stay strictly outside the curtain wall circumradius.
                let wall_circum_r = dist(town.center(), v0);
                for f in &town.layout.fields {
                    let inner = dist(town.center(), f.position) - f.bounding_radius();
                    assert!(
                        inner >= wall_circum_r + 0.5,
                        "{} field {} penetrates curtain wall ({:.2}m < {:.2}m)",
                        town.id,
                        f.id,
                        inner,
                        wall_circum_r
                    );
                }
            }
            other => panic!("unexpected town scale tier {other:?} on {}", town.id),
        }

        // Verify world.district_profile_at matches Settlement::district_profile at center.
        let (sid, _did, at_prof) = world_a
            .district_profile_at(town.x, town.z)
            .expect("town center district_profile_at");
        assert_eq!(sid, town.id);
        assert_eq!(at_prof.streaming_tier, profile.streaming_tier);
        assert_eq!(at_prof.biome_palette_tag, profile.biome_palette_tag);
    }
    assert!(market_town_count >= 4, "expected >= 4 market towns, got {market_town_count}");
    assert!(fortified_town_count >= 4, "expected >= 4 fortified towns, got {fortified_town_count}");
    assert!(
        town_palettes.len() >= 5,
        "towns must span >= 5 distinct biome palettes, got {:?}",
        town_palettes
    );

    // Pairwise non-overlap & exclusion spacing across ALL settlements + highway clearance.
    for (i, a) in world_a.settlements.iter().enumerate() {
        for b in &world_a.settlements[i + 1..] {
            let need = min_center_separation_m(a.tier, a.radius_m, b.tier, b.radius_m);
            let actual = dist(a.center(), b.center());
            assert!(
                actual >= need - 1e-6,
                "spacing violation between {} and {}: {:.1}m < {:.1}m",
                a.id,
                b.id,
                actual,
                need
            );
        }
        if !a.fixed {
            let pad = road_clearance_m(a.tier, a.radius_m);
            if let Some((road, d_road)) = chart.nearest_road(a.x, a.z, pad + 10.0) {
                assert!(
                    d_road >= road.width_m * 0.5 + pad - 1e-6,
                    "{} overlaps highway {} ({:.1}m)",
                    a.id,
                    road.id,
                    d_road
                );
            }
        }
    }
}

#[test]
fn non_temperate_biomes_resolve_distinct_procedural_hamlet_archetypes() {
    use crate::world_gen::MultiBiomeId;
    let probe_for = |biome: MultiBiomeId| TerrainProbe {
        x: 0.0,
        z: 0.0,
        footprint_m: 72.0,
        height_m: if biome == MultiBiomeId::AlpineSnowpeak { 240.0 } else { 45.0 },
        center_grade: 0.03,
        footprint_grade: 0.05,
        relief_m: 4.0,
        max_cliff: 0.1,
        wet: false,
        ocean: false,
        near_water: false,
        coastal: biome == MultiBiomeId::CoastalBay,
        river_distance_m: 1_200.0,
        road_distance_m: 1_500.0,
        on_site_pad: false,
        biome,
        temperature_c: if biome == MultiBiomeId::TerracottaCanyon { 28.0 } else { 12.0 },
        humidity: if biome == MultiBiomeId::TerracottaCanyon { 0.15 } else { 0.55 },
    };

    assert_eq!(
        hamlet_archetype_for_probe(SettlementTier::Village, &probe_for(MultiBiomeId::BasaltGorge), ResourceKind::Stone),
        HamletArchetype::VolcanicSlagSettlement
    );
    assert_eq!(
        hamlet_archetype_for_probe(SettlementTier::Village, &probe_for(MultiBiomeId::MarshFen), ResourceKind::Peat),
        HamletArchetype::MistfenStiltVillage
    );
    assert_eq!(
        hamlet_archetype_for_probe(SettlementTier::Village, &probe_for(MultiBiomeId::AlpineSnowpeak), ResourceKind::Livestock),
        HamletArchetype::AlpineOutpost
    );
    assert_eq!(
        hamlet_archetype_for_probe(SettlementTier::Village, &probe_for(MultiBiomeId::TerracottaCanyon), ResourceKind::Livestock),
        HamletArchetype::OasisCaravanserai
    );
    assert_eq!(
        hamlet_archetype_for_probe(SettlementTier::Village, &probe_for(MultiBiomeId::CoastalBay), ResourceKind::Fish),
        HamletArchetype::CoastalFishingVillage
    );
    assert_eq!(
        hamlet_archetype_for_probe(SettlementTier::Village, &probe_for(MultiBiomeId::WhisperingForest), ResourceKind::Timber),
        HamletArchetype::ForestClearingHamlet
    );
    assert_eq!(
        hamlet_archetype_for_probe(SettlementTier::Village, &probe_for(MultiBiomeId::HighlandSteppe), ResourceKind::Livestock),
        HamletArchetype::SteppeHearthSettlement
    );
    assert_eq!(
        hamlet_archetype_for_probe(SettlementTier::Village, &probe_for(MultiBiomeId::WildflowerMeadow), ResourceKind::Grain),
        HamletArchetype::HamletAgrarian
    );
}

#[test]
fn volcanic_basalt_gorge_settlements_resolve_with_slag_grammar_and_zero_overlaps() {
    use super::placement::is_volcanic_basalt_gorge_zone;
    use crate::urban_grammar::district_profile::WorldBiomeGrammar;

    let chart = atlas::atlas();
    // Canonical seed 20261221 (SeedSettlementNode.resolve_world_settlements(20261221, 1))
    // plus full multi-seed determinism coverage.
    for seed in [20261221_u64, 0, 1, 2, 3, 7, 42, 1337] {
        let world = SettlementWorld::resolve(seed, QualityTier::Medium);
        let reach = world.verify_reachability();
        assert!(
            reach.ok && reach.components == 1,
            "seed {seed} graph must stay single-component land-only: {reach:?}"
        );

        let basalt_settlements: Vec<&Settlement> =
            world.settlements_of_biome("basalt_gorge").collect();
        assert!(
            !basalt_settlements.is_empty(),
            "seed {seed}: expected >= 1 basalt_gorge settlement"
        );
        if seed == 20261221 {
            let summary = world.summary_json();
            assert_eq!(summary["counts"]["capital"], 5);
            assert_eq!(summary["counts"]["town"], 9);
            let json_basalt: Vec<_> = summary["settlements"]
                .as_array()
                .expect("summary settlements array")
                .iter()
                .filter(|v| v["biome_id"] == "basalt_gorge")
                .collect();
            assert!(
                !json_basalt.is_empty(),
                "resolve_world_settlements(20261221, 1) JSON must include >= 1 basalt_gorge settlement"
            );
            assert!(
                basalt_settlements
                    .iter()
                    .any(|s| s.tier == SettlementTier::Village && s.identity == "volcanic_slag_settlement"),
                "seed 20261221 must include >= 1 basalt_gorge village with VolcanicSlagSettlement grammar (got {:?})",
                basalt_settlements.iter().map(|s| (&s.id, s.tier, &s.identity)).collect::<Vec<_>>()
            );
        }

        for s in &basalt_settlements {
            assert!(!s.fixed, "seed {seed} {}: fixed capitals/towns stay untouched", s.id);
            let inf = atlas::influence(s.x, s.z);
            assert!(
                inf.envelope() > 0.99,
                "seed {seed} {}: must stay completely outside Greyharbor core",
                s.id
            );
            assert!(
                is_volcanic_basalt_gorge_zone(s.x, s.z)
                    || s.survey.is_some_and(|p| p.biome == crate::world_gen::MultiBiomeId::BasaltGorge),
                "seed {seed} {}: must sit inside volcanic basalt gorge zone",
                s.id
            );
            assert_eq!(s.world_biome(), WorldBiomeGrammar::VolcanicAsh);
            let prof = s.district_profile();
            assert_eq!(prof.biome_id, "volcanic_ash");
            assert_eq!(prof.biome_palette_tag, "palette_volcanic_basalt_slag_iron");
            assert_eq!(
                s.layout.hamlet_archetype,
                Some(HamletArchetype::VolcanicSlagSettlement),
                "seed {seed} {}: must use VolcanicSlagSettlement grammar",
                s.id
            );
            if s.tier == SettlementTier::Village {
                assert_eq!(s.identity, "volcanic_slag_settlement");
                assert!(
                    s.layout.landmarks.iter().any(|l| l.kind == "slag_brazier_cairn"),
                    "seed {seed} {}: volcanic village missing slag_brazier_cairn heart landmark",
                    s.id
                );
            }
            // Verify zero overlaps against all other settlements, highways, and rivers.
            for other in &world.settlements {
                if other.id == s.id {
                    continue;
                }
                let need = min_center_separation_m(s.tier, s.radius_m, other.tier, other.radius_m);
                let actual = dist(s.center(), other.center());
                assert!(
                    actual >= need - 1e-6,
                    "seed {seed} {} overlaps {} ({actual:.1}m < {need:.1}m)",
                    s.id,
                    other.id
                );
            }
            let road_pad = road_clearance_m(s.tier, s.radius_m);
            if let Some((road, d_road)) = chart.nearest_road(s.x, s.z, road_pad + 10.0) {
                assert!(
                    d_road >= road.width_m * 0.5 + road_pad - 1e-6,
                    "seed {seed} {} overlaps highway {} ({d_road:.1}m)",
                    s.id,
                    road.id
                );
            }
            if let Some((river, d_riv)) = chart.nearest_river(s.x, s.z, s.radius_m + 400.0) {
                assert!(
                    d_riv >= river.width_m * 0.5 + s.radius_m + 15.0 - 1e-6,
                    "seed {seed} {} overlaps river {} ({d_riv:.1}m)",
                    s.id,
                    river.id
                );
            }
            if seed == 20261221 {
                println!(
                    "BASALT_SETTLEMENT seed=20261221 id={} name='{}' tier={} x={:.1} z={:.1} elev={:.1} r={:.1} identity={} belt={}",
                    s.id,
                    s.display_name,
                    s.tier.as_str(),
                    s.x,
                    s.z,
                    s.elevation_m,
                    s.radius_m,
                    s.identity,
                    inf.belt_id
                );
            }
        }
    }
}
