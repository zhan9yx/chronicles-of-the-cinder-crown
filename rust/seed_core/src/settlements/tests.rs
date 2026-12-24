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
