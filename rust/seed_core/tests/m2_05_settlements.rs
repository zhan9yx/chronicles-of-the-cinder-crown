//! `M2-05` full-world settlement hierarchy acceptance: 5 fixed capitals, 9 anchored towns,
//! procedural villages / post stations / camps, the land-only transport graph, multi-seed
//! determinism and a full-map tiled scan of the `21 km x 15 km` (`315 km^2`) atlas chart.

use std::collections::BTreeSet;
use std::sync::OnceLock;

use seed_core::relief::road_detail::RoadGrade;
use seed_core::relief::street_section::SurfaceZone;
use seed_core::settlements::placement::{
    fixed_clearance_m, spacing_m, BOUNDS_MARGIN_M, POST_MAX_FOOTPRINT_GRADE,
};
use seed_core::settlements::{
    capital_blueprints, exclusion_generator_label, resolve_procedural_in_region, town_blueprints,
    CorridorKind, FacilityKind, LandformExclusion, QualityTier, RegionRect, Settlement,
    SettlementTier, SettlementWorld, TerrainSurveyor, SETTLEMENT_SOLVER_VERSION,
};
use seed_core::urban_grammar::DistrictArchetype;
use seed_core::world_gen::atlas;

const SEEDS: [u64; 9] = [0, 1, 2, 3, 7, 42, 1337, 0xDEAD_BEEF, u64::MAX];

fn worlds() -> &'static [SettlementWorld] {
    static WORLDS: OnceLock<Vec<SettlementWorld>> = OnceLock::new();
    WORLDS.get_or_init(|| {
        SEEDS
            .iter()
            .map(|&seed| SettlementWorld::resolve(seed, QualityTier::Medium))
            .collect()
    })
}

fn d(a: [f64; 2], b: [f64; 2]) -> f64 {
    (a[0] - b[0]).hypot(a[1] - b[1])
}

fn fixed(w: &SettlementWorld) -> Vec<&Settlement> {
    w.settlements.iter().filter(|s| s.fixed).collect()
}

#[test]
fn m2_05_hierarchy_has_five_capitals_nine_towns_and_procedural_tiers_on_every_seed() {
    let chart = atlas::atlas();
    for w in worlds() {
        assert_eq!(w.version, SETTLEMENT_SOLVER_VERSION);
        assert_eq!(w.bounds, chart.bounds);
        assert!((w.area_km2 - 315.0).abs() < 1e-9);
        assert_eq!(w.settlements_of_tier(SettlementTier::Capital).count(), 5);
        assert_eq!(w.settlements_of_tier(SettlementTier::Town).count(), 9);
        let villages = w.settlements_of_tier(SettlementTier::Village).count();
        let posts = w.settlements_of_tier(SettlementTier::PostStation).count();
        let camps = w.settlements_of_tier(SettlementTier::Camp).count();
        assert!(villages >= 5, "seed {} villages {villages}", w.seed);
        assert!(posts >= 1, "seed {} post stations {posts}", w.seed);
        assert!(camps >= 10, "seed {} camps {camps}", w.seed);
        // Settlement `i` is network node `i`; node 0 must be a capital.
        assert_eq!(w.settlements[0].tier, SettlementTier::Capital);
        let ids: BTreeSet<&str> = w.settlements.iter().map(|s| s.id.as_str()).collect();
        assert_eq!(ids.len(), w.settlements.len(), "duplicate ids");
        for s in &w.settlements {
            assert!(chart.contains_xz(s.x, s.z), "{} outside chart", s.id);
            assert_eq!(s.fixed, s.tier.is_fixed());
            assert!(s.population > 0 && s.radius_m > 0.0 && s.elevation_m.is_finite());
            assert!(s.display_name.is_ascii() && !s.display_name.is_empty());
        }
        for s in fixed(w) {
            let site = chart.site(s.atlas_site_id.as_deref().unwrap()).unwrap();
            assert_eq!((s.x, s.z, s.radius_m, s.elevation_m), (site.x, site.z, site.radius_m, site.elevation_m));
            assert_eq!(site.is_capital(), s.tier == SettlementTier::Capital);
            assert!(s.survey.is_none());
        }
        for id in &w.isolated_pruned {
            assert!(w.settlement(id).is_none(), "{id} pruned but present");
        }
    }
    let caps: Vec<&str> = capital_blueprints().iter().map(|b| b.site_id).collect();
    let towns: Vec<&str> = town_blueprints().iter().map(|b| b.site_id).collect();
    for w in worlds() {
        let got: Vec<&str> = fixed(w).iter().map(|s| s.id.as_str()).collect();
        assert_eq!(got, [caps.as_slice(), towns.as_slice()].concat());
    }
}

#[test]
fn m2_05_resolution_is_deterministic_and_quality_independent() {
    let mut digests = BTreeSet::new();
    for w in worlds() {
        let again = SettlementWorld::resolve(w.seed, QualityTier::Medium);
        assert_eq!(&again, w, "seed {} not reproducible", w.seed);
        assert_eq!(again.authoritative_digest(), w.authoritative_digest());
        for q in [QualityTier::Low, QualityTier::Ultra] {
            let other = SettlementWorld::resolve(w.seed, q);
            assert_eq!(other.authoritative_digest(), w.authoritative_digest(), "{q:?}");
            assert_eq!(other.settlements, w.settlements);
            assert_eq!(other.network, w.network);
            assert_eq!(other.trade_routes, w.trade_routes);
        }
        digests.insert(w.authoritative_digest());
    }
    assert_eq!(digests.len(), SEEDS.len(), "seeds must yield distinct worlds");
    let procedural = |w: &SettlementWorld| -> BTreeSet<String> {
        w.settlements.iter().filter(|s| !s.fixed).map(|s| s.id.clone()).collect()
    };
    let distinct: BTreeSet<_> = worlds().iter().map(procedural).collect();
    assert!(distinct.len() >= SEEDS.len() - 1, "procedural layer barely varies");
}

#[test]
fn m2_05_fixed_content_is_frozen_while_seeded_content_varies() {
    let all = worlds();
    let base = &all[0];
    let mut lanes_vary = false;
    let mut cottages_vary = false;
    for w in &all[1..] {
        for (a, b) in fixed(base).into_iter().zip(fixed(w)) {
            assert_eq!(a.id, b.id);
            assert_eq!(a.identity, b.identity);
            assert_eq!(a.population, b.population);
            assert_eq!(a.facilities, b.facilities);
            assert_eq!(a.transport_role, b.transport_role);
            assert_eq!(a.layout.districts, b.layout.districts, "{}", a.id);
            assert_eq!(a.layout.landmarks, b.layout.landmarks, "{}", a.id);
            assert_eq!(a.layout.arterials, b.layout.arterials, "{}", a.id);
            assert_eq!(a.layout.waterways, b.layout.waterways, "{}", a.id);
            assert_eq!(a.layout.quest_anchors, b.layout.quest_anchors, "{}", a.id);
            assert_ne!(a.layout.dressing_seed, b.layout.dressing_seed, "{}", a.id);
            assert_ne!(a.layout.interior_seed, b.layout.interior_seed, "{}", a.id);
            match a.tier {
                SettlementTier::Capital => {
                    lanes_vary |= a.layout.lanes != b.layout.lanes
                        || a.layout.stalls != b.layout.stalls
                        || a.layout.shop_mix != b.layout.shop_mix;
                }
                _ => {
                    cottages_vary |=
                        a.layout.cottages != b.layout.cottages || a.layout.blocks != b.layout.blocks;
                }
            }
        }
    }
    assert!(lanes_vary, "capital secondary lanes / stalls / shops never vary");
    assert!(cottages_vary, "town blocks / cottages never vary");

    for s in base.settlements_of_tier(SettlementTier::Capital) {
        let l = &s.layout;
        assert!(l.districts.len() >= 5 && l.landmarks.iter().any(|m| m.narrative), "{}", s.id);
        assert!(!l.arterials.is_empty() && l.arterials.iter().all(|a| a.fixed));
        assert!(l.lanes.iter().all(|lane| !lane.fixed));
        for m in &l.landmarks {
            assert!(s.contains(m.position[0], m.position[1]), "{} {}", s.id, m.id);
        }
        let expect_water = s.id != "capital_ironthorn_frostgate";
        assert_eq!(!l.waterways.is_empty(), expect_water, "{}", s.id);
    }
    for s in base.settlements_of_tier(SettlementTier::Town) {
        assert!(!s.layout.quest_anchors.is_empty(), "{}", s.id);
        for a in &s.layout.quest_anchors {
            assert!(s.contains(a.position[0], a.position[1]), "{} {}", s.id, a.id);
        }
        for p in s.layout.blocks.iter().chain(&s.layout.cottages).chain(&s.layout.stalls) {
            assert!(d(p.position, s.center()) + p.bounding_radius() <= s.radius_m, "{}", p.id);
        }
    }
}

#[test]
fn m2_05_procedural_sites_respect_terrain_spacing_and_clearance() {
    let chart = atlas::atlas();
    let [min_x, min_z, max_x, max_z] = chart.bounds;
    for w in worlds() {
        for (i, a) in w.settlements.iter().enumerate() {
            for b in &w.settlements[i + 1..] {
                let gap = d(a.center(), b.center());
                assert!(gap >= a.radius_m + b.radius_m, "{} overlaps {}", a.id, b.id);
                if !a.fixed && !b.fixed {
                    assert!(gap >= spacing_m(a.tier, b.tier), "{} vs {} {gap}", a.id, b.id);
                }
                if a.fixed != b.fixed {
                    let (f, p) = if a.fixed { (a, b) } else { (b, a) };
                    let need = f.radius_m + p.radius_m + fixed_clearance_m(f.tier, p.tier);
                    assert!(gap >= need, "{} too close to {}", p.id, f.id);
                }
            }
            if a.fixed {
                continue;
            }
            let probe = a.survey.expect("procedural survey");
            assert!(!probe.wet && !probe.ocean && !probe.on_site_pad, "{}", a.id);
            assert!(a.x - a.radius_m >= min_x + BOUNDS_MARGIN_M && a.x + a.radius_m <= max_x - BOUNDS_MARGIN_M);
            assert!(a.z - a.radius_m >= min_z + BOUNDS_MARGIN_M && a.z + a.radius_m <= max_z - BOUNDS_MARGIN_M);
            assert_eq!(a.elevation_m, probe.height_m);
            match a.tier {
                SettlementTier::Village => {
                    assert!(probe.footprint_grade <= 0.18 && probe.max_cliff <= 0.42, "{}", a.id);
                    assert!(a.layout.districts.len() == 2 && !a.layout.cottages.is_empty());
                }
                SettlementTier::Camp => {
                    assert!(probe.footprint_grade <= 0.26 && probe.max_cliff <= 0.45, "{}", a.id);
                }
                SettlementTier::PostStation => {
                    assert!(probe.footprint_grade <= POST_MAX_FOOTPRINT_GRADE, "{}", a.id);
                    let road = chart.road(a.road_id.as_deref().expect("post road")).unwrap();
                    let off = road.distance_to(a.x, a.z);
                    assert!(off <= road.width_m * 0.5 + a.radius_m + 8.0 + 1e-6, "{} {off}", a.id);
                    assert!(off >= road.width_m * 0.5 + a.radius_m, "{} on road", a.id);
                }
                _ => unreachable!(),
            }
        }
    }
}

#[test]
fn m2_05_transport_graph_is_connected_land_only_and_trade_routes_resolve() {
    let chart = atlas::atlas();
    for w in worlds() {
        let report = w.verify_reachability();
        assert!(report.ok, "seed {} {report:?}", w.seed);
        assert_eq!(report.components, 1);
        assert_eq!(report.settlement_count, w.settlements.len());
        let reach = w.network.reachable_from(0);
        assert!(reach.iter().all(|&r| r));
        let mut trunk_roads = BTreeSet::new();
        for c in &w.network.corridors {
            assert_eq!(c.open_water_samples, 0, "{}", c.id);
            assert!(c.length_m > 0.0 && c.width_m > 0.0, "{}", c.id);
            assert_eq!(c.zones[0], c.surface_zone);
            assert_eq!(c.bridge_count > 0, c.zones.contains(&SurfaceZone::Bridge), "{}", c.id);
            match c.kind {
                CorridorKind::Trunk => {
                    assert_eq!(c.grade, RoadGrade::Post);
                    trunk_roads.insert(c.road_id.clone().unwrap());
                }
                CorridorKind::Spur => assert!(matches!(c.grade, RoadGrade::Rural | RoadGrade::Trail)),
                CorridorKind::Link => {}
            }
            if c.grade == RoadGrade::Trail {
                assert_eq!(c.surface_zone, SurfaceZone::Trail);
            }
        }
        assert_eq!(trunk_roads.len(), chart.roads.len(), "every surveyed trunk carries traffic");
        for post in w.settlements_of_tier(SettlementTier::PostStation) {
            assert!(
                w.network.corridors.iter().any(|c| c.kind == CorridorKind::Spur
                    && c.from_id == post.id
                    && c.road_id == post.road_id),
                "{} not spurred to its trunk",
                post.id
            );
        }
        assert_eq!(w.trade_routes.len(), 10 + 9);
        for r in &w.trade_routes {
            assert!(r.connected, "{}", r.id);
            assert_eq!(r.node_path.first(), Some(&r.from_id));
            assert_eq!(r.node_path.last(), Some(&r.to_id));
            assert_eq!(r.node_path.len(), r.corridor_ids.len() + 1);
            let sum: f64 = r
                .corridor_ids
                .iter()
                .map(|id| w.network.corridors.iter().find(|c| &c.id == id).unwrap().length_m)
                .sum();
            assert!((sum - r.length_m).abs() < 1e-6, "{}", r.id);
            assert!(w.trade_connected(&r.from_id, &r.to_id));
        }
        for town in w.settlements_of_tier(SettlementTier::Town) {
            let route = w.trade_routes.iter().find(|r| r.from_id == town.id).unwrap();
            assert_eq!(w.settlement(&route.to_id).unwrap().tier, SettlementTier::Capital);
        }
    }
}

#[test]
fn m2_05_full_map_tiled_scan_matches_global_resolution() {
    let chart = atlas::atlas();
    let full = RegionRect::from_bounds(chart.bounds);
    // Placement: 3 km tiles resolved independently reproduce the global placement.
    for &seed in &[1_u64, 42] {
        let surveyor = TerrainSurveyor::new(seed, None);
        let global: Vec<String> = resolve_procedural_in_region(&surveyor, full)
            .into_iter()
            .map(|c| c.id)
            .collect();
        let mut tiled: Vec<String> = Vec::new();
        for tz in 0..5 {
            for tx in 0..7 {
                let min_x = full.min_x + f64::from(tx) * 3_000.0;
                let min_z = full.min_z + f64::from(tz) * 3_000.0;
                let tile = RegionRect::new(min_x, min_z, min_x + 3_000.0, min_z + 3_000.0);
                tiled.extend(resolve_procedural_in_region(&surveyor, tile).into_iter().map(|c| c.id));
            }
        }
        tiled.sort();
        assert_eq!(tiled, global, "seed {seed} tile-local placement diverges");
        let w = worlds().iter().find(|w| w.seed == seed).unwrap();
        let mut kept: Vec<String> = global.into_iter().filter(|id| !w.isolated_pruned.contains(id)).collect();
        kept.sort();
        let mut resolved: Vec<String> =
            w.settlements.iter().filter(|s| !s.fixed).map(|s| s.id.clone()).collect();
        resolved.sort();
        assert_eq!(resolved, kept);
    }
    // World queries: 1 km tiles over all 315 km^2 for every seed.
    for w in worlds() {
        let mut owned = vec![0_u32; w.settlements.len()];
        let mut clipped = 0.0;
        let mut tiles = 0;
        for tz in 0..15 {
            for tx in 0..21 {
                let min_x = full.min_x + f64::from(tx) * 1_000.0;
                let min_z = full.min_z + f64::from(tz) * 1_000.0;
                let tile = RegionRect::new(min_x, min_z, min_x + 1_000.0, min_z + 1_000.0);
                tiles += 1;
                let touching = w.settlements_touching_region(&tile);
                for s in w.settlements_in_region(&tile) {
                    owned[w.settlements.iter().position(|o| o.id == s.id).unwrap()] += 1;
                    assert!(touching.iter().any(|t| t.id == s.id));
                }
                clipped += w.corridors_in_region(&tile).iter().map(|p| p.length_m).sum::<f64>();
            }
        }
        assert_eq!(tiles, 315);
        assert!(owned.iter().all(|&n| n == 1), "seed {} ownership {owned:?}", w.seed);
        let total = w.verify_reachability().total_length_m;
        assert!((clipped - total).abs() < 1e-6 * total.max(1.0), "seed {} {clipped} vs {total}", w.seed);
        // Point scan every 100 m: footprint and district lookups agree everywhere.
        let (mut inside, mut capital_hits) = (0, 0);
        for iz in 0..150 {
            for ix in 0..210 {
                let x = full.min_x + 50.0 + f64::from(ix) * 100.0;
                let z = full.min_z + 50.0 + f64::from(iz) * 100.0;
                match (w.settlement_at(x, z), w.district_at(x, z)) {
                    (Some(s), Some(hit)) => {
                        inside += 1;
                        capital_hits += i32::from(s.tier == SettlementTier::Capital);
                        assert_eq!(hit.settlement_id, s.id);
                        assert!(hit.distance_m <= s.radius_m);
                        assert!(s.layout.districts.iter().any(|dd| dd.id == hit.district_id));
                    }
                    (None, None) => {}
                    other => panic!("seed {} ({x},{z}) mismatch {other:?}", w.seed),
                }
            }
        }
        assert!(inside > 100 && capital_hits > 50, "seed {} inside {inside}", w.seed);
    }
}

#[test]
fn m2_05_spatial_queries_resolve_districts_landmarks_and_nearest() {
    let w = &worlds()[4];
    for s in w.settlements_of_tier(SettlementTier::Capital) {
        assert_eq!(w.settlement_at(s.x, s.z).unwrap().id, s.id);
        let core = w.district_at(s.x, s.z).unwrap();
        assert_eq!(core.archetype, DistrictArchetype::Citadel, "{}", s.id);
        for m in &s.layout.landmarks {
            let hit = w.district_at(m.position[0], m.position[1]).unwrap();
            assert_eq!(hit.settlement_id, s.id, "{}", m.id);
        }
    }
    for s in w.settlements_of_tier(SettlementTier::Town) {
        for a in &s.layout.quest_anchors {
            assert_eq!(w.district_at(a.position[0], a.position[1]).unwrap().settlement_id, s.id);
        }
    }
    for tier in SettlementTier::ALL {
        let (s, dist) = w.nearest_settlement(0.0, -4_000.0, Some(tier)).unwrap();
        assert_eq!(s.tier, tier);
        assert!(w.settlements_of_tier(tier).all(|o| d(o.center(), [0.0, -4_000.0]) >= dist));
    }
    assert!(w.nearest_settlement(f64::NAN, 0.0, None).is_none());
    assert!(w.settlement_at(f64::INFINITY, 0.0).is_none());
    assert!(w.settlement_at(-10_290.0, 2_990.0).is_none());
    let full = RegionRect::from_bounds(w.bounds);
    assert_eq!(w.settlements_in_region(&full).len(), w.settlements.len());
    assert!(w.corridors_in_region(&RegionRect::new(1.0, 1.0, f64::NAN, 2.0)).is_empty());
}

#[test]
fn m2_05_facilities_and_supply_hooks_match_tiers() {
    for w in worlds() {
        for s in &w.settlements {
            let has = |k: FacilityKind| s.facility_count(k) > 0;
            match s.tier {
                SettlementTier::Capital => {
                    assert!(s.facility_count(FacilityKind::Market) >= 3);
                    assert!(has(FacilityKind::Temple) && has(FacilityKind::Barracks) && has(FacilityKind::Bank));
                    assert_eq!(has(FacilityKind::Dock), !s.layout.waterways.is_empty(), "{}", s.id);
                    assert!(s.supply.garrison > 0 && s.population >= 18_000);
                }
                SettlementTier::Town => {
                    let bp = town_blueprints().iter().find(|b| b.site_id == s.id).unwrap();
                    assert!(has(bp.identity.signature_facility()), "{}", s.id);
                    assert!(has(FacilityKind::Market) && has(FacilityKind::Inn));
                    assert!((1_000..18_000).contains(&s.population));
                }
                SettlementTier::Village => {
                    assert!(has(FacilityKind::Well) && has(FacilityKind::Shrine));
                    assert!((60..=300).contains(&s.population), "{}", s.id);
                }
                SettlementTier::PostStation => {
                    assert!(has(FacilityKind::Inn) && has(FacilityKind::Stable) && has(FacilityKind::PostOffice));
                    assert!((12..=30).contains(&s.population));
                }
                SettlementTier::Camp => {
                    assert!(has(FacilityKind::Campfire) && s.facility_count(FacilityKind::Tent) >= 2);
                    assert!((6..=26).contains(&s.population));
                }
            }
            assert_eq!(s.supply.market_region_id, format!("settlement:{}", s.id));
            assert_eq!(s.supply.food_demand_per_day, s.population * 2);
            assert!(s.supply.produces.contains(&s.economy));
        }
        let inventory: u64 = w.facility_inventory().iter().map(|f| u64::from(f.count)).sum();
        let direct: u64 = w
            .settlements
            .iter()
            .flat_map(|s| &s.facilities)
            .map(|f| u64::from(f.count))
            .sum();
        assert_eq!(inventory, direct);
        let pop: u64 = w.settlements.iter().map(|s| u64::from(s.population)).sum();
        assert_eq!(w.total_population(), pop);
    }
}

#[test]
fn m2_05_landform_exclusions_carve_out_procedural_sites() {
    assert_eq!(exclusion_generator_label("volcanic"), "volcanic");
    assert_eq!(exclusion_generator_label(" impact "), "impact");
    assert_eq!(exclusion_generator_label("dragon_lair"), "external");
    let base = &worlds()[4];
    let village = base.settlements_of_tier(SettlementTier::Village).next().unwrap();
    let caldera = LandformExclusion {
        id: "test_caldera".into(),
        generator: exclusion_generator_label("volcanic"),
        center: village.center(),
        radius_m: 600.0,
    };
    let crater = LandformExclusion {
        id: "test_crater_invalid".into(),
        generator: "impact",
        center: [f64::NAN, 0.0],
        radius_m: 300.0,
    };
    let carved =
        SettlementWorld::resolve_with_constraints(base.seed, QualityTier::Medium, None, &[caldera.clone(), crater]);
    assert_eq!(carved.landform_exclusions, vec![caldera.clone()], "invalid disc must be dropped");
    // The lattice cell may re-site its village elsewhere, but never on the old footprint.
    assert!(carved
        .settlement(&village.id)
        .is_none_or(|v| v.center() != village.center()));
    for s in carved.settlements.iter().filter(|s| !s.fixed) {
        assert!(d(s.center(), caldera.center) >= caldera.radius_m + s.radius_m, "{} in caldera", s.id);
    }
    assert_eq!(fixed(&carved), fixed(base), "fixed tiers ignore landform exclusions");
    assert!(carved.verify_reachability().ok);
    assert_ne!(carved.authoritative_digest(), base.authoritative_digest());
    let again =
        SettlementWorld::resolve_with_constraints(base.seed, QualityTier::Medium, None, &[caldera]);
    assert_eq!(again.authoritative_digest(), carved.authoritative_digest());
}

#[test]
fn m2_05_exports_are_well_formed_and_quality_nested() {
    let w = &worlds()[1];
    let summary = w.summary_json();
    assert_eq!(summary["ok"], true);
    assert_eq!(summary["counts"]["capital"], 5);
    assert_eq!(summary["counts"]["town"], 9);
    assert_eq!(summary["settlements"].as_array().unwrap().len(), w.settlements.len());
    assert_eq!(summary["digest"].as_str().unwrap(), w.authoritative_digest());
    assert_eq!(summary["corridor_count"], w.network.corridors.len());
    let per_tier: Vec<Vec<usize>> = QualityTier::ALL
        .iter()
        .map(|&q| {
            let export = SettlementWorld::resolve(w.seed, q).corridors_json();
            export
                .as_array()
                .unwrap()
                .iter()
                .map(|c| c["points"].as_array().unwrap().len())
                .collect()
        })
        .collect();
    for pair in per_tier.windows(2) {
        assert!(pair[0].iter().zip(&pair[1]).all(|(a, b)| a <= b));
        assert!(pair[0].iter().sum::<usize>() < pair[1].iter().sum::<usize>());
    }
    for c in &w.network.corridors {
        let pts = c.sampled_points(w.quality);
        assert_eq!(pts.first(), c.points.first());
        assert_eq!(pts.last(), c.points.last());
    }
    let text = seed_core::serde_json::to_string(&w.settlements).unwrap();
    assert!(text.is_ascii() && !text.contains(" \u{b7} "));
}
